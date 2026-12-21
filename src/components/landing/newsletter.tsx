"use client";

import { T } from "@/components/common/language-provider";

import { ContactCard } from "@/components/common/contact-card";
import { Reveal } from "@/components/landing/reveal";
import { Stitches } from "@/components/landing/stitches";

export function Newsletter() {
  return (
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="landing-section relative border-t border-dashed border-border/60"
      >
        <Stitches />
        <div className="w-full px-5 sm:px-8">
          <div className="landing-grid grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <Reveal>
              <h2 id="contact-heading" className="landing-heading"><T>
                What should LeiBox collect next?
              </T></h2>
              <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">
                <T>This collection grows with good discoveries. Share something useful, thoughtful, or simply worth a closer look.</T>
              </p>
            </Reveal>
            <Reveal delay={100}>
              <div className="rounded-[18px] bg-muted p-[22px] md:p-7">
                <ContactCard compact />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
  );
}
