"use client";

import { T as TranslatedText, useLanguage } from "@/components/common/language-provider";
import {
  ArrowRightLeft, BookOpen, Box, CodeXml, Package, Sparkles, Copy, Droplets, GalleryHorizontalEnd, Layers, LayoutGrid,
  MessageCircle, MousePointer2, PanelTop, ToggleLeft, Type, type LucideIcon,
} from "lucide-react";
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

import {
  COMPONENTS,
  isLightVideo,
  type ComponentEntry,
} from "@/data/components";
import { cn } from "@/lib/utils";
import { saveDataEnabled } from "@/lib/component-navigation";
import { INTERACTION_PREVIEWS, type InteractionPreviewEntry } from "@/data/interaction-previews";
import { InteractionPreview } from "@/components/common/interaction-preview";
import { COMPONENT_CATALOG, COMPONENT_CATALOG_GROUPS } from "@/data/component-catalog";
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
  { href: "/docs", label: "Introduction", icon: BookOpen },
  { href: "/docs/installation", label: "Installation", icon: Package },
  { href: "/docs/rendering", label: "Rendering", icon: CodeXml },
  { href: "/docs/mcp", label: "AI integration", icon: Sparkles },
];
const navHeading = "px-2 pb-2 text-[13px] font-medium text-muted-foreground";
const navRow = "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors duration-150";
const navCurrent = "bg-muted font-medium text-foreground";
const navIdle = "hover:bg-muted/60 hover:text-foreground";

const categoryIcons: Record<ComponentCategory, LucideIcon> = {
  "liquid-glass": Droplets,
  controls: ToggleLeft,
  navigation: PanelTop,
  galleries: GalleryHorizontalEnd,
  cards: Copy,
  text: Type,
  feedback: MessageCircle,
  editing: MousePointer2,
  transitions: ArrowRightLeft,
  surfaces: Layers,
  backgrounds: Box,
  other: LayoutGrid,
};

const catalogItems = [
  { id: null, label: "Browse All", entries: COMPONENT_CATALOG },
  ...COMPONENT_CATALOG_GROUPS,
];

export function DocsNavList({
  onNavigate,
  showPreviews = false,
  previewPath,
}: {
  onNavigate?: () => void;
  showPreviews?: boolean;
  previewPath?: string;
}) {
  const route = usePathname();
  const pathname = previewPath ?? route;
  const { t } = useLanguage();
  const navId = useId();
  const [selectedCategory, setCategory] = useComponentCategory();
  const category = previewPath ? null : selectedCategory;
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

  const renderItem = ({ href, label, icon: Icon, visible = true }: { href: string; label: string; icon?: LucideIcon; visible?: boolean }) => {
    const active = visible && pathname === href;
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
          {Icon && <Icon aria-hidden size={16} strokeWidth={1.75} />}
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

  const guideLinks = (
    <div>
      <p className={navHeading}><TranslatedText>Getting Started</TranslatedText></p>
      <ul className="flex flex-col gap-0.5">{guides.map(renderItem)}</ul>
    </div>
  );

  return (
    <div onPointerLeave={enabled ? clearPreview : undefined}>
      {guideLinks}
      <div className="catalog-nav mt-6">
        <p className={navHeading}><TranslatedText>Components</TranslatedText></p>
        <ul className="flex flex-col gap-0.5" aria-label={t("Categories")}>
          {catalogItems.map(({ id, label, entries }) => {
            const Icon = id ? categoryIcons[id] : LayoutGrid;
            const active = inCatalog && category === id;
            const expanded = id !== null && openCategory === id;
            const panel = id && openCategory ? `${navId}-${id}` : undefined;
            return (
              <li key={id ?? "all"}>
                <Link
                  prefetch={false}
                  href={componentCategoryHref(id)}
                  aria-current={active ? "page" : undefined}
                  aria-expanded={panel ? expanded : undefined}
                  aria-controls={panel}
                  className={cn(navRow, active ? navCurrent : navIdle, expanded && "font-medium")}
                  onNavigate={(event) => {
                    if (inCatalog) {
                      event.preventDefault();
                      if (location.hash) {
                        // Clearing the anchor separately resets nuqs' pending category update.
                        const url = new URL(location.href);
                        url.hash = "";
                        if (id) url.searchParams.set("category", id);
                        else url.searchParams.delete("category");
                        history.pushState(null, "", url);
                        window.scrollTo({ top: 0, behavior: "instant" });
                      } else if (!active) void setCategory(id);
                      else window.scrollTo({ top: 0 });
                    }
                    clearPreview();
                    onNavigate?.();
                  }}
                >
                  <Icon aria-hidden size={16} strokeWidth={1.75} />
                  <TranslatedText>{label}</TranslatedText>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">{entries.length}</span>
                </Link>
                {panel && id && (!previewPath || expanded) && (
                  <DocsCategoryPanel id={panel} category={id} expanded={expanded} reducedMotion={shouldReduceMotion === true}>
                    {entries.map(({ href, name }) => renderItem({ href, label: name, visible: expanded }))}
                  </DocsCategoryPanel>
                )}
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

export function DocsSidebar({ previewPath }: { previewPath?: string }) {
  const { t } = useLanguage();
  const route = usePathname();
  const pathname = previewPath ?? route;
  const inCatalog = pathname === "/components";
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
    const current = el.querySelector<HTMLElement>('[aria-current="page"]');
    const revealCurrent = () => {
      if (!current) return;
      const row = current.getBoundingClientRect();
      const rail = el.getBoundingClientRect();
      if (row.top < rail.top || row.bottom > rail.bottom - 20) {
        el.scrollBy({ top: row.top - rail.top - rail.height / 3 });
      }
    };
    revealCurrent();
    const observer = new ResizeObserver(() => {
      update();
      revealCurrent();
    });
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [scrollEl, pathname]);

  return (
    <aside className="docs-rail hidden lg:flex [view-transition-name:docs-sidebar]" data-catalog={inCatalog || undefined}>
      <nav
        ref={setScrollEl}
        aria-label={t(inCatalog ? "Components" : "Docs")}
        className="demo-controls-scroll docs-sidebar-scroll flex-1 overflow-y-auto"
      >
        <DocsNavList previewPath={previewPath} showPreviews={!previewPath} />
      </nav>

    </aside>
  );
}
