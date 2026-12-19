import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

// Run after npm start. Override TEST_BASE_URL for a deployed export.
const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3000');
const target = '/docs/animations/glass-folder';
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
const log = [];
const metadata = new WeakMap();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(45000);
  const checks = [];
  page.on('response', response => {
    const headers = response.headers();
    metadata.set(response.request(), {
      status: response.status(), cache: headers['x-cache'], policy: headers['cache-control'],
    });
  });
  page.on('requestfinished', request => {
    const path = new URL(request.url()).pathname;
    if (!path.endsWith('.txt') && !path.startsWith('/assets/motion/') && !request.isNavigationRequest() && request.resourceType() !== 'script') return;
    const t = request.timing();
    const row = { path, ...metadata.get(request), start: t.startTime, ttfb: Math.round(t.responseStart), ms: Math.round(t.responseEnd) };
    log.push(row);
    if (path.endsWith('.txt')) {
      checks.push(request.allHeaders().then(headers => {
        row.hasCookie = Boolean(headers.cookie);
        row.hasAuthorization = Boolean(headers.authorization);
        row.hasRange = Boolean(headers.range);
      }));
    }
  });
  page.on('pageerror', error => console.warn(error.message));
  await page.addInitScript(({ target }) => {
    if (window !== window.top) return;
    const marks = window.navMarks = {};
    window.longTasks = [];
    new PerformanceObserver(list => {
      for (const task of list.getEntries()) window.longTasks.push({ start: Math.round(performance.timeOrigin + task.startTime), ms: Math.round(task.duration) });
    }).observe({ type: 'longtask' });
    const mark = name => { marks[name] ??= Math.round(performance.timeOrigin + performance.now()); };
    window.addEventListener('click', event => {
      const path = event.target.closest('a')?.pathname;
      if (path === '/components') mark('browse');
      if (path === target) mark('open');
    }, true);
    function sample() {
      if (marks.browse && !marks.list && document.querySelector('main #components-title') && location.pathname === '/components') mark('list');
      if (marks.open) {
        if (document.querySelector('main [data-component-entry-preview]')) mark('cover');
        const detail = document.querySelector('main [data-component-document]');
        if (detail && location.pathname === target) {
          mark('detail');
          const panel = detail.querySelector('[data-component-demo-panel]');
          if (panel?.querySelector('iframe')) {
            mark('iframe');
            if (!panel.querySelector('[data-component-demo-poster]') && !document.querySelector('main [data-component-entry-preview]')) {
              mark('uncovered');
              return;
            }
          }
        }
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  }, { target });
  await page.goto(base.href, { waitUntil: 'load' });
  const browse = page.locator('[data-hero-actions] a[href="/components"]').first();
  await browse.waitFor();
  await page.waitForTimeout(1000);
  await browse.click();
  await page.waitForFunction(() => window.navMarks.list);
  const link = page.locator('main [data-component-card="' + target + '"] a[href="' + target + '"]').first();
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(750);
  await link.click();
  await page.waitForFunction(() => window.navMarks.uncovered);
  await Promise.all(checks);
  const { marks, tasks } = await page.evaluate(() => ({ marks: window.navMarks, tasks: window.longTasks }));
  const elapsed = Object.fromEntries(Object.entries(marks).map(([key, time]) => [key, time - (['browse','list'].includes(key) ? marks.browse : marks.open)]));
  const requests = log.map(({ start, ...row }) => ({ ...row, fromBrowse: Math.round(start - marks.browse), fromOpen: Math.round(start - marks.open) }));
  const longTasks = tasks.filter(t => t.start + t.ms >= marks.browse).map(t => ({ fromOpen: t.start - marks.open, ms: t.ms }));
  const result = { base: base.origin, elapsed, longTasks, requests };
  await mkdir('.tmp', { recursive: true });
  await writeFile('.tmp/navigation-' + base.hostname + '-' + Date.now() + '.json', JSON.stringify(result, null, 2));
  console.log(base.origin, elapsed, longTasks);
  console.table(requests.filter(r => r.path.endsWith('.txt') || r.path.startsWith('/assets/motion/') || r.fromOpen >= 0));
} finally {
  await browser.close();
}
