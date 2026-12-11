"use client";

import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { turnGlassTheme, type GlassTheme } from "@/lib/liquid-glass/theme-turn";

export function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const changeTheme = useCallback((next: GlassTheme) => {
    flushSync(() => setTheme(next));
    // Finish colour transitions before paint, as the original site does.
    const swap = new ResizeObserver(() => {
      swap.disconnect();
      for (const animation of document.getAnimations()) {
        if (animation instanceof CSSTransition) animation.finish();
      }
    });
    swap.observe(document.documentElement);
  }, [setTheme]);
  const toggleTheme = useCallback((source?: HTMLElement) => {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    const control = source ?? Array.from(document.querySelectorAll<HTMLElement>("[data-theme-toggle]"))
      .find(element => element.getClientRects().length > 0);
    turnGlassTheme(next, control, () => changeTheme(next));
  }, [changeTheme]);
  return { resolvedTheme, toggleTheme, changeTheme };
}
