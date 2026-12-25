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
for(const f of ['preview/app.js','preview/story-art.js','preview/curriculum.js','preview/studio.js','preview/journey.js','preview/cast.js','preview/creative-worlds.js','preview/daily-learning.js','preview/guided-play.js','course.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace('Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);',''),ctx,{filename:f});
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
