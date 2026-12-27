/* Reproducible preflight for the 12-project release.
   Run from repository root: node preview/tests/journey.test.cjs.
   This runs real game functions with a small DOM/event double, not a real child or iOS device. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
function el(){const listeners={};return {getBoundingClientRect(){return {left:0,top:0,width:100,height:100}},setPointerCapture(){},releasePointerCapture(){},insertAdjacentHTML(where,html){this.innerHTML+=html},fire(k,p){listeners[k]?.({pointerId:1,clientX:p[0],clientY:p[1],isPrimary:true,preventDefault(){}})},isConnected:true,offsetWidth:30,removeAttribute(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{setProperty(){}},getAttribute(){return null},setAttribute(){},addEventListener(k,f){listeners[k]=f},querySelector(){return el()},querySelectorAll(){return[]},hidden:false,scrollIntoView(){},innerHTML:'',dataset:{}};}
const root={_html:'',nodes:new Map(),get innerHTML(){return this._html},set innerHTML(v){this._html=v;this.nodes=new Map()},querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,el());return this.nodes.get(s)},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return[];const key=m[1],re=/<(?:button|textarea|select|div)\b[^>]*>/g,entries=[...this._html.matchAll(re)].map(a=>a[0]).filter(tag=>tag.includes('data-'+key+'="'));return entries.map((tag,i)=>{if(sel.includes(':not([disabled])')&&tag.includes('disabled'))return null;const val=tag.match(new RegExp('data-'+key+'="([^"]*)"'))?.[1];const k=key+':'+val+':'+i;if(!this.nodes.has(k)){const e=el();e.dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=val;this.nodes.set(k,e);}return this.nodes.get(k);}).filter(Boolean);}};
const tasks=new Map();let tid=0;
function schedule(f,ms){tasks.set(++tid,{f,ms});return tid}function cancel(i){tasks.delete(i)}function drain(){let n=0;while(tasks.size&&n++<200){const jobs=[...tasks];tasks.clear();for(const [_,t] of jobs)t.f();}assert(n<200,'endless timer');}
const notice=el();notice.querySelector=()=>el();
const audio={src:'',playbackRate:1,paused:true,play(){this.paused=false;this.onplaying?.();this.onended?.();return Promise.resolve()},pause(){this.paused=true}};
const synth={getVoices:()=>[],cancel(){},speak(x){x.onstart?.();x.onend?.();}};
const ctx={console,window:{__AV:JSON.parse(fs.readFileSync('voice/index.json')),speechSynthesis:synth},document:{getElementById:id=>id==='app'?root:id==='soundNotice'?notice:id==='voicePlayer'?audio:el(),querySelector:()=>null,addEventListener(){},hidden:false},localStorage:{getItem(){return null},setItem(){}},sessionStorage:{setItem(){}},setTimeout:schedule,clearTimeout:cancel,setInterval:()=>0,speechSynthesis:synth,SpeechSynthesisUtterance:function(t){this.text=t},Audio:function(){return audio},CSS:{escape:x=>String(x)},fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve({})})};
vm.createContext(ctx);
for(const f of ['preview/app.js','preview/story-art.js','preview/curriculum.js','preview/studio.js','preview/journey.js','preview/cast.js','preview/creative-worlds.js','preview/daily-learning.js','preview/guided-play.js','preview/discovery-play.js','preview/handwriting.js','preview/learning-path.js','preview/story-missions.js','preview/story-literacy.js','course.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace('Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);',''),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx);
run('indexAudio(window.__AV);S.strict=false;');
const json=x=>JSON.parse(run('JSON.stringify('+x+')'));
function id(k){const b=root.querySelector('#'+k);assert.equal(typeof b.onclick,'function','missing #'+k);b.onclick();}
function attr(k,v){const b=root.querySelectorAll('[data-'+k+']').find(x=>x.dataset[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]===String(v));assert(b&&typeof b.onclick==='function','missing '+k+'='+v);b.onclick();}
function draw(points){const b=root.querySelector('#writingBoard');b.fire('pointerdown',points[0]);for(const p of points.slice(1))b.fire('pointermove',p);b.fire('pointerup',points.at(-1));}
function route({n,board:b}){const q=[[b.start,[]]],seen=new Set([b.start]);while(q.length){const [p,path]=q.shift();if(p===b.goal)return path;for(const [d,dy,dx] of [['up',-1,0],['right',0,1],['down',1,0],['left',0,-1]]){const y=Math.floor(p/n)+dy,x=p%n+dx,k=y*n+x;if(y<0||y>=n||x<0||x>=n||seen.has(k)||b.blocks.includes(k))continue;seen.add(k);q.push([k,[...path,d]]);}}throw Error('unsolvable route');}
function solveMission(chapter,age){
 const type=run('storyUnit('+chapter+').mission');
 if(type==='share'){id('missionCheck');for(let i=0;i<3;i++)for(let j=0;j<(age===3?1:2);j++)attr('share-add',i);id('missionCheck');id('missionCheck');}
 if(type==='post'){for(const word of ['cat','dog','hat']){attr('post-letter',word);attr('post-house',word);}id('missionNext');}
 if(type==='shelter'){id('missionCheck');attr('pillar-plus',0);attr('pillar-plus',0);attr('pillar-plus',1);id('missionRoof');id('missionCheck');id('missionCheck');}
 if(type==='shadow'){id('missionPredict');assert.equal(run('S.learningSession.draft.predict'),false);attr('sun','left');attr('sun','right');id('missionPredict');attr('shadow-answer','right');id('missionNext');}
 if(type==='shop'){id('missionCheck');const order=json('storyOrder()');for(const [word,n] of Object.entries(order))for(let i=0;i<n;i++)attr('shop-add',word);id('missionCheck');id('missionCheck');}
 if(type==='route'){for(const d of route(json('storyRouteBoard()')))attr('focus-dir',d);id('focusCodeRun');drain();id('focusCodeNext');}
 if(type==='sail'){id('missionLaunch');assert.equal(run('S.learningSession.draft.finished'),false);attr('sail-setting','sail:2');id('missionLaunch');id('missionLaunch');}
 if(type==='pattern'){for(let r=0;r<2;r++)attr('pattern-choice',run('storyPatternQuestion('+r+').answer'));id('missionNext');}
}
let units=0,steps=0,written=0,skipped=0;const mechanics=new Set(),plans=new Set();
for(const age of [3,4,5])for(let chapter=0;chapter<8;chapter++){
 run('S.age='+age+';S.learningSession=null;S.learningRecords=[];S.learningSkills={};S.learningPosition={};learningStart('+chapter+');');
 const c=json('LEARNING_CHAPTERS['+chapter+']'),plan=json('storyPlan('+chapter+')');plans.add(plan.join(','));mechanics.add(run('storyUnit('+chapter+').mission'));
 assert.equal(run('S.learningSession.queue.length'),plan.length);assert(!plan.includes('count')&&!plan.includes('make'),'unrelated generic fillers remain');
 for(const kind of plan){
  const before=run('S.learningSession.position');
  if(kind==='match'){attr('learning-choice',c.id);id('learningNext');}
  else if(kind==='syllable'){const jamo=json('storyUnit('+chapter+').jamo');id('missionCheck');assert.equal(run('S.learningSession.position'),before);attr('jamo-initial',jamo[0]);attr('jamo-vowel',jamo[1]);id('missionCheck');id('missionCheck');}
  else if(kind==='letter'){attr('case-letter',c.word[0]);id('missionNext');}
  else if(kind==='build'){
   id('learningCheck');assert.equal(run('S.learningSession.position'),before);
   const tray=[...c.word].reverse(),used=[];for(const letter of c.word){const i=tray.findIndex((x,j)=>x===letter&&!used.includes(j));used.push(i);attr('learning-tile',i);}
   id('focusBack');id('focusStart');assert.deepEqual(json('S.learningSession.draft.chosen'),used);id('learningCheck');const b=root.querySelector('#learningNext');b.onclick();b.onclick();assert.equal(run('S.learningSession.position'),before+1,'double callback advances twice');
  }else if(kind==='write'){if(chapter%2===0){for(const stroke of json('writingGuide('+JSON.stringify(c.trace[0])+','+JSON.stringify(c.trace[1])+')'))draw(stroke);id('writingDone');written++;}else{id('learningSkipWrite');skipped++;}}
  else if(kind==='mission'){solveMission(chapter,age);}
  else if(kind==='sentence'){attr('sentence-choice',c.id);assert.equal(run('S.learningSession.position'),before,'sentence can finish before listening');id('sentenceListen');attr('sentence-choice',c.id);id('missionNext');}
  else if(kind==='recall'){
   assert(root.innerHTML.includes('mission-recall-word'));assert(!root.innerHTML.includes('class="learning-object"'),'recall reveals target picture');
   const stateBefore=run('S.learningSession.position');attr('recall-choice',c.id);assert.equal(run('S.learningSession.position'),stateBefore,'answer skips confirmation');id('missionNext');
  }
  steps++;
 }
 assert.equal(run('S.learningSession'),null);assert.equal(run('learningRecords().length'),1);const record=json('learningRecords()[0]');assert.equal(record.results.length,plan.length);assert(record.results.find(r=>r.kind==='mission').answer.type===run('storyUnit('+chapter+').mission'));
 assert.equal(record.results.find(r=>r.kind==='recall').evidence,'independent-choice');assert.equal(run('S.learningSkills['+JSON.stringify(age+':'+c.lang+':'+c.word+':recognize')+'].evidence'),'independent-check');
 assert.equal(!!record.results.find(r=>r.kind==='write').skipped,chapter%2!==0);assert(root.innerHTML.includes('story')||root.innerHTML.includes('learning-artifact'));units++;
}
assert.equal(mechanics.size,8);assert(plans.size>=4,'all units repeat one sequence');assert.equal(written,12);assert.equal(skipped,12);
for(const sentence of ['I see a cat.','I see the sun.','I see a dog.','I see a hat.'])assert(run('audioFile('+JSON.stringify(sentence)+',E)'),'missing recorded sentence '+sentence);
// A retry or help must never be recorded as an independent first response.
run('S.age=3;S.learningSkills={};learningStart(0);const recallIndex=S.learningSession.queue.findIndex(x=>x.kind==="recall");S.learningSession.position=recallIndex;S.learningSession.results=Array.from({length:recallIndex},()=>({kind:"practice"}));learningRun(S.learningSession);');
attr('recall-choice','tree');id('focusBack');id('focusStart');assert.equal(run('S.learningSession.draft.tries'),1);attr('recall-choice','picnic');id('missionNext');assert.equal(run('learningRecords()[0].results.at(-1).evidence'),'supported-check');assert.equal(run('S.learningSkills["3:ko:사과:recognize"].independentChecks'),0);
run('learningStart(0);S.learningSession.position=S.learningSession.queue.length-1;S.learningSession.results=Array.from({length:S.learningSession.position},()=>({kind:"practice"}));learningRun(S.learningSession);');id('recallHelp');attr('recall-choice','picnic');id('missionNext');assert.equal(run('learningRecords()[0].results.at(-1).answer.supportUsed'),true);assert.equal(run('S.learningSkills["3:ko:사과:recognize"].evidence'),'supported-check');
// Delayed checks have their own evidence. Guided practice is not mastery.
run('S.learningSkills={};const observed={chapter:0,kind:"recall",cycle:0,review:false};learningObserve(observed,{tries:1,hints:0,evidence:"independent-choice"},1000);');assert.equal(run('S.learningSkills["3:ko:사과:recognize"].due'),1000+86400000);
run('observed.review=true;learningObserve(observed,{tries:1,hints:0,evidence:"independent-choice"},1000+86400000);');assert.equal(run('S.learningSkills["3:ko:사과:recognize"].due'),1000+4*86400000);
run('learningObserve(observed,{tries:2,hints:1,evidence:"supported-check"},1000+4*86400000);');assert.equal(run('S.learningSkills["3:ko:사과:recognize"].stage'),0);
assert.equal(run('learningDue(4,Number.MAX_SAFE_INTEGER).length'),0);assert.equal(run('learningQueue(0,0,3,Number.MAX_SAFE_INTEGER).filter(i=>i.review).length'),0,'duplicate check inserted before same story');
run('S.learningSkills={};for(let i=0;i<8;i++)learningObserve({chapter:i,kind:"recall",cycle:0},{tries:1,hints:0,evidence:"independent-choice"},1);');assert.equal(run('learningDue(3,Number.MAX_SAFE_INTEGER).length'),2);
assert.equal(run('storyCompose("ㅂ","ㅐ")'),'배');assert.equal(run('storyCompose("ㄴ","ㅓ")'),'너');assert.equal(run('storyShelterOutcome([4,4],true)'),'fit');assert.equal(run('storyShelterOutcome([3,4],true)'),'tilt');assert.equal(run('storySailDistance(2,2,1)'),4);
// Preserve valid older sessions and do not manufacture independent evidence.
run('S.learningSession={version:1,age:3,chapter:0,cycle:0,position:0,queue:["match","build","write","count","code","make"].map(kind=>({kind,chapter:0,cycle:0})),results:[]};');assert(run('learningSession()'),'old session lost');
run('S.learningEvidenceVersion=0;S.learningSkills={"3:ko:사과:match":{age:3,key:"ko:사과:match",stage:2,observations:2,ref:{kind:"match",chapter:0,cycle:0}}};learningUpgrade();');assert.equal(run('S.learningSkills["3:ko:사과:recognize"].independentChecks'),0);assert.equal(run('S.learningSkills["3:ko:사과:recognize"].stage'),0);
run('localStorage.setItem=()=>{throw Error("quota")};learningStart(0);');assert.equal(run('LEARNING_STORAGE_FAILED'),true);
console.log(JSON.stringify({units,steps,written,skipped,distinctStoryMechanics:mechanics.size,distinctSequences:plans.size,independentCheckSeparated:true,retryAndHelpPersist:true,oldSessionsPreserved:true,reviewLimit:2,storageFailureHandled:true}));
