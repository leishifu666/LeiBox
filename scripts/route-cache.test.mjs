import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import http from 'node:http';
import { gunzipSync } from 'node:zlib';
let child, base;
test.before(async () => {
 const socket = createServer();
 await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
 const port = socket.address().port;
 await new Promise(resolve => socket.close(resolve));
 base = `http://127.0.0.1:${port}`;
 child = spawn(process.execPath, ['scripts/serve-local.mjs'], { env: {...process.env, PORT:String(port), PUBLIC_ROUTE_CACHE_SECONDS:'30', EXPORTED_ROUTE_CACHE_SECONDS:'30'}, stdio:['ignore','pipe','pipe'] });
 await new Promise((resolve,reject) => {
  const timeout=setTimeout(()=>reject(new Error('Server startup timed out')),10000);
  child.once('exit',code=>{clearTimeout(timeout);reject(new Error(`Server exited ${code}`));});
  child.stdout.once('data',()=>{clearTimeout(timeout);resolve();});
 });
});
test.after(()=>child?.kill());
test('short caching applies to public documents and explicit RSC URLs only', async()=>{
 for(const url of ['/components','/components.html','/components.txt?_rsc=test','/components/__next.!KHNoZWxsKQ.components.__PAGE__.txt?_rsc=test']){
  const r=await fetch(base+url);assert.equal(r.status,200);
  assert.equal(r.headers.get('cache-control'),'public,max-age=0,s-maxage=30,must-revalidate');
  assert.match(r.headers.get('vary'),/Accept-Encoding/);
  assert.equal((await fetch(base+url,{headers:{'if-none-match':r.headers.get('etag')}})).status,304);
 }
 for(const [url,headers] of [['/components',{rsc:'1'}],['/components?_rsc=test',{}],['/components?search=test',{}],['/components',{cookie:'session=test'}],['/components',{authorization:'Bearer test'}],['/components',{'next-router-state-tree':'test'}],['/api/missing',{}],['/missing-page',{}]]){
  const r=await fetch(base+url,{headers});assert.equal(r.headers.get('cache-control'),'no-store',url+JSON.stringify(headers));
 }
 const explicit=await fetch(base+'/components.txt?_rsc=test',{headers:{rsc:'1','next-router-state-tree':'test'}});
 assert.equal(explicit.headers.get('cache-control'),'public,max-age=0,s-maxage=30,must-revalidate');
 for(const url of ['/robots.txt','/ai/catalog.json']){
  const r=await fetch(base+url);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-cache');
  if(url.endsWith('.txt'))assert.match(r.headers.get('content-type'),/text\/plain/);
 }
 for(const url of ['/404.html','/.private/probe']){const r=await fetch(base+url);assert.equal(r.status,404);assert.equal(r.headers.get('cache-control'),'no-store');}
 const image=await fetch(base+'/leibox-logo.svg',{headers:{cookie:'irrelevant=1'}});assert.equal(image.headers.get('cache-control'),'public,max-age=3600');
 const rsc=await fetch(base+'/components',{headers:{rsc:'1'}});
 assert.match(rsc.headers.get('content-type'),/text\/x-component/);
});
const raw=(url,headers)=>new Promise((resolve,reject)=>http.get(base+url,{headers},r=>{
 const chunks=[];r.on('data',c=>chunks.push(c));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks)}));
}).on('error',reject));
test('real gzip wire bytes decode to the identity route and preserve validators and ranges',async()=>{
 for(const url of ['/components','/components.txt','/components/__next.!KHNoZWxsKQ.components.__PAGE__.txt?_rsc=test']){
  const identity=await raw(url,{'accept-encoding':'identity'});
  const gzip=await raw(url,{'accept-encoding':'gzip'});
  assert.equal(gzip.headers['content-encoding'],'gzip');
  assert.deepEqual(gunzipSync(gzip.body),identity.body);
  assert(gzip.body.length<identity.body.length/2);
  assert.equal(gzip.headers.etag,identity.headers.etag);
  const unchanged=await raw(url,{'accept-encoding':'gzip','if-none-match':gzip.headers.etag});
  assert.equal(unchanged.status,304);assert.equal(unchanged.body.length,0);
  const range=await raw(url,{'accept-encoding':'gzip',range:'bytes=0-9'});
  assert.equal(range.status,206);assert.equal(range.body.length,10);assert.equal(range.headers['content-encoding'],undefined);
  assert.equal(range.headers['cache-control'],'no-store');
  const disabled=await raw(url,{'accept-encoding':'gzip;q=0, *;q=1'});
  assert.equal(disabled.headers['content-encoding'],undefined);
 }
});

test('RSC-only rollout shares just explicit anonymous files with the single permitted edge cookie', async t => {
 const socket=createServer();
 await new Promise(resolve=>socket.listen(0,'127.0.0.1',resolve));
 const port=socket.address().port;
 await new Promise(resolve=>socket.close(resolve));
 const proc=spawn(process.execPath,['scripts/serve-local.mjs'],{env:{...process.env,PORT:String(port),PUBLIC_ROUTE_CACHE_SECONDS:'0',EXPORTED_ROUTE_CACHE_SECONDS:'0',EXPORTED_RSC_CACHE_SECONDS:'30',EXPORTED_RSC_ALLOW_SL_SESSION:'true'},stdio:['ignore','pipe','inherit']});
 t.after(()=>proc.kill());
 await new Promise((resolve,reject)=>{
  proc.once('error',reject);
  proc.once('exit',code=>reject(new Error('Preview exited '+code)));
  proc.stdout.once('data',resolve);
 });
 const get=(url,headers={})=>fetch('http://127.0.0.1:'+port+url,{headers});
 for(const route of ['/components.txt','/components/__next.!KHNoZWxsKQ.components.__PAGE__.txt?_rsc=test','/docs/animations/glass-folder/__next._tree.txt']){
  const anonymous=await get(route);
  const edge=await get(route,{rsc:'1',cookie:'sl-session=example','next-router-prefetch':'1'});
  assert.equal(edge.headers.get('cache-control'),'public,max-age=0,s-maxage=30,must-revalidate');
  assert.match(edge.headers.get('content-type'),/text\/x-component/);
  assert.equal(await anonymous.text(),await edge.text());
 }
 for(const url of ['/components','/components.html']) {
  assert.equal((await get(url)).headers.get('cache-control'),'no-cache');
  assert.equal((await get(url,{cookie:'sl-session=test'})).headers.get('cache-control'),'no-store');
 }
 for (const headers of [{cookie:'sl-session=test; login=private'},{cookie:'sl-session=a; sl-session=b'},{cookie:'other=test'},{cookie:'sl-session='},{cookie:'sl-session=test',authorization:'Bearer test'},{cookie:'sl-session=test',range:'bytes=0-9'}]){
  assert.equal((await get('/components.txt',headers)).headers.get('cache-control'),'no-store');
 }
 for(const path of ['/components?_rsc=test','/components.txt?filter=private','/404.txt','/api/missing']){
  assert.equal((await get(path,{cookie:'sl-session=test'})).headers.get('cache-control'),'no-store',path);
 }
 const disabled=await fetch(base+'/components.txt',{headers:{cookie:'sl-session=test'}});
 assert.equal(disabled.headers.get('cache-control'),'no-store');
});
