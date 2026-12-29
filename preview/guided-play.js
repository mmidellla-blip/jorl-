'use strict';
/* Short, intentionally low-distraction lessons. Completion records are observations,
   not a developmental score. All five subjects remain in the full library. */
const FOCUS_TOPICS=[
 {id:'seq',name:'잇이의 한 칸 배달',domain:'코딩',host:'iti',stage:'meadow',goal:'화살표와 움직이는 방향 연결',cue:'화살표 하나면 한 칸!',transfer:'장난감을 놓고 손가락으로 가는 방향을 알려 주세요.'},
 {id:'num',name:'포개의 사과 바구니',domain:'수학',host:'pogae',stage:'autumn',goal:'하나씩 대응해서 수만큼 담기',cue:'사과를 하나씩 세어 봐요.',transfer:'실제 간식이나 큰 블록을 같은 개수로 나눠 보세요.'},
 {id:'ko',name:'푸루의 그림 편지',domain:'한글',host:'puru',stage:'moon',goal:'말과 그림, 글자의 모양 연결',cue:'그림을 보고 이름을 찾아요.',transfer:'그림책에서 같은 글자가 있는 말을 찾아 보세요.'},
 {id:'en',name:'반디의 색깔 가게',domain:'영어',host:'bandi',stage:'sea',goal:'색깔 영어 낱말과 실제 물건 연결',cue:'색깔을 듣고 찾아요.',transfer:'집에서도 같은 색깔의 물건을 찾아 영어로 말해 보세요.'},
 {id:'make',name:'모루의 상상 선물',domain:'창의력',host:'moroo',stage:'meadow',goal:'같은 물건을 새로운 상황에 활용',cue:'어떤 방법으로 도와줄까요?',transfer:'선택한 물건을 어떻게 쓸지 아이의 말이나 행동으로 표현해 보세요.'}
];
function focusById(id){return FOCUS_TOPICS.find(x=>x.id===id)||FOCUS_TOPICS[0];}
function focusRecords(){return Array.isArray(S.focusRecords)?S.focusRecords:[];}
function focusToday(age=S.age,day=today(),records=focusRecords()){
 const rs=records.filter(r=>r.age===age&&r.complete),latest=rs.find(r=>r.day===day);
 if(latest)return FOCUS_TOPICS[(FOCUS_TOPICS.findIndex(t=>t.id===latest.id)+1)%FOCUS_TOPICS.length];
 const used=new Set(rs.map(r=>r.day)),index=used.size%FOCUS_TOPICS.length;return FOCUS_TOPICS[index];
}
function focusBoard(age,round){
 const n=3+(age>=5&&round===1?1:0),start=n*(n-1),goal=round===0?start+1:age===3?start+2:n-1;
 return {n,board:{start,goal,blocks:[],packages:[]}};
}
function focusGlyph(d){const m={up:['위',0],right:['오른쪽',90],down:['아래',180],left:['왼쪽',270]};const [name,angle]=m[d]||m.right;return '<svg class="clear-arrow" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 9 L54 31 H41 V55 H23 V31 H10 Z" fill="currentColor" transform="rotate('+angle+' 32 32)"/></svg><span>'+name+'</span>';}
/* Preview = same simulator as execution; every cell label is the step number. */
function markDirectionPreview(board,route,failure=-1,selector='[data-robot-cell]'){
 if(!board||!board.querySelectorAll)return;
 board.querySelectorAll(selector).forEach((el,i)=>{
   const step=route.slice(1).lastIndexOf(i)+1;el.classList.toggle('route-preview',step>0);el.classList.toggle('route-end',step>0&&i===route[route.length-1]);el.classList.toggle('route-invalid',failure>=0&&i===route[route.length-1]);
   if(step>0)el.setAttribute('data-preview-step',String(step));else if(el.removeAttribute)el.removeAttribute('data-preview-step');
 });
}
function focusHeader(text,progress,back,total=3){
 return '<header class="focus-top"><button id="focusBack" class="focus-back" aria-label="뒤로 가기">'+ic(I.back)+'</button><div><small>친구와 함께 발견해요</small><strong>'+esc(text)+'</strong></div><div class="focus-progress" aria-label="'+progress+' / '+total+'">'+Array.from({length:total},(_,i)=>'<i class="'+(i<progress?'on':'')+'"></i>').join('')+'</div></header>';
}
function focusShell(topic,progress,content,back,cls=''){
 const course=typeof courseFrame==='function'?courseFrame():null;
 if(course){topic={...topic,host:course.host};content=course.ribbon+content;cls+=' course-lesson stage-'+course.track;}else if(typeof learningRibbon==='function')content=learningRibbon()+content;
 const header=course?.header||(typeof learningActivityHeader==='function'?learningActivityHeader(topic):null);
 show('<main class="focus-page '+cls+'" style="--focus-color:'+FRIEND_CAST[topic.host].color+'">'+(header||focusHeader(topic.name,progress,back))+content+'</main>',true);
 $('#focusBack').onclick=back;
 if(typeof learningBindCue==='function')learningBindCue();
 if(typeof courseBindControls==='function')courseBindControls();
}
function focusHome(){
 if(typeof learningHome==='function')return learningHome();
 const t=focusToday(),done=focusRecords().some(r=>r.age===S.age&&r.day===today()&&r.complete&&r.id===t.id);
 show('<main class="focus-home"><header class="focus-home-top"><div><small>우리 집 놀이터</small><h1>'+esc(S.name?N()+'네 놀이터':'틈이와 함께 놀아요')+'</h1></div><button id="lock" class="parent-pill" aria-label="어른 코너, 길게 누르기">'+ic(I.lock)+'<span>어른 코너<small>꾹 눌러요</small></span></button></header><section class="focus-home-card" style="--focus-bg:url(assets/world/stage-'+t.stage+'.webp)"><div class="focus-home-copy"><small>오늘의 한 가지 · '+t.domain+'</small><h2>'+esc(t.name)+'</h2><p>'+esc(t.cue)+'</p><button id="focusStart" class="focus-main">'+(done?'한 번 더 놀기':'오늘의 놀이 시작')+' '+ic(I.play)+'</button></div><div class="focus-home-friend">'+worldSprite(t.host)+'</div></section>'+(typeof discoveryDock==='function'?discoveryDock(t.id):'')+'<footer class="focus-home-footer"><button id="focusChoose" class="focus-secondary">다른 집중 놀이</button><button id="freeExplore" class="focus-secondary">자유롭게 놀기</button></footer></main>');
 if(typeof writingHome==='function'){
  const completed=new Set(focusRecords().filter(r=>r.age===S.age&&r.day===today()&&r.complete).map(r=>r.id));
  const footer=$('.focus-home-footer');
  footer.insertAdjacentHTML('beforebegin','<div class="focus-route" aria-label="오늘 이어지는 놀이">'+FOCUS_TOPICS.map(topic=>'<span class="'+(completed.has(topic.id)?'done ':'')+(topic.id===t.id?'current':'')+'">'+(completed.has(topic.id)?'✓ ':'')+esc(topic.domain)+'</span>').join('')+'</div><button id="openWriting" class="writing-entry">'+ic(I.next)+' 한글 · ABC 직접 써보기</button>');
  $('#openWriting').onclick=()=>writingHome(focusHome);
  if(completed.size)$('#focusStart').textContent='다음 친구와 모험 이어가기';
 }
 hold($('#lock'),1500,adult);$('#focusStart').onclick=()=>startFocus(t.id,focusHome);$('#focusChoose').onclick=()=>focusIndex(focusHome);$('#freeExplore').onclick=exploreHome;
 app.querySelectorAll('[data-discovery-topic]').forEach(b=>b.onclick=()=>startFocus(b.dataset.discoveryTopic,focusHome));
}
function focusIndex(back=focusHome){
 show('<main class="page focus-index">'+focusHeader('어떤 놀이를 할까요?',0,back)+'<div class="focus-topic-grid">'+FOCUS_TOPICS.map(t=>'<button data-focus-topic="'+t.id+'">'+worldSprite(t.host)+'<span><small>'+t.domain+'</small><b>'+t.name+'</b><span>'+t.cue+'</span></span></button>').join('')+'</div></main>');
 $('#focusBack').onclick=back;app.querySelectorAll('[data-focus-topic]').forEach(b=>b.onclick=()=>startFocus(b.dataset.focusTopic,()=>focusIndex(back)));
}
function focusDemoArt(t){
 if(t.id==='seq')return '<div class="demo-grid"><i></i><i></i><i class="demo-home">'+worldProp('star')+'</i><div class="demo-traveler">'+worldSprite(t.host)+'</div><div class="demo-arrow">'+focusGlyph('right')+'</div></div>';
 if(t.id==='num')return '<div class="demo-basket"><div class="demo-number">2</div><span class="demo-fruit one">'+worldProp('apple')+'</span><span class="demo-fruit two">'+worldProp('apple')+'</span></div>';
 if(t.id==='ko')return '<div class="demo-match"><div>'+pic('apple')+'</div><div class="demo-letter">사과</div></div>';
 if(t.id==='en')return '<div class="demo-match"><div><img src="assets/world/toys/red-car.webp" alt="빨간 자동차"></div><div class="demo-letter">Red</div></div>';
 return '<div class="demo-make"><div class="demo-use">'+worldProp('umbrella')+'</div><div class="demo-use second">'+worldProp('umbrella')+'</div>'+worldSprite('dungi')+'</div>';
}
const DEMO_CAPTIONS={
 seq:['잇이가 별을 만나고 싶어요.','오른쪽 화살표를 누르면 한 칸씩 움직여요.','두 번 누르면 두 칸!'],
 num:['포개가 사과를 담아요.','하나, 둘. 사과 두 개가 담겼어요.','이번에는 내가 담아 볼래요!'],
 ko:['푸루가 그림 편지를 받았어요.','사과 그림에는 ‘사과’라는 이름이 있어요.','그림과 글자를 연결해 봐요.'],
 en:['반디가 색깔 가게를 열었어요.','Red, 빨간색 자동차예요.','다른 물건의 색깔도 찾아요.'],
 make:['모루와 둥이가 우산을 발견했어요.','비를 막을 수도 있고 햇빛을 가릴 수도 있어요.','같은 물건으로 새 방법을 생각해요.']
};
/* Original silent teaching films, 720p, with the exact action/caption timestamps.
   The prior interactive explanation remains as a no-network fallback. */
const FOCUS_FILMS={
 seq:{duration:12.5,cues:[[0,'잇이가 별을 만나고 싶어요.'],[1.7,'오른쪽 화살표 하나!'],[3.15,'한 칸 앞으로 움직여요.'],[6.3,'화살표를 하나 더 놓아요.'],[7.1,'두 번째 칸으로!'],[9.0,'별에 도착했어요. 두 번이면 두 칸!']]},
 num:{duration:12.5,cues:[[0,'포개가 사과 두 개를 담으려고 해요.'],[2.25,'하나!'],[5.3,'둘!'],[8.85,'사과 두 개를 담았어요.']]},
 ko:{duration:12,cues:[[0,'푸루가 사과 그림을 발견했어요.'],[3.1,'사과 그림의 이름은 ‘사과’예요.'],[6.6,'그림과 글자를 연결해요.'],[8.8,'이번에는 내가 찾아 볼래요.']]},
 en:{duration:12.5,cues:[[0,'반디의 색깔 가게에 왔어요.'],[2.2,'Red, 빨간색!'],[3.8,'어느 자동차가 Red일까요?'],[6.5,'빨간 자동차가 움직여요.'],[8.2,'Red! 같은 색을 찾아요.']]},
 make:{duration:14,cues:[[0,'비가 와서 둥이가 걱정해요.'],[2.4,'모루가 우산을 가져왔어요.'],[4.8,'우산으로 비를 피할 수 있어요.'],[9,'해가 나면 우산은 무엇이 될까요?'],[11.2,'햇빛도 가릴 수 있어요!']]}
};
function voicedFilm(id){return typeof window!=='undefined'&&window.__FOCUS_VOICED?.films?.[id]||null;}
function focusFilmPaths(id,classic=false){
 const base=['assets/films-motion/'+id,'assets/films/'+id];
 return Object.prototype.hasOwnProperty.call(FOCUS_FILMS,id)&&!classic?[...(voicedFilm(id)?['assets/films-voiced/'+id]:[]),'assets/films-3d/'+id,...base]:base;
}
function focusDemo(t,next,back){
 const classic=!!arguments[3]?.classic,paths=focusFilmPaths(t.id,classic);
 const captions=DEMO_CAPTIONS[t.id],original=FOCUS_FILMS[t.id],voiced=voicedFilm(t.id),url=paths[0];
 const hasVoice=()=>!!voiced&&paths[pathIndex]?.startsWith('assets/films-voiced/');
 const version=typeof window!=='undefined'&&window.__FOCUS_VOICED?.release||'20261226-felt3d';
 const asset=(p,ext)=>p+ext+'?v='+encodeURIComponent(version);
 const first=voiced&&!classic?voiced.cues[0].text:original.cues[0][1];
 focusShell(t,1,'<div class="focus-movie cinematic-movie" style="--focus-bg:url(assets/world/stage-'+t.stage+'.webp)"><div class="movie-scene film-scene"><video id="focusFilm" class="focus-film" src="'+asset(url,'.mp4')+'" poster="'+asset(url,'.webp')+'" '+(voiced&&!classic?'':'muted ')+'controls playsinline webkit-playsinline preload="metadata" disablepictureinpicture aria-label="'+esc(t.name)+' 학습 애니메이션"></video><div class="film-progress" aria-hidden="true"><i id="filmProgress"></i></div></div><div class="movie-caption" aria-live="off">'+esc(first)+'</div></div><div class="focus-bottom"><button class="focus-small" id="demoReplay">다시 보기</button><button class="focus-main" id="demoNext">내가 해 볼래 '+ic(I.next)+'</button></div>',back,'focus-demo');
 const video=$('#focusFilm'),scene=$('.movie-scene'),replay=$('#demoReplay');
 let timers=[],fallback=false,closed=false,pathIndex=0;
 const clear=()=>{timers.forEach(clearTimeout);timers=[];};
 function cap(text){const c=$('.movie-caption');if(!closed&&c&&c.textContent!==text)c.textContent=text;}
 function fallbackPlay(){clear();stopSpeech();scene.classList.remove('film-scene');scene.innerHTML=worldSprite('tteum')+focusDemoArt(t);scene.classList.remove('animate');void scene.offsetWidth;scene.classList.add('animate');cap(captions[0]);[1,2].forEach(i=>timers.push(setTimeout(()=>cap(captions[i]),i*2000)));}
 function switchFallback(){if(closed||fallback)return;
  if(pathIndex+1<paths.length&&video&&typeof video.play==='function'){const replacement=paths[++pathIndex];try{video.pause();video.muted=!hasVoice();video.src=asset(replacement,'.mp4');video.poster=asset(replacement,'.webp');video.load?.();const p=video.play();p?.catch?.(()=>{replay.textContent='영상 보기';});return;}catch(e){}}
  fallback=true;try{video.pause?.()}catch(e){}fallbackPlay();
 }
 function update(){if(closed||fallback||!video)return;const time=Number(video.currentTime)||0,film=hasVoice()?voiced:null,last=film?film.cues.filter(c=>c.start<=time).at(-1):original.cues.filter(c=>c[0]<=time).at(-1);if(last)cap(film?last.text:last[1]);const bar=$('#filmProgress');if(bar&&bar.style)bar.style.width=Math.min(100,time/(film?.duration||original.duration)*100)+'%';}
 function play(){
  if(closed)return;clear();stopSpeech();if(fallback||!video||typeof video.play!=='function'){if(!fallback)fallback=true;fallbackPlay();return;}
  cap(hasVoice()?voiced.cues[0].text:original.cues[0][1]);replay.textContent='다시 보기';try{video.currentTime=0;video.muted=!hasVoice();video.volume=1;video.playbackRate=1;const p=video.play();if(p?.catch)p.catch(()=>{if(!closed&&!fallback)replay.textContent=hasVoice()?'소리와 함께 보기':'영상 보기';});}catch(e){replay.textContent='영상 보기';}
 }
 if(video&&typeof video.play==='function'){video.ontimeupdate=video.onseeked=update;video.onended=()=>{update();replay.textContent='다시 보기';};video.onerror=switchFallback;video.onplaying=()=>{clear();update();replay.textContent='다시 보기';};}
 replay.onclick=play;$('#demoNext').onclick=next;cleanup.push(()=>{closed=true;clear();stopSpeech();if(video){video.ontimeupdate=video.onseeked=video.onended=video.onerror=video.onplaying=null;try{video.pause?.();}catch(e){}}});play();
}
function focusCelebrate(t,message,spoken=[]){
 const panel=$('.focus-task-prompt');
 if(panel)panel.innerHTML='<span class="focus-cheer" role="status"><span aria-hidden="true">★</span> '+esc(message)+'</span>';
 const stage=$('.focus-task-stage');if(stage)stage.classList.add('focus-celebrating');
 say([['우와, 정말 잘했어!',K],...spoken],{forceRecorded:true});
}
function startFocus(id,back=focusHome,options={}){
 if(typeof COURSE_TRACKS!=="undefined"&&COURSE_TRACKS[id])S.courseSubject=id;
 if(S.strict&&overTime()){bye();return;}
 const t=focusById(id),attempts=[0,0],answers=[];let round=0,viewStart=Date.now();
 function complete(answer,tries=0){answers.push(answer);attempts[round]=tries;if(round===0){round=1;task();}else finish();}
 function finish(){
  const record={id:t.id,age:S.age,day:today(),time:Date.now(),complete:true,answers,attempts,elapsed:Math.round((Date.now()-viewStart)/1000)};
  S.focusRecords=[record,...focusRecords()].slice(0,180);save();log(t.id,t.name+' 집중 놀이 2단계 완료 · 시도 '+attempts.reduce((a,b)=>a+b,0)+'회');
  focusShell(t,3,'<div class="focus-result"><div class="focus-result-art">'+worldSprite(t.host)+worldProp('star')+'</div><h2>오늘의 발견!</h2><p>'+esc(t.goal)+'</p><p class="focus-parent-tip">'+esc(t.transfer)+'</p></div><div class="focus-bottom"><button id="focusAgain" class="focus-small">다시 놀기</button><button id="focusFinish" class="focus-main">오늘은 여기까지 '+ic(I.check)+'</button></div>',back);
  const next=options.subjectOnly||typeof courseHome==='function'?t:FOCUS_TOPICS[(FOCUS_TOPICS.findIndex(x=>x.id===t.id)+1)%FOCUS_TOPICS.length];
  $('.focus-result h2').textContent=options.subjectOnly||typeof courseHome==='function'?t.domain+'에서 한 번 더 만나볼까요?':'멋져요! 다음 친구에게 가 볼까요?';
  $('.focus-bottom').innerHTML='<button id="focusFinish" class="focus-small">오늘은 여기까지</button><button id="focusAgain" class="focus-small">다시 놀기</button><button id="focusContinue" class="focus-main">'+esc(next.name)+' 이어서 '+ic(I.next)+'</button>';
  $('#focusFinish').onclick=back;$('#focusAgain').onclick=()=>startFocus(id,back,{...options,skipDemo:true});
  $('#focusContinue').onclick=()=>startFocus(next.id,back,{...options,skipDemo:true});
  if((t.id==='ko'||t.id==='en')&&typeof writingHome==='function'){
   const target=answers[answers.length-1]?.target||'',word=t.id==='en'?FOCUS_COLORS.find(c=>c[0]===target)?.[1]:FOCUS_KO.find(c=>c[0]===target)?.[1];
   const initial=t.id==='en'?word?.[0]:({apple:'ㅅ',boat:'ㅂ',flower:'ㅗ',bus:'ㅂ',ball:'ㄱ',book:'ㅊ'})[target];
   const group=t.id==='en'?'en-upper':'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.includes(initial)?'ko-vowel':'ko-consonant',letter=initial||writingRecommended(group);
   $('.focus-result').insertAdjacentHTML('beforeend','<div class="writing-result-entry"><p>'+esc(t.id==='en'?word+'의 첫 글자 '+letter+'도 써볼까요?':word+'에서 만난 '+letter+' 모양을 써볼까요?')+'</p><button id="focusWrite" class="focus-main">'+esc(letter)+' 직접 써보기 '+ic(I.next)+'</button></div>');
   $('#focusWrite').onclick=()=>writingLesson(group,letter,back,()=>startFocus(next.id,back,{skipDemo:true}));
  }
 }
 function task(){if(t.id==='seq')focusCodeTask(t,round,(answer,tries)=>complete(answer,tries),back);else if(typeof discoveryTask==='function')discoveryTask(t,round,(answer,tries)=>complete(answer,tries),back);else focusOtherTask(t,round,(answer,tries)=>complete(answer,tries),back);}
 if(options.skipDemo)task();else focusDemo(t,task,back);
}
function focusCodeTask(t,round,done,back,options={}){
 const setup=options.setup||focusBoard(S.age,round),n=setup.n,b=setup.board;let cmds=[...(options.commands||[])],tries=options.tries||0,running=false,finished=false,token=0;
 function render(message='화살표를 골라 별까지 가 보세요.'){
  const sim=robotSim(n,b,cmds),at=b.start;
  focusShell(t,2,'<div class="focus-task"><section class="focus-task-stage"><h2>'+esc(round===0?'별까지 한 칸!':'이번에는 조금 더 멀리!')+'</h2>'+robotArt(n,b,[at],at,[]).replace(/<span class="robot-house">.*?<\/span>/,'<span class="robot-house">'+worldProp('star')+'</span>')+'</section><section class="focus-task-controls"><div class="focus-task-prompt">'+esc(message)+'</div><div class="focus-code-strip">'+(cmds.length?cmds.map((d,i)=>'<button data-focus-remove="'+i+'" aria-label="'+(i+1)+'번째 화살표 지우기">'+focusGlyph(d)+'</button>').join(''):'<span>화살표를 고르면 길이 나타나요.</span>')+'</div><div class="focus-dir-grid">'+['up','left','right','down'].map(d=>'<button data-focus-dir="'+d+'" aria-label="'+ROBOT_DIR[d][3]+'">'+focusGlyph(d)+'</button>').join('')+'</div><div class="focus-code-actions"><button id="focusUndo" class="focus-small">한 칸 지우기</button><button id="focusCodeRun" class="focus-main" '+(!cmds.length?'disabled':'')+'>움직여 봐요 '+ic(I.play)+'</button></div></section></div>',()=>{token++;back();},'focus-code-page');
  if(options.token)$('.robot-token').innerHTML=options.token;if(options.title)$('.focus-task-stage h2').textContent=options.title;
  if(options.water)app.querySelectorAll('.robot-cell.block').forEach(el=>{el.classList.add('mission-puddle');el.setAttribute('aria-label','피해야 할 물웅덩이');});
  markDirectionPreview($('.robot-board'),sim.route,sim.failure);options.onChange?.([...cmds],tries);
  app.querySelectorAll('[data-focus-dir]').forEach(btn=>btn.onclick=()=>{if(running||finished||cmds.length>=10)return;cmds.push(btn.dataset.focusDir);render(robotSim(n,b,cmds).failure>=0?'길 밖으로 나가요. 마지막 화살표를 바꿔 볼까요?':'초록색 길을 확인해요.');});
  app.querySelectorAll('[data-focus-remove]').forEach(btn=>btn.onclick=()=>{if(!running&&!finished){cmds.splice(+btn.dataset.focusRemove,1);render();}});
  $('#focusUndo').onclick=()=>{if(!running&&!finished){cmds.pop();render();}};
  $('#focusCodeRun').onclick=()=>{if(running||finished||!cmds.length)return;tries++;options.onChange?.([...cmds],tries);running=true;const v=++token,result=robotSim(n,b,cmds);let i=0;app.querySelectorAll('.focus-task-controls button').forEach(x=>x.disabled=true);const marker=$('.robot-token'),msg=$('.focus-task-prompt');msg.textContent=(options.mover||'잇이')+'가 길을 따라가요.';const tick=()=>{if(v!==token||!marker.isConnected)return;if(i<result.route.length-1){const p=result.route[++i];marker.style.setProperty('--x',((p%n+.5)/n*100)+'%');marker.style.setProperty('--y',((Math.floor(p/n)+.5)/n*100)+'%');after(650,tick);return;}running=false;if(result.success){finished=true;msg.textContent='내가 만든 길로 별에 도착했어!';focusCelebrate(t,'내가 만든 길로 별에 도착했어!');$('.focus-code-actions').innerHTML='<button id="focusCodeNext" class="focus-main">'+(round===0?'조금 더 긴 길로 가기':'다음 친구 만나기')+' '+ic(I.next)+'</button>';$('#focusCodeNext').onclick=()=>done({commands:[...cmds],round},tries);if(typeof learningBindCue==='function')learningBindCue();}else{after(600,()=>render(result.failure>=0?'길 밖으로 나갔어요. 화살표를 고쳐 봐요.':'별까지 아직 남았어요. 길을 이어 볼까요?'));}};tick();};
 }
 render();
}
const FOCUS_KO=[['apple','사과'],['boat','배'],['flower','꽃'],['bus','버스'],['ball','공'],['book','책']];
const FOCUS_COLORS=[['red','Red','빨간색'],['blue','Blue','파란색'],['yellow','Yellow','노란색'],['green','Green','초록색']];
function focusRound(t,age,round){
 const cycle=focusRecords().filter(r=>r.complete&&r.age===age&&r.id===t.id).length;
 if(t.id==='num')return {target:Math.min(age+1,age-1+round+cycle%2),max:age+round+1};
 if(t.id==='ko'){let i=(round+(age-3)*2+cycle)%6;return {target:FOCUS_KO[i],options:[FOCUS_KO[i],FOCUS_KO[(i+1)%6],FOCUS_KO[(i+3)%6]]};}
 if(t.id==='en'){let i=(round+age-3+cycle)%4;return {target:FOCUS_COLORS[i],options:[FOCUS_COLORS[i],FOCUS_COLORS[(i+1)%4],FOCUS_COLORS[(i+2)%4]]};}
 return {props:round===0?['umbrella','boat','apple']:['flower','key','star'],situation:round===0?'둥이가 비를 만났어요. 무엇으로 도와줄까요?':'둥이에게 새로운 선물을 주고 싶어요. 무엇을 골라 볼까요?'};
}
function focusOtherTask(t,round,done,back){
 const q=focusRound(t,S.age,round);let tries=0,count=0,selected=null,finished=false;
 // Stable ordering for a round; choices do not jump when a child taps.
 const ordered=q.options?[...q.options.slice(round+1),...q.options.slice(0,round+1)]:null;
 function render(message=''){
 let stage='',controls='',prompt='';
 if(t.id==='num'){prompt='사과 '+q.target+'개를 담아요.';stage='<div class="focus-count-target"><strong>'+q.target+'</strong><span>개</span></div><div class="focus-basket">'+Array.from({length:q.max},(_,i)=>'<span class="'+(i<count?'filled':'')+'">'+(i<count?worldProp('apple'):'')+'</span>').join('')+'</div>';controls='<button class="focus-apple" id="focusAdd" '+(count>=q.max||finished?'disabled':'')+'>'+worldProp('apple')+'<span>하나 담기</span></button><button class="focus-small" id="focusTake" '+(count===0||finished?'disabled':'')+'>하나 빼기</button>';}
 else if(t.id==='ko'){prompt='그림의 이름은 무엇일까요?';stage='<div class="focus-word-picture">'+pic(q.target[0])+'</div>';controls=ordered.map(a=>'<button class="focus-choice focus-letter" data-focus-choice="'+a[0]+'" '+(finished?'disabled':'')+'>'+a[1]+'</button>').join('');}
 else if(t.id==='en'){prompt=q.target[1]+' · 같은 색을 찾아요.';stage='<div class="focus-color-sample" data-color="'+q.target[0]+'"><strong>'+q.target[1]+'</strong></div>';controls=ordered.map(a=>'<button class="focus-choice" data-focus-choice="'+a[0]+'" aria-label="'+a[2]+'" '+(finished?'disabled':'')+'><img src="assets/world/toys/'+a[0]+'-'+(round?'ball':'car')+'.webp" alt="'+a[2]+'"></button>').join('');}
 else {prompt=q.situation;stage='<div class="focus-story-scene" style="--focus-bg:url(assets/world/stage-'+(round?'autumn':'meadow')+'.webp)">'+worldSprite('dungi')+(selected?worldProp(selected):'')+'</div>';controls=q.props.map(p=>'<button class="focus-choice '+(selected===p?'chosen':'')+'" data-focus-choice="'+p+'" aria-label="'+esc(W(p)?.ko||p)+'" '+(finished?'disabled':'')+'>'+worldProp(p)+'</button>').join('');}
 focusShell(t,2,'<div class="focus-task"><section class="focus-task-stage"><h2>'+esc(prompt)+'</h2>'+stage+'</section><section class="focus-task-controls"><div class="focus-task-prompt" role="status">'+esc(message||(t.id==='make'?'마음에 드는 물건을 골라요.':'천천히 생각해 봐요.'))+'</div><div class="focus-choices">'+controls+'</div><div class="focus-code-actions">'+(finished?'<button id="focusNext" class="focus-main">'+(round===0?'다음 놀이':'발견 완료')+' '+ic(I.next)+'</button>':t.id==='num'?'<button id="focusCheck" class="focus-main">개수 확인</button>':t.id==='make'?'<button id="focusCheck" class="focus-main" '+(!selected?'disabled':'')+'>이렇게 해 볼래</button>':'<button id="focusHear" class="focus-small">'+ic(I.spk)+' 다시 듣기</button>')+'</div></section></div>',back,'focus-other-page');
 if($('#focusAdd'))$('#focusAdd').onclick=()=>{count++;render();};if($('#focusTake'))$('#focusTake').onclick=()=>{count--;render();};
 if($('#focusCheck'))$('#focusCheck').onclick=()=>{tries++;if(t.id==='num'&&count!==q.target){render(count<q.target?'사과를 조금 더 담아 볼까요?':'하나씩 빼서 맞춰 볼까요?');return;}finished=true;render(t.id==='make'?'어떻게 사용할까요? 말이나 몸짓으로 알려 주세요.':'개수가 딱 맞았어요!');};
 app.querySelectorAll('[data-focus-choice]').forEach(b=>b.onclick=()=>{if(finished)return;selected=b.dataset.focusChoice;if(t.id==='make'){render();return;}tries++;if(selected===q.target[0]){finished=true;render('찾았어요!');}else render('한 번 더 살펴볼까요?');});
 if($('#focusHear'))$('#focusHear').onclick=()=>t.id==='en'?say([[q.target[1],E]]):ko(q.target[1]);
 if($('#focusNext'))$('#focusNext').onclick=()=>done(t.id==='num'?{count,target:q.target}:t.id==='make'?{choice:selected,situation:q.situation}:{choice:selected,target:q.target[0]},tries);
 }
 render();
 if(t.id==='en'&&audioFile(q.target[1],E))say([[q.target[1],E]]);else if(t.id==='ko'&&audioFile(q.target[1],K))say([[q.target[1],K]]);
}

function focusRecordView(e,back){
 const t=focusById(e.id),r=e.data;
 show('<main class="page day-page">'+labHeader(t.name,t.host)+'<section class="growth-panel"><h2>'+esc(t.goal)+'</h2><p>'+esc(e.summary)+'</p>'+r.answers.map((a,i)=>'<p><strong>단계 '+(i+1)+'</strong> · '+esc(a.commands?a.commands.map(d=>ROBOT_DIR[d][3]).join(' → '):a.count!==undefined?'사과 '+a.count+'개':a.choice?(W(a.choice)?.ko||FOCUS_COLORS.find(x=>x[0]===a.choice)?.[2]||a.choice):'시도')+' · '+r.attempts[i]+'회</p>').join('')+'<p>'+esc(t.transfer)+'</p><p>기록은 조작 결과를 나타내며 아이의 이해나 발달을 판정하지 않아요.</p><button id="focusRecordRetry" class="day-primary">다시 놀이하기</button></section></main>');
 if(typeof discoveryRecordDetail==='function'&&$('#focusRecordRetry')?.insertAdjacentHTML)$('#focusRecordRetry').insertAdjacentHTML('beforebegin',r.answers.map((a,i)=>discoveryRecordDetail(a,i)).join(''));
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();$('#focusRecordRetry').onclick=()=>startFocus(t.id,back);
}

/* Private evaluation of files the guardian selects from their own device.
   Never upload, embed or store them on a server or public repository.
   All imported trial media is held in this page session, not in child records. */
const TRIAL_FILMS=new Map();
const TRIAL_IDS=['seq','num','ko','en','make'];
function discardTrial(id){
 const rec=TRIAL_FILMS.get(id);if(rec){URL.revokeObjectURL(rec.url);TRIAL_FILMS.delete(id);}
}
function trialFileAllowed(file){
 return !!file&&Number.isFinite(file.size)&&file.size>0&&file.size<=100*1024*1024&&(/^(video\/mp4|video\/quicktime)$/i.test(file.type||'')||/\.(mp4|mov|m4v)$/i.test(file.name||''));
}
function privateFilmLab(back=adult){
 const title='개인 영상 비교 실험실';
 show('<main class="page private-film-lab">'+labHeader(title)+'<section class="trial-hero"><div><small>보호자 전용 · 이 기기에만</small><h2>새 3D 영상과 기존 영상을 비교해요.</h2><p>다섯 가지 집중 놀이의 새 3D 영상과 이전 영상을 비교해 주세요. 직접 선택한 동영상은 이 기기에서만 재생되고 업로드되거나 아이 기록에 저장되지 않아요.</p></div>'+seedPose('think')+'</section><div class="trial-grid">'+TRIAL_IDS.map((id,i)=>{const t=focusById(id),rec=TRIAL_FILMS.get(id);return '<article class="trial-card"><div class="trial-card-top">'+worldSprite(t.host)+'<div><small>'+t.domain+'</small><h3>'+esc(t.name)+'</h3></div></div><label class="trial-file"><span>'+(rec?'다른 파일 선택':'동영상 파일 선택')+'</span><input type="file" accept="video/mp4,video/quicktime,.mp4,.mov,.m4v" data-trial-file="'+id+'"></label><p class="trial-filename" data-trial-name="'+id+'">'+(rec?esc(rec.name):'선택한 파일 없음')+'</p><div class="trial-actions"><button data-trial-compare="'+id+'" class="focus-small">기존 영상 보기</button><button data-trial-3d="'+id+'" class="focus-small">새 3D 영상 보기</button><button data-trial-play="'+id+'" class="focus-main" '+(rec?'':'disabled')+'>개인 영상 재생</button>'+(rec?'<button data-trial-remove="'+id+'" class="linkbtn">선택 해제</button>':'')+'</div></article>';}).join('')+'</div><p class="trial-note">제작 서비스의 이용 허락이 있는 파일만 개인 평가에 사용하세요. 공개 학습기는 기존에 제작된 영상만 제공하며 선택 파일은 다른 기기에는 나타나지 않아요.</p><button id="trialDone" class="focus-small">보호자 화면으로</button></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();$('#trialDone').onclick=back;
 app.querySelectorAll('[data-trial-file]').forEach(el=>el.onchange=()=>{const id=el.dataset.trialFile,file=el.files?.[0];if(!file)return;if(!trialFileAllowed(file)){const msg=app.querySelector('[data-trial-name="'+id+'"]');if(msg)msg.textContent='MP4 또는 MOV 영상, 100MB 이하를 선택해 주세요.';el.value='';return;}discardTrial(id);TRIAL_FILMS.set(id,{url:URL.createObjectURL(file),name:file.name,size:file.size});privateFilmLab(back);});
 app.querySelectorAll('[data-trial-remove]').forEach(el=>el.onclick=()=>{discardTrial(el.dataset.trialRemove);privateFilmLab(back)});
 app.querySelectorAll('[data-trial-compare]').forEach(el=>el.onclick=()=>{const t=focusById(el.dataset.trialCompare);focusDemo(t,()=>startFocus(t.id,()=>privateFilmLab(back),{skipDemo:true}),()=>privateFilmLab(back),{classic:true});});
 app.querySelectorAll('[data-trial-3d]').forEach(el=>el.onclick=()=>{const t=focusById(el.getAttribute('data-trial-3d'));focusDemo(t,()=>startFocus(t.id,()=>privateFilmLab(back),{skipDemo:true}),()=>privateFilmLab(back));});
 app.querySelectorAll('[data-trial-play]').forEach(el=>el.onclick=()=>privateFilmPlayer(el.dataset.trialPlay,()=>privateFilmLab(back)));
}
function privateFilmPlayer(id,back){
 const t=focusById(id),rec=TRIAL_FILMS.get(id);if(!rec)return back();
 focusShell(t,1,'<div class="focus-movie cinematic-movie"><div class="movie-scene film-scene"><video id="trialVideo" class="focus-film" src="'+esc(rec.url)+'" muted playsinline webkit-playsinline preload="metadata" aria-label="개인 평가 영상"></video></div><div class="movie-caption">개인 평가용 영상 · 이 기기에서만 재생</div></div><div class="focus-bottom"><button id="trialReplay" class="focus-small">다시 보기</button><button id="trialPause" class="focus-small">일시정지</button><button id="trialTask" class="focus-main">실제 놀이 이어서 하기 '+ic(I.next)+'</button></div>',back,'focus-demo');
 const v=$('#trialVideo');const status=$('.movie-caption');let closed=false;
 function play(reset){if(closed)return;try{if(reset)v.currentTime=0;v.muted=true;const p=v.play();p?.catch?.(()=>{if(!closed)status.textContent='다시 보기를 눌러 재생해 주세요.';});}catch(e){status.textContent='이 영상은 현재 기기에서 재생되지 않아요.';}}
 v.onerror=()=>{if(!closed)status.textContent='기기에서 지원하는 MP4 형식인지 확인해 주세요.';};
 v.onplaying=()=>{if(!closed){status.textContent='개인 평가용 영상 · 이 기기에서만 재생';$('#trialPause').textContent='일시정지';}};
 v.onpause=()=>{if(!closed)$('#trialPause').textContent='재생';};
 $('#trialReplay').onclick=()=>play(true);
 $('#trialPause').onclick=()=>{if(v.paused)play(false);else v.pause();};
 $('#trialTask').onclick=()=>startFocus(t.id,back,{skipDemo:true});
 cleanup.push(()=>{closed=true;v.onerror=v.onplaying=v.onpause=null;try{v.pause();}catch(e){}});play(false);
}
