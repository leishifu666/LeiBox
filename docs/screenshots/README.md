# LeiBox 页面截图

2026-12-26（北京时间）从 [LeiBox 官网](https://leibox.pantoria.cn/) 截取，界面为中文、浅色主题，浏览器启用了「减少动态效果」。

| 截图 | 在线页面 | 截图内容 | 视口 |
| --- | --- | --- | --- |
| [首页](leibox-home.png) | [/](https://leibox.pantoria.cn/) | 首页首屏与完整的组件库演示 | 1440 × 1527 |
| [组件库](leibox-components.png) | [/components](https://leibox.pantoria.cn/components) | 网格视图，共 122 项 | 1440 × 1040 |
| [玻璃文件夹](leibox-glass-folder.png) | [/docs/animations/glass-folder](https://leibox.pantoria.cn/docs/animations/glass-folder) | 展开 My Files，显示三份文件 | 1440 × 1040 |
| [玻璃物体](leibox-glass-object.png) | [/docs/components/glass-object](https://leibox.pantoria.cn/docs/components/glass-object) | 雪山湖泊背景中的三维玻璃标志 | 1440 × 1100 |
| [AI 接入](leibox-ai-integration.png) | [/docs/mcp](https://leibox.pantoria.cn/docs/mcp) | Skill 安装命令、使用示例与组件索引 | 1440 × 1100 |

首页保留了完整的组件库演示。玻璃文件夹截图展示点击 My Files 后的状态，玻璃物体截图在模型和背景加载完成后截取。

在 [capture.json](capture.json) 中可以查看线上构建编号、各页的采集时间，以及截图和页面 HTML 的 SHA-256。

如需采集本地版本，请先运行 `npm run build` 和 `npm start`，再在另一个终端运行 `node scripts/capture-readme-screenshots.mjs`。本地脚本会用本次构建的截图和记录覆盖本目录中的对应文件。
