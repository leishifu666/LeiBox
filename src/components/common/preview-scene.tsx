"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { lazyPreview } from "./lazy-preview";
import { interactionPreviewDocument } from "./interaction-preview-player";
import { sendMotionRenderSize } from "@/lib/motion-render-size";
import { SiteNativePreview } from "./site-native-preview";
import { useLanguage } from "./language-provider";
import { type SitePreviewSlug, usesViewportMotionPlayback } from "@/lib/site-motion";
import { useTheme } from "next-themes";
import { isLiquidGlass } from "@/data/liquid-glass-ids";

const ShareInvite = lazyPreview(() => import("@/lib/ShareInvite/ShareInvite").then(module => module.ShareInvite));
const OtpVerification = lazyPreview(() => import("@/lib/OtpVerification/OtpVerification").then(module => module.OtpVerification));

function NativePreview({ slug, onReady }: { slug: string; onReady: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const check = () => {
      if (!element.querySelector(".leibox-otp, .leibox-share")) return;
      observer.disconnect(); onReady();
    };
    const observer = new MutationObserver(check);
    observer.observe(element, { childList: true, subtree: true });
    check();
    return () => observer.disconnect();
  }, [onReady]);
  useEffect(() => {
    if (slug !== "share-invite") return;
    const toggle = () => root.current?.querySelector<HTMLButtonElement>(".share-morph")?.click();
    const first = window.setTimeout(toggle, 1000);
    const loop = window.setInterval(toggle, 2400);
    return () => { window.clearTimeout(first); window.clearInterval(loop); };
  }, [slug]);
  return (
    <div ref={root} inert className="grid size-full place-items-center [&_.leibox-otp]:w-full [&_.leibox-otp]:bg-transparent! [&_.leibox-share]:w-full [&_.leibox-share]:bg-transparent!">
      {slug === "otp-verification"
        ? <OtpVerification key={version} autoPlay onReplayComplete={() => setVersion(current => current + 1)} />
        : <ShareInvite />}
    </div>
  );
}

export default function PreviewScene({ slug, native, siteSlug, html: source, width, height, scale, paused, interactiveTitle }: {
  interactiveTitle?: string;
  paused: boolean;
  slug: string; native: boolean; siteSlug?: SitePreviewSlug; html: string; width: number; height: number; scale: number;
}) {
  // Interactive examples run the detail document unchanged, without the gallery's
  // synthetic pointer events, preview renderer or frame-rate limiter.
  const html = useMemo(() => interactiveTitle || !source ? source : interactionPreviewDocument(source, slug), [source, slug, interactiveTitle]);
  const [painted, setPainted] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (painted) iframe.current?.contentWindow?.postMessage({ type: "leibox-preview-pause", paused }, "*");
  }, [paused, painted]);
  const { locale } = useLanguage();
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (isLiquidGlass(slug)) iframe.current?.contentWindow?.postMessage({type:"leibox-liquid-glass-theme",theme:resolvedTheme},"*");
  }, [slug, resolvedTheme, html]);
  const library = html.includes("data-leibox-library");
  const waitsForDraw = !interactiveTitle && (slug === "spider-music-player" || slug === "glass-badge-upgrade" || slug === "dot-status" || slug === "model-ring-lookbook" || library || slug === "liquid-glass-navigation" || slug === "window-shade-theme" || slug === "optical-glass-cards" || slug === "perforated-stamp-cards" || slug === "elemental-card-carousel" || slug === "image-dust-disintegration" || slug === "glass-ripple-onboarding" || slug === "liquid-call-cta" || slug === "hanging-art-gallery" || slug === "account-burn" || slug === "genie-menu" || slug === "status-picker" || slug === "retro-computer-cord" || slug === "distortion-waves" || slug === "focus-switch" || slug === "blister-dropdown" || slug === "pixel-toggle" || slug === "image-accordion" || slug === "image-compare" || slug === "card-swap" || slug === "multi-cursor-builder" || slug === "album-cover-tunnel" || slug === "stacked-metadata" || slug === "transfer-glow" || slug === "shader-flood" || slug === "ascii-sharks" || slug === "ink-spread-carousel" || slug === "particle-texture-trio" || slug === "matcha-powder-reveal" || slug === "ai-brand-cover-cards" || slug === "gradient-ring-cards" || slug === "folded-emoji-scroll" || slug === "collection-layout-morph" || slug === "brand-poster-cards" || slug === "dot-matrix-trio" || slug === "inline-text-morph" || slug === "selection-flower" || slug === "notes-text-color" || slug === "galaxy-effort-slider" || slug === "glass-folder" || slug === "cosmic-panels" || slug === "sailing-toc" || slug === "crumpled-paper" || slug === "glass-tab-menu" || slug === "hammerhead-chart" || slug === "blue-fluted-glass" || slug === "staggered-radial-menu" || slug === "soft-action-wheel" || slug === "bounding-box-resize");
  const frames = useRef<number[]>([]);
  const reveal = useCallback(() => {
    frames.current.forEach(cancelAnimationFrame);
    // Loading the document or mounting the component happens before its pixels
    // reach the screen. Keep the poster underneath until two paint frames pass.
    frames.current = [requestAnimationFrame(() => {
      frames.current.push(requestAnimationFrame(() => setPainted(true)));
    })];
  }, []);
  useEffect(() => () => frames.current.forEach(cancelAnimationFrame), []);
  useEffect(() => sendMotionRenderSize(iframe.current, slug), [scale, width, height, slug]);
  // Gallery cards keep their link above the inert iframe. Forward wheel input
  // only while this card is live, leaving clicks and boundary scrolls alone.
  useEffect(() => {
    if (!slug.startsWith("type-") || !painted || paused || interactiveTitle) return;
    const frame = iframe.current;
    const card = frame?.closest<HTMLElement>("[data-preview-card]");
    if (!frame || !card) return;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
    let position = 0;
    const wheel = (event: WheelEvent) => {
      if (quiet.matches || event.ctrlKey || event.metaKey || !event.cancelable || !event.deltaY) return;
      const rect = frame.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY > rect.bottom) return;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1;
      const progress = Math.max(0, Math.min(1, position + event.deltaY * units / 900));
      if (progress === position) return;
      event.preventDefault();
      position = progress;
      frame.contentWindow?.postMessage({type:"leibox-type-scroll",progress},"*");
    };
    card.addEventListener("wheel",wheel,{passive:false});
    return () => card.removeEventListener("wheel",wheel);
  }, [slug, painted, paused, interactiveTitle]);
  useEffect(() => {
    if (!waitsForDraw) return;
    const receive = (event: MessageEvent) => {
      if (event.source === iframe.current?.contentWindow && event.data?.type === "leibox-preview-ready" && event.data?.slug === slug) reveal();
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [waitsForDraw, slug, reveal]);
  return (
    <div data-scene-ready={painted} className={`absolute top-1/2 left-1/2 transition-opacity duration-150 ${usesViewportMotionPlayback(slug) ? "bg-white" : "bg-[#f4f4f4]"}`} style={{ width, height, opacity: painted && !paused ? 1 : 0, transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: "center" }}>
      {siteSlug ? <SiteNativePreview slug={siteSlug} height={height} onReady={reveal} /> : native ? <NativePreview slug={slug} onReady={reveal} /> : (
        <iframe ref={iframe} srcDoc={html} title={interactiveTitle ?? `${slug} animated preview`} sandbox="allow-scripts" tabIndex={interactiveTitle ? undefined : -1} width={width} height={height} onLoad={() => { sendMotionRenderSize(iframe.current, slug); if (isLiquidGlass(slug)) iframe.current?.contentWindow?.postMessage({type:"leibox-liquid-glass-theme",theme:resolvedTheme},"*"); if (library) iframe.current?.contentWindow?.postMessage({ type: "leibox-library-locale", locale }, "*"); if (!waitsForDraw) reveal(); }} className="block border-0" />
      )}
    </div>
  );
}
