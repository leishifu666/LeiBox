import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";
import { gardenEntries } from "../src/data/composer-gardens.ts";

export function gardenTypes(name) {
  return `import type { MotionOptions, MotionController } from "./motion-runtime";
export type ${name}Options = MotionOptions & {
  percent?: number;
  stripOnly?: boolean;
  dark?: boolean;
  paused?: boolean;
  onChange?: (percent: number) => void;
};
export function mount${name}(target: HTMLElement, options?: ${name}Options): Omit<MotionController,"update"> & { update(options: ${name}Options): void };
`;
}

export async function buildGardenSource(entry,name) {
  const index = gardenEntries.findIndex(item => item.slug === entry.slug);
  if (index < 0) throw new Error("Unknown garden " + entry.slug);
  // Defer Path2D initialization until mount so importing a package also works in SSR.
  const source = `/*! 原作者：${entry.referenceAuthor} · LeiBox Composer Garden */
import { createGarden } from "./composer.mjs";
export function mount${name}(target, options = {}) {
  const { GardenPainter } = require("./gardenPainter.js");
  return createGarden(target,options,${index},"${entry.slug.slice(7)}",GardenPainter);
}`;
  const demo = `
const view = mount${name}(document.querySelector("#demo"), { height:innerHeight });
addEventListener("resize",()=>view.update({height:innerHeight}));
addEventListener("message",event=>{
  if(event.source === parent && event.data?.type === "leibox-preview-pause")
    view.update({paused:event.data.paused === true});
});
document.body.dataset.motionReady = "true";
parent.postMessage({type:"leibox-preview-ready",slug:"${entry.slug}"}, "*");
addEventListener("pagehide",event=>{if(!event.persisted)view.destroy()});`;
  const settings = {bundle:true,write:false,platform:"browser",target:"es2020"};
  const stdin = {resolveDir:path.resolve("src/lib/motion-core/composer-garden"),sourcefile:entry.slug+".js",contents:source};
  const [engine,preview] = await Promise.all([
    build({...settings,stdin,format:"esm",external:["../motion-runtime"]}),
    build({...settings,stdin:{...stdin,contents:source+demo},format:"iife",minify:true}),
  ]);
  const script = preview.outputFiles[0].text.replaceAll("</script","<\\/script");
  const html = `<!doctype html><html lang="zh-CN" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="author" content="${entry.referenceAuthor}"><title>${entry.name} · LeiBox</title><style>body{margin:0;overflow:hidden}</style></head><body><div id="demo"></div><script>${script}</script></body></html>`;
  await fs.writeFile("public/motion/"+entry.slug+".html",html);
  return engine.outputFiles[0].text.replace('from "../motion-runtime"','from "./motion-runtime"');
}
