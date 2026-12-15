import fs from "node:fs/promises";
import type { MotionEntry } from "../src/data/interaction-components";
import { isLiquidGlass } from "../src/data/liquid-glass-ids.ts";

/** Navigation and galleries need metadata, not complete recreation prompts. */
export async function buildInteractionPreviews(entries: MotionEntry[]) {
  const previews = entries.map(({ slug, href, name, category, description, keywords, preview, sourceFile, canvasWidth, canvasHeight, responsive, viewportPlayback }) => ({
    slug, href, name, description,
    // Keep only exceptions to the standard poster path in the client catalog.
    ...(preview === `/assets/components/${slug}.png` ? {} : { preview }),
    sourceFile, viewportPlayback,
    // These are the same for the whole glass collection; expand them once in the client adapter.
    ...(isLiquidGlass(slug) ? {} : {category, canvasWidth, canvasHeight, responsive, keywords}),
  }));
  await fs.writeFile("src/data/interaction-previews.json", JSON.stringify(previews, null, 2) + "\n");
}
