"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { T, useLanguage } from "@/components/common/language-provider";
import { HeroInstallCommand } from "./hero-install-command";
import { Reveal } from "./reveal";

const tools = [
  ["claudecode", "Claude Code"],
  ["codex", "Codex"],
  ["cursor", "Cursor"],
  ["workbuddy", "WorkBuddy"],
  ["deepseek", "DeepSeek Harness"],
];

export function Agents() {
  const { t } = useLanguage();
  return (
    <section aria-labelledby="agents-heading" className="landing-section agents">
      <Reveal className="section-center">
        <h2 id="agents-heading" className="landing-heading">LeiBox Skill</h2>
        <p><T>Find components and get the source with your AI assistant.</T></p>
      </Reveal>
      <Reveal className="flow-width" delay={180}>
        <Link href="/docs/mcp#install-skill" className="tool-stage" prefetch={false}
          aria-label={t("AI integration") + " · " + tools.map(([, label]) => label).join(", ")}>
          <span className="tool-icons" aria-hidden>
            {tools.map(([id, name]) => (
              <span key={id} data-tool={id}><span>{name}</span></span>
            ))}
          </span>
        </Link>
        <div className="skill-install">
          <HeroInstallCommand />
          <Link href="/docs/mcp#install-skill" prefetch={false} className="section-link">
            <T>AI integration</T><ArrowRight aria-hidden size={16} />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
