import type { Metadata } from "next";
import { GuideActions } from "@/components/docs/guide-actions";
import { T } from "@/components/common/language-provider";
import { Footer } from "@/components/landing/footer";
export const metadata: Metadata = { title: "Introduction", description: "LeiBox UI studies, source packages and learning-use permissions." };

export default function Page() {
  return (
    <article className="page-enter mx-auto w-full max-w-3xl">
      <div className="typeset typeset-docs">
        <h1><T>Introduction</T></h1>
        <p><T>LeiBox collects interactive web components and animations.</T></p>
        <h2><T>Preview components</T></h2>
        <p><T>Open a demo and try clicking, dragging and hovering.</T></p>
        <GuideActions
          primary={{ href: "/components", label: "Browse all" }}
          secondary={{ href: "/docs/animations/glass-folder", label: "Glass Folder Cards" }}
        />
        <h2><T>Installation and usage</T></h2>
        <p><T>Use LeiBox Skill to find a source package for your framework.</T></p>
        <GuideActions
          primary={{ href: "/docs/installation", label: "Installation guide" }}
          secondary={{ href: "/docs/mcp", label: "AI integration" }}
        />
        <h2><T>Usage rights</T></h2>
        <p><T>Check the original license before reuse. A learning-use notice does not grant permission.</T></p>
        <GuideActions secondary={{ href: "/copyright", label: "Sources and permissions" }} />
      </div>
      <div className="mt-12 lg:mt-16"><Footer variant="docs" /></div>
    </article>
  );
}
