# LeiBox 字体

中文界面使用 Adobe 思源黑体简体中文版（Source Han Sans CN VF 2.005）。首页、组件列表、文档及法律页面的中文主标题字重为 500，英文主标题保持 650。英文和数字用 Geist Sans，代码用 Geist Mono。独立演示保留各自的设计。

## 字体文件与加载

- 全站字体和主标题字重在 `src/app/globals.css` 中配置。中文页面直接加载 `src/app/fonts/han-ui.woff2`，包含当前源码的汉字和中文标点，保留 250 到 900 的可变字重。英文页面跳过中文字体。
- 在网络条件允许且中文页面空闲 15 秒后，`src/lib/site-fonts.ts` 载入扩展字符的样式表。浏览器按需请求 GB 2312 其余汉字所在的 WOFF2 分片。未加载或超出覆盖范围的字符使用系统回退字体。
- 网页子集依照 [SIL OFL 1.1](../public/fonts/han-sans/OFL.txt) 改用字体族名 `LeiBox Han Sans`，保留 Adobe 版权和作者信息。发布时保留许可原文。原版 MiSans 资源仅供旧版对比，不在站点中引用。

## 更新字库

性能优化保留上述原始字体文件。带哈希的自托管分片已配置七天 immutable 缓存，本地预览、Netlify 和静态资源 headers 保持一致；没有为减小体积而裁剪、修改或重新编码 MiSans。

日常开发和构建直接使用仓库中的 WOFF2 文件。新增中文文案后，如需刷新界面字库，从 [Adobe 原仓库](https://github.com/adobe-fonts/source-han-sans/blob/release/Variable/TTF/Subset/SourceHanSansCN-VF.ttf) 取得 2.005 版可变字体。脚本会校验源文件的 SHA-256。使用 Python 3.10 或更高版本，生成这一版时使用了 fontTools 4.67.0 和 Brotli 1.2.0。

```sh
python scripts/subset-han-sans.py path/to/SourceHanSansCN-VF.ttf
npm run motion:site
node --test scripts/site-fonts.test.mjs scripts/site-motion.test.mjs
```

检查生成的界面字库、`public/fonts/han-sans.css`、扩展分片和版本清单。字体许可原文位于 `public/fonts/han-sans/OFL.txt`。
