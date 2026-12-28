import type { MotionEntry } from "@/data/interaction-components";
import { isLiquidGlass } from "@/data/liquid-glass";

export type MotionDocLayout = {
  width: number;
  height: number;
  responsive: boolean;
  instructions?: string;
  tags: string[];
};

const fullWidthDemos = new Set([
  "brand-poster-cards",
  "belief-card-deck",
  "deadwax-vinyl-shelf",
  "model-ring-lookbook",
  "aurora-christmas-tree",
  "multi-cursor-builder", "stacked-metadata", "shader-flood",
  "ascii-sharks", "reasoning-effort-slider", "deep-agent-composer", "retro-computer-cord", "knoll-morph-menu", "status-picker", "genie-menu", "account-burn", "hanging-art-gallery", "liquid-call-cta", "liquid-glass-navigation", "window-shade-theme", "optical-glass-cards", "perforated-stamp-cards", "elemental-card-carousel", "image-dust-disintegration", "glass-ripple-onboarding",
]);

export function motionDocLayout(entry: MotionEntry): MotionDocLayout {
  return {
    width: entry.canvasWidth!,
    height: entry.canvasHeight!,
    responsive: fullWidthDemos.has(entry.slug) || entry.viewportPlayback === true,
    instructions: entry.instructions,
    tags: [entry.category, isLiquidGlass(entry.slug) ? "React 19" : "6 frameworks", "TypeScript", ...(entry.original ? ["LeiShiFu original"] : [])],
  };
}
