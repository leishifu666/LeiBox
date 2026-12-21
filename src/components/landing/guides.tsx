import Link from "next/link";
import { ArrowRight, Box, CodeXml, Sparkles } from "lucide-react";
import { T } from "@/components/common/language-provider";
import { Reveal } from "./reveal";

const guides = [
  { href: "/docs/installation", label: "Installation", icon: Box, title: "Install a component" },
  { href: "/docs/rendering", label: "Rendering", icon: CodeXml, title: "Choose a renderer" },
  { href: "/docs/mcp", label: "AI integration", icon: Sparkles, title: "Use LeiBox with AI" },
];

export function Guides() {
  return (
    <section className="landing-section guides" aria-labelledby="guides-heading">
      <Reveal className="section-line">
        <h2 className="landing-heading" id="guides-heading"><T>Guides</T></h2>
        <Link className="section-link" href="/docs"><T>Docs</T><ArrowRight size={16} aria-hidden /></Link>
      </Reveal>
      <Reveal className="flow-width guide-grid" delay={180}>
        {guides.map(({ href, label, icon: Icon, title }) => (
          <Link href={href} key={href}>
            <div className="guide-cover" aria-hidden><Icon strokeWidth={1.6} /><T>{label}</T></div>
            <h3><T>{title}</T></h3>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
