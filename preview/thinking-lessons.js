'use strict';
/* Sixth content wave: kinds of thinking the path did not have yet. Easy names, first syllables, riddles, colours,
   making ten, neighbours of a number, counting a mixed picture, and "if ... then" rules.
   Content and its questions; the frame is make-checks.js. Most checks ask a different problem from the one just learned. */
COURSE_TRACKS.seq.stages.push(['규칙','약속과 만약에','약속표를 보고 그림을 명령으로 바꾸고, ‘만약에’ 규칙을 지켜요.']);
COURSE_TRACKS.seq.summary='한 칸의 방향부터 순서·길 고치기·넓은 길과 반복을 거쳐, ‘만약에’ 규칙까지 이어가요.';
const thinkNext=(list,i,step)=>list[(i+step)%list.length];

/* Names a child can read early: no final consonants. */
const EASY_NAMES=['butterfly','pants','hat','lion','ant','banana','rainbow','train'];
EASY_NAMES.forEach((word,i)=>courseAdd('ko',3,'name-'+word,W(word).ko+' 이름 만들기','이름을 보고 똑같이 만든 뒤, 다른 이름을 듣고 혼자 만들어요.','kname',{word,next:thinkNext(EASY_NAMES,i,3),near:[thinkNext(EASY_NAMES,i,1),thinkNext(EASY_NAMES,i,5)]}));
/* [first syllable, word said aloud, the other word, two others] */
const FIRST_GROUPS=[['사','apple','lion',['banana','clock']],['나','butterfly','tree',['umbrella','pants']],['바','banana','pants',['train','lion']],['우','milk','umbrella',['ant','tree']],['자','car','bike',['cloud','butterfly']],['개','frog','ant',['robot','hat']],['달','egg','snail',['balloon','bike']],['로','robot','rocket',['turtle','milk']],['비','plane','rain',['frog','cloud']]];
const firstPrompt=([,word])=>{const name=W(word).ko;return name+((name.charCodeAt(name.length-1)-0xac00)%28?'이랑':'랑')+' 첫 글자가 같은 그림을 모두 담아요.';};
FIRST_GROUPS.forEach((group,i)=>{const next=thinkNext(FIRST_GROUPS,i,4);courseAdd('ko',5,'first-'+group[0],'‘'+group[0]+'’로 시작하는 이름','첫 글자가 같은 그림을 모은 뒤, 듣기만 하고 다시 모아요.','first',{group,next,card:firstPrompt(group),prompt:firstPrompt(next)});});
/* Every answer has two syllables or more, so it can be built. */
const RIDDLES=[['rabbit','귀가 길고 깡충깡충 뛰어요. 누구일까요?'],['umbrella','비가 올 때 머리 위에 써요. 무엇일까요?'],['frog','초록색이고 폴짝폴짝 뛰어요. 누구일까요?'],['clock','바늘이 돌면서 시간을 알려 줘요. 무엇일까요?'],['snail','등에 동그란 집이 있고 느릿느릿 기어가요. 누구일까요?'],['bike','바퀴가 두 개이고 발로 힘껏 밟아요. 무엇일까요?'],['lion','갈기가 멋지고 어흥 하고 울어요. 누구일까요?'],['banana','노랗고 길쭉한 과일이에요. 무엇일까요?'],['butterfly','예쁜 날개로 꽃을 찾아 날아가요. 누구일까요?'],['rainbow','비가 그치면 하늘에 뜨는 일곱 빛깔이에요. 무엇일까요?'],['turtle','등이 딱딱하고 물에서 헤엄을 쳐요. 누구일까요?'],['balloon','후 불면 커지고, 바늘에 닿으면 터져요. 무엇일까요?'],['ant','아주 작고 줄을 지어 걸어가요. 누구일까요?'],['spoon','밥을 먹을 때 손에 쥐고 떠먹어요. 무엇일까요?']];
RIDDLES.forEach(([word,text],i)=>{const [next,prompt]=thinkNext(RIDDLES,i,5);courseAdd('ko',8,'riddle-'+(i+1),'수수께끼 '+(i+1),'수수께끼를 듣고 답을 찾은 뒤, 다음 답은 글자로 만들어요.','riddle',{word,card:text,next,prompt,others:[3,7,9].map(k=>thinkNext(RIDDLES,i,k)[0]),near:[2,8].map(k=>thinkNext(RIDDLES,i+5,k)[0])});});

/* Colours by ear. */
const THINK_COLORS={red:['#d9463b','빨강'],blue:['#3b78c4','파랑'],yellow:['#f0c62f','노랑'],green:['#4e9a4a','초록'],pink:['#f29bb8','분홍'],orange:['#ee8a2b','주황'],purple:['#8557ab','보라'],black:['#33363a','검정']};
[['red','blue','yellow'],['blue','red','green'],['yellow','green','red'],['green','yellow','blue'],['pink','black','green'],['orange','blue','pink'],['purple','yellow','orange'],['black','purple','red']].forEach(([color,...near])=>courseAdd('en',1,'color-'+color,color+' 찾기',THINK_COLORS[color][1]+' 풍선을 영어로 듣고 모두 찾아요.','color',{color,near,spoken:color}));
/* English pages use only sentences the app already has recorded. */
[
 {id:'cake',order:[1,2,3],title:'The big cake',stage:'stage-finish',pages:[["That's a cow.",['cow']],['The big cake.',['cow','cake']],["That's a pig.",['pig','cake']],["That's a duck.",['pig','cake','duck']],['The small cake.',['cake']],["That's milk.",['cow','milk','cake']]],question:'누가 먼저 케이크를 보러 왔나요?',answers:['pig','lion','bee']},
 {id:'kite',order:[0,4,5],title:'Where is the kite?',stage:'world/stage-meadow',pages:[['Where is the kite?',['dog']],["That's a cloud.",['dog','cloud']],["That's a bird.",['dog','bird']],["That's a tree.",['dog','tree']],['Yes! a kite.',['tree','kite']],['The big kite.',['dog','kite']]],question:'연은 어디에 걸려 있었나요?',answers:['tree','house','bed']},
 {id:'robot',order:[0,3,5],title:'The small robot',stage:'stage-make',pages:[["That's a robot.",['robot']],['The small robot.',['robot','star']],['Where is the ball?',['robot','door']],["That's a frog.",['robot','frog']],['Yes! a ball.',['frog','ball']],['The big ball.',['robot','ball','frog']]],question:'로봇은 누구를 만났나요?',answers:['frog','cow','bird']},
 {id:'train',order:[0,2,3],title:'The big train',stage:'world/stage-autumn',pages:[["That's a train.",['train']],['The big train.',['train','tree']],["That's a bear.",['train','bear']],["That's a rabbit.",['train','bear','rabbit']],["That's a house.",['train','house']],["That's the sun.",['house','sun']]],question:'곰은 무엇을 탔나요?',answers:['train','bike','plane']},
 {id:'ducks',order:[0,1,2],title:'three ducks',stage:'world/stage-sea',pages:[['one duck.',['duck']],['two ducks.',['duck','duck']],['three ducks.',['duck','duck','duck']],['Where is the fish?',['duck','cloud']],['Yes! a fish.',['duck','fish']],['The small fish.',['fish']]],question:'오리들은 누구를 찾았나요?',answers:['fish','pig','ant']},
 {id:'rainbow',order:[0,3,5],title:'The big rainbow',stage:'world/stage-meadow',pages:[["That's rain.",['rabbit','rain'],'rain'],["That's an umbrella.",['rabbit','umbrella'],'rain'],['The big cloud.',['cloud'],'rain'],["That's the sun.",['cloud','sun']],["That's a rainbow.",['rainbow']],['The big rainbow.',['rabbit','rainbow']]],question:'비가 그치고 무엇이 떴나요?',answers:['rainbow','moon','kite']}
].forEach(s=>courseAdd('en',9,'story-'+s.id,s.title,'여섯 쪽 영어 이야기를 듣고 읽은 뒤, 이야기를 떠올려요.','story',{stageArt:s.stage,pages:s.pages,order:s.order,question:s.question,answers:s.answers}));

/* Fill the frame of ten, then say how many are missing for another number. */
const TEN_STARTS=[9,8,5,7,6,4,3,2],tenPrompt=n=>COUNT_WORDS[n]+' 개에 몇 개를 더하면 열 개가 될까요?';
TEN_STARTS.forEach((have,i)=>{const next=thinkNext(TEN_STARTS,i,3);courseAdd('num',6,'ten-'+have,have+'에서 열 만들기','빈칸을 채워 열을 만든 뒤, 몇 개가 더 필요한지 숫자로 써요.','ten',{have,next,answer:10-next,prompt:tenPrompt(next)});});
/* The number just after or just before. */
const NEIGHBORS=[[2,1],[5,1],[7,-1],[9,1],[10,-1],[11,1],[13,-1],[15,1],[18,-1],[19,1]],numberName=n=>n<=10?COUNT_ONES[n]:TEEN_WORDS[n-10],neighborPrompt=([n,d])=>numberName(n)+(d>0?' 바로 다음 수는 무엇일까요?':' 바로 앞의 수는 무엇일까요?');
NEIGHBORS.forEach(([n],i)=>{const next=thinkNext(NEIGHBORS,i,3),from=Math.min(n-1,17);courseAdd('num',5,'neighbor-'+n,from+'부터 '+(from+3)+'까지 이웃한 수','수를 차례대로 놓은 뒤, 바로 앞이나 다음 수를 숫자로 써요.','neighbor',{row:[from,from+1,from+2,from+3],next,answer:next[0]+next[1],prompt:neighborPrompt(next)});});
/* Mixed pictures: which are few and which are many, then how many of one kind. */
const TALLIES=[[['star',1],['ball',2],['flower',4]],[['fish',2],['duck',3],['star',5]],[['car',1],['bus',3],['bike',4]],[['apple',2],['banana',4],['egg',5]],[['flower',3],['star',4],['ball',5]],[['duck',2],['fish',4],['frog',6]],[['bus',3],['car',5],['bike',2]],[['egg',4],['apple',6],['banana',3]]],TALLY_ASK=['ball','star','bike','apple','flower','fish','car','egg'];
const tallyPrompt=i=>{const name=W(TALLY_ASK[i]).ko;return name+((name.charCodeAt(name.length-1)-0xac00)%28?'은':'는')+' 모두 몇 개일까요?';};
TALLIES.forEach((groups,i)=>{const k=(i+3)%TALLIES.length;courseAdd('num',2,'tally-'+(i+1),'섞인 그림 세어 보기 '+(i+1),'섞여 있는 그림을 종류별로 세고, 적은 것부터 놓아요.','tally',{groups,next:TALLIES[k],ask:TALLY_ASK[k],answer:TALLIES[k].find(g=>g[0]===TALLY_ASK[k])[1],prompt:tallyPrompt(k)});});

/* Rules. `map`: what you see -> what you place. `rows`: the learning row and another one for the check. */
[['secret-1','비밀 화살표 하나',{star:'up',flower:'right'},['star','flower','star'],['flower','flower','star']],
 ['secret-2','비밀 화살표 둘',{ball:'left',leaf:'down'},['ball','leaf','leaf'],['leaf','ball','leaf']],
 ['weather','만약에 비가 오면',{rain:'umbrella',sun:'hat'},['rain','sun','rain'],['sun','sun','rain'],'비가 오면 우산, 해가 뜨면 모자를 놓아요.'],
 ['snack','만약에 토끼가 오면',{rabbit:'carrot',mouse:'cheese'},['rabbit','mouse','mouse'],['mouse','rabbit','mouse'],'토끼가 오면 당근, 쥐가 오면 치즈를 놓아요.'],
 ['night','만약에 밤이 되면',{moon:'bed',sun:'ball'},['moon','sun','sun'],['sun','moon','sun'],'달이 뜨면 침대, 해가 뜨면 공을 놓아요.'],
 ['secret-3','비밀 화살표 셋',{star:'right',ball:'up',flower:'left'},['ball','star','flower'],['star','ball','ball','flower']],
 ['secret-4','비밀 화살표 넷',{leaf:'down',star:'left',ball:'right'},['leaf','ball','star'],['ball','leaf','star','leaf']],
 ['snack-three','세 친구의 간식',{rabbit:'carrot',mouse:'cheese',cat:'fish'},['cat','rabbit','mouse'],['mouse','cat','cat','rabbit'],'토끼는 당근, 쥐는 치즈, 고양이는 물고기를 줘요.'],
 ['friends','누구에게 줄까요?',{dog:'ball',bird:'tree',bee:'flower'},['bee','dog','bird'],['dog','bee','bird','bee'],'강아지는 공, 새는 나무, 벌은 꽃을 줘요.'],
 ['weather-three','날씨가 셋이에요',{sun:'hat',rain:'umbrella',moon:'bed'},['moon','rain','sun'],['rain','moon','sun','rain'],'해가 뜨면 모자, 비가 오면 우산, 달이 뜨면 침대를 놓아요.'],
 ['swap-weather','거꾸로 날씨 놀이',{rain:'hat',sun:'umbrella'},['sun','rain','sun'],['rain','sun','sun','rain'],'거꾸로 놀이예요. 비가 오면 모자, 해가 뜨면 우산을 놓아요.'],
 ['swap-snack','거꾸로 간식 놀이',{rabbit:'cheese',mouse:'carrot'},['mouse','rabbit','rabbit'],['rabbit','mouse','rabbit','mouse'],'거꾸로 놀이예요. 토끼가 오면 치즈, 쥐가 오면 당근을 놓아요.'],
 ['secret-5','비밀 화살표 다섯',{star:'up',flower:'down',ball:'left',leaf:'right'},['leaf','star','ball'],['flower','leaf','star','ball']],
 ['secret-6','비밀 화살표 여섯',{star:'left',flower:'right',ball:'down',leaf:'up'},['ball','leaf','flower'],['leaf','star','ball','flower']]
].forEach(([id,title,map,learn,check,prompt])=>courseAdd('seq',5,'rule-'+id,title,prompt?'‘만약에’ 약속을 기억하고, 그림마다 알맞은 것을 놓아요.':'약속표를 보고 그림을 화살표로 바꿔요.','rule',{map,rows:[learn,check],prompt}));
COURSE_UNITS.sort((a,b)=>a.stage-b.stage);

const thinkBalloon=color=>'<svg class="think-balloon" viewBox="0 0 100 130" aria-hidden="true"><path d="M50 100q-9 13 0 28" fill="none" stroke="#8a7a66" stroke-width="3"/><path d="M50 92l-9 12h18Z" fill="'+THINK_COLORS[color][0]+'"/><ellipse cx="50" cy="49" rx="40" ry="46" fill="'+THINK_COLORS[color][0]+'"/><ellipse cx="35" cy="30" rx="8" ry="12" fill="#fff" opacity=".38" transform="rotate(24 35 30)"/></svg>';
const thinkTen=(have,more=0)=>'<div class="think-ten" role="img" aria-label="열 칸 중 '+(have+more)+'칸 채움">'+Array.from({length:10},(_,i)=>'<i class="'+(i<have?'had':i<have+more?'new':'')+'">'+(i<have+more?pic('apple'):'')+'</i>').join('')+'</div>';
const thinkRow=(n,d)=>'<div class="think-row">'+[n-1,n,n+1].filter(x=>x>0).map(x=>'<b class="'+(x===n+d?'lit':'')+'">'+x+'</b>').join('')+'</div>';
/* Always the same mix for one lesson: take every third picture. */
const thinkCrowd=groups=>{const all=groups.flatMap(([w,n])=>Array(n).fill(w)),n=all.length,step=[5,7,3,4].find(s=>{let a=n,b=s;while(b)[a,b]=[b,a%b];return a===1;})||1;return '<div class="think-crowd">'+all.map((_,i)=>'<span style="--turn:'+((i*37)%25-12)+'deg">'+pic(all[i*step%n])+'</span>').join('')+'</div>';};
/* Arrows without their words: four pieces have to fit a phone. The word stays as the spoken label. */
const thinkPut=v=>COURSE_DIRS[v]?focusGlyph(v).replace(/<span>.*<\/span>/,''):pic(v),thinkSay=v=>COURSE_DIRS[v]||W(v).ko;
const thinkLegend=map=>'<div class="make-card think-legend">'+Object.entries(map).map(([see,put])=>'<span>'+pic(see)+'<b>→</b>'+thinkPut(put)+'</span>').join('')+'</div>';
const thinkListener=host=>'<div class="course-listener">'+worldSprite(host)+ic(I.spk)+'</div>';
Object.assign(MAKE_MORE,{
 kname(unit,phase,level,hear){
  if(phase==='check')return hear(makeWord({...unit,word:unit.next,near:[unit.word,...unit.near].filter(w=>w!==unit.next)},level),W(unit.next).ko);
  const name=W(unit.word).ko,right=[...name];
  return hear({kind:'slots',type:'copy-name',layout:'row',face:'<div class="make-face think-name">'+pic(unit.word)+'<strong>'+name+'</strong></div>',slots:right,tiles:makeMix(right,makePick([...W(unit.next).ko],1,right),courseSeed(unit.id)),made:p=>p.join(''),whole:name,help:'<p>'+name+'</p>'},name);
 },
 first(unit,phase,level,hear){
  const [letter,a,b,others]=phase==='learn'?unit.group:unit.next;
  return hear({kind:'mix',type:phase==='learn'?'same-first-syllable':'hear-same-first-syllable',scene:phase==='learn'?'<strong class="course-symbol-text think-letter">'+letter+'</strong>':thinkListener('puru'),kinds:courseTurn([a,others[0],b,others[1]],courseSeed(unit.id)%4),want:[a,b],sayWord:true,help:'<div class="make-pairs">'+[a,b].map(w=>'<span>'+pic(w)+'<b>'+W(w).ko+'</b></span>').join('')+'</div>'},phase==='learn'?unit.card:unit.prompt);
 },
 riddle(unit,phase,level,hear){
  if(phase==='check')return hear({...makeWord({...unit,word:unit.next},level),type:'riddle-build-answer'},unit.prompt);
  return hear({kind:'slots',type:'riddle-find-answer',layout:'row pictures',slots:[unit.word],tiles:makeMix([unit.word],unit.others,1+courseSeed(unit.id)),draw:pic,label:w=>W(w).ko,whole:W(unit.word).ko,help:pic(unit.word)+'<p>'+W(unit.word).ko+'</p>'},unit.card);
 },
 color(unit,phase,level,hear){
  const check=phase==='check',seed=courseSeed(unit.id)+(check?2:0),hide=[0,1,2].map(i=>(seed+i*3)%8);let k=0;
  return hear({kind:'catch',type:check?'hear-color-and-find':'find-color',open:!check,target:unit.color,total:3,draw:thinkBalloon,label:c=>THINK_COLORS[c][1]+' 풍선',help:'<div class="make-pairs"><span>'+thinkBalloon(unit.color)+'<b>'+unit.color+'</b></span></div>',items:COURSE_FIND_SPOTS.map(([x,y],i)=>({text:hide.includes(i)?unit.color:unit.near[k++%2],x,y,turn:(seed+i*17)%15-7}))},unit.color,E);
 },
 ten(unit,phase,level,hear){
  if(phase==='learn')return {kind:'serve',type:'fill-to-ten',scene:'',max:10-unit.have,answer:10-unit.have,done:'열이 됐어요 ',names:['사과 하나 놓기','사과 하나 빼기'],measure:n=>thinkTen(unit.have,n),help:thinkTen(unit.have,10-unit.have)};
  return hear({kind:'pad',type:'write-missing-to-ten',scene:'<div class="sum-numerals">'+unit.next+' + ? = 10</div>',answer:unit.answer,help:thinkTen(unit.next,unit.answer)},unit.prompt);
 },
 neighbor(unit,phase,level,hear){
  if(phase==='learn'){const right=unit.row.map(String);return {kind:'slots',type:'numbers-in-order',layout:'row',slots:right,tiles:makeMix(right,[],1+courseSeed(unit.id)%2),whole:right.join(' '),help:'<p>'+right.join(' · ')+'</p>'};}
  return hear({kind:'pad',type:'write-neighbor-number',scene:thinkListener('pogae'),answer:unit.answer,help:thinkRow(...unit.next)},unit.prompt);
 },
 tally(unit,phase,level,hear){
  if(phase==='learn'){const sorted=[...unit.groups].sort((a,b)=>a[1]-b[1]),right=sorted.map(g=>g[0]);return {kind:'slots',type:'count-and-order',layout:'row pictures think-tally',face:thinkCrowd(unit.groups),slots:right,tiles:makeMix(right,[],1+courseSeed(unit.id)%2),draw:pic,label:w=>W(w).ko,whole:right.map(w=>W(w).ko).join(', '),help:'<div class="make-pairs">'+sorted.map(([w,n])=>'<span>'+pic(w)+'<b>'+n+'</b></span>').join('')+'</div>'};}
  return hear({kind:'pad',type:'count-one-kind',scene:thinkCrowd(unit.next),answer:unit.answer,help:courseObjects(unit.answer,unit.ask,true)},unit.prompt);
 },
 rule(unit,phase,level,hear){
  const row=unit.rows[+(phase==='check')],right=row.map(w=>unit.map[w]),outs=Object.values(unit.map),spare=COURSE_DIRS[outs[0]]?Object.keys(COURSE_DIRS):['ball','cup','book'],extra=makePick([...outs,...spare],phase==='check'&&level>0?2:1,right);
  const q={kind:'slots',type:unit.prompt?'if-then-rule':'symbols-to-arrows',layout:'match think-rule cells-'+row.length,face:thinkLegend(unit.map),slots:right,faces:row.map(w=>pic(w)),tiles:makeMix(right,extra,courseSeed(unit.id)),draw:thinkPut,label:thinkSay,whole:right.map(thinkSay).join(', '),help:'<div class="make-pairs">'+row.map((w,i)=>'<span>'+pic(w)+thinkPut(right[i])+'</span>').join('')+'</div>'};
  return unit.prompt?hear(q,unit.prompt):q;
 }
});
