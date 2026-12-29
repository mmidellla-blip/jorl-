'use strict';
function storyCompose(initial,vowel){const initials=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],vowels=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],i=initials.indexOf(initial),v=vowels.indexOf(vowel);return i>=0&&v>=0?String.fromCharCode(0xac00+i*588+v*28):'';}
function storySyllable(item,done,back,draft={},persist=()=>{},options={}){
 const c=LEARNING_CHAPTERS[item.chapter],[initial,vowel,target]=options.jamo||storyUnit(item.chapter).jamo,state={initial:null,vowel:null,tries:0,finished:false,...draft},initials=[...new Set([initial,'ㄴ','ㅅ','ㅂ'])],vowels=[...new Set([vowel,'ㅏ','ㅓ','ㅐ'])];
 function render(msg=''){
  storySaveState(state,persist);const made=storyCompose(state.initial,state.vowel);
  const scene='<h2>'+esc(options.heading||c.word+'에서 만난 '+target)+'</h2><div class="mission-jamo-equation"><span>'+initial+'</span><i>+</i><span>'+vowel+'</span><i>=</i><strong>'+target+'</strong></div><div class="mission-composed" aria-live="polite">'+(made||'·')+'</div>';
  const controls='<p>자음과 모음을 골라 '+target+' 모양을 만들어봐요.</p><div class="mission-jamo-tray">'+initials.map(letter=>'<button data-jamo-initial="'+letter+'" class="'+(state.initial===letter?'chosen':'')+'" '+(state.finished?'disabled':'')+'>'+letter+'</button>').join('')+'</div><div class="mission-jamo-tray">'+vowels.map(letter=>'<button data-jamo-vowel="'+letter+'" class="'+(state.vowel===letter?'chosen':'')+'" '+(state.finished?'disabled':'')+'>'+letter+'</button>').join('')+'</div><button id="missionCheck" class="focus-main">'+(state.finished?'만든 글자로 이어가기':'글자를 만나게 해요')+'</button>';
  storyMissionShell(item,scene,controls,msg||options.hint||'글자가 합쳐지면 새 모양이 돼요.',back);
  for(const part of ['initial','vowel'])app.querySelectorAll('[data-jamo-'+part+']').forEach(b=>b.onclick=()=>{if(state.finished)return;state[part]=b.dataset[part==='initial'?'jamoInitial':'jamoVowel'];render();});
  $('#missionCheck').onclick=()=>{if(state.finished)return done({type:'syllable',initial,vowel,syllable:target},state.tries,{guided:true});if(!state.initial||!state.vowel){render('자음 한 개와 모음 한 개를 먼저 골라봐요.');return;}state.tries++;state.finished=made===target;render(state.finished?initial+'과 '+vowel+'가 만나 '+target+'가 됐어요!':made+'를 만들었어요. 본보기 '+target+'와 어느 모양이 다른지 비교해봐요.');if(state.finished)say([[target,K]],{forceRecorded:true});};
 }render();
}
function storyLetter(item,done,back,draft={},persist=()=>{},options={}){
 /* A subject lesson may bring its own picture word and look-alike letters; the answer is not always first.
    Letter names that end in a consonant sound (엘·엠·엔·알) take 과/은/이에요. */
 const c=LEARNING_CHAPTERS[item.chapter],target=options.letter||c.word[0],upper=target.toUpperCase(),word=options.plain?'':options.word||c.word,closed='lmnr'.includes(target),turn=options.choices?target.charCodeAt(0)%3:0,list=options.choices||[...new Set([target,'a','o','c'])].slice(0,3),choices=[...list.slice(turn),...list.slice(0,turn)],state={tries:0,finished:false,...draft};
 function render(msg=''){
  storySaveState(state,persist);const scene=(word?'<div class="learning-object">'+pic(options.word||c.object)+'</div><h2>'+esc(word)+'</h2>':'<h2>큰 글자와 작은 글자</h2>')+'<div class="mission-jamo-equation"><strong>'+upper+'</strong><i>↔</i><strong>'+(state.finished?target:'?')+'</strong></div>';
  storyMissionShell(item,scene,'<p>'+upper+(closed?'과':'와')+' 같은 글자의 작은 모양을 골라요.</p><div class="mission-letter-choices">'+choices.map(letter=>'<button data-case-letter="'+letter+'" '+(state.finished?'disabled':'')+'>'+letter+'</button>').join('')+'</div>'+(state.finished?'<button id="missionNext" class="focus-main">낱말 속 글자로 이어가기</button>':'<button id="missionLetterHear" class="focus-small">글자 이름 듣기</button>'),msg,back);
  app.querySelectorAll('[data-case-letter]').forEach(b=>b.onclick=()=>{if(state.finished)return;state.tries++;state.finished=b.dataset.caseLetter===target;render(state.finished?upper+(closed?'과 '+target+'은':'와 '+target+'는')+' 같은 글자의 다른 모양이에요.':upper+'의 작은 모양은 '+target+(closed?'이에요. ':'예요. ')+'모양을 비교해봐요.');});
  if(state.finished)$('#missionNext').onclick=()=>done({type:'letter-case',upper,lower:target},state.tries,{guided:true});else $('#missionLetterHear').onclick=()=>say([[upper,E]],{forceRecorded:true});
 }render();say([[upper,E]],{forceRecorded:true});
}
/* Printed word -> picture. Neither model picture nor target audio is shown
   automatically. Every reveal and every answer is persisted before redraw. */
function storyRecall(item,done,back,draft={},persist=()=>{}){
 const c=LEARNING_CHAPTERS[item.chapter],state={tries:0,hints:0,finished:false,firstResponseCorrect:null,...draft},options=[...learningChoices(item)].reverse();
 function render(msg=''){
  storySaveState(state,persist);
  const scene='<small>배운 이름 다시 만나기</small><h2>이 이름은 어떤 그림일까요?</h2><div class="mission-recall-word">'+esc(c.word)+'</div>'+(state.hints?'<div class="learning-object">'+pic(c.object)+'</div>':'<p>이번에는 이름을 보고 내가 골라봐요.</p>');
  const controls='<div class="mission-recall-options">'+options.map(ch=>'<button data-recall-choice="'+ch.id+'" class="'+(state.hints&&ch.id===c.id?'learning-hinted':'')+(state.finished&&ch.id===c.id?' mission-choice-correct':'')+'" '+(state.finished?'disabled':'')+' aria-label="'+esc(W(ch.object)?.ko||ch.object)+'">'+pic(ch.object)+'</button>').join('')+'</div>'+(state.finished?'<button id="missionNext" class="focus-main">확인한 이야기 남기기</button>':'<button id="recallHelp" class="focus-small">함께 읽고 그림 보기</button>');
  storyMissionShell(item,scene,controls,msg,back);
  app.querySelectorAll('[data-recall-choice]').forEach(b=>b.onclick=()=>{if(state.finished)return;state.tries++;const correct=b.dataset.recallChoice===c.id;if(state.firstResponseCorrect===null)state.firstResponseCorrect=correct;if(correct){state.finished=true;render(state.tries===1&&!state.hints?'그림 도움 없이 이름을 보고 골랐어요.':'다시 살펴보고 이름과 그림을 연결했어요.');say([['우와, 정말 잘했어!',K]],{forceRecorded:true});}else{if(state.tries>=2)state.hints++;render(state.hints?'그림과 이름을 함께 보고 연결해봐요.':'다른 그림을 골랐어요. 이름을 다시 살펴보거나 함께 읽어볼까요?');}});
  if(state.finished)$('#missionNext').onclick=()=>done({type:'printed-word-to-picture',word:c.word,object:c.object,firstResponseCorrect:state.firstResponseCorrect,supportUsed:state.hints>0},state.tries,{hints:state.hints,guided:state.hints>0,evidence:state.tries===1&&!state.hints?'independent-choice':'supported-check'});
  else $('#recallHelp').onclick=()=>{state.hints++;render('이름을 듣고 그림과 함께 살펴봐요.');say([[c.word,c.lang==='en'?E:K]],{forceRecorded:true});};
 }render();
}
function storySentence(item,done,back,draft={},persist=()=>{}){
 const c=LEARNING_CHAPTERS[item.chapter],article=c.word==='sun'?'the':'a',sentence='I see '+article+' '+c.word+'.',state={tries:0,heard:false,finished:false,...draft},options=learningChoices(item);
 function render(msg=''){
  storySaveState(state,persist);
  const scene='<h2>문장을 듣고 그림을 찾아요</h2><div class="mission-sentence">I see '+article+' <button id="sentenceWord">'+esc(c.word)+'</button>.</div><button id="sentenceListen" class="discovery-hear">'+ic(I.spk)+' 문장 듣기</button><p>I see … 는 무엇이 보이는지 말할 때 써요.</p>';
  const controls='<div class="mission-recall-options">'+options.map(ch=>'<button data-sentence-choice="'+ch.id+'" class="'+(state.finished&&ch.id===c.id?'mission-choice-correct':'')+'" '+(!state.heard||state.finished?'disabled':'')+' aria-label="'+esc(W(ch.object)?.ko||ch.object)+'">'+pic(ch.object)+'</button>').join('')+'</div>'+(state.finished?'<button id="missionNext" class="focus-main">문장으로 이야기 이어가기</button>':'');
  storyMissionShell(item,scene,controls,msg||'먼저 문장 듣기를 눌러요.',back);
  $('#sentenceListen').onclick=()=>{state.heard=true;render('문장에서 들은 이름의 그림을 골라요.');say([[sentence,E]],{forceRecorded:true});};$('#sentenceWord').onclick=()=>say([[c.word,E]],{forceRecorded:true});
  app.querySelectorAll('[data-sentence-choice]').forEach(b=>b.onclick=()=>{if(!state.heard||state.finished)return;state.tries++;state.finished=b.dataset.sentenceChoice===c.id;render(state.finished?sentence+' 문장과 그림이 만났어요.':'다시 듣고, 어떤 이름이 들리는지 살펴봐요.');});
  if(state.finished)$('#missionNext').onclick=()=>done({type:'sentence-listening',sentence,word:c.word},state.tries,{guided:true,evidence:'listening-practice'});
 }render();
}
function storyMissionSummary(answer){
 if(!answer)return '';
 return ({share:()=>answer.counts.join(' · ')+'개씩 나눈 접시',post:()=>answer.delivered.join(' · ')+' 이름표 배달',shelter:()=>answer.heights.join(' · ')+'칸 기둥으로 만든 집',shadow:()=>answer.seen.length+'곳에서 해를 옮겨본 그림자',shop:()=>'바나나 '+answer.banana+'개 · 사과 '+answer.apple+'개 주문',route:()=>answer.commands.length+'개 화살표로 피한 물웅덩이',sail:()=>answer.results.length+'번 조건을 시험한 배',pattern:()=>answer.answers.length+'개의 다음 무늬 찾기'})[answer.type]?.()||'';
}
function storyEvidenceDetail(record){
 return '<details class="story-evidence"><summary>활동별 연습·확인 기록 보기</summary><ul>'+(record.results||[]).map(result=>{
  const item={chapter:result.chapter??record.chapter,kind:result.kind},a=result.answer||{};let description=result.skipped?'다음에 하기로 했어요.':({match:'그림·소리와 이름을 함께 연습했어요.',build:result.guided?'본보기를 보며 낱말을 조립했어요.':'본보기 없이 낱말 조립을 시도했어요.',write:'도움선을 따라 손으로 쓴 흔적을 남겼어요.',syllable:(a.initial||'')+'과 '+(a.vowel||'')+'를 합쳐 '+(a.syllable||'')+'를 만들었어요.',letter:(a.upper||'')+'와 '+(a.lower||'')+'의 모양을 연결했어요.',sentence:'짧은 문장을 듣고 그림을 골랐어요.',mission:storyMissionSummary(a),recall:result.evidence==='independent-choice'?'그림 힌트 없이 첫 선택으로 이름과 그림을 연결했어요.':'도움을 받거나 다시 시도하며 이름과 그림을 확인했어요.'})[result.kind]||'놀이를 경험했어요.';
  return '<li><strong>'+esc(learningLabel(item))+(result.review?' · 다시 만나기':'')+'</strong><span>'+esc(description)+'</span>'+(!result.skipped?'<small>확인 응답 '+result.tries+'회'+(result.hints?' · 도움 '+result.hints+'회':'')+'</small>':'')+'</li>';
 }).join('')+'</ul><p>한 번의 선택과 연습 기록이며, 읽기 능력 전체를 판정하는 검사는 아니에요.</p></details>';
}
