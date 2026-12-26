"""후처리: 무음 정리 + 음량 통일 + mp3 인코딩. numpy/soundfile + ffmpeg 만 사용 (유료 서비스 없음)."""
from __future__ import annotations
import subprocess, tempfile, os
from pathlib import Path
import numpy as np
from common import find_ffmpeg

TARGET_ACTIVE_DBFS = -21.0     # 발화 구간의 평균(RMS) 레벨 목표 -> 모든 대사 음량 통일
PEAK_CEIL = 0.89               # -1 dBFS
FRAME_MS = 10


def _frames_db(w, sr):
    n = max(1, int(sr * FRAME_MS / 1000))
    k = len(w) // n
    if k == 0:
        return np.array([-120.0]), n
    f = w[: k * n].reshape(k, n)
    return 20 * np.log10(np.sqrt((f ** 2).mean(axis=1)) + 1e-9), n


def clean_silence(w, sr, lead=0.06, tail=0.14, max_gap=0.35, gap_keep=0.22):
    """앞뒤 무음 제거 + 말 중간의 긴 무음(숨 고르기 이상)을 gap_keep 으로 단축."""
    w = np.asarray(w, dtype=np.float32)
    db, n = _frames_db(w, sr)
    thr = max(-52.0, db.max() - 38.0)
    active = db > thr
    if not active.any():
        return w, 0.0
    first, last = np.argmax(active), len(active) - 1 - np.argmax(active[::-1])
    out, i, gap_f = [], first, 0
    keep_gap = int(gap_keep * 1000 / FRAME_MS)
    max_gap_f = int(max_gap * 1000 / FRAME_MS)
    segs, start = [], first
    for j in range(first, last + 2):
        quiet = j > last or not active[j]
        if quiet:
            gap_f += 1
        else:
            if gap_f > max_gap_f:                      # 긴 무음: 끝점에서 자르고 새 구간 시작
                segs.append((start, j - gap_f))
                start = j
            gap_f = 0
    segs.append((start, last + 1))
    pieces = []
    for a, b in segs:
        pieces.append(w[a * n: b * n])
    glue = np.zeros(int(gap_keep * sr), dtype=np.float32)
    body = pieces[0]
    for p in pieces[1:]:
        body = np.concatenate([body, glue, p])
    pad_l = np.zeros(int(lead * sr), dtype=np.float32)
    pad_r = np.zeros(int(tail * sr), dtype=np.float32)
    y = np.concatenate([pad_l, body, pad_r])
    f = int(0.006 * sr)
    if len(y) > 2 * f:                                 # 클릭 방지 페이드
        y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y.astype(np.float32), float(db.max())


def active_db(w, sr):
    db, _ = _frames_db(w, sr)
    thr = max(-52.0, db.max() - 30.0)
    act = db[db > thr]
    if act.size == 0:
        return -120.0
    return float(10 * np.log10((10 ** (act / 10)).mean()))


def normalize(w, sr, target=TARGET_ACTIVE_DBFS):
    cur = active_db(w, sr)
    g = 10 ** ((target - cur) / 20)
    y = w * g
    pk = float(np.abs(y).max())
    if pk > PEAK_CEIL:                                 # 피크 보호 (부드러운 리미팅)
        y = np.tanh(y / pk * 1.2) / np.tanh(1.2) * PEAK_CEIL
    return y.astype(np.float32)


def process(w, sr):
    y, _ = clean_silence(w, sr)
    return normalize(y, sr)


def encode_mp3(w, sr, dst: Path, bitrate="96k", out_sr=44100):
    import soundfile as sf
    dst = Path(dst); dst.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = dst.with_suffix(".tmp.wav")
    tmp_mp3 = dst.with_suffix(".tmp.mp3")
    sf.write(str(tmp_wav), w, sr, subtype="PCM_24")
    try:
        r = subprocess.run([find_ffmpeg(), "-y", "-loglevel", "error", "-i", str(tmp_wav), "-ac", "1", "-ar", str(out_sr),
                            "-codec:a", "libmp3lame", "-b:a", bitrate, str(tmp_mp3)], capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError(r.stderr)
        os.replace(tmp_mp3, dst)                      # 완성된 파일만 최종 경로에 놓는다 (재개 안전)
    finally:
        for t in (tmp_wav, tmp_mp3):
            if t.exists():
                t.unlink()
