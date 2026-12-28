import { flow } from "./flow.mjs";

const y = value => "translateY(" + value + "%)";
const scale = value => "scale(" + value + ")";
const move = (x, y) => "translate(" + x + "px," + y + "px)";

export function scatter({ root, track }) {
  const rail = root.querySelector(".sentence");
  const width = root.querySelector(".stage").clientWidth || 1;
  const length = Math.max(1, rail.offsetWidth || width * 2.75);
  // The camera pauses twice. Resolve individual letters against its position,
  // so the unsettled group stays at the leading edge, even after a resize.
  const travel = [[0,0],[5,.001],[10,.02],[15,.082],[20,.128],[27,.164],[31,.175],
    [38,.206],[44,.249],[49,.32],[53,.355],[60,.389],[65,.406],[73,.435],
    [78,.473],[84,.53],[94,.566],[104,.606],[111,.65],[118,.72],[126,.774],
    [131,.803],[137,.826],[142,.866],[150,.94],[159,.986],[170,1]];
  const distance = length / width - .231;
  track(".ribbon", "transform", flow([[0,0],[6,-3],[11,-30],[15,-55]], y));
  track(rail, "transform", flow(travel, p =>
    "translate(calc(" + (81.3 + 23.1*p) + "cqw - " + (p*100) + "%), -51%)"));
  const arrival = x => {
    const i = travel.findIndex(([,p]) => p >= x);
    if (i <= 0) return i === 0 ? 0 : 160;
    const [a,v] = travel[i-1], [b,w] = travel[i];
    return a + (b-a)*(x-v)/(w-v);
  };
  const letters = [...rail.children];
  const positions = letters.map((el,i) => el.offsetLeft/width || (i/letters.length)*length/width);
  letters.forEach((el,i) => {
    if (!el.textContent.trim()) return;
    const center = Math.min(165, Math.round(arrival((positions[i] + .027) / distance)));
    const h = [0,.29,.16,-.2,-.44,.15,.55,-.96,-1,.88,-.7,-.87,.51,-.34,.8][i%15];
    const tilt = Math.sin(3+i*4.35)*18;
    const rest = [0,.036,-.041,.02,-.055,.048,-.03][i%7];
    const steps = [[-24,h*1.42,tilt*1.4],[-12,h,tilt],[-5,.47*h,tilt*.42],
      [3,rest*1.6,tilt*.16],[10,-rest,tilt*-.1],[21,rest*.65,tilt*.065],[36,0,0]];
    const pose = (v,a) => "translateY(" + (100*v) + "%) rotate("+a+"deg)";
    // The final word is still in the wave as it crosses the right edge.
    const tail = i - (letters.length - 5);
    const rows = steps.map(([f,v,a])=>[f+center,v,a]);
    if (tail >= 0) {
      while (rows.at(-1)[0] >= 151) rows.pop();
      const v = [-.18,-.1,.025,.25,.37][tail], a = [-5,3,6,8,10][tail];
      rows.push([157,v*1.15,a*1.2],[170,v,a]);
    }
    track(el,"transform",flow(rows,pose).filter(([f])=>f>=0 && f<=172));
  });
  track(".signature","opacity",[[11,0],[20,.5]]);
}

export function flicker({ root, track }) {
  track(".cities-page", "transform", flow([[0,0],[4,-3],[10,-11],[16,-18],[24,-23],
    [29,-28],[35,-31],[42,-36],[46,-39],[51,-49],[58,-55],[66,-59],
    [72,-66],[79,-75],[85,-81],[94,-92],[100,-97],[107,-98]], y));
  const peaks = [1,5,10,17,23,32,38,43,47,51,57,62,69,75,81,91,97,103];
  root.querySelectorAll(".locations span").forEach((word, i) => {
    const t = peaks[i], span = i>=15 ? 22 : 16;
    const stops = [[-span,0],[-.78*span,.09],[-.61*span,.21],[-.5*span,.18],
      [-.25*span,.63],[-2,.86],[0,1],[2,.85],[4,.9],[.48*span,.46],
      [.7*span,.21],[.93*span,.068],[1.13*span,0]];
    const points = flow(stops.map(([n,a])=>[n+t,a]));
    // The recording starts and ends in the middle of the wave.
    const sampled = [0,110].map(f => {
      const n=(f-t)/span;
      return Math.max(0,1-Math.abs(n)*(n<0?1.45:.99));
    });
    track(word,"opacity",[[0,i<3?[.7,.91,.58][i]:i===3?.26:0],
      ...points.filter(([f])=>f>0&&f<108),[110,i>=14?[.21,.88,1,.77][i-14]:sampled[1]]]);
  });
}

export function headline({ track }) {
  // The mask and the imagery have independent scales. The image underneath
  // keeps moving while the counterforms reveal a much smaller headline.
  track(".aperture", "transform", flow([[0,129],[4,68],[7,37],[10,25],[13,18],[16,14.7],
    [20,12],[24,10.35],[25,9.45],[26,7.6],[27,5.25],[28,3.15],[29,1.72],[31,1.02],[33,1]],scale));
  track(".texture img:first-child","transform",flow([[0,1.55,-8,-13],[14,1.37,-2,-4],[34,1.05,0,0]],
    (s,x,v)=>"translate("+x+"%,"+v+"%) scale("+s+")"));
  track(".texture img:nth-child(2)","transform",flow([[0,1.56,0],[30,1,-35]],(s,x)=>"translateX("+x+"%) scale("+s+")"));
  track(".texture","opacity",flow([[0,1],[14,.94],[26,.72],[31,.33],[38,.72],[48,1]]));
  track(".tint","opacity",flow([[28,0],[33,.12],[41,.88],[48,1]]));
  track(".sub,.eyebrow","opacity",flow([[45,0],[51,.5],[56,1]]));
  track(".info","opacity",flow([[60,0],[66,.65],[73,1]]));
  track(".lockup","transform",flow([[59,0],[64,-3.7],[70,-10],[77,-13.6],[82,-16.7],[89,-19.9],[95,-20.9]],y));
}

export function fly({ track }) {
  track(".prior","opacity",[[0,.048],[11,0]]);
  // Aim at the crossbar, not the letter's bounding box. Its inner edge
  // reaches the top and bottom before the next section becomes visible.
  track(".zoom","transform",flow([[0,71,.86],[5,58,.87],[10,18,.92],[13,0,.98],[15,0,1.08],
    [17,0,2.16],[19,0,4.4],[22,0,7.9],[25,0,10.8],[28,0,13.1],
    [33,0,15.4],[39,0,19],[43,0,23],[46,0,30.5],[49,0,47],[51,0,65],[53,0,83],[55,0,109]],
    (v,s)=>"translateY("+v+"px) scale("+s+")"));
  track(".zoom","color",[[0,"#5446bc"],[14,"#2517be"],[26,"#1c166b"],[42,"#171458"],[55,"#040415"]]);
  track(".night","opacity",[[53,0],[55,1]]);
  track(".corner","opacity",[[53,1],[55,0]]);
  track(".pitch,.sheets,.screen","opacity",flow([[55,0],[61,.12],[68,.28],[76,.44],[84,.78],[94,1]]));
  track(".pitch,.sheets,.screen","transform",flow([[55,24],[69,20],[80,11],[91,1],[98,0]],v=>"translateY("+v+"cqh)"));
}

export function sweepType({ root, track }) {
  track(".values","transform",flow([[0,0],[5,-6],[11,-18],[16,-27],[24,-37],[32,-38.3],[77,-38.3]],y));
  const lineFrames = 21;
  root.querySelectorAll(".sweep-line").forEach((line, i) => {
    const start = 12 + i * lineFrames;
    track(line, "backgroundPosition", [[start, "100% 50%"], [start + lineFrames, "0% 50%"]]);
  });
  root.querySelectorAll(".wire i").forEach((light,i)=>{
    const offset=[18,9,39,15][i];
    track(light,"transform",flow([[0,0],[offset,3],[offset+19,13],[77,22]],v=>
      "translateX("+ (i===3?22-v:v) +"cqw)"));
    track(light,"opacity",flow([[0,.18],[offset,.92],[offset+22,.65],[77,.04]]));
  });
}

export function collapse({ root, track }) {
  const slide=[[0,22],[4,20],[8,12],[12,5],[17,0],[62,0],[67,-5],[71,-12],[76,-12.7]];
  track(".before","transform",flow(slide,y));
  track(".initials","transform",flow(slide,v=>"translateY("+v*2.88+"px)"));
  track(".after","transform",flow([[62,0],[67,-5],[71,-10.3],[76,-11.2]],y));
  track(".mesh","transform",flow([[0,5,9],[34,-5,2],[56,8,-11],[76,5,-6]],(x,v)=>"translate("+x+"%,"+v+"%)"));
  track(".mesh","opacity",flow([[0,.29],[49,.37],[56,1],[67,.22]]));
  track(".fill","backgroundColor",[[55,"#04201f"],[56,"#182c2b"],[58,"#a0adab"],[60,"#fdfdfd"]]);
  track(".initials","color",[[55,"#ffffff"],[56,"#bac8c7"],[58,"#0a1010"],[60,"#000000"]]);
  track(".tm","opacity",[[54,0],[58,1]]);
  root.querySelectorAll(".wordmark").forEach((word,i)=>{
    const from = [103,163,257][i], to = [183,210,251][i];
    const trailing = word.querySelectorAll("tspan");
    trailing.forEach((letter,k)=>{
      const t = 13+(trailing.length-1-k)*1.08;
      track(letter,"opacity",[[t,1],[t+5,.32],[t+11,0]]);
    });
    track(word,"transform",flow([[35,0,1],[38,.043,1.04],[43,.22,1.16],[47,.44,1.29],
      [51,.75,1.46],[54,.905,1.55],[57,1,1.61]],(p,s)=>move(from+(to-from)*p,164+(s-1)*11)+" scale("+s+")"));
  });
}

export function elastic({ root, track }) {
  track(".poster","color",[[0,"#ffff97"],[24,"#ffff83"],[80,"#fff866"],[119,"#ffea47"]]);
  track(".poster","transform",flow([[0,74],[4,50],[8,26],[12,10],[17,0]],y));
  track(".smoke","transform",flow([[0,1.55,6],[49,1.26,-3],[110,1.53,-13],[134,1.61,-14]],
    (s,x)=>"translateX("+x+"%) scale("+s+")"));
  track(".smoke","opacity",flow([[0,.92],[21,.86],[55,.41],[83,.34],[134,.26]]));
  // Each rectangle is [frame, left, top, width, cap height] in a 464 x 288
  // artboard. Two LEIBOX runs briefly share the word while it changes lines.
  const boxes = [
    [[9,139,41,184,.01],[12,139,41,184,28],[16,139,41,184,57],[20,139,41,184,75],[24,139,41,184,82],
      [27,139,41,184,82],[32,139,41,144,82],[37,139,41,108,82],[43,139,41,98,82],[49,139,41,98,82],
      [54,139,41,130,82],[60,139,41,184,82],[68,161,41,140,57],[80,178,41,106,37],[91,178,41,106,37],
      [101,188,41,85,37],[108,198,41,66,37]],
    [[27,323,41,.01,82],[32,287,41,36,82],[37,251,41,72,82],[43,241,41,82,82],[49,241,41,82,82],
      [54,273,41,50,82],[60,323,41,.01,82]],
    [[50,108,129,.01,131],[54,108,129,21,131],[60,108,129,105,131],[66,108,108,115,152],
      [80,108,84,115,176],[88,108,84,115,129],[92,110,84,112,124],[100,132,86,93,81],[108,154,87,73,36]],
    [[5,106,144,238,.01],[8,106,45,238,145],[12,106,74,238,164],[16,106,103,238,157],[20,106,121,238,139],
      [24,106,129,238,131],[50,106,129,238,131],[54,132,129,214,131],[60,218,129,135,131],
      [66,229,108,124,152],[80,229,84,124,176],[88,229,84,124,129],[92,228,84,123,124],
      [100,231,86,100,81],[108,232,87,77,36]],
    [[91,162,215,140,.01],[96,162,187,140,30],[100,162,175,140,43],[105,162,153,140,57],
      [108,162,133,140,68],[112,162,132,140,50],[116,162,131,140,41]],
    [[78,191,260,80,.01],[84,191,233,80,24],[88,191,222,80,35],[101,191,222,80,35],
      [105,191,216,80,37],[108,195,206,72,36],[112,199,186,63,35],[116,201,178,60,34]],
    [[105,182,257,97,.01],[108,182,249,97,9],[112,182,229,97,29],[116,182,221,97,37]],
  ];
  root.querySelectorAll(".elastic").forEach((word,i)=>{
    const rows=boxes[i];
    track(word,"transform",flow(rows,(x,v,w,h)=>move(x,v)+" scale("+w/100+","+h/74+")"));
    const start=rows[0][0];
    const opacity=[[start,0],[start+1,1]];
    if (i===1) opacity.push([59,1],[60,0]);
    track(word,"opacity",opacity);
  });
  track(".scribble","strokeDashoffset",[[94,1],[105,.71],[113,.63],[122,0]],"ease-in-out");
}
