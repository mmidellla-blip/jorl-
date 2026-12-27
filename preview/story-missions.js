'use strict';
/* Each story has a different problem and an observable result. These original
   activities are practice, not standardized assessments of reading or ability. */
const STORY_UNITS=[
 {plan:['match','syllable','build','write','mission','recall'],mission:'share',name:'소풍 간식 나누기',goal:'세 친구에게 같은 수의 사과를 나누어줘요.',intro:'푸루가 소풍 편지를 준비해요. 사과 이름을 써서 편지를 만들고, 세 친구의 접시에 간식을 똑같이 나눠줘요.',ending:'내가 만든 소풍 편지와 세 친구의 간식 접시예요.',jamo:['ㅅ','ㅏ','사']},
 {plan:['match','letter','build','write','mission','sentence','recall'],mission:'post',name:'이름표 보고 편지 배달',goal:'편지의 영어 이름과 받는 친구를 연결해요.',intro:'고양이 우체국에 cat, dog, hat 이름표가 섞였어요. 고양이 이름표를 만들고, 편지마다 맞는 그림 칸을 찾아 배달해요.',ending:'영어 이름표를 보고 편지를 나눠 배달했어요.'},
 {plan:['match','syllable','mission','build','write','recall'],mission:'shelter',name:'비를 막는 나무집',goal:'두 기둥과 지붕으로 둥이가 들어갈 집을 만들어요.',intro:'나무집에 비가 내려요. 나무 이름을 배우고, 기둥 높이와 지붕을 바꿔 둥이가 들어갈 집을 만들어줘요.',ending:'내가 고른 기둥과 지붕으로 나무집을 만들었어요.',jamo:['ㄴ','ㅏ','나']},
 {plan:['match','build','mission','write','sentence','recall'],mission:'shadow',name:'해와 그림자 실험',goal:'해를 옮겨보고 그림자가 생기는 쪽을 찾아요.',intro:'해님이 움직이면 나무 그림자는 어디로 갈까요? sun 엽서를 만들고, 해를 옮겨 그림자의 변화를 살펴봐요.',ending:'해의 위치를 바꾸고 그림자가 생기는 쪽을 골랐어요.'},
 {plan:['match','mission','syllable','build','write','recall'],mission:'shop',name:'과일 주문 맞추기',goal:'주문서에 있는 바나나와 사과를 바구니에 담아요.',intro:'포개의 과일 가게에 주문이 왔어요. 바나나 간판을 만들고, 주문서에 적힌 과일을 종류와 수에 맞게 담아줘요.',ending:'내가 만든 바나나 간판과 주문 바구니예요.',jamo:['ㅂ','ㅏ','바']},
 {plan:['match','letter','build','mission','write','sentence','recall'],mission:'route',name:'물웅덩이를 피하는 길',goal:'물웅덩이를 피해서 강아지가 기다리는 별까지 안내해요.',intro:'강아지가 산책길의 물웅덩이를 만났어요. dog 이름표를 만들고, 젖지 않고 지나갈 수 있는 길을 계획해요.',ending:'물웅덩이를 피해서 강아지의 산책길을 만들었어요.'},
 {plan:['match','syllable','mission','build','write','recall'],mission:'sail',name:'돛과 바람으로 출항',goal:'조건을 바꿔 두 번 이상 시험하고 목표 부표까지 배를 보내요.',intro:'항구에서 배가 출발하려고 해요. 배의 이름을 배우고 돛과 바람을 바꿔 목표 부표에 닿는 방법을 찾아요.',ending:'조건을 바꿔 시험하고 배가 부표에 닿는 방법을 찾았어요.',jamo:['ㅂ','ㅐ','배']},
 {plan:['match','build','letter','mission','write','sentence','recall'],mission:'pattern',name:'모자 띠의 다음 무늬',goal:'반복되는 모양을 살펴보고 모자 띠의 빈칸 두 곳을 채워요.',intro:'모루의 모자 띠에 무늬가 빠졌어요. hat 이름표를 만들고, 반복되는 규칙을 찾아 빈 곳을 채워봐요.',ending:'내가 찾은 반복 무늬로 모자 띠를 완성했어요.'}
];
const STORY_OFFLINE=[
 '실제 간식을 세 접시에 같은 수로 나누고, 사과 이름이 있는 소풍 편지를 만들어보세요.',
 'cat, dog, hat 이름표를 종이에 쓰고 그림 우편함에 나누어 배달해보세요.',
 '블록 기둥 두 개와 종이 지붕으로 집을 만들고 높이가 다를 때를 비교해보세요.',
 '손전등의 위치를 바꾸며 장난감 그림자가 어느 쪽으로 생기는지 함께 살펴보세요.',
 '과일 장난감으로 주문서를 만들고 종류와 개수에 맞게 장바구니에 담아보세요.',
 '종이로 물웅덩이와 길을 놓고 dog 그림이 젖지 않고 지나갈 길을 손가락으로 만들어보세요.',
 '어른과 종이배를 띄우고 바람을 약하게·세게 불었을 때의 움직임을 비교해보세요.',
 '종이 모자 띠에 두세 가지 모양을 반복해서 붙이고 다음 무늬를 서로 맞혀보세요.'
];
STORY_UNITS.forEach((unit,i)=>Object.assign(LEARNING_CHAPTERS[i],{intro:unit.intro,ending:unit.ending,offline:STORY_OFFLINE[i]}));
LEARNING_CHAPTERS[6].trace=['ko-syllable','배'];
function storyUnit(chapter){return STORY_UNITS[chapter];}
function storyPlan(chapter){return [...storyUnit(chapter).plan];}
function storyStepLabel(item){return item.kind==='mission'?storyUnit(item.chapter).name:({syllable:'자음과 모음 만나기',letter:'큰 글자와 작은 글자',sentence:'짧은 문장 듣기',recall:'내가 혼자 찾아보기'})[item.kind]||LEARNING_NAMES[item.kind];}
function storyStepCue(item){
 const c=LEARNING_CHAPTERS[item.chapter],u=storyUnit(item.chapter);
 return ({match:c.lang==='ko'?'그림과 이름을 만나봐요.':'영어 이름을 듣고 그림을 찾아요.',build:c.word+' 이름을 조각으로 만들어요.',write:'이름에서 만난 '+c.trace[1]+' 모양을 직접 써요.',mission:u.goal,recall:'그림 도움과 자동 읽기 없이, 글자로 된 이름을 보고 골라봐요.',sentence:'짧은 영어 문장을 듣고 뜻에 맞는 그림을 찾아요.',letter:'같은 글자의 큰 모양과 작은 모양을 연결해요.',syllable:u.jamo?u.jamo[0]+'과 '+u.jamo[1]+'를 만나게 해 '+u.jamo[2]+'를 만들어요.':''})[item.kind]||c.middle[LEARNING_KINDS.indexOf(item.kind)]||'이야기를 이어가요.';
}
function storyTopic(chapter){const c=LEARNING_CHAPTERS[chapter];return {...focusById(c.lang),name:c.title,host:c.host};}
function storySaveState(state,persist){persist(JSON.parse(JSON.stringify(state)));}
function storyMissionShell(item,scene,controls,message,back){
 focusShell(storyTopic(item.chapter),2,'<div class="mission-workshop"><section class="mission-scene">'+scene+'</section><section class="mission-controls"><p id="missionFeedback" role="status" '+(!message?'hidden':'')+'>'+esc(message||'')+'</p>'+controls+'</section></div>',back,'learning-task-page story-mission-page');
}
function storyMission(item,done,back,draft={},persist=()=>{}){
 const type=storyUnit(item.chapter).mission;
 if(type==='share')return storyShare(item,done,back,draft,persist);
 if(type==='post')return storyPost(item,done,back,draft,persist);
 if(type==='shelter')return storyShelter(item,done,back,draft,persist);
 if(type==='shadow')return storyShadow(item,done,back,draft,persist);
 if(type==='shop')return storyShop(item,done,back,draft,persist);
 if(type==='route')return storyRoute(item,done,back,draft,persist);
 if(type==='sail')return storySail(item,done,back,draft,persist);
 return storyPattern(item,done,back,draft,persist);
}
function storyShare(item,done,back,draft,persist){
 const each=S.age===3?1:2,total=each*3,friends=['pogae','dungi','bandi'],state={counts:[0,0,0],tries:0,finished:false,...draft};
 function render(msg=''){
  storySaveState(state,persist);const left=total-state.counts.reduce((a,b)=>a+b,0);
  const scene='<h2>세 친구의 소풍 접시</h2><div class="mission-plates">'+friends.map((friend,i)=>'<div>'+worldSprite(friend)+'<button data-share-add="'+i+'" aria-label="'+FRIEND_CAST[friend].name+' 접시에 사과 하나 놓기" '+(!left||state.finished?'disabled':'')+'>'+Array.from({length:state.counts[i]},()=>worldProp('apple')).join('')+'<span>'+state.counts[i]+'개</span></button><button class="mission-small" data-share-take="'+i+'" '+(!state.counts[i]||state.finished?'disabled':'')+'>하나 빼기</button></div>').join('')+'</div><p class="mission-counter">남은 사과 '+left+'개</p>';
  storyMissionShell(item,scene,'<p>한 친구에게 '+each+'개씩, 세 친구가 똑같이 먹어요.</p><button id="missionCheck" class="focus-main">'+(state.finished?'다음 장면으로':'접시를 살펴봐요')+'</button>',msg,back);
  app.querySelectorAll('[data-share-add]').forEach(b=>b.onclick=()=>{if(state.finished||!left)return;state.counts[+b.dataset.shareAdd]++;render();});app.querySelectorAll('[data-share-take]').forEach(b=>b.onclick=()=>{const i=+b.dataset.shareTake;if(state.finished||!state.counts[i])return;state.counts[i]--;render();});
  $('#missionCheck').onclick=()=>{if(state.finished)return done({type:'share',counts:state.counts,each},state.tries,{guided:true});state.tries++;state.finished=state.counts.every(n=>n===each);render(state.finished?'세 친구에게 같은 수로 나눴어요!':'접시마다 '+each+'개인지 비교해봐요. 많은 접시에서는 하나씩 뺄 수 있어요.');};
 }render();
}
function storyPost(item,done,back,draft,persist){
 const words=['cat','dog','hat'],state={delivered:[],selected:null,tries:0,hints:0,...draft},houses=['hat','cat','dog'];
 function render(msg=''){
  storySaveState(state,persist);const finished=state.delivered.length===3;
  storyMissionShell(item,'<h2>그림 우편함에 편지를 넣어요</h2><div class="mission-mailboxes">'+houses.map(word=>'<button data-post-house="'+word+'" '+(finished?'disabled':'')+'>'+pic(word)+'<span>'+(state.delivered.includes(word)?'✓ 배달했어요':state.hints?word:'편지를 기다려요')+'</span></button>').join('')+'</div>','<div class="mission-envelopes">'+words.map(word=>'<button data-post-letter="'+word+'" class="'+(state.selected===word?'chosen':'')+'" '+(state.delivered.includes(word)?'disabled':'')+'>'+word+'</button>').join('')+'</div><p>편지를 먼저 고른 뒤, 같은 이름의 그림 우편함을 눌러요.</p>'+(finished?'<button id="missionNext" class="focus-main">편지 배달 완료</button>':''),msg,back);
  app.querySelectorAll('[data-post-letter]').forEach(b=>b.onclick=()=>{if(state.delivered.includes(b.dataset.postLetter))return;state.selected=b.dataset.postLetter;render();say([[state.selected,E]],{forceRecorded:true});});
  app.querySelectorAll('[data-post-house]').forEach(b=>b.onclick=()=>{if(finished||!state.selected)return;state.tries++;if(b.dataset.postHouse===state.selected){state.delivered.push(state.selected);state.selected=null;render('이름에 맞는 우편함에 도착했어요!');}else{if(state.tries-state.delivered.length>=2)state.hints++;render('편지의 이름을 다시 듣고, 그림과 비교해봐요.');say([[state.selected,E]],{forceRecorded:true});}});
  if(finished)$('#missionNext').onclick=()=>done({type:'post',delivered:[...state.delivered]},state.tries,{hints:state.hints,guided:true});
 }render();
}
function storyShelterOutcome(heights,roof,need=3){return !roof?'roof':heights[0]!==heights[1]?'tilt':heights[0]<need?'short':'fit';}
function storyShelter(item,done,back,draft,persist){
 const state={heights:[1,2],roof:false,tries:0,finished:false,...draft};
 function render(msg=''){
  storySaveState(state,persist);const [l,r]=state.heights;
  const scene='<h2>둥이가 들어갈 나무집</h2><div class="mission-house"><div class="mission-rain" aria-hidden="true">⋮ ⋮ ⋮ ⋮ ⋮ ⋮</div><div class="mission-house-friend">'+worldSprite('dungi')+'</div><div class="mission-pillar left" style="height:'+l*38+'px">'+l+'칸</div><div class="mission-pillar right" style="height:'+r*38+'px">'+r+'칸</div>'+(state.roof?'<div class="mission-roof" style="bottom:'+(Math.max(l,r)*38+24)+'px;transform:rotate('+(l-r)*12+'deg)"></div>':'')+'</div>';
  const controls='<div class="mission-pillar-tools">'+['왼쪽','오른쪽'].map((name,i)=>'<div><strong>'+name+' 기둥 '+state.heights[i]+'칸</strong><button data-pillar-plus="'+i+'" '+(state.finished||state.heights[i]>=4?'disabled':'')+'>한 칸 쌓기</button><button data-pillar-minus="'+i+'" '+(state.finished||state.heights[i]<=1?'disabled':'')+'>한 칸 빼기</button></div>').join('')+'</div><button id="missionRoof" class="focus-small" '+(state.finished?'disabled':'')+'>'+(state.roof?'지붕 다시 들기':'지붕 올리기')+'</button><button id="missionCheck" class="focus-main">'+(state.finished?'집을 완성했어요':'집을 시험해봐요')+'</button>';
  storyMissionShell(item,scene,controls,msg,back);
  for(const key of ['plus','minus'])app.querySelectorAll('[data-pillar-'+key+']').forEach(b=>b.onclick=()=>{const i=+b.dataset[key==='plus'?'pillarPlus':'pillarMinus'];if(state.finished)return;state.heights[i]=Math.max(1,Math.min(4,state.heights[i]+(key==='plus'?1:-1)));render();});
  $('#missionRoof').onclick=()=>{if(!state.finished){state.roof=!state.roof;render();}};
  $('#missionCheck').onclick=()=>{if(state.finished)return done({type:'shelter',heights:[...state.heights],roof:state.roof},state.tries,{guided:true});state.tries++;const result=storyShelterOutcome(state.heights,state.roof);state.finished=result==='fit';render({roof:'비를 막을 지붕을 올려볼까요?',tilt:'기둥 높이가 달라 지붕이 기울어요. 두 높이를 비교해봐요.',short:'둥이가 들어가려면 두 기둥 모두 세 칸 이상 필요해요.',fit:'높이가 같은 기둥이 지붕을 받치고 둥이도 들어갈 수 있어요!'}[result]);};
 }render();
}
function storyShadowDirection(sun){return {left:'right',center:'center',right:'left'}[sun];}
function storyShadow(item,done,back,draft,persist){
 const state={sun:'center',seen:[],predict:false,tries:0,hints:0,finished:false,...draft},target=item.cycle%2?'right':'left',names={left:'왼쪽',center:'바로 아래',right:'오른쪽'};
 function render(msg=''){
  storySaveState(state,persist);const sun=state.predict?target:state.sun,shadow=storyShadowDirection(sun),visible=!state.predict||state.hints||state.finished;
  const scene='<h2>'+(state.predict?'그림자가 어디에 생길까요?':'해를 옮기며 그림자를 봐요')+'</h2><div class="mission-sun-scene"><div class="mission-sun '+sun+'">'+pic('sun')+'</div><div class="mission-shadow-tree">'+pic('tree')+'</div>'+(visible?'<div class="mission-shadow '+shadow+'" aria-label="그림자는 '+names[shadow]+'"></div>':'')+'</div>';
  const controls=state.predict?'<div class="mission-options">'+['left','center','right'].map(d=>'<button data-shadow-answer="'+d+'" '+(state.finished?'disabled':'')+'>'+names[d]+'</button>').join('')+'</div>'+(state.finished?'<button id="missionNext" class="focus-main">내가 찾은 그림자</button>':''):'<div class="mission-options">'+['left','center','right'].map(d=>'<button data-sun="'+d+'" aria-label="해를 '+(d==='center'?'가운데':names[d])+'로 옮기기">'+(d==='center'?'가운데':names[d])+'</button>').join('')+'</div><p>서로 다른 위치에서 두 번 이상 살펴봐요. 지금 '+state.seen.length+'곳을 봤어요.</p><button id="missionPredict" class="focus-main" '+(state.seen.length<2?'disabled':'')+'>그림자 쪽을 내가 골라볼래</button>';
  storyMissionShell(item,scene,controls,msg,back);
  app.querySelectorAll('[data-sun]').forEach(b=>b.onclick=()=>{state.sun=b.dataset.sun;state.seen=[...new Set([...state.seen,state.sun])];render();});
  if(!state.predict)$('#missionPredict').onclick=()=>{if(state.seen.length<2)return;state.predict=true;render('해가 '+names[target]+'에 있을 때를 생각해봐요.');};
  app.querySelectorAll('[data-shadow-answer]').forEach(b=>b.onclick=()=>{if(state.finished)return;state.tries++;if(b.dataset.shadowAnswer===storyShadowDirection(target)){state.finished=true;render('해가 있는 쪽의 반대편에 그림자가 생겼어요!');}else{state.hints++;render('해를 가린 나무 뒤쪽을 살펴봐요. 그림자를 함께 보여줄게요.');}});
  if(state.finished)$('#missionNext').onclick=()=>done({type:'shadow',seen:state.seen,sun:target,shadow:storyShadowDirection(target)},state.tries,{hints:state.hints,guided:true});
 }render();
}
function storyOrder(age=S.age){return {banana:age===3?2:3,apple:age>=5?2:1};}
function storyShop(item,done,back,draft,persist){
 const order=storyOrder(),state={banana:0,apple:0,tries:0,finished:false,...draft};
 function render(msg=''){
  storySaveState(state,persist);const scene='<h2>포개의 과일 주문서</h2><div class="mission-order">'+Object.entries(order).map(([word,n])=>'<div>'+pic(word)+'<strong>'+W(word).ko+' '+n+'개</strong></div>').join('')+'</div><div class="mission-shopping-basket">'+['banana','apple'].map(word=>'<div>'+Array.from({length:state[word]},()=>pic(word)).join('')+'<span>'+W(word).ko+' '+state[word]+'개</span></div>').join('')+'</div>';
  const controls='<div class="mission-fruit-tools">'+['banana','apple'].map(word=>'<div><button data-shop-add="'+word+'" '+(state.finished||state[word]>=5?'disabled':'')+'>'+pic(word)+'<span>하나 담기</span></button><button class="mission-small" data-shop-take="'+word+'" '+(!state[word]||state.finished?'disabled':'')+'>하나 꺼내기</button></div>').join('')+'</div><button id="missionCheck" class="focus-main">'+(state.finished?'주문대로 담았어요':'주문서와 비교해요')+'</button>';
  storyMissionShell(item,scene,controls,msg,back);
  for(const action of ['add','take'])app.querySelectorAll('[data-shop-'+action+']').forEach(b=>b.onclick=()=>{if(state.finished)return;const word=b.dataset[action==='add'?'shopAdd':'shopTake'];state[word]=Math.max(0,Math.min(5,state[word]+(action==='add'?1:-1)));render();});
  $('#missionCheck').onclick=()=>{if(state.finished)return done({type:'shop',order,banana:state.banana,apple:state.apple},state.tries,{guided:true});state.tries++;state.finished=Object.keys(order).every(word=>state[word]===order[word]);render(state.finished?'종류도 개수도 주문서와 같아요!':'주문서에는 바나나 '+order.banana+'개, 사과 '+order.apple+'개예요. 바구니와 하나씩 비교해봐요.');};
 }render();
}
function storyRouteBoard(age=S.age){const n=age>=5?4:3;return {n,board:{start:n*(n-1),goal:n-1,blocks:[n+1],packages:[]}};}
function storyRoute(item,done,back,draft,persist){
 const setup=storyRouteBoard();focusCodeTask({...focusById('seq'),name:'강아지의 안전한 산책길'},1,(answer,tries)=>done({type:'route',...answer,n:setup.n,board:setup.board},tries,{guided:true}),back,{setup,token:pic('dog'),mover:'강아지',title:'물웅덩이를 피해서 별까지',water:true,commands:draft.commands||[],tries:draft.tries||0,onChange:(commands,tries)=>persist({commands,tries})});
 const marker=$('.robot-token');if(marker)marker.innerHTML=pic('dog');const title=$('.focus-task-stage h2');if(title)title.textContent='물웅덩이를 피해서 별까지';
}
function storySailDistance(sail,wind,weight){return Math.max(1,Math.min(8,sail*wind-weight+1));}
function storySail(item,done,back,draft,persist){
 const state={sail:1,wind:2,weight:1,results:[],tries:0,hints:0,finished:false,...draft},target=4;
 function render(msg='',moving=false){
  storySaveState(state,persist);const last=state.results.at(-1),distinct=new Set(state.results.map(r=>[r.sail,r.wind,r.weight].join(':'))).size;
  const scene='<h2>목표 부표는 '+target+'칸 앞이에요</h2><div class="mission-sea"><div class="mission-boat" style="left:'+((last?.distance||0)/8*75)+'%">'+pic('boat')+'</div><div class="mission-buoy" style="left:'+(target/8*75)+'%">목표</div></div><div class="mission-trials">'+state.results.slice(-4).map(r=>'<span>돛 '+r.sail+' · 바람 '+r.wind+' · 짐 '+r.weight+' → '+r.distance+'칸</span>').join('')+'</div>';
  const settings=[['sail','돛 크기'],...(S.age>=4?[['wind','바람 세기'],['weight','짐 무게']]:[])];
  const controls=settings.map(([key,label])=>'<fieldset class="mission-settings"><legend>'+label+'</legend>'+[1,2,3].map(n=>'<button data-sail-setting="'+key+':'+n+'" class="'+(state[key]===n?'chosen':'')+'" '+(state.finished?'disabled':'')+'>'+n+'</button>').join('')+'</fieldset>').join('')+'<p>서로 다른 조건을 두 번 이상 시험해봐요. 지금 '+distinct+'가지예요.</p><button id="missionLaunch" class="focus-main">'+(state.finished?'항구 카드에 남기기':'배를 보내봐요')+'</button>'+(state.tries>=3&&!state.finished?'<button id="missionSailHelp" class="focus-small">한 가지 방법 함께 보기</button>':'');
  storyMissionShell(item,scene,controls,msg,back);
  if(moving&&last&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)$('.mission-boat')?.animate?.([{left:'0%'},{left:(last.distance/8*75)+'%'}],{duration:600,easing:'ease-out'});
  app.querySelectorAll('[data-sail-setting]').forEach(b=>b.onclick=()=>{if(state.finished)return;const [key,value]=b.dataset.sailSetting.split(':');state[key]=+value;render();});
  $('#missionLaunch').onclick=()=>{if(state.finished)return done({type:'sail',results:state.results,target},state.tries,{hints:state.hints,guided:true});state.tries++;const r={sail:state.sail,wind:state.wind,weight:state.weight,distance:storySailDistance(state.sail,state.wind,state.weight)};state.results.push(r);state.results=state.results.slice(-12);const variety=new Set(state.results.map(x=>[x.sail,x.wind,x.weight].join(':'))).size;state.finished=variety>=2&&r.distance===target;render(state.finished?'다른 조건과 비교해보고 목표 부표에 도착했어요!':r.distance===target?'부표에 닿았어요! 한 가지 조건을 바꿔 비교한 뒤 이 조건으로 다시 돌아와봐요.':r.distance+'칸 움직였어요. 돛'+(S.age>=4?'·바람·짐 중 하나':' 크기')+'를 바꿔 다시 시험해봐요.',true);};
  if(state.tries>=3&&!state.finished)$('#missionSailHelp').onclick=()=>{state.hints++;render(S.age===3?'돛 크기 2로 바꾸고 이전 결과와 비교해봐요.':'돛 2 · 바람 2 · 짐 1로 시험하고 다른 조건과 비교해봐요.');};
 }render();
}
function storyPatternQuestion(round,age=S.age){const units=age>=5?[['flower','flower','star'],['ball','star','star']]:[['flower','star'],['ball','flower']],unit=units[round],length=age===3?4:5;return {unit,shown:Array.from({length:length},(_,i)=>unit[i%unit.length]),answer:unit[length%unit.length]};}
function storyPattern(item,done,back,draft,persist){
 const state={round:0,answers:[],tries:0,hints:0,showRule:false,...draft};
 function render(msg=''){
  storySaveState(state,persist);const finished=state.round>=2,q=storyPatternQuestion(Math.min(1,state.round));
  const scene='<h2>모자 띠에 무늬를 이어줘요</h2><div class="mission-pattern-hat">'+pic('hat')+'</div><div class="mission-pattern-band">'+q.shown.map((word,i)=>'<div class="'+(state.showRule&&i%q.unit.length===0?'unit-start':'')+'">'+worldProp(word)+'</div>').join('')+'<div>'+(finished?worldProp(state.answers[1]):'?')+'</div></div>';
  const controls='<div class="mission-options mission-shape-options">'+['flower','star','ball'].map(word=>'<button data-pattern-choice="'+word+'" '+(finished?'disabled':'')+' aria-label="'+esc(W(word)?.ko||word)+'">'+worldProp(word)+'</button>').join('')+'</div>'+(finished?'<button id="missionNext" class="focus-main">두 무늬를 완성했어요</button>':'<button id="missionRule" class="focus-small">반복 묶음 함께 보기</button>');
  storyMissionShell(item,scene,controls,msg,back);
  app.querySelectorAll('[data-pattern-choice]').forEach(b=>b.onclick=()=>{if(finished)return;state.tries++;if(b.dataset.patternChoice===q.answer){state.answers.push(q.answer);state.round++;state.showRule=false;render(state.round===2?'서로 다른 두 무늬의 다음 모양을 찾았어요!':'첫 번째 띠가 완성됐어요. 다른 무늬도 이어봐요.');}else{if(state.tries-state.answers.length>=2){state.hints++;state.showRule=true;}render('앞에서 반복되는 묶음을 차례로 살펴봐요.');}});
  if(finished)$('#missionNext').onclick=()=>done({type:'pattern',answers:state.answers,questions:[storyPatternQuestion(0),storyPatternQuestion(1)]},state.tries,{hints:state.hints,guided:true});else $('#missionRule').onclick=()=>{state.hints++;state.showRule=true;render('테두리에서 새 반복 묶음이 시작돼요.');};
 }render();
}
