import { createSurface } from '../motion-runtime';

export function createNavigation(target, initial, config, media) {
  let options = { ...initial };
  const scope = createSurface(target, config, options);
  const { root, on, controller, element } = scope;
  const query = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const stage = query('.stage');
  const menu = query('nav');
  const toggle = query('.toggle');
  const secondary = query('.secondary');
  const first = query('.links button');
  const output = query('output');
  const video = query('video');
  const file = query('input[type="file"]');
  const win = target.ownerDocument.defaultView;
  let open = false;
  let timer, objectUrl, visible = true, destroyed = false;

  // Preserve the recording's coordinate space on desktop. Portrait mode reflows the scene.
  function resize() {
    const width = element.clientWidth;
    const height = scope.frame.clientHeight;
    if (!width || !height) return;
    const narrow = width / height < 1.12 || (width < 560 && height >= 400);
    const zoom = narrow ? Math.min(width / 375, height / 553) : Math.min(width / 660, height / 350);
    const modeChanged = stage.classList.contains('mobile') !== narrow;
    stage.classList.toggle('mobile', narrow);
    if (secondary) query('.primary').inert = narrow && !secondary.inert;
    stage.style.width = width / zoom + 'px';
    stage.style.height = height / zoom + 'px';
    stage.style.transform = 'scale(' + zoom + ')';
    // Portrait sizing must take effect together, before the first paint.
    // Only settle CSS transitions, leaving the orbit and marquee running.
    if (modeChanged) {
      for (const motion of stage.getAnimations({subtree:true})) {
        if ('transitionProperty' in motion) motion.finish();
      }
    }
  }
  new scope.ResizeObserver(resize).observe(scope.frame);
  resize();

  function playback() {
    const paused = !visible || target.ownerDocument.hidden || scope.reduced();
    stage.classList.toggle('still', paused);
    if (!video) return;
    if (paused) video.pause();
    else video.play().catch(() => {});
  }
  on(target.ownerDocument, 'visibilitychange', playback);
  on(win.matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => {
    controller.update({});
    playback();
  });
  new scope.IntersectionObserver(([entry]) => { visible = entry.isIntersecting; playback(); }).observe(element);

  function submenu(show) {
    if (!secondary) return;
    secondary.inert = !show;
    query('.primary').inert = show && stage.classList.contains('mobile');
    first.setAttribute('aria-expanded', String(show));
    stage.classList.toggle('sub', show);
  }
  function setOpen(value, notify = false) {
    const changed = open !== value;
    open = value;
    output.hidden = true;
    stage.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) {
      if (menu.contains(root.activeElement) || notify) toggle.focus({ preventScroll: true });
      submenu(false);
      stage.removeAttribute('data-hover');
    }
    menu.inert = !open;
    for (const item of all('main,[data-rest]')) item.inert = open;
    if (changed && notify) options.onOpenChange?.(open);
  }
  function select(name) {
    if (open) setOpen(false, true);
    if (options.onNavigate) return options.onNavigate(name);
    output.textContent = options.labels?.[name] ?? name;
    output.hidden = false;
    scope.clearTimeout(timer);
    timer = scope.setTimeout(() => { output.hidden = true; }, 1600);
  }
  function setImage(node) {
    const key = node.dataset.media;
    const src = options.images?.[key] ?? media[key];
    if (node.getAttribute('src') !== src) node.src = src;
  }
  function sync() {
    for (const node of all('[data-media]')) setImage(node);
    for (const node of all('[data-copy]')) {
      const button = node.closest('button');
      const name = button.dataset.action;
      node.textContent = options.labels?.[name] ?? name;
      button.setAttribute('aria-label', node.textContent);
    }
    playback();
  }
  if (secondary) {
    first.setAttribute('aria-controls', secondary.id);
    on(query('.back'), 'click', () => { submenu(false); first.focus(); });
  }
  for (const [index, button] of all('.links button').entries()) {
    function preview() {
      stage.dataset.hover = String(index);
      if (secondary) submenu(index === 0);
    }
    on(button, 'pointerenter', e => { if (e.pointerType === 'mouse' && !(secondary && stage.classList.contains('mobile'))) preview(); });
    on(button, 'focus', () => {
      if (button.matches(':focus-visible') && !secondary) preview();
    });
  }
  on(menu, 'pointerleave', () => { if (!secondary) stage.removeAttribute('data-hover'); });
  on(stage, 'click', event => {
    const button = event.target.closest('button');
    if (button === toggle) return setOpen(!open, true);
    if (secondary && button === first) {
      submenu(true);
      if (!event.detail) secondary.querySelector('[data-action]').focus();
      return;
    }
    if (button?.dataset.action) return select(button.dataset.action);
    if (open && !button && !menu.contains(event.target)) setOpen(false, true);
  });
  on(root, 'keydown', event => {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false, true);
    } else if (event.key === 'Tab') {
      const buttons = all('button').filter(b => !b.closest('[inert]') && b.getClientRects().length);
      const current = buttons.indexOf(root.activeElement);
      event.preventDefault();
      buttons[(current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus({ preventScroll: true });
    }
  });
  if (video) {
    video.muted = true;
    on(video, 'playing', () => video.classList.add('playing'));
    on(video, 'pause', () => video.classList.remove('playing'));
  }
  const form = query('form');
  if (form) on(form, 'submit', e => {
    e.preventDefault();
    const input = query('form input');
    if (input.value.trim()) select(input.value.trim());
    else input.focus();
  });
  if (file) {
    const theme = query('.theme');
    on(theme, 'click', () => theme.setAttribute('aria-pressed', String(stage.classList.toggle('dark'))));
    const upload = query('.upload');
    function replaceImage(image) {
      if (!image?.type.startsWith('image/')) return;
      if (objectUrl) win.URL.revokeObjectURL(objectUrl);
      objectUrl = win.URL.createObjectURL(image);
      const preview = query('.orbit img');
      preview.src = objectUrl;
      query('[data-action="Progress"]').textContent = '100%';
      upload.querySelector('span').textContent = image.name;
    }
    on(upload, 'click', () => file.click());
    on(file, 'change', () => replaceImage(file.files[0]));
    on(upload, 'dragover', e => e.preventDefault());
    on(upload, 'drop', e => { e.preventDefault(); replaceImage(e.dataTransfer.files[0]); });
    scope.addCleanup(() => { if (objectUrl) win.URL.revokeObjectURL(objectUrl); });
  }
  const languages = all('.langs button');
  languages.forEach((button, i) => on(button, 'click', () => {
    languages.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const labels = ['Nuestros servicios','Tecnología','Seguridad','Nosotros','Blog','Contacto','Únete al equipo'];
    all('.links button').forEach((item, index) => {
      const text = i ? labels[index] : (options.labels?.[item.dataset.action] ?? item.dataset.action);
      item.querySelector('span').textContent = text;
      item.setAttribute('aria-label', text);
    });
    query('h1').innerHTML = i ? 'Tu socio de confianza<br>en minería subterránea' : 'Your trusted partner<br>in underground mining';
  }));
  setOpen(!!options.open);
  sync();
  scope.ready();
  return {
    ...controller,
    update(next) {
      if (destroyed) return;
      options = { ...options, ...next };
      controller.update(next);
      if (typeof next.open === 'boolean') setOpen(next.open);
      if (next.images || next.labels) sync();
      resize();
      playback();
    },
    destroy() {
      destroyed = true;
      video?.pause();
      controller.destroy();
    },
  };
}
