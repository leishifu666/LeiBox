import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

export const glassBadgeUpgradeTypes = `import type { MotionOptions, MotionController } from './motion-runtime';
export type GlassBadgeUpgradeOptions = MotionOptions & {
  open?: boolean; paused?: boolean; locale?: 'en' | 'zh';
  title?: string; description?: string; primaryLabel?: string; secondaryLabel?: string;
  background?: string; autoFocus?: boolean;
  onUpgrade?: () => void; onOpenChange?: (open: boolean) => void;
};
export function mountGlassBadgeUpgrade(target: HTMLElement, options?: GlassBadgeUpgradeOptions): Omit<MotionController, 'update'> & {
  update(options: GlassBadgeUpgradeOptions): void;
  getState(): { open: boolean; paused: boolean; ready: boolean; time: number; renderer: 'webgl' | 'fallback' };
};
`;

export async function buildGlassBadgeUpgradeSource() {
  const [css, markup, license] = await Promise.all([
    fs.readFile('src/lib/motion-core/glass-badge-upgrade.css', 'utf8'),
    fs.readFile('src/lib/motion-core/glass-badge-upgrade-markup.html', 'utf8'),
    fs.readFile('node_modules/hanging-gallery-three/LICENSE', 'utf8'),
  ]);
  const entry = `/*! Three.js r128, MIT License\n${license.replaceAll('*/', '* /')}\n*/
import { createGlassBadgeUpgrade } from './glass-badge-upgrade.mjs';
export function mountGlassBadgeUpgrade(target, options = {}) { return createGlassBadgeUpgrade(target, options, ${JSON.stringify(css)}, ${JSON.stringify(markup)}); }
`;
  const standalone = `
const thumbnail=document.documentElement.hasAttribute('data-leibox-motion-preview');
const instance=mountGlassBadgeUpgrade(document.getElementById('glass-badge-upgrade'),{height:innerHeight,background:thumbnail?'#f4f4f4':'#f1f1f1'});
const ready=()=>{document.body.dataset.motionReady='true';parent.postMessage({type:'leibox-preview-ready',slug:'glass-badge-upgrade'},'*');};
if(instance.element.dataset.ready==='true')ready();else instance.element.addEventListener('leibox-motion-ready',ready,{once:true});
const resize=()=>instance.update({height:innerHeight});addEventListener('resize',resize);
addEventListener('pagehide',()=>{removeEventListener('resize',resize);instance.destroy();},{once:true});
`;
  const settings = { stdin: { contents: entry, sourcefile: 'glass-badge-upgrade-entry.js', resolveDir: path.resolve('src/lib/motion-core') }, bundle: true, write: false, platform: 'browser', target: 'es2020', legalComments: 'inline', logLevel: 'silent' };
  const [native, demo] = await Promise.all([
    build({ ...settings, format: 'esm', external: ['./motion-runtime', 'hanging-gallery-three'] }),
    build({ ...settings, format: 'iife', minify: true, stdin: { ...settings.stdin, contents: entry + standalone } }),
  ]);
  await fs.writeFile('public/motion/glass-badge-upgrade.html', `<!doctype html><html lang="en" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Glass Badge Upgrade Dialog</title><style>html,body{margin:0;width:100%;height:100%;background:#f1f1f1}#glass-badge-upgrade{width:100%}</style></head><body><div id="glass-badge-upgrade"></div><script>${demo.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></body></html>`);
  return native.outputFiles[0].text;
}
