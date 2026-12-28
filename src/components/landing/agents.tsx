"use client";

import Link from "next/link";
import { T, useLanguage } from "@/components/common/language-provider";
import { HeroInstallCommand } from "./hero-install-command";
import { SoftArrow } from "./soft-arrow";
import { Reveal } from "./reveal";

const tools = [
  ["claudecode", "Claude Code"],
  ["codex", "Codex"],
  ["cursor", "Cursor"],
  ["workbuddy", "WorkBuddy"],
  ["deepseek", "DeepSeek Harness"],
];

export function Agents() {
  const { locale, t } = useLanguage();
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
          <Link href="/docs/mcp#install-skill" prefetch={false} className="primary-action">
            <span data-language-label>{locale === "zh" ? "接入指南" : "Setup guide"}</span>
            <SoftArrow />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
