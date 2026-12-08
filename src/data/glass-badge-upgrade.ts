import type { MotionEntry } from './interaction-components';

export const GLASS_BADGE_UPGRADE_PROMPT = `制作 GlassBadgeUpgrade 玻璃徽章升级弹窗，使用原生 DOM、CSS 和 Three.js r128，可独立挂载到任意容器。

界面
- 默认640×640浅灰场景，背景#f1f1f1。中央白卡宽440px、圆角27px；阴影为0 26px 64px -16px rgba(0,0,0,.11)、0 10px 26px -8px rgba(0,0,0,.06)和1px极浅轮廓。容器窄于480px时左右留16px，卡片不超过可用宽；短容器能在场景内纵向滚动，不能截掉按钮。
- 上部248px高的三维画面，手机228px。天空左上#94c9ff、顶部中央#cfe8ff、右上#a8d4ff，向下渐隐到白色；最底部16%叠白雾。正文内边距10px 26px 33px，手机10px 22px 28px。
- 标题“Keep writing with Pro”，20.5px/26px、600字重、字距-.022em。正文“Your free trial is over. Your 40 sessions”换行“stay yours to read and export anytime.”，14.5px/21.5px、#606060，距标题9px、距按钮30px。字体为-apple-system、BlinkMacSystemFont、SF Pro Text、Inter、Segoe UI、Roboto、Helvetica、Arial、sans-serif，不下载字体。
- 两个等宽按钮纵排、间距8px、高40px、圆角10px，手机高44px；14px普通字重。主按钮黑色#131313白字“Upgrade to Pro”，次按钮白色、#e1e1e1边框、深色“Not now”。焦点环#376cbd、3px、外偏4px。按下仅缩放至.986，不上浮。

真实三维徽章
- 不用图片或视频代替三维主体。徽章轮廓是两个中心重合、相差45°的圆角正方形的平滑并集：半边长b=.72、圆角r=.178、平滑系数k=.128。圆角框距离为length(max(abs(p)-(b-r),0))+min(max(q.x,q.y),0)-r；平滑最小值min(a,b)-max(k-abs(a-b),0)^2/(4k)。沿128个等分角度，在半径.15到1.45之间二分20次求零等值线。
- 主体挤出深.25、沿Z平移-.125；倒角厚.115、宽.088、8段，计算顶点法线。玻璃内沿由同形轮廓.942与.920倍组成环，挤出深.008、倒角厚.012宽.010、4段，前后放在Z=±.258。
- 中央勾的中心线依次连接(-.245,.022)、(-.065,-.158)、(.245,.152)。用半径.056的圆角笔画和圆弧端帽构造封闭轮廓，挤出深.036、倒角厚.018宽.014、4段，前后放在Z=±.288；背面绕Y转180°。勾底的玻璃轮廓半径.083、薄挤出.008、放在Z=±.266。勾面是钴蓝、靛紫和暗梅色渐变，保留薄白反射边，不能变成纯白勾。
- 透视相机距离8.6，基准宽440、高248时垂直视角31°，近远裁面.1和50。宽高变化时保持横向取景恒定：fov=2 atan(tan(31°/2)×(440/248)/(width/height))。
- 五枚徽章的位置(x,y,z)、缩放分别为主角(0,.15,0)/1.30，左上(-3.02,.98,-.55)/.63，右上(1.94,1.46,-1.35)/.48，左下(-2.10,-1.14,-1.15)/.43，右侧近景(3.60,.20,1.05)/1.18。主角清晰；左上轻微虚焦，右上及左下较虚，右侧放大并被画面边缘裁切。各徽章用独立组，主角左右微转并持续小幅漂浮。
- 自定义材质通过法线N、视线V、Fresnel=(1-clamp(dot(N,V),0,1))^2.35建立玻璃边。面内对角量g=clamp(.48+.42x-.48y,0,1)，由蓝(.24,.58,.88)过渡至粉(1,.60,.78)；中段混入淡蓝珍珠色。增加随视线变化的窄反射带，倒角加入钴蓝/洋红吸收、白色菲涅耳光及两个柔光箱高光。暖配角上紫下桃，主角悬停时向玫瑰粉过渡；高光保持层次，不将整张正面夹成白色。
- 五层场景从后向前合成。背景左下使用.55倍尺寸渲染目标、右上.65、左上.90、近景.38，像素比最多2。每个模糊方向采用中心权重.227027及±1.384615偏移权重.316216、±3.230769偏移权重.070270。左下/右上/左上各一组横纵模糊、步长.95/.80/.48；近景两组、步长.88，后组乘1.42。模糊和合成使用预乘透明度，防止黑边。主徽章下方有随弹跳缩放、变淡的椭圆蓝影。

状态与运动
- 初始打开，卡片从缩放.955、下移6px、透明度0进入；透明度360ms、位移缩放420ms，缓动cubic-bezier(.22,1,.36,1)。五徽章约.34/.42/.46/.48/.40秒依次弹入；约.86/1.02/.98/.94/1.08秒完成一圈Y旋转。缩放弹簧刚度165阻尼11.8，Y旋转58/10.8，X翻转56/10.2，纵向92/7.6，Z摆动85/7.2。真实dt最大.05秒，再分成不超过1/120秒的子步积分，速度乘exp(-damping×step)。
- 主按钮悬停或键盘聚焦时，主徽章X反向翻转360°、向上施加2.8速度脉冲；其余四枚按55/95/75/120ms延迟小幅弹跳。重复触发间隔至少.52秒，连续操作从当前速度接续。离开后粉色材质回到默认值。主按钮叠椭圆渐变，中心跟随横向指针，黑、深蓝、靛蓝、紫粉再回黑；进入以7.5、离开4.2的指数速度淡入淡出，光斑横向位置用110/18弹簧追随。点击保留动画并调用onUpgrade，不伪造订阅成功。
- Not now或Escape关闭卡片，透明度220ms、缩放240ms；随后显示“Replay modal”按钮，点击重新初始化动画。隐藏控件退出焦点顺序，焦点原在弹窗内时返回重播按钮。Tab在弹窗的两个按钮内循环；键盘只处理本实例内的事件。
- 支持open、paused、reducedMotion、locale、title、description、primaryLabel、secondaryLabel、background、autoFocus、onUpgrade、onOpenChange。open的外部更新不触发用户回调；默认不抢宿主焦点，autoFocus可显式启用。locale为en或zh，中文默认“使用 Pro 继续写作”“免费试用已结束。你的 40 次写作记录仍可随时阅读与导出。”“升级到 Pro”“暂时不用”“重新播放弹窗”。文案以textContent写入。
- 暂停保留当前姿态和时间；减动效直接展示静止的完整徽章，不自动翻转。离屏、页面隐藏、关闭时取消渲染，恢复后重置计时基准、不补算跳秒。WebGL不可用时显示同配色的静态徽章，文本、关闭和重播仍可用；上下文恢复后恢复三维绘制。
- 样式和ID隔离于ShadowRoot，支持多实例。update不重建整个场景；destroy清理RAF、延时、观察器、媒体监听与事件，释放所有几何、材质、渲染目标和WebGL上下文。提供React、Vue、Svelte、Solid、Preact、Vanilla原生入口，不能用iframe代替组件。`;

export const GLASS_BADGE_UPGRADE_API = [
  { key: 'open', type: 'boolean', defaultValue: 'true', en: 'Show or dismiss the card without emitting a user callback.', zh: '显示或关闭卡片；外部更新不触发用户回调。' },
  { key: 'paused', type: 'boolean', defaultValue: 'false', en: 'Freeze the current badge poses and animation clock.', zh: '暂停当前徽章姿态与动画时钟。' },
  { key: 'locale', type: '"en" | "zh"', defaultValue: '"en"', en: 'Language for default copy and accessible feedback.', zh: '默认文案与无障碍反馈的语言。' },
  { key: 'title', type: 'string', en: 'Replace the heading as plain text.', zh: '以纯文字替换标题。' },
  { key: 'description', type: 'string', en: 'Replace the description; newline characters preserve line breaks.', zh: '替换描述，换行符会保留分行。' },
  { key: 'primaryLabel', type: 'string', en: 'Label of the upgrade action.', zh: '升级操作的按钮文字。' },
  { key: 'secondaryLabel', type: 'string', en: 'Label of the dismiss action.', zh: '关闭操作的按钮文字。' },
  { key: 'background', type: 'string', defaultValue: '"#f1f1f1"', en: 'Scene background without changing the host page.', zh: '场景背景色，不改变宿主页面。' },
  { key: 'autoFocus', type: 'boolean', defaultValue: 'false', en: 'Explicitly move focus into this card when it opens.', zh: '打开时主动将焦点移入本卡片。' },
  { key: 'onUpgrade', type: '() => void', en: 'Handle the upgrade action; no payment or subscription is created automatically.', zh: '处理升级操作，组件不会自动创建支付或订阅。' },
  { key: 'onOpenChange', type: '(open: boolean) => void', en: 'Receive open changes caused by this instance’s user controls.', zh: '接收本实例用户操作引起的开合变化。' },
];

export const GLASS_BADGE_UPGRADE_ENTRY: MotionEntry = {
  slug: 'glass-badge-upgrade', href: '/docs/animations/glass-badge-upgrade',
  name: 'Glass Badge Upgrade Dialog', category: 'Dialog interaction',
  description: 'Five pearlescent 3D badges float above an upgrade dialog. Hover the action to flip the hero badge and sweep blue-pink light across the button.',
  keywords: '玻璃 徽章 升级 弹窗 会员 订阅 珠光 翻转 景深 对话框 Pro upgrade modal dialog badge glass pearl iridescent three shader Jib jbedln',
  preview: '/assets/components/glass-badge-upgrade.png', sourceFile: 'keep_writing_with_pro.html',
  originalHtml: '/motion/glass-badge-upgrade-original.html', recreatedHtml: true,
  canvasWidth: 640, canvasHeight: 640, responsive: true, viewportPlayback: true,
  instructions: 'Hover or focus Upgrade to Pro to flip the badge. Not now or Escape closes the dialog; Replay modal brings it back.',
  prompt: GLASS_BADGE_UPGRADE_PROMPT,
  referenceUrl: 'https://x.com/jbedln/status/2129860651417833592/video/1',
  referenceAuthor: 'Jib · @jbedln', referenceAuthorUrl: 'https://x.com/jbedln',
  referenceNotes: 'The user supplied a Gemini HTML recreation of Jib’s clip. Its Three.js r128 geometry, procedural material and layered blur were refined, then adapted to a scoped, configurable native component. The original application shader was not supplied; visible material and motion are reconstructed. The reference video is not distributed.',
  referenceLicense: 'User-supplied Gemini recreation adapted at the user’s request. The visual reference did not include a separate design license. Three.js retains its MIT notice; the adaptation is not represented as the original author’s source.',
  codeSource: 'User-supplied Gemini recreation, refined for LeiBox with a scoped Three.js scene, accessible controls and six native framework adapters.',
};

export const glassBadgeUpgradeTranslations: Record<string, string> = {
  [GLASS_BADGE_UPGRADE_ENTRY.name]: '玻璃徽章升级弹窗',
  [GLASS_BADGE_UPGRADE_ENTRY.description]: '五枚珠光立体徽章悬浮于升级弹窗上方，悬停按钮时主徽章翻转，蓝粉光带随指针移动。',
  [GLASS_BADGE_UPGRADE_ENTRY.instructions!]: '悬停或聚焦“Upgrade to Pro”触发徽章翻转；点击“Not now”或按 Esc 关闭，再点击重播按钮重新打开。',
  'Dialog interaction': '弹窗交互',
  ...Object.fromEntries(GLASS_BADGE_UPGRADE_API.map(({ en, zh }) => [en, zh])),
};
