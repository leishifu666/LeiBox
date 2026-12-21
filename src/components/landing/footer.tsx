"use client";

import { T, useLanguage } from "@/components/common/language-provider";
import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { SiteLogo } from "@/components/common/site-logo";
import { LearningNotice } from "@/components/common/learning-notice";
import { PROJECT_REPO } from "@/lib/github";

const columns = [
  {
    title: "Navigate",
    links: [
      { href: "/docs", label: "Docs" },
      { href: "/components", label: "Components" },
      { href: "/docs/installation", label: "Installation" },
    ],
  },
];

const groups = [
  { title: "Components", links: [
    { href: "/components", label: "Browse all" },
    { href: "#showcase-title", label: "See the details in motion." },
    { href: "#notes-heading", label: "Interaction notes" },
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

export function Footer({
  variant = "landing",
}: {
  variant?: "landing" | "docs" | "home";
}) {
  const { t } = useLanguage();
  if (variant === "home") {
    return (
      <footer className="home-footer flow-width">
        <div className="footer-groups">
          <div className="footer-brand">
            <a href="#home-top" aria-label={t("LeiBox home")}><SiteLogo className="h-8" /></a>
            <div>
              <a href={`https://github.com/${PROJECT_REPO}`} target="_blank" rel="noreferrer">
                GitHub <ArrowUpRight size={14} aria-hidden />
              </a>
              <a href="https://github.com/leishifu666" target="_blank" rel="noreferrer">
                <T>Lei Shifu</T> <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={t(title)}>
              <h3>{t(title)}</h3>
              {links.map(({ href, label }) => (
                <Link key={href} href={href} prefetch={false}>{t(label)}</Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="footer-base">
          <LearningNotice />
          <p>© {new Date().getFullYear()} LeiBox</p>
          <a href="#home-top" className="footer-top" aria-label={t("Back to top")}>
            <ArrowUp size={17} aria-hidden />
          </a>
        </div>
      </footer>
    );
  }
  const linkClass = "text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground";
  return (
    <footer className="mt-auto">
      <div
        className={
          variant === "docs"
            ? "w-full"
            : "mx-auto w-full max-w-6xl px-5 sm:px-8"
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-12 pt-14 pb-16 sm:gap-20">
          <div className="flex flex-col items-start">
            <Link
              href="/"
              aria-label={t("LeiBox home")}
              className="transition-opacity duration-150 hover:opacity-70"
            >
              <SiteLogo />
            </Link>
            <p className="mt-5 text-sm leading-6 text-muted-foreground max-w-56"><T>
              A personal box of UI ideas, interaction details, and components
              worth keeping. Curated by Lei Shifu.
            </T></p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={t(column.title)}>
              <h3 className="text-sm font-medium text-foreground">
                <T>{column.title}</T>
              </h3>
              <ul className="mt-4 flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className={linkClass}
                      >
                        <T>{link.label}</T>
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className={linkClass}
                      >
                        <T>{link.label}</T>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <LearningNotice className="border-t border-border/40 py-5" />
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border/40 py-6">
          <p className="text-[13px] text-muted-foreground">
            © {new Date().getFullYear()}<T> LeiBox. Curated by</T>{" "}
            <a
              href="https://github.com/leishifu666"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline underline-offset-4 decoration-border transition-colors duration-150 hover:decoration-foreground"
            ><T>Lei Shifu</T></a>
          </p>
          <Link
            href="/privacy"
            className="text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
          ><T>
            Privacy
          </T></Link>
        </div>
      </div>
    </footer>
  );
}
