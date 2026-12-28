"use client";

import { useEffect, useState } from "react";

import { PROJECT_REPO as REPO } from "@/lib/github";
import { useLanguage } from "@/components/common/language-provider";

const CACHE_KEY = `leibox:stars:${REPO}`;
const CACHE_TTL = 5 * 60 * 1000;

function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return `${n}`;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { value, time } = JSON.parse(raw) as { value: number; time: number };
    if (!Number.isSafeInteger(value) || value < 0 || !Number.isFinite(time)) return null;
    return { value, time };
  } catch {
    return null;
  }
}

function writeCache(value: number) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ value, time: Date.now() }),
    );
  } catch {}
}

let inflight: Promise<number | null> | null = null;
let nextAttemptAt = 0;
function deferRetry(headers = "") {
  const now = Date.now();
  // Only inspect headers exposed by CORS. Asking for a hidden header logs a browser error.
  const retryAfter = Number(headers.match(/^retry-after:\s*(\d+)/im)?.[1] ?? 0) * 1000;
  const resetAfter = Number(headers.match(/^x-ratelimit-reset:\s*(\d+)/im)?.[1] ?? 0) * 1000 - now;
  const delay = Math.max(60_000, retryAfter, resetAfter);
  nextAttemptAt = now + Math.min(delay, 60 * 60 * 1000);
}

function parseStarCount(text: string): number | null {
  try {
    const value: unknown = JSON.parse(text)?.stargazers_count;
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}

async function fetchStars(): Promise<number | null> {
  if (Date.now() < nextAttemptAt) return null;
  // An inspector can log a rejected window.fetch before the caller handles it.
  // Use loadend for this optional counter, including network errors and timeouts.
  inflight ??= new Promise<number | null>(resolve => {
    const request = new XMLHttpRequest();
    request.open("GET", `https://api.github.com/repos/${REPO}`);
    // Keep responseText readable for browser inspectors, even on failed requests.
    request.responseType = "text";
    request.timeout = 8_000;
    request.onloadend = () => {
      const value = request.status === 200 ? parseStarCount(request.responseText) : null;
      if (value !== null) {
        writeCache(value);
        resolve(value);
      } else {
        deferRetry(request.status >= 400 ? request.getAllResponseHeaders() : "");
        resolve(null);
      }
    };
    request.send();
  }).catch(() => {
    deferRetry();
    return null;
  }).finally(() => { inflight = null; });
  return inflight;
}

export function GitHubStars() {
  const { t } = useLanguage();
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const refresh = async () => {
      const cached = readCache();
      if (cached) setStars(cached.value);
      if (document.hidden || !navigator.onLine) return;
      const remaining = cached ? cached.time + CACHE_TTL - Date.now() : 0;
      if (remaining <= 0) {
        const fetched = await fetchStars();
        if (cancelled) return;
        if (fetched !== null) setStars(fetched);
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, remaining > 0 ? remaining : CACHE_TTL);
    };
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return (
    <a
      href={`https://github.com/${REPO}`}
      target="_blank"
      rel="noreferrer"
      aria-label={
        stars !== null
          ? `${t("LeiBox on GitHub")} · ${t("Star")} ${stars}`
          : t("LeiBox on GitHub")
      }
      className="group inline-flex h-8 items-center gap-2 rounded-full border border-border/70 px-2.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:border-border hover:text-foreground sm:px-3"
    >
      <svg aria-hidden viewBox="0 0 16 16" className="size-[15px] fill-current">
        <path d="M8 0c4.42 0 8 3.58 8 8a8.01 8.01 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A8.01 8.01 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
      </svg>
      <span className="hidden items-center gap-1 tabular-nums sm:inline-flex">
        {stars !== null ? `${t("Star")} ${formatStars(stars)}` : "GitHub"}
      </span>
    </a>
  );
}
