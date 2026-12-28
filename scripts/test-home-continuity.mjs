import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, locale: "zh-CN" });
  page.setDefaultTimeout(15000);
  const center = selector => page.locator(selector).evaluate(el =>
    el.scrollIntoView({ block: "center", behavior: "instant" }));
  const backFrom = async href => {
    await page.waitForURL(url => url.pathname === href);
    await page.locator("h1").first().waitFor();
    await page.goBack({ waitUntil: "commit" });
    await page.locator('main[data-home-returning="true"]').waitFor();
  };
  const checkKeyboardReturn = async selector => {
    const link = page.locator(selector + " a:focus");
    const href = await link.getAttribute("href");
    const before = await link.boundingBox();
    await page.keyboard.press("Enter");
    await backFrom(href);
    await link.waitFor();
    assert.equal(await link.getAttribute("href"), href, "Focus returns to the activated card");
    const after = await link.boundingBox();
    assert.ok(Math.abs(before.x - after.x) < 2, selector + " restores the same horizontal position");
  };

  await page.addInitScript(() => {
    window.markEvents = [];
    for (const type of ["animationend", "animationcancel"]) {
      document.addEventListener(type, event => {
        if (event.target.matches("[data-hero-copy] > [data-morph-mark]")) {
          window.markEvents.push({ type, duration: event.elapsedTime });
        }
      });
    }
  });
  // A reload, unlike a return from a component, should complete the intro.
  await page.goto("/", { waitUntil: "domcontentloaded" });
  for (const reload of [false, true]) {
    if (reload) await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator('main[data-home-returning="false"]').waitFor();
    await page.waitForFunction(() => window.markEvents.length > 0);
    const events = await page.evaluate(() => window.markEvents);
    assert.deepEqual(events, [{ type: "animationend", duration: 1.9 }]);
  }
  const scrollStory = fraction => page.locator("#story").evaluate((el, progress) => window.scrollTo({
    top: scrollY + el.getBoundingClientRect().top + progress * (el.clientHeight - innerHeight),
    behavior: "instant",
  }), fraction);
  // Read computed styles, since the browser can run the fade on a view timeline.
  await scrollStory(.91);
  await page.locator('[data-demo="pixel-toggle"]:not([inert])').waitFor();
  const pieces = page.locator(".story-preview, .story-image, .story-label");
  assert.ok(await pieces.evaluateAll(nodes => nodes.every(el => getComputedStyle(el).opacity === "1")),
    "All previews and labels stay opaque after fading in");
  const carousel = page.locator('[data-demo="ink-spread-carousel"]');
  await carousel.hover();
  await carousel.locator('[data-scene-ready="true"]').waitFor();
  await page.waitForFunction(() => {
    const style = getComputedStyle(document.querySelector('[data-demo="ink-spread-carousel"]'));
    return Number(style.scale) > 1 && parseFloat(style.rotate) < 0 && Number(style.zIndex) > 0;
  });
  await page.mouse.move(720, 450);
  await page.waitForFunction(() => {
    const style = getComputedStyle(document.querySelector('[data-demo="ink-spread-carousel"]'));
    return style.scale === "none" && style.rotate === "none";
  });

  // This preview has landed while later previews are still travelling.
  await scrollStory(.52);
  await page.locator('[data-demo="pixel-toggle"][inert]').waitFor();
  const preview = page.locator('[data-demo="image-compare"]:not([inert]) a');
  await preview.waitFor();
  assert.equal(await preview.evaluate(el => getComputedStyle(el.parentElement).opacity), "1");
  await preview.click();
  await backFrom("/docs/animations/image-compare");

  await center(".showcase");
  await page.locator(".showcase .slide-play").click();
  const row = page.locator(".example-strip");
  await row.evaluate(el => { el.scrollLeft = 1095; });
  await row.locator("a").nth(4).focus();
  await checkKeyboardReturn(".example-strip");
  assert.equal(await row.getAttribute("data-paused"), "", "An explicit pause survives a round trip");

  await center(".marquee");
  await page.locator(".marquee a:not([tabindex='-1'])").first().focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await checkKeyboardReturn(".marquee");

  await page.keyboard.press("Control+k");
  const input = page.locator("dialog[open] input:focus");
  await input.waitFor();
  const fullyOpen = () => page.waitForFunction(() =>
    document.querySelector("dialog[open] [data-search-surface]")?.style.width === "");
  await fullyOpen();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => {
    const content = document.querySelector("dialog[open] [data-search-surface] > div");
    const opacity = content && Number(getComputedStyle(content).opacity);
    return opacity > 0 && opacity < .9;
  });
  await page.keyboard.press("Control+k");
  await fullyOpen();
  assert.equal(await input.count(), 1, "An interrupted close must keep the search input active");
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "detached" });

  await center(".questions");
  const questions = page.locator(".questions button");
  const settle = () => page.locator(".question-list").evaluate(el =>
    Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)));
  await questions.first().click();
  await settle();
  const second = questions.nth(1);
  const { x, y, width, height } = await second.boundingBox();
  const clickAgain = () => page.mouse.click(x + width / 2, y + height / 2);
  await clickAgain();
  await settle();
  assert.equal(await second.getAttribute("aria-expanded"), "true");
  assert.ok(Math.abs((await second.boundingBox()).y - y) < 2, "The next question stays under the pointer");
  await clickAgain();
  assert.equal(await second.getAttribute("aria-expanded"), "false");
} finally {
  await browser.close();
}
