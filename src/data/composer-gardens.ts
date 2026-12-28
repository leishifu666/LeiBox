import type { MotionEntry } from "./interaction-components";

const themes = [
  ["meadow","Meadow Breeze","风吹花甸","Wildflowers sway along the top of the composer.","野花从输入框左侧长出，拂过花朵时花茎会弯曲回弹。","草地 野花 蝴蝶"],
  ["sakura","Cherry Blossom","一枝春樱","Pink blossoms open along a growing cherry branch.","粉色樱花沿着枝条绽放，压缩时花瓣随枝条退回。","樱花 春天 粉色"],
  ["lotus","Lotus Rain","小荷听雨","A dragonfly glides over lotus leaves and flowers.","荷叶和莲花沿输入框铺开，蜻蜓在花间盘旋。","荷花 蜻蜓 夏天"],
  ["wheat","Sunlit Wheat","向阳麦浪","Wheat and sunflowers follow the context level.","麦穗和向日葵依次生长，指针经过时麦浪轻摇。","向日葵 麦田 金色"],
  ["maple","Autumn Maple","枫叶流丹","Scarlet maple leaves unfurl above the composer.","红枫沿输入框上沿展开，压缩后落叶随用量回落。","枫树 落叶 秋天"],
  ["plum","Winter Plum","雪里寻梅","A small bird hops between snowy plum blossoms.","红梅在积雪的枝头开放，小鸟在花枝间跳跃。","梅花 冬天 小鸟"],
] as const;

export const gardenApi = [
  { name:"options.percent", type:"number", defaultValue:"87", description:"Context usage from 0 to 100." },
  { name:"options.stripOnly", type:"boolean", defaultValue:"false", description:"Render just the transparent garden above your own input." },
  { name:"options.dark", type:"boolean", defaultValue:"system", description:"Override the system color scheme." },
  { name:"options.onChange", type:"(percent: number) => void", defaultValue:"—", description:"Reports changes made with the slider or compression button." },
  { name:"options.paused", type:"boolean", defaultValue:"false", description:"Pause growth, wind and seasonal motion." },
];
const instructions = "Drag the percentage to grow the garden, brush the plants, or compress to reduce usage.";
export const gardenTranslations: Record<string,string> = {
  "Composer garden":"输入框花园",
  [instructions]:"拖动用量滑杆让花园生长，划过花草或点「压缩」看它们收拢。",
  "Context usage from 0 to 100.":"上下文用量，范围为 0 到 100。",
  "Render just the transparent garden above your own input.":"仅渲染透明花园条，可放在自己的输入框上方。",
  "Override the system color scheme.":"手动设置深浅色。默认跟随系统。",
  "Reports changes made with the slider or compression button.":"拖动用量或点击压缩时返回新百分比。",
  "Pause growth, wind and seasonal motion.":"暂停生长、风吹和季节动效。",
};
export const gardenEntries: MotionEntry[] = themes.map(([id,en,zh,description,local,terms],index)=>{
  const slug = "garden-"+id;
  gardenTranslations[en] = zh;
  gardenTranslations[description] = local;
  return {
    slug, name:en, description, instructions, category:"Composer garden", href:"/docs/animations/"+slug,
    keywords:zh+" 输入框花园 雷师傅 原创 LeiShiFu 上下文 用量 压缩 生长 开花 AI context composer garden "+terms,
    preview:"/assets/components/"+slug+".webp", sourceFile:slug+".html",
    canvasWidth:800, canvasHeight:420, responsive:true, viewportPlayback:true, recreatedHtml:true,
    original:true, referenceAuthor:"雷师傅",
    codeSource:"雷师傅原创 · LeiBox Composer Garden",
    prompt:`原作者为雷师傅。制作「${zh}」上下文用量花园。${local} 以 ${terms} 为视觉主题，用 Canvas 2D 绘制细枝、叶片、花朵与季节生物。透明画布高 48px，横向内缩 8px，紧贴最大宽 560px、圆角 22px 的输入框上沿，用量 0 时保持空白。按 78 单位高度换算画布，两端各留 18 单位，根部位于 y=77。像素比限制在 1 到 2。按位置固定每一株的颜色、方向和高低，分开绘制茎叶和花瓣，保持根部不移动。用量增长时从左至右逐株长高、舒展并开花，减少时从右往左收拢。增加 d 个百分点持续 min(2200,540+18d) 毫秒，减量持续 min(3100,630+32d) 毫秒，压缩时承接当前生长进度。生物按 ${[13,15,10,11,18,16][index]} 秒的周期活动。指针和触摸对经过的植株施力，用阻尼弹簧回到原点。输入框底部提供可键盘操作的百分比滑杆、压缩到三分之一和明暗切换，默认 87%。仅用本地数字演示，不收集消息。支持传入 percent、dark、stripOnly、onChange、paused 和 reducedMotion，减少动效时直接绘制目标状态。仅花园模式隐藏整个输入框和底色。离屏停止绘制，销毁时清理监听、计时器和观察器。`,
  };
});
