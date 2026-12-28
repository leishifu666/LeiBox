"use client";

import type { CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

// The same six arcs as leibox-mark.svg. In the circle all six straight edges
// have zero length. The inner counter grows from a point inside the mark.
const dot = "M153.5 78.465 A205 205 0 0 1 358.5 78.465 L358.5 78.465 A205 205 0 0 1 461 256 L461 256 A205 205 0 0 1 358.5 433.535 L358.5 433.535 A205 205 0 0 1 153.5 433.535 L153.5 433.535 A205 205 0 0 1 51 256 L51 256 A205 205 0 0 1 153.5 78.465 Z";
const shell = "M212 59.403 A88 88 0 0 1 300 59.403 L404.258 119.597 A88 88 0 0 1 448.258 195.807 L448.258 316.193 A88 88 0 0 1 404.258 392.403 L300 452.597 A88 88 0 0 1 212 452.597 L107.742 392.403 A88 88 0 0 1 63.742 316.193 L63.742 195.807 A88 88 0 0 1 107.742 119.597 Z";
const point = "M290 339 L290 339 A0 0 0 0 0 290 339 L290 339 A0 0 0 0 0 290 339 L290 339 L290 339 A0 0 0 0 0 290 339 Z";
const counter = "M247 273.618802154 L247 392.618802154 A27 27 0 0 0 287.5 416.001488056 L390.55702305 356.501488056 A27 27 0 0 0 363.55702305 309.736116252 L301 345.85343035 L301 273.618802154 A27 27 0 0 0 247 273.618802154 Z";
const logo = shell + counter;
export { logo as leiBoxMarkPath };
const introShapes = {
  "--mark-dot": `path("${dot + point}")`,
  "--mark-box": `path("${logo}")`,
} as CSSProperties;
const smooth = (n: number) => n * n * (3 - 2 * n);

function ScrollPath({ progress }: { progress: MotionValue<number> }) {
  const reduced = useReducedMotion();
  const outline = useTransform(progress, [0, .85], [dot, shell], { ease: smooth });
  const inset = useTransform(progress, [.24, 1], [point, counter], { ease: smooth });
  const path = useTransform(() => outline.get() + inset.get());
  return <motion.path d={reduced ? logo : path} />;
}

export function MorphMark({ progress }: { progress?: MotionValue<number> }) {
  return (
    <svg data-morph-mark viewBox="0 0 512 512" fill="currentColor" fillRule="evenodd" aria-hidden>
      {progress ? <ScrollPath progress={progress} /> : <path d={logo} style={introShapes} />}
    </svg>
  );
}
