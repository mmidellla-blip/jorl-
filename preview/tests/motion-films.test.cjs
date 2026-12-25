/* Verify real encoded film files and timed visual lesson descriptors.
   Usage at repo root: node preview/tests/motion-films.test.cjs (requires ffprobe). */
const assert=require('assert'),fs=require('fs'),vm=require('vm'),cp=require('child_process');
const source=fs.readFileSync('preview/guided-play.js','utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('const FOCUS_FILMS='),source.indexOf('function focusDemo(t,next,back)')),ctx);
const films=JSON.parse(vm.runInContext('JSON.stringify(FOCUS_FILMS)',ctx));
assert.deepEqual(Object.keys(films),['seq','num','ko','en','make']);
for(const [id,film] of Object.entries(films)){
 const file='preview/assets/films-motion/'+id+'.mp4',poster='preview/assets/films-motion/'+id+'.webp';
 assert(fs.statSync(file).size>10000);assert(fs.statSync(poster).size>10000);
 const info=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
 const v=info.streams.find(x=>x.codec_type==='video');
 assert(v&&v.codec_name==='h264');assert.equal(v.width,1280);assert.equal(v.height,720);assert.equal(v.avg_frame_rate,'24/1');assert.equal(+v.nb_frames,Math.round(film.duration*24));
 assert.equal(info.streams.filter(x=>x.codec_type==='audio').length,0);
 assert(Math.abs(+info.format.duration-film.duration)<0.16);
 assert.equal(film.cues[0][0],0);film.cues.forEach((a,i)=>{assert(a[0]<film.duration);if(i)assert(a[0]>film.cues[i-1][0]);});
 console.log(id,info.format.duration,v.width+'×'+v.height,info.format.size+' bytes',film.cues.length+' cues');
}
