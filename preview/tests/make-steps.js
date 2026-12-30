/* Runs inside the app (Node double or Chrome): what to touch to answer a make-checks.js question. Test help only. */
function makeSteps(unit,phase){
 const q=makeQuestion(unit,phase);if(!q)return null;
 if(q.kind==='slots')return MAKE_SOLVED.slots(q).map(i=>['drag-tile',i]);
 if(q.kind==='catch')return MAKE_SOLVED.catch(q).map(i=>['make-find',i]);
 if(q.kind==='serve')return [...Array.from({length:q.answer},()=>['#','makeAdd']),['#','makeDone']];
 if(q.kind==='mix')return [...Array.from({length:q.answer},()=>['make-put',q.target]),['#','makeDone']];
 if(q.kind==='pad')return [...String(q.answer)].map(d=>['make-digit',d]).concat([['#','makeDone']]);
 if(q.kind==='clock')return [...Array.from({length:(q.answer-MAKE_START.clock(q)+12)%12},()=>['#','makeForward']),['#','makeDone']];
 return q.steps.map(c=>['make-cell',c]);
}
