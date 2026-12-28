import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const section = page.locator(".guides");
  const grid = section.locator(".guide-grid");
  const command = number => grid.locator(".guide-commands code").nth(number);
  const input = grid.locator(".guide-input");
  const result = grid.locator(".guide-result");

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await grid.waitFor();
  assert.equal(await section.locator(".section-line a").getAttribute("href"), "/docs");
  const prompt = await input.innerText();
  assert.ok(prompt.length > 3);
  await section.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".guide-commands code:nth-child(2)")).opacity === "1");
  assert.match(await command(1).textContent(), /^pnpm add /);
  assert.equal(await section.locator(".section-line button").count(), 0);
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".guide-result")).opacity === "1");
  assert.equal(await result.locator("code").innerText(), "GlassFolder.tsx");
  assert.ok(await grid.locator(".guide-render .guide-selection").evaluate(el =>
    Math.abs(el.getBoundingClientRect().left - el.closest(".guide-render").firstElementChild.getBoundingClientRect().left) < 1));

  // Enter the next cycle automatically, then switch motion off mid-typing.
  await page.waitForFunction(length => {
    const count = document.querySelector(".guide-input").innerText.length;
    return count > 0 && count < length;
  }, prompt.length);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(text => document.querySelector(".guide-input").innerText === text, prompt);
  assert.equal(await command(0).evaluate(el => getComputedStyle(el).opacity), "1");
  assert.equal(await result.evaluate(el => getComputedStyle(el).opacity), "0");
  assert.equal(await grid.locator("a").count(), 3);
  assert.equal(await grid.locator("a :is(button, input, [tabindex])").count(), 0);
  await grid.locator("a").first().press("Enter");
  await page.waitForURL("**/docs/installation#integrate-component");
  const heading = page.locator("#integrate-component:focus");
  await heading.waitFor();
  assert.ok(await heading.evaluate(el => {
    const top = el.getBoundingClientRect().top;
    return top >= parseFloat(getComputedStyle(el).getPropertyValue("--bar-h")) &&
      top <= parseFloat(getComputedStyle(el).scrollMarginTop) + 10;
  }), "The component instructions should land directly below the header");
  assert.match(await page.locator("article").innerText(), /npx skills add .* --skill leibox/);
} finally {
  await browser.close();
}
