import previews from "./interaction-previews.json";
import type { MotionEntry } from "./interaction-components";
import { ORBIT_NOT_FOUND } from "./orbit-not-found";
import { isLiquidGlass, liquidGlassKeywords } from "./liquid-glass-ids";

export type InteractionPreviewEntry = Pick<MotionEntry, "slug" | "href" | "name" | "category" | "description" | "keywords" | "preview" | "sourceFile" | "canvasWidth" | "canvasHeight" | "responsive">;
export { ORBIT_NOT_FOUND };

export const INTERACTION_PREVIEWS: InteractionPreviewEntry[] = [
  ...previews.map(entry => {
    const preview = entry.preview ?? `/assets/components/${entry.slug}.png`;
    return isLiquidGlass(entry.slug)
      ? {...entry,preview,category:'Liquid Glass UI',canvasWidth:800,canvasHeight:480,responsive:true,keywords:liquidGlassKeywords(entry.slug.slice('liquid-glass-'.length))}
      : {...entry,preview} as InteractionPreviewEntry;
  }),
  ORBIT_NOT_FOUND,
];
