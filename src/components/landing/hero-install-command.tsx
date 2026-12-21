import { CopyButton } from "@/components/docs/copy-button";
import { LEIBOX_SKILL_INSTALL_COMMAND } from "@/lib/leibox-skill";

export function HeroInstallCommand() {
  return (
    <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-2">
      <code className="min-w-0 font-mono text-[11px] leading-5 tracking-tight whitespace-normal [overflow-wrap:anywhere] sm:text-[12px] sm:leading-6">
        {LEIBOX_SKILL_INSTALL_COMMAND}
      </code>
      <CopyButton text={LEIBOX_SKILL_INSTALL_COMMAND} className="shrink-0 text-muted-foreground hover:text-foreground" />
    </div>
  );
}
