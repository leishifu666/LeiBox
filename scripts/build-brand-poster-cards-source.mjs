import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { BRAND_POSTERS } from '../src/data/brand-poster-cards.mjs';

export async function buildBrandPosterCardsSource() {
  const folder = 'src/lib/BrandPosterCards';
  const uri = async (file, mime) => `data:${mime};base64,${(await fs.readFile(file)).toString('base64')}`;
  const data = (file, mime) => uri(`${folder}/assets/${file}`, mime);
  const images = await Promise.all(BRAND_POSTERS.map(async ({ id, alt, title, subtitle }) => ({
    src: await data(id + '.webp', 'image/webp'), alt, title, subtitle,
  })));
  const brands = await Promise.all(BRAND_POSTERS.map(async ({ id }) => ({
    symbol: await data(id + '.svg', 'image/svg+xml'),
  })));
  const logo = await uri('public/leibox-logo.svg', 'image/svg+xml');
  const defaults = { images, brands, logo, description: '', layout: { responsive: true } };
  const notice = await fs.readFile(folder + '/assets/OFL.txt', 'utf8');
  const css = `@font-face{font-family:LBPosterLatin;src:url("${await data('bodoni-italic.woff2', 'font/woff2')}") format("woff2")}
@font-face{font-family:LBPosterHan;src:url("${await data('serif-sc.woff2', 'font/woff2')}") format("woff2")}
${await fs.readFile(folder + '/posters.css', 'utf8')}`;
  const markup = `<main class="bp-scene notranslate" translate="no" aria-label="LeiBox">
    <div class="bp-row" role="group" aria-label="Brand posters">
      ${images.map((_, index) => `<button type="button" class="bp-card" aria-pressed="false" data-index="${index}">
        <img class="bp-photo" draggable="false" width="1000" height="1333" alt="">
        <span class="bp-heading"><span class="bp-title"></span><sup class="bp-number">0${index + 1}</sup></span>
        <span class="bp-subtitle" lang="zh-CN"></span>
        <span class="bp-copy"></span>
        <img class="bp-logo" alt="LeiBox" draggable="false">
        <img class="bp-symbol" alt="" draggable="false">
      </button>`).join('')}
    </div>
  </main>`;
  const entry = `/*! ${notice} */
import {createBrandPosterCards} from './brand-poster-cards.mjs';
const CSS=${JSON.stringify(css)}, MARKUP=${JSON.stringify(markup)}, DEFAULTS=${JSON.stringify(defaults)};
export function mountBrandPosterCards(target,options={}){return createBrandPosterCards(target,options,CSS,MARKUP,DEFAULTS);}
`;
  const settings = {
    stdin: { contents: entry, sourcefile: 'brand-poster-cards-entry.js', resolveDir: path.resolve('src/lib/motion-core') },
    write: false, bundle: true, platform: 'browser', target: 'es2020', legalComments: 'inline', logLevel: 'silent',
  };
  const packaged = await build({ ...settings, format: 'esm', external: ['gsap', './motion-runtime'] });
  const standalone = await build({ ...settings, format: 'iife', minify: true, stdin: { ...settings.stdin, contents: entry + `
const component=mountBrandPosterCards(document.getElementById('brand-posters'),{height:window.innerHeight});
window.addEventListener('resize',()=>component.update({height:window.innerHeight}));
const scene=component.root.querySelector('.bp-scene');
const ready=new MutationObserver(()=>{if(scene.dataset.ready==='true'){document.body.dataset.motionReady='true';ready.disconnect();}});
ready.observe(scene,{attributes:true,attributeFilter:['data-ready']});` } });
  await fs.writeFile('public/motion/brand-poster-cards.html', `<!doctype html><html lang="zh-CN" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LeiBox · 构成、动势、回响</title><style>html,body{margin:0;background:#fff}</style></head><body><div id="brand-posters"></div><script>${standalone.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`);
  return packaged.outputFiles[0].text;
}
