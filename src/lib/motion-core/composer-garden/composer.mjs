import { createSurface } from "../motion-runtime";

const markup = `<section class="cg">
  <div class="composer">
    <canvas aria-hidden="true"></canvas>
    <div class="panel">
      <textarea aria-label="输入消息" placeholder="输入消息…" rows="2" spellcheck="false"></textarea>
      <div class="tools">
        <input type="range" min="0" max="100" step="1" aria-label="上下文用量">
        <output></output>
        <button type="button" class="compress">压缩</button>
        <button type="button" class="theme" aria-label="深色模式">
          <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="moon" d="M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z"/>
            <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5"/></g>
          </svg>
        </button>
      </div>
    </div>
  </div>
</section>`;

const css = `
.cg{--bg:#f2f2f4;--paper:#fff;--line:#dedee4;--ink:#27272a;--dim:#71717a;--soft:#e8e8ec;
  height:var(--motion-height);display:grid;place-items:center;container-type:inline-size;background:var(--bg);
  color:var(--ink);font:14px/1.4 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color-scheme:light}
.cg.dark{--bg:#18181b;--paper:#242426;--line:#3e3e43;--ink:#ebebee;--dim:#aeafb7;--soft:#46464c;color-scheme:dark}
.composer{width:min(560px,calc(100% - 32px));margin-top:-24px}
canvas{width:calc(100% - 16px);height:48px;margin-inline:8px;display:block;touch-action:pan-y;user-select:none}
.panel{background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:14px 12px 10px;box-shadow:0 2px 3px #00000004}
.panel:focus-within{border-color:var(--dim)}
textarea,button,input{font:inherit;color:inherit;background:none;margin:0;appearance:none;border:none}
textarea{width:100%;height:50px;padding:0 5px;resize:none;font-size:15px;display:block;line-height:1.5}
textarea::placeholder{color:var(--dim)}
.tools{display:flex;align-items:center;gap:8px;margin-top:4px}
input{width:min(128px,32%);height:34px;cursor:pointer;padding:0 5px}
input::-webkit-slider-runnable-track{height:4px;border-radius:8px;background:linear-gradient(to right,var(--ink) var(--used),var(--soft) var(--used))}
input::-webkit-slider-thumb{appearance:none;width:14px;height:14px;background:var(--ink);border-radius:50%;margin-top:-5px}
input::-moz-range-track{height:4px;border-radius:8px;background:var(--soft)}
input::-moz-range-progress{height:4px;background:var(--ink);border-radius:8px}
input::-moz-range-thumb{background:var(--ink);width:14px;height:14px;border:none;border-radius:50%}
output{font-size:13px;font-variant-numeric:tabular-nums}
button{display:grid;place-items:center;min-width:34px;height:34px;border-radius:10px;cursor:pointer}
button:enabled:hover{background:var(--soft)}
button:disabled{opacity:.45;cursor:default}
button.compress{margin-left:auto;padding:0 9px;white-space:nowrap}
.dark .moon,.cg:not(.dark) .sun{display:none}
:focus-visible{outline:2px solid #448eff;outline-offset:2px}
.cg.strip{background:transparent}.strip .composer{margin:0;width:100%}.strip .panel{display:none}
@container (max-width:360px){.composer{width:calc(100% - 18px)}.tools{gap:4px}.panel{padding:10px}.composer textarea{height:40px;font-size:14px}}
`;

const clamp = value => Number.isFinite(value) ? Math.min(100,Math.max(0,value)) : 0;

export function createGarden(target, initial, index, id, GardenPainter) {
  const doc = target.ownerDocument, win = doc.defaultView;
  const options = { percent:87, ...initial };
  const height = () => options.height ?? (options.stripOnly ? 48 : 420);
  const surface = createSurface(target, {markup,css,width:800,height:420,responsive:true}, {...options,height:height()});
  const { on, root, controller, reduced } = surface;
  const scene = root.querySelector(".cg"), canvas = root.querySelector("canvas");
  const slider = root.querySelector("input"), amount = root.querySelector("output");
  const compress = root.querySelector(".compress"), theme = root.querySelector(".theme");
  const colorScheme = win.matchMedia("(prefers-color-scheme: dark)");
  const motion = win.matchMedia("(prefers-reduced-motion: reduce)");
  canvas.dataset.garden = id;
  let painter, frame = 0, last = 0, visible = false, destroyed = false;
  function schedule() {
    if (!destroyed && visible && !doc.hidden && !options.paused && !frame) frame = win.requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (!canvas.clientWidth || !canvas.clientHeight || destroyed || !visible || doc.hidden || options.paused) return;
    const quiet = reduced();
    const delta = last ? now-last : 16;
    if (last && !quiet && delta < 30 && !painter.stirring && canvas.dataset.phase === "idle" && painter.motion.p === options.percent) return schedule();
    last = now;
    const phase = painter.advance(options.percent, Math.min(delta,64)/1000, quiet);
    if (canvas.dataset.phase !== phase) canvas.dataset.phase = phase;
    if (!quiet && (phase !== "idle" || options.percent > 0)) schedule();
  }
  function resize() {
    painter.resize(canvas.clientWidth,canvas.clientHeight,win.devicePixelRatio);
    schedule();
  }
  function resume() {
    last = 0;
    if (!visible || doc.hidden || options.paused) {
      if (frame) win.cancelAnimationFrame(frame);
      frame = 0;
      painter.release();
    } else schedule();
  }
  function setValue(value, notify) {
    options.percent = clamp(value);
    slider.value = String(options.percent);
    slider.style.setProperty("--used",options.percent+"%");
    amount.value = Math.round(options.percent)+"%";
    slider.setAttribute("aria-valuetext",amount.value);
    compress.disabled = options.percent === 0;
    schedule();
    if (notify) options.onChange?.(options.percent);
  }
  function sync() {
    const dark = options.dark ?? colorScheme.matches;
    scene.classList.toggle("dark",dark);
    scene.classList.toggle("strip",Boolean(options.stripOnly));
    theme.setAttribute("aria-pressed",String(dark));
    if (!painter || painter.dark !== dark) {
      const previous = painter;
      painter = new GardenPainter(canvas,index,dark,false);
      if (previous) {
        painter.motion = previous.motion;
        painter.elapsed = previous.elapsed;
      }
      resize();
    }
    setValue(options.percent,false);
    resume();
  }
  on(slider,"input",()=>setValue(slider.valueAsNumber,true));
  on(compress,"click",()=>setValue(Math.floor(options.percent/3),true));
  on(theme,"click",()=>{options.dark=!painter.dark;sync()});
  on(colorScheme,"change",sync);
  on(motion,"change",sync);
  on(doc,"visibilitychange",resume);
  function move(event) {
    if (reduced() || options.paused) return;
    const box = canvas.getBoundingClientRect();
    const scale = 78/box.height;
    painter.touch((event.clientX-box.left)*scale-18,(event.clientY-box.bottom)*scale+1,event.timeStamp);
    schedule();
  }
  for (const name of ["pointerdown","pointermove"]) on(canvas,name,move);
  for (const name of ["pointercancel","pointerleave","pointerup"]) on(canvas,name,()=>painter.release());
  sync();
  new surface.ResizeObserver(resize).observe(canvas);
  new surface.IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    resume();
  }).observe(surface.element);
  surface.addCleanup(()=>{destroyed=true;win.cancelAnimationFrame(frame);painter.release()});
  return {
    ...controller,
    update(next) {
      if (destroyed) return;
      Object.assign(options,next);
      controller.update({...next,height:height()});
      sync();
    },
  };
}
