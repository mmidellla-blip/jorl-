const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const index=JSON.parse(fs.readFileSync(path.join(root,'voice/index.json'),'utf8'));
for(const f of Object.values(index))assert(fs.statSync(path.join(root,'voice',f)).size>0,'Missing recording '+f);
const preview=fs.readFileSync(path.join(root,'preview/app.js'),'utf8');
let spoken=[],timer=0;
const audio={preload:'',paused:true,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;}};
const ctx={window:{},K:'ko-KR',S:{voiceMode:'recorded',voiceRate:1},document:{getElementById:id=>id==='voicePlayer'?audio:null,querySelector:()=>null},setTimeout:()=>++timer,clearTimeout(){},speechSynthesis:{cancel(){},getVoices(){return[];},speak(s){spoken.push(s);}},SpeechSynthesisUtterance:class{constructor(t){this.text=t;}}};
ctx.window.speechSynthesis=ctx.speechSynthesis;vm.createContext(ctx);
vm.runInContext(preview.slice(preview.indexOf('let AV ='),preview.indexOf('function testSound()')),ctx);
ctx.index=index;vm.runInContext('indexAudio(index); say([["사과!",K]]);',ctx);
assert(audio.src.includes('../voice/'));assert(audio.src.endsWith('?v=20261226'));assert.equal(audio.muted,false);assert.equal(audio.volume,1);assert.equal(audio.playbackRate,1);
audio.onerror();assert.equal(spoken.length,1);assert.equal(spoken[0].text,'사과!');
vm.runInContext('say([["우와, 정말 잘했어!",K]],{forceRecorded:true});',ctx);assert(audio.src.includes('assets/voice/tteum-praise.mp3'));
vm.runInContext('stopSpeech();',ctx);assert.equal(audio.paused,true);assert.equal(audio.onended,null);
// Each film has prerecorded narration and replay repeats it; time updates do not double-play a cue.
const guided=fs.readFileSync(path.join(root,'preview/guided-play.js'),'utf8');
vm.runInContext(guided.slice(guided.indexOf('const FOCUS_FILMS='),guided.indexOf('function startFocus(')),ctx);
const schedules=vm.runInContext('FOCUS_FILM_SPEECH',ctx);
for(const cues of Object.values(schedules))for(const [,text,lang]of cues){ctx.text=text;ctx.lang=lang;const url=vm.runInContext('characterAudio(text,lang)||audioFile(text,lang)',ctx);assert(url,'Unrecorded film narration: '+text);if(url.startsWith('assets/'))assert(fs.existsSync(path.join(root,'preview',url.split('?')[0])));}
const video={currentTime:0,play(){return Promise.resolve();},pause(){}};const elements={'#focusFilm':video,'.movie-scene':{},'#demoReplay':{},'#demoNext':{},'.movie-caption':{textContent:''},'#filmProgress':{style:{}}};
ctx.$=s=>elements[s];ctx.focusShell=()=>{};ctx.DEMO_CAPTIONS={seq:['a','b','c']};ctx.esc=x=>x;ctx.ic=()=>'';ctx.I={next:''};ctx.cleanup=[];ctx.calls=[];
vm.runInContext('say=(parts)=>calls.push(parts); focusDemo({id:"seq",stage:"meadow",name:"코딩"},()=>{},()=>{});',ctx);
video.onplaying();assert.equal(ctx.calls.length,1);video.ontimeupdate();assert.equal(ctx.calls.length,1);
video.currentTime=6.4;video.ontimeupdate();assert.equal(ctx.calls.length,2);
elements['#demoReplay'].onclick();video.onplaying();assert.equal(ctx.calls.length,3);
ctx.cleanup[0]();assert.equal(video.ontimeupdate,null);
console.log('Audio files, recorded playback, device fallback, all five film narration tracks, replay and cleanup verified.');
