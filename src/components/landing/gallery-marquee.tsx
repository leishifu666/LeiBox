"use client";

import { T } from "@/components/common/language-provider";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { InteractionPreview } from "@/components/common/interaction-preview";
import { PreviewVideo } from "@/components/common/preview-video";
import { COMPONENT_CATALOG, type CatalogEntry } from "@/data/component-catalog";

const ROW_HEIGHT = "h-[212px] sm:h-[340px]";
const highlights = ["cosmic-panels", "brand-poster-cards", "gradient-cover-wall", "dot-matrix-trio", "glass-folder", "image-accordion"];
const priority = (item: CatalogEntry) => {
  const index = item.kind === "interaction" ? highlights.indexOf(item.slug) : -1;
  return index < 0 ? highlights.length : index;
};
const ROWS: { items: CatalogEntry[]; duration: string }[] = [
  { items: [...COMPONENT_CATALOG].sort((a, b) => priority(a) - priority(b)), duration: `${COMPONENT_CATALOG.length * 12}s` },
];

function GalleryCard({
  component,
  focusable = true,
  mediaActive,
}: {
  component: CatalogEntry;
  focusable?: boolean;
  mediaActive: boolean;
}) {
  return (
    <Link prefetch={false}
      href={component.href}
      tabIndex={focusable ? undefined : -1}
      data-preview-card
      data-component-card={component.href}
      data-component-home-card
      className="group relative block h-full w-[270px] shrink-0 rounded-2xl sm:w-[444px]"
    >
      <div className="marquee-card relative flex h-full items-center justify-center overflow-hidden rounded-[inherit]">
        <div className="marquee-art">
          {mediaActive && (component.kind === "interaction" ? (
            <InteractionPreview
              slug={component.slug}
              poster={component.preview}
              source={component.sourceFile ? `/motion/${component.slug}.html` : undefined}
              width={component.canvasWidth}
              height={component.canvasHeight}
            />
          ) : (
            <PreviewVideo
              src={component.video}
              className="absolute inset-0 size-full object-cover"
            />
          ))}
        </div>
        <div data-component-caption className="marquee-caption">
          <h3 className="text-sm font-medium tracking-tight">
            <T>{component.name}</T>
          </h3>
        </div>
      </div>
    </Link>
  );
}

function MarqueeRow({ row, near }: { row: typeof ROWS[number]; near: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [window, setWindow] = useState({ start: 0, end: 1, pitch: 286 });
  const [focused, setFocused] = useState<number>();
  const pendingFocus = useRef<number | undefined>(undefined);
  const movingFocus = useRef(false);
  const pointerFocus = useRef(false);
  const drag = useRef<{ x: number; offset: number; moved: boolean } | null>(null);

  useEffect(() => {
    const pointer = () => { pointerFocus.current = true; };
    const keyboard = () => { pointerFocus.current = false; };
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", keyboard, true);
    return () => {
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("keydown", keyboard, true);
    };
  }, []);
  const count = row.items.length;

  useLayoutEffect(() => {
    const element = root.current;
    const belt = track.current;
    if (!element || !belt) return;
    let frame = 0;
    let lastSample = -Infinity;
    const measure = () => {
      const card = belt.querySelector<HTMLElement>("[data-component-home-card]");
      const pitch = (card?.getBoundingClientRect().width || 256) + 16;
      const offset = -new DOMMatrixReadOnly(getComputedStyle(belt).transform).m41;
      const start = Math.max(0, Math.floor(offset / pitch) - 1);
      const end = Math.min(count * 2, Math.ceil((offset + element.clientWidth) / pitch) + 1);
      setWindow(previous => previous.start === start && previous.end === end && previous.pitch === pitch
        ? previous : { start, end, pitch });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    measure();
    // The compositor owns every animation frame. React only changes the small
    // window when a card crosses its boundary (at most once per 100ms sample).
    const sample = (time: number) => {
      if (time - lastSample >= 100) { measure(); lastSample = time; }
      frame = requestAnimationFrame(sample);
    };
    if (near) frame = requestAnimationFrame(sample);
    return () => { resize.disconnect(); cancelAnimationFrame(frame); };
  }, [near, count]);

  useLayoutEffect(() => {
    const slot = pendingFocus.current;
    if (slot === undefined) return;
    const link = track.current?.querySelector<HTMLAnchorElement>(`[data-marquee-slot="${slot}"] a`);
    if (link) {
      pendingFocus.current = undefined;
      movingFocus.current = true;
      link.focus({ preventScroll: true });
      movingFocus.current = false;
    }
  });

  // Drag and keyboard navigation seek the existing loop so it resumes from the same card.
  const seek = (offset: number) => {
    const belt = track.current;
    if (!belt) return;
    const animation = belt.getAnimations()[0];
    if (animation) {
      const duration = Number(animation.effect?.getTiming().duration);
      animation.currentTime = offset / (count * window.pitch) * duration;
    } else belt.style.transform = `translateX(${-offset}px)`;
  };

  const focusItem = (index: number) => {
    const belt = track.current;
    const element = root.current;
    if (!belt || !element) return;
    const slot = Math.max(0, Math.min(count - 1, index));
    const offset = Math.max(0, slot * window.pitch - (element.clientWidth - window.pitch) / 2);
    seek(offset);
    pendingFocus.current = slot;
    setFocused(slot);
    setWindow(previous => ({ ...previous,
      start: Math.max(0, Math.floor(offset / previous.pitch) - 1),
      end: Math.min(count * 2, Math.ceil((offset + element.clientWidth) / previous.pitch) + 1),
    }));
  };
  const slots = Array.from({ length: Math.max(0, window.end - window.start) }, (_, i) => window.start + i);
  // Keep the actual focused anchor mounted even when the window is resized.
  if (focused !== undefined && !slots.includes(focused)) slots.push(focused);
  slots.sort((a, b) => a - b);

  return <div ref={root} className="marquee"
    onDragStart={event => event.preventDefault()}
    onPointerDown={event => {
      const belt = track.current;
      if (!event.isPrimary || event.button !== 0 || !belt) return;
      const offset = -new DOMMatrixReadOnly(getComputedStyle(belt).transform).m41;
      drag.current = { x: event.clientX, offset, moved: false };
    }}
    onPointerMove={event => {
      const start = drag.current;
      if (!start || !event.isPrimary || !(event.buttons & 1)) return;
      const delta = start.x - event.clientX;
      if (Math.abs(delta) < 6 && !start.moved) return;
      if (!start.moved) event.currentTarget.setPointerCapture(event.pointerId);
      start.moved = true;
      const length = count * window.pitch;
      seek((start.offset + delta + length) % length);
    }}
    onPointerCancel={() => { drag.current = null; }}
    onClickCapture={event => {
      if (drag.current?.moved && event.detail) event.preventDefault();
      drag.current = null;
    }}
    onKeyDown={event => {
    if (focused === undefined) return;
    const index = focused % count;
    const delta = event.key === "ArrowRight" || (event.key === "Tab" && !event.shiftKey) ? 1
      : event.key === "ArrowLeft" || (event.key === "Tab" && event.shiftKey) ? -1 : 0;
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault(); focusItem(event.key === "Home" ? 0 : count - 1);
    } else if (delta && (event.key !== "Tab" || (index + delta >= 0 && index + delta < count))) {
      event.preventDefault(); focusItem((index + delta + count) % count);
    }
  }} onFocusCapture={event => {
    const slot = (event.target as Element).closest<HTMLElement>("[data-marquee-slot]");
    if (!slot) return;
    if (!pointerFocus.current && !movingFocus.current && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      const fromAfter = event.relatedTarget instanceof Node && Boolean(event.currentTarget.compareDocumentPosition(event.relatedTarget) & Node.DOCUMENT_POSITION_FOLLOWING);
      focusItem(fromAfter ? count - 1 : 0);
    } else setFocused(Number(slot.dataset.marqueeSlot));
  }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(undefined); }}>
    <div ref={track} className="marquee-track [--marquee-pitch:286px] sm:[--marquee-pitch:460px]" data-ready="" data-in-view={near ? "" : undefined}
      style={{ "--marquee-duration": row.duration, width: `calc(var(--marquee-pitch) * ${count * 2})` } as React.CSSProperties}>
      <ul className={`relative ${ROW_HEIGHT}`} style={{ width: `calc(var(--marquee-pitch) * ${count * 2})` }}>
        {slots.map(slot => <li key={slot} data-marquee-slot={slot}
          className="absolute inset-y-0" style={{ left: `calc(var(--marquee-pitch) * ${slot})` }}>
          <GalleryCard component={row.items[slot % count]}
            focusable={focused === undefined ? slot === window.start + (window.start > 0 ? 1 : 0) : slot === focused}
            mediaActive={near} />
        </li>)}
      </ul>
    </div>
  </div>;
}

export function GalleryMarquee() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.isIntersecting) setReady(true);
        setInView(entry.isIntersecting);
      },
      { rootMargin: "600px" },
    );
    io.observe(host);
    const sync = () => setPageVisible(!document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  return (
    <div ref={hostRef} className="flex flex-col gap-4">
      {ROWS.map((row, rowIndex) => (
        ready ? <MarqueeRow key={rowIndex} row={row} near={inView && pageVisible} /> : (
            <div key={rowIndex} aria-hidden className={ROW_HEIGHT} />
          )
      ))}
    </div>
  );
}
