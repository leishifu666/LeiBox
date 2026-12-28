import { readFileSync } from "node:fs";
import type { Metadata } from "next";
import { getDocAssets } from "@/lib/doc-assets";
import "./landing.css";
import "./home-flow.css";
import styles from "@/components/landing/home.module.css";
import { SITE_URL } from "@/lib/site-url";

import { AgentDemo } from "@/components/landing/agent-demo";
import { PageMain } from "@/components/common/page-main";
import { Agents } from "@/components/landing/agents";
import { Cta } from "@/components/landing/cta";
import { Faq } from "@/components/landing/faq";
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

function tourExample(slug: string) {
  // Read the same default framework prompt served by the docs' “Copy prompt” action.
  const example = getDocAssets().motion[slug][0];
  const prompt: string = example.promptUrl
    ? JSON.parse(readFileSync("public" + example.promptUrl, "utf8")).source
    : example.prompt;
  return { slug, prompt, fileName: example.files[0].fileName };
}

export default function Home() {
  return (
    <div id="home-top" className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: htmlSafeJsonStringify(JSON_LD) }}
      />
      <Navbar />
      <PageMain data-component-entry-state="idle" className="landing-main page-enter flex flex-1 flex-col overflow-x-clip">
        <section className="landing-hero-demo">
          <Hero />
          <AgentDemo examples={{ codex: tourExample("deadwax-vinyl-shelf"), claude: tourExample("country-menu") }} />
        </section>
        <ScrollStory />
        <Showcase />
        <Gallery />
        <HowItWorks />
        <Agents />
        <Faq />
        <Guides />
        <Cta />
      </PageMain>
    </div>
  );
}
