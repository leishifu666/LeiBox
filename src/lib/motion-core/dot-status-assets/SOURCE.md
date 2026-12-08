# Dot emoji artwork and motion samples

Source: user-supplied [Samir / Dot working indicator](https://x.com/_samirism/status/2127501855140061519/video/1), 14.4 seconds, 1440 × 1440 at 60 fps.

`emoji-0.webp` through `emoji-7.webp` are transparent emoji-only sprite sheets sampled at 30 fps. Each has four columns, fourteen rows and 240 × 240 pixel cells; the last two cells are empty. They contain no capsule, dots, page or video player. `motion.json` contains sampled capsule bounds, computed dot positions and measured center luminance, in quarter-resolution design coordinates.

The original post did not include a separate artwork license. These crops retain their original rights; do not relabel the emoji artwork as MIT or as independently drawn. No original application source code or full reference video is included in component downloads. The DOM/CSS implementation and input handling are written for LeiBox.

The current renderer fits continuous breathing and expansion curves rather than replaying the integer geometry or sampled dot colors in `motion.json`. The raw samples remain calibration evidence; only clip duration, frame rate and frame count are embedded in runtime metadata. Adjacent sprite frames are blended after normalizing their captured breathing scale.

Reproduction script and inspection evidence: `.reanimate/dot-status/build-reference-assets.py` and `.reanimate/dot-status/spec.md` in the working project. The source clip remains research evidence only.
