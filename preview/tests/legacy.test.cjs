const fs=require('fs'),vm=require('vm'),assert=require('assert');
const e={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const c={window:{__AV:{}},document:{getElementById:()=>e,querySelector:()=>null,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,setInterval:()=>0,clearTimeout(){},speechSynthesis:{getVoices:()=>[]},console};vm.createContext(c);
for(const f of ['preview/app.js','preview/story-art.js','preview/curriculum.js','preview/studio.js','preview/journey.js','preview/cast.js','preview/creative-worlds.js','preview/daily-learning.js','preview/guided-play.js','course.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace('Promise.all([DB.open().then(loadVoice), loadAV()]).then(home);',''),c);
const run=s=>vm.runInContext(s,c);
const result=run(`(()=>{const stats={};let maxQ=0;const bump=(name)=>stats[name]=(stats[name]||0)+1;teach=(c,x)=>{bump('teach');if(!x.length)throw Error("empty teach")};quiz=(c,x)=>{bump('quiz');for(const q of x){maxQ=Math.max(maxQ,q.choices.length);if(!q.choices.some(y=>String(y.id)===String(q.answer)))throw Error("bad answer")}};trace=()=>bump('trace');pairs=()=>bump('pairs');merge=()=>bump('merge');giveN=()=>bump('count');story=()=>bump('story');make=()=>bump('make');seq=()=>bump('coding');for(const sub of SUBS)SUBJ[sub].lessons.forEach((l,idx)=>l.steps.forEach((f,step)=>f({sub,idx,step,fr:'rabbit',total:l.steps.length,done(){}})));return {lessons:SUBS.reduce((s,k)=>s+SUBJ[k].lessons.length,0),stats,maxQ};})()`);
assert.equal(result.lessons,144);assert.equal(Object.keys(result.stats).length,9);
assert(run('storyWorld("ko","rabbit","토끼가 버스를 타요.",false).includes("stage-ko.webp")'));
console.log(JSON.stringify(result));
