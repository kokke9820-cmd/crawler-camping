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
function furnShape(t,tier){const h=t+'#'+tier;let g=FDC.get(h);if(g)return g;const d=ITEMS[t],K=new FdKit([],t,tier,d),c0=CURIT;CURIT={t,tier};
  try{d.build(...['B','P','C','M','Q'].map(k=>(...a)=>{K[k](...a);}));const bk=K.o.slice();try{if(FDX[t])FDX[t](K,tier);if(!FDNP.has(t)&&!/^(tk|bs)/.test(t))fdPanels(K);}catch(e){console.warn('家具の作り込みに失敗：'+t,e);K.o=bk;}}finally{CURIT=c0;}
  g=fdFinish(K.o);FDC.set(h,g);return g;}
const FDOFF=new Set(['door','wall']);
function furnEmit(it,d,W2,base,out){if(FDOFF.has(it.t)||it.furnOld)return false;const g=furnShape(it.t,tierOf(it)),o=W2(0,0),a=W2(1,0),b=W2(0,1),ax=a[0]-o[0],az=a[1]-o[1],bx=b[0]-o[0],bz=b[1]-o[1];
  for(const p of g){const F=new Array(p.f.length);let cx=0,cy=0,cz=0;for(let i=0;i<F.length;i++){const f=p.f[i],v=new Array(f.v.length);let x=0,y=0,z=0;for(let q=0;q<v.length;q++){const u=f.v[q],w=v[q]=[o[0]+u[0]*ax+u[2]*bx,base+u[1],o[1]+u[0]*az+u[2]*bz];x+=w[0];y+=w[1];z+=w[2];}const n=[f.n[0]*ax+f.n[2]*bx,f.n[1],f.n[0]*az+f.n[2]*bz],l=v.length,g2={v,n,c:f.c,s:shadeOf(n),fc:[x/l,y/l,z/l]};if(f.hd)g2.hd=1;F[i]=g2;cx+=x/l;cy+=y/l;cz+=z/l;}
    const l=F.length||1,r={faces:F,cx:cx/l,cy:cy/l,cz:cz/l,em:p.em,sun:false,glow:p.glow,win:p.win,item:it.id};if(p.sm)r.sm=1;out.push(r);}
  return true;}
