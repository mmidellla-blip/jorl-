# 한글 완성과 새 놀이 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 한글 53 → 100수업과 끌어 맞추기·숨은 글자 찾기·동화 읽기·반응하는 친구를 넣고 배포한다.

**Architecture:** 내용은 `hangul-reading.js`, 놀이는 `play-activities.js`에 두고 기존 수업 실행기(`courseRun`)가 부른다. 안내 대사는 `COURSE_GUIDE` 한 곳, 녹음은 `courseGuideScript()` → `lesson_guide.py`.

**Tech Stack:** 브라우저 JS(빌드 없음), Node 검사, 로컬 Qwen3 TTS + Whisper.

**Spec:** docs/superpowers/specs/2026-12-29-hangul-complete-design.md

## Global Constraints
- 기존 수업 id·단계 이름(learn/practice/write/check)·기록 형식은 바꾸지 않는다. 옛 임시 저장값으로도 열린다.
- 새 문장·동화에 겹받침을 쓰지 않는다. 받침소리 7가지를 모두 다룬다.
- 모든 말은 녹음 음원. 확인 문제는 정답을 말하거나 가리키지 않는다.
- 새 프로그램 설치 없음. 움직임 줄이기 설정을 따른다.

## Review Focus
- 업데이트 전에 하던 자모·글자 만들기 수업을 이어서 열 때(옛 draft) 깨지지 않는다.
- 조각을 빈 곳에 놓거나 끌다가 취소되면 제자리로 돌아온다.
- 같은 조각을 두 번 눌러도 한 번만 놓인다. 틀린 조각은 돌아오고 맞은 조각은 남는다.
- 동화를 빨리 넘기면 앞쪽 소리와 강조가 멈춘다.
- 이미 53개를 끝낸 아이는 다음 수업으로 받침 1번을 추천받는다.

### Task 1: 내용과 안내 대사
**Files:** Create `preview/hangul-reading.js`; Modify `subject-curriculum.js`, `lesson-guide.js`, `index.html`; Test `preview/tests/hangul-reading.test.cjs`
**Produces:** 단위 type `batchim`(letter, base, final, word) · `spell`(word, near) · `ksentence`(sentence, pair, others) · `story`(pages, question, answer, others)
- [ ] 검사: 한글 100수업, 새 단계별 12/20/10/5, 받침소리 7가지, 겹받침 없음, 동화 6쪽
- [ ] 구현 후 통과 확인
- [ ] 대사 목록을 뽑아 녹음 시작(가장 오래 걸림)

### Task 2: 놀이
**Files:** Create `preview/play-activities.js`, `preview/play-activities.css`; Modify `lesson-guide.js`, `handwriting.js`
**Produces:** `courseDragQuestion(unit,phase)`, `courseDrag(unit,phase,done,back,draft,persist)`, `courseFindQuestion(unit)`, `courseFind(...)`, `courseStory(...)`, `courseBuddy('happy'|'puzzled'|'wave')`
- [ ] 검사: 137→184수업 × 3연령 완주, Review Focus 다섯 가지, 손 안내만 따라 완료
- [ ] 구현 후 통과 확인

### Task 3: 그림과 녹음
**Files:** Create `preview/assets/story/*.webp`; Modify `preview/assets/voice/guide/`
- [ ] 받아쓰기로 확인한 녹음만 적용. 모든 대사에 음원이 있는지 검사

### Task 4: 화면 점검과 배포
- [ ] 태블릿·휴대폰 크기 실제 Chrome 점검, 실제 끌기 조작 점검, 화면을 눈으로 확인
- [ ] `node tools/build-offline.cjs`, 전체 검사, README 갱신, 커밋, push, 실제 사이트 확인
