import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium,expect} from 'playwright/test';

const base=process.env.BASE_URL||'http://127.0.0.1:3000',output='work/offline-leibox-20261203',href='/docs/animations/model-ring-lookbook';
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1400}}),errors=[];
page.on('pageerror',error=>errors.push(error.message));
try{
  await page.goto(base+'/components?category=galleries',{waitUntil:'networkidle'});
  const card=page.locator(`[data-component-card="${href}"]`);
  await expect(card).toHaveCount(1);await card.hover();
  await expect(card.locator('[data-scene-ready=true]')).toBeVisible({timeout:15000});
  const preview=card.frameLocator('iframe').locator('.ml-scene');
  await expect(preview).toHaveAttribute('data-ready','true');
  assert.equal(await preview.evaluate(node=>getComputedStyle(node).backgroundColor),'rgb(244, 244, 244)');
  const first=await preview.getAttribute('data-active');
  await expect.poll(()=>preview.getAttribute('data-active')).not.toBe(first);
  await page.mouse.move(270,5);await expect(card.locator('iframe')).toHaveCount(0);
  await card.locator('a').click();await page.waitForURL(base+href);
  await expect(page.locator('h1')).toHaveText('模特环形轮播');
  const frame=page.frameLocator('[data-component-demo-panel] iframe'),scene=frame.locator('.ml-scene');
  await expect(scene).toHaveAttribute('data-ready','true',{timeout:20000});
  await expect(page.locator('[data-component-demo-poster]')).toHaveCount(0,{timeout:15000});
  await expect(scene.locator('.ml-person')).toHaveCount(9);
  assert.equal(await scene.locator('.ml-person').evaluateAll(nodes=>nodes.every(image=>image.complete&&image.naturalWidth>0)),true,'embedded models render in the real opaque-origin demo');
  await frame.getByRole('button',{name:'Autoplay',exact:true}).click();
  await frame.getByRole('button',{name:'Return to first look',exact:true}).click();
  await expect(scene).toHaveAttribute('data-active','0');
  for(let index=1;index<=9;index++){
    await frame.locator('.ml-stage').press('ArrowRight');
    await expect(scene).toHaveAttribute('data-active',String(index%9));
    await expect.poll(()=>scene.locator('.ml-model').nth(index%9).locator('.ml-person').evaluate(image=>image.complete&&image.naturalWidth>=900&&image.naturalHeight>=1400)).toBe(true);
  }
  await frame.locator('.ml-stage').press('ArrowRight');await expect(scene).toHaveAttribute('data-active','1');
  await frame.getByRole('button',{name:'Shop the look',exact:true}).click();
  await expect(frame.getByRole('dialog',{name:'Look 02: Shuffle',exact:true})).toBeVisible();
  await frame.getByRole('button',{name:'Close look',exact:true}).click();
  const link=page.locator(`aside a[href="${href}"][aria-current="page"]`),popup=page.locator(`[data-sidebar-preview="${href}"]`);
  await link.hover();await expect(popup.locator('[data-scene-ready=true]')).toBeVisible({timeout:15000});
  const sidebar=popup.frameLocator('iframe').locator('.ml-scene');const initial=await sidebar.getAttribute('data-active');
  await expect.poll(()=>sidebar.getAttribute('data-active')).not.toBe(initial);
  await page.mouse.move(270,5);await expect(popup).toHaveCount(0);
  await link.focus();await expect(popup.locator('[data-scene-ready=true]')).toBeVisible();await link.blur();await expect(popup).toHaveCount(0);
  await expect(page.getByRole('link',{name:/Filatov/})).toHaveAttribute('href','https://filatov.design/');
  const layouts=[];
  for(const width of [375,768,1440]){
    await page.setViewportSize({width,height:1400});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await expect(scene).toHaveAttribute('data-ready','true');await page.screenshot({path:output+`/site-live-${width}.png`});
    layouts.push({width,live:true,fits:true});
  }
  assert.deepEqual(errors,[]);
  const checks={entry:true,images:true,interaction:true,cardPreview:true,sidebarPreview:true,focusPreview:true,releasesPreviews:true,attribution:true,layouts,errors};
  await fs.writeFile(output+'/site-flow-checks.json',JSON.stringify(checks,null,2));console.log(checks);
}catch(error){await page.screenshot({path:output+'/site-flow-failure.png'});console.error({errors});throw error;}finally{await browser.close();}
