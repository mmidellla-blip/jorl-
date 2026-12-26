"""기존 전체 대사 목록(manifest) 생성. 읽기 전용 — 기존 음성 파일은 건드리지 않는다.

출처
  1) voice/index.json            : "언어|문장" -> 기존 mp3   (한국어 + 영어 학습 음성)
  2) preview/app.js CHARACTER_AUDIO : 틈이 안내/프로젝트 문장 -> preview/assets/voice/*.mp3
결과: out/manifest.json  (문장마다 고유 id, 언어, 담당 캐릭터, 기존 파일 경로)
"""
import json, re, sys
from collections import Counter
from common import REPO, OUT, LAB, load_json, save_json, line_id


def cast(lang, text, casting):
    if text in casting.get("overrides", {}):
        return casting["overrides"][text], "override"
    for r in casting["rules"]:
        if r["lang"] == lang and re.search(r["regex"], text):
            return r["speaker"], r["why"]
    return casting["default"], "default"


def build():
    casting = load_json(LAB / "casting.json")
    idx = load_json(REPO / "voice" / "index.json")
    items, seen = [], set()
    for key, f in idx.items():
        lang, text = key.split("|", 1)
        if (lang, text) in seen:
            continue
        seen.add((lang, text))
        sp, why = cast(lang, text, casting)
        items.append({"id": line_id(lang, text), "lang": lang, "text": text, "speaker": sp, "why": why,
                      "legacy": f"voice/{f}", "group": "voice-index"})
    app = (REPO / "preview" / "app.js").read_text(encoding="utf8")
    m = re.search(r"const CHARACTER_AUDIO=(\{[^\n]*?\})[;\r\n]", app)
    if m:
        for text, f in json.loads(m.group(1)).items():
            t = text if text[-1] in ".!?" else text + "."
            items.append({"id": line_id("ko-KR", t), "lang": "ko-KR", "text": t, "speaker": "tteum",
                          "why": "틈이 안내 음원", "legacy": f"preview/assets/voice/{f}", "group": "character-audio"})
    # id 충돌(동일 문장 두 출처) 방지
    ids = Counter(i["id"] for i in items)
    items = [i for i in items if ids[i["id"]] == 1 or i["group"] == "voice-index"]
    save_json(OUT / "manifest.json", items)
    return items


if __name__ == "__main__":
    items = build()
    print(f"manifest: {len(items)}줄")
    print("언어:", dict(Counter(i["lang"] for i in items)))
    print("캐릭터:", dict(Counter(i["speaker"] for i in items)))
