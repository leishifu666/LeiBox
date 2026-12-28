import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
page.setDefaultTimeout(6000);
const footer = page.locator("footer.site-footer");

async function visit(url) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await footer.waitFor();
  await page.locator("html.lenis").waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
}

async function check(hash, { canvas = false, reduced = false, keyboard = false, logo = false, interrupt = false } = {}) {
  const link = footer.locator(logo ? ".footer-brand > a" : hash.endsWith("-top") ? ".footer-top" : `a[href="${hash}"]`);
  await link.scrollIntoViewIfNeeded();
  await link.evaluate((a, canvas) => {
    const port = canvas ? a.closest(".docs-canvas-content").parentElement : document.scrollingElement;
    port.scrollTo({ top: port.scrollHeight, behavior: "instant" });
    a.focus({ preventScroll: true });
    const sample = window.footerSample = { start: port.scrollTop, moved: false };
    a.addEventListener("click", () => {
      const target = document.querySelector(a.hash);
      const top = a.hash.endsWith("-top") ? 0 :
        Math.round(target.getBoundingClientRect().top + port.scrollTop - parseFloat(getComputedStyle(target).scrollMarginTop));
      function frame() {
        if (window.footerSample !== sample) return;
        const y = port.scrollTop;
        if (Math.abs(y - top) <= 1) sample.done = true;
        else {
          if (Math.abs(y - sample.start) > 1) sample.moved = true;
          requestAnimationFrame(frame);
        }
      }
      requestAnimationFrame(frame);
    }, { once: true });
  }, canvas);
  if (keyboard) await page.keyboard.press("Enter");
  else await link.click();
  if (interrupt) {
    await page.waitForFunction(() => window.footerSample.moved);
    await page.mouse.move(720, 250);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(700);
    const position = await link.evaluate(a => a.closest(".docs-canvas-content").parentElement.scrollTop);
    assert.ok(position > 0, "Wheel input should interrupt the canvas scroll");
    return;
  }
  await page.waitForFunction(h => location.hash === h && window.footerSample.done, hash);
  const sample = await page.evaluate(() => window.footerSample);
  assert.ok(sample.start > 0, "Must start down the page");
  assert.equal(sample.moved, !reduced, `Unexpected scroll transition for ${page.url()}`);
  if (!hash.endsWith("-top")) assert.equal(await page.evaluate(() => document.activeElement.id), hash.slice(1));
}

try {
  await visit("/");
  for (const hash of ["#showcase-title", "#faq-heading", "#home-top"]) {
    await check(hash);
    await check(hash, { keyboard: true });
  }
  await check("#home-top", { logo: true });
  await visit("/docs/animations/country-menu");
  await check("#page-top");
  await check("#page-top");
  for (const slug of ["asciify", "frost", "glass", "glyph-rain", "particle-scroll"]) {
    await visit("/docs/components/" + slug);
    if (slug === "frost") await check("#page-top", { canvas: true, interrupt: true });
    await check("#page-top", { canvas: true });
    await check("#page-top", { canvas: true, keyboard: true });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("html.lenis").waitFor({ state: "detached" });
  await check("#page-top", { canvas: true, reduced: true });
  console.log("Footer anchors passed on the homepage, regular documents and five canvas pages.");
} finally {
  await browser.close();
}
