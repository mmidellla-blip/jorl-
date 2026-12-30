/* Checks answered by making. Run from repository root: node preview/tests/make-checks.test.cjs */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8');
const {run,json,attr,id,root,make}=new Function('require',base.slice(0,base.indexOf('const units='))+';return {run,json,attr,id,root,make};')(require);
const units=json('COURSE_UNITS'),J=JSON.stringify,draft=()=>json('ACTIVE_COURSE.session.draft'),q=(u,p='check')=>json('makeQuestion(courseById('+J(u)+'),'+J(p)+')');
const open=(u,phase='check',value=null)=>run('S.age=4;S.courseSessions={};S.courseSkills={};courseStart('+J(u)+');ACTIVE_COURSE.session.position=coursePhases(courseById('+J(u)+')).indexOf('+J(phase)+');ACTIVE_COURSE.session.results=Array(ACTIVE_COURSE.session.position).fill({phase:"learn"});ACTIVE_COURSE.session.draft='+J(value)+';courseRun(ACTIVE_COURSE.session)');
const level=n=>run('S.courseRecords='+J(n===0?[]:['ko','en','num','seq'].flatMap(track=>[1,2,3,4].map(()=>({age:4,track,unit:units.find(u=>u.track===track).id,time:1,results:[{phase:'check',evidence:n>0?'independent-check':'supported-check'}]})))));
// Every question, at every level: solvable, no duplicate pieces that confuse, never already solved, real alternatives.
let made=0;
for(const n of [-1,0,1]){level(n);assert.equal(run('S.age=4,courseLevel("ko")'),n);
 for(const u of units){const p=u.type==='story'?'practice':'check',x=q(u.id,p);if(!x)continue;made++;
  if(x.kind==='slots'){for(const s of new Set(x.slots))assert(x.tiles.filter(t=>t===s).length>=x.slots.filter(t=>t===s).length,'missing piece '+u.id);
   if(!x.anyOrder&&x.slots.length>1)assert(!x.slots.every((s,i)=>x.tiles[i]===s),'pieces lie in order: '+u.id);
   assert(x.tiles.length>=2&&x.tiles.length>=x.slots.length&&x.tiles.length<=x.slots.length+4,u.id+' '+x.tiles);
   if(x.slots.length===1)assert(x.tiles.length>=3,u.id);assert(x.tiles.every(t=>t!=null&&t!==''),u.id);}
  if(x.kind==='catch'){assert.equal(x.items.filter(i=>i.text===x.target).length,x.total,u.id);assert(x.items.length>=x.total+3&&x.items.every(i=>i.text),u.id);}
  if(x.kind==='serve')assert(x.answer>0&&x.answer<=10,u.id);if(x.kind==='pad')assert(x.answer>0&&x.answer<=99,u.id);
  if(x.kind==='trace')assert(x.steps.length>=1&&x.steps.length===u.predict.length||x.steps.at(-1)==='outside',u.id);
  if(p==='check'){open(u.id);assert(!root.innerHTML.includes('courseActivityNext'),u.id+' opens finished');make(u.id);assert.equal(draft().tries,1,u.id+' level '+n);id('courseActivityNext');}
 }}
level(0);
// More or fewer confusable pieces, never a different answer.
const pieces=n=>{level(n);return q('ko-syllable-가').tiles.length;};assert(pieces(-1)<pieces(0)&&pieces(0)<pieces(1));level(0);
// Listening questions never show the answer before help; reading questions never say it.
for(const u of units.filter(u=>['spell','espell','syllable','batchim','teen'].includes(u.type))){open(u.id);const body=root.innerHTML.slice(root.innerHTML.indexOf('mission-scene')),answer=u.type==='teen'?String(u.answer):u.type==='spell'?run('W('+J(u.word)+').ko'):u.letter||u.word;assert(!body.includes('>'+answer+'<'),'answer is on screen: '+u.id);}
// Any help or second try is written down as such; two misses open the help.
open('num-add-2-1');attr('make-digit',4);id('makeDone');assert.deepEqual(draft().missed,['4']);assert.equal(draft().hints,0);attr('make-digit',5);id('makeDone');assert.equal(draft().hints,1);assert(root.innerHTML.includes('course-help'));attr('make-digit',3);id('makeDone');id('courseActivityNext');assert.equal(run('S.courseRecords[0].results.at(-1).evidence'),'supported-check');
open('num-add-2-1');id('courseActivityHelp');attr('make-digit',3);id('makeDone');id('courseActivityNext');assert.equal(run('S.courseRecords[0].results.at(-1).evidence'),'supported-check');
// Work in progress survives leaving; drafts of the older checks open too.
open('num-count-3');id('makeAdd');id('makeAdd');id('focusBack');id('courseStart');assert.equal(draft().value,2);attr('make-take',0);assert.equal(draft().value,1);
open('ko-spell-shoe','check',{tries:1,hints:0,finished:false,missed:['sock']});assert.equal(draft().value.every(x=>x===null),true);assert.equal(draft().tries,1);
open('ko-spell-shoe','check',{tries:1,hints:0,finished:true,firstResponseCorrect:true,missed:[]});id('courseActivityNext');
open('ko-syllable-가','check',{tries:0,hints:0,finished:false,value:[99,null]});assert.deepEqual(draft().value,[null,null]);
// Wrong pieces come back, right ones stay; the made syllable is what the parent sees.
open('ko-syllable-가');let x=q('ko-syllable-가');attr('drag-tile',x.tiles.findIndex(t=>!x.slots.includes(t)&&'ㄴㅋ'.includes(t)));attr('drag-tile',x.tiles.indexOf('ㅏ'));assert.equal(draft().value[0],null);assert(draft().value[1]!==null);assert(['나','카'].includes(draft().missed[0]));
// Who and what may be placed in either order.
const s=units.find(u=>u.type==='ksentence');open(s.id);x=q(s.id);for(const w of [...x.slots].reverse())attr('drag-tile',x.tiles.indexOf(w));assert(draft().finished&&draft().tries===1);
// Following arrows: a wrong cell is a miss and the walk stays; the puddle itself counts as "cannot go".
const walls=units.filter(u=>u.predict&&q(u.id).wall);assert(walls.length>0);for(const u of walls){x=q(u.id);open(u.id);x.steps.slice(0,-1).forEach(c=>attr('make-cell',c));attr('make-cell',x.wall);assert(draft().finished,u.id);}
open('seq-two');attr('make-cell',8);assert.equal(draft().value,0);assert.equal(draft().tries,1);
// Story order: the hand leads through it and pages are three different pictures.
for(const u of units.filter(u=>u.type==='story')){assert.equal(u.order.length,3);assert.deepEqual([...u.order].sort((a,b)=>a-b),u.order);assert.equal(new Set(u.order.map(i=>J(u.pages[i][1]))).size,3,u.id);open(u.id,'practice');for(let k=0;k<3;k++)attr('drag-tile',run('courseNudgeTarget(ACTIVE_COURSE.unit,"practice")').match(/"(\d+)"/)[1]);assert(draft().finished,u.id);}
// Share of pick-one questions, counting every kind of choice button.
let total=0,pick=0;for(const u of units)for(const phase of json('coursePhases(courseById('+J(u.id)+'))')){total++;open(u.id,phase);if(/data-(course-answer|learning-choice|recall-choice|case-letter|sentence-choice)=/.test(root.innerHTML)||u.type==='sentence'&&phase==='learn')pick++;}
assert(pick/total<.2,'too many choices: '+pick+' of '+total);
console.log(J({madeQuestions:made,activities:total,pickOne:pick,pickShare:+(pick/total*100).toFixed(1)}));
