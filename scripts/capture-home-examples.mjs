import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

// Match Chrome's display scale to the device scale for sandboxed subframes.
const browser = await chromium.launch({ channel: "chrome", args: ["--force-device-scale-factor=2"] });
try {
  const page = await browser.newPage({
    baseURL: process.env.TEST_BASE_URL || "http://127.0.0.1:3001",
    viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "no-preference",
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.locator("main[data-home-returning]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const gallery = page.locator(".feature-grid");
  await gallery.evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top - 86, behavior: "instant" }));
  const demos = gallery.locator("[data-motion-preview]");
  await demos.first().waitFor();
  for (const demo of await demos.all()) await demo.locator('[data-scene-ready="true"] iframe').waitFor();
  await page.waitForTimeout(850);

  const output = new URL("../public/landing/feature-posters/", import.meta.url);
  await mkdir(output, { recursive: true });
  for (const demo of await demos.all()) {
    const slug = await demo.getAttribute("data-motion-preview");
    const image = await demo.screenshot();
    await sharp(image).webp({ quality: 90 }).toFile(fileURLToPath(new URL(slug + ".webp", output)));
  }
} finally {
  await browser.close();
}
