/* Hangul content rules and the new play types. Run from repository root: node preview/tests/hangul-reading.test.cjs */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8'),harness=base.slice(0,base.indexOf('const units='));
const {run,json,attr,id,root}=new Function('require',harness+';return {run,json,attr,id,root};')(require);
const ko=json('courseUnits("ko")'),of=type=>ko.filter(u=>u.type===type);
assert.equal(ko.length,240);assert.deepEqual(['batchim','spell','ksentence','story'].map(t=>of(t).length),[12,20,20,20]);
const FINALS=[...' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'],finalOf=c=>FINALS[(c.charCodeAt(0)-0xac00)%28];
const SOUND={ㄱ:'ㄱ',ㄴ:'ㄴ',ㄷ:'ㄷ',ㅊ:'ㄷ',ㄹ:'ㄹ',ㅁ:'ㅁ',ㅂ:'ㅂ',ㅇ:'ㅇ'};
assert.equal(new Set(of('batchim').map(u=>SOUND[u.final])).size,7,'all seven final sounds');
for(const u of of('batchim')){assert.equal(run('courseAddFinal('+JSON.stringify(u.base)+','+JSON.stringify(u.final)+')'),u.letter);assert.equal(run('W('+JSON.stringify(u.word)+').ko'),u.letter);assert.equal(new Set(u.choices).size,3);}
const read=[...of('ksentence').map(u=>u.sentence),...of('story').flatMap(u=>[...u.pages.map(p=>p[0]),u.question]),...of('spell').map(u=>run('W("'+u.word+'").ko'))];
for(const text of read)for(const c of text.match(/[가-힣]/g))assert(!'ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ'.includes(finalOf(c)),'double final: '+text);
for(const u of of('spell'))assert([...run('W("'+u.word+'").ko')].some(c=>finalOf(c)!==' '),'no final: '+u.word);
for(const u of of('story')){assert.equal(u.pages.length,6);assert(fs.existsSync('preview/assets/'+u.stageArt+'.webp'));}
for(const w of [...of('story').flatMap(u=>[...u.answers,...u.pages.flatMap(p=>p[1])]),...of('ksentence').flatMap(u=>u.pairs.flat())])assert(fs.existsSync('preview/assets/story/'+w+'.webp'),w);
// Each sentence must need both words: one wrong picture shares the "who", the other the "what".
for(const u of of('ksentence')){const [a,b,c]=u.pairs;assert(b[0]===a[0]&&b[1]!==a[1]&&c[1]===a[1]&&c[0]!==a[0],u.sentence);}
const open=(unit,i=0,draft=null)=>run('S.age=4;S.courseSessions={};S.courseSkills={};S.courseRecords=[];courseStart("'+unit+'");ACTIVE_COURSE.session.position='+i+';ACTIVE_COURSE.session.results=Array('+i+').fill({phase:"learn"});ACTIVE_COURSE.session.draft='+JSON.stringify(draft)+';courseRun(ACTIVE_COURSE.session)'),draft=()=>json('ACTIVE_COURSE.session.draft'),q=(u,p)=>json('courseDragQuestion(courseById("'+u+'"),"'+p+'")');
// Lessons left half-way before this release still open.
open('ko-join-나',0,{initial:'ㄴ',vowel:null,tries:1,finished:false});assert.deepEqual(draft().placed,[null,null]);
open('ko-join-나',0,{initial:'ㄴ',vowel:'ㅏ',tries:1,finished:true});id('courseActivityNext');assert.equal(run('ACTIVE_COURSE.session.position'),1);
open('ko-symbol-ㄷ',0,{tries:1,hints:0,finished:true,firstResponseCorrect:true});id('courseActivityNext');assert.equal(run('ACTIVE_COURSE.session.position'),1);
// Wrong pieces come back, right ones stay, and nothing is placed twice.
let d=q('ko-spell-umbrella','learn');open('ko-spell-umbrella');const right=d.tiles.indexOf('우'),extra=d.tiles.findIndex(t=>!d.slots.includes(t));
attr('drag-tile',right);attr('drag-tile',right);assert.deepEqual(draft().placed,[right,null]);attr('drag-tile',extra);assert.deepEqual(draft().placed,[right,null]);assert.equal(draft().tries,1);assert(!draft().finished);attr('drag-tile',d.tiles.indexOf('산'));assert(draft().finished);
// Real drag: a drop on the place counts, a drop elsewhere and a cancelled drag do not.
open('ko-final-공');d=q('ko-final-공','learn');const tile=root.querySelectorAll('[data-drag-tile]')[d.tiles.indexOf('ㅇ')],ev=(x,y)=>({clientX:x,clientY:y,pointerId:1,isPrimary:true});
tile.onpointerdown(ev(400,400));tile.onpointermove(ev(500,500));tile.onpointerup(ev(500,500));assert.deepEqual(draft().placed,[null]);
tile.onpointerdown(ev(400,400));tile.onpointermove(ev(60,60));tile.onpointercancel(ev(60,60));tile.onpointerup(ev(60,60));assert.deepEqual(draft().placed,[null]);
tile.onpointerdown(ev(400,400));tile.onpointermove(ev(60,60));tile.onpointerup(ev(60,60));assert(draft().finished);
// Hidden letters: a wrong tap is a miss; found letters are kept after leaving.
open('ko-final-곰',1);const f=json('courseFindQuestion(courseById("ko-final-곰"))'),hits=f.items.flatMap((x,i)=>x.text===f.target?[i]:[]);attr('find-item',f.items.findIndex(x=>x.text!==f.target));assert.equal(draft().tries,1);attr('find-item',hits[0]);id('focusBack');id('courseStart');assert.deepEqual(draft().found,[hits[0]]);
// Turning pages quickly stops the earlier page.
open('ko-story-ball');run('var __say=say,__said=[];say=(p,o)=>{__said.push(p.at(-1)[0]);__say(p,o);}');id('courseStoryTurn');id('courseStoryTurn');assert.equal(json('__said').at(-1),of('story')[0].pages[2][0]);assert.equal(json('lastSpeech').length,1);id('courseStoryBack');assert.equal(draft().page,1);id('focusBack');id('courseStart');assert.equal(draft().page,1,'page is kept');
// A child who was already at the final consonants stays there: lessons added to earlier stages do not pull the child back.
run('S.courseSessions={};S.courseCompleted={"4:ko":courseUnits("ko").filter(u=>u.stage<6&&!["syllable","dots","pairs"].includes(u.type)).map(u=>u.id)};S.coursePositions={"4:ko":"ko-final-공"}');assert.equal(run('courseRecommended("ko").id'),'ko-final-공');assert.equal(run('courseNextUnit(courseById("ko-final-공")).stage'),6);
console.log(JSON.stringify({hangul:ko.length,finalSounds:7,noDoubleFinals:true,oldDraftsOpen:true,dragAndTap:true,storyPages:120}));
