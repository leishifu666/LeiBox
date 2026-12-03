import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import sharp from 'sharp';

export const modelRingLookbookTypes = `import type { MotionOptions, MotionController } from "./motion-runtime";
export type LookbookPiece = { id: string; name: string; kind?: string; price: number; sizes: readonly string[]; image?: string; hotspot?: readonly [number, number] };
export type LookbookLook = { id: string; name: string; image: string; thumbnail?: string; shadow?: string; foot?: number; pieces: readonly LookbookPiece[] };
export type LookbookCartItem = { lookId: string; lookName: string; piece: LookbookPiece; size: string };
export type ModelRingLookbookOptions = MotionOptions & { looks?: readonly LookbookLook[]; brand?: string; tagline?: string; dropName?: string; receiptLine?: string; active?: number; view?: "ring" | "grid"; autoplay?: boolean; autoplayInterval?: number; currency?: string; bundleDiscount?: number; background?: string; onSelect?: (look: LookbookLook, index: number) => void; onViewChange?: (view: "ring" | "grid") => void; onLookOpen?: (look: LookbookLook) => void; onCartChange?: (items: readonly LookbookCartItem[]) => void };
export function mountModelRingLookbook(target: HTMLElement, options?: ModelRingLookbookOptions): Omit<MotionController,"update"> & { update(options: ModelRingLookbookOptions): void };
`;

export async function buildModelRingLookbookSource() {
  const css=await fs.readFile('src/lib/motion-core/model-ring-lookbook.css','utf8');
  const entry=`import {createModelRingLookbook} from './model-ring-lookbook';\nconst CSS=${JSON.stringify(css)};\nexport function mountModelRingLookbook(target, options={}){return createModelRingLookbook(target,options,CSS);}`;
  const settings={stdin:{contents:entry,resolveDir:path.resolve('src/lib/motion-core'),sourcefile:'model-ring-lookbook-entry.js'},bundle:true,write:false,target:'es2020',platform:'browser',logLevel:'silent',legalComments:'inline'};
  const packaged=await build({...settings,format:'esm',external:['./motion-runtime']});
  const portraits=await Promise.all(Array.from({length:9},async(_,index)=>'data:image/webp;base64,'+(await fs.readFile(`src/lib/motion-core/model-ring-lookbook-assets/look-${index+1}-hd.webp`)).toString('base64')));
  const embed=source=>portraits.reduce((text,image,index)=>text.replaceAll(`__LEIBOX_LOOK_${index+1}__`,image),source);
  const bootstrap=`
const preview=document.documentElement.hasAttribute('data-leibox-motion-preview');
const scene=mountModelRingLookbook(document.getElementById('model-ring-demo'),{height:innerHeight,autoplay:!preview,background:preview?'#f4f4f4':'#ececec'});
const observer=new MutationObserver(ready);observer.observe(scene.root.querySelector('.ml-scene'),{attributes:true,attributeFilter:['data-ready']});
function ready(){if(scene.root.querySelector('.ml-scene').dataset.ready==='true'){document.body.dataset.motionReady='true';observer.disconnect();}}ready();
const resize=()=>scene.update({height:innerHeight});addEventListener('resize',resize);
addEventListener('pagehide',()=>{removeEventListener('resize',resize);observer.disconnect();scene.destroy();},{once:true});`;
  const standalone=await build({...settings,stdin:{...settings.stdin,contents:entry+bootstrap},format:'iife',minify:true});
  await fs.mkdir('public/motion',{recursive:true});
  const document=script=>`<!doctype html><html lang="en" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Model Ring Lookbook · LeiBox</title><style>html,body{margin:0;background:#ececec}</style></head><body><div id="model-ring-demo"></div><script>${embed(script).replaceAll('</script','<\\/script')}</script></body></html>`;
  await fs.writeFile('public/motion/model-ring-lookbook.html',document(standalone.outputFiles[0].text));
  const thumbnails=await Promise.all(Array.from({length:9},async(_,index)=>'data:image/webp;base64,'+(await sharp(`src/lib/motion-core/model-ring-lookbook-assets/look-${index+1}-hd.webp`).resize({height:600,withoutEnlargement:true}).webp({quality:88,alphaQuality:100,effort:5}).toBuffer()).toString('base64')));
  const siteEntry=`import {createModelRingLookbook} from './model-ring-lookbook';import {demoLooks} from './model-ring-lookbook-data';\nconst CSS=${JSON.stringify(css)},THUMBNAILS=${JSON.stringify(thumbnails)};const looks=demoLooks.map((look,index)=>({...look,thumbnail:THUMBNAILS[index]}));export function mountModelRingLookbook(target,options={}){return createModelRingLookbook(target,{looks,...options},CSS);}`;
  const website=await build({...settings,stdin:{...settings.stdin,contents:siteEntry+bootstrap},format:'iife',minify:true});
  await fs.writeFile('public/motion/model-ring-lookbook-preview.html',document(website.outputFiles[0].text));
  return '/* Independent DOM lookbook implementation. Design reference: Filatov Design OFFLINE. Embedded demonstration portraits were generated for LeiBox. */\n'+embed(packaged.outputFiles[0].text);
}
