const assert=require('assert'),fs=require('fs'),vm=require('vm');
const source=fs.readFileSync('preview/guided-play.js','utf8');
const ctx={};vm.createContext(ctx);
vm.runInContext(source.slice(source.indexOf('function trialFileAllowed'),source.indexOf('function privateFilmLab')),ctx);
for(const f of [{name:'test.mp4',type:'video/mp4',size:1},{name:'test.MOV',type:'',size:1000}]){ctx.f=f;assert(vm.runInContext('trialFileAllowed(f)',ctx))}
for(const f of [{name:'fake.jpg',type:'image/jpeg',size:1},{name:'big.mp4',type:'video/mp4',size:101*1024*1024},{name:'empty.mp4',type:'video/mp4',size:0}]){ctx.f=f;assert(!vm.runInContext('trialFileAllowed(f)',ctx))}
assert(source.includes('URL.createObjectURL(file)'));assert(source.includes('URL.revokeObjectURL(rec.url)'));
assert(!source.slice(source.indexOf('const TRIAL_FILMS')).includes('fetch('));
assert(!source.slice(source.indexOf('const TRIAL_FILMS')).includes('localStorage'));
console.log('Private film validation, object URLs, no uploads or persistent data');
