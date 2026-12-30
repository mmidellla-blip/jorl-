'use strict';
/* Checks a child answers by making something: building, filling, writing a number, turning a clock, tracing a way.
   They keep the rules of courseChoiceTask: the first miss is only a miss, the second one brings help,
   and any help or second try is recorded as "checked together". */

/* How the last four checks of this subject went: 1 = all alone, -1 = two or more needed help, 0 = anything else.
   It only adds or removes one confusable piece and is never shown to the child. */
function courseLevel(track){
 const last=courseRecords(track).flatMap(r=>[...(r.results||[])].reverse().filter(x=>x.phase==='check'&&!x.skipped)).slice(0,4);
 return last.length<4?0:last.every(placementIndependent)?1:last.filter(x=>!placementIndependent(x)).length>=2?-1:0;
}
const makePick=(list,n,used=[])=>[...new Set(list)].filter(x=>x&&!used.includes(x)).slice(0,Math.max(0,n));
/* Mixed so the pieces never lie in answer order. */
function makeMix(right,extra,seed){const all=[...right.slice(1),...extra,right[0]],k=seed%all.length,out=[...all.slice(k),...all.slice(0,k)];return right.length>1&&right.every((x,i)=>out[i]===x)?out.reverse():out;}

/* ---- Syllables from their parts ---- */
const MAKE_VOWELS={ㅏ:'ㅓㅑ',ㅓ:'ㅏㅕ',ㅑ:'ㅏㅕ',ㅕ:'ㅓㅑ',ㅐ:'ㅏㅓ',ㅔ:'ㅓㅏ',ㅣ:'ㅏㅓ',ㅗ:'ㅜㅛ',ㅜ:'ㅗㅠ',ㅛ:'ㅗㅠ',ㅠ:'ㅜㅛ',ㅡ:'ㅜㅗ'},MAKE_FINALS=[' ',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
function makeParts(letter){const code=letter.charCodeAt(0)-0xac00;return {initial:[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'][Math.floor(code/588)],vowel:[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'][Math.floor(code%588/28)],final:MAKE_FINALS[code%28].trim()};}
function makeSyllable(unit,letter,level){
 const {initial,vowel,final}=makeParts(letter),right=[initial,vowel,...(final?[final]:[])],near=[...(SYLLABLE_NEAR[initial]||'ㄴㅁ')],vowels=[...(MAKE_VOWELS[vowel]||'ㅏㅓ')];
 const extra=[...makePick(near,level>0?2:1,right),...makePick(vowels,level<0?0:1,right),...(final&&level>=0?makePick([...'ㄴㅁㄱㅇㄹ'],1,[...right,...near.slice(0,2)]):[])];
 return {kind:'slots',type:'hear-and-build-syllable',layout:(('ㅗㅛㅜㅠㅡ'.includes(vowel)?'under':'beside'))+(final?' with-final':''),slots:right,tiles:makeMix(right,extra,courseSeed(unit.id)),made:p=>{const base=storyCompose(p[0],p[1]);return base?(final?courseAddFinal(base,p[2]):base):p.join('');},whole:letter,help:'<strong class="course-symbol-text">'+letter+'</strong>'};
}
/* ---- Words from their pieces ---- */
function makeWord(unit,level){
 const en=unit.track==='en',name=en?unit.word:W(unit.word).ko,right=[...name],pool=unit.near.flatMap(w=>[...(en?w:W(w).ko)]);
 return {kind:'slots',type:'hear-and-build-word',layout:'row',slots:right,tiles:makeMix(right,makePick(pool,2+level,right),courseSeed(unit.id)+1),made:p=>p.join(''),whole:name,help:pic(unit.word)+'<p>'+esc(name)+'</p>'};
}
/* ---- Three names, three places ---- */
function makeMatch(unit,level){
 const en=unit.track==='en',letters=unit.type==='case',seed=courseSeed(unit.id);let ids;
 if(letters)ids=unit.choices.slice(0,3);
 else if(unit.type==='pairs')ids=unit.words;
 else{const list=courseUnits(unit.track).filter(u=>u.type==='vocab').map(u=>u.word),i=list.indexOf(unit.word);ids=[unit.word,list[(i+4)%list.length],list[(i+7)%list.length]];}
 ids=courseTurn(ids,seed);const name=w=>letters||en?w:W(w).ko,right=ids.map(name),more=level>0?makePick(letters?[...'mktrgn']:courseUnits(unit.track).filter(u=>u.type===unit.type).map(u=>name(u.word)),1,right):[];
 return {kind:'slots',type:letters?'capital-to-small-letters':'read-names-to-pictures',layout:'match',slots:right,faces:ids.map(w=>letters?'<strong class="make-capital">'+w.toUpperCase()+'</strong>':pic(w)),tiles:makeMix(right,more,1+seed%2),own:right.indexOf(name(letters?unit.letter:unit.word)),pickId:p=>letters?p:[...PREMIUM_WORDS].find(w=>name(w)===p)||null,whole:right.join(', '),help:'<div class="make-pairs">'+ids.map((w,i)=>'<span>'+(letters?'<b>'+w.toUpperCase()+'</b>':pic(w))+'<b>'+esc(right[i])+'</b></span>').join('')+'</div>'};
}
/* ---- What comes next, three times ---- */
function makeOrder(unit,level){
 const n=unit.items.length,blanks=Math.min(3,n-2),at=courseSeed(unit.id)%(n-blanks-1),shown=unit.items.slice(at,at+2),right=unit.items.slice(at+2,at+2+blanks),extra=level<0?[]:makePick([unit.items[at+2+blanks],unit.items[at-1],...unit.items],1,[...shown,...right]);
 return {kind:'slots',type:'fill-the-order',layout:'row',lead:shown.map(x=>'<span>'+esc(x)+'</span>').join(''),slots:right,tiles:makeMix(right,extra,courseSeed(unit.id)),whole:right.join(' '),help:'<p>'+unit.items.map(esc).join(' · ')+'</p>'};
}
function makePattern(unit,level){
 const {pattern}=coursePatternQuestion(unit,true),shown=[...pattern,...pattern],right=[0,1,2].map(i=>pattern[(shown.length+i)%pattern.length]),other=['flower','star','ball'].filter(x=>!pattern.includes(x));
 return {kind:'slots',type:'continue-the-pattern',layout:'row',lead:shown.map(w=>'<i>'+worldProp(w)+'</i>').join(''),leadClass:'make-band',slots:right,tiles:makeMix(right,level<0?[]:other.length?other:[pattern[0]],courseSeed(unit.id)),draw:w=>worldProp(w),label:w=>W(w)?.ko||w,whole:right.join(' '),help:'<p>반복 묶음</p><div class="mission-pattern-band">'+pattern.map(w=>'<div>'+worldProp(w)+'</div>').join('')+'</div>'};
}
/* ---- Read a sentence, find who and what. Either order is right. ---- */
function makeScene(unit){
 const [[who,what],[,otherWhat],[otherWho]]=unit.pairs,right=[who,what];
 return {kind:'slots',type:'read-and-make-scene',layout:'row pictures',anyOrder:true,above:courseReadText(unit.sentence),slots:right,tiles:makeMix(right,[otherWho,otherWhat],courseSeed(unit.id)),draw:pic,label:w=>W(w).ko,whole:unit.sentence,help:coursePictures(right),helpSpoken:unit.sentence};
}
/* ---- Put a story back in order ---- */
function makeStory(unit){
 const right=unit.order.map(String),art=i=>'<span class="make-page">'+unit.pages[+i][1].map(w=>'<img src="assets/story/'+w+'.webp" alt="" draggable="false">').join('')+'</span>';
 return {kind:'slots',type:'story-order',layout:'row pages',slots:right,tiles:makeMix(right,[],1+courseSeed(unit.id)%2),draw:art,label:i=>unit.pages[+i][0],say:i=>[unit.pages[+i][0],unit.track==='en'?E:K],whole:unit.title,help:'<div class="make-pairs make-story-help">'+right.map((i,k)=>'<span><b>'+(k+1)+'</b>'+art(i)+'</span>').join('')+'</div>'};
}

/* ---- Shapes and length ---- */
const MAKE_SHAPES={round:['#e8745a','<ellipse cx="50" cy="50" rx="47" ry="47"/>'],tri:['#4f9d8f','<path d="M50 4L96 96H4Z" stroke-linejoin="round"/>'],box:['#e3a93c','<rect x="4" y="4" width="92" height="92" rx="7"/>']};
const makeShape=(k,empty=false)=>'<svg class="make-shape'+(empty?' empty':'')+'" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="--c:'+MAKE_SHAPES[k][0]+'">'+MAKE_SHAPES[k][1]+'</svg>';
function makeShapeFind(unit){
 const seed=courseSeed(unit.id),others=Object.keys(MAKE_SHAPES).filter(k=>k!==unit.shape),hide=Array.from({length:3},(_,i)=>(seed+i*3)%8);let k=0;
 return {kind:'catch',type:'find-every-shape',open:true,target:unit.shape,total:3,draw:k=>makeShape(k),label:k=>SHAPE_NAMES[k],help:'<div class="make-pairs"><span>'+makeShape(unit.shape)+'<b>'+SHAPE_NAMES[unit.shape]+'</b></span></div>',items:COURSE_FIND_SPOTS.map(([x,y],i)=>({text:hide.includes(i)?unit.shape:others[k++%2],x,y,turn:unit.shape==='box'?0:(seed+i*17)%19-9}))};
}
function makeShapePicture(unit,level){
 const right=unit.places.map(p=>p[0]);
 return {kind:'slots',type:'build-with-shapes',layout:'picture',slots:right,spots:unit.places.map(p=>p.slice(1)),tiles:makeMix(right,level<0?[]:makePick(['round','box','tri'],1+(level>0),[]),courseSeed(unit.id)),draw:k=>makeShape(k),blank:k=>makeShape(k,true),label:k=>SHAPE_NAMES[k],whole:unit.title,help:'<div class="make-pairs">'+[...new Set(right)].map(k=>'<span>'+makeShape(k)+'<b>'+SHAPE_NAMES[k]+'</b></span>').join('')+'</div>'};
}
/* Everything is drawn on the same scale of eight units, so lengths can really be compared. */
function makeLong(thing,n){
 const w=n*20,body=thing==='pencil'?'<rect x="1" y="5" width="'+(w-15)+'" height="14" rx="2" fill="#e3a93c"/><rect x="1" y="5" width="9" height="14" rx="2" fill="#e8745a"/><path d="M'+(w-14)+' 5L'+(w-1)+' 12L'+(w-14)+' 19Z" fill="#f3dcb4"/><path d="M'+(w-6)+' 9.300L'+(w-1)+' 12L'+(w-6)+' 14.700Z" fill="#3c4a40"/>':'<rect x="1" y="4" width="'+(w-2)+'" height="16" rx="8" fill="#7fae5c"/>'+Array.from({length:n-1},(_,i)=>'<path d="M'+((i+1)*20-4)+' 5v14" stroke="#5f8d40" stroke-width="2"/>').join('')+'<circle cx="'+(w-8)+'" cy="10" r="1.800" fill="#2c3b2c"/><path d="M'+(w-11)+' 15q3 2.500 6 0" fill="none" stroke="#2c3b2c" stroke-width="1.300"/>';
 return '<svg class="make-long" viewBox="0 0 160 24" aria-hidden="true">'+body+'</svg>';
}
function makeLengthOrder(unit){const right=unit.lengths.map(String);return {kind:'slots',type:'short-to-long',layout:'bars',slots:right,tiles:makeMix(right,[],1+courseSeed(unit.id)%2),draw:n=>makeLong(unit.thing,+n),label:n=>unit.name+' 길이 '+n,whole:right.join(' '),help:'<div class="make-bars-help">'+right.map(n=>makeLong(unit.thing,+n)).join('')+'</div>'};}
const makeBlocks=n=>'<svg class="make-long" viewBox="0 0 160 24" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<rect x="'+(i*20+1)+'" y="3" width="18" height="18" rx="3" fill="'+(i%2?'#4f9d8f':'#e8745a')+'"/>').join('')+'</svg>';

/* ---- The question for a unit. `spoken` is said on opening and by the listen button. ---- */
/* More kinds of lesson add themselves here (deeper-lessons.js). */
const MAKE_MORE={};
function makeQuestion(unit,phase){
 const t=unit.type,level=phase==='check'?courseLevel(unit.track):0,hear=(q,spoken,lang=K)=>({...q,spoken,lang});
 if(MAKE_MORE[t])return MAKE_MORE[t](unit,phase,level,hear);
 if(t==='story')return phase==='practice'?makeStory(unit):null;
 if(t==='shape')return phase==='check'?makeShapePicture(unit,level):{...makeShapeFind(unit),spoken:unit.spoken,lang:K};
 if(t==='length')return phase==='learn'?makeLengthOrder(unit):{kind:'serve',type:'measure-with-blocks',max:8,done:'다 놓았어요 ',scene:'',answer:unit.measure,piece:'<svg class="make-block" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#e8745a"/></svg>',measure:n=>'<div class="make-measure">'+makeLong(unit.thing,unit.measure)+makeBlocks(n)+'</div>',help:'<div class="make-bars-help">'+makeLong(unit.thing,unit.measure)+makeBlocks(unit.measure)+'</div>'};
 if(phase!=='check')return null;
 if(['syllable','join','batchim'].includes(t))return hear(makeSyllable(unit,unit.letter,level),unit.spoken);
 if(t==='spell'){const name=W(unit.word).ko;return hear(name.length>1?makeWord(unit,level):makeSyllable(unit,name,level),name);}
 if(t==='espell')return hear(makeWord(unit,level),unit.word,E);
 if(t==='vocab'||t==='case'||t==='pairs'&&!unit.numbers)return makeMatch(unit,level);
 if(t==='symbol'&&unit.group!=='warmup')return hear({kind:'catch',type:'hear-and-find-all',...makeCatch(unit,level)},unit.spoken,unit.track==='en'?E:K);
 if(t==='count'||t==='pairs')return {kind:'serve',type:'numeral-to-quantity',scene:'<strong class="course-number">'+unit.target+'</strong>',answer:unit.target,help:courseObjects(unit.target,'apple',true)};
 if(t==='bond')return hear({kind:'serve',type:'number-bond',scene:'<div class="sum-numerals">'+unit.whole+' = '+unit.a+' + ?</div>',answer:unit.answer,help:courseBondPicture(unit)},unit.prompt);
 if(t==='sum')return hear({kind:'pad',type:unit.minus?'write-difference':'write-sum',scene:'<div class="sum-numerals">'+unit.a+' '+(unit.minus?'−':'+')+' '+unit.b+'</div>',answer:unit.answer,help:courseSumPicture(unit)},unit.prompt);
 if(t==='teen')return hear({kind:'pad',type:'write-spoken-number',scene:'<div class="course-listener">'+worldSprite('pogae')+ic(I.spk)+'</div>',answer:unit.answer,help:courseTeenPicture(unit)},unit.spoken);
 if(t==='clock')return hear({kind:'clock',type:'set-the-clock',answer:unit.hour,help:courseClock(unit.hour)},unit.spoken);
 if(t==='phrase')return hear({kind:'mix',type:'hear-and-fill-basket',scene:'<div class="course-listener">'+worldSprite('bandi')+ic(I.spk)+'</div>',kinds:courseTurn([unit.word,unit.other],unit.n%2),target:unit.word,answer:unit.n,help:courseObjects(unit.n,unit.word)+'<p>'+esc(unit.phrase)+'</p>'},unit.phrase,E);
 if(t==='dots')return makeOrder(unit,level);
 if(t==='pattern')return makePattern(unit,level);
 if(t==='ksentence')return makeScene(unit);
 if(t==='route'||t==='loop'){const p=coursePrediction(unit),steps=[...p.simulation.route.slice(1).map(String),...(p.simulation.failure>=0?['outside']:[])];return {kind:'trace',type:'trace-commands',steps,wall:p.simulation.failure>=0?makeWall(unit,p):null,start:p.board.start,blocks:p.board.blocks,n:unit.n,loops:unit.predictLoops||null,commands:unit.predict,help:'<p>화살표를 차례대로 따라간 칸이 밝게 보여요.</p>'};}
 return null;
}
/* A child may touch the puddle itself instead of the button; that is the same answer. */
function makeWall(unit,p){const [dy,dx]=ROBOT_DIR[unit.predict[p.simulation.failure]],n=unit.n,y=Math.floor(p.simulation.end/n)+dy,x=p.simulation.end%n+dx;return x<0||x>=n||y<0||y>=n?null:String(y*n+x);}
function makeCatch(unit,level){
 const near=(unit.choices||[unit.letter,...(unit.group==='ko-vowel'?['ㅣ','ㅏ','ㅓ']:['ㄴ','ㅂ','ㅅ'])]).filter(x=>x!==unit.letter),seed=courseSeed(unit.id)+3,total=level<0?2:3,count=level<0?6:8,hide=Array.from({length:total},(_,i)=>(seed+i*3)%count);let k=0;
 return {target:unit.letter,total,items:COURSE_FIND_SPOTS.slice(0,count).map(([x,y],i)=>({text:hide.includes(i)?unit.letter:near[k++%Math.min(near.length,2)],x,y,turn:(seed+i*29)%25-12}))};
}

/* ---- One frame for all of them ---- */
const MAKE_START={slots:q=>q.slots.map(()=>null),catch:()=>[],mix:()=>[],serve:()=>0,pad:()=>'',clock:q=>q.answer%12===0?6:12,trace:()=>0};
const MAKE_SOLVED={slots:q=>q.slots.reduce((p,s)=>[...p,q.tiles.findIndex((t,i)=>t===s&&!p.includes(i))],[]),catch:q=>q.items.flatMap((x,i)=>x.text===q.target?[i]:[]),mix:q=>q.want||Array(q.answer).fill(q.target),serve:q=>q.answer,pad:q=>String(q.answer),clock:q=>q.answer,trace:q=>q.steps.length};
function courseMakeRun(unit,phase,done,back,draft,persist){const q=makeQuestion(unit,phase);if(!q)return false;courseMake(unit,phase,q,done,back,draft,persist);return true;}
function courseMake(unit,phase,q,done,back,draft={},persist=()=>{}){
 const check=phase==='check',state={tries:0,hints:0,finished:false,firstResponseCorrect:null,...draft,missed:[...(draft.missed||[])]},hear=()=>say([[q.spoken,q.lang||K]],{forceRecorded:true}),copy=v=>Array.isArray(v)?[...v]:v;
 /* A lesson left open before an update may hold no value, or one of another shape. */
 const fresh=MAKE_START[q.kind](q);if(state.finished)state.value=MAKE_SOLVED[q.kind](q);else if(typeof state.value!==typeof fresh||Array.isArray(fresh)&&(!Array.isArray(state.value)||q.kind==='slots'&&(state.value.length!==fresh.length||state.value.some(t=>t!=null&&!q.tiles[t]))))state.value=fresh;state.value=copy(state.value);
 let bad=-1;
 const miss=picked=>{state.tries++;if(state.firstResponseCorrect===null)state.firstResponseCorrect=false;if(picked!=null&&state.missed.length<4)state.missed.push(String(picked));if(state.tries>=2)state.hints++;};
 const win=()=>{state.tries++;if(state.firstResponseCorrect===null)state.firstResponseCorrect=true;state.finished=true;render(state.tries===1&&!state.hints?'딩동댕! 한 번에 해냈어요.':'해냈어요! 끝까지 잘했어요.');say([['우와, 정말 잘했어!',K],...(q.spoken?[[q.spoken,q.lang||K]]:[])],{forceRecorded:true});};
 function render(msg=''){
  persist({...state,value:copy(state.value),missed:[...state.missed]});const view=MAKE_VIEW[q.kind](q,state,bad);bad=-1;
  const help=state.hints&&!state.finished&&q.help?'<div class="course-help">'+q.help+'</div>':'',actions='<div class="course-task-actions">'+(state.finished?'<button id="courseActivityNext" class="focus-main">'+(check?'다 했어요!':'다음으로')+' '+ic(I.next)+'</button>':(view.ready!=null?'<button id="makeDone" class="focus-main" '+(view.ready?'':'disabled')+'>'+view.done+'</button>':'')+'<button id="courseActivityHelp" class="focus-small">함께 살펴보기</button>')+(q.spoken?'<button id="courseActivityHear" class="focus-small">'+ic(I.spk)+' 다시 듣기</button>':'')+'</div>';
  courseTaskShell(unit,'<div class="make-scene kind-'+q.kind+'">'+view.scene+'</div>',(state.finished?courseCheer(unit.track):view.controls)+help+actions,msg,back);
  if(q.spoken)$('#courseActivityHear').onclick=hear;
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:q.type,made:q.whole??q.answer??q.target??q.steps?.at(-1),firstResponseCorrect:state.firstResponseCorrect,missed:state.missed.slice(0,4)},state.tries,{hints:state.hints,guided:!check||state.hints>0});
  else{$('#courseActivityHelp').onclick=()=>{state.hints++;render('같이 볼까요? 보고 똑같이 해 봐요.');const heard=q.helpSpoken||q.spoken;if(heard)say([[heard,q.lang||K]],{forceRecorded:true});};
   MAKE_BIND[q.kind](q,state,{render,win,miss,wrong:i=>{bad=i;}});}
  if(q.above)courseReadAlong(unit.sentence);
 }
 render();if(q.spoken)hear();
}
const MAKE_AGAIN='한 번 더 살펴볼까요?';
const makeApples=(n,remove)=>'<div class="make-basket" aria-label="담은 사과 '+n+'개">'+Array.from({length:n},(_,i)=>remove?'<button data-make-take="'+i+'" aria-label="사과 하나 빼기">'+pic('apple')+'</button>':'<span>'+pic('apple')+'</span>').join('')+'</div>';
const MAKE_VIEW={
 slots(q,s){
  const draw=q.draw||esc,label=q.label||(x=>x),box=i=>{const t=s.value[i];return '<button data-drag-slot="'+i+'" class="drag-slot'+(t==null?'':' filled')+'" '+(q.spots?'style="left:'+q.spots[i][0]+'%;top:'+q.spots[i][1]+'%;width:'+q.spots[i][2]+'%;height:'+q.spots[i][3]+'%" ':'')+(s.finished?'disabled':'')+' aria-label="'+(t==null?'빈 자리 '+(i+1):esc(label(q.tiles[t]))+' 빼기')+'">'+(t==null?(q.blank?q.blank(q.slots[i]):/pages|bars|numbered/.test(q.layout)?'<b>'+(i+1)+'</b>':''):draw(q.tiles[t]))+'</button>';};
  const all=q.slots.map((_,i)=>box(i)),board=s.finished&&q.type==='hear-and-build-syllable'?'<div class="drag-whole">'+q.whole+'</div>':'<div class="drag-board make-board make-'+q.layout+'">'+(q.faces?q.faces.map((f,i)=>'<div class="drag-cell">'+f+(q.around?'<div class="day-word"><b>'+q.around[i][0]+'</b>'+all[i]+'<b>'+q.around[i][1]+'</b></div>':all[i])+'</div>').join(''):q.layout.includes('with-final')?'<div class="make-top">'+all[0]+all[1]+'</div>'+all[2]:all.join(''))+'</div>';
  return {scene:(q.face?q.face:q.spoken&&!s.finished?'<div class="course-listener">'+worldSprite(ACTIVE_COURSE?courseTrack(ACTIVE_COURSE.unit.track).host:'puru')+ic(I.spk)+'</div>':'')+(q.above||'')+(q.lead?'<div class="order-row '+(q.leadClass||'')+'">'+q.lead+'</div>':'')+board,
   controls:'<div class="drag-tray'+(q.layout.includes('pages')?' make-page-tray':q.layout==='bars'?' make-bar-tray':'')+'">'+q.tiles.map((t,i)=>'<button data-drag-tile="'+i+'" class="drag-tile'+(q.draw?' picture':q.layout.startsWith('match')&&q.type!=='capital-to-small-letters'?' long':'')+'" '+(s.value.includes(i)?'disabled':'')+' aria-label="'+esc(label(t))+'">'+draw(t)+'</button>').join('')+'</div>'};
 },
 catch(q,s,bad){return {scene:'<div class="find-goal"><span class="find-target">'+(!(q.open||s.hints||s.finished)?'?':q.draw?q.draw(q.target):esc(q.target))+'</span><span class="find-stars" role="img" aria-label="'+q.total+'개 중 '+s.value.length+'개 찾음">'+Array.from({length:q.total},(_,i)=>'<i class="'+(i<s.value.length?'on':'')+'">'+COURSE_STAR+'</i>').join('')+'</span></div><div class="find-scene make-find">'+q.items.map((x,i)=>'<button data-make-find="'+i+'" class="'+(s.value.includes(i)?'found':'')+(i===bad?' missed':'')+'" style="left:'+x.x+'%;top:'+x.y+'%;--turn:'+x.turn+'deg" '+(s.finished||s.value.includes(i)?'disabled':'')+' aria-label="'+esc(q.label?q.label(x.text):x.text)+'">'+(q.draw?q.draw(x.text):esc(x.text))+'</button>').join('')+'</div>',controls:''};},
 serve(q,s){return {scene:q.scene+(q.measure?q.measure(s.value):makeApples(s.value,!s.finished)),controls:'<div class="make-serve">'+(q.measure?'<button data-make-take="0" class="make-add" aria-label="'+(q.names?.[1]||'블록 하나 빼기')+'" '+(s.value?'':'disabled')+'>'+(q.piece||pic('apple'))+'<b>−</b></button>':'')+'<button id="makeAdd" class="make-add" aria-label="'+(q.names?.[0]||(q.measure?'블록 하나 놓기':'사과 하나 담기'))+'" '+(s.value>=(q.max||10)?'disabled':'')+'>'+(q.piece||pic('apple'))+'<b>+</b></button></div>',ready:s.value>0,done:(q.done||'다 담았어요 ')+ic(I.next)};},
 mix(q,s){return {scene:q.scene+'<div class="make-basket" aria-label="담은 그림 '+s.value.length+'개">'+s.value.map((w,i)=>s.finished?'<span>'+pic(w)+'</span>':'<button data-make-take="'+i+'" aria-label="'+esc(W(w).ko)+' 빼기">'+pic(w)+'</button>').join('')+'</div>',controls:'<div class="make-serve">'+q.kinds.map(w=>'<button data-make-put="'+w+'" class="make-add" aria-label="'+esc(W(w).ko)+' 담기" '+(s.value.length>=6?'disabled':'')+'>'+pic(w)+'<b>+</b></button>').join('')+'</div>',ready:s.value.length>0,done:'다 담았어요 '+ic(I.next)};},
 pad(q,s){return {scene:q.scene+'<div class="make-number" aria-label="쓴 답 '+(s.value||'없음')+'">'+(s.value||'<i>?</i>')+'</div>',controls:'<div class="make-pad">'+[1,2,3,4,5,6,7,8,9,0].map(n=>'<button data-make-digit="'+n+'" '+(s.value.length>=2?'disabled':'')+'>'+n+'</button>').join('')+'<button id="makeErase" class="make-erase" '+(s.value?'':'disabled')+'>지우기</button></div>',ready:!!s.value,done:'다 썼어요 '+ic(I.next)};},
 clock(q,s){return {scene:'<div class="make-clock" id="makeClock">'+courseClock(s.value)+'</div>',controls:'<div class="make-turn"><button id="makeBack" aria-label="짧은바늘을 뒤로 한 칸">'+ic(I.back)+'</button><b>'+s.value+'시</b><button id="makeForward" aria-label="짧은바늘을 앞으로 한 칸">'+ic(I.next)+'</button></div>',ready:true,done:'다 맞췄어요 '+ic(I.next)};},
 trace(q,s,bad){
  const at=s.value,went=q.steps.slice(0,at),here=[...went].reverse().find(x=>x!=='outside')??String(q.start),lit=s.hints&&!s.finished?q.steps[at]:null;let k=0;
  const strip=q.loops?q.loops.map(([dir,t])=>{const from=k;k+=t;return '<div class="loop-block '+(at>=k?'past':at>=from?'now':'')+'">'+focusGlyph(dir)+'<b>'+t+'번</b></div>';}).join(''):q.commands.map((dir,i)=>'<div class="'+(i<at?'past':i===at?'now':'')+'">'+focusGlyph(dir)+'</div>').join('');
  return {scene:'<div class="course-command-strip make-strip">'+strip+'</div>',keep:true,controls:'',board:'<div class="make-trace" style="--n:'+q.n+'">'+Array.from({length:q.n*q.n},(_,i)=>{const c=String(i);return '<button data-make-cell="'+i+'" class="'+(went.includes(c)||i===q.start?'trail':'')+(c===lit?' lit':'')+(i===bad?' missed':'')+'" '+(s.finished?'disabled':'')+' aria-label="'+(i+1)+'번 칸'+(q.blocks.includes(i)?', 물웅덩이':'')+'">'+(c===here?worldSprite('iti'):q.blocks.includes(i)?'<span class="course-prediction-water">물</span>':'')+'</button>';}).join('')+'</div><button data-make-cell="outside" class="make-outside'+(lit==='outside'?' lit':'')+(bad==='outside'?' missed':'')+'" '+(s.finished?'disabled':'')+'>더 못 가요</button>'};
 }
};
{const draw=MAKE_VIEW.trace;MAKE_VIEW.trace=(q,s,bad)=>{const v=draw(q,s,bad);return {scene:v.scene+v.board,controls:''};};}
const makeTap=()=>tone(520,.1,'triangle',.05);
const MAKE_BIND={
 slots(q,s,go){
  app.querySelectorAll('[data-make-say]').forEach(b=>b.onclick=()=>say([[b.dataset.makeSay,q.lang||K]],{forceRecorded:true}));
  const speak=t=>{if(q.say){const [text,lang]=q.say(q.tiles[t]);say([[text,lang]],{forceRecorded:true});}};
  const place=(tile,slot)=>{
   if(s.finished||slot<0||slot>=q.slots.length||s.value.includes(tile))return;s.value[slot]=tile;if(s.value.includes(null)){go.render();speak(tile);return;}
   const got=s.value.map(t=>q.tiles[t]),left=[...q.slots],ok=got.map((v,i)=>{if(!q.anyOrder)return v===q.slots[i];const k=left.indexOf(v);if(k<0)return false;left.splice(k,1);return true;});
   if(!ok.includes(false))return go.win();
   go.miss(q.made?q.made(got):q.faces&&q.own>=0&&!ok[q.own]?q.pickId(got[q.own]):null);s.value=s.value.map((t,i)=>ok[i]?t:null);go.render(MAKE_AGAIN);
  };
  app.querySelectorAll('[data-drag-slot]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dragSlot;if(s.value[i]==null||Date.now()-courseDropped<300)return;s.value[i]=null;go.render();});
  app.querySelectorAll('[data-drag-tile]').forEach(b=>courseDragBind(b,slot=>place(+b.dataset.dragTile,slot),()=>s.value.indexOf(null)));
 },
 catch(q,s,go){app.querySelectorAll('[data-make-find]').forEach(b=>b.onclick=()=>{const i=+b.dataset.makeFind;if(s.finished||s.value.includes(i))return;if(q.items[i].text!==q.target){go.miss(q.items[i].text);go.wrong(i);go.render(MAKE_AGAIN);return;}s.value.push(i);if(s.value.length===q.total)return go.win();go.render();courseBuddy('happy');});},
 serve(q,s,go){$('#makeAdd').onclick=()=>{if(s.value>=(q.max||10))return;s.value++;makeTap();go.render();};app.querySelectorAll('[data-make-take]').forEach(b=>b.onclick=()=>{if(!s.value)return;s.value--;makeTap();go.render();});$('#makeDone').onclick=()=>{if(!s.value)return;if(s.value===q.answer)return go.win();go.miss(s.value);go.render(MAKE_AGAIN);};},
 mix(q,s,go){app.querySelectorAll('[data-make-put]').forEach(b=>b.onclick=()=>{if(s.value.length>=6)return;s.value.push(b.dataset.makePut);makeTap();go.render();if(q.sayWord)say([[W(b.dataset.makePut).ko,K]],{forceRecorded:true});});app.querySelectorAll('[data-make-take]').forEach(b=>b.onclick=()=>{s.value.splice(+b.dataset.makeTake,1);makeTap();go.render();});$('#makeDone').onclick=()=>{if(!s.value.length)return;if([...s.value].sort().join()===[...MAKE_SOLVED.mix(q)].sort().join())return go.win();go.miss(null);go.render(MAKE_AGAIN);};},
 pad(q,s,go){app.querySelectorAll('[data-make-digit]').forEach(b=>b.onclick=()=>{if(s.value.length>=2)return;s.value=s.value==='0'?b.dataset.makeDigit:s.value+b.dataset.makeDigit;makeTap();go.render();});$('#makeErase').onclick=()=>{s.value=s.value.slice(0,-1);go.render();};$('#makeDone').onclick=()=>{if(!s.value)return;if(+s.value===q.answer)return go.win();go.miss(s.value);s.value='';go.render(MAKE_AGAIN);};},
 clock(q,s,go){
  const set=h=>{s.value=(h+11)%12+1;makeTap();go.render();};$('#makeBack').onclick=()=>set(s.value-1);$('#makeForward').onclick=()=>set(s.value+1);$('#makeDone').onclick=()=>{if(s.value===q.answer)return go.win();go.miss(null);go.render(MAKE_AGAIN);};
  const face=$('#makeClock');let turning=false,hour=s.value;const read=e=>{const r=face.getBoundingClientRect();hour=(Math.round(Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*6/Math.PI)+12)%12||12;face.querySelector('.clock-short')?.setAttribute('transform','rotate('+hour*30+' 50 50)');};
  face.onpointerdown=e=>{if(e.isPrimary===false)return;turning=true;try{face.setPointerCapture(e.pointerId);}catch(x){}read(e);};face.onpointermove=e=>{if(turning)read(e);};face.onpointerup=()=>{if(!turning)return;turning=false;set(hour);};face.onpointercancel=()=>{turning=false;go.render();};
 },
 trace(q,s,go){app.querySelectorAll('[data-make-cell]').forEach(b=>b.onclick=()=>{const touched=b.dataset.makeCell;if(s.finished)return;const cell=q.steps[s.value]==='outside'&&touched===q.wall?'outside':touched;if(cell!==q.steps[s.value]){go.miss(null);go.wrong(cell==='outside'?cell:+cell);go.render(MAKE_AGAIN);return;}s.value++;makeTap();if(s.value===q.steps.length)return go.win();go.render();});}
};
/* Outside a check the hand may point at the next piece. */
function courseMakeNudge(unit,phase,d){const q=makeQuestion(unit,phase);if(q?.kind==='catch')return '[data-make-find="'+MAKE_SOLVED.catch(q).find(i=>!(d.value||[]).includes(i))+'"]';if(q?.kind==='serve'){const n=d.value||0;return n<q.answer?'#makeAdd':n>q.answer?'[data-make-take]':'#makeDone';}
 if(q?.kind==='mix'){const left=[...MAKE_SOLVED.mix(q)],over=(d.value||[]).findIndex(w=>{const i=left.indexOf(w);if(i<0)return true;left.splice(i,1);return false;});return over>=0?'[data-make-take="'+over+'"]':left.length?'[data-make-put="'+left[0]+'"]':'#makeDone';}
 return q&&q.kind==='slots'?'[data-drag-tile="'+courseDragNext(q,d.value||[])+'"]':null;}
