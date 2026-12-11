"use client";

import { useSyncExternalStore } from "react";
import { GlassThemeToggle } from "@/components/liquid-glass/glass-theme-toggle";

import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { useLanguage } from "@/components/common/language-provider";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { t } = useLanguage();
  const { resolvedTheme, changeTheme } = useThemeToggle();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <GlassThemeToggle
      theme={isDark ? "dark" : "light"}
      onThemeChange={changeTheme}
      aria-label={t(isDark ? "Switch to light mode" : "Switch to dark mode")}
    />
  );
}
