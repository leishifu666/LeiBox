"use client";

import { Mail } from "lucide-react";
import { useSyncExternalStore } from "react";

import { useLanguage } from "@/components/common/language-provider";
import { cn } from "@/lib/utils";

let contactOpen = false;
let contactTrigger: HTMLElement | null = null;
const listeners = new Set<() => void>();

export function setContactOpen(next: boolean, trigger?: HTMLElement) {
  if (next) contactTrigger = trigger ?? null;
  contactOpen = next;
  listeners.forEach((listener) => listener());
}

export function getContactTrigger() {
  return contactTrigger;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useContactOpen() {
  return useSyncExternalStore(subscribe, () => contactOpen, () => false);
}

export function ContactButton({ className }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      aria-label={t("Contact and submissions")}
      title={t("Contact and submissions")}
      aria-haspopup="dialog"
      data-contact-trigger="header"
      onClick={(event) => setContactOpen(true, event.currentTarget)}
      className={cn("site-tool", className)}
    >
      <Mail aria-hidden size={17} />
    </button>
  );
}
