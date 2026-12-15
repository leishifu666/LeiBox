import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { scenes } from '../src/lib/motion-core/navigation/scenes.mjs';

const dir = path.resolve('src/lib/motion-core/navigation');
const text = name => fs.readFile(path.join(dir, name), 'utf8');
const base64 = async file => (await fs.readFile(file)).toString('base64');

export function navigationTypes(name) {
  return `import type { MotionOptions, MotionController } from "./motion-runtime";
export type ${name}Options = MotionOptions & {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onNavigate?: (label: string) => void;
  images?: Record<string, string>;
  labels?: Record<string, string>;
};
export function mount${name}(target: HTMLElement, options?: ${name}Options): Omit<MotionController, "update"> & { update(options: ${name}Options): void };
`;
}

export async function buildNavigationSource(entry, name) {
  const key = entry.slug.slice(4);
  const markup = `<section class="stage" lang="en" aria-label="${entry.name}">${scenes[key]()}<output hidden></output></section>`;
  const keys = new Set([...markup.matchAll(/data-media="(.*?)"/g)].map(match => match[1]));
  const media = {};
  for (const id of keys) {
    const video = id === 'memo';
    const data = await base64(path.join(dir, 'media', id + (video ? '.mp4' : '.webp')));
    media[id] = `data:${video ? 'video/mp4' : 'image/webp'};base64,${data}`;
  }
  const font = await base64('node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2');
  const css = `@font-face{font-family:NavGeist;src:url("data:font/woff2;base64,${font}") format("woff2");font-weight:100 900}
${await text('base.css')}
${await text(key + '.css')}`;
  const licenses = await Promise.all(['lucide-react/LICENSE', 'geist/LICENSE.txt'].map(file => fs.readFile('node_modules/' + file, 'utf8')));
  const config = { markup, css, width: entry.canvasWidth, height: entry.canvasHeight, responsive: true };
  const source = `/*! ${entry.referenceNotes}
${licenses.join('\n').replaceAll('*/','* /')} */
import { createNavigation } from './navigation.mjs';
const config = ${JSON.stringify(config)};
const media = ${JSON.stringify(media)};
export function mount${name}(target, options = {}) {
  return createNavigation(target, options, config, media);
}
`;
  const demo = `
const view = mount${name}(document.querySelector('#demo'), { height: innerHeight });
const resize = () => view.update({ height: innerHeight });
addEventListener('resize', resize);
document.body.dataset.motionReady='true';
parent.postMessage({type:'leibox-preview-ready',slug:'${entry.slug}'}, '*');
addEventListener('pagehide', event => {
  if (!event.persisted) { removeEventListener('resize', resize); view.destroy(); }
});`;
  const settings = { bundle: true, write: false, platform: 'browser', target: 'es2020', logLevel: 'silent', legalComments: 'inline' };
  const input = { resolveDir: dir, sourcefile: entry.slug + '.js', contents: source };
  const [engine, preview] = await Promise.all([
    build({ ...settings, format: 'esm', external: ['../motion-runtime'], stdin: input }),
    build({ ...settings, format: 'iife', minify: true, stdin: { ...input, contents: source + demo } }),
  ]);
  const script = preview.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const html = `<!doctype html><html lang="en" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${entry.name} · LeiBox</title><style>body{margin:0;overflow:hidden}</style></head><body><div id="demo"></div><script>${script}</script></body></html>`;
  await fs.writeFile('public/motion/' + entry.slug + '.html', html);
  return engine.outputFiles[0].text.replace('from "../motion-runtime"', 'from "./motion-runtime"');
}
