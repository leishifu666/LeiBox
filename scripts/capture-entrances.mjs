// Run after motion:build. Capture the chosen cover pose from the live scene.
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { typeScenes } from "../src/lib/motion-core/entrances/type-scenes.mjs";
import { scenes } from "../src/lib/motion-core/entrances/scenes.mjs";

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1056, height: 792 }, reducedMotion: "no-preference" });
  const type = process.argv.includes("--type");
  for (const [id, { poster }] of Object.entries(type ? typeScenes : scenes)) {
    const slug = (type ? "type-" : "entrance-") + id;
    await page.goto(pathToFileURL("public/motion/" + slug + ".html").href);
    await page.locator(type ? '.stage[data-state="idle"]' : '.stage[data-state="playing"]').evaluate(async (stage, frame) => {
      const root = stage.getRootNode();
      const tracks = root.getAnimations();
      if (!tracks.length) throw new Error("Missing entrance tracks");
      for (const track of tracks) {
        track.pause();
        track.currentTime = frame * 1000 / 30;
      }
      const video = stage.querySelector("video");
      if (video) {
        video.pause();
        video.currentTime = frame / 30;
        if (video.seeking) await new Promise(resolve => video.addEventListener("seeked", resolve, { once: true }));
      }
      await Promise.all([...stage.querySelectorAll("img")].map(image => image.decode()));
      await document.fonts.ready;
    }, poster);
    const bytes = await page.screenshot();
    await sharp(bytes).webp({ quality: 88 }).toFile("public/assets/components/" + slug + ".webp");
    console.log(slug, poster);
  }
} finally {
  await browser.close();
}
