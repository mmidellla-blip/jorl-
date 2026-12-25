'use strict';
/* The primary product is a sequence of distinct projects, not a quiz catalogue.
   Each has a different mechanic, unique themed art, a local result and an offline transfer prompt. */
const JOURNEY=[
 ['bridge','꽃밭으로 가는 다리','조각을 놓고 실제 경로를 시험해요.','공간·코딩','길을 바꿔서도 건널 수 있을까?','종이 조각으로 장난감 다리를 만들어 봐요.'],
 ['share','친구들의 소풍','접시에 간식을 나누고 여러 묶음을 비교해요.','수·분류','같은 간식을 다른 방법으로 나눠 볼까?','간식이나 큰 블록으로 나눠 보세요.'],
 ['story','이야기 극장','주인공, 장소, 물건, 결말을 조합해요.','한글·상상','결말 하나를 바꾸면 어떻게 될까?','인형으로 만든 이야기를 다시 연기해 보세요.'],
 ['english','장난감 공방','색과 사물의 조합을 설계하고 영어로 표현해요.','영어·표현','다른 색 장난감을 소개해 볼까?','집에서 오늘 고른 색의 물건을 찾아보세요.'],
 ['pattern','규칙이 피어나는 정원','내 규칙을 정하고 다음 꽃을 예측해요.','수학·패턴','다른 규칙으로 새로운 정원을 꾸며 볼까?','색연필이나 블록으로 같은 규칙을 만들어 보세요.'],
 ['invent','발명품 수리소','부품을 배치하고 돌려서 상상 속 발명품을 설계해요.','창의·공학','새 부품을 붙이면 무엇이 달라질까?','종이와 큰 블록으로 발명품을 만들어 보세요.'],
 ['shelter','비를 피하는 작은 집','기둥 높이와 지붕을 맞춰 집을 시험해요.','수학·공간','다른 높이의 집도 만들 수 있을까?','큰 블록 두 탑과 종이 지붕을 놓아 보세요.'],
 ['feelings','마음이 움직이는 극장','친구의 상황을 보고 마음과 도울 행동을 선택해요.','의사소통·사회관계','친구가 어떤 마음인지 어떻게 알았을까?','인형극으로 선택한 행동을 함께 연기해 보세요.'],
 ['stars','나만의 별자리','별을 직접 이어서 한 가지 모양을 만들고 회전해요.','예술·수학','거꾸로 보면 다른 무엇처럼 보일까?','종이에 점을 찍어 자유롭게 이어 보세요.'],
 ['letters','소리 블록 우체국','자음과 모음 블록을 합쳐 소리와 글자를 발견해요.','한글·소리','같은 블록으로 또 어떤 소리를 만들까?','집에서 같은 첫소리의 물건을 찾아보세요.'],
 ['treasure','영어 보물섬','영어 단서를 듣고 보물을 골라 원하는 장소에 놓아요.','영어·공간','이번에는 내가 영어 단서를 만들어 볼까?','가족과 색·사물 영어 보물찾기를 해 보세요.'],
 ['wind','바람을 타는 배','돛과 바람을 바꿔 모형 배의 결과를 비교해요.','탐구·실험','어떤 것을 바꿨을 때 배가 더 멀리 갔을까?','종이배를 접어 어른과 바람을 불어 보세요.']
].map((x,i)=>({id:x[0],name:x[1],mechanic:x[2],domain:x[3],reflect:x[4],offline:x[5],i}));
const getProject=id=>JOURNEY.find(m=>m.id===id);
const projectArt=id=>'assets/project-'+id+'.webp';
function projectProgress(){return JOURNEY.map(m=>({id:m.id,done:(S.labRecords||[]).some(r=>r.id===m.id&&r.age===S.age)}));}
function nextProject(){return projectProgress().find(x=>!x.done)?.id||JOURNEY[0].id;}
function projectIndex(){
 const progress=projectProgress(),complete=progress.filter(x=>x.done).length,nxt=nextProject();
 show('<main class="page project-page">'+labHeader("틈이의 생각 모험")+'<section class="project-lead" style="--cover:url('+projectArt(nxt)+')"><div><span>만 '+S.age+'세 · 12개 프로젝트</span><h2>오늘은 새로운<br>세계로 출발!</h2><p>'+complete+' / 12 프로젝트 경험</p><button id="recommended" class="lab-primary">추천 모험 시작 '+ic(I.next)+'</button></div>'+seedPose("point")+'</section><section class="project-grid">'+JOURNEY.map(m=>'<button class="project-card" data-project="'+m.id+'" style="--cover:url('+projectArt(m.id)+')"><div class="project-image"><span class="chapter-number">'+String(m.i+1).padStart(2,"0")+'</span>'+(progress[m.i].done?'<span class="project-done">✓ 경험함</span>':'')+'</div><div class="project-info"><div class="project-host-line"><small>'+esc(m.domain)+'</small>'+projectHostBadge(m.id)+'</div><h3>'+esc(m.name)+'</h3><p>'+esc(m.mechanic)+'</p></div></button>').join('')+'</section><div class="lab-actions"><button class="lab-secondary" id="gallery">나의 발견 전시회</button><button class="lab-secondary" id="cast">생각 친구들 만나기</button></div><p class="lab-note">원하는 모험을 선택해요. 같은 놀이도 여러 방법으로 다시 해 볼 수 있어요.</p></main>');
 $('#home').onclick=home;$('#hear').onclick=()=>labSpeak("같이 만들어 줄래?");$('#recommended').onclick=()=>projectIntro(nxt);
 app.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>projectIntro(b.dataset.project));$('#gallery').onclick=()=>projectGallery(projectIndex);$('#cast').onclick=()=>castPage(projectIndex);
}
const PROJECT_VARIANTS={
 bridge:'꽃밭 위치와 돌이 달라진 강',share:'간식이 하나 더 있는 소풍',story:'새 인물과 장소의 이야기',english:'새로운 색과 장난감 조합',pattern:'더 긴 규칙 속 빈칸',invent:'더 적은 부품으로 새 발명',shelter:'키 큰 친구를 위한 집',feelings:'다른 친구들의 마음',stars:'새 별이 반짝이는 밤',letters:'다른 첫소리와 모음',treasure:'새 보물과 영어 단서',wind:'목표 부표까지 가는 배'
};
function projectIntro(id,back=projectIndex){
 const m=getProject(id);if(!m)return projectIndex();if(S.strict&&overTime()){bye();return;}
 show('<main class="page project-page">'+labHeader(m.name,hostId(id))+'<div class="project-intro" style="--cover:url('+projectArt(id)+')"><div>'+projectHost(id,"curious")+'<span>'+hostName(id)+'와 이야기 시작</span></div></div><section class="project-brief"><small>'+esc(m.domain)+'</small><h2>'+esc(m.mechanic)+'</h2><p>먼저 한 번 해 보고, 새로운 방법도 찾아봐요.</p><button id="play" class="lab-primary">내가 해 볼래 '+ic(I.next)+'</button><button id="playChallenge" class="lab-secondary project-challenge">새로운 조건 · '+esc(PROJECT_VARIANTS[id])+'</button></section></main>',true);
 $('#home').onclick=back;$('#hear').onclick=()=>labSpeak(m.mechanic,id);$('#play').onclick=()=>startProject(id,back,0);$('#playChallenge').onclick=()=>startProject(id,back,1);labSpeak(m.mechanic,id);
}
function startProject(id,back=projectIndex,mode=0){
 if(S.strict&&overTime()){bye();return;}
 const first={bridge:bridgeLab,share:shareLab,story:storyLab,english:englishLab};
 if(first[id])first[id](back,mode);else ({pattern:patternProject,invent:inventProject,shelter:shelterProject,feelings:feelingsProject,stars:starsProject,letters:lettersProject,treasure:treasureProject,wind:windProject}[id]||patternProject)(back,mode);
}
function projectFrame(id,body,back,prompt){
 const m=getProject(id);show('<main class="page lab-page project-play" data-stable-scroll="project-'+id+'">'+labHeader(m.name,hostId(id))+'<div class="project-scene" style="--cover:url('+projectArt(id)+')"><span>'+esc(m.domain)+'</span></div>'+labPrompt(prompt,"point",hostId(id))+body+'</main>',true);
 $('#home').onclick=back;$('#hear').onclick=()=>labSpeak(prompt,id);
}
function projectReflect(id,back){
 const m=getProject(id);show('<main class="page project-page">'+labHeader("오늘의 발견",hostId(id))+'<div class="project-intro" style="--cover:url('+projectArt(id)+')"><div>'+projectHost(id,"proud")+'<span> 새 생각을 발견했어요</span></div></div><section class="project-brief"><h2>'+esc(m.reflect)+'</h2><p>어른과 이야기하거나 그림으로 남겨도 좋아요.</p><div class="offline-tip"><strong>화면 밖으로 이어지는 놀이</strong><p>'+esc(m.offline)+'</p></div><button class="lab-primary" id="draw">그림으로 남기기</button><button class="lab-secondary" id="done">모험 완료</button>'+comparisonButton("project",id)+'</section></main>',true);
 $('#home').onclick=back;$('#hear').onclick=()=>labSpeak(m.reflect,"reflect");$('#done').onclick=()=>{back();tteumCelebrate();};if(comparisonAvailable('project',id))$('#compareWays').onclick=()=>compareWays('project',id,back);
 $('#draw').onclick=()=>make({sub:"make",idx:0,fr:"rabbit",step:0,total:1,done:back},{name:m.name+" · 나의 발견",title:"나의 발견",rounds:[m.reflect]});labSpeak(m.reflect,"reflect");
}
function actionRow(main,second="다른 방법",finish=false){return '<div class="lab-actions"><button class="lab-primary" id="try">'+main+'</button><button class="lab-secondary" id="reset">'+second+'</button>'+(finish?'<button class="lab-secondary" id="finish">내 생각 기록하기</button>':'')+'</div>';}
function feedbackLine(msg){return '<p class="lab-feedback" role="status">'+esc(msg)+'</p>';}
function setProjectBack(back){$('#home').onclick=back;}
function paletteButton(color,shape,label,i,selected=false){return '<button class="project-palette '+(selected?'chosen':'')+'" data-pick="'+i+'" aria-label="'+esc(label)+'"><i class="j-shape '+shape+'" style="--tone:'+color+'"></i><b>'+esc(label)+'</b></button>';}
const FLOWERS=[["#c8634b","flower","빨간 꽃"],["#e5b343","circle","노란 동그라미"],["#377f78","diamond","초록 마름모"],["#8699bd","triangle","파란 세모"]];
function patternExpected(unit,n){return unit[n%unit.length];}
function patternProject(back,mode=0){
 const age=S.age,n=(age===3?2:age===4?3:4)+(mode?1:0),hole=mode?n+1:n*2-1;let unit=Array(n).fill(null),selected=0,choice=null,views=new Set(),msg="꽃과 모양을 골라 반복 규칙을 만들어 줘!",solved=false,testing=false;
 const prompt="먼저 장식의 규칙을 만들고 다음에 오는 모양을 찾아봐요.";
 const token=i=>i==null?'<span class="empty-flower">?</span>':'<i class="j-shape '+FLOWERS[i][1]+'" style="--tone:'+FLOWERS[i][0]+'"></i>';
 const render=()=>{const filled=unit.every(x=>x!==null);
 projectFrame("pattern",'<section class="lab-playcard"><h3 class="project-subhead">1. 내 규칙 만들기</h3><div class="pattern-unit">'+unit.map((v,i)=>'<button data-slot="'+i+'" class="'+(i===selected&&!testing?'chosen':'')+'" aria-label="'+(i+1)+'번째 꽃">'+token(v)+'</button>').join('')+'</div><div class="project-palette-row">'+FLOWERS.slice(0,age===3?3:4).map((v,i)=>paletteButton(...v,i,false)).join('')+'</div>'+(filled?'<h3 class="project-subhead">2. 규칙이 자라는 길</h3><div class="flower-ribbon">'+Array.from({length:n*2},(_,i)=>i===hole?'<div class="guess-flower">'+token(choice)+'</div>':'<div>'+token(patternExpected(unit,i))+'</div>').join('')+'</div>':'')+feedbackLine(msg)+actionRow(testing?"예측 확인":"규칙 펼치기","새 규칙",solved)+'</section>',back,prompt);
 app.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{selected=+b.dataset.slot;testing=false;solved=false;choice=null;render();});
 app.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pick;if(!testing){unit[selected]=i;selected=(selected+1)%n;}else choice=i;solved=false;render();});
 $('#try').onclick=()=>{if(!filled){msg="빈 칸에도 모양을 골라 주세요.";render();return;}if(!testing){testing=true;msg="빈 칸에 어떤 모양이 올까?";render();return;}if(choice===null){msg="다음 모양을 골라 주세요.";render();return;}if(choice!==patternExpected(unit,hole)){msg="앞의 규칙을 다시 살펴볼까?";render();labSpeak(msg,"retry");return;}solved=true;views.add(unit.join(","));labRecord("pattern",{unit:[...unit],next:choice,hole,mode,variants:views.size});msg="규칙이 완성됐어! 다른 모양으로 새 규칙을 만들어 볼까?";render();labSpeak(msg,"success");};
 $('#reset').onclick=()=>{unit=Array(n).fill(null);selected=0;choice=null;testing=false;solved=false;msg="다른 모양을 골라 새 규칙을 만들어 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("pattern",back);
 };render();labSpeak(prompt,"pattern");
}
const PARTS=[["body","몸체","#d66c43"],["wheel","바퀴","#3b6d67"],["wing","날개","#dfb04b"],["light","빛","#f2bc5c"],["handle","손잡이","#8aa0c2"],["box","상자","#b48254"]];
function partSVG(kind,color){const shape={body:'<rect x="15" y="23" width="70" height="52" rx="20" fill="'+color+'"/>',wheel:'<circle cx="50" cy="50" r="36" fill="'+color+'"/><circle cx="50" cy="50" r="13" fill="#fae3a4"/>',wing:'<path d="M12 70Q25 9 92 18Q83 65 48 82Z" fill="'+color+'"/>',light:'<circle cx="50" cy="43" r="26" fill="'+color+'"/><rect x="36" y="65" width="28" height="18" rx="4" fill="#58685d"/>',handle:'<path d="M22 78V43Q22 15 50 15Q78 15 78 43V78" stroke="'+color+'" stroke-width="18" fill="none" stroke-linecap="round"/>',box:'<path d="M10 28L50 10L90 28V77L50 94L10 77Z" fill="'+color+'"/><path d="M10 28L50 48L90 28M50 48V94" stroke="#8b6947" stroke-width="3" fill="none"/>'};return svg("0 0 100 100",shape[kind]||shape.body);}
function inventProject(back,mode=0){
 const n=S.age===3?3:4,max=(S.age===3?4:S.age===4?6:8)-(mode?1:0);let layout=Array(n*n).fill(null),part=0,selected=-1,goal=0,solved=false,msg="발명품의 부품을 골라 빈 칸에 붙여 보세요.";
 const goals=(mode?["비 오는 날 도와주기","멀리 있는 곳에 닿기","친구와 함께 쓰기"]:["물건 옮기기","어두운 곳 비추기","친구에게 선물하기"]).slice(0,S.age===3?2:3);
 const prompt="모루와 발명품을 만들어요. 부품마다 다른 역할을 생각해 보세요.";
 const render=()=>{const used=layout.filter(Boolean).length;
 projectFrame("invent",'<section class="lab-playcard"><div class="j-goals">'+goals.map((g,i)=>'<button data-goal="'+i+'" class="'+(goal===i?'chosen':'')+'">'+g+'</button>').join('')+'</div><div class="invent-board" style="--n:'+n+'">'+layout.map((p,i)=>'<button data-cell="'+i+'" class="'+(selected===i?'chosen':'')+'" aria-label="'+(p?PARTS[p.id][1]+' 선택':'빈 칸에 부품 놓기')+'">'+(p?'<div style="transform:rotate('+p.rotation+'deg)">'+partSVG(PARTS[p.id][0],PARTS[p.id][2])+'</div>':'<span>+</span>')+'</button>').join('')+'</div><div class="project-palette-row">'+PARTS.slice(0,S.age===3?4:6).map((p,i)=>'<button class="project-palette '+(part===i?'chosen':'')+'" data-pick="'+i+'">'+partSVG(p[0],p[2])+'<b>'+p[1]+'</b></button>').join('')+'</div><div class="lab-actions"><button class="lab-secondary" id="rotate" '+(selected<0||!layout[selected]?'disabled':'')+'>↻ 돌리기</button><button class="lab-secondary" id="remove" '+(selected<0||!layout[selected]?'disabled':'')+'>부품 빼기</button><span>남은 부품 '+(max-used)+'개</span></div>'+feedbackLine(msg)+actionRow("내 발명품 완성","새 발명품",solved)+'</section>',back,prompt);
 app.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{goal=+b.dataset.goal;solved=false;render();});
 app.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{part=+b.dataset.pick;selected=-1;render();});
 app.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{const i=+b.dataset.cell;if(layout[i])selected=i;else if(used<max){layout[i]={id:part,rotation:0};selected=i;solved=false;}else msg="부품을 빼고 다른 곳에 붙여 봐요.";render();});
 $('#rotate').onclick=()=>{if(selected>=0&&layout[selected]){layout[selected].rotation=(layout[selected].rotation+90)%360;solved=false;render();}};
 $('#remove').onclick=()=>{if(selected>=0){layout[selected]=null;selected=-1;solved=false;render();}};
 $('#try').onclick=()=>{if(used<2){msg="부품을 두 개 이상 붙여 봐요.";render();return;}solved=true;labRecord("invent",{goal:goals[goal],layout:layout.map(p=>p?{...p}:null),n,parts:used,mode});msg="완성! 이 부품이 어떤 역할을 할지 이야기해 봐요.";render();labSpeak(msg,"success");};
 $('#reset').onclick=()=>{layout=Array(n*n).fill(null);selected=-1;solved=false;msg="다른 모양의 발명품을 만들어 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("invent",back);
 };render();labSpeak(prompt,"invent");
}
function shelterOutcome(left,right,need,roof){if(!roof)return "roof";if(left!==right)return "tilt";if(left<need)return "short";return "fit";}
function shelterProject(back,mode=0){
 const need=S.age-2+(mode?1:0),max=need+2;let heights=[0,0],roof=false,solved=false,variants=new Set(),msg="양쪽 기둥을 쌓고 지붕을 놓아 줘!";
 const prompt="비가 와요. 두 기둥을 만들어 지붕을 올리고 친구가 들어갈 수 있을지 시험해요.";
 const render=()=>{const result=shelterOutcome(...heights,need,roof);
 projectFrame("shelter",'<section class="lab-playcard"><div class="shelter-sim" style="--max:'+max+'"><div class="shelter-cloud">'+pic("rain")+'</div><div class="shelter-roof '+(roof?'on':'')+' '+(result==="tilt"?'tilted':'')+'" style="--h:'+(Math.max(...heights))+'"></div><div class="tower left">'+Array.from({length:heights[0]},()=>'<i></i>').join('')+'</div><div class="tower right">'+Array.from({length:heights[1]},()=>'<i></i>').join('')+'</div><div class="shelter-friend" style="--need:'+need+'">'+worldSprite("dungi")+'</div><div class="ground"></div></div><div class="tower-controls">'+heights.map((h,i)=>'<div><span>'+(i?"오른쪽":"왼쪽")+' '+h+'개</span><button data-minus="'+i+'" aria-label="기둥 하나 빼기">−</button><button data-plus="'+i+'" aria-label="기둥 하나 쌓기">＋</button></div>').join('')+'</div><button class="lab-secondary wide" id="roof">'+(roof?"지붕 빼기":"지붕 놓기")+'</button>'+feedbackLine(msg)+actionRow("집 시험하기","다른 집",solved)+'</section>',back,prompt);
 app.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{const i=+b.dataset.plus;heights[i]=Math.min(max,heights[i]+1);solved=false;render();});
 app.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{const i=+b.dataset.minus;heights[i]=Math.max(0,heights[i]-1);solved=false;render();});$('#roof').onclick=()=>{roof=!roof;solved=false;render();};
 $('#try').onclick=()=>{const r=shelterOutcome(...heights,need,roof);msg={roof:"비를 막을 지붕을 놓아 주세요.",tilt:"기둥의 높이가 달라 지붕이 기울었어요.",short:"친구가 들어가기에는 집이 조금 낮아요.",fit:"두 기둥이 지붕을 받쳐 주고 친구도 들어갈 수 있어요!"}[r];solved=r==="fit";if(solved){variants.add(heights.join(","));labRecord("shelter",{heights:[...heights],need,mode,variants:variants.size});}render();labSpeak(msg,solved?"success":"retry");};
 $('#reset').onclick=()=>{heights=[0,0];roof=false;solved=false;msg="이번에는 다른 높이의 집을 만들어 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("shelter",back);
 };render();labSpeak(prompt,"shelter");
}
const FEELING_SCENES=[
 ["친구가 장난감을 잃어버렸어요.","속상해요","놀랐어요",["같이 찾아볼까?","어떤 장난감인지 물어봐요.","조용히 기다려요."],["친구와 함께 찾아볼 수 있어요.","어떤 것을 찾는지 알게 됐어요.","친구가 생각을 말할 시간을 얻었어요."]],
 ["친구가 만든 블록이 무너졌어요.","속상해요","당황했어요",["다시 같이 쌓아요.","어떤 기분인지 물어봐요.","옆에서 기다려요."],["함께 새로운 집을 만들 수 있어요.","친구가 자신의 마음을 말할 수 있어요.","친구가 준비될 때까지 기다렸어요."]],
 ["친구가 처음 보는 놀이에 왔어요.","궁금해요","조심스러워요",["함께 놀자고 말해요.","놀이 방법을 보여 줘요.","친구가 고를 때까지 기다려요."],["친구가 함께 놀 기회를 얻었어요.","친구가 놀이를 이해할 수 있어요.","친구가 스스로 선택할 시간이 생겼어요."]]
];
const FEELING_SCENES_B=[
 ["친구가 그림을 보여 주고 싶어 해요.","기뻐요","두근거려요",["그림을 함께 봐요.","무엇을 그렸는지 물어봐요.","친구가 설명할 때 기다려요."],["친구와 그림을 함께 볼 수 있어요.","친구가 자기 생각을 말할 기회가 생겼어요.","친구의 이야기를 끝까지 들을 수 있어요."]],
 ["친구가 먼저 하고 싶은 놀이가 달라요.","아쉬워요","궁금해요",["번갈아 놀이해요.","친구의 놀이도 해 봐요.","새 놀이를 함께 생각해요."],["두 친구가 자기 차례를 가질 수 있어요.","새로운 놀이를 발견할 수 있어요.","둘의 생각을 합쳐 다른 놀이가 생겨요."]],
 ["친구가 큰 소리에 놀랐어요.","놀랐어요","조심스러워요",["괜찮은지 물어봐요.","조용한 곳으로 같이 가요.","어른에게 도움을 청해요."],["친구가 자신의 마음을 표현할 수 있어요.","친구가 편안하게 기다릴 수 있어요.","필요한 도움을 받을 수 있어요."]]
];
function emotionArt(word){
 const name=({'속상해요':'sad','아쉬워요':'sad','놀랐어요':'surprised','두근거려요':'surprised','당황했어요':'worried','조심스러워요':'worried','궁금해요':'curious','기뻐요':'happy','편안해요':'calm'})[word]||'curious';
 return '<img class="emotion-sprite" src="assets/world/emotion-'+name+'.webp" alt="'+esc(word||'궁금한 표정')+'">';
}
function feelingsProject(back,mode=0){
 const scenes=mode?FEELING_SCENES_B:FEELING_SCENES;let scene=0,feeling=null,act=null,solved=false,msg="친구의 얼굴을 보고 어떤 마음일지 생각해 봐요.";
 const prompt="친구의 마음은 하나로 정해져 있지 않아요. 어떤 행동을 하면 좋을까요?";
 const render=()=>{const s=scenes[scene],acts=s[3].slice(0,S.age===3?2:3);
 projectFrame("feelings",'<section class="lab-playcard"><div class="j-goals">'+scenes.map((s,i)=>'<button data-scene="'+i+'" class="'+(scene===i?'chosen':'')+'">이야기 '+(i+1)+'</button>').join('')+'</div><div class="feeling-stage">'+emotionArt(feeling===null?'궁금해요':act!==null?'편안해요':s[feeling+1])+'<h2>'+esc(s[0])+'</h2></div><h3 class="project-subhead">어떤 마음일까요?</h3><div class="emotion-choices">'+[s[1],s[2]].map((x,i)=>'<button data-feeling="'+i+'" class="'+(feeling===i?'chosen':'')+'">'+emotionArt(x)+'<b>'+x+'</b></button>').join('')+'</div>'+(feeling!==null?'<h3 class="project-subhead">어떻게 도와줄까요?</h3><div class="feeling-actions">'+acts.map((x,i)=>'<button data-act="'+i+'" class="'+(act===i?'chosen':'')+'">'+x+'</button>').join('')+'</div>':'')+feedbackLine(msg)+(solved?'<div class="lab-actions"><button id="reset" class="lab-secondary">다른 선택</button><button id="finish" class="lab-primary">내 생각 기록하기</button></div>':'')+'</section>',back,prompt);
 app.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{scene=+b.dataset.scene;feeling=act=null;solved=false;msg="다른 이야기 속 마음을 살펴봐요.";render();});
 app.querySelectorAll('[data-feeling]').forEach(b=>b.onclick=()=>{feeling=+b.dataset.feeling;act=null;solved=false;msg="그렇게 느낄 수도 있어요. 이제 어떤 말을 하거나 행동할까?";render();});
 app.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{act=+b.dataset.act;solved=true;msg=s[4][act];labRecord("feelings",{scene,sceneText:s[0],mode,feeling:s[feeling+1],action:acts[act],actionIndex:act,effect:msg});render();labSpeak(msg,"success");});
 if($('#reset'))$('#reset').onclick=()=>{act=null;solved=false;msg="또 다른 도움을 생각해 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("feelings",back);
 };render();labSpeak(prompt,"feelings");
}
const STARPTS=[[16,25],[43,16],[83,28],[26,56],[64,53],[73,80],[40,82],[89,63],[12,83]];
function starPath(order,pts=STARPTS){return order.map(i=>pts[i].join(",")).join(" ");}
const STARPTS_B=[[52,12],[14,36],[84,34],[37,48],[69,64],[16,78],[47,88],[88,82],[9,12]];
function starsProject(back,mode=0){
 const pts=(mode?STARPTS_B:STARPTS).slice(0,S.age===3?5:S.age===4?7:9);let order=[],rotation=0,solved=false,msg="별을 누르는 순서대로 선이 이어져요.";
 const prompt="별을 이어 나만의 별자리를 만들어요. 돌려 보면 다른 모양이 될까요?";
 const render=()=>{projectFrame("stars",'<section class="lab-playcard"><div class="star-stage"><svg viewBox="0 0 100 100" aria-label="별자리 선"><g transform="rotate('+rotation+' 50 50)"><polyline points="'+starPath(order,pts)+'" fill="none" stroke="#f9dc8b" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'+pts.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.7" fill="'+(order.includes(i)?"#fff5c2":"#c7ced4")+'"/>').join('')+'</g></svg><div class="star-taps" style="transform:rotate('+rotation+'deg)">'+pts.map((p,i)=>'<button style="left:'+p[0]+'%;top:'+p[1]+'%" data-star="'+i+'" aria-label="'+(i+1)+'번째 별">'+(order.includes(i)?"✦":"✧")+'</button>').join('')+'</div></div><div class="lab-actions"><button class="lab-secondary" id="undo">↶ 한 별 취소</button><button class="lab-secondary" id="rotate">↻ 돌려 보기</button></div>'+feedbackLine(msg)+actionRow("별자리 완성","새 별자리",solved)+'</section>',back,prompt);
 app.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{const v=+b.dataset.star;if(order.at(-1)!==v&&order.length<18){order.push(v);solved=false;render();}});
 $('#undo').onclick=()=>{order.pop();solved=false;render();};$('#rotate').onclick=()=>{rotation=(rotation+90)%360;render();};
 $('#try').onclick=()=>{if(new Set(order).size<2){msg="별을 두 개 이상 연결해 봐요.";render();return;}solved=true;labRecord("stars",{order:[...order],rotation,count:pts.length,points:pts,mode});msg="별자리가 완성됐어! 제목을 무엇으로 할까?";render();labSpeak(msg,"success");};$('#reset').onclick=()=>{order=[];rotation=0;solved=false;msg="또 다른 별자리를 만들어 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("stars",back);
 };render();labSpeak(prompt,"stars");
}
const INITIALS=[["ㄱ",0,"기역"],["ㄴ",2,"니은"],["ㅁ",6,"미음"],["ㅂ",7,"비읍"],["ㅅ",9,"시옷"],["ㅇ",11,"이응"]];
const VOWELS=[["ㅏ",0,"아"],["ㅗ",8,"오"],["ㅜ",13,"우"],["ㅣ",20,"이"]];
function joinSyllable(c,v){return String.fromCharCode(0xAC00+(c*21+v)*28);}
const LETTER_WORDS={"가":["bag","가방"],"나":["tree","나무"],"모":["hat","모자"],"바":["wheel","바퀴"],"사":["apple","사과"],"오":["duck","오리"],"우":["milk","우유"],"고":["cat","고양이"],"비":["rain","비"],"소":["cow","소"],"시":["clock","시계"],"구":["cloud","구름"],"보":["boat","보트"]};
function lettersProject(back,mode=0){
 let ci=0,vi=0,solved=false,changed=new Set(),msg="소리 블록을 골라서 합쳐 볼까요?";
 const cs=(mode?[INITIALS[3],INITIALS[4],INITIALS[5],INITIALS[0],INITIALS[1],INITIALS[2]]:INITIALS).slice(0,S.age===3?3:S.age===4?5:6),vs=(mode?[VOWELS[1],VOWELS[2],VOWELS[3],VOWELS[0]]:VOWELS).slice(0,S.age===3?(mode?2:1):S.age===4?3:4);
 const prompt="자음과 모음 조각을 골라 함께 눌러 봐요. 소리가 어떻게 바뀌는지 들어요.";
 const render=()=>{const syllable=joinSyllable(cs[ci][1],vs[vi][1]),word=LETTER_WORDS[syllable];projectFrame("letters",'<section class="lab-playcard"><div class="letter-combine"><div>'+cs[ci][0]+'</div><b>＋</b><div>'+vs[vi][0]+'</div><b>→</b><div class="joined">'+(solved?syllable:"?")+'</div></div><h3 class="project-subhead">첫 번째 조각</h3><div class="letter-choices">'+cs.map((x,i)=>'<button data-con="'+i+'" class="'+(ci===i?'chosen':'')+'">'+x[0]+'</button>').join('')+'</div><h3 class="project-subhead">두 번째 조각</h3><div class="letter-choices">'+vs.map((x,i)=>'<button data-vowel="'+i+'" class="'+(vi===i?'chosen':'')+'">'+x[0]+'</button>').join('')+'</div>'+(solved&&word?'<div class="word-discovery">'+pic(word[0])+'<div><b>'+word[1]+'</b><small>같은 첫소리 만나기</small></div></div>':'')+feedbackLine(msg)+actionRow("소리 합쳐 보기","다른 소리",solved)+'</section>',back,prompt);
 app.querySelectorAll('[data-con]').forEach(b=>b.onclick=()=>{ci=+b.dataset.con;solved=false;render();ko(cs[ci][2]);});
 app.querySelectorAll('[data-vowel]').forEach(b=>b.onclick=()=>{vi=+b.dataset.vowel;solved=false;render();ko(vs[vi][2]);});
 $('#try').onclick=()=>{solved=true;changed.add(syllable);labRecord("letters",{syllable,initial:cs[ci][0],vowel:vs[vi][0],mode,variants:changed.size,word:word?.[1]||""});msg="두 조각이 만나 "+syllable+" 소리가 됐어요. 또 다른 조각을 골라 봐요!";render();say([[syllable,K],...(word?[[word[1],K]]:[])]);};
 $('#reset').onclick=()=>{ci=(ci+1)%cs.length;vi=0;solved=false;msg="새로운 조각을 골라 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("letters",back);
 };render();labSpeak(prompt,"letters");
}
const TREASURES=[["red","star","#c8634b"],["blue","fish","#527fb9"],["yellow","key","#e2ad3d"],["green","leaf","#528b71"],["red","flower","#c8634b"],["blue","star","#527fb9"]];
function treasureIcon(kind,color){const line="#4b665d",shape={star:pa("M50 6L62 36L95 39L70 61L78 94L50 75L22 94L30 61L5 39L38 36Z",color,line,1.5),fish:el(43,50,29,25,color)+pa("M66 50L92 28V73Z",color)+ci(29,45,3,line)+pa("M21 57Q35 66 48 55","none","#fff5dd",2),key:ci(33,25,20,color)+ci(33,25,8,"#fff9e8")+re(30,43,13,47,color,5)+re(39,76,23,11,color,4)+re(39,61,18,10,color,4),leaf:pa("M15 85Q15 15 88 10Q95 74 40 86Z",color)+pa("M20 85L69 28M40 65L29 39M51 53L75 47","none",line,2.4),flower:[0,60,120,180,240,300].map(a=>el(50+24*Math.cos(a*Math.PI/180),50+24*Math.sin(a*Math.PI/180),17,17,color)).join("")+ci(50,50,13,"#e4b54a")};return svg("0 0 100 100",shape[kind]||shape.star);}
function treasureProject(back,mode=0){
 const size=S.age===3?(mode?4:3):S.age===4?4:6,items=(mode?[TREASURES[5],TREASURES[0],TREASURES[3],TREASURES[4],TREASURES[1],TREASURES[2]]:TREASURES).slice(0,size);let target=mode?1:0,picked=null,slots=[],solved=false,role=false,msg="영어 단서를 듣고 보물을 골라 주세요.";
 const prompt="색깔과 물건의 영어 소리를 들으며 보물을 찾아요. 나중에는 내가 단서를 정해요.";
 const sayTarget=()=>say([[items[target][0],E],[items[target][1],E]]);
 const render=()=>{const q=items[target];
 projectFrame("treasure",'<section class="lab-playcard"><div class="treasure-clue"><span>영어 단서</span><button id="hearClue">'+ic(I.spk)+'</button><b>'+q[0]+' '+q[1]+'</b></div><div class="treasure-grid">'+items.map((x,i)=>'<button data-treasure="'+i+'" class="'+(picked===i?'chosen':'')+'" aria-label="'+x[0]+' '+x[1]+'">'+treasureIcon(x[1],x[2])+'</button>').join('')+'</div>'+(picked===target?'<div class="treasure-places"><button data-place="island">섬</button><button data-place="harbor">항구</button><button data-place="camp">캠프</button></div>':'')+'<div class="treasure-chest">'+slots.map(x=>'<div>'+treasureIcon(items[x.i][1],items[x.i][2])+'<small>'+({island:"섬",harbor:"항구",camp:"캠프"})[x.place]+'</small></div>').join('')+'</div>'+feedbackLine(msg)+'<div class="lab-actions"><button class="lab-secondary" id="role">'+(role?"다음 단서":"내가 단서 정하기")+'</button>'+(solved?'<button class="lab-primary" id="finish">내 보물 기록하기</button>':'')+'</div></section>',back,prompt);
 app.querySelectorAll('[data-treasure]').forEach(b=>b.onclick=()=>{const i=+b.dataset.treasure;if(role){target=i;picked=null;role=false;msg="내가 고른 영어 단서야. 친구에게 들려줘요.";render();sayTarget();return;}picked=i;if(i===target){msg="맞는 보물을 찾았어! 어디에 놓을까?";}else{msg="색깔과 물건을 다시 들어 봐요.";}render();sayTarget();});
 app.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{if(picked!==target)return;slots.push({i:picked,place:b.dataset.place});slots=slots.slice(-8);labRecord("treasure",{mode,items:slots.map(x=>({color:items[x.i][0],toy:items[x.i][1],place:x.place}))});solved=true;picked=null;target=(target+1)%items.length;msg="보물을 놓았어요! 새 단서도 들어 봐요.";render();labSpeak(msg,"success");});
 $('#hearClue').onclick=sayTarget;$('#role').onclick=()=>{if(role){target=(target+1)%items.length;role=false;sayTarget();}else{role=true;msg="아무 보물을 골라 나만의 영어 단서를 만들어요.";}render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("treasure",back);
 };render();sayTarget();
}
function windDistance(sail,wind,weight){return Math.max(1,Math.min(9,Math.round((sail+1)*(wind+1)/(weight+1)*2)));}
function windProject(back,mode=0){
 let sail=0,wind=0,weight=0,position=0,results=[],solved=false,running=false,version=0,msg="돛의 크기와 바람을 바꿔 배가 얼마나 움직이는지 살펴봐요.";
 const max=S.age===3?2:3,target=S.age===3?4:6;
 const prompt="바람을 타는 장난감 배를 시험해요. 이 놀이는 이해를 돕는 단순한 모형이고 실제 배를 예측하지 않아요.";
 const choices=(key,title,values,cur)=>'<div class="wind-option"><b>'+title+'</b>'+values.slice(0,max).map((x,i)=>'<button data-'+key+'="'+i+'" class="'+(cur===i?'chosen':'')+'" '+(running?'disabled':'')+'>'+x+'</button>').join('')+'</div>';
 const render=()=>{projectFrame("wind",'<section class="lab-playcard"><div class="wind-track">'+(mode?'<div class="wind-target" style="--goal:'+target+'"><span>목표</span></div>':"")+'<div class="wind-lines">'+Array.from({length:10},(_,i)=>'<i class="'+(i<=position?'past':'')+'"></i>').join('')+'</div><div class="wind-boat" style="--pos:'+position+'">'+svg("0 0 100 100",pa("M10 73H90L73 92H27Z","#d1884f")+re(47,10,5,62,"#685c42",2)+pa("M44 "+(46-sail*15)+"L"+(22-sail*7)+" 68H44Z","#f4df9d"))+'</div></div>'+choices("sail","돛",["작게","보통","크게"],sail)+choices("wind","바람",["살랑","솔솔","쌩쌩"],wind)+choices("weight","짐",["가벼움","보통","무거움"],weight)+'<div class="wind-history">'+results.slice(-4).map(r=>'<span>돛 '+(r.sail+1)+' · 바람 '+(r.wind+1)+' · 짐 '+(r.weight+1)+' → '+r.distance+'칸</span>').join('')+'</div>'+feedbackLine(msg)+actionRow(running?"실험 중":"배 출발!", "다른 조건",solved&&!running)+'</section>',()=>{version++;back();},prompt);
 for(const k of ["sail","wind","weight"])app.querySelectorAll("[data-"+k+"]").forEach(b=>b.onclick=()=>{if(running)return;const v=+b.dataset[k];if(k==="sail")sail=v;if(k==="wind")wind=v;if(k==="weight")weight=v;position=0;solved=false;render();});
 $('#try').onclick=()=>{if(running)return;running=true;position=0;solved=false;const d=windDistance(sail,wind,weight),v=++version;function step(){if(v!==version)return;position++;render();if(position<d)setTimeout(step,180);else{running=false;solved=true;const r={sail,wind,weight,distance:d,mode,target:mode?target:null};results.push(r);labRecord("wind",{...r,results:results.slice(-6)});msg=mode?d+"칸 움직였어요. "+(d===target?"목표 부표에 도착했어!":d<target?"목표까지 "+(target-d)+"칸 남았어요.":"목표보다 "+(d-target)+"칸 더 갔어요.")+" 한 가지 조건을 바꿔 볼까?":d+"칸 움직였어요. 한 가지 조건만 바꾸면 어떻게 될까요?";render();labSpeak(msg,"success");}}step();};
 $('#reset').onclick=()=>{version++;running=false;position=0;solved=false;msg="한 가지 조건을 바꿔 다시 시험해 봐요.";render();};if($('#finish'))$('#finish').onclick=()=>projectReflect("wind",back);
 };render();labSpeak(prompt,"wind");
}
function resultSummary(r){
 const m=getProject(r.id);if(!m)return "놀이 경험";
 switch(r.id){case"bridge":return "길 "+(r.path?.length||0)+"칸 · 시도 "+(r.attempts||1)+"번";case"share":return(r.counts||[]).join(" + ")+"개로 나누기";case"story":return r.story||"이야기 조합";case"english":return r.phrase||"영어 표현";case"pattern":return(r.unit||[]).map(i=>FLOWERS[i]?.[2]).join(" · ")+" 반복";case"invent":return r.goal+" · 부품 "+r.parts+"개";case"shelter":return "기둥 "+r.heights?.join(" / ")+"개";case"feelings":return r.feeling+" : "+r.action;case"stars":return "별 "+new Set(r.order||[]).size+"개 연결";case"letters":return r.initial+" + "+r.vowel+" → "+r.syllable;case"treasure":return(r.items||[]).map(x=>x.color+" "+x.toy).join(", ");case"wind":return "돛 "+(r.sail+1)+" / 바람 "+(r.wind+1)+" / 짐 "+(r.weight+1)+" → "+r.distance+"칸";default:return "놀이 경험";}
}
function feelingThumbnail(r){
 const t=r.action||'',question=/물어|말해|말하/.test(t),wait=/기다|차례/.test(t),adult=/어른/.test(t);
 const actionArt=question?svg('0 0 100 100',pa('M8 13H92V72H55L37 92L39 72H8Z','#F6D18B','#9E8558',3)+'<text x="50" y="57" text-anchor="middle" font-family="Big" font-size="48" fill="#9E704A">?</text>'):wait?pic('clock'):adult?svg('0 0 100 100',ci(50,22,17,'#D5A26D')+pa('M15 92V66Q15 42 50 42Q85 42 85 66V92Z','#78A68B')):worldSprite('tteum');
 return '<div class="mini-feeling"><div>'+emotionArt(r.feeling)+'</div><b>＋</b><div>'+actionArt+'</div><small>'+esc(t)+'</small></div>';
}
function projectThumbnail(r){
 switch(r.id){
 case "bridge":return '<div class="mini-path">'+Array.from({length:15},(_,i)=>'<i class="'+(i%5===0||i%5===4?'bank':r.tiles?.includes(i)?'built':'')+'"></i>').join('')+'</div>';
 case "share":return '<div class="mini-share">'+(r.counts||[]).map(n=>'<div><span>'+n+'</span>'+Array.from({length:n},()=>pic(r.fruit||"apple")).join("")+'</div>').join("")+'</div>';
 case "story":return '<div class="mini-story">'+(r.choices||[]).slice(0,3).map(id=>castOrPic(id)).join("")+'</div>';
 case "english":return '<div class="mini-toy">'+colorToy(r.toy,LAB_COLORS.find(c=>c[0]===r.color)?.[2]||"#d66c43")+'</div>';
 case "pattern":return '<div class="mini-pattern">'+[...(r.unit||[]),...(r.unit||[])].map(i=>'<i class="j-shape '+FLOWERS[i][1]+'" style="--tone:'+FLOWERS[i][0]+'"></i>').join("")+'</div>';
 case "invent":return '<div class="mini-invent" style="--n:'+r.n+'">'+(r.layout||[]).map(p=>'<i>'+(p?'<span style="transform:rotate('+p.rotation+'deg)">'+partSVG(PARTS[p.id][0],PARTS[p.id][2])+'</span>':'')+'</i>').join("")+'</div>';
 case "shelter":{const h=Math.min(5,r.heights?.[0]||1),y=84-h*12;return '<div class="mini-house">'+svg("0 0 100 100",pa("M10 "+y+"L50 "+(y-14)+"L90 "+y+"Z","#d88f57")+re(16,y,14,84-y,"#bf9568",2)+re(70,y,14,84-y,"#bf9568",2)+re(10,84,80,5,"#a8bf91"))+'</div>';}
 case "feelings":return feelingThumbnail(r);
 case "stars":return '<div class="mini-stars">'+svg("0 0 100 100",'<g transform="rotate('+(r.rotation||0)+' 50 50)"><polyline points="'+starPath(r.order||[],r.points||STARPTS)+'" fill="none" stroke="#f3cf73" stroke-width="2.8" stroke-linejoin="round"/>'+(r.points||STARPTS).slice(0,r.count||5).map(p=>ci(p[0],p[1],2.5,"#fff3b7")).join("")+'</g>')+'</div>';
 case "letters":return '<div class="mini-letter">'+esc(r.syllable)+'</div>';
 case "treasure":return '<div class="mini-story">'+(r.items||[]).slice(-3).map(x=>treasureIcon(x.toy,TREASURES.find(t=>t[0]===x.color&&t[1]===x.toy)?.[2]||"#cf794b")).join("")+'</div>';
 case "wind":return '<div class="mini-wind">'+(r.results||[r]).slice(-4).map(x=>'<i style="height:'+x.distance*10+'%"></i>').join("")+'</div>';
 default:return seedPose("proud");
 }
}
function projectGallery(back=projectIndex){
 const rs=S.labRecords||[];
 show('<main class="page project-page">'+labHeader("나의 발견 전시회")+'<div class="project-lead" style="--cover:url('+projectArt("exhibit")+')"><div><span>나만의 시도와 발견</span><h2>내 생각이<br>쌓여 가요</h2><p>'+rs.length+'번의 실제 놀이 기록</p></div>'+seedPose("proud")+'</div>'+(!rs.length?'<p class="lab-note">모험을 마치면 내 작품과 시도가 여기에 기록돼요.</p>':'<div class="gallery-list">'+rs.slice(0,30).map((r,i)=>'<article class="gallery-card"><div class="gallery-thumbnail">'+projectThumbnail(r)+'</div><div><small>'+esc(getProject(r.id)?.domain||"창의 놀이")+' · 만 '+r.age+'세</small><h3>'+esc(getProject(r.id)?.name||r.id)+'</h3><p>'+esc(resultSummary(r))+'</p><span>'+new Date(r.time).toLocaleDateString("ko-KR")+'</span></div></article>').join('')+'</div>')+'<button id="more" class="lab-primary wide">다른 모험 찾기</button></main>');$('#home').onclick=back;$('#hear').onclick=()=>labSpeak("좋아!","success");$('#more').onclick=projectIndex;
}
function projectParentReport(){
 const age=S.age,rs=S.labRecords||[],notes=S.projectNotes||={},progress=projectProgress();
 show('<main class="page project-page">'+labHeader("프로젝트 성장 기록")+'<section class="project-brief"><small>보호자 전용 · 만 '+age+'세</small><h2>'+progress.filter(x=>x.done).length+' / 12 프로젝트 경험</h2><p>아이의 선택과 시도에서 나온 실제 기록입니다. 점수, 발달 진단 또는 또래 비교는 제공하지 않아요.</p><button id="exportProject" class="lab-primary">기록 파일로 보관</button></section><div class="parent-project-list">'+JOURNEY.map(m=>{const records=rs.filter(r=>r.id===m.id&&r.age===age),last=records[0],key=age+"-"+m.id;return '<article class="parent-project"><div class="gallery-thumbnail">'+(last?projectThumbnail(last):'<img src="'+projectArt(m.id)+'" alt="">')+'</div><div><small>'+m.domain+' · '+records.length+'회 기록</small><h3>'+esc(m.name)+'</h3><p>'+esc(last?resultSummary(last):"아직 이 연령에서 남긴 기록이 없어요.")+'</p><label>보호자 관찰<textarea data-project-note="'+key+'" maxlength="400" rows="2" placeholder="아이가 무엇을 선택하고 말했는지 기록해요.">'+esc(notes[key]||"")+'</textarea></label><strong>실제 생활 놀이</strong><p>'+esc(m.offline)+'</p></div></article>';}).join('')+'</div></main>');
 $('#home').onclick=adult;$('#hear').onclick=()=>labSpeak("좋아!","success");
 app.querySelectorAll('[data-project-note]').forEach(e=>e.oninput=()=>{S.projectNotes=S.projectNotes||{};S.projectNotes[e.dataset.projectNote]=e.value;save();});
 $('#exportProject').onclick=()=>{const blob=new Blob([JSON.stringify({version:7,age:S.age,records:S.labRecords,observations:S.projectNotes,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="우리집놀이터-프로젝트-기록.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);};
}
