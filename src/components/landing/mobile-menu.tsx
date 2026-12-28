"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { T, useLanguage } from "@/components/common/language-provider";
import { SiteLogo } from "@/components/common/site-logo";
import { DocsMobileNav } from "@/components/docs/docs-mobile-nav";
import type { Group } from "./navbar";

function MenuIcon() {
  return <span className="menu-lines" aria-hidden><i /><i /><i /></span>;
}

export function MobileMenu({ groups, docs = false }: { groups: Group[]; docs?: boolean }) {
  const { t } = useLanguage();
  const id = useId();
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState("");

  useEffect(() => {
    if (!open) return;
    const dialog = panel.current!;
    const root = document.documentElement;
    const overflow = root.style.overflowY;
    root.style.overflowY = "hidden";
    const wide = window.matchMedia("(width >= 1024px)");
    const close = () => dialog.close();
    wide.addEventListener("change", close);
    return () => {
      wide.removeEventListener("change", close);
      root.style.overflowY = overflow;
    };
  }, [open]);

  function close() {
    panel.current?.close();
  }

  return (
    <div className="mobile-nav lg:hidden">
      <button type="button" aria-label={t(docs ? "Open docs navigation" : "Open menu")} aria-expanded={open} aria-controls={id}
        className="menu-toggle" onClick={() => {
          setExpanded("");
          panel.current?.showModal();
          setOpen(true);
        }}>
        <MenuIcon />
      </button>
      <dialog id={id} ref={panel} aria-label={t(docs ? "Docs navigation" : "Open menu")} className="mobile-panel"
        data-lenis-prevent onClose={() => setOpen(false)}>
        <header>
          <Link href="/" onClick={close}><SiteLogo /></Link>
          <button type="button" aria-label={t(docs ? "Close docs navigation" : "Close menu")} className="menu-toggle" onClick={close}>
            <MenuIcon />
          </button>
        </header>
        {docs ? open && <DocsMobileNav close={close} /> : <>
          <ul>
            {groups.map(({ label, href, items }, index) => (
              <li key={label} style={{ transitionDelay: open ? 154 + index * 57 + "ms" : "0s" }}>
                {items ? (
                  <>
                    <button type="button" aria-expanded={expanded === label} aria-controls={id + index}
                      onClick={() => setExpanded(expanded === label ? "" : label)}>
                      <T>{label}</T><ChevronDown size={20} aria-hidden />
                    </button>
                    <div id={id + index} inert={expanded !== label} className="mobile-submenu">
                      <ul>
                        {items.map(item => (
                          <li key={item.href}>
                            <Link href={item.href} prefetch={false} onClick={close}>
                              <T>{item.label}</T>{item.count !== undefined && <span>{item.count}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : href && <Link href={href} onClick={close}><T>{label}</T></Link>}
              </li>
            ))}
          </ul>
          <Link className="mobile-action" href="/components" onClick={close}><T>Browse components</T></Link>
        </>}
      </dialog>
    </div>
  );
}
