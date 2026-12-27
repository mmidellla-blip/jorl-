'use strict';
/* Educational pathways are curated links between real available activities.
   The plan measures completion only when the actual activity creates a record;
   no inferred ability score, streak pressure, or fabricated performance. */
const DAY_ROUTES=[
 {name:'마음을 읽는 하루',projects:['feelings','story'],world:'book',idea:'친구 마음을 알아보고 다른 행동을 상상해요.',observe:'아이가 다른 사람의 마음이나 선택을 어떻게 설명했나요?'},
 {name:'모양이 살아나는 하루',projects:['pattern','stars'],world:'garden',idea:'모양을 발견하고 내가 만든 연결을 시험해요.',observe:'같은 모양을 다른 방법으로 배열했나요?'},
 {name:'함께 나누는 소풍',projects:['share','pattern'],world:'market',idea:'수와 묶음을 바꾸며 공평한 방법을 생각해요.',observe:'나누는 방법을 얼마나 다르게 제안했나요?'},
 {name:'발자국을 따라가요',projects:['bridge','treasure'],world:'robot',idea:'길과 순서를 직접 만들고 움직여 봐요.',observe:'길이 막히면 어느 명령이나 조각을 바꾸었나요?'},
 {name:'색이 만나는 하루',projects:['english','pattern'],world:'book',idea:'색과 물건을 조합하고 다른 모습으로 표현해요.',observe:'고른 색의 이유나 새로운 조합을 말했나요?'},
 {name:'영어 소리 탐정',projects:['treasure','english'],world:'market',idea:'소리를 듣고 물건을 찾아 나만의 영어 표현을 만들어요.',observe:'영어를 듣고 물건을 찾거나 자신의 주문을 만들었나요?'},
 {name:'정리하는 작은 발명가',projects:['share','invent'],world:'market',idea:'같은 물건을 서로 다른 기준으로 나누어요.',observe:'색, 모양, 크기 중 아이가 어떤 기준을 골랐나요?'},
 {name:'어디로 갈까?',projects:['bridge','shelter'],world:'robot',idea:'여러 길을 만들고 실제로 움직여 확인해요.',observe:'처음 길과 다음 길이 어떻게 달라졌나요?'},
 {name:'이야기의 마법',projects:['story','letters'],world:'book',idea:'인물과 장소, 말을 바꿔 나만의 이야기를 만들어요.',observe:'아이가 장면을 잇는 말을 스스로 만들어 냈나요?'},
 {name:'날씨 연구소',projects:['wind','shelter'],world:'garden',idea:'날씨에 맞게 바꾸고 결과가 어떻게 달라지는지 시험해요.',observe:'한 가지 조건을 바꾸었을 때 결과를 예측했나요?'},
 {name:'함께하는 약속',projects:['feelings','share'],world:'book',idea:'친구와 나누고 서로 다르게 생각해도 함께 노는 방법을 찾아요.',observe:'친구의 기분을 생각하며 어떤 행동을 골랐나요?'},
 {name:'내가 만드는 발명 전시회',projects:['invent','wind'],world:'robot',idea:'만든 것을 다시 움직여 보고 더 좋은 방법을 설명해요.',observe:'아이만의 발명 이유와 수정한 부분을 말했나요?'}
];
const dayKeyAt=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function dailyKey(age=S.age,day=today()){return age+'@'+day;}
function dailyPlanFor(age,day,plans={},lab=[]){
 const key=dailyKey(age,day),old=plans[key];
 if(old&&Number.isInteger(old.theme)&&DAY_ROUTES[old.theme]&&DAY_ROUTES[old.theme].projects.includes(old.project))return old;
 const history=Object.entries(plans).filter(([k,p])=>k.startsWith(age+'@')&&k!==key&&p&&DAY_ROUTES[p.theme]).map(([,p])=>p).sort((a,b)=>(b.created||0)-(a.created||0));
 const theme=history.length?(history[0].theme+1)%DAY_ROUTES.length:(age-3+DAY_ROUTES.length)%DAY_ROUTES.length;
 const route=DAY_ROUTES[theme],counts=route.projects.map(id=>lab.filter(r=>r.id===id&&r.age===age).length),project=route.projects[counts[0]<=counts[1]?0:1];
 return {theme,project,created:Date.now(),age,day};
}
function currentDailyPlan(){
 const key=dailyKey(),plans=S.dayPlans||(S.dayPlans={});
 const old=plans[key],p=dailyPlanFor(S.age,today(),plans,S.labRecords||[]);
 if(!old||old.project!==p.project){plans[key]=p;save();}return p;
}
function changeDailyTheme(delta=1){
 const old=currentDailyPlan(),theme=(old.theme+DAY_ROUTES.length+delta)%DAY_ROUTES.length,route=DAY_ROUTES[theme];
 const counts=route.projects.map(id=>(S.labRecords||[]).filter(x=>x.id===id&&x.age===S.age).length);
 S.dayPlans[dailyKey()]={theme,project:route.projects[counts[0]<=counts[1]?0:1],created:Date.now(),age:S.age,day:today()};save();dailyJourney();
}
function dailyStatus(p,lab=S.labRecords||[],works=worldWorks(),missions=S.missionDone||{}){
 const same=t=>dayKeyAt(t)===p.day,local=lab.filter(r=>r.id===p.project&&r.age===p.age&&same(r.time)),world=works.filter(r=>r.id===DAY_ROUTES[p.theme].world&&r.age===p.age&&same(r.time));
 const m=missions[p.age+'-'+p.theme];return {project:local[0]||null,world:world[0]||null,offline:m&&same(m)?m:null,count:Number(!!local.length)+Number(!!world.length)+Number(!!(m&&same(m)))};
}
function dailyJourney(back=home){
 const p=currentDailyPlan(),r=DAY_ROUTES[p.theme],m=getProject(p.project),w=worldById(r.world),status=dailyStatus(p),previous=(S.labRecords||[]).some(x=>x.id===p.project&&x.age===p.age&&dayKeyAt(x.time)!==p.day);
 const mission=missionList()[p.theme];
 const card=(idx,kind,title,subtitle,art,done,id)=>'<button id="'+id+'" class="day-step '+(done?'day-done':'')+'"><div class="day-step-art">'+art+'<span>'+idx+'</span></div><div><small>'+kind+'</small><h3>'+esc(title)+'</h3><p>'+esc(subtitle)+'</p><b>'+ (done?'✓ 오늘 경험했어요 · 다시 해 보기':'내가 해 볼래 '+ic(I.next))+'</b></div></button>';
 show('<main class="page day-page">'+labHeader('오늘의 생각 모험')+'<section class="day-hero" style="--day-art:url('+projectArt(p.project)+')"><div><small>만 '+S.age+'세 · 오늘의 주제</small><h2>'+esc(r.name)+'</h2><p>'+esc(r.idea)+'</p><div class="day-progress" aria-label="'+status.count+'개 활동 경험">'+[0,1,2].map(i=>'<i class="'+(i<status.count?'done':'')+'"></i>').join('')+'<span>'+status.count+' / 3 놀이 경험</span></div></div>'+seedPose('idea')+'</section><p class="day-note">순서는 자유예요. 오늘은 하나만 해도 좋아요. 놀이 속에서 실제 결과를 만들면 경험이 기록돼요.</p><div class="day-path">'+
 card(1,'생각 실험',m.name,previous?'지난 방법과 다른 조건도 시험해 봐요.':m.mechanic,'<img src="'+projectArt(m.id)+'" alt="">',status.project,'dailyProject')+
 card(2,'직접 만들기',w.name,w.tag,worldThumbnail({id:w.id,data:worldExample(w.id)}),status.world,'dailyStudio')+
 card(3,'화면 밖 놀이',mission.title,mission.steps[1],castPortrait(mission.host),status.offline,'dailyOffline')+
 '</div><div class="day-actions"><button id="dailyChange" class="day-secondary">다른 주제 찾아보기</button><button id="dailyAll" class="day-secondary">모든 모험 보기</button></div></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();
 $('#dailyProject').onclick=()=>projectIntro(p.project,()=>dailyJourney(back));
 $('#dailyStudio').onclick=()=>openWorld(w.id,()=>dailyJourney(back));
 $('#dailyOffline').onclick=()=>missionPlay(mission,()=>dailyJourney(back));
 $('#dailyChange').onclick=()=>changeDailyTheme(1);$('#dailyAll').onclick=projectIndex;
}
/* Compare actual created alternatives; never create a score for creativity. */
function projectDesignSignature(r){
 switch(r.id){
 case'bridge':return [r.start??5,r.goal??9,[...(r.tiles||[])].sort((a,b)=>a-b)];
 case'share':return [r.total,r.fruit,r.counts];
 case'story':return [r.choices,r.story];case'english':return [r.color,r.toy];
 case'pattern':return r.unit;case'invent':return [r.goal,r.layout,r.n];
 case'shelter':return [r.need,r.heights];case'feelings':return [r.mode,r.sceneText||r.scene,r.feeling,r.action,r.effect];
 case'stars':return [r.points||null,r.order,r.rotation];case'letters':return r.syllable;
 case'treasure':return r.items;case'wind':return [r.sail,r.wind,r.weight,r.distance];default:return r;
 }
}
function worldDesignSignature(r){
 const d=r.data||{};
 if(r.id==='garden')return [d.n,d.source,d.flowers,d.rocks,[...(d.tiles||[])].sort((a,b)=>a-b)];
 if(r.id==='book')return d.scenes;if(r.id==='market')return d.basket;if(r.id==='robot')return [d.n,d.board,d.commands];
 return d;
}
function distinctArtifacts(kind,id,age=S.age){
 const source=kind==='world'?worldWorks():(S.labRecords||[]),seen=new Set(),out=[];
 for(const r of source){if(r.id!==id||r.age!==age)continue;const key=JSON.stringify(kind==='world'?worldDesignSignature(r):projectDesignSignature(r));if(seen.has(key))continue;seen.add(key);out.push(r);if(out.length>=8)break;}
 return out;
}
const COMPARE_QUESTION={
 bridge:'길을 바꾸니까 어디로 움직였나요?',share:'같은 간식을 어떻게 다르게 나눴나요?',story:'무엇을 바꾸었을 때 이야기가 달라졌나요?',english:'어떤 색과 장난감을 골랐나요?',pattern:'어떤 모양의 순서가 달라졌나요?',invent:'부품을 바꾸면 무엇에 쓸 수 있을까요?',shelter:'어떤 집이 친구에게 더 잘 맞았나요?',feelings:'친구를 도울 방법이 어떻게 달랐나요?',stars:'별을 다르게 이으니 어떤 모양이 되었나요?',letters:'두 조각의 소리가 어떻게 바뀌었나요?',treasure:'두 영어 단서에서 무엇이 달랐나요?',wind:'어떤 조건을 바꿨을 때 배가 더 멀리 갔나요?',garden:'물을 보낸 길은 어떻게 달랐나요?',book:'두 그림책에서 인물이나 장면이 어떻게 바뀌었나요?',market:'내가 만든 주문은 어떤 색과 장난감이었나요?',robot:'어느 명령에서 다른 길로 움직였나요?'
};
const artifactTitle=(kind,id)=>kind==='world'?worldById(id)?.name:getProject(id)?.name;
const artifactThumb=(kind,r)=>kind==='world'?worldThumbnail(r):projectThumbnail(r);
const artifactSummary=(kind,r)=>kind==='world'?worldSummary(r):resultSummary(r);
function comparisonAvailable(kind,id){return distinctArtifacts(kind,id).length>=2;}
function comparisonButton(kind,id){return comparisonAvailable(kind,id)?'<button id="compareWays" class="lab-secondary compare-button">두 방법 비교하기</button>':'';}
function compareWays(kind,id,back=home){
 const items=distinctArtifacts(kind,id),title=artifactTitle(kind,id),again=()=>kind==='world'?openWorld(id,back):projectIntro(id,back);
 let a=1,b=0,pick=null;
 function render(){
 if(items.length<2){show('<main class="page day-page">'+labHeader('다른 생각을 찾아요')+'<section class="project-brief"><h2>한 가지 더 만들어 볼까요?</h2><p>서로 다른 작품 두 가지를 만들면 나란히 비교할 수 있어요.</p><button id="tryAgain" class="lab-primary">다른 방법 만들기</button></section></main>');$('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();$('#tryAgain').onclick=again;return;}
 const card=(i,n)=>'<div class="compare-card"><span>방법 '+n+'</span><div class="compare-art">'+artifactThumb(kind,items[i])+'</div><p>'+esc(artifactSummary(kind,items[i]))+'</p></div>';
 show('<main class="page day-page">'+labHeader('두 생각을 비교해요')+'<section class="compare-intro">'+seedPose('think')+'<div><small>'+esc(title)+'</small><h2>'+esc(COMPARE_QUESTION[id])+'</h2><p>정답은 없어요. 어떤 부분이 달라졌는지 말하거나 가리켜 보세요.</p></div></section><div class="compare-grid">'+card(a,'하나')+card(b,'둘')+'</div>'+ (items.length>2?'<div class="compare-switch"><label>첫 번째 작품<select id="compareA">'+items.map((r,i)=>'<option value="'+i+'" '+(a===i?'selected':'')+'>작품 '+(items.length-i)+' · '+esc(artifactSummary(kind,r).slice(0,28))+'</option>').join('')+'</select></label><label>두 번째 작품<select id="compareB">'+items.map((r,i)=>'<option value="'+i+'" '+(b===i?'selected':'')+'>작품 '+(items.length-i)+' · '+esc(artifactSummary(kind,r).slice(0,28))+'</option>').join('')+'</select></label></div>':'')+'<section class="compare-choice"><h3>다음에는 어떤 방법으로 해 볼까요?</h3><div>'+['첫 번째 방법','두 번째 방법','둘 다 좋아요','또 다른 방법'].map((x,i)=>'<button data-compare-choice="'+i+'" class="'+(pick===i?'chosen':'')+'">'+x+'</button>').join('')+'</div><button id="compareSave" class="lab-primary" '+(pick===null?'disabled':'')+'>내 생각 남기기</button></section></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();
 if($('#compareA'))$('#compareA').onchange=e=>{a=+e.target.value;if(a===b)b=(a+1)%items.length;pick=null;render();};
 if($('#compareB'))$('#compareB').onchange=e=>{b=+e.target.value;if(a===b)a=(b+1)%items.length;pick=null;render();};
 app.querySelectorAll('[data-compare-choice]').forEach(x=>x.onclick=()=>{pick=+x.dataset.compareChoice;render();});
 $('#compareSave').onclick=()=>{if(pick===null)return;S.comparisons=[{kind,id,age:S.age,time:Date.now(),a:JSON.parse(JSON.stringify(items[a])),b:JSON.parse(JSON.stringify(items[b])),choice:pick},...(S.comparisons||[])].slice(0,80);save();back();};
 }
 render();
}
function growthEvents(age=S.age){
 const events=[];
 for(const r of S.labRecords||[])if(r.age===age)events.push({kind:'project',id:r.id,time:r.time,title:artifactTitle('project',r.id)||r.id,summary:artifactSummary('project',r),data:r});
 for(const r of worldWorks())if(r.age===age)events.push({kind:'world',id:r.id,time:r.time,title:artifactTitle('world',r.id)||r.id,summary:artifactSummary('world',r),data:r});
 const seenMission=new Set();for(const r of S.missionEvents||[]){if(r.age===age&&THEMES[r.index]&&Number.isFinite(r.time)){seenMission.add(r.index+'|'+r.time);events.push({kind:'offline',id:r.index,time:r.time,title:THEMES[r.index][0],summary:'생활 놀이 경험(함께 했다고 기록)',data:null});}}
 for(const [k,t] of Object.entries(S.missionDone||{})){const [a,i]=k.split('-').map(Number);if(a===age&&THEMES[i]&&Number.isFinite(t)&&!seenMission.has(i+'|'+t))events.push({kind:'offline',id:i,time:t,title:THEMES[i][0],summary:'생활 놀이 경험(함께 했다고 기록)',data:null});}
 for(const r of S.lessonEvents||[]){if(r.age===age&&Number.isFinite(r.time)&&SUBJ[r.sub]?.lessons[r.idx])events.push({kind:'practice',id:r.sub,time:r.time,title:r.title,summary:(r.completed?'기초 연습 완료':'기초 연습 경험')+(r.review?' · 다시 만나기':''),data:r});}
 for(const r of focusRecords())if(r.age===age&&r.complete&&Number.isFinite(r.time))events.push({kind:'focus',id:r.id,time:r.time,title:focusById(r.id).name,summary:'두 단계 완료 · 시도 '+r.attempts.reduce((a,b)=>a+b,0)+'회 (이해도 진단 아님)',data:r});
 for(const r of S.courseRecords||[])if(r.age===age&&Number.isFinite(r.time)&&typeof courseById==="function"&&courseById(r.unit))events.push({kind:"course",id:r.unit,time:r.time,title:courseTrack(r.track).name+" · "+r.title,summary:courseResultSummary(r),data:r});
 for(const r of S.learningRecords||[])if(r.age===age&&Number.isFinite(r.time)&&typeof LEARNING_CHAPTERS!=="undefined"&&LEARNING_CHAPTERS[r.chapter])events.push({kind:"learning",id:r.chapter,time:r.time,title:LEARNING_CHAPTERS[r.chapter].title,summary:r.results.filter(x=>!x.skipped&&!x.review).length+"장면 경험 · 복습 "+r.results.filter(x=>x.review).length+"개",data:r});
 for(const r of S.writingRecords||[])if(r.age===age&&Number.isFinite(r.time))events.push({kind:'writing',id:r.group,time:r.time,title:r.label+' 직접 쓰기',summary:r.strokes+'획 따라 쓰기 · '+(r.mode==='free-after-guided'?'도움선 없이도 써봤어요':'도움선을 따라 썼어요'),data:r});
 for(const r of S.comparisons||[])if(r.age===age)events.push({kind:'compare',id:r.id,time:r.time,title:artifactTitle(r.kind,r.id)||r.id,summary:['첫 번째 방법','두 번째 방법','둘 다 좋아요','또 다른 방법'][r.choice],data:r});
 return events.filter(x=>Number.isFinite(x.time)).sort((a,b)=>b.time-a.time);
}
function recentDays(n=7,now=Date.now()){return Array.from({length:n},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-(n-1-i));return {key:dayKeyAt(d),label:(d.getMonth()+1)+'/'+d.getDate()};});}
function growthWeek(events=growthEvents(),now=Date.now()){
 return recentDays(7,now).map(d=>{const e=events.filter(x=>dayKeyAt(x.time)===d.key);return {...d,project:e.filter(x=>x.kind==='project').length,world:e.filter(x=>x.kind==='world').length,offline:e.filter(x=>x.kind==='offline').length,compare:e.filter(x=>x.kind==='compare').length,practice:e.filter(x=>x.kind==='practice').length,focus:e.filter(x=>x.kind==='focus').length,count:e.length};});
}
function growthDashboard(){
 const events=growthEvents(),days=growthWeek(events),keys=new Set(days.map(d=>d.key)),week=events.filter(e=>keys.has(dayKeyAt(e.time))),notes=S.growthNotes||{},plan=currentDailyPlan(),route=DAY_ROUTES[plan.theme];
 const statuses=[['과목별 수업','course'],['이야기 단원','learning'],['글자 쓰기','writing'],['집중 놀이','focus'],['기초 연습','practice'],['탐구 활동','project'],['창작 작품','world'],['생활 놀이','offline'],['방법 비교','compare']];
 const counts=statuses.map(([l,k])=>[l,week.filter(e=>e.kind===k).length]);
 const active=days.filter(d=>d.count>0).length;
 const eventArt=e=>e.kind==='course'?castPortrait(courseTrack(e.data.track).host):e.kind==='learning'?castPortrait(LEARNING_CHAPTERS[e.id].host):e.kind==='writing'&&typeof writingThumbnail==='function'?writingThumbnail(e.data):e.kind==='project'?artifactThumb('project',e.data):e.kind==='world'?artifactThumb('world',e.data):e.kind==='compare'?artifactThumb(e.data.kind,e.data.b):e.kind==='practice'||e.kind==='focus'?castPortrait(SUBJECT_CAST[e.id]||'tteum'):seedPose('point');
 show('<main class="page day-page guardian-page">'+labHeader('우리 아이 생각 기록')+'<section class="growth-hero"><div><small>보호자 · 만 '+S.age+'세</small><h2>정답 대신, 생각의 흔적</h2><p>지난 7일 실제로 남긴 놀이 기록을 모았어요. 발달 점수, 또래 비교 또는 진단이 아닙니다.</p></div>'+seedPose('proud')+'</section><div class="growth-stats">'+counts.map(([label,n])=>'<div><small>'+label+'</small><strong>'+n+'</strong><span>건</span></div>').join('')+'</div><section class="growth-panel"><h3>최근 7일 · '+active+'일 활동 기록</h3><div class="growth-bars">'+days.map(d=>'<div><div class="growth-bar"><i style="--height:'+Math.min(100,d.count/Math.max(1,...days.map(x=>x.count))*100)+'%"></i></div><b>'+d.count+'</b><small>'+d.label+'</small></div>').join('')+'</div><p>막대는 실제 저장·기록된 활동 수입니다. 같은 놀이를 여러 번 해도 각각 기록될 수 있어요.</p></section><section class="growth-panel"><h3>오늘 함께 볼 행동</h3><p><strong>'+esc(route.name)+'</strong> · '+esc(route.observe)+'</p><label for="growthNote">보호자 관찰 메모</label><textarea id="growthNote" maxlength="600" rows="3" placeholder="아이가 어떤 방법을 골랐고, 무엇을 바꿨나요?">'+esc(notes[dailyKey()]||'')+'</textarea><button id="growthPrint" class="day-primary">오늘의 종이 놀이 카드</button></section><section class="growth-panel"><h3>최근 실제 작품과 시도</h3>'+(!events.length?'<p>아직 남긴 놀이 기록이 없어요. 아이가 자유롭게 선택할 수 있게 기다려 주세요.</p>':'<div class="growth-events">'+events.slice(0,24).map((e,i)=>'<button class="growth-event" data-growth="'+i+'"><div class="growth-art">'+eventArt(e)+'</div><div><small>'+esc(dayKeyAt(e.time))+' · '+statuses.find(x=>x[1]===e.kind)?.[0]+'</small><h4>'+esc(e.title)+'</h4><p>'+esc(e.summary)+'</p></div><span>→</span></button>').join('')+'</div>')+'</section><div class="day-actions"><button id="oldProjectReport" class="day-secondary">프로젝트별 관찰 기록</button><button id="oldStudioReport" class="day-secondary">공방별 관찰 기록</button><button id="growthExport" class="day-secondary">기록 JSON 내보내기</button></div></main>');
 $('#home').onclick=adult;$('#hear').onclick=()=>tteumGreeting();$('#growthNote').oninput=e=>{S.growthNotes=S.growthNotes||{};S.growthNotes[dailyKey()]=e.target.value;save();};
 $('#growthPrint').onclick=()=>printPlayCard(growthDashboard);$('#oldProjectReport').onclick=projectParentReport;$('#oldStudioReport').onclick=studioParentReport;
 app.querySelectorAll('[data-growth]').forEach(b=>b.onclick=()=>{const e=events[+b.dataset.growth];if(e.kind==='course')courseResult(e.data,growthDashboard);else if(e.kind==='learning')learningRecordView(e.data,growthDashboard);else if(e.kind==='writing')writingRecordView(e.data,growthDashboard);else if(e.kind==='world')openWorld(e.id,growthDashboard,e.data.data);else if(e.kind==='project')showGrowthArtifact(e,growthDashboard);else if(e.kind==='focus')focusRecordView(e,growthDashboard);else if(e.kind==='compare'||e.kind==='practice')showGrowthArtifact(e,growthDashboard);else printPlayCard(growthDashboard,e.id);});
 $('#growthExport').onclick=()=>{const blob=new Blob([JSON.stringify({version:13,age:S.age,events,notes:S.growthNotes||{},projectNotes:S.projectNotes||{},studioNotes:S.studioNotes||{},exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='우리집놀이터-성장기록.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
}
function showGrowthArtifact(e,back){
 const cmp=e.kind==='compare',r=e.data;
 show('<main class="page day-page">'+labHeader('남겨진 생각')+'<section class="growth-panel"><small>'+esc(dayKeyAt(e.time))+'</small><h2>'+esc(e.title)+'</h2><p>'+esc(e.summary)+'</p></section><div class="'+(cmp?'compare-grid':'single-record')+'">'+(cmp?[r.a,r.b].map((x,i)=>'<div class="compare-card"><span>방법 '+(i+1)+'</span><div class="compare-art">'+artifactThumb(r.kind,x)+'</div><p>'+esc(artifactSummary(r.kind,x))+'</p></div>').join(''):'<div class="compare-art">'+(e.kind==='practice'?castPortrait(SUBJECT_CAST[r.sub]||'tteum'):artifactThumb('project',r))+'</div>')+'</div>'+ (cmp?'<p class="day-note">'+esc(COMPARE_QUESTION[e.id])+'</p>':'<button id="recordReplay" class="day-primary">이 놀이 다시 해 보기</button>')+'</main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();if(!cmp)$('#recordReplay').onclick=()=>e.kind==='practice'?runLesson(r.sub,r.idx,false):projectIntro(e.id,back);
}
function printPlayCard(back=growthDashboard,index=null){
 const p=currentDailyPlan(),i=index===null?p.theme:index,m=missionList()[i],route=DAY_ROUTES[i];
 show('<main class="page day-page print-page">'+labHeader('종이 놀이 카드')+'<article id="printCard" class="print-card"><header><div><small>우리 집 놀이터 · 집에서 하는 생각 놀이</small><h1>'+esc(m.title)+'</h1><p>만 '+S.age+'세 · 준비물: '+esc(m.stuff)+'</p></div>'+castPortrait(m.host)+'</header><div class="print-steps">'+m.steps.map((t,i)=>'<section><b>0'+(i+1)+' '+['이야기 만나기','직접 해 보기','생각 나누기'][i]+'</b><p>'+esc(t)+'</p></section>').join('')+'</div><section class="print-draw"><h2>내가 만든 생각을 그려요</h2><div></div></section><section class="print-observe"><h2>어른과 함께 나누는 이야기</h2><p>'+esc(route.observe)+'</p><div></div><div></div></section><footer>정답은 하나가 아니에요. 아이의 말과 그림을 있는 그대로 받아 주세요.</footer></article><div class="day-actions no-print"><button id="printNow" class="day-primary">인쇄 / PDF 저장</button><button id="printPrev" class="day-secondary">다른 카드 보기</button></div></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();$('#printNow').onclick=()=>{if(typeof window.print==='function')window.print();};$('#printPrev').onclick=()=>printPlayCard(back,(i+1)%DAY_ROUTES.length);
}
