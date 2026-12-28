import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { chromium, expect } from 'playwright/test';
import sharp from 'sharp';

// Run with STYLE_RUN=before against the reference export, then STYLE_RUN=after
// against the candidate on the same machine. Do not disable CSS or GPU effects.
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const run = process.env.STYLE_RUN || 'after';
assert(['before', 'after'].includes(run));
const root = 'work/glass-folder-acceptance';
await mkdir(root + '/' + run, {recursive:true});
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'});
const results = [];
async function capture(name, target) {
  const file = root + '/' + run + '/' + name + '.png';
  const png = await target.screenshot({path:file});
  if (run === 'before') return;
  const decode = bytes => sharp(bytes).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const a = await decode(await readFile(root + '/before/' + name + '.png'));
  const b = await decode(png);
  assert.deepEqual(a.info,b.info,name + ' resized');
  let changed = 0, maxDelta = 0, totalDelta = 0;
  for(let i=0;i<a.data.length;i+=3) {
    const delta = Math.max(
      Math.abs(a.data[i] - b.data[i]),
      Math.abs(a.data[i+1] - b.data[i+1]),
      Math.abs(a.data[i+2] - b.data[i+2]),
    );
    if(delta) changed++;
    maxDelta = Math.max(maxDelta,delta);
    totalDelta += delta;
  }
  const meanDelta = totalDelta / (a.info.width * a.info.height);
  results.push({name,width:a.info.width,height:a.info.height,changed,maxDelta,meanDelta});
  // Chromium's GPU rasterizer can vary by one or two levels between cold
  // processes. Geometry and colors remain unchanged when this bound holds.
  assert(maxDelta <= 12 && meanDelta <= 1.5, `${name} visual difference exceeds raster tolerance`);
  console.log(name,changed,maxDelta,meanDelta.toFixed(3));
}
try {
  for(const width of [1440,390]) for(const colorScheme of ['light','dark']) {
    const page = await browser.newPage({viewport:{width,height:900},colorScheme});
    const prefix = width+'-'+colorScheme+'-';
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Pin the one external counter in the header for both exports.
    await page.route('https://api.github.com/**',r=>r.fulfill({json:{stargazers_count:123}}));
    await page.goto(base+'/components',{waitUntil:'load'});
    await page.evaluate(()=>document.fonts.ready);
    const card = page.locator('main [data-component-card$="/glass-folder"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await capture(prefix+'card',card);
    await card.locator('a').first().click();
    await page.mouse.move(0,0);
    await page.waitForURL('**/glass-folder');
    await expect(page.locator('main')).toHaveAttribute('data-component-entry-state','idle');
    const iframe = page.locator('main [data-component-document] iframe').first();
    const frame = iframe.contentFrame();
    await expect(frame.locator('body')).toHaveAttribute('data-motion-ready','true',{timeout:15000});
    await expect(frame.locator('canvas:not([data-ready])')).toHaveCount(0);
    await expect(frame.locator('.gf-root[data-entered]')).toHaveCount(3);
    await expect(frame.locator('.gf-key:visible')).toHaveCount(3);
    await expect(page.locator('html')).toHaveClass(new RegExp(colorScheme));
    const settle = async () => frame.locator('body').evaluate(async body=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      await Promise.allSettled(body.getAnimations({subtree:true}).map(a=>a.finished));
    });
    await page.waitForTimeout(500);
    await settle();
    await capture(prefix+'detail',page);
    const shot = async name => {
      await page.mouse.move(0,0);
      await settle();
      await capture(prefix+name,iframe);
    };
    await shot('closed');
    const hit = frame.locator('.gf-hit').first();
    // Chromium reports unscaled child coordinates for transformed iframes.
    const point = async target => {
      const box = await iframe.boundingBox();
      const {x,y} = await target.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return {x:(r.x+r.width/2)/innerWidth,y:(r.y+r.height/2)/innerHeight};
      });
      return [box.x+box.width*x,box.y+box.height*y];
    };
    await page.mouse.move(...await point(hit));
    await expect(frame.locator('.gf-root:hover')).toHaveCount(1);
    await settle();
    await capture(prefix+'hover',iframe);
    await page.mouse.click(...await point(hit));
    await expect(hit).toHaveAttribute('aria-expanded','true');
    await shot('open');
    await page.mouse.click(...await point(frame.locator('.gf-key--add').first()));
    await expect(frame.locator('.gf-feedback').first()).toContainText('Added a file');
    await shot('add');
    await page.mouse.click(...await point(frame.locator('.gf-key--more')));
    await expect(frame.locator('.gf-menu[data-open]')).toBeVisible();
    await shot('menu');
    await page.keyboard.press('Escape');
    await expect(frame.locator('.gf-menu[data-open]')).toHaveCount(0);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(prefix+'captured');
  }
  if(run==='after'){
    await writeFile(root+'/comparison.json',JSON.stringify(results,null,2));
    assert(results.every(x=>x.maxDelta <= 12 && x.meanDelta <= 1.5),'Review visual comparison bounds');
  }
} finally {await browser.close();}
