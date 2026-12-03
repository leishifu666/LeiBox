import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, expect } from 'playwright/test';
import { build } from 'esbuild';
const compiled=await build({entryPoints:['src/data/component-catalog.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {COMPONENT_CATALOG}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'));
const expected=COMPONENT_CATALOG.map(entry=>entry.href);
const firstRowCount=Math.ceil(expected.length/2);
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage();
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const output = 'work/marquee-window-verification';
const measurements=[];
await fs.mkdir(output,{recursive:true});
try {
  await page.goto(base,{waitUntil:'domcontentloaded'});
  const gallery=page.locator('section[aria-labelledby="gallery-heading"]');
  await gallery.scrollIntoViewIfNeeded();
  const rows=page.locator('.marquee');
  await expect(rows).toHaveCount(2);
  async function coverage(){
    await expect.poll(()=>rows.evaluateAll(rows=>rows.every(row=>{
      const clip=row.getBoundingClientRect();
      const cards=[...row.querySelectorAll('[data-component-home-card]')].map(card=>({card,r:card.getBoundingClientRect()})).filter(({r})=>r.right>clip.left&&r.left<clip.right);
      return cards.length>0 && cards.every(({card})=>card.querySelector('img,video')) && Math.min(...cards.map(({r})=>r.left))<=clip.left+16 && Math.max(...cards.map(({r})=>r.right))>=clip.right-16;
    }))).toBe(true);
  }
  for(const width of [375,768,1440]){
    await page.setViewportSize({width,height:1000});await gallery.scrollIntoViewIfNeeded();
    for(const fraction of [0,.23,.51,.99,1.01]){
      await page.evaluate(f=>{for(const animation of document.getAnimations()){if(animation.effect?.target?.classList?.contains('marquee-track'))animation.currentTime=Number(animation.effect.getTiming().duration)*f;}},fraction);
      await coverage();
      assert(await rows.locator('a').count()<=18,'Card window exceeds DOM budget');
    }
    measurements.push({width,cards:await rows.locator('a').count(),dom:await rows.locator('*').count()});
    await page.screenshot({path:`${output}/${width}.png`});
  }
  for (const fraction of [.51,.99]) {
    await page.evaluate(f=>{for(const animation of document.getAnimations()){if(animation.effect?.target?.classList?.contains('marquee-track'))animation.currentTime=Number(animation.effect.getTiming().duration)*f;}},fraction);
    await coverage();
    const target = await rows.first().locator('a').evaluateAll(cards=>cards.map(card=>({href:card.getAttribute('href'),rect:card.getBoundingClientRect()})).filter(({rect})=>rect.right>80&&rect.left<innerWidth-80).sort((a,b)=>Math.abs(a.rect.left-innerWidth/3)-Math.abs(b.rect.left-innerWidth/3))[0]);
    if(!target) console.log(await rows.first().evaluate(row=>({width:innerWidth,clip:row.getBoundingClientRect().toJSON(),cards:[...row.querySelectorAll('a')].map(a=>a.getBoundingClientRect().toJSON()),transform:getComputedStyle(row.firstElementChild).transform})));
    assert(target,'Missing fully visible pointer target');
    await page.mouse.click(Math.max(50,Math.min(1390,target.rect.x+target.rect.width/2)),target.rect.y+target.rect.height/2);
    await page.waitForURL(url=>url.pathname===target.href);
    await page.goto(base,{waitUntil:'domcontentloaded'});
    await gallery.scrollIntoViewIfNeeded();await coverage();
  }
  await page.keyboard.press("Shift");
  const visited=new Set();
  await rows.first().locator('a[tabindex="0"],a:not([tabindex])').first().focus();
  for(let i=0;i<expected.length;i++){
    await expect.poll(()=>page.evaluate(()=>document.activeElement?.getAttribute('data-component-home-card')!==null)).toBe(true);
    const href=await page.evaluate(()=>document.activeElement.getAttribute('href'));
    assert(await page.evaluate(()=>{const card=document.activeElement,r=card.getBoundingClientRect(),clip=card.closest('.marquee').getBoundingClientRect();return r.left>=clip.left-1&&r.right<=clip.right+1;}),'Keyboard focus is clipped');
    assert.equal(href,expected[i],`Keyboard order mismatch at ${i}`);
    assert(!visited.has(href),`Duplicate keyboard item ${href}`);visited.add(href);
    await page.keyboard.press('Tab');
  }
  assert.equal(visited.size,expected.length);
  assert(!(await page.evaluate(()=>Boolean(document.activeElement?.closest('.marquee')))),'Tab did not exit gallery');
  await page.keyboard.press('Shift+Tab');
  const backwards=new Set();
  for(let i=0;i<expected.length;i++){
    const href=await page.evaluate(()=>document.activeElement.getAttribute('href'));
    assert.equal(href,expected[expected.length-1-i]);
    assert(visited.has(href)&&!backwards.has(href),`Invalid reverse keyboard item ${href}`);backwards.add(href);
    if(i<expected.length-1) await page.keyboard.press('Shift+Tab');
  }
  assert.equal(backwards.size,expected.length);
  await rows.first().locator('a').first().hover();
  const before=await rows.first().locator('.marquee-track').evaluate(el=>getComputedStyle(el).transform);
  await page.waitForTimeout(250);
  assert.equal(await rows.first().locator('.marquee-track').evaluate(el=>getComputedStyle(el).transform),before,'Hover did not pause animation');
  await page.mouse.move(0,0);
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect.poll(()=>page.evaluate(()=>document.activeElement?.closest('[data-marquee-slot]')?.getAttribute('data-marquee-slot'))).toBe('1');
  await page.evaluate(()=>document.activeElement.blur());
  await page.emulateMedia({reducedMotion:'reduce'});
  await coverage();
  await rows.first().locator('a[tabindex="0"],a:not([tabindex])').first().focus();
  await page.keyboard.press('End');
  await expect.poll(()=>page.evaluate(()=>document.activeElement?.closest('[data-marquee-slot]')?.getAttribute('data-marquee-slot'))).toBe(String(firstRowCount-1));
  await page.evaluate(()=>document.activeElement.blur());
  await page.evaluate(()=>scrollTo(0,0));
  await expect.poll(()=>rows.locator('video,[data-motion-preview]').count()).toBe(0);
  const result={boundedCards:true,keyboardCatalog:visited.size,measurements,loop:true,pointerNavigation:true,hoverPause:true,reducedMotion:true,offscreenRelease:true};
  await fs.writeFile(`${output}/results.json`,JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
} finally { await browser.close(); }
