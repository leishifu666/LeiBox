"use client";

import { T as TranslatedText, useLanguage } from "@/components/common/language-provider";
import { play } from "cuelume";
import { useState } from "react";

import { effectPortalContainer } from "@/components/common/effect-portal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface ChoiceOption<T extends string = string> {
  id: T;
  label: string;
}

export function ChoiceSelect<T extends string>({
  label,
  options,
  value,
  onValueChange,
  align,
  className,
  variant = "select",
}: {
  /** Accessible name for the control, e.g. "Framework". */
  label: string;
  options: readonly ChoiceOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Which trigger edge the popup hangs from. `"end"` for a right-flush row. */
  align?: "start" | "end";
  className?: string;
  /** Keep short choices visible, including on touch screens. */
  variant?: "select" | "tabs";
}) {
  // The trigger remounts when an effect wrapper flips between its native and
  // fallback DOM, so resolving from the current element stays accurate.
  const { t } = useLanguage();
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const container = effectPortalContainer(trigger);

  const select = (next: T) => {
    onValueChange(next);
    play("bloom");
  };

  if (variant === "tabs") {
    return (
      <div role="group" aria-label={t(label)} className={cn("flex w-full gap-1", className)}>
        {options.map(option => (
          <button key={option.id} type="button" aria-pressed={option.id === value}
            onClick={() => select(option.id)}
            className="h-10 flex-1 rounded-[var(--item-radius)] text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 aria-pressed:bg-background aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-sm sm:h-[30px] sm:flex-none sm:px-3">
            <TranslatedText>{option.label}</TranslatedText>
          </button>
        ))}
      </div>
    );
  }

  return (
    <Select<T>
      value={value}
      onValueChange={(next) => {
        if (next === null) return;
        select(next);
      }}
    >
      <SelectTrigger
        ref={setTrigger}
        aria-label={t(label)}
        className={cn(
          "my-1.5 min-w-0",
          className,
        )}
      >
        <SelectValue className="truncate">
          {(current: T | null) =>
            t(options.find((option) => option.id === current)?.label ?? label)
          }
        </SelectValue>
      </SelectTrigger>
      <SelectContent align={align} container={container}>
        {options.map((option) => (
          <SelectItem key={option.id} value={option.id}>
            <TranslatedText>{option.label}</TranslatedText>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
