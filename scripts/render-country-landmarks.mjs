// Offline artwork for CountryMenu. Rebuild with node scripts/render-country-landmarks.mjs.
// Render each moving part separately in the menu's coordinate system. No WebGL at runtime.
import fs from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";

function renderLayers() {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(232 * 5, 124 * 5);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-116, 116, 62, -62, 1, 800);
  camera.position.set(116, 136, 400);
  camera.lookAt(116, 63, 0);
  const sun = new T.DirectionalLight(0xffecd1, 2.45);
  sun.position.set(50, 190, 85);
  sun.target.position.set(167, 34, 0);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left:-112, right:112, top:106, bottom:-106, near:1, far:420 });
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias = .055;
  sun.shadow.bias = -.00015;
  sun.shadow.radius = 2.6;
  const rim = new T.DirectionalLight(0xb9dfff, 2.1);
  rim.position.set(2,2,-2);
  scene.add(sun, sun.target, rim, new T.HemisphereLight(0xfffaff, 0xb0b7db, 1.58));
  const ground = new T.Group();
  scene.add(ground);
  const frames = {}, materials = new Map();
  let seed = 335;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pi = Math.PI;
  const paint = color => {
    if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({ color, roughness:.74, side:T.DoubleSide }));
    return materials.get(color);
  };
  function mesh(parent, shape, color, x, y, z) {
    const m = new T.Mesh(shape,paint(color));
    m.position.set(x,y,z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const cube = new T.BoxGeometry(), sphere = new T.SphereGeometry(1,22,14);
  function box(parent,color,x,y,z,w,h,d) {
    const m = mesh(parent,cube,color,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  function ball(parent,color,x,y,z,w,h=w,d=w) {
    const m = mesh(parent,sphere,color,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  function drum(parent,color,x,y,z,bottom,top,h,n=24) {
    return mesh(parent,new T.CylinderGeometry(top,bottom,h,n),color,x,y,z);
  }
  function beam(parent,color,start,end,r=.35) {
    const a=new T.Vector3(...start), b=new T.Vector3(...end), middle=a.clone().lerp(b,.5);
    const m=drum(parent,color,middle.x,middle.y,middle.z,r,r,a.distanceTo(b),8);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
    return m;
  }
  function part(parent,x,y,z,turn=0,scale=1) {
    const g=new T.Group();
    g.position.set(x,y,z);
    g.rotation.y=turn;
    g.scale.setScalar(scale);
    parent.add(g);
    return g;
  }
  const place=(x,y=124,turn=0,scale=1)=>part(ground,x,(124-y)*1.0165,0,turn,scale);
  function save(key) {
    renderer.render(scene,camera);
    frames[key]=renderer.domElement.toDataURL().split(",")[1];
    ground.traverse(m=>{ if(m.geometry && m.geometry!==cube && m.geometry!==sphere) m.geometry.dispose(); });
    ground.clear();
  }
  const snow=0xf3f3ff, cream=0xffe1ae, honey=0xe89621, dark=0x203346, gold=0xffc655, wood=0x823e2d;
  const red=0xe02c20, jade=0x429a88, tile=0x1d485a, coal=0x203341, trunk=0x694036;
  const every=(n,fn)=>{for(let i=0;i<n;i++)fn(i);};
  const choose=colors=>colors[Math.floor(random()*colors.length)];
  function pine(g,x,y,z,s) {
    const p=part(g,x,y,z,0,s);
    drum(p,trunk,0,3,0,.5,.35,6);
    every(3,i=>drum(p,[0x176261,0x28856d,0x5ba568][i],0,5+3*i,0,4-i*.7,0,8-i,9));
  }
  function blossoms(g,x,y,z,s,palette) {
    const p=part(g,x,y,z,0,s);
    beam(p,trunk,[0,0,0],[0,11,0],.83);
    every(9,i=>{
      const a=i*2.4, dx=Math.cos(a)*6, dy=11+random()*7, dz=Math.sin(a)*5;
      beam(p,trunk,[0,5,0],[dx,dy,dz],.37);
      const color=choose(palette);
      ball(p,color,dx,dy,dz,4,3.9,4.2);
      every(7,()=>ball(p,choose(palette),dx+random()*5-2.5,dy+random()*4-1,dz+2+random()*2,1+random()*1.8));
    });
  }
  function town(g,n) {
    every(n,i=>{
      const x=i*7, h=5+random()*6, c=choose([0xffcb6a,0xe36e4c,cream,0xf5e2db,0x91c7d6]);
      const t=part(g,x,0,random()*3,-.45+random()*.9);
      box(t,c,0,h/2,0,6,h,5.5);
      drum(t,choose([0xb34526,0xae674e,0xe77743]),0,h+1.1,0,5.1,.1,2.7,4).rotation.y=pi/4;
      every(2,k=>box(t,dark,k*2.5-1.2,h-2,2.8,1.1,1.6,.25));
      box(t,wood,0,1.6,2.8,1.6,3.2,.2);
    });
  }

  // Flared, ribbed tile roofs. Curved hip ridges and tiny finials project
  // past the eaves, with pillars, beams and railings in separate depth planes.
  function roof(g,w,y,color,curve) {
    const h=w*.215;
    every(4,k=>{
      const face=part(g,0,y,0,k*pi/2);
      const point=(u,v)=>{
        const r=w*(.5-.32*v);
        return [u*r,h*(v*v*.7+v*.3)+curve*(1-v)*Math.pow(u,4),r];
      };
      const vertices=[];
      every(20,i=>{
        const u=i/10-1;
        every(5,j=>{
          const v=j/5, a=point(u,v), b=point(u+.1,v), c=point(u+.1,v+.2), d=point(u,v+.2);
          vertices.push(...a,...b,...d,...b,...c,...d);
          if (i===0 || i%2===0) beam(face,i===0?gold:0x385160,a,d,i===0?.32:.15);
        });
        beam(face,gold,point(u,0),point(u+.1,0),.38);
      });
      const sheet=new T.BufferGeometry();
      sheet.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
      sheet.computeVertexNormals();
      mesh(face,sheet,color,0,0,0);
      ball(face,gold,-w*.5,curve+.38,w*.5,.6,.85,.6);
      if (curve > 2) {
        // Small brass bells hang free from the upturned corner of each eave.
        const x=-w*.5+.6,z=w*.5-.4;
        drum(face,wood,x,curve-1,z,.14,.14,2);
        drum(face,honey,x,curve-2.5,z,.74,.26,1.2);
        ball(face,gold,x,curve-3.25,z,.27);
      }
    });
  }
  function pagoda(p,levels,w,japan) {
    box(p,0xbec1bb,0,2,0,w*.82,4,w*.82);
    let y=4;
    every(levels,i=>{
      const span=w*(1-i*.078), width=span*.56, h=span*.31;
      box(p,japan?0xffedca:0x8a241e,0,y+h/2,0,width,h,width);
      every(4,k=>{
        const side=part(p,0,y,0,k*pi/2);
        every(7,j=>{
          const x=width*(j/6-.5);
          box(side,red,x,h/2,width/2+.4,.85,h,1.1);
          if (j<6) {
            const center=x+width/12;
            box(side,japan?dark:0xffb338,center,h*.63,width/2+.12,width/9,h*.38,.3);
            if (!japan) {
              box(side,wood,center,h*.63,width/2+.33,.23,h*.38,.22);
              box(side,wood,center,h*.68,width/2+.33,width/9,.32,.22);
            }
          }
          box(side,red,x,1.3,width*.69,.6,3,.7);
        });
        box(side,gold,0,2.7,width*.7,width*1.47,.45,.5);
        box(side,0xae281c,0,h-.7,width*.55,width*1.35,1.3,1.9);
      });
      box(p,0xc53216,0,y,0,width*1.48,1.5,width*1.48);
      roof(p,span,y+h,japan?coal:tile,japan?1.8:3.6);
      y+=h+span*.12;
    });
    drum(p,gold,0,y+5,0,1.1,.3,12);
    every(5,i=>ball(p,honey,0,y+i*1.4+3,0,1.7-i*.24,.44));
    ball(p,gold,0,y+11,0,.8,1.5);
  }
  function mountain(p,base,height,color,jagged) {
    const shape=new T.CylinderGeometry(.05,base,height,24,12,true);
    const pos=shape.attributes.position;
    for(let i=0;i<pos.count;i++) {
      const y=pos.getY(i), x=pos.getX(i), z=pos.getZ(i), u=y/height+.5;
      const ripple=.09*Math.sin(x*3+z*1.3)+.03*Math.sin(z*8+x*2);
      const swell=1+ripple*jagged+u*(2-jagged);
      pos.setXYZ(i,x*swell+Math.sin(u*6)*base*.085,y+Math.sin(z+x)*jagged*.8,z*swell);
    }
    shape.computeVertexNormals();
    mesh(p,shape,color,0,height*.5,0);
  }
  const grove=[0x356f4b,0x68a45c,0x8bbb56,0x3f8970];
  const cherry=[0xff9cad,0xffcdd1,0xf57598,0xffacbf,0xffe5d7];
  {
    every(6,i=>mountain(place(119+i*25,131),13+random()*9,[18,42,29,52,76,47][i], [0xb6dcd3,0x75b7ad,0x54938c][i%3],.65));
    save("zh/hills");
    pagoda(place(179,119,-.39,.91),5,44,false);
    paint(0xffb338).emissive.setHex(0xff8b26).multiplyScalar(.64);
    save("zh/temple");
    const p=place(132,124);
    every(7,i=>{const y=Math.abs(i-3)*4;ball(p,0x257064,i*16,-6,0,17,y+13,7);pine(p,i*16,y+1,2,.85);});
    blossoms(p,83,9,3,.92,[0xb93427,0xe95b28,0xf19c27]);
    blossoms(p,24,4,4,.66,grove);
    save("zh/front");
    paint(0xfc5a1c).emissive.setHex(0xff4008).multiplyScalar(.48);
    [[216,58,1.15],[131,43,.79],[221,22,.51],[143,76,.56]].forEach(([x,y,s],i)=>{
      const p=place(x,y,0,s);
      ball(p,red,0,0,0,7,8,7);
      every(10,j=>{
        const g=part(p,0,0,0,j*pi/5);
        ball(g,0xfc5a1c,0,0,4.1,2.35,7.6,3.4);
        beam(g,honey,[0,-7,2.4],[0,-11,1.9],.26);
        for (const sign of [-1,1]) {
          beam(g,honey,[0,sign*7.2,3.4],[0,sign*4,6.45],.15);
          beam(g,honey,[0,sign*4,6.45],[0,0,7.5],.13);
        }
      });
      for(const y of [-7.5,7.5])drum(p,gold,0,y,0,3.4,3.4,1.7);
      drum(p,red,0,-12,0,1.6,.6,7);
      ball(p,gold,0,-9,0,1);
      save("zh/lantern"+i);
    });
  }
  {
    const p=place(173,122);
    ball(p,0xf96a51,28,80,-20,16,16,1);
    mountain(p,56,65,0x4b83bd,1.35);
    const top=part(p,0,40,0);
    mountain(top,26,25,snow,1.3);
    every(13,i=>drum(top,snow,0,-1,0,0,3,random()*13+5,5).position.set(Math.cos(i)*20,-1,Math.sin(i)*20));
    save("ja/fuji");
    const trees=place(118,121);
    every(30,()=>pine(trees,random()*118,random()*7,random()*12,.8+random()*1.6));
    save("ja/trees");
    pagoda(place(207,116,.36,.78),5,34,true);
    save("ja/pagoda");
    const gate=place(160,116,-.22);
    for (const x of [-11,11]){
      drum(gate,red,x,14,0,1.65,1.35,28);
      drum(gate,dark,x,2,0,1.8,1.8,4);
    }
    box(gate,red,0,21,0,32,1.9,2);
    box(gate,red,0,26,0,36,2.4,2.5);
    box(gate,wood,0,24,0,4,5,1.4);
    box(gate,gold,0,24,1.5,2.5,4,.5);
    box(gate,coal,0,28,0,32,1.8,3.3);
    for(const side of [-1,1])box(gate,coal,side*17,28.6,0,7,1.8,3.3).rotation.z=.22*side;
    save("ja/torii");
    const p2=place(125,117);
    blossoms(p2,100,0,1,1.75,cherry);blossoms(p2,63,1,2,.74,cherry);blossoms(p2,4,0,0,.85,cherry);
    save("ja/sakura");
  }

  // Manhattan, with stepped crowns, setbacks and a separate copper statue.
  {
    const city=place(120,120,-.08);
    function building(x,w,h,c,z) {
      const p=part(city,x,0,z,-.35);
      box(p,c,0,h/2,0,w,h,w*.66);
      for(const k of [0,1]){
        const side=part(p,0,0,0,-k*pi*.5);
        const span=k?w*.66:w;
        every(Math.floor(h/4),i=>every(Math.floor(span/3),j=>
          box(side,choose([0x5683a5,0x49739b,0x97bbd6,0xeac882]),j*3-span/2+1.8,4*i+1.8,(k?w:w*.66)/2,1.6,2.35,.25)));
      }
      box(p,snow,0,h,0,w+.4,1,w*.66+.4);
      box(p,c,0,h+2,0,w*.66,4,w*.5);
    }
    [[6,10,26,0x759bb2],[18,12,46,0xbdd6da],[36,18,64,0x78a6cf],[75,14,44,0x6b9db8],[98,13,62,0x91b9d6],[112,10,39,0xbfdbe3]].forEach(v=>building(...v,-10));
    building(56,18,75,0xe2bf8a,0);
    for(let i=0;i<3;i++) box(city,cream,56,80+i*4,0,10-i*3,4,8-i*2).rotation.y=-.35;
    drum(city,snow,56,95,0,.8,.15,16);
    save("en/towers");
    every(12,i=>{
      const p=place(109+i*11,120,-.4),h=7+random()*19;
      box(p,choose([0xa9543e,0xb57355,0xedbd91,0x688697]),0,h/2,0,10,h,6);
      for(let k=2;k<h;k+=3)every(3,j=>box(p,dark,j*3-3,k,3,1.5,1.8,.3));
      box(p,wood,0,h,0,10.6,1,7);
    });
    save("en/street");
    const p=place(203,119,.36);
    for(const [h,r] of [[2,15],[5,13],[9,10],[15,9],[18,11]])box(p,0xb99677,0,h,0,r*1.5,4,r*1.25);
    every(6,i=>box(p,wood,i*2.5-6.25,12,5.65,1.35,3.2,.45));
    const copper=0x4ca38f;
    drum(p,copper,0,32,0,8,4,26,14);
    every(9,i=>beam(p,i%2?jade:copper,[(i-4)*1.7,20,3+Math.cos(i-4)*1.3],[(i-4)*1.35+1,41+i*.6,2.5],.9));
    ball(p,copper,0,44,0,6.3,5,4);
    ball(p,copper,0,51,0,3.9,5,3.7);
    ball(p,0x64b8a8,0,51,3.15,2.45,3,1);
    drum(p,jade,0,53,0,5,4.2,2);
    every(7,i=>{const a=i*.48-1.44;beam(p,copper,[Math.sin(a)*3,52+Math.cos(a)*3,0],[Math.sin(a)*11,52+Math.cos(a)*11,0],.62);});
    beam(p,copper,[-4,44,0],[-10,59,0],2.3);
    beam(p,copper,[-10,59,0],[-12,68,0],1.5);
    drum(p,tile,-12,69,0,1.4,3,4);
    ball(p,gold,-12,74,0,1.9,3.7);
    box(p,0x317a76,6,40,2,5.5,11,3).rotation.z=-.45;
    beam(p,copper,[6,44,1],[8,36,3],1.82);
    beam(p,copper,[8,36,3],[3,40,5],1.5);
    every(4,i=>beam(p,0x72b59d,[-5,46-i*1.6,3],[4-i,39-i*1.3,4],.58));
    save("en/liberty");
  }
  {
    every(4,i=>{
      const p=place(123+i*34,130),h=[53,75,96,74][i];
      mountain(p,44,h,0x879fc2,1.3);
      mountain(part(p,0,h*.67,0),18,h*.33,snow,1.45);
    });
    save("de/alps");
    const p=place(119,126);
    ball(p,0x659546,61,-4,0,71,28,12);
    every(40,()=>{ const x=random()*126;pine(p,x,5+Math.sin(x/40)*11,random()*9,random()*1.45+.65); });
    save("de/hill");
    const castle=place(185,107,-.28);
    function turret(x,y,z,h,r) {
      drum(castle,0xf5dac3,x,y+h*.5,z,r,r,h);
      for(const level of [h-7,h-2,h])drum(castle,stone,x,y+level,z,r+.65,r+.5,1.4);
      drum(castle,0x38577f,x,y+h+2.1*r,z,r*1.35,.1,4.2*r);
      ball(castle,gold,x,y+h+4.2*r,z,.75);
      every(4,i=>{for(let j=7;j<h-4;j+=7)box(castle,coal,x+Math.sin(i*1.57)*r,y+j,z+Math.cos(i*1.57)*r,1.6,3,.98);});
    }
    box(castle,cream,0,15,0,39,30,14);
    box(castle,0xfaf1dc,1,27,-5,24,31,13);
    drum(castle,0x324862,0,45,-6,17,4,9,4).rotation.y=pi/4;
    every(6,i=>every(3,j=>box(castle,0x455862,i*6-15,7+j*8,7,2.2,4,.4)));
    const stone=0xd9aa80;
    turret(-18,0,3,33,4.4);turret(-8,9,-4,44,3.3);turret(13,0,-4,58,5.7);turret(19,0,6,31,4.5);turret(4,0,8,29,3.5);
    box(castle,red,17,82,-4,8,3,.4);
    for(const x of [-32,-21,18,24,28])pine(castle,x,-9,12,.85+random());
    save("de/castle");
  }
  {
    const church=place(201,118,-.35);
    const sand=0xd29a60;
    box(church,sand,0,15,0,43,29,15);
    const cupola=(x,z,h,r,top)=>{
      const p=part(church,x,9,z);
      drum(p,0xf1c18b,0,h/2,0,r+1,.85,h,14);
      every(7,j=>{
        const y=h*(.26+.09*j), rr=(r+1)*(.74-.09*j)+.65;
        drum(p,sand,0,y,0,rr+.34,rr+.1,.85);
        every(6,k=>{const a=pi*k/3;const l=box(p,wood,Math.sin(a)*rr,y+1.8,Math.cos(a)*rr,1.2,2.4,.53);l.rotation.y=a;});
      });
      ball(p,top,0,h,0,1.85,2.9);drum(p,gold,0,h+3,0,.9,.2,3);
    };
    cupola(0,-7,85,7.3,gold);box(church,honey,0,102,-7,8,1.65,1.5);
    box(church,honey,0,101,-7,1.65,11,1.5);
    for(const s of [-1,1]){
      cupola(s*15,-8,69,4.5,jade);cupola(s*20,5,57,4,red);cupola(s*10,5,64,4.4,gold);
    }
    drum(church,honey,0,30,10,13,1,29,6);
    const rose=part(church,0,31,19);
    ball(rose,wood,0,0,0,6.4,6.4,1.1);
    every(10,i=>{
      const petal=part(rose,0,0,1);
      petal.rotation.z=i*pi/5;
      ball(petal,i%2?0x2c88a5:0x8bd8c7,0,3.7,0,.92,1.9,.58);
      ball(petal,cream,0,6.2,0,.55);
    });
    ball(rose,gold,0,0,1,1.6);
    every(5,i=>{
      const x=i*7.2-14.4,h=14-Math.abs(i-2)*2;
      box(church,wood,x,h/2,10,4.4,h,3);
      ball(church,wood,x,h,10,2.2,3.8,1.5);
      drum(church,cream,x-3.6,10,11,.9,.35,20);
    });
    save("es/sagrada");
    const hill=place(96,127);
    ball(hill,0xd89c41,55,-6,0,65,23,20);ball(hill,0xc4772e,118,-1,3,46,20,13);
    town(part(hill,89,6,10),8);
    for(const x of [36,54,57,80,83,119,131]) {
      const y=x>92?10:5;
      drum(hill,wood,x,y,7,.53,.3,9);
      ball(hill,0x678149,x,y+6,7,1.75,4+x%5,1.7);
    }
    every(80,i=>{
      const x=26+i*29%64;
      ball(hill,i%3?0xf9bb29:0xcd381e,x,3+Math.sin(i*11)*2.7,12,.57,.65,.48);
    });
    save("es/land");
    for(const [x,y,r,scale] of [[174,94,7.5,1],[149,102,7,.7]]){
      const p=place(x,y,0,scale);
      drum(p,0xf9ecd4,0,-11,0,r,r*.7,24);
      drum(p,0xbf4023,0,5,0,r*.99,0,10);
      box(p,wood,0,-6,r*.8,2,3,.6);box(p,wood,1,-17,r,3.5,7,1);
    }
    save("es/mills");
  }

  {
    const p=place(95,123);
    town(part(p,0,5,0,0,1.15),18);
    save("tr/back");
    const mosque=place(172,113,-.21);
    const dome=(x,y,z,s)=>{
      const p=part(mosque,x,y,z,0,s);
      drum(p,0xecd2ab,0,9,0,15,15,18);
      drum(p,0xe6c193,0,18,0,16,16,1.6);
      ball(p,0x529caa,0,18,0,15,12,15);
      drum(p,gold,0,32,0,.85,0,7);
      every(22,i=>{ const q=part(p,0,0,0,i*pi/11);box(q,0x325164,0,12,15,1.65,4,.4);ball(q,0x325164,0,14,15,.87,1.4,.3); });
    };
    dome(0,0,0,1.25);dome(-15,-1,5,.75);dome(16,-1,5,.76);dome(0,-2,14,.8);
    for(const x of [-24,-15,15,24]){
      const p=part(mosque,x,0,x%2?-10:7,0,x%2?1.17:1);
      drum(p,cream,0,24,0,1.9,1.1,48);
      drum(p,tile,0,54,0,1.7,.1,13);
      every(3,i=>drum(p,0xd7a866,0,27+i*8,0,1.9,2.3,1.8));
      ball(p,gold,0,61,0,.6);
    }
    save("tr/mosque");
    const t=place(217,112);
    drum(t,0xd6a273,0,19,0,7,6.6,38);
    drum(t,wood,0,35,0,9,9,2);
    drum(t,0x485569,0,51,0,9,0,25);
    every(14,i=>{const p=part(t,0,0,0,pi*i/7);for(const y of [22,31,38])box(p,dark,0,y,6.7,1.5,3,.6);});
    save("tr/tower");
    town(place(107,118,-.04),20);
    save("tr/houses");
    [[138,53,.97,0xf73d18],[222,24,.54,honey],[170,33,.44,0x2aada6]].forEach(([x,y,s,c],i)=>{
      const p=place(x,y,-.3,s);
      drum(p,wood,0,-15,0,2.4,2.7,3.2);
      drum(p,c,0,-6,0,3.4,10,11);
      ball(p,c,0,2,0,10.5,11,10.5);
      every(14,j=>{
        const q=part(p,0,0,0,j*pi/7);
        ball(q,j%2?c:cream,0,2,5.7,2.4,10.6,5.2);
        if(j%2)beam(q,wood,[0,-14,2],[0,-10,3],.15);
      });
      drum(p,honey,0,-10,0,3.5,4.5,2);
      save("tr/balloon"+(i+1));
    });
  }
  {
    const p=place(155,120);
    mountain(p,24,68,0x8fa49a,.48);
    beam(p,dark,[-38,2,3],[-7,67,3],.3);
    box(p,0xdcd4b8,-6,67,2,6,3,4);
    save("pt/sugarloaf");
    mountain(place(191,119),50,50,0x458872,.74);
    save("pt/corcovado");
    const c=place(193,74,.28);
    const marble=0xc0ced2;
    box(c,0x526775,0,6,0,15,1.2,10);
    box(c,0x82796f,0,3,0,17,6,10);
    drum(c,marble,0,19,0,7,4.5,29,15);
    for(const side of [-1,1]){
      const sleeve=drum(c,marble,side*13,31,0,4.6,2,20);
      sleeve.rotation.z=side*-1.42;
      ball(c,marble,24*side,32.5,0,3.5,1.4,1.5);
      beam(c,0x869da6,[side*3,27,2],[side*20,30.6,1.1],.91);
      beam(c,0xdee8e8,[side*2,32,3],[side*19,33,1.1],.86);
      beam(c,0x8ea8ad,[side*5.8,7,2],[side*5,30,1.6],1.5);
      every(4,i=>beam(c,0xcdd8d7,[side*(i+1.5),8,4.6],[side*(i*.64+.82),30,3.69],.62));
    }
    ball(c,marble,0,37,0,3.4,5,3.7);
    ball(c,0x819599,0,38,-.9,3.65,4.3,3.5);
    ball(c,0xe0e6e3,0,37,3,2.2,3,.88);
    beam(c,0xa9b9bd,[-2,31,4.7],[4,23,4.4],.68);
    beam(c,0xf3f1ea,[-3,31,4.7],[3,23,4.4],.62);
    save("pt/christ");
    const q=place(150,117);
    for(let j=0;j<3;j++)town(part(q,j%2*6,12-j*6,j*5,.05,.76),16);
    save("pt/town");
    for(const [x,s] of [[154,.67],[215,1.25],[227,.88]]){
      const palm=place(x,122,0,s);
      drum(palm,wood,0,13,0,1.2,.45,26).rotation.z=.08;
      every(12,i=>{
        const f=part(palm,-1,25,0,i*pi/6);
        const bend=random()*1.25;
        every(6,k=>{const leaf=ball(f,i%2?0x3b914e:0x84b639,0,bend*k-k*k*.2,k*1.75,1.3,.56,2.4);leaf.rotation.x=k*.2-bend*.4;});
      });
    }
    save("pt/palms");
  }
  renderer.dispose();
  return frames;
}

const browser = await chromium.launch({ channel:"chrome", headless:true });
try {
  const page = await browser.newPage();
  const three = await build({stdin:{contents:'export * from "three"',resolveDir:process.cwd()}, bundle:true,write:false,format:"iife",globalName:"THREE"});
  await page.addScriptTag({content:three.outputFiles[0].text});
  const frames = await page.evaluate(renderLayers);
  const result = {};
  for (const [id,base64] of Object.entries(frames)) {
    const layer = await sharp(Buffer.from(base64,"base64")).resize(696,372).webp({quality:92,alphaQuality:95,effort:5}).toBuffer();
    result[id]="data:image/webp;base64,"+layer.toString("base64");
  }
  await fs.writeFile("src/lib/motion-core/country-menu/landmarks.mjs",
    "// Generated by scripts/render-country-landmarks.mjs\nexport const landmarks = "+JSON.stringify(result,null,2)+";\n");
  console.log("Rendered",Object.keys(result).length,"layers");
} finally {await browser.close();}
