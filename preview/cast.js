'use strict';
/* Original cast selected by the creator. Each friend has a distinct role, not a score. */
const FRIEND_CAST={
 tteum:{name:'틈이',role:'호기심의 안내자',line:'궁금한 세상을 함께 발견해요.',color:'#d66c43',pose:'curious'},
 moroo:{name:'모루',role:'조립과 발명',line:'부품을 연결하면 어떤 발명품이 될까요?',color:'#57877f'},
 bandi:{name:'반디',role:'번뜩이는 발견',line:'새로운 색, 말, 실험을 한번 시도해요.',color:'#dfb44d'},
 dungi:{name:'둥이',role:'마음과 나눔',line:'친구의 생각과 마음을 살펴봐요.',color:'#b5a0ce'},
 iti:{name:'잇이',role:'연결과 순서',line:'다른 방법을 찾아 길을 연결해요.',color:'#9eae79'},
 puru:{name:'푸루',role:'이야기와 상상',line:'나만의 이야기와 별자리를 만들어요.',color:'#667da5'},
 pogae:{name:'포개',role:'수와 규칙',line:'모양과 글자를 모아 새로운 규칙을 찾아요.',color:'#df9562'}
};
const PROJECT_CAST={bridge:'iti',share:'dungi',story:'puru',english:'bandi',pattern:'pogae',invent:'moroo',shelter:'moroo',feelings:'dungi',stars:'puru',letters:'pogae',treasure:'iti',wind:'bandi'};
const SUBJECT_CAST={ko:'puru',en:'bandi',num:'pogae',make:'moroo',seq:'iti'};
const HOME_CAST=['dungi','pogae','dungi','iti','bandi','bandi','pogae','iti','puru','bandi','dungi','moroo'];
const hostId=id=>PROJECT_CAST[id]||'tteum';
const hostName=id=>FRIEND_CAST[hostId(id)].name;
function castPortrait(id='tteum',pose='curious',cls=''){
 const m=FRIEND_CAST[id]||FRIEND_CAST.tteum;
 if(id==='tteum'||!FRIEND_CAST[id])return seedPose(pose,cls);
 return '<img class="seed-pose cast-portrait '+cls+'" src="assets/cast-'+id+'.webp" alt="'+esc(m.name)+'" style="--cast-color:'+m.color+'">';
}
function projectHost(id,pose="curious",cls=""){return castPortrait(hostId(id),pose,cls);}
function projectHostBadge(id){const cast=FRIEND_CAST[hostId(id)];return '<span class="project-host-badge">'+projectHost(id)+'<b>'+esc(cast.name)+'</b></span>';}
function castOrPic(id){return FRIEND_CAST[id]?castPortrait(id):pic(id);}
function castPage(back=home){
 show('<main class="page project-page cast-page">'+labHeader("틈이와 생각 친구들")+'<section class="cast-intro"><h2>생각 친구들을 만나 봐요!</h2><p>친구마다 다른 생각을 좋아해요. 함께 모험을 떠나요.</p></section><div class="cast-grid">'+Object.entries(FRIEND_CAST).map(([id,m])=>'<button class="cast-card" data-cast="'+id+'" style="--cast-color:'+m.color+'"><div class="cast-art">'+castPortrait(id)+'</div><div><h3>'+esc(m.name)+'</h3><small>'+esc(m.role)+'</small><p>'+esc(m.line)+'</p><span>친구와 놀기 '+ic(I.next)+'</span></div></button>').join('')+'</div></main>');
 $('#home').onclick=back;$('#hear').onclick=()=>tteumGreeting();
 app.querySelectorAll('[data-cast]').forEach(btn=>btn.onclick=()=>{castProjects(btn.dataset.cast);if(btn.dataset.cast==='tteum')tteumGreeting();});
}
function castProjects(id){
 const m=FRIEND_CAST[id]||FRIEND_CAST.tteum,projects=id==='tteum'?JOURNEY:JOURNEY.filter(p=>hostId(p.id)===id);
 show('<main class="page project-page cast-page">'+labHeader(m.name+"와 모험")+'<section class="cast-feature" style="--cast-color:'+m.color+'">'+castPortrait(id)+'<div><small>'+esc(m.role)+'</small><h2>'+esc(m.name)+'</h2><p>'+esc(m.line)+'</p></div></section><div class="project-grid">'+projects.map(p=>'<button class="project-card" data-cast-project="'+p.id+'" style="--cover:url('+projectArt(p.id)+')"><div class="project-image"><span class="chapter-number">'+String(p.i+1).padStart(2,"0")+'</span></div><div class="project-info"><small>'+esc(p.domain)+'</small><h3>'+esc(p.name)+'</h3><p>'+esc(p.mechanic)+'</p></div></button>').join('')+'</div></main>');
 $('#home').onclick=()=>castPage(home);$('#hear').onclick=()=>id==='tteum'?tteumGreeting():labSpeak("같이 만들어 줄래?");app.querySelectorAll('[data-cast-project]').forEach(btn=>btn.onclick=()=>projectIntro(btn.dataset.castProject,()=>castProjects(id)));
}
