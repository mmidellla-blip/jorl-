'use strict';
/* Third content wave: syllables, rhymes, English spelling, numbers to twenty, number bonds, clocks and loops.
   Content only; the play itself is in skill-play.js. Units are added to the stage they belong to and then
   sorted, so ids and earlier progress stay valid. */
COURSE_TRACKS.en.stages.push(['끝소리','끝소리 짝짓기','cat과 hat처럼 끝소리가 같은 낱말을 찾아요.'],['낱말','글자로 낱말 만들기','글자를 순서대로 놓아 영어 낱말을 만들어요.']);
COURSE_TRACKS.en.summary='알파벳의 모양을 익힌 뒤 첫소리와 끝소리를 듣고, 글자로 낱말을 만들어요.';
COURSE_TRACKS.num.stages.push(['큰 수','열하나부터 스물까지','열 개 묶음과 낱개로 큰 수를 만나요.'],['가르기','가르고 모으기','한 수를 두 수로 나누고 다시 모아요.'],['시계','시계 보기','짧은바늘과 긴바늘을 보고 몇 시인지 알아봐요.']);
COURSE_TRACKS.num.summary='열까지 세고 비교하는 데서 시작해 더하기·빼기, 스물까지의 수, 가르기와 시계 보기로 이어가요.';
COURSE_TRACKS.seq.stages.push(['반복','반복 명령','같은 명령을 여러 번 쓰는 대신 몇 번 반복할지 정해요.']);
COURSE_TRACKS.seq.summary='한 칸의 방향부터 순서·길 고치기·넓은 길을 거쳐 반복 명령으로 이어가요.';

/* [syllable, word a child knows it from]. The first row belongs to the first syllable stage, the rest to the later one. */
const SYLLABLE_WORDS={가:'가방',나:'나비',다:'다리',라:'라면',마:'마차',바:'바지',사:'사과',아:'아기',자:'자동차',차:'차표',카:'카드',타:'타조',파:'파도',하:'하마',
 고:'고양이',노:'노래',도:'도토리',로:'로봇',모:'모자',보:'보물',소:'소나무',오:'오리',조:'조개',호:'호랑이',
 구:'구름',누:'누나',두:'두부',루:'루비',무:'무지개',부:'부엌',수:'수박',우:'우산',주:'주스',후:'후추',
 기:'기차',리:'리본',미:'미역',비:'비행기',시:'시계',이:'이불',지:'지구'};
const SYLLABLE_NEAR={ㄱ:'ㄴㅋ',ㄴ:'ㄷㄱ',ㄷ:'ㄴㄹ',ㄹ:'ㄷㅁ',ㅁ:'ㅂㅇ',ㅂ:'ㅁㅍ',ㅅ:'ㅈㅇ',ㅇ:'ㅎㅁ',ㅈ:'ㅅㅊ',ㅊ:'ㅈㅎ',ㅋ:'ㄱㅌ',ㅌ:'ㄷㅋ',ㅍ:'ㅂㅁ',ㅎ:'ㅇㅅ'};
Object.entries(SYLLABLE_WORDS).forEach(([letter,word],i)=>{
 const code=letter.charCodeAt(0)-0xac00,initial=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'][Math.floor(code/588)],vowel=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'][Math.floor(code%588/28)];
 courseAdd('ko',i<14?2:4,'syllable-'+letter,word+'의 '+letter,initial+'과 '+vowel+'가 만난 '+letter+' 글자를 찾고 만들어요.','syllable',{letter,choices:[letter,...[...SYLLABLE_NEAR[initial]].map(x=>storyCompose(x,vowel))],jamo:[initial,vowel,letter],heading:word+' 할 때 '+letter,spoken:word+' 할 때, '+letter+'!'});
});
[['ㄱㄴㄷㄹㅁㅂㅅ','flower','ㄱㄴㄷ 순서'],['ㅇㅈㅊㅋㅌㅍㅎ','butterfly','ㅇㅈㅊ 순서'],['ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ','rainbow','ㅏㅑㅓㅕ 순서']].forEach(([row,picture,title])=>courseAdd('ko',4,'dots-'+row[0],title,'순서대로 점을 이어 숨은 그림을 만나요.','dots',{items:[...row],says:[...row].map(x=>COURSE_JAMO[x][0]),picture}));
/* Memory cards: every picture word appears once. */
function courseAddPairs(track,stage,rows){rows.forEach(words=>courseAdd(track,stage,'pairs-'+words[0],words.map(w=>track==='ko'?W(w).ko:w).join('·')+' 짝',(track==='ko'?'그림과 이름':'그림과 영어 낱말')+' 카드를 뒤집어 짝을 맞춰요.','pairs',{words,word:words[0],near:words.slice(1)}));}
courseAddPairs('ko',5,[['cat','dog','fish'],['cup','book','door'],['sun','star','flower'],['shoe','sock','shirt'],['bus','bike','plane']]);
courseAddPairs('ko',7,[['snail','frog','turtle'],['bread','cheese','cake'],['chair','clock','spoon'],['balloon','drum','robot'],['rocket','rainbow','leaf']]);
courseAddPairs('en',4,[['apple','banana','grape'],['bear','lion','rabbit'],['car','bike','boat'],['hat','shoe','sock'],['chair','clock','door'],['cake','bread','cheese'],['rain','cloud','star'],['bee','ant','bird'],['frog','snail','turtle'],['robot','drum','kite']]);
[['ABCDEFG','apple'],['HIJKLMN','house'],['OPQRST','rocket'],['UVWXYZ','umbrella']].forEach(([row,picture])=>courseAdd('en',3,'dots-'+row[0].toLowerCase(),row[0]+'부터 '+row.at(-1)+'까지','알파벳을 순서대로 이어 숨은 그림을 만나요.','dots',{items:[...row],says:[...row],picture}));
[[['cat','hat'],['dog','frog'],['moon','spoon']],[['car','star'],['house','mouse'],['bee','tree']],[['bear','chair'],['clock','sock'],['train','plane']],[['bed','bread'],['key','bee'],['hat','cat']],[['frog','dog'],['star','car'],['chair','bear']],[['mouse','house'],['plane','train'],['spoon','moon']],[['sock','clock'],['tree','key'],['bread','bed']]].forEach((pairs,i)=>courseAdd('en',6,'rhyme-'+(i+1),pairs[0].join('·')+' 끝소리',pairs.map(p=>p.join('-')).join(', ')+'처럼 끝소리가 같은 낱말을 짝지어요.','rhyme',{pairs}));
[['cat','dog','sun'],['dog','cat','pig'],['sun','bus','moon'],['bus','car','sun'],['hat','cat','cup'],['cup','hat','bag'],['pig','dog','cow'],['bed','bag','egg'],['bag','bed','hat'],['cow','pig','ant'],['bee','ant','key'],['ant','bee','cow'],['egg','bed','milk'],['car','bus','star'],['fish','frog','duck'],['duck','fish','bird'],['frog','duck','fish'],['milk','egg','cake'],['star','moon','tree'],['tree','star','leaf'],['moon','sun','book'],['book','moon','ball'],['ball','book','bike'],['cake','milk','bread']].forEach(([word,...near])=>courseAdd('en',7,'espell-'+word,word+' 만들기','‘'+word+'’ 낱말을 글자로 만들고 다시 읽어요.','espell',{word,near}));

[['1','2','3'],['4','5','2'],['3','6','5'],['6','4','7']].forEach((row,i)=>courseAdd('num',0,'pairs-'+(i+1),row.join('·')+' 짝','숫자와 수만큼 놓인 사과를 짝지어요.','pairs',{numbers:row.map(Number),target:+row[0]}));
const COUNT_ONES=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'],TEEN_WORDS=Array.from({length:11},(_,i)=>i===10?'스물':'열'+COUNT_ONES[i]);
courseAdd('num',0,'dots-5','하나부터 다섯까지','수를 순서대로 이어 숨은 그림을 만나요.','dots',{items:[1,2,3,4,5].map(String),says:COUNT_ONES.slice(1,6),picture:'star'});
courseAdd('num',0,'dots-10','하나부터 열까지','수를 순서대로 이어 숨은 그림을 만나요.','dots',{items:Array.from({length:10},(_,i)=>String(i+1)),says:COUNT_ONES.slice(1),picture:'fish'});
for(let k=1;k<=10;k++)courseAdd('num',5,'teen-'+(10+k),'10하고 '+k,'열 개 묶음 하나와 낱개 '+k+'개를 모으면 몇 개인지 알아봐요.','teen',{ones:k,answer:10+k,spoken:TEEN_WORDS[k],prompt:'열 개하고 '+COUNT_WORDS[k]+' 개는, '+TEEN_WORDS[k]+'!'});
courseAdd('num',5,'dots-20','열하나부터 스물까지','큰 수를 순서대로 이어 숨은 그림을 만나요.','dots',{items:Array.from({length:10},(_,i)=>String(i+11)),says:TEEN_WORDS.slice(1),picture:'rocket'});
courseAdd('num',5,'dots-two','둘씩 뛰어 세기','둘, 넷, 여섯처럼 둘씩 뛰어 세며 점을 이어요.','dots',{items:['2','4','6','8','10'],says:['둘','넷','여섯','여덟','열'],picture:'rabbit'});
[[3,1],[4,2],[4,1],[5,2],[5,4],[6,3],[6,2],[7,3],[7,5],[8,4],[9,3],[10,5]].forEach(([n,a])=>courseAdd('num',6,'bond-'+n+'-'+a,n+' 가르기: '+a+'하고?','사과 '+n+'개를 '+a+'개와 몇 개로 나눌 수 있는지 알아봐요.','bond',{whole:n,a,answer:n-a,prompt:COUNT_WORDS[n]+' 개는 '+COUNT_WORDS[a]+' 개하고 몇 개일까요?'}));
const CLOCK_WORDS=['열두','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한'];
for(const h of [3,6,9,12,1,2,4,5,7,8,10,11])courseAdd('num',7,'clock-'+h,h+'시',h+'시에 짧은바늘과 긴바늘이 어디를 가리키는지 봐요.','clock',{hour:h,spoken:CLOCK_WORDS[h%12]+' 시예요.'});

/* Shortest way on a board, so the hand always shows a way that works. */
function courseWay(n,start,goal,blocks=[]){const queue=[[start,[]]],seen=new Set([start]);while(queue.length){const [p,way]=queue.shift();if(p===goal)return way;for(const [dir,dy,dx] of [['up',-1,0],['right',0,1],['down',1,0],['left',0,-1]]){const y=Math.floor(p/n)+dy,x=p%n+dx,k=y*n+x;if(y<0||y>=n||x<0||x>=n||seen.has(k)||blocks.includes(k))continue;seen.add(k);queue.push([k,[...way,dir]]);}}throw Error('no way');}
[['zigzag','구불구불 길',12,3,[8,14,5,11,2],0,['right','down','right','down']],['corner','모퉁이 돌기',15,0,[14,10,5],3,['left','left','down','down']],['gate','좁은 문 지나기',0,15,[4,5,10],12,['right','up','right']],['long','한 바퀴 돌아서',4,7,[5,6,1,2,9],15,['up','up','left']],['puddles','웅덩이 돌아가기',12,15,[13,14,5,6],0,['down','right','right']]].forEach(([id,title,start,goalCell,blocks,predictStart,predict])=>courseAdd('seq',3,'maze-'+id,title,'막힌 칸을 피해 별까지 가는 길을 끝까지 계획해요.','route',{n:4,start,goalCell,blocks,commands:courseWay(4,start,goalCell,blocks),predictStart,predict}));
/* A loop block is [direction, times]. */
[['three','세 번 반복',4,12,[['right',3]],[['up',2]],15],['up','위로 반복',4,13,[['up',3]],[['left',2]],7],['two','두 번 반복',3,2,[['down',2]],[['right',2]],3],['left','왼쪽으로 반복',4,7,[['left',3]],[['down',3]],1],
 ['corner','반복 두 개',4,12,[['up',3],['right',3]],[['right',2],['down',2]],0],['steps','두 번, 그리고 세 번',4,1,[['down',2],['right',2]],[['left',3],['up',2]],15],['around','내려가서 왼쪽으로',4,3,[['down',3],['left',2]],[['up',2],['right',3]],12],['three-blocks','반복 세 개',4,12,[['up',2],['right',3],['up',1]],[['right',1],['down',2],['right',2]],0]
].forEach(([id,title,n,start,loops,predictLoops,predictStart])=>{const expand=list=>list.flatMap(([dir,t])=>Array(t).fill(dir)),end=expand(loops).reduce((p,d)=>p+({up:-n,down:n,left:-1,right:1})[d],start);courseAdd('seq',4,'loop-'+id,title,'같은 화살표를 몇 번 반복하면 별에 닿는지 정해요.','loop',{n,start,goalCell:end,loops,predictLoops,predictStart,predict:expand(predictLoops)});});
COURSE_UNITS.sort((a,b)=>a.stage-b.stage);
