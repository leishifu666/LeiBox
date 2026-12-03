import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright/test';
import vm from 'node:vm';

// Exercise the real React component; mock only the external Spotify service.
const bundle = await build({ stdin: {
  contents: `import React,{useRef,useState} from 'react';import{createRoot}from'react-dom/client';import RecordAudio from './src/lib/Deadwax/RecordAudio';function App(){const ref=useRef(null);const[playing,setPlaying]=useState(false);const[id,setId]=useState('one');window.player={toggle:()=>ref.current.toggle(),pause:()=>ref.current.pause(),swap:()=>setId('two')};return <RecordAudio key={id} ref={ref} record={{id,title:id,artist:'Artist',cover:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',color:'#fff',spotifyAlbumId:id}} playing={playing} onPlaying={value=>{window.playing=value;setPlaying(value)}}/>}createRoot(document.getElementById('app')).render(<App/>);`,
  resolveDir: process.cwd(), sourcefile: 'deadwax-test.tsx', loader: 'tsx',
}, bundle: true, write: false, format: 'iife', platform: 'browser', define: { 'process.env.NODE_ENV': '"production"' } });
const mockAPI = `window.calls={resume:0,pause:0,destroy:0,create:0};window.controllers=[];window.onSpotifyIframeApiReady({createController(node,options,done){window.calls.create++;const listeners={};const frame=document.createElement('iframe');frame.src='https://open.spotify.com/embed/album/'+options.uri.split(':').pop();node.replaceWith(frame);const controller={addListener:(name,fn)=>listeners[name]=fn,resume(){window.calls.resume++},pause(){window.calls.pause++},destroy(){window.calls.destroy++;frame.remove()}};window.controllers.push({controller,listeners});done(controller)}});`;
const documentBundle = await build({ entryPoints: ['src/lib/isolated-preview-document.ts'], bundle: true, write: false, format: 'iife', globalName: 'PreviewDocument', target: 'es2020' });
const documentContext = {};
vm.runInNewContext(documentBundle.outputFiles[0].text, documentContext);
const { isolatedPreviewDocument } = documentContext.PreviewDocument;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  async function fixture({ failFirst = false } = {}) {
    const page = await browser.newPage();
    const requests = [];
    let scripts = 0;
    await page.route('https://open.spotify.com/**', async route => {
      requests.push(route.request().url());
      if (route.request().url().includes('iframe-api')) {
        scripts++;
        if (failFirst && scripts === 1) return route.abort();
        return route.fulfill({ contentType: 'application/javascript', body: mockAPI });
      }
      return route.fulfill({ contentType: 'text/html', body: '<html></html>' });
    });
    await page.setContent('<div id="app"></div>');
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.waitForFunction(() => window.player);
    await page.waitForTimeout(100);
    assert.equal(requests.length, 0, 'mount must not contact Spotify');
    return { page, requests };
  }
  {
    const { page, requests } = await fixture();
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await page.waitForFunction(() => window.controllers?.length === 1);
    assert.equal(requests.filter(url => url.includes('iframe-api')).length, 1);
    await page.evaluate(() => window.controllers[0].listeners.ready());
    assert.equal(await page.evaluate(() => window.calls.resume), 1, 'first click survives async startup');
    await page.evaluate(() => window.controllers[0].listeners.playback_update({ data: { isPaused: false, isBuffering: false } }));
    await page.evaluate(() => window.player.toggle());
    assert.equal(await page.evaluate(() => window.calls.pause), 1);
    await page.evaluate(() => window.player.swap());
    await page.waitForTimeout(30);
    assert.equal(await page.evaluate(() => window.calls.destroy), 1);
    assert.equal(await page.evaluate(() => window.calls.create), 1, 'selection does not preload another player');
    await page.close();
  }
  {
    const { page } = await fixture();
    await page.evaluate(() => window.player.toggle());
    await page.waitForFunction(() => window.controllers?.length === 1);
    await page.evaluate(() => window.player.pause());
    await page.evaluate(() => window.controllers[0].listeners.ready());
    assert.equal(await page.evaluate(() => window.calls.resume), 0, 'canceled pending play never starts late');
    await page.evaluate(() => window.player.toggle());
    assert.equal(await page.evaluate(() => window.calls.resume), 1, 'play after canceled setup remains usable');
    await page.close();
  }
  {
    const { page, requests } = await fixture({ failFirst: true });
    await page.evaluate(() => window.player.toggle());
    await page.getByRole('button', { name: 'Retry Spotify' }).waitFor();
    await page.getByRole('button', { name: 'Retry Spotify' }).click();
    await page.waitForFunction(() => window.controllers?.length === 1);
    await page.evaluate(() => window.controllers[0].listeners.ready());
    assert.equal(requests.filter(url => url.includes('iframe-api')).length, 2);
    assert.equal(await page.evaluate(() => window.calls.resume), 1, 'retry starts the requested playback');
    await page.close();
  }
  {
    const { page } = await fixture();
    await page.evaluate(() => window.player.toggle());
    await page.waitForFunction(() => window.controllers?.length === 1);
    await page.evaluate(() => window.player.swap());
    await page.waitForTimeout(30);
    await page.evaluate(() => window.controllers[0].listeners.ready());
    assert.equal(await page.evaluate(() => window.calls.resume), 0, 'previous selection cannot start late');
    await page.close();
  }
  {
    // The external service fixture exchanges real cross-origin postMessages. No manual listener invocation.
    const page = await browser.newPage();
    let apiRequests = 0;
    const providerOrigin = 'https://spotify-fixture.test';
    const providerAPI = `window.calls={resume:0,pause:0,destroy:0};window.trustedUpdates=[];
      window.onSpotifyIframeApiReady({createController(node,options,done){
        const listeners={},frame=document.createElement('iframe');frame.src='${providerOrigin}/player';node.replaceWith(frame);
        const receive=event=>{if(event.origin!=='${providerOrigin}'||event.source!==frame.contentWindow)return;
          window.trustedUpdates.push({origin:event.origin,type:event.data.type});listeners[event.data.type]?.(event.data);};
        addEventListener('message',receive);
        done({addListener(name,listener){listeners[name]=listener;},resume(){window.calls.resume++;frame.contentWindow.postMessage('play','${providerOrigin}');},pause(){window.calls.pause++;frame.contentWindow.postMessage('pause','${providerOrigin}');},destroy(){window.calls.destroy++;removeEventListener('message',receive);frame.remove();}});
      }});`;
    const providerPage = `<script>
      const send=(type,data)=>parent.postMessage({type,data},'*');
      addEventListener('message',event=>{if(event.source!==parent)return;if(event.data==='play')send('playback_update',{isPaused:false,isBuffering:false,position:1234,duration:30000});if(event.data==='pause')send('playback_update',{isPaused:true,isBuffering:false,position:1234,duration:30000});});
      send('ready');
    </script>`;
    await page.route('https://leibox-fixture.test/**', route => route.fulfill({ contentType: route.request().url().endsWith('/player.js') ? 'application/javascript' : 'text/html', body: route.request().url().endsWith('/player.js') ? bundle.outputFiles[0].text : '<iframe id="preview" sandbox="allow-scripts allow-same-origin" allow="autoplay; encrypted-media"></iframe>' }));
    await page.route('https://open.spotify.com/embed/iframe-api/v1', route => { apiRequests++; return route.fulfill({ contentType: 'application/javascript', body: providerAPI }); });
    await page.route(`${providerOrigin}/player`, route => route.fulfill({ contentType: 'text/html', body: providerPage }));
    await page.goto('https://leibox-fixture.test/host');
    const document = isolatedPreviewDocument('<!doctype html><html><head></head><body><div id="app"></div><script src="player.js"></script></body></html>', 'https://leibox-fixture.test/demos/deadwax.html');
    await page.locator('#preview').evaluate((element, source) => { element.src = source; }, document);
    const frame = await (await page.locator('#preview').elementHandle()).contentFrame();
    await frame.waitForFunction(() => window.player);
    assert.equal(apiRequests, 0);
    assert.equal(await page.locator('#preview').evaluate(element => element.contentDocument), null);
    assert.equal(await frame.evaluate(() => { try { return Boolean(parent.document.body); } catch { return false; } }), false);
    await frame.getByRole('button', { name: 'Play', exact: true }).click();
    await frame.waitForFunction(() => window.playing === true);
    assert.equal(apiRequests, 1);
    assert.equal(await frame.evaluate(() => window.calls.resume), 1);
    assert.equal(await frame.evaluate(() => window.trustedUpdates.some(event => event.type === 'playback_update' && event.origin === 'https://spotify-fixture.test')), true);
    await frame.evaluate(() => window.player.pause());
    await frame.waitForFunction(() => window.playing === false);
    assert.equal(await frame.evaluate(() => window.calls.pause), 1);
    await frame.evaluate(() => window.player.swap());
    await frame.waitForFunction(() => window.calls.destroy === 1);
    await frame.getByRole('button', { name: 'Play', exact: true }).click();
    await frame.waitForFunction(() => window.playing === true);
    assert.equal(apiRequests, 1, 'selected record reuses the API only after explicit play');
    await page.close();
  }
  console.log('Deadwax: zero initial requests, first playback, pause, cancellation, selection, retry and opaque host isolation with trusted cross-origin updates passed.');
} finally { await browser.close(); }
