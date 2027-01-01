'use strict';
/* Why a child does the next lesson: every lesson brings one piece for something a friend wants to do,
   and three pieces open real play. Play has no questions, no wrong answers and no record for adults.
   What the child met in the last lessons comes back inside it as pictures, words and numbers. */
const PLAY_PIECES=3,PLAY_GOAL=10;
const PLAY_KINDS={
 bubble:{name:'비눗방울 잔치',icon:'balloon',stage:'sea',goal:'비눗방울 잔치를 열고 싶어. 같이 준비하자!',how:'비눗방울을 톡톡 터뜨려 봐!'},
 rocket:{name:'로켓 여행',icon:'rocket',stage:'moon',goal:'로켓을 타고 별을 모으고 싶어. 같이 준비하자!',how:'손가락으로 로켓을 움직여서 별을 모아 봐!'},
 hide:{name:'숨바꼭질',icon:'tree',stage:'meadow',goal:'친구들과 숨바꼭질하고 싶어. 같이 준비하자!',how:'친구들이 숨었어. 살짝 보이면 톡 눌러 봐!'},
 feed:{name:'맛있는 소풍',icon:'cake',stage:'autumn',goal:'맛있는 소풍을 가고 싶어. 같이 준비하자!',how:'배가 고파. 맛있는 걸 나한테 줘!'},
 band:{name:'동물 음악대',icon:'drum',stage:'meadow',goal:'동물 음악대를 만들고 싶어. 같이 준비하자!',how:'동물을 눌러서 노래를 만들어 봐!'}
};
const PLAY_LINES={first:'하나 모았다! 두 번만 더 모으면 돼!',second:'또 모았다! 이제 한 번만 더!',ready:'다 모았다! 이제 신나게 놀자!',end:'정말 재미있었어! 또 놀자!'};
const PLAY_PRAISE=['딩동댕! 맞았어!','멋지다! 해냈어!','좋았어! 바로 그거야!','야호! 신난다!','우와, 최고야!','대단해! 점점 잘하는걸!'];
const PLAY_OLD_PRAISE='우와, 정말 잘했어!';
/* Everything here that is spoken; courseGuideScript() records it for each subject's friend. */
function playScript(){return [...Object.values(PLAY_KINDS).flatMap(k=>[k.goal,k.how]),...Object.values(PLAY_LINES),...PLAY_PRAISE];}
/* The same sentence after every answer stops meaning anything, so praise takes turns inside lessons. */
let playPraiseTurn=0;
function coursePraise(parts){
 if(!ACTIVE_COURSE||!parts.some(p=>p[0]===PLAY_OLD_PRAISE))return parts;
 const pool=[PLAY_OLD_PRAISE,...PLAY_PRAISE].filter(t=>guideAudio(t,K)||CHARACTER_AUDIO[audioKey(t)]);if(!pool.length)return parts;
 const line=pool[playPraiseTurn++%pool.length];return parts.map(p=>p[0]===PLAY_OLD_PRAISE?[line,K]:p);
}

/* ---- Pieces ---- */
function playState(){const all=S.coursePlay&&typeof S.coursePlay==='object'?S.coursePlay:{},now=all[S.age]||{};return {pieces:Math.max(0,Math.min(PLAY_PIECES,now.pieces|0)),turn:Math.max(0,now.turn|0)};}
function playSet(state){S.coursePlay={...(S.coursePlay||{}),[S.age]:state};}
function playKind(turn=playState().turn){return Object.keys(PLAY_KINDS)[turn%Object.keys(PLAY_KINDS).length];}
function playEarn(){const s=playState();if(s.pieces<PLAY_PIECES){s.pieces++;playSet(s);}return s;}
function playPiecesHTML(pieces,fresh=false){const k=PLAY_KINDS[playKind()];return '<span class="play-pieces" role="img" aria-label="세 조각 가운데 '+pieces+'조각 모음">'+Array.from({length:PLAY_PIECES},(_,i)=>'<i class="'+(i<pieces?'on':'')+(fresh&&i===pieces-1?' fresh':'')+'">'+COURSE_STAR+'</i>').join('')+'<img src="assets/story/'+k.icon+'.webp" alt="" class="'+(pieces>=PLAY_PIECES?'ready':'')+'"></span>';}
function playStrip(){const s=playState(),k=PLAY_KINDS[playKind()],ready=s.pieces>=PLAY_PIECES;return '<button id="playStrip" class="play-strip'+(ready?' ready':'')+'">'+playPiecesHTML(s.pieces)+'<b>'+(ready?k.name+' 하러 가기':'다음 놀이 · '+k.name)+'</b></button>';}
function playStripBind(track){const b=$('#playStrip');if(b)b.onclick=()=>playState().pieces>=PLAY_PIECES?playOpen(track.id):courseGuideSay(PLAY_KINDS[playKind()].goal);}
function playResultHTML(){const s=playState(),ready=s.pieces>=PLAY_PIECES;return '<div class="play-earned">'+playPiecesHTML(s.pieces,true)+(ready?'<button id="playGo" class="play-go">'+PLAY_KINDS[playKind()].name+' 하러 가자! '+ic(I.play)+'</button>':'')+'</div>';}
function playResultLine(){const n=playState().pieces;return n>=PLAY_PIECES?PLAY_LINES.ready:n===2?PLAY_LINES.second:PLAY_LINES.first;}

/* ---- What was just learned comes back in play ---- */
function playArt(id){return PREMIUM_WORDS.includes(id)&&!['wheel'].includes(id);}
function playUnitWords(u){return [u.word,...(u.words||[]),...(u.pair||[]),...(u.pairs||[]).flat(),...(u.chapter!=null?[LEARNING_CHAPTERS[u.chapter]?.word,LEARNING_CHAPTERS[u.chapter]?.object]:[])].filter(w=>typeof w==='string'&&playArt(w));}
function playWords(track,n){
 const met=courseRecords(track).slice(0,6).flatMap(r=>{const u=courseById(r.unit);return u?playUnitWords(u):[];}),seed=courseSeed(track)+playState().turn*7,rest=courseTurn(PREMIUM_WORDS.filter(playArt),seed%40);
 return [...new Set([...met,...rest])].slice(0,n);
}
const playPic=(id,cls='')=>'<img class="'+cls+'" src="assets/story/'+id+'.webp" alt="" draggable="false">';
/* Numbers are counted in maths; words are named in the language of the subject. */
function playSpeak(track,id,count){
 if(track==='num'&&count<=10)return say([[DISCOVERY_COUNTS[count],K]],{forceRecorded:true});
 if(track==='en'&&audioFile(id,E))return say([[id,E]],{forceRecorded:true});
 say([[W(id).ko,K]],{forceRecorded:true});
}
const PLAY_NOTES=[523,587,659,784,880,1047];
const playNote=(i,when=0)=>tone(PLAY_NOTES[i%6]*(i>5?2:1),.28,'triangle',.09,when);

/* ---- The page around every toy ---- */
function playOpen(trackId,kind=playKind()){
 if(S.strict&&overTime()){courseHome(trackId);bye();return;}
 const track=courseTrack(trackId),k=PLAY_KINDS[kind],leave=()=>courseHome(track.id);ACTIVE_COURSE=null;S.courseSubject=track.id;
 libraryRemember('toy:'+track.id+':'+kind,{kind:'toy',track:track.id,toy:kind});
 const start=()=>{
  show('<main class="page play-page toy-'+kind+'">'+focusHeader(k.name,0,leave,0)+'<div class="play-count" id="playCount" role="status"></div><div class="play-scene" id="playScene" style="background-image:url(assets/world/stage-'+k.stage+'.webp)"></div></main>');
  $('#focusBack').onclick=leave;
  const scene=$('#playScene'),toy={track:track.id,host:track.host,scene,count:0,over:false,
   later(f,ms){const t=setTimeout(()=>{if(scene.isConnected)f();},ms);cleanup.push(()=>clearTimeout(t));},
   frame(f){let id=0,last=0;const go=t=>{if(!scene.isConnected)return;const dt=Math.min(.05,last?(t-last)/1000:0);last=t;f(dt);id=requestAnimationFrame(go);};id=requestAnimationFrame(go);cleanup.push(()=>cancelAnimationFrame(id));},
   score(){this.count++;this.stars();if(this.count>=PLAY_GOAL&&!this.over){this.over=true;this.later(()=>this.finish(),1100);}return this.count;},
   stars(){const el=$('#playCount');if(el)el.innerHTML=Array.from({length:PLAY_GOAL},(_,i)=>'<i class="'+(i<this.count?'on':'')+'">'+COURSE_STAR+'</i>').join('');},
   burst(x,y){scene.insertAdjacentHTML('beforeend','<span class="play-burst" style="left:'+x+'%;top:'+y+'%" aria-hidden="true">'+'<i></i>'.repeat(8)+'</span>');const el=scene.lastElementChild;this.later(()=>el?.remove?.(),700);},
   finish(){
    /* The pieces are spent only when the play was really finished. Leaving early keeps it open. */
    const s=playState();if(s.pieces>=PLAY_PIECES&&playKind(s.turn)===kind)playSet({pieces:0,turn:s.turn+1});save();
    [523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.06,i*.12));
    scene.insertAdjacentHTML('beforeend',courseConfetti()+'<div class="play-end">'+worldSprite(track.host)+'<h1>정말 재미있었어!</h1><div><button id="playAgain" class="focus-small">한 번 더</button><button id="playDone" class="focus-main">다음 모험으로 '+ic(I.next)+'</button></div></div>');
    $('#playAgain').onclick=start;$('#playDone').onclick=leave;courseGuideSay(PLAY_LINES.end);
   }};
  toy.stars();PLAY_TOYS[kind](toy);courseGuideSay(k.how);
 };
 start();
}
const playSpot=(scene,e)=>{const r=scene.getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];};

const PLAY_TOYS={
 /* Bubbles carry pictures upward. A missed bubble simply comes round again. */
 bubble(toy){
  const words=playWords(toy.track,7),bubbles=words.map((w,i)=>({w,x:8+i*13,y:38+i*29%75,v:9+i*5%8,p:i}));
  toy.scene.innerHTML=bubbles.map((b,i)=>'<button class="play-bubble" data-play-bubble="'+i+'" aria-label="'+esc(W(b.w).ko)+' 비눗방울">'+playPic(b.w)+'</button>').join('');
  const els=[...toy.scene.querySelectorAll('[data-play-bubble]')];
  const put=(b,el)=>{el.style.left=(b.x+Math.sin(b.p)*3)+'%';el.style.top=b.y+'%';};
  els.forEach((el,i)=>{put(bubbles[i],el);const hit=()=>{const b=bubbles[i];if(toy.over||b.gone)return;b.gone=true;toy.burst(b.x+6,b.y+8);playNote(toy.count);el.classList.add('pw-gone');playSpeak(toy.track,b.w,toy.score());toy.later(()=>{b.y=108;b.gone=false;el.classList.remove('pw-gone');},900);};
   el.onpointerdown=e=>{e.preventDefault();hit();};el.onclick=hit;});
  toy.frame(dt=>bubbles.forEach((b,i)=>{if(b.gone)return;b.y-=b.v*dt;b.p+=dt;if(b.y<-24)b.y=106;put(b,els[i]);}));
 },
 /* The rocket follows the finger; falling stars and pictures are caught by touching them. */
 rocket(toy){
  const things=[0,1,2,3].map(i=>({x:14+i*23,y:-20-i*28,v:22+i*4,star:i%2===0,w:null})),words=playWords(toy.track,8);let x=50,goal=50,used=0;
  const face=t=>t.star?playPic('star'):playPic(t.w=words[used++%words.length]);
  toy.scene.innerHTML='<div class="play-sky" aria-hidden="true"></div>'+things.map(t=>'<span class="play-falling" aria-hidden="true">'+face(t)+'</span>').join('')+'<button class="play-rocket" id="playRocket" aria-label="로켓. 왼쪽 오른쪽 화살표로 움직여요">'+playPic('rocket')+'</button>';
  const els=[...toy.scene.querySelectorAll('.play-falling')],rocket=$('#playRocket'),steer=e=>{goal=Math.max(8,Math.min(92,playSpot(toy.scene,e)[0]));};
  toy.scene.onpointerdown=e=>{e.preventDefault();steer(e);try{toy.scene.setPointerCapture(e.pointerId);}catch(x){}};toy.scene.onpointermove=e=>{if(e.pointerType!=='mouse'||e.buttons)steer(e);};
  rocket.onkeydown=e=>{const d={ArrowLeft:-14,ArrowRight:14}[e.key];if(d){e.preventDefault();goal=Math.max(8,Math.min(92,goal+d));}};
  toy.frame(dt=>{x+=(goal-x)*Math.min(1,dt*9);rocket.style.left=x+'%';rocket.style.setProperty('--tilt',((goal-x)*.7).toFixed(1)+'deg');
   if(toy.over){rocket.classList.add('pw-away');return;}
   things.forEach((t,i)=>{t.y+=t.v*dt;const near=Math.abs(t.x-x)<12&&t.y>60&&t.y<92;if(near){toy.burst(t.x,t.y);playNote(toy.count);const n=toy.score();if(t.star&&toy.track!=='num')tone(1319,.2,'sine',.05,.08);else playSpeak(toy.track,t.w||'star',n);}
    if(near||t.y>112){t.y=-22;t.x=10+(t.x*3+37)%80;if(!t.star)els[i].innerHTML=face(t);}
    els[i].style.left=t.x+'%';els[i].style.top=t.y+'%';});});
 },
 /* Friends peek out and wait until they are found. */
 hide(toy){
  const covers=['tree','house','umbrella','flower','cloud'],friends=['puru','bandi','pogae','iti','dungi','moroo'],spots=[[14,58],[33,34],[50,64],[68,36],[86,58]];let turn=0,last=-1;
  toy.scene.innerHTML=spots.map(([x,y],i)=>'<button class="play-hide" data-play-hide="'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+esc(W(covers[i]).ko)+' 뒤 살펴보기"><span class="play-friend"></span>'+playPic(covers[i],'play-cover')+'</button>').join('');
  const els=[...toy.scene.querySelectorAll('[data-play-hide]')];let here=-1;
  const peek=()=>{if(toy.over)return;here=(last+1+turn*2%4)%5;if(here===last)here=(here+1)%5;last=here;els[here].querySelector('.play-friend').innerHTML=worldSprite(friends[turn++%6]);els[here].classList.remove('pw-found');els[here].classList.add('pw-peek');tone(392,.09,'sine',.06);tone(494,.09,'sine',.06,.1);};
  els.forEach((el,i)=>el.onclick=()=>{if(toy.over)return;
   if(i!==here){el.classList.remove('pw-rustle');void el.offsetWidth;el.classList.add('pw-rustle');tone(240,.08,'triangle',.05);return;}
   here=-1;el.classList.remove('pw-peek');el.classList.add('pw-found');toy.burst(spots[i][0],spots[i][1]-12);const n=toy.score();[0,2,4].forEach((k,j)=>playNote(k,j*.08));if(toy.track==='num')playSpeak('num','',n);toy.later(()=>{el.classList.remove('pw-found');peek();},950);});
  toy.later(peek,700);
 },
 /* The friend eats what it is given: drag it over or just tap it. */
 feed(toy){
  const menu=['apple','banana','bread','cheese','carrot','grape','corn','cake','milk','egg'];let next=6;
  toy.scene.innerHTML='<div class="play-eater" id="playEater">'+worldSprite(toy.host)+'</div><div class="play-table">'+menu.slice(0,6).map((w,i)=>'<button class="play-food" data-play-food="'+i+'" data-word="'+w+'" aria-label="'+esc(W(w).ko)+' 주기">'+playPic(w)+'</button>').join('')+'</div>';
  const eater=$('#playEater');
  toy.scene.querySelectorAll('[data-play-food]').forEach(b=>{let from=null,moved=false,eaten=false;
   const eat=()=>{if(toy.over||eaten)return;eaten=true;const w=b.dataset.word,a=b.getBoundingClientRect(),m=eater.getBoundingClientRect();b.style.transition='transform .28s ease-in,opacity .28s';b.style.transform='translate('+(m.left+m.width/2-a.left-a.width/2)+'px,'+(m.top+m.height*.5-a.top-a.height/2)+'px) scale(.35)';b.style.opacity='0';
    toy.later(()=>{[330,294,330].forEach((f,i)=>tone(f,.07,'square',.025,i*.11));eater.style.setProperty('--full',(1+(toy.count+1)*.022).toFixed(3));eater.classList.remove('pw-munch');void eater.offsetWidth;eater.classList.add('pw-munch');playSpeak(toy.track,w,toy.score());},280);
    toy.later(()=>{const n=menu[next++%menu.length];b.style.transition='none';b.style.transform='';b.style.opacity='';b.dataset.word=n;b.setAttribute('aria-label',W(n).ko+' 주기');b.innerHTML=playPic(n);b.classList.remove('pw-arrive');void b.offsetWidth;b.classList.add('pw-arrive');eaten=false;},760);};
   b.onpointerdown=e=>{if(eaten||toy.over)return;from=[e.clientX,e.clientY];moved=false;try{b.setPointerCapture(e.pointerId);}catch(x){}};
   b.onpointermove=e=>{if(!from||eaten)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;b.style.transition='none';b.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12)';};
   /* Let go anywhere above the table and it counts as given. */
   b.onpointerup=e=>{if(!from)return;from=null;if(!moved||eaten)return;const m=eater.getBoundingClientRect();if(e.clientY<m.bottom)eat();else{b.style.transition='transform .2s';b.style.transform='';}};
   b.onpointercancel=()=>{from=null;if(!eaten)b.style.transform='';};
   b.onclick=()=>{if(moved){moved=false;return;}eat();};});
 },
 /* Six animals, six notes. Ten notes make a song that the band then plays back in the child's own rhythm. */
 band(toy){
  const animals=['cat','dog','duck','frog','cow','pig'],song=[];let playing=false;
  toy.scene.innerHTML='<div class="play-stage">'+animals.map((w,i)=>'<button class="play-animal" data-play-animal="'+i+'" aria-label="'+esc(W(w).ko)+' 소리">'+playPic(w)+'</button>').join('')+'</div>';
  const els=[...toy.scene.querySelectorAll('[data-play-animal]')],hop=i=>{els[i].classList.remove('pw-hop');void els[i].offsetWidth;els[i].classList.add('pw-hop');playNote(i);};
  els.forEach((el,i)=>{const hit=()=>{if(playing)return;hop(i);song.push([i,Date.now()]);if(song.length<PLAY_GOAL){toy.count++;toy.stars();return;}
   toy.count=PLAY_GOAL;toy.stars();playing=true;let at=700;song.forEach(([k,t],j)=>{if(j)at+=Math.max(160,Math.min(700,t-song[j-1][1]));toy.later(()=>hop(k),at);});
   toy.later(()=>{els.forEach((e,j)=>{e.classList.remove('pw-hop');void e.offsetWidth;e.classList.add('pw-hop');if(j%2===0)playNote(j);});},at+500);toy.later(()=>toy.finish(),at+1300);};
   el.onclick=hit;});
 }
};

/* ---- Lessons react too: the picture that was learned moves the way the real thing does, and friends like being touched. ---- */
const PLAY_MOVES={fly:['plane','rocket','bird','balloon','kite','butterfly','bee','cloud'],drive:['car','bus','bike','train','boat','turtle','snail'],swim:['fish','duck']};
function playMoving(unit){const w=unit&&playUnitWords(unit)[0];if(!w)return '';const move=Object.keys(PLAY_MOVES).find(k=>PLAY_MOVES[k].includes(w))||'hop';return '<span class="cheer-prize pw-'+move+'">'+playPic(w)+'</span>';}
document.addEventListener('pointerdown',e=>{
 const el=e.target?.closest?.('#courseBuddy,.course-cheer>img,.course-done>img,.course-hero-friend,.play-eater');if(!el)return;
 el.classList.remove('pw-tickle');void el.offsetWidth;el.classList.add('pw-tickle');[659,784,740,880].forEach((f,i)=>tone(f,.09,'triangle',.05,i*.07));
});
