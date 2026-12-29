/* ================= 塩湖のケルの配置（作者の印つき平面図 2026-12-27） =================
   「黄色い線から岸までを塩田にする。細く白い線は塩田の大きな通行路とし、塩田の境にする」「赤い線で道を整備し、街道と街の中の道を自然に接続する。
   交差部に広場を作り市場を作る。二重になったり重なる道を消す。街の周囲には盛り土で囲いを作り、道と重なるところは切り通しを作る」
   座標は kelL の [u, v]（u＝街から湖の向き、v＝岸に沿った北の向き。m）。map.js より前に読む。道の網の組み立ては js/lume-plan.js の lhNet を共に使う。
   KPZ：C 広場の中心・RO 市場の外の輪・RI まん中の輪／E 盛り土の線／D 黄色い線（塩田のいちばん外の土手）／S 塩田の岸の側の目安／
        N・W・E1・S1 赤い線の4本の道／CW 白い線（塩田の通行路。最後の1本は、街の北西の角から塩田を抜けて北の半島へ続く道＝作者の下書きへの直し 2026-12-27。外の土手の北の端も半島へまっすぐつなぐ）。hb＝盛り土の高さ、cw＝切り通しの半分の幅 */
const KPZ={C:[-6,26],RO:104,RI:34,PY:5.2,hb:9,ec:3.5,er:15.5,cw:10.5,ch:1.6,
  E:[[168,1182],[120,1186],[0,1180],[-62,1135],[-96,1000],[-158,800],[-212,600],[-266,400],[-320,200],[-374,0],[-428,-200],[-455,-285],[-418,-330],[-360,-395],[-280,-452],[-180,-484],[0,-490],[120,-486]],
  D:[[620,-528],[690,-492],[765,-440],[822,-345],[803,-255],[764,-165],[700,-92],[628,-40],[592,30],[596,110],[612,200],[662,300],[706,400],[724,505],[746,625],[783,742],[826,860],[868,970],[922,1098],[1005,1240],[1095,1375],[1235,1580],[1420,1810],[1517,1953],[1558,2075],[1582,2172],[1604,2269],[1608,2370],[1602,2460],[1600,2535]],
  S:[[130,-620],[110,-540],[180,-480],[235,-390],[220,-300],[200,-200],[170,-110],[140,-40],[130,30],[140,110],[150,200],[165,300],[165,400],[165,505],[170,625],[165,742],[165,850],[165,950],[165,1070],[165,1190],[170,1310],[190,1490],[330,1690],[520,1850],[700,2000],[790,2190],[850,2330],[930,2440],[1150,2530],[1400,2555],[1585,2555]],
  N:[[15,50.8],[43,84],[62,130],[70,186],[79,246],[83,307],[76,370],[67,433],[55,497],[38,561],[28,624],[25,686],[22,749],[19,811],[15,873],[14,935],[8,1040],[1,1120],[2,1180],[11,1228]],
  W:[[26,15],[95,-7],[177,-25],[258,-54],[338,-82],[418,-114],[490,-146],[540,-163],[604,-171]],
  E1:[[-37,39],[-80,56],[-125,76],[-164,108],[-204,139],[-244,166],[-284,194],[-323,223],[-363,252],[-410,282]],
  S1:[[-34,7],[-94,-33],[-154,-72],[-217,-110],[-285,-184],[-352,-263],[-427,-339],[-495,-417]],
  EX:[[-500,306],[-630,312],[-789,312]],SX:[[-526,-501],[-548,-590],[-590,-760],[-600,-1000],[-520,-1500],[-330,-2000],[60,-2500],[900,-3000],[2100,-3350],[3300,-3650]],
  // [点の並び, 始めが陸か, 終わりが陸か, 幅]
  CW:[[[604,-171],[690,-160],[764,-150],[796,-138]],[[196,466],[330,505],[430,530],[525,556],[600,548],[662,522],[745,508]],[[222,322],[350,400],[420,470],[470,560]],[[205,640],[300,672],[380,700],[470,694],[540,660],[552,556],[548,520]],[[482,540],[462,620],[446,690],[474,744]],
    [[196,805],[330,790],[470,735],[560,748],[680,742],[806,752]],[[180,898],[330,916],[470,938],[575,960],[700,1010],[800,1062],[940,1106]],[[556,972],[592,954],[650,945],[704,925],[744,860],[730,790],[700,725]],[[266,1186],[292,1150],[345,1130],[420,1130],[560,1186],[740,1212],[1010,1218]],
    [[125,1288],[250,1276],[460,1300],[690,1338],[820,1322],[900,1362],[1115,1384]],[[330,1660],[430,1688],[620,1742],[820,1800],[960,1822],[1080,1896],[1250,1948],[1532,1968]],[[215,1536],[480,1546],[760,1556],[1000,1560],[1250,1566]],[[796,2106],[930,2116],[1150,2142],[1350,2136],[1580,2126]],
    [[200,1158],[254,1180],[327,1196],[392,1216],[440,1246],[481,1285],[513,1338],[550,1411],[586,1492],[607,1573],[631,1670],[667,1767],[699,1856],[740,1953],[780,2043],[816,2132],[845,2213],[886,2292],[942,2345],[1007,2378],[1137,2404],[1283,2438],[1396,2455],[1509,2464],[1614,2468]]]};
const KPL={},KPT=[1,2,3,5,6,13];
function kpDP(P,u,v){let m=1e9,s=0;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(u-a[0]-dx*t,v-a[1]-dz*t);if(d<m){m=d;s=i+t;}}return[m,s];}
const kpIn=(P,u,v)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>v)!==(P[j][1]>v)&&u<(P[j][0]-P[i][0])*(v-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
/* 高さの表（4mのます）：A 塩田の通行路の線までの距離、B 盛り土の線までの距離、I 塩田の中か。地面の高さを何度も聞かれるので先に作っておく */
function kpGrid(){if(KPL.A)return KPL;const Z=KPZ,G=4,U0=-640,V0=-720,NU=604,NV=1036,A=new Float32Array(NU*NV).fill(99),B=new Float32Array(NU*NV).fill(99),I=new Uint8Array(NU*NV);
  const st=(T,P,r,o=0)=>{for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;for(let i=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-U0)/G));i<=Math.min(NU-1,Math.ceil((Math.max(a[0],b[0])+r-U0)/G));i++)for(let j=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-V0)/G));j<=Math.min(NV-1,Math.ceil((Math.max(a[1],b[1])+r-V0)/G));j++){const u=U0+i*G-a[0],v=V0+j*G-a[1],t=clamp((u*dx+v*dz)/L,0,1),d=Math.hypot(u-dx*t,v-dz*t)+o,q=i*NV+j;if(d<T[q])T[q]=d;}}};
  KPL.DS=kelSpl(Z.D,6);KPL.SS=kelSpl(Z.S,6);/* 街から出る通行路は、岸の道から始める。陸の間（CL）は街の石畳、水の上（CS）は塩の道 */KPL.CL=[];KPL.CS=Z.CW.map((p,i)=>{if(!KPT.includes(i))return kelSpl(p,6);let q=p.slice();while(q.length>3&&kelSD(q[1][0],q[1][1])>30)q.shift();let b=null,m=1e9;for(const l of kpShore())for(const e of l){const d=Math.hypot(e[0]-q[0][0],e[1]-q[0][1]);if(d<m){m=d;b=e;}}if(kelSD(q[0][0],q[0][1])>24||m<34)q.shift();const l=Math.hypot(q[0][0]-b[0],q[0][1]-b[1])||1,e=i===13?[[-9,1150],[60,1156],[130,1157]]:i===2?[[b[0]-(q[0][0]-b[0])/l*5,b[1]-(q[0][1]-b[1])/l*5]]:[-340,-200,-60,70].filter(u=>u<b[0]-30).map(u=>[u,b[1]+(b[0]-u)*.07]),S=kelSpl([...e,b,...q],8);let k=e.length*8;while(k<S.length-9&&kelSD(S[k][0],S[k][1])>12)k++;KPL.CL.push(S.slice(0,k+1));return S.slice(k);});KPL.ES=kelSpl(Z.E,6);KPL.RG=[...KPL.DS,...[...KPL.SS].reverse()];KPL.TP=[...KPL.ES,[1300,-486],[1300,1182]];
  for(const p of[KPL.DS,...KPL.CS,...KPL.CL,...KFZ.ST.map(p=>kelSpl(p,6))])st(A,p,22);st(B,KPL.ES,30);Object.assign(KPL,{G,U0,V0,NU,NV,A,B,I});kfGrid(st,KPL);
  for(let j=0;j<NV;j++){const v=V0+j*G,X=[],P=KPL.RG;for(let i=0,k=P.length-1;i<P.length;k=i++)if((P[i][1]>v)!==(P[k][1]>v))X.push((P[k][0]-P[i][0])*(v-P[i][1])/(P[k][1]-P[i][1])+P[i][0]);X.sort((a,b)=>a-b);for(let q=0;q+1<X.length;q+=2)for(let i=Math.max(0,Math.ceil((X[q]-U0)/G));i<=Math.min(NU-1,Math.floor((X[q+1]-U0)/G));i++)I[i*NV+j]=1;}
  // 盛り土を道が抜ける所（切り通し）：場所・道の向き
  KPL.GT=[[Z.N,KPL.ES],[Z.E1,KPL.ES],[Z.S1,KPL.ES],[KFZ.D,KPL.E1],[KFZ.D,KPL.E2]].map(([p,E],gi)=>{const P=gi?kelSpl(p,8):kelSpl([...p,[28,1290]],8);let b=null,m=1e9;for(let i=1;i+1<P.length;i++){const d=kpDP(E,P[i][0],P[i][1])[0];if(d<m){m=d;b=i;}}const a=P[b-1],c=P[b+1],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return{u:P[b][0],v:P[b][1],x:(c[0]-a[0])/l,z:(c[1]-a[1])/l,P};});
  return KPL;}
const kpAt=(T,u,v)=>{const K=KPL,x=(u-K.U0)/K.G,y=(v-K.V0)/K.G,i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=K.NU-1||j>=K.NV-1)return 99;const a=x-i,b=y-j,q=i*K.NV+j;return(T[q]*(1-a)+T[q+K.NV]*a)*(1-b)+(T[q+1]*(1-a)+T[q+K.NV+1]*a)*b;};
const kpPan=(u,v)=>{const K=kpGrid(),i=Math.round((u-K.U0)/K.G),j=Math.round((v-K.V0)/K.G);return i>=0&&j>=0&&i<K.NU&&j<K.NV&&K.I[i*K.NV+j]===1;}; // 塩田の範囲の中か
const kpCD=(u,v)=>{kpGrid();return kpAt(KPL.A,u,v);},kpED=(u,v)=>{kpGrid();return kpAt(KPL.B,u,v);};
// 切り通しの真ん中の線からの横のへだたり
const kpGap=(u,v)=>{let m=1e9;for(const g of kpGrid().GT){if(Math.hypot(u-g.u,v-g.v)>70)continue;m=Math.min(m,kpDP(g.P,u,v)[0]);}return m;};
const kpBankH=(u,v)=>KPZ.hb*clamp((KPZ.ec+KPZ.er-kpED(u,v))/KPZ.er,0,1),kpBank=(u,v)=>{const h=kpBankH(u,v);return h?h*smooth01((kpGap(u,v)-KPZ.cw-3)/6):0;}; // 地面は石積みの壁の少し奥から盛り上げる（粗い地面の角が壁を突き抜けるため）。壁ぎわの見た目は kelTownG の面でうめる
// 地面の高さへの足し引き：sd＝岸からの距離、W＝水面
function kpGround(u,v,sd,h,W){if(u<-640||u>1768||v<-720||v>3416)return h;const Z=KPZ;
  h=kfGround(u,v,sd,h,W);if(sd>0&&(sd<900&&u<320&&u>-560&&v<1260||kpED(u,v)<29)){const r=Math.hypot(u-Z.C[0],v-Z.C[1]);if(r<175)h+=(W+Z.PY-h)*(1-smooth01((r-Z.RO-6)/62));h+=kpBank(u,v);}
  if(sd<60){if(sd<0&&kpPan(u,v))h=Math.max(h,W-.3);const d=kpCD(u,v);if(d<16){const w=6.4,c=W+Z.ch-Math.max(0,d-w)*.62;if(c>h)h=c;}}
  return h;}
// 塩田の通行路の高さ（通行路でない所は -1e9）。川の口を横切る所で、川に掘られて沈まないように（js/river.js から聞く）
function kpDike(x,z){if(!SKL.c||SKL.W==null)return -1e9;const[u,v]=kelL(x,z);if(u<150||u>1720||v<-720||v>2630||kelSD(u,v)>60)return -1e9;const d=kpCD(u,v);return d<16?SKL.W+KPZ.ch-Math.max(0,d-6.4)*.62:-1e9;}
// 荒野の岩と残骸を置かない所：街の中・盛り土・塩田・通行路のわき（m＝岩の半径）
function kpKeep(x,z,m){if(!SKL.c||SKL.W==null||Math.hypot(x-SKL.c.x,z-SKL.c.z)>3900)return false;const[u,v]=kelL(x,z);return u<1300&&kelTown(u,v)>0||kpPan(u,v)||kfIn(u,v)||kpCD(u,v)<m+10||kpED(u,v)<Math.min(29,m+20);}
// ---- 道の網 ----
const KNT={pal:{a:'#cbb994',b:'#dac9a6',walk:'#cfc0a0',curb:'#e8dcc2',rise:'#a99a7c',skirt:'#a4926f',plain:1},W:p=>{const w=kelW(p[0],0,p[1]);return[w[0],w[2]];}};
const KSN={W:KNT.W};
const kpNear=(u,v)=>Math.hypot(u-522,v-567)>130&&kelSD(u,v)>33&&kelRidge(u,v)<9&&kpED(u,v)>24&&kpIn(kpGrid().TP,u,v);
KSN.src=add=>{const K=kpGrid();add(10,K.DS,{main:1,rad:1,ramp:2});K.CS.forEach((p,i)=>{const L=KPZ.CW[i][0],b=i===4||i===7?0:i===3||i===2?1:1;add(10,p,{main:1,ramp:b});});for(const p of KFZ.ST)add(8,kfExt(kelSpl([...p].reverse(),6),1),{main:1,ramp:1});};
KNT.src=add=>{const Z=KPZ,C=Z.C,P=(a,r)=>[C[0]+Math.cos(a*Math.PI/180)*r,C[1]+Math.sin(a*Math.PI/180)*r];
  const WL=kelSpl(Z.W,6),wN=(u,v)=>{const e=kpDP(WL,u,v),i=Math.min(WL.length-2,Math.floor(e[1])),t=e[1]-i,a=WL[i],b=WL[i+1],x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,l=Math.hypot(x-u,y-v)||1;return[e[0],x+(x-u)/l*3,y+(y-v)/l*3,y>v];}; // いちばん近い赤い線の道の点（3m 先まで）
  const cut=(w,p,o)=>{const sh=o.sh;let q=[],was=false;const end=()=>{if(q.length>4)add(w,q,o);q=[];};for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;if(sh){/* 赤い線の道のそばへ来たら、並んで走らず、まっすぐ突き当たる（二重の道にしない） */const e=x>100?wN(x,y):[99],nw=e[0]<46;if(nw&&!was){if(q.length)q.push([e[1],e[2]]);end();}else if(!nw&&was)q.push([e[1],e[2]]);was=nw;if(nw)continue;}else if(!kpNear(x,y)&&kelSD(x,y)>3&&x>90&&kpED(x,y)>24){const e=wN(x,y);if(e[0]<48&&e[3]||e[0]<5){q.push([x,y]);continue;}}
      if(kpNear(x,y))q.push([x,y]);else end();}}end();},ring=(r,a0,a1)=>{const o=[];for(let a=a0;a<=a1+.01;a+=(a1-a0)/Math.ceil((a1-a0)*r/57.3/5))o.push(P(a,r));return o;};
  for(const[p,w]of[[Z.N,10],[Z.E1,14],[Z.S1,14],[Z.W,10]])add(w,kelSpl([...p].reverse(),6),{main:1,rad:1,ramp:1}); // はしは外の側
  add(8,ring(Z.RI,0,360),{main:1});add(8,ring(Z.RO,0,360),{main:1});
  // 盛り土の内側の道と、岸の道（どの通りも、このどちらかに突き当たる）
  {const q=[],E=K0();for(let i=0;i<E.length;i++){const a=E[Math.max(0,i-1)],b=E[Math.min(E.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;q.push([E[i][0]-(b[1]-a[1])/l*-27*-1,E[i][1]+(b[0]-a[0])/l*-27*-1]);}while(q.length>9&&q[0][0]>8)q.shift();/* 北への道より西は、北西の角から塩田へ出る道が兼ねる */for(let k=0;k<6;k++)for(let i=1;i+1<q.length;i++)q[i]=[(q[i-1][0]+q[i][0]*2+q[i+1][0])/4,(q[i-1][1]+q[i][1]*2+q[i+1][1])/4];cut(7,q,{main:1});}
  for(const p of kpShore())cut(7,p,{main:1,sh:1});for(const p of kpGrid().CL){const q=stSample([...p].reverse(),3,1);let k=1;while(k<q.length&&(q[k][0]>(p===KPL.CL[KPL.CL.length-1]?-5:60)||kpED(q[k][0],q[k][1])>22))k++;add(10,q.slice(0,k),{main:1,ramp:1});} // 通行路から、街をまっすぐ横切って盛り土の内側の道まで
  for(const[r,a,b]of[[178,0,360],[252,0,360],[330,0,360],[410,128,352],[490,150,352],[570,296,352],[650,300,352]])cut(6,ring(r,a,b),{h:1});
  for(const[a,r0]of[[18,104],[0,252],[37,252],[93,104],[108,252],[123,104],[140,252],[185,104],[171,252],[199,252],[-51,104],[-83,104],[-115,104],[-35,252],[-67,252],[-99,252],[-131,252]]){const nn=a>90&&a<125||a===37,p=[];for(let r=r0;r<=(nn?330:a===-35||a===-51?760:560);r+=4)p.push(P(a,r));cut(6,p,{});}
  const nu=v=>{for(let i=0;i+1<Z.N.length;i++)if(Z.N[i+1][1]>=v){const t=(v-Z.N[i][1])/(Z.N[i+1][1]-Z.N[i][1]);return Z.N[i][0]+(Z.N[i+1][0]-Z.N[i][0])*t;}return 0;};
  for(const[a,o]of[[93,-88],[108,-176],[123,-262],[61,88]]){const s=P(a,330),p=[];for(let v=s[1];v<1160;v+=4){const t=smooth01((v-s[1])/110);p.push([s[0]+(nu(v)+o-s[0])*t,v]);}cut(6,p,{});}
  for(const v of[566,736,990,1066]){const p=[];for(let u=-330;u<420;u+=4)p.push([u,v+(u-nu(v))*-.07]);cut(6,p,{h:1});}};
const K0=()=>kpGrid().ES;
// 岸から38m内側の線（いちばん長い1本ずつ）をなめらかにして、岸の道にする
function kpShore(){if(KPL.SH)return KPL.SH;const S=12,U0=-60,V0=-520,NU=68,NV=146,F=[];for(let i=0;i<NU;i++){F.push([]);for(let j=0;j<NV;j++)F[i].push(kelSD(U0+i*S,V0+j*S)-38);}
  const E=new Map(),k2=p=>p[0].toFixed(1)+','+p[1].toFixed(1),ln=(a,b)=>{for(const[x,y]of[[a,b],[b,a]]){const k=k2(x);(E.get(k)||E.set(k,[]).get(k)).push(y);}},ip=(a,b,fa,fb)=>{const t=fa/(fa-fb);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
  for(let i=0;i+1<NU;i++)for(let j=0;j+1<NV;j++){const Q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],p=Q.map(([a,b])=>[U0+a*S,V0+b*S]),f=Q.map(([a,b])=>F[a][b]);for(const[a,b,c]of[[0,1,2],[0,2,3]]){const X=[];for(const[s,t]of[[a,b],[b,c],[c,a]])if((f[s]>0)!==(f[t]>0))X.push(s<t?ip(p[s],p[t],f[s],f[t]):ip(p[t],p[s],f[t],f[s]));if(X.length===2)ln(X[0],X[1]);}}
  const seen=new Set(),O=[],go=(k0,p0)=>{const o=[p0];let k=k0;seen.add(k);for(;;){const n=(E.get(k)||[]).find(q=>!seen.has(k2(q)));if(!n)break;o.push(n);k=k2(n);seen.add(k);}return o;};
  const sp=k=>k.split(',').map(Number);for(const[k,l]of E)if(l.length===1&&!seen.has(k))O.push(go(k,sp(k)));for(const k of E.keys())if(!seen.has(k)){const o=go(k,sp(k));if(o.length>8)o.push(o[0]);O.push(o);}
  return KPL.SH=O.filter(o=>o.length>14).map(o=>{const L=[o[0]];for(const p of o){const l=L[L.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>9)L.push(p);}for(let k=0;k<14;k++){const q=L.map(p=>p.slice());for(let i=1;i+1<q.length;i++)L[i]=[(q[i-1][0]+q[i][0]*2+q[i+1][0])/4,(q[i-1][1]+q[i][1]*2+q[i+1][1])/4];}return L;});}
const kpNet=()=>lhUse(KNT,lhNet),kpSalt=()=>lhUse(KSN,lhNet);
/* 道と家の表（2mのます）：1＝道とそのわき、2＝家や市場 */
function kpMask(){if(KPL.M)return KPL;const U=-560,V=-520,NU=680,NV=960,M=new Uint8Array(NU*NV);KPL.mu=U;KPL.mv=V;KPL.mn=NV;KPL.mm=NU;KPL.M=M;const st=(P,r)=>{for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;for(let i=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-U)/2));i<=Math.min(NU-1,Math.ceil((Math.max(a[0],b[0])+r-U)/2));i++)for(let j=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-V)/2));j<=Math.min(NV-1,Math.ceil((Math.max(a[1],b[1])+r-V)/2));j++){const u=U+i*2-a[0],v=V+j*2-a[1],t=clamp((u*dx+v*dz)/L,0,1);if(Math.hypot(u-dx*t,v-dz*t)<r)M[i*NV+j]=1;}}};
  for(const q of kpNet())st(q.p,q.w/2+2.2);for(const p of KPL.CS)st(p,8);lhUse(KNT,()=>{for(const j of lhMesh().J){const P=j.L.flatMap(l=>l.O);for(let i=0;i<P.length;i++)st([j.c,P[i]],1.6);}});return KPL;}
const kpM=(u,v)=>{const K=kpMask(),i=Math.round((u-K.mu)/2),j=Math.round((v-K.mv)/2);return i<0||j<0||i>=K.mm||j>=K.mn?0:K.M[i*K.mn+j];};
const kpRect=(u,v,an,d,w,f)=>{const c=Math.cos(an),s=Math.sin(an),n=Math.ceil(d/2),m=Math.ceil(w/2);for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=(i/n-.5)*d,b=(j/m-.5)*w;if(f(u+a*c-b*s,v+a*s+b*c))return true;}return false;};
const kpPut=(u,v,an,d,w)=>{const K=kpMask();kpRect(u,v,an,d,w,(x,y)=>{const i=Math.round((x-K.mu)/2),j=Math.round((y-K.mv)/2);if(i>=0&&j>=0&&i<K.mm&&j<K.mn)K.M[i*K.mn+j]=2;});};
/* 家：道のわきに並べて道を向かせ、残った街区の中を小さな家でうめる */
function* kpHousesG(R,add){kpMask();const M=lhUse(KNT,lhMesh),Z=KPZ,ok=(u,v)=>!kpM(u,v)&&kpED(u,v)>21&&kelSD(u,v)>17&&Math.hypot(u-Z.C[0],v-Z.C[1])>112&&Math.hypot(u-560,v+205)>34&&kelRidge(u,v)<7&&kpIn(KPL.TP,u,v)&&Math.hypot(u-522,v-567)>110;
  const put=function*(u,v,an,d,w,h,k){if(kpRect(u,v,an,d+.6,w+.6,(x,y)=>!ok(x,y)))return false;if(!(yield*add(u,v,d,w,an,h,KHC[Math.floor(R()*4)],k)))return false;kpPut(u,v,an,d,w);return true;};
  for(const S of[...M.S].sort((a,b)=>b.w-a.w)){let L=[0];for(let i=1;i<S.p.length;i++)L.push(L[i-1]+Math.hypot(S.p[i][0]-S.p[i-1][0],S.p[i][1]-S.p[i-1][1]));const len=L[L.length-1],at=d=>{let i=0;while(i+2<L.length&&L[i+1]<d)i++;const t=clamp((d-L[i])/(L[i+1]-L[i]||1),0,1),f=(a,b)=>a+(b-a)*t;return[f(S.p[i][0],S.p[i+1][0]),f(S.p[i][1],S.p[i+1][1]),f(S.n[i][0],S.n[i+1][0]),f(S.n[i][1],S.n[i+1][1])];};
    for(const s of[-1,1])for(let d=1+R()*3;d<len-2;){yield;const big=S.w>10?R()<.55:S.w>6?R()<.25:R()<.08,[kt,dp,w,kh]=kelPick(R,big),q=at(Math.min(len,d+w/2)),o=S.w/2+S.sw+1.4+dp/2+R()*.8,u=q[0]+q[2]*s*o,v=q[1]+q[3]*s*o,an=Math.atan2(-q[3]*s,-q[2]*s);
      if(R()<.05){d+=5+R()*6;continue;}if(yield*put(u,v,an,dp,w,kh,kt))d+=w+.9+(R()<.16?2.5+R()*3:R()*.7);else d+=2.5;}}
  const N=kpNet();for(let ps=0;ps<2;ps++)for(let v=-480;v<1160;v+=5)for(let u=-440;u<700;u+=5){yield;const x=u+(R()-.5)*4,y=v+(R()-.5)*4,r=R(),a=R(),b=R(),h=R();if(!ok(x,y)||r<.3||fbm(x/70,y/70,2453,2)>.42)continue;let m=1e9,an=0;for(const q of N){if(q.w<6)continue;const e=kpDP(q.p,x,y);if(e[0]<m){m=e[0];const i=Math.min(q.p.length-2,Math.floor(e[1]));an=Math.atan2(q.p[i+1][1]-q.p[i][1],q.p[i+1][0]-q.p[i][0]);}}an+=Math.PI/2*Math.floor(a*4);const[kt,kd,kw,kh]=kelPick(R,h>.8);yield*put(x,y,an,kd,kw,kh,kt);}}
/* ---- 塩田のます：どこも同じ大きさ（32×25m。作者の指示 2026-12-27「塩田の細かさは一定にする」）。通行路で囲まれた区画ごとに、外の土手に沿った向きのます目を敷き、通行路にかかる所は切り分ける ---- */
function* kpPansG(){if(KPL.PN)return KPL.PN;const K=kpGrid(),D=KPL.DS,O=[],G=8,U0=0,V0=-640,NU=210,NV=410,C=new Int16Array(NU*NV).fill(0);
  // 通行路と岸で囲まれた区画の番号
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){if(j%64===0)yield;const u=U0+i*G,v=V0+j*G;C[i*NV+j]=kpPan(u,v)&&kpCD(u,v)>5.7&&kelSD(u,v)<4?-1:0;}let id=0;const Z=[null];for(let q=0;q<C.length;q++){if(C[q]!==-1)continue;id++;const z={n:0,u:0,v:0,c:[]},st=[q];C[q]=id;while(st.length){const c=st.pop(),i=Math.floor(c/NV),j=c%NV;z.n++;z.u+=U0+i*G;z.v+=V0+j*G;z.c.push([U0+i*G,V0+j*G]);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=NU||y>=NV)continue;const e=x*NV+y;if(C[e]===-1){C[e]=id;st.push(e);}}}Z.push(z);yield;}
  KPL.cells=id;const cid=(u,v)=>{const i=Math.round((u-U0)/G),j=Math.round((v-V0)/G);let r=0,m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=i+a,y=j+b;if(x<0||y<0||x>=NU||y>=NV)continue;const e=C[x*NV+y],d=a*a+b*b;if(e>0&&d<m){m=d;r=e;}}return r;};
  const R=rng(6411),LN=[...KPL.CS,D],PU=32,PV=25;
  const cross=(q,L)=>{const X=[];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of q){a0=Math.min(a0,p[0]);a1=Math.max(a1,p[0]);b0=Math.min(b0,p[1]);b1=Math.max(b1,p[1]);}for(let k=0;k+1<L.length;k++){const c=L[k],d=L[k+1];if(Math.max(c[0],d[0])<a0||Math.min(c[0],d[0])>a1||Math.max(c[1],d[1])<b0||Math.min(c[1],d[1])>b1)continue;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],z=r[0]*s[1]-r[1]*s[0];if(Math.abs(z)<1e-9)continue;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/z,w=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/z;if(t>=0&&t<1&&w>=0&&w<1)X.push([i,t,[a[0]+r[0]*t,a[1]+r[1]*t]]);}}return X;};
  for(let n=1;n<=id;n++){const z=Z[n];if(z.n<4)continue;const cu=z.u/z.n,cv=z.v/z.n,e=Math.min(D.length-2,Math.floor(kpDP(D,cu,cv)[1])),a=D[Math.max(0,e-6)],b=D[Math.min(D.length-1,e+7)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/l,s=(b[1]-a[1])/l,tn=R(),W=(x,y)=>[cu+x*c-y*s,cv+x*s+y*c];
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of z.c){const x=(p[0]-cu)*c+(p[1]-cv)*s,y=-(p[0]-cu)*s+(p[1]-cv)*c;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    for(let i=Math.floor(x0/PU)-1;i<=Math.ceil(x1/PU);i++)for(let j=Math.floor(y0/PV)-1;j<=Math.ceil(y1/PV);j++){yield;let L=[[W(i*PU,j*PV),W((i+1)*PU,j*PV),W((i+1)*PU,(j+1)*PV),W(i*PU,(j+1)*PV)]];const m0=W((i+.5)*PU,(j+.5)*PV);if(kelSD(m0[0],m0[1])>32)continue;
      for(const g of LN){const nx=[];for(const q of L){const X=cross(q,g);if(X.length!==2||X[0][0]===X[1][0]){nx.push(q);continue;}const[x,y]=X[0][0]<X[1][0]?X:[X[1],X[0]];nx.push([x[2],...q.slice(x[0]+1,y[0]+1),y[2]],[y[2],...q.slice(y[0]+1),...q.slice(0,x[0]+1),x[2]]);}L=nx;}
      for(const q of L){let A=0;for(let k=0;k<q.length;k++){const p=q[k],r=q[(k+1)%q.length];A+=p[0]*r[1]-r[0]*p[1];}if(Math.abs(A)<150)continue;const m=[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length];if(cid(m[0],m[1])!==n)continue;const sd=kelSD(m[0],m[1]);if(q.every(p=>kelSD(p[0],p[1])>7)&&sd>7)continue;
        const f=Math.max(0,-sd),off=f/(f+kpDP(D,m[0],m[1])[0]+1);O.push({q,m,k:clamp((1-off)*.72+(tn-.5)*.42+(R()-.5)*.24+.06,0,1),r:R(),id:n,an:Math.atan2(s,c)});}}}
  return KPL.PN=O;}
// ケルのまわりの地面の色。種類ごとに色がぱっと変わると、遠くの粗い地面で境が四角い段に見えるので、少しずつ混ぜる。[色, 砂, 岩, ひび, 塩, 効きめ]
/* 白い塩の浜の濃さ（作者の指示 2026-12-30「塩湖は岸まで白い塩の浜にする」）。水ぎわから幅およそ60〜150mで、まだらに砂へ混ざる。まわりが塩の原の所は、塩の原まで切れ目なく白くつなぐ（前は湖と塩の原の間に、橙の砂の帯が600mの所まであった）。街の中と北の水田では水ぎわだけ */
function kelBeach(u,v,sd){if(sd<0||sd>640)return 0;const n=fbm(u/170,v/170,2501,3),m=fbm(u/31,v/31,2503,2),w=kelW(u,0,v),fl=smooth01((bioW(w[0],w[2]).salt-.05)/.3)*(1-smooth01((sd-430-n*160)/200));let b=Math.max(fl,1-smooth01((sd-62-n*110-m*26)/62));if(b<=0)return 0;if(Math.abs(u)<1600&&v>-1800&&v<2300)b*=1-smooth01((kelRidge(u,v)-5)/16);/* 街のわきの赤い丘は白くしない */if(u<1300&&v>-900&&v<3500){if(v<1300)b*=1-kelTown(u,v);if(v>1130&&kfIn(u,v))b*=1-smooth01((sd-8)/14);}return b;}
// 塩の浜の濃さ、世界の座標（街の形の粗い地面を、まわりの地面と同じ色の決め方にする。js/land.js）
const kelBeachW=(x,z)=>{const l=kelL(x,z),du=l[0]-SLZ.LU,dv=l[1]-SLZ.LV;return du*du+dv*dv<4.2e7?kelBeach(l[0],l[1],kelSD(l[0],l[1])):0;};
function kpSoil(x,z,t){if(!SKL.c||SKL.W==null||!(t<4||t===SURF_DSOFT||t===SURF_BIO.dune||t===SURF_BIO.rock||t===SURF_BIO.crack||t===SURF_BIO.salt))return null;const D=Math.hypot(x-SKL.c.x,z-SKL.c.z),SC=[244,241,232];if(D>4600){const l=kelL(x,z),du=l[0]-SLZ.LU,dv=l[1]-SLZ.LV;if(du*du+dv*dv>4.2e7||kelIsl(l[0],l[1])<40)return null;const b=kelBeach(l[0],l[1],kelSD(l[0],l[1]));return b?[SC,0,.95,0,.8,b]:null;}
  const[u,v]=kelL(x,z),sd=kelSDw(x,z);if(kelIsl(u,v)<40)return null;const k=1-smooth01((D-3500)/1100),n=fbm(x/210,z/210,2497,3),w=bioW(x,z),m=(a,b,q)=>lerp3(a,b,clamp(q,0,1));
  const near=Math.max(1-smooth01((sd-120+n*260)/620),1-smooth01((D-950+n*420)/850)),rg=Math.abs(u)<1600&&v>-1800&&v<2300?smooth01((kelRidge(u,v)-4)/26):0,sh=1-smooth01((sd-25+n*40)/110);
  let c=[190,152,108];c=m(c,[226,184,118],w.dune);c=m(c,[168,108,74],w.rock);c=m(c,[188,166,134],w.crack);c=m(c,[236,226,206],w.salt);c=m(c,m([212,184,142],[226,208,172],.5+n*1.6),near*.92);c=m(c,[176,120,84],rg*.85);c=m(c,[230,206,160],sh);const fd=v>1130&&kfIn(u,v)?smooth01((sd-8)/20)*smooth01((kpED(u,v)-12)/6):0;if(fd)c=m(c,[150,134,86],.85*fd);const bd=1-smooth01((kpED(u,v)-17)/7);if(bd)c=m(c,[196,162,116],bd);
  const O=[c,lerp(Math.max(w.dune,.18),.3+.3*sh,near),lerp(w.rock,.8*rg,near),w.crack*(1-near*.8)*(1-fd)*(1-bd),w.salt*(1-near*.7)*(1-rg)*(1-fd)*(1-bd),k],b=kelBeach(u,v,sd);if(b){const e=[SC,0,.95,0,.8];O[0]=lerp3(c,SC,b);for(let i=1;i<5;i++)O[i]=lerp(O[i],e[i],b);O[5]=Math.max(k,b);}return O;}
