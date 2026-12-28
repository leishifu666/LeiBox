import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "playwright/test";

const baseURL = process.env.TEST_BASE_URL || process.env.BASE_URL || "http://127.0.0.1:3001";
const output = path.resolve("outputs/agent-demo");
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const errors = [];
  context.on("page", page => page.on("pageerror", error => errors.push(error.message)));
  // Keep the machine clipboard untouched while verifying both the tour and a real copy.
  await context.addInitScript(() => {
    window.copies = [];
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async text => window.copies.push(text) } });
  });
  const live = await context.newPage();
  await live.goto("/components", { waitUntil: "domcontentloaded" });
  const cards = root => root.locator(".catalog-grid [data-component-card]");
  const summaries = nodes => nodes.slice(0, 6).map(node => [
    node.dataset.componentCard, node.querySelector("h3").textContent, node.querySelector("img").getAttribute("src"),
  ]);
  const original = await cards(live).evaluateAll(summaries);
  assert.equal(original.length, 6);
  const examples = [];
  for (const [agent, slug, file] of [
    ["codex", "deadwax-vinyl-shelf", "DeadwaxVinylShelf.tsx"],
    ["claude", "country-menu", "CountryMenu.tsx"],
  ]) {
    await live.goto("/docs/animations/" + slug, { waitUntil: "domcontentloaded" });
    const title = await live.locator(".component-heading h1").innerText();
    const trigger = live.locator('.component-actions [aria-haspopup="menu"]');
    // The static button may be painted before hydration on a direct docs visit.
    await expect(async () => {
      if (await trigger.getAttribute("aria-expanded") === "false") await trigger.click();
      await expect(live.locator('[data-copy-item=prompt]')).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 8000 });
    const choices = await live.locator(".component-actions [role=menuitem]").allTextContents();
    assert(choices.length >= 5);
    await live.locator('[data-copy-item=prompt]').click();
    await expect(live.locator('[data-copy-item=prompt]')).toContainText("已复制");
    const prompt = await live.evaluate(() => window.copies[0]);
    assert(prompt?.length > 0);
    examples.push({ agent, title, file, prompt, choices });
  }
  assert.notEqual(examples[0].prompt, examples[1].prompt);
  await live.close();

  const page = await context.newPage();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const demo = page.locator(".agent-demo");
  const viewport = demo.locator(".g4-plate");
  const dock = demo.locator("[data-ap-dock]");
  const icons = dock.locator("[data-app-icon]");
  const pointer = demo.locator(".tour-pointer");
  const frame = demo.frameLocator("iframe");
  const tour = frame.locator("[data-catalog-tour]");
  const center = () => viewport.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  for (const [width, height, columns] of [[375, 812, 1], [768, 1024, 2], [1440, 900, 3]]) {
    await page.setViewportSize({ width, height });
    await center();
    await expect(demo).toHaveAttribute("data-playing", "false");
    await expect(tour).toHaveAttribute("data-catalog-tour", "catalog");
    await expect(pointer).toHaveCSS("opacity", "0");
    await expect(dock).toBeInViewport({ ratio: 1 });
    const plate = await viewport.boundingBox();
    const bar = await dock.boundingBox();
    assert(Math.abs(bar.x + bar.width / 2 - plate.x - plate.width / 2) < 1);
    const overlap = plate.y + plate.height - bar.y;
    assert(width === 375 ? overlap > 25 && overlap < 32 : Math.abs(overlap - 40) < 1);
    assert.deepEqual(await icons.evaluateAll(nodes => nodes.map(n => n.dataset.appIcon)), ["finder", "leibox", "codex", "claude"]);
    await icons.locator("img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
    await expect.poll(() => frame.locator(".catalog-grid").evaluate(el =>
      getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(columns);
    assert.deepEqual(await cards(frame).evaluateAll(summaries), original);
    if (columns === 3) {
      const title = await cards(frame).nth(4).locator("h3").boundingBox();
      assert(title.y + title.height < bar.y, "the Dock must clear the second row of card titles");
    }
    await cards(frame).locator("img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
    assert(await frame.locator("body").evaluate(el => el.inert && el.scrollWidth <= innerWidth));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: path.join(output, "catalog-" + width + ".png") });
  }
  await expect(frame.locator("[data-stage]")).toHaveCount(0);
  await page.locator("[data-hero-actions] a").evaluate(node => node.focus({ preventScroll: true }));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(demo).toHaveAttribute("data-playing", "true");
  async function checkRecord(container) {
    const shelf = container.locator(".dw-root");
    await expect(shelf.locator(".dw-title span")).toHaveText("IGOR");
    await expect(shelf.locator('[data-record-index][aria-label^="Flower Boy"]')).toBeInViewport({ ratio: .95 });
    await expect(shelf.locator(".dw-title span")).toHaveText("Flower Boy");
    await expect(shelf).toHaveAttribute("data-busy", "false");
    await expect(shelf).toHaveAttribute("data-playing", "false");
    const cover = shelf.locator('.dw-cover-front img[src$="flower-boy.webp"]');
    await expect(cover).toBeVisible();
    await cover.evaluate(image => image.decode());
  }
  for (const { agent, title, file, prompt, choices } of examples) {
    await expect(tour).toHaveAttribute("data-tour-agent", agent);
    if (agent === "codex") {
      await expect(frame.locator(".catalog-filter input")).toHaveValue(title);
      await expect(cards(frame).locator("h3")).toHaveText([title]);
      await expect(frame.locator(".docs-outline")).toHaveCount(0);
    }
    await expect(frame.locator(".component-heading h1")).toHaveText(title, { timeout: 8000 });
    const detail = frame.locator("[data-component-demo-panel]");
    if (agent === "codex") {
      await checkRecord(detail);
    } else {
      await expect(detail.locator('[role=combobox]')).toHaveAttribute("aria-expanded", "true");
      await expect(detail.locator('[data-lang=zh]')).toHaveAttribute("aria-selected", "true");
      await page.waitForTimeout(900);
    }
    await page.screenshot({ path: path.join(output, agent + "-detail.png") });
    await expect(tour).toHaveAttribute("data-catalog-tour", "open");
    await expect(frame.locator(".component-actions [role=menuitem]")).toHaveText(choices);
    await expect(frame.locator('[data-copy-item=prompt]')).toContainText("已复制");
    await page.screenshot({ path: path.join(output, agent + "-copied.png") });
    await expect(dock.locator("[data-highlighted]")).toHaveAttribute("data-app-icon", agent);
    const app = frame.locator(`[data-ad-app="${agent}"]`);
    await expect(app).toBeVisible();
    await expect(app.locator("[data-pasted-prompt]")).toHaveText(prompt);
    await expect(dock).toBeInViewport({ ratio: 1 });
    const send = await app.locator("[data-tour-send]").boundingBox();
    assert(send.y + send.height < (await dock.boundingBox()).y);
    await page.screenshot({ path: path.join(output, agent + "-paste.png") });
    await expect(tour).toHaveAttribute("data-catalog-tour", "working");
    await expect(app).toContainText(title);
    await expect(app).toContainText(file);
    await expect(app.locator("[data-tour-preview]")).toBeVisible();
    const result = frame.locator("[data-tour-result]");
    if (agent === "codex") {
      await checkRecord(result);
    } else {
      await expect(result.locator('[role=combobox]')).toHaveAttribute("aria-expanded", "true");
      await expect(result.locator('[data-lang=ja]')).toHaveAttribute("aria-selected", "true");
    }
    await expect(dock).toBeInViewport({ ratio: 1 });
    await page.waitForTimeout(950);
    await page.screenshot({ path: path.join(output, agent + "-result.png") });
    await expect(page.locator("[data-hero-actions] a")).toBeFocused();
    assert.deepEqual(await frame.locator("body").evaluate(() => window.copies), []);
    await expect(tour).toHaveAttribute("data-catalog-tour", "catalog", { timeout: 10000 });
    await expect(tour).toHaveAttribute("data-tour-agent", agent === "codex" ? "claude" : "codex");
  }
  assert.deepEqual(await page.evaluate(() => window.copies), []);
  assert.equal(new URL(page.url()).pathname, "/");
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await expect(frame.locator("html")).toHaveClass(/dark/);
  await expect(pointer).toHaveCSS("opacity", "0");
  await expect(icons).toHaveCount(4);
  await page.locator("header [data-language-toggle]:visible").first().click();
  await expect(frame.locator("#components-title")).toHaveText("Component library");
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(demo.locator("iframe")).toHaveCount(0);
  assert.deepEqual(errors, []);
  console.log("PASS: catalog and Dock at three widths, exact prompts and files, Codex vinyl shelf, Claude landmarks, focus, loop, dark mode, locale, reduced motion and teardown.");
} finally {
  await browser.close();
}
