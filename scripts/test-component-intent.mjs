import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

// Start a local export with npm start. Only local responses may be delayed.
const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3000');
assert(['127.0.0.1', 'localhost'].includes(base.hostname));
const target = '/docs/animations/glass-folder';
const manifest = JSON.parse(await readFile('out/site-motion-manifest.json', 'utf8'));
const demo = manifest.components['glass-folder'].documentUrl;
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
const card = href => 'main [data-component-card="' + href + '"] a';
const pathOf = request => new URL(request.url()).pathname;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const seen = [];
  page.on('request', request => seen.push(pathOf(request)));
  await page.goto(new URL('/components', base).href, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  for (const slug of ['liquid-glass-button', 'liquid-glass-action-button', 'liquid-glass-tabs']) {
    const href = '/docs/animations/' + slug;
    const started = page.waitForRequest(request => pathOf(request).startsWith(href + '/__next.'), { timeout: 5000 });
    await page.locator(card(href)).first().focus();
    await started;
  }
  const first = '/docs/animations/liquid-glass-button/__next._tree.txt';
  await page.locator(card('/docs/animations/liquid-glass-button')).first().focus();
  await page.waitForTimeout(250);
  assert.equal(seen.filter(path => path === first).length, 1);
  const side = page.locator('aside [data-doc-nav="/docs/installation"]').first();
  const sideRequest = page.waitForRequest(request => pathOf(request).startsWith('/docs/installation/__next.'), { timeout: 5000 });
  await side.hover();
  await sideRequest;
  console.log('Three consecutive card intents, deduplication and sidebar prefetch passed.');
  await page.close();

  for (const touch of [false, true]) {
    const trial = await browser.newPage({ viewport: { width: touch ? 390 : 1440, height: 850 }, hasTouch: touch, isMobile: touch });
    if (touch) await trial.addInitScript(() => Object.defineProperty(navigator.connection, 'saveData', { value: true }));
    trial.on('pageerror', error => console.error(error.message));
    const requests = [];
    trial.on('request', req => requests.push(pathOf(req)));
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await trial.route(url => url.pathname === target + '.txt' || url.pathname.startsWith(target + '/__next.'), async route => {
      await gate;
      await route.continue();
    });
    try {
      await trial.goto(new URL('/components', base).href, { waitUntil: 'load' });
      await trial.waitForTimeout(touch ? 1500 : 600);
      if (touch) assert(!requests.some(path => path.startsWith('/docs/animations/') && path.endsWith('.txt')), 'Save-Data prevents speculative routes');
      const link = trial.locator(card(target)).first();
      await link.scrollIntoViewIfNeeded();
      assert(!requests.includes(demo));
      const early = trial.waitForRequest(req => pathOf(req) === demo, { timeout: 4000 });
      if (touch) await link.tap();
      else await link.click();
      await early;
      await trial.waitForSelector('[data-component-entry-preview]', { state: 'attached' });
      assert(!await trial.locator('main [data-component-document]').count());
      release();
      await trial.waitForSelector('main [data-component-document] [data-component-demo-panel] iframe');
      await trial.waitForSelector('[data-component-demo-poster]', { state: 'detached' });
      assert.equal(requests.filter(path => path === demo).length, 1);
      console.log((touch ? 'Touch with Save-Data' : 'Mouse') + ' started one shared preview while route data was blocked.');
    } finally {
      release();
      await trial.close();
    }
  }
} finally {
  await browser.close();
}
