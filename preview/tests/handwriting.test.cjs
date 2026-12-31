const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes=new Map(),jobs=new Map();let html='',cleanup=[],sequence=0,logs=0;
function element(){const listeners={};return {innerHTML:'',textContent:'',style:{},disabled:false,classList:{toggle(){},add(){}},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),setPointerCapture(){},releasePointerCapture(){},addEventListener(k,f){listeners[k]=f},fire(k,p){listeners[k]?.({pointerId:1,clientX:p[0],clientY:p[1],isPrimary:true,preventDefault(){}})}};}
const $=key=>{if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)};
const ctx={console,S:{age:3,strict:false,writingRecords:[]},K:'ko-KR',cleanup,$,say(){},save(){},log(){logs++},today:()=> '2026-12-27',overTime:()=>false,bye(){throw Error('unexpected time limit')},focusHome(){},focusById:id=>({id,host:'test'}),focusHeader:()=>'',worldSprite:()=>'',ic:()=>'',I:{next:'',check:'',play:''},esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),app:{querySelectorAll:()=>[]},setTimeout(f){jobs.set(++sequence,f);return sequence},clearTimeout:id=>jobs.delete(id),show(s){cleanup.splice(0).forEach(f=>f());html=s;nodes.clear()},focusShell(t,p,s){ctx.show(s)}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('preview/handwriting.js','utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
function open(group,letter){run('writingLesson('+JSON.stringify(group)+','+JSON.stringify(letter)+',()=>{},r=>{S.lastWriting=r});');}
function draw(points){const b=$('#writingBoard');b.fire('pointerdown',points[0]);points.slice(1).forEach(p=>b.fire('pointermove',p));b.fire('pointerup',points.at(-1));}
const groups=json('WRITING_GROUPS');let total=0;
for(const group of groups){assert.equal(new Set(group.letters).size,group.letters.length);for(const letter of group.letters){
 const guide=json('writingGuide('+JSON.stringify(group.id)+','+JSON.stringify(letter)+')');assert(guide?.length,group.id+' '+letter);
 for(const path of guide){assert(path.length>=2);for(const p of path)assert(p.every(n=>Number.isFinite(n)&&n>=0&&n<=100));}
 open(group.id,letter);assert.equal($('#writingDone').disabled,true);
 $('#writingDone').onclick();assert.equal(run('S.writingRecords.length'),Math.min(60,total));
 for(const stroke of guide)draw(stroke);
 assert.equal($('#writingDone').disabled,false,letter+' cannot finish');$('#writingDone').onclick();$('#writingDone').onclick();
 assert.equal(run('S.lastWriting.letter'),letter);assert(run('S.lastWriting.ink.length')>0);total++;
 assert.equal(run('S.writingRecords.length'),Math.min(60,total));
}}
assert.equal(total,97);assert.equal(logs,total);
open('en-upper','I');draw([[90,90],[90,10]]);assert.equal($('#writingDone').disabled,true,'wrong start completes');
draw([[50,80],[50,20]]);assert.equal($('#writingDone').disabled,true,'reverse direction completes');
draw([[50,20],[50,80]]);assert.equal($('#writingDone').disabled,false);
$('#writingClear').onclick();assert.equal($('#writingDone').disabled,true);assert.equal($('#writingInk').innerHTML,'');
open('en-upper','O');const circle=json('WRITING_UPPER.O[0]');draw([circle[0],circle.at(-1)]);assert.equal($('#writingDone').disabled,true,'circle tap or shortcut completes');
draw(circle);assert.equal($('#writingDone').disabled,false);
$('#writingGuideToggle').onclick();assert.equal($('#writingGuides').style.opacity,'0');$('#writingDone').onclick();assert.notEqual(run('S.lastWriting.letter'),'O','empty free practice saves');
draw([[30,20],[40,50],[70,80]]);$('#writingGuideToggle').onclick();assert.equal($('#writingGuides').style.opacity,'1');$('#writingDone').onclick();assert.equal(run('S.lastWriting.mode'),'free-after-guided');
open('ko-vowel','ㅣ');const b=$('#writingBoard');b.fire('pointerdown',[50,20]);b.fire('pointermove',[50,40]);b.fire('pointercancel',[50,40]);assert.equal($('#writingDone').disabled,true);draw([[50,40],[50,82]]);assert.equal($('#writingDone').disabled,false,'cannot resume interrupted stroke');
$('#writingWatch').onclick();assert(jobs.size);ctx.show('exit');assert.equal(jobs.size,0,'demo timers survive exit');
assert.equal(run('writingCompleted("warmup").size'),3,'history cap erased progress');
// A child's line: it stops short, wobbles, lifts in the middle. "Finished" must mean the whole shape is covered.
const inked=()=>($('#writingInk').innerHTML.match(/d="[^"]+"/g)||[]).map(d=>d.slice(4,-1).split('L').map(p=>p.trim().split(' ').map(Number))),dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);};
const uncovered=stroke=>Math.max(...stroke.map(p=>Math.min(...inked().flatMap(l=>l.slice(1).map((b,i)=>dist(p,l[i],b))))));
let short=0;
for(const age of [3,4,5]){run('S.age='+age);const near=age===3?5:4;for(const group of groups)for(const letter of group.letters){
 const strokes=json('writingGuide('+JSON.stringify(group.id)+','+JSON.stringify(letter)+').map(writingSamples)');open(group.id,letter);
 strokes.forEach((line,k)=>{
  const end=line.at(-1),cut=line.findIndex((p,i)=>line.slice(i).every(q=>Math.hypot(q[0]-end[0],q[1]-end[1])<near+4));
  if(line.length>12&&cut>5){draw(line.slice(0,cut));assert.equal($('#writingProgress').textContent,(k+1)+'번째 획 / '+strokes.length+'획 · 조금 더 이어 그려요',group.id+' '+letter+' counted a line that stops short');short++;
   const half=Math.floor(line.length/2);$('#writingClear').onclick();strokes.slice(0,k).forEach(draw);draw(line.slice(0,half));
   // Goes on from the green dot, a little off the line.
   const dot=/cx="([\d.]+)" cy="([\d.]+)"/.exec($('#writingMarker').innerHTML).slice(1).map(Number);assert(Math.hypot(dot[0]-line[half-1][0],dot[1]-line[half-1][1])<3,letter+' dot is not where the line stopped');
   draw([dot,...line.slice(half).map(([x,y],i)=>[x+(i%2?1.5:-1.5),y+1])]);}
  else draw(line);
 });
 assert.equal($('#writingDone').disabled,false,age+' '+group.id+' '+letter+' cannot finish by hand');
 for(const line of strokes)assert(uncovered(line)<=(age===3?9:7),age+' '+letter+' finished with a gap of '+uncovered(line));
}}
assert(short>400);run('S.age=4');
run('S.writingRecords=[];S.writingProgress={};S.age=3;');assert.equal(run('writingRecommended("en-upper")'),'I');run('S.writingRecords=[{group:"en-upper",letter:"I",age:4}];');assert.equal(run('writingRecommended("en-upper")'),'I');run('S.age=4;');assert.equal(run('writingRecommended("en-upper")'),'L');
console.log(JSON.stringify({guides:total,allActualPointerPathsComplete:true,wrongStartsAndReverseRejected:true,circleShortcutRejected:true,interruptedStrokeResume:true,freePractice:true,recordLimit:60,demoCleanup:true}));
