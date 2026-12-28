"""전체 대사 자동 생성 (고정된 목소리 사용). 끊겨도 다시 실행하면 이어서 진행한다.

  python run_all.py [engine=qwen]

  1) batch.py        : 남은 줄 생성 (프로세스가 죽으면 최대 20번까지 자동 재시작)
  2) asr_eval.py     : 음성 인식으로 받아쓰기 -> 글자 오류율
  3) batch --redo-asr: 틀리게 읽힌 줄만 다른 시드로 다시 생성 (2회 반복)
  4) qa.py           : 누락·중복·무음·음량 검수
진행 기록: out/run_all.log
"""
import subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ENGINE = sys.argv[1] if len(sys.argv) > 1 else "qwen"
LOG = HERE / "out" / "run_all.log"


def say(msg):
    with LOG.open("a", encoding="utf8") as f:
        f.write(f"[{time.strftime('%m-%d %H:%M:%S')}] {msg}\n")


def run(env, script, *args):
    with (HERE / "out" / f"run_{script[:-3]}.log").open("a", encoding="utf8", errors="replace") as f:
        return subprocess.call([sys.executable, str(HERE / "vl.py"), env, script, *args], stdout=f, stderr=subprocess.STDOUT, cwd=str(HERE))


def batch(*extra):
    for n in range(20):
        rc = run(ENGINE, "batch.py", *extra)
        say(f"batch {' '.join(extra)} 종료코드 {rc} (시도 {n + 1})")
        if rc == 0:
            return True
        time.sleep(20)                                  # 메모리 정리 대기 후 이어서
    return False


say(f"=== 시작 ({ENGINE})")
ok = batch()
for rnd in range(2):
    say(f"받아쓰기 종료코드 {run('voxcpm', 'asr_eval.py', 'final', '--engine', ENGINE)}")
    ok = batch("--redo-asr", "0.34", "--retry-failed") and ok
say(f"받아쓰기 종료코드 {run('voxcpm', 'asr_eval.py', 'final', '--engine', ENGINE)}")
say(f"QA 종료코드 {run(ENGINE, 'qa.py', '--engine', ENGINE)}")
say("=== 완료" if ok else "=== 미완료 (다시 실행하면 이어서 진행)")
