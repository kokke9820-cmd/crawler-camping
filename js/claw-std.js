'use strict';
/* ==== 機械化したカニのハサミ11種類 clawMech と、前からあるハサミ11種類の細部 clawFine（作者の指示 2026-12-23「写真のハサミを新規のパーツ群に似合うよう機械化」「置き換えず古いものはそのまま残して」「古い方もディティールアップして」） ====
   作者のカニのハサミの写真（10点）から、手のひら・下の固定指・上の動く指の輪郭を読み取り、その輪郭のとおりに機械を組む。
   作り：黒い鉄の芯 → 輪郭どおりに曲がった装甲板（すき間・面取り・鋲・色ちがい・当て板・錆） → 板の切れ目から見える油圧と配管 → 軸と歯車 → 歯と、むき出しの鋼の指先。
   とげは付けない（作者の決まり 2026-12-15。写真のとげは、段になった板の角と、丸い大きな鋲に置き換えた）。
   選び方・動き・関節・袖と手のひらの装甲・長さと大きさの調整は前からあるハサミと同じ。CLAWS の x_ で始まる名前で選ぶ。中の座標：x＝先へ、y＝上、z＝横。手首の太さは半径 .34。
   道具は crane-kit.js（ckOn）、名前の表 CLAWS と長さの段 CLAWFL・CLAWSD は vehicle.js。車両の組み立てで使うので start.js の前に読む */
const CWC={K:'#17181a',D:'#3a3d3d',G:'#474b4b',G2:'#5c605f',G3:'#747773',S:'#8b8c87',S2:'#aaa99f',CH:'#c2c3bd',T:'#a29e90',T2:'#807c70',BT:'#2b2a28',OC:'#a4883e',RU:'#6b4836',RU2:'#7c5740',CU:'#80573d',TN:'#94886a',GR:'#6f7672',RD:'#74443a'};
/* 写真から読んだ輪郭（写真の点の数。1点＝k）。断面は [上の縁 x,y, 下の縁 x,y, 厚みの半分]。
   d＝向き（-1＝左向きの写真を裏返す）、e＝上下（-1＝写真は動く指が下なので裏返す）、o＝手首の点、r＝全体の傾き（度）、x＝手のひらの始まり、pv＝軸、c＝閉じる角度（写真は開いている）、s＝初めから袖のあるハサミの [袖の先の位置, 太さの半分] */
const CWT={
 mud:{d:1,o:[36,54],k:.0098,r:-3,x:.36,pv:[163,31],c:27,
  palm:[[42,36,35,69,15],[60,30,58,77,21],[78,18,78,83,26],[95,10,97,88,29],[115,7,120,93,29],[140,6,143,95.5,27],[156,9,161,96,22]],
  po:[[150,44,152,96,19],[170,60,172,96,15],[185,67,187,95.5,12],[200,75,200,94.5,10],[215,81,215,93.5,8],[228,84,229,93,5.5],[239,86,238,89,1.6]],
  da:[[158,19,158,43,12],[170,15,172,43,13],[182,13,185,38,12],[195,12,197,32,10.5],[210,14,211,29,9],[225,17,223,28,7.5],[238,23,233,28.5,5.5],[247,31,242,33.5,3.5],[251,38,249,39,1.2]]},
 box:{d:1,o:[8,46],k:.0105,r:12,x:.36,pv:[111,29],c:15,
  palm:[[9,34,11,60,8],[25,29,27,67,11],[42,25,44,68,12.5],[58,20,61,67,13],[74,15,78,64,13],[90,15,88,62,12],[104,17,94,61,11]],
  po:[[104,30,86,60,10],[106,46,90,68,9],[107.5,59,94,78,7.5],[108,71,96.5,86,6],[107.5,82,99,92,4.6],[106,92,101.5,96,3],[104,98.5,103,98.5,1]],
  da:[[108,19,107,37,7],[121,22,113,40,8],[128,31,117,47,7.5],[133,43,121,57,6.6],[135.5,55,124.5,66,5.8],[136,68,126.5,76,5],[134,82,126.5,87,3.8],[130,92,125.5,95,2.5],[126,99,125,98.6,1]]},
 swim:{s:[.9,.34],d:1,o:[50,28],k:.0178,r:0,x:.98,pv:[124,19],c:7,
  palm:[[50,20,50,37,8.5],[56,15,56,39.5,12],[70,12,70,41.5,13.5],[95,10,95,42.5,13.5],[112,9.5,112,43,12.5],[122,10,122,43,11]],
  po:[[118,24,118,43,9.5],[133,29.5,133,43,7.5],[150,31,150,43,6.4],[165,32,165,42.5,5.6],[180,33.5,180,42,4.6],[192,34,192,40.5,3.3],[199,32.5,199,37.5,2.2],[204,30,203,32,.8]],
  da:[[121,11.5,121,27,6.5],[131,11,131,25.5,7],[145,10.5,145,22,6.2],[160,10,160,20.5,5.4],[175,10.5,175,19.5,4.5],[188,12,187,18.5,3.3],[197,15,194.5,19,2.2],[201.5,20,200,20.5,.8]]},
 stone:{d:-1,e:-1,o:[182,57],k:.0099,r:8,x:.36,pv:[90,74],c:30,
  palm:[[177,68,183,46,12],[165,77,172,30,18],[150,86,157,20,22],[132,89,138,12,24],[115,88.5,118,8,24],[101,87,101,5,22]],
  po:[[112,74,116,9,19],[98,66,101,5.2,20],[86,59,88,4.5,18],[75,51,75,4,16],[62,47,62,5,14.5],[50,46,48,8,13],[38,46,34,14,11],[28,47,22,24,9],[20,48.5,13,35,6.5],[14,51.5,8,46,4],[8,59.5,5,58.5,1.2]],
  da:[[95,86,87,62,11],[84,92,75,66,11.5],[70,98.5,61,76,10.5],[56,104,48,85,9],[42,108,36,92,7.5],[28,109,25,98,5.5],[18,106,18,101,3],[13,102.5,13.5,101.5,1]]},
 king:{d:1,o:[24,86],k:.0071,r:0,x:.35,pv:[183,40],c:23,
  palm:[[24,62,30,112,30],[45,47,45,128,42],[65,33,65,140,48],[85,22,88,145,52],[110,17,112,146,53],[135,15,138,144,50],[155,11,158,142,45],[172,13,178,142,38]],
  po:[[165,78,168,142,34],[184,86,186,143.5,29],[199,97,201,146,25],[215,105,215,149,22],[232,112,232,151,19],[250,121,249,152.5,15],[265,130,265,152,11],[276,137,275,149.5,6],[284,143,283,146,2]],
  da:[[176,18,178,66,24],[192,16,198,76,26],[207,16,212,66,24],[225,18,227,62,21],[243,23,243,61,19],[258,30,257,64,16],[274,43,270,69,13],[290,59,284,75,9],[302,74,297,80,5],[308,84,305,84.5,1.6]]},
 small:{d:-1,o:[132,34],k:.0108,r:0,x:.36,pv:[68,16],c:22,
  palm:[[133,20,130,51,14],[125,10,122,56,19],[112,5,112,58.5,21],[98,4,97,58,21],[84,4,83,57,20],[72,5,70,57.5,17]],
  po:[[74,30,74,58,15],[62,35,62,58.5,12],[52,43,53,61,10],[42,50,45,64,8],[31,55.5,35,66,5.5],[22,58.5,25,65,3.2],[17.5,61.5,18.5,63,1]],
  da:[[71,7,69,30,10],[60,5.5,58,26,10],[48,7,46,23.5,8.5],[36,11,35,24.5,7],[24,18,24,28,5.3],[13,27,15,33,3.3],[5,36.5,7,38,1]]},
 crush:{d:1,o:[20,76],k:.0092,r:-2,x:.35,pv:[133,37],c:37,
  palm:[[20,46,20,105,26],[35,30,36,112,33],[50,18,50,114.5,36],[70,9,72,118,38],[90,6,95,120,38],[110,5,115,121,36],[127,8,132,123,31]],
  po:[[118,74,122,122,27],[136,79,140,124,24],[149,90,150,126,20],[160,100,160,126.5,16],[171,104,170,125,12],[181,108,179,120.5,7],[189,112.5,188,115,2]],
  da:[[128,20,132,54,16],[142,16,145,53,18],[158,16,160,52.5,17],[172,19,172,52,15],[185,26,180,49.5,12.5],[196,38,189,52,9],[205,50,199,57.5,5],[209,61,206,61.5,1.5]]},
 joint:{s:[.84,.37],d:-1,o:[155,43],k:.0085,r:0,x:.92,pv:[72,28],c:21,
  palm:[[154,17,159,69,19],[140,10,142,70,25],[120,6,120,72.5,27],[102,5,102,73,26],[86,7,86,72,24],[75,11,75,72,20]],
  po:[[80,46,80,72,19],[67,50,66,73,15],[58,55,58,77,12.5],[48,63,50,81,10],[38,71,42,85,7.5],[30,79,34,88,4.5],[25.5,86,27,88.5,1.2]],
  da:[[75,18,73,42,12],[63,17,60,39,12],[50,20,47,39,10.5],[36,26,34,41,8.5],[22,37,22,46.5,6],[11,47.5,14,53,3.5],[6,59,8.5,60,1.2]]},
 comb:{s:[.6,.34],d:1,o:[50,28],k:.0195,r:0,x:.72,pv:[107,19],c:4,
  palm:[[50,20,50,37,8],[56,14,56,40,11.5],[68,12,68,41.5,12.5],[86,11,86,42,12.5],[97,11,97,42,11.5],[105,12,105,42,10]],
  po:[[101,24,101,42,8.5],[114,29,114,42,6.6],[132,30.5,132,41,5.4],[150,31.5,150,40,4.6],[168,32,168,39,3.9],[184,31.5,184,37.5,3],[196,30,195.5,34,2],[202,26.5,201,28.5,.8]],
  da:[[104,11.5,104,27,6],[114,10.5,114,24.5,6.2],[132,9.5,132,20.5,5.2],[150,9,150,18.5,4.5],[168,10,168,17.5,3.8],[184,12.5,183,18.5,2.9],[195,16,193,20,1.9],[201,21,199.5,22,.8]]},
 stub:{d:-1,o:[126,31],k:.0103,r:0,x:.37,pv:[69,13],c:20,
  palm:[[126,16,126,47,14],[118,8,118,53,19],[105,6,105,56,21],[92,6,90,55,20],[80,4.5,78,53,19],[71,5,69,52,16]],
  po:[[70,26,70,52,15],[59,28,60,51.5,12],[50,34.5,52,52,10],[42,41,44,53,7.5],[35.5,43.5,38,51,4.5],[30.5,43.5,33,50.5,3.4]],
  da:[[72,6,70,22,9],[60,4.5,58,20,9.5],[50,4,47,18,8.5],[38,5.5,37,17.5,7],[26,9.5,26,19,5.2],[14,15.5,16,22,3.2],[5,23,7,24.5,1]]},
 long:{s:[1.6,.34],d:-1,o:[172,45],k:.0154,r:-13,x:1.7,pv:[94,16],c:14,
  palm:[[176,31,164,58,10.5],[165,27,152,58.5,14],[150,20,138,56,16],[135,14,124,51.5,16.5],[120,10,112,45,15.5],[107,9,103,40.5,13.5],[98,9,95,37.5,11]],
  po:[[100,24,99,38,10],[90,25,89,36,8],[77,25.5,76,34.5,6.8],[62,25.5,61,33.5,5.8],[45,26,46,33.5,5],[30,28.5,32,35.5,4],[17,34.5,20,39.5,2.7],[6,41.5,8,43.5,.9]],
  da:[[98,10,95,23,7],[84,8,83,20,7.2],[70,6,69,15.5,6.4],[55,4,54,12,5.4],[40,3.5,40,10.5,4.6],[25,5,26,10.5,3.6],[12,9,14,13,2.3],[5,13.5,6.5,15,.8]]}};
/* 手のひらの板の割り方：[u0,u1,j0,j1,色の番号]。u＝手首0〜先1、j＝断面のまわり（0＝上の真ん中、2.5〜3.5＝横の広い面、6＝下の真ん中）。左右の両方に付く（j が負から始まる板は、またがる1枚）
   win＝板の切れ目（中の油圧が見える所） */
const CWL={
 mud:{pl:[[.03,.3,-2.42,2.42,0],[.32,.66,-2.42,2.42,1],[.68,.97,-1.4,1.4,0],[.68,.97,1.5,2.42,2],[.03,.27,2.52,4.42,1],[.29,.97,3.72,5.42,0],[.03,.27,4.52,7.48,3],[.29,.6,5.52,6.48,1],[.62,.97,5.52,6.48,2]],win:[.29,.97,2.5,3.7]},
 box:{pl:[[.02,.24,-1.45,1.45,1],[.26,.6,-1.45,1.45,0],[.62,.98,-1.45,1.45,2],[.02,.24,1.55,3.9,0],[.26,.47,1.55,3.9,2],[.49,.72,1.55,2.6,0],[.74,.98,1.55,3.9,1]],win:[.49,.73,2.65,3.9],saw:1},
 swim:{pl:[[.05,.48,-1.45,1.45,0],[.5,.97,-1.45,1.45,1],[.05,.3,1.55,2.45,1],[.32,.97,1.55,2.45,0],[.05,.34,2.55,4.42,2],[.36,.97,3.62,4.42,0],[.05,.52,4.52,7.48,0],[.54,.97,4.52,7.48,1]],win:[.35,.97,2.55,3.6],rib:1},
 stone:{pl:[[.05,.3,-1.45,1.45,1],[.32,.62,-1.45,1.45,0],[.64,.97,-1.45,1.45,2],[.05,.3,1.55,3.48,0],[.32,.44,1.55,3.48,2],[.05,.3,3.55,8.45,1],[.3,.53,3.55,8.45,0],[.53,.76,3.55,8.45,3],[.76,1,3.55,8.45,0]],win:[.46,.97,1.55,3.45],lap:1},
 king:{pl:[[.05,.34,-2.42,2.42,0],[.36,.7,-2.42,2.42,1],[.72,.98,-2.42,2.42,0],[.05,.5,2.52,4.42,1],[.52,.98,3.7,4.42,0],[.05,.5,4.52,7.48,2],[.52,.98,4.52,7.48,1]],win:[.52,.98,2.52,3.62],boss:1},
 small:{pl:[[.05,.98,-2.42,2.42,0],[.05,.98,2.52,4.46,1],[.05,.98,4.56,7.44,2]],win:[.44,.98,2.52,3.95],mot:1},
 crush:{pl:[[.04,.5,-2.42,2.42,0],[.52,.98,-2.42,2.42,1],[.04,.27,2.52,3.48,1],[.29,.98,3.16,3.48,0],[.04,.98,3.55,4.45,0],[.04,.45,4.55,7.45,2],[.47,.98,4.55,7.45,0]],win:[.29,.98,2.5,3.12],slab:1,rr:.085,two:1},
 joint:{pl:[[.04,.55,-2.42,2.42,1],[.57,.98,-2.42,2.42,0],[.04,.4,2.52,4.42,0],[.42,.98,3.7,4.42,2],[.04,.98,4.52,7.48,1]],win:[.42,.98,2.52,3.65],rr:.036,two:1},
 comb:{pl:[[.05,.4,-1.45,1.45,0],[.62,.97,-1.45,1.45,1],[.05,.28,1.55,4.42,1],[.8,.97,1.55,4.42,0],[.05,.97,4.52,7.48,2]],win:[.3,.79,1.6,4.4],cage:1},
 stub:{pl:[[.06,.98,-1.45,1.45,1],[.06,.98,1.55,2.45,0],[.06,.3,2.52,4.42,2],[.32,.98,3.8,4.42,0],[.06,.98,4.52,7.48,0]],win:[.32,.98,2.52,3.72],ball:1,rr:.085},
 long:{pl:[[.04,.34,-2.42,2.42,0],[.36,.68,-2.42,2.42,1],[.7,.97,-2.42,2.42,2],[.04,.3,2.52,4.42,1],[.32,.97,3.66,4.42,0],[.04,.5,4.52,7.48,0],[.52,.97,4.52,7.48,1]],win:[.32,.97,2.52,3.6]}};
/* 歯：u・上／下の歯。h＝高さ、l＝長さの半分、z＝幅の半分（どれも指のその場所の太さの半分に対する倍率）。k＝m（臼歯）s（とがり）b（板）
   tip＝鋼の指先が始まる所、seg＝指の装甲の区切り、tc＝指先の色 */
const cwRow=(n,a,b,f)=>[...Array(n)].map((_,i)=>{const t=n>1?i/(n-1):0;return Object.assign({u:a+(b-a)*t},f(i,t));});
const CWF={
 mud:{tip:.8,seg:[.05,.3,.54,.79],da:[{u:.27,k:'m',h:.62,l:.62,z:.75}].concat(cwRow(7,.42,.84,(i,t)=>({k:'s',h:.55-.1*t,l:.36,z:.4}))),po:cwRow(3,.28,.5,(i,t)=>({k:'m',h:.4,l:.36,z:.62})).concat(cwRow(5,.58,.86,(i,t)=>({k:'s',h:.52,l:.36,z:.4})))},
 box:{tip:.76,seg:[.06,.26,.44,.6,.75],da:cwRow(9,.26,.82,i=>({k:'s',h:i%3===1?.5:.3,l:.3,z:.42})),po:cwRow(8,.2,.84,i=>({k:'s',h:.42,l:.36,z:.42}))},
 swim:{tip:.82,seg:[.04,.42,.81],da:cwRow(13,.2,.86,i=>({k:'s',h:i%3===1?.85:.42,l:i%3===1?.4:.26,z:.3})),po:cwRow(13,.17,.84,i=>({k:'s',h:i%3===2?.85:.42,l:i%3===2?.4:.26,z:.3}))},
 stone:{tip:.74,tc:'b',seg:[.06,.32,.55,.73],da:[...cwRow(2,.22,.32,()=>({k:'m',h:.4,l:.42,z:.7})),...cwRow(3,.42,.62,()=>({k:'m',h:.36,l:.36,z:.62}))],po:[...cwRow(2,.34,.42,()=>({k:'m',h:.34,l:.3,z:.6})),...cwRow(3,.52,.68,()=>({k:'m',h:.4,l:.34,z:.62}))]},
 king:{tip:.84,seg:[.05,.32,.58,.83],hole:1,da:[...cwRow(3,.4,.78,(i,t)=>({k:'m',h:.42,l:.74-.1*t,z:.8}))],po:[{u:.2,k:'m',h:.4,l:.36,z:.6},...cwRow(3,.36,.74,(i,t)=>({k:'m',h:.5-.06*t,l:.66,z:.78}))]},
 small:{tip:.76,seg:[.06,.42,.75],da:[],po:cwRow(6,.26,.68,()=>({k:'b',h:.2,l:.16,z:.5}))},
 crush:{tip:.72,seg:[.06,.38,.71],press:1,da:[{u:.32,k:'m',h:.2,l:.8,z:.8}],po:[]},
 joint:{tip:.76,seg:[.06,.42,.75],da:[],po:cwRow(5,.3,.66,()=>({k:'b',h:.2,l:.17,z:.5}))},
 comb:{tip:.86,seg:[.04,.3,.58,.85],da:cwRow(22,.17,.88,()=>({k:'b',h:.72,l:.17,z:.34})),po:cwRow(22,.185,.885,()=>({k:'b',h:.72,l:.17,z:.34}))},
 stub:{tip:.7,seg:[.06,.4,.69],da:[],po:cwRow(4,.3,.62,()=>({k:'b',h:.24,l:.2,z:.55}))},
 long:{tip:.6,seg:[.05,.33,.59],da:cwRow(4,.2,.38,i=>({k:'m',h:.4,l:.42,z:.6})),po:cwRow(9,.18,.6,()=>({k:'m',h:.22,l:.24,z:.5}))}};
const cwV={a:(a,b,k)=>{k=k==null?1:k;return[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];},s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],l:a=>Math.hypot(a[0],a[1],a[2])};
const cwRnd=s=>{let q=(s*9301+49297)%233280;return()=>{q=(q*9301+49297)%233280;return q/233280;};};
/* ---- 曲がった面：断面 S＝[{a:[x,y],b:[x,y],h}]、half＝断面の右半分の形 [[上からの割合,横の割合],…] ---- */
const CWP=[[0,.3],[.09,.68],[.28,1],[.64,1],[.88,.72],[1,.3]],CWQ=[[0,.4],[.2,.9],[.5,1],[.8,.72],[1,.36]],CWB=[[0,.42],[.06,.78],[.2,1],[.78,1],[.94,.8],[1,.42]];
function cwSurf(S,pf){const N=S.length-1,m=pf.length,n=m*2,F={S,n,m};
  const at=u=>{const f=clamp(u,0,1)*N,i=Math.min(N-1,Math.floor(f)),k=f-i,A=S[i],B=S[i+1],L=(x,y)=>x+(y-x)*k;return{a:[L(A.a[0],B.a[0]),L(A.a[1],B.a[1])],b:[L(A.b[0],B.b[0]),L(A.b[1],B.b[1])],h:L(A.h,B.h)};};
  const vt=(s,j)=>{j=((j%n)+n)%n;const g=j<m?1:-1,p=pf[j<m?j:n-1-j];return[s.a[0]+(s.b[0]-s.a[0])*p[0],s.a[1]+(s.b[1]-s.a[1])*p[0],g*p[1]*s.h];};
  const raw=(u,j)=>{const s=at(u),f=j-.5,i=Math.floor(f),k=f-i,A=vt(s,i),B=vt(s,i+1);return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k];};
  F.at=at;F.c=u=>{const s=at(u);return[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2,0];};F.w=u=>{const s=at(u);return Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1])/2;};F.h=u=>at(u).h;
  F.t=u=>{const e=.02;return norm(cwV.s(F.c(Math.min(1,u+e)),F.c(Math.max(0,u-e))));};
  F.nr=(u,j)=>{const e=.012,q=.3,A=raw(Math.min(1,u+e),j),B=raw(Math.max(0,u-e),j),C=raw(u,j+q),D=raw(u,j-q);let v=norm(cwV.x(cwV.s(A,B),cwV.s(C,D)));if(cwV.d(v,cwV.s(raw(u,j),F.c(u)))<0)v=v.map(x=>-x);return v;};
  F.p=(u,j,l)=>{const p=raw(u,j);return l?cwV.a(p,F.nr(u,j),l):p;};
  // 1m あたりの u と j
  F.du=(u,j)=>{const e=.02,a=Math.max(0,u-e),b=Math.min(1,u+e);return(b-a)/Math.max(1e-4,cwV.l(cwV.s(raw(b,j),raw(a,j))));};F.dj=(u,j)=>.6/Math.max(1e-4,cwV.l(cwV.s(raw(u,j+.3),raw(u,j-.3))));
  return F;}
// 芯：断面を k 倍に縮めた筒。us＝u の区切り
function cwCore(L,F,k,c,us,o){o=o||{};const f=[],n=F.n,R=us.map((u,i)=>{const C=F.c(u),q=typeof k==='function'?k(u):k;return[...Array(n)].map((_,j)=>{const p=F.p(u,j+.5);return[C[0]+(p[0]-C[0])*q,C[1]+(p[1]-C[1])*q,p[2]*q];});});
  for(let i=0;i<R.length-1;i++){const m=cwV.a(F.c(us[i]),F.c(us[i+1])).map(v=>v/2),cc=typeof c==='function'?c(i,us[i]):c;for(let j=0;j<n;j++)f.push(polyFace([R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]],cc,m));}
  const c0=typeof c==='function'?c(0,us[0]):c,c1=typeof c==='function'?c(R.length-2,us[us.length-1]):c;f.push(polyFace(R[0],c0,F.c(Math.min(1,us[0]+.05))),polyFace(R[R.length-1],c1,F.c(Math.max(0,us[us.length-1]-.05))));const p=partOf(f);if(o.dirt)p.dirt=o.dirt;L.push(p);return p;}
/* 装甲板：面に沿って曲がる。t＝厚み（輪郭の面が板の外側）。角を落とし、ふちは面取り。面取りは所々で塗装がはげて地金が出る */
function cwPlate(L,F,u0,u1,j0,j1,c,R,o){o=o||{};const um=(u0+u1)/2,jm=(j0+j1)/2,t=o.t||.03,x=o.x||0,g=o.g==null?.006:o.g,bv=o.bv||.012,ch=o.ch==null?.035:o.ch,U=F.du(um,jm),J=F.dj(um,jm);u0+=g*U;u1-=g*U;j0+=g*J;j1-=g*J;
  const cu=Math.min(ch*U,(u1-u0)*.25),cj=Math.min(ch*J,(j1-j0)*.22),bu=bv*U,bj=bv*J,N=F.S.length-1;
  const br=(a,b,st,off)=>{const A=[a];for(let i=Math.ceil((a-off)/st+.12);i*st+off<b-st*.12;i++)A.push(i*st+off);A.push(b);return A;};
  const us=[u0,...br(u0+cu,u1-cu,1/N,0),u1],js=br(j0,j1,1,.5),nu=us.length,nj=js.length;
  const jj=(k,i)=>{const e=k===0||k===nu-1;return i===0?j0+(e?cj:0):i===nj-1?j1-(e?cj:0):clamp(js[i],j0+(e?cj:0),j1-(e?cj:0));};
  const cr=(v,a,b,d)=>clamp(v,a+d,b-d),pt=(k,i,l,s)=>F.p(s?cr(us[k],u0,u1,bu):us[k],s?cr(jj(k,i),j0+((k===0||k===nu-1)?cj:0),j1-((k===0||k===nu-1)?cj:0),bj):jj(k,i),l);
  const f=[],hi=x,lo=x-bv*.8,bt=x-t,md=F.c(um),T=[];for(let k=0;k<nu;k++){T.push([]);for(let i=0;i<nj;i++)T[k].push(pt(k,i,hi,1));}
  for(let k=0;k<nu-1;k++)for(let i=0;i<nj-1;i++){const m=cwV.a(F.c(us[k]),F.c(us[k+1])).map(v=>v/2),q=[T[k][i],T[k+1][i],T[k+1][i+1],T[k][i+1]];if(cwV.l(cwV.s(q[0],q[3]))<1e-4&&cwV.l(cwV.s(q[1],q[2]))<1e-4)continue;f.push(polyFace(q,c,m));}
  const O=[];for(let k=0;k<nu;k++)O.push([k,0]);for(let i=1;i<nj;i++)O.push([nu-1,i]);for(let k=nu-2;k>=0;k--)O.push([k,nj-1]);for(let i=nj-2;i>0;i--)O.push([0,i]);
  const A=O.map(([k,i])=>T[k][i]),B=O.map(([k,i])=>pt(k,i,lo,0)),C=O.map(([k,i])=>pt(k,i,bt,0)),ed=shadeHex(c,1.16),wl=shadeHex(c,.6),mc=F.p(um,jm,bt-.03),W=o.w==null?.32:o.w;
  for(let i=0;i<O.length;i++){const j=(i+1)%O.length;if(cwV.l(cwV.s(B[i],B[j]))<1e-4)continue;if(typeof ARLITE!=='undefined'&&ARLITE){f.push(polyFace([A[i],A[j],C[j],C[i]],ed,mc));continue;}const bare=R()<W?(R()<.7?CWC.S:'#8f8a80'):ed;f.push(polyFace([A[i],A[j],B[j],B[i]],bare,mc),polyFace([B[i],B[j],C[j],C[i]],wl,mc));}
  const p=partOf(f);p.dirt=o.dirt==null?1:o.dirt;L.push(p);return{u0,u1,j0,j1,U,J,x:hi,F,c};}
/* 鋲の列をまとめて1つの部品に。A＝[[点,法線,半径,高さ,色],…] */
function cwRiv(L,A){if(!A.length)return;const f=[];for(const [p,N,r,h,c,n0] of A){const e=norm(cwV.x(N,Math.abs(N[2])>.9?[1,0,0]:[0,0,1])),g=cwV.x(N,e),n=n0||6,rg=(k,l)=>[...Array(n)].map((_,i)=>{const a=i/n*TAU;return cwV.a(cwV.a(cwV.a(p,e,Math.cos(a)*r*k),g,Math.sin(a)*r*k),N,l);}),R=cwV.a(p,N,-.05),big=n>6,a=rg(1,-.004),b=big?rg(.98,h*.5):a,d=rg(big?.62:.68,h);for(let i=0;i<n;i++){const j=(i+1)%n;if(big)f.push(polyFace([a[i],a[j],b[j],b[i]],shadeHex(c,.8),R));f.push(polyFace([b[i],b[j],d[j],d[i]],big?c:shadeHex(c,.86),R));}f.push(polyFace(d,shadeHex(c,1.08),R));}const q=partOf(f);q.dirt=1;L.push(q);}
function cwEdge(A,q,st,r,c,mg){const F=q.F,m=mg||.036,u0=q.u0+m*q.U,u1=q.u1-m*q.U,j0=q.j0+m*q.J,j1=q.j1-m*q.J;if(u1<=u0)return;const nu=Math.max(1,Math.round((u1-u0)/q.U/st)),put=(u,j)=>A.push([F.p(u,j,q.x),F.nr(u,j),r,r*.7,c]);
  if(j1<=j0){for(let i=0;i<=nu;i++)put(u0+(u1-u0)*i/nu,(q.j0+q.j1)/2);return;}for(let i=0;i<=nu;i++)for(const j of[j0,j1])put(u0+(u1-u0)*i/nu,j);const nj=Math.round((j1-j0)/q.J/st);for(let i=1;i<nj;i++)for(const u of[u0,u1])put(u,j0+(j1-j0)*i/nj);}
/* 錆・はげ・油：板の面に貼る、ふちのぎざぎざな薄い面 */
function cwSpot(L,q,u,j,ru,rj,c,R){const F=q.F,n=9,V=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=.6+R()*.5;V.push(F.p(clamp(u+Math.cos(a)*ru*k*q.U,q.u0+.015*q.U,q.u1-.015*q.U),clamp(j+Math.sin(a)*rj*k*q.J,q.j0+.015*q.J,q.j1-.015*q.J),q.x+.004));}
  // 面の折れ目をまたぐと浮くので、面の1つに収まるときだけ貼る
  const N=F.nr(u,j),o=F.p(u,j,q.x+.004);if(V.some(v=>Math.abs(cwV.d(cwV.s(v,o),N))>.008))return;const p=partOf([polyFace(V,c,cwV.a(o,N,-.1))]);p.dirt=1;L.push(p);}
/* ---- 歯：F の内側のふち（jn＝0 か n/2）に立てる ---- */
function cwTooth(L,F,jn,T,R,sk){if(T.k==='m'){const q=.8+.3*R();T=Object.assign({},T,{h:T.h*.82*q,l:T.l*(.8+.28*R())});}const u=T.u,o=F.p(u,jn),c=F.c(u),n=norm(cwV.s(o,c)),t=F.t(u),w=F.w(u),l=T.l*w,h=T.h*w*(.92+R()*.16),z=Math.min(T.z,.9)*F.h(u),b=cwV.a(o,n,-w*.22),f=[],pt=(x,y,q)=>cwV.a(cwV.a(cwV.a(b,t,x),n,y),[0,0,1],q),H=h+w*.22,cl=mixHex(CWC.T,sk==='b'?'#4a453e':'#7a7466',sk==='b'?.55:R()*.35),hi=shadeHex(cl,1.13);
  const ring=T.k==='m'?[[1,1,0],[1,1,.55],[.86,.86,.82],[.5,.55,1]]:T.k==='s'?[[1,1,0],[.95,1,.3],[.1,.32,1]]:[[1,1,0],[.9,1,.6],[.3,.8,1]],lean=T.k==='s'?-l*.35:0;
  const Q=ring.map(([a,q,y])=>{const X=l*a,Z=z*q,s=lean*y,k=T.k==='m'?.42:.2;return[[X-X*k,-Z],[X,-Z+Z*k],[X,Z-Z*k],[X-X*k,Z],[-X+X*k,Z],[-X,Z-Z*k],[-X,-Z+Z*k],[-X+X*k,-Z]].map(([a2,q2])=>pt(a2+s,y*H,q2));});
  const m=pt(0,H*.35,0);for(let i=0;i<Q.length-1;i++)for(let k=0;k<8;k++)f.push(polyFace([Q[i][k],Q[i][(k+1)%8],Q[i+1][(k+1)%8],Q[i+1][k]],i===Q.length-2?hi:cl,m));f.push(polyFace(Q[Q.length-1],hi,m));const p=partOf(f);p.dirt=1;L.push(p);}
/* ---- ハサミを組む。引数と返す物は今までと同じ（手のひら・動く指・袖の3つに分けて入れる） ---- */
function clawMech(P,J,cs,col,lv,P0,fl,sl){if(!CWT[cs])cs='mud';const T=CWT[cs],LY=CWL[cs],FG=CWF[cs],C=CWC,sd=Object.keys(CWT).indexOf(cs)*37+11,R=cwRnd(sd),RAD=Math.PI/180;
  // 塗りの色ちがい：同じ塗料の日焼けの差が3つ、よその機械から持ってきた板が1つ
  const cv=[mixHex(shadeHex(col,1.08),'#8f7f50',.2),mixHex(shadeHex(col,.92),'#80704a',.14),mixHex(shadeHex(col,1.14),'#a8986a',.36),mixHex(col,[C.RU2,C.TN,C.GR,C.RD,C.OC][sd%5],.62)],pd=shadeHex(col,.76),ru=mixHex(C.RU,col,.38),ru2=mixHex(C.RU2,col,.3);
  /* 長さ：袖（sl）は手のひらより先を前へずらす。指（fl）は中心線だけを伸び縮みさせ、太さは変えない */
  const fm=CLAWFL[fl==null?2:fl]||1,li=sl==null?1:sl,pre=T.s;let ds=CLAWSD[li]||0,jx=0,sv=null,x0=.16,x1=.16;
  if(pre){const L0=pre[0]-.16;if(ds<0)ds=-L0*.5;x1=.16+L0+ds;}else{if(ds<0)ds=0;x1=.16+ds;}
  if(pre){jx=x1;sv=[x0,x1,pre[1]*2];}else if(ds>0){sv=[x0,x1,.68];if(P0)jx=x1;}
  const ca=Math.cos((T.r||0)*RAD),sa=Math.sin((T.r||0)*RAD),e=T.e||1,M=(x,y)=>{const a=(x-T.o[0])*T.d*T.k,b=-(y-T.o[1])*e*T.k;return[T.x+ds+a*ca-b*sa,a*sa+b*ca];};
  const sec=A=>A.map(q=>({a:M(q[0],q[1]),b:M(q[2],q[3]),h:q[4]*T.k})),grow=S=>{if(fm===1)return S;const c=S.map(s=>[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2]);return S.map((s,i)=>{const dx=(c[i][0]-c[0][0])*(fm-1),dy=(c[i][1]-c[0][1])*(fm-1);return{a:[s.a[0]+dx,s.a[1]+dy],b:[s.b[0]+dx,s.b[1]+dy],h:s.h};});};
  const pv=M(...T.pv),rc=Math.cos(-T.c*RAD),rs=Math.sin(-T.c*RAD),rot=p=>{const x=p[0]-pv[0],y=p[1]-pv[1];return[x*rc-y*rs,x*rs+y*rc];};
  const Sp=sec(T.palm),Sf=grow(sec(T.po)),Sd=grow(sec(T.da)).map(s=>({a:rot(s.a),b:rot(s.b),h:s.h})),hk=(S,i)=>{const n=S.length,q=S[n-1],p=S[n-2],w=[(p[i].slice(0,1)[0]-(p.a[0]+p.b[0])/2)*.55,(p[i][1]-(p.a[1]+p.b[1])/2)*.55];q.a=[q.a[0]+w[0],q.a[1]+w[1]];q.b=[q.b[0]+w[0],q.b[1]+w[1]];return S;},F=(hk(Sf,'a'),hk(Sd,'b'),cwSurf(Sp,LY.slab?CWB:CWP)),Fp=cwSurf(Sf,CWQ),Fd=cwSurf(Sd,CWQ);
  const mk=L=>ckOn(p=>{if(!p.em&&!p.dirt)p.dirt=1;L.push(p);},p=>p,1),E=mk(P),EJ=mk(J),RV=[],RJ=[],lite=lv<=1;
  /* ---- 1. 袖（手首からハサミまで） ---- */
  const Q=P0||P,EB=mk(Q);
  if(sv&&sv[1]-sv[0]>.02){const L=sv[1]-sv[0],a=sv[0],b=sv[1],w=.34;
    if(cs==='joint'){// 写真の三角の節と丸い節：くびれを太いピンでつなぎ、前後2つの胴を装甲で包む
      const o=[[0,.33],[.1,.35],[.28,.28],[.4,.215],[.5,.27],[.64,.335],[.82,.315],[1,.22]].map(([t,r])=>({a:[a+L*t,r],b:[a+L*t,-r],h:r*.96})),G=cwSurf(o,CWP),RB=[];cwCore(Q,G,.86,C.D,[0,.1,.28,.4,.5,.64,.82,1]);
      for(const [u0,u1,k] of[[.02,.34,0],[.47,.72,1],[.735,.97,2]])for(let i=0;i<4;i++){const q=cwPlate(Q,G,u0,u1,i*3+.06,i*3+2.94,cv[(k+i)%3],R,{t:.05});cwEdge(RB,q,.13,.013,C.S);}cwRiv(Q,RB);
      for(const s of[1,-1]){const x=a+L*.405,w=Math.min(.13,L*.17);EB.lathe([x,0,s*.17],'z',[[0,w],[s*.12,w],[s*.14,w*.86],[s*.14,w*.6],[s*.165,w*.55]],k=>k>2?C.S:C.G2,16);EB.tube([x,0,s*.32],[x,0,s*.365],w*.36,C.S2,6);for(const y of[.2,-.2])EB.cyl([x-L*.22,y,s*.2],[x+L*.36,y*.95,s*.19],.032,{f:.6,c:C.OC});}}
    else{EB.tube([a,0,0],[b,0,0],w*.8,C.D,16);const n=Math.max(1,Math.round(L/.42)),RB=[],o=[0,1].map(t=>({a:[a+L*t,w],b:[a+L*t,-w],h:w})),G=cwSurf(o,CWP);
      for(let i=0;i<n;i++){const u0=i/n+.012,u1=(i+1)/n-.012;for(const [j0,j1,k] of[[-2.4,2.4,0],[4.55,7.45,2]]){const q=cwPlate(Q,G,u0,u1,j0,j1,cv[(i+k+(j0>0?1:0))%3],R,{t:.05});cwEdge(RB,q,.12,.013,C.S);}
        for(const s of[1,-1]){const q=cwPlate(Q,G,u0,u1,s>0?3.62:7.55,s>0?4.45:8.38,cv[(i+1)%3],R,{t:.05});cwEdge(RB,q,.14,.012,C.S);}}
      cwRiv(Q,RB);
      // 板のあいだを通る油圧の管と電線（左右）、管どめ
      for(const s of[1,-1]){EB.tube([a-.01,.1,s*w*.86],[b+.01,.1,s*w*.86],.032,C.G3,8);EB.tube([a-.01,.025,s*w*.88],[b+.01,.025,s*w*.88],.022,C.CU,7);EB.tube([a-.01,-.03,s*w*.87],[b+.01,-.03,s*w*.87],.02,C.K,7);for(let i=0;i<n*2;i++){const x=a+L*(i+.5)/(n*2);EB.side(s,w*.86).panel(-.065,.15,x-.018,x+.018,.045,C.G2,.006,.01);}}}
    for(const s of[1,-1])EB.path([[.24,.455,s*.2],[.27,.51,s*.2],[.38,.47,s*.2],[Math.min(.46,b-.04),.24,s*.2]],.024,s>0?C.K:C.CU,7,4);
    if(jx){EB.lathe([jx-.09,0,0],'x',[[0,.3],[.01,cs==='joint'?.3:.36],[.05,cs==='joint'?.3:.36],[.06,.3],[.09,.26]],i=>i===1?C.G2:C.G,20);}}
  /* ---- 2. 手首：輪・じゃばら・支えの腕 ---- */
  {const xa=sv?x1:.16,s0=F.at(0),s1=F.at(.06),cy=(s0.a[1]+s0.b[1])/2,xe=(s1.a[0]+s1.b[0])/2,r1=Math.min(.31,(Math.hypot(s0.a[0]-s0.b[0],s0.a[1]-s0.b[1])/2)*.92),ra=pre?.27:.34;
    E.lathe([xa,0,0],'x',[[0,ra*.9],[.005,ra],[.055,ra],[.065,ra*.9],[.07,ra*.72]],i=>i===1?pd:C.G,20);{const A=[];for(let i=0;i<12;i++){const a=i/12*TAU;A.push([[xa+.066,Math.cos(a)*ra*.82,Math.sin(a)*ra*.82],[1,0,0],.017,.016,C.S]);}cwRiv(P,A);}
    if(LY.ball){E.lathe([xa+.05,0,0],'x',[...Array(9)].map((_,i)=>{const a=-1.2+i*.34;return[.16+Math.sin(a)*.2,Math.cos(a)*.215];}),C.G3,20);{const A=[];E.lathe([xa+.1,0,0],'x',[[0,.29],[.055,.29],[.075,.262],[.075,.215]],i=>i?C.G2:pd,20);for(let i=0;i<10;i++){const a=i/10*TAU;A.push([[xa+.172,Math.cos(a)*.243,Math.sin(a)*.243],[1,0,0],.018,.018,C.S]);}cwRiv(P,A);}E.lathe([xa+.02,0,0],'x',[[.02,.25],[.03,.29],[.08,.29],[.1,.235]],C.G2,18);}
    else{const n=6,L=xe-xa-.05,A=[];for(let i=0;i<n;i++){const t=i/n,t2=(i+.5)/n,g=q=>[xa+.06+L*q,cy*q,ra*.97+(r1-ra*.97)*q];A.push(g(t).concat(1.0),g(t2).concat(.9));}A.push([xe,cy,r1,1]);const f=[],rg=q=>[...Array(16)].map((_,i)=>{const a=i/16*TAU;return[q[0],q[1]+Math.cos(a)*q[2]*q[3],Math.sin(a)*Math.min(q[2],Math.max(.12,F.h(.05)*1.0+(ra*.97-F.h(.05))*(1-(q[0]-xa)/(xe-xa))))*q[3]];});const G=A.map(rg);for(let i=0;i<G.length-1;i++)for(let k=0;k<16;k++)f.push(polyFace([G[i][k],G[i][(k+1)%16],G[i+1][(k+1)%16],G[i+1][k]],i%2?C.K:C.D,[(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2,0]));P.push(partOf(f));}
    // じゃばらを守る帯の板（上下左右の4枚。根元は手首と同じ太さ）
    if(!LY.ball&&xe-xa>.1){const o=[0,1].map(t=>{const x=xa+.05+(xe-xa+.02)*t,y=cy*t,w=(ra*1.03)*(1-t)+(r1*1.06)*t,h=(ra*1.03)*(1-t)+Math.max(.13,F.h(.06)*1.08)*t;return{a:[x,y+w],b:[x,y-w],h};}),G=cwSurf(o,CWP),A=[];for(const [a,b,k] of[[-1.4,1.4,0],[2.55,3.5,1],[4.6,7.4,2],[8.5,9.45,1]])cwEdge(A,cwPlate(P,G,.02,.98,a,b,cv[k],R,{t:.04,ch:.03}),.13,.0125,C.S,.03);cwRiv(P,A);}
    // 手首の継ぎ口（黄色い筒）から手のひらの中へ入る油圧の管
    {const hv={mud:0,stone:0,crush:2,box:1,king:1,joint:1,comb:1,long:0,small:0,swim:2,stub:2}[cs],EP=sv?EB:E;
      // 継ぎ口の受け金具。1＝装甲の箱で覆う、2＝管の枠で守る
      EP.cbox(.17,.27,-.27,.31,.36,.27,.012,C.G2);
      if(hv===1){EP.cbox(.155,.33,-.29,.325,.475,.29,.03,cv[1]);for(const s of[1,-1])for(const x of[.185,.295]){EP.tube([x,.4,s*.285],[x,.4,s*.3],.014,C.S,6);}}
      if(hv===2)for(const x of[.185,.295])for(const s of[1,-1])EP.tube([x,.3,s*.255],[x,.4,s*.255],.03,C.G2,8);
      if(hv===2)for(const x of[.185,.295])EP.path([[x,.3,.255],[x,.45,.255],[x,.505,.2],[x,.505,-.2],[x,.45,-.255],[x,.3,-.255]],.018,cv[2],7,3);
      for(const s of[1,-1]){(sv?EB:E).tube([.24,.4,s*.2],[.24,.474,s*.2],.047,C.G2,8);
      const ha=[[.16,s>0?1.7:10.3],[.24,s>0?2.2:9.8],[.12,s>0?.7:11.3]][hv],a=F.p(ha[0],ha[1],-.02),nr=F.nr(ha[0],ha[1]),k=l=>cwV.a(a,nr,l),q=sv?[xa+.03,ra*.8,s*ra*.45]:[.24,.455,s*.2],o=[0,.09,-.05][hv]*s;
      E.path([q,[q[0]+.05,q[1]+(hv===1?.02:.05),q[2]+o*.5],[(q[0]+a[0])/2+.02,Math.max(a[1],q[1]-.06)+[.07,.01,.05][hv],(q[2]+a[2])/2+o],...(sv?[]:[k(.1)]),k(.03)],hv===2?.03:.024,hv===2?C.K:s>0?C.K:C.CU,7,4);cwRiv(P,[[k(.012),nr,.05,.02,C.G2,8],[k(.03),nr,.036,.03,C.S,6]]);}}}
  /* ---- 3. 手のひら：芯・装甲板・当て板・錆 ---- */
  cwCore(P,F,.84,C.D,[...Array(F.S.length*2-1)].map((_,i)=>i/(F.S.length*2-2)));
  {const pls=[],add=(u0,u1,j0,j1,k,o)=>{const q=cwPlate(P,F,u0,u1,j0,j1,cv[k],R,Object.assign({t:.055},o||{}));pls.push(q);cwEdge(RV,q,LY.slab?.19:.15,LY.slab?.017:.0135,C.S);return q;};
    LY.pl.forEach(([u0,u1,j0,j1,k],n)=>{const lap=LY.lap&&j0>3.5?{x:.022*((n%2)*1),g:n%2?-.012:.004}:{};if(j0<0||j1>6.01)add(u0,u1,j0,j1,k,lap);else if(j1>5.5&&j0<6&&j0>5.5)add(u0,u1,j0,j1,k,lap);else{add(u0,u1,j0,j1,k,lap);add(u0,u1,12-j1,12-j0,k===3?1:k,lap);}});
    // 切れ目の前の縁をふさぐ隔壁：手のひらの板と固定指をつなぐ
    if(!LY.cage&&!LY.mot){const [w0,w1,a,b]=LY.win,U=F.du(w1,(a+b)/2),u0=w1-.085*U;for(const m of[0,1]){const q=cwPlate(P,F,u0,Math.min(1,w1+.01),m?12-b:a,m?12-a:b,cv[2],R,{t:.05,ch:.018});cwEdge(RV,q,.1,.0115,C.S,.03);}
      // 芯の外の肋（あばら）
      const n=Math.max(2,Math.round((u0-w0)/U/.13));for(let i=1;i<n;i++)for(const m of[0,1])cwPlate(P,F,w0+(u0-w0)*i/n-.011*U,w0+(u0-w0)*i/n+.011*U,m?12-b:a,m?12-a:b,C.G,R,{t:.05,x:-.03,g:0,ch:.001,bv:.004,w:.15});}
    // 写真のノコギリのような下のふち：とがらせず、角のある板を段に重ねる
    if(LY.saw)for(let i=0;i<5;i++){const u0=.03+i*.17,q=cwPlate(P,F,u0,u0+.185,3.96,8.04,cv[[0,2,1,0,3][i]],R,{t:.05,x:.012+.008*(i%2),g:-.004,ch:.05});cwEdge(RV,q,.12,.013,C.S);const p0=F.at(u0+.15),p1=F.at(u0+.03),n=norm([p0.b[0]-p0.a[0],p0.b[1]-p0.a[1],0]);E.pl([[p1.b[0],p1.b[1]-.0],[p0.b[0]+n[0]*.075-.045,p0.b[1]+n[1]*.075],[p0.b[0]+n[0]*.075+.03,p0.b[1]+n[1]*.075],[p0.b[0]+n[0]*.045+.045,p0.b[1]+n[1]*.045],[p0.b[0]+.02,p0.b[1]+.03]],-F.h(u0+.1)*.3,F.h(u0+.1)*.3,cv[[1,0,2,1,0][i]],.008,.008);}
    // 写真の背中の大きなとげ：先を丸めた、穴つきのつり金具
    {const A=[],lug=(u,h)=>{const q=F.p(u,0,-.02),t=F.t(u),n=F.nr(u,0),g=(x,y)=>[q[0]+t[0]*x+n[0]*y,q[1]+t[1]*x+n[1]*y];E.pl([g(-h*.75,0),g(h*.5,0),g(h*.6,h*.72),g(h*.46,h*.98),g(h*.12,h*1.02),g(-h*.14,h*.84)],-.028,.028,cv[2],.008);for(const s of[1,-1])A.push([[...g(h*.22,h*.6),s*.028],[0,0,s],h*.24,.006,C.G,10],[[...g(h*.22,h*.6),s*.034],[0,0,s],h*.15,.002,C.K,8]);};
      if(cs==='box'){lug(.5,.18);lug(.88,.14);}if(cs==='swim'||cs==='comb')lug(.93,.1);
      if(cs==='stone')for(const u of[.2,.36,.52,.7,.86])A.push([F.p(u,0,0),F.nr(u,0),.05,.05,cv[2],8]);cwRiv(P,A);}
    // 見張りのレンズ（大きい種類だけ。光らせない）
    if(lv>=3&&['box','mud','king','crush','stone'].includes(cs)){const u=cs==='crush'?.72:.84,j=cs==='box'||cs==='stone'?1.05:1.75,p=F.p(u,j,-.01),n=F.nr(u,j),k=l=>cwV.a(p,n,l);cwRiv(P,[[p,n,.064,.03,C.G,12],[k(.028),n,.05,.026,C.K,12],[k(.05),n,.034,.007,'#46697a',10],[cwV.a(k(.056),F.t(u),.01),n,.009,.003,'#b9cdd2',6]]);}
    // 縦の筋（泳ぐカニの殻の稜線）：鋼の当て木
    if(LY.rib)for(const j of[1.5,3.58,8.42,10.5,4.47,7.53]){const A=[];for(let i=0;i<=6;i++)A.push(F.p(.08+.86*i/6,j,.004));E.path(A,.017,j===1.5||j===10.5?cv[2]:C.G2,6,1);}
    // 骨組みの籠（櫛歯）：芯の外を走る縦の棒と輪
    if(LY.cage){for(const j of[1.9,3,4.1,7.9,9,10.1])E.path([F.p(.25,j,-.02),F.p(.4,j,.035),F.p(.54,j,.05),F.p(.68,j,.035),F.p(.82,j,-.02)],.022,C.G3,7,3);for(const u of[.41,.54,.67]){const A=[];for(let i=0;i<=12;i++)A.push(F.p(u,i,u===.54?.058:.043));E.path(A,.02,C.G2,6,1);}}
    // 写真の大きないぼ：頭の丸い太い鋲と座金
    if(LY.boss){const A=[],B=[];for(const [u,j,r] of[[.13,1.9,.034],[.29,1.6,.042],[.52,1.9,.046],[.87,1.7,.042],[.21,0,.045],[.44,0,.038],[.8,0,.048],[.17,3.0,.034],[.36,3.3,.04],[.28,4.0,.03],[.66,4.05,.032],[.8,5.2,.034],[.4,5.3,.034]])for(const j2 of j?[j,12-j]:[0]){A.push([F.p(u,j2,.001),F.nr(u,j2),r*1.45,.012,C.G2,10]);B.push([F.p(u,j2,.014),F.nr(u,j2),r,r*.6,mixHex(cv[2],C.S,.35),10]);}cwRiv(P,A);cwRiv(P,B);}
    // 当て板（色ちがい）・錆・はげ
    const big=pls.filter(q=>(q.u1-q.u0)/q.U>.26&&(q.j1-q.j0)/q.J>.16);for(let i=0;i<Math.min(big.length,LY.slab?3:2);i++){const q=big[Math.floor((i+.3+R()*.5)/2*big.length)%big.length],lu=.055+R()*.05,lj=.045+R()*.03,j=[-1.0,2.0,3.0,4.0,5,7,8,9,10][Math.floor(R()*9)],jm=j>q.j0+lj*q.J&&j<q.j1-lj*q.J?j:q.j0<-1&&q.j1>1?2:(q.j0+q.j1)/2,um=q.u0+(q.u1-q.u0)*(.35+R()*.3);const a=cwPlate(P,F,um-lu*q.U,um+lu*q.U,jm-lj*q.J,jm+lj*q.J,[mixHex(C.RU2,col,.25),mixHex(C.TN,col,.3),C.GR][(sd+i)%3],R,{t:.014,x:.012,g:0,ch:.012,w:.5});cwEdge(RV,a,.09,.009,C.S2,.018);}
    for(const q of pls){const n=2+Math.floor(R()*3);for(let i=0;i<n;i++){const ed=R()<.7,u=ed?(R()<.5?q.u0+.03*q.U:q.u1-.03*q.U):q.u0+(q.u1-q.u0)*R(),j=q.j0+(q.j1-q.j0)*(.12+R()*.76),r=.018+R()*.035,k=R();cwSpot(P,q,u,j,r*(ed?.7:1.2),r*(ed?1.3:.8),k<.5?ru:k<.75?ru2:mixHex(col,'#8f8b80',.75),R);}}}
  /* ---- 4. 板の切れ目：油圧の筒（右）と、管と箱（左） ---- */
  const th=Math.max(Sd[0].h,Sd[1].h)*1.02,rd=Math.min(.17,Math.max(.085,Fd.w(.04)*.62)),zc=th+.012,tk=Math.min(.05,.022+rd*.16);
  {const [u0,u1,j0,j1]=LY.win,jm=(j0+j1)/2,ww=(j1-j0)/F.dj((u0+u1)/2,jm),r=Math.min(LY.rr||.062,ww*(LY.two?.2:.27)),zz=Math.max(zc+tk+.03,Math.abs(F.p(.9,jm)[2])+.012);
    for(const s of[1,-1]){const J2=j=>s>0?j:12-j,a=F.p(u0+.05,J2(jm),-.055),er=LY.two?1.5:1.12,b=[pv[0]-rd*.3,pv[1]+rd*er,s*zz],b2=[pv[0]-rd*.15,pv[1]+rd*.6,s*zz];
      // 軸から上へ張り出した「てこ」の耳。棒が伸びてこの先のピンを押すと、指が閉じる
      {const w=Math.max(.04,rd*.42),dx=b[0]-pv[0],dy=b[1]-pv[1],dl=Math.hypot(dx,dy),ex=dx/dl,ey=dy/dl,O=[],W=rd*.72;for(let i=0;i<=6;i++){const g=-1.5+i*.5;O.push([b[0]+(ex*Math.cos(g)-ey*Math.sin(g))*w,b[1]+(ey*Math.cos(g)+ex*Math.sin(g))*w]);}for(let i=0;i<=6;i++){const g=-1.5+i*.5;O.push([pv[0]-(ex*Math.cos(g)-ey*Math.sin(g))*W,pv[1]-(ey*Math.cos(g)+ex*Math.sin(g))*W]);}
        const z0=zz-.052-r*.6;E.pl(O,Math.min(s*z0,s*(z0+.035)),Math.max(s*z0,s*(z0+.035)),cv[2],.006);E.tube([pv[0],pv[1],s*(th*.8)],[pv[0],pv[1],s*(z0+.06)],rd*.5,C.S,10);
        for(const q of LY.two?[b,b2]:[b])E.tube([q[0],q[1],s*th*.6],[q[0],q[1],s*(zz+.05)],Math.max(.026,r*.5),C.S2,8);}
      if(LY.mot){// 小さな丸いハサミ：油圧のかわりに、手のひらの中の電動機で回る円盤と連接棒
        const q=F.p(.42,3.4,-.004),n=F.nr(.42,3.4),A=[];if(s<0){q[2]*=-1;n[2]*=-1;}const k=l=>cwV.a(q,n,l);cwRiv(P,[[q,n,.13,.02,C.G2,14],[k(.018),n,.1,.004,C.K,14],[k(.02),n,.08,.012,C.G,12],[k(.03),n,.045,.03,C.S,6]]);for(let i=0;i<8;i++){const a=i/8*TAU;A.push([[q[0]+Math.cos(a)*.115,q[1]+Math.sin(a)*.115,q[2]+n[2]*.012],n,.011,.018,C.S]);}cwRiv(P,A);
        // 円盤が回ると、太い連接棒が「てこ」の先を押す
        {const c=[q[0]+.055,q[1]+.05],z=Math.abs(q[2])+.035,z1=Math.max(z,zz),dx=b[0]-c[0],dy=b[1]-c[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,W=(x,w)=>[c[0]+ux*x-uy*w,c[1]+uy*x+ux*w],end=(x,w,g0)=>[...Array(5)].map((_,i)=>{const g=g0+i*Math.PI/4;return W(x+Math.cos(g)*w,Math.sin(g)*w);}),O=[...end(l,.052,-Math.PI/2),W(l*.8,.034),W(l*.2,.034),...end(0,.052,Math.PI/2),W(l*.2,-.034),W(l*.8,-.034)];
          E.pl(O,Math.min(s*z1,s*(z1+.04)),Math.max(s*z1,s*(z1+.04)),C.OC,.008);for(const p of[c,b]){E.tube([p[0],p[1],s*(p===c?Math.abs(q[2])-.01:zz-.05)],[p[0],p[1],s*(z1+.055)],.03,C.S2,10);E.tube([p[0],p[1],s*(z1+.05)],[p[0],p[1],s*(z1+.07)],.02,C.S,6);}}
        continue;}
      if(LY.cage){E.cyl(F.p(u0+.02,J2(2.9),-.02),b,.05,{f:.62,c:C.OC});if(s<0)E.path([F.p(.3,J2(3.8),-.05),F.p(.5,J2(3.6),-.01),F.p(.76,J2(3.7),-.05)],.018,C.CU,6,4);continue;}
      {if(LY.two){const d=ww*.24;for(const g of[1,-1])E.cyl([a[0],a[1]+g*d,a[2]],g>0?b:b2,r,{f:.6,c:C.OC});}else E.cyl(a,b,r,{f:.6,c:C.OC});}
      // 下を走る2本の配管
      if(!LY.cage)for(const [k,rr,c] of[[.16,.017,C.CU],[.3,.013,C.K]])E.path([0,.33,.66,1].map(t=>F.p(u0+(u1-u0)*(.03+.9*t),J2(j1-k*(j1-j0)),-.02-.008*(k>.2))),rr,c,6,2);
      // 板のふちの奥の、段のある受け
      const A=[];for(let i=0;i<4;i++)A.push([F.p(u0+(u1-u0)*(.12+i*.26),J2(j1-.12*(j1-j0)),-.05),F.nr(.6,J2(jm)),.012,.012,C.G3]);cwRiv(P,A);}}
  /* ---- 5. 軸：左右の頬板・太いピン・歯車 ---- */
  {const ub=.86,q=F.at(ub),bx=pv[0]-Math.max(rd*2.1,.2),arc=[];for(let i=0;i<=10;i++){const a=-1.75+i*.35;arc.push([pv[0]+Math.cos(a)*rd*1.22,pv[1]+Math.sin(a)*rd*1.22]);}
    const yt=pv[1]+rd*.3,yb=pv[1]-rd*.95,O=[...arc,[bx+.02,yt],[bx,(yt+yb)/2],[bx+.02,yb]];E.pl2(O,zc,tk,cv[1],.02);
    for(const s of[1,-1]){const z=s*(zc+tk);E.lathe([pv[0],pv[1],z],'z',[[0,rd*.98],[s*.012,rd*.98],[s*.02,rd*.86],[s*.02,rd*.62],[s*.04,rd*.58],[s*.046,rd*.46]],k=>k<3?C.G2:C.S,18);E.tube([pv[0],pv[1],z+s*.04],[pv[0],pv[1],z+s*.07],rd*.34,C.S2,6);
      const A=[];for(let i=0;i<8;i++){const a=i/8*TAU+.2;A.push([[pv[0]+Math.cos(a)*rd*.76,pv[1]+Math.sin(a)*rd*.76,z+s*.019],[0,0,s],Math.max(.009,rd*.085),.012,C.S]);}for(const [x,y] of[[bx+.03,yt-.03],[bx+.02,yb+.045]])A.push([[x,y,z],[0,0,s],.016,.014,C.S]);cwRiv(P,A);}
    // 動く指の側：胴と歯
    EJ.tube([0,0,-th],[0,0,th],rd*.92,C.G2,16);const n=9;for(let i=0;i<n;i++){const a=(95+i*19)*RAD,x=Math.cos(a),y=Math.sin(a);const Y=EJ.sub(p=>[x*p[0]-y*p[1],y*p[0]+x*p[1],p[2]]);Y.cbox(rd*.86,-rd*.11,-th*.62,rd*1.16,rd*.11,th*.62,.006,C.S);}
    E.cbox(pv[0]-rd*1.65,pv[1]-rd*.35,-th*.55,pv[0]-rd*1.12,pv[1]+rd*.5,th*.55,.02,C.G2);}
  /* ---- 6. 指：芯・背中の装甲・歯の台・歯・鋼の指先 ---- */
  const TPC=FG.tc==='b'?C.BT:C.S,fing=(L,G,E2,out,RR,rows,jaw)=>{const n=G.n,mid=n/2,inn=out?0:mid,oc=out?mid:0,tip=FG.tip,NS=G.S.length-1,us=[...Array(NS*2+1)].map((_,i)=>i/(NS*2));
    cwCore(L,G,u=>u>tip?1:.84,(i,u)=>C.D,us.filter(u=>u<tip-.02).concat([tip+.01]));
    // 指先：はめ込みの輪と、すり減った鋼
    const ut=us.filter(u=>u>tip+.03);cwCore(L,G,1,(i,u)=>i===0?shadeHex(TPC,.8):FG.tc==='b'?(u>.93?C.S:C.BT):(u>.9?C.CH:TPC),[tip,...ut],{dirt:1});cwCore(L,G,1.07,C.G2,[tip-.02,tip+.025],{dirt:1});
    for(let i=0;i<FG.seg.length-1;i++){const q=cwPlate(L,G,FG.seg[i],FG.seg[i+1]-.008,oc-(jaw?3.75:4.05),oc+(jaw?3.75:4.05),cv[[0,1,2,0][(i+(jaw?0:1))%4]],R,{t:.03,g:.003,ch:.02,x:i%2?.007:0});cwEdge(RR,q,.13,.0105,C.S,.026);
      for(let k=0;k<2;k++)cwSpot(L,q,q.u0+(q.u1-q.u0)*R(),oc+(R()<.5?1:-1)*(1+R()),.02+R()*.02,.014+R()*.015,R()<.6?ru:ru2,R);
      // 写真の指の黒い穴：座ぐりの穴
      if(FG.hole){const A=[];for(const s of[1,-1])for(const [a,b] of[[.3,1.0],[.68,1.7],[.5,.2]])A.push([G.p(q.u0+(q.u1-q.u0)*a,oc+s*b,q.x+.001),G.nr(q.u0+(q.u1-q.u0)*a,oc+s*b),.033*(1-.4*q.u0),.009,C.G2,8]);for(const e of A.slice())A.push([cwV.a(e[0],e[1],.009),e[1],e[2]*.56,.001,'#121314',8]);cwRiv(L,A);}}
    // 歯の台：内側のふちに沿う棒
    if(rows.length){const a=Math.max(.12,rows[0].u-.07),b=Math.min(tip,rows[rows.length-1].u+.05),A=[];for(let i=0;i<=8;i++){const u=a+(b-a)*i/8,c=G.c(u),p=G.p(u,inn),w=G.w(u);A.push({a:p,c,w,h:G.h(u),n:norm(cwV.s(p,c))});}
      const S2=A.map(q=>({a:[q.a[0]+q.n[0]*q.w*.03,q.a[1]+q.n[1]*q.w*.03],b:[q.a[0]-q.n[0]*q.w*.34,q.a[1]-q.n[1]*q.w*.34],h:q.h*.62}));cwCore(L,cwSurf(S2,CWQ),1,C.G3,[...Array(9)].map((_,i)=>i/8),{dirt:1});}
    let rw=rows;if(fm!==1&&rows.length>4){const m=Math.max(4,Math.round(rows.length*fm)),a=rows[0].u,b=rows[rows.length-1].u;rw=cwRow(m,a,b,i=>{const q=rows[Math.min(rows.length-1,Math.round(i/(m-1)*(rows.length-1)))];return Object.assign({},q,{u:undefined});}).map((q,i)=>Object.assign(q,{u:a+(b-a)*i/(m-1)}));}
    for(const t of rw)cwTooth(L,G,inn,t,R,FG.tc);};
  fing(P,Fp,E,1,RV,FG.po,0);fing(J,Fd,EJ,0,RJ,FG.da,1);
  // 砕くハサミの大きな臼歯：油圧で押し上げる受け台
  if(FG.press){const u=.3,p=Fp.p(u,0),t=Fp.t(u),n=norm(cwV.s(p,Fp.c(u))),h=Fp.h(u),X=E.sub(q=>cwV.a(cwV.a(cwV.a(p,t,q[0]),n,q[1]),[0,0,1],q[2]));X.cbox(-.2,-.2,-h*.9,.1,.0,h*.9,.02,C.G2);for(const [x,w,t2] of[[-.105,.1,.12],[.05,.075,.085]])X.lathe([x,-.01,0],'y',[[0,w],[t2*.4,w],[t2*.75,w*.82],[t2,w*.45]],j=>j<1?C.G2:j<2?C.S:C.S2,12);for(const s of[1,-1]){const S=X.side(s,h*.92);for(const x of[-.15,-.05,.05])S.nut(-.05,x,0,.018,C.S);}
    const a=Fd.p(.14,5),k=Fd.p(.04,5);EJ.pl([[k[0]-.06,k[1]+.06],[k[0]-.05,k[1]-.1],[k[0]+.01,k[1]-.13],[a[0]+.02,a[1]+.03]],-th*.6,th*.6,C.G2,.02,.012);}
  // 動く指の警告の縞（前からの目印）：先に近い板の横
  if(lv>=3)for(const s of[1,-1])for(let k=0;k<4;k++){const u=FG.seg[0]+.05+k*.03,j=s>0?1.62:8.38;cwPlate(J,Fd,u,u+.028,Math.min(j,j+s*.62),Math.max(j,j+s*.62),k%2?C.K:C.OC,R,{t:.006,x:.006,g:0,ch:.001,bv:.002,w:.1});}
  /* ---- 7. 灯り：手のひらの背に1つ（中以上）。黒い枠の中の鈍い橙 ---- */
  if(lv>=3){const tp=LY.pl.filter(q=>q[2]<0),pq=tp[Math.min(1,tp.length-1)],u=(pq[0]+pq[1])/2,q=F.p(u,0,0),t=F.t(u),n=F.nr(u,0),X=E.sub(p=>cwV.a(cwV.a(cwV.a(q,n,p[0]),t,p[1]),[0,0,1],p[2])),h=Math.min(.07,F.h(u)*.3);X.panel(-.045,.045,-h,h,.034,C.K,.01,.014);cyGlow(X.panel(-.022,.022,-h*.7,h*.7,.006,'#b8823e',.002,.006,.034));}
  // 大きい腕：背中のつり金具・作業灯・手すり
  if(lv>=4)for(const u of[.24,.8]){const q=F.p(u,0,0),t=F.t(u),n=F.nr(u,0);E.path([cwV.a(q,t,-.07),cwV.a(cwV.a(q,t,-.06),n,.09),cwV.a(cwV.a(q,t,.06),n,.09),cwV.a(q,t,.07)],.016,C.G3,7,3);}
  if(lv>=5)for(const s of[1,-1]){const A=[];for(let i=0;i<=5;i++)A.push(F.p(.12+.74*i/5,s*1.1,.07));E.path(A,.013,C.OC,6,2);for(let i=0;i<=5;i+=1)E.tube(F.p(.12+.74*i/5,s*1.1,-.01),A[i],.011,C.G2,6);}
  cwRiv(P,RV);cwRiv(J,RJ);
  const palm=[];for(let i=0;i<5;i++){const u=.02+.96*i/4;palm.push({c:F.c(u),t:F.t(u),w:F.w(u),h:F.h(u)});}
  const te=Sf[Sf.length-1].a,td=Sd[Sd.length-1].a;return{jx,sv,jp:pv,palm,tip:Math.max(te[0],pv[0]+Math.hypot(...td)*.95)};}

/* ==== 前からあるハサミ11種類の細部（作者の指示 2026-12-23「置き換えず古いものはそのまま残して」「古い方もディティールアップして」） ====
   vehicle.js の clawBuild が作った殻・指・筒の面に、板・鋲・継ぎ目・当て板・錆・管・金具を足すだけ。輪郭・関節・先の位置・袖の太さは変えない。
   G＝clawBuild の中の断面（palm 手のひら・po 固定指・da 動く指）と、軸 pv・油圧の筒の両端 up0,up1 */
const CWO=[...Array(6)].map((_,i)=>{const q=(i+.5)/12*Math.PI*2,c=Math.cos(q),s=Math.sin(q);return[(1-Math.sign(c)*Math.pow(Math.abs(c),.6))/2,Math.pow(Math.abs(s),.6)];});
function clawFine(P,J,Q,G,col,lv){const C=CWC,cs=G.cs,id=Object.keys(CWT).indexOf(cs),R=cwRnd(id*53+7),mk=L=>ckOn(p=>{if(!p.em&&!p.dirt)p.dirt=1;L.push(p);},p=>p,1),E=mk(P),EJ=mk(J),EQ=mk(Q);
  const sf=(S,k,x)=>cwSurf(S.map(s=>{const n=[-s.t[1],s.t[0]],w=s.w*(k||1);return{a:[s.c[0]+n[0]*w,s.c[1]+n[1]*w],b:[s.c[0]-n[0]*w,s.c[1]-n[1]*w],h:s.h*(x||1)+(x?.008:0)};}),CWO);
  const cv=[mixHex(shadeHex(col,1.06),'#8f7f50',.16),shadeHex(col,.94),mixHex(shadeHex(col,1.16),'#a8986a',.3)],ru=mixHex(C.RU,col,.38),ru2=mixHex(C.RU2,col,.3),alt=[mixHex(C.RU2,col,.3),mixHex(C.TN,col,.3),C.GR];
  const plate=(L,A,F,u0,u1,j0,j1,k,o)=>{const q=cwPlate(L,F,u0,u1,j0,j1,cv[k%3],R,Object.assign({t:.03,x:.014,ch:.03},o||{}));cwEdge(A,q,(o&&o.st)||.13,.0125,C.S,.03);for(let i=0;i<2;i++){const u=q.u0+(q.u1-q.u0)*(R()<.5?.06:.94),j=q.j0+(q.j1-q.j0)*(.15+.7*R()),r=.018+R()*.025;cwSpot(L,q,u,j,r*.7,r*1.2,R()<.6?ru:ru2,R);}return q;};
  /* 手のひら：背と腹の装甲、横の板の鋲と当て板、点検のふた */
  const F=sf(G.palm),A=[],long=F.du(.5,0)<.8,
  seg=long?[[.09,.47],[.53,.74],[.755,.97]]:[[.09,.47],[.53,.97]];
  seg.forEach(([a,b],i)=>{plate(P,A,F,a,b,-1.45,1.45,i+id);plate(P,A,F,a,b,4.55,7.45,i+id+1);});
  for(const [u0,u1,k] of[[.1,.46,0],[.54,.92,1]]){const S2=[];for(let i=0;i<=4;i++){const s=G.at(G.palm,u0+(u1-u0)*i/4);S2.push({c:s.c,t:s.t,w:s.w*.62,h:s.h});}const H=sf(S2,1,1.035),U=H.du(.5,3),JJ=H.dj(.5,3);
    for(const m of[0,1]){const q={F:H,u0:0,u1:1,j0:m?7.6:1.6,j1:m?10.4:4.4,U,J:JJ,x:0};cwEdge(A,q,.14,.0135,C.S,.035);
      if((k+m+id)%2){const w=Math.min(.09*U,.2),v=Math.min(.06*JJ,.8),jm=m?9:3,a=cwPlate(P,H,.5-w,.5+w,jm-v,jm+v,alt[(id+k)%3],R,{t:.012,x:.012,g:0,ch:.012,w:.5});cwEdge(A,a,.09,.009,C.S2,.018);}
      else{// 風抜きの溝
        for(let i=0;i<4;i++){const u=.5+(i-1.5)*.035*U;cwPlate(P,H,u-.009*U,u+.009*U,(m?9:3)-Math.min(.075*JJ,.9),(m?9:3)+Math.min(.075*JJ,.9),C.K,R,{t:.004,x:.004,g:0,ch:.002,bv:.003,w:.1});}}
      {const v=!((k+m+id)%2),r=v?.45:1;cwSpot(P,q,v?(R()<.5?.09:.91):.12+.7*R(),(m?8.3:2.3)+R()*1.2,(.03+R()*.02)*r,(.02+R()*.02)*(v?.8:1),ru,R);}}}
  // 継ぎ目の帯の締め金具
  for(const u of[.06,.5])for(const j of[0,6]){const p=F.p(u,j,.0),n=F.nr(u,j),t=F.t(u),X=E.sub(q=>cwV.a(cwV.a(cwV.a(p,t,q[0]),n,q[1]),[0,0,1],q[2]));X.cbox(-.022,-.01,-.05,.022,.034,.05,.006,C.G2);cwRiv(P,[[cwV.a(p,n,.034),n,.014,.014,C.S]]);}
  /* 指：背の装甲（継ぎ目で分ける）、歯の台、指先の輪 */
  const fing=(L,E2,S,out,k)=>{const F=sf(S),B=[],inn=6-out;for(const [a,b,i] of[[.16,.4,0],[.415,.665,1]])plate(L,B,F,a,b,out-1.45,out+1.45,i+k,{t:.02,x:.01,ch:.018,st:.12});
    for(const m of[1,-1])for(const u of cs==='stone'?[.2,.3,.6]:[.18,.4,.5,.6])B.push([F.p(u,out+m*2.6,0),F.nr(u,out+m*2.6),.0105,.009,C.S2]);
    if(G.teeth!=='none')cwPlate(L,F,.07,.8,inn-.98,inn+.98,C.G3,R,{t:.02,x:.006,g:0,ch:.01,w:.15});
    const s=G.at(S,.7),r=[...Array(12)].map((_,j)=>F.p(.685,j+.5,.008)),r2=[...Array(12)].map((_,j)=>F.p(.715,j+.5,.008)),f=[];for(let j=0;j<12;j++)f.push(polyFace([r[j],r[(j+1)%12],r2[(j+1)%12],r2[j]],C.G2,s.c));f.push(polyFace(r,C.G2,s.c),polyFace(r2,C.G2,F.c(.6)));const p=partOf(f);p.dirt=1;L.push(p);
    cwRiv(L,B);};
  fing(P,E,G.po,6,id);fing(J,EJ,G.da,0,id+1);
  /* 軸：座金のまわりの鋲、受けの頬板 */
  {const [x,y]=G.pv,B=[];for(const s of[1,-1]){const z=s*(G.th+.015);for(let i=0;i<8;i++){const a=i/8*TAU+.2;B.push([[x+Math.cos(a)*.068,y+Math.sin(a)*.068,z],[0,0,s],.0095,.01,C.S2]);}
      E.lathe([x,y,s*(G.th-.012)],'z',[[0,.112],[s*.014,.112],[s*.02,.1],[s*.02,.07]],i=>i?C.G2:C.G,16);}cwRiv(P,B);}
  /* 油圧の筒：両端の輪、受けの耳、管と継手 */
  {const a=G.up0,b=G.up1,d=norm(cwV.s(b,a)),k=t=>cwV.a(a,d,t),n=[-d[1],d[0],0],L=cwV.l(cwV.s(b,a));for(const [t,w] of[[-.004,.03],[L*.5,.022],[L-.03,.036]])E.tube(k(t),k(t+w),.066,C.G2,10);E.tube(k(.04),k(L*.5-.01),.0575,C.OC,10);
    for(const t of[.05,L-.06])for(const s of[1,-1])E.tube(cwV.a(k(t),[0,0,1],s*.052),cwV.a(k(t),[0,0,1],s*.078),.015,C.S,6);
    const p=k(L*.86),q=k(.02);E.path([cwV.a(p,n,.055),cwV.a(p,n,.1),cwV.a(k(L*.5),n,.105),cwV.a(q,n,.09),cwV.a(k(-.1),n,.0)],.014,C.CU,6,4);E.tube(cwV.a(p,n,.045),cwV.a(p,n,.085),.021,C.S,6);}
  /* 袖：板の継ぎ目・鋲・左右の管と管どめ */
  if(G.sv&&G.sv[1]-G.sv[0]>.12&&cs!=='joint'){const [a,b]=G.sv,L=b-a,B=[],F=cwSurf([0,1].map(t=>({a:[a+L*t,.34],b:[a+L*t,-.34],h:.34})),CWO),m=Math.max(1,Math.round(L/.45)),e=Math.min(.1/L,.2);
    for(let i=0;i<m;i++){const w=(1-2*e)/m,u0=e+w*i+.008,u1=e+w*(i+1)-.008;plate(Q,B,F,u0,u1,-1.45,1.45,i+id,{x:.012});plate(Q,B,F,u0,u1,4.55,7.45,i+id+1,{x:.012});}
    for(const s of[1,-1]){EQ.tube([a+.02,.06,s*.335],[b-.08,.06,s*.335],.024,C.G3,7);EQ.tube([a+.02,.0,s*.335],[b-.08,.0,s*.335],.016,C.CU,6);EQ.tube([a+.02,-.05,s*.335],[b-.08,-.05,s*.335],.016,C.K,6);for(let i=0;i<=m;i++){const x=a+.07+(L-.2)*i/m;EQ.cbox(x-.02,-.09,s>0?.325:-.375,x+.02,.105,s>0?.375:-.325,.006,C.G2);}}
    cwRiv(Q,B);}
  if(cs==='joint'&&G.sv){const [a,b]=G.sv,L=b-a,B=[];for(const s of[1,-1]){EQ.lathe([a+L*.5,0,s*.27],'z',[[0,.13],[s*.055,.13],[s*.07,.11],[s*.07,.06],[s*.05,.055]],i=>i>2?C.K:C.G2,16);EQ.tube([a+L*.5,0,s*.3],[a+L*.5,0,s*.355],.042,C.S,6);for(let i=0;i<8;i++){const q=i/8*TAU;B.push([[a+L*.5+Math.cos(q)*.088,Math.sin(q)*.088,s*.34],[0,0,s],.011,.012,C.S2]);}}cwRiv(Q,B);}
  /* 根元の広い面：横の当て板。小さなハサミは丸いふた、ずんぐりは横の空気だめ */
  if(!G.pre){const b=G.palm[1],x0=.32+(G.dx||0),x1=b.c[0]-.01;if(x1-x0>.07){const W=sf([{c:[x0,0],t:[1,0],w:.34,h:.34},{c:b.c,t:b.t,w:b.w*.98,h:b.h*.98}]);for(const [j0,j1] of[[1.7,4.3],[7.7,10.3]])plate(P,A,W,.04,.96,j0,j1,id+1,{x:.004,t:.018,ch:.02,st:.1});}}
  if(cs==='small')for(const s of[1,-1]){const m=G.at(G.palm,.28),z=m.h*1.035;E.lathe([m.c[0]-.06,m.c[1]-.02,s*(z-.03)],'z',[[0,.115],[s*.055,.115],[s*.07,.1],[s*.07,.03],[s*.085,.026],[s*.085,0]],i=>i>2?C.S:i>1?C.G3:C.G2,18);}
  if(cs==='stub')for(const s of[1,-1]){const m=G.at(G.palm,.3),z=s*(m.h+.055),y=m.c[1]-.02,x=m.c[0]-.12;E.lathe([x-.1,y,z],'x',[[0,.03],[.02,.07],[.24,.07],[.26,.03]],()=>C.OC,12);for(const q of[.05,.18])E.cbox(x-.1+q,y-.078,s>0?m.h-.05:-(m.h+.13),x-.07+q,y+.078,s>0?m.h+.13:-(m.h-.05),.01,C.G2);E.tube([x+.15,y,z],[x+.2,y,z],.02,C.S,6);}
  // 手首の継ぎ口の輪
  {const E3=G.sv?EQ:E;for(const s of[1,-1])E3.tube([.24,.39,s*.2],[.24,.474,s*.2],.047,C.G2,8);E3.cbox(.17,.27,-.26,.31,.35,.26,.012,C.G2);}
  cwRiv(P,A);}
