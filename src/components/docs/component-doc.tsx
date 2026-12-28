import { T as TranslatedText } from "@/components/common/language-provider";

import type { ReactNode } from "react";
import Link from "next/link";

import { ApiReference, type ApiProp } from "@/components/docs/api-reference";
import type { CodeVariant } from "@/components/docs/code-tabs";
import { CopyMenu, type StandaloneCopyContent } from "@/components/docs/copy-menu";
import { ComponentDocHeader } from "@/components/docs/component-doc-chrome";
import { COMPONENT_CATALOG } from "@/data/component-catalog";
import type { MotionPackageRef } from "@/lib/doc-asset-types";
import { MotionInstallTabs, MotionCodeTabs, MotionPrompt } from "@/components/docs/motion-framework-tabs";
import { MotionPackageDownloadProvider } from "@/components/docs/motion-package-download";
import { cn } from "@/lib/utils";

export interface ComponentDocProps {
  title: string;
  description: string;
  /** Optional boxed demo. Omit when the whole page is the demo. */
  preview?: ReactNode;
  /** Optional extra content rendered before the Install section. */
  beforeInstall?: ReactNode;
  /** One entry per framework, pre-highlighted on the server. */
  variants: CodeVariant[];
  /** Registry item base name, e.g. "liquid" for /r/liquid-react.json. */
  installItem: string;
  /** Small tag chips shown under the description, e.g. ["html-in-canvas"]. */
  tags?: string[];
  /**
   * Show a warning above the demo when Chrome's HTML-in-Canvas flag is off.
   * Set this only for effects that don't render without the flag, not for
   * effects that degrade to a usable fallback.
   */
  requiresHtmlInCanvas?: boolean;
  /** Props table shown in the API reference section. */
  apiReference?: ApiProp[];
  /** Local sources use the same document layout without a registry install. */
  copyContent?: StandaloneCopyContent;
  code?: ReactNode;
  afterCode?: ReactNode;
  motionPackages?: MotionPackageRef[];
}

export async function ComponentDoc({
  title,
  description,
  preview,
  beforeInstall,
  installItem,
  tags,
  apiReference,
  copyContent,
  code,
  afterCode,
  motionPackages,
}: ComponentDocProps) {
  const content = (
    <article className="mx-auto w-full max-w-3xl" data-component-document={installItem}>
      <ComponentDocHeader
        slug={installItem}
        title={title}
        description={description}
        tags={tags}
        actions={copyContent ? <CopyMenu title={title} standalone={copyContent} /> : null}
      />

      {preview ? (
        <section className="mt-8" aria-label="Preview">
          <div data-component-demo-panel className="relative h-105 touch-none overflow-hidden rounded-xl border border-border/60 bg-background">
            {preview}
          </div>
        </section>
      ) : null}

      {beforeInstall}

      {motionPackages ? (
        <>
          <MotionInstallTabs packages={motionPackages} />
          <MotionCodeTabs packages={motionPackages} />
        </>
      ) : code}

      {afterCode}
      {motionPackages && <MotionPrompt packages={motionPackages} />}

      {apiReference && apiReference.length > 0 ? (
        <section className="mt-8" aria-label="API reference">
          <h2
            id="api-reference"
            className="scroll-mt-24 text-lg font-semibold tracking-[-0.01em]"
          ><TranslatedText>
            API reference
          </TranslatedText></h2>
          <div className="mt-3">
            <ApiReference props={apiReference} />
          </div>
        </section>
      ) : null}

      <ComponentPager slug={installItem} />
    </article>
  );
  return motionPackages
    ? <MotionPackageDownloadProvider packages={motionPackages}>{content}</MotionPackageDownloadProvider>
    : content;
}

function ComponentPager({ slug }: { slug: string }) {
  const entries = COMPONENT_CATALOG;
  const index = entries.findIndex((entry) => entry.href.endsWith(`/${slug}`));
  if (index === -1) return null;
  const prev = index > 0 ? entries[index - 1] : null;
  const next = index < entries.length - 1 ? entries[index + 1] : null;

  return (
    <nav
      aria-label="Component pagination"
      data-not-typeset
      className="mt-7 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2"
    >
      {prev ? <PagerLink entry={prev} direction="prev" /> : null}
      {next ? <PagerLink entry={next} direction="next" /> : null}
    </nav>
  );
}

function PagerLink({
  entry,
  direction,
}: {
  entry: { href: string; name: string };
  direction: "prev" | "next";
}) {
  const isPrev = direction === "prev";

  return (
    <Link prefetch={false}
      href={entry.href}
      rel={direction}
      className={cn(
        "flex min-w-0 items-center rounded-[15px] bg-[var(--tile)] px-4 py-3.5 transition-colors duration-150 hover:bg-[var(--tile-hover)] focus-visible:outline-2 focus-visible:outline-offset-2",
        !isPrev && "text-right sm:col-start-2",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-muted-foreground">
          <TranslatedText>{isPrev ? "Previous" : "Next"}</TranslatedText>
        </span>
        <span className="mt-0.5 block truncate text-sm font-medium text-foreground">
          <TranslatedText>{entry.name}</TranslatedText>
        </span>
      </span>
    </Link>
  );
}
