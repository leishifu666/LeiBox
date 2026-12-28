"use client";

import { gsap } from "gsap";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { T, useLanguage } from "@/components/common/language-provider";
import { CatalogContents } from "@/components/docs/component-catalog-view";
import { ComponentDocHeader, MotionDemoFrame, MotionDemoSection } from "@/components/docs/component-doc-chrome";
import { CopyMenuPreview } from "@/components/docs/copy-menu";
import { DemoControls } from "@/components/docs/demo-controls";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { COMPONENT_CATALOG_GROUPS } from "@/data/component-catalog";
import { INTERACTION_PREVIEWS } from "@/data/interaction-previews";
import { CountryMenu } from "@/lib/motion-core/country-menu/country-menu";
import type { TourExamples } from "./agent-demo";
import { AgentHandoff, TourShelf, type Agent, type HandoffStep } from "./agent-handoff";
import { Navbar } from "./navbar";

const firstGroup = COMPONENT_CATALOG_GROUPS.find(section => section.primary.length)!;
const sections = [{ ...firstGroup, entries: firstGroup.primary.slice(0, 6) }];
const categories = COMPONENT_CATALOG_GROUPS.filter(item => item.primary.length).map(item => item.label);
const topics = ["Demo", "Installation", "Code", "Usage", "Recreation prompt", "API reference"];
type Step = "catalog" | "filtered" | "closed" | "open" | "copied" | HandoffStep;
type TourProps = { playing: boolean; examples: TourExamples };

// A separate viewport keeps the real docs breakpoints, sticky header and fixed
// rails local. Only React's presentation tree is mounted, without a second app.
export default function CatalogTour({ playing, title, examples }: TourProps & { title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const { locale } = useLanguage();

  useLayoutEffect(() => {
    const viewport = frame.current!;
    const doc = viewport.contentDocument!;
    const host = viewport.parentElement!;
    const sync = () => {
      doc.documentElement.className = document.documentElement.className;
      doc.documentElement.lang = document.documentElement.lang;
      doc.documentElement.dataset.locale = document.documentElement.dataset.locale;
    };
    sync();
    const theme = new MutationObserver(sync);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "lang", "data-locale"] });
    const sheets = Array.from(document.querySelectorAll('link[rel="stylesheet"],style')).map(node => node.cloneNode(true));
    doc.head.append(...sheets);
    doc.documentElement.style.overflow = "hidden";
    doc.body.className = "antialiased";
    doc.body.inert = true;

    const resize = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (!width) return;
      // Match the site's column breaks despite the landscape gutters.
      const layout = window.innerWidth >= 1280 ? 1440
        : window.innerWidth >= 1024 ? window.innerWidth
        : window.innerWidth >= 640 ? Math.max(width, 768) : Math.max(width, 375);
      const scale = width / layout;
      viewport.style.width = layout + "px";
      viewport.style.height = Math.ceil(height / scale) + "px";
      viewport.style.transform = "scale(" + scale + ")";
    });
    resize.observe(host);
    const ready = requestAnimationFrame(() => setBody(doc.body));
    return () => {
      cancelAnimationFrame(ready);
      resize.disconnect();
      theme.disconnect();
      sheets.forEach(node => node.parentNode?.removeChild(node));
    };
  }, []);

  return (
    <>
      <iframe ref={frame} title={title} tabIndex={-1} />
      {body && createPortal(<Walkthrough key={locale + playing} playing={playing} examples={examples} />, body)}
    </>
  );
}

function Walkthrough({ playing, examples }: TourProps) {
  const [step, setStep] = useState<Step>("catalog");
  const [agent, setAgent] = useState<Agent>("codex");
  const root = useRef<HTMLDivElement>(null);
  const catalog = step === "catalog" || step === "filtered";
  const { locale, t } = useLanguage();
  const { slug, prompt, fileName } = examples[agent];
  const entry = INTERACTION_PREVIEWS.find(item => item.slug === slug)!;
  const vinyl = agent === "codex";
  const matches = step === "filtered" ? COMPONENT_CATALOG_GROUPS.map(group => ({
    ...group, entries: group.primary.filter(item => item.href === entry.href),
  })).filter(group => group.entries.length) : sections;

  useLayoutEffect(() => {
    if (!playing) return;
    const page = root.current!;
    const doc = page.ownerDocument;
    const view = doc.defaultView!;
    const desktop = view.frameElement!.closest<HTMLElement>(".g4-plate")!;
    const cursor = desktop.querySelector<HTMLElement>(".tour-pointer")!;
    const card = '[data-component-card="' + entry.href + '"]';
    const language = '[data-country-menu] [role="combobox"]';
    const choice = locale === "zh" ? '[data-lang="zh"]' : '[data-lang="ja"]';
    const copy = '.component-actions [aria-haspopup="menu"]';
    const resultChoice = locale === "zh" ? '[data-lang="ja"]' : '[data-lang="zh"]';
    let highlight: HTMLElement | null = null;
    const target = (selector: string) => selector === "dock"
      ? desktop.querySelector<HTMLElement>(`[data-app-icon="${page.dataset.tourAgent}"]`)
      : page.querySelector<HTMLElement>(selector);
    const point = (selector: string, axis: "x" | "y") => {
      const element = target(selector);
      if (!element) return 0;
      const rect = element.getBoundingClientRect();
      // Only the app viewport scales. The Dock and pointer share desktop coordinates.
      const bounds = desktop.getBoundingClientRect();
      const scale = bounds.width / view.innerWidth;
      const x = rect.left + rect.width * .5;
      const y = rect.top + rect.height * .5;
      return axis === "x"
        ? (selector === "dock" ? x - bounds.left : x * scale) - 12.5
        : (selector === "dock" ? y - bounds.top : y * scale) - 8.75;
    };
    const clear = () => highlight?.removeAttribute("data-highlighted");
    const navigate = (next: "catalog" | "filtered" | "closed") => {
      if (!doc.startViewTransition) return setStep(next);
      doc.startViewTransition(() => flushSync(() => setStep(next)));
    };
    const timeline = gsap.timeline({
      onComplete: () => setAgent(current => current === "codex" ? "claude" : "codex"),
    });
    function select(selector: string, after: () => void, pause: number) {
      timeline.to(cursor, {
        delay: pause, duration: .6, ease: "power2.inOut", onStart: clear,
        x: () => point(selector, "x"), y: () => point(selector, "y"),
        onComplete: () => {
          highlight = target(selector);
          highlight?.setAttribute("data-highlighted", "");
          if (highlight?.hasAttribute("data-lang")) highlight.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
          if (highlight?.hasAttribute("data-record-index")) highlight.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
        },
      });
      // Magnifying the last icon moves its center as the Dock widens.
      if (selector === "dock") timeline.to(cursor, {
        delay: .15, duration: .16, ease: "power2.out", x: () => point("dock", "x"), y: () => point("dock", "y"),
      });
      timeline.to(cursor, { scale: .84, delay: .16, duration: .1, ease: "power2.out" })
        .call(after).to(cursor, { scale: 1, duration: .18, ease: "power2.out" });
    }

    // These are real menu controls. Keyboard activation keeps focus outside the inert preview.
    const switchLanguage = (trigger: string, option: string) => {
      select(trigger, () => target(trigger)?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })), .68);
      select(option, () => target(option)?.click(), .42);
    };
    const pullRecord = (container: string) => {
      const spine = container + ' [data-record-index][aria-label^="Flower Boy"]';
      select(spine, () => target(spine)?.click(), .78);
    };
    timeline.set(cursor, { x: () => desktop.clientWidth * .76, y: () => desktop.clientHeight * .75 })
      .to(cursor, { opacity: 1, duration: .24, delay: .4 });
    if (vinyl) select(".catalog-filter input", () => setStep("filtered"), .65);
    select(card, () => navigate("closed"), .9);
    if (vinyl) pullRecord("[data-component-demo-panel]");
    else switchLanguage(language, choice);
    select(copy, () => setStep("open"), vinyl ? 2.65 : 1.15);
    select('[data-copy-item="prompt"]', () => setStep("copied"), .35);
    timeline.call(() => setStep("dock"), [], "+=0.65");
    select("dock", () => { clear(); setStep("compose"); }, .34);
    select("[data-tour-input]", () => setStep("paste"), .7);
    select("[data-tour-send]", () => setStep("working"), 1.65);
    timeline.call(() => setStep("ready"), [], "+=1.35");
    select("[data-tour-preview]", () => setStep("result"), .5);
    if (vinyl) pullRecord("[data-tour-result]");
    else switchLanguage('[data-tour-result] [role="combobox"]', "[data-tour-result] " + resultChoice);
    timeline.to(cursor, { x: () => desktop.clientWidth * .81, y: () => desktop.clientHeight * .76, duration: .55, ease: "power2.inOut" })
      .call(() => setStep("closing"), [], vinyl ? "+=3.5" : "+=2.3")
      .call(() => setStep("closed"), [], "+=0.36");
    select("[data-back-to-catalog]", () => navigate(vinyl ? "filtered" : "catalog"), .18);
    if (vinyl) select(".catalog-filter button", () => setStep("catalog"), .7);
    timeline.to(cursor, { opacity: 0, duration: .22, onComplete: clear });
    return () => {
      timeline.kill();
      clear();
      gsap.set(cursor, { clearProps: "opacity,transform" });
    };
  }, [entry.href, locale, playing, vinyl]);

  return (
    <div ref={root} className="docs-shell" data-catalog-tour={step} data-tour-agent={agent}>
      <Navbar docs previewPath="/components" />
      <DocsSidebar previewPath={catalog ? "/components" : entry.href} />
      <main>
        {catalog ? (
          <article key="catalog" className="component-catalog page-enter">
            <CatalogContents sections={matches} filter={step === "filtered" ? t(entry.name) : ""} />
          </article>
        ) : (
          <article key="detail" className="page-enter" data-component-document>
            <ComponentDocHeader slug={entry.slug} title={entry.name} description={entry.description}
              actions={<CopyMenuPreview step={step === "open" || step === "copied" ? step : "closed"} />} />
            <MotionDemoSection>
              <MotionDemoFrame width={entry.canvasWidth!} height={vinyl ? 440 : entry.canvasHeight!} responsive borderless>
                {vinyl ? <TourShelf /> : <div className="grid size-full place-items-center"><CountryMenu /></div>}
              </MotionDemoFrame>
              <DemoControls href={entry.href} reset={() => {}} languageMenu={!vinyl} instructions={vinyl ? "Select a spine to pull out a record." : undefined} />
            </MotionDemoSection>
          </article>
        )}
      </main>
      {step !== "filtered" && <nav className="docs-outline">
        <p><T>On this page</T></p>
        {(catalog ? categories : topics).map((label, index) => (
          <a key={label} aria-current={index === 0 ? "location" : undefined}><T>{label}</T></a>
        ))}
      </nav>}
      {!catalog && step !== "closed" && step !== "open" && step !== "copied" &&
        <AgentHandoff agent={agent} step={step} prompt={prompt} fileName={fileName} name={entry.name} />}
    </div>
  );
}
