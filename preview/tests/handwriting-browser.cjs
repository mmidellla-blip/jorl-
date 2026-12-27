/* Dependency-free Chromium smoke check. Uses an isolated profile and loopback server. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'../..'),chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.json':'application/json','.mp3':'audio/mpeg','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{let file;try{const url=new URL(req.url,'http://localhost'),rel=decodeURIComponent(url.pathname);file=path.resolve(root,'.'+rel);if(file!==root&&!file.startsWith(root+path.sep))throw Error();if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).on('error',()=>res.end()).pipe(res);}catch{res.statusCode=404;res.end('Not found');}});
server.listen(0,'127.0.0.1',async()=>{
 const port=server.address().port,profile=fs.mkdtempSync(path.join(os.tmpdir(),'jorl-writing-')),out=path.join(root,'tools/hybrid-film/local/writing-review');fs.mkdirSync(out,{recursive:true});
 const phone=process.argv.includes('--phone'),args=['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--autoplay-policy=no-user-gesture-required','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'];
 const p=spawn(chrome,args,{windowsHide:true});let stderr='',ws;
 p.stderr.on('data',x=>stderr+=x);p.on('error',e=>console.error(e.message));
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  let debugPort;for(let i=0;i<100;i++){try{debugPort=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);break;}catch{}await pause(100);}if(!debugPort)throw Error('Chrome did not start: '+stderr.slice(-400));
  const pages=await fetch('http://127.0.0.1:'+debugPort+'/json/list').then(r=>r.json()),target=pages.find(t=>t.type==='page');
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
  let id=0;const requests=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&requests.has(m.id)){const {resolve,reject}=requests.get(m.id);requests.delete(m.id);m.error?reject(Error(m.error.message)):resolve(m.result);}};
  const call=(method,params={})=>new Promise((resolve,reject)=>{requests.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  await call('Emulation.setDeviceMetricsOverride',{width:phone?430:1180,height:phone?932:820,deviceScaleFactor:1,mobile:phone});
  const story=process.argv.includes('--story'),course=process.argv.includes('--course');
  await call('Page.navigate',{url:'http://127.0.0.1:'+port+'/preview/tests/'+(course?'subject-curriculum.browser.html':story?'learning-path.browser.html':'handwriting.browser.html')});
  let result='';for(let i=0;i<150;i++){await pause(100);const r=await call('Runtime.evaluate',{expression:'document.querySelector("#result")?.textContent',returnByValue:true});result=r.result?.value||'';if(/^(PASS|FAIL):/.test(result))break;}
  console.log(result||'No browser result');if(!result.startsWith('PASS:'))process.exitCode=1;
  await call('Runtime.evaluate',{expression:'document.querySelector("#result").style.display="none"'});
  if(story&&process.argv.includes('--task'))await call('Runtime.evaluate',{expression:'document.querySelector("iframe").contentWindow.eval("S.learningSkills={};learningStart(0)")'});
  const missionArg=process.argv.find(arg=>/^--mission=[0-7]$/.test(arg)),mission=missionArg?Number(missionArg.split('=')[1]):null;
  if(story&&mission!==null)await call('Runtime.evaluate',{expression:'document.querySelector("iframe").contentWindow.eval('+JSON.stringify('S.learningSkills={};learningStart('+mission+');const session=S.learningSession;session.position=session.queue.findIndex(item=>item.kind==="mission");session.results=learningRecords().find(r=>r.chapter==='+mission+').results.slice(0,session.position);session.draft=null;learningRun(session)')+')'});
  if(story&&process.argv.includes('--check'))await call('Runtime.evaluate',{expression:'document.querySelector("iframe").contentWindow.eval("S.learningSkills={};learningStart(0);const checkSession=S.learningSession;checkSession.position=checkSession.queue.length-1;checkSession.results=learningRecords().find(r=>r.chapter===0).results.slice(0,checkSession.position);checkSession.draft=null;learningRun(checkSession)")'});
  const trackArg=process.argv.find(arg=>/^--track=(ko|en|num|seq)$/.test(arg));if(course&&trackArg)await call('Runtime.evaluate',{expression:'document.querySelector("iframe").contentWindow.eval('+JSON.stringify('courseHome('+JSON.stringify(trackArg.split('=')[1])+')')+')'});
  const screenshot=await call('Page.captureScreenshot',{format:'png'}),file=path.join(out,(course?'course-':'')+(trackArg?trackArg.split('=')[1]+'-':'')+(story?'story-':'')+(mission!==null?'mission-'+mission+'-':process.argv.includes('--check')?'check-':process.argv.includes('--task')?'task-':'')+(phone?'phone.png':'tablet.png'));fs.writeFileSync(file,Buffer.from(screenshot.data,'base64'));console.log('Screenshot: '+file);
 }catch(e){console.error(e.message);process.exitCode=1;}finally{ws?.close();p.kill();server.close();/* Isolated profile remains in the OS temp directory. */}
});
