import type { MotionEntry } from "./interaction-components";

// Keep the public names and search terms independent of the full production specs.
const scenes = [
  ["portfolio-zoom", "Portfolio Zoom", "作品墙推近", "camillemormal.com",
    "Columns slide past one another, then a single work fills the screen.",
    "图片分列交错滑入，镜头推近其中一张，铺满画面。", "画廊 图片墙 放大 grid zoom"],
  ["sliced-letters", "Sliced Letters", "字母切片入场", "telhaclarke.com.au",
    "Letters roll through a narrow mask and settle above the rising page.",
    "字母依次滚过窄窗，拼成标题后上移，露出正文。", "文字 标题 滚动 遮罩 typography"],
  ["curtain-lift", "Curtain Lift", "幕布上提", "111w57.com",
    "A solid curtain lifts while the centered monogram glides to the top.",
    "幕布向上揭开背景，居中的字标缓缓移到顶部。", "揭幕 上拉 curtain reveal"],
  ["gradient-sweep", "Gradient Sweep", "径向渐变扫场", "icomat.co.uk",
    "A pool of light recedes upward before the image and type emerge.",
    "亮光从两侧向上收拢，暗场中依次亮起图片和文字。", "光晕 明暗 渐变 radial mask"],
  ["spinning-cube", "Spinning Cube", "立方体旋转入场", "fluid.glass",
    "A rotating cube becomes a wordmark as a photo rises to fill the frame.",
    "旋转的方块变成品牌标志，照片从底部升起并放大。", "3D 方块 旋转 logo cube"],
  ["blurred-video", "Blurred Video Reveal", "虚焦视频展开", "aupalevodka.com",
    "A tilted video expands into focus as three lines of type rise in sequence.",
    "倾斜的视频展开、回正并对焦，三行标题错峰升起。", "模糊 视频 对焦 blur focus"],
  ["logo-navbar", "Logo into Navbar", "标志移入导航", "jobyaviation.com",
    "A line traces the logo, then the mark moves into the header as the image drops.",
    "线条描出标志，主图向下展开，标志缩入导航栏。", "路径 描边 品牌 导航 logo stroke"],
];

const tips = "Click or tap the scene to replay. With the scene focused, press Enter or Space.";
export const entranceApi = [
  { name: "options.images", type: "Record<string, string>", description: "Replace demo images or video by media key." },
  { name: "options.time", type: "number", defaultValue: "0", description: "Seek in seconds. Set paused to hold this frame." },
  { name: "options.paused", type: "boolean", defaultValue: "false", description: "Pause both the entrance and its video." },
  { name: "options.onComplete", type: "() => void", description: "Called once when playback reaches the end." },
];
export const entranceTranslations: Record<string, string> = {
  "Page entrance": "页面入场",
  [tips]: "点击画面重播。聚焦画面后，按回车或空格也能重播。",
  "Replace demo images or video by media key.": "按素材键名替换图片或视频。",
  "Seek in seconds. Set paused to hold this frame.": "按秒定位，搭配 paused 停在指定画面。",
  "Pause both the entrance and its video.": "同时暂停入场动画和视频。",
  "Called once when playback reaches the end.": "每次播放结束时调用一次。",
};

export const entranceEntries: MotionEntry[] = scenes.map(([id, name, zh, domain, description, local, terms], i) => {
  entranceTranslations[name] = zh;
  entranceTranslations[description] = local;
  const slug = "entrance-" + id;
  return {
    slug, href: "/docs/animations/" + slug, name, category: "Page entrance", description,
    keywords: `${zh} 入场动画 开场 预加载 preloader entrance ${terms} koppkev`,
    preview: `/assets/components/${slug}.webp`, sourceFile: slug + ".html",
    canvasWidth: 1056, canvasHeight: 660, responsive: true, viewportPlayback: true,
    recreatedHtml: true, instructions: tips,
    referenceUrl: `https://x.com/koppkev/status/2136816805565870579/video/${i + 1}`,
    referenceAuthor: "@koppkev", referenceAuthorUrl: "https://x.com/koppkev",
    referenceNotes: `Clip ${i + 1} · ${domain}. Timing fitted to the 30 fps recording curated by @koppkev. The footage and original site's assets are excluded.`,
    codeSource: "Independent LeiBox implementation using Web Animations and existing LeiBox demo media.",
    referenceLicense: "Design rights remain with the respective creators. No license to the source recordings or original websites is implied. Replace LeiBox branding and demo media for your own use.",
  };
});
