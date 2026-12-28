import { COMPONENT_CATALOG } from "@/data/component-catalog";
import { DotMatrix } from "./dot-matrix";
import styles from "./submission.module.css";

// Five-bit rows, seven rows per glyph. Keep the count in sync with the gallery.
const glyphs: Record<string, number[]> = {
  "0": [14,17,19,21,25,17,14], "1": [4,12,4,4,4,4,14], "2": [14,17,1,2,4,8,31],
  "3": [30,1,1,14,1,1,30], "4": [2,6,10,18,31,2,2], "5": [31,16,16,30,1,1,30],
  "6": [14,16,16,30,17,17,14], "7": [31,1,2,4,8,8,8], "8": [14,17,17,14,17,17,14],
  "9": [14,17,17,15,1,1,14], "+": [0,4,4,31,4,4,0],
};

function makeDots() {
  const label = [...(COMPONENT_CATALOG.length + "+1")];
  const dots = [];
  const start = Math.floor((45 - (label.length * 6 + 1)) / 2);
  for (let col = 0; col < 45; col++) {
    for (let row = 0; row < 25; row++) {
      const power = 1 - ((col - 22) / 23) ** 2 - ((row - 12) / 12.4) ** 2;
      const noise = Math.sin(col * 123.19 + row * 43.8) * 2225.9 % 1;
      const amp = Math.min(1, power * (.78 + noise * .24));
      const index = label.findIndex((glyph, i) => {
        const x = col - start - i * 6 - Math.max(0, i - label.length + 3);
        return x >= 0 && x < 5 && (glyphs[glyph][row - 9] & (16 >> x));
      });
      if (index < 0 && amp < .045) continue;
      dots.push({
        x: col * 15.5 + 10, y: row * 15.5 + 10, r: index < 0 ? 2.2 + amp * 4.3 : 6.65,
        tone: index < 0 ? 0 : index < label.length - 2 ? 1 : 2, alpha: index < 0 ? .035 + amp * .15 : 1,
      });
    }
  }
  return dots;
}
const dots = makeDots();

export function DotCounter() {
  return <DotMatrix kind="counter" dots={dots} width={703} height={392} className={styles.counter} />;
}
