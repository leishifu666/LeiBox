import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";
import sharp from "sharp";
import { typeScenes } from "../src/lib/motion-core/entrances/type-scenes.mjs";
import { scenes } from "../src/lib/motion-core/entrances/scenes.mjs";

const dir = path.resolve("src/lib/motion-core/entrances");
const base = await fs.readFile(path.join(dir, "base.css"), "utf8");
const scrollStyles = `
.scrub{position:absolute;inset:0;z-index:5;overflow-x:hidden;scrollbar-width:none;touch-action:pan-y pinch-zoom;overflow-anchor:none}
.scrub::-webkit-scrollbar{display:none}
.scrub::before{display:block;content:"";height:calc(100% + var(--distance, 0px))}
.scrub:focus-visible{outline:3px solid white;outline-offset:-6px;box-shadow:inset 0 0 0 7px #1747bc}`;
const mark = (await fs.readFile("public/leibox-mark.svg", "utf8"))
  .replace('fill="#000"', 'fill="currentColor"').replace(/<title>.*?<\/title>/, "");
export const entranceMarkSpec = "标志使用 512 × 512 视口的 SVG，填充规则 evenodd，路径 d 为 " + mark.match(/ d="([^"]+)"/)[1];

export function entranceTypes(name, scroll = false) {
  return `import type { MotionOptions, MotionController } from "./motion-runtime";
export type ${name}Options = MotionOptions & {
  images?: Record<string, string>;
  time?: number;${scroll ? "\n  scrollDistance?: number;" : ""}
  paused?: boolean;
  onComplete?: () => void;
};
export function mount${name}(target: HTMLElement, options?: ${name}Options): Omit<MotionController, "update"> & { update(options: ${name}Options): void };
`;
}

async function asset(key, action) {
  // Rasterize static effects once. The animated video can stay on the native
  // decoder surface while the soft poster fades over it.
  if (key === "ribbon") {
    const band = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="128">
      <radialGradient id="band" cx="51%" cy="20%" r="72.125%">
        <stop offset=".28" stop-color="#ff7b00"/><stop offset=".50" stop-color="#ff9214"/>
        <stop offset=".76" stop-color="#ff7e95"/><stop offset="1" stop-color="#ed82c7"/>
      </radialGradient><rect width="480" height="128" fill="url(#band)"/></svg>`;
    const bytes = await sharp(Buffer.from(band)).webp({ quality: 94 }).toBuffer();
    return "data:image/webp;base64," + bytes.toString("base64");
  }
  if (key === "halo") {
    // A tiny, reusable mask avoids compiling a full-screen gradient on entry.
    const width = 192, height = 320;
    const alpha = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const r = Math.hypot((x / width - .5) * 1.3 / 1.376, (y / height * 3.45 + 2.8) / 6.11);
        const t = Math.max(0, Math.min(1, (r - .7234) / .2766));
        alpha.writeUInt32BE(0xf6f6f600 + Math.round(127.5 * (1 + Math.cos(Math.PI * t))), (y * width + x) * 4);
      }
    }
    const mask = await sharp(alpha, { raw: { width, height, channels: 4 } }).webp({ lossless: true }).toBuffer();
    return "data:image/webp;base64," + mask.toString("base64");
  }
  if (key === "soft") {
    const poster = await sharp(path.join(dir, "../navigation/media/robot.webp"))
      .resize(88).blur(.95).webp({ quality: 86 }).toBuffer();
    return "data:image/webp;base64," + poster.toString("base64");
  }
  const video = key === "memo";
  const folder = key === "house" ? "public/assets/components/image-accordion" : path.join(dir, "../navigation/media");
  const file = path.join(folder, key + (video ? ".mp4" : ".webp"));
  let bytes;
  if (action === "portfolio" && key !== "award") {
    bytes = await sharp(file).resize(340, 212, { withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } else if (action === "elastic" && key === "contact") {
    bytes = await sharp(file).resize(320).greyscale().blur(4.8).webp({ quality: 90 }).toBuffer();
  } else if (action === "sweep") {
    bytes = await sharp(file).greyscale().webp({ quality: 92 }).toBuffer();
  } else bytes = await fs.readFile(file);
  return `data:${video ? "video/mp4" : "image/webp"};base64,${bytes.toString("base64")}`;
}

export async function buildEntranceSource(entry, name) {
  const type = entry.slug.startsWith("type-");
  const scene = type ? typeScenes[entry.slug.slice(5)] : scenes[entry.slug.slice("entrance-".length)];
  const control = type
    ? `<div class="scrub" role="region" tabindex="0" aria-label="${entry.name}. Scroll or use arrow keys to move forward and backward."></div>`
    : `<button class="replay" type="button" aria-label="Replay ${entry.name}"></button>`;
  const markup = `<div class="stage" lang="en"><div class="fill" aria-hidden="true">${scene.markup(mark)}</div>${control}</div>`;
  const keys = new Set([...markup.matchAll(/data-media="(.*?)"/g)].map(match => match[1]));
  const media = Object.fromEntries(await Promise.all([...keys].map(async key => [
    key, await asset(key, scene.action),
  ])));
  const config = {
    markup, css: base + "\n" + scene.css + (type ? scrollStyles : ""), width: entry.canvasWidth, height: entry.canvasHeight,
    responsive: true, frames: scene.frames, scrollDistance: scene.scrollDistance,
  };
  const contents = `/*! ${entry.referenceNotes} ${entry.referenceLicense} */
import { ${type ? "createType" : "createEntrance"} as createScene } from "./${type ? "type-player" : "player"}.mjs";
import { ${scene.action} } from "./${type ? "type-tracks" : "choreography"}.mjs";
const config = ${JSON.stringify(config)};
const media = ${JSON.stringify(media)};
export function mount${name}(target, options = {}) {
  return createScene(target, options, config, media, ${scene.action});
}
`;
  const demo = `
const card = document.documentElement.hasAttribute("data-leibox-motion-preview");
const view = mount${name}(document.querySelector("#demo"), {
  height: innerHeight,
  time: 0,
});
const resize = () => view.update({ height: innerHeight });
const pause = event => {
  if (event.source !== parent) return;
  ${type ? `if (event.data?.type === "leibox-type-scroll" && Number.isFinite(event.data.progress)) {
    const layer = view.root.querySelector(".scrub");
    layer.scrollTop = event.data.progress * (layer.scrollHeight - layer.clientHeight);
  }` : ""}
  if (event.data?.type === "leibox-preview-pause") {
    view.update({ paused: event.data.paused === true });
  }
};
if (card) addEventListener("message", pause);
addEventListener("resize", resize);
document.body.dataset.motionReady = "true";
parent.postMessage({type:"leibox-preview-ready",slug:"${entry.slug}"}, "*");
addEventListener("pagehide", event => {
  if (event.persisted) return;
  removeEventListener("resize", resize);
  removeEventListener("message", pause);
  view.destroy();
});`;
  const settings = { bundle: true, write: false, platform: "browser", target: "es2020", legalComments: "inline" };
  const stdin = { resolveDir: dir, sourcefile: entry.slug + ".js", contents };
  const [engine, preview] = await Promise.all([
    build({ ...settings, format: "esm", external: ["../motion-runtime"], stdin }),
    build({ ...settings, format: "iife", minify: true, stdin: { ...stdin, contents: contents + demo } }),
  ]);
  const script = preview.outputFiles[0].text.replaceAll("</script", "<\\/script");
  const html = `<!doctype html><html lang="en" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${entry.name} · LeiBox</title><style>body{margin:0;overflow:hidden}</style></head><body><div id="demo"></div><script>${script}</script></body></html>`;
  await fs.writeFile("public/motion/" + entry.slug + ".html", html);
  return engine.outputFiles[0].text.replace('from "../motion-runtime"', 'from "./motion-runtime"');
}
