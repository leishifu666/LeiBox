/**
 * The Octocat in GitHub's mark, as something that can move. Everything is in the mark's own units (its 24 by 24
 * box, y down): the black disc is at 12,12 with a radius of 10, and the cat is the hole in it.
 *
 * Measured from GitHub's own drawing of it: the mark is the whole figure with only its feet cut off by the disc.
 * It stands facing us on four tentacle legs, which sit side by side and read as one block, and holds a fifth
 * tentacle up at its left. So nothing here is invented but the motion: the head is the mark's own outline, bent a
 * little for a turn of the head or flat ears; the shoulders are a circle; the legs and the raised tentacle are
 * curves; the eyes are the drawing's two upright ovals, shut in the mark.
 *
 * A pose is a flat list of numbers, so two poses can be mixed.
 */

export const DISC = { x: 12, y: 12, r: 10 };

export type Pose = {
  /** The middle of the shoulders, and how far the whole figure tips over (radians, toward +x). */
  x: number; y: number; lean: number;
  /** The head's middle from the shoulders, its roll, and where it looks: yaw -1 left to 1 right, pitch -1 up to 1 down. */
  hx: number; hy: number; tilt: number; yaw: number; pitch: number;
  /** Ears: -1 pricked, 0 as in the mark, 1 flat. Eyes: 0 shut (the mark has none), 1 open, more is wide. */
  ear: number; eye: number;
  /** Four legs, left to right: the swing of each from straight down, how its foot curls (signed), its length. */
  a1: number; c1: number; n1: number; a2: number; c2: number; n2: number; a3: number; c3: number; n3: number; a4: number; c4: number; n4: number;
  /** The raised tentacle: which side it is on (1 left, -1 right), its length, its heading at the root and at the tip (screen angles), its sway. */
  ts: number; tl: number; t0: number; t1: number; tw: number;
  /** 0: only what is inside the disc shows, as in the mark. 2: all of it. */
  clip: number;
};

export type Eye = { cx: number; cy: number; rx: number; ry: number; turn: number };
export type Shapes = { body: string; legs: string; tail: string; head: string; eyes: [Eye, Eye]; clip: number };

const TAU = Math.PI * 2;
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from: number, to: number, by: number) => from + (to - from) * by;
/** 0 at `from`, 1 at `to`, eased at both ends. Works either way round. */
export const smooth = (from: number, to: number, value: number) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };
const out = (t: number) => 1 - (1 - t) ** 3;
const into = (t: number) => t * t;
const both = (t: number) => t * t * (3 - 2 * t);
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const n = (value: number) => Math.round(value * 100) / 100;


/** The Octocat exactly as it stands in the mark: its legs one straight block that runs on below the disc. */
export const SIT: Pose = {
  x: 12.005, y: 18.26, lean: 0,
  hx: -.005, hy: -6.66, tilt: 0, yaw: 0, pitch: 0, ear: 0, eye: 0,
  a1: 0, c1: 0, n1: .92, a2: 0, c2: 0, n2: .92, a3: 0, c3: 0, n3: .92, a4: 0, c4: 0, n4: .92,
  ts: 1, tl: 5.75, t0: Math.PI - .1, t1: Math.PI + 1.02, tw: 0,
  clip: 0,
};
/** Where its feet are, from the shoulders. */
const FEET = 4.14;
export const GROUND = SIT.y + FEET;

export function blend(from: Pose, to: Pose, by: number): Pose {
  const pose = { ...from };
  for (const key of Object.keys(from) as (keyof Pose)[]) pose[key] = mix(from[key], to[key], by);
  return pose;
}

// The head of GitHub's mark: where the outline starts at the left of the neck, then ten curves of three points each.
// The last one is ours, a chin that closes the outline where the mark runs on into the body.
const HEAD = [
  10.18, 16.42,
  7.96, 16.17, 5.62, 15.31, 5.62, 11.48,
  5.62, 10.39, 6.01, 9.5, 6.65, 8.8,
  6.55, 8.55, 6.2, 7.53, 6.75, 6.16,
  6.75, 6.16, 7.59, 5.89, 9.5, 7.18,
  11.137, 6.7385, 12.863, 6.7385, 14.5, 7.18,
  16.41, 5.89, 17.25, 6.16, 17.25, 6.16,
  17.8, 7.53, 17.45, 8.55, 17.35, 8.8,
  17.99, 9.5, 18.38, 10.39, 18.38, 11.48,
  18.38, 15.32, 16.04, 16.16, 13.81, 16.41,
  13.1, 17, 10.9, 17, 10.18, 16.42,
];
const HEAD_X = 12, HEAD_Y = 11.6;
// The drawing's eyes: upright ovals, low in the head.
const EYE = { x: 2.65, y: 1.5, rx: .98, ry: 1.4 };

function turned(pose: Pose) {
  const cos = Math.cos(pose.lean), sin = Math.sin(pose.lean);
  return { kx: pose.x + pose.hx * cos - pose.hy * sin, ky: pose.y + pose.hx * sin + pose.hy * cos, roll: pose.tilt + pose.lean * .6, cos, sin };
}

function head(pose: Pose) {
  const { kx, ky, roll } = turned(pose), cos = Math.cos(roll), sin = Math.sin(roll), flat = Math.max(0, pose.ear), prick = Math.max(0, -pose.ear);
  let d = "";
  for (let i = 0; i < HEAD.length; i += 2) {
    let x = HEAD[i] - HEAD_X, y = HEAD[i + 1] - HEAD_Y;
    const side = x < 0 ? -1 : 1, ear = smooth(-2.4, -4.4, y) * smooth(2.2, 4.2, Math.abs(x));
    if (ear > 0) {
      // Flat ears swing outward and down about their base; pricked ones stand a little taller.
      const bx = side * 4.7, by = -2.6, a = side * flat * .8, dx = x - bx, dy = (y - by) * (1 + prick * .2 - flat * .12);
      x += (bx + dx * Math.cos(a) - dy * Math.sin(a) - x) * ear;
      y += (by + dx * Math.sin(a) + dy * Math.cos(a) - y) * ear;
      // A turned head: the ears sit behind its middle, so they slide the other way, and the far one closes up.
      x -= (pose.yaw * .9 + (side * pose.yaw > 0 ? side * Math.abs(pose.yaw) * .6 : 0)) * ear;
      y += pose.pitch * .45 * ear;
    }
    x += pose.yaw * .55 * smooth(-.6, 3.9, y);
    const px = n(kx + x * cos - y * sin), py = n(ky + x * sin + y * cos);
    d += i === 0 ? `M${px} ${py}` : `${i % 6 === 2 ? "C" : " "}${px} ${py}`;
  }
  return d + "Z";
}

function eyes(pose: Pose): [Eye, Eye] {
  const { kx, ky, roll } = turned(pose), cos = Math.cos(roll), sin = Math.sin(roll), wide = Math.max(1, pose.eye), turn = Math.abs(pose.yaw);
  const one = (side: number): Eye => {
    const x = side * EYE.x * (1 - .16 * turn) + pose.yaw * 1.9, y = EYE.y + pose.pitch * .9;
    return {
      cx: n(kx + x * cos - y * sin), cy: n(ky + x * sin + y * cos),
      rx: n(EYE.rx * (.9 + .1 * wide) * (side * pose.yaw > 0 ? 1 - .3 * turn : 1) * (pose.eye > .02 ? 1 : 0)), ry: n(EYE.ry * Math.min(pose.eye, 1) * (.75 + .25 * wide)),
      turn: n(roll * 180 / Math.PI),
    };
  };
  return [one(-1), one(1)];
}

/** The shoulders are a circle this wide, and the four legs fill that width side by side. */
const BODY = 4.97, LEG = 3.6, HIP = .6;
export const WIDTH = { leg: BODY / 4 };

function legs(pose: Pose) {
  const { cos, sin } = turned(pose);
  const limb = (at: number, swing: number, curl: number, long: number) => {
    const ox = (at - 1.5) * WIDTH.leg;
    let x = pose.x + ox * cos - HIP * sin, y = pose.y + ox * sin + HIP * cos, d = `M${n(x)} ${n(y)}`;
    const steps = 10, step = LEG * long / steps;
    for (let i = 0; i < steps; i++) {
      // A tentacle: it bends more the further down it goes, and its last half curls over into a foot.
      const s = (i + .5) / steps, a = Math.PI / 2 - swing * (.55 + .45 * s) - curl * 1.45 * smooth(.5, 1, s);
      x += Math.cos(a) * step; y += Math.sin(a) * step;
      d += `L${n(x)} ${n(y)}`;
    }
    return d;
  };
  return limb(0, pose.a1, pose.c1, pose.n1) + limb(1, pose.a2, pose.c2, pose.n2) + limb(2, pose.a3, pose.c3, pose.n3) + limb(3, pose.a4, pose.c4, pose.n4);
}

function tail(pose: Pose) {
  const { cos, sin } = turned(pose), ox = -1.905 * pose.ts, oy = .3;
  const steps = 22, left: string[] = [], right: string[] = [];
  let x = pose.x + ox * cos - oy * sin, y = pose.y + ox * sin + oy * cos, a = pose.t0;
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    a = pose.t0 + (pose.t1 - pose.t0) * smooth(.12, .95, s) + pose.tw * Math.sin(s * 4.4) * s;
    const half = (1.55 - .98 * s ** 1.25) / 2, px = -Math.sin(a) * half, py = Math.cos(a) * half;
    left.push(`${n(x + px)} ${n(y + py)}`); right.push(`${n(x - px)} ${n(y - py)}`);
    if (i < steps) { x += Math.cos(a) * pose.tl / steps; y += Math.sin(a) * pose.tl / steps; }
  }
  return `M${left.join("L")}L${n(x + Math.cos(a) * .3)} ${n(y + Math.sin(a) * .3)}L${right.reverse().join("L")}Z`;
}

export function shapes(pose: Pose): Shapes {
  // Round shoulders, and under them a block as wide that the legs come out of.
  const r = BODY / 2, { cos, sin } = turned(pose), at = (x: number, y: number) => `${n(pose.x + x * cos - y * sin)} ${n(pose.y + x * sin + y * cos)}`;
  return {
    body: `M${n(pose.x - r)} ${n(pose.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0ZM${at(-r, 0)}L${at(-r, HIP + .7)}L${at(r, HIP + .7)}L${at(r, 0)}Z`,
    legs: legs(pose), tail: tail(pose), head: head(pose), eyes: eyes(pose), clip: Math.round(pose.clip),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// On its feet, out of the mark. `x` is under its middle; `way` is where it is going (1 right, -1 left).

/** Its legs as GitHub draws them: a hair apart, the two on each side curling their feet outward. */
const FEET_OUT: Partial<Pose> = { a1: -.1, c1: -1, n1: 1, a2: -.035, c2: -.55, n2: 1, a3: .035, c3: .55, n3: 1, a4: .1, c4: 1, n4: 1 };

type Stance = Partial<Pose> & { up?: number; back0?: number; back1?: number };

/** The raised tentacle's heading, counted from straight behind the cat and rising: 0 trails, a quarter turn stands up. */
const behind = (way: number, by: number) => (way > 0 ? Math.PI + by : TAU - by);

function stand(x: number, way: number, s: Stance = {}): Pose {
  const { up = 0, back0 = 1.1, back1 = 1.9, ...rest } = s;
  return { ...SIT, ...FEET_OUT, x, y: SIT.y - up, eye: 1, ts: way, tl: 6.6, t0: behind(way, back0), t1: behind(way, back1), clip: 2, ...rest };
}

/** Legs taking steps: each swings forward lifted and short, and back long with its foot trailing. `turn` counts strides. */
function steps(turn: number, way: number, reach: number, lift: number): Partial<Pose> {
  const leg = (shift: number) => {
    const a = (turn + shift) * TAU, swing = Math.sin(a), rising = Math.max(0, Math.cos(a));
    return [way * (.08 + reach * swing), -way * (.4 - .45 * swing), 1 - lift * rising];
  };
  const [a1, c1, n1] = leg(0), [a2, c2, n2] = leg(.5), [a3, c3, n3] = leg(.25), [a4, c4, n4] = leg(.75);
  return { a1, c1, n1, a2, c2, n2, a3, c3, n3, a4, c4, n4 };
}

/** Flat out: tipped far forward, legs a blur, ears back, the raised tentacle streaming behind. */
function sprint(x: number, way: number, turn: number): Pose {
  const beat = Math.sin(turn * TAU * 2);
  return stand(x, way, {
    ...steps(turn, way, .8, .3), up: .35 + .3 * Math.abs(beat), lean: way * .36, hy: SIT.hy + .35, tilt: -way * .08,
    yaw: way * .8, ear: .65, eye: 1.3, back0: .5, back1: .05 + .2 * beat, tw: way * .35 * Math.cos(turn * TAU), tl: 7,
  });
}

/** A quick, careful trot, upright, the tentacle held up. */
function trot(x: number, way: number, turn: number, s: Stance = {}): Pose {
  const beat = Math.cos(turn * TAU * 2);
  return stand(x, way, { ...steps(turn, way, .45, .22), up: .12 + .14 * beat, lean: way * .1, yaw: way * .6, ear: -.5, back0: -.05, back1: 1.15 + .2 * Math.sin(turn * TAU), tl: 6.1, tw: way * .15 * Math.sin(turn * TAU), ...s });
}

// ---------------------------------------------------------------------------------------------------------------
// What it does. Each is a pose for a moment in time, in seconds from its start.

/** Looking out of the mark at whatever is coming. `fear` 0 to 1 builds while it is stared at. */
export function watching(yaw: number, pitch: number, open: number, fear: number, time: number): Pose {
  const shake = fear * .13 * Math.sin(time * 58);
  return {
    ...SIT, yaw, pitch, eye: open * (1 + .3 * fear), ear: mix(-.8, .6, fear) * open,
    hx: SIT.hx + yaw * .55 + shake, hy: SIT.hy - .25 * open + .4 * fear + pitch * .15, tilt: yaw * .07, lean: -yaw * .03 * fear,
    t1: SIT.t1 + open * (.1 + .12 * Math.sin(time * 11)) - fear * .5, tw: fear * .4 * Math.sin(time * 40),
  };
}

/** In the air, stiff with fright: legs flung apart, ears flat, eyes wide, the tentacle straight up. */
function fright(x: number, way: number, up: number): Pose {
  return {
    ...SIT, x, y: SIT.y - up, lean: way * .06,
    hy: SIT.hy - .55, yaw: -way * .7, pitch: .15, tilt: way * .1, ear: -1, eye: 1.5,
    a1: -.85, c1: .25, n1: 1.1, a2: -.3, c2: .1, n2: 1.14, a3: .3, c3: -.1, n3: 1.14, a4: .85, c4: -.25, n4: 1.1,
    ts: way, tl: 7, t0: behind(way, .95), t1: behind(way, 1.05), tw: 0, clip: 2,
  };
}

const RUN = 235;
/** How far from the mark's middle the cat has to be to stand clear of the disc. Half in and half out it is half one colour and half the other, so it is there only in passing. */
const CLEAR = 16.6;

/** Off at a run from `x`: the feet spin on the spot for a moment before they bite. */
function away(x: number, way: number, since: number): { pose: Pose; x: number } {
  const slip = .14, go = Math.max(0, since - slip), far = Math.min(since, slip) * 8 + RUN * (go - .1 * (1 - Math.exp(-go / .1)));
  const at = x + way * far;
  return { x: at, pose: sprint(at, way, Math.min(since, slip) * 13 + go * 8) };
}

/**
 * It ducks, leaps up and clear, hangs there stiff, drops and runs. `from` is the pose it starts in, at `x`: looking
 * out of the mark, or caught on its way back. Out of the mark the leap goes up and over to the side, so that it
 * hangs and lands clear of the disc. Done once it has passed `edge`.
 */
export function bolt(time: number, way: number, from: Pose, x: number, edge: number): { pose: Pose; x: number; done: boolean } {
  const inside = from.clip < 1, high = inside ? 13.5 : 5.5, over = inside ? 14.5 : .8, land = x + way * (inside ? CLEAR : 3);
  const duck: Pose = { ...from, y: from.y + .5, hy: from.hy + .7, ear: .9, eye: 1.5, n1: .8, n2: .8, n3: .8, n4: .8 };
  const air = fright(x + way * over, way, high);
  const down = stand(land, way, { up: -.75, lean: way * .2, hy: SIT.hy + .7, yaw: way * .4, ear: .3, eye: 1.45, a1: -.6, c1: -.9, n1: .8, a2: -.25, c2: -.6, n2: .8, a3: .25, c3: .6, n3: .8, a4: .6, c4: .9, n4: .8, back0: 1.3, back1: 1.5 });
  if (time < .07) return { x, done: false, pose: blend(from, duck, out(time / .07)) };
  if (time < .21) {
    // Up fast, over more slowly: it leaves the disc by the top.
    const u = part(time, .07, .21), pose = blend(duck, air, out(u));
    return { x, done: false, pose: { ...pose, x: mix(duck.x, air.x, both(u)), clip: 2 } };
  }
  if (time < .36) {
    const hang = part(time, .21, .36), shake = .17 * Math.sin(time * 190);
    return { x, done: false, pose: { ...air, x: air.x + (land - air.x) * .35 * hang, y: air.y - .55 * Math.sin(hang * Math.PI), hx: air.hx + shake, t1: air.t1 + shake * .5 } };
  }
  if (time < .48) {
    const u = part(time, .36, .48), pose = blend({ ...air, x: air.x + (land - air.x) * .35 }, down, into(u));
    return { x, done: false, pose: { ...pose, clip: 2 } };
  }
  const run = away(land, way, time - .48), settle = part(time, .48, .55);
  return { x: run.x, pose: settle < 1 ? blend(down, run.pose, settle) : run.pose, done: way > 0 ? run.x > edge : run.x < edge };
}

export type Return = { pose: Pose; x: number; done: boolean; busy: boolean };

/**
 * Back again: it looks in round the edge it left by, trots up beside the mark, and hops into it. `side` is the edge
 * it left by (-1 left), `edge` where that edge is. `busy` is true from the hop on, when it can no longer turn and run.
 */
export function comeBack(time: number, side: number, edge: number): Return {
  const way = -side, hidden = edge + side * 9, peek = edge + way * 1.9, home = SIT.x, beside = home + side * CLEAR;
  const long = Math.abs(beside - peek), walk = clamp(long / 85, .8, 1.7), stride = 4.4, look = .32, wait = .5;
  if (time < look + wait) {
    // Its head round the edge first, tipped in, and a good look both ways before anything else.
    const x = mix(hidden, peek, out(part(time, 0, look))), glance = part(time, look, look + wait);
    return { x, done: false, busy: false, pose: trot(x, way, (x - hidden) / stride * way, { lean: way * .42 * smooth(hidden, peek, x) + way * .1, tilt: way * .05, yaw: way * mix(.8, -.35, smooth(.4, .62, glance)), pitch: -.1, ear: -.9, eye: 1.15, up: 0 }) };
  }
  const moving = time - look - wait;
  if (moving < walk) {
    const x = mix(peek, beside, both(moving / walk));
    return { x, done: false, busy: false, pose: trot(x, way, (x - hidden) / stride * way) };
  }
  // Beside the mark. It gathers itself, hops up and over the rim, and is in.
  const hop = moving - walk, from = trot(beside, way, (beside - hidden) / stride * way);
  const ready = stand(beside, way, { up: -.8, lean: way * .16, hy: SIT.hy + .6, yaw: way * .6, pitch: -.25, ear: -.7, a1: -.5, c1: -.9, n1: .8, a2: -.2, c2: -.6, n2: .8, a3: .2, c3: .6, n3: .8, a4: .5, c4: .9, n4: .8, back0: .2, back1: .9 });
  if (hop < .11) return { x: beside, done: false, busy: true, pose: blend(from, ready, out(hop / .11)) };
  // Short legs as it comes down, so that nothing of them hangs below the disc when the disc takes it back.
  const seat: Pose = { ...SIT, eye: 1, yaw: way * .35, ear: -.4, n1: .7, n2: .7, n3: .7, n4: .7, clip: 2 };
  if (hop < .43) {
    const u = part(hop, .11, .43), pose = blend(ready, seat, both(u));
    return { x: mix(beside, home, both(u)), done: false, busy: true, pose: { ...pose, x: mix(beside, home, both(u)), y: pose.y - 8.5 * Math.sin(Math.PI * u ** .85) } };
  }
  // In. One small bounce, a last look, and its eyes close: it is the mark again.
  const still = hop - .43, dip = .55 * Math.exp(-still / .08) * Math.cos(still * 27), shut = smooth(.42, .56, still);
  return {
    x: home, done: still > .62, busy: true,
    pose: { ...SIT, y: SIT.y + dip * .3, hy: SIT.hy + dip, yaw: way * .35 * (1 - smooth(.2, .4, still)), ear: -.4 * (1 - shut), eye: 1 - shut, t1: SIT.t1 + .45 * Math.exp(-still / .12) * Math.cos(still * 30), clip: 0 },
  };
}
