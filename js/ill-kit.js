'use strict';
/* ==== 画像からパーツ その6（作者の戦闘車両の絵8枚 IMG 10291〜10298。2026-12-23「イラストから起こせるパーツを作ってください。」） ====
   このファイルは描く道具。形は ill-gun.js（砲塔8）・ill-nose.js（車体の前7）・ill-side.js（面に付ける物）・ill-wheel.js（タイヤ・車輪・脚）。
   vehicle-late.js の登録の表（T8N・BONK・SPG・TIRET・HUBN・LEGT）を使うので、sample-art.js の後に読む。
   絵の特徴：角を落とした多面の装甲・面のふちに並ぶ大きな鋲・黒い縁の色とりどりの灯り・小さな傷と板の段。
   マーク・文字・数字は付けない（作者の決まり） */
const IAC={K:'#16181a',G:'#3a3e43',G2:'#555b61',S:'#9aa0a4',BL:'#48536a',BL2:'#63708a',BG:'#8499a2',OC:'#a58d48',RU:'#5e4238',CU:'#9a6038',TN:'#a89a78',WH:'#c9cbc0',
  cy:'#4cc4f4',bl:'#3f8cf4',rd:'#ff3242',or:'#ff8a28',am:'#f0b030',gr:'#38dca0',wh:'#eaf6ff'};
const iaCol=()=>({c:shadeHex(CAB,1.02),hi:shadeHex(CAB,1.15),lo:shadeHex(CAB,.85),dk:shadeHex(CAB,.62)});
const iaV={s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],l:a=>Math.hypot(a[0],a[1],a[2])};
/* ---- 4点の面の上の道具：A＝上の後ろ、B＝上の前、C＝下の前、D＝下の後ろ。x＝外へ、y＝下から上へ（0〜H）、z＝後ろから前へ（0〜L） ---- */
function iaFacet(E,A,B,C,D,ref){const m=[0,1,2].map(k=>(A[k]+B[k]+C[k]+D[k])/4);let N=norm(iaV.x(iaV.s(B,D),iaV.s(A,C)));if(iaV.d(N,iaV.s(m,ref))<0)N=N.map(v=>-v);
  const L=(iaV.l(iaV.s(B,A))+iaV.l(iaV.s(C,D)))/2||1e-4,H=(iaV.l(iaV.s(A,D))+iaV.l(iaV.s(B,C)))/2||1e-4;
  const F=E.sub(p=>{const u=p[2]/L,v=p[1]/H;return[0,1,2].map(k=>D[k]*(1-u)*(1-v)+C[k]*u*(1-v)+B[k]*u*v+A[k]*(1-u)*v+N[k]*p[0]);});F.L=L;F.H=H;F.N=N;const at=F.at;F.at=(x,y,z)=>{const G=at.call(F,x,y,z);if(!y&&!z){G.L=L;G.H=H;}return G;};return F;}
// 細かい物は面の内側だけに置く（面の外へ出ると、宙に浮いた点に見える）
const iaIn=(F,y0,y1,z0,z1,m)=>F.H?[Math.max(y0,m),Math.min(y1,F.H-m),Math.max(z0,m),Math.min(z1,F.L-m)]:[y0,y1,z0,z1];
/* ---- 多面の胴：S＝[[x,[[y,z],…上から下へ（右半分）]],…]。後ろから前へ並べる ---- */
function iaHull(E,S,c){const n=S[0][1].length,R=S.map(([x,P])=>P.map(([y,z])=>[x,y,z]).concat(P.slice().reverse().map(([y,z])=>[x,y,-z])));E.rings(R,c);
  const cy=i=>S[i][1].reduce((a,p)=>a+p[0]/n,0),P=(i,k,s)=>[S[i][0],S[i][1][k][0],s*S[i][1][k][1]];
  const H={E,S,n,m:S.length,c,P,
    // i＝前後の区切り、k＝上からの段（-1＝上の面、n-1＝下の面）、s＝左右
    f(i,k,s){s=s||1;const r=[(S[i][0]+S[i+1][0])/2,(cy(i)+cy(i+1))/2,0];if(k===-1)return iaFacet(E,P(i,0,1),P(i+1,0,1),P(i+1,0,-1),P(i,0,-1),r);if(k===n-1)return iaFacet(E,P(i,k,1),P(i+1,k,1),P(i+1,k,-1),P(i,k,-1),r);return iaFacet(E,P(i,k,s),P(i+1,k,s),P(i+1,k+1,s),P(i,k+1,s),r);},
    fr(){return E.at(S[S.length-1][0],0,0);},bk(){return E.back(S[0][0]);},
    // 区切りの溶接の盛り上がり
    weld(I,cc){for(const i of I){const A=[];for(let k=0;k<n;k++)A.push([S[i][0],S[i][1][k][0]+(k?0:.003),S[i][1][k][1]+(k?.003:0)]);iaWeld(E,A.concat(A.slice().reverse().map(p=>[p[0],p[1],-p[2]])),cc||H.c);}},
    // 全部の面を板に割る：黒いすき間・色の少しちがう薄い板・ふちの鋲（skip(i,k,s) で飛ばす。o.np＝板なし）
    riv(q,st,cc,skip,o){o=o||{};for(let i=0;i<S.length-1;i++)for(let k=-1;k<n-1;k++)for(const s of k<0?[1]:[1,-1]){if(skip&&skip(i,k,s))continue;const F=H.f(i,k,s);if(F.L<.12*q||F.H<.1*q)continue;if(o.np||F.L<.22*q||F.H<.14*q)iaEdge(F,q,st,cc);else iaPlates(F,q,st,cc,H.c,(i+2)*31+(k+3)*7+(o.sd||0));}}};return H;}
// 面を大小の板に割る
function iaPlates(F,q,st,cc,c,sd){const r=t9Rn(sd*211+5),g=.007*q,n=Math.max(1,Math.round(F.L/((.34+r()*.2)*q))),cut=[0];for(let i=1;i<n;i++)cut.push(F.L*(i+(r()-.5)*.36)/n);cut.push(F.L);const Q=[],A=[],ls=(y0,y1,z0,z1)=>Q.push([[.003,y0,z0],[.003,y0,z1],[.003,y1,z1],[.003,y1,z0]]);
  for(let i=0;i<n;i++){const z0=cut[i],z1=cut[i+1];if(i)ls(0,F.H,z0-g,z0+g);const two=F.H>.4*q||(F.H>.27*q&&r()<.4),yc=two?F.H*(.36+r()*.28):F.H;if(two)ls(yc-g,yc+g,z0,z1);for(const [y0,y1] of two?[[0,yc],[yc,F.H]]:[[0,F.H]]){const m=.014*q,t=(r()<.4?.012:.006)*q,k=r();F.panel(y0+m,y1-m,z0+m,z1-m,t,k<.3?shadeHex(c,1.07):k<.55?shadeHex(c,.93):c,.004*q,.03*q);const M=.042*q,h=y1-y0-2*M,l=z1-z0-2*M;if(h<.02||l<.02)continue;const a=Math.max(1,Math.round(l/(st||.16*q))),b=Math.max(1,Math.round(h/(st||.16*q)));for(let j=0;j<=a;j++)A.push([y0+M,z0+M+l*j/a],[y1-M,z0+M+l*j/a]);for(let j=1;j<b;j++)A.push([y0+M+h*j/b,z0+M],[y0+M+h*j/b,z1-M]);}}
  if(Q.length)F.A.push(partOf(Q.map(v=>polyFace(v.map(F.T),shadeHex(c,.36),F.T([-1,F.H/2,F.L/2])))));iaRiv(F,A,.006*q,.0145*q,cc);}
/* ---- 鋲：土台の影・丸い頭を1つの部品にまとめる。A＝[[y,z],…] ---- */
function iaRiv(F,A,x,r,c){if(!A.length)return;const f=[],T=F.T,h=r*.72,sh=shadeHex(c,.5);x=x||0;for(const [y,z] of A){const g=(k,o)=>[...Array(6)].map((_,i)=>[x+o,y+Math.sin(i*1.0472)*r*k,z+Math.cos(i*1.0472)*r*k]),a=g(1.42,.0025),b=g(1,.002),d=g(.62,h),ref=T([x-1,y,z]),mid=T([x,y,z]);f.push(polyFace(a.map(T),sh,ref));for(let i=0;i<6;i++){const j=(i+1)%6;f.push(polyFace([b[i],b[j],d[j],d[i]].map(T),c,mid));}f.push(polyFace(d.map(T),c,ref));}F.A.push(partOf(f));}
function iaEdge(F,q,st,c,x,mg){const m=mg||.045*q,s=st||.16*q,A=[],H=F.H-2*m,L=F.L-2*m;if(H<.02||L<.02){if(L>.05){const n=Math.max(1,Math.round(L/s));for(let i=0;i<=n;i++)A.push([F.H/2,m+L*i/n]);}iaRiv(F,A,x,.015*q,c);return;}const a=Math.max(1,Math.round(L/s)),b=Math.max(1,Math.round(H/s));for(let i=0;i<=a;i++)A.push([m,m+L*i/a],[m+H,m+L*i/a]);for(let i=1;i<b;i++)A.push([m+H*i/b,m],[m+H*i/b,m+L]);iaRiv(F,A,x,.015*q,c);}
const iaRow=(F,y0,z0,y1,z1,st,r,c,x)=>{const n=Math.max(1,Math.round(Math.hypot(y1-y0,z1-z0)/st));iaRiv(F,[...Array(n+1)].map((_,i)=>[y0+(y1-y0)*i/n,z0+(z1-z0)*i/n]),x,r,c);};
const iaBox4=(F,y0,y1,z0,z1,m,r,c,x)=>iaRiv(F,[[y0+m,z0+m],[y0+m,z1-m],[y1-m,z1-m],[y1-m,z0+m]],x,r,c);
// 溶接の筋：軽い三角の断面。少しでこぼこ
function iaWeld(E,A,c){const f=[],T=E.T,hi=shadeHex(c,.74),my=A.reduce((s,p)=>s+p[1]/A.length,0),mz=A.reduce((s,p)=>s+p[2]/A.length,0);for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],l=iaV.l(iaV.s(b,a));if(l<.02)continue;const n=Math.min(12,Math.max(1,Math.round(l/.09)));for(let j=0;j<n;j++){const p=[0,1,2].map(k=>a[k]+(b[k]-a[k])*j/n),q=[0,1,2].map(k=>a[k]+(b[k]-a[k])*(j+1)/n),o=norm([0,p[1]-my+1e-4,p[2]-mz]),w=.012+.005*(j%2),h=.011;const u=[p,q].map(v=>[[v[0]-w,v[1],v[2]],[v[0],v[1]+h*o[1],v[2]+h*o[2]],[v[0]+w,v[1],v[2]]]);for(const k of[0,1])f.push(polyFace([u[0][k],u[0][k+1],u[1][k+1],u[1][k]].map(T),hi,T([p[0],p[1]-o[1],p[2]-o[2]])));}}if(f.length)E.A.push(partOf(f));}
// 小さな傷・切れ込み（黒い短い線）：1つの部品にまとめる
function iaDash(F,y0,y1,z0,z1,n,seed,q,c){[y0,y1,z0,z1]=iaIn(F,y0,y1,z0,z1,.015);if(y1-y0<.03||z1-z0<.03)return;const r=t9Rn(seed*131+17),f=[],T=F.T,X=.0125*q;n=Math.ceil(n*.45);for(let i=0;i<n;i++){const e=r()*.16,v=r()<.5?e:1-e,u=r(),t=r()<.5,y=y0+(y1-y0)*(t?v:u),z=z0+(z1-z0)*(t?u:v),l=(.018+r()*.04)*q,a=t?0:1.5708,w=.0035*q*(.8+r()),dy=Math.sin(a)*l/2,dz=Math.cos(a)*l/2,wy=Math.cos(a)*w,wz=-Math.sin(a)*w;if(y-Math.abs(dy)-w<y0||y+Math.abs(dy)+w>y1||z-l/2<z0||z+l/2>z1)continue;f.push(polyFace([[X,y-dy-wy,z-dz-wz],[X,y+dy-wy,z+dz-wz],[X,y+dy+wy,z+dz+wz],[X,y-dy+wy,z-dz+wz]].map(T),c||'#24261f',T([-1,y,z])),polyFace([[X,y-dy-wy,z-dz-wz],[X,y+dy-wy,z+dz-wz],[-.002,y+dy-wy,z+dz-wz],[-.002,y-dy-wy,z-dz-wz]].map(T),c||'#24261f',T([X/2,y+wy*9,z+wz*9])));}if(f.length)F.A.push(partOf(f));}
/* ---- 灯り：黒い縁・色の玉・白い照り ---- */
const iaHL=(F,x,y,z,h,w,c)=>{const p=partOf([polyFace([[x,y-h,z-w],[x,y-h,z+w],[x,y+h,z+w],[x,y+h,z-w]].map(F.T),c||'#ffffff',F.T([x-1,y,z]))]);cyGlow(p);F.A.push(p);};
function iaEye(F,y,z,r,g,o){o=o||{};const d=o.d||r*.5,c=o.c||IAC.K;F.lathe([0,y,z],'x',[[-.01,r*1.42],[d*.7,r*1.42],[d,r*1.22],[d,r*.98],[d*.55,r*.92]],i=>i<2?c:IAC.K,16);F.glow([d*.3,y,z],[d*.62,y,z],r*.9,g,16);iaHL(F,d*.62+.003,y+r*.34,z+r*.3,r*.17,r*.22);if(o.ring)F.lathe([0,y,z],'x',[[d*.6,r*.5],[d*.72,r*.5],[d*.73,r*.36]],shadeHex(g,.5),14);}
function iaEyeQ(F,y0,y1,z0,z1,g,o){o=o||{};const d=o.d||.03,b=o.b||Math.min(.02,(y1-y0)*.22),k=Math.min(y1-y0,z1-z0)*.22;F.panel(y0-b,y1+b,z0-b,z1+b,d,o.c||IAC.K,.008,k+b*.4);const p=F.panel(y0,y1,z0,z1,.006,g,.003,k,d);cyGlow(p);const n=o.n||0;for(let i=1;i<=n;i++){const z=z0+(z1-z0)*i/(n+1);F.panel(y0,y1,z-.006,z+.006,d+.012,IAC.K,.002,.002);}iaHL(F,d+.0075,y1-(y1-y0)*.26,z0+(z1-z0)*.24,(y1-y0)*.08,(z1-z0)*.1);}
/* ---- 面の細部をちりばめる：升目に1つずつ（重ならない）。ex＝空ける所 [[y0,y1,z0,z1],…] ---- */
function iaBits(F,y0,y1,z0,z1,seed,c,o){[y0,y1,z0,z1]=iaIn(F,y0,y1,z0,z1,.02);o=o||{};const q=o.q||1,g=(o.g||.2)*q,r=t9Rn(seed*977+13),H=y1-y0,L=z1-z0;if(H<.05||L<.06)return;const a=Math.max(1,Math.round(H/g)),b=Math.max(1,Math.round(L/g)),dy=H/a,dz=L/b,ex=o.ex||[],K=IAC,p=o.p==null?.62:o.p;
  iaDash(F,y0,y1,z0,z1,Math.round(H*L/(g*g)*2.2*(o.ds==null?1:o.ds)),seed,q);
  for(let i=0;i<a;i++)for(let j=0;j<b;j++){const s=r(),t=r(),v=r(),y=y0+(i+.5)*dy,z=z0+(j+.5)*dz,h=Math.min(dy*.4,.075*q),w=Math.min(dz*.4,.095*q);if(s>p||ex.some(e=>y+h>e[0]&&y-h<e[1]&&z+w>e[2]&&z-w<e[3]))continue;const cc=v<.4?c.hi:v<.75?c.c:c.lo;
    if(t<.2){F.panel(y-h,y+h,z-w,z+w,.016*q,cc,.006,.015*q);iaBox4(F,y-h,y+h,z-w,z+w,.018*q,.008*q,c.hi,.016*q);if(v<.5)F.panel(y-h*.3,y+h*.3,z-w*.4,z+w*.4,.024*q,c.lo,.004,.006*q);}
    else if(t<.33){F.panel(y-h*.8,y+h*.8,z-w,z+w,.014*q,cc,.005,.012*q);for(let m=0;m<3;m++)F.panel(y-h*.5+m*h*.42-h*.1,y-h*.5+m*h*.42+h*.1,z-w*.72,z+w*.72,.017*q,K.K,.001,.002);}
    else if(t<.45){F.lathe([0,y,z],'x',[[-.005,h*.62],[.014*q,h*.62],[.02*q,h*.5],[.012*q,h*.4]],m=>m>1?K.G:cc,12);F.nut(y,z,.012*q,h*.2,K.S);}
    else if(t<.57)F.handle(y,z,Math.min(.15*q,w*1.7),0,0,v<.5?K.G:c.lo);
    else if(t<.69){F.panel(y-h*.5,y+h*.5,z-w*.95,z+w*.95,.028*q,cc,.01,.014*q);F.panel(y-h*.12,y+h*.12,z-w*.6,z+w*.3,.032*q,K.K,.001,.002);F.nut(y,z+w*.62,.028*q,.009*q,K.S);}
    else if(t<.79){F.panel(y-h*.72,y+h*.72,z-h*.72,z+h*.72,.02*q,c.lo,.007,.012*q);F.nut(y,z,.02*q,h*.34,K.G2);}
    else if(t<.88){const g2=[K.or,K.cy,K.rd,K.am,K.gr,K.bl][Math.floor(v*6)];iaEyeQ(F,y-h*.3,y+h*.3,z-w*.36,z+w*.36,g2,{d:.022*q});}
    else{F.panel(y-h*.9,y+h*.9,z-w*.34,z+w*.34,.02*q,cc,.007,.01*q);iaRiv(F,[[y,z]],.02*q,.012*q,c.hi);}}}
/* ---- 角を落とした箱（中心 zc）。面の道具を返す：top・side(s)・fr・bk ---- */
function iaCase(E,x0,y0,z0,x1,y1,z1,k,c,o){o=o||{};const zc=(z0+z1)/2,w=(z1-z0)/2,G=E.at(0,0,zc),kx=o.kx==null?k:o.kx,out=(a,ka)=>[[y1-a,w-ka-a*.4],[y1-ka-a*.4,w-a],[y0+ka+a*.4,w-a],[y0+a,w-ka-a*.4]],H=iaHull(G,[[x0,out(kx*.8,k)],[x0+kx,out(0,k)],[x1-kx,out(0,k)],[x1,out(kx*.8,k)]],c);
  const y=y0,F={H,top:H.f(1,-1,1),bot:H.f(1,3,1),side:s=>H.f(1,1,s),slope:s=>H.f(1,0,s),fr:G.at(x1,0,0),bk:G.back(x0),G};return F;}
// 箱に鋲と小物を付けて仕上げる
function iaDress(B,seed,c,o){o=o||{};const q=o.q||1,st=o.st||.15*q,S=o.s||[1,-1];for(const F of[o.top===0?null:B.top,...S.map(s=>B.side(s))]){if(!F)continue;if(F.L>.22*q&&F.H>.14*q&&!o.np)iaPlates(F,q*.9,st,c.hi,B.H.c,seed);else iaEdge(F,q*.9,st,c.hi);if(F.H>.16*q)iaBits(F,.08*q,F.H-.08*q,.08*q,F.L-.08*q,seed++,c,{q,g:o.g,p:o.p});}}
/* ---- 筒の道具（x の向き） ---- */
// ひだのある鏡筒と、光る大きなレンズ
function iaScope(E,x,y,z,r,l,c,g,o){o=o||{};const n=o.n||3,A=[[0,r*.7,IAC.G],[.02,r*.86,c]];for(let i=0;i<n;i++){const a=l*(.08+.62*i/n),b=l*(.08+.62*(i+.7)/n);A.push([a,r*.86,c],[a+.005,r*.98,c],[b,r*.98,c],[b+.005,r*.84,IAC.G2]);}A.push([l*.76,r*.84,c],[l*.8,r*1.06,c],[l*.96,r*1.06,IAC.K],[l,r*.96,IAC.K],[l,r*.8,IAC.K],[l*.93,r*.74,IAC.K]);wpL(E,[x,y,z],'x',A,18);E.glow([x+l*.8,y,z],[x+l*.94,y,z],r*.75,g||IAC.cy,18);iaHL(E,x+l*.945,y+r*.28,z+r*.26,r*.13,r*.17);if(o.in!==0)E.tube([x+l*.938,y,z],[x+l*.945,y,z],r*.34,shadeHex(g||IAC.cy,.45),14);}
// 管の束のつなぎ：もつれた配線を a から b へ
function iaCab(E,P,r,cols,n){const R=t9Rn(P.length*37+n);for(let i=0;i<n;i++){const d=[(R()-.5)*.1,(R()-.5)*.1,(R()-.5)*.1];E.path(P.map((p,j)=>j&&j<P.length-1?[p[0]+d[0],p[1]+d[1],p[2]+d[2]]:[p[0]+d[0]*.4,p[1]+d[1]*.4,p[2]+d[2]*.4]),r,cols[i%cols.length],6,3);}}
// 大砲の口：六つ穴
function iaSix(E,x,y,z,r,l,c){wpL(E,[x,y,z],'x',[[-l,r*1.0,c],[-l*.95,r*1.14,c],[-l*.55,r*1.14,IAC.G2],[-l*.54,r*1.02,c],[-l*.42,r*1.02,c],[-l*.41,r*1.16,c],[-.01,r*1.16,c],[0,r*1.08,IAC.G]],24);for(let i=0;i<6;i++){const a=i*1.0472+.52,p=[y+Math.sin(a)*r*.68,z+Math.cos(a)*r*.68];E.lathe([x,...p],'x',[[-.01,r*.29],[.012,r*.29],[.012,r*.2],[.004,r*.18]],k=>k>1?'#08090a':IAC.S,12);}E.tube([x-.01,y,z],[x+.012,y,z],r*.2,IAC.G2,12);E.tube([x+.01,y,z],[x+.018,y,z],r*.1,'#08090a',10);for(let i=0;i<10;i++){const a=i*.6283;E.tube([x-l*.2,y+Math.sin(a)*r*1.1,z+Math.cos(a)*r*1.1],[x-l*.2,y+Math.sin(a)*r*1.2,z+Math.cos(a)*r*1.2],.013,IAC.S,6);}}
// 砲身のまわりの帯とボルト：ts＝位置の並び
function iaBands(E,x,y,z,rf,ts,w,c){for(const t of ts){const r=rf(t);E.lathe([x+t,y,z],'x',[[-w,r*1.0],[-w*.8,r*1.09],[w*.8,r*1.09],[w,r*1.0]],c,22);for(let i=0;i<10;i++){const a=i*.6283+.2;E.tube([x+t,y+Math.sin(a)*r*1.06,z+Math.cos(a)*r*1.06],[x+t,y+Math.sin(a)*r*1.14,z+Math.cos(a)*r*1.14],r*.05+.004,IAC.S,5);}}}
// 束ねた銃身：明るい鋼の色・輪の留め具
function iaGat(E,x,y,z,R,r,L,n){for(let i=0;i<n;i++){const a=i/n*TAU,p=[y+Math.sin(a)*R,z+Math.cos(a)*R];wpL(E,[x,...p],'x',[[0,r*1.2,'#7d848a'],[L*.5,r*1.1,'#868d93'],[L*.995,r,'#5a6066'],[L,r*.9]],8);E.tube([x+L-.002,...p],[x+L+.003,...p],r*.55,'#08090a',6);}
  for(const [t,w] of[[.03,.05],[.24,.045],[.46,.045],[.68,.045],[.92,.06]])wpL(E,[x+L*t,y,z],'x',[[0,R+r*.4,'#9aa2a8'],[L*w*.2,R+r*1.7,'#9aa2a8'],[L*w*.8,R+r*1.7,'#7d848a'],[L*w,R+r*.4]],18);E.tube([x-.1,y,z],[x+L*.95,y,z],R*.4,IAC.G,8);}
/* ---- 左右でちがう形の胴：S＝[[x,[[y,z],…上の内→上の外→下の外→下の内]],…]。sm(s)＝左右の鏡の道具と組で使う ---- */
function iaShell(E,S,c){const n=S[0][1].length;E.rings(S.map(([x,P])=>P.map(([y,z])=>[x,y,z])),c);const P=(i,k)=>[S[i][0],...S[i][1][(k+n)%n]],mid=i=>[0,1].map(j=>S[i][1].reduce((a,p)=>a+p[j]/n,0));
  const H={E,S,c,n,f(i,k){const a=mid(i),b=mid(i+1);return iaFacet(E,P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),[(S[i][0]+S[i+1][0])/2,(a[0]+b[0])/2,(a[1]+b[1])/2]);},fr(){return E.at(S[S.length-1][0],0,0);},
    riv(q,st,cc,ks,o){o=o||{};for(let i=0;i<S.length-1;i++)for(const k of ks){const F=H.f(i,k);if(F.L<.12*q||F.H<.1*q)continue;if(o.np||F.L<.22*q||F.H<.14*q)iaEdge(F,q,st,cc);else iaPlates(F,q,st,cc,c,(i+2)*37+(k+3)*11+(o.sd||0));}}};return H;}
const iaMir=(E,s)=>E.sub(p=>[p[0],p[1],s*p[2]]);
