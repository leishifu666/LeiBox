import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, expect } from 'playwright/test';

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3189';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = [];
const errors = [];
function trackErrors(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && /Failed to fetch|Refused to get unsafe header|InvalidStateError|responseText/.test(message.text())) {
      errors.push(message.text());
    }
  });
}
try {
  for (const status of [403, 200]) {
    const context = await browser.newContext(), page = await context.newPage();
    trackErrors(page);
    let calls = 0;
    await context.route('https://api.github.com/repos/**', route => {
      calls++;
      return route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(status === 200 ? { stargazers_count: 62 } : { message: 'rate limit exceeded' }) });
    });
    await page.goto(base, { waitUntil: 'networkidle' });
    await expect.poll(() => calls).toBeGreaterThan(0);
    for (let i = 0; i < 6; i++) { await page.evaluate(() => window.dispatchEvent(new Event('focus'))); await page.waitForTimeout(80); }
    report.push({ status, calls });
    assert.equal(calls, 1, `Repeated focus must respect ${status === 200 ? 'the cached value' : 'the failure cooldown'}`);
    await context.close();
  }

  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  trackErrors(page);
  // Reproduce the inspector's fetch logging and its read of the completed XHR body.
  await page.addInitScript(() => {
    const original = window.fetch;
    window.fetch = async (...args) => {
      if (!String(args[0]).startsWith('https://api.github.com/repos/')) return original(...args);
      try { return await original(...args); }
      catch (error) { console.error(error); throw error; }
    };
    const open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (...args) {
      if (String(args[1]).startsWith('https://api.github.com/repos/')) {
        this.addEventListener('loadend', () => { void this.responseText; });
      }
      return open.apply(this, args);
    };
  });
  let calls = 0;
  let value = 106;
  await context.route('https://api.github.com/repos/**', route => {
    calls++;
    if (value === null) return route.abort('failed');
    if (value === 'invalid') return route.fulfill({ body: 'Bad Gateway', headers: { 'access-control-allow-origin': '*' } });
    return route.fulfill({ json: { stargazers_count: value }, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.clock.install();
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const link = page.locator('header a[href="https://github.com/leishifu666/LeiBox"]').first();
  await expect(link).toHaveAccessibleName(/106$/);
  assert.equal(calls, 1);
  value = null;
  await context.setOffline(true);
  await page.clock.fastForward(301_000);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(link).toHaveAccessibleName(/106$/);
  assert.equal(calls, 1, 'Offline tabs must not request a star count');
  value = 107;
  await context.setOffline(false);
  await expect(link).toHaveAccessibleName(/107$/);
  assert.equal(calls, 2);
  value = null;
  const failed = page.waitForEvent('requestfailed', request => request.url().startsWith('https://api.github.com/repos/'));
  await page.clock.fastForward(301_000);
  await failed;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  assert.equal(calls, 3, 'A transport failure must respect the retry cooldown');
  await expect(link).toHaveAccessibleName(/107$/);
  value = 108;
  await page.clock.fastForward(61_000);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(link).toHaveAccessibleName(/108$/);
  const setHidden = hidden => page.evaluate(hidden => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  await setHidden(true);
  value = 109;
  await page.clock.fastForward(301_000);
  await expect(link).toHaveAccessibleName(/108$/);
  assert.equal(calls, 4, 'Background tabs must not request a star count');
  await setHidden(false);
  await expect(link).toHaveAccessibleName(/109$/);
  assert.equal(calls, 5);
  value = 'invalid';
  await page.clock.fastForward(301_000);
  await expect.poll(() => calls).toBe(6);
  await expect(link).toHaveAccessibleName(/109$/);
  value = 110;
  await page.clock.fastForward(61_000);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(link).toHaveAccessibleName(/110$/);
  assert.deepEqual(errors, []);
  report.push({ status: 'inspector, offline, reconnect, transport failure, recovery, visibility, malformed JSON', calls });
  await context.close();
} finally { await browser.close(); }
await fs.mkdir('outputs/performance-fix-20261106', { recursive: true });
await fs.writeFile('outputs/performance-fix-20261106/github-refresh.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
