import { landmarks } from "./landmarks.mjs";

// Moving vehicle layers and animation strips for the 232 × 124 stage.
const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const group = (x: number, y: number, content: string, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
const path = (color: string, d: string) => `<path fill="${color}" d="${d}"/>`;
const box = (color: string, x: number, y: number, w: number, h: number, r = 0) =>
  `<rect fill="${color}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const oval = (color: string, x: number, y: number, rx: number, ry = rx) =>
  `<ellipse fill="${color}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const colors = {
  gold: ["#fff1ad", "#ffc04a", "#bb572a"], jade: ["#b8eed7", "#6ab6a2", "#226677"],
  red: ["#ffaf73", "#f34631", "#a00d29"], ocean: ["#c5f4fa", "#6dceea", "#3191b3"],
  snow: ["#ffffff", "#dae5fa", "#8597c2"],
  coral: ["#fff1f2", "#ffafc4", "#d74572"],
  slate: ["#b2d4e7", "#6388ae", "#36476e"], roof: ["#6191aa", "#244363", "#16223c"],
};
type Color = keyof typeof colors;
const fill = (name: Color) => `url(#${name})`;
function image(body: string, width = 232, height = 124) {
  const defs = Object.entries(colors).filter(([id]) => body.includes(`url(#${id})`)).map(([id, [a, b, c]]) =>
    `<linearGradient id="${id}" x1="0" x2="85%" y1="0" y2="100%"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
  ).join("");
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width*3}" height="${height*3}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs>${body}</svg>`);
}
const jade = fill("jade"), roof = fill("roof"), red = fill("red"), gold = fill("gold"), snow = fill("snow"), slate = fill("slate"), pink = fill("coral");
const road = () => box(slate,0,116,232,8)+box("#f2d6ac",0,116,232,1.3)+repeat(24,i=>box("#fff6c7",i*10,120,6,.7));
function car(taxi: boolean, far = false) {
  const body = taxi ? "M-14 5L-9 3 -6-1H5L9 3 14 4 14 8H-14Z" :
    "M-14 7Q-13 4 -10 4Q0-10 9 3Q14 3 14 8H-14Z";
  return group(118,far?110:113,oval("#14214055",0,9,14,1.4)+path(taxi?gold:red, body) +
    path(roof,"M-8 3 -5 0 -1 0V3ZM.2 0H4L8 3H.2Z") +
    box("#ffffff70",-13,4,26,.6)+box("#ffe37c",far?-14:12,5,2,1.5,.7) +
    (taxi?box("#ffec96",-2,-3,5,2,.6) + repeat(6,i=>box(roof,i*1.55-5,5+i%2,1.5,1)):"")+
    repeat(2,i=>oval("#1f3040",i*15-7.5,8,2.5)+oval(snow,i*15-7.5,8,1.3)),far?.8:1);
}
const sails = (x: number,y: number,s:number) => group(x,y,repeat(4,i=>
  `<g transform="rotate(${i*90+22})">${box("#694436",-.5,-16,1,16)}${box("#b6855f",0,-16,3.5,10)}${repeat(4,j=>box("#ffdda1",.6,-15+j*2.4,2.2,1.5))}</g>`)+oval(gold,0,0,2),s);
const layers: Record<string, () => string> = {
  "zh/mist":()=>`<defs><linearGradient id="haze"><stop stop-color="#d2efdc" stop-opacity="0"/><stop offset=".56" stop-color="#f3fff7" stop-opacity=".8"/><stop offset="1" stop-color="#e7fbf1" stop-opacity="0"/></linearGradient></defs>`+
    path("url(#haze)","M105 91Q112 87 127 89Q136 84 143 89Q153 86 172 91Z M185 74Q191 72 201 72Q207 68 215 72Q230 70 247 74Z M179 79Q195 77 225 79Z"),
  "ja/track": () => box("#5e636f",0,120,232,4)+repeat(42,i=>box("#302f3e",6*i,122,4,2))+box(snow,0,120,232,.85),
  "ja/train": () => group(138,109,
    path(snow,"M-127 0H7Q17 0 34 10H-127Z")+box("#237bca",-127,7,154,1.5)+
    repeat(23,i=>box(roof,-125+i*6,2,4,2.5,.8))+path(roof,"M13 1H17L25 6H18Z")+
    repeat(3,i=>box("#687689",-20-i*42,0,.6,9)+box("#7c95ae",-24-i*42,.5,3,8,.5)+box("#d7e8fa",-23.7-i*42,1,2.3,6,.45))),
  "en/road":road, "en/cab1":()=>car(true), "en/cab2":()=>car(true,true),
  "de/road":road,"de/beetle":()=>car(false),
  "es/sails0":()=>sails(174,94,.87),"es/sails1":()=>sails(149,102,.56),
  "tr/ferry":()=>group(145,111,
    path(roof,"M-23 5H25L18 12H-19Z")+box(snow,-16,-5,30,10)+box(red,-18,0,35,1)+box(roof,-8,-9,4,5)+
    repeat(7,i=>box(slate,i*4-14,2,2,2)+box(roof,i*4-14,-4,2.4,2.5))+path("#e2fffe","M-35 10L-20 9L-9 11L17 11L26 9L22 12L-31 12Z")+
    repeat(4,i=>box("#ffffffae",-30-i*5,9+i*.7,4+i*2,.65))+
    box(roof,10,-14,.75,10)+box(red,6,-14,4,3)),
  "pt/car":()=>group(126,107,box(red,-5,0,10,7,2)+box(roof,-4,1,8,3,1)+box(roof,0,-7,1,7)+box("#fff9",-4,5,8,.7)),
};

function sheet(name: string) {
  if (name === "sea") {
    return image(repeat(24, i => group(0, 8*i,
      box(fill("ocean"),0,0,232,8) + repeat(34,k=>box("#ffffff99", (k*37+i*2)%232, 1+k%6, k%9+2,.6,.3)))),232,192);
  }
  const bird = ["gull","macaw","pigeon","crane"].includes(name);
  const count = bird ? 16 : 24;
  const frames = repeat(count,i=>{
    const angle = i/count*Math.PI*2;
    if (name === "crane") {
      const y = 9 * Math.cos(angle);
      return group(i*24+12,12,
        path("#324756", `M-3 0 Q1 ${y*.6} 6 ${y*.8} L2 1Z M-3 0L-12 1L-4 1.4Z`)+
        path(snow,"M-7 1Q-2-2 2 0L7-2 8-1Q-1 5-7 1Z")+
        path(slate,`M2 1 Q-2 ${y*1.4} -10 ${y} L-5 ${y*.36}L-7 ${y*.4}L-3 1Z`)+
        path("#233c4b",`M-10 ${y} L-5 ${y*.36}L-7 ${y*.4}L-4 ${y*.16}L-5 ${y*.66}Z M1 0L7-2L8-1L2 1Z`)+
        oval(red,7,-2,1.25,.86)+path(gold,"M8-2L12-1.5L8-1Z"));
    }
    if (bird) {
      const color = name === "macaw" ? red : name === "gull" ? snow : slate;
      const dy = Math.round(Math.cos(angle)*10);
      return group(i*24+12,12,path(color,"M-11-1 -4 1Q1 5 7 0L11-1 8-2Q6-5 4-2L1 0Z")+
        path(name==="macaw"?gold:roof,`M-2 0 Q0 ${dy} 8 ${dy*.75} L3 0Z`)+
        path(name === "macaw" ? jade : color,`M3 0 Q-3 ${dy} -10 ${dy*.7}L-4 ${dy*.45} -7 ${dy*.4} -3 2Z`)+
        path(gold,"M8-2 12-1 8 0Z")+oval("#1a2632",7,-2,.55));
    }
    return `<g transform="translate(${24*i+12} 12) rotate(${i*15}) scale(${Math.cos(angle)} 1)">`+
      path(name==="leaf" ? gold : name==="rose" ? red : pink, name==="leaf" ?
        "M0 10-2 4-9 0-6-1-7-6-2-4 0-11 3-5 8-6 6 0 10 2 2 5Z" :
        "M0 10Q-14-1-4-10L0-6 4-10Q14-1 0 10Z")+"</g>";
  });
  return image(frames,count*24,24);
}

// Only build the selected (or hovered) set. Reuse it across visits and instances.
const sources = new Map<string,string>();
export function artwork(id:string) {
  const existing = (landmarks as Record<string,string>)[id] ?? sources.get(id);
  if (existing) return existing;
  const render = layers[id];
  const src = render ? image(render()) : sheet(id.split("/")[1]);
  sources.set(id,src);
  return src;
}
