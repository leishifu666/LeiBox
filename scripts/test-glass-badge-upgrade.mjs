import assert from 'node:assert/strict';
import { expect } from 'playwright/test';

export async function verifyGlassBadgeUpgrade(page, item) {
  const surface = page.locator('#demo [data-motion-surface]');
  const card = page.locator('#demo #modalCard');
  const action = page.locator('#demo #upgradeBtn');
  await surface.locator(':scope').waitFor();
  await page.waitForFunction(() => document.querySelector('#demo [data-motion-surface]').dataset.ready === 'true');
  assert.equal(await surface.getAttribute('data-renderer'), 'webgl');
  assert.equal(await card.getAttribute('aria-modal'), null, 'an embedded showcase does not trap the host page as a modal');
  assert.equal(await surface.evaluate(node => node.shadowRoot.activeElement), null, 'mount does not steal focus');
  await page.waitForTimeout(1400);
  const initial = await page.locator('#demo canvas').screenshot();
  await page.evaluate(() => {
    window.__badgeEvents = [];
    window.__update({ onUpgrade: () => window.__badgeEvents.push('upgrade'), onOpenChange: open => window.__badgeEvents.push(open) });
  });
  await action.hover();
  await page.waitForFunction(() => Number(document.querySelector('#demo [data-motion-surface]').shadowRoot.getElementById('upgradeShader').style.opacity) > .6);
  const hover = await page.locator('#demo canvas').screenshot();
  assert.notEqual(Buffer.compare(initial, hover), 0, 'hover changes the rendered 3D scene');
  await action.click();
  assert.deepEqual(await page.evaluate(() => window.__badgeEvents), ['upgrade']);
  assert.equal(await action.textContent().then(text => text.trim()), 'Upgrade to Pro', 'a demo never claims to activate a subscription');
  await action.focus();
  await page.keyboard.press('Shift+Tab');
  assert.equal(await surface.evaluate(node => node.shadowRoot.activeElement.id), 'notNowBtn');
  await page.keyboard.press('Tab');
  assert.equal(await surface.evaluate(node => node.shadowRoot.activeElement.id), 'upgradeBtn');
  await page.keyboard.press('Escape');
  await page.locator('#demo #replayBtn.is-visible').waitFor();
  assert.equal(await card.evaluate(node => node.inert), true);
  assert.equal(await surface.evaluate(node => node.shadowRoot.activeElement.id), 'replayBtn');
  const stopped = await page.evaluate(() => window.__motionFrames);
  await page.waitForTimeout(140);
  assert.equal(await page.evaluate(() => window.__motionFrames), stopped, 'dismissal stops RAF');
  await page.locator('#demo #replayBtn').click();
  assert.equal(await surface.getAttribute('data-open'), 'true');
  assert.equal(await surface.evaluate(node => node.shadowRoot.activeElement.id), 'modalCard');
  await page.evaluate(() => window.__update({ open:false }));
  await page.evaluate(() => window.__update({ open:true, reducedMotion:true, title:'Safe <heading>', description:'First line\nSecond line', locale:'zh' }));
  await page.waitForTimeout(80);
  assert.equal(await page.locator('#demo #modalTitle').textContent(), 'Safe <heading>');
  assert.equal(await page.locator('#demo #modalDescription').textContent(), 'First line\nSecond line');
  assert.equal(await action.textContent().then(text => text.trim()), '升级到 Pro');
  assert.deepEqual(await page.evaluate(() => window.__badgeEvents), ['upgrade', false, true], 'controlled updates do not emit user callbacks');
  const reduced = await surface.getAttribute('data-time');
  const frozenFrames = await page.evaluate(() => window.__motionFrames);
  await page.waitForTimeout(140);
  assert.equal(await surface.getAttribute('data-time'), reduced);
  assert.equal(await page.evaluate(() => window.__motionFrames), frozenFrames, 'reduced motion draws once, not continuously');
  await action.tap();
  assert.equal((await page.evaluate(() => window.__badgeEvents)).filter(value => value === 'upgrade').length, 2, 'touch invokes the real upgrade callback');
  await page.evaluate(() => window.__update({ reducedMotion:false, paused:false }));
  await page.waitForTimeout(120);
  await page.evaluate(() => window.__update({ paused:true }));
  await page.waitForTimeout(50);
  const paused = await surface.getAttribute('data-time');
  await page.waitForTimeout(130);
  assert.equal(await surface.getAttribute('data-time'), paused, 'pause preserves the pose clock');
  await page.evaluate(() => window.__update({ paused:false }));
  await page.waitForFunction(time => Number(document.querySelector('#demo [data-motion-surface]').dataset.time) > Number(time), paused);
  await page.locator('#demo').evaluate(node => { node.style.transform = 'translateY(2000px)'; });
  await page.waitForTimeout(100);
  const offscreen = await surface.getAttribute('data-time');
  await page.waitForTimeout(140);
  assert.equal(await surface.getAttribute('data-time'), offscreen, 'an offscreen scene stops its clock');
  await page.locator('#demo').evaluate(node => { node.style.transform = ''; });
  await page.waitForFunction(time => Number(document.querySelector('#demo [data-motion-surface]').dataset.time) > Number(time), offscreen);

  await page.evaluate(() => window.__mount('scope'));
  await page.locator('#scope #modalCard.is-visible').waitFor();
  assert.equal(await page.locator('#scope #modalTitle').textContent(), 'Keep writing with Pro');
  await action.focus();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#scope [data-motion-surface]').getAttribute('data-open'), 'true', 'Escape only closes the focused instance');
  await page.evaluate(() => {
    const canvas = document.querySelector('#scope [data-motion-surface]').shadowRoot.querySelector('canvas');
    window.__badgeScopeGL = canvas.getContext('webgl2') || canvas.getContext('webgl');
  });
  await page.evaluate(() => window.__unmount('scope'));
  assert.equal(await page.evaluate(() => window.__badgeScopeGL.isContextLost()), true, 'destroy releases the owned GPU context');

  await page.evaluate(() => {
    window.__originalBadgeContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return ['webgl','webgl2','experimental-webgl'].includes(type) ? null : window.__originalBadgeContext.call(this,type,...args);
    };
    window.__mount('fallback');
  });
  await page.locator('#fallback #modalCard.is-visible').waitFor();
  await page.evaluate(() => { HTMLCanvasElement.prototype.getContext = window.__originalBadgeContext; });
  assert.equal(await page.locator('#fallback [data-motion-surface]').getAttribute('data-renderer'), 'fallback');
  await page.locator('#fallback #notNowBtn').click();
  await page.locator('#fallback #replayBtn.is-visible').waitFor();
  await page.locator('#fallback #replayBtn').click();
  assert.equal(await page.locator('#fallback [data-motion-surface]').getAttribute('data-open'), 'true');
  await page.evaluate(() => window.__unmount('fallback'));

  await page.evaluate(() => window.__update({open:true,reducedMotion:true,paused:false,locale:'en',title:undefined,description:undefined,primaryLabel:undefined,secondaryLabel:undefined,background:'#f4f4f4',height:640}));
  await page.setViewportSize({width:640,height:1000});
  await page.waitForTimeout(80);
  if (item.framework === 'react') await surface.screenshot({path:'public/assets/components/glass-badge-upgrade.png'});
  await page.setViewportSize({width:1200,height:1000});
  await page.evaluate(() => window.__update({reducedMotion:false,background:'#f1f1f1'}));
}

export async function verifyGlassBadgeUpgradePreviews(page, base) {
  const href = '/docs/animations/glass-badge-upgrade';
  await page.goto(base + '/components?category=cards', {waitUntil:'networkidle'});
  const card = page.locator(`[data-component-card="${href}"]`);
  await card.hover();
  await expect(card.locator('[data-scene-ready=true]')).toBeVisible();
  const shader = card.frameLocator('iframe').locator('#upgradeShader');
  await expect(shader).toHaveAttribute('style', /opacity: 0\.[6-9]/, {timeout:7000});
  await page.mouse.move(270, 5);
  await expect(card.locator('iframe')).toHaveCount(0);

  await page.goto(base + href, {waitUntil:'networkidle'});
  for (const width of [375,768,1440]) {
    await page.setViewportSize({width,height:1000});
    await page.evaluate(() => scrollTo(0,0));
    await page.locator('[data-component-demo-poster]').waitFor({state:'detached'});
    const demo = page.frameLocator('section[aria-label="Demo"] iframe');
    await expect(demo.locator('#modalCard')).toHaveClass(/is-visible/);
    await page.waitForTimeout(1500);
    const bounds = await demo.locator('#modalCard').boundingBox();
    const frame = await page.locator('section[aria-label="Demo"] iframe').boundingBox();
    assert(bounds.x >= frame.x && bounds.x + bounds.width <= frame.x + frame.width + 1, 'live card fits the actual documentation container');
    await page.screenshot({path:`outputs/glass-badge-upgrade/docs-live-${width}.png`});
    await page.locator('section[aria-label="Demo"] iframe').screenshot({path:`outputs/glass-badge-upgrade/scene-live-${width}.png`});
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.evaluate(() => scrollTo(0,0));
  const link = page.locator(`aside a[href="${href}"][aria-current="page"]`);
  const popup = page.locator(`[data-sidebar-preview="${href}"]`);
  await link.hover();
  await expect(popup.locator('[data-scene-ready=true]')).toBeVisible();
  await expect(popup.frameLocator('iframe').locator('#upgradeShader')).toHaveAttribute('style', /opacity: 0\.[6-9]/, {timeout:7000});
  const bounds = await popup.boundingBox();
  assert(Math.abs(bounds.width - 224) < 2 && Math.abs(bounds.height - 168) < 2);
  await page.screenshot({path:'outputs/glass-badge-upgrade/sidebar-preview.png'});
  await page.mouse.move(270, 5);
  await expect(popup).toHaveCount(0);
  await link.focus();
  await expect(popup.locator('[data-scene-ready=true]')).toBeVisible();
  await link.blur();
  await expect(popup).toHaveCount(0);
  await expect(page.locator('a[href="https://x.com/jbedln"]')).toContainText('Jib');
  assert.equal(await page.locator('video').count(), 0, 'the reference video is not distributed in the documentation');
}
