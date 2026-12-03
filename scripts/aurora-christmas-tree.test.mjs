import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {build} from 'esbuild';
import {AURORA_CHRISTMAS_TREE_PROMPT} from '../src/data/aurora-christmas-tree.mjs';

test('Aurora retains the complete supplied prompt separately from framework instructions',async()=>{
  const raw=await fs.readFile('public/motion/aurora-christmas-tree-prompt.txt','utf8');
  assert.equal(raw,AURORA_CHRISTMAS_TREE_PROMPT);
  const packages=JSON.parse(await fs.readFile('public/motion-frameworks/aurora-christmas-tree/packages.json','utf8'));
  assert.equal(packages.length,6);
  for(const pack of packages){
    assert(pack.prompt.startsWith(raw));
    assert(pack.dependencies.includes('three@0.185.1'));
    const types=pack.files.find(file=>file.fileName.endsWith('Engine.d.ts')).source;
    for(const option of ['paused?: boolean','quality?: "std" | "ultra"','code?: boolean','time?: number'])assert(types.includes(option));
  }
});

test('Aurora native engine bundles for consumers and the standalone needs no remote imports',async()=>{
  const entry=path.resolve('public/motion-frameworks/aurora-christmas-tree/vanilla/AuroraChristmasTreeEngine.js');
  const compiled=await build({entryPoints:[entry],bundle:true,write:false,format:'esm',platform:'browser',metafile:true,logLevel:'silent'});
  assert(!compiled.metafile.outputs[Object.keys(compiled.metafile.outputs)[0]].imports.length);
  const standalone=await fs.readFile('public/motion/aurora-christmas-tree.html','utf8');
  assert(!/<script[^>]+src=/.test(standalone));
  assert(!/<link[^>]+https?:/.test(standalone));
  assert(!/import\(["']https?:/.test(standalone));
  assert(!/fetch\(["']https?:/.test(standalone));
});

test('Aurora is searchable and has a versioned viewport-driven website preview',async()=>{
  const catalog=JSON.parse(await fs.readFile('public/ai/catalog.json','utf8'));
  assert(JSON.stringify(catalog).includes('aurora-christmas-tree'));
  const manifest=JSON.parse(await fs.readFile('src/data/site-motion.json','utf8'));
  assert.equal(manifest.components['aurora-christmas-tree'].viewportPlayback,true);
  assert.match(manifest.components['aurora-christmas-tree'].documentUrl,/^\/assets\/motion\/aurora-christmas-tree-[a-f0-9]{24}\.html$/);
});
