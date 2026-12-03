import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

const external = ['react','react/jsx-runtime','react-dom','react-dom/client','gsap','gsap/CustomEase','lucide-react'];

export const deadwaxTypes = `import type { MotionOptions, MotionController } from "./motion-runtime";
export type DeadwaxRecord = { id: string; title: string; artist: string; cover: string; color: string; textColor?: string; meta?: string; price?: string; spotifyAlbumId?: string; audioSrc?: string };
export type DeadwaxVinylShelfOptions = MotionOptions & { records?: readonly DeadwaxRecord[]; brand?: string; status?: string; defaultSelectedId?: string; defaultView?: "shelf" | "pile"; showPlayer?: boolean; onSelect?: (record: DeadwaxRecord) => void; onViewChange?: (view: "shelf" | "pile") => void; onPlaybackChange?: (playing: boolean, record: DeadwaxRecord) => void };
export function mountDeadwaxVinylShelf(target: HTMLElement, options?: DeadwaxVinylShelfOptions): Omit<MotionController,"update"> & { update(options: DeadwaxVinylShelfOptions): void };
`;

export async function buildDeadwaxVinylShelfSource() {
  const folder=path.resolve('src/lib/Deadwax');
  let css=await fs.readFile(path.join(folder,'deadwax.css'),'utf8');
  for(const name of ['deadwax-archivo.woff2','deadwax-mono.woff2']){
    const data=await fs.readFile(path.join(folder,'assets',name));
    css=css.replace(`./assets/${name}`,`data:font/woff2;base64,${data.toString('base64')}`);
  }
  const licenses=await Promise.all(['OFL-deadwax-archivo.txt','OFL-deadwax-martian-mono.txt'].map(name=>fs.readFile(path.join(folder,'assets',name),'utf8')));
  css='/*! Archivo / Martian Mono licenses\n'+licenses.join('\n').replaceAll('*/','* /')+'\n*/\n'+css;
  const entry=`import { mountDeadwaxVinylShelf as mountScene } from './mount';\nconst css=${JSON.stringify(css)};\nexport function mountDeadwaxVinylShelf(target,options={}){return mountScene(target,options,css);}`;
  const settings={stdin:{contents:entry,resolveDir:folder,sourcefile:'leibox-deadwax-entry.js'},bundle:true,write:false,platform:'browser',target:'es2020',legalComments:'inline',logLevel:'silent',plugins:[{name:'deadwax-css',setup(bundler){bundler.onLoad({filter:/deadwax\.css$/},()=>({contents:'',loader:'js'}));}}]};
  const packaged=await build({...settings,format:'esm',external});
  const standalone=await build({...settings,stdin:{...settings.stdin,contents:entry+`
const scene = mountDeadwaxVinylShelf(document.getElementById('deadwax-demo'), { height: innerHeight });
let previewReady = false;
const announceReady = () => {
  if (previewReady || !scene.root.querySelector('.dw-root[data-ready=true]')) return;
  previewReady = true;
  readyObserver.disconnect();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    parent.postMessage({ type: 'leibox-preview-ready', slug: 'deadwax-vinyl-shelf' }, '*');
  }));
};
const readyObserver = new MutationObserver(announceReady);
readyObserver.observe(scene.root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ready'] });
announceReady();
const resize = () => scene.update({ height: innerHeight });
addEventListener('resize', resize);
addEventListener('pagehide', () => {
  removeEventListener('resize', resize);
  readyObserver.disconnect();
  scene.destroy();
}, { once: true });
`},format:'iife',minify:true,define:{'process.env.NODE_ENV':'"production"'}});
  await fs.mkdir('public/motion',{recursive:true});
  await fs.writeFile('public/motion/deadwax-vinyl-shelf.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Deadwax Vinyl Shelf · LeiBox</title><style>html,body{margin:0;background:#e4ded3}</style></head><body><div id="deadwax-demo"></div><script>${standalone.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`);
  return '/* CSS 3D record shelf inspired by Filatov Design. React scene shared by all framework adapters. */\n'+packaged.outputFiles[0].text;
}
