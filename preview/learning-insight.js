'use strict';
/* Where to begin, and what to practise again. Both use only answers the child really gave on this device.
   A starting point is a suggestion from a few questions, not a test of ability. */
/* Two checks from each stage but the last; the first one that needs help ends the search.
   A child who needs none begins at the last stage, so its questions (about stories not heard yet) are never asked. */
function placementUnits(track){return courseTrack(track).stages.slice(0,-1).map((_,i)=>{const list=courseUnits(track).filter(u=>u.stage===i);return [list[0],list[Math.floor(list.length/2)]].filter((u,k,a)=>a.indexOf(u)===k);});}
function placementStart(track){
 const s={version:COURSE_VERSION,placement:true,age:S.age,track,queue:placementUnits(track).flat().map(u=>({unit:u.id,phase:'check',review:false})),position:0,results:[],draft:null,created:Date.now()};s.unit=s.queue[0].unit;
 S.courseSubject=track;S.courseSessions=S.courseSessions||{};S.courseSessions[courseKey(track)]=s;courseSave();courseRun(s);
}
function placementIndependent(r){return r.evidence==='independent-check';}
function placementFinish(s){
 ACTIVE_COURSE=null;const track=courseTrack(s.track),missed=s.results.find(r=>!placementIndependent(r)),stage=missed?courseById(missed.unit).stage:track.stages.length-1,done=courseCompleted(s.track),list=courseUnits(s.track).filter(u=>u.stage===stage),unit=list.find(u=>!done.has(u.id))||list[0];
 S.coursePlacement=S.coursePlacement||{};S.coursePlacement[courseKey(s.track)]={stage,all:!missed,questions:s.results.length,time:Date.now()};S.coursePositions=S.coursePositions||{};S.coursePositions[courseKey(s.track)]=unit.id;delete S.courseSessions[courseKey(s.track)];courseSave();
 show('<main class="page course-result">'+focusHeader(track.name+' 시작 단계',3,()=>courseHome(s.track))+'<section><div class="course-done course-done-fresh">'+castPortrait(track.host)+'</div><h1>'+(stage+1)+'단계 ‘'+esc(track.stages[stage][1])+'’부터 시작해요!</h1><div class="course-result-actions"><button id="placementGo" class="focus-main">'+esc(unit.title)+' 시작하기 '+ic(I.next)+'</button><button id="courseBack" class="focus-small">'+track.name+' 단계표</button></div><p class="course-note">어른에게: '+s.results.length+'문제를 풀고 '+(missed?'처음으로 도움이 필요했던 단계를 골랐어요.':'모두 혼자 맞혀서 마지막 단계를 골랐어요.')+' 시작점을 권하는 것이며 능력을 판정하는 검사가 아니에요.</p></section></main>');
 $('#focusBack').onclick=$('#courseBack').onclick=()=>courseHome(s.track);$('#placementGo').onclick=()=>courseStart(unit.id);courseGuideSay(COURSE_GUIDE['placement:done']);
}

/* ---- For the parent ---- */
function insightUnitWord(unit){return unit.type==='batchim'?'받침 글자 ‘'+unit.letter+'’':['symbol','join','case','syllable'].includes(unit.type)&&unit.group!=='warmup'?'글자 ‘'+unit.letter+'’':['vocab','spell','espell'].includes(unit.type)?'낱말 ‘'+(unit.track==='ko'?W(unit.word).ko:unit.word)+'’':'‘'+unit.title+'’';}
/* What to call a wrong pick; ids that are only positions say nothing to a parent. */
function insightPick(unit,id){return ['symbol','join','case','batchim','syllable'].includes(unit.type)&&unit.group!=='warmup'?id:['vocab','spell','espell'].includes(unit.type)?(W(id)?(unit.track==='ko'?W(id).ko:id):unit.type==='vocab'?null:id):['sum','bond','teen'].includes(unit.type)?id:null;}
function insightSummary(now=Date.now(),age=S.age){
 const all=(Array.isArray(S.courseRecords)?S.courseRecords:[]).filter(r=>r.age===age&&courseById(r.unit)),week=all.filter(r=>now-r.time<7*86400000),byUnit=new Map(),mixed=new Map();
 for(const record of [...all].reverse())for(const r of record.results||[]){
  const unit=courseById(r.unit);if(!unit||r.phase!=='check'||r.skipped)continue;
  const row=byUnit.get(unit.id)||{unit,tries:0,helped:0,last:false};row.tries++;row.last=!placementIndependent(r);if(row.last)row.helped++;byUnit.set(unit.id,row);
  for(const id of r.answer?.missed||[]){const picked=insightPick(unit,id);if(picked==null)continue;const number=['sum','bond','teen'].includes(unit.type),right=number?null:insightPick(unit,['vocab','spell','espell'].includes(unit.type)?unit.word:unit.letter)??unit.letter,name=number?unit.title:right,key=unit.id+'|'+picked,m=mixed.get(key)||{unit,name,picked,times:0};m.times++;mixed.set(key,m);}
 }
 const rows=[...byUnit.values()];
 return {days:new Set(week.map(r=>new Date(r.time).toDateString())).size,lessons:week.length,checked:rows.length,alone:rows.filter(r=>!r.last).length,
  weak:rows.filter(r=>r.last).sort((a,b)=>b.helped-a.helped).slice(0,3),mixed:[...mixed.values()].sort((a,b)=>b.times-a.times).slice(0,3)};
}
function insightHTML(){
 const s=insightSummary();if(!s.checked)return '<section class="insight"><h2>한눈에 보기</h2><p>수업을 한 번 마치면 잘하는 것과 더 연습할 것을 여기에서 알려 드려요.</p></section>';
 return '<section class="insight"><h2>한눈에 보기</h2><div class="insight-numbers"><p><strong>'+s.days+'일</strong>최근 7일 동안 배운 날</p><p><strong>'+s.lessons+'개</strong>최근 7일 수업</p><p><strong>'+s.alone+' / '+s.checked+'</strong>최근 확인을 혼자 맞힌 내용</p></div>'+courseWeekHTML()+
  '<h3>더 연습하면 좋아요</h3>'+(s.weak.length?'<ul>'+s.weak.map((w,i)=>'<li><span>'+courseTrack(w.unit.track).name+' '+esc(insightUnitWord(w.unit))+'<small>확인 '+w.tries+'번 중 '+w.helped+'번 도움이나 재시도가 있었어요.</small></span><button class="focus-small" data-insight-unit="'+i+'">다시 연습</button></li>').join('')+'</ul>':'<p>최근 확인은 모두 혼자 맞혔어요.</p>')+
  (s.mixed.length?'<h3>헷갈린 짝</h3><ul>'+s.mixed.map(m=>'<li><span>'+(['sum','bond','teen'].includes(m.unit.type)?'‘'+esc(m.name)+'’의 답으로 '+esc(m.picked)+' 고름':'‘'+esc(m.name)+'’ 자리에서 ‘'+esc(m.picked)+'’ 고름')+'<small>'+m.times+'번</small></span></li>').join('')+'</ul>':'')+'<p class="course-note">이 기기에서 실제로 고른 답만 모았어요. 적은 횟수로는 우연일 수 있어요.</p></section>';
}
function insightBind(){const weak=insightSummary().weak;app.querySelectorAll('[data-insight-unit]').forEach(b=>b.onclick=()=>courseStart(weak[+b.dataset.insightUnit].unit.id));}
