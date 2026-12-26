// Apply locally generated speech after acoustic and transcription checks.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const out = path.join(__dirname, 'out');
const source = path.join(out, 'final/qwen');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const records = p => Object.fromEntries(fs.readFileSync(p, 'utf8').trim().split(/\r?\n/).flatMap(l => {try {const r=JSON.parse(l);return [[r.id,r]];}catch{return [];}}));
const state = records(path.join(source, 'state.jsonl'));
const asr = records(path.join(source, 'asr.jsonl'));
const manifest = read(path.join(out, 'manifest.json'));
const backup = path.join(out, 'before-page-apply');
const report = {release:'20261226', applied:[], retained:[]};
for (const item of manifest) {
  const src = path.join(source, item.id+'.mp3'), dst = path.resolve(root, item.legacy);
  if (!dst.startsWith(root+path.sep)) throw Error('Invalid output path');
  const r=state[item.id], a=asr[item.id], m=r?.metrics;
  let reason = !fs.existsSync(src) ? 'missing' : !m || r.status!=='ok' || m.clip || m.speech_dur<.12 || m.active_db < -25 || m.active_db > -17 ? 'acoustic check' : !a || a.cer>.2 ? 'transcription check' : Math.abs(Math.floor(fs.statSync(src).mtimeMs/1000)-a.mtime)>1 ? 'transcription out of date' : '';
  if (reason) {if(!fs.existsSync(dst))throw Error('Missing fallback: '+item.legacy);report.retained.push({...item,reason});continue;}
  const saved=path.join(backup,item.legacy);
  if(!fs.existsSync(saved)){fs.mkdirSync(path.dirname(saved),{recursive:true});fs.copyFileSync(dst,saved);}
  fs.copyFileSync(src,dst);
  report.applied.push({id:item.id,path:item.legacy,speaker:item.speaker,cer:a.cer});
}
// Decode the entire applied set: catches truncated/invalid MP3s without loading models.
const bin = path.join(root,'tools/hybrid-film/local/ffmpeg');
const ffmpeg=path.join(bin,fs.readdirSync(bin).find(n=>fs.existsSync(path.join(bin,n,'bin/ffmpeg.exe'))),'bin/ffmpeg.exe');
const list=path.join(out,'applied-files.ffconcat');
fs.writeFileSync(list,report.applied.map(x=>"file '"+path.join(root,x.path).replaceAll('\\','/').replaceAll("'","'\\''")+"'").join('\n'));
const result=spawnSync(ffmpeg,['-v','error','-xerror','-f','concat','-safe','0','-i',list,'-f','null','-'],{encoding:'utf8',maxBuffer:8*1024*1024});
if(result.status!==0){for(const x of report.applied)fs.copyFileSync(path.join(backup,x.path),path.join(root,x.path));throw Error('Decode failed; restored originals. '+result.stderr);}
fs.writeFileSync(path.join(out,'page-apply-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({applied:report.applied.length,retained:report.retained.length,decoded:true}));
