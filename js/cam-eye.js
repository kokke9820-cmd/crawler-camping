'use strict';
/* ==== 運転手の視点と「風景」のカメラ（作者の指示 2026-12-29） ====
   ・風景（CMODE.k='view'）：カメラを車両の屋根より高い所に置き、ほぼ水平に見る。車両は画面の下寄りに小さく、地平線と空が真ん中より上に広く入る。
   ・運転手の視点（CMODE.k='eye'）：操縦者の席から前を見る。運転席は、この視点だけの形として作る（車内や外観の形は変えない）。
     窓の形は、その車両の本物のガラスの面から取る。目から窓へ線を出し、ガラスの外が見えれば窓越し、ガラスが無い・装甲やブロックでふさがれていればモニター越しに、自動で決める。
     バギーと二輪は囲いが無いので、車両をそのまま席から描く。
   描く順番：風景をいつもどおり描く（自分の車両だけ描かない）→ 窓の所を残して壁を描く → 窓の外に見える自分の車両 → ガラスの汚れかモニターの走査線 → 計器盤とハンドル。 */
const EYV={on:false,dr:false,drv:-1,k:null,yaw:0,pit:0,z:1,S:null,M:null,err:0,sw:[0,0],
 // 運転席の種類ごとの色と、操る物（wheel＝丸ハンドル、stick＝2本の操縦かん、ship＝舵輪）
 ST:{bridge:{c:'#6d7060',d:'#2b2d2a',a:'#c9762c',h:'wheel'},bridge_ex:{c:'#8b7443',d:'#2a2a27',a:'#d8a02a',h:'stick'},bridge_dump:{c:'#8a7a5e',d:'#2f2b26',a:'#c8702a',h:'wheel'},bridge_tank:{c:'#66705c',d:'#23282a',a:'#b8482c',h:'stick'},bridge_ship:{c:'#74583c',d:'#33261b',a:'#b98a3c',h:'ship'},bridge_bus:{c:'#8f8878',d:'#35332f',a:'#b5562f',h:'wheel'}}};
window.EYV=EYV; // 先に読むファイル（game.js・vehicle.js）は、window.EYV があるかを見て使う
// 窓越しかモニター越しかは、作者が選んだ方（CFG.eyeM。'w'＝窓、'm'＝モニター）を先にし、選んでいなければ自動で決める。車両ごとに残る（作者の指示 2026-12-30）
{const E=EYV,V3=v3,crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],rgb=c=>hx(c).map(v=>v/255);
// 絵から作った戦車の、厚ガラスの細窓（iaEyeQ で描いた窓）も、ガラスとみなす。自分で少し光る面（ek）のうち、くすんだ青緑の物。灯り（黄・赤・明るい白）は入れない
 const GLX=(f,e)=>{const c=f.c;return !!(e||f.ek)&&!!c&&c[1]-c[0]>8&&c[1]>70&&c[1]<160&&c[2]>c[0]-4&&c[2]<c[1]+14;};
 const isGl=(p,f)=>{if(GLX(f,p.em))return true;if(p.em)return false;if(p.win||f.win)return true;return ENGL.has(String(f.c));};
E.isGl=isGl;
 const bbox=f=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const v of f.v)for(let q=0;q<3;q++){if(v[q]<a[q])a[q]=v[q];if(v[q]>b[q])b[q]=v[q];}return[a,b];};
 const fArea=v=>{let s=0;for(let i=1;i+1<v.length;i++)s+=Math.hypot(...crs(V3.sub(v[i],v[0]),V3.sub(v[i+1],v[0])))/2;return s;};
/* ---- 席を探して、窓を調べる ---- */
E.seat=()=>{const ck=items.filter(o=>ITEMS[o.t].cockpit),bg=items.find(o=>o.t==='bgseat'),rd=items.find(o=>ITEMS[o.t].ride&&!ITEMS[o.t].pil);let o=CKF.id!=null&&ck.find(q=>q.id===CKF.id);
  if(!o)o=ck[0];if(bg&&(!o||CKF.v<.8))return{o:bg,open:1};if(!o&&rd)return{o:rd,open:1};return o?{o}:null;};
E.scan=()=>{const st=E.seat(),FR=FRONT,S={FR,key:VS,FY,o:st&&st.o,open:!!(st&&st.open),md:CFG.eyeM,pane:[],side:[]};
  if(!st){S.mon=1;S.lv=0;S.y0=lvY(0);S.e=[FR*(L/2-1),S.y0+1.4,0];S.w=[-1.2,1.2];S.dw=.95;S.c='bridge';return E.monCam(S);}
  const o=st.o,d=ITEMS[o.t],sl=(d.use&&d.use.slots&&d.use.slots[0])||[d.w/2,d.d/2,.46],p=l2g(o,sl[0],sl[1]),lv=o.lv||0,y0=S.y0=lvY(lv);S.lv=lv;S.sx=p[0]-L/2;S.sz=p[1]-W/2;S.c=(d.cockpit&&d.cockpit.st)||'bridge';
  if(S.open){const k=o.sc||1;S.e=[S.sx+(o.ox||0)+FR*.1,y0+(o.oy||0)+(d.ride?sl[2]+.80:.175+.78)*k,S.sz+(o.oz||0)];S.w=[-.6,.6];
    // 覆いで前がふさがれているバギーは、囲いのある操縦室と同じに扱う（窓があれば窓越し、無ければモニター）
    const N=[],e=S.e;for(const A of[VS.base,VS.bk||[],...VS.lv.flatMap(g=>[g.nw,g.wf,g.pf])])for(const q of A)if(!q.em)for(const f of q.faces||[]){if(!f.n||!f.v)continue;const [a,b]=bbox(f);if(Math.max(FR*a[0],FR*b[0])>FR*e[0]&&Math.min(FR*a[0],FR*b[0])<FR*e[0]+4&&b[1]>e[1]-1.2&&a[1]<e[1]+1.2&&b[2]>e[2]-2.5&&a[2]<e[2]+2.5)N.push(f);}
    const H=[];let n=0;for(const y of[-.12,-.04,.04,.12])for(let i=-3;i<=3;i++){n++;const h=rayHit([{faces:N}],e,norm([FR,y,i*.14]));if(h&&h.t<4)H.push(h.t);}
    if(H.length<n*.6||!H.length)return S;H.sort((a,b)=>a-b);S.open=false;S.sh=1;S.cu=FR*e[0]+H[H.length>>1];}
  // 前の壁の面と、左右の壁
  let fu=-1e9,z0=1e9,z1=-1e9;for(let a=0;a<d.w;a++)for(let b=0;b<d.d;b++){const g=l2g(o,a+.5,b+.5),i=Math.floor(g[0]),j=Math.floor(g[1]);fu=Math.max(fu,FR*(i+.5-L/2)+.5);z0=Math.min(z0,j-W/2);z1=Math.max(z1,j+1-W/2);}
  const isF=(i,j)=>isRoom(lv,i,j);{let i=FR>0?Math.round(fu+L/2)-1:Math.round(L/2-fu),j=Math.floor(S.sz+W/2),n=0;while(n++<3&&isF(i+FR,j)){i+=FR;fu+=1;}/* 操縦室の前にまだ部屋があるときは、その先の壁まで */}
  if(S.sh){fu=S.cu;z0=S.sz-.75;z1=S.sz+.75;}S.fu=fu;
  // ガラスの面：正面の部品・壁の窓・車台の前の形・大型ブロックのどれでもよい。鏡（後ろ向き）は入れない
  const src=[VS.base,VS.bk||[],...VS.lv.flatMap(g=>[g.nw,g.wf,g.pf])];for(const A of src)for(const q of A)for(const f of q.faces||[]){if(!isGl(q,f)||!f.v||f.v.length<3)continue;const [a,b]=bbox(f),u0=Math.min(FR*a[0],FR*b[0]),u1=Math.max(FR*a[0],FR*b[0]);if(u0<fu-1.6||u0>fu+2.2||a[1]<y0+.3||b[1]>y0+3.2||a[2]<z0-.7||b[2]>z1+.7)continue;const n=f.n||[FR,0,0],nu=n[0]*FR,A0=fArea(f.v);if(A0<(GLX(f,q.em)?.0004:.003)||nu<-.28||nu<.28&&u1-u0<.08)continue;/* 最後は、ガラスの厚みの面 */
    if(nu>.28||Math.abs(n[1])>.6)u0>fu-.3&&S.pane.push({f,A:A0,a,b,u0,u1});else if(Math.abs(n[2])>.6&&u0<fu+1.8)(u0>fu-.25?S.pane:S.side).push({f,A:A0,a,b,u0,u1,s:1});}
  // つながったガラス（同じ角を持つ面）を1枚の窓とみなす。小さすぎる物は入れない
  const comp=A=>{const M=new Map(),pa=A.map((_,i)=>i),rt=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i;};A.forEach((q,i)=>{for(const v of q.f.v){const k=v.map(x=>Math.round(x*200)).join();if(M.has(k))pa[rt(i)]=rt(M.get(k));else M.set(k,i);}});const C=new Map();A.forEach((q,i)=>{const k=rt(i);let c=C.get(k);if(!c)C.set(k,c={A:0,F:[]});c.A+=q.A;c.F.push(q);q.c=c;});
    // ガラスに重ねた映り込みの面は、下のガラスと同じ窓にする
    const L=[...C.values()];for(const c of L){c.a=[0,1,2].map(i=>Math.min(...c.F.map(q=>q.a[i])));c.b=[0,1,2].map(i=>Math.max(...c.F.map(q=>q.b[i])));}L.sort((x,y)=>y.A-x.A);const O=[];for(const c of L){const m=O.find(o=>[0,1,2].every(i=>c.a[i]>o.a[i]-.05&&c.b[i]<o.b[i]+.05)&&o.F.some(q=>[0,1,2].every(i=>c.a[i]>q.a[i]-.06&&c.b[i]<q.b[i]+.06)));if(m){m.A+=c.A;for(const q of c.F){q.c=m;q.dup=1;m.F.push(q);}}else O.push(c);}return O.filter(c=>c.A>.012);};
  // 目の場所：座る席の正面にいちばん近いガラスに合わせる（柱の真後ろにはしない）
  const place=()=>{const big=S.pane.filter(q=>!q.s&&q.b[2]-q.a[2]>.12&&q.A>.012&&Math.abs((q.f.n||[1])[0])>.28);let ez=S.sz,yb=y0+1.0,yt=y0+1.7,pu=null;
    if(big.length){let B=null;for(const q of big){const m=Math.min(.28,(q.b[2]-q.a[2])/2),c=clamp(S.sz,q.a[2]+m,q.b[2]-m),s=Math.abs(c-S.sz)-Math.min(q.c.A,1)*.6-q.A*.12;if(!B||s<B.s)B={s,c,w:q.c};}ez=B.c;const nr=big.filter(q=>q.a[2]<ez+.6&&q.b[2]>ez-.6&&q.a[1]<B.w.b[1]+.15&&q.b[1]>B.w.a[1]-.15);yb=Math.min(...nr.map(q=>q.a[1]));yt=Math.max(...nr.map(q=>q.b[1]));const lo=nr.filter(q=>q.a[1]<yb+.12);pu=lo.reduce((x,q)=>x+q.u1,0)/lo.length;}
    // 細い窓ほど顔を寄せる。壁の面は、描くときの見た目の距離（dw）に置く
    const h=clamp(yt-yb,.1,1.1),ey=clamp((yb+yt)/2+h*.06,y0+1.0,y0+3.1)/* 高いのぞき窓では、席を上げて窓の高さに合わせる */,di=clamp(1.22*h+.16,.40,1.5);if(pu==null)pu=fu+.3;S.yb=yb;S.yt=yt;S.e=[FR*Math.min(pu-di,fu-(h<.35?-.5:.3)),ey,ez];S.pu=pu-FR*S.e[0];S.dw=clamp(S.pu-.2,.74,1.1);S.w=[z0-ez,z1-ez].map(v=>v*FR).sort((a,b)=>a-b);S.w=[Math.min(S.w[0],-.42),Math.max(S.w[1],.42)];};
  const C1=comp(S.pane),C2=comp(S.side);S.pane=C1.flatMap(c=>c.F);S.side=C2.flatMap(c=>c.F);place();
  // ガラスの外が見えるか：目からガラスの上の点へ線を出し、その先3mまでに自分の車両の物があるかを調べる。外側に同じくらいのガラスがもう1枚あれば、そちらを使う
  const occ=[],R=[fu-1.8,fu+4.5,S.e[2]-3,S.e[2]+3],GC=new Map();for(const q of S.pane.concat(S.side))GC.set(q.f,q.c);for(const A of src)for(const q of A){for(const f of q.faces||[]){if(!f.n||!f.v||q.em&&!GLX(f,1))continue;const [a,b]=bbox(f);if(Math.max(FR*a[0],FR*b[0])<R[0]||Math.min(FR*a[0],FR*b[0])>R[1]||b[1]<y0+.2||a[1]>y0+3.2||b[2]<R[2]||a[2]>R[3])continue;const g=isGl(q,f);if(!g||GC.has(f))occ.push([f,a,b,g?GC.get(f):null]);}}
  const hit=(P,D,me)=>{const e=P.map((x,i)=>x+D[i]*3),lo=P.map((x,i)=>Math.min(x,e[i])),hi=P.map((x,i)=>Math.max(x,e[i])),F=[],Gx=[];for(const [f,a,b,g]of occ){if(g===me||a[0]>hi[0]||b[0]<lo[0]||a[1]>hi[1]||b[1]<lo[1]||a[2]>hi[2]||b[2]<lo[2])continue;if(!g)F.push(f);else if(g.A>me.A*.5)Gx.push(f);}const y=rayHit([{faces:Gx}],P,D);if(y&&y.t>.03&&y.t<3)return 2;const x=rayHit([{faces:F}],P,D);return x&&x.t<3?1:0;};
  let see=0,sum=0;const keep=c=>{let ok=0,al=0,sw=0,g2=0;const F=c.F.slice().sort((a,b)=>b.A-a.A).slice(0,40);for(const q of F){const v=q.f.v,m=v.reduce((s,p)=>V3.add(s,p),[0,0,0]).map(x=>x/v.length),T=q.A>.05?[m,...v.slice(0,6).map(p=>p.map((x,i)=>x*.62+m[i]*.38))]:[m];
      for(const t of T){const D=V3.sub(t,S.e),l=Math.hypot(...D),dr=D.map(x=>x/l),w=q.A/T.length*Math.abs(V3.dot(dr,q.f.n||[1,0,0]))/(l*l),h=hit(V3.add(t,V3.mul(dr,.05)),dr,c);al+=w;if(h===2)g2+=w;if(dr[0]*FR>.35&&h!==2)sum+=w;if(!h){ok+=w;if(dr[0]*FR>.35)sw+=w;}}}
    c.in=al>0&&g2>al*.5;const y=al>0&&ok>=al*.3;if(y)see+=sw;return y;};
  S.pane=C1.filter(keep).flatMap(c=>c.F);S.side=C2.filter(keep).flatMap(c=>c.F);S.sum=sum;S.see=see;S.au=see<.05?1:0;S.mon=S.md==='m'?1:S.md==='w'?0:S.au;if(S.mon)return E.monCam(S);
  // 自動ならモニターになる車両で窓を選んだとき：ふさがれたガラスがあればその形の窓、無ければ決まった形の窓を開ける。窓の外に自分の車両は描かない（装甲で真っ暗になる・低い物だけ残すと切れ端が宙に浮くため）
  if(S.au){S.fw=1;S.pane=S.side=[];if(sum>=.05){const ok=C1.filter(c=>!c.in);S.pane=ok.flatMap(c=>c.F);S.side=C2.filter(c=>!c.in).flatMap(c=>c.F);}if(!S.pane.length){S.side=[];S.pane=E.mkWin(S,fu,z0,z1);}}
  place();return S;};
// 決まった形の窓：角を落とした横長の1枚と、壁に幅があれば左右に小さい窓
E.mkWin=(S,fu,z0,z1)=>{const FR=S.FR,u=fu+.3,y0=S.y0+1.12,y1=S.y0+1.66,O=[],add=(a,b,k)=>{const v=[[a+k,y0],[b-k,y0],[b,y0+k],[b,y1-k],[b-k,y1],[a+k,y1],[a,y1-k],[a,y0+k]].map(p=>[FR*u,p[1],p[0]]),f={v,n:[FR,0,0],c:'#000000'},A=fArea(v),[lo,hi]=bbox(f),q={f,A,a:lo,b:hi,u0:u,u1:u};q.c={A,F:[q],a:lo,b:hi};O.push(q);};
  const c=clamp(S.sz,z0+.62,Math.max(z0+.62,z1-.62));add(c-.56,c+.56,.09);if(c-.68-z0>.42)add(Math.max(z0+.08,c-1.25),c-.68,.07);if(z1-c-.68>.42)add(c+.68,Math.min(z1-.08,c+1.25),.07);return O;};
// 切り替え：自動と同じ方を選んだら、選んだ記録を消して自動に戻す（あとで正面を替えたとき、また自動で決まるように）。囲いの無い車両では選べない
E.can=()=>{const S=E.S;return CMODE.k==='eye'&&S&&!S.open&&S.o?{mon:S.mon}:null;};
E.flip=()=>{const S=E.S;if(!E.can())return;const m=S.mon?0:1;if(m===S.au)delete CFG.eyeM;else CFG.eyeM=m?'m':'w';try{save();}catch(e){}};
// モニターの映像のカメラ：車両のいちばん前
E.monCam=S=>{const FR=S.FR;let u=FR*S.e[0];const y=S.y0+1.35;for(const A of[VS.base,...VS.lv.flatMap(g=>[g.nw,g.wf,g.pf]),VS.bk||[]])for(const q of A)for(const f of q.faces||[])for(const v of f.v||[])if(v[1]>y-.8&&v[1]<y+1&&Math.abs(v[2]-S.e[2])<1.6)u=Math.max(u,FR*v[0]);S.c3=[FR*(u+.15),y,S.e[2]*.4];S.dw=.98;S.pane=[];S.side=[];S.yb=S.e[1]-.30;S.yt=S.e[1]+.36;return S;};
/* ---- 形を作る（目を原点に、u＝前・y＝上・w＝右） ---- */
 const Kit=S=>{const T=[],FR=S.FR,P=(u,y,w)=>[S.e[0]+FR*u,S.e[1]+y,S.e[2]+FR*w],N=(u,y,w)=>[FR*u,y,FR*w];const K={T,P,N,ao:1};
  const vt=(p,n,c,m,uv)=>{const q=P(...p),r=N(...n);T.push(q[0],q[1],q[2],r[0],r[1],r[2],c[0]*K.ao,c[1]*K.ao,c[2]*K.ao,m[0],m[1],m[2],uv?uv[0]:p[2],uv?uv[1]:p[1]);};
  const C=c=>typeof c==='string'?rgb(c):c;
  K.tri=(a,b,c,na,nb,nc,col,m)=>{col=C(col);vt(a,na,col,m);vt(b,nb,col,m);vt(c,nc,col,m);};
  K.quad=(a,b,c,d,col,m,uv,out)=>{col=C(col);let n=crs(V3.sub(b,a),V3.sub(d,a)),l=Math.hypot(...n)||1;n=n.map(x=>x/l);const f=out||a.map((x,i)=>-(x+c[i])/2);if(V3.dot(n,f)<0)n=n.map(x=>-x);const U=uv||[null,null,null,null];for(const [p,i]of[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]])vt(p,n,col,m,U[i]);};
  // 角を落とした箱。f＝場所を動かす関数（傾けるとき）
  K.box=(u0,y0,w0,u1,y1,w1,col,m,bv,f)=>{f=f||(p=>p);bv=Math.min(bv==null?.006:bv,(u1-u0)*.45,(y1-y0)*.45,(w1-w0)*.45);const a=[u0,y0,w0],b=[u1,y1,w1],c=a.map((x,i)=>(x+b[i])/2),cc=f(c);
    const q=(A,k)=>{const M=A.map(f),o=V3.sub(M[0].map((x,i)=>M.reduce((s,p)=>s+p[i],0)/M.length),cc);K.quad(M[0],M[1],M[2],M[3]||M[2],k?C(col).map(x=>Math.min(1,x*1.18+.02)):col,m,null,o);};
    for(let x=0;x<3;x++){const y=(x+1)%3,z=(x+2)%3;for(const s of[0,1]){const p=(i,j,k)=>{const v=[0,0,0];v[x]=i;v[y]=j;v[z]=k;return v;},X=s?b[x]:a[x];q([p(X,a[y]+bv,a[z]+bv),p(X,b[y]-bv,a[z]+bv),p(X,b[y]-bv,b[z]-bv),p(X,a[y]+bv,b[z]-bv)]);
      for(const t of[0,1]){const Y=t?b[y]:a[y],sx=s?-bv:bv,sy=t?-bv:bv;q([p(X,Y+sy,a[z]+bv),p(X,Y+sy,b[z]-bv),p(X+sx,Y,b[z]-bv),p(X+sx,Y,a[z]+bv)],1);}}}};
  // 管：点の列に沿って太さ r（関数でもよい）
  K.tube=(A,r,col,m,n,cl)=>{n=n||10;const R=[],k=A.length;let u=null;for(let i=0;i<k;i++){const a=A[cl?(i-1+k)%k:Math.max(0,i-1)],b=A[cl?(i+1)%k:Math.min(k-1,i+1)],t=norm(V3.sub(b,a));if(!u)u=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];const s=V3.dot(u,t);u=norm(u.map((x,q)=>x-t[q]*s));const v=crs(t,u),rr=typeof r==='function'?r(i/(k-1)):r;R.push([...Array(n+1).keys()].map(j=>{const h=j/n*Math.PI*2,d=u.map((x,q)=>x*Math.cos(h)+v[q]*Math.sin(h));return[A[i].map((x,q)=>x+d[q]*rr),d];}));}
    for(let i=0;i<(cl?k:k-1);i++){const X=R[i],Y=R[(i+1)%k];for(let j=0;j<n;j++){K.tri(X[j][0],Y[j][0],Y[j+1][0],X[j][1],Y[j][1],Y[j+1][1],col,m);K.tri(X[j][0],Y[j+1][0],X[j+1][0],X[j][1],Y[j+1][1],X[j+1][1],col,m);}}};
  // 回した形：c＝中心、ax＝軸、P＝[軸に沿う位置, 半径]の列
  K.lathe=(c,ax,Q,col,m,n)=>{n=n||20;ax=norm(ax);const u=norm(crs(ax,Math.abs(ax[1])<.9?[0,1,0]:[1,0,0])),v=crs(ax,u),pt=(q,h)=>c.map((x,i)=>x+ax[i]*q[0]+(u[i]*Math.cos(h)+v[i]*Math.sin(h))*q[1]);
    for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],dl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nr=(b[0]-a[0])/dl,na=-(b[1]-a[1])/dl;for(let j=0;j<n;j++){const h=j/n*2*Math.PI,g=(j+1)/n*2*Math.PI,nn=t=>u.map((x,q)=>(x*Math.cos(t)+v[q]*Math.sin(t))*nr+ax[q]*na);K.tri(pt(a,h),pt(b,h),pt(b,g),nn(h),nn(h),nn(g),col,m);K.tri(pt(a,h),pt(b,g),pt(a,g),nn(h),nn(g),nn(g),col,m);}}};
  K.bolt=(u,y,w,ax,r,col)=>K.lathe([u,y,w],ax,[[0,r],[r*.55,r*.92],[r*.62,r*.7],[r*.62,0]],col||'#8d8a80',[0,.7,2],7);
  return K;};
 const MET=[0,.35,0],RUB=[0,.12,1],CHR=[0,1,2],GLO=[1,0,3],SKN=[0,.2,4],WAL=[0,.18,5];
 const ring=(c,ax,r,n,a0,a1)=>{ax=norm(ax);const u=norm(crs(ax,[0,1,0])),v=crs(u,ax);return[...Array(n).keys()].map(i=>{const h=a0==null?i/n*2*Math.PI:a0+(a1-a0)*i/(n-1);return c.map((x,q)=>x+u[q]*Math.cos(h)*r+v[q]*Math.sin(h)*r);});};
// 計器：枠・文字盤・目盛り。針は別に回す
 function eyGauge(K,c,ax,r,o){ax=norm(ax);const u=norm(crs(ax,[0,1,0])).map(x=>-x),v=[0,1,2].map(i=>0),q=crs(u,ax).map(x=>-x),A=(h,d,k)=>c.map((x,i)=>x+(u[i]*Math.sin(h)+q[i]*Math.cos(h))*d+ax[i]*k);const up=q[1]<0?-1:1,at=(h,d,k)=>c.map((x,i)=>x+u[i]*Math.sin(h)*d+q[i]*up*Math.cos(h)*d+ax[i]*k);
  K.lathe(c,ax,[[0,r*1.16],[r*.22,r*1.13],[r*.27,r*1.05],[r*.2,r]],'#6f6a60',CHR,28);K.lathe(c,ax,[[.004,r],[.004,0]],'#141412',[.02,.3,1],28);
  const n=o.n||8,a0=-2.25,a1=2.25;for(let i=0;i<=n*4;i++){const h=a0+(a1-a0)*i/(n*4),b=i%4===0,w=(b?.028:.014)*r/.05*.05*1.1,s=[Math.cos(h),-Math.sin(h)],p=(d,e)=>{const m=at(h,d,.007);return m.map((x,k)=>x+(u[k]*s[0]+q[k]*up*s[1])*e);};const l0=r*(b?.72:.8),l1=r*.92;K.quad(p(l0,-w),p(l0,w),p(l1,w),p(l1,-w),i>=n*4*(o.red||.86)?'#e0552e':'#efe3c4',[.75,0,3],null,ax);}
  K.lathe(at(0,0,.004),ax,[[0,r*.12],[.012,r*.11],[.014,0]],'#33302b',MET,12);return{c:K.P(...at(0,0,.012)),ax:K.N(...ax),u:K.N(...u),q:K.N(...q.map(x=>x*up)),r,a0,a1};}
/* ---- 運転席を組む ---- */
E.build=S=>{const M=E.M||(E.M={});for(const k of['shell','pane','dash','wheel','ndl','tag'])M[k]=M[k]||{n:0};S.pv=null;const put=(k,K)=>E.up(M[k],K.T);
  if(S.open){for(const k of['shell','dash','wheel','ndl','tag','pane'])M[k].n=0;S.G=[];E.ext(S);return;}
  const st=E.ST[S.c]||E.ST.bridge,sh=(c,f)=>shadeHex(c,f),wc=mixHex(st.c,CAB,.22),dk=st.d,dw=S.dw,[w0,w1]=S.w,yb=S.yb-S.e[1],yt=S.yt-S.e[1],fl=Math.max(-1.7,S.y0-S.e[1]),ce=Math.max(S.y0-S.e[1]+CABH,yt+.34,.55),mon=S.mon;
  // 窓（穴になる所）
  {const K=Kit(S);S.poly=[];if(mon){const y0=yb,y1=yt,sc=[[-.60,.60,0]];const pg=(A,uv)=>{K.quad(A[0],A[1],A[2],A[3],[1,1,1],[0,0,7],uv);S.poly.push(A.map(p=>K.P(...p)));};
      pg([[.98,y0,-.60],[.98,y0,.60],[.98,y1,.60],[.98,y1,-.60]],[[-1,-1],[1,-1],[1,1],[-1,1]]);for(const s of[-1,1])pg([[.96,y0,s*.67],[.60,y0,s*1.12],[.60,y1,s*1.12],[.96,y1,s*.67]],[[-1,-1],[1,-1],[1,1],[-1,1]]);
    }else for(const q of[...S.pane,...S.side]){const v=q.f.v,I=v.map(p=>[S.FR*(p[0]-S.e[0]),p[1]-S.e[1],S.FR*(p[2]-S.e[2])]);if(I.some(p=>p[0]<-.2))continue;const n=q.f.n||[1,0,0];for(let i=1;i+1<I.length;i++){K.tri(I[0],I[i],I[i+1],[-1,0,0],[-1,0,0],[-1,0,0],[1,1,1],[0,0,6]);}S.poly.push(v);}
    put('pane',K);}
  // 壁・天井・柱
  {const K=Kit(S),bk=-1.7,q=(a,b,c,d,col,m)=>K.quad(a,b,c,d,col,m||WAL);K.ao=.86;q([dw,fl,w0],[dw,fl,w1],[dw,ce,w1],[dw,ce,w0],mon?sh(dk,1.5):wc);K.ao=.72;q([bk,ce,w0],[dw,ce,w0],[dw,ce,w1],[bk,ce,w1],sh(wc,.86));for(const w of[w0,w1])q([bk,fl,w],[dw,fl,w],[dw,ce,w],[bk,ce,w],sh(wc,.92));q([bk,fl,w0],[bk,fl,w1],[bk,ce,w1],[bk,ce,w0],sh(wc,.7));K.ao=.5;q([bk,fl,w0],[bk,fl,w1],[dw,fl,w1],[dw,fl,w0],dk);K.ao=1;
    // 骨：四すみの柱と、天井ぎわの梁、壁の継ぎ目の板と鋲
    for(const w of[w0,w1]){const s=w<0?1:-1,a=Math.min(w,w+s*.055),b=Math.max(w,w+s*.055);K.box(dw-.06,fl,a,dw+.002,ce,b,sh(wc,.82),MET,.01);for(let y=fl+.2;y<ce-.05;y+=.13)K.bolt(dw-.061,y,(a+b)/2,[-1,0,0],.007);}
    K.box(dw-.05,Math.min(ce-.09,yt+.14),w0,dw+.002,Math.min(ce,yt+.23),w1,sh(wc,.8),MET,.01);for(let w=w0+.1;w<w1;w+=.16)K.bolt(dw-.051,Math.min(ce-.045,yt+.185),w,[-1,0,0],.007);
    if(!mon)for(let w=w0+.12;w<w1-.05;w+=.12)K.bolt(dw-.002,yt+.075,w,[-1,0,0],.0055);
    put('shell',K);}
  // 計器盤・ふち・小物
  {const K=Kit(S),ud=Math.max(.34,Math.min(.6,dw-.12)),yd=S.yd=Math.max(-.55*ud,Math.min((mon?yb-.06:yb*(dw+.02)/S.pu)-.012,-.2)),/* 窓が低くても、計器が画面の下に隠れない高さまで */uf=mon?dw-.01:dw+.45;S.G=[];let inn=()=>false;
    // 窓のふちのゴム（面と面の境い目でない辺だけ）
    if(!mon){const Ed=new Map(),ky=p=>p.map(x=>Math.round(x*150)).join(),loc=p=>[S.FR*(p[0]-S.e[0]),p[1]-S.e[1],S.FR*(p[2]-S.e[2])],AL=S.pane.concat(S.side).map(q=>q.f.v.map(loc)).filter(v=>v.every(p=>p[0]>.05)).map(v=>v.map(p=>[p[2]/p[0],p[1]/p[0]]));
      inn=(x,y)=>AL.some(v=>{let s=0;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(c)<1e-9)continue;if(s&&(c>0)!==(s>0))return false;s=c;}return true;});for(const q of S.pane.concat(S.side)){if(q.dup)continue;const v=q.f.v;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],h=[ky(a),ky(b)].sort().join('|');const e=Ed.get(h);if(e)e.n++;else Ed.set(h,{a,b,n:1});}}
      // 目から見て、片側だけが窓になっている辺だけ。壁の手前の面へ寄せて描く
      const pl=p=>{const k=Math.min((dw-.012)/Math.max(.05,p[0]),p[2]>0?(w1-.012)/Math.max(.01,p[2]):(w0+.012)/Math.min(-.01,p[2]));return p.map(x=>x*k);};let n=0;
      for(const e of Ed.values())if(n<420&&Math.hypot(...V3.sub(e.a,e.b))>.02){const a=loc(e.a),b=loc(e.b);if(a[0]<.05||b[0]<.05)continue;const p=[a[2]/a[0],a[1]/a[0]],q=[b[2]/b[0],b[1]/b[0]],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.01)continue;const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,ex=(q[1]-p[1])/l*.012,ey=-(q[0]-p[0])/l*.012;if(inn(x+ex,y+ey)===inn(x-ex,y-ey))continue;n++;const A=pl(a),B=pl(b),d=norm(V3.sub(B,A)).map(x=>x*.006);K.tube([V3.sub(A,d),V3.add(B,d)],.013,'#1b1a18',RUB,8);}}
    else{for(const [A,B,uL]of[[-.60,.60,0]]){const u=.965;for(const [y,h]of[[yb-.045,.045],[yt,.045]])K.box(u-.03,y,A-.045,u+.03,y+h,B+.045,'#23252a',RUB,.012);for(const w of[A-.045,B])K.box(u-.03,yb-.045,w,u+.03,yt+.045,w+.045,'#23252a',RUB,.012);for(const y of[yb-.022,yt+.022])for(const w of[A-.022,-.2,.2,B+.022])K.bolt(u-.031,y,w,[-1,0,0],.008);K.bolt(u-.031,yb-.022,.5,[-1,0,0],.006,'#5ee08a');}
      for(const s of[-1,1]){const a=[.945,s*.655],b=[.585,s*1.135],t=V3.sub([b[0],0,b[1]],[a[0],0,a[1]]),l=Math.hypot(...t),d=t.map(x=>x/l),nn=[-Math.abs(d[2]),0,-s*Math.abs(d[0])],f=p=>[a[0]+d[0]*p[2]+nn[0]*p[0],p[1],a[1]+d[2]*p[2]+nn[2]*p[0]];K.box(-.03,yb-.045,-.02,.02,yb,l+.02,'#23252a',RUB,.01,f);K.box(-.03,yt,-.02,.02,yt+.045,l+.02,'#23252a',RUB,.01,f);for(const w of[-.03,l-.012])K.box(-.03,yb-.045,w,.02,yt+.045,w+.042,'#23252a',RUB,.01,f);}
      // 上を通る電線の束
      for(let i=0;i<5;i++){const w=-.9+i*.03;K.tube([...Array(15).keys()].map(k=>{const t=k/14;return[.93-i*.004,yt+.10+i*.013+Math.sin(t*9.4+i)*.012-Math.sin(t*Math.PI*3)*.01,w+t*1.8];}),.0075,['#2a2a2a','#7a2f24','#2f4a5a','#3a3a30','#8a6a2a'][i],RUB,6);}}
    // 盤の上の面（奥から手前へ）と、手前の巻き込み
    const sec=[[uf,yd-.02],[dw-.02,yd-.004],[ud+.13,yd],[ud+.05,yd-.012],[ud+.012,yd-.04],[ud,yd-.09],[ud+.05,yd-.2],[ud+.09,yd-.5]],W0=w0-.4,W1=w1+.4;for(let i=0;i<sec.length-1;i++){const a=sec[i],b=sec[i+1],pn=k=>{const p=sec[Math.max(0,k-1)],q=sec[Math.min(sec.length-1,k+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,-(q[0]-p[0])/l,0];},A=[...a,W0],B=[...b,W0],C=[...b,W1],D=[...a,W1],na=pn(i),nb=pn(i+1);K.tri(A,B,C,na,nb,nb,dk,SKN);K.tri(A,C,D,na,nb,na,dk,SKN);}
    // 吹き出し口と、奥の継ぎ目
    for(let w=w0+.12;w<w1-.3;w+=.62)if(Math.abs(w+.14)>.36||mon){const u=ud+.17;if(u+.05<dw){for(let i=0;i<9;i++)K.box(u,yd-.004,w+i*.03,u+.05,yd+.008,w+i*.03+.014,'#141412',RUB,.002);K.box(u-.012,yd-.006,w-.012,u-.002,yd+.011,w+.268,sh(dk,1.5),MET,.003);}}
    // 運転者の前の計器の山
    {const c=.0,hw=.235,u0=ud-.015,yh=yd+.115,ax=norm([-1,.42,0]);for(let i=0;i<14;i++){const a=i/14*Math.PI,b=(i+1)/14*Math.PI,p=(h,u,k)=>[u,yd-.03+Math.pow(Math.sin(h),.55)*(yh-yd+.03)*k,c-Math.cos(h)*hw*k],na=[0,Math.sin(a),-Math.cos(a)],nb=[0,Math.sin(b),-Math.cos(b)];K.tri(p(a,u0-.05,1),p(b,u0-.05,1),p(b,u0+.2,.9),na,nb,nb,dk,SKN);K.tri(p(a,u0-.05,1),p(b,u0+.2,.9),p(a,u0+.2,.9),na,nb,na,dk,SKN);
        K.quad(p(a,u0-.05,1),p(b,u0-.05,1),p(b,u0-.05,.93),p(a,u0-.05,.93),sh(dk,1.35),SKN,null,[-1,0,0]);K.quad(p(a,u0-.05,.93),p(b,u0-.05,.93),p(b,u0+.03,.9),p(a,u0+.03,.9),sh(dk,.6),RUB,null,[-1,-1,0]);K.quad(p(a,u0+.03,.9),p(b,u0+.03,.9),[u0-.05,yd-.10,c-Math.cos(b)*hw*.9],[u0-.05,yd-.10,c-Math.cos(a)*hw*.9],sh(dk,.8),MET,null,[-1,.4,0]);}
      const gx=[-1,.40,0],gc=w=>[u0-.012,yd+.028,w];S.G.push(eyGauge(K,gc(-.115),gx,.052,{n:8}),eyGauge(K,gc(.115),gx,.052,{n:6,red:.8}));S.G.push(eyGauge(K,[u0-.004,yd+.046,0],gx,.03,{n:4,red:2}));for(let i=0;i<4;i++)K.lathe([u0-.026,yd-.008,-.033+i*.022],gx,[[0,.0075],[.004,.0065],[.005,0]],['#5ee08a','#ffb040','#5ec8f0','#d8482c'][i],[i===3?.12:.85,0,3],10);}
    // 盤の上の小物：羅針儀・無線機・切り替えのつまみ
    {const w=.36,u=ud+.12;K.box(u-.03,yd-.002,w-.05,u+.05,yd+.012,w+.05,'#2a2a28',MET,.004);K.lathe([u+.01,yd+.045,w],[-1,.35,0],[[-.03,.02],[-.01,.036],[.012,.038],[.02,.034],[.018,.029]],'#7a5a32',CHR,20);K.lathe([u+.01-.017,yd+.051,w],[-1,.35,0],[[0,.029],[.004,0]],'#e8dcc0',[.35,.6,1],20);
      if(w1>.95||mon){const a=.62;K.box(u-.06,yd,a-.13,u+.09,yd+.085,a+.13,sh(wc,.62),MET,.007);K.box(u-.063,yd+.036,a-.118,u-.058,yd+.074,a+.02,'#0f1a16',[.1,.5,1],.002);for(let i=0;i<9;i++)K.box(u-.066,yd+.045,a-.108+i*.013,u-.062,yd+.05+.018*Math.abs(Math.sin(i*1.9+1)),a-.10+i*.013,'#6be89a',GLO,0);for(const [x,r]of[[.055,.017],[.1,.013]])K.lathe([u-.06,yd+.055,a+x],[-1,0,0],[[0,r],[.018,r*.88],[.02,0]],'#1b1a18',RUB,14);for(let i=0;i<6;i++)K.box(u-.066,yd+.012,a-.11+i*.036,u-.06,yd+.026,a-.084+i*.036,['#d8c8a0','#d8c8a0','#b8482c','#d8c8a0','#5a6a5a','#5a6a5a'][i],MET,.003);
        K.tube([...Array(26).keys()].map(i=>{const t=i/25;return[u-.05-.03*Math.sin(t*Math.PI),yd+.03-t*.16+.01*Math.cos(t*50),a+.15+.02*Math.sin(t*50)+t*.05];}),.005,'#1b1a18',RUB,6);}
      const s=-.38;if(w0<-.5){K.box(u-.05,yd-.004,s-.10,u+.03,yd+.022,s+.07,sh(wc,.7),MET,.006);for(let i=0;i<3;i++){const x=s-.07+i*.05;K.lathe([u-.01,yd+.022,x],[0,1,0],[[0,.009],[.006,.008],[.007,.0]],'#8d8a80',CHR,8);K.tube([[u-.01,yd+.026,x],[u-.01+(i===1?-.012:.012),yd+.052,x]],q=>.0032+.002*q,'#c8c4b8',CHR,7);}}
      // 左の壁ぎわの握り棒（窓にかかる所には付けない）
      const g=w0+.10,gy=[Math.max(yb,-.5)+.08,Math.min(yt+.05,ce-.2)];if(!mon&&gy[1]-gy[0]>.25&&![0,.25,.5,.75,1].some(t=>inn(g/dw,(gy[0]+(gy[1]-gy[0])*t)/dw)))K.tube([[dw-.005,gy[0],g],[dw-.06,gy[0]+.03,g],[dw-.06,gy[1]-.03,g],[dw-.005,gy[1],g]],.013,'#8a6a45',SKN,10);}
    // 窓の上の日よけの板（少しだけ窓にかかる）
    if(!mon&&yt-yb>.4)for(const w of[-.26]){const f=p=>{const c=.28,s=Math.sin(c),k=Math.cos(c);return[dw-.03-(p[1]*s)*-1,yt+.13+p[1]*k,p[2]+w];};K.box(-.006,-.15,-.17,.006,0,.17,mixHex(wc,'#2a2622',.55),SKN,.005,f);for(const x of[-.13,.13])K.tube([[dw,yt+.15,w+x],[dw-.03,yt+.13,w+x]],.007,'#8d8a80',CHR,7);}
    put('dash',K);}
  // 回る物：ハンドル・舵輪・2本の操縦かん
  {const K=Kit(S),yd=S.yd,c=[Math.min(.46,Math.max(.3,dw-.1)),yd-.17,0],ax=norm([-1,.62,0]);S.wh={c:K.P(...c),ax:K.N(...ax),h:st.h};const col=st.h==='ship'?'#6a4426':'#1d1b19';
    if(st.h==='stick'){for(const s of[-1,1]){const w=s*.24;K.tube([[c[0]+.05,c[1]-.12,w],[c[0]+.02,c[1]+.04,w],[c[0]-.01,c[1]+.10,w]],.011,'#8d8a80',CHR,9);K.tube([[c[0]-.008,c[1]+.09,w],[c[0]-.016,c[1]+.13,w],[c[0]-.024,c[1]+.175,w],[c[0]-.034,c[1]+.215,w]],q=>.019+.006*Math.sin(q*3),'#1d1b19',RUB,12);K.lathe([c[0]-.036,c[1]+.215,w],[-.2,1,0],[[0,.022],[.014,.018],[.018,0]],'#1d1b19',RUB,14);K.lathe([c[0]-.045,c[1]+.226,w],[-.4,1,0],[[0,.008],[.007,.007],[.008,0]],st.a,[0,.6,1],10);}S.wh.ax=K.N(1,0,0);S.wh.c=K.P(c[0]+.05,c[1]-.12,0);}
    else{const R=st.h==='ship'?.2:.215;K.tube(ring(c,ax,R,44),.0145,col,st.h==='ship'?[0,.4,4]:SKN,10,1);if(st.h!=='ship')for(let i=0;i<24;i++){/* 握りの革ひも */const p=ring(c,ax,R,48)[i*2];if(p[1]>c[1]+.02)K.lathe(p,V3.sub(p,c),[[0,.0165],[.001,.0165]],'#4a3626',SKN,8);}
      const n=st.h==='ship'?8:3;for(let i=0;i<n;i++){const h=st.h==='ship'?i*Math.PI/4:[0,Math.PI,-Math.PI/2][i],e=ring(c,ax,R+(st.h==='ship'?.075:0),2,h,h)[0];K.tube([c,e],st.h==='ship'?(q=>.009+.006*Math.sin(q*9)):.0095,st.h==='ship'?col:'#7a776e',st.h==='ship'?[0,.4,4]:CHR,8);}
      K.lathe(c,ax,[[-.05,.02],[-.01,.045],[.012,.043],[.018,.03],[.018,0]],st.h==='ship'?'#a8863c':'#2a2825',st.h==='ship'?CHR:RUB,20);}
    put('wheel',K);}
  // 針（根元が原点、上が 0）と、上から下げた札
  {const K=Kit({FR:1,e:[0,0,0]});K.tri([0,-.012,-.0028],[0,-.012,.0028],[0,.046,0],[-1,0,0],[-1,0,0],[-1,0,0],'#ff7a30',[1,0,3]);put('ndl',K);}
  {const K=Kit({FR:1,e:[0,0,0]});K.tube([[0,0,0],[0,-.11,0]],.0018,'#8d8a80',CHR,5);K.box(-.002,-.155,-.013,.002,-.11,.013,'#b8b4a6',CHR,.004);K.box(-.0045,-.150,-.004,.0,-.112,.020,'#8a7a4a',CHR,.004);put('tag',K);S.tag=!mon&&yt-yb>.4?[S.e[0]+S.FR*(dw-.07),S.e[1]+yt+.13,S.e[2]+S.FR*.3]:null;}
  if(!mon)E.ext(S);else if(S.x){freeMesh(S.x);S.x=null;}};
// 窓の外に見える自分の車両：窓より前にある面だけ。囲いの無い車両は、ガラスを除いた全部
E.ext=S=>{const FR=S.FR,out=[];let gu=S.fu;if(!S.open&&S.pane.length)gu=Math.max(...S.pane.map(q=>q.u1));S.gu=gu;const WN=[...new Set(S.pane.map(q=>q.c))].filter(Boolean);for(const c of WN){c.u0=Math.min(FR*c.a[0],FR*c.b[0]);c.u1=Math.max(FR*c.a[0],FR*c.b[0]);}
  const put=(A,g)=>{if(S.fw)return;for(const p0 of A){const p=g?g(p0):p0;if(!p.faces)continue;const F=p.faces.filter(f=>{if(!f.v||isGl(p,f))return false;if(S.open)return true;const [a,b]=bbox(f),m=Math.min(FR*a[0],FR*b[0]),M=Math.max(FR*a[0],FR*b[0]);// 窓に描いてある光の筋は、内側からは板に見えるので外す
      if((f.ek||p.em||b[1]-a[1]>.03&&b[2]-a[2]>.03)&&WN.some(q=>m>q.u0-.03&&m<q.u1+.07&&M<q.u1+.09&&a[1]>q.a[1]-.05&&b[1]<q.b[1]+.05&&a[2]>q.a[2]-.05&&b[2]<q.b[2]+.05))return false;
      if(m>=gu-.004)return true;if(M<S.fu+.03)return false;
      // 同じ所にあるガラスより前の面だけ（格子・よろい戸・ボンネットなど）
      let u=-1e9;for(const q of S.pane)if(q.a[2]<b[2]+.03&&q.b[2]>a[2]-.03&&q.a[1]<b[1]+.03&&q.b[1]>a[1]-.03)u=Math.max(u,q.u1);return u<-1e8?M>gu+.05:m>=u-.004;});if(F.length)out.push(F.length===p.faces.length?p:Object.assign({},p,{faces:F,lines:null}));}};
  for(let k=0;k<NLV;k++)for(const A of[VS.lv[k].nw,VS.lv[k].wf,VS.lv[k].pf])put(A);put(VS.bk||[],bkStill);if(!S.open)put(VS.base);else if(VS.base.some(p=>(p.faces||[]).some(f=>isGl(p,f)))){const o2=out.splice(0);put(VS.base);E.B=fillMesh(E.B||mkMesh(),out,{});S.B=E.B;out.length=0;for(const p of o2)out.push(p);}
  E.X=fillMesh(E.X||mkMesh(),out,{});};
/* ---- 描く ---- */
 const VSH=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec3 m;layout(location=4) in vec2 t;uniform mat4 uVP,uM;out vec3 vp,vn,vc,vm;out vec2 vt;
void main(){vec4 w=uM*vec4(p,1.);vp=w.xyz;vn=mat3(uM)*n;vc=c;vm=m;vt=t;gl_Position=uVP*w;}`,FSH=`#version 300 es
precision highp float;in vec3 vp,vn,vc,vm;in vec2 vt;uniform vec3 uE,uW,uL,uS,uFw;uniform vec4 uP;out vec4 o; // uP＝夜・モニターか・時刻・種類
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float k=vm.z;
 if(k>5.5&&k<6.5){vec2 q=vp.zy;float d=ns(q*9.)*.6+ns(q*31.)*.4,s=smoothstep(.62,.95,d),st=smoothstep(.975,1.,sin((q.x*1.3+q.y)*7.+.6))*.05;float e=.030+.10*s+st;o=vec4(uS*1.05,e*(.35+.65*(1.-uP.x)));
  if(uP.w>.5){/* 前が大破：弾の当たった所から広がるひび */float cr=0.,ha=0.;for(int i=0;i<3;i++){vec2 c=i==0?vec2(.16,.07):i==1?vec2(-.34,-.05):vec2(.62,.02);float R=i==0?.55:.34;vec2 d=vt-c;float r=length(d),A=atan(d.y,d.x)*1.5915*1.4,j0=h(vec2(float(i),7.)),f=floor(A+(.10*abs(fract(r*9.+j0)-.5)+.03*sin(r*70.))),j=h(vec2(f,float(i)+3.)),x=abs(fract(A+(.10*abs(fract(r*9.+j0)-.5)+.03*sin(r*70.)))-.15-.7*j)*r*.63;float len=R*(.35+.65*h(vec2(f,float(i)+9.)));cr=max(cr,(1.-smoothstep(.0008,.0030,x))*step(r,len)*step(.012,r));
    float ro=r+.012*ns(vec2(A*1.3,float(i))*3.),q1=abs(ro-.045-.02*float(i)),q2=abs(ro-.12);cr=max(cr,(1.-smoothstep(.0008,.0028,q1))*step(.35,h(vec2(f,1.))));cr=max(cr,(1.-smoothstep(.0008,.0024,q2))*step(.6,h(vec2(f,2.))));ha=max(ha,1.-smoothstep(.012,.075,r));}
   vec3 k0=mix(vec3(.93,.95,.94)*(1.-.75*uP.x),o.rgb,.25);o=mix(o,vec4(k0,.86),cr);o.rgb=mix(o.rgb,k0,ha*.6*(1.-cr));o.a=max(o.a,ha*.62*(.7+.3*ns(vt*160.)));}
  return;}
 if(k>6.5){vec2 a=abs(vt);float ln=.5+.5*sin(gl_FragCoord.y*2.0944),v=dot(vt*vt,vt*vt),ro=fract(vt.y*.5-uP.z*.11);float dk=.10*ln+.34*smoothstep(.45,1.9,v)+.05*h(gl_FragCoord.xy+uP.z)+.05*smoothstep(.93,1.,ro);vec3 c=vec3(.01,.05,.05);
  // 画面のしるし：四すみの角・中央の十字・左右の目盛り
  float g=0.;vec2 w=fwidth(vt)*1.4;vec2 e=abs(a-vec2(.93,.90));if((e.x<w.x&&a.y>.74&&a.y<.90)||(e.y<w.y&&a.x>.85&&a.x<.93))g=1.;if(uP.w>.5){}else{}
  if(abs(vt.y)<w.y&&a.x>.03&&a.x<.09)g=1.;if(abs(vt.x)<w.x&&a.y>.05&&a.y<.12)g=1.;if(a.x>.80&&a.x<.80+(mod(floor((vt.y+1.)*20.),5.)<.5?.045:.02)&&fract((vt.y+1.)*20.)<w.y*22.&&a.y<.55)g=1.;
  o=mix(vec4(c,dk+.07),vec4(.55,1.,.80,.62),g);
  if(uP.w>.5){/* 前が大破：砂の嵐と、横に流れる乱れ。切り替え中は、ほとんど見えない */float t=floor(uP.z*18.),n=h(floor(gl_FragCoord.xy/2.)+t*7.3),b=step(.80,ns(vec2(vt.y*7.+uP.z*1.7,t*.37))),wv=smoothstep(.62,.9,ns(vec2(vt.y*2.2-uP.z*.8,3.))),m=uP.w>1.5?.93:clamp(.20+.42*b+.30*wv,0.,.8);o=mix(o,vec4(vec3(n*.62+.05)*vec3(.86,1.,.96),.95),m);}
  return;}
 vec3 N=normalize(vn),V=normalize(uE-vp);if(dot(N,V)<0.&&k<4.5&&k>5.5)N=-N;vec3 tw=uW-vp;float d2=dot(tw,tw);vec3 L=normalize(tw+vec3(0.,.25,0.));
 vec3 c=vc;float g=vm.y;
 if(k<.5||k>4.5&&k<5.5){vec2 q=abs(N.y)>.6?vp.xz:abs(N.x)>.6?vp.zy:vp.xy;float s=ns(q*vec2(26.,4.))*.5+ns(q*90.)*.3+ns(q*3.)*.2;c*=.80+.36*s;float sc=smoothstep(.80,.9,ns(q*vec2(6.,60.)))*smoothstep(.6,.75,ns(q*5.));c=mix(c,vec3(.42,.40,.36),sc*.35);
  if(k>4.5){vec2 z=fract(q/vec2(.46,.62)+vec2(.2,.35));vec2 e=min(z,1.-z)*vec2(.46,.62);float m=min(e.x,e.y);c*=mix(.48,1.,smoothstep(.0,.006,m));c*=1.+.10*smoothstep(.012,.007,m);float b=length(vec2(e.x-.03,e.y-.03));c=mix(c,c*1.5,smoothstep(.008,.006,b)*.8);}}
 else if(k<1.5||k>3.5){vec2 q=abs(N.y)>.5?vp.xz:vp.zy;c*=.84+.30*ns(q*420.)*.7+.12*ns(q*22.);}
 float df=max(dot(N,L),0.),wr=max(dot(N,L)*.5+.5,0.);vec3 lit=uL*(df*1.05+wr*wr*.40)/(1.+d2*.5)+uL*(.20+.10*max(N.y,0.)+.07*max(-N.x*uFw.x-N.z*uFw.z,0.))+vec3(.010,.012,.016);
 lit+=vec3(1.,.55,.22)*uP.x*.16*(.4+.6*max(-N.y*.6+.4,0.))/(1.+4.*dot(vp-uE,vp-uE));
 vec3 H=normalize(L+V);float sp=pow(max(dot(N,H),0.),mix(9.,60.,g))*g/(1.+d2*.4);float fr=pow(1.-max(dot(N,V),0.),4.)*g*.35;vec3 r=c*lit*1.55+uL*(sp*.75+fr*.5);
 if(k>1.5&&k<2.5){vec3 R=reflect(-V,N);r+=c*uL*(.25+.55*smoothstep(-.1,.5,dot(R,uFw)))*.55;}
 r=mix(r,vc*(.55+.75*uP.x),vm.x);r=r/(1.+max(max(r.r,max(r.g,r.b))-.75,0.));o=vec4(pow(r,vec3(.94)),1.);}`;
E.up=(m,T)=>{if(!m.vao){m.vao=gl.createVertexArray();m.buf=gl.createBuffer();gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);let o=0;for(const [i,n]of[[0,3],[1,3],[2,3],[3,3],[4,2]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,56,o*4);o+=n;}gl.bindVertexArray(null);}gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.STATIC_DRAW);m.n=T.length/14;};
// 今、この視点で描くか（運転中だけ。写真・観光・別の画面では使わない）
E.act=()=>CMODE.k==='eye'&&DRIVE.on&&!THUMBING&&!(window.TOUR&&document.body.classList.contains('touring'))&&!(typeof RCE!=='undefined'&&RCE.on)&&!!VS&&!!gl;
E.ready=()=>{const S=E.S;if(S&&S.key===VS&&S.FY===FY&&S.FR===FRONT&&S.md===CFG.eyeM)return true;try{const t=performance.now();E.S=E.scan();E.build(E.S);E.ms=performance.now()-t;gl.bindVertexArray(null);camFUi();}catch(e){console.warn('運転手の視点',e);E.S=null;return false;}return true;};
// 目の場所と向き：車体の傾きは、首で少しだけ打ち消す
E.cam=()=>{const S=E.S,c=S.mon?S.c3:S.e,on=VT.on;VT.on=true;eye=vtx(c);VT.on=on;const k=S.mon?1:.82,ps=-(EYV.pit)-(S.open?.10:.07),y=E.yaw,cp=Math.cos(ps);
  let f=[S.FR*cp*Math.cos(y),Math.sin(ps),S.FR*cp*Math.sin(y)],u=[0,1,0];const rx=VT.rx*k,rz=VT.rz*k,R=p=>{const cr=Math.cos(rx),sr=Math.sin(rx),y1=p[1]*cr-p[2]*sr,z1=p[1]*sr+p[2]*cr,cz=Math.cos(rz),sz=Math.sin(rz);return[p[0]*cz-y1*sz,p[0]*sz+y1*cz,z1];};
  FW=norm(R(f));u=R(u);RT=norm(crs(FW,u));UP=crs(RT,FW);focal=Math.max(CH*.72,Math.min(CW*.50,CH))*E.z;SCX=0;};
 const mat=()=>{const n=.045,fa=600,f=2*focal/CH,D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],P=new Float32Array([f/(CW/CH),0,0,0,0,f,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]);return[P,new Float32Array([RT[0],UP[0],-FW[0],0,RT[1],UP[1],-FW[1],0,RT[2],UP[2],-FW[2],0,-D(RT,eye),-D(UP,eye),D(FW,eye),1])];};
E.draw=sky=>{const S=E.S,M=E.M;if(!S||!drvReady())return;if(!E.p){E.p=mkProg(VSH,FSH);}const v0=VPm,[P]=mat(),VM=vehMatrix();let [,V]=mat();
  // 運転席は、モニターのときも席の目から描く
  const e0=eye;if(S.mon){VT.on=true;eye=vtx(S.e);VT.on=false;V=mat()[1];}const VP=M4.mul(P,V);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const mv_=cbMe(),bl=mv_&&CFG.dmg&&cbBlind(mv_,cbD(CFG.dmg))?cbStall(CFG.dmg)>0?2:1:0;/* 前が大破＝1、操縦の切り替え中＝2 */const u=E.p.u,lt=sky.light,use=()=>{gl.useProgram(E.p.p);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uE,eye);VT.on=true;const w=vtx([S.e[0]+S.FR*(S.dw+.25),S.e[1]+.15,S.e[2]]);VT.on=false;gl.uniform3fv(u.uW,w);const sm=S.mon?.42:1;gl.uniform3fv(u.uL,S.mon?[.34+lt[0]*.16,.44+lt[1]*.18,.46+lt[2]*.18]:[lt[0]*1.02,lt[1]*.99,lt[2]*.95]);gl.uniform3fv(u.uS,HAZE.map(x=>x/255));gl.uniform3fv(u.uFw,FW);gl.uniform4f(u.uP,NIGHT,S.mon,ANIMT%1000,bl);};
  const dr=(k,X)=>{const m=M[k];if(!m.n)return;gl.uniformMatrix4fv(u.uM,false,X||VM);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
  // 壁を描き、窓の所だけを奥まで空ける。lock＝壁の所をいちばん手前にして、窓の外の車両が壁の内側に出ないようにする
  const col=v=>gl.colorMask(v,v,v,v),wall=(c,lock)=>{use();gl.disable(gl.BLEND);col(false);gl.depthRange(0,0);dr('pane');col(c);gl.depthRange(0,1);dr('shell');col(false);gl.depthFunc(gl.ALWAYS);if(lock){gl.depthRange(0,0);dr('shell');}gl.depthRange(1,1);dr('pane');gl.depthFunc(gl.LEQUAL);gl.depthRange(0,1);col(true);gl.enable(gl.BLEND);gl.bindVertexArray(null);};
  if(!S.open)wall(true,true);
  if(!S.mon){/* 自分の車両：部屋の形だけを、窓の外に見える面に替えて描く */const lv=GM.lv,rt=GM.rot,bs=GM.base,b1=GM.bk,b2=GM.bkS;E.nil=E.nil||mkMesh();VPm=VP;setMainCommon(sky);E.dr=true;E.drv=S.o?E.who(S):null;
    GM.lv=lv.map((_,i)=>({nw:i?E.nil:E.X,wf:E.nil,pf:E.nil}));if(!S.open)GM.rot=S.fw?[]:(rt||[]).filter(e=>!e.pivot||S.FR*(e.pivot[0]-S.e[0])>.5);GM.base=S.open?S.B||bs:E.nil;GM.bk=[];GM.bkS=[];const dp=VS.dpan;if(!S.open)VS.dpan=[];try{EYV.raw(sky,ANIMT,false);}finally{GM.lv=lv;GM.rot=rt;GM.base=bs;GM.bk=b1;GM.bkS=b2;VS.dpan=dp;E.dr=false;VPm=v0;}}
  if(!S.open){use();gl.enable(gl.BLEND);gl.depthMask(false);gl.depthFunc(gl.LESS);gl.depthRange(0,0);dr('pane');gl.depthRange(0,1);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);wall(false);use();gl.disable(gl.BLEND);dr('dash');
    const sp=Math.hypot(VEH.v||0,VEH.vs||0)/3/DRIVE_TEST*3.6,st=E.sw;st[0]+=(clamp(Math.abs(VEH.v)>.02?(VEH.om||0)*2.2:0,-1.5,1.5)-st[0])*.18;
    const T=(c,X)=>M4.mul(VM,M4.mul(M4.tr(...c),M4.mul(X,M4.tr(-c[0],-c[1],-c[2])))),w=S.wh;dr('wheel',w.h==='stick'?T(w.c,axisRot([0,0,1],clamp((VEH.v||0)*.004,-.12,.12)*-S.FR)):T(w.c,axisRot(norm(w.ax),-st[0]*1.4*1)));
    const val=[clamp(sp/160,0,1),clamp(.12+Math.abs(st[1])*.8,0,1),clamp(typeof FUEL==='object'&&FUEL&&FUEL.max?FUEL.v/FUEL.max:.7,0,1)];st[1]+=(clamp(Math.abs(VEH.v||0)/(DRIVE_TEST*26),0,1)-st[1])*.08;
    S.G.forEach((g,i)=>{const h=g.a0+(g.a1-g.a0)*val[i],c=Math.cos(h),s=Math.sin(h),k=g.r/.052,up=[0,1,2].map(q=>(g.q[q]*c+g.u[q]*s)*k),rt=[0,1,2].map(q=>(g.u[q]*c-g.q[q]*s)*k);dr('ndl',M4.mul(VM,new Float32Array([-g.ax[0],-g.ax[1],-g.ax[2],0,...up,0,...rt,0,...g.c,1])));});
    if(S.tag)dr('tag',M4.mul(M4.mul(VM,M4.tr(...S.tag)),M4.mul(M4.rx(-VT.rx*.9+Math.sin(ANIMT*2.1)*.03+st[0]*.12),M4.rz(-VT.rz*.9+Math.sin(ANIMT*1.7)*.02))));}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);eye=e0;VPm=v0;setMainCommon(sky);};
E.who=S=>{let b=null,m=.9;for(const c of crew){const d=Math.hypot(c.px-L/2-S.sx,c.pz-W/2-S.sz);if(d<m){m=d;b=c;}}return b;};
// 砂嵐の絵は、窓の外だけに描く
E.clip=f=>{const S=E.S;if(!S||S.open)return f();ctx.save();ctx.beginPath();VT.on=true;const e0=eye;if(S.mon)eye=vtx(S.e);for(const v of S.poly){let a=v.map(p=>camPt(...vtx(p)));if(a.some(p=>p[2]<.05))continue;a=a.map(p=>[CW/2+p[0]*focal/p[2],CH/2-p[1]*focal/p[2]]);let s=0;for(let i=0;i<a.length;i++){const q=a[(i+1)%a.length];s+=a[i][0]*q[1]-q[0]*a[i][1];}if(s<0)a.reverse();a.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();}eye=e0;VT.on=false;ctx.clip();try{f();}finally{ctx.restore();}};
}
/* ---- つなぐ ---- */
EYV.raw=drawVehBody0;
{const _s=setupCam;setupCam=function(){_s.apply(this,arguments);EYV.on=EYV.act()&&EYV.ready();if(EYV.on)EYV.cam();};
 const _g=glFrame;glFrame=function(sky){const r=_g.apply(this,arguments);if(EYV.on){try{EYV.draw(sky);}catch(e){if(!EYV.err++)console.warn('運転手の視点',e);}}return r;};
 const _w=drawStorm;drawStorm=function(){return EYV.on?EYV.clip(()=>_w()):_w();};
 // 見回す：視点を回すと首を回し、寄ると目をこらす。視点の種類は変えない
 const _t=camTurn;camTurn=function(dy,dp){if(!DRIVE.on||CMODE.k!=='eye')return _t.apply(this,arguments);EYV.yaw=clamp(EYV.yaw-dy,-1.25,1.25);EYV.pit=clamp(EYV.pit+dp,-.6,.6);};
 const _z=camZoom;camZoom=function(m){if(!DRIVE.on||CMODE.k!=='eye')return _z.apply(this,arguments);EYV.z=clamp(EYV.z/m,.8,2.2);};
 const _p=camPan;camPan=function(){if(DRIVE.on&&CMODE.k==='eye')return;return _p.apply(this,arguments);};
 /* 風景：カメラは車両の屋根より高い所（地面から、離れる距離の36%か、屋根の少し上）。ほぼ水平に見るので、車両は画面の下寄りになる */
 const _k=camTick;camTick=function(dt){const r=_k.apply(this,arguments);if(DRIVE.on&&CMODE.k==='view'){let t=0;for(let i=0;i<NLV;i++)if(VS&&VS.lv[i]&&VS.lv[i].wf.length)t=i+1;const h=Math.max(cam.dist*.36,FY+t*LH+cam.dist*.05)+TN.camH,y=h-cam.dist*Math.sin(Math.max(0,cam.pitch));cam.ty+=(y-cam.ty)*(1-Math.exp(-dt*TN.camS));}return r;};
}
