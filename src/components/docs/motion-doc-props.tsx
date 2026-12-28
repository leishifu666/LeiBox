import { INTERACTION_COMPONENTS } from "@/data/interaction-components";
import { getDocAssets } from "@/lib/doc-assets";
import { MotionUsage } from "@/components/docs/motion-framework-tabs";
import type { ComponentDocProps } from "@/components/docs/component-doc";

/** Feed local packages into the site's existing document component. */
export async function getMotionDocProps(slug: string): Promise<Pick<ComponentDocProps, "variants" | "copyContent" | "motionPackages" | "afterCode">> {
  const packages = getDocAssets().motion[slug];
  const first = packages[0];
  return {
    variants: [],
    copyContent: { href: INTERACTION_COMPONENTS.find(entry => entry.slug === slug)!.href, prompt: first.prompt, promptUrl: first.promptUrl, code: "", codeLabel: "Copy full code bundle", markdown: "", bundleUrl: first.bundleUrl },
    motionPackages: packages,
    afterCode: <MotionUsage packages={packages} />,
  };
}
