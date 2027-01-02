'use strict';
/* A shelf of stories to open whenever a child likes: no questions, no order, nothing to finish.
   Ten books are only here. In each one the child decides once, and the choice stays in the pictures.
   Reading aloud: the child's own voice is recorded, played straight back and then forgotten. Nothing is scored. */
/* Pages: [text, pictures, light]. '*' is the picture chosen on the page that has `pick`. */
const SHELF_BOOKS=STORY_BOOKS;
const SHELF_LINES={open:'읽고 싶은 책을 골라 봐!',heard:'우아, 잘 들려! 참 좋다!'};
/* What puru and bandi say here; courseGuideScript() records it. */
function shelfScript(track){return [...(track==='ko'?SHELF_BOOKS.flatMap(b=>[...b.pages.map(p=>p[0]),...Object.values(b.branches||{}).flatMap(ps=>ps.map(p=>p[0]))]):[]),...(['ko','en'].includes(track)?Object.values(SHELF_LINES):[])];}
function shelfBooks(track){return [...(track==='ko'?SHELF_BOOKS.map(b=>({...b,key:'book-'+b.id})):[]),...courseUnits(track).filter(u=>u.type==='story').map(u=>({key:u.id,title:u.title,stage:u.stageArt,pages:u.pages}))];}
function shelfRead(){const r=S.courseBooks;return r&&typeof r==='object'&&!Array.isArray(r)?r:{};}
function libraryState(){const x=S.courseLibrary;return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}
function libraryRemember(key,value){S.courseLibrary=Object.fromEntries(Object.entries({...libraryState(),[key]:{...value,age:S.age,time:Date.now()}}).filter(([,r])=>r&&typeof r==='object').sort((a,b)=>b[1].time-a[1].time).slice(0,40));save();}
function libraryItems(){
 const seen=new Set(),items=[],add=x=>{if(!seen.has(x.key)){seen.add(x.key);items.push(x);}};
 for(const [key,r] of Object.entries(libraryState())){
  if(!r||r.age!==S.age||!Object.hasOwn(COURSE_TRACKS,r.track))continue;
  if(r.kind==='toy'&&Object.hasOwn(PLAY_KINDS,r.toy))add({key,title:PLAY_KINDS[r.toy].name,label:'다시 놀기',icon:PLAY_KINDS[r.toy].icon,time:r.time,open:()=>playOpen(r.track,r.toy)});
  if(r.kind==='book'){const b=shelfBooks(r.track).find(b=>b.key===r.book);if(b){const same=(r.edition||1)===(b.edition||1),page=Number.isInteger(r.page)?Math.max(0,Math.min(r.page,b.pages.length-1)):0;add({key,title:b.title,label:!same?'새 판으로 읽기':r.finished?'다시 읽기':(page+1)+'쪽부터 읽기',icon:'book',time:r.time,open:()=>shelfBook(r.track,b)});}}
 }
 for(const r of courseRecords()){const u=courseById(r.unit);if(u)add({key:u.id,title:u.title,label:courseTrack(u.track).name+' 다시 하기',icon:'star',time:r.time||0,open:()=>courseStart(u.id)});}
 return items.sort((a,b)=>b.time-a.time).slice(0,8);
}
function libraryHomeHTML(track){
 const items=libraryItems();
 return '<section class="library-home" aria-label="놀이 바로 찾기"><div class="library-welcome"><div><small>어디서 시작할지 모르겠다면</small><h2>좋아하는 놀이부터 골라 봐!</h2><p>책을 읽거나, 자유롭게 놀거나, 아래에서 오늘의 수업을 시작해요.</p></div><button id="libraryBrowse" class="focus-main">전체 놀이 찾기 '+ic(I.next)+'</button><button id="libraryBooks" class="focus-small">이야기 책장</button></div><h2>다시 하고 싶은 놀이</h2>'+(items.length?'<div class="library-cards">'+items.map((x,i)=>'<button data-library-recent="'+i+'">'+playPic(x.icon)+'<strong>'+esc(x.title)+'</strong><small>'+esc(x.label)+'</small></button>').join('')+'</div>':'<p>놀았던 놀이와 읽던 책이 여기에 모여요. 다음에 바로 다시 열 수 있어요.</p>')+'</section>';
}
function libraryHomeBind(track){
 $('#libraryBrowse').onclick=()=>libraryBrowse(track.id);$('#libraryBooks').onclick=()=>shelfOpen('ko');
 const items=libraryItems();app.querySelectorAll('[data-library-recent]').forEach(b=>b.onclick=()=>items[+b.dataset.libraryRecent]?.open());
}
function libraryBrowse(trackId){
 const back=()=>courseHome(trackId);
 show('<main class="page shelf-page library-browser">'+focusHeader('전체 놀이 찾기',0,back,0)+'<p>수업을 먼저 하지 않아도 좋아요. 마음에 드는 놀이를 눌러 봐!</p><h2>바로 노는 자유놀이</h2><div class="library-cards">'+Object.entries(PLAY_KINDS).map(([id,k])=>'<button data-library-toy="'+id+'">'+playPic(k.icon)+'<strong>'+esc(k.name)+'</strong><small>'+esc(k.how)+'</small></button>').join('')+'</div><h2>책과 만들기</h2><div class="library-cards"><button id="libraryKo">'+playPic('book')+'<strong>한글 이야기 책장</strong></button><button id="libraryEn">'+playPic('book')+'<strong>영어 이야기 책장</strong></button><button id="libraryCreative">'+playPic('star')+'<strong>창의·탐구 자유놀이</strong><small>그림, 만들기, 생각 모험</small></button></div></main>');
 $('#focusBack').onclick=back;$('#libraryKo').onclick=()=>shelfOpen('ko');$('#libraryEn').onclick=()=>shelfOpen('en');$('#libraryCreative').onclick=exploreHome;
 app.querySelectorAll('[data-library-toy]').forEach(b=>b.onclick=()=>playOpen(trackId,b.dataset.libraryToy));
}
function shelfStrip(track){const books=shelfBooks(track.id),illustrated=books.filter(b=>b.art).length;return ['ko','en'].includes(track.id)?'<button id="shelfOpen" class="play-strip shelf-strip"><img src="assets/story/book.webp" alt=""><b>이야기 책장</b><small>'+(illustrated?'그림책 '+illustrated+'권':'읽기 연습 '+books.length+'편')+'</small></button>':'';}
function shelfStripBind(track){const b=$('#shelfOpen');if(b)b.onclick=()=>shelfOpen(track.id);}
function shelfOpen(trackId){
 ACTIVE_COURSE=null;S.courseSubject=trackId;const books=shelfBooks(trackId),read=shelfRead(),back=()=>courseHome(trackId);
 const cards=list=>'<div class="shelf-grid">'+list.map(b=>'<button data-shelf-book="'+books.indexOf(b)+'" class="shelf-book'+(b.art?' illustrated-cover':'')+'" style="background-image:url('+(b.art||'assets/'+b.stage+'.webp')+')"><span class="shelf-art">'+[...new Set([...b.pages[0][1],...b.pages.at(-1)[1]])].filter(w=>w!=='*').slice(0,2).map(w=>playPic(w)).join('')+'</span><b>'+esc(b.title)+(b.tag?'<small>'+esc(b.tag)+' · 두 가지 결말</small>':'')+'</b>'+(read[b.key]?'<i role="img" aria-label="읽은 책">'+COURSE_STAR+'</i>':'')+'</button>').join('')+'</div>';
 const illustrated=books.filter(b=>b.art),practice=books.filter(b=>!b.art);
 show('<main class="page shelf-page">'+focusHeader(courseTrack(trackId).name+' 이야기 책장',0,back,0)+(illustrated.length?'<section class="shelf-intro"><h1>내가 고르는 이야기</h1><p>열 가지 그림책, 두 가지 결말.<br>어떤 선택이든 이야기가 이어져요.</p></section>'+cards(illustrated):'')+(practice.length?'<details class="shelf-practice"'+(!illustrated.length?' open':'')+'><summary>짧은 읽기 연습 · '+practice.length+'편</summary>'+cards(practice)+'</details>':'')+'</main>');
 $('#focusBack').onclick=back;app.querySelectorAll('[data-shelf-book]').forEach(b=>b.onclick=()=>shelfBook(trackId,books[+b.dataset.shelfBook]));courseGuideSay(SHELF_LINES.open);
}
function shelfBook(trackId,book){
 if(S.strict&&overTime()){courseHome(trackId);bye();return;}
 const memory=libraryState()['book:'+trackId+':'+book.key];
 const compatible=memory?.age===S.age&&(memory.edition||1)===(book.edition||1);
 let page=compatible&&Number.isInteger(memory.page)?Math.max(0,Math.min(memory.page,book.pages.length-1)):0,chosen=compatible&&book.pick?.includes(memory.chosen)?memory.chosen:null;const last=book.pages.length-1,lang=trackId==='en'?E:K,back=()=>shelfOpen(trackId);
 if(book.pick&&page>book.at&&!chosen)page=book.at;
 function render(){
  libraryRemember('book:'+trackId+':'+book.key,{kind:'book',track:trackId,book:book.key,edition:book.edition||1,page,chosen});
  const [text,pictures,mood]=shelfSpread(book,page,chosen),asking=book.pick&&page===book.at,actors=pictures.map(w=>w==='*'?chosen||book.pick[0]:w),hear=()=>say([[text,lang]],{forceRecorded:true,recordedRate:book.art ? .92 : 1}),turn=n=>{page=n;render();},art=shelfArt(book,page,chosen),frame=art.frame;
  show('<main class="page shelf-page shelf-reader'+(book.art?' illustrated-reader':'')+'">'+focusHeader(book.title,0,back,0)+'<div class="reader-body">'+(book.art?'<div class="book-spread"><div class="book-illustration" role="img" aria-label="'+esc(actors.map(w=>W(w).ko).join(', '))+'" style="--book-art:url('+art.url+');--book-x:'+(frame%art.cols*100/(art.cols-1))+'%;--book-y:'+(Math.floor(frame/art.cols)*100/(art.rows-1))+'%;--book-cols:'+art.cols+';--book-rows:'+art.rows+'"></div><span class="book-page">'+(page+1)+' / '+(last+1)+'</span></div>':'<div class="story-scene'+(mood?' story-'+mood:'')+' shelf-scene scene-spread-'+(page%4)+'" style="background-image:url(assets/'+book.stage+'.webp)">'+storyActors(actors)+'<span class="story-page">'+(page+1)+' / '+(last+1)+'</span></div>')+courseReadText(text)+'</div>'
   +(asking?'<div class="shelf-pick">'+book.pick.map((w,i)=>'<button data-shelf-pick="'+w+'" aria-label="'+esc(book.labels?.[i]||W(w).ko)+'"'+(chosen===w?' class="chosen"':'')+'>'+playPic(w)+'<span>'+esc(book.labels?.[i]||W(w).ko)+'</span></button>').join('')+'</div>':'')
   +'<div class="course-task-actions">'+(page?'<button id="shelfBack" class="focus-small">'+ic(I.back)+' 앞 쪽</button>':'')+'<button id="shelfHear" class="focus-small">'+ic(I.spk)+' 다시 듣기</button>'+(asking&&!chosen?'':'<button id="shelfNext" class="focus-main">'+(page===last?'다 읽었어요!':'다음 쪽')+' '+ic(I.next)+'</button>')+'</div></main>');
  $('#focusBack').onclick=back;$('#shelfHear').onclick=hear;if(page)$('#shelfBack').onclick=()=>turn(page-1);
  const next=$('#shelfNext');if(next&&(!asking||chosen))next.onclick=()=>{if(page<last)return turn(page+1);const read=shelfRead();S.courseBooks={...read,[book.key]:(read[book.key]|0)+1};libraryRemember('book:'+trackId+':'+book.key,{kind:'book',track:trackId,book:book.key,edition:book.edition||1,page:0,chosen:null,finished:true});save();shelfEnd(trackId,book,chosen);};
  app.querySelectorAll('[data-shelf-pick]').forEach(b=>b.onclick=()=>{chosen=b.dataset.shelfPick;pop();turn(page+1);});
  storyActorsBind();echoAttach($('#shelfHear'));courseReadAlong(text);hear();
 }
 render();
}
function shelfEnd(trackId,book,chosen){
 const back=()=>shelfOpen(trackId),other=book.pick?.find(w=>w!==chosen);
 show('<main class="page shelf-page shelf-ending">'+focusHeader(book.title,0,back,0)+'<section><small>이야기를 끝까지 만났어요</small><h1>'+esc(book.title)+'</h1><p>어떤 장면이 마음에 남았나요?<br>그냥 생각해도, 함께 이야기해도 좋아요.</p><button id="shelfAgain" class="focus-main">처음부터 다시 읽기</button>'+(other?'<button id="shelfOther" class="focus-small">다른 선택으로 읽어 보기</button>':'')+'<button id="shelfToBooks" class="focus-small">책장으로 가기</button></section></main>');
 $('#focusBack').onclick=back;$('#shelfToBooks').onclick=back;
 const again=choice=>{libraryRemember('book:'+trackId+':'+book.key,{kind:'book',track:trackId,book:book.key,edition:book.edition||1,page:choice?book.at+1:0,chosen:choice||null});shelfBook(trackId,book);};
 $('#shelfAgain').onclick=()=>again(null);if(other)$('#shelfOther').onclick=()=>again(other);
}

/* ---- Pictures in stories breathe, fly or roll, and answer a touch. Used by lessons and by the shelf. ---- */
function storyMove(w){return Object.keys(PLAY_MOVES).find(k=>PLAY_MOVES[k].includes(w))||(['cat','dog','bear','rabbit','pig','cow','lion','frog','mouse','ant','robot'].includes(w)?'breathe':'still');}
function storyActors(words){return words.map((w,i)=>'<button data-story-actor="'+i+'" class="'+(COURSE_SKY.includes(w)?'sky ':'')+'idle-'+storyMove(w)+'" aria-label="'+esc(W(w).ko)+'"><img src="assets/story/'+w+'.webp" alt="" draggable="false"></button>').join('');}
function storyActorsBind(){app.querySelectorAll('[data-story-actor]').forEach(b=>b.onclick=()=>{b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');tone(520+90*+b.dataset.storyActor,.12,'triangle',.06);});}

/* ---- Read it yourself: tap, read, tap (or wait ten seconds), and hear your own voice. ---- */
const ECHO_LIMIT=10000;
function echoReady(){return !!(window.navigator?.mediaDevices?.getUserMedia&&window.MediaRecorder);}
function echoAttach(after){
 if(!after||!echoReady())return;
 after.insertAdjacentHTML('afterend','<button id="echoStart" class="focus-small echo-button" aria-label="내 목소리로 읽기">'+ic(I.mic)+' <span>내가 읽기</span></button>');
 const b=$('#echoStart'),label=t=>{const s=b.querySelector('span');if(s)s.textContent=t;};let rec=null,busy=false,url=null,player=null,timer=0;
 const drop=()=>{if(player){player.onended=player.onerror=null;player.pause();player=null;}if(url)URL.revokeObjectURL(url);url=null;};
 /* Leaving the page closes the microphone and forgets the recording. */
 cleanup.push(()=>{clearTimeout(timer);if(rec?.state==='recording')rec.stop();drop();});
 b.onclick=async()=>{
  if(rec?.state==='recording'){rec.stop();return;}
  if(busy)return;busy=true;drop();stopSpeech();clearTimeout(courseIdleTimer);
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){busy=false;label('그냥 읽어도 좋아요');return;}
  const close=()=>stream.getTracks().forEach(t=>t.stop());if(!b.isConnected){close();return;}
  const parts=[];
  try{rec=new MediaRecorder(stream);rec.ondataavailable=e=>parts.push(e.data);
   rec.onstop=()=>{close();clearTimeout(timer);busy=false;b.classList.remove('echo-on');label('다시 읽기');if(!b.isConnected||!parts.length)return;
    url=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));player=new Audio(url);player.onended=()=>{drop();if(b.isConnected)courseGuideSay(SHELF_LINES.heard);};player.onerror=drop;player.play().catch(drop);};
   rec.start();}catch(e){close();rec=null;busy=false;label('그냥 읽어도 좋아요');return;}
  tone(880,.1,'sine',.05);b.classList.add('echo-on');label('다 읽었어!');timer=setTimeout(()=>{if(rec.state==='recording')rec.stop();},ECHO_LIMIT);
 };
}
