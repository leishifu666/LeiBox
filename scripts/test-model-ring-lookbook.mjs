import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { expect } from 'playwright/test';

export async function verifyModelRingLookbook(page,item,output) {
  const scene=page.locator('#demo .ml-scene'),stage=page.locator('#demo .ml-stage');
  await expect(scene).toHaveAttribute('data-ready','true');
  await page.evaluate(()=>{window.__lookEvents=[];window.__cartEvents=[];window.__update({autoplay:false,onSelect:(_,i)=>window.__lookEvents.push(i),onCartChange:items=>window.__cartEvents.push(items.map(item=>({id:item.piece.id,size:item.size})))});});
  await expect(scene).toHaveAttribute('data-active','0');
  await stage.press('ArrowRight');
  await expect(scene).toHaveAttribute('data-active','1');
  await expect.poll(()=>scene.getAttribute('data-position')).toBe('1.00000');
  await expect(page.locator('#demo .ml-title')).toHaveText('Shuffle');
  assert.deepEqual(await page.evaluate(()=>window.__lookEvents),[1]);
  // Real pointer input exercises threshold, capture, velocity and click suppression.
  const box=await stage.boundingBox();const x=box.x+box.width*.55,y=box.y+box.height*.45;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-260,y,{steps:12});await page.mouse.up();
  await expect.poll(async()=>Number(await scene.getAttribute('data-active'))).toBeGreaterThan(1);
  const afterDrag=Number(await scene.getAttribute('data-active'));
  await page.mouse.move(x,y);await page.mouse.wheel(120,0);
  await expect.poll(async()=>Number(await scene.getAttribute('data-active'))).toBe((afterDrag+1)%9);
  await page.getByRole('button',{name:'Return to first look',exact:true}).click();
  await expect.poll(()=>scene.getAttribute('data-position')).toBe('0.00000');
  const before=await page.locator('#demo .ml-model').first().getAttribute('style');
  await page.getByRole('button',{name:'Grid',exact:true}).click();
  await expect(scene).toHaveAttribute('data-view','grid');
  await page.waitForTimeout(450);
  const mid=await page.locator('#demo .ml-model').first().evaluate(node=>getComputedStyle(node).transform);
  assert.ok(!before.includes(mid),'grid transition changes the existing model transform');
  await page.getByRole('button',{name:'Ring',exact:true}).click();
  await page.getByRole('button',{name:'Grid',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('#demo [data-motion-surface]').shadowRoot.querySelector('.ml-scene').classList.contains('is-morphing'));
  await expect(page.locator('#demo .ml-model')).toHaveCount(9);
  assert.equal(await page.locator('#demo .ml-hit').evaluateAll(nodes=>nodes.filter(node=>node.tabIndex===0).length),9);
  if(item.framework==='react')await page.screenshot({path:path.join(output,'model-ring-lookbook-grid.png')});
  await page.getByRole('button',{name:'Look 01: Do Not Disturb',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Look 01: Do Not Disturb',exact:true});
  await expect(dialog).toBeVisible();
  await expect(page.locator('#demo .ml-pin')).toHaveCount(3);
  await page.waitForTimeout(1800);
  await expect(page.locator('#demo .ml-total')).toContainText('$104.40');
  if(item.framework==='react')await page.screenshot({path:path.join(output,'model-ring-lookbook-receipt.png')});
  await page.getByRole('button',{name:'Add full look to bag',exact:true}).click();
  await expect(page.locator('#demo .ml-message')).toContainText('Pick a size');
  await page.locator('#demo .ml-size[data-piece="0"][data-size="L"]').click();
  await page.locator('#demo .ml-size[data-piece="1"][data-size="S"]').click();
  await page.getByRole('button',{name:'Add full look to bag',exact:true}).click();
  await expect(page.locator('#demo .ml-bag-button')).toHaveText('BAG (3)');
  assert.deepEqual((await page.evaluate(()=>window.__cartEvents)).at(-1).map(item=>item.size),['L','S','One size']);
  await page.keyboard.press('Escape');
  await expect(page.locator('#demo .ml-overlay')).toHaveAttribute('aria-hidden','true');
  await page.getByRole('button',{name:'Bag',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Shopping bag',exact:true})).toBeVisible();
  await expect(page.locator('#demo .ml-bag-panel .ml-total')).toContainText('$104.40');
  await page.getByRole('button',{name:'Remove Studded Belt',exact:true}).click();
  await expect(page.locator('#demo .ml-bag-list>li')).toHaveCount(2);
  await expect(page.locator('#demo .ml-bag-panel .ml-total')).toContainText('$82');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Index',exact:true}).click();
  await page.locator('#demo .ml-index-item[data-index="4"]').click();
  await expect(scene).toHaveAttribute('data-active','4');
  await page.getByRole('button',{name:'Ring',exact:true}).click();
  await page.evaluate(()=>window.__update({active:0,reducedMotion:true,autoplay:false}));
  await expect(scene).toHaveAttribute('data-active','0');
  await page.getByRole('button',{name:'Shop the look',exact:true}).click();
  await page.locator('#demo .ml-pin[data-piece="2"]').click();
  await expect(page.locator('#demo .ml-receipt-item[data-piece="2"] .ml-picker')).toBeVisible();
  await page.getByRole('button',{name:'Confirm Studded Belt',exact:true}).click();
  await expect(page.locator('#demo .ml-bag-button')).toHaveText('BAG (3)');
  // Focus stays in the local dialog and returns to its invoking control.
  await page.getByRole('button',{name:'Close look',exact:true}).focus();
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator('#demo [data-motion-surface]').evaluate(host=>host.shadowRoot.querySelector('.ml-overlay').contains(host.shadowRoot.activeElement)),true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Shop the look',exact:true})).toBeFocused();
  if(item.framework==='react') {
    for(const width of [375,768,1440]) {
      await page.setViewportSize({width,height:900});await page.evaluate(()=>window.__update({height:900,reducedMotion:true,view:'ring',active:0}));
      await expect(scene).toHaveAttribute('data-view','ring');
      await page.waitForTimeout(150);
      assert.ok((await scene.boundingBox()).width<=width,'container follows host width');
      await page.screenshot({path:path.join(output,`model-ring-lookbook-ring-${width}.png`)});
      await page.getByRole('button',{name:'Shop the look',exact:true}).click();
      await page.screenshot({path:path.join(output,`model-ring-lookbook-look-${width}.png`)});
      assert.ok(await page.locator('#demo .ml-receipt').evaluate(node=>{const r=node.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5&&r.bottom<=900;}));
      await page.keyboard.press('Escape');
      if(width===375){
        await page.evaluate(()=>window.__update({active:0,reducedMotion:false,autoplay:false}));
        await page.evaluate(()=>{window.__lookTouchEvents=[];const root=document.querySelector('#demo [data-motion-surface]').shadowRoot;for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])root.querySelector('.ml-stage').addEventListener(type,e=>window.__lookTouchEvents.push({type:e.type,x:e.clientX,y:e.clientY,pointerType:e.pointerType,button:e.button,active:root.querySelector('.ml-scene').dataset.active}),{capture:true});});
        const cdp=await page.context().newCDPSession(page);
        await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:280,y:400}]});
        for(let step=1;step<=10;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:280-step*18,y:400}]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await fs.writeFile(path.join(output,'model-ring-lookbook-touch-trace.json'),JSON.stringify(await page.evaluate(()=>window.__lookTouchEvents),null,2));
        await expect(scene).toHaveAttribute('data-active','1');
        await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.detach();
      }
    }
    // A matching transform capture provides a reproducible comparison to the
    // reference rAF trace without pretending different portraits are pixel-equal.
    await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>window.__update({reducedMotion:false,active:0,view:'ring'}));
    await page.waitForTimeout(500);
    const frames=await page.evaluate(async()=>{
      const root=document.querySelector('#demo [data-motion-surface]').shadowRoot,start=performance.now(),frames=[];
      root.querySelector('.ml-view[data-action="grid"]').click();
      await new Promise(resolve=>{const sample=time=>{frames.push({t:time-start,bodies:[...root.querySelectorAll('.ml-model')].map(node=>({transform:getComputedStyle(node).transform,filter:getComputedStyle(node).filter,opacity:getComputedStyle(node).opacity}))});if(time-start<1900)requestAnimationFrame(sample);else resolve();};requestAnimationFrame(sample);});return frames;
    });
    await fs.writeFile(path.join(output,'model-ring-lookbook-grid-track.json'),JSON.stringify(frames));
  }
  await page.evaluate(()=>window.__update({view:'ring',active:0,reducedMotion:true}));
  await page.getByRole('button',{name:'Shop the look',exact:true}).click();
  await page.evaluate(()=>window.__update({active:1}));
  await expect(page.locator('#demo .ml-overlay')).toHaveAttribute('aria-hidden','true');
  await expect(page.locator('#demo .ml-title')).toHaveText('Shuffle');
  await page.evaluate(()=>window.__update({looks:[],reducedMotion:true}));
  await expect(page.locator('#demo .ml-empty')).toBeVisible();
  await expect(page.locator('#demo .ml-empty')).toHaveText('No looks yet');
  await page.evaluate(()=>{
    const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 700"><ellipse cx="200" cy="350" rx="110" ry="260" fill="#5c7a62"/></svg>');
    window.__update({looks:[{id:'single',name:'Own look <safe>',image,pieces:[]}],autoplay:true,reducedMotion:true});
  });
  await expect(page.locator('#demo .ml-title')).toHaveText('Own look <safe>');
  await stage.press('ArrowRight');
  await expect(scene).toHaveAttribute('data-active','0');
  assert.equal(await page.locator('#demo .ml-title>*').count(),0,'user text never becomes HTML');
  await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>window.__update({reducedMotion:undefined}));
  await expect(page.locator('#demo [data-motion-surface]')).toHaveAttribute('data-reduced-motion','true');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('#demo [data-motion-surface]')).toHaveAttribute('data-reduced-motion','false');
  await page.evaluate(()=>window.__update({autoplay:false}));
}
