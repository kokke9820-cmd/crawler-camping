'use strict';
/* ==== 画像からパーツ その6（作者の戦闘車両の絵8枚 IMG 10291〜10298。2026-12-23「イラストから起こせるパーツを作ってください。」） ====
   このファイルは描く道具。形は ill-gun.js（砲塔8）・ill-nose.js（車体の前7）・ill-side.js（面に付ける物）・ill-wheel.js（タイヤ・車輪・脚）。
   vehicle-late.js の登録の表（T8N・BONK・SPG・TIRET・HUBN・LEGT）を使うので、sample-art.js の後に読む。
   絵の特徴：角を落とした多面の装甲・面のふちに並ぶ大きな鋲・黒い縁の色とりどりの灯り・小さな傷と板の段。
   マーク・文字・数字は付けない（作者の決まり） */
const IAC={K:'#16181a',G:'#3a3e43',G2:'#555b61',S:'#9aa0a4',BL:'#434a55',BL2:'#5c646f',BG:'#7a8685',OC:'#a58d48',RU:'#5e4238',CU:'#7a5a46',TN:'#a89a78',WH:'#b3ae9a',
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
  for(let i=0;i<n;i++){const z0=cut[i],z1=cut[i+1];if(i)ls(0,F.H,z0-g,z0+g);const two=F.H>.4*q||(F.H>.27*q&&r()<.4),yc=two?F.H*(.36+r()*.28):F.H;if(two)ls(yc-g,yc+g,z0,z1);for(const [y0,y1] of two?[[0,yc],[yc,F.H]]:[[0,F.H]]){const m=.014*q,t=(r()<.4?.012:.006)*q,k=r();F.panel(y0+m,y1-m,z0+m,z1-m,t,k<.26?mixHex(shadeHex(c,1.12),'#b0a583',.18):k<.5?shadeHex(c,.86):k<.58?mixHex(c,'#7a5a46',.72):k<.64?mixHex(c,'#8a8068',.7):k<.7?mixHex(c,'#5f6664',.7):c,.004*q,.03*q);const M=.042*q,h=y1-y0-2*M,l=z1-z0-2*M;if(h<.02||l<.02)continue;const a=Math.max(1,Math.round(l/(st||.16*q))),b=Math.max(1,Math.round(h/(st||.16*q)));for(let j=0;j<=a;j++)A.push([y0+M,z0+M+l*j/a],[y1-M,z0+M+l*j/a]);for(let j=1;j<b;j++)A.push([y0+M+h*j/b,z0+M],[y0+M+h*j/b,z1-M]);}}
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
function iaEye(F,y,z,r,g,o){o=o||{};const d=o.d||r*.5,c=o.c||IAC.K;F.lathe([0,y,z],'x',[[-.01,r*1.42],[d*.7,r*1.42],[d,r*1.22],[d,r*.98],[d*.55,r*.92]],i=>i<2?c:IAC.K,16);F.glow([d*.3,y,z],[d*.62,y,z],r*.9,g,16);iaHL(F,d*.62+.003,y+r*.34,z+r*.3,r*.17,r*.22);if(o.ring||r>.085)for(const u of[-.45,0,.45]){const h=r*1.05*Math.sqrt(1-u*u);F.tube([d*1.02,y-h,z+r*u],[d*1.02,y+h,z+r*u],r*.055,IAC.G,5);}}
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
function iaScope(E,x,y,z,r,l,c,g,o){o=o||{};const n=o.n||3,A=[[0,r*.7,IAC.G],[.02,r*.86,c]];for(let i=0;i<n;i++){const a=l*(.08+.62*i/n),b=l*(.08+.62*(i+.7)/n);A.push([a,r*.86,c],[a+.005,r*.98,c],[b,r*.98,c],[b+.005,r*.84,IAC.G2]);}A.push([l*.76,r*.84,c],[l*.8,r*1.06,c],[l*.96,r*1.06,IAC.K],[l,r*.96,IAC.K],[l,r*.8,IAC.K],[l*.93,r*.74,IAC.K]);wpL(E,[x,y,z],'x',A,18);E.glow([x+l*.8,y,z],[x+l*.94,y,z],r*.75,g||IAC.cy,18);iaHL(E,x+l*.945,y+r*.28,z+r*.26,r*.13,r*.17);}
// 管の束のつなぎ：もつれた配線を a から b へ
function iaCab(E,P,r,cols,n){const R=t9Rn(P.length*37+n);for(let i=0;i<n;i++){const d=[(R()-.5)*.1,(R()-.5)*.1,(R()-.5)*.1];E.path(P.map((p,j)=>j&&j<P.length-1?[p[0]+d[0],p[1]+d[1],p[2]+d[2]]:[p[0]+d[0]*.4,p[1]+d[1]*.4,p[2]+d[2]*.4]),r,cols[i%cols.length],6,3);}}
// 大砲の口：段のある制退器の先に、奥へくぼんだ1つの大きな穴（作者の指示 2026-12-31。前は六つ穴で、大砲なのにれんこんのように見えた）
function iaSix(E,x,y,z,r,l,c){wpL(E,[x,y,z],'x',[[-l,r*1.0,c],[-l*.95,r*1.14,c],[-l*.55,r*1.14,IAC.G2],[-l*.54,r*1.02,c],[-l*.42,r*1.02,c],[-l*.41,r*1.16,c],[-.01,r*1.16,c],[0,r*1.08,IAC.G2],[0,r*.8,IAC.G],[-l*.05,r*.7,IAC.K],[-l*.38,r*.66,'#08090a'],[-l*.381,.001,'#08090a']],28);for(let i=0;i<10;i++){const a=i*.6283;E.tube([x-l*.2,y+Math.sin(a)*r*1.1,z+Math.cos(a)*r*1.1],[x-l*.2,y+Math.sin(a)*r*1.2,z+Math.cos(a)*r*1.2],.013,IAC.S,6);}}
// 光線砲の口：六つ穴（六つ目の光線砲だけが使う）
function iaSix6(E,x,y,z,r,l,c){wpL(E,[x,y,z],'x',[[-l,r*1.0,c],[-l*.95,r*1.14,c],[-l*.55,r*1.14,IAC.G2],[-l*.54,r*1.02,c],[-l*.42,r*1.02,c],[-l*.41,r*1.16,c],[-.01,r*1.16,c],[0,r*1.08,IAC.G]],24);for(let i=0;i<6;i++){const a=i*1.0472+.52,p=[y+Math.sin(a)*r*.68,z+Math.cos(a)*r*.68];E.lathe([x,...p],'x',[[-.01,r*.29],[.012,r*.29],[.012,r*.2],[.004,r*.18]],k=>k>1?'#08090a':IAC.S,12);}E.tube([x-.01,y,z],[x+.012,y,z],r*.2,IAC.G2,12);E.tube([x+.01,y,z],[x+.018,y,z],r*.1,'#08090a',10);for(let i=0;i<10;i++){const a=i*.6283;E.tube([x-l*.2,y+Math.sin(a)*r*1.1,z+Math.cos(a)*r*1.1],[x-l*.2,y+Math.sin(a)*r*1.2,z+Math.cos(a)*r*1.2],.013,IAC.S,6);}}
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
/* ==== 年月の跡（作者の講評の依頼 2026-12-23「新しすぎたりピカピカすぎる」。見た目の言葉帳の「継ぎはぎと後付け」「乾き・砂・錆・埃」） ====
   組み上がった部品の並び P（n0 から後ろ）に、理由のある跡を足す：
   角の塗装のはげ（縁に近い所だけ。茶の下地と、中の地金）・上から下へ垂れる錆・日に焼けて褪せた所・色の違う当て板（溶接の縁と鋲）。
   灯りは、黄ばんで鈍い色にし、半分近くは消えた暗いガラスにする。大きなレンズには、ひびの入った物を混ぜる。
   跡の部品は wr=1（塗装の色は変えない nt=1）。汚れは dirt=1。塗装で「きれい」を選んだときだけ外す（iaClean）。
   sd＝種（同じ部品はいつも同じ跡になる）。o.q＝跡の大きさの倍率、o.up＝上の向き、o.k＝量 */
const IAW={rust:['#6d4632','#74503a','#5d4031'],bare:['#8f8b80','#9a958a','#807c73'],patch:['#7c5a46','#8d7f62','#6f7572','#8a8a78','#5f6a58','#94744a']};
const iaLum=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255,iaHx=c=>'#'+c.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
// 鈍い灯り：黄ばませる。消えた灯り：暗いガラス
const iaLit=c=>mixHex(c,'#8a8064',.46),iaOff=c=>mixHex(mixHex(c,'#5d6660',.45),'#1d2221',.6);
function iaWear(P,n0,sd,o){o=o||{};const q=o.q||1,kk=o.k==null?1:o.k,R=t9Rn((sd|0)*173+29),U=o.up||[0,1,0],N1=P.length,W=[],V=iaV,add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];let off=0;
  for(let i=n0;i<N1;i++){const p=P[i];if(!p||!p.faces||!p.faces.length)continue;
    if(p.em){const c0=p.faces[0].c,wh=c0[0]>250&&c0[1]>250&&c0[2]>250;
      if(wh){const c=hx(off?'#77827d':'#d8dcd2');for(const f of p.faces)f.c=c;if(off){p.em=0;p.nt=1;for(const f of p.faces)f.em=0;}continue;}
      off=R()<(o.off==null?.45:o.off)?1:0;const C=new Map();for(const f of p.faces){const k=iaHx(f.c);if(!C.has(k))C.set(k,hx(off?iaOff(k):iaLit(k)));f.c=C.get(k);if(off)f.em=0;}if(off){p.em=0;p.nt=1;}
      // ひび：真ん中を外した1点から、とがった細い筋
      const f=p.faces.reduce((a,b)=>b.v.length>a.v.length?b:a),A=iaBig(f);if(A.r>.045*q&&R()<.3){const e=A.e,u=A.u,s=add(add(A.c,e,(R()-.5)*A.r*.8),u,(R()-.5)*A.r*.8),L=[],a0=R()*6;for(let k=0;k<5;k++){const a=a0+k*1.257+R()*.6,l=A.r*(.35+R()*.45),d=add(add([0,0,0],e,Math.cos(a)),u,Math.sin(a)),t=add(add([0,0,0],e,-Math.sin(a)),u,Math.cos(a)),b=add(s,d,l);if(!iaInF(f,b,.004))continue;const w=.0035*q;L.push(iaFl(f,[add(s,t,w),add(s,t,-w),b],off?'#8f9a94':'#3a3a30',.004));}if(L.length)W.push(L);}
      continue;}
    if(p.win||p.glass||p.wr)continue;p.dirt=p.dirt||(R()<.12&&p.faces.length<60&&Math.max(...p.faces.map(f=>iaBig(f).a))<.07*q*q?2:1);p.iaD=1;const sm=p.sm||p.faces.length>90;if(p.faces.length>420)continue;
    // 板1枚の部品：ときどき、別の車両から持ってきた色の違う板にする
    for(const f of p.faces){if(!f.v||f.v.length<4||f.v.length>10)continue;const A=iaBig(f);if(A.a<.022*q*q||Math.min(A.w,A.h)<.09*q)continue;const l=iaLum(f.c);if(l<.09||sm&&R()<.45||f.v.some(v=>Math.abs(V.d(V.s(v,f.fc),f.n))>.005))continue;const c=iaHx(f.c),S=[],T=[],up=V.d(f.n,U),big=A.a>.1*q*q;
      // 褪せた所
      if(big&&R()<.6*kk){const r=Math.min(A.w,A.h)*(.2+R()*.2),m=add(add(A.c,A.e,(R()-.5)*A.w*.4),A.u,(R()-.5)*A.h*.35),B=[];for(let k=0;k<9;k++){const a=k*.698,b=add(add(m,A.e,Math.cos(a)*r*(1+R()*.7)),A.u,Math.sin(a)*r*(.55+R()*.4));if(iaInF(f,b,.012*q))B.push(b);}if(B.length>5)S.push(iaFl(f,B,mixHex(c,R()<.65?'#b9ad8c':'#47402f',.26),.0012));}
      // 当て板
      if(big&&up>-.5&&R()<.24*kk){const w=clamp(A.w*(.12+R()*.1),.05*q,.2*q),h=clamp(A.h*(.13+R()*.1),.05*q,.17*q),a=(R()-.5)*.22,m=add(add(A.c,A.e,(R()-.5)*(A.w-2.6*w)*.8),A.u,(R()-.5)*(A.h-2.6*h)*.8),X=add(add([0,0,0],A.e,Math.cos(a)),A.u,Math.sin(a)),Y=add(add([0,0,0],A.e,-Math.sin(a)),A.u,Math.cos(a)),Q=(k,z)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>add(add(m,X,x*(w+k)),Y,y*(h+k)));
        if(Q(.012*q).every(v=>iaInF(f,v,.01*q))){const pc=IAW.patch[Math.floor(R()*6)],hh=.009*q,B=Q(.011*q),D=Q(0);T.push(iaFl(f,B,shadeHex(c,.55),.0016));for(let k=0;k<4;k++){const j=(k+1)%4;T.push(iaQ(f,[B[k],B[j]],[D[k],D[j]],.0016,hh,shadeHex(pc,.7)));}T.push(iaFl(f,D,pc,hh));for(const [x,y] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const b=add(add(m,X,x*(w-.022*q)),Y,y*(h-.022*q));T.push(iaFl(f,[...Array(6)].map((_,k)=>add(add(b,X,Math.cos(k*1.047)*.009*q),Y,Math.sin(k*1.047)*.009*q)),shadeHex(pc,1.3),hh+.002));}}}
      // 縁の塗装のはげ：長い縁ほど多い。茶の下地の中に、地金
      {const n=f.v.length,E=f.v.map((v,k)=>V.l(V.s(f.v[(k+1)%n],v))),per=E.reduce((a,b)=>a+b,0),m=Math.min(7,Math.round(per/(.34*q)*(.3+R()*R()*1.7)*kk));for(let t=0;t<m;t++){let d=R()*per,k=0;while(k<n-1&&d>E[k]){d-=E[k];k++;}if(E[k]<.08*q)continue;const a=f.v[k],b=f.v[(k+1)%n],x=norm(V.s(b,a)),y0=norm(V.x(f.n,x)),y=V.d(V.s(A.c,a),y0)<0?y0.map(v=>-v):y0,l=(.024+R()*R()*.12)*q,w=(.01+R()*R()*.034)*q,o0=.002*q,g=(s,cc,h)=>{const B=[[-1,0],[-.55,.55+R()*.5],[-.1,.7+R()*.6],[.45,.4+R()*.7],[1,0]].map(([u,z])=>add(add(add(a,x,clamp(d,l,Math.max(l,E[k]-l))+u*l*s),y,o0+z*w*s),f.n,0));if(B.every(v=>iaInF(f,v,-.0005)))S.push(iaFl(f,B,cc,h));};g(1,l>.02&&R()<.75?mixHex(c,IAW.rust[t%3],.8):mixHex(c,'#c2b894',.4),.0022);if(w>.011*q)g(.55,IAW.bare[t%3],.003);}}
      // 錆の垂れ：立った面だけ。上の縁や鋲から下へ、先が細い
      if(Math.abs(up)<.75&&A.h>.1*q){const g=norm(add(U,f.n,-up)),m=Math.round((A.w/(.5*q))*(R()*1.7)*kk);for(let t=0;t<Math.min(4,m);t++){const s=add(add(A.c,A.e,(R()-.5)*A.w*.86),A.u,A.h*(.1+R()*.36)*(V.d(A.u,g)<0?-1:1)),l=Math.min(A.h*.8,(.09+R()*.32)*q),w=(.008+R()*.017)*q,x=norm(V.x(f.n,g)),B=[add(s,x,-w),add(s,x,w),add(add(s,g,-l*.45),x,w*.8),add(add(s,g,-l),x,w*.15),add(add(s,g,-l*.5),x,-w*.7)];if(B.every(v=>iaInF(f,v,.003)))S.push(iaFl(f,B,mixHex(c,'#5e3a24',.5+R()*.25),.0018));}}
      if(S.length)W.push(S);if(T.length)W.push(T);}}
  for(const f of W){const p=partOf(f.filter(Boolean));p.wr=1;p.nt=1;p.dirt=1;P.push(p);}}
// 面の大きさ：真ん中 c・長い向き e・もう1つの向き u・幅 w・高さ h・面積 a
function iaBig(f){const v=f.v,n=v.length,c=[0,1,2].map(k=>v.reduce((a,p)=>a+p[k]/n,0)),V=iaV;let L=0,e=[1,0,0];for(let i=0;i<n;i++){const d=V.s(v[(i+1)%n],v[i]),l=V.l(d);if(l>L){L=l;e=d.map(x=>x/l);}}const u=norm(V.x(f.n,e));let w=[1e9,-1e9],h=[1e9,-1e9],r=1e9;for(const p of v){const d=V.s(p,c),a=V.d(d,e),b=V.d(d,u);w=[Math.min(w[0],a),Math.max(w[1],a)];h=[Math.min(h[0],b),Math.max(h[1],b)];r=Math.min(r,V.l(d));}const W=w[1]-w[0],H=h[1]-h[0];return{c,e,u,w:W,h:H,r,a:W*H};}
// 点が面の内側にあるか（m＝縁からの余り）
function iaInF(f,p,m){const v=f.v,n=v.length,V=iaV,c=[0,1,2].map(k=>v.reduce((a,q)=>a+q[k]/n,0));for(let i=0;i<n;i++){const a=v[i],e=V.s(v[(i+1)%n],a),l=V.l(e);if(l<1e-5)continue;let y=V.x(f.n,e).map(x=>x/l);if(V.d(V.s(c,a),y)<0)y=y.map(x=>-x);if(V.d(V.s(p,a),y)<m)return false;}return true;}
// 面に張り付く薄い絵。面が少しねじれていても離れないよう、面の平らな所へ落としてから h だけ浮かせる
function iaFl(f,B,c,h){const n=f.n,V=iaV,o=f.fc,P=B.map(p=>{const d=V.d(V.s(p,o),n);return[0,1,2].map(k=>p[k]-n[k]*(d-h));});const m=[0,1,2].map(k=>P.reduce((a,p)=>a+p[k]/P.length,0)-n[k]);return polyFace(P,c,m);}
function iaQ(f,a,b,h0,h1,c){const n=f.n,V=iaV,g=(p,h)=>{const d=V.d(V.s(p,f.fc),n);return[0,1,2].map(k=>p[k]-n[k]*(d-h));};const v=[g(a[0],h0),g(a[1],h0),g(b[1],h1),g(b[0],h1)];return polyFace(v,c,f.fc);}
// 塗装で「きれい」を選んだとき：跡と汚れを外す
function iaClean(P){for(const p of P){if(!p)continue;if(p.wr)p.faces=[];if(p.iaD)p.dirt=0;}}
// 板のすき間からのぞく、奥の機械：大きさの違うます目に割り、箱・管・ひだ・ふた・消えた目を入れる。F の面の y0〜y1、z0〜z1。o.t＝ます目の大きさ、o.h＝出っ張り
function iaMach(F,y0,y1,z0,z1,sd,C,o){o=o||{};const K=IAC,q=o.q||1,t=(o.t||.15)*q,H=(o.h||.075)*q,R=t9Rn((sd|0)*97+11),cs=[C.c,C.lo,C.lo,K.G2,K.BL2,K.G,K.RU,C.hi,'#54564f'];F.panel(y0,y1,z0,z1,.008*q,'#1b1c1a',.002,.012*q);
  const cell=(a,b,c,d)=>{const g=.007*q,h=b-a,w=d-c;if((h>t*1.5||w>t*1.5)||(h>t*.9&&w>t*.9&&R()<.5)){const u=.34+R()*.32;if(h>w){cell(a,a+h*u,c,d);cell(a+h*u,b,c,d);}else{cell(a,b,c,c+w*u);cell(a,b,c+w*u,d);}return;}a+=g;b-=g;c+=g;d-=g;const y=(a+b)/2,z=(c+d)/2,H2=(b-a)/2,W2=(d-c)/2,m=Math.min(H2,W2),k=R(),cc=cs[Math.floor(R()*cs.length)],e=H*(.35+R()*.75);if(m<.012*q)return;
    if(k<.36){F.panel(a,b,c,d,e,cc,.008*q,m*.28);if(m>.03*q)F.panel(a+m*.45,b-m*.45,c+m*.45,d-m*.45,e+.011*q,shadeHex(cc,R()<.5?1.14:.8),.004*q,m*.15);}
    else if(k<.55){const v=W2>H2,n=m>.045*q?3:2,r=m/n*.86;for(let i=0;i<n;i++){const s=(i-(n-1)/2)*2*m/n,c2=i%2?K.G2:cc;const x=Math.min(e*.5,r*.85);if(v)F.tube([x,y+s,c],[x,y+s,d],r,c2,8);else F.tube([x,a,z+s],[x,b,z+s],r,c2,8);}}
    else if(k<.68){const v=W2>H2,L=v?W2:H2,n=Math.max(2,Math.round(L/(.022*q)));F.panel(a,b,c,d,e*.45,shadeHex(cc,.8),.004*q,.006*q);for(let i=0;i<n;i++){const s=-L+(i+.5)*2*L/n,j=L/n*.5;if(v)F.panel(a+m*.2,b-m*.2,z+s-j,z+s+j,e,cc,.003*q,.003*q);else F.panel(y+s-j,y+s+j,c+m*.2,d-m*.2,e,cc,.003*q,.003*q);}}
    else if(k<.82){F.panel(a,b,c,d,e*.4,shadeHex(cc,.75),.005*q,m*.2);F.lathe([0,y,z],'x',[[e*.3,m*.9],[e*.8,m*.9],[e*.86,m*.66],[e*1.15,m*.6],[e*1.2,m*.36]],i=>i<2?cc:i<4?K.G2:K.G,12);}
    else if(k<.9){F.panel(a,b,c,d,e*.6,cc,.006*q,m*.25);iaEye(F.at(e*.6,0,0),y,z,m*.5,['#38444a','#4a3a30','#38444a','#c07a3a'][Math.floor(R()*4)],{c:K.G,d:.02*q});}
    else F.path([[0,a+m*.3,c+m*.3],[e*1.1,y,c+m*.6],[e*1.1,y,d-m*.6],[0,b-m*.3,d-m*.3]],m*.24,R()<.4?K.CU:K.K,6,4);};
  cell(y0+.008*q,y1-.008*q,z0+.008*q,z1-.008*q);}
// 四方の縁：幅 w、高さ h の枠
const iaFrm=(F,y0,y1,z0,z1,w,h,c)=>{const b=Math.min(w,h)*.3;F.panel(y0-w,y0,z0-w,z1+w,h,c,b,b);F.panel(y1,y1+w,z0-w,z1+w,h,c,b,b);F.panel(y0,y1,z0-w,z0,h,c,b,b);F.panel(y0,y1,z1,z1+w,h,c,b,b);};
const iaSd=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))%99991,7);
// 塗装：「きれい」（汚れ0）をはっきり選んで塗ったときは cl=1 を付けて覚え、跡と汚れを外す。色だけ変えたときは跡を残す
{const own=()=>[...items].some(o=>/^(w_ia|ir_)/.test(o.t))||(CFG.bs||[]).some(b=>/^tAtt_sp_i[ab]_/.test(b.e||''))||/^ia_/.test((CFG.bon||{}).k||''),_b=ptBrush;ptBrush=function(){const v=_b.apply(this,arguments);if(v===null||PB.d!==0||PB.erase||!own())return v;return typeof v==='string'?{c:[v],p:'solid',m:'plain',d:0,cl:1}:Object.assign({},v,{cl:1});};
 const _k=ptKeep;ptKeep=function(v,old){const r=_k.apply(this,arguments);if(!v||!v.cl||!r)return r;return typeof r==='string'?{c:[r],p:'solid',m:'plain',d:0,cl:1}:Object.assign({},r,{cl:1});};
 const _a=paintApply;paintApply=function(P,v){const r=_a.apply(this,arguments);if(v&&v.cl&&P)iaClean(P);return r;};}
