"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { DependencyTabs } from "./dependency-tabs";
import { T } from "@/components/common/language-provider";
import { ChoiceSelect } from "@/components/docs/choice-select";
import { SnippetTabs } from "@/components/docs/snippet-tabs";
import { CodeBlock } from "@/components/docs/code-block";
import { CopyButton } from "@/components/docs/copy-button";
import { MotionPackageDownloadButton } from "@/components/docs/motion-package-download";
import { usePreference } from "@/hooks/use-preference";
import { DeferredCode } from "./deferred-code";
import type { MotionPackageRef as MotionPackage } from "@/lib/doc-asset-types";
import { isLiquidGlass } from "@/data/liquid-glass-ids";

function usePackage(packages: MotionPackage[]) {
  const [framework, setFramework] = usePreference("framework", "react", packages.map(pack => pack.framework));
  return { active: packages.find(pack => pack.framework === framework) ?? packages[0], setFramework };
}

function Framework({ packages }: { packages: MotionPackage[] }) {
  const { active, setFramework } = usePackage(packages);
  if (packages.length === 1) return <span className="text-[13px] text-muted-foreground">{active.label}</span>;
  return (
    <ChoiceSelect
      label="Framework"
      options={packages.map(pack => ({ id: pack.framework, label: pack.label }))}
      value={active.framework}
      onValueChange={setFramework}
      align="end"
      className="my-0 rounded-full bg-[var(--tile)] px-3 text-[var(--ink)] hover:bg-[var(--tile-hover)] max-sm:h-10"
    />
  );
}

export function MotionInstallTabs({ packages }: { packages: MotionPackage[] }) {
  const { active } = usePackage(packages);
  const glass = isLiquidGlass(active.slug);
  return (
    <section aria-label="Installation">
      <div className="component-section-heading">
        <h2 id="install"><T>Install</T></h2>
        <Framework packages={packages} />
      </div>
      <div id={glass ? undefined : "dependencies"} className="mt-3.5 scroll-mt-36">
        {glass ? <CodeBlock source={active.install} /> : active.dependencies.length
          ? <DependencyTabs dependencies={active.dependencies} />
          : <p className="text-sm leading-6"><T>{active.install}</T></p>}
      </div>
      <p className="mt-3 text-[13px] leading-6 text-muted-foreground">
        <T>{glass
          ? "React 19 · Tailwind CSS v4 · @/ alias. Keep the original MIT license with the source files."
          : "Keep the four files in the same directory."}</T>
      </p>
      {glass && (
        <div className="mt-5">
          <h3 id="dependencies" className="mb-2 text-sm font-medium"><T>Dependencies for manual setup</T></h3>
          <DependencyTabs dependencies={active.dependencies} />
        </div>
      )}
    </section>
  );
}

export function MotionCodeTabs({ packages }: { packages: MotionPackage[] }) {
  const { active } = usePackage(packages);
  return (
    <section aria-label="Code">
      <div className="component-section-heading mb-3.5">
        <h2 id="code"><T>Code</T></h2>
        <div className="component-code-tools">
          <Framework packages={packages} />
          <CopyButton key={active.bundleUrl} sourceUrl={active.bundleUrl}
            label="Copy all" failureLabel="Copy failed, you can download the ZIP" />
          <MotionPackageDownloadButton />
        </div>
      </div>
      <SnippetTabs key={active.framework} storageKey={`motion-${active.slug}-${active.framework}`} tabs={active.files} label="Source file" />
    </section>
  );
}

export function MotionUsage({ packages }: { packages: MotionPackage[] }) {
  const { active } = usePackage(packages);
  const fileName = ({ vue: "App.vue", svelte: "App.svelte", vanilla: "app.ts" } as Record<string,string>)[active.framework] ?? "App.tsx";
  const note = isLiquidGlass(active.slug)
    ? "Original Liquid Glass UI source. Customise through props and class names; preserve shader constants and springs."
    : ["deep-agent-composer", "reasoning-effort-slider"].includes(active.slug)
      ? "These adapters mount the original Deep Agent React components. React and React DOM are required in every framework."
      : null;
  return (
    <section aria-label="Usage">
      <h2 id="usage"><T>Usage</T></h2>
      <div className="mt-3.5"><CodeBlock source={active.usage} fileName={fileName} /></div>
      {note && <p className="mt-3 text-[13px] leading-6 text-muted-foreground"><T>{note}</T></p>}
    </section>
  );
}

export function MotionPrompt({ packages }: { packages: MotionPackage[] }) {
  const { active } = usePackage(packages);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const followHash = () => { if (location.hash === "#prompt") setOpen(true); };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, []);
  return (
    <section aria-label="Recreation prompt">
      <div className="component-section-heading">
        <h2 id="prompt">
          <button type="button" className="flex min-h-8 items-center gap-2 rounded-md focus-visible:outline-2"
            aria-expanded={open} aria-controls="prompt-body" onClick={() => setOpen(!open)}>
            <T>Recreation prompt</T>
            <ChevronDown className={`size-4 text-muted-foreground motion-safe:transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
          </button>
        </h2>
        <CopyButton key={active.framework} text={active.prompt} sourceUrl={active.promptUrl} label="Copy prompt" />
      </div>
      <div hidden={!open} id="prompt-body" className="mt-3.5 overflow-hidden rounded-xl border border-border/60">
        {active.promptUrl ? <DeferredCode url={active.promptUrl} prose />
          : <pre translate="no" className="max-h-64 overflow-y-auto p-4 font-sans text-[13px] leading-6 whitespace-pre-wrap">{active.prompt}</pre>}
      </div>
    </section>
  );
}
