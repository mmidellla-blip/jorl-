/* Real Chrome check of every lesson activity: layout problems, script errors, spoken-guide hand and offline reopening.
   node preview/tests/lesson-screens.cjs [--phone | --size=360x740] [--track=ko|en|num|seq|offline|pages|books|play|drag|skill|make|touch] [--shots=dir]
   Parts are independent, so they can run at the same time. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'../..'),chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json'};
const sizeArg=process.argv.find(a=>/^--size=\d+x\d+$/.test(a)),[W,H]=sizeArg?sizeArg.slice(7).split('x').map(Number):process.argv.includes('--phone')?[430,932]:[1180,820],only=process.argv.find(a=>a.startsWith('--track='))?.slice(8),shots=process.argv.find(a=>a.startsWith('--shots='))?.slice(8);
const server=http.createServer((req,res)=>{try{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root))throw Error();if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.statusCode=404;res.end();}});
server.listen(0,'127.0.0.1',async()=>{
 const remoteUrl=process.argv.find(a=>a.startsWith('--url='))?.slice(6);
 if(remoteUrl&&only==='offline'){console.error('Offline checks require the local server');server.close();process.exitCode=1;return;}
 const url=remoteUrl||'http://127.0.0.1:'+server.address().port+'/preview/',profile=fs.mkdtempSync(path.join(os.tmpdir(),'jorl-screens-')),pause=ms=>new Promise(r=>setTimeout(r,ms));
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
  const list=JSON.parse(await run('S.strict=false;S.age=4;JSON.stringify(COURSE_UNITS.filter(u=>'+(only?'u.track==="'+only+'"':'true')+').flatMap(u=>coursePhases(u).map((phase,i)=>[u.id,i,phase])))')),problems=[];let bookViews=0;
  const shoot=async name=>{if(!shots)return;fs.mkdirSync(shots,{recursive:true});const s=await call('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(path.join(shots,W+'x'+H+'-'+name+'.jpg'),Buffer.from(s.data,'base64'));};
  const measure=`(()=>{const bad=[],w=innerWidth;if(document.documentElement.scrollWidth>w+1)bad.push('page wider than screen');
   for(const el of app.querySelectorAll('button,h1,h2,p,strong,img,svg')){const r=el.getBoundingClientRect();if(!r.width||el.closest('.course-hand,[hidden]'))continue;const tag=el.tagName+(el.id?'#'+el.id:'')+' '+el.textContent.trim().slice(0,18);
    if(r.left<-1||r.right>w+1)bad.push('off screen: '+tag);if(el.tagName==='BUTTON'){if(Math.min(el.offsetWidth,el.offsetHeight)<43.5)bad.push('small target '+Math.round(r.width)+'x'+Math.round(r.height)+': '+tag);const scene=el.dataset.storyActor!=null&&el.closest('.story-scene');if(scene){el.getAnimations().forEach(a=>a.finish());const s=scene.getBoundingClientRect(),img=el.querySelector('img'),moves=img.getAnimations().filter(a=>a.animationName?.startsWith('idle-'));for(const at of [0,.25,.5,.75]){moves.forEach(a=>{a.pause();a.currentTime=a.effect.getTiming().duration*at;});const q=img.getBoundingClientRect();if(q.left<s.left||q.right>s.right||q.top<s.top||q.bottom>s.bottom)bad.push('leaves the scene: '+tag);}moves.forEach(a=>a.play());}else if(el.scrollWidth>el.clientWidth+2)bad.push('clipped: '+tag);}
    if(el.tagName==='IMG'&&el.complete&&!el.naturalWidth)bad.push('missing image: '+el.src);}
   for(const e of app.querySelectorAll('.book-spread')){const r=e.getBoundingClientRect(),art=e.querySelector('.book-illustration').getBoundingClientRect();if(Math.abs(r.width-r.height)>2)bad.push('book illustration is not square');if(Math.abs(art.width-r.width)>2||Math.abs(art.height-r.height)>2)bad.push('book illustration is clipped');}
   // Separate blocks must not cover each other, rows must stay rows, centred friends must be centred.
   const blocks=[...app.querySelectorAll('button,h1,h2,p,.book-spread,.focus-top,.shelf-pick,.course-task-actions,.robot-board,.focus-code-strip,.course-objects,.mission-pattern-band,.discovery-basket,.discovery-goal,.writing-paper,.learning-object,.course-listener,.make-basket,.make-number,.make-clock,.make-trace,.make-strip')].filter(e=>e.getBoundingClientRect().width&&!e.closest('details:not([open])')&&!e.closest('.course-hand,.world-stage')&&!(e.matches('.pop-balloon')&&(()=>{const s=e.parentElement.getBoundingClientRect(),q=e.getBoundingClientRect();return q.top<s.top||q.bottom>s.bottom;})())).map(e=>[e,e.getBoundingClientRect()]);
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
    garden:'S.courseStickers=[["cat",20,60],["rocket",50,30],["tree",80,70]].map(([w,x,y])=>({w,x,y})).concat([{w:"dog"},{w:"apple"}]);courseGarden()',gardenEmpty:'S.courseStickers=[];courseGarden()',
    refresh:'S.courseSessions={};S.courseSkills={};for(const u of ["num-teen-11","num-bond-3-1","num-clock-3"])courseObserve(courseById(u),{phase:"check",tries:3,hints:1},false,1);S.courseStickers=[{w:"cat"},{w:"dog"},{w:"bus"},{w:"fish"}];courseHome("num")',
    refreshDone:'S.courseSessions={};courseRefresh("num");ACTIVE_COURSE.session.results=ACTIVE_COURSE.session.queue.map(q=>({unit:q.unit,phase:"check",evidence:"independent-check",tries:1,hints:0}));courseRefreshFinish(ACTIVE_COURSE.session)',
    resultJump:'S.courseSessions={};S.courseRecords=[];S.courseCompleted={};S.courseStickers=[];for(const u of ["num-teen-11","num-teen-12","num-teen-13"]){S.courseSkills={};S.courseSessions={};courseStart(u);ACTIVE_COURSE.session.results=ACTIVE_COURSE.session.queue.map(q=>({unit:u,phase:q.phase,tries:1,hints:0,evidence:"independent-check",answer:{}}));courseFinish(ACTIVE_COURSE.session)}',
    result:'S.courseSessions={};courseStart("num-more");ACTIVE_COURSE.session.queue.forEach((q,i)=>{if(i<ACTIVE_COURSE.session.queue.length)ACTIVE_COURSE.session.results[i]={unit:q.unit,phase:q.phase,tries:1,hints:0,evidence:"practice",answer:{}}});courseFinish(ACTIVE_COURSE.session)'};
   Object.assign(pages,{shelf:'shelfOpen("ko")',shelfEnglish:'shelfOpen("en")',shelfReader:'shelfBook("ko",shelfBooks("ko")[0])',shelfChoice:'shelfBook("ko",shelfBooks("ko")[0]);for(let i=0;i<3;i++)$("#shelfNext").click()',shelfChosen:'$("[data-shelf-pick]").click()'});
   for(const [name,code] of Object.entries(pages)){await run(code+';0');await inspect('page '+name);await pause(500);
    for(let k=0;k<4;k++){const more=await run('(()=>{const m=[...app.querySelectorAll("*")].find(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+20&&e.clientHeight>innerHeight*.5);if(!m)return '+(k?'false':'true')+';m.scrollTop='+k+'*m.clientHeight*.92;return m.scrollTop>='+k+'*m.clientHeight*.5})()');if(!more)break;await pause(60);await shoot('page-'+name+'-'+k);}}
  }
  if(only==='books'){
   const books=JSON.parse(await run('JSON.stringify(SHELF_BOOKS)'));
   let spreads=0;
   for(const b of books){
    for(const file of b.artSheets){
     const image=await run('new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r(null);i.src='+JSON.stringify(file)+';})');
     if(!image||Math.abs(image[0]/image[1]-2/3)>.015||image[0]<1024)problems.push(b.id+' · sheet missing or below 512px per square scene');
    }
    for(const choice of b.pick)for(let page=0;page<8;page++){
     await run('S.courseLibrary={};libraryRemember('+JSON.stringify('book:ko:book-'+b.id)+',{kind:"book",track:"ko",book:'+JSON.stringify('book-'+b.id)+',edition:'+b.edition+',page:'+page+',chosen:'+JSON.stringify(choice)+'});shelfBook("ko",shelfBooks("ko").find(b=>b.id==='+JSON.stringify(b.id)+'));0');
     await inspect('book '+b.id+' '+choice+' '+page);spreads++;
     if(['egg','robot','train'].includes(b.id)&&[0,3,7].includes(page))await shoot('book-'+b.id+'-'+choice+'-'+page);
    }
   }
   await run('shelfEnd("ko",shelfBooks("ko")[0],"lion")');await inspect('book ending');await shoot('book-ending');
   bookViews=spreads;console.log('Checked '+spreads+' book spreads across 20 reading routes');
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
  // The new kinds are played to the end by following the hand, then the finished screen is measured.
  if(!only||only==='skill'){
   for(const unit of ['ko-syllable-가','ko-syllable-무','ko-pairs-cat','ko-dots-ㄱ','en-pairs-apple','en-dots-a','en-rhyme-1','en-espell-fish','num-pairs-2','num-dots-10','num-dots-20','num-teen-19','num-bond-10-5','num-clock-9','seq-loop-corner','seq-loop-three-blocks']){
    await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");0');
    for(let k=0;k<60&&!await run('!!app.querySelector("#courseActivityNext")');k++){
     const mid=await run('courseNudgeTarget(ACTIVE_COURSE.unit,"learn")');if(!await run('!!app.querySelector(`'+mid+'`)')){await pause(250);continue;}
     await run('app.querySelector(`'+mid+'`).click()');await inspect(unit+' step '+k);if(k===1)await shoot('skill-'+unit+'-mid');
    }
    if(!await run('!!app.querySelector("#courseActivityNext")'))problems.push(unit+' · did not finish');await pause(400);await inspect(unit+' finished');await shoot('skill-'+unit+'-done');
   }
   const off=await run('S.courseSessions={};courseStart("num-dots-5");app.querySelector("[data-dot-item=\\"0\\"]").click();(()=>{const s=app.querySelector(".dots-scene").getBoundingClientRect(),d=app.querySelector("[data-dot-item]").getBoundingClientRect(),p=app.querySelector(".dots-line polyline").getAttribute("points").split(",").map(Number);return Math.hypot(d.left+d.width/2-s.left-s.width*p[0]/100,d.top+d.height/2-s.top-s.height*p[1]/100)})()');if(off>6)problems.push('dots are off the line by '+off);
   // Balloons move, and a tap where a balloon is seen pops it.
   await run('S.courseSessions={};S.courseSkills={};courseStart("ko-syllable-나");0');const top=()=>run('app.querySelector("[data-pop-item]").getBoundingClientRect().top'),y0=await top();await pause(500);if(Math.abs(await top()-y0)<4)problems.push('balloons do not move');
   for(let k=0;k<60;k++){const p=JSON.parse(await run('(()=>{const s=app.querySelector(".pop-scene").getBoundingClientRect(),b=[...app.querySelectorAll("[data-pop-item]:not([disabled])")].filter(e=>e.textContent==="나").map(e=>e.getBoundingClientRect()).find(r=>r.top>s.top&&r.bottom<s.bottom);return JSON.stringify(b?[b.left+b.width/2,b.top+b.height/2]:null)})()'));if(!p){await pause(200);continue;}for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',buttons:type==='mousePressed'?1:0,clickCount:1});break;}
   await pause(100);if(await run('ACTIVE_COURSE.session.draft.found.length')!==1)problems.push('tapped balloon did not pop');
   // A sticker is really dragged in the garden.
   await run('S.courseStickers=[{w:"cat",x:30,y:60}];courseGarden();0');await pause(100);const c=JSON.parse(await run('(()=>{const r=app.querySelector("[data-garden-sticker]").getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()'));
   for(const [type,x,y] of [['mousePressed',c[0],c[1]],['mouseMoved',c[0]+40,c[1]-20],['mouseMoved',c[0]+90,c[1]-40],['mouseReleased',c[0]+90,c[1]-40]])await call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
   if(!(await run('S.courseStickers[0].x')>32))problems.push('sticker did not move');
  }
  // Every kind of made answer: a miss, the help, then the right answer; each screen is measured.
  if(!only||only==='make'){
   const [part,parts]=(process.argv.find(a=>a.startsWith('--part='))||'--part=1/1').slice(7).split('/').map(Number);let nth=0;
   await run(fs.readFileSync(path.join(root,'preview/tests/make-steps.js'),'utf8'));
   for(const unit of ['ko-syllable-가','ko-syllable-무','ko-final-공','ko-final-달','ko-spell-bike','ko-spell-turtle','ko-vocab-butterfly','ko-pairs-snail','ko-symbol-ㄷ','ko-dots-ㅏ','ko-read-turtle-flower','ko-story-rain','ko-story-apple','en-letter-g','en-espell-milk','en-vocab-duck','num-count-10','num-count-1','num-add-6-3','num-sub-9-5','num-bond-10-5','num-teen-19','num-clock-10','num-dots-20','num-dots-5','num-aab','num-abc','num-add-9-9','num-shape-house','num-shape-rocket','num-shape-train','num-length-1','num-length-6','en-story-hat','en-make-i-see-an-apple','en-make-the-big-bear','num-amount-9','num-aaab','num-deal-10-5','num-deal-12-3','num-basket-3','ko-name-rainbow','ko-first-달','ko-riddle-1','ko-riddle-9','en-color-red','en-color-black','num-ten-2','num-ten-9','num-neighbor-19','num-tally-3','num-tally-6','seq-rule-secret-1','seq-rule-secret-6','seq-rule-snack-three','seq-rule-weather-three','seq-fix-wide-up','en-phrase-4-duck','en-phrase-1-star','seq-loop-snake','seq-maze-cave','seq-puddle','seq-wide-puddle','seq-loop-three-blocks','seq-loop-corner','ko-same-final-1','ko-same-final-8','ko-chain-1','ko-chain-9','ko-chain-5','ko-kind-1','ko-kind-4','en-gap-first-3','en-gap-vowel-1','en-gap-last-2','num-line-1','num-line-8','num-day-1','num-day-6','num-coin-1','num-coin-4','num-coin-8','num-weight-1','num-weight-5','seq-meet-1','seq-meet-8','seq-back-1','seq-back-6','seq-back-4'])if(nth++%parts===part-1){
    for(const phase of JSON.parse(await run('JSON.stringify(coursePhases(courseById("'+unit+'")).filter(p=>makeQuestion(courseById("'+unit+'"),p)))'))){const steps=JSON.parse(await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position=coursePhases(ACTIVE_COURSE.unit).indexOf("'+phase+'");courseRun(ACTIVE_COURSE.session);JSON.stringify(makeSteps(ACTIVE_COURSE.unit,"'+phase+'"))'));
    await inspect('make '+unit);await shoot('make-'+unit+'-0'+(phase==='learn'?'-learn':''));await run('$("#courseActivityHelp").click()');await inspect('make '+unit+' help');await shoot('make-'+unit+'-1help');
    for(const [k,v] of steps){const sel=k==='#'?'#'+v:'[data-'+k+'="'+v+'"]';if(!await run('(()=>{const b=app.querySelector(`'+sel+'`);if(!b||b.disabled)return false;b.click();return true})()'))problems.push(unit+' · cannot touch '+sel);await inspect('make '+unit+' '+sel);}
    if(!await run('!!app.querySelector("#courseActivityNext")'))problems.push(unit+' · did not finish');await pause(350);await inspect('make '+unit+' finished');await shoot('make-'+unit+'-2done'+(phase==='learn'?'-learn':''));}
   }
   // The short hand is really turned with the pointer.
   await run('S.courseSessions={};S.courseSkills={};courseStart("num-clock-3");ACTIVE_COURSE.session.position=1;courseRun(ACTIVE_COURSE.session);0');const f=JSON.parse(await run('(()=>{const r=$("#makeClock").getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2,r.width])})()'));
   for(const [type,x,y] of [['mousePressed',f[0],f[1]-f[2]*.3],['mouseMoved',f[0]+f[2]*.2,f[1]-f[2]*.2],['mouseMoved',f[0]+f[2]*.3,f[1]],['mouseReleased',f[0]+f[2]*.3,f[1]]])await call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
   if(await run('ACTIVE_COURSE.session.draft.value')!==3)problems.push('clock hand did not follow the pointer');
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
  // Real finger touches, a little clumsy: written strokes that stop short, pieces dragged by hand, the page not scrolling away.
  if(only==='touch'){
   const [part,parts]=(process.argv.find(a=>a.startsWith('--part='))||'--part=1/1').slice(7).split('/').map(Number),mine=(_,i)=>i%parts===part-1;await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
   const finger=async pts=>{const at=([x,y])=>[{x,y,id:1,radiusX:12,radiusY:12}];await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(pts[0])});for(const q of pts.slice(1))await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(q)});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
   const board='(()=>{const b=$("#writingBoard");b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect(),s=Math.min(r.width,r.height);return JSON.stringify({x:r.left+(r.width-s)/2,y:r.top+(r.height-s)/2,s})})()';
   const letters=JSON.parse(await run('JSON.stringify(COURSE_UNITS.filter(u=>coursePhases(u).includes("write")).map(u=>u.id))')).filter(mine);let written=0,dragged=0;
   for(const unit of letters){
    await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position=coursePhases(ACTIVE_COURSE.unit).indexOf("write");courseRun(ACTIVE_COURSE.session)');await pause(60);
    const strokes=JSON.parse(await run('(()=>{const u=ACTIVE_COURSE.unit,c=u.chapter!=null?LEARNING_CHAPTERS[u.chapter].trace:[];return JSON.stringify(writingGuide(u.group||c[0],u.letter||c[1]).map(writingSamples))})()')),state=()=>run('$("#writingProgress").textContent.split(" · ")[0]');
    for(const [k,line] of strokes.entries()){
     const b=JSON.parse(await run(board)),to=(l,off=0)=>l.filter((_,i)=>i%3===0||i===l.length-1).map(([x,y],i)=>[b.x+(x+(i%2?off:-off))*b.s/100,b.y+(y+off/2)*b.s/100]),end=line.at(-1),cut=line.findIndex((p,i)=>line.slice(i).every(q=>Math.hypot(q[0]-end[0],q[1]-end[1])<9));
     if(line.length>14&&cut>6){const before=await state();await finger(to(line.slice(0,cut),1.2));if(await state()!==before)problems.push(unit+' · stroke '+(k+1)+' finished although it stopped short');if(k===0&&written<3)await shoot('touch-short-'+unit);await finger(to(line.slice(Math.max(0,cut-2)),1.2));}
     else await finger(to(line));
    }
    if(await run('$("#writingDone").disabled'))problems.push(unit+' · cannot be written by finger');if(written<3)await shoot('touch-written-'+unit);
    await run('$("#writingDone").click()');written++;
   }
   // One lesson of every kind: the pieces are dragged into place by finger.
   const kinds=JSON.parse(await run('(()=>{const seen={};for(const u of COURSE_UNITS)for(const p of coursePhases(u)){const q=makeQuestion(u,p);if(q&&q.kind==="slots"&&!seen[q.type])seen[q.type]=[u.id,p];}return JSON.stringify(Object.entries(seen))})()')).filter(mine);
   for(const [type,[unit,phase]] of kinds){
    const order=JSON.parse(await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position=coursePhases(ACTIVE_COURSE.unit).indexOf("'+phase+'");courseRun(ACTIVE_COURSE.session);JSON.stringify(MAKE_SOLVED.slots(makeQuestion(ACTIVE_COURSE.unit,"'+phase+'")))'));await pause(120);
    for(const [slot,tile] of order.entries()){
     const [a,z]=JSON.parse(await run('(()=>{const t=app.querySelector(`[data-drag-tile="'+tile+'"]`),s=app.querySelector(`[data-drag-slot="'+slot+'"]`);t.scrollIntoView({block:"nearest"});const c=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};return JSON.stringify([c(t),c(s)])})()'));
     if(z[1]<0||z[1]>H){problems.push(type+' '+unit+' · piece and place are not on the screen together');await run('app.querySelector(`[data-drag-tile="'+tile+'"]`).click()');continue;}
     await finger([a,...[1,2,3,4,5,6].map(i=>[a[0]+(z[0]-a[0])*i/6+(i<6?4:0),a[1]+(z[1]-a[1])*i/6])]);await pause(30);dragged++;
     if(!await run('!!app.querySelector("#courseActivityNext")||!!app.querySelector(`[data-drag-slot="'+slot+'"].filled`)'))problems.push(type+' '+unit+' · piece '+tile+' did not stay in place '+slot);
     await pause(310);
    }
    if(!await run('!!app.querySelector("#courseActivityNext")')){problems.push(type+' '+unit+' · did not finish by dragging');await shoot('touch-fail-'+unit);}
   }
   // Colouring: a dot is not a finished letter.
   await run('trace({sub:"ko",done(){window.__traceDone=1}},[{text:"가",say:[["가",K]]}])');await pause(700);
   const sq=JSON.parse(await run('(()=>{const r=$("#ink").getBoundingClientRect();return JSON.stringify([r.left,r.top,r.width,r.height])})()')),dot=(x,y)=>[sq[0]+x*sq[2],sq[1]+y*sq[3]];
   await finger([dot(.3,.4),dot(.31,.4)]);await run('$("#done").click()');if(await run('!!app.querySelector(".over")'))problems.push('colouring · one dot counts as finished');await shoot('touch-colour');
   for(let y=.08;y<.95;y+=.06)await finger([dot(.05,y),dot(.5,y),dot(.95,y)]);await run('$("#done").click()');if(!await run('!!app.querySelector(".over")'))problems.push('colouring · a coloured letter cannot be finished');
   console.log(JSON.stringify({written,dragged,kinds:kinds.length}));
  }
  if(!only||only==='offline'){
  for(let i=0;i<150;i++){if(await run('caches.keys().then(async k=>k.length?(await (await caches.open(k[0])).keys()).length:0)')>150&&await run('!!navigator.serviceWorker.controller'))break;await pause(200);}
  await run('libraryRemember("book:ko:book-egg",{kind:"book",track:"ko",book:"book-egg",edition:STORY_EDITION,page:4,chosen:"rabbit"});0');
  server.closeAllConnections();await new Promise(r=>server.close(r));await load();
  const range=JSON.parse(await run('(async()=>{const f=characterAudio(courseGuideLine(COURSE_UNITS[0],"learn"),K),r=await fetch(f,{headers:{Range:"bytes=0-99"}});return JSON.stringify([r.status,(await r.arrayBuffer()).byteLength])})()'));
  if(range[0]!==206||range[1]!==100)problems.push('offline audio range reply '+range);
  await run('courseStart("ko-word-2")');await pause(300);await inspect('offline lesson');
  const played=await run('new Promise(r=>{const a=new Audio(characterAudio(COURSE_GUIDE.write,K));a.muted=true;a.onended=()=>r("ok");a.onerror=()=>r("error");a.play().catch(e=>r(String(e)));setTimeout(()=>r("timeout"),9000)})');if(played!=='ok')problems.push('offline audio: '+played);
  await run('courseHome("ko");app.querySelector("[data-library-recent]").click()');await inspect('offline book resume');await shoot('offline-book');
  if(!await run('app.querySelector(".book-page")?.textContent==="5 / 8"&&app.querySelector(".read-text")?.textContent.includes("뾰족한")'))problems.push('offline book did not restore its page and choice');
  const offlineBooks=await run('(async()=>{const urls=[...new Set(SHELF_BOOKS.flatMap(b=>[...b.artSheets,...[...b.pages,...Object.values(b.branches).flat()].map(([t])=>characterAudio(t,K))]))];const bad=await Promise.all(urls.map(async u=>{try{if(!u)return "missing recording";const r=await fetch(u);return r.status===200&&(await r.arrayBuffer()).byteLength>3000?null:u;}catch{return u;}}));return {checked:urls.length,bad:bad.filter(Boolean)};})()');
  problems.push(...offlineBooks.bad.map(u=>'offline book asset: '+u));console.log('Checked '+offlineBooks.checked+' picture-book images and recordings with the server stopped');
  }
  problems.push(...errors.map(e=>'script error: '+e));
  console.log([...new Set(problems)].join('\n'));console.log((problems.length?'FAIL':'PASS')+': '+(only==='books'?bookViews+' book views':list.length+' activities')+' at '+W+'×'+H+(only==='offline'?', offline reopening':', hand guidance'));process.exitCode=problems.length?1:0;
 }catch(e){console.error('FAIL: '+e.message);process.exitCode=1;}finally{ws?.close();server.close();const gone=new Promise(r=>p.once('exit',r));p.kill();await gone;await pause(500);
  // Only the throwaway profile created above.
  const cleanupTarget=path.resolve(profile),tempRoot=path.resolve(os.tmpdir());
  if(path.dirname(cleanupTarget)!==tempRoot||!path.basename(cleanupTarget).startsWith('jorl-screens-'))throw Error('Refusing to remove an unexpected profile path');
  try{fs.rmSync(cleanupTarget,{recursive:true,force:true,maxRetries:10,retryDelay:300});}catch(e){console.log('Profile left at '+cleanupTarget);}}
});
