"use client";

import { useEffect, useRef } from "react";

const LINES = [25, -25, 155, 205];
/** One meridian of a globe turned by `turn` degrees: half an ellipse, and whether it is on our side. */
function meridian(longitude: number, turn: number) {
  const angle = (longitude + turn) * Math.PI / 180, x = Math.sin(angle);
  return { d: `M12 3A${Math.max(.01, Math.abs(x) * 9).toFixed(3)} 9 0 0 ${x > 0 ? 1 : 0} 12 21`, near: Math.cos(angle) > 0 };
}

/** A globe that goes once round whenever `turn` changes: its meridians sweep across, the ones behind showing faintly through. */
export function Globe({ turn, className }: { turn: number; className?: string }) {
  const lines = useRef<(SVGPathElement | null)[]>([]);
  useEffect(() => {
    if (!turn) return;
    let frame = 0, start = 0;
    const draw = (time: number) => {
      const t = Math.min(1, (time - (start ||= time)) / 1500), round = 360 * (t < .3 ? t * t / .51 : 1 - (1 - t) ** 3 * (1 - .09 / .51) / .343);
      LINES.forEach((longitude, i) => { const line = meridian(longitude, t < 1 ? round : 0), node = lines.current[i]; node?.setAttribute("d", line.d); node?.setAttribute("opacity", line.near ? "1" : ".28"); });
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [turn]);
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M3 12h18" />
      {LINES.map((longitude, i) => { const line = meridian(longitude, 0); return <path key={longitude} ref={node => { lines.current[i] = node; }} d={line.d} opacity={line.near ? 1 : .28} />; })}
    </svg>
  );
}

/**
 * What each icon does when the language changes, by its `data-move`. `late` counts from the choice, so the movement runs up
 * the menu from the language pill; pieces that share a name follow one another by `step`.
 */
const soft = "cubic-bezier(.45, 0, .2, 1)";
const MOVES: Record<string, { frames: Keyframe[]; takes: number; late: number; step?: number }> = {
  bar: { frames: [{ transform: "none" }, { transform: "scaleY(.35)", offset: .35 }, { transform: "scaleY(1.12)", offset: .7 }, { transform: "none" }], takes: 620, late: 90, step: 70 },
  rays: { frames: [{ transform: "none" }, { transform: "rotate(90deg) scale(.72)", offset: .5 }, { transform: "rotate(180deg)" }], takes: 950, late: 150 },
  moon: { frames: [{ transform: "none" }, { transform: "rotate(-32deg)", offset: .35 }, { transform: "rotate(12deg)", offset: .7 }, { transform: "none" }], takes: 850, late: 190 },
  x: { frames: [{ transform: "perspective(60px) rotateY(0deg)" }, { transform: "perspective(60px) rotateY(360deg)" }], takes: 950, late: 230 },
  bubble: { frames: [{ transform: "none" }, { transform: "rotate(-9deg) scale(1.1)", offset: .3 }, { transform: "rotate(4deg)", offset: .62 }, { transform: "none" }], takes: 760, late: 290 },
  dot: { frames: [{ opacity: 0, transform: "translateY(2px)" }, { opacity: 1, transform: "translateY(-1.5px)", offset: .22 }, { opacity: 1, transform: "none", offset: .4 }, { opacity: 1, transform: "none", offset: .78 }, { opacity: 0, transform: "none" }], takes: 1150, late: 340, step: 110 },
  star: { frames: [{ transform: "none" }, { transform: "rotate(90deg) scale(.45)", offset: .42 }, { transform: "rotate(180deg) scale(1.16)", offset: .78 }, { transform: "rotate(180deg)" }], takes: 1000, late: 360 },
  ring: { frames: [{ strokeDashoffset: 0 }, { strokeDashoffset: -57 }], takes: 1000, late: 360 },
  line: { frames: [{ transform: "none" }, { transform: "scaleX(.4)", offset: .4 }, { transform: "none" }], takes: 640, late: 420, step: 90 },
};
/** Sets every icon under `root` moving, and returns them so they can be stopped. */
export function moveIcons(root: HTMLElement) {
  return Object.entries(MOVES).flatMap(([name, { frames, takes, late, step = 0 }]) =>
    Array.from(root.querySelectorAll(`[data-move="${name}"]`), (node, i) => node.animate(frames, { duration: takes, delay: late + i * step, easing: soft })));
}
