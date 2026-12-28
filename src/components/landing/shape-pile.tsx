import { useEffect } from "react";
import { useDemoActivity } from "./demo-panel";
import styles from "./submission.module.css";

// Rest positions in the 1,376 × 420 design. The rotated SVGs include transparent corners.
const shapes = [
  ["smile", 355, 360, 120, 59],
  ["sun", 493, 347, 146, 72],
  ["code", 691, 338, 288, 101],
  ["flower", 636, 176, 158, 74],
  ["pointer", 834, 159, 223, 85],
  ["globe", 912, 323, 194, 96],
  ["spring", 1083, 326, 230, 70],
  ["spark", 1038, 153, 186, 65],
  ["box", 1261, 313, 280, 93],
  ["wave", 1239, 116, 182, 65],
] as const;

const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(n, limit));

export function ShapePile() {
  const { ref, active } = useDemoActivity();
  useEffect(() => {
    const stage = ref.current;
    if (!stage || !active) return;
    const pieces = shapes.map(([, x, y, , radius], i) => ({
      node: stage.children[i] as HTMLElement, x, y, radius,
      dx: 0, dy: -Math.min(y, 145), vx: 0, vy: 0, tilt: (i % 2 ? 1 : -1) * 18,
    }));
    const pointer = { x: -500, y: -500 };
    let drag: { piece: typeof pieces[number]; id: number; x: number; y: number } | undefined;

    function move(event: PointerEvent) {
      if (!stage || (drag && drag.id !== event.pointerId)) return;
      const rect = stage.getBoundingClientRect();
      pointer.x = 266 + (event.clientX - rect.left) * 1110 / rect.width;
      pointer.y = (event.clientY - rect.top) * 420 / rect.height;
    }
    function down(event: PointerEvent) {
      const piece = pieces.find(p => p.node === event.target);
      if (!piece || drag || event.button !== 0) return;
      move(event);
      drag = { piece, id: event.pointerId, x: pointer.x - piece.dx, y: pointer.y - piece.dy };
      piece.node.setPointerCapture(event.pointerId);
      piece.node.style.zIndex = "1";
      piece.vy = -290;
    }
    function release(event: PointerEvent) {
      if (drag?.id === event.pointerId) {
        drag.piece.node.style.zIndex = "";
        drag = undefined;
      }
      if (!drag) pointer.x = -500;
    }
    const start = performance.now();
    let last = start, frame = 0;
    function animate(now: number) {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const time = (now - start) / 1000;
      pieces.forEach((p, i) => {
        if (time < i * .042 && !drag) return;
        const held = drag?.piece === p;
        // Anchor each piece to its original pile so it always settles back after a throw.
        let fx = -p.dx * 44, fy = -(p.dy + 2 + Math.sin(time * 1.6 + i) * 2) * 44;
        if (drag && held) {
          fx = (pointer.x - drag.x - p.dx) * 380;
          fy = (pointer.y - drag.y - p.dy) * 380;
        } else {
          const x = p.x + p.dx - pointer.x, y = p.y + p.dy - pointer.y;
          const d = Math.max(1, Math.hypot(x, y));
          const push = Math.max(0, 1 - d / (p.radius + 70)) ** 2 * 3400;
          fx += x / d * push;
          fy += y / d * push;
          for (const q of pieces) {
            if (p === q) continue;
            const dx = p.x + p.dx - q.x - q.dx, dy = p.y + p.dy - q.y - q.dy;
            const distance = Math.max(1, Math.hypot(dx, dy));
            const force = Math.max(0, p.radius + q.radius - distance) * 105;
            fx += dx / distance * force;
            fy += dy / distance * force;
          }
        }
        const damping = Math.exp(-dt * (held ? 24 : 7));
        p.vx = clamp((p.vx + fx * dt) * damping, 1250);
        p.vy = clamp((p.vy + fy * dt) * damping, 1250);
        p.dx += p.vx * dt;
        p.dy += p.vy * dt;
        const bottom = 420 - p.y - p.radius;
        if (p.dy > bottom) { p.dy = bottom; p.vy *= -.46; }
        p.dx = Math.max(266 + p.radius - p.x, Math.min(1376 - p.radius - p.x, p.dx));
        p.dy = Math.max(p.radius - p.y, p.dy);
        p.tilt += (clamp(p.vx * .047 + p.dx * .06, 32) - p.tilt) * dt * 7;
        p.node.style.transform = `translate(${p.dx * 50 / p.radius}%, ${p.dy * 50 / p.radius}%) rotate(${p.tilt}deg)`;
      });
      frame = requestAnimationFrame(animate);
    }
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("lostpointercapture", release);
    stage.addEventListener("pointerleave", release);
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("lostpointercapture", release);
      stage.removeEventListener("pointerleave", release);
      for (const p of pieces) { p.node.style.transform = ""; p.node.style.zIndex = ""; }
    };
  }, [active, ref]);

  return (
    <div ref={ref} aria-hidden className={styles.pile}>
      {shapes.map(([name, x, y, size, radius]) => (
        <span key={name} data-shape={name} style={{
          left: (x - 266 - radius) / 1110 * 100 + "%", top: (y - radius) / 420 * 100 + "%",
          width: radius * 2 / 1110 * 100 + "%",
        }}>
          <span style={{ width: size * 50 / radius + "%", backgroundImage: `url(/landing/contribute/${name}.svg)` }} />
        </span>
      ))}
    </div>
  );
}
