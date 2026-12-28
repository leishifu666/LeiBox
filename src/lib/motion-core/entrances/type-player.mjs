import { prepareScene } from "./player.mjs";

// The recording supplies poses. Only the local scroll offset advances them.
// A native scroller also hands the next wheel gesture back to the page at either end.
export function createType(target, initial, config, media, choreograph) {
  const { scope, options, assets, duration, animations, autoHeight, stage, doc, win } =
    prepareScene(target, initial, config, media, choreograph);
  const { on, root, controller, reduced } = scope;
  const scroller = root.querySelector(".scrub");
  const clamp = p => Math.max(0, Math.min(1, p));
  let position = 0, destination = 0, distance = 0;
  let frame = 0, previousTick = 0, lastInput = 0;
  let visible = true, destroyed = false, atEnd = false;

  function render(p, user = false) {
    position = p;
    const ms = duration * p;
    for (const animation of animations) animation.currentTime = ms;
    stage.dataset.state = reduced() || p === 1 ? "finished" : options.paused ? "paused" :
      p === destination ? "idle" : "scrolling";
    const crossed = !atEnd && p === 1;
    atEnd = p === 1;
    if (user && crossed) options.onComplete?.();
  }

  function cancel() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
  }

  // Smooth coarse wheel notches for at most 100 ms. Reversing direction
  // replaces the pending target immediately, with no queued playback.
  function tick(now) {
    frame = 0;
    // Scroll events can arrive immediately before every paint. Keep the last
    // paint time across events so a continuous trackpad gesture never stalls.
    const dt = Math.max(0, now - previousTick);
    previousTick = now;
    const done = now - lastInput >= 100 || Math.abs(position - destination) * distance < .25;
    const next = done ? destination : position + (destination - position) * (1 - Math.exp(-dt / 28));
    render(next, true);
    if (!done && !destroyed) frame = win.requestAnimationFrame(tick);
  }
  function scroll() {
    if (!distance || destroyed || options.paused || reduced() || !visible || doc.hidden) return;
    const value = clamp(scroller.scrollTop / distance);
    // Setting scrollTop after a seek or resize may round to a device pixel.
    if (Math.abs(value - destination) * distance < .51 && value !== 0 && value !== 1) return;
    if (destination === value) return;
    destination = value;
    lastInput = win.performance.now();
    if (!frame) {
      previousTick = lastInput;
      frame = win.requestAnimationFrame(tick);
    }
  }
  function seek(p) {
    cancel();
    destination = clamp(p);
    scroller.scrollTop = destination * distance;
    render(reduced() ? 1 : destination);
  }
  function layout() {
    const length = options.scrollDistance ?? Math.round(config.scrollDistance *
      Math.max(.58, Math.min(1.25, stage.clientHeight / 560)));
    const next = Math.max(1, Math.round(length));
    if (distance === next) return;
    // Resize can precede delivery of a pending native scroll event. Consume
    // that input at the old scale before projecting the new scroll range.
    if (distance) scroll();
    distance = next;
    scroller.style.setProperty("--distance", distance + "px");
    scroller.scrollTop = destination * distance;
  }
  function access() {
    const locked = Boolean(options.paused || reduced());
    scroller.inert = locked;
    scroller.style.overflowY = locked ? "hidden" : "auto";
  }
  function visibility() {
    if (doc.hidden || !visible) {
      if (frame) {
        cancel();
        render(destination, true);
      }
    } else scroll();
  }
  on(scroller,"scroll",scroll,{passive:true});
  on(scroller,"keydown",event=>{
    if (event.ctrlKey || event.metaKey || event.altKey || options.paused || reduced()) return;
    const step = {ArrowUp:-.05,ArrowLeft:-.05,ArrowDown:.05,ArrowRight:.05,
      PageUp:-.2,PageDown:.2," ":event.shiftKey ? -.2 : .2,Home:-1,End:1}[event.key];
    if (step === undefined) return;
    event.preventDefault();
    scroller.scrollTop = Math.round(clamp(scroller.scrollTop/distance + step)*distance);
    scroll();
  });
  on(doc,"visibilitychange",visibility);
  on(win.matchMedia("(prefers-reduced-motion: reduce)"),"change",()=>{
    if (options.reducedMotion !== undefined) return;
    access();
    seek(destination);
  });
  new scope.ResizeObserver(()=>{
    if (destroyed) return;
    if (options.height == null) controller.update({height:autoHeight()});
    layout();
  }).observe(target);
  new scope.IntersectionObserver(entries=>{
    visible = entries[entries.length-1].isIntersecting;
    visibility();
  }).observe(scope.element);
  scope.addCleanup(()=>{
    destroyed = true;
    cancel();
    for (const animation of animations) animation.cancel();
  });
  access();
  layout();
  seek((options.time ?? 0) * 1000 / duration);
  return {
    ...controller,
    update(next) {
      if (destroyed) return;
      const quiet = reduced(), paused = options.paused;
      Object.assign(options,next);
      controller.update({...next, height:options.height ?? autoHeight()});
      if ("images" in next) assets();
      access();
      layout();
      if (next.time != null) seek(next.time * 1000 / duration);
      else if (quiet !== reduced() || paused !== options.paused) seek(quiet ? destination : position);
    },
  };
}
