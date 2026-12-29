'use strict';
/* Adding and taking away (answers up to ten) and English first sounds. Content only. */
const COUNT_WORDS=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
[[1,1],[2,1],[2,2],[3,1],[3,2],[4,1],[5,2],[4,3],[5,4],[6,3]].forEach(([a,b])=>courseAdd('num',3,'add-'+a+'-'+b,a+' 더하기 '+b,'사과 '+a+'개에 '+b+'개를 더하면 모두 몇 개인지 알아봐요.','sum',{a,b,answer:a+b,prompt:COUNT_WORDS[a]+' 개에 '+COUNT_WORDS[b]+' 개를 더하면 몇 개일까요?'}));
[[2,1],[3,1],[3,2],[4,2],[5,1],[5,3],[6,2],[7,3],[8,4],[9,5]].forEach(([a,b])=>courseAdd('num',4,'sub-'+a+'-'+b,a+' 빼기 '+b,'사과 '+a+'개에서 '+b+'개를 빼면 몇 개가 남는지 알아봐요.','sum',{a,b,minus:true,answer:a-b,prompt:COUNT_WORDS[a]+' 개에서 '+COUNT_WORDS[b]+' 개를 빼면 몇 개일까요?'}));
const SOUND_WORDS={b:['ball','bus','book'],s:['sun','sock'],c:['cat','cup','car'],m:['moon','milk','mouse'],d:['dog','duck','door'],f:['fish','frog'],p:['pig','pants'],r:['rabbit','rocket'],h:['hat','house'],l:['lion','leaf']};
[['b','s'],['c','m'],['d','f'],['p','r'],['h','l'],['b','p'],['d','s'],['m','f'],['c','r'],['l','s']].forEach(pair=>courseAdd('en',5,'sound-'+pair.join('-'),pair.join(', ')+' 첫소리','낱말을 듣고 '+pair.join(', ')+' 가운데 첫소리가 같은 그림끼리 모아요.','onset',{pair}));
