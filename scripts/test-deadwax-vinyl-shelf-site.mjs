import fs from 'node:fs/promises';
import { chromium, expect } from 'playwright/test';
import assert from 'node:assert/strict';

const base=process.env.BASE_URL||'http://127.0.0.1:3000';
const output='work/deadwax-leibox-20261203';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1400}});
const errors=[];
page.on('pageerror',error=>errors.push({message:error.message,stack:error.stack}));
try{
  await page.goto(base+'/components?category=galleries');
  const card=page.locator('[data-component-card="/docs/animations/deadwax-vinyl-shelf"] a');
  await expect(card).toHaveCount(1);
  await card.click();
  await page.waitForURL(base+'/docs/animations/deadwax-vinyl-shelf');
  const iframe=page.locator('[data-component-demo-panel] iframe');
  await expect(iframe).toHaveCount(1);
  const frame=page.frameLocator('[data-component-demo-panel] iframe');
  await expect(frame.locator('.dw-root')).toHaveAttribute('data-ready','true',{timeout:20000});
  const state=await frame.locator('.dw-root').evaluate(element=>({width:element.clientWidth,height:element.clientHeight,view:element.dataset.view,brand:element.querySelector('.dw-brand').textContent}));
  assert.equal(state.brand,'LEIBOX');
  await expect(page.locator('[data-component-demo-poster]')).toHaveCount(0,{timeout:20000});
  await frame.locator('button[data-record-index="1"]').press('Enter');
  await expect(frame.locator('.dw-root')).toHaveAttribute('data-busy','false');
  await expect(frame.locator('.dw-title')).toHaveText('In Rainbows');
  const results=[];
  for(const width of [1440,768,375]){
    await page.setViewportSize({width,height:1400});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await expect(frame.locator('.dw-root')).toHaveAttribute('data-ready','true');
    await page.screenshot({path:output+`/site-live-${width}.png`});
    results.push({width,live:true,documentFits:true});
  }
  await fs.writeFile(output+'/site-flow-checks.json',JSON.stringify({entry:true,innerScene:state,select:true,layouts:results,errors},null,2));
  assert.deepEqual(errors,[]);
  console.log({entry:true,innerScene:state,select:true,layouts:results,errors});
}catch(error){
  await page.screenshot({path:output+'/site-flow-failure.png'});
  console.error({errors,frames:page.frames().map(frame=>frame.url()),poster:await page.locator('[data-component-demo-poster]').count()});
  throw error;
}finally{await browser.close();}
