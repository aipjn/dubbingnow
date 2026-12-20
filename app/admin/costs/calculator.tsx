"use client";
import { useState } from "react";
import {
  defaults,
  ids,
  workflows,
  quote,
  validField,
  type Workflow,
  type Field,
} from "@/lib/billing/costs";
import s from "./costs.module.css";

const columns = [
  "功能",
  "API 成本",
  "总成本",
  "目标售价",
  "参考扣分",
  "建议积分",
  "方案积分",
  "折算售价",
  "毛利率",
];
const labels: Record<Field, string> = {
  seconds: "素材时长（秒）",
  volume: "月请求数",
  price: "套餐售价（USD）",
  pack: "套餐积分",
  margin: "目标毛利率 %",
  fee: "支付费率 %",
  overhead: "其他成本 $ / 次",
  tracks: "分离轨道数（1–6）",
  segments: "合成段数",
  audioIn: "音频输入 token",
  prompt: "每块提示 token",
  output: "文本含思考 token",
  speech: "合成语音秒数",
  ttsText: "合成输入 token",
  bytes: "Fish 文本字节",
  inputRate: "Flash 输入",
  outputRate: "Flash 输出",
  ttsRate: "TTS 输入",
  liteRate: "Lite 音频输出",
  hdRate: "高保真音频输出",
  fishRate: "Fish / 百万字节",
  splitRate: "分轨 / 轨道分钟",
  translationRate: "视频翻译 / 秒",
  voiceoverRate: "视频生成音频 / 秒",
};
const fields = Object.keys(defaults) as Field[];
const usd = (n: number) =>
  "$" +
  Number(n.toFixed(7)).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 7,
  });
const percent = (n: number | null) => (n === null ? "—" : n.toFixed(1) + "%");
type Draft = Partial<Record<Field, string>>;
type Prices = Partial<Record<Workflow, string>>;
const storageKey = "dubbing-pricing-v1";
export default function Calculator() {
  const [draft, setDraft] = useState<Draft>({});
  const [prices, setPrices] = useState<Prices>({});
  const [selected, select] = useState<Workflow>("clone");
  const [split, setSplit] = useState(false);
  const [status, notify] = useState("");
  const x = { ...defaults };
  for (const k of fields)
    if (draft[k] !== undefined) x[k] = draft[k] === "" ? NaN : Number(draft[k]);
  const bad = fields.find((k) => !validField(k, x[k]));
  const invalidPrice = ids.find(
    (id) =>
      prices[id] &&
      (!Number.isSafeInteger(Number(prices[id])) || Number(prices[id]) < 0),
  );
  let error = bad
    ? "请检查「" +
      labels[bad] +
      "」。时长范围为 0–7200 秒（不含 0），数量请填正整数。"
    : x.margin + x.fee >= 100
      ? "目标毛利率与支付费率之和须小于 100%。"
      : invalidPrice
        ? workflows[invalidPrice] + " 的积分须为非负整数。"
        : "";
  let rows: ReturnType<typeof quote>[] = [];
  if (!error)
    try {
      rows = ids.map((id) =>
        quote(id, x, split, prices[id] ? Number(prices[id]) : undefined),
      );
    } catch {
      error = "数值过大，请调整。";
    }
  const current = rows.find((r) => r.id === selected);
  function change(values: Draft) {
    setDraft({ ...draft, ...values });
    notify("");
  }
  function inputs(...keys: Field[]) {
    return (
      <div className={s.grid}>
        {keys.map((k) => (
          <label key={k}>
            {labels[k]}
            <input
              type="number"
              min={0}
              step="any"
              value={draft[k] ?? defaults[k]}
              aria-invalid={!validField(k, x[k])}
              onChange={(e) => change({ [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
    );
  }
  function save() {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ draft, prices, split }),
      );
      notify("已保存到此浏览器");
    } catch {
      notify("浏览器无法保存");
    }
  }
  function restore() {
    try {
      const value = localStorage.getItem(storageKey);
      if (!value) return notify("没有已保存的方案");
      const data = JSON.parse(value);
      function read(keys: string[], values: Record<string, string>) {
        return Object.fromEntries(
          keys
            .filter((k) => typeof values[k] === "string")
            .map((k) => [k, values[k]]),
        );
      }
      const d = read(fields, data.draft),
        p = read(ids, data.prices);
      setDraft(d);
      setPrices(p);
      setSplit(data.split === true);
      notify("已载入方案");
    } catch {
      notify("无法载入方案");
    }
  }
  return (
    <div className={s.page} lang="zh-CN">
      <div className={s.bar}>
        <div>
          <small>PRICING LAB　 /　 LOCAL</small>
          <h1>成本与定价</h1>
          <p>
            按一次成功请求估算，单位为美元。仅本地模拟，不调用模型，不修改扣费。
          </p>
        </div>
        <div className={s.actions}>
          <button
            onClick={() => {
              setDraft({});
              setPrices({});
              setSplit(false);
              notify("已恢复默认值");
            }}
          >
            重置
          </button>
          <button onClick={restore}>载入方案</button>
          <button className={s.primary} disabled={!!error} onClick={save}>
            保存方案
          </button>
          <span role="status">{status}</span>
        </div>
      </div>
      <section>
        <div className={s.bar}>
          <h2>计价条件</h2>
          <div className={s.actions}>
            <button onClick={() => change({ price: "19", pack: "200" })}>
              Creator · $19 / 200
            </button>
            <button onClick={() => change({ price: "49", pack: "600" })}>
              Studio · $49 / 600
            </button>
          </div>
        </div>
        {inputs(
          "seconds",
          "volume",
          "price",
          "pack",
          "margin",
          "fee",
          "overhead",
          "tracks",
        )}
        <div className={s.bar}>
          <label className={s.check}>
            <input
              type="checkbox"
              checked={split}
              onChange={(e) => {
                setSplit(e.target.checked);
                notify("");
              }}
            />
            配音前分离原声（前四项各加一次分轨）
          </label>
          {current && <strong>每积分 {usd(current.unit)}</strong>}
        </div>
        <details>
          <summary>用量假设与 API 单价</summary>
          <h3>每分钟用量估算</h3>
          <p>
            提示按每 120
            秒一块计算，其余按素材分钟折算。合成用量已包含全部段落，输出每秒按
            25 token
            估算。文本转语音按一次合成、相同时长对应的文本与语音用量估算，不含转录和翻译。
          </p>
          {inputs(
            "segments",
            "audioIn",
            "prompt",
            "output",
            "speech",
            "ttsText",
            "bytes",
          )}
          <h3>
            <a
              href="https://ai.google.dev/gemini-api/docs/pricing"
              target="_blank"
              rel="noreferrer"
            >
              Google Gemini ↗
            </a>{" "}
            · USD / 百万 token
          </h3>
          <div className={s.actions}>
            {[1, 2].map((m) => (
              <button
                key={m}
                onClick={() =>
                  change({
                    inputRate: String(defaults.inputRate * m),
                    outputRate: String(defaults.outputRate * m),
                    ttsRate: String(defaults.ttsRate * m),
                    liteRate: String(defaults.liteRate * m),
                    hdRate: String(defaults.hdRate * m),
                  })
                }
              >
                {m === 1 ? "截至 2026-12-31" : "自 2027-01-01"}
              </button>
            ))}
          </div>
          {inputs("inputRate", "outputRate", "ttsRate", "liteRate", "hdRate")}
          <h3>
            <a
              href="https://fish.audio/text-to-speech-api/"
              target="_blank"
              rel="noreferrer"
            >
              Fish Audio ↗
            </a>
            　
            <a
              href="https://kie.ai/seed-audio-1-5"
              target="_blank"
              rel="noreferrer"
            >
              Kie · Seed Audio 1.5 ↗
            </a>
          </h3>
          {inputs("fishRate", "splitRate", "translationRate", "voiceoverRate")}
          <p>
            默认价查阅于 2026-12-12，Google 默认采用 2026 年标准档优惠价。Kie
            按公开美元价折算，忽略充值折扣和供应商尾数取整。分轨按所有等长输出轨道累计。
          </p>
        </details>
      </section>
      {error && (
        <div className={s.warn} role="alert">
          {error}
        </div>
      )}
      <section>
        <h2>各功能单次报价</h2>
        <p>
          点击功能查看明细。参考扣分来自预览策略，横线表示未接入该策略。方案积分留空时跟随建议，填
          0 可模拟免费。
        </p>
        <p className={s.warn}>
          Fish 的 s2.1-pro-free 实际扣费待核对，默认按 S2.1 Pro 付费价估算。
        </p>
        <div className={s.scroll}>
          <table>
            <thead>
              <tr>
                {columns.map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ids.map((id) => {
                const r = rows.find((v) => v.id === id);
                return (
                  <tr
                    key={id}
                    className={id === selected ? s.active : ""}
                    onClick={() => select(id)}
                  >
                    <td>
                      <button
                        aria-pressed={id === selected}
                        onClick={() => select(id)}
                      >
                        {workflows[id]}
                      </button>
                    </td>
                    <td data-label={columns[1]}>{r && usd(r.api)}</td>
                    <td data-label={columns[2]}>{r && usd(r.cost)}</td>
                    <td data-label={columns[3]}>{r && usd(r.target)}</td>
                    <td data-label={columns[4]}>{r?.baseline ?? "—"}</td>
                    <td data-label={columns[5]}>
                      <b>{r?.suggested}</b>
                    </td>
                    <td data-label={columns[6]}>
                      <input
                        type="number"
                        min="0"
                        aria-label={workflows[id] + " 方案积分"}
                        aria-invalid={invalidPrice === id}
                        placeholder={String(r?.suggested ?? "")}
                        value={prices[id] ?? ""}
                        onFocus={() => select(id)}
                        onChange={(e) => {
                          setPrices({ ...prices, [id]: e.target.value });
                          notify("");
                        }}
                      />
                    </td>
                    <td data-label={columns[7]}>{r && usd(r.revenue)}</td>
                    <td
                      data-label={columns[8]}
                      className={
                        r && r.profit + 1e-10 < (r.revenue * x.margin) / 100
                          ? s.loss
                          : ""
                      }
                    >
                      {r && percent(r.margin)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p>
          目标售价 = 总成本 ÷（1 − 目标毛利率 −
          支付费率）。建议积分按目标售价除以每积分价值向上取整。毛利已扣支付费用。
        </p>
      </section>
      {current && (
        <section>
          <h2>{workflows[selected]} · 调用明细</h2>
          <div className={s.stats}>
            {[
              ["单次毛利", current.profit],
              ["月成本", current.cost * x.volume],
              ["月收入", current.revenue * x.volume],
              ["月毛利", current.profit * x.volume],
            ].map(([label, n]) => (
              <div key={label}>
                {label}
                <strong>{usd(Number(n))}</strong>
              </div>
            ))}
          </div>
          {current.lines.map((line) => (
            <div className={s.line} key={line.model}>
              <h3>
                {line.name} · {line.calls} 次
              </h3>
              <p>
                {line.model.startsWith("bytedance")
                  ? "Kie /api/v1/jobs/createTask"
                  : line.model.startsWith("s2")
                    ? "Fish /v1/tts"
                    : "Google /v1beta/interactions"}{" "}
                · {line.model}
              </p>
              {line.items.map((i) => (
                <div className={s.bar} key={i.unit}>
                  <span>
                    {Number(i.quantity.toFixed(6))}{" "}
                    {i.unit.replace(" / 百万", "")} × {usd(i.rate)}
                    {i.unit.endsWith("百万") && " ÷ 1,000,000"}
                  </span>
                  <b>{usd(i.cost)}</b>
                </div>
              ))}
            </div>
          ))}
          {selected === "preview" && (
            <p>播放已有样本、混音与导出无需重新生成。</p>
          )}
          <div className={s.bar}>
            <span>其他成本（计算、存储、带宽等）</span>
            <b>{usd(x.overhead)}</b>
          </div>
          <p>
            按默认合并转录翻译链路估计。Kie
            上传、轮询与下载不重复计算生成费。Remove Music
            复用分轨后本地混音。未计重试、失败损耗或套餐未用完的积分。
          </p>
        </section>
      )}
    </div>
  );
}
