"use client";

import { useEffect, useState } from "react";
import { T, useLanguage } from "@/components/common/language-provider";
import { setContactOpen } from "@/components/common/contact-button";
import { useDemoActivity } from "./demo-panel";
import { HomeFooter } from "./footer-preview";
import { leiBoxMarkPath } from "./morph-mark";
import { Reveal } from "./reveal";
import { SoftArrow } from "./soft-arrow";
import { ShapePile } from "./shape-pile";
import { DotCounter } from "./dot-counter";
import { Keycaps } from "./keycaps";
import styles from "./submission.module.css";

const trailDuration = 880;
const brushSteps = 6;

function dotCluster(start: number) {
  return {
    start,
    duration: 2600 + Math.random() * 2300,
    x: Math.random(),
    y: Math.random(),
    radius: 3 + Math.random() * 2.5,
  };
}

type TrailDot = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  start: number;
  strength: number;
};

function DotTrail() {
  const { ref, active, reduced } = useDemoActivity<HTMLCanvasElement>();
  useEffect(() => {
    if (!active && !reduced) return;
    const canvas = ref.current;
    const panel = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !panel || !ctx) return;

    const dots = new Map<number, TrailDot>();
    const landscape = new Image();
    let pattern: CanvasPattern | null = null;
    const outline = new Path2D(leiBoxMarkPath);
    let mark = new Path2D();
    let size = 0;
    let clusters: ReturnType<typeof dotCluster>[] = [];
    let clusterOpacity = 1;
    let lastMove = -Infinity;
    let tip = { x: 0, y: 0 };
    let connected = false;
    const style = getComputedStyle(panel);
    let ink = style.getPropertyValue("--ink").trim();
    let frame = 0;
    let step = 17;
    let width = 0;
    let height = 0;

    // Match the hero's centered cover crop across the entire panel.
    const fitLandscape = () => {
      if (!landscape.naturalWidth || !width || !height) return;
      const scale = Math.max(width / landscape.naturalWidth, height / landscape.naturalHeight);
      pattern = ctx.createPattern(landscape, "no-repeat");
      pattern?.setTransform(new DOMMatrix()
        .translate(width / 2, height / 2)
        .scale(scale)
        .translate(-landscape.naturalWidth / 2, -landscape.naturalHeight / 2));
    };
    const fillDot = (force: number, opacity: number, imageMix = 1) => {
      ctx.globalAlpha = opacity * opacity;
      ctx.fillStyle = ink;
      ctx.fill();
      if (pattern && force > .34) {
        ctx.globalAlpha = Math.min(imageMix, (force - .34) * 3.4) * opacity;
        ctx.fillStyle = pattern;
        ctx.fill();
      }
    };

    // Keep the outline and the landscape fixed. Only the apertures in the mark change.
    const paintMark = (time: number) => {
      ctx.save();
      ctx.clip(mark, "evenodd");
      const top = height - size * .865;
      for (let y = (Math.floor(top / step) + .5) * step; y < height + step; y += step) {
        for (let x = step / 2; x < size * .75; x += step) {
          const u = x / size;
          const v = (y - top) / size;
          const drift = Math.sin(9 * u + 5 * v + time);
          const ripple = Math.cos(11 * v - 4 * u - time * .61);
          const force = .66 + .14 * (drift + ripple);
          const radius = step * force * .73;
          const stretch = 1 + .16 * Math.sin(8 * v + time);
          ctx.beginPath();
          ctx.ellipse(x + drift * step * .2, y + ripple * step * .2,
            radius / stretch, radius * stretch, 5 * u + time * .28, 0, Math.PI * 2);
          // A little theme ink keeps both the pale sky and the shaded hills legible.
          fillDot(force, 1, .89);
        }
      }
      ctx.restore();
    };

    // Stagger quiet, stationary patches. Only a real pointer leaves a travelling stroke.
    const paintClusters = (now: number) => {
      if (clusterOpacity < .01) return;
      ctx.fillStyle = ink;
      ctx.beginPath();
      clusters.forEach((cluster, index) => {
        const t = (now - cluster.start) / cluster.duration;
        if (t < 0) return;
        if (t >= 1) {
          clusters[index] = dotCluster(now + Math.random() * 1800);
          return;
        }
        const pulse = Math.sin(Math.PI * t);
        const cx = Math.floor((size * .76 + cluster.x * (width - size * .76)) / step);
        const cy = Math.floor(cluster.y * height / step);
        const reach = Math.ceil(cluster.radius);
        for (let i = -reach; i <= reach; i++) {
          for (let j = -reach; j <= reach; j++) {
            const weight = pulse - Math.hypot(i, j) / cluster.radius;
            if (weight <= 0) continue;
            const x = (cx + i + .5) * step;
            const y = (cy + j + .5) * step;
            const radius = step * .17 * Math.sqrt(weight);
            ctx.moveTo(x + radius, y);
            ctx.arc(x, y, radius, 0, Math.PI * 2);
          }
        }
      });
      ctx.globalAlpha = clusterOpacity * .32;
      ctx.fill();
    };

    const paintTrail = (now: number) => {
      for (const [id, dot] of dots) {
        const remaining = 1 - Math.max(0, now - dot.start) / trailDuration;
        if (remaining <= 0) {
          dots.delete(id);
          continue;
        }
        // Twist the dots at the tip and let them return to the mark's grid along the tail.
        const force = dot.strength * remaining;
        const dx = dot.x - tip.x;
        const dy = dot.y - tip.y;
        const lens = Math.max(0, 1 - Math.hypot(dx, dy) / (step * 5)) * remaining;
        const twist = lens * lens * 2.2;
        const bend = .46 * force * Math.sin(9 * force);
        const cos = Math.cos(twist) - 1;
        const sin = Math.sin(twist);
        const x = dot.x + dot.dx * bend + dx * cos - dy * sin;
        const y = dot.y + dot.dy * bend + dy * cos + dx * sin;
        const radius = step * force * .73;
        const stretch = 1 + lens * (1 - lens) * 2.4;
        ctx.beginPath();
        ctx.ellipse(x, y, radius / stretch, radius * stretch, Math.atan2(dy, dx) + twist, 0, Math.PI * 2);
        fillDot(force, remaining);
      }
    };

    const stamp = (x: number, y: number, start: number) => {
      const col = Math.floor(x / step);
      const row = Math.floor(y / step);
      const columns = Math.ceil(width / step);
      const rows = Math.ceil(height / step);
      for (let i = Math.max(0, col - brushSteps); i <= col + brushSteps && i < columns; i++) {
        for (let j = Math.max(0, row - brushSteps); j <= row + brushSteps && j < rows; j++) {
          const cx = (i + .5) * step;
          const cy = (j + .5) * step;
          const dx = cx - x;
          const dy = cy - y;
          const strength = 1 - Math.hypot(dx, dy) / (step * brushSteps);
          if (strength <= 0) continue;
          const id = j * columns + i;
          const previous = dots.get(id);
          if (previous && previous.strength * (1 - (start - previous.start) / trailDuration) > strength) continue;
          dots.set(id, { x: cx, y: cy, dx, dy, start, strength });
        }
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      lastMove = performance.now();
      // Fill gaps between pointer events on fast sweeps, but never bridge two visits.
      const dx = connected ? x - tip.x : 0;
      const dy = connected ? y - tip.y : 0;
      const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / step));
      for (let i = 0; i < count; i++) {
        stamp(x - dx * i / count, y - dy * i / count, lastMove);
      }
      tip = { x, y };
      connected = true;
    };

    let lastPaint = 0;
    const paint = (now: number) => {
      if (active) frame = requestAnimationFrame(paint);
      if (!size || (active && !dots.size && now - lastPaint < 40)) return;
      const elapsed = now - lastPaint;
      clusterOpacity = now - lastMove < 1100
        ? Math.max(0, clusterOpacity - elapsed / 230)
        : Math.min(1, clusterOpacity + elapsed / 800);
      lastPaint = now;
      ink = style.getPropertyValue("--ink").trim();
      ctx.clearRect(0, 0, width, height);
      paintMark(now * .0007);
      if (active) {
        paintClusters(now);
        paintTrail(now);
      }
    };
    landscape.onload = () => {
      fitLandscape();
      if (reduced) paint(0);
    };
    landscape.src = "/landing/agent-demo/misty-hills.webp";
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      step = parseInt(style.getPropertyValue("--dot-step"), 10);
      width = panel.clientWidth;
      height = panel.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      size = Math.min(width * .42, height * 1.2);
      mark = new Path2D();
      mark.addPath(outline, new DOMMatrix().translate(-size * .15, height - size * .865).scale(size / 512));
      const now = performance.now();
      clusters = Array.from({ length: Math.ceil(width / 340) }, (_, i) => dotCluster(now + i * 550 - 950));
      fitLandscape();
      dots.clear();
      connected = false;
      if (reduced) paint(0);
    });
    resize.observe(panel);
    const leave = () => { connected = false; };
    if (active) {
      frame = requestAnimationFrame(paint);
      panel.addEventListener("pointermove", move);
      panel.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      landscape.onload = null;
      resize.disconnect();
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerleave", leave);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, reduced, ref]);
  return <canvas ref={ref} className="contact-trail" aria-hidden />;
}

const designs = {
  "02": { name: "Shapes", title: "Made a playful interaction?", hint: "Share a link so everyone can try it.", Art: ShapePile },
  "03": { name: "Dot counter", title: "Could the next component be yours?", hint: "Include a link to the demo or source code.", Art: DotCounter },
  "06": { name: "Keyboard", title: "Ready to share? Send it our way.", hint: "", Art: Keycaps },
  original: { name: "", title: "", hint: "", Art: DotTrail },
};

type Design = keyof typeof designs;

export function Cta() {
  const { t } = useLanguage();
  const [design, setDesign] = useState<Design>("03");
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    function sync() {
      const id = new URLSearchParams(location.search).get("cta");
      const valid = id === "02" || id === "03" || id === "06" || id === "original";
      setDesign(valid ? id : "03");
      setPreview(valid);
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function select(id: Design) {
    const url = new URL(location.href);
    url.searchParams.set("cta", id);
    url.hash = "contact";
    history.replaceState(history.state, "", url);
    setDesign(id);
    const panel = document.getElementById("contact");
    const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
    if (panel && panel.getBoundingClientRect().top < headerBottom) {
      panel.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }

  const { title, hint, Art } = designs[design];
  return (
    <>
      <section id="contact" className="home-contact" data-cta={design} aria-labelledby={title ? "cta-heading" : undefined}>
        <Art />
        <Reveal className={styles.copy}>
          {title && <h2 id="cta-heading"><T>{title}</T></h2>}
          {hint && <p><T>{hint}</T></p>}
          <button type="button" aria-haspopup="dialog" data-contact-topic="submission" className="primary-action"
            onClick={event => setContactOpen(true, event.currentTarget)}>
            <T>Submit a component</T>
            <SoftArrow />
          </button>
        </Reveal>
      </section>
      {preview && (
        <div role="group" aria-label={t("Submission preview")} className={styles.options}>
          {(["02", "03", "06"] as const).map(id => (
            <button type="button" key={id} aria-pressed={design === id} aria-controls="contact"
              onClick={() => select(id)}>
              <span>{id}</span> <T>{designs[id].name}</T>
            </button>
          ))}
        </div>
      )}
      <HomeFooter />
    </>
  );
}
