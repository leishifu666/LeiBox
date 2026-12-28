import { useSyncExternalStore } from "react";

export const layouts = {
  "01": ["通栏字标", "Wordmark"],
  "02": ["问答导航", "FAQ"],
  "03": ["像素分界", "Pixels"],
  "04": ["年份回顶", "Year"],
  "05": ["雾山光环", "Halo"],
  "06": ["剧场叠字", "Theatre"],
  "07": ["点阵潮汐", "Dot tide"],
  original: ["原版", "Original"],
};
export type FooterLayout = keyof typeof layouts;

function readLayout() {
  const key = new URLSearchParams(window.location.search).get("footer");
  return key && Object.hasOwn(layouts, key) ? key as FooterLayout : null;
}

function subscribe(sync: () => void) {
  window.addEventListener("popstate", sync);
  window.addEventListener("footer-preview", sync);
  return () => {
    window.removeEventListener("popstate", sync);
    window.removeEventListener("footer-preview", sync);
  };
}

// Both the original FAQ slot and the preview footer use the same URL state.
export function useFooterLayout() {
  return useSyncExternalStore(subscribe, readLayout, () => null);
}
