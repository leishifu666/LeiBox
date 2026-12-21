"use client";

import { T } from "@/components/common/language-provider";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

const ITEMS = [
  {
    question: "Can I copy every item in LeiBox?",
    answer:
      "For learning use only. Each item keeps its own source and license. A reference link or free access does not grant permission to redistribute protected code, designs or media.",
  },
  {
    question: "Which browsers are supported?",
    answer:
      "Use a current browser with JavaScript enabled. The collection contains DOM, SVG, Canvas and WebGL experiments. Requirements are documented per component; no experimental browser flag is required by the website.",
  },
  {
    question: "Will it slow my site down?",
    answer:
      "The effects render on the GPU, through WebGL or WebGPU via vgpu, and animate outside React's render cycle. Each component initializes only when mounted, pauses when off-screen, and cleans up fully on unmount. Reduced-motion preferences are respected.",
  },
  {
    question: "Do I need React?",
    answer:
      "Most examples offer React, Vue, Svelte, Solid, Preact and TypeScript versions. Check the selected example for its actual frameworks and dependencies.",
  },
  {
    question: "How do updates work?",
    answer:
      "The code is copied into your repo, so nothing updates from under you. When a component improves, re-run the install command to pull the latest version, or just keep your copy and evolve it yourself.",
  },
];

function FaqItem({
  item,
  open,
  onToggle,
}: {
  item: (typeof ITEMS)[number];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-6 text-left font-medium aria-expanded:font-[550]"
      >
        <span className="text-base sm:text-lg">
          <T>{item.question}</T>
        </span>
        <Plus
          aria-hidden
          strokeWidth={2}
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none",
            open && "rotate-45",
          )}
        />
      </button>
      <div
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
        style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
      >
        <div className="overflow-hidden">
          <p
            className={cn(
              "max-w-2xl pb-5 text-[15px] leading-[1.78] text-muted-foreground transition-opacity duration-200",
              open ? "opacity-100" : "opacity-0",
            )}
          >
            <T>{item.answer}</T>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      aria-labelledby="faq-heading"
      className="landing-section questions"
    >
      <div className="flow-width">
        <div className="question-grid">
          <Reveal>
            <h2 id="faq-heading" className="landing-heading"><T>
              FAQ
            </T></h2>
          </Reveal>
          <Reveal delay={220}>
            <div className="question-list">
              {ITEMS.map((item, index) => (
                <FaqItem
                  key={item.question}
                  item={item}
                  open={openIndex === index}
                  onToggle={() =>
                    setOpenIndex(openIndex === index ? null : index)
                  }
                />
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
