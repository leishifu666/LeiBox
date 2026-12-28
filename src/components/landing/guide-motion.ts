import { gsap } from "gsap";

// Keep positions relative to the equally wide tabs, including during a resize.
function moveSelection(tl: gsap.core.Timeline, tabs: HTMLElement[], start: number, from: number, to: number, at: number) {
  tl.to(".guide-selection", { xPercent: (to - start) * 100, duration: .34 }, at)
    .set(tabs[from], { color: "var(--ink-muted)", fontWeight: 500 }, at + .09)
    .set(tabs[to], { color: "var(--ink)", fontWeight: 600 }, at + .09);
}

function install(tl: gsap.core.Timeline, root: HTMLElement) {
  const tabs = Array.from(root.querySelectorAll<HTMLElement>(".guide-tabs span"));
  const commands = root.querySelectorAll(".guide-commands code");
  tabs.forEach((_, i) => {
    const next = (i + 1) % tabs.length;
    const at = .7 + i * 1.65;
    moveSelection(tl, tabs, 0, i, next, at);
    tl.to(commands[i], { y: -5, opacity: 0, duration: .13, ease: "power1.in" }, at)
      .fromTo(commands[next], { y: 5, opacity: 0 }, { y: 0, opacity: 1, immediateRender: false }, at + .13);
  });
  tl.to(".guide-copy svg:first-child", { scale: .55, opacity: 0, duration: .14 }, 2.95)
    .fromTo(".guide-copy svg:last-child", { scale: .5 }, { scale: 1, opacity: 1, ease: "back.out(2)" }, 3.06)
    .to(".guide-copy svg:last-child", { scale: .6, opacity: 0, duration: .14 }, 3.78)
    .to(".guide-copy svg:first-child", { scale: 1, opacity: 1 }, 3.9);
}

function render(tl: gsap.core.Timeline, root: HTMLElement) {
  const tabs = Array.from(root.querySelectorAll<HTMLElement>(".guide-render span"));
  let current = 1;
  for (const [target, at] of [[2, 1.28], [0, 3.36], [1, 5.36]]) {
    const duration = Math.abs(target - current) === 2 ? .72 : .52;
    tl.to(".guide-pointer", { xPercent: (target - 1) * 100, duration, ease: "power2.inOut" }, at - duration)
      .to(".guide-pointer", { y: -11, duration: duration / 2, yoyo: true, repeat: 1, ease: "sine.inOut" }, at - duration)
      .to(".guide-pointer svg", { scale: .77, duration: .11, yoyo: true, repeat: 1 }, at)
      .to(tabs[target].querySelector(":scope > svg"), { scale: .86, duration: .12, yoyo: true, repeat: 1 }, at + .05);
    moveSelection(tl, tabs, 1, current, target, at + .06);
    current = target;
  }
}

function prompt(tl: gsap.core.Timeline, root: HTMLElement) {
  const letters = root.querySelectorAll(".guide-input span");
  tl.set(letters, { display: "none" }, 0)
    .set(letters, { display: "inline", stagger: { amount: 1.44 } }, .24)
    .to(".guide-caret", { opacity: 0, yoyo: true, repeat: 1, duration: .2 }, 1.8)
    .to(".guide-send", { scale: .85, duration: .12, repeat: 1, yoyo: true }, 2.24)
    .to(".guide-prompt", { y: -10, opacity: 0, duration: .22, ease: "power2.in" }, 2.43)
    .to(".guide-thinking", { opacity: 1, duration: .12 }, 2.66)
    .to(".guide-thinking i", { y: -5, stagger: .12, yoyo: true, repeat: 1, duration: .24, ease: "sine.inOut" }, 2.7)
    .to(".guide-thinking", { opacity: 0, duration: .14 }, 3.42)
    .fromTo(".guide-result", { y: 10 }, { y: 0, opacity: 1, duration: .38 }, 3.56)
    .fromTo(".guide-result svg", { scale: 0 }, { scale: 1, ease: "back.out(2)" }, 3.86)
    .to(".guide-result", { opacity: 0, y: -6, duration: .22 }, 5.85)
    .set(letters, { display: "none" }, 6)
    .fromTo(".guide-prompt", { y: 6 }, { opacity: 1, y: 0, immediateRender: false }, 6.08);
}

const demos = { installation: install, rendering: render, ai: prompt };

export function createGuideMotion(root: HTMLElement, kind: keyof typeof demos) {
  const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "power3.out", duration: .28 } });
  gsap.context(() => demos[kind](tl, root), root);
  tl.repeatDelay(6.6 - tl.duration());
  return tl;
}
