import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const core = path.resolve("src/lib/motion-core");
const dependencies = ["react", "react-dom"];

// Keep the submitted React components and CSS Modules together. The six adapters
// share a shadow surface; only the offline demo bundles React itself.
export async function buildMenuCatSource(entry, name) {
  const isMenu = entry.slug === "country-menu";
  const render = isMenu
    ? `<CountryMenu first={preview ? "zh" : options.first} dark={options.dark}
        preview={preview} stay={preview} reducedMotion={reducedMotion}
        onLanguageChange={options.onLanguageChange} onColumnsChange={options.onColumnsChange}
        onThemeChange={options.onThemeChange} onAction={options.onAction} />`
    : `<GitHubCat size={options.size} eyes={options.eyes} white={options.white}
        disabled={options.disabled} onClick={options.onClick} reducedMotion={reducedMotion}
        preview={preview}>{options.label}</GitHubCat>`;
  const source = `
    import { mountLibraryDemo } from "./libraries-dev/mount.jsx";
    import { ${name} } from "./${entry.slug}/${entry.slug}";
    function Scene({ options, preview, reducedMotion }) {
      return (${render});
    }
    const scene = {
      slug: "${entry.slug}", width: ${entry.canvasWidth}, height: ${entry.canvasHeight},
      Scene, css: "__SCENE_CSS__"
    };
    export function mount${name}(target, options = {}, settings) {
      return mountLibraryDemo(target, options, scene, settings);
    }
  `;
  const config = {
    bundle: true, write: false, platform: "browser", target: "es2020",
    jsx: "automatic", legalComments: "inline",
  };
  const compiled = await build({
    ...config, format: "esm", external: dependencies, outdir: "dist",
    stdin: { contents: source, loader: "jsx", resolveDir: core, sourcefile: entry.slug+"-entry.jsx" },
    plugins: [{
      name: "leibox-motion-runtime",
      setup(builder) {
        builder.onResolve({ filter: /^\.\.\/motion-runtime$/ }, () => ({ path: "./motion-runtime", external: true }));
      },
    }],
  });
  const css = `
    .library-demo { display:grid; place-items:center; min-height:var(--motion-height); font: 400 15px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif; background:#fff }
    .library-demo[data-preview=true] { background:#f4f4f4; --stage-plain:#fff }
    .library-demo[data-preview=true] > button { box-shadow:0 1px 2px #0001,0 5px 16px -6px #0002 }
    .library-demo[data-reduced=true] * { animation-delay:0s!important;transition-delay:0s!important }
    ${compiled.outputFiles.find(f => f.path.endsWith(".css")).text}`;
  const engine = compiled.outputFiles.find(f => f.path.endsWith(".js")).text
    .replace('"__SCENE_CSS__"', () => JSON.stringify(css));
  const bootstrap = `
    const preview = document.documentElement.hasAttribute("data-leibox-motion-preview");
    const host = document.querySelector("main");
    const height = () => Math.max(innerHeight, ${entry.canvasHeight});
    const instance = mount${name}(host, { height:height() }, { preview, onReady() {
      requestAnimationFrame(() => {
        document.body.dataset.motionReady = "true";
        if (parent !== window) parent.postMessage({type:"leibox-preview-ready",slug:"${entry.slug}"},"*");
      });
    } });
    const resize = () => instance.update({ height:height() });
    addEventListener("resize", resize);
    addEventListener("pagehide", event => {
      if (event.persisted) return;
      removeEventListener("resize", resize);
      instance.destroy();
    });
  `;
  const licenses = await Promise.all([...dependencies, "scheduler"].map(lib => fs.readFile(path.join("node_modules", lib, "LICENSE"), "utf8")));
  const bundle = await build({
    ...config, format: "iife", minify: true, define: { "process.env.NODE_ENV": '"production"' },
    banner: { js: "/*!\n" + licenses.join("\n\n").replaceAll("*/", "* /") + "\n*/" },
    stdin: { contents: engine + bootstrap, loader: "js", resolveDir: core },
  });
  const html = `<!doctype html>
<html lang="en" data-leibox-library translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${entry.name}</title>
<style>html,body{margin:0;background:#fff}html[data-leibox-motion-preview],html[data-leibox-motion-preview] body{background:#f4f4f4}</style></head>
<body><main></main><script>${bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
  await fs.writeFile(`public/motion/${entry.slug}.html`, html);
  return { engine, dependencies };
}
