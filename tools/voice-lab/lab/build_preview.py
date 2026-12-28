"""두 모델의 동일 대사 샘플을 비교 청취하는 정적 페이지 생성 (표준 라이브러리만 사용, 서버·업로드 없음).

  python lab/build_preview.py   ->  out/preview/index.html  (파일을 더블클릭해 브라우저로 열기)
평가 점수·선택은 이 브라우저의 localStorage 에만 저장되고, [선택 내보내기]로 choices.json 을 받는다.
"""
import html, json, statistics
from common import OUT, LAB, ENGINES, characters, load_json

C = characters()
ENG_LABEL = {"qwen": "Qwen3-TTS VoiceDesign", "voxcpm": "VoxCPM2"}
data = {"engines": {}, "chars": {}, "lines": C["sample_lines"], "criteria": [
    ["pron", "한국어 발음 자연스러움"], ["live", "생동감"], ["emo", "감정 표현"], ["pace", "말하기 속도"],
    ["cons", "캐릭터 일관성"]]}
for k, v in C["characters"].items():
    data["chars"][k] = {"name": v["name"], "role": v["role"], "desc": v["ko"], "ref_ko": v["ref_ko"]}
summary = {}
for e in ENGINES:
    ed = {}
    for ch in C["characters"]:
        cands = []
        for k in range(8):
            f = OUT / "design" / e / ch / f"cand{k}.wav"
            if f.exists():
                cands.append({"file": f"../design/{e}/{ch}/cand{k}.wav", "m": load_json(f.with_suffix(".json"), {}).get("metrics", {})})
        smp = {}
        for grp in ("ko", "en"):
            for s in C["sample_lines"][grp]:
                f = OUT / "samples" / e / ch / f"{s['id']}.wav"
                if f.exists():
                    smp[s["id"]] = {"file": f"../samples/{e}/{ch}/{s['id']}.wav", "m": load_json(f.with_suffix(".json"), {}).get("metrics", {})}
        ed[ch] = {"cands": cands, "samples": smp}
        f0 = [x["m"]["f0_med"] for x in smp.values() if x["m"].get("f0_med")]
        sy = [x["m"]["syl_per_sec"] for x in smp.values() if x["m"].get("syl_per_sec")]
        db = [x["m"]["active_db"] for x in smp.values() if "active_db" in x["m"]]
        gen = [x["m"]["gen_sec"] for x in smp.values() if "gen_sec" in x["m"]]
        summary[f"{e}|{ch}"] = {
            "f0": round(statistics.median(f0)) if f0 else None,
            "f0_sd": round(statistics.pstdev(f0), 1) if len(f0) > 1 else None,
            "syl": round(statistics.median(sy), 1) if sy else None,
            "db_sd": round(statistics.pstdev(db), 2) if len(db) > 1 else None,
            "gen": round(statistics.mean(gen), 1) if gen else None}
    data["engines"][e] = ed
data["summary"] = summary
data["labels"] = ENG_LABEL

PAGE = """<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>우리 집 놀이터 캐릭터 음성 비교</title>
<style>
:root{--bg:#fbf8f2;--fg:#2b2a28;--mut:#6b675f;--card:#fff;--line:#e3ddd0;--acc:#c4572e;--q:#2f6f8f;--v:#7a4fa3;--ok:#2f7d4f}
@media(prefers-color-scheme:dark){:root{--bg:#1c1b19;--fg:#efebe3;--mut:#a39d90;--card:#262522;--line:#3a3833;--acc:#f08a5d;--q:#7cc0dd;--v:#c3a0e8;--ok:#7fd1a0}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,"Malgun Gothic",sans-serif}
main{max-width:1100px;margin:0 auto;padding:20px 16px 80px}h1{font-size:1.5rem;margin:.2em 0}h2{font-size:1.2rem;margin:0}
.note{color:var(--mut);font-size:.9rem}.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:16px 0}
.warn{border-left:4px solid var(--acc)}table{border-collapse:collapse;width:100%;font-size:.88rem}th,td{border-bottom:1px solid var(--line);padding:5px 8px;text-align:left}
.eng{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.eng{grid-template-columns:1fr}}
.q{color:var(--q)}.v{color:var(--v)}.pill{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:1px 9px;font-size:.78rem;color:var(--mut)}
.line{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 0;border-bottom:1px dashed var(--line)}.line b{min-width:5.5em;font-weight:600}
.line span.t{flex:1 1 220px;min-width:140px}audio{height:34px;max-width:100%}
.rate{display:grid;grid-template-columns:auto repeat(5,1fr);gap:4px 6px;align-items:center;font-size:.85rem;margin-top:8px}
.rate select{width:100%}button,select,label.pick{font:inherit}button{background:var(--acc);color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer}
button.alt{background:transparent;color:var(--fg);border:1px solid var(--line)}label.pick{display:inline-flex;gap:6px;align-items:center;margin-right:12px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;cursor:pointer}
label.pick:has(input:checked){border-color:var(--ok);color:var(--ok);font-weight:600}.sticky{position:sticky;bottom:0;background:var(--bg);padding:10px 0;border-top:1px solid var(--line);display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.miss{color:var(--mut);font-style:italic}small{color:var(--mut)}
</style></head><body><main>
<h1>우리 집 놀이터 캐릭터 음성 비교</h1>
<p class="note">같은 한국어·영어 대사를 Qwen3-TTS VoiceDesign과 VoxCPM2로 합성한 시안입니다. 실제 아이 녹음 없이 텍스트 설명만으로 설계했고, 기존 음성·배포본은 아직 바뀌지 않았습니다. 이어폰이나 스피커로 들으며 평가하세요.</p>
<div class="card warn"><b>평가 기준</b> · 한국어 발음의 자연스러움 · 생동감 · 감정 표현 · 말하기 속도 · 캐릭터 일관성 (같은 캐릭터가 모든 대사에서 같은 목소리인가)<br>
<b>즉시 탈락 사유</b> · 기계음/로봇 같은 질감 · 과한 피치 변조(헬륨 같은 소리) · 끊김·잡음 · 영어에 한국어 억양이 섞임</div>
<div class="card"><h2>객관 지표 (참고용)</h2><p class="note">F0 = 말 높이(Hz)의 중앙값. <b>F0 편차</b>가 작을수록 대사마다 음색이 일정(일관성↑). 말속도는 초당 음절. 음량 편차는 대사 간 평균 음량 차이(dB). 생성 시간은 대사 1개당 초.</p>
<div id="sum"></div></div>
<div id="chars"></div>
<div class="sticky"><button id="exp">선택 내보내기 (choices.json)</button><button class="alt" id="clr">평가 초기화</button><span class="note" id="stat"></span></div>
</main>
<script>
const D=__DATA__;
const LS="voice-lab-v1";let S={};try{S=JSON.parse(localStorage.getItem(LS)||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const E=Object.keys(D.engines),cls={qwen:"q",voxcpm:"v"},esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function sumTable(){let h="<table><tr><th>캐릭터</th>";E.forEach(e=>h+=`<th class="${cls[e]}">${D.labels[e]}<br><small>F0 / F0편차 / 속도 / 음량편차 / 생성s</small></th>`);h+="</tr>";
 Object.entries(D.chars).forEach(([k,c])=>{h+=`<tr><td>${c.name}</td>`;E.forEach(e=>{const m=D.summary[e+"|"+k];h+=`<td>${m&&m.f0?`${m.f0}Hz / ${m.f0_sd} / ${m.syl} / ${m.db_sd} / ${m.gen}`:"<span class=miss>샘플 없음</span>"}</td>`});h+="</tr>"});
 document.getElementById("sum").innerHTML=h+"</table>"}
function player(f){return f?`<audio controls preload="none" src="${f}"></audio>`:`<span class="miss">없음</span>`}
function sel(key,val){return `<select data-k="${key}"><option value="">-</option>${[1,2,3,4,5].map(n=>`<option ${val==n?"selected":""}>${n}</option>`).join("")}</select>`}
function render(){let h="";
 Object.entries(D.chars).forEach(([k,c])=>{
  h+=`<section class="card"><h2>${c.name} <span class="pill">${c.role}</span></h2><p class="note">${esc(c.desc)}</p><div class="eng">`;
  E.forEach(e=>{const d=D.engines[e][k];
   h+=`<div><b class="${cls[e]}">${D.labels[e]}</b><div class="note">설계 후보 (기준 음성) · 문장: “${esc(c.ref_ko)}”</div>`;
   h+=d.cands.length?d.cands.map((x,i)=>`<div class="line"><b>후보 ${i}</b>${player(x.file)}<small>${x.m.f0_med||"-"}Hz</small></div>`).join(""):`<div class="miss">후보 없음</div>`;
   const all=[...D.lines.ko.map(s=>[s,"ko"]),...D.lines.en.map(s=>[s,"en"])];
   h+=all.map(([s,g])=>{const x=d.samples[s.id];return `<div class="line"><b>${g=="ko"?"KO":"EN"} · ${s.id}</b><span class="t">${esc(s.text)}</span>${player(x&&x.file)}</div>`}).join("");
   const r=(S[k]||{})[e]||{};
   h+=`<div class="rate"><span></span>${D.criteria.map(c=>`<small>${c[1]}</small>`).join("")}<span>점수(1~5)</span>${D.criteria.map(c=>sel(`${k}|${e}|${c[0]}`,r[c[0]])).join("")}</div>`;
   h+=`<div style="margin-top:6px"><label><input type="checkbox" data-k="${k}|${e}|bad" ${r.bad?"checked":""}> 기계음/과한 피치 변조 있음 (탈락)</label></div></div>`});
  const ch=(S[k]||{}).pick||{};
  h+=`</div><div style="margin-top:10px"><b>최종 선택:</b> `+E.map(e=>`<label class="pick"><input type="radio" name="p-${k}" value="${e}" ${ch.engine==e?"checked":""}> ${D.labels[e]}</label>`).join("")+
   ` 기준 음성 후보 <select data-pc="${k}">${[0,1,2,3].map(n=>`<option ${ch.cand==n?"selected":""}>${n}</option>`).join("")}</select></div></section>`});
 document.getElementById("chars").innerHTML=h;wire();stat()}
function wire(){document.querySelectorAll("select[data-k],input[data-k]").forEach(el=>el.onchange=()=>{const [c,e,f]=el.dataset.k.split("|");S[c]=S[c]||{};S[c][e]=S[c][e]||{};S[c][e][f]=el.type=="checkbox"?el.checked:Number(el.value)||null;save();stat()});
 document.querySelectorAll("input[type=radio]").forEach(el=>el.onchange=()=>{const c=el.name.slice(2);S[c]=S[c]||{};S[c].pick=Object.assign(S[c].pick||{cand:0},{engine:el.value});save();stat()});
 document.querySelectorAll("select[data-pc]").forEach(el=>el.onchange=()=>{const c=el.dataset.pc;S[c]=S[c]||{};S[c].pick=Object.assign(S[c].pick||{},{cand:Number(el.value)});save();stat()});
 document.addEventListener("play",ev=>{document.querySelectorAll("audio").forEach(a=>{if(a!==ev.target)a.pause()})},true)}
function stat(){const n=Object.keys(D.chars).filter(k=>(S[k]||{}).pick&&S[k].pick.engine).length;document.getElementById("stat").textContent=`선택 완료 ${n} / ${Object.keys(D.chars).length}`}
document.getElementById("exp").onclick=()=>{const o={};Object.keys(D.chars).forEach(k=>{const p=(S[k]||{}).pick;if(p&&p.engine)o[k]={engine:p.engine,cand:p.cand||0}});
 const b=new Blob([JSON.stringify(o,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="choices.json";a.click()};
document.getElementById("clr").onclick=()=>{if(confirm("이 브라우저에 저장된 평가를 모두 지울까요?")){S={};save();render()}};
sumTable();render();
</script></body></html>"""

out = OUT / "preview"
out.mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(PAGE.replace("__DATA__", json.dumps(data, ensure_ascii=False)), encoding="utf8")
print("미리보기:", out / "index.html")
