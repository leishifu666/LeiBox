import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3000');
const label = process.env.ENTRY_RUN || 'current';
assert(/^[a-z0-9-]+$/.test(label));
const cold = process.env.ENTRY_COLD === '1';
let browser;
const results = [];
try {
  for (const width of [1440, 390]) {
    const slug = process.env.ENTRY_SLUG || 'glass-folder';
    assert(/^[a-z0-9-]+$/.test(slug));
    for (let run = 0; run < 3; run++) {
      // New pages alone still share the browser process's GPU caches.
      browser ??= await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.addInitScript(observationMs => {
        if (window !== top) return;
        let active, start, frame, previous;
        const tasks = [];
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) tasks.push({ at: entry.startTime, ms: entry.duration });
        }).observe({ type: 'longtask' });
        window.addEventListener('click', event => {
          const card = event.target.closest('[data-component-card]');
          if (!card) return;
          start = performance.now();
          previous = start;
          const trace = window.entryTrace = { slug: card.dataset.componentCard.split('/').pop(), maxFrame: 0, maxAnimationFrame: 0, maxPreviewFrame: 0, gaps: [] };
          active = true;
          function sample() {
            const time = performance.now();
            const gap = Math.round(time - previous);
            if (gap > 80) trace.gaps.push([Math.round(time - start), gap]);
            if (trace.uncovered) trace.maxPreviewFrame = Math.max(trace.maxPreviewFrame, gap);
            trace.maxFrame = Math.max(trace.maxFrame, gap);
            if (!trace.end) trace.maxAnimationFrame = trace.maxFrame;
            previous = time;
            if (document.querySelector('main [data-component-entry-preview]')) trace.cover ??= Math.round(time - start);
            const iframe = document.querySelector('main [data-component-document] iframe');
            if (iframe && !trace.iframe) {
              trace.iframe = Math.round(time - start);
              if (document.querySelector('main[data-component-entry-preview-active]')) {
                trace.stagedVisibility = getComputedStyle(iframe).visibility;
              }
            }
            const state = document.querySelector('main')?.dataset.componentEntryState;
            if (state === 'entering') trace.enter ??= Math.round(time - start);
            if (trace.enter && state === 'idle') trace.end ??= Math.round(time - start);
            if (trace.iframe && !document.querySelector('main [data-component-demo-poster], main [data-component-entry-preview]')) {
              trace.uncovered ??= Math.round(time - start);
            }
            if (trace.end && trace.uncovered && time - start > Math.max(trace.end, trace.uncovered) + observationMs) {
              trace.longTasks = tasks.filter(t => t.at >= start - 10 && t.at < start + trace.end).map(t => t.ms);
              trace.done = true;
              return;
            }
            frame = requestAnimationFrame(sample);
          }
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(sample);
        }, true);
        window.addEventListener('click', () => {
          if (!active) return;
          active = false;
          const trace = window.entryTrace;
          trace.clickMs = Math.round((performance.now() - start) * 10) / 10;
          const layer = document.querySelector('[data-component-entry-backdrop]');
          trace.cards = layer.querySelectorAll('[data-component-card]').length;
          trace.nodes = layer.querySelectorAll('*').length;
        });
      }, cold ? 3000 : 100);
      await page.goto(new URL('/components', base).href, { waitUntil: 'load' });
      await page.waitForSelector('main[data-component-entry-state="idle"]');
      await page.mouse.move(0, 0);
      const link = page.locator('main [data-component-card$="/' + slug + '"] a').first();
      await link.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      const y = await page.evaluate(() => scrollY);
      const visible = await page.locator('main [data-component-card]').evaluateAll(items => items.filter(item => {
        const rect = item.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < innerHeight;
      }).length);
      await link.click();
      await page.waitForFunction(() => window.entryTrace?.done, null, { timeout: 12000 });
      const trace = await page.evaluate(() => window.entryTrace);
      assert(Number.isFinite(trace.clickMs));
      if (trace.stagedVisibility) assert.equal(trace.stagedVisibility, 'hidden', 'The live demo must not cover the transition');
      assert.equal(trace.cards, visible - 1, 'Only visible neighbours belong in the backdrop');
      await page.goBack();
      await page.waitForURL('**/components');
      await page.waitForFunction(() => document.querySelector('main')?.dataset.componentEntryState === 'idle' && document.activeElement?.closest('[data-component-card]'));
      const after = await page.evaluate(() => scrollY);
      assert(Math.abs(after - y) < 3, 'Scroll was not restored');
      console.log(JSON.stringify({width, ...trace}));
      results.push({width, ...trace});
      await page.close();
      if (cold) {
        await browser.close();
        browser = undefined;
      }
    }
  }
  await mkdir('.tmp', { recursive: true });
  await writeFile('.tmp/entry-' + label + '.json', JSON.stringify(results, null, 2));
} finally { await browser?.close(); }
