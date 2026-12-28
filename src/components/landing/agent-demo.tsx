"use client";

import dynamic from "next/dynamic";
import { useLanguage } from "@/components/common/language-provider";
import { optimizedImage } from "@/lib/optimized-image";
import type { Agent } from "./agent-handoff";
import { useDemoActivity } from "./demo-panel";

const CatalogTour = dynamic(() => import("./catalog-tour"), { ssr: false });

const apps = [
  ["finder", "Finder", "/landing/agent-demo/finder.webp"],
  ["leibox", "LeiBox", "/leibox-mark.svg"],
  ["codex", "Codex", "/landing/agent-demo/codex.webp"],
  ["claude", "Claude", "/landing/agent-demo/claude.webp"],
];

function Dock() {
  return (
    <div data-ap-dock>
      {apps.map(([id, label, src]) => (
        <span key={id} data-app-icon={id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={label} draggable={false} />
          <span>{label}</span>
        </span>
      ))}
    </div>
  );
}

export type TourExamples = Record<Agent, { slug: string; prompt: string; fileName: string }>;

export function AgentDemo({ examples }: { examples: TourExamples }) {
  const { t } = useLanguage();
  const { ref, active, reduced, visible } = useDemoActivity(.5);
  const caption = t("Copy prompts from LeiBox to build a vinyl shelf in Codex and a landmark language menu in Claude Code.");
  return (
    <figure id="component-tour" className="agent-demo" data-playing={active} data-reduced-motion={reduced} aria-label={caption}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-demo-landscape {...optimizedImage("/landing/agent-demo/misty-hills.webp", "(max-width: 960px) 960px, 100vw")}
        alt="" loading="lazy" decoding="async" draggable={false} />
      <div ref={ref} className="g4-plate" aria-hidden>
        <div className="tour-viewport" inert>
          {visible && <CatalogTour playing={active} title={caption} examples={examples} />}
        </div>
        <Dock />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="tour-pointer" alt="" src="/landing/agent-demo/cursors/default.svg" draggable={false} />
      </div>
    </figure>
  );
}
