import { animate, motionValue, type MotionValue } from "motion/react";

const pressSpring = { type: "spring", mass: 1, stiffness: 1024, damping: 64 } as const;
const releaseSpring = { type: "spring", mass: 1, stiffness: 484, damping: 36 } as const;
// Critical damping keeps an edge return from scrolling back into the list.
const edgeSpring = { ...releaseSpring, damping: 44 };
const decayMs = 120;
const perspective = 1000;
const pressedZ = -26;
const glideStart = 100;
const glideFull = 260;

// A loop seeks its own playback clock. Keep input positions unwrapped so
// crossing the seam never changes the grab point or the estimated speed.
type Loop = { read: () => number; seek: (offset: number) => void };

export function enableRowDrag(
  row: HTMLDivElement, reduced: boolean, position: MotionValue<number>, loop?: Loop,
) {
  const depth = motionValue(0);
  let max = 0;
  let overshoot = 0;
  let pivot = 0;
  let grabOffset = 0;
  let halfWidth = 0;
  let cancelDrag: (() => void) | undefined;
  let dragged = false;
  const stopGlide = () => {
    delete row.dataset.gliding;
    if (overshoot) position.jump(row.scrollLeft);
    else position.stop();
  };

  // Project the strip as one plane. Edge resistance stays in screen coordinates.
  function paint() {
    const pull = overshoot / (2.5 + Math.abs(overshoot) / 72);
    const z = depth.get();
    row.style.transformOrigin = z ? `calc(50% + ${pivot}px) 50%` : "";
    row.style.transform = pull || z
      ? `translateX(${pull}px) perspective(${perspective}px) translateZ(${z}px)`
      : "";
  }
  depth.on("change", paint);
  const unsubscribe = position.on("change", value => {
    const left = loop ? value : Math.max(0, Math.min(max, value));
    if (loop) loop.seek(left);
    else row.scrollLeft = left;
    const excess = reduced ? 0 : left - value;
    if (cancelDrag && !reduced) {
      // The pivot travels with the grabbed content, excluding elastic overscroll.
      pivot = Math.max(-halfWidth, Math.min(halfWidth, grabOffset - left));
    } else if (excess === overshoot) return;
    overshoot = excess;
    paint();
  });

  function press(event: PointerEvent) {
    if (cancelDrag) return;
    dragged = false;
    if ((!loop && event.pointerType !== "mouse") || !event.isPrimary || event.button !== 0) return stopGlide();

    // A new grab takes over an in-flight glide or edge return where it is.
    if (!loop) {
      max = row.scrollWidth - row.clientWidth;
      row.scrollTo({ left: row.scrollLeft, behavior: "instant" });
    }
    row.dataset.grabbing = "";
    delete row.dataset.gliding;
    position.jump(loop ? loop.read() : row.scrollLeft - overshoot);
    const viewport = row.parentElement!.getBoundingClientRect();
    halfWidth = viewport.width / 2;
    // A re-grab during recovery must not jump to a new projection origin.
    if (!depth.get()) pivot = event.clientX - viewport.left - halfWidth;
    grabOffset = pivot + (loop ? position.get() : row.scrollLeft);
    const touch = event.pointerType === "touch";
    if (!reduced && !touch) animate(depth, pressedZ, pressSpring);

    let lastX = event.clientX;
    let lastTime = event.timeStamp;
    let velocity = 0;
    const gesture = new AbortController();
    const { signal } = gesture;

    function updatePosition(next: PointerEvent) {
      const dx = lastX - next.clientX;
      const left = position.get() + dx;
      position.set(reduced && !loop ? Math.max(0, Math.min(max, left)) : left);
      // Weight recent input by elapsed time, independent of mouse polling rate.
      const dt = Math.max(1, next.timeStamp - lastTime);
      const weight = 1 - Math.exp(-dt / 32);
      if (dx * velocity < 0) velocity = 0;
      velocity += (dx * 1000 / dt - velocity) * weight;
      lastX = next.clientX;
      lastTime = next.timeStamp;
    }

    function move(next: PointerEvent) {
      if (next.pointerId !== event.pointerId) return;
      if (!(next.buttons & 1)) return finish();
      if (!dragged) {
        if (Math.abs(lastX - next.clientX) < 6) return;
        // Leave ordinary link clicks alone until a horizontal drag is confirmed.
        row.setPointerCapture(next.pointerId);
        dragged = true;
        if (touch && !reduced) animate(depth, pressedZ, pressSpring);
        // A pointer-focused link must not keep either carousel paused after a drag.
        const focused = row.ownerDocument.activeElement;
        if (focused instanceof HTMLElement && row.contains(focused)) focused.blur();
      }
      updatePosition(next);
    }

    function finish(end?: PointerEvent) {
      if (end && end.pointerId !== event.pointerId) return;
      // Transferring implicit touch capture from the card bubbles a loss from that card.
      if (end?.type === "lostpointercapture" && end.target !== row) return;
      if (dragged && end?.type === "pointerup" && end.clientX !== lastX) updatePosition(end);
      gesture.abort();
      cancelDrag = undefined;
      if (row.hasPointerCapture(event.pointerId)) row.releasePointerCapture(event.pointerId);
      delete row.dataset.grabbing;
      if (reduced) return;
      animate(depth, 0, releaseSpring);
      if (overshoot) {
        animate(position, overshoot > 0 ? 0 : max, { ...edgeSpring, velocity: 0 });
        return;
      }
      if (!dragged || end?.type !== "pointerup") return;
      const idleMs = end.timeStamp - lastTime;
      velocity *= Math.exp(-Math.max(0, idleMs - 16) / 24);
      // Ease into inertia instead of jumping from a dead stop to a 20px glide.
      const t = Math.max(0, Math.min(1, (Math.abs(velocity) - glideStart) / (glideFull - glideStart)));
      velocity *= t * t * (3 - 2 * t);
      const power = decayMs / 1000;
      if (Math.abs(velocity) * power < .5) return;
      if (loop) row.dataset.gliding = "";
      animate(position, position.get() + velocity * power, {
        type: "inertia", velocity, power, timeConstant: decayMs,
        ...(loop ? { onComplete: () => { delete row.dataset.gliding; } } : { min: 0, max }),
        bounceStiffness: edgeSpring.stiffness, bounceDamping: edgeSpring.damping,
      });
    }

    cancelDrag = () => finish();
    window.addEventListener("pointermove", move, { signal });
    window.addEventListener("pointerup", finish, { signal });
    window.addEventListener("pointercancel", finish, { signal });
    window.addEventListener("blur", cancelDrag, { signal });
    row.addEventListener("lostpointercapture", finish, { signal });
  }

  function click(event: MouseEvent) {
    if (dragged && event.detail) event.preventDefault();
    dragged = false;
  }

  row.addEventListener("pointerdown", press);
  row.addEventListener("click", click, true);
  row.addEventListener("wheel", stopGlide, { passive: true });
  row.addEventListener("keydown", stopGlide);
  return () => {
    cancelDrag?.();
    unsubscribe();
    position.stop();
    delete row.dataset.gliding;
    depth.destroy();
    row.style.transformOrigin = "";
    row.style.transform = "";
    row.removeEventListener("pointerdown", press);
    row.removeEventListener("click", click, true);
    row.removeEventListener("wheel", stopGlide);
    row.removeEventListener("keydown", stopGlide);
  };
}
