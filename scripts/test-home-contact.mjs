import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
  await page.goto("/?cta=original#contact");
  const panel = page.locator("#contact");
  const canvas = panel.locator("canvas");
  const button = panel.getByRole("button");
  await page.waitForFunction(() => document.querySelector(".contact-trail")?.width > 1000);
  await panel.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#contact .reveal")).opacity === "1");
  assert.equal(await canvas.evaluate(el => getComputedStyle(el).maskImage), "none", "The landscape continues behind the button");
  const box = await panel.boundingBox();
  const move = (x, y) => page.mouse.move(box.x + box.width * x, box.y + box.height * y);
  // The mark stays on the left even when the rest of the banner is clear.
  const waitForField = visible => page.waitForFunction(expected => {
    const el = document.querySelector(".contact-trail");
    const left = Math.floor(el.width / 3);
    const pixels = el.getContext("2d").getImageData(left, 0, el.width - left, el.height).data;
    return pixels.some(Boolean) === expected;
  }, visible, { polling: 90, timeout: 7000 });
  const markFrame = () => canvas.evaluate(el => {
    const pixels = el.getContext("2d").getImageData(0, 0, 300, el.height).data;
    let coverage = 0;
    for (let i = 3; i < pixels.length; i += 4) coverage += pixels[i];
    return coverage;
  });
  const sample = x => canvas.evaluate(async (el, x) => {
    await new Promise(resolve => requestAnimationFrame(resolve));
    const pixels = el.getContext("2d").getImageData(el.width * x - 24, el.height * .64 - 24, 48, 48).data;
    let ink = false;
    for (let i = 0; i < pixels.length; i += 4) {
      if (!pixels[i + 3]) continue;
      ink = true;
      if (Math.abs(pixels[i] - pixels[i + 2]) > 15) return "image";
    }
    return ink ? "dots" : "clear";
  }, x);

  await waitForField(true);
  const first = await markFrame();
  await page.waitForTimeout(450);
  assert.notEqual(await markFrame(), first, "The mark changes at rest without mouse input");
  assert.equal(await sample(.06), "image", "The mark reveals the hero landscape");
  assert.notEqual(await sample(.8), "image", "Ambient clusters do not simulate a mouse stroke");
  await move(.12, .64);
  await waitForField(false);
  await move(.13, .64);
  await move(.12, -.05);
  await move(.64, .64);
  assert.equal(await sample(.38), "clear", "Re-entry must not connect separate strokes");
  await move(.94, .64);
  assert.equal(await sample(.8), "image", "A fast sweep should reveal the hillside between pointer events");
  await waitForField(false);
  await waitForField(true);

  await button.click();
  const dialog = page.locator('dialog[open][data-growing-panel="contact"]');
  await dialog.locator('input[name="url"][required]').waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.ok(await button.evaluate(el => el === document.activeElement));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  await waitForField(false);
  await page.waitForFunction(() => document.querySelector(".contact-trail").getContext("2d")
    .getImageData(0, 0, 300, 400).data.some(Boolean));
  const still = await markFrame();
  await move(.8, .64);
  await page.waitForTimeout(350);
  assert.equal(await markFrame(), still, "Reduced motion keeps a static landscape mark");
  assert.equal(await sample(.8), "clear", "Reduced motion must keep the panel static");
} finally {
  await browser.close();
}
