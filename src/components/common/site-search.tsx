"use client";

import { useLanguage } from "@/components/common/language-provider";
import { translateText } from "@/lib/i18n/translate";
import { optimizedImage } from "@/lib/optimized-image";
import { GrowingPanel } from "@/components/common/growing-panel";
import { useCatalogMotion } from "@/components/docs/use-catalog-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { BookOpen, Box, CodeXml, CornerDownLeft, Layers, LayoutGrid, List, Search, Terminal, X, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

import styles from "./site-search.module.css";
import { COMPONENT_CATALOG, COMPONENT_CATALOG_GROUPS } from "@/data/component-catalog";
import { COMPONENT_CATEGORY_LABELS, componentCategories, componentCategoryHref } from "@/data/component-categories";
let searchOpen = false;
let searchTrigger: HTMLElement | null = null;
const listeners = new Set<() => void>();

function setSearchOpen(next: boolean, trigger?: HTMLElement) {
  if (next) searchTrigger = trigger ?? null;
  searchOpen = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
interface SearchEntry {
  href: string;
  label: string;
  section: string;
  hint?: string;
  icon: LucideIcon;
  category?: string;
  preview?: string;
  description?: string;
  compact?: string;
}

// Keep the search caption short where the full instructions would obscure the difference.
const SEARCH_CAPTIONS: Record<string, [string, string]> = {
  "country-menu": ["A landmark rises when you switch languages.", "A landmark rises from the divider."],
  "nav-morphing-menu": ["Click the two dots to open both columns.", "Two dots open two columns."],
  "nav-bottom-bar": ["The floating button expands upward from the bottom.", "The bottom button expands upward."],
  "metaball-menu": ["Pull the joined circles apart to reveal the menu.", "Drag the dots to reveal the menu."],
  "genie-menu": ["The panel expands from the button’s position.", "The panel opens from the button."],
};

// Extra search terms belong to the catalog result for that URL.
const COMPONENT_HINTS: Record<string, string> = {
  "/docs/components/ascii-object": "ascii 3d model glb gltf svg image studio three.js characters glyph shape terminal",
  "/docs/components/asciify": "ascii text characters filter cursor lens terminal glyph matrix",
  "/docs/components/frost": "ice frozen frost melt refraction winter freeze snow blur glass pane",
  "/docs/components/glass": "lens refraction magnify zoom",
  "/docs/components/glass-object": "liquid glass 3d model svg png refraction dispersion transmission three.js",
  "/docs/components/glyph-rain": "matrix rain code falling glyphs katakana light glow digital",
  "/docs/components/particle-object": "particles 3d model svg png image push physics point cloud three.js",
  "/docs/components/particle-scroll": "sand dissolve scroll",
  "/docs/components/liquid-object": "liquid fluid water ripple warp distort chromatic aberration rainbow fringe swirl eddy melt 3d model glb svg png image logo cursor three.js",
};

const QUICK_LINKS: SearchEntry[] = [
  { href: "/components", label: "See all components", section: "Components", icon: LayoutGrid, hint: "browse all 浏览全部" },
  { href: "/docs", label: "Introduction", section: "Getting Started", icon: BookOpen },
  { href: "/docs/installation", label: "Installation", section: "Getting Started", icon: Box },
  { href: "/docs/rendering", label: "Rendering", section: "Getting Started", icon: CodeXml, hint: "webgl webgpu vgpu wgsl renderer" },
  { href: "/docs/mcp", label: "AI integration", section: "Getting Started", icon: Terminal, hint: "mcp cli skill ai 接入 技能 命令行" },
];

const ENTRIES: SearchEntry[] = [
  ...QUICK_LINKS,
  ...COMPONENT_CATALOG.map((component) => {
    const { primary, secondary } = componentCategories(component.href);
    const caption = component.kind === "interaction" ? SEARCH_CAPTIONS[component.slug] : undefined;
    const purposes = [primary, secondary].flatMap((id) => {
      const label = id ? COMPONENT_CATEGORY_LABELS.get(id) : undefined;
      return label && id !== "other" ? [label, translateText(label, "zh")] : [];
    });
    return {
      href: component.href,
      label: component.name,
      section: "Components",
      preview: component.kind === "interaction" ? component.preview : component.video,
      description: caption?.[0] ?? component.description,
      compact: caption?.[1],
      hint: [
        component.kind === "interaction" ? component.keywords : component.description,
        translateText(component.description, "zh"),
        COMPONENT_HINTS[component.href],
        ...purposes,
      ].join(" "),
      icon: Box,
      category: COMPONENT_CATEGORY_LABELS.get(primary),
    };
  }),
  ...COMPONENT_CATALOG_GROUPS.map(({ id, label }) => ({
    href: componentCategoryHref(id),
    label,
    section: "Components",
    icon: Layers,
  })),
];

function searchEntries(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  const includes = (text: string) => words.every(word => text.includes(word));
  const bilingual = (label: string) => `${label} ${translateText(label, "zh")}`.toLowerCase();
  // Prefer matching titles in the relevant category, then keep catalog order within a tier.
  return ENTRIES.flatMap(entry => {
    const name = bilingual(entry.label);
    if (!includes(`${name} ${bilingual(entry.section)} ${entry.hint ?? ""}`.toLowerCase())) return [];
    const rank = !includes(name) ? 0 : entry.category && includes(bilingual(entry.category)) ? 2 : 1;
    return [{ entry, rank }];
  }).sort((a, b) => b.rank - a.rank).map(match => match.entry);
}

export function SearchButton() {
  const { t } = useLanguage();
  const label = t("Search");
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      data-search-trigger="header"
      onClick={(event) => setSearchOpen(true, event.currentTarget)}
      className="site-tool"
    >
      <Search aria-hidden className="size-4 shrink-0" />
    </button>
  );
}

export function SearchDialog() {
  const { t } = useLanguage();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<(toggle?: boolean) => void>(() => setSearchOpen(false));
  const open = useSyncExternalStore(subscribe, () => searchOpen, () => false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (searchOpen) closeRef.current(true);
        else if (!document.querySelector("dialog[open]")) setSearchOpen(true);
      } else if (event.key === "/" && !searchOpen) {
        const target = event.target as HTMLElement | null;
        if (document.querySelector("dialog[open]") || target?.matches("input, textarea, select") || target?.isContentEditable) return;
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = (href: string) => {
    setSearchOpen(false);
    router.push(href);
  };

  return (
    <GrowingPanel
      open={open}
      onOpenChange={setSearchOpen}
      trigger={searchTrigger}
      triggerSelector="[data-search-trigger]"
      closeRef={closeRef}
      focusRef={inputRef}
      kind="search"
      label={t("Search")}
    >
      {open ? <SearchPanel go={go} close={() => closeRef.current()} inputRef={inputRef} /> : null}
    </GrowingPanel>
  );
}

function SearchPanel({ go, close, inputRef }: {
  go: (href: string) => void;
  close: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const { t } = useLanguage();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [grid, setGrid] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const navigatingGrid = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = useState<{ query: string; index: number; scroll: number } | null>(null);
  const pendingScroll = useRef<number | "nearest" | null>(null);
  const reduced = useReducedMotion();
  const searching = query.trim().length > 0;
  const results = useMemo(() => searching ? searchEntries(query) : QUICK_LINKS, [query, searching]);
  const active = results[activeIndex];
  const showGrid = grid && searching;
  const caption = !searching ? "Quick links" : results[0]?.preview ? "Components" : "Search results";

  useLayoutEffect(() => {
    const scroll = pendingScroll.current;
    if (scroll === null) return;
    pendingScroll.current = null;
    const list = listRef.current!;
    if (scroll !== "nearest") {
      list.scrollTop = scroll;
      return;
    }
    const selected = listboxRef.current!.querySelector('[aria-selected="true"]');
    if (!selected) return;
    const row = selected.getBoundingClientRect();
    const frame = list.getBoundingClientRect();
    if (row.bottom > frame.bottom - 8) list.scrollTop += row.bottom - frame.bottom + 8;
    else if (row.top < frame.top + 8) list.scrollTop += row.top - frame.top - 8;
  }, [results, activeIndex, showGrid]);

  // Measure destinations after the selected row has been scrolled into view.
  const { capture } = useCatalogMotion(!showGrid, query, null, listRef);

  const lastResults = useRef(results);
  useLayoutEffect(() => {
    const changed = lastResults.current.length !== results.length ||
      results.some((entry, i) => entry !== lastResults.current[i]);
    lastResults.current = results;
    if (!changed || reduced) return;
    const content = results.length ? listboxRef.current! : listRef.current!.querySelector<HTMLElement>('[data-search-empty]')!;
    const transition = content.animate([{ opacity: .46 }, { opacity: 1 }], { duration: 130, easing: "ease-out" });
    return () => transition.cancel();
  }, [results, reduced]);

  function updateQuery(value: string) {
    navigatingGrid.current = false;
    if (!value.trim()) setPrevious(null);
    else if (searching && results.length) {
      setPrevious({ query, index: activeIndex, scroll: listRef.current!.scrollTop });
    }
    pendingScroll.current = 0;
    setQuery(value);
    setActiveIndex(0);
  }

  function clear() {
    updateQuery("");
    inputRef.current?.focus({ preventScroll: true });
  }

  function switchView(next: boolean) {
    navigatingGrid.current = false;
    if (grid !== next) {
      capture();
      pendingScroll.current = "nearest";
      setGrid(next);
    }
    inputRef.current?.focus({ preventScroll: true });
  }

  function restore() {
    if (!previous) return;
    navigatingGrid.current = false;
    pendingScroll.current = previous.scroll;
    setQuery(previous.query);
    setActiveIndex(previous.index);
    inputRef.current?.focus({ preventScroll: true });
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !results.length) return;
    if (event.key === "Enter") {
      event.preventDefault();
      go(results[activeIndex].href);
      return;
    }
    const vertical = event.key === "ArrowDown" || event.key === "ArrowUp";
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    if (showGrid) {
      if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || event.key === "Home" || event.key === "End") {
        navigatingGrid.current = false;
        return;
      }
      if (event.key === "ArrowDown") navigatingGrid.current = true;
      if (!navigatingGrid.current) return;
    }
    if (!vertical && !(showGrid && horizontal)) return;
    event.preventDefault();
    const step = showGrid && vertical
      ? getComputedStyle(listboxRef.current!).gridTemplateColumns.split(" ").length : 1;
    const next = activeIndex + (event.key === "ArrowUp" || event.key === "ArrowLeft" ? -step : step);
    if (next < 0 && event.key === "ArrowUp") navigatingGrid.current = false;
    if (next < 0 || next >= results.length) return;
    pendingScroll.current = "nearest";
    setActiveIndex(next);
  }

  return (
    <>
      <div className={styles.header}>
        <Search aria-hidden size={18} />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={results.length ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          value={query}
          onChange={event => updateQuery(event.target.value)}
          onPointerDown={() => { navigatingGrid.current = false; }}
          onKeyDown={onInputKeyDown}
          placeholder={t("Search components and docs")}
          aria-label={t("Search components and docs")}
        />
        {query && <button type="button" className={styles.clear} aria-label={t("Clear search")} onClick={clear}>
          <X aria-hidden size={16} strokeWidth={1.75} />
        </button>}
        <button type="button" className={styles.close} onClick={close}>{t("Cancel")}</button>
      </div>
      {active && <div className={styles.caption}>
        <p role="status">{t(caption)}{searching && <span className="sr-only"> · {results.length}</span>}</p>
        {searching && <div role="group" aria-label={t("Layout")}>
          <button type="button" aria-label={t("Grid view")} aria-pressed={grid} onClick={() => switchView(true)}>
            <LayoutGrid size={16} aria-hidden />
          </button>
          <button type="button" aria-label={t("List view")} aria-pressed={!grid} onClick={() => switchView(false)}>
            <List size={16} aria-hidden />
          </button>
        </div>}
      </div>}
      <div ref={listRef} className={styles.results} data-searching={searching}>
        {!active && <div data-search-empty>
          <p role="status">{t("No results")}</p>
          <div className={styles.recovery}>
            {previous && <button type="button" onClick={restore}>
              {t("Restore “{query}”").replace("{query}", () => previous.query)}
            </button>}
            <button type="button" onClick={clear}>{t("Search again")}</button>
          </div>
        </div>}
        <div ref={listboxRef} id={listId} role="listbox" className={showGrid ? styles.grid : undefined} aria-label={t("Search results")}>
          {results.map(({ href, label, preview, description, compact, section, icon: Icon }, index) => (
            <button
              key={href}
              id={`${listId}-${index}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={index === activeIndex}
              onMouseDown={event => event.preventDefault()}
              onClick={() => go(href)}
              onPointerMove={event => { if (event.pointerType === "mouse") setActiveIndex(index); }}
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img {...optimizedImage(preview, showGrid ? "156px" : "54px")} alt="" loading="lazy" decoding="async" />
              ) : <span className={styles.icon}><Icon aria-hidden size={17} strokeWidth={1.75} /></span>}
              <span className={styles.copy}>
                <span>{t(label)}</span>
                {searching && !showGrid && <small>
                  {compact && description ? (
                    <>
                      <span className={styles.long}>{t(description)}</span>
                      <span className={styles.short}>{t(compact)}</span>
                    </>
                  ) : t(description ?? section)}
                </small>}
              </span>
              {index === activeIndex && !showGrid && <CornerDownLeft aria-hidden size={16} strokeWidth={1.75} />}
            </button>
          ))}
        </div>
      </div>
      {active && <footer className={styles.footer}>
        <kbd>↑</kbd><kbd>↓</kbd><span>{t("Select")}</span>
        <kbd>↵</kbd><span>{t("Open")}</span>
        <span>{t(searching ? active.category ?? active.section : "Search components and docs")}</span>
      </footer>}
    </>
  );
}
