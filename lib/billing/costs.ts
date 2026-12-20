import { defaultBillingPolicy, estimateCredits } from "./policy";

export const workflows = {
  clone: "原声克隆 · Fish",
  preset: "预设音色 · Fish",
  lite: "预设音色 · Gemini 标准",
  hd: "预设音色 · Gemini 高保真",
  fishSpeech: "文本转语音 · Fish",
  googleSpeech: "文本转语音 · Gemini",
  translation: "Translate Video",
  separation: "Split Stems",
  remove: "Remove Music",
  voiceover: "AI Voiceover · API",
  preview: "音色试听 / 本地导出",
};
export type Workflow = keyof typeof workflows;
export const ids = Object.keys(workflows) as Workflow[];
export const defaults = {
  seconds: 60,
  volume: 1000,
  price: 19,
  pack: 200,
  margin: 70,
  fee: 3,
  overhead: 0,
  tracks: 3,
  segments: 10,
  audioIn: 1500,
  prompt: 600,
  output: 900,
  speech: 45,
  ttsText: 500,
  bytes: 900,
  inputRate: 0.75,
  outputRate: 3.75,
  ttsRate: 0.5,
  liteRate: 6,
  hdRate: 9,
  fishRate: 15,
  splitRate: 0.045,
  translationRate: 0.009,
  voiceoverRate: 0.0135,
};
export type Inputs = typeof defaults;
export type Field = keyof Inputs;
export function validField(key: Field, n: number) {
  if (!Number.isFinite(n) || n < 0 || n > 1e8) return false;
  if (
    ["volume", "pack", "tracks", "segments"].includes(key) &&
    !Number.isInteger(n)
  )
    return false;
  if ((key === "tracks" && n > 6) || (key === "seconds" && n > 7200))
    return false;
  return ["margin", "fee", "overhead", "fishRate"].includes(key) || n > 0;
}
export function isDub(id: Workflow) {
  return ["clone", "preset", "lite", "hd"].includes(id);
}
export function creditCeiling(n: number) {
  // Avoid a spurious extra credit at floating-point integer boundaries.
  return Math.max(1, Math.ceil(n - Number.EPSILON * n * 4));
}
type Line = {
  name: string;
  model: string;
  calls: number;
  items: { quantity: number; unit: string; rate: number; cost: number }[];
};
export function quote(
  id: Workflow,
  x: Inputs,
  split = false,
  credits?: number,
) {
  if (
    (Object.keys(defaults) as Field[]).some((k) => !validField(k, x[k])) ||
    x.margin + x.fee >= 100 ||
    (credits !== undefined && (!Number.isSafeInteger(credits) || credits < 0))
  )
    throw Error("请检查用量、单价和利润率。");
  const minutes = x.seconds / 60,
    lines: Line[] = [];
  function item(quantity: number, unit: string, rate: number, base = 1) {
    return { quantity, unit, rate, cost: (quantity * rate) / base };
  }
  const tokens = (n: number, r: number, label: string) =>
    item(n, label + " token / 百万", r, 1e6);
  const seed = (name: string, model: string, usage: ReturnType<typeof item>) =>
    lines.push({
      name,
      model: "bytedance/seed-audio-1-5-" + model,
      calls: 1,
      items: [usage],
    });
  if (id === "separation" || id === "remove" || (split && isDub(id)))
    seed(
      "分轨 · " + x.tracks + " 条",
      "audio-separation",
      item(minutes * x.tracks, "轨道分钟", x.splitRate),
    );
  if (id === "translation")
    seed(
      "视频翻译",
      "video-dubbing",
      item(x.seconds, "输出秒", x.translationRate),
    );
  if (id === "voiceover")
    seed(
      "视频生成音频",
      "video-to-audio",
      item(x.seconds, "输出秒", x.voiceoverRate),
    );
  if (isDub(id)) {
    const chunks = Math.ceil(x.seconds / 120);
    lines.push({
      name: "转录与翻译",
      model: "gemini-3.8-flash",
      calls: chunks,
      items: [
        tokens(Math.ceil(x.audioIn * minutes), x.inputRate, "音频输入"),
        tokens(x.prompt * chunks, x.inputRate, "提示与上下文"),
        tokens(Math.ceil(x.output * minutes), x.outputRate, "文本与思考"),
      ],
    });
  }
  if (isDub(id) || id === "fishSpeech" || id === "googleSpeech") {
    const calls = isDub(id) ? Math.ceil(x.segments * minutes) : 1;
    if (id === "clone" || id === "preset" || id === "fishSpeech")
      lines.push({
        name:
          id === "fishSpeech"
            ? "文本合成 · reference_id"
            : id === "clone"
              ? "逐段克隆 · inline"
              : "逐段合成 · reference_id",
        model: "s2.1-pro-free",
        calls,
        items: [
          item(
            Math.ceil(minutes * x.bytes),
            "UTF-8 字节 / 百万",
            x.fishRate,
            1e6,
          ),
        ],
      });
    else
      lines.push({
        name: id === "googleSpeech" ? "文本合成" : "逐段合成",
        model:
          id === "hd" ? "gemini-3.8-flash-tts" : "gemini-3.8-flash-lite-tts",
        calls,
        items: [
          tokens(Math.ceil(minutes * x.ttsText), x.ttsRate, "合成文本"),
          tokens(
            Math.ceil(minutes * x.speech * 25),
            id === "hd" ? x.hdRate : x.liteRate,
            "音频输出",
          ),
        ],
      });
  }
  const api = lines.reduce(
    (sum, line) => sum + line.items.reduce((s, i) => s + i.cost, 0),
    0,
  );
  const cost = api + x.overhead,
    unit = x.price / x.pack;
  const target = (cost * 100) / (100 - x.margin - x.fee);
  const suggested = cost === 0 ? 0 : creditCeiling(target / unit);
  const charge = credits ?? suggested,
    revenue = unit * charge,
    profit = revenue * (1 - x.fee / 100) - cost;
  if (
    !Number.isSafeInteger(suggested) ||
    ![unit, target, revenue, profit].every(Number.isFinite)
  )
    throw Error("数值超出计算范围。");
  return {
    id,
    lines,
    api,
    cost,
    unit,
    target,
    suggested,
    charge,
    revenue,
    profit,
    margin: revenue ? (profit / revenue) * 100 : null,
    baseline: isDub(id)
      ? estimateCredits(
          x.seconds,
          defaultBillingPolicy,
          id === "hd" ? "high_fidelity" : "standard",
        )
      : null,
  };
}
