# Product quality notes

2026-12-27 업데이트: 기존 내부 점수표는 폐기했습니다. 최신 비교·쓰기 개선·검증 범위·남은 출시 조건은 [COMMERCIAL-REVIEW.md](COMMERCIAL-REVIEW.md)에 정리합니다. 아래 내용은 과거 구현 기록이며 상업 품질의 증명이 아닙니다.

## V7 product preflight — 2026-12-24

## Market comparison and design decision
- [Khan Academy Kids](https://www.khanacademy.org/kids/pricing): 4,000+ activities free to families. Competing by adding repeated worksheet/word-card volume is not a defensible paid proposition.
- [Sago Mini School](https://help.sagomini.com/article/414-what-is-sago-mini-school): subscription product with 300+ activities, 30+ topics for ages 2–5. Lesson variety, natural child-driven themes and ease of interaction matter, alongside a strong parent experience.
- [Pok Pok](https://playpokpok.com/faqs/): subscription playroom for ages 2–7, with open-ended toys and no single winning condition. Emphasize actual creation and repeatable alternative outcomes, not repetitive rewards and scores.
- [Duolingo ABC](https://abc.duolingo.com/how-we-teach): illustrated interactive stories and small, teachable reading interactions. Keep explicit skill practice available as a separate library, not the dominant paid experience.

V7 makes **12 genuinely different play projects** the main entry point. Each has its own scene art, concrete manipulation, local result, reflection and offline transfer. Previous 144 activities remain as supplementary practice; intentional repetition for language reinforcement is not counted as novel content. These are design comparisons, not an efficacy ranking or a claim of actual competitive superiority.

## 출시 판단 기준 개정 — 2026-12-27

이전에 사용한 내부 숫자 점수와 통과 기준은 폐기합니다. 기술 검사 결과만으로 상업화 준비도를 점수화할 근거가 없으며, 조엘의 실제 사용에서도 흐름·가독성·활동 연결의 문제가 관찰됐습니다.

최신 비교 근거, 직접 쓰기 구현, 검사 범위와 출시 전에 남은 조건은 [COMMERCIAL-REVIEW.md](COMMERCIAL-REVIEW.md)에 정리합니다. 유료 출시 준비가 끝났다고 평가하지 않습니다.

## Explicit remaining validation
Actual iPhone Safari/in-app browser audio and touch; child-directed navigation without caregiver support; delayed retention; repeat play over several days; willingness to pay, consented parent interviews and privacy review prior to paid commercial launch. Existing recordings are used for relevant short English/Korean cues; unrecorded full sentences may depend on the browser's existing speech facility. No unrelated ad trackers, billing or collection of children’s information has been added.

### Live release verification (follow-up)
Opened the deployed chapter map, made and predicted a flower/shape pattern, connected a custom constellation, built/tested a shelter, and confirmed the gallery renders their recorded outputs. Identified overlarge navigation SVG and excessively tall banner on the actual page, then constrained them in V7.1 and repeated the automated tests. Physical iPhone testing and independent child/parent product validation remain unverified.

## V11 market-oriented release gate (not a market score)
- Product direction compared with [Pok Pok](https://playpokpok.com/faqs/), [Sago Mini School](https://help.sagomini.com/article/414-what-is-sago-mini-school), [Khan Academy Kids](https://www.khanacademy.org/kids/pricing), and [Wink](https://www.danbiedu.co.kr/faq/wink/): favor actual child-created artifacts, multiple outcomes, and real-world play rather than competing on worksheet volume. These are public product descriptions, not a direct controlled comparison of outcomes.
- Four fully interactive authoring environments, separate interactions and actual stored work. Twelve age-specific UI callback runs plus six solvability checks, and existing 12-project/144-activity regression suite. No fabricated developmental scores.
- Outstanding market gates: consistent character voice across every activity; physical-device touch and audio; independent child usability, repeat sessions, sustained curriculum and parent willingness to pay. Do not translate the prior 92/100 technical preflight into an actual commercial-quality or educational-effectiveness score.

## V12 non-audio quality gate
- Scope: learning content, visual and interaction experiences, product navigation, progress, parent observations, offline extension. Audio unchanged per creator request.
- Interactive logic: original 36 project age paths, 12 alternate-outcome tests, six invalid cases; additional 36 new-condition UI callback runs; four creative worlds × three ages; 144 original practice activity factories. Daily status requires same date, same age and matching real work. Side-by-side comparison rejects duplicate artifacts. Seven-day report shows actual logged counts, not a developmental score.
- Art direction: 20 original color-specific toy sprites, six distinct Dungi emotion sprites, composited animated story scene. No change to root application.
- Product-market superiority is not established by automated tests. Validate on real iPhone/Android/tablet and with preschoolers using independent sessions, observe self-start and replay, measure errors and actual retention, and compare parent willingness to pay against a paid competitor. No 100-point market claim without that evidence.

### v13 실제 사용자 피드백
조엘의 태블릿 사용 중 화면 이동, 방향 카드 혼란, 글꼴 가독성, 메뉴 탐색으로 인한 집중 저하, 음성 오류 안내가 그림 도구를 가리는 문제가 관찰되었습니다. 이 관찰을 기준으로 집중 모드 및 시범 애니메이션, 경로 미리 보기, 글꼴 변경, 고정 학습 화면, 음성 실패 시 비차단 처리로 개선했습니다. 해당 태블릿에서 재사용 후 확인하기 전에는 완전 해결이나 학습 효과를 주장하지 않습니다.
