import type { MotionEntry } from "./interaction-components";

const studies = [
  ["scattered-letters", "Scattered Letters", "字母散落归位", "guillaumezhu.com",
    "Scattered letters settle onto a baseline as the sentence travels left.",
    "长句向左滑动，散开的字母逐个落回基线。", "横向滚动 散开 错落 marquee baseline"],
  ["flickering-highlights", "Flickering Highlights", "逐词明暗闪烁", "wearekaleida.com",
    "A shifting band of light picks out city names as the list moves up.",
    "城市列表上移，地名依次闪亮，再渐渐隐去。", "高亮 闪光 城市 列表 opacity cities"],
  ["masked-headline", "Masked Headline", "标题镂空缩放", "apple.com",
    "A moving image recedes into the letters of a two-line headline.",
    "画面缩进字形，第二行标题和正文随后出现。", "蒙版 遮罩 图像 透字 mask zoom"],
  ["letter-fly-through", "Letter Fly-Through", "字母穿越", "clearstreet.io",
    "The view moves through the crossbar of an e into a dark page.",
    "镜头向字母 e 的横画推进，穿过笔画进入深色页面。", "穿梭 镜头 放大 转场 字形 zoom through"],
  ["color-sweep", "Color Sweep", "逐行扫色", "terminal-industries.com",
    "All three lines start gray. As you scroll, a lime highlight sweeps left to right, darkening one line at a time.",
    "三行文字起初都是灰色。滚动时，亮绿色从左到右逐行扫过，经过的字变为深色。", "渐变 荧光 扫光 变色 gradient reveal"],
  ["collapsing-title", "Collapsing Title", "标题收拢为缩写", "terminal-industries.com",
    "As the title fades, three initials move together and change from light to dark.",
    "其余字母依次淡出，三个首字母向中间收拢，随背景反色。", "首字母 缩写 收缩 缩合 acronym initials"],
  ["elastic-type", "Elastic Type", "弹性文字重排", "phive.pt",
    "Words stretch and squeeze, changing rows as a five-line poster takes shape.",
    "单词拉长、压扁、换行，最后排成五行海报。", "海报 伸缩 弹性 挤压 kinetic stretch"],
];

const scrollHelp = "Scroll or swipe up over the preview to advance. Scroll back to reverse. Use arrow keys, Home or End when focused.";
export const typeMotionApi = [
  { name:"options.images", type:"Record<string, string>", description:"Replace images by media key." },
  { name:"options.scrollDistance", type:"number", defaultValue:"auto", description:"Scroll distance in pixels from the first pose to the last." },
  { name:"options.time", type:"number", defaultValue:"0", description:"Seek in seconds and hold until the next scroll." },
  { name:"options.paused", type:"boolean", defaultValue:"false", description:"Lock the current position and let the page scroll." },
  { name:"options.onComplete", type:"() => void", description:"Called once each time you scroll to the end." },
];
export const typeTranslations: Record<string, string> = {
  "Text animation":"文字动效",
  [scrollHelp]:"在预览区向下滚动或向上滑动，反向可退回。聚焦后也可用方向键、Home 和 End。",
  "Replace images by media key.":"按素材键名替换图片。",
  "Scroll distance in pixels from the first pose to the last.":"从开头到结尾所需的滚动距离，单位为像素。",
  "Seek in seconds and hold until the next scroll.":"按秒定位，停留到下次滚动。",
  "Lock the current position and let the page scroll.":"锁定当前画面，将滚动交给页面。",
  "Called once each time you scroll to the end.":"每次向下滚到末尾时触发一次。",
};

export const typeEntries: MotionEntry[] = studies.map(([id, name, zh, domain, description, local, terms], index) => {
  typeTranslations[name] = zh;
  typeTranslations[description] = local;
  const slug = "type-" + id;
  return {
    slug, name, href: "/docs/animations/" + slug, category: "Text animation", description,
    keywords: `${zh} 文字动效 文字动画 滚动驱动 scroll 排版 字体 文字 标题 text animation typography ${terms} koppkev`,
    preview: `/assets/components/${slug}.webp`, sourceFile: slug + ".html",
    canvasWidth: 1056, canvasHeight: 660, responsive: true, viewportPlayback: true, recreatedHtml: true,
    instructions: scrollHelp,
    referenceUrl: `https://x.com/koppkev/status/2137501830749749572/video/${index + 1}`,
    referenceAuthor: "@koppkev", referenceAuthorUrl: "https://x.com/koppkev",
    referenceNotes: `Study ${index + 1} · ${domain}. Measured from the 30 fps clip curated by @koppkev. No source recordings are included.`,
    codeSource: "LeiBox scroll-driven typography with reversible tracks and local media.",
    referenceLicense: "Original designs belong to their creators. No license to the original sites or recordings is implied. Replace LeiBox branding and media for your own use.",
  };
});
