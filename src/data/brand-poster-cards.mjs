export const BRAND_POSTERS = [
  { id: 'form', title: 'Form', subtitle: '构成', alt: 'A glass cube refracting snowy peaks at dusk' },
  { id: 'motion', title: 'Motion', subtitle: '动势', alt: 'A white horse galloping through red light' },
  { id: 'echo', title: 'Echo', subtitle: '回响', alt: 'A translucent poppy touching ripples on dark water' },
];

export const BRAND_POSTER_CARDS_PROMPT = `制作可单独挂载的 LeiBox 品牌海报三联卡片。三张画面分别呈现构成、动势与回响。每一幅都用独立底图、可选中文字和矢量落款。

画面
- 三幅海报的设计尺寸均为 432 × 576，间距 24，按父容器等比布局。默认预览画布 1200 × 675，整组三联占宽 90%，白底。手机窄屏可横向滑动，露出下一张的一部分。画面不加圆角、描边和外投影。
- Form 是钴蓝暮色中的玻璃方块，折射雪山与余晖。Motion 是朱红色天幕下一匹向右疾驰的白马。Echo 是墨黑水面上接近透明的银白花朵与同心涟漪。保留颗粒和暗部，三张图的上方留出深色空间。
- 主标题用 Bodoni Moda Italic，字号分别为 123、106、124，光学左边距约 24。标题末尾以上标标出 01、02、03。右上用 Noto Serif SC SemiBold 竖排构成、动势、回响，字号 44，行距 45。
- 离左边、下边 24 放置反白组合字标，宽 123。右下分别使用叠片、斜切线与椭圆涟漪，大小 56 × 36。默认不加说明，传入 description 时在落款上方显示。

交互
- 每张独立可聚焦。悬停或聚焦时仅底图在 650ms 内放大至 1.035 倍，离开后 550ms 复原。点击或轻触固定，再点取消。支持 Enter、空格、左右方向键、Home、End 和 Escape。用 aria-pressed 和可见标记同步选中状态，保留清晰键盘焦点。
- 支持 images 数组及每项的 src、alt、position、title、subtitle，支持 logoSrc、symbolSrc、description 和 reducedMotion。字体和图片随组件提供，加载失败仍能读到标题。减少动态效果时关闭缩放和过渡。销毁时移除监听、观察器和动画。`;
