"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { T } from "@/components/common/language-provider";
import { setContactOpen } from "@/components/common/contact-button";
import { Footer } from "./footer";
import { Reveal } from "./reveal";
import { SoftArrow } from "./soft-arrow";

const trailDuration = 880;

function DotTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const panel = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !panel || !ctx || reduced) return;

    const dots = new Map<number, { x: number; y: number; start: number; strength: number }>();
    let frame = 0;
    let step = 17;
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      step = parseInt(getComputedStyle(panel).getPropertyValue("--dot-step"), 10);
      canvas.width = Math.round(panel.clientWidth * ratio);
      canvas.height = Math.round(panel.clientHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots.clear();
    });
    resize.observe(panel);
    const paint = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const [id, dot] of dots) {
        const remaining = 1 - Math.max(0, now - dot.start) / trailDuration;
        if (remaining <= 0) {
          dots.delete(id);
          continue;
        }
        ctx.globalAlpha = remaining * dot.strength;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, step * .132 * remaining ** .45, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = dots.size ? requestAnimationFrame(paint) : 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const col = Math.floor(x / step);
      const row = Math.floor(y / step);
      const columns = Math.ceil(bounds.width / step);
      const start = performance.now();
      ctx.fillStyle = getComputedStyle(panel).getPropertyValue("--ink").trim();
      for (let i = Math.max(0, col - 5); i <= col + 5 && i < columns; i++) {
        for (let j = Math.max(0, row - 5); j <= row + 5; j++) {
          const cx = (i + .5) * step;
          const cy = (j + .5) * step;
          const strength = 1 - Math.hypot(x - cx, y - cy) / (step * 5);
          if (strength <= 0) continue;
          const id = j * columns + i;
          const previous = dots.get(id);
          if (previous && previous.strength * (1 - (start - previous.start) / trailDuration) > strength) continue;
          dots.set(id, { x: cx, y: cy, start, strength });
        }
      }
      if (!frame) frame = requestAnimationFrame(paint);
    };
    panel.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      panel.removeEventListener("pointermove", move);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [reduced]);
  return <canvas ref={ref} className="contact-trail" aria-hidden />;
}

export function Cta() {
  return (
    <>
      <section id="contact" className="home-contact">
        <div className="contact-dots" aria-hidden />
        <DotTrail />
        <Reveal delay={160}>
          <button type="button" aria-haspopup="dialog" data-contact-topic="submission" className="primary-action"
            onClick={event => setContactOpen(true, event.currentTarget)}>
            <T>Submit a component</T>
            <span data-arrow-slot aria-hidden><SoftArrow /></span>
          </button>
        </Reveal>
      </section>
      <Footer variant="home" />
    </>
  );
}
