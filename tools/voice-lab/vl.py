"""런처: 모델별 가상환경의 파이썬으로 lab/ 스크립트를 실행한다.

  python vl.py qwen   design.py all            # == envs/qwen3 의 파이썬으로 실행
  python vl.py voxcpm batch.py --limit 20
  python vl.py any    qa.py --engine qwen      # 표준 라이브러리 기반 도구는 아무 파이썬이나 가능
"""
import os, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ENVS = {"qwen": "qwen3", "voxcpm": "voxcpm"}


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    which, script, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    if which in ENVS:
        py = HERE / "envs" / ENVS[which] / "Scripts" / "python.exe"
        if script in ("design.py", "batch.py"):
            rest = ["--engine", which] + rest if "--engine" not in rest else rest
    else:
        py = Path(sys.executable)
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1", HF_HUB_DISABLE_TELEMETRY="1",
               PYTHONPATH=str(HERE / "lab"))
    sys.exit(subprocess.call([str(py), "-X", "utf8", str(HERE / "lab" / script), *rest], env=env, cwd=str(HERE)))


if __name__ == "__main__":
    main()
