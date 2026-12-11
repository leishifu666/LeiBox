import catalog from './catalog.json';
import { LIQUID_GLASS_THEME_PAGE } from '@/data/liquid-glass-theme.mjs';

/** The original API table, kept in sync with the imported upstream documentation. */
export function liquidGlassApi(slug: string) {
  const page = [...catalog.pages, LIQUID_GLASS_THEME_PAGE].find(page => `liquid-glass-${page.slug}` === slug);
  return page?.blocks.flatMap(block => block.type === 'props' && 'rows' in block
    ? (block.rows ?? []).map(row => ({name:row.name,type:row.type,defaultValue:row.default,description:row.description.en})) : []) ?? [];
}
