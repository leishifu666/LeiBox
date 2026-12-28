"use client";
import { T as TranslatedText, useLanguage } from "@/components/common/language-provider";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { play } from "cuelume";
import { Check, ChevronDown, FileText, LoaderCircle, Sparkles, SquareCode } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type Ref, type SVGProps } from "react";
import { MotionPackageDownloadButton, useMotionPackageDownload } from "@/components/docs/motion-package-download";
import type { CodeContent } from "@/lib/doc-asset-types";
import { loadDocAsset } from "@/lib/load-doc-asset";
import { copyText as writeCopyText } from "@/lib/copy-text";
import { cn } from "@/lib/utils";
import { siteUrl } from "@/lib/site-url";
import { MENU_POPUP_MOTION } from "@/lib/menu-popup-motion";
export interface StandaloneCopyContent { href: string; prompt?: string; promptUrl?: string; code: string; codeLabel: string; markdown: string; bundleUrl?: string }
interface CopyMenuProps { title: string; standalone: StandaloneCopyContent }
const copyFeedbackLabels = {
  copying: "Copying",
  copied: "Copied",
  failed: "Copy failed, try again",
};

function OpenAiIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.073zM13.2599 22.4301a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6455zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997z" />
    </svg>
  );
}

function ClaudeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" />
    </svg>
  );
}


const items = [
  { id: "prompt", label: "Copy prompt", icon: Sparkles },
  { id: "source", label: "Copy full code bundle", icon: SquareCode },
  { id: "markdown", label: "Copy page as markdown", icon: FileText },
  { id: "chatgpt", label: "Open in ChatGPT", icon: OpenAiIcon },
  { id: "claude", label: "Open in Claude", icon: ClaudeIcon },
] as const;
type ItemId = (typeof items)[number]["id"];
type Feedback = { id: ItemId; status: keyof typeof copyFeedbackLabels; bundleUrl?: string };

export function CopyMenu({ title, standalone }: CopyMenuProps) {
  const motionPackage = useMotionPackageDownload()?.active;
  const docsUrl = siteUrl(standalone.href);
  const promptUrl = motionPackage?.promptUrl ?? standalone.promptUrl;
  const aiPrompt = motionPackage?.prompt ?? standalone.prompt ?? `Help me use the ${title} example from LeiBox. Reference: ${docsUrl}${promptUrl ? `\nRead the complete recreation specification: ${siteUrl(promptUrl)}` : ""}`;
  const [open, setOpen] = useState(false);
  const bundleUrl = motionPackage?.bundleUrl ?? standalone.bundleUrl;
  const [copyFeedback, setFeedback] = useState<Feedback | null>(null);
  const feedback = copyFeedback?.bundleUrl === bundleUrl ? copyFeedback : null;
  const feedbackLabel = feedback?.id === "source" && feedback.status === "failed" && motionPackage
    ? "Copy failed, you can download the ZIP"
    : feedback ? copyFeedbackLabels[feedback.status] : "";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const copyInFlight = useRef(false);
  useEffect(() => {
    if (!open) return;
    const pointer = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", pointer); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", pointer); document.removeEventListener("keydown", key); };
  }, [open]);
  useEffect(() => {
    if (feedback?.status !== "copied") return;
    const timeout = setTimeout(() => {
      setFeedback(null);
      setOpen(false);
    }, 900);
    return () => clearTimeout(timeout);
  }, [feedback]);

  const copyItem = async (id: ItemId, getText: () => string | Promise<string>) => {
    copyInFlight.current = true;
    setFeedback({ id, status: "copying", bundleUrl });
    try {
      await writeCopyText(getText());
      setFeedback({ id, status: "copied", bundleUrl });
    } catch {
      setFeedback({ id, status: "failed", bundleUrl });
    } finally {
      copyInFlight.current = false;
    }
  };


  const source = async () => bundleUrl ? (await loadDocAsset<CodeContent>(bundleUrl)).source : standalone.code;
  const prompt = () => promptUrl ? loadDocAsset<CodeContent>(promptUrl).then(data => data.source) : motionPackage?.prompt ?? standalone.prompt ?? "";
  const handleSelect = (id: ItemId) => {
    if (id === "chatgpt" || id === "claude") {
      const url = id === "chatgpt" ? "https://chatgpt.com/?q=" : "https://claude.ai/new?q=";
      window.open(url + encodeURIComponent(aiPrompt), "_blank", "noopener,noreferrer");
      setOpen(false);
    } else {
      if (copyInFlight.current) return;
      const markdown = async () => {
        const [code, specification] = await Promise.all([source(), prompt()]);
        return code + "\n\n## Recreation prompt\n" + specification;
      };
      void copyItem(id, { prompt, source, markdown }[id]);
    }
    play("bloom");
  };

  return <CopyMenuView rootRef={rootRef} open={open} toggle={() => setOpen(prev => !prev)}
    onSelect={handleSelect} feedback={feedback} feedbackLabel={feedbackLabel} />;
}

// No action handlers, URLs or clipboard access are mounted in the guided preview.
export function CopyMenuPreview({ step }: { step: "closed" | "open" | "copied" }) {
  return <CopyMenuView open={step !== "closed"}
    feedback={step === "copied" ? { id: "prompt", status: "copied" } : null}
    feedbackLabel={step === "copied" ? copyFeedbackLabels.copied : ""} />;
}

function CopyMenuView({ rootRef, open, toggle, onSelect, feedback, feedbackLabel }: {
  rootRef?: Ref<HTMLDivElement>;
  open: boolean;
  toggle?: () => void;
  onSelect?: (id: ItemId) => void;
  feedback: Feedback | null;
  feedbackLabel: string;
}) {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--tile)] px-3 text-[13px] transition-colors duration-150 ease-out hover:bg-[var(--tile-hover)] active:bg-[var(--tile-hover)] aria-expanded:bg-[var(--tile-hover)] motion-reduce:transition-none"
      ><Sparkles size={14} aria-hidden /><TranslatedText>
        Copy for AI
        </TranslatedText><ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 transition-transform duration-150 ease-out motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={t("Copy for AI")}
            initial={
              shouldReduceMotion
                ? false
                : MENU_POPUP_MOTION.closed
            }
            animate={{ ...MENU_POPUP_MOTION.open, transition: shouldReduceMotion ? { duration: 0 } : MENU_POPUP_MOTION.enter }}
            exit={{ ...MENU_POPUP_MOTION.closed, transition: shouldReduceMotion ? { duration: 0 } : MENU_POPUP_MOTION.exit }}
            className="absolute right-0 top-full z-40 mt-2 grid w-56 gap-0.5 origin-top-right site-options"
          >
            {items.map((item) => {
              const status = feedback?.id === item.id ? feedback.status : undefined;
              const copying = status === "copying";
              const Icon = copying ? LoaderCircle : status === "copied" ? Check : item.icon;
              return (
                <Fragment key={item.id}>
                  <button
                    role="menuitem"
                    data-copy-item={item.id}
                    type="button"
                    aria-disabled={(feedback?.status === "copying" && item.id !== "chatgpt" && item.id !== "claude") || undefined}
                    onClick={onSelect && (() => onSelect(item.id))}
                    className="flex w-full cursor-pointer items-center gap-2.5 text-left aria-disabled:cursor-progress"
                  >
                    <Icon aria-hidden className={cn("size-4 shrink-0", copying && "motion-safe:animate-spin")} />
                    <TranslatedText>{status ? feedbackLabel : item.label}</TranslatedText>
                  </button>
                  {item.id === "source" && <MotionPackageDownloadButton menuItem preview={!onSelect} />}
                </Fragment>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <span role="status" className="sr-only">{t(feedbackLabel)}</span>
    </div>
  );
}
