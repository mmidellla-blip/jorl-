// New play kinds, sticker garden, daily review and the way ahead. Shares the DOM double of subject-curriculum.test.cjs.
const fs0=require('fs'),src=fs0.readFileSync(__dirname+'/subject-curriculum.test.cjs','utf8');eval(src.slice(0,src.indexOf("const units=json('COURSE_UNITS')")).replace(/^(const|let) /gm,'var '));
const units=json('COURSE_UNITS'),draft=()=>json('ACTIVE_COURSE.session.draft'),pos=()=>run('ACTIVE_COURSE.session.position');
const open=(u,p=0)=>{run('S.age=4;S.courseSessions={};S.courseSkills={};courseStart('+JSON.stringify(u)+');ACTIVE_COURSE.session.position='+p+';ACTIVE_COURSE.session.results=Array.from({length:'+p+'},()=>({phase:"learn"}));courseRun(ACTIVE_COURSE.session)');};
// Content facts.
for(const u of units.filter(u=>u.type==='syllable')){const j=u.jamo;assert.equal(run('storyCompose('+JSON.stringify(j[0])+','+JSON.stringify(j[1])+')'),u.letter);assert(u.title.startsWith(u.letter),u.title);}
const rhymeEnd=[['cat','hat'],['dog','frog'],['moon','spoon'],['car','star'],['house','mouse'],['bee','tree','key'],['bear','chair'],['clock','sock'],['train','plane'],['bed','bread']],family=w=>rhymeEnd.findIndex(f=>f.includes(w));
for(const u of units.filter(u=>u.type==='rhyme')){u.pairs.forEach(([a,b])=>assert.equal(family(a),family(b),a+b));assert.equal(new Set(u.pairs.map(p=>family(p[0]))).size,3,u.id);}
for(const u of units.filter(u=>u.type==='bond'))assert.equal(u.a+u.answer,u.whole);
for(const u of units.filter(u=>['route','loop'].includes(u.type)))assert(u.goalCell!==u.start&&u.goalCell>=0,u.id);
for(const u of units.filter(u=>u.id.startsWith('seq-maze')))assert(u.commands.length>=5,u.id+' is too short');
for(const u of units){const words=u.words||(u.pairs||[]).flat().concat(u.picture||[]);for(const w of words)assert((w==='key'&&run('!!W("key")')||run('PREMIUM_WORDS.includes('+JSON.stringify(w)+')')),'no picture '+w);}
// Balloons: a wrong one is a miss, popped ones stay popped after leaving.
open('ko-syllable-가');let q=json('coursePopQuestion(courseById("ko-syllable-가"))'),bad=q.findIndex(x=>x.text!=='가'),good=q.findIndex(x=>x.text==='가');attr('pop-item',bad);assert.equal(draft().tries,1);attr('pop-item',good);id('focusBack');id('courseStart');assert.deepEqual(draft().found,[good]);
// Cards: a wrong pair closes again and costs nothing; an open card survives leaving.
open('ko-pairs-cat');let c=json('coursePairCards(courseById("ko-pairs-cat"))'),other=c.findIndex(x=>x.key!==c[0].key);attr('pair-card',0);id('focusBack');id('courseStart');assert.deepEqual(draft().open,[0]);attr('pair-card',other);drain();assert.deepEqual(draft().open,[]);assert.equal(draft().tries,0);
attr('pair-card',0);attr('pair-card',other);attr('pair-card',c.findIndex((x,i)=>i&&i!==other));assert.equal(draft().open.length,1,'third card starts a new turn');
// Dots: out of order is refused.
open('num-dots-5');attr('dot-item',2);assert.equal(draft().count,0);attr('dot-item',0);assert.equal(draft().count,1);
// Repeat blocks: a wrong count walks, returns and can be changed.
open('seq-loop-three');id('loopRun');drain();assert.equal(draft().finished,false);assert(root.innerHTML.includes('별에 닿지 않았어요'));attr('loop-more',0);attr('loop-more',0);id('loopRun');drain();assert(draft().finished);
open('seq-loop-corner');id('loopRun');id('focusBack');drain();assert(!root.innerHTML.includes('loop-board'),'walking must stop after leaving');
// The hand points at a real button for every new activity.
for(const u of units.filter(u=>['syllable','pairs','dots','loop','clock','espell','rhyme','teen','bond'].includes(u.type))){open(u.id);const t=run('courseNudgeTarget(courseById('+JSON.stringify(u.id)+'),"learn")'),m=t&&t.match(/data-([\w-]+)="(.*)"\]/);assert(m,u.id+' '+t);assert(root.innerHTML.includes('data-'+m[1]+'="'+m[2]+'"'),u.id+' '+t);}
// A choice that was wrong cannot be pressed again.
open('num-clock-3',1);attr('course-answer','9');assert.equal(root.querySelectorAll('[data-course-answer]').length,3);assert(/data-course-answer="9"[^>]*disabled/.test(root.innerHTML));
// Sticker only for the first time; the garden keeps places.
const finish=u=>{run('S.courseSessions={};courseStart('+JSON.stringify(u)+');ACTIVE_COURSE.session.results=coursePhases(courseById('+JSON.stringify(u)+')).map(phase=>({phase,evidence:"independent-check",tries:1,hints:0}));ACTIVE_COURSE.session.queue=coursePhases(courseById('+JSON.stringify(u)+')).map(phase=>({unit:'+JSON.stringify(u)+',phase,review:false}));courseFinish(ACTIVE_COURSE.session)');};
run('S.courseStickers=[];S.courseRecords=[];S.courseCompleted={};S.courseSkills={}');finish('num-count-1');assert.equal(run('S.courseStickers.length'),1);assert(root.innerHTML.includes('새 스티커'));finish('num-count-1');assert.equal(run('S.courseStickers.length'),1);assert(!root.innerHTML.includes('새 스티커'));
run('courseGarden()');attr('garden-new',0);const s0=json('S.courseStickers[0]');assert(s0.x>0&&s0.y>0);run('courseGarden()');assert(root.innerHTML.includes('data-garden-sticker="0"'));
run('S.courseStickers=[{w:"nothing"},null,{w:"cat"}];courseGarden()');assert.equal(run('S.courseStickers.length'),1);run('S.courseStickers="x";courseHome("num")');
run('S.courseStickers=STICKER_WORDS.map(w=>({w}))');assert.equal(run('courseAward(true)'),null);
// Three lessons done alone in a stage: offer the next stage; one helped answer removes the offer.
run('S.courseRecords=[];S.courseCompleted={}');for(const u of ['num-teen-11','num-teen-12'])finish(u);assert(!root.innerHTML.includes('courseJump'));finish('num-teen-13');assert(root.innerHTML.includes('id="courseJump"'));id('courseJump');assert.equal(run('courseById(ACTIVE_COURSE.session.unit).stage'),6);
run('S.courseRecords[1].results.at(-1).evidence="supported"');assert.equal(run('courseJump(courseById("num-teen-13"))'),null);
// Daily review: hardest first, own subject only, clears what is now known.
run('S.courseSessions={};S.courseSkills={};for(const u of ["num-teen-11","num-bond-3-1","num-clock-3","ko-syllable-나"])courseObserve(courseById(u),{phase:"check",tries:u==="num-clock-3"?3:1,hints:0},false,1)');
const r=json('courseRefreshItems("num")');assert.equal(r.length,3);assert.equal(r[0].unit,'num-clock-3');run('courseHome("num")');id('refreshStart');assert.equal(run('courseSession("num").refresh'),true);
const recordsBefore=run('S.courseRecords.length');for(const [i,item] of r.entries()){const u=units.find(x=>x.id===item.unit);assert.equal(pos(),i);attr('course-answer',u.answer??u.hour);id('courseActivityNext');}
assert.equal(run('S.courseRecords.length'),recordsBefore+1);assert(root.innerHTML.includes('복습을 다 했어요'));assert.equal(run('courseSession("num")'),null);assert.equal(run('courseRefreshItems("num").length'),0);assert.equal(run('courseRefreshItems("ko").length'),1);
assert.equal(json('courseWeek()').length,7);assert(json('courseWeek()').at(-1).lessons>0);run('insightHTML()');
console.log(JSON.stringify({newKinds:9,units:units.length,garden:true,refresh:true,ahead:true}));
