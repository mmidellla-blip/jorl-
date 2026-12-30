'use strict';
/* Reasons to come back: a sticker garden, a short review of what was hard, and a way ahead for a child who finds it easy. */
const STICKER_WORDS=PREMIUM_WORDS.filter(w=>!['wheel','spoon'].includes(w));
const courseSticker=w=>'<img src="assets/story/'+w+'.webp" alt="'+esc(W(w).ko)+' 스티커" draggable="false">';
function courseStickers(){return (Array.isArray(S.courseStickers)?S.courseStickers:[]).filter(s=>STICKER_WORDS.includes(s?.w));}
/* One new sticker for each lesson finished for the first time, until the child has them all. */
function courseAward(isNew){if(!isNew)return null;const have=new Set(courseStickers().map(s=>s.w)),w=STICKER_WORDS.find(x=>!have.has(x));if(!w)return null;S.courseStickers=[...courseStickers(),{w}];return w;}
function courseGarden(back=()=>courseHome()){
 ACTIVE_COURSE=null;const list=courseStickers(),placed=s=>Number.isFinite(s.x)&&Number.isFinite(s.y);
 S.courseStickers=list;const waiting=list.flatMap((s,i)=>placed(s)?[]:[i]);
 show('<main class="page garden-page">'+focusHeader('내 정원',0,back,0)+'<div class="garden-scene" id="gardenScene">'+(list.some(placed)?'':'<p>'+(list.length?'아래 스티커를 눌러 정원에 붙여요!':'수업을 마치면 스티커를 받아요!')+'</p>')+list.map((s,i)=>placed(s)?'<button data-garden-sticker="'+i+'" style="left:'+s.x+'%;top:'+s.y+'%" aria-label="'+esc(W(s.w).ko)+' 옮기기">'+courseSticker(s.w)+'</button>':'').join('')+'</div><div class="garden-tray" aria-label="붙일 스티커">'+(waiting.length?waiting.map(i=>'<button data-garden-new="'+i+'" aria-label="'+esc(W(list[i].w).ko)+' 붙이기">'+courseSticker(list[i].w)+'</button>').join(''):'<span>모은 스티커 '+list.length+' / '+STICKER_WORDS.length+'</span>')+'</div></main>',true);
 $('#focusBack').onclick=back;
 app.querySelectorAll('[data-garden-new]').forEach(b=>b.onclick=()=>{const i=+b.dataset.gardenNew;list[i].x=12+(i*23)%76;list[i].y=48+(i*17)%38;pop();courseSave();courseGarden(back);say([[W(list[i].w).ko,K]],{forceRecorded:true});});
 app.querySelectorAll('[data-garden-sticker]').forEach(b=>{const s=list[+b.dataset.gardenSticker];let start=null,moved=false;
  b.onpointerdown=e=>{if(e.isPrimary===false)return;start=[e.clientX,e.clientY,s.x,s.y];moved=false;try{b.setPointerCapture(e.pointerId);}catch(x){}};
  b.onpointermove=e=>{if(!start)return;const r=$('#gardenScene').getBoundingClientRect(),dx=e.clientX-start[0],dy=e.clientY-start[1];if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;s.x=Math.round(Math.max(6,Math.min(94,start[2]+dx/r.width*100))*10)/10;s.y=Math.round(Math.max(10,Math.min(92,start[3]+dy/r.height*100))*10)/10;b.style.left=s.x+'%';b.style.top=s.y+'%';};
  b.onpointerup=()=>{if(!start)return;start=null;if(moved)courseSave();};
  b.onpointercancel=()=>{start=null;};
  b.onclick=()=>{if(!moved)say([[W(s.w).ko,K]],{forceRecorded:true});moved=false;};});
}

/* ---- Review: up to five things that needed help or are due. It replaces nothing: it is offered only when no lesson is open. ---- */
function courseRefreshItems(track,now=Date.now()){return Object.values(S.courseSkills||{}).filter(s=>s.age===S.age&&s.track===track&&courseById(s.unit)?.track===track&&(s.supported||s.due<=now)).sort((a,b)=>Number(b.supported)-Number(a.supported)||a.due-b.due).slice(0,5).map(s=>({unit:s.unit,phase:'check',review:true}));}
function courseRefresh(track){const queue=courseRefreshItems(track);if(queue.length<2||courseSession(track))return courseHome(track);if(S.strict&&overTime()){courseHome(track);bye();return;}const s={version:COURSE_VERSION,refresh:true,age:S.age,track,unit:queue[0].unit,queue,position:0,results:[],draft:null,created:Date.now()};S.courseSubject=track;S.courseSessions=S.courseSessions||{};S.courseSessions[courseKey(track)]=s;courseSave();courseRun(s);}
function courseRefreshFinish(s){
 ACTIVE_COURSE=null;const track=courseTrack(s.track),alone=s.results.filter(placementIndependent).length;
 S.courseRecords=[{id:'course-'+Date.now(),age:S.age,track:s.track,unit:s.unit,title:'오늘의 복습',time:Date.now(),results:s.results},...(S.courseRecords||[])].slice(0,300);delete S.courseSessions[courseKey(s.track)];courseSave();
 show('<main class="page course-result course-party">'+courseConfetti()+focusHeader(track.name+' 오늘의 복습',3,()=>courseHome(s.track))+'<section><div class="course-done course-done-fresh">'+worldSprite(track.host)+'</div><h1>복습을 다 했어요!</h1><div class="course-done-stars" role="img" aria-label="'+s.results.length+'문제를 했어요">'+COURSE_STAR.repeat(s.results.length)+'</div><div class="course-result-actions"><button id="courseBack" class="focus-main">'+track.name+'으로 돌아가기 '+ic(I.next)+'</button></div><p class="course-note">어른에게: '+s.results.length+'문제 가운데 '+alone+'문제를 도움 없이 맞혔어요. 도움이 필요했던 것은 내일 다시 나와요.</p></section></main>');
 $('#focusBack').onclick=$('#courseBack').onclick=()=>courseHome(s.track);courseGuideSay(COURSE_GUIDE.finish);
}

/* ---- Ahead: three lessons in a row answered alone in this stage means the rest of it may be too easy. ---- */
function courseJump(unit){
 const stage=courseUnits(unit.track).filter(u=>u.stage===unit.stage),left=stage.filter(u=>!courseCompleted(unit.track).has(u.id)),recent=courseRecords(unit.track).filter(r=>courseById(r.unit)?.stage===unit.stage).slice(0,3);
 if(left.length<3||recent.length<3||!recent.every(r=>{const c=(r.results||[]).find(x=>x.phase==='check'&&!x.review);return c&&placementIndependent(c);}))return null;
 return courseUnits(unit.track).find(u=>u.stage>unit.stage&&!courseCompleted(unit.track).has(u.id))||null;
}
/* Home strip and seven-day stamps */
function courseRewardStrip(track,session){const list=courseStickers(),n=session?0:courseRefreshItems(track.id).length;return '<div class="reward-strip"><button id="gardenOpen"><span>'+(list.slice(-4).map(s=>courseSticker(s.w)).join('')||'<i class="refresh-mark">'+COURSE_STAR+'</i>')+'</span><b>내 정원</b><small>스티커 '+list.length+'개</small></button>'+(n>=2?'<button id="refreshStart"><span class="refresh-mark">'+COURSE_STAR+'</span><b>오늘의 복습</b><small>'+n+'문제</small></button>':'')+'</div>';}
function courseRewardBind(track){$('#gardenOpen').onclick=()=>courseGarden(()=>courseHome(track.id));const r=app.querySelector('#refreshStart');if(r)r.onclick=()=>courseRefresh(track.id);}
function courseWeek(now=Date.now()){return Array.from({length:7},(_,i)=>{const day=new Date(now-(6-i)*86400000),key=day.toDateString();return {label:'일월화수목금토'[day.getDay()],lessons:courseRecords().filter(r=>new Date(r.time).toDateString()===key).length};});}
function courseWeekHTML(){return '<div class="week-stamps">'+courseWeek().map(d=>'<div class="'+(d.lessons?'on':'')+'"><b>'+d.label+'</b>'+COURSE_STAR+'<small>'+(d.lessons?d.lessons+'개':'쉼')+'</small></div>').join('')+'</div>';}
