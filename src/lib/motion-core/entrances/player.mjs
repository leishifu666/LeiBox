import { createSurface } from "../motion-runtime";

// The tracks use frame numbers from the 30 fps study. The browser interpolates
// at the display refresh rate. Every layer shares one zero and one end time.
export function prepareScene(target, initial, config, media, choreograph) {
  const doc = target.ownerDocument;
  const win = doc.defaultView;
  const options = { ...initial };
  const autoHeight = () => Math.max(240, Math.round(target.clientWidth * config.height / config.width));
  const scope = createSurface(target, config, { ...options, height: options.height ?? autoHeight() });
  const { root } = scope;
  const stage = root.querySelector(".stage");
  const video = root.querySelector("video");
  const duration = config.frames * 1000 / 30;
  const animations = [];

  function track(selector, property, points, ease = "linear") {
    const nodes = typeof selector === "string" ? root.querySelectorAll(selector) : [selector];
    const keys = points.map(([frame, value, easing]) => ({
      offset: frame / config.frames, [property]: value, easing: easing ?? ease,
    }));
    if (keys[0].offset > 0) keys.unshift({ ...keys[0], offset: 0 });
    if (keys.at(-1).offset < 1) keys.push({ ...keys.at(-1), offset: 1 });
    for (const node of nodes) {
      const animation = node.animate(keys, { duration, fill: "both" });
      animation.pause();
      animations.push(animation);
    }
  }

  function assets() {
    const url = key => options.images?.[key === "soft" ? "robot" : key] || media[key];
    for (const node of root.querySelectorAll("[data-media]")) {
      const src = url(node.dataset.media);
      if (config.scrollDistance) node.toggleAttribute("data-custom", src !== media[node.dataset.media]);
      if (node.getAttribute("src") !== src) node.src = src;
    }
    if (video) video.poster = url("robot");
  }

  const rise = (selector, start, end, distance = 105) => {
    track(selector, "transform", [[start, "translateY(" + distance + "%)"], [end, "translateY(0%)"]], "cubic-bezier(.18,.8,.24,1)");
    track(selector, "opacity", [[start, 0], [end, 1]], "ease-out");
  };
  choreograph({ root, track, rise });
  assets();
  return { scope, options, assets, duration, animations, autoHeight, video, stage, doc, win };
}

export function createEntrance(target, initial, config, media, choreograph) {
  const { scope, options, assets, duration, animations, autoHeight, video, stage, doc, win } =
    prepareScene(target, initial, config, media, choreograph);
  const { on, root, controller, reduced } = scope;
  let visible = true, destroyed = false, complete = false;
  const clock = animations[0];
  let preparing = true;

  function sync() {
    if (destroyed) return;
    const stopped = preparing || reduced() || options.paused || doc.hidden || !visible || complete;
    for (const animation of animations) {
      if (stopped) {
        animation.pause();
        if (reduced()) animation.currentTime = duration;
      } else if (animation.playState !== "running") animation.play();
    }
    stage.dataset.state = reduced() || complete ? "finished" : stopped ? "paused" : "playing";
    if (!video) return;
    if (stopped) video.pause();
    else if (video.paused) void video.play().catch(() => { /* The local poster stays visible. */ });
  }

  function seek(seconds) {
    complete = false;
    const ms = Math.min(duration, Math.max(0, seconds * 1000));
    // Setting currentTime after pause commits the hold time immediately, even
    // if the compositor has not acknowledged a previous play request yet.
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = ms;
    }
    if (video) video.currentTime = ms / 1000;
    sync();
  }

  on(clock, "finish", () => {
    if (complete || destroyed || clock.currentTime < duration || reduced()) return;
    complete = true;
    sync();
    options.onComplete?.();
  });
  on(root.querySelector("button"), "click", () => seek(0));
  on(doc, "visibilitychange", sync);
  on(win.matchMedia("(prefers-reduced-motion: reduce)"), "change", () => {
    if (options.reducedMotion === undefined) seek(0);
  });
  new scope.IntersectionObserver(entries => {
    // A sandboxed preview can report hidden and visible in the same delivery.
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(scope.element);
  new scope.ResizeObserver(() => {
    if (!destroyed && options.height == null) controller.update({ height: autoHeight() });
  }).observe(target);
  scope.addCleanup(() => {
    destroyed = true;
    for (const animation of animations) animation.cancel();
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
  });
  seek(options.time ?? 0);
  // Decode each bundled image only once. External replacements must not block
  // the timeline if a user's server is slow or an asset is unavailable.
  const images = new Map();
  for (const img of root.querySelectorAll("img")) {
    if (img.src.startsWith("data:")) images.set(img.src, img);
  }
  Promise.allSettled([...images.values()].map(img => img.decode())).then(() => {
    // Give the first pose a paint before starting the compositor clock.
    if (destroyed) return;
    let paint = win.requestAnimationFrame(() => {
      paint = win.requestAnimationFrame(() => {
        preparing = false;
        sync();
      });
    });
    scope.addCleanup(() => win.cancelAnimationFrame(paint));
  });
  return {
    ...controller,
    update(next) {
      if (destroyed) return;
      const previous = reduced();
      Object.assign(options, next);
      controller.update({ ...next, height: options.height ?? autoHeight() });
      if ("images" in next) assets();
      if (next.time != null || previous !== reduced()) seek(next.time ?? 0);
      else sync();
    },
  };
}
