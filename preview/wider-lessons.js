'use strict';
/* Fourth content wave: ten more Hangul stories, English picture stories, sums past ten, shapes and length.
   Content only; play is in play-activities.js and make-checks.js. */
/* Stories stay last: placement never asks about the last stage. */
COURSE_TRACKS.en.stages.push(['세는 말','몇 개인지 말하기','two cats처럼 수와 낱말을 이어 말해요.'],['이야기','짧은 이야기 읽기','아는 낱말로 된 이야기를 한 쪽씩 듣고 읽어요.']);
COURSE_TRACKS.en.summary='알파벳의 모양을 익힌 뒤 첫소리와 끝소리를 듣고, 낱말을 만들어 짧은 이야기까지 읽어요.';
COURSE_TRACKS.num.stages.push(['큰 계산','스물까지 더하고 빼기','열이 넘는 더하기와 빼기를 해 봐요.'],['도형','모양 찾고 만들기','동그라미, 세모, 네모를 찾고 모아서 그림을 만들어요.'],['길이','길이 비교하고 재기','짧은 것부터 놓고, 블록으로 길이를 재요.']);
COURSE_TRACKS.num.summary='열까지 세고 비교하는 데서 시작해 스물까지의 더하기·빼기, 시계, 도형과 길이 재기로 이어가요.';

/* Same rules as hangul-reading.js: no double final consonants, only shipped pictures, first answer is right. */
[
 {id:'kite',order:[0,2,3],title:'바람과 연',stage:'world/stage-meadow',pages:[['토끼가 연을 날려요.',['rabbit','kite']],['바람이 휙 불어요.',['kite','cloud']],['연이 나무에 걸렸어요.',['tree','kite']],['새가 연을 톡톡 밀어요.',['bird','kite']],['연이 다시 날아가요!',['kite','cloud']],['새야, 정말 고마워.',['rabbit','bird']]],question:'누가 연을 밀어 줬나요?',answers:['bird','cow','pig']},
 {id:'cake',order:[1,2,3],title:'소의 케이크',stage:'stage-num',pages:[['소가 케이크를 만들어요.',['cow','cake']],['우유를 졸졸 부어요.',['cow','milk']],['달걀도 톡 깨요.',['egg']],['바나나를 위에 올려요.',['banana','cake']],['고양이가 냄새를 맡아요.',['cat','cake']],['우리 같이 먹자!',['cow','cake','cat']]],question:'케이크 위에 무엇을 올렸나요?',answers:['banana','carrot','fish']},
 {id:'drum',order:[0,2,5],title:'둥둥 북소리',stage:'stage-make',pages:[['사자가 북을 쳐요.',['lion','drum']],['둥둥, 소리가 커요.',['drum']],['새가 깜짝 놀라요.',['bird']],['사자가 살살 쳐요.',['lion','drum']],['새가 노래를 불러요.',['bird','tree']],['둘이 같이 노래해요.',['lion','drum','bird']]],question:'누가 깜짝 놀랐나요?',answers:['bird','fish','cow']},
 {id:'key',order:[0,2,4],title:'작은 열쇠',stage:'stage-seq',pages:[['쥐가 열쇠를 찾았어요.',['mouse','key']],['누구 열쇠일까요?',['key']],['자동차 열쇠는 아니에요.',['car','key']],['가방 열쇠도 아니에요.',['bag','key']],['문에 쏙 들어가요!',['door','key']],['문을 여니 친구들이 있어요.',['cat','door','dog']]],question:'열쇠는 어디에 맞았나요?',answers:['door','car','bag']},
 {id:'leaf',order:[1,4,5],title:'나뭇잎 배',stage:'world/stage-autumn',pages:[['나뭇잎이 팔랑팔랑 떨어져요.',['tree','leaf']],['개미가 나뭇잎에 타요.',['ant','leaf']],['물 위로 둥둥 떠가요.',['leaf','fish']],['물고기가 인사해요.',['fish','ant']],['개구리가 밀어 줘요.',['frog','leaf']],['개미가 집에 왔어요.',['ant','house']]],question:'개미는 무엇을 탔나요?',answers:['leaf','bus','bike']},
 {id:'clock',order:[1,4,5],title:'늦잠 잔 곰',stage:'stage-make',pages:[['시계가 따르릉 울려요.',['clock']],['곰이 아직 자요.',['bear','bed']],['새가 문을 두드려요.',['bird','door']],['곰이 벌떡 일어나요.',['bear','clock']],['모자를 쓰고 달려가요.',['bear','hat']],['버스야, 기다려 줘!',['bear','bus']]],question:'곰은 무엇을 쓰고 달려갔나요?',answers:['hat','umbrella','bag']},
 {id:'balloon',order:[2,3,5],title:'달에 간 고양이',stage:'world/stage-moon',pages:[['고양이가 달을 봐요.',['cat','moon'],'night'],['달에 가고 싶어요.',['moon'],'night'],['풍선을 타고 올라가요.',['cat','balloon'],'night'],['구름을 지나가요.',['balloon','cloud'],'night'],['달에 살짝 내려요.',['cat','moon'],'night'],['고양이가 별을 안아요.',['cat','star'],'night']],question:'고양이는 무엇을 타고 갔나요?',answers:['balloon','boat','car']},
 {id:'bike',order:[1,2,5],title:'바퀴가 빠졌어요',stage:'world/stage-autumn',pages:[['돼지와 오리가 자전거를 타요.',['pig','bike','duck']],['돼지가 씽씽 달려가요.',['pig','bike']],['어, 바퀴가 빠졌어요!',['bike','wheel']],['오리가 멈춰서 도와줘요.',['duck','wheel','pig']],['바퀴를 다시 끼워요.',['wheel','bike']],['둘이 같이 도착했어요.',['pig','star','duck']]],question:'누가 도와줬나요?',answers:['duck','lion','bee']},
 {id:'bee',order:[2,3,5],title:'목마른 꽃',stage:'world/stage-meadow',pages:[['벌이 꽃을 찾아가요.',['bee','flower']],['꽃이 목말라요.',['flower']],['구름아, 비를 내려 줘.',['bee','cloud']],['비가 톡톡 내려요.',['rain','flower'],'rain'],['꽃이 활짝 피었어요.',['flower','sun','flower']],['나비도 놀러 왔어요.',['bee','flower','butterfly']]],question:'벌은 누구에게 말했나요?',answers:['cloud','sun','moon']},
 {id:'race',order:[1,2,5],title:'느린 거북이',stage:'stage-seq',pages:[['거북이가 느릿느릿 걸어요.',['turtle']],['토끼가 깡충 지나가요.',['turtle','rabbit']],['토끼가 나무 밑에서 자요.',['rabbit','tree']],['거북이는 계속 걸어가요.',['turtle','cloud']],['토끼가 잠에서 깼어요.',['rabbit','clock']],['거북이가 먼저 도착했어요!',['turtle','star']]],question:'누가 먼저 도착했나요?',answers:['turtle','rabbit','snail']}
].forEach(s=>courseAdd('ko',9,'story-'+s.id,s.title,'여섯 쪽 동화를 듣고 읽은 뒤, 이야기를 떠올려요.','story',{stageArt:s.stage,pages:s.pages,order:s.order,question:s.question,answers:s.answers}));

/* English pages use only sentences the app already has recorded. Questions are asked in Korean. */
[
 {id:'ball',order:[0,1,3],title:'Where is the ball?',stage:'world/stage-meadow',pages:[['Where is the ball?',['dog']],['I see a tree.',['dog','tree']],['I see a cat.',['dog','cat']],['Yes! a ball.',['cat','ball']],['A big ball.',['ball']],['I see a dog.',['dog','ball','cat']]],question:'공은 누가 가지고 있었나요?',answers:['cat','duck','pig']},
 {id:'hat',order:[0,3,4],title:'The big hat',stage:'stage-finish',pages:[['I see a hat.',['rabbit','hat']],['The big hat.',['hat']],['Where is the rabbit?',['hat','tree']],['I see a bird.',['bird','hat']],['Yes! a rabbit.',['rabbit','hat','bird']],['The small rabbit.',['rabbit']]],question:'모자 속에 누가 있었나요?',answers:['rabbit','dog','cow']},
 {id:'moon',order:[0,1,4],title:'Where is the moon?',stage:'world/stage-moon',pages:[['I see a star.',['bear','star'],'night'],['Where is the moon?',['bear','cloud'],'night'],['The big cloud.',['cloud'],'night'],['I see the moon.',['cloud','moon'],'night'],['The big moon.',['bear','moon'],'night'],["That's the moon.",['star','moon','star'],'night']],question:'달은 무엇 뒤에 있었나요?',answers:['cloud','tree','house']},
 {id:'bus',order:[1,2,4],title:'The big bus',stage:'stage-ko',pages:[['Where is the bus?',['pig']],['I see a car.',['pig','car']],['I see a bike.',['pig','bike']],['Yes! a bus.',['bus']],['The big bus.',['pig','bus']],['I see a house.',['bus','house']]],question:'돼지는 무엇을 탔나요?',answers:['bus','boat','plane']},
 {id:'egg',order:[0,3,5],title:'The small egg',stage:'world/stage-meadow',pages:[['I see an egg.',['duck','egg']],['The small egg.',['egg']],['Where is the bird?',['egg','tree']],['I see a bird.',['tree','bird']],['Yes! a bird.',['bird','egg']],['The small bird.',['duck','bird']]],question:'오리는 누구를 만났나요?',answers:['bird','cow','lion']},
 {id:'sock',order:[1,2,4],title:'Where is the sock?',stage:'stage-seq',pages:[['Where is the sock?',['frog']],['I see a bed.',['frog','bed']],['I see a bag.',['frog','bag']],['I see a mouse.',['frog','mouse']],['Yes! a sock.',['mouse','sock']],['The small sock.',['sock']]],question:'양말은 누가 가지고 있었나요?',answers:['mouse','fish','bee']},
 {id:'apple',order:[0,1,3],title:'The big apple',stage:'world/stage-autumn',pages:[['I see a tree.',['ant','tree']],['I see an apple.',['ant','apple']],['The big apple.',['apple']],['I see a snail.',['ant','snail']],['Yes! two apples.',['apple','apple']],['I see a house.',['ant','house','snail']]],question:'개미는 누구를 만났나요?',answers:['snail','pig','cat']},
 {id:'boat',order:[0,2,5],title:'The small boat',stage:'world/stage-sea',pages:[['I see a boat.',['cat','boat']],['The small boat.',['boat']],['I see a fish.',['boat','fish']],['The big fish.',['fish']],['I see the sun.',['boat','sun']],['I see a duck.',['cat','boat','duck']]],question:'고양이는 무엇을 탔나요?',answers:['boat','train','car']}
].forEach(s=>courseAdd('en',9,'story-'+s.id,s.title,'여섯 쪽 영어 이야기를 듣고 읽은 뒤, 이야기를 떠올려요.','story',{stageArt:s.stage,pages:s.pages,order:s.order,question:s.question,answers:s.answers}));

/* How many of what: only phrases with a shipped recording. */
const COUNT_PHRASES={apple:'apples',ball:'balls',car:'cars',cat:'cats',dog:'dogs',duck:'ducks',egg:'eggs',star:'stars'},EN_NUMBERS=['','one','two','three','four'];
[[2,'cat','dog'],[3,'apple','egg'],[1,'star','ball'],[4,'duck','cat'],[2,'car','ball'],[3,'dog','duck'],[4,'egg','apple'],[1,'dog','cat'],[2,'star','car'],[3,'ball','star'],[4,'car','dog'],[2,'duck','egg']].forEach(([n,word,other])=>{const say=k=>EN_NUMBERS[n]+' '+(n===1?k:COUNT_PHRASES[k]),phrase=say(word);courseAdd('en',8,'phrase-'+n+'-'+word,phrase,'‘'+phrase+'’ 말을 만들고, 들은 만큼 그림을 담아요.','phrase',{n,word,other,phrase:phrase+'.',spoken:phrase+'.'});});

/* Longer ways and more repeats, found with the same shortest-way search as skill-lessons.js. */
[['river','강을 따라가요',0,15,[1,5,9],3,['down','down','left']],['spiral','안쪽으로 돌아가기',12,5,[8,9,6],15,['up','up','up']],['wall','긴 담 돌아가기',3,12,[5,6,7,10],0,['down','down','right']],['islands','징검다리 건너기',0,11,[4,2,9,7],12,['right','right','up']],['cave','동굴 빠져나오기',10,0,[9,6,1,5],14,['left','left','up']],['tower','탑 꼭대기까지',13,1,[9,5,12],15,['up','left','up']]].forEach(([id,title,start,goalCell,blocks,predictStart,predict])=>courseAdd('seq',3,'maze-'+id,title,'막힌 칸을 피해 별까지 가는 길을 끝까지 계획해요.','route',{n:4,start,goalCell,blocks,commands:courseWay(4,start,goalCell,blocks),predictStart,predict}));
[['down','아래로 반복',4,1,[['down',3]],[['right',3]],8],['square','옆으로, 아래로',4,0,[['right',2],['down',3]],[['down',2],['right',1]],1],['back','갔다가 올라가기',4,14,[['left',2],['up',2]],[['up',3],['left',2]],15],['stairs','계단 두 번',4,12,[['up',1],['right',2],['up',2]],[['down',2],['left',1],['down',1]],3],['hook','갈고리 길',4,0,[['down',3],['right',3],['up',1]],[['right',3],['down',2],['left',2]],0],['snake','구불구불 반복',4,3,[['left',3],['down',2],['right',2]],[['up',2],['right',2],['down',1]],13]].forEach(([id,title,n,start,loops,predictLoops,predictStart])=>{const expand=list=>list.flatMap(([dir,t])=>Array(t).fill(dir)),end=expand(loops).reduce((p,d)=>p+({up:-n,down:n,left:-1,right:1})[d],start);courseAdd('seq',4,'loop-'+id,title,'같은 화살표를 몇 번 반복하면 별에 닿는지 정해요.','loop',{n,start,goalCell:end,loops,predictLoops,predictStart,predict:expand(predictLoops)});});

/* Past ten */
const TEEN_COUNTS=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'],countWord=n=>n<=10?COUNT_WORDS[n]:n===20?'스무':'열'+TEEN_COUNTS[n-10];
[[10,2],[9,2],[8,3],[7,4],[9,4],[8,5],[7,7],[9,6],[10,8],[9,9]].forEach(([a,b])=>courseAdd('num',8,'add-'+a+'-'+b,a+' 더하기 '+b,'사과 '+a+'개에 '+b+'개를 더해 열이 넘는 수를 만들어요.','sum',{a,b,answer:a+b,prompt:countWord(a)+' 개에 '+countWord(b)+' 개를 더하면 몇 개일까요?'}));
[[11,1],[12,2],[13,3],[11,3],[12,5],[14,6],[15,7],[18,9]].forEach(([a,b])=>courseAdd('num',8,'sub-'+a+'-'+b,a+' 빼기 '+b,'사과 '+a+'개에서 '+b+'개를 빼면 몇 개가 남는지 알아봐요.','sum',{a,b,minus:true,answer:a-b,prompt:countWord(a)+' 개에서 '+countWord(b)+' 개를 빼면 몇 개일까요?'}));

/* Shapes: find every one of a kind, then put pieces together. Places are [shape, left, top, width, height] in percent; they never touch. */
const SHAPE_NAMES={round:'동그라미',tri:'세모',box:'네모'};
[
 ['house','집','tri',[['tri',16,2,56,38],['box',20,44,48,52],['round',78,2,20,24]]],
 ['tree','나무','tri',[['tri',26,2,48,30],['tri',16,36,68,30],['box',39,70,22,28]]],
 ['fish','물고기','round',[['round',16,28,50,60],['tri',70,34,28,46],['round',2,2,18,22]]],
 ['snowman','눈사람','round',[['box',35,1,30,20],['round',30,25,40,30],['round',20,59,60,40]]],
 ['boat','배','tri',[['tri',34,4,40,46],['box',10,54,80,28],['round',2,4,20,24]]],
 ['car','자동차','box',[['box',28,8,44,30],['box',6,42,88,28],['round',14,74,20,24],['round',64,74,20,24]]],
 ['train','기차','box',[['box',2,26,29,40],['box',35,26,29,40],['tri',68,26,30,40],['round',7,71,20,24],['round',40,71,20,24]]],
 ['rocket','로켓','tri',[['tri',34,1,32,27],['box',34,32,32,38],['tri',6,44,24,26],['tri',70,44,24,26],['round',38,75,24,24]]]
].forEach(([id,name,shape,places])=>courseAdd('num',9,'shape-'+id,SHAPE_NAMES[shape]+' 찾고 '+name+' 만들기',SHAPE_NAMES[shape]+' 모양을 모두 찾고, 모양 조각으로 '+name+' 그림을 만들어요.','shape',{shape,places,spoken:SHAPE_NAMES[shape]}));

/* Length: three things from short to long, then as many blocks as the thing is long. */
[['pencil','연필',[2,5,8],3],['worm','애벌레',[3,5,7],5],['pencil','연필',[4,6,8],4],['worm','애벌레',[3,4,6],6],['pencil','연필',[5,6,7],7],['worm','애벌레',[6,7,8],8]].forEach(([thing,name,lengths,measure],i)=>courseAdd('num',10,'length-'+(i+1),name+' 길이 재기 '+(i/2+1|0),name+' 셋을 짧은 것부터 놓고, 블록 몇 개만큼 긴지 재요.','length',{thing,name,lengths,measure}));
COURSE_UNITS.sort((a,b)=>a.stage-b.stage);
