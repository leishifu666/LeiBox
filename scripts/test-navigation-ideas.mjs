import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { navigationEntries } from '../src/data/navigation-ideas.ts';

const folder = 'outputs/navigation-ideas/public';
await fs.mkdir(folder, {recursive:true});
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'});
const failures = [];
// Click the visible glyph itself. Clicking the button's bounding box can hit
// the label and pass even when a squeezed or displaced icon is unusable.
async function inspectToggle(trigger, expanded) {
  const geometry = await trigger.evaluate((button, open) => {
    const rect = el => {
      const {x,y,width,height} = el.getBoundingClientRect();
      return {x:x+width/2, y:y+height/2, width, height};
    };
    const state = button.querySelector(open ? '.opened,.persistent' : '.closed,.persistent');
    const icon = state.querySelector(':scope > i, :scope > svg') || state;
    const graphic = icon.querySelector('.dots, svg, .burger');
    const disc = getComputedStyle(button,'::before');
    return {
      icon:rect(icon),
      opacity:getComputedStyle(state).opacity,
      round:button.classList.contains('round-toggle'),
      radius:disc.borderRadius,
      dots:[...state.querySelectorAll('.dots span')].map(rect),
      graphic:graphic && rect(graphic)
    };
  },expanded);
  const {icon,graphic,dots} = geometry;
  assert.equal(geometry.opacity,'1');
  assert.ok(icon.width > 0 && icon.height > 0);
  if(geometry.round) {
    assert.equal(geometry.radius,'50%');
    assert.ok(Math.abs(icon.width-icon.height)<.1,'Menu disc must be circular');
    assert.ok(Math.hypot(icon.x-graphic.x,icon.y-graphic.y)<.2,'Glyph must be centered in disc');
  }
  if(dots.length) {
    assert.equal(dots.length,2);
    assert.ok(dots.every(d=>Math.abs(d.width-d.height)<.1 && d.width>0));
    assert.ok(Math.abs(dots[0].y-dots[1].y)<.1);
    assert.ok(dots[1].x-dots[0].x>dots[0].width);
  }
  return icon;
}

async function test(width, height) {
  const touch = width === 375;
  const page = await browser.newPage({viewport:{width,height},hasTouch:touch});
  page.setDefaultTimeout(3200);
  page.on('pageerror', e => failures.push(String(e)));
  for (const [i, {slug}] of navigationEntries.entries()) {
    const snap = mode => page.screenshot({path:`${folder}/${width}-${i+1}-${mode}.png`});
    try {
      await page.goto(pathToFileURL('public/motion/' + slug + '.html').href);
      await page.evaluate(() => document.fonts.ready);
      const trigger = page.locator('.toggle');
      const press = locator => touch ? locator.tap() : locator.click();
      const pressIcon = ({x,y}) => touch ? page.touchscreen.tap(x,y) : page.mouse.click(x,y);
      const open = () => trigger.getAttribute('aria-expanded');
      await page.mouse.move(1,height-1);
      if(i===4) {
        const clipped = await page.locator('.dock').evaluate(dock => {
          const r = dock.getBoundingClientRect();
          return [...dock.querySelectorAll('.compact button')].some(button => {
            const b = button.getBoundingClientRect();
            return b.top<r.top || b.bottom>r.bottom || b.left<r.left || b.right>r.right;
          });
        });
        assert.equal(clipped,false,'Bottom bar clipped its controls on first paint');
      }
      await snap('closed');
      assert.equal(await open(),'false');
      const closedIcon = await inspectToggle(trigger,false);
      if (i===0) assert.equal(await trigger.locator('.dots span').count(),2);
      await pressIcon(closedIcon);
      assert.equal(await open(),'true');
      await page.waitForTimeout(1250);
      const openedIcon = await inspectToggle(trigger,true);
      if(i===0 || i===9) {
        assert.ok(Math.hypot(openedIcon.x-closedIcon.x,openedIcon.y-closedIcon.y)<.2,'Disc moved on open');
        assert.ok(Math.abs(openedIcon.width-closedIcon.width)<.1,'Disc changed diameter');
      }
      if(i===4) assert.ok(Math.abs(openedIcon.x-width/2)<.2 && Math.abs(openedIcon.width-openedIcon.height)<.1);
      if (i === 3 && !touch) await page.getByRole('button',{name:'Team',exact:true}).hover();
      if (i === 6 && !touch) await page.getByRole('button',{name:'Studio',exact:true}).hover();
      if (i === 0 && width > height) {
        await snap('primary');
        await page.locator('.links button').first().hover();
      }
      if ([0,3,6].includes(i)) await page.waitForTimeout(700);
      const shot = await snap('open');
      if (width === 1440 && process.argv.includes('--posters')) {
        await sharp(shot).resize(820).webp({quality:89}).toFile('public/assets/components/' + slug + '.webp');
      }
      const check = await page.locator('.stage').evaluate(stage => {
        const issues = [];
        for (const img of stage.querySelectorAll('img')) if (!img.naturalWidth) issues.push(img.dataset.media + ' image');
        for (const b of stage.querySelectorAll('button')) {
          if (b.closest('[inert]') || !b.offsetWidth) continue;
          const r=b.getBoundingClientRect();
          if (r.top < -1 || r.bottom>innerHeight+1 || r.left < -1 || r.right>innerWidth+1) issues.push(b.outerHTML.slice(0,68));
        }
        if(document.body.scrollWidth>innerWidth) issues.push('horizontal overflow');
        return issues;
      });
      assert.deepEqual(check,[]);
      if (width <= height && i===0) {
        await press(page.locator('.links button').first());
        await page.waitForTimeout(760);
        await snap('secondary');
        await press(page.locator('.back'));
      }
      if(i===7) {
        await press(page.locator('.theme'));
        assert.equal(await page.locator('.theme').getAttribute('aria-pressed'),'true');
      }
      await pressIcon(openedIcon);
      assert.equal(await open(),'false');
      if(i===8) {
        await page.waitForTimeout(720);
        await press(trigger.locator('.squares'));
        assert.equal(await open(),'true');
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(100);
      await trigger.focus();
      await page.keyboard.press('Enter');
      assert.equal(await open(),'true');
      await page.keyboard.press('Tab');
      assert.ok(await page.locator('nav :focus-visible, header :focus-visible').count());
      await page.keyboard.press('Escape');
      assert.equal(await open(),'false');
      assert.ok(await trigger.evaluate(b=>b===b.getRootNode().activeElement));
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.keyboard.press('Enter');
      await page.waitForTimeout(40);
      assert.equal(await page.locator('.stage').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0);
      await page.locator('nav [data-action]').first().click();
      if(i===0) await page.locator('.secondary [data-action]').first().click();
      assert.equal(await open(),'false');
      assert.ok(await page.locator('output').isVisible());
      console.log('PASS',width,slug);
    } catch(e) {
      failures.push([width,slug,String(e).slice(0,480)]);
    } finally {
      await page.emulateMedia({reducedMotion:'no-preference'});
    }
  }
  await page.close();
}
try {
  await Promise.all([test(375,812),test(768,1024),test(1440,900),test(2545,1273)]);
} finally {
  await browser.close();
}
assert.deepEqual(failures,[]);
