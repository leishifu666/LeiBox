'use client';

import { useId, useLayoutEffect, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { getDeadwaxLayout, recordInk, type Pose } from './layout';
import RecordAudio, { type RecordAudioHandle } from './RecordAudio';
import type { DeadwaxProps, DeadwaxRecord, DeadwaxView } from './types';
import './deadwax.css';

gsap.registerPlugin(CustomEase);
const slideEase = CustomEase.create('', '.16,1,.3,1');
const turnEase = CustomEase.create('', '.65,0,.25,1');
const liftEase = CustomEase.create('', '.3,0,.2,1');

export type { DeadwaxProps, DeadwaxRecord, DeadwaxView } from './types';

type Engine = {
  select: (index: number) => void;
  step: (direction: number) => void;
  view: (view: DeadwaxView) => void;
  scroll: (delta: number, immediate?: boolean) => void;
  hover: (index: number) => void;
  playback: (playing: boolean) => void;
};

function SpineLabel({ record }: { record: DeadwaxRecord }) {
  return <><i className="dw-spine-wear" /><span className="dw-spine-type"><strong>{record.title}</strong><em>{record.artist}</em></span><i className="dw-spine-mark" /></>;
}

function Sleeve({ record }: { record?: DeadwaxRecord }) {
  if (!record) return null;
  const style = { '--dw-book-color': record.color, '--dw-book-ink': record.textColor ?? recordInk(record.color) } as CSSProperties;
  return <>
    <div className="dw-cover-shadow" />
    <div className="dw-cover-back" style={style} />
    <div className="dw-cover-edge dw-cover-top" style={style} />
    <div className="dw-cover-edge dw-cover-bottom" style={style} />
    {['left', 'right'].map(side => <div key={side} className={`dw-cover-side dw-cover-${side}`} style={style}><div className="dw-spine dw-mini-spine"><SpineLabel record={record} /></div></div>)}
    <div className="dw-cover-front" style={{ backgroundColor: record.color }}>
      <div className="dw-cover-placeholder"><strong>{record.title}</strong><span>{record.artist}</span></div>
      {/* Arbitrary consumer image URLs must also work outside a Next image host configuration. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={record.cover} alt={`${record.title} — ${record.artist}`} draggable={false} decoding="async" onLoad={event => { event.currentTarget.style.opacity = '1'; }} onError={event => { event.currentTarget.style.opacity = '0'; }} />
    </div>
  </>;
}

export default function Deadwax({ records, brand = 'LEIBOX', status = 'Records · Listening room', defaultSelectedId, defaultView = 'shelf', showPlayer = true, reducedMotion, className = '', style, onSelect, onViewChange, onPlaybackChange }: DeadwaxProps) {
  const panelId = useId();
  const labelPathId = `${useId().replaceAll(':', '')}-label`;
  const initialRecord = records.find(record => record.id === defaultSelectedId) ?? records[0];
  const [selectedId, setSelectedId] = useState(initialRecord?.id);
  const [view, setView] = useState<DeadwaxView>(defaultView);
  const [slots, setSlots] = useState<readonly (DeadwaxRecord | undefined)[]>([initialRecord, initialRecord]);
  const [playing, setPlaying] = useState(false);
  const currentSelection = useRef(initialRecord?.id);
  const currentView = useRef(defaultView);
  const selected = records.find(record => record.id === selectedId) ?? records[0];
  const root = useRef<HTMLElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const plank = useRef<HTMLDivElement>(null);
  const covers = useRef<(HTMLButtonElement | null)[]>([]);
  const spines = useRef<(HTMLButtonElement | null)[]>([]);
  const disc = useRef<HTMLButtonElement>(null);
  const discFace = useRef<HTMLDivElement>(null);
  const arm = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const audio = useRef<RecordAudioHandle>(null);
  const engine = useRef<Engine | null>(null);
  const callbacks = useRef({ onSelect, onViewChange, onPlaybackChange });
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  useEffect(() => { callbacks.current = { onSelect, onViewChange, onPlaybackChange }; }, [onSelect, onViewChange, onPlaybackChange]);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !records.length) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedMotion ?? motion.matches;
    let active = Math.max(0, records.findIndex(record => record.id === currentSelection.current));
    let mode = currentView.current;
    let layer = 0;
    let returning = -1;
    let hovered = -1;
    let busy = false;
    let queued = -1;
    let disposed = false;
    let offset = 0;
    let scrollTarget = 0;
    let resizeFrame = 0;
    let selection: gsap.core.Timeline | undefined;
    let movement: gsap.core.Timeline | undefined;
    let scrollTween: gsap.core.Tween | undefined;
    const scrollProxy = { value: 0 };
    const rotation = { speed: 0, angle: 0 };
    let isPlaying = false;
    let layout = getDeadwaxLayout(element.clientWidth, element.clientHeight, mode, records.length, 88);
    const coverState = [{ ...layout.cover, alpha: 1 }, { ...layout.cover, alpha: 0 }];
    const context = gsap.context(() => {}, element);
    const animate = (run: () => void) => context.add(run);
    const duration = (value: number) => reduced ? 0 : value;
    const coverPose = (pose: Pose) => ({ x: pose.x, y: pose.y, scale: pose.size / 100, rotationY: pose.rotationY, rotation: pose.rotation });
    // Scale before the 3D turn: reversing this order magnifies the sleeve's depth.
    const renderCover = (slot: number) => {
      const node = covers.current[slot];
      if (!node) return;
      const pose = coverState[slot];
      node.style.transform = `translate(${pose.x - 50}px,${pose.y - 50}px) perspective(${Math.max(900, pose.size * 6)}px) scale(${pose.size / 100}) rotateZ(${pose.rotation}deg) rotateY(${pose.rotationY}deg)`;
      node.style.opacity = String(pose.alpha);
      node.style.visibility = pose.alpha < 0.02 ? 'hidden' : '';
    };
    const setData = (name: string, value: string) => { element.dataset[name] = value; };
    const bookStyle = () => {
      const vars: Record<string, string> = {
        '--dw-sw': `${layout.spineWidth}px`, '--dw-sh': `${layout.spineHeight}px`,
        '--dw-font': `${layout.fontSize}px`, '--dw-cap-width': `${layout.captionWidth}px`,
        '--dw-spine-font': `${layout.spineWidth * 0.48 < 10 ? 8 : layout.spineWidth * 0.48 < 14 ? 12 : 16}px`,
        '--dw-artist-font': `${layout.spineWidth * 0.34 < 10 ? 8 : 12}px`,
        '--dw-thickness': `${layout.spineWidth * 100 / layout.spineHeight}px`,
        '--dw-book-scale': String(100 / layout.spineHeight),
      };
      Object.entries(vars).forEach(([name, value]) => element.style.setProperty(name, value));
    };
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (width < 810 && mode === 'pile') {
        mode = 'shelf';
        currentView.current = mode;
        setView(mode);
        callbacks.current.onViewChange?.(mode);
      }
      layout = getDeadwaxLayout(width, height, mode, records.length, caption.current?.offsetHeight ?? 88);
      bookStyle();
      layout = getDeadwaxLayout(width, height, mode, records.length, caption.current?.offsetHeight ?? 88);
      setData('mobile', String(layout.mobile));
      setData('view', mode);
    };
    const spinePose = (index: number) => {
      const rank = index < active ? index : index - 1;
      const total = Math.max(0, records.length - 1) * (layout.spineWidth + 3);
      const along = rank * (layout.spineWidth + 3) + layout.spineWidth / 2;
      const hover = index === hovered ? 1 : 0;
      if (mode === 'pile') return {
        x: layout.pileX + layout.spineHeight * layout.scale / 2 - hover * 14,
        y: layout.pileY + along * layout.scale - offset,
        rotation: 90, scale: layout.scale,
      };
      const wrapped = total > layout.width ? ((along - offset + total / 2) % total + total) % total : along;
      return { x: (layout.width - total) / 2 + wrapped, y: layout.shelfY + layout.spineHeight / 2 - hover * 10, rotation: 0, scale: 1 };
    };
    const placeSpines = (smooth = false) => {
      spines.current.forEach((spine, index) => {
        if (!spine) return;
        const visible = index !== active && index !== returning;
        const props = { ...spinePose(index), autoAlpha: visible ? 1 : 0 };
        if (smooth) gsap.to(spine, { ...props, duration: duration(0.7), ease: 'power3.out', overwrite: true });
        else gsap.set(spine, props);
      });
    };
    const positionArm = (immediate = false) => {
      const radius = layout.disc.size / 2;
      const x = layout.disc.x + radius * 1.02;
      const y = layout.disc.y - radius * 0.82;
      const endX = isPlaying ? layout.disc.x + radius * 0.93 * Math.cos(-Math.PI / 2 + 0.9) : x + radius * 0.16;
      const endY = isPlaying ? layout.disc.y + radius * 0.93 * Math.sin(-Math.PI / 2 + 0.9) : y + radius * 0.95;
      gsap.to(arm.current, { x, y: y - 3, width: Math.hypot(endX - x, endY - y), rotation: Math.atan2(endY - y, endX - x) * 180 / Math.PI, duration: immediate ? 0 : duration(0.65), ease: 'power2.inOut', overwrite: true });
    };
    const applyColor = () => {
      const record = records[active];
      gsap.to(element, { '--dw-field': record.color, '--dw-on': record.textColor ?? recordInk(record.color), duration: duration(1.1), ease: 'power3.out', overwrite: 'auto' });
    };
    const arrange = (smooth = false) => {
      measure();
      movement?.kill();
      movement = gsap.timeline();
      const time = smooth ? duration(0.9) : 0;
      movement.to(field.current, { clipPath: `inset(0px ${layout.fieldRight}px ${layout.fieldBottom}px 0px)`, duration: time, ease: 'power3.out' }, 0)
        .to(coverState[layer], { ...layout.cover, duration: time, ease: 'power3.out', onUpdate: () => renderCover(layer) }, 0)
        .to(disc.current, { ...coverPose(layout.disc), autoAlpha: 1, duration: time, ease: 'power3.out' }, 0)
        .to(caption.current, { ...layout.caption, duration: time, ease: 'power3.out' }, 0)
        .to(heading.current, { ...layout.heading, autoAlpha: mode === 'pile' ? 1 : 0, duration: time, ease: 'power3.out' }, 0)
        .to(player.current, { x: layout.player.x, y: layout.player.y, width: layout.player.width, duration: time, ease: 'power3.out' }, 0)
        .to(plank.current, { x: 0, y: layout.shelfY + layout.spineHeight, width: layout.width, autoAlpha: mode === 'shelf' ? 1 : 0, duration: time, ease: 'power3.out' }, 0);
      placeSpines(smooth);
      positionArm(!smooth);
    };
    const tick = (_time: number, delta: number) => {
      rotation.angle = (rotation.angle + rotation.speed * Math.min(delta, 50) / 1000) % 360;
      gsap.set(discFace.current, { rotation: rotation.angle });
    };
    const playback = (value: boolean) => animate(() => {
      isPlaying = value;
      positionArm();
      gsap.killTweensOf(rotation);
      if (reduced) { gsap.ticker.remove(tick); return; }
      gsap.ticker.add(tick);
      gsap.to(rotation, { speed: value ? 200 : 0, duration: value ? 1.1 : 1.4, ease: 'power2.out', onComplete: () => { if (!value) gsap.ticker.remove(tick); } });
    });
    const pause = () => {
      audio.current?.pause();
      setPlaying(false);
      playback(false);
    };
    const select = (index: number) => animate(() => {
      if (index < 0 || index >= records.length || index === active || disposed) return;
      if (busy) { queued = index; return; }
      if (reduced) {
        pause();
        active = index;
        currentSelection.current = records[index].id;
        if ((element.getRootNode() as Document | ShadowRoot).activeElement === spines.current[index]) element.focus({ preventScroll: true });
        flushSync(() => {
          setSelectedId(records[index].id);
          setSlots(previous => previous.map((record, slot) => slot === layer ? records[index] : record));
        });
        setData('selected', records[index].id);
        applyColor();
        arrange();
        callbacks.current.onSelect?.(records[index]);
        return;
      }
      busy = true;
      setData('busy', 'true');
      const artwork = new Image();
      artwork.src = records[index].cover;
      pause();
      movement?.kill();
      scrollTween?.kill();
      gsap.killTweensOf(spines.current.filter(Boolean));
      const from = active;
      const incoming = spines.current[index];
      const incomingPose = spinePose(index);
      const lifted = mode === 'shelf' ? { ...incomingPose, y: incomingPose.y - layout.spineHeight * 0.42 } : { ...incomingPose, x: incomingPose.x - layout.spineHeight * layout.scale * 0.3 };
      const oldLayer = layer;
      const nextLayer = 1 - layer;
      selection = gsap.timeline({ onComplete: () => {
        busy = false;
        returning = -1;
        setData('busy', 'false');
        coverState[oldLayer].alpha = 0;
        renderCover(oldLayer);
        placeSpines();
        const next = queued;
        queued = -1;
        if (next >= 0 && next !== active) select(next);
      } });
      selection.to(incoming, { ...lifted, duration: duration(0.52), ease: liftEase }, 0)
        .to(disc.current, { ...coverPose(layout.discIn), duration: duration(0.56), ease: turnEase }, 0)
        .call(() => {
          active = index;
          currentSelection.current = records[index].id;
          returning = from;
          layer = nextLayer;
          if ((element.getRootNode() as Document | ShadowRoot).activeElement === incoming) element.focus({ preventScroll: true });
          flushSync(() => {
            setSelectedId(records[index].id);
            setSlots(previous => previous.map((record, slot) => slot === nextLayer ? records[index] : record));
          });
          setData('selected', records[index].id);
          measure();
          applyColor();
          gsap.set(incoming, { autoAlpha: 0 });
          gsap.set(disc.current, { ...coverPose(layout.discIn), autoAlpha: 0 });
          Object.assign(coverState[nextLayer], { x: lifted.x, y: lifted.y, size: layout.spineHeight * layout.scale, rotationY: -90, rotation: mode === 'pile' ? 90 : 0, alpha: 1 });
          covers.current[nextLayer]!.style.zIndex = '7';
          covers.current[oldLayer]!.style.zIndex = '6';
          renderCover(nextLayer);
          placeSpines(true);
          gsap.to(caption.current, { ...layout.caption, duration: duration(0.65), ease: 'power3.out' });
          gsap.fromTo(caption.current!.querySelectorAll('[data-caption-line] > span'), { yPercent: index > from ? 105 : -105 }, { yPercent: 0, duration: duration(0.65), ease: 'power3.out' });
          callbacks.current.onSelect?.(records[index]);
        }, [], duration(0.56))
        .to(coverState[nextLayer], { x: () => layout.cover.x, y: () => layout.cover.y, size: () => layout.cover.size, rotationY: 0, rotation: () => layout.cover.rotation, duration: duration(0.98), ease: slideEase, onUpdate: () => renderCover(nextLayer) }, duration(0.62))
        .to(coverState[oldLayer], { x: () => spinePose(from).x, y: () => spinePose(from).y - (mode === 'shelf' ? layout.spineHeight * 0.42 : 0), size: () => layout.spineHeight * layout.scale, rotationY: 90, rotation: () => mode === 'pile' ? 90 : 0, duration: duration(0.76), ease: turnEase, onUpdate: () => renderCover(oldLayer) }, duration(0.56))
        .to(coverState[oldLayer], { y: () => spinePose(from).y, duration: duration(0.32), ease: 'power3.out', onUpdate: () => renderCover(oldLayer) }, duration(1.32))
        .set(coverState[oldLayer], { alpha: 0, onUpdate: () => renderCover(oldLayer) }, duration(1.64))
        .call(() => { gsap.set(disc.current, { ...coverPose(layout.discIn), autoAlpha: 1 }); }, [], duration(1.6))
        .call(() => { returning = -1; placeSpines(); }, [], duration(1.64))
        .to(disc.current, { x: () => layout.disc.x, y: () => layout.disc.y, scale: () => layout.disc.size / 100, duration: duration(0.82), ease: slideEase }, duration(1.6))
        .to(rotation, { angle: '-=70', duration: duration(0.82), ease: slideEase, onUpdate: () => { gsap.set(discFace.current, { rotation: rotation.angle }); } }, duration(1.6));
    });
    const changeView = (next: DeadwaxView) => animate(() => {
      if (next === mode || (next === 'pile' && element.clientWidth < 810)) return;
      queued = -1;
      selection?.progress(1);
      mode = next;
      currentView.current = next;
      offset = scrollTarget = scrollProxy.value = 0;
      scrollTween?.kill();
      setView(next);
      arrange(true);
      callbacks.current.onViewChange?.(next);
    });
    const browse = (delta: number, immediate = false) => animate(() => {
      if (busy || records.length < 2) return;
      const total = (records.length - 1) * (layout.spineWidth + 3);
      if (mode === 'pile') scrollTarget = Math.max(0, Math.min(Math.max(0, total * layout.scale - (layout.height - layout.pileY - 40)), scrollTarget + delta));
      else if (total > layout.width) scrollTarget += delta;
      else return;
      scrollTween?.kill();
      scrollTween = gsap.to(scrollProxy, { value: scrollTarget, duration: duration(immediate ? 0.16 : 0.65), ease: 'power3.out', onUpdate: () => { offset = scrollProxy.value; placeSpines(); } });
    });
    const hover = (index: number) => animate(() => {
      const previous = hovered;
      hovered = index;
      if (busy) return;
      [previous, index].forEach(value => {
        if (value < 0 || value === active || !spines.current[value]) return;
        gsap.to(spines.current[value], { ...spinePose(value), duration: duration(0.25), ease: 'power2.out', overwrite: 'auto' });
      });
    });
    engine.current = { select, step: direction => select((active + direction + records.length) % records.length), view: changeView, scroll: browse, hover, playback };
    const resize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => animate(() => {
        queued = -1;
        selection?.progress(1);
        arrange();
      }));
    };
    const wheel = (event: WheelEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-dw-browse]')) return;
      const total = (records.length - 1) * (layout.spineWidth + 3);
      if (mode === 'shelf' && total <= layout.width) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? layout.height : 1;
      browse((Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit * (mode === 'pile' ? 0.6 : 0.9));
    };
    const motionChange = () => {
      reduced = reducedMotion ?? motion.matches;
      queued = -1;
      selection?.progress(1);
      scrollTween?.progress(1);
      playback(isPlaying);
      animate(() => arrange());
    };
    animate(() => {
      setSelectedId(records[active].id);
      currentSelection.current = records[active].id;
      setSlots([records[active], records[active]]);
      setPlaying(false);
      setView(mode);
      gsap.set([disc.current, ...spines.current].filter(Boolean), { xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' });
      renderCover(0);
      renderCover(1);
      gsap.set(element, { '--dw-field': records[active].color, '--dw-on': records[active].textColor ?? recordInk(records[active].color) });
      setData('selected', records[active].id);
      setData('busy', 'false');
      arrange();
      setData('ready', 'true');
    });
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    void document.fonts.ready.then(() => { if (!disposed) resize(); });
    element.addEventListener('wheel', wheel, { passive: false });
    motion.addEventListener('change', motionChange);
    return () => {
      disposed = true;
      queued = -1;
      observer.disconnect();
      cancelAnimationFrame(resizeFrame);
      motion.removeEventListener('change', motionChange);
      element.removeEventListener('wheel', wheel);
      gsap.ticker.remove(tick);
      context.revert();
      engine.current = null;
    };
  }, [records, defaultSelectedId, defaultView, reducedMotion]);

  useEffect(() => { engine.current?.playback(playing); }, [playing]);

  const pointerMove = (event: PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.pointerType === 'mouse' && cursor.current) {
      event.currentTarget.dataset.pointer = 'true';
      cursor.current.style.transform = `translate(${event.clientX - bounds.left}px, ${event.clientY - bounds.top}px)`;
      const target = event.target as Element;
      cursor.current.dataset.over = target.closest('.dw-disc,.dw-cover') ? 'disc' : target.closest('.dw-spine') ? 'spine' : '';
      cursor.current.dataset.paper = String(view === 'pile' ? event.clientX - bounds.left > bounds.width * 0.66 : event.clientY - bounds.top > bounds.height * 0.58);
    }
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) <= 6) return;
    gesture.moved = true;
    ignoreClick.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    engine.current?.scroll(view === 'shelf' ? -dx : -dy, true);
    gesture.x = event.clientX;
    gesture.y = event.clientY;
  };
  const endDrag = (event: PointerEvent<HTMLElement>) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const keyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.target as Element).closest('.dw-views,.dw-player') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); engine.current?.step(1); }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); engine.current?.step(-1); }
    else if (event.key.toLowerCase() === 'v') { event.preventDefault(); engine.current?.view(view === 'shelf' ? 'pile' : 'shelf'); }
    else if (event.key === ' ' && event.target === root.current) { event.preventDefault(); audio.current?.toggle(); }
  };
  const playbackChange = (value: boolean) => {
    setPlaying(value);
    if (selected) callbacks.current.onPlaybackChange?.(value, selected);
  };
  const hasAudio = showPlayer && Boolean(selected?.spotifyAlbumId || selected?.audioSrc);

  if (!selected) return <section className={`dw-root dw-empty ${className}`} style={style} aria-label={brand}><p>No records yet</p></section>;
  return <section ref={root} className={`dw-root ${className}`} style={style} data-view={view} data-playing={playing} data-reduced-motion={reducedMotion} tabIndex={0} role="group" aria-label={`${brand} record collection`} aria-keyshortcuts="ArrowLeft ArrowRight Space V" onKeyDown={keyDown}
    onPointerMove={pointerMove} onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0 || !(event.target as Element).closest('[data-dw-browse]')) return;
      ignoreClick.current = false;
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    }} onPointerUp={endDrag} onPointerCancel={endDrag} onPointerLeave={() => { if (root.current) root.current.dataset.pointer = 'false'; engine.current?.hover(-1); }}>
    <div ref={field} className="dw-field" />
    <header className="dw-header">
      <span className="dw-brand">{brand}</span>
      <div className="dw-views" role="tablist" aria-label="Collection view">
        {(['shelf', 'pile'] as const).map(mode => <button key={mode} type="button" role="tab" id={`${panelId}-${mode}`} aria-controls={panelId} aria-selected={view === mode} tabIndex={view === mode ? 0 : -1} onClick={() => engine.current?.view(mode)} onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === 'Home' ? 'shelf' : event.key === 'End' ? 'pile' : view === 'shelf' ? 'pile' : 'shelf';
          engine.current?.view(next);
          root.current?.querySelector<HTMLButtonElement>(`[id="${panelId}-${next}"]`)?.focus();
        }}>{mode === 'shelf' ? 'Shelf' : 'Pile'}</button>)}
        <i className="dw-view-indicator" aria-hidden="true" />
      </div>
      {status && <span className="dw-status">{status}</span>}
    </header>
    <div className="dw-stage" id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${view}`}>
      <h2 ref={heading} className="dw-heading">Pull one<br />from the pile.</h2>
      <div ref={caption} className="dw-caption" aria-live="polite" aria-atomic="true">
        <div className="dw-artist" data-caption-line><span>{selected.artist}</span></div>
        <div className="dw-title" data-caption-line><span>{selected.title}</span></div>
        <div className="dw-meta"><div data-caption-line><span>{selected.meta}</span></div><div data-caption-line><span>{selected.price}</span></div></div>
      </div>
      <div className="dw-records" role="group" aria-label="Browse records" data-dw-browse>
        {records.map((record, index) => <button ref={node => { spines.current[index] = node; }} key={record.id} type="button" className="dw-spine" data-record-index={index} data-dw-browse aria-label={`${record.title} — ${record.artist}${record.meta ? `, ${record.meta}` : ''}${record.price ? `, ${record.price}` : ''}`} aria-pressed={selected.id === record.id} tabIndex={index === (selected.id === records[0].id ? 1 : 0) ? 0 : -1}
          style={{ '--dw-book-color': record.color, '--dw-book-ink': record.textColor ?? recordInk(record.color) } as CSSProperties}
          onPointerEnter={event => { if (event.pointerType === 'mouse') engine.current?.hover(index); }} onPointerLeave={() => engine.current?.hover(-1)}
          onClick={event => { if (!ignoreClick.current || event.detail === 0) engine.current?.select(index); }}><SpineLabel record={record} /></button>)}
      </div>
      <div ref={plank} className="dw-plank" />
      <button ref={disc} type="button" className="dw-disc" aria-label={hasAudio ? playing ? 'Lift the needle' : 'Drop the needle' : `${selected.title} record`} aria-pressed={playing} disabled={!hasAudio} onClick={() => audio.current?.toggle()}>
        <div ref={discFace} className="dw-vinyl"><div className="dw-label">
          <svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id={labelPathId} d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" /></defs><circle cx="50" cy="50" r="50" fill="var(--dw-field)" /><text className="dw-label-title"><textPath href={`#${labelPathId}`} startOffset="25%" textAnchor="middle">{selected.title.toUpperCase()}</textPath></text><text x="50" y="50" textAnchor="middle" className="dw-label-brand">{brand}</text><text x="50" y="59" textAnchor="middle" className="dw-label-artist">{selected.artist.toUpperCase()} · 33⅓</text><circle cx="50" cy="50" r="0.7" fill="currentColor" /></svg>
        </div></div><i className="dw-disc-sheen" /></button>
      {[0, 1].map(slot => <button ref={node => { covers.current[slot] = node; }} key={slot} type="button" className="dw-cover" tabIndex={-1} aria-hidden="true" onClick={() => audio.current?.toggle()}><Sleeve key={slots[slot]?.id} record={slots[slot]} /></button>)}
      <div ref={arm} className="dw-arm" aria-hidden="true"><i /><b /></div>
      <div ref={player} className="dw-player">{hasAudio && <RecordAudio key={selected.id} ref={audio} record={selected} playing={playing} onPlaying={playbackChange} />}</div>
    </div>
    <div className="dw-grain" aria-hidden="true" />
    <div ref={cursor} className="dw-cursor" aria-hidden="true"><i /><b /><span>{playing ? 'LIFT' : 'DROP'}</span></div>
  </section>;
}
