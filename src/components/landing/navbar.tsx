"use client";

import { useCallback, useEffect, useLayoutEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { isHomeRoute } from "@/lib/home-route";
import { COMPONENT_CATALOG_GROUPS, type CatalogEntry } from "@/data/component-catalog";
import { optimizedImage } from "@/lib/optimized-image";
import { componentCategoryHref } from "@/data/component-categories";
import Link from "next/link";

import { GitHubStars } from "@/components/common/github-stars";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { SearchButton, SearchDialog } from "@/components/common/site-search";
import { HomeLogoLink } from "@/components/common/home-logo-link";
import { SiteLogo } from "@/components/common/site-logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LanguageToggle } from "@/components/common/language-toggle";
import { T, useLanguage } from "@/components/common/language-provider";
import { ContactButton } from "@/components/common/contact-button";
import { ContactPanel } from "@/components/common/contact-panel";

type Item = { label: string; href: string; count?: number; poster?: string };
export type Group = { label: string; href?: string; items?: Item[] };

const highlights: Record<string, string> = {
  "liquid-glass": "liquid-glass-card",
  controls: "focus-switch", navigation: "blister-dropdown", galleries: "image-accordion",
  cards: "glass-folder", text: "selection-flower", feedback: "bot-avatars",
  editing: "retro-computer-cord", transitions: "distortion-waves",
  surfaces: "liquid-metal", backgrounds: "cosmic-panels",
};

function posterFor(entries: CatalogEntry[], slug: string) {
  const entry = entries.find(item => item.kind === "interaction" && item.slug === slug) ?? entries[0];
  return entry.kind === "interaction" ? entry.preview : entry.video;
}

const groups: Group[] = [
  { label: "Home", href: "/" },
  { label: "Docs", href: "/docs", items: [
    { label: "Introduction", href: "/docs" },
    { label: "Installation", href: "/docs/installation" },
    { label: "Rendering", href: "/docs/rendering" },
  ] },
  { label: "Components", href: "/components", items: [
    { label: "Browse all", href: "/components", poster: "/assets/components/brand-poster-cards.png" },
    ...COMPONENT_CATALOG_GROUPS.map(({ id, label, entries }) => ({
      label, href: componentCategoryHref(id), count: entries.length, poster: posterFor(entries, highlights[id]),
    })),
  ] },
  { label: "AI integration", href: "/docs/mcp" },
  { label: "Resources", items: [
    { label: "FAQ", href: "/#faq-heading" },
    { label: "Sources and permissions", href: "/copyright" },
    { label: "Privacy", href: "/privacy" },
  ] },
];

function MenuContent({ items, close }: { items: Item[]; close: () => void }) {
  const [picked, setPicked] = useState(0);
  const preview = Boolean(items[0].poster);
  return (
    <>
      <ul data-wide={preview || undefined}>
        {items.map((item, index) => (
          <li key={item.href}>
            <Link href={item.href} prefetch={false} onClick={close}
              data-picked={preview && picked === index || undefined}
              onPointerEnter={() => setPicked(index)} onFocus={() => setPicked(index)}>
              <T>{item.label}</T>
              {item.count !== undefined && <span>{item.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {preview && (
        <div className="site-menu-preview" aria-hidden>
          {items.map(({ href, poster }, index) => poster && (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={href} {...optimizedImage(poster, "262px")} loading="lazy"
              data-picked={picked === index || undefined} alt="" />
          ))}
        </div>
      )}
    </>
  );
}

function NavLinks({ pathname }: { pathname: string }) {
  const { t, locale } = useLanguage();
  const id = useId();
  const home = isHomeRoute(pathname);
  const current = home ? "Home" : pathname === "/docs/mcp" ? "AI integration"
    : pathname === "/components" || pathname.startsWith("/docs/components/") || pathname.startsWith("/docs/animations/")
      ? "Components" : pathname.startsWith("/docs") ? "Docs" : "Resources";
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // Keep the last pane painted until the shared shell has faded out.
  const [menu, setMenu] = useState({ index: -1, open: false });
  const { index, open } = menu;
  const cancel = useCallback(() => window.clearTimeout(timer.current), []);
  const close = useCallback(() => {
    cancel();
    setMenu(prev => prev.open ? { ...prev, open: false } : prev);
  }, [cancel]);
  function show(next: number) {
    cancel();
    setMenu({ index: next, open: true });
  }
  function trigger(i: number) {
    return root.current?.querySelector<HTMLButtonElement>(`[data-trigger="${i}"]`);
  }
  function focusItem(i: number, last = false) {
    const rows = document.getElementById(id + i)?.querySelectorAll("a");
    if (rows?.length) rows[last ? rows.length - 1 : 0].focus();
  }

  useLayoutEffect(() => {
    const box = popup.current;
    const target = trigger(index)?.parentElement;
    const pane = document.getElementById(id + index);
    if (!box || !target || !pane || !open) {
      box?.removeAttribute("data-ready");
      return;
    }
    const measure = () => {
      const rect = target.getBoundingClientRect();
      const parent = box.offsetParent;
      if (!parent) return;
      const width = pane.offsetWidth;
      const left = Math.max(32, Math.min(document.documentElement.clientWidth - 32 - width,
        rect.left + (rect.width - width) / 2));
      box.style.setProperty("--menu-x", left - parent.getBoundingClientRect().left + "px");
      box.style.setProperty("--menu-width", width + "px");
      box.style.setProperty("--menu-height", pane.offsetHeight + "px");
    };
    measure();
    // First open goes straight to its anchor. Only subsequent switches travel.
    if (!box.hasAttribute("data-ready")) {
      void box.offsetWidth;
      box.setAttribute("data-ready", "");
    }
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    observer.observe(target);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [id, index, open, locale]);

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const button = root.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]');
      if (root.current?.contains(document.activeElement)) button?.focus({ preventScroll: true });
      close();
    };
    const mobile = matchMedia("(width < 1024px)");
    mobile.addEventListener("change", close);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      cancel();
      mobile.removeEventListener("change", close);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [cancel, close]);

  return (
    <div ref={root} className="site-navigation"
      onPointerEnter={cancel}
      onPointerLeave={event => {
        if (event.pointerType !== "mouse") return;
        cancel();
        if (open && !popup.current?.querySelector(":focus-visible")) timer.current = window.setTimeout(close, 250);
      }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={event => {
        if (event.key === "Escape") return;
        const target = event.target as HTMLElement;
        const row = target.closest<HTMLElement>("[data-index]");
        if (!row) return;
        const i = Number(row.dataset.index);
        const inside = popup.current?.contains(target);
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const dir = event.key === "ArrowRight" ? 1 : -1;
          let next = i;
          do next = (next + dir + groups.length) % groups.length; while (!groups[next].items);
          trigger(next)?.focus();
          show(next);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          if (!groups[i].items) return;
          event.preventDefault();
          const down = event.key === "ArrowDown";
          if (!inside) {
            show(i);
            requestAnimationFrame(() => focusItem(i, !down));
          } else {
            const rows = Array.from(row.querySelectorAll("a"));
            const pos = rows.findIndex(a => a === target);
            rows[(pos + (down ? 1 : -1) + rows.length) % rows.length]?.focus();
          }
        } else if (event.key === "Tab" && open) {
          if (target === trigger(index) && !event.shiftKey) {
            event.preventDefault();
            focusItem(index);
          } else if (inside) {
            const rows = row.querySelectorAll("a");
            if (target !== rows[event.shiftKey ? 0 : rows.length - 1]) return;
            const next = trigger(index)?.parentElement?.nextElementSibling;
            const dest = event.shiftKey ? trigger(index) : next?.querySelector<HTMLElement>("a,button");
            if (dest) { event.preventDefault(); dest.focus(); }
            close();
          } else close();
        }
      }}>
      <ul className="site-links">
        {groups.map(({ label, href, items }, i) => {
          const expanded = open && index === i;
          return (
            <li key={label} data-index={i} data-active={current === label || expanded || undefined}
              onPointerEnter={event => {
                if (event.pointerType !== "mouse") return;
                cancel();
                if (!items) close();
                else if (open) show(i);
                else timer.current = window.setTimeout(() => show(i), 105);
              }}
              onPointerLeave={() => { if (!open) cancel(); }}>
              {href && (
                <Link href={home && href === "/" ? pathname : href} prefetch={false}
                  aria-current={current === label ? "page" : undefined} onClick={close}>
                  <T>{label}</T>
                </Link>
              )}
              {items && (
                <button type="button" data-trigger={i} aria-label={t(label)} aria-expanded={expanded}
                  aria-controls={id + i} onClick={() => expanded ? close() : show(i)}>
                  {!href && <T>{label}</T>}
                  <ChevronDown size={14} aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div ref={popup} className="site-menu" data-open={open} inert={!open}>
        <div className="site-menu-content">
          {groups.map(({ label, items }, i) => items && (
            <div key={label} id={id + i} className="site-menu-pane" data-lenis-prevent data-index={i}
              data-side={index === i ? "active" : i < index ? "before" : "after"}
              inert={i !== index} aria-label={t(label)} role="group">
              <MenuContent items={items} close={close} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Navbar({ docs = false, previewPath }: { docs?: boolean; previewPath?: string }) {
  const route = usePathname();
  const pathname = previewPath ?? route;
  return (
    <>
      <header className="site-header" data-scroll-nav="visible">
        <nav aria-label="Main" className="landing-nav">
          {previewPath ? <SiteLogo className="justify-self-start" /> :
            <HomeLogoLink className="justify-self-start transition-opacity hover:opacity-70" />}
          <NavLinks key={pathname} pathname={pathname} />
          <div className="landing-tools">
            <LanguageToggle />
            <ContactButton />
            <SearchButton />
            <ThemeToggle />
            <GitHubStars />
            <MobileMenu key={pathname} groups={groups} docs={docs} />
          </div>
        </nav>
      </header>
      {!previewPath && <><SearchDialog /><ContactPanel /></>}
    </>
  );
}
