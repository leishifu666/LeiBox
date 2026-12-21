"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/components/common/language-provider";

export function LanguageToggle() {
  const { locale, setLocale } = useLanguage();
  const label = locale === "zh" ? "Switch to English" : "切换为中文";
  return (
    <button type="button" data-language-toggle aria-label={label} lang={locale === "zh" ? "en" : "zh-CN"}
      onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
      className="language-switch">
      <Languages size={17} strokeWidth={1.8} aria-hidden />
      <span aria-hidden>{locale === "zh" ? "English" : "简体中文"}</span>
    </button>
  );
}
