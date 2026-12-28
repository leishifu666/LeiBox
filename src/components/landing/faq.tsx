"use client";

import { T } from "@/components/common/language-provider";

import { useLayoutEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { useFooterLayout } from "./use-footer-layout";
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
  onToggle: (button: HTMLButtonElement) => void;
}) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={event => onToggle(event.currentTarget)}
        className="flex w-full items-center justify-between gap-4 py-6 text-left font-medium"
      >
        <span className="text-base sm:text-lg">
          <T>{item.question}</T>
        </span>
        <Plus
          aria-hidden
          strokeWidth={2}
          className={cn(
            "size-4 shrink-0 text-muted-foreground motion-reduce:transition-none",
            open && "rotate-45",
          )}
        />
      </button>
      <div
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <p className="max-w-2xl pb-6 text-[15px] leading-[1.7] text-muted-foreground">
            <T>{item.answer}</T>
          </p>
        </div>
      </div>
    </div>
  );
}

export function QuestionList() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const anchor = useRef<{ button: HTMLButtonElement; top: number; answer: Element } | null>(null);

  useLayoutEffect(() => {
    const target = anchor.current;
    anchor.current = null;
    if (!target) return;
    const { button, top, answer } = target;
    // Only compensate for the preceding answer collapsing. Give control back
    // immediately if the reader starts scrolling or selects another question.
    const controller = new AbortController();
    const stop = () => {
      observer.disconnect();
      controller.abort();
    };
    const align = () => {
      const delta = button.getBoundingClientRect().top - top;
      if (Math.abs(delta) >= .5) window.scrollBy({ top: delta, behavior: "instant" });
      if (answer.getBoundingClientRect().height === 0) stop();
    };
    const observer = new ResizeObserver(align);
    observer.observe(answer);
    for (const event of ["wheel", "touchmove", "pointerdown", "keydown"]) {
      window.addEventListener(event, stop, { passive: true, signal: controller.signal });
    }
    align();
    return stop;
  }, [openIndex]);

  return (
    <div className="question-list">
      {ITEMS.map((item, index) => (
        <FaqItem
          key={item.question}
          item={item}
          open={openIndex === index}
          onToggle={button => {
            if (openIndex !== null && openIndex < index) {
              const answer = button.closest(".question-list")?.querySelector('[aria-hidden="false"]');
              if (answer) anchor.current = { button, answer, top: button.getBoundingClientRect().top };
            }
            setOpenIndex(openIndex === index ? null : index);
          }}
        />
      ))}
    </div>
  );
}

export function Faq() {
  if (useFooterLayout() === "02") return null;

  return (
    <section
      aria-labelledby="faq-heading"
      className="landing-section questions"
    >
      <div className="flow-width">
        <div className="question-grid">
          <Reveal>
            <h2 id="faq-heading" className="landing-heading" tabIndex={-1}><T>
              FAQ
            </T></h2>
          </Reveal>
          <Reveal delay={220}>
            <QuestionList />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
