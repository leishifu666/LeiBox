import type { MotionEntry } from './interaction-components';

export const DOT_STATUS_PROMPT = `制作一个极简的 Dot 工作状态组件，纯 DOM、CSS 和 requestAnimationFrame 实现，不增加运行时依赖。
白色画布中只有一枚居中的 #efefef 胶囊。以 1440×1440 为设计坐标，胶囊收起时约608×368、展开时848×368，圆角184；整体用2.4秒周期、约1.5%幅度的连续正弦缩放缓慢呼吸。胶囊、圆点和emoji共用同一缩放层；不把视频中整数像素的边界检测值用于呼吸，不每帧改动高度。任意容器保持比例，按容器宽高的较小值缩放并居中，不截断、不污染宿主样式。
胶囊内有三个灰点，直径80、中心相距120；通过连续透明度从约#9f9f9f到#c6c6c6依次明暗呼吸，不逐帧取视频颜色。展开时点组向右移动120，左侧出现约170像素的立体彩色 emoji，中心约在(512,720)。胶囊展开和收起用首尾速度、加速度均为零的五次缓动；emoji伴随模糊、缩放、微转动消失或切换。透明图集的前后两帧通过独立混合层交叉插值，去掉素材中已烘焙的呼吸缩放，再跟随整体连续呼吸，避免重复放大和30fps阶梯感。不使用整张场景图片或视频代替组件。
完整循环14.4秒：约0.8秒地球进入，2.4秒渐隐并收缩，3.2秒火箭进入，5.05秒月相，7.5秒月亮脸，8.8秒土星，10秒飞碟，11.2秒外星人，12.4秒挥手，14.18秒回到三个点。月相会逐步盈亏，火箭有细微晃动，土星缓慢摆动，飞碟有倾转，手掌挥动。emoji图像应作为透明素材内嵌，明确其实际来源与许可，不把第三方图像冒称为原创或MIT。
胶囊本身是原生button。点击、Enter或空格暂停/继续；左右方向键切到前后一个emoji，Home或R从头重播。暂停冻结图形、灰点和时间，快速重复操作接续当前状态。保持画布简洁，不额外堆放标题、说明或控制条。提供可见焦点和只在状态变化时更新的aria-live，焦点不因切换丢失。
参数包括height、reducedMotion、paused、loop、speed（0到4之间的正数）、time（秒，0到14.4）、onStateChange和onPausedChange。update(time)精确定位并保留暂停状态；loop=false播完停止，重播可再次运行；外部更新paused不触发用户操作回调。getState返回time、phase和paused。页面隐藏、离屏和系统减动效时不推进时间；减动效默认展示静止地球，点击改为显示下一个emoji，按钮名称也相应更新，左右键仍可手动切换。恢复时不跳秒，更新参数不重建整个组件。ShadowRoot隔离多实例，销毁释放RAF、观察器和监听器。提供六框架原生生命周期入口和自包含HTML演示，运行不依赖远程资源。`;

export const DOT_STATUS_API = [
  { key: 'paused', type: 'boolean', defaultValue: 'false', en: 'Freeze the capsule, dots, emoji and playback time together.', zh: '同时暂停胶囊、圆点、emoji 和播放时间。' },
  { key: 'loop', type: 'boolean', defaultValue: 'true', en: 'Repeat the 14.4-second sequence; false stops at the final three dots.', zh: '循环播放14.4秒序列；关闭后停在末尾的三个点。' },
  { key: 'speed', type: 'number', defaultValue: '1', en: 'Playback multiplier greater than zero and at most four.', zh: '大于0、最大4倍的播放速度。' },
  { key: 'time', type: 'number', defaultValue: '0', en: 'Seek to a time in seconds from 0 to 14.4, preserving pause state.', zh: '定位到0至14.4秒之间的位置，并保留暂停状态。' },
  { key: 'onStateChange', type: '(phase: DotStatusPhase) => void', en: 'Receive thinking, globe, rocket, moon, moon-face, saturn, ufo, alien or wave when the visible state changes.', zh: '可见状态改变时返回 thinking、globe、rocket、moon、moon-face、saturn、ufo、alien 或 wave。' },
  { key: 'onPausedChange', type: '(paused: boolean) => void', en: 'Receive pause changes from user input; external updates do not emit this callback.', zh: '返回用户操作触发的暂停变化；外部参数更新不触发此回调。' },
  { key: 'controller.getState()', type: '() => { time: number; phase: DotStatusPhase; paused: boolean }', en: 'Read the current playback time, visible state and pause state.', zh: '读取当前播放时间、可见状态和暂停状态。' },
];

export const DOT_STATUS_ENTRY: MotionEntry = {
  slug: 'dot-status', href: '/docs/animations/dot-status', name: 'Dot Working Indicator', category: 'Status indicator',
  description: 'A breathing three-dot capsule stretches to reveal animated emoji, with soft blurred transitions and a 14.4-second loop.',
  keywords: 'Dot 状态 工作 思考 加载 胶囊 三点 表情 地球 火箭 月相 飞碟 外星人 挥手 emoji loading thinking indicator pill status samir',
  preview: '/assets/components/dot-status.png', sourceFile: 'dot-status.html', recreatedHtml: true,
  canvasWidth: 1200, canvasHeight: 720, responsive: true, viewportPlayback: true,
  instructions: 'Click the capsule or press Space to pause and resume. Arrow keys change emoji; Home or R replays the sequence.',
  prompt: DOT_STATUS_PROMPT,
  referenceUrl: 'https://x.com/_samirism/status/2127501855140061519/video/1',
  referenceAuthor: 'Samir', referenceAuthorUrl: 'https://x.com/_samirism',
  referenceNotes: 'Rebuilt from the supplied 14.4-second clip. A continuous 2.4-second transform drives the shared breathing layer, with smooth capsule expansion and dot opacity. Adjacent emoji atlas frames are blended and normalized before the same breathing transform is applied. The full reference video and upstream code are not distributed.',
  referenceLicense: 'The visual reference did not provide a separate emoji artwork license. Emoji crops retain their original rights and are not represented as MIT assets. The DOM implementation was written for LeiBox.',
  codeSource: 'Scoped DOM/CSS runtime with measured motion curves, transparent emoji atlases and six native framework adapters.',
};

export const dotStatusTranslations: Record<string, string> = {
  [DOT_STATUS_ENTRY.name]: 'Dot 工作状态',
  [DOT_STATUS_ENTRY.description]: '三点胶囊随呼吸伸缩，依次显示动态 emoji，通过柔和模糊完成切换，14.4秒循环播放。',
  [DOT_STATUS_ENTRY.instructions!]: '点击胶囊或按空格暂停、继续；左右方向键切换 emoji，Home 或 R 从头重播。',
  ...Object.fromEntries(DOT_STATUS_API.map(({ en, zh }) => [en, zh])),
};
