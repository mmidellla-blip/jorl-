# voice-lab — 우리 집 놀이터 캐릭터 음성 제작

실제 아이 녹음 없이 텍스트 설명만으로 일곱 캐릭터(틈이·모루·반디·둥이·잇이·푸루·포개)의 목소리를 설계하고,
고른 목소리로 기존 전체 대사(한국어 + 영어 학습 음성)를 다시 합성한다. 모두 이 PC에서 무료로 실행되며
유료 API·업로드는 없다. **검토·승인 전에는 기존 `voice/`, `preview/assets/voice/`, 배포본을 건드리지 않는다.**
모든 생성물은 `out/` 아래에만 쌓인다.

| 모델 | 가상환경 | 용도 |
|---|---|---|
| Qwen3-TTS 1.7B (VoiceDesign + Base) | `envs/qwen3` | 설명으로 목소리 설계 → Base 모델로 그 음색 복제 |
| VoxCPM2 | `envs/voxcpm` | `(설명)문장` 방식 설계 → 기준 음성 복제 |

`envs/`, `models/`, `out/`은 용량이 커서 git에서 제외된다. 모델 재다운로드: `python vl.py qwen download_models.py qwen-design qwen-base`, `python vl.py voxcpm download_models.py voxcpm`.

## 순서

모든 명령은 `tools/voice-lab`에서 실행한다. `vl.py`가 모델별 가상환경의 파이썬을 골라 준다.

```
# 1) 목소리 설계 + 동일 대사 샘플 (중단돼도 같은 명령으로 이어서 진행)
python vl.py qwen   design.py all
python vl.py voxcpm design.py all

# 2) 비교 페이지 만들기 → out/preview/index.html 을 브라우저로 열어 듣고 평가
python vl.py any build_preview.py

# 3) 캐릭터별 목소리 고정 (페이지의 [선택 내보내기] 파일, 또는 직접 지정)
python vl.py any lock.py --choices choices.json
python vl.py any lock.py tteum=qwen:0 moroo=voxcpm:1

# 4) 전체 대사 배치 생성 → out/final/<engine>/<id>.mp3
python vl.py any  manifest.py                 # 대사 목록 갱신 (casting.json 수정 후)
python vl.py qwen batch.py                    # 해당 모델로 고정된 캐릭터가 대상
python vl.py qwen batch.py --speaker bandi --lang en --limit 50
python vl.py qwen batch.py --retry-failed

# 5) 검수: 누락·중복·무음·음량 편차·길이 이상
python vl.py qwen qa.py --engine qwen

# 6) 승인 후에만: out/APPROVED.txt 를 직접 만든 뒤 스테이징
python vl.py any publish.py --engine qwen
```

고정 전에 배치를 소량 시험하려면 `--trial`(후보 0번 임시 사용, 결과는 `out/trial`): `python vl.py qwen batch.py --trial --limit 20`, 검수는 `qa.py --engine qwen --dir trial`.

## 동작 요약

- **캐릭터 일관성**: 캐릭터마다 기준 음성 하나(`locked/<engine>/<char>.wav`)를 고정하고 모든 대사를 그 음색으로 합성한다. 시드는 문장에서 계산하므로 같은 입력은 같은 결과가 나온다.
- **음량 통일·무음 정리** (`post.py`): 앞뒤 무음 제거, 0.35초 넘는 중간 무음 단축, 발화 구간 평균 −21 dBFS, 피크 −1 dBFS.
- **품질 게이트** (`batch.py`): 무음·클리핑·비정상 길이/말속도면 시드를 바꿔 최대 3회 재시도, 실패는 `failed`로 기록.
- **재개**: `out/final/<engine>/state.jsonl`에 한 줄씩 기록한다. 끊겨도 같은 명령을 다시 실행하면 남은 것만 생성한다. Ctrl+C는 현재 줄을 마치고 멈춘다.
- **배역** (`casting.json`): 어떤 대사를 누가 읽을지 정하는 규칙. 고친 뒤 `manifest.py`를 다시 실행한다.
- **스테이징** (`publish.py`): `out/publish/`에 기존 파일명으로 배치만 한다. 저장소에 덮어쓰는 것은 직접 확인한 뒤 수동으로 한다.

## 이 PC에서의 주의점

- GPU는 AMD Radeon RX 7600 XT(ROCm 빌드 PyTorch)이다. 두 모델을 동시에 돌리면 메모리가 부족해지므로 한 번에 하나만 실행한다.
- VoxCPM2는 `safetensors`의 mmap 로더가 접근 위반을 내서 파일을 통째로 읽어 로드한다(`engines.py`). 로딩 순간 여유 RAM이 10GB쯤 필요하다. `MemoryError`가 나면 남아 있는 python 프로세스를 정리하고 다시 실행한다.
- C: 드라이브 여유 공간이 적다. 전체 배치(2,775줄) 전에 공간을 확인한다.
