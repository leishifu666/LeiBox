import assert from "node:assert/strict";
import { chromium, expect } from "playwright/test";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    // Inspect what would be copied without overwriting the user's clipboard.
    Object.defineProperty(navigator, "clipboard", { value: {
      writeText: async text => { window.copiedText = text; },
    } });
  });
  await page.goto(base + "/components?category=cards", { waitUntil: "domcontentloaded" });
  const trigger = page.locator("[data-search-trigger]:visible").first();
  const input = page.getByRole("combobox");
  await expect(async () => {
    await trigger.click({ timeout: 1200 });
    await expect(input).toBeFocused({ timeout: 800 });
  }).toPass({ timeout: 15000 });
  const options = page.getByRole("option");
  await expect(options).toHaveCount(5);
  await expect(page.locator("[data-search-surface]").getByText("Esc", { exact: true })).toHaveCount(0);
  const rowColor = option => option.evaluate(row => getComputedStyle(row).backgroundColor);
  const activeColor = await rowColor(options.first());
  const idleColor = await rowColor(options.last());
  assert.notEqual(activeColor, idleColor, "The active row should have its own background color");
  await options.last().hover();
  await expect(options.last()).toHaveAttribute("aria-selected", "true");
  await expect(options.last()).toHaveCSS("background-color", activeColor);
  await expect(options.first()).toHaveCSS("background-color", idleColor);

  await input.fill("glass");
  await options.nth(3).hover();
  await expect(options.nth(3)).toHaveAttribute("aria-selected", "true");
  await expect(options.nth(3)).toHaveCSS("background-color", activeColor);
  await input.press("ArrowDown");
  await expect(options.nth(4)).toHaveAttribute("aria-selected", "true");
  await input.press("ArrowUp");
  await options.first().hover();
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  for (let i = 0; i < 8; i++) await input.press("ArrowDown");
  const selection = () => page.getByRole("listbox").evaluate(list => ({
    top: list.parentElement.scrollTop,
    item: list.querySelector('[aria-selected="true"]').innerText,
  }));
  const previous = await selection();
  assert(previous.top > 0);
  await input.fill("glassxyz");
  await page.getByRole("button", { name: /恢复|Restore/ }).click();
  await expect(input).toHaveValue("glass");
  await expect(input).toBeFocused();
  assert.deepEqual(await selection(), previous);
  await page.getByRole("button", { name: /清空|Clear search/ }).click();
  await expect(input).toHaveValue("");
  await expect(options).toHaveCount(5);
  await input.fill("菜单");
  const firstNames = ["地标语言切换菜单", "双栏变形菜单", "底部伸展菜单", "黑白黏球菜单", "吸附展开菜单"];
  for (const [i, name] of firstNames.entries()) {
    const row = options.nth(i);
    await expect(row).toContainText(name);
    await expect(row.locator("small")).toBeVisible();
    await expect(row.locator("img")).toHaveJSProperty("complete", true);
    assert(await row.locator("img").evaluate(element => element.naturalWidth > 0));
  }
  assert(await options.count() > firstNames.length, "Search is not limited to the first visible results");
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(input).toBeFocused();
  const thumb = await options.nth(2).locator("img").elementHandle();
  const sourceBox = await thumb.boundingBox();
  await page.locator("dialog[open]").getByRole("button", { name: "网格", exact: true }).click();
  const during = await thumb.evaluate(async image => {
    const move = image.getAnimations().find(a => a.effect.getKeyframes().some(frame => frame.transform));
    if (!move) return null;
    move.pause();
    move.currentTime = 110;
    await move.ready;
    const rect = image.getBoundingClientRect();
    return { left: rect.left, width: rect.width, targetWidth: image.offsetWidth };
  });
  assert(during && during.left > sourceBox.x && during.width > sourceBox.width && during.width < during.targetWidth,
    "The same thumbnail should move and resize between the row and the card");
  await expect(input).toHaveValue("菜单");
  await input.press("End");
  await input.press("ArrowLeft");
  await expect(input).toHaveJSProperty("selectionStart", 1);
  await input.press("ArrowRight");
  await expect(input).toHaveJSProperty("selectionStart", 2);
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await input.press("ArrowDown");
  await expect(options.nth(3)).toHaveAttribute("aria-selected", "true");
  await input.press("ArrowRight");
  await expect(options.nth(4)).toHaveAttribute("aria-selected", "true");
  await input.press("ArrowLeft");
  await page.locator("dialog[open]").getByRole("button", { name: "列表", exact: true }).click();
  await thumb.evaluate(image => Promise.all(image.getAnimations().map(a => a.finished)));
  assert.deepEqual(await thumb.boundingBox(), sourceBox, "Reversing the layout returns the same thumbnail to its row");
  await expect(options.nth(3)).toHaveAttribute("aria-selected", "true");
  await expect(input).toBeFocused();
  await input.press("Escape");
  await expect(trigger).toBeFocused();

  const layout = page.locator(".catalog-switch button");
  const preview = page.locator("[data-component-card] > div:first-child").nth(2);
  const original = await preview.elementHandle();
  await layout.first().press("ArrowRight");
  await expect(layout.last()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".catalog-list")).toBeVisible();
  await preview.evaluate(node => Promise.all(node.getAnimations().map(a => a.finished)));
  await layout.last().press("ArrowLeft");
  await expect(page.locator(".catalog-grid")).toBeVisible();
  // Freeze the return while the third thumbnail crosses the next row's link.
  const hit = await original.evaluate(async node => {
    const cards = node.closest("ul");
    const moves = [...cards.querySelectorAll("li > *")].flatMap(n => n.getAnimations());
    for (const a of moves) { a.pause(); a.currentTime = 135; }
    await Promise.all(moves.map(a => a.ready));
    const r = node.getBoundingClientRect();
    const under = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return moves.length > 0 && under.closest("[data-component-card]") === node.parentElement;
  });
  assert(hit, "A moving thumbnail must still open the visible component");
  await layout.first().press("ArrowRight");
  await expect(layout.last()).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => preview.evaluate(n => n.getAnimations().length)).toBe(0);
  const filter = page.locator(".catalog-filter input");
  const total = await page.locator(".catalog-list > li").count();
  for (const query of ["文件夹  玻璃", "folder glass", "GLASS　folder"]) {
    await filter.fill(query);
    await expect(page.locator(".catalog-list > li")).toHaveCount(1);
    await expect(page.locator(".catalog-list > li")).toHaveAttribute("data-component-card", /\/glass-folder$/);
  }
  await filter.fill("glass");
  await expect.poll(() => page.locator(".catalog-list > li").count()).toBeLessThan(total);
  await filter.press("End");
  await filter.press("ControlOrMeta+k");
  await expect(input).toBeFocused();
  await input.press("Escape");
  await expect(filter).toBeFocused();
  await expect(filter).toHaveJSProperty("selectionStart", 5);
  await expect(filter).toHaveJSProperty("selectionEnd", 5);
  await page.locator(".catalog-filter button").click();
  await expect(filter).toBeFocused();
  await expect(page.locator(".catalog-list > li")).toHaveCount(total);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  const panel = page.locator('[data-leibox-panel="frameworks"]');
  await panel.evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(panel).toHaveAttribute("data-panel-active", "true", { timeout: 15000 });
  const discovery = page.locator(".feature-discovery");
  const steps = discovery.locator(".feature-steps button");
  const height = () => discovery.evaluate(el => el.offsetHeight);
  const firstHeight = await height();
  await discovery.evaluate(el => {
    // Sample the actual height transition independently of preview loading time.
    function sample(event) {
      if (event.target !== el || event.propertyName !== "height") return;
      el.removeEventListener("transitionrun", sample);
      const transition = el.getAnimations().find(a => a.transitionProperty === "height");
      transition.pause();
      transition.currentTime = transition.effect.getTiming().duration / 2;
    }
    el.addEventListener("transitionrun", sample);
  });
  await steps.nth(1).press("Enter");
  await expect.poll(() => discovery.evaluate(el => el.getAnimations().some(a => a.playState === "paused"))).toBe(true);
  const midway = await height();
  assert.equal(await panel.evaluate(el => el.parentElement.offsetHeight), midway);
  await discovery.evaluate(el => el.getAnimations().find(a => a.transitionProperty === "height").finish());
  const secondHeight = await height();
  assert.ok(firstHeight < midway && midway < secondHeight, "The card grows through intermediate heights");
  const tabs = panel.getByRole("tab");
  await tabs.first().press("End");
  await expect(tabs.last()).toBeFocused();
  await tabs.last().press("Home");
  await expect(tabs.first()).toBeFocused();
  await panel.evaluate(root => {
    for (const index of [1, 4, 2, 1]) root.querySelectorAll('[role="tab"]')[index].click();
    root.querySelector('[data-lb-action="copy-code"]').click();
  });
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(panel.locator("[data-lb-install]")).toHaveText("npm install vue");
  const source = panel.locator("[data-lb-code]");
  assert.equal(await page.evaluate(() => window.copiedText), await source.textContent());
  await expect.poll(() => panel.evaluate(root => {
    const ink = root.querySelector(".lb-fw-ink").getBoundingClientRect();
    const selected = root.querySelector('[aria-selected="true"]').getBoundingClientRect();
    return Math.max(Math.abs(ink.x - selected.x), Math.abs(ink.width - selected.width));
  })).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(panel).toHaveAttribute("data-reduced-motion", "true");
  await steps.nth(2).press("Enter");
  await expect(discovery.locator('[data-lb-layer="2"]')).toHaveClass(/is-active/);
  await expect(discovery).toHaveCSS("transition-duration", "0s");
  await expect.poll(height).toBeLessThan(secondHeight);
  await tabs.nth(1).press("ArrowLeft");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  assert.equal(await source.evaluate(node => node.getAnimations().length), 0);
  await page.goto(base + "/docs/animations/country-menu", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".docs-outline a").first()).toBeVisible();
  await expect(page.locator(".docs-outline button")).toHaveCount(0);
  await expect(page.locator("header [data-contact-trigger]")).toBeVisible();
  await expect(page.locator("header [data-search-trigger]")).toBeVisible();
  assert.deepEqual(errors, []);
  console.log("Search recovery, catalog motion, framework switching and reduced motion passed.");
} finally {
  await browser.close();
}
