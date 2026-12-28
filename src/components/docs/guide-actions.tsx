import Link from "next/link";
import { T } from "@/components/common/language-provider";
import { SoftArrow } from "@/components/landing/soft-arrow";

type GuideLink = { href: string; label: string };

export function GuideActions({ primary, secondary }: { primary?: GuideLink; secondary?: GuideLink }) {
  return (
    <div className="guide-actions">
      {primary && (
        <Link href={primary.href} className="primary-action">
          <T>{primary.label}</T><SoftArrow />
        </Link>
      )}
      {secondary && <Link href={secondary.href}><T>{secondary.label}</T></Link>}
    </div>
  );
}
