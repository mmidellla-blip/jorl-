const assert=require('assert'),fs=require('fs'),vm=require('vm'),cp=require('child_process');
const src=fs.readFileSync('preview/guided-play.js','utf8');const ctx={};vm.createContext(ctx);vm.runInContext(src.slice(src.indexOf('const FOCUS_FILMS='),src.indexOf('function focusDemo(t,next,back)')),ctx);
const paths=(id,classic)=>JSON.parse(vm.runInContext(`JSON.stringify(focusFilmPaths(${JSON.stringify(id)},${!!classic}))`,ctx));
const films=JSON.parse(vm.runInContext('JSON.stringify(FOCUS_FILMS)',ctx));assert.deepEqual(Object.keys(films),['seq','num','ko','en','make']);
for(const [id,f] of Object.entries(films)){
 assert.deepEqual(paths(id,false),['assets/films-3d/'+id,'assets/films-motion/'+id,'assets/films/'+id]);assert.deepEqual(paths(id,true),['assets/films-motion/'+id,'assets/films/'+id]);
 const path='preview/assets/films-3d/'+id+'.mp4',poster='preview/assets/films-3d/'+id+'.webp';assert(fs.statSync(path).size>100000);assert(fs.statSync(poster).size>10000);
 const info=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path],{encoding:'utf8'}));const v=info.streams.find(s=>s.codec_type==='video');assert.equal(v.codec_name,'h264');assert.equal(v.width,1280);assert.equal(v.height,720);assert.equal(v.avg_frame_rate,'24/1');assert.equal(+v.nb_frames,Math.round(f.duration*24));assert(Math.abs(+info.format.duration-f.duration)<.06);assert(!info.streams.some(s=>s.codec_type==='audio'));console.log(id,info.format.duration,v.width+'x'+v.height,info.format.size);
}
assert(src.includes('pathIndex+1<paths.length'));assert(src.includes("const TRIAL_IDS=['seq','num','ko','en','make']"));assert(src.includes("focusById(el.getAttribute('data-trial-3d'))"));assert(fs.readFileSync('preview/app.js','utf8').includes('params.get("film3d")'));
console.log('All 5 articulated 3D films; silent, equal durations, fallback paths and comparing five subjects verified');
