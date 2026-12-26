"""객관 지표 (청취 평가를 돕는 참고용). 기계음/과한 피치 변조 의심 신호도 표시한다."""
from __future__ import annotations
import numpy as np
import post


def f0_track(w, sr, fmin=90, fmax=520):
    """간단한 자기상관 F0 추정 (유성음 프레임만)."""
    hop, win = int(sr * 0.010), int(sr * 0.040)
    lo, hi = int(sr / fmax), int(sr / fmin)
    out = []
    thr = post.active_db(w, sr) - 12
    for s in range(0, len(w) - win - hi, hop):
        x = w[s: s + win + hi]
        seg = x[:win]
        if 20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9) < thr:
            continue
        seg = seg - seg.mean()
        ac = np.correlate(x - x.mean(), seg, mode="valid")[: hi + 1]
        if ac[0] <= 0:
            continue
        k = lo + int(np.argmax(ac[lo: hi + 1]))
        if ac[k] / ac[0] > 0.45:
            out.append(sr / k)
    return np.array(out)


def analyze(w, sr, text=""):
    w = np.asarray(w, dtype=np.float32)
    dur = len(w) / sr
    db, _ = post._frames_db(w, sr)
    speech = float((db > max(-52, db.max() - 30)).mean() * len(db) * post.FRAME_MS / 1000)
    syl = sum(1 for ch in text if "가" <= ch <= "힣") or sum(1 for ch in text if ch.isalpha()) / 2.5
    f0 = f0_track(w, sr)
    spec = np.abs(np.fft.rfft(w[: sr * 4] * np.hanning(min(len(w), sr * 4))))
    freqs = np.fft.rfftfreq(min(len(w), sr * 4), 1 / sr)
    cen = float((spec * freqs).sum() / (spec.sum() + 1e-9))
    return {
        "dur": round(dur, 3), "speech_dur": round(speech, 3),
        "syl_per_sec": round(syl / speech, 2) if speech > 0.05 and syl else None,
        "active_db": round(post.active_db(w, sr), 1), "peak": round(float(np.abs(w).max()), 3),
        "f0_med": round(float(np.median(f0)), 1) if len(f0) > 5 else None,
        "f0_range": round(float(np.percentile(f0, 90) - np.percentile(f0, 10)), 1) if len(f0) > 5 else None,
        "centroid": round(cen, 0),
        "clip": bool(np.abs(w).max() >= 0.999),
    }
