import { T } from "@/components/common/language-provider";

/** Keep the restored local demo separate from upstream source distribution. */
export function OriginalEffectSource({ slug }: { slug: string }) {
  return (
    <section aria-labelledby="code">
      <h2 id="code"><T>Source and license</T></h2>
      <a href={`https://canvasui.dev/docs/components/${slug}`} target="_blank" rel="noreferrer"
        className="mt-3 inline-flex text-sm underline underline-offset-4">
        <T>Visit original author</T>
      </a>
    </section>
  );
}
