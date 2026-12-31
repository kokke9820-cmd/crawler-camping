'use strict';
/* ==== 車台や部屋の大きさを変えたとき、外側の物も一緒に動かす（作者の指示 2026-12-31「車台のサイズを変えたり部屋を広げたとき、外側のものも一緒に動くようにする」） ====
   前は、広げた分だけ端が外へ出て、外側の装甲・窓・タイヤなどが元の場所に残り、車体に埋もれた。
   いまは、変える前と後の「車台の形」「階ごとの部屋の形」を比べ、物のいちばん近くの端が動いた分だけ、その物も動かす。縮めたときも同じ。
   ・壁の区切りに付く物（窓・扉・外壁の材質・装甲・灯り・柵・区切りの色）は、付いている壁に付いていく
   ・大型ブロックは、近い方の端（車台か部屋）に付いていく。端が重なっているときは部屋。床の高さより下の物は、いつも車台。左右の真ん中の物は、真ん中のまま
   ・外壁の表面の部品は、ブロックの上ならそのブロックに、そうでなければ壁に付いていく
   ・足回りは車台に付いていく。前後の端に近い車軸は一緒に動き、履帯は端まで伸びる。車輪・履帯のそばのブロック（泥よけなど）は、その足回りと同じだけ動く
   ・全長・幅のボタンで伸ばしたとき、端まで部屋やデッキがある所は、部屋・デッキも一緒に伸びる（縮めると端の部屋が無くなるのと対。伸ばさないと、鼻先と部屋の間にすき間があく）。仕切り壁も新しい外壁まで伸びる
   ・正面操縦席は、いちばん前の壁に付いていく。縮めたときは後ろへ下がり、重なった家具は「はみ出した家具」として外す
   ・前後の端にある物（鼻先・後ろの張り出し）は、幅を変えても左右に割らない。壁からはみ出すときだけ寄せる
   ・大きさは変えない（履帯と、端から端まで張った幌だけは伸びる）。家具・屋上に置いた設備は、マスのまま動かさない
   入り口は resizeHull（全長・幅のボタン）と paintRect（部屋・車台を囲む）。中で何度呼ばれても、いちばん外側で1回だけ合わせる。
   新しい外側の物を CFG に足したら、efApply に足す。gear-pick.js のあとに読む */
const EFO={dep:0};
const efMask=()=>{const h=Array.from(HMASK),R=[(i,j)=>i>=0&&j>=0&&i<L0&&j<W0&&!!h[j*L0+i]],L0=L,W0=W;for(let k=0;k<NLV;k++){const a=Array.from(LV[k]);R.push((i,j)=>i>=0&&j>=0&&i<L0&&j<W0&&a[j*L0+i]===1);}R.L=L0;R.W=W0;const s=[h,...LV.map(a=>Array.from(a,v=>v===1?1:0))];R.sig=s.map(a=>a.join('')).join('|')+'/'+L0;
  const d=LV.map(a=>Array.from(a,v=>v?1:0));R.surf=(k,i,j)=>i>=0&&j>=0&&i<L0&&j<W0&&(!!d[k][j*L0+i]||(k===0?!!s[0][j*L0+i]:!!s[k][j*L0+i]));return R;};
function efTake(){const m=L=>L.map(x=>new Map(x));return{M:efMask(),i:SYMSH.i,j:SYMSH.j,E:[EDG,ARM,RAIL,SKIN,ATT].map(m),wp:['wpc','wpt'].map(q=>CFG[q]?Object.assign({},CFG[q]):null)};}
// 前の形 A の、筋 c の端 e（sg＝1 なら＋側）が、新しい形 B でどれだけ動いたか。隣の部屋とつながって端が無くなったときは null
function efMove(A,B,ax,sg,c,e,D,nl,nw){const sh=ax?D[1]:D[0],cs=ax?D[0]:D[1],n=ax?nl:nw,lane=clamp(c+cs,0,n-1),N=q=>ax?B(lane,q):B(q,lane),O=q=>ax?A(c,q-sh):A(q-sh,c);let q=(sg>0?e-1:e)+sh,d=0;
  if(N(q)){while(N(q+sg)){q+=sg;d++;if(O(q))return null;}return d*sg;}
  for(let g=0;g<48;g++){q-=sg;d++;if(N(q))return-d*sg;}return null;}
function efApply(S){const A=S.M,B=efMask();if(A.sig===B.sig)return false;const D=[SYMSH.i-S.i,SYMSH.j-S.j],oL=A.L,oW=A.W,mv=(k,ax,sg,c,e)=>efMove(A[k],B[k],ax,sg,c,e,D,L,W);
  // 筋 c（無ければ近くの筋）の端の並び [場所, 向き, 筋]
  const ends=(k,ax,v)=>{const n=ax?oL:oW,m=ax?oW:oL,c0=clamp(Math.floor(v),0,n-1);for(let g=0;g<n;g++)for(const c of g?[c0-g,c0+g]:[c0]){if(c<0||c>=n)continue;const R=[];for(let q=0;q<m;q++){const f=p=>ax?A[k](c,p):A[k](p,c);if(!f(q))continue;if(!f(q-1))R.push([q,-1,c]);if(!f(q+1))R.push([q+1,1,c]);}if(R.length)return R;}return[];};
  // 物の場所 u（軸 ax。0＝前後 1＝左右）が動く量。hint＝面の向き、T＝端から中へどこまでを「端の物」と見るか
  const go=(ks,ax,u,v,hint,T,mid)=>{let b=null;if(mid&&!hint)for(const k of ks){const R=ends(k,ax,v);if(R.length){const a=R[0],z=R[R.length-1];if(Math.abs(u-(a[0]+z[0])/2)<.3)return both(k,ax,a,z);}}for(const k of ks)for(const [e,sg,c] of ends(k,ax,v)){if(hint&&sg!==hint)continue;const o=(u-e)*sg,d=Math.abs(o);if(o<-T||o>5)continue;if(k&&o>.6){/* 部屋から離れて、下の甲板に付いている物は、部屋には付いていかない */const G=A[k===1?0:k-1],q=Math.floor(u);if(ax?G(c,q):G(q,c))continue;}if(!b||d<b.d-.02)b={d,k,e,sg,c};}
    if(b)return mv(b.k,ax,b.sg,b.c,b.e)||0;return 0;};
  const both=(k,ax,a,z)=>((mv(k,ax,-1,a[2],a[0])||0)+(mv(k,ax,1,z[2],z[0])||0))/2;
  // 車体の前後の端より外にある物（鼻先・後ろの張り出し）は、ひとまとまりなので左右には割らない。真ん中がずれた分だけ動く
  const tip=(u,v,hx)=>{const X=ends(0,0,v);if(!X.length)return null;const a=X[0][0],z=X[X.length-1][0],m=hx?1:-.15;if(!(hx>=0&&u>z-(hx?m:-.15)||hx<=0&&u<a+(hx?m:-.15)))return null;const R=ends(0,1,clamp(u,a+.5,z-.5));if(!R.length)return null;
    const p=R[0],q=R[R.length-1],t=both(0,1,p,q),lo=p[0]+(mv(0,1,-1,p[2],p[0])||0),hi=q[0]+(mv(0,1,1,q[2],q[0])||0);if(v>p[0]&&v<q[0]&&(v+t<lo||v+t>hi))return null;return t;};
  // 高さ（床から）→ 比べる形。1階は車台と部屋、2階から上はその階の部屋（その上に載る物は下の階）
  const lvl=y=>{let k=Math.max(0,Math.floor((y+.05)/LH));if(y<.3)return[0];while(k>0&&!A[k+1].any)k--;return k?[k+1]:[1,0];};// 端が重なっているとき、床より上の物は部屋、下の物は車台
  for(let k=0;k<A.length;k++)A[k].any=(()=>{for(let j=0;j<oW;j++)for(let i=0;i<oL;i++)if(A[k](i,j))return true;return false;})();
  const hint=v=>Math.abs(v)>.6?Math.sign(v):0;
  /* ---- 足回り ---- */
  const AN=[];// 一緒に動かすそばのブロック用：[x0,x1,z0,z1,前後に動いた量,左右に動いた量]
  const axle=(P,R)=>{// 前後の端に近い車軸のまとまりを、端と一緒に動かす
    const X=[...new Set(P.map(p=>p.i))].sort((a,b)=>a-b),G=[];for(const x of X){const g=G[G.length-1];if(g&&x-g[g.length-1]<=R)g.push(x);else G.push([x]);}const T=Math.min(2.6,oL*.35),r=new Map();if(G.length<2)return r;
    for(const [g,sg] of[[G[0],-1],[G[G.length-1],1]]){const u=(sg<0?g[0]:g[g.length-1])+.5,d=go([0],0,u,oW/2,sg,T);if(d)for(const x of g)r.set(x,d);}return r;};
  for(const [q,rr] of[['tires',p=>(+p.d||2.6)],['legs',()=>1.6]]){const g=CFG[q],P=g&&Array.isArray(g.P)?g.P.filter(p=>p&&isFinite(p.i)&&!p.m):[];if(!P.length)continue;for(const p of P){p.i-=D[0];p.j-=D[1];}const ax=axle(P,Math.max(...P.map(rr))+.6);
    for(const p of P){const u=p.i+.5,v=p.j+.5,dx=ax.get(p.i)||0,dz=go([0],1,v,u,0,q==='tires'?1.1:.8),r=rr(p)/2+.35;AN.push([u-r,u+r,v-1.3,v+1.3,dx,dz]);p.i+=D[0]+dx;p.j+=D[1]+dz;}}
  if(CFG.arms&&Array.isArray(CFG.arms.P))for(const p of CFG.arms.P){if(!p||!isFinite(p.i))continue;const u=p.i-D[0]+.5,v=p.j-D[1]+.5;p.i+=go([0],0,u,v,0,.6);p.j+=go([0],1,v,u,0,.6);}
  if(Array.isArray(CFG.tracks)&&CFG.tracks.length){const Q=CFG.tracks.map(T=>{const c=D[0]-(L-oL)/2,e=D[1]-(W-oW)/2;return{T,x0:T.x0-c+oL/2,x1:T.x1-c+oL/2,z0:T.z0-e+oW/2,z1:T.z1-e+oW/2};});
    for(const q of Q){const v=(q.z0+q.z1)/2,many=Q.some(o=>o!==q&&Math.abs((o.z0+o.z1)/2-v)<.4),dz=go([0],1,v,(q.x0+q.x1)/2,0,1.1,1);let a=go([0],0,q.x0,v,-1,2.2),b=go([0],0,q.x1,v,1,2.2);if(many)a=b=a||b;else if(q.x1+b-q.x0-a<2)a=b=0;
      AN.push([q.x0-.6,q.x1+.6,q.z0-.3,q.z1+.3,many?a:0,dz,many?2:1]);const T=q.T;T.x0=r3(T.x0+a);T.x1=r3(T.x1+b);T.z0=r3(T.z0+dz);T.z1=r3(T.z1+dz);if(many&&Array.isArray(T.cuts))T.cuts=T.cuts.map(c=>c+a);}}
  if(Array.isArray(CFG.engines))for(const e of CFG.engines){if(!e||!ENGINES[e.t])continue;const [w,d]=engFp(e),u=e.i-D[0]+w/2,v=e.j-D[1]+d/2;e.i+=go([0],0,u,v,0,.1);e.j+=go([0],1,v,u,0,.1);}
  /* ---- 正面操縦席 ---- */
  for(const o of items){const n=efCab(o,A,D);if(n==null)continue;const k=(o.lv||0)+1,T=tilesOf(o),c=T[0][1]-D[1],d=mv(k,0,FRONT,c,n);if(!d)continue;const P=T.map(([a,b])=>[a+d,b]);if(P.every(([a,b])=>B[k](a,b))&&!items.some(q=>q!==o&&(q.lv||0)===k-1&&tilesOf(q).some(([a,b])=>P.some(p=>p[0]===a&&p[1]===b)))){o.i+=d;delete o._0;}}
  /* ---- 大型ブロック ---- */
  const BD=new Map();// ブロックの番号 → 動いた量
  if(Array.isArray(CFG.bk)){const Q=CFG.bk.map((b,n)=>{if(!b||!Array.isArray(b.o))return null;const u=b.o[0]-D[0],v=b.o[2]-D[1],y=b.o[1],N=b.n||[0,1,0],hx=hint(N[0]),hz=hint(N[2]),ks=lvl(y);
      let dx=go(ks,0,u,v,hx,hx?1.4:.75),dz=go(ks,1,v,u,hz,hz?1.4:.75,1);const w=y<.9&&Math.abs(v-oW/2)>.3&&AN.find(a=>u>=a[0]&&u<=a[1]&&v>=a[2]&&v<=a[3]);let t=null;
      if(w){if(w[6]===2||!dx)dx=w[4];if(w[6]||!dz&&!hx)dz=w[5];}else if((t=tip(u,v,hx))!=null)dz=t;
      return{b,n,u,v,y,hx,w,t,dx,dz,s:Math.abs(b.a*b.b)};});
    // 端の物に載っている小さい物（いかり・灯りなど）は、載っている物と同じだけ動く
    const T=Q.filter(q=>q&&q.t!=null&&q.hx);for(const q of Q)if(q&&!q.w&&q.t==null){const o=T.find(o=>o.s>q.s*4&&Math.abs(o.u-q.u)<o.b.h/2+.4&&Math.abs(o.v-q.v)<o.b.b/2+.15&&Math.abs(o.y-q.y)<o.b.a/2+.3||o.s>q.s*4&&Math.abs(o.u-q.u)<o.b.h/2+.4&&Math.abs(o.v-q.v)<o.b.a/2+.15&&Math.abs(o.y-q.y)<o.b.b/2+.3);if(o){q.dz=o.dz;}}
    for(const q of Q)if(q){BD.set(q.n,[q.dx,q.dz]);if(q.dx||q.dz){const o=q.b.o;q.b.o=[r3(o[0]+q.dx),o[1],r3(o[2]+q.dz)];delete q.b._0;}}}
  /* ---- 表面の部品（外壁・屋根・車台に付けた物） ---- */
  if(Array.isArray(CFG.bs))for(const s of CFG.bs){if(!s||!s.wl||!s.P)continue;const cx=D[0]-(L-oL)/2,cz=D[1]-(W-oW)/2,P=[s.P[0]-cx,s.P[1],s.P[2]-cz],N=norm(s.N||[0,1,0]),u=P[0]+oL/2,v=P[2]+oW/2,y=P[1]-(s.fy!=null?s.fy:FY);let m=null;
    if(typeof VS_BK!=='undefined'&&VS_BK.length){let t=.75;const O=v3.add([P[0],y+FY,P[2]],v3.mul(N,.35)),I=v3.mul(N,-1);for(const p of VS_BK){if(p.bk==null||!BD.has(p.bk))continue;const h=rayHit([p],O,I);if(h&&h.t<t){t=h.t;m=BD.get(p.bk);}}}
    if(!m){const hx=hint(N[0]),hz=hint(N[2]),k=lvl(y),ks=hx&&hx===FRONT||y<-.2?[0]:k[0]===0?[1,0]:k;m=[go(ks,0,u,v,hx,hx?1.4:.75),go(ks,1,v,u,hz,hz?1.4:.75,1)];const t=hx?tip(u,v,hx):null;if(t!=null)m[1]=t;}
    if(m[0]||m[1]){s.P=[r3(s.P[0]+m[0]),s.P[1],r3(s.P[2]+m[1])];delete s.o0;}}
  /* ---- 幌・荷台 ---- */
  if(Array.isArray(CFG.horo))for(const r of CFG.horo){if(!r||!isFinite(r.i0))continue;const k=Math.max(0,r.k|0),ks=k?A[k+1].any?[k+1,k]:[k]:[0,1];for(const [a,b,ax] of[['i0','i1',0],['j0','j1',1]]){const s=D[ax],c=ax?(r.i0+r.i1+1)/2-D[0]:(r.j0+r.j1+1)/2-D[1],lo=r[a]-s,hi=r[b]+1-s,f=(e,sg)=>{for(const q of ks)for(const [p,g,cc] of ends(q,ax,c))if(g===sg&&(p===e||(e-p)*sg>0&&(e-p)*sg<4))return[mv(q,ax,g,cc,p)||0,p===e];return null;},x=f(lo,-1),z=f(hi,1);
      if(x&&z){r[a]+=x[0];r[b]+=z[0];}else if(x||z){const d=(x||z)[0];r[a]+=d;r[b]+=d;}if(r[b]<r[a])r[b]=r[a];}}
  /* ---- 壁の区切り ---- */
  const kk=(i,j,d)=>i+','+j+','+d;
  const dest=(k,key)=>{const q=key.split(','),i=+q[0],j=+q[1],d=+q[2];if(d>1)return null;const a=[i,j],b=d?[i,j+1]:[i+1,j];let f=A[k+1],g=B[k+1],p=f(...a),r=f(...b);if(p===r){f=(x,y)=>A.surf(k,x,y);g=(x,y)=>B.surf(k,x,y);p=f(...a);r=f(...b);if(p===r)return null;}
    const sg=p?1:-1,c=d?i:j,e=(d?j:i)+1,n=efMove(f,g,d,sg,c,e,D,L,W);if(!n)return null;return d?[i+D[0],j+D[1]+n,d]:[i+D[0]+n,j+D[1],d];};
  [EDG,ARM,RAIL,SKIN,ATT].forEach((T,n)=>S.E[n].forEach((m,k)=>{const Q=[];m.forEach((v,key)=>{const t=dest(k,key);if(t)Q.push([key,t,v]);});for(const [key] of Q){const q=key.split(',');T[k].delete(kk(+q[0]+D[0],+q[1]+D[1],q[2]));}
    for(const [,t,v] of Q){const o=kk(...t),h=T[k].get(o);if(!h||n===0&&h.t==='wall')T[k].set(o,v);}}));
  ['wpc','wpt'].forEach((w,n)=>{const m=S.wp[n];if(!m||!CFG[w])return;const Q=[];for(const x in m){const [lv,key]=x.split('|'),t=+lv<NLV&&dest(+lv,key);if(t)Q.push([lv,key,t,m[x]]);}for(const [lv,key] of Q){const q=key.split(',');delete CFG[w][lv+'|'+kk(+q[0]+D[0],+q[1]+D[1],q[2])];}for(const [lv,,t,v] of Q)CFG[w][lv+'|'+kk(...t)]=v;});
  // 新しくできた壁には、隣の壁の色と材質だけを写す（白い継ぎはぎにならないように）
  for(let k=0;k<NLV;k++){const add=[];for(let j=0;j<W;j++)for(let i=0;i<L;i++){if(!B[k+1](i,j)||A[k+1](i-D[0],j-D[1]))continue;for(const [dx,dz] of DIR4){if(B[k+1](i+dx,j+dz))continue;const d=dx?0:1,K=n=>dx?kk(dx>0?i:i-1,j+n,0):kk(i+n,dz>0?j:j-1,1);if(SKIN[k].has(K(0)))continue;
      for(const n of[1,-1,2,-2,3,-3]){const s=SKIN[k].get(K(n)),a=dx?[i,j+n]:[i+n,j],o=dx?[i+dx,j+n]:[i+n,j+dz];if(!s||!B[k+1](...a)||B[k+1](...o))continue;const c={};for(const q of['col','cols','pat','body','m','d'])if(s[q]!=null)c[q]=JSON.parse(JSON.stringify(s[q]));if(Object.keys(c).length)add.push([K(0),c]);break;}}}
    for(const [q,c] of add)SKIN[k].set(q,c);}
  return true;}
// いちばん前の壁に付いている操縦席なら、その壁の場所（前の形のマス）
function efCab(o,A,D){const d=ITEMS[o.t];if(!d||!d.cockpit)return null;const k=(o.lv||0)+1,T=tilesOf(o).map(([a,b])=>[a-D[0],b-D[1]]),f=FRONT>0?Math.max(...T.map(t=>t[0]))+1:Math.min(...T.map(t=>t[0]));return A[k]&&!A[k](FRONT>0?f:f-1,T[0][1])?f:null;}
// 前の壁が n マス下がる前に、操縦席を下げておく（重なる家具は外す）。戻り値は外した家具の数
function efBack(A,n){let gone=0;for(const o of items.slice()){if(efCab(o,A,[0,0])==null||!items.includes(o))continue;const e=n(o);if(!(e>0))continue;const k=o.lv||0,P=tilesOf(o).map(([a,b])=>[a-FRONT*e,b]);if(!P.every(([a,b])=>A[k+1](a,b)))continue;
    items=items.filter(q=>{const x=q!==o&&(q.lv||0)===k&&tilesOf(q).some(([a,b])=>P.some(p=>p[0]===a&&p[1]===b));if(x)gone++;return!x;});o.i-=FRONT*e;}return gone;}
// 囲んで削るとき：操縦席の前の列が、何列なくなるか
function efCutN(o,p){const i0=Math.min(p.a[0],p.b[0]),i1=Math.max(p.a[0],p.b[0]),j0=Math.min(p.a[1],p.b[1]),j1=Math.max(p.a[1],p.b[1]),T=tilesOf(o);if((o.lv||0)!==(PAINT[p.tool].hull?0:p.lv)||T.some(t=>t[1]<j0||t[1]>j1))return 0;const f=FRONT>0?Math.max(...T.map(t=>t[0])):Math.min(...T.map(t=>t[0]));let n=0;while(f-FRONT*n>=i0&&f-FRONT*n<=i1)n++;return n;}
// 全長・幅のボタンで伸ばした・縮めたとき
function efSize(run,nL,nW,di,dj,fill){if(fill===0)return run();const A=efMask(),oL=L,oW=W,lv=LV.map(a=>Array.from(a)),fm=FM.map(a=>Array.from(a)),rh=RHT.map(m=>new Map(m)),ed=EDG.map(m=>new Map(m));let gone=0;
  // 前を縮める：操縦席を先に下げ、重なる家具を外す
  const cut=FRONT>0?oL-(nL-di):-di;if(cut>0)gone=efBack(A,o=>{const T=tilesOf(o).map(t=>t[0]);return FRONT>0?Math.max(...T)-(oL-1-cut):cut-Math.min(...T);});
  const lost=run();
  for(let j=0;j<W;j++)for(let i=0;i<L;i++){const a=i-di,b=j-dj;if(a>=0&&b>=0&&a<oL&&b<oW)continue;const x=clamp(a,0,oL-1),y=clamp(b,0,oW-1),q=j*L+i,s=y*oL+x;
    for(let k=0;k<NLV;k++){if(!lv[k][s])continue;LV[k][q]=lv[k][s];FM[k][q]=fm[k][s];const h=rh[k].get(x+','+y+',0');if(h)RHT[k].set(i+','+j+',0',h);
      for(const d of[0,1]){const v=ed[k].get(x+','+y+','+d),c=d?[x,y+1]:[x+1,y];if(v&&(d?b===y:a===x)&&A[k+1](x,y)&&A[k+1](...c))EDG[k].set(i+','+j+','+d,v.t==='wall'?Object.assign({},v):{t:'wall'});}}}
  for(const T of[EDG,ARM,RAIL,SKIN,ATT])for(const m of T)for(const key of [...m.keys()]){const [i,j,d]=key.split(',').map(Number);if(d===1&&(i<0||i>=L)||d===0&&(j<0||j>=W))m.delete(key);}// 縮めて車体の外に出た区切り
  return(lost||0)+gone;}
function efRun(f){if(EFO.dep||GHO.dry)return f();const S=efTake();EFO.dep++;let r;try{r=f();}finally{EFO.dep--;}try{efApply(S);}catch(e){console.error(e);}return r;}
afterLoad(()=>{
  {const _r=resizeHull;resizeHull=function(nL,nW,di,dj,fill){return efRun(()=>efSize(()=>_r(nL,nW,di,dj,fill),nL,nW,di,dj,fill));};}
  {const _p=paintRect;paintRect=function(){const P=paint&&PAINT[paint.tool];/* 部屋・車台・デッキを変えるときだけ */if(!P||!(P.hull||P.deck||!['paintAF','cargo','hc','rh','cut','roof','rfit','eng','track','horo','carry','afloor','floor'].some(k=>P[k])))return _p.apply(this,arguments);return efRun(()=>{const p=paint;if(P.v!==0||P.deck||GHO.dry)return _p.apply(this,arguments);const it=items,pos=items.map(o=>o.i),g=efBack(efMask(),o=>efCutN(o,p)),ok=_p.apply(this,arguments);if(!ok){items=it;it.forEach((o,n)=>o.i=pos[n]);}else if(g)toast(`操縦席を下げたので、重なった家具 ${g}個を外しました`);return ok;});};}
});
