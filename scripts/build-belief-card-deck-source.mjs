import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sparkles, X, ChevronLeft, ChevronRight } from 'lucide-react';

export const beliefCardDeckTypes = `import type { MotionOptions, MotionController } from './motion-runtime';
export type BeliefCardDeckOptions = MotionOptions & {
  index?: number; active?: number | null; locale?: 'en' | 'zh'; questions?: string[];
  paused?: boolean; time?: number;
  onActiveChange?: (index: number | null) => void; onIndexChange?: (index: number) => void;
};
export function mountBeliefCardDeck(target: HTMLElement, options?: BeliefCardDeckOptions): Omit<MotionController, 'update'> & { update(options: BeliefCardDeckOptions): void };
`;

export async function buildBeliefCardDeckSource() {
  const css = await fs.readFile('src/lib/motion-core/belief-card-deck.css', 'utf8');
  const license = await fs.readFile('node_modules/lucide-react/LICENSE', 'utf8');
  const icons = Object.fromEntries(Object.entries({ mark: Sparkles, close: X, left: ChevronLeft, right: ChevronRight }).map(([key, Icon]) => [key, renderToStaticMarkup(createElement(Icon, { 'aria-hidden': true }))]));
  const entry = `/*! Lucide icons: ${license.replaceAll('*/', '* /')} */
import { createBeliefCardDeck } from './belief-card-deck.mjs';
export function mountBeliefCardDeck(target, options = {}) { return createBeliefCardDeck(target, options, ${JSON.stringify(css)}, ${JSON.stringify(icons)}); }
`;
  const standalone = `
const preview=document.documentElement.hasAttribute('data-leibox-motion-preview');
const locale=document.documentElement.lang.startsWith('zh')?'zh':'en';
const instance=mountBeliefCardDeck(document.getElementById('belief-card-deck'), {height:innerHeight,locale});
window.__beliefDeck=instance;
const resize=()=>instance.update({height:innerHeight});addEventListener('resize',resize);
document.body.dataset.motionReady='true';
parent.postMessage({type:'leibox-preview-ready',slug:'belief-card-deck'},'*');
addEventListener('pagehide',()=>{removeEventListener('resize',resize);instance.destroy();},{once:true});`;
  const settings = { stdin: { contents: entry, sourcefile: 'belief-card-deck-entry.js', resolveDir: path.resolve('src/lib/motion-core') }, bundle: true, write: false, platform: 'browser', target: 'es2020', logLevel: 'silent' };
  const [native, demo] = await Promise.all([
    build({ ...settings, format: 'esm', external: ['./motion-runtime'] }),
    build({ ...settings, format: 'iife', minify: true, stdin: { ...settings.stdin, contents: entry + standalone } }),
  ]);
  await fs.writeFile('public/motion/belief-card-deck.html', `<!doctype html><html lang="en" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Brand Belief Card Deck</title><style>html,body{margin:0;width:100%;min-height:100%;background:#cfcec6}#belief-card-deck{width:100%}</style></head><body><div id="belief-card-deck"></div><script>${demo.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`);
  return native.outputFiles[0].text;
}
