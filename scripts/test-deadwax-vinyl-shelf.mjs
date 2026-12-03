import assert from 'node:assert/strict';
import path from 'node:path';
import { expect } from 'playwright/test';

export async function verifyDeadwaxVinylShelf(page,item,output) {
  const scene=page.locator('#demo .dw-root');
  await expect(scene).toHaveAttribute('data-ready','true');
  await page.evaluate(()=>window.__update({showPlayer:false}));
  await expect(page.locator('#demo iframe')).toHaveCount(0);
  await expect(page.locator('#demo .dw-title')).toHaveText('IGOR');
  await page.locator('#demo button[data-record-index="1"]').press('Enter');
  await expect(scene).toHaveAttribute('data-busy','false');
  await expect(page.locator('#demo .dw-title')).toHaveText('In Rainbows');
  await page.getByRole('tab',{name:'Pile',exact:true}).click();
  await expect(scene).toHaveAttribute('data-view','pile');
  await page.waitForTimeout(1000);
  await expect(page.locator('#demo .dw-title')).toHaveText('In Rainbows');
  if(item.framework==='react')await page.screenshot({path:path.join(output,'deadwax-vinyl-shelf-pile.png')});
  await scene.press('v');
  await expect(scene).toHaveAttribute('data-view','shelf');
  await page.evaluate(()=>window.__update({showPlayer:false,reducedMotion:true,height:720}));
  await expect(scene).toHaveAttribute('data-reduced-motion','true');
  await scene.press('ArrowRight');
  await expect(page.locator('#demo .dw-title')).toHaveText('Un Verano Sin Ti');
  const spine=page.locator('#demo button[data-record-index="1"]');
  const box=await spine.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  const before=(await spine.boundingBox()).x;
  await page.mouse.wheel(0,220);
  await expect.poll(async()=>Math.abs((await spine.boundingBox()).x-before)).toBeGreaterThan(40);

  await page.evaluate(()=>{
    const wav=new Uint8Array(80044),header=new DataView(wav.buffer);
    for(const [offset,value]of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])for(let i=0;i<value.length;i++)wav[offset+i]=value.charCodeAt(i);
    header.setUint32(4,wav.length-8,true);header.setUint32(16,16,true);header.setUint16(20,1,true);header.setUint16(22,1,true);header.setUint32(24,8000,true);header.setUint32(28,16000,true);header.setUint16(32,2,true);header.setUint16(34,16,true);header.setUint32(40,80000,true);
    const audioSrc='data:audio/wav;base64,'+btoa(String.fromCharCode(...wav));
    const cover='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#e4a6b9"/></svg>');
    window.__deadwaxEvents=[];
    window.__update({height:720,reducedMotion:true,showPlayer:true,records:[{id:'own-one',title:'Own record',artist:'First artist',color:'#e4a6b9',cover,audioSrc},{id:'own-two',title:'Second record',artist:'Second artist',color:'#e5c99f',cover,audioSrc}],onSelect:record=>window.__deadwaxEvents.push(record.id)});
  });
  await expect(page.locator('#demo .dw-title')).toHaveText('Own record');
  await page.locator('#demo .dw-disc').press('Enter');
  await expect(scene).toHaveAttribute('data-playing','true');
  assert.equal(await page.locator('#demo audio').evaluate(media=>media.paused),false,'actual PCM media plays');
  await scene.press('ArrowRight');
  await expect(page.locator('#demo .dw-title')).toHaveText('Second record');
  await expect(scene).toHaveAttribute('data-playing','false');
  assert.deepEqual(await page.evaluate(()=>window.__deadwaxEvents),['own-two']);
  await page.evaluate(()=>window.__update({records:[],showPlayer:false}));
  await expect(page.locator('#demo .dw-empty')).toHaveText('No records yet');
  await page.evaluate(()=>window.__update({records:[{id:'single',title:'One record',artist:'Solo',color:'#e4a6b9',cover:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>'}],showPlayer:false}));
  await expect(page.locator('#demo .dw-title')).toHaveText('One record');
  await page.locator('#demo .dw-root').press('ArrowRight');
  await expect(page.locator('#demo .dw-title')).toHaveText('One record');
}
