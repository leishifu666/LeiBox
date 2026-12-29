import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
async function checkProfiles(footer) {
  const links = footer.locator(".footer-profiles a");
  await links.first().scrollIntoViewIfNeeded();
  await links.evaluateAll(items => Promise.all(items.map(a => a.querySelector("img").decode())));
  const headings = await footer.locator(".footer-groups nav h3").evaluateAll(items =>
    items.map(h => ({ x: h.getBoundingClientRect().left, y: h.getBoundingClientRect().top })));
  assert.equal(headings.length, 5);
  assert.ok(headings.every((h, i) => h.y === headings[0].y && (!i || h.x > headings[i - 1].x)));
  const positions = await links.evaluateAll(items => items.map(a => a.getBoundingClientRect().toJSON()));
  assert.ok(positions.every((r, i) => r.left === headings.at(-1).x && (!i || r.top >= positions[i - 1].bottom)),
    "Social links should form the rightmost column of the footer");
  const profiles = await links.evaluateAll(items => items.map(a => ({
    url: a.href, target: a.target, label: a.innerText.trim(), visible: a.getClientRects().length > 0,
  })));
  assert.equal(profiles.length, 6);
  assert.equal(new Set(profiles.map(p => new URL(p.url).hostname)).size, 6);
  for (const { url, target, label, visible } of profiles) {
    const { protocol, pathname } = new URL(url);
    assert.equal(protocol, "https:");
    assert.ok(!["/", "/user/self"].includes(pathname), `Expected a public profile at ${url}`);
    assert.ok(label && visible, `Missing platform label for ${url}`);
    assert.equal(target, "_blank");
  }
  assert.equal(await footer.locator(".footer-profiles a[href*='xiaohongshu.com/user/profile/']").count(), 1);
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
  await page.goto("/");
  const home = page.locator("#home-footer");
  const mark = home.locator(".footer-wordmark");
  assert.equal(await page.locator("#footer-options").count(), 0);
  assert.equal(await mark.getAttribute("data-finish"), "dots");
  assert.equal(await mark.getAttribute("aria-hidden"), "true");
  await mark.scrollIntoViewIfNeeded();
  await checkProfiles(home);
  const canvas = mark.locator("canvas");
  await page.waitForFunction(() => document.querySelector(".footer-wordmark canvas")?.width > 300);
  await page.evaluate(() => document.fonts.ready);
  const slot = await mark.boundingBox();
  const art = await canvas.boundingBox();
  assert.ok(slot && art && Math.abs(slot.width - art.width) < 1);
  assert.ok(Math.abs(slot.y - art.y) < 1);
  const copyright = home.locator(".footer-base");
  const gap = async () => (await canvas.boundingBox()).y - (await copyright.boundingBox()).y;
  const offset = await gap();
  await page.evaluate(dy => scrollBy({ top: -dy, behavior: "instant" }), art.height / 2);
  const partial = await canvas.boundingBox();
  assert.ok(Math.abs(partial.y - art.y - art.height / 2) < 1);
  assert.ok(Math.abs(await gap() - offset) < 1, "The entire dot grid scrolls with the copyright row");
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));

  const pixels = () => canvas.screenshot();
  const checkInk = () => canvas.evaluate(el => {
    const data = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
    let ink = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      if (data[i] !== data[i + 1] || data[i + 1] !== data[i + 2]) throw Error("Unexpected coloured dot");
      ink++;
    }
    return ink > el.width * el.height * .1;
  });
  const rest = await pixels();
  const x = art.x + art.width * .36, y = art.y + art.height * .47;
  await page.mouse.move(x, y);
  await page.waitForTimeout(850);
  const hover = await pixels();
  assert.ok(!hover.equals(rest), "Moving the pointer displaces nearby dots");
  await page.mouse.click(x, y);
  await page.waitForTimeout(160);
  assert.ok(!(await pixels()).equals(hover), "A click sends a wave beyond the hovered dots");
  assert.ok(await checkInk());
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1900);
  assert.ok((await pixels()).equals(rest), "Dots return to their original positions");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(200);
  const reduced = await pixels();
  await canvas.click({ position: { x: art.width * .36, y: art.height * .47 } });
  await page.waitForTimeout(160);
  assert.ok((await pixels()).equals(reduced), "Reduced motion keeps the full wordmark still");
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // A native fragment can leave the URL on the homepage while the docs stay rendered on Back.
  await home.locator(".footer-top").click();
  await page.waitForFunction(() => location.hash === "#home-top" && scrollY === 0);
  await home.locator('a[href="/docs"]').click();
  await page.locator('.site-footer[data-variant="docs"]').waitFor();
  await checkProfiles(page.locator('.site-footer[data-variant="docs"]'));
  assert.equal(await page.locator(".footer-wordmark").count(), 0);
  await page.goBack();
  await home.waitFor();
  assert.equal(new URL(page.url()).pathname, "/");
  await page.goto("/?footer=02#home-footer");
  const options = page.locator("#footer-options");
  await options.waitFor();
  assert.equal(await page.locator("#faq-heading").count(), 1);
  const firstQuestion = home.locator(".question-list button").first();
  await firstQuestion.click();
  assert.equal(await firstQuestion.getAttribute("aria-expanded"), "true");
  for (const key of ["01", "03", "04", "05", "06", "07"]) {
    await options.getByRole("button", { name: new RegExp("^" + key) }).click();
    assert.equal(new URL(page.url()).searchParams.get("footer"), key);
    assert.equal(await home.locator(".footer-groups nav:not(.footer-profiles)").count(), 4);
    assert.equal(await home.locator(".footer-profiles a").count(), 6);
    assert.equal(await page.locator("#faq-heading").count(), 1);
    assert.equal(await home.locator(".question-list").count(), 0);
  }
  assert.equal(await mark.getAttribute("data-finish"), "dots");
} finally {
  await browser.close();
}
