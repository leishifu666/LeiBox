# LeiBox 当前标志

图形标志：1 号“均衡圆角”，采用 Claude 留白修正版。外壳沿用选定轮廓，两臂等长等粗，右端与下方的黑边接近等厚。完整组合已更新为用户定稿的 ei 连字，矢量母版与标准制图见 [leibox-ei-20261023](../leibox-ei-20261023/README.md)。

- master.svg：Claude 的透明 mask 原稿，是生成资源的输入。
- leibox-mark.svg / leibox-mark-white.svg：黑标 / 反白标，透明镂空使用纯矢量复合路径。
- leibox-wordmark.svg / leibox-wordmark-white.svg：带自定义 ei 连字轮廓的完整组合，同步自定稿母版。
- leibox-mark.png / leibox-mark-white.png：1024px 透明 PNG。
- geometry.json：当前几何；geometry-before-spacing.json：调整前记录。
- validation.json：独立几何、栅格、尺寸与在线文件校验。
- 浏览器标签页跟随浏览器配色偏好，浅色用黑标 `leibox-mark.svg`，深色用白标 `logo-icon.svg`。两种模式使用独立文件，避免浏览器复用另一种颜色的缓存。站内主题开关不改变标签页图标。单独访问的 `favicon.svg` 也支持明暗适配，`favicon.ico` 使用透明底黑标，包含 16、32、48 px 三种尺寸。
- 启动本地网站后，运行 `node design/brand/leibox/check-favicon-head.mjs` 检查两种模式的图标地址，运行 `node design/brand/leibox/check-favicon.mjs` 检查 Chrome 渲染颜色、透明镂空和 ICO。默认地址为 `http://127.0.0.1:3000/`，可通过 `TEST_BASE_URL` 指定。

重新生成：在项目根目录运行 node scripts/build-brand-assets.mjs。完整组合直接使用定稿的黑色 / 反白 SVG，不再用系统字体生成字标；网页分享图也使用同一组合。
检查当前在线预览：运行 node scripts/verify-brand-assets.mjs（本地服务需已启动）。

代码出处和前后对比：../../logo-explorations/leibox-2026-10-22/claude-spacing-revision/。
图形标志的 SVG 复合路径转换只改变表达方式，保留 Claude 生成的轮廓；生产文件和原稿已作实际栅格对比。组合比例与字标几何制图位于上述 ei 连字母版目录。

