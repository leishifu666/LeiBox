import { gsap } from "gsap";

const easing = "cubic-bezier(.33, 1, .68, 1)";

// The panel controller has already committed the selected tab and its copy
// payload when change() runs. Only animate that live content.
export function bindFrameworkMotion(root: HTMLElement) {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".lb-fw-tab"));
  const ink = root.querySelector<HTMLElement>(".lb-fw-ink")!;
  const code = root.querySelector<HTMLElement>("[data-lb-code]")!;
  const install = root.querySelector<HTMLElement>("[data-lb-install]")!;
  const lines = root.querySelector<HTMLElement>("[data-lb-lines-count]")!;
  let current = 0;
  let reveals: Animation[] = [];
  let commandHeight = install.offsetHeight;

  function positionInk() {
    // Commit the controller's end position once. Animate transform only, on
    // the same browser timeline as the code, instead of tweening layout width.
    gsap.killTweensOf(ink);
    const tab = tabs[current];
    gsap.set(ink, { x: tab.offsetLeft, width: tab.offsetWidth });
  }

  function settle() {
    reveals.forEach(animation => animation.cancel());
    reveals = [];
    commandHeight = install.offsetHeight;
    positionInk();
  }

  function change(index: number) {
    if (current === index) return;
    const direction = Math.sign(index - current);
    current = index;
    code.parentElement!.scrollTop = 0;
    if (root.dataset.panelActive !== "true") return settle();

    const previousInk = ink.getBoundingClientRect();
    const from = install.getAnimations().length ? install.offsetHeight : commandHeight;
    const interrupted = reveals.some(animation => animation.playState === "running");
    reveals.forEach(animation => animation.cancel());
    positionInk();
    const command = document.createElement("span");
    command.textContent = install.textContent;
    install.replaceChildren(command);
    commandHeight = install.offsetHeight;
    function reveal(target: HTMLElement, x: number, opacity: number, duration: number) {
      return target.animate([
        { opacity: interrupted ? .7 : opacity, transform: `translateX(${direction * x}px)` },
        { opacity: 1, transform: "none" },
      ], { duration, easing });
    }
    reveals = [reveal(code, 7, .35, 190), reveal(command, 4, .42, 160), reveal(lines, 0, .42, 190)];
    if (from !== commandHeight) {
      reveals.push(install.animate([{ height: `${from}px` }, { height: `${commandHeight}px` }], { duration: 190, easing }));
    }
    if (previousInk.width) {
      const x = tabs[index].offsetLeft;
      const dx = previousInk.left - ink.getBoundingClientRect().left;
      const ratio = previousInk.width / ink.offsetWidth;
      reveals.push(ink.animate([
        { transform: `translateX(${x + dx}px) scaleX(${ratio})` },
        { transform: `translateX(${x}px) scaleX(1)` },
      ], { duration: 210, easing }));
    }
    // Count from selection, even if nearby live previews delay the first paint.
    const start = document.timeline.currentTime;
    if (start !== null) reveals.forEach(animation => { animation.startTime = start; });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!(event.target instanceof HTMLButtonElement) || !tabs.includes(event.target)) return;
    if (event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next = event.key === "Home" ? tabs[0] : tabs[tabs.length - 1];
    next.focus({ preventScroll: true });
    if (next !== event.target) next.click();
  }

  const observer = new ResizeObserver(settle);
  observer.observe(ink.parentElement!);
  root.addEventListener("keydown", onKeyDown);
  return {
    change, settle,
    destroy() {
      root.removeEventListener("keydown", onKeyDown);
      observer.disconnect();
      reveals.forEach(animation => animation.cancel());
    },
  };
}
