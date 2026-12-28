"""1단계: 캐릭터 목소리 설계 + 동일 대사 샘플 제작 (기존 음성/배포본은 변경하지 않음).

  design  : 캐릭터마다 설명만으로 기준 음성 후보 N개 생성   -> out/design/<engine>/<char>/candK.wav
  samples : 후보 0번(임시 고정)으로 공통 샘플 대사 합성       -> out/samples/<engine>/<char>/<id>.wav
이미 있는 결과는 건너뛰므로 중단 후 다시 실행하면 이어서 진행한다.
"""
from __future__ import annotations
import argparse, os, shutil, sys, time
from pathlib import Path
import soundfile as sf
from common import OUT, characters, save_json, load_json
import post, metrics, engines


def design(eng, chars, ncand):
    C = characters()
    for ch in chars:
        d = OUT / "design" / eng.name / ch
        for k in range(ncand):
            f = d / f"cand{k}.wav"
            if f.exists():
                continue
            t0 = time.time()
            text = C["characters"][ch]["ref_ko"]
            w, sr = eng.design(ch, "ko-KR", text, seed=1000 + 97 * k)
            y = post.process(w, sr)
            d.mkdir(parents=True, exist_ok=True)
            sf.write(str(f), y, sr)
            save_json(d / f"cand{k}.json", {"ref_text": text, "sr": sr, "seed": 1000 + 97 * k,
                                            "metrics": metrics.analyze(y, sr, text), "sec": round(time.time() - t0, 1)})
            print(f"[design {eng.name}] {ch} cand{k} {time.time() - t0:.1f}s", flush=True)


def provisional_lock(engine, chars):
    base = OUT / "provisional" / engine
    for ch in chars:
        src = OUT / "design" / engine / ch / "cand0.wav"
        if not src.exists():
            raise SystemExit(f"후보 음성이 없습니다: {src}  (design 먼저)")
        base.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, base / f"{ch}.wav")
        shutil.copyfile(src.with_suffix(".json"), base / f"{ch}.json")
    return base.parent


def samples(eng, chars):
    os.environ["VL_LOCK_DIR"] = str(provisional_lock(eng.name, chars))
    C = characters()
    lines = [("ko-KR", s) for s in C["sample_lines"]["ko"]] + [("en-US", s) for s in C["sample_lines"]["en"]]
    for ch in chars:
        d = OUT / "samples" / eng.name / ch
        for lang, s in lines:
            f = d / f"{s['id']}.wav"
            if f.exists():
                continue
            t0 = time.time()
            w, sr = eng.speak(ch, s["text"], lang)
            y = post.process(w, sr)
            d.mkdir(parents=True, exist_ok=True)
            sf.write(str(f), y, sr)
            m = metrics.analyze(y, sr, s["text"]); m["gen_sec"] = round(time.time() - t0, 1)
            save_json(d / f"{s['id']}.json", {"text": s["text"], "lang": lang, "metrics": m})
            print(f"[sample {eng.name}] {ch}/{s['id']} {m['dur']}s (생성 {m['gen_sec']}s)", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", required=True, choices=["qwen", "voxcpm"])
    ap.add_argument("stage", choices=["design", "samples", "all"])
    ap.add_argument("--chars", default="")
    ap.add_argument("--cands", type=int, default=2)
    a = ap.parse_args()
    allc = list(characters()["characters"])
    chars = a.chars.split(",") if a.chars else allc
    eng = engines.make(a.engine)
    if a.stage in ("design", "all"):
        design(eng, chars, a.cands)
    if a.stage in ("samples", "all"):
        samples(eng, chars)
