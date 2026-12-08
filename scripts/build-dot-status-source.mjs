import fs from 'node:fs/promises';

export const dotStatusTypes = `import type { MotionOptions, MotionController } from './motion-runtime';
export type DotStatusPhase = 'thinking' | 'globe' | 'rocket' | 'moon' | 'moon-face' | 'saturn' | 'ufo' | 'alien' | 'wave';
export type DotStatusOptions = MotionOptions & {
  paused?: boolean;
  loop?: boolean;
  speed?: number;
  time?: number;
  onStateChange?: (phase: DotStatusPhase) => void;
  onPausedChange?: (paused: boolean) => void;
};
export type DotStatusController = Omit<MotionController, 'update'> & {
  update(options: DotStatusOptions): void;
  getState(): { time: number; phase: DotStatusPhase; paused: boolean };
};
export function mountDotStatus(target: HTMLElement, options?: DotStatusOptions): DotStatusController;
`;

export async function buildDotStatusSource(entry) {
  const folder = 'src/lib/motion-core/dot-status-assets';
  const [source, css, track, ...images] = await Promise.all([
    fs.readFile('src/lib/motion-core/dot-status.js', 'utf8'),
    fs.readFile('src/lib/motion-core/dot-status.css', 'utf8'),
    fs.readFile(`${folder}/motion.json`, 'utf8'),
    ...Array.from({ length: 8 }, (_, i) => fs.readFile(`${folder}/emoji-${i}.webp`)),
  ]);
  if (images.some(bytes => bytes.length === 0)) throw new Error('Dot sprite generation is incomplete; finish generating the atlases before building the component.');
  const sampled = JSON.parse(track);
  const clip = { fps: sampled.fps, duration: sampled.duration, frames: sampled.samples.length };
  const core = source.replace('export function createDotStatus', 'function createDotStatus');
  const assets = images.map(bytes => `data:image/webp;base64,${bytes.toString('base64')}`);
  const markup = `<section class="ds-stage" aria-label="Dot working indicator"><div class="ds-design"><div class="ds-breath"><button type="button" class="ds-pill" aria-label="Pause animation" aria-pressed="false"><span class="ds-emoji" aria-hidden="true"><span class="ds-emoji-frame"></span><span class="ds-emoji-frame"></span></span><span class="ds-dot" aria-hidden="true"></span><span class="ds-dot" aria-hidden="true"></span><span class="ds-dot" aria-hidden="true"></span></button></div></div><span class="ds-live ds-sr-only" role="status" aria-live="polite"></span></section>`;
  const notice = `/* Emoji-only sprites sampled from the user-supplied Samir / Dot video. No upstream source code is included. The video did not supply a separate asset license; these images are not represented as MIT-licensed. */`;
  const data = `${notice}\nconst DOT_ASSETS=${JSON.stringify(assets)};\nconst DOT_MOTION=${JSON.stringify(clip)};\n`;
  await fs.writeFile('public/motion/dot-status.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dot Working Indicator</title><style>html,body{margin:0;min-height:100%;}*{box-sizing:border-box}${css}</style></head><body>${markup}<script type="module">
${data}
${core}
const cleanups=[];
let settings={};
const media=matchMedia('(prefers-reduced-motion:reduce)');
const surface={document,window,matchMedia:()=>media,reduced:()=>settings.reducedMotion??media.matches,
  requestAnimationFrame:requestAnimationFrame.bind(window),cancelAnimationFrame:cancelAnimationFrame.bind(window),
  on(target,type,handler){target.addEventListener(type,handler);cleanups.push(()=>target.removeEventListener(type,handler));},
  ResizeObserver,IntersectionObserver};
const scene=createDotStatus(surface,DOT_ASSETS,DOT_MOTION);
window.dotStatus={...scene,update(next){settings={...settings,...next};if(next.height!==undefined)document.documentElement.style.setProperty('--motion-height',next.height+'px');scene.update(next);}};
window.addEventListener('pagehide',()=>{scene.destroy();cleanups.forEach(cleanup=>cleanup());},{once:true});
</script></body></html>\n`);
  return `import { createSurface } from './motion-runtime';
${data}
${core}
export function mountDotStatus(target, options = {}) {
  const surface = createSurface(target, ${JSON.stringify({ markup, css, width: entry.canvasWidth, height: entry.canvasHeight, responsive: true })}, options);
  const scene = createDotStatus(surface, DOT_ASSETS, DOT_MOTION, options);
  return {
    ...surface.controller,
    getState: scene.getState,
    update(next = {}) { surface.controller.update(next); scene.update(next); },
    destroy() { scene.destroy(); surface.controller.destroy(); },
  };
}
`;
}
