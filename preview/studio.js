'use strict';
/* Original character "틈이" and four experimental play experiences.
   All feedback is based on actual interaction, not a creativity score. */
const LABS=[
 {id:'bridge',name:'강 건너 꽃밭',tag:'창의 코딩 · 공간 사고',short:'길을 놓고, 틈이를 움직여 봐요.',pose:'point',art:'river'},
 {id:'share',name:'간식 나누기',tag:'창의 수학 · 여러 해법',short:'같은 간식을 다른 방법으로 나눠요.',pose:'think',art:'share'},
 {id:'story',name:'꼬마 이야기 작가',tag:'창의 한글 · 상상',short:'그림을 골라 나만의 이야기를 만들어요.',pose:'idea',art:'story'},
 {id:'english',name:'영어 장난감 공방',tag:'창의 영어 · 표현',short:'색과 장난감을 골라 영어로 소개해요.',pose:'happy',art:'english'}
];
function seedPose(p='curious',cls=''){return '<img class="seed-pose '+cls+'" src="assets/seed-'+p+'.webp" alt="틈이">';}
function labHeader(title,host="tteum"){return '<header class="lab-header"><button id="home" class="rb" aria-label="뒤로">'+ic(I.back)+'</button><div><small>'+esc(FRIEND_CAST[host]?.name||"틈이")+'의 생각 실험실</small><h1>'+esc(title)+'</h1></div><button id="hear" class="rb" aria-label="다시 듣기">'+ic(I.spk)+'</button></header>';}
function labPrompt(text,pose='curious',host='tteum'){return '<section class="lab-prompt" style="--cast-color:'+FRIEND_CAST[host].color+'">'+castPortrait(host,pose)+'<div><small class="host-name">'+esc(FRIEND_CAST[host].name)+'</small><p>'+esc(text)+'</p></div></section>';}
function labSpeak(text,kind=""){if(characterAudio(text,K)||audioFile(text,K)){ko(text);return;}const cues={bridge:"도와줄래?",share:"같이 세어 줄래?",story:"그림에서 찾아 눌러 봐요.",english:"그림에서 찾아 눌러 봐요.",success:"좋아!",retry:"한 번 더 해 볼까?",reflect:"다른 방법도 있을까?",pattern:"다음에는 뭐가 올까?",invent:"이 모양으로 뭘 만들 수 있을까?",shelter:"같이 만들어 줄래?",feelings:"어떻게 도와주면 좋을까?",stars:"무엇이 될까?",letters:"두 조각을 눌러서 합쳐 봐.",treasure:"그림에서 찾아 눌러 봐요.",wind:"다른 방법도 있을까?"};const cue=cues[kind]||"같이 만들어 줄래?";if(audioFile(cue,K))ko(cue);else ko(text);}
function labShell(title,content,back,prompt){const m=typeof JOURNEY!=="undefined"?JOURNEY.find(x=>x.name===title||({bridge:"강 건너 꽃밭",share:"간식 나누기",story:"꼬마 이야기 작가",english:"영어 장난감 공방"})[x.id]===title):null;
 if(m&&m.id!=="bridge")content='<div class="project-scene" style="--cover:url('+projectArt(m.id)+')"><span>'+esc(m.domain)+'</span></div>'+content;
 show('<main class="page lab-page" data-stable-scroll="lab-'+esc(title)+'">'+labHeader(title,m?hostId(m.id):'tteum')+content+'</main>',true);$('#home').onclick=back;$('#hear').onclick=()=>labSpeak(prompt,({'강 건너 꽃밭':'bridge','간식 나누기':'share','꼬마 이야기 작가':'story','영어 장난감 공방':'english','나의 생각을 말해요':'reflect'})[title]);}
function labRecord(id,data){
 S.labRecords=S.labRecords||[];S.labRecords.unshift({id,age:S.age,time:Date.now(),...data});S.labRecords=S.labRecords.slice(0,80);save();
}
function labIndex(){if(typeof projectIndex==='function')return projectIndex();
 const stats=S.labRecords||[];
 show('<main class="page lab-page">'+labHeader('생각 실험실')+'<div class="lab-cover"><div><small>발견 → 시도 → 다시 생각하기</small><h2>틈이와 함께<br>새로운 방법을 찾아요</h2><p>정답 하나가 아니라 내 방법을 만들어 봐요.</p></div>'+seedPose('idea')+'</div><div class="lab-index">'+LABS.map((l,i)=>'<button class="lab-tile lab-'+l.art+'" data-lab="'+l.id+'"><div class="lab-tile-art">'+seedPose(l.pose)+'</div><div><small>0'+(i+1)+' · '+l.tag+'</small><h3>'+l.name+'</h3><p>'+l.short+'</p><span>'+ (stats.some(r=>r.id===l.id)?'다시 도전':'놀이 시작')+' '+ic(I.next)+'</span></div></button>').join('')+'</div><p class="lab-note">놀이 결과와 시도는 기기에만 저장됩니다. 발달 진단이나 창의력 점수가 아니에요.</p></main>');
 $('#home').onclick=home;$('#hear').onclick=()=>ko('친구들과 생각해 봐!');app.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>openLab(b.dataset.lab,labIndex));
}
function openLab(id,back=labIndex){if(S.strict&&overTime()){bye();return;}({bridge:bridgeLab,share:shareLab,story:storyLab,english:englishLab}[id]||bridgeLab)(back);}
function bridgePath(cells,blocked=[],start=5,goal=9){
 const n=5,walkable=k=>k%5===0||k%5===4||cells.includes(k);
 const q=[[start]],seen=new Set([start]);while(q.length){const path=q.shift(),k=path[path.length-1];if(k===goal)return path;const r=Math.floor(k/n),c=k%n;for(const [dy,dx] of [[0,1],[-1,0],[1,0],[0,-1]]){const y=r+dy,x=c+dx,p=y*n+x;if(y>=0&&y<3&&x>=0&&x<n&&!seen.has(p)&&!blocked.includes(p)&&walkable(p)){seen.add(p);q.push([...path,p]);}}}return null;
}
function bridgeLab(back,mode=0){
 const limit=S.age===3?3:S.age===4?4:5,start=mode?10:5,goal=mode?4:9,blocked=mode?(S.age===3?[7]:[7,11]):S.age===5?[7]:[];let chosen=[],solutions=new Set(),steps=[],at=start,testing=false,attempts=0,version=0,result='',solved=false;
 const prompt='강 건너 꽃밭에 가고 싶어. 다리 조각을 놓아서 길을 만들어 줘!';
 const render=()=>{
 const board='<div class="lab-riverboard" role="group" aria-label="다리 조각 놓는 세 줄 다섯 칸의 강">'+Array.from({length:15},(_,i)=>{const bank=i%5===0||i%5===4,placed=chosen.includes(i),rock=blocked.includes(i),cls=[bank?'bank':'water',placed?'placed':'',rock?'rock':'',steps.includes(i)?'route':'',i===at?'here':''].join(' ');return '<button data-cell="'+i+'" class="'+cls+'" '+(bank||rock||testing?'disabled':'')+' aria-label="'+(i===start?'출발':i===goal?'꽃밭':rock?'막힌 돌':bank?'강둑':placed?'놓인 다리 조각 빼기':'물에 다리 조각 놓기')+'">'+(i===at?worldSprite('iti'):i===goal?'<span class="lab-flower">✿</span>':rock?'<span class="lab-rock">●</span>':placed?'<span class="lab-plank"></span>':'')+'</button>';}).join('')+'</div>';
 labShell('강 건너 꽃밭','<div class="lab-panorama"><img src="assets/project-bridge.webp" alt="꽃밭과 강이 있는 마을"></div>'+labPrompt(prompt,solved?'happy':'point','iti')+'<section class="lab-playcard"><div class="lab-boardtop"><b>남은 다리 '+(limit-chosen.length)+'개</b><span>발견한 길 '+solutions.size+'가지</span></div>'+board+'<p class="lab-feedback" aria-live="polite">'+esc(result||'물 칸을 눌러서 조각을 놓아요. 다시 누르면 빼요.')+'</p><div class="lab-actions"><button class="lab-primary" id="try" '+(testing?'disabled':'')+'>길을 시험해 보기</button><button class="lab-secondary" id="reset" '+(testing?'disabled':'')+'>다른 길 만들기</button>'+(solved?'<button id="finish" class="lab-secondary">내 생각 기록하기</button>':'')+'</div></section>',()=>{version++;back();},prompt);
 app.querySelectorAll('[data-cell]:not([disabled])').forEach(b=>b.onclick=()=>{const i=+b.dataset.cell;if(chosen.includes(i))chosen=chosen.filter(x=>x!==i);else if(chosen.length<limit)chosen.push(i);else{result='조각을 하나 빼고 다른 곳에 놓아 봐.';render();return;}steps=[];at=start;solved=false;result='';render();});
 $('#reset').onclick=()=>{version++;chosen=[];steps=[];at=start;solved=false;testing=false;result='이번에는 다른 길을 만들 수 있을까?';render();};
 $('#try').onclick=()=>{if(testing)return;attempts++;const path=bridgePath(chosen,blocked,start,goal);if(!path){steps=[];at=start;solved=false;result='아직 꽃밭까지 이어지지 않았어. 빈 곳을 찾아보자!';render();labSpeak(result,"retry");return;}
   testing=true;solved=false;let j=0;const v=++version;const step=()=>{if(v!==version)return;at=path[j];steps=path.slice(0,j+1);render();if(++j<path.length)setTimeout(step,300);else{testing=false;solved=true;const key=[...chosen].sort((a,b)=>a-b).join(',');solutions.add(key);labRecord('bridge',{tiles:[...chosen],path:[...path],start,goal,blocked,mode,attempts,solutions:solutions.size});result=solutions.size>1?'새로운 길도 찾았어! 정말 다른 방법이네.':'꽃밭에 도착했어! 다른 길도 만들어 볼까?';render();labSpeak(result,"success");}};step();
 };
 if($('#finish'))$('#finish').onclick=()=>{labReflection('bridge','어떤 곳에 조각을 놓았을 때 길이 이어졌어?',back);};
 };render();labSpeak(prompt,'bridge');
}
function labReflection(id,prompt,back){if(typeof projectReflect==='function'&&getProject(id))return projectReflect(id,back);
 labShell('나의 생각을 말해요','<section class="lab-reflect">'+seedPose('idea')+'<small>나만의 발견</small><h2>'+esc(prompt)+'</h2><p>그림으로 표현하거나 어른에게 말해 주세요.</p><button class="lab-primary" id="draw">그림으로 남기기</button><button class="lab-secondary" id="finish">다 이야기했어요</button></section>',back,prompt);
 $('#finish').onclick=back;$('#draw').onclick=()=>make({sub:'make',idx:0,fr:'rabbit',step:0,total:1,done:back},{name:LABS.find(l=>l.id===id).name+' · 나의 발견',title:'나의 발견',rounds:[prompt]});labSpeak(prompt,'reflect');
}
function validShare(counts,total){return counts.every(x=>Number.isInteger(x)&&x>0)&&counts.reduce((s,x)=>s+x,0)===total;}
function shareLab(back,mode=0){
 const total=(S.age===3?4:S.age===4?6:9)+(mode?1:0),people=S.age===5?3:2,fruit=mode?"grape":S.age===3?"apple":S.age===4?"carrot":"banana",fruitName=W(fruit).ko;let counts=Array(people).fill(0),solutions=new Set(),result='',solved=false,attempts=0;
 const prompt='친구들에게 간식을 모두 나눠 줘. 한 사람도 빠지면 안 돼!';
 const render=()=>{const remain=total-counts.reduce((s,x)=>s+x,0);
 labShell('간식 나누기',labPrompt(prompt,'think','dungi')+'<section class="lab-playcard"><div class="lab-boardtop"><b>남은 간식 '+remain+'개</b><span>발견한 방법 '+solutions.size+'가지</span></div><div class="lab-pantry">'+Array.from({length:total},(_,i)=>'<span class="'+(i<remain?'':'used')+'">'+pic(fruit)+'</span>').join('')+'</div><div class="lab-bowls" style="--friends:'+people+'">'+counts.map((n,i)=>'<div class="lab-bowl"><div class="lab-bowl-head">'+castPortrait(['dungi','pogae','bandi'][i])+'<strong>'+FRIEND_CAST[['dungi','pogae','bandi'][i]].name+'</strong></div><button class="lab-dish" data-add="'+i+'" aria-label="친구 '+(i+1)+'에게 간식 하나 주기">'+Array.from({length:n},()=>pic(fruit)).join('')+(n?'':'<span>+ 간식 주기</span>')+'</button><div class="lab-count"><button data-remove="'+i+'" '+(!n?'disabled':'')+' aria-label="간식 하나 빼기">−</button><b>'+n+'개</b><button data-add="'+i+'" '+(!remain?'disabled':'')+' aria-label="간식 하나 주기">＋</button></div></div>').join('')+'</div><p class="lab-feedback" aria-live="polite">'+esc(result||'접시를 누르면 간식을 하나씩 나눠 줄 수 있어요.')+'</p><div class="lab-actions"><button class="lab-primary" id="try">나눠 주기 완료</button><button class="lab-secondary" id="reset">다른 방법</button>'+(solved?'<button class="lab-secondary" id="finish">내 생각 기록하기</button>':'')+'</div></section>',back,prompt);
 app.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(remain>0){counts[+b.dataset.add]++;result='';solved=false;render();}});
 app.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(counts[+b.dataset.remove]>0){counts[+b.dataset.remove]--;result='';solved=false;render();}});
 $('#reset').onclick=()=>{counts=Array(people).fill(0);solved=false;result='다른 수로 나눠 볼까?';render();};
 $('#try').onclick=()=>{attempts++;if(!validShare(counts,total)){result=remain?'아직 남은 간식이 있어. 모두 나눠 볼까?':'아직 간식을 못 받은 친구가 있어.';render();labSpeak(result,"retry");return;}const key=counts.join(',');solutions.add(key);solved=true;labRecord('share',{counts:[...counts],total,fruit,mode,attempts,solutions:solutions.size});result=counts.every(x=>x===counts[0])?'모두 똑같이 받았어! 다르게 나누는 방법도 있을까?':'모두 간식을 받았어! 또 다른 방법을 생각해 봐.';render();labSpeak(result,"success");};
 if($('#finish'))$('#finish').onclick=()=>labReflection('share','같은 간식을 또 어떻게 나눌 수 있을까?',back);
 };render();labSpeak(prompt,'share');
}
const STORIES=[
 {label:'누가?',opts:[['rabbit','토끼'],['puru','푸루'],['moroo','모루'],['duck','오리']]},
 {label:'어디에?',opts:[['tree','숲'],['house','집'],['boat','바다']]},
 {label:'무엇을?',opts:[['apple','사과'],['key','열쇠'],['book','책']]},
 {label:'어떻게?',opts:[['give','친구에게 줘요'],['discover','새로운 쓰임을 찾아요'],['help','어려운 친구를 도와요'],['plan','새로운 계획을 세워요']]}
];
const STORIES_B=[
 {label:'누가?',opts:[['bandi','반디'],['dungi','둥이'],['iti','잇이'],['pogae','포개']]},
 {label:'어디에?',opts:[['flower','꽃밭'],['bus','정류장'],['moon','달나라']]},
 {label:'무엇을?',opts:[['umbrella','우산'],['ball','공'],['star','별']]},
 {label:'어떻게?',opts:[['help','어려운 친구를 도와요'],['plan','새로운 계획을 세워요'],['give','친구에게 줘요'],['discover','새로운 쓰임을 찾아요']]}
];
function storySentence(p){return J(p[0][1],'이','가')+' '+p[1][1]+'에 갔어요. '+J(p[2][1],'을','를')+' 발견했어요. '+(p[3][0]==='give'?'친구에게 선물했어요.':p[3][0]==='discover'?'다른 데에 쓸 방법을 찾았어요.':p[3][0]==='plan'?'새로운 곳으로 여행 갈 계획을 세웠어요.':'그 물건으로 어려운 친구를 도와줬어요.');}
function livingStoryArt(selected){
 const actor=selected[0][0],place=selected[1][0],object=selected[2][0],end=selected[3][0],scene=({tree:'autumn',house:'meadow',boat:'sea',flower:'meadow',bus:'autumn',moon:'moon'})[place]||'meadow';
 const actorArt=FRIEND_CAST[actor]?worldSprite(actor):pic(actor),propArt=BOOK_PROPS.some(x=>x[0]===object)?worldProp(object):pic(object);
 const endArt=end==='give'||end==='help'?worldSprite('dungi'):worldProp('star');
 return '<div class="living-story-stage"><img class="living-story-back" src="assets/world/stage-'+scene+'.webp" alt="'+esc(selected[1][1])+'"><div class="living-story-character">'+actorArt+'</div><div class="living-story-prop">'+propArt+'</div><div class="living-story-end">'+endArt+'</div></div>';
}
function storyLab(back,mode=0){
 const scenes=mode?STORIES_B:STORIES;let selected=[null,null,null,null],stage=0,story='',versions=new Set();const prompt='그림을 골라서 너만의 이야기를 만들어 보자!';
 const render=()=>{const original=scenes[stage],src={...original,opts:original.opts.slice(0,S.age===3?2:S.age===4?3:4)},summary='<div class="lab-story-strip">'+selected.map((x,i)=>'<button data-edit="'+i+'" class="'+(stage===i?'chosen':'')+'"><small>'+scenes[i].label+'</small>'+(x?(i<3?castOrPic(x[0]):'<span>✦</span>')+'<b>'+esc(x[1])+'</b>':'<span>＋</span>')+'</button>').join('')+'</div>';
 labShell('꼬마 이야기 작가',labPrompt(story?'멋진 이야기야! 한 가지를 바꿔 다른 이야기도 만들어 봐.':src.label+' 그림을 골라 봐.',story?'happy':'idea','puru')+'<section class="lab-playcard">'+summary+(story?'<div class="lab-story-result living-result">'+livingStoryArt(selected)+'<p>'+esc(story)+'</p></div><div class="lab-actions"><button class="lab-primary" id="hearStory">내 이야기 듣기</button><button class="lab-secondary" id="finish">그림으로 남기기</button></div>':'<h2 class="lab-pick-title">'+src.label+'</h2><div class="lab-story-opts">'+src.opts.map((x,i)=>'<button data-choice="'+i+'">'+(stage<3?castOrPic(x[0]):castPortrait(['dungi','pogae','moroo','puru'][i]||'puru'))+'<b>'+esc(x[1])+'</b></button>').join('')+'</div><p class="lab-note">그림을 고르면 다음 장면으로 넘어가요.</p>')+'</section>',back,story||prompt);
 app.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{stage=+b.dataset.edit;story='';render();});
 app.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{selected[stage]=src.opts[+b.dataset.choice];const next=selected.findIndex(x=>!x);if(next<0){story=storySentence(selected);const key=selected.map(x=>x[0]).join('|');versions.add(key);labRecord('story',{choices:selected.map(x=>x[0]),story,mode,versions:versions.size});render();ko(story);}else{stage=next;render();ko(scenes[stage].label);}});
 if($('#hearStory'))$('#hearStory').onclick=()=>ko(story);if($('#finish'))$('#finish').onclick=()=>labReflection('story','이야기의 마지막에 무슨 일이 더 생겼을까?',back);
 };render();labSpeak(prompt,'story');
}
const LAB_COLORS=[['red','빨간색','#CF5745'],['blue','파란색','#527FB9'],['yellow','노란색','#E5B340'],['green','초록색','#578F72'],['pink','분홍색','#DB8A96']];
const LAB_TOYS=[['car','자동차'],['ball','공'],['boat','배'],['bus','버스']];
function colorToy(id,col){
 const match=LAB_COLORS.find(c=>c[2].toLowerCase()===String(col).toLowerCase());
 if(match&&LAB_TOYS.some(t=>t[0]===id))return svg('0 0 100 100','<image href="assets/world/toys/'+match[0]+'-'+id+'.webp" x="5" y="5" width="90" height="90" preserveAspectRatio="xMidYMid meet"/>');
 const grad='<defs><linearGradient id="toy-'+id+col.slice(1)+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".48" stop-color="'+col+'"/><stop offset="1" stop-color="'+col+'" stop-opacity=".86"/></linearGradient></defs>',fill='url(#toy-'+id+col.slice(1)+')';
 let o=el(50,84,32,5,'#b8b3a5');if(id==='ball')o+=ci(50,46,33,col)+ci(44,40,25,fill)+el(37,30,10,6,'#ffffff80',-45);
 if(id==='car')o+=pa('M10 62V48Q10 43 18 40L28 25Q32 20 40 20H58Q67 20 73 27L83 42Q91 42 91 52V65Q91 71 84 71H17Q10 71 10 62Z',fill,'#625f57',1)+pa('M28 40L36 26H48V40Z M54 26H61L73 40H54Z','#E9F1EC')+ci(30,68,11,'#434849')+ci(74,68,11,'#434849')+ci(30,68,4,'#f7e7bf')+ci(74,68,4,'#f7e7bf');
 if(id==='boat')o+=pa('M8 61H92L78 80H24Z',fill,'#675f48',1.4)+re(48,12,4,51,'#86795F',2)+pa('M44 13L16 55H44Z',col)+pa('M56 15L85 55H56Z','#F2E9D7');
 if(id==='bus')o+=re(9,23,82,50,fill,12)+re(17,30,16,19,'#E6F0EC',4)+re(38,30,16,19,'#E6F0EC',4)+re(59,30,24,19,'#E6F0EC',4)+ci(28,73,10,'#434849')+ci(73,73,10,'#434849')+ci(28,73,4,'#f7e7bf')+ci(73,73,4,'#f7e7bf');
 return svg('0 0 100 100',grad+o);
}
function englishLab(back,mode=0){
 const colors=(mode?[LAB_COLORS[3],LAB_COLORS[4],LAB_COLORS[1],LAB_COLORS[2],LAB_COLORS[0]]:LAB_COLORS).slice(0,S.age===3?3:5),toys=(mode?[LAB_TOYS[3],LAB_TOYS[2],LAB_TOYS[0],LAB_TOYS[1]]:LAB_TOYS).slice(0,S.age===3?3:4);let color=colors[0],toy=toys[0],built=new Set(),saved=false;const prompt='좋아하는 색과 장난감을 골라 영어로 소개해 봐!';
 const phrase=()=> 'a '+color[0]+' '+toy[0];const speak=()=>audioFile(phrase()+'.',E)?say([[phrase()+'.',E]]):say([[color[0],E],[toy[0],E]]);
 const render=()=>{labShell('영어 장난감 공방',labPrompt(prompt,'idea','bandi')+'<section class="lab-playcard"><div class="lab-toy-maker"><div class="lab-toy-display">'+colorToy(toy[0],color[2])+'<h2>'+phrase()+'</h2><p>'+color[1]+' '+toy[1]+'</p></div><div class="lab-toy-choices"><h3>1. 색깔</h3><div class="lab-swatches">'+colors.map((c,i)=>'<button data-color="'+i+'" style="--swatch:'+c[2]+'" class="'+(c===color?'chosen':'')+'"><i></i><b>'+c[0]+'</b></button>').join('')+'</div><h3>2. 장난감</h3><div class="lab-toys">'+toys.map((t,i)=>'<button data-toy="'+i+'" class="'+(t===toy?'chosen':'')+'">'+colorToy(t[0],color[2])+'<b>'+t[0]+'</b></button>').join('')+'</div></div></div><p class="lab-feedback">내가 만든 장난감 '+built.size+'가지 · '+(saved?'완성했어! 다른 색으로 바꿔 볼까?':'색과 장난감을 바꿔 나만의 장난감을 만들어요.')+'</p><div class="lab-actions"><button class="lab-primary" id="hearToy">영어 낱말 듣기</button><button class="lab-secondary" id="try">내 장난감 완성</button>'+(saved?'<button class="lab-secondary" id="finish">생각 기록하기</button>':'')+'</div></section>',back,prompt);
 app.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=colors[+b.dataset.color];saved=false;render();say([[color[0],E]]);});
 app.querySelectorAll('[data-toy]').forEach(b=>b.onclick=()=>{toy=toys[+b.dataset.toy];saved=false;render();say([[toy[0],E]]);});
 $('#hearToy').onclick=speak;$('#try').onclick=()=>{built.add(phrase());saved=true;labRecord('english',{phrase:phrase(),color:color[0],toy:toy[0],mode,versions:built.size});render();speak();};if($('#finish'))$('#finish').onclick=()=>labReflection('english','이 장난감으로 무엇을 하고 싶어?',back);
 };render();labSpeak(prompt,'english');
}
