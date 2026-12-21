import type { MotionEntry } from "./interaction-components";

const menu = {
  name: "Landmark Language Menu",
  description: "Switch languages to see the menu rewrite itself letter by letter as a miniature landscape rises above the divider.",
  instructions: "Open the language picker at the bottom and select a language. Use ↑ and ↓ to browse, Enter to select and Esc to close. Try the theme and column switches too.",
};
const cat = {
  name: "GitHub Cat Button",
  description: "The cat follows your pointer, jumps out of the GitHub mark and peeks back in when you move away.",
  instructions: "Hover over the button, then move away to let the cat return. On a touchscreen, tap once. With a keyboard, focus the button and press Enter.",
};

type Option = { key: string; type: string; defaultValue?: string; en: string; zh: string };
const langs = '"en" | "de" | "es" | "pt" | "tr" | "ja" | "zh"';
export const menuCatApi: Partial<Record<string, Option[]>> = {
  "country-menu": [
    { key:"first", type:langs, defaultValue:'"en"', en:"Initial menu language.", zh:"菜单初始语言。" },
    { key:"dark", type:"boolean", defaultValue:"false", en:"Start with a dark menu.", zh:"初始使用深色菜单。" },
    { key:"onLanguageChange", type:`(language: ${langs}) => void`, en:"Receive the chosen language code.", zh:"接收选中的语言代码。" },
    { key:"onColumnsChange", type:"(columns: 2 | 3) => void", en:"Apply the chosen column count to your layout.", zh:"将选中的列数应用到页面布局。" },
    { key:"onThemeChange", type:"(dark: boolean) => void", en:"Receive local theme changes.", zh:"接收菜单主题变化。" },
    { key:"onAction", type:'(action: "mcp" | "feedback" | "follow") => void', en:"Connect the three menu actions to your own destinations.", zh:"为上方三个菜单项设置实际操作。" },
  ],
  "github-cat": [
    { key:"label", type:"string", defaultValue:'"GitHub"', en:"Text next to the cat.", zh:"猫咪旁的按钮文字。" },
    { key:"size", type:"number", defaultValue:"18", en:"Size of the mark in pixels.", zh:"图标尺寸，单位为像素。" },
    { key:"eyes", type:"boolean", defaultValue:"true", en:"Draw the cat’s eyes during motion.", zh:"运动时显示猫咪的眼睛。" },
    { key:"white", type:"boolean", defaultValue:"false", en:"Use a light cat with a dark outline outside the mark.", zh:"猫咪跳出图标后使用浅色填充和深色轮廓。" },
    { key:"disabled", type:"boolean", defaultValue:"false", en:"Disable activation and pointer tracking.", zh:"禁用点击和指针跟随。" },
    { key:"onClick", type:"() => void", en:"Handle activation separately from the animation.", zh:"处理按钮点击，独立于猫咪动画。" },
  ],
};

const source = {
  responsive: true, recreatedHtml: true, viewportPlayback: true,
  canRedistributeSource: false,
  referenceLicense: "Submitted React source. Upstream author and redistribution rights have not been verified.",
};

export const menuCatEntries: MotionEntry[] = [
  {
    ...source, ...menu,
    slug:"country-menu", href:"/docs/animations/country-menu", category:"Menu interaction",
    keywords:"语言切换 地标 选择器 国际化 多语言 国家 菜单 风景 城市 逐字 翻译 country language menu picker i18n globe landmarks",
    canvasWidth:560, canvasHeight:420, preview:"/assets/components/country-menu.png", sourceFile:"country-menu.html",
    codeSource:"Adapted from submitted React menu code. The seven scenes combine newly rendered 3D models with animated SVG sprite sheets.",
    referenceNotes:"The original Blender images were not included. The new illustrations follow the submitted layout and animation, with adjustments for legibility and timing.",
    prompt:`制作一个带七种地标动画的多语言菜单。容器居中，使用系统无衬线字体 -apple-system, BlinkMacSystemFont, Segoe UI, Microsoft YaHei, sans-serif。菜单宽232px，上方右对齐 Pricing、黑底白字 Log in 胶囊和直径36px的双线菜单图标，间距16px。下方相隔12px，白色卡片内边距5px、圆角18px、0.5px浅灰轮廓，阴影0 12px 28px -6px rgba(0,0,0,.1)。六行均高38px，字重400，字号15px，行高20px。上三行是圆圈星形图标 MCP、气泡 Feedback、X 形图标 Follow on X。1px分隔线，上下各留5px。下三行是 Theme、Columns、Language，右对齐浅灰色选择器。日月图标切换白色与 #141414 菜单，二列三列用竖条图标表示，36×28的白色滑块以320ms滑动。主题和列数只改变局部状态并通知宿主，三个操作行通过回调处理。
语言胶囊高28px，右下角固定，文字宽度加40px留给地球和边距。点击用380ms cubic-bezier(.32,.72,0,1)向左上展开为148×232px的列表，内边距4px，七行各32px，选中项带勾，悬停块随指针或方向键移动。依次是 English、Deutsch、Español、Português、Türkçe、日本語、简体中文，选中后菜单连同顶栏全部翻译，语言名保持本地写法。用组合框和列表框语义，支持上下、回车、空格、Esc、Tab、触屏及点外关闭。地球由圆、赤道和四条经线组成，经线初始经度25、-25、155、205度，横半径为9乘经度正弦的绝对值，背面透明度.28，1.5秒转一周。
文字按字符分层。旧字每字隔12ms，240ms内上移.55em、旋转-7度、缩至.86并模糊4px淡出。新字延后60ms，每字隔17ms，从下方.62em、9度、.82倍、模糊5px开始用460ms回正。卡片720ms内缩至.982、弹到1.005再归位，行自下而上间隔45ms上提3px再落下，图标依次转动。
在上半区232×124px独立裁切，左侧留给文字，右侧搭建三维微缩景观，正交相机从正面略微俯视，暖色主光从左上方照入，冷色轮廓光和半球光补光，建筑自投影。模型的檐口、窗格、栏杆、拱顶、植被要有真实厚度。每个可动部件按同一相机渲染成独立透明图层，至少三倍精度，运行时配合矢量交通工具与逐帧图集，无需加载三维引擎。英语画纽约高楼、自由女神、双向黄出租和鸽群。德语画雪山、城堡、甲壳虫与落叶。西班牙语画圣家堂、红花和风车，叶片绕(149,102)和(174,94)每秒转95度和80度。葡萄牙语画里约海湾、基督像、缆车和金刚鹦鹉。土耳其语画清真寺、热气球、轮渡与海鸥。日语画富士山、鸟居、五重塔、列车与46片樱花。中文画青山、流云、飞檐红塔、檐铃、松林、四盏红灯笼和前后掠过的两只飞鹤。每层延迟0至260ms，上升偏移百分数104×(1+7.5t)×exp(-7.5t)，t为延迟后的秒数。车辆独立横穿，灯笼随正弦横摆上浮，飞鸟用16帧振翅，花瓣用24帧翻转，水面24帧循环。选择后等100ms，2.25秒后反序退场560ms，打断时两倍速退场，仅进入最后所选语言。按需解码，减少动态效果时直接替换文案，不播放景观。清理定时器、动画帧、观察器与事件。`,
  },
  {
    ...source, ...cat,
    slug:"github-cat", href:"/docs/animations/github-cat", category:"Button interaction",
    keywords:"GitHub 猫咪 逃跑 跟随 鼠标 悬停 按钮 小猫 跳跃 章鱼猫 cat octocat hover pointer button svg mascot",
    canvasWidth:384, canvasHeight:288, preview:"/assets/components/github-cat.png", sourceFile:"github-cat.html",
    codeSource:"Adapted from the submitted React component and procedural SVG pose animation. The GitHub mark belongs to GitHub.",
    referenceNotes:"The button is a local interaction demo. It does not perform authentication or contact GitHub.",
    prompt:`实现一颗会逃跑的 GitHub 猫咪按钮，居中，186×48px，圆角999px，无边框，背景#f4f4f4，文字黑色，系统字体 -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif，15px、500字重，水平间距10px。悬停时混入6%黑色，150ms过渡，按下缩至.985。左侧18×18px的图标与文字 GitHub 居中。按钮裁切自身圆角，图形不能挡住点击。独立支持文案、尺寸、眼睛、反色猫、禁用与点击事件，演示不连接第三方登录。
图标使用24×24局部坐标，圆心(12,12)、半径10。静止外轮廓用这条路径填当前文字颜色：M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z。运动时以猫头、双眼椭圆、肩部、四条圆头曲线腿和一条扬起的尾巴绘制两份同步姿态。圆内用蒙版挖空猫的轮廓，眼睛保留黑色。圆外用偶奇裁切绘制实心猫，描1个单位背景边线。图标偏移来自实际按钮布局，按尺寸除24缩放，监听容器变化。蒙版和裁切ID按实例隔离。
鼠标进入，90ms睁眼，头部左右目标为(x-12)/40，上下为(y-12)/26，限制到正负1。按秒积分速度，弹簧系数300，阻尼27，步长上限.05。距图标中心13以内注视220ms，否则500ms。提前离开则停看450ms、120ms闭眼。受惊后70ms下蹲，140ms向左跳14.5、向上13.5，150ms悬空抖动，120ms落到距原点16.6的位置。四足交替原地打滑140ms再加速奔向左边界，速度235单位每秒。完全出界就停帧。指针离开550ms后从左边探头320ms，张望500ms，以每秒85单位小跑回图标旁，110ms蓄力、320ms沿高度8.5的正弦弧跳回，620ms衰减回弹并闭眼。探头和小跑时再次被碰到可转身逃跑。触屏或键盘激活模拟停留900ms。减少动态效果时只显示静态按钮。销毁清理帧、计时器、事件及尺寸观察器。`,
  },
];

export const menuCatTranslations = Object.fromEntries([
  [menu.name,"地标语言切换菜单"],
  [menu.description,"切换语言时，菜单文字逐字翻转，对应的地标从分隔线上升起。"],
  [menu.instructions,"点击底部的语言选项切换语言，也可用上下键浏览、回车选择、Esc 关闭。试试切换主题和列数。"],
  [cat.name,"GitHub 猫咪逃跑按钮"],
  [cat.description,"猫咪跟着指针转头，受惊后跳出 GitHub 图标。移开鼠标，它会探头跑回来。"],
  [cat.instructions,"鼠标悬停后移开，等猫咪跑回来。触屏轻点一次，键盘聚焦后按回车。"],
  ...Object.values(menuCatApi).flatMap(api => api!.map(({en,zh})=>[en,zh])),
]);
