"use client";

import { ChoiceSelect } from "@/components/docs/choice-select";
import { CopyButton } from "@/components/docs/copy-button";
import { usePreference } from "@/hooks/use-preference";
import { PACKAGE_MANAGERS } from "@/lib/package-managers";

const MANAGER_IDS = PACKAGE_MANAGERS.map((manager) => manager.id);

export function DependencyTabs({ dependencies }: { dependencies: string[] }) {
  const [managerId, setManagerId] = usePreference("pm", "npm", MANAGER_IDS);
  const manager = PACKAGE_MANAGERS.find((m) => m.id === managerId) ?? PACKAGE_MANAGERS[0];
  const command = [manager.install, ...dependencies].join(" ");

  return (
    <div className="not-typeset overflow-hidden rounded-xl border border-border/60">
      <div className="flex items-center border-b border-border/60 bg-muted/40 px-2 py-1.5">
        <ChoiceSelect
          label="Package manager"
          variant="tabs"
          options={PACKAGE_MANAGERS}
          value={manager.id}
          onValueChange={setManagerId}
        />
      </div>
      <div className="flex items-center justify-between gap-3 py-1.5 pr-1.5 pl-4">
        <code className="min-w-0 text-[13px] break-words whitespace-pre-wrap text-foreground/90">
          {command}
        </code>
        <CopyButton text={command} />
      </div>
    </div>
  );
}
