# Product quality notes

2026-12-26 업데이트: 최신 비교와 변경 사항은 [MARKET-COMPARISON.md](MARKET-COMPARISON.md)에 기록합니다. 아래 V7의 내부 점수는 당시 기술 점검의 역사 기록이며, 현재 제품의 상업 품질이나 시중 제품 대비 우위를 의미하지 않습니다. 이번 개정에서는 아이의 직접 조작, 들은 말과 선택의 연결, 선택에 따라 달라지는 결과, 실제 시도 기록을 개선했습니다. 새 상업 품질 점수를 만들지 않습니다.

## V7 product preflight — 2026-12-24

## Market comparison and design decision
- [Khan Academy Kids](https://www.khanacademy.org/kids/pricing): 4,000+ activities free to families. Competing by adding repeated worksheet/word-card volume is not a defensible paid proposition.
- [Sago Mini School](https://help.sagomini.com/article/414-what-is-sago-mini-school): subscription product with 300+ activities, 30+ topics for ages 2–5. Lesson variety, natural child-driven themes and ease of interaction matter, alongside a strong parent experience.
- [Pok Pok](https://playpokpok.com/faqs/): subscription playroom for ages 2–7, with open-ended toys and no single winning condition. Emphasize actual creation and repeatable alternative outcomes, not repetitive rewards and scores.
- [Duolingo ABC](https://abc.duolingo.com/how-we-teach): illustrated interactive stories and small, teachable reading interactions. Keep explicit skill practice available as a separate library, not the dominant paid experience.

V7 makes **12 genuinely different play projects** the main entry point. Each has its own scene art, concrete manipulation, local result, reflection and offline transfer. Previous 144 activities remain as supplementary practice; intentional repetition for language reinforcement is not counted as novel content. These are design comparisons, not an efficacy ranking or a claim of actual competitive superiority.

## Internal release gate (92/100)
This is explicitly an **internal product-design and technical preflight**, not a standardized educational assessment, child-tested score or purchase-intent measurement. Threshold: >90. Inspect the recorded tests in `tests/`.

| Area | Points | Evidence |
|---|---:|---|
| Content variety | 25/25 | 12 distinct interactive mechanics; 12 unique visually inspected chapter scenes; every project repeated at the same age with a different actual result. |
| Learning structure | 20/20 | 36 age-labelled project completion paths (12 × ages 3,4,5) exercised; all include age-appropriate opening choices/constraints, reflection, offline extension; no creativity score presented to children. |
| Interaction experience | 17/20 | 48 simulated interaction-and-result trials; six invalid/incomplete interactions fail safely; child-controlled play/exit/reset; responsive layout and large touch controls implemented. 3 points withheld for physical device observation. |
| Parent product value | 13/15 | Visual result gallery, actual project observations and per-age project record, parent report and local JSON export path. 2 withheld because real-device export had not been directly verified. |
| Reliability and assets | 17/20 | All 144 existing learning factories generate without error; nine previous activity types preserved; JS syntax passes; 13 chapter/gallery WebP assets verified (~812 KiB). Existing recorded audio clips reused for relevant short guidance. 3 withheld because full natural narration and actual iPhone audio quality are unverified. |
| **Total** | **92/100** | Preflight passes. |

Tests: `node preview/tests/journey.test.cjs`; `node preview/tests/legacy.test.cjs`. The interaction double runs actual game functions and DOM event callbacks, not a real browser or child. Visual art reviewed independently. The test suite does not prove product-market fit, developmental efficacy, or household willingness to pay.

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
