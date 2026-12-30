'use strict';
/* Shared play for subject lessons: drag to fit, hidden letters, read-along stories and the friend that reacts. */
function courseBuddy(mood){
 if(mood==='happy')[784,1047].forEach((f,i)=>tone(f,.22,'triangle',.05,i*.09));
 const el=$('#courseBuddy');if(!el)return;
 el.classList.remove('buddy-happy','buddy-puzzled','buddy-wave');void el.offsetWidth;el.classList.add('buddy-'+mood);
}
function courseAddFinal(base,final){const i=[...' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'].indexOf(final);return i>0?String.fromCharCode(base.charCodeAt(0)+i):base;}
function coursePictures(words){return '<div class="course-pictures">'+words.map(w=>'<img src="assets/story/'+w+'.webp" alt="'+esc(W(w).ko)+'" draggable="false">').join('')+'</div>';}

/* ---- Drag to fit. Tapping a piece works too: it goes to the first empty place. ---- */
function courseDragQuestion(unit,phase){
 const skill=courseSkillDrag(unit);if(skill)return skill;
 if(unit.type==='batchim'){const others=['ㄴ','ㅁ','ㄱ','ㅇ','ㄹ'].filter(x=>x!==unit.final),turn=unit.base.charCodeAt(0)%3,tiles=[unit.final,others[turn],others[turn+1]];return {type:'final-consonant',layout:'final',slots:[unit.final],tiles:[...tiles.slice(turn),...tiles.slice(0,turn)],title:'받침을 넣어 '+unit.letter+' 만들기',picture:unit.word,spoken:unit.letter,made:p=>courseAddFinal(unit.base,p[0]),base:unit.base,whole:unit.letter};}
 if(unit.type==='join'||unit.type==='syllable'){const [initial,vowel,whole]=unit.jamo,near=(want,list)=>list.filter(x=>x!==want).slice(0,2);return {type:'syllable',layout:'ㅗㅜㅡ'.includes(vowel)?'under':'beside',slots:[initial,vowel],tiles:[near(vowel,['ㅓ','ㅐ','ㅏ'])[0],initial,...near(initial,['ㅅ','ㅂ','ㄴ']),vowel],title:unit.heading||LEARNING_CHAPTERS[unit.chapter].word+'에서 만난 '+whole,hint:unit.guide,spoken:unit.type==='syllable'?unit.spoken:whole,made:p=>storyCompose(p[0],p[1]),whole};}
 if(unit.type==='spell'){const name=W(unit.word).ko,slots=[...name],extra=unit.near.flatMap(w=>[...W(w).ko]).find(x=>!slots.includes(x));return {type:'word-build',layout:'row',slots,tiles:[...slots.slice(1),extra,slots[0]],title:'이 그림의 이름을 만들어요',picture:unit.word,spoken:name,whole:name};}
 if(unit.type==='vocab'){const ko=unit.track==='ko',name=w=>ko?W(w).ko:w,words=[unit.near[0],unit.word,unit.near[1]];return {type:'name-to-picture',layout:'match',lang:ko?K:E,slots:words.map(name),faces:words.map(w=>pic(w)),tiles:[words[2],words[0],words[1]].map(name),title:'이름표를 달아 줘요',spoken:name(unit.word),whole:name(unit.word),speakTiles:true};}
 if(unit.type==='onset'){const [a,b]=unit.pair,[a1,a2]=SOUND_WORDS[a],[b1,b2]=SOUND_WORDS[b],words=[b1,a1,b2,a2];return {type:'first-sound-sort',layout:'sort',lang:E,slots:[a,a,b,b],tiles:words.map(w=>w[0]),pictures:words,groups:[a,b],title:'첫소리가 같은 그림끼리',spoken:a1,whole:a+', '+b,speakTiles:true};}
 if(unit.type==='sum'){const n=unit.answer,near=n<=1?[2,3]:n>=10?[9,8]:[n-1,n+1],tiles=[near[0],n,near[1]].map(String),turn=unit.a%3;return {type:unit.minus?'subtraction':'addition',layout:'sum',slots:[String(n)],tiles:[...tiles.slice(turn),...tiles.slice(0,turn)],title:unit.a+(unit.minus?' 빼기 ':' 더하기 ')+unit.b,equation:courseSumPicture(unit),spoken:unit.prompt,praise:DISCOVERY_COUNTS[n],whole:String(n),retry:'그림 속 사과를 하나씩 세어봐요.'};}
 const words=unit.sentence.split(' ');return {type:'sentence-order',layout:'words',slots:words,tiles:[...words.slice(2),...words.slice(0,2)],title:'들은 순서대로 놓아요',pair:unit.pairs[0],spoken:unit.sentence,whole:unit.sentence};
}
function courseSumPicture(unit){return unit.minus?'<div class="course-objects sum-minus">'+Array.from({length:unit.a},(_,i)=>'<i class="'+(i>=unit.a-unit.b?'gone':'')+'">'+pic('apple')+'</i>').join('')+'</div>':courseObjects(unit.a)+'<b class="sum-sign">+</b>'+courseObjects(unit.b);}
/* The piece the helping hand points at: the one for the first empty place. */
function courseDragNext(q,placed){const slot=q.slots.findIndex((_,i)=>placed[i]==null);return q.tiles.findIndex((t,i)=>t===q.slots[slot]&&!placed.includes(i));}
let courseDropped=0;
function courseDrag(unit,phase,done,back,draft={},persist=()=>{}){
 const q=courseDragQuestion(unit,phase),empty=()=>q.slots.map(()=>null),state={tries:0,finished:false,...draft};
 if(!Array.isArray(state.placed)||state.placed.length!==q.slots.length)state.placed=empty();
 if(state.finished)state.placed=q.slots.reduce((p,s)=>[...p,q.tiles.findIndex((t,i)=>t===s&&!p.includes(i))],[]);
 const lang=q.lang||K,hear=()=>say([[q.spoken,lang]],{forceRecorded:true}),tileName=t=>q.pictures?q.pictures[t]:q.tiles[t],speak=t=>{if(q.speakTiles)say([[tileName(t),lang]],{forceRecorded:true});};
 function place(tile,slot){
  if(state.finished||slot<0||slot>=q.slots.length||state.placed.includes(tile))return;
  state.placed[slot]=tile;if(state.placed.some(t=>t==null)){render();speak(tile);return;}
  const values=state.placed.map(t=>q.tiles[t]),wrong=values.map((v,i)=>v!==q.slots[i]);state.tries++;
  if(!wrong.includes(true)){state.finished=true;render('딱 맞았어요!');say([['우와, 정말 잘했어!',K],q.praise?[q.praise,K]:[q.spoken,lang]],{forceRecorded:true});return;}
  state.placed=state.placed.map((t,i)=>wrong[i]?null:t);
  render(q.made?'‘'+q.made(values)+'’ 글자가 됐어요. ‘'+q.whole+'’ 글자를 만들어봐요.':q.retry||'맞는 자리의 조각은 두었어요. 나머지를 다시 놓아봐요.');
 }
 function render(msg=''){
  persist({placed:[...state.placed],tries:state.tries,finished:state.finished});
  const slot=i=>{const t=state.placed[i];return '<button data-drag-slot="'+i+'" class="drag-slot'+(t==null?'':' filled')+'" '+(state.finished?'disabled':'')+' aria-label="'+(t==null?'빈 자리 '+(i+1):esc(tileName(t))+' 빼기')+'">'+(t==null?'':face(t))+'</button>';},face=t=>q.pictures?pic(q.pictures[t]):esc(q.tiles[t]);
  const cells=q.faces?q.slots.map((_,i)=>'<div class="drag-cell">'+q.faces[i]+slot(i)+'</div>').join(''):q.groups?q.groups.map((g,k)=>'<div class="drag-basket"><strong>'+g.toUpperCase()+' '+g+'</strong><div>'+slot(k*2)+slot(k*2+1)+'</div></div>').join(''):q.slots.map((_,i)=>slot(i)).join(''),wide=['words','match','sort'].includes(q.layout);
  const board=state.finished&&q.made?'<div class="drag-whole">'+q.whole+'</div>':'<div class="drag-board drag-'+q.layout+'">'+(q.base?'<span class="drag-base">'+q.base+'</span>':'')+(q.equation?q.equation+'<b class="sum-sign">'+(q.type==='number-bond'?'→':'=')+'</b>':'')+cells+'</div>';
  const scene=(q.pair?coursePictures(q.pair):q.picture?'<div class="learning-object">'+pic(q.picture)+'</div>':'')+'<h2>'+esc(q.title)+'</h2>'+(q.layout==='words'?'':board);
  const controls=(q.layout==='words'?board:'')+(state.finished?courseCheer(unit.track):'<div class="drag-tray">'+q.tiles.map((t,i)=>'<button data-drag-tile="'+i+'" class="drag-tile'+(q.pictures?' picture':['words','match'].includes(q.layout)?' long':'')+'" '+(state.placed.includes(i)?'disabled':'')+' aria-label="'+esc(tileName(i))+'">'+face(i)+'</button>').join('')+'</div>')+'<div class="course-task-actions">'+(state.finished?'<button id="courseActivityNext" class="focus-main">다음으로 '+ic(I.next)+'</button>':'')+'<button id="courseActivityHear" class="focus-small">'+ic(I.spk)+' 다시 듣기</button></div>';
  courseTaskShell(unit,scene,controls,msg||(state.finished?'':q.hint),back);
  $('#courseActivityHear').onclick=hear;
  app.querySelectorAll('[data-drag-slot]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dragSlot;if(state.finished||state.placed[i]==null||Date.now()-courseDropped<300)return;state.placed[i]=null;render();});
  app.querySelectorAll('[data-drag-tile]').forEach(b=>courseDragBind(b,slot=>place(+b.dataset.dragTile,slot),()=>state.placed.indexOf(null)));
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:q.type,made:q.whole},state.tries,{guided:true});
 }
 render();hear();
}
/* Drops within a small margin of a place count, because small fingers let go early. */
function courseDragBind(tile,place,firstEmpty){
 let start=null,moving=false;
 const slots=()=>[...app.querySelectorAll('[data-drag-slot]')],over=e=>{let best=null,near=Infinity;for(const s of slots()){const r=s.getBoundingClientRect(),dx=Math.max(r.left-e.clientX,0,e.clientX-r.right),dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom),d=Math.hypot(dx,dy);if(d<near){near=d;best=s;}}return near<=36?best:null;};
 const reset=()=>{start=null;moving=false;tile.style.transform='';tile.classList.remove('dragging');slots().forEach(s=>s.classList.remove('drag-over'));};
 tile.onclick=()=>{if(tile.disabled||Date.now()-courseDropped<300)return;place(firstEmpty());};
 tile.onpointerdown=e=>{if(tile.disabled||e.isPrimary===false)return;start=[e.clientX,e.clientY];try{tile.setPointerCapture(e.pointerId);}catch(x){}};
 tile.onpointermove=e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(!moving&&Math.hypot(dx,dy)<8)return;moving=true;tile.classList.add('dragging');tile.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';const hit=over(e);slots().forEach(s=>s.classList.toggle('drag-over',s===hit));};
 tile.onpointerup=e=>{if(!start)return;const hit=moving&&over(e),dragged=moving;reset();if(dragged)courseDropped=Date.now();if(hit)place(+hit.dataset.dragSlot);};
 tile.onpointercancel=reset;
}

/* ---- Checks for sums and first sounds: numerals or a spoken word, no model on screen. ---- */
function courseSumCheck(unit,done,back,draft,persist){
 const n=unit.answer,[a,b]=unit.minus?[unit.a,unit.b]:[unit.b,unit.a],values=[n+1,n,n<=1?n+2:n-1],turn=unit.b%3;
 courseChoiceTask(unit,true,{type:unit.minus?'subtraction-numeral':'addition-numeral',scene:'<h2>몇 개일까요?</h2><div class="sum-numerals">'+a+' '+(unit.minus?'−':'+')+' '+b+'</div>',options:[...values.slice(turn),...values.slice(0,turn)].map(v=>({id:String(v),html:'<strong class="course-symbol-text">'+v+'</strong>'})),target:String(n),help:'<div class="sum-help">'+courseSumPicture(unit)+'</div>',spoken:unit.prompt,lang:K,autoplay:true,data:{a,b,minus:!!unit.minus}},done,back,draft,persist);
}
function courseSoundCheck(unit,done,back,draft,persist){
 const [a,b]=unit.pair,model=SOUND_WORDS[b][0],same=SOUND_WORDS[b].at(-1),options=[SOUND_WORDS[a][0],same,SOUND_WORDS[a][1]],turn=a.charCodeAt(0)%3;
 courseChoiceTask(unit,true,{type:'first-sound-choice',scene:'<h2>이 낱말과 첫소리가 같은 것은?</h2><div class="learning-object">'+pic(model)+'</div>',options:[...options.slice(turn),...options.slice(0,turn)].map(w=>({id:w,html:pic(w),label:W(w).ko})),target:same,help:'<p>'+esc(model)+' · '+esc(same)+'</p>',spoken:model,lang:E,autoplay:true,data:{sound:b}},done,back,draft,persist);
}

/* ---- Hidden letters: three of the same among look-alikes, scattered over a picture. ---- */
const COURSE_FIND_SPOTS=[[13,25],[37,20],[62,27],[86,21],[15,74],[39,79],[63,73],[87,78]],COURSE_FIND_SCENES=['world/stage-meadow','stage-ko','stage-seq','world/stage-autumn','stage-finish','world/stage-sea'];
function courseFindQuestion(unit){
 const target=unit.letter,[a,b]=unit.choices.filter(x=>x!==target),code=target.charCodeAt(0),others=[a,b,a,b,a],hide=[code%4,4+(code>>1)%4,(code%4+2)%4];
 return {target,scene:COURSE_FIND_SCENES[code%COURSE_FIND_SCENES.length],items:COURSE_FIND_SPOTS.map(([x,y],i)=>({text:hide.includes(i)?target:others.pop(),x,y,turn:((code+i*37)%33)-16}))};
}
function courseFind(unit,done,back,draft={},persist=()=>{}){
 const q=courseFindQuestion(unit),state={found:[],tries:0,finished:false,...draft},lang=unit.track==='en'?E:K,hear=()=>say([[unit.spoken,lang]],{forceRecorded:true}),total=q.items.filter(x=>x.text===q.target).length;
 if(state.finished)state.found=q.items.flatMap((x,i)=>x.text===q.target?[i]:[]);
 function render(missed=-1){
  persist({found:[...state.found],tries:state.tries,finished:state.finished});
  courseWideShell(unit,'<div class="find-goal"><span class="find-target">'+esc(unit.type==='case'?unit.letter.toUpperCase():q.target)+'</span><h2>'+(state.finished?'모두 찾았어요!':(unit.type==='case'?'작은 글자 짝 ':'똑같은 글자 ')+total+'개를 찾아요')+'</h2><span class="find-stars" role="img" aria-label="'+total+'개 중 '+state.found.length+'개 찾음">'+Array.from({length:total},(_,i)=>'<i class="'+(i<state.found.length?'on':'')+'">'+COURSE_STAR+'</i>').join('')+'</span></div><div class="find-scene" style="background-image:url(assets/'+q.scene+'.webp)">'+q.items.map((x,i)=>'<button data-find-item="'+i+'" class="'+(state.found.includes(i)?'found':'')+(i===missed?' missed':'')+'" style="left:'+x.x+'%;top:'+x.y+'%;--turn:'+x.turn+'deg" '+(state.finished||state.found.includes(i)?'disabled':'')+' aria-label="'+esc(x.text)+'">'+esc(x.text)+'</button>').join('')+'</div>',state.finished,hear,back);
  app.querySelectorAll('[data-find-item]').forEach(b=>b.onclick=()=>{const i=+b.dataset.findItem;if(state.finished||state.found.includes(i))return;
   if(q.items[i].text!==q.target){state.tries++;render(i);return;}
   state.found.push(i);if(state.found.length<total){render();courseBuddy('happy');hear();return;}
   state.tries++;state.finished=true;render();say([['우와, 정말 잘했어!',K],[unit.spoken,lang]],{forceRecorded:true});});
  if(state.finished)$('#courseActivityNext').onclick=()=>done({type:'hidden-letters',letter:q.target,found:total},state.tries,{guided:true});
 }
 render();hear();
}
function courseWideShell(unit,content,finished,hear,back,before=''){
 focusShell(focusById(unit.track),2,'<div class="course-wide">'+content+'<div class="course-task-actions">'+before+'<button id="courseActivityHear" class="focus-small">'+ic(I.spk)+' 다시 듣기</button>'+(finished?'<button id="courseActivityNext" class="focus-main">다음으로 '+ic(I.next)+'</button>':'')+'</div></div>',back,'learning-task-page course-task-page');
 $('#courseActivityHear').onclick=hear;
}

/* ---- Sentences and stories: words light up while the recording plays. ----
   Timing is shared out by syllable count over the recording, not measured per word. */
function courseReadText(text){return '<p class="read-text">'+text.split(' ').map(w=>'<span data-read-word="'+w.replace(/[^가-힣]/g,'').length+'">'+esc(w)+'</span>').join(' ')+'</p>';}
function courseReadAlong(text){
 const words=[...app.querySelectorAll('[data-read-word]')],file=characterAudio(text,K);if(!words.length||!file)return;
 const sizes=words.map(w=>+w.dataset.readWord||1),total=sizes.reduce((a,b)=>a+b,0);
 const timer=setInterval(()=>{
  const playing=sayAu&&!sayAu.paused&&sayAu.duration>0&&sayAu.src.endsWith(file);let now=-1;
  if(playing){let at=sayAu.currentTime/sayAu.duration*total;now=sizes.findIndex(n=>(at-=n)<0);}
  words.forEach((w,i)=>w.classList.toggle('reading',i===now));
 },80);cleanup.push(()=>clearInterval(timer));
}
function courseReadSentence(unit,check,done,back,draft,persist){
 const turn=(unit.sentence.charCodeAt(0)+(check?1:0))%3,options=unit.pairs.map((pair,i)=>({id:String(i),html:coursePictures(pair),label:pair.map(w=>W(w).ko).join(', ')}));
 courseChoiceTask(unit,check,{type:check?'printed-sentence-to-picture':'spoken-sentence-to-picture',grid:'course-pair-grid',scene:'<h2>'+(check?'혼자 읽어봐요':'듣고 읽어봐요')+'</h2>'+courseReadText(unit.sentence),options:[...options.slice(turn),...options.slice(0,turn)],target:'0',help:coursePictures(unit.pairs[0]),...(check?{helpSpoken:unit.sentence}:{spoken:unit.sentence,autoplay:true}),lang:K,data:{sentence:unit.sentence},onDraw:()=>courseReadAlong(unit.sentence)},done,back,draft,persist);
}
const COURSE_SKY=['cloud','rain','moon','star','sun','rainbow'];
function courseStory(unit,done,back,draft={},persist=()=>{}){
 const last=unit.pages.length-1,state={page:Math.min(last,Math.max(0,draft.page||0))};
 function render(){
  persist({page:state.page});const [text,actors,mood]=unit.pages[state.page],hear=()=>say([[text,K]],{forceRecorded:true});
  courseWideShell(unit,'<div class="story-scene'+(mood?' story-'+mood:'')+'" style="background-image:url(assets/'+unit.stageArt+'.webp)">'+actors.map((w,i)=>'<button data-story-actor="'+i+'" class="'+(COURSE_SKY.includes(w)?'sky':'')+'" aria-label="'+esc(W(w).ko)+'"><img src="assets/story/'+w+'.webp" alt="" draggable="false"></button>').join('')+'<span class="story-page">'+(state.page+1)+' / '+(last+1)+'</span></div>'+courseReadText(text),state.page===last,hear,back,state.page?'<button id="courseStoryBack" class="focus-small">'+ic(I.back)+' 앞 쪽</button>':'');
  if(state.page<last)$('.course-task-actions').insertAdjacentHTML('beforeend','<button id="courseStoryTurn" class="focus-main">다음 쪽 '+ic(I.next)+'</button>');
  const go=n=>{state.page=n;render();};
  if(state.page)$('#courseStoryBack').onclick=()=>go(state.page-1);
  if(state.page<last)$('#courseStoryTurn').onclick=()=>go(state.page+1);else $('#courseActivityNext').onclick=()=>done({type:'story-read',pages:last+1},1,{guided:true});
  app.querySelectorAll('[data-story-actor]').forEach(b=>b.onclick=()=>{b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');});
  courseReadAlong(text);hear();
 }
 render();
}
function courseStoryCheck(unit,done,back,draft,persist){
 const turn=1+unit.question.length%2,options=unit.answers.map(w=>({id:w,html:coursePictures([w]),label:W(w).ko}));
 courseChoiceTask(unit,true,{type:'story-question',scene:'<div class="course-listener">'+worldSprite('puru')+ic(I.spk)+'</div>'+courseReadText(unit.question),options:[...options.slice(turn),...options.slice(0,turn)],target:unit.answers[0],help:coursePictures([unit.answers[0]]),spoken:unit.question,lang:K,autoplay:true,data:{question:unit.question},onDraw:()=>courseReadAlong(unit.question)},done,back,draft,persist);
}
