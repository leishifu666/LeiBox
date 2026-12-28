export type Playback = "poster" | "playing" | "paused";

type Candidate = {
  interactive: boolean;
  ratio: number;
  priority: number;
  autoplay: boolean;
  setPlayback: (state: Playback) => void;
};

// Hover previews share a player. Interactive embeds stay live side by side.
const autoplayRatio = .55;
const cards = new Map<Element, Candidate>();
let observer: IntersectionObserver | undefined;
let reduced: MediaQueryList | undefined;
let current: Candidate | undefined;
let settle: number | undefined;
let release: number | undefined;
let pending: number | undefined;

function select(next?: Candidate) {
  window.clearTimeout(release);
  if (current !== next) current?.setPlayback("poster");
  current = next;
  current?.setPlayback("playing");
}

function choose() {
  if (document.hidden || reduced?.matches || settle !== undefined) return;
  let best: Candidate | undefined;
  for (const card of cards.values()) {
    if (card.interactive) {
      // Keep an active demo and its state until the whole scene leaves the viewport.
      if (card.ratio >= autoplayRatio) card.setPlayback("playing");
      else if (!card.ratio) card.setPlayback("poster");
      continue;
    }
    if (!card.ratio || (!card.priority && (!card.autoplay || card.ratio < autoplayRatio))) continue;
    if (!best || card.priority > best.priority ||
        (card.priority === best.priority && card.ratio > best.ratio)) best = card;
  }
  select(best);
}

function schedule() {
  // Don't start the next iframe between an outgoing card's cleanup and
  // the incoming card's visibility notification in the same frame.
  if (pending !== undefined || settle !== undefined || document.hidden) return;
  pending = requestAnimationFrame(() => {
    pending = undefined;
    choose();
  });
}

function onScroll(event: Event) {
  if (event.target !== document &&
      !(event.target instanceof Element && event.target.matches(".example-strip"))) return;
  if (settle === undefined && current) {
    current.setPlayback("paused");
    // A small wheel correction can reuse the painted iframe. Long scrolls
    // release it even if no further intersection thresholds are crossed.
    release = window.setTimeout(() => select(), 450);
  }
  window.clearTimeout(settle);
  settle = window.setTimeout(() => {
    settle = undefined;
    choose();
  }, 250);
}

function onVisibility() {
  if (document.hidden || reduced?.matches) {
    select();
    for (const card of cards.values()) if (card.interactive) card.setPlayback("poster");
  } else schedule();
}

export function observePreview(element: HTMLElement, setPlayback: Candidate["setPlayback"], interactive = false) {
  if (!observer) {
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
    reduced.addEventListener("change", onVisibility);
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = cards.get(entry.target);
        if (card) card.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
      }
      schedule();
    }, { threshold: [0, .01, autoplayRatio, .8, .98] });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onVisibility);
  }
  // Story scenes are deliberately oversized and cropped inside the artwork.
  const target = element.closest(".example-art") ?? element;
  const card: Candidate = { interactive, ratio: 0, priority: 0, autoplay: false, setPlayback };
  cards.set(target, card);
  observer.observe(target);
  return {
    update(autoplay: boolean, priority: number) {
      card.autoplay = autoplay;
      card.priority = priority;
      if (card === current && !autoplay && !priority) select();
      schedule();
    },
    disconnect() {
      observer?.unobserve(target);
      cards.delete(target);
      if (card === current) {
        select();
        schedule();
      }
      if (cards.size) return;
      observer?.disconnect();
      observer = undefined;
      reduced?.removeEventListener("change", onVisibility);
      reduced = undefined;
      document.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(settle);
      settle = undefined;
      if (pending !== undefined) cancelAnimationFrame(pending);
      pending = undefined;
    },
  };
}
