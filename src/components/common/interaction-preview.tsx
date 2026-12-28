"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { optimizedImage } from "@/lib/optimized-image";
import { motionDocuments } from "@/lib/motion-document";
import { hasSiteNativePreview, siteMotionUrl, usesViewportMotionPlayback } from "@/lib/site-motion";
import { lazyPreview } from "./lazy-preview";
import { observePreview, type Playback } from "./preview-playback";

const PreviewScene = lazyPreview(() => import("./preview-scene").then(module => module.default));

type PreviewProps = {
  interactiveTitle?: string;
  slug: string; poster: string; posterSizes?: string; source?: string; width?: number; height?: number; active?: boolean; preferNative?: boolean;
};

function PreviewImage({ slug, poster, posterSizes }: Pick<PreviewProps, "slug" | "poster" | "posterSizes">) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...optimizedImage(poster, posterSizes)} alt="" loading="lazy" decoding="async" className={`absolute inset-0 size-full ${slug === "brand-poster-cards" ? "object-contain" : "object-cover"}`} />;
}

/** Gallery cards play on hover or focus. Interactive cards expose the full demo in the viewport. */
export function InteractionPreview({ slug, poster, posterSizes, source, width, height, active: controlledActive, preferNative = false, interactiveTitle }: PreviewProps) {
  const root = useRef<HTMLDivElement>(null);
  const [playback, setPlayback] = useState<Playback>("poster");
  const request = useRef<ReturnType<typeof observePreview> | null>(null);
  const [priority, setPriority] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [html, setHtml] = useState("");
  const native = slug === "share-invite" || slug === "otp-verification";
  const viewportPlayback = usesViewportMotionPlayback(slug);
  const interactive = Boolean(interactiveTitle);
  const siteSlug = !interactive && preferNative && hasSiteNativePreview(slug) ? slug : undefined;
  const active = playback !== "poster";
  const ready = active && (native || siteSlug !== undefined || Boolean(html));
  const contentWidth = width ?? (slug === "share-invite" ? 380 : 500);
  const contentHeight = height ?? (slug === "share-invite" ? 500 : 510);
  // The switch is centred inside a fixed 16:9 backdrop. Fill the square with
  // that backdrop while keeping the switch and its whole drag range visible.
  const fitHeight = interactive && slug === "focus-switch";
  const scale = fitHeight ? size.height / contentHeight : Math.min(size.width / contentWidth, size.height / contentHeight);
  // Extend the scene itself to the card edges instead of letterboxing a fixed viewport.
  const sceneWidth = scale > 0 && !fitHeight ? size.width / scale : contentWidth;
  const sceneHeight = scale > 0 ? size.height / scale : contentHeight;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (interactive) return observePreview(element, setPlayback, true).disconnect;
    const card = element.closest<HTMLElement>("[data-preview-card]") ?? element;
    let hovered = false, focused = false;
    let hoverTimer: number | undefined;
    const subscription = observePreview(element, state => {
      // Only a fully painted frame can resume. Cancel pending loads during scroll.
      if (state === "paused" && !element.querySelector('[data-scene-ready="true"] iframe')) {
        setPlayback("poster");
      } else setPlayback(state);
    });
    request.current = subscription;
    // A stationary pointer should not steal a keyboard user's preview.
    const update = () => setPriority(focused ? 2 : hovered ? 1 : 0);
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => { hovered = true; update(); }, viewportPlayback ? 220 : 120);
    };
    const leave = () => { window.clearTimeout(hoverTimer); hovered = false; update(); };
    const focus = (event: FocusEvent) => {
      if (!(event.target as Element).matches(":focus-visible")) return;
      focused = true; update();
    };
    const blur = (event: FocusEvent) => {
      if (!card.contains(event.relatedTarget as Node | null)) { focused = false; update(); }
    };
    const navigate = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent && event.key !== "Enter") return;
      if (event instanceof MouseEvent && event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (link && link.origin === location.origin && link.pathname.endsWith(`/${slug}`)) {
        // A fast press can beat the hover timer. Let the detail own that first
        // request instead of starting it on a card that is about to unmount.
        window.clearTimeout(hoverTimer);
        motionDocuments.prepareNavigation(siteMotionUrl(slug));
      }
    };
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("focusin", focus);
    card.addEventListener("focusout", blur);
    card.addEventListener("pointerdown", navigate, true);
    card.addEventListener("keydown", navigate, true);
    return () => {
      window.clearTimeout(hoverTimer);
      subscription.disconnect();
      request.current = null;
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("focusin", focus);
      card.removeEventListener("focusout", blur);
      card.removeEventListener("pointerdown", navigate, true);
      card.removeEventListener("keydown", navigate, true);
    };
  }, [slug, viewportPlayback, interactive]);

  useEffect(() => {
    request.current?.update(controlledActive === true, controlledActive === false ? 0 : priority);
  }, [controlledActive, priority, slug, viewportPlayback]);

  useEffect(() => {
    const element = root.current;
    if (!active || !element) return;
    const resize = new ResizeObserver(([{ contentRect }]) => {
      setSize({ width: contentRect.width, height: contentRect.height });
    });
    resize.observe(element);
    return () => resize.disconnect();
  }, [active]);

  useEffect(() => {
    if (!active || !source || siteSlug) return;
    let current = true;
    const lease = motionDocuments.acquire(siteMotionUrl(slug, !interactive));
    lease.promise.then(
      text => { if (current) setHtml(text); },
      () => { /* Retain the poster if the source cannot be loaded. */ },
    );
    return () => { current = false; setHtml(""); lease.release(); };
  }, [active, source, siteSlug, slug, interactive]);

  return (
    <div ref={root} inert={!interactive} aria-hidden={!interactive} data-motion-preview={slug} data-preview-state={ready ? playback : "poster"}
      style={{ "--scene-ratio": contentWidth / contentHeight } as CSSProperties}
      onClick={interactive ? undefined : event => {
        // Native demos replay clicks on their own controls. Keep those inside
        // the preview. A real pointer hits the card outside this inert layer.
        event.preventDefault();
        event.stopPropagation();
      }}
      className={`${interactive ? "" : "pointer-events-none"} relative size-full overflow-hidden ${viewportPlayback ? "bg-white" : "bg-[#f4f4f4]"}`}>
      <PreviewImage slug={slug} poster={poster} posterSizes={posterSizes} />
      {ready && size.width > 0 && (
        <PreviewScene slug={slug} native={native} siteSlug={siteSlug} html={html} interactiveTitle={interactiveTitle} paused={playback === "paused"} width={sceneWidth} height={sceneHeight} scale={scale} />
      )}
    </div>
  );
}
