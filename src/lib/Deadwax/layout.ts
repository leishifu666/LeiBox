import type { DeadwaxView } from './types';

export type Pose = { x: number; y: number; size: number; rotationY: number; rotation: number };
export type DeadwaxLayout = ReturnType<typeof getDeadwaxLayout>;

/** All coordinates belong to the container, including when several players share a page. */
export function getDeadwaxLayout(width: number, height: number, view: DeadwaxView, count: number, captionHeight: number) {
  const mobile = width < 810;
  const stacked = mobile || (width < 1100 && height > width);
  const header = mobile ? 56 : 72;
  const fieldHeight = height * (mobile ? 0.6 : 0.58);
  const spineHeight = Math.max(70, Math.round(Math.min(mobile ? 280 : 360, height - fieldHeight - (mobile ? 70 : stacked ? 64 : 56))));
  const spineWidth = Math.min(Math.max(24, Math.round(spineHeight * 0.14)), Math.max(14, Math.round(spineHeight * 0.085), count > 1 ? Math.ceil((width + 200 - 3 * count) / (count - 1)) : 24));
  const captionWidth = stacked ? width - (mobile ? 32 : 64) : Math.max(340, Math.min(480, width * 0.3));
  const fontSize = mobile ? 24 : stacked ? 40 : captionWidth >= 420 ? 48 : 40;
  const pose = (x: number, y: number, size: number, rotation = 0): Pose => ({ x, y, size, rotation, rotationY: 0 });

  if (view === 'pile' && !mobile) {
    const scale = Math.min(30 / spineWidth, (width * 0.4 - 128) / spineHeight);
    const bookLength = spineHeight * scale;
    const gutter = Math.max(48, Math.min(80, width * 0.045));
    const split = width - bookLength - gutter * 2;
    const discSize = Math.min(height * 1.04, split * 1.25);
    const sleeveSize = Math.min(170, height * 0.19);
    return {
      mobile, stacked, width, height, spineWidth, spineHeight, fontSize: 24, captionWidth: bookLength + 8,
      fieldRight: width - split, fieldBottom: 0, shelfY: height + 20, scale,
      pileX: split + gutter, pileY: 270,
      cover: pose(split - 40 - sleeveSize / 2, height - 40 - sleeveSize / 2, sleeveSize, -5),
      disc: pose(split * 0.3, height * 0.54, discSize),
      discIn: pose(-discSize * 0.62, height * 0.54, discSize),
      caption: { x: split + gutter, y: 196 },
      heading: { x: split + gutter, y: 96 },
      player: { x: 32, y: height - 104, width: Math.min(340, split - 64) },
    };
  }

  let size: number;
  let x: number;
  let y: number;
  const playerWidth = mobile ? width - 32 : width < 1200 ? 300 : 340;
  if (stacked) {
    const top = header + 8 + captionHeight + 24;
    size = Math.max(80, Math.min(width * (mobile ? 0.56 : 0.5), fieldHeight - 24 - top - (mobile ? 48 : 104)));
    x = width * (mobile ? 0.38 : 0.4);
    y = top + size / 2 + (mobile ? Math.max(0, (fieldHeight - 48 - top - size) / 2 - 12) : 0);
  } else {
    size = Math.min((fieldHeight - header) * 0.78, (width - 32 - (32 + captionWidth + 48)) / 1.72);
    x = 32 + captionWidth + 48 + size / 2;
    y = header + (fieldHeight - header) * 0.5;
    if (x + size * 1.05 > width - 32 - playerWidth - 16) {
      size = Math.min(size, fieldHeight - header - 136);
      y = header + 8 + (fieldHeight - header - 112) / 2;
    }
    size *= 1.04;
    const right = y + size / 2 > fieldHeight - 128 ? width - 48 - playerWidth : width - 32;
    x = Math.max(32 + captionWidth + 48 + size / 2, Math.min(width / 2 - size * 0.265 - 7, right - size * 1.03 - 14));
  }
  const shelfY = mobile ? height - 14 - spineHeight : fieldHeight + Math.max(20, (height - fieldHeight - spineHeight - 14) / 2);
  return {
    mobile, stacked, width, height, spineWidth, spineHeight, fontSize, captionWidth,
    fieldRight: 0, fieldBottom: height - fieldHeight, shelfY, scale: 1, pileX: 0, pileY: 0,
    cover: pose(x, y, size),
    disc: pose(x + size * (mobile ? 0.34 : 0.46), y, size * 0.96),
    discIn: pose(x + size * 0.02, y, size * 0.96),
    caption: { x: mobile ? 16 : 32, y: stacked ? header + (mobile ? 8 : 24) : fieldHeight - 32 - captionHeight },
    heading: { x: 32, y: fieldHeight - 112 },
    player: { x: mobile ? 16 : width - 32 - playerWidth, y: mobile ? fieldHeight - 40 : fieldHeight - (stacked ? 24 : 32) - 80, width: playerWidth },
  };
}

export function recordInk(color: string) {
  const rgb = color.startsWith('#') ? color.slice(1).match(/.{2}/g)?.map(value => parseInt(value, 16)) : color.match(/[\d.]+/g)?.slice(0, 3).map(Number);
  if (!rgb || rgb.length !== 3) return '#15130f';
  const linear = rgb.map(value => value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return (luminance + 0.05) / 0.0565 >= 0.914 / (luminance + 0.05) ? '#15130f' : '#f4efe6';
}
