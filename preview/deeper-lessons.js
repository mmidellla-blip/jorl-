'use strict';
/* Fifth content wave: more practice where a stage was thin. Content and its questions; the frame is make-checks.js.
   A question may differ between learning and the check, so the answer cannot be carried over. */
/* English sentences: only sentences with a shipped recording. */
[['I see a duck.','duck','fish'],['I see a fish.','fish','duck'],['I see a tree.','tree','car'],['I see a bus.','bus','car'],['I see an apple.','apple','egg'],['I see an egg.','egg','apple'],['I see a house.','house','tree'],['The big dog.','dog','cat'],['The small cat.','cat','dog'],['The big fish.','fish','bird'],['The small bird.','bird','fish'],['The big car.','car','bus'],['The small tree.','tree','house'],['The big bear.','bear','cow']].forEach(([sentence,word,other],i)=>courseAdd('en',2,'make-'+sentence.slice(0,-1).toLowerCase().replace(/ /g,'-'),sentence,'그림을 보고 문장을 만든 뒤, 듣기만 하고 다시 만들어요.','esentence',{sentence,word,other,spoken:sentence,size:/big|small/.exec(sentence)?.[0]||''}));

/* Few to many, then the same, one more or one fewer. */
[[[1,2,3],3,'same'],[[2,3,5],4,'more'],[[1,4,6],5,'less'],[[3,4,5],6,'same'],[[2,5,7],6,'more'],[[4,5,6],7,'less'],[[3,6,8],8,'same'],[[5,6,7],8,'more'],[[4,7,9],9,'less'],[[6,7,8],9,'more']].forEach(([amounts,shown,rel],i)=>courseAdd('num',1,'amount-'+(i+1),{same:'똑같이 담기 ',more:'하나 더 담기 ',less:'하나 적게 담기 '}[rel]+shown,'적은 것부터 차례대로 놓고, 보기를 보며 수를 맞춰 담아요.','amount',{amounts,shown,rel,answer:shown+{same:0,more:1,less:-1}[rel]}));
[['aabb','둘씩 번갈아',['star','star','ball','ball'],['flower','flower','star','star']],['aaab','셋·하나의 반복',['star','star','star','flower'],['ball','ball','ball','star']],['aabc','두 개와 다른 둘',['flower','flower','star','ball'],['ball','ball','flower','star']],['abcb','돌아오는 규칙',['star','ball','flower','ball'],['flower','star','ball','star']]].forEach(([id,title,a,b])=>courseAdd('num',1,id,title,'네 개가 한 묶음으로 반복되는 규칙을 찾아요.','pattern',{pattern:[a,b]}));

/* Sharing equally. The check asks about the next one in the list. */
const DEAL_FRIENDS=['rabbit','cat','bear','duck','dog'],DEALS=[[6,2],[6,3],[8,2],[9,3],[8,4],[10,2],[10,5],[12,3]],dealPrompt=([n,k])=>'사과 '+countWord(n)+' 개를 '+COUNT_WORDS[k]+' 친구가 똑같이 나누면, 한 명이 몇 개씩 먹을까요?';
DEALS.forEach((d,i)=>{const next=DEALS[(i+3)%DEALS.length];courseAdd('num',2,'deal-'+d.join('-'),'사과 '+d[0]+'개를 '+d[1]+'명에게','사과를 똑같이 나눠 준 뒤, 한 명이 몇 개씩 먹는지 숫자로 써요.','deal',{deal:d,next,answer:next[0]/next[1],prompt:dealPrompt(next)});});
/* Orders of two kinds: a picture card first, then by ear. */
const BASKETS=[['apple',2,'banana',1],['egg',3,'carrot',1],['banana',2,'cake',2],['apple',3,'egg',2],['carrot',4,'banana',1],['cake',2,'apple',3],['egg',4,'apple',2],['banana',3,'carrot',3]],basketPrompt=([a,n,b,m])=>W(a).ko+' '+countWord(n)+' 개, '+W(b).ko+' '+countWord(m)+' 개 주세요.';
BASKETS.forEach((b,i)=>{const next=BASKETS[(i+3)%BASKETS.length];courseAdd('num',2,'basket-'+(i+1),W(b[0]).ko+' '+b[1]+'개, '+W(b[2]).ko+' '+b[3]+'개','그림 주문서대로 담은 뒤, 말로 들은 주문도 똑같이 담아요.','basket',{basket:b,next,prompt:basketPrompt(next),card:basketPrompt(b)});});

/* A wrong plan is already there. */
[['corner','모퉁이에서 막혔어요',3,0,8,[1,4],['right','right','down','down'],0,['down','down','right'],[4]],['left','왼쪽이 막혔어요',3,2,6,[1,4],['left','left','down','down'],2,['down','left'],[4]],['up','위쪽이 막혔어요',3,8,0,[5,4],['up','up','left','left'],6,['up','up','right'],[]],['long','멀리 돌아가야 해요',3,6,1,[4,3],['up','up','right'],8,['left','up'],[4]],['wide-right','넓은 판 고치기 하나',4,0,15,[1,5,13],['right','right','down'],3,['down','down','left'],[10]],['wide-up','넓은 판 고치기 둘',4,15,0,[11,10,4],['up','up','left'],12,['up','right','up'],[]],['wide-star','넓은 판 고치기 셋',4,12,3,[13,9,2],['right','right','up'],0,['down','right','right'],[]],['wide-home','넓은 판 고치기 넷',4,3,12,[2,6,8],['left','left','down'],15,['up','left','left'],[]]].forEach(([id,title,n,start,goalCell,blocks,initial,predictStart,predict,predictBlocks])=>courseAdd('seq',2,'fix-'+id,title,'미리 놓인 명령이 어디서 막히는지 찾아 새 길로 고쳐요.','route',{n,start,goalCell,blocks,initial,commands:courseWay(n,start,goalCell,blocks),predictStart,predict,predictBlocks}));
COURSE_UNITS.sort((a,b)=>a.stage-b.stage);

const deeperFace=unit=>'<div class="make-face '+unit.size+'">'+pic(unit.word)+'</div>';
const deeperPlate=n=>'<span class="make-plate">'+Array.from({length:+n},()=>pic('apple')).join('')+'</span>';
const deeperCard=([a,n,b,m])=>'<div class="make-card">'+[[a,n],[b,m]].map(([w,c])=>'<span>'+pic(w)+'<b>'+c+'</b></span>').join('')+'</div>';
const deeperPlates=([n,k],each)=>'<div class="make-left" aria-label="남은 사과 '+(n-k*each)+'개">'+Array.from({length:n-k*each},()=>pic('apple')).join('')+'</div><div class="make-friends">'+DEAL_FRIENDS.slice(0,k).map(w=>'<div>'+pic(w)+'<span>'+Array.from({length:each},()=>pic('apple')).join('')+'</span></div>').join('')+'</div>';
Object.assign(MAKE_MORE,{
 esentence(unit,phase,level,hear){
  const right=unit.sentence.slice(0,-1).split(' '),check=phase==='check',swap=right.includes('a')?'an':right.includes('an')?'a':right.includes('big')?'small':'big',extra=check?makePick([unit.other,swap,'the'],level<0?1:level>0?3:2,right):[unit.other];
  return hear({kind:'slots',type:check?'hear-and-make-sentence':'picture-to-sentence',layout:'row words',face:check?'':deeperFace(unit),slots:right,tiles:makeMix(right,extra,courseSeed(unit.id)),made:p=>p.join(' '),whole:unit.sentence,help:deeperFace(unit)+'<p>'+esc(unit.sentence)+'</p>'},unit.sentence,E);
 },
 amount(unit,phase){
  if(phase==='learn'){const right=unit.amounts.map(String);return {kind:'slots',type:'few-to-many',layout:'row amounts pages',slots:right,tiles:makeMix(right,[],1+courseSeed(unit.id)%2),draw:deeperPlate,label:n=>'사과 '+n+'개',whole:right.join(' '),help:'<div class="make-pairs">'+right.map(n=>'<span>'+deeperPlate(n)+'<b>'+n+'</b></span>').join('')+'</div>'};}
  return {kind:'serve',type:'count-'+unit.rel,scene:'<div class="make-shown">'+courseObjects(unit.shown,'star')+'</div>',answer:unit.answer,help:courseObjects(unit.answer,'apple',true)};
 },
 deal(unit,phase,level,hear){
  if(phase==='learn'){const [n,k]=unit.deal;return {kind:'serve',type:'deal-equally',scene:'',max:n/k,answer:n/k,done:'다 나눴어요 ',names:['한 명에 하나씩 주기','한 명에 하나씩 되돌리기'],measure:each=>deeperPlates(unit.deal,each),help:deeperPlates(unit.deal,n/k)};}
  return hear({kind:'pad',type:'write-equal-share',scene:deeperPlates(unit.next,0),answer:unit.answer,help:deeperPlates(unit.next,unit.answer)},unit.prompt);
 },
 basket(unit,phase,level,hear){
  const b=phase==='learn'?unit.basket:unit.next,want=[...Array(b[1]).fill(b[0]),...Array(b[3]).fill(b[2])],other=['apple','banana','egg','carrot','cake'].find(w=>w!==b[0]&&w!==b[2]);
  return hear({kind:'mix',type:phase==='learn'?'order-card-basket':'hear-order-basket',scene:phase==='learn'?deeperCard(b):'<div class="course-listener">'+worldSprite('pogae')+ic(I.spk)+'</div>',kinds:courseTurn([b[0],b[2],other],courseSeed(unit.id)%3),want,help:deeperCard(b)},phase==='learn'?unit.card:unit.prompt);
 }
});
