"use client";

import { useEffect, type PointerEvent } from "react";
import { useLanguage } from "@/components/common/language-provider";
import { SITE_LOGO_SRC } from "@/components/common/site-logo";
import { Footer, FooterBase, FooterGroups, FooterLink } from "./footer";
import { QuestionList } from "./faq";
import { layouts, useFooterLayout, type FooterLayout } from "./use-footer-layout";
import controls from "./submission.module.css";
import styles from "./footer-preview.module.css";

function Wordmark() {
  return (
    <svg className={styles.word} aria-hidden="true" viewBox="235.900954 60 368 100" fill="currentColor">
      <use href={SITE_LOGO_SRC + "#custom-wordmark"} />
    </svg>
  );
}

function PixelEdge() {
  // Combine each colour into a single path, keeping the silhouette stable across renders.
  let band = "";
  let dust = "";
  for (let x = 0; x < 120; x++) {
    const height = Math.round(5 + 2.1 * Math.sin(x * .21) + 1.5 * Math.sin(x * .43) + Math.sin(x * 32.15));
    band += `M${12 * x} 0h12v${12 * height}h-12Z`;
    for (const [j, size] of [10, 6, 3].entries()) {
      if (Math.sin(x * 42.64 + j * 12) > .04 - j * .08) {
        dust += `M${12 * x + (12 - size) / 2} ${(height + j) * 12}h${size}v${size}h-${size}Z`;
      }
    }
  }
  return (
    <div className={styles.pixels} aria-hidden="true">
      <Wordmark />
      <svg viewBox="0 0 1440 156" className={styles.edge}>
        <path d={band} fill="currentColor" />
        <path d={dust} fill="var(--accent-ink)" />
      </svg>
    </div>
  );
}

function HeaderArtwork({ layout }: { layout: FooterLayout }) {
  const { t } = useLanguage();
  switch (layout) {
    case "03": return <PixelEdge />;
    case "04": return (
      <>
        <div className={styles.year} aria-hidden="true">
          <Wordmark /><span>©{String(new Date().getFullYear()).slice(-2)}</span>
        </div>
        <FooterLink href="#home-top" className={styles.return}>{t("Back to top")}</FooterLink>
      </>
    );
    case "05": return (
      <div className={styles.halo} aria-hidden="true">
        <svg viewBox="0 0 192 208" fill="currentColor"><use href={SITE_LOGO_SRC + "#existing-symbol"} /></svg>
      </div>
    );
    default: return null;
  }
}

function trackLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--drift", ((event.clientX - box.left) / box.width - .5) * 32 + "px");
}

function switchLayout(key: FooterLayout) {
  const url = new URL(window.location.href);
  url.searchParams.set("footer", key);
  url.hash = "home-footer";
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("footer-preview"));
}

export function HomeFooter() {
  const { locale, t } = useLanguage();
  const layout = useFooterLayout();
  useEffect(() => {
    if (!layout || !["#home-footer", "#footer-options"].includes(location.hash)) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("footer-options")?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [layout]);

  if (!layout) return <Footer variant="home" />;
  const landscape = layout === "05" || layout === "06";
  return (
    <>
      <div id="footer-options" role="group" aria-label={locale === "zh" ? "页脚方案" : "Footer options"}
        className={controls.options + " " + styles.controls}>
        {(Object.keys(layouts) as FooterLayout[]).map(key => (
          <button key={key} type="button" aria-controls="home-footer" aria-pressed={layout === key}
            aria-label={(key === "original" ? "" : key + " ") + layouts[key][locale === "zh" ? 0 : 1]}
            onClick={() => switchLayout(key)}>
            {key !== "original" && <span>{key}</span>}
            <b>{layouts[key][locale === "zh" ? 0 : 1]}</b>
          </button>
        ))}
      </div>
      {layout === "original" || layout === "07" ? <Footer variant="home" debossed={layout === "original"} /> : (
        <footer id="home-footer" data-variant="home" data-layout={layout} className={"site-footer " + styles.preview}
          onPointerMove={landscape ? trackLight : undefined}
          onPointerLeave={landscape ? e => e.currentTarget.style.removeProperty("--drift") : undefined}>
          <HeaderArtwork layout={layout} />
          {layout === "02" ? (
            <div className={styles.split}>
              <section aria-labelledby="faq-heading">
                <h2 id="faq-heading">{t("FAQ")}</h2>
                <QuestionList />
              </section>
              <div className={styles.splitLinks}><FooterGroups home /></div>
            </div>
          ) : <FooterGroups home />}
          {(layout === "01" || layout === "06") && <Wordmark />}
          <FooterBase home backToTop={layout !== "04"} />
        </footer>
      )}
    </>
  );
}
