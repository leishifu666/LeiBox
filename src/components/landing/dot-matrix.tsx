import { useEffect } from "react";
import { useDemoActivity } from "./demo-panel";

type Dot = { x: number; y: number; r: number; alpha: number; tone?: number };
type DotMatrixProps = {
  dots: Dot[];
  width: number;
  height: number;
  kind: "counter" | "wordmark";
  className?: string;
};

export function DotMatrix({ dots, width, height, kind, className }: DotMatrixProps) {
  const { ref, active, visible, reduced } = useDemoActivity<HTMLCanvasElement>();
  useEffect(() => {
    if (!visible) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const counter = kind === "counter";
    if (!canvas || !ctx || (counter && !active && !reduced)) return;

    const pointer = { x: 0, y: 0, inside: false };
    const focus = { x: 0, y: 0 };
    const pulse = { x: 0, y: 0, time: -Infinity };
    const start = performance.now();
    const speed = width * .0006;
    const reach = Math.hypot(width, height) + 48;
    let frame = 0, strength = 0, last = start;
    let dark = document.documentElement.classList.contains("dark");
    let ink = getComputedStyle(canvas).color;
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const draw = (now: number) => {
      frame = 0;
      // The slow sweep needs fewer paints than pointer and ripple feedback.
      if (counter && !strength && !pointer.inside && (now - pulse.time) * speed >= reach &&
          last !== start && now - last < 32) {
        schedule();
        return;
      }
      const t = (now - start) / 1000;
      const sweep = (t % 5.4) * 315 - 110;
      const colors = dark ? ["#d8d5ff", "#f8f8fa", "#a598ff"] : ["#302e69", "#1b1b1d", "#5740e8"];
      const target = Number(pointer.inside);
      const elapsed = Math.max(0, Math.min(40, now - last));
      const following = Math.hypot(pointer.x - focus.x, pointer.y - focus.y) > .1;
      const follow = counter || !following || !strength ? 1 : 1 - Math.exp(-elapsed / 38);
      focus.x += (pointer.x - focus.x) * follow;
      focus.y += (pointer.y - focus.y) * follow;
      strength += (target - strength) * (1 - Math.exp(-elapsed / 105));
      if (Math.abs(target - strength) < .002) strength = target;
      last = now;
      const distance = (now - pulse.time) * speed;
      ctx.clearRect(0, 0, width, height);
      for (const { x, y, r, tone = 1, alpha } of dots) {
        const dx = x - focus.x, dy = y - focus.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const push = 24 * strength * Math.max(0, 1 - d / 125) ** 2;
        const ripple = distance < reach ? Math.hypot(x - pulse.x, y - pulse.y) - distance : Infinity;
        const ring = Math.max(0, 1 - Math.abs(ripple) / 48) ** 2;
        const wave = !counter || reduced ? 0 : Math.max(0, 1 - Math.abs(x - sweep + (y - 196) * .28) / 115) ** 2;
        const reveal = !counter || reduced ? 1 : Math.max(0, Math.min(1, (t - x * .00088) * 4));
        // Ease the displacement at the outer rows so each circle stays whole.
        const radius = r * reveal * (1 + wave * .16 + ring * .24 - (counter ? 0 : push / 58));
        const edge = counter ? 1 : Math.min(1, (Math.min(x, width - x, y, height - y) - radius) / 32);
        ctx.globalAlpha = Math.min(1, alpha + wave * .19 + push / 34 + ring * .6) * reveal;
        ctx.fillStyle = counter ? colors[!tone && (push > 1 || ring > .05) ? 2 : tone] : ink;
        ctx.beginPath();
        ctx.arc(x + edge * push * dx / d, y + edge * (push * dy / d - wave * 5 - ring * 6),
          radius, 0, Math.PI * 2);
        ctx.fill();
      }
      if (active && (counter || following || strength !== target || distance < reach)) schedule();
    };
    function move(event: PointerEvent) {
      const rect = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) * width / rect.width;
      pointer.y = (event.clientY - rect.top) * height / rect.height;
      pointer.inside = true;
      schedule();
    }
    function leave() {
      pointer.inside = false;
      schedule();
    }
    function tap(event: PointerEvent) {
      move(event);
      Object.assign(pulse, { x: pointer.x, y: pointer.y, time: performance.now() });
    }
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(2, window.devicePixelRatio);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      cancelAnimationFrame(frame);
      draw(performance.now());
    });
    resize.observe(canvas);
    const theme = new MutationObserver(() => {
      if (dark === document.documentElement.classList.contains("dark")) return;
      dark = !dark;
      ink = getComputedStyle(canvas).color;
      schedule();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if (active) {
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerdown", tap);
      canvas.addEventListener("pointerleave", leave);
      canvas.addEventListener("pointercancel", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", tap);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, [ref, active, visible, reduced, dots, width, height, kind]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
