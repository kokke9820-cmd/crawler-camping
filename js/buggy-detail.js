'use strict';
/* ==== 絵の細部（作者の指示 2026-12-25「きほんのかたちはこれでけっていしてください。追加で全てのディティールを再度追加してください。繰り返し講評して、イラストのディティールを再現して」） ====
   js/buggy-form.js・buggy-form2.js の鼻と車体の形は変えず、描き終わった形の上に細部だけを足す。buggy-form2.js のすぐ後に読む。
   ・面に付ける物は、横・上・前・後ろから線を飛ばして当たった面に置く（X.L＝左右両方の横、X.N＝左だけ、X.O＝右だけ、X.T＝上、X.F＝前、X.R＝後ろ）。
     だから浮かない。当たらない所には何も置かない
   ・場所の数字は、見本の大きさのときの m（x＝前、y＝地面からの高さ、z＝横）。車台の大きさが変わったら、部品の範囲に合わせて伸び縮みする
   ・文字・印・番号は付けない（作者の決まり） */
const BGDC={ink:'#2b2a22',pr:'#9a5f3e',mt:'#8f8d84',st:'#6d757c',br:'#a5865c',rb:'#2a2c2e',rd:'#94423a',bl:'#5b6a86',tl:'#5f8f86',or:'#bd6230',cr:'#c4b48a',dk:'#1a1b17',sl:'#9aa3a6'};
function bgDetX(Z,k,D,sb){const {Q,B,K,P,U}=Z,V=v3,C=BGDC,nb=BGFM[k][2](D),
  mp=(v,a,b,c,d)=>c+(v-a)/((b-a)||1)*(d-c),mx=x=>mp(x,sb[0],sb[1],nb[0],nb[1]),my=y=>mp(y,sb[2],sb[3],nb[2],nb[3]),mz=z=>z*nb[4]/sb[4],M3=p=>[mx(p[0]),my(p[1]),mz(p[2])];
  // もとの面の控え
  const base=[];for(const p of P)for(const f of p.faces||[])if(f.v.length>2)base.push(f);
  const fnorm=f=>{let a=[0,0,0];const v=f.v;for(let i=0;i<v.length;i++){const u=v[i],w=v[(i+1)%v.length];a[0]+=u[1]*w[2]-u[2]*w[1];a[1]+=u[2]*w[0]-u[0]*w[2];a[2]+=u[0]*w[1]-u[1]*w[0];}const l=Math.hypot(...a);return l<1e-7?null:[a[0]/l,a[1]/l,a[2]/l,l/2];};
  const paint=f=>f.c[0]===1&&f.c[1]===1&&f.c[2]>4;
  const inp=(u,v,A)=>{let c=false;for(let i=0,j=A.length-1;i<A.length;j=i++)if((A[i][1]>v)!==(A[j][1]>v)&&u<(A[j][0]-A[i][0])*(v-A[i][1])/(A[j][1]-A[i][1])+A[i][0])c=!c;return c;};
  // 向きごとの、線の当たりの表（0.2 m の升目）
  const mkDir=(au,av,ad,s)=>{let G=null;const g=.2,init=()=>{G=new Map();for(const f of base){const n=fnorm(f);if(!n||Math.abs(n[ad])<.04)continue;const A=f.v.map(p=>[p[au],p[av]]);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [u,v]of A){a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v);}const e=[f,n,A];for(let i=Math.floor(a/g);i<=Math.floor(b/g);i++)for(let j=Math.floor(c/g);j<=Math.floor(d/g);j++){const q=i+','+j,o=G.get(q);if(o)o.push(e);else G.set(q,[e]);}}};
    return(u,v)=>{if(!G)init();let best=null,bd=-1e9;for(const [f,n,A]of G.get(Math.floor(u/g)+','+Math.floor(v/g))||[]){if(!inp(u,v,A))continue;const p0=f.v[0],w=p0[ad]-(n[au]*(u-p0[au])+n[av]*(v-p0[av]))/n[ad];if(w*s>bd){bd=w*s;const q=[0,0,0];q[au]=u;q[av]=v;q[ad]=w;const z=n[ad]*s<0?-1:1;best={p:q,n:[n[0]*z,n[1]*z,n[2]*z],f};}}return best;};};
  const RNG=sd=>{let i=sd*7.77+3.1;return()=>{i+=1;const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v);};};
  // 平たい塗り（面にのせる1枚の多角形）は、色ごとにまとめる
  const flat=new Map(),decal=(A,n,c,h)=>{const m=[0,0,0];for(const p of A)for(let i=0;i<3;i++)m[i]+=p[i]/A.length;const o=flat.get(c)||[];o.push(polyFace(A.map(p=>V.add(p,V.mul(n,h))),c,V.sub(m,V.mul(n,.1))));flat.set(c,o);};
  const O3=(n)=>{const t=norm(Math.abs(n[1])<.9?V.cross([0,1,0],n):V.cross([1,0,0],n));return[t,V.cross(n,t)];};
  const lathe=(p,n,A,c,m)=>{const [t,b]=O3(n);m=m||14;K.rings(A.map(([h,r])=>[...Array(m).keys()].map(i=>{const a=i/m*6.2832;return[0,1,2].map(q=>p[q]+n[q]*h+(t[q]*Math.cos(a)+b[q]*Math.sin(a))*r);})),c);};
  const X={C,D,U,M:M3,rng:RNG};
  /* ---- 面の道具 ---- at(u,v)＝その場所の {p,n,f} */
  const face=(at0,mu,mv,sg)=>{const at=(u,v)=>at0(mu(u),mv(v)),sc=1;const H={at,
    // 継ぎ目の線（折れ線）
    seam(A,w,c){w=(w||.009)/2;for(let i=0;i<A.length-1;i++){const [a,b]=[A[i],A[i+1]],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(1,Math.ceil(L_/.09)),d=[(b[0]-a[0])/L_,(b[1]-a[1])/L_];let pr=null;for(let t=0;t<=N;t++){const u=lerp(a[0],b[0],t/N),v=lerp(a[1],b[1],t/N),q=at(u,v);if(q&&pr&&Math.hypot(...V.sub(q.p,pr.p))<.2){const e=V.sub(q.p,pr.p),x=V.mul(norm(V.cross(q.n,e)),w);if(Math.abs(V.dot(norm(e),pr.n))<.35)decal([V.sub(pr.p,x),V.sub(q.p,x),V.add(q.p,x),V.add(pr.p,x)],q.n,c||C.ink,.0045);}pr=q;}}return H;},
    // 座金付きのボルト
    b(u,v,r,c){const q=at(u,v);if(!q)return H;r=r||.018;lathe(q.p,q.n,[[-.004,r*1.55],[.005,r*1.45]],c||bgc_(.86),8);Q.nt(()=>lathe(q.p,q.n,[[.003,r],[r*.9,r*.8]],C.br===c?C.st:'#7d7a6c',6));return H;},
    r(u0,v0,u1,v1,n,r){Q.nt(()=>{for(let i=0;i<=n;i++){const q=at(lerp(u0,u1,i/n),lerp(v0,v1,i/n));if(q)lathe(q.p,q.n,[[-.004,r||.012],[.009,(r||.012)*.8]],BGBT,5);}});return H;},
    // 面に沿う当て板。c＝色、n＝4つ角のボルト
    pl(u0,v0,u1,v1,h,c,nb){const k=.16,E=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],A=[];for(let i=0;i<4;i++){const p=E[i],a=E[(i+3)%4],b=E[(i+1)%4],w=Math.min(k,.03/Math.max(.03,Math.hypot(a[0]-p[0],a[1]-p[1]))),z=Math.min(k,.03/Math.max(.03,Math.hypot(b[0]-p[0],b[1]-p[1])));A.push([lerp(p[0],a[0],w),lerp(p[1],a[1],w)],[lerp(p[0],b[0],z),lerp(p[1],b[1],z)]);}
      const m=at((u0+u1)/2,(v0+v1)/2);if(!m)return H;const R=A.map(([u,v])=>at(u,v));if(R.some(q=>!q||Math.abs(V.dot(V.sub(q.p,m.p),m.n))>.05))return H;h=h||.02;const g=(e,s)=>R.map(q=>{const d=V.sub(q.p,m.p);return V.add(V.add(m.p,V.mul(d,s)),V.mul(m.n,e));});Q.nt(()=>decal(g(0,1+.018/Math.max(.05,Math.hypot(...V.sub(R[0].p,m.p)))),m.n,C.dk,.003));K.rings([g(-.012,1),g(h*.7,1),g(h,.95)],c||bgc_(1.05));
      if(nb!==0)Q.nt(()=>{for(const [a,b]of[[.13,.13],[.87,.13],[.87,.87],[.13,.87]]){const q=at(lerp(u0,u1,a),lerp(v0,v1,b));if(q){const p=V.add(q.p,V.mul(m.n,h));lathe(p,m.n,[[-.003,.011],[.008,.009]],BGBT,5);}}});return H;},
    // 出っぱった箱（小さなふた・計器・受け金具）
    bx(u,v,w,t,h,c,o){const q=at(u,v);if(!q)return H;const e=.006,q1=at(u+e,v),q2=at(u,v+e);let a=q1?norm(V.sub(q1.p,q.p)):O3(q.n)[0];a=norm(V.sub(a,V.mul(q.n,V.dot(a,q.n))));let b=V.cross(q.n,a);if(q2&&V.dot(b,V.sub(q2.p,q.p))<0)b=V.mul(b,-1);const g=(x,y,z)=>V.add(V.add(V.add(q.p,V.mul(a,x*w/2)),V.mul(b,y*t/2)),V.mul(q.n,z)),r=(z,s)=>{const i=Math.min(.35,.016/Math.min(w,t)*2);return[[-1+i,-1],[1-i,-1],[1,-1+i],[1,1-i],[1-i,1],[-1+i,1],[-1,1-i],[-1,-1+i]].map(([x,y])=>g(x*s,y*s,z));};K.rings([r(-.03,1),r(h*.8,1),r(h,.86)],c||bgc_(.96));if(o)Q.nt(()=>{for(const x of[-.72,.72])for(const y of[-.72,.72])lathe(g(x,y,h*.86),q.n,[[-.004,.009],[.015,.007]],BGBT,5);});return H;},
    // 丸いふた。ry＝ふちのボルトの数
    cap(u,v,r,h,c,ry){const q=at(u,v);if(!q)return H;h=h||.03;lathe(q.p,q.n,[[-.03,r*1.12],[h*.35,r*1.12],[h*.4,r],[h*.9,r*.97],[h,r*.82],[h*.96,r*.3],[h*1.2,r*.24],[h*1.22,r*.1]],c||bgc_(1.02),18);if(ry)Q.nt(()=>{const [t,b]=O3(q.n);for(let i=0;i<ry;i++){const a=i/ry*6.2832,p=[0,1,2].map(j=>q.p[j]+(t[j]*Math.cos(a)+b[j]*Math.sin(a))*r*.8+q.n[j]*h*.9);lathe(p,q.n,[[-.004,.0105],[.012,.008]],BGBT,5);}});return H;},
    // 小さな灯り・のぞき窓
    ln(u,v,r,c,h){const q=at(u,v);if(!q)return H;h=h||r*.9;lathe(q.p,q.n,[[-.03,r*1.05],[h*.5,r*1.12],[h*.55,r*1.25],[h,r*1.25],[h*1.02,r*1.0]],c||bgc_(.94),18);Q.nt(()=>{lathe(q.p,q.n,[[h*.8,r],[h*1.05,r*.95],[h*1.12,r*.6]],'#a9b8bb',16);lathe(q.p,q.n,[[h*1.05,r*.5],[h*1.14,r*.46]],'#e2ebe8',12);lathe(V.add(q.p,V.mul(O3(q.n)[1],r*.35)),q.n,[[h*1.05,r*.2],[h*1.16,r*.16]],'#ffffff',8);});return H;},
    // 羽板。m＝枚数。縦に長い切れ込みを横へ並べる（vt＝横に長い切れ込みを縦へ）
    ven(u0,v0,u1,v1,m,vt){for(let i=0;i<m;i++){const a=(i+.12)/m,b=(i+.66)/m,E=vt?[[u0,lerp(v0,v1,a)],[u1,lerp(v0,v1,a)],[u1,lerp(v0,v1,b)],[u0,lerp(v0,v1,b)]]:[[lerp(u0,u1,a),v0],[lerp(u0,u1,b),v0],[lerp(u0,u1,b),v1],[lerp(u0,u1,a),v1]],R=E.map(e=>at(...e));if(R.some(q=>!q))continue;const n=R[0].n;if(R.some(q=>Math.abs(V.dot(V.sub(q.p,R[0].p),n))>.04))continue;Q.nt(()=>decal(R.map(q=>q.p),n,C.dk,.005));const e=vt?[R[3],R[2]]:[R[1],R[2]];K.loftW([V.add(e[0].p,V.mul(n,.01)),V.add(e[1].p,V.mul(n,.01))],.011,bgc_(1.04),6);}return H;},
    // 塗装の剥げ：下地の色と、中の地金
    chip(u,v,s,sd){const q=at(u,v);if(!q||!paint(q.f))return H;const r=RNG(sd||u*31+v*57),N=9,A=[],[t,b]=O3(q.n),st=.6+r()*.9;for(let i=0;i<N;i++){const a=i/N*6.2832,e=s*(.55+.6*r());A.push([0,1,2].map(j=>q.p[j]+t[j]*Math.cos(a)*e*st+b[j]*Math.sin(a)*e/st));}
      const sel=A.map(p=>{let a;a=H.near(p);return a;});if(sel.some(w=>!w||Math.abs(V.dot(V.sub(w.p,q.p),q.n))>.012||V.dot(w.n,q.n)<.9))return H;decal(A,q.n,C.pr,.004);if(s>.016)decal(A.map((p,i)=>V.add(q.p,V.mul(V.sub(p,q.p),.42+.25*r()))),q.n,C.mt,.0052);return H;},
    chips(u0,v0,u1,v1,n,s,sd){const r=RNG(sd||n);for(let i=0;i<n;i++)H.chip(lerp(u0,u1,r()),lerp(v0,v1,r()),(s||.02)*(.5+r()),i+(sd||1)*13);return H;},
    // 取っ手・ちょうつがい・留め金・輪
    hd(u0,v0,u1,v1,h,r,c){const a=at(u0,v0),b=at(u1,v1);if(a&&b){Q.hd(a.p,b.p,a.n,h||.05,r||.012,c);Q.nt(()=>{for(const q of[a,b])lathe(q.p,q.n,[[-.004,.026],[.01,.024]],C.st,10);});}return H;},
    hin(u0,v0,u1,v1,c){const a=at(u0,v0),b=at(u1,v1);if(a&&b){const p=q=>V.add(q.p,V.mul(q.n,.012));K.tube(p(a),p(b),.015,c||bgc_(.9),9);Q.nt(()=>{for(const t of[.33,.66]){const m=V.add(p(a),V.mul(V.sub(p(b),p(a)),t)),d=V.mul(norm(V.sub(b.p,a.p)),.003);K.tube(V.sub(m,d),V.add(m,d),.0165,C.dk,9);}});}return H;},
    lat(u,v,s,vt){s=s||.05;return H.bx(u,v,vt?s:s*.6,vt?s*.6:s,.018,bgc_(.88)).bx(u,v+(vt?0:s*.12),vt?s*.8:s*.24,vt?s*.24:s*.8,.034,C.st);},
    eye(u,v,r,c){const q=at(u,v);if(!q)return H;r=r||.04;const [t,b]=O3(q.n);H.bx(u,v,r*1.2,r*1.2,.014,bgc_(.9));Q.nt(()=>{const A=[];for(let i=0;i<=14;i++){const a=i/14*6.2832;A.push([0,1,2].map(j=>q.p[j]+q.n[j]*(r*.9+Math.cos(a)*r)+t[j]*Math.sin(a)*r));}K.loftW(A,r*.24,c||C.st,7);});return H;},
    // 面をはう線・管：[u,v,浮き]。留め金を m 個
    pipe(A,r,c,m){const R=A.map(([u,v,h])=>{const q=at(u,v);return q&&V.add(q.p,V.mul(q.n,(h||0)+r));});if(R.some(p=>!p))return H;Q.nt(()=>{const i=P.length;K.path(R,r,c||C.rb,8,5);P[i].sm=1;});if(m)for(let i=1;i<=m;i++){const t=i/(m+1)*(A.length-1),j=Math.min(A.length-2,Math.floor(t)),u=lerp(A[j][0],A[j+1][0],t-j),v=lerp(A[j][1],A[j+1][1],t-j);H.bx(u,v,r*3.4,r*3.4,r*2.25,C.st);}return H;},
    // 垂れた染み・日に褪せた明るい筋
    drip(u,v,l,w){const q=at(u,v),e=at(u,v-l);if(q&&e&&paint(q.f)&&Math.abs(V.dot(V.sub(e.p,q.p),q.n))<.02){const x=V.mul(O3(q.n)[0],(w||.012)/2);decal([V.sub(q.p,x),V.add(q.p,x),V.add(e.p,V.mul(x,.25)),V.sub(e.p,V.mul(x,.25))],q.n,bgc_(.72),.0035);}return H;}};
    H.near=p=>at0(p[H.au],p[H.av]);return H;};
  const mkF=(au,av,ad,s,mu,mv)=>{const H=face(mkDir(au,av,ad,s),mu,mv);H.au=au;H.av=av;return H;};
  X.O=mkF(0,1,2,1,mx,my);X.N=mkF(0,1,2,-1,mx,my);X.F=mkF(2,1,0,1,mz,my);X.R=mkF(2,1,0,-1,mz,my);X.T=mkF(0,2,1,1,mx,mz);X.Dn=mkF(0,2,1,-1,mx,mz);
  const both=(a,b,f)=>{const H={};for(const m of Object.keys(a))if(typeof a[m]==='function'&&m!=='near'&&m!=='at')H[m]=(...g)=>{a[m](...g);b[m](...(f?f(m,g):g));return H;};return H;};
  X.L=both(X.O,X.N);
  // 上・前・後ろの、左右対称（横＝z の数字を裏返す）
  const flipV=(m,g)=>{g=g.slice();if(m==='seam')g[0]=g[0].map(([u,v])=>[u,-v]);else if(m==='pipe')g[0]=g[0].map(([u,v,h])=>[u,-v,h]);else if(['r','pl','ven','chips','hd','hin'].includes(m)){g[1]=-g[1];g[3]=-g[3];}else g[1]=-g[1];return g;},flipU=(m,g)=>{g=g.slice();if(m==='seam')g[0]=g[0].map(([u,v])=>[-u,v]);else if(m==='pipe')g[0]=g[0].map(([u,v,h])=>[-u,v,h]);else if(['r','pl','ven','chips','hd','hin'].includes(m)){g[0]=-g[0];g[2]=-g[2];}else g[0]=-g[0];return g;};
  X.TT=both(X.T,X.T,flipV);X.FF=both(X.F,X.F,flipU);X.RR=both(X.R,X.R,flipU);
  /* ---- 空間の道具 ---- [x,y,z]。two＝左右 */
  X.two=f=>{for(const s of[1,-1])f(s,p=>[p[0],p[1],p[2]*s]);};
  X.h=(A,r,c,m)=>{const R=A.map(M3);Q.nt(()=>{const i=P.length,pt=K.path(R,r,c||C.rb,r<.02?5:7,r<.02?3:4);P[i].sm=1;for(const e of[[pt[0],pt[1]],[pt[pt.length-1],pt[pt.length-2]]]){const d=V.mul(norm(V.sub(e[1],e[0])),r*2.2);K.tube(e[0],V.add(e[0],d),r*1.35,C.st,9);}for(let j=1;j<=(m||0);j++){const q=Math.min(pt.length-2,Math.floor(j/(m+1)*(pt.length-1))),d=V.mul(norm(V.sub(pt[q+1],pt[q])),r*.6);K.tube(V.sub(pt[q],d),V.add(pt[q],d),r*1.3,C.st,9);}});};
  X.co=(a,b,r,n,c,w)=>{a=M3(a);b=M3(b);const d=norm(V.sub(b,a)),[e,f]=O3(d),l=Math.hypot(...V.sub(b,a)),A=[];n=n||7;for(let i=0;i<=n*8;i++){const t=i/(n*8),q=t*6.2832*n;A.push([0,1,2].map(j=>a[j]+d[j]*l*(.12+.76*t)+(e[j]*Math.cos(q)+f[j]*Math.sin(q))*r));}Q.nt(()=>{K.loftW(A,w||r*.24,c||C.or,5);K.tube(a,b,r*.42,C.sl,9);for(const p of[.05,.92]){const s=V.add(a,V.mul(d,l*p));K.tube(s,V.add(s,V.mul(d,l*.05)),r*1.22,C.st,14);}});};
  // 油圧の筒：太い筒と光る棒、両端の目玉
  X.st=(a,b,r,c)=>{a=M3(a);b=M3(b);const g=t=>V.add(a,V.mul(V.sub(b,a),t));K.tube(g(.06),g(.58),r,c||bgc_(.95),12);Q.nt(()=>{K.tube(g(.55),g(.6),r*1.18,C.st,12);K.tube(g(.58),g(.95),r*.52,C.sl,10);K.tube(g(.06),g(.1),r*1.15,C.st,12);for(const p of[a,b])lathe(p,[0,0,1],[[-r*.8,r*.95],[r*.8,r*.95]],C.st,10);});};
  X.dn=(x0,y0,z0,x1,y1,z1,sd,g)=>{const a=M3([x0,y0,z0]),b=M3([x1,y1,z1]);Z.dn(a[0],a[1],Math.min(a[2],b[2]),b[0],b[1],Math.max(a[2],b[2]),sd,g||.12);};
  X.tb=(a,b,r,c,n)=>K.tube(M3(a),M3(b),r,c,n||12);X.la=(p,n,A,c,m)=>lathe(M3(p),norm(n),A,c,m);X.nt=Q.nt;
  X.bx=(x0,y0,z0,x1,y1,z1,c,r)=>{const a=M3([x0,y0,z0]),b=M3([x1,y1,z1]);K.cbox(a[0],a[1],Math.min(a[2],b[2]),b[0],b[1],Math.max(a[2],b[2]),r||.014,c||bgc_(.96));};
  // 管の締め金：近くの管を横から探して、その太さと向きに合わせて巻く。見つからなければ付けない（浮かせない）。ax＝'y' 立った管／'x' 寝た管
  X.cl=(x,y,s,ax,c,k)=>{const F=s>0?X.O:X.N,v=ax==='y',scan=(x,y)=>{let b=null;const run=[];for(let i=-24;i<=24;i++){const q=v?F.at(x+i*.012,y):F.at(x,y+i*.012);run.push(q);}for(let i=0;i<run.length;i++){if(!run[i])continue;let j=i;while(j+1<run.length&&run[j+1]&&Math.abs(run[j+1].p[2]-run[j].p[2])<.03)j++;const m=j-i+1;if(m>=2&&m<=14&&i>0&&j<run.length-1){const o=Math.abs((i+j)/2-24);if(!b||o<b.o){const e=v?0:1,w=Math.abs(run[j].p[e]-run[i].p[e])/2+.006;let z=0;for(let q=i;q<=j;q++)z=Math.max(z,run[q].p[2]*s);b={o,w,p:V.mul(V.add(run[i].p,run[j].p),.5),z};}}i=j;}if(b)b.p[2]=s*(b.z-b.w);return b;};
    const a=scan(x,y),e=v?scan(x,y+.05):scan(x+.05,y);if(!a||!e)return;const d=norm(V.sub(e.p,a.p)),cs=Math.abs(d[v?1:0]);if(cs<.5)return;const r=a.w*cs;Q.nt(()=>{lathe(a.p,d,[[-.04,r*1.1],[-.034,r*1.34],[.034,r*1.34],[.04,r*1.1]],c||C.st,12);lathe(V.add(a.p,[0,0,s*r*1.2]),[0,0,s],[[0,r*.42],[r*.5,r*.36]],k||BGBT,6);});};
  // 細長い線（しなる針金の棒）
  X.ant=(p,h,lean)=>{p=M3(p);Q.nt(()=>{lathe(p,[0,1,0],[[-.02,.034],[.03,.034],[.035,.02],[.09,.018],[.1,.01]],C.st,10);K.loftW([0,.35,.7,1].map(t=>[p[0]-(lean||.06)*t*t,p[1]+.08+h*t,p[2]]),.0055,C.rb,5);lathe([p[0]-(lean||.06),p[1]+.08+h,p[2]],[0,1,0],[[-.01,.006],[0,.013],[.012,.013],[.02,.005]],C.st,8);});};
  // 管の束：a→b を、少しずつずらした線で n 本
  X.wires=(a,b,n,sag,sd)=>{const r=RNG(sd||1),L_=[C.rb,'#4a3a30',C.rd,C.bl,'#6a7048','#3c4144'];for(let i=0;i<n;i++){const o=()=>(r()-.5)*.09,p=[a[0]+o(),a[1]+o(),a[2]+o()],q=[b[0]+o(),b[1]+o(),b[2]+o()],m=t=>[lerp(p[0],q[0],t)+o(),lerp(p[1],q[1],t)-(sag||.08)*(.5+r())*Math.sin(t*3.14),lerp(p[2],q[2],t)+o()];X.h([p,m(.3),m(.65),q],.009+r()*.008,L_[i%6]);}};
  /* 全体の仕上げ：塗った面に、短いペンのキズ・縁の近くの小さな剥げ・褪せた明るい筋を、面の広さに合わせて置く（同じ場所にいつも同じ物が出る） */
  X.auto=(sd,kt,kc)=>{const r=RNG(sd);kt=kt==null?1:kt;kc=kc==null?1:kc;for(const f of base){if(!paint(f))continue;const n=fnorm(f);if(!n||n[3]<.012||n[1]<-.5)continue;const c=f.fc||f.v[0];let nn=[n[0],n[1],n[2]];if(f.n&&V.dot(nn,f.n)<0)nn=V.mul(nn,-1);const [t,b]=O3(nn),o=f.v[0],A=f.v.map(p=>{const d=V.sub(p,o);return[V.dot(d,t),V.dot(d,b)];}),q=(u,v)=>[0,1,2].map(j=>o[j]+t[j]*u+b[j]*v),cu=A.reduce((s,p)=>s+p[0],0)/A.length,cv=A.reduce((s,p)=>s+p[1],0)/A.length;
      const near=e=>{const i=Math.floor(r()*A.length),j=(i+1)%A.length,w=r(),u=lerp(A[i][0],A[j][0],w),v=lerp(A[i][1],A[j][1],w);return[lerp(u,cu,e),lerp(v,cv,e),Math.atan2(A[j][1]-A[i][1],A[j][0]-A[i][0])];},ok=L_=>L_.every(p=>inp(p[0],p[1],A)),num=x=>Math.floor(x)+(r()<x%1?1:0);
      for(let i=num(Math.min(14,n[3]*34)*kt);i>0;i--){const [u,v,a0]=near(.06+r()*.5),a=a0+(r()<.55?1.57:0)+(r()-.5)*.7,l=.012+r()*.03,w=.0025+r()*.002,x=Math.cos(a),y=Math.sin(a),k=(r()-.5)*l*.7,L_=[[u-x*l,v-y*l],[u-y*w+x*k*.2,v+x*w+y*k*.2],[u+x*l-y*k,v+y*l+x*k],[u+y*w+x*k*.2,v-x*w+y*k*.2]];if(ok(L_))decal(L_.map(p=>q(...p)),nn,C.ink,.0038);}
      for(let i=num(Math.min(4,n[3]*7)*kc);i>0;i--){const [u,v]=near(.05+r()*.12),s=.008+r()*r()*.026,N=8,L_=[];for(let j=0;j<N;j++){const a=j/N*6.2832,e=s*(.5+.7*r());L_.push([u+Math.cos(a)*e*1.5,v+Math.sin(a)*e]);}if(ok(L_)){decal(L_.map(p=>q(...p)),nn,C.pr,.0036);if(s>.013)decal(L_.map(p=>q(u+(p[0]-u)*.5,v+(p[1]-v)*.5)),nn,C.mt,.0046);}}
      if(nn[1]>-.1)for(let i=num(Math.min(3,n[3]*5)*kt);i>0;i--){const [u,v,a]=near(.1+r()*.16),l=.04+r()*.12,w=.006+r()*.014,x=Math.cos(a),y=Math.sin(a),L_=[[u-x*l,v-y*l],[u-x*l*.4-y*w,v-y*l*.4+x*w],[u+x*l*.7-y*w*.7,v+y*l*.7+x*w*.7],[u+x*l,v+y*l],[u+x*l*.3+y*w,v+y*l*.3-x*w],[u-x*l*.6+y*w*.6,v-y*l*.6-x*w*.6]];if(ok(L_))decal(L_.map(p=>q(...p)),nn,bgc_(1.2),.0032);}}};
  X.end=()=>{Q.nt(()=>{for(const [c,o]of flat)P.push(partOf(o));});};
  return X;}
/* 部品ごとの細部：[見本の大きさのときの範囲, 描く関数] */
const BGDT={};
for(const k of Object.keys(BGFM)){const o=BGFM[k],fn=o[3];o[3]=Z=>{fn(Z);const d=BGDT[k];if(!d)return;const X=bgDetX(Z,k,Z.D,d[0]);d[1](X,Z);X.end();};}
