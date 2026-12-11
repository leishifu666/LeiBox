import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {build} from 'esbuild';
const read=file=>fs.readFile(new URL(`../${file}`,import.meta.url),'utf8');
const catalog=JSON.parse(await read('src/lib/liquid-glass/catalog.json'));
const provenance=JSON.parse(await read('src/lib/liquid-glass/provenance.json'));

test('every imported component source matches its upstream bytes or documented upstream fix', async()=>{
  for(const [file,hash] of Object.entries(provenance.hashes)) {
    assert.equal(createHash('sha256').update(await read(`src/components/liquid-glass/${file}`)).digest('hex'),provenance.patches?.[file]?.sha256??hash,file);
  }
});
test('all 21 components ship original React source, complete examples, API and MIT notice',async()=>{
  assert.equal(catalog.pages.length,21);
  for(const page of catalog.pages) {
    const slug=`liquid-glass-${page.slug}`;
    const [pack]=JSON.parse(await read(`public/motion-frameworks/${slug}/packages.json`));
    assert.equal(pack.framework,'react');
    const license=pack.files.find(f=>f.fileName==='components/liquid-glass/LICENSE');
    assert.match(license.source,/MIT License/);
    assert.match(license.source,/Bilal Abdullah/);
    for(const demo of [page.hero,...page.blocks.filter(b=>b.type==='demo').map(b=>b.id)]) {
      assert(pack.files.some(f=>f.fileName===`examples/${demo}.tsx`),`${slug}: ${demo}`);
    }
    assert(page.blocks.some(b=>b.type==='props'&&b.rows.length),`${slug}: API`);
    const registry=JSON.parse(await read(`public/r/${slug}.json`));
    assert(registry.files.some(f=>f.target==='components/liquid-glass/LICENSE'));
    assert(registry.dependencies.includes('@ui-sdk/react@0.1.0-beta.13'));
    for(const file of registry.files) {
      assert.equal(file.content,await read(`src/${file.target}`),`${slug}: ${file.target}`);
    }
  }
});
test('the all-components registry includes every documented component entry',async()=>{
  const all=JSON.parse(await read('public/r/liquid-glass.json'));
  for(const item of catalog.registry.filter(i=>i.name!=='liquid-glass')) {
    for(const entry of item.entries) assert(all.files.some(f=>f.target===entry.replace('src/','')),entry);
  }
});

test('theme toggle ships its provider adapter, band engine, icons and a compilable standalone example',async()=>{
  const slug='liquid-glass-theme-toggle';
  const [pack]=JSON.parse(await read(`public/motion-frameworks/${slug}/packages.json`));
  for(const file of ['components/liquid-glass/glass-theme-toggle.tsx','lib/liquid-glass/theme-turn.ts','components/liquid-glass/glass-sweep.ts']) {
    assert(pack.files.some(f=>f.fileName===file),file);
  }
  const registry=JSON.parse(await read(`public/r/${slug}.json`));
  assert(registry.dependencies.some(name=>name.startsWith('@hugeicons/react@')));
  assert(registry.files.some(f=>f.target==='lib/liquid-glass/theme-turn.ts'));
  const folder=path.resolve(`public/motion-frameworks/${slug}/react`);
  const output=await build({entryPoints:[path.join(folder,'examples/glass-theme-toggle-basic.tsx')],bundle:true,write:false,platform:'browser',jsx:'automatic',packages:'external',alias:{'@':folder},tsconfigRaw:{compilerOptions:{jsx:'react-jsx'}}});
  assert(output.outputFiles[0].text.includes('turnGlassTheme'));
});

test('the ripple keeps the upstream non-negative bases for both squared Gaussian terms',async()=>{
  const source=await read('src/components/liquid-glass/glass-gather.ts');
  assert.match(source,/pow\(abs\(\(u \+ 2\.6\) \/ 1\.4\), 2\.0\)/);
  assert.match(source,/pow\(abs\(\(u \* 0\.5 \+ 0\.2\) \/ 0\.9\), 2\.0\)/);
});

test('compact navigation metadata expands to the actual glass component metadata',async()=>{
  const {LIQUID_GLASS_ENTRIES}=await import('../src/data/liquid-glass.ts');
  const output=await build({entryPoints:[path.resolve('src/data/interaction-previews.ts')],bundle:true,write:false,format:'esm',platform:'node'});
  const {INTERACTION_PREVIEWS}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
  for(const entry of LIQUID_GLASS_ENTRIES) {
    const preview=INTERACTION_PREVIEWS.find(item=>item.slug===entry.slug);
    for(const key of ['href','name','description','category','keywords','sourceFile','canvasWidth','canvasHeight','responsive','viewportPlayback']) assert.equal(preview[key],entry[key],`${entry.slug}: ${key}`);
  }
});
