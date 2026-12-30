/* Spoken guidance: every activity of every subject lesson must open with a recorded instruction.
   Run from repository root: node preview/tests/lesson-guide.test.cjs [--script] (--script prints the lines to record) */
const fs=require('fs'),assert=require('assert');
// Same DOM double and loader as the curriculum test, up to its own assertions.
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8');
const harness=base.slice(0,base.indexOf('const units='));
const {run,json,attr,id,tasks,root,ctx}=new Function('require',harness+';return {run,json,attr,id,tasks,root,ctx};')(require);
if(process.argv.includes('--script')){console.log(run('JSON.stringify(courseGuideScript())'));process.exit(0);}
const guide=(()=>{const box={window:{}};new Function('window',fs.readFileSync('preview/assets/voice/guide/manifest.js','utf8'))(box.window);return box.window.__GUIDE_AUDIO;})();
ctx.window.__GUIDE_AUDIO=guide;
run('var __q=[];const __say=say;say=(p,o)=>{__q.push(p.map(x=>x[0]));__say(p,o);}');
// The double invents missing elements; "next" buttons must only exist when drawn.
const find=root.querySelector;root.querySelector=function(sel){return /^#(learning|mission|focus|focusCode|courseActivity)Next$/.test(sel)&&!this.innerHTML.includes('id="'+sel.slice(1)+'"')?null:find.call(this,sel);};
const K='ko-KR',units=json('COURSE_UNITS');let opened=0;

for(const row of json('courseGuideScript()')){const file=guide.files[row.host+'|'+run('audioKey('+JSON.stringify(row.text)+')')];assert(file,'not recorded: '+row.host+' '+row.text);assert(fs.statSync('preview/assets/voice/guide/'+file).size>3000,file);}
for(const u of units){
 assert(typeof u.goal==='string'&&/[가-힣].*[.?!]$/.test(u.goal),u.id+' goal is not a sentence: '+u.goal);
 json('coursePhases(courseById('+JSON.stringify(u.id)+'))').forEach((phase,i)=>{
  run('S.age=4;S.courseSessions={};S.courseSkills={};courseStart('+JSON.stringify(u.id)+');ACTIVE_COURSE.session.position='+i+';__q=[];courseRun(ACTIVE_COURSE.session)');
  const line=run('courseGuideLine(courseById('+JSON.stringify(u.id)+'),'+JSON.stringify(phase)+')'),last=json('__q').at(-1);
  assert(line,'no line '+u.id+' '+phase);assert.equal(last[0],line,'silent start: '+u.id+' '+phase);
  assert(root.innerHTML.includes(line),'spoken line is not shown: '+u.id+' '+phase);
  for(const t of last)assert(run('audioParts([['+JSON.stringify(t)+','+JSON.stringify(/[가-힣]/.test(t)?K:'en-US')+']]).every(([t,l])=>!!(characterAudio(t,l)||audioFile(t,l)))'),'device voice needed: '+t);
  if(phase==='check'){assert(/Help$/.test(run('courseNudgeTarget(courseById('+JSON.stringify(u.id)+'),"check")')),'check hand gives the answer: '+u.id);
   if(['word','vocab','spell','ksentence','pairs','espell'].includes(u.type))assert(!last.slice(1).length,'check reads the answer aloud: '+u.id);}
  opened++;
 });
}
assert.equal(opened,922);
// "위으로", "선를" and similar particle slips.
for(const u of units)assert(!/위으로|아래으로|[선]를|n[를와]/.test(u.title+u.goal),u.title+' '+u.goal);

const now=()=>{const jobs=[...tasks].filter(([,t])=>!t.ms);jobs.forEach(([k,t])=>{tasks.delete(k);t.f();});};
const open=(unit,position=0)=>{run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position='+position+';courseRun(ACTIVE_COURSE.session);__q=[]');tasks.clear();};
const said=()=>json('__q').map(x=>x[0]);
open('num-more');attr('course-answer','0');now();assert.deepEqual(said(),[run('COURSE_GUIDE.retry')]);
attr('course-answer','0');now();assert.equal(said().at(-1),run('COURSE_GUIDE.help'),'second miss should show the way');
run('__q=[]');attr('course-answer','1');now();assert(!said().some(t=>t===run('COURSE_GUIDE.retry')),'success must not be called a miss');
// Word building does not store "finished".
open('ko-word-2',1);attr('learning-tile',1);attr('learning-tile',0);run('__q=[]');id('learningCheck');now();assert(!said().includes(run('COURSE_GUIDE.retry'))&&said().length,'finished word is praised only');
// A late reply never reaches the next activity.
open('num-more');attr('course-answer','0');run('courseHome("num");__q=[]');now();assert.deepEqual(said(),[]);
// Waiting: two prompts, then quiet until the child touches the screen again.
open('ko-line');run('sayAu.paused=true;utter=null;courseIdleCount=0;courseIdleStart()');
for(let i=0;i<8;i++){run('sayAu.paused=true;utter=null');const idle=[...tasks].filter(([,t])=>t.ms===12000||t.ms===20000);idle.forEach(([k,t])=>{tasks.delete(k);t.f();});}
assert.equal(said().length,2,'idle prompts must stop: '+said());
// Never interrupts speech.
open('ko-line');run('courseIdleStart();sayAu.paused=false');for(const [k,t] of [...tasks])if(t.ms===12000){tasks.delete(k);t.f();}assert.deepEqual(said(),[]);
// Following only the hand completes every practice activity.
const next={};for(const u of units)for(const [i,phase] of json('coursePhases(courseById('+JSON.stringify(u.id)+'))').entries()){
 if(phase==='write'||phase==='check')continue;
 for(const age of [3,4,5]){run('S.age='+age);open(u.id,i);let n=0;
  while(!run('courseGuideFinished(ACTIVE_COURSE)||!!ACTIVE_COURSE.walking')){assert(n++<24,'hand never finishes '+u.id+' '+phase);const sel=run('courseNudgeTarget(ACTIVE_COURSE.unit,"'+phase+'")'),m=sel.match(/^\[data-([\w-]+)="(.*)"\]$/);if(m)attr(m[1],m[2]);else id(sel.slice(1));
   // Repeat blocks: the friend walks on timers before the answer is judged.
   if(sel==='#loopRun')for(let k=0;k<40&&!run('courseGuideFinished(ACTIVE_COURSE)');k++)[...tasks].filter(([,t])=>t.ms===300||t.ms===360).forEach(([key,t])=>{tasks.delete(key);t.f();});
   if(['learning-choice'].includes(m?.[1]))break;if(/learningCheck/.test(sel))break;if(/focusCheck/.test(sel))break;}
 }next[u.type+':'+phase]=1;}
console.log(JSON.stringify({activitiesOpenedWithSpeech:opened,recordedLines:Object.keys(guide.files).length,handPathsComplete:Object.keys(next).length}));
