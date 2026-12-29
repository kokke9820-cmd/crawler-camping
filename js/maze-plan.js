/* ================= 迷路の街の配置の表（2026-12-29） =================
   作者の指示「輪の城壁部分をそのまま上に伸ばして不揃いな塔にする。壁の構造を精査してズレや重なりがないように直し、街の中の道を精査しズレや重なり、おかしな形がないように修整する。住宅も修整して手直しする」。
   街の座標は js/pic-towns.js の頭と同じ [p,q]（真ん中 0,0、門は q のマイナスの側）。
   ・壁は点と点を結ぶ表（MZW）1つ。曲がり角とつなぎ目には必ず太い柱（MZN0 の点）を立て、壁の端をその中へ入れる → すき間も二重もできない
   ・外壁は、4つの塔と門の所で切り、端を塔の中へ入れる（塔と外壁を重ねない）
   ・道は js/lume-plan.js の道の網。塀を道が横切る所は、道の表から計算して口を開ける（口と道がずれない）
   ・家は道に正面を向けて並べ、家・道・塀・塔との重なりを調べてから置く
   形（js/maze-wall.js・js/maze-gate.js・js/maze-tower.js）・当たり・道の面が、同じ表を使う */
const MZ={TH:12,WH:40,GW:10,GH:21,H:null,
  // 輪の城壁を伸ばした塔：[p, q, 外の半径, 高さ, 種]
  T:[[-178,288,60,152,1],[-70,353,35,206,2],[178,295,63,118,3],[73,355,33,171,4]],
  PZ:[0,238,31]/* 奥の広場の輪の道 */};
const mzRE=a=>400*(1+.04*Math.cos(2*a)+.02*Math.sin(5*a+1)),mzRW=a=>mzRE(a)-7,mzOut=(p,q)=>{const a=Math.atan2(q,p),r=mzRW(a);return[Math.cos(a)*r,Math.sin(a)*r];};
// 塀の点。o＝外壁の上、t＝塔の番号（端を塔の中へ入れる）
const MZN0=(()=>{const N={A1:[-34,-206],A2:[-140,-160],A3:[-234,-122],A4:[-248,-28],A5:[-306,44],A6:[-300,134],B1:[34,-206],B2:[146,-158],B3:[232,-122],B4:[304,-52],B5:[320,44],B6:[292,134],Ax:[-35,-288],Ay:[-166,-243],Bx:[35,-290],By:[171,-245]};
  for(const[k,p,q]of[['a0',-37,-370],['a2',-196,-322],['a3',-330,-192],['a5',-396,60],['a6',-372,150],['b0',37,-370],['b2',196,-330],['b3',288,-250],['b4',392,-90],['b5',396,60],['b6',374,150]])N[k]=[...mzOut(p,q),'o'];
  for(const[k,a,i]of[['tA','A6',0],['tB','B6',2]]){const t=MZ.T[i],n=N[a],l=Math.hypot(t[0]-n[0],t[1]-n[1]),e=(l-t[2]+9)/l;N[k]=[n[0]+(t[0]-n[0])*e,n[1]+(t[1]-n[1])*e,'t'];}
  // つなぎ目を、相手の塀の線の上へそろえる
  const on=(k,a,b)=>{const p=N[k],A=N[a],B=N[b],x=B[0]-A[0],y=B[1]-A[1],t=((p[0]-A[0])*x+(p[1]-A[1])*y)/(x*x+y*y);N[k]=[A[0]+x*t,A[1]+y*t];};on('Ax','a0','A1');on('Bx','b0','B1');on('Ay','A2','a2');on('By','B2','b2');return N;})();
// 塀：[点, 点, 高さ, 上の厚み]
const MZW=[['A1','A2',26,8],['A2','A3',28,8],['A3','A4',25,8],['A4','A5',29,8],['A5','A6',26,8],['A6','tA',31,8],['B1','B2',27,8],['B2','B3',25,8],['B3','B4',29,8],['B4','B5',26,8],['B5','B6',28,8],['B6','tB',30,8],
  ['a0','Ax',22,6.4],['Ax','A1',24,6.4],['b0','Bx',23,6.4],['Bx','B1',22,6.4],['A2','Ay',22,6.4],['Ay','a2',20,6.4],['B2','By',21,6.4],['By','b2',23,6.4],['A3','a3',21,6.4],['A5','a5',23,6.4],['A6','a6',19,6],['B3','b3',22,6.4],['B4','b4',20,6.4],['B5','b5',22,6.4],['B6','b6',19,6],['Ax','Ay',16,5.4],['Bx','By',17,5.4]];
/* ---- 道 ---- */
const mzCr=(P,cl,st)=>{const n=P.length,o=[],N=cl?n:n-1;for(let k=0;k<N;k++){const a=P[cl?(k+n-1)%n:Math.max(0,k-1)],b=P[k],c=P[(k+1)%n],d=P[cl?(k+2)%n:Math.min(n-1,k+2)],m=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/(st||3)));for(let s=0;s<m;s++){const t=s/m;o.push([0,1].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t)));}}o.push((cl?P[0]:P[n-1]).slice());return o;};
// 中心の街を囲む道
const MZRG=mzCr([[-62,-170],[-136,-138],[-212,-106],[-228,-68],[-229,-22],[-264,20],[-284,60],[-281,124],[-249,170],[-206,207],[-152,205],[-104,232],[-58,291],[0,304],[60,294],[104,234],[152,208],[206,208],[240,178],[272,126],[298,48],[286,-40],[255,-73],[214,-104],[140,-138],[64,-170],[0,-176]],1,3);
const mzIn=(p,q,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>q)!==(P[j][1]>q)&&p<(P[j][0]-P[i][0])*(q-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
// ます目をゆるく曲げる（まっすぐな格子に見せない。つながり方は変わらない）
const mzWp=(s,t)=>[s+6*Math.sin(t/56+.6)+2.5*Math.sin(s/40+t/31),t+7*Math.sin(s/92+.5)+2*Math.sin(s/37+1)];
const MZTR=[-140,-109,-78,-47,-16,15,46,77,108,139,170];
const MZNT={pal:{a:'#a8977a',b:'#bca985',walk:'#b4a283',curb:'#cbb994',rise:'#8f7f63',skirt:'#877759',plain:1},W:p=>picW(MZ.H,p[0],p[1])};
MZNT.src=add=>{const clip=(w,L,o)=>{let p=[];const end=()=>{if(p.length>2)add(w,p,o);p=[];};for(let i=0;i<L.length;i++){const v=L[i],k=mzIn(v[0],v[1],MZRG);if(k){if(!p.length&&i)p.push(L[i-1]);p.push(v);}else if(p.length){p.push(v);end();}}end();};
  // 門からの大通り
  {const p=[],q1=MZ.PZ[1]-MZ.PZ[2]+1;for(let q=-404;q<q1;q+=3)p.push([mzWp(0,q)[0]*smooth01((q+196)/60)*smooth01((q1-q)/50),q]);p.push([0,q1]);add(10,p,{main:1,rad:1,ramp:1});}
  add(7,MZRG,{main:1});
  {const[x,y,r]=MZ.PZ;add(7,Array.from({length:61},(_,i)=>[x+Math.cos(.7+i/60*6.28318531)*r,y+Math.sin(.7+i/60*6.28318531)*r]),{main:1});add(6,mzCr([[0,y+r-1],[0,306]]),{});for(const s of[-1,1])add(6,mzCr([[s*(r-1),y],[s*66,y+1],[s*106,y-5]]),{});}
  // 中心の街の通り：横の通りと、段ごとに互いちがいの縦の通り
  for(const t of MZTR){const L=[];for(let s=-330;s<=330;s+=3)L.push(mzWp(s,t));clip(4.8,L,{});}
  for(const s0 of[-104,104]){const L=[];for(let t=-200;t<=260;t+=3)L.push(mzWp(s0,t));clip(6,L,{});}
  for(let k=-1;k<MZTR.length;k++){const t0=k<0?-190:MZTR[k],t1=k+1<MZTR.length?MZTR[k+1]:262;for(const s of[-262,-208,-154,-52,52,154,208,262]){const x=s+((k&1)?13:-13)*(Math.abs(s)<60?1.2:1);if(k===MZTR.length-1&&Math.abs(s)<60)continue;const L=[];for(let t=t0-1.6;t<=t1+1.6;t+=Math.min(3,Math.max(.8,t1+1.6-t)))L.push(mzWp(x,t));clip(4.6,L,{});}}
  // まわりの区画の道：左右とも、門の通りから塀の口を抜けて、奥で中心の街へつながる
  add(6,mzCr([[2,-322],[-36,-321],[-96,-311],[-150,-297],[-181,-287],[-222,-266],[-262,-222],[-286,-178],[-304,-148],[-328,-100],[-340,-38],[-346,18],[-350,52],[-347,98],[-336,143],[-318,184],[-288,203],[-262,182],[-246,168]]),{main:1});
  add(6,mzCr([[-2,-322],[36,-321],[96,-313],[150,-300],[186,-288],[214,-270],[232,-238],[262,-196],[298,-176],[324,-130],[342,-70],[352,-30],[360,20],[362,52],[354,98],[334,143],[312,186],[280,206],[256,190],[234,173]]),{main:1});
  add(5,mzCr([[3,-262],[-35,-260],[-92,-242],[-154,-207],[-210,-205],[-240,-198],[-284,-199]]),{});/* 枝の先は、相手の道を少し越えるまで伸ばす（届かないと行き止まりとして省かれる。越えた分は消える） */add(5,mzCr([[-2,-246],[35,-246],[96,-234],[160,-209],[206,-208],[234,-201],[264,-217]]),{});
  add(5,mzCr([[-174,-121],[-187,-141],[-208,-174],[-211,-211]]),{});add(5,mzCr([[-262,18],[-277,7],[-308,-16],[-344,-30]]),{});add(5,mzCr([[256,-72],[269,-86],[298,-112],[330,-120]]),{});add(5,mzCr([[180,-119],[190,-140],[204,-172],[208,-210]]),{});};
const mzNet=()=>lhUse(MZNT,lhNet);
/* ---- 外壁：門と塔で切った弧 [始まりの角, 終わりの角]（角は門から反時計回り） ---- */
function mzArcs(){if(MZ.AR)return MZ.AR;const G=-Math.PI/2,e=(MZ.GW+13)/mzRW(G),C=[];for(const[x,y,r]of MZ.T){const a0=Math.atan2(y,x),d=(a,s)=>{let l=0,h=.4;for(let i=0;i<24;i++){const m=(l+h)/2,b=a+s*m,w=mzRW(b);if(Math.hypot(Math.cos(b)*w-x,Math.sin(b)*w-y)<r-9)l=m;else h=m;}return a+s*l;};C.push([d(a0,-1),d(a0,1)]);}C.sort((a,b)=>a[0]-b[0]);const A=[];let s=G+e;for(const c of C){A.push([s,c[0]]);s=c[1];}A.push([s,G+6.28318531-e]);return MZ.AR=A;}
/* ---- 塀の口：道の表と塀の交わり ---- [塀に沿った長さ, 半分の幅, 高さ] */
function mzHoles(){if(MZ.HO)return MZ.HO;const net=mzNet();return MZ.HO=MZW.map(([a,b])=>{const A=MZN0[a],B=MZN0[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]),O=[];for(const q of net)for(let i=0;i+1<q.p.length;i++){const c=q.p[i],d=q.p[i+1],r=[B[0]-A[0],B[1]-A[1]],s=[d[0]-c[0],d[1]-c[1]],k=r[0]*s[1]-r[1]*s[0];if(Math.abs(k)<1e-6)continue;const t=((c[0]-A[0])*s[1]-(c[1]-A[1])*s[0])/k,u=((c[0]-A[0])*r[1]-(c[1]-A[1])*r[0])/k;if(t<0||t>1||u<0||u>=1)continue;const sn=Math.abs(k)/L/Math.hypot(...s);if(!O.some(o=>Math.abs(o[0]-t*L)<4))O.push([t*L,(q.w/2+1.45+1.5)/Math.max(.5,sn),q.w>5.5?9.5:8]);}return O.sort((x,y)=>x[0]-y[0]);});}
/* ---- 家と当たり ---- */
function mzPlan(H,R){MZ.H=H;MZ.HO=null;MZNT.NET=MZNT.NM=MZNT.NE=null;const net=mzNet(),M=lhUse(MZNT,lhMesh),B=H.B,rr=(a,b)=>a+(b-a)*R(),HO=mzHoles();
  // 重なりを速く調べるための、ます目
  const S=16,ky=(x,y)=>Math.floor(x/S)*4099+Math.floor(y/S),RD=new Map(),HG=new Map(),put=(m,k,v)=>{const l=m.get(k);l?l.push(v):m.set(k,[v]);},near=(m,x,y,n)=>{const o=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const l=m.get(ky(x+i*S,y+j*S));if(l)o.push(...l);}return o;};
  for(const q of net)for(let i=0;i+1<q.p.length;i++){const a=q.p[i],b=q.p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6)),v=[[a,b],q.w/2+1.45];let l=null;/* 長いまっすぐな区間は、通るます全部に入れる（真ん中だけだと、塔が道に乗っても気づけなかった） */for(let j=0;j<=n;j++){const k=ky(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n);if(k!==l){put(RD,k,v);l=k;}}}
  const JO=M.J.map(j=>({P:j.L.flatMap(l=>l.O),c:j.c})),JG=new Map();for(const j of JO)put(JG,ky(j.c[0],j.c[1]),j);
  const pts=b=>{const C=ftC(b,0),P=C.slice();for(let i=0;i<4;i++)for(const t of[.25,.5,.75]){const e=C[(i+1)%4];P.push([C[i][0]+(e[0]-C[i][0])*t,C[i][1]+(e[1]-C[i][1])*t]);}return[C,P];};
  const road=(b,m)=>{const[C,P]=pts(b);for(const s of near(RD,b[0],b[1],1))for(const p of P)if(picSeg(s[0],p[0],p[1])<s[1]+m)return true;for(const j of near(JG,b[0],b[1],1)){for(const p of P)if(mzIn(p[0],p[1],j.P))return true;for(const p of j.P)if(mzIn(p[0],p[1],C))return true;}return false;};
  // 塀・外壁・塔からの近さ（家の角で見る）
  const WL=MZW.map(([a,b,h,t])=>[[MZN0[a],MZN0[b]],t/2+3.6]),wall=(b,m)=>{const[,P]=pts(b);for(const p of P){const r=Math.hypot(p[0],p[1]);if(r>mzRE(Math.atan2(p[1],p[0]))-7-MZ.TH/2-7-m)return true;for(const[L,w]of WL)if(picSeg(L,p[0],p[1])<w+m)return true;for(const k in MZN0){const n=MZN0[k];if(!n[2]&&Math.hypot(p[0]-n[0],p[1]-n[1])<13.5+m)return true;}for(const t of MZ.T)if(Math.hypot(p[0]-t[0],p[1]-t[1])<t[2]+9+m)return true;}return false;};
  MZ.road=road;MZ.wall=wall;
  // 細い塔とふくらんだ塔：先に場所を決め、道と塀をよける
  H.SP=[];const spOK=(p,q,r)=>{const b=[p,q,0,r*1.8,r*1.8];return!road(b,.8)&&!wall(b,1)&&H.SP.every(s=>Math.hypot(s[0]-p,s[1]-q)>s[2]+r+2.2);};
  const near0=(p,q,r,h,k)=>{for(let d=0;d<26;d+=1)for(let i=0;i<Math.max(1,d*4);i++){const a=i/Math.max(1,d*4)*6.2832+d,x=p+Math.cos(a)*d,y=q+Math.sin(a)*d;if(spOK(x,y,r)){H.SP.push([x,y,r,h,k]);return;}}};
  {const[x,y,r]=MZ.PZ;H.SP.push([x,y,15,112,9]);}
  for(const[p,q,r,h]of[[-206,-66,8.4,36],[212,-70,10,42],[-228,74,6.6,31],[240,78,6.4,33],[-118,30,7,34]])near0(p,q,r,h,8);
  {const[x,y,r]=MZ.PZ;for(let i=0;i<13;i++){const a=.35+i/13*6.2832,d=r+16+8*Math.sin(i*2.7);near0(x+Math.cos(a)*d*(1+.35*Math.abs(Math.cos(a))),y+Math.sin(a)*d*.95,3.6+1.7*Math.abs(Math.sin(i*1.9)),44+40*Math.abs(Math.sin(i*2.3+1)),i%4);}}
  for(let i=0;i<9;i++){const a=i*2.4,d=70+i*16;near0(Math.cos(a)*d*1.2,20+Math.sin(a)*d*.8,2.8+.9*(i%3)/2,27+9*(i%4),i%4);}
  for(const[p,q]of[[-120,-70],[110,-30],[-60,96],[150,90]])near0(p,q,5.4,21,7);/* 水の塔（地下からくみ上げた水を配る。形は js/mazeo-well.js） */
  const sp=(b,m)=>H.SP.some(s=>ftCir(b,s[0],s[1],s[2]*1.12+m));
  const ok=b=>!near(HG,b[0],b[1],1).some(q=>ftHit(q,b,.5))&&!road(b,.3)&&!wall(b,.8)&&!sp(b,1);
  // 1本の道の片側に、家を並べる
  const row=(s,sd,pass)=>{const P=s.p,D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=D[D.length-1],at=d=>{let i=0;while(i+2<P.length&&D[i+1]<d)i++;const t=clamp((d-D[i])/(D[i+1]-D[i]||1),0,1);return[0,1].map(k=>P[i][k]+(P[i+1][k]-P[i][k])*t).concat([0,1].map(k=>s.n[i][k]+(s.n[i+1][k]-s.n[i][k])*t));};
    const of=s.w/2+s.sw+.55;let n=0;for(let d=-6+R()*2;d<L+4;){const c0=at(clamp(d+4,0,L)),inn=mzIn(c0[0],c0[1],MZRG),w=pass?rr(5.6,7):inn?rr(7,10.6):rr(8,12),dp=pass?rr(6.2,7.4):rr(8.6,10.4),e=at(clamp(d+w/2,0,L)),ov=d+w/2-clamp(d+w/2,0,L),nx=e[2]*sd,ny=e[3]*sd,tx=-e[3],ty=e[2],g=of+dp/2,b=[e[0]+nx*g-tx*-ov*0+(ov?(-ty*0):0),e[1]+ny*g,Math.atan2(-ny,-nx),dp,w];
      if(ov){const i=ov>0?P.length-1:0,j=ov>0?i-1:1,l=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])||1;b[0]+=(P[i][0]-P[j][0])/l*Math.abs(ov);b[1]+=(P[i][1]-P[j][1])/l*Math.abs(ov);}
      if(!ok(b)){d+=1;continue;}if(!pass&&R()<(inn?.02:.12)){d+=w*.6;continue;}
      const h=R(),z=Math.hypot(b[0],b[1]-200),fl=inn?(h<.1?1:h<.46?2:h<.84?3:h<.95?4:5)+(z<90&&h>.5?1:0):h<.42?1:h<.9?2:3;b.push(Math.min(5,fl),R(),'maz');B.push(b);put(HG,ky(b[0],b[1]),b);d+=w+(++n%7===0?1.9:.5);}};
  const SS=[...M.S].sort((a,b)=>b.w-a.w);for(const pass of[0,1])for(const s of SS)for(const sd of[-1,1])row(s,sd,pass);
  // 庭：家も道もない所の木と暮らしの物
  H.YD=[];for(let t=0;t<3600&&H.YD.length<230;t++){const a=rr(0,6.2832),r=Math.sqrt(R())*385,b=[Math.cos(a)*r,Math.sin(a)*r,0,2.4,2.4];if(r>mzRE(a)-30||road(b,.5)||wall(b,.6)||sp(b,1)||near(HG,b[0],b[1],1).some(q=>ftHit(q,b,1))||H.YD.some(q=>Math.hypot(q[0]-b[0],q[1]-b[1])<6))continue;H.YD.push([b[0],b[1],R(),R()]);}
  // 畑：道に面した家の後ろの空いた所を、褐色の作物でうめる（作者の指示 2026-12-29）。[p,q,向き,奥行き,幅,種]。
  // まず家の背中から壁のほうへ、家と同じ向きに1枚ずつ。残ったすき間は、となりの畑と同じ向きの小さな畑でうめる。家・道・塀・塔・畑どうしは重ねない
  // 数が多いので、開くときには作らず、街を作る段で少しずつ決める（mzYard が呼ぶ）
  H.FD=null;H.fdG=function*(){if(H.FD)return;H.FD=[];const FG=new Map();MZ.FG=FG;const put1=b=>{b.push(R());H.FD.push(b);put(FG,ky(b[0],b[1]),b);},okF=b=>!near(FG,b[0],b[1],1).some(o=>ftHit(o,b,.7))&&!near(HG,b[0],b[1],1).some(o=>ftHit(o,b,.9))&&!road(b,.4)&&!wall(b,-.6)&&!sp(b,.8);
    let cn=0;for(const h of B.slice()){if(cn++%25===0)yield;const c=-Math.cos(h[2]),s=-Math.sin(h[2]);let d=h[3]/2+1;for(let k=0;k<14;k++){let hit=0;for(const[l,w]of[[7.2,h[4]],[7.2,h[4]*.7],[4.6,h[4]*.8],[3.4,h[4]*.6]]){const b=[h[0]+c*(d+l/2),h[1]+s*(d+l/2),h[2],l,w];if(okF(b)){put1(b);d+=l+.8;hit=1;break;}}if(!hit)break;}}
    for(const st of[6.4,3.6])for(let p=-396;p<=396;p+=st*.62){yield;for(let q=-396;q<=330;q+=st*.62){const r=Math.hypot(p,q);if(r>mzRE(Math.atan2(q,p))-19-st/2)continue;let o=null,m=1e9;for(const f of near(FG,p,q,1)){const d=Math.hypot(f[0]-p,f[1]-q);if(d<m){m=d;o=f;}}if(m<st*.62+1||st<5&&m>7)continue;const b=[p,q,o?o[2]:Math.atan2(q,p),st,st];if(near(HG,p,q,0).some(h=>ftCir(h,p,q,st*.5))||!okF(b))continue;put1(b);}}H.YD=H.YD.filter(y=>!near(FG,y[0],y[1],1).some(f=>ftCir(f,y[0],y[1],1.4)));};
  // 確かめ：家どうし・家と道・家と塀の重なりの数（どれも 0 のまま）
  H.CHK={house:B.length,hit:0,road:0,wall:0};B.forEach((b,i)=>{for(const q of near(HG,b[0],b[1],1))if(q!==b&&ftHit(b,q,0))H.CHK.hit++;if(road(b,0))H.CHK.road++;if(wall(b,0))H.CHK.wall++;});
  // 当たり
  for(const[a0,a1]of mzArcs()){const n=Math.ceil((a1-a0)*400/9);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,r=mzRW(a);picCol(H,Math.cos(a)*r,Math.sin(a)*r,MZ.TH/2+3.4);}}for(const s of[-1,1])for(const y of[-8,0,8])picCol(H,s*(MZ.GW+7.6),-mzRW(-Math.PI/2)+y,7);
  MZW.forEach(([a,b,h,t],k)=>{const A=MZN0[a],B2=MZN0[b],L=Math.hypot(B2[0]-A[0],B2[1]-A[1]);for(let d=0;d<=L;d+=5){const r=t/2+2.2,o=HO[k].find(o=>Math.abs(o[0]-d)<o[1]+r);if(o)continue;picCol(H,A[0]+(B2[0]-A[0])*d/L,A[1]+(B2[1]-A[1])*d/L,r);}for(const o of HO[k])for(const s of[-1,1]){const d=o[0]+s*(o[1]+2.4);picCol(H,A[0]+(B2[0]-A[0])*d/L,A[1]+(B2[1]-A[1])*d/L,2.4);}});
  for(const k in MZN0)if(!MZN0[k][2])picCol(H,MZN0[k][0],MZN0[k][1],10.5);for(const[x,y,r]of MZ.T)picCol(H,x,y,r+4);for(const s of H.SP)picCol(H,s[0],s[1],s[2]*1.15);}
