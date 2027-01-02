/* Story shelf and reading aloud. Run from the repository root: node preview/tests/book-shelf.test.cjs */
const fs=require('fs'),assert=require('assert');
const base=fs.readFileSync('preview/tests/subject-curriculum.test.cjs','utf8'),cut=base.indexOf('let completed=0');
new Function('require',base.slice(0,cut)+';('+(function(){
 const books=json('SHELF_BOOKS');assert.equal(books.length,10);assert.equal(new Set(books.map(b=>b.id)).size,10);
 for(const b of books){
  assert.equal(b.pages.length,8,b.id);assert(fs.existsSync('preview/assets/'+b.stage+'.webp'));assert.equal(b.pick.length,2);
  assert.equal(b.at,3);assert.equal(b.edition,3);assert.equal(b.labels.length,2);assert(fs.existsSync('preview/'+b.art),b.art);assert.equal(b.artSheets.length,2);for(const file of b.artSheets)assert(fs.existsSync('preview/'+file),file);
  const all=[...b.pages,...Object.values(b.branches).flat()];
  all.forEach(([text,pictures])=>{assert(text.length<=65,text);assert(text.length>=12,text);assert(pictures.length&&pictures.length<=3);});
  for(const choice of b.pick){assert.equal(b.branches[choice].length,4);assert(b.branches[choice].some(p=>p[1].includes(choice)),b.id+' forgets the choice');}
  assert.notDeepEqual(b.branches[b.pick[0]],b.branches[b.pick[1]],b.id+' has identical branches');
  assert.notEqual(b.branches[b.pick[0]].at(-1)[0],b.branches[b.pick[1]].at(-1)[0],b.id+' has identical endings');
  for(const choice of b.pick)for(let page=0;page<8;page++){const frame=page>3&&choice===b.pick[1]?page+4:page;const art=json('shelfArt(SHELF_BOOKS.find(b=>b.id==='+JSON.stringify(b.id)+'),'+page+','+JSON.stringify(choice)+')');assert.equal(art.url,b.artSheets[Math.floor(frame/6)]);assert.equal(art.frame,frame%6);assert.equal(art.cols,2);assert.equal(art.rows,3);}
  for(const w of [...b.pick,...all.flatMap(p=>p[1])])assert(fs.existsSync('preview/assets/story/'+w+'.webp'),w);
 }
 assert.equal(json('shelfBooks("ko")').length,30);assert(json('shelfBooks("en")').length>0);assert.equal(run('shelfStrip(courseTrack("num"))'),'');
 // Saved nonsense must not break the shelf, and what families earn is among the things that are saved and backed up.
 for(const bad of ['null','5','[1]','{}']){run('S.courseBooks='+bad+';shelfOpen("ko")');assert(root.innerHTML.includes('shelf-grid'));}
 for(const k of ['coursePlay','courseBooks'])assert(run('Object.keys(DEF).includes("'+k+'")'),k+' is lost when the app is closed');
 // Without a microphone there is no button for it.
 run('shelfBook("ko",shelfBooks("ko")[0])');assert(root.innerHTML.includes('book-illustration'));assert(!root.innerHTML.includes('echoStart'));
 // The same doorway lists toys across subjects and remembers book pages and choices.
 run('requestAnimationFrame=()=>0;cancelAnimationFrame=()=>{};S.courseLibrary={};courseHome("ko")');assert(root.innerHTML.includes('libraryBrowse'));id('libraryBrowse');
 assert.equal(root.querySelectorAll('[data-library-toy]').length,5);
 attr('library-toy','rocket');assert(root.innerHTML.includes('toy-rocket'));
 run('courseHome("en")');assert(root.innerHTML.includes('로켓 여행'));
 run('shelfBook("ko",shelfBooks("ko")[0])');
 for(let i=0;i<3;i++)id('shelfNext');attr('shelf-pick','rabbit');
 run('courseHome("ko");shelfBook("ko",shelfBooks("ko")[0])');
 assert(root.innerHTML.includes('5 / 8'));assert(root.innerHTML.includes('뾰족한'));
 assert.equal(json('libraryItems().filter(x=>x.key==="book:ko:book-egg").length'),1);
 run('S.age=5');assert.equal(json('libraryItems().filter(x=>x.key==="book:ko:book-egg").length'),0);run('S.age=3');
 for(const bad of ['null','5','[1]','{"broken":null}']){run('S.courseLibrary='+bad+';courseHome("ko")');assert(root.innerHTML.includes('libraryBrowse'));}
 // Both endings are reachable, the chosen narration matches the illustration frame, and a stale edition restarts.
 for(const b of books)for(const choice of b.pick){
  run('S.courseLibrary={};shelfBook("ko",shelfBooks("ko").find(b=>b.id==='+JSON.stringify(b.id)+'))');
  for(let i=0;i<3;i++)id('shelfNext');attr('shelf-pick',choice);
  for(let page=4;page<8;page++){
   assert(root.innerHTML.includes(b.branches[choice][page-4][0].split(' ')[0]),b.id+' branch text');
   assert.equal(run('shelfFrame(SHELF_BOOKS.find(b=>b.id==='+JSON.stringify(b.id)+'),'+page+','+JSON.stringify(choice)+')'),page+(choice===b.pick[1]?4:0));
   id('shelfNext');
  }
  assert(root.innerHTML.includes('shelf-ending'));id('shelfOther');assert(root.innerHTML.includes('5 / 8'));assert.equal(run('libraryState()["book:ko:book-'+b.id+'"].chosen'),b.pick.find(x=>x!==choice));
 }
 run('S.courseLibrary={"book:ko:book-egg":{age:S.age,page:6,chosen:"rabbit",edition:1}};shelfBook("ko",shelfBooks("ko")[0])');assert(root.innerHTML.includes('1 / 8'));
 // Unchanged practice readers keep page positions saved before edition tags existed.
 run('var practice=shelfBooks("en")[0];S.courseLibrary={["book:en:"+practice.key]:{age:S.age,kind:"book",track:"en",book:practice.key,page:1}};shelfBook("en",practice)');assert(root.innerHTML.includes('2 / '+run('practice.pages.length')));
 // Time limits hold here too.
 run('S.strict=true;S.limit=1;S.used={[today()]:9999};shelfBook("ko",shelfBooks("ko")[0])');assert(!root.innerHTML.includes('shelf-reader'));run('S.strict=false');
 console.log(JSON.stringify({books:30,choices:true,saved:true,timeLimit:true}));
}).toString()+')()')(require);
