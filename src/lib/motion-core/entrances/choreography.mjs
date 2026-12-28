import { flow } from "./flow.mjs";

const out = "cubic-bezier(.17,.84,.24,1)";
const up = n => `translateY(${n}%)`;

export function portfolio({ root, track }) {
  // Anchor each column to its third tile. The adjacent reels travel down
  // through the grid while the center tile approaches the optical center.
  const camera = [
    // frame, zoom, center y, adjacent y, outside y, row pitch (in tile heights)
    [0,1,3.60,-1.65,2.65,5.3], [8,1,3.43,-1.55,2.55,5.0],
    [16,1,3.145,-1.39,2.4,4.55], [24,1,2.946,-1.098,2.23,4.48],
    [28,1,2.664,-.839,1.925,4.31], [32,1,2.093,-.39,1.393,3.67],
    [36,1,1.902,-.213,1.172,3.565], [40,1,1.583,-.013,.96,3.04],
    [44,1,1.26,.179,.736,2.45], [48,1,1.049,.309,.611,2.1],
    [52,1.02,.898,.403,.548,1.82], [56,1.04,.77,.481,.49,1.6],
    [60,1.09,.685,.538,.48,1.42], [64,1.16,.61,.595,.5,1.29],
    [68,1.26,.567,.633,.5,1.22], [72,1.42,.533,.673,.5,1.17],
    [76,1.65,.514,.715,.5,1.14], [80,2.075,.505,.78,.5,1.13],
    [84,2.82,.502,.84,.5,1.13], [88,3.31,.502,.89,.5,1.13],
    [92,3.61,.5,.91,.5,1.1], [96,3.8,.5,.5,.5,1.1],
    [100,3.95,.5,.5,.5,1.1], [108,4.14,.5,.5,.5,1.1],
    [116,4.225,.5,.5,.5,1.1], [128,4.28,.5,.5,.5,1.1],
  ];
  root.querySelectorAll(".column").forEach((column, i) => {
    const offset = i - 2;
    [...column.children].forEach((tile, row) => {
      if ((Math.abs(offset) === 1 && row === 4) || (Math.abs(offset) === 2 && row === 0)) {
        tile.remove();
        return;
      }
      const path = camera.map(([frame, zoom, center, adjacent, outer, pitch]) => {
        const origin = [center, adjacent, outer][Math.abs(offset)];
        const y = (origin - .5) * 100 / .234 + (row - 2) * pitch * zoom * 100;
        return [frame, y, zoom];
      });
      // Trim off-screen travel before allocating compositor layers. The two
      // outer reels leave the crop well before the center image fills it.
      const visible = ([, y, zoom]) => Math.abs(y) < 214 + 50 * zoom && Math.abs(offset) * 109 * zoom < 214 + 50 * zoom;
      const first = path.findIndex(visible), last = path.findLastIndex(visible);
      if (first < 0) { tile.remove(); return; }
      const travel = path.slice(Math.max(0, first - 2), last + 3);
      track(tile, "transform", flow(travel, (y, zoom) => `translate(${offset * zoom * 109}%,${y}%) scale(${zoom})`));
    });
  });
  track(".loading", "opacity", [[0,1],[5,1],[11,0]]);
  track(".work span", "transform", [[83,up(100)],[91,up(0)]], out);
  track(".work i", "opacity", [[89,0],[101,1]]);
  track(".index,.number", "opacity", [[89,0],[103,1]]);
  root.querySelectorAll(".strip img").forEach((node, i) => track(node, "transform", [[81+i,up(190)],[96+i,up(0)]], out));
}

export function sliced({ root, track }) {
  track(".stage", "backgroundColor", [[0,"#dfdfdf"],[3,"#727272"],[8,"#000"]]);
  root.querySelectorAll(".meta>span").forEach((node,i) => {
    track(node, "transform", [[4+i*2,up(-110)],[12+i*2,up(0)],[77+i*3,up(0)],[85+i*3,up(-110)]], "ease-in-out");
  });
  track(".counter", "transform", [[0,up(0),"steps(16)"],[20,up(-1600),"steps(48)"],[30,up(-6400),"steps(33)"],[53,up(-9700),"steps(3)"],[66,up(-10000)]]);
  root.querySelectorAll(".letters b").forEach((node,i) => {
    const delay = i * 1.05;
    // The two copies share a single roll through the opening. The first
    // baseline passes straight through, only the second comes to a stop.
    track(node, "transform", flow([[3,52],[6,24],[9,-2],[12,-18],[16,-32],[21,-42],[26,-48],[32,-50]], up)
      .map(([f,v,e]) => [f + delay, v, e]));
  });
  track(".letters", "transform", flow([[74,0],[78,-5],[80,-16],[82,-54],[84,-94],[86,-142],[90,-200],[94,-229],[100,-244],[109,-250]], up));
  track(".sheet", "transform", flow([
    [80,108,.5],[82,99,.53],[83,90,.564],[86,52.8,.746],[88,37.6,.819],
    [90,25,.882],[94,9.5,.95],[98,3.4,.98],[103,.9,.993],[111,0,1],
  ], (y, scale) => `translateY(${y}%) scale(${scale})`));
  track(".sheet img", "transform", [[81,"scale(.63)"],[99,"scale(1)"]], "cubic-bezier(.23,.67,.22,1)");
  track(".foot span", "transform", [[95,up(110)],[107,up(0)]], out);
  track(".sheet .top", "transform", [[99,up(-155)],[111,up(0)]], out);
}

export function curtain({ track, rise }) {
  track(".curtain", "transform", flow([[19,0],[21,-.22],[25,-3.8],[29,-14],[31,-29],[33,-54],[35,-73],[37,-87],[41,-96.5],[45,-100]], up));
  track(".city", "transform", [[18,"scale(1.105)"],[85,"scale(1)"]], "cubic-bezier(.21,.75,.39,1)");
  track(".sides", "opacity", [[19,1],[28,0]]);
  track(".monogram", "transform", flow([[18,0],[25,-.95],[28,-2.5],[31,-7.1],[34,-14.6],[37,-20.9],[40,-23],[45,-24],[50,-24.2]],up));
  rise(".top",38,49,-110);
  rise(".bottom",37,52);
  track(".title .line:first-child span", "transform", [[43,up(106)],[53,up(0)]], "cubic-bezier(.38,0,.18,1)");
  track(".title .line:last-child span", "transform", [[46,up(106)],[59,up(0)]], "cubic-bezier(.38,0,.18,1)");
  rise(".credit",49,64,70);
}

export function sweep({ track }) {
  // The reference falls off first at the two lower corners. Move a soft
  // ellipse past the crop instead of shrinking the bright area to a point.
  track(".light", "transform", flow([
    [0,0,.96],[4,1,.85],[6,11,.82],[10,44,.84],[14,91,.82],[16,130,.84],
    [18,181,.88],[20,234,.96],[22,286,1],[25,303,1.1],[29,335,1.15],
  ], (y,x) => `translateY(-${y}cqh) scaleX(${x})`));
  track(".stamp", "transform", [[0,up(75)],[8,up(0)]], out);
  track(".stamp", "opacity", [[0,0],[7,.56],[15,.62],[22,0]]);
  track(".material", "opacity", flow([[25,0],[30,.16],[34,.29],[40,.72],[48,.98],[56,1]]));
  track(".material img", "transform", [[24,"translateY(12%) scale(1.28)"],[69,"translateY(0%) scale(1)"]], "cubic-bezier(.24,.69,.22,1)");
  track(".top strong", "transform", [[28,"scaleX(0)"],[40,"scaleX(1)"]], out);
  track(".top strong span", "opacity", [[41,0],[51,1]]);
  track(".top nav", "opacity", [[37,0],[48,1]]);
  track(".top nav", "transform", [[37,up(-135)],[53,up(0)]], "ease-in-out");
  track(".top b span", "transform", [[36,"translateX(-100%)"],[59,"translateX(0%)"]], "ease-in-out");
  for (const [i,start] of [35,37].entries()) {
    track(`.title .line:nth-child(${i+1}) span`, "transform", [[start,up(108)],[start+11,up(0)]], "cubic-bezier(.32,.04,.17,1)");
    track(`.aside .line:nth-child(${i+1}) span`, "transform", [[start-2,up(110)],[start+8,up(0)]], "ease-out");
  }
}

export function cube({ root, track, rise }) {
  track(".cube", "transform", flow([
    [0,.04,144,435],[6,.42,108,350],[13,.88,35.26,225],[18,.93,1,181],
    [23,1,24,144],[27,1,35.26,135],
  ], (s,x,y) => `scale(${s}) rotateX(${x}deg) rotateY(${y}deg)`));
  track(".glyph", "transform", flow([[0,0,155],[12,0,29],[21,0,0],[27,0,0],[33,-22,0],[38,-133,0],[42,-269,0],[49,-319,0]], (x,y)=>`translate(${x}%,${y}%)`));
  track(".solid", "opacity", [[33,1],[39,0]]);
  track(".glyph svg", "clipPath", [[31,"inset(0 100% 0 0)"],[41,"inset(0 0% 0 0)"]], "ease-in-out");
  track(".word", "transform", flow([[27,67],[33,62],[38,38],[42,10.5],[49,0]],x=>`translate(${x}%,-50%)`));
  root.querySelectorAll(".word b").forEach((node,i) => {
    track(node,"transform",[[25+i*1.6,up(110)],[40+i*1.6,up(0)]],"cubic-bezier(.31,0,.22,1)");
  });
  track(".shade", "opacity", flow([[57,0],[63,.055],[66,.13],[69,.26],[72,.39],[80,.5],[90,.62]]));
  track(".lockup", "transform", flow([[60,0],[66,-3],[69,-10],[72,-17],[77,-34]],up));
  track(".lockup", "opacity", [[64,1],[74,.3]]);
  track(".villa", "transform", flow([[61,107,.8],[66,84,.8],[69,59,.8],[72,33,.81],[75,19.2,.82],[78,9.7,.86],[81,4.8,.91],[84,2.4,.96],[91,0,1]],
    (y,s) => `translateY(${y}%) scale(${s})`));
  track(".villa img", "transform", [[63,"scale(1.14)"],[119,"scale(1)"]], "cubic-bezier(.23,.75,.36,1)");
  rise(".top",76,87,-140);
  track(".title .line:first-child span","transform",[[82,up(108)],[94,up(0)]],"ease-in-out");
  track(".title .line:last-child span","transform",[[85,up(108)],[97,up(0)]],"ease-in-out");
  track(".badge", "transform", [[87,up(178)],[96,up(0)]], "ease-out");
  track(".badge", "clipPath", [[94,"inset(0 39%)"],[106,"inset(0 0%)"]], "cubic-bezier(.65,0,.21,1)");
  track(".badge svg","transform",[[89,"rotate(-160deg)"],[106,"rotate(0deg)"]],out);
}

export function film({ track, rise }) {
  track(".film", "transform", flow([
    [2,.012,.012,11,11],[3,.23,.045,12.5,8],[4,.42,.18,13,5.8],[6,.68,.45,11,3.4],
    [8,.82,.66,8,2.1],[10,.905,.8,5,1.45],[12,.95,.9,3,.8],[14,.975,.95,1.6,.45],[17,1,1,0,0],
  ], (w,h,y,a) => `translateY(${y}%) rotate(${a}deg) skewX(${a*2}deg) scale(${w},${h})`));
  track(".film", "opacity", flow([[2,0],[4,.51],[6,.78],[12,.97],[17,1]]));
  track(".defocus", "opacity", flow([[3,1],[6,.73],[10,.33],[14,.12],[18,0]]));
  rise(".top",14,22,-130);
  for (let i=0;i<3;i++) {
    const node = `.poem .line:nth-child(${i+1}) span`, start = 18 + i*3;
    track(node, "transform", [[start,up(82)],[start+14,up(0)]], "cubic-bezier(.22,.65,.22,1)");
    track(node, "opacity", [[start,0],[start+12,1]], "ease-in-out");
  }
  rise(".inset",22,36,83);
  track(".inset img","transform",[[22,"scale(1.32) translateX(-8%)"],[71,"scale(1) translateX(0%)"]],out);
  rise(".credit",29,45,85);
}

export function navbar({ root, track, rise }) {
  // Trace only the outer contour. The counter of the LeiBox mark is a
  // separate subpath and would otherwise produce a second moving dot.
  track(".trace", "strokeDasharray", flow([[0,.052],[11,.014],[17,.032],[22,.075],[25,.17],[29,.37],[34,.62],[40,.9],[45,1]], n=>n+" 1"));
  track(".trace", "strokeDashoffset", flow([[0,-.48],[5,-.72],[12,-.84],[17,-.78],[24,-.56],[29,-.23],[34,.15],[40,.035],[45,0]]));
  track(".trace", "strokeWidth", flow([[0,42],[8,40],[19,37],[29,30],[39,32],[45,22]], n => n+"px"));
  track(".emblem svg", "transform", flow([
    [0,0,.73,0],[12,-8,.76,0],[22,-12,.68,7],[28,-24,.54,-20],[32,-49,.7,-13],
    [35,-93,.62,22],[38,-126,.58,12],[42,-175,.83,-5],[46,-180,1,0],
  ], (a,s,k)=>`rotate(${a}deg) scaleY(${s}) skewX(${k}deg)`));
  track(".emblem .mark", "opacity", [[41,0],[49,1]], "ease-in-out");
  track(".trace", "opacity", [[43,1],[50,0]]);
  track(".emblem", "transform", flow([[0,0,0,.78],[19,0,0,.94],[32,0,0,1.08],[39,0,1.7,1.23],[45,0,1,1.12],
    [48,0,-1.7,1.02],[51,0,-7,.92],[54,0,-15.3,.78],[57,0,-27,.57],[61,0,-36.7,.4],
    [66,0,-40,.345],[70,0,-40.7,.34],[75,-1.9,-40.7,.34],[81,-3,-40.7,.34]],
    (x,y,s)=>`translate(${x}cqw,${y}cqh) scale(${s})`));
  track(".emblem b", "clipPath", [[70,"inset(0 100% 0 0)"],[81,"inset(0 0% 0 0)"]], "ease-in-out");
  track(".wing", "transform", flow([[51,-100],[54,-97],[56,-86.5],[58,-71.5],[60,-49],[62,-31],[64,-20],[66,-10.6],[68,-4.4],[70,-1],[73,0]],up));
  track(".wing img", "transform", flow([[51,40,1.16],[55,39,1.15],[60,21,1.11],[65,5,1.06],[73,0,1.035],[101,0,1]],(y,s)=>`translateY(${y}%) scale(${s})`));
  rise(".top",55,66,-180);
  root.querySelectorAll(".title .line>span").forEach((word, i) => {
    const start = 63 + i * 2.6;
    track(word, "transform", [[start,up(110)],[start+9,up(0)]], "cubic-bezier(.32,0,.2,1)");
  });
  rise(".bottom",73,85);
}
