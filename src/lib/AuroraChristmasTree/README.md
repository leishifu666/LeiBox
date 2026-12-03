# Aurora handwriting build assets

`scripts/build-aurora-christmas-tree-source.mjs` reads the supplied scene in `public/motion/aurora-christmas-tree-original.html` and generates the scoped engine and offline demo. Run `npm run motion:build`, then the normal site build. Do not edit generated framework packages or the generated standalone HTML.

The generator resolves the Great Vibes handwriting outlines at build time. The runtime requires Three.js 0.185.1 and does not fetch fonts or a font parser.

- `opentype.mjs`: unmodified opentype.js 1.3.4 distribution, [upstream](https://github.com/opentypejs/opentype.js/tree/1.3.4); MIT notice in `OPENTYPE-LICENSE.txt`.
- `great-vibes.woff`: @fontsource/great-vibes 5.0.0, Latin regular 400; SIL Open Font License in `FONT-LICENSE.txt`.
- Three.js's MIT notice and the font license are retained in generated source and the standalone demo.

The supplied HTML and recreation prompt remain available as separate downloads. Integration fixes, including instance lifecycles, portrait framing and nonnegative frame deltas, are applied in the generator.
