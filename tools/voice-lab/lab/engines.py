"""두 모델의 통합 어댑터. 각자의 가상환경에서만 import 된다 (qwen -> envs/qwen3, voxcpm -> envs/voxcpm).

공통 흐름 (캐릭터 일관성 확보)
  1) design(): 텍스트 설명만으로 목소리를 '설계'해 짧은 기준 음성(reference)을 만든다.  <- 실제 아이 녹음 없음
  2) 검토 후 고른 기준 음성을 locked/<engine>/<char>.wav 로 고정한다.
  3) speak(): 모든 대사를 고정된 기준 음성의 음색으로 합성한다 (매번 같은 목소리).
"""
from __future__ import annotations
import hashlib, os, sys
from pathlib import Path
import numpy as np
from common import LAB, LOCKED, characters, lang_name, tts_text, load_json


def lock_dir() -> Path:
    """고정 음성 폴더. 검토 전 시안은 VL_LOCK_DIR 로 임시 폴더를 가리킨다."""
    return Path(os.environ.get("VL_LOCK_DIR") or LOCKED)

MODELS = LAB / "models"


def _seed_for(text: str, extra: int = 0) -> int:
    return (int(hashlib.sha1(text.encode("utf8")).hexdigest()[:8], 16) + extra) % (2**31 - 1)


def _device():
    import torch
    if torch.cuda.is_available():                     # ROCm 빌드도 cuda API 로 노출된다
        return "cuda:0", torch.bfloat16
    print("[경고] GPU 를 찾지 못해 CPU 로 실행합니다 (매우 느림).", file=sys.stderr)
    return "cpu", torch.float32


def _to_mono(w) -> np.ndarray:
    w = np.asarray(w, dtype=np.float32)
    if w.ndim > 1:
        w = w.mean(axis=0 if w.shape[0] < w.shape[-1] else -1)
    return w


def persona(char: str, lang: str) -> str:
    c = characters()
    return (c["common_ko"] + " " + c["characters"][char]["ko"]) if lang.startswith("ko") else \
           (c["common_en"] + " " + c["characters"][char]["en"])


class Qwen:
    name = "qwen"
    design_repo = "Qwen3-TTS-12Hz-1.7B-VoiceDesign"
    clone_repo = "Qwen3-TTS-12Hz-1.7B-Base"

    def __init__(self):
        self._design = self._clone = None
        self._prompts = {}

    def _load(self, repo):
        import torch
        from qwen_tts import Qwen3TTSModel
        dev, dt = _device()
        path = MODELS / repo
        return Qwen3TTSModel.from_pretrained(str(path if path.exists() else f"Qwen/{repo}"),
                                             device_map=dev, dtype=dt, attn_implementation="sdpa")

    def design(self, char, lang, text, seed):
        import torch
        if self._design is None:
            self._clone = None; self._free()
            self._design = self._load(self.design_repo)
        torch.manual_seed(seed)
        wavs, sr = self._design.generate_voice_design(text=text, language=lang_name(lang), instruct=persona(char, lang))
        return _to_mono(wavs[0]), int(sr)

    def _clone_model(self):
        if self._clone is None:
            self._design = None; self._free()
            self._clone = self._load(self.clone_repo)
        return self._clone

    @staticmethod
    def _free():
        import gc, torch
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()

    def _prompt(self, char, lang):
        import soundfile as sf
        key = (char, lang[:2])
        if key not in self._prompts:
            ref = lock_dir() / self.name / f"{char}.wav"
            meta = load_json(lock_dir() / self.name / f"{char}.json")
            if not ref.exists():
                raise SystemExit(f"[오류] 고정된 기준 음성이 없습니다: {ref}  (먼저 lock 단계를 실행하세요)")
            wav, sr = sf.read(str(ref), dtype="float32")
            m = self._clone_model()
            # 한국어: 기준 음성 이어 말하기(ICL)로 최대 유사도 / 영어: 음색 벡터만 사용해 한국어 억양 전이를 방지
            self._prompts[key] = m.create_voice_clone_prompt(
                ref_audio=(_to_mono(wav), sr), ref_text=meta["ref_text"], x_vector_only_mode=not lang.startswith("ko"))
        return self._prompts[key]

    def speak(self, char, text, lang, emotion=None, attempt=0):
        import torch
        m = self._clone_model()
        p = self._prompt(char, lang)
        t = tts_text(text, lang)
        torch.manual_seed(_seed_for(f"{char}|{t}", attempt))
        wavs, sr = m.generate_voice_clone(text=t, language=lang_name(lang), voice_clone_prompt=p)
        return _to_mono(wavs[0]), int(sr)


class VoxCPM2:
    name = "voxcpm"

    def __init__(self):
        self._m = None

    def _model(self):
        if self._m is None:
            import safetensors.torch as _st

            def _load_file(path, device="cpu"):
                """safetensors 의 mmap 로더는 Windows+ROCm 에서 접근 위반, 통째 읽기는 RAM 을 2배로 써서 불안정
                -> 헤더를 직접 읽고 텐서를 하나씩 파일에서 읽는다 (추가 메모리 없음)."""
                import json, struct, numpy as np, torch
                np_t = {"BF16": np.int16, "F16": np.float16, "F32": np.float32, "F64": np.float64, "I64": np.int64,
                        "I32": np.int32, "I16": np.int16, "I8": np.int8, "U8": np.uint8, "BOOL": np.bool_}
                out = {}
                with open(path, "rb") as fh:
                    n = struct.unpack("<Q", fh.read(8))[0]
                    head = json.loads(fh.read(n))
                    base = 8 + n
                    for k, v in head.items():
                        if k == "__metadata__":
                            continue
                        dt = np.dtype(np_t[v["dtype"]])
                        a0, b0 = v["data_offsets"]
                        fh.seek(base + a0)
                        arr = np.fromfile(fh, dtype=dt, count=(b0 - a0) // dt.itemsize)
                        t = torch.from_numpy(arr)
                        if v["dtype"] == "BF16":
                            t = t.view(torch.bfloat16)
                        out[k] = t.reshape(v["shape"])
                return out
            _st.load_file = _load_file
            from voxcpm import VoxCPM
            path = MODELS / "VoxCPM2"
            self._m = VoxCPM.from_pretrained(str(path if path.exists() else "openbmb/VoxCPM2"), load_denoiser=False, optimize=False)
        return self._m

    def design(self, char, lang, text, seed):
        m = self._model()
        c = characters()
        # VoxCPM2 는 "(음성 설명)문장" 형식의 voice design 을 지원한다
        desc = c["characters"][char]["en" if not lang.startswith("ko") else "ko"]
        import torch; torch.manual_seed(seed)
        wav = m.generate(text=f"({desc}){text}", cfg_value=2.0, inference_timesteps=10)
        return _to_mono(wav), int(m.tts_model.sample_rate)

    def speak(self, char, text, lang, emotion=None, attempt=0):
        m = self._model()
        ref = lock_dir() / self.name / f"{char}.wav"
        meta = load_json(lock_dir() / self.name / f"{char}.json")
        if not ref.exists():
            raise SystemExit(f"[오류] 고정된 기준 음성이 없습니다: {ref}  (먼저 lock 단계를 실행하세요)")
        t = tts_text(text, lang)
        style = emotion or ("excited, lively" if t.endswith("!") else "curious, bright" if t.endswith("?") else "natural, warm")
        import torch; torch.manual_seed(_seed_for(f"{char}|{t}", attempt))
        kw = dict(cfg_value=2.0, inference_timesteps=10, reference_wav_path=str(ref))
        if lang.startswith("ko"):                      # 한국어: 기준 음성 이어 말하기(ultimate cloning)
            kw.update(prompt_wav_path=str(ref), prompt_text=meta["ref_text"])
            text_in = t
        else:                                          # 영어: 음색만 복제, 스타일 지시로 생동감 부여
            text_in = f"({style}){t}"
        wav = m.generate(text=text_in, **kw)
        return _to_mono(wav), int(m.tts_model.sample_rate)


def make(engine: str):
    return {"qwen": Qwen, "voxcpm": VoxCPM2}[engine]()
