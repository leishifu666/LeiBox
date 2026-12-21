import siteAssets from '@/data/site-motion.json';
const FONT_STYLESHEET_ID = "leibox-chinese-fonts";
const FONT_STYLESHEET_URL = siteAssets.chineseFontStylesheet;
const FONT_QUIET_PERIOD_MS = 15_000;

type FontConnection = EventTarget & {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
};

/** UI glyphs ship with globals.css. Defer only the extra characters for user input. */
export function loadChineseFonts(document: Document): () => void {
  const window = document.defaultView;
  if (!window || document.getElementById(FONT_STYLESHEET_ID)) return () => {};
  const connection = (window.navigator as Navigator & { connection?: FontConnection }).connection;
  let timer: number | undefined;
  let idle: number | undefined;
  let disposed = false;
  const activityEvents = ["pointerdown", "keydown", "scroll", "wheel", "touchstart"] as const;
  const canLoad = () => !disposed && document.readyState === "complete"
    && document.visibilityState !== "hidden" && window.navigator.onLine !== false
    && document.documentElement.dataset.locale === "zh"
    && !connection?.saveData
    && (!connection?.effectiveType || connection.effectiveType === "4g")
    && !(connection?.downlink !== undefined && connection.downlink < 5)
    && !(connection?.rtt !== undefined && connection.rtt > 150);
  const cancel = () => {
    window.clearTimeout(timer);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    timer = idle = undefined;
  };
  const cleanup = () => {
    disposed = true;
    cancel();
    activityEvents.forEach(event => window.removeEventListener(event, schedule));
    window.removeEventListener("load", schedule);
    window.removeEventListener("online", schedule);
    window.removeEventListener("offline", schedule);
    document.removeEventListener("visibilitychange", schedule);
    connection?.removeEventListener("change", schedule);
  };
  const attach = () => {
    if (!canLoad() || document.getElementById(FONT_STYLESHEET_ID)) return;
    const link = document.createElement("link");
    link.id = FONT_STYLESHEET_ID;
    link.rel = "stylesheet";
    link.href = FONT_STYLESHEET_URL;
    link.fetchPriority = "low";
    document.head.appendChild(link);
    cleanup();
  };
  const schedule = () => {
    cancel();
    if (!canLoad()) return;
    // No idle timeout: a busy main thread must never force this optional download.
    timer = window.setTimeout(() => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(attach);
      else attach();
    }, FONT_QUIET_PERIOD_MS);
  }
  activityEvents.forEach(event => window.addEventListener(event, schedule, { passive: true }));
  window.addEventListener("load", schedule);
  window.addEventListener("online", schedule);
  window.addEventListener("offline", schedule);
  document.addEventListener("visibilitychange", schedule);
  connection?.addEventListener("change", schedule);
  schedule();
  return cleanup;
}

// Resolve the locale before first paint so English visits skip the Chinese UI subset.
export const FONT_BOOTSTRAP_SCRIPT = `(function(){var locale="zh";try{locale=localStorage.getItem("leibox:locale")==="en"?"en":"zh";}catch{}document.documentElement.lang=locale==="en"?"en":"zh-CN";document.documentElement.dataset.locale=locale;})();`;
