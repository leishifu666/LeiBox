"use client";

import { T as TranslatedText, useLanguage } from "@/components/common/language-provider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { SiteLogo } from "@/components/common/site-logo";
import {
  COMPONENTS,
  isLightVideo,
  type ComponentEntry,
} from "@/data/components";
import { cn } from "@/lib/utils";
import { saveDataEnabled } from "@/lib/component-navigation";
import { INTERACTION_PREVIEWS, type InteractionPreviewEntry } from "@/data/interaction-previews";
import { InteractionPreview } from "@/components/common/interaction-preview";
import { COMPONENT_CATALOG_GROUPS } from "@/data/component-catalog";
import { componentCategories, componentCategoryHref, type ComponentCategory } from "@/data/component-categories";
import { useComponentCategory } from "@/hooks/use-component-category";
import { DocsCategoryPanel } from "@/components/docs/docs-category-panel";

type NavPreview = { kind: "canvas"; entry: ComponentEntry } | { kind: "interaction"; entry: InteractionPreviewEntry };
const PREVIEWS = new Map<string, NavPreview>([
  ...COMPONENTS.map((entry): [string, NavPreview] => [entry.href, { kind: "canvas", entry }]),
  ...INTERACTION_PREVIEWS.map((entry): [string, NavPreview] => [entry.href, { kind: "interaction", entry }]),
]);
const PREVIEW_W = 224;
const PREVIEW_H = 168;
const EASE = [0.23, 1, 0.32, 1] as const;

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

const NEW_HREFS = new Set<string>();

function subscribeHover(callback: () => void) {
  const mql = window.matchMedia(HOVER_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

const guides = [
  { href: "/docs", label: "Introduction" },
  { href: "/docs/installation", label: "Installation" },
  { href: "/docs/rendering", label: "Rendering" },
  { href: "/docs/mcp", label: "AI integration" },
];
const navHeading = "px-2 pb-1.5 text-[12px] font-medium text-muted-foreground/70";
const navRow = "flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition-colors duration-150";
const navCurrent = "bg-muted font-medium text-foreground";
const navIdle = "text-muted-foreground hover:bg-muted/60 hover:text-foreground";

export function DocsNavList({
  onNavigate,
  showPreviews = false,
}: {
  onNavigate?: () => void;
  showPreviews?: boolean;
}) {
  const pathname = usePathname();
  const navId = useId();
  const [category, setCategory] = useComponentCategory();
  const inCatalog = pathname === "/components";
  const openCategory = !inCatalog && PREVIEWS.has(pathname) ? componentCategories(pathname).primary : null;
  const shouldReduceMotion = useReducedMotion();
  const [preview, setPreview] = useState<NavPreview | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const activeRef = useRef(false);
  const canHover = useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 350, damping: 38 });
  const sy = useSpring(my, { stiffness: 350, damping: 38 });
  const x = shouldReduceMotion ? mx : sx;
  const y = shouldReduceMotion ? my : sy;

  const enabled = showPreviews && canHover;

  const place = (event: React.PointerEvent, jump: boolean) => {
    const pad = 12;
    const px = Math.min(
      event.clientX + 20,
      window.innerWidth - PREVIEW_W - pad,
    );
    const py = Math.min(
      Math.max(event.clientY - PREVIEW_H / 2, pad),
      window.innerHeight - PREVIEW_H - pad,
    );
    if (jump) {
      mx.jump(px);
      my.jump(py);
      sx.jump(px);
      sy.jump(py);
    } else {
      mx.set(px);
      my.set(py);
    }
  };

  const clearPreview = () => {
    clearTimeout(hoverTimer.current);
    activeRef.current = false;
    setPreview(null);
  };

  useEffect(() => {
    const hide = () => { clearTimeout(hoverTimer.current); activeRef.current = false; setPreview(null); };
    const onVisibility = () => { if (document.hidden) hide(); };
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", hide, true);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(hoverTimer.current);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", hide, true);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  const catalogLink = (event: { preventDefault: () => void }, nextCategory: ComponentCategory | null) => {
    if (inCatalog) {
      event.preventDefault();
      if (nextCategory !== category) void setCategory(nextCategory);
    }
    clearPreview();
    onNavigate?.();
  };

  const renderItem = ({ href, label }: { href: string; label: string }) => {
    const active = pathname === href;
    const entry = enabled ? PREVIEWS.get(href) : undefined;
    return (
      <li key={href}>
        <Link
          prefetch={false}
          href={href}
          data-doc-nav={href}
          aria-current={active ? "page" : undefined}
          onNavigate={() => { clearPreview(); onNavigate?.(); }}
          onPointerEnter={entry ? (event) => {
            if (saveDataEnabled()) return;
            clearTimeout(hoverTimer.current);
            place(event, !activeRef.current);
            const switching = activeRef.current;
            activeRef.current = true;
            if (switching) setPreview(entry);
            else hoverTimer.current = setTimeout(() => setPreview(entry), 120);
          } : undefined}
          onPointerMove={entry ? (event) => place(event, false) : undefined}
          onPointerLeave={entry ? clearPreview : undefined}
          onFocus={entry ? (event) => {
            if (saveDataEnabled()) return;
            clearTimeout(hoverTimer.current);
            const rect = event.currentTarget.getBoundingClientRect();
            const px = Math.min(rect.right + 12, window.innerWidth - PREVIEW_W - 12);
            const py = Math.max(12, Math.min(rect.top, window.innerHeight - PREVIEW_H - 12));
            mx.jump(px); my.jump(py); sx.jump(px); sy.jump(py);
            activeRef.current = true; setPreview(entry);
          } : undefined}
          onBlur={entry ? clearPreview : undefined}
          className={cn(navRow, active ? navCurrent : navIdle)}
        >
          <TranslatedText>{label}</TranslatedText>
          {NEW_HREFS.has(href) && (
            <>
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-blue-500" />
              <span className="sr-only"><TranslatedText>New</TranslatedText></span>
            </>
          )}
        </Link>
      </li>
    );
  };

  return (
    <div onPointerLeave={enabled ? clearPreview : undefined}>
      <div>
        <p className={navHeading}><TranslatedText>Getting Started</TranslatedText></p>
        <ul className="flex flex-col gap-0.5">{guides.map(renderItem)}</ul>
      </div>
      <div className="mt-4">
        <p className={navHeading}><TranslatedText>Components</TranslatedText></p>
        <ul className="flex flex-col gap-0.5">
          <li>
            <Link
              prefetch={false}
              href={componentCategoryHref(null)}
              aria-current={inCatalog && !category ? "page" : undefined}
              onNavigate={(event) => catalogLink(event, null)}
              className={cn(navRow, inCatalog && !category ? navCurrent : navIdle)}
            >
              <TranslatedText>Browse All</TranslatedText>
            </Link>
          </li>
          {COMPONENT_CATALOG_GROUPS.map(({ id, label, entries }) => {
            const expanded = openCategory === id;
            const selected = inCatalog && category === id;
            return (
              <li key={id}>
                <Link
                  prefetch={false}
                  href={componentCategoryHref(id)}
                  aria-expanded={expanded}
                  aria-controls={`${navId}-${id}`}
                  aria-current={selected ? "page" : undefined}
                  onNavigate={(event) => catalogLink(event, id)}
                  className={cn(navRow, selected ? navCurrent : navIdle, expanded && "font-medium text-foreground")}
                >
                  <TranslatedText>{label}</TranslatedText>
                </Link>
                <DocsCategoryPanel id={`${navId}-${id}`} category={id} expanded={expanded} reducedMotion={shouldReduceMotion === true}>
                  {entries.map(({ href, name }) => renderItem({ href, label: name }))}
                </DocsCategoryPanel>
              </li>
            );
          })}
        </ul>
      </div>
      {enabled &&
        createPortal(
          <AnimatePresence>
            {preview && (
              <motion.div
                key="docs-nav-preview"
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.97 }
                }
                transition={{ duration: 0.18, ease: EASE }}
                style={{ x, y, width: PREVIEW_W }}
                data-sidebar-preview={preview.entry.href}
                aria-hidden="true"
                className="pointer-events-none fixed top-0 left-0 z-50"
              >
                <div className="overflow-hidden rounded-xl border border-border/60 bg-background shadow-2xl shadow-black/20">
                  {preview.kind === "interaction" ? <div className="aspect-4/3 w-full">
                    <InteractionPreview key={preview.entry.slug} slug={preview.entry.slug} poster={preview.entry.preview}
                      source={preview.entry.sourceFile ? `/motion/${preview.entry.slug}.html` : undefined}
                      width={preview.entry.canvasWidth} height={preview.entry.canvasHeight} active />
                  </div> : <video
                    key={preview.entry.video}
                    src={preview.entry.video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className={cn(
                      "aspect-4/3 w-full object-cover",
                      isLightVideo(preview.entry.video)
                        ? "dark:invert dark:hue-rotate-180"
                        : "invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0",
                    )}
                  />}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

export function DocsSidebar() {
  const { t } = useLanguage();
  const [scrollEl, setScrollEl] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = scrollEl;
    if (!el) return;
    const update = () => {
      const top = el.scrollTop > 4;
      const bottom = el.scrollHeight - el.clientHeight - el.scrollTop > 4;
      el.style.setProperty("--fade-top", top ? "1" : "0");
      el.style.setProperty("--fade-bottom", bottom ? "1" : "0");
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [scrollEl]);

  return (
    <aside className="fixed top-4 bottom-4 left-4 z-40 hidden w-60 flex-col rounded-2xl border border-border/60 bg-background/70 backdrop-blur-xl backdrop-saturate-150 [view-transition-name:docs-sidebar] lg:flex">
      <div className="px-5 pt-5 pb-4">
        <Link prefetch={false}
          href="/"
          aria-label={t("LeiBox home")}
          className="inline-block transition-opacity duration-150 hover:opacity-70"
        >
          <SiteLogo navigation />
        </Link>
      </div>

      <nav
        ref={setScrollEl}
        aria-label={t("Docs")}
        className="demo-controls-scroll docs-sidebar-scroll flex-1 overflow-y-auto pr-4 pb-5 pl-3"
      >
        <DocsNavList showPreviews />
      </nav>

    </aside>
  );
}
