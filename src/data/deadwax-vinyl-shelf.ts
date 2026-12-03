import type { MotionEntry } from './interaction-components';

export const DEADWAX_PROMPT = `制作一个可嵌入容器的黑胶唱片收藏组件，使用 React、GSAP 3.12.7 和 CSS 立体变换，完整实现书架与水平堆叠两种视图。
默认浅暖灰纸底，当前专辑主题色铺在上部约 58% 高度；右上角状态文字，左上角可替换品牌，中间是 Shelf / Pile 两段式切换。书架视图左下角显示艺术家、粗体专辑名和两项元数据，中间展示方形封套，黑胶唱片从右侧露出，唱针置于右上。底部是密集竖排书脊与薄木搁板。
书脊高度按容器高度计算，宽度约为高度的 8.5%，间距 3 像素；少量唱片居中排列，避免把书脊拉成宽色块。每本有纵向高光、纸张磨损纹理、竖排专辑与艺术家文字、底部小圆形标记。鼠标悬停上提 10 像素。超过容器宽度时，滚轮和水平拖动带惯性循环浏览；只在书脊区域截获输入，不影响宿主页面滚动。
选片时，所选书脊先上提自身高度的 42%，持续 520 毫秒；唱片收回封套耗时 560 毫秒。接着主题色和文字更新，新的封套以 Y 轴负 90 度的侧面从书脊位置展开，用 980 毫秒、60 毫秒延迟回到展示位。旧封套用 760 毫秒转成正 90 度侧面并回架，随后用 320 毫秒落回搁板。新唱片在 1600 毫秒时开始滑出，持续 820 毫秒，同时回转 70 度。使用两层真实封套，包含正面、背面、左右书脊与上下边缘。CSS 顺序必须是平移、透视、缩放、Z 轴旋转、Y 轴旋转。缓动分别为 cubic-bezier(.3,0,.2,1)、cubic-bezier(.65,0,.25,1)、cubic-bezier(.16,1,.3,1)。
唱片用重复径向渐变绘制沟槽，圆形中心标签带弧形专辑名、品牌和艺术家文字，叠静止锥形高光。真实播放时按每分钟 33⅓ 转逐渐加速，暂停时减速，唱针随状态落下或抬起；不得只播放动画却声称音频已开始。
Pile 模式左侧显示巨大唱片并裁出容器，背景色贯穿左侧约三分之二；小封套放左侧底部，右侧是两行粗体标题、专辑信息与横向书脊堆叠。竖向滚轮或拖动浏览堆叠。两种视图之间平滑移动同一批元素，播放与选中状态保持。
组件小于 810 像素宽时使用纵向书架，隐藏视图切换与右上状态。品牌和专辑信息放顶部，封套缩到容器宽的 56%，唱片和唱针随之缩放，播放器在色区底部，书架在容器底部。尺寸以容器为准，不读取整页宽度定位。
API 接收 records 数组，每项包含 id、title、artist、cover、color，可选 textColor、meta、price、spotifyAlbumId、audioSrc。可替换品牌和状态文字；defaultSelectedId 与 defaultView 设置初始状态；showPlayer 隐藏播放器；onSelect、onViewChange、onPlaybackChange 输出真实事件。音频优先使用 audioSrc；专辑流媒体通过 Spotify 官方嵌入接口加载，故障时显示原专辑入口，不承诺完整音乐时长。
组件获得焦点后方向键选片、空格播放，V 切换视图。标签支持左右键和 Home / End。支持触摸拖动、系统减动效和 reducedMotion 覆盖值；减动效立即落到正确状态。空数组显示空态，单张唱片也能展示。多实例不得共享选片、滚动、媒体或焦点状态。销毁时停止媒体，释放所有动画、观察器、监听器和字体引用。不修改宿主 URL 或 body。
所有六框架入口共享 React 唱片核心，并分别使用各自原生挂载、更新和销毁生命周期；显式列出 React、React DOM、GSAP 和 Lucide 依赖。独立演示打包运行依赖与字体，不用整站 iframe 代替组件实现。示例封面是可替换的专辑数据，只有用户启动播放时才尝试播放音乐。`;

export const DEADWAX_API = [
  { key: 'records', type: 'DeadwaxRecord[]', defaultValue: 'Demo collection', en: 'Album data with unique id, title, artist, cover and color. Empty and single-record collections are supported.', zh: '唱片数据，每项有唯一 id、标题、艺术家、封面与颜色；支持空集合和单张唱片。' },
  { key: 'brand', type: 'string', defaultValue: '"LEIBOX"', en: 'Brand text on the header and record labels.', zh: '页头与唱片标签上的品牌文字。' },
  { key: 'status', type: 'string', defaultValue: '"Records · Listening room"', en: 'Desktop status text; pass an empty string to hide it.', zh: '桌面右上状态文字，空字符串可隐藏。' },
  { key: 'defaultSelectedId', type: 'string', en: 'Initial selected record id. Selection is preserved when the collection updates if the id still exists.', zh: '初始唱片 id；更新集合后若该 id 仍存在则保留选中状态。' },
  { key: 'defaultView', type: '"shelf" | "pile"', defaultValue: '"shelf"', en: 'Initial layout. Containers narrower than 810 pixels use the shelf.', zh: '初始布局；小于 810 像素宽的容器使用书架。' },
  { key: 'showPlayer', type: 'boolean', defaultValue: 'true', en: 'Show the native audio or Spotify player. Media playback requires user input.', zh: '显示原生音频或 Spotify 播放器，播放需要用户操作。' },
  { key: 'onSelect', type: '(record: DeadwaxRecord) => void', en: 'Called when a newly selected sleeve begins to unfold.', zh: '新选中封套开始展开时回调，返回唱片数据。' },
  { key: 'onViewChange', type: '(view: "shelf" | "pile") => void', en: 'Called on a user layout change or the mobile shelf fallback.', zh: '用户切换布局或自动切换移动端书架时回调。' },
  { key: 'onPlaybackChange', type: '(playing: boolean, record: DeadwaxRecord) => void', en: 'Reports actual media playback events rather than a decorative spinning state.', zh: '根据真实媒体事件回报播放状态，不将旋转动画当作播放成功。' },
];

export const DEADWAX_ENTRY: MotionEntry = {
  slug: 'deadwax-vinyl-shelf', href: '/docs/animations/deadwax-vinyl-shelf', name: 'Deadwax Vinyl Shelf', category: 'Gallery interaction',
  description: 'Pull a vinyl sleeve from a textured record shelf, slide out the disc and switch to a horizontal pile with album-colored backgrounds.',
  keywords: '黑胶 唱片 唱片架 书架 专辑 音乐 播放器 抽片 立体封套 堆叠 vinyl record shelf pile album music player deadwax filatov',
  preview: '/assets/components/deadwax-vinyl-shelf.png', sourceFile: 'deadwax-vinyl-shelf.html', recreatedHtml: true,
  canvasWidth: 1440, canvasHeight: 900, responsive: true, viewportPlayback: true,
  instructions: 'Scroll or drag the record spines to browse. Click a spine to pull out an album, use Shelf / Pile to change views, and click the record to play. Arrow keys select, Space plays and V changes the desktop view.',
  prompt: DEADWAX_PROMPT,
  referenceUrl: 'https://demo.filatov.design/deadwax/', referenceAuthor: 'Filatov Design', referenceAuthorUrl: 'https://filatov.design/',
  referenceNotes: 'A new React and GSAP implementation of the referenced interaction. The six framework adapters share the same React scene inside LeiBox’s scoped native surface. The collection branding is replaceable and the demo uses LEIBOX.',
  referenceLicense: 'No license for the reference website or album artwork is implied. Demo artwork remains linked to Spotify; replace it with your own assets for production. Archivo and Martian Mono retain their SIL Open Font License notices.',
  codeSource: 'Reusable React/CSS 3D sleeve scene with GSAP timing, adapted to LeiBox’s six framework lifecycle entries. Spotify is used only as an optional external audio embed.',
};

export const deadwaxTranslations: Record<string, string> = {
  [DEADWAX_ENTRY.name]: '黑胶唱片书架',
  [DEADWAX_ENTRY.description]: '从有纸张纹理的唱片架抽出立体封套，滑出黑胶唱片，并切换为横向堆叠，背景随专辑配色变化。',
  [DEADWAX_ENTRY.instructions!]: '滚轮或拖动书脊浏览，点击书脊抽出专辑；Shelf / Pile 切换布局，点击唱片播放。方向键选片，空格播放，V 切换桌面视图。',
  ...Object.fromEntries(DEADWAX_API.map(({en,zh}) => [en,zh])),
};
