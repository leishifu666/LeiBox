"use client";

import { useCallback, useId, useImperativeHandle, useLayoutEffect, useRef } from "react";
import type { Ref } from "react";
import { DISC, shapes, WIDTH, type Pose } from "./cat";
import styles from "./github-cat.module.css";

export interface FigureHandle {
  /** Draws the cat in this pose; null takes it away. */
  draw(pose: Pose | null): void;
}

const OUTSIDE = `M-2000 -200h4000v400h-4000ZM${DISC.x - DISC.r} ${DISC.y}a${DISC.r} ${DISC.r} 0 1 0 ${DISC.r * 2} 0a${DISC.r} ${DISC.r} 0 1 0 ${-DISC.r * 2} 0Z`;

/** How far the ground-coloured edge round the cat reaches, in the mark's units: enough to keep it clear of anything black it passes. */
const EDGE = 1;
/** The line round the white cat, and the thinner one round its legs and tentacle, which the head's line would nearly fill. */
const LINE = .95, LIMB = .6;

/**
 * The Octocat as shapes inside an svg, in the mark's own units: shoulders, legs, raised tentacle and head. It is
 * drawn twice, because the cat is two things at once:
 * - "hole" goes inside a mask on the black disc: where the cat is, the disc is not, which is all the cat in
 *   GitHub's mark is. Its eyes are left as disc.
 * - "ink" is whatever of the cat is outside the disc, drawn over the button in the button's own ink, with eyes in
 *   the colour of the button's ground and a thin edge of that colour round it. In the mark itself there is no such
 *   part, and none is drawn. A `white` cat is the other way round: filled with the ground, its line and eyes ink.
 * Given a `pose` it draws that; otherwise whoever holds its handle draws it, a frame at a time.
 */
export function Figure({ ref, pose, eyes = true, tone, white = false }: { ref?: Ref<FigureHandle>; pose?: Pose | null; eyes?: boolean; tone: "hole" | "ink"; white?: boolean }) {
  const id = useId().replace(/[^\w-]/g, "");
  const held = useRef<SVGGElement>(null), left = useRef<SVGEllipseElement>(null), right = useRef<SVGEllipseElement>(null);

  const draw = useCallback((next: Pose | null) => {
    const group = held.current;
    if (!group) return;
    const shape = next && shapes(next), shown = shape && (tone === "hole" || shape.clip >= 1);
    group.style.display = shown ? "" : "none";
    if (!shape || !shown) return;
    for (const part of ["body", "legs", "tail", "head"] as const) group.querySelectorAll(`[data-part=${part}]`).forEach(path => path.setAttribute("d", shape[part]));
    [left.current!, right.current!].forEach((eye, at) => {
      const { cx, cy, rx, ry, turn } = shape.eyes[at];
      eye.setAttribute("cx", String(cx)); eye.setAttribute("cy", String(cy));
      eye.setAttribute("rx", String(eyes ? rx : 0)); eye.setAttribute("ry", String(eyes ? ry : 0));
      eye.setAttribute("transform", `rotate(${turn} ${cx} ${cy})`);
    });
  }, [eyes, tone]);

  useImperativeHandle(ref, () => ({ draw }), [draw]);
  useLayoutEffect(() => { if (pose !== undefined) draw(pose); }, [pose, draw]);

  const parts = (limb: number) => (
    <>
      <path data-part="body" />
      <path data-part="legs" fill="none" stroke="currentColor" strokeWidth={WIDTH.leg + .1 + limb} strokeLinecap="round" strokeLinejoin="round" />
      <path data-part="tail" strokeWidth={limb} />
      <path data-part="head" />
    </>
  );
  if (tone === "hole") {
    return (
      <g ref={held} fill="#000" color="#000" stroke="none" style={{ display: "none" }}>
        {parts(0)}
        <ellipse ref={left} fill="#fff" />
        <ellipse ref={right} fill="#fff" />
      </g>
    );
  }
  return (
    <g ref={held} clipPath={`url(#${id}-outside)`} style={{ display: "none" }}>
      <defs><clipPath id={`${id}-outside`}><path d={OUTSIDE} clipRule="evenodd" /></clipPath></defs>
      <g className={white ? styles.ink : styles.ground} strokeWidth={(white ? LINE : EDGE) * 2} strokeLinejoin="round">{parts((white ? LIMB : EDGE) * 2)}</g>
      <g className={white ? styles.ground : styles.ink} strokeWidth={0}>{parts(0)}</g>
      <ellipse ref={left} className={white ? styles.ink : styles.ground} strokeWidth={0} />
      <ellipse ref={right} className={white ? styles.ink : styles.ground} strokeWidth={0} />
    </g>
  );
}

/** The black disc with the cat cut out of it: what the mark is, with a cat that can be anywhere. Goes inside an svg in the mark's units. */
export function Disc({ ref, pose, eyes, className }: { ref?: Ref<FigureHandle>; pose?: Pose | null; eyes?: boolean; className?: string }) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <g className={className}>
      <mask id={`${id}-hole`} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
        <rect width={24} height={24} fill="#fff" />
        <Figure ref={ref} pose={pose} eyes={eyes} tone="hole" />
      </mask>
      <circle cx={DISC.x} cy={DISC.y} r={DISC.r} mask={`url(#${id}-hole)`} />
    </g>
  );
}
