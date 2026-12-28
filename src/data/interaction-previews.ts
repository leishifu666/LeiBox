import previews from "./interaction-previews.json";
import type { MotionEntry } from "./interaction-components";
import { ORBIT_NOT_FOUND } from "./orbit-not-found";
import { isLiquidGlass, liquidGlassKeywords } from "./liquid-glass-ids";

export type InteractionPreviewEntry = Pick<MotionEntry, "slug" | "href" | "name" | "category" | "description" | "keywords" | "preview" | "sourceFile" | "canvasWidth" | "canvasHeight" | "responsive">;
export { ORBIT_NOT_FOUND };

export const INTERACTION_PREVIEWS: InteractionPreviewEntry[] = [
  ...previews.map(({ size, preview: poster, ...item }) => {
    const entry = { ...item, slug: item.href.slice(item.href.lastIndexOf("/") + 1) };
    const preview = !poster || poster === "webp" ? `/assets/components/${entry.slug}.${poster ?? "png"}` : poster;
    const sourceFile = entry.native ? undefined : `${entry.slug}.html`;
    return isLiquidGlass(entry.slug)
      ? {...entry,preview,sourceFile,category:'Liquid Glass UI',canvasWidth:800,canvasHeight:480,responsive:true,keywords:liquidGlassKeywords(entry.slug.slice('liquid-glass-'.length))}
      : { ...entry, preview, sourceFile, canvasWidth: size?.[0], canvasHeight: size?.[1] } as InteractionPreviewEntry;
  }),
  ORBIT_NOT_FOUND,
];
