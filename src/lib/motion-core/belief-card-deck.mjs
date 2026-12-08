import { createSurface } from './motion-runtime';

const EN = [
  'What would the world lose if your company disappeared?',
  'Which rule in your industry is ready to be rewritten?',
  'What do your customers wish you understood?',
  'What questions are your competitors most scared to ask?',
  'What belief would you keep even if it cost you business?',
  'Who will feel the biggest difference when you get this right?',
  'What promise can only your team keep?',
  'What are you willing to change your mind about?',
  'What would you build if you started again today?',
];
const ZH = [
  '如果你的公司消失，世界会失去什么？',
  '你所在行业的哪条规则，应该被重写？',
  '客户最希望你理解的，是什么？',
  '你的竞争对手最害怕提出什么问题？',
  '哪一种信念，值得你放弃眼前的生意？',
  '如果这件事做对了，谁的生活会改变最多？',
  '有什么承诺，只有你的团队能够兑现？',
  '对于什么事情，你愿意改变自己的想法？',
  '如果今天重新开始，你会创造什么？',
];
const PALETTES = [
  ['#fbefbe','#589bd1','#292c2a','#ffdb46'],
  ['#c9e1cd','#58ae78','#ff704a','#292c2a'],
  ['#cdddED','#589bd1','#ffdb46','#292c2a'],
  ['#fbd0c3','#ff7045','#ffdb46','#30312d'],
  ['#cdddED','#589bd1','#ff7045','#292c2a'],
  ['#fbefbe','#292c2a','#56aa77','#ffdb46'],
  ['#c9e1cd','#589bd1','#292c2a','#58ae78'],
  ['#cdddED','#589bd1','#58ae78','#cdddED'],
  ['#fbd0c3','#ff7045','#fbd0c3','#ff7045'],
];
const mod = (n, count) => ((n % count) + count) % count;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const spring = (state, target, k, c, dt) => {
  state.v += ((target - state.x) * k - c * state.v) * dt;
  state.x += state.v * dt;
  if (Math.abs(state.x - target) < .00005 && Math.abs(state.v) < .0001) { state.x = target; state.v = 0; }
};

// Each field is mirrored before sampling, so changing ink never breaks symmetry.
function paintInk(context, variant, time) {
  const palette = PALETTES[variant], w = 52, h = 74;
  context.fillStyle = palette[0];
  context.fillRect(0, 0, w, h);
  const phase = time * .42 + variant * .83;
  for (let row = 0; row < h / 2; row++) {
    const y = (h / 2 - row - .5) / (h / 2);
    for (let col = 0; col < w / 2; col++) {
      const x = (w / 2 - col - .5) / (w / 2);
      const edge = Math.sin(col * 127.1 + row * 311.7 + variant * 37) * 43758.5453;
      const grain = ((edge - Math.floor(edge)) - .5) * .13;
      const wave = Math.sin(x * 12 + Math.sin(phase) * .8) * Math.cos(y * 13 + Math.cos(phase * .7)) * .055;
      const r = Math.sqrt((x / .93) ** 2 + (y / .72) ** 2);
      let color = 0;
      if (variant === 0) {
        const f = Math.cos(x * 8.5 + Math.cos(y * 7 + Math.sin(phase)) * .9) * Math.cos(y * 10.2 + Math.cos(x * 9 + phase * .2) * .65) + Math.cos(x * 17) * Math.cos(y * 19) * .18 + wave + grain;
        if (x < .95 && y < .94) color = f > .32 ? 3 : f > -.3 ? 1 : 2;
      } else if (variant === 1) {
        const f = Math.cos(x * 8 + Math.cos(y * 10) * .95 + Math.sin(phase) * .5) + Math.cos(y * 11 + Math.cos(x * 9) * .85 + Math.cos(phase) * .4) + Math.cos(x * 17) * Math.cos(y * 22) * .3 + grain * 3;
        if (x < .94 + wave && y < .80 + wave) color = f > 1.05 ? 0 : f > -.3 ? 1 : f > -1 ? 2 : 3;
      } else if (variant === 2) {
        const a = Math.atan2(y * 1.7, x), rim = .76 + Math.sin(a * 6 + Math.sin(phase) * .4) * .16 + wave + grain;
        if (r < rim) color = r < .29 + wave ? 0 : x > .65 || y > .50 ? 2 : 1;
        if (r < rim && x < .3 && y > .43) color = 3;
      } else if (variant === 3) {
        const outer = ((x - .49) / .41) ** 2 + ((y - .25) / .56) ** 2;
        if (outer < 1 + wave * 4 + grain * 2) color = 3;
        const core = .36 - y * .26 + Math.cos(y * 13 + phase) * .055 + wave;
        if (x < core + .12 + grain && y < .9 + grain) color = 2;
        if (x < core + grain && y < .8 + grain) color = 1;
        if (x < .08 && (Math.abs(y - .49) < .08 || y < .08)) color = 0;
      } else if (variant === 4) {
        if (r < .76 + wave + grain) color = 1;
        if (x < .12 + wave && y < .30 + grain) color = 2;
        if (x < .06 && Math.abs(y - .15) < .035) color = 3;
      } else if (variant === 5) {
        const rr = Math.sqrt((x / .96) ** 2 + (y / .58) ** 2);
        if (rr < .88 + wave + grain) color = 1;
        if ((x - .24) ** 2 + (y - .16) ** 2 < .025 + wave * .2) color = 2;
        if (x < .11 + wave && y < .2 + grain) color = 3;
      } else if (variant === 6) {
        const rr = Math.sqrt((x / .86) ** 2 + (y / .82) ** 2);
        if (rr < .9 + wave + grain) color = 1;
        if (rr < .59 + wave + grain) color = 3;
        if (x < .35 + wave && y < .55 && Math.cos(y * 13 + Math.sin(phase) * .8) * Math.cos(x * 12) > -.1) color = 2;
      } else if (variant === 7) {
        if (r < .89 + wave + grain && r > .47 + wave + grain) color = 1;
        if (x < .65 && x > .45 && y < .12 + wave) color = 2;
      } else {
        const f = Math.cos(x * 10 + Math.sin(phase) * .4) + Math.cos(y * 12 + Math.cos(phase) * .6);
        if (r < .83 + grain && f > .6 + wave) color = 1;
      }
      if (!color) continue;
      context.fillStyle = palette[color];
      context.fillRect(col, row, 1, 1);
      context.fillRect(w - col - 1, row, 1, 1);
      context.fillRect(col, h - row - 1, 1, 1);
      context.fillRect(w - col - 1, h - row - 1, 1, 1);
    }
  }
}

function paintFrontInk(context, back, variant, time) {
  if (variant !== 3) {
    context.drawImage(back, 0, 0, 52, 26, 0, 0, 52, 26);
    return;
  }
  const palette = PALETTES[variant];
  context.fillStyle = palette[0]; context.fillRect(0, 0, 52, 26);
  for (let row = 0; row < 26; row++) {
    const y = row / 25;
    for (let col = 0; col < 26; col++) {
      const x = (25.5 - col) / 26;
      const grain = (Math.sin(row * 53.31 + col * 71.17) * 43291.1 % 1) * .025;
      const edge = .60 + .35 * Math.sin(Math.PI * (y + .1)) + Math.cos(y * 17 + time * .4) * .025 + grain;
      const core = Math.max(0, y - .15) ** 1.7 * .65 + Math.sin(y * 13 + time * .5) * .018;
      let color = x < edge ? 3 : 0;
      if (x < core + .055 && y > .1) color = 2;
      if (x < core - .035 && y > .25) color = 1;
      if (y > .88 && Math.abs(x - .13) < .045) color = 0;
      context.fillStyle = palette[color];
      context.fillRect(col, row, 1, 1); context.fillRect(51 - col, row, 1, 1);
    }
  }
}

export function createBeliefCardDeck(target, initial, css, icons) {
  const scope = createSurface(target, {
    width: 1200, height: 675, responsive: true, css,
    markup: `<section class="bd-scene" tabindex="0" role="region" aria-label="Brand belief cards"><div class="bd-grid"></div><header class="bd-header"><span aria-hidden="true">${icons.mark}</span><span>leibox.design</span></header><div class="bd-rail"></div><button type="button" class="bd-dismiss" hidden>${icons.close}</button><nav class="bd-nav"><button type="button" class="bd-control" data-step="-1">${icons.left}</button><button type="button" class="bd-control" data-step="1">${icons.right}</button></nav><p class="bd-sr" role="status" aria-live="polite"></p></section>`,
  }, initial);
  const { root, on } = scope;
  const doc = target.ownerDocument, browser = doc.defaultView;
  const scene = root.querySelector('.bd-scene'), rail = root.querySelector('.bd-rail');
  const grid = root.querySelector('.bd-grid'), nav = root.querySelector('.bd-nav');
  const dismiss = root.querySelector('.bd-dismiss'), status = root.querySelector('[role=status]');
  const preference = browser.matchMedia('(prefers-reduced-motion: reduce)');
  let options = { index: 2, active: null, locale: 'en', paused: false, ...initial };
  let index = clamp(Math.round(options.index), 0, 8), active = options.active == null ? null : clamp(Math.round(options.active), 0, 8);
  let orbit = { x: index, v: 0 }, destination = index;
  let width = 1200, height = 675, frame = 0, previousTime = 0, inkTime = options.time ?? 0, lastInk = -1;
  let visible = true, destroyed = false, drag = null, skipClick = false;
  const cards = Array.from({ length: 9 }, (_, i) => {
    const card = doc.createElement('button');
    card.type = 'button'; card.className = 'bd-card'; card.dataset.index = String(i);
    card.innerHTML = `<span class="bd-face bd-back" aria-hidden="true"><canvas class="bd-ink" width="52" height="74"></canvas></span><span class="bd-face bd-front" aria-hidden="true"><span class="bd-copy"><span class="bd-category"></span><span class="bd-question"></span></span><span class="bd-art"><canvas class="bd-ink" width="52" height="26"></canvas></span></span>`;
    rail.append(card);
    const canvases = [...card.querySelectorAll('canvas')];
    return { card, canvases, contexts: canvases.map(c => c.getContext('2d')), lift: { x: active === i ? 1 : 0, v: 0 } };
  });

  const reduced = () => scope.reduced();
  const questions = () => options.questions ?? (options.locale === 'zh' ? ZH : EN);
  function copy() {
    const zh = options.locale === 'zh';
    scene.setAttribute('aria-label', zh ? '品牌信念卡牌' : 'Brand belief cards');
    dismiss.setAttribute('aria-label', zh ? '收起卡牌' : 'Close card');
    nav.setAttribute('aria-label', zh ? '切换卡牌' : 'Browse cards');
    nav.querySelector('[data-step="-1"]').setAttribute('aria-label', zh ? '上一张卡牌' : 'Previous card');
    nav.querySelector('[data-step="1"]').setAttribute('aria-label', zh ? '下一张卡牌' : 'Next card');
    cards.forEach(({ card }, i) => {
      const question = questions()[i] ?? (zh ? ZH[i] : EN[i]);
      card.querySelector('.bd-question').textContent = question;
      card.querySelector('.bd-category').textContent = zh ? '关于品牌的提问' : 'Foundational Questions';
      card.setAttribute('aria-label', question);
    });
    status.textContent = active === null ? '' : questions()[active] ?? EN[active];
  }
  function snap() {
    orbit = { x: destination, v: 0 };
    cards.forEach(({ lift }, i) => { lift.x = active === i ? 1 : 0; lift.v = 0; });
  }
  function render(forceInk = false) {
    const scale = Math.max(width / 1920, .46), smallW = 292 * scale, smallH = 408 * scale;
    const largeW = Math.min(width - 48, 538 * Math.max(width / 1920, .56), (height - 92) * 538 / 754), largeH = largeW * 754 / 538;
    const radius = 1650 * scale, openness = clamp(Math.max(...cards.map(c => c.lift.x)), 0, 1);
    const drawInk = forceInk || Math.abs(inkTime - lastInk) >= .08 || lastInk < 0;
    cards.forEach(({ card, contexts, lift }, i) => {
      const delta = mod(i - orbit.x + 4.5, 9) - 4.5, angle = delta * Math.PI / 12;
      const p = clamp(lift.x, 0, 1), x = Math.sin(angle) * radius * (1 - p), y = (1 - Math.cos(angle)) * radius * (1 - p);
      const w = smallW + (largeW - smallW) * p, h = smallH + (largeH - smallH) * p;
      const inView = Math.abs(delta) < 4.3 || p > .001;
      card.hidden = !inView;
      card.style.width = `${w}px`; card.style.height = `${h}px`;
      card.style.borderRadius = `${(12 + 8 * p) * Math.max(scale, .65)}px`;
      card.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotateZ(${angle * 180 / Math.PI * (1 - p)}deg) rotateY(${180 * p}deg)`;
      card.style.zIndex = String(Math.round(p > .001 ? 100 + p * 100 : 20 - Math.abs(delta)));
      const blur = Math.max(0, openness - p) * 18 * scale;
      // A non-none filter flattens preserve-3d, even at blur(0), hiding the question face.
      card.style.filter = blur > .01 ? `blur(${blur}px)` : 'none';
      card.style.setProperty('--bd-type', `${largeW * (options.locale === 'zh' ? .087 : .093)}px`);
      card.style.setProperty('--bd-small', `${Math.max(9, largeW * .034)}px`);
      card.querySelector('.bd-back').style.padding = `${14 * scale}px`;
      card.querySelector('.bd-back .bd-ink').style.borderRadius = `${5 * scale}px`;
      card.setAttribute('aria-expanded', String(active === i));
      card.tabIndex = active === null ? (i === index ? 0 : -1) : (active === i ? 0 : -1);
      card.inert = active !== null && active !== i;
      if (drawInk && inView) {
        paintInk(contexts[0], i, inkTime);
        paintFrontInk(contexts[1], contexts[0].canvas, i, inkTime);
      }
    });
    if (drawInk) lastInk = inkTime;
    grid.style.opacity = String(1 - openness);
    nav.hidden = active !== null || openness > .1;
    dismiss.hidden = active === null;
    if (active !== null) {
      dismiss.style.left = `${width / 2 + largeW / 2 - 48}px`;
      dismiss.style.top = `${height / 2 - largeH / 2 + 10}px`;
    }
    scene.dataset.active = active === null ? '' : String(active);
    scene.dataset.index = String(index);
    scene.dataset.time = inkTime.toFixed(3);
    scene.dataset.ready = 'true';
  }
  function stop() {
    if (frame) browser.cancelAnimationFrame(frame);
    frame = 0; previousTime = 0;
  }
  function tick(now) {
    frame = 0;
    const elapsed = previousTime ? Math.min((now - previousTime) / 1000, .05) : 0;
    previousTime = now; inkTime += elapsed;
    let remaining = elapsed;
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120);
      spring(orbit, destination, 150, 24, dt);
      cards.forEach(({ lift }, i) => spring(lift, active === i ? 1 : 0, 240, 29, dt));
      remaining -= dt;
    }
    render();
    start();
  }
  function start() {
    if (!frame && !destroyed && visible && !doc.hidden && !options.paused && !reduced()) frame = browser.requestAnimationFrame(tick);
  }
  function refresh() {
    stop();
    if (reduced()) snap();
    render(true); start();
  }
  function choose(next, emit = true, restore = false) {
    if (next === active) return;
    const previous = active;
    active = next;
    copy();
    if (reduced() || options.paused) snap();
    render(); start();
    if (restore && previous !== null) cards[previous].card.focus({ preventScroll: true });
    if (emit) options.onActiveChange?.(active);
  }
  function move(next, emit = true) {
    destination = next; index = mod(Math.round(next), 9);
    if (active !== null) choose(null, emit);
    if (reduced() || options.paused) snap();
    render(); start();
    if (emit) options.onIndexChange?.(index);
  }
  on(rail, 'click', event => {
    if (skipClick) { skipClick = false; return; }
    const button = event.target.closest('.bd-card');
    if (button) choose(active === Number(button.dataset.index) ? null : Number(button.dataset.index));
    else if (active !== null) choose(null, true, true);
  });
  on(dismiss, 'click', () => choose(null, true, true));
  on(nav, 'click', event => {
    const button = event.target.closest('[data-step]');
    if (button) move(Math.round(destination) + Number(button.dataset.step));
  });
  on(scene, 'keydown', event => {
    if (event.key === 'Escape' && active !== null) { event.preventDefault(); choose(null, true, true); }
    else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      move(event.key === 'Home' ? 0 : event.key === 'End' ? 8 : Math.round(destination) + (event.key === 'ArrowLeft' ? -1 : 1));
      cards[index].card.focus({ preventScroll: true });
    } else if ((event.key === 'Enter' || event.key === ' ') && event.target === scene) { event.preventDefault(); choose(index); }
  });
  on(scene, 'wheel', event => {
    if (active !== null || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1;
    move(destination + (event.deltaX || event.deltaY) * unit / (292 * Math.max(width / 1920, .46) * 1.5));
  }, { passive: false });
  on(rail, 'pointerdown', event => {
    if (active !== null || event.button !== 0 || drag) return;
    skipClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: destination, moved: false };
  });
  on(rail, 'pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { drag = null; return; }
    if (!drag.moved && Math.abs(dx) < 7) return;
    if (!drag.moved) { rail.setPointerCapture(event.pointerId); drag.moved = true; rail.dataset.dragging = 'true'; }
    destination = drag.from - dx / (292 * Math.max(width / 1920, .46) * 1.4);
    start();
  });
  function finishDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.moved;
    drag = null; rail.dataset.dragging = 'false';
    if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    if (moved) { skipClick = true; move(Math.round(destination)); }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) on(rail, type, finishDrag);
  on(doc, 'visibilitychange', refresh);
  on(preference, 'change', refresh);
  const resize = new scope.ResizeObserver(() => {
    width = scene.clientWidth; height = scene.clientHeight; render(true);
  });
  resize.observe(scene);
  const visibility = new scope.IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
  visibility.observe(scope.element);
  copy(); if (reduced()) snap(); refresh();
  return {
    ...scope.controller,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next }; scope.controller.update(next);
      if (Object.hasOwn(next, 'index') && Number.isFinite(next.index)) move(orbit.x + (clamp(Math.round(next.index), 0, 8) - mod(Math.round(orbit.x), 9)), false);
      if (Object.hasOwn(next, 'active')) choose(next.active == null ? null : clamp(Math.round(next.active), 0, 8), false);
      if (Object.hasOwn(next, 'time') && Number.isFinite(next.time)) inkTime = Math.max(0, next.time);
      copy(); refresh();
    },
    destroy() { if (destroyed) return; destroyed = true; stop(); resize.disconnect(); visibility.disconnect(); scope.controller.destroy(); },
  };
}
