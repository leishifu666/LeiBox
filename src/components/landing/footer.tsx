"use client";

import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { cubicBezier } from "motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ComponentProps } from "react";
import { T, useLanguage } from "@/components/common/language-provider";
import { setContactOpen } from "@/components/common/contact-button";
import { SITE_LOGO_SRC, SiteLogo } from "@/components/common/site-logo";
import { LearningNotice } from "@/components/common/learning-notice";
import { PROJECT_REPO } from "@/lib/github";
import { DottedWordmark } from "./dotted-wordmark";

gsap.registerPlugin(ScrollToPlugin);
const footerEase = cubicBezier(0.4, 0.14, 0.3, 1);

type FooterLinkProps = Pick<ComponentProps<"a">, "children" | "className" | "aria-label"> & { href: string };

export function FooterLink(props: FooterLinkProps) {
  return props.href.startsWith("#") ? <FooterAnchor {...props} /> : <Link {...props} prefetch={false} />;
}

function FooterAnchor({ href, ...props }: FooterLinkProps) {
  const link = useRef<HTMLAnchorElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  useEffect(() => () => { tween.current?.kill(); }, [href]);

  function scrollToAnchor() {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    // The canvas demos scroll their own viewport while the document stays fixed.
    const viewport = link.current?.closest(".docs-canvas-content")?.parentElement ?? window;
    const toTop = href === "#page-top" || href === "#home-top";
    const top = toTop ? 0 :
      window.scrollY + target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop);
    tween.current?.kill();
    if (!toTop) target.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      viewport.scrollTo({ top, behavior: "instant" });
      return;
    }
    // A wheel gesture at a canvas boundary may not change scrollTop at all.
    const input = new AbortController();
    const stop = () => tween.current?.kill();
    const cleanup = () => {
      input.abort();
      tween.current = null;
    };
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown", "popstate"]) {
      window.addEventListener(type, stop, { capture: true, passive: true, signal: input.signal });
    }
    tween.current = gsap.to(viewport, {
      scrollTo: { y: top },
      duration: 0.56,
      ease: footerEase,
      overwrite: "auto",
      onComplete: cleanup,
      onInterrupt: cleanup,
    });
  }

  // Next owns history, but a repeated fragment still needs a fresh scroll.
  return <Link {...props} ref={link} href={href} prefetch={false} scroll={false} onNavigate={scrollToAnchor} />;
}

const groups = [
  { title: "Components", links: [
    { href: "/components", label: "Browse all" },
    { href: "#showcase-title", label: "Featured motion" },
  ] },
  { title: "Docs", links: [
    { href: "/docs", label: "Introduction" },
    { href: "/docs/installation", label: "Installation" },
    { href: "/docs/rendering", label: "Rendering" },
  ] },
  { title: "AI integration", links: [
    { href: "/docs/mcp", label: "Introduction" },
    { href: "/docs/mcp#install-skill", label: "LeiBox Skill" },
  ] },
  { title: "Resources", links: [
    { href: "#faq-heading", label: "FAQ" },
    { href: "#contact", label: "Submit a component" },
    { href: "/privacy", label: "Privacy" },
  ] },
];

function DebossedWordmark() {
  // Frame the lettering in the original logo coordinates, trimming one unit at the baseline.
  return (
    <div className="footer-wordmark" aria-hidden="true">
      <svg viewBox="235.900954 60 368 99" fill="currentColor" focusable="false">
        <defs>
          <filter id="footer-deboss" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation=".34" result="soft" />
            <feOffset in="soft" dy=".54" result="topEdge" />
            <feComposite in="SourceAlpha" in2="topEdge" operator="out" result="upper" />
            <feFlood floodColor="black" floodOpacity="var(--edge)" />
            <feComposite in2="upper" operator="in" result="shadow" />
            <feOffset in="soft" dy="-.42" result="bottomEdge" />
            <feComposite in="SourceAlpha" in2="bottomEdge" operator="out" result="lower" />
            <feFlood floodColor="white" floodOpacity="var(--light)" />
            <feComposite in2="lower" operator="in" result="shine" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.25" />
            <feOffset dy="1.5" result="cast" />
            <feComposite in="SourceAlpha" in2="cast" operator="out" result="recess" />
            <feFlood floodColor="black" floodOpacity="var(--depth)" />
            <feComposite in2="recess" operator="in" result="falloff" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="falloff" />
              <feMergeNode in="shadow" />
              <feMergeNode in="shine" />
            </feMerge>
          </filter>
        </defs>
        <use href={`${SITE_LOGO_SRC}#custom-wordmark`} filter="url(#footer-deboss)" />
      </svg>
    </div>
  );
}

export function FooterGroups({ home }: { home: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="footer-groups">
      <div className="footer-brand">
        <FooterLink href={home ? "#home-top" : "/"} aria-label={t("LeiBox home")}><SiteLogo className="h-8" /></FooterLink>
        <div className="footer-project">
          <a href={`https://github.com/${PROJECT_REPO}`} aria-label={t("LeiBox on GitHub")} target="_blank" rel="noreferrer">GitHub</a>
        </div>
        <div className="footer-identity">
          <Image src="/landing/lei-shifu.webp" width={40} height={40} alt="" unoptimized />
          <strong><T>Lei Shifu</T></strong>
          <p><T>LeiBox maintainer</T> <span><T>AI visual designer</T></span></p>
        </div>
      </div>
      {groups.map(({ title, links }) => (
        <nav key={title} aria-label={t(title)}>
          <h3>{t(title)}</h3>
          {links.map(({ href, label }) => href === "#contact" ? (
            <button key={href} id={home ? undefined : "contact"} type="button" aria-haspopup="dialog"
              data-contact-topic="submission" onClick={event => setContactOpen(true, event.currentTarget)}>
              {t(label)}
            </button>
          ) : (
            <FooterLink key={href} href={!home && href.startsWith("#") ? "/" + href : href}>
              {t(label)}
            </FooterLink>
          ))}
        </nav>
      ))}
      <nav aria-label={t("Follow Lei Shifu")} className="footer-profiles">
        <h3>{t("Follow Lei Shifu")}</h3>
        {profiles.map(({ icon, format, label, href }) => (
          <a key={icon} href={href} target="_blank" rel="noopener noreferrer" data-platform={icon}>
            <Image src={`/landing/social/${icon}.${format}`} alt="" width={20} height={20} unoptimized />
            {t(label)}
          </a>
        ))}
      </nav>
    </div>
  );
}

// Local copies of the platforms' touch icons, Bilibili's favicon and the three sites' header marks.
const profiles = [
  { icon: "xhs", format: "png", label: "Xiaohongshu", href: "https://www.xiaohongshu.com/user/profile/6099461d000000000100a198" },
  { icon: "douyin", format: "png", label: "Douyin", href: "https://www.douyin.com/user/MS4wLjABAAAA52vL_DY6wZ88oy716GEdXpbu8vOxeaBaNoVaDokNC3E" },
  { icon: "bilibili", format: "png", label: "Bilibili", href: "https://space.bilibili.com/3537117812623519" },
  { icon: "liblib", format: "svg", label: "LiblibAI", href: "https://www.liblib.art/userpage/bf12e75e802440c6adb32c6adefd3e5c/publish/model" },
  { icon: "x", format: "svg", label: "Twitter", href: "https://x.com/LeiShifu79071" },
  { icon: "github", format: "svg", label: "GitHub", href: "https://github.com/leishifu666" },
];

export function FooterBase({ home, backToTop = true }: { home: boolean; backToTop?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="footer-base">
      <LearningNotice />
      <p>© {new Date().getFullYear()} LeiBox</p>
      {backToTop && <FooterLink href={home ? "#home-top" : "#page-top"} className="footer-top">{t("Back to top")}</FooterLink>}
    </div>
  );
}

export function Footer({ variant = "landing", debossed = false }: {
  variant?: "landing" | "docs" | "home";
  debossed?: boolean;
}) {
  const home = variant === "home";
  return (
    <footer className="site-footer" data-variant={variant} id={home ? "home-footer" : undefined}>
      <FooterGroups home={home} />
      <FooterBase home={home} />
      {home && (debossed ? <DebossedWordmark /> : <DottedWordmark />)}
    </footer>
  );
}
