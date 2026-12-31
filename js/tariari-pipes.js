// ================= タリアリ：白い建物と街をなじませる（作者の指示 2026-12-24） =================
// 「白い建築物と周囲の街並みとの間は灰色や中間色の建物にして、全体になじませる。配管やパイプも造形して、町全体に一体感を持たせる」
// 1. 白い建物のすぐまわりは灰色の建物（HSTY.talg）、その外は灰みの砂色、さらに外は元の土色へ、だんだん変わる
// 2. 白い建物どうしと、街から崖の護岸までを、支えの上の太い管の束でつなぐ。枝の管が家へ入る
const tpRnd=(x,z,k)=>{const t=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return t-Math.floor(t);};
// いちばん近い白い建物の壁までの遠さ
function talWhiteD(x,z){const[o,t]=talLoc(TAL.c.x+x,TAL.c.z+z);let d=Math.hypot(o,t)-24;for(const b of TWB)d=Math.min(d,Math.hypot(o-b[0],t-b[1])-Math.max(b[2],b[3]));return d;}
const TPC={G:['#f6f6f2','#e2e6ea','#cfd6dc','#f2ece0','#dcdad2'],M:['#efe4d2','#dfd3c0','#f4e8d4','#d2c8b6','#e8d8be']};
// 壁の色：白い建物に近いほど灰色。境目がそろって輪に見えないよう、家ごとにばらつかせる
function talTone(col,D,x,z){const a=tpRnd(x,z,1),b=tpRnd(x,z,2),d=D+(a-.5)*34,p=L=>hx(L[Math.floor(b*L.length)]),C=Array.isArray(col)?col:hx(col);if(d<26)return p(TPC.G);if(d<56)return lerp3(p(TPC.G),p(TPC.M),(d-26)/30);if(d<120)return lerp3(p(TPC.M),C,(d-56)/64);return b<.07?lerp3(p(TPC.M),C,.35):C;}
// 街の家を1軒置く（hsSeat の前に、色と形を選ぶ）。管の通り道と、白い建物に寄り添う灰色の建物の所はあける
function talSeat(c,sty,x,z,an,d,w,h,col,ac,seed,o){const X=x-c.x,Z=z-c.z,D=talWhiteD(X,Z);if(D<15&&!talOnRock(x,z)||talPipeD(X,Z)<6.4)return;const e=tpRnd(X,Z,3),q=D<30?.85:D<60?.45:D<95?.16:.03;
  if(e<q&&sty!=='tal_o'){const g=tpRnd(X,Z,4),k=clamp(1-D/95,0,1);return hsSeat(c,'talg',x,z,an,Math.max(8.5,d),Math.max(8.5,w),Math.min(26,Math.max(h,6.8)*(1+(.25+g*.75)*k)),talTone(col,D-12,X,Z),ac,seed,o);}
  hsSeat(c,sty,x,z,an,d,w,h,talTone(col,D,X,Z),ac,seed,o);}
// 白い建物に寄り添う灰色の建物：白い塔と低い家のあいだの高さ
function* talRing(c,tac){const A=TAL.a0,ca=Math.cos(A),sa=Math.sin(A),R=ttRnd(4421),S=[[0,0,27,27,170]].concat(TWB),P=[];for(const b of S){yield;const r=Math.max(b[2],b[3])+7.5,n=Math.max(5,Math.floor(6.2832*r/11.5)),a0=R()*6;for(let i=0;i<n;i++){const a=a0+i/n*6.2832+(R()-.5)*.12,rr=r+R()*2.5,o=b[0]+Math.cos(a)*rr,t=b[1]+Math.sin(a)*rr,x=ca*o-sa*t,z=sa*o+ca*t,u=R(),v=R(),w=9+R()*3.5,d=9+R()*3,s=R();
    if(talWhiteD(x,z)<5||talOnRock(c.x+x,c.z+z)||talPipeD(x,z)<6.5||P.some(q=>Math.hypot(q[0]-x,q[1]-z)<8.6))continue;P.push([x,z]);hsSeat(c,'talg',c.x+x,c.z+z,A+a,d,w,clamp(7+b[4]*(.08+.3*u*u),8,32),talTone('#d8c8ac',v*26,x,z),tac(),s);}}}

// ---- 管の道筋 ----
// 白い建物を近い順につなぐ線（枝分かれ）と、護岸まで下る線。道筋は [x,z] の並び（街の中心から）
function talPipeRoutes(){if(TAL.PR&&TAL.PR.B===TAL.B)return TAL.PR;const A=TAL.a0,ca=Math.cos(A),sa=Math.sin(A),N=[[0,0,20]].concat(TWB.map(b=>[ca*b[0]-sa*b[1],sa*b[0]+ca*b[1],Math.min(b[2],b[3])*.8])),R=ttRnd(8123),L=[],inn=new Set([0]);
  const jog=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),s=(R()<.5?-1:1)*Math.min(12,l*.16),nx=-dz/l*s,nz=dx/l*s;return l<46?[[a[0],a[1]],[b[0],b[1]]]:[[a[0],a[1]],[a[0]+dx*.3,a[1]+dz*.3],[a[0]+dx*.42+nx,a[1]+dz*.42+nz],[a[0]+dx*.68+nx,a[1]+dz*.68+nz],[a[0]+dx*.8,a[1]+dz*.8],[b[0],b[1]]];};
  while(inn.size<N.length){let m=null,bd=1e9;for(const i of inn)for(let j=0;j<N.length;j++){if(inn.has(j))continue;const d=Math.hypot(N[i][0]-N[j][0],N[i][1]-N[j][1])-N[i][2]-N[j][2];if(d<bd){bd=d;m=[i,j];}}inn.add(m[1]);if(bd>14)L.push({p:jog(N[m[0]],N[m[1]]),k:1});}
  // 護岸へ下る線：広場をよけ、角度をあけて選ぶ
  const K=[];N.map((n,i)=>[talAng(n[0],n[1]),Math.hypot(n[0],n[1]),i]).filter(q=>q[1]>90&&q[0]>TTW.A0+.08&&q[0]<TTW.A1-.08&&Math.abs(Math.sin(q[0]))*TTW.R>TTW.PL+34).sort((a,b)=>b[1]-a[1]).forEach(q=>{if(K.length<4&&K.every(k=>Math.abs(k[0]-q[0])>.24))K.push(q);});
  for(const[a,r,i]of K){const g=talGa()+a,e=q=>[Math.cos(g)*q,Math.sin(g)*q];const s0=R()<.5?-1:1,w=(q,s)=>{const p=e(q);return[p[0]-Math.sin(g)*s,p[1]+Math.cos(g)*s];},P=[[N[i][0],N[i][1]]],n=Math.max(1,Math.round((335-r)/62));for(let j=0;j<n;j++){/* まっすぐな滑り台に見えないよう、ところどころ横へ折る */const q=r+26+(335-r-26)*j/n,z=(335-r-26)/n,s=(j%2?-1:1)*s0*(9+R()*7);P.push(w(q,j?-s*.9:0),w(q+z*.22,s));}P.push(e(340),e(TTW.R+22));L.push({p:P,k:2});}
  // 丘を横に巻く細い管（土色）と、山へ続く街の管。家並み全体を結ぶ
  const at=(a,q)=>{const g=talGa()+a;return[Math.cos(g)*q,Math.sin(g)*q];};for(const[q,a0,a1]of[[148,-1.15,-.1],[205,.12,1.5],[268,-.95,-.42],[272,.4,1.75],[238,1.75,2.7],[212,-2.3,-1.25]]){const n=Math.max(2,Math.round(Math.abs(a1-a0)*q/44)),P=[];for(let i=0;i<=n;i++)P.push(at(a0+(a1-a0)*i/n,q+(i%2?-1:1)*(5+R()*6)));L.push({p:P,k:3});}
  const M=(o,t)=>[ca*o-sa*t,sa*o+ca*t];for(const P of[[[150,60],[205,78],[262,58],[330,82],[395,64],[430,60]],[[210,-150],[262,-128],[325,-146],[390,-118],[455,-138],[520,-120],[560,-160]],[[366,206],[402,176],[440,196],[470,190]]])L.push({p:P.map(q=>M(...q)),k:3});
  return TAL.PR={B:TAL.B,L};}
function talPipeD(x,z){let d=1e9;for(const r of talPipeRoutes().L)for(let i=0;i+1<r.p.length;i++)d=Math.min(d,tlvSeg(x,z,r.p[i],r.p[i+1])[0]+(r.k===3?1.8:0));return d;}
// 通りをあけるために動いた家のうち、管にぶつかる物を外す
function talPipeClear(c){const H=c.HI;if(!H||!H.ok)return;for(const q of H.C.values())for(const[ai,l]of q.L){const a=H.A[ai];if(!/^tal/.test(a.sty))continue;const o=[];for(let i=0;i<l.length;i+=HSI)if(talPipeD(l[i]-c.x,l[i+2]-c.z)>=Math.min(a.d*l[i+4],a.w*l[i+6])/2+.6)for(let k=0;k<HSI;k++)o.push(l[i+k]);if(o.length!==l.length){H.n-=(l.length-o.length)/HSI;q.L.set(ai,new Float32Array(o));}}}
// ---- 管を作る ----
function* talPipes(c,face,efc,ghT){const R=ttRnd(6607),CM=hx('#e4ecf2'),CR=hx('#c48a60'),CG=hx('#a3b0bd'),ST=hx('#6e675f'),DK=hx('#4c4a48');
  const top=(x,z)=>{if(talOnRock(c.x+x,c.z+z)){const[s,l]=talCave(c.x+x,c.z+z);return Math.max(talHillM(Math.hypot(x,z),c.x+x,c.z+z)+2,talRockP(s,l));}return ghT(x,z);};
  const beam=(p,q,w,col)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,u=Math.abs(d[1])>l*.8?[1,0,0]:[0,1,0],a=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],m=Math.hypot(...a)||1,A=a.map(v=>v/m*w),B=[d[1]*A[2]-d[2]*A[1],d[2]*A[0]-d[0]*A[2],d[0]*A[1]-d[1]*A[0]].map(v=>v/l),C=(o,s,t)=>[0,1,2].map(e=>o[e]+A[e]*s+B[e]*t),K=[[-1,-1],[1,-1],[1,1],[-1,1]],r=[0,1,2].map(e=>(p[e]+q[e])/2);for(let i=0;i<4;i++){const s=K[i],t=K[(i+1)%4];face([C(p,...s),C(p,...t),C(q,...t),C(q,...s)],ttMul(col,i%2?.86:1.04),r);}};
  // 点の並びに沿った管。n＝角の数
  const tube=function*(P,r,n,col,fl){const S=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;return d.map(v=>v/l);});let u=null;const F=S.map(d=>{let v=u||(Math.abs(d[1])>.9?[1,0,0]:[0,1,0]);const k=v[0]*d[0]+v[1]*d[1]+v[2]*d[2];v=v.map((q,e)=>q-d[e]*k);const l=Math.hypot(...v)||1;v=v.map(q=>q/l);u=v;return[v,[d[1]*v[2]-d[2]*v[1],d[2]*v[0]-d[0]*v[2],d[0]*v[1]-d[1]*v[0]]];});
    const at=(i,j,k)=>{const a=j/n*6.2832,s=Math.sin(a)*r*k,t=Math.cos(a)*r*k;return[0,1,2].map(e=>P[i][e]+F[i][0][e]*t+F[i][1][e]*s);};let run=0;
    for(let i=0;i+1<P.length;i++){yield;const m=[0,1,2].map(e=>(P[i][e]+P[i+1][e])/2),t=R()<.12?.86:.97+R()*.06;for(let j=0;j<n;j++)face([at(i,j,1),at(i,j+1,1),at(i+1,j+1,1),at(i+1,j,1)],ttMul(col,t),m);
      run+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1],P[i+1][2]-P[i][2]);if(fl&&run>fl&&i+2<P.length){run=0;const q=i+1,D=S[q],W=.28+r*.12,sh=(j,k,s)=>{const p=at(q,j,k);return[0,1,2].map(e=>p[e]+D[e]*s);};for(let j=0;j<n;j++){face([sh(j,1.24,-W),sh(j+1,1.24,-W),sh(j+1,1.24,W),sh(j,1.24,W)],ttMul(col,.72),P[q]);for(const g of[-1,1])face([sh(j,1,g*W),sh(j+1,1,g*W),sh(j+1,1.24,g*W),sh(j,1.24,g*W)],ttMul(col,.82),[0,1,2].map(e=>P[q][e]-D[e]*g*3));}}}};
  /* 通り（作者 2026-12-31「全て直して」）：支えは通りの外に立て、広い通りの上では管を高く持ち上げる。sr＝通りのふちまでの距離（mn＝広い通りだけ） */
  const SL=(yield*stCfg(c)).L,SG=new Map();for(const S of SL)for(let i=1;i<S.p.length;i++){const a=S.p[i-1],b=S.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>40)continue;const q=Math.floor((a[0]+b[0])/64)*100003+Math.floor((a[1]+b[1])/64);let L=SG.get(q);if(!L)SG.set(q,L=[]);L.push([a[0]-c.x,a[1]-c.z,b[0]-c.x,b[1]-c.z,S.w/2,S.main]);}
  const sr=(x,z,mn)=>{let m=99;const u=Math.floor((x+c.x)/32),v=Math.floor((z+c.z)/32);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const g of SG.get((u+i)*100003+v+j)||[])if(!mn||g[5])m=Math.min(m,tlvSeg(x,z,[g[0],g[1]],[g[2],g[3]])[0]-g[4]);return m;};
  for(const{p,k}of talPipeRoutes().L){// 6mごとの点と、地面に沿ってなめらかにした高さ
    const Q=[];for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let j=0;j<n+(i+2===p.length?1:0);j++)Q.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}yield;
    const wall=k===2?Q.findIndex(q=>Math.hypot(q[0],q[1])>TTW.R-1):-1,G=Q.map(q=>{const g=top(q[0],q[1]);return k===2&&Math.hypot(q[0],q[1])>TTW.ST-8?Math.max(g,0):g;}),nq=Q.length;if(wall>0)for(let i=wall;i<nq;i++)G[i]=0;/* 護岸の道は高さ0。その下の地面は低いので、地面に沿わせると管が道の下へもぐる */
    const up=G.map((g,i)=>{let m=-1e9;for(let e=-1;e<=1;e++)m=Math.max(m,G[clamp(i+e,0,nq-1)]);return m+5.2;}),lf=Q.map(q=>sr(q[0],q[1],1)<3.4?4.2:0);for(let i=0;i<nq;i++){let m=0;for(let e=-3;e<=3;e++)m=Math.max(m,lf[clamp(i+e,0,nq-1)]);up[i]+=m;}const Y=up.map((_,i)=>{let s=0,w=0;for(let e=-3;e<=3;e++){const f=4-Math.abs(e);s+=up[clamp(i+e,0,nq-1)]*f;w+=f;}return Math.max(s/w,G[i]+4.4);});
    const dir=Q.map((_,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(nq-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];}),big=k===3?.7:k===2?1.5:1.25,off=(i,s,y)=>[Q[i][0]-dir[i][1]*s,Y[i]+y,Q[i][1]+dir[i][0]*s],fall=k===2?Math.max(-58,ghT(Q[nq-1][0],Q[nq-1][1])-3):0;
    for(const[s,r,n,col,fl]of k===3?[[0,.7,6,CR,10],[1.5,.42,5,CM,14],[-1.3,.34,5,CG,0]]:[[0,big,8,CM,13],[big+1.25,.72,6,CR,9],[-big-.9,.42,5,CG,12]]){const L=Q.map((_,i)=>off(i,s,r-big));if(k===2){/* 護岸の壁の外を下って、斜面に入る */const e=L[nq-1],n0=6;L.pop();for(let j=0;j<=n0;j++)L.push([e[0],e[1]-1.2+(fall-e[1])*j/n0,e[2]]);}(yield*tube(L,r,n,col,fl));}
    // 護岸の壁へ留める腕
    if(k===2){const i=nq-1;for(const y of[-7,-24,-42])if(y>fall+4)for(const s of[-big-.9,big+1.25]){const a=off(i,s,0),b=[a[0]-dir[i][0]*16,y,a[2]-dir[i][1]*16];beam([a[0],y,a[2]],b,.3,ST);}}
    // 支え：約12mごとの門の形の足。すじかい付き
    for(let i0=1;i0<nq-1;i0+=2){yield;const w=big+(k===3?1.3:2.1),ft=i=>i>0&&i<nq-1&&[-w,w].every(s=>{const o=off(i,s,0);return sr(o[0],o[2])>.7;}),i=[i0,i0+1,i0-1].find(ft);if(i===undefined||wall>0&&i>=wall||talWhiteD(Q[i][0],Q[i][1])<0)continue;const A=off(i,-w,-big-.35),B=off(i,w,-big-.35),pv=k===2&&Math.hypot(Q[i][0],Q[i][1])>TTW.IN-3,a=[A[0],(pv?0:top(A[0],A[2])-1.2),A[2]],b=[B[0],(pv?0:top(B[0],B[2])-1.2),B[2]];beam(A,B,.34,ST);beam(a,A,.3,ST);beam(b,B,.3,ST);if(i%4===1&&A[1]-a[1]>3)beam([a[0],a[1]+1.6,a[2]],[B[0],B[1]-.4,B[2]],.15,DK);
      // 弁の箱と、赤い手回しの輪
      if(i%10===5){const m=off(i,0,big),e=1.1;for(const[u,v]of[[1,0],[0,1]])beam([m[0]-u*e*.2,m[1]-.2,m[2]],[m[0]+v*.01,m[1]+1.5,m[2]],.24,DK);for(let j=0;j<8;j++){const t0=j/8*6.2832,t1=(j+1)/8*6.2832;beam([m[0]+Math.cos(t0)*e,m[1]+1.5,m[2]+Math.sin(t0)*e],[m[0]+Math.cos(t1)*e,m[1]+1.5,m[2]+Math.sin(t1)*e],.1,'#a8432e');}beam([m[0]-e,m[1]+1.5,m[2]],[m[0]+e,m[1]+1.5,m[2]],.08,'#a8432e');}
      // 家へ入る枝の管
      if(i%4===3&&talWhiteD(Q[i][0],Q[i][1])>4)for(const g of[-1,1]){if(R()<.25)continue;const s=k===3?g*1.4:g>0?big+1.25:-big-.9,e=g*(8.5+R()*4),r=g>0?.34:.28,P0=off(i,s,0),P1=off(i,e,0),P2=[P1[0],Math.min(P1[1]-1,top(P1[0],P1[2])-1),P1[2]];if(sr(P1[0],P1[2])<.8||sr((P0[0]+P1[0])/2,(P0[2]+P1[2])/2)<.5)continue;/* 通りへは下ろさない */(yield*tube([P0,P1],r,5,g>0?CR:CG,0));(yield*tube([[P1[0],P1[1]+r*.8,P1[2]],P2],r,5,g>0?CR:CG,0));}}}}
