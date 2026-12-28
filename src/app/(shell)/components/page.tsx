import type { Metadata } from "next";

import { ComponentCatalogView } from "@/components/docs/component-catalog-view";
import { Footer } from "@/components/landing/footer";
import { INTERACTION_COMPONENTS } from "@/data/interaction-components";
import { motionDocLayout } from "@/lib/motion-doc-layout";

// The garden, text and navigation families each share a preview layout.
const groups = new Map<string, string[]>();
for (const entry of INTERACTION_COMPONENTS) {
  if (!entry.href.startsWith("/docs/animations/")) continue;
  const layout = JSON.stringify(motionDocLayout(entry));
  const slugs = groups.get(layout) ?? [];
  slugs.push(entry.slug);
  groups.set(layout, slugs);
}
const motionLayouts = Array.from(groups);

export const metadata: Metadata = {
  title: "Components",
  description:
    "Browse all LeiBox components, interactions, and visual effects in one collection, with live previews, source code, and recreation prompts.",
  alternates: { canonical: "/components" },
};

export default function ComponentsPage() {
  return (
    <article className="page-enter component-catalog">
      <ComponentCatalogView motionLayouts={motionLayouts} />

      <div className="mt-12 lg:mt-16">
        <Footer variant="docs" />
      </div>
    </article>
  );
}
