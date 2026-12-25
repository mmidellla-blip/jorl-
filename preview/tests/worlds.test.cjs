/* Reproducible preflight for the 12-project release.
   Run from repository root: node preview/tests/journey.test.cjs.
   This runs real game functions with a small DOM/event double, not a real child or iOS device. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
function el(){return {classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{setProperty(){}},getAttribute(){return null},setAttribute(){},addEventListener(){},querySelector(){return el()},querySelectorAll(){return[]},hidden:false,scrollIntoView(){},innerHTML:'',dataset:{}};}
const root={_html:'',nodes:new Map(),get innerHTML(){return this._html},set innerHTML(v){this._html=v;this.nodes=new Map()},querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,el());return this.nodes.get(s)},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return[];const key=m[1],re=/<(?:button|textarea|select|div)\b[^>]*>/g,html=this._html+[...this.nodes.values()].map(n=>n.innerHTML||"").join(""),entries=[...html.matchAll(re)].map(a=>a[0]).filter(tag=>tag.includes('data-'+key+'="'));return entries.map((tag,i)=>{if(sel.includes(':not([disabled])')&&tag.includes('disabled'))return null;const val=tag.match(new RegExp('data-'+key+'="([^"]*)"'))?.[1];const k=key+':'+val+':'+i;if(!this.nodes.has(k)){const e=el();e.dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=val;this.nodes.set(k,e);}return this.nodes.get(k);}).filter(Boolean);}};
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

// World simulations and real UI callbacks at each supported age.
function commandSolution(n,b){
 const key=(p,m)=>p+"-"+m,goal=(1<<b.packages.length)-1,q=[[b.start,0,[]]],seen=new Set([key(b.start,0)]);
 while(q.length){const [at,mask,steps]=q.shift();if(at===b.goal&&mask===goal)return steps;for(const [dir,d] of Object.entries({up:[-1,0],right:[0,1],down:[1,0],left:[0,-1]})){const y=Math.floor(at/n)+d[0],x=at%n+d[1],p=y*n+x;if(x<0||x>=n||y<0||y>=n||b.blocks.includes(p))continue;const ix=b.packages.indexOf(p),m=ix<0?mask:mask|(1<<ix);if(!seen.has(key(p,m))){seen.add(key(p,m));q.push([p,m,[...steps,dir]]);}}}return null;
}
run("S.strict=false;S.studioWorks=[];S.studioNotes={};");
let played=0;
assert(run("WORLDS.length")===4);
for(let age=3;age<=5;age++){
 run("S.age="+age+";");
 // Garden: isolated tile does not receive water; all real branches connect.
 const d=JSON.parse(run("JSON.stringify(gardenSetup(S.age))"));
 assert.equal(run("waterReach("+d.n+","+d.source+",["+d.flowers[0]+"],"+JSON.stringify(d.rocks)+").length"),1);
 run("gardenWorld(()=>{});");let reachable=[d.source],seen=new Set(reachable);
 for(let j=0;j<reachable.length;j++){
   const p=reachable[j],ns=JSON.parse(run("JSON.stringify(aroundCell("+p+","+d.n+"))"));
   for(const x of ns)if(!seen.has(x)&&!d.rocks.includes(x)){seen.add(x);reachable.push(x);attr("garden-cell",x);}
 }
 id("gardenSave");let r=JSON.parse(run("JSON.stringify(S.studioWorks[0])"));
 assert.equal(r.id,"garden");assert.equal(r.data.flowers.filter(x=>r.data.wet.includes(x)).length,r.data.flowers.length);
 played++;
 // Book: scenes, actual independent placements and chosen movement survive saving.
 run("bookWorld(()=>{});");attr("book-friend","tteum");attr("book-motion","spin");attr("book-page",1);attr("book-prop","flower");id("bookBig");id("bookPlay");drain();id("bookSave");r=JSON.parse(run("JSON.stringify(S.studioWorks[0])"));
 assert.equal(r.id,"book");assert.equal(r.data.scenes.length,age===3?2:3);assert.equal(r.data.scenes[0].items[0].action,"spin");assert(r.data.scenes[1].items[0].size>1);
 played++;
 // English market: wrong target is never counted; valid order and free role build both stored.
 run("marketWorld(()=>{});");attr("toy-cell","0-0");assert(root.querySelector("#worldFeedback"));attr("toy-cell","1-1");id("marketShop");attr("toy-cell","2-0");id("marketAdd");id("marketSave");r=JSON.parse(run("JSON.stringify(S.studioWorks[0])"));assert.equal(r.id,"market");assert.equal(r.data.orders,1);assert.equal(r.data.basket.length,2);assert.deepEqual(r.data.basket[1],{c:2,t:0});
 played++;
 // Coding: validate both destination variants, obstacles, and actual UI run.
 for(let v=0;v<2;v++){
  const m=JSON.parse(run("JSON.stringify(robotSetup(S.age,"+v+"))")),sol=commandSolution(m.n,m.board);
  assert(sol&&sol.length<=(age===3?10:16),"No solvable robot path at age "+age+" variant "+v);
  assert(run("robotSim("+m.n+","+JSON.stringify(m.board)+","+JSON.stringify(sol)+").success"));
 }
 const m=JSON.parse(run("JSON.stringify(robotSetup(S.age))")),sol=commandSolution(m.n,m.board);
 assert.equal(run("robotSim("+m.n+","+JSON.stringify(m.board)+",['left']).failure"),0);
 run("robotWorld(()=>{});");for(const c of sol)attr("robot-dir",c);id("robotRun");drain();id("robotSave");r=JSON.parse(run("JSON.stringify(S.studioWorks[0])"));assert.equal(r.id,"robot");assert.equal(r.data.end,r.data.board.goal);assert.equal(r.data.collected.length,r.data.board.packages.length);assert.equal(r.data.last.success,true);
 played++;
}
assert.equal(played,12);assert.equal(run("S.studioWorks.length"),12);
run("studioHub()");assert(root.innerHTML.includes("물길 정원"));assert(root.innerHTML.includes("움직이는 그림책"));
run("worldGallery()");assert(root.innerHTML.includes("작품 다시 열기"));attr("work",0);assert(root.innerHTML.includes("꼬마 배송 로봇"));assert(root.innerHTML.includes("내 명령 상자"));
run("studioParentReport()");assert(root.innerHTML.includes("12개의 창작 경험"));assert(root.innerHTML.includes("보호자 메모"));
console.log(JSON.stringify({worlds:4,ageRuns:played,robotVariants:6,records:12,wrongOrderNotCounted:true,reopen:true,parentReport:true},null,2));
