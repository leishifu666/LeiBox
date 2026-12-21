import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';import {chromium,expect} from 'playwright/test';
const base=process.env.BASE_URL||'http://127.0.0.1:3000',out='outputs/site-cleanup-20261105/browser';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),report={pages:[],widths:[]};
try{
 for(const locale of ['en','zh']){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],requests=[];
  await context.addInitScript(() => Object.defineProperty(navigator, 'connection', { configurable: true, value: Object.assign(new EventTarget(), { effectiveType: '4g', downlink: 10, rtt: 50, saveData: false }) }));
  await context.addInitScript(locale=>localStorage.setItem('leibox:locale',locale),locale);page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await expect(page.locator('html')).toHaveAttribute('lang',locale==='en'?'en':'zh-CN');
  assert(!requests.some(url=>url.includes('/landing/agent-demo/alpine-lake.png')),'homepage never downloads the redundant PNG');
  const backgrounds=requests.filter(url=>/\/assets\/optimized\/alpine-lake-/.test(url));assert.equal(backgrounds.length,1,'preload and background share a single request');
  const fonts=requests.filter(url=>url.includes('han-ui')&&url.endsWith('.woff2'));
  assert.equal(fonts.length,locale==='zh'?1:0,'only a Chinese visit loads the UI subset');
  assert(!requests.some(url=>url.includes('/fonts/han-sans/')||url.includes('/fonts/misans/')));
  assert.equal(await page.locator('#leibox-chinese-fonts').count(),0);
  const initialFonts=fonts.length;
  if(locale==='en'){
   await page.getByRole('button',{name:'切换为中文',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
   assert.equal(await page.locator('#leibox-chinese-fonts').count(),0,'language switch does not immediately load extra characters');
   await page.getByRole('button',{name:'Switch to English',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','en');
   await page.waitForTimeout(16000);
   assert.equal(await page.locator('#leibox-chinese-fonts').count(),0,'English cancels the pending Chinese font download');
   await page.getByRole('button',{name:'切换为中文',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
  }
  await expect(page.locator('#leibox-chinese-fonts')).toHaveCount(1,{timeout:22000});
  await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='LeiBox Han Sans'&&f.status==='loaded')));
  assert(!requests.some(url=>url.includes('/fonts/han-sans/')),'homepage text fits the core subset');
  await page.locator('[data-search-trigger]:visible').first().click();
  await page.locator('input[aria-label="搜索组件和文档"]').fill('茉莉');
  await page.evaluate(()=>document.fonts.ready);
  await page.keyboard.press('Escape');
  assert(requests.some(url=>url.includes('/fonts/han-sans/')),'extra characters load on demand');
  await page.getByRole('button',{name:'Switch to English',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','en');
  await page.getByRole('button',{name:'切换为中文',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
  assert.equal(await page.locator('#leibox-chinese-fonts').count(),1,'returning to Chinese reuses the stylesheet');
  assert.deepEqual(errors,[]);report.pages.push({locale,initialChineseFontRequests:initialFonts,wallpaperRequests:backgrounds.length,errors});await context.close();
 }
 const weak=await browser.newContext();
 await weak.addInitScript(() => {
   localStorage.setItem('leibox:locale','zh');
   Object.defineProperty(navigator, 'connection', { configurable: true, value: Object.assign(new EventTarget(), { effectiveType: '4g', downlink: 4, rtt: 80, saveData: false }) });
 });
 const weakPage=await weak.newPage(),weakFonts=[];
 weakPage.on('request',request=>{if(request.url().includes('/fonts/han-sans/'))weakFonts.push(request.url());});
 await weakPage.goto(base,{waitUntil:'networkidle'});
 await weakPage.waitForTimeout(16000);
 assert.equal(await weakPage.locator('#leibox-chinese-fonts').count(),0,'4 Mbps visits skip the extended font stylesheet');
 assert.equal(weakFonts.length,0);
 report.weakConnection={downlink:4,chineseFontRequests:weakFonts.length};
 await weak.close();
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 for(const width of [375,768,1440]){
  await page.setViewportSize({width,height:1000});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(350);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:path.join(out,`home-${width}.png`)});
  await page.locator('.agent-demo').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,`demo-${width}.png`)});
  const wallpaper=page.locator('.agent-demo .g4-plate > img');
  await expect.poll(()=>wallpaper.evaluate(image=>image.complete&&image.naturalWidth>0)).toBe(true);
  const geometry=await page.locator('.agent-demo .g4-plate').evaluate(element=>{
    const bounds=element.getBoundingClientRect(),image=element.querySelector(':scope > img'),imageBounds=image.getBoundingClientRect();
    return {width:bounds.width,height:bounds.height,image:{src:image.currentSrc,width:imageBounds.width,height:imageBounds.height,objectFit:getComputedStyle(image).objectFit}};
  });
  assert(geometry.height>400,'the demo retains its usable stage height');
  assert(geometry.image.src.includes('/assets/optimized/alpine-lake-'),'the visible wallpaper uses the optimized image');
  assert.equal(geometry.image.objectFit,'cover');
  assert(Math.abs(geometry.image.width-geometry.width)<1&&Math.abs(geometry.image.height-geometry.height)<1,'wallpaper covers the demo stage at each viewport');
  report.widths.push({width,geometry});
 }
 await page.goto(base+'/docs/animations/glass-folder',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 const styleCheck=await page.evaluate(()=>{let agent=false,showcase=false;function walk(rules){for(const rule of rules){if(rule.selectorText){agent||=rule.selectorText.includes('.agent-demo');showcase||=rule.selectorText.includes('.lb-showcase');}if(rule.cssRules)walk(rule.cssRules);}}for(const sheet of document.styleSheets)try{walk(sheet.cssRules);}catch{}return{agent,showcase};});
 assert.deepEqual(styleCheck,{agent:false,showcase:false},'documentation pages do not apply homepage-specific CSS');report.docsStyles=styleCheck;
 const imageRequests=[];page.on('request',request=>imageRequests.push(request.url()));await page.goto(base+'/docs/components/particle-object',{waitUntil:'networkidle'});
 assert(!imageRequests.some(url=>url.includes('/landing/agent-demo/alpine-lake.png')),'study images also use responsive WebP');await page.screenshot({path:path.join(out,'particles.png')});assert.deepEqual(errors,[]);await context.close();
 const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError');}}));const blockedPage=await blocked.newPage();await blockedPage.goto(base,{waitUntil:'networkidle'});await expect(blockedPage.locator('html')).toHaveAttribute('lang','zh-CN');assert.equal(await blockedPage.locator('#leibox-chinese-fonts').count(),0);report.storageBlocked=true;await blocked.close();
 const noJS=await browser.newContext({javaScriptEnabled:false});const staticPage=await noJS.newPage();await staticPage.goto(base,{waitUntil:'networkidle'});assert.equal(await staticPage.locator('#leibox-chinese-fonts').count(),0);assert((await staticPage.locator('body').innerText()).length>0);report.noJavaScriptCoreOnly=true;await noJS.close();
 await fs.writeFile('outputs/site-cleanup-20261105/browser-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
