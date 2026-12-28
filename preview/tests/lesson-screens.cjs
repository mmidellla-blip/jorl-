/* Real Chrome check of every lesson activity: layout problems, script errors, spoken-guide hand and offline reopening.
   node preview/tests/lesson-screens.cjs [--phone] [--track=ko|en|num|seq|offline] [--shots=dir]
   Parts are independent, so they can run at the same time. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'../..'),chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json'};
const phone=process.argv.includes('--phone'),only=process.argv.find(a=>a.startsWith('--track='))?.slice(8),shots=process.argv.find(a=>a.startsWith('--shots='))?.slice(8);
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
  await call('Runtime.enable');await call('Emulation.setDeviceMetricsOverride',{width:phone?430:1180,height:phone?932:820,deviceScaleFactor:1,mobile:phone});
  await load();await run('document.fonts.ready.then(()=>1)');
  const list=JSON.parse(await run('S.strict=false;S.age=4;JSON.stringify(COURSE_UNITS.filter(u=>'+(only?'u.track==="'+only+'"':'true')+').flatMap(u=>coursePhases(u).map((phase,i)=>[u.id,i,phase])))')),problems=[];
  const shoot=async name=>{if(!shots)return;fs.mkdirSync(shots,{recursive:true});const s=await call('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(path.join(shots,(phone?'phone-':'tablet-')+name+'.jpg'),Buffer.from(s.data,'base64'));};
  const measure=`(()=>{const bad=[],w=innerWidth;if(document.documentElement.scrollWidth>w+1)bad.push('page wider than screen');
   for(const el of app.querySelectorAll('button,h1,h2,p,strong,img,svg')){const r=el.getBoundingClientRect();if(!r.width||el.closest('.course-hand,[hidden]'))continue;const tag=el.tagName+(el.id?'#'+el.id:'')+' '+el.textContent.trim().slice(0,18);
    if(r.left<-1||r.right>w+1)bad.push('off screen: '+tag);if(el.tagName==='BUTTON'){if(Math.min(r.width,r.height)<43.5)bad.push('small target '+Math.round(r.width)+'x'+Math.round(r.height)+': '+tag);if(el.scrollWidth>el.clientWidth+2)bad.push('clipped: '+tag);}
    if(el.tagName==='IMG'&&el.complete&&!el.naturalWidth)bad.push('missing image: '+el.src);}
   const page=app.querySelector('main'),task=[...app.querySelectorAll('.focus-main')].at(-1);if(task){let box=task,scrolls=false;while((box=box.parentElement)&&box!==document.body)if(/auto|scroll/.test(getComputedStyle(box).overflowY)&&box.scrollHeight>box.clientHeight+1)scrolls=true;const r=task.getBoundingClientRect();if(r.bottom>innerHeight+1&&!scrolls)bad.push('button unreachable: '+task.textContent);}
   return JSON.stringify(bad);})()`;
  const inspect=async name=>{await pause(60);for(const x of JSON.parse(await run(measure)))problems.push(name+' · '+x);};
  for(const track of ['ko','en','num','seq'].filter(t=>!only||t===only)){await run('courseHome("'+track+'")');await inspect('home '+track);await shoot('home-'+track);}
  const seen=new Set();
  for(const [unit,i,phase] of list){
   await run('S.courseSessions={};S.courseSkills={};courseStart("'+unit+'");ACTIVE_COURSE.session.position='+i+';courseRun(ACTIVE_COURSE.session)');await inspect(unit+' '+phase);
   const hand=JSON.parse(await run('(()=>{const ok=courseNudgeShow(),h=app.querySelector(".course-hand")?.getBoundingClientRect();return JSON.stringify([ok,!!h&&h.left>-30&&h.left<innerWidth&&h.top>0&&h.top<innerHeight])})()'));
   if(!hand[0]||!hand[1])problems.push(unit+' '+phase+' · hand not visible');
   const kind=await run('courseById("'+unit+'").type')+'-'+phase+(['num-more','num-equal','num-ab','num-aab','seq-puddle','seq-debug'].includes(unit)?'-'+unit:'');if(!seen.has(kind)){seen.add(kind);await shoot(kind);}
   await run('courseNudgeHide()');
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
  console.log([...new Set(problems)].join('\n'));console.log((problems.length?'FAIL':'PASS')+': '+list.length+' activities at '+(phone?'430×932':'1180×820')+(only==='offline'?', offline reopening':', hand guidance'));process.exitCode=problems.length?1:0;
 }catch(e){console.error('FAIL: '+e.message);process.exitCode=1;}finally{ws?.close();server.close();const gone=new Promise(r=>p.once('exit',r));p.kill();await gone;await pause(500);
  // Only the throwaway profile created above.
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:300});}catch(e){console.log('Profile left at '+profile);}}
});
