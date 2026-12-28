import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { gardenEntries } from "../src/data/composer-gardens.ts";

const browser = await chromium.launch({ channel:"chrome" });
try {
  const page = await browser.newPage({ viewport:{width:656,height:492}, deviceScaleFactor:2, reducedMotion:"reduce", colorScheme:"light" });
  page.on("pageerror", error => console.error(error));
  for (const { slug } of gardenEntries) {
    await page.goto(pathToFileURL("public/motion/"+slug+".html").href);
    await page.locator("canvas[data-phase=idle]").waitFor({timeout:4000});
    const bytes = await page.screenshot();
    await sharp(bytes).resize(1056,792).webp({quality:94}).toFile("public/assets/components/"+slug+".webp");
    console.log(slug);
  }
} finally {
  await browser.close();
}
