'use strict';
/* ================= 그림 도구 ================= */
const C = {INK:"#1B2F7D", RED:"#F2452D", YEL:"#FFC824", MINT:"#A9DED0", PINK:"#FFB7C3", GRN:"#2E9E78", BLUE:"#6C9BF2", SKIN:"#FFD3AC", W:"#fff", GLASS:"#E4F5FA"};
const g = (s, x=0, y=0, k=1, r=0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const el = (x, y, rx, ry, f, r=0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`;
const ci = (x, y, r, f) => el(x, y, r, r, f);
const re = (x, y, w, h, f, r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const pa = (d, f="none", s="none", w=0) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (vb, inner, attr="") => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${attr}>${inner}</svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const eyes = (dx=6.5, y=-1, r=1.7) => ci(-dx, y, r, C.INK) + ci(dx, y, r, C.INK);
const rabbit = () => el(-7.5,-25,5.2,15,C.PINK,-9) + el(7.5,-25,5.2,15,C.PINK,9) + el(-7.5,-25,2.3,10,C.RED,-9) + el(7.5,-25,2.3,10,C.RED,9)
  + el(0,0,18,16,C.PINK) + eyes(7.5) + ci(-12,5,2.8,"#FF8FA3") + ci(12,5,2.8,"#FF8FA3") + el(0,3.4,2.2,1.6,C.RED) + pa("M0 5V7.5M-4 8Q-2 10.5 0 7.5Q2 10.5 4 8", "none", C.INK, 1);
const bear = () => ci(-13,-13,6.5,C.BLUE) + ci(13,-13,6.5,C.BLUE) + ci(-13,-13,3,C.PINK) + ci(13,-13,3,C.PINK) + el(0,0,19,17,C.BLUE) + eyes(8,-2)
  + el(0,6,8.5,6.5,C.W) + el(0,3,3,2.1,C.INK) + pa("M0 5V7.5M-3.2 8.4Q0 10.8 3.2 8.4", "none", C.INK, 1);
const duck = () => pa("M-3 -15Q-8 -24 -1 -23Q0 -27 4 -24Q8 -23 3 -15Z", C.YEL) + ci(0,0,17.5,C.YEL) + eyes(8,-3)
  + pa("M-10 5Q0 -3 10 5Q12 8 8 10Q0 13 -8 10Q-12 8 -10 5Z", C.RED) + pa("M-9 6.6Q0 9 9 6.6", "none", "#A82413", .9);
const shell = () => ci(0,0,14,C.YEL) + pa("M0 0C2 -3 6 -1 5 3C4 8 -4 8 -6 2C-8 -6 2 -11 8 -6C13 -2 12 7 7 10", "none", C.RED, 2.6);
const snail = () => pa("M19 -4L16.5 -15M24 -4L27 -14", "none", C.GRN, 1.7) + ci(16.5,-15.5,2,C.INK) + ci(27.2,-14.5,2,C.INK)
  + pa("M-25 16Q-18 9 -6 9H10Q14 9 14 2Q14 -6 21.5 -6Q29 -6 29 2Q29 16 17 16Z", C.GRN) + g(shell(), -4, -2) + ci(24,0,1.2,C.INK) + pa("M22 4.5Q25 6.5 27 3.6", "none", C.INK, .9);
function child() {
  let s;
  if (S.girl) s = pa("M-18 3Q-20 -19 0 -19Q20 -19 18 3L17 11H-17Z", C.INK) + el(0,1.5,14.5,14.5,C.SKIN) + pa("M-15 -1Q-12 -13 0 -13Q12 -13 15 -1Q8 -4 5 -8Q-2 -3 -15 -1Z", C.INK);
  else s = ci(-14.6,3.5,3.3,C.SKIN) + ci(14.6,3.5,3.3,C.SKIN) + pa("M-15.5 -1Q-17 -18.5 0 -18.5Q17 -18.5 15.5 -1Z", C.INK) + el(0,1.5,14.5,14.5,C.SKIN)
    + pa("M-14.6 -3Q-12 -13 0 -13Q12 -13 14.6 -3Q12 -8.5 8 -6.5Q5 -10 1 -7Q-3 -10.5 -7 -7Q-11 -9 -14.6 -3Z", C.INK);
  s += eyes(6,3,1.6) + ci(-9.5,7.5,2.4,"#FF9F8C") + ci(9.5,7.5,2.4,"#FF9F8C") + pa("M-3.5 8.5Q0 11.8 3.5 8.5", "none", C.INK, 1.1);
  if (S.girl) s += pa("M-18 -10Q-17 -26 0 -26Q17 -26 18 -10Q0 -15 -18 -10Z", C.YEL) + ci(0,-26,3,C.RED);
  else s += pa("M-16 -9Q-16 -25 0 -25Q16 -25 16 -9Q0 -13.5 -16 -9Z", C.BLUE) + pa("M-2 -12.3Q10 -15 16 -9.5Q23 -9.5 25.5 -6Q14 -6.5 3 -8.5Z", C.INK) + ci(0,-25,1.8,C.YEL);
  return s;
}
const carrot = () => g(pa("M0 -4Q13 -4 24 0Q13 4 0 4Q-3 0 0 -4Z", "#FF8A2A") + pa("M-1 0L-9 -5M-1 0L-10 0M-1 0L-9 5", "none", C.GRN, 2), -12, 0, 1.6, -35);
const wheel = (x, y, r=12) => ci(x,y,r,C.INK) + ci(x,y,r*.52,C.YEL) + ci(x,y,r*.18,C.INK);
let uid = 0;
function bus(who=[], driver=false) {   // 160 x 85, 오른쪽이 앞
  const id = "w" + (uid++);
  let s = pa("M8 0H138Q150 0 153 12L160 44V68Q160 74 154 74H6Q0 74 0 68V8Q0 0 8 0Z", C.RED) + re(0,50,160,6,C.YEL);
  for (let i = 0; i < 4; i++) {
    const x = 8 + i*29;
    s += `<clipPath id="${id}${i}"><rect x="${x}" y="10" width="25" height="30" rx="4"/></clipPath>` + re(x,10,25,30,C.GLASS,4);
    if (who[i]) s += `<g clip-path="url(#${id}${i})">${g(who[i], x+12.5, 29, .62)}</g>`;
  }
  s += pa("M126 10H138Q142 10 143.5 15L149 40H126Z", C.GLASS) + ci(155,62,3.4,C.YEL) + re(146,70,16,5,C.INK,2.5) + re(-2,70,14,5,C.INK,2.5);
  if (driver) s += g(child(), 137.5, 30.5, .46);
  return s + wheel(36,73) + wheel(122,73);
}
const VB = "-33 -43 66 66";
const PIC = {rabbit, bear, duck, snail, carrot, bus: () => g(bus(), -30, -26, .375)};
const FR = {rabbit:["토끼","rabbit"], bear:["곰","bear"], duck:["오리","duck"], snail:["달팽이","snail"]};
const I = {
  home:"M3 11.5L12 3l9 8.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", check:"M4 12.5l5 5L20 6.5", redo:"M20 12a8 8 0 1 1-2.8-6.1M20 3.5v5h-5",
  next:"M5 12h14M13 6l6 6-6 6", mic:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", spk:"M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6",
  play:"M7 4l13 8-13 8z", lock:"M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", stop:"M7 7h10v10H7z", x:"M6 6l12 12M18 6L6 18", arrow:"M5 12h14M12 5l7 7-7 7", back:"M19 12H5M11 6l-6 6 6 6"};
const ic = (d, fill) => svg("0 0 24 24", `<path d="${d}" fill="${fill ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`);

/* ================= 저장 ================= */
const KEY = "hakseupgi-preview-v1";
const DEF = {name:"", age:3, voiceMode:"recorded", voiceRate:1.12, voiceKo:"", voiceEn:"", missionDone:{}, creativeNotes:{}, labRecords:[], projectNotes:{}, studioWorks:[], studioNotes:{}, dayPlans:{}, comparisons:[], growthNotes:{}, missionEvents:[], lessonEvents:[], focusRecords:[], writingRecords:[], writingProgress:{}, learningSession:null, learningRecords:[], learningSkills:{}, learningPosition:{}, learningCompleted:{}, learningEvidenceVersion:0, courseSubject:"ko", courseSessions:{}, coursePositions:{}, courseCompleted:{}, courseRecords:[], coursePlacement:{}, courseStickers:[], coursePlay:{}, courseBooks:{}, courseLibrary:{}, courseSkills:{}, strict:true, done:{}, girl:false, timer:true, open:false, log:[], used:{}, allow:null, prog:{}, stk:[], weak:{}, limit:10, v:0};
const S = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {} const s = {}; for (const k in DEF) s[k] = o[k] != null ? o[k] : DEF[k]; s.prog = Object.assign({}, o.prog); s.rev = Object.assign({}, o.rev); if (s.v < 2) { s.v = 2; s.used = {}; s.allow = null; } return s; })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
// Select the applied character recordings once, including devices with an old TTS preference.
try { if (localStorage.getItem(KEY+'-voice-release') !== '20261226') { S.voiceMode='recorded'; S.voiceRate=1; save(); localStorage.setItem(KEY+'-voice-release','20261226'); } } catch(e) {}
const N = () => { const name = S.name || "친구", c = name.charCodeAt(name.length - 1); return name + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? "이" : ""); };
const log = (k, x) => { S.log.unshift({t: Date.now(), k, x}); S.log = S.log.slice(0, 200); save(); };
const DB = {
  db: null, mem: [],
  open() { return new Promise(r => { try { const q = indexedDB.open(KEY, 1); q.onupgradeneeded = () => q.result.createObjectStore("works", {keyPath:"id", autoIncrement:true}); q.onsuccess = () => { this.db = q.result; r(); }; q.onerror = () => r(); } catch (e) { r(); } }); },
  run(mode, fn) { return new Promise((res, rej) => { const t = this.db.transaction("works", mode), q = fn(t.objectStore("works")); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); },
  add(w) { if (!this.db) { w.id = Date.now(); this.mem.push(w); return Promise.resolve(); } return this.run("readwrite", s => s.add(w)); },
  put(w) { return this.db ? this.run("readwrite", s => s.put(w)) : Promise.resolve(); },
  all() { return this.db ? this.run("readonly", s => s.getAll()) : Promise.resolve(this.mem.slice()); },
  del(id) { if (!this.db) { this.mem = this.mem.filter(w => w.id !== id); return Promise.resolve(); } return this.run("readwrite", s => s.delete(id)); },
  clear() { this.mem = []; return this.db ? this.run("readwrite", s => s.clear()) : Promise.resolve(); }
};

/* ================= 소리와 말 ================= */
let AC;
function tone(f, d=.12, type="sine", v=.12, when=0) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    const o = AC.createOscillator(), gn = AC.createGain(), t = AC.currentTime + when;
    o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(gn).connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
const pop = () => tone(500 + Math.random()*260, .09, "triangle");
const yay = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .24, "triangle", .12, i*.11)); cheer(); };
function cheer() {
  const host = document.getElementById("app"); if (!host || host.querySelector(".cheer")) return;
  const pal = [rabbit, bear, duck][Math.random()*3 | 0], cols = [C.RED, C.YEL, C.BLUE, C.GRN, C.PINK];
  host.insertAdjacentHTML("beforeend", `<div class="cheer"><div class="pal">${mascotHtml(["rabbit","bear","duck"][Math.random()*3|0])}</div>${Array.from({length: 16}, (_, i) => `<i style="--x:${(Math.random()*90 + 5).toFixed(0)}vw;--r:${(Math.random()*720 - 360).toFixed(0)}deg;--d:${(Math.random()*.25).toFixed(2)}s;background:${cols[i % 5]}"></i>`).join("")}</div>`);
  const el = host.querySelector(".cheer"); setTimeout(() => { if (el.isConnected) el.remove(); }, 1400);
}
const boop = () => tone(196, .2, "sine", .1);
let AV = {}, AVP = {};
const vkey = t => String(t).replace(/[!?.,~]/g, "").trim().toLowerCase();
const audioKey = t => String(t).replace(/[“”‘’"'!?.,~]/g,"").replace(/\s+/g," ").trim().toLowerCase();
const indexAudio = j => { AV = j || {}; AVP={}; for(const [k,f] of Object.entries(AV)){const i=k.indexOf("|");if(i>0)AVP[k.slice(0,i)+"|"+audioKey(k.slice(i+1))] ||= f;} };
const loadAV = () => window.__AV ? Promise.resolve(indexAudio(window.__AV)) : fetch("../voice/index.json").then(r => r.ok?r.json():{}).then(indexAudio,()=>{});
const VOICE = {}, VID = {};
let sayTok=0, sayAu=null, utter=null, speechTimer=0, noticeTimer=0, lastSpeech=[], lastOptions={}, audioStatus="";
function player(){if(!sayAu){sayAu=document.getElementById("voicePlayer")||new Audio();sayAu.preload="metadata";}return sayAu;}
function soundStatus(message="", retry=false){
 audioStatus=message;clearTimeout(noticeTimer);
 const box=document.getElementById("soundNotice");if(!box)return;
 box.hidden=!message; const text=box.querySelector("span");if(text)text.textContent=message;
 const btn=box.querySelector("button");if(btn)btn.hidden=!retry;
 if(message)noticeTimer=setTimeout(()=>{box.hidden=true;},6500);
}
function stopSpeech(){sayTok++;clearTimeout(speechTimer);if(utter){try{speechSynthesis.cancel();}catch(e){}utter=null;}if(sayAu){try{sayAu.onended=sayAu.onerror=sayAu.onplaying=null;sayAu.pause();}catch(e){}}}
function voiceQuality(v){return (/natural|neural|premium|enhanced|siri|google/i.test(v.name)?10:0)+(v.localService?2:0)+(v.default?1:0);}
function deviceVoices(lang){try{return speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase())).sort((a,b)=>voiceQuality(b)-voiceQuality(a));}catch(e){return[];}}
function chosenVoice(lang){const list=deviceVoices(lang),saved=lang===K?S.voiceKo:S.voiceEn;return list.find(v=>v.voiceURI===saved)||list[0];}
function audioFile(t,l){return AV[l+"|"+t]||AVP[l+"|"+audioKey(t)]||null;}
/* Approved sample recordings. Keep these at their original pace, separate from legacy TTS. */
const CHARACTER_AUDIO={"안녕 나는 틈이야":"tteum-hello.mp3","우와 정말 잘했어":"tteum-praise.mp3","우리 다음 모험을 떠나볼까":"tteum-next.mp3","조각을 놓고 실제 경로를 시험해요":"project-bridge-intro.mp3","길을 바꿔서도 건널 수 있을까":"project-bridge-reflect.mp3","접시에 간식을 나누고 여러 묶음을 비교해요":"project-share-intro.mp3","같은 간식을 다른 방법으로 나눠 볼까":"project-share-reflect.mp3","주인공 장소 물건 결말을 조합해요":"project-story-intro.mp3","결말 하나를 바꾸면 어떻게 될까":"project-story-reflect.mp3","색과 사물의 조합을 설계하고 영어로 표현해요":"project-english-intro.mp3","다른 색 장난감을 소개해 볼까":"project-english-reflect.mp3","내 규칙을 정하고 다음 꽃을 예측해요":"project-pattern-intro.mp3","다른 규칙으로 새로운 정원을 꾸며 볼까":"project-pattern-reflect.mp3","부품을 배치하고 돌려서 상상 속 발명품을 설계해요":"project-invent-intro.mp3","새 부품을 붙이면 무엇이 달라질까":"project-invent-reflect.mp3","기둥 높이와 지붕을 맞춰 집을 시험해요":"project-shelter-intro.mp3","다른 높이의 집도 만들 수 있을까":"project-shelter-reflect.mp3","친구의 상황을 보고 마음과 도울 행동을 선택해요":"project-feelings-intro.mp3","친구가 어떤 마음인지 어떻게 알았을까":"project-feelings-reflect.mp3","별을 직접 이어서 한 가지 모양을 만들고 회전해요":"project-stars-intro.mp3","거꾸로 보면 다른 무엇처럼 보일까":"project-stars-reflect.mp3","자음과 모음 블록을 합쳐 소리와 글자를 발견해요":"project-letters-intro.mp3","같은 블록으로 또 어떤 소리를 만들까":"project-letters-reflect.mp3","영어 단서를 듣고 보물을 골라 원하는 장소에 놓아요":"project-treasure-intro.mp3","이번에는 내가 영어 단서를 만들어 볼까":"project-treasure-reflect.mp3","돛과 바람을 바꿔 모형 배의 결과를 비교해요":"project-wind-intro.mp3","어떤 것을 바꿨을 때 배가 더 멀리 갔을까":"project-wind-reflect.mp3"}
/* Lesson guidance is recorded once per subject friend; prefer the friend on screen. */
function guideAudio(t,l){const j=window.__GUIDE_AUDIO;if(l!==K||!j)return null;const key=audioKey(t),host=typeof courseTrack==='function'?courseTrack().host:'';for(const h of [host,'puru','bandi','pogae','iti']){const file=j.files[h+'|'+key];if(file)return 'assets/voice/guide/'+file+'?v='+j.release;}return null;}
function characterAudio(t,l){const guide=guideAudio(t,l);if(guide)return guide;const file=l===K&&CHARACTER_AUDIO[audioKey(t)];return file?"assets/voice/"+file+"?v=20261226":null;}
function tteumGreeting(options={}){say([["안녕! 나는 틈이야!",K]],{...options,forceRecorded:true});}
function tteumCelebrate(){say([["우와, 정말 잘했어!",K],["우리 다음 모험을 떠나볼까?",K]],{forceRecorded:true});}
function audioParts(parts,forceRecorded=false){
 return parts.flatMap(([raw,l])=>{const t=String(raw).trim();
   if(!t)return [];
   if(VOICE[vkey(t)]||characterAudio(t,l)||audioFile(t,l)||(!forceRecorded&&S.voiceMode==="device"))return [[t,l]];
   // Reuse original sentence recordings, especially the narration assembled at runtime.
   const fragments=t.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(x=>x.trim()).filter(Boolean)||[];
   return fragments.length>1&&fragments.some(x=>characterAudio(x,l)||audioFile(x,l))?fragments.map(x=>[x,l]):[[t,l]];
 });
}
function say(parts,options={}){
 if(typeof coursePraise==='function')parts=coursePraise(parts);
 stopSpeech(); soundStatus();const retryButton=document.querySelector("#app #hear");if(retryButton?.removeAttribute)retryButton.removeAttribute("data-audio-unavailable");lastSpeech=parts.slice();lastOptions=options;
 const queue=audioParts(parts,options.forceRecorded), tok=sayTok;let i=0, failed=false;
 const next=()=>{if(tok!==sayTok)return;if(i>=queue.length){if(failed){if(options.test)soundStatus("음성 테스트 중 일부 재생에 실패했어요.",true);else {const b=document.querySelector("#app #hear");if(b){b.setAttribute("data-audio-unavailable","true");b.setAttribute("title","다시 듣기 버튼으로 음성을 재시도할 수 있어요.");}}}else if(options.test)soundStatus("재생이 완료됐어요. 소리가 안 들렸다면 음량과 무음 모드를 확인해 주세요.",true);return;}
   const [t,l]=queue[i++],own=VOICE[vkey(t)],cast=characterAudio(t,l),f=audioFile(t,l),u=own||cast||(f?"../voice/"+f+"?v=20261226":null),device=chosenVoice(l),prefDevice=!options.forceRecorded&&S.voiceMode==="device"&&!own&&!cast;
   const speed=Math.min(1.3,Math.max(.85,Number(S.voiceRate)||1.12));let finished=false,triedAudio=false,triedDevice=false;
   const done=()=>{if(finished||tok!==sayTok)return;finished=true;clearTimeout(speechTimer);utter=null;next();};
   const fail=()=>{if(finished||tok!==sayTok)return;failed=true;done();};
   const speakDevice=()=>{if(finished||tok!==sayTok)return;if(triedDevice){fail();return;}triedDevice=true;
     try{if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")throw Error("No voice");
       const x=utter=new SpeechSynthesisUtterance(t);x.lang=l;if(device)x.voice=device;x.rate=speed;x.pitch=1;
       x.onstart=()=>{if(tok===sayTok){clearTimeout(speechTimer);speechTimer=setTimeout(()=>{if(tok===sayTok&&!finished){x.onend=x.onerror=x.onstart=null;try{speechSynthesis.cancel();}catch(e){}if(u&&!triedAudio)playAudio();else fail();}},Math.max(6000,t.length*220+4000));}};
       x.onend=done;x.onerror=()=>{if(tok!==sayTok||finished)return;clearTimeout(speechTimer);utter=null;if(u&&!triedAudio)playAudio();else fail();};
       speechTimer=setTimeout(()=>{if(tok!==sayTok||finished)return;utter=null;x.onend=x.onerror=x.onstart=null;try{speechSynthesis.cancel();}catch(e){}if(u&&!triedAudio)playAudio();else fail();},3500);
       speechSynthesis.speak(x);
     }catch(e){clearTimeout(speechTimer);utter=null;if(u&&!triedAudio)playAudio();else fail();}
   };
   const playAudio=()=>{if(finished||tok!==sayTok)return;if(!u||triedAudio){speakDevice();return;}triedAudio=true;
     const au=player();let handled=false;
     const bad=()=>{if(handled||finished||tok!==sayTok)return;handled=true;clearTimeout(speechTimer);au.onended=au.onerror=au.onplaying=null;try{au.pause();}catch(e){}if(!triedDevice)speakDevice();else fail();};
     try{au.onended=()=>{if(!handled){handled=true;done();}};au.onerror=bad;
       au.onplaying=()=>{if(tok!==sayTok)return;clearTimeout(speechTimer);speechTimer=setTimeout(bad,Math.max(10000,((Number.isFinite(au.duration)?au.duration:0)+5)*1000,t.length*220+4000));if(!failed&&options.test)soundStatus("재생 중 · 들리는지 확인해 주세요.");};
       au.src=u;au.volume=1;au.muted=false;try{au.playbackRate=(own||cast)?Math.min(1.3,Math.max(.75,Number(options.recordedRate)||1)):speed;if("preservesPitch" in au)au.preservesPitch=true;}catch(e){}
       speechTimer=setTimeout(bad,8000);const play=au.play();if(play&&play.catch)play.catch(bad);
     }catch(e){bad();}
   };
   if(prefDevice)speakDevice();else if(u)playAudio();else speakDevice();
 }; next();
}
function testSound(){tteumGreeting({test:true});}
try{speechSynthesis.getVoices();}catch(e){}
const loadVoice = () => DB.all().then(all => all.filter(w => w.kind === "voice").forEach(w => { try { VOICE[w.key] = URL.createObjectURL(w.audio); VID[w.key] = w.id; } catch (e) {} }), () => {});
function weakUp(sub, key, missed) {   // 자주 틀리는 것을 적어 둔다 (한 번에 맞히면 줄어든다)
  if (key == null || !sub) return; const w = S.weak[sub] = S.weak[sub] || {};
  if (missed) w[key] = Math.min(3, (w[key] || 0) + 1); else if (w[key] && --w[key] <= 0) delete w[key];
  save();
}

/* ================= 화면 틀 ================= */
const app = document.getElementById("app");
const soundRetry=document.querySelector("#soundNotice button");if(soundRetry)soundRetry.onclick=()=>lastSpeech.length?say(lastSpeech,lastOptions):testSound();
const soundDismiss=document.querySelector("#soundNotice .sound-dismiss");if(soundDismiss)soundDismiss.onclick=()=>soundStatus();
let playing = false, cleanup = [];
const $ = s => app.querySelector(s);
function show(html, isGame) {
  cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = [];
  stopSpeech();soundStatus();lastSpeech=[];
  playing = !!isGame; const oldScroll=app.querySelector("[data-stable-scroll]"),oldKey=oldScroll?.dataset.stableScroll,oldTop=oldScroll?.scrollTop; app.innerHTML = html; const newScroll=app.querySelector("[data-stable-scroll]");if(oldKey&&newScroll?.dataset.stableScroll===oldKey)newScroll.scrollTop=oldTop;
  const labels={home:"뒤로 가기",hear:"다시 듣기",next:"다음",new:"다시 시작",done:"완료",go:"시작",tomap:"놀이 목록",byehome:"첫 화면",cont:"추천 놀이 시작",close:"닫기",del:"삭제"};
  for (const [id,label] of Object.entries(labels)) { const el=app.querySelector("button#"+id); if (el && !el.getAttribute("aria-label")) el.setAttribute("aria-label",label); }
}
function fit(wrap, sq) {
  const f = () => { const r = wrap.getBoundingClientRect(), s = Math.max(60, Math.floor(Math.min(r.width - Math.max(24, r.width*.05), r.height - 14))); sq.style.width = sq.style.height = s + "px"; };
  f(); const ro = new ResizeObserver(f); ro.observe(wrap); cleanup.push(() => ro.disconnect());
}
const at = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*1000/r.width, (e.clientY - r.top)*1000/r.height]; };
function hold(btn, ms, cb) {
  let t; const up = () => { clearTimeout(t); btn.classList.remove("holding"); };
  btn.classList.add("hold"); btn.style.setProperty("--ms", ms + "ms");
  btn.addEventListener("pointerdown", e => { e.preventDefault(); btn.classList.add("holding"); t = setTimeout(() => { up(); cb(); }, ms); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(n => btn.addEventListener(n, up));
}
function strokes(cv, ctx, opt) {   // 손가락 여러 개로도 그리기
  const last = new Map();
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    const p = at(cv, e); if (opt.down && opt.down(p, e) === false) return;
    last.set(e.pointerId, p); ctx.beginPath(); ctx.arc(p[0], p[1], ctx.lineWidth/2, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
  });
  cv.addEventListener("pointermove", e => {
    const a = last.get(e.pointerId); if (!a) return;
    const p = at(cv, e); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last.set(e.pointerId, p);
  });
  const up = e => { if (last.delete(e.pointerId) && opt.up) opt.up(); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}

/* ================= 하루 놀이 시간 ================= */
const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth()+1) + "-" + d.getDate(); };
const overTime = () => S.limit > 0 && (S.used[today()] || 0) >= (S.allow && S.allow.d === today() ? S.allow.s : S.limit*60);   // 놀이 도중에는 끊지 않고, 한 놀이가 끝난 뒤에만 확인한다
setInterval(() => {
  if (!playing || document.hidden || app.querySelector(".bye")) return;
  const d = today(); S.used = {[d]: (S.used[d] || 0) + 5}; save();
}, 5000);
function bye() {
  if (app.querySelector(".bye")) return;
  try { speechSynthesis.cancel(); } catch (e) {}
  app.insertAdjacentHTML("beforeend", `<div class="over night bye"><div style="width:min(46vmin,40vh);height:min(34vmin,30vh)">${svg("-34 -24 72 46", snail() + `<text x="2" y="-10" font-family="Big" font-size="9" fill="#fff">z z</text>`)}</div>
    <p>오늘은 여기까지!<br>내일 또 만나</p><div class="row"><button class="rb big yel" id="byehome">${ic(I.home, 1)}</button></div>
    <button class="danger" id="more" style="border-color:#fff;color:#fff;background:none">어른이 꾹 누르면 5분 더</button></div>`);
  say([["오늘은 여기까지! 내일 또 만나.", "ko-KR"]]);
  $("#byehome").onclick = home;
  hold($("#more"), 2000, () => { S.allow = {d: today(), s: (S.used[today()] || 0) + 300}; save(); app.querySelector(".bye").remove(); });
}

/* ================= 모양, 조각, 길 ================= */
const SHAPES = [
  {ko:"동그라미", en:"a circle", d:(c,x,y,s) => { c.beginPath(); c.arc(x,y,s,0,7); c.fill(); }},
  {ko:"세모", en:"a triangle", d:(c,x,y,s) => { c.beginPath(); c.moveTo(x,y-s); c.lineTo(x+s*1.1,y+s*.85); c.lineTo(x-s*1.1,y+s*.85); c.closePath(); c.fill(); }},
  {ko:"네모", en:"a square", d:(c,x,y,s) => { c.beginPath(); c.roundRect(x-s*.9,y-s*.9,s*1.8,s*1.8,s*.12); c.fill(); }},
  {ko:"반달", en:"a half moon", d:(c,x,y,s) => { c.beginPath(); c.arc(x,y+s*.4,s*1.1,Math.PI,0); c.closePath(); c.fill(); }},
  {ko:"물결", en:"a wavy line", d:(c,x,y,s) => { c.lineWidth = s*.22; c.lineCap = "round"; for (const dy of [-.5, .05, .6]) { c.beginPath(); c.moveTo(x-s*1.2,y+s*dy); c.bezierCurveTo(x-s*.6,y+s*(dy-.5), x-s*.2,y+s*(dy+.5), x,y+s*dy); c.bezierCurveTo(x+s*.2,y+s*(dy-.5), x+s*.6,y+s*(dy+.5), x+s*1.2,y+s*dy); c.stroke(); } }}];
const INKS = [C.INK, C.RED, C.YEL, C.GRN, C.BLUE];
const STAR = "M0 -17L5 -6L17 -5L8 3L11 15L0 9L-11 15L-8 3L-17 -5L-5 -6Z";
const STK = [   // 붙이는 조각: ["c",x,y,r,색] 또는 ["p",길,채움,선,굵기]
  [["c",0,0,15,C.W], ["c",0,0,15.5,null,C.INK,2.4], ["c",2,2,7,C.INK], ["c",4.5,-.5,2.2,C.W]],
  [["c",0,0,17,C.INK], ["c",0,0,9,C.YEL], ["c",0,0,3,C.INK]],
  [["p","M0 -17V9H13","",C.INK,7]],
  [["p","M-13 15L0 -17L13 15Z",C.PINK]],
  [["p","M-14 -4Q0 16 14 -4","",C.RED,6]],
  [["p",STAR,C.YEL]]];
const opsSvg = ops => ops.map(o => o[0] === "c" ? `<circle cx="${o[1]}" cy="${o[2]}" r="${o[3]}" fill="${o[4] || "none"}" stroke="${o[5] || "none"}" stroke-width="${o[6] || 0}"/>` : pa(o[1], o[2] || "none", o[3] || "none", o[4] || 0)).join("");
function opsDraw(c, ops, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = "round";
  for (const o of ops) {
    const p = o[0] === "c" ? (() => { const q = new Path2D(); q.arc(o[1], o[2], o[3], 0, 7); return q; })() : new Path2D(o[1]);
    const [f, s, w] = o[0] === "c" ? [o[4], o[5], o[6]] : [o[2], o[3], o[4]];
    if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); }
  }
  c.restore();
}
/* ================= 낱말 그림 ================= */
const OR = "#FF8A2A", BR = "#8A5A33", PUR = "#8E5BD9";
Object.assign(PIC, {
  wheel: () => wheel(0, -10, 25),
  door: () => re(-19,-40,38,58,C.RED,5) + re(-15,-35,13,27,C.GLASS,2) + re(2,-35,13,27,C.GLASS,2) + re(-1,-40,2,58,C.INK) + ci(-5,2,1.9,C.YEL) + ci(5,2,1.9,C.YEL) + re(-24,18,48,4.5,C.INK,2),
  child: () => g(child(), 0, -4, 1.15),
  car: () => pa("M-29 2Q-29 -8 -21 -8L-13 -23Q-11 -27 -5 -27H8Q14 -27 17 -22L23 -8Q30 -7 30 2V9H-29Z", C.BLUE) + pa("M-10 -22H-1V-10H-16Z", C.GLASS) + pa("M3 -22H10Q12 -22 13 -20L18 -10H3Z", C.GLASS) + wheel(-14,9,7.5) + wheel(16,9,7.5),
  boat: () => re(-1.5,-38,3,32,C.INK) + pa("M3 -36L24 -9H3Z", C.YEL) + pa("M-3 -30L-19 -9H-3Z", C.BLUE) + pa("M-28 -5H28L20 10H-20Z", C.RED) + pa("M-30 15Q-22 10 -15 15Q-8 20 0 15Q8 10 15 15Q22 20 30 15", "none", C.BLUE, 3),
  cat: () => pa("M-18 -12L-16 -32L-3 -21Z", OR) + pa("M18 -12L16 -32L3 -21Z", OR) + el(0,-7,20,17,OR) + eyes(7.5,-10,1.9) + el(0,-3.5,2.4,1.7,C.PINK) + pa("M0 -2V0M-4 1Q-2 3.5 0 0Q2 3.5 4 1", "none", C.INK, 1.1) + pa("M-11 -3H-24M-11 0L-23 4M11 -3H24M11 0L23 4", "none", C.INK, .9),
  dog: () => el(0,-7,18,17,"#C98B5A") + el(-18,-6,6.5,13,BR,14) + el(18,-6,6.5,13,BR,-14) + eyes(7,-11,1.9) + el(0,1,9,7,C.W) + el(0,-2.5,3.2,2.3,C.INK) + pa("M0 0V3M-3.500 3.500Q0 6.500 3.500 3.500", "none", C.INK, 1.1) + el(0,8.5,2.6,3.6,C.RED),
  bird: () => pa("M-15 -9L-31 -16L-28 -1Z", "#4F7FE0") + el(0,-7,19,15,C.BLUE) + el(-5,-4,9.5,7,"#4F7FE0",-20) + ci(9,-13,2,C.INK) + pa("M17.500 -12L28 -8L17.500 -4Z", C.YEL) + pa("M-3 8V16M5 8V16", "none", C.INK, 1.8),
  fish: () => pa("M-17 -9L-31 -21V3Z", OR) + el(2,-9,21,13,OR) + ci(13,-12,2.2,C.INK) + pa("M-2 -15Q5 -9 -2 -3", "none", C.W, 1.8) + ci(27,-26,2.2,C.BLUE) + ci(31,-33,1.4,C.BLUE),
  bee: () => el(-5,-25,7.5,10,"#BFE3F2",-22) + el(7,-25,7.5,10,"#BFE3F2",22) + el(0,-7,17,13,C.YEL) + pa("M-6 -19V5M3 -19.500V5.500", "none", C.INK, 4.5) + ci(11,-10,1.8,C.INK) + pa("M-17 -7L-23 -7", "none", C.INK, 2.4) + pa("M10 -19Q12 -27 17 -27", "none", C.INK, 1.3),
  apple: () => pa("M0 -24Q0 -31 4 -33", "none", BR, 2.6) + el(8,-29,6.5,3.4,C.GRN,-28) + pa("M0 -22Q-20 -30 -20 -8Q-20 12 -8 12Q-3 12 0 10Q3 12 8 12Q20 12 20 -8Q20 -30 0 -22Z", C.RED) + el(-10,-12,3,6,"#FF8A7A",20),
  banana: () => pa("M-23 -20Q-16 12 20 6Q25 4 23 -1Q-3 3 -14 -24Q-19 -27 -23 -20Z", C.YEL) + pa("M-23 -20L-20 -27", "none", BR, 3.4) + pa("M-15 -12Q-6 2 12 2", "none", "#E0A800", 1.4),
  grape: () => pa("M0 -26V-33", "none", BR, 2.6) + el(8,-29,7,3.6,C.GRN,-20) + [[-11,-20],[0,-20],[11,-20],[-5.5,-10],[5.5,-10],[0,0]].map(([x, y]) => ci(x, y, 7, PUR) + ci(x - 2, y - 2, 1.8, "#B89BEA")).join(""),
  milk: () => pa("M-13 -22L-7 -33H7L13 -22Z", "#BFD3FA") + re(-13,-22,26,34,"#DCE7FD",2) + re(-13,-9,26,11,C.BLUE) + ci(0,-3.5,3.2,C.W) + re(-13,-22,26,3,"#BFD3FA"),
  egg: () => `<ellipse cx="0" cy="-9" rx="15" ry="19" fill="#FFD9A0" stroke="${BR}" stroke-width="2.4"/>` + el(-6,-17,3,5,C.W,20),
  house: () => re(-18,-12,36,26,C.YEL) + pa("M-25 -11L0 -35L25 -11Z", C.RED) + re(-6,0,11,14,C.INK,1.5) + re(8,-6,7,7,C.GLASS,1) + re(11,-33,5,10,C.INK),
  cup: () => pa("M12 -16Q25 -16 25 -7Q25 2 12 2", "none", C.BLUE, 4.5) + pa("M-15 -23H13V2Q13 11 4 11H-6Q-15 11 -15 2Z", C.BLUE) + re(-15,-23,28,5,"#4F7FE0") + pa("M-6 -30Q-2 -34 -6 -38M3 -30Q7 -34 3 -38", "none", "#9AA6CF", 1.6),
  book: () => re(-19,-30,38,40,C.GRN,3) + re(-19,-30,7,40,"#1F7F60",2) + re(-7,-21,20,4.5,C.W,2) + re(-7,-13,13,4.5,C.W,2),
  hat: () => pa("M-18 2Q-17 -26 0 -26Q17 -26 18 2Q0 -5 -18 2Z", C.RED) + ci(0,-26,4.5,C.YEL) + re(-25,-1,50,6,C.INK,3),
  shoe: () => pa("M-22 -16H-8L-2 -5Q14 -5 22 1Q27 3 27 8H-22Z", C.BLUE) + re(-23,7,51,6,C.INK,3) + pa("M-6 -9L1 -12M-3 -5L4 -8", "none", C.W, 1.8),
  umbrella: () => pa("M0 -8V10Q0 15.500 5 15.500Q10 15.500 9 10", "none", C.INK, 2.8) + pa("M-25 -6Q-23 -32 0 -32Q23 -32 25 -6Q17 -12 8.500 -6Q0 -12 -8.500 -6Q-17 -12 -25 -6Z", C.BLUE) + ci(0,-33,2,C.INK),
  ball: () => ci(0,-9,20,C.RED) + pa("M-18 -17Q0 -6 18 -17M-18 -1Q0 -12 18 -1", "none", C.W, 2.6),
  sun: () => [0,45,90,135,180,225,270,315].map(a => `<g transform="rotate(${a} 0 -9)">${pa("M0 -30V-37", "none", "#FFB300", 4.5)}</g>`).join("") + ci(0,-9,15,C.YEL) + eyes(5,-11,1.5) + pa("M-4 -5Q0 -1.500 4 -5", "none", C.INK, 1.2),
  moon: () => pa("M7 -32A22 22 0 1 0 7 12A17 17 0 1 1 7 -32Z", C.YEL),
  star: () => g(pa("M0 -17L5 -6L17 -5L8 3L11 15L0 9L-11 15L-8 3L-17 -5L-5 -6Z", C.YEL), 0, -9, 1.5),
  tree: () => re(-4.5,-4,9,22,BR,2) + ci(0,-20,17,C.GRN) + ci(-11,-10,11,C.GRN) + ci(11,-10,11,C.GRN),
  flower: () => pa("M0 -4V18", "none", C.GRN, 3.6) + el(8,8,7,3.4,C.GRN,-30) + [0,72,144,216,288].map(a => `<g transform="rotate(${a} 0 -14)">${ci(0,-25,8.5,C.PINK)}</g>`).join("") + ci(0,-14,7,C.YEL),
  key: () => `<circle cx="-13" cy="-9" r="9" fill="none" stroke="#E0A800" stroke-width="5.500"/>` + pa("M-4 -9H24M15 -9V0M22 -9V-2", "none", "#E0A800", 5.5),
  s_circle: () => ci(0,-9,22,C.RED), s_tri: () => pa("M0 -32L25 12H-25Z", C.GRN), s_square: () => re(-21,-30,42,42,C.BLUE,4)
});
Object.assign(PIC, {
  train: () => ci(16,-31,4,"#9AA6CF") + ci(22,-37,3,"#9AA6CF") + re(12,-25,7,14,C.INK,1) + re(-26,-24,28,28,C.RED,3) + re(2,-12,24,16,C.BLUE,3) + re(-20,-18,13,11,C.GLASS,2) + re(-28,2,56,4,C.INK,2) + wheel(-17,8,6.5) + wheel(-1,8,6.5) + wheel(16,8,6.5),
  plane: () => pa("M-20 -10L-30 -27H-21L-11 -12Z", C.RED) + el(0,-8,27,8.5,C.BLUE) + pa("M-5 -6L-14 12H-3L10 -6Z", "#4F7FE0") + ci(-5,-10,2.6,C.W) + ci(4,-10,2.6,C.W) + ci(13,-10,2.6,C.W),
  bike: () => `<circle cx="-17" cy="2" r="11" fill="none" stroke="${C.INK}" stroke-width="3.500"/><circle cx="17" cy="2" r="11" fill="none" stroke="${C.INK}" stroke-width="3.500"/>` + pa("M-17 2L-6 -16H10L17 2M-6 -16L3 2H-17M10 -16L8 -25H15M-10 -20H-1", "none", C.RED, 3.2),
  rocket: () => pa("M-6 4Q0 26 6 4Z", C.YEL) + pa("M-12 -8L-23 10H-12Z", C.RED) + pa("M12 -8L23 10H12Z", C.RED) + pa("M0 -41Q15 -24 12 5H-12Q-15 -24 0 -41Z", "#DCE7FD") + pa("M0 -41Q8 -33 10.500 -25H-10.500Q-8 -33 0 -41Z", C.RED) + ci(0,-13,5.5,C.BLUE),
  pig: () => pa("M-17 -20L-21 -33L-7 -26Z", "#FF8FA3") + pa("M17 -20L21 -33L7 -26Z", "#FF8FA3") + el(0,-8,21,19,C.PINK) + eyes(8,-13,1.9) + el(0,-2,9,6.5,"#FF8FA3") + ci(-3,-2,1.6,C.INK) + ci(3,-2,1.6,C.INK),
  cow: () => el(-21,-17,7,4,BR,-20) + el(21,-17,7,4,BR,20) + pa("M-9 -27Q-12 -35 -6 -36M9 -27Q12 -35 6 -36", "none", "#E0A800", 3) + `<ellipse cx="0" cy="-9" rx="18" ry="20" fill="#fff" stroke="${C.INK}" stroke-width="1.500"/>` + pa("M-16 -18Q-6 -26 -5 -14Q-10 -8 -17 -10Z", C.INK) + eyes(7,-12,1.9) + el(0,4,12,8,C.PINK) + ci(-4,4,1.6,C.INK) + ci(4,4,1.6,C.INK),
  lion: () => ci(0,-9,25,BR) + ci(0,-8,17,C.YEL) + eyes(6.5,-12,1.9) + el(0,-5,3.2,2.3,C.INK) + pa("M0 -3V-1M-4 0Q-2 3 0 -1Q2 3 4 0", "none", C.INK, 1.2),
  frog: () => ci(-10,-19,8,C.GRN) + ci(10,-19,8,C.GRN) + el(0,-4,22,15,C.GRN) + ci(-10,-20,4.6,C.W) + ci(10,-20,4.6,C.W) + ci(-10,-20,2.2,C.INK) + ci(10,-20,2.2,C.INK) + pa("M-12 -1Q0 8 12 -1", "none", C.INK, 1.7),
  bread: () => pa("M-24 -12Q-24 -28 -10 -26Q0 -34 10 -26Q24 -28 24 -12Q24 -6 20 -6V10H-20V-6Q-24 -6 -24 -12Z", "#E8A860") + pa("M-10 -18L-5 -11M0 -21L5 -14M10 -18L15 -11", "none", "#B9772F", 2),
  cake: () => re(-1.5,-29,3,13,C.BLUE) + el(0,-33,2.6,4,C.YEL) + re(-22,-14,44,26,"#FFE0A8",4) + pa("M-22 -6V-12Q-22 -16 -18 -16H18Q22 -16 22 -12V-6Q16 0 11 -6Q5.500 0 0 -6Q-5.500 0 -11 -6Q-16 0 -22 -6Z", C.PINK) + re(-27,12,54,3.5,C.INK,2),
  corn: () => el(0,-12,11,24,C.YEL) + pa("M-5 -31V8M0 -36V12M5 -31V8M-10 -22H10M-11 -12H11M-10 -2H10", "none", "#E0A800", 1.2) + pa("M0 14Q-22 8 -14 -14Q-6 2 0 14Z", C.GRN) + pa("M0 14Q22 8 14 -14Q6 2 0 14Z", C.GRN),
  cheese: () => pa("M-26 8V-8L20 -28L26 -8V8Z", C.YEL) + pa("M-26 -8H26", "none", "#E0A800", 1.6) + ci(-10,0,3.5,"#E0A800") + ci(10,1,2.6,"#E0A800") + ci(6,-15,3,"#E0A800"),
  sock: () => pa("M-10 -34H8V-4L20 4Q27 9 22 15Q18 19 10 16L-6 8Q-10 6 -10 0Z", C.RED) + re(-10,-34,18,7,C.YEL,1) + pa("M-10 -16H8M-10 -10H8", "none", C.W, 2),
  shirt: () => pa("M-10 -30L-28 -20L-22 -8L-14 -12V14H14V-12L22 -8L28 -20L10 -30Q0 -22 -10 -30Z", C.BLUE) + re(2,-8,8,8,"#4F7FE0",1.5),
  pants: () => pa("M-16 -32H16L20 16H4L0 -12L-4 16H-20Z", "#4F7FE0") + re(-16,-32,32,5,C.INK,1),
  bag: () => pa("M-9 -18V-26Q-9 -32 0 -32Q9 -32 9 -26V-18", "none", C.INK, 3.6) + re(-20,-19,40,35,C.RED,8) + re(-12,-3,24,13,"#FF8A7A",4),
  bed: () => re(-30,-26,6,42,BR,2) + re(24,-12,6,28,BR,2) + re(-26,-6,52,10,"#DCE7FD",2) + el(-15,-9,8,4.5,C.W) + re(-5,-11,30,13,C.RED,3) + re(-26,4,52,6,BR),
  chair: () => re(-15,-37,6,53,BR,2) + re(-15,-37,22,6,BR,2) + re(1,-37,6,30,BR,2) + re(-15,-8,32,7,C.RED,2) + re(11,-2,6,18,BR,2),
  clock: () => ci(0,-9,24,C.INK) + ci(0,-9,20,C.W) + pa("M0 -26V-23M0 5V8M-17 -9H-14M14 -9H17", "none", C.INK, 2) + pa("M0 -9V-21M0 -9L9 -4", "none", C.INK, 3) + ci(0,-9,2.2,C.RED),
  spoon: () => re(-2.5,-14,5,34,"#9AA6CF",2.5) + el(0,-25,10,13,"#9AA6CF") + el(-3,-28,3,5,"#DCE7FD",15),
  cloud: () => ci(-12,-10,11,"#BFD3FA") + ci(5,-15,14,"#BFD3FA") + el(0,-3,26,10,"#BFD3FA"),
  rain: () => ci(-12,-24,10,"#9AA6CF") + ci(5,-28,12,"#9AA6CF") + el(0,-18,25,9,"#9AA6CF") + pa("M-14 -4l-4 10M-2 -4l-4 10M10 -4l-4 10M-8 10l-3 8M5 10l-3 8", "none", C.BLUE, 3),
  leaf: () => pa("M-18 12Q-26 -20 18 -32Q22 6 -8 10Z", C.GRN) + pa("M-20 16L10 -22M-6 -2L-9 -14M1 -10L8 -8", "none", "#1F7F60", 2),
  rainbow: () => pa("M-28 10A28 28 0 0 1 28 10", "none", C.RED, 6.5) + pa("M-21.500 10A21.500 21.500 0 0 1 21.500 10", "none", C.YEL, 6.5) + pa("M-15 10A15 15 0 0 1 15 10", "none", C.GRN, 6.5) + pa("M-8.500 10A8.500 8.500 0 0 1 8.500 10", "none", C.BLUE, 6.5),
  balloon: () => pa("M0 4Q6 12 0 21", "none", C.INK, 1.5) + pa("M-3.500 5L0 0L3.500 5Z", C.RED) + el(0,-17,16,20,C.RED) + el(-6,-25,3,6,"#FF8A7A",20),
  drum: () => pa("M-8 -20L-22 -38M8 -20L22 -38", "none", BR, 3.2) + el(0,10,20,6,"#C7361F") + re(-20,-14,40,24,C.RED) + pa("M-20 -8L-10 8L0 -8L10 8L20 -8", "none", C.YEL, 2) + el(0,-14,20,6,"#FFF0C2"),
  kite: () => pa("M0 12Q9 16 1 23", "none", C.INK, 1.6) + pa("M0 -38L18 -16L0 12L-18 -16Z", C.YEL) + pa("M0 -38V12M-18 -16H18", "none", C.RED, 2.2),
  robot: () => re(-1,-39,2,9,C.INK) + ci(0,-39,3,C.RED) + re(-16,-31,32,24,"#9AA6CF",5) + ci(-7,-21,4,C.YEL) + ci(7,-21,4,C.YEL) + re(-7,-13,14,2.6,C.INK,1) + re(-13,-4,26,22,C.BLUE,4) + ci(0,6,4,C.YEL),
  butterfly: () => ci(-13,-18,12,PUR) + ci(13,-18,12,PUR) + ci(-11,2,9,C.PINK) + ci(11,2,9,C.PINK) + pa("M-1 -23Q-6 -32 -10 -32M1 -23Q6 -32 10 -32", "none", C.INK, 1.4) + el(0,-8,3.5,16,C.INK),
  ant: () => pa("M-5 -3L-9 10M0 -2V10M5 -3L9 10M-19 -13Q-22 -22 -27 -22", "none", C.INK, 1.9) + ci(-16,-7,8,C.INK) + el(0,-6,7,6,C.INK) + el(16,-6,10.500,8.500,C.INK) + ci(-19,-9,1.9,C.W),
  mouse: () => ci(-15,-22,10,"#9AA6CF") + ci(15,-22,10,"#9AA6CF") + ci(-15,-22,5.500,C.PINK) + ci(15,-22,5.500,C.PINK) + el(0,-6,18,16,"#B9C2E0") + eyes(7,-10,1.9) + el(0,-1,2.800,2.100,C.PINK) + pa("M-9 0H-22M-9 3L-21 7M9 0H22M9 3L21 7", "none", C.INK, .9),
  turtle: () => re(-17,0,9,10,"#57B792",3) + re(7,0,9,10,"#57B792",3) + ci(27,-5,7.500,"#57B792") + ci(29.500,-7,1.600,C.INK) + pa("M-22 2Q-22 -27 0 -27Q22 -27 22 2Z", C.GRN) + pa("M-10 2L-6 -12L6 -12L10 2M-6 -12L0 -26M6 -12L0 -26", "none", "#1F7F60", 1.8)
});
const K = "ko-KR", E = "en-US";
const WORDS = [["bus","버스"],["car","자동차"],["boat","배"],["wheel","바퀴"],["rabbit","토끼"],["bear","곰"],["duck","오리"],["snail","달팽이"],["apple","사과"],["banana","바나나"],["grape","포도"],["carrot","당근"],
  ["cat","고양이"],["dog","강아지"],["bird","새"],["fish","물고기"],["house","집"],["door","문"],["cup","컵"],["book","책"],["sun","해"],["moon","달"],["star","별"],["tree","나무"],
  ["hat","모자"],["shoe","신발"],["umbrella","우산"],["ball","공"],["flower","꽃"],["bee","벌"],["milk","우유"],["egg","달걀"],["key","열쇠"],
  ["train","기차"],["plane","비행기"],["bike","자전거"],["rocket","로켓"],["pig","돼지"],["cow","소"],["lion","사자"],["frog","개구리"],["bread","빵"],["cake","케이크"],["corn","옥수수"],["cheese","치즈"],
  ["sock","양말"],["shirt","셔츠"],["pants","바지"],["bag","가방"],["bed","침대"],["chair","의자"],["clock","시계"],["spoon","숟가락"],["cloud","구름"],["rain","비"],["leaf","나뭇잎"],["rainbow","무지개"],
  ["balloon","풍선"],["drum","북"],["kite","연"],["robot","로봇"],["butterfly","나비"],["ant","개미"],["mouse","쥐"],["turtle","거북이"]].map(([id, ko]) => ({id, ko, en: id}));
const W = id => WORDS.find(w => w.id === id);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random()*(i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (arr, n, not=[]) => shuffle(arr.filter(x => !not.includes(x))).slice(0, n);
const PREMIUM_WORDS="bus car boat wheel rabbit bear duck snail apple banana grape carrot cat dog bird fish house door cup book sun moon star tree hat shoe umbrella ball flower bee milk egg train plane bike rocket pig cow lion frog bread cake corn cheese sock shirt pants bag bed chair clock spoon cloud rain leaf rainbow balloon drum kite robot butterfly ant mouse turtle".split(" ");
function premiumPiece(id){const i=PREMIUM_WORDS.indexOf(id);if(i<0)return PIC[id]();const k=i%16,x=k%4,y=Math.floor(k/4),sheet=Math.floor(i/16)+1,clip="wordClip"+(uid++);
 return '<g class="original-word">'+PIC[id]()+'</g><defs><clipPath id="'+clip+'"><rect x="-33" y="-43" width="66" height="66" rx="3"/></clipPath></defs><g class="premium-word"><g clip-path="url(#'+clip+')"><image href="assets/word-sheet-'+sheet+'.webp" x="'+(-33-66*x)+'" y="'+(-43-66*y)+'" width="264" height="264"/></g></g>';
}
/* In a lesson the picture stands on the scene without its printed background. */
const cutoutPic = id => svg(VB, '<image href="assets/story/'+id+'.webp" x="-32" y="-42" width="64" height="64" preserveAspectRatio="xMidYMax meet"/>');
const pic = id => typeof ACTIVE_COURSE!=="undefined"&&ACTIVE_COURSE&&PREMIUM_WORDS.includes(id)?cutoutPic(id):svg(VB, premiumPiece(id));
function group(id, n) {   // 같은 그림 n개
  const cols = n <= 3 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5, rows = Math.ceil(n/cols); let s = "";
  for (let i = 0; i < n; i++) s += g(premiumPiece(id), 33 + (i % cols)*66, 43 + Math.floor(i/cols)*66);
  return svg(`0 0 ${cols*66} ${rows*66}`, s);
}
const NAT = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉", "열"], GAE = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
const ko = t => say([[t, K]]);

/* ================= 놀이 공통 ================= */
let lessonHost="tteum";
function bar(ctx, mid="", right="") {
 lessonHost=SUBJECT_CAST[ctx.sub]||"tteum";
 const name=ctx.sub?({ko:"말놀이",en:"영어",num:"수학",make:"상상 공방",seq:"코딩"})[ctx.sub]:"놀이";
 const progress=ctx.total>1?'<div class="step-track" aria-label="'+(ctx.step+1)+'번째 활동, 전체 '+ctx.total+'개">'+Array.from({length:ctx.total},(_,i)=>'<i class="'+(i<ctx.step?'done':i===ctx.step?'current':'')+'"></i>').join('')+'</div>':'';
 return '<div class="bar lesson-bar"><button class="rb" id="home" aria-label="뒤로">'+ic(ctx.sub?I.back:I.home,!ctx.sub)+'</button><div class="mid"><div class="lesson-label">'+name+' '+(ctx.total>1?'<small>'+(ctx.step+1)+' / '+ctx.total+'</small>':'')+'</div>'+progress+'<div class="lesson-audio">'+mid+'</div></div><div>'+ (right||'<span class="rb ghost"></span>')+'</div></div>';
}
function lessonGuide(text,pose="curious"){return '<div class="lesson-guide">'+castPortrait(lessonHost,pose)+'<span>'+esc(text)+'</span></div>';}
function lessonFeedback(text="",pose="think"){return '<div class="lesson-feedback" aria-live="polite">'+castPortrait(lessonHost,pose)+'<span>'+esc(text)+'</span></div>';}
function setLessonFeedback(text,pose="think"){const f=$(".lesson-feedback");if(f){f.innerHTML=castPortrait(lessonHost,pose)+'<span>'+esc(text)+'</span>';f.classList.toggle("is-good",pose==="happy");}}
function lessonNext(label="다음 놀이",id="next"){return '<button class="lesson-next" id="'+id+'">'+esc(label)+' '+ic(I.next)+'</button>';}
const leave = ctx => { $("#home").onclick = () => ctx.sub ? map(ctx.sub) : home(); };
const prog = (n, r) => `<div class="dots prog">${Array.from({length: n}, (_, i) => `<i class="${i < r ? "did" : i === r ? "now" : ""}"></i>`).join("")}</div>`;
const after = (ms, f) => { const t = setTimeout(f, ms*(window.__fast || 1)); cleanup.push(() => clearTimeout(t)); };

/* 보여 주기: 하나씩 보고 듣는다 */
function teach(ctx, cards) {
 let i=0;
 const one=()=>{const c=cards[i];
 show('<div class="game teach-v5 teach-v6">'+bar(ctx,'<button class="peek" id="hear"> '+ic(I.spk)+'</button>')+lessonGuide("그림을 눌러 소리를 들어 봐요.")+
 '<button class="teach teach-touch" id="cardListen" aria-label="그림과 글자 다시 듣기">'+(c.pic?'<div class="tpic">'+c.pic+'</div>':'')+(c.big?'<div class="tbig'+(c.big.length>2?' long':'')+'">'+esc(c.big)+'</div>':'')+(c.small?'<div class="tsmall">'+esc(c.small)+'</div>':'')+'<span class="touch-caption">'+ic(I.spk)+' 눌러서 듣기</span></button><div class="lesson-footer">'+prog(cards.length,i)+lessonNext(i===cards.length-1?"이제 함께 해 보기":"다음 발견")+'</div></div>',true);
 const hear=()=>say(c.say);$('#hear').onclick=hear;$('#cardListen').onclick=()=>{const e=$('#cardListen');e.classList.remove("touch-bounce");void e.offsetWidth;e.classList.add("touch-bounce");hear();};leave(ctx);hear();
 $('#next').onclick=()=>{if(++i<cards.length)one();else ctx.done(null);};
 };one();
}
const SLOT = {2: [[30, 30], [70, 46]], 3: [[24, 26], [68, 22], [62, 62]], 4: [[22, 22], [68, 18], [40, 56], [80, 56]]};   // 들판에 놓이는 자리(%)
/* 해 보기: 듣거나 보고 하나를 고른다. 틀려도 "틀렸어"는 없고, 고른 것이 무엇인지 알려 준다 */
function quiz(ctx,rounds){
 let r=0,first=0;
 const one=()=>{const q=rounds[r];let misses=0,lock=false,hint=false;
 show('<div class="game quiz-v5 quiz-v6">'+bar(ctx,'<button class="peek" id="hear">'+ic(I.spk)+'</button>')+lessonGuide(q.prompt?"보고 알맞은 것을 골라요.":"잘 듣고 알맞은 것을 골라요.","think")+(q.prompt?'<div class="prompt">'+q.prompt+'</div>':'')+
 '<div class="choices'+(q.prompt?' small':'')+'" style="--choice-count:'+q.choices.length+'">'+q.choices.map(c=>'<button class="pick'+(c.text?' txt':'')+'" data-id="'+esc(c.id)+'" aria-label="'+esc(c.cap||c.id)+'">'+c.html+'<span></span></button>').join('')+'</div>'+lessonFeedback("천천히 생각해도 좋아요.")+'<div class="lesson-footer">'+prog(rounds.length,r)+'<button class="lesson-help" id="hint" hidden>힌트 보기</button>'+lessonNext("이어서 하기")+'</div></div>',true);
 $('#next').hidden=true;const hear=()=>say(q.say);$('#hear').onclick=hear;leave(ctx);hear();
 $('#hint').onclick=()=>{if(lock)return;hint=true;const b=app.querySelector('.pick[data-id="'+CSS.escape(String(q.answer))+'"]');if(b)b.classList.add("guided");setLessonFeedback("이 그림을 잘 살펴봐요.","point");hear();};
 app.querySelectorAll('.pick').forEach(b=>b.onclick=()=>{if(lock)return;const c=q.choices.find(x=>String(x.id)===b.dataset.id);
 if(b.dataset.id===String(q.answer)){lock=true;if(!misses&&!hint)first++;weakUp(ctx.sub,q.key,misses>0||hint);b.classList.remove("guided");b.classList.add("yes");b.querySelector("span").textContent=c.cap||"";app.querySelectorAll(".pick").forEach(x=>{if(x!==b)x.classList.add("quiet");});setLessonFeedback("찾았어요! 어떤 부분이 맞았는지 다시 봐요.","happy");say(q.yes||c.say||[]);$('#next').hidden=false;$('#hint').hidden=true;}
 else{misses++;b.classList.remove("no");void b.offsetWidth;b.classList.add("no");b.querySelector("span").textContent=c.cap||"";setLessonFeedback("괜찮아요. 다른 그림도 살펴봐요.","think");say((c.say||[]).concat(q.say.slice(-1)));if(misses>=2)$('#hint').hidden=false;}
 });
 $('#next').onclick=()=>{if(lock){if(++r<rounds.length)one();else ctx.done(first/rounds.length);}};
 };one();
}
/* 글자 색칠: 다 칠해도 저절로 넘어가지 않고 초록 단추를 눌러야 넘어간다 */
function trace(ctx, items) {
  let i = 0;
  const one = () => {
    const it = items[i], text = it.text;
    show(`<div class="game trace-v6">${bar(ctx, `<button class="peek" id="hear">${it.pic ? pic(it.pic) : ""}${ic(I.spk)}</button>`, `<button class="rb ok" id="done">${ic(I.check)}</button>`)}
      ${lessonGuide("손가락으로 글자 모양을 색칠해 봐요.","point")}<div class="wrap"><div class="sq"><canvas id="base" width="1000" height="1000"></canvas><canvas id="ink" width="1000" height="1000"></canvas></div></div><div class="trace-tools">${INKS.map((c,i)=>`<button class="trace-ink" data-ink="${i}" style="--c:${c}" aria-label="색연필 ${i+1}"></button>`).join("")}<button class="lesson-help" id="clearTrace">지우기</button></div><div class="trace-cover"><i></i></div>${prog(items.length, i)}</div>`, true);
    const sq = $(".sq"), bc = $("#base").getContext("2d", {willReadFrequently: true}), cv = $("#ink"), c = cv.getContext("2d", {willReadFrequently: true});
    fit($(".wrap"), sq);
    let pts = [], n = 0, shown = false, ready = false, chosenInk=1;
    const hear = () => say(it.say);
    const paint = () => {
      if (!bc.canvas.isConnected) return;
      bc.clearRect(0,0,1000,1000); bc.font = "700 600px RoundLearning, ClearLearning, sans-serif"; bc.textAlign = "center";
      const m0 = bc.measureText(text), k = Math.min(800/Math.max(1, m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight), 640/Math.max(1, m0.actualBoundingBoxAscent + m0.actualBoundingBoxDescent));
      bc.font = "700 "+(600*k) + "px RoundLearning, ClearLearning, sans-serif";
      const m = bc.measureText(text), y = 500 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2, x = 500 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight)/2;
      bc.fillStyle = "#DCE7FD"; bc.fillText(text, x, y);
      const d = bc.getImageData(0,0,1000,1000).data; pts = [];
      for (let yy = 10; yy < 1000; yy += 20) for (let xx = 10; xx < 1000; xx += 20) if (d[(yy*1000 + xx)*4 + 3] > 128) pts.push((yy*1000 + xx)*4 + 3);
      bc.setLineDash([20, 18]); bc.lineWidth = 7; bc.strokeStyle = C.INK; bc.lineJoin = "round"; bc.strokeText(text, x, y);
    };
    (document.fonts && document.fonts.load ? document.fonts.load("700 600px RoundLearning, ClearLearning", text) : Promise.resolve()).then(paint, paint);
    c.lineCap = c.lineJoin = "round"; c.lineWidth = S.age===3?95:text.length>1?58:78;
    const reveal = () => {
      if (shown) return; shown = true; yay();
      app.insertAdjacentHTML("beforeend", `<div class="over yel">${it.pic ? `<div class="pic">${pic(it.pic)}</div>` : ""}<div class="word"><b>${esc(text)}</b>${it.label ? `<span>${esc(it.label)}</span>` : ""}</div>
        <div class="row"><button class="rb big" id="again">${ic(I.spk)}</button><button class="rb big ok" id="next">${ic(I.next)}</button></div></div>`);
      hear(); $("#again").onclick = hear; $("#next").onclick = () => { if (++i < items.length) one(); else ctx.done(null); };
    };
    strokes(cv, c, {down: () => { n++;c.strokeStyle=INKS[chosenInk]; }, up: () => {
      if(!pts.length)return;
      const d = c.getImageData(0,0,1000,1000).data; let hit = 0; for (const p of pts) if (d[p] > 0) hit++;
      const cover=$(".trace-cover i");if(cover)cover.style.width=Math.round(hit/pts.length*100)+"%";if(hit/pts.length>=.75&&!ready){ready=true;$("#done").classList.add("rec");}
    }});
    $("#clearTrace").onclick=()=>{c.clearRect(0,0,1000,1000);n=0;ready=false;$(".trace-cover i").style.width="0%";$("#done").classList.remove("rec");};app.querySelectorAll("[data-ink]").forEach(b=>b.onclick=()=>{chosenInk=+b.dataset.ink;app.querySelectorAll("[data-ink]").forEach(x=>x.classList.toggle("on",x===b));});$("#hear").onclick=hear;leave(ctx); $("#done").onclick = () => { if (n && (ready || !pts.length)) reveal(); else { $(".lesson-guide span").textContent = n ? "조금 더 색칠해 볼까요?" : "손가락으로 색칠해 봐요."; hear(); } };
    hear();
  };
  one();
}
/* 짝 맞추기: 왼쪽에서 오른쪽으로 선을 그어 잇는다 (하나씩 눌러도 된다) */
function pairs(ctx, rounds) {
  let r = 0, good = 0, all = 0;
  const one = () => {
    const q = rounds[r]; let sel = null, left = q.items.length, drag = null; const miss = new Set(); window.__pairs = q.items.map(x => String(x.id));
    const col = (side, k) => `<div class="pcol">${shuffle(q.items).map(x => `<button class="pp ${side}" data-id="${esc(x.id)}">${x[k]}</button>`).join("")}</div>`;
    show(`<div class="game pairs-v6">${bar(ctx, `<button class="peek" id="hear">${ic(I.spk)}</button>`)}${lessonGuide("그림 두 개를 눌러 이어 봐요.","point")}<div class="pairs n${q.items.length}"><svg class="plines"></svg>${col("pl", "a")}${col("pr", "b")}</div>${lessonFeedback("짝을 찾아봐요.")}<div class="lesson-footer">${prog(rounds.length, r)}${lessonNext("다음 짝 맞추기")}</div></div>`, true);
    $("#next").hidden=true;$("#next").onclick=()=>{if(left===0){if(++r<rounds.length)one();else ctx.done(good/all);}};const hear = () => say(q.say); hear(); $("#hear").onclick = hear; leave(ctx);
    const box = $(".pairs"), lines = $(".plines"), item = b => q.items.find(x => String(x.id) === b.dataset.id);
    const pt = (el, right) => { const a = el.getBoundingClientRect(), o = box.getBoundingClientRect(); return [(right ? a.right : a.left) - o.left, a.top + a.height/2 - o.top]; };
    const mk = (p, cls) => { const l = document.createElementNS("http://www.w3.org/2000/svg", "line"); l.setAttribute("x1", p[0]); l.setAttribute("y1", p[1]); l.setAttribute("x2", p[0]); l.setAttribute("y2", p[1]); if (cls) l.setAttribute("class", cls); lines.appendChild(l); return l; };
    const end = (l, p) => { l.setAttribute("x2", p[0]); l.setAttribute("y2", p[1]); };
    const clearSel = () => { app.querySelectorAll(".pl").forEach(x => x.classList.remove("on")); sel = null; };
    const attempt = (L, R) => {
      if (L.classList.contains("yes") || R.classList.contains("yes")) return;
      if (L.dataset.id === R.dataset.id) {
        L.classList.add("yes"); R.classList.add("yes"); end(mk(pt(L, true), "done"), pt(R, false)); all++;if(!miss.has(R.dataset.id))good++;say(item(R).say||[]);setLessonFeedback((q.items.length-left+1)+" / "+q.items.length+" 짝을 찾았어요!","happy");
        if(--left===0)$("#next").hidden=false;
      } else { miss.add(L.dataset.id); R.classList.remove("no"); void R.offsetWidth; R.classList.add("no"); setLessonFeedback("모양이나 글자를 다시 살펴봐요.","think");say(item(R).say||[]); }
    };
    app.querySelectorAll(".pl").forEach(b => {
      b.onclick = () => { if (b.classList.contains("yes")) return; clearSel(); b.classList.add("on"); sel = b; say(item(b).say || []); };
      b.addEventListener("pointerdown", e => { if (b.classList.contains("yes")) return; try { b.releasePointerCapture(e.pointerId); } catch (x) {} drag = {L: b, line: mk(pt(b, true))}; pop(); });
    });
    app.querySelectorAll(".pr").forEach(b => b.onclick = () => { if (b.classList.contains("yes")) return; if (!sel) return hear(); const L = sel; clearSel(); attempt(L, b); });
    const move = e => { if (!drag) return; const o = box.getBoundingClientRect(); end(drag.line, [e.clientX - o.left, e.clientY - o.top]); };
    const up = e => { if (!drag) return; const d = drag; drag = null; d.line.remove(); const el = document.elementFromPoint(e.clientX, e.clientY), R = el && el.closest && el.closest(".pr"); if (R) { clearSel(); attempt(d.L, R); } };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    cleanup.push(() => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
  };
  one();
}
/* 합치기: 두 조각을 눌러 한 글자로 */
function merge(ctx, items) {
  let i = 0;
  const one = () => {
    const it = items[i]; let a = false, b = false, out = false;
    show(`<div class="game merge-v6">${bar(ctx, `<button class="peek" id="hear">${ic(I.spk)}</button>`, `<button class="rb ok" id="next" style="visibility:hidden">${ic(I.next)}</button>`)}
      ${lessonGuide("두 조각을 눌러 하나로 만들어 봐요.","idea")}<div class="teach"><div class="tiles"><button class="tile" id="ta">${esc(it.a)}</button><i>+</i><button class="tile" id="tb">${esc(it.b)}</button></div><div class="tbig" id="out" style="visibility:hidden">${esc(it.out)}</div></div>${lessonFeedback("어떤 글자가 될까요?")}${prog(items.length, i)}</div>`, true);
    const hear = () => out ? say([[it.out, it.lang || K]]) : say(it.ask); hear(); $("#hear").onclick = hear; leave(ctx);
    const check = () => { if (a && b && !out) { out = true; after(650, () => { $("#out").style.visibility = "visible"; $("#out").classList.add("pic");setLessonFeedback("두 조각이 만나 글자가 됐어요!","happy"); say([[it.out, it.lang || K]]); $("#next").style.visibility = "visible"; }); } };
    $("#ta").onclick = () => { a = true; $("#ta").classList.add("on"); pop(); say([[it.sa, it.lang || K]]); check(); };
    $("#tb").onclick = () => { b = true; $("#tb").classList.add("on"); pop(); say([[it.sb, it.lang || K]]); check(); };
    $("#next").onclick = () => { if (++i < items.length) one(); else ctx.done(null); };
  };
  one();
}
/* 수만큼 담기 */
function giveN(ctx,items){
 let i=0,first=0;
 const one=()=>{const it=items[i],total=Math.min(10,it.n+2+(it.n>5?1:0));let tried=false,lock=false;
 const ask=[[W(it.pic).ko+",",K],[GAE[it.n]+" 개만 바구니에 담아 줘.",K]],hear=()=>say(ask);
 show('<div class="game count-v6">'+bar(ctx,'<button class="peek" id="hear">'+ic(I.spk)+'</button>')+lessonGuide(W(it.pic).ko+" "+it.n+"개를 바구니에 담아 줘요.","point")+'<div class="number-target"><div>담을 수<strong>'+it.n+'</strong></div><div>지금 바구니<strong id="currentCount">0</strong></div></div><div class="shelf">'+Array.from({length:total},()=>'<button class="item" aria-label="'+esc(W(it.pic).ko)+' 하나 옮기기">'+pic(it.pic)+'</button>').join('')+'</div><div class="basket"></div>'+lessonFeedback("그림을 눌러 담고, 바구니에서 다시 누르면 뺄 수 있어요.")+'<div class="lesson-footer">'+prog(items.length,i)+lessonNext("몇 개 담았는지 확인","done")+lessonNext("다음 놀이")+'</div></div>',true);
 $('#next').hidden=true;$('#hear').onclick=hear;leave(ctx);hear();
 const cnt=()=>app.querySelectorAll(".basket .item").length;
 app.querySelectorAll(".item").forEach(b=>b.onclick=()=>{if(lock)return;const inside=b.parentNode.classList.contains("basket");$(inside?".shelf":".basket").appendChild(b);$('#currentCount').textContent=cnt();if(cnt()&&NAT[cnt()])ko(NAT[cnt()]);});
 $('#done').onclick=()=>{if(lock)return;const n=cnt();if(n===it.n){lock=true;if(!tried)first++;$(".basket").classList.add("yes");setLessonFeedback("딱 맞아요! "+n+"개를 담았어요.","happy");say([[NAT[n]+"!",K],["딱 맞아!",K]]);$('#done').hidden=true;$('#next').hidden=false;}else{tried=true;setLessonFeedback(n<it.n?"조금 더 담아 볼까요?":"바구니에서 몇 개 빼 볼까요?","think");say(n?[[`지금은 ${GAE[n]} 개야.`,K],ask[1]]:ask);}};
 $('#next').onclick=()=>{if(lock){if(++i<items.length)one();else ctx.done(first/items.length);}};
 };one();
}
/* ================= 이야기 ================= */
const body = c => pa("M-12 14Q-15 40 -13 46H13Q15 40 12 14Z", c);
const roadS = () => re(0,108,200,32,C.INK) + [0,1,2,3,4].map(i => re(8 + i*42, 122, 22, 2.4, C.YEL, 1.2)).join("");
const hills = () => pa("M0 92Q40 62 92 86Q140 58 200 84V140H0Z", C.GRN) + pa("M0 100Q60 86 120 98Q170 88 200 94V140H0Z", "#57B792");
function sceneOf(i) {
  if (i === 0) return re(0,0,200,140,C.MINT) + ci(168,30,16,C.YEL) + hills() + roadS() + g(bus([rabbit(), bear(), duck(), null], true), 8, 44, .8) + `<g id="hid">${g(snail(), 172, 103, .32)}<circle cx="174" cy="102" r="17" fill="transparent"/></g>`;
  if (i === 1) return re(0,0,200,140,C.YEL) + roadS() + g(bus(), -70, 44, .8) + g(body(C.PINK), 128, 62) + g(rabbit(), 128, 62, 1.05) + pa("M118 86Q104 88 100 80", "none", C.PINK, 6) + g(carrot(), 92, 80, .8, 160);
  if (i === 2) return re(0,0,200,140,"#FFE0E5") + roadS() + g(bus(), -70, 44, .8) + g(body(C.BLUE), 118, 60) + g(bear(), 118, 60, 1.08)
    + g(re(-11,-8,22,16,C.RED,2) + el(0,-8,11,3.4,C.W) + pa("M-11 -4L-5 7L0 -4L5 7L11 -4", "none", C.YEL, 1.3), 152, 96, 1.2) + pa("M130 88L146 82M128 80L154 74", "none", C.BLUE, 5)
    + `<text x="150" y="44" font-family="Big" font-size="20" fill="${C.RED}">둥!</text><text x="166" y="64" font-family="Big" font-size="13" fill="${C.RED}">둥!</text>`;
  return re(0,0,200,140,C.MINT) + g(Array.from({length: 16}, (_, k) => { const x = 4 + k*13; return pa(`M${x} 128Q${x-3} ${112-(x*7)%11} ${x-6} ${106-(x*7)%13}Q${x+3} 112 ${x+5} 128Z`, "#1F7F60"); }).join("")
    + re(0,126,210,50,C.INK) + g(snail(), 136, 98, 2.15) + pa("M-6 104Q30 96 58 118V132H-6Z", C.RED) + g(child(), 50, 101, 1.4, -6) + el(38,127,8,5,C.SKIN) + el(63,127,8,5,C.SKIN), 0, -18, .95);
}
function story(ctx){
 const pages=["버스가 안 가요! 왜 안 갈까요? 그림에서 찾아 눌러 봐요.","토끼가 말했어요. “배가 고픈가 봐. 당근 먹을래?” 버스는 가만히 있었어요.","곰이 말했어요. “잠들었나 봐.” 둥! 둥! 둥! 그래도 버스는 가만히 있었어요.",N()+"는 바닥에 엎드려 가만히 보았어요. 달팽이가 길을 건너고 있었어요! 버스는 기다려 주고 있었던 거예요."];
 let i=0,found=false;const page=()=>{const props=[["bus","rabbit"],["rabbit","carrot","bus"],["bear","drum","bus"],["bus","snail"]][i];
 const art='<div class="story-world hidden-story" style="--world:url(assets/stage-'+(i===3?"finish":"seq")+'.webp)"><div class="story-guide">'+seedPose(i===3?"happy":"think")+'</div><div class="scene-props">'+props.map((id,k)=>'<button class="story-prop p'+k+'" data-prop="'+id+'" aria-label="'+esc(W(id).ko)+' 소리 듣기">'+pic(id)+'</button>').join('')+'</div>'+(i===0?'<button id="hid" class="secret-snail" aria-label="그림 속 작은 친구">'+pic("snail")+'</button>':'')+'</div>';
 show('<div class="game story-v6 story-stage">'+bar(ctx,'<button id="hear" class="peek">'+ic(I.spk)+'</button>')+lessonGuide("왜 버스가 멈췄을까요?","think")+'<div class="wrap story-world-wrap">'+art+'</div><p class="story-caption">'+esc(pages[i])+'</p><div class="lesson-footer">'+lessonNext(i===3?"발견 완료":"다음 이야기")+'</div></div>',true);
 const hear=()=>ko(pages[i].replace(/[“”]/g,""));$('#hear').onclick=hear;bindStoryProps();leave(ctx);hear();
 if($('#hid'))$('#hid').onclick=()=>{$('#hid').classList.add("found");ko("달팽이다!");if(!found){found=true;log("make","버스가 안 가는 까닭(달팽이)을 그림에서 찾아 눌렀어요.");}};
 $('#next').onclick=()=>{if(++i<pages.length)page();else ctx.done(null);};};page();
}
/* ================= 만들기 ================= */
function recorder(btn, cb) {
  let rec;
  btn.onclick = async () => {
    if (rec) { if (rec.state === "recording") rec.stop(); return; }
    try {
      stopSpeech();
      const st = await navigator.mediaDevices.getUserMedia({audio: true}), parts = [];
      rec = new MediaRecorder(st); rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => { st.getTracks().forEach(t => t.stop()); cb(parts.length ? new Blob(parts, {type: rec.mimeType}) : null); };
      rec.start(); btn.classList.add("rec"); btn.innerHTML = ic(I.stop, 1);
      setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 10000);
    } catch (e) { cb(null); }
  };
  return () => { if (rec && rec.state === "recording") { rec.stop(); return true; } return false; };
}
const BG = {   // 이야기 문제의 바탕 그림 (200 x 200)
  snail: () => re(0,0,200,200,"#EAF7F3") + re(76,0,48,200,C.INK) + [0,1,2,3,4].map(i => re(98, 8 + i*42, 4, 22, C.YEL, 2)).join("") + g(snail(), 34, 150, .9) + g(PIC.flower(), 166, 150, 1) + g(PIC.flower(), 150, 176, .7),
  rain: () => re(0,0,200,200,"#EAF0FB") + el(60,26,34,16,"#9AA6CF") + el(110,22,40,19,"#9AA6CF") + el(150,30,28,13,"#9AA6CF") + [[50,52],[76,60],[100,50],[126,62],[150,52],[64,84],[112,86],[140,80]].map(([x, y]) => pa(`M${x} ${y}l-4 12`, "none", C.BLUE, 3)).join("") + g(body(C.BLUE), 100, 138, 1.1) + g(bear(), 100, 138, 1.15),
  carrot: () => re(0,0,200,200,"#FFF8E1") + re(150,40,12,160,BR,3) + re(118,40,76,8,BR,3) + g(carrot(), 150, 26, 1.2) + g(body(C.PINK), 46, 140, 1.1) + g(rabbit(), 46, 140, 1.15) + re(0,190,200,10,C.GRN),
  river: () => re(0,0,200,200,"#EAF7F3") + pa("M78 0Q64 50 82 100Q98 150 78 200H128Q146 150 130 100Q112 50 126 0Z", C.BLUE) + pa("M92 40q6 -5 12 0M96 120q6 -5 12 0M98 170q6 -5 12 0", "none", C.W, 2) + g(PIC.cat(), 36, 150, 1.1) + g(PIC.house(), 166, 146, 1)
};
const canvasSheets=new Map();
function canvasSheet(i){if(!canvasSheets.has(i))canvasSheets.set(i,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src="assets/word-sheet-"+i+".webp";}));return canvasSheets.get(i);}
async function drawPremiumBackdrop(c,type,alive){
 const ids={snail:["snail","flower"],rain:["rain","bear"],carrot:["carrot","rabbit"],river:["cat","house"]}[type];if(!ids)return false;
 try{const sprites=await Promise.all(ids.map(async id=>{const k=PREMIUM_WORDS.indexOf(id),i=Math.floor(k/16)+1,img=await canvasSheet(i);return {img,k:k%16};}));if(!alive())return true;
 c.save();c.fillStyle="#f1ead5";c.fillRect(0,0,1000,1000);
 if(type==="snail"){c.fillStyle="#c7d9be";c.fillRect(0,0,1000,1000);c.fillStyle="#596d6b";c.fillRect(395,0,205,1000);c.fillStyle="#f5e9c6";for(let y=30;y<1000;y+=150)c.fillRect(489,y,23,80);}
 if(type==="river"){c.fillStyle="#c7d9be";c.fillRect(0,0,1000,1000);c.fillStyle="#65a6a8";c.beginPath();c.moveTo(410,0);c.bezierCurveTo(280,250,520,420,350,1000);c.lineTo(650,1000);c.bezierCurveTo(770,650,520,300,650,0);c.closePath();c.fill();}
 if(type==="rain"){c.fillStyle="#dce9e8";c.fillRect(0,0,1000,1000);c.fillStyle="#bfd6bf";c.fillRect(0,780,1000,220);c.strokeStyle="#729ea5";c.lineWidth=10;for(let i=0;i<10;i++){const x=110+i*82,y=350+i%3*85;c.beginPath();c.moveTo(x,y);c.lineTo(x-15,y+57);c.stroke();}}
 if(type==="carrot"){c.fillStyle="#f6e9d4";c.fillRect(0,0,1000,1000);c.fillStyle="#c9a878";c.fillRect(0,900,1000,100);c.fillStyle="#b88d5c";c.fillRect(670,290,260,48);c.fillRect(870,338,46,562);}
 const xy={snail:[[50,630,250],[655,615,280]],rain:[[360,40,250],[380,590,275]],carrot:[[700,25,220],[70,600,280]],river:[[35,580,280],[700,540,260]]}[type];
 sprites.forEach(({img,k},i)=>{const [x,y,d]=xy[i],w=img.width/4,h=img.height/4;c.save();c.beginPath();c.roundRect(x,y,d,d,30);c.clip();c.drawImage(img,k%4*w,Math.floor(k/4)*h,w,h,x,y,d,d);c.restore();});c.restore();return true;
 }catch(e){return false;}
}
function make(ctx, sp) {   // sp: {shape, n, rounds:[말], keep, bg, name}
  const shape = sp.shape != null ? SHAPES[sp.shape] : null, cols = [C.RED, C.YEL, C.BLUE, C.GRN, C.PINK], done = [], sigs = [], kinds = new Set();
  const sig = cv => { const t = document.createElement("canvas"); t.width = t.height = 40; const x = t.getContext("2d"); x.drawImage(cv, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data, o = []; for (let i = 0; i < d.length; i += 4) o.push(d[i] + d[i + 1] + d[i + 2]); return o; };
  const differ = () => { let worst = 100; for (let i = 0; i < sigs.length; i++) for (let j = i + 1; j < sigs.length; j++) { let n = 0, m = 0; for (let k = 0; k < 1600; k++) { const x = sigs[i][k] < 700, y = sigs[j][k] < 700; if (x || y) { m++; if (Math.abs(sigs[i][k] - sigs[j][k]) > 120) n++; } } worst = Math.min(worst, m ? Math.round(n/m*100) : 0); } return worst; };
  let r = 0, total = {line: 0, stk: 0};
  const spots = sp.n === 2 ? [[300,560,150],[700,430,150]] : sp.n === 3 ? [[230,300,115],[720,380,115],[440,730,115]] : [[500,500,215]];
  const round = keepImg => {
    const col = cols[(Math.random()*5) | 0];
    show(`<div class="game draw-v6">${bar(ctx, `<button class="ask" id="ask">${esc(sp.title || "무엇이 될까?")}</button>${done.length ? `<div class="thumbs">${done.map(u => `<img src="${u}" alt="">`).join("")}</div>` : ""}`, `<button class="rb" id="new">${ic(I.redo)}</button><button class="rb ok" id="done">${ic(I.check)}</button>`)}
      ${lessonGuide(sp.rounds[r],"idea")}<div class="wrap"><canvas class="paper" width="1000" height="1000"></canvas></div>
      <div class="tray">${INKS.map((c, i) => `<button class="tool ink" data-t="i${i}" style="--c:${c}"></button>`).join("")}<i class="sep"></i>${STK.map((s, i) => `<button class="tool" data-t="s${i}">${svg("-22 -22 44 44", opsSvg(s))}</button>`).join("")}<button class="lesson-help" id="undoDraw" aria-label="마지막 그림 취소">↶</button><button class="lesson-help" id="brushSize" aria-label="붓 크기 바꾸기">●</button></div></div>`, true);
    const cv = $(".paper"), c = cv.getContext("2d"); let tool = "i0", nLine = 0, nStk = 0, brush=26, history=[];
    fit($(".wrap"), cv);
    const pick = t => { tool = t; app.querySelectorAll(".tool").forEach(b => b.classList.toggle("on", b.dataset.t === t)); c.lineWidth = brush; c.lineCap = c.lineJoin = "round"; if (t[0] === "i") c.strokeStyle = INKS[+t[1]]; };
    const base = () => {
      c.fillStyle = "#fff"; c.fillRect(0,0,1000,1000); nLine = nStk = 0;history=[];
      if (keepImg) c.drawImage(keepImg, 0, 0, 1000, 1000);
      else if(sp.bg){const current=()=>cv.isConnected&&!nLine&&!nStk;drawPremiumBackdrop(c,sp.bg,current).then(ok=>{if(!current())return;if(ok){pick(tool);return;}const im=new Image();im.onload=()=>{if(current()){c.drawImage(im,0,0,1000,1000);pick(tool);}};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg("0 0 200 200",BG[sp.bg](),'width="1000" height="1000"'));});}
      else if (shape) { c.fillStyle = c.strokeStyle = col; spots.forEach(([x, y, s]) => shape.d(c, x, y, s)); }
      pick(tool);
    };
    base();
    app.querySelectorAll(".tool").forEach(b => b.onclick = () => { pop(); pick(b.dataset.t); });
    strokes(cv, c, {down: p => {try{history.push({img:c.getImageData(0,0,1000,1000),nLine,nStk});if(history.length>4)history.shift();}catch(e){}kinds.add(tool); if (tool[0] === "s") { opsDraw(c, STK[+tool[1]], p[0], p[1], 3.4); nStk++; pop(); return false; } nLine++; }});
    $("#undoDraw").onclick=()=>{const last=history.pop();if(last){c.putImageData(last.img,0,0);nLine=last.nLine;nStk=last.nStk;pick(tool);}};$("#brushSize").onclick=()=>{brush=brush===26?46:brush===46?14:26;c.lineWidth=brush;$("#brushSize").textContent=brush===46?"◉":brush===14?"·":"●";};const ask = () => ko(sp.rounds[r]); $("#ask").onclick = ask; ask(); leave(ctx); $("#new").onclick = () => { pop(); base(); };
    $("#done").onclick = () => {
      if (!nLine && !nStk) return ask();
      total.line += nLine; total.stk += nStk; if (!sp.keep) sigs.push(sig(cv));
      cv.toBlob(img => {
        const last = r === sp.rounds.length - 1, url = URL.createObjectURL(img), work = {t: Date.now(), kind: "make", shape: sp.name, img, audio: null, title: ""};
        const go = () => {
          if (!sp.keep || last) { done.push(url); DB.add(work).catch(() => {}); }
          if (!last) { r++; yay(); if (sp.keep) { const im = new Image(); im.onload = () => round(im); im.src = url; } else round(); return; }
          log("make", `만들기 ‘${sp.name}’: ${sp.keep ? "만든 뒤 더 덧붙였어요" : done.length > 1 ? `${done.length}가지를 다르게 만들었어요` : "하나를 만들었어요"}. (선 ${total.line}번, 조각 ${total.stk}개, 쓴 색과 조각 ${kinds.size}가지${work.audio ? ", 말로 설명함" : ""})${sigs.length > 1 ? ` 여러 그림을 만들어 봤어요.` : ""}`);
          ctx.done(null);
        };
        if (!last) return go();
        app.insertAdjacentHTML("beforeend", `<div class="over artwork-finish"><div class="art-share-header">${seedPose("proud")}<div><small>나만의 작품</small><p>어떤 생각을 그렸어?</p></div></div><img class="frame" src="${url}" alt="내가 만든 작품"><small>이야기해도 좋고, 조용히 저장해도 좋아요.</small><div class="row"><button class="lesson-next" id="mic">${ic(I.mic)} 내 목소리 남기기</button><button class="lesson-help" id="skip">작품 저장</button></div></div>`);
        ko("이게 뭐야? 말해 줘!"); let fin=false;
        const stop=recorder($("#mic"),audio=>{if(fin)return;fin=true;work.audio=audio;go();});
        $("#skip").onclick=()=>{if(!stop()&&!fin){fin=true;go();}};
      }, "image/png");
    };
  };
  round();
}

/* ================= 순서 놀이 ================= */
const DIR = {R:[0,1,0], U:[-1,0,-90], L:[0,-1,180], D:[1,0,90]};
function mkPuzzle(sp) {   // {n, len:[lo,hi], pud, goals, rep, fixed}
  const n = sp.n, key = p => p[0]*n + p[1], rnd = () => [Math.random()*n | 0, Math.random()*n | 0];
  const bfs = (a, b, pud) => { const q = [[a, ""]], seen = new Set([key(a)]);
    while (q.length) { const [p, s] = q.shift(); if (key(p) === key(b)) return s;
      for (const d in DIR) { const t = [p[0] + DIR[d][0], p[1] + DIR[d][1]]; if (t[0] >= 0 && t[0] < n && t[1] >= 0 && t[1] < n && !pud.has(key(t)) && !seen.has(key(t))) { seen.add(key(t)); q.push([t, s + d]); } } }
    return null; };
  for (let k = 0; k < 900; k++) {
    const start = sp.fixed ? [n - 1, 0] : rnd(), goals = [rnd()]; if (sp.goals === 2) goals.push(rnd());
    const ks = new Set([key(start)].concat(goals.map(key))); if (ks.size !== goals.length + 1) continue;
    const pud = new Set(); let guard = 0; while (pud.size < (sp.pud || 0) && guard++ < 99) { const p = rnd(); if (!ks.has(key(p))) pud.add(key(p)); }
    let sol;
    if (goals.length === 2) { const a = bfs(start, goals[0], pud), b = a != null && bfs(goals[0], goals[1], pud), c = bfs(start, goals[1], pud), d = c != null && bfs(goals[1], goals[0], pud);
      const x = a != null && b != null ? a + b : null, y = c != null && d != null ? c + d : null; sol = x && y ? (x.length <= y.length ? x : y) : x || y; }
    else sol = bfs(start, goals[0], pud);
    if (!sol || sol.length < sp.len[0] || sol.length > sp.len[1]) continue;
    if (sp.rep && !/(.)\1/.test(sol)) continue;
    return {n, start, goals, pud, sol, key};
  }
  return {n: 3, start: [2,0], goals: [[2,2]], pud: new Set(), sol: "RR", key: p => p[0]*3 + p[1]};
}
function seq(ctx, sp) {
  const count = sp.count || 3; let solved = 0, good = 0;
  const one = () => {
    const P = mkPuzzle(sp), who = shuffle(Object.keys(FR)).slice(0, P.goals.length);
    let short = P.sol; if (sp.rep) short = P.sol.replace(/(.)\1/, "2$1");
    const max = sp.debug ? P.sol.length : sp.rep ? short.length : P.sol.length + 2, cards = Array(max).fill(null);
    if (sp.debug) { const i = Math.random()*P.sol.length | 0; P.sol.split("").forEach((d, j) => cards[j] = d); cards[i] = pickN(["L","U","D","R"], 1, [P.sol[i]])[0]; }
    window.__sol = short;
    let cells = "";
    for (let r = 0; r < P.n; r++) for (let cc = 0; cc < P.n; cc++) {
      const k = P.key([r, cc]), gi = P.goals.findIndex(x => P.key(x) === k);
      cells += `<div class="cell${k === P.key(P.start) ? " start" : ""}${gi >= 0 ? " goal g" + gi : ""}">${gi >= 0 ? pic(who[gi]) : P.pud.has(k) ? svg("0 0 40 40", pa("M6 22Q4 10 16 12Q25 5 31 15Q38 24 28 29Q16 35 6 22Z", C.BLUE) + pa("M13 20Q16 17 20 19", "none", C.W, 1.6)) : ""}</div>`;
    }
    const face = d => d === "2" ? `<svg viewBox="0 0 24 24"><text x="12" y="18" font-family="Big" font-size="19" fill="${C.RED}" text-anchor="middle">×2</text></svg>` : svg("0 0 24 24", `<g transform="rotate(${DIR[d][2]} 12 12)"><path d="${I.arrow}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    show(`<div class="game seq-v6">${bar(ctx, `<button class="peek" id="hear">${who.map(pic).join("")}${ic(I.spk)}</button>`, `<button class="rb" id="new">${ic(I.redo)}</button>`)}
      ${lessonGuide("화살표를 고르면 갈 길이 보여요.","point")}<button class="seq-demo" id="seqDemo">화살표 움직임 보기</button><div class="wrap"><div class="grid" style="--n:${P.n}">${cells}<div class="pbus">${pic("bus")}</div></div></div>
      ${lessonFeedback("어떤 순서로 가면 될까요?")}<div class="seq"></div><div class="pad">${["L","U","D","R"].concat(sp.rep ? ["2"] : []).map(d => `<button class="rb" data-d="${d}" aria-label="${({L:"왼쪽",U:"위",D:"아래",R:"오른쪽",2:"두 번"})[d]}">${d==="2"?face(d):focusGlyph(({L:"left",U:"up",D:"down",R:"right"})[d])}</button>`).join("")}<button class="rb ok go" id="go">${ic(I.play, 1)}</button></div>${prog(count, solved)}</div>`, true);
    fit($(".wrap"), $(".grid"));
    const pb = $(".pbus"); let tries = 0, busy = false;
    const put = p => { pb.style.transform = `translate(${p[1]*100}%, ${p[0]*100}%)`; };
    const names = who.map(w => FR[w][0]).join("하고 ");
    const hear = () => say([[names + "에게 가자!", K], [sp.debug ? "그런데 화살표 한 장이 이상해. 그 한 장을 눌러서 빼고 다시 골라 봐." : sp.rep ? "칸이 모자라. 곱하기 이 카드는 다음 화살표를 두 번 가게 해." : "화살표를 놓고 초록 단추를 눌러.", K]]);
    const drawSeq = now => { const expanded=[];for(let j=0;j<cards.length;j++){const d=cards[j];if(d==="2"){if(DIR[cards[j+1]]){expanded.push(cards[j+1],cards[j+1]);j++;}}else if(DIR[d])expanded.push(d);}let pos=P.start.slice(),route=[P.key(pos)],failure=-1;for(let j=0;j<expanded.length;j++){const delta=DIR[expanded[j]],t=[pos[0]+delta[0],pos[1]+delta[1]];if(t[0]<0||t[0]>=P.n||t[1]<0||t[1]>=P.n||P.pud.has(P.key(t))){failure=j;break;}pos=t;route.push(P.key(pos));}if(now===undefined)markDirectionPreview($(".grid"),route,failure,".cell"); $(".seq").innerHTML = cards.map((d, i) => d ? `<button class="card${i === now ? " now" : ""}" data-i="${i}">${face(d)}</button>` : `<div class="card empty"></div>`).join("");
      app.querySelectorAll(".seq .card[data-i]").forEach(b => b.onclick = () => { if (!busy) { cards[+b.dataset.i] = null; pop(); drawSeq(); } }); };
    put(P.start); drawSeq(); hear();
    app.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const i = cards.indexOf(null); if (busy || i < 0) return; cards[i] = b.dataset.d; pop(); drawSeq(); });
    leave(ctx); $("#hear").onclick = hear; $("#new").onclick = () => one();$("#seqDemo").onclick=()=>{if(!busy)focusDemo(focusById("seq"),one,one);};
    const wait = ms => new Promise(res => after(ms, res));
    $("#go").onclick = async () => {
      if (busy || !cards.some(Boolean)) return; busy = true; tries++; $(".pad").classList.add("off");
      const steps = []; const cs = cards.map((d, i) => [d, i]).filter(x => x[0]);
      for (let i = 0; i < cs.length; i++) { if (cs[i][0] === "2") { if (cs[i + 1] && cs[i + 1][0] !== "2") { steps.push([cs[i + 1][0], cs[i][1]], [cs[i + 1][0], cs[i + 1][1]]); i++; } } else steps.push(cs[i]); }
      let p = P.start.slice(); const alive = () => pb.isConnected, got = new Set();
      for (let i = 0; i < steps.length && alive(); i++) {
        drawSeq(steps[i][1]); const d = steps[i][0], t = [p[0] + DIR[d][0], p[1] + DIR[d][1]];
        if (t[0] < 0 || t[0] >= P.n || t[1] < 0 || t[1] >= P.n || P.pud.has(P.key(t))) { setLessonFeedback("여기는 지나갈 수 없어요. 화살표를 바꿔 봐요.","think");pb.classList.add("shake"); await wait(450); pb.classList.remove("shake"); break; }
        p = t; put(p); tone(330 + i*40, .12, "triangle"); await wait(520);
        const gi = P.goals.findIndex(x => P.key(x) === P.key(p));
        if (gi >= 0 && !got.has(gi)) { got.add(gi); const c = app.querySelector(".cell.g" + gi); if (c) c.classList.add("hop"); tone(880, .15, "triangle"); if (got.size === P.goals.length) break; }
      }
      if (!alive()) return;
      if (got.size === P.goals.length) {
        setLessonFeedback("도착했어요! 길을 만들었네요.","happy");ko(names+"!");solved++; if (tries <= 3) good++;
        log("seq", `화살표 ${cs.length}장으로 ${names}에게 갔어요.${tries > 1 ? ` ${tries}번째에 순서를 고쳐서 성공했어요.` : ""}`);
        await wait(1900); if (!alive()) return;
        if (solved >= count) ctx.done(good/count); else one();
      } else {setLessonFeedback("목적지까지 이어지는 순서를 다시 생각해 봐요.","think"); await wait(500); if (!alive()) return; app.querySelectorAll(".cell.hop").forEach(c => c.classList.remove("hop")); put(P.start); drawSeq(); await wait(450); busy = false; if ($(".pad")) $(".pad").classList.remove("off"); }
    };
  };
  one();
}

/* ================= 과목과 차례 ================= */
const SUBJ = {};   // course.js가 채운다
const SUBS = ["ko", "en", "num", "make", "seq"];
const doneCount = sub => Object.keys(S.done[sub] || {}).filter(i => !!S.done[sub][i] && SUBJ[sub].lessons[Number(i)]).length;
const completed = (sub, i) => !!(S.done[sub] || {})[i];
const nextUnfinished = (sub, start=0) => { const len=SUBJ[sub].lessons.length; for (let n=0;n<len;n++) { const idx=(start+n)%len; if (!completed(sub,idx)) return idx; } return Math.min(start,len-1); };
const DAYS = [1, 3, 7];   // 끝낸 놀이는 하루, 사흘, 이레 뒤에 한 번씩 다시 본다
const due = sub => Object.keys(S.rev[sub] || {}).map(Number).filter(i => { const v = S.rev[sub][i]; return SUBJ[sub].lessons[i] && v.n < DAYS.length && Date.now() - v.t >= DAYS[v.n]*864e5; }).sort((x, y) => x - y);
const FRIENDS = ["rabbit", "bear", "duck", "cat", "dog", "pig", "frog", "lion"], FCOL = {rabbit: C.PINK, bear: C.BLUE, duck: C.YEL, cat: "#FF8A2A", dog: "#C98B5A", pig: "#FF8FA3", frog: C.GRN, lion: "#E0A800"};
const J = (w, a, b) => w + (((w.charCodeAt(w.length - 1) - 0xAC00) % 28) ? a : b);   // 받침에 따라 이/가, 은/는
const STORY = {   // 과목·단계마다 친구가 겪는 일. f = 친구 이름
  ko: [0, f => `${J(f, "이", "가")} 울고 있어요. “가방이 열려서 내 물건이 다 쏟아졌어! 같이 찾아 줄래?”`, f => `${J(f, "이", "가")} 이사를 해요. “짐을 나눠 담아야 하는데 너무 많아. 도와줄래?”`, f => `${J(f, "이", "가")} 가게를 열었어요. “물건마다 이름표를 붙여야 해. 글자를 같이 봐 줄래?”`,
    f => `${J(f, "이", "가")} 할머니께 편지를 쓰고 싶대요. “나는 글자를 아직 몰라. 같이 써 볼래?”`, f => `${J(f, "이", "가")} 가게 간판을 만들어요. “글자 조각이 모자라. 같이 만들어 줄래?”`, f => `${J(f, "이", "가")} 아끼는 글자 블록이 둘로 쪼개졌어요. “다시 붙여 줄 수 있어?”`],
  en: [0, f => `버스가 바다 건너 먼 마을에 왔어요. 여기 사는 ${J(f, "은", "는")} 영어로 말해요. “Hello! Help me, please!” 잘 듣고 찾아 줘요.`, f => `${J(f, "이", "가")} 영어로 부탁을 해요. 무슨 말인지 잘 듣고 도와줘요.`, f => `${J(f, "이", "가")} 글자 과자를 굽고 있어요. “Let's make letters!” 같이 만들어요.`,
    f => `${J(f, "이", "가")} 물건을 글자 상자에 넣고 있어요. 어느 상자에 넣을지 도와줘요.`, f => `${J(f, "이", "가")} 책을 들고 왔어요. “Read with me!” 같이 읽어 줘요.`],
  num: [0, f => `${J(f, "이", "가")} 소풍 도시락을 싸요. “몇 개 넣었는지 모르겠어. 같이 세어 줄래?”`, f => `${J(f, "이", "가")} 잔치를 준비해요. “손님이 많이 와! 이번엔 많이 세어야 해. 도와줄래?”`, f => `${J(f, "이", "가")} 친구랑 다투고 있어요. “누구 게 더 많아? 누구 게 더 커?” 대신 봐 줘요.`,
    f => `${J(f, "이", "가")} 목걸이를 꿰고 있어요. “다음엔 뭘 꿰어야 하지?”`, f => `${J(f, "이", "가")} 선물을 더 받았어요. “이제 모두 몇 개지?”`, f => `${J(f, "이", "가")} 간식을 먹었어요. “어? 몇 개 남았지?”`],
  make: [0, f => `${J(f, "이", "가")} 심심해해요. “이 모양으로 뭘 만들 수 있을까? 네 생각을 보여 줘!”`, f => `${J(f, "이", "가")} 물어봐요. “하나 말고 또 뭐가 될 수 있어? 여러 개 보여 줘!”`, f => `${J(f, "이", "가")} 달려왔어요. “큰일 났어! 친구가 곤란해. 어떻게 도와주면 좋을까?”`,
    f => `${J(f, "이", "가")} 고개를 갸웃해요. “다르게 보면 다른 게 된대. 정말이야?”`, f => `${J(f, "이", "가")} 말해요. “더 멋지게 꾸며 줄 수 있어?”`, f => `${J(f, "이", "가")} 말해요. “이번엔 네 마음대로 해 봐!”`],
  seq: [0, f => `저 멀리서 ${J(f, "이", "가")} 손을 흔들어요. “나도 태워 줘!” 버스에게 가는 길을 알려 줘요.`, f => `${J(f, "이", "가")} 기다리는데 길에 웅덩이가 생겼어요. 웅덩이를 피해서 가는 길을 알려 줘요.`, f => `누가 길을 잘못 알려 줬어요! ${J(f, "이", "가")} 기다리고 있어요. 틀린 곳을 고쳐 줘요.`,
    f => `${J(f, "은", "는")} 아주 멀리 살아요. 긴 길을 차근차근 알려 줘요.`, f => `화살표 카드가 모자라요! ${J(f, "에게", "에게")} 가려면 같은 길을 한 번에 두 번 가야 해요.`, f => `${J(f, "이", "가")} 넓은 들판 끝에 있어요. 버스가 길을 잃지 않게 알려 줘요.`]
};
const storyOf = (sub, L, fr) => { if (L.story) return L.story; const f = W(fr).ko, fn = (STORY[sub] || [])[parseInt(L.stage) || 1]; return fn ? {intro: `버스가 달리다가 멈췄어요. ${fn(f)}`, outro: `“고마워! 덕분에 다 됐어.” ${J(f, "이", "가")} 버스에 탔어요. 선물로 스티커를 줬어요.`} : null; };
function storyWorld(sub,fr,text,aboard){
 const key=aboard?"finish":sub;
 const mentioned=WORDS.filter(w=>w.id!==fr&&(text.includes(w.ko)||new RegExp("\\b"+w.en+"\\b","i").test(text))).map(w=>w.id);
 const defaults={ko:["bus","house","book"],en:["boat","book","ball"],num:["apple","banana","cake"],make:["carrot","flower","book"],seq:["bus","tree","house"]};
 const props=[...new Set([fr,...mentioned,...(defaults[sub]||["bus"])])].slice(0,3).filter(id=>PIC[id]);
 return '<div class="story-world" style="--world:url(assets/stage-'+key+'.webp)"><div class="story-guide">'+castPortrait(SUBJECT_CAST[sub]||"tteum",aboard?"happy":"point")+'</div><div class="scene-props">'+props.map((id,i)=>'<button class="story-prop p'+i+'" data-prop="'+id+'" aria-label="'+esc(W(id)?.ko||id)+' 소리 듣기">'+pic(id)+'</button>').join('')+'</div><span class="scene-tag">'+(aboard?"함께 도와줬어요":"그림을 눌러서 더 만나 봐요")+'</span></div>';
}
function bindStoryProps(){app.querySelectorAll("[data-prop]").forEach(b=>b.onclick=()=>{const w=W(b.dataset.prop);if(w){b.classList.remove("touch-bounce");void b.offsetWidth;b.classList.add("touch-bounce");ko(w.ko);}});}
function scene(sub,fr,text,aboard,cb){
 const ctx={sub,total:0},title=aboard?"모험을 마쳤어요":"어떤 일이 생겼을까요?";
 show('<div class="game story-stage story-v6 story-'+sub+'">'+bar(ctx,'<button class="peek" id="hear">'+ic(I.spk)+'</button>')+lessonGuide(title,aboard?"happy":"point")+'<div class="wrap story-world-wrap">'+storyWorld(sub,fr,text,aboard)+'</div><p class="story-caption">'+esc(text)+'</p><div class="lesson-footer">'+lessonNext(aboard?"모험 완료":"함께 도와주기")+'</div></div>',true);
 const hear=()=>ko(text.replace(/[“”]/g,""));$('#hear').onclick=hear;bindStoryProps();leave(ctx);hear();$('#next').onclick=cb;
}
function runLesson(sub, idx, review) {
  if (S.strict && overTime()) { bye(); return; }
  const L = SUBJ[sub].lessons[idx], steps = review ? L.steps.slice(-1) : L.steps, scores = [], fr = L.fr || FRIENDS[idx % 8], st = review ? null : storyOf(sub, L, fr); let i = 0;
  let extended=false;
  const next = res => {
    if (res != null) scores.push(res);
    if (i < steps.length) { const s = steps[i]; s({sub, idx, fr, step: i++, total: steps.length, done: next}); }
    else if (!review && sub!=="make" && !extended) {extended=true;creativeBridge(sub,idx,fr,next);}
    else if (st) scene(sub, fr, st.outro, true, () => finishLesson(sub, idx, scores, review));
    else finishLesson(sub, idx, scores, review);
  };
  if (st) scene(sub, fr, st.intro, false, () => next()); else next();
}
function finishLesson(sub, idx, scores, review) {
  const L = SUBJ[sub].lessons[idx], avg = scores.length ? scores.reduce((a, b) => a + b, 0)/scores.length : 1, pass = avg >= .6, more = idx + 1 < SUBJ[sub].lessons.length;
  S.rev[sub] = S.rev[sub] || {};
  if (review) { if (pass) { S.rev[sub][idx].n++; S.rev[sub][idx].t = Date.now(); } }
  else if (pass) { const d = S.done[sub] = S.done[sub] || {}; d[idx] = true; if (idx === (S.prog[sub] || 0)) S.prog[sub] = nextUnfinished(sub,idx + 1); if (SUBJ[sub].review && !S.rev[sub][idx]) S.rev[sub][idx] = {t: Date.now(), n: 0}; }
  let stk = null; if (pass) { const left = WORDS.map(w => w.id).filter(id => !S.stk.includes(id)); if (left.length) { stk = left[Math.random()*left.length | 0]; S.stk.push(stk); } }
  S.lessonEvents=[{sub,idx,title:L.t,age:S.age,time:Date.now(),review:!!review,completed:pass,steps:scores.length},...(S.lessonEvents||[])].slice(0,300);save(); if (pass) yay();
  log(sub, `${SUBJ[sub].name} ${idx + 1}번 ‘${L.t}’${review ? "를 다시 봤어요." : "를 끝냈어요."}${scores.length ? ` 한 번에 해낸 것: ${Math.round(avg*100)}%.` : ""}${pass ? "" : review ? " 잊은 것이 있어서 다음에 또 다시 봐요." : " 아직 어려워해서 다음에 같은 놀이를 한 번 더 해요."}`);
  const nextRev = review && pass ? due(sub)[0] : null, hasGo = review ? (!pass || nextRev != null) : !(pass && !more);
  show('<div class="over lesson-finish"><div class="finish-seed">'+castPortrait(SUBJECT_CAST[sub]||"tteum",pass?"happy":"proud")+'</div>'+(stk?'<div class="finish-sticker">'+pic(stk)+'</div>':'')+'<small>오늘의 발견 · '+esc(L.t)+'</small><p>'+(pass?"새로운 걸 발견했어요!":"오늘도 생각을 해 봤어요.")+'</p><span>'+(pass?"다시 해도 좋고 다른 놀이도 좋아요.":"어려운 부분은 다음에 다시 만나 봐요.")+'</span><div class="row"><button class="lesson-next" id="tomap">놀이 목록</button>'+(hasGo?lessonNext(pass?"다음 모험":"한 번 더 해 보기","go"):"")+'</div></div>');
  say(stk ? [["끝!", K], [W(stk).ko, K], ["스티커를 받았어!", K]] : [[pass ? "끝! 잘 놀았어." : "한 번 더 해 볼까?", K]]);
  $("#tomap").onclick = () => map(sub);
  if ($("#go")) $("#go").onclick = () => overTime() ? bye() : review ? runLesson(sub, pass ? nextRev : idx, true) : runLesson(sub, pass ? idx + 1 : idx);
}

/* ================= 첫 화면: 과목 고르기 ================= */
const ROOM = {
  ko:{label:"이야기 마을",short:"창의 한글",sub:"낱말을 엮어 새 이야기 만들기",tag:"말 · 글자",emoji:"가",accent:"#E8A453"},
  en:{label:"Hello 정원",short:"창의 영어",sub:"낱말을 조합해 나만의 표현 만들기",tag:"듣기 · 표현",emoji:"A",accent:"#CD7D9F"},
  num:{label:"숫자 숲",short:"창의 수학",sub:"여러 방법으로 수와 규칙 발견하기",tag:"수 · 규칙",emoji:"123",accent:"#429C82"},
  make:{label:"상상 공방",short:"만들기",sub:"정답 없이 그리고 이야기하기",tag:"창의 · 표현",emoji:"✦",accent:"#8E83BF"},
  seq:{label:"코딩 탐험",short:"창의 코딩",sub:"길과 규칙을 만들고 고치기",tag:"순서 · 논리",emoji:"➜",accent:"#D68A61"},
};
function roomIcon(sub) {
  if (sub === 'ko') return svg('0 0 120 96', re(7,14,76,68,'#FCE3AE',19)+pa('M17 24Q38 13 57 25V75Q37 65 17 75Z','#fff9ec', '#DDAF6E',1.7)+pa('M57 25Q77 13 96 24V75Q77 65 57 75Z','#fff9ec','#DDAF6E',1.7)+pa('M56 25V75','none','#DDAF6E',1.7)+`<text x="36" y="49" font-family="Big" font-size="23" text-anchor="middle" fill="#A75A35">가</text>`+`<text x="76" y="49" font-family="Big" font-size="21" text-anchor="middle" fill="#A75A35">나</text>`+g(rabbit(),99,62,.48)+ci(104,19,5,'#F6C25D'));
  if (sub === 'en') return svg('0 0 120 96', re(8,13,80,69,'#FAD9E7',19)+g(re(-22,-22,44,44,'#fff7ed',9)+re(-20,-20,40,40,'none',8),39,37,1,-10)+g(re(-22,-22,44,44,'#EBAEC2',9),72,53,1,9)+`<text x="38" y="46" font-family="Big" font-size="26" text-anchor="middle" fill="#AB5476">A</text><text x="73" y="61" font-family="Big" font-size="24" text-anchor="middle" fill="#fffaf3">b</text>`+g(duck(),104,65,.48)+ci(103,20,4,'#E9A2B7'));
  if (sub === 'num') return svg('0 0 120 96', re(10,15,91,66,'#C9EEE0',19)+g(re(-19,-18,38,36,'#FFF5DE',9),36,35,1,-9)+g(re(-19,-18,38,36,'#F8D281',9),81,55,1,8)+`<text x="36" y="44" font-family="Big" font-size="25" text-anchor="middle" fill="#46816B">1</text><text x="81" y="65" font-family="Big" font-size="23" text-anchor="middle" fill="#99612F">2</text>`+ci(58,70,5,'#71B89D')+ci(102,17,4,'#7EAC99')+ci(110,26,2,'#7EAC99'));
  if (sub === 'make') return svg('0 0 120 96', re(7,13,86,68,'#DDD9F0',19)+g(re(-31,-28,62,56,'#FFFCF6',9),55,45,1,-9)+ci(45,41,14,'#E7AA6A')+pa('M30 59Q43 44 54 60Q65 45 77 57V64H30Z','#A1CDB6')+g(pa('M-3 -23H3V20L0 28L-3 20Z','#D2889E')+re(-3,-23,6,8,'#B4C9B1',2),83,48,1.15,36)+g(pa(STAR,'#F9CA76'),22,22,.38)+ci(104,23,5,'#C2ACDF'));
  if (sub === 'seq') return svg('0 0 120 96', re(10,14,92,68,'#FBE2CB',19)+pa('M17 70C19 27 53 78 69 45S101 39 108 20','none','#FFF8E7',13)+pa('M17 70C19 27 53 78 69 45S101 39 108 20','none','#D5A87F',1.8)+g(bus([],true),14,39,.43)+g(pa('M-6 6V-6H6M0 -12L6 -6L0 0','none','#CE7348',2.5),91,28,1.3)+g(rabbit(),104,66,.45));
}
function getRecommendation(){
  // 복습을 먼저 만나고, 다른 놀이방도 고루 경험하게 합니다. 연령 선택은 추천에만 적용됩니다.
  for (const sub of SUBS) { const d = due(sub); if (d.length) return {sub,idx:d[0],review:true}; }
  const order=["make","num","ko","seq","en"];
  const candidates=order.map(sub=>{ const sb=SUBJ[sub], older=sb.lessons.findIndex(l=>l.stage===sb.older), max=S.age===3&&older>=0?older:S.age===4?Math.max(older+1,Math.ceil(sb.lessons.length*.80)):sb.lessons.length; let idx=-1;
    for(let i=0;i<max;i++) if(!completed(sub,i)){idx=i;break;}
    return {sub,idx,review:false,count:doneCount(sub),max}; }).filter(x=>x.idx>=0);
  candidates.sort((a,b)=>a.count-b.count || order.indexOf(a.sub)-order.indexOf(b.sub));
  return candidates[0] || {sub:"make",idx:0,review:false};
}
let privateFilmEntry=false;
function home(){
 if(!privateFilmEntry&&typeof location!=="undefined"){const params=new URLSearchParams(location.search);const write=params.get("write");if(typeof WRITING_GROUPS!=="undefined"&&WRITING_GROUPS.some(g=>g.id===write)){privateFilmEntry=true;const letter=params.get("letter");return letter&&writingGuide(write,letter)?writingLesson(write,letter,()=>writingHome(focusHome,write)):writingHome(focusHome,write);}const play=params.get("play");if(["seq","num","ko","en","make"].includes(play)){privateFilmEntry=true;return startFocus(play,focusHome,{skipDemo:true});}if(params.get("filmTest")==="1"){privateFilmEntry=true;return privateFilmLab(focusHome);}const film=params.get("film3d");if(film==="1"||["seq","num","ko","en","make"].includes(film)){privateFilmEntry=true;return startFocus(film==="1"?"seq":film,focusHome);}}
 return focusHome();
}
function exploreHome() {
  const plan=currentDailyPlan(),day=dailyStatus(plan),route=DAY_ROUTES[plan.theme],rec=getRecommendation(), total=SUBS.reduce((n,s)=>n+SUBJ[s].lessons.length,0), count=SUBS.reduce((n,s)=>n+doneCount(s),0), label=ROOM[rec.sub].label;
  const art=svg('0 0 100 100', re(9,18,82,64,'#FFFCF3',13)+re(16,25,68,50,'#F5DCE2',9)+ci(70,36,7,'#F8C36D')+pa('M16 65L39 43L56 56L67 50L84 65V75H16Z','#89BFAE')+g(pa(STAR,'#EFB66C'),84,20,.46));
  show(`<main class="home home-pro"><div class="home-inner">
    <header class="brandbar"><button class="parent-pill" id="focusReturn" aria-label="집중 놀이로 돌아가기">${ic(I.back)} 집중 놀이</button><div class="brand"><div class="brand-mark">${seedPose("curious")}</div><div><h1>${S.name ? `${esc(N())}네 놀이터` : '우리 집 놀이터'}</h1><span>생각이 자라는 창의력 놀이터</span></div></div><button class="parent-pill" id="lock" aria-label="어른 코너, 길게 누르기">${ic(I.lock)}<span>어른 코너<small>꾹 눌러요</small></span></button></header>
    <section class="hero-card" aria-label="오늘의 추천 놀이"><div class="hero-art" style="--hero-art:url(${projectArt(plan.project)})" role="img" aria-label="오늘 추천 모험의 장면"></div><div class="hero-seed">${seedPose("idea")}</div><div class="hero-copy"><div class="eyebrow"><i></i> 틈이의 12가지 생각 모험</div><h2>정답은 하나가<br>아니야!</h2><p>${S.name ? `${esc(N())}, ` : ''}매번 새로운 장소에서 다른 방식으로 생각하고 만들어요.</p><div class="rec-card"><div class="rec-icon">${seedPose("point")}</div><div><span>오늘의 주제 · ${esc(getProject(plan.project).domain)}</span><strong>${esc(route.name)}</strong></div></div><div class="hero-daily-steps"><span class="${day.project?"done":""}">생각 실험</span><span class="${day.world?"done":""}">직접 만들기</span><span class="${day.offline?"done":""}">생활 놀이</span></div><button class="hero-start" id="dailyJourney"><span class="play-dot">${ic(I.play,1)}</span> 오늘의 생각 모험 <span class="start-arrow">${ic(I.next)}</span></button><button class="hero-daily-link" id="startToday">12가지 모험 시작 ${ic(I.next)}</button><button class="hero-basic" id="basicToday">기초 연습 이어서 하기</button></div><div class="hero-badge">10분의 작은 발견<br><strong>오늘도 한 걸음</strong></div></section>
    <section class="world-home-banner"><div><small>새 자유 창작 놀이</small><h2>틈이의 상상 공방</h2><p>내가 만든 물길, 그림책, 영어 가게, 코드가 실제로 움직여요.</p><button class="world-button" id="studioHome">상상 공방 시작 ${ic(I.next)}</button></div>${castPortrait("moroo")}</section><section class="mission-banner project-gallery-banner"><div class="mission-mini">${seedPose("proud")}</div><div><small>작품·시도·발견</small><strong>나의 발견 전시회</strong><span>모험에서 만든 생각과 결과를 다시 만나요.</span></div><button id="projectGallery" class="mission-open">전시회 열기 ${ic(I.next)}</button></section><section class="cast-home"><div><small>틈이의 세계관</small><h2>생각 친구들과 놀아요</h2></div><button id="castHome" class="cast-home-btn" aria-label="생각 친구들 만나기">${Object.keys(FRIEND_CAST).map(id=>'<span>'+castPortrait(id)+'</span>').join('')}<b>친구 만나기</b></button></section><div class="sound-home"><button id="testSound" class="linkbtn" aria-label="틈이 목소리 듣기">${ic(I.spk)} 틈이 목소리 듣기</button><span>새 음성 · 12가지 모험 시작과 생각 나누기</span></div>
    <section class="mission-banner"><div class="mission-mini">${seedPose('point')}</div><div><small>만 ${S.age}세 추천 · 12주 탐험</small><strong>우리 집 창의력 탐험대</strong><span>생활 속 발견, 생각 나누기, 몸으로 놀이</span></div><button id="missionMap" class="mission-open">탐험 시작 ${ic(I.next)}</button></section><section class="room-section"><div class="section-head"><div><span class="section-kicker">기초 연습 도서관</span><h2>배운 것을 다시 만나 봐요</h2></div><span class="total-progress">${count} / ${total} 놀이</span></div><div class="subs pro-subs">${SUBS.map(sub=>{const rm=ROOM[sub],p=doneCount(sub),n=SUBJ[sub].lessons.length,d=due(sub).length;return `<button data-sub="${sub}" class="c-${sub} room-card" style="--accent:${rm.accent}"><div class="room-ill"><img class="practice-cover" src="${projectArt(({ko:"story",en:"english",num:"share",make:"invent",seq:"bridge"})[sub])}" alt=""><small>${rm.tag}</small></div><div class="room-info"><strong>${rm.label}</strong><span>${rm.short} · ${n}개 놀이</span></div><div class="room-foot"><div class="meter" aria-hidden="true"><i style="width:${Math.round(p/n*100)}%"></i></div><span>${p}/${n}</span>${d?`<u class="due">다시 ${d}</u>`:''}</div></button>`}).join('')}
    <button data-sub="album" class="c-album room-card" style="--accent:#D5AD71"><div class="room-ill">${art}<small>기억 · 성장</small></div><div class="room-info"><strong>나의 보물 상자</strong><span>작품·목소리·스티커</span></div><div class="room-foot"><span>스티커 ${S.stk.length}/${WORDS.length}</span><span class="album-arrow">${ic(I.next)}</span></div></button></div></section>
    <footer class="home-footer"><span>오늘 논 시간 ${Math.round((S.used[today()]||0)/60)}분${S.limit ? ` / ${S.limit}분` : ''}</span><span>아이의 작품과 목소리는 기기 안에만 보관해요.</span></footer>
    </div></main>`);
  $("#focusReturn").onclick=focusHome;
  $("#missionMap").onclick=()=>missionMap();
  $("#studioHome").onclick=()=>studioHub(home);
  $("#projectGallery").onclick=()=>projectGallery(home);
  $("#castHome").onclick=()=>castPage(home);
  $("#testSound").onclick=testSound;
  $("#startToday").onclick=()=>projectIndex();
  $("#dailyJourney").onclick=()=>dailyJourney(home);
  $("#basicToday").onclick=()=>{pop();runLesson(rec.sub,rec.idx,rec.review);};
  app.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{pop();b.dataset.sub==='album' ? album():map(b.dataset.sub);});
  hold($("#lock"),1500,adult);
}

/* 과목 안: 쉬운 것부터 차례로 */
function map(sub) {
  const Sb = SUBJ[sub], cur = Math.min(S.prog[sub] || 0, Sb.lessons.length - 1), allDone = doneCount(sub) >= Sb.lessons.length, dd = due(sub), wk = Sb.practice ? Object.keys(S.weak[sub] || {}) : []; let html = "", stage = "";
  Sb.lessons.forEach((L, i) => {
    if (L.stage !== stage) { if (stage) html += "</div>"; stage = L.stage; html += `${stage === Sb.older ? `<p class="agebar">여기부터는 보통 네댓 살부터 해요. 서두르지 않아도 돼요.</p>` : ""}<h3>${esc(stage)}</h3><div class="lessons">`; }
    const st = completed(sub,i) ? "did" : i === cur ? "now" : "";
    html += `<button class="lz ${st}" data-i="${i}"><i>${st === "did" ? ic(I.check) : i + 1}</i><span>${esc(L.t)}</span>${dd.includes(i) ? `<u class="due">다시</u>` : ""}</button>`;
  });
  show(`<div class="page c-${sub}"><div class="bar"><button class="rb" id="home">${ic(I.home, 1)}</button><h2>${Sb.name}</h2><button class="rb ok" id="cont">${ic(I.play, 1)}</button></div>
    <p class="note">${esc(Sb.note)}${allDone ? " 끝까지 다 했어요. 아무 놀이나 다시 할 수 있어요." : ""}</p>${["ko","en","num","seq"].includes(sub)?'<button class="revbtn lab-course" id="openSubjectLab">틈이와 창의력 실험하기</button>':""}${sub==="seq"?'<button class="revbtn" id="buildPath">잇이의 길 만들기 · 자유 코딩</button>':""}${wk.length ? `<button class="revbtn weak" id="weak">${ic(I.play, 1)} 헷갈려 한 것 연습 ${wk.length}개</button>` : ""}${dd.length ? `<button class="revbtn" id="rev">${ic(I.redo)} 전에 배운 것 다시 보기 ${dd.length}개</button>` : ""}${html}</div></div>`);
  $("#home").onclick = home; $("#cont").onclick = () => { pop(); dd.length ? runLesson(sub, dd[0], true) : runLesson(sub, cur); };
  if($("#openSubjectLab")) $("#openSubjectLab").onclick=()=>openLab({ko:"story",en:"english",num:"share",seq:"bridge"}[sub],()=>map(sub));
  if($("#buildPath")) $("#buildPath").onclick=()=>codingStudio(()=>map("seq"));
  if ($("#weak")) $("#weak").onclick = () => { if (S.strict && overTime()) { bye(); return; } pop(); quiz({sub, step: 0, total: 1, done: r => { log(sub, `${Sb.name}: 헷갈려 한 것 ${wk.length}개를 따로 연습했어요.`); map(sub); }}, Sb.practice(shuffle(wk).slice(0, 6))); };
  if ($("#rev")) $("#rev").onclick = () => { pop(); runLesson(sub, dd[0], true); };
  app.querySelectorAll(".lz:not(.locked)").forEach(b => b.onclick = () => { pop(); runLesson(sub, +b.dataset.i); });
  const now = app.querySelector(".lz.now"); if (now) now.scrollIntoView({block: "center"});
}

/* ================= 모음집 ================= */
const when = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
async function album() {
  const works = (await DB.all().catch(() => [])).filter(w => w.kind !== "voice").sort((a, b) => b.t - a.t), urls = new Map();
  works.forEach(w => { try { urls.set(w.id, URL.createObjectURL(w.img)); } catch (e) {} });
  show(`<div class="page"><div class="bar"><button class="rb" id="home">${ic(I.home, 1)}</button><h2>${esc(N())}의 모음집</h2><span class="rb ghost"></span></div>
    <h3>스티커 ${S.stk.length} / ${WORDS.length}</h3><div class="stks">${WORDS.map(w => `<button class="stk${S.stk.includes(w.id) ? "" : " none"}" data-w="${w.id}">${pic(w.id)}</button>`).join("")}</div><h3>만든 것</h3>
    ${works.length ? `<div class="works">${works.map(w => `<button class="work" data-id="${w.id}"><img src="${urls.get(w.id) || ""}" alt=""><span>${esc(w.title || (w.audio ? "목소리 있음" : "이름 없음"))}</span><em>${when(w.t)} · ${esc(w.shape || "")}</em></button>`).join("")}</div>`
      : `<p class="empty-note">아직 작품이 없어요.<br>만들기에서 그림을 만들면 여기에 쌓여요.</p>`}
    <h3>어른이 보는 기록</h3>
    ${S.log.length ? `<ul class="logs">${S.log.slice(0, 50).map(x => `<li><time>${when(x.t)}</time>${esc(x.x)}</li>`).join("")}</ul>` : `<p class="empty-note">놀이를 하면 ${esc(N())}가 한 일이 여기에 적혀요.</p>`}</div>`);
  cleanup.push(() => urls.forEach(u => URL.revokeObjectURL(u)));
  $("#home").onclick = home;
  app.querySelectorAll(".stk:not(.none)").forEach(b => b.onclick = () => { pop(); ko(W(b.dataset.w).ko); });
  app.querySelectorAll(".work").forEach(b => b.onclick = () => {
    const w = works.find(x => x.id === +b.dataset.id); let au;
    app.insertAdjacentHTML("beforeend", `<div class="modal"><div class="sheet"><img src="${urls.get(w.id) || ""}" alt="">
      <input type="text" id="title" maxlength="40" placeholder="${esc(N())}가 뭐라고 했나요?" value="${esc(w.title || "")}">
      <div class="row">${w.audio ? `<button class="rb red" id="playv">${ic(I.spk)}</button>` : ""}<button class="rb ok" id="close">${ic(I.check)}</button><button class="rb" id="del">${ic(I.x)}</button></div>
      <p class="note">지우려면 X를 꾹 누르세요.</p></div></div>`);
    $("#close").onclick = () => { if (au) au.pause(); const t = $("#title").value.trim(); app.querySelector(".modal").remove(); if (t !== (w.title || "")) { w.title = t; DB.put(w).then(album, album); } };
    if (w.audio) $("#playv").onclick = () => { try { if (au) au.pause(); au = new Audio(URL.createObjectURL(w.audio)); au.play(); } catch (e) {} };
    hold($("#del"), 1500, () => DB.del(w.id).then(album, album));
  });
}

/* ================= 어른 코너 ================= */
function adult() {
  const opt = (key, list) => `<div class="opts">${list.map(([v, t]) => `<button data-k="${key}" data-v="${v}" class="${String(S[key]) === String(v) ? "on" : ""}">${t}</button>`).join("")}</div>`;
  show(`<div class="page"><div class="bar"><button class="rb" id="home">${ic(I.home, 1)}</button><h2>어른 코너</h2><span class="rb ghost"></span></div>
    <div class="field"><label>아이 이름</label><input type="text" id="name" maxlength="10" value="${esc(S.name)}"></div>
    <div class="field"><label>추천 놀이 연령</label>${opt("age", [[3,"만 3세"],[4,"만 4세"],[5,"만 5세 이상"]])}<p class="note">연령은 추천의 시작점이에요. 아이가 원하는 활동은 자유롭게 선택할 수 있어요.</p></div>
    <div class="field"><label>아이 그림</label>${opt("girl", [[false, "짧은 머리"], [true, "긴 머리"]])}</div>
    <div class="field"><label>아이가 한 것</label><span id="adultMainReport"></span><details class="adult-more"><summary>다른 기록 더 보기</summary><button class="linkbtn" id="growthDashboard">최근 7일 생각 기록 · 종이 놀이 카드</button><button class="linkbtn" id="creativityReport">탐험 기록 · 부모 관찰 노트</button><button class="linkbtn" id="projectReport">12가지 프로젝트 성장 보고서</button><button class="linkbtn" id="studioReport">상상 공방 성장 기록</button></details><p class="note">실제로 한 활동만 기록해요. 발달 점수나 진단을 제공하지 않아요.</p></div>
    <details class="field adult-more" id="adultAdvanced"><summary>예전 놀이 설정 · 영상 비교</summary><label>나만의 학습 영상 테스트</label><button class="linkbtn" id="privateFilmLab">이 기기에서 영상 비교하기</button><p class="note">내가 가진 영상 파일을 서버로 전송하지 않고 재생해요. 공개 학습 영상은 변경되지 않아요.</p><label>예전 놀이 어디까지 했나</label>${SUBS.map(s => `<div class="stepper"><b>${SUBJ[s].name}</b><button data-p="${s}" data-d="-1">−</button><span>${Math.min((S.prog[s] || 0) + 1, SUBJ[s].lessons.length)}번 / ${SUBJ[s].lessons.length}</span><button data-p="${s}" data-d="1">+</button></div>`).join("")}
      <p class="note">끝낸 놀이는 하루, 사흘, 이레 뒤에 "다시 보기"로 짧게 한 번씩 다시 나와요. 모든 놀이는 처음부터 열려 있어서 아무거나 눌러서 할 수 있어요. 노란 칸은 "다음에 할 차례"를 알려 주는 표시일 뿐이에요. 그 표시를 여기서 옮길 수 있어요.</p></details>
    <div class="field"><label>목소리와 속도</label>${opt("voiceMode",[["recorded","기존 음원"],["device","기기 목소리"]])}${opt("voiceRate",[[.95,"차분하게"],[1.12,"자연스럽게"],[1.25,"경쾌하게"]])}
      ${["ko-KR","en-US"].map(l=>'<label class="voice-label">'+(l===K?'한국어':'영어')+' 기기 목소리</label><select class="voice-select" data-voice="'+(l===K?'voiceKo':'voiceEn')+'"><option value="">추천 목소리</option>'+deviceVoices(l).map(v=>'<option value="'+esc(v.voiceURI)+'" '+((l===K?S.voiceKo:S.voiceEn)===v.voiceURI?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select>').join('')}
      <div class="voice-test"><button class="linkbtn" id="testKo">한국어 미리 듣기</button><button class="linkbtn" id="testEn">영어 미리 듣기</button></div><p class="note">기존 음원을 빠르게 읽거나 기기에 설치된 목소리를 선택해요. 기기별 지원 음성이 다르고 직접 녹음한 낱말은 원래 속도로 재생돼요.</p><button class="linkbtn" id="tovoice">엄마 아빠 목소리 녹음하기 (${Object.keys(VOICE).length}개 녹음됨)</button></div>
    <div class="field"><label>하루 놀이 시간</label>${opt("limit", [[10, "10분"], [15, "15분"], [20, "20분"], [0, "끄기"]])}<p class="note">오늘 논 시간: ${Math.round((S.used[today()] || 0)/60)}분. 놀이 도중에는 끊지 않고, 하던 놀이를 끝낸 뒤 다음 놀이로 넘어가려 할 때만 “오늘은 여기까지”가 나와요. ${S.strict ? "하루 제한을 넘으면 다음 활동은 어른의 5분 연장으로 시작할 수 있어요." : "부드러운 안내 모드에서는 과목에서 직접 놀이를 선택할 수 있어요."}</p><div class="field"><label>놀이 시간 안내 방식</label>${opt("strict", [[true,"다음 놀이 제한"],[false,"부드러운 안내만"]])}</div><button class="linkbtn" id="zero">오늘 논 시간 0으로 돌리기</button></div>
    <div class="field"><label>기록 보관 · 다른 기기로 옮기기</label><button class="linkbtn" id="backupSave">기록 파일로 저장하기</button><button class="linkbtn" id="backupLoad">저장한 기록 파일 불러오기</button><input type="file" id="backupFile" accept="application/json,.json" hidden><p class="note" id="backupNote" role="status">진도·수업 기록·쓴 글자·설정을 파일 하나로 저장해요. 새 기기에서 그 파일을 불러오면 이어서 할 수 있어요. 그림 작품과 녹음한 목소리는 파일에 담기지 않아요.</p></div>
    <div class="field"><label>앱처럼 쓰기</label><p class="note">크롬·엣지는 주소창 오른쪽의 설치 단추, 아이폰·아이패드 사파리는 공유 단추 → “홈 화면에 추가”를 누르면 주소창 없이 열려요. 한 번 연 뒤에는 인터넷이 없어도 수업이 열려요(영상은 인터넷이 필요해요).</p></div>
    <p class="note">그림, 목소리, 기록은 이 기기 안에만 저장되고 밖으로 보내지 않아요. 브라우저 기록을 지우거나 기기를 바꾸면 사라져요. <a href="privacy.html">개인정보 안내 보기</a></p>
    <button class="danger" id="wipe">꾹 눌러서 작품, 기록, 진도, 스티커 모두 지우기 (녹음한 목소리는 남아요)</button></div>`);
  $("#home").onclick = home; $("#tovoice").onclick = voices;
  $("#creativityReport").onclick=missionReport;
  $("#projectReport").onclick=projectParentReport;
  $("#studioReport").onclick=studioParentReport;
  $("#growthDashboard").onclick=growthDashboard;if(typeof courseReport==='function'){$("#adultMainReport").outerHTML='<button class="linkbtn adult-main" id="courseParentReport">과목별 진도 · 복습 기록</button>';$("#courseParentReport").onclick=()=>courseReport(adult);}
  $("#backupSave").onclick=backupSave;$("#backupLoad").onclick=()=>$("#backupFile").click();$("#backupFile").onchange=e=>backupLoad(e.target.files&&e.target.files[0]);if(typeof learningReport==='function'){$("#growthDashboard").insertAdjacentHTML("afterend",'<button class="linkbtn" id="learningParentReport">이전 이야기 기록</button>');$("#learningParentReport").onclick=()=>learningReport(adult);}$("#privateFilmLab").onclick=()=>privateFilmLab(adult);
  $("#testKo").onclick=()=>say([["같이 만들어 줄래?",K]],{test:true});
  $("#testEn").onclick=()=>say([["A big ball.",E]]);
  app.querySelectorAll("[data-voice]").forEach(el=>el.onchange=()=>{S[el.dataset.voice]=el.value;save();});
  $("#name").oninput = e => { S.name = e.target.value.trim(); save(); };
  app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { S[b.dataset.k] = ["limit","age","voiceRate"].includes(b.dataset.k) ? +b.dataset.v : b.dataset.k==="voiceMode"?b.dataset.v:b.dataset.v === "true"; save(); adult(); });
  $("#zero").onclick = () => { S.used = {}; S.allow = null; save(); adult(); };
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const s = b.dataset.p; S.prog[s] = Math.max(0, Math.min(SUBJ[s].lessons.length - 1, (S.prog[s] || 0) + (+b.dataset.d))); save(); adult(); });
  hold($("#wipe"), 2500, () => { Object.assign(S, {log: [], prog: {}, rev: {}, done: {}, stk: [], weak: {}, missionDone:{}, creativeNotes:{}, labRecords:[], projectNotes:{}, studioWorks:[], studioNotes:{}, dayPlans:{}, comparisons:[], growthNotes:{}, missionEvents:[], lessonEvents:[], focusRecords:[], writingRecords:[], writingProgress:{}, learningSession:null, learningRecords:[], learningSkills:{}, learningPosition:{}, learningCompleted:{}, learningEvidenceVersion:0, courseSubject:"ko", courseSessions:{}, coursePositions:{}, courseCompleted:{}, courseRecords:[], coursePlacement:{}, courseStickers:[], coursePlay:{}, courseBooks:{}, courseLibrary:{}, courseSkills:{}}); save(); DB.all().then(all => Promise.all(all.filter(w => w.kind !== "voice").map(w => DB.del(w.id)))).then(adult, adult); });
}
/* One file holds everything save() writes, so a family can move to a new device. Drawings and
   recordings live in IndexedDB as binary data and stay behind. Nothing leaves the device. */
function backupSave() {
  const blob = new Blob([JSON.stringify({schema:"jorl-backup-v1", key:KEY, exportedAt:new Date().toISOString(), state:S})], {type:"application/json"}), url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = "우리집놀이터-기록-" + today() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  const note = $("#backupNote"); if (note) note.textContent = "기록 파일을 저장했어요. 내려받기 폴더에서 찾을 수 있어요.";
}
function backupRead(text) {
  let data; try { data = JSON.parse(text); } catch (e) { return null; }
  const state = data && data.schema === "jorl-backup-v1" && data.key === KEY && data.state;
  return state && typeof state === "object" && !Array.isArray(state) && [3,4,5].includes(state.age) ? state : null;
}
function backupLoad(file) {
  const note = $("#backupNote"), tell = t => { if (note) note.textContent = t; };
  if (!file) return;
  if (file.size > 20e6) return tell("이 앱에서 저장한 기록 파일이 아니에요.");
  file.text().then(text => {
    const state = backupRead(text); if (!state) return tell("이 앱에서 저장한 기록 파일이 아니에요. 바뀐 것은 없어요.");
    tell("불러오면 지금 이 기기의 기록이 파일의 기록으로 바뀌어요. 아래 단추를 꾹 눌러 주세요.");
    if ($("#backupApply")) return;
    note.insertAdjacentHTML("afterend", '<button class="danger" id="backupApply">꾹 눌러서 파일의 기록으로 바꾸기</button>');
    hold($("#backupApply"), 1500, () => { for (const k in DEF) if (state[k] != null) S[k] = state[k]; S.prog = Object.assign({}, state.prog); S.rev = Object.assign({}, state.rev); if (save()) { adult(); const n = $("#backupNote"); if (n) n.textContent = "기록을 불러왔어요."; } else tell("기기에 저장하지 못했어요. 저장 공간을 확인해 주세요."); });
  }, () => tell("파일을 읽지 못했어요."));
}
function voices() {
  const groups = [["한글 낱말", WORDS.map(w => w.ko)], ["수", NAT.slice(1)], ["모음 소리", "아 야 어 여 오 요 우 유 으 이".split(" ")], ["자음 이름", "기역 니은 디귿 리을 미음 비읍 시옷 이응 지읒 치읓 키읔 티읕 피읖 히읗".split(" ")],
    ["글자 조각 소리", "그 느 드 르 므 브 스 즈 츠 크 트 프 흐".split(" ")], ["영어 낱말", WORDS.map(w => w.en)], ["알파벳", "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")], ["영어 색과 수", "red blue yellow green pink orange purple black one two three four five".split(" ")]];
  const row = t => { const k = vkey(t), has = !!VOICE[k]; return `<b>${esc(t)}</b><button class="vb mic" aria-label="녹음">${ic(I.mic)}</button><button class="vb play" ${has ? "" : "disabled"} aria-label="듣기">${ic(I.spk)}</button><button class="vb del" ${has ? "" : "disabled"} aria-label="지우기">${ic(I.x)}</button>`; };
  show(`<div class="page"><div class="bar"><button class="rb" id="home">${ic(I.back)}</button><h2>목소리 녹음</h2><span class="rb ghost"></span></div>
    <p class="note">마이크 단추를 누르고 낱말을 또박또박 말한 뒤, 같은 단추를 다시 눌러 멈추세요. 녹음한 낱말은 미리 넣어 둔 목소리 대신 이 목소리로 나와요. 문장(“버스 어디 있지?”)은 미리 넣어 둔 목소리 그대로예요. 녹음은 이 기기 안에만 저장돼요.</p>
    ${groups.map(([name, list]) => `<h3>${name}</h3><div class="vlist">${list.map(t => `<div class="vrow${VOICE[vkey(t)] ? " has" : ""}" data-t="${esc(t)}">${row(t)}</div>`).join("")}</div>`).join("")}</div>`);
  $("#home").onclick = adult;
  const bind = el => {
    const t = el.dataset.t, k = vkey(t), redo = () => { el.classList.toggle("has", !!VOICE[k]); el.innerHTML = row(t); bind(el); };
    const drop = () => { const id = VID[k]; if (VOICE[k]) URL.revokeObjectURL(VOICE[k]); delete VOICE[k]; delete VID[k]; return id != null ? DB.del(id).catch(() => {}) : Promise.resolve(); };
    recorder(el.querySelector(".mic"), audio => { if (!audio) return redo(); drop().then(() => DB.add({kind: "voice", key: k, audio, t: Date.now()})).then(id => { VOICE[k] = URL.createObjectURL(audio); VID[k] = id; redo(); }, redo); });
    el.querySelector(".play").onclick = () => say([[t, K]]);
    el.querySelector(".del").onclick = () => drop().then(redo);
  };
  app.querySelectorAll(".vrow").forEach(bind);
}
document.addEventListener("contextmenu", e => e.preventDefault());
