import manifest from '@/data/site-motion.json';

export type SitePreviewSlug = "glass-folder";
export const hasSiteNativePreview = (slug: string): slug is SitePreviewSlug => slug === "glass-folder";

const components: Record<string, { documentUrl: string; previewUrl: string; viewportPlayback?: boolean }> = manifest.components;

export function siteMotionUrl(slug: string, preview = false): string {
  const item = components[slug];
  return (preview ? item?.previewUrl : item?.documentUrl) ?? `/motion/${slug}.html`;
}

export function usesViewportMotionPlayback(slug: string): boolean {
  return components[slug]?.viewportPlayback === true;
}

export function hasNativeMotionDetail(slug: string) {
  return slug === "liquid-glass-menu" || slug === "liquid-glass-toast" || slug === "liquid-glass-theme-toggle";
}
