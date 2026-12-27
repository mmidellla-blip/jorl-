/* Reproducible preflight for the 12-project release.
   Run from repository root: node preview/tests/journey.test.cjs.
   This runs real game functions with a small DOM/event double, not a real child or iOS device. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
function el(){return {isConnected:true,offsetWidth:30,removeAttribute(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{setProperty(){}},getAttribute(){return null},setAttribute(){},addEventListener(){},querySelector(){return el()},querySelectorAll(){return[]},hidden:false,scrollIntoView(){},innerHTML:'',dataset:{}};}
const root={_html:'',nodes:new Map(),get innerHTML(){return this._html},set innerHTML(v){this._html=v;this.nodes=new Map()},querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,el());return this.nodes.get(s)},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return[];const key=m[1],re=/<(?:button|textarea|select|div)\b[^>]*>/g,entries=[...this._html.matchAll(re)].map(a=>a[0]).filter(tag=>tag.includes('data-'+key+'="'));return entries.map((tag,i)=>{if(sel.includes(':not([disabled])')&&tag.includes('disabled'))return null;const val=tag.match(new RegExp('data-'+key+'="([^"]*)"'))?.[1];const k=key+':'+val+':'+i;if(!this.nodes.has(k)){const e=el();e.dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=val;this.nodes.set(k,e);}return this.nodes.get(k);}).filter(Boolean);}};
const tasks=new Map();let tid=0;
function schedule(f,ms){tasks.set(++tid,{f,ms});return tid}function cancel(i){tasks.delete(i)}function drain(){let n=0;while(tasks.size&&n++<200){const jobs=[...tasks];tasks.clear();for(const [_,t] of jobs)t.f();}assert(n<200,'endless timer');}
const notice=el();notice.querySelector=()=>el();
const audio={src:'',playbackRate:1,paused:true,play(){this.paused=false;this.onplaying?.();this.onended?.();return Promise.resolve()},pause(){this.paused=true}};
const synth={getVoices:()=>[],cancel(){},speak(x){x.onstart?.();x.onend?.();}};
const ctx={console,window:{__AV:JSON.parse(fs.readFileSync('voice/index.json')),speechSynthesis:synth},document:{getElementById:id=>id==='app'?root:id==='soundNotice'?notice:id==='voicePlayer'?audio:el(),querySelector:()=>null,addEventListener(){},hidden:false},localStorage:{getItem(){return null},setItem(){}},sessionStorage:{setItem(){}},setTimeout:schedule,clearTimeout:cancel,setInterval:()=>0,speechSynthesis:synth,SpeechSynthesisUtterance:function(t){this.text=t},Audio:function(){return audio},CSS:{escape:x=>String(x)},fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve({})})};
vm.createContext(ctx);
for(const f of ['preview/app.js','preview/story-art.js','preview/curriculum.js','preview/studio.js','preview/journey.js','preview/cast.js','preview/creative-worlds.js','preview/daily-learning.js','preview/guided-play.js','preview/discovery-play.js','course.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace('Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);',''),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx);
run("indexAudio(window.__AV)");
function id(k){const b=root.querySelector('#'+k);assert.equal(typeof b.onclick,'function','missing click #'+k+' '+root.innerHTML.slice(0,60));b.onclick();}
function attr(k,v){const b=root.querySelectorAll('[data-'+k+']').find(x=>x.dataset[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]===String(v));assert(b&&typeof b.onclick==='function','missing click '+k+' '+v);b.onclick();}

run('S.strict=false;S.focusRecords=[];');
let completed=0;
for(let age=3;age<=5;age++){
 run('S.age='+age+';');
 for(const topic of ['seq','num','ko','en','make']){
  const before=run('S.focusRecords.length');
  run('startFocus('+JSON.stringify(topic)+',()=>{});');assert(root.innerHTML.includes('focus-movie'));id('demoNext');
  for(let round=0;round<2;round++){
    if(topic==='seq'){
      const setup=JSON.parse(run('JSON.stringify(focusBoard(S.age,'+round+'))'));
      const {n,board:b}=setup;
      const x=b.goal%n-b.start%n, y=Math.floor(b.goal/n)-Math.floor(b.start/n);
      // incorrect move: outside board, verify completion does not advance
      if(round===0&&age>3){attr('focus-dir','left');id('focusCodeRun');drain();assert.equal(run('S.focusRecords.length'),before);id('focusUndo');}
      for(let i=0;i<x;i++)attr('focus-dir','right');
      for(let i=0;i<-y;i++)attr('focus-dir','up');
      id('focusCodeRun');drain();id('focusCodeNext');
    }else if(topic==='num'){
      const q=JSON.parse(run('JSON.stringify(focusRound(focusById("num"),S.age,'+round+'))'));
      id('focusCheck');assert.equal(run('S.focusRecords.length'),before);
      for(let i=0;i<q.target;i++)id('focusAdd');id('focusCheck');id('focusNext');
    }else if(topic==='make'){
      const q=JSON.parse(run('JSON.stringify(focusRound(focusById("make"),S.age,'+round+'))'));
      attr('focus-choice',q.props[0]);id('focusCheck');id('focusNext');
    }else{
      const q=JSON.parse(run('JSON.stringify(focusRound(focusById("'+topic+'"),S.age,'+round+'))'));
      attr('focus-choice',q.options[1][0]);assert.equal(run('S.focusRecords.length'),before);attr('focus-choice',q.target[0]);id('focusNext');
    }
  }
  assert.equal(run('S.focusRecords.length'),before+1);
  assert.equal(run('S.focusRecords[0].answers.length'),2);completed++;
 }
}
assert.equal(run('growthEvents(3).filter(x=>x.kind==="focus").length'),5);
assert.equal(run('focusToday(3,"2099-1-1",[]).id'),'seq');
console.log(JSON.stringify({completed,eachAge:3,topics:5,wrongAnswersDoNotComplete:true,focusResults:true}));

// Tangible counting is bounded even if a disabled control is invoked directly.
run('S.age=3;window.discoveryResult=null;discoveryTask(focusById("num"),0,(a,n)=>window.discoveryResult={answer:a,tries:n},()=>{});');
const nq=JSON.parse(run('JSON.stringify(focusRound(focusById("num"),3,0))'));
id('focusTake');assert(root.innerHTML.includes('지금 <b>0</b>개'));
for(let i=0;i<nq.max+3;i++)id('focusAdd');
assert(root.innerHTML.includes('지금 <b>'+nq.max+'</b>개'));
id('focusCheck');assert.equal(ctx.window.discoveryResult,null);
while(root.innerHTML.includes('지금 <b>'+nq.max+'</b>개'))id('focusTake');
run('discoveryTask(focusById("num"),0,(a,n)=>window.discoveryResult={answer:a,tries:n},()=>{});');
for(let i=0;i<nq.target;i++)id('focusAdd');id('focusCheck');id('focusNext');
assert.equal(ctx.window.discoveryResult.answer.count,nq.target);

// Creative choices produce different visible results, and comparing two is preserved.
run('discoveryTask(focusById("make"),0,(a,n)=>window.discoveryResult={answer:a,tries:n},()=>{});');
attr('focus-choice','boat');id('focusCheck');assert(root.innerHTML.includes('effect-float'));
id('focusTryAnother');attr('focus-choice','apple');id('focusCheck');assert(root.innerHTML.includes('effect-share'));id('focusNext');
assert.equal(ctx.window.discoveryResult.answer.experiments.length,2);
assert.equal(ctx.window.discoveryResult.answer.experiments[0].result,'float');
assert.equal(ctx.window.discoveryResult.answer.experiments[1].result,'share');
ctx.experimentAnswer=ctx.window.discoveryResult.answer;
assert(run('discoveryRecordDetail(experimentAnswer,0)').includes('배를 띄워'));
assert(run('discoveryRecordDetail(experimentAnswer,0)').includes('사과를 나누며'));
for(const [r,props]of [[0,['umbrella','boat','apple']],[1,['flower','key','star']]])assert.equal(new Set(props.map(p=>run('discoveryEffect('+r+','+JSON.stringify(p)+').kind'))).size,3);
assert.equal(run('discoveryEffect(0,"unknown")'),null);
assert.equal(run('discoveryNameSentence("꽃")'),'그림의 이름은 꽃이에요.');
assert.equal(run('discoveryNameSentence("사과")'),'그림의 이름은 사과예요.');

// Listening comes before seeing the written answer. Replays rotate content by actual completion.
run('discoveryTask(focusById("en"),0,()=>{},()=>{});');
assert(root.innerHTML.includes('어떤 색일까요?'));assert(!root.innerHTML.includes('focus-color-sample'));
const enq=JSON.parse(run('JSON.stringify(focusRound(focusById("en"),3,0))'));
attr('focus-choice',enq.target[0]);assert(root.innerHTML.includes('<span>'+enq.target[1]+'</span>'));
const prior=run('focusRound(focusById("ko"),3,0).target[0]');
run('S.focusRecords.push({age:3,id:"ko",complete:true});');
assert.notEqual(run('focusRound(focusById("ko"),3,0).target[0]'),prior);
run('focusHome();');assert.equal(root.querySelectorAll('[data-discovery-topic]').length,5);
for(const age of [3,4,5])for(const cycle of [0,1,2,3])for(const round of [0,1]){
 ctx.oldRecords=run('S.focusRecords');
 run('S.focusRecords=Array.from({length:'+cycle+'},()=>({age:'+age+',id:"num",complete:true}));');
 const q=JSON.parse(run('JSON.stringify(focusRound(focusById("num"),'+age+','+round+'))'));
 assert(q.target>=1&&q.target<=q.max);
 ctx.restoreRecords=ctx.oldRecords;run('S.focusRecords=restoreRecords;');
}
ctx.URLSearchParams=URLSearchParams;ctx.location={search:'?play=num'};
run('privateFilmEntry=false;home();');assert(root.innerHTML.includes('discovery-basket'));assert(!root.innerHTML.includes('focus-movie'));
console.log('Count boundaries, six creative outcomes, experiment history, listen-first learning, varied replays and direct topic navigation verified.');

// A failed automatic narration never shows the blocking toast; an explicit test
// still shows its diagnostic, then the short timeout dismisses it.
run('window.speechSynthesis=null;');
let hear=root.querySelector('#hear'),attrs={};
hear.setAttribute=(k,v)=>{attrs[k]=v};hear.removeAttribute=(k)=>delete attrs[k];
ctx.document.querySelector=(x)=>x==='#app #hear'?hear:null;
run('say([["not a recorded utterance",K]]);');
assert.equal(notice.hidden,true);assert.equal(attrs['data-audio-unavailable'],'true');
run('say([["not a recorded utterance",K]],{test:true});');
assert.equal(notice.hidden,false);drain();assert.equal(notice.hidden,true);
console.log('Automatic voice failure stays non-blocking; explicit test notices auto-dismiss.');

// First-time controls stay complete, and completion leads straight to another topic.
run('S.age=3;startFocus("seq",()=>{},{skipDemo:true});');
assert.deepEqual(root.querySelectorAll('[data-focus-dir]').map(x=>x.dataset.focusDir),['up','left','right','down']);
for(let round=0;round<2;round++){
 for(let i=0;i<round+1;i++)attr('focus-dir','right');
 id('focusCodeRun');drain();
 assert(root.querySelector('.focus-task-prompt').innerHTML.includes('focus-cheer'));
 id('focusCodeNext');
}
id('focusContinue');
assert(root.innerHTML.includes('discovery-num'));
assert(!root.innerHTML.includes('focus-movie'));
console.log('Four compass directions, success feedback and uninterrupted next-topic entry verified.');
