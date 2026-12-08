const DOT_STATES = [
  { phase: 'globe', time: 1.3, label: 'Globe' },
  { phase: 'rocket', time: 3.9, label: 'Rocket' },
  { phase: 'moon', time: 6.2, label: 'Moon phases' },
  { phase: 'moon-face', time: 8.05, label: 'Moon face' },
  { phase: 'saturn', time: 9.35, label: 'Saturn' },
  { phase: 'ufo', time: 10.55, label: 'Flying saucer' },
  { phase: 'alien', time: 11.75, label: 'Alien' },
  { phase: 'wave', time: 13.2, label: 'Waving hand' },
];
const DOT_CUES = [
  [0, -1], [.8, 0], [2.65, -1], [3.2, 1], [5.05, 2],
  [7.5, 3], [8.8, 4], [10, 5], [11.2, 6], [12.4, 7], [14.18, -1],
];

const DOT_EXPANSIONS = [
  [.792, .164, true], [2.312, .162, false],
  [3.276, .164, true], [13.894, .164, false],
];

function dotBreath(time) {
  return 1 + .015 * Math.cos(2 * Math.PI * time / 2.4 - .38);
}

function dotExpansion(time) {
  let expansion = 0;
  for (const [start, duration, opening] of DOT_EXPANSIONS) {
    if (time < start) break;
    const t = Math.min(1, (time - start) / duration);
    const eased = t * t * t * (10 + t * (-15 + 6 * t));
    expansion = opening ? eased : 1 - eased;
  }
  return expansion;
}

/** A continuous transform drives breathing; sampled pixels only supply emoji art. */
export function createDotStatus(surface, assets, motion, initial = {}) {
  const stage = surface.document.querySelector('.ds-stage');
  const design = stage.querySelector('.ds-design');
  const breathing = stage.querySelector('.ds-breath');
  const pill = stage.querySelector('.ds-pill');
  const emoji = stage.querySelector('.ds-emoji');
  const spriteFrames = [...emoji.querySelectorAll('.ds-emoji-frame')];
  const blendSprites = surface.window.CSS.supports('mix-blend-mode', 'plus-lighter');
  const spriteCache = spriteFrames.map(() => ({ atlas: -1, frame: -1 }));
  const dots = [...stage.querySelectorAll('.ds-dot')];
  const live = stage.querySelector('.ds-live');
  const owner = stage.ownerDocument;
  const media = surface.matchMedia('(prefers-reduced-motion: reduce)');
  let options = { paused: false, loop: true, speed: 1 };
  let time = 0;
  let phase = '';
  let raf = 0;
  let previousTime = null;
  let intersecting = true;
  let ready = false;
  let destroyed = false;
  let finished = false;
  let previousExpansion = -1;
  stage.setAttribute('aria-busy', 'true');

  // Validate at the public update boundary; every paint uses these normalized values.
  function apply(next) {
    options = { ...options, ...next };
    options.speed = Number.isFinite(options.speed) && options.speed > 0 ? Math.min(4, options.speed) : 1;
    if (Object.hasOwn(next, 'time') && Number.isFinite(next.time)) {
      time = Math.max(0, Math.min(motion.duration, next.time));
      finished = time >= motion.duration && !options.loop;
    }
    previousTime = null;
  }

  function paint() {
    const position = Math.min(time, motion.duration - 1 / motion.fps) * motion.fps;
    const index = Math.floor(position);
    const fraction = position - index;
    const expansion = dotExpansion(time);
    breathing.style.transform = `scale(${dotBreath(time)})`;
    if (expansion !== previousExpansion) {
      previousExpansion = expansion;
      pill.style.width = `${152 + 60 * expansion}px`;
      for (let i = 0; i < 3; i++) {
        dots[i].style.transform = `translate(calc(-50% + ${-30 + i * 30 + 30 * expansion}px), -50%)`;
      }
    }
    for (let i = 0; i < 3; i++) {
      dots[i].style.opacity = String(Math.max(.5, Math.min(1, .75 + .4 * Math.cos(2 * Math.PI * time / .8 - i * 2))));
    }
    for (let layer = 0; layer < spriteFrames.length; layer++) {
      const frame = Math.min(index + layer, motion.frames - 1);
      const atlas = Math.floor(frame / 54);
      const sprite = frame % 54;
      const element = spriteFrames[layer];
      const cached = spriteCache[layer];
      if (atlas !== cached.atlas) {
        cached.atlas = atlas;
        element.style.backgroundImage = `url("${assets[atlas]}")`;
      }
      if (frame !== cached.frame) {
        cached.frame = frame;
        element.style.backgroundPosition = `${-(sprite % 4) * 60}px ${-Math.floor(sprite / 4) * 60}px`;
        // Cancel the breathing baked into this video frame before applying the
        // shared continuous scale, so the artwork does not breathe twice.
        element.style.transform = `scale(${1 / dotBreath(frame / motion.fps)})`;
      }
      element.style.opacity = String(blendSprites ? layer === 0 ? 1 - fraction : fraction : layer === 0 ? 1 : 0);
    }
    let state = -1;
    for (const [start, nextState] of DOT_CUES) {
      if (time < start) break;
      state = nextState;
    }
    const current = DOT_STATES[state];
    const nextPhase = current?.phase ?? 'thinking';
    if (nextPhase !== phase) {
      phase = nextPhase;
      stage.dataset.phase = phase;
      live.textContent = current?.label ?? 'Thinking';
      options.onStateChange?.(phase);
    }
    if (surface.reduced()) {
      pill.setAttribute('aria-label', 'Show next emoji');
      pill.removeAttribute('aria-pressed');
    } else {
      pill.setAttribute('aria-label', options.paused || finished ? 'Resume animation' : 'Pause animation');
      pill.setAttribute('aria-pressed', String(Boolean(options.paused || finished)));
    }
  }

  function canRun() {
    return ready && !destroyed && !options.paused && !finished && intersecting && !owner.hidden && !surface.reduced();
  }

  function tick(now) {
    raf = 0;
    if (!canRun()) { previousTime = null; return; }
    if (previousTime !== null) time += (now - previousTime) / 1000 * options.speed;
    previousTime = now;
    if (time >= motion.duration) {
      if (options.loop) time %= motion.duration;
      else { time = motion.duration; finished = true; }
    }
    paint();
    if (canRun()) raf = surface.requestAnimationFrame(tick);
  }

  function refresh() {
    if (destroyed) return;
    if (raf) surface.cancelAnimationFrame(raf);
    raf = 0;
    previousTime = null;
    paint();
    if (canRun()) raf = surface.requestAnimationFrame(tick);
  }

  function replay() {
    time = 0;
    finished = false;
    options.paused = false;
    options.onPausedChange?.(false);
    refresh();
  }

  function seekState(direction) {
    const current = DOT_STATES.findIndex(state => state.phase === phase);
    const next = current < 0
      ? (direction > 0 ? DOT_STATES.findIndex(state => state.time > time) : DOT_STATES.findLastIndex(state => state.time < time))
      : (current + direction + DOT_STATES.length) % DOT_STATES.length;
    time = DOT_STATES[next < 0 ? direction > 0 ? 0 : DOT_STATES.length - 1 : next].time;
    finished = false;
    refresh();
  }

  surface.on(pill, 'click', () => {
    if (surface.reduced()) { seekState(1); return; }
    if (finished) { replay(); return; }
    options.paused = !options.paused;
    options.onPausedChange?.(options.paused);
    refresh();
  });
  surface.on(pill, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Home' || event.key.toLowerCase() === 'r') {
      event.preventDefault(); replay();
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      seekState(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  surface.on(owner, 'visibilitychange', refresh);
  surface.on(media, 'change', refresh);

  const resize = new surface.ResizeObserver(() => {
    design.style.setProperty('--ds-scale', String(Math.min(stage.clientWidth, stage.clientHeight) / 360));
  });
  resize.observe(stage);
  const visibility = new surface.IntersectionObserver(([entry]) => {
    intersecting = entry.isIntersecting;
    refresh();
  });
  visibility.observe(stage);

  apply(initial);
  // Reduced-motion users see a stable, expanded state and can still choose every emoji.
  if (surface.reduced() && !Object.hasOwn(initial, 'time')) time = DOT_STATES[0].time;
  paint();
  const images = assets.map(source => {
    const image = owner.createElement('img');
    image.src = source;
    return image;
  });
  Promise.all(images.map(image => image.decode())).then(() => {
    if (destroyed) return;
    ready = true;
    stage.dataset.ready = 'true';
    stage.setAttribute('aria-busy', 'false');
    refresh();
    surface.window.parent.postMessage({ type: 'leibox-preview-ready', slug: 'dot-status' }, '*');
  }).catch(() => {
    if (!destroyed) {
      stage.dataset.ready = 'error';
      stage.setAttribute('aria-busy', 'false');
      emoji.style.visibility = 'hidden';
      live.textContent = 'Emoji artwork unavailable';
      pill.setAttribute('aria-label', 'Emoji artwork unavailable');
    }
  });

  return {
    update(next = {}) { apply(next); refresh(); },
    getState() { return { time, phase, paused: Boolean(options.paused || finished) }; },
    destroy() {
      destroyed = true;
      if (raf) surface.cancelAnimationFrame(raf);
      resize.disconnect();
      visibility.disconnect();
    },
  };
}
