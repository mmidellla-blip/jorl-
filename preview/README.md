# 우리 집 놀이터 — 상용 디자인 미리보기

### 2027-01-02 그림책 3판 — 내용과 삽화 전면 개정

- 10편·120장면을 새로 썼습니다. 주인공의 바람과 망설임, 선택 뒤의 행동, 첫 장면에 응답하는 결말을 연결합니다. 모자 이야기의 거북이 결말은 우연히 바람이 부는 대신 도구를 찾아 해결하고, 치즈 이야기에서는 선물을 받지 않아도 친구 자리를 내줍니다.
- 수채화·색연필 삽화를 120장면 새로 제작했습니다. 책마다 인물·의상·소품을 고정하고, 참조 이미지를 이어 사용해 두 시트의 화풍을 맞춥니다. 장면은 362×362에서 512×512픽셀로 커졌습니다. 원본 구성을 유지한 WebP 20파일, 약 12.8MB를 사용합니다.
- 본문 120개를 기존 캐릭터 목소리로 새로 합성하고 원문 대조 및 음량·속도·클리핑 검사를 수행합니다. 책이 바뀌므로 이전 판의 저장된 쪽 번호는 처음으로 돌아가고, 읽은 횟수와 다른 수업 기록은 유지합니다.
- [편집·검수 기록](../docs/2027-01-02-picture-books-v3.md), [그림 파일·생성 및 수정 프롬프트](../docs/2027-01-02-picture-book-v3-prompts.md).

### 2027-01-02 동화 문장과 읽기 화면 보완

- 동화 10편에서 주어·동작이 생략되거나 의미가 모호했던 표현을 고치고, 대화에는 따옴표를 붙였습니다. 그림과 두 가지 결말, 읽던 쪽은 유지합니다.
- 바뀐 38개 본문은 기존 캐릭터 목소리로 다시 합성했습니다. 무음·클리핑·속도를 검사하고, 로컬 음성 인식으로 원문과 대조했습니다. 빠른 문장 하나는 음높이를 유지하며 늦췄습니다. 음성 청취 평가는 포함하지 않습니다.
- 제목·그림과 본문·선택·페이지 이동을 각각 독립된 영역으로 배치합니다. 그림은 정사각 비율을 유지하고, 낮은 화면에서는 내용을 줄이지 않고 세로로 스크롤합니다.
- 화면 검사에 그림 비율과 제목·그림·선택·이동 버튼의 겹침 검사를 추가했습니다. `node preview/tests/lesson-screens.cjs --track=books --size=740x360` 등으로 재현합니다.

### 2027-01-01 그림책 개정판

- 새 원고 10편, 이야기마다 두 갈래의 행동과 결말. 공통 네 쪽 뒤에 선택별 네 쪽이 이어집니다.
- 책마다 이어지는 12장면 삽화와 원문에 맞춘 낭독을 사용합니다. 새 그림책과 기존의 짧은 읽기 연습은 책장에서 구분합니다.
- 읽던 쪽과 선택을 기억하고, 마무리 화면에서 처음부터 읽거나 다른 결말을 열 수 있습니다.
- 첫 화면의 전체 놀이 찾기·책장 바로가기와 과목을 넘나드는 최근 놀이를 추가했습니다.
- 편집·검수 기준: [개정 기록](../docs/2027-01-01-picture-books.md). 삽화 제작 방식과 전체 프롬프트: [생성 기록](../docs/2027-01-01-picture-book-art-prompts.md).

### 2026-12-31 재미: 섞인 순서, 친구의 모험, 정답 없는 놀이

직접 써 보니 재미가 없다는 의견에서 시작했습니다. 원인은 같은 놀이가 최대 27개씩 이어지는 순서, 늘 같은 칭찬 한 문장, 수업을 하는 이유가 없는 구성이었습니다. 수업 수는 695개 그대로입니다.

- **순서 섞기** (`course-path.js`): 한 단계 안에서 여러 종류의 수업이 번갈아 나옵니다. 글자·수를 배우기 전에 그것을 쓰는 수업이 먼저 나오지 않습니다. `다·라·차·카·타·파·하`를 만드는 수업이 `ㄷ·ㄹ·ㅊ·ㅋ·ㅌ·ㅍ·ㅎ`보다 두 단계 앞에 있던 오류도 고쳤습니다.
- **쉬우면 넘어가기**: 같은 기술의 수업 두 개를 도움 없이 해내면 비슷한 다음 하나를 건너뜁니다. 글자·낱말·이야기·길 찾기는 건너뛰지 않습니다. 건너뛴 수업은 단계표에 남고, 뒤의 수업을 마치면 다시 추천합니다.
- **친구의 모험과 놀이** (`play-world.js`): 수업 하나에 별 조각 하나, 세 조각이면 놀이가 열립니다. 비눗방울, 로켓, 숨바꼭질, 소풍, 동물 음악대가 차례로 나옵니다. 틀리는 일이 없고 어른 기록에도 남지 않으며, 최근에 배운 그림과 말이 다시 나옵니다. 놀이 시간 제한은 똑같이 지킵니다.
- **세 가지 모양**: 글자·수를 끌어 놓는 연습이 조각, 풍선, 물고기로 번갈아 나옵니다. 마지막 확인 문제의 모양은 그대로입니다.
- 칭찬이 일곱 가지로 돌아가고, 배운 그림이 날거나 달리며, 친구를 만지면 반응합니다.
- `node preview/tests/play-world.test.cjs`가 순서, 건너뛰기, 조각, 시간 제한을 확인합니다.

### 2026-12-31 따라 쓰기 완료 판정 고침
- 선이 끝점에 닿거나 지나가야 한 획이 끝납니다. 예전에는 끝에서 7~9% 모자라도 완성이 되고 그 자리에서 선이 끊겼습니다. 획은 손을 뗄 때 끝납니다.
- 중간에 손을 떼면 초록 점이 선이 멈춘 자리로 돌아와 빈틈 없이 이어집니다. 아주 천천히 써도 멈추지 않습니다.
- 글자 색칠은 4분의 3 넘게 칠해야 끝납니다. 예전에는 점 하나로도 끝났습니다.
- `lesson-screens.cjs --track=touch`는 실제 손가락 터치로 서툴게 써 보고 끌어다 놓습니다. `--part=1/3`으로 나눠 돌립니다.

### 2026-12-31 생활 속 배움, 수업 695개
- 새 수업 101개: 같은 받침 모으기, 끝말잇기, 무리 짓기(한글) / 낱말 속 빠진 글자(영어) / 줄 서기 첫째·둘째, 요일, 동전 내기, 시소로 무게 견주기(수학) / 길에서 만나는 친구, 온 길로 돌아가기(코딩).
- 모두 직접 놓거나 담아서 답하고, 확인 문제는 배운 문제와 다릅니다. 내용은 `everyday-lessons.js`에 있습니다.
- `tests/everyday-lessons.test.cjs`가 문제마다 정답이 하나뿐인지(끝말잇기 순서, 동전 고르기, 길)를 확인합니다. `lesson-screens.cjs --track=make`는 `--part=1/2`로 나눠 돌릴 수 있습니다.

### 2026-12-30 없던 배움 채우기, 수업 594개

- **새 수업 85개** (`thinking-lessons.js`): 쉬운 이름 만들기 8, 첫 글자 모으기 9, 수수께끼 14, 영어 색깔 8, 영어 이야기 6, 열 만들기 8, 이웃한 수 10, 섞인 그림 세기 8, 코딩 약속표와 ‘만약에’ 규칙 14.
- 코딩에 6단계 ‘규칙’이 생겼습니다. 그림을 화살표로 바꾸고, 조건에 맞는 것을 놓고, 거꾸로 바뀐 약속도 지켜 봅니다.
- 영어 색깔을 뺀 새 종류는 배울 때와 확인할 때 문제가 다릅니다.
- 보기를 고르는 활동은 1,378개 중 153개(11%)입니다.

### 2026-12-30 얇은 단계 채우기, 수업 509개

- **새 수업 52개** (`deeper-lessons.js`): 영어 문장 만들기 14, 적은 것부터 놓고 수 맞추기 10, 네 개씩 반복되는 규칙 4, 똑같이 나눠 주기 8, 두 가지 주문 담기 8, 막힌 길 고치기 8.
- 나누기와 주문은 배울 때와 확인할 때 문제가 다릅니다. 배운 답을 그대로 외워 쓸 수 없습니다.
- 새 종류의 수업은 `MAKE_MORE`에 등록하면 `make-checks.js`의 틀(도움, 재시도, 기록)을 그대로 씁니다.
- 보기를 고르는 활동은 1,202개 중 147개(12%)입니다.

### 2026-12-30 직접 만드는 확인 문제, 수업 457개

- **확인 문제** (`make-checks.js`): 보기 셋 중 고르던 확인을 직접 만드는 문제로 바꿨습니다. 듣고 글자·낱말 만들기, 이름표 셋 놓기, 숨은 글자 모두 찾기, 사과 담기, 숫자판, 시곗바늘 돌리기, 빈칸 셋 채우기, 화살표 따라 짚기, 문장을 읽고 그림 놓기, 이야기 순서 놓기. 보기를 고르는 활동은 약 50%에서 13%가 됐습니다(1,098개 중 143개).
- 두 번 틀리면 도움이 나옵니다. 도움이나 재시도가 있으면 ‘함께 확인’으로 기록합니다. 끌기 대신 눌러도 됩니다.
- **난이도 조절:** 같은 과목의 최근 확인 네 번을 모두 혼자 맞히면 헷갈리는 조각이 하나 늘고, 두 번 이상 도움이 필요했으면 줄어듭니다. 화면에는 표시하지 않습니다.
- **새 수업 74개** (`wider-lessons.js`): 한글 동화 10편(모두 20편), 영어 이야기 8편, 스물까지 더하기·빼기 18, 도형 8, 길이 재기 6, 영어로 몇 개인지 말하기 12, 코딩 미로와 반복 12. 영어 이야기의 본문은 이미 있던 녹음 문장만 씁니다.
- 검사: `preview/tests/make-checks.test.cjs`, `lesson-screens.cjs --track=make`.

### 2026-12-29 새 놀이 다섯 가지 · 복습 · 스티커 정원, 수업 383개

- **새 수업 154개** (`skill-lessons.js`): 가~지 글자 41, 그림 짝 카드 24, 점 잇기 11, 영어 끝소리 7 · 낱말 만들기 24, 11~20 10개, 가르기 12, 시계 12, 코딩 미로 5 · 반복 명령 8. 새 단원은 단계 안에 끼워 넣지만 아이디는 그대로라서 이전 기록이 유지됩니다.
- **새 놀이** (`skill-play.js`): 풍선 터뜨리기, 카드 뒤집기, 점 잇기, 반복 횟수 정하기, 시계 보기. 카드를 잘못 뒤집은 것은 실수로 세지 않습니다.
- **오늘의 복습** (`course-rewards.js`): 도움이 필요했거나 다시 볼 때가 된 내용을 과목 안에서 최대 다섯 문제 묶습니다. 두 개 이상일 때만 보입니다.
- **앞 단계로 가기:** 같은 단계에서 세 수업을 잇달아 혼자 맞히면 다음 단계로 갈 수 있는 단추를 보여 줍니다. 저절로 건너뛰지 않습니다.
- **내 정원:** 처음 끝낸 수업마다 스티커를 하나 주고(모두 62개), 끌어서 정원을 꾸밉니다. 이 기기에만 저장됩니다.
- 고르기 문제에서 한 번 틀린 보기는 흐려지고 다시 눌리지 않습니다. 부모 요약에 지난 7일 도장을 더했습니다.
- `preview/tests/skill-play.test.cjs`, `lesson-screens.cjs --track=skill`이 새 놀이를 끝까지 풀어 봅니다.

### 2026-12-29 수업 화면을 펠트 무대로

- `lesson-stage.css`(맨 마지막에 불러옴): 과목마다 다른 풍경 위에 그림이 서 있고, 오른쪽에는 큰 조각만 둡니다. 안내는 친구의 말풍선 한 줄로 줄였습니다.
- 수업 안의 낱말 그림은 배경을 오려 낸 `assets/story/*.webp`를 씁니다. `python tools/story-cutouts.py`로 다시 만듭니다.
- 수업을 마치면 정원에서 친구가 뛰고 색종이가 내립니다. 맞혔을 때 짧은 소리가 납니다. 움직임 줄이기 설정에서는 색종이와 움직임이 나오지 않습니다.

### 2026-12-29 시작 단계 찾기 · 부모 요약 · 더하기 빼기 · 첫소리, 수업 229개

- **시작 단계 찾기** (`learning-insight.js`): 단계마다 두 문제씩 풀다가 처음 도움이 필요했던 단계를 권합니다. 마지막 단계는 묻지 않습니다. 수업 기록에는 남기지 않으며 능력 검사가 아닙니다.
- **부모 요약:** 과목별 기록 맨 위에 최근 7일, 더 연습할 내용(바로 연습 단추), 헷갈린 짝을 보여 줍니다. 이 기기에서 실제로 고른 답만 씁니다. 결과는 최근 300개 수업, 손글씨는 최근 80개 수업까지 보관합니다.
- **새 수업 45개** (`more-lessons.js`, `hangul-reading.js`): 10까지 더하기 10 · 빼기 10, 영어 첫소리 10, 한글 문장 10 · 동화 5편.
- 새 낱말 수업의 첫 활동을 고르기에서 이름표 끌기로, 영어 작은 글자 일부를 숨은 글자 찾기로 바꿨습니다.

검사: `node preview/tests/learning-insight.test.cjs`. 새 내용도 유아교육 전문가 검수를 받지 않았습니다.

### 2026-12-29 한글 완성: 받침부터 짧은 동화까지, 수업 184개

한글을 53개에서 **100개** 수업으로 늘려 전체 184개가 됐습니다. 새 단계는 받침 넣기 12(받침소리 7가지) · 받침 낱말 20 · 짧은 문장 10 · 6쪽 동화 5편입니다. 겹받침은 다루지 않습니다.

- **끌어 맞추기:** 받침·글자·말 조각을 끌거나 눌러 놓습니다. 틀린 조각만 돌아옵니다. 기존 한 글자 만들기 9개도 이 방식으로 바꿨습니다.
- **숨은 글자 찾기:** 그림 속 비슷한 글자 사이에서 같은 글자 3개를 찾습니다. 받침 수업과 기존 자음·모음 13개에 씁니다.
- **반응하는 친구:** 네 과목 모두에서 맞히면 뛰고, 틀리면 갸웃하고, 멈춰 있으면 몸을 흔듭니다.
- 동화의 어절 강조는 녹음 길이를 글자 수로 나눈 어림값이며, 어절마다 잰 시각이 아닙니다.

내용은 `hangul-reading.js`, 놀이는 `play-activities.js`, 동화 그림은 `tools/story-cutouts.py`로 만듭니다. 검사: `node preview/tests/hangul-reading.test.cjs`, 실제 Chrome에서 끌기와 동화 넘기기: `node preview/tests/lesson-screens.cjs --track=drag`. 받침 순서·문장·동화 내용은 유아교육 전문가 검수를 받지 않았습니다.

### 2026-12-29 유료 기준 다듬기와 수업 137개

과목 수업을 62개에서 **137개**로 늘렸습니다: 한글 53(선 3 · 자음과 모음 25 · 글자 만들기 9 · 낱말 만들기 4 · 새 낱말 읽기 12), 영어 46(알파벳 26 · 낱말 만들기 4 · 문장 4 · 새 낱말 12), 수학 20(1~10 세기 · 비교 4 · 규칙 4 · 나누기 · 주문), 코딩 18(한 칸 4 · 순서 6 · 피하고 고치기 4 · 4×4 넓은 판 4). 새 수업은 이미 들어 있던 그림·쓰기 가이드·녹음만 사용하며 기기 음성으로 읽는 안내는 없습니다. 반복되는 활동 틀의 학습 목표별 구성 수이고, 서로 다른 게임 수가 아닙니다.

정답 반응은 캐릭터와 별로 보여 주고, 수업 완료 화면은 다음 수업 단추를 먼저 둡니다. 어른용 기록은 접어 두었습니다. 어른 코너에 기록 파일 저장·불러오기, 홈 화면 설치 안내, [개인정보 안내 초안](privacy.html)을 추가했습니다. 새 버전이 브라우저 캐시에 가려지지 않도록 `sw.js`가 매번 서버에 확인합니다.

검사: `node preview/tests/subject-curriculum.test.cjs`(137수업 × 3연령 완주), `node preview/tests/lesson-guide.test.cjs`(357개 활동의 시작 안내가 모두 녹음 음원). 실제 태블릿·실제 아이 사용, 획순과 낱말 선정의 전문가 검수, 음성 사용권 확인은 여전히 남아 있습니다.
### 과목별 단계표와 연속 학습

첫 화면을 **한글·영어·수학·코딩** 과목 탭과 단계표로 개정했습니다. 한글 수업 뒤에는 다음 한글 수업이 나오고, 복습도 같은 과목 안에서만 진행합니다. 언어 수업에 수량·코딩·과학 미션을 자동으로 섞지 않습니다. 과목을 바꾸더라도 각 과목의 하던 수업과 입력 상태는 따로 남습니다.

한글 23수업(선·자모 → 한 글자 → 낱말), 영어 18수업(대·소문자 → 낱말 → 문장), 수학 12수업(수량 → 비교·규칙 → 활용), 코딩 9수업(방향 → 순서 → 해결)을 제공합니다. 수업 수는 반복 활동 템플릿의 학습 목표별 구성 수이며, 서로 다른 게임 수가 아닙니다.

자세한 순서·과목 이동 규칙·기존 기록 보존·검증 범위는 [SUBJECT-CURRICULUM.md](SUBJECT-CURRICULUM.md)에 기록했습니다. 검사: `node preview/tests/subject-curriculum.test.cjs`, 실제 브라우저: `node preview/tests/handwriting-browser.cjs --course --phone`.

### 이전 구성: 반복성·학습 확인 문제 개선

단원마다 다른 문제를 해결하도록 바꿨습니다. 간식 나누기, 편지 분류, 기둥·지붕 조절, 해와 그림자 관찰, 과일 주문, 물웅덩이 우회, 배의 조건 비교, 모자 무늬의 **8가지 활동**이 있습니다. 기존의 공통 여섯 활동 순서를 대신해 단원마다 6~7장면을 다르게 배치합니다.

한글 자모 조합과 영어 대·소문자·짧은 문장 듣기를 연결했습니다. 단원 끝에는 본보기와 자동 읽기 없이 낱말을 보고 그림을 고르는 확인을 둡니다. 보호자 기록은 본보기 연습과 독립적인 첫 선택, 도움·재시도를 구분하며, 이전 기록을 숙달로 바꾸지 않습니다. 쓰기 가이드는 `배`를 포함해 94개입니다.

검증: `node preview/tests/learning-path.test.cjs`, `node preview/tests/handwriting.test.cjs`. 실제 브라우저에서 8단원을 모두 진행하려면 `node preview/tests/handwriting-browser.cjs --story`, 작은 화면은 `--phone`을 추가합니다. 정확한 범위와 남은 검수는 [COMMERCIAL-REVIEW.md](COMMERCIAL-REVIEW.md)에 기록했습니다.

### 이전 구성: 2026-12-27 이야기 학습 경로 개정

첫 화면을 **8개 이야기 단원** 중심으로 바꿨습니다. 이름 찾기 → 낱말 조립 → 직접 쓰기 → 수량 챙기기 → 길 만들기 → 내 생각의 여섯 장면을 이어가고, 실제 결과를 이야기 카드로 남깁니다. 단어와 글자 음원은 기존 파일을 재사용하며 새 이야기 안내는 기기 음성으로 읽습니다.

하던 단계와 조립·수량·화살표를 저장해 새로고침 후 이어갑니다. 응답·힌트·재시도 기록을 바탕으로 최대 두 항목을 먼저 복습하며 자체 규칙에 따라 1일·3일·7일 간격으로 다시 만납니다. 보호자 코너의 **이야기 단원 · 복습 기록**과 기존 생각 기록에서 실제 결과를 볼 수 있습니다. 기록은 이 브라우저 안에 저장됩니다.

검사: `node preview/tests/learning-path.test.cjs`. 실제 Chrome: `node preview/tests/handwriting-browser.cjs --story`, 작은 화면은 `--phone`, 활동 화면 캡처는 `--task`. [상용 비교·이번 변경·정확한 검증 범위](COMMERCIAL-REVIEW.md)를 참고하세요.

### 2026-12-27 직접 쓰기와 이어지는 학습

첫 화면의 **한글 · ABC 직접 써보기**에서 손 풀기 3개, 한글 자모 24개, 기본 음절 14개, 영어 대·소문자 52개를 직접 따라 씁니다. 시작점·방향·획별 시범, 지우기, 이어 쓰기, 도움선 없는 연습과 실제 필기 기록을 제공합니다. 한글·영어 놀이 완료 후에는 만난 낱말의 글자 쓰기로 이어집니다. `?write=en-upper&letter=A`, `?write=ko-syllable&letter=가`로 직접 확인할 수 있습니다.

홈에는 오늘 경험한 과목과 다음 친구가 표시됩니다. 보호자 생각 기록에는 실제 필기 흔적이 표시되며, 최근 작품 60개와 별도로 연령별 써본 글자 진도를 보관합니다. [상용 비교·남은 출시 조건](COMMERCIAL-REVIEW.md)을 참고하세요.

검사: `node preview/tests/handwriting.test.cjs`, `node preview/tests/focus.test.cjs`, `node preview/tests/daily.test.cjs`, `node preview/tests/legacy.test.cjs`. 실제 Chrome 검사: `node preview/tests/handwriting-browser.cjs`와 `--phone` 옵션. 기본 Chrome 경로 이외에는 `CHROME_PATH`를 지정합니다. 브라우저 검사는 실제 태블릿 펜 사용 검증을 대체하지 않습니다.

### 2026-12-26 시중 제품 비교에 따른 직접 놀이 개정

[비교 근거와 확인 방법](MARKET-COMPARISON.md)을 기준으로, 숫자·한글·영어·창의력의 집중 놀이 화면을 `discovery-play.js` / `discovery-play.css`로 개정했습니다. 숫자는 사과를 직접 누르며 담고 꺼내고, 영어는 듣고 고른 뒤 단어를 보여 줍니다. 한글은 그림과 글자 조각을 연결하고, 창의력은 서로 다른 물건 6개에 실제로 다른 장면 반응을 제공합니다. 같은 상황에서 비교한 선택은 보호자 기록에 남습니다. 첫 화면의 친구 5개로 바로 진입할 수 있으며, 완료 후 반복할 때 한글·영어·수량 내용이 제한된 범위에서 바뀝니다.

직접 확인: `?play=num`, `?play=ko`, `?play=en`, `?play=make`. 영상 모아보기에도 직접 놀이 링크가 있습니다. 기존 아이 기록과 배포된 영상 합본을 사용합니다. `tests/focus.test.cjs`는 새 놀이 엔진을 실제로 로드해 15개 완료 흐름과 경계·선택·비교 기록·재시도 변주를 검사합니다. 경쟁 제품의 공적 설명과 실제 기능을 비교한 개선이며, 동일한 아이들을 대상으로 검증한 시장 우위 평가가 아닙니다.

### 2026-12-26 펠트 인형 3D 영상 개정

집중 놀이 5편의 화면을 새로 제작했습니다. 이전 720p 장면을 편집한 것이 아니라, 캐릭터와 배경을 털실·펠트 질감의 3D로 새로 만들고 대사 시점에 맞춘 동작과 표정을 넣어 Blender Cycles로 1920×1080·24fps 렌더링했습니다. 대사, 내레이션, 자막과 편별 길이는 아래 동기화 개정과 같습니다. 배경음악과 효과음은 코드로 직접 합성해 스테레오로 함께 마스터링했습니다(-18 LUFS 목표).

제작 도구: `tools/hybrid-film/studio/` (`render.sh`로 프레임 렌더링, `master.py`로 합성). 검사: `node preview/tests/voiced-films.test.cjs`. 실제 스피커 청취와 실제 태블릿 검수는 완료되지 않았습니다.

### 2026-12-26 장면·대사 동기화 개정

집중 놀이 5편의 대사를 장면 기준으로 다시 작성하고, 동일한 Qwen 내레이터 후보 0번으로 22줄을 별도 생성했습니다. 문장별 로컬 Whisper 검사에서 흐린 발음 한 줄을 다시 생성한 뒤, 음성과 H.264 영상을 동일 MP4에 합쳤습니다. 별도 `say()` 호출 없이 영상의 일시정지·탐색·배속·재시작을 음성이 그대로 따릅니다. 자막도 같은 제작 명세에서 출력합니다.

원본 720p 장면을 바탕으로 전체 장면과 동작 중심의 구도를 편집했습니다. 원본에 없는 캐릭터 연기나 립싱크를 새로 제작한 것은 아닙니다. 음성은 피치 변조 없이 발음과 음량을 정리하고, 전체 편별 -18 LUFS·-1.5 dBTP를 목표로 마스터링합니다. 네이티브 재생 조작과 대사별 다시 듣기를 갖춘 `/preview/films.html`에서 다섯 편을 확인할 수 있습니다.

제작 명세: `tools/voice-lab/film-script.json`. 제작 도구: `tools/voice-lab/lab/film_narration.py synth|check|render`. 생성물: `preview/assets/films-voiced/`. 검사: `node preview/tests/voiced-films.test.cjs`, `voice-playback.test.cjs`, `focus.test.cjs`, `legacy.test.cjs`. 실제 스피커 청취·실제 태블릿 검수 및 판매 적합성 최종 평가는 완료되지 않았으므로 상업용 완성 보증으로 해석하지 않습니다.

### 2026-12-26 음성 적용

Qwen으로 생성된 2,775개 대사 중 최신 받아쓰기 CER 0.2 이하, 정상 길이·음량·비무음 검사를 통과한 2,558개를 적용했습니다. 미생성 또는 검사 기준 밖의 217개는 기존 음원을 유지합니다. 5개 집중 놀이의 무음 영상에도 포함된 녹음 파일을 이용한 짧은 음성 안내를 연결했습니다. 음성 설정은 한 번 녹음 음성·기본 속도로 갱신하며 이후 보호자가 바꾼 설정은 유지합니다. 전체 적용 MP3의 ffmpeg 디코딩과 `node preview/tests/voice-playback.test.cjs`, 집중 놀이 및 기존 활동 회귀 검사를 수행했습니다. 브라우저 자동 실행 환경 오류로 실제 스피커 청취는 확인하지 못했습니다.

적용 도구: `node tools/voice-lab/apply-voices.cjs`. 기존 파일 백업과 상세 적용·보류 목록은 `tools/voice-lab/out/before-page-apply`, `tools/voice-lab/out/page-apply-report.json`에 있습니다.

기존 사용 환경을 보존하기 위해 별도 `/preview/` 경로에 배포하는 제품 디자인 버전입니다. 원본의 144개 활동, 음성, 폰트 및 기존 진입점은 그대로 유지합니다. 새 미리보기는 별도의 로컬 저장소/IndexedDB를 사용하며 기존 아이 기록을 이동하거나 삭제하지 않습니다.

## 개선 내용

- 동화책 스타일 표지, 다섯 놀이방과 보물 상자, 한 번에 시작하는 추천 놀이.
- 과목별 새로운 이야기 장면 및 시작/완료 장면 구분. 기존 학습 그림과 문제 선택지는 유지.
- 실제로 완료한 활동과 추천 진도 분리, 3/4/5세 추천 기준, 복습 우선 추천.
- 다음 놀이 시간 제한 / 부드러운 안내 선택, 보호자 길게 누르기, 이름 기본값 제거, 아이 작품·목소리의 로컬 저장 유지.
- 전화기·태블릿·가로 화면 대응, 초점 표시 및 주요 아이콘 버튼 접근성 이름 추가.

## 이미지

`assets/hero.webp`: 새로 생성한 자체 캐릭터의 동화책 표지. 이미지 생성 도구를 사용했습니다. 프롬프트: Korean preschool picture-book app hero, coral-red school bus with a child driver in a blue cap, rabbit, duckling, bear and snail in a meadow; warm Scandinavian paper-cut gouache, cream/mint/coral/butter yellow, no typography or watermark. WebP는 웹 최적화를 위한 형식 변환입니다.

## 검증

기존 수업 수 144개, 미리보기 독립 저장소, 5개 과목 화면/이야기 렌더링, 건너뛴 활동 미완료 유지, 제한 시간 로직을 JavaScript 스모크 테스트로 확인했습니다. 유아 교육 효과, 실제 iOS/Android 하드웨어의 오디오·마이크 호환성 및 장기 사용성 검증은 별도 베타 테스트가 필요합니다. 학습기 본체/앱스토어 제품으로서의 적합성 인증이나 유료 결제를 추가하지 않았습니다.

### v3
Original six-character plush-style illustration set, generated for this project; grid cells extracted and compressed to WebP. Home discovery approach adds 12 themes with 3 distinct age tracks (36 activities, each story/action/reflection) on top of 144 existing interactive activities. Based on the play-centered five domains of the Korean 2019 revised Nuri framework: https://www.moe.go.kr/boardCnts/view.do?boardID=294&boardSeq=78061&lev=0&m=020402&opType=N&page=16&s=moe&searchType=null. These activities are original suggestions, not official certification or a developmental test.
Existing voice audio is reused at adjustable speed with pitch preservation; recorded family words stay at original speed. Device TTS options are available by language; results depend on the installed voice. No new synthesized audio assets added. 


### v6 — Learning experience redesign
The original 144 interactive activities remain available. Common lesson templates were redesigned for child-controlled pacing, a consistent progress track, clear touch targets, visible feedback and retries, color/clear controls for tracing, real-time counting, and interactive clay/paper story scenes. Six original stage illustrations and 64 original object illustrations support the learning experience. Four open-ended labs save actual attempts/results in local parent records, not developmental scores.

Reference principles, not copied assets: [Pok Pok](https://playpokpok.com/faqs/) (open-ended play and exploration); [Duolingo ABC](https://abc.duolingo.com/how-we-teach) (small interactions and illustrated literacy stories); [Sago Mini School](https://sagomini.com/school/) (cross-subject play and real-world topics). These changes are a product-design prototype, not validated comparative educational efficacy. Original recordings are reused for known audio cues; device speech remains a fallback for unrecorded sentences. 

### v7 — twelve distinct project worlds
The first screen now prioritizes twelve hands-on projects instead of the worksheet-style activity count. Each project has unique scene art, a separate interaction mechanic, multiple outcomes, an optional offline extension, and local result display. The prior 144 activities and twelve home-play themes are retained as supplemental practice. The guardian report displays actual project outputs and notes, including local JSON export. Preflight criteria, market references and residual risks: [QUALITY.md](QUALITY.md). Reproduce tests from repo root with `node preview/tests/journey.test.cjs` and `node preview/tests/legacy.test.cjs`.

### v8 — Tteum's thinking friends
Six new characters designed and approved by the creator: Moroo (building/invention), Bandi (discovery/English), Dungi (empathy/sharing), Iti (routes/sequences), Puru (story/imagination), Pogae (numbers/patterns). The original Tteum remains the franchise guide. The same six character designs are used in project covers, intros, project-specific guide prompts and reflection, the subject lesson guides and family play activities. Iti is the actual moving bridge character; Dungi/Pogae/Bandi receive shared snacks, and Puru/Moroo can appear as story protagonists. A character gallery provides direct navigation to each friend's associated projects. No existing learning activities or saved records are removed.

### v9 — 첫 틈이 음성 샘플
사용자가 제공한 한국어 캐릭터 음성 WAV에서 인사, 칭찬, 다음 모험 권유 세 구간을 무음 경계에서 분리하고 MP3로 변환했습니다. 메인 화면의 '틈이 목소리 듣기', 틈이 캐릭터 페이지, 모험 완료 버튼에 연결했습니다. 원래 속도를 유지하며 기존 가족 녹음은 우선합니다. 나머지 144개 활동의 안내와 캐릭터별 전체 녹음은 기존 음성을 유지합니다. 신규 대사 합성은 별도 음성 생성 기능이 필요합니다.

### v10 — 모험의 새로운 목소리
HeyGen Voice의 한국어 Minjun - Warm & Lively, pitch +3, speed 1.04 설정으로 12개 프로젝트의 시작 안내와 생각 나누기 24개 대사를 생성했습니다. 원본 70.016초에서 공급자가 제공한 문자 타임스탬프를 사용해 각 구간을 분리했고, 실제 음원 신호와 파일 구조를 검증했습니다. V9의 사용자 제공 인사·칭찬·다음 모험 대사도 유지합니다. 무료 월간 음성 한도로 인해 나머지 안내는 기존 음원입니다. 청감/유아 실사용 검증은 별도입니다.

### v11 — 실제 조작 중심의 상상 공방
기존 144개 기초 활동, 12개 모험, 36개 연령별 가정 놀이 및 모든 저장 기록을 그대로 유지하며 별도의 자유 창작 공방을 추가합니다.
- 물길 정원: 터치와 드래그로 만든 연결 구조에 실제 물 도달 여부(그래프 연결)를 계산합니다. 여러 갈래로 모든 꽃에 물을 보내고, 실패한 경로도 보관할 수 있습니다.
- 움직이는 그림책: 연령에 따라 2~3장면에 캐릭터와 물건 배치, 드래그, 크기와 움직임 선택 후 아이가 만든 장면 순서대로 재생합니다.
- 영어 장난감 가게: 영어 주문을 듣는 손님과 색·장난감의 조합을 창작하는 가게 주인을 바꿔 체험합니다. 기존 영어 음원을 사용합니다.
- 꼬마 배송 로봇: 직접 만든 방향 명령을 실제 격자에서 실행하고 오류 지점, 지나온 길, 배달 물품을 확인합니다. 한 칸씩 실행하고 명령을 지우거나 새로 만들 수 있습니다.
- 작품 저장과 다시 열기, 보호자 관찰 메모 및 JSON 내보내기. 개인 정보는 기존처럼 기기 안에만 저장합니다.
검증: `node preview/tests/worlds.test.cjs`에서 3개 연령 × 4개 놀이, 배송 경로 6가지 조건의 도달가능성, 잘못된 주문 미계상, 작품 보관/다시 열기, 보호자 기록을 검증합니다. 실제 iOS·안드로이드, 유아의 장기 재사용과 유료 결제 의향을 별도 검증해야 합니다. V10 음성 한도 제약은 해소되지 않았으므로 새 음성 합성 완료로 간주하지 않습니다.

### v11.1 — 프리미엄 그림책 무대
캐릭터 7종과 소품 6종을 투명 스프라이트로 새로 제작하고, 봄 꽃동산·밤의 숲·해변·가을 숲의 네 가지 개별 질감 배경을 제작했습니다. 동화 속 캐릭터는 사각 배경 없이 실제 무대 위에서 배치되고 움직입니다. 기존 캐릭터의 안내 화면과 저장 작품 데이터는 보존합니다.

### v12 — 매일의 생각 모험과 실제 성장 기록 (음성 변경 없음)
- 12개 주제 순환형 일일 경로: 실제 모험 하나, 자유 창작 하나, 연령별 화면 밖 놀이 하나를 연결합니다. 해당 날·연령·활동의 실제 결과가 생겼을 때만 경험이 기록됩니다. 강제 순서나 연속 출석 보상은 없습니다.
- 기존 12개 모험 각각에 실제 조건을 바꾸는 별도 진입점: 새로운 강의 출발과 목표, 간식 수, 이야기 재료, 색·장난감, 반복 규칙의 빈칸, 발명품 자원과 목적, 집 높이, 감정 상황, 별 위치, 한글 소리 블록, 보물 단서, 배의 목표 거리. 기존 기본 모드는 유지합니다.
- 서로 다른 결과 두 가지를 실제 작품 그대로 비교하고 아이가 원하는 다음 방법을 기록합니다. 동작·생각을 점수나 발달 진단으로 해석하지 않습니다.
- 최근 7일 보호자 기록: 실제 탐구, 창작, 기초 연습, 생활 놀이, 방법 비교 기록, 원본 작품 다시 보기, 관찰 메모, JSON 내보내기. 종이 놀이 카드는 12주 주제·3개 연령의 준비물과 질문이 연결되어 A4 인쇄/PDF 가능합니다.
- 원래 세계관의 20개 색·장난감 조합을 새 촉감형 투명 이미지로 교체하고 둥이의 감정 표현 6종을 추가했습니다. 이야기 극장은 아이의 선택에 따라 실제 무대 장면으로 움직이며 다리와 집의 캐릭터도 투명 스프라이트로 바뀝니다.
- 테스트: `node preview/tests/daily.test.cjs` (12개 주제, 날짜·연령별 실제 완료, 36개 추가 조건, 고유 결과만 비교, 7일 집계와 인쇄 카드), `node preview/tests/worlds.test.cjs`, `node preview/tests/journey.test.cjs`, `node preview/tests/legacy.test.cjs`. 기존 데이터 삭제 없이 새 필드만 추가합니다.

### v12.1 — 비교 화면·보관 기록 검증 보정
감정 놀이의 비교 화면은 선택한 감정 표정과 실제 행동의 서로 다른 그림(함께하기, 질문하기, 기다리기, 도움 요청)을 표시합니다. 보호자 삭제 기능은 명시적으로 길게 눌러 삭제할 때 새 공방·일일 학습·비교·성장 기록도 삭제하며, 가족 음성 녹음은 이전처럼 보존합니다.

### v13 — 조엘의 실제 사용 피드백
- 첫 화면을 한 가지 집중 놀이로 간소화했습니다. 코딩·수학·한글·영어·창의력 각각 짧은 캐릭터 애니메이션, 두 단계의 직접 조작, 명확한 종료로 구성합니다. 전체 콘텐츠는 자유롭게 놀기에서 그대로 접근합니다.
- 코딩 3개 진입점에서 실제 실행과 같은 이동 규칙으로 미리 예상 경로를 표시합니다. 집중 코딩은 첫 단계에 한 칸, 이후에는 여러 칸을 움직이고 오류는 수정한 뒤 재시도합니다.
- 태블릿 학습 화면은 안정적인 viewport 높이와 영역별 터치 제어를 사용하고, 탐색/보호자 화면에서만 의도적 스크롤을 허용합니다. 기존 앱의 확대 접근성을 강제로 끄지 않습니다.
- 기본 글꼴은 한국어 Noto Sans CJK KR 정자체 부분집합(라이선스 포함)으로 바꿨습니다.
- 음성 실패는 일반 놀이 화면에서 팝업을 띄우지 않고 다시 듣기 버튼으로 표시합니다. 명시적인 음성 테스트 안내는 상단에 잠시 나타나고 닫을 수 있습니다. 실제 음성 원본은 교체하지 않았습니다.
- 보호자 화면에는 집중 놀이 두 단계 완료와 시도 기록이 추가됩니다. 아이의 학습 효과나 발달 수준을 자동 판정하지 않습니다.
- 테스트: `node preview/tests/focus.test.cjs` (만 3~5세, 5개 주제, 15개 완료 흐름, 오답 미완료); 기존 `daily`, `journey`, `worlds`, `legacy` 테스트.

### v13.1 — 글꼴 전역 적용
기존 키즈용 장식 글꼴과 이름이 겹치지 않도록 독립적인 글꼴 이름을 부여하고 학습 화면의 제목·설명·자모·SVG 문자에도 명료한 한글 서체를 전역 적용했습니다.

### v13.2 — 부드러운 한글 글꼴
네이버 나눔스퀘어라운드 Bold·ExtraBold(원본 WOFF2, 라이선스 포함)를 적용하여 획의 골격과 가독성은 유지하고 모서리를 둥글게 바꿨습니다. 드문 문자에 대한 정자체 대체 글꼴은 유지합니다.

### v13.3
글자 색칠의 캔버스 문자도 같은 둥근 정자체로 그리고 폰트를 로딩한 뒤 기존 색칠 판정용 영역을 계산합니다.

### v14 — 실제 캐릭터 학습 애니메이션
- 잇이·포개·푸루·반디·모루·둥이의 원래 캐릭터 디자인을 유지하며 각각 4종 총 24종의 전용 동작/표정, 8가지 촉감형 미니어처 영화 무대 원본을 별도 제작했습니다.
- 5개 집중 놀이에 실제 H.264 MP4(1280×720, 24fps, 약 12–14초)를 적용했습니다. 코딩의 두 번 이동, 수학의 사과 1개와 2개, 한글 그림-이름 카드, 영어 색 단서 및 빨간 자동차, 창의력의 우산을 이용한 두 가지 상황을 정확한 순서로 보여 줍니다.
- 무음 영상이며 기존 음성 퀄리티 변경 또는 음악 추가는 하지 않았습니다. 장면 진행과 연결된 한국어 자막, 재시청, 건너뛰기, 파일 오류 시 기존 시범 애니메이션 대체를 제공합니다.
- 테스트: `node preview/tests/films.test.cjs` (실제 인코딩·해상도·길이·오디오 트랙 없음·시간표 5종); 기존 5개 자동 테스트.
- 영상은 알맞은 포즈를 사용한 컷아웃/스톱모션 방식의 직접 제작 애니메이션입니다. 상용 애니메이션 스튜디오와 동등한 품질/검증을 보장하지 않습니다.

### v15 — 자연스러운 캐릭터 동작
- 잇이와 모루 각각 8장의 실제 교대 걸음 포즈를 새로 제작했습니다. 포즈 변화의 중간 프레임, 숨쉬기, 짧은 눈 깜박임, 착지 압축과 팔·몸의 타이밍을 추가했습니다. 12fps 반복 렌더 대신 24fps 개별 프레임으로 새로 렌더하며 각 발걸음과 소품의 학습 의미는 유지합니다.
- 사과와 우산은 캐릭터 가까이에서 목적지까지 곡선 경로로 이동하고, 도착과 반응을 연결합니다. 걷는 캐릭터의 그림자는 바닥에 남습니다.
- 새로운 영상 재생 실패 시 기존 V14 영상으로, 그 영상도 실패하면 기존 시범 애니메이션으로 자동 대체합니다. 영상 음성이나 배경음은 추가하지 않았습니다.

### v16 — 개인 영상 비교 실험실
보호자 화면 및 `?filmTest=1`에서 기기의 동영상 파일을 골라 기존 집중 놀이 영상과 비교할 수 있습니다. 동영상은 객체 URL로 현재 브라우저 세션에서만 재생하며 업로드·로컬스토리지·서버 저장·사용자 영상 공개를 하지 않습니다. 테스트 영상은 기본 콘텐츠를 대체하지 않으며 재생 시 음소거됩니다. 비교 후 정확한 기존 학습 문제로 진입할 수 있습니다. 무료 생성형 영상 소스는 공개 저장소나 배포 파일에 포함하지 않았습니다.

### v17 — 실제 3D 캐릭터 코딩 시범 (대표 1편)
- GPU가 없는 실행 환경에서 Wan 2.2 대신 Blender로 기존 잇이 디자인(초록 아치·산호색 머리장식·작은 팔다리)을 3D 형상으로 모델링했습니다. 장면별로 실제 관절/팔다리, 시선, 눈 깜박임, 이동과 착지를 제어합니다. 기존 그림책 꽃동산 배경 위에 합성했습니다.
- 12.5초 무음 MP4입니다. 150개의 실제 3D 렌더 프레임(12fps)으로 720p/24fps 표시본을 제작합니다. 1번째 화살표와 한 칸 이동, 두 번째 화살표와 한 칸 이동, 별 도착을 기존 학습 자막과 맞췄습니다.
- 코딩에 우선 적용하고 나머지 네 영상과 이전 코딩 영상은 보존했습니다. 파일 문제 시 V15, V14, 그림 애니메이션 순으로 대체합니다. 보호자 비교 화면(`?filmTest=1`)에서 이전/신규 영상을 비교하고 `?film3d=1` 바로가기로 새 시범을 볼 수 있습니다.
- 자체 제작 모델/배경/무음 영상만 공개하며 HeyGen 무료 평가본을 포함하지 않았습니다. 이 시범의 시각 디자인과 교육 효과는 별도 아이 테스트가 필요합니다.

### v18 — 다섯 가지 집중 놀이에 3D 시범 적용
- V17 잇이 코딩에 이어 포개(수학), 푸루(한글), 반디(영어), 모루·둥이(창의력)를 원래 캐릭터의 형태와 색에 맞춰 실제 3D 캐릭터, 관절, 눈, 표정, 입체 소품으로 모델링했습니다. 원래 각 과목별 촉감형 배경을 활용합니다.
- 수학은 두 사과를 순서대로 두 칸에 담고 수를 확인합니다. 한글은 입체 사과 그림과 `사과` 이름 카드를 연결합니다. 영어는 `Red`와 빨간 자동차의 움직임을 연결합니다. 창의력은 모루가 둥이에게 우산을 가져와 비를 피하고 이후 해가 나면 같은 우산으로 그늘을 만드는 상황입니다.
- 기본 집중 놀이 영상 5편을 새 영상으로 지정하고 V15/V14 및 기존 그래픽 영상으로 자동 대체합니다. 보호자 비교 실험실은 다섯 과목 모두 이전/새 영상을 볼 수 있으며 외부 평가 영상 파일은 여전히 기기 내에서만 사용합니다.
- 새 4편은 12fps로 개별 3D 프레임을 생성한 무음 720p/24fps MP4이며 기존 코딩 영상은 유지합니다. 영상 길이와 원래 과제, 자막의 의미는 보존합니다. 음성 추가 또는 기존 음성 교체는 하지 않았습니다.
- `node preview/tests/3d-films.test.cjs`에서 5편의 파일, 코덱, 정확한 길이, 대체 경로, 5과목 비교 화면 구조, 직접 진입 링크를 검증합니다. 다른 8개 회귀 테스트로 활동과 기록을 점검합니다. 유료 서비스와 비교한 장기 학습·유료 수요 검증은 별도입니다.
