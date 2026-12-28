import { T } from "@/components/common/language-provider";
import Link from "next/link";

import { Reveal } from "@/components/landing/reveal";
import { GalleryMarquee } from "@/components/landing/gallery-marquee";
import { COMPONENT_CATALOG } from "@/data/component-catalog";
import { SoftArrow } from "./soft-arrow";

export function Gallery() {
  return (
    <section aria-labelledby="gallery-heading" className="landing-section collection">
      <Reveal className="section-line">
        <h2 id="gallery-heading" className="landing-heading">
          <T>Explore the collection.</T>
        </h2>
        <Link href="/components" prefetch={false} className="primary-action">
          <T>View all</T><span className="ml-2 tabular-nums opacity-75">{COMPONENT_CATALOG.length}</span><SoftArrow />
        </Link>
      </Reveal>
      <Reveal delay={180}><GalleryMarquee /></Reveal>
    </section>
  );
}
