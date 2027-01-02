/* Rebuild preview/sw-assets.js. Run from the repository root after changing any preview file:
   node tools/build-offline.cjs          (--check only reports whether the list is current) */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const html=fs.readFileSync('preview/index.html','utf8');
const shell=['./',...new Set([...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|woff2)(?:\?[^"]*)?)"/g)].map(m=>m[1]))];
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
const activeBooks=new Set(require('vm').runInNewContext(fs.readFileSync('preview/story-edition.js','utf8')+';STORY_BOOKS.flatMap(b=>b.artSheets||[b.art])'));
const media=walk('preview/assets').filter(f=>/\.(webp|woff2?)$/.test(f)&&(!f.startsWith('preview/assets/books/')||activeBooks.has(f.slice('preview/'.length)))).map(f=>f.slice('preview/'.length));
media.push(...walk('fonts').filter(f=>/\.woff2$/.test(f)).map(f=>'../'+f));
// Recordings actually played while finishing every lesson, plus all guidance lines.
const test=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8').replace("S.strict=false;');","S.strict=false;window.__heard=[];const __parts=audioParts;audioParts=(p,f)=>{const out=__parts(p,f);for(const [t,l] of out){const c=characterAudio(t,l),a=audioFile(t,l);if(c||a)window.__heard.push(c||\"../voice/\"+a+\"?v=20261226\");}return out;};');").replace(/console\.log\(JSON.stringify\(\{subjects/,'void(JSON.stringify({subjects');
const guide={window:{}};new Function('window',fs.readFileSync('preview/assets/voice/guide/manifest.js','utf8'))(guide.window);
const heard=new Function('require',test+';return JSON.parse(run("JSON.stringify([...new Set(window.__heard)])"));')(require);
const g=guide.window.__GUIDE_AUDIO;media.push(...heard,...Object.values(g.files).map(f=>'assets/voice/guide/'+f+'?v='+g.release));
const list={shell,media:[...new Set(media)].filter(f=>!shell.includes(f)).sort()},hash=crypto.createHash('sha256');
for(const url of [...list.shell,...list.media]){const file=path.join('preview',url==='./'?'index.html':url.split('?')[0]);const data=fs.readFileSync(file);hash.update(url);hash.update(/\.(js|css|html)$/.test(file)?data.toString().replace(/\r\n/g,'\n'):data);}
hash.update(fs.readFileSync('preview/sw.js','utf8').replace(/\r\n/g,'\n'));
const text='self.__OFFLINE='+JSON.stringify({release:hash.digest('hex').slice(0,12),...list},null,1)+';\n',out='preview/sw-assets.js';
if(process.argv.includes('--check')){if(!fs.existsSync(out)||fs.readFileSync(out,'utf8').replace(/\r\n/g,'\n')!==text){console.error('Offline list is out of date: node tools/build-offline.cjs');process.exit(1);}}
else fs.writeFileSync(out,text);
console.log(JSON.stringify({shell:list.shell.length,media:list.media.length,megabytes:+(list.media.reduce((n,u)=>n+fs.statSync(path.join('preview',u.split('?')[0])).size,0)/1e6).toFixed(1)}));
