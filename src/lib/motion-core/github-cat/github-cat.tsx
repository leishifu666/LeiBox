"use client";

import { useEffect, useRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { bolt, clamp, comeBack, SIT, smooth, watching, type Pose } from "./cat";
import { Disc, Figure, type FigureHandle } from "./figure";
import styles from "./github-cat.module.css";

const MARK = "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z";

/** How long it stares before it bolts, in seconds: less when the pointer is on the mark itself. */
const STARE = .5, STARE_NEAR = .22;
/** How long the button has to be left alone before it dares to come back. */
const ALONE = .55;
/** How long a tap counts as pointing at the button, in milliseconds. */
const TAP = 900;

/**
 * A "GitHub" button whose mark is alive. Point at the button and the Octocat in the mark opens its eyes and turns
 * its head to the pointer; a moment later it takes fright, jumps out of the mark and runs off the left end of the
 * button. Leave the button alone and it looks back in round the edge, trots home and is the
 * mark again. Left alone it is GitHub's mark, untouched. The button itself is the page's: give it its class, or
 * leave the class out for a plain gray pill. With a `pose` it holds that one pose and does nothing: a still, for a picture.
 */
export function GitHubCat({ className = "", eyes = true, white = false, size = 18, pose, reducedMotion = false, preview = false, children = "GitHub", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { eyes?: boolean; white?: boolean; size?: number; pose?: Pose; reducedMotion?: boolean; preview?: boolean }) {
  const button = useRef<HTMLButtonElement>(null), mark = useRef<HTMLSpanElement>(null), frame = useRef<SVGGElement>(null), hole = useRef<FigureHandle>(null), ink = useRef<FigureHandle>(null);

  useEffect(() => {
    // Held here, not read from the refs later: leaving the page empties those a moment before the observer below stops.
    const el = button.current!, spot = mark.current!, place = frame.current!, unit = size / 24;
    if (pose) {
      place.setAttribute("transform", `translate(${spot.offsetLeft} ${spot.offsetTop}) scale(${unit})`);
      hole.current?.draw(pose); ink.current?.draw(pose);
      el.dataset.alive = "";
      return () => { delete el.dataset.alive; };
    }
    if (reducedMotion || el.disabled) return;
    let mode: "rest" | "watch" | "calm" | "bolt" | "gone" | "back" = "rest";
    let raf = 0, last = 0, since = 0, alone = 0, inside = false, px = 0, py = 0;
    let yaw = 0, pitch = 0, yawSpeed = 0, pitchSpeed = 0, open = 0, fear = 0, from: Pose = SIT, start = SIT.x;
    // It always runs off to the left, where the button has the room, and comes back from there.
    const way = -1;
    let left = 0, top = 0, width = 0;

    // Where the mark is in the button, so the cat can be drawn in the mark's own units. Layout sizes, not what is
    // on screen: a page scaled by a camera must not change them.
    const measure = () => {
      left = spot.offsetLeft; top = spot.offsetTop; width = el.offsetWidth;
      place.setAttribute("transform", `translate(${left} ${top}) scale(${unit})`);
    };
    const edge = (which: number) => (which < 0 ? -left / unit : (width - left) / unit);
    const draw = (pose: Pose | null) => { hole.current?.draw(pose); ink.current?.draw(pose); };
    const rest = () => { mode = "rest"; open = 0; fear = 0; delete el.dataset.alive; };

    const tick = (ms: number) => {
      const now = ms / 1000, dt = last ? Math.min(.05, now - last) : 1 / 60;
      last = now;
      // Its head follows the pointer on a spring, so a turn is quick but never a snap.
      const yawTo = inside ? clamp((px - 12) / 40, -1, 1) : 0, pitchTo = inside ? clamp((py - 12) / 26, -1, 1) : 0;
      yawSpeed += ((yawTo - yaw) * 300 - yawSpeed * 27) * dt; yaw += yawSpeed * dt;
      pitchSpeed += ((pitchTo - pitch) * 300 - pitchSpeed * 27) * dt; pitch += pitchSpeed * dt;
      let pose: Pose | null = null, more = true;

      if (mode === "watch") {
        open = Math.min(1, open + dt / .09);
        fear = Math.min(1, fear + dt / (Math.hypot(px - 12, py - 12) < 13 ? STARE_NEAR : STARE));
        pose = watching(yaw, pitch, open, smooth(.4, 1, fear), now);
        if (!inside) { mode = "calm"; since = now; }
        else if (fear >= 1) { mode = "bolt"; since = now; from = pose; start = SIT.x; }
      } else if (mode === "calm") {
        // Nothing came of it: it looks a moment longer, then is the mark again.
        fear = Math.max(0, fear - dt / .3);
        if (now - since > .45) open = Math.max(0, open - dt / .12);
        pose = watching(yaw, pitch, open, smooth(.4, 1, fear), now);
        if (inside) mode = "watch";
        else if (open <= 0) { rest(); more = false; pose = null; }
      } else if (mode === "bolt") {
        const step = bolt(now - since, way, from, start, edge(way) + way * 9);
        pose = step.pose;
        if (step.done) { mode = "gone"; since = now; pose = null; }
      } else if (mode === "gone") {
        if (inside) more = false;
        else if (now - Math.max(since, alone) > ALONE) { mode = "back"; since = now; }
      } else if (mode === "back") {
        const step = comeBack(now - since, way, edge(way));
        pose = step.pose;
        // Caught before it is home: off again.
        if (inside && !step.busy) { mode = "bolt"; since = now; from = pose; start = step.x; }
        else if (step.done) {
          if (inside) { mode = "watch"; open = 0; fear = .3; } else { rest(); more = false; pose = null; }
        }
      }

      if (mode !== "rest") draw(pose);
      raf = more ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };

    const point = (event: PointerEvent) => {
      const box = el.getBoundingClientRect(), scale = el.offsetWidth / box.width;
      px = ((event.clientX - box.left) * scale - left) / unit; py = ((event.clientY - box.top) * scale - top) / unit;
    };
    // A finger has no hover: a tap counts as pointing at the button for as long as it takes to frighten the cat.
    const embeddedDemo = window.parent !== window && !preview && document.documentElement.hasAttribute("data-leibox-library");
    let lifted = 0;
    const release = () => { if (!inside) return; inside = false; alone = performance.now() / 1000; wake(); };
    const enter = (event?: PointerEvent) => {
      if (el.disabled) return;
      window.clearTimeout(lifted);
      if (event?.pointerType !== "mouse") lifted = window.setTimeout(release, TAP);
      else if (embeddedDemo) window.parent.postMessage({ type: "leibox-preview-pointer-enter" }, "*");
      if (mode === "rest") { measure(); draw(SIT); el.dataset.alive = ""; mode = "watch"; }
      if (event) point(event);
      else { px = 48; py = 12; }
      inside = true;
      wake();
    };
    const move = (event: PointerEvent) => {
      if (inside) point(event);
      else if (event.pointerType === "mouse") enter(event);
    };
    const exitFrame = (event: MessageEvent) => {
      if (event.source === window.parent && event.data?.type === "leibox-preview-pointer-exit") release();
    };
    const leave = (event: PointerEvent) => { if (event.pointerType === "mouse") release(); };

    const key = (event: KeyboardEvent) => {
      if (!event.repeat && !inside && (event.key === "Enter" || event.key === " ")) enter();
    };
    // Replay the same touch behaviour in the non-interactive catalog preview.
    const replay = preview ? window.setInterval(() => enter(), 5200) : undefined;
    if (preview) enter();
    el.addEventListener("keydown", key);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    if (embeddedDemo) window.addEventListener("message", exitFrame);
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(lifted);
      sized.disconnect();
      window.clearInterval(replay);
      el.removeEventListener("keydown", key);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("message", exitFrame);
      delete el.dataset.alive;
    };
  }, [size, pose, eyes, reducedMotion, preview, rest.disabled]);

  return (
    <button ref={button} type="button" {...rest} className={`${styles.button} ${className || styles.pill}`}>
      <span ref={mark} className={styles.mark} style={{ width: size, height: size }} aria-hidden="true">
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
          <path className={styles.whole} d={MARK} />
          <Disc ref={hole} eyes={eyes} className={styles.disc} />
        </svg>
      </span>
      {children}
      <svg className={styles.cat} aria-hidden="true"><g ref={frame}><Figure ref={ink} eyes={eyes} white={white} tone="ink" /></g></svg>
    </button>
  );
}
