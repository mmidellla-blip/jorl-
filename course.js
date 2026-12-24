'use strict';
/* 과목별 과정. 쉬운 것부터 차례로 쌓인다. 한 놀이는 보여 주기 → 해 보기 → 다시 보기 순서다. */
(function () {
  const SETS = [["bus","car","boat","wheel"], ["rabbit","bear","duck","snail"], ["apple","banana","grape","carrot"], ["cat","dog","bird","fish"],
    ["house","door","cup","book"], ["sun","moon","star","tree"], ["hat","shoe","umbrella","ball"], ["flower","bee","milk","egg"],
    ["train","plane","bike","rocket"], ["pig","cow","lion","frog"], ["bread","cake","corn","cheese"], ["sock","shirt","pants","bag"],
    ["bed","chair","clock","spoon"], ["cloud","rain","leaf","rainbow"], ["balloon","drum","kite","robot"], ["butterfly","ant","mouse","turtle"]];
  const SETNAME = ["타는 것", "동물 친구", "먹는 것", "동물 친구 둘", "집에 있는 것", "하늘과 나무", "내 물건", "이것저것", "타는 것 둘", "동물 친구 셋", "먹는 것 둘", "입는 것", "집에 있는 것 둘", "날씨와 하늘", "놀잇감", "작은 친구"];
  const shadow = (l, set) => [{say: l === "ko" ? [["어? 어두워졌어. 그림자만 보여!", K], ["그림자와 주인을 선으로 이어 줘.", K]] : [["Find the shadow!", E]], items: shuffle(set).map(id => ({id, a: `<div class="shadow">${pic(id)}</div>`, b: pic(id), say: [[W(id)[l], l === "ko" ? K : E]]}))}];
  const wordPic = (l, set) => [{say: l === "ko" ? [["글자와 그림을 선으로 이어 줘.", K]] : [["Match the word and the picture.", E]], items: shuffle(set).slice(0, 3).map(id => ({id, a: txt(W(id)[l]), b: pic(id), say: [[W(id)[l], l === "ko" ? K : E]]}))}];
  const CAT = {ride: ["타는 것", ["bus","car","boat","train","plane","bike","rocket"]], animal: ["동물", ["rabbit","bear","duck","cat","dog","bird","fish","pig","cow","lion","frog","mouse","turtle"]],
    food: ["먹는 것", ["apple","banana","grape","carrot","milk","egg","bread","cake","corn","cheese"]], wear: ["입는 것", ["hat","shoe","sock","shirt","pants"]],
    home: ["집 안에 있는 것", ["cup","book","bed","chair","clock","spoon"]], out: ["밖에 있는 것", ["sun","moon","star","tree","cloud","rainbow","flower"]]};
  const duo = ids => svg("0 0 132 66", ids.map((id, i) => g(PIC[id](), 33 + i*66, 43)).join(""));
  const catQ = (ka, kb, n) => shuffle(pickN(CAT[ka][1], n/2).map(t => [t, ka]).concat(pickN(CAT[kb][1], n/2).map(t => [t, kb]))).map(([t, k]) => ({prompt: pic(t), say: [[W(t).ko + ".", K], [`${CAT[ka][0]}일까, ${CAT[kb][0]}일까?`, K]], answer: k, yes: [[W(t).ko + ",", K], [CAT[k][0] + "!", K]],
    choices: [ka, kb].map(x => ({id: x, html: duo(pickN(CAT[x][1], 2, [t])), cap: CAT[x][0], say: [[CAT[x][0] + ".", K]]}))}));
  const catLesson = (ka, kb) => ({stage: "2단계 · 갈래 나누기", t: `${CAT[ka][0]}, ${CAT[kb][0]}`, steps: [
    c => teach(c, [ka, kb].map(x => ({pic: svg("0 0 198 66", pickN(CAT[x][1], 3).map((id, i) => g(PIC[id](), 33 + i*66, 43)).join("")), small: CAT[x][0], say: [[CAT[x][0], K]]}))),
    c => quiz(c, catQ(ka, kb, 6)), c => quiz(c, catQ(ka, kb, 6))]});
  const txt = t => `<div class="ctext${String(t).length > 5 ? " xlong" : String(t).length > 2 ? " long" : String(t).length > 1 ? " mid" : ""}">${esc(t)}</div>`;
  const lang2 = l => l === "ko" ? K : E;
  /* 영어 낱말 앞에 붙는 말: an apple, the sun, milk(셀 수 없는 것은 그대로) */
  const an = w => /^(milk|bread|corn|cheese|pants|rain)$/.test(w) ? w : /^(sun|moon)$/.test(w) ? "the " + w : (/^[aeiou]/.test(w) ? "an " : "a ") + w;

  /* ---- 묻는 꼴 ---- */
  const hearPic = (l, targets, pool, n) => targets.map(t => ({   // 듣고 그림 고르기
    say: l === "ko" ? [[W(t).ko + "!", K], [W(t).ko + " 어디 있지?", K]] : [[W(t).en + "!", E], ["Where is the " + W(t).en + "?", E]], answer: t, key: t,
    choices: shuffle([t].concat(pickN(pool, n - 1, [t]))).map(id => ({id, html: pic(id), cap: W(id)[l], say: l === "ko" ? [["이건 " + W(id).ko + ".", K]] : [["That's " + an(W(id).en) + ".", E]]}))}));
  const readPic = (l, targets, pool, n, aloud) => targets.map(t => ({   // 글자 보고 그림 고르기
    prompt: txt(W(t)[l]), say: aloud ? (l === "ko" ? [[W(t).ko, K], ["이 글자의 그림은 뭘까?", K]] : [[W(t).en, E], ["Which picture is it?", E]]) : (l === "ko" ? [["글자를 읽고 그림을 골라 봐.", K]] : [["Read it and find the picture.", E]]), answer: t, key: t,
    choices: shuffle([t].concat(pickN(pool, n - 1, [t]))).map(id => ({id, html: pic(id), cap: W(id)[l], say: [[W(id)[l], lang2(l)]]}))}));
  const hearText = (l, items, pool, n) => items.map(it => ({   // 듣고 글자 고르기. it: [글자, 소리]
    say: l === "ko" ? [[it[1] + "!", K], [it[1] + " 글자는 어디 있지?", K]] : [[it[1] + "!", E], ["Where is " + it[1] + "?", E]], answer: it[0], yes: [[it[1], lang2(l)]],
    choices: shuffle([it].concat(shuffle(pool.filter(p => p[0] !== it[0])).slice(0, n - 1))).map(p => ({id: p[0], html: txt(p[0]), text: true, say: [[l === "ko" ? "이건 " + p[1] + "." : "That's " + p[1] + ".", lang2(l)]]}))}));
  const wk = (sub, prev, n) => { const w = shuffle(Object.keys(S.weak[sub] || {}).filter(id => prev.includes(id))).slice(0, n); return w.concat(pickN(prev, n - w.length, w)); };   // 헷갈려 한 낱말을 먼저 다시 낸다
  const wordCards = (l, set, bigText) => set.map(id => ({pic: pic(id), [bigText ? "big" : "small"]: W(id)[l], say: [[W(id)[l], lang2(l)]]}));

  /* 낱말 묶음마다 하나씩 있는 이야기. w: 낱말 → [이야기 속 한 줄, 친구가 찾는 까닭] */
  const TH = [
    {fr: "rabbit", pre: "토끼가 할머니 댁에 가요. 할머니 댁은 산 넘고 강 건너, 아주아주 멀어요. “뭘 타고 갈까?”", end: "똑똑똑! “할머니, 저 왔어요!” 할머니가 토끼를 꼭 안아 줬어요. 바퀴도 데굴데굴, 따라 들어왔어요.",
      w: {bus: ["부릉부릉! 버스를 타고 산을 넘어요. 영차, 영차!", "산을 넘어야 해. 부릉부릉, 큰 차를 탈래!"], car: ["빵빵! 자동차를 타고 들판을 달려요. 쌩쌩!", "들판을 달려야 해. 빵빵, 작은 차를 탈래!"], boat: ["뿌우! 배를 타고 강을 건너요. 출렁출렁!", "강을 건너야 해. 물 위에 뜨는 걸 탈래!"], wheel: ["어? 바퀴가 혼자 데굴데굴 굴러가요. 바퀴야, 너도 할머니 댁에 가니?", "데굴데굴 굴러가던 친구가 어디 갔지?"]}},
    {fr: "pig", pre: "돼지가 술래예요. “꼭꼭 숨어라, 머리카락 보일라!” 하나, 둘, 셋! 친구들이 후다닥 숨었어요.", end: "“다 찾았다!” 그때 달팽이가 말했어요. “나 이제 다 숨었어!” 모두 깔깔 웃었어요.",
      w: {rabbit: ["토끼는 풀숲에 숨었어요. 그런데 긴 귀가 쫑긋! 다 보여요.", "풀숲에 긴 귀가 쫑긋 보인다! 누구지?"], bear: ["곰은 나무 뒤에 숨었어요. 그런데 커다란 엉덩이가 불룩! 다 보여요.", "나무 뒤에 큰 엉덩이가 보인다! 누구지?"], duck: ["오리는 연못에 숨었어요. 그런데 꽥! 소리를 내 버렸어요.", "연못에서 꽥 소리가 났어! 누구지?"], snail: ["달팽이는요? 느릿느릿, 아직도 숨으러 가는 중이에요.", "아직도 느릿느릿 가는 친구는 누구지?"]}},
    {fr: "bear", pre: "꼬르륵! 곰의 배에서 천둥소리가 나요. “아이, 배고파. 딱 하나만 먹어야지.”", end: "곰의 배가 산처럼 볼록해졌어요. “딱 하나만 먹으려고 했는데…” 곰은 그대로 쿨쿨 잠이 들었어요.",
      w: {apple: ["아삭! 빨간 사과를 먹었어요. 음, 딱 하나만 더!", "빨갛고 아삭아삭한 게 먹고 싶어!"], banana: ["쭈욱! 노란 바나나를 먹었어요. 음, 딱 하나만 더!", "길고 노란 걸 쭈욱 까 먹고 싶어!"], grape: ["톡톡! 동글동글 포도를 먹었어요. 음, 진짜 딱 하나만 더!", "동글동글한 걸 톡톡 따 먹고 싶어!"], carrot: ["오도독! 주황색 당근까지 먹었어요. 어? 이건 토끼 건데!", "토끼가 좋아하는 오도독한 게 먹고 싶어!"]}},
    {fr: "frog", pre: "비 오는 날이에요. 똑똑똑! 누가 개구리네 문을 두드려요. “누구세요?”", end: "작은 집이 꽉 찼어요. 다 같이 따뜻한 차를 호호 불어 마셨어요. 창밖에서 물고기가 첨벙! 인사했어요.",
      w: {cat: ["야옹, 나야. 비가 와서 추워. 고양이가 들어왔어요.", "야옹 소리가 났어! 누가 왔지?"], dog: ["멍멍, 나야. 나도 들어가도 돼? 강아지가 들어왔어요.", "멍멍 소리가 났어! 누가 왔지?"], bird: ["짹짹, 나야. 날개가 다 젖었어. 새가 들어왔어요.", "짹짹 소리가 났어! 누가 왔지?"], fish: ["찰방찰방! 물고기는 비가 좋대요. 나는 밖에서 놀래!", "비가 와도 신나는 친구는 누구지?"]}},
    {fr: "duck", pre: "오리가 새집으로 이사했어요. 처음 온 집이라 가슴이 두근두근해요. “어디, 들어가 볼까?”", end: "오리는 책을 딱 한 장 읽고 스르르 잠이 들었어요. 새집아, 잘 부탁해.",
      w: {house: ["짜잔! 빨간 지붕, 오리의 새집이에요.", "빨간 지붕 우리 집이 어디더라?"], door: ["끼이익! 문을 열었어요. 계세요? 아, 여긴 내 집이지!", "들어가려면 끼이익, 뭘 열어야 하지?"], cup: ["짐을 날랐더니 목이 말라요. 컵에 물을 따라 꿀꺽꿀꺽!", "목말라! 물은 어디에 따라 마시지?"], book: ["마지막 상자에는 책이 들어 있어요. 오리가 제일 좋아하는 책이에요.", "자기 전에 읽을 거야. 어디 있지?"]}},
    {fr: "cat", pre: "고양이가 나무를 타고 지붕 위에 올라갔어요. “하늘에는 누가 살까? 오늘은 끝까지 볼 거야.”", end: "고양이는 별을 다 세지 못하고 잠이 들었어요. 나무가 잎으로 살며시 덮어 줬어요.",
      w: {sun: ["낮에는 해가 살아요. 쨍쨍! 아이, 눈부셔.", "낮에 쨍쨍, 눈부신 건 누구지?"], moon: ["해가 집에 가면 달이 나와요. 둥실, 노란 달.", "밤에 둥실 뜨는 노란 건 누구지?"], star: ["달 옆에는 별이 살아요. 반짝반짝, 하나, 둘, 셋.", "작고 반짝반짝하는 건 누구지?"], tree: ["쏴아! 나무가 말해요. 고양이야, 이제 내려와. 잘 시간이야.", "나를 지붕까지 올려 준 친구는 누구지?"]}},
    {fr: "dog", pre: "“산책 가자!” 강아지가 꼬리를 흔들어요. 그런데 잠깐, 챙길 게 있어요.", end: "모자 쓰고, 신발 신고, 우산 들고, 공 물고! 어휴, 무거워. 그래도 강아지는 신나게 달려 나갔어요. 멍멍!",
      w: {hat: ["해가 쨍쨍하니까 모자를 쏙!", "해가 쨍쨍해. 머리에 쓰는 게 어디 있지?"], shoe: ["발이 아프니까 신발을 쏙쏙! 어? 강아지는 발이 네 개네.", "발이 아파. 발에 신는 게 어디 있지?"], umbrella: ["비가 올지도 모르니까 우산을 활짝!", "비가 올지도 몰라. 활짝 펴는 게 어디 있지?"], ball: ["제일 중요한 건 공! 통통통, 이건 꼭 가져가야지.", "제일 중요한 거! 통통 튀는 게 어디 있지?"]}},
    {fr: "lion", pre: "아침이에요. 사자가 하품을 해요. “아함, 배고파. 어흥 하고 소리칠 힘도 없네.”", end: "든든히 먹은 사자가 크게 외쳤어요. “어흥! 좋은 아침!” 꽃도 벌도 깜짝 놀랐어요.",
      w: {flower: ["꽃이 활짝 피었어요. 킁킁, 좋은 냄새! 그런데 꽃은 못 먹어요.", "킁킁, 좋은 냄새가 나! 뭐지?"], bee: ["붕붕! 벌이 날아왔어요. 사자야, 꿀 줄까?", "붕붕 소리가 나! 누구지?"], milk: ["하얀 우유를 꿀꺽꿀꺽! 사자 수염이 하얘졌어요.", "하얗고 꿀꺽꿀꺽 마시는 게 먹고 싶어!"], egg: ["톡! 달걀을 깨서 지글지글. 음, 맛있는 냄새!", "톡 깨서 지글지글 굽는 게 먹고 싶어!"]}},
    {fr: "rabbit", pre: "토끼가 밤하늘을 봐요. “달나라에 가고 싶어! 뭘 타면 갈 수 있을까?”", end: "토끼는 달나라에 도착했어요. 달에서 보니 우리 집이 콩알만 해요. “엄마, 나 여기 있어요!”",
      w: {train: ["칙칙폭폭! 기차를 탔어요. 멀리멀리 갔지만 달은 아직 높아요.", "칙칙폭폭, 길게 달리는 걸 타 볼래!"], plane: ["슈웅! 비행기를 탔어요. 구름 위까지 갔지만 달은 아직 높아요.", "슈웅, 구름 위를 나는 걸 타 볼래!"], bike: ["따르릉! 자전거도 타 봤어요. 영차영차. 에구, 다리만 아파요.", "따르릉, 발로 굴리는 걸 타 볼래!"], rocket: ["그래, 로켓이다! 셋, 둘, 하나, 발사! 슈우웅!", "달나라까지 슈우웅 솟는 걸 탈래!"]}},
    {fr: "duck", pre: "오리가 농장에 놀러 갔어요. 오늘은 농장 노래자랑이에요! “누가 누가 잘하나?”", end: "꿀꿀, 음매, 어흥, 개굴! 다 같이 부르니 제일 멋진 노래가 됐어요. 오리도 꽥꽥!",
      w: {pig: ["돼지가 노래해요. 꿀꿀꿀! 박수 짝짝짝.", "꿀꿀 노래한 친구는 누구지?"], cow: ["소가 노래해요. 음매애! 박수 짝짝짝.", "음매 노래한 친구는 누구지?"], lion: ["어? 사자도 왔어요. 어흥! 모두 깜짝 놀라 숨었어요.", "어흥 해서 모두 놀라게 한 친구는 누구지?"], frog: ["개구리가 폴짝 나와 노래해요. 개굴개굴! 모두 다시 나왔어요.", "개굴개굴 노래한 친구는 누구지?"]}},
    {fr: "pig", pre: "오늘은 돼지의 생일이에요! 친구들이 선물을 하나씩 들고 왔어요. “뭘까, 뭘까?”", end: "“생일 축하합니다!” 후우, 촛불을 껐어요. 모두 사이좋게 나눠 먹었어요. 쥐는 치즈를 한 입 더!",
      w: {bread: ["토끼의 선물은 폭신폭신 빵!", "폭신폭신한 선물은 어디 있지?"], cake: ["곰의 선물은 촛불을 꽂은 케이크!", "촛불을 꽂은 선물은 어디 있지?"], corn: ["오리의 선물은 알알이 노란 옥수수!", "알알이 노란 선물은 어디 있지?"], cheese: ["쥐의 선물은 구멍이 송송 난 치즈! 어? 한 입 먹은 자국이 있네.", "구멍이 송송 난 선물은 어디 있지?"]}},
    {fr: "bear", pre: "곰이 혼자서 옷을 입어요. “나도 이제 혼자 할 수 있어!” 그런데…", end: "다 입었다! 곰은 거울을 보고 씩 웃었어요. “나 혼자 했어!” 어? 그런데 신발을 거꾸로 신었네요.",
      w: {sock: ["양말을 귀에 걸었어요. 아니, 아니! 양말은 발에 쏙!", "발에 쏙 신는 건 뭐지?"], shirt: ["셔츠에 다리를 넣었어요. 아니, 아니! 셔츠는 팔에 쑥!", "팔을 쑥 넣는 건 뭐지?"], pants: ["바지를 머리에 썼어요. 아니, 아니! 바지는 다리에 쑥쑥!", "다리를 쑥쑥 넣는 건 뭐지?"], bag: ["가방은요? 어깨에 영차! 이건 한 번에 맞았어요!", "어깨에 영차 메는 건 뭐지?"]}},
    {fr: "cat", pre: "밤이 됐어요. 엄마가 말해요. “잘 시간이야.” 고양이가 말해요. “잠깐만요, 딱 하나만 더요!”", end: "고양이는 침대에 쏙 들어갔어요. “딱 한 번만 더 안아 주세요.” 엄마가 꼭 안아 줬어요. 잘 자, 고양이야.",
      w: {bed: ["침대가 폭신폭신 기다려요. 그런데 고양이는 아직 안 졸려요.", "폭신폭신 눕는 곳이 어디지?"], chair: ["의자에 털썩 앉았어요. 딱 한 번만 더 앉을래요!", "딱 한 번만 더 앉을래! 어디지?"], clock: ["똑딱똑딱, 시계가 말해요. 벌써 밤이야, 밤이야.", "똑딱똑딱 소리가 나! 뭐지?"], spoon: ["딱 한 입만 더요! 숟가락으로 냠냠. 아함, 하품이 나와요.", "딱 한 입만 더! 뭘로 먹지?"]}},
    {fr: "frog", pre: "개구리가 소풍을 가려고 해요. 창밖을 봤어요. “오늘 날씨는 어떨까?”", end: "개구리는 무지개 아래에서 도시락을 먹었어요. 비 온 뒤 소풍이 제일 좋아. 개굴!",
      w: {cloud: ["뭉게뭉게! 구름이 몰려와요. 어, 어? 안 되는데.", "뭉게뭉게 몰려오는 하얀 게 뭐지?"], rain: ["주룩주룩! 비가 와요. 소풍은 다 틀렸네.", "주룩주룩 내리는 게 뭐지?"], leaf: ["개구리는 커다란 나뭇잎을 썼어요. 나뭇잎 우산이다! 그래도 갈 거야.", "우산으로 쓸 커다란 게 어디 있지?"], rainbow: ["어? 비가 뚝 그쳤어요. 하늘에 알록달록 무지개가 떴어요!", "비가 그치면 뜨는 알록달록한 게 뭐지?"]}},
    {fr: "dog", pre: "강아지가 장난감 상자를 열었어요. “오늘은 뭐 하고 놀까? 다 하고 싶은데!”", end: "강아지와 로봇은 장난감을 상자에 쏙쏙 넣었어요. 다 놀고 정리까지, 참 잘했어요!",
      w: {balloon: ["풍선을 후우 불었어요. 둥실둥실! 어어, 강아지도 같이 떠올라요.", "후우 불면 둥실 뜨는 걸로 놀래!"], drum: ["북을 쳤어요. 둥둥둥! 옆집 고양이가 귀를 막았어요.", "둥둥둥 소리 나는 걸로 놀래!"], kite: ["연을 날렸어요. 훨훨! 줄을 잡고 달려요.", "하늘에 훨훨 날리는 걸로 놀래!"], robot: ["로봇을 켰어요. 삐리삐리! 강아지야, 이제 정리할 시간이야.", "삐리삐리 말하는 친구는 어디 있지?"]}},
    {fr: "lion", pre: "커다란 사자가 낮잠을 자요. 드르렁! 그런데 누가 자꾸 간질간질해요.", end: "에, 에, 에취! 작은 친구들이 깜짝 놀랐어요. 사자가 웃으며 말했어요. “괜찮아, 같이 낮잠 자자.”",
      w: {butterfly: ["팔랑팔랑! 나비가 사자 코에 앉았어요. 간질간질.", "코에 앉은 팔랑팔랑 친구는 누구지?"], ant: ["영차영차! 개미가 사자 발등을 넘어가요. 간질간질.", "발등을 넘는 영차영차 친구는 누구지?"], mouse: ["찍찍! 쥐가 사자 갈기 속에서 숨바꼭질해요. 간질간질.", "갈기 속에 숨은 찍찍 친구는 누구지?"], turtle: ["엉금엉금! 거북이는 이제야 사자 꼬리에 도착했어요.", "이제야 도착한 엉금엉금 친구는 누구지?"]}}];
  const LW = {}; TH.forEach(t => Object.assign(LW, t.w));
  const askPic = (targets, pool, n) => targets.map(t => ({   // 이야기 속 친구가 까닭을 말하고 찾아 달라고 한다
    say: [[LW[t][1], K], [W(t).ko + " 어디 있지?", K]], answer: t, key: t, yes: [[W(t).ko + "!", K], ["찾았다! 고마워.", K]],
    choices: shuffle([t].concat(pickN(pool, n - 1, [t]))).map(id => ({id, html: pic(id), cap: W(id).ko, say: [["이건 " + W(id).ko + ".", K]]}))}));

  /* ================= 한글 ================= */
  const ko = [];
  SETS.forEach((set, i) => { const prev = SETS.slice(0, i).flat(), pool = prev.concat(set);
    ko.push({stage: "1단계 · 낱말 듣기", t: SETNAME[i], fr: TH[i].fr, story: {intro: TH[i].pre, outro: TH[i].end}, steps: [
      c => teach(c, set.map(id => ({pic: pic(id), small: W(id).ko, say: [[LW[id][0], K], [W(id).ko, K]]}))),
      c => quiz(c, askPic(shuffle(set), set, 2)),
      c => pairs(c, shadow("ko", set)),
      c => quiz(c, askPic(shuffle(set), set, 3))]}); });
  ko.push(catLesson("ride", "animal"), catLesson("food", "wear"), catLesson("animal", "food"), catLesson("home", "out"));
  SETS.forEach((set, i) => { const prev = SETS.slice(0, i).flat(), pool = prev.concat(set), T = id => [W(id).ko, W(id).ko];
    ko.push({stage: "3단계 · 통글자", t: SETNAME[i] + " 글자", steps: [
      c => teach(c, wordCards("ko", set, true)),
      c => quiz(c, readPic("ko", shuffle(set), pool, 2, true)),
      c => pairs(c, wordPic("ko", set)),
      c => quiz(c, hearText("ko", shuffle(set).concat(pickN(prev, 1)).map(T), pool.map(T), i ? 3 : 2))]}); });
  const VOW = [["ㅏ","아"], ["ㅑ","야"], ["ㅓ","어"], ["ㅕ","여"], ["ㅗ","오"], ["ㅛ","요"], ["ㅜ","우"], ["ㅠ","유"], ["ㅡ","으"], ["ㅣ","이"]];
  for (let i = 0; i < VOW.length; i += 2) { const two = VOW.slice(i, i + 2), known = VOW.slice(0, i + 2);
    ko.push({stage: "4단계 · 모음", t: two.map(v => v[0]).join(" "), steps: [
      c => teach(c, two.map(v => ({big: v[0], small: v[1], say: [[v[1], K]]}))),
      c => trace(c, two.map(v => ({text: v[0], label: v[1], say: [[v[1], K]]}))),
      c => quiz(c, hearText("ko", shuffle(two.concat(two)).concat(pickN(known, 1)), known, Math.min(3, known.length)))]}); }
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", cho = w => CHO[Math.floor((w.charCodeAt(0) - 0xAC00)/588)];
  const CON = [["ㄱ","기역","bear"], ["ㄴ","니은","tree"], ["ㄷ","디귿","moon"], ["ㄹ","리을",null], ["ㅁ","미음","door"], ["ㅂ","비읍","bus"], ["ㅅ","시옷","apple"],
    ["ㅇ","이응","duck"], ["ㅈ","지읒","house"], ["ㅊ","치읓","book"], ["ㅋ","키읔","cup"], ["ㅌ","티읕","rabbit"], ["ㅍ","피읖","grape"], ["ㅎ","히읗","sun"]];
  const firstKo = two => two.filter(v => v[2]).map(v => { const same = WORDS.filter(w => cho(w.ko) === v[0]).map(w => w.id), t = pickN(same, 1)[0], others = pickN(WORDS.filter(w => cho(w.ko) !== v[0]).map(w => w.id), 2);
    return {prompt: txt(v[0]), say: [[v[1], K], [`${W(v[2]).ko}처럼 ${v[1]} 소리로 시작하는 건 뭘까?`, K]], answer: t, choices: shuffle([t].concat(others)).map(id => ({id, html: pic(id), cap: W(id).ko, say: [[W(id).ko, K]]}))}; });
  for (let i = 0; i < CON.length; i += 2) { const two = CON.slice(i, i + 2), known = CON.slice(0, i + 2).map(v => [v[0], v[1]]);
    ko.push({stage: "5단계 · 자음", t: two.map(v => v[0]).join(" "), steps: [
      c => teach(c, two.map(v => ({pic: v[2] ? pic(v[2]) : "", big: v[0], small: v[2] ? `${v[1]} · ${W(v[2]).ko}` : v[1], say: v[2] ? [[v[1], K], [W(v[2]).ko, K]] : [[v[1], K]]}))),
      c => trace(c, two.map(v => ({text: v[0], label: v[1], pic: v[2], say: [[v[1], K]]}))),
      c => quiz(c, hearText("ko", shuffle(two.concat(two)).map(v => [v[0], v[1]]).concat(pickN(known, 1)), known, Math.min(3, known.length))),
      c => quiz(c, (q => q.concat(shuffle(q)))(firstKo(two)))]}); }
  const SND = {ㄱ:"그", ㄴ:"느", ㄷ:"드", ㄹ:"르", ㅁ:"므", ㅂ:"브", ㅅ:"스", ㅇ:"이응", ㅈ:"즈", ㅊ:"츠", ㅋ:"크", ㅌ:"트", ㅍ:"프", ㅎ:"흐", ㅏ:"아", ㅓ:"어", ㅗ:"오", ㅜ:"우", ㅡ:"으", ㅣ:"이", ㅠ:"유"};
  const SYL = [[["ㄱ","ㅏ","가"], ["ㄴ","ㅏ","나"], null], [["ㅁ","ㅗ","모"], ["ㅈ","ㅏ","자"], "hat"], [["ㅇ","ㅗ","오"], ["ㄹ","ㅣ","리"], "duck"], [["ㄴ","ㅏ","나"], ["ㅁ","ㅜ","무"], "tree"], [["ㅍ","ㅗ","포"], ["ㄷ","ㅗ","도"], "grape"], [["ㅇ","ㅜ","우"], ["ㅇ","ㅠ","유"], "milk"]];
  SYL.forEach(([a, b, word], i) => { const known = SYL.slice(0, i + 1).flatMap(x => [x[0], x[1]]).map(s => [s[2], s[2]]), words = SYL.slice(0, i + 1).map(x => x[2]).filter(Boolean);
    ko.push({stage: "6단계 · 글자 합치기", t: a[2] + " " + b[2] + (word ? ` (${W(word).ko})` : ""), steps: [
      c => merge(c, [a, b].map(s => ({a: s[0], b: s[1], out: s[2], sa: SND[s[0]], sb: SND[s[1]], ask: [["두 조각을 눌러서 합쳐 봐.", K]]}))),
      c => trace(c, [a, b].map(s => ({text: s[2], say: [[s[2], K]]}))),
      c => quiz(c, hearText("ko", shuffle([a, b, a, b]).map(s => [s[2], s[2]]), known, Math.min(3, known.length)))].concat(
      words.length ? [c => quiz(c, readPic("ko", shuffle(words).slice(0, 4), words.concat(["bus", "cat", "ball", "star"]), 3, false))] : [])}); });

  /* ================= 영어 ================= */
  const en = [];
  SETS.forEach((set, i) => { const prev = SETS.slice(0, i).flat(), pool = prev.concat(set);
    en.push({stage: "1단계 · 낱말 듣기", t: SETNAME[i], fr: TH[i].fr, story: {intro: TH[i].pre + " 그런데 여기서는 모두 영어로 말해요. 잘 들어 봐요!", outro: TH[i].end}, steps: [
      c => teach(c, wordCards("en", set)),
      c => quiz(c, hearPic("en", shuffle(set).concat(wk("en", prev, 1)), pool, 2)),
      c => pairs(c, shadow("en", set)),
      c => quiz(c, hearPic("en", shuffle(set).concat(wk("en", prev, 2)), pool, 3))]}); });
  const S2 = "2단계 · 말 듣기", ENN = ["", "one", "two", "three", "four", "five"], ENT = ["apple", "ball", "star", "duck", "car", "egg", "cat", "dog"];
  const COL = [["red", C.RED], ["blue", C.BLUE], ["yellow", C.YEL], ["green", C.GRN], ["pink", C.PINK], ["orange", "#FF8A2A"], ["purple", "#8E5BD9"], ["black", "#222222"]];
  const blob = col => svg(VB, pa("M-22 -12Q-24 -32 -2 -31Q22 -32 23 -10Q25 12 2 12Q-20 13 -22 -12Z", col));
  const sized = (p, s) => svg(VB, g(PIC[p](), 0, -10 + 10*s, s));
  [COL.slice(0, 4), COL.slice(4)].forEach((four, i) => { const known = COL.slice(0, 4 + i*4);
    en.push({stage: S2, t: "색: " + four.map(x => x[0]).join(", "), steps: [
      c => teach(c, four.map(x => ({pic: blob(x[1]), small: x[0], say: [[x[0], E]]}))),
      c => quiz(c, shuffle(four.concat(four)).map(x => ({say: [[x[0] + "!", E], ["Where is " + x[0] + "?", E]], answer: x[0], choices: shuffle([x].concat(pickN(known, 2, [x]))).map(y => ({id: y[0], html: blob(y[1]), cap: y[0], say: [["That's " + y[0] + ".", E]]}))})))]}); });
  en.push({stage: S2, t: "수: one, two, three, four, five", steps: [
    c => teach(c, [1, 2, 3, 4, 5].map(n => ({pic: group(pickN(ENT, 1)[0], n), small: ENN[n], say: [[ENN[n], E]]}))),
    c => quiz(c, shuffle([1, 2, 3, 4, 5, 2, 4]).map(n => { const p = pickN(ENT, 1)[0]; return {say: [[ENN[n] + "!", E], ["Where is " + ENN[n] + "?", E]], answer: n, choices: shuffle([n].concat(pickN([1, 2, 3, 4, 5], 2, [n]))).map(x => ({id: x, html: group(p, x), cap: ENN[x], say: [["That's " + ENN[x] + ".", E]]}))}; }))]},
  {stage: S2, t: "I see a …", steps: [
    c => teach(c, pickN(SETS.slice(0, 4).flat(), 4).map(id => ({pic: pic(id), small: "I see " + an(id) + ".", say: [["I see " + an(id) + ".", E]]}))),
    c => quiz(c, pickN(SETS.slice(0, 8).flat(), 7).map(t => ({say: [["I see " + an(t) + ".", E]], answer: t, yes: [["Yes! " + an(t) + ".", E]], choices: shuffle([t].concat(pickN(SETS.slice(0, 8).flat(), 2, [t]))).map(id => ({id, html: pic(id), cap: id, say: [["That's " + an(id) + ".", E]]}))})))]},
  {stage: S2, t: "big, small", steps: [
    c => teach(c, [["big", 1], ["small", .45]].map(([w, s]) => ({pic: sized("ball", s), small: w, say: [[w, E], ["A " + w + " ball.", E]]}))),
    c => quiz(c, shuffle([1, 1, 1, 0, 0, 0]).map(big => { const p = pickN(ENT, 1)[0]; return {say: [["The " + (big ? "big " : "small ") + p + ".", E]], answer: big ? "big" : "small",
      choices: shuffle([{id: "big", html: sized(p, 1), cap: "big", say: [["That's big.", E]]}, {id: "small", html: sized(p, .45), cap: "small", say: [["That's small.", E]]}])}; }))]},
  {stage: S2, t: "two cats, three dogs", steps: [
    c => quiz(c, Array.from({length: 6}, () => { const p = pickN(ENT, 1)[0], o = pickN(ENT, 1, [p])[0], n = 2 + (Math.random()*3 | 0), m = pickN([1, 2, 3, 4], 1, [n])[0];
      return {say: [[ENN[n] + " " + p + "s.", E]], answer: "ok", yes: [["Yes! " + ENN[n] + " " + p + "s.", E]],
        choices: shuffle([{id: "ok", html: group(p, n), say: []}, {id: "n", html: group(p, m), say: [[ENN[m] + " " + p + (m > 1 ? "s." : "."), E]]}, {id: "t", html: group(o, n), say: [[ENN[n] + " " + o + "s.", E]]}])}; }))]});
  const KEYW = {A:"apple", B:"bus", C:"cat", D:"dog", E:"egg", F:"fish", G:"grape", H:"hat", K:"key", M:"moon", R:"rabbit", S:"sun", T:"tree", U:"umbrella", W:"wheel"};
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  for (let i = 0; i < 26; i += 3) { const three = ABC.slice(i, i + 3), known = ABC.slice(0, i + 3).map(x => [x, x]);
    en.push({stage: "3단계 · 알파벳", t: three.join(" "), steps: [
      c => teach(c, three.map(x => ({pic: KEYW[x] ? pic(KEYW[x]) : "", big: x, small: KEYW[x] || "", say: KEYW[x] ? [[x, E], [KEYW[x], E]] : [[x, E]]}))),
      c => trace(c, three.map(x => ({text: x, pic: KEYW[x], label: KEYW[x] || "", say: [[x, E]]}))),
      c => pairs(c, [{say: [["Match the big letter and the small letter.", E]], items: three.map(x => ({id: x, a: txt(x), b: txt(x.toLowerCase()), say: [[x, E]]}))}]),
      c => quiz(c, hearText("en", shuffle(three.concat(three)).map(x => [x, x]).concat(pickN(known, 1)), known, 3))]}); }
  const FL = Object.keys(KEYW);
  for (let i = 0; i < FL.length; i += 3) { const three = FL.slice(i, i + 3);
    en.push({stage: "4단계 · 첫 글자", t: three.join(" ") + "로 시작하는 낱말", steps: [
      c => teach(c, three.map(x => ({pic: pic(KEYW[x]), big: x, small: KEYW[x], say: [[x, E], [KEYW[x], E]]}))),
      c => quiz(c, shuffle(three.concat(three)).map(x => { const same = WORDS.filter(w => w.en[0].toUpperCase() === x).map(w => w.id), t = pickN(same, 1)[0], others = pickN(WORDS.filter(w => w.en[0].toUpperCase() !== x).map(w => w.id), 2);
        return {prompt: txt(x), say: [[x, E], ["Which one starts with " + x + "?", E]], answer: t, choices: shuffle([t].concat(others)).map(id => ({id, html: pic(id), cap: id, say: [[id, E]]}))}; }))]}); }
  [["bus","cat","dog","sun"], ["hat","cup","bee","key"], ["egg","car","ball","fish"], ["milk","moon","star","tree"]].forEach((set, i, all) => { const pool = all.slice(0, i + 1).flat(), T = id => [id, id];
    en.push({stage: "5단계 · 짧은 낱말", t: set.join(", "), steps: [
      c => teach(c, wordCards("en", set, true)),
      c => trace(c, set.slice(0, 2).map(id => ({text: id, pic: id, say: [[id, E]]}))),
      c => pairs(c, wordPic("en", set)),
      c => quiz(c, readPic("en", shuffle(set), pool, 3, true)),
      c => quiz(c, hearText("en", shuffle(set).map(T), pool.map(T), 3))]}); });

  /* ================= 수 ================= */
  const num = [], THINGS = ["apple", "ball", "star", "fish", "flower", "duck", "car", "egg"], thing = () => THINGS[Math.random()*THINGS.length | 0];
  const numCards = ns => ns.map(n => ({pic: group(thing(), n), big: String(n), say: Array.from({length: n}, (_, i) => [NAT[i + 1] + ",", K]).concat([[NAT[n] + "!", K]])}));
  const numChoices = (n, lo, hi, k) => shuffle([n].concat(pickN(Array.from({length: hi - lo + 1}, (_, i) => lo + i), k - 1, [n]))).map(x => ({id: x, html: txt(x), text: true, say: [["이건 " + NAT[x] + ".", K]]}));
  const countQ = (ns, lo, hi, k) => ns.map(n => ({prompt: group(thing(), n), say: [["몇 개일까? 하나씩 세어 봐.", K]], answer: n, key: n, yes: [[NAT[n] + "!", K]], choices: numChoices(n, lo, hi, k)}));
  const hearNum = (ns, lo, hi, k) => ns.map(n => ({say: [[NAT[n] + "!", K], ["숫자를 골라 봐.", K]], answer: n, key: n, yes: [[NAT[n] + "!", K]], choices: numChoices(n, lo, hi, k)}));
  const give = ns => ns.map(n => ({n, pic: thing()}));
  const compare = (pairs, more) => pairs.map(([a, b]) => { const p = thing(); return {say: [[more ? "어느 쪽이 더 많을까?" : "어느 쪽이 더 적을까?", K]], answer: more ? Math.max(a, b) : Math.min(a, b), yes: [[more ? "이쪽이 더 많아!" : "이쪽이 더 적어!", K]],
    choices: [a, b].map(x => ({id: x, html: group(p, x), cap: String(x), say: [["이쪽은 " + NAT[x] + ".", K]]}))}; });
  const numPair = ns => [{say: [["숫자와 개수를 선으로 이어 줘.", K]], items: ns.map(n => ({id: n, a: txt(n), b: group(thing(), n), say: [[NAT[n], K]]}))}];
  const sizeQ = (k, big) => Array.from({length: k}, () => { const p = thing(), one = s => svg(VB, g(PIC[p](), 0, -10 + 10*s, s)); return {say: [[big ? "어느 것이 더 클까?" : "어느 것이 더 작을까?", K]], answer: big ? "big" : "small", yes: [[big ? "이게 더 커!" : "이게 더 작아!", K]],
    choices: shuffle([{id: "big", html: one(1), say: [["이건 큰 거.", K]]}, {id: "small", html: one(.45), say: [["이건 작은 거.", K]]}])}; });
  const SHP = [["s_circle","동그라미"], ["s_tri","세모"], ["s_square","네모"]];
  const row = (ids) => svg(`0 0 ${(ids.length + 1)*60} 66`, ids.map((id, i) => g(PIC[id](), 30 + i*60, 43, .85)).join("") + `<rect x="${ids.length*60 + 6}" y="8" width="48" height="50" rx="8" fill="#fff" stroke="${C.INK}" stroke-width="2" stroke-dasharray="5 4"/><text x="${ids.length*60 + 30}" y="45" font-family="Big" font-size="30" fill="${C.INK}" text-anchor="middle">?</text>`);
  const pattern = (unit, times, k) => Array.from({length: k}, () => { const ids = pickN(THINGS, new Set(unit).size), seqp = Array.from({length: unit.length*times}, (_, i) => ids[unit[i % unit.length]]), cut = seqp.length - 1 - (Math.random()*unit.length | 0), ans = seqp[cut];
    return {prompt: row(seqp.slice(0, cut)), say: [["차례를 잘 봐. 다음에는 뭐가 올까?", K]], answer: ans, choices: shuffle(ids.concat(ids.length < 3 ? pickN(THINGS, 1, ids) : [])).map(id => ({id, html: pic(id), say: [[W(id).ko, K]]}))}; });
  const plus = (pairs, hi) => pairs.map(([a, b]) => { const p = thing(); return {prompt: `<div class="sum">${group(p, a)}<b>+</b>${group(p, b)}</div>`, say: [[NAT[a] + ",", K], [`그리고 ${NAT[b]}.`, K], ["모두 몇 개일까?", K]], answer: a + b, yes: [[`모두 ${NAT[a + b]}!`, K]], choices: numChoices(a + b, Math.max(1, a + b - 2), Math.min(hi, a + b + 2), 3)}; });
  const R = (lo, hi) => lo + (Math.random()*(hi - lo + 1) | 0), sums = (k, hi) => Array.from({length: k}, () => { const a = R(1, hi - 1); return [a, R(1, hi - a)]; });
  num.push({stage: "1단계 · 다섯까지 세기", t: "1, 2, 3", steps: [c => teach(c, numCards([1, 2, 3])), c => quiz(c, countQ([1, 2, 3, 2, 3], 1, 3, 2)), c => giveN(c, give([2, 3, 1]))]},
    {stage: "1단계 · 다섯까지 세기", t: "4, 5", steps: [c => teach(c, numCards([4, 5])), c => quiz(c, countQ([4, 5, 3, 5, 4], 1, 5, 3)), c => giveN(c, give([4, 5, 3]))]},
    {stage: "1단계 · 다섯까지 세기", t: "1부터 5까지", steps: [c => quiz(c, countQ(shuffle([1, 2, 3, 4, 5]), 1, 5, 3)), c => pairs(c, numPair([1, 2, 3]).concat(numPair([3, 4, 5]))), c => quiz(c, hearNum(shuffle([1, 2, 3, 4, 5]), 1, 5, 3)), c => giveN(c, give([5, 2, 4]))]},
    {stage: "2단계 · 열까지 세기", t: "6, 7", steps: [c => teach(c, numCards([6, 7])), c => quiz(c, countQ([6, 7, 5, 7, 6], 4, 7, 3)), c => giveN(c, give([6, 7]))]},
    {stage: "2단계 · 열까지 세기", t: "8, 9, 10", steps: [c => teach(c, numCards([8, 9, 10])), c => quiz(c, countQ([8, 9, 10, 9, 8], 6, 10, 3)), c => giveN(c, give([8, 10]))]},
    {stage: "2단계 · 열까지 세기", t: "1부터 10까지", steps: [c => quiz(c, countQ(shuffle([3, 6, 8, 10, 7]), 1, 10, 3)), c => pairs(c, numPair([6, 7, 8]).concat(numPair([8, 9, 10]))), c => quiz(c, hearNum(shuffle([2, 5, 7, 9, 10]), 1, 10, 3)), c => giveN(c, give([7, 9]))]},
    {stage: "3단계 · 견주기와 모양", t: "큰 것, 작은 것", steps: [c => quiz(c, sizeQ(4, true)), c => quiz(c, sizeQ(4, false))]},
    {stage: "3단계 · 견주기와 모양", t: "더 많은 쪽", steps: [c => quiz(c, compare([[1, 4], [5, 2], [2, 6], [7, 3], [3, 5]], true))]},
    {stage: "3단계 · 견주기와 모양", t: "더 적은 쪽", steps: [c => quiz(c, compare([[4, 5], [6, 5], [3, 4]], true)), c => quiz(c, compare([[1, 4], [5, 2], [4, 3], [6, 7]], false))]},
    {stage: "3단계 · 견주기와 모양", t: "동그라미, 세모, 네모", steps: [c => teach(c, SHP.map(s => ({pic: pic(s[0]), small: s[1], say: [[s[1], K]]}))),
      c => quiz(c, shuffle(SHP.concat(SHP)).map(s => ({say: [[s[1] + "!", K], [s[1] + " 어디 있지?", K]], answer: s[0], choices: shuffle(SHP).map(x => ({id: x[0], html: pic(x[0]), cap: x[1], say: [["이건 " + x[1] + ".", K]]}))})))]},
    {stage: "4단계 · 차례 찾기", t: "하나씩 번갈아", steps: [c => quiz(c, pattern([0, 1], 3, 5))]},
    {stage: "4단계 · 차례 찾기", t: "둘, 하나 번갈아", steps: [c => quiz(c, pattern([0, 0, 1], 2, 3).concat(pattern([0, 1, 1], 2, 3)))]},
    {stage: "4단계 · 차례 찾기", t: "셋이 번갈아", steps: [c => quiz(c, pattern([0, 1, 2], 2, 5))]},
    {stage: "5단계 · 모으기", t: "하나 더", steps: [c => quiz(c, plus([[1, 1], [2, 1], [3, 1], [4, 1]], 5)), c => quiz(c, plus([[5, 1], [7, 1], [6, 1], [8, 1]], 10))]},
    {stage: "5단계 · 모으기", t: "다섯까지 모으기", steps: [c => quiz(c, plus(sums(5, 5), 5)), c => giveN(c, give([3, 5]))]},
    {stage: "5단계 · 모으기", t: "열까지 모으기", steps: [c => quiz(c, plus(sums(6, 10), 10))]});

  const ins = (afterT, L) => num.splice(num.findIndex(l => l.t === afterT) + 1, 0, L);
  const ANI = ["rabbit", "bear", "duck", "cat", "dog", "pig", "frog", "lion"], ORD = ["첫째", "둘째", "셋째", "넷째"];
  const line = ids => svg(`0 0 ${(ids.length + 1)*60} 66`, g(PIC.bus(), 30, 43, .8) + ids.map((id, i) => g(PIC[id](), 92 + i*60, 43, .85)).join(""));
  const ordQ = (k, max) => Array.from({length: k}, () => { const ids = pickN(ANI, max), i = Math.random()*max | 0;
    return {prompt: line(ids), say: [["버스 타는 줄이야. 버스에서 가장 가까운 친구가 첫째야.", K], [`${ORD[i]}는 누구일까?`, K]], answer: ids[i], yes: [[ORD[i] + "는", K], [W(ids[i]).ko + "!", K]], choices: shuffle([ids[i]].concat(pickN(ids, 2, [ids[i]]))).map(id => ({id, html: pic(id), cap: W(id).ko, say: [["이건 " + W(id).ko + ".", K]]}))}; });
  const rod = (len, col) => svg("0 0 100 66", re(50 - len/2, 24, len, 18, col, 9));
  const lenQ = (k, long) => Array.from({length: k}, () => { const col = pickN([C.RED, C.BLUE, C.GRN, C.YEL], 1)[0], a = 80 + (Math.random()*16 | 0), b = 30 + (Math.random()*22 | 0);
    return {say: [[long ? "어느 것이 더 길까?" : "어느 것이 더 짧을까?", K]], answer: long ? "long" : "short", yes: [[long ? "이게 더 길어!" : "이게 더 짧아!", K]], choices: shuffle([{id: "long", html: rod(a, col), say: [["이건 긴 거.", K]]}, {id: "short", html: rod(b, col), say: [["이건 짧은 거.", K]]}])}; });
  const nextQ = ns => ns.map(n => ({prompt: txt(`${n - 1} ${n} ?`), say: [[`${NAT[n - 1]}, ${NAT[n]}.`, K], ["다음에 올 수는 뭘까?", K]], answer: n + 1, yes: [[NAT[n + 1] + "!", K]], choices: numChoices(n + 1, Math.max(1, n - 1), Math.min(10, n + 3), 3)}));
  const gone = (id, n, out) => { const cols = n <= 3 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5, rows = Math.ceil(n/cols); let s = "";
    for (let i = 0; i < n; i++) { const x = 33 + (i % cols)*66, y = 43 + Math.floor(i/cols)*66; s += i >= n - out ? `<g opacity=".22">${g(PIC[id](), x, y)}</g>` + pa(`M${x - 20} ${y - 30}L${x + 20} ${y + 10}M${x + 20} ${y - 30}L${x - 20} ${y + 10}`, "none", C.RED, 4) : g(PIC[id](), x, y); }
    return svg(`0 0 ${cols*66} ${rows*66}`, s); };
  const minus = pairs => pairs.map(([a, b]) => { const p = thing(); return {prompt: gone(p, a, b), say: [[W(p).ko + ",", K], [`${GAE[a]} 개가 있었는데,`, K], [`${GAE[b]} 개가 없어졌어.`, K], ["몇 개 남았을까?", K]], answer: a - b, yes: [[`${NAT[a - b]} 남았어!`, K]], choices: numChoices(a - b, Math.max(1, a - b - 2), a - b + 2, 3)}; });
  ins("1부터 10까지", {stage: "2단계 · 열까지 세기", t: "다음에 올 수", steps: [c => quiz(c, nextQ([2, 3, 4, 1, 3])), c => quiz(c, nextQ(shuffle([5, 6, 7, 8, 9])))]});
  ins("큰 것, 작은 것", {stage: "3단계 · 견주기와 모양", t: "긴 것, 짧은 것", steps: [c => quiz(c, lenQ(4, true)), c => quiz(c, lenQ(4, false))]});
  ins("동그라미, 세모, 네모", {stage: "3단계 · 견주기와 모양", t: "첫째, 둘째, 셋째", steps: [
    c => teach(c, [0, 1, 2].map(i => { const ids = ["rabbit", "bear", "duck"]; return {pic: line(ids), big: ORD[i], small: W(ids[i]).ko, say: [[`${ORD[i]}는 ${W(ids[i]).ko}.`, K]]}; })),
    c => quiz(c, ordQ(5, 3)), c => quiz(c, ordQ(5, 4))]});
  num.push({stage: "6단계 · 덜어 내기", t: "하나가 없어지면", steps: [c => quiz(c, minus([[2, 1], [3, 1], [4, 1], [5, 1]])), c => quiz(c, minus(shuffle([[6, 1], [3, 1], [8, 1], [5, 1]])))]},
    {stage: "6단계 · 덜어 내기", t: "여럿이 없어지면", steps: [c => quiz(c, minus(Array.from({length: 6}, () => { const a = 3 + (Math.random()*4 | 0); return [a, 1 + (Math.random()*(a - 1) | 0)]; })))]});

  /* ================= 만들기 ================= */
  const mk = [], M = (stage, t, sp) => mk.push({stage, t, steps: (sp.story ? [c => story(c)] : []).concat([c => make(c, Object.assign({name: t}, sp))])});
  M("1단계 · 하나 만들기", "동그라미", {shape: 0, rounds: ["동그라미네! 무엇이 될까? 덧그려 봐."]});
  M("1단계 · 하나 만들기", "세모", {shape: 1, rounds: ["세모네! 무엇이 될까? 덧그려 봐."]});
  M("2단계 · 여러 가지 떠올리기", "네모 두 가지", {shape: 2, rounds: ["네모네! 무엇이 될까?", "또 다른 건 뭐가 될까? 아까와 다르게 만들어 봐."]});
  M("2단계 · 여러 가지 떠올리기", "동그라미 세 가지", {shape: 0, rounds: ["동그라미로 무엇을 만들까?", "또 다른 건?", "하나만 더! 아무도 생각 못 한 걸로."]});
  M("3단계 · 문제 풀기", "달팽이 건네주기", {story: true, bg: "snail", title: "어떻게 도와줄까?", rounds: ["달팽이가 길을 건너 꽃밭에 가고 싶대. 어떻게 도와줄까? 그려 봐."]});
  M("3단계 · 문제 풀기", "비 맞는 곰", {bg: "rain", title: "어떻게 도와줄까?", rounds: ["비가 와서 곰이 젖고 있어. 어떻게 도와줄까? 그려 봐.", "다른 방법도 있을까? 또 그려 봐."]});
  M("4단계 · 다르게 보기", "반달 바꿔 보기", {shape: 3, rounds: ["반달이네! 먹는 것으로 만들어 봐.", "이번에는 타는 것으로 만들어 봐.", "이번에는 동물로 만들어 봐."]});
  M("4단계 · 다르게 보기", "물결 바꿔 보기", {shape: 4, rounds: ["물결이네! 무엇이 될까?", "거꾸로 본다고 생각해 봐. 이번엔 뭐가 될까?"]});
  M("5단계 · 자세히 덧붙이기", "세모에 더 붙이기", {shape: 1, keep: true, rounds: ["세모로 무엇을 만들까?", "좋아! 여기에 더 붙여 볼까? 눈, 다리, 무늬를 더해 봐."]});
  M("5단계 · 자세히 덧붙이기", "모양 두 개 잇기", {shape: 0, n: 2, keep: true, rounds: ["동그라미 두 개를 이어서 하나로 만들어 봐.", "더 자세히 꾸며 볼까? 어디에 사는지도 그려 봐."]});
  M("6단계 · 스스로 정하기", "높은 곳의 당근", {bg: "carrot", title: "어떻게 도와줄까?", rounds: ["토끼가 높은 곳에 있는 당근을 먹고 싶대. 어떻게 하면 될까?", "다른 방법도 그려 봐."]});
  M("6단계 · 스스로 정하기", "물 건너 집으로", {bg: "river", title: "어떻게 도와줄까?", rounds: ["고양이가 물을 건너 집에 가야 해. 어떻게 건널까?", "다른 방법도 그려 봐."]});
  M("6단계 · 스스로 정하기", "빈 종이", {title: "마음대로!", rounds: ["버스에 누가 탈까? 마음대로 그려 봐.", "그 친구는 어디로 가고 있을까? 가는 곳도 그려 봐."]});

  /* ================= 순서 놀이 ================= */
  const sq = [], Q = (stage, t, sp) => sq.push({stage, t, steps: [c => seq(c, sp)]});
  Q("1단계 · 두 장", "똑바로 가기", {n: 3, len: [2, 2], fixed: true});
  Q("1단계 · 두 장", "어디서든 가기", {n: 3, len: [2, 3]});
  Q("2단계 · 돌아가기", "웅덩이 하나", {n: 3, len: [3, 4], pud: 1});
  Q("2단계 · 돌아가기", "웅덩이 둘", {n: 4, len: [3, 4], pud: 2});
  Q("2단계 · 돌아가기", "웅덩이 셋", {n: 4, len: [4, 5], pud: 3});
  Q("3단계 · 틀린 곳 고치기", "한 장만 바꾸기", {n: 3, len: [3, 3], pud: 1, debug: true});
  Q("3단계 · 틀린 곳 고치기", "긴 길 고치기", {n: 4, len: [4, 5], pud: 2, debug: true});
  Q("4단계 · 긴 길", "다섯 장", {n: 4, len: [5, 6], pud: 3});
  Q("4단계 · 긴 길", "친구 둘 태우기", {n: 4, len: [4, 6], goals: 2});
  Q("4단계 · 긴 길", "웅덩이 피해 둘 태우기", {n: 4, len: [5, 7], pud: 2, goals: 2});
  Q("5단계 · 되풀이", "두 번 가기", {n: 4, len: [3, 3], rep: true});
  Q("5단계 · 되풀이", "두 번 가고 돌기", {n: 4, len: [4, 5], pud: 1, rep: true});
  Q("5단계 · 되풀이", "넓은 길에서", {n: 5, len: [5, 6], pud: 2, rep: true});
  Q("6단계 · 넓은 길", "여섯 장 넘게", {n: 5, len: [6, 8], pud: 4});
  Q("6단계 · 넓은 길", "넓은 길에서 둘 태우기", {n: 5, len: [6, 9], pud: 3, goals: 2});
  Q("6단계 · 넓은 길", "넓은 길 고치기", {n: 5, len: [6, 7], pud: 3, debug: true});

  Object.assign(SUBJ, {
    ko: {name: "한글", review: true, practice: ids => hearPic("ko", ids.filter(W), WORDS.map(w => w.id), 3), older: "4단계 · 모음", note: "낱말을 듣는 것부터 시작해 갈래 나누기, 통글자, 모음, 자음, 글자 합치기로 올라가요.", lessons: ko},
    en: {name: "영어", review: true, practice: ids => hearPic("en", ids.filter(W), WORDS.map(w => w.id), 3), older: "3단계 · 알파벳", note: "낱말을 듣는 것부터 시작해 짧은 말 듣기, 알파벳, 첫 글자, 짧은 낱말로 올라가요. 이 방에서는 영어만 나와요.", lessons: en},
    num: {name: "수", review: true, practice: ids => countQ(ids.map(Number).filter(n => n >= 1 && n <= 10), 1, 10, 3), older: "5단계 · 모으기", note: "하나씩 세기부터 시작해 열까지, 견주기, 차례 찾기, 모으기, 덜어 내기로 올라가요.", lessons: num},
    make: {name: "만들기", older: "5단계 · 자세히 덧붙이기", note: "정답이 없어요. 하나 만들기에서 시작해 여러 가지 떠올리기, 문제 풀기, 다르게 보기, 자세히 덧붙이기로 올라가요.", lessons: mk},
    seq: {name: "순서 놀이", older: "3단계 · 틀린 곳 고치기", note: "화살표 두 장에서 시작해 돌아가기, 틀린 곳 고치기, 되풀이로 올라가요.", lessons: sq}});
})();
Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);
