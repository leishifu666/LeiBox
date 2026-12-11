import type { MotionEntry } from './interaction-components';
import { liquidGlassKeywords } from './liquid-glass-ids.ts';

// Namespaced slugs avoid collisions with LeiBox's existing glass components.
export const LIQUID_GLASS_COMPONENTS = [
  ['button', 'Glass Button', '玻璃按钮', 'controls', 'A clear or tinted glass button that swells under the pointer.', '透明或着色的玻璃按钮，随指针弹性膨胀并折射背景'],
  ['action-button', 'Glass Action Button', '玻璃操作按钮', 'controls', 'An arrow droplet melts into the button through loading and success.', '箭头液滴融入按钮，衔接加载、完成与页面转场'],
  ['tabs', 'Glass Tabs', '玻璃分段标签', 'navigation', 'The selection travels between tabs as a magnifying glass lens.', '放大透镜在分段标签间滑动，折射经过的文字'],
  ['badge', 'Glass Badge', '流动玻璃徽章', 'feedback', 'Text flows through a glass badge and bends around its rim.', '文字穿过玻璃徽章，在边缘产生折射'],
  ['slide-to-confirm', 'Glass Slide to Confirm', '玻璃滑动确认', 'controls', 'Drag the glass thumb to the end to confirm a deliberate action.', '拖动玻璃滑块至终点，确认并执行操作'],
  ['card', 'Glass Card', '折射玻璃卡片', 'cards', 'A pane of glass holds content and refracts the backdrop at its rim.', '玻璃卡片承载内容，边缘折射后方场景'],
  ['slider', 'Glass Slider', '玻璃滑块', 'controls', 'A slider thumb opens into a wide lens that bends the track.', '滑块展开为宽透镜，拖动时折射轨道并弹性伸展'],
  ['switch', 'Glass Switch', '玻璃开关', 'controls', 'The knob swells into clear glass as it crosses, then settles white.', '开关滑动时膨胀为透明玻璃，停稳后恢复白色'],
  ['checkbox', 'Glass Checkbox', '玻璃复选框', 'controls', 'A check draws beneath a clear glass cap that swells when pressed.', '勾选标记在透明玻璃下绘制，按压时弹性膨胀'],
  ['select', 'Glass Select', '玻璃选择器', 'controls', 'A liquid neck stretches between the select and its list, then snaps.', '按钮与列表通过液态颈部连接，拉伸后自然分离'],
  ['button-group', 'Glass Button Group', '玻璃按钮组', 'controls', 'Related actions share one continuous body of glass.', '多个操作共用一体玻璃表面，支持分隔与键盘导航'],
  ['dropdown-menu', 'Glass Dropdown Menu', '玻璃下拉菜单', 'navigation', 'Menu actions pour out of the glass control that opens them.', '菜单从玻璃触发按钮中流出，支持按钮组与液态连接'],
  ['popover', 'Glass Popover', '玻璃气泡浮层', 'navigation', 'A glass button unfolds into a small surface beside it.', '玻璃按钮在原位置展开为小型内容浮层'],
  ['menu', 'Glass Menu', '玻璃菜单', 'navigation', 'The button grows into a full glass menu on any side.', '按钮向任意方向生长为完整玻璃菜单'],
  ['search', 'Glass Search', '玻璃搜索框', 'controls', 'Search layers bud off as droplets and answer together as you type.', '搜索层以液滴分离，随输入同步响应'],
  ['input', 'Glass Input', '玻璃输入框', 'controls', 'The clear button emerges as a droplet while the field has text.', '输入内容后清除按钮以液滴浮出，清空时融回输入框'],
  ['dialog', 'Glass Dialog', '玻璃对话框', 'cards', 'A pane of glass rises over the page with accessible focus management.', '玻璃对话框覆盖页面，包含焦点管理、确认与多层弹窗'],
  ['accordion', 'Glass Accordion', '玻璃手风琴', 'cards', 'A glass pill springs open into a card while its neighbours make room.', '玻璃胶囊弹性展开为卡片，相邻内容同步让位'],
  ['toast', 'Glass Toast', '玻璃消息通知', 'feedback', 'The page leans towards an arriving glass toast with a ripple.', '页面向通知出现的位置轻微收拢，玻璃消息伴随涟漪浮出'],
  ['date-reel', 'Glass Date Reel', '玻璃滚轮日期', 'controls', 'Date and time wheels glide after a flick and settle on an entry.', '日期与时间滚轮随轻扫惯性滑动，自动吸附到选项'],
  ['sweep', 'Glass Sweep', '玻璃波浪转场', 'transitions', 'The page leans in before a wave of colour reveals its next state.', '页面蓄力后由彩色波浪扫过，折射并揭示下一状态'],
  ['theme-toggle', 'Glass Theme Toggle', '昼夜光带切换', 'transitions', 'The original coloured band reveals the next light or dark theme.', '页面向按钮轻微收拢，彩色光带扫过后切换白天与黑夜'],
] as const;

export const isLiquidGlass = (slug: string) => LIQUID_GLASS_COMPONENTS.some(([id]) => slug === `liquid-glass-${id}`);
export const LIQUID_GLASS_ENTRIES: MotionEntry[] = LIQUID_GLASS_COMPONENTS.map(([id,name,,,description]) => ({
  slug: `liquid-glass-${id}`, href: `/docs/animations/liquid-glass-${id}`, name,
  category: 'Liquid Glass UI', description,
  keywords: liquidGlassKeywords(id),
  preview: `/assets/components/liquid-glass-${id}.png`, sourceFile: `liquid-glass-${id}.html`,
  canvasWidth: 800, canvasHeight: 480, responsive: true, viewportPlayback: true, renderers: ['webgl'],
  recreatedHtml: true, canRedistributeSource: true,
  instructions: 'Try the original interactive demo. Choose an example or toggle its theme in the full preview.',
  referenceUrl: `https://liquidglass.onemorethink.dev/docs/${id === 'theme-toggle' ? 'sweep' : id}`,
  referenceSourceUrl: 'https://github.com/bilalgursen/liquid-glass',
  referenceAuthor: 'Bilal Abdullah Gürşen', referenceAuthorUrl: 'https://github.com/bilalgursen',
  referenceLicense: 'MIT · Copyright (c) 2026 Bilal Abdullah Gürşen. Original license included in every source package.',
  referenceNotes: id === 'theme-toggle' ? 'The original site theme button and band transition extracted as a reusable controlled React component; shared with the LeiBox header.' : 'Original Liquid Glass UI source and examples. A documented upstream shader correction keeps the ripple defined on all WebGL drivers.',
  codeSource: id === 'theme-toggle' ? 'LeiBox theme adapter · original Liquid Glass UI band engine and palettes, MIT' : 'Liquid Glass UI · original MIT source with documented upstream shader correction',
}));
export const liquidGlassTranslations: Record<string,string> = {
  'Liquid Glass UI': '液态玻璃',
  'Night mode': '黑夜',
  'Day mode': '白天',
  'React 19 · Tailwind CSS v4 · @/ alias. Keep the original MIT license with the source files.': '需要 React 19、Tailwind CSS v4 和 @/ 路径别名；随源码保留原版 MIT 许可证',
  'Original Liquid Glass UI source. Customise through props and class names; preserve shader constants and springs.': 'Liquid Glass UI 原版源码，通过属性和类名定制；保持着色器常量与弹簧参数不变',
  'Try the original interactive demo. Choose an example or toggle its theme in the full preview.': '直接操作原版演示；在完整预览中可切换示例与明暗主题',
  ...Object.fromEntries(LIQUID_GLASS_COMPONENTS.flatMap(([,name,zh,,description,zhDescription]) => [[name,zh],[description,zhDescription]])),
};
