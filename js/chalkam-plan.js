// ================= チャルカムの街の配置（作者の絵 2026-12-24：青＝広場と広い道、黄＝街路、橙＝漁業の区域と水田） =================
// 場所は全部チャルカムの座標 [u＝湖の方, v＝横]。作者の画面の線を地図に写し取った数字なので、勝手に動かさない。
// ここは「どこに何があるか」だけを決める。形は js/chalkam-town.js と js/chalkam-house.js
const CZA={u:128,v:-345,ru:106,rv:158};/* ドーム下の入口の前の広場（だ円） */
const CZW=17;/* 半島の広い道の、車道の幅の半分 */
// 広い道：[u, 左の線の v, 右の線の v]（青い2本の線）。先で輪になって閉じる
const CZB=[[222,-372,-196],[357,-336,-212],[520,-340,-222],[730,-345,-232],[900,-382,-276],[1082,-422,-328],[1231,-430,-367],[1394,-467,-418],[1500,-512,-456]],CZL={u:1544,v:-487,r:40};
// 街路（黄色の線）：[始めの u, v, 終わりの u, v]。広い道の側から岸の方へ
const CZX=[[1544,-538,1584,-584],[1475,-544,1516,-636],[1415,-556,1414,-616],[1291,-521,1287,-600],[1190,-562,1187,-608],[964,-509,977,-585],[815,-507,809,-584],[684,-508,685,-575],[593,-494,581,-556],[450,-480,440,-560],
  [1582,-450,1620,-430],[1566,-443,1577,-386],[1460,-423,1473,-357],[1332,-423,1356,-289],[1236,-381,1254,-261],[1105,-334,1126,-155],[1019,-269,1045,-171],[879,-228,883,-192],[781,-210,801,-132],[683,-165,740,0],[600,-120,680,40],[510,-43,582,82],[434,-42,491,89],[337,-8,405,128]];
// 水田：[岸の u,v, 沖の u,v] の組。となりどうしの組の間が田になる（橙色の線）
const CZP=[[262,262,806,176],[283,427,833,293],[330,560,868,500],[330,833,1017,760],[293,1067,985,907],[350,1210,992,1050],[407,1453,1133,1240],[457,1640,1157,1360],[640,1880,1393,1600],[900,2160,1404,1700],[1357,2240,1550,1890],[1573,2300,1590,2017],[1660,2240,1673,2073]];
const CZQ=[[806,176],[910,95],[815,-60],[706,10]];/* 半島につながる田 */
const CZ={};
function chzLerp(T,u){if(u<=T[0][0])return T[0].slice(1);for(let i=0;i+1<T.length;i++)if(u<=T[i+1][0]){const a=T[i],b=T[i+1],t=(u-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}return T[T.length-1].slice(1);}
const chzMid=u=>{const e=chzLerp(CZB,u);return(e[0]+e[1])/2;},chzHalf=u=>{const e=chzLerp(CZB,u);return(e[1]-e[0])/2;};
const chzPlaza=(u,v)=>Math.hypot((u-CZA.u)/CZA.ru,(v-CZA.v)/CZA.rv);// 1より小さければ広場の中
const chzGrad=(u,v)=>{const a=chkSD(u+2,v)-chkSD(u-2,v),b=chkSD(u,v+2)-chkSD(u,v-2),l=Math.hypot(a,b)||1;return[a/l,b/l];};// 陸へ向く
function chzSnap(u,v,s){for(let k=0;k<9;k++){const d=chkSD(u,v)-s,g=chzGrad(u,v);u-=g[0]*d*0.9;v-=g[1]*d*0.9;}return[u,v];}
// 岸から s の線（10m のますで切り出してつなぐ）。左の街はずれから半島を回って水田の先まで、v が増える向き
let CZG=null;function chzShore(s,ok,st){const S=10,U0=120,V0=-1420,NU=160,NV=275;if(!CZG||CZG.LR!==CHL.LR){const a=new Float32Array(NU*NV);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)a[i*NV+j]=chkSD(U0+i*S,V0+j*S);CZG={LR:CHL.LR,a};}
  const a=CZG.a,E=new Map(),key=(i,j,h)=>(i*NV+j)*2+h,pt=k=>{const h=k&1,n=k>>1,i=(n/NV)|0,j=n%NV,x=a[n],y=a[h?n+1:n+NV],t=clamp((s-x)/(y-x||1),0,1);return[U0+(i+(h?0:t))*S,V0+(j+(h?t:0))*S];},ln=(p,q)=>{for(const[x,y]of[[p,q],[q,p]]){let l=E.get(x);if(!l)E.set(x,l=[]);l.push(y);}};
  for(let i=0;i+1<NU;i++)for(let j=0;j+1<NV;j++){const b=[a[i*NV+j]>s,a[i*NV+NV+j]>s,a[i*NV+NV+j+1]>s,a[i*NV+j+1]>s],e=[];if(b[0]!==b[1])e.push(key(i,j,0));if(b[1]!==b[2])e.push(key(i+1,j,1));if(b[2]!==b[3])e.push(key(i,j+1,0));if(b[3]!==b[0])e.push(key(i,j,1));for(let k=0;k+1<e.length;k+=2)ln(e[k],e[k+1]);}
  let best=[];const seen=new Set();for(const[k0,l]of E){if(seen.has(k0)||l.length!==1)continue;const o=[];let k=k0,pr=-1;while(k!=null&&!seen.has(k)){seen.add(k);o.push(pt(k));const n=E.get(k).find(x=>x!==pr&&!seen.has(x));pr=k;k=n;}if(o.length>best.length)best=o;}
  if(best[0][1]>best[best.length-1][1])best.reverse();for(let r=0;r<5;r++)for(let i=1;i+1<best.length;i++)best[i]=[(best[i-1][0]+2*best[i][0]+best[i+1][0])/4,(best[i-1][1]+2*best[i][1]+best[i+1][1])/4];
  best=best.filter(ok);let o=stSample(best,st,1);
  /* 上のならしで、出っ張りやくぼみの所の線が岸から最大20mほどずれ、砂が岸壁の外へ出ていた。岸からの距離へ寄せ直す */
  for(let r=0;r<3;r++){o=o.map((p,i)=>i&&i+1<o.length?chzSnap(p[0],p[1],s):p);if(r<2)o=o.map((p,i)=>i&&i+1<o.length?[(o[i-1][0]+2*p[0]+o[i+1][0])/4,(o[i-1][1]+2*p[1]+o[i+1][1])/4]:p);}return stSample(o,st,1);}
function chzSpl(P,st){const o=[];for(let k=0;k+1<P.length;k++){const a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(P.length-1,k+2)],n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));for(let i=0;i<n;i++){const t=i/n,f=e=>0.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t);o.push([f(0),f(1)]);}}o.push(P[P.length-1]);return o;}
// 岸壁の区間なら1（左の街はずれから半島を回って水田の手前まで）
const chzQuay=(u,v)=>u<100?0:smooth01((v+1262)/30)*(u>430?1:1-smooth01((v-222)/26));
// 街の地面：踏み固めた土と石のくずの色（砂のままだと建物が砂丘に置いてあるように見える）
function chzStain(x,z){const c=CHL.c;if(!c||!CHL.LR)return null;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>3.4e6)return null;const[u,v]=chkL(x,z),pen=u>300?-chkPen(u,v)/14:0,e=(1-chzE(u,v))/0.06,k=Math.max(pen,e);if(k<=0)return null;const sd=chkSD(u,v);if(sd<3)return null;const n=fbm(u/34,v/34,917,2),m=fbm(u/9,v/9,919,2);return[lerp3(pen>0?[108,108,104]:[166,152,130],pen>0?[142,140,132]:[192,176,150],clamp(0.5+n*0.9+m*0.5,0,1)),clamp(k,0,1)*clamp((pen>0?0.85:0.72)+n*0.5,0.55,0.95),2,0.92];}
// 街の広がり（1を超えると壁の外）
const chzE=(u,v)=>Math.hypot((u+80)/980,(v-(v>0?20:-10))/1270)+fbm(u/240,v/240,889,2)*0.045;
// 街の計画を1度だけ作る。S＝街路 [{p:線, w:幅, k:種類, n:名}]、PR＝桟橋、Q＝岸壁の線、WL＝街の外との境の壁、GT＝壁の門
function chzPlan(){if(CZ.LR===CHL.LR&&CZ.S)return CZ;CZ.LR=CHL.LR;const S=[],add=(n,k,w,p,o)=>S.push({n,k,w,p,...o});
  // 岸の道：街の左はしから半島を回り、水田の始まりまで
  const q0=chzShore(17,p=>p[1]>-1240&&(p[1]<255||p[0]>420),9);add('quay','stone',10,q0);
  CZ.Q=chzShore(5,p=>p[1]>-1240&&(p[1]<240||p[0]>420),7);
  add('levee','earth',8,chzShore(26,p=>p[1]>250&&p[1]<1240&&p[0]<420,10));
  // 広い道のわきの街路
  for(const[a,b,c,d]of CZX){const m=chzMid(a),sg=b<m?-1:1,tipd=a>1500;let l=Math.hypot(c-a,d-b),x=(c-a)/l,y=(d-b)/l,p=[a,b];
    if(tipd&&a>1540){p=[CZL.u+x*(CZL.r+9),CZL.v+y*(CZL.r+9)];}else for(let k=0;k<200;k++){if(Math.abs(p[1]-chzMid(p[0]))<=CZW+1)break;p=[p[0]-x*2,p[1]-y*2];if((p[1]-chzMid(p[0]))*sg<0)break;}
    const o=[p];for(let k=0;k<120;k++){const g=chzGrad(p[0],p[1]),e=smooth01((70-chkSD(p[0],p[1]))/60)*0.5;x=x*(1-e)-g[0]*e;y=y*(1-e)-g[1]*e;l=Math.hypot(x,y)||1;x/=l;y/=l;p=[p[0]+x*5,p[1]+y*5];o.push(p);if(chkSD(p[0],p[1])<15)break;}
    if(o.length>4)add('cross','stone',8,o,{end:o[o.length-1],sg});}
  // 街の中の大通り：丸屋根のすその環状の道、そこから岸や街道へ下る道
  {const p=[];for(let i=0;i<=90;i++){const t=(i/90-.5)*3.95;p.push([CHD.u+Math.cos(t)*CHD.r*0.82*1.98,CHD.v+Math.sin(t)*CHD.r*1.5*1.98]);}add('ring','stone',9,p);}
  for(const[n,P]of[['west',[[-375,-745],[-160,-800],[60,-850],[178,-880]]],['west2',[[-640,-965],[-600,-1100]]],['wshore',[[150,-640],[215,-690],[250,-760]]],['mid',[[-300,140],[-190,90],[-60,60],[60,30],[150,10],[235,20],[330,-10]]],['east',[[-400,240],[-250,330],[-60,420],[120,480],[262,520]]],['east2',[[-560,430],[-330,640],[-120,800],[60,900],[240,960]]],['up',[[-860,420],[-760,620],[-640,800],[-420,900]]]])add(n,'stone',8,chzSpl(P,12));
  // 街道が広場へ近づくほど広がる舗装
  CZ.S=S;
  // 桟橋：岸壁にそって同じ間かくで並べる。街路の先は大きな桟橋
  {const Q=CZ.Q,PR=[],ends=S.filter(s=>s.end).map(s=>s.end);let acc=20;const try_=(p,len,big)=>{const g=chzGrad(p[0],p[1]),a=Math.atan2(-g[1],-g[0]),e=[p[0]+Math.cos(a)*len,p[1]+Math.sin(a)*len];if(chkSD(e[0],e[1])>-len*0.72)return 0;const s=(q,k)=>[q[0]+Math.cos(q[2])*q[3]*k,q[1]+Math.sin(q[2])*q[3]*k],me=[p[0],p[1],a,len];for(const q of PR)for(const k of[0,.5,1])for(const j of[0,.5,1]){const x=s(q,k),y=s(me,j);if(Math.hypot(x[0]-y[0],x[1]-y[1])<(big||q[4]?34:27))return 0;}PR.push([p[0],p[1],a,len,big?1:0]);return 1;};
    for(const e of ends){const p=chzSnap(e[0],e[1],3);try_(p,86,1);}for(let i=1;i<Q.length;i++){acc+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);if(acc>=36&&try_(chzSnap(Q[i][0],Q[i][1],3),50,0))acc=0;}CZ.PR=PR;}
  // 街と外の境の壁：陸の側だけ。街道と農道の所は門
  {const L=[],G=[];const rd=(u,v)=>{const w=chkW(u,0,v);return Math.min(roadDist(w[0],w[2]),trailDist(w[0],w[2]));};for(let i=0;i<=420;i++){const a=Math.PI*0.3+i/420*Math.PI*1.4;let r=1500;for(;r>300;r-=6){const u=-80+Math.cos(a)*r*0.75,v=Math.sin(a)*r;if(chzE(u,v)<1.03){L.push([u,v]);break;}}}
    for(let r=0;r<6;r++)for(let i=1;i+1<L.length;i++)L[i]=[(L[i-1][0]+2*L[i][0]+L[i+1][0])/4,(L[i-1][1]+2*L[i][1]+L[i+1][1])/4];
    const W=[];let cur=[];
    let ps=[L[0]],rem=0;for(let i=1;i<L.length;i++){let a=L[i-1];const b=L[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(rem+d>=10){const t=(10-rem)/d;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];ps.push(a);d=Math.hypot(b[0]-a[0],b[1]-a[1]);rem=0;}rem+=d;}
    let ing=0;for(const p of ps){const d=rd(p[0],p[1]),ok=chkSD(p[0],p[1])>6&&!(typeof chkCan==='function'&&chkCan(p[0],p[1])&&chkCan(p[0],p[1])[1]<9);if(d<24||!ok){if(cur.length>2)W.push(cur);cur=[];if(ok&&d<24){if(!ing)G.push([p]);else G[G.length-1].push(p);ing=1;}else ing=0;}else{cur.push(p);ing=0;}}if(cur.length>2)W.push(cur);CZ.WL=W;CZ.GT=G.map(g=>{let m=g[0],b=1e9;for(const p of g){const d=rd(p[0],p[1]);if(d<b){b=d;m=p;}}return{p:m,g};});}
  // 近さを調べる表（48mのます）
  const H=new Map();for(const s of S)for(let i=0;i+1<s.p.length;i++){const a=s.p[i],b=s.p[i+1];for(let x=Math.floor((Math.min(a[0],b[0])-40)/48);x<=Math.floor((Math.max(a[0],b[0])+40)/48);x++)for(let y=Math.floor((Math.min(a[1],b[1])-40)/48);y<=Math.floor((Math.max(a[1],b[1])+40)/48);y++){const k=x*4096+y;let l=H.get(k);if(!l)H.set(k,l=[]);l.push([s,a[0],a[1],b[0]-a[0],b[1]-a[1]]);}}
  CZ.H=H;return CZ;}
// いちばん近い街路の「ふちまでの距離」（40m より遠ければ 40）。sk＝数えない街路
function chzSt(u,v,sk){chzPlan();const l=CZ.H.get(Math.floor(u/48)*4096+Math.floor(v/48));let m=40;if(l)for(const s of l){if(s[0]===sk)continue;const t=clamp(((u-s[1])*s[3]+(v-s[2])*s[4])/(s[3]*s[3]+s[4]*s[4]||1),0,1),d=Math.hypot(u-s[1]-s[3]*t,v-s[2]-s[4]*t)-s[0].w/2;if(d<m)m=d;}return m;}
// 広い道の中心から：[横のずれ, 道ぞいの帯の半分の幅]。道の範囲の外は null
function chzBlv(u,v){if(u<200||u>CZL.u+CZL.r+12)return null;return[v-chzMid(u),chzHalf(u)];}
// 広い道のふちまでの距離（車道の外が＋。先の輪も）
function chzBlvD(u,v){let d=1e9;if(u>200&&u<=CZL.u-20)d=Math.abs(v-chzMid(u))-CZW;const r=Math.hypot(u-CZL.u,v-CZL.v);d=Math.min(d,Math.abs(r-CZL.r+8)-12);if(u>205&&u<1520&&d>CZW)d=Math.min(d,Math.abs(v-chzMid(clamp(u,222,1500)))-CZW);return d;}
// 街道が広場の前後で広がる幅の半分（v で決まる）
function chzRoadW(v){const d=Math.max(0,Math.abs(v-CZA.v)-CZA.rv*0.8);return 9+30*Math.pow(1-smooth01(d/360),1.2);}
