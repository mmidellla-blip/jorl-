'use strict';
/* Original read-aloud picture books. Four shared spreads, then four spreads per choice.
   Each atlas has 4 columns × 3 rows: shared 0–3, first ending 4–7, second ending 8–11. */
const STORY_EDITION=2;
const STORY_BOOKS=[
 {id:'egg',title:'작은 알의 포근한 자리',tag:'기다림 · 돌봄',stage:'world/stage-meadow',pick:['lion','rabbit'],labels:['사자와 바람 막기','토끼와 풀자리 만들기'],pages:[
  ['개미가 풀길에서 알을 만났어요. 알은 조용히 흔들렸어요.',['ant','egg']],
  ['찬 바람이 불었어요. 작은 알이 데굴데굴 굴러갔어요.',['egg','cloud']],
  ['개미가 꼭 붙잡았어요. 작은 발로는 오래 버티기 힘들었어요.',['ant','egg']],
  ['사자와 토끼가 달려왔어요. 알을 어떻게 지켜 줄까요?',['lion','rabbit','egg']]],branches:{
  lion:[['사자가 바람 앞에 웅크렸어요. 갈기 뒤는 고요했어요.',['lion','egg']],['개미도 곁에 앉았어요. 톡, 톡. 알 안에서 대답이 났어요.',['ant','egg','lion']],['노란 아기 오리가 쏙! 엄마 오리가 소리를 듣고 왔어요.',['duck','lion','ant']],['빈 알껍데기에 햇살이 담겼어요. 사자의 갈기도 따뜻했어요.',['lion','egg','sun']]],
  rabbit:[['토끼가 부드러운 풀을 모았어요. 알이 폭신한 자리에 쏙.',['rabbit','egg']],['개미도 풀 한 잎을 보탰어요. 톡, 톡. 알이 인사했어요.',['ant','egg','rabbit']],['노란 아기 오리가 쏙! 엄마 오리가 풀자리로 달려왔어요.',['duck','rabbit','ant']],['오리가 떠난 풀자리에 토끼와 개미가 나란히 쉬었어요.',['rabbit','ant']]]}},
 {id:'wind',title:'모자야, 천천히 가!',tag:'부탁 · 다른 방법',stage:'world/stage-autumn',pick:['bird','turtle'],labels:['새에게 부탁하기','거북이와 기다리기'],pages:[
  ['곰이 새 모자를 쓰고 소풍을 갔어요. 모자 끝이 간질간질.',['bear','hat']],
  ['휙! 바람이 모자를 낚아챘어요. 곰이 뒤뚱뒤뚱 따라갔어요.',['bear','hat','cloud']],
  ['모자는 낮은 나뭇가지에 턱. 곰의 손은 조금 모자랐어요.',['bear','tree','hat']],
  ['새와 거북이가 왔어요. 누구와 모자를 데려올까요?',['bird','turtle','hat']]],branches:{
  bird:[['곰이 올려다보며 말했어요. 새야, 모자를 내려 줄래?',['bear','bird','hat']],['새가 끝을 살짝 물었어요. 곰은 두 팔을 활짝 폈어요.',['bird','bear','hat']],['폭! 모자가 곰의 품에 왔어요. 새 깃털도 하나 따라왔어요.',['bear','hat','bird']],['곰은 모자에 깃털을 꽂았어요. 걸을 때마다 살랑살랑.',['bear','hat','bird']]],
  turtle:[['거북이가 말했어요. 바람이 다시 불 때까지 기다려 보자.',['turtle','bear','hat']],['둘은 나무 아래 앉았어요. 곰도 천천히 숨을 쉬었어요.',['bear','turtle','tree']],['살랑. 가지가 흔들렸어요. 툭! 거북이 등 위로 모자가 왔어요.',['turtle','hat','bear']],['곰은 거북이 걸음에 맞췄어요. 이번 소풍은 천천히 갔어요.',['bear','turtle','hat']]]}},
 {id:'robot',title:'로봇의 조용한 초대',tag:'마음 · 함께 놀기',stage:'stage-make',pick:['cat','dog'],labels:['고양이와 조용히','강아지와 신나게'],pages:[
  ['로봇이 북을 앞에 두고 앉았어요. 오늘은 손이 안 움직였어요.',['robot','drum']],
  ['창밖은 왁자지껄. 로봇의 방은 똑, 똑, 시계 소리뿐.',['robot','chair']],
  ['문틈으로 작은 쪽지를 밀었어요. 같이 놀래?',['robot','door']],
  ['똑똑. 고양이와 강아지가 왔어요. 누구를 먼저 맞을까요?',['cat','dog','door']]],branches:{
  cat:[['고양이가 로봇 곁에 앉았어요. 아무 말 없이 꼬리만 살랑.',['cat','robot']],['로봇이 북을 살짝 톡. 고양이는 발끝으로 톡톡.',['robot','cat','drum']],['톡, 톡톡. 둘만 들리는 작은 노래가 방 안을 채웠어요.',['robot','cat','drum']],['내일도 올래? 로봇이 물었어요. 고양이가 곁에 더 붙었어요.',['cat','robot']]],
  dog:[['강아지가 발을 쿵 굴렀어요. 로봇도 한 발을 쿵!',['dog','robot']],['로봇이 북을 둥둥. 강아지는 꼬리로 박자를 맞췄어요.',['robot','dog','drum']],['빙글! 강아지가 돌자 로봇도 삐걱빙글. 둘이 웃었어요.',['dog','robot']],['강아지가 간 뒤에도 로봇의 발끝은 작게 콩콩 움직였어요.',['robot','drum']]]}},
 {id:'carrot',title:'당근은 꿈쩍도 안 해',tag:'협력 · 관찰',stage:'world/stage-meadow',pick:['pig','cow'],labels:['돼지와 땅 살피기','소와 힘 모으기'],pages:[
  ['토끼가 당근 잎을 당겼어요. 쏙? 아니, 꿈쩍도 안 해요.',['rabbit','carrot']],
  ['토끼는 발을 벌리고 영차! 그만 뒤로 벌러덩 누웠어요.',['rabbit','carrot']],
  ['흙은 단단하고 당근은 커요. 혼자서는 어림없겠어요.',['carrot','rabbit']],
  ['돼지와 소가 왔어요. 어떤 도움을 부탁할까요?',['pig','cow','carrot']]],branches:{
  pig:[['돼지가 코로 흙을 콕콕. 여기 땅이 꽉 뭉쳤네.',['pig','carrot']],['둘이 흙을 살살 풀었어요. 개미도 작은 발로 쏙쏙.',['rabbit','pig','ant']],['하나, 둘, 쏙! 이번엔 힘껏 당기지 않아도 나왔어요.',['rabbit','pig','carrot']],['토끼가 당근을 나눴어요. 개미에게도 작은 조각 하나.',['rabbit','pig','ant']]],
  cow:[['소가 토끼 뒤에 섰어요. 토끼는 잎을, 소는 토끼를 꼭.',['cow','rabbit','carrot']],['작은 개미가 외쳤어요. 하나, 둘에 같이 당겨!',['ant','cow','rabbit']],['하나, 둘, 영차! 쑥! 셋이 풀밭에 폭 주저앉았어요.',['carrot','cow','rabbit']],['큰 당근에 이 자국이 남았어요. 개미 것도 하나 있었어요.',['carrot','rabbit','ant']]]}},
 {id:'moon',title:'달님께 보내는 안녕',tag:'기다림 · 표현',stage:'world/stage-moon',pick:['balloon','kite'],labels:['풍선에 인사 담기','연에 인사 담기'],pages:[
  ['고양이는 밤마다 창가에서 달님에게 안녕, 인사했어요.',['cat','moon'],'night'],
  ['오늘은 구름 뒤에 숨었어요. 안녕이 갈 곳을 잃었어요.',['cat','cloud'],'night'],
  ['고양이는 창문을 열었어요. 밤바람이 수염을 간질였어요.',['cat','star'],'night'],
  ['달님이 다시 보일 때까지, 어디에 인사를 담아 둘까요?',['balloon','kite'],'night']],branches:{
  balloon:[['고양이가 풍선 줄을 꼭 쥐었어요. 풍선아, 내 인사를 기억해.',['cat','balloon'],'night'],['풍선은 둥실, 줄은 팽팽. 고양이는 손을 놓지 않았어요.',['cat','balloon','cloud'],'night'],['바람이 구름을 밀었어요. 달님이 동그란 얼굴을 내밀었어요.',['moon','cloud','balloon'],'night'],['안녕, 달님! 풍선도 고양이 손 위에서 고개를 끄덕였어요.',['cat','balloon','moon'],'night']],
  kite:[['고양이가 연을 펴 들었어요. 연아, 내 인사를 기억해.',['cat','kite'],'night'],['바람이 잠잠했어요. 고양이는 연을 옆에 두고 기다렸어요.',['cat','kite','cloud'],'night'],['구름이 지나갔어요. 달빛이 연의 긴 꼬리를 비췄어요.',['moon','kite'],'night'],['날지 않아도 괜찮아. 고양이는 연과 나란히 달을 봤어요.',['cat','kite','moon'],'night']]}},
 {id:'market',title:'장바구니의 빈자리',tag:'나눔 · 선택',stage:'stage-num',pick:['apple','grape'],labels:['아삭아삭 사과','송알송알 포도'],pages:[
  ['돼지가 소풍 가방을 폈어요. 거북이와 함께 먹을 거예요.',['pig','bag']],
  ['빵 하나, 우유 하나. 가방 속에 나란히 앉았어요.',['bread','milk','bag']],
  ['아직 작은 자리가 남았어요. 거북이가 좋아하는 건 뭘까?',['pig','bag']],
  ['빨간 사과와 보랏빛 포도. 어떤 과일을 나눠 먹을까요?',['apple','grape','bag']]],branches:{
  apple:[['돼지는 사과 두 알을 골랐어요. 빨간 얼굴이 꼭 닮았어요.',['pig','apple','bag']],['오르막길에서 가방이 묵직. 거북이가 반대쪽을 들었어요.',['pig','turtle','bag']],['나무 아래서 사과를 하나씩. 아삭! 같은 소리가 났어요.',['pig','turtle','apple']],['빈 가방은 가벼웠어요. 돌아오는 길엔 둘의 웃음을 담았어요.',['pig','turtle','bag']]],
  grape:[['돼지는 포도 한 송이를 골랐어요. 알이 옹기종기 붙었어요.',['pig','grape','bag']],['오르막길에서 가방이 묵직. 거북이가 반대쪽을 들었어요.',['pig','turtle','bag']],['한 알은 너, 한 알은 나. 포도 줄기만 별처럼 남았어요.',['pig','turtle','grape']],['거북이가 줄기를 살짝 들었어요. 소풍의 작은 나무 같네!',['pig','turtle','grape']]]}},
 {id:'frog',title:'비가 오기 전까지',tag:'기다림 · 발견',stage:'world/stage-meadow',pick:['book','ball'],labels:['그늘에서 책 보기','공 굴리며 놀기'],pages:[
  ['해가 쨍쨍. 개구리는 말라 가는 웅덩이를 내려다봤어요.',['sun','frog']],
  ['비야, 언제 와? 하늘에는 작은 구름 하나뿐이었어요.',['frog','cloud']],
  ['하늘만 보니 기다림이 길어졌어요. 토끼가 옆에 왔어요.',['frog','rabbit']],
  ['비가 올 때까지 둘이 무엇을 하며 기다릴까요?',['book','ball']]],branches:{
  book:[['둘은 그늘에서 책을 폈어요. 책 속에도 작은 웅덩이가 있었어요.',['frog','rabbit','book']],['개구리가 물방울을 그렸어요. 토끼는 구름을 그렸어요.',['frog','rabbit','book']],['톡. 책 위에 진짜 물방울! 둘은 얼른 책을 품에 넣었어요.',['frog','book','rain'],'rain'],['창가에 책을 말렸어요. 종이에 남은 빗방울도 이야기 같았어요.',['frog','book','rainbow']]],
  ball:[['토끼가 공을 또르르. 개구리가 앞발로 톡, 돌려줬어요.',['frog','rabbit','ball']],['공이 빈 웅덩이에 쏙. 개구리는 폴짝 내려가 꺼냈어요.',['frog','ball']],['톡, 톡톡! 빗방울이 공을 두드렸어요. 둘은 그늘로 폴짝.',['frog','rabbit','rain'],'rain'],['비가 그치자 웅덩이에 하늘이 담겼어요. 공도 둥실 떴어요.',['frog','ball','rainbow']]]}},
 {id:'train',title:'밤 기차의 작은 불빛',tag:'두려움 · 동행',stage:'world/stage-moon',pick:['mouse','bear'],labels:['쥐와 별 찾아보기','곰과 기대어 쉬기'],pages:[
  ['사자가 밤 기차에 올랐어요. 처음 혼자 떠나는 길이었어요.',['lion','train','moon'],'night'],
  ['창밖의 집 불빛이 멀어졌어요. 사자는 가방을 꼭 안았어요.',['lion','train'],'night'],
  ['덜컹. 터널 안이 캄캄했어요. 사자의 귀가 축 처졌어요.',['lion','train'],'night'],
  ['쥐와 곰이 빈자리를 가리켰어요. 누구 곁에 앉을까요?',['mouse','bear','lion'],'night']],branches:{
  mouse:[['쥐가 창을 톡 짚었어요. 터널 끝에 작은 빛이 보여!',['mouse','lion','train'],'night'],['빛이 커지더니 별이 나타났어요. 하나, 또 하나, 또 하나.',['mouse','lion','star'],'night'],['사자도 창을 짚었어요. 저 별은 우리 집 지붕처럼 생겼네.',['lion','mouse','star'],'night'],['아침 역에 닿았어요. 사자는 밤새 찾은 별을 마음에 챙겼어요.',['lion','mouse','sun']]],
  bear:[['곰이 옆자리를 내줬어요. 사자는 따뜻한 어깨에 기대었어요.',['bear','lion'],'night'],['덜컹, 덜컹. 무섭던 소리가 자장자장 들렸어요.',['bear','lion','train'],'night'],['터널을 나왔지만 둘은 몰랐어요. 나란히 잠들었거든요.',['bear','lion','moon'],'night'],['아침 역에서 사자가 눈을 떴어요. 잘 잤어? 곰이 웃었어요.',['bear','lion','sun']]]}},
 {id:'cheese',title:'치즈 반쪽, 친구 셋',tag:'나눔 · 관계',stage:'world/stage-autumn',pick:['bird','ant'],labels:['새에게 건네기','개미에게 건네기'],pages:[
  ['쥐가 치즈를 찾았어요. 자기 몸만 한 노란 치즈였어요.',['mouse','cheese']],
  ['쥐는 혼자 먹으려고 풀 뒤에 앉았어요. 한 입, 냠.',['mouse','cheese']],
  ['바스락. 배고픈 새와 개미가 풀 사이를 들여다봤어요.',['bird','ant','cheese']],
  ['쥐가 치즈를 반으로 나눴어요. 누구에게 먼저 건넬까요?',['mouse','bird','ant']]],branches:{
  bird:[['새가 반쪽을 받았어요. 이렇게 큰 걸 나한테?',['bird','cheese','mouse']],['새는 작은 부스러기를 개미 앞에 놓았어요. 이것도 같이!',['bird','ant','cheese']],['치즈는 작아지고 풀밭의 자리는 넓어졌어요. 셋이 붙어 앉았어요.',['mouse','bird','ant']],['다음 날 새가 빵을 가져왔어요. 쥐는 풀 뒤에 숨지 않았어요.',['bird','bread','mouse']]],
  ant:[['개미는 반쪽을 들 수 없었어요. 쥐가 작은 조각을 떼었어요.',['ant','cheese','mouse']],['이만큼이면 충분해! 개미가 새 몫도 콕 가리켰어요.',['ant','bird','cheese']],['새는 남은 치즈를 쥐와 나눴어요. 셋이 나란히 앉아 먹었어요.',['mouse','bird','ant']],['다음 날 개미가 빵 부스러기를 가져왔어요. 쥐에게 딱 한 입.',['ant','bread','mouse']]]}},
 {id:'dress',title:'양말은 어디에?',tag:'유머 · 상상',stage:'stage-make',pick:['hat','umbrella'],labels:['모자를 쓰고 나가기','우산을 들고 나가기'],pages:[
  ['강아지가 소풍 갈 옷을 꺼냈어요. 신이 나서 꼬리가 붕붕.',['dog','shirt','pants']],
  ['양말을 머리에 쏙! 거울 속에 긴 귀가 하나 더 생겼어요.',['dog','sock']],
  ['고양이가 웃었어요. 양말 귀도 멋지지만, 발이 춥겠는걸?',['cat','dog','sock']],
  ['양말은 발에 쏙. 이제 모자와 우산 중 무엇을 챙길까요?',['dog','hat','umbrella']]],branches:{
  hat:[['강아지가 모자를 눌러썼어요. 이번에는 귀가 제자리에 쏙.',['dog','hat']],['햇살이 쨍. 고양이가 눈을 찡그렸어요. 둘은 나무 그늘로 갔어요.',['dog','cat','sun']],['강아지가 모자를 벗어 부채질했어요. 고양이 수염이 살랑.',['dog','cat','hat']],['집에 와서 모자는 걸고, 양말은 벗었어요. 오늘은 헷갈리지 않았어요.',['dog','hat','sock']]],
  umbrella:[['강아지가 우산을 폈어요. 맑은 날인데? 고양이가 물었어요.',['dog','cat','umbrella']],['강아지가 우산을 기울였어요. 둘만 들어가는 작은 그늘이 생겼어요.',['dog','cat','umbrella']],['둘이 그늘을 데리고 걸었어요. 우산 그림자가 나란히 총총.',['dog','cat','umbrella']],['집에 와서 우산은 접고, 양말은 벗었어요. 발도 소풍을 마쳤어요.',['dog','umbrella','sock']]]}}
].map(b=>({...b,edition:STORY_EDITION,at:3,art:'assets/books/'+b.id+'-v2.webp',pages:[...b.pages,...b.branches[b.pick[0]]]}));
function shelfSpread(book,page,chosen){return page>book.at&&book.branches?book.branches[chosen||book.pick[0]][page-book.at-1]:book.pages[page];}
function shelfFrame(book,page,chosen){return page>book.at&&chosen===book.pick?.[1]?page+4:page;}
