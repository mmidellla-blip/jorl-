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
HANGUL_WORDS.forEach((word,i)=>{const name=W(word).ko;courseAdd('ko',7,'spell-'+word,name+' 만들고 읽기',name+': 글자를 끌어다 이름을 만들고, 글자만 보고 다시 골라요.','spell',{word,near:[HANGUL_WORDS[(i+1)%20],HANGUL_WORDS[(i+2)%20]]});});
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
 ['쥐가 열쇠를 찾아요.',['mouse','key'],['mouse','clock'],['dog','key']]
].forEach(([sentence,...pairs])=>courseAdd('ko',8,'read-'+pairs[0].join('-'),sentence,'문장을 듣고, 순서대로 놓고, 혼자 읽어봐요.','ksentence',{sentence,pairs}));
/* Pages: [text, pictures, light: 'rain' | 'night' | none]. The question is answered by one of three pictures; the first is right. */
const HANGUL_STORIES=[
 {id:'ball',title:'데굴데굴 공',stage:'world/stage-meadow',pages:[['곰이 공을 찼어요.',['bear','ball']],['공이 데굴데굴 굴러가요.',['ball']],['공이 어디로 갔을까요?',['bear']],['나무 뒤를 봐요.',['bear','tree']],['강아지가 공을 찾았어요!',['dog','ball']],['곰과 강아지가 같이 놀아요.',['bear','ball','dog']]],question:'누가 공을 찾았나요?',answers:['dog','rabbit','duck']},
 {id:'rain',title:'비 오는 날',stage:'stage-ko',pages:[['하늘에서 비가 와요.',['rain','rain'],'rain'],['토끼는 우산이 있어요.',['rabbit','umbrella','rain'],'rain'],['고양이가 비를 맞아요.',['cat','rain'],'rain'],['이리 와, 같이 쓰자!',['rabbit','umbrella','cat'],'rain'],['비가 그쳤어요.',['sun','cloud']],['하늘에 무지개가 떴어요!',['rabbit','rainbow','cat']]],question:'토끼는 무엇을 같이 썼나요?',answers:['umbrella','hat','book']},
 {id:'bread',title:'돼지의 빵 가게',stage:'stage-num',pages:[['돼지가 빵을 구워요.',['pig','bread']],['솔솔 좋은 냄새가 나요.',['bread','bread']],['쥐가 문을 두드려요.',['mouse','door']],['빵 하나만 주세요.',['mouse','bread']],['돼지가 빵을 나눠 줘요.',['pig','bread','mouse']],['둘이 냠냠 먹어요.',['pig','mouse']]],question:'누가 문을 두드렸나요?',answers:['mouse','cow','lion']},
 {id:'rocket',title:'로켓을 탄 고양이',stage:'world/stage-moon',pages:[['고양이가 로켓을 타요.',['cat','rocket']],['셋, 둘, 하나, 출발!',['rocket']],['로켓이 구름 위로 날아요.',['rocket','cloud']],['반짝반짝 별을 만나요.',['star','rocket','star']],['달에서 깡충 뛰어요.',['cat','moon']],['이제 집으로 돌아가요.',['rocket','house']]],question:'고양이는 무엇을 탔나요?',answers:['rocket','bus','boat']},
 {id:'night',title:'곰아, 잘 자',stage:'stage-make',pages:[['깜깜한 밤이에요.',['star','moon','star'],'night'],['곰이 양말을 벗어요.',['bear','sock'],'night'],['곰이 침대에 누워요.',['bear','bed'],'night'],['책을 보고 싶어요.',['bear','book'],'night'],['책을 보니 하품이 나와요.',['book','bear','bed'],'night'],['곰아, 잘 자.',['bear','bed','moon'],'night']],question:'곰은 침대에서 무엇을 봤나요?',answers:['book','key','cup']}
];
HANGUL_STORIES.forEach(s=>courseAdd('ko',9,'story-'+s.id,s.title,'여섯 쪽 동화를 듣고 읽은 뒤, 이야기를 떠올려요.','story',{stageArt:s.stage,pages:s.pages,question:s.question,answers:s.answers}));
