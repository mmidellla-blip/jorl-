'use strict';
/* Four free-play creation worlds. Actual authored artifacts are stored locally,
   and every effect is derived from the child's actions, not a reward score. */
const WORLDS = [
 {id:'garden',name:'물길 정원',host:'moroo',domain:'수학 · 탐구',tag:'물길을 그리면 꽃이 피어요',color:'#437A77',skill:'연결과 원인·결과',prompt:'물을 꽃들에게 보내 줄래?',offline:'종이에 물길을 그리고 여러 꽃에 이어 보세요.'},
 {id:'book',name:'움직이는 그림책',host:'puru',domain:'한글 · 표현',tag:'내가 만든 장면이 동화가 돼요',color:'#81699F',skill:'순서와 이야기 구성',prompt:'친구들의 이야기를 만들어 볼까?',offline:'아이의 세 장면을 인형으로 차례대로 연기해 보세요.'},
 {id:'market',name:'영어 장난감 가게',host:'bandi',domain:'영어 · 역할 놀이',tag:'손님도 되고 가게 주인도 돼요',color:'#BA8738',skill:'듣고 선택하기 · 표현',prompt:'어떤 장난감을 찾을까?',offline:'집에서 색이나 물건을 고른 뒤 영어로 소개해 보세요.'},
 {id:'robot',name:'꼬마 배송 로봇',host:'iti',domain:'코딩 · 문제 해결',tag:'내 명령으로 친구를 움직여요',color:'#65845B',skill:'순서 · 예측 · 수정',prompt:'친구가 선물을 배달하도록 도와줘!',offline:'종이 화살표로 가족에게 길 안내를 해 보세요.'}
];
const worldById=id=>WORLDS.find(w=>w.id===id);
const worldWorks=()=>Array.isArray(S.studioWorks)?S.studioWorks:[];
function worldSave(id,data){
 const record={id,time:Date.now(),age:S.age,data:JSON.parse(JSON.stringify(data))};
 S.studioWorks=[record,...worldWorks()].slice(0,100);save();return record;
}
const worldButton=(id,label,cls='world-button',extra='')=>'<button id="'+id+'" class="'+cls+'" '+extra+'>'+label+'</button>';
function worldShell(w,stage,tools,feedback,back){
 show('<main class="page world-page" style="--world:'+w.color+'">'+labHeader(w.name,w.host)+'<div class="world-ribbon"><span>'+esc(w.domain)+'</span><b>'+esc(w.tag)+'</b></div><section class="world-workspace"><section class="world-stagewrap">'+stage+'</section><section class="world-controls"><div class="world-guide">'+castPortrait(w.host)+'<div><small>'+esc(FRIEND_CAST[w.host].name)+'</small><p>'+esc(w.prompt)+'</p></div></div>'+tools+'<p class="world-feedback" role="status" aria-live="polite" id="worldFeedback">'+esc(feedback)+'</p></section></section></main>',true);
 $('#home').onclick=back;$('#hear').onclick=()=>labSpeak(w.prompt,w.id==='garden'?'bridge':w.id==='robot'?'bridge':w.id==='book'?'story':'english');
}
function worldFinish(w,data,back,replay){
 const record=worldSave(w.id,data);
 show('<main class="page world-page" style="--world:'+w.color+'">'+labHeader('내 작품이 완성됐어요',w.host)+'<section class="world-result">'+castPortrait(w.host,'proud')+'<div><small>나만의 발견</small><h2>'+esc(w.name)+'</h2><p>'+esc(worldSummary(record))+'</p></div></section><div class="world-result-art">'+worldThumbnail(record)+'</div><p class="world-result-question">'+esc(w.offline)+'</p><div class="world-actions">'+worldButton('worldAgain','다른 작품 만들기','world-button secondary')+worldButton('worldExhibit','내 작품 보러 가기','world-button')+'</div></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumCelebrate();$('#worldAgain').onclick=replay;$('#worldExhibit').onclick=()=>worldGallery(back);tteumCelebrate();
}
function studioHub(back=home){
 if(S.strict&&overTime()){bye();return;}
 show('<main class="page world-page studio-home">'+labHeader('틈이의 상상 공방')+'<section class="world-hero"><div><small>만 3~5세 · 자유 창작 놀이</small><h2>만들면, 움직여요!</h2><p>정답을 맞히는 대신 직접 만들고 실험해요. 원하는 만큼 다른 방법을 발견해 볼 수 있어요.</p></div>'+seedPose('idea')+'</section><div class="world-grid">'+WORLDS.map(w=>'<button class="world-card" data-world="'+w.id+'" style="--world:'+w.color+'"><div class="world-cover world-cover-'+w.id+'">'+worldThumbnail({id:w.id,data:worldExample(w.id)})+'<span class="world-cover-friend">'+castPortrait(w.host)+'</span></div><div class="world-card-copy"><small>'+esc(w.domain)+'</small><h3>'+esc(w.name)+'</h3><p>'+esc(w.tag)+'</p><b>내가 만들어 보기 '+ic(I.next)+'</b></div></button>').join('')+'</div><button class="world-button secondary wide" id="worldGallery">내 작품 보관함 · '+worldWorks().length+'개</button></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();$('#worldGallery').onclick=()=>worldGallery(()=>studioHub(back));
 app.querySelectorAll('[data-world]').forEach(b=>b.onclick=()=>openWorld(b.dataset.world,()=>studioHub(back)));
}
function openWorld(id,back=studioHub,data=null){
 if(S.strict&&overTime()){bye();return;}
 const f={garden:gardenWorld,book:bookWorld,market:marketWorld,robot:robotWorld}[id];
 if(f)f(back,data);
}
function worldExample(id){
 return {garden:{n:5,source:10,flowers:[4,14,24],tiles:[10,11,12,13,14,7,2,3,4,17,22,23,24],wet:[10,11,12,13,14,7,2,3,4,17,22,23,24],rocks:[6,18]},
 book:{scenes:[{back:'meadow',items:[{kind:'friend',id:'puru',x:31,y:67},{kind:'prop',id:'flower',x:65,y:69}]}]},
 market:{basket:[{c:0,t:0},{c:2,t:1},{c:1,t:2}],mode:'shop',orders:1},
 robot:{n:5,board:{start:20,goal:4,blocks:[12,13],packages:[10,3]},route:[20,15,10,5,0,1,2,3,4],collected:[10,3],end:4,commands:['up','up','up','up','right','right','right','right']}}[id];
}
function worldSummary(record){
 const d=record.data;
 if(record.id==='garden')return '꽃 '+d.flowers.filter(x=>d.wet.includes(x)).length+'송이에 물을 보냈어요 · 길 '+d.tiles.length+'칸';
 if(record.id==='book')return d.scenes.filter(s=>s.items.length).length+'장면 · '+d.scenes.reduce((n,s)=>n+s.items.length,0)+'개 등장 요소';
 if(record.id==='market')return d.basket.length+'개 장난감 · 손님 주문 '+(d.orders||0)+'번';
 if(record.id==='robot')return d.collected.length+'개 선물 · 명령 '+d.commands.length+'개'+(d.end===d.board.goal?' · 배달 도착':' · 경로 실험');
 return '내가 만든 작품';
}
function worldThumbnail(record){
 const d=record.data||worldExample(record.id);
 if(record.id==='garden')return gardenArt(d,true);
 if(record.id==='book')return bookStage((d.scenes||[]).find(s=>s.items.length)||d.scenes[0],0,true);
 if(record.id==='market')return '<div class="market-thumb">'+(d.basket||[]).slice(0,6).map(x=>'<i>'+colorToy(LAB_TOYS[x.t][0],LAB_COLORS[x.c][2])+'</i>').join('')+'</div>';
 if(record.id==='robot')return robotArt(d.n,d.board,d.route||[],d.end??d.board.start,d.collected||[],true);
 return seedPose('proud');
}
function worldGallery(back=studioHub){
 const rs=worldWorks();
 show('<main class="page world-page">'+labHeader('내 작품 보관함')+'<section class="world-hero"><div><small>내가 만든 생각</small><h2>또 보고, 바꿔 봐요</h2><p>내 작품을 다시 열어 새로운 방법을 시도할 수 있어요.</p></div>'+seedPose('proud')+'</section>'+(!rs.length?'<p class="lab-note">공방에서 작품을 만들면 여기 보관돼요.</p>':'<div class="world-grid gallery-world">'+rs.slice(0,40).map((r,i)=>'<button data-work="'+i+'" class="world-card" style="--world:'+worldById(r.id).color+'"><div class="world-cover">'+worldThumbnail(r)+'</div><div class="world-card-copy"><small>'+new Date(r.time).toLocaleDateString('ko-KR')+' · 만 '+r.age+'세</small><h3>'+esc(worldById(r.id).name)+'</h3><p>'+esc(worldSummary(r))+'</p><b>작품 다시 열기 '+ic(I.next)+'</b></div></button>').join('')+'</div>')+'</main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();app.querySelectorAll('[data-work]').forEach(b=>b.onclick=()=>{const r=rs[+b.dataset.work];openWorld(r.id,()=>worldGallery(back),r.data);});
}
function studioParentReport(){
 const rs=worldWorks(),notes=S.studioNotes||{};
 show('<main class="page world-page">'+labHeader('상상 공방 성장 기록')+'<section class="project-brief"><small>보호자 전용 · 관찰 기록</small><h2>'+rs.length+'개의 창작 경험</h2><p>실제 작품과 아이의 행동을 기록합니다. 발달 점수, 또래 비교, 진단은 제공하지 않아요.</p>'+worldButton('exportStudio','기록 파일로 보관')+'</section><div class="parent-project-list">'+WORLDS.map(w=>{const r=rs.find(x=>x.id===w.id&&x.age===S.age),key=S.age+'-'+w.id;return '<article class="parent-project"><div class="gallery-thumbnail world-mini">'+(r?worldThumbnail(r):castPortrait(w.host))+'</div><div><small>'+esc(w.skill)+'</small><h3>'+esc(w.name)+'</h3><p>'+esc(r?worldSummary(r):'아직 작품 기록이 없어요.')+'</p><strong>관찰할 것</strong><p>'+esc({garden:'물이 닿지 않을 때 어느 부분을 바꾸었나요?',book:'장면이 바뀔 때 아이가 무슨 이야기를 했나요?',market:'색과 물건을 어떻게 골랐나요? 스스로 주문을 만들었나요?',robot:'예상과 실제 이동이 다를 때 명령을 바꾸었나요?'}[w.id])+'</p><label>보호자 메모<textarea data-studio-note="'+key+'" maxlength="400" rows="2">'+esc(notes[key]||'')+'</textarea></label><strong>화면 밖 놀이</strong><p>'+esc(w.offline)+'</p></div></article>';}).join('')+'</div></main>');
 $('#home').onclick=adult;$('#hear').onclick=()=>tteumGreeting();
 app.querySelectorAll('[data-studio-note]').forEach(e=>e.oninput=()=>{S.studioNotes=S.studioNotes||{};S.studioNotes[e.dataset.studioNote]=e.value;save();});
 $('#exportStudio').onclick=()=>{const blob=new Blob([JSON.stringify({version:11,works:rs,notes:S.studioNotes||{},exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='우리집놀이터-상상공방-기록.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
}

/* Water flows through connected painted cells. Branches are meaningful:
   one route can water multiple flowers; the child sees every reached branch. */
function aroundCell(i,n){return [i>=n?i-n:-1,i<n*(n-1)?i+n:-1,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(x=>x>=0);}
function waterReach(n,source,tiles,rocks=[]){
 const allowed=new Set([source,...tiles].filter(i=>i>=0&&i<n*n&&!rocks.includes(i))),seen=new Set([source]),q=[source];
 while(q.length){const i=q.shift();for(const j of aroundCell(i,n))if(allowed.has(j)&&!seen.has(j)){seen.add(j);q.push(j);}}
 return [...seen];
}
function gardenSetup(age,variant=0){
 const n=age>=5?6:age>=4?5:4,source=Math.floor(n/2)*n;
 const flowers=variant%2?[n-1,n*(n-1)+n-2,...(age>=4?[Math.floor(n/2)*n+n-1]:[])]:[n-1,n*n-1,...(age>=4?[Math.floor(n/2)*n+n-1]:[])];
 const rocks=age===3?[]:age===4?[n+1]:[n+1,n*3+2];
 return {n,source,flowers,rocks,tiles:[],wet:[source]};
}
function gardenArt(d,mini=false,newly=[]){
 const n=d.n,N=n*n,wet=new Set(d.wet||[]),tiles=new Set([d.source,...(d.tiles||[])]),flowers=new Set(d.flowers),rocks=new Set(d.rocks||[]);
 return '<div class="garden-board '+(mini?'garden-mini':'')+'" style="--n:'+n+'" role="group" aria-label="물을 이어 보내는 정원">'+Array.from({length:N},(_,i)=>{
 const links=aroundCell(i,n).filter(j=>tiles.has(i)&&tiles.has(j));
 const paths=links.map(j=>{const x=j===i-1?0:j===i+1?100:50,y=j===i-n?0:j===i+n?100:50;return '<path d="M50 50L'+x+' '+y+'" stroke-linecap="round" stroke-width="23" stroke="currentColor"/>';}).join('');
 const pipe=tiles.has(i)?svg('0 0 100 100',paths+'<circle cx="50" cy="50" r="12" fill="currentColor"/>'):'';
 const flower=flowers.has(i)?'<span class="garden-flower">'+svg('0 0 100 100',pa('M50 92V46','none','#567A4B',8)+el(36,71,18,8,'#74A56B',35)+[0,60,120,180,240,300].map(a=>el(50+16*Math.cos(a*Math.PI/180),36+16*Math.sin(a*Math.PI/180),14,14,'#F4BD55')).join('')+ci(50,36,12,'#C57451'))+'</span>':'';
 const item=i===d.source?'<span class="water-source">'+svg('0 0 100 100',pa('M50 8C40 30 20 49 20 67A30 30 0 0 0 80 67C80 49 60 30 50 8Z','#79CBDF','#317D98',3)+el(40,54,7,15,'#E6FCF9',28))+'</span>':rocks.has(i)?'<span class="garden-rock"></span>':flower;
 const klass=['garden-cell',tiles.has(i)?'has-pipe':'',wet.has(i)?'watered':'',newly.includes(i)?'newly-watered':'',flowers.has(i)?'flower-cell':'',rocks.has(i)?'rock-cell':'',i===d.source?'source-cell':''].join(' ');
 return mini?'<div class="'+klass+'">'+pipe+item+'</div>':'<button class="'+klass+'" data-garden-cell="'+i+'" '+(i===d.source||rocks.has(i)?'disabled':'')+' aria-label="'+(i===d.source?'물 나오는 곳':rocks.has(i)?'돌':flowers.has(i)?'꽃 '+(wet.has(i)?'물 도착':'물길 놓기'):tiles.has(i)?'물길 빼기':'물길 놓기')+'">'+pipe+item+'</button>';
 }).join('')+'</div>';
}
function gardenWorld(back,data){
 const w=worldById('garden');let d=data?JSON.parse(JSON.stringify(data)):gardenSetup(S.age);
 let variant=0,drawMode=true,dragging=false,painted=new Set(),suppressClickUntil=0;
 function paint(i,mode=null){
  if(i===d.source||d.rocks.includes(i)||i<0||i>=d.n*d.n)return;
  const tiles=new Set(d.tiles),on=mode??!tiles.has(i);if(on)tiles.add(i);else tiles.delete(i);
  const prior=new Set(d.wet);d.tiles=[...tiles];d.wet=waterReach(d.n,d.source,d.tiles,d.rocks);update(d.wet.filter(x=>!prior.has(x)));
 }
 function update(newly=[]){
  const node=$('#gardenBoard');if(!node)return;
  node.innerHTML=gardenArt(d,false,newly);
  const reached=d.flowers.filter(i=>d.wet.includes(i)).length;
  $('#gardenCount').textContent=reached+' / '+d.flowers.length+' 송이';
  $('#worldFeedback').textContent=reached===d.flowers.length?'모든 꽃에 물이 도착했어! 다른 물길도 만들어 볼까?':reached?'물이 '+reached+'송이에 도착했어! 아직 안 닿은 꽃은 어디에 있을까?':'물길을 이어 보세요. 물이 들어오면 꽃이 피어요.';
  bind();
 }
 function bind(){
  app.querySelectorAll('[data-garden-cell]').forEach(b=>b.onclick=e=>{if(e&&e.detail>0&&Date.now()<suppressClickUntil)return;paint(+b.dataset.gardenCell);});
 }
 function render(){
  worldShell(w,'<div class="world-stage garden-stage"><div class="scene-top"><small>물의 여행</small><strong id="gardenCount"></strong></div><div id="gardenBoard"></div><div class="scene-caption">손가락으로 칸을 이어 보세요.</div></div>',
    '<div class="world-action-grid">'+worldButton('gardenNew','새 정원','world-button secondary')+worldButton('gardenUndo','물길 하나 빼기','world-button secondary')+worldButton('gardenSave','내 정원 보관하기','world-button')+'</div><p class="world-tip">💧 한 갈래에서 여러 갈래로 물을 보낼 수 있어요. 칸을 다시 누르면 물길을 뺄 수 있어요.</p>',
    '',back);
  update();
  const board=$('#gardenBoard');
  board.onpointerdown=e=>{const hit=e.target.closest('[data-garden-cell]');if(!hit||hit.disabled)return;e.preventDefault();dragging=true;painted=new Set();const i=+hit.dataset.gardenCell;drawMode=!d.tiles.includes(i);painted.add(i);paint(i,drawMode);try{board.setPointerCapture(e.pointerId)}catch(_){}};
  board.onpointermove=e=>{if(!dragging)return;const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-garden-cell]');if(!hit||hit.disabled||!board.contains(hit))return;const i=+hit.dataset.gardenCell;if(!painted.has(i)){painted.add(i);paint(i,drawMode);}};
  board.onpointerup=board.onpointercancel=()=>{dragging=false;suppressClickUntil=Date.now()+250;};
  $('#gardenNew').onclick=()=>{d=gardenSetup(S.age,++variant);update();};
  $('#gardenUndo').onclick=()=>{const i=d.tiles[d.tiles.length-1];if(i!==undefined)paint(i,false);};
  $('#gardenSave').onclick=()=>{if(!d.tiles.length){$('#worldFeedback').textContent='물길을 한 칸 이상 만들어 봐요.';return;}worldFinish(w,d,back,()=>gardenWorld(back));};
 }
 render();
}

/* A real three-panel stage editor: place, move, resize the characters in
   each scene and play the child's own arrangement in sequence. */
const BOOK_BACKS=[['meadow','꽃동산'],['moon','달님 숲'],['sea','바닷가']];
const BOOK_FRIENDS=['tteum','moroo','bandi','dungi','iti','puru','pogae'];
const BOOK_PROPS=[['flower','꽃'],['star','별'],['boat','배'],['key','열쇠'],['apple','사과'],['umbrella','우산']];
function bookBackground(id){
 if(id==='moon')return svg('0 0 600 360',re(0,0,600,360,'#293F65')+ci(485,62,42,'#FFE6AE')+ci(502,49,39,'#293F65')+[45,112,173,260,350,415,550].map((x,i)=>ci(x,25+(i*37)%100,2.6,'#FFF0C6')).join('')+pa('M0 223Q130 157 260 225Q402 135 600 219V360H0Z','#405B69')+pa('M0 260Q145 206 280 268Q460 202 600 260V360H0Z','#536F70'));
 if(id==='sea')return svg('0 0 600 360',re(0,0,600,360,'#B9DFE1')+ci(455,59,34,'#FFD57D')+pa('M0 150Q130 140 270 160T600 150V360H0Z','#72B5BD')+pa('M0 240Q220 205 385 249Q510 270 600 230V360H0Z','#E9CD94')+pa('M0 215Q110 200 225 213T470 212T600 204','none','#E5F4E8',8));
 return svg('0 0 600 360',re(0,0,600,360,'#D9E9DC')+ci(468,60,39,'#F7CE77')+pa('M0 190Q100 90 240 203Q420 78 600 190V360H0Z','#A3C49A')+pa('M0 250Q170 182 300 251Q420 197 600 260V360H0Z','#70996D')+Array.from({length:10},(_,i)=>ci(15+i*60,268+(i*13)%60,4,'#F0C472')).join(''));
}
function bookProp(id){
 if(id==='flower'||id==='star'||id==='key')return treasureIcon(id,{flower:'#DB8668',star:'#F6CD68',key:'#DAB155'}[id]);
 const item=W(id);return item?pic(id):svg('0 0 100 100',pa('M8 47Q50 -8 92 47Z','#EB9D90')+pa('M50 21V78Q48 96 35 83','none','#8A6865',6));
}
function bookStage(scene,selected=null,mini=false,playing=false){
 return '<div class="book-stage '+(playing?'book-playing':'')+'" data-book-stage="1">'+bookBackground(scene.back)+scene.items.map((o,i)=>'<'+(mini?'div':'button')+' class="book-object motion-'+(o.action||'hop')+' '+(i===selected?'selected':'')+'" '+(mini?'':'data-book-object="'+i+'" aria-label="'+esc(o.kind==='friend'?FRIEND_CAST[o.id].name:BOOK_PROPS.find(x=>x[0]===o.id)?.[1])+'"')+' style="--x:'+o.x+'%;--y:'+o.y+'%;--scale:'+(o.size||1)+';--s:'+(i%3*0.12)+'s">'+(o.kind==='friend'?castPortrait(o.id):bookProp(o.id))+'</'+(mini?'div':'button')+'>').join('')+'</div>';
}
function bookWorld(back,data){
 const w=worldById('book'),count=S.age===3?2:3;
 let scenes=data&&Array.isArray(data.scenes)?JSON.parse(JSON.stringify(data.scenes)):Array.from({length:count},(_,i)=>({back:BOOK_BACKS[i%3][0],items:[]}));
 let index=0,selected=null,playing=false,token=0;
 const scene=()=>scenes[index],max=S.age===3?4:6;
 function change(){if(selected!==null&&selected>=scene().items.length)selected=null;render();}
 function add(kind,id){if(playing)return;if(scene().items.length>=max){$('#worldFeedback').textContent='장면에 '+max+'개를 넣었어요. 하나를 빼고 또 넣어 봐요.';return;}const i=scene().items.length;scene().items.push({kind,id,x:18+(i%3)*30,y:55+Math.floor(i/3)*22,size:1,action:'hop'});selected=i;render();}
 function render(){
 const s=scene();worldShell(w,'<div class="world-stage book-room"><div class="scene-top"><small>나의 동화</small><strong>'+ (index+1)+' / '+scenes.length+' 장면</strong></div>'+bookStage(s,selected,false,playing)+'<div class="book-pages">'+scenes.map((v,i)=>'<button data-book-page="'+i+'" '+(playing?'disabled':'')+' class="'+(i===index?'active':'')+'">'+(i+1)+'<span>'+esc(BOOK_BACKS.find(x=>x[0]===v.back)[1])+'</span></button>').join('')+'</div></div>',
 '<div class="world-section-label">장소를 골라요</div><div class="book-back-list">'+BOOK_BACKS.map(([id,label])=>'<button data-book-back="'+id+'" class="'+(s.back===id?'active':'')+'" '+(playing?'disabled':'')+'>'+esc(label)+'</button>').join('')+'</div><div class="world-section-label">친구와 물건을 넣어요</div><div class="book-palette">'+BOOK_FRIENDS.slice(0,S.age===3?4:7).map(id=>'<button data-book-friend="'+id+'" '+(playing?'disabled':'')+'>'+castPortrait(id)+'<span>'+FRIEND_CAST[id].name+'</span></button>').join('')+BOOK_PROPS.slice(0,S.age===3?3:6).map(([id,label])=>'<button data-book-prop="'+id+'" '+(playing?'disabled':'')+'>'+bookProp(id)+'<span>'+label+'</span></button>').join('')+'</div><div class="book-edit">'+worldButton('bookSmall','작게','world-button secondary',selected===null||playing?'disabled':'')+worldButton('bookBig','크게','world-button secondary',selected===null||playing?'disabled':'')+worldButton('bookRemove','빼기','world-button secondary',selected===null||playing?'disabled':'')+'</div><div class="world-section-label">움직임 고르기</div><div class="book-motion">'+[['hop','통통'],['slide','걸어요'],['spin','빙글']].map(([id,label])=>'<button data-book-motion="'+id+'" class="'+(selected!==null&&(s.items[selected].action||'hop')===id?'active':'')+'" '+(selected===null||playing?'disabled':'')+'>'+label+'</button>').join('')+'</div><div class="world-action-grid">'+worldButton('bookPlay',playing?'재생 멈추기':'내 동화 재생','world-button secondary')+worldButton('bookSave','그림책 보관하기','world-button',playing?'disabled':'')+'</div>',
 playing?'장면이 순서대로 움직여요. 아이가 직접 이야기를 들려주세요.':'친구를 넣고 손가락으로 원하는 곳에 옮겨 봐요.',()=>{token++;back();});
 app.querySelectorAll('[data-book-page]').forEach(b=>b.onclick=()=>{if(!playing){index=+b.dataset.bookPage;selected=null;render();}});
 app.querySelectorAll('[data-book-back]').forEach(b=>b.onclick=()=>{if(!playing){s.back=b.dataset.bookBack;render();}});
 app.querySelectorAll('[data-book-friend]').forEach(b=>b.onclick=()=>add('friend',b.dataset.bookFriend));
 app.querySelectorAll('[data-book-prop]').forEach(b=>b.onclick=()=>add('prop',b.dataset.bookProp));app.querySelectorAll('[data-book-motion]').forEach(b=>b.onclick=()=>{if(selected!==null&&!playing){s.items[selected].action=b.dataset.bookMotion;render();}});
 app.querySelectorAll('[data-book-object]').forEach(b=>{const k=+b.dataset.bookObject;b.onclick=()=>{if(!playing){selected=k;render();}};b.onpointerdown=e=>{if(playing)return;e.preventDefault();selected=k;const o=s.items[k],parent=b.parentNode,rect=parent.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=o.x,oy=o.y;let moved=false;try{b.setPointerCapture(e.pointerId)}catch(_){}
 b.onpointermove=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;o.x=Math.max(8,Math.min(92,ox+dx/rect.width*100));o.y=Math.max(17,Math.min(92,oy+dy/rect.height*100));b.style.setProperty('--x',o.x+'%');b.style.setProperty('--y',o.y+'%');};
 b.onpointerup=b.onpointercancel=()=>{b.onpointermove=null;render();};};});
 $('#bookSmall').onclick=()=>{if(selected!==null){s.items[selected].size=Math.max(.65,(s.items[selected].size||1)-.18);render();}};
 $('#bookBig').onclick=()=>{if(selected!==null){s.items[selected].size=Math.min(1.6,(s.items[selected].size||1)+.18);render();}};
 $('#bookRemove').onclick=()=>{if(selected!==null){s.items.splice(selected,1);selected=null;render();}};
 $('#bookPlay').onclick=()=>{if(playing){playing=false;token++;render();return;}if(!scenes.some(x=>x.items.length)){ $('#worldFeedback').textContent='먼저 한 장면에 친구를 넣어 봐요!';return;}playing=true;selected=null;index=0;const v=++token;const step=()=>{if(v!==token||!playing)return;render();if(index+1<scenes.length){setTimeout(()=>{index++;step();},2600);}else setTimeout(()=>{if(v===token){playing=false;render();}},2600);};step();};
 $('#bookSave').onclick=()=>{if(!scenes.some(x=>x.items.length)){ $('#worldFeedback').textContent='먼저 한 장면에 친구를 넣어 봐요!';return;}token++;worldFinish(w,{scenes},back,()=>bookWorld(back));};
 }
 render();
}

/* Two roles: listen as the shopper, then make an original order as shopkeeper.
   English uses exact existing word recordings; no fictional pronunciation scoring. */
function marketWorld(back,data){
 const w=worldById('market'),colorN=S.age===3?3:S.age===4?4:5,toyN=S.age===3?3:4;
 let mode='listen',orders=data?.orders||0,basket=data?.basket?JSON.parse(JSON.stringify(data.basket)):[],c=0,t=0,target={c:1,t:1},feedback='버튼을 눌러 영어 주문을 들어 봐요.',selected=-1,cycle=0,orderDone=false;
 const speak=(a,b)=>{const x=LAB_COLORS[a][0],y=LAB_TOYS[b][0],phrase='a '+x+' '+y;return audioFile(phrase+'.',E)?say([[phrase+'.',E]]):say([[x,E],[y,E]]);};
 function nextOrder(){cycle++;orderDone=false;target={c:(cycle+1)%colorN,t:(cycle*2+1)%toyN};feedback='새 주문을 들어 볼까요?';render();speak(target.c,target.t);}
 function choose(a,b){if(mode==='listen'){
  if(orderDone){feedback='이번 주문은 완성했어요. 다음 주문을 골라 보세요.';render();return;}if(a!==target.c||b!==target.t){feedback='색과 장난감을 다시 들어 볼까?';render();speak(target.c,target.t);return;}
  basket.push({c:a,t:b});basket=basket.slice(-12);orders++;orderDone=true;feedback='찾았어! 내가 만든 장난감이 바구니에 있어.';render();speak(a,b);
 }else{c=a;t=b;feedback='내가 고른 장난감을 영어로 소개해 봐요.';render();speak(c,t);}}
 function render(){
 const combos=Array.from({length:colorN*toyN},(_,i)=>({c:i%colorN,t:Math.floor(i/colorN)}));
 worldShell(w,'<div class="world-stage market-stage"><div class="market-awning"></div><div class="scene-top"><small>토이 숍</small><strong>'+orders+'번 주문 성공</strong></div><div class="market-role"><button id="marketListen" class="'+(mode==='listen'?'active':'')+'">손님 되기</button><button id="marketShop" class="'+(mode==='shop'?'active':'')+'">주인 되기</button></div><div class="market-shelf">'+combos.map(x=>'<button data-toy-cell="'+x.c+'-'+x.t+'" class="'+(mode==='shop'&&x.c===c&&x.t===t?'selected':'')+'" aria-label="'+esc(LAB_COLORS[x.c][1]+' '+LAB_TOYS[x.t][1])+'">'+colorToy(LAB_TOYS[x.t][0],LAB_COLORS[x.c][2])+'</button>').join('')+'</div><div class="market-basket"><strong>나의 장난감 바구니</strong><div>'+ (basket.length?basket.map((x,i)=>'<button data-basket-item="'+i+'" aria-label="'+LAB_COLORS[x.c][0]+' '+LAB_TOYS[x.t][0]+'">'+colorToy(LAB_TOYS[x.t][0],LAB_COLORS[x.c][2])+'</button>').join(''):'<span>장난감을 찾아 여기 담아 봐요.</span>')+'</div></div></div>',
 '<div class="market-brief">'+castPortrait('bandi')+'<div><small>'+ (mode==='listen'?'친구의 주문':'내가 만드는 주문')+'</small><h3>'+ (mode==='listen'?'어떤 장난감일까?':'a '+LAB_COLORS[c][0]+' '+LAB_TOYS[t][0])+'</h3>'+worldButton('marketSpeak','🔊 영어 듣기','world-button secondary')+'</div></div><div class="world-action-grid">'+(mode==='listen'?worldButton('marketNext','다음 주문','world-button secondary'):worldButton('marketAdd','내 주문 담기','world-button secondary'))+worldButton('marketUndo','하나 빼기','world-button secondary')+worldButton('marketSave','내 가게 보관하기','world-button')+'</div>',feedback,back);
 $('#marketListen').onclick=()=>{mode='listen';feedback='친구의 주문을 듣고 장난감을 골라요.';render();speak(target.c,target.t);};
 $('#marketShop').onclick=()=>{mode='shop';feedback='내가 원하는 색과 장난감을 골라 보세요.';render();};
 $('#marketSpeak').onclick=()=>mode==='listen'?speak(target.c,target.t):speak(c,t);
 app.querySelectorAll('[data-toy-cell]').forEach(b=>b.onclick=()=>{const [a,t]=b.dataset.toyCell.split('-').map(Number);choose(a,t);});
 app.querySelectorAll('[data-basket-item]').forEach(b=>b.onclick=()=>{const x=basket[+b.dataset.basketItem];if(x)speak(x.c,x.t);});
 if(mode==='listen')$('#marketNext').onclick=nextOrder;else $('#marketAdd').onclick=()=>{basket.push({c,t});basket=basket.slice(-12);feedback='내 장난감을 바구니에 담았어요.';render();speak(c,t);};
 $('#marketUndo').onclick=()=>{basket.pop();render();};$('#marketSave').onclick=()=>{if(!basket.length){$('#worldFeedback').textContent='장난감을 한 개 이상 담아 봐요.';return;}worldFinish(w,{basket,orders,mode},back,()=>marketWorld(back));};
 }
 render();
}

/* Coding uses the child's exact command sequence, a real board simulation,
   and a visible trace. Errors stop locally, so they can revise and rerun. */
const ROBOT_DIR={up:[-1,0,'↑','위'],right:[0,1,'→','오른쪽'],down:[1,0,'↓','아래'],left:[0,-1,'←','왼쪽']};
function robotSetup(age,variant=0){
 const n=age===3?4:5,start=n*(n-1),goal=variant%2?n-1:n*n-1;
 return {n,board:{start,goal,blocks:age===3?[]:age===4?[n+2]:[n+2,n*2+2],packages:age===3?[start+1]:age===4?[start+1,n-1]:[start+1,n+3]}};
}
function robotSim(n,board,commands){
 let at=board.start,route=[at],collected=[],failure=-1;
 for(let i=0;i<commands.length;i++){const d=ROBOT_DIR[commands[i]];if(!d){failure=i;break;}const y=Math.floor(at/n)+d[0],x=at%n+d[1],next=y*n+x;if(x<0||x>=n||y<0||y>=n||board.blocks.includes(next)){failure=i;break;}at=next;route.push(at);if(board.packages.includes(at)&&!collected.includes(at))collected.push(at);}
 return {route,end:at,collected,failure,success:at===board.goal&&collected.length===board.packages.length&&failure<0};
}
function robotArt(n,board,route,at,collected,mini=false){
 return '<div class="robot-board '+(mini?'robot-mini':'')+'" style="--n:'+n+'" role="group" aria-label="배송 로봇의 길">'+Array.from({length:n*n},(_,i)=>'<div data-robot-cell="'+i+'" class="robot-cell '+(board.blocks.includes(i)?'block ':'')+(route.includes(i)?'visited ':'')+(i===board.goal?'goal ':'')+(i===board.start?'start ':'')+'">'+(board.blocks.includes(i)?'<span class="robot-wall"></span>':i===board.goal?'<span class="robot-house">'+svg('0 0 100 100',pa('M9 42L50 8L91 42Z','#BF7650')+re(19,41,62,49,'#F6D69D',6)+re(43,61,15,29,'#A8764E',3)+re(24,49,16,16,'#84B8B3',3))+'</span>':board.packages.includes(i)&&!collected.includes(i)?'<span class="robot-gift">'+svg('0 0 100 100',re(14,27,72,58,'#E8BE6C',8)+re(10,20,80,18,'#D68865',5)+re(45,20,10,65,'#F8E1A2')+pa('M50 21Q14 0 24 18M50 21Q86 0 76 18','none','#C67557',6))+'</span>':'')+'</div>').join('')+'<span class="robot-token" style="--x:'+((at%n+.5)/n*100)+'%;--y:'+((Math.floor(at/n)+.5)/n*100)+'%;--sz:'+(100/n)+'%">'+castPortrait('iti')+'</span></div>';
}
function robotWorld(back,data){
 const w=worldById('robot');let variant=0,setup=data&&data.board?{n:data.n,board:JSON.parse(JSON.stringify(data.board))}:robotSetup(S.age),commands=data?.commands?[...data.commands]:[],route=[setup.board.start],collected=[],at=setup.board.start,running=false,stepIndex=-1,token=0,msg='화살표를 골라 친구가 갈 길을 만들어 보세요.',last=null;
 const limit=S.age===3?10:16;
 function resetResult(){token++;running=false;route=[setup.board.start];at=setup.board.start;collected=[];stepIndex=-1;last=null;}
 function updateFrame(){const marker=app.querySelector('.robot-token');if(marker){marker.style.setProperty('--x',((at%setup.n+.5)/setup.n*100)+'%');marker.style.setProperty('--y',((Math.floor(at/setup.n)+.5)/setup.n*100)+'%');}app.querySelectorAll('[data-robot-cell]').forEach(el=>{const i=+el.dataset.robotCell;el.classList.toggle('visited',route.includes(i));if(collected.includes(i)){const gift=el.querySelector('.robot-gift');if(gift&&gift.remove)gift.remove();}});const n=$('#robotStatusCount');if(n)n.textContent=collected.length+' / '+setup.board.packages.length+'개';app.querySelectorAll('[data-robot-remove]').forEach(el=>el.classList.toggle('current',+el.dataset.robotRemove===stepIndex));}
 function execute(single=false){
 if(running||!commands.length){if(!commands.length){msg='화살표를 한 개 이상 놓아 봐요.';render();}return;}
 const sim=robotSim(setup.n,setup.board,commands);if(!single||stepIndex<0){route=[setup.board.start];collected=[];at=setup.board.start;stepIndex=-1;}
 const v=++token;running=true;render();let next=stepIndex+1;
 const tick=()=>{if(v!==token)return;if(next<sim.route.length-1){at=sim.route[next+1];route=sim.route.slice(0,next+2);collected=setup.board.packages.filter(i=>route.includes(i));stepIndex=next;next++;updateFrame();if(single){setTimeout(()=>{if(v===token){running=false;render();}},420);return;}setTimeout(tick,420);}
 else{running=false;last=sim;stepIndex=sim.failure>=0?sim.failure:commands.length-1;msg=sim.failure>=0?'여기서는 움직일 수 없어. 반짝이는 명령을 바꿔 볼까?':sim.success?'선물을 모두 배달했어! 또 다른 길도 찾아볼까?':'이 길로 갔구나. 선물이나 집까지 더 가 볼까?';render();}};
 tick();
 }
 function render(){
 worldShell(w,'<div class="world-stage robot-stage"><div class="scene-top"><small>선물 배달</small><strong id="robotStatusCount">'+collected.length+' / '+setup.board.packages.length+'개</strong></div>'+robotArt(setup.n,setup.board,route,at,collected)+'<div class="scene-caption">선물을 지나서 집으로 가 볼까요?</div></div>',
 '<div class="world-section-label">내 명령 상자 · '+commands.length+' / '+limit+'</div><div class="robot-commands">'+(commands.length?commands.map((d,i)=>'<button data-robot-remove="'+i+'" '+(running?'disabled':'')+' class="'+(stepIndex===i?'current':'')+'" aria-label="'+(i+1)+'번째 '+ROBOT_DIR[d][3]+' 명령 지우기">'+ROBOT_DIR[d][2]+'<small>'+String(i+1)+'</small></button>').join(''):'<span>화살표를 눌러 명령을 놓아요.</span>')+'</div><div class="robot-directions">'+Object.entries(ROBOT_DIR).map(([k,d])=>'<button data-robot-dir="'+k+'" '+(running||commands.length>=limit?'disabled':'')+' aria-label="'+d[3]+'">'+d[2]+'<small>'+d[3]+'</small></button>').join('')+'</div><div class="world-action-grid">'+worldButton('robotRun','▶ 움직여 보기','world-button',running?'disabled':'')+worldButton('robotStep','한 칸씩','world-button secondary',running?'disabled':'')+worldButton('robotReset','명령 지우기','world-button secondary',running?'disabled':'')+worldButton('robotNew','새 배달 길','world-button secondary',running?'disabled':'')+worldButton('robotSave','내 코드 보관하기','world-button',running?'disabled':'')+'</div>',msg,()=>{token++;back();});
 app.querySelectorAll('[data-robot-dir]').forEach(b=>b.onclick=()=>{if(!running&&commands.length<limit){commands.push(b.dataset.robotDir);resetResult();render();}});
 app.querySelectorAll('[data-robot-remove]').forEach(b=>b.onclick=()=>{if(!running){commands.splice(+b.dataset.robotRemove,1);resetResult();render();}});
 $('#robotRun').onclick=()=>{msg='명령대로 움직이고 있어요.';execute(false);};$('#robotStep').onclick=()=>execute(true);
 $('#robotReset').onclick=()=>{commands=[];resetResult();msg='새로 시작해 볼까요?';render();};
 $('#robotNew').onclick=()=>{setup=robotSetup(S.age,++variant);commands=[];resetResult();msg='이번에는 집의 위치가 달라졌어요.';render();};
 $('#robotSave').onclick=()=>{if(!last){$('#worldFeedback').textContent='먼저 내 명령을 움직여 시험해 봐요.';return;}worldFinish(w,{n:setup.n,board:setup.board,commands,route,last, end:last.end,collected:last.collected},back,()=>robotWorld(back));};
 }
 render();
}
