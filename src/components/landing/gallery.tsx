import { T } from "@/components/common/language-provider";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { GalleryMarquee } from "@/components/landing/gallery-marquee";
import { COMPONENT_CATALOG } from "@/data/component-catalog";

export function Gallery() {
  return (
    <section aria-labelledby="gallery-heading" className="landing-section collection">
      <Reveal className="section-line">
        <h2 id="gallery-heading" className="landing-heading">
          <T>Explore the collection.</T>
        </h2>
        <Link href="/components" prefetch={false} className="section-link">
          <T>Browse all</T> {COMPONENT_CATALOG.length}<ArrowRight size={16} aria-hidden />
        </Link>
      </Reveal>
      <Reveal delay={180}><GalleryMarquee /></Reveal>
    </section>
  );
}
