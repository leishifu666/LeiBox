"use client";

import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { InteractionPreview } from "@/components/common/interaction-preview";
import { T, useLanguage } from "@/components/common/language-provider";
import { INTERACTION_PREVIEWS } from "@/data/interaction-previews";
import { useDemoActivity } from "./demo-panel";
import { Reveal } from "./reveal";

const slides = [
  "image-accordion", "glass-folder", "spider-music-player", "dot-matrix-trio",
  "brand-poster-cards", "selection-flower", "gradient-cover-wall", "glass-ripple-onboarding",
];

export function LiveExample({ slug, play }: { slug: string; play?: boolean }) {
  const entry = INTERACTION_PREVIEWS.find(item => item.slug === slug)!;
  const ratio = entry.canvasWidth && entry.canvasHeight ? entry.canvasWidth / entry.canvasHeight : 1;
  return (
    <Link href={entry.href} prefetch={false} data-preview-card className="live-example">
      <div className="example-art" style={{ "--scene-ratio": ratio } as CSSProperties}>
        <InteractionPreview slug={slug} poster={entry.preview} active={play} preferNative
          source={entry.sourceFile ? "/motion/" + slug + ".html" : undefined}
          width={entry.canvasWidth} height={entry.canvasHeight} />
      </div>
      <span className="example-caption">
        <strong><T>{entry.name}</T></strong> <span><T>{entry.category}</T></span>
        <ArrowUpRight className="card-arrow" size={18} aria-hidden />
      </span>
    </Link>
  );
}

export function Showcase() {
  const { t } = useLanguage();
  const { ref, active, reduced } = useDemoActivity();
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(slides.length);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const go = useCallback((index: number) => {
    const row = track.current;
    if (!row) return;
    const pitch = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
    row.scrollTo({ left: pitch * index, behavior: reduced ? "instant" : "smooth" });
  }, [reduced]);

  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const update = () => {
      const pitch = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
      const max = row.scrollWidth - row.clientWidth;
      const last = Math.ceil((max - 2) / pitch);
      setCount(last + 1);
      setCurrent(row.scrollLeft >= max - 2 ? last : Math.round(row.scrollLeft / pitch));
    };
    const resize = new ResizeObserver(update);
    resize.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    return () => { row.removeEventListener("scroll", update); resize.disconnect(); };
  }, []);

  useEffect(() => {
    // Hold the track under the pointer without restarting any visible demo.
    if (!active || paused || hovered || focused) return;
    const timer = window.setTimeout(() => go((current + 1) % count), 4700);
    return () => {
      window.clearTimeout(timer);
    };
  }, [active, paused, hovered, focused, current, count, go]);

  return (
    <section className="landing-section showcase" aria-labelledby="showcase-title">
      <Reveal className="section-line">
        <h2 className="landing-heading" id="showcase-title"><T>See the details in motion.</T></h2>
        <div className="slide-controls">
          {slides.slice(0, count).map((slug, index) => (
            <button key={slug} type="button" aria-current={current === index ? "step" : undefined}
              aria-label={t("Show example {number}").replace("{number}", String(index + 1))}
              onClick={() => go(index)} />
          ))}
          {!reduced && <button className="slide-play" type="button" aria-label={t(paused ? "Play demo" : "Pause demo")}
            onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
          </button>}
        </div>
      </Reveal>
      <Reveal delay={180}>
        <div ref={ref}>
        <div ref={track} className="example-strip"
          onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onPointerDown={event => {
            drag.current = event.pointerType === "mouse" && !event.button
              ? { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false } : null;
          }}
          onDragStart={event => event.preventDefault()}
          onPointerMove={event => {
            const start = drag.current;
            if (!start || !(event.buttons & 1)) return;
            const distance = start.x - event.clientX;
            if (Math.abs(distance) < 6 && !start.moved) return;
            if (!start.moved) event.currentTarget.setPointerCapture(event.pointerId);
            start.moved = true;
            event.currentTarget.scrollLeft = start.left + distance;
          }}
          onClickCapture={event => {
            if (drag.current?.moved && event.detail) event.preventDefault();
            drag.current = null;
          }}>
          {slides.map(slug => <LiveExample key={slug} slug={slug}
            play={paused ? undefined : true} />)}
        </div>
        </div>
      </Reveal>
    </section>
  );
}
