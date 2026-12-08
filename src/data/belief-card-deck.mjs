export const BELIEF_CARD_DECK_PROMPT = `创建一个可独立挂载的品牌提问卡牌组件，名称 BeliefCardDeck。

视觉与布局
- 默认场景1200×675，灰米色#cfcec6背景，极细网格间距38px。左上为小型品牌记号，右上文字leibox.design，界面不添加营销标题或说明段落。
- 九张卡沿圆弧排列。以1920×1080设计坐标计算：闭合卡292×408，白色14px内边框、12px圆角；圆弧半径1650，相邻夹角15度。中央卡位于场景中心，邻卡中心相对位移为(sin(a)×1650,(1-cos(a))×1650)，自身旋转a度。卡牌循环排列，拖动时保持轨道与切线旋转一致。
- 九组背景与像素墨迹配色依次为淡黄/蓝黑黄、薄荷/绿橙黑、浅蓝/蓝黄黑、淡粉/橙黄黑、浅蓝/蓝橙、淡黄/绿黑、薄荷/蓝绿黑、浅蓝/蓝绿、淡粉/橙。图案是沿水平及垂直轴对称的低分辨率像素墨迹，以52×74 Canvas逐格绘制后使用image-rendering:pixelated放大。用镜像坐标、正弦场、椭圆距离和固定种子散点建立各不相同的图案，不用静态图片或视频替代。
- 图案约每80ms更新一次场值，缓慢呼吸及变形，镜像关系、像素边缘和有限色板始终保持。正面插画使用52×26像素画布，显示背面图案的上段；粉色卡正面以左右对称的黑色双瓣、黄色边缘和从下方展开的橙色火焰单独绘制，不能把背面中央条纹直接拉伸。打开卡牌后，下方像素图案继续变化。

翻牌与景深
- 点击卡牌，将同一张卡从当前轨道位置翻转180度、移至中央并放大。1920宽时展开尺寸538×754，圆角20px；卡牌上方64%为暖白#faf9f6，下方36%显示同色系放大的动态像素画。上方小字Foundational Questions，下面为黑色衬线问题，字号相当于卡宽的9.3%、行高1.04、字距-.045em，左右内边距7.3%。右上角是关闭按钮。
- 所有未选卡同步虚化到18px（按场景比例缩放），背景网格逐渐消失。收起时翻回背面，回到原来的弧形槽位，其他卡与网格同步恢复。
- 运动由保持速度的质量1弹簧推进：轨道刚度150、阻尼24；开合刚度240、阻尼29。真实dt分步积分，最大单步1/120秒。连续拖动、反向、选择或关闭从当前值接续，不重置到起点。展开约450–650ms稳定，背面在转过90度后出现。
- 闭合中央卡宽度按max(场景宽/1920,.46)缩放，展开宽取min(场景宽-48,538×max(场景宽/1920,.56))，并受可用高度限制。375px窄屏保持中央卡可读、邻卡部分可见，无横向页面溢出。

输入与生命周期
- 点击或轻触卡牌打开，再点卡片、关闭按钮、空白背景或Escape收起。左右拖动连续转动圆弧，松开后落到最近卡位；水平滚轮或Shift滚轮也可切换，不劫持页面普通纵向滚动。
- 聚焦场景时左右键切换、Home/End到首尾、Enter/空格打开当前卡。提供小型左右箭头按钮及清晰焦点环；打开的卡可用Tab到关闭按钮，收起后恢复原卡焦点。用aria-live宣告所选问题。
- 默认提问是九条完整英文品牌讨论问题，支持questions与locale替换为中文。选中值active为序号或null，index控制中央卡序号；外部更新不触发用户回调。
- options包含height、reducedMotion、index、active、questions、locale、paused、time、onActiveChange与onIndexChange。time为像素动画的秒数定位。多实例状态独立；隐藏、离屏或暂停时停止循环；减少动态效果时即时切换状态、停止翻转和像素漂移，交互仍可用。销毁清理RAF、观察器和监听器。
- 六框架共用原生DOM/Canvas核心，复用作用域生命周期，不使用iframe，不访问挂载前的document，不请求远程图片、字体或视频。`;

export const BELIEF_CARD_DECK_ENTRY = {
  slug: "belief-card-deck",
  href: "/docs/animations/belief-card-deck",
  name: "Brand Belief Card Deck",
  category: "Card interaction",
  description: "Pixel inkblots breathe across a circular deck. Pick a card to flip it into a question while the surrounding cards fall out of focus.",
  keywords: "品牌 信念 问题 卡牌 扇形 弧形 翻牌 像素 墨迹 景深 brand belief question cards pixel inkblot arc flip deck Riyvir",
  preview: "/assets/components/belief-card-deck.png",
  sourceFile: "belief-card-deck.html",
  canvasWidth: 1200, canvasHeight: 675, responsive: true,
  recreatedHtml: true,
  instructions: "Drag the deck, use horizontal wheel or press Left and Right. Pick a card to open it; click outside or press Escape to return.",
  prompt: BELIEF_CARD_DECK_PROMPT,
  referenceUrl: "https://x.com/Riyvir/status/2126768135512748128/video/1",
  referenceAuthor: "River Marchand · @Riyvir",
  referenceAuthorUrl: "https://x.com/Riyvir",
  referenceNotes: "Recreated from the supplied 54-second video: circular card motion, mirrored animated pixel inkblots, a central question face and synchronized background defocus. Motion parameters and procedural artwork are independently reconstructed from visible frames; the original application source was not supplied.",
  codeSource: "Original scoped DOM and Canvas recreation, integrated with LeiBox's shared lifecycle and six framework adapters.",
};

export const beliefCardDeckTranslations = {
  "Brand Belief Card Deck": "品牌信念卡牌",
  "Card interaction": "卡牌交互",
  "Pixel inkblots breathe across a circular deck. Pick a card to flip it into a question while the surrounding cards fall out of focus.": "像素墨迹在弧形卡组中缓慢变形。选中一张，卡牌翻至中央显示问题，周围卡牌同步虚化。",
  "Drag the deck, use horizontal wheel or press Left and Right. Pick a card to open it; click outside or press Escape to return.": "左右拖动、横向滚轮或方向键切换卡牌。点击卡牌展开，点击空白处或按 Esc 收起。",
  "Card at the center of the arc, from 0 to 8.": "位于弧形轨道中央的卡牌，序号为 0–8。",
  "Open a question card or return to the deck. External updates do not emit callbacks.": "打开一张提问卡牌或返回卡组，外部更新不触发回调。",
  "Replace the nine question texts; omitted entries use the locale defaults.": "替换九张卡牌的问题文字，未提供的条目使用当前语言的默认问题。",
  "Language for questions and accessible controls.": "问题文字与无障碍控件的语言。",
  "Freeze the card springs and pixel artwork at their current state.": "将卡牌弹簧与像素画暂停在当前状态。",
  "Seek the procedural ink to a nonnegative time in seconds.": "将像素墨迹定位到指定的非负秒数。",
  "Called when a user opens or closes a card.": "用户打开或收起卡牌时回调。",
  "Called when a user rotates the deck.": "用户转动卡组时回调。",
};

export const BELIEF_CARD_DECK_API = [
  {key:'index',type:'number',defaultValue:'2',en:'Card at the center of the arc, from 0 to 8.'},
  {key:'active',type:'number | null',defaultValue:'null',en:'Open a question card or return to the deck. External updates do not emit callbacks.'},
  {key:'questions',type:'string[]',en:'Replace the nine question texts; omitted entries use the locale defaults.'},
  {key:'locale',type:'"en" | "zh"',defaultValue:'"en"',en:'Language for questions and accessible controls.'},
  {key:'paused',type:'boolean',defaultValue:'false',en:'Freeze the card springs and pixel artwork at their current state.'},
  {key:'time',type:'number',defaultValue:'0',en:'Seek the procedural ink to a nonnegative time in seconds.'},
  {key:'onActiveChange',type:'(index: number | null) => void',en:'Called when a user opens or closes a card.'},
  {key:'onIndexChange',type:'(index: number) => void',en:'Called when a user rotates the deck.'},
];
