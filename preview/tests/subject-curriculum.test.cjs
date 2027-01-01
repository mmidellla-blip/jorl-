/* Reproducible preflight for the 12-project release.
   Run from repository root: node preview/tests/journey.test.cjs.
   This runs real game functions with a small DOM/event double, not a real child or iOS device. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
function el(){const listeners={};return {getBoundingClientRect(){return {left:0,top:0,right:100,bottom:100,width:100,height:100}},setPointerCapture(){},releasePointerCapture(){},insertAdjacentHTML(where,html){this.innerHTML+=html},fire(k,p){listeners[k]?.({pointerId:1,clientX:p[0],clientY:p[1],isPrimary:true,preventDefault(){}})},isConnected:true,offsetWidth:30,removeAttribute(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{setProperty(){}},getAttribute(){return null},setAttribute(){},addEventListener(k,f){listeners[k]=f},querySelector(){return el()},querySelectorAll(){return[]},hidden:false,scrollIntoView(){},innerHTML:'',dataset:{}};}
const root={insertAdjacentHTML(){},_html:'',nodes:new Map(),get innerHTML(){return this._html},set innerHTML(v){this._html=v;this.nodes=new Map()},querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,el());return this.nodes.get(s)},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return[];const key=m[1],re=/<(?:button|textarea|select|div)\b[^>]*>/g,entries=[...this._html.matchAll(re)].map(a=>a[0]).filter(tag=>tag.includes('data-'+key+'="'));return entries.map((tag,i)=>{if(sel.includes(':not([disabled])')&&tag.includes('disabled'))return null;const val=tag.match(new RegExp('data-'+key+'="([^"]*)"'))?.[1];const k=key+':'+val+':'+i;if(!this.nodes.has(k)){const e=el();e.dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=val;this.nodes.set(k,e);}return this.nodes.get(k);}).filter(Boolean);}};
const tasks=new Map();let tid=0;
function schedule(f,ms){tasks.set(++tid,{f,ms});return tid}function cancel(i){tasks.delete(i)}function drain(){let n=0;while(tasks.size&&n++<200){const jobs=[...tasks].filter(([,t])=>!(t.ms>=12000));/* waiting prompts need real time */tasks.clear();if(!jobs.length)break;for(const [_,t] of jobs)t.f();}assert(n<200,'endless timer');}
const notice=el();notice.querySelector=()=>el();
const audio={src:'',playbackRate:1,paused:true,play(){this.paused=false;this.onplaying?.();this.onended?.();return Promise.resolve()},pause(){this.paused=true}};
const synth={getVoices:()=>[],cancel(){},speak(x){x.onstart?.();x.onend?.();}};
const ctx={console,window:{__AV:JSON.parse(fs.readFileSync('voice/index.json')),speechSynthesis:synth},document:{getElementById:id=>id==='app'?root:id==='soundNotice'?notice:id==='voicePlayer'?audio:el(),querySelector:()=>null,addEventListener(){},hidden:false},localStorage:{getItem(){return null},setItem(){}},sessionStorage:{setItem(){}},setTimeout:schedule,clearTimeout:cancel,setInterval:()=>0,speechSynthesis:synth,SpeechSynthesisUtterance:function(t){this.text=t},Audio:function(){return audio},CSS:{escape:x=>String(x)},fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve({})})};
vm.createContext(ctx);
for(const f of ['preview/app.js','preview/story-art.js','preview/curriculum.js','preview/studio.js','preview/journey.js','preview/cast.js','preview/creative-worlds.js','preview/daily-learning.js','preview/guided-play.js','preview/discovery-play.js','preview/handwriting.js','preview/learning-path.js','preview/story-missions.js','preview/story-literacy.js','preview/lesson-guide.js','preview/subject-curriculum.js','preview/hangul-reading.js','preview/more-lessons.js','preview/skill-lessons.js','preview/wider-lessons.js','preview/subject-activities.js','preview/play-activities.js','preview/learning-insight.js','preview/skill-play.js','preview/make-checks.js','preview/deeper-lessons.js','preview/thinking-lessons.js','preview/everyday-lessons.js','preview/course-path.js','preview/course-rewards.js','preview/play-world.js','preview/story-edition.js','preview/book-shelf.js','course.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace('Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);',''),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx);
run('indexAudio(window.__AV);S.strict=false;');
const json=x=>JSON.parse(run('JSON.stringify('+x+')'));
function id(k){const b=root.querySelector('#'+k);assert.equal(typeof b.onclick,'function','missing #'+k);b.onclick();}
function attr(k,v){const b=root.querySelectorAll('[data-'+k+']').find(x=>x.dataset[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]===String(v));assert(b&&typeof b.onclick==='function','missing '+k+'='+v);b.onclick();}
function draw(points){const b=root.querySelector('#writingBoard');b.fire('pointerdown',points[0]);points.slice(1).forEach(p=>b.fire('pointermove',p));b.fire('pointerup',points.at(-1));}
function route({n,board:b}){const q=[[b.start,[]]],seen=new Set([b.start]);while(q.length){const [p,path]=q.shift();if(p===b.goal)return path;for(const [dir,dy,dx] of [['up',-1,0],['right',0,1],['down',1,0],['left',0,-1]]){const y=Math.floor(p/n)+dy,x=p%n+dx,k=y*n+x;if(y<0||y>=n||x<0||x>=n||seen.has(k)||b.blocks.includes(k))continue;seen.add(k);q.push([k,[...path,dir]]);}}throw Error('unreachable');}
run(fs.readFileSync('preview/tests/make-steps.js','utf8'));
/* Answers a check made with make-checks.js; false for the kinds that are still a choice. */
function make(u,phase='check'){const steps=json('makeSteps(courseById('+JSON.stringify(u)+'),'+JSON.stringify(phase)+')');if(!steps)return false;for(const [k,v] of steps)k==='#'?id(v):attr(k,v);return true;}
const units=json('COURSE_UNITS');assert.equal(units.length,695);assert.equal(new Set(units.map(u=>u.id)).size,695);let completed=0,written=0,steps=0;
for(const age of [3,4,5])for(const u of units){
 run('S.age='+age+';S.courseSessions={};S.courseSkills={};S.courseRecords=[];courseStart('+JSON.stringify(u.id)+');');
 assert.equal(run('S.courseSubject'),u.track);const phases=json('coursePhases(courseById('+JSON.stringify(u.id)+'))');assert.equal(run('ACTIVE_COURSE.session.queue.length'),phases.length);assert(run('ACTIVE_COURSE.session.queue.every(item=>courseById(item.unit).track===ACTIVE_COURSE.session.track)'));
 for(const phase of phases){
  const before=run('ACTIVE_COURSE.session.position');
  if(phase==='write'){
   const group=u.group||json('LEARNING_CHAPTERS['+u.chapter+'].trace')[0],letter=u.letter||json('LEARNING_CHAPTERS['+u.chapter+'].trace')[1];
   if(units.indexOf(u)%2){id('courseSkipWrite');}else{for(const stroke of json('writingGuide('+JSON.stringify(group)+','+JSON.stringify(letter)+')'))draw(stroke);id('writingDone');written++;}
  }else if(make(u.id,phase)){id('courseActivityNext');}
  else if((u.play==='find'&&phase==='learn')||(u.type==='batchim'&&phase==='practice')){const q=json('courseFindQuestion(courseById('+JSON.stringify(u.id)+'))');assert.equal(q.items.filter(x=>x.text===q.target).length,3);q.items.forEach((x,i)=>{if(x.text===q.target)attr('find-item',i);});id('courseActivityNext');}
  else if((['batchim','spell','join','vocab','sum','onset','phrase'].includes(u.type)&&phase==='learn')||(u.type==='ksentence'&&phase==='practice')){const q=json('courseDragQuestion(courseById('+JSON.stringify(u.id)+'),'+JSON.stringify(phase)+')'),used=[];for(const want of q.slots){const k=q.tiles.findIndex((x,i)=>x===want&&!used.includes(i));used.push(k);attr('drag-tile',k);}id('courseActivityNext');}
  else if(u.type==='onset'){const w=json('SOUND_WORDS['+JSON.stringify(u.pair[1])+']').at(-1);attr('course-answer',w);id('courseActivityNext');}
  else if(u.type==='ksentence'){attr('course-answer','0');id('courseActivityNext');}
  else if(u.type==='story'){if(phase==='learn')for(let i=1;i<u.pages.length;i++)id('courseStoryTurn');else attr('course-answer',u.answers[0]);id('courseActivityNext');}
  else if(u.type==='symbol'){attr('course-answer',u.letter);id('courseActivityNext');}
  else if(u.type==='case'){attr('case-letter',u.letter);id('missionNext');}
  else if(u.type==='word'){
   const c=json('LEARNING_CHAPTERS['+u.chapter+']');
   if(phase==='learn'){attr('learning-choice',c.id);id('learningNext');}
   else if(phase==='practice'){const tray=[...c.word].reverse(),used=[];for(const letter of c.word){const k=tray.findIndex((x,i)=>x===letter&&!used.includes(i));used.push(k);attr('learning-tile',k);}id('learningCheck');id('learningNext');}
   else{attr('recall-choice',c.id);id('missionNext');}
  }else if(u.type==='sentence'){
   const c=json('LEARNING_CHAPTERS['+u.chapter+']');
   if(phase==='learn'){id('sentenceListen');attr('sentence-choice',c.id);id('missionNext');}
   else if(phase==='practice'){const words=run('courseSentence(courseById('+JSON.stringify(u.id)+'))').slice(0,-1).split(' '),tray=[...words].reverse();for(const word of words)attr('sentence-tile',tray.indexOf(word));id('courseSentenceCheck');id('courseSentenceCheck');}
   else{attr('course-answer',c.id);id('courseActivityNext');}
  }else if(u.type==='count'&&phase==='learn'){for(let i=0;i<u.target;i++)id('focusAdd');id('focusCheck');id('focusNext');}
  else if(['share','order'].includes(u.type)&&phase==='check'){const q=json('courseMathQuestion(courseById('+JSON.stringify(u.id)+'))');attr('course-answer',q.target);id('courseActivityNext');}
  else if(u.type==='compare'){const q=json('courseCompareQuestion(courseById('+JSON.stringify(u.id)+'),'+(phase==='check')+')');attr('course-answer',q.target);id('courseActivityNext');}
  else if(u.type==='pattern'){const q=json('coursePatternQuestion(courseById('+JSON.stringify(u.id)+'),false)');attr('course-answer',q.answer);id('courseActivityNext');}
  else if(u.type==='share'){for(let i=0;i<3;i++)for(let j=0;j<(age===3?1:2);j++)attr('share-add',i);id('missionCheck');id('missionCheck');}
  else if(u.type==='order'){for(const [word,n] of Object.entries(json('storyOrder()')))for(let i=0;i<n;i++)attr('shop-add',word);id('missionCheck');id('missionCheck');}
  else if(u.type==='route'){
   for(let i=0;i<(u.initial?.length||0);i++)id('focusUndo');for(const d of route(json('courseRouteBoard(courseById('+JSON.stringify(u.id)+'))')))attr('focus-dir',d);id('focusCodeRun');drain();id('focusCodeNext');
  }else if(['syllable','pairs','dots','loop','clock','espell','rhyme','teen','bond'].includes(u.type)){
   const U='courseById('+JSON.stringify(u.id)+')',drag=()=>{const q=json('courseDragQuestion('+U+','+JSON.stringify(phase)+')'),used=[];assert.equal(q.slots.every(s=>q.tiles.includes(s)),true,'no tile '+u.id);for(const s of q.slots){const k=q.tiles.findIndex((x,i)=>x===s&&!used.includes(i));used.push(k);attr('drag-tile',k);}id('courseActivityNext');};
   if(phase==='check'){
    // One right answer among different choices, whatever the kind.
    const target=json('courseRhymeQuestion('+U+')').same;
    const shown=root.querySelectorAll('[data-course-answer]').map(b=>b.dataset.courseAnswer);assert(shown.length>=3&&new Set(shown).size===shown.length,'repeated choices '+u.id);attr('course-answer',target);id('courseActivityNext');
   }else if(u.type==='syllable'&&phase==='learn'){json('coursePopQuestion('+U+')').forEach((x,i)=>{if(x.text===u.letter)attr('pop-item',i);});id('courseActivityNext');}
   else if(u.type==='pairs'){const cards=json('coursePairCards('+U+')');assert.equal(cards.length,6);for(const key of new Set(cards.map(c=>c.key)))cards.forEach((c,i)=>{if(c.key===key)attr('pair-card',i);});id('courseActivityNext');}
   else if(u.type==='dots'){u.items.forEach((_,i)=>attr('dot-item',i));id('courseActivityNext');}
   else if(u.type==='clock'){attr('course-answer',u.hour);id('courseActivityNext');}
   else if(u.type==='loop'){u.loops.forEach(([,t],i)=>{for(let k=1;k<t;k++)attr('loop-more',i);});id('loopRun');drain();id('courseActivityNext');}
   else drag();
  }else throw Error('unsolved '+u.type+' '+phase);
  steps++;
  if(phase!==phases.at(-1))assert.equal(run('ACTIVE_COURSE.session.position'),before+1,'phase did not advance '+u.id+' '+phase);
 }
 assert.equal(run('courseRecords().length'),1);assert.equal(run('courseRecords()[0].track'),u.track);assert.equal(run('courseRecords()[0].results.length'),phases.length);assert.equal(run('courseRecords()[0].results.at(-1).evidence'),'independent-check');assert(root.innerHTML.includes('다음 '+json('COURSE_TRACKS['+JSON.stringify(u.track)+'].name'))||root.innerHTML.includes('다시 연습하기'));
 id('courseNext');assert.equal(run('S.courseSubject'),u.track,'next changed subject');if(run('ACTIVE_COURSE!==null'))assert.equal(run('ACTIVE_COURSE.session.track'),u.track);completed++;
}
// Reviews must stay in their track, even with overdue work in all subjects.
run('S.age=3;S.courseSessions={};S.courseSkills={};for(const track of Object.keys(COURSE_TRACKS)){const u=courseUnits(track)[1];courseObserve(u,{phase:"check",tries:1,hints:0},false,1)}');
for(const track of ['ko','en','num','seq']){const q=json('courseQueue(courseUnits('+JSON.stringify(track)+')[0],Number.MAX_SAFE_INTEGER)');assert(q.some(i=>i.review));assert(q.every(i=>units.find(u=>u.id===i.unit).track===track));}
// Switching tabs preserves a separate draft and phase in both subjects.
run('S.courseSkills={};S.courseSessions={};courseStart("ko-word-2");');attr('learning-choice','tree');id('learningNext');attr('learning-tile',1);const koDraft=json('courseSession("ko").draft');run('courseHome("en");courseStart("en-letter-c");');attr('case-letter','c');id('missionNext');assert.equal(run('courseSession("en").position'),1);run('courseHome("ko");');id('courseStart');assert.deepEqual(json('courseSession("ko").draft'),koDraft);assert.equal(run('courseSession("en").position'),1);
// A wrong first choice cannot become an independent check after navigating away.
run('courseStart("num-count-2");const cs=ACTIVE_COURSE.session;cs.position=cs.queue.length-1;cs.results=Array.from({length:cs.position},()=>({phase:"learn"}));cs.draft=null;courseRun(cs);');id('makeAdd');id('makeDone');id('focusBack');id('courseStart');assert.equal(run('ACTIVE_COURSE.session.draft.tries'),1);id('makeAdd');id('makeDone');id('courseActivityNext');assert.equal(run('courseRecords()[0].results.at(-1).evidence'),'supported-check');
// No English/Korean story mission is inserted into a language lesson.
for(const u of units.filter(u=>['ko','en'].includes(u.track)))assert(!json('coursePhases(courseById('+JSON.stringify(u.id)+'))').includes('mission'));
assert(units.filter(u=>u.track==='ko'&&u.type==='join').every(u=>json('courseUnits("ko")').findIndex(x=>x.id===u.id)<json('courseUnits("ko")').findIndex(x=>x.type==='word')));
console.log(JSON.stringify({subjects:4,units:695,ageRuns:completed,phaseInputs:steps,actualWriting:written,subjectScopedReviews:true,sameSubjectNext:true,independentTrackDrafts:true,retryEvidencePreserved:true}));
