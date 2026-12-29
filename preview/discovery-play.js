'use strict';
/* Small, tangible interactions. Audio names the child's action; a wrong choice
   remains an experiment, never a score or a developmental assessment. */
const DISCOVERY_COUNTS=['','하나!','둘!','셋!','넷!','다섯!','여섯!','일곱!','여덟!','아홉!','열!'];
function discoveryDock(current){return '<nav class="discovery-dock" aria-label="친구를 골라 바로 놀이하기">'+FOCUS_TOPICS.map(t=>'<button data-discovery-topic="'+t.id+'" class="'+(t.id===current?'recommended':'')+'" aria-label="'+esc(t.name)+' 시작">'+worldSprite(t.host)+'<span>'+esc(t.domain)+'</span></button>').join('')+'</nav>';}
function discoveryCount(value,max){return Math.max(0,Math.min(max,Number.isFinite(value)?Math.trunc(value):0));}
function discoveryEffect(round,prop){
 const effects=round===0?{
  umbrella:{kind:'shelter',title:'우산 아래는 보송보송',description:'우산을 펴서 둥이가 비를 피했어요.'},
  boat:{kind:'float',title:'물웅덩이가 작은 바다로',description:'배를 띄워 둥이와 물길을 살펴봐요.'},
  apple:{kind:'share',title:'기다리는 동안 함께 냠냠',description:'사과를 나누며 비가 그치기를 기다려요.'}
 }:{
  flower:{kind:'bloom',title:'마음을 담은 꽃 선물',description:'둥이가 꽃을 받아 향기를 맡아요.'},
  key:{kind:'unlock',title:'새로운 이야기의 열쇠',description:'열쇠로 무엇을 열지 함께 상상해요.'},
  star:{kind:'glow',title:'밤을 밝혀 주는 작은 별',description:'반짝이는 별을 둥이에게 선물했어요.'}
 };
 return Object.prototype.hasOwnProperty.call(effects,prop)?effects[prop]:null;
}
function discoverySpeak(text,lang=K){say([[text,lang]],{forceRecorded:true});}
function discoveryNameSentence(word){const code=word.charCodeAt(word.length-1);return '그림의 이름은 '+word+((code>=0xac00&&code<=0xd7a3&&(code-0xac00)%28)?'이에요.':'예요.');}
function discoveryRecordDetail(answer,round){
 if(!Array.isArray(answer.experiments)||!answer.experiments.length)return '';
 const rows=answer.experiments.map(e=>({choice:e.choice,effect:discoveryEffect(round,e.choice)})).filter(e=>e.effect);
 return rows.length?'<div class="discovery-record-comparison"><strong>직접 시험한 기록 '+rows.length+'번</strong><ul>'+rows.map(e=>'<li>'+esc(e.effect.description)+'</li>').join('')+'</ul></div>':'';
}
function discoveryTask(t,round,done,back,options={}){
 const q=options.question||focusRound(t,S.age,round),ordered=q.options?[...q.options.slice(round+1),...q.options.slice(0,round+1)]:null;
 let count=discoveryCount(options.count||0,q.max||7),selected=null,finished=false,tries=options.tries||0,experiments=[];
 const speakTarget=()=>t.id==='en'?discoverySpeak(q.target[0],E):t.id==='ko'?discoverySpeak(q.target[1]):say([['사과!',K],[DISCOVERY_COUNTS[q.target],K]],{forceRecorded:true});
 function changeCount(delta){if(finished)return;const next=discoveryCount(count+delta,q.max);if(next===count)return;const focusId=document.activeElement?.id;count=next;render();if(focusId){const target=$('#'+focusId),nextFocus=target&&!target.disabled?target:$('#focusAdd');nextFocus?.focus?.({preventScroll:true});}if(count)discoverySpeak(DISCOVERY_COUNTS[count]);}
 function render(message=''){
  options.onChange?.({count,selected,tries});
  let scene='',choices='',prompt='',action='';
  if(t.id==='num'){
   prompt='사과를 하나씩 담아 볼까요?';
   scene='<div class="discovery-goal"><span>이만큼 담아요</span><strong>'+q.target+'<small>개</small></strong></div><div class="discovery-basket" aria-label="사과 '+count+'개"><div class="discovery-fruit-grid">'+Array.from({length:count},(_,i)=>'<button class="discovery-fruit" data-discovery-remove="'+i+'" aria-label="사과 하나 꺼내기" '+(finished?'disabled':'')+'>'+worldProp('apple')+'<span>'+(i+1)+'</span></button>').join('')+'</div>'+(!count?'<p>사과를 여기에 모아요</p>':'')+'</div><div class="discovery-current" aria-live="polite">지금 <b>'+count+'</b>개</div>';
   choices='<button id="focusAdd" class="discovery-supply" '+(finished||count>=q.max?'disabled':'')+'>'+worldProp('apple')+'<span>톡, 하나 담기</span></button><button id="focusTake" class="focus-small" '+(!count||finished?'disabled':'')+'>하나 꺼내기</button>';
   action='<button id="focusCheck" class="focus-main">이만큼 담았어요 '+ic(I.check)+'</button>';
  }else if(t.id==='ko'){
   prompt=finished?'그림과 이름이 만났어요':'이 그림의 이름을 찾아요';
   scene='<div class="discovery-picture">'+pic(q.target[0])+'</div><div class="discovery-word '+(finished?'revealed':'')+'" aria-label="'+(finished?q.target[1]:'이름을 놓는 자리')+'">'+(finished?[...q.target[1]].map(c=>'<span>'+esc(c)+'</span>').join(''):'<span>?</span>')+'</div>';
   choices=ordered.map(a=>'<button class="focus-choice discovery-word-choice '+(selected===a[0]?'chosen':'')+'" data-focus-choice="'+a[0]+'" '+(finished?'disabled':'')+'>'+esc(a[1])+'</button>').join('');
  }else if(t.id==='en'){
   prompt=finished?'소리와 색깔이 만났어요':'소리를 듣고 장난감을 골라요';
   scene='<div class="discovery-listener">'+worldSprite(t.host)+'<span class="discovery-listen-mark" aria-hidden="true">'+ic(I.spk)+'</span></div><div class="discovery-word '+(finished?'revealed':'')+'">'+(finished?'<span>'+esc(q.target[1])+'</span>':'<span class="discovery-listen-label">어떤 색일까요?</span>')+'</div>';
   choices=ordered.map(a=>'<button class="focus-choice discovery-toy '+(selected===a[0]?'chosen':'')+'" data-focus-choice="'+a[0]+'" aria-label="'+a[2]+' '+(round?'공':'자동차')+'" '+(finished?'disabled':'')+'><img src="assets/world/toys/'+a[0]+'-'+(round?'ball':'car')+'.webp" alt=""></button>').join('');
  }else{
   prompt=round===0?'비 오는 날, 둥이와 무엇을 할까요?':'둥이에게 어떤 선물을 줄까요?';
   const effect=finished?discoveryEffect(round,selected):null;
   const rain=round===0?'<div class="discovery-rain" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>':'';
   scene='<div class="discovery-story '+(round===0?'rainy ':'')+(effect?'effect-'+effect.kind:'')+'">'+rain+'<div class="discovery-friend">'+worldSprite('dungi')+'</div>'+(selected?'<div class="discovery-story-prop">'+worldProp(selected)+'</div>':'')+'<div class="discovery-puddle" aria-hidden="true"></div></div>'+(effect?'<div class="discovery-outcome"><strong>'+effect.title+'</strong><span>'+effect.description+'</span></div>':'<div class="discovery-outcome"><span>어떤 선택이든 시험해 볼 수 있어요.</span></div>');
   choices=q.props.map(p=>'<button class="focus-choice discovery-prop '+(selected===p?'chosen':'')+'" data-focus-choice="'+p+'" aria-label="'+esc(W(p)?.ko||p)+'" '+(finished?'disabled':'')+'>'+worldProp(p)+'</button>').join('');
   action='<button id="focusCheck" class="focus-main" '+(!selected?'disabled':'')+'>내 방법으로 해 보기 '+ic(I.play)+'</button>';
  }
  const hint=message||(t.id==='make'?'하나를 골라 직접 시험해 봐요.':t.id==='en'?'귀 기울여 듣고, 톡 골라요.':t.id==='num'?'담은 사과를 누르면 다시 꺼낼 수 있어요.':'같은 이름을 톡 눌러요.');
  const navigation=finished?'<button id="focusNext" class="focus-main">'+(round===0?'한 번 더 발견하기':'다음 친구 만나기')+' '+ic(I.next)+'</button>':action;
  focusShell(t,2,'<div class="discovery-meta"><span>'+esc(t.domain)+'</span><span>직접 해 보기 '+(round+1)+' / 2</span></div><div class="focus-task discovery-task"><section class="focus-task-stage discovery-stage" style="--discovery-bg:url(assets/world/stage-'+t.stage+'.webp)"><h2>'+esc(prompt)+'</h2><div class="discovery-scene">'+scene+'</div></section><section class="focus-task-controls discovery-controls"><div class="focus-task-prompt" role="status">'+esc(hint)+'</div>'+((t.id==='en'||t.id==='ko'||t.id==='num')?'<button id="focusHear" class="discovery-hear" aria-label="'+(t.id==='en'?'영어 색깔 다시 듣기':'말소리 다시 듣기')+'">'+ic(I.spk)+'<span>다시 듣기</span></button>':'')+'<div class="focus-choices discovery-choices">'+choices+'</div><div class="focus-code-actions">'+(finished&&t.id==='make'?'<button id="focusTryAnother" class="focus-small">다른 방법도</button>':'')+navigation+'</div></section></div>',back,'discovery-play discovery-'+t.id+(finished?' discovery-finished':''));
  if(t.id==='num'){
   $('#focusAdd').onclick=()=>changeCount(1);$('#focusTake').onclick=()=>changeCount(-1);
   app.querySelectorAll('[data-discovery-remove]').forEach(b=>b.onclick=()=>changeCount(-1));
  }
  if(!finished&&(t.id==='num'||t.id==='make'))$('#focusCheck').onclick=()=>{
   if(t.id==='make'&&!discoveryEffect(round,selected))return;
   tries++;
   if(t.id==='num'&&count!==q.target){render(count<q.target?'지금 '+count+'개예요. 조금 더 담아 볼까요?':'지금 '+count+'개예요. 하나씩 꺼내 볼까요?');return;}
   finished=true;
   if(t.id==='make'){const effect=discoveryEffect(round,selected);experiments.push({choice:selected,result:effect.kind});render('둥이에게 어떤 일이 생겼나요? 다른 방법과 비교해도 좋아요.');}
   else {render('하나씩 세어 보니, '+q.target+'개가 되었어요.');}
   focusCelebrate(t,t.id==='make'?'내 생각으로 둥이를 도왔어!':'딱 '+q.target+'개! 하나씩 세어 담았어!',t.id==='num'?[[DISCOVERY_COUNTS[count],K]]:[]);
   $('#focusNext')?.focus?.({preventScroll:true});
  };
  app.querySelectorAll('[data-focus-choice]').forEach(b=>b.onclick=()=>{
   if(finished)return;
   const value=b.dataset.focusChoice;
   if(t.id==='make'){if(!q.props.includes(value))return;selected=value;render();app.querySelector('[data-focus-choice="'+value+'"]')?.focus?.({preventScroll:true});return;}
   if(!q.options.some(a=>a[0]===value))return;
   selected=value;tries++;
   if(value===q.target[0]){finished=true;render(t.id==='en'?q.target[1]+' · '+q.target[2]+'을 찾았어요.':discoveryNameSentence(q.target[1]));focusCelebrate(t,t.id==='en'?q.target[1]+'! 소리를 듣고 색깔을 찾았어!':q.target[1]+'! 그림과 이름을 연결했어!',[[t.id==='en'?q.target[0]:q.target[1],t.id==='en'?E:K]]);$('#focusNext')?.focus?.({preventScroll:true});}
   else{render(t.id==='en'?'다른 색을 골랐네요. 소리를 다시 들어 볼까요?':'그림을 다시 보고, 이름을 들어 볼까요?');app.querySelector('[data-focus-choice="'+value+'"]')?.focus?.({preventScroll:true});}
  });
  if($('#focusHear'))$('#focusHear').onclick=speakTarget;
  if(finished&&t.id==='make')$('#focusTryAnother').onclick=()=>{finished=false;selected=null;render('이번에는 다른 물건으로 무엇을 할 수 있을까요?');};
  if(finished)$('#focusNext').onclick=()=>done(t.id==='num'?{count,target:q.target}:t.id==='make'?{choice:selected,situation:q.situation,experiments:[...experiments]}:{choice:selected,target:q.target[0]},tries);
 }
 render();if(t.id!=='make')speakTarget();
}
