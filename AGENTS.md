<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## SEO 页面修改规范

适用于网站已有页面的内容维护、界面调整和 SEO 优化。修改页面前，先确定涉及的分区；同一项修改涉及多个分区时，按限制更严格的分区处理。

关键词布局以仓库根目录的 [keywords-lock.md](keywords-lock.md) 为权威基线。修改页面前必须读取该文件；除非用户明确要求，否则不得改变关键词布局，也不得自行修改清单以迁就代码变更。等待新数据、准备 301 或提出 SEO 优化建议均不构成修改授权。用户明确要求变更后，只调整指定范围，并同步更新清单。

| 档位      | 包括什么                                                    | 处理规则                                                                                                  |
| --------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 🔴 锁定区 | URL、页面主词、Title 里的核心词片段、H1 的核心词、canonical | 未经用户明确要求不得修改。获明确要求后，仍须配套 301 重定向或等待下一轮数据支持，且一次只调整一个锁定项。 |
| 🟡 谨慎区 | Title 的措辞（核心词不换）、H1 的补充句、meta description   | 一次确定并完成修改，发布后至少等待 2 周再调整，避免逐周反复改版。                                         |
| 🟢 自由区 | 正文段落、FAQ、内链、图片 alt、示例音频／视频、表格         | 可以随时增加和完善，不受上述等待周期限制；约 90% 的页面优化工作应集中在此区。                             |

- 301 重定向用于 URL 迁移；不能用它替代 Title、H1 核心词等非 URL 项目的数据观察。
- 字号、间距、布局和交互调整应保留锁定区内容；不能因界面重构顺带改动 URL、页面主词、Title／H1 核心词或 canonical。
- 谨慎区的等待周期从修改正式发布之日计算，不以本地编辑日期计算。

## 生产 UI 洁净度红线（上线必检）

- **严禁开发/测试/调试控件泄露到生产环境**：任何 fixture 开关（如 `Use fixed test video/audio`）、`Flow preview`、`Local demo`、`Live API · Charges may apply`、调试面板或未完工功能入口，必须同时满足：
  1. 在代码层强制受 `process.env.NODE_ENV === "development"` 门禁控制（不能仅依赖可选 `NEXT_PUBLIC_*` 环境变量）；
  2. 生产构建（`NODE_ENV=production`）静态 HTML 与客户端渲染中完全不可见且不可通过 URL 参数（如 `?fixture=1`）激活；
  3. 生产页面严禁残留 `"opening soon"` / 占位邮箱 / 内部研发术语等草稿文案。
- 每次发版前必须运行 `npm run typecheck && npm test && npm run build`，并确认生产页面无开发调试文案泄露。
- **生产发版频次红线**：正式环境每天最多上线 **3 次**，改动优先在本地或 `staging.dubbingnow.com` 合并测完再批量发生产。

## Staging 测试环境物理隔离红线

- 严禁拿生产站（`dubbingnow.com`）长期挂载沙箱支付 Key 或测试数据调试；测试统一走独立子域名 `staging.dubbingnow.com` + 独立 Vercel 项目（`dubbingnow-staging`）+ 独立 Cloudflare D1 测试库（`dubbingnow-staging-db`）。
- Staging 环境必须自动输出 `robots.txt: Disallow: /` 与 `X-Robots-Tag: noindex, nofollow` 响应头，严禁被搜索引擎收录。
- **PostHog 标配红线**：上线必须接入 PostHog（`NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST`），覆盖核心漏斗事件（`tool_started` / `tool_completed` / `tool_failed` / `result_downloaded` / `signup_completed` / `checkout_started` / `payment_succeeded`）；Staging/本地严禁污染生产项目，且埋点失败不得阻塞主流程。
- 严禁在输出、日志、文档或 Git 中打印/提交任何 API Key / Token 明文。
- 完整跨站工程标准见 `/Users/h0270/Documents/Obsidian Vault/04-跨站工程底座与技术规范.md`。
