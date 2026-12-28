import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(10000);
  await page.goto("/#showcase-title", { waitUntil: "domcontentloaded" });
  const row = page.locator(".showcase [data-in-view] .example-strip");
  const link = row.locator(".live-example").nth(1);
  const art = link.locator(".example-art");
  const offset = () => row.evaluate(el => el.scrollLeft);
  const waitForDepth = pressed => page.waitForFunction(down => {
    const strip = document.querySelector(".example-strip");
    const transform = getComputedStyle(strip).transform;
    if (!down) return transform === "none";
    return transform !== "none" && new DOMMatrixReadOnly(transform).m43 === -26;
  }, pressed);
  const center = () => row.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  const poses = () => row.locator(".example-art, .example-caption").evaluateAll(nodes => nodes.map(el => {
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const m = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
    return {
      width: Math.round(box.width * 100) / 100,
      level: m.is2D && !m.b && !m.c && (style.rotate === "none" || parseFloat(style.rotate) === 0),
    };
  }));
  await row.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await row.locator(".live-example").evaluateAll(
    links => Promise.all(links.flatMap(el => el.getAnimations().map(a => a.finished)))
  );

  const resting = await poses();
  const origin = await center();
  const before = await art.boundingBox();
  const x = before.x + before.width * .7, y = before.y + before.height * .4;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await waitForDepth(true);
  const plane = await row.evaluate(el => {
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return { perspective: m.m34, y: m.m42, tilted: !!(m.m12 || m.m13 || m.m23) };
  });
  assert.ok(plane.perspective < 0 && !plane.tilted && plane.y === 0, "Press only changes depth");
  assert.ok(Math.abs((await center()).y - origin.y) < .01, "The row stays vertically centered");
  const held = await art.boundingBox();
  const grabX = box => box.x + box.width * .7;
  assert.ok(Math.abs(grabX(held) - x) < .6, "An off-center press keeps the grabbed point under the pointer");
  const pressed = await poses();
  const ratio = held.width / before.width;
  assert.ok(ratio > .95 && ratio < 1, "The row recedes slightly");
  pressed.forEach((part, i) => {
    assert.ok(part.level, "An off-center press must not tilt any card");
    assert.ok(Math.abs(part.width - resting[i].width * ratio) < .02, "All previews and captions share one plane");
  });
  assert.equal(await offset(), 0);

  // Half-pixel increments must not accumulate rounding errors.
  await page.mouse.move(x - 155, y, { steps: 10 });
  assert.ok(Math.abs(held.x - (await art.boundingBox()).x - 155) < .6, "The image follows the mouse in screen pixels");
  assert.deepEqual(await poses(), pressed, "Dragging left keeps the entire row level and depressed");
  await page.mouse.move(x - 60, y + 320, { steps: 5 });
  assert.deepEqual(await poses(), pressed, "Reversing direction does not change the press");
  await page.waitForTimeout(180);
  const stopped = await offset();
  const stoppedX = grabX(await art.boundingBox());
  assert.ok(Math.abs(stoppedX - (x - 60)) < .6, "The original grab is still aligned after reversing");
  await page.mouse.up();
  await waitForDepth(false);
  assert.equal(await offset(), stopped, "Stopping before release prevents a fling");
  assert.ok(Math.abs(grabX(await art.boundingBox()) - stoppedX) < .6, "Depth recovery does not slide the artwork");
  assert.deepEqual(await poses(), resting, "Releasing outside restores every preview and caption");
  assert.equal(new URL(page.url()).pathname, "/");

  const startX = (await center()).x;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 120, y, { steps: 5 });
  const near = (await center()).x - startX;
  await page.mouse.move(x + 180, y, { steps: 5 });
  const far = (await center()).x - startX;
  assert.ok(near > 0 && far > near && far < 2 * near, "Equal pulls meet more resistance near the edge");
  await page.mouse.up();
  await waitForDepth(false);
  assert.equal(await offset(), 0, "Releasing at the start returns to the first card");

  // Keep the browser's pointer capture, but give every run the same input cadence.
  async function coastAt(speed) {
    await row.evaluate(el => {
      el.scrollLeft = 320;
      el.addEventListener("pointerdown", event => {
        el.testPress = { id: event.pointerId, time: event.timeStamp };
      }, { once: true });
    });
    await page.mouse.move(850, y);
    await page.mouse.down();
    await waitForDepth(true);
    const released = await row.evaluate((el, speed) => {
      const { id, time } = el.testPress;
      delete el.testPress;
      function send(type, step) {
        const event = new PointerEvent(type, {
          bubbles: true, pointerType: "mouse", pointerId: id, buttons: type === "pointerup" ? 0 : 1,
          clientX: 850 - speed * step * .02,
        });
        Object.defineProperty(event, "timeStamp", { value: time + 500 + step * 20 });
        el.dispatchEvent(event);
      }
      for (let i = 1; i <= 20; i++) send("pointermove", i);
      const start = el.scrollLeft;
      send("pointerup", 20);
      return start;
    }, speed);
    await page.mouse.up();
    await waitForDepth(false);
    await page.waitForTimeout(430);
    return (await offset()) - released;
  }
  const slow = await coastAt(159);
  const nearThreshold = await coastAt(161);
  assert.ok(Math.abs(nearThreshold - slow) <= 3, "A slight change of speed must not trigger a sudden glide");
  assert.ok(await coastAt(350) > nearThreshold + 20, "A faster flick still carries momentum");
  await row.evaluate(el => { el.scrollLeft = 0; });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".showcase .slide-play").waitFor({ state: "hidden" });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 120, y, { steps: 5 });
  assert.deepEqual(await poses(), resting);
  await page.mouse.up();
  await page.waitForTimeout(350);
  assert.equal(await offset(), 120, "Reduced motion preserves manual scrolling without inertia");

  const href = await link.getAttribute("href");
  await art.click();
  await page.waitForURL(url => url.pathname === href, { waitUntil: "commit" });
  await page.close();

  const phone = await browser.newPage({ baseURL, viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await phone.goto("/#showcase-title", { waitUntil: "domcontentloaded" });
  const controls = phone.locator(".showcase .section-line[data-in-view] .slide-controls");
  await controls.locator(".slide-play").tap();
  await phone.locator(".example-strip[data-paused]").waitFor();
  const dots = controls.locator("button:not(.slide-play)");
  await dots.nth(2).tap();
  await controls.locator("button:nth-child(3)[aria-current]").waitFor();
  assert.ok(await dots.evaluateAll(items => items.every(dot => dot.offsetWidth === 32 && dot.offsetHeight === 44)));
  await controls.locator(".slide-play").tap();
  await phone.locator(".example-strip:not([data-paused])").waitFor();
} finally {
  await browser.close();
}
