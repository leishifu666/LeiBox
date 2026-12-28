import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, locale: "zh-CN" });
  const errors = [], requests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/assets/motion/") && url.pathname.endsWith(".html")) requests.push(url.pathname);
  });
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.locator("main[data-home-returning]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const playing = page.locator('[data-preview-state="playing"]');
  const gallery = page.locator(".feature-grid");
  const demo = slug => gallery.locator(`[data-motion-preview="${slug}"]`);
  const landscape = await page.locator("[data-demo-landscape]").evaluate(img => img.currentSrc);
  assert.match(landscape, /\/assets\/optimized\/misty-hills-/);
  assert.equal(await page.locator("#home-footer canvas").evaluate(canvas => canvas.width), 300,
    "The offscreen footer should not allocate its display-sized canvas");

  const [start, stripEnd, features] = await page.evaluate(() => {
    const y = selector => document.querySelector(selector).getBoundingClientRect().top + scrollY;
    return [y("#story") - 187, y(".collection") - 139, y(".feature-grid")];
  });
  await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), start);
  await page.waitForTimeout(500);
  requests.length = 0;
  // Report wall-clock frame gaps, but enforce the work budget, not the test PC's refresh rate.
  const scroll = async (to, duration) => page.evaluate(async ([to, duration]) => {
    const from = scrollY, start = performance.now(), gaps = [];
    let last = start, peak = 0;
    await new Promise(resolve => {
      function tick() {
        const now = performance.now();
        gaps.push(now - last);
        last = now;
        const fraction = Math.min(1, (now - start) / duration);
        scrollTo({ top: from + (to - from) * fraction, behavior: "instant" });
        peak = Math.max(peak, document.querySelectorAll("[data-scene-ready]").length);
        if (fraction < 1) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
    return { peak, maxGapMs: Math.round(Math.max(...gaps)), over50ms: gaps.filter(gap => gap > 50).length };
  }, [to, duration]);
  const story = await scroll(stripEnd, 4800);
  const row = await scroll(features + 257, 2300);
  console.log({ story, row, requests });
  assert.equal(story.peak + row.peak, 0, "Scrolling through the story should only use posters");
  assert.deepEqual(requests, [], "Do not fetch demo documents while scrolling");
  await page.waitForTimeout(400);
  assert.equal(await gallery.locator(':scope > .live-example [data-preview-state="playing"]').count(), 0,
    "A sliver of a card should not start the demo");
  await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), features - 78);
  await page.waitForFunction(() => document.querySelectorAll('.feature-grid [data-scene-ready="true"]').length === 7);
  assert.equal(await playing.count(), 7);

  const manifest = JSON.parse(readFileSync(new URL("../src/data/site-motion.json", import.meta.url))).components;
  for (const preview of await gallery.locator("[data-motion-preview]").all()) {
    const slug = await preview.getAttribute("data-motion-preview");
    const iframe = preview.locator("iframe");
    const detail = readFileSync(new URL("../public" + manifest[slug].documentUrl, import.meta.url), "utf8");
    assert.ok((await iframe.getAttribute("srcdoc")) === detail, slug + " should use the unmodified detail demo");
    assert.ok(await iframe.evaluate(el => el.tabIndex >= 0 && !el.closest("[inert]")), slug + " should be interactive");
  }
  const renderer = await page.evaluate(() => document.createElement("canvas").getContext("webgl2") ? "webgl2" : "canvas2d");
  const carousel = demo("elemental-card-carousel").frameLocator("iframe").locator("#stage");
  assert.equal(await carousel.getAttribute("data-renderer"), renderer);
  assert.equal(await carousel.getAttribute("data-theme"), "dark");
  assert.equal(await demo("focus-switch").frameLocator("iframe").locator("focus-switch").evaluate(node => node.mode), renderer);
  const auto = demo("card-swap").frameLocator("iframe").locator("#card-swap-auto");
  await auto.waitFor();
  await auto.press("Space");
  assert.ok(await auto.isChecked());

  // Keep the user's selection while a partially visible demo is still on screen.
  await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), features + 200);
  await page.waitForTimeout(450);
  assert.ok(await auto.isChecked());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("[data-scene-ready]").first().waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
  console.log("PASS: scroll budget, responsive background, original interactive demos, state retention and reduced motion");
} finally {
  await browser.close();
}
