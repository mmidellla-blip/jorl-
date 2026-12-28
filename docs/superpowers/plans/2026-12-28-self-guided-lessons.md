# 혼자 하는 수업 Implementation Plan

**Goal:** 과목 수업 전체를 음성과 손짓만으로 진행할 수 있게 하고 오프라인 재실행을 지원한다.
**Spec:** docs/superpowers/specs/2026-12-28-self-guided-lessons-design.md
**실행:** 이 세션에서 직접 구현. 배포까지 승인됨.

## Global Constraints
- 기존 저장 데이터 키와 형식을 유지한다. 확인(check) 단계의 도움은 정답을 드러내지 않으며, 드러내는 힌트는 기존 hints로 기록된다.
- 커밋에는 이번 작업 파일만 넣는다.

## Tasks
- [x] 1. `preview/tests/lesson-guide.test.cjs`: 62수업 모든 단계가 안내로 시작하고, 모든 안내에 그 과목 친구의 녹음 파일이 있으며, goal이 문장인지 검사
- [x] 2. `preview/lesson-guide.js`: `courseGuideLine(unit,phase)`, `courseGuideOpen()`, `courseGuideProgress(data)`, `courseNudgeTarget(unit,phase)`; `subject-curriculum.js`의 goal/goalCell 분리와 조사 수정
- [x] 3. `tools/voice-lab/lab/lesson_guide.py`: 대사 녹음 → 음향·받아쓰기 검사 → `preview/assets/voice/guide/`
- [x] 4. `preview/sw.js`, `preview/offline.js`, `tools/build-offline.cjs`: 오프라인. 음성 Range 요청은 206으로 응답
- [x] 5. 전 활동 화면 캡처 점검(1180×820, 430×932), 전체 회귀 검사, 배포 후 확인

## Review Focus
- 새 단계로 넘어간 직후 늦게 도착한 도움말이 새 화면에서 나오지 않는다
- 멈춤 도움은 활동당 횟수를 제한해 계속 말하지 않는다
- 말하는 도중에는 멈춤으로 세지 않는다
- 성공 직후 "다시 해 볼까요"가 나오지 않는다(낱말 조립은 finished를 저장하지 않음)
- 오프라인에서 저장된 음성이 iOS 방식의 부분 요청으로도 재생된다
