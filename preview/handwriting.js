'use strict';
/* Original monoline practice guides. These are motor practice observations,
   not OCR, a handwriting grade, or a standardized handwriting curriculum. */
function writingArc(cx,cy,rx,ry,start=0,end=360){
 return Array.from({length:25},(_,i)=>{const a=(start+(end-start)*i/24)*Math.PI/180;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)];});
}
const WRITING_UPPER={
 A:[[[24,80],[50,20],[76,80]],[[35,57],[65,57]]],
 B:[[[28,20],[28,80]],[[28,20],[55,20],[69,27],[69,39],[55,49],[28,49]],[[28,49],[57,49],[73,58],[73,71],[58,80],[28,80]]],
 C:[writingArc(52,50,29,30,-45,-315)],D:[[[28,20],[28,80]],[[28,20],[50,20],[70,31],[76,50],[70,69],[50,80],[28,80]]],
 E:[[[28,20],[28,80]],[[28,20],[74,20]],[[28,49],[65,49]],[[28,80],[74,80]]],
 F:[[[28,20],[28,80]],[[28,20],[74,20]],[[28,49],[65,49]]],
 G:[writingArc(52,50,29,30,-45,-315).concat([[76,55],[53,55]])],
 H:[[[26,20],[26,80]],[[74,20],[74,80]],[[26,50],[74,50]]],I:[[[50,20],[50,80]]],
 J:[[[69,20],[69,65],[64,77],[50,81],[35,77],[28,65]]],
 K:[[[28,20],[28,80]],[[73,20],[28,51],[74,80]]],L:[[[28,20],[28,80],[75,80]]],
 M:[[[22,80],[22,20],[50,58],[78,20],[78,80]]],N:[[[25,80],[25,20],[75,80],[75,20]]],
 O:[writingArc(50,50,28,30,-90,-450)],P:[[[28,20],[28,80]],[[28,20],[57,20],[72,29],[72,43],[57,51],[28,51]]],
 Q:[writingArc(50,49,28,29,-90,-450),[[56,63],[81,85]]],
 R:[[[28,20],[28,80]],[[28,20],[57,20],[72,29],[72,43],[57,51],[28,51]],[[51,51],[76,80]]],
 S:[[[75,28],[65,21],[47,19],[30,27],[26,39],[37,49],[63,55],[74,66],[69,77],[51,82],[33,78],[24,71]]],
 T:[[[23,20],[77,20]],[[50,20],[50,80]]],U:[[[25,20],[25,63],[31,76],[50,82],[69,76],[75,63],[75,20]]],
 V:[[[23,20],[50,80],[77,20]]],W:[[[16,20],[32,80],[50,40],[68,80],[84,20]]],
 X:[[[25,20],[75,80]],[[75,20],[25,80]]],Y:[[[24,20],[50,51],[76,20]],[[50,51],[50,80]]],
 Z:[[[25,20],[75,20],[25,80],[75,80]]]
};
const WRITING_LOWER={
 a:[writingArc(47,59,22,22,0,-360),[[69,37],[69,81]]],
 b:[[[29,19],[29,81]],writingArc(51,59,22,22,180,540)],
 c:[writingArc(51,59,25,22,-45,-315)],d:[writingArc(47,59,22,22,0,-360),[[69,19],[69,81]]],
 e:[[[27,58],[73,58],[70,45],[59,37],[43,37],[29,46],[26,61],[33,75],[48,81],[63,79],[72,73]]],
 f:[[[67,23],[59,18],[49,20],[42,30],[42,81]],[[26,40],[65,40]]],
 g:[writingArc(47,56,22,20,0,-360),[[69,36],[69,81],[62,91],[47,94],[33,89]]],
 h:[[[29,19],[29,81]],[[29,53],[39,40],[52,37],[65,43],[70,53],[70,81]]],
 i:[[[50,39],[50,81]],[[50,24],[50,26]]],j:[[[59,39],[59,81],[53,91],[41,94],[32,89]],[[59,24],[59,26]]],
 k:[[[30,19],[30,81]],[[70,37],[30,61],[73,81]]],l:[[[50,19],[50,81]]],
 m:[[[20,38],[20,81]],[[20,51],[28,40],[38,37],[48,42],[50,52],[50,81]],[[50,52],[59,40],[69,37],[79,43],[81,54],[81,81]]],
 n:[[[28,38],[28,81]],[[28,52],[39,40],[52,37],[65,43],[70,54],[70,81]]],
 o:[writingArc(50,59,25,22,-90,-450)],p:[[[29,38],[29,94]],writingArc(51,59,22,22,180,540)],
 q:[writingArc(47,59,22,22,0,-360),[[69,37],[69,94]]],r:[[[33,38],[33,81]],[[33,52],[44,41],[56,37],[68,41]]],
 s:[[[71,43],[58,37],[42,38],[31,47],[35,56],[61,63],[71,70],[65,79],[49,82],[32,76]]],
 t:[[[47,23],[47,68],[52,79],[64,81],[71,76]],[[28,40],[71,40]]],
 u:[[[28,38],[28,66],[33,77],[45,81],[59,76],[70,65]],[[70,38],[70,81]]],
 v:[[[25,38],[50,81],[75,38]]],w:[[[16,38],[32,81],[50,49],[68,81],[84,38]]],
 x:[[[28,38],[72,81]],[[72,38],[28,81]]],y:[[[25,38],[49,79]],[[75,38],[47,88],[36,94],[25,91]]],
 z:[[[28,38],[72,38],[28,81],[72,81]]]
};
const WRITING_KO={
 'ㄱ':[[[25,25],[75,25],[75,78]]],'ㄴ':[[[25,23],[25,77],[77,77]]],
 'ㄷ':[[[25,25],[76,25]],[[25,25],[25,77],[76,77]]],
 'ㄹ':[[[25,22],[75,22],[75,48]],[[75,48],[25,48]],[[25,48],[25,78],[76,78]]],
 'ㅁ':[[[25,24],[25,77]],[[25,24],[75,24],[75,77]],[[25,77],[75,77]]],
 'ㅂ':[[[25,23],[25,78]],[[75,23],[75,78]],[[25,49],[75,49]],[[25,78],[75,78]]],
 'ㅅ':[[[50,24],[38,57],[22,78]],[[49,32],[62,58],[79,78]]],
 'ㅇ':[writingArc(50,50,28,28,-90,-450)],'ㅈ':[[[24,24],[77,24]],[[51,24],[39,56],[22,78]],[[50,33],[63,59],[80,78]]],
 'ㅊ':[[[39,17],[59,21]],[[24,34],[77,34]],[[51,34],[39,60],[22,81]],[[50,42],[63,64],[80,81]]],
 'ㅋ':[[[25,24],[75,24],[75,79]],[[25,49],[75,49]]],
 'ㅌ':[[[25,23],[76,23]],[[25,49],[76,49]],[[25,23],[25,78],[76,78]]],
 'ㅍ':[[[21,25],[79,25]],[[35,25],[35,77]],[[65,25],[65,77]],[[21,77],[79,77]]],
 'ㅎ':[[[40,16],[60,20]],[[23,32],[77,32]],writingArc(50,61,24,22,-90,-450)],
 'ㅏ':[[[44,20],[44,82]],[[44,49],[75,49]]],
 'ㅑ':[[[44,20],[44,82]],[[44,39],[75,39]],[[44,61],[75,61]]],
 'ㅓ':[[[25,49],[57,49]],[[57,20],[57,82]]],
 'ㅕ':[[[25,39],[57,39]],[[25,61],[57,61]],[[57,20],[57,82]]],
 'ㅗ':[[[50,23],[50,65]],[[20,65],[80,65]]],
 'ㅛ':[[[38,25],[38,65]],[[62,25],[62,65]],[[20,65],[80,65]]],
 'ㅜ':[[[20,35],[80,35]],[[50,35],[50,81]]],
 'ㅠ':[[[20,35],[80,35]],[[38,35],[38,81]],[[62,35],[62,81]]],
 'ㅡ':[[[20,51],[80,51]]],'ㅣ':[[[50,20],[50,82]]]
};
const WRITING_WARMUP={line:[[[20,50],[80,50]]],down:[[[50,20],[50,80]]],round:[writingArc(50,50,28,28,-90,-450)]};
WRITING_KO['ㅐ']=[[[35,20],[35,82]],[[35,49],[68,49]],[[68,20],[68,82]]];
const WRITING_SYLLABLES=Object.fromEntries([...'가나다라마바사아자차카타파하'].map((letter,i)=>[letter,[...WRITING_KO[[...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'][i]].map(stroke=>stroke.map(([x,y])=>[x*.58,y*.85+8])),...WRITING_KO['ㅏ'].map(stroke=>stroke.map(([x,y])=>[x*.6+43,y]))]]));
WRITING_SYLLABLES['배']=[...WRITING_KO['ㅂ'].map(stroke=>stroke.map(([x,y])=>[x*.58,y*.85+8])),[[64,20],[64,82]],[[64,49],[83,49]],[[83,20],[83,82]]];
WRITING_SYLLABLES['무']=[...WRITING_KO['ㅁ'].map(stroke=>stroke.map(([x,y])=>[x*.75+12,y*.5+3])),[[20,61],[80,61]],[[50,61],[50,89]]];
WRITING_SYLLABLES['과']=[[[18,22],[50,22],[50,48]],[[34,53],[34,72]],[[14,72],[56,72]],[[70,20],[70,84]],[[70,52],[89,52]]];
const WRITING_GROUPS=[
 {id:'warmup',name:'손 풀기',hint:'쭉, 아래로, 동그랗게',letters:['line','down','round'],labels:['가로선','세로선','동그라미']},
 {id:'ko-vowel',name:'한글 모음',hint:'선에서 글자로',letters:[...'ㅣㅡㅏㅓㅗㅜㅑㅕㅛㅠㅐ']},
 {id:'ko-consonant',name:'한글 자음',hint:'꺾고, 잇고, 둥글게',letters:[...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ']},
 {id:'ko-syllable',name:'한글 글자 만들기',hint:'자음과 모음이 만나요',letters:[...'가나다라마바사아자차카타파하배무과']},
 {id:'en-upper',name:'영어 대문자',hint:'곧은 선부터 차근차근',letters:[...'ILTHEFAVMNKWXYZOCDGQPBRSJU']},
 {id:'en-lower',name:'영어 소문자',hint:'대문자와 다른 모양도 만나요',letters:[...'iltjfrnmhbpkvwxzyocadegsqu']}
];
function writingGuide(group,letter){const guides=group==='warmup'?WRITING_WARMUP:group==='en-upper'?WRITING_UPPER:group==='en-lower'?WRITING_LOWER:group==='ko-syllable'?WRITING_SYLLABLES:WRITING_KO;return Object.prototype.hasOwnProperty.call(guides,letter)?guides[letter]:null;}
function writingSamples(points){
 const out=[points[0]];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));for(let j=1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}return out;
}
/* On the way a finger may stray by `radius`. The end is stricter: the line has to arrive there or go past it,
   otherwise a line that stops short would count as finished. */
function writingArrived(samples,p,radius,near){
 const end=samples[samples.length-1],d=Math.hypot(end[0]-p[0],end[1]-p[1]);if(d<=near)return true;if(d>radius||samples.length<2)return false;
 const before=samples[samples.length-2];return (p[0]-end[0])*(end[0]-before[0])+(p[1]-end[1])*(end[1]-before[1])>=0;
}
function writingAdvance(samples,index,from,to,radius,near=4){
 const n=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/2));
 for(let j=0;j<=n;j++){const p=[from[0]+(to[0]-from[0])*j/n,from[1]+(to[1]-from[1])*j/n];while(index<samples.length&&(index===samples.length-1?writingArrived(samples,p,radius,near):Math.hypot(samples[index][0]-p[0],samples[index][1]-p[1])<=radius))index++;}return index;
}
function writingPath(points){return points.map((p,i)=>(i?'L':'M')+p.map(n=>Number(n.toFixed(2))).join(' ')).join(' ');}
function writingRecords(){return Array.isArray(S.writingRecords)?S.writingRecords:[];}
function writingCompleted(group){return new Set([...(S.writingProgress?.[S.age+':'+group]||[]),...writingRecords().filter(r=>r.age===S.age&&r.group===group).map(r=>r.letter)]);}
function writingRecommended(group){const g=WRITING_GROUPS.find(g=>g.id===group)||WRITING_GROUPS[0],done=writingCompleted(g.id);return g.letters.find(x=>!done.has(x))||g.letters[0];}
function writingHome(back=focusHome,selected='warmup',scope=null){
 const available=scope==='ko'?WRITING_GROUPS.filter(g=>g.id==='warmup'||g.id.startsWith('ko-')):scope==='en'?WRITING_GROUPS.filter(g=>g.id.startsWith('en-')):WRITING_GROUPS,group=available.find(g=>g.id===selected)||available[0],records=writingRecords().filter(r=>r.age===S.age&&r.group===group.id),done=writingCompleted(group.id),next=writingRecommended(group.id);
 show('<main class="page writing-library">'+focusHeader('손가락 글자 연습장',0,back)+'<div class="writing-intro"><div>'+worldSprite(group.id.startsWith('en')?'bandi':'puru')+'</div><section><small>보고 → 따라 쓰고 → 다시 써보기</small><h1>내 손으로 쓰는 첫 글자</h1><p>초록 점에서 시작해 길을 따라가요. 하나씩 천천히 써도 좋아요.</p><button id="writingStart" class="focus-main">'+esc(group.labels?.[group.letters.indexOf(next)]||next)+' 이어 쓰기 '+ic(I.next)+'</button></section></div><nav class="writing-tabs" aria-label="쓰기 종류">'+available.map(g=>'<button data-writing-group="'+g.id+'" aria-current="'+(g.id===group.id?'page':'false')+'">'+esc(g.name)+'</button>').join('')+'</nav><div class="writing-section-title"><h2>'+esc(group.name)+'</h2><p>'+done.size+' / '+group.letters.length+'개 써봤어요 · '+esc(group.hint)+'</p></div><div class="writing-letter-grid">'+group.letters.map((letter,i)=>'<button data-writing-letter="'+esc(letter)+'" aria-label="'+esc(group.labels?.[i]||letter)+(done.has(letter)?', 써본 글자':'')+'"><strong>'+esc(group.labels?.[i]||letter)+'</strong><span>'+(done.has(letter)?'✓ 써봤어요':letter===next?'이어서 쓰기':'써보기')+'</span></button>').join('')+'</div>'+ (records.length?'<section class="writing-recent"><h2>내가 남긴 글자</h2><div>'+records.slice(0,6).map((r,i)=>'<button data-writing-record="'+i+'" aria-label="'+esc(r.label)+' 쓴 흔적 보기">'+writingThumbnail(r)+'<span>'+esc(r.label)+'</span></button>').join('')+'</div></section>':'')+'</main>');
 $('#focusBack').onclick=back;$('#writingStart').onclick=()=>writingLesson(group.id,next,()=>writingHome(back,group.id,scope));
 app.querySelectorAll('[data-writing-group]').forEach(b=>b.onclick=()=>writingHome(back,b.dataset.writingGroup,scope));
 app.querySelectorAll('[data-writing-letter]').forEach(b=>b.onclick=()=>writingLesson(group.id,b.dataset.writingLetter,()=>writingHome(back,group.id,scope)));
 app.querySelectorAll('[data-writing-record]').forEach(b=>b.onclick=()=>writingRecordView(records[+b.dataset.writingRecord],()=>writingHome(back,group.id,scope)));
}
function writingThumbnail(record){return '<svg viewBox="0 0 100 100" role="img" aria-label="직접 쓴 흔적">'+(record.ink||[]).map(points=>'<path d="'+writingPath(points)+'" fill="none" stroke="#32745e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>').join('')+'</svg>';}
function writingRecordView(record,back){show('<main class="page writing-library">'+focusHeader('내가 쓴 글자',3,back)+'<section class="writing-artifact"><h1>'+esc(record.label)+'</h1>'+writingThumbnail(record)+'<p>'+new Date(record.time).toLocaleDateString('ko-KR')+' · '+record.strokes+'획 따라 쓰기</p><p>손으로 지나간 흔적이에요. 글씨 점수나 발달 진단은 아니에요.</p><button id="writingRetry" class="focus-main">다시 써보기</button></section></main>');$('#focusBack').onclick=back;$('#writingRetry').onclick=()=>writingLesson(record.group,record.letter,back);}
function writingLesson(groupId,letter,back=()=>writingHome(),onDone){
 if(S.strict&&overTime()){bye();return;}
 const group=WRITING_GROUPS.find(g=>g.id===groupId),guide=group&&writingGuide(groupId,letter);if(!guide)return;
 const label=group.labels?.[group.letters.indexOf(letter)]||letter,t={...focusById(groupId.startsWith('en')?'en':'ko'),name:groupId.startsWith('en')?'반디와 ABC 쓰기':groupId==='warmup'?'푸루와 선 그리기':'푸루와 한글 쓰기'},samples=guide.map(writingSamples),radius=S.age<=3?9:7,near=S.age<=3?5:4;
 let current=0,index=0,active=null,ink=[],trail=[],finished=false,saved=false,closed=false,demo=false,demonstrations=0,started=Date.now(),timers=[],unassisted=false,guidesVisible=true,freeWithoutGuide=false,short=false;
 focusShell(t,2,'<div class="writing-lesson-head"><div><small>'+esc(group.name)+'</small><h1>'+esc(label)+'</h1></div><p id="writingInstruction" role="status">초록 점에서 시작해 화살표 쪽으로 따라 써요.</p></div><div class="writing-workspace"><section class="writing-paper"><svg id="writingBoard" viewBox="0 0 100 100" aria-label="'+esc(label)+' 따라 쓰기 판" role="img"><path class="writing-grid" d="M0 50H100 M50 0V100 M0 20H100 M0 80H100"/><g id="writingGuides">'+guide.map((points,i)=>'<path data-writing-stroke="'+i+'" d="'+writingPath(points)+'"/>').join('')+'</g><g id="writingInk"></g><g id="writingMarker"></g><g id="writingDemo"></g></svg></section><aside class="writing-tools"><div class="writing-stroke-progress" id="writingProgress" aria-live="polite"></div><button id="writingWatch" class="focus-small">'+ic(I.play)+' 쓰는 모습 보기</button><button id="writingClear" class="focus-small">지우고 다시 쓰기</button><button id="writingGuideToggle" class="focus-small" disabled>혼자 써보기</button><p>손가락이나 펜으로 써요.<br>손을 떼었다가 이어 써도 좋아요.</p><button id="writingDone" class="focus-main" disabled>내 글자 완성 '+ic(I.check)+'</button></aside></div>',back,'writing-page');
 const board=$('#writingBoard'),marker=$('#writingMarker'),instruction=$('#writingInstruction');
 function update(){
  $('#writingProgress').textContent=finished?'모든 획을 따라 썼어요!':(current+1)+'번째 획 / '+guide.length+'획'+(short?' · 조금 더 이어 그려요':'');
  const p=finished?null:samples[current][Math.min(index,samples[current].length-1)],q=p?samples[current][Math.min(index+6,samples[current].length-1)]:null;
  const length=p?Math.hypot(q[0]-p[0],q[1]-p[1])||1:1,dx=p?(q[0]-p[0])/length:0,dy=p?(q[1]-p[1])/length:0;
  marker.innerHTML=p&&!unassisted?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#247b59"/><text x="'+p[0]+'" y="'+(p[1]+1.5)+'" text-anchor="middle" fill="white" font-size="4">'+(current+1)+'</text><path d="M'+p.join(' ')+'L'+q.join(' ')+'" stroke="#174b37" stroke-width="1.4"/><polygon points="'+q.join(',')+' '+[q[0]-dx*3-dy*2,q[1]-dy*3+dx*2].join(',')+' '+[q[0]-dx*3+dy*2,q[1]-dy*3-dx*2].join(',')+'" fill="#174b37"/>':'';
  app.querySelectorAll('[data-writing-stroke]').forEach((el,i)=>{el.classList.toggle('writing-stroke-done',i<current);el.classList.toggle('writing-stroke-current',i===current&&!finished);});
  $('#writingDone').disabled=!finished;$('#writingGuideToggle').disabled=!finished;
 }
 function paint(){ $('#writingInk').innerHTML=ink.concat(trail.length?[trail]:[]).map(points=>'<path d="'+writingPath(points)+'"/>').join(''); }
 function clearDemo(){timers.forEach(clearTimeout);timers=[];demo=false;$('#writingDemo').innerHTML='';}
 function point(e){const r=board.getBoundingClientRect(),scale=Math.min(r.width,r.height),ox=r.left+(r.width-scale)/2,oy=r.top+(r.height-scale)/2;return [Math.max(0,Math.min(100,(e.clientX-ox)/scale*100)),Math.max(0,Math.min(100,(e.clientY-oy)/scale*100))];}
 function release(){const id=active;active=null;if(id!==null){try{board.releasePointerCapture(id);}catch(e){}}if(trail.length>1)ink.push(trail);trail=[];}
 /* The finger is up. An arrived stroke is joined to its end; a short one goes back to where the line really stops. */
 function lift(){
  const line=samples[current],last=trail[trail.length-1];
  if(unassisted||finished||!last){release();return;}
  if(index>=line.length){
   short=false;
   const end=line[line.length-1];if(Math.hypot(last[0]-end[0],last[1]-end[1])<=radius)trail.push(end);release();current++;index=0;
   if(current===guide.length){finished=true;instruction.textContent='내 손으로 '+label+' 완성! 다시 써볼 수도 있어요.';if(typeof courseBuddy==='function')courseBuddy('happy');$('#writingDone').scrollIntoView?.({block:'nearest',behavior:'smooth'});say([['우와, 정말 잘했어!',K]],{forceRecorded:true});}else instruction.textContent='좋아요! 다음 초록 점에서 '+(current+1)+'번째 획을 써요.';
   return;
  }
  let best=Math.min(index,line.length-1),far=Infinity;for(let i=best;i>=Math.max(0,index-Math.ceil(radius));i--){const d=Math.hypot(line[i][0]-last[0],line[i][1]-last[1]);if(d<far){far=d;best=i;}}
  index=best;short=true;release();instruction.textContent='아직 남았어요. 초록 점부터 끝까지 이어 그려요.';
  if(typeof ACTIVE_COURSE!=='undefined'&&ACTIVE_COURSE&&typeof courseGuideSay==='function')timers.push(setTimeout(()=>{if(!closed&&active===null&&!finished)courseGuideSay(COURSE_GUIDE.write);},1500));
 }
 function reset(){clearDemo();release();short=false;current=0;index=0;ink=[];trail=[];finished=false;saved=false;unassisted=false;guidesVisible=true;freeWithoutGuide=false;$('#writingGuideToggle').textContent='혼자 써보기';$('#writingGuides').style.opacity='1';paint();update();instruction.textContent='초록 점에서 다시 시작해 봐요.';}
 board.addEventListener('pointerdown',e=>{
  if(closed||demo||active!==null||e.isPrimary===false)return;e.preventDefault();const p=point(e);
  if(ink.length>=(unassisted?40:150)){instruction.textContent='지우고 다시 쓰거나, 내 글자를 완성해요.';return;}
  if(finished&&!unassisted)return;
  if(!unassisted){const target=samples[current][Math.min(index,samples[current].length-1)];if(Math.hypot(p[0]-target[0],p[1]-target[1])>radius+2){instruction.textContent='초록 점에 손가락을 놓고 출발해 봐요.';return;}}
  active=e.pointerId;try{board.setPointerCapture(active);}catch(e){}timers.forEach(clearTimeout);timers=[];trail=unassisted?[p]:[samples[current][Math.min(index,samples[current].length-1)],p];if(!unassisted)index=writingAdvance(samples[current],index,p,p,radius,near);paint();
 });
 board.addEventListener('pointermove',e=>{
  if(closed||e.pointerId!==active||demo)return;e.preventDefault();const p=point(e),last=trail[trail.length-1];
  if(trail.length>=1200){ink.push(trail);trail=[last];}
  trail.push(p);if(unassisted&&!guidesVisible)freeWithoutGuide=true;
  if(!unassisted){const line=samples[current],end=line[line.length-1];index=writingAdvance(line,index,last,p,radius,near);if(index>=line.length&&Math.hypot(p[0]-end[0],p[1]-end[1])>radius+3){trail.pop();lift();}}
  paint();
  update();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,e=>{if(e.pointerId===active){lift();paint();update();}});
 $('#writingClear').onclick=reset;
 $('#writingWatch').onclick=()=>{
  if(active!==null)lift();clearDemo();demo=true;demonstrations++;instruction.textContent='움직이는 점을 보고, 같은 방향으로 써봐요.';
  let stroke=0,step=0;const tick=()=>{if(closed||!demo)return;const points=samples[stroke],p=points[step];$('#writingDemo').innerHTML='<path d="'+writingPath(points.slice(0,step+1))+'"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3"/>';step+=2;if(step>=points.length){step=0;stroke++;}if(stroke<samples.length)timers.push(setTimeout(tick,step===0?450:38));else timers.push(setTimeout(()=>{clearDemo();instruction.textContent=finished?'완성했어요! 혼자서도 써볼까요?':'이제 초록 점에서 직접 써봐요.';},550));};tick();
 };
 $('#writingGuideToggle').onclick=()=>{if(!finished)return;clearDemo();release();if(!unassisted){unassisted=true;ink=[];trail=[];paint();}guidesVisible=!guidesVisible;marker.innerHTML='';$('#writingGuides').style.opacity=guidesVisible?'1':'0';$('#writingGuideToggle').textContent=guidesVisible?'도움선 숨기기':'도움선 다시 보기';instruction.textContent=guidesVisible?'도움선을 보며 다시 써봐요.':'도움선 없이 써봐요. 모양이 달라도 괜찮아요.';};
 $('#writingDone').onclick=()=>{
  if(!finished||saved)return;release();if(!ink.length){instruction.textContent='내 손으로 글자를 써본 뒤 완성해요.';return;}saved=true;
  const record={id:'writing-'+Date.now(),time:Date.now(),day:today(),age:S.age,group:groupId,letter,label,strokes:guide.length,ink:ink.map(points=>points.filter((_,i)=>i%Math.max(1,Math.ceil(points.length/160))===0||i===points.length-1).map(p=>p.map(n=>Math.round(n*10)/10))),mode:unassisted?(freeWithoutGuide?'free-after-guided':'free-with-guide-after-guided'):'guided',demonstrations,elapsed:Math.round((Date.now()-started)/1000)};
  const completed=writingCompleted(groupId);completed.add(letter);S.writingProgress=S.writingProgress||{};S.writingProgress[S.age+':'+groupId]=[...completed];
  S.writingRecords=[record,...writingRecords()].slice(0,60);save();log(t.id,label+' 글자 따라 쓰기 · '+guide.length+'획');
  if(onDone){onDone(record);return;}
  const next=writingRecommended(groupId);show('<main class="page writing-library">'+focusHeader('내 손으로 완성했어요',3,back)+'<section class="writing-artifact"><h1>'+esc(label)+'를 썼어요!</h1>'+writingThumbnail(record)+'<p>내가 쓴 흔적을 연습장에 남겼어요.</p><div class="focus-bottom"><button id="writingBack" class="focus-small">연습장 보기</button><button id="writingNext" class="focus-main">'+esc(group.labels?.[group.letters.indexOf(next)]||next)+' 이어 쓰기 '+ic(I.next)+'</button></div></section></main>');$('#focusBack').onclick=back;$('#writingBack').onclick=back;$('#writingNext').onclick=()=>writingLesson(groupId,next,back);
 };
 cleanup.push(()=>{closed=true;clearDemo();release();});update();
}
