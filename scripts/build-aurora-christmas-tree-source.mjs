import fs from 'node:fs/promises';
import path from 'node:path';
import {build} from 'esbuild';
import opentype from '../src/lib/AuroraChristmasTree/opentype.mjs';

/** Keep the supplied scene as the source of truth; scope it with LeiBox's native lifecycle. */
export async function buildAuroraChristmasTreeSource(entry) {
  const original = await fs.readFile('public/motion/aurora-christmas-tree-original.html', 'utf8');
  const fontBytes = await fs.readFile('src/lib/AuroraChristmasTree/great-vibes.woff');
  const font = opentype.parse(fontBytes.buffer.slice(fontBytes.byteOffset, fontBytes.byteOffset + fontBytes.byteLength));
  const paths = font.getPaths('Merry Christmas', 0, 0, 120).map(p => p.toPathData(2));
  const bb = font.getPath('Merry Christmas', 0, 0, 120).getBoundingBox();
  const viewBox = `${bb.x1 - 24} ${bb.y1 - 24} ${bb.x2 - bb.x1 + 48} ${bb.y2 - bb.y1 + 48}`;
  const licenses = await Promise.all(['node_modules/three/LICENSE', 'src/lib/AuroraChristmasTree/FONT-LICENSE.txt'].map(f => fs.readFile(f, 'utf8')));
  const notice = '/*! Three.js and Great Vibes license notices:\n' + licenses.join('\n').replaceAll('*/', '* /') + '\n*/\n';
  let css = original.match(/<style>([\s\S]*?)<\/style>/)[1];
  css = css.replaceAll('vw', 'cqw').replaceAll('vh', 'cqh') + `
    .motion-frame{container-type:size;height:var(--motion-height)!important}
    .motion-body{height:100%;background:#02040b}
    #c{width:100%;height:100%;touch-action:none}
    #hud{right:12px;bottom:12px;max-width:calc(100cqw - 24px);flex-wrap:wrap;justify-content:center}
    #hud button{min-height:40px;padding:8px 12px}
    #hud button:focus-visible{outline:2px solid #dbe7ff;outline-offset:1px}
    @media(hover:none){#hud{opacity:1;transform:none}}
    @container(max-width:500px){#sig{width:64cqw;bottom:85px}#code{width:90cqw}#hudZone{height:90px}}
  `;
  const markup = original.match(/<body>([\s\S]*?)<script type="module">/)[1]
    .replace('<canvas id="c" tabindex="0">', '<canvas id="c" tabindex="0" role="img" aria-label="冬夜极光粒子圣诞树，拖动旋转，滚轮缩放">')
    .replace('<div id="err">', '<div id="err" role="status" aria-live="polite">');
  let script = original.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const imports = script.slice(0, script.indexOf('const errBox'));
  script = script.slice(script.indexOf('const errBox'));
  // r185 always uses WebGL2; the old isWebGL2 flag was removed from its capabilities.
  script = script.replace("if (!renderer.capabilities.isWebGL2) errBox.textContent = '此页面需要 WebGL2 支持的浏览器。';", '');
  script = script.replace("window.addEventListener('error', e => { errBox.textContent += (e.message || e) + '\\n'; });", '');
  // Font outlines are resolved at build time so previews and downloads need no remote font or parser.
  const signatureStart = script.indexOf('async function buildSignature()');
  const signatureEnd = script.indexOf('function updateSignature(T)', signatureStart);
  script = script.slice(0, signatureStart) + `
function buildSignature(){
  sigSvg.setAttribute('viewBox',${JSON.stringify(viewBox)});
  let acc=0;
  for(const d of ${JSON.stringify(paths)}){
    if(!d)continue;
    const fill=document.createElementNS(NS,'path');fill.setAttribute('d',d);fill.setAttribute('class','fl');sigFill.appendChild(fill);
    for(const sd of d.split(/(?=M)/).filter(s=>s.trim().length>2)){
      const el=document.createElementNS(NS,'path');el.setAttribute('d',sd);el.setAttribute('class','st');sigStroke.appendChild(el);
      const len=el.getTotalLength();el.style.strokeDasharray=(len+1)+' '+(len+1);el.style.strokeDashoffset=String(len+1);
      sig.segs.push({el,len,start:acc});acc+=len;
    }
    sig.glyphs.push({el:fill,end:acc});
  }
  sig.total=acc;sig.ready=true;
}
buildSignature();
` + script.slice(signatureEnd);
  script = script.replace('scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;', `const room = new RoomEnvironment();
  environmentTarget = pmrem.fromScene(room, 0.04); scene.environment = environmentTarget.texture;
  room.dispose(); pmrem.dispose();`);
  script = script.replace("let T = 0, paused = false, spin = 0;", "let T = options.time ?? (scope.reduced() ? 12 : 0), paused = options.paused ?? scope.reduced(), spin = 0;");
  script = script.replace('  requestAnimationFrame(frame);\n  const dtReal', '  requestAnimationFrame(frame);\n  if (!visible || scope.document.hidden) { last = now; return; }\n  const dtReal');
  script = script.replace('  updateCode(dtReal);', '  updateCode(dt);');
  // A queued RAF timestamp can precede the mount/update clock after shader compilation.
  script = script.replace('Math.min((now - last) / 1000, 0.05)', 'Math.max(0, Math.min((now - last) / 1000, 0.05))');
  // Portrait framing moves the camera farther back; keep the silhouette ring behind it.
  script = script.replace('const nd = fitDistance(w / h);', `const nd = fitDistance(w / h);
  controls.maxDistance = Math.max(48, nd * 1.5);
  const forestScale = Math.max(1, (nd + 12) / 30);
  forest.scale.set(forestScale, 1, forestScale); forestMirror.scale.set(forestScale, -1, forestScale);`);
  script = script.replace('  composer.render();', `  composer.render();
  scope.element.dataset.time = T.toFixed(3);
  scope.element.dataset.paused = String(paused);
  scope.element.dataset.quality = quality;
  if (!painted) { painted = true; scope.element.dataset.motionReady = 'true'; scope.ready(); }`);
  script = script.replace("window.__setT = v => { T = v; };\nwindow.__dbg = { camera, controls };   // debug / recording hook", '');
  const source = `${notice}
import { createSurface } from './motion-runtime';
${imports}
export function mountAuroraChristmasTree(host, options={}){
  const scope=createSurface(host,${JSON.stringify({markup,css,width:entry.canvasWidth,height:entry.canvasHeight,responsive:true})},options);
  const {document,window,requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout,ResizeObserver}=scope;
  let innerWidth=scope.frame.clientWidth,innerHeight=options.height??${entry.canvasHeight};
  let environmentTarget,painted=false,visible=true;
  ${script}
  const resize=()=>{innerWidth=scope.frame.clientWidth;innerHeight=scope.frame.clientHeight;onResize();};
  const observer=new ResizeObserver(resize);observer.observe(scope.frame);
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=performance.now();});intersection.observe(scope.element);
  const originalUpdate=scope.controller.update;
  // Reduced-motion freezes the clock; direct user input can still repaint the scene.
  const repaint=()=>{if(scope.reduced()){director(T,0);sky.position.copy(camera.position);composer.render();}};
  controls.addEventListener('change',repaint);
  for(const button of [document.getElementById('bReplay'),bPause,bQuality])scope.on(button,'click',repaint);
  function update(next){
    options={...options,...next};originalUpdate(next);resize();
    if(next.time!==undefined){T=Math.max(0,next.time);sig.lastState='';resetFireworks();}
    if(next.paused!==undefined)paused=next.paused;
    else if(next.reducedMotion!==undefined)paused=scope.reduced();
    if(next.quality!==undefined&&next.quality!==quality)bQuality.click();
    if(next.code!==undefined&&next.code!==codeOn)bCode.click();
    bPause.textContent=paused?'▶ 继续':'❚❚ 暂停';bPause.classList.toggle('on',paused);
    bPause.setAttribute('aria-pressed',String(paused));
    bQuality.setAttribute('aria-pressed',String(quality==='ultra'));bCode.setAttribute('aria-pressed',String(codeOn));
    last=performance.now();
    repaint();
  }
  update(options);
  scope.on(canvas,'keydown',event=>{if(event.code==='Space'){event.preventDefault();bPause.click();}else if(event.key.toLowerCase()==='r'){document.getElementById('bReplay').click();}});
  scope.on(bPause,'click',()=>bPause.setAttribute('aria-pressed',String(paused)));
  scope.on(bCode,'click',()=>bCode.setAttribute('aria-pressed',String(codeOn)));
  scope.on(bQuality,'click',()=>bQuality.setAttribute('aria-pressed',String(quality==='ultra')));
  let destroyed=false;
  return {...scope.controller,update,destroy(){
    if(destroyed)return;destroyed=true;observer.disconnect();intersection.disconnect();controls.removeEventListener('change',repaint);controls.dispose();
    const geometries=new Set(),materials=new Set(),textures=new Set();
    scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const material of (Array.isArray(object.material)?object.material:[object.material]))if(material)materials.add(material);});
    for(const material of materials){for(const value of Object.values(material))if(value?.isTexture)textures.add(value);for(const uniform of Object.values(material.uniforms??{}))if(uniform?.value?.isTexture)textures.add(uniform.value);material.dispose();}
    geometries.forEach(value=>value.dispose());textures.forEach(value=>value.dispose());
    environmentTarget?.dispose();for(const pass of composer.passes)pass.dispose?.();composer.dispose();renderer.dispose();renderer.forceContextLoss();scope.controller.destroy();
  }};
}
`;
  const standalone = await build({stdin:{contents:source+`
const scene=mountAuroraChristmasTree(document.getElementById('aurora'),{height:innerHeight});
addEventListener('resize',()=>scene.update({height:innerHeight}));
addEventListener('pagehide',()=>scene.destroy(),{once:true});
`,sourcefile:'aurora-christmas-tree.js',resolveDir:path.resolve('.')},bundle:true,write:false,format:'iife',platform:'browser',target:'es2022',minify:true,legalComments:'inline',plugins:[{name:'motion-runtime',setup(b){b.onResolve({filter:/^\.\/motion-runtime$/},()=>({path:path.resolve('src/lib/motion-core/motion-runtime.ts')}));}}]});
  await fs.writeFile('public/motion/aurora-christmas-tree.html',`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>冬夜极光粒子圣诞树</title><style>html,body{margin:0;background:#02040b;overflow:hidden}</style></head><body><div id="aurora"></div><script>${standalone.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`);
  return source;
}
