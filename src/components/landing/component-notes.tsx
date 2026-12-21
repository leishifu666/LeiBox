import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { T } from "@/components/common/language-provider";
import { INTERACTION_PREVIEWS } from "@/data/interaction-previews";
import { optimizedImage } from "@/lib/optimized-image";
import { Reveal } from "./reveal";

const columns = [
  ["image-compare", "hanging-art-gallery"],
  ["image-dust-disintegration", "tactile-push-button"],
  ["glass-ripple-onboarding", "album-cover-tunnel"],
];

export function ComponentNotes() {
  return (
    <section className="landing-section component-notes" aria-labelledby="notes-heading">
      <Reveal className="section-line">
        <h2 id="notes-heading" className="landing-heading"><T>Interaction notes</T></h2>
      </Reveal>
      <Reveal className="flow-width note-grid" delay={200}>
        {columns.map(slugs => (
          <div key={slugs[0]}>
            {slugs.map(slug => {
              const entry = INTERACTION_PREVIEWS.find(item => item.slug === slug)!;
              return (
                <Link key={slug} prefetch={false} href={entry.href}>
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...optimizedImage(entry.preview, "52px")} loading="lazy" alt="" />
                    <div><h3><T>{entry.name}</T></h3><span><T>{entry.category}</T></span></div>
                    <ArrowUpRight className="card-arrow" size={18} aria-hidden />
                  </div>
                  <p><T>{entry.description}</T></p>
                </Link>
              );
            })}
          </div>
        ))}
      </Reveal>
    </section>
  );
}
