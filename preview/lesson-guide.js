'use strict';
/* Spoken guidance for pre-readers. Every line a subject lesson can say lives here,
   so coverage and recordings can be checked in one place (tests/lesson-guide.test.cjs). */
const COURSE_GUIDE={
 write:'초록 점에서 시작해서 화살표를 따라 그려요.',
 retry:'괜찮아요. 다시 해 볼까요?',
 help:'손가락이 가리키는 곳을 눌러 봐요.',
 next:'잘했어요. 초록 버튼을 눌러요.',
 finish:'수업을 마쳤어요. 참 잘했어요!',
 home:{ko:'한글 놀이예요. 초록 버튼을 눌러요.',en:'영어 놀이예요. 초록 버튼을 눌러요.',num:'수학 놀이예요. 초록 버튼을 눌러요.',seq:'코딩 놀이예요. 초록 버튼을 눌러요.'},
 'symbol:learn':'같은 모양을 찾아 눌러요.',
 'symbol:check':'잘 듣고, 맞는 글자를 모두 찾아요.',
 'symbol:check:warmup':'잘 듣고, 맞는 모양을 찾아요.',
 'join:learn':'자음과 모음을 하나씩 골라 글자를 만들어요.',
 'join:check':'잘 듣고, 글자를 만들어요.',
 'syllable:learn':'풍선에서 같은 글자를 찾아 톡 눌러요.',
 'syllable:practice':'자음과 모음을 하나씩 골라 글자를 만들어요.',
 'syllable:check':'잘 듣고, 글자를 만들어요.',
 'pairs:learn':'카드를 뒤집어 같은 짝을 찾아요.',
 'pairs:check':'이름을 혼자 읽고, 그림에 놓아요.',
 'pairs:check:num':'숫자만큼 사과를 담아요.',
 'dots:learn':'순서대로 눌러 점을 이어요.',
 'dots:check':'빈칸에 순서대로 놓아요.',
 'espell:learn':'글자를 끌어다 이름을 만들어요.',
 'espell:check':'잘 듣고, 이름을 만들어요.',
 'rhyme:learn':'끝소리가 같은 그림을 짝지어요.',
 'rhyme:check':'잘 듣고, 끝소리가 같은 그림을 골라요.',
 'teen:learn':'알맞은 수를 끌어다 빈칸에 놓아요.',
 'teen:check':'잘 듣고, 숫자를 눌러 답을 써요.',
 'bond:learn':'알맞은 수를 끌어다 빈칸에 놓아요.',
 'bond:check':'잘 듣고, 남은 사과를 담아요.',
 'clock:learn':'시계를 보고, 몇 시인지 골라요.',
 'clock:check':'잘 듣고, 짧은바늘을 돌려요.',
 'loop:learn':'몇 번 반복할지 골라 별까지 가요.',
 'loop:check':'화살표를 따라 한 칸씩 눌러요.',
 'sky:word':'풍선을 톡톡 눌러 글자를 맞춰요.',
 'sky:num':'답이 적힌 풍선을 톡 눌러요.',
 'sea:word':'물고기를 톡톡 눌러 글자를 맞춰요.',
 'sea:num':'답을 가진 물고기를 톡 눌러요.',
 garden:'스티커를 눌러 정원을 꾸며요.',
 'case:find':'작은 글자 짝을 모두 찾아 눌러요.',
 'vocab:learn':'이름을 끌어다 맞는 그림에 놓아요.',
 'vocab:check':'이름을 혼자 읽고, 그림에 놓아요.',
 'sum:learn':'알맞은 수를 끌어다 빈칸에 놓아요.',
 'sum:check':'잘 듣고, 숫자를 눌러 답을 써요.',
 'onset:learn':'첫소리가 같은 그림끼리 모아요.',
 'onset:check':'잘 듣고, 첫소리가 같은 그림을 골라요.',
 'placement:done':'여기서부터 시작해요!',
 'symbol:find':'숨어 있는 글자를 모두 찾아 눌러요.',
 'batchim:learn':'받침을 끌어다 글자 아래에 놓아요.',
 'batchim:check':'잘 듣고, 글자를 만들어요.',
 'spell:learn':'글자를 끌어다 이름을 만들어요.',
 'spell:check':'잘 듣고, 이름을 만들어요.',
 'ksentence:learn':'문장을 잘 듣고, 맞는 그림을 눌러요.',
 'ksentence:practice':'말 조각을 끌어다 문장을 만들어요.',
 'ksentence:check':'문장을 혼자 읽고, 맞는 그림을 놓아요.',
 'shape:learn':'같은 모양을 모두 찾아 눌러요.',
 'shape:check':'모양 조각을 제자리에 놓아요.',
 'length:learn':'짧은 것부터 차례대로 놓아요.',
 'length:check':'블록을 놓아 길이를 맞춰요.',
 'esentence:learn':'그림을 보고, 영어 문장을 만들어요.',
 'esentence:check':'문장을 잘 듣고, 똑같이 만들어요.',
 'amount:learn':'적은 것부터 차례대로 놓아요.',
 'amount:same':'보기와 똑같은 수만큼 담아요.',
 'amount:more':'보기보다 하나 더 많이 담아요.',
 'amount:less':'보기보다 하나 적게 담아요.',
 'deal:learn':'친구들에게 사과를 똑같이 나눠 줘요.',
 'deal:check':'잘 듣고, 숫자를 눌러 답을 써요.',
 'basket:learn':'주문서를 보고, 똑같이 담아요.',
 'basket:check':'주문을 잘 듣고, 똑같이 담아요.',
 'kname:learn':'이름을 보고, 똑같이 만들어요.',
 'kname:check':'잘 듣고, 이름을 만들어요.',
 'first:learn':'첫 글자가 같은 그림을 모아요.',
 'first:check':'잘 듣고, 알맞은 그림을 모아요.',
 'riddle:learn':'수수께끼를 듣고, 답을 찾아요.',
 'riddle:check':'수수께끼를 듣고, 답을 글자로 만들어요.',
 'color:learn':'같은 색 풍선을 모두 찾아 눌러요.',
 'color:check':'잘 듣고, 맞는 색 풍선을 모두 찾아요.',
 'ten:learn':'빈칸을 채워서 열을 만들어요.',
 'ten:check':'잘 듣고, 숫자를 눌러 답을 써요.',
 'neighbor:learn':'작은 수부터 차례대로 놓아요.',
 'neighbor:check':'잘 듣고, 숫자를 눌러 답을 써요.',
 'tally:learn':'그림을 세어 보고, 적은 것부터 놓아요.',
 'tally:check':'잘 듣고, 숫자를 눌러 답을 써요.',
 'rule:learn':'약속을 보고, 알맞은 것을 놓아요.',
 'rule:check':'약속을 지키며, 빈칸을 모두 채워요.',
 'final:learn':'받침이 같은 그림을 모아요.',
 'final:check':'잘 듣고, 알맞은 그림을 모아요.',
 'chain:learn':'끝 글자로 시작하는 그림을 이어요.',
 'chain:check':'끝말잇기를 혼자서 이어 봐요.',
 'kind:learn':'같은 무리끼리 그림을 모아요.',
 'kind:check':'잘 듣고, 알맞은 그림을 모아요.',
 'gap:learn':'그림을 눌러 듣고, 빠진 글자를 넣어요.',
 'gap:check':'이름을 떠올리며, 빠진 글자를 넣어요.',
 'line:learn':'숫자를 보고, 친구들을 줄 세워요.',
 'line:check':'잘 듣고, 친구들을 줄 세워요.',
 'week:learn':'다음에 올 요일을 차례대로 놓아요.',
 'week:check':'잘 듣고, 요일을 차례대로 놓아요.',
 'coin:learn':'값에 맞게 동전을 내요.',
 'coin:check':'동전을 골라 값을 딱 맞게 내요.',
 'weight:learn':'시소를 보고, 가벼운 것부터 놓아요.',
 'weight:check':'시소를 잘 보고, 가벼운 것부터 놓아요.',
 'meet:learn':'화살표를 따라가며 만나는 친구를 놓아요.',
 'meet:check':'누구를 만날지 생각하고, 차례대로 놓아요.',
 'back:learn':'온 길을 거꾸로 돌아 집으로 가요.',
 'back:check':'집으로 돌아가는 화살표를 놓아요.',
 'phrase:learn':'말 조각을 순서대로 놓아요.',
 'phrase:check':'잘 듣고, 들은 만큼 담아요.',
 'story:learn':'이야기를 듣고, 초록 버튼으로 넘겨요.',
 'story:practice':'이야기 순서대로 그림을 놓아요.',
 'story:check':'이야기를 떠올리며 그림을 골라요.',
 'word:learn:ko':'그림을 보고, 이름을 찾아 눌러요.',
 'word:learn:en':'잘 듣고, 맞는 그림을 눌러요.',
 'word:practice':'글자를 차례대로 눌러 이름을 만들어요.',
 'word:check':'이름을 보고, 맞는 그림을 눌러요.',
 'case:learn':'작은 글자 짝을 찾아 눌러요.',
 'case:check':'큰 글자 아래에 작은 글자 짝을 놓아요.',
 'sentence:learn':'스피커를 눌러 문장을 듣고, 그림을 골라요.',
 'sentence:practice':'말 조각을 차례대로 눌러 문장을 만들어요.',
 'sentence:check':'문장을 잘 듣고, 맞는 그림을 눌러요.',
 'count:learn':'사과를 하나씩 눌러 담아요.',
 'count:check':'숫자만큼 사과를 담아요.',
 'compare:more':'사과가 더 많은 쪽을 눌러요.',
 'compare:equal':'보기와 사과 수가 같은 것을 골라요.',
 pattern:'다음에 올 모양을 골라요.',
 'pattern:check':'규칙에 맞게 빈칸을 채워요.',
 'share:learn':'세 접시에 사과를 똑같이 나눠요.',
 'share:check':'똑같이 나눈 접시를 골라요.',
 'order:learn':'주문서를 보고 과일을 담아요.',
 'order:check':'주문서와 같은 바구니를 골라요.',
 'route:learn':'화살표를 눌러 별까지 가는 길을 만들어요.',
 'route:puddle':'막힌 칸을 피해서 별까지 가요.',
 'route:debug':'길이 잘못됐어요. 화살표를 고쳐 별까지 가요.',
 'route:check':'화살표를 따라 한 칸씩 눌러요.'
};
const COURSE_IDLE_MS=[12000,20000];
let courseIdleTimer=0,courseIdleCount=0;

function courseGuideLine(unit,phase){
 if(phase==='write')return COURSE_GUIDE.write;
 const skinned=typeof pathSkinLine==='function'&&pathSkinLine(unit,phase);if(skinned)return skinned;
 const base=unit.type+':'+phase;
 if(unit.play==='find'&&phase==='learn'||unit.type==='batchim'&&phase==='practice')return COURSE_GUIDE[unit.type==='case'?'case:find':'symbol:find'];
 if(unit.type==='amount'&&phase==='check')return COURSE_GUIDE['amount:'+unit.rel];
 if(unit.type==='compare')return COURSE_GUIDE['compare:'+unit.relation];
 if(unit.type==='pattern'&&phase==='learn')return COURSE_GUIDE.pattern;
 if(unit.group==='warmup'&&phase==='check')return COURSE_GUIDE['symbol:check:warmup'];
 if(unit.type==='route'&&phase==='learn'&&unit.blocks)return COURSE_GUIDE[unit.initial?'route:debug':'route:puddle'];
 return COURSE_GUIDE[base+':'+unit.track]||COURSE_GUIDE[base];
}
/* All [host, text] pairs to record: also the input of tools/voice-lab/lab/lesson_guide.py. */
function courseGuideScript(){
 const seen=new Map(),add=(track,text)=>seen.set(track.host+'|'+text,{host:track.host,text});
 for(const track of Object.values(COURSE_TRACKS)){for(const key of ['retry','help','next','finish','placement:done'])add(track,COURSE_GUIDE[key]);add(track,COURSE_GUIDE.home[track.id]);add(track,COURSE_GUIDE.garden);if(typeof playScript==='function')for(const text of [...playScript(),...shelfScript(track.id)])add(track,text);}
 for(const unit of COURSE_UNITS){const track=COURSE_TRACKS[unit.track];for(const phase of coursePhases(unit))add(track,courseGuideLine(unit,phase));if(unit.track==='ko'&&unit.spoken&&!audioFile(unit.spoken,K))add(track,unit.spoken);for(const text of courseReadings(unit))add(track,text);}
 return [...seen.values()];
}
function courseGuideSay(line,follow=[]){say([[line,K],...follow]);}
function courseGuideFor(c){return courseGuideLine(c.unit,c.item.phase);}
/* Sentences and stories read aloud in the lesson friend's voice. */
function courseReadings(unit){return unit.type==='ksentence'?[unit.sentence]:unit.type==='story'?[...(unit.track==='ko'?unit.pages.map(p=>p[0]):[]),unit.question]:['sum','bond','deal','ten','neighbor','tally'].includes(unit.type)||unit.type==='rule'&&unit.prompt?[unit.prompt]:unit.type==='week'?[unit.spokenDay,unit.prompt]:['basket','first','riddle','final','kind','line','coin'].includes(unit.type)?[unit.card,unit.prompt]:unit.type==='teen'?[unit.prompt,unit.spoken]:unit.type==='clock'?[unit.spoken]:[];}
function courseGuideListening(c){return c.item.phase==='check'?['symbol','join','sentence','batchim','story','sum','onset','syllable','clock','teen','bond','rhyme','spell','espell','phrase','esentence','deal','basket','kname','first','riddle','color','ten','neighbor','tally','rule','final','chain','kind','gap','line','week','coin'].includes(c.unit.type):['word','vocab','ksentence','sum','syllable','teen','bond','espell','rhyme','esentence','basket','kname','first','riddle','color','rule','final','chain','kind','gap','line','week','coin'].includes(c.unit.type)&&c.item.phase==='learn';}

/* Called once per activity, after it has drawn itself: instruction first, then whatever the activity said. */
function courseGuideOpen(){
 const c=ACTIVE_COURSE;if(!c)return;
 c.follow=lastSpeech.slice();courseIdleCount=0;
 courseGuideSay(courseGuideFor(c),c.follow);courseIdleStart();
}
function courseGuideFinished(c){return !!c.session.draft?.finished||['learningNext','missionNext','focusNext','focusCodeNext','courseActivityNext'].some(id=>app.querySelector('#'+id));}
/* Activities report state through persist(); a higher try count is the only signal shared by all of them. */
function courseGuideProgress(data){
 const c=ACTIVE_COURSE;if(!c||c.item.phase==='write')return;
 const tries=data?.tries||0,walking=c.unit.type==='route'&&c.item.phase==='learn';
 if(walking&&tries>c.tries){c.tries=tries;c.walking=true;return;}
 if(walking){if(!c.walking)return;c.walking=false;}
 else{if(tries<=c.tries)return;c.tries=tries;}
 const position=c.session.position;
 setTimeout(()=>{
  if(ACTIVE_COURSE!==c||c.session.position!==position)return;
  if(courseGuideFinished(c)){courseBuddy('happy');if(!lastSpeech.length)say([['우와, 정말 잘했어!',K]],{forceRecorded:true});return;}
  c.misses=(c.misses||0)+1;courseBuddy('puzzled');
  if(c.misses>=2&&c.item.phase!=='check'&&courseNudgeShow()){courseGuideSay(COURSE_GUIDE.help);return;}
  if(c.misses>=2)courseNudgeShow();
  courseGuideSay(COURSE_GUIDE.retry,courseGuideListening(c)?c.follow:[]);
 },0);
}

/* Where the hand should point. In a check it shows how to get help, never the answer itself. */
function courseNudgeTarget(unit,phase){
 const d=ACTIVE_COURSE?.session.draft||{},pick=(attr,value)=>'[data-'+attr+'="'+value+'"]',c=LEARNING_CHAPTERS[unit.chapter];
 if(phase==='write')return '#writingMarker circle';
 if(phase==='check')return unit.type==='word'?'#recallHelp':'#courseActivityHelp';
 if(unit.type==='story')return phase==='practice'?courseMakeNudge(unit,phase,d):'#courseStoryTurn';
 if(['shape','length'].includes(unit.type)||MAKE_MORE[unit.type])return courseMakeNudge(unit,phase,d);
 if(unit.type==='ksentence'&&phase==='learn')return pick('course-answer','0');
 const skill=courseSkillNudge(unit,phase,d);if(skill)return skill;
 if(unit.play==='find'||unit.type==='batchim'&&phase==='practice'){const q=courseFindQuestion(unit);return pick('find-item',q.items.findIndex((x,i)=>x.text===q.target&&!(d.found||[]).includes(i)));}
 if(['batchim','spell','ksentence','join','vocab','sum','onset','syllable','espell','rhyme','teen','bond','phrase'].includes(unit.type))return pick('drag-tile',courseDragNext(courseDragQuestion(unit,phase),d.placed||[]));
 if(phase==='practice'){
  const sentence=unit.type==='sentence',want=sentence?courseSentence(unit).slice(0,-1).split(' '):[...c.word],tiles=[...want].reverse(),chosen=d.chosen||[],bad=chosen.findIndex((id,i)=>tiles[id]!==want[i]);
  if(bad>=0)return pick(sentence?'sentence-slot':'learning-slot',bad);
  if(chosen.length===want.length)return sentence?'#courseSentenceCheck':'#learningCheck';
  return pick(sentence?'sentence-tile':'learning-tile',tiles.findIndex((t,i)=>t===want[chosen.length]&&!chosen.includes(i)));
 }
 if(unit.type==='symbol')return pick('course-answer',unit.letter);
 if(unit.type==='compare')return pick('course-answer',courseCompareQuestion(unit,false).target);
 if(unit.type==='pattern')return pick('course-answer',coursePatternQuestion(unit,false).answer);
 if(unit.type==='case')return pick('case-letter',unit.letter);
 if(unit.type==='word')return pick('learning-choice',c.id);
 if(unit.type==='sentence')return d.heard?pick('sentence-choice',c.id):'#sentenceListen';
 if(unit.type==='count'){const n=d.count||0;return n<unit.target?'#focusAdd':n>unit.target?'#focusTake':'#focusCheck';}
 if(unit.type==='share'){const each=S.age===3?1:2,counts=d.counts||[0,0,0],over=counts.findIndex(n=>n>each),under=counts.findIndex(n=>n<each);return over>=0?pick('share-take',over):under>=0?pick('share-add',under):'#missionCheck';}
 if(unit.type==='order'){for(const [word,n] of Object.entries(storyOrder())){if((d[word]||0)<n)return pick('shop-add',word);if(d[word]>n)return pick('shop-take',word);}return '#missionCheck';}
 if(unit.type==='route'){const now=d.commands||unit.initial||[],want=unit.commands;if(now.some((x,i)=>x!==want[i]))return '#focusUndo';return now.length<want.length?pick('focus-dir',want[now.length]):'#focusCodeRun';}
 return null;
}
function courseNudgeHide(){app.querySelectorAll('.course-hand').forEach(el=>el.remove?.());app.querySelectorAll('.course-nudged').forEach(el=>el.classList.remove('course-nudged'));}
function courseNudgeShow(){
 const c=ACTIVE_COURSE;if(!c)return false;courseNudgeHide();
 const done=c.item.phase==='write'?!$('#writingDone')?.disabled:courseGuideFinished(c);
 const selector=done?(c.item.phase==='write'?'#writingDone':'.course-task-page .focus-main,.learning-task-page .focus-main,.focus-page .focus-main'):courseNudgeTarget(c.unit,c.item.phase);
 const el=selector&&app.querySelector(selector);if(!el||el.disabled)return false;
 el.scrollIntoView?.({block:'nearest'});el.classList.add('course-nudged');
 const r=el.getBoundingClientRect();
 app.insertAdjacentHTML('beforeend','<div class="course-hand" aria-hidden="true" style="left:'+Math.round(r.left+r.width/2)+'px;top:'+Math.round(r.top+r.height*.62)+'px"><svg viewBox="0 0 64 76"><path d="M23 6c5 0 8 3 8 8v19c2-3 9-3 10 2 3-3 9-2 10 3 4-2 9 0 9 6v9c0 13-8 21-21 21-10 0-16-4-21-12L6 45c-3-5 3-11 8-7l1 1V14c0-5 3-8 8-8Z"/><path d="M31 33v9M41 36v7M51 39v6"/></svg></div>');
 return true;
}
function courseSpeaking(){return !!utter||!!(sayAu&&!sayAu.paused&&!sayAu.ended);}
function courseIdleStart(){
 clearTimeout(courseIdleTimer);const c=ACTIVE_COURSE,wait=COURSE_IDLE_MS[courseIdleCount];if(!c||!wait)return;
 const position=c.session.position;
 courseIdleTimer=setTimeout(()=>{
  if(ACTIVE_COURSE!==c||c.session.position!==position||c.walking&&!courseGuideFinished(c))return;
  if(document.hidden||courseSpeaking())return courseIdleStart();
  courseIdleCount++;courseBuddy('wave');const shown=courseNudgeShow(),phase=c.item.phase,done=phase==='write'?!$('#writingDone')?.disabled:courseGuideFinished(c);
  if(done)courseGuideSay(COURSE_GUIDE.next);
  else if(phase==='write'||phase==='check'||!shown)courseGuideSay(courseGuideFor(c),courseGuideListening(c)?c.follow:[]);
  else courseGuideSay(COURSE_GUIDE.help);
  courseIdleStart();
 },wait);
}
document.addEventListener('pointerdown',()=>{if(!ACTIVE_COURSE)return;courseIdleCount=0;courseNudgeHide();courseIdleStart();},true);
