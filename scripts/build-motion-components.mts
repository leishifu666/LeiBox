import { buildNavigationSource, navigationTypes } from "./build-navigation-source.mjs";
import { buildGardenSource, gardenTypes } from "./build-garden-source.mjs";
import { buildEntranceSource, entranceTypes, entranceMarkSpec } from "./build-entrance-source.mjs";
import { navigationSlugs } from "../src/data/navigation-ideas.ts";
import { buildGlassBadgeUpgradeSource, glassBadgeUpgradeTypes } from "./build-glass-badge-upgrade-source.mjs";
import { buildWindowShadeThemeSource } from "./build-window-shade-theme-source.mjs";
import { buildBeliefCardDeckSource, beliefCardDeckTypes } from "./build-belief-card-deck-source.mjs";
import { buildLiquidGlassNavigationSource } from "./build-liquid-glass-navigation-source.mjs";
import fs from "node:fs/promises";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Share, X, Mail, ChevronsUpDown, Link, Send, LoaderCircle, Check, LockKeyhole } from "lucide-react";
import { INTERACTION_COMPONENTS } from "../src/data/interaction-components.ts";
import { isLiquidGlass } from "../src/data/liquid-glass.ts";
import { buildLiquidGlass } from "./build-liquid-glass.mjs";
import { LIBRARIES_DEV, libraryDemoApi } from "../src/data/libraries-dev.ts";
import { THINKING_ORB_API, THINKING_ORB_ENTRY } from "../src/data/thinking-orb.ts";
import { UPLOAD_TILE_API, UPLOAD_TILE_ENTRY } from "../src/data/upload-tile.ts";
import { METABALL_MENU_API, METABALL_MENU_ENTRY } from "../src/data/metaball-menu.ts";
import { SHARE_INVITE_PROMPT } from "../src/data/share-invite.ts";
import { OTP_PROMPT } from "../src/data/otp-verification.ts";
import { MOTION_FRAMEWORKS, type MotionPackage } from "../src/lib/motion-packages.ts";
import { buildDeepAgentSources } from "./build-deep-agent-source.mjs";
import { buildElasticPanelSource } from "./build-elastic-panel-source.mjs";
import { buildInlineTextMorphSource } from "./build-inline-text-morph-source.mjs";
import { buildRadialMenuSources } from "./build-staggered-radial-menu-source.mjs";
import { buildGalaxyEffortSliderSource } from "./build-galaxy-effort-slider-source.mjs";
import { buildNotesTextColorSource } from "./build-notes-text-color-source.mjs";
import { buildDotMatrixTrioSource } from "./build-dot-matrix-trio-source.mjs";
import { buildSelectionFlowerSource } from "./build-selection-flower-source.mjs";
import { buildBrandPosterCardsSource } from "./build-brand-poster-cards-source.mjs";
import { buildCollectionLayoutMorphSource } from "./build-collection-layout-morph-source.mjs";
import { buildSpiderMusicPlayerSource } from "./build-spider-music-player-source.mjs";
import { buildFluidTooltipSource } from "./build-fluid-tooltip-source.mjs";
import { buildFoldedEmojiScrollSource } from "./build-folded-emoji-scroll-source.mjs";
import { buildMatchaPowderRevealSource } from "./build-matcha-powder-reveal-source.mjs";
import { buildGradientRingCardsSource } from "./build-gradient-ring-cards-source.mjs";
import { buildInkSpreadCarouselSource } from "./build-ink-spread-carousel-source.mjs";
import { buildAsciiSharksSource } from "./build-ascii-sharks-source.mjs";
import { buildInteractionPreviews } from "./build-interaction-previews.mts";
import { buildParticleTextureTrioSource } from "./build-particle-texture-trio-source.mjs";
import { buildShaderFloodSource } from "./build-shader-flood-source.mjs";
import { buildDistortionWavesSource } from "./build-distortion-waves-source.mjs";
import { buildFocusSwitchSource } from "./build-focus-switch-source.mjs";
import { buildBlisterDropdownSource } from "./build-blister-dropdown-source.mjs";
import { buildPixelToggleSource } from "./build-pixel-toggle-source.mjs";
import { buildImageAccordionSource } from "./build-image-accordion-source.mjs";
import { buildImageCompareSource } from "./build-image-compare-source.mjs";
import { buildCardSwapSource } from "./build-card-swap-source.mjs";
import { buildStackedMetadataSource } from "./build-stacked-metadata-source.mjs";
import { buildTransferGlowSource } from "./build-transfer-glow-source.mjs";
import { buildMultiCursorBuilderSource } from "./build-multi-cursor-builder-source.mjs";
import { buildAlbumCoverTunnelSource } from "./build-album-cover-tunnel-source.mjs";
import { buildLibrariesDevSources } from "./build-libraries-dev-sources.mjs";
import { buildThinkingOrbSource } from "./build-thinking-orb-source.mjs";
import { buildUploadTileSource, uploadTrayReactSource, uploadTrayTypes } from "./build-upload-tile-source.mjs";
import { menuCatApi } from "../src/data/menu-cat.ts";
import { buildMenuCatSource } from "./build-menu-cat-sources.mjs";
import { buildMetaballMenuSource } from "./build-metaball-menu-source.mjs";
import { buildRetroComputerCordSource } from "./build-retro-computer-cord-source.mjs";
import { buildKnollMorphMenuSource } from "./build-knoll-morph-menu-source.mjs";
import { buildStatusPickerSource } from "./build-status-picker-source.mjs";
import { buildOpticalGlassCardsSource } from "./build-optical-glass-cards-source.mjs";
import { buildPerforatedStampCardsSource } from "./build-perforated-stamp-cards-source.mjs";
import { buildElementalCardCarouselSource } from "./build-elemental-card-carousel-source.mjs";
import { buildImageDustDisintegrationSource } from "./build-image-dust-disintegration-source.mjs";
import { buildGlassRippleOnboardingSource } from "./build-glass-ripple-onboarding-source.mjs";
import { buildLiquidCallCtaSource } from "./build-liquid-call-cta-source.mjs";
import { buildHangingArtGallerySource } from "./build-hanging-art-gallery-source.mjs";
import { buildAccountBurnSource } from "./build-account-burn-source.mjs";
import { buildGenieMenuSource } from "./build-genie-menu-source.mjs";
import { buildAuroraChristmasTreeSource } from "./build-aurora-christmas-tree-source.mjs";
import { buildDeadwaxVinylShelfSource, deadwaxTypes } from "./build-deadwax-vinyl-shelf-source.mjs";
import { buildModelRingLookbookSource, modelRingLookbookTypes } from "./build-model-ring-lookbook-source.mjs";
import { buildDotStatusSource, dotStatusTypes } from "./build-dot-status-source.mjs";

const aiBrandCoverEngine = await (await import("./build-ai-brand-cover-cards-source.mjs")).buildAiBrandCoverCardsSource();
const ROOT=process.cwd();
await buildInteractionPreviews(INTERACTION_COMPONENTS);
const OUT=path.join(ROOT,"public/motion-frameworks");
const PREVIEWS=path.join(ROOT,"src/lib/motion-core/site-previews");
const SITE_PREVIEWS=new Set(["glass-folder"]);
const read=(file:string)=>fs.readFile(path.join(ROOT,file),"utf8");
const icons=Object.fromEntries(Object.entries({share:Share,x:X,mail:Mail,chevrons:ChevronsUpDown,link:Link,send:Send,loader:LoaderCircle,check:Check,lock:LockKeyhole}).map(([key,icon])=>[key,renderToStaticMarkup(createElement(icon,{"aria-hidden":true,className:key==="mail"?"mail-icon":key==="chevrons"?"role-chevrons":key==="loader"?"otp-spinner":""}))]));
const names:Record<string,string>={"github-cat":"GitHubCat","share-invite":"ShareInvite","otp-verification":"OtpVerification","brand-line-cards":"BrandLineCards","bouncy-access":"BouncyAccessRequest","velocity-drag":"VelocityFocusDrag","morphing-timer":"FissionTimeCapsule","ai-generating":"AiImageGeneration"};
const dependencies:Record<string,string[]>={react:["react","react-dom"],vue:["vue"],svelte:["svelte"],solid:["solid-js"],preact:["preact"],vanilla:[]};
const runtime=await read("src/lib/motion-core/motion-runtime.ts");
const iconLicense=await read("node_modules/lucide-react/LICENSE");
const deepAgentEngines = await buildDeepAgentSources();
await buildElasticPanelSource();
const inlineTextMorphEngine = await buildInlineTextMorphSource();
await buildRadialMenuSources();
await buildGalaxyEffortSliderSource();
const notesTextColorEngine = await buildNotesTextColorSource();
await buildDotMatrixTrioSource();
const selectionFlowerEngine = await buildSelectionFlowerSource();
const brandPosterCardsEngine = await buildBrandPosterCardsSource();
const collectionLayoutMorphEngine = await buildCollectionLayoutMorphSource();
const spiderMusicPlayerEngine = await buildSpiderMusicPlayerSource();
const fluidTooltipEngine = await buildFluidTooltipSource();
const foldedEmojiScrollEngine = await buildFoldedEmojiScrollSource();
const matchaPowderRevealEngine = await buildMatchaPowderRevealSource();
const gradientRingCardsEngine = await buildGradientRingCardsSource();
const inkSpreadCarouselEngine = await buildInkSpreadCarouselSource();
const asciiSharksEngine = await buildAsciiSharksSource();
const particleTextureTrioEngine = await buildParticleTextureTrioSource();
const shaderFloodEngine = await buildShaderFloodSource();
const transferGlowEngine = await buildTransferGlowSource();
const distortionWavesEngine = await buildDistortionWavesSource();
const thinkingOrbEngine = await buildThinkingOrbSource(THINKING_ORB_ENTRY);
const uploadTileEngine = await buildUploadTileSource(UPLOAD_TILE_ENTRY);
const metaballMenu = await buildMetaballMenuSource(METABALL_MENU_ENTRY);
const blisterDropdownEngine = await buildBlisterDropdownSource();
const pixelToggleEngine = await buildPixelToggleSource();
const imageAccordionEngine = await buildImageAccordionSource();
const imageCompareEngine = await buildImageCompareSource();
const cardSwapEngine = await buildCardSwapSource();
const stackedMetadataEngine = await buildStackedMetadataSource();
const albumCoverTunnelEngine = await buildAlbumCoverTunnelSource();
const multiCursorBuilderEngine = await buildMultiCursorBuilderSource();
await fs.mkdir(OUT,{recursive:true});
await fs.mkdir(PREVIEWS,{recursive:true});

function wrapper(name:string,slug:string,framework:string){
 if(slug==="upload-tile" && framework==="react") return uploadTrayReactSource;
 const imports=`import { mount${name}, type ${name}Options } from "./${name}Engine.js";\nimport type { MotionController } from "./motion-runtime";`;
 if(framework==="react"||framework==="preact"){
  const preact=framework==="preact";
  return `${preact?'/** @jsxImportSource preact */':'"use client";'}\nimport { useEffect, useRef } from "${preact?'preact/hooks':'react'}";\n${imports}\n\nexport function ${name}({ options, className }: { options?: ${name}Options; className?: string }) {\n  const host = useRef<HTMLDivElement>(null);\n  const controller = useRef<MotionController | null>(null);\n  useEffect(() => {\n    const instance = mount${name}(host.current!, options);\n    controller.current = instance;\n    return () => { instance.destroy(); controller.current = null; };\n    // Options are updated below without remounting the state machine.\n    // eslint-disable-next-line react-hooks/exhaustive-deps\n  }, []);\n  useEffect(() => { controller.current?.update(options ?? {}); }, [options]);\n  return <div ref={host} className={className} data-motion-component="${slug}" />;\n}\n`;
 }
 if(framework==="vue")return `<script setup lang="ts">\nimport { ref, onMounted, onBeforeUnmount, watch } from "vue";\n${imports}\nconst props = defineProps<{ options?: ${name}Options }>();\nconst host = ref<HTMLDivElement | null>(null);\nlet controller: MotionController | undefined;\nonMounted(() => { controller = mount${name}(host.value!, props.options); });\nwatch(() => props.options, value => controller?.update(value ?? {}), { deep: true });\nonBeforeUnmount(() => controller?.destroy());\n</script>\n\n<template><div ref="host" data-motion-component="${slug}" /></template>\n`;
 if(framework==="svelte")return `<script lang="ts">\nimport { onMount } from "svelte";\n${imports}\nexport let options: ${name}Options = {};\nlet host: HTMLDivElement;\nlet controller: MotionController | undefined;\nonMount(() => {\n  const instance = mount${name}(host, options);\n  controller = instance;\n  return () => { instance.destroy(); controller = undefined; };\n});\n$: controller?.update(options);\n</script>\n\n<div bind:this={host} data-motion-component="${slug}"></div>\n`;
 if(framework==="solid")return `/** @jsxImportSource solid-js */\nimport { onMount, onCleanup, createEffect } from "solid-js";\n${imports}\n\nexport function ${name}(props: { options?: ${name}Options; class?: string }) {\n  let host!: HTMLDivElement;\n  let controller: MotionController | undefined;\n  onMount(() => { controller = mount${name}(host, props.options); });\n  createEffect(() => { const options = props.options; controller?.update(options ?? {}); });\n  onCleanup(() => controller?.destroy());\n  return <div ref={host} class={props.class} data-motion-component="${slug}" />;\n}\n`;
 const controller = menuCatApi[slug] || slug === "liquid-glass-navigation" || slug === "optical-glass-cards" || slug === "perforated-stamp-cards" || slug === "elemental-card-carousel" || slug === "image-dust-disintegration" || slug === "glass-ripple-onboarding" || slug === "liquid-call-cta" || slug === "hanging-art-gallery" || slug === "account-burn" || slug === "genie-menu" || slug === "status-picker" || Object.hasOwn(LIBRARIES_DEV, slug) || slug === "distortion-waves" || slug === "focus-switch" || slug === "blister-dropdown" || slug === "pixel-toggle" || slug === "image-accordion" || slug === "image-compare" || slug === "card-swap" || slug === "multi-cursor-builder" || slug === "stacked-metadata" || slug === "transfer-glow" || slug === "shader-flood" || slug === "ascii-sharks" || slug === "ink-spread-carousel" || slug === "particle-texture-trio" || slug === "matcha-powder-reveal" || slug === "ai-brand-cover-cards" || slug === "gradient-ring-cards" || slug === "reasoning-effort-slider" || slug === "deep-agent-composer" || slug === "brand-poster-cards" || slug === "collection-layout-morph" || slug === "spider-music-player" || slug === "fluid-tooltip" || slug === "folded-emoji-scroll" ? `ReturnType<typeof mount${name}>` : "MotionController";
 return `${imports}\n\n/** Mount into any DOM node. Call update() for options and destroy() on removal. */\nexport function mount(target: HTMLElement, options: ${name}Options = {}): ${controller} {\n  return mount${name}(target, options);\n}\nexport type { ${name}Options };\n`;
}
function usage(name:string,fileName:string,framework:string){
 const file=`./${fileName.replace(/\.tsx?$/,"")}`;
 if(name==="UploadTray" && framework==="react")return `import { UploadTray, type UploadTrayProps } from "${file}";

export function ChatAttachments({ files, upload, onAdd, onRemove }: UploadTrayProps) {
  return (
    <UploadTray files={files} upload={upload} maxSize={25 * 1024 * 1024}
      onAdd={onAdd} onRemove={onRemove} />
  );
}`;
 if(name==="ThinkingOrb" && framework==="react")return `import { ThinkingOrb } from "${file}";

export default function AgentIndicator() {
  return <ThinkingOrb options={{ state: "thinking", size: 96, interactive: true }} />;
}`;
 if(framework==="vue")return `<script setup lang="ts">\nimport ${name} from "./${name}.vue";\n</script>\n<template><${name} /></template>`;
 if(framework==="svelte")return `<script lang="ts">\nimport ${name} from "./${name}.svelte";\n</script>\n<${name} />`;
 if(framework==="vanilla")return `import { mount } from "${file}";\nconst target = document.querySelector<HTMLElement>("#demo")!;\nconst component = mount(target);\n// When your page or route unmounts:\n// component.destroy();`;
 return `import { ${name} } from "${file}";\n\nexport default function App() {\n  return <${name} />;\n}`;
}
function language(file:string){return file.endsWith(".vue")?"vue":file.endsWith(".svelte")?"svelte":file.endsWith(".tsx")?"tsx":file.endsWith(".ts")?"ts":"js";}
const matrix=[];
const librariesDev = await buildLibrariesDevSources(LIBRARIES_DEV);
for(const entry of INTERACTION_COMPONENTS){
 if(isLiquidGlass(entry.slug)) continue;
 const name=entry.slug==="upload-tile"?"UploadTray":names[entry.slug]??entry.slug.split("-").map(s=>s[0].toUpperCase()+s.slice(1)).join("");
 const deepAgent = entry.slug === "reasoning-effort-slider" || entry.slug === "deep-agent-composer";
 const native=entry.slug==="share-invite"||entry.slug==="otp-verification";
 const library = librariesDev[entry.slug];
 const scene = menuCatApi[entry.slug] ? await buildMenuCatSource(entry, name) : entry.slug === "metaball-menu" ? metaballMenu : library;
 let engine:string;
 const navigation = navigationSlugs.includes(entry.slug);
 const entrance = entry.slug.startsWith("entrance-") || entry.slug.startsWith("type-");
 const garden = entry.slug.startsWith("garden-");
 if(garden){
  engine=await buildGardenSource(entry,name);
 }else if(entrance){
  engine=await buildEntranceSource(entry, name);
 }else if(navigation){
  engine=await buildNavigationSource(entry, name);
 }else if(entry.slug === "glass-badge-upgrade"){
  engine=await buildGlassBadgeUpgradeSource();
 }else if(entry.slug === "belief-card-deck"){
  engine=await buildBeliefCardDeckSource();
 }else if(scene){
  engine=scene.engine;
 }else if(entry.slug === "deadwax-vinyl-shelf"){
  engine=await buildDeadwaxVinylShelfSource();
 }else if(entry.slug === "dot-status"){
  engine=await buildDotStatusSource(entry);
 }else if(entry.slug === "model-ring-lookbook"){
  engine=await buildModelRingLookbookSource();
 }else if(entry.slug === "aurora-christmas-tree"){
  engine=await buildAuroraChristmasTreeSource(entry);
 }else if(entry.slug === "thinking-orb"){
  engine=thinkingOrbEngine;
 }else if(entry.slug === "upload-tile"){
  engine=uploadTileEngine;
 }else if(entry.slug === "distortion-waves"){
  engine=distortionWavesEngine;
 }else if(entry.slug === "focus-switch"){
  engine=await buildFocusSwitchSource(entry.canvasWidth!,entry.canvasHeight!);
 }else if(entry.slug === "retro-computer-cord"){
  engine=await buildRetroComputerCordSource(entry);
 }else if(entry.slug === "knoll-morph-menu"){
  engine=await buildKnollMorphMenuSource(entry);
 }else if(entry.slug === "status-picker"){
  engine=await buildStatusPickerSource(entry);
 }else if(entry.slug === "liquid-glass-navigation"){
  engine=await buildLiquidGlassNavigationSource(entry);
 }else if(entry.slug === "window-shade-theme"){
  engine=await buildWindowShadeThemeSource(entry);
 }else if(entry.slug === "optical-glass-cards"){
  engine=await buildOpticalGlassCardsSource(entry);
 }else if(entry.slug === "perforated-stamp-cards"){
  engine=await buildPerforatedStampCardsSource(entry);
 }else if(entry.slug === "elemental-card-carousel"){
  engine=await buildElementalCardCarouselSource(entry);
 }else if(entry.slug === "image-dust-disintegration"){
  engine=await buildImageDustDisintegrationSource(entry);
 }else if(entry.slug === "glass-ripple-onboarding"){
  engine=await buildGlassRippleOnboardingSource(entry);
 }else if(entry.slug === "liquid-call-cta"){
  engine=await buildLiquidCallCtaSource(entry);
 }else if(entry.slug === "hanging-art-gallery"){
  engine=await buildHangingArtGallerySource(entry);
 }else if(entry.slug === "account-burn"){
  engine=await buildAccountBurnSource(entry);
 }else if(entry.slug === "genie-menu"){
  engine=await buildGenieMenuSource(entry);
 }else if(entry.slug === "blister-dropdown"){
  engine=blisterDropdownEngine;
 }else if(entry.slug === "pixel-toggle"){
  engine=pixelToggleEngine;
 }else if(entry.slug === "image-accordion"){
  engine=imageAccordionEngine;
 }else if(entry.slug === "image-compare"){
  engine=imageCompareEngine;
 }else if(entry.slug === "card-swap"){
  engine=cardSwapEngine;
 }else if(entry.slug === "multi-cursor-builder"){
  engine=multiCursorBuilderEngine;
 }else if(entry.slug === "album-cover-tunnel"){
  engine=albumCoverTunnelEngine;
 }else if(entry.slug === "stacked-metadata"){
  engine=stackedMetadataEngine;
 }else if(entry.slug === "transfer-glow"){
  engine=transferGlowEngine;
 }else if(entry.slug === "shader-flood"){
  engine=shaderFloodEngine;
 }else if(entry.slug === "particle-texture-trio"){
  engine=particleTextureTrioEngine;
 }else if(entry.slug === "matcha-powder-reveal"){
  engine=matchaPowderRevealEngine;
 }else if(entry.slug === "ascii-sharks"){
  engine=asciiSharksEngine;
 }else if(entry.slug === "ink-spread-carousel"){
  engine=inkSpreadCarouselEngine;
 }else if(entry.slug === "ai-brand-cover-cards"){
  engine=aiBrandCoverEngine;
 }else if(entry.slug === "folded-emoji-scroll"){
  engine=foldedEmojiScrollEngine;
 }else if(entry.slug === "gradient-ring-cards"){
  engine=gradientRingCardsEngine;
 }else if(entry.slug === "fluid-tooltip"){
  engine=fluidTooltipEngine;
 }else if(entry.slug === "spider-music-player"){
  engine=spiderMusicPlayerEngine;
 }else if(entry.slug === "collection-layout-morph"){
  engine=collectionLayoutMorphEngine;
 }else if(entry.slug === "brand-poster-cards"){
  engine=brandPosterCardsEngine;
 }else if(entry.slug === "selection-flower"){
  engine=selectionFlowerEngine;
 }else if(entry.slug === "inline-text-morph"){
  engine=inlineTextMorphEngine;
 }else if(entry.slug === "notes-text-color"){
  engine=notesTextColorEngine;
 }else if(deepAgent){
  engine=deepAgentEngines[entry.slug];
 }else if(native){
  const source=await read(`src/lib/motion-core/${entry.slug}.mjs`);
  const motionPath=entry.slug==="share-invite"?"ShareInvite/share-motion.ts":"OtpVerification/otp-motion.ts";
  let motion=await read(`src/lib/${motionPath}`);
  motion=motion.replace(/export /g,"").replace(/ as const/g,"").replace(/: readonly \[number, string\]\[\]/g,"");
  if(entry.slug==="share-invite")motion=motion.replace(/stiffness: number, damping: number, duration: number/g,"stiffness, damping, duration").replace(/progress: number/g,"progress");
  if(entry.slug==="otp-verification")motion=motion.replace("const OTP_MOTION", "const M"); else motion=motion.replace("const SHARE_MOTION","const M");
  const css=await read(`src/lib/${name}/${entry.slug}.css`);
  const translations=entry.slug==="share-invite"?(await read("src/lib/ShareInvite/ShareInvite.tsx")).match(/const COPY: Record<string, string> = ([\s\S]+);\s*$/)?.[1]:"{}";
  engine=`/* Lucide icon license:\n${iconLicense.replace(/\*\//g,"* /")}\n*/\n`+source.replace(/import \{[^\n]+\} from '\.\.\/[^']+';\n/,motion+"\n")+`\nconst CSS = ${JSON.stringify(css)};\nconst ICONS = ${JSON.stringify(icons)};\nconst TRANSLATIONS = ${translations??"{}"};\nexport function mount${name}(target, options = {}) { return create${name}(target, options, CSS, ICONS, TRANSLATIONS); }\n`;
 }else{
  if(!entry.sourceFile)throw new Error(`${entry.slug}: missing implementation`);
  const html=await read(`public/motion/${entry.slug}.html`);
  let css=[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m=>m[1]).join("\n");
  if(entry.slug==="bouncy-access") { const font=await read("src/lib/ShareInvite/share-invite.css"); const inline=css.replace(/@import\s+url\((?:[^()"']|"[^"]*"|'[^']*')*\)\s*;/g,""); if(inline.includes("@import"))throw new Error("Unparsed font import"); css=font.slice(0,font.indexOf(".leibox-share {")).replaceAll("ShareInviteInter","Inter")+inline; }
  const actions:string[]=[];
  const markup=html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/\sonclick="([^"]+)"/g,(_,code)=>{actions.push(code);return ` data-motion-action="${actions.length-1}"`;});
  if(!markup)throw new Error(`${entry.slug}: no body`);
  const script=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join("\n")
    .replace(/([\w.]+)\.getBoundingClientRect\(\)/g,"scope.rect($1)")
    .replace(/\b(e|event)\.clientX/g,"scope.point($1).x").replace(/\b(e|event)\.clientY/g,"scope.point($1).y");
  engine=`// Native DOM port of the preserved reference HTML. No iframe or runtime eval.\nimport { createSurface } from "./motion-runtime";\nexport function mount${name}(target, options = {}) {\nconst scope = createSurface(target, ${JSON.stringify({markup,css,width:entry.canvasWidth,height:entry.canvasHeight,responsive:entry.responsive??["brand-line-cards","gradient-cover-wall"].includes(entry.slug)})}, options);\nconst { document, window, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, setInterval, clearInterval, ResizeObserver, IntersectionObserver, matchMedia } = scope;\n${script}\n${actions.map((code,i)=>`scope.on(scope.root.querySelector('[data-motion-action="${i}"]'), 'click', event => { ${code}; });`).join("\n")}\nscope.ready();\nreturn scope.controller;\n}\n`;
 }
 // The guided homepage demo uses the exact downloadable DOM engine in the
 // current document, avoiding one isolated browser process per iframe preview.
 if(SITE_PREVIEWS.has(entry.slug)){
  const local=engine.replaceAll('from "./motion-runtime"','from "../motion-runtime"').replaceAll('from "./motion-runtime.ts"','from "../motion-runtime"');
  await fs.writeFile(path.join(PREVIEWS,`${entry.slug}.generated.js`),'// Generated by scripts/build-motion-components.mts; shared with the downloadable framework packages.\n'+local);
  await fs.writeFile(path.join(PREVIEWS,`${entry.slug}.generated.d.ts`),`import type { MotionOptions, MotionController } from "../motion-runtime";\nexport function mount${name}(target: HTMLElement, options?: MotionOptions): MotionController;\n`);
 }
 const packages:MotionPackage[]=[];
 for(const framework of MOTION_FRAMEWORKS){
  const extension=framework.id==="vue"?".vue":framework.id==="svelte"?".svelte":framework.id==="solid"?".solid.tsx":framework.id==="preact"?".preact.tsx":framework.id==="vanilla"?".ts":".tsx";
  const fileName=name+extension;
  const extra=deepAgent?' & { value?: "simple" | "medium" | "deep"; onValueChange?: (value: "simple" | "medium" | "deep") => void; disabled?: boolean; models?: string[]; selectedModel?: string; onModelChange?: (model: string) => void; busy?: boolean; stopping?: boolean; onStop?: () => void; onPermissionChange?: (permission: string) => void; onSubmit?: (message: { text: string; model: string; thinking: "simple" | "medium" | "deep"; attachments: { id: string; name: string; kind: string; status: string; dataUrl?: string; extractedText?: string }[]; skills: unknown[]; mentions: unknown[]; permission: string }) => void }':entry.slug==="otp-verification"?" & { autoPlay?: boolean; onReplayComplete?: () => void }":entry.slug==="share-invite"?' & { locale?: "en" | "zh" }':"";
  const libraryOptions = entry.slug === "metaball-menu" ? METABALL_MENU_API.filter(({ key }) => key !== "reducedMotion") : entry.slug === "upload-tile" ? UPLOAD_TILE_API : entry.slug === "thinking-orb" ? THINKING_ORB_API : menuCatApi[entry.slug] ?? (library && [...libraryDemoApi, ...LIBRARIES_DEV[entry.slug].api]);
  const optionsExtra=entry.slug === "liquid-glass-navigation" ? ' & { menu?: "product" | "resources" | "company" | null; paused?: boolean; onMenuChange?: (menu: "product" | "resources" | "company" | null) => void; onAction?: (menu: "product" | "resources" | "company", label: string) => void }' : entry.slug === "window-shade-theme" ? ' & { theme?: "light" | "dark"; progress?: number; paused?: boolean; onThemeChange?: (theme: "light" | "dark") => void }' : entry.slug === "optical-glass-cards" ? ' & { open?: ("ai" | "optical")[]; paused?: boolean; time?: number; onOpenChange?: (open: ("ai" | "optical")[]) => void }' : entry.slug === "perforated-stamp-cards" ? ' & { cards?: { headline?: string; body?: string; imageSrc?: string; imageAlt?: string }[]; paused?: boolean }' : entry.slug === "elemental-card-carousel" ? ' & { active?: number; paused?: boolean; theme?: "dark" | "light"; onActiveChange?: (index: number) => void }' : entry.slug === "image-dust-disintegration" ? ' & { phase?: "loading" | "ready" | "gone"; liked?: boolean; paused?: boolean; onPhaseChange?: (phase: "loading" | "revealing" | "ready" | "dusting" | "gone") => void; onLikeChange?: (liked: boolean) => void; onDownload?: (src: string) => void }' : entry.slug === "glass-ripple-onboarding" ? ' & { open?: boolean; goal?: "spending" | "emergency" | "milestone"; paused?: boolean; onOpenChange?: (open: boolean) => void; onGoalChange?: (goal: "spending" | "emergency" | "milestone") => void; onContinue?: (goal: "spending" | "emergency" | "milestone") => void }' : entry.slug === "liquid-call-cta" ? ' & { label?: string; disabled?: boolean; onAction?: (action: "book" | "highlights" | "profile") => void }' : entry.slug === "hanging-art-gallery" ? ' & { active?: number; idleMotion?: boolean; onActiveChange?: (index: number) => void }' : entry.slug === "account-burn" ? ' & { state?: "delete" | "signin"; holdDuration?: number; onStateChange?: (state: "delete" | "signin") => void }' : entry.slug === "genie-menu" ? ' & { open?: boolean; speed?: 1 | 0.3; onAction?: (action: string) => void }' : entry.slug === "status-picker" ? ' & { status?: "online" | "focus" | "dnd"; open?: boolean; onStatusChange?: (status: "online" | "focus" | "dnd") => void }' : libraryOptions ? ` & { ${libraryOptions.map(({ key, type }) => `${key}?: ${type}`).join("; ")} }` : entry.slug==="distortion-waves"?' & { type?: "vertical" | "center" | "horizontal"; palette?: "colorful" | "green" | "ocean" | "sunset" | "mono" | (string & {}); revealed?: boolean; scrub?: number | null; showControls?: boolean; onRevealedChange?: (revealed: boolean) => void; onFinish?: (revealed: boolean) => void }':entry.slug==="focus-switch"?' & { checked?: boolean; renderer?: "webgl2" | "canvas2d"; onCheckedChange?: (checked: boolean) => void }':entry.slug==="blister-dropdown"?' & { value?: "all" | "open" | "closed"; expanded?: boolean; autoClose?: boolean; sound?: boolean; counts?: Partial<Record<"all" | "open" | "closed", number>>; onValueChange?: (value: "all" | "open" | "closed") => void }':entry.slug==="pixel-toggle"?' & { checked?: boolean; sound?: boolean; onCheckedChange?: (checked: boolean) => void }':entry.slug==="image-accordion"?' & { open?: number; reach?: number; bounce?: number; gap?: number; images?: { name: string; src: string }[] }':entry.slug==="image-compare"?' & { labels?: boolean; corner?: number; beforeSrc?: string; afterSrc?: string }':entry.slug==="card-swap"?' & { auto?: boolean; every?: number; cards?: { title: string; src: string }[] }':entry.slug==="multi-cursor-builder"?' & { playing?: boolean; speed?: number; skipIntro?: boolean; showToolbar?: boolean; onPhaseChange?: (phase: "intro" | "burst" | "board" | "build") => void; onReplay?: () => void }':entry.slug==="album-cover-tunnel"?' & { images?: (string | { src: string; alt?: string })[]; paused?: boolean; autoTravel?: boolean; theme?: "dark" | "light"; active?: number; onSelect?: (index: number) => void }':entry.slug==="stacked-metadata"?' & { heading?: string; items?: { title: string; priority: string; date: string; assignee: string; team?: boolean }[]; theme?: "light" | "dark"; expanded?: number; onExpandChange?: (index: number) => void }':entry.slug==="transfer-glow"?' & { open?: boolean; amount?: string; account?: string; recipient?: string; receivedAmount?: string; duration?: number; onComplete?: () => void; onOpenChange?: (open: boolean) => void }':entry.slug==="shader-flood"?' & { items?: { title: string; description: string; icon?: "rocket" | "zap" | "palette" | "globe" | "aperture" | "clapperboard" | "layers"; colors?: [string, string, string] }[]; seed?: number; speed?: number; theme?: "light" | "dark"; background?: string }':entry.slug==="ascii-sharks"?' & { theme?: "light" | "dark"; paused?: boolean; speed?: number; seed?: number; fishCount?: number; sharks?: { kind: "classic" | "hammerhead" | "zebra" | "tiger" | "greathammer" | "mako" | "thresher" | "nurse"; size: number }[]; showComposer?: boolean; onSubmit?: (message: { text: string; attachments: File[] }) => void; onVoiceInput?: () => void }':entry.slug==="ink-spread-carousel"?' & { index?: number; duration?: number; roughness?: number; images?: (string | { src: string; alt?: string })[]; onIndexChange?: (index: number) => void }':entry.slug==="particle-texture-trio"?' & { speed?: number; paused?: boolean; background?: "#000" | "#f4f4f4" }':entry.slug==="matcha-powder-reveal"?' & { progress?: number; playing?: boolean; autoTear?: boolean; loop?: boolean; speed?: number; onProgress?: (progress: number) => void }':entry.slug==="folded-emoji-scroll"?' & { query?: string; value?: string; foldSize?: number; onSelect?: (emoji: string) => void }':entry.slug==="gradient-ring-cards"?' & { active?: number; autoRotate?: boolean; speed?: number; distortion?: number; onSelect?: (id: string) => void }':entry.slug==="fluid-tooltip"?' & { active?: "today" | "tasks" | "calendar" | "focus" | "settings" | "profile"; onSelect?: (id: string) => void; profileLabel?: string; logoSrc?: string }':entry.slug==="spider-music-player"?' & { track?: number; playing?: boolean; onTrackChange?: (index: number) => void }':entry.slug==="brand-poster-cards"?' & { images?: (string | { src: string; alt?: string; position?: string; title?: string; subtitle?: string })[]; description?: string; logoSrc?: string; symbolSrc?: string }':entry.slug==="ai-brand-cover-cards"?' & { images?: (string | { src: string; alt?: string; position?: string })[]; description?: string; logoSrc?: string; symbolSrc?: string }':entry.slug==="collection-layout-morph"?' & { view?: "list" | "card" | "pack" }':extra;
  const files=[
   {id:fileName,label:fileName,fileName,source:wrapper(name,entry.slug,framework.id)},
   {id:`${name}Engine.js`,label:`${name}Engine.js`,fileName:`${name}Engine.js`,source:engine},
   {id:"motion-runtime.ts",label:"motion-runtime.ts",fileName:"motion-runtime.ts",source:runtime},
   {id:`${name}Engine.d.ts`,label:`${name}Engine.d.ts`,fileName:`${name}Engine.d.ts`,source:`import type { MotionOptions, MotionController } from "./motion-runtime";\nexport type ${name}Options = MotionOptions${optionsExtra};\nexport function mount${name}(target: HTMLElement, options?: ${name}Options): ${scene||entry.slug==="liquid-glass-navigation"||entry.slug==="optical-glass-cards"||entry.slug==="perforated-stamp-cards"||entry.slug==="elemental-card-carousel"||entry.slug==="image-dust-disintegration"||entry.slug==="glass-ripple-onboarding"||entry.slug==="liquid-call-cta"||entry.slug==="hanging-art-gallery"||entry.slug==="account-burn"||entry.slug==="genie-menu"||entry.slug==="status-picker"||entry.slug==="distortion-waves"||entry.slug==="focus-switch"||entry.slug==="blister-dropdown"||entry.slug==="pixel-toggle"||entry.slug==="image-accordion"||entry.slug==="image-compare"||entry.slug==="card-swap"||entry.slug==="multi-cursor-builder"||entry.slug==="album-cover-tunnel"||entry.slug==="stacked-metadata"||entry.slug==="transfer-glow"||entry.slug==="shader-flood"||entry.slug==="ascii-sharks"||entry.slug==="ink-spread-carousel"||entry.slug==="particle-texture-trio"||entry.slug==="matcha-powder-reveal"||entry.slug==="folded-emoji-scroll"||entry.slug==="gradient-ring-cards"||deepAgent||(entry.slug==="brand-poster-cards"||entry.slug==="ai-brand-cover-cards")||entry.slug==="collection-layout-morph"||(entry.slug==="spider-music-player"||entry.slug==="fluid-tooltip")?`Omit<MotionController, "update"> & { update(options: ${name}Options): void }`:"MotionController"};\n`},
  ];
  if (navigation || entrance || garden) {
    files[3].source = garden ? gardenTypes(name) : entrance ? entranceTypes(name, entry.slug.startsWith("type-")) : navigationTypes(name);
    if (framework.id === "vanilla") files[0].source = files[0].source.replace("): MotionController {", "): ReturnType<typeof mount" + name + "> {");
  }
  if (entry.slug === "glass-badge-upgrade") {
    files[3].source = glassBadgeUpgradeTypes;
    if (framework.id === "vanilla") files[0].source = files[0].source.replace("): MotionController {", "): ReturnType<typeof mountGlassBadgeUpgrade> {");
  }
  if (entry.slug === "belief-card-deck") {
    files[3].source = beliefCardDeckTypes;
    if (framework.id === "vanilla") files[0].source = files[0].source.replace("): MotionController {", "): ReturnType<typeof mountBeliefCardDeck> {");
  }
  if (entry.slug === "upload-tile") files[3].source += uploadTrayTypes;
  if (entry.slug === "deadwax-vinyl-shelf") {
    files[3].source = deadwaxTypes;
    if (framework.id === "vanilla") files[0].source = files[0].source.replace('): MotionController {', '): ReturnType<typeof mountDeadwaxVinylShelf> {');
  }
  if (entry.slug === "model-ring-lookbook") {
    files[3].source = modelRingLookbookTypes;
    if (framework.id === "vanilla") files[0].source = files[0].source.replace("): MotionController {", "): ReturnType<typeof mountModelRingLookbook> {");
  }
  if (entry.slug === "dot-status") {
    files[3].source = dotStatusTypes;
    if (framework.id === "vanilla") files[0].source = files[0].source.replace("): MotionController {", "): ReturnType<typeof mountDotStatus> {");
  }
  if (entry.slug === "aurora-christmas-tree") files[3].source = files[3].source
    .replace(' = MotionOptions;', ' = MotionOptions & { paused?: boolean; quality?: "std" | "ultra"; code?: boolean; time?: number };')
    .replace('): MotionController;', '): Omit<MotionController, "update"> & { update(options: AuroraChristmasTreeOptions): void };');
  const deps=[...new Set([...dependencies[framework.id],...(scene?.dependencies ?? []),...((entry.slug==="hanging-art-gallery"||entry.slug==="glass-badge-upgrade")?["hanging-gallery-three@npm:three@0.128.0"]:(entry.slug==="album-cover-tunnel"||entry.slug==="matcha-powder-reveal")?["three@0.185.1"]:entry.slug==="gradient-ring-cards"?["three@0.185.1","gsap@3.12.7"]:deepAgent?["react","react-dom","gsap@3.12.7","deep-agent-base-ui@npm:@base-ui/react@1.8.0","deep-agent-lucide@npm:lucide-react@1.43.0","@fortawesome/fontawesome-svg-core@6.7.2","@fortawesome/free-solid-svg-icons@6.7.2","@fortawesome/react-fontawesome@0.2.6","@radix-ui/react-slider@1.4.7","react-circular-progressbar@2.2.0","clsx","tailwind-merge"]:native||entry.slug==="notes-text-color"||(entry.slug==="brand-poster-cards"||entry.slug==="ai-brand-cover-cards")||entry.slug==="collection-layout-morph"||(entry.slug==="spider-music-player"||entry.slug==="fluid-tooltip")?["gsap@3.12.7"]:[])])];
  if (entry.slug === "aurora-christmas-tree") deps.push("three@0.185.1");
  if (entry.slug === "deadwax-vinyl-shelf") {
    for (const dependency of ["react","react-dom","gsap@3.12.7","lucide-react"]) if (!deps.includes(dependency)) deps.push(dependency);
  }
  const install=deps.length?`npm install ${deps.join(" ")}`:"No runtime dependencies. Use TypeScript or a bundler to compile the entry file.";
  const example=usage(name,fileName,framework.id);
  const originalPrompt=entry.slug==="share-invite"?SHARE_INVITE_PROMPT:entry.slug==="otp-verification"?OTP_PROMPT:entry.prompt!;
  let prompt=`${originalPrompt}\n\n独立实现与六框架交付\n- 仅凭本文从零生成可运行的实现。尺寸、颜色、文案、图形和运动算法均以上述文字为准；所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。\n- 当前交付重点为 ${framework.label}，组件名称 ${name}。从零创建四个文件：${fileName}、${name}Engine.js、motion-runtime.ts、${name}Engine.d.ts；分别实现框架入口、完整交互核心、实例生命周期和类型声明。文件名是需要生成的产物，不假定接收者已经拥有任何文件。\n- 同时提供 React、Vue、Svelte、Solid、Preact、Vanilla 原生生命周期入口，共享框架无关核心。DOM 仅在挂载后访问，支持同页多实例；更新时保持状态，销毁时清理动画、计时器、观察器及监听器。不要用 iframe 代替组件实现。\n- 依赖安装说明：${install}。若使用依赖，只使用其公开API；组件的布局、样式、图形和算法必须在本次生成的文件中完整实现，不引用现成效果组件。\n- 实现 options.height 以调整场景高度，options.reducedMotion 覆盖系统偏好；减少动态效果仍保留完整交互状态。${entry.slug==="share-invite"?'options.locale 为 en 或 zh，默认 en。':entry.slug==="otp-verification"?'options.autoPlay 控制自动演示，options.onReplayComplete 在演示完成时回调。':''}\n- 给出每个文件的完整内容、安装和运行步骤、以下使用示例所需的全部实现。不得留省略号、待补素材或“自行补齐核心”的占位。\n- 验收：375 / 768 / 1440px 无横向溢出；鼠标、键盘及相关触屏状态可用；成功、错误、快速中断、复制成功与失败均有反馈；多实例互不干扰，卸载后停止所有任务。\n\n生成完成后的使用示例\n${example}`;
  if(entry.slug === "album-cover-tunnel")prompt=prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。","使用Three.js实现完整三维场景；在制作阶段检索真实专辑封面并内嵌在本次产物，运行时不依赖远程素材。调用者可通过images参数替换封面。");
  if (navigation) prompt = prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。", "图标使用 Lucide，字体和演示媒体打包离线使用，通过 images 和 labels 替换素材和文案。");
  if (entrance) prompt = prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。", "制作并内嵌离线媒体，不加载远程资源。" + (entry.prompt!.includes("标志") ? entranceMarkSpec : ""));
  if (menuCatApi[entry.slug]) prompt = prompt.replace("共享框架无关核心", "共享 React 19 交互核心");
  if (entry.slug === "country-menu") prompt = prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制", "用 CSS、内嵌 SVG、Canvas 和离线渲染的透明 WebP 图层制作全部地标与装饰，图层数据直接内嵌在引擎文件中");
  if (deepAgent) prompt = prompt.replace("共享框架无关核心", "共享 Deep Agent 原版 React UI 核心");
  if (entry.slug === "deadwax-vinyl-shelf") prompt = prompt.replace("共享框架无关核心", "共享 React 唱片交互核心").replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。", "唱片、封套、纸张纹理和唱针用 CSS 与内嵌 SVG 绘制，字体内嵌；示例封面与可选 Spotify 播放器可加载外部专辑资源，也支持本地封面与音频。");
  if (entry.slug === "model-ring-lookbook") prompt = prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。", "界面用 CSS 和原生 DOM 绘制，人物与商品图片由 looks 数据传入；提供自包含的内嵌 SVG 占位数据，生产可替换自己的透明抠图和阴影，不依赖指定网址或固定资源。");
  if (entry.slug === "dot-status") prompt = prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。", "胶囊与圆点用原生 DOM 和 CSS 绘制，emoji 使用明确来源与许可的透明图集并内嵌；运行时不加载远程素材，不把整段视频或场景截图当作组件。");
  if (entry.slug === "spider-music-player") prompt = prompt.replace("所有装饰用 CSS、内嵌 SVG 或 Canvas 绘制，不加载远程图片、字体、视频或素材。", "蜘蛛、蛛网与图标用 CSS 和内嵌 SVG 完整绘制；按正文要求检索八张真实专辑封面并在本次产物内嵌，组件运行不加载远程素材。");
  if (/(?:https?:\/\/|www\.|codex:\/\/|[A-Z]:[\\/]|codex-clipboard-|参考(?:视频|截图|链接|文件)|原始?\s*HTML|用户提供|项目已嵌入|使用实现中实际|保留包内|ComponentDoc)/i.test(prompt)) {
    throw new Error(`${entry.slug}: recreation prompt must be self-contained`);
  }
  const bundle=[`# ${entry.name} — ${framework.label}`,"",entry.description,"",`Source: ${deepAgent?"Original Deep Agent desktop UI, with platform adapters":entry.referenceUrl??entry.codeSource??(entry.slug==="share-invite"?"https://x.com/sucodeee/status/2111061993599713612/video/1":entry.slug==="otp-verification"?"https://x.com/bestsaasdesigns/status/2111020282551132539/video/1":"User-provided original HTML")}`,"Preserve embedded font and third-party license notices.","","## Install","```sh",install,"```","","Keep all four files in one folder. The framework's normal build tool compiles TypeScript, Vue or Svelte.","",...files.flatMap(f=>[`## ${f.fileName}`,"```"+language(f.fileName),f.source.trimEnd(),"```",""]),"## Usage","```"+language(fileName),example,"```"].join("\n");
  const pack:MotionPackage={framework:framework.id,label:framework.label,component:name,slug:entry.slug,dependencies:deps,install,usage:example,prompt,bundle,files};
  packages.push(pack);
  const folder=path.join(OUT,entry.slug,framework.id);await fs.mkdir(folder,{recursive:true});
  await Promise.all(files.map(f=>fs.writeFile(path.join(folder,f.fileName),f.source)));
  const dependencyVersions=Object.fromEntries(await Promise.all(deps.map(async dependency=>{
   const alias=dependency.indexOf("@npm:");
   if(alias>0)return [dependency.slice(0,alias),dependency.slice(alias+1)];
   const separator=dependency.lastIndexOf("@"),pinned=separator>0?dependency.slice(separator+1):undefined;
   const packageName=separator>0?dependency.slice(0,separator):dependency;
   return [packageName,pinned??JSON.parse(await read(`node_modules/${packageName}/package.json`)).version];
  })));
  await fs.writeFile(path.join(folder,"package.json"),JSON.stringify({...pack,name:`@leibox/${entry.slug}-${framework.id}`,version:"0.0.0",private:true,type:"module",dependencies:dependencyVersions,files:files.map(({fileName})=>fileName),bundle:undefined,prompt:undefined},null,2));
  matrix.push({slug:entry.slug,framework:framework.id,entry:`/motion-frameworks/${entry.slug}/${framework.id}/${fileName}`,files:files.length});
 }
 await fs.mkdir(path.join(OUT,entry.slug),{recursive:true});
 await fs.writeFile(path.join(OUT,entry.slug,"packages.json"),JSON.stringify(packages));
 console.log(`${entry.slug}: ${packages.map(p=>p.label).join(', ')}`);
}
matrix.push(...await buildLiquidGlass());
await fs.writeFile(path.join(OUT,"manifest.json"),JSON.stringify({schemaVersion:1,frameworks:MOTION_FRAMEWORKS,items:matrix},null,2));
console.log(`Built ${matrix.length} native framework packages. Original HTML and React demos were preserved.`);
