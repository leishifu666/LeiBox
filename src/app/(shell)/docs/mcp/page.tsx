import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { T } from "@/components/common/language-provider";
import { CodeBlock } from "@/components/docs/code-block";
import { CopyButton } from "@/components/docs/copy-button";
import { highlight } from "@/components/docs/highlight";
import { Footer } from "@/components/landing/footer";
import { COMPONENT_CATALOG } from "@/data/component-catalog";
import { INTERACTION_COMPONENTS } from "@/data/interaction-components";
import { LEIBOX_SKILL_INSTALL_COMMAND } from "@/lib/leibox-skill";

export const metadata: Metadata = {
  title: "AI integration",
  description: "Install LeiBox Skill, search the live collection and pull complete component source into your project.",
  alternates: { canonical: "/docs/mcp" },
};
const EXAMPLE = "用 LeiBox 找到玻璃文件夹组件，把 React 源码接入当前页面。";
const COMMANDS = `node <installed-skill>/scripts/leibox.mjs search "玻璃 文件夹"
node <installed-skill>/scripts/leibox.mjs show glass-folder --framework react
node <installed-skill>/scripts/leibox.mjs pull glass-folder --framework react --out src/components/leibox/glass-folder`;
const MARKDOWN = `# LeiBox Skill

${LEIBOX_SKILL_INSTALL_COMMAND}

Install the Skill in the AI client you use. Then ask it to search the live LeiBox collection and find the right source for your project's framework. No LeiBox repository checkout, API key or MCP server is required.

Example: ${EXAMPLE}

The Skill searches ${COMPONENT_CATALOG.length} components in the live index at /ai/search-index.json. LeiBox provides six-framework packages for ${INTERACTION_COMPONENTS.length} components. Reference entries link to Canvas UI or GitHub.

${COMMANDS}

For learning use only.
`;

export default async function AiIntegrationPage() {
  const skillSource = await readFile(path.join(process.cwd(), "integrations/skills/leibox/SKILL.md"), "utf8");
  const skillHtml = await highlight(skillSource, "markdown");
  return (
    <article className="page-enter mx-auto w-full max-w-3xl">
      <div className="typeset typeset-docs">
        <div className="flex items-center justify-between gap-4">
          <h1><T>AI integration</T></h1>
          <CopyButton text={MARKDOWN} label="Copy as Markdown" className="shrink-0 border border-border/70 px-3" />
        </div>
        <p><T>Use LeiBox Skill to find components and integrate their source into your project with AI.</T></p>
        <h2 id="install-skill"><T>Install the LeiBox Skill</T></h2>
        <p><T>Run the command in your project folder and choose your AI client. No repository checkout, API key or MCP server is required.</T></p>
        <div><CodeBlock source={LEIBOX_SKILL_INSTALL_COMMAND} fileName="Terminal" /></div>
        <h2><T>Describe what you need</T></h2>
        <p><T>Name the component and framework, for example</T></p>
        <blockquote><T>Use LeiBox to find the glass folder component and add its React source to this page.</T></blockquote>
        <p><T>The Skill reads the latest catalog. Component updates require no reinstall.</T></p>
        <h2><T>Component index</T></h2>
        <p><strong>{COMPONENT_CATALOG.length}</strong> <T>searchable components, including</T> <strong>{INTERACTION_COMPONENTS.length}</strong> <T>with source packages for six frameworks. References link to the original site or GitHub.</T></p>
        <ul className="resource-index">
          <li><a href="/ai/search-index.json"><code>/ai/search-index.json</code></a><T>Component search index</T></li>
          <li><a href="/ai/catalog.json"><code>/ai/catalog.json</code></a><T>Component metadata</T></li>
          <li><a href="/ai/components/glass-folder.json"><code>/ai/components/glass-folder.json</code></a><T>Example component details</T></li>
          <li><a href="/ai/packages/glass-folder/react.json"><code>/ai/packages/glass-folder/react.json</code></a><T>React source, dependencies and usage</T></li>
          <li><a href="/llms.txt"><code>/llms.txt</code></a><T>Index for AI readers</T></li>
        </ul>
        <h2><T>Find and download components from the command line</T></h2>
        <p><T>{"Replace <installed-skill> with your Skill directory and run these Node.js commands from your project folder."}</T></p>
        <div><CodeBlock source={COMMANDS} fileName="LeiBox Skill" /></div>
        <p><T>pull checks files and preserves local changes. It never runs code or installs dependencies.</T></p>
        <div className="skill-source">
          <details>
            <summary className="cursor-pointer text-sm font-medium"><T>Skill instructions</T></summary>
            <div className="mt-4"><CodeBlock html={skillHtml} source={skillSource} fileName="SKILL.md" /></div>
          </details>
          <a href="/ai/SKILL.md" download="SKILL.md"><T>Download SKILL.md</T></a>
        </div>
      </div>
      <div className="mt-12 lg:mt-16"><Footer variant="docs" /></div>
    </article>
  );
}
