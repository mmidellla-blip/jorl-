"""4단계: 결과 검수 — 누락·중복·이상치·음량 편차 검사. 표준 라이브러리 + numpy/soundfile.

  python vl.py qwen qa.py --engine qwen        # (mp3 디코딩에 soundfile 필요하므로 모델 환경에서 실행)
종료 코드 0 = 이상 없음, 1 = 확인할 항목 있음. 보고서: out/final/<engine>/qa-report.json / .md
"""
from __future__ import annotations
import argparse, hashlib, json, statistics, sys
from collections import defaultdict
from pathlib import Path
import numpy as np
from common import OUT, load_json, save_json
import post, metrics


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", required=True)
    ap.add_argument("--dir", default="final")
    ap.add_argument("--db-tol", type=float, default=2.0, help="발화 평균 음량 허용 편차(dB)")
    a = ap.parse_args()
    import soundfile as sf
    d = OUT / a.dir / a.engine
    items = load_json(OUT / "manifest.json")
    byid = {i["id"]: i for i in items}
    state = {}
    sp = d / "state.jsonl"
    if sp.exists():
        for ln in sp.read_text(encoding="utf8").splitlines():
            try:
                r = json.loads(ln); state[r["id"]] = r
            except Exception:
                pass
    files = {p.stem: p for p in d.glob("*.mp3")}
    rep = {"missing": [], "failed": [], "orphan": [], "duplicates": [], "loudness": [], "silence": [],
           "length": [], "clip": [], "unreadable": [], "dup_text": []}
    # 1) 누락 / 실패 / 고아 파일
    for i in items:
        r = state.get(i["id"])
        if i["id"] not in files:
            (rep["failed"] if r and r["status"] == "failed" else rep["missing"]).append(
                {"id": i["id"], "text": i["text"], "speaker": i["speaker"], "reason": (r or {}).get("reason")})
    for k in files:
        if k not in byid:
            rep["orphan"].append(k)
    # 2) 같은 (언어, 문장) 이 manifest 에 두 번 있는지
    seen = defaultdict(list)
    for i in items:
        seen[(i["lang"], i["text"])].append(i["id"])
    rep["dup_text"] = [{"text": k[1], "ids": v} for k, v in seen.items() if len(v) > 1]
    # 3) 파일 내용 검사
    hashes, stats = defaultdict(list), []
    for k, p in files.items():
        if k not in byid:
            continue
        try:
            w, sr = sf.read(str(p), dtype="float32")
        except Exception as e:
            rep["unreadable"].append({"id": k, "err": str(e)}); continue
        if w.ndim > 1:
            w = w.mean(axis=1)
        hashes[hashlib.md5(p.read_bytes()).hexdigest()].append(k)
        m = metrics.analyze(w, sr, byid[k]["text"])
        lead = np.argmax(np.abs(w) > 0.01) / sr if (np.abs(w) > 0.01).any() else len(w) / sr
        trail = np.argmax(np.abs(w[::-1]) > 0.01) / sr if (np.abs(w) > 0.01).any() else len(w) / sr
        if lead > 0.25 or trail > 0.45 or m["speech_dur"] < 0.12:
            rep["silence"].append({"id": k, "text": byid[k]["text"], "lead": round(lead, 2), "trail": round(trail, 2)})
        if m["clip"]:
            rep["clip"].append({"id": k, "text": byid[k]["text"]})
        stats.append((k, byid[k], m))
    rep["duplicates"] = [{"ids": v, "texts": [byid[x]["text"] for x in v]} for v in hashes.values() if len(v) > 1]
    # 4) 음량 편차 (캐릭터·언어 무관하게 전체 통일)
    if stats:
        dbs = [m["active_db"] for _, _, m in stats]
        med = statistics.median(dbs)
        rep["loudness"] = [{"id": k, "text": i["text"], "db": m["active_db"]} for k, i, m in stats if abs(m["active_db"] - med) > a.db_tol]
        # 5) 길이 이상치: 글자 수 대비 비정상으로 긴/짧은 것 (캐릭터별 z-점수)
        grp = defaultdict(list)
        for k, i, m in stats:
            n = max(1, sum(1 for c in i["text"] if c.isalnum() or "가" <= c <= "힣"))
            grp[(i["speaker"], i["lang"])].append((k, i, m["dur"] / n, m["dur"]))
        for (spk, lang), rows in grp.items():
            vals = [r[2] for r in rows]
            if len(vals) < 8:
                continue
            mu, sd = statistics.mean(vals), statistics.pstdev(vals) or 1e-6
            rep["length"] += [{"id": k, "text": i["text"], "speaker": spk, "dur": dur, "z": round((v - mu) / sd, 1)}
                              for k, i, v, dur in rows if abs(v - mu) / sd > 3.5]
        rep["summary"] = {"files": len(files), "manifest": len(items), "median_active_db": med,
                          "db_spread_p5_p95": [float(np.percentile(dbs, 5)), float(np.percentile(dbs, 95))]}
    save_json(d / "qa-report.json", rep)
    issues = {k: len(v) for k, v in rep.items() if isinstance(v, list) and v}
    md = [f"# QA 보고서 ({a.engine}/{a.dir})", "", f"- 파일 {len(files)} / 대사 {len(items)}", f"- 확인할 항목: {issues or '없음'}", ""]
    for k, v in rep.items():
        if isinstance(v, list) and v:
            md += [f"## {k} ({len(v)})"] + [f"- {json.dumps(x, ensure_ascii=False)}" for x in v[:60]] + [""]
    (d / "qa-report.md").write_text("\n".join(md), encoding="utf8")
    print("\n".join(md[:3]))
    print("보고서:", d / "qa-report.md")
    sys.exit(1 if issues else 0)


if __name__ == "__main__":
    main()
