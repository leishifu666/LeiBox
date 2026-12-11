"use client";

import { useState } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import { T, useLanguage } from "@/components/common/language-provider";
import { MotionDemoFrame } from "./component-doc-chrome";
import MenuBasic from "@/lib/liquid-glass/demos/glass-menu-basic";
import MenuSides from "@/lib/liquid-glass/demos/glass-menu-sides";
import MenuOptions from "@/lib/liquid-glass/demos/glass-menu-options";
import ButtonGroup from "@/lib/liquid-glass/demos/glass-button-group-basic";
import ToastBasic from "@/lib/liquid-glass/demos/glass-toast-basic";
import ToastTypes from "@/lib/liquid-glass/demos/glass-toast-types";
import ToastCustom from "@/lib/liquid-glass/demos/glass-toast-custom";
import { GlassThemeToggle } from "@/components/liquid-glass/glass-theme-toggle";
import { useThemeToggle } from "@/hooks/use-theme-toggle";

function ThemeDemo() {
  const { resolvedTheme, changeTheme } = useThemeToggle();
  const { t } = useLanguage();
  const dark = resolvedTheme === 'dark';
  return <div className="flex flex-col items-center gap-8 text-center">
    <p className="text-3xl font-semibold tracking-tight">{t(dark ? 'Night mode' : 'Day mode')}</p>
    <GlassThemeToggle theme={dark?'dark':'light'} onThemeChange={changeTheme} className="size-14 border border-border [&_svg]:size-6" aria-label={t(dark?'Switch to light mode':'Switch to dark mode')} />
  </div>;
}

const demos = {
  "liquid-glass-theme-toggle": [{id:'glass-theme-toggle-basic',Component:ThemeDemo}],
  "liquid-glass-menu": [
    { id: "glass-menu-basic", Component: MenuBasic },
    { id: "glass-menu-sides", Component: MenuSides },
    { id: "glass-menu-options", Component: MenuOptions },
    { id: "glass-button-group-basic", Component: ButtonGroup },
  ],
  "liquid-glass-toast": [
    { id: "glass-toast-basic", Component: ToastBasic },
    { id: "glass-toast-types", Component: ToastTypes },
    { id: "glass-toast-custom", Component: ToastCustom },
  ],
};

export type NativeGlassSlug = keyof typeof demos;

/** Popovers and page-wide ripples use the document's real viewport, like the original docs. */
export default function LiquidGlassNativePreview({ slug }: { slug: NativeGlassSlug }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const [version, setVersion] = useState(0);
  const options = demos[slug];
  const { Component } = options[selected];
  return <div data-liquid-glass-native={slug}>
    <MotionDemoFrame width={800} height={480} responsive borderless>
      <div className="relative flex h-full items-center justify-center bg-[#ececee] px-4 pt-8 dark:bg-[#121315]">
        {options.length > 1 && <select aria-label={t("Example")} value={selected} onChange={event => setSelected(Number(event.target.value))}
          className="absolute top-2 right-2 z-10 max-w-[calc(100%_-_16px)] rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground">
          {options.map(({ id }, index) => <option key={id} value={index}>{id}</option>)}
        </select>}
        <Component key={`${selected}:${version}`} />
      </div>
    </MotionDemoFrame>
    <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
      <button type="button" onClick={() => setVersion(value => value + 1)} className="inline-flex items-center gap-1.5 rounded px-1 py-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"><RotateCcw aria-hidden className="size-3.5" /><T>Reset demo</T></button>
      <a href={`/motion/${slug}.html`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded px-1 py-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"><ExternalLink aria-hidden className="size-3.5" /><T>Open full preview</T></a>
    </div>
  </div>;
}
