const image = key => `<img alt="" draggable="false" data-media="${key}">`;
const lines = (...words) => words.map(word => `<span class="line"><span>${word}</span></span>`).join("");
const portrait = ["hand", "gems", "work", "hill", "contact", "leathers", "award", "city", "sea", "studio", "wing", "factory", "green", "top", "story"];
const columns = [[9,10,11,12,1], [8,5,1,11,0], [12,2,6,7,13], [7,4,0,14,3], [1,9,3,10,2]];
const tracedMark = mark => mark.replace(/<path [^>]+>/, path => {
  const outer = path.match(/ d="(.*? Z)/)[1];
  return '<path class="trace" fill="none" pathLength="1" d="'+outer+'"/>' + path.replace("<path ", '<path class="mark" ');
});
const glyphs = word => [...word].map(char => `<span><b>${char}${char === " " ? "" : "<br>" + char}</b></span>`).join("");

export const scenes = {
  "portfolio-zoom": {
    frames: 143, poster: 68, action: "portfolio",
    markup: () => `<div class="wall fill">${columns.map(col =>
      `<div class="column">${col.map(i => image(portrait[i])).join("")}</div>`).join("")}</div>
      <span class="loading">100%</span><div class="caption fill"><div class="index">LeiBox &nbsp; / &nbsp; Works</div>
      <div class="work"><i>+</i><span>Liquid Form</span><i>+</i></div><div class="number">1 — 8</div>
      <div class="strip">${[6,4,5,2,1,0,7,8].map(i => image(portrait[i])).join("")}</div></div>`,
    css: `.stage{background:#131313}
      .column{position:absolute;left:38.3%;top:38.3%;width:23.4%;height:23.4%}
      .column img{position:absolute;inset:0}
      .column:nth-child(3){z-index:2}
      .caption{z-index:3;font-size:1.25cqw}
      .index,.work,.number{position:absolute;left:50%;transform:translate(-50%,-50%);white-space:nowrap}
      .loading{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.95cqw}
      .index{top:5%}.work{top:50%;width:68%;display:flex;justify-content:space-between;align-items:center;font-size:3.2cqw;letter-spacing:-.05em;overflow:hidden}
      .work i{font:200 1.9cqw Arial}
      .number{top:96%}.strip{position:absolute;display:flex;right:2%;bottom:3%;gap:.35cqw}
      .strip img{width:4.7cqw;height:2.9cqw}.strip img:first-child{outline:1px solid #fff}`,
  },
  "sliced-letters": {
    frames: 138, poster: 24, action: "sliced",
    markup: () => `<div class="meta top"><span>LeiBox Studio<br>Design &amp; Motion</span><span>Visual<br>Archive</span><span>Loading<span class="readout"><span class="counter">${Array.from({length:101},(_,i)=>i+"%").join("<br>")}</span></span></span></div>
      <div class="letters">${glyphs("LEIBOX STUDIO")}</div>
      <div class="sheet"><div class="top"><span>Work, Process, Studio</span><span>LeiBox &nbsp; / &nbsp; 01</span></div>
      ${image("gems")}<div class="foot"><span>Courtyard Studies<br>Light and shadow</span></div></div>`,
    css: `.stage{background:#dfdfdf}
      .meta{font-variant-numeric:tabular-nums;line-height:1.1;overflow:hidden;height:2.2em}
      .meta>span{z-index:1}.meta>span:nth-child(2){position:absolute;left:34%}
      .readout,.counter{display:block;height:1.1em}.readout{overflow:hidden}
      .letters{position:absolute;top:42%;left:1.3%;width:97.4%;height:16%;display:flex;justify-content:space-between;align-items:center;overflow:hidden;font:900 min(11.55cqw,19.8cqh)/.9 Arial,sans-serif;letter-spacing:-.045em;-webkit-text-stroke:.15cqw}
      .letters span{height:.9em}.letters b{display:block;font-weight:900;white-space:pre}
      .sheet{position:absolute;overflow:hidden;left:1.3%;top:20%;width:97.4%;height:80%;background:white;color:#101010;transform-origin:top center}
      .sheet img{position:absolute;left:30%;width:40%;top:30%;height:70%;transform-origin:top center}
      .foot span{display:block}.foot{overflow:hidden;position:absolute;bottom:3%;left:75%;line-height:1.15;font-size:1.45cqw}`,
  },
  "curtain-lift": {
    frames: 85, poster: 33, action: "curtain",
    markup: mark => `<div class="city fill">${image("city")}</div><div class="curtain fill"></div>
      <div class="sides"><span>LEIBOX</span><span>STUDIES</span></div>
      <div class="monogram">LEI${mark}BOX</div>
      <div class="top"><span>— &nbsp; INDEX</span><span>ARCHITECTURE &nbsp; / &nbsp; 01</span></div>
      <div class="title">${lines("City Studies","Light & Space")}</div><span class="bottom">↓</span><span class="credit">01 &nbsp; / &nbsp; LEIBOX</span>`,
    css: `.city:after{content:"";position:absolute;inset:0;background:#0005}.credit{position:absolute;right:2%;bottom:3%;font-size:.93cqw}.curtain{background:#706554}
      .sides{position:absolute;top:49%;left:15%;width:70%;display:flex;justify-content:space-between;font-size:1cqw;letter-spacing:.1em}
      .monogram{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 min(9.2cqw,15cqh)/1.12 "Times New Roman",serif;letter-spacing:-.07em}
      .monogram svg{width:1.05em;height:1.05em}
      .title{font:400 4cqw/1.02 Georgia,serif;letter-spacing:-.05em}.bottom{font-size:2cqw}`,
  },
  "gradient-sweep": {
    frames: 69, poster: 55, action: "sweep",
    markup: mark => `<div class="material fill">${image("leathers")}</div><img class="light" alt="" data-media="halo">
      <div class="stamp">${mark}</div>
      <div class="top"><b><span>${mark}LeiBox</span></b><nav>Materials &nbsp; &nbsp; Studies &nbsp; &nbsp; Process</nav><strong><span>INDEX &nbsp; ↗</span></strong></div>
      <div class="aside">${lines("A collection of surface studies","in light, texture and movement.")}</div>
      <div class="title">${lines("Material","in Motion")}</div>`,
    css: `.stage{background:#000}.material img{opacity:.74}
      .light{position:absolute;object-fit:fill;left:-15%;top:0;width:130%;height:345%;transform-origin:50% 0}
      .stamp{position:absolute;left:47.75%;top:calc(50% - 2.25cqw);width:4.5%;color:#464646}
      .top{align-items:center}.top b{overflow:hidden}.top b span{display:flex;align-items:center;gap:.4cqw;font-size:1.9cqw;letter-spacing:-.05em}
      .top b svg{width:2.4cqw}.top nav{margin-left:auto}.top strong{transform-origin:right;background:white;color:#161616;padding:.45cqw 1cqw;margin-left:1.5cqw;font-size:1.05cqw;border-radius:.3cqw}
      .aside{position:absolute;right:2%;top:47%;line-height:1.15}
      .title{font-weight:600;letter-spacing:-.065em}`,
  },
  "spinning-cube": {
    frames: 119, poster: 74, action: "cube",
    markup: mark => `<div class="shade fill"></div><div class="lockup"><div class="glyph">
      <div class="solid"><div class="cube">${Array.from({length:6},(_,i)=>`<i style="transform:${i<4?"rotateY("+i*90+"deg)":"rotateX("+(i===4?90:-90)+"deg)"} translateZ(.5em)"></i>`).join("")}</div>
      </div>${mark}</div><div class="word">${[..."LeiBox"].map(c=>`<span><b>${c}</b></span>`).join("")}</div></div>
      <div class="villa fill">${image("house")}<div class="top">LeiBox</div>
      <div class="title">${lines("Spaces by the sea,","built for stillness.")}</div><div class="badge">${mark}</div></div>`,
    css: `.stage{background:#f1ece9}
      .shade{background:#171618}.lockup{position:absolute;inset:0;color:#191818}
      .glyph{position:absolute;left:50%;top:50%;font-size:1.58cqw;width:1em;height:1em;margin:-.5em}
      .glyph>svg{position:absolute;width:1.7em;left:-.35em;top:-.35em}
      .solid,.cube,.cube i{position:absolute;inset:0}.cube{transform-style:preserve-3d}
      .cube i{background:#252323;backface-visibility:hidden}.cube i:nth-child(2n){background:#111}.cube i:nth-child(n+5){background:#373534}
      .word{display:flex;position:absolute;left:47.05%;top:50%;font-size:2.76cqw;line-height:1.12;letter-spacing:-.07em;overflow:hidden}
      .word span{height:1.12em}.word b{display:block;font-weight:500}
      .villa{transform-origin:50% 0;overflow:hidden;background:#000}.villa img{opacity:.75}.villa .top{justify-content:center;font-size:1.85cqw;font-weight:600}
      .title{left:0;bottom:14.7%;width:100%;text-align:center;font-size:4cqw;text-shadow:0 1px 5px #0008}
      .badge{position:absolute;left:41%;width:18%;bottom:3%;height:6%;display:grid;place-items:center;background:#171717ed}.badge svg{width:2.5cqw}`,
  },
  "blurred-video": {
    frames: 71, poster: 39, action: "film",
    markup: mark => `<div class="film fill"><video muted playsinline preload="auto" data-media="memo"></video><img class="defocus" alt="" data-media="soft"></div>
      <div class="top"><span>WORK &nbsp; &nbsp; &nbsp; PLAY</span><span>LeiBox${mark}</span><span>STUDIO &nbsp; &nbsp; &nbsp; INFO</span></div>
      <div class="poem">${lines("Tools for","Creative","Developers.")}</div>
      <div class="inset">${image("robot")}</div><div class="credit">LEIBOX STUDIO<br>MOTION STUDIES<br>THE HELPER &nbsp; / &nbsp; 01</div>`,
    css: `.stage{background:#ececec}.film{overflow:hidden;background:#141723}.defocus{position:absolute;inset:0}.film:after{content:"";position:absolute;inset:0;background:#090b20ad}
      .poem{position:absolute;left:1.5%;right:1.5%;top:50%;transform:translateY(-49%);font:400 min(9.6cqw,15.3cqh)/.95 "Times New Roman",serif;letter-spacing:-.065em}
      .line:nth-child(2){text-align:center;font-style:italic}.line:nth-child(3){text-align:right}
      .top{font-size:1cqw;letter-spacing:.04em}.top span:nth-child(2){position:absolute;left:50%;transform:translateX(-50%);display:grid;justify-items:center;font:1.85cqw Georgia;letter-spacing:-.04em}
      .top svg{width:2.2cqw}.credit,.inset{position:absolute;bottom:2.5%}
      .credit{right:2%;letter-spacing:.03em;font:1.05cqw/1.2 monospace}
      .inset{left:1.6%;width:15%;height:14%;overflow:hidden;border-radius:.25cqw}`,
  },
  "logo-navbar": {
    frames: 101, poster: 62, action: "navbar",
    markup: mark => `<div class="wing fill">${image("wing")}</div>
      <div class="top"><span class="rails"></span><span>Flight studies &nbsp; ↗</span></div>
      <div class="emblem">${tracedMark(mark)}<b>LeiBox</b></div>
      <div class="title"><span class="line"><span>Ready</span> <span>for</span></span><span class="line"><span>takeoff.</span></span></div><div class="bottom">LeiBox &nbsp; / &nbsp; Flight studies</div>`,
    css: `.stage{background:#006de1}.wing{height:91.4%;overflow:hidden;background:#0d0906;border-radius:0 0 10.4cqw 10.4cqw}
      .rails{width:2.1cqw;height:.46cqw;margin-top:.4cqw;border-block:1px solid}
      .wing img{opacity:.78}.wing:after{content:"";position:absolute;inset:0;background:linear-gradient(#0005,transparent 32%,#0001 60%,#0009)}
      .emblem{position:absolute;top:45%;left:50%;width:10cqw;height:10cqw;margin:-5cqw}
      .emblem svg{display:block;width:100%}.mark{transform:rotate(180deg);transform-origin:center}.trace{stroke:white;stroke-width:26;stroke-linecap:round;stroke-linejoin:round}
      .emblem b{position:absolute;left:100%;top:50%;font-size:7.4cqw;line-height:1;transform:translateY(-50%);letter-spacing:-.075em}
      .title .line>span{display:inline-block}.title{left:0;bottom:12%;width:100%;text-align:center;font-size:4.8cqw;font-weight:600;text-shadow:0 1px 5px #0007}
      .bottom{bottom:3%;font-size:1.1cqw}`,
  },
};
