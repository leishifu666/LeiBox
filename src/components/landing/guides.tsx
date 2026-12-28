"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Box, Check, CodeXml, Copy, MousePointer2, PenTool, Plus } from "lucide-react";
import { T, useLanguage } from "@/components/common/language-provider";
import { PACKAGE_MANAGERS } from "@/lib/package-managers";
import { useDemoActivity } from "./demo-panel";
import { createGuideMotion } from "./guide-motion";
import { Reveal } from "./reveal";
import { SoftArrow } from "./soft-arrow";

function InstallPreview() {
  return (
    <div className="guide-preview guide-install">
      <div className="guide-tabs">
        {PACKAGE_MANAGERS.map(({ id, label }, index) => (
          <span key={id}>{index === 0 && <i className="guide-selection" />}{label}</span>
        ))}
      </div>
      <div className="guide-command">
        <div className="guide-commands" translate="no">
          {PACKAGE_MANAGERS.map(({ id, install }) => <code key={id}>{install} react react-dom</code>)}
        </div>
        <div className="guide-copy"><Copy size="1.25em" /><Check size="1.25em" /></div>
      </div>
    </div>
  );
}

function RenderPreview() {
  return (
    <div className="guide-preview guide-render">
      <span><CodeXml />DOM</span>
      <span>
        <i className="guide-selection" /><PenTool />SVG
        <i className="guide-pointer"><MousePointer2 /></i>
      </span>
      <span><Box />WebGL</span>
    </div>
  );
}

function AiPreview() {
  const { t } = useLanguage();
  return (
    <div className="guide-preview guide-ai">
      <div className="guide-prompt">
        <span className="guide-input">
          {Array.from(t("Add a glass folder"), (letter, i) => <span key={i}>{letter}</span>)}
          <i className="guide-caret" />
        </span>
        <div>
          <Plus size="1.54em" />
          <span>LeiBox</span>
          <ArrowUp className="guide-send" size="1.38em" />
        </div>
      </div>
      <div className="guide-thinking"><i /><i /><i /></div>
      <div className="guide-result">
        <div className="guide-folder" />
        <div><T>Glass Folder Cards</T><code translate="no">GlassFolder.tsx</code></div>
        <Check size="1.45em" />
      </div>
    </div>
  );
}

const guides = [
  { href: "/docs/installation#integrate-component", preview: InstallPreview, title: "Install a component", cover: "installation" },
  { href: "/docs/rendering", preview: RenderPreview, title: "Choose a renderer", cover: "rendering" },
  { href: "/docs/mcp", preview: AiPreview, title: "Use LeiBox with AI", cover: "ai" },
] as const;

function GuideCover({ guide }: { guide: typeof guides[number] }) {
  const { ref, active } = useDemoActivity();
  const { locale } = useLanguage();
  const { cover, preview: Preview } = guide;

  useEffect(() => {
    if (!active || !ref.current) return;
    const motion = createGuideMotion(ref.current, cover).play();
    return () => { motion.revert(); };
  }, [active, cover, locale, ref]);

  return (
    <div ref={ref} className="guide-cover" aria-hidden>
      <Image src={`/landing/guides/${cover}.webp`} alt="" fill sizes="(max-width: 767px) 100vw, (max-width: 1264px) 33vw, 384px" />
      <Preview />
    </div>
  );
}

export function Guides() {
  return (
    <section className="landing-section guides" aria-labelledby="guides-heading">
      <Reveal className="section-line">
        <h2 className="landing-heading" id="guides-heading"><T>Guides</T></h2>
        <Link className="primary-action" href="/docs"><T>View docs</T><SoftArrow /></Link>
      </Reveal>
      <div className="flow-width guide-grid">
        {guides.map(guide => (
          <Link href={guide.href} key={guide.href}>
            <GuideCover guide={guide} />
            <h3><T>{guide.title}</T></h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
