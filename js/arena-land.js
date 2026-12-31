'use strict';
/* ==== 戦闘試験の4つの戦場：地面と、通れる所（作者の了承 2026-12-31「下書きの通りで作ってください」） ====
   ・遺跡の立ち並ぶ荒野・街並み・山岳地帯・川を挟んだ岩場。配置と寸法は、作者に見せた下書きの地図のとおり。u＝横、v＝縦（下が＋）。勢力1が下、勢力2が上
   ・地面の高さと色は、場所を選んだときに2.5mごとの表（LND.T）に計算しておき、間を補って返す。毎コマ計算すると重いため
   ・建物・岩・壁は「当たる形」の一覧 LND.C。1mごとの表 LND.S に、その所の物の上の高さを写しておき、弾と見通しはこの表だけを見る。家が何百軒あっても重さは変わらない
   ・急な斜面・深い水・物のある所は「通れない所」。LND.cl＝いちばん近い通れない所までの距離、LND.td＝斜面と水だけで見た距離（中に入ると−）
   ・橋：LND.br。通る高さは橋の面、描く地面は川の底
   形は js/arena-land-form.js、車両の進み方は js/arena-path.js。八角形と縦長（js/arena.js・arena-field.js）は、前のまま */
const LND={on:false,k:'',T:null,S:null,cl:null,td:null,C:[],G:new Map(),br:null,mesh:null,wat:null,city:null,img:{},ap:null};
/* ---------- 下書きと同じ模様と曲線 ---------- */
const lnH=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+s*1274126177|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
const lnV=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return(lnH(a,b,s)*(1-u)+lnH(a+1,b,s)*u)*(1-v)+(lnH(a,b+1,s)*(1-u)+lnH(a+1,b+1,s)*u)*v;};
const lnF=(x,y,s,o)=>{o=o||4;let a=0,k=.5,t=0;for(let i=0;i<o;i++){a+=lnV(x,y,s+i)*k;t+=k;x*=2.03;y*=2.03;k*=.5;}return a/t;};
const lnS=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},lnM=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const lnD=(x,y,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy))),e=x-a[0]-dx*t,f=y-a[1]-dy*t,q=e*e+f*f;if(q<m)m=q;}return Math.sqrt(m);};
const lnP=(P,n)=>{n=n||10;const O=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);O.push([q(0),q(1)]);}}O.push(P[P.length-1]);return O;};
/* ---------- 4つの場所 ----------
   W・H＝横と縦の半分 m／st＝始まりの線（真ん中から m）／gun＝「射撃主体」が取る距離／hf＝高さ／cf＝色 */
const LNDD={
ruin:{n:'遺跡の立ち並ぶ荒野',s:'遺跡の荒野',W:280,H:350,st:300,gun:[70,130],mk(){const Z=this;
  Z.hf=(x,y)=>{const e=Math.max(Math.abs(x)-280,Math.abs(y)-350),r=Math.hypot(x,y),q=lnF(x/95+3,y/70,3)*16*lnS(60,170,r)+Math.sin(x*.05+y*.11+lnF(x/50,y/50,9)*6)*.8,p=Math.hypot(x-150,y+120),p2=Math.hypot(x+150,y-120);return q-9*(1-lnS(38,62,p))-9*(1-lnS(38,62,p2))+22*lnS(-34,-4,e)*(.6+.6*lnF(x/40,y/40,5))+5*(1-lnS(62,96,r));};
  const A=lnP([[-60,340],[-90,230],[-85,130],[-88,20],[-70,-110],[-95,-230],[-40,-340]]),B=lnP([[60,340],[95,230],[70,110],[90,-10],[85,-130],[90,-230],[40,-340]]);
  Z.cf=(x,y,h,s)=>{let c=lnM([206,166,116],[228,192,142],lnF(x/30,y/30,21));const d=Math.min(lnD(x,y,A),lnD(x,y,B));c=lnM(c,[184,140,94],.42*(1-lnS(4,9,d)));return lnM(c,[176,128,88],lnS(.35,.8,s)*.6);};}},
town:{n:'街並み',s:'街並み',W:280,H:350,st:306,gun:[40,90],mk(){const Z=this,main=lnP([[-14,350],[-14,250],[4,130],[0,60]]),m2=lnP([[0,-60],[-4,-130],[14,-250],[14,-350]]);
  Z.R=[[main,26],[m2,26],[lnP([[-280,8],[-150,0],[-60,0]]),24],[lnP([[60,0],[150,0],[280,-8]]),24],[lnP([[-150,300],[-140,170],[-150,0],[-140,-170],[-150,-300]]),20],[lnP([[150,300],[140,170],[150,0],[140,-170],[150,-300]]),20],[lnP([[-150,-300],[0,-292],[150,-300]]),20],[lnP([[-150,300],[0,292],[150,300]]),20],[lnP([[-280,-150],[-140,-150],[0,-146],[140,-150],[280,-150]]),14],[lnP([[-280,150],[-140,150],[0,146],[140,150],[280,150]]),14],[lnP([[-245,-330],[-250,0],[-245,330]]),14],[lnP([[245,-330],[250,0],[245,330]]),14]];
  Z.dr=(x,y)=>{let m=Math.hypot(x,y)-66;for(const[P,w]of Z.R)m=Math.min(m,lnD(x,y,P)-w/2);return m;};
  Z.hf=(x,y)=>lnF(x/80,y/80,31)*5+16*lnS(-14,8,Math.max(Math.abs(x)-280,Math.abs(y)-350));
  Z.cf=(x,y,h,s)=>{const d=Z.dr(x,y),r=Math.hypot(x,y);let c=lnM(lnM([176,138,96],[192,154,110],lnF(x/14,y/14,41)),lnM([214,180,134],[226,196,150],lnF(x/9,y/9,43)),1-lnS(-1.5,2.5,d));if(r<66)c=lnM(c,[206,176,136],lnS(66,62,r)*.8);if(Math.abs(r-63)<1.6)c=[150,120,88];return lnM(c,[168,122,84],lnS(.35,.8,s)*.6);};}},
mt:{n:'山岳地帯',s:'山岳地帯',W:280,H:450,st:404,gun:[90,170],mk(){const Z=this,L=Z.L=lnP([[-10,400],[-120,310],[-185,190],[-150,70],[-190,-60],[-150,-200],[-60,-310],[0,-400]]),Rr=Z.Q=lnP([[0,400],[60,310],[150,200],[190,60],[150,-70],[185,-190],[120,-310],[10,-400]]),P=lnP([[-150,70],[-80,48],[-34,14],[34,-14],[80,-48],[150,-70]]),A=lnP([[-185,190],[-110,206],[-60,170],[-20,150]]),B=lnP([[185,-190],[110,-206],[60,-170],[20,-150]]);
  Z.hf=(x,y)=>{const rg=lnF(x/120+7,y/140,51),e=Math.max(Math.abs(x)-280,Math.abs(y)-450),d=Math.min(lnD(x,y,L),lnD(x,y,Rr)),r=1-Math.abs(lnF(x/75,y/75,61,4)*2-1);let h=(34+rg*62+r*26)*lnS(16,82,d)+26*lnS(-60,0,e);const dp=lnD(x,y,P),ph=34*lnS(150,40,Math.abs(x));h=ph*(1-lnS(11,36,dp))+h*lnS(11,36,dp);
    for(const[Q,cx,cy]of[[A,-8,150],[B,8,-150]]){const q=lnD(x,y,Q),v=44*lnS(180,30,Math.abs(x));h=v*(1-lnS(9,28,q))+h*lnS(9,28,q);const c=Math.hypot((x-cx)/1.25,y-cy);h=44*(1-lnS(34,52,c))+h*lnS(34,52,c);}
    return h*lnS(75,125,Math.min(Math.hypot(x,y-400),Math.hypot(x,y+400)))+lnF(x/18,y/18,71)*3;};
  Z.cf=(x,y,h,s)=>{let c=lnM([206,162,110],[170,112,76],lnS(5,55,h));c=lnM(c,[206,178,146],lnS(75,118,h));const b=lnF(x/60,h/5,81,2);c=lnM(c,[128,84,62],lnS(.7,1.7,s)*.75);const d=Math.min(lnD(x,y,L),lnD(x,y,Rr)),e=Math.min(lnD(x,y,P),lnD(x,y,A),lnD(x,y,B));c=lnM(c,[226,190,138],.5*Math.max(1-lnS(5,8,d),1-lnS(4,7,e)));return c.map(v=>v*(.9+.2*b));};}},
river:{n:'川を挟んだ岩場',s:'川の岩場',W:280,H:450,st:404,gun:[100,180],water:-.4,mk(){const Z=this,V=Z.V=lnP([[-420,110],[-300,70],[-210,48],[-120,6],[-40,-14],[40,14],[120,-6],[210,-48],[300,-70],[420,-110]]),dv=Z.dv=(x,y)=>lnD(x,y,V),FD=Z.FD=[[-186,40],[186,-40]],T=Z.K=[[-190,205,62,48],[195,215,54,60],[190,-205,62,48],[-195,-215,54,60],[-58,215,30,28],[58,-215,30,28]];Z.RT=[1,-1].map(s=>lnP([[-60*s,350*s],[-118*s,270*s],[-112*s,160*s],[-186*s,110*s],[-186*s,40*s],[-176*s,-40*s],[-112*s,-140*s],[-118*s,-250*s],[-60*s,-350*s]]));const RB=[[[0,360],[0,60]],[[0,-60],[0,-360]]];
  const wt=Z.wt=x=>38+8*Math.sin(x*.03),ht=(x,y)=>{const d=dv(x,y),w=wt(x),e=Math.max(Math.abs(x)-280,Math.abs(y)-450);let f=0;for(const[a,b]of FD)f=Math.max(f,1-lnS(34,66,Math.hypot(x-a,(y-b)*.55)));let bk=9+lnF(x/60,y/60,91)*9;for(const[a,b,r,q]of T){const k=Math.hypot((x-a)/r,(y-b)/q);if(k<1.6)bk+=26*(1-lnS(.82,1.06,k+(lnF(x/24,y/24,95)-.5)*.55))*(.8+.35*lnF(x/30,y/30,97));}
    bk+=30*lnS(-30,2,Math.abs(x)-280)+20*lnS(-24,2,Math.abs(y)-450);const c=lnS(w-2,w+12+f*62,d);return -6+f*4.6+(bk+6-f*4.6)*c;};
  // 橋の両はしの岸は、橋の面と同じ高さにならす
  const y0=Z.by=(ht(0,64)+ht(0,-64)+ht(0,78)+ht(0,-78))/4;Z.hf=(x,y)=>{const h=ht(x,y),a=Math.abs(x),b=Math.abs(y);if(a>40||b>112||b<44)return h;const k=(1-lnS(15,36,a))*(1-lnS(72,110,b))*lnS(44,54,b);return h+(y0-h)*k;};
  Z.cf=(x,y,h,s)=>{const d=dv(x,y),w=wt(x);if(h<-.2)return lnM([112,96,76],[176,150,110],lnS(-5,-1,h));let c=lnM([202,160,112],[222,184,132],lnF(x/26,y/26,93));c=lnM(c,[150,132,84],(1-lnS(w+6,w+30,d))*.5);if(h<1.2)c=lnM(c,[132,106,78],.7);const e=Math.min(lnD(x,y,Z.RT[0]),lnD(x,y,Z.RT[1]),lnD(x,y,RB[0]),lnD(x,y,RB[1]));if(h>0)c=lnM(c,[230,198,148],.45*(1-lnS(5,8,e)));return lnM(c,[150,104,76],lnS(.5,1.3,s)*.8);};}}};
const LNK=Object.keys(LNDD);
/* ---------- 表を作る ---------- */
const LNS=2.5,LNO=110/* 端の外まで作る幅 m */;
function lndBuild(k){const Z=LNDD[k];if(!Z.hf)Z.mk();const W=Z.W,H=Z.H,x0=-(W+LNO),z0=-(H+LNO),nx=Math.round(-2*x0/LNS)+1,nz=Math.round(-2*z0/LNS)+1,h=new Float32Array(nx*nz),c=new Uint8Array(nx*nz*3),sl=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)h[j*nx+i]=Z.hf(x0+i*LNS,z0+j*LNS);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const o=j*nx+i,a=Math.max(0,i-1),b=Math.min(nx-1,i+1),d=Math.max(0,j-1),e=Math.min(nz-1,j+1),s=sl[o]=Math.hypot((h[j*nx+b]-h[j*nx+a])/((b-a)*LNS),(h[e*nx+i]-h[d*nx+i])/((e-d)*LNS)),q=Z.cf(x0+i*LNS,z0+j*LNS,h[o],s);c[o*3]=q[0];c[o*3+1]=q[1];c[o*3+2]=q[2];}
  LND.T={k,h,c,sl,nx,nz,x0,z0};LND.br=Z.by!=null?{hw:11,hl:58,y:Z.by}:null;}
const lndAt=(A,u,v)=>{const T=LND.T,a=clamp((u-T.x0)/LNS,0,T.nx-1.001),b=clamp((v-T.z0)/LNS,0,T.nz-1.001),i=a|0,j=b|0,f=a-i,g=b-j,o=j*T.nx+i;return(A[o]*(1-f)+A[o+1]*f)*(1-g)+(A[o+T.nx]*(1-f)+A[o+T.nx+1]*f)*g;};
let LNDRAW=false; // 描く地面を作っている間は、橋の面ではなく川の底を返す
const lndH=(u,v)=>{const b=LND.br;if(b&&!LNDRAW&&!TERDRAW&&Math.abs(u)<=b.hw&&Math.abs(v)<=b.hl)return b.y;const h=lndAt(LND.T.h,u,v);return b&&(LNDRAW||TERDRAW)&&Math.abs(u)<b.hw+3&&Math.abs(v)<b.hl+1&&h>b.y-1.2?b.y-1.2:h;/* 描く土は、床板の下に置く */};
/* ---------- 物のある所の表 ---------- C の1つ＝{x,z 世界の場所,h 向き,c,s,l,w 前後と左右の半分,H 高さ,y 足元,rk 1＝岩（上が丸い）} */
function lndBox(u,v,a,l,w,H,y,rk,o){const c=Math.cos(a),s=Math.sin(a),q={am:1,x:TC.loc.x0+ARE.c+u,z:TC.loc.z0+ARE.c+v,h:a,c,s,l,w,H,y:TC.loc.hb+y,rk:!!rk,r:Math.hypot(l,w)*(rk?.75:.95),hl:Math.max(l,w),hw:Math.min(l,w),v:0,vx:0,vz:0,K:{cl:0},u,vv:v,id:0};q.o=q;return Object.assign(q,o);}
function lndRaster(){const Z=LNDD[LND.k],W=Z.W,H=Z.H,n=2*W,S=LND.S=new Float32Array(n*2*H).fill(-1e9);LND.G.clear();LND.C.forEach((q,ix)=>{q.id=ix;const R=Math.hypot(q.l,q.w)*(q.rk?1.05:1)+1,y=q.y-TC.loc.hb;
    for(let j=Math.max(0,Math.floor(q.vv-R+H));j<=Math.min(2*H-1,q.vv+R+H);j++)for(let i=Math.max(0,Math.floor(q.u-R+W));i<=Math.min(n-1,q.u+R+W);i++){const a=i+.5-W-q.u,b=j+.5-H-q.vv,p=(a*q.c+b*q.s)/q.l,t=(b*q.c-a*q.s)/q.w;let h;if(q.rk){const e=(p*p+t*t)/1.1;if(e>=1)continue;h=q.H*Math.min(1,Math.sqrt((1-e)/.8));}else{if(Math.abs(p)>1||Math.abs(t)>1)continue;h=q.H;}const o=j*n+i;if(y+h>S[o])S[o]=y+h;}
    for(let j=Math.floor((q.vv-R)/40);j<=(q.vv+R)/40;j++)for(let i=Math.floor((q.u-R)/40);i<=(q.u+R)/40;i++){const e=i*1000+j;let L=LND.G.get(e);if(!L)LND.G.set(e,L=[]);L.push(q);}});}
// その所の物の上の高さ（試験場の基準から m）。物がなければ −1e9
const lndTop=(u,v)=>{const Z=LNDD[LND.k],i=Math.floor(u+Z.W),j=Math.floor(v+Z.H);return i<0||j<0||i>=2*Z.W||j>=2*Z.H?-1e9:LND.S[j*2*Z.W+i];};
// 近くの物の一覧（重なりなし）
function lndNear(u,v,r){const S=new Set();for(let j=Math.floor((v-r)/40);j<=(v+r)/40;j++)for(let i=Math.floor((u-r)/40);i<=(u+r)/40;i++){const L=LND.G.get(i*1000+j);if(L)for(const q of L)if(Math.hypot(q.u-u,q.vv-v)<r+q.hl)S.add(q);}return S;}
/* ---------- 通れる所 ---------- */
const LNSL=.78/* 通れる急さの上限（約38°） */,LNWD=1.75/* 入れる水の深さ m */;
// 距離の表：B が1の所からの距離 m（近い数で求める）
function lndDist(B){const{nx,nz}=LND.T,D=new Float32Array(nx*nz),a=LNS,b=LNS*1.4142;for(let o=0;o<D.length;o++)D[o]=B[o]?0:1e6;const m=(o,p,w)=>{const v=D[p]+w;if(v<D[o])D[o]=v;};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const o=j*nx+i;if(i)m(o,o-1,a);if(j){m(o,o-nx,a);if(i)m(o,o-nx-1,b);if(i<nx-1)m(o,o-nx+1,b);}}
  for(let j=nz-1;j>=0;j--)for(let i=nx-1;i>=0;i--){const o=j*nx+i;if(i<nx-1)m(o,o+1,a);if(j<nz-1){m(o,o+nx,a);if(i)m(o,o+nx-1,b);if(i<nx-1)m(o,o+nx+1,b);}}return D;}
function lndPass(){const T=LND.T,Z=LNDD[T.k],{nx,nz}=T,N=nx*nz,B=new Uint8Array(N),br=LND.br;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const u=T.x0+i*LNS,v=T.z0+j*LNS,o=j*nx+i;if(br&&Math.abs(u)<br.hw-.5&&Math.abs(v)<=br.hl+3)continue;if(Math.abs(u)>Z.W-7||Math.abs(v)>Z.H-7||T.sl[o]>LNSL||Z.water!=null&&T.h[o]<Z.water-LNWD)B[o]=1;}
  // 始まりから行けない所（山の上の平らな所など）も、通れない所にする
  const D0=lndDist(B),Q=new Int32Array(N),R=new Uint8Array(N);let a=0,b=0;const s0=Math.round((Z.st-T.z0)/LNS)*nx+Math.round(-T.x0/LNS);Q[b++]=s0;R[s0]=1;while(a<b){const o=Q[a++];for(const e of[1,-1,nx,-nx]){const p=o+e;if(!R[p]&&D0[p]>2.6){R[p]=1;Q[b++]=p;}}}
  LND.reach=b/N;for(let o=0;o<N;o++)if(!B[o]&&!R[o]){/* 行ける所のすぐとなりは、残す */let k=0;const i=o%nx,j=(o/nx)|0;for(let y=-1;y<=1&&!k;y++)for(let x=-1;x<=1;x++){const p=(j+y)*nx+i+x;if(i+x>=0&&i+x<nx&&p>=0&&p<N&&R[p]){k=1;break;}}if(!k)B[o]=1;}
  const out=lndDist(B),inn=lndDist(B.map(v=>1-v)),td=LND.td=new Float32Array(N);for(let o=0;o<N;o++)td[o]=B[o]?-inn[o]:out[o];
  const E=B.slice();for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const u=T.x0+i*LNS,v=T.z0+j*LNS;if(lndTop(u,v)>-1e8||lndTop(u+1,v+1)>-1e8||lndTop(u-1,v-1)>-1e8)E[j*nx+i]=1;}LND.cl=lndDist(E);
  // いちばん近い「広さのある、行ける所」の番号
  const F=LND.fr=new Int32Array(N).fill(-1);a=b=0;for(let o=0;o<N;o++)if(LND.cl[o]>=5&&R[o]){F[o]=o;Q[b++]=o;}while(a<b){const o=Q[a++],i=o%nx;for(const e of[1,-1,nx,-nx]){const p=o+e;if(p<0||p>=N||e===1&&i===nx-1||e===-1&&!i||F[p]>=0)continue;F[p]=F[o];Q[b++]=p;}}}
const lndCl=(u,v)=>lndAt(LND.cl,u,v),lndTd=(u,v)=>lndAt(LND.td,u,v);
const lndSnap=(u,v)=>{const T=LND.T,i=clamp(Math.round((u-T.x0)/LNS),0,T.nx-1),j=clamp(Math.round((v-T.z0)/LNS),0,T.nz-1),f=LND.fr[j*T.nx+i];return f<0?[0,0]:[T.x0+(f%T.nx)*LNS,T.z0+((f/T.nx)|0)*LNS];};
/* ---------- 場所を使い始める・やめる ---------- */
function lndUse(k){lndDrop();if(!LNDD[k])return;TC.dk=k;TC.dn=45;/* 下にある粗い地面が突き抜けて見えないように、深く下げる */LND.k=k;lndBuild(k);const Z=LNDD[k];ARF.W=Z.W;ARF.H=Z.H;LND.C=[];LND.on=true;lndForm(k);/* js/arena-land-form.js */lndRaster();lndPass();}
function lndDrop(){TC.dn=0;TC.dk='';LND.on=false;LND.k='';ARF.W=150;ARF.H=500;for(const m of['mesh','wat','ap'])if(LND[m]){freeMesh(LND[m]);LND[m]=null;}if(LND.city){hsFree(LND.city);LND.city=null;}LND.T=LND.S=LND.cl=LND.td=LND.fr=null;LND.C=[];LND.G.clear();LND.br=null;}
/* ---------- つなぐ ---------- */
{const _h=arenaH;arenaH=function(u,v){return LND.on?lndH(u-ARE.c,v-ARE.c):_h(u,v);};
 const _c=arenaCol;arenaCol=function(u,v){if(!LND.on)return _c(u,v);const T=LND.T,c=T.c,a=clamp((u-ARE.c-T.x0)/LNS,0,T.nx-1.001),b=clamp((v-ARE.c-T.z0)/LNS,0,T.nz-1.001),i=a|0,j=b|0,f=a-i,g=b-j,o=(j*T.nx+i)*3,w=T.nx*3,n=.95+.1*vnoise(u*.7,v*.7,3),q=k=>((c[o+k]*(1-f)+c[o+k+3]*f)*(1-g)+(c[o+w+k]*(1-f)+c[o+w+k+3]*f)*g)*n;return[q(0),q(1),q(2)];};
 const _t=tcTile;tcTile=function(){LNDRAW=true;try{return _t.apply(this,arguments);}finally{LNDRAW=false;}};
 const _k=tcKey;tcKey=()=>_k()+(LND.on?LND.k:'');
 const _b=arBounds;arBounds=function(){_b.apply(this,arguments);if(LND.on)TC.out=(u,v)=>Math.abs(u-ARE.c)>LNDD[LND.k].W+85||Math.abs(v-ARE.c)>LNDD[LND.k].H+85;};
 const _a=arBuild;arBuild=function(){return LND.on?lndMesh():_a();};/* 石壁の代わりに、その場所の物の形を1つにまとめて描く */
 const _d=courseDraw;courseDraw=function(WM){_d.apply(this,arguments);if(LND.on&&TC.on&&TC.kind==='arena')lndDraw(WM);};}
/* ---------- 弾と見通し ---------- */
// p から q へ進む線が、物に入る所までの割合（入らなければ 2）
{const _r=amRay;amRay=function(p,q){if(!LND.on)return _r(p,q);const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c,Y=TC.loc.hb,dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.8));for(let i=1;i<=n;i++){const t=i/n;if(lndTop(p[0]+dx*t-X,p[2]+dz*t-Z)>p[1]+dy*t-Y)return t;}return 2;};
 const _a=amAt;amAt=(x,y,z)=>LND.on?lndTop(x-TC.loc.x0-ARE.c,z-TC.loc.z0-ARE.c)>y-TC.loc.hb:_a(x,y,z);const _y=amAny;amAny=()=>LND.on||_y();
 const _w=waLos;waLos=function(own,m,TV,TS,hl){const o=_w.apply(this,arguments);if(!LND.on||!AR.on||o._ln===o.t)return o;o._ln=o.t;const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c,Y=TC.loc.hb,c=TS.y+(TV.H+TV.cl)/2,tp=TS.y+TV.H*.95,dx=TS.x-m[0],dz=TS.z-m[2],d=Math.hypot(dx,dz)||1,n=Math.ceil(d/1.6),a=1.5/d,b=1-Math.max(1.5,(TV.hw||2)*.8)/d;
   for(let i=1;i<n;i++){const t=i/n;if(t<a||t>b)continue;const g=lndTop(m[0]+dx*t-X,m[2]+dz*t-Z)+Y;if(g<-1e8||g<=m[1]+(c-m[1])*t)continue;o.vis=Math.min(o.vis,g>m[1]+(tp-m[1])*t?0:1);if(t>.03&&t<.97)o.need=Math.max(o.need,(g-(m[1]+(c-m[1])*t)+4)/(t*(1-t)));if(!o.top||(g-m[1])/(d*t)>(o.top[1]-m[1])/Math.max(1,Math.hypot(o.top[0]-m[0],o.top[2]-m[2])))o.top=[m[0]+dx*t,g,m[2]+dz*t];}return o;};
 const _s=acSee;acSee=function(a,ha,b,hb){if(!LND.on)return _s(a,ha,b,hb);const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1,n=Math.ceil(d/2),ya=lndH(a[0],a[1])+ha,yb=lndH(b[0],b[1])+hb;for(let i=1;i<n;i++){const t=i/n,x=a[0]+dx*t,z=a[1]+dz*t,y=ya+(yb-ya)*t;if(lndTop(x,z)>y||lndH(x,z)>y)return false;}return true;};}
/* ---------- 体の当たり ---------- 近くの物だけを、動かない箱として入れる */
{const _b=bhStep;bhStep=function(L,dt){if(L===BHB&&AR.on&&LND.on){const S=new Set();for(const b of L.slice()){const u=b.x-TC.loc.x0-ARE.c,v=b.z-TC.loc.z0-ARE.c;for(const q of lndNear(u,v,b.r+(b.el||0)+5))S.add(q);
     const O=b.O;if(b.k!=='c'||O.dead||O.K.gi||!(Math.abs(O.v||0)>.5))continue;/* 生き物は、頭から当たって止まらないように横へすべらせる */for(const c of lndNear(u,v,O.hl+3)){const x=O.x-c.x,z=O.z-c.z,d=aiSd(c,O.x,O.z);if(d>O.hl+1.2)continue;const l=Math.hypot(x,z)||1,f=O.front||1,hx=Math.cos(O.h)*f,hz=Math.sin(O.h)*f;if((hx*x+hz*z)/l>-.2)continue;const g=hx*-z+hz*x>0?1:-1,e=Math.min(10,Math.abs(O.v))*.8*dt;O.x+=-z/l*g*e;O.z+=x/l*g*e;}}
   for(const c of S){const b=bhBox(c,'f',c.x,c.z,c.h,c.l*(c.rk?.92:1),c.w*(c.rk?.92:1),-1e9,c.y+c.H,1e9);b.am=1;L.push(b);}}return _b.apply(this,arguments);};
 // 斜面と深い水へは入れない。入った分だけ、いちばん近い通れる所へ押し戻す
 const _k=arKeep;arKeep=function(O,m){_k.apply(this,arguments);if(!LND.on||O.K&&(O.K.gi||O.K.mk))return;for(let i=0;i<2;i++){const[u,v]=arC(O),d=lndTd(u,v),r=Math.min(O.hw||1,2.4);if(d>=r)return;let x=lndTd(u+2.5,v)-lndTd(u-2.5,v),z=lndTd(u,v+2.5)-lndTd(u,v-2.5),l=Math.hypot(x,z);if(l<.3){const p=lndSnap(u,v);x=p[0]-u;z=p[1]-v;l=Math.hypot(x,z);if(l<.1)return;}const e=Math.min(r-d,3);x=x/l*e;z=z/l*e;O.x+=x;O.z+=z;if(O.ft)for(const f of O.ft){f.p[0]+=x;f.p[2]+=z;}if(O.car&&e>.15)O.v*=.96;}};}
