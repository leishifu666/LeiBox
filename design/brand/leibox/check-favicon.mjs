import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000/";
const publicFile = name => new URL("../../../public/" + name, import.meta.url);

async function inspect(bytes, size, expectedChannel) {
  const data = await sharp(bytes).resize(size, size).ensureAlpha().raw().toBuffer();
  let opaque = 0, wrongColor = 0;
  for (let p = 0; p < data.length; p += 4) {
    if (data[p + 3] <= 128) continue;
    opaque++;
    if (data.subarray(p, p + 3).some(c => Math.abs(c - expectedChannel) > 1)) wrongColor++;
  }
  const cornerAlpha = data[3];
  const letterAlpha = data[(Math.floor(392.618802154 / 512 * size) * size + Math.floor(274 / 512 * size)) * 4 + 3];
  return { size, cornerAlpha, letterAlpha, opaque, wrongColor,
    pass: cornerAlpha === 0 && letterAlpha < 128 && opaque > 0 && wrongColor === 0 };
}

const ico = await fs.readFile(publicFile("favicon.ico"));
const frames = [];
for (let i = 0; i < ico.readUInt16LE(4); i++) {
  const at = 6 + i * 16, size = ico[at] || 256;
  const count = ico.readUInt32LE(at + 8), offset = ico.readUInt32LE(at + 12);
  frames.push(await inspect(ico.subarray(offset, offset + count), size, 0));
}

// Check the fixed tab icons as well as the adaptive SVG used in the web manifest.
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ colorScheme: "light" });
  const tabs = {};
  await page.goto(base, { waitUntil: "domcontentloaded" });
  for (const [scheme, channel] of [["light", 0], ["dark", 255]]) {
    await page.emulateMedia({ colorScheme: scheme });
    const url = await page.locator('link[rel="icon"]').evaluateAll(links =>
      links.find(link => matchMedia(link.media).matches)?.href
    );
    if (!url) throw new Error(`Missing ${scheme} favicon`);
    const icon = await page.request.get(url);
    if (!icon.ok()) throw new Error(`Cannot load ${url}: ${icon.status()}`);
    tabs[scheme] = await inspect(await icon.body(), 32, channel);
  }
  await page.emulateMedia({ colorScheme: "light" });
  const response = await page.goto(new URL("/favicon.svg", base).href);
  const served = response.ok() && (await response.body()).equals(await fs.readFile(publicFile("favicon.svg")));
  const render = () => page.locator("svg").screenshot({ omitBackground: true });
  const light = await inspect(await render(), 32, 0);
  await page.emulateMedia({ colorScheme: "dark" });
  const darkImage = await render();
  const dark = await inspect(darkImage, 32, 255);
  const pass = served && tabs.light.pass && tabs.dark.pass && light.pass && dark.pass &&
    frames.map(x => x.size).join() === "16,32,48" && frames.every(x => x.pass);
  const report = { tabs, svg: { light, dark }, ico: frames, served, pass };
  await fs.writeFile(new URL("favicon-validation.json", import.meta.url), JSON.stringify(report, null, 2));
  await sharp(darkImage).resize(128, 128).flatten({ background: "#1b1b1b" }).png()
    .toFile(fileURLToPath(new URL("favicon-dark-preview.png", import.meta.url)));
  console.log(report);
  if (!pass) process.exitCode = 1;
} finally {
  await browser.close();
}
