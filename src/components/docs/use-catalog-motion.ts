import { useLayoutEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const easeOut = "cubic-bezier(.33, 1, .68, 1)";

type Positions = Map<HTMLElement, { box: DOMRect; caption?: DOMRect; opacity?: string }>;

function inView(rect: DOMRect, viewport?: DOMRect) {
  return rect.bottom > (viewport?.top ?? 0) && rect.top < (viewport?.bottom ?? window.innerHeight);
}

function positions(root: HTMLElement, viewport?: DOMRect, before?: Positions) {
  const bounds: Positions = new Map();
  const selector = viewport ? '[role="option"] > :first-child' : "[data-component-card] > div:first-child";
  for (const preview of root.querySelectorAll<HTMLElement>(selector)) {
    const box = preview.getBoundingClientRect();
    if (!inView(box, viewport) && !before?.has(preview)) continue;
    if (!before && getComputedStyle(preview).opacity === "0") continue;
    const caption = viewport && preview.nextElementSibling;
    bounds.set(preview, {
      box,
      caption: caption?.getBoundingClientRect(),
      opacity: caption && !before ? getComputedStyle(caption).opacity : undefined,
    });
  }
  return bounds;
}

// Make space vertically before folding columns into the list. On the way back
// spread the columns first so the thumbnails don't all cross through one point.
function layoutFrames(from: DOMRect, to: DOMRect, list: boolean, switching: boolean, visible: boolean) {
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  // The search thumbnails change aspect ratio between a row and a card.
  const ratioX = from.width / to.width;
  const ratioY = from.height / to.height;
  const start = `translate(${dx}px, ${dy}px) scale(${ratioX}, ${ratioY})`;
  if (!visible) return [{ transform: start, opacity: 1 }, { transform: start, opacity: 0 }];
  if (!switching) return [{ transform: start }, { transform: "none" }];
  const distance = Math.min(1, Math.hypot(dx, dy) / 100);
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const slow = t ** 2.3;
    const fast = 1 - (1 - t) ** 2.3;
    const width = ratioX + (1 - ratioX) * t;
    const height = ratioY + (1 - ratioY) * t;
    const inset = .135 * 4 * t * (1 - t) * distance;
    const x = dx * (1 - (list ? slow : fast)) + inset * width * to.width / 2;
    const y = dy * (1 - (list ? fast : slow)) + inset * height * to.height / 2;
    return { transform: `translate(${x}px, ${y}px) scale(${width * (1 - inset)}, ${height * (1 - inset)})` };
  });
}

export function useCatalogMotion(list: boolean, query: string, category: string | null, searchViewport?: RefObject<HTMLElement | null>) {
  const catalog = useRef<HTMLElement>(null);
  const root = searchViewport ?? catalog;
  const reduced = useReducedMotion();
  const previous = useRef<{ list: boolean; rects: Positions } | null>(null);

  function capture() {
    // Read the actual in-flight transform before React commits the new layout.
    if (!reduced && root.current) {
      previous.current = { list, rects: positions(root.current, searchViewport?.current?.getBoundingClientRect()) };
    }
  }

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = null;
    if (!before || reduced || !root.current) return;
    const switching = before.list !== list;
    const duration = switching ? 340 : 220;
    const animations: Animation[] = [];
    let slot = 0;
    const viewport = searchViewport?.current?.getBoundingClientRect();
    for (const [preview, { box: to, caption }] of positions(root.current, viewport, before.rects)) {
      const previousItem = before.rects.get(preview);
      const from = previousItem?.box;
      if (from && from.left === to.left && from.top === to.top && from.width === to.width && from.height === to.height) continue;
      const visible = inView(to, viewport);
      const frames = from
        ? layoutFrames(from, to, list, switching, visible)
        : [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }];
      if (!visible) {
        animations.push(preview.animate(frames, { duration: 110, easing: easeOut }));
        continue;
      }
      // Longer paths cross the caption later. Hold the text until its thumbnail clears it.
      const travel = from ? Math.hypot(from.left - to.left, from.top - to.top) : 0;
      const offset = switching ? 180 + Math.min(80, travel / 4) : before.rects.size ? 100 : 0;
      const delay = switching ? Math.min(slot++, 4) * 16 : 0;
      const reveal = { duration: Math.max(130, duration - offset), delay: delay + offset, easing: easeOut, fill: "backwards" as const };
      // A moving thumbnail must receive its own click above neighbouring stretched links.
      animations.push(from
        ? preview.animate(frames.map(frame => ({ ...frame, zIndex: 1 })), { ...reveal, duration, delay })
        : preview.animate(frames, reveal));
      const copy = preview.nextElementSibling!;
      if (caption && previousItem?.caption) {
        const dx = previousItem.caption.left - caption.left;
        const dy = previousItem.caption.top - caption.top;
        // Keep titles legible on both ends, hiding them only while thumbnails cross.
        animations.push(copy.animate([
          { transform: `translate(${dx}px, ${dy}px)`, opacity: previousItem.opacity },
          { opacity: 0, offset: .28 },
          { opacity: 0, offset: .93 },
          { transform: "none", opacity: 1 },
        ], { ...reveal, duration, delay }));
        if (list) {
          const row = preview.parentElement!;
          if (row.matches('[aria-selected="true"]')) {
            animations.push(row.animate([{ backgroundColor: "transparent" }, {}], reveal));
          }
          for (const extra of [copy.querySelector("small"), copy.nextElementSibling]) {
            if (extra) animations.push(extra.animate([{ opacity: 0 }, { opacity: 1 }], reveal));
          }
        }
      } else {
        animations.push(copy.animate([{ opacity: 0 }, { opacity: 1 }], reveal));
      }
    }
    const cancel = () => animations.forEach(animation => animation.cancel());
    window.addEventListener("resize", cancel, { once: true });
    return () => {
      window.removeEventListener("resize", cancel);
      cancel();
    };
  }, [list, query, category, reduced, root, searchViewport]);

  return { root, capture };
}
