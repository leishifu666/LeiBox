import { useEffect } from "react";
import { useDemoActivity } from "./demo-panel";
import { leiBoxMarkPath } from "./morph-mark";
import styles from "./submission.module.css";

const rows = [[..."ASDFGHJKL;"], [..."ZXLEIBOX,."], ["ctrl", "alt", " ", "alt", "ctrl"]];

export function Keycaps() {
  const { ref, active } = useDemoActivity();
  useEffect(() => {
    const board = ref.current;
    if (!active || !board) return;
    const keys = Array.from(board.querySelectorAll<HTMLElement>("[data-key]"));
    const sequence = keys.filter(key => key.hasAttribute("data-letter") || key.dataset.key === " ");
    const timers = new Map<HTMLElement, number>();
    function press(key: HTMLElement) {
      clearTimeout(timers.get(key));
      key.dataset.pressed = "";
      timers.set(key, window.setTimeout(() => { delete key.dataset.pressed; }, 190));
    }
    let next = 0;
    let autoplay: number;
    function type() {
      press(sequence[next]);
      next = (next + 1) % sequence.length;
      autoplay = window.setTimeout(type, next === 0 ? 3300 : next === 6 ? 340 : 155);
    }
    function play(key: HTMLElement) {
      clearTimeout(autoplay);
      press(key);
      next = 0;
      autoplay = window.setTimeout(type, 3000);
    }
    function onKey(event: KeyboardEvent) {
      if (event.repeat || event.isComposing || event.metaKey || event.ctrlKey || event.altKey ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) return;
      const match = keys.find(key => key.hasAttribute("data-letter") && key.dataset.key === event.key.toUpperCase())
        ?? keys.find(key => key.dataset.key === event.key.toUpperCase());
      if (match) play(match);
    }
    function touch(event: PointerEvent) {
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-key")) play(event.target);
    }
    autoplay = window.setTimeout(type, 450);
    window.addEventListener("keydown", onKey);
    board.addEventListener("pointerover", touch);
    board.addEventListener("pointerdown", touch);
    return () => {
      clearTimeout(autoplay);
      timers.forEach((timer, key) => { clearTimeout(timer); delete key.dataset.pressed; });
      window.removeEventListener("keydown", onKey);
      board.removeEventListener("pointerover", touch);
      board.removeEventListener("pointerdown", touch);
    };
  }, [active, ref]);

  return (
    <div aria-hidden className={styles.board} ref={ref}>
      {rows.map((row, i) => (
        <div key={i}>
          {row.map((key, j) => (
            <span key={j} data-key={key} data-letter={i === 1 && j > 1 && j < 8 ? "" : undefined}>
              {key === " " ? <svg viewBox="0 0 512 512"><path fill="currentColor" fillRule="evenodd" d={leiBoxMarkPath} /></svg> : key}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
