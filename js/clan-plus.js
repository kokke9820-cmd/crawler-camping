'use strict';
/* ==== 漠族の部品の細部：重ね装甲と配管 ==== 作者の指示 2026-12-29「漠族に車両パーツ全てにディティールを追加して。配管、装甲の重層など」
   元の形（clan-form.js・clan-form2.js・clan-face.js・clan-gear.js）は変えず、描き終わった形の表面を測って、その上に足す。大きな輪郭とデザインの線は元のまま。
   ・cpR(L)：描いてある大きな面を向きごとに測る道具。d＝見る向き（'+z' など）、［a,b］＝その向きから見た場所（z 向き＝[x,y]、y 向き＝[x,z]、x 向き＝[z,y]）
     plate＝面に沿う当て板（gap で浮かせて柱で支える、on で別の板の上に重ねる）　pipe＝面をはう管（両端は口金か、となりの部品へ続く切りっぱなし）　bun＝管の束
   ・並べて使う部品（横腹・甲板・あばら・竜骨など）の管は、端の高さをそろえてあり、並べると1本につながる
   ・部品の大きさの表（CNP）は変えない。保存した車両の部品の大きさが変わらないようにするため
   clan-form2.js の後に読む */
const CPA={x:[2,1,0],y:[0,2,1],z:[0,1,2]};
function cpR(L,E,C,I,mn){mn=mn||.007;
  const T=[];for(const p of L)for(const f of p.faces||[]){const v=f.v;for(let i=1;i<v.length-1;i++){const a=v[0],b=v[i],c=v[i+1],n=v3.cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]);if(Math.hypot(...n)>mn)T.push([a,b,c,f.n]);}}
  const G={},S=.2,grid=d=>{if(G[d])return G[d];const [A,B,H]=CPA[d[1]],s=d[0]==='+'?1:-1,m=new Map();for(const t of T){if(t[3][H]*s<.03)continue;const a=t.slice(0,3).map(p=>p[A]),b=t.slice(0,3).map(p=>p[B]);for(let i=Math.floor(Math.min(...a)/S);i<=Math.floor(Math.max(...a)/S);i++)for(let j=Math.floor(Math.min(...b)/S);j<=Math.floor(Math.max(...b)/S);j++){const k=i*997+j,q=m.get(k);q?q.push(t):m.set(k,[t]);}}return G[d]=m;};
  // その場所の、いちばん外側の面の高さ（なければ null）
  const top=(d,a,b)=>{const [A,B,H]=CPA[d[1]],s=d[0]==='+'?1:-1,q=grid(d).get(Math.floor(a/S)*997+Math.floor(b/S));let r=null;if(q)for(const [p,u,v]of q){const x1=u[A]-p[A],y1=u[B]-p[B],x2=v[A]-p[A],y2=v[B]-p[B],D=x1*y2-x2*y1;if(Math.abs(D)<1e-9)continue;const x=a-p[A],y=b-p[B],k=(x*y2-x2*y)/D,l=(x1*y-x*y1)/D;if(k<-.002||l<-.002||k+l>1.002)continue;const h=(p[H]+k*(u[H]-p[H])+l*(v[H]-p[H]))*s;if(r===null||h>r)r=h;}return r;};
  const pt=(d,a,b,h)=>{const [A,B,H]=CPA[d[1]],o=[0,0,0];o[A]=a;o[B]=b;o[H]=h*(d[0]==='+'?1:-1);return o;},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(p,n,k)=>[p[0]+n[0]*k,p[1]+n[1]*k,p[2]+n[2]*k],out=(d,n)=>{const H=CPA[d[1]][2],s=d[0]==='+'?1:-1;return n[H]*s<0?n.map(v=>-v):n;};
  const fr=(o,n,t)=>{const b=norm(v3.cross(t,n));return E.sub(p=>[0,1,2].map(k=>o[k]+n[k]*p[0]+b[k]*p[1]+t[k]*p[2]));};
  const R={T,top,fr,miss:[],
   plate(d,a0,a1,b0,b1,o){o=o||{};const la=a1-a0,lb=b1-b0,k=Math.min(o.k==null?.09:o.k,la*.3,lb*.3),h=o.h||.05,z=(o.on||0)+(o.gap||0),mk=l=>{const n=Math.max(1,Math.min(7,Math.round((l-2*k)/.22))),q=[0];for(let i=0;i<=n;i++)q.push((k+(l-2*k)*i/n)/l);q.push(1);return q;},U=mk(la),V=mk(lb),M=U.length-1,N=V.length-1;
     const AB=U.map((u,i)=>V.map((v,j)=>[a0+la*(j===0||j===N?clamp(u,k/la,1-k/la):u),b0+lb*(i===0||i===M?clamp(v,k/lb,1-k/lb):v)])),H=AB.map(r=>r.map(([a,b])=>top(d,a,b)));let no=0,al=0;for(const r of H)for(const x of r){al++;if(x===null)no++;}if(no>al*.12){R.miss.push(['板',d,a0,a1,b0,b1,no,al]);return null;}
     for(let q=0;q<3&&no;q++)for(let i=0;i<=M;i++)for(let j=0;j<=N;j++)if(H[i][j]===null){const w=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>(H[i+x]||[])[j+y]).filter(v=>v!=null);if(w.length)H[i][j]=Math.max(...w);}
     // くぼみや溝は、板でまたぐ
     for(let q=0;q<3;q++)for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){if(i&&i<M)H[i][j]=Math.max(H[i][j],(H[i-1][j]+H[i+1][j])/2);if(j&&j<N)H[i][j]=Math.max(H[i][j],(H[i][j-1]+H[i][j+1])/2);}
     const P=AB.map((r,i)=>r.map(([a,b],j)=>pt(d,a,b,H[i][j]))),nn=P.map((r,i)=>r.map((_,j)=>{const i0=clamp(i,1,M-1),j0=clamp(j,1,N-1);return out(d,norm(v3.cross(sub(P[Math.min(M-1,i0+1)][j0],P[Math.max(1,i0-1)][j0]),sub(P[i0][Math.min(N-1,j0+1)],P[i0][Math.max(1,j0-1)]))));}));
     const hi=P.map((r,i)=>r.map((p,j)=>add(p,nn[i][j],z+h))),lw=P.map((r,i)=>r.map((p,j)=>add(p,nn[i][j],o.gap?z:Math.max(-.03,z-.03)))),cc=o.c||C.hi,ce=o.ce||C.lo,f=[],e=[],mid=P[M>>1][N>>1];
     for(let i=0;i<M;i++)for(let j=0;j<N;j++){const q=[hi[i][j],hi[i+1][j],hi[i+1][j+1],hi[i][j+1]];f.push(polyFace(q,cc,lw[i][j]));}
     const ed=(a,b,c,x)=>e.push(polyFace([a,b,c,x],ce,mid)),bd=[];for(let i=0;i<=M;i++)bd.push([i,0]);for(let j=1;j<=N;j++)bd.push([M,j]);for(let i=M-1;i>=0;i--)bd.push([i,N]);for(let j=N-1;j>0;j--)bd.push([0,j]);bd.forEach(([i,j],q)=>{const [x,y]=bd[(q+1)%bd.length];ed(hi[i][j],hi[x][y],lw[x][y],lw[i][j]);
       // まわりの面に落ちる細い影の帯。同じ色の板でも、重なりが読める
       const q0=add(P[i][j],nn[i][j],.007+(o.on||0)),q1=add(P[x][y],nn[x][y],.007+(o.on||0)),w=q=>{const v=sub(q,mid),n=nn[i][j],g=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],u=norm(add(v,n,-g));return add(q,u,o.gap?.03:.02);};e.push(polyFace([q0,q1,w(q1),w(q0)],o.on?C.dk:'#1b1d1e',add(P[i][j],nn[i][j],-.5)));});const pp=partOf(f);if(M*N>6)pp.sm=1;E.A.push(pp,partOf(e));
     const X=(s,t)=>{const at=(W,x)=>{let i=0;while(i<W.length-2&&x>W[i+1])i++;return[i,(x-W[i])/(W[i+1]-W[i])];},[i,p]=at(U,clamp(s,0,1)),[j,q]=at(V,clamp(t,0,1)),l=(A,c)=>(A[i][j][c]*(1-p)+A[i+1][j][c]*p)*(1-q)+(A[i][j+1][c]*(1-p)+A[i+1][j+1][c]*p)*q,O=[0,1,2].map(c=>l(hi,c)),n=norm([0,1,2].map(c=>l(nn,c))),w=norm(sub(hi[i+1][j],hi[i][j])),g=w[0]*n[0]+w[1]*n[1]+w[2]*n[2];return fr(O,n,norm(add(w,n,-g)));};
     // ふちのボルト。浮かせた板は、ボルトの下に柱
     const m=.055,ns=Math.max(1,Math.round((la-2*m)/(o.st||.34))),nt=Math.max(1,Math.round((lb-2*m)/(o.st||.34))),B=[];for(let i=0;i<=ns;i++)for(const t of[m/lb,1-m/lb])B.push([clamp((m+(la-2*m)*i/ns)/la,k*.75/la,1-k*.75/la),t]);for(let j=1;j<nt;j++)for(const s of[m/la,1-m/la])B.push([s,(m+(lb-2*m)*j/nt)/lb]);const rb=o.rb||.021;
     for(const [s,t]of B)iaRiv(X(s,t),[[0,0]],0,rb,I.hi);if(o.gap)for(const [s,t]of[[.14,.18],[.86,.18],[.14,.82],[.86,.82]])X(s,t).tube([-h-o.gap-.03,0,0],[-h*.5,0,0],.035,I.lo,8);
     X.la=la;X.lb=lb;X.z=z+h;return X;},
   // 面をはう道。P＝[[a,b],…]。返す点は、管の中心
   way(d,P,r,z,open){let Q=P;for(let q=0;q<2;q++){const W=[Q[0]];for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],l=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(i)W.push(l(.22));if(i<Q.length-2)W.push(l(.78));}W.push(Q[Q.length-1]);if(Q.length>2)Q=W;}
     const K=[];for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.17));for(let j=i?1:0;j<=n;j++)K.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}
     const H=K.map(([a,b])=>top(d,a,b)??top(d,a+.012,b)??top(d,a-.012,b)),no=H.filter(h=>h===null).length;if(no>H.length*.15){R.miss.push(['管',d,JSON.stringify(P),no,H.length]);return null;}for(let i=0;i<H.length;i++)if(H[i]===null)H[i]=H[i-1]??H.find(h=>h!==null);
     const e0=H[0],e1=H[H.length-1];for(let q=0;q<4;q++)for(let i=1;i<H.length-1;i++)H[i]=Math.max(H[i],(H[i-1]+H[i+1])/2-.004);if(open){H[0]=e0;H[H.length-1]=e1;}
     const N=K.map(([a,b],i)=>{const g=.05,f=(x,y)=>top(d,a+x,b+y)??H[i],s=(f(g,0)-f(-g,0))/(2*g),t=(f(0,g)-f(0,-g))/(2*g);return norm(pt(d,-clamp(s,-1.6,1.6),-clamp(t,-1.6,1.6),1));});for(let q=0;q<2;q++)for(let i=1;i<N.length-1;i++)N[i]=norm([0,1,2].map(c=>N[i-1][c]+N[i][c]*2+N[i+1][c]));
     return{P:K.map(([a,b],i)=>add(pt(d,a,b,H[i]),N[i],r*1.12+(z||0))),N};},
   clamp(p,n,t,w,r,c){const X=fr(p,n,t);X.cbox(-r*1.15,-w,-.028,-r*.35,w,.028,.006,c||I.lo);for(const s of[1,-1])iaRiv(X,[[s*(w-.022),0]],-r*.35,.015,I.hi);},
   pipe(d,P,r,o){o=o||{};const W=R.way(d,P,r,o.z,o.open);if(!W)return null;const c=o.c||I.c,n=r>.045?10:8,A=W.P,l=A.length,dir=i=>norm(sub(A[Math.min(l-1,i+1)],A[Math.max(0,i-1)]));let Q=A;if(!o.open)Q=[add(A[0],W.N[0],-r*1.6-(o.z||0)),...A,add(A[l-1],W.N[l-1],-r*1.6-(o.z||0))];E.smooth(()=>wmTb(E,Q,o.rf||(()=>r),c,n));
     // 両端：面に開いた口金。間：帯の留め具
     if(!o.open)for(const i of[0,l-1]){const X=fr(A[i],W.N[i],dir(i));X.lathe([0,0,0],'x',[[-r*1.5-(o.z||0),r*2],[-r*1.05,r*2],[-r*.9,r*1.4],[-r*.1,r*1.36]],q=>q?I.hi:I.lo,12);}
     const st=o.st||.62,D=[0];for(let i=1;i<l;i++)D.push(D[i-1]+Math.hypot(...sub(A[i],A[i-1])));const m=Math.max(1,Math.round(D[l-1]/st));for(let q=0;q<m;q++){const g=D[l-1]*(q+.5)/m;let i=1;while(i<l-1&&D[i]<g)i++;const t=dir(i),p=A[i];E.tube(add(p,t,-.024),add(p,t,.024),r*1.24,o.cc||I.hi,n);if(!o.nc)R.clamp(p,W.N[i],t,r*1.24+.05,r);}
     return W;},
   // 束：n 本を横に並べる
   bun(d,P,r,n,o){o=o||{};const g=(o.g||2.5)*r,cs=o.cs||[I.c,'#20262b',I.lo,'#6b5546'],out=[];for(let k=0;k<n;k++){const s=(k-(n-1)/2)*g,Q=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/l*s,p[1]+(b[0]-a[0])/l*s];});if(o.open){Q[0][0]=P[0][0];Q[Q.length-1][0]=P[P.length-1][0];}out.push(R.pipe(d,Q,r,{...o,c:cs[k%cs.length],nc:1}));}
     const m=out[n>>1];if(m&&o.nk!==1){const l=m.P.length,c=Math.max(1,Math.round(l*.17/(o.st||.62)));for(let q=0;q<c;q++){const i=clamp(Math.round((l-1)*(q+.5)/c),1,l-2);R.clamp(n%2?m.P[i]:m.P[i].map((v,j)=>out[(n>>1)-1]?(v+out[(n>>1)-1].P[i][j])/2:v),m.N[i],norm(sub(m.P[i+1],m.P[i-1])),n*g/2+.05,r);}}return out;},
   // 面の上の道具（箱・弁など）を置く場所
   at(d,a,b){const h=top(d,a,b);if(h===null){R.miss.push(['点',d,a,b]);return null;}const g=.06,f=(x,y)=>top(d,a+x,b+y)??h,s=(f(g,0)-f(-g,0))/(2*g),t=(f(0,g)-f(0,-g))/(2*g),n=norm(pt(d,-clamp(s,-1.6,1.6),-clamp(t,-1.6,1.6),1)),u=pt(d,1,0,0),k=u[0]*n[0]+u[1]*n[1]+u[2]*n[2];return fr(pt(d,a,b,h),n,norm(add(u,n,-k)));}};
  // 2枚重ね：大きい板の上に、ひと回り小さい板
  R.two=(d,a0,a1,b0,b1,o)=>{o=o||{};const m=o.m||.1,X=R.plate(d,a0,a1,b0,b1,{h:.045,...o});if(!X)return null;return R.plate(d,a0+m,a1-m*(o.q||1),b0+m,b1-m,{h:.04,on:X.z,c:o.c2||C.c,ce:C.lo,k:o.k,st:.5});};
  // 中継の箱：ふた・小さな灯り
  R.jb=(d,a,b,w,h,o)=>{const X=R.at(d,a,b);if(!X)return;o=o||{};const t=o.t||.1;X.cbox(-.05,-h,-w,t,h,w,.025,o.c||I.c);tfLid(X.at(t,0,0),-h*.72,h*.72,-w*.78,w*.78,I,.018);if(o.eye)iaEye(X.at(t+.018,0,0),h*.3,w*.4,.026,o.eye,{c:I.lo});return X;};
  // 弁：小さな輪の取っ手
  R.vlv=(d,a,b,r,c)=>{const X=R.at(d,a,b);if(!X)return;X.lathe([0,0,0],'x',[[-.03,r*.6],[.05,r*.6],[.06,r*.3],[.16,r*.25]],I.lo,10);const Q=[];for(let i=0;i<=12;i++)Q.push([.15,Math.sin(i*TAU/12)*r,Math.cos(i*TAU/12)*r]);wmTb(X,Q,()=>r*.16,c||'#7a3a2c',6);for(let i=0;i<3;i++){const g=i*Math.PI/3;X.tube([.15,Math.sin(g)*r,Math.cos(g)*r],[.15,-Math.sin(g)*r,-Math.cos(g)*r],r*.1,I.hi,5);}};
  return R;}
// k の形を描き終わったら、f(R,E,C,I) で足す
const CPM=[];function cpAdd(k,f){const _f=TWF[k];if(!_f)return;TWF[k]=function(L,E){const g=_f(L,E),n0=L.length,gw=L.some(p=>p.gw),C=TFC(CNP[k][4]);tfLite(()=>{const R=cpR(L,E,C,TGI);f(R,E,C,TGI);for(const m of R.miss)CPM.push([k,...m]);tfWear(L,n0,k.length*37+k.charCodeAt(4),C.c,.4);});if(gw)for(let i=n0;i<L.length;i++)if(!L[i]._st)L[i].gw=1;return g;};}
/* ================= 土蜘蛛 ================= うろこのように重なる鋳物の板。間を通るホースと留め金。継ぎ当て */
cpAdd('cn_flk',(R,E,C,I)=>{
  R.two('+z',.1,1.08,.62,1.32,{k:.16});R.plate('+z',1.28,2.24,.7,1.22,{gap:.07,h:.05,k:.12,c:C.c});
  R.bun('+z',[[.02,.48],[1.17,.48],[2.33,.48]],.036,3,{open:1});
  R.pipe('+z',[[1.17,.62],[1.17,1.5],[1.02,1.72],[1.02,2.32]],.05,{c:'#20262b'});R.jb('+z',1.17,1.42,.13,.17,{eye:'#d9a04a'});
  R.plate('+y',1.3,2.2,1.62,2.1,{k:.14,c:C.c});R.pipe('+y',[[.02,1.52],[1.17,1.52],[2.33,1.52]],.042,{open:1});R.pipe('+y',[[.3,1.56],[.3,1.9],[.62,2.12],[.62,2.4]],.034,{c:'#6b5546'});});
cpAdd('cn_end',(R,E,C,I)=>{
  R.two('+z',.08,.62,.66,1.3,{k:.12});R.bun('+z',[[.02,.48],[.5,.5],[.95,.72]],.036,3,{});R.plate('+y',.12,.62,1.55,2.1,{k:.12,c:C.c});R.pipe('+y',[[.02,1.52],[.62,1.45],[1.05,1.2]],.042,{});R.pipe('+z',[[.75,.7],[.7,1.05],[.66,1.0]].slice(0,2),.04,{c:'#20262b'});R.bun('+x',[[1.0,2.1],[1.6,2.2],[2.2,1.9]],.034,2,{});});
cpAdd('cn_roof',(R,E,C,I)=>{
  R.bun('+y',[[.02,-1.08],[1.17,-1.08],[2.33,-1.08]],.034,3,{open:1});R.two('+y',.14,1.06,.62,1.24,{k:.14});R.plate('+y',1.3,2.2,.86,1.3,{gap:.06,k:.12,c:C.c});R.pipe('+y',[[1.17,-1.0],[1.17,-.3],[1.17,.5],[1.0,.62]],.045,{c:'#20262b'});R.jb('+y',1.17,-.72,.14,.16);R.vlv('+y',.2,-.72,.1);});
// ふくらんだ前半分：管の高さは cn_flk・cn_roof とそろえてあり、並べるとつながる
for(const k of['cn_fl2','cn_fl3'])cpAdd(k,(R,E,C,I)=>{const b=k==='cn_fl3';R.two('+z',.12,1.02,.66,1.3,{k:.16});R.plate('+z',1.24,2.18,.7,1.24,{gap:.07,h:.05,k:.12,c:C.c});R.bun('+z',[[.0,.48],[1.15,.48],[2.3,.48]],.036,3,{open:1});
  R.pipe('+z',b?[[1.13,.62],[1.13,1.3],[1.17,2.0],[1.1,2.6]]:[[1.13,.62],[1.13,1.5],[1.0,1.8],[1.0,2.4]],.05,{c:'#20262b'});R.jb('+z',1.13,1.44,.13,.17,{eye:'#d9a04a'});R.plate('+y',b?.2:1.25,b?1.0:2.15,b?2.2:1.8,b?2.9:2.4,{gap:b?.06:0,k:.14,c:C.c});R.pipe('+y',[[.0,1.52],[1.15,1.52],[2.3,1.52]],.042,{open:1});if(b)R.plate('+y',1.3,2.1,1.9,2.6,{k:.14});});
cpAdd('cn_en2',(R,E,C,I)=>{R.two('+z',.08,.7,.7,1.3,{k:.12});R.bun('+z',[[.0,.48],[.5,.52],[.95,.8]],.036,3,{});R.plate('+y',.1,.66,1.7,2.5,{gap:.05,k:.12,c:C.c});R.pipe('+y',[[.0,1.52],[.62,1.45],[1.05,1.2]],.042,{});R.pipe('+z',[[.6,2.5],[.95,2.2],[1.0,1.9]],.036,{c:'#6b5546'});});
for(const k of['cn_ro2','cn_ro3'])cpAdd(k,(R,E,C,I)=>{R.bun('+y',[[.0,-1.08],[1.15,-1.08],[2.3,-1.08]],.034,3,{open:1});R.two('+y',.14,1.02,.62,1.24,{k:.14});R.pipe('+y',[[1.15,-1.0],[1.15,-.3],[1.15,.5],[1.0,.62]],.045,{c:'#20262b'});R.jb('+y',1.15,-.72,.14,.16);R.plate('+y',1.3,2.16,.5,1.2,{gap:.06,k:.12,c:C.c});});
cpAdd('cn_tail',(R,E,C,I)=>{
  for(const s of['+z','-z']){R.two(s,-.98,-.14,.42,1.2,{k:.16});R.plate(s,-.5,-.08,1.32,2.0,{k:.1,c:C.c});R.pipe(s,[[-.02,1.26],[-.6,1.26],[-.78,1.5],[-.78,2.0]],.05,{c:s==='+z'?'#20262b':I.c});}
  R.plate('+y',-.46,-.06,-1.3,-.5,{k:.1,c:C.c});R.bun('+y',[[-.08,.95],[-.6,.95],[-1.05,.72]],.04,3,{});R.vlv('+y',-.25,.2,.12);
  R.pipe('-x',[[-1.35,.32],[-1.42,1.0],[-1.3,1.7],[-.6,1.86],[0,1.84],[.6,1.86],[1.3,1.7]],.045,{});R.two('-x',-.2,.2,.42,1.75,{k:.08,m:.06});});
cpAdd('cn_cpf',(R,E,C,I)=>{
  R.two('+y',2.3,3.2,-.42,.42,{k:.16});R.plate('+y',3.4,4.4,-.4,.4,{gap:.06,k:.16,c:C.c});
  for(const s of[1,-1]){const z=(a,b)=>s>0?[a,b]:[-b,-a];R.plate('+y',2.3,3.25,...z(.62,1.2),{k:.14,c:C.c});R.pipe('+y',[[2.1,s*.52],[3.3,s*.52],[4.4,s*.5],[4.9,s*.3]],.045,{c:s>0?'#20262b':I.c});R.two(s>0?'+z':'-z',2.6,3.6,1.1,1.62,{k:.14});R.plate(s>0?'+z':'-z',3.75,4.6,1.0,1.4,{k:.12,c:C.c});R.bun(s>0?'+z':'-z',[[2.2,.95],[3.2,.92],[4.3,.88]],.034,3,{});}
  R.jb('+y',3.32,.52,.13,.13,{eye:'#d9a04a'});R.two('+y',4.55,5.1,-.62,-.2,{k:.12,m:.08});R.plate('+y',4.6,5.05,.36,.8,{gap:.06,k:.12,c:C.c});R.two('+x',.42,1.4,1.3,1.95,{gap:.06,k:.14});R.plate('+x',-1.7,-.75,.85,1.3,{gap:.06,k:.14,c:C.c});R.plate('+x',-1.25,-.45,1.75,2.2,{k:.12,c:C.c});R.bun('+x',[[-1.9,1.5],[-1.1,1.55],[-.3,1.3]],.036,3,{});});
cpAdd('cn_cpb',(R,E,C,I)=>{
  R.two('+y',.3,1.3,-.44,.44,{k:.16});for(const s of[1,-1]){const z=(a,b)=>s>0?[a,b]:[-b,-a],d=s>0?'+z':'-z';R.plate('+y',.5,1.5,...z(.66,1.2),{gap:s>0?0:.06,k:.14,c:C.c});R.two(d,.4,1.4,1.1,1.65,{k:.14});R.pipe('+y',[[1.8,s*.55],[.6,s*.55],[-.4,s*.52],[-.9,s*.3]],.045,{c:s>0?'#20262b':I.c});R.bun(d,[[1.8,.95],[.8,.9],[-.3,.9]],.034,3,{});R.plate(d,-.7,.2,1.05,1.5,{k:.12,c:C.c});}R.vlv('+y',.1,.1,.12);});
cpAdd('cn_bly',(R,E,C,I)=>{for(const s of['+z','-z']){R.plate(s,.4,1.3,-.3,.25,{gap:.05,k:.1,c:C.c});R.plate(s,2.7,3.5,-.3,.25,{gap:.05,k:.1,c:C.c});R.bun(s,[[-.5,.3],[1,.34],[2.2,.3],[4.2,.34]],.04,3,{});}});
cpAdd('cn_hed',(R,E,C,I)=>{R.two('+y',4.7,5.4,-.3,.3,{k:.12});for(const s of['+z','-z']){R.plate(s,4.75,5.35,.1,.52,{k:.1,c:C.c});R.pipe(s,[[4.62,.3],[4.7,.66],[5.2,.7],[5.6,.5]],.036,{c:'#20262b'});}for(const z of[.46,-.46])R.pipe('+y',[[4.55,z],[5.2,z],[5.8,z*.8]],.032,{});});
cpAdd('cn_stk',(R,E,C,I)=>{for(const s of['+z','-z'])R.pipe(s,[[3.35,2.8],[3.4,3.3],[3.45,3.8]],.03,{c:'#20262b',st:.4});});
cpAdd('cn_lgn',(R,E,C,I)=>{for(const s of[1,-1])for(const [k,c]of[[0,'#20262b'],[.08,'#6b5546']])E.smooth(()=>wmTb(E,wmCv([[.95+k,2.96,s*.4],[.78+k,3.12,s*.5],[.5+k,3.3,s*.42],[.36+k,3.34,s*.12]],4),()=>.03,c,8));
  // 砲身：継ぎ足しの帯と、下の細い管
  for(const x of[2.45,2.95,3.45,3.95])E.lathe([x,3.34,0],'x',[[0,.05],[.012,.092],[.07,.092],[.082,.05]],I.hi,12);E.tube([2.2,3.255,0],[4.0,3.265,0],.022,C.lo,7);
  R.plate('+z',.34,.95,3.26,3.4,{k:.04,h:.03,rb:.012,st:.2,c:C.c});});
/* ================= 黒 ================= 厚い板をすき間をあけてボルトで留める。あばらに沿う黒い管の束（腱のように） */
const CPB=['#1e2124','#2b2f33','#17191b','#54382d'];
cpAdd('cn_rib',(R,E,C,I)=>{
  for(const [x,k] of[[.375,0],[1.125,1]]){R.plate('+z',x-.17,x+.17,k?1.78:1.74,2.18,{gap:.05,h:.05,k:.06,st:.2,rb:.017});R.plate('+z',x-.16,x+.16,.86,1.06,{h:.045,k:.05,st:.2,rb:.017});R.plate('+z',x-.15,x+.15,.38,.66,{gap:.04,h:.05,k:.05,st:.2,rb:.017,c:C.c});
    for(const s of[1,-1])R.pipe('+z',[[x+s*.2,2.1],[x+s*.215,1.5],[x+s*.2,.9],[x+s*.18,.42]],.024,{c:CPB[k+(s>0?0:2)],st:.45});}
  R.bun('+z',[[.0,.17],[.75,.17],[1.5,.17]],.034,2,{open:1,cs:CPB});R.pipe('+z',[[.0,2.37],[.75,2.37],[1.5,2.37]],.05,{open:1,c:CPB[1]});});
cpAdd('cn_vrt',(R,E,C,I)=>{for(const s of[1,-1]){for(const [y,z,r,c]of[[2.5,.5,.045,0],[2.6,.42,.03,3]])E.smooth(()=>wmTb(E,[[.02,y,s*z],[.4,y,s*z],[.8,y,s*z]],()=>r,CPB[c],8));E.cbox(.14,2.4,s*.46-.1,.22,2.66,s*.46+.1,.015,I.lo);}R.plate('+y',.2,.6,.16,.36,{k:.05,st:.2});R.plate('+y',.2,.6,-.36,-.16,{k:.05,st:.2});});
cpAdd('cn_skt',(R,E,C,I)=>{const [,,a,b]=CNP.cn_skt,y=t=>lerp(a[1],b[1],t),x=t=>lerp(a[0],b[0],t);R.two('+z',x(.08),x(.42),y(.2),y(.6),{gap:.05,k:.08,m:.07});R.plate('+z',x(.56),x(.92),y(.16),y(.5),{gap:.05,k:.08,c:C.c});R.bun('+z',[[x(.01),y(.74)],[x(.5),y(.74)],[x(.99),y(.74)]],.03,2,{open:1,cs:CPB});});
cpAdd('cn_fen',(R,E,C,I)=>{for(const [a,b,k]of[[-1.0,-.4,1],[-.3,.35,2],[.46,1.0,1]])(k>1?R.two:R.plate)('+y',a,b,1.95,2.9,{gap:.05,k:.12,c:k>1?C.hi:C.c});R.bun('+y',[[-1.2,1.86],[0,1.84],[1.2,1.86]],.032,2,{cs:CPB});R.pipe('+z',[[-1.3,.9],[-.8,1.5],[0,1.75],[.8,1.5],[1.3,.9]],.036,{c:CPB[0]});});
cpAdd('cn_fnh',(R,E,C,I)=>{for(const [a,b]of[[-1.2,-.75],[.75,1.2]])R.plate('+y',a,b,2.0,2.9,{gap:.05,k:.1,c:C.c});R.pipe('+z',[[-1.35,.8],[-1.1,1.15],[-.9,1.35]],.034,{c:CPB[0]});});
cpAdd('cn_gla',(R,E,C,I)=>{for(const s of[1,-1]){const d=s>0?'+z':'-z',z=(a,b)=>s>0?[a,b]:[-b,-a];R.two(d,.1,.62,.5,1.3,{gap:.05,k:.12});R.plate(d,.74,1.3,.5,1.1,{gap:.05,k:.12,c:C.c});R.plate(d,.2,.8,1.5,2.0,{gap:.05,k:.1,c:C.c});R.bun(d,[[.05,1.4],[.7,1.38],[1.3,1.26],[1.8,.9]],.036,3,{cs:CPB});R.pipe(d,[[.1,.32],[.8,.3],[1.6,.4]],.045,{c:CPB[1]});R.plate('+y',1.5,2.1,...z(1.05,1.5),{gap:.05,k:.1,c:C.c});}});
cpAdd('cn_dek',(R,E,C,I)=>{for(const s of[1,-1]){const z=(a,b)=>s>0?[a,b]:[-b,-a];R.bun('+y',[[.02,s*1.52],[.8,s*1.52],[1.6,s*1.52]],.036,3,{open:1,cs:CPB});R.plate('+y',.12,.74,...z(1.0,1.36),{gap:.04,k:.08});R.plate('+y',.86,1.48,...z(1.0,1.36),{gap:.04,k:.08,c:C.c});}R.pipe('+y',[[.8,1.4],[.8,.7],[.8,0],[.8,-.7],[.8,-1.4]],.04,{c:CPB[0]});});
cpAdd('cn_skg',(R,E,C,I)=>{for(const s of['+z','-z']){R.plate(s,-1.4,-.8,3.55,4.1,{gap:.05,k:.12,c:C.c});R.bun(s,[[-1.5,3.35],[-.7,3.3],[.0,3.4]],.034,3,{cs:CPB});}R.plate('+y',-1.3,-.6,-.1,.42,{gap:.05,k:.12,c:C.c});R.bun('+y',[[-1.5,-.3],[-.9,-.4],[-.2,-.3]],.032,3,{cs:CPB});});
/* ================= 死海 ================= 白い板を浮かせて重ね、ふちの下から暗い配管とケーブルがのぞく */
const cpHs=v=>(R,E,C,I)=>{
  R.bun('+z',[[.0,.42],[1.16,.42],[2.33,.42]],.038,3,{open:1});R.pipe('+z',[[.0,2.3],[1.16,2.3],[2.33,2.3]],.045,{open:1});
  if(!v){R.two('+z',1.3,2.2,1.5,2.05,{gap:.07,k:.1});R.plate('+z',.16,1.0,.62,1.16,{gap:.07,k:.12});R.plate('+z',1.24,2.18,.62,1.16,{gap:.07,k:.12,c:C.c});R.pipe('+z',[[1.12,.52],[1.12,1.3],[1.14,2.2]],.045,{c:'#20262b'});R.jb('+z',1.12,1.22,.13,.16,{eye:'#c9d6d2'});}
  else{R.plate('+z',.16,1.0,.6,1.1,{gap:.07,k:.12});R.pipe('+z',[[1.4,.52],[1.4,1.1],[1.75,1.2],[1.75,1.5]],.045,{c:'#20262b'});R.vlv('+z',2.05,.9,.12);}};
cpAdd('cn_hsd',cpHs(0));cpAdd('cn_hsw',cpHs(1));
cpAdd('cn_kel',(R,E,C,I)=>{for(const s of['+z','-z']){R.plate(s,.3,1.0,-1.05,-.8,{gap:.04,k:.06,c:C.c});R.plate(s,1.5,2.1,-1.1,-.8,{gap:.04,k:.06});R.pipe(s,[[.0,-.72],[1.16,-.72],[2.33,-.72]],.045,{open:1,c:'#20262b'});}});
cpAdd('cn_ddk',(R,E,C,I)=>{for(const s of[1,-1])R.bun('+y',[[.02,s*1.12],[1.16,s*1.12],[2.31,s*1.12]],.032,3,{open:1});R.two('+y',.14,1.12,-.95,-.42,{gap:.05,k:.1});R.plate('+y',.14,.98,.42,.95,{gap:.05,k:.1});R.pipe('+y',[[1.18,-1.0],[1.18,0],[1.18,1.0]],.04,{c:'#20262b'});});
cpAdd('cn_prw',(R,E,C,I)=>{for(const s of['+z','-z']){R.two(s,.2,1.3,1.45,2.0,{gap:.07,k:.14});R.plate(s,.9,1.5,.95,1.35,{gap:.07,k:.12,c:C.c});R.plate(s,1.7,2.6,2.0,2.45,{gap:.07,k:.14});R.plate(s,3.0,3.8,2.65,2.95,{gap:.06,k:.1,c:C.c});R.bun(s,[[.02,.72],[.7,.84],[1.4,1.04]],.038,3,{});R.pipe(s,[[1.55,1.3],[1.62,1.9],[1.55,2.4]],.045,{c:'#20262b'});R.pipe(s,[[1.7,2.62],[2.6,2.84],[3.6,3.12]],.036,{});}
  R.plate('+y',1.7,2.6,-.4,.4,{gap:.06,k:.14});R.plate('+y',1.6,2.4,.6,.95,{gap:.05,k:.1,c:C.c});R.bun('+y',[[.1,-.95],[1.4,-.85],[2.8,-.55]],.032,3,{});});
cpAdd('cn_strn',(R,E,C,I)=>{for(const s of[1,-1]){const d=s>0?'+z':'-z',z=(a,b)=>s>0?[a,b]:[-b,-a];R.two(d,-.85,-.1,1.35,2.1,{gap:.06,k:.14});R.plate(d,-1.8,-1.15,1.2,1.8,{gap:.06,k:.12,c:C.c});R.pipe(d,[[-.95,.55],[-.95,1.3],[-.95,2.0]],.05,{c:'#20262b'});R.pipe('+y',[[-.94,s*2.1],[-.94,s*1.4],[-.94,s*.75]],.05,{c:'#20262b'});R.bun('+y',[[-1.86,s*1.7],[-1.86,s*1.1],[-1.86,s*.6]],.034,2,{});R.plate('+y',-1.7,-1.1,...z(.75,1.5),{gap:.06,k:.12});}
  R.vlv('+y',-2.3,1.1,.13);});
cpAdd('cn_cry',(R,E,C,I)=>{const F=E;for(const [a,y,r]of[[.3,2.62,1.12],[2.3,2.62,1.16],[4.2,2.62,1.12]]){F.path([[Math.cos(a)*r,2.45,Math.sin(a)*r*.82],[Math.cos(a)*r*1.02,y+.14,Math.sin(a)*r*.84],[Math.cos(a+.35)*r*.98,y+.2,Math.sin(a+.35)*r*.8],[Math.cos(a+.7)*r*1.02,y+.12,Math.sin(a+.7)*r*.84],[Math.cos(a+.75)*r,2.45,Math.sin(a+.75)*r*.82]],.045,a<1?'#20262b':I.c,8,5);}
  for(let i=0;i<8;i++){const a=i*TAU/8+.15,c=Math.cos(a),s=Math.sin(a);F.cbox(c*1.13-.1,2.4,s*.92-.1,c*1.13+.1,2.54,s*.92+.1,.02,i%2?I.c:C.lo);F.tube([c*1.13,2.54,s*.92],[c*1.13,2.58,s*.92],.035,I.hi,6);}});
cpAdd('cn_lok',(R,E,C,I)=>{for(const s of['+z','-z']){R.plate(s,-.5,.4,2.74,2.98,{gap:.04,k:.07});R.pipe(s,[[.6,2.78],[.85,2.82],[1.0,2.9]],.03,{c:'#20262b'});}R.plate('+y',-.45,.1,.02,.36,{gap:.04,k:.07});R.pipe('+y',[[-.7,-.3],[-.2,.0],[.4,.1],[.45,.36]],.03,{c:'#20262b'});});
cpAdd('cn_sgn',(R,E,C,I)=>{R.plate('+y',-1.3,-.2,-.9,-.1,{gap:.06,k:.14});R.two('+z',.6,1.3,3.65,4.0,{gap:.05,k:.08,m:.07});R.bun('+z',[[-1.8,3.4],[-.8,3.24],[.4,3.24],[1.2,3.36]],.034,3,{});R.bun('-z',[[-1.8,3.4],[-.8,3.24],[.4,3.24],[1.2,3.36]],.034,3,{});R.plate('+y',2.5,3.3,-.12,.12,{h:.04,k:.05,c:C.c});R.plate('+y',3.6,4.4,-.1,.1,{h:.04,k:.05});for(const s of['+z','-z'])R.pipe(s,[[1.5,3.2],[2.4,3.28],[3.6,3.3],[4.4,3.36]],.034,{c:'#20262b'});});
/* ================= 正面の顔 ================= 描き終わった所（cfOut の前）で足す */
const CPF={};{const _o=cfOut;let cur=null;cfOut=function(K,P){if(cur){const c=cur;cur=null;const n0=P.length,E=tgE(P);tfLite(()=>{const R=cpR(P.slice(),E,c.C,c.I);c.f(R,E,c.C,c.I,c.w,clamp(c.w/1.9,.36,1.1));for(const m of R.miss)CPM.push([c.k,...m]);});tfWear(P,n0,77,c.C.c,.4,.9);}return _o(K,P);};
 for(const k of['a_skull','a_kani']){const _f=ENX.C[k];ENX.C[k]=(K,w,c)=>{cur={k,w,f:CPF[k],I:k==='a_kani'?TGI:KBI,C:TFC(k==='a_kani'?c.M:mixHex(c.M,'#8f9290',.3))};try{return _f(K,w,c);}finally{cur=null;}};}}
CPF.a_kani=(R,E,C,I,w,q)=>{for(const s of[1,-1]){const d=s>0?'+z':'-z';R.two(d,.04,.46,1.1,1.85,{k:.1});R.plate(d,.08,.9,.5,.95,{gap:.05,k:.1,c:C.c});R.bun(d,[[.05,1.02],[.5,1.02],[1.0,.98]],.03,3,{});
   R.plate('+y',.55,1.05,...(s>0?[w*.3,w*.72]:[-w*.72,-w*.3]),{gap:.05,k:.1,c:C.c});R.pipe('+x',[[s*w*.8,.95],[s*w*.62,1.0],[s*w*.56,.7],[s*w*.6,.4]],.034*q+.008,{c:'#20262b'});}
  R.pipe('+y',[[.35,-w*.8],[.32,-w*.3],[.32,w*.3],[.35,w*.8]],.04*q,{});R.two('+y',.62,1.12,-w*.2,w*.2,{k:.08,m:.07});for(const s of[1,-1])R.plate('+y',1.32,1.6,...(s>0?[w*.36,w*.56]:[-w*.56,-w*.36]),{gap:.04,k:.06,c:C.c});};
CPF.a_skull=(R,E,C,I,w,q)=>{for(const s of[1,-1]){const z=(a,b)=>s>0?[w*a,w*b]:[-w*b,-w*a];R.plate('+y',.7,1.3,...z(.05,.2),{gap:.05,k:.05,c:C.hi});R.plate('+y',.55,1.1,...z(.52,.82),{gap:.05,k:.1});R.bun('+y',[[.2,s*w*.7],[.42,s*w*.62],[.42,s*w*.2],[.2,s*w*.1]],.03*q+.005,3,{cs:CPB});R.pipe('+y',[[1.3,s*w*.36],[1.0,s*w*.42],[.6,s*w*.44],[.42,s*w*.4]],.034*q+.005,{c:CPB[0]});}};
/* ================= 脚 ================= x＝節の先、y＝外側、z＝前後。盾の段ごとに、うろこの板と、段から段へ渡るホース */
{const add=(P,n0,w,col,sd,f)=>{const E=tgE(P),C=tgC(col),n1=P.length;tfLite(()=>{const R=cpR(P.slice(n0),E,C,TGI,.007*w*w);f(R,E,C,TGI);for(const m of R.miss)CPM.push(['脚'+sd,...m]);});tfWear(P,n1,sd,col,.5,w*.9);},O=(w,o)=>({k:.12*w,h:.05*w,rb:.022*w,st:.36*w,m:.1*w,...o,gap:(o&&o.gap||0)*w}),D='#20262b',B='#6b5546';
 const _s0=uaS0;uaS0=function(P,b,l,w,col,lv){const n0=P.length,r=_s0.apply(this,arguments);if(b!=='tsuchi'&&b!=='shio')return r;add(P,n0,w,col,1101,(R,E,C)=>{
   for(const s of[1,-1]){const z=(a,b)=>s>0?[a*w,b*w]:[-b*w,-a*w];if(b==='tsuchi'){R.plate('+y',.56*l,.84*l,...z(.1,.38),O(w,{c:C.c}));R.pipe('+y',[[.1*l,s*.36*w],[.4*l,s*.4*w],[.86*l,s*.42*w]],.034*w,{c:s>0?D:B});}
     else{R.plate('+y',.2*l,.56*l,...z(.14,.56),O(w,{gap:.06,c:C.c}));R.pipe('+y',[[.1*l,s*.08*w],[.5*l,s*.08*w],[.88*l,s*.1*w]],.034*w,{c:s>0?D:TGI.c});}}});return r;};
 const _s1=uaS1;uaS1=function(P,b,l,w,col,lv,T,d){const n0=P.length,r=_s1.apply(this,arguments);if(b!=='tsuchi'&&b!=='shio')return r;add(P,n0,w,col,1103,(R,E,C)=>{
   if(b==='tsuchi'){for(const s of[1,-1]){const z=(a,b)=>s>0?[a*w,b*w]:[-b*w,-a*w];
       R.plate('+y',.035*l,.2*l,...z(.42,.8),O(w,{gap:s>0?.05:0,c:C.c}));R.plate('+y',.33*l,.5*l,...z(.3,.6),O(w,{gap:s>0?0:.05,c:C.hi}));R.plate('+y',.515*l,.61*l,...z(.3,.62),O(w,{c:C.c}));R.plate('+y',.67*l,.8*l,...z(.2,.42),O(w,{gap:s>0?.04:0,c:C.hi}));}
     // ひざの板から足元の板まで、段を越えて下りるホースの束。左右で本数を変える
     R.bun('+y',[[.05*l,.32*w],[.2*l,.33*w],[.29*l,.24*w],[.4*l,.2*w],[.62*l,.22*w],[.78*l,.12*w],[.88*l,.12*w]],.032*w,2,{cs:[D,B],st:.7*w});
     R.pipe('+y',[[.1*l,-.34*w],[.24*l,-.3*w],[.36*l,-.2*w],[.52*l,-.22*w]],.045*w,{c:D,st:.7*w});R.vlv('+y',.84*l,-.2*w,.1*w);R.jb('+y',.27*l,-.52*w,.1*w,.12*w,{t:.08*w});}
   else{for(const s of[1,-1]){const z=(a,b)=>s>0?[a*w,b*w]:[-b*w,-a*w];R.plate('+y',.0*l,.17*l,...z(.2,.6),O(w,{gap:.06,c:C.hi}));R.two('+y',.24*l,.5*l,...z(.24,.72),O(w,{gap:.07}));R.plate('+y',.58*l,.82*l,...z(.22,.6),O(w,{gap:.06,c:C.hi}));R.pipe('+y',s>0?[[-.02*l,.1*w],[.2*l,.12*w],[.5*l,.12*w]]:[[.14*l,-.12*w],[.5*l,-.12*w],[.86*l,-.1*w]],.04*w,{c:s>0?D:TGI.c,st:.8*w});}
     // 横のホースは、ひざの下で右へ、すねの下で左へ1本ずつ（十字に見えないよう、反対側へは渡さない）
     R.pipe('+y',[[.12*l,.12*w],[.205*l,.24*w],[.205*l,.8*w]],.045*w,{c:D});R.pipe('+y',[[.48*l,-.12*w],[.54*l,-.24*w],[.54*l,-.76*w]],.038*w,{});}});return r;};}
/* ================= 骨の手の連装砲 ================= 鉄の胴と砲尾に足す。骨には何も貼らない。形は1度だけ描いて、置くときに写す */
{const _f=KBH.f;let M=null;KBH.f=function(R0,E0,C,S){_f.apply(this,arguments);if(!M){const L=[],G=[];_f(tgE(L),tgE(G),C,1);const I=KBI,A=[],B=[],K={c:I.c,hi:I.hi,lo:I.lo,dk:I.dk};tfLite(()=>{
     {const E=tgE(A),R=cpR(L,E,K,I);for(const s of['+z','-z']){R.plate(s,-.95,-.35,.38,.52,{gap:.03,h:.035,k:.05,rb:.016,st:.24});R.pipe(s,[[-1.2,.6],[-.7,.64],[-.1,.62]],.026,{c:CPB[0],st:.4});}
       for(const s of[1,-1]){E.path([[-1.15,.98,s*.5],[-.8,1.1,s*.62],[-.3,1.06,s*.66],[.1,.98,s*.56],[.34,.98,s*.5]],.03,CPB[s>0?0:3],8,5);E.path([[-1.15,.92,s*.56],[-.8,1.02,s*.68],[-.3,.99,s*.72],[.1,.92,s*.6],[.34,.93,s*.5]],.022,CPB[2],8,5);for(const x of[-.7,-.2])E.cbox(x-.025,.94,s*.68-.05,x+.025,1.13,s*.68+.05,.008,I.hi);}for(const m of R.miss)CPM.push(['kbone',...m]);}
     {const E=tgE(B);for(const s of[1,-1]){const z=s*.24;for(const [q,r,c]of[[.13,.022,CPB[0]],[.175,.016,CPB[3]]])E.path([[.64,.84,z+s*q],[1.0,.82,z+s*(q+.03)],[1.3,.85,z+s*(q+.02)],[1.66,.86,z+s*q],[1.93,.88,z+s*(q-.02)]],r,c,7,4);for(const x of[.9,1.6])E.lathe([x,1,z],'x',[[0,.17],[.004,.195],[.05,.195],[.054,.17]],i=>i===1?I.hi:I.c,18);
       E.pl([[1.74,1.13],[2.3,1.1],[2.24,1.2],[1.84,1.23]],z-.05,z+.05,I.c,.02,.012);iaRow(E.side(s,.29),1.165,1.86,1.165,2.2,.11,.014,I.hi);}}});
     iaWear(A,0,881,{q:1,k:.8});iaWear(B,0,882,{q:1,k:.8});M=[A,B];}
   [R0,E0].forEach((E,i)=>{const o=E.T([0,0,0]);for(const p of gpMap(M[i],v=>E.T(v),n=>E.T(n).map((v,j)=>v-o[j])))E.A.push(p);});};}
/* ================= 衝角と、長い棘のバンパー ================= 根元の鉄と、板の上に足す */
for(const k of['beak','spine']){const _f=RMART[k];RMART[k]=function(E0,mv,g){const r=_f.apply(this,arguments),A=[],E=tgE(A),I=RMC;tfLite(()=>{
   if(k==='beak'){for(const s of[1,-1]){const hw=.62+g*.9;for(const [y,z,rr,c]of[[.3,.0,.03,'#1e2124'],[.22,.07,.024,'#54382d']])E.smooth(()=>wmTb(E,wmCv([[-.06,y,s*(hw*.5)],[.1,y+.24,s*(hw*.62+z)],[.26,y+.3,s*(hw*.8+z)],[.34,y+.02,s*(hw+.12+z)]],4),()=>rr,c,8));E.cbox(.06,.46,s*(hw*.7)-.07,.16,.62,s*(hw*.7)+.07,.012,I.st);}}
   else{const hw=.74+g,bx=z=>.2-.2*Math.pow(Math.abs(z)/hw,2.4);for(const [y,x,rr,c]of[[.225,-.1,.022,'#20262b'],[-.225,-.1,.026,'#4a545c']])E.smooth(()=>wmTb(E,[...Array(13)].map((_,i)=>{const z=(-1+i/6)*hw*.88;return[bx(z)+x,y+.012*Math.sin(i*2.1),z];}),()=>rr,c,8));for(const u of[-.7,-.25,.25,.7])E.cbox(bx(u*hw)-.14,-.26,u*hw-.022,bx(u*hw)-.07,.26,u*hw+.022,.006,I.st);}});
  const o=E0.T([0,0,0]);for(const p of gpMap(A,v=>E0.T(v),n=>E0.T(n).map((v,i)=>v-o[i])))E0.A.push(p);return r;};}
/* ================= 死海のバギー ================= 車輪の直径 U が物差し。色は塗装の印（bgc_）のまま */
for(const k of['fc_salt','b_salt']){const o=BGFM[k],_f=o[3];o[3]=Z=>{_f(Z);const P=Z.P,U=Z.D.U,n0=P.length,E=tgE(P),C={c:bgc_(1),hi:bgc_(1.07),lo:bgc_(.88),dk:'#3a3a36'},I=TGI,q=U;tfLite(()=>{const R=cpR(P.slice(),E,C,I,.0025),O=o=>({k:.06*q,h:.022*q,rb:.011*q,st:.16*q,m:.05*q,...o,gap:(o&&o.gap||0)*q}),D=Z.D;(CPF[k]||(()=>{}))(R,E,C,I,D,O,q);for(const m of R.miss)CPM.push([k,...m]);});};}
Object.assign(CPF,{
 // 舳先：甲板の真ん中と右の肩に浮かせた板、左右の泥よけに重ね板、縁に沿う配管
 fc_salt(R,E,C,I,D,O,q){const x=D.fx,r=D.fR;for(const s of[1,-1]){const z=(a,b)=>s>0?[a,b]:[-b,-a],m=(D.fi+D.fo)/2,h=(D.fo-D.fi)*.36;
   R.two('+y',x-r*.45,x+r*.4,...z(m-h*.7,m+h),O({gap:.035}));R.pipe('+y',[[x-r*.9,s*(m-h*1.05)],[x-r*.1,s*(m-h*1.1)],[x+r*.8,s*(m-h*1.05)]],.017*q,{c:s>0?'#20262b':I.c,st:.3});R.bun('+z -z'.split(' ')[s>0?0:1],[[x-r*.5,r*2.0],[x+r*.2,r*2.05],[x+r*.8,r*1.86]],.013*q,2,{st:.3});}
   R.plate('+y',.95,1.35,-.16,.2,O({gap:.03}));R.plate('+y',1.95,2.3,-.12,.14,O({gap:.03,c:C.lo}));R.bun('+y',[[.8,.28],[1.3,.27],[1.9,.22]],.014*q,3,{st:.3});},
 // 胴：舟べりの板の上にもう1枚、その下に配管の束。屋根に重ね板。右はむき出しの機械へ太い管
 b_salt(R,E,C,I,D,O,q){for(const s of[1,-1]){const d=s>0?'+z':'-z',x0=D.xR,x1=D.xA-.35,X=t=>x0+(x1-x0)*t,z=(a,b)=>s>0?[a,b]:[-b,-a];
   R.plate(d,X(.03),X(.3),q*.92,q*1.18,O({gap:.035}));R.bun(d,[[X(.02),q*.62],[X(.4),q*.6],[X(.95),q*.62]],.016*q,3,{st:.34});R.pipe(d,[[X(.34),q*.64],[X(.35),q*.9],[X(.36),q*1.2]],.02*q,{c:'#20262b',st:.3});
   R.two('+y',D.rx-D.rR*.45,D.rx+D.rR*.45,...z((D.ri+D.ro)/2-(D.ro-D.ri)*.25,(D.ri+D.ro)/2+(D.ro-D.ri)*.36),O({gap:.035}));
   R.plate('+y',X(.56),X(.8),...z(D.hb*.34,D.hb*.8),O({gap:.03}));R.pipe('+y',[[X(.12),s*D.hb*.86],[X(.5),s*D.hb*.9],[X(.86),s*D.hb*.82]],.018*q,{c:s>0?'#20262b':I.c,st:.34});}}});
