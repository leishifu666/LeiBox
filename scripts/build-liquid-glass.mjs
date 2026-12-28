import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import { LIQUID_GLASS_THEME_PAGE, LIQUID_GLASS_THEME_REGISTRY } from '../src/data/liquid-glass-theme.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFile(path.join(root,file),'utf8');
const catalog = JSON.parse(await read('src/lib/liquid-glass/catalog.json'));
catalog.pages.push(LIQUID_GLASS_THEME_PAGE);
catalog.registry.find(item=>item.name==='liquid-glass').entries.push(...LIQUID_GLASS_THEME_REGISTRY.entries);
catalog.registry.push(LIQUID_GLASS_THEME_REGISTRY);
const origin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://leibox.pantoria.cn').replace(/\/$/,'');
const slugOf = id => id === 'liquid-glass' ? id : `liquid-glass-${id}`;
const dependencies = {'@ui-sdk/core':'0.1.0-beta.13','@ui-sdk/react':'0.1.0-beta.13'};

async function sourceClosure(entries) {
  const found = new Set();
  async function visit(file) {
    if(found.has(file)) return;
    found.add(file);
    const source = await read(file);
    for(const match of source.matchAll(/(?:from|import)\s*['"](\.[^'"]+)['"]/g)) {
      const base=path.posix.normalize(path.posix.join(path.posix.dirname(file),match[1]));
      for(const extension of ['','.ts','.tsx','/index.ts']) {
        const target=base+extension;
        try { if((await fs.stat(path.join(root,target))).isFile()) { await visit(target); break; } } catch {}
      }
    }
  }
  for(const file of entries) await visit(file);
  return [...found];
}

export async function buildLiquidGlassRegistry(out) {
  const items=[];
  for(const item of catalog.registry) {
    const closure=await sourceClosure(item.entries);
    const files=await Promise.all([...closure,'src/components/liquid-glass/LICENSE'].map(async file => ({
      path: file.replace('src/','registry/'), type:'registry:file',
      target:file.replace('src/',''), content:await read(file),
    })));
    const value={ $schema:'https://ui.shadcn.com/schema/registry-item.json', name:slugOf(item.name),
      type:'registry:ui', title:item.title, description:item.description,
      author:'Bilal Abdullah Gürşen', dependencies:[...Object.entries(dependencies).map(([name,version])=>`${name}@${version}`),...(['liquid-glass','theme-toggle'].includes(item.name)?['@hugeicons/react@1.1.10','@hugeicons/core-free-icons@4.4.0']:[])],
      files, ...(item.css ? {css:item.css}:{}), ...(item.cssVars ? {cssVars:item.cssVars}:{}),
      meta:{source:'https://github.com/bilalgursen/liquid-glass',license:'MIT',implementation:item.name==='theme-toggle'?'LeiBox controlled theme adapter with the original Liquid Glass band engine':'Original Liquid Glass sources with documented upstream ripple correction'},
    };
    await fs.writeFile(path.join(out,`${value.name}.json`),JSON.stringify(value));
    items.push(value);
  }
  return items;
}

export async function buildLiquidGlass() {
  const font=(await fs.readFile(path.join(root,'node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2'))).toString('base64');
  const fontLicense=await read('node_modules/geist/LICENSE.txt');
  const upstreamStyles=await read('src/lib/liquid-glass/demo-upstream.css');
  const cssInput=upstreamStyles.replace("@import 'tailwindcss';", "@import 'tailwindcss' source(none);\n@source '../../components/liquid-glass';\n@source './demos';") +
    '\nhtml,body,#root{margin:0;min-height:100%;width:100%}body{overflow-x:hidden}#root{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:28px 16px;box-sizing:border-box}.lg-preview-tools{position:fixed;top:8px;right:10px;z-index:100;display:flex;gap:6px}.lg-preview-tools>button{font:13px Geist,system-ui;cursor:pointer;min-height:32px;color:var(--foreground);background:var(--background);border:1px solid var(--border-strong);border-radius:999px;padding:5px 10px}.lg-preview-tools .standalone-choice{border-radius:999px;max-width:calc(100vw - 90px);padding:6px 12px;gap:6px}html[data-theme=dark]{--ink:#f4f4f4;--paper:#111;--tile:#202020;--ink-muted:#adadad}.lg-preview-tools:focus-within{outline-offset:3px}@media(max-width:480px){#root{padding-top:44px}}';
  const css=(await postcss([tailwind({base:root,optimize:true})]).process(cssInput,{from:path.join(root,'src/lib/liquid-glass/demo-upstream.css')})).css + `\n/* ${fontLicense.replaceAll('*/','* /')} */\n@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format('woff2');font-style:normal;font-weight:100 900;font-display:swap}body{background:var(--stage)}html{overflow-x:clip}`;
  const matrix=[];
  await fs.mkdir(path.join(root,'public/motion'),{recursive:true});
  for(const page of catalog.pages) {
    const slug=`liquid-glass-${page.slug}`;
    const demoIds=[...new Set([page.hero,...page.blocks.filter(b=>b.type==='demo').map(b=>b.id)])];
    const imports=demoIds.map((id,i)=>`import Demo${i} from './demos/${id}';`).join('\n');
    const demoEntry=`import React,{useState,useSyncExternalStore} from 'react';import{createRoot}from'react-dom/client';import{StandaloneChoice}from'@/components/ui/standalone-choice';import{exampleLabel}from'./example-label';\n${imports}
const demos=[${demoIds.map((_,i)=>`Demo${i}`).join(',')}];
const ids = ${JSON.stringify(demoIds)};
const root = document.documentElement;
root.lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
function theme(next) {
  root.dataset.theme = next;
  root.style.colorScheme = next;
  dispatchEvent(new Event('liquid-glass-theme'));
}
addEventListener('message', event => {
  if (event.source !== parent || event.data?.type !== 'leibox-liquid-glass-theme') return;
  if (event.data.locale === 'en' || event.data.locale === 'zh') root.lang = event.data.locale;
  if (event.data.theme === 'dark' || event.data.theme === 'light') theme(event.data.theme);
});
const watch = cb => {
  addEventListener('liquid-glass-theme', cb);
  return () => removeEventListener('liquid-glass-theme', cb);
};
function Preview() {
  const [index, setIndex] = useState(0);
  const dark = useSyncExternalStore(watch, () => root.dataset.theme === 'dark');
  const locale = useSyncExternalStore(watch, () => root.lang);
  const zh = locale === 'zh';
  const Demo = demos[index];
  return <>
    <div className="lg-preview-tools">
      <StandaloneChoice label={zh ? '示例' : 'Example'} options={ids.map(id => exampleLabel(id, locale))}
        index={index} onChange={setIndex}/>
      <button type="button" aria-label={zh ? '切换演示主题' : 'Toggle preview theme'} onClick={() => theme(dark ? 'light' : 'dark')}>
        {zh ? (dark ? '浅色' : '深色') : (dark ? 'Light' : 'Dark')}
      </button>
    </div>
    <Demo key={index}/>
  </>;
}
createRoot(document.getElementById('root')).render(<Preview/>);`;
    const js=await build({stdin:{contents:demoEntry,loader:'tsx',resolveDir:path.join(root,'src/lib/liquid-glass')},
      bundle:true,write:false,minify:true,outdir:'preview',loader:{'.module.css':'local-css'},format:'iife',platform:'browser',target:'es2020',jsx:'automatic',
      define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline',logLevel:'silent',tsconfig:path.join(root,'tsconfig.json')});
    const pickerCss=js.outputFiles.find(file=>file.path.endsWith('.css'))?.text ?? '';
    const license=await read('src/components/liquid-glass/LICENSE');
    const html=`<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${page.title.en} · Liquid Glass UI</title><style>${css}
${pickerCss}</style></head><body><!-- ${license} --><div id="root"></div><script>${js.outputFiles.find(file=>file.path.endsWith('.js')).text.replaceAll('</script','<\\/script')}</script></body></html>`;
    await fs.writeFile(path.join(root,`public/motion/${slug}.html`),html);

    const item=catalog.registry.find(item=>item.name===page.slug);
    // ZIPs keep the complete kit and its index, so examples importing the public barrel work too.
    const all=catalog.registry.find(item=>item.name==='liquid-glass');
    const closure=await sourceClosure([...all.entries,...item.entries]);
    const names=[`src/lib/liquid-glass/demos/${page.hero}.tsx`,...closure,'src/components/liquid-glass/LICENSE',...demoIds.filter(id=>id!==page.hero).map(id=>`src/lib/liquid-glass/demos/${id}.tsx`)];
    const files=await Promise.all(names.map(async(file,i)=>({id:`source-${i}`,label:path.posix.basename(file),
      fileName:file.includes('/demos/')?`examples/${path.posix.basename(file)}`:file.replace('src/',''),source:await read(file)})));
    const readme=`# ${page.name}\n\nOriginal MIT source: https://github.com/bilalgursen/liquid-glass\nDocs: https://liquidglass.onemorethink.dev/docs/${page.slug==='theme-toggle'?'sweep':page.slug}\n\nRequirements: React 19, Tailwind CSS v4, @/ alias to your source directory.\nCopy the components/ and lib/ folders into src/, preserving their relative paths.\nInstall @ui-sdk/core@0.1.0-beta.13 and @ui-sdk/react@0.1.0-beta.13.\nThe optional examples also use @hugeicons/react, @hugeicons/core-free-icons and @number-flow/react.\nGlassThemeToggle takes the current theme and an onThemeChange callback from your own provider.\nThe ripple includes the upstream registry's signed-pow shader correction. Keep LICENSE with all redistributed copies.\n`;
    files.push({id:'readme',label:'README.md',fileName:'README.md',source:readme});
    const pack={framework:'react',label:'React',component:page.name,slug,dependencies:[...Object.keys(dependencies),'@hugeicons/react','@hugeicons/core-free-icons','@number-flow/react'],
      install:`npx shadcn@latest add ${origin}/r/${slug}.json`,usage:await read(`src/lib/liquid-glass/demos/${page.hero}.tsx`),
      prompt:readme,bundle:files.map(f=>`// FILE: ${f.fileName}\n${f.source}`).join('\n\n'),files};
    const folder=path.join(root,'public/motion-frameworks',slug);
    await fs.mkdir(folder,{recursive:true});
    await fs.writeFile(path.join(folder,'packages.json'),JSON.stringify([pack]));
    for(const file of files) {const dest=path.join(folder,'react',file.fileName);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,file.source);}
    matrix.push({slug,framework:'react',entry:`/motion-frameworks/${slug}/react/examples/${page.hero}.tsx`,files:files.length});
  }
  console.log(`Liquid Glass: ${matrix.length} React packages, all ${catalog.pages.reduce((n,p)=>n+1+p.blocks.filter(b=>b.type==='demo').length,0)} demo slots.`);
  return matrix;
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await buildLiquidGlass();
