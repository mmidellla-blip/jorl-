"""공식 모델 가중치를 무료로 내려받는다 (Hugging Face 공개 저장소, 로그인/결제 불필요).

  qwen-design : Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign   (~4.2GB)  목소리 '설계'용
  qwen-base   : Qwen/Qwen3-TTS-12Hz-1.7B-Base          (~4.2GB)  고정 음성으로 전체 대사 합성
  voxcpm      : openbmb/VoxCPM2                         (~4.6GB)
  remove NAME : 내려받은 모델 삭제 (디스크 부족 시. 다시 받으면 복구됨)
"""
import shutil, sys
from pathlib import Path
from common import LAB

M = {"qwen-design": ("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", "Qwen3-TTS-12Hz-1.7B-VoiceDesign"),
     "qwen-base": ("Qwen/Qwen3-TTS-12Hz-1.7B-Base", "Qwen3-TTS-12Hz-1.7B-Base"),
     "voxcpm": ("openbmb/VoxCPM2", "VoxCPM2")}

if len(sys.argv) >= 3 and sys.argv[1] == "remove":
    d = LAB / "models" / M[sys.argv[2]][1]
    shutil.rmtree(d, ignore_errors=True)
    print("삭제:", d)
    sys.exit()
from huggingface_hub import snapshot_download
for name in sys.argv[1:]:
    repo, folder = M[name]
    dst = LAB / "models" / folder
    print(f"[{name}] {repo} -> {dst}", flush=True)
    snapshot_download(repo_id=repo, local_dir=str(dst))
    print(f"[{name}] 완료", flush=True)
