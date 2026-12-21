import type { Metadata } from "next";
import "./landing.css";
import "./home-flow.css";
import styles from "@/components/landing/home.module.css";
import { SITE_URL } from "@/lib/site-url";
import { getMotionPackages } from "@/lib/motion-packages";
import { getDocAssets } from "@/lib/doc-assets";

import { AgentDemo } from "@/components/landing/agent-demo";
import { Agents } from "@/components/landing/agents";
import { Cta } from "@/components/landing/cta";
import { Faq } from "@/components/landing/faq";
import { ComponentNotes } from "@/components/landing/component-notes";
import { Gallery } from "@/components/landing/gallery";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { ScrollStory } from "@/components/landing/scroll-story";
import { Showcase } from "@/components/landing/showcase";
import { Guides } from "@/components/landing/guides";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "LeiBox",
  description:
    "A personal collection of UI inspiration, creative components, and design references for people and AI assistants.",
  url: SITE_URL,
  author: {
    "@type": "Person",
    name: "雷师傅",
    url: "https://github.com/leishifu666",
  },
};

const htmlSafeJsonStringify = (obj: unknown): string =>
  JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");

export default async function Home() {
  const packages = await getMotionPackages("glass-folder");
  const reactPackage = packages.find((entry) => entry.framework === "react")!;
  const reactAsset = getDocAssets().motion["glass-folder"].find((entry) => entry.framework === "react")!;
  const demoCode = {
    component: reactPackage.component,
    bundleUrl: reactAsset.bundleUrl,
    entry: reactPackage.files[0].source,
    lineCount: reactPackage.bundle.trimEnd().split(/\r?\n/).length,
    files: reactPackage.files.map((file) => ({
      name: file.fileName,
      lines: file.source.trimEnd().split(/\r?\n/).length,
    })),
  };
  return (
    <div id="home-top" className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: htmlSafeJsonStringify(JSON_LD) }}
      />
      <Navbar />
      <main data-component-entry-state="idle" className="landing-main page-enter flex flex-1 flex-col overflow-x-clip">
        <section className="landing-hero-demo">
          <Hero />
          <AgentDemo code={demoCode} />
        </section>
        <ScrollStory />
        <Showcase />
        <Gallery />
        <HowItWorks />
        <Agents />
        <ComponentNotes />
        <Faq />
        <Guides />
        <Cta />
      </main>
    </div>
  );
}
