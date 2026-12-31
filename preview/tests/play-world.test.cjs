/* Lesson order, skipping and friend adventures. Run from the repository root: node preview/tests/play-world.test.cjs */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8'),cut=base.indexOf('let completed=0');
new Function('require',base.slice(0,cut)+';('+(function(){
 ctx.requestAnimationFrame=()=>0;ctx.cancelAnimationFrame=()=>{};
 // Nothing is asked before the letters or numbers it is made of.
 for(const track of ['ko','en','num','seq']){
  const list=json('courseUnits("'+track+'")'),at=new Map(list.map((u,i)=>[u.id,i])),first=f=>list.findIndex(f);
  list.forEach((u,i)=>{
   for(const c of ['join','syllable'].includes(u.type)?u.jamo.slice(0,2):[]){const k=first(x=>x.type==='symbol'&&x.letter===c);assert(k<i,u.id+' comes before '+c);}
   for(const n of u.type==='pairs'&&u.numbers||[])assert(first(x=>x.type==='count'&&x.target===n)<i,u.id+' comes before counting '+n);
   for(const x of u.type==='dots'?u.items:[]){const k=first(v=>['symbol','case'].includes(v.type)&&v.letter===String(x).toLowerCase()||v.type==='count'&&String(v.target)===String(x)||v.type==='teen'&&String(v.answer)===String(x));assert(k<i,u.id+' comes before '+x);}
   assert(!i||list[i-1].stage<=u.stage,'stages out of order '+u.id);
  });
  // Where a stage has several kinds waiting, no kind may run on.
  const runs=list.filter((u,i)=>i>1&&list[i-1].type===u.type&&list[i-2].type===u.type&&list[i-1].stage===u.stage&&list[i-2].stage===u.stage).length;
  assert(runs<list.length*.5,track+' has too many repeats: '+runs);
 }
 // Two unaided lessons of a skill pass over one look-alike; a helped one does not.
 const plan=e=>{run('S.age=4;S.courseSessions={};S.courseCompleted={};S.courseRecords=[]');const sums=json('courseUnits("num")').filter(u=>u.type==='sum'&&u.stage===3&&!u.minus);run('S.courseRecords='+JSON.stringify([1,0].map(i=>({age:4,track:'num',unit:sums[i].id,time:1,results:[{phase:'check',evidence:e}]}))));return [json('courseNextUnit(courseById('+JSON.stringify(sums[1].id)+'))').id,sums];};
 let [next,sums]=plan('independent-check');assert.equal(next,sums[3].id);[next,sums]=plan('supported-check');assert.equal(next,sums[2].id);
 // Letters are never passed over.
 assert(!json('PATH_REPEATS').some(t=>['symbol','case','word','story','route','count','syllable'].includes(t)));
 // Three lessons open play; leaving early keeps it, a new age starts its own.
 run('S.coursePlay={};S.courseRecords=[];S.courseCompleted={}');for(let i=1;i<=4;i++){run('playEarn()');assert.equal(run('playState().pieces'),Math.min(3,i));}
 const kind=run('playKind()');run('playOpen("ko")');assert.equal(run('playState().pieces'),3);run('courseHome("ko")');assert(root.innerHTML.includes('하러 가기'));run('S.age=5');assert.equal(run('playState().pieces'),0);run('S.age=4');
 for(const k of Object.keys(json('PLAY_KINDS')))for(const t of ['ko','en','num','seq'])run('playOpen('+JSON.stringify(t)+','+JSON.stringify(k)+')');
 // Saved nonsense must not break the page.
 for(const bad of ['null','5','{4:{pieces:99,turn:-3}}','{4:null}']){run('S.coursePlay='+bad+';courseHome("ko")');assert(run('playState().pieces')<=3);assert(run('PLAY_KINDS[playKind()]!=null'));}
 // Time limits still hold.
 run('S.strict=true;S.limit=1;S.used={[today()]:9999};playOpen("ko","band")');assert(!root.innerHTML.includes('play-page'));run('S.strict=false');
 console.log(JSON.stringify({order:true,skip:true,play:Object.keys(json('PLAY_KINDS')).length,first:kind}));
}).toString()+')()')(require);
