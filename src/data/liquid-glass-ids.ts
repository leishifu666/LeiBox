/** Lightweight identifiers for navigation and preview routing; no source or translation data. */
export const LIQUID_GLASS_IDS = [
  'button', 'action-button', 'tabs', 'badge', 'slide-to-confirm', 'card', 'slider',
  'switch', 'checkbox', 'select', 'button-group', 'dropdown-menu', 'popover', 'menu',
  'search', 'input', 'dialog', 'accordion', 'toast', 'date-reel', 'sweep', 'theme-toggle',
] as const;

const slugs = new Set<string>(LIQUID_GLASS_IDS.map(id => `liquid-glass-${id}`));
export const isLiquidGlass = (slug: string) => slugs.has(slug);

export const liquidGlassKeywords = (id: string) => `液态玻璃 折射 弹簧 透明 ${id} liquid glass WebGL UI SDK bilalgursen MIT`;
