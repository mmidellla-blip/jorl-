"""2단계: 고정된 캐릭터 음성으로 기존 전체 대사를 자동 생성 (한국어 + 영어 학습 음성).

- 결과: out/final/<engine>/<id>.mp3 (24~44kHz 모노, 음량 통일·무음 정리 완료)  — 기존 voice/ 는 건드리지 않음
- 재개: out/final/<engine>/state.jsonl 에 줄 단위로 기록. 중단(Ctrl+C·전원·오류) 후 같은 명령을 다시 실행하면 이어서 진행.
- 품질 게이트: 길이/속도 이상, 무음, 클리핑이면 시드를 바꿔 최대 3회 재시도, 끝내 실패하면 'failed'로 기록(QA 보고서에 나열).
"""
from __future__ import annotations
import argparse, json, os, signal, sys, time
from pathlib import Path
import soundfile as sf
from common import OUT, LOCKED, load_json, save_json, characters
import post, metrics, engines, manifest

STOP = False


def _sig(*_):
    global STOP
    STOP = True
    print("\n[중단 요청] 현재 줄을 마친 뒤 안전하게 멈춥니다. 다시 실행하면 이어서 진행합니다.", flush=True)


def syllables(text, lang):
    n = sum(1 for c in text if "가" <= c <= "힣")
    return n if lang.startswith("ko") else max(1, round(sum(c.isalpha() for c in text) / 2.6))


def gate(m, text, lang):
    """합격이면 None, 불합격이면 사유."""
    syl = syllables(text, lang)
    if m["speech_dur"] < 0.12:
        return "무음/너무 짧음"
    if m["clip"]:
        return "클리핑"
    max_dur = 1.2 + 0.62 * syl                      # 환각(끝없이 이어지는 소리) 방지
    if m["dur"] > max_dur:
        return f"너무 김 {m['dur']}s > {max_dur:.1f}s"
    if syl >= 4 and m["syl_per_sec"] and not (1.3 <= m["syl_per_sec"] <= 9.5):
        return f"말속도 이상 {m['syl_per_sec']}"
    return None


def load_state(p: Path):
    st = {}
    if p.exists():
        for ln in p.read_text(encoding="utf8").splitlines():
            try:
                r = json.loads(ln)
                st[r["id"]] = r
            except Exception:
                pass                                   # 쓰다 끊긴 마지막 줄은 무시
    return st


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", required=True, choices=["qwen", "voxcpm"])
    ap.add_argument("--speaker", default="")
    ap.add_argument("--lang", default="")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--retry-failed", action="store_true")
    ap.add_argument("--trial", action="store_true", help="임시(검토 전) 고정으로 소량 시험. 결과는 out/trial 에 저장")
    ap.add_argument("--max-attempts", type=int, default=3)
    ap.add_argument("--redo-asr", type=float, default=0, help="asr.jsonl 의 글자 오류율이 이 값보다 큰 줄을 다른 시드로 다시 생성")
    a = ap.parse_args()

    lockdir = OUT / "provisional" if a.trial else LOCKED
    os.environ["VL_LOCK_DIR"] = str(lockdir)
    vl = load_json(LOCKED / "voice_lock.json", {})
    items = manifest.build() if not (OUT / "manifest.json").exists() else load_json(OUT / "manifest.json")
    if a.speaker:
        items = [i for i in items if i["speaker"] in a.speaker.split(",")]
    if a.lang:
        items = [i for i in items if i["lang"].startswith(a.lang)]
    need = sorted({i["speaker"] for i in items})
    if not a.trial:
        missing = [c for c in need if vl.get(c, {}).get("engine") != a.engine or not (LOCKED / a.engine / f"{c}.wav").exists()]
        if missing:
            sys.exit(f"[중단] 다음 캐릭터는 {a.engine} 로 고정되지 않았습니다: {missing}\n"
                     f"  샘플 검토 후 lock.py 로 고정하세요 (검토 전 시험은 --trial).")
    outdir = OUT / ("trial" if a.trial else "final") / a.engine
    outdir.mkdir(parents=True, exist_ok=True)
    state_p = outdir / "state.jsonl"
    st = load_state(state_p)

    redo = set()
    if a.redo_asr and (outdir / "asr.jsonl").exists():
        last = {}
        for ln in (outdir / "asr.jsonl").read_text(encoding="utf8").splitlines():
            try:
                r = json.loads(ln); last[r["id"]] = r
            except Exception:
                pass
        for k, r in last.items():
            f = outdir / f"{k}.mp3"
            if r["cer"] > a.redo_asr and f.exists() and r.get("mtime") == int(f.stat().st_mtime):
                redo.add(k)                              # 받아쓴 뒤로 다시 만들지 않은 불량만

    def done(i):
        r = st.get(i["id"])
        return r and r["status"] == "ok" and (outdir / f"{i['id']}.mp3").exists() and i["id"] not in redo
    todo = [i for i in items if not done(i) and (a.retry_failed or st.get(i["id"], {}).get("status") != "failed")]
    todo.sort(key=lambda i: (i["speaker"], i["lang"], i["text"]))
    if a.limit:
        todo = todo[: a.limit]
    print(f"전체 {len(items)}줄 / 완료 {sum(1 for i in items if done(i))} / 이번 실행 {len(todo)}줄", flush=True)
    if not todo:
        return
    signal.signal(signal.SIGINT, _sig)
    eng = engines.make(a.engine)
    t_start, n = time.time(), 0
    with state_p.open("a", encoding="utf8") as log:
        for it in todo:
            if STOP:
                break
            reason, rec = None, None
            base = st.get(it["id"], {}).get("seed_next", 0) if it["id"] in redo else 0
            for att in range(base, base + a.max_attempts):
                w, sr = eng.speak(it["speaker"], it["text"], it["lang"], attempt=att)
                y = post.process(w, sr)
                m = metrics.analyze(y, sr, it["text"])
                reason = gate(m, it["text"], it["lang"])
                if reason is None:
                    post.encode_mp3(y, sr, outdir / f"{it['id']}.mp3")
                    rec = {"id": it["id"], "status": "ok", "attempts": att + 1 - base, "seed_next": att + 1, "metrics": m, "speaker": it["speaker"]}
                    break
            if rec is None:
                rec = {"id": it["id"], "status": "failed", "attempts": a.max_attempts, "reason": reason, "speaker": it["speaker"]}
            log.write(json.dumps(rec, ensure_ascii=False) + "\n"); log.flush(); os.fsync(log.fileno())
            n += 1
            if n % 10 == 0 or n == len(todo):
                el = time.time() - t_start
                print(f"  {n}/{len(todo)}  {el / n:.1f}s/줄  남은 약 {(len(todo) - n) * el / n / 60:.0f}분", flush=True)


if __name__ == "__main__":
    main()
