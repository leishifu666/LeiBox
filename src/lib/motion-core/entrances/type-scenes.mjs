const image = key => '<img draggable="false" alt="" data-media="' + key + '">';
const art = body => '<svg class="art" viewBox="0 0 464 288" preserveAspectRatio="none">' + body + '</svg>';
const plate = `.art{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;letter-spacing:normal}
.art text{font-family:Arial,Helvetica,sans-serif;fill:currentColor}
.art g,.art text{transform-box:view-box;transform-origin:0 0}`;
const masthead = mark => `<div class="nav"><b>${mark}LeiBox</b><span>Home</span>System　 About　 Press　 Careers　 Contact</div>`;
const bar = `.nav{position:absolute;top:3.7%;left:29%;width:42%;height:5.8%;z-index:2;color:white;background:#05101555;border-radius:.38cqw;display:flex;align-items:center;padding:0 1.35cqw;gap:1.5cqw;font-size:.78cqw;letter-spacing:-.02em;white-space:nowrap}.nav b{display:flex;align-items:center;font-size:1.3cqw;margin-right:auto}.nav svg{width:1.65cqw;margin-right:.22cqw}.nav span{color:#d2fb68}`;
const locations = [
  ["New York", "London", "Paris"], ["Berlin", "Mexico City"], ["Los Angeles", "Sydney"],
  ["Madrid", "Dubai", "Shanghai"], ["Austin", "Toronto"], ["São Paulo", "Riyadh", "Milan"],
  ["San Francisco"], ["Abu Dhabi", "Miami"],
];
const cities = locations.map(row => '<div>' + row.map(city =>
  '<span>' + city + (city === "Miami" ? "" : ",") + '</span>').join(" ") + '</div>').join("");
const world = `<svg viewBox="0 0 188 61" fill="none"><g stroke="currentColor" stroke-width=".45" fill="none"><rect x="1" y="1" width="120" height="59" rx="29"/>
<ellipse cx="61" cy="30" rx="35" ry="29"/><path d="M1 30H121M61 1V60M9 12H113M9 49H113M123 18L157 1H187V23L170 60H123Z"/></g>
<path d="M11 12L24 6 42 9 45 17 32 24 30 32 21 25 17 16ZM30 31L47 35 45 41 35 56 33 40ZM48 5H59L53 13ZM54 23L69 20 77 28 66 46 62 36 54 31ZM56 16L67 8 97 6 114 17 103 20 97 28 91 27 88 34 79 22 76 29 70 17ZM92 42L101 36 108 45 95 46Z"/>
<text x="128" y="53" font-size="5">GLOBAL　/　08</text></svg>`;

export const typeScenes = {
  "scattered-letters": {
    frames: 172, scrollDistance: 1920, poster: 30, action: "scatter",
    markup: mark => `<img class="ribbon" data-media="ribbon" draggable="false" alt=""><div class="signature">${mark}LeiBox<br>Studio</div>
      <div class="sentence">${[..."I create interfaces at the intersection of design and code."].map(char =>
        "<span>" + (char === " " ? "&nbsp;" : char) + "</span>").join("")}</div>`,
    css: `.fill{background:#f3e6d9;color:#221b1a}
      .ribbon{position:absolute;left:2.65%;width:94.7%;height:40%;bottom:82.7%;border-radius:1cqw;object-fit:fill}
      .signature{position:absolute;bottom:4%;left:1.8%;font:500 1cqw/1.14 Arial}.signature svg{width:2cqw;margin-bottom:.6cqw}
      .sentence{position:absolute;top:50%;width:max-content;font:600 11.55cqw/.96 Arial,Helvetica,sans-serif;letter-spacing:-.053em;white-space:nowrap}
      .sentence span{display:inline-block;transform-origin:50% 66%}`,
  },
  "flickering-highlights": {
    frames: 110, scrollDistance: 1120, poster: 43, action: "flicker",
    markup: mark => `<div class="cities-page">
      <div class="intro">Our work spans<br>design, technology<br>and the motion of<br>digital interfaces.</div>
      <div class="services">We combine typography, interaction design and creative development to build a library for the web.</div>
      <div class="badge">OUR SERVICES　↗</div>
      <div class="locations">${cities}</div>
      <div class="outro">We build for designers and developers around the world, from the first idea to the last detail.</div>
      <div class="world">${world}</div>
    </div><div class="stamp">${mark}</div><div class="menu">MENU　　 ───</div>`,
    css: `.fill{background:#101010;color:#fafafa}
      .cities-page{position:absolute;inset:0}
      .intro,.services,.badge,.locations,.outro,.world,.menu,.stamp{position:absolute}
      .intro{left:19%;top:.6%;font-size:2.66cqw;letter-spacing:-.03em}
      .services{left:57%;width:21%;top:8%;font-size:1.4cqw}
      .badge{left:45%;top:37%;font-size:.84cqw;padding:.5cqw 1cqw;color:#0a0a0a;background:#fff}
      .locations{left:1.55%;top:60%;font-size:6.36cqw;line-height:.96;letter-spacing:-.042em;white-space:nowrap}
      .locations:before{content:"";position:absolute;top:-6cqw;left:-2cqw;width:101cqw;border-top:1px solid #ffffff0d}
      .outro{left:1.6%;top:170%;width:55%;font-size:4cqw;line-height:1.02;letter-spacing:-.038em}
      .world{width:42%;right:1.5%;top:170%;color:#303030}
      .stamp{left:1.4%;width:2.5%;top:1%}.menu{right:0;top:0;font-size:.96cqw;background:#050505;padding:.95cqw 1.7cqw}`,
  },
  "masked-headline": {
    frames: 98, scrollDistance: 1320, poster: 23, action: "headline",
    markup: () => `<div class="lockup">
      <div class="texture">${image("sea")}${image("award")}<div class="tint"></div></div>
      ${art(`<g class="aperture"><text x="232" y="165" text-anchor="middle" font-size="23" font-weight="bold" letter-spacing="-1.25" textLength="194" lengthAdjust="spacingAndGlyphs">UI. UI Pro. UI Max.</text></g>`)}
      <div class="eyebrow">Performance</div>
      <div class="sub">Pick your kit.</div>
      <div class="info">One library of motion components, built for six frameworks. Bring type, color and movement to your interface. Explore each interaction, edit the details and take only the code you need.</div>
    </div><div class="product"><strong>LeiBox Pro</strong> Overview　　 Motion　　 Compare　　 Specs　 <i>Get</i></div>`,
    css: plate + `.fill{background:#000;text-align:center}
      .lockup,.texture,.tint,.texture img{position:absolute;inset:0}
      .lockup{isolation:isolate;background:#000}.texture img{will-change:transform}
      .texture{bottom:1%;overflow:hidden;background:radial-gradient(ellipse 80% 72% at 75% 25%,#2998db,#031a92 58%,#07030d)}
      .texture img:first-child{filter:saturate(1.8) contrast(1.38) brightness(.58);mix-blend-mode:screen;opacity:.69}
      .texture img:nth-child(2){width:58%;height:125%;mask-image:linear-gradient(100deg,black 15%,transparent 92%);mix-blend-mode:normal}
      .tint{background:linear-gradient(115deg,#d1fff0 20%,#a5cdc7 46%,#59779f 69%,#3273ab)}
      .art{background:black;mix-blend-mode:multiply}
      .art .aperture{transform-origin:225.7px 157.4px}
      .product{position:absolute;inset:0 0 auto;display:flex;height:4.8%;align-items:center;justify-content:space-between;background:#121212ed;padding:0 20%;font:400 .86cqw Arial;white-space:pre}
      .product strong{font-size:1.2cqw}.product i{font-style:normal;background:#0071ed;border-radius:3cqw;padding:.25cqw .7cqw}
      .eyebrow,.sub,.info{position:absolute;width:100%;left:0}
      .eyebrow{top:43.4%;font-size:1.47cqw}.sub{top:58%;font-size:4.92cqw;font-weight:bold;line-height:1;letter-spacing:-.054em;color:transparent;background:linear-gradient(105deg,#cbf3da 28%,#94babd 51%,#40689b 72%);background-clip:text}
      .info{top:71%;width:50%;left:25%;font-size:1.29cqw;color:#a7a7ae;line-height:1.23}`,
  },
  "letter-fly-through": {
    frames: 105, scrollDistance: 1280, poster: 22, action: "fly",
    markup: mark => `<div class="prior">${image("studio")}</div>
      ${art(`<g class="zoom"><text x="218" y="153.8" text-anchor="end" font-size="34" letter-spacing="-1.7" textLength="118" lengthAdjust="spacingAndGlyphs">LeiBox Str</text>
      <path fill-rule="evenodd" d="M241 145.45H225.7C226.3 152.1 234.6 152.4 236.1 148.2H240.9C237.6 158.4 220.8 156.6 220.8 143.95C220.8 129.5 242.4 129 241 145.45ZM225.8 142.25H236.1C235.4 135.25 226.8 135.5 225.8 142.25Z"/>
      <text x="242" y="153.8" font-size="34" letter-spacing="-1.7">et</text><text x="268" y="137" font-size="9">®</text>
      <text class="studio" x="277" y="153.8" font-size="34" letter-spacing="-1.7" textLength="84" lengthAdjust="spacingAndGlyphs">Studio</text></g>`)}
      <div class="night"><div class="sheets">${Array.from({length:13},(_,i)=>'<i style="--i:'+i+'"></i>').join("")}</div>
      <div class="pitch">A motion library built<br>for your next idea<span>Explore components</span></div>
      <div class="screen"><b>LeiBox　/　Motion</b>　　 Gallery　　　 Components　　　 Playgrounds<div>${image("mine")}${image("hand")}${image("sea")}</div></div></div>
      ${masthead(mark)}<div class="corner">↗</div>`,
    css: plate + bar + `.fill{background:#e6f0fc}.prior,.night,.sheets{position:absolute;inset:0}
      .nav{background:#141c27dc;top:2.9%;height:5%;left:25%;width:50%;border-radius:10cqw}
      .corner{position:absolute;bottom:4%;left:1%;font-size:1.8cqw;background:#000;border-radius:50%;padding:.6cqw}
      .art .zoom{transform-origin:232px 144px;font-weight:600}.art .studio{fill:#bd4c49}
      .night{background:#040415;text-align:center;overflow:hidden}
      .pitch{position:absolute;top:24%;width:100%;font-size:3.7cqw;color:#efeefe;letter-spacing:-.04em;line-height:1.1}
      .pitch span{display:block;margin:2.5cqw auto 0;width:max-content;font-size:1cqw;letter-spacing:0;border-radius:1cqw;background:#3427bc;padding:.64cqw 1.5cqw}
      .sheets i{position:absolute;left:calc(-11% + var(--i)*5.3%);top:calc(21% + var(--i)*5.5%);width:17%;height:44%;border:1px solid #bfb9ef99;border-radius:3%;transform:skewY(-21deg) rotate(calc(26deg - var(--i)*3.7deg));background:linear-gradient(108deg,#5764c6b3,#753c7b60 39%,#14196745 57%,transparent 89%);box-shadow:inset 2px 1px 2px #aaaaff66}
      .screen{position:absolute;top:65%;left:23%;width:54%;height:55%;background:#0e0e1c;text-align:left;border:.19cqw solid #353343;border-radius:1cqw;padding:1.4cqw;font-size:1.1cqw;color:#afacc3;box-shadow:0 0 2cqw #090617}
      .screen div{display:flex;gap:.65cqw;margin-top:1.4cqw;height:14cqw}.screen img{width:32.5%;border-radius:.45cqw;opacity:.82}`,
  },
  "color-sweep": {
    frames: 78, scrollDistance: 900, poster: 44, action: "sweepType",
    markup: mark => `<div class="values"><div class="wide">${image("factory")}</div>
      <div class="core">Our Core Values<br>Stay curious. Think clearly.<br>Build with purpose.</div>
      <div class="about">We make tools for designers and developers who care about how an interface feels, from the smallest transition to the rhythm of a full page.</div>
      <div class="color-title"><small>Our Team</small>
      <div class="sweep-line">Powered by</div>
      <div class="sweep-line">designers in motion</div>
      <div class="sweep-line">&amp; experts in code</div>
      <p>We build components together across design, interaction and development.<br><br>Meet the people behind LeiBox.</p></div>
      <div class="thumbnails">${image("studio")}${image("team")}${image("work")}</div></div>
      ${[0,1,2,3].map(i=>'<div class="wire w'+i+'"><i></i></div>').join("")}${masthead(mark)}`,
    css: bar + `.fill{color:#031d1b;background:#fdfdfc}
      .values{position:absolute;inset:0}.wide{height:28%;overflow:hidden}.wide img{filter:brightness(.53);object-position:50% 71%}
      .core,.about{position:absolute;top:35.9%;left:3%;font-size:1.54cqw;letter-spacing:-.046em}
      .about{left:35%;width:46%;font-size:1.03cqw;color:#565959;letter-spacing:0;line-height:1.2}
      .color-title{position:absolute;top:68%;width:100%;display:flex;flex-direction:column;text-align:center;font:500 4.94cqw/.976 Arial;letter-spacing:-.065em}
      .color-title small{position:absolute;bottom:121%;left:0;width:100%;letter-spacing:-.01em;color:#969696;font-size:1.15cqw}
      .sweep-line{width:max-content;margin:-.1em auto;padding:.1em .06em;white-space:nowrap;color:transparent;background:linear-gradient(96deg,#031d1b 41%,#b2e836 49%,#c4ed5c 51%,#c8cccb 59%) 100% 50% / 250% 100%;-webkit-background-clip:text;background-clip:text}
      .color-title p{width:24%;margin:4cqw auto;font-size:1.17cqw;letter-spacing:-.01em;line-height:1.28;color:#656665}
      .thumbnails{display:flex;position:absolute;top:137%;left:12%;width:76%;height:35%;gap:2%}.thumbnails img{width:32%}
      .wire{position:absolute;width:25%;height:1px;background:#dfe2db80;transform-origin:left}
      .w0{top:42%;left:-2%;transform:rotate(-37deg)}.w1{top:12%;right:-13%;transform:rotate(49deg)}.w2{left:-8%;top:70%}.w3{right:-2%;top:76%}
      .wire i{display:block;position:absolute;width:.4cqw;height:.4cqw;border-radius:50%;background:#9ac844;box-shadow:0 0 2.3cqw 1.25cqw #c0fa4c91}
      .nav{background:#35373569}`,
  },
  "collapsing-title": {
    frames: 80, scrollDistance: 1040, poster: 46, action: "collapse",
    markup: mark => `<div class="mesh"></div>
      <div class="stripe before"></div><div class="stripe after">${image("wing")}</div>
      ${art(`<g class="initials"><text class="above" x="232" y="127" text-anchor="middle" font-size="5.6">This is the</text>
      ${["Live", "Motion", "System."].map((word,i) => '<g class="wordmark" font-size="30.8" letter-spacing="-1.55"><text class="initial">'+word[0]+'</text><text x="'+[16,24,20][i]+'">'+[...word.slice(1)].map(c=>'<tspan>'+c+'</tspan>').join("")+'</text></g>').join("")}
      <text class="tm" x="286" y="142" font-size="9" font-weight="bold">TM</text></g>`)}${masthead(mark)}`,
    css: plate + bar + `.fill{background:#04201f}
      .mesh{position:absolute;inset:-25%;background-image:linear-gradient(90deg,#7396924a .65px,transparent .65px),linear-gradient(#7396924a .65px,transparent .65px);background-size:4.5cqw 4.5cqw;mask-image:radial-gradient(ellipse 37% 57% at center,transparent 13%,#000 49%,transparent 76%)}
      .stripe{position:absolute;left:0;width:100%;height:100%;background:white;clip-path:polygon(0 0,100% 0,100% 97.9%,85% 97.9%,82.7% 100%,18% 100%,15.4% 97.9%,0 97.9%)}
      .before{bottom:100%}.after{top:100%;transform-origin:center;clip-path:polygon(0 0,15.4% 0,18% 3.2%,82.7% 3.2%,85% 0,100% 0,100% 100%,0 100%)}
      .after img{object-position:center 24%}.above{opacity:.65}.nav{background:#0003}`,
  },
  "elastic-type": {
    frames: 134, scrollDistance: 1700, poster: 66, action: "elastic",
    markup: mark => `<div class="smoke">${image("contact")}</div>
      <div class="poster"><div class="previous">${image("tech")}<b>LEIBOX STUDIO</b><i>DESIGN, MOTION &amp; CODE</i></div>
      <div class="caption">A collection of type in motion. Explore a library of interactive components<br>for designers and developers.</div>
      ${art(["EACH","LEIBOX","LEIBOX","MOVE","IS UNIQUE.","FIND","YOURS."].map(t =>
        '<g class="elastic"><text font-size="100" font-weight="700" letter-spacing="-2.6" y="71" x="0" textLength="100" lengthAdjust="spacingAndGlyphs">'+t+'</text></g>').join("")+
        '<path class="scribble" d="M270 64l6 -8 -1 9 6 -4 M216 166Q180 190 218 182M199 191Q221 181 239 190" stroke="white" stroke-width="1.6" fill="none" pathLength="1"/>')}
      </div><div class="tab"><i>☰</i>LEIBOX${mark}</div>`,
    css: plate + `.fill{background:#252219;color:#ffff88}
      .smoke,.poster,.previous{position:absolute;inset:0}
      .smoke img{opacity:.38}.smoke img[data-custom]{filter:grayscale(1) blur(1.5cqw)}
      .smoke{background:radial-gradient(ellipse at 20% 0,#a29880,transparent 70%)}
      .previous{top:-100%;bottom:100%;background:#211907}.previous img{opacity:.47}
      .previous b,.previous i{position:absolute;left:0;width:100%;text-align:center;white-space:nowrap}
      .previous b{bottom:71%;font:900 13cqw/.88 Arial;letter-spacing:-.06em;color:#fddd1d;transform:scaleY(1.65)}
      .previous i{bottom:62%;font:italic 700 2.25cqw/1 Arial;letter-spacing:-.03em;transform:rotate(-6deg);color:#fff}
      .caption{position:absolute;top:4.1%;left:10%;width:80%;font-size:1.24cqw;text-transform:uppercase;letter-spacing:0;text-align:center}
      .tab{position:absolute;bottom:1%;left:40.5%;display:flex;align-items:center;justify-content:space-between;width:19%;height:4.9%;font:900 1.42cqw Arial;background:#ffdb13;color:black;padding:0 .8cqw}
      .tab svg{width:1.48cqw}.tab i{font-style:normal;font-weight:400}
      .art .elastic text{font-family:Arial,Helvetica,sans-serif;stroke:currentColor;stroke-width:.85}
      .scribble{stroke-dasharray:1}`,
  },
};
