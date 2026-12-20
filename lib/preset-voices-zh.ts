import type { GeminiPresetVoice } from "./preset-voices";

const gemini: Record<GeminiPresetVoice, string> = {
  Kore: "语气坚定直接，音高中等，适合新闻播报和正式通知。",
  Puck: "活泼开朗，声音饱满亲切，适合播客、对话和广告。",
  Charon: "音调偏低，表达沉稳清晰，适合技术讲解和纪录片旁白。",
  Fenrir: "声音偏低，语气热情有冲劲，适合体育短片和开场。",
  Aoede: "语气轻松自然，音高中等，适合旅行和生活类视频。",
  Leda: "音调较高，声音年轻有活力，适合游戏和娱乐资讯。",
  Orus: "声音偏低，语气严肃直白，适合工作汇报和安全说明。",
  Zephyr: "音色明亮，音调偏高，适合产品发布和作品展示。",
  Callirrhoe: "语气随和，音高中等，适合操作演示和日常视频。",
  Autonoe: "明快热情，音高中等，适合促销和产品更新介绍。",
  Enceladus: "声音偏低，带有气声，适合轻声旁白和个人故事。",
  Iapetus: "声音偏低，咬字清楚，适合帮助视频和新手引导。",
  Umbriel: "声音偏低，表达从容随意，适合评测和轻松讲解。",
  Algieba: "低沉顺滑，表达从容，适合企业视频和产品讲解。",
  Despina: "声线柔和顺滑，音高中等，适合广告和培训课程。",
  Erinome: "咬字准确，音高中等，适合分步骤的教程和培训。",
  Algenib: "低沉而略带沙哑，适合戏剧旁白和情节紧张的故事。",
  Rasalgethi: "音高中等，节奏稳健，适合讲座和有声书。",
  Laomedeia: "音调偏高，语气积极活泼，适合销售介绍和社交短视频。",
  Achernar: "音调偏高，语气柔和舒缓，适合安静的个人故事。",
  Alnilam: "声音偏低，语气坚定有力，适合指令说明和公告。",
  Schedar: "音调偏低，语速平稳，适合读说明文档和中性旁白。",
  Gacrux: "声音成熟专业，音高中等，适合正式演示。",
  Pulcherrima: "语气自信直截了当，音高中等，适合销售对话和简短提示。",
  Achird: "声音偏低、温和亲切，适合随意的操作讲解和日常视频。",
  Zubenelgenubi: "语气随意，像日常聊天，适合分享近况和轻松路演。",
  Vindemiatrix: "柔和舒缓，音高中等，适合儿童故事和冥想视频。",
  Sadachbia: "声音偏低，表达生动活泼，适合播客和每日资讯。",
  Sadaltager: "语调平稳，音高中等，适合科普讲解和深度内容。",
  Sulafat: "声音温暖亲切，音高中等，适合欢迎语和新手引导。",
};

// Chinese summaries for Fish voices whose provider descriptions are in English.
export const chineseVoiceDescriptions: Partial<Record<string, string>> = {
  ...gemini,
  "fish:fdc29e5149ea49c7b21c2556c5f05ce2":
    "大陆口音的男声，温暖、亲切、顺滑，适合日常对话和陪伴类应用。",
  "fish:ebfc2bf5a84747bab0bfcba1a6c63f79":
    "带台湾口音的女声，温暖柔和，适合日常聊天和轻声讲述。",
  "fish:8b1b2413e55e495f82471aa2248561c3":
    "大陆口音的年轻女声，清晰明亮，适合教学、辅导和知识讲解。",
  "fish:e27c0811319145f7832b3c3508401ea5":
    "带台湾口音的男声，专业清晰，适合客服和语音助手。",
  "fish:50c586f7c811466cac751c28c3e4a671":
    "粤语女声，语速明快、表达自然，适合客服、语音助手和日常旁白。",
  "fish:f180baab525e4c07a5306e75aac6b0ae":
    "年轻的粤语男声，清晰有活力，适合课程、辅导和知识讲解。",
  "fish:fc917a4b147145258519982fe306b2cf":
    "粤语男声，语气专业自然、表达利落，适合客服和日常旁白。",
  "fish:83cda55aded344a9878693850da226f7":
    "成熟的粤语男声，温暖沉稳，适合客服和语音助手。",
};

export const chineseVoiceTags: Partial<Record<string, string>> = {
  breathy: "气声",
  calm: "沉稳",
  cantonese: "粤语",
  clear: "清晰",
  confident: "自信",
  conversational: "对话",
  deep: "低沉",
  dramatic: "戏剧感",
  educational: "教学",
  energetic: "有活力",
  gentle: "温柔",
  measured: "从容",
  narration: "旁白",
  professional: "专业",
  soft: "柔和",
  storytelling: "讲故事",
  warm: "温暖",
  firm: "坚定",
  upbeat: "明快",
  informative: "讲解",
  excitable: "热情",
  breezy: "轻松",
  youthful: "年轻",
  bright: "明亮",
  "easy-going": "随和",
  smooth: "顺滑",
  gravelly: "沙哑",
  even: "平稳",
  mature: "成熟",
  forward: "直接",
  friendly: "亲切",
  casual: "自然",
  lively: "生动",
  knowledgeable: "知识型",
};
