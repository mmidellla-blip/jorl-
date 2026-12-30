'use strict';
/* Play for skill-lessons.js: balloons, memory cards, dot-to-dot, repeat blocks, clocks and their checks. */
function courseSeed(text){return [...text].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7);}
function courseTurn(list,seed){const k=seed%list.length;return [...list.slice(k),...list.slice(0,k)];}

/* ---- Balloons: four of the wanted letter among look-alikes. They drift round and round, so nothing is ever missed. ---- */
function coursePopQuestion(unit){const others=unit.choices.filter(x=>x!==unit.letter),seed=courseSeed(unit.id);return courseTurn([unit.letter,others[0],unit.letter,others[1],others[0],unit.letter,others[1],unit.letter],seed).map((text,i)=>({text,lane:i%4,late:i>3}));}
function coursePop(unit,done,back,draft={},persist=()=>{}){
 const items=coursePopQuestion(unit),want=items.flatMap((x,i)=>x.text===unit.letter?[i]:[]),state={found:[],tries:0,finished:false,...draft},hear=()=>say([[unit.spoken,K]],{forceRecorded:true}),born=Date.now();
 if(state.finished)state.found=want;
 function render(missed=-1){
  persist({...state,found:[...state.found]});const gone=((Date.now()-born)/1000).toFixed(2);
  courseWideShell(unit,'<div class="find-goal"><span class="find-target">'+esc(unit.letter)+'</span><h2>'+(state.finished?'모두 터뜨렸어요!':'‘'+esc(unit.letter)+'’ 풍선 4개를 터뜨려요')+'</h2><span class="find-stars" role="img" aria-label="4개 중 '+state.found.length+'개 터뜨림">'+want.map((_,i)=>'<i class="'+(i<state.found.length?'on':'')+'">'+COURSE_STAR+'</i>').join('')+'</span></div><div class="find-scene pop-scene">'+items.map((x,i)=>'<button data-pop-item="'+i+'" class="pop-balloon pop-'+(i%5)+(state.found.includes(i)?' popped':'')+(i===missed?' missed':'')+'" style="--lane:'+x.lane+';animation-delay:-'+(+gone+x.lane*3.1+(x.late?9:0)).toFixed(2)+'s" '+(state.finished||state.found.includes(i)?'disabled':'')+' aria-label="'+esc(x.text)+' 풍선"><span>'+esc(x.text)+'</span></button>').join('')+'</div>',state.finished,hear,back);
  app.querySelectorAll('[data-pop-item]').forEach(b=>b.onclick=()=>{const i=+b.dataset.popItem;if(state.finished||state.found.includes(i))return;
   if(!want.includes(i)){state.tries++;render(i);return;}
   state.found.push(i);pop();if(state.found.length<want.length){render();courseBuddy('happy');return;}
   state.tries++;state.finished=true;render();say([['우와, 정말 잘했어!',K],[unit.spoken,K]],{forceRecorded:true});});
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:'balloons',letter:unit.letter,found:want.length},state.tries,{guided:true});
 }
 render();hear();
}

/* ---- Memory cards: three pairs. Turning a wrong pair is part of the game, so it is never counted as a mistake. ---- */
function coursePairCards(unit){const seed=courseSeed(unit.id),names=unit.numbers||unit.words,cards=names.flatMap(x=>[{key:String(x),side:'a'},{key:String(x),side:'b'}]);return [0,3,4,1,2,5].map((_,i,o)=>cards[o[(i+seed)%6]]);}
function coursePairs(unit,done,back,draft={},persist=()=>{}){
 const cards=coursePairCards(unit),state={open:[],matched:[],tries:0,finished:false,...draft},ko=unit.track==='ko',lang=unit.track==='en'?E:K,name=k=>unit.numbers?DISCOVERY_COUNTS[+k]:ko?W(k).ko:k;
 state.matched=[...state.matched];state.open=state.open.length===2?[]:[...state.open];if(state.finished)state.matched=cards.map((_,i)=>i);let closing=0;
 const face=c=>unit.numbers?(c.side==='a'?'<strong class="pair-number">'+c.key+'</strong>':courseObjects(+c.key)):c.side==='a'?pic(c.key):'<strong class="pair-word">'+esc(name(c.key))+'</strong>';
 function render(){
  persist({open:[...state.open],matched:[...state.matched],tries:state.tries,finished:state.finished});
  courseWideShell(unit,'<div class="find-goal"><h2>'+(state.finished?'짝을 모두 찾았어요!':'카드 두 장을 뒤집어요')+'</h2></div><div class="pair-table">'+cards.map((c,i)=>{const up=state.open.includes(i)||state.matched.includes(i);return '<button data-pair-card="'+i+'" class="pair-card'+(up?' up':'')+(state.matched.includes(i)?' matched':'')+'" '+(up?'disabled':'')+' aria-label="'+(up?esc(name(c.key)):(i+1)+'번 카드')+'">'+(up?face(c):COURSE_STAR)+'</button>';}).join('')+'</div>',state.finished,hear,back);
  app.querySelectorAll('[data-pair-card]').forEach(b=>b.onclick=()=>turn(+b.dataset.pairCard));
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:'pairs',pairs:3},1,{guided:true});
 }
 function hear(){const i=state.open.at(-1)??state.matched.at(-1);if(i!=null)say([[name(cards[i].key),lang]],{forceRecorded:true});else courseGuideSay(COURSE_GUIDE['pairs:learn']);}
 function turn(i){
  if(state.finished||state.matched.includes(i)||state.open.includes(i))return;if(state.open.length===2){clearTimeout(closing);state.open=[];}
  state.open.push(i);const [a,b]=state.open,same=b!=null&&cards[a].key===cards[b].key;
  if(same){state.matched.push(a,b);state.open=[];if(state.matched.length===cards.length){state.finished=true;state.tries=1;}}
  render();if(same&&!state.finished)courseBuddy('happy');say([...(state.finished?[['우와, 정말 잘했어!',K]]:[]),[name(cards[i].key),lang]],{forceRecorded:true});
  if(state.open.length===2)closing=setTimeout(()=>{if(state.open.length===2){state.open=[];render();}},1500),cleanup.push(()=>clearTimeout(closing));
 }
 render();
}

/* ---- Dot-to-dot: touch in order, a line follows, the hidden picture appears. ---- */
function courseDots(unit,done,back,draft={},persist=()=>{}){
 const n=unit.items.length,state={count:0,tries:0,finished:false,...draft};if(state.finished)state.count=n;
 /* The start point turns with the lesson so the order cannot be learned from the place alone. */
 const seed=courseSeed(unit.id),first=n%4===2?seed%2*180:seed%4*90,spots=unit.items.map((_,i)=>{const a=(first+i*360/n)*Math.PI/180;return [50+39*Math.cos(a),50+36*Math.sin(a)];}),lang=unit.track==='en'?E:K,hear=()=>say([[unit.says[Math.min(state.count,n-1)],lang]],{forceRecorded:true});
 function render(missed=-1){
  persist({...state});const line=spots.slice(0,state.count).concat(state.finished?[spots[0]]:[]);
  courseWideShell(unit,'<div class="find-goal"><h2>'+(state.finished?'숨은 그림을 찾았어요!':'‘'+esc(unit.items[state.count])+'’ 점을 눌러요')+'</h2></div><div class="find-scene dots-scene" style="background-image:url(assets/world/stage-'+(unit.track==='en'?'sea':unit.track==='num'?'autumn':'meadow')+'.webp)"><svg class="dots-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+line.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')+'" class="'+(state.finished?'closed':'')+'"/></svg>'+(state.finished?'<div class="dots-picture">'+pic(unit.picture)+'</div>':'<div class="dots-picture dots-question">?</div>')+unit.items.map((x,i)=>'<button data-dot-item="'+i+'" class="dot-button'+(i<state.count?' on':'')+(i===missed?' missed':'')+'" style="left:'+spots[i][0].toFixed(1)+'%;top:'+spots[i][1].toFixed(1)+'%" '+(i<state.count?'disabled':'')+' aria-label="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>',state.finished,hear,back);
  app.querySelectorAll('[data-dot-item]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dotItem;if(state.finished||i<state.count)return;
   if(i!==state.count){state.tries++;render(i);return;}
   state.count++;if(state.count<n){tone(392+state.count*44,.16,'triangle',.06);render();say([[unit.says[i],lang]],{forceRecorded:true});return;}
   state.finished=true;state.tries++;render();say([[unit.says[i],lang],['우와, 정말 잘했어!',K]],{forceRecorded:true});});
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:'dot-to-dot',count:n},state.tries,{guided:true});
 }
 render();
}
function courseDotsQuestion(unit){const at=1+courseSeed(unit.id)%(unit.items.length-3),shown=unit.items.slice(at-1,at+1),answer=unit.items[at+1],others=[unit.items[at+2]??unit.items[0],unit.items[at-1]];return {shown,answer,options:courseTurn([answer,...others],at)};}
function courseDotsCheck(unit,done,back,draft,persist){const q=courseDotsQuestion(unit),text=x=>'<strong class="course-symbol-text">'+esc(x)+'</strong>';courseChoiceTask(unit,true,{type:'next-in-order',scene:'<h2>다음에 올 것은?</h2><div class="order-row">'+[...q.shown,'?'].map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>',options:q.options.map(x=>({id:x,html:text(x)})),target:q.answer,help:'<p>'+unit.items.map(esc).join(' · ')+'</p>',data:q},done,back,draft,persist);}

/* ---- Repeat blocks: choose how many times. ---- */
const loopStrip=loops=>loops.map(([dir,t])=>'<div class="loop-block">'+focusGlyph(dir)+'<b>'+t+'번</b></div>').join('');
function courseLoop(unit,done,back,draft={},persist=()=>{}){
 const size=unit.n,state={times:unit.loops.map(()=>1),tries:0,finished:false,...draft},board={start:unit.start,goal:unit.goalCell,blocks:[],packages:[]};if(state.finished)state.times=unit.loops.map(l=>l[1]);else state.times=[...state.times];let walk=null;
 const later=(f,ms)=>{const t=setTimeout(f,ms);cleanup.push(()=>clearTimeout(t));};
 function render(msg='',at=state.finished?unit.goalCell:unit.start,trail=[]){
  persist({times:[...state.times],tries:state.tries,finished:state.finished});
  const scene='<h2>'+esc(unit.title)+'</h2><div class="loop-board" style="--n:'+size+'">'+Array.from({length:size*size},(_,i)=>'<div class="'+(trail.includes(i)?'trail':'')+'">'+(i===at?worldSprite('iti'):i===unit.goalCell?pic('star'):'')+'</div>').join('')+'</div>';
  const controls=(state.finished?courseCheer('seq'):'')+'<div class="loop-list">'+unit.loops.map(([dir],i)=>'<div class="loop-row"><span>'+focusGlyph(dir)+'</span><button data-loop-less="'+i+'" aria-label="한 번 줄이기" '+(walk||state.finished||state.times[i]<=1?'disabled':'')+'>−</button><b>'+state.times[i]+'번</b><button data-loop-more="'+i+'" aria-label="한 번 늘리기" '+(walk||state.finished||state.times[i]>=4?'disabled':'')+'>+</button></div>').join('')+'</div><div class="course-task-actions">'+(state.finished?'<button id="courseActivityNext" class="focus-main">다음으로 '+ic(I.next)+'</button>':'<button id="loopRun" class="focus-main" '+(walk?'disabled':'')+'>움직여 봐요 '+ic(I.play)+'</button>')+'</div>';
  courseTaskShell(unit,scene,controls,msg,back);
  for(const [attr,step] of [['less',-1],['more',1]])app.querySelectorAll('[data-loop-'+attr+']').forEach(b=>b.onclick=()=>{const i=+(step<0?b.dataset.loopLess:b.dataset.loopMore);if(walk||state.finished)return;state.times[i]=Math.max(1,Math.min(4,state.times[i]+step));tone(420+state.times[i]*70,.12,'triangle',.06);render();});
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:'repeat-blocks',times:[...state.times]},state.tries,{guided:true});else $('#loopRun').onclick=run;
 }
 function run(){
  if(walk||state.finished)return;const sim=robotSim(size,board,unit.loops.flatMap(([dir],i)=>Array(state.times[i]).fill(dir))),right=sim.failure<0&&sim.end===unit.goalCell&&state.times.every((t,i)=>t===unit.loops[i][1]);walk=sim.route;let step=0;
  const next=()=>{step++;if(step<walk.length){render('',walk[step],walk.slice(0,step));tone(520,.08,'triangle',.05);later(next,360);return;}
   const end=walk.at(-1),trail=walk.slice(0,-1);walk=null;state.tries++;if(right)state.finished=true;render(right?'':'별에 닿지 않았어요. 몇 번 반복할지 바꿔 봐요.',end,trail);if(right)say([['우와, 정말 잘했어!',K]],{forceRecorded:true});};
  render('',walk[0]);later(next,300);
 }
 render();
}

/* ---- Clock, bonds, teens and rhymes ---- */
function courseClock(hour){const a=hour%12*30,mark=Array.from({length:12},(_,i)=>{const r=(i+1)*Math.PI/6;return '<text x="'+(50+35*Math.sin(r)).toFixed(1)+'" y="'+(50-35*Math.cos(r)+4).toFixed(1)+'">'+(i+1)+'</text>';}).join('');return '<svg class="clock-face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47"/>'+mark+'<line class="clock-long" x1="50" y1="50" x2="50" y2="20"/><line class="clock-short" x1="50" y1="50" x2="50" y2="31" transform="rotate('+a+' 50 50)"/><circle class="clock-pin" cx="50" cy="50" r="4"/></svg>';}
function courseClockTask(unit,check,done,back,draft,persist){
 const h=unit.hour,wrap=x=>(x+11)%12+1,values=courseTurn([h,wrap(h+(check?6:1)),wrap(h+(check?2:10))],h);
 courseChoiceTask(unit,check,{type:check?'spoken-hour-to-clock':'clock-to-hour',scene:check?'<h2>듣고, 맞는 시계를 찾아요</h2><div class="course-listener">'+worldSprite('pogae')+ic(I.spk)+'</div>':'<h2>몇 시일까요?</h2>'+courseClock(h),options:values.map(v=>({id:String(v),html:check?courseClock(v):'<strong class="course-word-text">'+v+'시</strong>',label:v+'시'})),target:String(h),help:check?courseClock(h):'<p>짧은바늘이 '+h+'을 가리켜요.</p>',spoken:unit.spoken,lang:K,autoplay:check,data:{hour:h}},done,back,draft,persist);
}
function courseTeenPicture(unit){return '<div class="ten-frame" aria-label="사과 10개 묶음">'+Array.from({length:10},()=>pic('apple')).join('')+'</div><b class="sum-sign">+</b>'+courseObjects(unit.ones);}
function courseBondPicture(unit){return '<div class="course-objects bond-whole">'+Array.from({length:unit.whole},(_,i)=>'<i class="'+(i<unit.a?'mine':'')+'">'+pic('apple')+'</i>').join('')+'</div>';}
function courseNumberCheck(unit,done,back,draft,persist){
 const teen=unit.type==='teen',n=unit.answer,values=teen?[n,n===20?12:n+1,n===11?12+1:n-1]:[n,n+1,n<=1?n+2:n-1];
 courseChoiceTask(unit,true,{type:teen?'spoken-teen-number':'number-bond',scene:teen?'<h2>듣고, 맞는 수를 찾아요</h2><div class="course-listener">'+worldSprite('pogae')+ic(I.spk)+'</div>':'<h2>몇 개일까요?</h2><div class="sum-numerals">'+unit.whole+' = '+unit.a+' + ?</div>',options:courseTurn(values,n).map(v=>({id:String(v),html:'<strong class="course-symbol-text">'+v+'</strong>'})),target:String(n),help:'<div class="sum-help">'+(teen?courseTeenPicture(unit):courseBondPicture(unit))+'</div>',spoken:teen?unit.spoken:unit.prompt,lang:K,autoplay:true,data:{answer:n}},done,back,draft,persist);
}
function courseRhymeQuestion(unit){const [[model,same],[b],[c]]=unit.pairs;return {model,same,options:courseTurn([same,b,c],courseSeed(unit.id))};}
function courseRhymeCheck(unit,done,back,draft,persist){const q=courseRhymeQuestion(unit);courseChoiceTask(unit,true,{type:'rhyme-choice',scene:'<h2>이 낱말과 끝소리가 같은 것은?</h2><div class="learning-object">'+pic(q.model)+'</div>',options:q.options.map(w=>({id:w,html:pic(w),label:W(w).ko})),target:q.same,help:'<p>'+q.model+' · '+q.same+'</p>',spoken:q.model,lang:E,autoplay:true,data:q},done,back,draft,persist);}
/* Drag questions for the new kinds; courseDragQuestion asks here first. */
function courseSkillDrag(unit){
 const seed=courseSeed(unit.id);
 if(unit.type==='espell'){const slots=[...unit.word],extra=[...unit.near.join('')].find(x=>!slots.includes(x)),tiles=courseTurn([...slots.slice(1),extra,slots[0]],seed%2);return {type:'english-word-build',layout:'row',lang:E,slots,tiles,title:'이 그림의 낱말을 만들어요',picture:unit.word,spoken:unit.word,whole:unit.word};}
 if(unit.type==='rhyme'){const right=unit.pairs.map(p=>p[1]),tiles=[right[1],right[2],right[0]];return {type:'rhyme-match',layout:'match',lang:E,slots:right,faces:unit.pairs.map(p=>pic(p[0])),tiles,pictures:tiles,title:'끝소리가 같은 그림끼리',spoken:unit.pairs[0][0],whole:unit.pairs[0].join(', '),speakTiles:true};}
 if(unit.type==='teen'){const n=unit.answer;return {type:'ten-and-ones',layout:'sum',slots:[String(n)],tiles:courseTurn([n,n===20?12:n+1,n===11?13:n-1].map(String),n),title:'10하고 '+unit.ones,equation:courseTeenPicture(unit),spoken:unit.prompt,praise:unit.spoken,whole:String(n),retry:'열 개 묶음 다음부터 이어서 세어 봐요.'};}
 if(unit.type==='bond'){const n=unit.answer;return {type:'number-bond',layout:'sum',slots:[String(n)],tiles:courseTurn([n,n+1,n<=1?n+2:n-1].map(String),n),title:unit.whole+([2,4,5,9].includes(unit.whole)?'는 ':'은 ')+unit.a+'하고 몇?',equation:courseBondPicture(unit),spoken:unit.prompt,praise:DISCOVERY_COUNTS[n],whole:String(n),retry:'동그라미 밖의 사과를 세어 봐요.'};}
 return null;
}
/* One place that knows which play each new kind uses. Returns false for the kinds subject-curriculum.js already draws. */
function courseSkillRun(unit,phase,done,back,draft,persist){
 const args=[done,back,draft,persist],check=phase==='check';
 if(unit.type==='syllable'){if(check)courseSymbol(unit,true,...args);else if(phase==='practice')courseDrag(unit,phase,...args);else coursePop(unit,...args);}
 else if(unit.type==='pairs'){if(!check)coursePairs(unit,...args);else if(unit.numbers)courseMathCheck({...unit,type:'count'},...args);else courseVocab(unit,true,...args);}
 else if(unit.type==='dots')(check?courseDotsCheck:courseDots)(unit,...args);
 else if(unit.type==='loop')(check?coursePredict:courseLoop)(unit,...args);
 else if(unit.type==='clock')courseClockTask(unit,check,...args);
 else if(unit.type==='espell'){if(check)courseVocab(unit,true,...args);else courseDrag(unit,phase,...args);}
 else if(unit.type==='rhyme'){if(check)courseRhymeCheck(unit,...args);else courseDrag(unit,phase,...args);}
 else if(['teen','bond'].includes(unit.type)){if(check)courseNumberCheck(unit,...args);else courseDrag(unit,phase,...args);}
 else return false;
 return true;
}
function courseSkillNudge(unit,phase,d){
 const pick=(attr,value)=>'[data-'+attr+'="'+value+'"]';
 if(unit.type==='syllable'&&phase==='learn'){
  /* Point at a balloon the child can see now. */
  const left=coursePopQuestion(unit).flatMap((x,i)=>x.text===unit.letter&&!(d.found||[]).includes(i)?[i]:[]),box=app.querySelector('.pop-scene')?.getBoundingClientRect(),seen=left.find(i=>{const r=app.querySelector(pick('pop-item',i))?.getBoundingClientRect();return box&&r&&r.top>=box.top&&r.bottom<=box.bottom;});return pick('pop-item',seen??left[0]);
 }
 if(unit.type==='pairs'){const cards=coursePairCards(unit),open=d.open||[],free=i=>!(d.matched||[]).includes(i)&&!open.includes(i);return pick('pair-card',cards.findIndex((c,i)=>free(i)&&(open.length!==1||c.key===cards[open[0]].key)));}
 if(unit.type==='dots')return pick('dot-item',d.count||0);
 if(unit.type==='clock')return pick('course-answer',unit.hour);
 if(unit.type==='loop'){const times=d.times||unit.loops.map(()=>1),i=unit.loops.findIndex((l,k)=>l[1]!==times[k]);return i<0?'#loopRun':pick(times[i]<unit.loops[i][1]?'loop-more':'loop-less',i);}
 return null;
}
