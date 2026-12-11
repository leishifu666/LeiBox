"use client";

import type { ButtonHTMLAttributes } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoonStarIcon, Sun01Icon } from "@hugeicons/core-free-icons";
import { turnGlassTheme, warmThemeSweep, type GlassTheme } from "../../lib/liquid-glass/theme-turn";

export type GlassThemeToggleProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "onClick"> & {
  theme: GlassTheme;
  onThemeChange: (theme: GlassTheme) => void;
};

/** The original Liquid Glass site's theme button, with a controlled theme-provider callback. */
export function GlassThemeToggle({theme,onThemeChange,className="",onPointerEnter,onFocus,...props}:GlassThemeToggleProps) {
  const dark=theme==='dark';
  return <button type="button" data-theme-toggle aria-pressed={dark}
    aria-label={dark?'Switch to light mode':'Switch to dark mode'}
    onPointerEnter={event=>{warmThemeSweep();onPointerEnter?.(event)}}
    onFocus={event=>{warmThemeSweep();onFocus?.(event)}}
    onClick={event=>{const next=dark?'light':'dark';turnGlassTheme(next,event.currentTarget,()=>onThemeChange(next))}}
    className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-[0.96] motion-reduce:transition-none ${className}`} {...props}>
    <HugeiconsIcon aria-hidden icon={dark?MoonStarIcon:Sun01Icon} className="size-4" />
  </button>;
}
