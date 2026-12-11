# Liquid Glass UI in LeiBox

Upstream: https://github.com/bilalgursen/liquid-glass · https://liquidglass.onemorethink.dev/docs

MIT · Copyright (c) 2026 Bilal Abdullah Gürşen. The kit's license is in `src/components/liquid-glass/LICENSE`; it is included in every registry item and downloadable source package. The repository's other license conditions do not replace this third-party MIT license.

All 21 documented components, the building blocks, engine, control renderer and original examples are included, plus GlassThemeToggle extracted from the site's theme control. `provenance.json` records original SHA-256 hashes and documented upstream fixes. Two signed squared powers in glass-gather.ts use the upstream registry's abs correction to avoid undefined GLSL results. Other imported component sources remain unchanged.

- `src/components/liquid-glass/`: original native React sources; import directly in React 19 + Tailwind CSS v4 projects.
- `src/lib/liquid-glass/demos/`: all original examples, shown by the preview's example selector.
- `catalog.json`: original API and registry metadata.
- `theme-turn.ts`: original theme-switch parameters and both cosine palettes, adapted to LeiBox's class-based theme provider.
- Menu and Toast documentation mount their React examples in the real document. Menus use the full viewport for positioning and Toast can gather and ripple the surrounding page. Offline previews remain available separately.
- `scripts/build-liquid-glass.mjs`: builds isolated interactive previews, complete React ZIP source packages and shadcn registry entries. Called by the existing motion and registry build scripts. No iframe is part of the native component packages.

Install everything: `npx shadcn@latest add https://leibox.pantoria.cn/r/liquid-glass.json`

Each component also has a `liquid-glass-<name>.json` registry entry. React is the upstream framework; this collection does not claim six native framework ports.

Theme transition: 620 ms gather towards the pressed control, top-to-bottom band, 440 ms snap, 220 ms release, 2700 ms run. Dark uses orange/red/purple/indigo; light uses teal/cyan/blue/indigo. Reduced motion and missing View Transitions/WebGL support use the engine's immediate fallback.
