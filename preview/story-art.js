'use strict';
/* Original storybook scene art. All shapes are code-native and keep the original teaching pictures unchanged. */
function storyArt(sub, fr, text, aboard) {
  const P={ko:['#D8EAD7','#CFE2BE','#8CB99A','#F6D58A'],en:['#D9EEF1','#B9DDE3','#81B6C1','#FFDB91'],num:['#FBE9BC','#D9E6B4','#A4C78E','#ECC36D'],make:['#E7DFF3','#DED2EA','#BEADD7','#F9D896'],seq:['#DDECD5','#CCE4B7','#9BC69B','#FFD495']}[sub]||['#D8EAD7','#CFE2BE','#8CB99A','#F6D58A'];
  const [sky, hill, deep, sun]=P;
  const cloud=(x,y,k=1)=>g(el(0,2,19,5,'#fff8e9')+ci(-8,-1,7,'#fff8e9')+ci(2,-4,9,'#fff8e9')+ci(11,0,6,'#fff8e9'),x,y,k);
  const tree=(x,y,k=1)=>g(pa('M-2 0L-2 -25H2V0Z','#BA9475')+el(0,-24,12,17,'#8ABCA5')+el(-8,-18,8,12,'#95C6AA')+el(5,-30,9,12,'#A6CCAA')+pa('M0 -1V-22M0 -11L-5 -16M0 -15L6 -22','none','#B3D2AB',.7),x,y,k);
  const blossom=(x,y,k=1,col='#F5BD79')=>g(pa('M0 1V7M0 5L4 3','none','#699B80',1)+ci(0,-2,2.6,col)+ci(-3,0,2.5,col)+ci(3,0,2.5,col)+ci(0,3,2.5,col)+ci(0,0,1.8,'#FFF0BE'),x,y,k);
  const house=(x,y,k=1,wall='#F9E4C3',roof='#D99281')=>g(re(-18,-24,36,24,wall,3)+pa('M-23 -23L0 -43L23 -23Z',roof)+re(-5,-14,10,14,'#977D69',2)+re(-14,-18,7,7,'#B2D4D3',1.4)+re(7,-18,7,7,'#B2D4D3',1.4)+pa('M-11 -18V-11M-14 -14H-7M10 -18V-11M7 -14H14','none','#FFF6E5',.75)+re(12,-37,5,10,'#C5A18A',1),x,y,k);
  const sunArt=ci(268,31,19,sun)+ci(268,31,15,'#FFF1B6');
  let s=`<defs><linearGradient id="sky-${sub}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="#fff5e4"/></linearGradient><filter id="sh-${sub}" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="1.8" stdDeviation="1.1" flood-color="#765c40" flood-opacity=".19"/></filter><pattern id="grain-${sub}" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".22" fill="#805c43" opacity=".12"/><circle cx="9" cy="8" r=".2" fill="#805c43" opacity=".10"/></pattern></defs>`;
  s+=re(0,0,320,180,`url(#sky-${sub})`)+sunArt+cloud(49,28,1.1)+cloud(137,42,.8)+cloud(215,20,.65);
  s+=pa('M0 100Q42 57 93 91Q145 53 187 86Q234 55 320 92V180H0Z',hill)+pa('M0 127Q51 87 115 118Q190 80 244 118Q279 100 320 110V180H0Z',deep);
  if(sub==='en'){
    s+=pa('M0 99Q55 86 130 105Q200 92 320 100V151H0Z','#91CDD7')+pa('M0 127Q74 115 130 134Q226 119 320 125','none','#E7F5E9',1.2)+pa('M0 144Q66 116 147 141Q228 127 320 139V180H0Z','#F4DEAF');
    s+=g(pa('M-10 0L-7 -39H7L10 0Z','#FAF4DC')+re(-8,-26,16,8,'#E6A397')+re(-10,-9,20,4,'#E6A397')+re(-12,-45,24,8,'#9DC4C5',2)+pa('M-13 -45L0 -55L13 -45Z','#D48E85'),290,111,1)+g(PIC.boat(),68,108,.5);
  } else if(sub==='make'){
    s+=re(0,0,320,180,'#EAE1F0')+re(0,126,320,54,'#E8CBAD')+pa('M0 126H320','none','#C5A68B',1.4);
    s+=re(21,20,102,71,'#F9F2DA',9)+re(27,26,90,59,'#CBE3D9',5)+pa('M27 64Q44 45 64 64Q87 42 117 60V85H27Z','#A1C3B0')+ci(99,43,10,'#F9D39B')+pa('M72 26V85M27 56H117','none','#FFF7E9',3)+re(21,87,103,4,'#CEB69C',2);
    s+=re(203,26,94,62,'#C4AED7',6)+re(208,31,84,22,'#F8F2E9',3)+re(208,58,84,24,'#F8F2E9',3)+g(re(-4,-19,8,19,'#DF9D95',1),222,53)+g(re(-4,-17,8,17,'#92BCA7',1),237,53)+g(re(-4,-20,8,20,'#E7BC7D',1),253,53)+g(PIC.flower(),273,66,.27)+re(194,111,95,7,'#B9A0C3',4)+re(202,118,6,23,'#C5A987',2)+re(276,118,6,23,'#C5A987',2);
    s+=g(re(-23,-18,46,36,'#fff9e9',3)+ci(0,-1,12,'#E1A281')+g(pa(STAR,'#EFC87B'),-14,10,.33),241,105,.85,-7)+re(269,99,7,19,'#D393A7',2)+pa('M272 99V88','none','#E0B650',2);
  } else if(sub==='num'){
    s+=tree(22,121,1.05)+tree(306,123,1.2)+house(265,105,.72,'#F9E4B6','#DEAA7B');
    s+=g(re(-29,-18,58,36,'#F9E6BF',3)+pa('M-29 -6H29M-29 6H29M-17 -18V18M-5 -18V18M7 -18V18M19 -18V18','none','#E1A6A1',3),235,134,1,-4);
    s+=g(PIC.apple(),218,132,.40)+g(PIC.banana(),235,122,.38)+g(PIC.carrot(),253,132,.45)+g(pa('M-14 -1H14L10 12H-10Z','#C69C6C')+pa('M-7 0Q-7 -16 7 0','none','#AA8464',2),241,113,.92);
  } else {
    s+=tree(18,115,.9)+tree(305,124,1.15)+tree(284,104,.7)+house(263,102,.74)+house(222,102,.55,'#F6D6B2','#A4B7BC');
    if(sub==='seq')s+=pa('M0 135Q87 125 133 107Q195 86 320 130V180H0Z','#C8B79C')+pa('M0 152Q90 135 133 125Q200 104 320 148','none','#F8F0D7',2)+el(232,126,13,4,'#B3D8D6')+el(240,127,9,1.4,'#D4E9DF');
    else s+=pa('M0 145Q72 131 142 139Q260 127 320 148V180H0Z','#EAD4A7');
  }
  // Context props add a distinct subject and scene without introducing answers to quizzes.
  if(sub==='ko' && /편지|글자|가게|이사|가방/.test(text)){
    s+=g(re(-10,-7,20,14,'#FFFAE8',2)+pa('M-10 -7L0 1L10 -7','none','#CE9D7E',1.3),252,104,.9,-8);
  }
  if(sub==='num' && /많|선물|간식|잔치/.test(text)){s+=g(re(-8,-8,16,14,'#EDB68B',2)+re(-1,-8,3,14,'#F9E4B0')+pa('M0 -8Q-13 -19 -4 -14Q0 -11 0 -8Q12 -19 6 -14Q3 -11 0 -8Z','#F9D5B1'),279,133,1.1);}
  if(sub==='make')s+=g(PIC.balloon(),56,93,.39); else for (const [x,y,k] of [[15,158,.7],[39,171,.55],[183,164,.6],[294,164,.7],[315,150,.45]]) s+=blossom(x,y,k,sub==='en'?'#EAA4B5':'#F2C878');
  // Soft shadows and warmer original character art. The bus joins the ending rather than being the only background.
  s+=el(91,149,63,8,'#6D7254') .replace(/fill="[^"]+"/,'fill="#7E785A" opacity=".18"');
  const busX=aboard?29:10, busScale=aboard?.75:.51, busY=aboard?92:106;
  s+=`<g filter="url(#sh-${sub})">${g(bus(aboard?[rabbit(),bear(),duck(),null]:[],true),busX,busY,busScale)}</g>`;
  if(!aboard){const x=sub==='make'?157:184,y=sub==='make'?128:134,col=FCOL[fr]||'#F0B6B8';s+=el(x,y+14,23,5,'#927D66').replace('fill="#927D66"','fill="#927D66" opacity=".20"');s+=`<g filter="url(#sh-${sub})">${g(body(col),x,y-40,1.16)+g(PIC[fr](),x,y-41,1.14)}</g>`;
    s+=g(re(-10,-7,24,15,'#fff9ec',6)+pa('M-4 6L-6 11L2 6Z','#fff9ec')+`<text x="2" y="4" font-size="12" font-family="Big" fill="#BC7651" text-anchor="middle">?</text>`,x+23,y-54,.93);
  } else {s+=g(pa('M0 4Q-9 -4 -4.5 -8Q0 -10 0 -5Q0 -10 4.5 -8Q9 -4 0 4Z','#F5AC88'),178,69,1.4)+g(pa(STAR,'#F9CF76'),208,81,.46)+g(pa(STAR,'#F9CF76'),165,51,.4);}
  // fine texture rendered as vector pattern, not a separate image file
  s+=re(0,0,320,180,`url(#grain-${sub})`);
  return s;
}
