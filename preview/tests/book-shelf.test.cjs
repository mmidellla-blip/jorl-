/* Story shelf and reading aloud. Run from the repository root: node preview/tests/book-shelf.test.cjs */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8'),cut=base.indexOf('let completed=0');
new Function('require',base.slice(0,cut)+';('+(function(){
 const books=json('SHELF_BOOKS');assert.equal(books.length,10);assert.equal(new Set(books.map(b=>b.id)).size,10);
 for(const b of books){
  assert.equal(b.pages.length,8,b.id);assert(fs.existsSync('preview/assets/'+b.stage+'.webp'));assert.equal(b.pick.length,2);
  b.pages.forEach(([text,pictures],i)=>{assert(text.length<=22,text);assert(pictures.length&&pictures.length<=3);assert(i>b.at||!pictures.includes('*'),b.id+' shows the choice before it is made');});
  assert(b.pages.slice(b.at+1).some(p=>p[1].includes('*')),b.id+' forgets the choice');
  for(const w of [...b.pick,...b.pages.flatMap(p=>p[1])].filter(w=>w!=='*'))assert(fs.existsSync('preview/assets/story/'+w+'.webp'),w);
 }
 assert.equal(json('shelfBooks("ko")').length,30);assert(json('shelfBooks("en")').length>0);assert.equal(run('shelfStrip(courseTrack("num"))'),'');
 // Saved nonsense must not break the shelf, and what families earn is among the things that are saved and backed up.
 for(const bad of ['null','5','[1]','{}']){run('S.courseBooks='+bad+';shelfOpen("ko")');assert(root.innerHTML.includes('shelf-grid'));}
 for(const k of ['coursePlay','courseBooks'])assert(run('Object.keys(DEF).includes("'+k+'")'),k+' is lost when the app is closed');
 // Without a microphone there is no button for it.
 run('shelfBook("ko",shelfBooks("ko")[0])');assert(root.innerHTML.includes('story-scene'));assert(!root.innerHTML.includes('echoStart'));
 // Time limits hold here too.
 run('S.strict=true;S.limit=1;S.used={[today()]:9999};shelfBook("ko",shelfBooks("ko")[0])');assert(!root.innerHTML.includes('shelf-reader'));run('S.strict=false');
 console.log(JSON.stringify({books:30,choices:true,saved:true,timeLimit:true}));
}).toString()+')()')(require);
