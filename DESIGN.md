---
version: alpha
name: LeiBox
description: 按 Causal 实站还原的公共页面和顶部导航规范，附 LeiBox 专有控件约定
colors:
  canvas: "#F9F9F9"
  surface: "#EEEEEE"
  ink: "#1A1A1A"
  primary: "{colors.ink}"
  muted: "#878787"
typography:
  display:
    fontFamily: "Manrope Variable"
    fontSize: 60px
    fontWeight: 700
    lineHeight: 72px
  heading:
    fontFamily: "Manrope Variable"
    fontSize: 50px
    fontWeight: 650
    lineHeight: 70px
  section:
    fontFamily: "Manrope Variable"
    fontSize: 40px
    fontWeight: 650
    lineHeight: 50px
  body:
    fontFamily: "Manrope Variable"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 23px
  nav:
    fontFamily: "Manrope Variable"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  action:
    fontFamily: "Manrope Variable"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  caption:
    fontFamily: "Manrope Variable"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
rounded:
  item: 7px
  panel: 15px
  gallery: 30px
  pill: 100px
spacing:
  row: 2px
  caret: 4px
  inset: 8px
  row-y: 10px
  grid: 12px
  control: 14px
  group: 16px
  bridge: 20px
  content: 24px
  edge: 32px
  hero-action: 48px
  section-gap: 100px
  section: 120px
components:
  nav-idle:
    textColor: "{colors.muted}"
    typography: "{typography.nav}"
  nav-current:
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
  nav-action:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.canvas}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
  nav-panel:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.panel}"
    padding: "{spacing.inset}"
  nav-item-picked:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
    rounded: "{rounded.item}"
  demo:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
---

# LeiBox 界面设计规范

## Overview

公共页面以 [Causal 首页](https://causal.so/)、[模板库](https://causal.so/templates) 和 [定价页](https://causal.so/pricing) 为设计基准。首页用于核对滚动、菜单、演示和页脚导航，后两页用于核对导航复用、内容宽度和卡片。首页页脚字标沿用投稿区的点阵交互，随正文正常滚动。顶部导航优先读「顶栏的背景层」和「桌面导航的连续操作」。

- **原站基准**记录实测行为与公开样式。上方令牌采用原站桌面值，正文说明响应式变化。尺寸按 CSS 像素计，时间采样用「约」标识。
- **LeiBox 适配**说明中文、额外工具、键盘和预览的约束。首页默认使用轻缓动、卡内演示和带品牌大字的页脚。原站尺寸和实装尺寸分别标注。
- **项目专有控件**保留既有约定，作用域见 Components。品牌见 [BRAND.md](BRAND.md)，现用令牌见 [globals.css](src/app/globals.css) 和 [site.css](src/app/site.css)。

## Colors

| 角色 | 浅色 | 深色 | 用途 |
| --- | --- | --- | --- |
| canvas | `#F9F9F9` | `#060606` | 页面底色、导航透色来源、下拉面板实色 |
| surface | `#EEEEEE` | `#111111` | 演示底板、选中行 |
| ink | `#1A1A1A` | `#E5E5E5` | 标题、当前项、主操作底色 |
| muted | `#878787` | `#8A8A8A` | 未激活的导航、辅助信息 |
| accent | `#2988C1` | `#4AA8DD` | 原站强调色，导航常态保持中性 |

主操作色 primary 复用 ink。上方可供工具读取的令牌只收录浅色页面已核对的角色。强调色和深色列作为原站样式声明备查，未实测深色界面。LeiBox 的深色和次要文字沿用现有主题映射，尤其要在有图像经过顶栏时核对文字可读性。导航的透明端使用同一画布色，避免引入黑色渐变。

## Typography

原站英文为 Manrope Variable。下表为字号 / 行高，宽度间连续变化。LeiBox 现用 Geist 和思源黑体 CN 可变字体（`LeiBox Han Sans`），代码使用 Geist Mono。原站没有中文样本，中文保留已选字形，比较字重、换行与行框。这里没有替换字体文件。

| 场景 | 375 宽 | 1440 宽 | 字重 |
| --- | --- | --- | --- |
| 首页主标题 | 28 / 38 | 60 / 72 | 700 |
| 内页标题、功能区与 FAQ 大标题 | 30 / 38 | 50 / 70 | 650 |
| 模板、评论、文章区标题 | 26 / 34 | 40 / 50 | 650 |
| 正文 | 15 / 21 | 16 / 23 | 500 |
| 导航主项 | 全屏菜单 28 / 36 | 14 / 20 | 移动 650，桌面 500 |
| 下拉说明 | 移动菜单省略 | 12 / 16 | 500 |

首页标题字号为 `clamp(1.75rem, .841rem + 3.879vw, 3.75rem)`，行高为 `clamp(2.375rem, 1.409rem + 4.121vw, 4.5rem)`。768 宽约 43 / 54。选中与悬浮靠颜色区分，字重和占位保持不变。

## Layout

主内容居中，最大宽 1200。首页大标题文案组最大宽 780，模板库和定价页的标题组最大宽 680。首屏、横向展示轨道和页脚可突破正文宽度。桌面顶栏左右贴页面边距，中间导航相对页面居中，左右内容宽度不同也不偏移。

| 实测视口 | 375 | 768 | 1440 |
| --- | --- | --- | --- |
| 顶栏 | 60 高，菜单按钮 | 68 高，横排 | 68 高，横排 |
| 内页标题组距顶栏下沿 | 64 | 80 | 80 |
| 模板库 | 单列，左右 16 | 双列，左右 32 | 三列，左右 32 |
| 首页常规模块单侧纵向留白 | 64 | 约 91 | 120 |

原站在 40rem 切为横排。实测 640 宽时 Resources 和右侧操作重叠，768 宽也已贴近。LeiBox 有中英文、搜索、主题等额外工具，应在三组内容将相碰之前折叠，分别检查中英文和三位、四位星标数。以可用宽度和实际字宽判断，避免硬套断点。

### 间距

| 对象 | 方向 | spacing 令牌 | 默认值 | 变化 |
| --- | --- | --- | --- | --- |
| 导航外边距、主项间隔 | 横向 | edge | 32px | 手机外边距用 group，主项竖排 |
| 顶栏内容到上下边 | 纵向 | group | 16px | 手机用 inset，按钮高 44px |
| 导航文字到箭头、面板到栏底 | 分别横、纵 | caret | 4px | 箭头 14px，直链不留空位 |
| 顶栏主按钮内边距 | 横向 | control | 14px | 高 36px，文字居中 |
| 面板外壳留白、预览与列表间隔 | 四边及横向 | inset | 8px | 无预览时同时移除列间距 |
| 富菜单行内边距 | 纵、横 | row-y / grid | 10px / 12px | 纯文字行用 inset / grid |
| 菜单行之间、标题到说明 | 纵向 | row | 2px | 无说明不保留空行 |
| 触发区下沿到面板 | 纵向 | bridge | 20px | 含底部 16px 和栏外 4px，透明但可经过 |
| 标题到说明、演示到图注 | 纵向 | group | 16px | 无说明时收起这段间隔 |
| 首页说明到主按钮 | 纵向 | hero-action | 48px | 375 与 1440 一致 |
| 正文侧边距、文章卡间隔 | 横向 | content | 24px | 桌面正文到达最大宽后居中 |
| 功能卡与模板网格 | 两轴 | grid | 12px | 单列保留纵向距离 |
| 常规模块内边距 | 上下各自 | section | 120px | `clamp(4rem, 2.409rem + 6.788vw, 7.5rem)` |
| 模块标题到演示区 | 纵向 | section-gap | 100px | `clamp(2.5rem, .795rem + 7.273vw, 6.25rem)`，文章区桌面为 50px |

## Elevation & Depth

### 顶栏的背景层

原站使用持续贴顶的渐隐毛玻璃。页顶底色与页面相同，滚动时文字和图片从下缘进入后逐渐模糊、淡出。没有观察到折射、跟随光斑、额外描边或滚动触发的整条阴影。

1. **外壳保持透明**，使用 `position: sticky`、`top: 0`、层级 50。背景独占一层，绝对铺满、忽略指针。品牌、文字、工具和下拉面板均在背景上方。
2. **底色取 80% canvas** 与 20% 同色透明端混合，背景采样 `backdrop-filter: blur(12px)`。模糊半径恒定。蒙版只衰减这一层的可见度，不能套在整条导航上。
3. **下沿渐隐**在桌面从 y=32 到 68 共 36px，手机从 y=30 到 60 共 30px。下表按渐隐区自身高度计算，首个节点之前保持完全可见。50% 处蒙版约一半，底色实际贡献约 40%。

| 渐隐区进度 | 0% | 6.25% | 12.5% | 25% | 37.5% | 50% | 62.5% | 75% | 87.5% | 93.75% | 100% |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 蒙版 alpha，满值 255 | 255 | 252 | 244 | 215 | 174 | 128 | 81 | 40 | 11 | 3 | 0 |

下拉面板使用实色 canvas，裁切内部内容，外侧阴影为 `0 4px 18px rgb(0 0 0 / 6%)`，边缘另有 1px、4% ink 的轮廓。此阴影只属于面板。右侧按钮外不得出现单独的矩形底板。

## Shapes

导航主按钮为胶囊。普通演示卡、下拉外壳、评论卡和文章封面圆角 15px，面板内选项与预览为 7px，模板画廊为 30px。预览、封面和播放层共用同一裁切边界。移动菜单按钮的触控区为 44 × 44px。

## Motion & Micro-interaction

| 原站曲线 | 控制点，按 cubic-bezier 顺序 | 用途 |
| --- | --- | --- |
| glide | .33, 1, .68, 1 | 面板入场、展开、图片放大 |
| emerge | .22, 1, .36, 1 | 面板横移与尺寸变化、内部横移 |
| ui | .4, 0, .2, 1 | 文字颜色、箭头、内容交替 |
| release | .55, 0, .35, 1 | 面板淡出、收起 |

### 整页滚动与返回

实测首页下滚、回滚和回到页顶，顶栏 y 始终为 0，外壳透明度为 1，高度不变。滚动正文经过背景层，导航和展开面板不跟随正文惯性移动。指针仍在触发项上时滚轮滚动，菜单保持展开。

原站页面带 Lenis 标记。一次滚轮采样中，正文从首个捕获到位移的画面开始，在约 0、133、299、544、1137ms 时分别到达 45、142、192、216、224px。回滚时也逐渐停稳。这个样本只说明手感，不能由此推定固定时长或插值系数。LeiBox 在 [SmoothScroll](src/components/common/smooth-scroll.tsx) 中沿用 `lerp: 0.15`，文档内独立滚动区和触控手势保持可用。系统要求减少动态效果时使用原生滚动。

### 桌面导航的连续操作

| 输入 | 原站反馈 | 时间与边界 |
| --- | --- | --- |
| 指针第一次进入有菜单的主项 | 文字转深，展开时箭头翻转 180°。先定位并量好目标面板，再从上方 6px 处淡入 | 文字与箭头 150ms ui。两次展开等待约 105、111ms，入场 300ms glide |
| 从主项向下经过空隙 | 连续命中触发区和面板，经过透明的 20px 区域不关菜单 | 桌面触发区下沿 y=52，面板顶边 y=72 |
| 横移到另一项带菜单的主项 | 同一个外壳移动并改变宽高，全程可见。旧内容让位，新内容从行进方向进入 | 实测约 7ms 开始，不重复首次等待。外壳位置和宽高 300ms emerge |
| 向右切换或反向切回 | 向右时旧内容到 −24px，新内容从 +24px 归零。向左反过来 | 位移 300ms emerge，透明度 210ms ui。旧内容退出时不接收交互 |
| 在富菜单内逐行移动 | 当前行改用 surface，右侧同一画框内切换对应预览。键盘聚焦也切换 | 行底色 150ms ui，新画面在旧画面上方淡入 260ms ui，旧画面等到交接完成再隐藏 |
| 移到无下拉的直链 | 直接开始收起，保留链接可点击性 | 实测约 8ms 响应，跳过离开等待 |
| 离开整个导航，随即折返 | 短暂离开保持当前面板，返回后取消待关闭操作 | 离开约 254ms 才开始关闭。透明度 180ms release，外壳向上 6px，淡出结束隐藏 |
| 点击、键盘 | 点击主项可展开。↓ 进入第一行，Tab 前进，Esc 关闭并把焦点还给触发项 | 悬浮仅切换菜单或预览，打开页面需要激活链接 |

### 移动导航

375 宽实测为全屏菜单。右上按钮三条 20 × 2px 横线先合拢，中央线淡出，再旋转成 ×，两段各 150ms。菜单底色从按钮附近圆形展开至 150%，440ms glide，关闭 330ms release。圆形裁切仅作用于移动菜单底色。

主项在约 154ms 后从下方 12px 淡入，持续 300ms glide，逐项相隔约 57ms。退出约 198ms。顶部保留品牌和关闭按钮，列表左右 16px，单行高 60px。点开子项向下推开后续行，缩进 20px，底部保留主操作。减少动态效果时原站将主要菜单过渡压至 1ms 并移除错峰，LeiBox 应直接显示目标状态。

## Components

### 链接与箭头

首页「浏览组件」「查看全部」「接入指南」「查看文档」「投稿组件」共用 43px 高的胶囊按钮和[立体箭头](src/components/landing/soft-arrow.tsx)。箭头常驻，悬停和键盘聚焦时向右移动 3px，按钮宽度保持不变。减少动态效果时使用静帧。标题行的按钮与标题垂直居中，右边缘对齐内容区。「接入指南」与安装命令居中对齐，间距 12px，窄屏上下排列。普通文字链接、菜单行、文档翻页和页脚不附加平面方向箭头。键盘焦点有可见轮廓。折叠菜单保留指示开合的符号，组件演示保留自身图形。

### 留言、投稿和搜索

这三种界面沿用 LeiBox 的[弹窗开合动效](src/components/common/growing-panel.tsx)。外壳宽度上限 520px，距视口边缘至少 16px，圆角 15px。底色使用 paper，文字使用 ink，说明使用 ink-muted。顶部控件和列表选中行使用 tile，圆角 7px。窄屏优先让内容区滚动，关闭按钮和表单主操作保持可见。

- [联系与投稿](src/components/common/contact-panel.tsx)按[规范 10](https://www.figma.com/design/hQEnV1JQvDAqwXJm4eNTKH/leibox?node-id=8-50523)和[修订稿](https://www.figma.com/design/hQEnV1JQvDAqwXJm4eNTKH/leibox?node-id=86-11294)使用 520 × 496px 桌面面板。顶部「留言」「投稿组件」间距 4px，切换时分别保留正文和链接，共用回复邮箱和称呼。留言先写内容，参考链接选填。投稿先填演示或源码链接，再写推荐理由。输入框高 44px，多行框高 112px，标签与输入框间距 8px，字段组间距 16px。底部左侧「改用邮件」，右侧「提交」。直接发送不可用时显示可复制的邮箱地址和「打开邮箱」。宽度低于 500px 时身份字段排成单列，输入文字 16px，切换标签和操作按钮至少高 44px。
- 首页底部「投稿组件」从点击的按钮展开，关闭时回到该按钮并恢复焦点。弹窗打开时只锁定根滚动区，顶栏保持在视口上沿。
- [11 图文搜索](src/components/common/site-search.tsx)空闲时显示常用入口。输入后在 520 × 500px 的桌面面板内检索完整组件库、分类和文档。[列表](https://www.figma.com/design/hQEnV1JQvDAqwXJm4eNTKH/leibox?node-id=90-11768)首屏显示五行，组件预览图 54 × 40px。切换到[网格](https://www.figma.com/design/hQEnV1JQvDAqwXJm4eNTKH/leibox?node-id=91-11836)和切回时复用[组件库动效](src/components/docs/use-catalog-motion.ts)，同一条结果的缩略图和标题随布局移动，保留关键词和选中项。悬停只改变行底色。列表用上下键选择。网格输入时左右键移动光标，按 ↓ 后用四向键选择，点击输入框或继续输入即可恢复编辑。回车进入，中文输入法组词时不跳转。桌面搜索框不显示 Esc 提示。按 Esc 关闭后，点击打开的搜索回到放大镜，快捷键打开的搜索恢复原焦点和选区。
- [组件详情页](src/components/docs/docs-outline.tsx)右侧只显示本页目录。联系与投稿、搜索入口保留在顶栏。
- [文档和组件库](src/app/site.css)在窄屏复用全屏菜单，保留分类列表。首页、文档、组件库与政策页使用同一套页脚链接，按容器宽度换列。首页保留品牌大字，内页使用紧凑排列。回顶操作使用文字。

### 顶部导航和下拉面板

参考 1440 宽、可用宽 1425 的首页。面板优先以触发项中心对齐，靠近边界时向内限制。768 宽实测富菜单落在 x=32。下表为内容样本，切换语言、行数或预览比例后应重新量取。

| 原站入口 | 左上角 | 宽 × 高 | 内容 |
| --- | --- | --- | --- |
| Solutions | 321, 72 | 538 × 242 | 288 宽的三行列表和 226 × 226 预览，四周与列间各 8 |
| Templates | 593, 72 | 224 × 90 | 两行纯文字，行高含内边距 36，间隔 2 |
| Resources | 790, 72 | 224 × 204 | 五行纯文字，结构同上 |

**LeiBox 实装**使用[透明顶栏与独立的渐隐背景](src/app/site.css)。[桌面导航](src/components/landing/navbar.tsx)共用一个面板，按当前语言和内容实时测量。首次悬停等待 105ms，横移时立即切换，离开后保留 250ms。面板触发区和内容间有 20px 的连续命中区域。文字链接进入页面，箭头按钮控制展开。组件分类使用双列和 262px 宽的预览。常规页面在 1024px 以下使用[全屏菜单](src/components/landing/mobile-menu.tsx)，文档和组件库保留分类导航。

### 首屏与主操作

首页首次打开与刷新时，标志从圆点展开，保持完整轮廓后归位，全程 1.9 秒。站内返回首页和启用减少动态效果时直接显示终态。

首页标题组下方只有一个主按钮，水平内边距 16px，垂直 10px，桌面正文为 16 / 23、字重 600。顶栏主操作采用较小的 14 / 20，两个按钮的颜色与形状一致，原站均声明 300ms ui 的悬浮过渡。首屏操作区和下方演示区之间另留 96px，手机为 64px。桌面演示窗口最大为 1200 × 690px，按 1440 ∶ 828 缩放，末行组件名与程序坞之间保留间距。

[首页演示](src/components/landing/catalog-tour.tsx)沿用站内导航、组件库网格、详情页和复制菜单。[程序坞](src/components/landing/agent-demo.tsx)水平居中，桌面静止时为 242 × 70px，窗口内占 40px，下方露出 30px。深色磨砂底承托 Finder、LeiBox、Codex 和 Claude，四个图标从开场到结果预览全程可见。指针悬停时显示应用名，当前图标和相邻图标从同一底线放大。

第一轮筛选「黑胶唱片书架」，抽出唱片，从程序坞进入 Codex，预览 Deadwax 的换片和封套动画。第二轮打开「地标语言切换菜单」，进入 Claude Code，预览 CountryMenu 的语言与地标切换。两轮都在对应详情页选择「复制给 AI」中的「复制提示词」，在应用里粘贴默认框架的完整提示词、发送并打开预览，再返回组件库。演示不访问系统剪贴板或外部 AI，不播放音乐。平板和手机按站点断点显示两列和单列，程序坞上方留出预览控制行。启用减少动态效果时停在组件库。

[应用窗口](src/components/landing/agent-handoff.tsx)对照 [OpenAI 桌面端](https://openai.com/codex/) 与 [Claude Code 居中输入框布局](https://code.claude.com/docs/en/desktop#start-a-session-from-a-centered-prompt-box)。Codex 新任务页的线框标记与侧栏图标取自 OpenAI 的[浅色原图](https://images.ctfassets.net/kftzwdyauwt9/6NLymcflnlKYlJrHlrJsnB/de31d790984dd81ec4fcfc5b65d3d8bc/CodexMini-current-desktop-light-clean.png)和[深色原图](https://images.ctfassets.net/kftzwdyauwt9/42K1QDEad6Y4NmrNH7aQho/debcd18831f1c457a0a7c23034ae103b/CodexMini-current-desktop-dark-clean.png)，保留桌面图标专用于程序坞。

### 演示卡、使用指南与页脚

[首页样式](src/app/home-flow.css)将卡内动效用于精选与三列演示，底色变化用于横向组件库，封面放大用于使用指南。LeiBox Skill 下方直接衔接常见问题。下表中的 A、B 对应 [HTML 预览](DESIGN.html) 内的备选效果。

| Causal 样本 | 状态变化 | 可用于 LeiBox |
| --- | --- | --- |
| Save ideas | 正方形画框，图注另起一行，相隔 16px。内部演示变化时画框保持原位 | 精选动效 |
| Features | 三列演示，1440 宽时每块 392 × 392，列距 12。演示在卡内运行，外壳不升起 | 组件预览 A |
| Templates | 同一预览保持位置与比例。底色从 surface 变为 muted，标题转浅，进入 400ms、退出 240ms，线性 | 组件预览 B |
| Articles | 只在画框内将封面放大到 1.05 倍，800ms glide。标题、正文与卡片边界不动 | 使用指南 |
| Questions | 桌面左标题右问题，按钮上下内边距 24px。点击后加号旋转 45°，答案高度和透明度共同展开 | FAQ 展开 300ms glide，收起 300ms release |
| Footer | 桌面五组链接与署名区，下方是贴底渐隐的点阵字标。链接变色 150ms ui，布局不位移 | 页脚参考，链接按 LeiBox 内容分组 |

**从预览到源码**的七个演示直接运行对应详情页的原始文档，保留原背景、渲染方式和操作控件。画面用于操作，点击下方名称进入详情。滚动停稳后加载可见演示，完全离开视口后释放。加载中或启用减少动态效果时显示[同一演示的首帧](scripts/capture-home-examples.mjs)。

**普通预览卡验收时**，封面和动效首帧使用同一可视区域、坐标原点、缩放和裁切。首帧就绪前保留封面。移入、移出、快速扫过和反复进入均不得闪白、整体跳位或触发导航。悬浮与键盘聚焦只预览，点击或按 Enter 才进入详情。

**桌面页脚**左右留 32px，链接组间最多 100px，组内 16px。窄屏外边距 24px，链接两列，列距 24px，链接增加上下 8px 触控留白。品牌与署名采用 LeiBox 自有内容。

**首页点阵字标**在 [104 列、28 行的网格](src/components/landing/dotted-wordmark.tsx)上用完整圆点绘制 LeiBox，保留 e 和 i 的连笔。圆点统一使用主题前景色，末尾 9 行逐渐缩小、变淡。字标紧接署名区，随页面正常滚动，不固定、不加遮罩。与投稿区[共用点阵交互](src/components/landing/dot-matrix.tsx)，指针移近时圆点让开，移开后归位，点击或轻触产生波纹。开启减少动态效果时保持静止。内页沿用紧凑页脚。

### 项目专有控件的适用范围

以下四项记录 LeiBox 已有约定。顶部导航的跨项切换使用前述原站规则。文档侧栏的轻弹、工具选择器的缩放、主题扫屏均只用于各自控件。

### 昼夜主题切换

主题按钮与 D 快捷键共用 Liquid Glass UI 原版扫屏引擎。先朝按钮位置收拢 620ms，再以彩色光带从顶部扫向底部，揭示新主题。沿用原站 440ms 冲击、220ms 释放、2700ms 扫屏参数和两套余弦配色：切深色为橙红紫靛，切浅色为青蓝靛。按钮沿用原站 32px 圆形控件和太阳/月亮图标。

`use-theme-toggle.ts` 接入已有 next-themes 与本地主题记忆，`src/lib/liquid-glass/theme-turn.ts` 保存原站参数，原引擎位于 `src/components/liquid-glass/`。减少动态效果或缺少必要浏览器能力时立即切换；所有引擎源码保留 MIT 许可证与原作者署名。

### 组件库与详情页

[组件库](src/components/docs/component-catalog-view.tsx)、[组件详情](src/components/docs/component-doc-chrome.tsx)和入门指南共用[无外框导航](src/components/docs/docs-sidebar.tsx)。桌面左栏宽 232px，主栏与侧栏间距 32–56px，整体在 1440px 内容区内居中。1280px 起为右侧目录预留 200px。小于 1024px 时通过顶栏打开全屏导航，触控行高至少 44px。

左侧导航的入门指南和组件分类都用 16px 线性图标，图文间隔 10px。桌面行高 32px，行间隔 2px，内边距 8px，文字 14px，数量 12px、等宽数字靠右。详情页只展开所属分类，二级导航用细线表示层级。只给当前页使用 tile 底色和 7px 圆角，父分类仍可点击。右侧[本页目录](src/components/docs/docs-outline.tsx)显示当前内容的章节，使用 13px 字号、28px 最小行高。点击标题定位，滚动时跟随高亮。少于两个章节时隐藏目录。

| 视口宽度 | 页边距 | 顶栏下留白 | 标题字号 / 行高 | 网格列数 |
| --- | --- | --- | --- | --- |
| 375px | 20px | 20px | 26 / 36px | 1 |
| 768px | 32px | 28px | 30 / 40px | 2 |
| 1024px | 32px | 28px | 30 / 40px | 2 |
| 1440px | 32px | 28px | 30 / 40px | 3 |

**组件库**按主分类分组，同一组件只展示一次。进入分类后同时展示关联组件并标明主分类。网格预览宽高比 4∶3，圆角 15px，列距 16px，行距 32px，标题距预览 8px。列表模式同时展示说明。布局、分类和关键词保存在地址中，返回时恢复。

**入门指南**的主要入口使用首页黑色胶囊与银色箭头，辅助入口用浅灰胶囊。桌面高度 36px，窄屏最小高度 44px。

**详情页**标题左上方用左尖括号和「返回组件库」指向上级。标题同行只放复制、上一个和下一个，窄屏换行。简介距标题 12px，章节间距 40px，窄屏 28px。演示区和控制行放在同一浅灰背景内，演示本身保留原配色。全页画布使用相同的内容边距和标题位置。

简介下方直接展示演示，间距 24px，窄屏 20px。重置和完整预览居中，键盘或操作提示放在右侧。安装区按框架与包管理器显示一条命令，保留必要的手动安装说明。复刻提示词默认收起，点击目录项可直接展开。

框架、源码文件与示例使用[站内选择菜单](src/components/ui/select.tsx)，独立预览沿用同一组件，禁用浏览器原生下拉。包管理器使用分段按钮。切换框架后，安装、代码、使用示例、提示词和下载包同步更新。

### 页面切换

[页面切换规范](https://www.figma.com/design/hQEnV1JQvDAqwXJm4eNTKH/leibox?node-id=100-13394)适用于首页、组件库、文档、AI 接入和说明页。顶栏与共用侧栏保持原位，正文统一向上淡入。旧页在前 115 ms 上移 8 px 并淡出，新页从第 70 ms 开始上移 16 px，在第 360 ms 到位。浏览器未提供旧页面快照时，保留相同的新页入场。

组件卡片进入详情和收回沿用原动画。筛选、切换列表布局和页内锚点不触发跨页动画。开启减少动态效果时直接显示目标页面。

### 二级分类动效

用户于 2026-11-23 选定六方案预览中的 B「轻弹展开」。桌面侧栏与移动导航共用同一实现。

| 变化 | 参数 |
| --- | --- |
| 展开列表高度 | 620ms，GSAP `back.out(1.2)`，从当前高度到内容自然高度 |
| 高度回弹幅度 | 约为展开高度的 5.3%，一次轻微回弹后停稳 |
| 列表内容入场 | 430ms，`power3.out`，向下移动 7px 到原位，透明度从 0 到 1 |
| 收起列表高度 | 484ms，`power2.inOut`，从当前高度收至 0 |
| 列表内容退场 | 220ms，`power3.out`，向上移动 7px 并淡出 |
| 行间错峰 | 0ms，整组内容同时入场与退场 |

展开和收起同步推动下方分类。跨分类导航时，旧分类收起与新分类展开同时进行。同一分类内切换组件时只更新选中状态，列表保持展开。

连续切换从当前高度、位移和透明度接续，已有动画终止时保留当前姿态。展开结束后恢复自然高度，使换行、语言切换和字体加载后的内容保持完整。

开启 `prefers-reduced-motion` 时，立即更新到目标状态。收起期间二级列表设置 `inert` 和 `aria-hidden`，移出键盘焦点顺序。移动导航的焦点循环只包含当前可操作的控件。

实现位于 [DocsCategoryPanel](src/components/docs/docs-category-panel.tsx)，接入点为 [DocsNavList](src/components/docs/docs-sidebar.tsx)。调整参数时同步更新本节，并检查展开、收起、快速反向、跨分类切换及减少动态效果状态。

### 通用下拉浮层

「复制给 AI」、框架、渲染器、源码文件及移动端包管理器选择共用 B 的轻弹风格。浮层围绕触发按钮附近的锚点展开，使用较短节奏响应选择操作。

| 变化 | 参数 |
| --- | --- |
| 展开 | 280ms，`cubic-bezier(0.34, 1.56, 0.64, 1)` |
| 起始状态 | 透明度 0、缩放 0.96、向触发按钮偏移 4px |
| 展开终点 | 透明度 1、缩放 1、位移 0，带轻微回弹 |
| 收起 | 160ms，`cubic-bezier(0.4, 0, 1, 1)`，回到起始状态 |
| 减少动态效果 | 立即切换目标状态 |

选项之间留 2px。勾号标识已选项，底色只跟随指针或键盘当前高亮行。站点按钮按下时保持尺寸，使用颜色反馈。

浮层出现与收起保留完整过渡。选择器在列表上方展开时，位移方向朝向触发按钮。选项、复制反馈、下载动作和键盘选择沿用各控件的交互语义。

统一参数位于 [menu-popup-motion.ts](src/lib/menu-popup-motion.ts)，[SelectContent](src/components/ui/select.tsx) 与 [CopyMenu](src/components/docs/copy-menu.tsx) 直接复用。新增通用下拉选择通过 `ChoiceSelect` 接入这些参数。

## Do's and Don'ts

以下为 LeiBox 后续实现的验收路径。

- 在 375、768、1440 宽度检查中文和英文。让黑色标题、彩色图片依次经过顶栏，再反向滚回。背景连续渐隐，文字和图标清晰，顶栏不跳动。星标左侧无矩形灰块。
- 桌面依次经过富菜单、短菜单、长菜单，再快速折返。面板保持同一外壳，从当前位置继续过渡，不闪空、不突然归零。旧面板隐藏后不得截获点击或焦点。
- 指针斜穿空隙到预览，短暂移出再返回，停留时滚动。确认菜单不会误关。移到直链和彻底离开应分别按各自时序关闭。
- 用键盘展开、逐行切换、Esc 返回，再测试移动菜单和减少动态效果。按钮展开状态与可见内容一致，隐藏项不可聚焦，触屏无需悬浮也能使用。
