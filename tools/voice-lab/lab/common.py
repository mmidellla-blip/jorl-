"""공통 유틸 (표준 라이브러리 + numpy/soundfile 만 사용)."""
from __future__ import annotations
import hashlib, json, re, subprocess, sys
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent          # tools/voice-lab
REPO = LAB.parent.parent                              # 저장소 루트
OUT = LAB / "out"                                     # 모든 생성물 (기존 음성/배포본과 분리)
LOCKED = LAB / "locked"                               # 확정된 캐릭터 기준 음성
ENGINES = ("qwen", "voxcpm")


def load_json(p: Path, default=None):
    try:
        return json.loads(Path(p).read_text(encoding="utf8"))
    except FileNotFoundError:
        return default


def save_json(p: Path, obj) -> None:
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf8")
    tmp.replace(p)                                    # 원자적 교체: 중단돼도 파일이 깨지지 않음


def characters():
    return load_json(LAB / "characters.json")


def find_ffmpeg() -> str:
    cands = list((REPO / "tools" / "hybrid-film" / "local" / "ffmpeg").glob("*/bin/ffmpeg.exe"))
    if cands:
        return str(cands[0])
    return "ffmpeg"


def line_id(lang: str, text: str) -> str:
    return hashlib.sha1(f"{lang}|{text}".encode("utf8")).hexdigest()[:12]


def lang_name(lang: str) -> str:
    return "Korean" if lang.startswith("ko") else "English"


def tts_text(text: str, lang: str) -> str:
    """합성 입력 정리: 매우 짧은 조각이 잘리거나 웅얼거리지 않게 약하게 보정."""
    t = text.strip()
    t = t.replace("…", "...")
    t = re.sub(r"\s+", " ", t)
    if lang.startswith("en") and re.fullmatch(r"[A-Za-z]!?", t):      # 알파벳 한 글자
        t = f"{t[0].upper()}!" if "!" in t else f"{t[0].upper()}."
    if t and t[-1] not in ".!?,~…\"'":
        t += "."
    return t
