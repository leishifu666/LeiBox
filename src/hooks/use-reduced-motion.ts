"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const read = () => window.matchMedia(query).matches;
// Render the finished mark until the client knows whether it should animate.
const serverSnapshot = () => true;

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, read, serverSnapshot);
}
