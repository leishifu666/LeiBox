import { motionDocuments } from "./motion-document";
import { hasNativeMotionDetail, siteMotionUrl } from "./site-motion";

const selector = "[data-component-card], [data-doc-nav]";
const windowMs = 1500;
const dedupeMs = 30000;

export function saveDataEnabled() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}

// Next's router.prefetch returns void. Limit starts in a rolling window, and
// retry only the most recent intent if the pointer is still on that item.
export function watchComponentNavigation(pathname: string, prefetch: (href: string) => void, opening: () => boolean) {
  const warmed = new Map<string, number>();
  const starts: number[] = [];
  const controller = new AbortController();
  const { signal } = controller;
  let intentTimer: number | undefined;
  let mobileTimer: number | undefined;
  let pending: Element | null = null;

  function target(event: Event) {
    return event.target instanceof Element ? event.target.closest(selector) : null;
  }
  function destination(item: Element) {
    return item.getAttribute("data-component-card") ?? item.getAttribute("data-doc-nav");
  }
  function cancelIntent() {
    window.clearTimeout(intentTimer);
    pending = null;
  }
  function warm(item: Element) {
    const href = destination(item);
    if (!item.isConnected || document.hidden || opening() || saveDataEnabled() || !href || href === pathname ||
        !(href === "/docs" || href.startsWith("/docs/"))) return;
    const now = performance.now();
    for (const [key, time] of warmed) if (now - time >= dedupeMs) warmed.delete(key);
    if (warmed.has(href)) return;
    while (starts.length && now - starts[0] >= windowMs) starts.shift();
    if (starts.length >= 2) {
      if (pending === item) intentTimer = window.setTimeout(() => warm(item), Math.ceil(starts[0] + windowMs - now));
      return;
    }
    starts.push(now);
    warmed.set(href, now);
    prefetch(href);
  }
  function intent(event: PointerEvent | FocusEvent) {
    const item = target(event);
    if (!item || (event.relatedTarget instanceof Node && item.contains(event.relatedTarget))) return;
    if (event instanceof PointerEvent && (event.pointerType === "touch" || item.hasAttribute("data-component-home-card"))) return;
    cancelIntent();
    pending = item;
    intentTimer = window.setTimeout(() => warm(item), 100);
  }
  function leave(event: PointerEvent | FocusEvent) {
    if (pending && target(event) === pending && !(event.relatedTarget instanceof Node && pending.contains(event.relatedTarget))) cancelIntent();
  }
  function prepare(event: MouseEvent | KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event instanceof KeyboardEvent ? event.key !== "Enter" || event.repeat : event.button !== 0) return;
    // Touch scrolling starts with pointerdown too. Wait for a confirmed tap.
    if (event.type === "pointerdown" && event instanceof PointerEvent && event.pointerType === "touch") return;
    const item = target(event);
    if (!item) return;
    cancelIntent();
    window.clearTimeout(mobileTimer);
    const href = destination(item);
    const slug = href?.match(/^\/docs\/animations\/([a-z0-9-]+)$/)?.[1];
    if (!slug || href === pathname || hasNativeMotionDetail(slug)) return;
    if (event.type !== "click" && saveDataEnabled()) return;
    motionDocuments.prepareNavigation(siteMotionUrl(slug));
  }

  document.addEventListener("pointerover", intent, { signal });
  document.addEventListener("pointerout", leave, { signal });
  document.addEventListener("focusin", intent, { signal });
  document.addEventListener("focusout", leave, { signal });
  document.addEventListener("pointerdown", prepare, { capture: true, signal });
  document.addEventListener("keydown", prepare, { capture: true, signal });
  document.addEventListener("click", prepare, { capture: true, signal });
  if (pathname === "/components" && !window.matchMedia("(hover: hover)").matches && !saveDataEnabled()) {
    mobileTimer = window.setTimeout(() => {
      for (const card of document.querySelectorAll("[data-component-card]")) {
        const rect = card.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight && card.querySelector("img")?.complete) warm(card);
        if (starts.length >= 2) break;
      }
    }, 1200);
  }
  return () => {
    controller.abort();
    cancelIntent();
    window.clearTimeout(mobileTimer);
  };
}
