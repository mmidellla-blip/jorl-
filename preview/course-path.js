'use strict';
/* The order lessons are met in. Lesson files group lessons by kind; played in that order a child meets the same
   game up to 27 times in a row. Inside each stage the kinds take turns here, but never before what they build on. */
const PATH_RUN=2;
/* These consonants used to be taught two stages after the syllables made from them (다, 라, 차, 카, 타, 파, 하). */
for(const u of COURSE_UNITS)if(u.track==='ko'&&u.type==='symbol'&&u.stage===4&&'ㄷㄹㅊㅋㅌㅍㅎ'.includes(u.letter))u.stage=2;
/* Ids that must come first. Only lessons of the same stage matter: earlier stages are already behind. */
function pathNeeds(unit,list){
 const has=f=>list.filter(f).map(u=>u.id),number=u=>+(/(\d+)$/.exec(u.id)||[])[1];
 if(['join','syllable'].includes(unit.type))return has(u=>u.type==='symbol'&&unit.jamo.slice(0,2).includes(u.letter));
 if(unit.type==='dots'){const items=unit.items.map(x=>String(x).toLowerCase());return has(u=>['symbol','case'].includes(u.type)&&items.includes(u.letter)||u.type==='count'&&items.includes(String(u.target))||u.type==='teen'&&items.includes(String(u.answer)));}
 if(unit.type==='pairs'&&unit.numbers)return has(u=>u.type==='count'&&unit.numbers.includes(u.target));
 if(unit.type==='neighbor')return has(u=>u.type==='teen'&&u.answer<=number(unit)+1&&number(unit)>10);
 if(unit.type==='final')return has(u=>u.type==='batchim'&&u.final===unit.final);
 if(unit.type==='deal')return has(u=>u.type==='share');
 if(unit.type==='basket')return has(u=>u.type==='order');
 return [];
}
function pathStage(list){
 const kinds=[...new Set(list.map(u=>u.type))].sort((a,b)=>(a==='syllable')-(b==='syllable')),waiting=new Map(kinds.map(k=>[k,list.filter(u=>u.type===k)])),size=k=>list.filter(u=>u.type===k).length,placed=new Set(),out=[];
 const share=k=>(size(k)-waiting.get(k).length)/size(k),ready=k=>{const u=waiting.get(k)[0],i=kinds.indexOf(k);
  /* A kind waits until the one before it has begun, so its idea is met first. */
  return u&&(!i||share(kinds[i-1])>=Math.min(.25,1))&&pathNeeds(u,list).every(id=>placed.has(id));};
 while(out.length<list.length){
  const open=kinds.filter(ready),run=k=>out.length>=PATH_RUN&&out.slice(-PATH_RUN).every(u=>u.type===k),fresh=open.filter(k=>!run(k)),from=fresh.length?fresh:open;
  /* Nothing ready would mean a circular need: fall back to the written order. */
  const kind=from.length?from.reduce((a,b)=>share(b)<share(a)?b:a):kinds.find(k=>waiting.get(k).length),unit=waiting.get(kind).shift();
  placed.add(unit.id);out.push(unit);
 }
 return out;
}
{const mixed=Object.keys(COURSE_TRACKS).flatMap(t=>COURSE_TRACKS[t].stages.flatMap((_,i)=>pathStage(COURSE_UNITS.filter(u=>u.track===t&&u.stage===i))));COURSE_UNITS.splice(0,COURSE_UNITS.length,...mixed);}

/* ---- Already easy: after two lessons of one skill without help, the next look-alike is passed over for now.
   Letters, words, stories and routes are never passed: each of those brings something new. ---- */
const PATH_REPEATS=['sum','amount','deal','basket','tally','neighbor','ten','bond','teen','coin','weight','length','loop','rule','back','meet','line','kind','first'];
const pathSkill=u=>[u.type,u.stage,!!u.minus,u.rel||''].join(':');
function pathEasy(unit){
 if(!PATH_REPEATS.includes(unit.type))return false;
 const last=courseRecords(unit.track).filter(r=>{const u=courseById(r.unit);return u&&pathSkill(u)===pathSkill(unit);}).slice(0,2);
 return last.length===2&&last.every(r=>{const c=(r.results||[]).find(x=>x.phase==='check'&&!x.review);return c&&placementIndependent(c);});
}
/* ---- One idea, three looks: the same pieces sit in a tray, float as balloons or swim by, taking turns lesson by lesson. ---- */
const PATH_SKINS=['','sky','sea'],PATH_SKINNED=['spell','espell','sum','teen','bond','join','syllable'];
const PATH_LOOK=new Map();{const n={};for(const u of COURSE_UNITS)if(PATH_SKINNED.includes(u.type)){const k=u.track+u.type;n[k]=(n[k]??-1)+1;PATH_LOOK.set(u.id,PATH_SKINS[n[k]%3]);}}
/* Only the practice look changes. The closing check stays plain, so what it shows about the child stays comparable. */
function pathSkin(unit,phase){return phase!=='check'&&PATH_LOOK.get(unit.id)||'';}
function pathSkinLine(unit,phase){const skin=PATH_SKINNED.includes(unit.type)&&(unit.type!=='syllable'||phase==='practice')&&['learn','practice'].includes(phase)&&pathSkin(unit,phase);return skin?COURSE_GUIDE[skin+(unit.track==='num'?':num':':word')]:'';}
function pathNext(unit){
 const units=courseUnits(unit.track),done=courseCompleted(unit.track),left=units.slice(units.indexOf(unit)+1).filter(u=>!done.has(u.id));
 /* Only one is passed at a time, and only when something of the same stage follows. */
 const next=left[0];if(next&&pathEasy(next)&&left[1]?.stage===next.stage)return left[1];
 return next||units.find(u=>!done.has(u.id))||null;
}
