import fs from "node:fs/promises";
const html = await fetch(process.env.TEST_BASE_URL || "http://127.0.0.1:3000/").then(r => r.text());
const icon = [...html.matchAll(/<link[^>]+rel="icon"[^>]*>/g)].map(m => m[0]);
const marks = { light: "leibox-mark.svg", dark: "logo-icon.svg" };
const versioned = icon.length === 2 && Object.entries(marks).every(([scheme, file]) =>
  icon.some(tag => tag.includes(`media="(prefers-color-scheme: ${scheme})"`) &&
    tag.includes(`href="/${file}?v=leibox-${scheme}-`))
);
const report = { icon, versioned };
await fs.writeFile(new URL("favicon-head-validation.json", import.meta.url), JSON.stringify(report, null, 2));
console.log(report);
if (!versioned) process.exitCode = 1;

