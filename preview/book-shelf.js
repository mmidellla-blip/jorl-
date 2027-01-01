'use strict';
/* A shelf of stories to open whenever a child likes: no questions, no order, nothing to finish.
   Ten books are only here. In each one the child decides once, and the choice stays in the pictures.
   Reading aloud: the child's own voice is recorded, played straight back and then forgotten. Nothing is scored. */
/* Pages: [text, pictures, light]. '*' is the picture chosen on the page that has `pick`. */
const SHELF_BOOKS=[
 {id:'egg',title:'누구 알일까?',stage:'world/stage-meadow',pick:['lion','rabbit'],at:4,pages:[['풀밭에 알이 하나 있어요.',['egg']],['이 알은 누구 것일까요?',['ant','egg']],['소가 말해요. 내 알은 아니야.',['cow','egg']],['개구리가 말해요. 내 알도 아니야.',['frog','egg']],['누구한테 물어볼까요?',['egg']],['나도 모르겠어. 같이 기다리자.',['*','egg']],['톡톡, 알이 움직여요!',['egg','*']],['아기 오리가 나왔어요!',['duck','*']]]},
 {id:'wind',title:'바람이 가져간 모자',stage:'world/stage-autumn',pick:['bike','car'],at:3,pages:[['곰이 새 모자를 썼어요.',['bear','hat']],['휙, 바람이 불어요.',['cloud','hat']],['모자가 멀리 날아가요.',['hat']],['무엇을 타고 따라갈까요?',['bear']],['씽씽, 빨리 달려요.',['bear','*']],['모자가 나무에 걸렸어요.',['tree','hat']],['새가 모자를 내려 줘요.',['bird','hat']],['새야, 정말 고마워.',['bear','hat','bird']]]},
 {id:'robot',title:'심심한 로봇',stage:'stage-make',pick:['cat','dog'],at:3,pages:[['로봇이 혼자 앉아 있어요.',['robot','chair']],['아이, 심심해.',['robot']],['누가 문을 똑똑 두드려요.',['door']],['누가 왔을까요?',['door']],['안녕, 나랑 같이 놀자!',['*','robot']],['둘이 둥둥 북을 쳐요.',['robot','drum','*']],['빙글빙글 춤도 춰요.',['*','robot']],['로봇은 이제 심심하지 않아요.',['robot','star','*']]]},
 {id:'carrot',title:'커다란 당근',stage:'stage-num',pick:['pig','cow'],at:2,pages:[['토끼가 커다란 당근을 봤어요.',['rabbit','carrot']],['영차, 당근이 안 뽑혀요.',['carrot','rabbit']],['누구를 부를까요?',['rabbit']],['둘이 같이 당겨요. 영차!',['rabbit','carrot','*']],['그래도 안 뽑혀요.',['carrot']],['작은 개미도 도와줘요.',['ant','carrot','*']],['쑥! 당근이 뽑혔어요.',['carrot','star']],['모두 둘러앉아 나눠 먹어요.',['rabbit','*','ant']]]},
 {id:'moon',title:'달님, 안녕',stage:'world/stage-moon',pick:['balloon','kite'],at:4,pages:[['밤하늘에 달이 떴어요.',['moon','star'],'night'],['고양이가 달에게 인사해요.',['cat','moon'],'night'],['그런데 달이 안 보여요!',['cat','cloud'],'night'],['구름이 달을 가렸어요.',['cloud'],'night'],['하늘로 무엇을 날릴까요?',['cat'],'night'],['구름아, 조금만 비켜 줘.',['cat','*','cloud'],'night'],['구름이 살살 지나가요.',['cloud','moon'],'night'],['달님, 다시 만나서 반가워요!',['cat','moon','star'],'night']]},
 {id:'market',title:'돼지의 장바구니',stage:'stage-num',pick:['apple','grape'],at:3,pages:[['돼지가 가방을 메고 가요.',['pig','bag']],['먼저 빵을 하나 담아요.',['bag','bread']],['우유도 하나 담아요.',['bag','milk']],['과일은 무엇을 살까요?',['pig','bag']],['맛있는 과일도 담아요.',['bag','*']],['가방이 너무 무거워요.',['pig','bag']],['거북이가 같이 들어 줘요.',['turtle','bag','pig']],['집에 와서 같이 먹어요.',['house','*','bread']]]},
 {id:'frog',title:'비를 기다린 개구리',stage:'stage-ko',pick:['book','ball'],at:4,pages:[['해가 쨍쨍, 너무 더워요.',['sun','frog']],['개구리는 비를 기다려요.',['frog']],['구름이 하나 지나가요.',['cloud','frog']],['비야, 언제 올 거니?',['frog','cloud']],['기다리면서 무엇을 할까요?',['frog']],['놀다 보니 비가 톡톡 와요!',['frog','*','rain'],'rain'],['개구리가 폴짝폴짝 뛰어요.',['frog','rain'],'rain'],['하늘에 무지개도 떴어요.',['rainbow','frog']]]},
 {id:'train',title:'별을 세는 밤 기차',stage:'world/stage-moon',pick:['mouse','bear'],at:3,pages:[['칙칙폭폭, 밤 기차가 와요.',['train','moon'],'night'],['사자가 기차에 타요.',['lion','train'],'night'],['창밖에 별이 가득해요.',['star','train','star'],'night'],['옆자리에 누가 앉을까요?',['lion'],'night'],['우리 같이 별을 세자.',['lion','*','star'],'night'],['하나, 둘, 셋!',['star','star','star'],'night'],['둘이 스르르 잠들었어요.',['lion','*'],'night'],['아침이에요. 이제 다 왔어요!',['sun','train','lion']]]},
 {id:'cheese',title:'나누면 더 맛있어',stage:'stage-seq',pick:['bird','ant'],at:3,pages:[['쥐가 치즈를 찾았어요.',['mouse','cheese']],['혼자서 다 먹을까?',['mouse','cheese']],['그때 꼬르륵 소리가 나요.',['mouse']],['배가 고픈 친구는 누구일까요?',['cheese']],['이리 와, 내가 나눠 줄게.',['mouse','cheese','*']],['치즈가 조금 작아졌어요.',['cheese']],['그런데 더 맛있어요!',['mouse','*']],['내일은 내가 빵을 가져올게.',['*','bread','mouse']]]},
 {id:'dress',title:'오늘은 뭐 입지?',stage:'stage-make',pick:['hat','umbrella'],at:4,pages:[['강아지가 아침에 일어나요.',['dog','bed']],['오늘은 뭐 입지?',['dog','shirt','pants']],['양말을 머리에 썼어요!',['dog','sock']],['아니야, 양말은 발에 신어.',['cat','sock']],['그럼 머리에는 무엇을 쓸까요?',['dog']],['와, 정말 멋지다!',['cat','dog','*']],['둘이 손을 잡고 나가요.',['dog','cat']],['오늘도 신나는 하루예요.',['sun','dog','cat']]]}
];
const SHELF_LINES={open:'읽고 싶은 책을 골라 봐!',heard:'우아, 잘 들려! 참 좋다!'};
/* What puru and bandi say here; courseGuideScript() records it. */
function shelfScript(track){return [...(track==='ko'?SHELF_BOOKS.flatMap(b=>b.pages.map(p=>p[0])):[]),...(['ko','en'].includes(track)?Object.values(SHELF_LINES):[])];}
function shelfBooks(track){return [...(track==='ko'?SHELF_BOOKS.map(b=>({...b,key:'book-'+b.id})):[]),...courseUnits(track).filter(u=>u.type==='story').map(u=>({key:u.id,title:u.title,stage:u.stageArt,pages:u.pages}))];}
function shelfRead(){const r=S.courseBooks;return r&&typeof r==='object'&&!Array.isArray(r)?r:{};}
function shelfStrip(track){return ['ko','en'].includes(track.id)?'<button id="shelfOpen" class="play-strip shelf-strip"><img src="assets/story/book.webp" alt=""><b>이야기 책장</b><small>'+shelfBooks(track.id).length+'권</small></button>':'';}
function shelfStripBind(track){const b=$('#shelfOpen');if(b)b.onclick=()=>shelfOpen(track.id);}
function shelfOpen(trackId){
 ACTIVE_COURSE=null;S.courseSubject=trackId;const books=shelfBooks(trackId),read=shelfRead(),back=()=>courseHome(trackId);
 show('<main class="page shelf-page">'+focusHeader(courseTrack(trackId).name+' 이야기 책장',0,back,0)+'<div class="shelf-grid">'+books.map((b,i)=>'<button data-shelf-book="'+i+'" class="shelf-book" style="background-image:url(assets/'+b.stage+'.webp)"><span class="shelf-art">'+[...new Set([...b.pages[0][1],...b.pages.at(-1)[1]])].filter(w=>w!=='*').slice(0,2).map(w=>playPic(w)).join('')+'</span><b>'+esc(b.title)+'</b>'+(read[b.key]?'<i role="img" aria-label="읽은 책">'+COURSE_STAR+'</i>':'')+'</button>').join('')+'</div></main>');
 $('#focusBack').onclick=back;app.querySelectorAll('[data-shelf-book]').forEach(b=>b.onclick=()=>shelfBook(trackId,books[+b.dataset.shelfBook]));courseGuideSay(SHELF_LINES.open);
}
function shelfBook(trackId,book){
 if(S.strict&&overTime()){courseHome(trackId);bye();return;}
 let page=0,chosen=null;const last=book.pages.length-1,lang=trackId==='en'?E:K,back=()=>shelfOpen(trackId);
 function render(){
  const [text,pictures,mood]=book.pages[page],asking=book.pick&&page===book.at,actors=pictures.map(w=>w==='*'?chosen||book.pick[0]:w),hear=()=>say([[text,lang]],{forceRecorded:true}),turn=n=>{page=n;render();};
  show('<main class="page shelf-page shelf-reader">'+focusHeader(book.title,0,back,0)+'<div class="story-scene'+(mood?' story-'+mood:'')+'" style="background-image:url(assets/'+book.stage+'.webp)">'+storyActors(actors)+'<span class="story-page">'+(page+1)+' / '+(last+1)+'</span></div>'+courseReadText(text)
   +(asking?'<div class="shelf-pick">'+book.pick.map(w=>'<button data-shelf-pick="'+w+'" aria-label="'+esc(W(w).ko)+'"'+(chosen===w?' class="chosen"':'')+'>'+playPic(w)+'</button>').join('')+'</div>':'')
   +'<div class="course-task-actions">'+(page?'<button id="shelfBack" class="focus-small">'+ic(I.back)+' 앞 쪽</button>':'')+'<button id="shelfHear" class="focus-small">'+ic(I.spk)+' 다시 듣기</button>'+(asking&&!chosen?'':'<button id="shelfNext" class="focus-main">'+(page===last?'다 읽었어요!':'다음 쪽')+' '+ic(I.next)+'</button>')+'</div></main>');
  $('#focusBack').onclick=back;$('#shelfHear').onclick=hear;if(page)$('#shelfBack').onclick=()=>turn(page-1);
  const next=$('#shelfNext');if(next&&(!asking||chosen))next.onclick=()=>{if(page<last)return turn(page+1);const read=shelfRead();S.courseBooks={...read,[book.key]:(read[book.key]|0)+1};save();[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.05,i*.1));back();};
  app.querySelectorAll('[data-shelf-pick]').forEach(b=>b.onclick=()=>{chosen=b.dataset.shelfPick;pop();turn(page+1);});
  storyActorsBind();echoAttach($('#shelfHear'));courseReadAlong(text);hear();
 }
 render();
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
