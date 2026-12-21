"use client";

import { useEffect, useRef, useState } from "react";
import { artwork } from "./artwork";
import { LANDS, type Part } from "./lands";
import { LANGS, type Lang } from "./words";
import styles from "./country-menu.module.css";

const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Up from a standstill: gathers speed gently, then settles without a bounce. */
const glide = (t: number) => (t <= 0 ? 0 : 1 - (1 + t * 7.5) * Math.exp(-t * 7.5));
/** It plays this long, then the menu is plain again; `AWAY` is how long it takes to go. */
const STAY = 2.25, AWAY = .56;
/** It waits this long, while the list of languages shuts. */
const WAIT = .1;

/** A steady scatter: the same number always gives the same place, so every play is alike. */
const chance = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const WIDE = 232, TALL = 124;
/** The canvas and its run of moments, ready to draw on in the menu's own px. */
function paper(node: HTMLElement) {
  const canvas = node as HTMLCanvasElement, sheet = canvas.previousElementSibling as HTMLImageElement, pen = canvas.getContext("2d");
  if (!pen || !sheet.complete || !sheet.naturalWidth) return null;
  // The card's own nudge changes its size by a hair; only a real change of size is worth a new canvas.
  const w = Math.round(WIDE * Math.max(1, Math.min(8, canvas.getBoundingClientRect().width / WIDE * devicePixelRatio)));
  if (Math.abs(canvas.width / w - 1) > .08) { canvas.width = w; canvas.height = Math.round(w * TALL / WIDE); }
  const sharp = canvas.width / WIDE;
  pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.setTransform(sharp, 0, 0, sharp, 0, 0); pen.imageSmoothingQuality = "high";
  return { pen, sheet };
}

/** Shows a strip from the left up to where it has come, and lets go of it from the left too, both ends soft. */
function run(node: HTMLElement, t: number, leaving: number) {
  const head = smooth(0, .8, t) * 135, tail = leaving < 0 ? -35 : smooth(0, .54, leaving) * 135 - 35;
  const mask = head >= 135 && leaving < 0 ? "none" : `linear-gradient(90deg, transparent ${tail.toFixed(2)}%, #000 ${(tail + 35).toFixed(2)}%, #000 ${(Math.max(tail + 35, head - 35)).toFixed(2)}%, transparent ${Math.max(tail + 35, head).toFixed(2)}%)`;
  node.style.maskImage = mask; node.style.setProperty("-webkit-mask-image", mask);
}

/** Draws one country at a moment: `since` seconds after it was called, `leaving` seconds after it began to go (or -1). */
function pose(parts: Part[], nodes: (HTMLElement | null)[], since: number, leaving: number) {
  parts.forEach((part, i) => {
    const node = nodes[i]; if (!node) return;
    // The last to come is the first to go.
    const t = since - part.late, out = leaving < 0 ? 0 : Math.pow(smooth(0, .44, leaving - Math.max(0, .16 - part.late) * .7), 1.2);
    if (part.kind === "rise" || part.kind === "spin") {
      const down = (1 - glide(t)) * 104 + out * 104;
      node.style.opacity = String(smooth(0, .4, t));
      if (part.kind === "rise") node.style.transform = `translateY(${down.toFixed(3)}%)`;
      else { node.style.transformOrigin = `${part.x}px ${part.y}px`; node.style.transform = `translateY(${(down * 1.24).toFixed(3)}px) rotate(${(since * part.speed).toFixed(2)}deg)`; }
    } else if (part.kind === "lay") {
      run(node, t, leaving);
    } else if (part.kind === "float") {
      const phase = since * (1.7 + part.sway * .23) + part.sway * 2;
      const y = (1 - smooth(0, 1, t)) * 24 - since * 1.6 + Math.cos(phase) * 1.7 - out * 14;
      const x = Math.sin(phase * .64) * 2.2;
      node.style.transform = `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px)`; node.style.opacity = String(smooth(0, .55, t) * (1 - out));
    } else if (part.kind === "fall") {
      node.style.transform = `translate(${(-Math.max(0, t) * part.x + Math.sin(since * 3) * 1.5).toFixed(3)}px, ${(Math.max(0, t) * part.y).toFixed(3)}px)`; node.style.opacity = String(smooth(0, .3, t) * (1 - out));
    } else if (part.kind === "cross") {
      const u = Math.min(part.climb ? 1 : 1.45, Math.max(0, t) / part.takes);
      node.style.transform = `translate(${(part.from + (part.to - part.from) * u).toFixed(3)}px, ${(Math.sin(since * 5) * part.bob - (part.climb ?? 0) * u + (part.climb ? out * 130 + (1 - glide(t)) * 130 : 0)).toFixed(3)}px)`;
      node.style.opacity = String(smooth(0, .35, t) * (1 - out));
      node.style.clipPath = part.climb ? "" : `inset(0 0 ${(out * 100).toFixed(1)}% 0)`;
    } else if (part.kind === "birds") {
      const page = paper(node); if (!page) return;
      const { pen, sheet } = page, side = sheet.naturalWidth / part.frames;
      for (const bird of part.flock) {
        const u = (since - bird.late) / bird.takes; if (u <= 0 || u >= 1) continue;
        const f = Math.floor(((u * bird.takes * bird.beat + bird.late * 7) % 1) * part.frames);
        const x = bird.from[0] + (bird.to[0] - bird.from[0]) * u, y = bird.from[1] + (bird.to[1] - bird.from[1]) * u - Math.sin(u * Math.PI) * bird.lift;
        pen.globalAlpha = 1 - out; pen.drawImage(sheet, f * side, 0, side, side, x - bird.size / 2, y - bird.size / 2 - out * 20, bird.size, bird.size);
      }
    } else if (part.kind === "petals") {
      const page = paper(node); if (!page || t <= 0) return;
      const { pen, sheet } = page, side = sheet.naturalWidth / part.frames;
      for (let n = 0; n < part.count; n++) {
        // Near ones are larger and faster. All come from the upper right, swinging as they fall, some already on their way.
        const near = chance(n, 1), size = 3.2 + near * near * 5.2, fall = 30 + near * 42, drift = 20 + near * 30, begin = chance(n, 2) * 1.1 - .35, own = t - Math.max(0, begin); if (own <= 0) continue;
        const x = chance(n, 3) * (WIDE + 60) - drift * own + Math.sin(own * (2.6 + chance(n, 4) * 2) + n) * (2 + near * 3), y = -8 + Math.max(0, -begin) * 210 * chance(n, 5) + fall * own * (1 + own * .12) + Math.cos(own * 3.4 + n) * 1.6;
        const f = Math.floor(((own * (.7 + chance(n, 6) * .9) + chance(n, 7)) % 1) * part.frames);
        pen.save(); pen.globalAlpha = smooth(0, .4, own) * (1 - out); pen.translate(x, y); pen.rotate(chance(n, 8) * 6.28 + own * (chance(n, 9) - .5) * 3); pen.drawImage(sheet, f * side, 0, side, side, -size / 2, -size / 2, size, size); pen.restore();
      }
    } else {
      const canvas = node as HTMLCanvasElement, sheet = canvas.previousElementSibling as HTMLImageElement, pen = canvas.getContext("2d");
      if (!pen || !sheet.complete || !sheet.naturalWidth) return;
      const w = sheet.naturalWidth, h = sheet.naturalHeight / part.frames, f = (Math.max(0, since) * 9) % part.frames, a = Math.floor(f), b = (a + 1) % part.frames;
      if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
      pen.globalAlpha = 1; pen.globalCompositeOperation = "copy"; pen.drawImage(sheet, 0, a * h, w, h, 0, 0, w, h);
      pen.globalCompositeOperation = "source-over"; pen.globalAlpha = f - a; pen.drawImage(sheet, 0, b * h, w, h, 0, 0, w, h);
      // It runs in from the left and runs out the same way.
      run(canvas.parentElement!, t, leaving);
    }
  });
}

/**
 * The country behind the menu's rows. The menu is plain until the language changes; then the new one's country stands up
 * from behind the divider, lives there two seconds and sinks back. A country's pictures are asked for when its name is
 * pointed at (`soon`), and nothing is drawn while none is up. `eager` asks for all of them at once; `stay` keeps the
 * first one up (for stills).
 */
export function Land({ lang, turn, soon, eager = false, stay = false, reduced, onReady }: { reduced: boolean; lang: Lang; turn: number; soon: Lang | null; eager?: boolean; stay?: boolean; onReady?: () => void }) {
  const [held, setHeld] = useState<readonly Lang[]>(eager ? LANGS : stay ? [lang] : []);
  const missing = [soon, turn ? lang : null].find(code => code && !held.includes(code));
  if (missing) setHeld([...held, missing]);
  const stage = useRef<HTMLDivElement>(null), play = useRef<(code: Lang) => void>(null), first = useRef(lang);

  // The country under the pointer in the list is laid out unseen, so its pictures are already on the graphics card when
  // it is chosen; brought in only then, they cost the first frames of the change.
  useEffect(() => {
    const land = Array.from(stage.current!.children, node => node as HTMLElement).find(node => node.dataset.land === soon);
    if (!land || land.style.visibility === "visible") return;
    for (const part of land.querySelectorAll<HTMLElement>("img, canvas, span")) for (const key of ["transform", "opacity", "clip-path", "mask-image", "-webkit-mask-image"]) part.style.removeProperty(key);
    land.style.visibility = "visible"; land.style.opacity = ".001";
    return () => { if (land.style.opacity) { land.style.opacity = ""; land.style.visibility = "hidden"; } };
  }, [soon]);

  useEffect(() => {
    const root = stage.current!;
    if (reduced) {
      play.current = null;
      return;
    }
    let wanted: Lang | null = null, shown: Lang | null = null, nodes: HTMLElement[] = [], since = 0, leaving = -1, last = 0, frame = 0, live = true;
    // Every picture of a country is decoded before any of it moves, so none arrives late.
    const decoded = (from: Element) => Promise.all(Array.from(from.querySelectorAll("img"), img => img.decode().catch(() => {})));
    const landOf = (code: Lang) => root.querySelector<HTMLElement>(`[data-land="${code}"]`);
    const show = (code: Lang | null) => {
      shown = code; leaving = -1;
      for (const land of root.children) { const { style, dataset } = land as HTMLElement; if (dataset.land === code) { style.visibility = "visible"; style.opacity = ""; } else if (!style.opacity) style.visibility = "hidden"; }
      nodes = code ? Array.from(landOf(code)!.querySelectorAll<HTMLElement>("[data-part]")) : [];
    };
    const draw = (time: number) => {
      const passed = Math.min(.05, (time - (last || time)) / 1000); last = time; since += passed;
      if (leaving < 0 && !stay && since > STAY) leaving = 0;
      // Sent off early by another language, it goes twice as fast and the next one follows.
      if (leaving >= 0 && (leaving += wanted ? passed * 2 : passed) > AWAY) {
        show(null);
        if (wanted) call(wanted);
        return;
      }
      pose(LANDS[shown!], nodes, since, leaving);
      frame = requestAnimationFrame(draw);
    };
    const call = async (code: Lang, from = -WAIT) => {
      const land = landOf(code), asked = performance.now(); if (!land) return;
      await decoded(land);
      // Another was chosen meanwhile, or it took so long to load that its moment has passed.
      if (!live || shown || wanted !== code || performance.now() - asked > 2500) return;
      wanted = null;
      show(code); since = from; last = 0;
      // Before the first paint, place every decoded layer below the divider or on its flight path.
      pose(LANDS[code], nodes, since, leaving);
      frame = requestAnimationFrame(draw);
    };
    play.current = code => {
      wanted = code;
      if (!shown) call(code); else if (leaving < 0) leaving = 0;
    };
    if (stay) { wanted = first.current; call(wanted, 1.2); }
    return () => { live = false; cancelAnimationFrame(frame); show(null); play.current = null; };
  }, [stay, reduced]);
  useEffect(() => { if (turn) play.current?.(lang); }, [lang, turn]);
  useEffect(() => {
    let live = true;
    if (onReady) Promise.all(Array.from(stage.current!.querySelectorAll("img"), img => img.decode().catch(() => {}))).then(() => { if (live) onReady(); });
    return () => { live = false; };
  }, [onReady]);
  return (
    <div ref={stage} className={styles.land} aria-hidden="true">
      {held.map(code => (
        <div key={code} data-land={code} style={{ visibility: "hidden" }}>
          {LANDS[code].map(part => part.kind === "birds" || part.kind === "petals"
            // eslint-disable-next-line @next/next/no-img-element
            ? <span key={part.src} className={styles.run}><img src={artwork(part.src)} alt="" /><canvas data-part /></span>
            : part.kind === "sea"
            // eslint-disable-next-line @next/next/no-img-element
            ? <span key={part.src} className={styles.sea}><img src={artwork(part.src)} alt="" /><canvas data-part style={{ height: part.high }} /></span>
            // eslint-disable-next-line @next/next/no-img-element
            : <img key={part.src} src={artwork(part.src)} alt="" data-part={part.src} />)}
        </div>
      ))}
    </div>
  );
}
