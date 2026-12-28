import fs from "node:fs/promises";
import type { MotionEntry } from "../src/data/interaction-components";
import { isLiquidGlass } from "../src/data/liquid-glass-ids.ts";

/** Navigation and galleries need metadata, not complete recreation prompts. */
export async function buildInteractionPreviews(entries: MotionEntry[]) {
  // A single route is enough to reconstruct both the ID and the link.
  for (const { href, slug } of entries) {
    if (href.split("/").pop() !== slug) throw new Error(`Unexpected preview route for ${slug}: ${href}`);
  }
  const previews = entries.map(({ slug, href, name, category, description, keywords, preview, sourceFile, canvasWidth, canvasHeight, responsive, viewportPlayback }) => ({
    href, name, description,
    // Use the extension alone for posters that follow the slug convention.
    preview: preview === `/assets/components/${slug}.png` ? undefined
      : preview === `/assets/components/${slug}.webp` ? "webp" : preview,
    // The catalog plays the canonical slug.html, not the original download name.
    ...(!sourceFile ? { native: true } : {}), viewportPlayback,
    // These are the same for the whole glass collection; expand them once in the client adapter.
    ...(isLiquidGlass(slug) ? {} : {
      category, size: canvasWidth && canvasHeight ? [canvasWidth, canvasHeight] : undefined, responsive, keywords,
    }),
  }));
  // Keep each card on one line so a metadata change produces one small diff.
  const cards = previews.map(item => "  " + JSON.stringify(item));
  await fs.writeFile("src/data/interaction-previews.json", "[\n" + cards.join(",\n") + "\n]\n");
}
