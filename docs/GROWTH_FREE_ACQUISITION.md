# 免费获客：DubbingNow 的 Free 资产体系

> 初稿 2026-12-06。回答三个问题：做 dubbing 的用户到底关心什么；哪些能力/内容适合免费；怎样用免费的东西把人引到 dubbingnow.com。
> **定位：本文是执行层——产品周边的免费工具与内容。上层的人群、需求与获客策略见 [GROWTH_AUDIENCE_MAP.md](GROWTH_AUDIENCE_MAP.md)。**
> 本文是策略稿，不是已批准的上线清单。任何新页面落地前，先按 [AGENTS.md](../AGENTS.md) 和 [keywords-lock.md](../keywords-lock.md) 核对关键词与分区。

---

## 0. 一句话结论

**不要免费送"配音分钟"，要免费送"配音之前的全部判断与准备"。**

免费送分钟，你是在和 YouTube 的 $0 自动配音正面竞争，而且每送一分钟都在烧 Gemini / Fish 的钱。
免费送判断和准备，成本接近零、用户最焦虑、竞品最不做，而且它天然把用户推到"生成"这一步——生成才是收费的地方。

把这套东西做成一条产品线，而不是一堆零散工具页：

> **Dubbing Preflight** — Free tools that get your video ready to dub.
> 免费把片子准备好，再决定要不要花钱配。

---

## 1. 2026 年的三个前提

做免费策略前必须先接受三个现实，否则会做错方向。

**1）"免费配音"已经不是差异化，而是行业底线。**
YouTube 自动配音在 2026 年 2 月向所有创作者开放，支持 27 种语言、其中 8 种有 Expressive Speech，默认开启，官方称截至 2025 年 12 月每天有超过 600 万人在看 10 分钟以上的自动配音内容（[YouTube Blog](https://blog.youtube/creator-and-artist-stories/youtube-auto-dubbing-explained/)）。用户的第一个决策不再是"用哪个工具"，而是"YouTube 自带的够不够"。
→ 任何以"免费配音"为卖点的引流，都在和一个平台级免费功能比价。

**2）竞品的免费层是"带水印的样品"，用户已经习惯被阉割。**
ElevenLabs 免费层生成的配音强制水印且不可去除，商业授权从付费档开始；Synthesia Basic 有水印且不能下载；Speechify 免费层没有商业权利（[Real AI Test 汇总](https://www.realaitest.com/reviews/ai-dubbing-reddit.html)）。
→ 一个"永久免费、无水印、甚至不用注册"的**准备类**工具，在这个品类里是稀缺品，反而更容易被信任和转发。

**3）生成越来越便宜，审校和返工越来越贵。**
按次计费、生成后编辑受限（ElevenLabs 按 generation 收费、D2 无内置编辑器；YouTube 自动配音不可编辑），一次翻译错了要重新生成、重新付费。真正的瓶颈是"谁听得懂、谁来验收"。
→ 免费层应该放在**成本发生之前**（诊断、估算、准备）和**交付之前**（清单、术语、QA），而不是放在生成环节。

这三个前提推出同一个结论：**免费做"preflight"，收费做"takeoff"。**

---

## 2. 用户是谁：六个买家画像

不要按行业分，按"他要完成的 job"分。同一个 job 的人分散在不同行业里。

| # | 画像 | 典型场景 | 最在意 | 最可能被什么免费物打动 | 付费意愿 |
|---|---|---|---|---|---|
| 1 | **课程 / 知识付费作者** | 录播课、训练营、屏幕录制讲解 | 术语准确、时长对得上、能下载、学生听得懂 | 脚本时长表、课程本地化工具包、QA 清单 | 高（B2B，可报销） |
| 2 | **YouTube / 播客创作者** | 口播、教程、访谈（单人） | 涨不涨观众、像不像我、会不会被判 reused content | YouTube 自动配音对比、语言选择数据、成本计算器 | 中（对价格敏感） |
| 3 | **出海品牌 / 电商 / 小团队** | 产品视频、广告、使用教程 | 品牌名发音、合规、交付周期、能不能给客户看 | 术语表、品牌名发音卡、成本/周期估算 | 高（有预算，要交付物） |
| 4 | **本地化代理 / 自由译者** | 接单、给客户做多语言版本 | 可控、可编辑、可审校、格式规范 | SRT 清洗、双栏脚本、术语表 CSV、交付清单 | 中高（按项目） |
| 5 | **教育机构 / 非营利** | 多语言课程、公共信息 | 预算、隐私、无障碍 | 成本计算器、隐私说明、免费样本 | 中低（预算硬约束） |
| 6 | **游戏 / 动画 / 影视** | 角色配音、预演、多语言草配 | 表演、情感、口型、角色一致性 | （基本打不动） | 低 |

**取舍建议：** 前 4 类是主战场；第 5 类是口碑和链接来源；第 6 类不要主动打——你的产品不做多人、不做口型、不做表演，硬打只会带来差评。免费工具要主动帮第 6 类人**排除**你，这本身就是信任。

---

## 3. 他们真正在问的 33 个问题

这是"哪些资讯/咨询"的答案。按决策链排，不按主题排——因为免费资产要卡在决策链的节点上。

### A. 值不值得做（认知）
1. 我的内容值得配音吗？还是字幕就够了？
2. 配成哪些语言最划算？
3. 配音能带来多少新观众/新收入？
4. YouTube 自带的自动配音够不够用？
5. 观众会不会反感 AI 配音？

### B. 我的素材合不合格（准备）
6. 我的音质能配吗？底噪、回声、削波会不会毁掉结果？
7. 背景音乐怎么办？配音后音乐还在吗？
8. 多人对话能配吗？
9. 多长的片子能配？有没有时长/大小限制？
10. 口型对不上怎么办？
11. 屏幕上的文字、字幕会跟着变吗？

### C. 选哪条路（选型）
12. AI 配音 vs 人工配音，差在哪？
13. 免费工具和付费工具差在哪？
14. 我该用平台自带功能，还是买一个独立工具？
15. 哪家支持我的语言对？质量排序是什么？
16. 我要的是"能发"还是"能交付给客户"？

### D. 要花多少钱、多久（成本）
17. 一分钟多少钱？十条视频多少钱？
18. 按分钟、按积分还是按订阅？超了怎么算？
19. 改一次要不要再付一次钱？
20. 从上传到拿到成品要多久？
21. 有没有隐藏成本（审校、返工、人工听审）？

### E. 质量能不能信（质量）
22. 像不像我本人的声音？克隆需要多长的样本？
23. 翻译准不准？名字、术语、笑话、数字怎么处理？
24. 语气、情绪、停顿能保留吗？
25. 目标语言的观众会不会一听就出戏？
26. 我听不懂目标语言，怎么验收？

### F. 有没有风险（风险）
27. 我的视频/声音安全吗？会不会被拿去训练？能不能删？
28. 版权：配别人的视频可以吗？配自己的视频会不会被判 reused content？
29. 平台政策：要不要标注 AI？会不会影响 monetization？
30. 声音克隆需要本人同意吗？商用授权怎么算？

### G. 怎么交付（交付）
31. 输出什么格式？能不能只要音轨？能不能批量？
32. 能不能给我脚本/字幕/术语表？
33. 能不能让我的同事/客户一起审？

> 这 33 个问题里，**只有第 17–21 和第 22–25 的一小部分**需要真正调用生成模型。其余全部可以用静态数据、客户端计算、模板和内容回答——这就是免费层的空间。

### 3.1 他们需要具备的 6 个 skill（也就是你可以免费教的东西）

用户不是"点一下生成"就结束了。真正把配音做出来的人，靠的是下面这些技能；而这些技能恰好都可以用免费内容教，教完自然需要工具。

| Skill | 用户要会什么 | 免费怎么教 | 教完指向什么 |
|---|---|---|---|
| **1. 素材准备** | 降噪、去混响、控制语速、避免叠话 | 就绪度检测 + 重录指南 | 试配 |
| **2. 脚本适配** | 把书面稿改成可口播、按镜头切句、留停顿 | 脚本模板 + 时长计算器 | 配音 |
| **3. 术语与名字** | 建 do-not-translate 表、写发音提示 | 术语表模板 + 发音卡 | 术语表带进配音（未来付费） |
| **4. 文化适配** | 敬语、称呼、日期/数字、本地例子 | 12 语言风格指南 + 风险检查 | 语言页 → 试配 |
| **5. 质量验收** | 听不懂目标语言时怎么抽查、找谁听 | QA 清单 + 30 秒抽检法 | 母语审校（未来服务） |
| **6. 发布与合规** | 平台披露、版权、reused content、多语言音轨 | 发布清单 + 政策解读 | 成品文件 |

**关键洞察：** 竞品卖"生成"，你可以卖"生成之前的技能"。教 skill 的内容天然适合发到 Reddit/YouTube/LinkedIn，而且不会像广告。

### 3.2 他们会追的 5 类资讯

这也是内容日历的骨架：

1. **平台政策变化**：YouTube 自动配音/多语言音轨/AI 披露/reused content 判定；TikTok、Instagram 的翻译功能。
2. **工具与价格变化**：ElevenLabs、HeyGen、Synthesia、Rask 的定价和免费层调整（每季度更新对比表）。
3. **语言与受众数据**：哪些语言观众多、RPM 高、竞争低；各语言语速和表达习惯。
4. **真实案例与数字**：谁配了、涨了多少、踩了什么坑（比参数更有说服力）。
5. **失败复盘**：为什么 AI 配音听起来假、为什么被观众骂、为什么白花钱。

---

## 4. 六条原则

**P1 免费判断，收费生成。**
免费层永远不碰"生成一分钟音频"这个成本项。凡是需要调 Gemini/Fish/分离模型的，都归到试用额度或付费。

**P2 免费工具必须零边际成本。**
只有两种技术形态可以长期免费：浏览器端计算（WebAudio / Canvas / 纯 JS）和静态数据（JSON、CSV、模板）。任何服务端推理都不做"永久免费"的承诺。

**P3 每个免费物都要有一个"缺口"，指向付费。**
不是硬广，是让用户自己得出"我需要配一下"的结论：
- 算完成本 → "现在用 30 秒试一下"
- 查出音乐太重 → "先分轨，再配音"
- 发现德语超时 30% → "让 AI 按时间轴重配"
- 建完术语表 → "把这些词带进配音"

**P4 免费物要能被截图、被引用、被争论。**
设计输出时就想着"这张图会不会被发到 Reddit/Twitter"。分数卡、成本对比图、语言膨胀图，都比一段文字更容易传播。

**P5 不要藏限制，把限制变成入口。**
你在单人、无背景保留、无口型上的限制，恰恰是最好的免费工具选题：
- "你的视频适合 AI 配音吗？" → 检测多人/音乐/噪声 → 不适合就推荐字幕或分轨。
- `/split-stems`、`/remove-music-from-video` 已经是"保留音乐"的绕行方案，应该和免费诊断工具连起来。
把限制讲清楚，免费流量才不会变成差评和退款。

**P6 不要做工具农场。**
所有免费物必须服务同一个 job（把内容安全、准确地送到另一种语言），否则会稀释品牌、拉低整站主题相关性。一个 umbrella、一条叙事、一套视觉。

---

## 5. 免费资产矩阵

28 个免费资产候选（A–G），外加 5 个分发动作（H）；按"诊断 → 计算 → 准备 → 决策 → 模板 → 数据 → 样本 → 分发"分组。
评分：影响 = 引流+转化潜力（5 最好）；易做 = 实现与维护越省越高（5 最省）；优先级 = 综合。

### A. 诊断类（Diagnose）— 浏览器端，零成本，最强钩子

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **Dub Readiness Checker** 配音就绪度检测 | 我的素材能不能配？ | 本地解码 + WebAudio 分析，输出 0–100 分和修复建议 | 2 | is my video ready for dubbing / dubbing audio quality | 分数低 → 分轨/重录；分数高 → 试配 | ★★★★★ |
| **Voice Clone Sample Checker** 克隆样本检测 | 30 秒样本够不够克隆？ | 本地分析信噪比、削波、回声、语速、停顿 | 3 | voice cloning sample length / how to record voice sample | 合格 → 克隆配音 | ★★★★ |
| **Music Interference Check** 背景音乐干扰检测 | 我的 BGM 会不会毁掉配音？ | 谱平坦度/立体声宽度估算，可并入就绪度检测 | 3 | remove background music for dubbing | 音乐重 → 分轨工具 | ★★★★ |
| **Language Pair Risk Check** 语言对风险 | 这个语言对有什么坑？ | 静态规则表：语速膨胀、敬语、RTL、名字音译 | 5 | translate video to japanese length / arabic dubbing challenges | 看风险 → 看对应语言页 | ★★★ |

### B. 计算类（Size up）— 纯静态，商业意图最强

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **Dubbing Cost Calculator** 配音成本计算器 | 配一条要多少钱？ | 分钟 × 语言数 × 模式，对比 YouTube/竞品/人工 | 5 | dubbing cost calculator / how much does it cost to dub a video | 看到预算 → 30 秒试用 | ★★★★★ |
| **Script Timing & Expansion** 脚本时长与膨胀计算 | 翻译完会不会超时？ | 粘贴脚本/SRT，输出各语言预计时长、超时行、建议删减 | 4 | voice over script timing calculator / translation length expansion | 超时 → 让 AI 按时间轴重配 | ★★★★★ |
| **Localization ROI Calculator** 本地化回报计算 | 值不值得配？ | 频道/课程数据 → 新增观众/收入 vs 成本 | 5 | is dubbing worth it / dubbing roi | 算正 → 试配 | ★★★★ |
| **Turnaround Estimator** 周期估算 | 多久能拿到成品？ | 上传时长 + 语言数 + 审校时间 | 5 | how long does dubbing take | 排期 → 下单 | ★★★ |
| **Subtitle vs Dub** 字幕还是配音 | 该选哪种形式？ | 成本/效果/适用场景对比 | 5 | subtitle vs dub / should i dub or subtitle | 选配音 → 工具页 | ★★★★ |

### C. 准备 / 转换类（Prepare）— 浏览器端

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **SRT Cleaner → Dubbing Script** 字幕清洗 | 我的字幕太碎，不能直接配 | 合并短句、去 SDH、修 CPS、按句切分、导出 CSV/TXT | 4 | srt to dubbing script / clean srt file | 脚本好了 → 配音 | ★★★★★ |
| **Glossary / Do-Not-Translate Builder** 术语表 | 品牌名、术语会被乱翻 | 录入 + 发音提示 + CSV 导出 | 4 | translation glossary template / brand name translation | 带术语表去配 | ★★★★ |
| **Dual-Column Script Formatter** 双栏脚本 | 客户/配音员要标准格式 | 原文/译文/时间码/角色，导出 DOCX/CSV | 3 | dubbing script template | 交给客户 → 品牌曝光 | ★★★ |
| **Name Pronunciation Cards** 发音卡 | 配音员读错名字 | 静态规则 + 手动编辑，导出卡片 | 5 | name pronunciation guide for voice over | 小众，精准 | ★★ |

### D. 决策 / 对比类（Decide）— 内容页 + 轻交互

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **YouTube Auto-Dub vs Paid Tool** 决策树 | 免费的够不够？ | 条件筛选 + 诚实对比表（可编辑性、语言、平台、音乐、版权） | 5 | youtube auto dubbing vs elevenlabs / youtube auto dubbing limitations | 不够 → 独立工具 | ★★★★★ |
| **Which Languages Should I Dub Into** 语言选择 | 配哪些语言？ | 数据页 + 筛选（受众规模、RPM、竞争、难度） | 3 | which languages to dub youtube / best languages to translate videos | 选好 → 试配 | ★★★★ |
| **AI vs Human Dubbing** | AI 能不能替代人？ | 成本/质量/场景矩阵 + 决策建议 | 5 | ai dubbing vs human dubbing | 预算内 → AI | ★★★ |
| **Tool Comparison Table** 工具对比 | 哪家便宜/好？ | 可维护的价格/限制表（季度更新） | 4 | best ai dubbing tool 2026 | 对比 → 自己 | ★★★（竞争激烈） |

### E. 模板 / 清单类（Do）— 换邮箱的 lead magnet

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **Course Localization Kit** 课程本地化工具包 | 从哪开始？ | ZIP：脚本模板、术语 CSV、QA 清单、发布清单、时长表 | 5 | course localization checklist / translate online course | 邮箱 → 5 天课 → 试用 | ★★★★★ |
| **Podcast Dubbing Kit** 播客工具包 | 播客怎么配？ | 同上的播客版 | 5 | podcast translation workflow | 邮箱 → 试用 | ★★★★ |
| **Dubbing QA Checklist** 验收清单 | 我听不懂怎么验收？ | 12 语言检查项（名字、数字、语气、文化） | 5 | dubbing quality checklist | 清单 → 需要人/工具 | ★★★★ |
| **Client-Ready Dubbing Brief** 客户简报模板 | 代理怎么跟客户对齐？ | 需求/语言/风格/交付/DMCA 模板 | 5 | dubbing brief template | B2B 线索 | ★★★ |
| **5-Day Email Course** | 教我怎么配第一条 | 邮件课，每天 1 个动作 | 4 | — | 邮件 → 试用 | ★★★★ |

### F. 数据 / 研究类（Cite）— 链接磁铁

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **Dubbing Cost Benchmark 2026** 成本基准报告 | 市场到底多少钱？ | 季度更新的公开数据 + 方法说明 | 3 | dubbing cost per minute 2026 | 引用 → 品牌 | ★★★★ |
| **Language Speech Rate Dataset** 语速数据集 | 各语言说多快？ | 12 语言 CSV + 可视化 | 4 | speech rate by language | 引用 → 工具 | ★★★ |
| **State of AI Dubbing 2026** 行业报告 | 行业往哪走？ | 平台政策、价格、用户调查 | 2 | ai dubbing statistics | PR/外链 | ★★★ |

### G. 样本 / 演示类（Try）

| 资产 | 解决什么问题 | 形态 | 易做 | SEO 主词示例 | 转化路径 | 优先级 |
|---|---|---|---|---|---|---|
| **12-Language Sample Gallery** | 到底什么效果？ | 同一段 30 秒，12 种语言，preset vs clone | 4 | spanish dubbing sample / ai dubbing examples | 听完 → 试自己的 | ★★★★ |
| **Bad Dub vs Good Dub** 案例库 | 为什么别人的那么难听？ | 失败案例拆解 + 修复过程 | 4 | why ai dubbing sounds bad | 教学 → 信任 | ★★★★ |
| **Free 30s Guest Trial**（已有） | 我的素材什么效果？ | 现有游客试用 | 5 | free ai dubbing | 试用 → 注册 | ★★★★★（但别叫"免费配音"） |

### H. 分发 / 目录（Distribute）

| 资产 | 说明 | 成本 | 优先级 |
|---|---|---|---|
| AI 工具目录批量提交 | TAAFT、Futurepedia、AlternativeTo、SaaSHub、Uneed、Peerlist 等 | 5 | ★★★★★ |
| Product Hunt 发布 | 发布"免费工具包"，不是付费产品 | 4 | ★★★★ |
| Show HN | 用浏览器端就绪度检测做 Show HN | 4 | ★★★ |
| Reddit 价值帖 | 先回答，再给工具；遵守各版规则 | 3 | ★★★★★ |
| 短视频系列 | before/after、语言冷知识、失败案例 | 3 | ★★★★ |

### 5.1 放在主站还是独立站？

默认放主站 `/tools/`，不要一上来就开新域名。理由：主站已有 26 个页面的主题相关性，新工具页能继承域名权重、走内链、把转化路径缩到一次点击；独立站要从零攒权重，而且用户还要跨站跳转。

只有三种情况值得考虑独立站：
1. 工具的主词和 dubbing 无关（例如通用字幕工具），放在主站会稀释主题；
2. 想要一个独立的免费工具品牌，未来单独融资/出售；
3. 主站自然流量已经稳定，需要矩阵化拿更多外链。

以 dubbingnow.com 现在的体量，前 6 个工具全部放主站。

---

## 6. 首发六个：详细规格

按"先做能最快上线、又能直接带来付费意图"的顺序。前两个一周内可以上线。

### ① Dubbing Cost Calculator —— `/tools/dubbing-cost-calculator`

**为什么第一个做：** 商业意图最强（"多少钱"是购买前最后一问），纯静态、零成本、一天能做完，而且可以把 YouTube 的 $0 和竞品的价格放在同一张表里，天然制造"那到底差在哪"的讨论。

- **输入：** 视频总分钟数、语言数（多选 12 语言）、模式（标准/高保真）、是否含审校。
- **输出：** 各方案总价（YouTube 自动配音 $0、DubbingNow 标准/高保真、ElevenLabs、HeyGen、Synthesia、人工 $5–200+/min）、单分钟价、预计总时长、"隐藏成本"提示（返工、母语审校）。
- **数据：** 一份 `pricing.json`，标注"更新日期 2026-12"，季度复核。人工价格给区间，不给单一数字。
- **实现：** 纯客户端，无 API。结果卡支持"复制/下载 PNG"（html-to-image 或 Canvas）。
- **SEO：** `dubbing cost calculator`、`how much does it cost to dub a video`、`ai dubbing price per minute`、`video translation cost`。
- **CTA：** "先用 30 秒试一下你的素材" → 试用；"看套餐" → /pricing。
- **成功指标：** 完成率 > 45%，从结果页到试用的点击率 > 8%。

### ② Script Timing & Expansion Calculator —— `/tools/script-timing`

**为什么第二个做：** 这是最"专业"、最容易被课程作者和代理引用、也最能暴露"翻译后会超时"这个真实痛点。竞品几乎没人做。

- **输入：** 粘贴脚本（或上传 SRT）、源语言、目标语言（多选）、目标时长/每个镜头的时间槽。
- **输出：** 每种语言的预计朗读时长、相对目标时长的超/欠、逐行标红的"会超时"句子、建议删减比例、导出 CSV timing sheet。
- **数据：** 每种语言的"字符/秒"和"词/分钟"校准表（初值用公开语速区间，再用你自己的 12 语言样本校准）。注意：字符膨胀 ≠ 朗读时长，两者都要展示，并标明是估算。
- **实现：** 纯客户端，按行切分 + 查表。SRT 解析复用 ③ 的清洗逻辑。
- **SEO：** `voice over script timing calculator`、`translation length expansion`、`how long will my script take to read`、`dubbing script timing`。
- **CTA：** "让 AI 按这条时间轴重配" → 配音工具。
- **成功指标：** 导出率 > 20%；导出用户 7 天内试用率 > 5%。

### ③ Dub Readiness Checker —— `/tools/dub-readiness-check`

**为什么值得做：** 它是"产品限制"的完美翻译。用户在花钱之前先知道自己会不会踩坑，转化率和口碑都最好；而且是纯浏览器端，"你的文件不会离开浏览器"本身就是传播点。

- **输入：** 本地音视频文件（不上传）。
- **分析：** 时长、采样率、声道、响度（近似 LUFS）、峰值/削波、底噪估计、静音比例、语速估计、音乐占比（谱平坦度 + 立体声宽度 + 低频能量）、是否有明显多人切换（简化：能量突变/重叠）。
- **输出：** 0–100 分 + 3–5 条问题 + 每条修复建议 + 一句结论："适合直接配 / 建议先分轨 / 建议重录 / 建议用字幕"。
- **实现：** WebAudio `decodeAudioData` + 分帧 FFT。不做模型推理，所有阈值可解释、可调。
- **SEO：** `is my video ready for dubbing`、`check audio quality for dubbing`、`background music in video check`。
- **CTA：** 分数高 → 试配；音乐重 → `/split-stems`；噪声重 → 重录指南。
- **风险：** 判断必须保守，宁可说"建议人工确认"，不要给假阳性。开头就写清"这是启发式检查，不是专业音频分析"。
- **成功指标：** 完成率 > 50%；分轨/试配点击率 > 10%。

### ④ SRT Cleaner → Dubbing Script —— `/tools/srt-to-dubbing-script`

**为什么做：** 精准长尾、专业用户、零成本，而且它是"准备"环节里最刚需的一步。做本地化和课程的人会反复用、会收藏。

- **输入：** SRT/VTT 文件或粘贴。
- **处理：** 合并被切碎的句子、去 SDH/音效标注、修 CPS、按标点/时长切句、保留时间码、标记说话人（可选）。
- **输出：** 可下载的 CSV / TXT / DOCX 脚本 + 一行统计（句数、字数、预计时长）。
- **SEO：** `srt to dubbing script`、`clean srt file`、`subtitle to script`、`dubbing script format`。
- **CTA：** "脚本好了，去配音"。
- **成功指标：** 下载率 > 30%。

### ⑤ YouTube Auto-Dub vs Paid Dubbing —— `/youtube-auto-dubbing`（或 `/compare/...`）

**为什么做：** 2026 年最高意图、最及时的问题。用户搜的就是"自带的够不够"，你给一个诚实决策树，比任何广告都有效。

- **形态：** 决策树 + 对比表 + 6 个真实场景（课程、播客、客户交付、多语言频道、音乐重的视频、有版权声明的视频）。
- **必须诚实：** 明确写出 YouTube 免费、默认开启、27 语言、不可编辑、超 120 分钟/纯音乐/版权声明等不适用条件，以及"配自己的视频通常不影响推荐"的官方说法；再写什么情况下需要独立工具（可编辑、跨平台、要文件、要术语表、要母语审校）。
- **CTA：** "需要可编辑的成品文件？" → 试用。
- **SEO：** `youtube auto dubbing vs paid`、`youtube auto dubbing limitations`、`is youtube auto dubbing good`、`youtube multi language audio`。
- **成功指标：** 页面停留 > 2 分钟；到试用的点击率 > 5%。

### ⑥ Course Localization Kit —— `/course-localization-kit`（邮箱门）

**为什么做：** 课程作者是付费意愿最高的人群，而这个人群最缺的是"流程"而不是"工具"。一个 ZIP 换邮箱，是最干净的 B2B 线索来源。

- **内容：** 脚本模板（原文/译文/时间码）、术语表 CSV 模板、QA 清单（12 语言）、发布清单、时长预算表、给客户的简报模板。
- **形式：** 落地页讲清"为什么课程本地化会失败"，邮箱换 ZIP；随后 5 天邮件课（每天一个动作：选语言 → 清脚本 → 建术语表 → 试配 60 秒 → 验收）。
- **SEO：** `course localization checklist`、`translate online course`、`multilingual course`。
- **成功指标：** 邮箱转化率 > 25%；邮件到试用 > 10%。

---

## 7. 免费 vs 付费的边界

原则：**判断、准备、参考、样本 → 永久免费；生成、克隆、批量、交付、协作 → 付费。**
并且把"永久免费"明确写在页面上——在这个品类里，"免费层不留水印、不要注册"本身就是差异化的信任信号。

| 能力 | 免费 | 付费 | 理由 |
|---|---|---|---|
| 成本/时长/语言/ROI 计算 | ✅ 永久 | — | 零成本，商业意图最强 |
| 素材诊断（浏览器端） | ✅ 永久 | — | 零成本，建立信任 |
| 脚本/SRT/术语表处理 | ✅ 永久 | — | 零成本，锁定准备工作 |
| 模板/清单/邮件课 | ✅ 换邮箱 | — | 线索 |
| 对比/决策/数据内容 | ✅ | — | SEO 与外链 |
| 12 语言样本库 | ✅ | — | 证明质量 |
| 30 秒游客试用 | ✅ 一次 | — | 体验，已有 |
| 注册赠额（5 分钟） | ✅ 一次 | — | 转化钩子，已有 |
| 标准配音分钟 | — | ✅ | 成本项 |
| 高保真/克隆 | — | ✅ | 成本项 |
| 批量/多语言一次提交 | — | ✅ | 效率 |
| 术语表"带进"配音、脚本级编辑 | — | ✅（未来） | 产品能力，不是免费工具 |
| 母语审校/交付服务 | — | ✅ | 人力 |
| API/团队/商用授权 | — | ✅ | B2B |

**两条纪律：**
1. 免费工具页永远不承诺"免费配音"，只承诺"免费准备"；试用额度单独说明，避免和 YouTube 比价。
2. 任何"免费生成"都要有 Turnstile + 邮箱 + IP/设备限流 + 每日总预算；不保存可复用的生成音频。

---

## 8. 怎么"发"：分发 playbook

免费工具不会自己传播。每个资产要配 3 件事：一个可截图的结果、一篇能被搜到的页面、一个能发出去的场景。

### 8.1 渠道与内容匹配

| 渠道 | 发什么 | 频率 | 规则 |
|---|---|---|---|
| Google SEO | 工具页 + 对比页 + 数据页 | 每周 1 页 | 独立主词，避免和锁定页抢词 |
| Reddit | 价值回答、工具、失败案例 | 每周 2–3 次 | 先回答再给链接；看版规；r/NewTubers、r/VideoEditing、r/podcasting、r/elearning、r/InstructionalDesign、r/SideProject、r/InternetIsBeautiful |
| YouTube | 教程、before/after、12 语言实验 | 每周 1 条 | 标题带具体数字；描述放工具链接 |
| TikTok / Shorts | 15–30 秒：德语超时、名字被乱翻、音乐消失 | 每周 3 条 | 一个视频只讲一个"啊哈" |
| X / LinkedIn | 数据点、build in public、对比图 | 每周 3–5 条 | 用图，不用长文 |
| Product Hunt | 发布"免费工具包" | 一次 | 不是发布付费产品 |
| 工具目录 | TAAFT、Futurepedia、AlternativeTo、SaaSHub、Uneed、Peerlist | 上线后 2 周内 | 统一文案和截图 |
| Hacker News | Show HN：浏览器端就绪度检测 | 一次 | 强调"文件不离开浏览器" |
| 邮件 | 工具包 → 5 天课 → 试用 | 每周 1 封 | 每封只推一个动作 |
| 合作 | 配音演员/代理/字幕工具/课程平台社区 | 每月 5 个 | 给对方的用户提供免费工具 |

### 8.2 一个工具 → 十条内容

以"脚本时长计算器"为例：
1. 工具页（SEO）
2. "德语翻译后平均长 30%，你的视频装不下"图文
3. 15 秒短视频：同一句话在 6 种语言里的时长
4. Reddit 回答："为什么我的德语配音被加速了"
5. LinkedIn 帖：课程本地化最容易忽略的一步
6. 邮件：把 timing sheet 发给订阅者
7. 博客：如何为配音写脚本
8. 对比图：字幕 vs 配音的时长差异
9. 客户案例：一门课从 40 分钟压到 38 分钟
10. 工具目录条目

### 8.3 冷启动 30 天节奏

- 第 1 周：上线成本计算器 + 脚本时长计算器；埋点；提交 10 个目录。
- 第 2 周：发 YouTube 对比页；Reddit 3 个版各 1 次价值帖；短视频 3 条。
- 第 3 周：上线就绪度检测；Show HN；Product Hunt 预热。
- 第 4 周：上线课程工具包；邮件课；复盘数据，砍掉零使用的资产。

---

## 9. 度量与止损

### 漏斗
曝光 → 工具使用 → 完成 → 邮件/注册 → 首次配音 → 付费

### 指标
- **北极星：** 来自免费资产的"合格注册"（使用后 7 天内注册并完成一次试配）。
- **领先：** 工具会话数、完成率、结果页 CTA 点击率、邮件捕获率、品牌词搜索量。
- **成本：** 每个免费使用的服务器成本（目标 $0）、每个注册的获客成本、免费用户到付费的转化率。
- **SEO：** 新页面的曝光/点击/排名（Search Console），外链数。

### 止损规则
- 上线 60 天，月使用 < 200 且无注册归因 → 下线或合并。
- 任何免费工具的服务器成本 > $0.01/次 → 改成客户端或加限流。
- 完成率 < 30% → 先改交互，不改流量。
- 免费工具带来的注册，付费转化率显著低于自然注册 → 检查人群错配，而不是加预算。

---

## 10. 风险与约束

1. **关键词锁定。** 新页面必须走 `/tools/` 等新路径，主词不能和 [keywords-lock.md](../keywords-lock.md) 里的 26 个页面重叠；上线时把新页面的 URL/主词补进清单，锁定区不动。
2. **AGENTS.md 分区规则。** Title/H1 核心词、canonical 属于锁定区；新工具页一次定好，别反复改。正文、FAQ、内链属于自由区，可以持续优化。
3. **成本滥用。** 免费工具不接生成 API；试用额度限流；不存可复用音频；监控每日调用预算。
4. **版权与隐私。** 声音克隆要本人同意；不鼓励配别人的视频；"文件不离开浏览器"必须是真的；隐私页要能对上实现。
5. **平台政策。** YouTube 对 AI 内容的披露规则、reused content 判定要写清楚，别给用户"保证过审"的暗示。
6. **准确性。** 诊断类工具是启发式，必须标注局限；宁可保守，不要误导。
7. **定位漂移。** 免费工具不能变成"什么都能做"的工具站；每个工具都要能回答"这跟配音有什么关系"。
8. **维护。** 价格表、语言数据、平台政策都有保质期；每季度复核一次，页面上写"更新日期"。

### 10.1 五个不要做

1. **不要做"免费 AI 配音生成器"。** 成本高、和 YouTube 的 $0 正面比价、不给水印用户就白嫖、给水印用户就觉得你不如竞品。免费生成只做有限试用。
2. **不要做通用"视频翻译器"或"字幕翻译器"。** 这是红海，且和主产品主词打架；要做出差异化只能是"为配音做准备"的窄工具。
3. **不要做工具农场。** 10 个互不相关的免费工具不会带来转化，只会稀释主题、拖慢维护。
4. **不要用邮箱换硬广。** 工具包换邮箱后，第一封邮件必须继续给价值（模板/清单），第二封才提产品。
5. **不要承诺"过审""不被判 reused content""不影响 monetization"。** 平台政策不由你决定，写清规则和不确定性，比打包票更能建立信任。

---

## 11. 90 天路线图

| 阶段 | 周 | 交付 | 目标 |
|---|---|---|---|
| 0 打底 | 1 | 埋点、`/tools/` 路由、统一视觉、结果卡组件 | 能测量 |
| 1 快赢 | 2–3 | 成本计算器、脚本时长计算器、YouTube 对比页 | 首批自然流量与分享 |
| 2 钩子 | 4–6 | 就绪度检测、SRT 清洗、目录提交、Show HN | 一个能被传播的工具 |
| 3 线索 | 7–9 | 课程工具包、术语表、邮件课、Product Hunt | 邮箱列表 500+ |
| 4 放大 | 10–12 | 语言数据页、成本基准报告、外联 50 个链接 | 自然流量翻倍；验证付费转化 |

**资源估算（一个人）：** 计算器类 1–2 天/个；SRT/术语表 3–4 天；就绪度检测 5–7 天；内容页 1–2 天；数据报告 3–5 天。前 90 天约 25–35 个工作日，可以并行内容与开发。

---

## 12. 本周就能做的五件事

1. 定 umbrella 文案：**Dubbing Preflight**，一句话说清"免费准备，付费生成"。
2. 建 `/tools/` 路由和结果卡组件（可截图/下载）。
3. 上线成本计算器（静态价格表，标注更新日期）。
4. 上线脚本时长计算器（先用公开语速区间，标注估算）。
5. 写 YouTube 自动配音对比页，诚实写清免费与付费的边界。

---

## 附录：本文引用的市场事实

- YouTube 自动配音 27 语言、8 种 Expressive Speech、2026-02 全量、2025-12 每天 600 万+ 观众：<https://blog.youtube/creator-and-artist-stories/youtube-auto-dubbing-explained/>
- 竞品价格、免费层水印、生成后编辑限制、审校成本：<https://www.realaitest.com/reviews/ai-dubbing-reddit.html>
- 人工配音 $5–200+/分钟、AI vs 人工分层：<https://www.muvi.com/blogs/ai-vs-human-dubbing-guide/>
- ElevenLabs 免费层水印与商业授权：<https://elevenlabs.io/docs/help-center/product/dubbing/on-which-plans-can-i-use-dubbing>
- 产品自身限制与价格：本仓库 [CURRENT_STATUS.md](CURRENT_STATUS.md)、[pricing/page.tsx](../app/pricing/page.tsx)、[current-limits.tsx](../components/current-limits.tsx)

> 注：搜索量、竞品价格和平台政策都会变；本文所有数字在上线前都应复核一次，并在页面上标注数据日期。

---

## 附录 B：30 条可直接发的选题

每条都对应一个免费资产或一个用户问题；括号里是首选渠道。英文标题面向海外用户，可直接用。

1. YouTube now auto-dubs into 27 languages — here's what it still can't do.（博客/YouTube）
2. We priced a 10-minute dub five ways. The cheapest is $0; the most expensive is $300.（成本计算器/Reddit）
3. Your German dub is 30% longer than your video. Here's the math.（时长计算器/短视频）
4. Free tool: check if your video is ready for AI dubbing — without uploading it.（就绪度检测/Show HN）
5. Why AI dubbing sounds flat — and why it's usually not the model's fault.（博客/Reddit）
6. The six things that break a dub, and how to catch them before you pay.（清单/邮件）
7. I dubbed the same 30 seconds into 12 languages. Listen to all of them.（样本库/YouTube）
8. Names, numbers, jokes: the three things machine translation fumbles in dubbing.（博客/LinkedIn）
9. Subtitle or dub? A five-question decision tree.（对比页/Reddit）
10. How to dub a course without rewriting the whole course.（课程工具包）
11. The hidden cost of AI dubbing nobody budgets for: review time.（LinkedIn/博客）
12. What "reused content" actually means for dubbed videos.（博客/Reddit r/NewTubers）
13. Do you have to disclose AI dubbing on YouTube?（短视频/Quora）
14. Voice cloning: how long a sample do you actually need?（克隆检测/YouTube）
15. The five-minute preflight checklist before you dub anything.（工具包/邮件）
16. Why your background music disappears when you dub — and the workaround.（分轨页/短视频）
17. Spanish or Latin American Spanish? Pick one before you dub.（语言页/Reddit）
18. The first 3 languages worth dubbing into, by audience and RPM.（数据页/LinkedIn）
19. What a dubbing brief should contain (template).（模板/代理社区）
20. How to QA a dub in a language you don't speak.（QA 清单/博客）
21. AI dubbing vs human dubbing: when each one actually wins.（对比页/Reddit）
22. The 30-second test that tells you if any dubbing tool is good.（样本/短视频）
23. Your script is 20% too long for the target language. Here's how to trim it.（时长计算器）
24. What happens to on-screen text when you dub?（博客/FAQ）
25. A glossary is the cheapest quality upgrade in localization.（术语表/博客）
26. How to dub a podcast without losing the host's voice.（播客工具包）
27. Four questions to ask before buying any dubbing plan.（对比表/邮件）
28. Why "free" dubbing tools watermark your video.（博客/Reddit）
29. Dubbing for e-learning: what L&D teams get wrong.（LinkedIn/课程社区）
30. I made a free toolkit for course localization — here's what's inside.（Product Hunt/邮件）
