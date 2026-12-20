# 多语言原始输入素材目录

## 范围与事实边界

核验日期：2026-11-05。语言范围取自 `lib/catalog.ts` 的 12 个语言条目；后端将它们同时标为源语言和目标语言。目录用于功能测试素材准备与页面展示选题。媒体只下载或从源压缩包中原样解包；未调用真实转换、识别、翻译、合成、配音或克隆服务，未剪辑、抽音轨、转码、降采样、压缩或部署。`ffprobe` 仅用于读取容器和时长。

[manifest.json](manifest.json) 是素材状态、源链接、时长、体积、转写、许可与 SHA-256 的权威记录；[candidates.csv](candidates.csv) 和本文表格是其可读视图。署名见 [ATTRIBUTION.md](ATTRIBUTION.md)。`originals/` 保存在项目本机，不进 Git，也不随 Vercel 部署上传。

## 原始文件地址

[原始素材链接表](original-links.md) 按语言列出视频原片直链，以及音频原始压缩包直链和包内 WAV 路径。素材获取工作以提供地址和选材依据为范围；下载由使用者自行完成，不继续向项目下载媒体文件。

## 选择与网页预算

- 目标用户场景：单人课程讲解、软件操作说明、创作者独白、科普和旅行旁白；排除用无声风景片充当语言样例，也不把字幕语言当作口语语言。FLEURS 是真人朗读基准，可用于回归和课程式语音输入，不能冒充真实客户课程。
- 首页优先选有完整意思、单人清楚说话、画面有可看内容的短段。功能素材保留原片，网页不要把全部原片随首页自动加载。建议视频卡片仅载静态封面和元信息，点击后播放、`preload="none"`，同一时间播放一条。
- 预算建议：将来经批准制作网页视频时，选 20–30 秒、480p 或 720p 的清楚画面，目标约 1.7–4 MB。估算采用总码率约 0.66–1.06 Mb/s；实际需在制作后量测。这是页面资源预算，不是已完成的文件体积。本目录没有制作这些版本。
- 音频主素材约 10–21 秒，原始 WAV 约 0.68–1.37 MB，可按需加载；将来如选 MP3 64–96 kb/s，体积可按 秒数×码率÷8 估算。此处仍保留原始 WAV。
- 授权按每个文件自己的条款核对，不能把整个来源网站视为统一许可。CC BY 需署名和许可链接；CC BY-SA 的改编版本还需遵守相同方式共享。人物、商标及声音克隆授权分别核对，素材许可不被记录为克隆同意。

## 语言覆盖与下载状态

体积单位为十进制 MB（1 MB = 1,000,000 字节）。音频主候选每种语言一条，另保留 3 条短语音边界素材。视频每种语言一条候选；其中 4 条原片已下载，另 8 条处于待下载状态：7 条请求遭遇 Wikimedia HTTP 429 限流，日语教程是在筛除字幕版候选后更换的条目，因下载批次已暂停，该具体 URL 尚未发起下载。日语视频的具体口语讲解仍待复听确认，因此不宣称已完成全部语言的视频验收。

| 语言                     | 代码 | 音频主素材                  | 视频候选                      |
| ------------------------ | ---- | --------------------------- | ----------------------------- |
| 英语 / English           | `en` | 已下载，en_us，13.92s       | 已下载                        |
| 西班牙语 / Spanish       | `es` | 已下载，es_419，21.36s      | 已下载                        |
| 法语 / French            | `fr` | 已下载，fr_fr，11.64s       | 已下载                        |
| 德语 / German            | `de` | 已下载，de_de，17.94s       | 候选待下载（429）             |
| 葡萄牙语 / Portuguese    | `pt` | 已下载，pt_br，12.72s       | 已下载                        |
| 意大利语 / Italian       | `it` | 已下载，it_it，11.52s       | 候选待下载（429）             |
| 日语 / Japanese          | `ja` | 已下载，ja_jp，18.30s       | 批次暂停，待下载；口语待复核 |
| 韩语 / Korean            | `ko` | 已下载，ko_kr，13.32s       | 候选待下载（429）             |
| 中文（普通话） / Chinese | `zh` | 已下载，cmn_hans_cn，18.44s | 候选待下载（429）             |
| 印地语 / Hindi           | `hi` | 已下载，hi_in，19.74s       | 候选待下载（429）             |
| 阿拉伯语 / Arabic        | `ar` | 已下载，ar_eg，10.70s       | 候选待下载（429）             |
| 荷兰语 / Dutch           | `nl` | 已下载，nl_nl，10.56s       | 候选待下载（429）             |

## 音频主候选

音频为 FLEURS 原始 WAV，默认采样率、位深及具体编码以 manifest 的 streams 为准；没有本地重编码。原文及英文对照来自 FLEURS 源 TSV 的句子 ID，不是本地识别或翻译结果。

| 语言           | 选题／为什么选                                            | 原片时长 | 原样网页体积 | 来源                                                                                                    | 本机原文件                                          |
| -------------- | --------------------------------------------------------- | -------- | ------------ | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| 英语           | 摄影课程：35mm 底片规格；短单人朗读，有转写便于对照       | 13.92s   | 0.89 MB      | [FLEURS en_us](https://huggingface.co/datasets/google/fleurs/blob/main/data/en_us/test.tsv)             | [WAV](originals/en/fleurs-1045619486290403122.wav)  |
| 西班牙语       | 教学说明：博客与批判性学习；短单人朗读，有转写便于对照    | 21.36s   | 1.37 MB      | [FLEURS es_419](https://huggingface.co/datasets/google/fleurs/blob/main/data/es_419/test.tsv)           | [WAV](originals/es/fleurs-10050510856477907332.wav) |
| 法语           | 科普讲解：交通流与驾驶行为；短单人朗读，有转写便于对照    | 11.64s   | 0.75 MB      | [FLEURS fr_fr](https://huggingface.co/datasets/google/fleurs/blob/main/data/fr_fr/test.tsv)             | [WAV](originals/fr/fleurs-10334413597118469552.wav) |
| 德语           | 旅行讲解：香港海岸观景建议；短单人朗读，有转写便于对照    | 17.94s   | 1.15 MB      | [FLEURS de_de](https://huggingface.co/datasets/google/fleurs/blob/main/data/de_de/test.tsv)             | [WAV](originals/de/fleurs-10004059102127011984.wav) |
| 葡萄牙语       | 软件学习：支架式学习与新程序；短单人朗读，有转写便于对照  | 12.72s   | 0.81 MB      | [FLEURS pt_br](https://huggingface.co/datasets/google/fleurs/blob/main/data/pt_br/test.tsv)             | [WAV](originals/pt/fleurs-10116774789336634117.wav) |
| 意大利语       | 在线课程：博客与课外学习；短单人朗读，有转写便于对照      | 11.52s   | 0.74 MB      | [FLEURS it_it](https://huggingface.co/datasets/google/fleurs/blob/main/data/it_it/test.tsv)             | [WAV](originals/it/fleurs-10000151032537989529.wav) |
| 日语           | 自然科普：植物与日常生活；短单人朗读，有转写便于对照      | 18.30s   | 1.17 MB      | [FLEURS ja_jp](https://huggingface.co/datasets/google/fleurs/blob/main/data/ja_jp/test.tsv)             | [WAV](originals/ja/fleurs-10413033184319592580.wav) |
| 韩语           | 旅行讲解：非洲野生动物 safari；短单人朗读，有转写便于对照 | 13.32s   | 0.85 MB      | [FLEURS ko_kr](https://huggingface.co/datasets/google/fleurs/blob/main/data/ko_kr/test.tsv)             | [WAV](originals/ko/fleurs-1045279638662756242.wav)  |
| 中文（普通话） | 天文课程：地心模型的历史观点；短单人朗读，有转写便于对照  | 18.44s   | 1.18 MB      | [FLEURS cmn_hans_cn](https://huggingface.co/datasets/google/fleurs/blob/main/data/cmn_hans_cn/test.tsv) | [WAV](originals/zh/fleurs-1017060882143751441.wav)  |
| 印地语         | 天文课程：地心模型的历史观点；短单人朗读，有转写便于对照  | 19.74s   | 1.26 MB      | [FLEURS hi_in](https://huggingface.co/datasets/google/fleurs/blob/main/data/hi_in/test.tsv)             | [WAV](originals/hi/fleurs-10847487616323903195.wav) |
| 阿拉伯语       | 自然科普：植物与日常生活；短单人朗读，有转写便于对照      | 10.70s   | 0.68 MB      | [FLEURS ar_eg](https://huggingface.co/datasets/google/fleurs/blob/main/data/ar_eg/test.tsv)             | [WAV](originals/ar/fleurs-1021284281927612037.wav)  |
| 荷兰语         | 科技课程：卫星望远镜与大气；短单人朗读，有转写便于对照    | 10.56s   | 0.68 MB      | [FLEURS nl_nl](https://huggingface.co/datasets/google/fleurs/blob/main/data/nl_nl/test.tsv)             | [WAV](originals/nl/fleurs-10811754204846869974.wav) |

## 视频候选

下载成功的时长、体积已由本机文件核验；未下载条目使用源站 videoinfo 数据，不能视为文件验收。以下均保留 WebM 原片。网站上传框只允许 MP4/MOV，故它们尚不属于可直接提交的正向视频测试素材。网页直接播放及 Safari 兼容性也需要后续验证。

| 语言           | 原始视频／为什么选                                                                                                                                                                                                                                                                                                                                                                                                                              | 原片时长 | 原样网页体积 | 许可         | 下载状态    |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------ | ------------ | ----------- |
| 英语           | [WIKITONGUES- Mckensie speaking English.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Mckensie_speaking_English.webm)：单人镜头讲述，接近创作者自述，适合检查口语停顿及音画关系。                                                                                                                                                                                                                                                  | 72.73s   | 17.18 MB     | CC BY-SA 4.0 | 已下载      |
| 西班牙语       | [WIKITONGUES- Andrea speaking Spanish.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Andrea_speaking_Spanish.webm)：单人西语介绍，接近创作者简介；需复核主题和口音，不按拍摄城市推断地区。                                                                                                                                                                                                                                          | 51.54s   | 13.56 MB     | CC BY-SA 4.0 | 已下载      |
| 法语           | [WIKITONGUES- Clara speaking French.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Clara_speaking_French.webm)：短法语自我介绍，原片仅约 1.20 MB，优先作为网页候选。                                                                                                                                                                                                                                                                | 35.48s   | 1.20 MB      | CC BY 3.0    | 已下载      |
| 德语           | [WIKITONGUES- Gereon speaking German.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Gereon_speaking_German.webm)：单人德语讲述，适合较长句、语速与停顿测试。                                                                                                                                                                                                                                                                        | 129.64s  | 21.84 MB     | CC BY-SA 4.0 | 429，待下载 |
| 葡萄牙语       | [WIKITONGUES- Sara speaking Portuguese.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Sara_speaking_Portuguese.webm)：欧洲葡语讲述，与巴葡音频形成地区差异；不能当作巴葡口音样例。                                                                                                                                                                                                                                                  | 84.68s   | 10.64 MB     | CC BY-SA 4.0 | 已下载      |
| 意大利语       | [Cosa fa la Wikimedia Foundation - A WIKI MINUTE-16 9.webm](https://commons.wikimedia.org/wiki/File:Cosa_fa_la_Wikimedia_Foundation_-_A_WIKI_MINUTE-16_9.webm)：意大利语动画式机构说明，接近产品解释型视频；保留商标及授权说明。                                                                                                                                                                                                                | 56.95s   | 24.51 MB     | CC BY-SA 3.0 | 429，待下载 |
| 日语           | [How to use Inkscape.webm](https://commons.wikimedia.org/wiki/File:How_to_use_Inkscape.webm)：日语分类的软件操作教程，接近真实录屏用例；长片、具体口语需复听，不选首屏整片。                                                                                                                                                                                                                                                                    | 321.30s  | 25.83 MB     | CC0          | 暂停，待下载 |
| 韩语           | [WIKITONGUES- Hanbid speaking Korean.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Hanbid_speaking_Korean.webm)：韩国拍摄的单人韩语讲述，适合自然语音与称谓复核。                                                                                                                                                                                                                                                                  | 155.78s  | 27.00 MB     | CC BY-SA 4.0 | 429，待下载 |
| 中文（普通话） | [20200303 - SFGovTV - SFDPH WASH HANDS MANDARIN.webm](https://commons.wikimedia.org/wiki/File:20200303_-_SFGovTV_-_SFDPH_WASH_HANDS_MANDARIN.webm)：普通话洗手操作说明，动作与旁白应对应，接近培训视频。                                                                                                                                                                                                                                        | 75.47s   | 7.15 MB      | CC BY 3.0    | 429，待下载 |
| 印地语         | [WIKITONGUES- Krishna speaking Hindi.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Krishna_speaking_Hindi.webm)：单人印地语讲述，适合印度语音、专名与句子节奏测试。                                                                                                                                                                                                                                                                | 101.10s  | 24.58 MB     | CC BY-SA 4.0 | 429，待下载 |
| 阿拉伯语       | [ما هو دور ويكيبيديا في عصر الذكاء الاصطناعي – A WIKI MINUTE 16-9.webm](https://commons.wikimedia.org/wiki/File:%D9%85%D8%A7_%D9%87%D9%88_%D8%AF%D9%88%D8%B1_%D9%88%D9%8A%D9%83%D9%8A%D8%A8%D9%8A%D8%AF%D9%8A%D8%A7_%D9%81%D9%8A_%D8%B9%D8%B5%D8%B1_%D8%A7%D9%84%D8%B0%D9%83%D8%A7%D8%A1_%D8%A7%D9%84%D8%A7%D8%B5%D8%B7%D9%86%D8%A7%D8%B9%D9%8A_%E2%80%93_A_WIKI_MINUTE_16-9.webm)：阿语知识解释型短动画，接近科普视频；标准语/方言需人工复核。 | 61.67s   | 19.68 MB     | CC BY-SA 4.0 | 429，待下载 |
| 荷兰语         | [WIKITONGUES- Eva speaking Dutch.webm](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Eva_speaking_Dutch.webm)：荷兰语个人旅行与文化讲述，适合自然独白，已有来源文字参考。                                                                                                                                                                                                                                                                | 91.91s   | 12.98 MB     | CC BY 3.0    | 429，待下载 |

## 网页首选与暂缓项

1. **法语 Clara 独白**：35.5 秒、约 1.20 MB，保留自然人物与完整简介，原片体积适合点击加载。源页描述含外部推广文字，发布前复看画面是否带推广信息及品牌。
2. **普通话洗手步骤说明**：75.5 秒、约 7.15 MB，动作与旁白可形成对照，接近培训素材；原文件待下载，后续再选完整步骤短段。
3. **意大利语动画解释**：56.9 秒、约 24.51 MB，讲解型画面比静态人像丰富；整片偏大，保留 Wikimedia 商标及来源标识，不暗示其为客户或代言。
4. **葡语对照**：视频为欧洲葡语，音频为 pt_br，适合将来展示地区差异；不把欧洲葡语视频标成巴西口音。
5. **日语教程**：321.3 秒、约 25.83 MB，有明确软件操作语境；原片超出服务默认 300 秒上限，且口语是否清楚待复听。仅保留候选，不推荐把整片放首屏。

## 边界素材

| 文件                                                                                           | 时长   | 体积    | 用途                                                                         |
| ---------------------------------------------------------------------------------------------- | ------ | ------- | ---------------------------------------------------------------------------- |
| [audio-en-short](https://huggingface.co/datasets/google/fleurs/blob/main/data/en_us/test.tsv)  | 8.64s  | 0.55 MB | short-reference boundary; do not label as a voice-cloning success case       |
| [audio-es-short](https://huggingface.co/datasets/google/fleurs/blob/main/data/es_419/test.tsv) | 8.58s  | 0.55 MB | short-reference boundary; do not label as a voice-cloning success case       |
| [audio-hi-short](https://huggingface.co/datasets/google/fleurs/blob/main/data/hi_in/test.tsv)  | 8.88s  | 0.57 MB | short-reference boundary; do not label as a voice-cloning success case       |
| [video-en-multispeaker-boundary](https://durian.blender.org/sharing/)                          | 52.21s | 4.37 MB | boundary-test-only; movie dialogue/music, not a single-narrator success demo |

Sintel 是已有 MP4/H.264/AAC 的容器候选，但包含电影对白、音乐和角色切换，不能充当单人配音成功案例。未运行其配音或拒绝路径。

## 素材取得与后续缺口

- 音频：从 Google FLEURS 的公开 `audio/test.tar.gz` 读取前部文件，按源 TSV 对照句子 ID，选出短教育/旅行说明；只解包选中的原始 WAV，不下载完整语言数据集。manifest 保留压缩包 URL、包内路径、源转写、地区配置与文件散列。
- 视频：保存 Commons 原始上传 URL、文件页、作者、每文件许可和元数据快照；仅下载 original URL，不下载站方 QuickTime 转码，也不在本机转换格式。收到 HTTP 429 的条目保留候选和待下载状态。
- 仍需补充：各语言可直接进入上传流程的原生 MP4/MOV 单人素材、真实 SaaS 商业走查、所有候选的完整试听/观看、母语语域和方言复核、适合页面发布的人物/品牌使用范围，以及未来克隆演示的明确声音授权。
- 不因目录存在就自动上传文件到服务或触发付费任务。文件字节与 SHA-256、ffprobe 容器信息仅证明取得了输入，不证明转换成功、音色相似或输出质量合格。

许可依据：[FLEURS 数据说明](https://huggingface.co/datasets/google/fleurs)、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)、各素材文件页。

## 本机文件校验

所有已下载条目均记录 SHA-256、字节数和 ffprobe 信息；核验对象仅为下载完整性及元数据（2026-11-05）。原片未进入 `public/`。
