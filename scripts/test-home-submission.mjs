import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/?cta=02#contact", { timeout: 60000 });
  const contact = page.locator("#contact");
  const submit = contact.getByRole("button");
  const options = page.locator('button[aria-controls="contact"]');
  const dialog = page.locator('dialog[open][data-growing-panel="contact"]');
  const choose = async id => {
    await options.filter({ hasText: id }).click();
    await page.locator(`#contact[data-cta="${id}"]`).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("cta"), id);
    assert.equal(await options.count(), 3);
  };
  const center = locator => locator.evaluate(el => {
    const b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  });
  await page.locator('#contact .reveal[data-in-view]').waitFor();
  await page.waitForFunction(() => document.querySelector("#contact [aria-hidden] > span")?.style.transform);
  await page.waitForTimeout(1200);
  const ball = contact.locator('[data-shape="globe"]');
  const [x, y] = await center(ball);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 146, y - 117, { steps: 9 });
  await page.waitForTimeout(270);
  assert.ok((await center(ball))[0] < x - 65, "The globe follows the drag");
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1350);
  assert.ok(Math.abs((await center(ball))[0] - x) < 14, "The globe returns to the pile");

  const guide = page.locator(".skill-install a");
  const toggle = page.locator("[data-language-toggle]:visible").first();
  async function checkGuide(lang, label) {
    // The font bootstrap sets html.lang before the saved preference reaches React.
    await toggle.and(page.locator(`[lang="${lang === "en" ? "zh-CN" : "en"}"]`)).waitFor();
    await page.waitForFunction(lang => document.documentElement.lang === lang &&
      !document.documentElement.dataset.languageTransition, lang);
    assert.equal((await guide.textContent()).trim(), label);
    assert.equal(await guide.getAttribute("href"), "/docs/mcp#install-skill");
  }
  await checkGuide("zh-CN", "接入指南");
  await toggle.click();
  await checkGuide("en", "Setup guide");
  await page.reload();
  await checkGuide("en", "Setup guide");
  await toggle.click();
  await checkGuide("zh-CN", "接入指南");

  await choose("03");
  const canvas = contact.locator("canvas");
  const pixels = () => canvas.evaluate(el => el.toDataURL());
  await page.waitForTimeout(1200);
  const still = await pixels();
  const [cx, cy] = await center(canvas);
  await page.mouse.click(cx, cy);
  await page.waitForTimeout(180);
  assert.ok(await pixels() !== still, "Clicking the counter sends a ripple through the dots");
  await choose("06");
  const key = contact.locator('[data-letter][data-key="O"]');
  const [, keyY] = await center(key);
  assert.ok(keyY > 0 && keyY < page.viewportSize().height, "Switching keeps the artwork on screen");
  await key.hover();
  await page.waitForFunction(() => document.querySelector('[data-key="O"][data-pressed]'));
  await page.keyboard.press("b");
  await page.waitForFunction(() => document.querySelector('[data-key="B"][data-pressed]'));
  await page.reload();
  await page.locator('#contact[data-cta="06"]').waitFor();
  await checkGuide("zh-CN", "接入指南");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const geometry = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const btn = rect(".guides .primary-action");
      const title = rect("#guides-heading");
      const lastCard = rect(".guide-grid a:last-child");
      const cmd = rect(".skill-install > div");
      const setup = rect(".skill-install a");
      return {
        buttons: document.querySelectorAll(".landing-main .primary-action [data-soft-arrow]").length,
        right: btn.right - lastCard.right, mid: btn.top + btn.height / 2 - title.top - title.height / 2,
        skill: innerWidth < 768 ? setup.left + setup.width / 2 - cmd.left - cmd.width / 2
          : setup.top + setup.height / 2 - cmd.top - cmd.height / 2,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    console.log(width, geometry);
    assert.equal(geometry.buttons, 5);
    for (const key of ["right", "mid", "skill", "overflow"]) assert.ok(Math.abs(geometry[key]) < 1, key);
    for (const id of ["02", "03", "06"]) {
      await choose(id);
      if (id === "03") {
        await page.waitForTimeout(250);
        const before = await pixels();
        await canvas.click();
        await page.waitForTimeout(200);
        assert.ok(await pixels() === before, "Reduced motion keeps the dots still");
      }
      await submit.click();
      await dialog.locator('input[name="url"][required]').waitFor();
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      assert.ok(await submit.evaluate(el => document.activeElement === el));
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
