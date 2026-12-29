// 風景の物を浮かせない仕組み（作者の指示 2026-12-19）。ruins.js のすぐ後に読む。
// 1 gsScan＝地面にもほかの部品にもつながっていない部品を探す  2 gsSolve＝いちばん近い面か地面まで寄せる量を出す
// 3 gsApply＝その量を形に当てる（大きな形は GST の表、小さな形はその場で）  4 gsDecal＝貼り付けた板を面にぴったり付ける
const GSQ=50,gsKey=q=>Math.imul(Math.round(q[0]*GSQ),73856093)^Math.imul(Math.round(q[1]*GSQ),19349663)^Math.imul(Math.round(q[2]*GSQ),83492791);
// 整数の鍵→番号の入れ物（Map より速い）
function gsHash(cap){let n=1024;while(n<cap)n*=2;const K=new Int32Array(n*3),V=new Int32Array(n).fill(-1),m=n-1;let used=0;return{at(a,b,c,v){let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))>>>0&m;while(V[h]!==-1&&(K[h*3]!==a||K[h*3+1]!==b||K[h*3+2]!==c))h=(h+1)&m;if(V[h]===-1){if(v===undefined)return-1;if(++used>n*0.8)throw new Error('gsHash');K[h*3]=a;K[h*3+1]=b;K[h*3+2]=c;V[h]=v;return-1;}return V[h];}};}
// 面の上を st おきに歩く
function gsWalk(v,st,fn){for(let t=1;t+1<v.length;t++){const a=v[0],b=v[t],d=v[t+1],m=Math.max(1,Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),Math.hypot(d[0]-b[0],d[1]-b[1],d[2]-b[2]))/st));for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const u=i/m,w=j/m;fn(a[0]+(b[0]-a[0])*u+(d[0]-a[0])*w,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*w,a[2]+(b[2]-a[2])*u+(d[2]-a[2])*w);}}}
function gsScan(F,gnd,o){o=o||{};const c=o.c||0.6,tol=o.tol==null?0.15:o.tol,N=F.length,par=new Int32Array(N),fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;},un=(a,b)=>{a=fd(a);b=fd(b);if(a!==b)par[Math.max(a,b)]=Math.min(a,b);};for(let i=0;i<N;i++)par[i]=i;
  let nv=0;for(const f of F)nv+=f.v.length;const VH=gsHash(nv*2+16);for(let i=0;i<N;i++){if(F[i].gd||F[i].air)continue;for(const q of F[i].v){const e=VH.at(Math.round(q[0]*GSQ),Math.round(q[1]*GSQ),Math.round(q[2]*GSQ),i);if(e>=0)un(e,i);}}
  const pc=new Int32Array(N);for(let i=0;i<N;i++)pc[i]=fd(i);const GM=new Map(),g=(x,z)=>{const a=Math.round(x*2),b=Math.round(z*2),k=a*4194304+b;let v=GM.get(k);if(v===undefined)GM.set(k,v=gnd(a/2,b/2));return v;};
  const pg=new Uint8Array(N),lo=new Float32Array(N).fill(1e9);for(let i=0;i<N;i++){if(F[i].gd||F[i].air)continue;const p=pc[i];for(const q of F[i].v){if(q[1]<lo[p])lo[p]=q[1];if(!pg[p]&&q[1]<g(q[0],q[2])+tol)pg[p]=1;}}
  // 地面に着いていない部品のまわりだけ、つながりを調べる
  const B=8,C8=new Set(),box=(f,fn)=>{let a=1e9,b=1e9,e=1e9,d=-1e9,h=-1e9,k=-1e9;for(const q of f.v){a=Math.min(a,q[0]);d=Math.max(d,q[0]);b=Math.min(b,q[1]);h=Math.max(h,q[1]);e=Math.min(e,q[2]);k=Math.max(k,q[2]);}for(let x=Math.floor((a-c)/B);x<=(d+c)/B;x++)for(let y=Math.floor((b-c)/B);y<=(h+c)/B;y++)for(let z=Math.floor((e-c)/B);z<=(k+c)/B;z++)if(fn((x+8192)*268435456+(y+8192)*16384+z+8192))return true;return false;},near=new Uint8Array(N);
  for(let i=0;i<N;i++)if(!F[i].gd&&!F[i].air&&!pg[pc[i]])box(F[i],k=>{C8.add(k);});let area=0;
  for(let i=0;i<N;i++){const f=F[i];if(f.gd||f.air||(pg[pc[i]]&&!box(f,k=>C8.has(k))))continue;near[i]=1;gsWalk(f.v,c,()=>{area++;});}
  const H=gsHash(Math.min(area*2+64,1<<25)),H2=gsHash(Math.min(area*2+64,1<<25));for(let i=0;i<N;i++)if(near[i]){const id=pc[i];gsWalk(F[i].v,c*0.5,(x,y,z)=>{const a=x/c,b=y/c,d=z/c;let e=H.at(Math.floor(a),Math.floor(b),Math.floor(d),id);if(e>=0&&e!==id)un(e,id);e=H2.at(Math.floor(a+.5),Math.floor(b+.5),Math.floor(d+.5),id);if(e>=0&&e!==id)un(e,id);});}
  const ok=new Uint8Array(N);for(let i=0;i<N;i++)if(!F[i].gd&&!F[i].air&&pg[pc[i]])ok[fd(i)]=1;const M=new Map(),FT=new Map();
  for(let i=0;i<N;i++){const f=F[i];if(f.gd||f.air)continue;const r=fd(i);if(ok[r]){/* 片側だけ地面から浮いた、すその角 */const p=pc[i];if(pg[p]&&!gsWater(f))for(const q of f.v)if(q[1]<lo[p]+0.2){const d=q[1]-g(q[0],q[2]);if(d>(o.foot||0.4)&&d<=GSF&&q[1]-gnd(q[0],q[2])>(o.foot||0.4)){let e=FT.get(p);if(!e)FT.set(p,e={p,d:0,y:lo[p]+0.2});e.d=Math.max(e.d,d);}}continue;}
    let b=M.get(r);if(!b)M.set(r,b={f:[],gap:1e9,n:0});b.f.push(i);for(const q of f.v)b.gap=Math.min(b.gap,q[1]-g(q[0],q[2]));}
  return{fl:[...M.values()],ft:[...FT.values()],pc,near,g};}
// 浮いた部品ごとに、いちばん近い物か地面まで寄せる。mx より遠い物は far に残す（人が見て直す）。近い範囲→広い範囲の2回に分けて探す
function gsSolve(F,gnd,o){o=o||{};const r=gsScan(F,gnd,o),S=2,st=o.st||0.7,isF=new Uint8Array(F.length),key=(a,b,c)=>(a+16384)*4294967296+(b+16384)*65536+c+16384,mv=[];for(const b of r.fl)for(const i of b.f)isF[i]=1;
  for(const b of r.fl){b.s=[];for(const i of b.f)gsWalk(F[i].v,1.2,(x,y,z)=>b.s.push([x,y,z]));if(b.s.length>160)b.s=b.s.filter((_,i)=>i%Math.ceil(b.s.length/160)===0);}
  let L0=r.fl;for(const mx of[3.5,o.mx||14]){if(!L0.length)break;const H=new Map(),need=new Set(),R=Math.ceil(mx/S),c=new Set();for(const b of L0)for(const p of b.s)c.add(key(Math.floor(p[0]/S),Math.floor(p[1]/S),Math.floor(p[2]/S)));
    for(const k of c){const a=Math.floor(k/4294967296),q=Math.floor(k/65536)%65536,z=k%65536;for(let x=-R;x<=R;x++)for(let y=-R;y<=R;y++)for(let w=-R;w<=R;w++)if(x*x+y*y+w*w<=(R+1)*(R+1))need.add((a+x)*4294967296+(q+y)*65536+z+w);}
    const put=(i,m)=>gsWalk(F[i].v,st,(x,y,z)=>{if(m){x+=m[0];y+=m[1];z+=m[2];}const k=key(Math.floor(x/S),Math.floor(y/S),Math.floor(z/S));if(!need.has(k))return;let e=H.get(k);if(!e)H.set(k,e=[]);if(e.length<90)e.push(x,y,z);});
    for(let i=0;i<F.length;i++)if(!F[i].gd&&!F[i].air&&!isF[i])put(i);for(const q of mv)for(const i of q.f)put(i,q.m);
    const find=b=>{let bd=mx,bv=null;for(const p of b.s){const g=p[1]-r.g(p[0],p[2]);if(g>0&&g<bd){bd=g;bv=[0,-g,0];}const a=Math.floor(p[0]/S),q=Math.floor(p[1]/S),z=Math.floor(p[2]/S);for(let w=0;w<=R&&(w-1)*S<bd;w++)for(let x=-w;x<=w;x++)for(let y=-w;y<=w;y++)for(let e=-w;e<=w;e++){if(Math.max(Math.abs(x),Math.abs(y),Math.abs(e))!==w)continue;const L=H.get(key(a+x,q+y,z+e));if(L)for(let i=0;i<L.length;i+=3){const u=L[i]-p[0],v=L[i+1]-p[1],t=L[i+2]-p[2],d=Math.sqrt(u*u+v*v+t*t);if(d<bd){bd=d;bv=[u,v,t];}}}}return bv&&[bd,bv];};
    let W=L0.map(b=>({b,q:find(b)}));L0=[];const step=Math.max(1,Math.ceil(W.length/6));while(W.length){W.sort((a,b)=>(a.q?a.q[0]:1e9)-(b.q?b.q[0]:1e9));const T=W.splice(0,step);let any=0;for(const{b,q}of T){if(!q){L0.push(b);continue;}any=1;const k=(q[0]+0.12)/Math.max(0.01,q[0]),m=q[1].map(v=>Math.round(v*k*20)/20);mv.push({f:b.f,m,d:q[0]});for(const i of b.f)put(i,m);}if(!any){for(const w of W)L0.push(w.b);break;}if(W.length<3000)for(const w of W)w.q=find(w.b);}}
  // 近くに何もない物は、真下の面か地面まで降ろす
  const far=[];for(const b of L0){let bd=1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of b.s){bd=Math.min(bd,p[1]-r.g(p[0],p[2]));x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);}
    for(let i=0;i<F.length;i++){const f=F[i];if(f.gd||f.air||isF[i]||Math.abs(f.n[1])<0.05)continue;let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const q of f.v){a=Math.min(a,q[0]);c=Math.max(c,q[0]);d=Math.min(d,q[2]);e=Math.max(e,q[2]);}if(a>x1||c<x0||d>z1||e<z0)continue;
      for(const p of b.s){if(p[0]<a||p[0]>c||p[2]<d||p[2]>e)continue;let ins=false;const w=f.v;for(let k=0,l=w.length-1;k<w.length;l=k++)if((w[k][2]>p[2])!==(w[l][2]>p[2])&&p[0]<(w[l][0]-w[k][0])*(p[2]-w[k][2])/(w[l][2]-w[k][2])+w[k][0])ins=!ins;if(!ins)continue;const y=w[0][1]-((p[0]-w[0][0])*f.n[0]+(p[2]-w[0][2])*f.n[2])/f.n[1],t=p[1]-y;if(t>0&&t<bd)bd=t;}}
    if(bd>0&&bd<400){const m=[0,-Math.ceil((bd+0.12)*20)/20,0];mv.push({f:b.f,m,d:bd});}else far.push(b);}
  return{mv,far,ft:r.ft,pc:r.pc,scan:r};}
// 表にする：[面の数, 形の印, 動かす物[始め,数,x,y,z(5cm)…], すそを地面へ伸ばす部品[面の番号…]]。gsCode で1つの文字にする
function gsSum(F){let h=0;for(let i=0;i<F.length;i+=7){const q=F[i].v[0];h=(Math.imul(h,31)+Math.round(q[0]*4)*7+Math.round(q[1]*4)*13+Math.round(q[2]*4))|0;}return h;}
const gsRuns=L=>{const o=[];L=[...L].sort((a,b)=>a-b);for(const i of L){const e=o[o.length-1];if(e&&e[0]+e[1]===i)e[1]++;else o.push([i,1]);}return o;};
function gsTable(F,s){const A=[];for(const q of s.mv)for(const[i,n]of gsRuns(q.f))A.push(i,n,...q.m.map(v=>Math.round(v*20)));const P=new Set(s.ft.map(q=>q.p)),L=[];for(let i=0;i<F.length;i++)if(!F[i].gd&&P.has(s.pc[i]))L.push(i);return[F.length,gsSum(F),A,s.ft.length?[].concat(...gsRuns(L)):[]];}
const GSW=[];
function*gsApplyG(F,t,gnd,nm){if(!t)return F;if(t[0]!==F.length){GSW.push(nm);console.warn('浮き止めの表が古い：'+nm+'（float9.js で作り直す）');return F;}
  const mvF=(f,d)=>{f.v=f.v.map(q=>[q[0]+d[0],q[1]+d[1],q[2]+d[2]]);f.fc=f.fc.map((v,e)=>v+d[e]);};const A=t[2];for(let k=0;k<A.length;k+=5){yield;const d=[A[k+2]/20,A[k+3]/20,A[k+4]/20];for(let i=A[k];i<A[k]+A[k+1];i++)mvF(F[i],d);}
  const Q=t[3];if(Q.length){const L=[];for(let k=0;k<Q.length;k+=2)for(let i=Q[k];i<Q[k]+Q[k+1];i++)L.push(F[i]);yield;yield*gsFootG(L,gnd,0,0,GSF);}return F;}
function gsApply(...a){return gAll(gsApplyG(...a));}
// 部品のすその角を、その場の地面の少し下まで伸ばす
// 湖の水面は「すそ」ではない（湖の底まで曲げてしまうと、岸の近くの水が消えて見える）
const gsWater=f=>{if(f.wtr)return true;/* 水面と印を付けた面（ドレンの堀） */const y=f.v[0][1];let ok=false;if(typeof TAL!=='undefined'&&TAL.on&&TAL.B&&Math.abs(y-TAL.c.h-0.05)<0.02&&f.v.every(q=>Math.abs(q[1]-y)<0.03)&&talDeck((f.v[0][0]+f.v[2][0])/2,(f.v[0][2]+f.v[2][2])/2)>-1e8)return true;/* タリアリの橋の道も、地面まで伸ばさない */for(const W of[typeof CHL!=='undefined'?CHL.W:null,typeof SKL!=='undefined'?SKL.W:null])if(W!=null&&Math.abs(y-W)<0.09)ok=true;if(ok)for(const q of f.v)if(Math.abs(q[1]-y)>0.03)return false;return ok;};
const GSF=9; // これより高く地面から離れた角は、穴や谷をまたぐ梁や橋なので伸ばさない（伸ばすと巨大な壁になる）
function gsFoot(...a){return gAll(gsFootG(...a));}
function*gsFootG(L,gnd,sl,tc,mx){sl=sl||0.2; // sl＝すそと見なす高さの幅、tc＝どこかが地面からこの高さより下にある部品だけ
  const N=L.length,par=Array.from({length:N},(_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},H=gsHash(N*12+16),lo=new Map();for(let i=0;i<N;i++){if(!(i&511))yield;const f=L[i];for(const q of f.v){const e=H.at(Math.round(q[0]*GSQ),Math.round(q[1]*GSQ),Math.round(q[2]*GSQ),i);if(e>=0){const a=fd(e),b=fd(i);if(a!==b)par[b]=a;}}}for(let i=0;i<N;i++){if(!(i&511))yield;const f=L[i],r=fd(i);for(const q of f.v)lo.set(r,Math.min(lo.has(r)?lo.get(r):1e9,q[1]));}const on=new Set();if(tc)L.forEach((f,i)=>{const r=fd(i);if(!on.has(r))for(const q of f.v)if(q[1]<gnd(q[0],q[2])+tc){on.add(r);break;}});
  for(let i=0;i<N;i++){if(!(i&127))yield;const f=L[i],r=fd(i),y=lo.get(r)+sl;if(tc&&!on.has(r)||gsWater(f))continue;f.v=f.v.map(q=>{if(q[1]>=y)return q;const g=gnd(q[0],q[2]);return mx&&q[1]-g>mx?q:[q[0],Math.min(q[1],g-0.3),q[2]];});}}
// 貼り付けた板（角でつながった面が全部ほぼ同じ向きの、薄い1枚）を、うしろの面にぴったり付ける。重なりの順は f.dc（元のすき間）で、描くときに決める
const GSD=2.3;
function* gsDecalG(F,o){const N=F.length,S=4;let nv=0;for(let i=0;i<N;i++){if(!(i&8191))yield;nv+=F[i].v.length;}yield;const H=gsHash(nv*2+16);yield;const vi=new Int32Array(nv),v0=new Int32Array(N+1);let u=0,q0=0;const own=new Int32Array(nv),par=new Int32Array(N),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};for(let i=0;i<N;i++)par[i]=i;yield;
  for(let i=0;i<N;i++){if(!(i&255))yield;v0[i]=q0;for(const q of F[i].v){let e=H.at(Math.round(q[0]*GSQ),Math.round(q[1]*GSQ),Math.round(q[2]*GSQ),u);if(e<0){e=u++;own[e]=i;}else{const a=fd(own[e]),c=fd(i);if(a!==c)par[Math.max(a,c)]=Math.min(a,c);}vi[q0++]=e;}}v0[N]=q0;
  const P=new Int32Array(N),A=new Float32Array(N),M=new Float32Array(N*3),sg=new Uint8Array(N),fa=new Float32Array(N);for(let i=0;i<N;i++){if(!(i&255))yield;const p=P[i]=fd(i),f=F[i],v=f.v;let a=0;for(let t=1;t+1<v.length;t++){const c=v[0],b=v[t],d=v[t+1],x=b[0]-c[0],y=b[1]-c[1],z=b[2]-c[2],l=d[0]-c[0],m=d[1]-c[1],r=d[2]-c[2];a+=Math.hypot(y*r-z*m,z*l-x*r,x*m-y*l)/2;}fa[i]=a;A[p]+=a;for(let e=0;e<3;e++)M[p*3+e]+=f.n[e]*a;}
  for(let i=0;i<N;i++)if(P[i]===i){const l=Math.hypot(M[i*3],M[i*3+1],M[i*3+2]);sg[i]=A[i]<1500&&l>A[i]*0.8?1:0;for(let e=0;e<3;e++)M[i*3+e]/=l||1;}
  let any=0;for(let i=0;i<N;i++){if(!(i&255))yield;const p=P[i],n=F[i].n;if(F[i].gd||F[i].air||F[i].nd/* 貼り付けず、壁の素材のまま描く面 */||n[0]*M[p*3]+n[1]*M[p*3+1]+n[2]*M[p*3+2]<0.64)sg[p]=0;}for(let i=0;i<N;i++)if(sg[P[i]])any++;if(!any)return 0;
  const VN=new Float32Array(u*3);for(let i=0;i<N;i++){if(!(i&1023))yield;if(sg[P[i]])for(let k=v0[i];k<v0[i+1];k++)for(let e=0;e<3;e++)VN[vi[k]*3+e]+=F[i].n[e];}
  const G=new Map(),K=(a,b,c)=>(a+16384)*4294967296+(b+16384)*65536+c+16384,W=new Set(),EE=[0.1,GSD*0.55,GSD];for(let i=0;i<N;i++){if(!(i&255))yield;if(sg[P[i]]){const f=F[i];for(const q of f.v)for(const e of EE)W.add(K(Math.floor((q[0]-f.n[0]*e)/S),Math.floor((q[1]-f.n[1]*e)/S),Math.floor((q[2]-f.n[2]*e)/S)));}}
  for(let i=0;i<N;i++){if(!(i&255))yield;const f=F[i],v=f.v;if(f.gd||(sg[P[i]]&&A[P[i]]<1.5))continue;let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,h=-1e9;for(const q of v){if(q[0]<a)a=q[0];if(q[0]>d)d=q[0];if(q[1]<b)b=q[1];if(q[1]>e)e=q[1];if(q[2]<c)c=q[2];if(q[2]>h)h=q[2];}const n=f.n,m=n[0]*v[0][0]+n[1]*v[0][1]+n[2]*v[0][2],hs=(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2]))*S/2+0.6,big=(d-a)*(e-b)+(h-c)*(d-a)+(e-b)*(h-c)>200;
    for(let x=Math.floor(a/S);x<=d/S;x++)for(let y=Math.floor(b/S);y<=e/S;y++)for(let z=Math.floor(c/S);z<=h/S;z++){if(big&&Math.abs(n[0]*(x+.5)*S+n[1]*(y+.5)*S+n[2]*(z+.5)*S-m)>hs)continue;const k=K(x,y,z);if(!W.has(k))continue;const g=G.get(k);if(g)g.push(i);else G.set(k,[i]);}}
  const ph=new Float32Array(N),pn=new Int32Array(N),mid=new Float32Array(N);
  const hit=(p0,p1,p2,n0,n1,n2,pi)=>{let best=GSD,k0=-1,bj=-1;for(const e of EE){const k=K(Math.floor((p0-n0*e)/S),Math.floor((p1-n1*e)/S),Math.floor((p2-n2*e)/S));if(k===k0)continue;k0=k;const L=G.get(k);if(L)for(let l0=0;l0<L.length;l0++){const j=L[l0],pj=P[j];if(pj===pi||(sg[pj]&&A[pj]<A[pi]*2.5))continue;const g=F[j],m=g.n,D=m[0]*n0+m[1]*n1+m[2]*n2;if(D<0.7)continue;const w=g.v,a=w[0],t=((p0-a[0])*m[0]+(p1-a[1])*m[1]+(p2-a[2])*m[2])/D;if(t<=0.001||t>=best)continue;const x=p0-n0*t,y=p1-n1*t,z=p2-n2*t,ax=Math.abs(m[0]),ay=Math.abs(m[1]),az=Math.abs(m[2]),U=ax>ay&&ax>az?1:0,V=az>ax&&az>ay?1:2,pu=U?y:x,pv=V===1?y:z;let ins=false;for(let k=0,l=w.length-1;k<w.length;l=k++)if((w[k][V]>pv)!==(w[l][V]>pv)&&pu<(w[l][U]-w[k][U])*(pv-w[k][V])/(w[l][V]-w[k][V])+w[k][U])ins=!ins;if(ins){best=t;bj=pj;}}}return best<GSD?best+(bj>=0&&pn[bj]?Math.max(0,ph[bj]/pn[bj]-0.03):0):0;}; // 板の上に貼った板は、下の板が動く分も足す
  // 面の真ん中→頂点の順に調べ、頂点は1回だけ動かす（となりの面と離れない）
  // 大きい板から順に
  const OR=[];for(let i=0;i<N;i++)if(sg[P[i]])OR.push(i);OR.sort((a,b)=>A[P[b]]-A[P[a]]||P[a]-P[b]);yield;
  for(let z=0;z<OR.length;z++){if(!(z&255))yield;const i=OR[z],p=P[i],f=F[i],h=hit(f.fc[0],f.fc[1],f.fc[2],f.n[0],f.n[1],f.n[2],p);mid[i]=h;if(h){ph[p]+=h;pn[p]++;}}
  // 板ごとに、いちばん近い所（mn）で面に付ける。はしが下の面からはみ出していても、板を奥へ折り曲げない（mn＋0.35m まで）
  const D=new Float32Array(u).fill(-1),AX=new Float32Array(u*3),mn=new Float32Array(N).fill(1e9),lim=o&&o.lim||0.06;let n=0;
  for(const i of OR){if(!(i&255))yield;const p=P[i];if(!pn[p])continue;const f=F[i],m=f.fc;if(mid[i]&&mid[i]<mn[p])mn[p]=mid[i];for(let e=0;e<f.v.length;e++){const q=f.v[e],k=vi[v0[i]+e];if(D[k]>=0)continue;const l=Math.hypot(VN[k*3],VN[k*3+1],VN[k*3+2])||1,a=AX[k*3]=VN[k*3]/l,b=AX[k*3+1]=VN[k*3+1]/l,c=AX[k*3+2]=VN[k*3+2]/l,h=hit(q[0]+(m[0]-q[0])*0.04,q[1]+(m[1]-q[1])*0.04,q[2]+(m[2]-q[2])*0.04,a,b,c,p);if(h&&h<mn[p])mn[p]=h;D[k]=h||mid[i]||ph[p]/pn[p];}}
  for(const i of OR){if(!(i&255))yield;const p=P[i];if(!pn[p])continue;if(o&&o.dry){if(mn[p]>lim){n++;if(o.list)o.list.push([i,mn[p]]);}continue;}const f=F[i],av=ph[p]/pn[p],q1=f.v.map((q,e)=>{const k=vi[v0[i]+e],d=Math.min(D[k],mn[p]+0.35),t=d-(0.015+0.02*Math.min(1,d));return t>0?[q[0]-AX[k*3]*t,q[1]-AX[k*3+1]*t,q[2]-AX[k*3+2]*t]:q;});f.v=q1;{const c=[0,0,0];for(const q of q1)for(let e=0;e<3;e++)c[e]+=q[e]/q1.length;f.fc=c;}f.dc=Math.max(f.dc||0,Math.min(1,0.02+av/GSD));n++;}return n;}
// 一度に全部／少しずつ（ms ミリ秒まで。終わったら true）
function gsRun(g,ms){const t=performance.now();for(;;){if(g.next().done)return true;if(performance.now()-t>ms)return false;}}
function gsDecal(F,o){const g=gsDecalG(F,o);let r;do r=g.next();while(!r.done);return r.value;}
// 岩・目印：すその輪をその場の地面の下まで伸ばす（急な坂で下側が浮かない）
function gsSit(F,h,k){const M=new Map(),d=h*k,g=(x,z)=>{const q=Math.round(x*4)*4194304+Math.round(z*4);let v=M.get(q);if(v===undefined)M.set(q,v=groundH(x,z)-d);return v;};gsFoot(F,g,Math.max(0.3,h*0.05),d+0.3);return F;}
// 岩の高さ：まわり8方向のいちばん低い地面に合わせて沈める（斜面で下側が浮かない）。遠い岩は粗い地面にも合わせる
function gsRockY(o,lod){const g0=groundH(o.x,o.z);let y=g0;const r=o.r*(o.big?1.2:0.95);for(let i=0;i<8;i++)y=Math.min(y,groundH(o.x+Math.cos(i*0.785)*r,o.z+Math.sin(i*0.785)*r));if(!lod){const S=24,i=Math.floor(o.x/S),j=Math.floor(o.z/S),u=o.x/S-i,v=o.z/S-j,q=(a,b)=>groundH((i+a)*S,(j+b)*S);y=Math.min(y,(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v);}return Math.max(y,g0-(o.h||o.r)*0.6)-(o.big?2:1.2);}
// 小さな形（小さな残骸・かけら）は作るときにその場で直す
function gsSmall(F,gnd){const s=gsSolve(F,gnd||(gnd=()=>0),{c:0.6});gsApply(F,gsTable(F,s),gnd,'small');gsDecal(F);return F;}
// 街・遺跡・残骸：表を当てる（板を付けるのは時間がかかるので、gsDecalG を gsRun で少しずつ進める）
const GST={};
function*gsTabG(nm,F,gnd){if(GST[nm]&&!GST.off)yield*gsApplyG(F,GST[nm],gnd,nm);return F;}
function gsTab(...a){return gAll(gsTabG(...a));}
function gsFlat(parts){const F=[];for(const p of parts)for(const f of p.faces)F.push(f);return F;}
// ---- 曲面をなめらかに：となりの面との角度が小さい所だけ向きをならす（家の角・段のふちは、くっきりのまま） ----
// cs＝ならす角度の限界（cos）。k＝1なら完全になめらか。形の面 F にそのまま書きこむ（f.vn）
function*gsAutoG(F,cs,k,u){const ok=f=>!f.gd&&!f.vn&&!f.dc&&!f.air&&f.v.length<=4&&f.v.length>2,G=[];let n=0;for(const f of F)if(ok(f))G.push(f);if(!G.length)return;
  const o=G[0].v[0],U=u||12,key=q=>(Math.round((q[0]-o[0])*U)+131072)*17179869184+(Math.round((q[2]-o[2])*U)+131072)*65536+(Math.round((q[1]-o[1])*U)+32768),M=new Map(),NX=[],FI=[],AR=[],S0=f=>{const v=f.v,q=v[2];let a=0;for(let i=1;i+1<v.length;i++){const x1=v[i][0]-v[0][0],y1=v[i][1]-v[0][1],z1=v[i][2]-v[0][2],x2=v[i+1][0]-v[0][0],y2=v[i+1][1]-v[0][1],z2=v[i+1][2]-v[0][2];a+=Math.hypot(y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2);}return a;};
  for(let i=0;i<G.length;i++){const f=G[i],a=S0(f);AR.push(a);for(const q of f.v){const K=key(q),h=M.get(K);NX.push(h===undefined?-1:h);FI.push(i);M.set(K,NX.length-1);}if(++n%4000===0)yield;}
  for(let i=0;i<G.length;i++){const f=G[i],N=f.n;let ch=false;const vn=f.v.map(q=>{let a=0,b=0,c=0,r=0,g=0,bl=0,w=0,e=M.get(key(q)),t=0;while(e>=0&&t++<40){const h=G[FI[e]],m=h.n,d=m[0]*N[0]+m[1]*N[1]+m[2]*N[2],A=AR[FI[e]];if(d>cs){a+=m[0]*A;b+=m[1]*A;c+=m[2]*A;r+=h.c[0]*A;g+=h.c[1]*A;bl+=h.c[2]*A;w+=A;if(d<0.9995)ch=true;}e=NX[e];}
      const l=Math.hypot(a,b,c)||1,x=N[0]+(a/l-N[0])*k,y=N[1]+(b/l-N[1])*k,z=N[2]+(c/l-N[2])*k,L=Math.hypot(x,y,z)||1,ck=w?0.4:0;return[x/L,y/L,z/L,(f.c[0]+((w?r/w:0)-f.c[0])*ck)/255,(f.c[1]+((w?g/w:0)-f.c[1])*ck)/255,(f.c[2]+((w?bl/w:0)-f.c[2])*ck)/255];});
    if(ch)f.vn=vn;if(++n%2500===0)yield;}}
function gsAuto(F,cs,k,u){for(const _ of gsAutoG(F,cs,k,u));return F;}
// 街：貼った板を付けてから、なめらかにする（光る面・自分で陰影を付けた面は、そのまま）
function*gsCityG(P){const F=[];let k=0;for(const p of P)for(const f of p.faces){if(!(k++&8191))yield;F.push(f);}yield;yield*gsDecalG(F);for(const p of P)if(!p.em&&!p.sun)yield*gsAutoG(p.faces,0.76,1);}
// ---- 街と遺跡の形を少しずつ作り、遠くなったら捨てる（2026-12-24。前は、近づいた瞬間に1〜10秒止まり、通った街の形がたまり続けた） ----
// CTJ：c・n＝今作っている街とその番号、g＝作りかけ、want＝次に作る街（いちばん近い物）。1度に作るのは1つだけ（作る関数が、同じ入れ物を使うため）
const CTJ={c:null,n:0,g:null,want:null,t:0,ck:0};
// 1つずつ休みながら進める forEach・map（街を作る関数の中で使う。f は function*、gEach1 はふつうの関数）
function*gEach(L,f){if(!Array.isArray(L)){for(const[k,v]of L.entries()){yield;yield*f(v,k,L);}return;}for(let i=0,n=L.length;i<n;i++){yield;yield*f(L[i],i,L);}}
function*gMap(L,f){const o=[];for(let i=0,n=L.length;i<n;i++){yield;o.push(yield*f(L[i],i,L));}return o;}
function*gEach1(L,f){if(!Array.isArray(L)){L.forEach(f);return;}for(let i=0,n=L.length;i<n;i++){if(!(i&63))yield;f(L[i],i,L);}}
function*gFilter(L,f){const o=[];for(let i=0,n=L.length;i<n;i++){if(!(i&63))yield;if(f(L[i],i,L))o.push(L[i]);}return o;}
function*gSome(L,f){for(let i=0,n=L.length;i<n;i++){if(!(i&63))yield;if(f(L[i],i,L))return true;}return false;}
function*cityJobG(n,c){const P=yield*cityGroundG(c);yield;yield*stCityCut(P,c,1);const M=yield*ldTownMask(n,c,P);yield*gsCityG(P);const Q=yield*stCityCut(P,c);yield;const dt=Q.filter(p=>p.det)/* 近くでだけ描く細かい物（遠くの重さのため。描く距離は c.dtm、ないときは750m） */,m=yield*fillMeshG(dt.length?Q.filter(p=>!p.det):Q,{rg:c.arco||c.rgd,srt:!c.arco,cz:c.rgs});if(dt.length){m.dt=yield*fillMeshG(dt,{rg:1,srt:1,cz:c.rgs});m.dt.mx=c.dtm||750;}yield;ldTownSet(n,M);return m;}
const cityFar=c=>c.fd?c.fd(VEH.x,VEH.z)-c.far:Math.hypot(c.x-VEH.x,c.z-VEH.z)-c.r-(c.far||1400);
// 街の形を捨てる。もう一度近づくと、同じ形を作り直す
function cityDrop(n){const c=(MAP.draws||MAP.cities)[n];freeMesh(GM.city[n]);GM.city[n]=null;hsFree(c);ldTownSet(n,null);LAND.dirty=1;}
// 街の中や目の前で組み立てている間だけ、画面の上のほうに知らせる
function cityNote(s){let e=document.getElementById('cityWait');if(!s){if(e)e.remove();return;}if(!e){e=document.createElement('div');e.id='cityWait';e.setAttribute('role','status');e.style.cssText='position:fixed;left:50%;top:215px;transform:translateX(-50%);z-index:3;background:rgba(20,18,16,.8);color:#eee;border-radius:10px;padding:8px 14px;font-size:14px;pointer-events:none;white-space:nowrap';document.body.appendChild(e);}if(e.textContent!==s)e.textContent=s;}
function cityStep(){const now=performance.now(),gap=clamp(now-CTJ.t,16,120);CTJ.t=now;const D=MAP.draws||MAP.cities;
  if(CTJ.c&&cityFar(CTJ.c)>1500){hsFree(CTJ.c);CTJ.c=CTJ.g=null;cityNote('');}// 途中で離れたら、やめる
  if(!TOURMODE&&now-CTJ.ck>1000){CTJ.ck=now;for(let n=0;n<D.length;n++)if(GM.city[n]&&cityFar(D[n])>1500)cityDrop(n);}
  if(!CTJ.c){const w=CTJ.want;CTJ.want=null;if(!w||GM.city[w[1]])return;CTJ.c=w[0];CTJ.n=w[1];CTJ.g=cityJobG(w[1],w[0]);}
  // 1コマに使う時間：遠いうちは短く、近いほど長く。コマの間が長い端末では、その分だけ延ばす
  const c=CTJ.c,d=Math.hypot(c.x-VEH.x,c.z-VEH.z)-c.r,e=d-Math.abs(VEH.v||0)*12,ms=(e>1500?8:e>800?14:e>250?26:40)*clamp(gap/33,1,2);/* e＝12秒後の距離（速いほど急いで作る） */
  const t=performance.now();let r;try{do r=CTJ.g.next();while(!r.done&&r.value!=='次のコマ'&&performance.now()-t<ms);}catch(e){console.error('街を作れません',c.name,e);r={done:true,value:mkMesh()};}
  if(!TOURMODE)cityNote(!r.done&&d<150?(c.name||'街')+'の形を組み立てています…':'');
  if(r.done){GM.city[CTJ.n]=r.value;LAND.dirty=1;CTJ.c=CTJ.g=null;}}
