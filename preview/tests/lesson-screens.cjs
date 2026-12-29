/* Real Chrome check of every lesson activity: layout problems, script errors, spoken-guide hand and offline reopening.
   node preview/tests/lesson-screens.cjs [--phone | --size=360x740] [--track=ko|en|num|seq|offline|pages|play|drag] [--shots=dir]
   Parts are independent, so they can run at the same time. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'../..'),chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json'};
const sizeArg=process.argv.find(a=>/^--size=\d+x\d+$/.test(a)),[W,H]=sizeArg?sizeArg.slice(7).split('x').map(Number):process.argv.includes('--phone')?[430,932]:[1180,820],only=process.argv.find(a=>a.startsWith('--track='))?.slice(8),shots=process.argv.find(a=>a.startsWith('--shots='))?.slice(8);
const server=http.createServer((req,res)=>{try{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root))throw Error();if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.statusCode=404;res.end();}});
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/preview/',profile=fs.mkdtempSync(path.join(os.tmpdir(),'jorl-screens-')),pause=ms=>new Promise(r=>setTimeout(r,ms));
 const p=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--mute-audio','--disable-background-networking','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true});let ws;
 try{
  let port;for(let i=0;i<100&&!port;i++){try{port=+fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];}catch{await pause(100);}}
  const target=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page');
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b;});
  let n=0;const waiting=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(waiting.has(m.id)){waiting.get(m.id)(m);waiting.delete(m.id);}};
  const call=(method,params={})=>new Promise((ok,no)=>{waiting.set(++n,m=>m.error?no(Error(m.error.message)):ok(m.result));ws.send(JSON.stringify({id:n,method,params}));});
  const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||expression);return r.result.value;};
  const load=async()=>{await call('Page.navigate',{url});for(let i=0;i<100;i++){await pause(100);if(await run('!!document.querySelector(".course-home")').catch(()=>false))return;}throw Error('app did not open');};
  await call('Runtime.enable');await call('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<1100});
  await load();await run('document.fonts.ready.then(()=>1)');
  const list=JSON.parse(await run('S.strict=false;S.age=4;JSON.stringify(COURSE_UNITS.filter(u=>'+(only?'u.track==="'+only+'"':'true')+').flatMap(u=>coursePhases(u).map((phase,i)=>[u.id,i,phase])))')),problems=[];
  const shoot=async name=>{if(!shots)return;fs.mkdirSync(shots,{recursive:true});const s=await call('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(path.join(shots,W+'x'+H+'-'+name+'.jpg'),Buffer.from(s.data,'base64'));};
  const measure=`(()=>{const bad=[],w=innerWidth;if(document.documentElement.scrollWidth>w+1)bad.push('page wider than screen');
   for(const el of app.querySelectorAll('button,h1,h2,p,strong,img,svg')){const r=el.getBoundingClientRect();if(!r.width||el.closest('.course-hand,[hidden]'))continue;const tag=el.tagName+(el.id?'#'+el.id:'')+' '+el.textContent.trim().slice(0,18);
    if(r.left<-1||r.right>w+1)bad.push('off screen: '+tag);if(el.tagName==='BUTTON'){if(Math.min(r.width,r.height)<43.5)bad.push('small target '+Math.round(r.width)+'x'+Math.round(r.height)+': '+tag);if(el.scrollWidth>el.clientWidth+2)bad.push('clipped: '+tag);}
    if(el.tagName==='IMG'&&el.complete&&!el.naturalWidth)bad.push('missing image: '+el.src);}
   // Separate blocks must not cover each other, rows must stay rows, centred friends must be centred.
   const blocks=[...app.querySelectorAll('button,h1,h2,p,.robot-board,.focus-code-strip,.course-objects,.mission-pattern-band,.discovery-basket,.discovery-goal,.writing-paper,.learning-object,.course-listener')].filter(e=>e.getBoundingClientRect().width&&!e.closest('details:not([open])')&&!e.closest('.course-hand,.world-stage')).map(e=>[e,e.getBoundingClientRect()]);
   blocks.forEach(([a,r],i)=>blocks.slice(i+1).forEach(([b,q])=>{if(a.contains(b)||b.contains(a)||a.closest('.bar')||b.closest('.bar'))return;const x=Math.min(r.right,q.right)-Math.max(r.left,q.left),y=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top),t=e=>(e.id||e.className||e.tagName)+' '+e.textContent.trim().slice(0,12);if(x>4&&y>4)bad.push('overlap: '+t(a)+' / '+t(b));else if(a.tagName==='BUTTON'&&b.tagName==='BUTTON'&&(x>4&&y>-3||y>4&&x>-3))bad.push('buttons touch: '+t(a)+' / '+t(b));}));
   for(const row of app.querySelectorAll('.mission-pattern-band'))if(new Set([...row.children].map(e=>Math.round(e.getBoundingClientRect().top/8))).size>1)bad.push('pattern row is broken');
   for(const e of app.querySelectorAll('.course-preview section>img,.course-result section>img')){const r=e.getBoundingClientRect(),q=e.parentElement.getBoundingClientRect();if(Math.abs(r.left+r.right-q.left-q.right)>4)bad.push('friend is off centre');}
   for(const e of app.querySelectorAll('.focus-task .robot-board,.world-stage .robot-board,.seq-v6 .grid')){const r=e.getBoundingClientRect();if(r.width<Math.min(innerWidth,innerHeight)*.4)bad.push('board too small: '+Math.round(r.width));if(Math.abs(r.width-r.height)>6)bad.push('board not square');}
   for(const e of app.querySelectorAll('.discovery-listener>img,.discovery-picture>img')){const r=e.getBoundingClientRect(),q=e.parentElement.getBoundingClientRect();if(r.height>q.height+2)bad.push('picture spills over text');}
   const page=app.querySelector('main'),task=[...app.querySelectorAll('.focus-main')].at(-1);if(task){let box=task,scrolls=false;while((box=box.parentElement)&&box!==document.body)if(/auto|scroll/.test(getComputedStyle(box).overflowY)&&box.scrollHeight>box.clientHeight+1)scrolls=true;const r=task.getBoundingClientRect();if(r.bottom>innerHeight+1&&!scrolls)bad.push('button unreachable: '+task.textContent);}
   return JSON.stringify(bad);})()`;
  const inspect=async name=>{await pause(60);for(const x of JSON.parse(await run(measure)))problems.push(name+' · '+x);};
  for(const track of ['ko','en','num','seq'].filter(t=>!only||t===only)){await run('courseHome("'+track+'")');await inspect('home '+track);await shoot('home-'+track);}
  if(!only||only==='pages'){
   const pages={start:'home()',preview:'coursePreview("ko-word-2")',explore:'exploreHome()',writing:'writingHome(()=>courseHome("ko"),"ko-vowel","ko")',adult:'adult();app.querySelectorAll("details").forEach(d=>d.open=true)',report:'S.courseCompleted={};S.courseRecords=[["ko-final-공","곰"],["ko-spell-umbrella","shoe"],["num-add-2-1","4"]].map(([u,m])=>({age:4,time:Date.now(),track:courseById(u).track,unit:u,title:courseById(u).title,results:[{unit:u,phase:"check",evidence:"assisted",tries:2,hints:1,answer:{missed:[m]}}]}));courseReport()',
    placement:'S.courseSessions={};S.courseRecords=[];placementStart("ko")',placed:'S.courseSessions={};placementStart("ko");ACTIVE_COURSE.session.results=[{unit:"ko-final-공",phase:"check",evidence:"assisted"}];placementFinish(ACTIVE_COURSE.session)',
    result:'S.courseSessions={};courseStart("num-more");ACTIVE_COURSE.session.queue.forEach((q,i)=>{if(i<ACTIVE_COURSE.session.queue.length)ACTIVE_COURSE.session.results[i]={unit:q.unit,phase:q.phase,tries:1,hints:0,evidence:"practice",answer:{}}});courseFinish(ACTIVE_COURSE.session)'};
   for(const [name,code] of Object.entries(pages)){await run(code+';0');await inspect('page '+name);await pause(500);
    for(let k=0;k<4;k++){const more=await run('(()=>{const m=[...app.querySelectorAll("*")].find(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+20&&e.clientHeight>innerHeight*.5);if(!m)return '+(k?'false':'true')+';m.scrollTop='+k+'*m.clientHeight*.92;return m.scrollTop>='+k+'*m.clientHeight*.5})()');if(!more)break;await pause(60);await shoot('page-'+name+'-'+k);}}
  }
  if(!only||only==='play'){
   // Coding is really played: every arrow is tapped, the friend walks, the next button appears.
   const solve=`(()=>{const c=[...app.querySelectorAll('.robot-cell')],n=Math.sqrt(c.length),f=k=>c.findIndex(e=>e.classList.contains(k)),goal=f('goal'),D={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]},q=[[f('start'),[]]],seen=new Set();while(q.length){const [at,w]=q.shift();if(at===goal)return JSON.stringify(w);if(seen.has(at))continue;seen.add(at);for(const k in D){const y=Math.floor(at/n)+D[k][0],x=at%n+D[k][1];if(x>=0&&x<n&&y>=0&&y<n&&!c[y*n+x].classList.contains('block'))q.push([y*n+x,[...w,k]]);}}return '[]';})()`;
   const wait=async code=>{for(let i=0;i<100;i++){if(await run(code))return true;await pause(100);}return false;};
   const code=async name=>{for(let i=0;i<10&&await run('!!app.querySelector("[data-focus-remove]")');i++)await run('$("#focusUndo").click()');
    const path=JSON.parse(await run(solve));if(!path.length)problems.push(name+' · no route');for(const d of path){await run('app.querySelector("[data-focus-dir='+d+']").click()');await inspect(name+' arrows');}await shoot('play-'+name+'-ready');
    await run('$("#focusCodeRun").click()');if(!await wait('!!app.querySelector("#focusCodeNext")'))problems.push(name+' · did not finish');await inspect(name+' finished');await shoot('play-'+name+'-done');};
   await run('startFocus("seq",()=>courseHome("seq"),{skipDemo:true,subjectOnly:true})');await inspect('quick seq');await code('quick1');await run('$("#focusCodeNext").click()');await code('quick2');
   for(const unit of ['seq-puddle','seq-debug']){await run('S.courseSessions={};courseStart("'+unit+'");ACTIVE_COURSE.session.position=0;courseRun(ACTIVE_COURSE.session)');await code(unit);}
   for(const t of ['ko','en','num']){await run('courseHome("'+t+'")');await run('startFocus("'+t+'",()=>courseHome("'+t+'"),{skipDemo:true,subjectOnly:true})');await inspect('quick '+t);await shoot('play-quick-'+t);}
   await run('openWorld("robot")');await run('app.querySelector("[data-robot-dir=right]").click()');await inspect('robot world');await shoot('play-robot');
   for(const i of [0,15]){await run('runLesson("seq",'+i+')');await pause(300);await inspect('seq game '+i);if(await run('!!app.querySelector("#next")'))await run('$("#next").click()');if(!await wait('!!app.querySelector(".seq-v6 .grid,.coding-grid")'))problems.push('seq game '+i+' · board did not open');await pause(300);await inspect('seq game board '+i);await shoot('play-seqgame'+i);}
  }
  const seen=new Set();
  for(const [unit,i,phase] of list){
   await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position='+i+';courseRun(ACTIVE_COURSE.session)');await inspect(unit+' '+phase);
   const hand=JSON.parse(await run('(()=>{const ok=courseNudgeShow(),h=app.querySelector(".course-hand")?.getBoundingClientRect();return JSON.stringify([ok,!!h&&h.left>-30&&h.left<innerWidth&&h.top>0&&h.top<innerHeight])})()'));
   if(!hand[0]||!hand[1])problems.push(unit+' '+phase+' · hand not visible');
   const kind=await run('courseById("'+unit+'").type')+'-'+phase+(['num-more','num-equal','num-ab','num-aab','seq-puddle','seq-debug'].includes(unit)?'-'+unit:'');if(!seen.has(kind)){seen.add(kind);await shoot(kind);}
   await run('courseNudgeHide()');
  }
  if(!only||only==='drag'){
   // Pieces are really dragged with the pointer; stories are turned to the last page.
   const mouse=(type,x,y)=>call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
   const at=async sel=>JSON.parse(await run('(()=>{const e=app.querySelector(\''+sel+'\');e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()'));
   for(const [unit,i] of [['ko-final-달',0],['ko-join-나',0],['ko-spell-bike',0],['ko-read-turtle-flower',1]]){
    await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position='+i+';courseRun(ACTIVE_COURSE.session)');
    for(let k=0;k<6&&!await run('!!$("#courseActivityNext")');k++){
     const want=await run('courseNudgeTarget(ACTIVE_COURSE.unit,"'+(i?'practice':'learn')+'")'),slot=await run('ACTIVE_COURSE.session.draft.placed.indexOf(null)');
     const to=await at('[data-drag-slot="'+slot+'"]'),from=await at(want);
     await mouse('mousePressed',...from);await mouse('mouseMoved',(from[0]+to[0])/2,(from[1]+to[1])/2);await mouse('mouseMoved',...to);if(!k)await shoot('drag-'+unit+'-moving');await mouse('mouseReleased',...to);await pause(350);
    }
    if(!await run('!!$("#courseActivityNext")'))problems.push(unit+' · dragging did not finish');await inspect(unit+' dragged');await pause(300);await shoot('drag-'+unit+'-done');
   }
   for(const id of await run('courseUnits("ko").filter(u=>u.type==="story").map(u=>u.id)')){await run('S.courseSessions={};S.courseSkills={};courseStart("'+id+'")');for(let p=0;p<6;p++){await pause(900);await inspect(id+' page '+(p+1));await shoot(id+'-'+(p+1));if(p<5)await run('$("#courseStoryTurn").click()');}}
   await run('S.courseSessions={};courseStart("ko-final-곰");ACTIVE_COURSE.session.position=1;courseRun(ACTIVE_COURSE.session);app.querySelector("[data-find-item]:not([aria-label=곰])").click()');await inspect('hidden letters');await shoot('find-missed');
   // Words light up in order while the recording plays.
   await run('S.courseSessions={};S.courseSkills={};courseStart("ko-story-ball")');const lit=[];for(let k=0;k<120&&!lit.includes(2);k++){await pause(80);const n=await run('[...app.querySelectorAll("[data-read-word]")].findIndex(e=>e.classList.contains("reading"))');if(n>=0&&lit.at(-1)!==n)lit.push(n);}
   if(lit.join()!=='0,1,2')problems.push('read-along order: '+lit);
   for(const mood of ['happy','puzzled','wave']){await run('courseBuddy("'+mood+'")');if(!await run('getComputedStyle($("#courseBuddy")).animationName.startsWith("buddy")'))problems.push('friend does not react: '+mood);}
  }
  // Second visit with the network gone.
  if(!only||only==='offline'){
  for(let i=0;i<150;i++){if(await run('caches.keys().then(async k=>k.length?(await (await caches.open(k[0])).keys()).length:0)')>150&&await run('!!navigator.serviceWorker.controller'))break;await pause(200);}
  server.closeAllConnections();await new Promise(r=>server.close(r));await load();
  const range=JSON.parse(await run('(async()=>{const f=characterAudio(courseGuideLine(COURSE_UNITS[0],"learn"),K),r=await fetch(f,{headers:{Range:"bytes=0-99"}});return JSON.stringify([r.status,(await r.arrayBuffer()).byteLength])})()'));
  if(range[0]!==206||range[1]!==100)problems.push('offline audio range reply '+range);
  await run('courseStart("ko-word-2")');await pause(300);await inspect('offline lesson');
  const played=await run('new Promise(r=>{const a=new Audio(characterAudio(COURSE_GUIDE.write,K));a.muted=true;a.onended=()=>r("ok");a.onerror=()=>r("error");a.play().catch(e=>r(String(e)));setTimeout(()=>r("timeout"),9000)})');if(played!=='ok')problems.push('offline audio: '+played);
  }
  problems.push(...errors.map(e=>'script error: '+e));
  console.log([...new Set(problems)].join('\n'));console.log((problems.length?'FAIL':'PASS')+': '+list.length+' activities at '+W+'×'+H+(only==='offline'?', offline reopening':', hand guidance'));process.exitCode=problems.length?1:0;
 }catch(e){console.error('FAIL: '+e.message);process.exitCode=1;}finally{ws?.close();server.close();const gone=new Promise(r=>p.once('exit',r));p.kill();await gone;await pause(500);
  // Only the throwaway profile created above.
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:300});}catch(e){console.log('Profile left at '+profile);}}
});
