import type { MotionEntry } from "./interaction-components";

const ideas = [
  ["morphing-menu", "Morphing Menu", "双栏变形菜单", "primeasialeather.com",
    "The two dots expand into a menu. Point to Leathers to reveal the second panel.",
    "点击右上角的双点，悬停或点按 Leathers 展开左侧图文栏。",
    "右上白圆双点变为橙色关闭按钮，白色圆角面板从按钮向左下展开至半屏，主链接、辅助链接和底部摄影卡依次出现。左半屏暗化并露出镂空字标，子菜单从中缝向左下展开，三张等高卡片交错显示。"],
  ["bouncy-bar", "Bouncy Bar", "回弹导航条", "sunday.ai",
    "Open the centered bar to reveal five links and a story preview with a soft bounce.",
    "点击顶部居中的菜单键，导航条回弹展开，露出五个链接与故事预览。",
    "白底居中机器人影片和黄色胶囊按钮。顶部白条由126×24向两侧及下方弹开至330×149，背景压暗，字标保持居中。左侧纵排链接，右侧圆角预览切换，页脚三段小字。"],
  ["layered-drawer", "Layered Drawer", "叠色下拉导航", "jobyaviation.com",
    "Open the cream bar to send bands of color down over the aircraft.",
    "点按左上角，色带从导航条下方依次落下，展开蓝色菜单。",
    "飞机机翼照片上覆盖奶油色圆条，点击左侧横线，字标展开，条形背景消失。桃、橙、蓝、藏蓝和亮蓝色板依次下落，停在画面高度61%，五个大号链接及两组辅助链接逐行出现。"],
  ["side-push", "Side Push", "侧推导航", "inversa.com",
    "Menu pushes the coastline aside. Move through the links to shift the lime marker.",
    "点击 Menu 将海岸推向左侧，在各链接之间移动以切换荧光标记。",
    "固定两侧顶栏，海岸和标题一起向左平移50%并压暗，右侧黑色菜单同步推入。五行白字通过遮罩由下向上错开出现，悬停项变荧光黄并显示圆点。下方有社交链接、切角按钮和页脚。"],
  ["bottom-bar", "Bottom Bar", "底部伸展菜单", "flowty.co",
    "Tap the left end of the floating bar to stretch it into a compact menu.",
    "点击悬浮底栏左端，展开分组菜单，点击下方叉号收起。",
    "深色排版与紫色光晕上方悬浮186×23浅紫灰底栏。三个控件淡出后面板向上延伸至172×196，底部上移30，四条大链接、分隔线、双列辅助链接、下载按钮分组显现，独立关闭键在下方。"],
  ["serif-drawer", "Serif Drawer", "衬线侧抽屉", "brunellocucinelli.com",
    "Open the left drawer to bring the serif links into focus over a blurred hillside.",
    "点击左上角菜单，山景逐渐失焦，衬线字链接依次显现。",
    "夜色山景上居中衬线欢迎语，左上角白色小方块向右下展开至约三分之一宽、接近满高。背景同步模糊变暗，七个衬线分类和底部辅助链接逐个淡入，悬停强化当前项。"],
  ["diagonal-slide", "Diagonal Slide", "斜切导航", "exoape.com",
    "Slide the dark menu over the page and hover Studio to change the portrait.",
    "点按 Menu 让深色菜单斜切入场，悬停 Studio 切换左侧影像。",
    "威尼斯全幅背景覆盖三行超大白字，黑色菜单从上往下倾斜滑入，边界逐渐回正，左侧竖幅照片随动，右侧四条链接通过逐行遮罩上升，悬停带来下划线和照片交叉切换。"],
  ["expanding-pill", "Expanding Pill", "胶囊展开导航", "fourmula.ai",
    "Open Menu inside the pill. Switch the theme while the product photos orbit the upload target.",
    "点击胶囊内的 Menu 展开分组，月亮键切换主题，商品图围绕上传区转动。",
    "白色页面中心八张圆角时装图片环绕附件按钮旋转。顶端黑色胶囊位置固定，浅灰背景从胶囊周边扩大成111×239的菜单，含主链接、分隔线、条款和社交链接。页面保留主题键、进度和右侧分类。"],
  ["page-drop", "Page Drop", "整页下沉导航", "realevate.agency",
    "Choose Our Selection to drop the page below four property cards. Click the miniature page to return.",
    "点击 Our Selection，下沉的页面露出四张房产卡，点击缩小的页面返回。",
    "白色房产首页包含深蓝横向滚动标题、中央方图和右下角触发组。整页从顶部中心缩至44.5%，下降到79%高度。浅灰背景上四张分色竖卡从左到右错峰升起，上方竖排标题、下方风景图。点击页面缩略图还原。"],
  ["push-down-drawer", "Push-down Drawer", "下推式抽屉", "cominvi.com.mx",
    "Open the orange menu button to push the mine scene below three columns of links.",
    "点击右上角按钮，矿区画面下移，露出三列导航和语言切换。",
    "深色矿区首屏，左侧两行白色标题，右下角并排两张带白色标签的图片卡。点击右上圆键时橙色叉号旋入，整页缩到97%并下推至48.5%高度，顶部露出三列分组和社交、双语控件。"],
];

export const navigationSlugs = ideas.map(([id]) => "nav-" + id);
export const navigationTranslations: Record<string, string> = { "Navigation interaction": "导航交互" };
export const navigationEntries: MotionEntry[] = ideas.map(([, name, zh, domain, description, translation, detail], index) => {
  const slug = navigationSlugs[index];
  navigationTranslations[name] = zh;
  navigationTranslations[description] = translation;
  return {
    slug, href: "/docs/animations/" + slug, name, category: "Navigation interaction",
    description, keywords: `${zh} 导航栏 菜单 动效 navigation menu ${name} ${domain} koppkev`,
    sourceFile: slug + ".html", preview: `/assets/components/${slug}.webp`,
    canvasWidth: 1056, canvasHeight: 660, responsive: true, viewportPlayback: true, recreatedHtml: true,
    referenceUrl: `https://x.com/koppkev/status/2132780215038571005/video/${index + 1}`,
    referenceAuthor: "@koppkev", referenceAuthorUrl: "https://x.com/koppkev",
    referenceNotes: `Clip ${index + 1} · ${domain}. Motion reconstructed from the visible recording. The example scenes use generated illustrations and an original 3D render.`,
    referenceLicense: "The design references belong to their respective authors. This demo uses separately created media and does not include the source recording.",
    codeSource: "Independent LeiBox DOM and CSS implementation. Lucide icons and Geist font retain their licenses.",
    prompt: `实现 ${name}（${zh}），独立可操作的原生 DOM 导航。以660×412为设计基准，窄屏重排，避免裁切。${detail} 使用可替换的本地照片，真实按钮与文字。开合持续约400至800毫秒，快速反向从当前姿态接续。支持触屏、键盘、Esc 返回、焦点恢复、减少动态效果和多实例销毁。通过 open 控制状态，onOpenChange 响应手动开合，onNavigate 接收选中项目文字。`,
  };
});

export const navigationApi = [
  {name:"options.open",type:"boolean",defaultValue:"false",description:"Set the open state without emitting a change."},
  {name:"options.onOpenChange",type:"(open: boolean) => void",description:"Receive user-initiated menu changes."},
  {name:"options.onNavigate",type:"(label: string) => void",description:"Handle a selection in the host application."},
  {name:"options.images",type:"Record<string, string>",description:"Replace demo media by name with local image or video URLs."},
  {name:"options.labels",type:"Record<string, string>",description:"Replace link text by its original name."},
];
