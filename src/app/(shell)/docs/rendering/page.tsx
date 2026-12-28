import type { Metadata } from "next";
import { GuideActions } from "@/components/docs/guide-actions";
import { T } from "@/components/common/language-provider";
import { Footer } from "@/components/landing/footer";
export const metadata: Metadata = { title: "Rendering and previews", description: "LeiBox UI studies, source packages and learning-use permissions." };

export default function Page() {
  return (
    <article className="page-enter mx-auto w-full max-w-3xl">
      <div className="typeset typeset-docs">
        <h1><T>Rendering and previews</T></h1>
        <p><T>Components use DOM, SVG, Canvas 2D or WebGL. Check the component page for its requirements.</T></p>
        <h2><T>Live preview</T></h2>
        <p><T>Thumbnails show a still image. Open the component page to try it, view its source and learn how to integrate it.</T></p>
        <h2><T>Reduced motion</T></h2>
        <p><T>LeiBox respects your system’s reduced motion setting. Some demos also let you pause, replay or reset.</T></p>
        <GuideActions primary={{ href: "/components", label: "Browse components" }} />
      </div>
      <div className="mt-12 lg:mt-16"><Footer variant="docs" /></div>
    </article>
  );
}
