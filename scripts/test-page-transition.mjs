// Usage: TEST_BASE_URL=http://localhost:3011 node scripts/test-page-transition.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const browser = await chromium.launch({ channel: "chrome" });

async function checkCatalogNavigation() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(base + "/components", { waitUntil: "networkidle" });
    const category = page.locator('.docs-rail a[href$="category=navigation"]');
    const title = page.locator("#components-title");
    const count = Number(await category.locator("span").last().textContent());
    const top = (await title.boundingBox()).y;
    for (const anchor of ["backgrounds", "navigation"]) {
      await page.locator(`.docs-outline a[href="#${anchor}"]`).click();
      await page.waitForFunction(id => {
        const heading = document.getElementById(id);
        return Math.round(heading.getBoundingClientRect().top) === parseFloat(getComputedStyle(heading).scrollMarginTop);
      }, anchor);
      const offset = await page.evaluate(() => scrollY);
      await category.click();
      for (const refresh of [false, true]) {
        if (refresh) await page.reload({ waitUntil: "networkidle" });
        await page.waitForFunction(n => document.querySelectorAll("main [data-component-card]").length === n, count);
        assert.equal(new URL(page.url()).search, "?category=navigation");
        assert.equal(new URL(page.url()).hash, "");
        assert.equal((await title.boundingBox()).y, top);
      }
      await page.goBack();
      await page.waitForFunction(y => scrollY === y, offset);
      assert.equal(new URL(page.url()).hash, "#" + anchor);
    }
  } finally {
    await page.close();
  }
}

async function checkPreviewHitTargets() {
  // Use a cold preview chunk. Locator.click() would wait out an obstructing snapshot.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(base + "/components", { waitUntil: "networkidle" });
    await page.mouse.move(940, 420);
    await page.mouse.wheel(0, 176);
    await page.waitForFunction(() => scrollY === 176);
    await page.waitForFunction(() => {
      const link = document.querySelector("main [data-component-card] a");
      for (const y of [194, 318]) {
        if (document.elementFromPoint(474, y)?.closest("a") !== link) {
          throw new Error(`Preview intercepted the first card at (474, ${y})`);
        }
      }
      return document.querySelector('main [data-scene-ready="true"]');
    });
    const length = await page.evaluate(() => history.length);
    await page.mouse.click(474, 194);
    await page.waitForURL("**/docs/animations/country-menu");
    assert.equal(await page.evaluate(() => history.length), length + 1);
  } finally {
    await page.close();
  }
}

async function exercise(width, reducedMotion = "no-preference") {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    window.pageAnimations = [];
    document.addEventListener("animationstart", event => {
      if (event.animationName === "leibox-page-out") {
        const root = document.documentElement;
        const style = getComputedStyle(root, "::view-transition-old(leibox-page)");
        window.snapshot = { width: parseFloat(style.width), offset: style.translate };
      }
      if (event.animationName.startsWith("leibox-page-") ||
          (event.animationName === "page-in" && event.target.matches("main,main > .page-enter"))) {
        window.pageAnimations.push(event.animationName);
      }
    });
  });

  const link = selector => () => page.locator(selector).first().click();
  const menu = href => async () => {
    if (width >= 1024) await link(`.site-links a[href="${href}"]`)();
    else {
      await link(".mobile-nav > .menu-toggle")();
      await link(`.docs-mobile-list a[href="${href}"]`)();
    }
  };

  async function visit(path, action, animate = true) {
    await page.evaluate(() => { window.pageAnimations.length = 0; });
    await action();
    await page.mouse.move(width - 20, 690);
    await page.waitForURL(url => url.pathname === path);
    await page.waitForFunction(() => !document.activeViewTransition &&
      !document.querySelector("main[data-component-entry-state]:not([data-component-entry-state='idle'])"));
    // Catch a second .page-enter starting after the browser has released its snapshots.
    await page.waitForTimeout(480);
    const events = await page.evaluate(() => window.pageAnimations);
    const expected = animate && reducedMotion === "no-preference";
    assert.deepEqual(events.filter(name => name !== "leibox-page-out"), expected ? ["leibox-page-in"] : [],
      `${width} ${path} received ${events.join(", ")}`);
    assert.ok(events.filter(name => name === "leibox-page-out").length <= Number(expected));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }

  try {
    await page.goto(base + "/docs", { waitUntil: "networkidle" });
    await visit("/docs/installation", link('main .guide-actions a[href="/docs/installation"]'));
    await visit("/docs", () => page.goBack());
    await visit("/docs/installation", () => page.goForward());
    await visit("/components", link('main .guide-actions a[href="/components"]'));
    await visit("/components", link(".catalog-switch button:nth-child(2)"), false);
    await visit("/components", link(".catalog-switch button:first-child"), false);
    await visit("/docs/animations/nav-morphing-menu", link('[data-component-card$="/nav-morphing-menu"] a'), false);
    await visit("/components", link("[data-back-to-catalog]"), false);
    await visit("/docs/mcp", menu("/docs/mcp"));
    await visit("/", menu("/"));
    const homeWidth = await page.locator("main").evaluate(main => main.getBoundingClientRect().width);
    await visit("/components", link('[data-hero-actions] a[href="/components"]'));
    if (width === 1440 && reducedMotion === "no-preference") {
      const snapshot = await page.evaluate(() => window.snapshot);
      assert.equal(snapshot.width, homeWidth, "Home shrank when the sidebars appeared");
      await page.evaluate(() => window.scrollTo({ top: 984, behavior: "instant" }));
      await page.waitForFunction(() => scrollY === 984);
      await visit("/docs/rendering", link('.docs-rail a[href="/docs/rendering"]'));
      const oldPage = await page.evaluate(() => window.snapshot);
      assert.match(oldPage.offset, /-984px/, "The departing catalog jumped back to the top");
    }
    assert.deepEqual(errors, []);
    console.log("PASS", width, reducedMotion);
  } finally {
    await page.close();
  }
}

try {
  await checkCatalogNavigation();
  await checkPreviewHitTargets();
  console.log("PASS catalog history and preview hit targets");
  for (const width of [1440, 768, 375]) await exercise(width);
  await exercise(1440, "reduce");
} finally {
  await browser.close();
}
