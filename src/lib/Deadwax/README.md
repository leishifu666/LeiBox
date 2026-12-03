# 黑胶唱片书架

从现有 React 黑胶组件迁入 LeiBox，保留书架/堆叠切换、立体封套抽取、唱片滑出与回转、唱针、拖动、滚轮、键盘及真实媒体状态。

`mount.ts` 使用项目已有 `createSurface`；六框架通过各自生命周期调用同一 React 场景，不用网站 iframe 代替组件。各框架包均显式依赖 React / React DOM；GSAP 使用 LeiBox 已安装的 3.12.7，没有新增依赖。

- 目录入口：`/components?category=galleries`
- 组件详情：`/docs/animations/deadwax-vinyl-shelf`
- 独立演示：`/motion/deadwax-vinyl-shelf.html`
- 框架源码：`/motion-frameworks/deadwax-vinyl-shelf/packages.json`
- AI 详情：`/ai/components/deadwax-vinyl-shelf.json`

修改本目录源文件后，运行 `npm run motion:build`、`npm run docs:assets`、`npm run assets:optimize`、`npm run ai:catalog`，生成相应演示、代码包和索引。不要手改生成文件。

`records` 可替换封面、配色、元数据与音源；`defaultSelectedId` 和 `defaultView` 为初始设置。`showPlayer=false` 可关闭媒体区。音源优先用 `audioSrc`；可选 Spotify 专辑使用官方嵌入接口，首次主动播放时才加载。准备期间再次点击可取消播放，失败后可重试；选中唱片本身不会加载播放器。示例封面保留 Spotify 图片外链，实际可用性和试听长度由平台决定。

品牌默认为 LEIBOX。容器小于 810 像素宽时切换为纵向书架；高度可用 `options.height` 调整，默认 900 像素。`options.reducedMotion` 可覆盖系统偏好。默认最小高度为 480 像素。

参考交互：[Filatov Design / Deadwax](https://demo.filatov.design/deadwax/)。没有将参考网站或唱片封面标为 LeiBox 原创或赋予额外许可。本地字体和 OFL 声明在 `assets/`，构建时完整写入独立包。
