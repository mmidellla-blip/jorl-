"""3단계: 검토에서 고른 캐릭터별 (모델, 후보)를 고정한다. 표준 라이브러리만 사용.

  python lock.py --choices choices.json     # 미리보기 페이지의 [선택 내보내기] 결과
  python lock.py tteum=qwen:0 moroo=voxcpm:1 ...
결과: locked/<engine>/<char>.wav|json + locked/voice_lock.json
"""
import argparse, json, shutil, time
from common import OUT, LOCKED, characters, load_json, save_json

ap = argparse.ArgumentParser()
ap.add_argument("picks", nargs="*", help="char=engine:candidate")
ap.add_argument("--choices")
a = ap.parse_args()
picks = {}
if a.choices:
    for ch, v in load_json(a.choices).items():
        picks[ch] = (v["engine"], int(v.get("cand", 0)))
for p in a.picks:
    ch, rest = p.split("=")
    e, k = rest.split(":")
    picks[ch] = (e, int(k))
allc = list(characters()["characters"])
unknown = [c for c in picks if c not in allc]
if unknown:
    raise SystemExit(f"알 수 없는 캐릭터: {unknown}")
lock = load_json(LOCKED / "voice_lock.json", {})
for ch, (eng, k) in picks.items():
    src = OUT / "design" / eng / ch / f"cand{k}.wav"
    if not src.exists():
        raise SystemExit(f"후보가 없습니다: {src}")
    dst = LOCKED / eng
    dst.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst / f"{ch}.wav")
    shutil.copyfile(src.with_suffix(".json"), dst / f"{ch}.json")
    lock[ch] = {"engine": eng, "cand": k, "locked_at": time.strftime("%Y-%m-%d %H:%M:%S")}
    print(f"고정: {ch} -> {eng} cand{k}")
save_json(LOCKED / "voice_lock.json", lock)
print("미고정 캐릭터:", [c for c in allc if c not in lock] or "없음")
