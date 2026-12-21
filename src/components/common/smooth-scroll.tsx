"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export function SmoothScroll() {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const root = document.documentElement;
    const scroll = new Lenis({
      // The root is h-full. The body grows when more content is revealed.
      content: document.body,
      autoRaf: true,
      lerp: 0.15,
      allowNestedScroll: true,
      virtualScroll: ({ event, deltaX, deltaY }) =>
        !event.defaultPrevented && !event.shiftKey && Math.abs(deltaY) > Math.abs(deltaX),
    });

    // Let native fragment links and Next navigation own their destination,
    // even if the user clicks in the last few frames of a wheel gesture.
    const onNavigate = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) scroll.reset();
    };
    document.addEventListener("click", onNavigate, true);

    // A dialog can open while the wheel is still coasting.
    const syncLock = () => {
      if (root.style.overflowY === "hidden") scroll.stop();
      else scroll.start();
    };
    const observer = new MutationObserver(syncLock);
    observer.observe(root, { attributes: true, attributeFilter: ["style"] });
    syncLock();
    return () => {
      document.removeEventListener("click", onNavigate, true);
      observer.disconnect();
      scroll.destroy();
    };
  }, [pathname, reduced]);

  return null;
}
