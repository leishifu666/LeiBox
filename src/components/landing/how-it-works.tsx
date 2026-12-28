"use client";

import { useLayoutEffect, useRef, useState } from "react";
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
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const content = contentRef.current;
    const steps = stepsRef.current;
    if (!panel || !content || !steps) return;

    // Measure outside the animated box's flex sizing, including a wrapped step label.
    const measure = () => {
      panel.style.height = `${content.getBoundingClientRect().height + steps.getBoundingClientRect().height}px`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    observer.observe(steps);
    return () => {
      observer.disconnect();
      panel.style.removeProperty("height");
    };
  }, []);

  return (
    <section aria-labelledby="how-it-works-heading" className="landing-section features">
      <Reveal className="section-center">
        <h2 className="landing-heading" id="how-it-works-heading"><T>From preview to source.</T></h2>
      </Reveal>
      <Reveal className="flow-width feature-grid" delay={180}>
        {["focus-switch", "card-swap", "elemental-card-carousel"].map(slug => (
          <LiveExample key={slug} slug={slug} interactive />
        ))}
        <div ref={panelRef} className="feature-panel feature-discovery">
          <div className="overflow-hidden">
            <div ref={contentRef}>
              {phase === 0 ? (
                <div className="feature-collection">
                  <h3><T>Component collection</T></h3>
                  <div className="feature-examples">
                    {["glass-folder", "dot-matrix-trio", "brand-poster-cards", "cosmic-panels"].map(slug => (
                      <LiveExample key={slug} slug={slug} interactive />
                    ))}
                  </div>
                </div>
              ) : (
                <ClaudePanel kind="discovery" stepRequest={stepRequest} onStepChange={setPhase} />
              )}
            </div>
          </div>
          <div ref={stepsRef} className="feature-steps">
            <span aria-hidden><T>{steps[phase]}</T></span>
            {steps.map((step, index) => (
              <button key={step} type="button" aria-current={phase === index ? "step" : undefined}
                onClick={() => goTo(index)}>
                <span className="sr-only"><T>{step}</T></span>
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
