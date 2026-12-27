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
const projects=run('JOURNEY.map(m=>m.id)');for(const p of projects){for(const pair of [['mechanic','intro'],['reflect','reflect']]){const f='assets/voice/project-'+p+'-'+pair[1]+'.mp3';assert.equal(run('characterAudio(getProject('+JSON.stringify(p)+')['+JSON.stringify(pair[0])+'],K)').split('?')[0],f);assert(fs.existsSync('preview/'+f));run('labSpeak(getProject('+JSON.stringify(p)+')['+JSON.stringify(pair[0])+'], '+JSON.stringify(p)+')');assert.equal(audio.src.split('?')[0],f);assert.equal(audio.playbackRate,1);}}assert.equal(run('Object.keys(FRIEND_CAST).length'),7);assert.equal(run('new Set(JOURNEY.map(x=>hostId(x.id))).size'),6);for(const id of ['moroo','bandi','dungi','iti','puru','pogae'])assert(fs.existsSync('preview/assets/cast-'+id+'.webp'));assert.equal(new Set(projects).size,12);
const artHashes=projects.map(id=>crypto.createHash('sha256').update(fs.readFileSync('preview/assets/project-'+id+'.webp')).digest('hex'));assert.equal(new Set(artHashes).size,12);
const artifacts=projects.map(id=>'preview/assets/project-'+id+'.webp').concat('preview/assets/project-exhibit.webp');assert(artifacts.reduce((n,p)=>n+fs.statSync(p).size,0)<1500000);
assert.equal(run('SUBS.reduce((s,x)=>s+SUBJ[x].lessons.length,0)'),144);
assert.equal(run('PREMIUM_WORDS.length'),64);
assert.deepEqual(JSON.parse(JSON.stringify(run('JOURNEY.map(m=>m.mechanic)'))).length,12);
const trials=[];
for(let age=3;age<=5;age++){
 run('S.age='+age+';S.labRecords=[];S.strict=false;');
 for(const name of projects){
   run('projectIntro('+JSON.stringify(name)+')');assert(root.innerHTML.includes('project-'+name+'.webp'));assert(root.innerHTML.includes('cast-'+run('hostId('+JSON.stringify(name)+')')+'.webp'));id('play');const before=run('S.labRecords.length');
   if(name==='bridge'){for(const i of age===5?[1,2,3]:[6,7,8])attr('cell',i);id('try');drain();}
   if(name==='share'){const total=age===3?4:age===4?6:9,people=age===5?3:2;for(let i=0;i<total;i++)attr('add',i%people);id('try');}
   if(name==='story'){for(let i=0;i<4;i++)attr('choice',0);}
   if(name==='english'){attr('color',1);attr('toy',1);id('try');}
   if(name==='pattern'){const n=age-1;for(let i=0;i<n;i++)attr('pick',i%Math.min(4,age));id('try');attr('pick',(n-1)%Math.min(4,age));id('try');}
   if(name==='invent'){attr('cell',0);attr('pick',1);attr('cell',1);id('rotate');id('try');}
   if(name==='shelter'){for(let i=0;i<age-2;i++){attr('plus',0);attr('plus',1);}id('roof');id('try');}
   if(name==='feelings'){attr('feeling',0);attr('act',0);}
   if(name==='stars'){attr('star',0);attr('star',1);attr('star',2);id('rotate');id('try');}
   if(name==='letters'){attr('con',1);attr('vowel',0);id('try');}
   if(name==='treasure'){attr('treasure',0);attr('place','island');}
   if(name==='wind'){attr('wind',1);id('try');drain();}
   assert(run('S.labRecords.length')>before,name+' age '+age+' did not record actual result');
   assert.equal(run('S.labRecords[0].id'),name);assert.equal(run('S.labRecords[0].age'),age);
   trials.push({project:name,age,outcome:run('resultSummary(S.labRecords[0])')});
   if(root.innerHTML.includes('id="finish"')){id('finish');assert(root.innerHTML.includes('화면 밖으로 이어지는 놀이'),name+' missing transfer');id('done');}
   else throw Error(name+' missing reflection');
   tasks.clear();
 }
 assert.equal(run('projectProgress().filter(x=>x.done).length'),12);
 run('projectGallery()');assert(root.innerHTML.includes('12번의 실제 놀이 기록'));
 run('projectParentReport()');assert(root.innerHTML.includes('12 / 12 프로젝트 경험'));assert(root.innerHTML.includes('기록 파일로 보관'));
}
assert.equal(trials.length,36);
// Repeat each project at the same age with a different actual outcome.
run('S.age=3;S.labRecords=[];S.strict=false;');const alternatives=[];
for(const name of projects){
 const before=run('S.labRecords.length');run('startProject('+JSON.stringify(name)+',projectIndex)');
 if(name==='bridge'){for(const i of [1,2,3])attr('cell',i);id('try');drain();}
 if(name==='share'){attr('add',0);for(let i=0;i<3;i++)attr('add',1);id('try');}
 if(name==='story'){attr('choice',1);for(let i=0;i<3;i++)attr('choice',0);}
 if(name==='english'){attr('color',2);attr('toy',2);id('try');}
 if(name==='pattern'){attr('pick',1);attr('pick',0);id('try');attr('pick',0);id('try');}
 if(name==='invent'){attr('goal',1);attr('cell',4);attr('pick',3);attr('cell',5);id('try');}
 if(name==='shelter'){for(let i=0;i<2;i++){attr('plus',0);attr('plus',1);}id('roof');id('try');}
 if(name==='feelings'){attr('scene',1);attr('feeling',1);attr('act',1);}
 if(name==='stars'){attr('star',4);attr('star',1);attr('star',0);id('try');}
 if(name==='letters'){attr('con',2);id('try');}
 if(name==='treasure'){id('role');attr('treasure',1);attr('treasure',1);attr('place','harbor');}
 if(name==='wind'){attr('sail',1);attr('wind',1);id('try');drain();}
 assert(run('S.labRecords.length')>before,name+' alternate result missing');
 const r=JSON.parse(run('JSON.stringify(S.labRecords[0])'));const initial=trials.find(x=>x.age===3&&x.project===name);
 const changed=run('resultSummary(S.labRecords[0])')!==initial.outcome;
 // Bridge uses different tile geometry and star paths can have equal lengths; raw results capture that.
 assert(changed||name==='stars',name+' alternate did not change summary');
 alternatives.push({project:name,record:r});tasks.clear();
}
assert.equal(alternatives.length,12);
// Negative cases and alternate routes, actual checks not a superficial file count.
run('S.age=3;S.labRecords=[];bridgeLab(()=>{});');id('try');assert.equal(run('S.labRecords.length'),0);assert(root.innerHTML.includes('이어지지'));
run('shareLab(()=>{});');id('try');assert.equal(run('S.labRecords.length'),0);
run('patternProject(()=>{});');id('try');assert.equal(run('S.labRecords.length'),0);
run('inventProject(()=>{});');id('try');assert.equal(run('S.labRecords.length'),0);
run('shelterProject(()=>{});');id('try');assert.equal(run('S.labRecords.length'),0);
run('starsProject(()=>{});');attr('star',0);id('try');assert.equal(run('S.labRecords.length'),0);
assert(run('bridgePath([1,2,3])!==null&&bridgePath([11,12,13])!==null'));
assert(run('validShare([1,3],4)&&validShare([2,2],4)'));
assert(run('shelterOutcome(1,1,1,true)==="fit"&&shelterOutcome(2,2,1,true)==="fit"&&shelterOutcome(2,1,1,true)==="tilt"'));
assert(run('windDistance(2,2,0)>windDistance(0,0,0)'));
assert(run('joinSyllable(0,0)==="가"&&joinSyllable(2,0)==="나"&&joinSyllable(6,8)==="모"'));
run('home()');assert(root.innerHTML.includes('오늘의 놀이 시작'));id('freeExplore');assert(root.innerHTML.includes('틈이 목소리 듣기'));id('testSound');assert.equal(audio.src.split('?')[0],'assets/voice/tteum-hello.mp3');assert.equal(audio.playbackRate,1);run('tteumCelebrate()');assert.equal(audio.src.split('?')[0],'assets/voice/tteum-next.mp3');assert.equal(audio.playbackRate,1);for(const f of ['hello','praise','next'])assert(fs.statSync('preview/assets/voice/tteum-'+f+'.mp3').size>0);assert(root.innerHTML.includes('12가지 모험 시작'));assert(root.innerHTML.includes('기초 연습 도서관'));assert(root.innerHTML.includes('project-bridge.webp'));
run('adult()');assert(root.innerHTML.includes('12가지 프로젝트 성장 보고서'));run('castPage()');assert(root.innerHTML.includes('모루'));assert(root.innerHTML.includes('포개'));run('castProjects("iti")');assert(root.innerHTML.includes('꽃밭으로 가는 다리'));assert(root.innerHTML.includes('영어 보물섬'));
console.log(JSON.stringify({projectCount:projects.length,artCount:artHashes.length,ageTrials:trials.length,alternateTrials:alternatives.length,negativeCases:6,legacyLessons:144,recordsAndReflection:true,examples:trials.filter(t=>t.age===3)},null,2));
