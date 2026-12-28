import {verifyGlassNavigationShade} from './test-glass-navigation-shade.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { parse, compileScript } from '@vue/compiler-sfc';
import { compile } from 'svelte/compiler';
import { transformAsync } from '@babel/core';
import solidPreset from 'babel-preset-solid';
import typescriptPlugin from '@babel/plugin-transform-typescript';
import { chromium } from 'playwright';
import { expect } from 'playwright/test';
import { verifyCrumpledPaper } from './test-crumpled-paper.mjs';
import { verifyGlassTabMenu } from './test-glass-tab-menu.mjs';
import { verifyStaggeredRadialMenu } from './test-staggered-radial-menu.mjs';
import { verifySailingBoat } from './test-sailing-boat.mjs';
import { verifyHammerheadChart } from './test-hammerhead-chart.mjs';
import { verifyDeepAgent } from './test-deep-agent.mjs';
import { verifyElasticPanel } from './test-elastic-panel-resize.mjs';
import { verifyInlineTextMorph } from './test-inline-text-morph.mjs';
import { verifyFoldedEmojiScroll } from './test-folded-emoji-scroll.mjs';
import { verifyCollectionLayoutMorph } from './test-collection-layout-morph.mjs';
import { verifyGalaxyEffortSlider } from './test-galaxy-effort-slider.mjs';
import { verifyBlueFlutedGlass } from './test-blue-fluted-glass.mjs';
import { verifyNotesTextColor } from './test-notes-text-color.mjs';
import { verifyAiBrandCovers } from './test-ai-brand-cover-cards.mjs';
import { verifyBrandPosterCards } from './test-brand-poster-cards.mjs';
import { verifyBoundingBoxResize } from './test-bounding-box-resize.mjs';
import { verifyDotMatrixTrio } from './test-dot-matrix-trio.mjs';
import { verifySelectionFlower } from './test-selection-flower.mjs';
import { verifySpiderMusicPlayer } from './test-spider-music-player.mjs';
import { verifyFluidTooltip } from './test-fluid-tooltip.mjs';
import { verifyGradientRingCards } from './test-gradient-ring-cards.mjs';
import { verifyInkSpreadCarousel } from './test-ink-spread-carousel.mjs';
import { verifyAsciiSharks } from './test-ascii-sharks.mjs';
import { verifyMatchaPowderReveal } from './test-matcha-powder-reveal.mjs';
import { verifyParticleTextureTrio } from './test-particle-texture-trio.mjs';
import { verifyShaderFlood } from './test-shader-flood.mjs';
import { verifyTransferGlow } from './test-transfer-glow.mjs';
import { verifyDistortionWaves } from './test-distortion-waves.mjs';
import { verifyBlisterDropdown } from './test-blister-dropdown.mjs';
import { verifyPixelToggle } from './test-pixel-toggle.mjs';
import { verifyImageAccordion } from './test-image-accordion.mjs';
import { verifyImageCompare } from './test-image-compare.mjs';
import { verifyCardSwap } from './test-card-swap.mjs';
import { verifyGlassBadgeUpgrade } from './test-glass-badge-upgrade.mjs';
import { verifyBeliefCardDeck } from './test-belief-card-deck.mjs';
import { verifyStackedMetadata } from './test-stacked-metadata.mjs';
import { verifyMultiCursorBuilder } from './test-multi-cursor-builder.mjs';
import { verifyAlbumCoverTunnel } from './test-album-cover-tunnel.mjs';
import { verifyStatusPicker } from './test-status-picker.mjs';
import {verifyOpticalGlassCards} from './test-optical-glass-cards.mjs';
import {verifyPerforatedStampCards} from './test-perforated-stamp-cards.mjs';
import {verifyElementalCardCarousel} from './test-elemental-card-carousel.mjs';
import {verifyImageDustDisintegration} from './test-image-dust-disintegration.mjs';
import { verifyGlassRippleOnboarding } from './test-glass-ripple-onboarding.mjs';
import { verifyLiquidCallCta } from './test-liquid-call-cta.mjs';
import { verifyHangingArtGallery } from './test-hanging-art-gallery.mjs';
import { verifyAccountBurn } from './test-account-burn.mjs';
import { verifyGenieMenu } from './test-genie-menu.mjs';
import { verifyDeadwaxVinylShelf } from './test-deadwax-vinyl-shelf.mjs';
import { verifyModelRingLookbook } from './test-model-ring-lookbook.mjs';

const ROOT=process.cwd(),SOURCE=path.join(ROOT,'public/motion-frameworks'),OUT=path.join(ROOT,'outputs/motion-six-frameworks');
await fs.mkdir(OUT,{recursive:true});
const manifest=JSON.parse(await fs.readFile(path.join(SOURCE,'manifest.json'),'utf8'));
const reports=[];
const filters=process.argv.slice(2);
const frameworkFilters=filters.filter(value=>manifest.frameworks.some(f=>f.id===value));
const slugFilters=filters.filter(value=>!frameworkFilters.includes(value));
const selected=manifest.items.filter(item=>(!slugFilters.length||slugFilters.includes(item.slug))&&(!frameworkFilters.length||frameworkFilters.includes(item.framework)));
// A targeted run checks every expected adapter of the requested slugs, independent of single-framework collections.
if (slugFilters.length) {
 for (const slug of slugFilters) {
  const expected = frameworkFilters.length ? frameworkFilters : manifest.frameworks.map(f=>f.id);
  assert.deepEqual(selected.filter(item=>item.slug===slug).map(item=>item.framework).sort(), [...expected].sort(), slug);
 }
} else assert.equal(manifest.items.length,new Set(manifest.items.map(x=>x.slug)).size*6);
const plugin={name:'framework-components',setup(build){
 build.onResolve({filter:/^motion:svelte-app$/},()=>({path:'app',namespace:'motion-svelte'}));
 build.onLoad({filter:/.*/,namespace:'motion-svelte'},()=>{
  const file=JSON.parse(build.initialOptions.define.__MOTION_SVELTE_FILE__);
  const source=`<script>import Component from ${JSON.stringify(file)}; let options={}; export function updateOptions(next){options=next;}</script><Component {options}/>`;
  return {contents:compile(source,{filename:'MotionApp.svelte',generate:'client',css:'injected'}).js.code,loader:'js',resolveDir:ROOT};
 });
 build.onLoad({filter:/\.vue$/},async args=>{const source=await fs.readFile(args.path,'utf8');const {descriptor}=parse(source,{filename:args.path});const result=compileScript(descriptor,{id:'motion-qa',inlineTemplate:true});return {contents:result.content,loader:'ts',resolveDir:path.dirname(args.path)};});
 build.onLoad({filter:/\.svelte$/},async args=>({contents:compile(await fs.readFile(args.path,'utf8'),{filename:args.path,generate:'client',css:'injected'}).js.code,loader:'js',resolveDir:path.dirname(args.path)}));
 build.onLoad({filter:/\.solid\.tsx$/},async args=>{const result=await transformAsync(await fs.readFile(args.path,'utf8'),{filename:args.path,babelrc:false,configFile:false,presets:[[solidPreset,{generate:'dom',hydratable:false}]],plugins:[[typescriptPlugin,{isTSX:true}]]});return {contents:result.code,loader:'js',resolveDir:path.dirname(args.path)};});
}};
function entrySource(pack,entry){
 const file=JSON.stringify(entry.replaceAll('\\','/')),name=pack.component;
 let imports,create;
 if(pack.framework==='react'||pack.framework==='preact'){
  const preact=pack.framework==='preact';
  imports=`import { ${name} } from ${file}; import { ${preact?'h':'createElement as h'} } from '${preact?'preact':'react'}'; import {useState} from '${preact?'preact/hooks':'react'}'; ${preact?'import {render} from "preact";':'import {createRoot} from "react-dom/client";'}`;
  create=`let update; function App(){const [options,setOptions]=useState({});update=setOptions;return h(${name},{options});} ${preact?'render(h(App),host);':'const app=createRoot(host);app.render(h(App));'} return {update:value=>update(value),destroy:()=>${preact?'render(null,host)':'app.unmount()'}};`;
 }else if(pack.framework==='vue'){
  imports=`import Component from ${file}; import {createApp,h,shallowRef} from 'vue';`;
  create=`const options=shallowRef({});const app=createApp({render:()=>h(Component,{options:options.value})});app.mount(host);return {update:value=>options.value=value,destroy:()=>app.unmount()};`;
 }else if(pack.framework==='svelte'){
  imports=`import App from 'motion:svelte-app';import {mount,unmount} from 'svelte';`;
  create=`const app=mount(App,{target:host});return {update:value=>app.updateOptions(value),destroy:()=>unmount(app)};`;
 }else if(pack.framework==='solid'){
  imports=`import {${name}} from ${file};import {createSignal,createComponent} from 'solid-js';import {render} from 'solid-js/web';`;
  create=`const [options,setOptions]=createSignal({});const dispose=render(()=>createComponent(${name},{get options(){return options();}}),host);return {update:value=>setOptions(value),destroy:dispose};`;
 }else{imports=`import {mount} from ${file};`;create='return mount(host);';}
 const clock=pack.slug==='spider-music-player'?`import {gsap} from 'gsap';window.__spiderMotionClock={pause:()=>{gsap.globalTimeline.pause();},resume:()=>{gsap.globalTimeline.resume();}};`:'';
 const album=pack.slug==='album-cover-tunnel'?`import * as AlbumThree from 'three';window.__albumPoses=[];window.__albumContexts=[];const albumMatrix=AlbumThree.InstancedMesh.prototype.setMatrixAt;AlbumThree.InstancedMesh.prototype.setMatrixAt=function(index,matrix){const result=albumMatrix.call(this,index,matrix);if(index===this.count-1&&this.geometry.getAttribute('aTex'))queueMicrotask(()=>{const tex=this.geometry.getAttribute('aTex');for(let i=0;i<this.count;i++)if(tex.getX(i)===0){const e=this.instanceMatrix.array,o=i*16;window.__albumPoses.push({time:performance.now(),scale:Math.hypot(e[o],e[o+1],e[o+2]),x:e[o+12],y:e[o+13],z:e[o+14]});if(window.__albumPoses.length>600)window.__albumPoses.shift();break;}});return result;};const albumContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args){const context=albumContext.apply(this,args);if(args[0]==='webgl2'&&context&&!window.__albumContexts.includes(context))window.__albumContexts.push(context);return context;};`:'';
 return `${imports}\n${clock}\n${album}\nwindow.__instances={};window.__mount=(id='demo')=>{let host=document.getElementById(id);if(!host){host=document.createElement('div');host.id=id;document.body.appendChild(host);}window.__instances[id]=(()=>{${create}})();};window.__update=(value,id='demo')=>window.__instances[id].update(value);window.__unmount=async(id='demo')=>{await window.__instances[id].destroy();delete window.__instances[id];};`;
}
for(const item of selected){
 const folder=path.join(SOURCE,item.slug,item.framework),pack=JSON.parse(await fs.readFile(path.join(folder,'package.json'),'utf8'));
 const entry=path.join(ROOT,'public',item.entry),target=path.join(OUT,item.slug,item.framework);
 await fs.mkdir(target,{recursive:true});
 await build({stdin:{contents:entrySource(pack,entry),resolveDir:ROOT,sourcefile:'entry.js',loader:'js'},outfile:path.join(target,'entry.js'),bundle:true,platform:'browser',format:'esm',target:'es2020',conditions:['browser'],plugins:[plugin],define:{'process.env.NODE_ENV':'"production"',__VUE_OPTIONS_API__:'false',__VUE_PROD_DEVTOOLS__:'false',__VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'false',__MOTION_NAME__:JSON.stringify(pack.component),__MOTION_SVELTE_FILE__:JSON.stringify(entry.replaceAll('\\','/'))},logLevel:'silent'});
 console.log(`COMPILED ${item.slug} ${item.framework}`);
}
const server=http.createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(pathname.endsWith('/entry.js')){const file=path.resolve(OUT,'.'+pathname);if(!file.startsWith(OUT+path.sep))throw new Error('invalid');res.setHeader('content-type','text/javascript');res.end(await fs.readFile(file));}else{res.setHeader('content-type','text/html');res.end('<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:white}#demo,#second{width:100%}</style></head><body><div id="demo"></div><script type="module" src="'+pathname.replace(/\/$/,'')+'/entry.js"></script></body></html>');}}catch{res.statusCode=404;res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({channel:'chrome',headless:true});
let activePage,activeItem;
try{
 for(const item of selected){
  const context=await browser.newContext({viewport:{width:1200,height:1000},permissions:['clipboard-read','clipboard-write'],hasTouch:item.slug==='glass-badge-upgrade'||item.slug==='belief-card-deck'||item.slug==='liquid-glass-navigation'||item.slug==='window-shade-theme'||item.slug==='optical-glass-cards'||item.slug==='perforated-stamp-cards'||item.slug==='elemental-card-carousel'||item.slug==='image-dust-disintegration'||item.slug==='glass-ripple-onboarding'||item.slug==='liquid-call-cta'||item.slug==='hanging-art-gallery'||item.slug==='account-burn'||item.slug==='genie-menu'||item.slug==='status-picker'||item.slug==='multi-cursor-builder'||item.slug==='stacked-metadata'||item.slug==='transfer-glow'||item.slug==='shader-flood'||item.slug==='fluid-tooltip'||item.slug==='spider-music-player'||item.slug==='dot-matrix-trio'||item.slug==='notes-text-color'||item.slug==='selection-flower'||item.slug==='brand-poster-cards'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  activePage=page;activeItem=item;page.setDefaultTimeout(10000);
  if(item.slug==='aurora-christmas-tree')await page.addInitScript(()=>{
   window.__auroraSamples=[];
   const request=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=callback=>request(time=>{
    callback(time-5000);
    const surface=document.querySelector('[data-motion-surface]');
    if(surface?.dataset.time!==undefined)window.__auroraSamples.push(Number(surface.dataset.time));
   });
  });
  if(['liquid-glass-navigation','window-shade-theme'].includes(item.slug))await page.addInitScript(nav=>{
   window.__testNav=nav;window.__glassContexts=[];
   const request=requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>request(time=>callback(time-5000));
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){if(window.__noGlassGpu&&type==='webgl2')return null;const context=getContext.call(this,type,...args);if(type==='webgl2'&&context&&!window.__glassContexts.includes(context))window.__glassContexts.push(context);return context;};
  },item.slug==='liquid-glass-navigation');
  if(item.slug==='optical-glass-cards')await page.addInitScript(()=>{
   window.__opticalContexts=[];
   const request=requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>request(time=>callback(time-5000));
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if((window.__opticalMode==='2d'&&['webgl','webgl2'].includes(type))||(window.__opticalMode==='webgl1'&&type==='webgl2'))return null;
    const context=getContext.call(this,type,...args);
    if(['webgl','webgl2'].includes(type)&&context&&!window.__opticalContexts.includes(context))window.__opticalContexts.push(context);
    return context;
   };
  });
  if(item.slug==='perforated-stamp-cards')await page.addInitScript(()=>{
   const request=requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>request(time=>callback(time-5000));
  });
  if(item.slug==='elemental-card-carousel')await page.addInitScript(()=>{
   window.__elementContexts=[];window.__elementSamples=[];window.__elementDraws=0;
   const request=requestAnimationFrame.bind(window);
   // Deliberately older than performance.now(): reproduces the supplied timeline failure.
   window.requestAnimationFrame=callback=>request(time=>callback(time-5000));
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(type==='webgl2'&&window.__elementNoGL)return null;
    const context=getContext.call(this,type,...args);
    if(type==='webgl2'&&context&&!window.__elementContexts.includes(context)){
      window.__elementContexts.push(context);const draw=context.drawArrays.bind(context);
      context.drawArrays=(...values)=>{
        const result=draw(...values);window.__elementDraws++;
        if(!context.getParameter(context.FRAMEBUFFER_BINDING)){
          const bytes=new Uint8Array(32*32*4),corner=new Uint8Array(4);
          context.readPixels(Math.floor(context.canvas.width*.5),Math.floor(context.canvas.height*.7),32,32,context.RGBA,context.UNSIGNED_BYTE,bytes);
          context.readPixels(4,context.canvas.height-5,1,1,context.RGBA,context.UNSIGNED_BYTE,corner);
          let hash=2166136261;for(let i=0;i<bytes.length;i+=7)hash=Math.imul(hash^bytes[i],16777619);
          window.__elementSamples.push({hash:hash>>>0,corner:Math.round((corner[0]+corner[1]+corner[2])/3)});
          if(window.__elementSamples.length>600)window.__elementSamples.shift();
        }
        return result;
      };
    }
    return context;
   };
  });
  if(item.slug==='image-dust-disintegration')await page.addInitScript(()=>{
   window.__dustContexts=[];window.__dustSamples={auroraCanvas:[],revealCanvas:[]};
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(type==='webgl'&&window.__dustNoGL)return null;
    const context=getContext.call(this,type,...args);
    if(type==='webgl'&&context&&!window.__dustContexts.includes(context)){
      window.__dustContexts.push(context);const draw=context.drawArrays.bind(context);
      context.drawArrays=(...values)=>{
        const result=draw(...values),pixels=new Uint8Array(32*32*4);
        context.readPixels(Math.max(0,Math.floor(context.canvas.width/2)-16),Math.max(0,Math.floor(context.canvas.height/2)-16),32,32,context.RGBA,context.UNSIGNED_BYTE,pixels);
        let hash=2166136261;for(let i=0;i<pixels.length;i+=7)hash=Math.imul(hash^pixels[i],16777619);
        const list=window.__dustSamples[context.canvas.id];list?.push(hash>>>0);if(list?.length>600)list.shift();return result;
      };
    }
    return context;
   };
  });
  if(item.slug==='glass-ripple-onboarding')await page.addInitScript(()=>{
   window.__rippleContexts=[];
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(type==='webgl'&&window.__rippleNoGL)return null;
    const context=getContext.call(this,type,...args);
    if(type==='webgl'&&context&&!window.__rippleContexts.includes(context))window.__rippleContexts.push(context);
    return context;
   };
  });
  if(item.slug==='liquid-call-cta')await page.addInitScript(()=>{
   window.__liquidContexts=[];window.__liquidDraws=0;
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(type==='webgl'&&window.__liquidNoGL)return null;
    const context=getContext.call(this,type,...args);
    if(type==='webgl'&&context&&!window.__liquidContexts.includes(context)){
      window.__liquidContexts.push(context);const draw=context.drawArrays.bind(context);
      context.drawArrays=(...values)=>{window.__liquidDraws++;return draw(...values);};
    }
    return context;
   };
  });
  if(item.slug==='hanging-art-gallery')await page.addInitScript(()=>{
   window.__galleryContexts=[];
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    const isGL=['webgl2','webgl','experimental-webgl'].includes(type);
    if(isGL&&window.__galleryNoGL)return null;
    const context=getContext.call(this,type,...args);
    if(isGL&&context&&!window.__galleryContexts.includes(context))window.__galleryContexts.push(context);
    return context;
   };
  });
  if(item.slug==='account-burn')await page.addInitScript(()=>{
   window.__burnContexts=[];
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    if(type==='webgl2'&&window.__burnNoGL)return null;
    const context=getContext.call(this,type,...args);
    if(type==='webgl2'&&context&&!window.__burnContexts.includes(context))window.__burnContexts.push(context);
    return context;
   };
  });
  if(item.slug==='inline-text-morph')await page.addInitScript(()=>{
   window.__inlineAnimations=[];const animate=Element.prototype.animate;
   Element.prototype.animate=function(...args){const animation=animate.apply(this,args);window.__inlineAnimations.push(animation);return animation;};
  });
  await page.addInitScript(()=>{window.__motionFrames=0;const request=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>request(time=>{window.__motionFrames++;callback(time);});});
  await page.goto(`${base}/${item.slug}/${item.framework}`,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>Boolean(window.__mount));await page.evaluate(()=>window.__mount());
  await page.locator('[data-motion-surface]').waitFor();await page.evaluate(()=>document.fonts.ready);
  if(process.env.MOTION_INSPECT){console.log(JSON.stringify(await page.locator('[data-motion-surface]').evaluate(n=>({rules:[...n.shadowRoot.querySelector('style').sheet.cssRules].filter(r=>r.cssText.includes('--bg-page')).map(r=>r.cssText),nodes:[...n.shadowRoot.querySelectorAll('.motion-body,.widget-container,#access-widget,#toggle-btn')].map(el=>({tag:el.className,rect:el.getBoundingClientRect().toJSON(),style:Object.fromEntries(['display','visibility','opacity','background-color','width','height','position','z-index','mask-image'].map(key=>[key,getComputedStyle(el).getPropertyValue(key)]))}))})),null,2));await page.screenshot({path:path.join(OUT,'inspection.png')});break;}
  assert.equal(await page.locator(item.slug==='deadwax-vinyl-shelf'?'iframe:not([src^="https://open.spotify.com/embed/"])':'iframe').count(),0,'native mount must not use an iframe for the component scene');
  for(const width of [375,768,1440]){
   await page.setViewportSize({width,height:1000});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${item.slug} ${item.framework} fits ${width}px`);
   if(item.framework==='react')await page.screenshot({path:path.join(OUT,`${item.slug}-native-${width}.png`)});
  }
  await page.setViewportSize({width:1200,height:1000});
  if(item.slug==='country-menu'){
   const picker=page.getByRole('combobox');
   await picker.press('Enter');
   await picker.press('ArrowUp');
   await picker.press('Enter');
   await expect(picker).toHaveAccessibleName('语言');
   await expect(page.locator('[data-lang=zh]')).toHaveAttribute('aria-selected','true');
   const tower=page.locator('[data-part="zh/temple"]');
   await expect.poll(()=>tower.evaluate(n=>n.naturalWidth>0 && n.style.opacity==='1' && n.style.transform.includes('translateY'))).toBe(true);
   await picker.click();
   await page.locator('[data-lang=ja]').click();
   await expect(picker).toHaveAccessibleName('言語');
   await expect(page.locator('[data-land=ja] canvas')).toBeVisible();
   await page.locator('[data-mode=dark]').click();
   await expect(page.locator('[data-mode=dark]')).toHaveAttribute('aria-pressed','true');
   await page.locator('button[aria-label="2"]').click();
   await expect(page.locator('button[aria-label="2"]')).toHaveAttribute('aria-pressed','true');
  }
  if(item.slug==='github-cat'){
   const button=page.getByRole('button',{name:'GitHub'});
   await button.hover();
   await expect(button).toHaveAttribute('data-alive','');
   const head=button.locator('svg:last-child > g [data-part=head]').last();
   await expect(head).toBeVisible();
   await page.mouse.move(0,0);
   await expect(button).not.toHaveAttribute('data-alive','',{timeout:9000});
   await button.press('Enter');
   await expect(button).toHaveAttribute('data-alive','');
  }
  if (item.slug === 'upload-tile' && item.framework === 'react') {
   const remove = page.getByRole('button', {name: 'Remove brief.pdf', exact: true});
   await remove.waitFor();
   await remove.press('Enter');
   await page.getByRole('listitem', {name: 'brief.pdf', exact: true}).waitFor({state: 'detached'});
   assert.equal(await page.getByRole('button', {name: 'Remove alpine-lake.webp', exact: true}).count(), 1);
  }
  if(item.slug==='multi-cursor-builder')await verifyMultiCursorBuilder(page,item,ROOT,OUT);
  if(item.slug==='album-cover-tunnel')await verifyAlbumCoverTunnel(page,item,ROOT,OUT);
  if(item.slug==='distortion-waves')await verifyDistortionWaves(page,item,OUT);
  if(item.slug==='blister-dropdown')await verifyBlisterDropdown(page);
  if (item.slug === 'status-picker') await verifyStatusPicker(page);
  if (['liquid-glass-navigation','window-shade-theme'].includes(item.slug)) await verifyGlassNavigationShade(page,item,OUT);
  if (item.slug === 'optical-glass-cards') await verifyOpticalGlassCards(page,item,OUT);
  if (item.slug === 'perforated-stamp-cards') await verifyPerforatedStampCards(page,item,OUT);
  if (item.slug === 'elemental-card-carousel') await verifyElementalCardCarousel(page,item,OUT);
  if (item.slug === 'image-dust-disintegration') await verifyImageDustDisintegration(page,item,OUT);
  if (item.slug === 'glass-ripple-onboarding') await verifyGlassRippleOnboarding(page,item,OUT);
  if (item.slug === 'liquid-call-cta') await verifyLiquidCallCta(page,item,OUT);
  if (item.slug === 'hanging-art-gallery') await verifyHangingArtGallery(page,item,OUT);
  if (item.slug === 'account-burn') await verifyAccountBurn(page,item,OUT);
  if (item.slug === 'genie-menu') await verifyGenieMenu(page, item, OUT);
  if (item.slug === 'deadwax-vinyl-shelf') await verifyDeadwaxVinylShelf(page,item,OUT);
  if (item.slug === 'model-ring-lookbook') await verifyModelRingLookbook(page,item,OUT);
  if (item.slug === 'knoll-morph-menu') {
   const toggle = page.locator('#menuToggle');
   const shell = page.locator('#morphShell');
   assert.equal(await page.getByRole('button', { name: 'Projects', exact: true }).count(), 0);
   await toggle.press('Enter');
   assert.equal(await shell.getAttribute('data-state'), 'opening-v');
   await page.locator('#morphShell[data-state="open"]').waitFor();
   await page.keyboard.press('Tab');
   await page.locator('.preview-card[data-key="home"].is-text-on').waitFor();
   await page.getByRole('button', { name: 'Projects', exact: true }).hover();
   await page.locator('.preview-card[data-key="projects"].is-text-on').waitFor();
   await page.keyboard.press('Escape');
   assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
   assert(await toggle.evaluate(node => node.getRootNode().activeElement === node));
   await page.locator('#morphShell[data-state="collapsed"]').waitFor();

   await page.evaluate(() => window.__update({ reducedMotion: true }));
   await toggle.press('Space');
   assert.equal(await shell.getAttribute('data-state'), 'open');
   await toggle.press('Escape');
   assert.equal(await shell.getAttribute('data-state'), 'collapsed');
   await page.evaluate(() => window.__update({ reducedMotion: false }));
  }
  if (item.slug === 'retro-computer-cord') {
   const screen = page.locator('#mac-crt-screen');
   const computer = page.locator('#mac-body');
   const outlet = page.locator('#wall-outlet');
   const cord = page.locator('#cord-connected');
   const reconnect = page.locator('#reconnect-btn');
   const initialCord = await cord.getAttribute('d');
   assert(initialCord?.startsWith('M '));
   assert.equal(await reconnect.getAttribute('tabindex'), '-1');
   await computer.click();
   assert.equal(await screen.getAttribute('data-tint'), 'green');
   await computer.press('Enter');
   assert.equal(await screen.getAttribute('data-tint'), 'amber');
   await outlet.press('Space');
   await page.locator('#mac-crt-screen.is-off').waitFor();
   await outlet.click();
   await page.locator('#mac-crt-screen:not(.is-off)').waitFor();

   const { x, y, width, height } = await computer.boundingBox();
   await page.mouse.move(x + width / 2, y + height / 2);
   await page.mouse.down();
   await page.mouse.move(x + width / 2 + 90, y + height / 2, { steps: 7 });
   assert.notEqual(await cord.getAttribute('d'), initialCord, 'cord follows the moving computer');
   await page.mouse.move(x + width / 2 + 200, y + height / 2, { steps: 10 });
   await page.mouse.up();
   await page.locator('#wall-outlet.is-unplugged').waitFor();
   assert(await page.locator('#cord-mac-tail').isVisible());
   assert.equal(await reconnect.getAttribute('tabindex'), '0');
   await reconnect.press('Enter');
   await page.locator('#mac-crt-screen:not(.is-off)').waitFor();
   assert(await cord.isVisible());
   assert.equal(await reconnect.getAttribute('tabindex'), '-1');
   await page.getByRole('button', { name: 'Preview product design work' }).hover();
   await page.locator('#preview-product.is-open').waitFor();
   await page.mouse.move(0, 0);
   await page.locator('#preview-product:not(.is-open)').waitFor();
  }
  if(item.slug==='focus-switch'){
   const control=page.locator('#demo').getByRole('switch');
   await control.press('End');
   assert.equal(await control.getAttribute('aria-checked'),'true');
   await page.waitForFunction(()=>Number(document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.motion-body').style.getPropertyValue('--night'))>.98);
   await page.evaluate(()=>{window.__focusChanges=[];window.__update({checked:false,onCheckedChange:value=>window.__focusChanges.push(value)});});
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('[role=switch]').getAttribute('aria-checked')==='false');
   await control.press('Space');
   assert.deepEqual(await page.evaluate(()=>window.__focusChanges),[true],'user toggles notify, programmatic updates do not');
  }
  if(item.slug==='pixel-toggle')await verifyPixelToggle(page);
  if(item.slug==='image-accordion')await verifyImageAccordion(page);
  if(item.slug==='image-compare')await verifyImageCompare(page);
  if(item.slug==='glass-badge-upgrade')await verifyGlassBadgeUpgrade(page,item);
  if(item.slug==='belief-card-deck')await verifyBeliefCardDeck(page,item);
  if(item.slug==='card-swap')await verifyCardSwap(page,item);
  if(item.slug==='stacked-metadata')await verifyStackedMetadata(page,item,ROOT,OUT);
  if(item.slug==='transfer-glow')await verifyTransferGlow(page,item,ROOT,OUT);
  if(item.slug==='shader-flood')await verifyShaderFlood(page,item,ROOT,OUT);
  if(item.slug==='selection-flower')await verifySelectionFlower(page,item,ROOT,OUT);
  if(item.slug==='particle-texture-trio')await verifyParticleTextureTrio(page,item,ROOT,OUT);
  if(item.slug==='spider-music-player')await verifySpiderMusicPlayer(page,item,ROOT,OUT);
  if(item.slug==='fluid-tooltip')await verifyFluidTooltip(page,item,ROOT,OUT);
  if(item.slug==='gradient-ring-cards')await verifyGradientRingCards(page,item,ROOT,OUT);
  if(item.slug==='ink-spread-carousel')await verifyInkSpreadCarousel(page,item,ROOT,OUT);
  if(item.slug==='ascii-sharks')await verifyAsciiSharks(page,item,ROOT,OUT);
  if(item.slug==='matcha-powder-reveal')await verifyMatchaPowderReveal(page,item);
  if(item.slug==='crumpled-paper')await verifyCrumpledPaper(page,item,ROOT,OUT);
  if(item.slug==='notes-text-color')await verifyNotesTextColor(page,item,ROOT,OUT);
  if(item.slug==='ai-brand-cover-cards')await verifyAiBrandCovers(page);
  if(item.slug==='brand-poster-cards')await verifyBrandPosterCards(page,item,ROOT,OUT);
  if(item.slug==='elastic-panel-resize')await verifyElasticPanel(page);
  if(item.slug==='inline-text-morph')await verifyInlineTextMorph(page);
  if(item.slug==='folded-emoji-scroll')await verifyFoldedEmojiScroll(page);
  if(item.slug==='collection-layout-morph')await verifyCollectionLayoutMorph(page);
  if(item.slug==='galaxy-effort-slider')await verifyGalaxyEffortSlider(page,item,ROOT,OUT);
  if(item.slug==='blue-fluted-glass')await verifyBlueFlutedGlass(page,item,ROOT,OUT);
  if(item.slug==='bounding-box-resize')await verifyBoundingBoxResize(page,item,ROOT,OUT);
  if(item.slug==='dot-matrix-trio')await verifyDotMatrixTrio(page,item,ROOT,OUT);
  if(item.slug==='glass-tab-menu')await verifyGlassTabMenu(page,item,ROOT,OUT);
  if(item.slug==='staggered-radial-menu'||item.slug==='soft-action-wheel')await verifyStaggeredRadialMenu(page,item,ROOT,OUT);
  if(item.slug==='hammerhead-chart')await verifyHammerheadChart(page,item,ROOT,OUT);
  if(item.slug==='reasoning-effort-slider'||item.slug==='deep-agent-composer')await verifyDeepAgent(page,item,ROOT,OUT);
  if(item.slug==='sailing-toc'){
   const root=page.locator('.st-demo'),links=page.locator('.st-link'),scroller=page.locator('.st-scroll');
   await page.locator('.st-demo[data-ready=true]').waitFor();
   assert.equal(await links.count(),16);assert.equal(await root.getAttribute('data-active'),'3');
   if(item.framework==='react'){
    await page.evaluate(()=>{const style=document.createElement('style');style.textContent='.st-demo{--st-surface:#f4f4f4}';document.querySelector('#demo [data-motion-surface]').shadowRoot.append(style);});
    await page.locator('[data-motion-surface]').screenshot({path:path.join(ROOT,'public/assets/components/sailing-toc.png')});
   }
   await verifySailingBoat(page);
   const route=await page.locator('.st-route').getAttribute('d'),start=await scroller.evaluate(n=>n.scrollTop);
   await links.nth(10).click();assert.equal(await root.getAttribute('data-active'),'10');
   await page.waitForTimeout(150);
   assert.notEqual(await page.locator('.st-route').getAttribute('d'),route,'the dashed route follows the moving ship');
   assert.notEqual(await scroller.evaluate(n=>n.scrollTop),start,'click navigation moves the real article');
   await page.locator('.st-demo[data-moving=false]').waitFor();
   assert.equal(await links.nth(10).getAttribute('aria-current'),'location');
   assert(Math.abs(await page.locator('.st-section').nth(10).evaluate(n=>n.offsetTop-n.closest('.st-scroll').scrollTop)-92)<2);
   await links.first().click();await links.nth(12).click();await page.locator('.st-demo[data-moving=false]').waitFor();
   assert.equal(await root.getAttribute('data-active'),'12','quick selections replace the previous destination');
   await links.first().click();await page.mouse.move(1000,300);await page.mouse.wheel(0,320);
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.st-demo').dataset.navigating==='false');
   await links.first().focus();await links.first().press('End');await page.keyboard.press('Enter');
   await page.locator('.st-demo[data-moving=false]').waitFor();assert.equal(await root.getAttribute('data-active'),'15');
   await page.emulateMedia({reducedMotion:'reduce'});await links.nth(5).click();
   assert.equal(await root.getAttribute('data-active'),'5');assert.equal(await root.getAttribute('data-moving'),'false');
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>window.__update({reducedMotion:true}));await links.nth(2).click();
   assert.equal(await root.getAttribute('data-active'),'2');assert.equal(await root.getAttribute('data-navigating'),'false');
   await page.evaluate(()=>window.__update({reducedMotion:false}));
   await page.locator('.st-demo[data-moving=false]').waitFor();await page.waitForTimeout(150);
   await page.locator('#demo').evaluate(n=>n.style.transform='translateY(1500px)');
   await page.waitForTimeout(200);
   const hidden=await page.evaluate(()=>window.__motionFrames);await page.waitForTimeout(150);
   assert.equal(await page.evaluate(()=>window.__motionFrames),hidden,'hidden boat stops its animation loop');
   await page.locator('#demo').evaluate(n=>n.style.transform='');
   await page.waitForTimeout(150);assert(await page.evaluate(()=>window.__motionFrames)>hidden,'visible boat resumes animation');
   await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>window.__mount('reduced'));
   await page.locator('#reduced .st-demo[data-ready=true]').waitFor();
   assert.equal(await page.locator('#reduced .st-demo').getAttribute('data-active'),'3','initial reduced-motion mount still completes layout');
   await page.evaluate(()=>window.__unmount('reduced'));await page.emulateMedia({reducedMotion:'no-preference'});
  }else if(item.slug==='thinking-particles'){
   const root=page.locator('.thinking-demo'),canvas=page.locator('.tp-canvas'),visual=page.locator('.tp-visual');
   await page.waitForTimeout(1000);
   if(item.framework==='react'){
    await page.locator('[data-motion-surface]').screenshot({path:path.join(OUT,'thinking-particles-magnifier.png')});
    await page.evaluate(()=>{const style=document.createElement('style');style.textContent='.thinking-demo{background:#f4f4f4!important}';document.querySelector('#demo [data-motion-surface]').shadowRoot.append(style);});
    await page.locator('[data-motion-surface]').screenshot({path:path.join(ROOT,'public/assets/components/thinking-particles.png')});
   }
   await page.getByRole('button',{name:'Pause thinking',exact:true}).click();
   const paused=await canvas.evaluate(n=>n.toDataURL()),time=await page.locator('.tp-clock').innerText();
   await page.waitForTimeout(180);assert.equal(await canvas.evaluate(n=>n.toDataURL()),paused);assert.equal(await page.locator('.tp-clock').innerText(),time);
   await canvas.focus();await canvas.press('ArrowRight');assert.notEqual(await canvas.evaluate(n=>n.toDataURL()),paused,'keyboard rotates actual procedural geometry');
   await page.getByRole('button',{name:'Resume thinking',exact:true}).click();
   const seen=[];
   for(const shape of ['cube','bricks','robot','gift']){
    await page.waitForFunction(shape=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.tp-visual').dataset.shape===shape,shape,{timeout:14000});
    seen.push(shape);await page.waitForTimeout(800);
    if(item.framework==='react')await page.locator('[data-motion-surface]').screenshot({path:path.join(OUT,`thinking-particles-${shape}.png`)});
   }
   assert.equal(await page.locator('.tp-step:not([hidden])').count(),5);
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.thinking-demo').dataset.state==='complete',undefined,{timeout:15000});
   await page.locator('.tp-answer-actions:not([hidden])').waitFor();
   assert((await page.locator('.tp-answer-copy').innerText()).includes('controller board.'));
   await page.locator('.tp-copy-answer').click();assert((await page.evaluate(()=>navigator.clipboard.readText())).includes('SO-101 robot arm for Dev'));
   await page.getByRole('button',{name:'Helpful',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Helpful',exact:true}).getAttribute('aria-pressed'),'true');
   await page.getByRole('button',{name:'Not helpful',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Helpful',exact:true}).getAttribute('aria-pressed'),'false');
   await page.locator('.tp-summary').click();assert.equal(await page.locator('.tp-summary').getAttribute('aria-expanded'),'true');assert.equal(await page.locator('.tp-answer').getAttribute('hidden'),'');
   await page.locator('.tp-summary').click();
   if(item.framework==='react'){await page.waitForTimeout(650);await page.locator('[data-motion-surface]').screenshot({path:path.join(OUT,'thinking-particles-answer.png')});}
   await page.locator('.tp-rerun').click();assert.equal(await root.getAttribute('data-state'),'thinking');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.thinking-demo').dataset.state==='complete');
   assert((await page.locator('.tp-answer-copy').innerText()).includes('controller board.'));
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.evaluate(()=>window.__update({reducedMotion:true}));
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.thinking-demo').dataset.state==='complete');
   await page.evaluate(()=>window.__update({reducedMotion:false}));
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.thinking-demo').dataset.state==='thinking');
   assert.equal(seen.length,4);assert.equal(await visual.count(),1);
  }else if(item.slug==='gradient-cover-wall'){
   assert.equal(await page.locator('.cover').count(),6);
   assert.equal(await page.locator('svg.pattern').count(),5);
   assert.equal(await page.locator('.bloom').count(),24);
   assert.equal(await page.locator('img').count(),0);
   const card=page.locator('.cover').nth(1),box=await card.boundingBox();
   const noise=await card.locator('canvas').evaluate(n=>n.toDataURL());
   const drift=await card.locator('.bloom').first().evaluate(n=>getComputedStyle(n).transform);
   await page.mouse.move(box.x+box.width*.8,box.y+box.height*.2);
   await page.waitForFunction(()=>{const card=document.querySelector('[data-motion-surface]').shadowRoot.querySelectorAll('.cover')[1];return parseFloat(card.style.getPropertyValue('--spring-x'))>3&&parseFloat(card.style.getPropertyValue('--spring-y'))<-3;});
   const transforms=await card.evaluate(n=>({colour:new DOMMatrix(getComputedStyle(n.querySelector('.colour-field')).transform).m41,pattern:new DOMMatrix(getComputedStyle(n.querySelector('.pattern')).transform).m41}));
   assert(transforms.colour>0&&transforms.pattern<0,'pattern and colour parallax oppose each other');
   assert.equal(await card.locator('canvas').evaluate(n=>n.toDataURL()),noise,'noise stays fixed while colours move');
   assert.notEqual(await card.locator('.bloom').first().evaluate(n=>getComputedStyle(n).transform),drift,'CSS gradient drift actually changes');
   await page.mouse.move(box.x+box.width*.2,box.y+box.height*.8);
   await page.waitForFunction(()=>parseFloat(document.querySelector('[data-motion-surface]').shadowRoot.querySelectorAll('.cover')[1].style.getPropertyValue('--spring-x'))<-3);
   await page.mouse.move(5,5);
   await page.waitForFunction(()=>document.querySelector('[data-motion-surface]').shadowRoot.querySelectorAll('.cover')[1].dataset.motionState==='idle');
   await card.focus();await card.press('ArrowRight');
   await page.waitForFunction(()=>parseFloat(document.querySelector('[data-motion-surface]').shadowRoot.querySelectorAll('.cover')[1].style.getPropertyValue('--spring-x'))>2);
   await card.press('Escape');
   await page.waitForFunction(()=>document.querySelector('[data-motion-surface]').shadowRoot.querySelectorAll('.cover')[1].dataset.motionState==='idle');
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await card.locator('.bloom').first().evaluate(n=>getComputedStyle(n).animationName),'none');
   await page.mouse.move(box.x+box.width*.85,box.y+box.height*.25);
   assert.equal(await card.evaluate(n=>getComputedStyle(n.querySelector('.colour-field')).transform),'none');
   await page.emulateMedia({reducedMotion:'no-preference'});
  }else if(item.slug==='otp-verification'){
   await page.getByRole('button',{name:'Enter verification code',exact:true}).click();
   const input=page.locator('input.otp-native');await input.fill('213212');await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelector('.otp-stage').dataset.state==='error');
   await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelector('.otp-stage').dataset.state==='input');
   assert.equal(await input.inputValue(),'');await input.fill('123456');await page.getByRole('button',{name:'Verified. Start again',exact:true}).waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelector('.otp-stage').dataset.state==='success');
   await page.getByRole('button',{name:'Verified. Start again',exact:true}).click();
  }else if(item.slug==='share-invite'){
   const button=page.locator('.share-morph');const identity=await button.evaluate(n=>{n.dataset.identity='same';return n.dataset.identity;});
   await page.locator('.close-button').click();await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelector('.share-shell').offsetHeight===56);await button.click();assert.equal(await button.getAttribute('data-identity'),identity);
   await page.locator('.email-input').fill('person@example.com');await page.locator('.role-trigger').click();await page.getByRole('option',{name:'Viewer',exact:true}).click();await page.locator('.send-button').click();await page.locator('.share-transfer').waitFor();await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelectorAll('.person-row').length===4);assert.equal(await page.locator('.person-role').last().innerText(),'Viewer');await page.locator('.copy-button').click();await page.getByText('Copied',{exact:true}).waitFor();assert((await page.evaluate(()=>navigator.clipboard.readText())).endsWith('#q4-plan'));
  }else if(item.slug==='bouncy-access'){
   await page.locator('#toggle-btn').click();await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelector('#access-widget').offsetHeight===296);await page.locator('#toggle-btn').click();
  }else if(item.slug==='morphing-timer'){
   await page.locator('#btn-toggle').click();await page.locator('.card-h .ctrl-btn').last().click();assert.equal(await page.locator('#wheel-h .active').innerText(),'4');await page.locator('#btn-toggle').click();assert.equal(await page.locator('#v-h').innerText(),'4');
  }else if(item.slug==='ai-generating'){
   assert.equal(await page.locator('.dot').count(),400);const before=await page.locator('.dot').evaluateAll(ns=>ns.map(n=>n.getAttribute('style')).join('|'));await page.waitForTimeout(250);const after=await page.locator('.dot').evaluateAll(ns=>ns.map(n=>n.getAttribute('style')).join('|'));assert.notEqual(before,after,'dot animation actually changes');
  }else if(item.slug==='velocity-drag'){
   const card=page.locator('#event-1'),before=await card.getAttribute('style'),box=await card.boundingBox();await page.mouse.move(box.x+15,box.y+15);await page.mouse.down();await page.mouse.move(box.x+box.width+45,box.y+110,{steps:12});await page.mouse.up();await page.waitForTimeout(900);assert.notEqual(await card.getAttribute('style'),before,'calendar event moves');
  }else if(item.slug==='brand-line-cards'){
   assert.equal(await page.locator('svg.mark').count(),3);const card=page.locator('.card').first(),box=await card.boundingBox();await page.mouse.move(box.x+box.width*.3,box.y+box.height*.3);const before=await card.locator('canvas').evaluate(n=>n.toDataURL());await page.mouse.move(box.x+box.width*.7,box.y+box.height*.6);await page.waitForTimeout(150);assert.notEqual(await card.locator('canvas').evaluate(n=>n.toDataURL()),before);await card.locator('.source').click();await page.locator('dialog[open]').waitFor();await page.locator('dialog .close').click();
  }
  if(item.slug==='glass-folder'){
   const first=page.locator('.gf-root').first();
   await expectReady();
   await first.locator('.gf-key--add').hover();
   await first.evaluate(n=>{n.__addAudit={removed:0};n.__addObserver=new MutationObserver(changes=>{for(const change of changes)for(const removed of change.removedNodes)if(removed.matches?.('.gf-sheet-slot'))n.__addAudit.removed++;});n.__addObserver.observe(n.querySelector('.gf-files'),{childList:true});});
   await first.locator('.gf-key--add').click();
   assert.equal(await first.locator('.gf-meta').innerText(),'4 items');
   assert.equal(await first.evaluate(n=>n.__addAudit.removed),0,'one add retains all existing sheets in place');
   assert(await first.locator('.gf-glyph--plus').evaluate(n=>n.getAnimations().some(a=>a.animationName==='gf-turn')),'plus turns on every add');
   await first.evaluate(n=>{n.__addObserver.disconnect();n.querySelector('.gf-sheet-slot:last-child').dataset.retained='';n.__addAudit.removed=0;n.__addObserver=new MutationObserver(changes=>{for(const change of changes)for(const removed of change.removedNodes)if(removed.matches?.('[data-retained]'))n.__addAudit.removed++;});n.__addObserver.observe(n.querySelector('.gf-files'),{childList:true});});
   for(let i=0;i<3;i++)await first.locator('.gf-key--add').click();
   assert.equal(await first.locator('.gf-meta').innerText(),'7 items');
   assert.equal(await first.locator('.gf-sheet').count(),4,'only the newest four files are shown');
   assert.equal(await first.locator('.gf-sheet--drop').count(),1,'rapid adds animate only the latest new sheet');
   assert.equal(await first.evaluate(n=>n.__addAudit.removed),0,'retained sheet is never detached during rapid adds');
   assert.equal(await first.locator('[data-retained]').count(),1);
   await page.waitForFunction(()=>!document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.gf-sheet--drop'));
   await first.evaluate(n=>n.__addObserver.disconnect());
   await first.locator('.gf-hit').click();await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.gf-root').hasAttribute('data-open'));
   await first.locator('.gf-key--add').click();assert.equal(await first.locator('.gf-meta').innerText(),'8 items');assert.equal(await first.locator('.gf-sheet').count(),4);
   await first.locator('.gf-sheet').last().click({position:{x:35,y:15}});assert((await page.locator('.gf-feedback').first().innerText()).startsWith('Selected:'));
   await first.locator('.gf-hit').press('Escape');assert.equal(await first.locator('.gf-files').getAttribute('inert'),'');
   await first.locator('.gf-key--add').focus();await first.locator('.gf-key--add').press('Enter');assert.equal(await first.locator('.gf-meta').innerText(),'9 items');
   assert(await first.locator('.gf-key--add').evaluate(n=>n.getRootNode().activeElement===n),'adding preserves keyboard focus');
   await page.emulateMedia({reducedMotion:'reduce'});await first.locator('.gf-key--add').press('Space');assert.equal(await first.locator('.gf-meta').innerText(),'10 items');assert.equal(await first.locator('.gf-sheet--drop').count(),0,'reduced motion leaves no stale drop class');await page.emulateMedia({reducedMotion:'no-preference'});
   await page.locator('.gf-key--more').click();await page.getByRole('menuitem',{name:'Open folder',exact:true}).waitFor();await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');assert.equal(await page.locator('.gf-root').nth(1).locator('.gf-meta').innerText(),'4 items');
   async function expectReady(){await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.motion-body').dataset.motionReady==='true');}
  }else if(item.slug==='cosmic-panels'){
   const canvas=page.locator('.cosmos-canvas').nth(1),panel=page.locator('.cosmos-panel').first();
   const before=await canvas.evaluate(n=>n.toDataURL());await page.waitForTimeout(200);assert.notEqual(await canvas.evaluate(n=>n.toDataURL()),before,'halftone animation changes actual pixels');
   await panel.click();assert.equal(await panel.getAttribute('aria-pressed'),'true');const paused=await canvas.evaluate(n=>n.toDataURL());await page.waitForTimeout(200);assert.equal(await canvas.evaluate(n=>n.toDataURL()),paused,'pause stops drawing');
   await panel.press('Space');await page.waitForTimeout(120);assert.notEqual(await canvas.evaluate(n=>n.toDataURL()),paused,'keyboard resumes drawing');
  }
  if(process.env.MOTION_POSTERS&&['glass-folder','cosmic-panels'].includes(item.slug)&&item.framework==='react'){
   await page.evaluate(async()=>{await window.__unmount();window.__mount();});await page.locator('[data-motion-surface]').waitFor();
   if(item.slug==='glass-folder')await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.motion-body').dataset.motionReady==='true');
   await page.mouse.move(1,1);await page.setViewportSize({width:1200,height:900});
   await page.evaluate(()=>{window.__update({height:900});const root=document.querySelector('#demo [data-motion-surface]').shadowRoot;const style=document.createElement('style');style.textContent='.glass-folder-demo,.cosmos-demo{min-height:900px;background:#f4f4f4!important}';root.append(style);});
   if(item.slug==='glass-folder')await page.waitForTimeout(2000);
   await page.locator('[data-motion-surface]').screenshot({path:path.join(ROOT,'public/assets/components',item.slug+'.png')});
   await page.setViewportSize({width:1200,height:1000});
  }
  if(process.env.MOTION_EXTRAS&&item.slug==='share-invite'){
   await page.locator('.email-input').fill('invalid');await page.locator('.email-input').press('Enter');assert.equal(await page.locator('.invite-error').innerText(),'Enter a valid email address');
   await page.locator('.email-input').fill('');
   await page.locator('.email-input').evaluate(input=>{const data=new DataTransfer();data.setData('text','fresh@example.com, FRESH@example.com; person@example.com');input.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,clipboardData:data}));});
   assert.equal(await page.locator('.recipient-chips > .recipient-chip').count(),1,'paste deduplicates existing and repeated emails');
   await page.locator('.recipient-chips .chip-remove').click();assert.equal(await page.locator('.recipient-chips > .recipient-chip').count(),0);
   await page.evaluate(()=>window.__update({locale:'zh',reducedMotion:true}));await page.getByRole('button',{name:'关闭分享面板',exact:true}).waitFor();await page.getByRole('button',{name:'关闭分享面板',exact:true}).click();
   assert.equal(await page.locator('.share-shell').evaluate(n=>n.offsetHeight),56);await page.locator('.share-morph').click();
   await page.evaluate(()=>window.__update({locale:'en',reducedMotion:false}));
   await page.evaluate(()=>Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>Promise.reject(new Error('denied'))}));await page.locator('.copy-button').click();await page.getByText('Try again',{exact:true}).waitFor();
  }
  if(process.env.MOTION_EXTRAS&&item.slug==='otp-verification'){
   await page.evaluate(()=>window.__update({reducedMotion:true}));await page.getByRole('button',{name:'Enter verification code',exact:true}).click();
   await page.locator('.otp-native').fill('12');await page.locator('.otp-native').press('Backspace');assert.equal(await page.locator('.otp-native').inputValue(),'1');await page.locator('.otp-native').press('Escape');
   await page.getByRole('button',{name:'Enter verification code',exact:true}).click();
   await page.locator('.otp-native').evaluate(input=>{const data=new DataTransfer();data.setData('text','a1 b2c3/4d5e6');input.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,clipboardData:data}));});
   await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').shadowRoot.querySelector('.otp-stage').dataset.state==='success');
   await page.evaluate(()=>{window.__replayDone=false;window.__update({autoPlay:true,onReplayComplete:()=>window.__replayDone=true});});await page.waitForFunction(()=>window.__replayDone,{},{timeout:15000});
   await page.evaluate(()=>window.__update({autoPlay:false}));
  }
  await page.evaluate(()=>window.__update({height:620}));await page.waitForFunction(()=>document.querySelector('#demo').querySelector('[data-motion-surface]').style.getPropertyValue('--motion-height')==='620px');
  await page.evaluate(()=>window.__mount('second'));await page.locator('#second [data-motion-surface]').waitFor();assert.equal(await page.locator('[data-motion-surface]').count(),2);
  if(item.slug==='country-menu'){
   await expect(page.locator('#second [role=combobox]')).toHaveAccessibleName('Language');
   await expect(page.locator('#demo [role=combobox]')).toHaveAccessibleName('言語');
   await page.evaluate(()=>window.__update({reducedMotion:true},'second'));
   const picker=page.locator('#second [role=combobox]');
   await picker.press('Enter');await picker.press('ArrowDown');await picker.press('Enter');
   await expect(picker).toHaveAccessibleName('Sprache');
   await expect(page.locator('#second [data-land=de]')).toBeHidden();
  }
  if(item.slug==='github-cat'){
   await page.evaluate(()=>window.__update({label:'Source',reducedMotion:true},'second'));
   const second=page.locator('#second button');
   await expect(second).toHaveText('Source');await second.hover();
   await expect(second).not.toHaveAttribute('data-alive','');
   await expect(page.locator('#demo button')).toHaveText('GitHub');
   await page.locator('#demo button').hover();
  }
  if (item.slug.startsWith('garden-')) {
    const first = page.locator('#demo canvas'), slider = page.locator('#demo input[type=range]');
    const ink = () => first.evaluate(canvas => {
      const ctx = canvas.getContext('2d');
      return ctx.getImageData(0,0,canvas.width,canvas.height).data.some((v,i) => i%4 === 3 && v > 0);
    });
    await expect(first).toHaveAttribute('data-garden', item.slug.slice(7));
    await page.evaluate(() => {
      window.gardenChanges = [];
      window.__update({ percent:0, reducedMotion:true, onChange:p=>window.gardenChanges.push(p) });
      window.__update({ percent:55, stripOnly:true, reducedMotion:true },'second');
    });
    await expect.poll(ink).toBe(false);
    await expect(page.locator('#second textarea')).toBeHidden();
    await expect(page.locator('#second canvas')).toBeVisible();
    await slider.press('End');
    await expect.poll(ink).toBe(true);
    await expect(page.locator('#demo output')).toHaveText('100%');
    await page.evaluate(()=>window.__update({percent:100,reducedMotion:false}));
    await page.locator('#demo .compress').click();
    await expect(first).toHaveAttribute('data-phase','back');
    await expect(page.locator('#demo output')).toHaveText('33%');
    assert.deepEqual(await page.evaluate(()=>window.gardenChanges),[100,33]);
    await expect(page.locator('#second output')).toHaveText('55%');
    await page.locator('#demo .theme').click();
    await expect(page.locator('#demo .theme')).toHaveAttribute('aria-pressed','true');
  }
  if (item.slug.startsWith("type-")) {
    const first = page.locator('#demo .stage'), second = page.locator('#second .stage');
    const control = first.locator('.scrub');
    const time = () => first.evaluate(n => n.getRootNode().getAnimations()[0].currentTime);
    assert.equal(await time(),0,'mounting and resizing must not start playback');
    await page.evaluate(() => {
      window.completions = 0;
      window.__update({scrollDistance:1200,onComplete:()=>window.completions++});
      window.__update({reducedMotion:true},'second');
    });
    await expect(second).toHaveAttribute('data-state','finished');
    await expect.poll(()=>control.evaluate(el=>el.scrollHeight-el.clientHeight)).toBe(1200);
    const duration = await first.evaluate(n=>n.getRootNode().getAnimations()[0].effect.getTiming().duration);
    if (item.slug === "type-color-sweep") {
      const lines = first.locator(".sweep-line");
      await expect(lines).toHaveText(["Powered by", "designers in motion", "& experts in code"]);
      const positions = () => lines.evaluateAll(rows => rows.map(line =>
        Math.round(parseFloat(getComputedStyle(line).backgroundPositionX))));
      // Each gradient covers a complete line. Only one line can be in transition.
      expect(await positions()).toEqual([100, 100, 100]);
      for (const [frame, expected] of [
        [22.5, [50, 100, 100]], [43.5, [0, 50, 100]], [64.5, [0, 0, 50]],
        [76, [0, 0, 0]], [43.5, [0, 50, 100]], [0, [100, 100, 100]],
      ]) {
        await control.evaluate((el, p) => { el.scrollTop = p * (el.scrollHeight - el.clientHeight); }, frame / 78);
        await expect.poll(positions).toEqual(expected);
      }
    }
    await control.evaluate(el=>{el.scrollTop=600});
    await expect.poll(time).toBeCloseTo(duration*.5,2);
    await control.press('ArrowUp');
    await expect.poll(time).toBeCloseTo(duration*.45,2);
    await page.evaluate(()=>window.__update({paused:true,time:.7}));
    await expect(first).toHaveAttribute('data-state','paused');
    assert(Math.abs(await time()-700)<.01);
    await page.evaluate(()=>window.__update({paused:false}));
    await expect(first).toHaveAttribute('data-state','idle');
    await control.press('End');
    await expect(first).toHaveAttribute('data-state','finished');
    assert.equal(await page.evaluate(()=>window.completions),1);
    await control.press('Home');
    await expect.poll(time).toBe(0);
    await expect(second).toHaveAttribute('data-state','finished');
    await first.evaluate(n=>{
      window.entranceTracks=n.getRootNode().getAnimations();
      window.entranceVideo=null;
    });
  }
  if (item.slug.startsWith("entrance-")) {
    const first = page.locator('#demo .stage'), second = page.locator('#second .stage');
    const time = () => first.evaluate(n => n.getRootNode().getAnimations()[0].currentTime);
    await page.evaluate(() => {
      window.__update({ paused: true, time: .7 });
      window.__update({ reducedMotion: true }, 'second');
    });
    await expect(first).toHaveAttribute('data-state', 'paused');
    await expect(second).toHaveAttribute('data-state', 'finished');
    const held = await time();
    assert(Math.abs(held - 700) < 1, `seek holds a precise frame, got ${held} ms`);
    await first.locator('button').press('Enter');
    assert.equal(await time(), 0, 'keyboard rewinds a paused entrance');
    await page.evaluate(() => window.__update({ paused: false }));
    await expect.poll(time).toBeGreaterThan(60);
    await first.evaluate(n => {
      const duration = n.getRootNode().getAnimations()[0].effect.getTiming().duration;
      window.completions = 0;
      window.__update({ time: duration / 1000 - .12, onComplete: () => window.completions++ });
    });
    await expect(first).toHaveAttribute('data-state', 'finished');
    assert.equal(await page.evaluate(() => window.completions), 1);
    await first.locator('button').click();
    await expect(first).toHaveAttribute('data-state', 'playing');
    await expect(second).toHaveAttribute('data-state', 'finished');
    await first.evaluate(n => {
      window.entranceTracks = n.getRootNode().getAnimations();
      window.entranceVideo = n.querySelector('video');
    });
  }
  if (item.slug.startsWith('nav-')) {
    const toggle = page.locator('#demo .toggle');
    await page.evaluate(() => {
      window.menuEvents = [];
      window.__update({
        open: true, reducedMotion: true,
        onOpenChange: value => window.menuEvents.push(value),
        onNavigate: label => window.menuEvents.push(label),
      });
    });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#second .toggle')).toHaveAttribute('aria-expanded', 'false');
    const button = page.locator('#demo nav [data-action]').nth(1);
    const name = await button.getAttribute('data-action');
    await button.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    assert.deepEqual(await page.evaluate(() => window.menuEvents), [false, name]);
  }
  if (item.slug === 'status-picker') {
   await page.evaluate(() => window.__update({ status:'dnd', open:true }));
   await expect(page.locator('#demo #pickerShell')).toHaveAttribute('data-status','dnd');
   await expect(page.locator('#second #pickerShell')).toHaveAttribute('data-status','online');
   await expect(page.locator('#second #pickerShell')).toHaveAttribute('data-open','false');
  }
  if (item.slug === 'liquid-glass-navigation') {
   await page.evaluate(()=>window.__update({menu:'company',reducedMotion:true}));
   await expect(page.locator('#demo #glassNavigation')).toHaveAttribute('data-menu','company');
   await expect(page.locator('#second #glassNavigation')).toHaveAttribute('data-menu','product');
   await page.locator('#demo .nav-trigger[data-menu=company]').focus();
  }
  if (item.slug === 'window-shade-theme') {
   await page.evaluate(()=>window.__update({theme:'dark',reducedMotion:true}));
   await expect(page.locator('#demo #shadeTheme')).toHaveAttribute('data-theme','dark');
   await expect(page.locator('#second #shadeTheme')).toHaveAttribute('data-theme','light');
   assert.equal(await page.evaluate(()=>[...document.fonts].filter(f=>['ShadeThemeInter','ShadeThemeMono'].includes(f.family)).length),2);
   await page.locator('#demo #windowWrap').focus();
  }
  if (item.slug === 'optical-glass-cards') {
   await page.evaluate(()=>window.__update({open:['ai'],paused:true,time:1.25}));
   await expect(page.locator('#demo #opticalGallery')).toHaveAttribute('data-open','ai');
   await expect(page.locator('#second #opticalGallery')).toHaveAttribute('data-open','none');
   assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>['OpticalJakarta','OpticalMono'].includes(face.family)).length),2,'both instances share font leases');
   await page.locator('#demo [data-close]').first().focus();
  }
  if (item.slug === 'perforated-stamp-cards') {
   await page.evaluate(()=>window.__update({cards:[{headline:'First instance only'}],reducedMotion:true}));
   await expect(page.locator('#demo .headline').first()).toHaveText('First instance only');
   await expect(page.locator('#second .headline').first()).toHaveText('Your calm,\nPersonal co-pilot.');
   await expect(page.locator('#second #stampCards')).toHaveAttribute('data-holes','108');
   await page.locator('#demo .card-slot').first().focus();
  }
  if (item.slug === 'elemental-card-carousel') {
   await page.evaluate(()=>window.__update({active:3,reducedMotion:true,paused:true}));
   await expect(page.locator('#demo #stage')).toHaveAttribute('data-active','bloom');
   await expect(page.locator('#second #stage')).toHaveAttribute('data-active','ember');
   await expect(page.locator('#second #stage')).toHaveAttribute('data-theme','dark');
   await page.locator('#demo .card[data-id=bloom]').focus();
  }
  if (item.slug === 'image-dust-disintegration') {
   await page.evaluate(()=>window.__update({phase:'ready',liked:true,reducedMotion:true}));
   await expect(page.locator('#demo #btnLike')).toHaveAttribute('aria-pressed','true');
   await expect(page.locator('#second #btnLike')).toHaveAttribute('aria-pressed','false');
   const bounds=await page.locator('#demo #card').boundingBox();assert(Math.abs(bounds.width/bounds.height-900/1184)<.005);
   await page.locator('#demo #card').focus();
  }
  if (item.slug === 'glass-ripple-onboarding') {
   await page.evaluate(()=>window.__update({open:true,goal:'emergency',paused:true}));
   await expect(page.locator('#demo #glassRippleOnboarding')).toHaveAttribute('data-goal','emergency');
   await expect(page.locator('#second #glassRippleOnboarding')).toHaveAttribute('data-goal','spending');
   await expect(page.locator('#second #glassRippleOnboarding')).toHaveAttribute('data-open','false');
   const bounds=await page.locator('#demo #phoneCard').boundingBox();assert(Math.abs(bounds.width/bounds.height-219/460)<.005);
   await page.locator('#demo #closeSheetBtn').focus();
  }
  if (item.slug === 'liquid-call-cta') {
   await page.evaluate(()=>window.__update({label:'First only',reducedMotion:true}));
   await expect(page.locator('#demo #bookBtn')).toHaveAccessibleName('First only');
   await expect(page.locator('#second #bookBtn')).toHaveAccessibleName('Book a call');
   assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>face.family==='LiquidCallInter').length),await page.evaluate(()=>window.__liquidFonts),'instances share leased fonts');
   await page.locator('#demo #bookBtn').focus();
  }
  if (item.slug === 'hanging-art-gallery') {
   await page.evaluate(()=>window.__update({active:4,reducedMotion:true}));
   await expect(page.locator('#demo #gallery-scene')).toHaveAttribute('data-active','4');
   await expect(page.locator('#second #gallery-scene')).toHaveAttribute('data-active','2');
   await page.locator('#demo canvas').focus();
   assert.equal(await page.locator('#demo canvas').evaluate(n=>n.height),620*await page.evaluate(()=>Math.min(devicePixelRatio,2)));
  }
  if (item.slug === 'account-burn') {
   await page.evaluate(()=>window.__update({state:'signin',reducedMotion:true}));
   await expect(page.locator('#demo #stage')).toHaveAttribute('data-state','signin');
   await expect(page.locator('#second #stage')).toHaveAttribute('data-state','delete');
   assert.equal(await page.locator('#demo #burn-canvas').evaluate(n=>n.height),620*await page.evaluate(()=>Math.min(devicePixelRatio,2)));
  }
  if (item.slug === 'genie-menu') {
   await page.evaluate(() => window.__update({ open:true, reducedMotion:true }));
   await expect(page.locator('#demo #menuCard')).toHaveAttribute('data-state','open');
   await expect(page.locator('#second #menuCard')).toHaveAttribute('data-state','closed');
  }
  if(item.slug==='focus-switch'){
   assert.equal(await page.locator('#demo').getByRole('switch').getAttribute('aria-checked'),'true');
   assert.equal(await page.locator('#second').getByRole('switch').getAttribute('aria-checked'),'false','focus state starts independently per instance');
  }
  if(item.slug==='transfer-glow'){
   await page.evaluate(()=>window.__update({amount:'42.00',recipient:'Second recipient'},'second'));
   await page.waitForFunction(()=>document.querySelector('#second [data-motion-surface]').shadowRoot.querySelector('.tg-number').textContent==='42.00');
   assert.notEqual(await page.locator('#demo .tg-number').textContent(),'42.00','dialog instances keep independent data');
   await page.locator('#second .tg-send').click();
  }
  if(item.slug==='shader-flood'){
   await page.locator('#second .sf-scene[data-ready=true]').waitFor();
   await page.evaluate(()=>{window.__floodContexts.push(document.querySelector('#second [data-motion-surface]').shadowRoot.querySelector('canvas').getContext('webgl'));window.__update({items:[{title:'First only',description:'Independent',icon:'globe'}]});});
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelectorAll('.sf-card').length===1);
   assert.equal(await page.locator('#second .sf-card').count(),6,'liquid grids keep independent items');
  }
  if(item.slug==='ascii-sharks'){
   await page.locator('#second .ao-scene[data-ready=true]').waitFor();
   assert.equal(await page.locator('#second .ao-scene').getAttribute('data-sharks'),'4');assert.equal(await page.locator('#demo .ao-scene').getAttribute('data-sharks'),'1');
   await page.locator('#second .ao-input').fill('Second ocean');assert.equal(await page.locator('#demo .ao-input').inputValue(),'Keep this draft');
  }
  if(item.slug==='ink-spread-carousel'){
   await page.locator('#second .ib-scene[data-ready=true]').waitFor();
   await page.evaluate(()=>window.__update({reducedMotion:true,index:3},'second'));
   assert.equal(await page.locator('#second .ib-scene').getAttribute('data-index'),'3');
   assert.equal(await page.locator('#demo .ib-scene').getAttribute('data-index'),'0','carousel instances keep independent photos');
   await page.evaluate(()=>{const root=document.querySelector('#demo [data-motion-surface]').shadowRoot;window.__inkGLContexts.push(document.querySelector('#second [data-motion-surface]').shadowRoot.querySelector('canvas').getContext('webgl'));window.__update({reducedMotion:false});root.querySelector('.ib-nav--next').click();});
  }
  if(item.slug==='dot-matrix-trio'){
   await page.locator('#second .dm-poster').first().click();
   assert.equal(await page.locator('#second .dm-scene').getAttribute('data-paused'),'true');
   assert.equal(await page.locator('#demo .dm-scene').getAttribute('data-paused'),'false','dot matrix instances keep independent playback states');
  }
  if(item.slug==='crumpled-paper'){
   await page.locator('#second .cp-canvas').evaluate(n=>window.__crumpleGL.push(n.getContext('webgl')));
   await page.locator('#second .cp-hit').first().focus();assert.equal(await page.locator('#second .cp-hit').first().getAttribute('aria-expanded'),'true');assert.equal(await page.locator('#demo .cp-hit').first().getAttribute('aria-expanded'),'false','instances keep independent open states');
  }
  if(item.slug==='glass-tab-menu'){
   await page.locator('#second .gt-tab').first().click();
   assert.equal(await page.locator('#second .glass-tab-demo').getAttribute('data-selection'),'0');
   assert.equal(await page.locator('#demo .glass-tab-demo').getAttribute('data-selection'),'2','instances retain independent tab selections');
  }
  if(item.slug==='staggered-radial-menu'||item.slug==='soft-action-wheel'){
   await page.locator('#second .rm-toggle').click();await page.locator('#second .radial-menu-demo[data-open=true]').waitFor();
   assert.equal(await page.locator('#demo .radial-menu-demo').getAttribute('data-open'),'false','instances retain independent open states');
  }
  if(item.slug==='elastic-panel-resize'){
   await page.locator('#second .er-handle').focus();await page.locator('#second .er-handle').press('Home');
   assert.equal(await page.locator('#second .er-handle').getAttribute('aria-valuenow'),'72.4');
   assert.equal(await page.locator('#demo .er-handle').getAttribute('aria-valuenow'),'61.4','instances resize independently');
  }
  if(item.slug==='inline-text-morph'){
   await page.locator('#second .itm-token[data-group=agent]').click();
   assert.equal(await page.locator('#second .itm-token[data-group=agent]').getAttribute('data-value'),'Claude');
   assert.equal(await page.locator('#demo .itm-token[data-group=agent]').getAttribute('data-value'),'ChatGPT','instances keep independent phrase selections');
   await page.waitForTimeout(70);
  }
  if(item.slug==='galaxy-effort-slider'){
   await page.locator('#second .ge-control').press('End');
   assert.equal(await page.locator('#second .ge-control').getAttribute('aria-valuetext'),'Galaxy');
   assert.equal(await page.locator('#demo .ge-control').getAttribute('aria-valuetext'),'Low','effort values are instance-local');
  }
  if(item.slug==='collection-layout-morph'){
   await page.locator('#second .clm-tab[data-view=pack]').click();
   assert.equal(await page.locator('#second .clm-scene').getAttribute('data-view'),'pack');
   assert.equal(await page.locator('#demo .clm-scene').getAttribute('data-view'),'list','collection views are instance-local');
   const ids=await page.locator('.clm-art [id]').evaluateAll(nodes=>nodes.map(node=>node.id));assert.equal(ids.length,new Set(ids).size,'SVG paint IDs are unique across instances');
   await page.evaluate(()=>window.__collectionDetached=[...document.querySelectorAll('[data-motion-surface]')].flatMap(host=>[...host.shadowRoot.querySelectorAll('.clm-tile')]));
  }
  if(item.slug==='spider-music-player'){
   const ids=await page.locator('.sm-spider [id]').evaluateAll(nodes=>nodes.map(node=>node.id));assert.equal(ids.length,new Set(ids).size,'spider gradient IDs stay unique across instances');
   await page.evaluate(()=>window.__update({reducedMotion:true,track:1,playing:false},'second'));
   await page.locator('#second .sm-scene[data-track="1"]').waitFor();
   assert.equal(await page.locator('#second .sm-scene').getAttribute('data-track'),'1');
   assert.equal(await page.locator('#demo .sm-scene').getAttribute('data-track'),'0','music instances have independent queues and selections');
   assert.equal(await page.locator('#second .sm-row').count(),8);
   assert.equal(await page.locator('#demo .sm-row').count(),9,'added songs are instance-local');
   await page.evaluate(()=>{window.__update({reducedMotion:false,track:3});window.__smDetached=[...document.querySelectorAll('[data-motion-surface]')].flatMap(host=>[...host.shadowRoot.querySelectorAll('.sm-art,.sm-spider')]);});
   await page.locator('#demo .sm-scene:not([data-phase=idle])').waitFor();
  }
  if(item.slug==='fluid-tooltip'){
   await page.locator('#second .ft-trigger[data-item=settings]').click();await page.locator('#second .ft-scene[data-active=settings]').waitFor();
   assert.equal(await page.locator('#demo .ft-scene').getAttribute('data-active'),'today','tooltip instances keep independent selections');
   const ids=await page.locator('.ft-tooltip').evaluateAll(nodes=>nodes.map(n=>n.id));assert.equal(ids.length,new Set(ids).size);
   await page.locator('#demo .ft-trigger[data-item=profile]').hover();await page.locator('#demo .ft-tooltip[aria-hidden=false]').waitFor();
   await page.locator('#demo .ft-trigger[data-item=today]').hover();
   await page.evaluate(()=>window.__ftDetached=[...document.querySelectorAll('[data-motion-surface]')].flatMap(host=>[...host.shadowRoot.querySelectorAll('.ft-tooltip,.ft-label-track,.ft-trigger')]));
  }
  if(item.slug==='stacked-metadata'){
   await page.evaluate(()=>window.__update({expanded:1},'second'));
   await page.locator('#second .sm-scene[data-active="1"]').waitFor();
   assert.equal(await page.locator('#demo .sm-scene').getAttribute('data-active'),'-1','metadata expansion is instance-local');
   await page.evaluate(()=>{window.__update({expanded:2});window.__stackedAnimations=[...document.querySelectorAll('[data-motion-surface]')].flatMap(n=>n.shadowRoot.getAnimations());});
  }
  if(item.slug==='multi-cursor-builder'){
   await page.locator('#second .mc-scene[data-ready=true]').waitFor();
   assert.equal(await page.evaluate(()=>[...document.fonts].filter(f=>f.family.startsWith('LeiBoxBuilder')).length),6,'two instances share six leased fonts');
   await page.evaluate(()=>{window.__update({playing:false},'second');window.__update({playing:true});window.__builderDetached=[...document.querySelectorAll('[data-motion-surface]')].map(n=>n.shadowRoot.querySelector('canvas'));});
   await page.waitForTimeout(100);const frozen=await page.locator('#second .mc-scene').getAttribute('data-frame');await page.waitForTimeout(120);assert.equal(await page.locator('#second .mc-scene').getAttribute('data-frame'),frozen,'pause is instance-local');
  }
  if(item.slug==='aurora-christmas-tree'){
   const samples=await page.evaluate(()=>window.__auroraSamples);
   assert(samples.length>0,'the real Aurora scene was rendered');
   assert(samples.every(time=>time>=0),'older RAF timestamps must not rewind Aurora into a black opening');
  }
  if(item.slug==='model-ring-lookbook'){
   await page.evaluate(()=>window.__update({brand:'Second only',active:3,autoplay:false,reducedMotion:true},'second'));
   await expect(page.locator('#demo .ml-logo')).toHaveText('LEIBOX');
   await expect(page.locator('#second .ml-logo')).toHaveText('Second only');
   await expect(page.locator('#demo .ml-title')).toHaveText('Own look <safe>');
   await expect(page.locator('#second .ml-title')).toHaveText('Signal Lost');
   await page.evaluate(()=>{
    window.__update({reducedMotion:false},'second');
    const root=document.querySelector('#second [data-motion-surface]').shadowRoot;
    root.querySelector('.ml-shop').click();
    window.__lookbookAnimations=root.getAnimations();
   });
  }
  await page.evaluate(()=>window.__unmount('second'));await page.evaluate(()=>window.__unmount());assert.equal(await page.locator('[data-motion-surface]').count(),0);
  if (/^(entrance|type)-/.test(item.slug)) {
    assert(await page.evaluate(() => window.entranceTracks.every(a => a.playState === 'idle')
      && (!window.entranceVideo || (window.entranceVideo.paused && !window.entranceVideo.hasAttribute('src')))),
      'unmount cancels every timeline and releases video');
  }
  if(item.slug==='model-ring-lookbook')assert(await page.evaluate(()=>window.__lookbookAnimations.every(a=>a.playState!=='running'&&a.playState!=='paused')),'unmount cancels interrupted lookbook animations');
  if(item.slug==='multi-cursor-builder'){
   assert.equal(await page.evaluate(()=>[...document.fonts].filter(f=>f.family.startsWith('LeiBoxBuilder')).length),0,'last unmount releases its font faces');
   assert(await page.evaluate(()=>window.__builderDetached.every(c=>c.width===0&&c.height===0)),'unmount releases canvas backing stores');
  }
  if(item.slug==='stacked-metadata')assert(await page.evaluate(()=>window.__stackedAnimations.every(a=>a.playState!=='running')),'unmount cancels in-flight pill transitions');
  if(item.slug==='spider-music-player'){
   const frozen=await page.evaluate(()=>window.__smDetached.map(node=>node.getAttribute('style')));await page.waitForTimeout(150);
   assert.deepEqual(await page.evaluate(()=>window.__smDetached.map(node=>node.getAttribute('style'))),frozen,'unmount immediately freezes covers and spider during a transfer');
  }
  if(item.slug==='fluid-tooltip'){
   const frozen=await page.evaluate(()=>window.__ftDetached.map(n=>n.getAttribute('style')));await page.waitForTimeout(150);
   assert.deepEqual(await page.evaluate(()=>window.__ftDetached.map(n=>n.getAttribute('style'))),frozen,'unmount immediately freezes the moving tooltip and button states');
  }
  if(item.slug==='collection-layout-morph'){
   const frozen=await page.evaluate(()=>window.__collectionDetached.map(node=>node.getAttribute('style')));await page.waitForTimeout(150);
   assert.deepEqual(await page.evaluate(()=>window.__collectionDetached.map(node=>node.getAttribute('style'))),frozen,'unmount immediately freezes interrupted image transitions');
  }
  if(item.slug==='inline-text-morph')assert.equal(await page.evaluate(()=>window.__inlineAnimations.filter(animation=>animation.playState==='running'||animation.playState==='paused').length),0,'unmount cancels detached glyph animations too');
  if(item.slug==='gradient-ring-cards')assert(await page.evaluate(()=>window.__grContexts.every(gl=>gl.isContextLost())),'gradient carousel releases its WebGL context');
  if(item.slug==='matcha-powder-reveal')assert(await page.evaluate(()=>window.__mpContexts.every(gl=>gl.isContextLost())),'powder scene releases its WebGL context');
  if(item.slug==='crumpled-paper')assert(await page.evaluate(()=>window.__crumpleGL.every(gl=>gl.isContextLost())),'unmount explicitly releases the WebGL context');
  if(item.slug==='blue-fluted-glass')assert(await page.evaluate(()=>window.__bfgContexts.every(gl=>gl.isContextLost())),'unmount releases the blue fluid WebGL contexts');
  if(item.slug==='shader-flood')assert(await page.evaluate(()=>window.__floodContexts.every(gl=>gl.isContextLost())),'unmount releases both liquid grid contexts');
  if(item.slug==='album-cover-tunnel')assert(await page.evaluate(()=>window.__albumContexts.every(gl=>gl.isContextLost())),'unmount releases album tunnel GPU contexts');
  if(item.slug==='deadwax-vinyl-shelf'){
   assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>face.family==='DeadwaxArchivo'||face.family==='DeadwaxMono').length),0,'last record shelf releases font faces');
   await page.waitForTimeout(2400);
  }
  if(item.slug==='ink-spread-carousel')assert(await page.evaluate(()=>window.__inkGLContexts.every(gl=>gl.isContextLost())),'unmount releases all carousel WebGL contexts');
  await page.waitForTimeout(['ai-brand-cover-cards','gradient-ring-cards','share-invite','otp-verification','reasoning-effort-slider','deep-agent-composer','notes-text-color','brand-poster-cards','collection-layout-morph','spider-music-player','fluid-tooltip'].includes(item.slug)?2400:250);const before=await page.evaluate(()=>window.__motionFrames);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.__motionFrames),before,'animation callbacks stop after unmount');
  if(item.slug==='elastic-panel-resize'){
   await page.evaluate(()=>{document.getElementById('demo').style.display='none';window.__mount();});
   await page.evaluate(()=>{document.getElementById('demo').style.display='block';});
   await page.locator('#demo .er-handle').waitFor();
   await page.waitForFunction(()=>document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.er-scene').dataset.position==='0.38650');
   assert.equal(await page.locator('#demo .er-handle').getAttribute('aria-valuenow'),'61.4','remount restores initial width');
   await page.evaluate(()=>window.__unmount());assert.equal(await page.locator('[data-motion-surface]').count(),0);
  }
  if(item.slug==='dot-matrix-trio'){
   await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>window.__mount());
   await page.locator('#demo .dm-scene').waitFor();
   assert.equal(await page.locator('#demo .dm-scene').getAttribute('data-time'),'0.000','remount starts with the initial phase');
   assert.equal(await page.locator('#demo .dm-scene').getAttribute('data-paused'),'false');
   await page.evaluate(()=>window.__unmount());assert.equal(await page.locator('[data-motion-surface]').count(),0);
  }
  if(item.slug==='ascii-sharks'){
   await page.evaluate(()=>window.__mount());await page.locator('#demo .ao-scene[data-ready=true]').waitFor();
   assert.equal(await page.locator('#demo .ao-scene').getAttribute('data-sharks'),'4');assert.equal(await page.locator('#demo .ao-input').inputValue(),'','remount starts with a fresh local draft');
   await page.evaluate(()=>window.__unmount());assert.equal(await page.locator('[data-motion-surface]').count(),0);
  }
  if(['liquid-glass-navigation','window-shade-theme'].includes(item.slug)){assert(await page.evaluate(()=>window.__glassContexts.every(gl=>gl.isContextLost())));assert.equal(await page.evaluate(()=>[...document.fonts].filter(f=>['GlassNavigationInter','ShadeThemeInter','ShadeThemeMono'].includes(f.family)).length),0);}
  if(item.slug==='optical-glass-cards'){assert(await page.evaluate(()=>window.__opticalContexts.every(gl=>gl.isContextLost())),'all optical shader contexts are released');assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>['OpticalJakarta','OpticalMono'].includes(face.family)).length),0);}
  if(item.slug==='perforated-stamp-cards')assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>face.family==='StampInter').length),0,'the last card instance releases the embedded font');
  if(item.slug==='elemental-card-carousel'){assert(await page.evaluate(()=>window.__elementContexts.every(gl=>gl.isContextLost())),'all carousel FBOs, VAOs and contexts are released');assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>face.family==='ElementalInter').length),0);}
  if(item.slug==='image-dust-disintegration')assert(await page.evaluate(()=>window.__dustContexts.every(gl=>gl.isContextLost())),'all dust-card GPU resources are released');
  if(item.slug==='glass-ripple-onboarding')assert(await page.evaluate(()=>window.__rippleContexts.every(gl=>gl.isContextLost())),'all ripple textures and contexts are released');
  if(item.slug==='liquid-call-cta'){assert(await page.evaluate(()=>window.__liquidContexts.every(gl=>gl.isContextLost())),'liquid CTA GPU contexts are released');assert.equal(await page.evaluate(()=>[...document.fonts].filter(face=>face.family==='LiquidCallInter').length),0,'the last unmount releases the embedded font');}
  if(item.slug==='hanging-art-gallery')assert(await page.evaluate(()=>window.__galleryContexts.every(gl=>gl.isContextLost())),'gallery GPU contexts are released on unmount');
  if(item.slug==='account-burn')assert(await page.evaluate(()=>window.__burnContexts.every(gl=>gl.isContextLost())),'all owned WebGL contexts are released');
  assert.deepEqual(errors,[]);
  reports.push({slug:item.slug,framework:item.framework,compiled:true,native:true,interaction:true,update:true,multiInstance:true,unmount:true,pageErrors:errors});
  console.log(`PASS ${item.slug} ${item.framework}: interaction, update, multi-instance, cleanup`);
  await context.close();
 }
 await fs.writeFile(path.join(OUT,filters.length?'partial-results.json':'results.json'),JSON.stringify({components:new Set(selected.map(x=>x.slug)).size,packages:reports.length,checks:reports},null,2));
}catch(error){if(activePage&&!activePage.isClosed()){await activePage.screenshot({path:path.join(OUT,'failure.png')});await fs.writeFile(path.join(OUT,'failure.json'),JSON.stringify({item:activeItem,error:String(error),state:await activePage.locator('[data-motion-surface]').evaluateAll(nodes=>nodes.map(n=>({html:n.shadowRoot.innerHTML.slice(-1400),rect:n.getBoundingClientRect().toJSON()})))},null,2));if(activeItem?.slug==='spider-music-player')await fs.writeFile(path.join(OUT,'spider-failure-motion.json'),JSON.stringify(await activePage.evaluate(()=>window.__smMotion??[])));}throw error;}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
console.log(`Verified ${reports.length} real framework packages.`);
