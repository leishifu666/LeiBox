"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMotionValue } from "motion/react";
import { ChevronRight, Pause, Play } from "lucide-react";
import { InteractionPreview } from "@/components/common/interaction-preview";
import { T, useLanguage } from "@/components/common/language-provider";
import { INTERACTION_PREVIEWS } from "@/data/interaction-previews";
import { useDemoActivity } from "./demo-panel";
import { Reveal } from "./reveal";
import { enableRowDrag } from "./row-drag";
import { readRowVisit, rememberRow } from "./row-history";

const slides = [
  "image-accordion", "glass-folder", "spider-music-player", "dot-matrix-trio",
  "brand-poster-cards", "selection-flower", "gradient-cover-wall", "glass-ripple-onboarding",
];

export function LiveExample({ slug, play, posterSizes, interactive }: { slug: string; play?: boolean; posterSizes?: string; interactive?: boolean }) {
  const { t } = useLanguage();
  const entry = INTERACTION_PREVIEWS.find(item => item.slug === slug)!;
  const art = (
    <div className="example-art">
      <InteractionPreview slug={slug} poster={interactive && slug !== "brand-poster-cards" ? `/landing/feature-posters/${slug}.webp` : entry.preview}
        posterSizes={posterSizes} active={play} preferNative
        interactiveTitle={interactive ? t(entry.name) : undefined}
        source={entry.sourceFile ? "/motion/" + slug + ".html" : undefined}
        width={entry.canvasWidth} height={entry.canvasHeight} />
    </div>
  );
  if (interactive) return (
    <div className="live-example">
      {art}
      <Link href={entry.href} prefetch={false} className="example-caption">
        <strong><T>{entry.name}</T></strong><ChevronRight size={16} aria-hidden />
      </Link>
    </div>
  );
  return (
    <Link href={entry.href} prefetch={false} data-preview-card className="live-example">
      {art}
      <span className="example-caption">
        <strong><T>{entry.name}</T></strong> <span><T>{entry.category}</T></span>
      </span>
    </Link>
  );
}

// Pagination follows layout coordinates, independent of the projected width.
function slidePitch(row: HTMLDivElement) {
  return parseFloat(getComputedStyle(row.children[0]).width) + parseFloat(getComputedStyle(row).columnGap);
}

export function Showcase() {
  const { t } = useLanguage();
  const { ref, active, reduced } = useDemoActivity();
  const track = useRef<HTMLDivElement>(null);
  const position = useMotionValue(0);
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(slides.length);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useLayoutEffect(() => {
    const row = track.current;
    if (!row) return;
    const visit = readRowVisit("showcase");
    if (visit) {
      const card = Array.from(row.querySelectorAll("a")).find(link => link.getAttribute("href") === visit.href);
      if (card) {
        row.scrollLeft = row.clientWidth === visit.width ? visit.offset
          : card.offsetLeft - row.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
        setPaused(visit.paused);
        if (visit.keyboard) card.focus({ preventScroll: true });
      }
    }
    return rememberRow(row, "showcase", () => row.scrollLeft);
  }, []);
  useEffect(() => {
    if (track.current) return enableRowDrag(track.current, reduced, position);
  }, [reduced, position]);

  const go = useCallback((index: number) => {
    const row = track.current;
    if (!row) return;
    position.jump(row.scrollLeft);
    row.scrollTo({ left: slidePitch(row) * index, behavior: reduced ? "instant" : "smooth" });
  }, [reduced, position]);

  useEffect(() => {
    const row = track.current;
    if (!row) return;
    let pitch = 0, max = 0, last = 0;
    const update = () => {
      if (!pitch) return;
      setCurrent(row.scrollLeft >= max - 2 ? last : Math.round(row.scrollLeft / pitch));
    };
    const resize = new ResizeObserver(() => {
      pitch = slidePitch(row);
      max = row.scrollWidth - row.clientWidth;
      last = Math.ceil((max - 2) / pitch);
      setCount(last + 1);
      update();
    });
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
        <h2 className="landing-heading" id="showcase-title" tabIndex={-1}><T>See the details in motion.</T></h2>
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
        <div ref={ref} className="example-viewport">
        <div ref={track} className="example-strip" data-paused={paused ? "" : undefined}
          onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onDragStart={event => event.preventDefault()}>
          {slides.map((slug, index) => <LiveExample key={slug} slug={slug}
            play={!paused && index === current ? true : undefined} />)}
        </div>
        </div>
      </Reveal>
    </section>
  );
}
