// Offline review of browser downloads. Never resynthesizes or remuxes a result.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, relative, basename } from "node:path";

const [runDir, sources, baselineDir] = process.argv.slice(2);
if (!runDir || !sources)
  throw new Error(
    "Usage: npm run qa:quality -- <browser-run-dir> <source-dir> [baseline-run-dir]",
  );
const cases = [];
function measuredSegments(dir, data) {
  const segments = data.output.segments;
  if (!/^[a-f0-9-]{36}$/i.test(data.job)) return segments;
  const path = resolve(dir, "data/metrics", data.job + ".json");
  if (!existsSync(path)) return segments;
  const metrics = JSON.parse(readFileSync(path, "utf8"));
  if (
    metrics.jobId !== data.job ||
    metrics.speechTiming?.length !== segments.length
  )
    return segments;
  return segments.map((s, i) => {
    const m = metrics.speechTiming[i];
    if (Math.abs(m.start - s.start) > 0.001 || Math.abs(m.end - s.end) > 0.001)
      return s;
    return {
      ...s,
      timing: {
        slot: m.originalEnd - m.originalStart,
        natural: m.naturalSeconds,
        tempo: m.tempo,
      },
    };
  });
}
function inspect(filename) {
  const { streams } = JSON.parse(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,duration",
      "-of",
      "json",
      filename,
    ]),
  );
  const duration = Number(
    streams.find((s) => s.codec_type === "video")?.duration,
  );
  if (!duration || !streams.some((s) => s.codec_type === "audio"))
    throw new Error("Missing media track");
  const pcm = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      filename,
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-f",
      "s16le",
      "-",
    ],
    { maxBuffer: 24 * 1024 * 1024 },
  );
  const gaps = [];
  let quiet;
  for (let i = 0; i < pcm.length; i += 640) {
    let energy = 0;
    for (let j = i; j < Math.min(i + 640, pcm.length); j += 2)
      energy += (pcm.readInt16LE(j) / 32768) ** 2;
    if (energy / 320 < 10 ** (-45 / 10)) quiet ??= i / 32000;
    else if (quiet !== undefined) {
      if (i / 32000 - quiet >= 1) gaps.push([quiet, i / 32000]);
      quiet = undefined;
    }
  }
  if (quiet !== undefined && pcm.length / 32000 - quiet >= 1)
    gaps.push([quiet, pcm.length / 32000]);
  return {
    url: relative(runDir, filename)
      .split("/")
      .map(encodeURIComponent)
      .join("/"),
    duration,
    gaps,
  };
}
for (const f of readdirSync(runDir)
  .filter((n) => /^\d+-report\.json$/.test(n))
  .sort()) {
  const data = JSON.parse(readFileSync(resolve(runDir, f), "utf8"));
  if (!data.download || !data.output?.segments?.length || data.output.isDemo)
    continue;
  const source = resolve(sources, basename(data.name) + ".mp4");
  const output = resolve(runDir, f.replace("report.json", "download.mp4"));
  if (!existsSync(source) || !existsSync(output))
    throw new Error("Missing original or browser download for " + f);
  const mix = resolve(runDir, f.replace("report.json", "mixed.mp4"));
  const original = inspect(source),
    dub = inspect(output);
  const gaps = dub.gaps.filter(
    ([s, e]) => !original.gaps.some(([a, b]) => a <= s + 0.25 && b >= e - 0.25),
  );
  let baseline = null;
  if (baselineDir && data.mix && existsSync(resolve(baselineDir, f))) {
    const prior = JSON.parse(readFileSync(resolve(baselineDir, f), "utf8"));
    const priorFile = resolve(
      baselineDir,
      f.replace("report.json", "mixed.mp4"),
    );
    if (
      prior.mix &&
      !prior.output?.isDemo &&
      prior.output?.segments?.length &&
      prior.name === data.name &&
      prior.input?.targetLanguage === data.input?.targetLanguage &&
      existsSync(priorFile)
    ) {
      const clip = inspect(priorFile);
      if (Math.abs(clip.duration - dub.duration) < 0.1)
        baseline = {
          ...clip,
          segments: measuredSegments(baselineDir, prior),
          voice: prior.output.presetVoiceName || prior.output.voiceMode,
        };
    }
  }
  cases.push({
    baseline,
    name: data.name,
    target: data.input?.targetLanguage,
    voice: data.output.presetVoiceName || data.output.voiceMode,
    original,
    dub,
    mixed: data.mix && existsSync(mix) ? inspect(mix) : null,
    gaps,
    segments: measuredSegments(runDir, data),
  });
  console.log(data.name, gaps);
}
if (!cases.length)
  throw new Error("No completed non-demo videos with transcripts.");
const html = String.raw`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DubbingNow · 成片对照</title>
<style>
*{box-sizing:border-box}body{background:#f3f5f1;color:#17342c;font:15px/1.55 system-ui;margin:0 auto;max-width:1240px;padding:3vw}
header,nav{display:flex;gap:8px;flex-wrap:wrap;align-items:center}header{justify-content:space-between}h1{font-size:24px}main{display:grid;grid-template-columns:1.4fr 1fr;gap:20px;margin-top:20px}
button,select{font:inherit;color:inherit;background:white;border:1px solid #d4ded9;border-radius:8px;padding:8px 13px;cursor:pointer;text-align:left}
button[aria-pressed=true]{color:white;background:#145e50}button:hover,button.current{border-color:#10856d;box-shadow:inset 3px 0 #10856d}video{background:#131f1d;width:100%;aspect-ratio:16/9;object-fit:contain;border-radius:12px;margin:14px 0}small{color:#537069}#gaps button{background:#fff1df;color:#903e15;font-size:14px}#lines{max-height:73vh;overflow:auto;display:grid;gap:7px}#lines button{display:grid;gap:5px}#lines span{color:#516760}#lines b{font-size:12px;color:#147461}p{margin:10px 0}h2{font-size:16px;margin:0 0 10px} @media(max-width:780px){main{grid-template-columns:1fr}#lines{max-height:none}select{max-width:100%}}
#lines .fast b{color:#953e15}#lines .fast{background:#fff5e9}video.portrait{aspect-ratio:9/16;width:auto;max-width:100%;height:55vh;margin:14px auto;display:block}
</style>
<header><h1>DubbingNow　成片对照</h1><select aria-label="选择样片"></select></header>
<main><section><nav><button id="src">英文原声</button><button id="dub">西语配音</button><button id="baseline" hidden>旧版混音</button><button id="mixed" hidden>西语＋原片背景</button><small id="voice"></small></nav>
<video controls playsinline preload="metadata"></video>
<h2>纯配音中新增的静音候选段</h2><nav id="gaps"></nav>
<p><small>点击时间回听前后语境。以 20 毫秒为一帧，连续至少 1 秒低于 −45 dBFS 时标记，排除与原声近似重合的静音。原声若有背景音乐，标记也可能对应正常停顿。</small></p>
<small>内部评审 · 浏览器直接导出 · 未经人工修音</small>
</section><section><h2>逐句核对　<small>点击跳转，切换音轨保留进度</small></h2><p id="pace"><small>按译文词数和片段时长估算，橙色标出超过 210 词/分钟的西语片段，供回听判断。</small></p><div id="lines"></div></section></main>
<script>
const cases=__CASES__;
const $=s=>document.querySelector(s),v=$('video'),picker=$('select');
let item,segments;
function switchTo(track,t=v.currentTime,play=!v.paused){
  for (const [key,id] of [['original','#src'],['dub','#dub'],['mixed','#mixed'],['baseline','#baseline']])
    $(id).setAttribute('aria-pressed',track===key);
  const displayed=track==='baseline'?item.baseline:item;
  if(segments!==displayed.segments)renderLines(displayed);
  v.src=item[track].url;
  v.onloadedmetadata=()=>{v.classList.toggle('portrait',v.videoHeight>v.videoWidth)};
  v.currentTime=t;
  if(play)v.play().catch(()=>{});
}
$('#src').onclick=()=>switchTo('original');
$('#dub').onclick=()=>switchTo('dub');
$('#baseline').onclick=()=>switchTo('baseline');
$('#mixed').onclick=()=>switchTo('mixed');
function choose(){
 item=cases[picker.selectedIndex];
 $('#baseline').hidden=!item.baseline;
 $('#mixed').textContent=item.baseline?'新版混音':'西语＋原片背景';
 $('#mixed').hidden=!item.mixed;switchTo(item.mixed?'mixed':'dub',0,false);

 $('#gaps').replaceChildren();
 if(!item.gaps.length)$('#gaps').textContent='未检测到';
 for(const [s,e] of item.gaps){
  const button=document.createElement('button');
  button.textContent=s.toFixed(2)+'–'+e.toFixed(2)+'s';
  button.onclick=()=>switchTo('dub',Math.max(0,s-1.5),true);$('#gaps').append(button);
 }
}
function renderLines(displayed){
 segments=displayed.segments;
 $('#voice').textContent=displayed.voice+' · '+item.dub.duration.toFixed(1)+'s';
 $('#lines').replaceChildren();
 const spanish=/^es(-|$)/i.test(item.target);
 $('#pace').hidden=!spanish;
 for(const seg of segments){
  const b=document.createElement('button');
  for(const [tag,content] of [['b',seg.start.toFixed(2)+'–'+seg.end.toFixed(2)+'s'],['span',seg.originalText],['div',seg.translatedText]]){
    const el=document.createElement(tag);el.textContent=content;b.append(el);
  }
  if(spanish && seg.end>seg.start){
    const words=seg.translatedText.trim().split(/\s+/).length;
    const rate=Math.round(words*60/(seg.end-seg.start));
    b.classList.toggle('fast',rate>210);
    b.firstChild.textContent+='　'+words+' 词 · 约 '+rate+' 词/分钟'+(rate>210?'　建议回听':'');
  }
  if(seg.timing){
    const details=document.createElement('small'),m=seg.timing;
    details.textContent='时段 '+m.slot.toFixed(2)+' → '+(seg.end-seg.start).toFixed(2)+' 秒 · 合成原长 '+m.natural.toFixed(2)+' 秒 · 播放倍率 '+m.tempo.toFixed(2)+'×';
    b.append(details);
  }
  b.onclick=()=>{v.currentTime=seg.start;v.play()};$('#lines').append(b);
 }
 $('#lines').scrollTop=0;
}
v.ontimeupdate=()=>segments.forEach((s,i)=>$('#lines').children[i].classList.toggle('current',s.start<=v.currentTime&&v.currentTime<s.end));
cases.forEach(c=>picker.add(new Option(c.name)));picker.onchange=choose;choose();
</script></html>`;
const out = resolve(runDir, "quality.html");
writeFileSync(
  out,
  html.replace("__CASES__", () =>
    JSON.stringify(cases).replaceAll("<", "\\u003c"),
  ),
);
console.log(out);
