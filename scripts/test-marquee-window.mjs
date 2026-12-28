import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, expect } from 'playwright/test';
import { build } from 'esbuild';
const compiled=await build({entryPoints:['src/data/component-catalog.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {COMPONENT_CATALOG}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'));
const expected=COMPONENT_CATALOG.map(entry=>entry.href);
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage();
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3001';
const output = 'work/marquee-window-verification';
const measurements=[];
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{
  if(message.type()==='error' && /same key|flushSync/.test(message.text())) errors.push(message.text());
});
await fs.mkdir(output,{recursive:true});
try {
  await page.goto(base,{waitUntil:'domcontentloaded'});
  const gallery=page.locator('section[aria-labelledby="gallery-heading"]');
  await gallery.scrollIntoViewIfNeeded();
  const rows=page.locator('.marquee');
  await expect(rows).toHaveCount(1);
  async function coverage(){
    await expect.poll(()=>rows.evaluateAll(rows=>rows.length===1 && rows.every(row=>{
      const clip=row.getBoundingClientRect();
      const cards=[...row.querySelectorAll('[data-component-home-card]')].map(card=>({card,r:card.getBoundingClientRect()})).filter(({r})=>r.right>clip.left&&r.left<clip.right);
      return cards.length>0 && cards.every(({card})=>card.querySelector('img,video')) && Math.min(...cards.map(({r})=>r.left))<=clip.left+16 && Math.max(...cards.map(({r})=>r.right))>=clip.right-16;
    }))).toBe(true);
  }
  const belt=rows.locator('.marquee-track');
  const plane=rows.locator('.marquee-plane');
  const beltX=()=>belt.evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
  const depth=()=>plane.evaluate(el=>{
    const transform=getComputedStyle(el).transform;
    return transform==='none' ? 0 : new DOMMatrixReadOnly(transform).m43;
  });
  const waitForLanding=()=>page.locator('.collection .reveal[data-in-view] .marquee').waitFor();
  await waitForLanding();
  for(const width of [375,768,1440]){
    await page.setViewportSize({width,height:1000});
    await rows.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await rows.evaluate(el=>Promise.all(el.closest('.reveal').getAnimations().map(a=>a.finished)));
    const y=Math.round((await rows.boundingBox()).y+80);
    await page.mouse.move(120,y);
    await belt.evaluate(el=>{el.getAnimations()[0].currentTime=0;});
    await coverage();
    const first=rows.locator('[data-marquee-slot="0"] a');
    const card=await first.elementHandle();
    const before=await card.boundingBox();
    const relative=(120-before.x)/before.width;
    const point=async()=>{
      const box=await card.boundingBox();
      return box.x+box.width*relative;
    };
    await page.mouse.down();
    await expect.poll(depth).toBe(-26);
    assert.ok(Math.abs(await point()-120)<1,'Press should preserve the original grab point');
    await page.mouse.move(230,y,{steps:8});
    await expect.poll(async()=>Math.abs(await point()-230)).toBeLessThan(1);
    await coverage();
    const matrix=await plane.evaluate(el=>{
      const m=new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return [m.m12,m.m13,m.m23,m.m42,m.m43];
    });
    assert.deepEqual(matrix,[0,0,0,0,-26]);
    await page.screenshot({path:`${output}/held-${width}.png`});
    await page.mouse.move(60,y,{steps:9});
    await page.waitForTimeout(200);
    await page.mouse.up();
    await expect.poll(depth).toBe(0);
    assert.ok(Math.abs(await point()-60)<1,'Crossing the loop and reversing must not jump on release');
    assert.equal(new URL(page.url()).pathname,'/');
    const still=await beltX();
    await page.waitForTimeout(180);
    assert.ok(Math.abs(await beltX()-still)<1,'Hover should hold the row after a drag');
    await page.mouse.move(20,10);
    await expect.poll(beltX).toBeLessThan(still-2);
    for(const fraction of [0,.23,.51,.99,1.01]){
      await page.evaluate(f=>{for(const animation of document.getAnimations()){if(animation.effect?.target?.classList?.contains('marquee-track'))animation.currentTime=Number(animation.effect.getTiming().duration)*f;}},fraction);
      await coverage();
      assert(await rows.locator('a').count()<=18,'Card window exceeds DOM budget');
    }
    measurements.push({width,cards:await rows.locator('a').count(),dom:await rows.locator('*').count()});
    await page.screenshot({path:`${output}/${width}.png`});
  }
  // Sample the actual CSS loop, including the frame when it returns to zero.
  await belt.evaluate(el=>{
    const loop=el.getAnimations()[0];
    loop.currentTime=Number(loop.effect.getTiming().duration)-500;
  });
  await coverage();
  const crossing=await belt.evaluate(async el=>{
    const animation=el.getAnimations()[0];
    const end=Number(animation.effect.getTiming().duration);
    const startedBefore=animation.currentTime<end;
    const deadline=performance.now()+3500;
    let empty=0;
    while(animation.currentTime<end+200 && performance.now()<deadline){
      await new Promise(resolve=>requestAnimationFrame(resolve));
      if(![...el.querySelectorAll('a')].some(a=>{
        const r=a.getBoundingClientRect();
        return r.right>0 && r.left<innerWidth;
      })) empty++;
    }
    return {empty,crossed:startedBefore && animation.currentTime>=end+200};
  });
  assert.deepEqual(crossing,{empty:0,crossed:true},'Loop must retain visible cards at the seam');

  // On touch devices, capture transfers from the original card to the whole row.
  const session=await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  const touch=async(type,x)=>session.send('Input.dispatchTouchEvent',{
    type,touchPoints:x?[{x,y:500}]:[],
  });
  await touch('touchStart',700);
  await touch('touchMove',665);
  const touchStart=await beltX();
  for (const x of [625,585,545,505]) await touch('touchMove',x);
  assert.ok(Math.abs(touchStart-await beltX()-160)<1,'Touch keeps tracking after implicit capture changes');
  await touch('touchEnd');
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await session.detach();
  await expect(plane).not.toHaveAttribute('data-gliding','');
  await expect.poll(depth).toBe(0);
  for (const fraction of [.51,.99]) {
    await page.evaluate(f=>{for(const animation of document.getAnimations()){if(animation.effect?.target?.classList?.contains('marquee-track'))animation.currentTime=Number(animation.effect.getTiming().duration)*f;}},fraction);
    await coverage();
    const target = await rows.first().locator('a').evaluateAll(cards=>cards.map(card=>({href:card.getAttribute('href'),rect:card.getBoundingClientRect()})).filter(({rect})=>rect.right>80&&rect.left<innerWidth-80).sort((a,b)=>Math.abs(a.rect.left-innerWidth/3)-Math.abs(b.rect.left-innerWidth/3))[0]);
    assert(target,'Missing fully visible pointer target');
    await page.mouse.click(Math.max(50,Math.min(1390,target.rect.x+target.rect.width/2)),target.rect.y+target.rect.height/2);
    await page.waitForURL(url=>url.pathname===target.href);
    await page.goto(base,{waitUntil:'domcontentloaded'});
    await gallery.scrollIntoViewIfNeeded();await waitForLanding();await coverage();
  }
  await page.keyboard.press("Shift");
  const visited=new Set(), order=[];
  await rows.first().locator('a[tabindex="0"],a:not([tabindex])').first().focus();
  for(let i=0;i<expected.length;i++){
    await expect.poll(()=>page.evaluate(()=>document.activeElement?.getAttribute('data-component-home-card')!==null)).toBe(true);
    const [href,slot]=await page.evaluate(()=>[document.activeElement.getAttribute('href'),Number(document.activeElement.closest('[data-marquee-slot]').dataset.marqueeSlot)]);
    assert.equal(slot,i,'Tab should follow visual order');
    assert(await page.evaluate(()=>{const card=document.activeElement,r=card.getBoundingClientRect(),clip=card.closest('.marquee').getBoundingClientRect();return r.left>=clip.left-1&&r.right<=clip.right+1;}),'Keyboard focus is clipped');
    assert.ok(expected.includes(href),`Unknown catalog item at ${i}`);
    order.push(href);
    assert(!visited.has(href),`Duplicate keyboard item ${href}`);visited.add(href);
    await page.keyboard.press('Tab');
  }
  assert.equal(visited.size,expected.length);
  assert(!(await page.evaluate(()=>Boolean(document.activeElement?.closest('.marquee')))),'Tab did not exit gallery');
  await page.keyboard.press('Shift+Tab');
  const backwards=new Set();
  for(let i=0;i<expected.length;i++){
    const href=await page.evaluate(()=>document.activeElement.getAttribute('href'));
    assert.equal(href,order[order.length-1-i]);
    assert(visited.has(href)&&!backwards.has(href),`Invalid reverse keyboard item ${href}`);backwards.add(href);
    if(i<expected.length-1) await page.keyboard.press('Shift+Tab');
  }
  assert.equal(backwards.size,expected.length);
  await rows.locator('[data-marquee-slot="0"] a').hover();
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
  await expect.poll(()=>page.evaluate(()=>document.activeElement?.closest('[data-marquee-slot]')?.getAttribute('data-marquee-slot'))).toBe(String(expected.length-1));
  await page.evaluate(()=>document.activeElement.blur());
  await page.evaluate(()=>scrollTo(0,0));
  await expect.poll(()=>rows.locator('video,[data-motion-preview]').count()).toBe(0);
  assert.deepEqual(errors,[]);
  const result={boundedCards:true,keyboardCatalog:visited.size,measurements,loop:true,emptyFrames:crossing.empty,touchDrag:true,pointerNavigation:true,hoverPause:true,reducedMotion:true,offscreenRelease:true};
  await fs.writeFile(`${output}/results.json`,JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
} finally { await browser.close(); }
