"use client";

import { useState } from "react";
import { T } from "@/components/common/language-provider";
import { ClaudePanel } from "@/components/landing/claude-panel";
import { Reveal } from "@/components/landing/reveal";
import { LiveExample } from "./showcase";
import { FrameworkTabs } from "./framework-tabs";

const steps = ["Pick a component", "Check the source and license", "Bring the idea into your project"];

export function HowItWorks() {
  const [phase, setPhase] = useState(0);
  const [stepRequest, setStepRequest] = useState<{ index: number; version: number }>();
  const goTo = (index: number) => { setPhase(index); setStepRequest(previous => ({ index, version: (previous?.version ?? 0) + 1 })); };

  return (
    <section aria-labelledby="how-it-works-heading" className="landing-section features">
      <Reveal className="section-center">
        <h2 className="landing-heading" id="how-it-works-heading"><T>From preview to source.</T></h2>
      </Reveal>
      <Reveal className="flow-width feature-grid" delay={180}>
        {["focus-switch", "card-swap", "elemental-card-carousel"].map(slug => (
          <LiveExample key={slug} slug={slug} play />
        ))}
        <div className="feature-panel">
          {phase === 0 ? (
            <div className="feature-collection">
              <h3><T>Component collection</T></h3>
              <div className="feature-examples">
                {["glass-folder", "dot-matrix-trio", "brand-poster-cards", "cosmic-panels"].map(slug => (
                  <LiveExample key={slug} slug={slug} />
                ))}
              </div>
            </div>
          ) : (
            <ClaudePanel kind="discovery" stepRequest={stepRequest} onStepChange={setPhase} />
          )}
          <div className="feature-steps">
            {steps.map((step, index) => (
              <button key={step} type="button" aria-current={phase === index ? "step" : undefined}
                onClick={() => goTo(index)}>
                <span className={phase === index ? "" : "sr-only"}><T>{step}</T></span>
              </button>
            ))}
          </div>
        </div>
        <div className="feature-panel">
          <FrameworkTabs />
          <span><T>One component, six flavors.</T></span>
        </div>
      </Reveal>
    </section>
  );
}
