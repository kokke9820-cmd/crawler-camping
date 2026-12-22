'use strict';
/* ==== 家具・設備・装置の作り込み（作者の指示 2026-12-21「今回のさまざまな追加要素を元にして、今の家具や設備装置のディティールを向上して」） ====
   居住トラックとマイクロバスの座席・棚の作り（丸い角・座ぶとん・縫い目・取っ手・ねじ・通気口）を、前からある物にも広げる。
   保存した車両を開くときに要るので、bus-room.js のすぐ後（start.js より前）に読む。
   仕組み：ITEMS の build を1度だけ動かして形の一覧（op）にし、
     1 FDX[名前] があれば、弱い所を取り外して作り直し、細部を足す
     2 箱の角を落とし、円柱をなめらかにし、細い棒を丸くする
     3 広くて何もない面に、板の枠や点検板を自動で付ける（FDNP にある物は除く）
   できた形は、名前と見た目の段階ごとに覚えて使い回す（furnEmit）。座標は build と同じ a＝横・y＝高さ・b＝奥行き（m） */
const FDC=new Map(),FDX={},FDNP=new Set();
const fdHx=c=>Array.isArray(c)?c:hx(c),fdSat=c=>{const q=fdHx(c),m=Math.max(...q);return m?(m-Math.min(...q))/m:0;},fdLum=c=>{const q=fdHx(c);return(q[0]*.3+q[1]*.59+q[2]*.11)/255;};
const fdWood=c=>{const q=fdHx(c);return q[0]>q[1]&&q[1]>q[2]&&(q[0]-q[2])/q[0]>.3&&q[0]>50&&q[1]/q[0]>.55&&q[1]/q[0]<.88;};
const fdD=(c,k)=>shadeHex(c,k),fdM=(c,d,k)=>mixHex(c,d,k);
/* ---- 面と部品 ---- */
const fdF=(v,c,ref,hd)=>{const f=polyFace(v,c,ref);if(hd)f.hd=1;return f;};
// 角を落とした箱。底の辺は落とさない（bt=1 なら底も）
function fdBox(a0,y0,b0,a1,y1,b1,col,r,bt){const c=fdHx(col),f=[],R=[(a0+a1)/2,(y0+y1)/2,(b0+b1)/2],p=(a,y,b)=>[a,y,b],yb=bt?y0+r:y0;
  f.push(fdF([p(a0+r,y1,b0+r),p(a1-r,y1,b0+r),p(a1-r,y1,b1-r),p(a0+r,y1,b1-r)],c,R,1));if(bt)f.push(fdF([p(a0+r,y0,b0+r),p(a1-r,y0,b0+r),p(a1-r,y0,b1-r),p(a0+r,y0,b1-r)],c,R,1));
  for(const s of[0,1]){const a=s?a1:a0,b=s?b1:b0,ai=s?a1-r:a0+r,bi=s?b1-r:b0+r;
    f.push(fdF([p(a,yb,b0+r),p(a,y1-r,b0+r),p(a,y1-r,b1-r),p(a,yb,b1-r)],c,R,1),fdF([p(a0+r,yb,b),p(a0+r,y1-r,b),p(a1-r,y1-r,b),p(a1-r,yb,b)],c,R,1));
    f.push(fdF([p(a,y1-r,b0+r),p(ai,y1,b0+r),p(ai,y1,b1-r),p(a,y1-r,b1-r)],c,R),fdF([p(a0+r,y1-r,b),p(a0+r,y1,bi),p(a1-r,y1,bi),p(a1-r,y1-r,b)],c,R));
    if(bt)f.push(fdF([p(a,yb,b0+r),p(ai,y0,b0+r),p(ai,y0,b1-r),p(a,yb,b1-r)],c,R),fdF([p(a0+r,yb,b),p(a0+r,y0,bi),p(a1-r,y0,bi),p(a1-r,yb,b)],c,R));
    for(const q of[0,1]){const bb=q?b1:b0,bj=q?b1-r:b0+r;f.push(fdF([p(a,yb,bj),p(a,y1-r,bj),p(ai,y1-r,bb),p(ai,yb,bb)],c,R),fdF([p(a,y1-r,bj),p(ai,y1-r,bb),p(ai,y1,bj)],c,R));if(bt)f.push(fdF([p(a,yb,bj),p(ai,yb,bb),p(ai,y0,bj)],c,R));}}
  return f;}
// 回した形：軸 ax（'y'・'a'・'b'）の上の [半径,位置] を順につなぐ。なめらか。端は半径0でなければふたをする
function fdLathe(ax,c0,c1,prof,n,col,o){o=o||{};const f=[],at=(r,t,h)=>{const u=c0+Math.cos(t)*r*(o.sx||1),v=c1+Math.sin(t)*r*(o.sy||1);return ax==='y'?[u,h,v]:ax==='b'?[u,v,h]:[h,v,u];},cf=typeof col==='function'?col:()=>col;
  for(let q=0;q+1<prof.length;q++){const [r0,h0]=prof[q],[r1,h1]=prof[q+1];if(Math.abs(r0-r1)<1e-6&&Math.abs(h0-h1)<1e-6)continue;const dr=r1-r0,dh=h1-h0;for(let i=0;i<n;i++){const t0=i/n*Math.PI*2,t1=(i+1)/n*Math.PI*2,tm=(t0+t1)/2,A=at(r0,t0,h0),B=at(r0,t1,h0),C=at(r1,t1,h1),D=at(r1,t0,h1);const v=r0<1e-5?[A,C,D]:r1<1e-5?[A,B,C]:[A,B,C,D];
      const F=polyFace(v,cf(q,i));/* 外向き：進む向きの左側 */const m=at(1,tm,0),z=at(0,tm,0),ra=[m[0]-z[0],m[1]-z[1],m[2]-z[2]],up=ax==='y'?[0,1,0]:ax==='b'?[0,0,1]:[1,0,0],w=[0,1,2].map(k=>ra[k]*dh-up[k]*dr),s=o.inv?-1:1;if((F.n[0]*w[0]+F.n[1]*w[1]+F.n[2]*w[2])*s<0)F.n=F.n.map(x=>-x);f.push(F);}}
  if(!o.open)for(const e of[0,prof.length-1]){const [r,h]=prof[e];if(r<.002||o.nob&&e===0)continue;const v=[];for(let i=0;i<n;i++)v.push(at(r,i/n*Math.PI*2,h));const q=prof[e?e-1:1][1],ref=at(0,0,e?Math.min(h-1,q-1):Math.max(h+1,q+1));const F=fdF(v,cf(e?prof.length-2:0,0),ref,1);f.push(F);}
  return f;}
// 曲がった管・ひも・布の縁
function fdTube(pts,r,n,col,o){o=o||{};const f=[],rings=[];let N=null;const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  pts.forEach((p,i)=>{const t=norm(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));if(!N){N=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];}let d=N[0]*t[0]+N[1]*t[1]+N[2]*t[2];N=norm([N[0]-t[0]*d,N[1]-t[1]*d,N[2]-t[2]*d]);if(!isFinite(N[0]))N=[1,0,0];const K=cr(t,N),R=typeof r==='function'?r(i/(pts.length-1)):r,g=[];for(let q=0;q<n;q++){const a=q/n*Math.PI*2,c=Math.cos(a)*R,s=Math.sin(a)*R*(o.flat||1);g.push([p[0]+N[0]*c+K[0]*s,p[1]+N[1]*c+K[1]*s,p[2]+N[2]*c+K[2]*s]);}rings.push(g);});
  for(let i=0;i+1<rings.length;i++){const m=[0,1,2].map(k=>(pts[i][k]+pts[i+1][k])/2);for(let q=0;q<n;q++){const z=(q+1)%n;f.push(polyFace([rings[i][q],rings[i][z],rings[i+1][z],rings[i+1][q]],typeof col==='function'?col(i):col,m));}}
  if(!o.open){f.push(fdF(rings[0],typeof col==='function'?col(0):col,pts[1],1),fdF(rings[rings.length-1],typeof col==='function'?col(pts.length-2):col,pts[pts.length-2],1));}
  return f;}
// 曲がった面：P(u,v)（u・v は0〜1）。両面を描く。th＝厚み（下側の面を下げる）
function fdSheet(P,nu,nv,col,o){o=o||{};const f=[],g=[],cf=typeof col==='function'?col:()=>col,up=o.up||[0,1,0];for(let i=0;i<=nu;i++){g.push([]);for(let j=0;j<=nv;j++)g[i].push(P(i/nu,j/nv));}
  const face=(v,c,s)=>{const F=polyFace(v,c);if((F.n[0]*up[0]+F.n[1]*up[1]+F.n[2]*up[2])*s<0)F.n=F.n.map(x=>-x);f.push(F);return F;};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const v=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]],c=cf((i+.5)/nu,(j+.5)/nv);if(!c)continue;face(v,c,1);if(o.two){const d=o.two;face(v.map(p=>[p[0]-up[0]*d,p[1]-up[1]*d,p[2]-up[2]*d]),o.bc||fdD(c,.85),-1);}}
  return f;}
/* ふっくらした布の塊：a0〜a1・y0〜y1・b0〜b1 に収まる。ax＝ふくらむ向き（'y' 上・'b' 手前と奥・'a' 横）、r＝角の丸み、cr＝真ん中のふくらみ、pp＝縁取りの色、fl＝底を平らに */
function fdPil(a0,y0,b0,a1,y1,b1,col,o){o=o||{};const ax=o.ax||'y',L3=ax==='y'?[a0,a1,b0,b1,y0,y1]:ax==='b'?[a0,a1,y0,y1,b0,b1]:[b0,b1,y0,y1,a0,a1],[u0,u1,v0,v1,w0,w1]=L3,W=Math.min(u1-u0,v1-v0),H=w1-w0,r=Math.min(o.r||.05,H*.48,W*.35),rc=Math.min(o.rc||r*1.5,W*.45),cr=o.cr==null?Math.min(.03,H*.18):o.cr,k=o.k||2,f=[];
  const put=(u,v,w)=>{let p=ax==='y'?[u,w,v]:ax==='b'?[u,v,w]:[w,v,u];if(o.tilt){const [th,yc,bc]=o.tilt,s=Math.sin(th),c=Math.cos(th),y=p[1]-yc,b=p[2]-bc;p=[p[0],yc+y*c-b*s,bc+b*c+y*s];}return p;};
  const ring=(ins,w)=>{const q=[],R=Math.max(.004,rc-ins*.8),x0=u0+ins,x1=u1-ins,z0=v0+ins,z1=v1-ins;for(const [cx,cz,t0] of[[x1-R,z1-R,0],[x0+R,z1-R,1],[x0+R,z0+R,2],[x1-R,z0+R,3]])for(let i=0;i<=k;i++){const t=(t0+i/k)*Math.PI/2;q.push(put(cx+Math.cos(t)*R,cz+Math.sin(t)*R,w));}return q;};
  const c=fdHx(col),pr=[];const top=w1-cr,bot=o.fl?w0:w0+(ax==='y'?0:cr);const p=fdHx(o.pp||col),mid=(w0+w1)/2;
  if(o.fl)pr.push([0,w0,c]);else pr.push([r,bot,c],[r*.3,bot+r*.3,c],[0,bot+r,c]);
  if(o.pp){pr.push([0,mid-.007,c],[-.006,mid-.004,p],[-.006,mid+.004,p],[0,mid+.007,p]);}
  pr.push([0,top-r,c],[r*.3,top-r*.3,c],[r,top,c]);const in2=Math.min(W*.3,r+W*.18);pr.push([in2,top+cr*.8,c]);
  const G=pr.map(q=>ring(Math.max(q[0],-.006),q[1])),O=put((u0+u1)/2,(v0+v1)/2,mid);for(let i=0;i+1<G.length;i++){if(Math.abs(pr[i][1]-pr[i+1][1])<1e-4&&Math.abs(pr[i][0]-pr[i+1][0])<1e-4)continue;const n=G[i].length;for(let q=0;q<n;q++){const z=(q+1)%n;f.push(polyFace([G[i][q],G[i][z],G[i+1][z],G[i+1][q]],pr[i+1][2],O));}}
  const cap=(g,w,c2)=>{const m=put((u0+u1)/2,(v0+v1)/2,w),n=g.length;for(let q=0;q<n;q++)f.push(polyFace([g[q],g[(q+1)%n],m],c2,O));};cap(G[G.length-1],w1,c);
  if(ax!=='y'||o.bot){const in3=ring(in2,w0+cr*.2);for(let q=0;q<in3.length;q++){const z=(q+1)%in3.length;f.push(polyFace([G[0][q],G[0][z],in3[z],in3[q]],c,O));}cap(in3,w0,c);}
  return f;}
/* ---- 描く道具（FDX の中で使う） ---- */
const FDNB=[NaN,NaN,NaN,NaN,NaN,NaN];// なめらかな形は、範囲で探す対象にしない
class FdKit{
  constructor(ops,t,tier,d){this.o=ops;this.t=t;this.tier=tier;this.d=d;}
  // build と同じ5つ
  B(a0,y0,b0,a1,y1,b1,c,o){this.o.push({k:'B',c,o,bb:[Math.min(a0,a1),Math.min(y0,y1),Math.min(b0,b1),Math.max(a0,a1),Math.max(y0,y1),Math.max(b0,b1)]});return this;}
  P(a,b,r,y0,y1,n,c,o){this.o.push({k:'P',c,o,a:[a,b,r,y0,y1,n],bb:[a-r,Math.min(y0,y1),b-r,a+r,Math.max(y0,y1),b+r]});return this;}
  C(a0,b0,a1,b1,y,r,n,c){const al=Math.abs(a1-a0)>=Math.abs(b1-b0);this.o.push({k:'C',c,a:[a0,b0,a1,b1,y,r,n],bb:[Math.min(a0,a1)-(al?0:r),y-r,Math.min(b0,b1)-(al?r:0),Math.max(a0,a1)+(al?0:r),y+r,Math.max(b0,b1)+(al?r:0)]});return this;}
  M(a0,y0,b0,a1,y1,b1,w,c){const h=w/2;this.o.push({k:'M',c,a:[a0,y0,b0,a1,y1,b1,w],bb:[Math.min(a0,a1)-h,Math.min(y0,y1)-h,Math.min(b0,b1)-h,Math.max(a0,a1)+h,Math.max(y0,y1)+h,Math.max(b0,b1)+h]});return this;}
  Q(pr,a0,a1,c,o){const b=pr.map(q=>q[0]),y=pr.map(q=>q[1]);this.o.push({k:'Q',c,o,pr,a:[a0,a1],bb:[Math.min(a0,a1),Math.min(...y),Math.min(...b),Math.max(a0,a1),Math.max(...y),Math.max(...b)]});return this;}
  // なめらかな形
  raw(f,o){this.o.push({k:'F',f,o,sm:1,bb:FDNB,c:'#000000'});return this;}
  pil(a0,y0,b0,a1,y1,b1,c,o){return this.raw(fdPil(a0,y0,b0,a1,y1,b1,c,o));}
  lat(a,b,pr,n,c,o){return this.raw(fdLathe('y',a,b,pr,n,c,o),o&&o.op);}
  latB(a,y,pr,n,c,o){return this.raw(fdLathe('b',a,y,pr,n,c,o),o&&o.op);}
  latA(b,y,pr,n,c,o){return this.raw(fdLathe('a',b,y,pr,n,c,o),o&&o.op);}
  tube(p,r,n,c,o){return this.raw(fdTube(p,r,n,c,o),o&&o.op);}
  sheet(P,nu,nv,c,o){return this.raw(fdSheet(P,nu,nv,c,o),o&&o.op);}
  // たれ下がる線（電線・ひも）
  wire(p,q,sag,r,c,n){const A=[];n=n||6;for(let i=0;i<=n;i++){const t=i/n;A.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t]);}return this.tube(A,r,5,c);}
  // 取り外す：範囲にすっぽり入る物。c があればその色だけ、f があれば条件に合う物だけ
  cut(a0,y0,b0,a1,y1,b1,f){const e=.004,I=p=>p.bb&&p.bb[0]>=a0-e&&p.bb[1]>=y0-e&&p.bb[2]>=b0-e&&p.bb[3]<=a1+e&&p.bb[4]<=y1+e&&p.bb[5]<=b1+e&&(!f||(typeof f==='string'?p.c===f:f(p)));const out=this.o.filter(I);this.o=this.o.filter(p=>!I(p));return out;}
  // 一番広い色
  static main(A,sat){const m={};for(const p of A){if(p.k==='F')continue;const s=(p.bb[3]-p.bb[0]),h=(p.bb[4]-p.bb[1]),d=(p.bb[5]-p.bb[2]);if(sat&&fdSat(p.c)<sat||p.o&&p.o.em)continue;m[p.c]=(m[p.c]||0)+s*h+h*d+d*s;}let b=null;for(const k in m)if(!b||m[k]>m[b])b=k;return b;}
  // ねじ・びょう：面の向き n（'b-' 手前・'b+' 奥・'a-'・'a+'・'y+'）
  screw(n,a,y,b,r,c){r=r||.01;const h=r*.5,s=n[1]==='-'?-1:1,A=n[0],p=A==='a'?a:A==='b'?b:y,pr=[[r,p],[r*.75,p+s*h]];this.raw(fdLathe(A,A==='y'?a:A==='a'?b:a,A==='y'?b:y,pr,6,c||'#8e9296',{nob:1}));return this;}
  screws(n,L,r,c){for(const p of L)this.screw(n,p[0],p[1],p[2],r,c);return this;}
  // 四角い面の板と四すみのねじ。手前・奥・横
  plate(n,x0,y0,x1,y1,p,c,o){o=o||{};const s=n[1]==='-'?-1:1,t=o.t||.008,q=p+s*t,m=o.m||.025;if(n[0]==='b'){this.B(x0,y0,p,x1,y1,q,c);if(!o.ns)this.screws(n,[[x0+m,y0+m,q],[x1-m,y0+m,q],[x0+m,y1-m,q],[x1-m,y1-m,q]],o.r||.008,o.sc);}else{this.B(p,y0,x0,q,y1,x1,c);if(!o.ns)this.screws(n,[[q,y0+m,x0+m],[q,y0+m,x1-m],[q,y1-m,x0+m],[q,y1-m,x1-m]],o.r||.008,o.sc);}return this;}
  // 通気の羽板：暗い穴と斜めの板
  vent(n,x0,y0,x1,y1,p,c,k,dk){const s=n[1]==='-'?-1:1,h=(y1-y0)/k;const b=(u0,v0,u1,v1,d0,d1,cc)=>n[0]==='b'?this.B(u0,v0,p+s*d0,u1,v1,p+s*d1,cc):this.B(p+s*d0,v0,u0,p+s*d1,v1,u1,cc);b(x0,y0,x1,y1,0,.003,dk||'#16181a');
    for(let i=0;i<k;i++){const y=y0+h*i;if(n[0]==='b')this.raw([polyFace([[x0,y+h*.2,p+s*.004],[x1,y+h*.2,p+s*.004],[x1,y+h*.72,p+s*.014],[x0,y+h*.72,p+s*.014]],c,[(x0+x1)/2,y,p-s])]);else this.raw([polyFace([[p+s*.004,y+h*.2,x0],[p+s*.004,y+h*.2,x1],[p+s*.014,y+h*.72,x1],[p+s*.014,y+h*.72,x0]],c,[p-s,y,(x0+x1)/2])]);}return this;}
  // 取っ手：弓形の棒
  pull(n,a0,y0,b0,a1,y1,b1,d,r,c){const s=n[1]==='-'?-1:1,k=n[0]==='b'?2:n[0]==='a'?0:1,p=[a0,y0,b0],q=[a1,y1,b1],P=(t,o)=>{const v=[0,1,2].map(i=>p[i]+(q[i]-p[i])*t);v[k]+=s*o;return v;};this.tube([P(0,0),P(.02,d*.7),P(.1,d),P(.9,d),P(.98,d*.7),P(1,0)],r,6,c);return this;}
  // 丸い計器：手前向き
  gauge(a,y,b,r,v,c,o){o=o||{};this.latB(a,y,[[r*1.12,b],[r*1.12,b-.022],[r,b-.03],[r*.94,b-.018]],16,c||'#2a2d30');this.latB(a,y,[[r*.95,b-.017],[0,b-.0171]],16,o.f||'#e8e6dc');for(let i=0;i<=8;i++){const t=Math.PI*(1.2-1.4*i/8),C=Math.cos(t),S=Math.sin(t),q=r*.78,w=r*.9;this.raw([fdF([[a+C*q-S*r*.02,y+S*q+C*r*.02,b-.0185],[a+C*q+S*r*.02,y+S*q-C*r*.02,b-.0185],[a+C*w+S*r*.02,y+S*w-C*r*.02,b-.0185],[a+C*w-S*r*.02,y+S*w+C*r*.02,b-.0185]],i>6?'#c03028':'#26282a',[a,y,b],1)]);}
    const t=Math.PI*(1.2-1.4*(v==null?.5:v)),C=Math.cos(t),S=Math.sin(t);this.raw([fdF([[a-S*r*.06,y+C*r*.06,b-.02],[a+S*r*.06,y-C*r*.06,b-.02],[a+C*r*.8,y+S*r*.8,b-.02]],'#c03028',[a,y,b],1)]);this.latB(a,y,[[r*.1,b-.018],[r*.08,b-.024]],8,'#26282a');return this;}
  // つまみ：手前向き
  knob(a,y,b,r,c,o){this.latB(a,y,[[r*1.2,b],[r*1.2,b-.004],[r,b-.006],[r*.88,b-r*.9]],12,c||'#1c1e20');this.B(a-r*.1,y,b-r*.9-.003,a+r*.1,y+r*.8,b-r*.9,(o&&o.m)||'#e8e4da');return this;}
  // 床の上の小さい車輪
  caster(a,b,r,c){this.latA(b,r,[[r*.7,a-r*.45],[r,a-r*.35],[r,a+r*.35],[r*.7,a+r*.45]],10,'#1c1e20');this.B(a-r*.6,r,b-r*.35,a+r*.6,r*2.15,b+r*.35,c||'#8a8e92');return this;}
  // 首の長い蛇口：根元 a,y,b から手前へ
  tap(a,y,b,h,l,r,c,o){o=o||{};this.lat(a,b,[[r*2.1,y],[r*2.1,y+.012],[r*1.3,y+.03],[r*1.15,y+.06]],12,c);const p=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI;p.push([a,y+h+Math.sin(t)*l/2,b-l/2+Math.cos(t)*l/2]);}this.tube([[a,y+.03,b],[a,y+h*.6,b],...p,[a,y+h-.04,b-l]],r,8,c);this.lat(a,b-l,[[r*1.15,y+h-.065],[r*1.25,y+h-.035]],8,c);if(!o.nl){this.tube([[a+r,y+.045,b],[a+.04,y+.06,b],[a+.085,y+.075,b]],r*.55,6,c);}return this;}
  // 葉：根元から向き dir（ラジアン）へ、長さ l、起きる角度 up、先はたれる
  leaf(a,y,b,dir,l,w,up,c,o){o=o||{};const n=o.n||4,dr=o.dr==null?1.3:o.dr,L=[],R=[],M=[],C=Math.cos(dir),S=Math.sin(dir);let x=0,h=0;for(let i=0;i<=n;i++){const t=i/n,ww=w*(o.sh?Math.sin(Math.PI*Math.min(1,.12+t*.88)):(1-t)*(.4+1.6*Math.min(1,t*3))*.75);const ang=up-dr*t;if(i){x+=Math.cos(ang)*l/n;h+=Math.sin(ang)*l/n;}const ca=a+C*x,cb=b+S*x,fold=ww*.28;L.push([ca-S*ww/2,y+h+fold,cb+C*ww/2]);R.push([ca+S*ww/2,y+h+fold,cb-C*ww/2]);M.push([ca,y+h,cb]);}
    const f=[],c2=fdD(c,.86);for(let i=0;i<n;i++)for(const [E,cc] of[[L,c],[R,c2]]){const v=i===n-1?[M[i],M[i+1],E[i]]:[M[i],M[i+1],E[i+1],E[i]];const F=polyFace(v,cc);if(F.n[1]<0)F.n=F.n.map(z=>-z);f.push(F);}this.raw(f);return this;}
  // 鉢植えの葉の束
  bush(a,y,b,k,l,w,c,sd,o){o=o||{};const R=rng(sd||7);for(let i=0;i<k;i++){const t=i/k,g=R();this.leaf(a,y+(o.st||0)*t,b,i*2.4+g*.5,l*(.7+.5*R()),w*(.8+.4*R()),(o.u0==null?1.35:o.u0)-(o.u1==null?.9:o.u1)*(1-t)*(.6+.6*R()),fdD(c,.82+.36*R()),o);}return this;}
  // 札：線の入った小さな板
  label(n,x0,y0,x1,y1,p,c,k){const s=n[1]==='-'?-1:1,b=(u0,v0,u1,v1,d,cc)=>n[0]==='b'?this.B(u0,v0,p,u1,v1,p+s*d,cc):this.B(p,v0,u0,p+s*d,v1,u1,cc);b(x0,y0,x1,y1,.004,c||'#e6e0cc');const w=x1-x0,h=y1-y0;for(let i=0;i<(k||3);i++)b(x0+w*.12,y1-h*(.22+i*.24)-h*.07,x1-w*(i%2?.4:.14),y1-h*(.22+i*.24),.0055,'#3a3a38');return this;}
  // 電源の線と差し込み
  cord(p,c){this.tube(p,.011,5,c||'#1a1c1e');return this;}
}
/* ---- 仕上げ：op を面にする ---- */
function fdFinish(ops){const out=[],mn=ops.length>170?.075:ops.length>110?.05:.036;/* 部品の多い棚などは、小さい物の角を落とさない */
  const add=(f,o,sm)=>{o=o||{};out.push({f,em:!!o.em,glow:o.glow||0,win:!!o.win,sm:sm?1:0});};
  for(const p of ops){const o=p.o||{};
    if(p.k==='B'){const [a0,y0,b0,a1,y1,b1]=p.bb,s=[a1-a0,y1-y0,b1-b0].sort((x,y)=>x-y);
      if(o.em||o.top||s[0]<mn||s[1]<.055||p.np){const q=boxPart(a0,y0,b0,a1,y1,b1,p.c,o);add(q.faces,o);}else add(fdBox(a0,y0,b0,a1,y1,b1,p.c,Math.max(.004,Math.min(.018,s[0]*.12,s[1]*.1)),y0>.55&&s[1]>.12),o);}
    else if(p.k==='P'){const [a,b,r,y0,y1,n0]=p.a,h=y1-y0;if(n0<=5||n0<=6&&r<.03||h<=0){add(prismY(a,b,r,y0,y1,n0,p.c,o).faces,o);continue;}const n=Math.max(Math.min(n0,24),r>.3?24:r>.14?18:r>.05?12:r>.025?10:8),e=Math.min(.014,r*.16,h*.3),c=p.c;
      if(o.top||o.em||r<.02)add(fdLathe('y',a,b,[[r,y0],[r,y1]],n,c,{nob:1}),o,1);else add(fdLathe('y',a,b,[[r,y0],[r,y1-e],[r-e,y1]],n,c,{nob:1}),o,1);if(o.top){const F=out[out.length-1].f;F[F.length-1].c=fdHx(o.top);}}
    else if(p.k==='C'){const [a0,b0,a1,b1,y,r,n0]=p.a,al=Math.abs(a1-a0)>=Math.abs(b1-b0);const n=n0<=5?n0:Math.max(Math.min(n0,24),r>.3?24:r>.14?18:r>.05?12:8),t0=al?Math.min(a0,a1):Math.min(b0,b1),t1=al?Math.max(a0,a1):Math.max(b0,b1),e=r<.03||t1-t0<.03?0:Math.min(.012,r*.14,(t1-t0)*.25);
      add(fdLathe(al?'a':'b',al?(b0+b1)/2:(a0+a1)/2,y,e?[[r-e,t0],[r,t0+e],[r,t1-e],[r-e,t1]]:[[r,t0],[r,t1]],n,p.c),o,n>5);}
    else if(p.k==='M'){const [a0,y0,b0,a1,y1,b1,w]=p.a,l=Math.hypot(a1-a0,y1-y0,b1-b0);if(l<1e-4)continue;if(w<=.042&&!fdWood(p.c))add(fdTube([[a0,y0,b0],[a1,y1,b1]],w*.54,w<.016?5:w<.028?6:8,p.c),o,1);else add(beamPart([a0,y0,b0],[a1,y1,b1],w,p.c).faces,o);}
    else if(p.k==='Q'){const [a0,a1]=p.a,ring=a=>p.pr.map(([b,y])=>[a,y,b]),A=ring(a0),D=ring(a1),R=[0,0,0];for(const v of A.concat(D))for(let q=0;q<3;q++)R[q]+=v[q]/A.length/2;const f=[];for(let i=0;i<A.length;i++){const j=(i+1)%A.length;f.push(polyFace([A[i],A[j],D[j],D[i]],p.c,R));}f.push(fdF(A,p.c,R,1),fdF(D,p.c,R,1));add(f,o,p.pr.length>=8);}
    else if(p.k==='F')add(p.f,o,p.sm);}
  return out;}
/* 広くて何もない横の面に、木なら枠、金属なら点検板とねじを付ける */
const FDMC=/設備|施設|持ち場|操縦|水まわり/;
function fdPanels(K){const d=K.d,W=d.w,D=d.d,bx=K.o.filter(p=>p.k==='B'&&!(p.o&&p.o.em)),all=K.o.filter(p=>p.bb);let left=4,vn=0;
  for(const p of bx){if(left<=0)break;const [a0,y0,b0,a1,y1,b1]=p.bb;if(y1-y0<.34||!fdWood(p.c)&&Math.min(a1-a0,b1-b0)<.2)continue;
    for(const n of['a-','a+','b+','b-']){const A=n[0]==='a',s=n[1]==='-'?-1:1,u0=A?b0:a0,u1=A?b1:a1,f=A?(s<0?a0:a1):(s<0?b0:b1);if(u1-u0<.3||(u1-u0)*(y1-y0)<.2||left<=0)continue;if(s<0?f<.012:f>(A?W:D)-.012)continue;
      let cov=0;for(const q of all){if(q===p)continue;const g=q.bb,x0=A?g[0]:g[2],x1=A?g[3]:g[5];if(s<0?!(x0<f-.001&&x1>f-.3):!(x1>f+.001&&x0<f+.3))continue;const v0=A?g[2]:g[0],v1=A?g[5]:g[3];cov+=Math.max(0,Math.min(u1,v1)-Math.max(u0,v0))*Math.max(0,Math.min(y1,g[4])-Math.max(y0,g[1]));}
      if(cov>.03*(u1-u0)*(y1-y0))continue;left--;const w=u1-u0,h=y1-y0,m=Math.min(.05,w*.1),t=.008,put=(x0,v0,x1,v1,c,tt)=>A?K.B(f,v0,x0,f+s*(tt||t),v1,x1,c):K.B(x0,v0,f,x1,v1,f+s*(tt||t),c);
      if(fdWood(p.c)){const c=fdD(p.c,.9),e=.012,z=Math.min(.08,w*.14);put(u0+e,y0+e,u0+z,y1-e,c);put(u1-z,y0+e,u1-e,y1-e,c);put(u0+z,y0+e,u1-z,y0+z,c);put(u0+z,y1-z,u1-z,y1-e,c);if(h>1.2)put(u0+z,(y0+y1)/2-z/2,u1-z,(y0+y1)/2+z/2,c);}
      else{const c=fdLum(p.c)>.35?fdD(p.c,.93):fdM(p.c,'#ffffff',.07),yy=h>1.1?y0+h*.46:y1-m;put(u0+m,y0+m,u1-m,yy,c);if(h>1.1)put(u0+m,yy+.03,u1-m,y1-m,c);const q=f+s*t,L=[];for(const [v0,v1] of h>1.1?[[y0+m,yy],[yy+.03,y1-m]]:[[y0+m,yy]])for(const u of[u0+m+.03,u1-m-.03])for(const v of[v0+.03,v1-.03])L.push(A?[q,v,u]:[u,v,q]);K.screws(n,L,.009,fdLum(p.c)>.35?'#83888c':'#6e7276');
        if(w>.4&&h>.5&&FDMC.test(d.cat)&&!vn){vn=1;const vy=y0+m+.07,vh=Math.min(.16,h*.2),mx=(u0+u1)/2,vw=Math.min(.16,w*.22);K.vent(n,mx-vw,vy,mx+vw,vy+vh,q,fdM(c,'#000000',.12),4);}}}}}
function furnShape(t,tier){const h=t+'#'+tier;let g=FDC.get(h);if(g)return g;const d=ITEMS[t],tb=d.tiers?Math.max(0,Math.min(2,tier)):tier,K=new FdKit([],t,tb,d),c0=CURIT;CURIT={t,tier:tb};
  try{d.build(...['B','P','C','M','Q'].map(k=>(...a)=>{K[k](...a);}));const bk=K.o.slice();try{if(FDX[t])FDX[t](K,tb);if(!FDNP.has(t)&&!/^(tk|bs)/.test(t)&&!(d.tiers&&tier<0))fdPanels(K);}catch(e){console.warn('家具の作り込みに失敗：'+t,e);K.o=bk;}
    if(d.tiers&&tier>=2&&d.use&&d.use.kind==='sleep'){const b3=K.o.slice();try{fdBedDress(K,tier);}catch(e){console.warn('寝台の飾りの作り直しに失敗：'+t,e);K.o=b3;}}
    if(d.tiers&&(tier<0||tier>2)){const b2=K.o.slice();try{(tier<0?fdLow:fdTop)(K);}catch(e){console.warn('見た目の段階の作りに失敗：'+t,e);K.o=b2;}}}finally{CURIT=c0;}
  FDCAT=d.cat||'';g=fdFinish(K.o);if(d.tiers&&tier<0)fdRecol(g,fdLowC);else if(d.tiers&&tier>2)fdRecol(g,fdTopC);fdHold(g,t,d.tiers?tier:1);FDC.set(h,g);return g;}
/* 浮いた部品をなくす（作者の指示 2026-12-22）：道具で調べた表 FST（js/furn-seat.js）のとおりに、離れた部品を寄せる（m）・細い支えでつなぐ（r）・行き場のない小片を消す（d）。
   表は形ごとに面の数と座標の合計を覚えていて、形を変えたのに表が古いときは何もしない（記録に出す）。家具の形を変えたら作り直す。 */
function fdHold(g,t,k){const T=typeof FST!=='undefined'&&!window.FDSTOFF&&FST[t+'#'+k];if(!T)return;const L=[];let s=0;for(const p of g)for(const f of p.f){L.push(f);for(const v of f.v)s+=v[0]+v[1]*2+v[2]*3;}
  if(L.length!==T[0]||Math.abs(Math.round(s*10)-T[1])>1){console.warn('浮き止めの表が古い：'+t+'#'+k);return;}const del=new Set(),each=(R,fn)=>{for(let i=0;i<R.length;i+=2)for(let q=0;q<R[i+1];q++)fn(L[R[i]+q]);};
  for(const o of T[2]){if(o[0]==='m')each(o[1],f=>{const d=o[2];f.v=f.v.map(v=>[v[0]+d[0],v[1]+d[1],v[2]+d[2]]);if(f.fc)f.fc=f.fc.map((x,i)=>x+d[i]);});else if(o[0]==='d')each(o[1],f=>del.add(f));else g.push({f:fdTube([o[1],o[2]],o[3],8,o[4]),sm:1});}
  if(del.size)for(const p of g)p.f=p.f.filter(f=>!del.has(f));for(let i=g.length-1;i>=0;i--)if(!g[i].f.length)g.splice(i,1);}
const FDOFF=new Set(['door','wall']);
function furnEmit(it,d,W2,base,out){if(FDOFF.has(it.t)||it.furnOld)return false;const g=furnShape(it.t,tierOf(it)),o=W2(0,0),a=W2(1,0),b=W2(0,1),ax=a[0]-o[0],az=a[1]-o[1],bx=b[0]-o[0],bz=b[1]-o[1];
  for(const p of g){const F=new Array(p.f.length);let cx=0,cy=0,cz=0;for(let i=0;i<F.length;i++){const f=p.f[i],v=new Array(f.v.length);let x=0,y=0,z=0;for(let q=0;q<v.length;q++){const u=f.v[q],w=v[q]=[o[0]+u[0]*ax+u[2]*bx,base+u[1],o[1]+u[0]*az+u[2]*bz];x+=w[0];y+=w[1];z+=w[2];}const n=[f.n[0]*ax+f.n[2]*bx,f.n[1],f.n[0]*az+f.n[2]*bz],l=v.length,g2={v,n,c:f.c,s:shadeOf(n),fc:[x/l,y/l,z/l]};if(f.hd)g2.hd=1;F[i]=g2;cx+=x/l;cy+=y/l;cz+=z/l;}
    const l=F.length||1,r={faces:F,cx:cx/l,cy:cy/l,cz:cz/l,em:p.em,sun:false,glow:p.glow,win:p.win,item:it.id};if(p.sm)r.sm=1;out.push(r);}
  return true;}

/* ==== 見た目の段階を5つに（作者の指示 2026-12-22「今の家具のさらに一つ上と一つ下のランクを作って」「今までのものと雰囲気を変えすぎず、過度にボロくしたり華美にならないように」） ====
   -1 簡素：ありあわせの形から、上に載った色物の小物を間引き、自動の点検板を付けず、色をくすんだ生地・白木に寄せる（壊れた所は足さない）
    3 特注：上等の形から、真ちゅうを落ち着いた古銅に、木を深い胡桃色にそろえ、台輪・天板の縁取り・吊り戸の下の灯り・脚の金具を足す（飾りは増やさない）
   ありあわせ・ふつう・上等（0・1・2）は今までの形のまま。 */
const fdHSV=c=>{const [r,g,b]=c.map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;}return[h,M?d/M:0,M];};
const fdDes=(c,k)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(v=>l+(v-l)*k);},fdMix=(c,d,k)=>c.map((v,i)=>v+(d[i]-v)*k),fdCl=c=>c.map(v=>Math.max(0,Math.min(255,Math.round(v))));
const fdIsWood=c=>{const [h,s,v]=fdHSV(c);return h>=12&&h<=42&&s>.22&&s<.75&&v>.18&&v<.85;},fdIsBrass=c=>{const [h,s,v]=fdHSV(c);return h>=34&&h<=58&&s>.42&&v>.5;};
const FDGEAR=/設備|施設|持ち場|操縦/;let FDCAT='';
function fdLowC(c){const [h,s,v]=fdHSV(c);if(v<.12)return c;if(fdIsBrass(c))return fdMix(fdDes(c,.3),[128,124,112],.4);if(fdIsWood(c))return fdMix(fdDes(c,.7),[142,130,112],.32).map(x=>x*1.04);if(s>.15)return FDGEAR.test(FDCAT)?fdDes(c,.75):fdMix(fdDes(c,.58),[150,142,124],.2).map(x=>x*1.04);return fdMix(c,[150,146,138],.12);}
// 特注の色：同じ色の仲間の中で、落ち着いた深い色へ寄せる（色の向きは変えない）
const FDTP=[[0,[112,48,46]],[22,[150,96,62]],[42,[170,134,86]],[70,[92,104,66]],[120,[58,86,66]],[175,[52,86,92]],[215,[54,70,104]],[265,[78,62,96]],[320,[110,56,78]],[360,[112,48,46]]];
function fdTopC(c){const [h,s,v]=fdHSV(c);if(v<.1)return c;if(fdIsBrass(c))return fdMix(c,[160,124,76],.45);if(fdIsWood(c))return fdMix(c,v>.5?[150,106,72]:v>.3?[104,68,46]:[72,46,32],.35);
  if(FDGEAR.test(FDCAT))return c;if(s<.12)return v>.75?fdMix(c,[236,228,210],.45):c;let i=0;while(FDTP[i+1][0]<h)i++;const [h0,c0]=FDTP[i],[h1,c1]=FDTP[i+1],t=(h-h0)/(h1-h0),T=fdMix(c0,c1,t),l=c[0]*.3+c[1]*.59+c[2]*.11,lt=T[0]*.3+T[1]*.59+T[2]*.11,k=Math.max(.75,Math.min(1.5,l/lt));
  return fdMix(c,T.map(x=>x*k),Math.min(.75,.35+s*.5));}
const FDKEEP=new Set();
/* 上等・特注の寝台（作者の指摘 2026-12-22「上等と特注のベッドの追加パーツがおかしい」）：
   上等の形に入っていた硬い板の掛け布（掛け布団に食いこんで青い模様が透けていた）・箱のような飾りまくら・下にぶら下がる金の房・寝台の足もとからはみ出す敷物を外し、
   柔らかい掛け布と、ふくらんだ飾りまくらに作り直す。 */
function fdBedDress(K,tier){{const R=K.o.filter(p=>p.bb&&isFinite(p.bb[0])&&p.bb[4]<.016&&p.bb[1]<.015&&!(p.o&&p.o.em)),big=R.filter(p=>(p.bb[3]-p.bb[0])*(p.bb[5]-p.bb[2])>.15&&fdSat(p.c)>.3);if(big.length){const g=new Set(R.filter(p=>big.some(q=>p.bb[0]>=q.bb[0]-.03&&p.bb[3]<=q.bb[3]+.03&&p.bb[2]>=q.bb[2]-.03&&p.bb[5]<=q.bb[5]+.03)));K.o=K.o.filter(p=>!g.has(p));}}/* 寝台の足もとの敷物 */
  const O=K.o.filter(p=>p.bb&&isFinite(p.bb[0])),RUN='#6a2a2a',ACC='#7a2a3a',TR='#c8a050',run=O.filter(p=>p.k==='B'&&p.c===RUN),acc=O.filter(p=>p.k==='B'&&p.c===ACC);if(!run.length&&!acc.length)return;
  const ov=(p,q,e)=>p.bb[0]<q.bb[3]+e&&p.bb[3]>q.bb[0]-e&&p.bb[1]<q.bb[4]+e&&p.bb[4]>q.bb[1]-e&&p.bb[2]<q.bb[5]+e&&p.bb[5]>q.bb[2]-e,gone=new Set([...run,...acc]);
  for(const p of O)if(p.c===TR&&[...run,...acc].some(q=>ov(p,q,.06)))gone.add(p);
  for(const p of O)if((p.c==='#7a2a2a'||p.c==='#5a1e22')&&p.bb[4]<.015)gone.add(p);/* 敷物 */
  K.o=K.o.filter(p=>!gone.has(p));const rest=K.o.filter(p=>p.bb&&isFinite(p.bb[0])),t3=tier>2,cR=t3?'#c9b28c':'#7a3434',cS=t3?'#8a4a38':'#a8884e';
  // 掛け布：一番上の面（上の段は横の板・寝台の段ごと）
  let tops=run.filter(p=>p.bb[4]-p.bb[1]<.03&&p.bb[3]-p.bb[0]>.4);if(!tops.length){const sd=run.filter(p=>p.bb[4]-p.bb[1]>.05).sort((x,y)=>x.bb[0]-y.bb[0]);if(sd.length>=2){const L=sd[0],R=sd[sd.length-1];tops=[{bb:[L.bb[3],L.bb[4]-.01,Math.min(L.bb[2],R.bb[2]),R.bb[0],Math.max(L.bb[4],R.bb[4]),Math.max(L.bb[5],R.bb[5])]}];}}
  for(const p of O)if(p.bb[4]<.015&&(p.c==='#c8a040'||p.c==='#c8a050')&&(p.bb[3]-p.bb[0]>.15||p.bb[5]-p.bb[2]>.15))gone.add(p);/* 敷物の縁 */
  K.o=K.o.filter(p=>!gone.has(p));for(const p of K.o)if(p.c==='#c8a040')p.c='#8f7448';
  for(const p of K.o)if(p.k==='B'&&(p.c==='#b83737'||p.c==='#e2cca1')){p.bb=p.bb.slice();p.bb[1]+=.027;p.bb[4]+=.027;}/* 寝台の上の本が掛け布団に食いこまないように */
  for(const q of tops){const [a0,,b0,a1,y,b1]=q.bb;{const cut=K.o.filter(p=>p.k!=='F'&&p.bb&&isFinite(p.bb[0])&&p.bb[4]-p.bb[1]<.05&&p.bb[4]>y-.08&&p.bb[1]<y+.06&&p.bb[1]>.2&&p.bb[0]<a1&&p.bb[3]>a0&&p.bb[2]>=b0-.04&&p.bb[5]<=b1+.04&&!(p.o&&p.o.em)&&(p.bb[3]-p.bb[0])<(a1-a0)*.8);if(cut.length){const g=new Set(cut);K.o=K.o.filter(p=>!g.has(p));}}/* 掛け布の下に敷いてあった板のような布・小物 */let yt=y-.012;const cx=(a0+a1)/2;
    for(const p of K.o){if(p.k==='F'){for(const f of p.f)for(const v of f.v)if(v[0]>a0+.05&&v[0]<a1-.05&&v[2]>b0&&v[2]<b1&&v[1]<y+.15&&v[1]>y-.2)yt=Math.max(yt,v[1]);}else if(p.bb&&isFinite(p.bb[0])&&p.bb[0]<cx&&p.bb[3]>cx&&p.bb[2]<b1&&p.bb[5]>b0&&p.bb[4]<y+.15&&p.bb[4]>y-.2&&p.bb[3]-p.bb[0]>.3)yt=Math.max(yt,p.bb[4]);}
    const side=run.filter(p=>p!==q&&p.bb[4]-p.bb[1]>.05&&Math.abs(p.bb[2]-b0)<.05),dr=side.length?Math.min(.2,yt-Math.min(...side.map(p=>p.bb[1]))):.16,e0=Math.min(...side.map(p=>p.bb[0]),a0+.01)-.004,e1=Math.max(...side.map(p=>p.bb[3]),a1-.01)+.004,w=e1-e0,L=w+dr*2,yy=yt+.006;
    K.sheet((u,v)=>{const sL=u*L,bb=b0+(b1-b0)*v;let x,yv;if(sL<dr){x=e0;yv=yy-(dr-sL);}else if(sL>L-dr){x=e1;yv=yy-(sL-(L-dr));}else{x=e0+(sL-dr);yv=yy+Math.sin((sL-dr)/w*Math.PI)*.012;}const r=.018;if(sL>dr-r&&sL<dr+r){const t=(sL-(dr-r))/(2*r);x=e0+(1-Math.cos(t*Math.PI/2))*r*.6;yv=yy-(1-Math.sin(t*Math.PI/2))*r;}if(sL>L-dr-r&&sL<L-dr+r){const t=(sL-(L-dr-r))/(2*r);x=e1-(1-Math.sin(t*Math.PI/2))*r*.6;yv=yy-(1-Math.cos(t*Math.PI/2))*r;}return[x,yv+Math.sin(x*31)*.003,bb];},
      28,2,(u,v)=>{const sL=u*L-dr,q=(b1-b0);return null||cR;},{two:.008});
    for(const f of[.18,.82]){const bm=b0+(b1-b0)*f;K.sheet((u,v)=>{const sL=u*L;let x,yv;if(sL<dr){x=e0-.002;yv=yy-(dr-sL);}else if(sL>L-dr){x=e1+.002;yv=yy-(sL-(L-dr));}else{x=e0+(sL-dr);yv=yy+.002+Math.sin((sL-dr)/w*Math.PI)*.012;}return[x,yv+Math.sin(x*31)*.003,bm-.012+.024*v];},28,1,cS,{two:.004});}}
  // 飾りまくら：枕に立てかけた、ふくらんだ小さいまくら
  for(const q of acc){if(acc.some(o=>o!==q&&Math.abs(o.bb[0]-q.bb[0])<.05&&Math.abs(o.bb[1]-q.bb[1])<.2&&o.bb[2]<q.bb[2]))continue;/* 同じ場所は手前の1つだけ */const [a0,y0,b0,a1,y1,b1]=q.bb;const ac=(a0+a1)/2,bc=(b0+b1)/2;K.pil(ac-.16,y0,bc-.05,ac+.16,y0+.085,bc+.17,t3?'#8a5a48':'#8a3a40',{r:.035,cr:.045,tilt:[-.9,y0,bc-.05]});}}function fdRecol(g,f){for(const p of g){if(p.em||p.win)continue;for(const F of p.f)if(!FDKEEP.has(F.c.join()))F.c=fdCl(f(F.c));}}
// 上に載った小さい物（瓶・小箱・本など）か
function fdResting(K,p){const b=p.bb;if(!b||!isFinite(b[0])||p.o&&p.o.em)return false;if(Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])>.17||b[1]<.03)return false;
  for(const q of K.o){if(q===p||!q.bb||!isFinite(q.bb[0]))continue;const g=q.bb;if(Math.abs(g[4]-b[1])>.012)continue;if((g[3]-g[0])*(g[5]-g[2])<(b[3]-b[0])*(b[5]-b[2])*2.5)continue;if(g[0]-.01<=b[0]&&g[3]+.01>=b[3]&&g[2]-.01<=b[2]&&g[5]+.01>=b[5])return true;}return false;}
function fdLow(K){let n=0;const ad=[];
  K.o=K.o.filter(p=>{if(p.k==='F'||!p.bb||!isFinite(p.bb[0])||p.o&&p.o.em)return true;const b=p.bb;
    if(fdResting(K,p)&&fdSat(p.c)>=.28)return(n++)%2===1;/* 色物の小物を半分ほど減らす */
    if(b[1]<.006&&b[4]-b[1]<.02&&(b[3]-b[0])*(b[5]-b[2])>.25&&fdSat(p.c)>.2)return false;/* 敷物 */
    return true;});
  const R=rng(7+K.t.length*13);let st=2,wr=3;
  for(const p of K.o){if(p.k!=='B'||!p.bb||p.o&&p.o.em)continue;const [a0,y0,b0,a1,y1,b1]=p.bb,w=a1-a0,h=y1-y0,dp=b1-b0,c=fdHx(p.c),[,sat,v]=fdHSV(c);
    // 布の広い上の面に、薄いしみ
    if(st>0&&!fdIsWood(c)&&sat>.12&&v>.25&&w>.45&&dp>.45&&h>.04&&!FDGEAR.test(K.d.cat||'')){st--;const u=a0+w*(.2+R()*.4),q=b0+dp*(.25+R()*.4),r=Math.min(w,dp)*(.12+R()*.08);ad.push(['B',u-r,y1,q-r*.7,u+r,y1+.003,q+r*.7,fdD(p.c,.86)]);ad.push(['B',u-r*.5,y1,q-r*1.1,u+r*.9,y1+.0032,q+r*.4,fdD(p.c,.9)]);}
    // 木の箱の手前の上の角が、こすれて色が抜けている
    if(wr>0&&fdIsWood(c)&&w>.35&&h>.2&&b0>.005){wr--;ad.push(['B',a0+w*.08,y1-.012,b0-.003,a0+w*(.4+R()*.4),y1-.002,b0+.002,fdM(p.c,'#d8cbb0',.35)]);}}
  // 布の粘着テープで、割れ・ほころびを留めてある（1〜2か所）
  {const T='#8e8a80',L=K.o.filter(p=>p.k==='B'&&fdBBok(p)&&!(p.o&&p.o.em)&&p.bb[1]>.02).map(p=>{const b=p.bb;return[p,(b[3]-b[0])*(b[5]-b[2]),(b[3]-b[0])*(b[4]-b[1])];}).filter(x=>x[1]>.12||x[2]>.12).sort((x,y)=>Math.max(y[1],y[2])-Math.max(x[1],x[2]));let k=0;
    for(const [p,top,fr] of L){if(k>=2)break;const [a0,y0,b0,a1,y1,b1]=p.bb;if(K.o.some(q=>q!==p&&fdBBok(q)&&q.bb[1]>=y1-.003&&q.bb[1]<y1+.05&&q.bb[0]<(a0+a1)/2+.1&&q.bb[3]>(a0+a1)/2-.1&&q.bb[2]<b0+.2&&q.bb[5]>b0))continue;const u=a0+(a1-a0)*(.3+.35*k),ln=Math.min(.22,(b1-b0)*.5);
      if(top>=fr){ad.push(['B',u-.025,y1,b0-.004,u+.025,y1+.003,b0+ln,T],['B',u-.025,y1-Math.min(.06,(y1-y0)*.6),b0-.004,u+.025,y1,b0-.001,T]);}else{const yy=y0+(y1-y0)*(.35+.3*k);ad.push(['B',u-.09,yy-.022,b0-.004,u+.09,yy+.022,b0-.001,T]);}k++;}}
  for(const q of ad){const [k,...a]=q;K[k](...a);}}
const FDARM={sofa:[.05,.21,.36,.62],armchair:[.8,.95,.36,.62],sofabed:[.05,.24,.36,.62]},FDTHR='#c4ad86',FDTHS='#8a4a38',FDSTONE='#d6cdbd',FDVEIN='#b9ae9c',FDPAD='#3e4a3a',FDLIN='#d9cfb8';for(const c of['#c9b28c','#8a5a48','#7a3434','#a8884e',FDSTONE,FDVEIN,FDTHR,FDTHS,FDPAD,FDLIN])FDKEEP.add(hx(c).join());
const fdBBok=q=>q.bb&&isFinite(q.bb[0]);
function fdTop(K){const d=K.d,ad=[],isW=p=>fdIsWood(fdHx(p.c)),O=K.o.filter(fdBBok),nm=d.name||'',cat=d.cat||'';let led=0,quilt=0,shl=0;
  const above=(p,dy)=>O.some(q=>q!==p&&q.bb[1]>=p.bb[4]-.005&&q.bb[1]<p.bb[4]+dy&&q.bb[0]<p.bb[3]-.02&&q.bb[3]>p.bb[0]+.02&&q.bb[2]<p.bb[5]-.02&&q.bb[5]>p.bb[2]+.02&&(q.bb[3]-q.bb[0])*(q.bb[5]-q.bb[2])>(p.bb[3]-p.bb[0])*(p.bb[5]-p.bb[2])*.5);
  for(const p of K.o){if(p.k!=='B'||p.o&&p.o.em||!fdBBok(p))continue;const [a0,y0,b0,a1,y1,b1]=p.bb,w=a1-a0,h=y1-y0,dp=b1-b0,c=fdHx(p.c),[,sat,v]=fdHSV(c);
    // 調理台・洗面台の天板：明るい石の板に細い筋
    if(!isW(p)&&sat<.2&&v>.62&&h>=.015&&h<=.07&&y0>.6&&y0<1.1&&w>.3&&dp>.3&&/台所|水まわり/.test(cat)){p.c=FDSTONE;const R=rng(Math.round(a0*97+b0*31));for(let i=0;i<2;i++){const u=a0+w*(.2+R()*.6),t=b0+dp*(.2+R()*.5);ad.push(['M',u-w*.18,y1+.001,t,u+w*.2,y1+.001,t+dp*(R()-.5)*.4,.006,FDVEIN]);}ad.push(['B',a0,y1-h*.5,b0-.003,a1,y1-h*.38,b0+.001,FDVEIN]);}
    // 台輪：床に着いた木の箱を少し上げ、奥へ引いた暗い台を入れる
    if(y0<.012&&h>.35&&w>.3&&dp>.25&&isW(p)){p.bb[1]=.055;ad.push(['B',a0+.025,0,b0+.03,a1-.025,.056,b1-.01,fdD(p.c,.45)]);}
    // 吊り戸棚の下の灯り
    if(led<2&&y0>1.05&&h>.25&&w>.4&&dp>.2&&dp<.6&&isW(p)&&!O.some(q=>q!==p&&q.bb[4]<=y0+.01&&q.bb[4]>y0-.35&&q.bb[0]<a1&&q.bb[3]>a0&&q.bb[2]<b1&&q.bb[5]>b0&&q.bb[5]-q.bb[2]>.15)){led++;ad.push(['B',a0+.05,y0-.012,b0+.03,a1-.05,y0,b0+.055,'#fff0d0',{em:1,glow:35}],['B',a0+.04,y0-.014,b0+.055,a1-.04,y0,b0+.07,fdD(p.c,.6)]);}
    // 棚板の下の灯り（本棚・飾り棚）
    if(shl<4&&/本棚|棚|飾り/.test(nm)&&isW(p)&&h<.05&&w>.35&&dp>.2&&y0>.4&&y0<1.9&&above(p,.35)){shl++;ad.push(['B',a0+.03,y0-.008,b0+.015,a1-.03,y0,b0+.03,'#fff0d0',{em:1,glow:28}]);}
    // 布の広い上の面に、細い縫い目の格子（キルト）
    if(quilt<2&&d.use&&d.use.kind==='sleep'&&!fdIsWood(c)&&sat>.12&&v>.2&&w>.55&&dp>.55&&h>=.03&&!FDGEAR.test(cat)&&!above(p,.08)){quilt++;const lc=fdD(p.c,.8),n=Math.max(2,Math.round(dp/.2)),m=Math.max(2,Math.round(w/.2));for(let i=1;i<n;i++){const b=b0+dp*i/n;ad.push(['B',a0+.03,y1,b-.004,a1-.03,y1+.003,b+.004,lc]);}for(let i=1;i<m;i++){const a=a0+w*i/m;ad.push(['B',a-.004,y1,b0+.03,a+.004,y1+.003,b1-.03,lc]);}}
    // 細い脚の先に金具
    if(y0<.012&&h>.15&&w<.09&&dp<.09&&isW(p)){ad.push(['B',a0-.004,0,b0-.004,a1+.004,.032,b1+.004,'#3c3834']);}}
  // 寝台：頭の板に、布を張った板とボタン、読書灯
  if(d.use&&d.use.kind==='sleep'&&d.w>=1){const hb=O.filter(p=>p.k==='B'&&isW(p)&&p.bb[4]>.75&&p.bb[4]<1.4&&p.bb[4]-p.bb[1]>.35&&p.bb[3]-p.bb[0]>.5&&p.bb[5]-p.bb[2]<.14).sort((x,y)=>(y.bb[3]-y.bb[0])*(y.bb[4]-y.bb[1])-(x.bb[3]-x.bb[0])*(x.bb[4]-x.bb[1]))[0];
    if(hb){const [a0,y0,b0,a1,y1,b1]=hb.bb,s=(b0+b1)/2>d.d/2?-1:1,f=s<0?b0:b1,top=Math.min(y1-.05,y0+(y1-y0)*.92),bot=Math.max(y0+.04,.56),mm=O.filter(q=>q.k==='B'&&!fdIsWood(fdHx(q.c))&&fdSat(q.c)>.15&&!fdIsBrass(fdHx(q.c))&&q.bb[3]-q.bb[0]>.5).sort((x,y)=>(y.bb[3]-y.bb[0])*(y.bb[5]-y.bb[2])-(x.bb[3]-x.bb[0])*(x.bb[5]-x.bb[2]))[0],fc=mm?rgbHex(fdCl(fdMix(fdHx(mm.c),[200,188,166],.55))):'#b8ab94';
      if(top-bot>.12){const t0=f,t1=f+s*.065,n=Math.max(3,Math.round((a1-a0-.12)/.2)),w=(a1-a0-.12)/n;for(let i=0;i<n;i++)K.pil(a0+.06+i*w+.004,bot,Math.min(t0,t1),a0+.06+(i+1)*w-.004,top,Math.max(t0,t1),fc,{ax:'b',r:.045,cr:.03});
        K.B(a0+.05,top,Math.min(f,f+s*.035),a1-.05,top+.025,Math.max(f,f+s*.035),fdD(fc,.7));
        /* 読書灯：頭の板に留めた台から、短い腕で下向きの小さな笠を出す */
        const lb='#8f7448';for(const a of[a0+.14,a1-.14]){const yp=top-.07,bs=t1+s*.1;K.B(a-.022,yp-.045,Math.min(t1-s*.02,t1+s*.012),a+.022,yp+.045,Math.max(t1-s*.02,t1+s*.012),lb);
          K.tube([[a,yp,t1+s*.01],[a,yp+.035,t1+s*.04],[a,yp+.05,bs]],.007,6,lb);
          K.lat(a,bs,[[.012,yp+.065],[.024,yp+.055],[.048,yp-.01],[.05,yp-.016]],16,'#e8dcc0');K.lat(a,bs,[[.044,yp-.012],[0,yp-.01]],14,'#fff0d0',{op:{em:1,glow:40}});}}}}
  // 全体の大きさ
  let A0=1e9,A1=-1e9,Y1=-1e9,B0=1e9,B1=-1e9,wv=0,av=0;for(const p of O){if(p.o&&p.o.em)continue;const b=p.bb,vol=(b[3]-b[0])*(b[4]-b[1])*(b[5]-b[2]);A0=Math.min(A0,b[0]);A1=Math.max(A1,b[3]);Y1=Math.max(Y1,b[4]);B0=Math.min(B0,b[2]);B1=Math.max(B1,b[5]);av+=vol;if(isW(p))wv+=vol;}
  const topAt=(a,b,f)=>{let y=-1;for(const p of O)if(p.bb[0]<=a&&p.bb[3]>=a&&p.bb[2]<=b&&p.bb[5]>=b&&(!f||f(p))&&p.bb[4]<1.3)y=Math.max(y,p.bb[4]);return y;};
  // 背の高い木の収納：上に段の付いた笠木
  if(/寝室|居間|台所|食事|仕事/.test(cat)&&Y1>1.15&&wv>av*.45&&A1-A0>.4&&!(d.use&&d.use.kind==='sleep')){const wc=O.filter(p=>isW(p)&&p.bb[4]>Y1-.06&&p.bb[5]-p.bb[2]>.25&&p.bb[4]-p.bb[1]>.04).sort((x,y)=>(y.bb[3]-y.bb[0])-(x.bb[3]-x.bb[0]))[0];if(wc){const c=fdD(wc.c,.85),a0=wc.bb[0],a1=wc.bb[3],b0=wc.bb[2],b1=wc.bb[5],y=wc.bb[4];
      K.B(a0-.012,y,b0-.012,a1+.012,y+.025,b1,c);K.B(a0-.028,y+.025,b0-.03,a1+.028,y+.05,b1,fdD(wc.c,.95));K.B(a0-.02,y+.05,b0-.022,a1+.02,y+.062,b1,c);}}
  // 食卓：真ん中に麻の細い敷き布
  if(/テーブル|食卓/.test(nm)&&/台所|食事/.test(cat)&&!/ロー|ナイト|折り/.test(nm)&&d.w>=1&&d.d>=1){const w=d.w,dd=d.d,al=w>=dd,y=topAt(w/2,dd/2,isW);if(y>.5){if(al)K.B(.15,y,dd/2-.14,w-.15,y+.005,dd/2+.14,FDLIN).B(.15,y+.005,dd/2-.14,w-.15,y+.006,dd/2-.125,fdD(FDLIN,.8)).B(.15,y+.005,dd/2+.125,w-.15,y+.006,dd/2+.14,fdD(FDLIN,.8));else K.B(w/2-.14,y,.15,w/2+.14,y+.005,dd-.15,FDLIN);}}
  // 机：手前に革の下敷き
  if(/机/.test(nm)){const w=d.w,dd=d.d,wide=p=>isW(p)&&p.bb[3]-p.bb[0]>.6&&p.bb[4]-p.bb[1]<.1;let y=-1,bc=.3;for(const b of[.45,.5,.6,.3]){const t=topAt(w*.5,b,wide);if(t>.6){y=t;bc=b;break;}}if(y>.6){const f=O.filter(p=>wide(p)&&Math.abs(p.bb[4]-y)<.03).reduce((m,p)=>Math.min(m,p.bb[2]),9)+.05,e=Math.min(f+.36,dd-.08);K.B(w*.3,y,f,w*.7,y+.006,e,FDPAD).B(w*.3-.006,y,f-.006,w*.7+.006,y+.004,e+.006,'#2a2a24');}}
  // 長椅子・ひとり掛け：ひじ掛けに、たたんだ膝掛けを掛ける
  if(FDARM[K.t]){const [a0,a1,b0,b1]=FDARM[K.t];let best=null;for(const p of K.o){if(p.k!=='F')continue;const m=[9,9,9],x=[-9,-9,-9];for(const f of p.f)for(const v of f.v)for(let i=0;i<3;i++){m[i]=Math.min(m[i],v[i]);x[i]=Math.max(x[i],v[i]);}if(m[0]<a1&&x[0]>a0&&m[2]<=b0&&x[2]>=b1&&(!best||x[1]>best[1][1]))best=[m,x];}
    const vs=best?[1]:[],yt=best&&best[1][1],ao=best&&best[0][0],ai=best&&best[1][0];
    if(vs.length){const r=(ai-ao)/2+.014,ac=(ao+ai)/2,yc=yt-(ai-ao)/2,q0=b0+.02,q1=b1-.02,L=r+.13;/* 円の上をかぶせ、両わきへ垂らす */
      K.sheet((u,v)=>{const t=-1.75+u*3.5,b=q0+(q1-q0)*v,ang=Math.max(-1.35,Math.min(1.35,t));let x=ac+Math.sin(ang)*r,y=yc+Math.cos(ang)*r;if(Math.abs(t)>1.35){const e=(Math.abs(t)-1.35)/.4*.13;x=ac+Math.sign(t)*(Math.sin(1.35)*r+.004);y=yc+Math.cos(1.35)*r-e;}return[x,y,b+Math.sin(u*9)*.004];},14,3,(u,v)=>((u*14|0)%5===2?FDTHS:FDTHR),{two:.008,up:[0,1,0]});}}
  for(const q of ad){const [k,...a]=q;K[k](...a);}}
