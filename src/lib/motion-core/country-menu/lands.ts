import type { Lang } from "./words";

/**
 * The illustrated layers in artwork.ts share one frame: the
 * menu's 232 px wide, its lower edge on the divider. Back to front. How a part comes and lives:
 *   rise   stands up from behind the divider
 *   lay    is drawn along the divider from the left, and off it the same way
 *   spin   stands up the same way, turning about (x, y), at `speed` degrees a second
 *   float  drifts up into place and goes on rising slowly
 *   fall   drifts down and to the left, x and y px a second
 *   cross  goes along the line, from `from` to `to` px off its drawn place in `takes` seconds, `climb` px higher at the end
 *   birds  fly across, each on its own way: one row of `frames` square moments of a wing beat, drawn once for each bird
 *   petals come down all over the menu, `count` of them: one row of `frames` square moments of a tumble
 *   sea    runs in from the left: a run of frames that closes on itself (one tall picture, `frames` high), `high` px tall
 */
export type Part = { src: string; late: number } & (
  | { kind: "rise" }
  | { kind: "lay" }
  | { kind: "spin"; x: number; y: number; speed: number }
  | { kind: "float"; sway: number }
  | { kind: "fall"; x: number; y: number }
  | { kind: "cross"; from: number; to: number; takes: number; bob: number; climb?: number }
  | { kind: "birds"; frames: number; flock: Bird[] }
  | { kind: "petals"; frames: number; count: number }
  | { kind: "sea"; frames: number; high: number }
);
/** From and to are px in the menu; `size` the px of its square, `beat` wing beats a second, `lift` how far its way bows upwards. */
export type Bird = { from: [number, number]; to: [number, number]; late: number; takes: number; size: number; beat: number; lift: number };
const at = (lang: Lang, name: string) => `${lang}/${name}`;

export const LANDS: Record<Lang, Part[]> = {
  tr: [
    { src: at("tr", "sea"), kind: "sea", late: 0, frames: 24, high: 8.27 },
    { src: at("tr", "balloon2"), kind: "float", late: .26, sway: 1.3 },
    { src: at("tr", "balloon3"), kind: "float", late: .22, sway: 2.6 },
    { src: at("tr", "back"), kind: "rise", late: 0 },
    { src: at("tr", "mosque"), kind: "rise", late: .04 },
    { src: at("tr", "balloon1"), kind: "float", late: .18, sway: 0 },
    { src: at("tr", "tower"), kind: "rise", late: .1 },
    { src: at("tr", "houses"), kind: "rise", late: .15 },
    { src: at("tr", "ferry"), kind: "cross", late: 0, from: -118, to: 6, takes: 2.1, bob: .4 },
    { src: at("tr", "gull"), kind: "birds", late: 0, frames: 16, flock: [
      { from: [-16, 74], to: [214, 14], late: .02, takes: 2.0, size: 25, beat: 2.3, lift: 12 },
      { from: [-20, 100], to: [176, 44], late: .16, takes: 2.0, size: 19, beat: 2.7, lift: 10 },
      { from: [-14, 50], to: [196, 2], late: .28, takes: 2.0, size: 15, beat: 3.0, lift: 6 },
      { from: [40, 128], to: [250, 52], late: .1, takes: 1.9, size: 21, beat: 2.5, lift: 16 },
      { from: [-24, 30], to: [150, 12], late: .4, takes: 2.0, size: 12, beat: 3.2, lift: 4 },
    ] },
  ],
  en: [
    { src: at("en", "towers"), kind: "rise", late: 0 },
    { src: at("en", "street"), kind: "rise", late: .08 },
    { src: at("en", "liberty"), kind: "rise", late: .14 },
    { src: at("en", "road"), kind: "lay", late: 0 },
    { src: at("en", "cab2"), kind: "cross", late: .1, from: 122, to: -96, takes: 1.9, bob: .15 },
    { src: at("en", "cab1"), kind: "cross", late: 0, from: -134, to: 92, takes: 1.95, bob: .15 },
    { src: at("en", "pigeon"), kind: "birds", late: 0, frames: 16, flock: [
      { from: [-14, 40], to: [190, 26], late: .1, takes: 1.8, size: 13, beat: 4.2, lift: 10 },
      { from: [-24, 48], to: [182, 32], late: .14, takes: 1.8, size: 12, beat: 4.6, lift: 11 },
      { from: [-20, 28], to: [186, 16], late: .2, takes: 1.8, size: 11, beat: 4.4, lift: 9 },
      { from: [-36, 38], to: [172, 24], late: .16, takes: 1.8, size: 12, beat: 4.1, lift: 12 },
      { from: [-40, 56], to: [168, 42], late: .22, takes: 1.8, size: 10, beat: 4.8, lift: 10 },
    ] },
  ],
  de: [
    { src: at("de", "alps"), kind: "rise", late: 0 },
    { src: at("de", "hill"), kind: "rise", late: .06 },
    { src: at("de", "castle"), kind: "rise", late: .1 },
    { src: at("de", "road"), kind: "lay", late: 0 },
    { src: at("de", "beetle"), kind: "cross", late: 0, from: -132, to: 70, takes: 1.95, bob: .25 },
    { src: at("de", "leaf"), kind: "petals", late: .1, frames: 24, count: 30 },
  ],
  es: [
    { src: at("es", "sagrada"), kind: "rise", late: 0 },
    { src: at("es", "land"), kind: "rise", late: .06 },
    { src: at("es", "mills"), kind: "rise", late: .06 },
    { src: at("es", "sails1"), kind: "spin", late: .06, x: 149, y: 102, speed: 95 },
    { src: at("es", "sails0"), kind: "spin", late: .06, x: 174, y: 94, speed: 80 },
    { src: at("es", "rose"), kind: "petals", late: .1, frames: 24, count: 34 },
  ],
  pt: [
    { src: at("pt", "sugarloaf"), kind: "rise", late: .04 },
    { src: at("pt", "car"), kind: "cross", late: .04, from: 0, to: 13, takes: 2, bob: 0, climb: 27 },
    { src: at("tr", "sea"), kind: "sea", late: 0, frames: 24, high: 8.27 },
    { src: at("pt", "corcovado"), kind: "rise", late: 0 },
    { src: at("pt", "christ"), kind: "rise", late: 0 },
    { src: at("pt", "town"), kind: "rise", late: .12 },
    { src: at("pt", "palms"), kind: "rise", late: .17 },
    { src: at("pt", "macaw"), kind: "birds", late: 0, frames: 16, flock: [
      { from: [-16, 70], to: [206, 20], late: .04, takes: 1.95, size: 25, beat: 2.8, lift: 10 },
      { from: [-26, 92], to: [180, 38], late: .16, takes: 1.95, size: 20, beat: 3.1, lift: 12 },
      { from: [-18, 40], to: [190, 6], late: .28, takes: 1.95, size: 16, beat: 3.3, lift: 6 },
    ] },
  ],
  zh: [
    { src: at("zh", "lantern2"), kind: "float", late: .24, sway: 1.3 },
    { src: at("zh", "hills"), kind: "rise", late: 0 },
    { src: at("zh", "mist"), kind: "cross", late: .28, from: 14, to: -8, takes: 2.5, bob: .65 },
    { src: at("zh", "temple"), kind: "rise", late: .07 },
    { src: at("zh", "front"), kind: "rise", late: .13 },
    { src: at("zh", "lantern1"), kind: "float", late: .2, sway: 2.4 },
    { src: at("zh", "lantern3"), kind: "float", late: .16, sway: .7 },
    { src: at("zh", "lantern0"), kind: "float", late: .12, sway: 0 },
    { src: at("zh", "crane"), kind: "birds", late: 0, frames: 16, flock: [
      { from: [65, 40], to: [246, 18], late: .08, takes: 2.52, size: 21, beat: 1.48, lift: 17 },
      { from: [64, 39], to: [237, 18], late: .3, takes: 2.6, size: 15, beat: 1.67, lift: 13 },
    ] },
  ],
  ja: [
    { src: at("ja", "fuji"), kind: "rise", late: 0 },
    { src: at("ja", "trees"), kind: "rise", late: .06 },
    { src: at("ja", "pagoda"), kind: "rise", late: .1 },
    { src: at("ja", "torii"), kind: "rise", late: .15 },
    { src: at("ja", "sakura"), kind: "rise", late: .18 },
    { src: at("ja", "track"), kind: "lay", late: 0 },
    { src: at("ja", "train"), kind: "cross", late: .05, from: -190, to: 40, takes: 1.95, bob: 0 },
    { src: at("ja", "petal"), kind: "petals", late: .1, frames: 24, count: 46 },
  ],
};
