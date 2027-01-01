"""청취 없이 발음 정확도를 재는 보조 검사: 음성 인식(Whisper large-v3-turbo, 무료·로컬)으로 받아쓴 뒤
원문과의 글자 오류율(CER)을 계산한다.

  python vl.py voxcpm asr_eval.py samples            # 설계 후보 + 비교 샘플 -> out/asr_eval.json
  python vl.py voxcpm asr_eval.py final  --engine voxcpm [--dir final]   # 배치 결과 전체 -> <dir>/<engine>/asr.jsonl (재개 가능)
"""
from __future__ import annotations
import argparse, json, re, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from common import OUT, LAB, ENGINES, characters, load_json, save_json

NUM_KO = {"0": "영", "1": "일", "2": "이", "3": "삼", "4": "사", "5": "오", "6": "육", "7": "칠", "8": "팔", "9": "구"}


def norm(t: str, lang: str) -> str:
    t = t.lower()
    t = re.sub(r"[^0-9a-z가-힣]", "", t)
    return t


LETTER = {"a": "a ay eh hey", "b": "b be bee", "c": "c see sea si", "d": "d dee di", "e": "e ee eh", "f": "f ef eff", "g": "g gee jee ji",
          "h": "h aitch eich", "i": "i eye ai aye", "j": "j jay", "k": "k kay", "l": "l el ell elle", "m": "m em", "n": "n en",
          "o": "o oh", "p": "p pee pea", "q": "q cue queue kyu", "r": "r are ar", "s": "s es ess", "t": "t tee tea ti",
          "u": "u you yu", "v": "v vee vi", "w": "w doubleu doubleyou", "x": "x ex", "y": "y why wai", "z": "z zee zed"}


def score(ref_text: str, hyp_text: str, lang: str) -> float:
    """원문 대비 글자 오류율. 알파벳 한 글자는 받아쓰기가 이름 소리(see, bee...)로 나와도 정답으로 본다."""
    r, h = norm(ref_text, lang), norm(hyp_text, lang)
    if lang.startswith("en") and len(r) == 1 and h in LETTER.get(r, "").split():
        return 0.0
    return cer(r, h)


def cer(ref: str, hyp: str) -> float:
    if not ref:
        return 0.0 if not hyp else 1.0
    prev = list(range(len(hyp) + 1))
    for i, a in enumerate(ref, 1):
        cur = [i]
        for j, b in enumerate(hyp, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a != b)))
        prev = cur
    return prev[-1] / len(ref)


class ASR:
    def __init__(self, device=None):
        import torch
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        local = LAB / "models" / "whisper-large-v3-turbo"
        if not local.exists():
            from huggingface_hub import snapshot_download
            snapshot_download("openai/whisper-large-v3-turbo", local_dir=str(local),
                              allow_patterns=["*.json", "*.safetensors", "*.txt"])
        self.torch = torch
        self.dev = device or ("cuda" if torch.cuda.is_available() else "cpu")
        self.proc = WhisperProcessor.from_pretrained(str(local))
        self.model = WhisperForConditionalGeneration.from_pretrained(str(local), torch_dtype=torch.float32).to(self.dev).eval()

    def digits(self):
        """숫자가 든 토큰을 막으면 '12' 대신 소리대로(열둘/십이) 적으므로, 어떻게 읽었는지 가릴 수 있다."""
        if not hasattr(self, "_digits"):
            tok = self.proc.tokenizer
            self._digits = sorted({i for i in range(tok.vocab_size) if re.search(r"[0-9]", tok.decode([i]))}
                                  | set(self.model.generation_config.suppress_tokens or []))
        return self._digits

    def __call__(self, path, lang: str, spelled: bool = False) -> str:
        import torchaudio
        w, sr = sf.read(str(path), dtype="float32")
        if w.ndim > 1:
            w = w.mean(axis=1)
        t = self.torch.from_numpy(w)
        if sr != 16000:
            t = torchaudio.functional.resample(t, sr, 16000)
        t = self.torch.cat([self.torch.zeros(4000), t, self.torch.zeros(4000)])
        feats = self.proc(t.numpy(), sampling_rate=16000, return_tensors="pt").input_features.to(self.dev)
        with self.torch.no_grad():
            ids = self.model.generate(feats, language="ko" if lang.startswith("ko") else "en", task="transcribe",
                                      max_new_tokens=120, num_beams=1, do_sample=False,
                                      **({"suppress_tokens": self.digits()} if spelled else {}))
        return self.proc.batch_decode(ids, skip_special_tokens=True)[0].strip()


def run_samples(asr):
    C = characters()
    lines = [("ko-KR", s) for s in C["sample_lines"]["ko"]] + [("en-US", s) for s in C["sample_lines"]["en"]]
    res = {}
    for e in ENGINES:
        for ch, cv in C["characters"].items():
            r = {"cands": [], "samples": {}}
            for k in range(8):
                f = OUT / "design" / e / ch / f"cand{k}.wav"
                if f.exists():
                    hyp = asr(f, "ko")
                    r["cands"].append({"hyp": hyp, "cer": round(cer(norm(cv["ref_ko"], "ko"), norm(hyp, "ko")), 3)})
            for lang, s in lines:
                f = OUT / "samples" / e / ch / f"{s['id']}.wav"
                if f.exists():
                    hyp = asr(f, lang)
                    r["samples"][s["id"]] = {"lang": lang[:2], "ref": s["text"], "hyp": hyp,
                                             "cer": round(score(s["text"], hyp, lang), 3)}
            res[f"{e}|{ch}"] = r
            ko = [v["cer"] for v in r["samples"].values() if v["lang"] == "ko"]
            en = [v["cer"] for v in r["samples"].values() if v["lang"] == "en"]
            print(f"{e:7} {ch:6} cand CER={[c['cer'] for c in r['cands']]}  KO={np.mean(ko):.3f}  EN={np.mean(en):.3f}", flush=True)
    save_json(OUT / "asr_eval.json", res)


def run_final(asr, engine, sub):
    d = OUT / sub / engine
    items = {i["id"]: i for i in load_json(OUT / "manifest.json")}
    logp = d / "asr.jsonl"
    done = {}
    if logp.exists():
        for ln in logp.read_text(encoding="utf8").splitlines():
            try:
                r = json.loads(ln); done[r["id"]] = r.get("mtime")
            except Exception:
                pass
    # 파일이 다시 생성됐으면(수정 시각이 다르면) 다시 받아쓴다
    files = sorted(p for p in d.glob("*.mp3") if p.stem in items and done.get(p.stem) != int(p.stat().st_mtime))
    print(f"받아쓰기 대상 {len(files)}개", flush=True)
    with logp.open("a", encoding="utf8") as log:
        for n, p in enumerate(files, 1):
            it = items[p.stem]
            hyp = asr(p, it["lang"])
            c = score(it["text"], hyp, it["lang"])
            log.write(json.dumps({"id": p.stem, "cer": round(c, 3), "hyp": hyp, "mtime": int(p.stat().st_mtime)}, ensure_ascii=False) + "\n"); log.flush()
            if n % 100 == 0:
                print(f"  {n}/{len(files)}", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["samples", "final"])
    ap.add_argument("--engine", default="voxcpm")
    ap.add_argument("--dir", default="final")
    a = ap.parse_args()
    asr = ASR()
    if a.mode == "samples":
        run_samples(asr)
    else:
        run_final(asr, a.engine, a.dir)
