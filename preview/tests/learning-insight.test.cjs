/* Starting point, parent summary, sums and first sounds. Run from repository root: node preview/tests/learning-insight.test.cjs */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8'),harness=base.slice(0,base.indexOf('const units='));
const {run,json,attr,id}=new Function('require',harness+';return {run,json,attr,id};')(require);
const reset=()=>run('S.age=4;S.courseSessions={};S.courseSkills={};S.courseRecords=[];S.courseCompleted={};S.coursePositions={};S.coursePlacement={};ACTIVE_COURSE=null');
// Sums: right answers, never below zero or above ten, and three different choices that include the answer.
for(const u of json('COURSE_UNITS.filter(u=>u.type==="sum")')){assert.equal(u.answer,u.minus?u.a-u.b:u.a+u.b);assert(u.answer>0&&u.answer<=10);const q=json('courseDragQuestion(courseById("'+u.id+'"),"learn")');assert.equal(new Set(q.tiles).size,3,u.id);assert(q.tiles.includes(String(u.answer)));assert(q.tiles.every(t=>+t>0));}
// First sounds: the two baskets never share a sound, and every word starts with its letter.
const words=json('SOUND_WORDS');for(const [l,list] of Object.entries(words))for(const w of list)assert.equal(w[0],l);
for(const u of json('COURSE_UNITS.filter(u=>u.type==="onset")'))assert(u.pair[0]!==u.pair[1]&&u.pair.every(l=>words[l].length>=2),u.id);
// Placement: two questions a stage, in stage order.
for(const t of ['ko','en','num','seq']){const p=json('placementUnits("'+t+'")');assert.equal(p.length,run('courseTrack("'+t+'").stages.length')-1);p.forEach((list,i)=>{assert(list.length>=1&&list.length<=2);assert(list.every(u=>u.stage===i));});}
// A child who needs help at stage 3 starts there; nothing is recorded as learned or missed.
const place=(track,missAt)=>{reset();run('placementStart("'+track+'")');const s=run('S.courseSessions[courseKey("'+track+'")]');run('__s=S.courseSessions[courseKey("'+track+'")];__s.results=__s.queue.slice(0,'+(missAt<0?999:missAt+1)+').map((q,i)=>({unit:q.unit,phase:"check",evidence:i==='+missAt+'?"assisted":"independent-check"}));placementFinish(__s)');return json('S.coursePlacement[courseKey("'+track+'")]');};
run('var __s=null');
let r=place('ko',4);assert.equal(r.stage,run('courseById(placementUnits("ko").flat()[4].id).stage'));assert.equal(run('S.courseRecords.length'),0);assert.equal(json('S.courseCompleted')['4:ko']?.length||0,0);assert.equal(run('courseRecommended("ko").stage'),r.stage);
r=place('num',-1);assert.equal(r.stage,run('courseTrack("num").stages.length')-1);assert.equal(r.all,true);
r=place('en',0);assert.equal(r.stage,0);
// Really answered: the first question right, the second wrong at first. The second one decides, and nothing is saved as a lesson.
reset();run('placementStart("num")');
for(const wrongFirst of [false,true]){const t=json('ACTIVE_COURSE.session.queue[ACTIVE_COURSE.session.position]'),before=run('ACTIVE_COURSE.session.position'),ids=[...new Set(run('app.innerHTML').match(/data-course-answer="[^"]*"/g).map(x=>x.slice(20,-1)))];
 let right=null;for(const a of ids){run('ACTIVE_COURSE.session.draft=null;courseRun(ACTIVE_COURSE.session)');attr('course-answer',a);if(json('ACTIVE_COURSE.session.draft').finished){right=a;break;}}
 assert(right,t.unit);run('ACTIVE_COURSE.session.draft=null;courseRun(ACTIVE_COURSE.session)');if(wrongFirst)attr('course-answer',ids.find(a=>a!==right));attr('course-answer',right);id('courseActivityNext');if(!wrongFirst)assert.equal(run('ACTIVE_COURSE.session.position'),before+1);}
assert.equal(json('S.coursePlacement')['4:num'].stage,0);assert.equal(json('S.coursePlacement')['4:num'].questions,2);assert.equal(run('S.courseRecords.length'),0);assert.equal(run('Object.keys(S.courseSkills).length'),0);
// An unfinished placement can be left and picked up again.
reset();run('placementStart("seq")');id('focusBack');assert.equal(run('S.courseSessions[courseKey("seq")].placement'),true);id('courseStart');assert.equal(run('ACTIVE_COURSE.session.placement'),true);
// Parent summary counts only real checks, uses the latest result, and names mix-ups.
reset();run(`(()=>{const now=Date.now(),day=86400000,rec=(age,time,results)=>({age,time,track:'ko',unit:results[0].unit,title:'',results}),chk=(unit,evidence,missed=[],extra={})=>({unit,phase:'check',evidence,answer:{missed},...extra});
S.courseRecords=[rec(4,now,[chk('ko-final-공','assisted',['곰']),chk('ko-symbol-ㄷ','independent-check')]),rec(4,now-day,[chk('ko-final-공','assisted',['곰']),chk('ko-symbol-ㄷ','assisted',['ㄴ'])]),rec(4,now-9*day,[chk('num-add-2-1','assisted',['4'])]),rec(5,now,[chk('ko-final-달','assisted')]),rec(4,now,[chk('ko-final-책','assisted',[],{skipped:true}),{unit:'ko-final-책',phase:'learn',answer:{}}])];})()`);
const s=json('insightSummary()');assert.equal(s.days,2);assert.equal(s.lessons,3);assert.equal(s.checked,3);assert.equal(s.alone,1);assert.equal(s.weak[0].unit.id,'ko-final-공');assert.equal(s.weak[0].helped,2);assert(!s.weak.some(w=>w.unit.id==='ko-symbol-ㄷ'),'latest answer counts');assert.equal(s.mixed[0].times,2);assert.equal(s.mixed[0].picked,'곰');
const html=run('insightHTML()');assert(html.includes('받침 글자 ‘공’')&&html.includes('‘공’ 자리에서 ‘곰’ 고름')&&html.includes('2 더하기 1의 답으로 4 고름'));
reset();assert(run('insightHTML()').includes('수업을 한 번 마치면'));
// Old records without a list of wrong picks still open.
run('S.courseRecords=[{age:4,time:Date.now(),track:"ko",unit:"ko-symbol-ㄷ",title:"",results:[{unit:"ko-symbol-ㄷ",phase:"check",evidence:"assisted",answer:{tries:2}}]}]');assert.equal(json('insightSummary()').weak.length,1);
console.log(JSON.stringify({sums:20,firstSounds:10,placement:true,parentSummary:true}));
