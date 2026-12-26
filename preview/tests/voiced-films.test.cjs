const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const binRoot=path.join(root,'tools/hybrid-film/local/ffmpeg');
const build=fs.readdirSync(binRoot).find(n=>fs.existsSync(path.join(binRoot,n,'bin/ffmpeg.exe')));
const bin=name=>path.join(binRoot,build,'bin',name+'.exe');
const dir=path.join(root,'preview/assets/films-voiced');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const script=JSON.parse(fs.readFileSync(path.join(root,'tools/voice-lab/film-script.json'),'utf8'));
assert.equal(manifest.release,script.release);
assert.deepEqual(Object.keys(manifest.films),['seq','num','ko','en','make']);
for(const [id,film] of Object.entries(manifest.films)){
 const file=path.join(dir,id+'.mp4');
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),film.sha256);
 const info=JSON.parse(cp.execFileSync(bin('ffprobe'),['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
 const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
 assert.equal(v.codec_name,'h264');assert.equal(v.width,1920);assert.equal(v.height,1080);assert.equal(v.avg_frame_rate,'24/1');
 assert.equal(a.codec_name,'aac');assert.equal(+a.sample_rate,48000);assert.equal(a.channels,2);
 assert(Math.abs(+v.duration-film.duration)<1/24);assert(Math.abs(+a.duration-film.duration)<.06);
 assert.equal(film.cues.length,script.films[id].cues.length);
 film.cues.forEach((cue,k)=>{
  assert.equal(cue.text,script.films[id].cues[k][1]);assert(cue.cer<=.2);
  assert(cue.start<cue.speech_end);assert(cue.speech_end+.19<=cue.end);
  assert(Math.abs(cue.start*24-Math.round(cue.start*24))<.0001);
  if(k)assert.equal(cue.start,film.cues[k-1].end);else assert.equal(cue.start,0);
 });
 assert.equal(film.cues.at(-1).end,film.duration);
 assert(fs.readFileSync(path.join(dir,id+'.vtt'),'utf8').startsWith('WEBVTT'));
 const loud=cp.spawnSync(bin('ffmpeg'),['-hide_banner','-i',file,'-af','loudnorm=I=-18:TP=-1.5:LRA=7:print_format=json','-f','null','-'],{encoding:'utf8'});
 assert.equal(loud.status,0,loud.stderr);
 const measure=JSON.parse(loud.stderr.match(/\{\s*"input_i"[\s\S]*?\}/)[0]);
 assert(Math.abs(+measure.input_i+18)<1.0,'Integrated loudness '+id+': '+measure.input_i);
 assert(+measure.input_tp<=-1.0,'True peak '+id+': '+measure.input_tp);
 console.log(id,film.duration+'s',film.cues.length+' aligned lines',measure.input_i+' LUFS',measure.input_tp+' dBTP');
}
console.log('Five speech films: matching dialogue/captions, no overlap, exact frames, valid AAC/H264 and consistent mastered loudness.');
