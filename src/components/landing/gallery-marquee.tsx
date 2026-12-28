"use client";

import { T } from "@/components/common/language-provider";

import Link from "next/link";
import { motionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { InteractionPreview } from "@/components/common/interaction-preview";
import { PreviewVideo } from "@/components/common/preview-video";
import { COMPONENT_CATALOG, type CatalogEntry } from "@/data/component-catalog";
import { enableRowDrag } from "./row-drag";
import { readRowVisit, rememberRow } from "./row-history";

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
  const seek = useRef<(offset: number) => void>(() => {});
  const restored = useRef(false);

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
    const plane = belt?.parentElement;
    if (!element || !belt || !(plane instanceof HTMLDivElement)) return;
    let frame = 0;
    let lastSample = -Infinity;
    let pitch = 0;
    let width = 0;
    let lastOffset = 0;
    const read = () => {
      const transform = getComputedStyle(belt).transform;
      return transform === "none" ? 0 : -new DOMMatrixReadOnly(transform).m41;
    };
    const updateWindow = (offset: number) => {
      lastOffset = offset;
      // Include the previous card at the seam, even when the belt starts at zero.
      const start = Math.floor(offset / pitch) - 1;
      const end = Math.min(count * 2, Math.ceil((offset + width) / pitch) + 1);
      setWindow(previous => previous.start === start && previous.end === end && previous.pitch === pitch
        ? previous : { start, end, pitch });
    };
    const measure = () => {
      // Measuring a projected card would shrink the pitch during a press.
      pitch = parseFloat(getComputedStyle(belt).getPropertyValue("--marquee-pitch"));
      width = element.clientWidth;
      updateWindow(read());
    };
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    measure();
    const position = motionValue(0);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let animation = belt.getAnimations()[0];
    let duration = Number(animation?.effect?.getTiming().duration);
    // The compositor wraps instantly. Do not wait for the next 100 ms sample
    // to move the small set of mounted previews back to the start of the belt.
    const wrap = (event: AnimationEvent) => {
      if (event.target === belt) flushSync(() => updateWindow(read()));
    };
    belt.addEventListener("animationiteration", wrap);
    const moveTo = (value: number, dragging = false) => {
      const length = count * pitch;
      const offset = ((value % length) + length) % length;
      if (animation) animation.currentTime = offset / length * duration;
      else belt.style.transform = `translateX(${-offset}px)`;
      if (dragging && Math.abs(offset - lastOffset) > length / 2) flushSync(() => updateWindow(offset));
      else updateWindow(offset);
    };
    seek.current = moveTo;
    if (!restored.current) {
      restored.current = true;
      const visit = readRowVisit("gallery");
      if (visit) {
        const index = row.items.findIndex(item => item.href === visit.href);
        if (index >= 0) {
          moveTo(width === visit.width ? visit.offset : index * pitch - (width - pitch) / 2);
          if (visit.keyboard) pendingFocus.current = index;
        }
      }
    }
    const forget = rememberRow(element, "gallery", read);
    const connect = () => enableRowDrag(plane, media.matches, position, {
      read, seek: value => moveTo(value, true),
    });
    let disconnect = connect();
    const changeMotion = () => {
      disconnect();
      animation = belt.getAnimations()[0];
      duration = Number(animation?.effect?.getTiming().duration);
      if (animation) belt.style.transform = "";
      disconnect = connect();
      measure();
    };
    media.addEventListener("change", changeMotion);
    // CSS drives autoplay. Only manual seeks need immediate window updates.
    const sample = (time: number) => {
      if (time - lastSample >= 100 && !plane.matches("[data-grabbing], [data-gliding]")) {
        updateWindow(read());
        lastSample = time;
      }
      frame = requestAnimationFrame(sample);
    };
    if (near) frame = requestAnimationFrame(sample);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      belt.removeEventListener("animationiteration", wrap);
      media.removeEventListener("change", changeMotion);
      forget();
      disconnect();
      position.destroy();
    };
  }, [near, count, row]);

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

  const focusItem = (index: number) => {
    const belt = track.current;
    const element = root.current;
    if (!belt || !element) return;
    const slot = Math.max(0, Math.min(count - 1, index));
    const offset = Math.max(0, slot * window.pitch - (element.clientWidth - window.pitch) / 2);
    seek.current(offset);
    pendingFocus.current = slot;
    setFocused(slot);
  };
  const slots = Array.from({ length: Math.max(0, window.end - window.start) }, (_, i) => window.start + i);
  // At the seam, slots 0 and count refer to the same mounted, focusable link.
  if (focused !== undefined && !slots.some(slot => (slot - focused) % count === 0)) slots.push(focused);
  slots.sort((a, b) => a - b);

  return <div ref={root} className="marquee"
    onDragStart={event => event.preventDefault()}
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
    <div className="marquee-plane">
      <div ref={track} className="marquee-track [--marquee-pitch:286px] sm:[--marquee-pitch:460px]" data-ready="" data-in-view={near ? "" : undefined}
        style={{ "--marquee-duration": row.duration, width: `calc(var(--marquee-pitch) * ${count * 2})` } as React.CSSProperties}>
        <ul className={`relative ${ROW_HEIGHT}`} style={{ width: `calc(var(--marquee-pitch) * ${count * 2})` }}>
          {slots.map(slot => {
            const item = row.items[(slot + count) % count];
            return <li key={item.href} data-marquee-slot={slot}
              className="absolute inset-y-0" style={{ left: `calc(var(--marquee-pitch) * ${slot})` }}>
              <GalleryCard component={item} focusable={(slot - (focused ?? window.start + 1)) % count === 0} mediaActive={near} />
            </li>;
          })}
        </ul>
      </div>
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
