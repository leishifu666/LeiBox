import fs from "node:fs/promises";
import { chromium } from "playwright";
import { menuCatEntries } from "../src/data/menu-cat.ts";

const browser = await chromium.launch({ channel:"chrome", headless:true });
try {
  for (const entry of menuCatEntries) {
    const { slug, canvasWidth:width, canvasHeight:height } = entry;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor:2 });
    const html = await fs.readFile(`public/motion/${slug}.html`, "utf8");
    await page.setContent(html.replace("<html ", "<html data-leibox-motion-preview "));
    await page.locator("body[data-motion-ready]").waitFor();
    if (slug === "country-menu") {
      await page.locator('[data-land="zh"] img[data-part]').first().evaluate(img => img.decode());
      await page.waitForFunction(() => {
        const root = document.querySelector("[data-motion-surface]").shadowRoot;
        return root.querySelector('[data-land="zh"] img[data-part]').style.opacity === "1";
      });
    } else {
      await page.locator("button[data-alive]").waitFor();
    }
    await page.screenshot({ path: "public"+entry.preview });
    await page.close();
  }
} finally {
  await browser.close();
}
