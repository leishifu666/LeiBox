# 路由缓存与压缩

## 服务端策略

`scripts/serve-local.mjs` 服务 Next 静态导出的 `out/`。压缩和缓存可分别启用，不需要第三方运行时依赖。

- 默认不缓存未版本化页面和导出 RSC：`no-cache` 保留重验证。
- `EXPORTED_ROUTE_CACHE_SECONDS=30` 为显式导出 `.txt` 和 `.html` URL 开启边缘短缓存；普通 robots.txt 不属于 RSC。
- `PUBLIC_ROUTE_CACHE_SECONDS=30` 为无扩展名 HTML 开启边缘短缓存。只有 CDN 表示隔离和实际 TTL 都验证通过后才能使用。
- 两个开关默认均为 0，范围 0–60。启用后响应为 `public,max-age=0,s-maxage=30,must-revalidate`：浏览器重验证，边缘短缓存，不主动允许过期副本延长有效期。
- 页面 URL 上的 `RSC: 1` 或 `_rsc` 优先解析导出的 `.txt`，这些同 URL 表示不缓存。其他路由表示头也禁止缓存；显式文件 URL 内容由路径确定，不受这些头影响。
- 页面/RSC 的 Cookie、Authorization、Range 请求，以及 API、错误、私有点目录，禁止缓存。`/404.html` 和 `/404.txt` 返回404/no-store。其他公共静态资源沿用原策略，哈希资源一年 immutable；AI catalog保留no-cache。
- 可压缩文本 >=1024 字节时按 Accept-Encoding 实际 gzip。保留弱 ETag、Last-Modified、304；Range 返回原始字节，不 gzip。压缩前后表示共享弱 ETag，Vary 包含 Accept-Encoding。

## CDN 必须满足的条件

源站缓存头不代表边缘已经按该策略工作。先验证实际域名规则，不能仅凭 Vary 或一次 HIT 开启未版本化路由缓存。

1. 缓存规则必须采用源站短 TTL，不能被统一长 TTL 或“不缓存页面”覆盖。同时发送 max-age 和 s-maxage 时，需实测平台最终采用的 TTL。
2. 显式导出 RSC 的内容由路径确定，可以保留完整 query 缓存键。只在限定的导出 RSC 路径规则内忽略 `_rsc` 可以减少碎片；不要全站忽略查询参数。
3. API、非 GET/HEAD、错误及带 Cookie/Authorization 的页面请求必须绕过缓存读取和写入；不得强制覆盖源站 no-store。
4. 无扩展名 HTML 必须对 RSC、Next-Router-State-Tree、Next-Router-Prefetch、Next-Url 表示头，以及 `_rsc` 查询，执行读取和写入双向绕过，或实证这些字段进入缓存键。仅转发 Vary 不足以保证隔离。
5. 开启前先清除旧规则留在相关路由上的缓存。发布只刷新本次变化或退役的路由，不清空全站静态资源缓存。哈希资源跟随页面正确发布，保留已有资源退役规则。

若边缘规则或TTL无法验证，两个缓存开关保持0，可独立发布gzip和路由解析修正。

## 发布与回滚

当前 `scripts/deploy/package.py` 只打包 `out/`，普通站点发布不会更新运行脚本、环境或 Nginx。

更新运行脚本前备份生产 `scripts/serve-local.mjs`。先在旁路 loopback 端口启动新脚本，使用现有导出目录验证页面、RSC、API和压缩，不打印服务器环境或凭据。保留 `.env.local` 原内容及权限，验证通过后通过现有宝塔 Node 项目的服务页正常重启，再检查正式3107端口及HTTPS源站。

`docs/nginx/leibox-rsc-gzip.conf` 仅在被现有站点 server 块 include 后生效。它补齐 gzip、代理响应压缩和 text/x-component 类型，不创建第二套缓存规则。合并已有同名指令，避免重复include；先备份，`nginx -t` 成功后平滑重载。Node也会直接压缩，Nginx无需再次压缩已有Content-Encoding响应。

部署公网核对接受有限的边缘旧版本窗口：普通URL若恰好等于发布前基线摘要，先通过fresh query证明新内容正确，再最多65秒轮询普通URL。普通页面、配对根RSC及退役页都要核对。未知内容、fresh错误、未收敛仍报错，不能用请求参数绕过后的成功冒充普通URL更新成功。

回滚时将两个缓存开关设0、正常重启，移除新增边缘规则并刷新受影响路由缓存。必要时恢复备份的运行脚本及Nginx include，语法检查后重载；无需回退哈希资源策略。

## 验收

先检查内层 Node，再检查HTTPS源站，最后检查真实CDN；保存状态码、Content-Type、Cache-Control、Content-Encoding、ETag、Date、Age及各层缓存诊断头。

- 连续请求同一个显式 `.txt?_rsc=固定值`，验证Miss→Hit；等待超过TTL，确认源站已更新的时间戳/摘要真正更新。普通 `.txt` 和嵌套 `__next.*.txt` 都要测。
- 先热缓存普通HTML，再对同URL发送RSC:1（不带query），反向顺序再测。Content-Type和内容必须始终正确；同时测试 `_rsc` 和其他路由表示头。
- 比较gzip解压内容与identity；同ETag返回304，Range bytes=0-9返回206且为10个原始字节。
- 检查API、错误、Cookie/Authorization页面请求不会读到匿名缓存；哈希JS/字体仍一年缓存。
- 发布后核对普通与预取路由，检查旧版本已打开页面的导航。

本地命令：`node --test scripts/route-cache.test.mjs scripts/resource-cache.test.mjs scripts/deploy/test_server.mjs scripts/deploy/public-verification.test.mjs`。这些测试不等于Nginx或腾讯配置已应用。

## 已知生产限制

2026-12-04隔离探针实测，当前腾讯边缘对热缓存HTML忽略RSC表示头，返回了错误HTML；加独立query则能正确回源。普通 `.txt` 和嵌套 `__next.*.txt` 的gzip探针虽均Miss→Hit，但81秒后仍返回首个Date/ETag/时间戳，未兑现s-maxage30。因此两个缓存默认关闭，直到域名配置及重新实测解决这些限制。

两组临时探针均已从源站删除，临时进程已结束，Nginx语法检查、平滑重载及原include摘要集合核对成功，未替换真实业务页面。该次查验生产Node为v24.11.1、www用户，目录 `/opt/ProJect/leibox`，启动命令 `node --env-file-if-exists=.env.local scripts/serve-local.mjs`。原extension仅有统计日志include，不能把旧文档中的gzip配置视为当前已生效配置。


### 源站压缩应用记录

2026-12-04已备份运行脚本，在www用户的临时loopback端口验证后原子替换，并通过宝塔服务页正常重启。生产Node与HTTPS源站的首页、组件目录、AI catalog和嵌套RSC均验证gzip解压与identity字节一致；公网普通URL和首次独立query同样正确，路由均Cache Miss，两个TTL仍关闭。未修改CDN、正式Nginx或静态导出内容。

旁路及正式Node的If-None-Match为304，Range为206/10个原始字节；现有Nginx代理和公网层的相同请求却返回200完整内容。本次未改变代理缓存规则，不将Node能力误报为全链路304/Range通过；若需要全链路恢复，需另核对并调整代理对条件头、Range的转发/缓存处理。

回滚文件：`/opt/ProJect/leibox/backups/cache-gzip-20261204/serve-local.mjs`。该目录还保存源脚本摘要、候选及正式源站逐层验证数据；服务器环境、凭据和邮箱设置保持不变。
