'use strict';
/* Hangul from final consonants to short stories. Content only; play lives in play-activities.js.
   No double final consonants (닭, 값) anywhere. Words use pictures and recordings the app already ships. */
/* [syllable, syllable without its final, final, picture word, two look-alikes for the check] */
const HANGUL_FINALS=[
 ['공','고','ㅇ','ball',['곰','고']],['곰','고','ㅁ','bear',['공','곤']],['달','다','ㄹ','moon',['단','다']],['별','벼','ㄹ','star',['병','벼']],
 ['문','무','ㄴ','door',['물','무']],['연','여','ㄴ','kite',['열','여']],['책','채','ㄱ','book',['챔','채']],['북','부','ㄱ','drum',['붐','부']],
 ['집','지','ㅂ','house',['짐','지']],['컵','커','ㅂ','cup',['컹','커']],['빵','빠','ㅇ','bread',['빤','빠']],['꽃','꼬','ㅊ','flower',['꼼','꼬']]
];
HANGUL_FINALS.forEach(([letter,base,final,word,near])=>courseAdd('ko',6,'final-'+letter,letter+' 받침 넣기',base+' 아래에 '+final+' 받침을 넣어 '+letter+' 글자를 만들어요.','batchim',{letter,base,final,word,spoken:letter,choices:[letter,...near]}));
const HANGUL_WORDS=['cloud','umbrella','balloon','shoe','sock','bed','carrot','egg','robot','rocket','key','fish','dog','cat','car','bike','plane','snail','turtle','spoon'];
HANGUL_WORDS.forEach((word,i)=>{const name=W(word).ko;courseAdd('ko',7,'spell-'+word,name+' 만들고 읽기',name+': 글자를 끌어다 이름을 만들고, 소리만 듣고 다시 만들어요.','spell',{word,near:[HANGUL_WORDS[(i+1)%20],HANGUL_WORDS[(i+2)%20]]});});
/* [sentence, who + what, two other pairs]. One differs in "who", one in "what", so both words must be read. */
[['곰이 책을 봐요.',['bear','book'],['bear','bread'],['cat','book']],
 ['고양이가 빵을 먹어요.',['cat','bread'],['cat','fish'],['pig','bread']],
 ['강아지가 공을 차요.',['dog','ball'],['dog','balloon'],['rabbit','ball']],
 ['토끼가 당근을 먹어요.',['rabbit','carrot'],['rabbit','cake'],['bear','carrot']],
 ['오리가 우산을 써요.',['duck','umbrella'],['duck','hat'],['frog','umbrella']],
 ['돼지가 북을 쳐요.',['pig','drum'],['pig','bed'],['lion','drum']],
 ['사자가 풍선을 들어요.',['lion','balloon'],['lion','bag'],['duck','balloon']],
 ['개구리가 양말을 신어요.',['frog','sock'],['frog','shoe'],['mouse','sock']],
 ['거북이가 꽃을 봐요.',['turtle','flower'],['turtle','star'],['bee','flower']],
 ['쥐가 열쇠를 찾아요.',['mouse','key'],['mouse','clock'],['dog','key']],
 ['나비가 꽃을 찾아요.',['butterfly','flower'],['butterfly','tree'],['ant','flower']],
 ['개미가 사과를 들어요.',['ant','apple'],['ant','grape'],['mouse','apple']],
 ['소가 우유를 줘요.',['cow','milk'],['cow','bread'],['pig','milk']],
 ['곰이 의자를 만들어요.',['bear','chair'],['bear','bed'],['frog','chair']],
 ['강아지가 신발을 물어요.',['dog','shoe'],['dog','hat'],['cat','shoe']],
 ['고양이가 모자를 써요.',['cat','hat'],['cat','umbrella'],['rabbit','hat']],
 ['토끼가 가방을 메요.',['rabbit','bag'],['rabbit','balloon'],['turtle','bag']],
 ['오리가 배를 타요.',['duck','boat'],['duck','bus'],['lion','boat']],
 ['달팽이가 집을 지어요.',['snail','house'],['snail','door'],['bee','house']],
 ['새가 바나나를 봐요.',['bird','banana'],['bird','carrot'],['mouse','banana']]
].forEach(([sentence,...pairs])=>courseAdd('ko',8,'read-'+pairs[0].join('-'),sentence,'문장을 듣고, 순서대로 놓고, 혼자 읽어봐요.','ksentence',{sentence,pairs}));
/* `order`: three pages whose pictures tell the story in one order only. Pages: [text, pictures, light: 'rain' | 'night' | none]. The question is answered by one of three pictures; the first is right. */
const HANGUL_STORIES=[
 {id:'ball',order:[0,3,4],title:'데굴데굴 공',stage:'world/stage-meadow',pages:[['곰이 공을 찼어요.',['bear','ball']],['공이 데굴데굴 굴러가요.',['ball']],['공이 어디로 갔을까요?',['bear']],['나무 뒤를 봐요.',['bear','tree']],['강아지가 공을 찾았어요!',['dog','ball']],['곰과 강아지가 같이 놀아요.',['bear','ball','dog']]],question:'누가 공을 찾았나요?',answers:['dog','rabbit','duck']},
 {id:'rain',order:[1,3,5],title:'비 오는 날',stage:'stage-ko',pages:[['하늘에서 비가 와요.',['rain','rain'],'rain'],['토끼는 우산이 있어요.',['rabbit','umbrella','rain'],'rain'],['고양이가 비를 맞아요.',['cat','rain'],'rain'],['이리 와, 같이 쓰자!',['rabbit','umbrella','cat'],'rain'],['비가 그쳤어요.',['sun','cloud']],['하늘에 무지개가 떴어요!',['rabbit','rainbow','cat']]],question:'토끼는 무엇을 같이 썼나요?',answers:['umbrella','hat','book']},
 {id:'bread',order:[0,2,4],title:'돼지의 빵 가게',stage:'stage-num',pages:[['돼지가 빵을 구워요.',['pig','bread']],['솔솔 좋은 냄새가 나요.',['bread','bread']],['쥐가 문을 두드려요.',['mouse','door']],['빵 하나만 주세요.',['mouse','bread']],['돼지가 빵을 나눠 줘요.',['pig','bread','mouse']],['둘이 냠냠 먹어요.',['pig','mouse']]],question:'누가 문을 두드렸나요?',answers:['mouse','cow','lion']},
 {id:'rocket',order:[0,3,4],title:'로켓을 탄 고양이',stage:'world/stage-moon',pages:[['고양이가 로켓을 타요.',['cat','rocket']],['셋, 둘, 하나, 출발!',['rocket']],['로켓이 구름 위로 날아요.',['rocket','cloud']],['반짝반짝 별을 만나요.',['star','rocket','star']],['달에서 깡충 뛰어요.',['cat','moon']],['이제 집으로 돌아가요.',['rocket','house']]],question:'고양이는 무엇을 탔나요?',answers:['rocket','bus','boat']},
 {id:'night',order:[1,2,3],title:'곰아, 잘 자',stage:'stage-make',pages:[['깜깜한 밤이에요.',['star','moon','star'],'night'],['곰이 양말을 벗어요.',['bear','sock'],'night'],['곰이 침대에 누워요.',['bear','bed'],'night'],['책을 보고 싶어요.',['bear','book'],'night'],['책을 보니 하품이 나와요.',['book','bear','bed'],'night'],['곰아, 잘 자.',['bear','bed','moon'],'night']],question:'곰은 침대에서 무엇을 봤나요?',answers:['book','key','cup']},
 {id:'birthday',order:[1,2,3],title:'곰의 생일',stage:'stage-finish',pages:[['오늘은 곰의 생일이에요.',['bear','cake']],['토끼가 꽃을 가져와요.',['rabbit','flower']],['오리가 풍선을 가져와요.',['duck','balloon']],['후, 촛불을 꺼요.',['cake','bear']],['다 같이 노래해요.',['bear','rabbit','duck']],['곰아, 생일 축하해!',['balloon','bear','cake']]],question:'오리는 무엇을 가져왔나요?',answers:['balloon','shoe','key']},
 {id:'sock',order:[1,2,3],title:'양말 한 짝',stage:'stage-seq',pages:[['개구리가 양말을 찾아요.',['frog','sock']],['침대 밑을 봐요.',['frog','bed']],['가방 속을 봐요.',['frog','bag']],['양말은 나무에 있어요!',['tree','sock']],['새가 양말을 덮고 자요.',['bird','sock']],['개구리가 살며시 웃어요.',['frog','bird']]],question:'누가 양말을 덮고 잤나요?',answers:['bird','cow','pig']},
 {id:'sea',order:[0,2,5],title:'오리의 배',stage:'stage-en',pages:[['오리가 배를 타요.',['duck','boat']],['바람이 살살 불어요.',['boat','cloud']],['물고기를 만났어요.',['duck','fish']],['안녕, 어디 가니?',['fish','duck']],['저기 섬까지 갈 거야.',['duck','boat']],['둘이 같이 섬에 가요.',['duck','boat','fish']]],question:'오리는 누구를 만났나요?',answers:['fish','bear','lion']},
 {id:'apple',order:[0,2,3],title:'커다란 사과',stage:'world/stage-autumn',pages:[['개미가 사과를 찾았어요.',['ant','apple']],['영차, 너무 무거워요.',['apple','ant']],['달팽이가 도와줘요.',['snail','apple','ant']],['쥐도 와서 밀어요.',['mouse','apple','snail']],['사과가 데굴데굴 굴러가요.',['apple']],['모두 냠냠 나눠 먹어요.',['ant','snail','mouse']]],question:'무엇이 굴러갔나요?',answers:['apple','ball','egg']},
 {id:'bus',order:[1,2,4],title:'버스를 타요',stage:'stage-ko',pages:[['버스가 부릉부릉 와요.',['bus']],['돼지가 버스에 타요.',['pig','bus']],['사자도 버스에 타요.',['lion','bus']],['다음은 어디일까요?',['bus','tree']],['바나나 가게에 내려요.',['pig','lion','banana']],['바나나를 두 개 사요.',['banana','banana']]],question:'친구들은 무엇을 타고 갔나요?',answers:['bus','rocket','bike']}
];
HANGUL_STORIES.forEach(s=>courseAdd('ko',9,'story-'+s.id,s.title,'여섯 쪽 동화를 듣고 읽은 뒤, 이야기를 떠올려요.','story',{stageArt:s.stage,pages:s.pages,order:s.order,question:s.question,answers:s.answers}));
