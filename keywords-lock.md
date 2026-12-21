# DubbingNow 关键词布局锁定清单

## 适用范围与授权规则

本文件是网站关键词布局的权威基线。未经用户明确要求，不得改变页面与关键词的对应关系、URL、Title 核心词片段、H1 核心词或 canonical；不得自行拆分、合并、迁移页面或把既有主词转交其他页面承接。页面新增、改版、重构和 SEO 优化均受此规则约束。

等待下一轮数据、准备 301 重定向或发现优化机会，都不能替代用户的明确修改要求。用户要求调整时，只修改其指定范围，并同步维护本文件；涉及 URL 迁移时配置相应 301，涉及多个锁定项时逐项处理。

Title 措辞、H1 补充句和 meta description 的调整遵守 [AGENTS.md](AGENTS.md) 的谨慎区规则，必须保留本文件中的关键词布局；正式发布后至少等待 2 周再调整。正文、FAQ、内链、图片 alt、示例音频／视频、表格以及字号、间距、布局、交互可以在已授权的维护范围内完善，保持锁定项不变。

## 基线来源与核验范围

- 源码核验日期：2026-10-31；覆盖工作目录中由 `app/sitemap.ts` 枚举的全部 26 个公开页面及 6 个不索引的业务页面。
- `/auto-dubbing` Title 及全站涉及 `single-speaker` 的 meta description 已按用户明确授权于 2026-12-20 同步更新（保留全部页面主词、URL、H1 与 canonical 不变）。
- 2026-12-21 核对定价页源码，Title 和 meta description 补充一次性付费选项，主词、H1 和 canonical 保持不变。
- `/video-translation` 和 `/split-stems` 的 Title、H1、canonical 和 meta description 按 2026-12-05 的本地页面 HTML 记录。
- `/translate-video`、`/ai-voiceover` 和 `/remove-music-from-video` 的 Title、H1、canonical 和 meta description 按 2026-12-06 的本地页面 HTML 记录。
- `/audio-separation` 通过 301 重定向到 `/split-stems`，`/video-translation` 于 2026-12-20 按用户明确授权通过 301 重定向合并到 `/translate-video`，`/ai-voiceover` 于 2026-12-20 按用户明确授权下线移除；站点地图仅列出当前活跃页面的 canonical 地址。
- 关键词承接关系依据现有 URL、Title、H1 和正文主题归纳；辅助表达／意图用于解释既有分工，不代表要求向页面补写该短语。
- Title、H1 和 canonical 逐页记录有效值。首页 Title 继承 `app/layout.tsx`；H1 中的样式标签和换行合并为可见文本，保留大小写和标点。
- canonical 以生产域名 `https://dubbingnow.com` 为基准；源码通过 `lib/catalog.ts` 的 `siteUrl` 和根布局的 `metadataBase` 解析相对路径。更换该域名同样属于锁定项变更。
- 该基线核验的是源码配置。页面上线日期、搜索引擎收录、排名、搜索量和谨慎区上次正式发布日期均未在此核验；核对发布间隔时应查对应部署记录。

## 首页、工具页与配套页面的关键词承接

| URL                                   | 页面主词                          | 辅助表达／意图                |
| ------------------------------------- | --------------------------------- | ----------------------------- |
| `/`                                   | AI Dubbing Online                 | Dub Videos in Any Language    |
| `/auto-dubbing`                       | Auto Dubbing                      | Videos and Audio              |
| `/ai-video-dubbing`                   | AI Video Dubbing                  | Dub Videos with AI            |
| `/voice-dubbing`                      | Voice Dubbing                     | Dub Voices in Any Language    |
| `/audio-dubbing`                      | Audio Dubbing                     | Dub Audio Files Online        |
| `/translate-video`                    | Translate Video                   | Finished MP4 and separate WAV |
| `/remove-music-from-video`           | Remove Music From Video           | Keep the Voice                 |
| `/split-stems`                        | Split Stems                       | Separate Dialogue, Music & Effects |
| `/languages`                          | Dubbing Languages                 | Video Translation             |
| `/pricing`                            | AI Dubbing Pricing                | Pay Once or Subscribe         |
| `/how-to-dub-a-video`                 | How to Dub a Video                | into Another Language         |
| `/blog`                               | Dubbing Guides                    | DubbingNow Journal            |
| `/blog/preparing-a-video-for-dubbing` | Prepare Your Video for AI Dubbing | preparing a video for dubbing |
| `/about`                              | About DubbingNow                  | 品牌与产品说明                |
| `/contact`                            | Contact                           | DubbingNow 联系方式           |
| `/privacy`                            | Privacy Notice                    | 隐私说明                      |
| `/terms`                              | Service Terms                     | 服务条款                      |

首页承接通用在线 AI 配音意图。工具落地页分别承接自动配音、AI 视频配音、声音配音、音频配音、一步完成的视频翻译、移除视频配乐、以及对白音乐音效分轨。语言目录负责导航，定价页负责价格意图，教程和博客负责操作与内容准备，品牌、联系和法律页面保留各自用途。正文可以自然提及相关主词，但不得把页面改成另一个页面的主词落地页。

`/split-stems` 的主词为 `split stems`。`audio separator` 用于 H2，达到 30 个引用域后按发布记录与域名数据复核 Title。

`/translate-video` 承接视频翻译成品交付及目标语言的检索意图；`/video-translation` 通过 301 重定向合并至 `/translate-video`。

`/remove-music-from-video` 正式上线后的搜索验收目标为 4 周内获得曝光，主词 `remove music from video` 在 8 周内进入前 50、3 个月内进入前 30。曝光和排名以 Google Search Console 的页面及查询数据核验。

## 语言页的关键词承接

| URL                                             | 页面主词              | 辅助表达／意图                 |
| ----------------------------------------------- | --------------------- | ------------------------------ |
| `/languages/english/dub-video-to-english`       | Dub Video to English  | Translate video to English     |
| `/languages/spanish/dub-video-to-spanish`       | Spanish Dubbing       | Dub Video to Spanish Online    |
| `/languages/french/dub-video-to-french`         | Dub Video to French   | Translate video to French      |
| `/languages/german/dub-video-to-german`         | Dub Video to German   | Translate video to German      |
| `/languages/portuguese/dub-video-to-portuguese` | Portuguese Dubbing    | Dub Video to Portuguese Online |
| `/languages/italian/dub-video-to-italian`       | Dub Video to Italian  | Translate video to Italian     |
| `/languages/japanese/dub-video-to-japanese`     | Dub Video to Japanese | Translate video to Japanese    |
| `/languages/korean/dub-video-to-korean`         | Dub Video to Korean   | Translate video to Korean      |
| `/languages/chinese/dub-video-to-chinese`       | Dub Video to Chinese  | Translate video to Chinese     |
| `/languages/hindi/dub-video-to-hindi`           | Hindi Dubbing         | Dub Video to Hindi Online      |
| `/languages/arabic/dub-video-to-arabic`         | Dub Video to Arabic   | Translate video to Arabic      |
| `/languages/dutch/dub-video-to-dutch`           | Dub Video to Dutch    | Translate video to Dutch       |

西班牙语、葡萄牙语、印地语使用 `{Language} Dubbing` 的 H1 和专属 Title；其他 9 个语言页使用 `Dub video to {Language}.` 的 H1 和通用 Title 模板。保留这些差异，不因模板统一或样式整理而重写关键词布局。

## Title、H1 与 canonical 基线

### 首页、工具页与配套页面

| URL                                   | Title 原文                                                  | H1 可见文本                                      | canonical                                                   |
| ------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| `/`                                   | DubbingNow - AI Dubbing Online, Dub Videos in Any Language  | AI Dubbing Online.                               | `https://dubbingnow.com/`                                   |
| `/auto-dubbing`                       | Auto Dubbing for Videos and Audio \| DubbingNow             | Auto Dubbing                                     | `https://dubbingnow.com/auto-dubbing`                       |
| `/ai-video-dubbing`                   | AI Video Dubbing - Dub Videos with AI \| DubbingNow         | AI Video Dubbing                                 | `https://dubbingnow.com/ai-video-dubbing`                   |
| `/voice-dubbing`                      | Voice Dubbing - Dub Voices in Any Language \| DubbingNow    | Voice Dubbing                                    | `https://dubbingnow.com/voice-dubbing`                      |
| `/audio-dubbing`                      | Audio Dubbing - Dub Audio Files Online \| DubbingNow        | Audio Dubbing                                    | `https://dubbingnow.com/audio-dubbing`                      |
| `/translate-video`                    | Translate Video Online — Video Translation in Any Language | Translate Video                                  | `https://dubbingnow.com/translate-video`                    |
| `/remove-music-from-video`           | Remove Music From Video — Keep the Voice                    | Remove Music From Video                          | `https://dubbingnow.com/remove-music-from-video`           |
| `/split-stems`                       | Split Stems: Separate Any Audio Into Individual Tracks     | Split Stems                                      | `https://dubbingnow.com/split-stems`                        |
| `/languages`                          | Dubbing Languages - Explore Video Translation \| DubbingNow | A world of languages.                            | `https://dubbingnow.com/languages`                          |
| `/pricing`                            | AI Dubbing Pricing – Pay Once or Subscribe \| DubbingNow               | AI dubbing pricing and credit plans             | `https://dubbingnow.com/pricing`                            |
| `/how-to-dub-a-video`                 | How to Dub a Video into Another Language \| DubbingNow      | How to dub a video.                              | `https://dubbingnow.com/how-to-dub-a-video`                 |
| `/blog`                               | The DubbingNow Journal - Dubbing Guides                     | The journal.                                     | `https://dubbingnow.com/blog`                               |
| `/blog/preparing-a-video-for-dubbing` | Prepare Your Video for AI Dubbing \| DubbingNow             | Before you dub: give your words room to breathe. | `https://dubbingnow.com/blog/preparing-a-video-for-dubbing` |
| `/about`                              | About DubbingNow                                            | A world of voices. One simple workflow.          | `https://dubbingnow.com/about`                              |
| `/contact`                            | Contact \| DubbingNow                                       | Get in touch.                                    | `https://dubbingnow.com/contact`                            |
| `/privacy`                            | Privacy Notice \| DubbingNow                                | Privacy notice.                                  | `https://dubbingnow.com/privacy`                            |
| `/terms`                              | Service Terms \| DubbingNow                                 | Service terms.                                   | `https://dubbingnow.com/terms`                              |

### 语言落地页

| URL                                             | Title 原文                                                        | H1 可见文本            | canonical                                                             |
| ----------------------------------------------- | ----------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------- |
| `/languages/english/dub-video-to-english`       | Dub Video to English Online \| DubbingNow                         | Dub video to English.  | `https://dubbingnow.com/languages/english/dub-video-to-english`       |
| `/languages/spanish/dub-video-to-spanish`       | Spanish Dubbing — Dub Video to Spanish Online \| DubbingNow       | Spanish Dubbing.       | `https://dubbingnow.com/languages/spanish/dub-video-to-spanish`       |
| `/languages/french/dub-video-to-french`         | Dub Video to French Online \| DubbingNow                          | Dub video to French.   | `https://dubbingnow.com/languages/french/dub-video-to-french`         |
| `/languages/german/dub-video-to-german`         | Dub Video to German Online \| DubbingNow                          | Dub video to German.   | `https://dubbingnow.com/languages/german/dub-video-to-german`         |
| `/languages/portuguese/dub-video-to-portuguese` | Portuguese Dubbing — Dub Video to Portuguese Online \| DubbingNow | Portuguese Dubbing.    | `https://dubbingnow.com/languages/portuguese/dub-video-to-portuguese` |
| `/languages/italian/dub-video-to-italian`       | Dub Video to Italian Online \| DubbingNow                         | Dub video to Italian.  | `https://dubbingnow.com/languages/italian/dub-video-to-italian`       |
| `/languages/japanese/dub-video-to-japanese`     | Dub Video to Japanese Online \| DubbingNow                        | Dub video to Japanese. | `https://dubbingnow.com/languages/japanese/dub-video-to-japanese`     |
| `/languages/korean/dub-video-to-korean`         | Dub Video to Korean Online \| DubbingNow                          | Dub video to Korean.   | `https://dubbingnow.com/languages/korean/dub-video-to-korean`         |
| `/languages/chinese/dub-video-to-chinese`       | Dub Video to Chinese Online \| DubbingNow                         | Dub video to Chinese.  | `https://dubbingnow.com/languages/chinese/dub-video-to-chinese`       |
| `/languages/hindi/dub-video-to-hindi`           | Hindi Dubbing — Dub Video to Hindi Online \| DubbingNow           | Hindi Dubbing.         | `https://dubbingnow.com/languages/hindi/dub-video-to-hindi`           |
| `/languages/arabic/dub-video-to-arabic`         | Dub Video to Arabic Online \| DubbingNow                          | Dub video to Arabic.   | `https://dubbingnow.com/languages/arabic/dub-video-to-arabic`         |
| `/languages/dutch/dub-video-to-dutch`           | Dub Video to Dutch Online \| DubbingNow                           | Dub video to Dutch.    | `https://dubbingnow.com/languages/dutch/dub-video-to-dutch`           |

完整 Title 和 H1 用于核对原文。核心词按上述页面主词及 Title／H1 中已有的关键词表达保留；没有显式 SEO 主词的品牌式 H1 也按原文保留，不自行补词或改写。

## Meta description 基线

meta description 属于谨慎区。核验日期见「基线来源与核验范围」，用于识别后续修改及核对发布间隔。

| URL                                             | meta description 原文                                                                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                             | AI dubbing for videos and audio with up to four speakers. Translate into 12 languages, choose a cloned or preset voice, and preview your dub online.          |
| `/auto-dubbing`                                 | Auto dubbing for videos and audio with up to four speakers — translate and dub your narration in one workflow.                                                |
| `/ai-video-dubbing`                             | AI video dubbing for videos with up to four speakers. Translate the narration and bring your video to a new audience.                                         |
| `/voice-dubbing`                                | Voice dubbing for videos and audio with up to four speakers, using preset voices or clones of your speakers.                                                  |
| `/audio-dubbing`                                | Audio dubbing for podcasts, lessons, interviews, and voice recordings with up to four speakers.                                                               |
| `/translate-video`                              | Get a translated MP4 with the original picture and a new audio track, plus a separate WAV download. Preview the result in your browser.                       |
| `/remove-music-from-video`                     | Remove background music from your video, keep the spoken dialogue, and download a finished MP4 or a separate WAV audio track.                                |
| `/split-stems`                                 | Separate dialogue, music and sound effects from an audio or video file. Preview each track and download it as a separate WAV file.                            |
| `/languages`                                    | Explore target languages for AI video and audio dubbing, from Spanish and French to Japanese and Chinese.                                                     |
| `/pricing`                                      | Dub one video without a subscription. Get 5 free minutes at signup or pay $9.90 once for 10 minutes of standard dubbing. Upload up to 5 minutes per file.                                                        |
| `/how-to-dub-a-video`                           | Learn how to prepare a video, choose a target language, review translated speech, and download an AI dub.                                                     |
| `/blog`                                         | Practical guides for translating your recordings and reaching audiences in another language.                                                                  |
| `/blog/preparing-a-video-for-dubbing`           | Prepare your video for AI dubbing, with practical checks for narration, multi-speaker clarity, names, translation, and timing.                                |
| `/about`                                        | Translate videos and audio with up to four speakers using DubbingNow. Learn about voice cloning, preset voices, and supported recording types.                |
| `/contact`                                      | Contact DubbingNow for help with recordings, credits or data removal.                                                                                         |
| `/privacy`                                      | How DubbingNow handles recordings, processing providers and account data.                                                                                     |
| `/terms`                                        | Recording permissions, service limits and credit handling for DubbingNow.                                                                                     |
| `/languages/english/dub-video-to-english`       | Translate video or audio into English with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.        |
| `/languages/spanish/dub-video-to-spanish`       | Spanish dubbing for videos and audio with up to four speakers. Translate video to Spanish, choose a cloned or preset voice, and review the translated audio online. |
| `/languages/french/dub-video-to-french`         | Translate video or audio into French with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.         |
| `/languages/german/dub-video-to-german`         | Translate video or audio into German with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.         |
| `/languages/portuguese/dub-video-to-portuguese` | Portuguese dubbing for video and audio with up to four speakers. Translate narration to Portuguese, review pronunciation and timing, and download the new voice track. |
| `/languages/italian/dub-video-to-italian`       | Translate video or audio into Italian with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.        |
| `/languages/japanese/dub-video-to-japanese`     | Translate video or audio into Japanese with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.       |
| `/languages/korean/dub-video-to-korean`         | Translate video or audio into Korean with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.         |
| `/languages/chinese/dub-video-to-chinese`       | Translate video or audio into Chinese with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.        |
| `/languages/hindi/dub-video-to-hindi`           | Hindi dubbing for videos and audio with up to four speakers. Translate video to Hindi, try a cloned or preset voice, and check names, English terms, and audio timing. |
| `/languages/arabic/dub-video-to-arabic`         | Translate video or audio into Arabic with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.         |
| `/languages/dutch/dub-video-to-dutch`           | Translate video or audio into Dutch with AI dubbing for up to four speakers. Choose a preset or cloned voice and review the translated audio online.          |

## 不承接搜索关键词的业务页面

以下页面均显式设置 `robots: { index: false, follow: false }`，不在 sitemap 中，也没有声明 canonical。保留其业务用途和不索引状态，不把它们扩展为关键词落地页。

| URL               | 用途       | Title 原文                                 | H1 可见文本                 |
| ----------------- | ---------- | ------------------------------------------ | --------------------------- |
| `/login`          | 登录       | Sign In \| DubbingNow                      | Continue your story.        |
| `/register`       | 注册       | Create an Account \| DubbingNow            | Your story, more languages. |
| `/account`        | 账户与积分 | My Account & Credits \| DubbingNow         | More room for your stories. |
| `/admin`          | 管理后台   | User & Credit Administration \| DubbingNow | Users & credits.            |
| `/auth/callback`  | 登录回调   | Completing Sign-in \| DubbingNow           | Welcome to DubbingNow.      |
| `/billing/return` | 账单返回   | Your Credits \| DubbingNow                 | Your dubbing credits.       |

源码入口：`app/layout.tsx`、`app/page.tsx`、`lib/catalog.ts`、`lib/language-content.ts`、`app/[tool]/page.tsx`、`app/languages/[lang]/[page]/page.tsx`、各静态页面的 `page.tsx`、`app/sitemap.ts` 与 `app/robots.ts`。
