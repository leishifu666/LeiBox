"use client";

import Link from "next/link";
import { useLanguage } from "@/components/common/language-provider";
import { DocsNavList } from "@/components/docs/docs-sidebar";

export function DocsMobileNav({ close }: { close: () => void }) {
  const { t } = useLanguage();
  return (
    <nav className="docs-mobile-list" aria-label={t("Docs")}>
      <Link href="/" onClick={close}>{t("Home")}</Link>
      <DocsNavList onNavigate={close} />
      <div>
        <Link href="/#faq-heading" onClick={close}>{t("FAQ")}</Link>
        <Link href="/copyright" onClick={close}>{t("Sources and permissions")}</Link>
        <Link href="/privacy" onClick={close}>{t("Privacy")}</Link>
      </div>
    </nav>
  );
}
