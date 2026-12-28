"use client";

import { useLayoutEffect, useRef } from "react";
import { T } from "@/components/common/language-provider";
import Link from "next/link";

import { MorphMark } from "./morph-mark";
import { HeroText } from "@/components/landing/hero-text";
import { SoftArrow } from "@/components/landing/soft-arrow";
import styles from "./hero-english.module.css";

// A reload gets a fresh intro. Only navigation within this document skips it.
let visitedHome = false;

export function Hero() {
  const copy = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const home = copy.current?.closest("main");
    if (!home || home.hasAttribute("data-home-returning")) return;
    home.dataset.homeReturning = String(visitedHome);
    visitedHome = true;
  }, []);
  return (
    <>
      <div ref={copy} data-hero-copy className={`mx-auto flex w-full max-w-2xl flex-col items-start text-left sm:items-center sm:px-2.5 sm:text-center ${styles.copy}`}>
        <MorphMark />
        <h1
          data-hero-title
          style={{ "--enter-index": 0 } as React.CSSProperties}
          className="hero-enter -ml-[0.038em] text-[clamp(2.25rem,5.5vw,3.75rem)] leading-[1.04] font-medium tracking-tighter text-balance sm:ml-0"
        ><HeroText text="A box of playful components for your pages." /></h1>

        <p
          data-hero-description
          style={{ "--enter-index": 1 } as React.CSSProperties}
          className="hero-enter mt-5 w-full max-w-md text-base leading-7 text-pretty text-muted-foreground sm:whitespace-pre-line"
        ><HeroText text={"Preview web components and animations for free.\nOpen a demo to see the usage and source code."} /></p>

        <div
          data-hero-actions
          style={{ "--enter-index": 2 } as React.CSSProperties}
          className="hero-enter mt-8 flex w-full items-center gap-2.5 sm:w-auto sm:gap-3"
        >
          <Link href="/components" className="primary-action">
            <span data-language-label><T>Browse components</T></span>
            <SoftArrow />
          </Link>
        </div>
      </div>
    </>
  );
}
