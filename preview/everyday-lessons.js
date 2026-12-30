'use strict';
/* Seventh content wave: what a child meets every day and the path still lacked. Same final consonants, word chains, kinds of things,
   the missing letter of an English word, places in a line, days, coins, weight, reading a route and finding the way back.
   Content and its questions; the frame is make-checks.js. The check always asks another problem than the learning part. */
COURSE_TRACKS.en.stages[6]=['소리와 글자','끝소리와 빠진 글자','끝소리가 같은 낱말을 짝짓고, 빠진 글자를 채워요.'];
COURSE_TRACKS.num.stages[7]=['시계와 요일','시계 보고 요일 잇기','몇 시인지 알아보고, 요일을 차례대로 이어요.'];
COURSE_TRACKS.num.stages[8]=['큰 계산','스물까지 더하고 빼기, 동전 내기','열이 넘는 더하기와 빼기를 하고, 동전으로 값을 치러요.'];
COURSE_TRACKS.num.stages[10]=['길이와 무게','재고 견주기','길이를 블록으로 재고, 시소를 보며 무게를 견주어요.'];
const dayFinal=word=>{const name=W(word).ko;return (name.charCodeAt(name.length-1)-0xac00)%28;};

/* [final consonant, word said aloud, the other word, two others] */
const FINAL_GROUPS=[['ㄹ','moon','star',['ball','cup']],['ㅇ','ball','bread',['bear','book']],['ㅂ','house','cup',['door','moon']],['ㄱ','book','drum',['house','star']],['ㄴ','door','kite',['drum','bread']],['ㄹ','bee','moon',['door','bear']],['ㅇ','bag','ball',['kite','house']],['ㄴ','umbrella','balloon',['bee','drum']],['ㄹ','star','bee',['balloon','book']],['ㅁ','bear','cloud',['ball','kite']]];
/* "달이랑" sounds like "다리랑", so the final is named instead. */
const FINAL_NAMES={ㄹ:'리을',ㅇ:'이응',ㅂ:'비읍',ㄱ:'기역',ㄴ:'니은',ㅁ:'미음'},finalPrompt=([letter,word])=>W(word).ko+'처럼 받침이 '+FINAL_NAMES[letter]+'인 그림을 모두 담아요.';
FINAL_GROUPS.forEach((group,i)=>{const next=thinkNext(FINAL_GROUPS,i,3);courseAdd('ko',6,'same-final-'+(i+1),W(group[1]).ko+', '+W(group[2]).ko+' 같은 받침',group[0]+' 받침이 있는 그림을 모은 뒤, 듣기만 하고 다시 모아요.','final',{group,next,card:finalPrompt(group),prompt:finalPrompt(next)});});
/* The last syllable starts the next name. */
const CHAINS=[['tree','rainbow','ant'],['butterfly','plane','train'],['hat','bike','turtle'],['banana','butterfly','plane'],['lion','bike','turtle'],['banana','tree','rainbow'],['tree','rainbow','frog'],['chair','bike','turtle'],['banana','butterfly','plane','train'],['banana','tree','rainbow','ant']];
CHAINS.forEach((chain,i)=>courseAdd('ko',7,'chain-'+(i+1),chain.slice(0,2).map(w=>W(w).ko).join(', ')+' 끝말잇기'+(i>7?' 길게':''),'앞 낱말의 끝 글자로 시작하는 이름을 찾아 이어요.','chain',{chain,next:thinkNext(CHAINS,i,4)}));
/* [what they are, two of them, two others] */
const KINDS=[['탈것',['bus','plane'],['apple','cat']],['과일',['banana','grape'],['shoe','ball']],['동물',['rabbit','pig'],['car','cup']],['몸에 입고 신는 것',['shirt','sock'],['cake','drum']],['하늘에 떠 있는 것',['cloud','moon'],['bed','fish']],['날개가 있는 동물',['bird','butterfly'],['dog','turtle']],['집 안에서 쓰는 것',['chair','clock'],['lion','rainbow']],['바퀴로 굴러가는 것',['bike','car'],['boat','hat']],['밥 먹을 때 쓰는 것',['spoon','cup'],['kite','key']],['아주 작은 벌레',['ant','bee'],['cow','bear']]];
const kindPrompt=([name])=>name+((name.charCodeAt(name.length-1)-0xac00)%28?'을':'를')+' 모두 담아요.';
KINDS.forEach((group,i)=>{const next=thinkNext(KINDS,i,3);courseAdd('ko',5,'kind-'+(i+1),group[0]+' 모으기','같은 무리끼리 모은 뒤, 다른 무리는 듣기만 하고 모아요.','kind',{group,next,card:kindPrompt(group),prompt:kindPrompt(next)});});

/* The missing letter. A dash marks where it is: [word, before, missing, after]. */
const gap=text=>{const [a,b,c]=text.split('-');return [a+b+c,a,b,c];};
const GAP_SETS=[
 ...['-c-at -h-at','-h-ouse -m-ouse','-c-ar -st-ar','-m-oon -sp-oon','-cl-ock -s-ock','-r-ain -tr-ain','-b-ee -tr-ee','-d-og -fr-og'].map(s=>['first',s]),
 ...['c-a-t p-i-g b-u-s','d-o-g b-e-d s-u-n','h-a-t c-u-p p-i-g','b-u-s d-o-g c-a-t','b-e-d h-a-t d-o-g','s-u-n p-i-g b-e-d','c-u-p b-e-d c-a-t','p-i-g d-o-g h-a-t'].map(s=>['vowel',s]),
 ...['ca-t- do-g- bu-s-','su-n- be-d- cu-p-','pi-g- ha-t- ca-r-','bu-s- cu-p- do-g-'].map(s=>['last',s])
].map(([where,s])=>({where,words:s.split(' ').map(gap)}));
const GAP_TITLE={first:'첫 글자 채우기',vowel:'가운데 글자 채우기',last:'끝 글자 채우기'};
for(const where of ['first','vowel','last']){const list=GAP_SETS.filter(s=>s.where===where);list.forEach((set,i)=>courseAdd('en',6,'gap-'+where+'-'+(i+1),set.words.map(w=>w[0]).join('·')+' '+GAP_TITLE[where],'이름을 듣고 빠진 글자를 넣은 뒤, 다른 낱말도 채워요.','gap',{gaps:set.words,next:thinkNext(list,i,where==='last'?1:3).words}));}

/* Places in a line. The check says them out of order. */
const PLACE_NAMES=['첫째','둘째','셋째','넷째'],LINES=[['rabbit','bear','duck'],['cat','dog','pig'],['frog','cow','bird'],['lion','mouse','bee'],['turtle','rabbit','cat'],['dog','duck','lion'],['bear','frog','ant'],['pig','cat','rabbit','cow'],['bird','lion','dog','frog'],['duck','bear','mouse','pig']];
const linePrompt=(line,order)=>order.map(i=>PLACE_NAMES[i]+'는 '+W(line[i]).ko).join(', ')+(dayFinal(line[order.at(-1)])?'이에요.':'예요.');
LINES.forEach((line,i)=>{const next=thinkNext(LINES,i,2),turn=l=>l.length===4?[1,0,3,2]:[1,0,2];courseAdd('num',1,'line-'+(i+1),'줄 서기 '+(i+1),'첫째, 둘째, 셋째 자리를 찾아 친구들을 줄 세워요.','line',{line,next,card:linePrompt(line,line.map((_,k)=>k)),prompt:linePrompt(next,turn(next))});});
/* Days come back round. */
const WEEK_DAYS=[...'월화수목금토일'],dayAt=i=>WEEK_DAYS[i%7],dayName=d=>d+'요일';
WEEK_DAYS.forEach((d,i)=>{const n=(i+3)%7;courseAdd('num',7,'day-'+(i+1),dayName(d)+'부터 차례대로','요일을 차례대로 이은 뒤, 듣기만 하고 다음 날들을 놓아요.','week',{from:i,next:n,spokenDay:dayName(d),prompt:dayName(dayAt(n))+' 다음에 오는 요일 세 개를 차례대로 놓아요.'});});
/* Hundred-won coins first, then a price with an exact number of coins. */
const WON=['','백','이백','삼백','사백','오백','육백','칠백','팔백','구백'],wonName=n=>n===1000?'천 원':WON[Math.floor(n/100)]+(n%100?'오십':'')+' 원';
const PRICES=[[600,[500,100]],[150,[100,50]],[700,[500,100,100]],[1000,[500,500]],[250,[100,100,50]],[800,[500,100,100,100]],[550,[500,50]],[650,[500,100,50]]],COIN_THINGS=['ball','cup','book','hat','kite','umbrella','robot','cake'];
PRICES.forEach(([price,coins],i)=>{const pay=(i+2)*100;courseAdd('num',8,'coin-'+(i+1),pay+'원 내기','백 원짜리로 값을 치른 뒤, 여러 동전을 골라 딱 맞게 내요.','coin',{pay,thing:COIN_THINGS[i],price,coins,other:COIN_THINGS[(i+3)%8],card:wonName(pay)+'이에요. 백 원짜리로 내 주세요.',prompt:wonName(price)+'이에요. 동전 '+COUNT_WORDS[coins.length]+' 개로 내 주세요.'});});
/* Light, middle, heavy. In the check the look does not tell: only the seesaws do. */
[[['ant','rabbit','bear'],['egg','apple','banana']],[['bee','cat','cow'],['cup','ball','book']],[['leaf','apple','chair'],['shoe','hat','drum']],[['mouse','pig','bus'],['bread','corn','carrot']],[['butterfly','duck','lion'],['bag','shirt','sock']],[['egg','dog','car'],['clock','key','spoon']],[['sock','ball','bed'],['cake','egg','cheese']],[['spoon','bag','bike'],['apple','cup','ball']]].forEach(([learn,check],i)=>courseAdd('num',10,'weight-'+(i+1),learn.map(w=>W(w).ko).join('·')+' 무게','시소를 보고 어느 쪽이 무거운지 견주어, 가벼운 것부터 놓아요.','weight',{trios:[learn,check]}));

/* Reading a route: [board, start, moves, {step: friend met}, {cell: friend not met}] */
const MOVES={R:['right',0,1],L:['left',0,-1],U:['up',-1,0],D:['down',1,0]};
const dayRoute=(n,start,moves)=>[...moves].reduce((p,m)=>{const at=p[p.length-1],y=Math.floor(at/n)+MOVES[m][1],x=at%n+MOVES[m][2];return [...p,y<0||x<0||y>=n||x>=n?-1:y*n+x];},[start]);
const MEETS=[[3,6,'RRU',{1:'cat',3:'dog'},{0:'bee'}],[3,0,'DDR',{1:'frog',3:'pig'},{2:'cow'}],[3,2,'LLD',{1:'duck',3:'rabbit'},{8:'bear'}],[3,8,'UUL',{2:'bird',3:'mouse'},{6:'lion'}],[3,3,'URRD',{1:'ant',4:'cat'},{7:'turtle'}],[3,7,'LUUR',{2:'dog',4:'bee'},{8:'frog'}],[3,0,'RDRD',{1:'pig',2:'duck',4:'bear'},{6:'bird'}],[4,12,'URRU',{1:'rabbit',3:'cow',4:'bee'},{0:'ant'}],[4,3,'LLDDL',{2:'lion',4:'frog',5:'cat'},{15:'dog'}],[4,15,'UULLU',{1:'mouse',3:'turtle',5:'bird'},{12:'pig'}]];
MEETS.forEach((way,i)=>courseAdd('seq',1,'meet-'+(i+1),'누구를 만날까요 '+(i+1),'화살표를 눈으로 따라가며 만나는 친구를 차례대로 놓아요.','meet',{way,next:thinkNext(MEETS,i,3)}));
const BACKS=[[3,0,'RR'],[3,6,'UR'],[3,8,'LLU'],[3,2,'DDL'],[4,0,'RDR'],[4,12,'UURR'],[4,3,'LDDL'],[4,15,'ULUL']];
BACKS.forEach((way,i)=>courseAdd('seq',3,'back-'+(i+1),'온 길로 돌아가기 '+(i+1),'온 길을 거꾸로 생각해서 집으로 돌아가는 화살표를 놓아요.','back',{way,next:thinkNext(BACKS,i,2)}));
COURSE_UNITS.sort((a,b)=>a.stage-b.stage);

const dayPairs=words=>'<div class="make-pairs">'+words.map(w=>'<span>'+pic(w)+'<b>'+W(w).ko+'</b></span>').join('')+'</div>';
const dayNamed=w=>'<span class="day-named">'+pic(w)+'<b>'+W(w).ko+'</b></span>';
const dayCoin=v=>'<svg class="day-coin" viewBox="0 0 100 100" role="img" aria-label="'+v+'원"><circle cx="50" cy="50" r="'+({500:48,100:43,50:38}[v])+'" fill="'+({500:'#cfd6da',100:'#dcdcd4',50:'#e2c98f'}[v])+'" stroke="#8d9596" stroke-width="3"/><circle cx="50" cy="50" r="'+({500:40,100:35,50:31}[v])+'" fill="none" stroke="#8d9596" stroke-width="1.500" stroke-dasharray="3 3"/><text x="50" y="61" text-anchor="middle" font-family="Body,sans-serif" font-weight="700" font-size="32" fill="#33403c">'+v+'</text></svg>';
const dayPrice=(thing,price)=>'<div class="make-card day-price"><span>'+pic(thing)+'<b>'+price+'원</b></span></div>';
const dayCoins=list=>'<div class="day-coins">'+list.map(dayCoin).join('')+'</div>';
/* The heavier side is down. */
const daySeesaw=(light,heavy,flip)=>'<div class="day-seesaw '+(flip?'left':'right')+'-down" role="img" aria-label="'+W(heavy).ko+' 쪽이 내려가 있어요"><div>'+(flip?[heavy,light]:[light,heavy]).map(w=>'<span>'+pic(w)+'</span>').join('')+'</div><i></i></div>';
const dayGrid=(n,start,trail,things,home)=>'<div class="day-grid" style="--n:'+n+'">'+Array.from({length:n*n},(_,i)=>'<span class="'+(trail.includes(i)?'trail':'')+'">'+(i===start?worldSprite('iti'):things[i]?pic(things[i]):i===home?pic('house'):'')+'</span>').join('')+'</div>';
const dayStrip=dirs=>'<div class="day-strip">'+dirs.map(d=>'<span>'+thinkPut(d)+'</span>').join('')+'</div>';
const dayBox=(group,check,level,unit)=>({kind:'mix',kinds:courseTurn([group[0],...group.slice(2),group[1]],courseSeed(unit.id)%4),want:group.slice(0,2),sayWord:true,help:dayPairs(group.slice(0,2))});
Object.assign(MAKE_MORE,{
 final(unit,phase,level,hear){
  const check=phase==='check',[letter,a,b,others]=check?unit.next:unit.group;
  return hear({...dayBox([a,b,...others],check,level,unit),type:check?'hear-same-final':'same-final',scene:check?thinkListener('puru'):'<strong class="course-symbol-text think-letter">'+letter+'</strong>'},check?unit.prompt:unit.card);
 },
 chain(unit,phase,level){
  const chain=phase==='learn'?unit.chain:unit.next,right=chain.slice(1),starts=new Set(chain.map(w=>W(w).ko.at(-1))),spare=['apple','grape','milk','duck','clock','cheese'].filter(w=>!starts.has(W(w).ko[0]));
  return {kind:'slots',type:'word-chain',layout:'row pictures day-chain',spoken:W(chain[0]).ko,lang:K,face:'<div class="day-first">'+dayNamed(chain[0])+'</div>',slots:right,tiles:makeMix(right,makePick(courseTurn(spare,courseSeed(unit.id)%spare.length),phase==='learn'||level<0?1:2),courseSeed(unit.id)),draw:dayNamed,label:w=>W(w).ko,say:w=>[W(w).ko,K],whole:chain.map(w=>W(w).ko).join(', '),help:dayPairs(chain)};
 },
 kind(unit,phase,level,hear){
  const check=phase==='check',[name,two,others]=check?unit.next:unit.group;
  return hear({...dayBox([...two,...others],check,level,unit),type:check?'hear-and-gather-kind':'gather-kind',scene:check?thinkListener('puru'):'<strong class="day-kind">'+name+'</strong>'},check?unit.prompt:unit.card);
 },
 gap(unit,phase,level,hear){
  const words=phase==='learn'?unit.gaps:unit.next,right=words.map(w=>w[2]),pool=right.every(x=>'aeiou'.includes(x))?['a','o','e','i','u']:['m','t','b','s','g'];
  return hear({kind:'slots',type:'fill-missing-letter',layout:'match cells-'+words.length,slots:right,faces:words.map(([w])=>'<button class="day-say" data-make-say="'+w+'" aria-label="'+w+' 듣기">'+pic(w)+ic(I.spk)+'</button>'),around:words.map(([,a,,c])=>[a,c]),tiles:makeMix(right,makePick(pool,phase==='learn'||level<0?1:2,right),courseSeed(unit.id)),whole:words.map(w=>w[0]).join(', '),help:'<div class="make-pairs">'+words.map(([w,a,b,c])=>'<span>'+pic(w)+'<b>'+a+'<u>'+b+'</u>'+c+'</b></span>').join('')+'</div>'},words[0][0],E);
 },
 line(unit,phase,level,hear){
  const check=phase==='check',line=check?unit.next:unit.line,order=line.length===4?[2,0,3,1]:[2,0,1],extra=check&&level>=0?makePick(['snail','fish','butterfly'],1):[];
  return hear({kind:'slots',type:check?'hear-places-in-line':'places-in-line',layout:'row pictures numbered day-line',face:check?'':'<div class="make-card day-places">'+order.map(i=>'<span><b>'+(i+1)+'</b>'+pic(line[i])+'</span>').join('')+'</div>',slots:line,tiles:makeMix(line,extra,1+courseSeed(unit.id)),draw:pic,label:w=>W(w).ko,whole:line.map(w=>W(w).ko).join(', '),help:'<div class="make-pairs">'+line.map((w,i)=>'<span>'+pic(w)+'<b>'+PLACE_NAMES[i]+'</b></span>').join('')+'</div>'},check?unit.prompt:unit.card);
 },
 week(unit,phase,level,hear){
  const learn=phase==='learn',from=learn?unit.from:unit.next,right=[1,2,3].map(k=>dayAt(from+k+(learn?1:0))),shown=learn?[dayAt(from),dayAt(from+1)]:[];
  return hear({kind:'slots',type:learn?'days-in-order':'hear-days-in-order',layout:'row',lead:shown.map(d=>'<span>'+d+'</span>').join(''),face:learn?'<span></span>':'',slots:right,tiles:makeMix(right,learn||level<0?[]:[dayAt(from+4)],1+courseSeed(unit.id)%2),label:dayName,say:d=>[dayName(d),K],whole:right.map(dayName).join(', '),help:'<p>'+WEEK_DAYS.join(' · ')+'</p>'},learn?unit.spokenDay:unit.prompt);
 },
 coin(unit,phase,level,hear){
  if(phase==='learn'){const n=unit.pay/100,row=k=>dayCoins(Array(k).fill(100));return hear({kind:'serve',type:'pay-with-hundreds',scene:dayPrice(unit.thing,unit.pay),max:10,answer:n,done:'다 냈어요 ',names:['백 원 하나 내기','백 원 하나 빼기'],piece:dayCoin(100),measure:k=>'<div class="day-purse">'+row(k)+'<b>'+k*100+'원</b></div>',help:row(n)},unit.card);}
  const right=unit.coins.map(String),extra=[...(right.includes('50')?['100']:['50']),...(level<0?[]:['500'])];
  return hear({kind:'slots',type:'pay-exactly',layout:'row pictures day-pay',anyOrder:true,face:dayPrice(unit.other,unit.price),slots:right,tiles:makeMix(right,extra,courseSeed(unit.id)),draw:dayCoin,label:v=>v+'원',whole:unit.price+'원',help:dayCoins(unit.coins)},unit.prompt);
 },
 weight(unit,phase){
  const check=phase==='check',[a,b,c]=unit.trios[+check],seen=check?daySeesaw(b,c,true)+daySeesaw(a,b,false):daySeesaw(a,b,false)+daySeesaw(b,c,false),right=[a,b,c];
  return {kind:'slots',type:'light-to-heavy',layout:'row pictures numbered day-line',face:'<div class="day-seesaws">'+seen+'</div>',slots:right,tiles:makeMix(right,[],1+courseSeed(unit.id)%2),draw:pic,label:w=>W(w).ko,whole:right.map(w=>W(w).ko).join(', '),help:'<p>내려간 쪽이 더 무거워요.</p>'+dayPairs(right)};
 },
 meet(unit,phase){
  const [n,start,moves,met,off]=phase==='learn'?unit.way:unit.next,route=dayRoute(n,start,moves),things={...off};for(const k in met)things[route[k]]=met[k];const right=Object.keys(met).sort((a,b)=>a-b).map(k=>met[k]),dirs=[...moves].map(m=>MOVES[m][0]);
  return {kind:'slots',type:'friends-on-the-route',layout:'row pictures numbered day-line',face:'<div class="day-map">'+dayGrid(n,start,[start],things)+dayStrip(dirs)+'</div>',slots:right,tiles:makeMix(right,Object.values(off),courseSeed(unit.id)),draw:pic,label:w=>W(w).ko,whole:right.map(w=>W(w).ko).join(', '),help:dayGrid(n,start,route,things)};
 },
 back(unit,phase,level){
  const [n,start,moves]=phase==='learn'?unit.way:unit.next,route=dayRoute(n,start,moves),turn={R:'left',L:'right',U:'down',D:'up'},right=[...moves].reverse().map(m=>turn[m]),end=route.at(-1);
  return {kind:'slots',type:'way-back',layout:'row pictures numbered day-line day-arrows',face:'<div class="day-map">'+dayGrid(n,end,route,{},start)+dayStrip([...moves].map(m=>MOVES[m][0]))+'</div>',slots:right,tiles:makeMix(right,makePick([MOVES[moves[0]][0],'up','down','left','right'],level>0&&phase==='check'?2:1,right),courseSeed(unit.id)),draw:thinkPut,label:thinkSay,whole:right.map(thinkSay).join(', '),help:'<p>마지막에 온 화살표부터 거꾸로 가요.</p>'+dayStrip(right)};
 }
});
