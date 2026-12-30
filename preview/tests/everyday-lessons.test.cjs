/* The everyday lessons: every question has one right answer, and what it says is true. */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8');
const {run,json}=new Function('require',base.slice(0,base.indexOf('const units='))+';return {run,json};')(require);
const units=json('COURSE_UNITS'),of=t=>units.filter(u=>u.type===t),words=Object.fromEntries(json('WORDS').map(w=>[w.id,w.ko])),fin=w=>(words[w].charCodeAt(words[w].length-1)-0xac00)%28,FINALS=[...' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const counts=Object.fromEntries(['final','chain','kind','gap','line','week','coin','weight','meet','back'].map(t=>[t,of(t).length]));
assert.deepEqual(counts,{final:10,chain:10,kind:10,gap:20,line:10,week:7,coin:8,weight:8,meet:10,back:8});
const ask=(u,phase)=>json('makeQuestion(courseById("'+u.id+'"),"'+phase+'")');
for(const t in counts)for(const u of of(t)){
 const [a,b]=['learn','check'].map(p=>ask(u,p));
 for(const q of [a,b]){
  if(q.kind==='slots'){const pool=[...q.tiles];for(const s of q.slots){const i=pool.indexOf(s);assert(i>=0,u.id+' piece '+s);pool.splice(i,1);}assert.notDeepEqual(q.tiles.slice(0,q.slots.length),q.slots,u.id+' lies in order');}
  if(q.kind==='mix')assert.equal(new Set(q.kinds).size,4,u.id);
 }
 assert.notDeepEqual([a.slots,a.want,a.answer,a.whole],[b.slots,b.want,b.answer,b.whole],u.id+' asks the same twice');
}
for(const u of of('final')){const [c,x,y,others]=u.group;for(const w of [x,y])assert.equal(FINALS[fin(w)],c,w);for(const w of others)assert.notEqual(FINALS[fin(w)],c,w);}
for(const u of of('chain'))for(const p of ['learn','check']){const q=ask(u,p),all=p==='learn'?u.chain:u.next;all.slice(1).forEach((w,i)=>assert.equal(words[w][0],words[all[i]].at(-1)));
 // Only one order of the pieces makes a chain.
 const go=(last,left,n)=>n?left.reduce((s,w,i)=>s+(words[w][0]===words[last].at(-1)?go(w,left.filter((_,k)=>k!==i),n-1):0),0):1;assert.equal(go(all[0],q.tiles,q.slots.length),1,u.id+' '+p);}
for(const u of of('gap'))for(const [w,a,b,c] of u.gaps){assert(words[w],w);assert.equal(a+b+c,w);}
for(const u of of('coin')){const q=ask(u,'check'),n=q.slots.length,sum=x=>x.reduce((s,v)=>s+ +v,0),found=new Set(),pick=(from,got)=>{if(got.length===n){if(sum(got)===u.price)found.add([...got].sort().join());return;}for(let i=from;i<q.tiles.length;i++)pick(i+1,[...got,q.tiles[i]]);};pick(0,[]);assert.equal(sum(u.coins),u.price);assert.equal(found.size,1,u.id);}
for(const u of [...of('meet'),...of('back')]){const [n,start,moves,met,off]=u.way,route=json('dayRoute('+n+','+start+',"'+moves+'")');assert(!route.includes(-1),u.id+' leaves the board');assert.equal(new Set(route).size,route.length,u.id+' crosses itself');if(met){for(const k in met)assert(route[k]!=null&&+k>0);for(const c in off)assert(!route.includes(+c)&&+c<n*n,u.id);}}
for(const u of of('back')){const [n,start,moves]=u.way,D={left:'L',right:'R',up:'U',down:'D'},end=json('dayRoute('+n+','+start+',"'+moves+'")').at(-1),home=json('dayRoute('+n+','+end+',"'+ask(u,'learn').slots.map(d=>D[d]).join('')+'")');assert.equal(home.at(-1),start,u.id);}
console.log(JSON.stringify(counts));
