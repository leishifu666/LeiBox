import type { Metadata } from "next";
import { GuideActions } from "@/components/docs/guide-actions";
import { T } from "@/components/common/language-provider";
import { Footer } from "@/components/landing/footer";
import { CodeBlock } from "@/components/docs/code-block";
import { LEIBOX_SKILL_INSTALL_COMMAND } from "@/lib/leibox-skill";
export const metadata: Metadata = { title: "Installation and usage", description: "LeiBox UI studies, source packages and learning-use permissions." };

export default function Page() {
  return (
    <article className="page-enter mx-auto w-full max-w-3xl">
      <div className="typeset typeset-docs">
        <h1><T>Installation and usage</T></h1>
        <p><T>Install LeiBox Skill so your AI assistant can search for components and get source packages for your framework.</T></p>
        <h2><T>Install the LeiBox Skill</T></h2>
        <div><CodeBlock source={LEIBOX_SKILL_INSTALL_COMMAND} fileName="Terminal" /></div>
      </div>
      <div className="installation-steps flex flex-col justify-between">
        <div className="typeset typeset-docs">
          <h2 id="integrate-component" tabIndex={-1}><T>Integrate a component</T></h2>
          <p><T>Open a demo, choose your framework and check the license. Copy the complete source and install any missing dependencies.</T></p>
          <p><T>Test rendering, interactions and keyboard controls in your project. Check that resources are released on unmount.</T></p>
          <GuideActions primary={{ href: "/components", label: "Browse components" }} />
        </div>
        <div className="mt-12 lg:mt-16"><Footer variant="docs" /></div>
      </div>
    </article>
  );
}
