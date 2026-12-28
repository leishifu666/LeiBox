import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.locator(".guide-preview").first().waitFor();
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    const { covers, tabs, pieces } = await page.evaluate(() => {
      const radius = el => getComputedStyle(el).borderTopLeftRadius;
      const covers = [...document.querySelectorAll(".guide-cover")].map(radius);
      const tabs = [...document.querySelectorAll(".guide-tabs span:first-child, .guide-render span:nth-child(2)")].map(el => {
        const panel = el.closest(".guide-preview");
        const box = panel.getBoundingClientRect();
        const item = el.getBoundingClientRect();
        const insets = [item.top - box.top];
        if (el.matches(".guide-tabs span")) insets.push(item.left - box.left);
        else insets.push(box.bottom - item.bottom);
        return { outer: radius(panel), inner: radius(el), insets };
      });
      const pieces = [...document.querySelectorAll(".story-preview .example-art")].map(el =>
        [radius(el), radius(el.closest(".live-example"))]);
      return { covers, tabs, pieces };
    });
    assert.deepEqual(covers, ["15px", "15px", "15px"]);
    assert.equal(tabs.length, 2);
    for (const { outer, inner, insets } of tabs) {
      assert.equal(outer, "15px");
      assert.equal(inner, "7px");
      for (const inset of insets) assert.ok(Math.abs(inset - 8) < 0.1, `${width}px viewport, inset ${inset}px`);
    }
    assert.ok(pieces.length);
    for (const [art, link] of pieces) {
      assert.match(art, /^[\d.]+px$/, "Non-square cards need a circular corner on both axes");
      assert.equal(art, link, "Artwork and its link must share a corner");
    }
  }
} finally {
  await browser.close();
}
