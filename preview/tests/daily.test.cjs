/* Reproducible preflight for the 12-project release.
   Run from repository root: node preview/tests/journey.test.cjs.
   This runs real game functions with a small DOM/event double, not a real child or iOS device. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
function el(){return {classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{setProperty(){}},getAttribute(){return null},setAttribute(){},addEventListener(){},querySelector(){return el()},querySelectorAll(){return[]},hidden:false,scrollIntoView(){},innerHTML:'',dataset:{}};}
const root={_html:'',nodes:new Map(),get innerHTML(){return this._html},set innerHTML(v){this._html=v;this.nodes=new Map()},querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,el());return this.nodes.get(s)},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return[];const key=m[1],re=/<(?:button|textarea|select|div)\b[^>]*>/g,entries=[...this._html.matchAll(re)].map(a=>a[0]).filter(tag=>tag.includes('data-'+key+'="'));return entries.map((tag,i)=>{if(sel.includes(':not([disabled])')&&tag.includes('disabled'))return null;const val=tag.match(new RegExp('data-'+key+'="([^"]*)"'))?.[1];const k=key+':'+val+':'+i;if(!this.nodes.has(k)){const e=el();e.dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=val;this.nodes.set(k,e);}return this.nodes.get(k);}).filter(Boolean);}};
const tasks=new Map();let tid=0;
function schedule(f,ms){tasks.set(++tid,{f,ms});return tid}function cancel(i){tasks.delete(i)}function drain(){let n=0;while(tasks.size&&n++<200){const jobs=[...tasks];tasks.clear();for(const [_,t] of jobs)t.f();}assert(n<200,'endless timer');}
const notice=el();notice.querySelector=()=>el();
const audio={src:'',playbackRate:1,paused:true,play(){this.paused=false;this.onplaying?.();this.onended?.();return Promise.resolve()},pause(){this.paused=true}};
const synth={getVoices:()=>[],cancel(){},speak(x){x.onstart?.();x.onend?.();}};
const ctx={console,window:{__AV:JSON.parse(fs.readFileSync('voice/index.json')),speechSynthesis:synth},document:{getElementById:id=>id==='app'?root:id==='soundNotice'?notice:id==='voicePlayer'?audio:el(),querySelector:()=>null,addEventListener(){},hidden:false},localStorage:{getItem(){return null},setItem(){}},sessionStorage:{setItem(){}},setTimeout:schedule,clearTimeout:cancel,setInterval:()=>0,speechSynthesis:synth,SpeechSynthesisUtterance:function(t){this.text=t},Audio:function(){return audio},CSS:{escape:x=>String(x)},fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve({})})};
vm.createContext(ctx);
for(const f of ['preview/app.js','preview/story-art.js','preview/curriculum.js','preview/studio.js','preview/journey.js','preview/cast.js','preview/creative-worlds.js','preview/daily-learning.js','preview/guided-play.js','course.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace('Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);',''),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx);
run("indexAudio(window.__AV)");
function id(k){const b=root.querySelector('#'+k);assert.equal(typeof b.onclick,'function','missing click #'+k+' '+root.innerHTML.slice(0,60));b.onclick();}
function attr(k,v){const b=root.querySelectorAll('[data-'+k+']').find(x=>x.dataset[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]===String(v));assert(b&&typeof b.onclick==='function','missing click '+k+' '+v);b.onclick();}

run("S.strict=false;S.labRecords=[];S.studioWorks=[];S.dayPlans={};S.comparisons=[];S.missionDone={};S.age=3;");
const routes=JSON.parse(run("JSON.stringify(DAY_ROUTES)"));assert.equal(routes.length,12);
for(const r of routes){for(const p of r.projects)assert(run("!!getProject("+JSON.stringify(p)+")"));assert(run("!!worldById("+JSON.stringify(r.world)+")"));}
let fixture={};for(let day=1;day<=12;day++){const key="2026-12-"+day,p=JSON.parse(run("JSON.stringify(dailyPlanFor(3,"+JSON.stringify(key)+","+JSON.stringify(fixture)+",[]))"));fixture["3@"+key]=p;fixture["3@"+key].created=day;assert.equal(p.theme,day-1);}
assert.equal(new Set(Object.values(fixture).map(p=>p.theme)).size,12);
// All 12 alternate conditions, three ages, actual UI callbacks.
const trials=[];
const projects=JSON.parse(run('JSON.stringify(JOURNEY.map(m=>m.id))'));
for(let age=3;age<=5;age++){
 run("S.age="+age+";S.labRecords=[];S.strict=false;");
 for(const name of projects){
  run('projectIntro('+JSON.stringify(name)+')');assert(root.innerHTML.includes('새로운 조건'));id('playChallenge');
  const before=run('S.labRecords.length');
  if(name==='bridge'){for(const i of [1,2,3])attr('cell',i);id('try');drain();}
  if(name==='share'){const total=(age===3?4:age===4?6:9)+1,people=age===5?3:2;for(let j=0;j<total;j++)attr('add',j%people);id('try');}
  if(name==='story'){for(let j=0;j<4;j++)attr('choice',0);}
  if(name==='english'){attr('color',1);attr('toy',1);id('try');}
  if(name==='pattern'){const n=age;for(let j=0;j<n;j++)attr('pick',j%Math.min(4,age));id('try');attr('pick',1);id('try');}
  if(name==='invent'){attr('goal',1);attr('cell',0);attr('pick',1);attr('cell',1);id('try');}
  if(name==='shelter'){for(let j=0;j<age-1;j++){attr('plus',0);attr('plus',1);}id('roof');id('try');}
  if(name==='feelings'){attr('scene',1);attr('feeling',0);attr('act',0);}
  if(name==='stars'){attr('star',0);attr('star',1);attr('star',2);id('rotate');id('try');}
  if(name==='letters'){attr('con',1);attr('vowel',1);id('try');}
  if(name==='treasure'){attr('treasure',1);attr('place','island');}
  if(name==='wind'){attr('sail',age===3?1:2);id('try');drain();}
  assert(run('S.labRecords.length')>before,name+' age '+age+' new condition not recorded');
  const r=JSON.parse(run('JSON.stringify(S.labRecords[0])'));assert.equal(r.id,name);assert.equal(r.mode,1,name+' did not record variant');assert.equal(r.age,age);
  if(name==='bridge'){assert.equal(r.start,10);assert.equal(r.goal,4);assert.equal(r.path.at(-1),4);}
  if(name==='share')assert.equal(r.total,(age===3?4:age===4?6:9)+1);
  if(name==='pattern')assert.equal(r.unit.length,age);
  if(name==='shelter')assert.equal(r.need,age-1);
  if(name==='story')assert(r.story.includes('반디'));
  if(name==='stars')assert.deepEqual(r.points[0],[52,12]);
  if(name==='wind')assert.equal(r.distance,r.target);
  trials.push({id:name,age});tasks.clear();
 }
}
assert.equal(trials.length,36);
// Daily completion is tied to actual, same-age, same-day, same-activity records.
run("S.age=3;S.dayPlans={};S.labRecords=[];S.studioWorks=[];S.missionDone={};S.comparisons=[];");
run("dailyJourney()");assert(root.innerHTML.includes("오늘의 생각 모험"));
assert.equal(run("dailyStatus(currentDailyPlan()).count"),0);id("dailyProject");assert(root.innerHTML.includes("새로운 조건"));id("home");
run("const testPlan=currentDailyPlan();S.labRecords=[{id:testPlan.project,age:4,time:Date.now()}]");assert.equal(run("dailyStatus(testPlan).count"),0);
run("S.labRecords=[{id:testPlan.project,age:3,time:Date.now()}]");assert.equal(run("dailyStatus(testPlan).count"),1);
run("S.studioWorks=[{id:DAY_ROUTES[testPlan.theme].world,age:3,time:Date.now(),data:worldExample(DAY_ROUTES[testPlan.theme].world)}]");assert.equal(run("dailyStatus(testPlan).count"),2);
// The actual offline action is routed back to today's plan and increments only after the three steps.
run("dailyJourney()");id("dailyOffline");id("next");id("next");id("next");assert.equal(run("dailyStatus(testPlan).count"),3);assert(root.innerHTML.includes("오늘의 생각 모험"));
// Distinct comparison must ignore repeated identical outcomes.
run("S.labRecords=[{id:'bridge',age:3,time:Date.now(),tiles:[1,2,3],path:[5,0,1,2,3,4,9]},{id:'bridge',age:3,time:Date.now()-1,tiles:[3,2,1],path:[5,0,1,2,3,4,9]},{id:'bridge',age:3,time:Date.now()-2,tiles:[6,7,8],path:[5,6,7,8,9]}];");
assert.equal(run("distinctArtifacts('project','bridge').length"),2);
run("compareWays('project','bridge',()=>{})");assert(root.innerHTML.includes("두 생각을 비교해요"));attr("compare-choice",3);id("compareSave");assert.equal(run("S.comparisons.length"),1);assert.equal(run("S.comparisons[0].choice"),3);
run("S.growthNotes={};growthDashboard()");assert(root.innerHTML.includes("최근 7일"));assert(root.innerHTML.includes("종이 놀이 카드"));id("growthPrint");assert(root.innerHTML.includes("내가 만든 생각을 그려요"));id("printPrev");
assert.equal(run("growthWeek().length"),7);
for(const color of ['red','blue','yellow','green','pink'])for(const toy of ['car','ball','boat','bus'])assert(fs.statSync('preview/assets/world/toys/'+color+'-'+toy+'.webp').size>0);
for(const emotion of ['sad','surprised','worried','curious','happy','calm'])assert(fs.statSync('preview/assets/world/emotion-'+emotion+'.webp').size>0);
run("S.lessonEvents=[{sub:'ko',idx:0,title:SUBJ.ko.lessons[0].t,age:3,time:Date.now(),completed:true}];");assert(run("growthEvents().some(e=>e.kind==='practice')"));
assert(run("livingStoryArt([['bandi','반디'],['moon','달나라'],['star','별'],['help','도와요']]).includes('stage-moon.webp')"));
console.log(JSON.stringify({routes:12,dailySameDayRecord:true,alternateAgeRuns:trials.length,distinctComparison:true,weeklyRealRecords:true,printableOffline:true},null,2));
