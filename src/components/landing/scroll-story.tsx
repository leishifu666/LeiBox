"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useMotionValue, useTransform, useMotionValueEvent, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useLanguage } from "@/components/common/language-provider";
import { LiveExample } from "./showcase";
import { MorphMark } from "./morph-mark";
import { optimizedImage } from "@/lib/optimized-image";
import { Images, Layers, SlidersHorizontal } from "lucide-react";

type PieceSpec = {
  slug?: string;
  photo?: string;
  label?: string;
  icon?: typeof Images;
  x: number; y: number; w: number; angle: number;
  start: number; end: number; depth: number;
  // Offsets from the final position, in viewport units.
  route: [number, number][];
  autoplay?: boolean;
};

const pieces: PieceSpec[] = [
  { slug: "image-compare", x: 9, y: 51, w: 14, angle: -8, start: .19, end: .45, depth: 15,
    route: [[137,6],[98,5],[50,3],[7,0]], autoplay: true },
  { photo: "/assets/components/image-accordion/bird.webp", x: 90, y: 52, w: 14, angle: 8, start: .16, end: .4, depth: -12,
    route: [[-131,-8],[-81,-2],[-34,2],[-6,1]] },
  { slug: "ink-spread-carousel", x: 21, y: 23, w: 14, angle: 6, start: .32, end: .76, depth: -10,
    route: [[-10,75],[11,75],[71,61],[47,9],[7,-1]] },
  { slug: "image-dust-disintegration", x: 80, y: 23, w: 14, angle: -5, start: .38, end: .77, depth: 9,
    route: [[-72,71],[-57,79],[-15,76],[11,35],[4,4]] },
  { slug: "blister-dropdown", x: 45, y: 81, w: 13, angle: 7, start: .48, end: .84, depth: -13,
    route: [[-38,-70],[-42,-31],[-30,3],[0,13],[4,6]] },
  { slug: "dot-matrix-trio", x: 83, y: 68, w: 20, angle: 4, start: .48, end: .85, depth: 14,
    route: [[-66,-69],[-40,-78],[0,-66],[16,-33],[4,-1]], autoplay: true },
  { slug: "glass-folder", x: 69, y: 35, w: 17, angle: 6, start: .43, end: .8, depth: 18,
    route: [[-79,36],[-50,58],[-4,61],[20,28],[10,3]], autoplay: true },
  { slug: "pixel-toggle", x: 18, y: 67, w: 18, angle: -7, start: .55, end: .87, depth: -18,
    route: [[91,-29],[77,-52],[29,-60],[-6,-37],[-6,-7]] },
  { label: "Ink Spread Carousel", icon: Images, x: 28, y: 38, w: 18, angle: -6, start: .31, end: .68, depth: 14,
    route: [[67,45],[82,27],[74,-7],[41,-22],[6,-9]] },
  { label: "Glass Folder Cards", icon: Layers, x: 72, y: 43, w: 17, angle: 5, start: .48, end: .81, depth: 12,
    route: [[-78,29],[-40,60],[8,43],[16,7]] },
  { label: "Blister Pack Dropdown", icon: SlidersHorizontal, x: 57, y: 81, w: 18, angle: -6, start: .49, end: .87, depth: 12,
    route: [[42,-63],[49,-42],[37,-7],[7,11],[-4,2]] },
];

function Piece({ piece, progress, mouseX, mouseY, reduced }: {
  piece: PieceSpec; progress: MotionValue<number>; mouseX: MotionValue<number>; mouseY: MotionValue<number>; reduced: boolean;
}) {
  const { t } = useLanguage();
  const { photo, slug, icon: Icon, label, start, end, angle, route, depth } = piece;
  const stops = Array.from({ length: route.length + 1 }, (_, i) => start + (end - start) * i / route.length);
  const dx = useTransform(progress, stops, [...route.map(point => point[0]), 0]);
  const dy = useTransform(progress, [...stops, .92, 1], [...route.map(point => point[1]), 0, 0, -9]);
  const x = useTransform(() => `calc(${dx.get()}vw + ${mouseX.get() * depth}px)`);
  const y = useTransform(() => `calc(${dy.get()}svh + ${mouseY.get() * depth}px)`);
  const rotate = useTransform(progress, [start, (start + end) / 2, end], [-angle * 2, angle * 1.8, angle]);
  // A native view timeline interpolates back to the underlying opacity after
  // its last keyframe. Hold both ends explicitly throughout the sticky scene.
  const opacity = useTransform(progress, [0, start, start + .065, 1], [0, 0, 1, 1]);
  const interactiveAt = Math.min(end, .69);
  const [interactive, setInteractive] = useState(() => progress.get() >= interactiveAt);
  const [landed, setLanded] = useState(() => progress.get() >= end);
  useMotionValueEvent(progress, "change", value => {
    // A small hysteresis avoids dropping a link as the wheel settles at its stop.
    const ready = value >= interactiveAt - (interactive ? .01 : 0);
    if (!label && ready !== interactive) setInteractive(ready);
    if (piece.autoplay && (value >= end) !== landed) setLanded(value >= end);
  });
  return (
    <motion.div className={label ? "story-label" : slug ? "story-preview" : "story-image"} data-demo={slug}
      inert={!label && !reduced && !interactive}
      style={{ left: piece.x + "%", top: piece.y + "%", width: piece.w + "%", x, y, rotate, opacity }}>
      {slug ? (
        <LiveExample slug={slug} play={landed && !reduced && piece.autoplay ? true : undefined}
          posterSizes="auto, (max-width: 639px) 64vw, 38vw" />
      ) : photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...optimizedImage(photo, "22vw")} alt="" loading="lazy" />
      ) : Icon && label && <><Icon size={18} /><span>{t(label)}</span></>}
    </motion.div>
  );
}

export function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const { t } = useLanguage();
  // The page already smooths wheel input. Only pointer parallax needs a spring.
  const { scrollYProgress: progress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const reduced = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const mouseX = useSpring(pointerX, { stiffness: 72, damping: 18 });
  const mouseY = useSpring(pointerY, { stiffness: 72, damping: 18 });
  const lift = useTransform(progress, [0, .18, .36, .84, 1], ["-20svh", "-20svh", "0svh", "0svh", "-4svh"]);
  const scale = useTransform(progress, [0, .18, .28, .42, .5], [.065, .065, .31, .93, 1]);
  // Clip a second, already painted copy instead of repainting a gradient
  // through the glyphs on every scroll frame.
  const hidden = "inset(0 100% 0 0)", shown = "inset(0 0% 0 0)";
  const first = useTransform(progress, [0, .11, 1], [hidden, shown, shown]);
  const second = useTransform(progress, [0, .09, .18, 1], [hidden, hidden, shown, shown]);
  const opening = t("Good interfaces begin with a click");
  const closing = t("you just can't resist.");
  const opacity = useTransform(progress, [0, .18, .235, 1], [1, 1, 0, 0]);
  const morph = useTransform(progress, [.2, .43], [0, 1]);
  return (
    <section id="story" ref={ref} className="scroll-story">
      <div className="story-stage" onPointerMove={event => {
        if (reduced || event.pointerType !== "mouse") return;
        pointerX.set(event.clientX / window.innerWidth * 2 - 1);
        pointerY.set(event.clientY / window.innerHeight * 2 - 1);
      }} onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}>
        <motion.p style={{ opacity }}>
          <span>{opening}<motion.span aria-hidden style={{ clipPath: first }}>{opening}</motion.span></span>
          <span>{closing}<motion.span aria-hidden style={{ clipPath: second }}>{closing}</motion.span></span>
        </motion.p>
        <div className="story-art">
          {pieces.map(piece => <Piece key={piece.photo ?? piece.slug ?? piece.label} piece={piece} progress={progress}
            mouseX={mouseX} mouseY={mouseY} reduced={reduced} />)}
          <motion.div className="story-symbol" style={{ y: lift, scale }}>
            <MorphMark progress={morph} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
