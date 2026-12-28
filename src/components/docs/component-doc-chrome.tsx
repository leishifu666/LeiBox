import { ArrowLeft, ArrowRight, ChevronLeft } from "lucide-react";
import { COMPONENT_CATALOG } from "@/data/component-catalog";
import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { T } from "@/components/common/language-provider";
import type { MotionDocLayout } from "@/lib/motion-doc-layout";

export function ComponentDocHeader({ slug, title, description, tags, actions }: {
  slug: string;
  title: string;
  description: string;
  tags?: string[];
  actions?: ReactNode;
}) {
  const index = COMPONENT_CATALOG.findIndex(entry => entry.href.endsWith(`/${slug}`));
  const prev = COMPONENT_CATALOG[index - 1];
  const next = index >= 0 ? COMPONENT_CATALOG[index + 1] : undefined;
  return (
    <>
      <Link href="/components" data-back-to-catalog prefetch={false}>
        <ChevronLeft size={16} absoluteStrokeWidth aria-hidden />
        <T>Back to components</T>
      </Link>
      <div className="component-heading">
        <h1><T>{title}</T></h1>
        <div className="component-actions">
          {actions}
          {prev && <Link href={prev.href} prefetch={false} rel="prev">
            <ArrowLeft size={16} aria-hidden /><span className="sr-only"><T>Previous</T> · <T>{prev.name}</T></span>
          </Link>}
          {next && <Link href={next.href} prefetch={false} rel="next">
            <ArrowRight size={16} aria-hidden /><span className="sr-only"><T>Next</T> · <T>{next.name}</T></span>
          </Link>}
        </div>
      </div>
      <p className="mt-3 text-base leading-6 text-muted-foreground">
        <T>{slug === "country-menu"
          ? "Switch languages at the bottom of the menu to see the text flip letter by letter and a landmark rise from the divider."
          : description}</T>
        {[...new Set(tags)].map(tag => <span className="sr-only" key={tag}> <T>{tag}</T></span>)}
      </p>
    </>
  );
}

export function MotionDemoSection({ children }: { children: ReactNode }) {
  return (
    <section className="component-preview-section" aria-label="Demo">
      <h2 id="demo" className="sr-only"><T>Demo</T></h2>
      <div className="component-demo">{children}</div>
    </section>
  );
}

export function MotionDemoFrame({ width, height, responsive, viewportRef, borderless = false, children }: Pick<MotionDocLayout, "width" | "height" | "responsive"> & {
  viewportRef?: Ref<HTMLDivElement>;
  borderless?: boolean;
  children: ReactNode;
}) {
  return (
    <div data-component-demo-panel className={borderless ? "overflow-hidden" : "overflow-hidden rounded-xl border border-border/60"}>
      <div
        ref={viewportRef}
        className="relative w-full overflow-hidden bg-white"
        style={responsive ? { height } : { aspectRatio: `${width} / ${height}`, maxHeight: height }}
      >
        {children}
      </div>
    </div>
  );
}
