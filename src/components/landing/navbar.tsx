"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { isHomeRoute } from "@/lib/home-route";
import { COMPONENT_CATALOG_GROUPS, type CatalogEntry } from "@/data/component-catalog";
import { optimizedImage } from "@/lib/optimized-image";
import { componentCategoryHref } from "@/data/component-categories";
import { DocsMobileNav } from "@/components/docs/docs-mobile-nav";
import Link from "next/link";

import { GitHubStars } from "@/components/common/github-stars";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { SearchButton, SearchDialog } from "@/components/common/site-search";
import { HomeLogoLink } from "@/components/common/home-logo-link";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LanguageToggle } from "@/components/common/language-toggle";
import { T, useLanguage } from "@/components/common/language-provider";
import { ContactButton } from "@/components/common/contact-button";
import { ContactPanel } from "@/components/common/contact-panel";

type Item = { label: string; href: string; count?: number; poster?: string };
type Group = { label: string; href?: string; items?: Item[] };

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

function Menu({ id, items, close }: { id: string; items: Item[]; close: () => void }) {
  const [poster, setPoster] = useState(items[0].poster);
  return (
    <div className="site-menu" id={id}>
      <div className="site-menu-content">
        <ul data-wide={poster ? true : undefined}>
          {items.map(item => (
            <li key={item.href}>
              <Link href={item.href} prefetch={false} onClick={close}
                onPointerEnter={() => setPoster(item.poster)} onFocus={() => setPoster(item.poster)}>
                <T>{item.label}</T>
                {item.count === undefined ? <ArrowUpRight size={15} aria-hidden /> : <span>{item.count}</span>}
              </Link>
            </li>
          ))}
        </ul>
        {poster && (
          <div className="site-menu-preview" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={poster} {...optimizedImage(poster, "272px")} alt="" />
          </div>
        )}
      </div>
    </div>
  );
}

function NavLinks() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLUListElement>(null);
  const id = useId();
  const home = isHomeRoute(pathname);
  const current = home ? "Home" : pathname === "/docs/mcp" ? "AI integration"
    : pathname === "/components" || pathname.startsWith("/docs/components/") || pathname.startsWith("/docs/animations/")
      ? "Components" : pathname.startsWith("/docs") ? "Docs" : "Resources";

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(null);
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      root.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
      close();
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", close);
    };
  }, [open]);

  return (
    <ul ref={root} className="site-links" onPointerLeave={event => {
      if (event.pointerType === "mouse" && !root.current?.querySelector(":focus-visible")) setOpen(null);
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null);
    }}>
      {groups.map(({ label, href, items }, i) => {
        const expanded = open === label;
        const panel = id + i;
        return (
          <li key={label} data-active={current === label || expanded || undefined}
            onPointerEnter={event => {
              if (event.pointerType === "mouse") setOpen(items ? label : null);
            }}
            onKeyDown={event => {
              if (event.key !== "ArrowDown" || !items) return;
              event.preventDefault();
              setOpen(label);
              requestAnimationFrame(() => document.getElementById(panel)?.querySelector("a")?.focus());
            }}>
            {href && (
              <Link href={home && href === "/" ? pathname : href} prefetch={false}
                aria-current={current === label ? "page" : undefined} onClick={() => setOpen(null)}>
                <T>{label}</T>
              </Link>
            )}
            {items && (
              <>
                <button type="button" aria-label={t(label)} aria-expanded={expanded} aria-controls={panel}
                  onClick={event => setOpen(expanded && (event.detail === 0 || !matchMedia("(hover: hover)").matches) ? null : label)}>
                  {!href && <T>{label}</T>}
                  <ChevronDown size={14} aria-hidden />
                </button>
                {expanded && <Menu id={panel} items={items} close={() => setOpen(null)} />}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Navbar({ docs = false }: { docs?: boolean }) {
  const pathname = usePathname();
  return (
    <>
      <header className="site-header" data-scroll-nav="visible">
        <nav aria-label="Main" className="landing-nav">
          <HomeLogoLink className="justify-self-start transition-opacity hover:opacity-70" />
          <NavLinks key={pathname} />
          <div className="landing-tools">
            <LanguageToggle />
            <ContactButton />
            <SearchButton />
            <ThemeToggle />
            <GitHubStars />
            {docs ? <DocsMobileNav /> : <MobileMenu />}
          </div>
        </nav>
      </header>
      <SearchDialog />
      <ContactPanel />
    </>
  );
}
