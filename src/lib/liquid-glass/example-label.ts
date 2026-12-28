const labels: Record<string, [string, string]> = {
  "glass-button-clear": ["透明按钮", "Clear button"],
  "glass-button-props": ["属性对比", "Props"],
  "glass-button-tinted": ["着色与尺寸", "Tints and sizes"],
  "glass-button-link": ["链接按钮", "Link"],
  "glass-button-scrim": ["背景遮罩", "Scrim"],
  "glass-button-corners": ["直角按钮", "Square corners"],
  "glass-button-pull": ["长按拖拽", "Hold and drag"],
  "glass-action-button-reset": ["重置与失败", "Reset and failure"],
  "glass-tabs-icons": ["图标标签", "Icons"],
  "glass-tabs-vertical": ["纵向标签", "Vertical tabs"],
  "glass-badge-palette": ["调色板", "Palette"],
  "glass-badge-product": ["商品促销", "Product badge"],
  "glass-badge-dock": ["程序坞", "Dock"],
  "glass-badge-tint": ["彩色背景", "Tinted background"],
  "glass-badge-inline": ["行内徽章", "Inline badge"],
  "glass-slide-to-confirm-mirror": ["镜面滑块", "Mirror"],
  "glass-slide-to-confirm-compact": ["紧凑模式", "Compact"],
  "glass-card-widgets": ["桌面小组件", "Widgets"],
  "glass-button-group-split": ["分段按钮", "Split buttons"],
  "glass-button-group-vertical": ["纵向排列", "Vertical layout"],
  "glass-dropdown-menu-stretch": ["伸展菜单", "Stretch"],
  "glass-dropdown-menu-group": ["工具栏菜单", "Toolbar menu"],
  "glass-menu-sides": ["展开方向", "Placement"],
  "glass-menu-options": ["视图选项", "View options"],
  "glass-button-group-basic": ["按钮组", "Button group"],
  "glass-dialog-stack": ["堆叠选项", "Stacked choices"],
  "glass-dialog-alert": ["删除确认", "Delete confirmation"],
  "glass-dialog-inline": ["内嵌相册", "Inline album"],
  "glass-accordion-tiles": ["平铺展开", "Tiles"],
  "glass-toast-types": ["消息类型", "Message types"],
  "glass-toast-custom": ["自定义消息", "Custom messages"],
  "glass-sweep-options": ["方向与配色", "Direction and colors"],
};

export function exampleLabel(id: string, locale: string) {
  const pair = labels[id] ?? (id.endsWith("-colors") ? ["自定义颜色", "Colors"] : ["基础示例", "Basic"]);
  return pair[locale === "en" ? 1 : 0];
}
