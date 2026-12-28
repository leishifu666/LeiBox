"use client";

import { Popover } from "@base-ui/react/popover";
import { CircleHelp, Keyboard, Maximize2, RotateCcw } from "lucide-react";
import { T, useLanguage } from "@/components/common/language-provider";
import { MENU_POPUP_STYLE } from "@/lib/menu-popup-motion";
import styles from "@/components/ui/menu-popup.module.css";

export function DemoControls({ href, reset, instructions, languageMenu = false }: {
  href: string;
  reset: () => void;
  instructions?: string;
  languageMenu?: boolean;
}) {
  const { t } = useLanguage();
  const label = t(languageMenu ? "Keyboard controls" : "Interaction tips");
  const Icon = languageMenu ? Keyboard : CircleHelp;
  return (
    <div className="demo-controls">
      <button type="button" onClick={reset}><RotateCcw size={14} aria-hidden /><T>Reset</T></button>
      <a href={href} target="_blank" rel="noreferrer"><Maximize2 size={14} aria-hidden /><T>Full preview</T></a>
      {(languageMenu || instructions) && (
        <Popover.Root>
          <Popover.Trigger className="demo-help" aria-label={label}><Icon size={17} aria-hidden /></Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner side="top" align="end" sideOffset={8} className="z-50">
              <Popover.Popup aria-label={label} style={MENU_POPUP_STYLE}
                className={`${styles.popup} site-options max-w-[min(320px,86vw)] origin-[var(--transform-origin)] text-[13px] text-[var(--ink)]`}>
                {languageMenu ? (
                  <dl className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 p-2">
                    <dt><T>Browse languages</T></dt><dd><kbd>↑</kbd> <kbd>↓</kbd></dd>
                    <dt><T>Choose language</T></dt><dd><kbd>Enter</kbd></dd>
                    <dt><T>Close</T></dt><dd><kbd>Esc</kbd></dd>
                  </dl>
                ) : <p className="p-2 leading-6"><T>{instructions!}</T></p>}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
    </div>
  );
}
