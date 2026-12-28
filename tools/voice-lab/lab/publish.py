"""5단계(검토·승인 후에만): 새 음성을 '스테이징 폴더'에 기존 파일명 그대로 배치한다.

  - out/APPROVED.txt 가 없으면 아무것도 하지 않는다 (샘플 검토 전 보호).
  - 기존 voice/, preview/assets/voice/ 는 절대 직접 수정하지 않는다. out/publish/ 아래에 같은 상대 경로로 만들고
    복사 명령 안내만 출력한다. 적용 전 git commit 으로 현재 상태를 보존하세요.
"""
import argparse, shutil, sys
from common import OUT, REPO, load_json

ap = argparse.ArgumentParser(); ap.add_argument("--engine", required=True); a = ap.parse_args()
if not (OUT / "APPROVED.txt").exists():
    sys.exit("[중단] out/APPROVED.txt 가 없습니다. 샘플 검토와 QA 통과 후, 이 파일을 직접 만들어야 진행됩니다.")
items = load_json(OUT / "manifest.json")
src, dst = OUT / "final" / a.engine, OUT / "publish"
n = miss = 0
for i in items:
    f = src / f"{i['id']}.mp3"
    if not f.exists():
        miss += 1; continue
    t = dst / i["legacy"]; t.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(f, t); n += 1
print(f"스테이징 {n}개, 누락 {miss}개 -> {dst}")
print("적용(직접 확인 후): 원본을 커밋/백업한 다음 out/publish 의 voice/, preview/assets/voice/ 를 저장소 루트에 덮어쓰세요.")
