import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { isIP } from 'node:net';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { createContactHandler } from './contact-mail.mjs';

// Local preview of the static Next export. No upstream form submissions.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
const port = Number(process.env.PORT || 3000);
// Enable only behind a local proxy that overwrites these forwarded headers.
const trustProxy = process.env.TRUST_PROXY === 'true';
const contact = createContactHandler();
// Enable only after the edge key/bypass rules in docs/ROUTE-CACHE.md are applied.
const routeCacheSeconds = Number(process.env.PUBLIC_ROUTE_CACHE_SECONDS || 0);
if (!Number.isInteger(routeCacheSeconds) || routeCacheSeconds < 0 || routeCacheSeconds > 60) {
 throw new Error('PUBLIC_ROUTE_CACHE_SECONDS must be an integer from 0 to 60');
}
const exportedRouteCacheSeconds = Number(process.env.EXPORTED_ROUTE_CACHE_SECONDS ?? 0);
if (!Number.isInteger(exportedRouteCacheSeconds) || exportedRouteCacheSeconds < 0 || exportedRouteCacheSeconds > 60) {
 throw new Error('EXPORTED_ROUTE_CACHE_SECONDS must be an integer from 0 to 60');
}
// Independently opt in only static Flight files. Preserve the older switch for existing deployments.
const rscCacheSeconds = Number(process.env.EXPORTED_RSC_CACHE_SECONDS ?? exportedRouteCacheSeconds);
if (!Number.isInteger(rscCacheSeconds) || rscCacheSeconds < 0 || rscCacheSeconds > 60) {
 throw new Error('EXPORTED_RSC_CACHE_SECONDS must be an integer from 0 to 60');
}
const allowEdgeCookie = process.env.EXPORTED_RSC_ALLOW_SL_SESSION === 'true';
const representationHeaders = ['rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-url'];
const gzipAccepted = (header = '') => {
 const encodings = header.toLowerCase().split(',').map(value => value.trim().split(';'));
 const gzip = encodings.find(([name]) => name === 'gzip') || encodings.find(([name]) => name === '*');
 return !!gzip && !gzip.slice(1).some(value => /^\s*q\s*=\s*0(?:\.0*)?\s*$/.test(value));
};
const mime = {'.html':'text/html; charset=utf-8','.txt':'text/x-component; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.mp4':'video/mp4','.webm':'video/webm','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const json=(res,status,body)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(body));};
const server=http.createServer(async(req,res)=>{
 try{
  // Every early error, unknown API and privacy response starts uncacheable.
  res.setHeader('cache-control','no-store');
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/contact'){
   const headers=new Headers();
   for(const [name,value] of Object.entries(req.headers)){
    if(Array.isArray(value))for(const item of value)headers.append(name,item);
    else if(value!==undefined)headers.set(name,value);
   }
   const protocol=trustProxy&&req.headers['x-forwarded-proto']==='https'?'https':'http';
   const request=new Request(new URL(req.url,`${protocol}://${req.headers.host||`127.0.0.1:${port}`}`),{
    method:req.method,headers,
    ...(req.method!=='GET'&&req.method!=='HEAD'?{body:Readable.toWeb(req),duplex:'half'}:{}),
   });
   const realIP=req.headers['x-real-ip'];
   const clientKey=trustProxy&&typeof realIP==='string'&&isIP(realIP)?realIP:req.socket.remoteAddress||'local';
   const response=await contact(request,process.env,{clientKey});
   res.writeHead(response.status,Object.fromEntries(response.headers));
   return res.end(await response.text());
  }
  if(url.pathname==='/api/subscribe'){
   if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
   const origin=req.headers.origin;
   if(origin&&new URL(origin).host!==req.headers.host)return json(res,403,{error:'Forbidden.'});
   let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4096)return json(res,413,{error:'Request too large.'});}
   let data;try{data=JSON.parse(raw);}catch{return json(res,400,{error:'Expected a JSON body.'});}
   const email=typeof data.email==='string'?data.email.trim():'';
   if(!email)return json(res,400,{error:'Please enter your email address.'});
   if(email.length>254||email.split('@')[0].length>64||!/^[^\s@<>]+@[^\s@<>.]+(\.[^\s@<>.]+)+$/.test(email))return json(res,400,{error:'Please enter a valid email address.'});
   // Exercise the original success state without storing or sending the email.
   return json(res,200,{ok:true,localPreview:true});
  }
  if(url.pathname.startsWith('/api/'))return json(res,404,{error:'Not found.'});
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
  let pathname;try{pathname=decodeURIComponent(url.pathname);}catch{res.writeHead(400);return res.end();}
  if(pathname.split('/').some(part=>part.startsWith('.')&&part!=='.well-known')){res.writeHead(404);return res.end();}
  const resolved=path.resolve(root,'.'+pathname);
  if(resolved!==root&&!resolved.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  let candidates=[resolved];
  // Next 16 requests flat segment names; the exporter writes nested segments.
  const segment=path.basename(resolved).match(/^(__next\.[^.]+)\.(.+)\.txt$/);
  if(segment)candidates.unshift(path.join(path.dirname(resolved),segment[1],...segment[2].split('.'))+'.txt');
  if(req.headers.rsc==='1'||url.searchParams.has('_rsc')) candidates=[resolved+'.txt',path.join(resolved,'index.txt'),...candidates];
  candidates.push(resolved+'.html',path.join(resolved,'index.html'));
  let file,stat;for(const candidate of candidates){try{const s=await fsp.stat(candidate);if(s.isFile()){file=candidate;stat=s;break;}}catch{}}
  if(!file){file=path.join(root,'404.html');try{stat=await fsp.stat(file);}catch{res.writeHead(503,{'content-type':'text/plain; charset=utf-8'});return res.end('Run npm run build before npm start.');}res.statusCode=404;}
  const relative=path.relative(root,file).split(path.sep).join('/');
  const txt = path.extname(file) === '.txt';
  const exportedRsc = txt && (/^__next(?:\.|\/)/.test(path.basename(file)) || /(?:^|\/)__next\.[^/]+\//.test(relative) ||
   await fsp.stat(file.slice(0,-4)+'.html').then(s=>s.isFile(),()=>false));
  if(relative==='404.html'||relative==='404.txt')res.statusCode=404;
  res.setHeader('content-type',txt&&!exportedRsc?'text/plain; charset=utf-8':mime[path.extname(file)]||'application/octet-stream');
  const runtime=/^assets\/motion\/(?:[\w-]+-)?[a-f0-9]{24}\.(?:html|js|css|woff2?)$/.test(relative);
  const immutable=runtime||relative.startsWith('_next/static/')||relative.startsWith('assets/optimized/')||relative.startsWith('fonts/misans/')||/^fonts\/han-sans\/[a-f0-9]{24}\.woff2$/.test(relative)||/^doc-assets\/[a-f0-9]{24}\.json$/.test(relative);
  const mutableStatic=/^(?:assets|landing|motion|fonts)\//.test(relative)||/\.(?:svg|ico|png|webmanifest)$/.test(relative);
  const route = (path.extname(file)==='.html'||exportedRsc) && !immutable && !mutableStatic;
  const explicitRsc = pathname.endsWith('.txt') && exportedRsc;
  const explicitHtml = pathname.endsWith('.html') && path.extname(file)==='.html';
  const explicitDocument = explicitRsc || explicitHtml;
  // This exception is only for disk-backed route data. Never share a response
  // when another cookie, a duplicate, or an Authorization header is present.
  const edgeCookieOnly = allowEdgeCookie && rscCacheSeconds > 0 && explicitRsc &&
   /^sl-session=[^;,\s]+$/.test(req.headers.cookie ?? '');
  const privateRequest = req.headers.authorization !== undefined ||
   (req.headers.cookie !== undefined && !edgeCookieOnly);
  const headerVariant = !explicitDocument && representationHeaders.some(name => req.headers[name] !== undefined);
  // Explicit exported .txt files have their own URL. Header-selected representations
  // and arbitrary queries stay uncacheable even when route caching is enabled.
  const routeCacheable = route && !headerVariant && [...url.searchParams.keys()].every(key => key === '_rsc') &&
   (!url.search || explicitRsc);
  const cacheSeconds = explicitRsc ? rscCacheSeconds : explicitHtml ? exportedRouteCacheSeconds : routeCacheSeconds;
  res.setHeader('vary', route && !explicitDocument ? 'Accept-Encoding, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url' : 'Accept-Encoding');
  res.setHeader('cache-control',res.statusCode===404||(route&&(privateRequest||headerVariant||req.headers.range))?'no-store':
   immutable?'public,max-age=604800,immutable':mutableStatic?'public,max-age=3600':
   routeCacheable&&cacheSeconds?`public,max-age=0,s-maxage=${cacheSeconds},must-revalidate`:
   !route||routeCacheable?'no-cache':'no-store');
  if(runtime)res.setHeader('access-control-allow-origin','*');
  // Weak validators describe this file version, independently of proxy compression.
  const etag=`W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
  res.setHeader('etag',etag);
  res.setHeader('last-modified',stat.mtime.toUTCString());
  const noneMatch=req.headers['if-none-match'];
  const unchanged=noneMatch?noneMatch.split(',').some(value=>value.trim()==='*'||value.trim().replace(/^W\//,'')===etag.replace(/^W\//,'')):
   req.headers['if-modified-since']&&Math.floor(stat.mtimeMs/1000)<=Date.parse(req.headers['if-modified-since'])/1000;
  if(res.statusCode!==404&&unchanged){res.writeHead(304);return res.end();}
  res.setHeader('accept-ranges','bytes');
  const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  if(range){const start=range[1]?Number(range[1]):Math.max(0,stat.size-Number(range[2]));const end=range[1]?(range[2]?Math.min(Number(range[2]),stat.size-1):stat.size-1):stat.size-1;
   if(start>end||start>=stat.size){res.writeHead(416,{'content-range':`bytes */${stat.size}`});return res.end();}
   res.writeHead(206,{'content-range':`bytes ${start}-${end}/${stat.size}`,'content-length':end-start+1});if(req.method==='HEAD')return res.end();return fs.createReadStream(file,{start,end}).pipe(res);
  }
  const compressible = /^(?:text\/|application\/(?:javascript|json|xml)|image\/svg\+xml)/.test(res.getHeader('content-type'));
  if(stat.size>=1024&&compressible&&gzipAccepted(req.headers['accept-encoding'])){
   res.setHeader('content-encoding','gzip');
   if(req.method==='HEAD')return res.end();
   await pipeline(fs.createReadStream(file),createGzip(),res);return;
  }
  res.setHeader('content-length',stat.size);if(req.method==='HEAD')return res.end();await pipeline(fs.createReadStream(file),res);
 }catch(error){if(!res.headersSent){res.setHeader('cache-control','no-store');res.removeHeader('content-length');res.removeHeader('content-encoding');res.writeHead(500);}res.end('Local preview error.');console.error(error.message);}
});
server.listen(port,'127.0.0.1',()=>console.log(`LeiBox local preview: http://127.0.0.1:${port}\nNewsletter is simulated locally. Contact sends only when server mail settings are configured.`));
