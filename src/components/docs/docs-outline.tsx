"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/common/language-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const headings = [
  "[data-catalog-section]",
  ".typeset-docs > h2",
  "[data-component-document] > section > h2",
  "[data-component-document] > section > div > h2[id]",
].join(",");

export function DocsOutline() {
  const { locale, t } = useLanguage();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const main = document.querySelector(".docs-shell > main");
    if (!main) return;
    let nodes: HTMLElement[] = [];
    let scroller: Element = document.documentElement;
    const track = () => {
      if (nodes.length < 2) return;
      const offset = parseFloat(getComputedStyle(nodes[0]).scrollMarginTop) + 4;
      const bottom = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
      const current = bottom ? nodes.at(-1) : nodes.findLast(node => node.getBoundingClientRect().top <= offset);
      setActive((current ?? nodes[0]).id);
    };
    const update = () => {
      nodes = Array.from(main.querySelectorAll<HTMLElement>(headings)).filter(node => node.getClientRects().length);
      scroller = nodes[0]?.closest(".docs-canvas-content")?.parentElement ?? document.documentElement;
      setItems(nodes.map((node, i) => {
        if (!node.id) node.id = i === 0 && node.closest("[data-component-document]") ? "demo" : `section-${i + 1}`;
        return { id: node.id, label: node.innerText.trim() };
      }));
      track();
    };
    update();
    // A streamed article or a filtered catalog can replace sections without changing the route.
    const observer = new MutationObserver(records => {
      if (records.some(({ target }) => target === main || (target instanceof Element &&
        target.matches("#interaction, .catalog-section, .page-enter, [data-component-document], .typeset-docs, canvas[layoutsubtree]")))) update();
    });
    observer.observe(main, { childList: true, subtree: true });
    const onScroll = (event: Event) => {
      if (event.target === document || event.target === scroller) track();
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", track);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", track);
    };
  }, [pathname, locale]);

  if (items.length < 2) return null;
  return (
    <nav className="docs-outline" aria-label={t("On this page")}>
      <p>{t("On this page")}</p>
      {items.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={id === active ? "location" : undefined}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const heading = document.getElementById(id);
            if (!heading) return;
            event.preventDefault();
            // Let Next track a new catalog anchor even if Back is still committing.
            // Detail pages retain the history metadata for their return link.
            history.replaceState(pathname === "/components" ? null : history.state, "", `#${id}`);
            heading.querySelector<HTMLButtonElement>('button[aria-expanded="false"][aria-controls="prompt-body"]')?.click();
            heading.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
          }}
        >{label}</a>
      ))}
    </nav>
  );
}
