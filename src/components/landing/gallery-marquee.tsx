"use client";

import { T } from "@/components/common/language-provider";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { InteractionPreview } from "@/components/common/interaction-preview";
import { PreviewVideo } from "@/components/common/preview-video";
import { COMPONENT_CATALOG, type CatalogEntry } from "@/data/component-catalog";

const MID = Math.ceil(COMPONENT_CATALOG.length / 2);
const FIRST_ROW = COMPONENT_CATALOG.slice(0, MID);
const SECOND_ROW = COMPONENT_CATALOG.slice(MID);
// Duration scales with the item count so the scroll speed stays constant as the collection grows.
const ROWS: {
  items: CatalogEntry[];
  direction?: "reverse";
  duration: string;
}[] = [
  { items: FIRST_ROW, duration: `${FIRST_ROW.length * 16}s` },
  { items: SECOND_ROW, direction: "reverse", duration: `${SECOND_ROW.length * 24}s` },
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
      className="group block w-64 shrink-0 rounded-2xl border border-border/60 bg-muted/30 p-2 transition-colors duration-150 hover:bg-muted/50 sm:w-72"
    >
      <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-lg border border-dashed border-border/70 bg-background/60">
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
        <div data-component-caption className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
          <h3 className="text-[15px] font-medium tracking-tight text-white">
            <T>{component.name}</T>
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-pretty text-white/70">
            <T>{component.description}</T>
          </p>
        </div>
      </div>
    </Link>
  );
}

function MarqueeRow({ row, near }: { row: typeof ROWS[number]; near: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [window, setWindow] = useState({ start: 0, end: 1, pitch: 272 });
  const [focused, setFocused] = useState<number>();
  const pendingFocus = useRef<number | undefined>(undefined);
  const movingFocus = useRef(false);
  const pointerFocus = useRef(false);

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

  const focusItem = (index: number) => {
    const belt = track.current;
    const element = root.current;
    if (!belt || !element) return;
    const slot = Math.max(0, Math.min(count - 1, index));
    const offset = Math.max(0, slot * window.pitch - (element.clientWidth - window.pitch) / 2);
    const animation = belt.getAnimations()[0];
    if (animation) {
      const duration = Number(animation.effect?.getTiming().duration);
      const fraction = offset / (count * window.pitch);
      // At an exact reverse iteration boundary CSS jumps to the duplicate
      // track. Stay just inside the iteration so the focused first copy stays visible.
      animation.currentTime = row.direction === "reverse"
        ? Math.max(0, (1 - fraction) * duration - .001)
        : fraction * duration;
    } else belt.style.transform = `translateX(${-offset}px)`;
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

  return <div ref={root} className="marquee" onKeyDown={event => {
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
    <div ref={track} className="marquee-track [--marquee-pitch:272px] sm:[--marquee-pitch:304px]" data-direction={row.direction} data-ready="" data-in-view={near ? "" : undefined}
      style={{ "--marquee-duration": row.duration, width: `calc(var(--marquee-pitch) * ${count * 2})` } as React.CSSProperties}>
      <ul className="relative" style={{ width: `calc(var(--marquee-pitch) * ${count * 2})`, height: "calc((var(--marquee-pitch) - 34px) * .75 + 18px)" }}>
        {slots.map(slot => <li key={slot} data-marquee-slot={slot}
          className="absolute top-0" style={{ left: `calc(var(--marquee-pitch) * ${slot})` }}>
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
            <div
              key={rowIndex}
              aria-hidden
              className="w-64 rounded-2xl border border-transparent p-2 sm:w-72"
            >
              <div className="aspect-4/3 rounded-lg border border-transparent" />
            </div>
          )
      ))}
    </div>
  );
}
