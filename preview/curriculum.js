'use strict';
// Independent original home play curriculum, age bands are suggestions not tests.
const MASCOTS={rabbit:'루루',bear:'모모',duck:'피피',snail:'토토',pig:'포포',fox:'미미'};
function mascotHtml(id){const k=MASCOTS[id]?id:'rabbit';return '<img class="mascot" src="assets/'+k+'.webp" alt="'+MASCOTS[k]+'">';}
const THEMES=[
['감정 탐험','사회관계 · 의사소통','rabbit','인형, 거울',
 ['토끼가 속상해요. 어떤 표정을 지을까요?','거울을 보고 웃는 얼굴, 속상한 얼굴을 만들어 봐요.','토끼에게 어떤 말을 해 주고 싶어요?'],
 ['친구가 장난감을 못 찾아 속상해요.','인형을 움직이며 친구를 도울 방법을 두 가지 생각해 봐요.','어떤 방법이 친구에게 좋을까요? 왜요?'],
 ['두 친구가 같은 장난감을 원해요.','인형으로 두 사람의 마음을 표현하고 해결 방법을 찾아 봐요.','서로 기분이 좋아질 약속을 설명해 봐요.']],
['우리 집 모양','자연탐구 · 예술경험','bear','종이, 굵은 색연필',
 ['집 안에는 동그라미가 숨어 있어요.','안전한 물건에서 동그라미, 네모를 찾아 손으로 따라 그려요.','어떤 모양을 발견했어요?'],
 ['친구가 모양 가게를 열어요.','집에서 모양이 다른 물건을 세 가지 찾아 나눠요.','어떻게 나눴는지 말해 봐요.'],
 ['모양 세 개로 새 집을 설계해요.','종이에 서로 다른 모양을 조합해 집을 그리고 이름을 붙여요.','그 모양을 어디에 쓰면 좋을까요?']],
['소풍 도시락','자연탐구 · 건강','duck','접시, 큰 블록 또는 과일',
 ['친구 둘이 소풍을 가요.','접시 두 개에 큰 블록을 하나씩 놓고 같이 세어 봐요.','친구마다 하나씩 받았나요?'],
 ['소풍 손님이 세 명이에요.','큰 블록 여섯 개를 접시 세 개에 똑같이 나누어 봐요.','한 접시에 몇 개가 있나요?'],
 ['손님 다섯 명이 왔는데 간식은 여덟 개예요.','큰 블록으로 모두 하나씩 받고 나머지를 어떻게 나눌지 생각해요.','공평하게 나누는 방법을 설명해 봐요.']],
['동물의 발자국','신체운동 · 자연탐구','snail','넓고 안전한 바닥',
 ['토끼와 달팽이는 다르게 움직여요.','안전한 곳에서 토끼처럼 짧게 뛰고 달팽이처럼 천천히 걸어요.','어떤 움직임이 재미있었어요?'],
 ['동물 친구가 자기 집을 찾아요.','발걸음 세 가지를 정해 순서대로 움직여 봐요.','친구에게 내 순서를 알려 줘요.'],
 ['우리만의 동물 길을 만들어요.','바닥에 종이 세 장을 놓고 걷기, 멈추기, 방향 바꾸기 규칙을 만들어요.','다른 사람이 따라갈 수 있게 설명해요.']],
['색깔 연구소','예술경험 · 자연탐구','pig','색연필, 종이',
 ['포포는 색깔을 모으고 있어요.','좋아하는 색 두 가지를 고르고 종이에 자유롭게 그려요.','무슨 색을 골랐어요?'],
 ['색 두 가지가 만나면 어떨까요?','색연필을 겹쳐 칠하며 변하는 모습을 관찰해요.','어느 부분이 달라졌나요?'],
 ['색으로 날씨를 표현해 볼까요?','맑은 날, 비 오는 날, 바람 부는 날을 다른 색과 선으로 그려요.','왜 그 색과 선을 골랐는지 말해 봐요.']],
['영어 소리 탐정','영어 · 의사소통','duck','공, 종이, 색연필',
 ['Ball! 공을 찾아 볼까요?','공을 찾아 굴려 보고, 공처럼 생긴 다른 것을 찾아요.','Ball이라고 말하거나 공을 가리켜 봐요.'],
 ['A big ball, a small ball!','크고 작은 공을 그리고 색을 마음대로 골라요.','Big, small 중 알맞은 낱말을 말하며 그림을 설명해요.'],
 ['나만의 영어 장난감 가게를 열어요!','크기와 색이 다른 공 세 개를 그려 가게를 꾸며요.','A big ball, a small ball 같은 표현으로 친구에게 원하는 공을 소개해 봐요.']],
['정리 가게','자연탐구 · 사회관계','bear','장난감 4~8개',
 ['장난감 친구들이 집에 가고 싶대요.','큰 장난감과 작은 장난감을 따로 정리해요.','어디에 어떤 것을 넣었어요?'],
 ['장난감을 찾기 쉽게 정리해요.','색 또는 종류 중 한 기준을 정해서 장난감을 분류해요.','다른 기준도 생각해 볼까요?'],
 ['새로운 정리 규칙을 만들어요.','두 기준으로 분류하고 그림 이름표를 그려 붙여요.','가족에게 정리 규칙을 알려 줘요.']],
['길 만들기','자연탐구 · 신체운동','fox','큰 블록, 종이',
 ['달팽이가 꽃밭에 가고 싶어요.','종이 한 장을 길로 놓고 장난감 친구를 건너게 해요.','어디로 가는 길이에요?'],
 ['길에 웅덩이가 생겼어요.','블록을 장애물로 놓고 돌아가는 안전한 길을 두 가지 찾아요.','어느 길이 더 짧았나요?'],
 ['친구에게 길 안내를 부탁받았어요.','시작점과 끝점을 놓고 화살표를 그려요. 다른 사람이 따라가 보게 해요.','잘못된 부분을 어떻게 고쳤나요?']],
['작은 이야기극','의사소통 · 예술경험','pig','인형 두 개',
 ['두 인형이 만났어요.','인형으로 서로 인사하는 놀이를 해요.','인형이 무슨 말을 했어요?'],
 ['인형 친구가 길을 잃었어요.','처음, 중간, 마지막에 무슨 일이 일어났는지 역할놀이해요.','이야기를 처음부터 다시 말해 봐요.'],
 ['이야기 결말을 바꿀 수 있어요.','인형으로 같은 시작에서 두 가지 다른 결말을 연기해요.','어느 결말이 마음에 들고 왜 그런가요?']],
['날씨 관찰대','자연탐구 · 의사소통','duck','창문, 종이, 색연필',
 ['창밖에는 어떤 날씨가 있을까요?','실내에서 하늘을 보고 햇빛, 구름, 비 중 하나를 표현해요.','오늘 날씨는 어때요?'],
 ['날씨에 맞는 물건을 골라요.','오늘 날씨를 그림으로 그리고 우산, 모자 등 필요한 물건을 찾아요.','왜 그 물건이 필요할까요?'],
 ['하늘의 변화를 알아봐요.','오늘과 다음 날 하늘을 그림으로 기록하고 비교해요.','무엇이 같고 무엇이 달라졌나요?']],
['함께하는 약속','사회관계 · 신체운동·건강','rabbit','인형, 비누와 물(보호자 동반)',
 ['놀기 전에 손을 깨끗하게 해요.','어른과 함께 비누로 손을 씻어요.','다음에는 무엇을 해요?'],
 ['친구와 놀 때 필요한 약속을 생각해요.','인형으로 기다리기, 차례 지키기, 부탁하기를 연습해요.','어떤 약속이 편안했나요?'],
 ['모두가 즐거운 놀이터를 만들어요.','가족과 안전하고 모두가 함께 할 수 있는 놀이 규칙 세 가지를 만들어요.','어떤 규칙을 바꾸면 더 좋을까요?']],
['나의 발명 전시회','예술경험 · 자연탐구 · 의사소통','fox','종이, 큰 블록, 색연필',
 ['내가 만든 것을 보여 줘요.','자유롭게 블록을 쌓거나 그림을 그리고 이름을 붙여요.','무엇을 만들었나요?'],
 ['친구를 위한 발명품을 만들어요.','친구가 겪는 작은 문제를 골라 그림이나 블록으로 해결 방법을 표현해요.','어떻게 도움이 될까요?'],
 ['우리 집 발명품을 발표해요.','문제, 해결 방법, 다시 바꾸고 싶은 점을 그림이나 모형으로 표현해요.','처음 생각에서 무엇이 달라졌나요?']]
];
function missionList(){const age=Math.min(5,Math.max(3,Number(S.age)||3));return THEMES.map((t,i)=>({id:age+'-'+i,i,age,title:t[0],domain:t[1],pal:t[2],host:HOME_CAST[i],stuff:t[3],steps:t[age+1]}));}
function missionMap(){
 const ms=missionList(),n=ms.filter(m=>S.missionDone[m.id]).length;
 show('<main class="page mission-page"><div class="bar"><button class="rb" id="home">'+ic(I.home,1)+'</button><h2>우리 집 탐험대</h2><span class="rb ghost"></span></div><div class="mission-top">'+castPortrait('tteum')+'<div><small>만 '+S.age+'세 추천 · 12주</small><h2>세상을 발견하는 열두 가지 놀이</h2><p>보고, 직접 해 보고, 내 생각을 이야기하자!</p><b>'+n+' / 12 탐험 경험</b></div></div><p class="note">원하는 주제를 자유롭게 선택해요. 어른과 함께 실제 물건으로 놀이하는 과정이며, 정답이나 발달 점수는 없어요.</p><div class="mission-grid">'+ms.map(m=>'<button class="mission-tile" data-m="'+m.i+'">'+castPortrait(m.host)+'<div><small>'+String(m.i+1).padStart(2,'0')+'주차 · '+esc(m.domain)+'</small><strong>'+esc(m.title)+'</strong><span>'+ (S.missionDone[m.id]?'다시 놀기 ✓':'함께 탐험하기')+'</span></div></button>').join('')+'</div></main>');
 $('#home').onclick=home;app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>missionPlay(ms[+b.dataset.m]));
}
function missionSpeak(m,step){if(m.i===5&&step===0)say([['A big ball.',E],['A small ball.',E],[m.steps[step],K]]);else ko(m.steps[step]);}
function missionPlay(m,back=missionMap){
 if(S.strict&&overTime()){bye();return;}
 let step=0;const titles=['이야기를 만나자','화면 밖으로 출발!','내 생각을 말해 볼까?'];
 const page=()=>{
  show('<main class="page mission-play"><div class="bar"><button class="rb" id="home">'+ic(I.back)+'</button><h2>'+esc(m.title)+'</h2><button class="rb" id="hear">'+ic(I.spk)+'</button></div><div class="mission-step"><div class="step-dots">'+[0,1,2].map(i=>'<i class="'+(step===i?'current':i<step?'done':'')+'"></i>').join('')+'</div>'+castPortrait(m.host)+'<small>'+titles[step]+'</small><h2>'+esc(m.steps[step])+'</h2>'+(step===1?'<div class="mission-supply"><strong>어른과 함께 준비해요</strong><p>'+esc(m.stuff)+'</p><span>화면은 잠시 내려놓고 직접 놀아요.</span></div>':step===2?'<p class="note">말, 몸짓, 그림 모두 좋아요. 아이가 말할 시간을 충분히 기다려 주세요.</p>':'')+'<button class="hero-start" id="next">'+(step===0?'함께 해 보기':step===1?'놀이하고 돌아왔어요':'이야기 나눴어요')+' '+ic(I.next)+'</button><button class="linkbtn" id="later">오늘은 여기까지</button></div></main>',step!==1);
 $('#home').onclick=back;$('#later').onclick=back;$('#hear').onclick=()=>missionSpeak(m,step);
 $('#next').onclick=()=>{if(step<2){step++;page();}else{const stamp=Date.now();S.missionDone[m.id]=stamp;S.missionEvents=[{age:m.age,index:m.i,time:stamp},...(S.missionEvents||[])].slice(0,150);log('mission','우리 집 탐험대 · '+m.title+' 놀이 경험을 기록했어요 (자가 선택).');back();}};
 missionSpeak(m,step);
 };page();
}

// Transfer learning: apply each existing subject to open-ended creation.
// Different age bands get different cognitive demands; no right or wrong answer.
const BRIDGES={
 ko:[
 ['오늘 만난 낱말로 그림을 만들어 볼까?','그 낱말이 들어가는 짧은 이야기를 그림으로 표현해 봐.','낱말을 두 가지 상황에 넣어 서로 다른 이야기를 만들어 봐.'],
 ['오늘 낱말을 닮은 것을 하나 떠올려 그려 봐.','그 낱말과 어울리는 새로운 친구를 만들고 이름을 지어 봐.','새로운 낱말을 만들어 그 뜻을 이야기로 설명해 봐.'],
 ['친구가 좋아할 물건을 그리고 이름을 말해 봐.','오늘 배운 말로 친구에게 작은 부탁을 해 보고 그림을 그려 봐.','같은 낱말로 시작하는 이야기에 두 가지 결말을 만들어 봐.']],
 en:[
 ['오늘 들은 영어 낱말을 그림으로 표현해 봐.','오늘 들은 영어 낱말 두 가지가 만나는 장면을 그려 봐.','오늘 들은 영어 낱말로 짧은 장면 두 개를 만들고 아는 말로 말해 봐.'],
 ['좋아하는 색과 영어 낱말을 골라 그려 봐.','색과 물건을 조합해 새로운 것을 그려 봐. 예를 들어 blue bear!','두 영어 낱말을 바꾸어 서로 다른 캐릭터를 만들어 보고 영어로 소개해 봐.'],
 ['영어 낱말 속 친구를 그려 봐.','친구가 무엇을 좋아할지 그림으로 표현하고 영어 낱말을 말해 봐.','친구에게 보여 줄 발명품을 그리고 아는 영어 낱말로 설명해 봐.']],
 num:[
 ['친구에게 줄 물건을 하나씩 그려 볼까?','오늘 만난 수를 다른 물건으로 표현해 봐.','같은 수를 두 가지 다른 묶음으로 나타내고 어떻게 같은지 설명해 봐.'],
 ['좋아하는 모양을 이어서 새로운 그림을 그려 봐.','두 모양을 번갈아 놓아서 나만의 규칙을 그려 봐.','새로운 규칙을 두 가지 만들고 다음 모양을 친구에게 물어 봐.'],
 ['친구 두 명에게 나누어 줄 간식을 그려 봐.','여섯 개의 점을 두 친구에게 나누는 방법을 그려 봐.','여섯 개의 점을 두 묶음으로 만드는 다른 방법을 두 가지 그려 봐.']],
 seq:[
 ['버스가 가고 싶은 곳을 그리고 길을 만들어 줘.','버스가 갈 수 있는 길을 두 가지 생각하고 화살표로 그려 봐.','같은 목적지까지 가는 두 경로를 비교하고 더 적은 화살표로 가는 길을 찾아 봐.'],
 ['친구가 만날 장애물을 그리고 피하는 길을 생각해 봐.','장애물을 하나 더 넣고 길을 새로 계획해 봐.','일부러 틀린 길을 만들고 어디를 바꾸면 되는지 표시해 봐.'],
 ['친구에게 한 걸음씩 가는 방법을 알려 줘.','나만의 화살표 규칙을 만들고 가족에게 따라 해 보라고 해 봐.','반복되는 움직임을 하나의 규칙으로 줄여서 그림으로 설명해 봐.']]
};
function creativeBridge(sub,idx,fr,done){
 const prompt=BRIDGES[sub][idx%3][Math.min(2,Math.max(0,S.age-3))],pal=SUBJECT_CAST[sub]||'tteum';
 show('<main class="page mission-play"><div class="bar"><button id="home" class="rb">'+ic(I.back)+'</button><h2>생각을 더해요</h2><button id="hear" class="rb">'+ic(I.spk)+'</button></div><div class="mission-step">'+castPortrait(pal)+'<small>창의력 확장 · '+esc(ROOM[sub].short)+'</small><h2>'+esc(prompt)+'</h2><p class="note">정답은 없어요. 그림과 말로 나만의 생각을 표현해요.</p><button class="lab-primary" id="openLabBridge">직접 생각 실험하기</button><button class="hero-start" id="draw">내 생각 그리기 '+ic(I.next)+'</button>'+(sub==='seq'?'<button class="linkbtn" id="freeCode">미미의 자유 코딩</button>':'')+'<button class="linkbtn" id="later">다음에 할래요</button></div></main>',true);
 $('#home').onclick=()=>map(sub);$('#later').onclick=()=>done();$('#hear').onclick=()=>ko(prompt);ko(prompt);
 $('#openLabBridge').onclick=()=>openLab(({ko:'story',en:'english',num:'share',seq:'bridge'})[sub],done);
 if($('#freeCode'))$('#freeCode').onclick=()=>codingStudio(done);
 $('#draw').onclick=()=>make({sub,idx,fr,step:0,total:1,done}, {name:ROOM[sub].short+' · '+SUBJ[sub].lessons[idx].t,title:"나만의 생각",rounds:[prompt]});
}
function missionReport(){
 const age=S.age,list=missionList(),n=list.filter(m=>S.missionDone[m.id]).length;
 show('<main class="page mission-page"><div class="bar"><button class="rb" id="home">'+ic(I.back)+'</button><h2>창의력 성장 기록</h2><span class="rb ghost"></span></div><div class="mission-top">'+castPortrait('pogae')+'<div><small>만 '+age+'세 · 보호자 기록</small><h2>'+n+' / 12가지 탐험</h2><p>아이가 실제로 보여준 행동을 기록해요.</p></div></div><div class="lab-report"><h3>화면 속 생각 실험</h3>'+(S.labRecords||[]).slice(0,10).map(r=>'<p>'+esc(getProject(r.id)?.name||r.id)+' · '+esc(resultSummary(r))+'</p>').join('')+'</div><p class="note">정답률이나 창의력 점수 대신 구체적인 관찰을 남겨 주세요. 관찰하지 않은 항목은 비워도 좋아요.</p><div class="field">'+list.map(m=>{const note=S.creativeNotes[m.id]||{};return '<section class="observation"><h3>'+esc(m.title)+' '+(S.missionDone[m.id]?'✓':'')+'</h3><p>'+esc(m.domain)+'</p><div class="obs-tags">'+['스스로 시작함','여러 방법을 떠올림','다른 관점으로 바꿈','생각을 설명함','다시 시도함'].map(t=>'<label><input type="checkbox" data-mid="'+m.id+'" data-tag="'+t+'" '+((note.tags||[]).includes(t)?'checked':'')+'>'+t+'</label>').join('')+'</div><textarea data-note="'+m.id+'" maxlength="350" rows="2" placeholder="아이의 실제 말이나 행동을 남겨 주세요.">'+esc(note.text||'')+'</textarea></section>';}).join('')+'</div><p class="note">모든 기록은 이 기기에만 저장됩니다. 작품과 녹음은 보물 상자에서 확인할 수 있어요.</p></main>');
 $('#home').onclick=adult;
 app.querySelectorAll('[data-tag]').forEach(el=>el.onchange=()=>{const k=el.dataset.mid,n=S.creativeNotes[k]||={tags:[],text:''};n.tags=n.tags||[];n.tags=el.checked?[...new Set([...n.tags,el.dataset.tag])]:n.tags.filter(t=>t!==el.dataset.tag);save();});
 app.querySelectorAll('[data-note]').forEach(el=>el.oninput=()=>{const k=el.dataset.note,n=S.creativeNotes[k]||={tags:[],text:''};n.text=el.value;save();});
}

// Open-ended coding sandbox: design a destination, sequence, observe, and debug.
function traceCode(n,commands,target){
 let pos=0,path=[0];for(let i=0;i<commands.length;i++){const r=Math.floor(pos/n),c=pos%n,[dy,dx]={R:[0,1],L:[0,-1],U:[-1,0],D:[1,0]}[commands[i]];if(r+dy<0||r+dy>=n||c+dx<0||c+dx>=n)return {path,error:i,arrived:false};pos=(r+dy)*n+c+dx;path.push(pos);}return {path,error:-1,arrived:pos===target};
}
function codingStudio(back){
 if(S.strict&&overTime()){bye();return;}
 const n=S.age===3?3:S.age===4?4:5,arrows={R:'→',L:'←',U:'↑',D:'↓'};let goal=n*n-1,code=[],path=[],msg='도착하고 싶은 칸을 골라 봐!',running=false,token=0;
 function draw(){
 show('<main class="page coding-studio" data-stable-scroll="coding-studio"><div class="bar"><button class="rb" id="home">'+ic(I.back)+'</button><h2>잇이의 길 만들기</h2><button class="rb" id="hear">'+ic(I.spk)+'</button></div><p class="note">목적지를 고르고 화살표를 순서대로 놓아요. 다른 길도 만들어 봐요.</p><div class="coding-grid" style="--n:'+n+'">'+Array.from({length:n*n},(_,i)=>'<button data-cell="'+i+'" aria-label="'+(i===0?'출발':i===goal?'목적지':(i+1)+'번 칸')+'" class="'+(path.includes(i)?'visited ':'')+(i===goal?'target':'')+'">'+(i===(path[path.length-1]??0)?castPortrait('iti'):i===goal?'★':i===0?'출발':'')+'</button>').join('')+'</div><div class="code-chips">'+(code.map((a,i)=>'<button data-remove="'+i+'" title="눌러서 지우기">'+arrows[a]+'</button>').join('')||'<span>아직 화살표가 없어요.</span>')+'</div><div class="code-arrows">'+Object.keys(arrows).map(a=>'<button data-dir="'+a+'" aria-label="'+({R:'오른쪽',L:'왼쪽',U:'위로',D:'아래로'}[a])+'">'+focusGlyph(({R:'right',L:'left',U:'up',D:'down'})[a])+'</button>').join('')+'<button id="reset">↺</button></div><p class="coding-message">'+esc(msg)+'</p><div class="coding-actions"><button class="hero-start" id="run">실행해 보기</button><button class="linkbtn" id="codeDemo">움직임 보기</button><button class="linkbtn" id="finish">놀이 끝내기</button></div></main>',true);
 const planned=traceCode(n,code,goal);if(!running)markDirectionPreview($('.coding-grid'),planned.path,planned.error,'[data-cell]');$('#codeDemo').onclick=()=>{if(running)return;token++;focusDemo(focusById('seq'),draw,draw);};
 $('#home').onclick=()=>{token++;back();};$('#finish').onclick=()=>{token++;back();};$('#hear').onclick=()=>ko(msg);
 app.querySelectorAll('[data-cell]').forEach(el=>el.onclick=()=>{if(running||+el.dataset.cell===0)return;goal=+el.dataset.cell;path=[];msg='새 목적지로 가는 길을 만들어 봐!';draw();});
 app.querySelectorAll('[data-dir]').forEach(el=>el.onclick=()=>{if(running||code.length>=20)return;code.push(el.dataset.dir);path=[];draw();});
 app.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{if(running)return;code.splice(+el.dataset.remove,1);path=[];draw();});
 $('#reset').onclick=()=>{token++;running=false;code=[];path=[];msg='새로운 길을 만들어 봐!';draw();};
 $('#run').onclick=()=>{if(running||!code.length)return;running=true;const t=++token,result=traceCode(n,code,goal);let i=0;const tick=()=>{if(t!==token)return;path=result.path.slice(0,++i);if(i<result.path.length){draw();setTimeout(tick,350);}else{running=false;msg=result.error>=0?(result.error+1)+'번째 화살표에서 길 밖으로 나갔어. 고쳐 볼까?':result.arrived?'도착했어! 다른 길도 만들어 볼까?':'아직 목적지에 못 갔어. 화살표를 바꿔 볼까?';if(result.arrived)log('seq','자유 코딩에서 목적지까지 '+code.length+'개 화살표로 길을 만들었어요.');draw();ko(msg);}};tick();};
 }draw();
}
