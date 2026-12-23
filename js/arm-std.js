'use strict';
/* ==== 腕の作り込み（作者の指示 2026-12-23「今の腕とその装甲や関係パーツ、ハサミ以外のすべてを今の基準で全てブラッシュアップして」） ====
   腕の節6種類・関節・肩の台・付け根の筒・張り出しの台・油圧の筒と動く管・腕の装甲13種類・袖の装甲8種類の形。先端は arm-tips.js。
   名前・選び方・関節の場所・長さ・先端の届く位置は前と同じ（保存した車両はそのまま新しい形になる）。脚の節と装甲は変えていない。
   作り：黒い鉄の芯 → 面取りした曲がった装甲板（すき間・鋲・色ちがい・錆） → すき間から見える管と油圧。道具は claw-std.js（cw〜）と crane-kit.js（ckOn）。
   中の座標は大きさ1倍（f＝1）で組み、最後に clawScale で大きくする。D＝大きいほど細かくする倍率（鋲の間が詰まり、鋲は小さくなる）。
   車両の組み立てで使うので start.js の前に読む */
/* 腕の道具。形の数を抑える（重さのため）：丸い物の角の数を7割に、細い箱は面取りなしに、鋲は5角に */
// 遠くから見る脚の軽い形を組む間だけ true（鋲を付けず、丸い物の角を減らす。arm-legs.js の lgFar）
let ARLITE=false;
const arMk=(L,M)=>{const E=ckOn(p=>{if(!p.em&&!p.dirt)p.dirt=1;L.push(p);},M||(p=>p),1),n7=n=>n>9?Math.round(n*(ARLITE?.5:.7)):n>6?(ARLITE?5:6):n,_l=E.lathe,_t=E.tube,_p=E.path,_c=E.cbox;
  E.lathe=(o,ax,pr,c,n,flat)=>_l(o,ax,pr,c,n7(n||18),flat);E.tube=(p,q,r,c,n)=>_t(p,q,r,c,n7(n||8));E.path=(P,r,c,n,k)=>_p(P,r,c,n==null?n:n>6?6:n,k);
  E.cbox=(x0,y0,z0,x1,y1,z1,b,c)=>Math.min(x1-x0,y1-y0,z1-z0)<.055?E.box(x0,y0,z0,x1,y1,z1,c):_c(x0,y0,z0,x1,y1,z1,b,c);return E;};
const arRiv=(L,A)=>ARLITE?0:cwRiv(L,A.map(a=>a[5]?a:[a[0],a[1],a[2],a[3],a[4],5]));
const arCol=(col,sd)=>[mixHex(shadeHex(col,1.08),'#8f7f50',.18),mixHex(shadeHex(col,.92),'#80704a',.12),mixHex(shadeHex(col,1.14),'#a8986a',.3),mixHex(col,[CWC.RU2,CWC.TN,CWC.GR,CWC.RD][sd%4],.5)];
const ARB=[[0,.56],[.02,.8],[.17,1],[.83,1],[.98,.8],[1,.56]];                                  // 角を落とした箱（12面）
const ARR=[...Array(8)].map((_,i)=>{const a=(i+.5)*Math.PI/8;return[(1-Math.cos(a))/2,Math.sin(a)/Math.sin(Math.PI*7.5/16)];}); // 丸（16面。0＝上・4＝横・8＝下）
const arSec=A=>A.map(([x,t,b,h])=>({a:[x,t],b:[x,-b],h}));
const arU=(S,x)=>{for(let i=0;i<S.length-1;i++)if(x<=S[i+1].a[0]||i===S.length-2)return(i+clamp((x-S[i].a[0])/(S[i+1].a[0]-S[i].a[0]),0,1))/(S.length-1);return 1;};
/* 板を張る。A＝[[x0,x1,j0,j1,色,{x,t}],…]。左右に同じ板を付ける（真ん中をまたぐ板は1枚） */
function arPlates(L,F,A,cv,R,D,o){o=o||{};const n=F.n,Q=[],RV=[];for(const [x0,x1,j0,j1,k,q] of A){const u0=arU(F.S,x0),u1=arU(F.S,x1),span=j0<0||(j0<n/2&&j1>n/2);for(const m of span?[0]:[0,1]){const p=cwPlate(L,F,u0,u1,m?n-j1:j0,m?n-j0:j1,cv[k],R,Object.assign({t:o.t||.05,ch:.03,bv:.011},q||{}));p.k=k;Q.push(p);if(!(q&&q.nr))cwEdge(RV,p,(o.st||.21)/D,(o.r||.0135)/Math.sqrt(D),CWC.S,(o.mg||.034)/Math.sqrt(D));}}arRiv(L,RV);return Q;}
/* 錆・はげ・当て板 */
function arAge(L,Q,col,R,n,pt){const ru=mixHex(CWC.RU,col,.38),r2=mixHex(CWC.RU2,col,.3);for(const q of Q)for(let i=0;i<n;i++){const e=R()<.7,u=e?(R()<.5?q.u0+.03*q.U:q.u1-.03*q.U):q.u0+(q.u1-q.u0)*R(),r=.016+R()*.03,k=R();cwSpot(L,q,u,q.j0+(q.j1-q.j0)*(.12+R()*.76),r*(e?.7:1.2),r*(e?1.3:.8),k<.5?ru:k<.75?r2:mixHex(col,'#8f8b80',.3),R);}
  const big=Q.filter(q=>(q.u1-q.u0)/q.U>.24&&(q.j1-q.j0)/q.J>.15),A=[];for(let i=0;i<Math.min(pt||0,big.length);i++){const q=big[Math.floor((i+R()*.9)/(pt||1)*big.length)%big.length],lu=.05+R()*.045,lj=.04+R()*.025,um=q.u0+(q.u1-q.u0)*(.35+R()*.3);let jm=Math.round((q.j0+q.j1)/2);if(jm-lj*q.J<q.j0||jm+lj*q.J>q.j1)jm=(q.j0+q.j1)/2;cwEdge(A,cwPlate(L,q.F,um-lu*q.U,um+lu*q.U,jm-lj*q.J,jm+lj*q.J,[mixHex(CWC.RU2,col,.25),mixHex(CWC.TN,col,.3),CWC.GR][Math.floor(R()*3)],R,{t:.014,x:q.x+.012,g:0,ch:.012,w:.5}),.09,.009,CWC.S2,.018);}arRiv(L,A);}
// 輪に並ぶボルト（x の軸のまわり）。d＝向き（1＝先へ、-1＝根元へ）
const arRing=(L,x,r,n,s,h,c,d,o)=>{const A=[];o=o||[0,0];for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;A.push([[x,o[0]+Math.cos(a)*r,o[1]+Math.sin(a)*r],[d||1,0,0],s,h,c||CWC.S]);}arRiv(L,A);};
// 管どめ
const arClip=(E,x,y0,y1,z,s,c)=>E.side(s,z).panel(y0,y1,x-.018,x+.018,.04,c||CWC.G2,.006,.01);
// 穴のあいた板：x0〜x1・y0〜y1、z0〜z1 の厚み、まん中に丸い穴（向こうが見える）
function arWeb(E,x0,x1,y0,y1,z0,z1,r,c,n){n=n||16;const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2,A=[...Array(n)].map((_,i)=>i/n*TAU);for(const s of[[1,1],[-1,1],[-1,-1],[1,-1]]){let a=Math.atan2(s[1]*hy,s[0]*hx);if(a<0)a+=TAU;A.push(a);}A.sort((a,b)=>a-b);const B=A.filter((a,i)=>!i||a-A[i-1]>1e-3),f=[],rc=a=>{const k=Math.min(hx/Math.max(1e-6,Math.abs(Math.cos(a))),hy/Math.max(1e-6,Math.abs(Math.sin(a))));return[cx+Math.cos(a)*k,cy+Math.sin(a)*k];},ci=a=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r],zm=(z0+z1)/2;
  for(let i=0;i<B.length;i++){const a=B[i],b=B[(i+1)%B.length],p=rc(a),q=rc(b),u=ci(a),v=ci(b);for(const z of[z0,z1])f.push(polyFace([[...p,z],[...q,z],[...v,z],[...u,z]].map(E.T),c,E.T([cx,cy,z===z0?z+.05*Math.sign(z1-z0):z-.05*Math.sign(z1-z0)])));f.push(polyFace([[...u,z0],[...v,z0],[...v,z1],[...u,z1]].map(E.T),shadeHex(c,.6),E.T([cx+(u[0]-cx)*2,cy+(u[1]-cy)*2,zm])));f.push(polyFace([[...p,z0],[...q,z0],[...q,z1],[...p,z1]].map(E.T),shadeHex(c,.8),E.T([cx,cy,zm])));}
  const p=partOf(f);p.dirt=1;E.A.push(p);
  for(const [z,s] of[[z0,-Math.sign(z1-z0)],[z1,Math.sign(z1-z0)]]){const g=[],R1=r*1.16,h=.014*s;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(k,q,l)=>[cx+Math.cos(q)*k,cy+Math.sin(q)*k,z+l];const m=E.T([cx+Math.cos((a+b)/2)*r*1.08,cy+Math.sin((a+b)/2)*r*1.08,z-h]);g.push(polyFace([P(r*.98,a,h),P(r*.98,b,h),P(R1,b,h),P(R1,a,h)].map(E.T),shadeHex(c,1.14),m),polyFace([P(R1,a,h),P(R1,b,h),P(R1*1.02,b,0),P(R1*1.02,a,0)].map(E.T),shadeHex(c,.9),m),polyFace([P(r*.98,a,h),P(r*.98,b,h),P(r*.98,b,0),P(r*.98,a,0)].map(E.T),shadeHex(c,.7),E.T([cx+Math.cos(a)*r*1.3,cy+Math.sin(a)*r*1.3,z])));}const q=partOf(g);q.dirt=1;E.A.push(q);}}
/* ---- 関節：丸い芯（どの向きに曲げてもすき間が開かない）・左右のほお板・ボルトの輪のふた ---- */
function arJoint(P,r,w,sz,acc,col){const E=arMk(P),D=1+.18*(sz-1),C=CWC,cv=arCol(col,3),R=cwRnd(sz*7+(acc?3:1)),h=w*.5;
  E.lathe([0,0,0],'z',[...Array(9)].map((_,i)=>{const t=-1+i/4,z=t*h;return[z,r*(.62+.4*Math.sqrt(1-t*t*.86))];}),(i)=>i===4||i===5?C.G2:C.G,20);
  for(const s of[-1,1])E.lathe([0,0,s*h*.42],'z',[[-.02,r*.96],[-.012,r*1.035],[.012,r*1.035],[.02,r*.96]],C.D,20);
  const O=[],e=w*.62,k=r*1.02;for(let i=0;i<=8;i++){const a=Math.PI/2+i/8*Math.PI;O.push([Math.cos(a)*k,Math.sin(a)*k]);}O.push([e*.45,-k*.96],[e,-w*.3],[e,w*.3],[e*.45,k*.96]);const A=[];
  for(const s of[-1,1]){const z0=s*w*.515,z1=s*w*.6;E.pl(O,Math.min(z0,z1),Math.max(z0,z1),cv[s>0?0:1],.0,.014);
    for(const y of[-.2,0,.2])A.push([[e*.86,w*y,z1],[0,0,s],.016/Math.sqrt(D),.012,C.S]);
    E.lathe([0,0,z1],'z',[[0,r*.9],[s*w*.05,r*.9],[s*w*.065,r*.84],[s*w*.065,r*.6],[s*w*.1,r*.56],[s*w*.135,r*.5],[s*w*.135,r*.36],[s*w*.115,r*.33]],i=>i===2||i===1?shadeHex(col,.8):i>4&&i<7?(acc?mixHex(LGC.org,C.RU,.35):C.G3):i>6?C.K:C.G2,20);
    E.tube([0,0,z1+s*w*.09],[0,0,z1+s*w*.17],r*.21,C.S2,6);
    const n=Math.round(9*D)+1;for(let i=0;i<n;i++){const a=i/n*TAU;A.push([[Math.cos(a)*r*.72,Math.sin(a)*r*.72,z1+s*w*.062],[0,0,s],r*.075,r*.06,C.S]);}
    // 油をさす口と、角度を見る切り欠き
    A.push([[-r*.62,r*.62,z1],[0,0,s],.02,.02,C.OC,8]);}
  arRiv(P,A);}
/* ---- 節の両はし：関節の芯を受ける輪と、油圧の筒を受ける耳 ---- */
function arEnds(P,E,L,w,D,i,cv,st,o){const C=CWC,n=Math.round(10*D),bs=w*({frame:.34,tele:.26,twin:.3}[st]||.42);
  E.lathe([L-.4*w,0,0],'x',[[0,w*.36],[.01,w*.455],[.1*w,w*.47],[.12*w,w*.44],[.2*w,w*.42]],k=>k===1||k===2?C.G2:C.D,20);arRing(P,L-.4*w+.01,w*.425,n,.014/Math.sqrt(D),.012,C.S,-1);
  E.lathe([.2*w,0,0],'x',[[0,w*.4],[.02*w,w*.44],[.14*w,w*.44],[.16*w,w*.36]],k=>k===2?C.G2:C.D,20);
  // 油圧の受け：耳2枚とピン。目玉（丸い芯）はどの角度の棒にもつながって見える
  const lug=(x,y,z,g)=>{const b=w*.12;for(const s of[-1,1])E.pl([[x-b*1.35,bs],[x-b*.75,y+b*.35],[x-b*.35,y+b*.75],[x+b*.35,y+b*.75],[x+b*.75,y+b*.35],[x+b*1.35,bs]],z+s*g-(s<0?.026:0),z+s*g+(s>0?.026:0),cv[2],.0,.006);E.tube([x,y,z-g-.045],[x,y,z+g+.045],b*.36,C.S2,8);E.lathe([x,y,z],'z',[[-g*.9,b*.5],[-g*.5,b*.74],[g*.5,b*.74],[g*.9,b*.5]],C.G3,12);};
  if(o&&o.nl);else if(i===0){for(const s of[-1,1])lug(L*.6,w*.62,s*w*.25,.062);lug(L*.5,w*.58,0,.07);}else lug(L*.42,w*.55,0,.07);
  if(o&&o.nl)return;
  if(st==='tele'){const x0=i?L*.42-w*.2:L*.5-w*.18,x1=i?L*.42+w*.2:L*.6+w*.18;E.lathe([x0,0,0],'x',[[0,w*.4],[.01,w*.455],[x1-x0-.01,w*.455],[x1-x0,w*.4]],cv[1],22);arRing(P,x0,w*.43,n,.013/Math.sqrt(D),.012,C.S,-1);arRing(P,x1,w*.43,n,.013/Math.sqrt(D),.012,C.S);}
  if(st==='frame'||st==='twin'){const x0=i?L*.42-w*.24:L*.5-w*.2,x1=i?L*.42+w*.24:L*.6+w*.2,z=st==='twin'?.35:.4;E.cbox(x0,w*.33,-w*z,x1,w*.44,w*z,.012,cv[1]);for(const x of[x0+.035,x1-.035])for(const s of[-1,1])arRiv(P,[[[x,w*.44,s*w*(z-.05)],[0,1,0],.017,.014,C.S]]);}
  // 動く管の口（根元と先）
  // 伸び縮みする筒の上には置かず、先の輪の側に付ける
  for(const x of[.62*w,L-(st==='tele'?.3:.62)*w]){E.cbox(x-.05,bs-w*.04,w*.14,x+.05,w*.53,w*.4,.012,C.G2);if(bs<w*.4)E.cbox(x-.07,bs-w*.06,st==='twin'?-w*.3:w*.02,x+.07,bs+w*.04,w*.4,.01,C.G);for(const z of[-.075,0,.075])E.tube([x+(x<L/2?-.02:.02),w*.5,w*.27+z],[x+(x<L/2?-.075:.075),w*.52,w*.27+z],.026,C.OC,7);}}
/* ---- 節 ---- */
const ARSEG={
 armor(P,E,L,w,D,cv,R,col,sz){const S=arSec([[.1*w,.3,.3,.3],[.4*w,.47,.47,.45],[.34*L,.52,.5,.48],[.62*L,.5,.48,.46],[L-.46*w,.46,.44,.43],[L-.2*w,.34,.34,.32]].map(a=>[a[0],a[1]*w,a[2]*w,a[3]*w])),F=cwSurf(S,ARB);cwCore(P,F,.86,CWC.D,[0,.2,.4,.6,.8,1]);
  const x0=.36*w,x1=L-.44*w,n=Math.max(2,Math.round((x1-x0)/(w*.72)*Math.sqrt(D))),A=[],g=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*g,b=a+g,q={x:.016*(i%2)};A.push([a,b,-1.42,1.42,[0,1,2][i%3],q],[a,b,1.55,2.86,[1,0,2,0][i%4],q],[a,b,3.2,4.42,[2,1,0,3][(i+1)%4],q],[a,b,4.56,7.44,[0,2,1][i%3],q]);}
  const Q=arPlates(P,F,A,cv,R,D);
  // 2枚目の厚い当て装甲：背の左右と、横の下
  const T=[];const m=(x0+x1)/2,h=Math.min(g*.92,(x1-x0)*.3);T.push([m-h,m+h*.1,.62,1.38,2,{x:.05,t:.06}],[x0+g*.12,m-h*.1,3.28,3.5,1,{x:.055,t:.05,nr:1}],[x1-h*1.25,x1-g*.08,3.24,4.36,0,{x:.05,t:.06}]);Q.push(...arPlates(P,F,T,cv,R,D,{st:.2,r:.017}));arAge(P,Q,col,R,2,2);
  arRun(E,P,x0,x1,w*.0,w*.445,D);},
 shell(P,E,L,w,D,cv,R,col,sz){const n=Math.max(3,Math.round((L-.5*w)/(w*.52)*Math.sqrt(D))),a0=.24*w,g=(L-.66*w)/n,Q=[];E.lathe([.1*w,0,0],'x',[[0,w*.3],[.1*w,w*.38],[L-.42*w,w*.36],[L-.3*w,w*.3]],CWC.D,16);
  for(let i=0;i<n;i++){const k=1-.13*i/n,a=a0+i*g,b=a+g*1.14,S=arSec([[a,.46*k*w,.43*k*w,.44*k*w],[a+g*.35,.53*k*w,.47*k*w,.5*k*w],[a+g*.85,.555*k*w,.485*k*w,.52*k*w],[b,.54*k*w,.47*k*w,.5*k*w]]),F=cwSurf(S,ARR);
    const B=[[a,b,-3.05,3.05,[0,2,1][i%3]],[a,b,3.2,5.6,[1,0,0,3][(i+1)%4]],[a+g*.1,b-g*.12,6.6,9.4,[1,2][i%2]]];Q.push(...arPlates(P,F,B,cv,R,D,{t:.055,st:.2}));
    // 殻のふちの厚い帯と、背のうね
    arPlates(P,F,[[b-g*.24,b-g*.03,-3.0,3.0,1,{x:.022,t:.04,nr:1}],[b-g*.24,b-g*.03,3.26,5.5,2,{x:.022,t:.04,nr:1}],[a+g*.2,b-g*.3,-.42,.42,2,{x:.035,t:.05,nr:1}]],cv,R,D);
    const N=[];for(const s of[-1,1]){N.push([F.p(arU(S,b-g*.13),s>0?2:14,.022),F.nr(.8,s>0?2:14),.022,.018,CWC.S2,10]);N.push([F.p(arU(S,b-g*.13),s>0?4.4:11.6,.022),F.nr(.8,s>0?4.4:11.6),.02,.016,CWC.S2,10]);}arRiv(P,N);}
  arAge(P,Q,col,R,2,1);for(const s of[-1,1])E.tube([a0,-w*.36,s*w*.2],[L-.4*w,-w*.33,s*w*.18],.026,s>0?CWC.CU:CWC.K,7);},
 frame(P,E,L,w,D,cv,R,col,sz){const y=w*.36,z=w*.34,r=w*.072,k=Math.max(2,Math.round((L-.8*w)/(w*.85)*Math.sqrt(D))),a=.42*w,b=L-.46*w,m=(b-a)/k,c0=cv[0],c1=cv[1],A=[];
  for(const s of[-1,1])for(const t of[-1,1])E.tube([a-.06*w,t*y,s*z],[b+.06*w,t*y,s*z],r,t>0?c0:c1,10);
  // 両はしの隔壁：穴のあいた板
  for(const [x,d] of[[a,-1],[b,1]]){const H=y+r*.7,Z=z+r*.7,G=E.sub(p=>[x+p[2],p[1],p[0]]);arWeb(G,-Z,Z,-H,H,-.026,.026,w*.2,cv[2],14);for(const s of[-1,1])for(const t of[-1,1])A.push([[x-d*.028,t*y*.62,s*z*.72],[-d,0,0],.015,.012,CWC.S]);
    for(const s of[-1,1])E.pl([[x,-H*.9],[x+d*w*.24,-w*.26],[x+d*w*.24,w*.26],[x,H*.9]],s*w*.3-.014,s*w*.3+.014,cv[2],.01,.004);}
  for(let i=0;i<=k;i++){const x=a+m*i;if(i&&i<k){for(const t of[-1,1])E.tube([x,t*y,-z],[x,t*y,z],r*.66,c1,8);}if(i&&i<k)for(const s of[-1,1])E.tube([x,-y,s*z],[x,y,s*z],r*.66,c1,8);
    if(i<k){const u=i%2?1:-1;for(const s of[-1,1])E.tube([x+.02,u*y,s*z],[x+m-.02,-u*y,s*z],r*.62,cv[(i+1)%3],8);E.tube([x+.02,y,u*z],[x+m-.02,y,-u*z],r*.55,c1,7);}
    // 節点の当て板
    for(const s of[-1,1])for(const t of[-1,1]){if((i%2?1:-1)===t&&i>0&&i<k){const zz=s*(z+r*.55),q=w*.17;E.pl([[x-q,t*(y+r*.5)],[x+q,t*(y+r*.5)],[x+q*.7,t*(y-q*.7)],[x-q*.7,t*(y-q*.7)]],Math.min(zz,zz+s*.022),Math.max(zz,zz+s*.022),cv[2],.012,.005);for(const e of[-.6,0,.6])A.push([[x+q*e,t*y*.93,zz+s*.022],[0,0,s],.013,.011,CWC.S]);}}}
  // 中の油圧の筒と電線の束
  E.cyl([a+.03,-w*.06,0],[b-.03,-w*.06,0],w*.115,{f:.55,c:CWC.OC});for(let i=0;i<3;i++)E.path([[a,w*(.16+.05*i),w*.16],[(a+b)/2,w*(.12+.05*i),w*.2],[b,w*(.16+.05*i),w*.16]],.017,[CWC.K,CWC.CU,CWC.K][i],6,3);
  for(let i=1;i<k;i++)E.cbox(a+m*i-.02,w*.08,w*.12,a+m*i+.02,w*.34,w*.31,.006,CWC.G2);
  // 1枚だけ残した装甲板（後付け）
  const S=arSec([[a,w*.44,w*.44,w*.42],[b,w*.44,w*.44,w*.42]]),F=cwSurf(S,ARB),Q=arPlates(P,F,[[a+m*.08,a+m*.92,1.62,4.38,3,{t:.03}]].concat(k>2?[[b-m*.95,b-m*.1,-1.3,1.3,1,{t:.03}]]:[]),cv,R,D);arAge(P,Q,col,R,3,0);arRiv(P,A);},
 girder(P,E,L,w,D,cv,R,col,sz){const a=.36*w,b=L-.42*w,n=Math.max(2,Math.round((b-a)/(w*.74))),m=(b-a)/n,Y=w*.43,Z=w*.37,A=[];
  for(const s of[-1,1])for(let i=0;i<n;i++){const x0=a+m*i,x1=x0+m;arWeb(E,x0,x1,-Y,Y,s*(Z-.024),s*Z,Math.min(Y*.66,m*.36),cv[[0,1,0,2][(i+(s>0?0:2))%4]],18);if(i)E.cbox(x0-.022,-Y,Math.min(s*Z,s*(Z+.035)),x0+.022,Y,Math.max(s*Z,s*(Z+.035)),.006,cv[2]);}
  // 上下の厚いふち板（はみ出したつば）と、溶接の筋・ボルト
  for(const t of[-1,1]){const y=t*Y;E.pl([[a-.04*w,y],[b+.04*w,y],[b+.04*w,y+t*.05],[a-.04*w,y+t*.05]],-w*.47,w*.47,cv[t>0?2:1],0,.01);for(const s of[-1,1]){E.cbox(a,Math.min(y,y-t*.05),Math.min(s*(Z-.01),s*(Z+.03)),b,Math.max(y,y-t*.05),Math.max(s*(Z-.01),s*(Z+.03)),.008,cv[1]);const k=Math.round((b-a)/.16*D);for(let i=0;i<=k;i++)A.push([[a+.03+(b-a-.06)*i/k,y+t*.05,s*w*.42],[0,t,0],.0145/Math.sqrt(D),.012,CWC.S]);}}
  for(const [x,d] of[[a,-1],[b,1]])for(const s of[-1,1])E.pl([[x,-Y],[x+d*w*.2,-w*.28],[x+d*w*.2,w*.28],[x,Y]],s*w*.32-.018,s*w*.32+.018,cv[1],.01,.005);
  // 穴から見える中身：太い管・仕切り板・電線
  E.tube([a-.04,-w*.12,0],[b+.04,-w*.12,0],w*.1,CWC.G,12);E.tube([a,w*.14,w*.1],[b,w*.14,w*.1],.03,CWC.CU,8);E.tube([a,w*.16,-w*.08],[b,w*.16,-w*.08],.024,CWC.K,7);for(let i=0;i<=n;i++)E.cbox(a+m*i-.012,-Y,-Z+.02,a+m*i+.012,Y,Z-.02,.003,CWC.D);
  for(const s of[-1,1])for(let i=1;i<n;i++)for(const y of[-.3,0,.3])A.push([[a+m*i,w*y,s*(Z+.035)],[0,0,s],.013,.011,CWC.S]);arRiv(P,A);
  const F=cwSurf(arSec([[a,Y+.05,Y+.05,w*.47],[b,Y+.05,Y+.05,w*.47]]),[[0,.98],[.001,1],[.2,1],[.8,1],[.999,1],[1,.98]]),Q=arPlates(P,F,[[a+m*.15,a+m*.95,-.2,-.02,0,{x:.022,t:.02}],[b-m*.9,b-m*.12,.03,.2,3,{x:.022,t:.02}]],cv,R,D);arAge(P,Q,col,R,3,0);},
 tele(P,E,L,w,D,cv,R,col,sz){const a=.3*w,b=L-.3*w,T=b-a,C=CWC,x1=a+T*.44,x2=a+T*.76,r0=w*.48,r1=w*.385,r2=w*.3;
  // 外の筒：帯の板で包み、継ぎ目に太い輪
  E.lathe([a-.06*w,0,0],'x',[[0,r0*.8],[.06*w,r0*.88],[x1-a,r0*.88]],C.D,20);const S=arSec([[a,r0,r0,r0],[(a+x1)/2,r0,r0,r0],[x1-.03,r0,r0,r0]]),F=cwSurf(S,ARR),n=Math.max(1,Math.round((x1-a)/(w*.7))),A=[];for(let i=0;i<n;i++){const p=a+(x1-.05-a)*i/n,q=a+(x1-.05-a)*(i+1)/n;for(let j=0;j<4;j++)A.push([p,q,j*4-1.86,j*4+1.86,[0,1,2,1][(i+j)%4]]);}
  const Q=[];{const RV=[];for(const [p,q,j0,j1,k] of A){const c=cwPlate(P,F,arU(S,p),arU(S,q),j0,j1,cv[k],R,{t:.045,ch:.025});cwEdge(RV,c,.15/D,.0125/Math.sqrt(D),C.S);Q.push(c);}arRiv(P,RV);}arAge(P,Q,col,R,2,1);
  const nb=Math.round(12*D),ring=(x,r,rr,c)=>{E.lathe([x,0,0],'x',[[0,rr],[.008,r],[.05,r],[.06,r*.96],[.075,rr*1.04],[.1,rr*1.02]],i=>i>3?C.K:i===2?c:C.G2,22);arRing(P,x+.056,(r+rr)/2,nb,.013/Math.sqrt(D),.012,C.S);};
  ring(x1-.05,r0*1.1,r1,cv[2]);
  // 磨いた2段の筒：こすれた筋と油の輪
  E.lathe([x1-.05,0,0],'x',[[0,r1],[x2-x1+.02,r1]],C.CH,22);E.lathe([x1+(x2-x1)*.35,0,0],'x',[[0,r1],[.004,r1*1.004],[.03,r1*1.004],[.034,r1]],'#a7a59c',22);ring(x2-.05,r1*1.12,r2,cv[0]);
  E.lathe([x2-.05,0,0],'x',[[0,r2],[b-x2+.06,r2]],C.CH,20);E.lathe([b-.04,0,0],'x',[[0,r2],[.01,r2*1.22],[.07,r2*1.22],[.08,r2*1.35],[.16*w,r2*1.35]],i=>i>2?C.G2:cv[1],20);
  // 横の伸ばす油圧（左右）と、下の回り止めの角棒
  for(const s of[-1,1]){const z=s*(r0+.045),x9=b;E.cyl([a+.05,-w*.06,z],[x9,-w*.06,s*r2*1.62],w*.085,{f:.52,c:C.OC});E.cbox(a+.0,-w*.17,Math.min(s*r0*.8,z+s*.0),a+.1,w*.05,Math.max(s*r0*.8,z),.01,C.G2);E.cbox(x9-.04,-w*.14,Math.min(s*r2,s*r2*1.62),x9+.04,w*.02,Math.max(s*r2,s*r2*1.62),.01,C.G2);}
  E.cbox(a+.02,-r0*1.12,-w*.07,b,-r0*.94,w*.07,.01,C.G);for(const x of[a+.08,x1,x2,b-.03])E.cbox(x-.03,-r0*1.16,-w*.11,x+.03,-r0*(x<=x1?.9:x<=x2?.68:.52),w*.11,.008,C.G2);},
 twin(P,E,L,w,D,cv,R,col,sz){const a=.12*w,b=L-.12*w,C=CWC,A=[],O=[[a,-w*.36],[a+w*.3,-w*.47],[L*.45,-w*.5],[b-w*.3,-w*.37],[b,-w*.3],[b,w*.3],[b-w*.3,w*.37],[L*.42,w*.52],[a+w*.3,w*.47],[a,w*.36]],I=k=>O.map(p=>[L/2+(p[0]-L/2)*(1-(1-k)*w*1.2/L*1.4),p[1]*k]);
  for(const s of[-1,1]){const z0=s*w*.27,z1=s*w*.35;E.pl(O,Math.min(z0,z1),Math.max(z0,z1),cv[s>0?0:1],.04,.012);
    // 外側の補強：ふちに沿う帯と、色ちがいの当て板
    const zz=[z1-s*.004,z1+s*.024],pl=(Q,c,r)=>E.pl(Q,Math.min(...zz),Math.max(...zz),c,r==null?.02:r,.006);
    pl([[a+w*.42,w*.36],[L*.42,w*.41],[b-w*.38,w*.28],[b-w*.38,w*.2],[L*.42,w*.32],[a+w*.42,w*.27]],cv[2]);pl([[a+w*.42,-w*.36],[L*.45,-w*.39],[b-w*.38,-w*.28],[b-w*.38,-w*.2],[L*.45,-w*.3],[a+w*.42,-w*.27]],cv[2]);
    pl([[a+w*.02,-w*.27],[a+w*.36,-w*.33],[a+w*.36,w*.33],[a+w*.02,w*.27]],cv[1]);pl([[b-w*.34,-w*.26],[b-w*.03,-w*.22],[b-w*.03,w*.22],[b-w*.34,w*.26]],cv[1]);
    for(const [x,y] of[[a+w*.09,.2],[a+w*.09,-.2],[a+w*.29,.25],[a+w*.29,-.25],[b-w*.27,.2],[b-w*.27,-.2],[b-w*.09,.16],[b-w*.09,-.16]])A.push([[x,w*y,zz[1]],[0,0,s],.017,.014,C.S]);
    const k=Math.max(3,Math.round((L-1.1*w)/.17*D));for(let i=0;i<=k;i++){const t=i/k,x=a+w*.5+(b-a-w*1.0)*t,yt=x<L*.42?.315+.05*(x-a-w*.5)/(L*.42-a-w*.5):.365-.125*(x-L*.42)/(b-w*.5-L*.42);A.push([[x,w*yt,zz[1]],[0,0,s],.0135/Math.sqrt(D),.011,C.S],[[x,-w*(yt-.01),zz[1]],[0,0,s],.0135/Math.sqrt(D),.011,C.S]);}
    // 板の間を埋める点検のふた・溶接の筋・ふちの立ち上がり
    {const S=E.side(s,Math.abs(z1));S.hatch(-w*.12,w*.14,L*.43,L*.585,cv[2],{t:.022});for(const x of[L*.42,L*.6])E.tube([x,-w*.27,z1+s*.006],[x,w*.27,z1+s*.006],.009,C.G3,5);E.cbox(a+w*.5,w*.42,Math.min(z1,z1+s*.05),L*.42,w*.45,Math.max(z1,z1+s*.05),.005,C.G2);E.cbox(L*.47,-w*.43,Math.min(z1,z1+s*.05),b-w*.75,-w*.4,Math.max(z1,z1+s*.05),.005,C.G2);}
    // 中ほどの大きな肉抜き穴と、つなぎの筒の座
    for(const x of[L*.34,L*.68]){E.lathe([x,0,z1],'z',[[0,w*.17],[s*.022,w*.17],[s*.03,w*.155],[s*.03,w*.115],[s*.006,w*.1]],i=>i>3?C.K:C.G2,18);E.lathe([x,0,z1+s*.004],'z',[[0,w*.1],[s*.03,w*.09],[s*.03,w*.05],[s*.045,w*.045]],i=>i>2?C.S2:C.G3,14);}
    E.hose([[a+w*.4,-w*.2,z1+s*.03],[L*.5,-w*.225,z1+s*.03],[b-w*.36,-w*.17,z1+s*.03]],.02,s>0?C.K:C.CU);for(const x of[a+w*.55,L*.5,b-w*.55])arClip(E,x,-w*.25,-w*.15,w*.35,s);}
  // 左右の板をつなぐ太い筒・油圧・底の板
  for(const x of[L*.34,L*.68])E.tube([x,0,-w*.3],[x,0,w*.3],w*.1,C.G,14);for(const y of[-.4,.37])for(const x of[a+w*.62,L*.55])E.tube([x,w*y,-w*.3],[x,w*y,w*.3],w*.045,C.G2,10);
  E.cyl([a+w*.36,w*.2,0],[b-w*.36,w*.12,0],w*.105,{f:.56,c:C.OC});for(const s of[-1,1])E.tube([a+w*.36,-w*.2,s*w*.1],[b-w*.3,-w*.16,s*w*.1],.03,s>0?C.G3:C.CU,8);
  const F=cwSurf(arSec([[a+w*.3,w*.4,w*.47,w*.27],[L*.45,w*.45,w*.5,w*.27],[b-w*.3,w*.34,w*.37,w*.27]]),[[0,.98],[.001,1],[.2,1],[.8,1],[.999,1],[1,.98]]),Q=arPlates(P,F,[[a+w*.42,L*.44,5.52,6.48,1,{t:.03,x:-.005}],[L*.47,b-w*.36,5.52,6.48,3,{t:.03,x:-.005}]],cv,R,D);arAge(P,Q,col,R,2,0);arRiv(P,A);}};
// 横の溝を通る管（装甲板のすき間）
function arRun(E,P,x0,x1,y,z,D){for(const s of[-1,1]){E.tube([x0-.03,y+.035,s*z],[x1+.03,y+.035,s*z],.027,CWC.CU,8);E.tube([x0-.03,y-.03,s*z],[x1+.03,y-.03,s*z],.024,s>0?CWC.K:CWC.G3,7);const n=Math.max(2,Math.round((x1-x0)/.34*D));for(let i=0;i<n;i++)arClip(E,x0+(x1-x0)*(i+.5)/n,y-.065,y+.075,z-.0,s);}}
/* 大きいほど増える物（実寸）：灯り・警告の帯・手すり・通路・はしご・点検ふた */
function arBig(P,E0,L,w,f,sz,i,cv,st,cov){const E=arMk(P),q=1/f,lamp=(x,y,z,b)=>{if(b)E.cbox(x-.07*q,b,-Math.abs(z)-.05*q,x+.07*q,y-.03*q,Math.abs(z)+.05*q,.01*q,CWC.G2);E.cbox(x-.055*q,y-.05*q,z-.075*q,x+.055*q,y+.02*q,z+.075*q,.01*q,CWC.K);cyGlow(E.cbox(x-.04*q,y+.018*q,z-.058*q,x+.04*q,y+.045*q,z+.058*q,.008*q,LGC.lamp));};
  if(sz<2)return;const yt=w*.53;
  const bl={frame:w*.3,tele:w*.22,twin:w*.28}[st];if(cov);else if(i===1)lamp(L*.68,yt,w*.2,bl);else lamp(L*.3,yt,-w*.2,bl);
  if(sz>=3){if(st!=='girder'&&st!=='frame')for(const s of[-1,1]){const B=E.side(s,w*.485);B.hatch(-w*.27,-w*.09,L*.5-.11,L*.5+.11,cv[2],{t:.03});}
    if(st==='armor'||st==='girder'){const Z=E.sub(p=>[L-.52*w+p[1],yt+p[0]-.005,p[2]]);Z.stripe(-.05,.05,-w*.3,w*.1,4,0,.012);}}
  if(sz>=4&&(st==='armor'||st==='frame')){for(const s of[-1,1]){const B=E.side(s,w*.5);for(let k=0;k<Math.round(L/(.34*q));k++){const x=.5*w+k*.34*q;if(x>L-.6*w)break;B.path([[-w*.17,-w*.36,x-.13*q],[.09*q,-w*.36,x-.12*q],[.09*q,-w*.36,x+.12*q],[-w*.17,-w*.36,x+.13*q]],.024*q,CWC.OC,6,1);}}}
  if(sz>=5||(sz>=3&&i===0)){// 背の左右の通路。まん中は油圧の筒が通る
    const y=w*.8,x0=.5*w,x1=st==='tele'?.3*w+(L-.6*w)*.47:L-.62*w,z0=w*.2,z1=w*.44;for(const s of[-1,1]){const a=Math.min(s*z0,s*z1),b=Math.max(s*z0,s*z1);
      if(sz>=5){const n=Math.min(22,Math.round((x1-x0)/(.1*q)));E.cbox(x0,y-.045*q,a,x1,y,a+.03*q,.004,CWC.G);E.cbox(x0,y-.045*q,b-.03*q,x1,y,b,.004,CWC.G);for(let k=0;k<=n;k++)E.box(x0+(x1-x0-.02*q)*k/n,y-.03*q,a,x0+(x1-x0-.02*q)*k/n+.02*q,y-.004*q,b,CWC.G2);}
      const h=(sz>=5?.95:.55)*q,yy=sz>=5?y:w*.5,m=Math.max(2,Math.round((x1-x0)/(.8*q))),zz=s*(z1-.015*q),r=.022*q,yb=st==='tele'?w*.36:bl||w*.36,zf=s*w*(st==='twin'?.17:.29),yw=w*(st==='twin'?.25:.36);for(let k=0;k<=m;k++){const x=x0+.03*q+(x1-x0-.06*q)*k/m;
        if(sz<5){E.tube([x,w*.4,s*w*.36],[x,w*.5,zz],r,CWC.OC,6);E.tube([x,w*.49,zz],[x,yy+h,zz],r,CWC.OC,6);E.cbox(x-.05*q,w*.36,Math.min(s*w*.3,s*w*.41),x+.05*q,w*.47,Math.max(s*w*.3,s*w*.41),.01*q,CWC.G2);continue;}
        // 床の支え：座板から2本の脚を外へ開いて床を受け、手すりの柱は床の縁の受けに差す
        E.cbox(x-.09*q,yb-.02,-yw,x+.09*q,s>0?yb+.06*q:yb+.055*q,yw,.01*q,CWC.G2);E.cbox(x-.06*q,yb,Math.min(zf-.07*q,zf+.07*q),x+.06*q,w*.56,Math.max(zf-.07*q,zf+.07*q),.012*q,CWC.G);E.tube([x,w*.54,zf],[x,y-.03*q,s*(z0+.02*q)],r*1.3,CWC.G2,6);E.tube([x,w*.54,zf],[x,y-.03*q,zz],r*1.3,CWC.G2,6);if(k<m){const X=x+(x1-x0-.06*q)/m;E.tube([x,w*.56,zf],[X,y-.04*q,zf],r*.8,CWC.G,5);}
        E.cbox(x-.035*q,y-.08*q,zz-.035*q,x+.035*q,y+.07*q,zz+.035*q,.008*q,CWC.G2);E.tube([x,y-.05*q,zz],[x,yy+h,zz],r,CWC.OC,6);}
      for(const t of sz>=5?[1,.5]:[1])E.tube([x0-.02*q,yy+h*t,zz],[x1+.02*q,yy+h*t,zz],r*1.05,CWC.OC,6);if(sz>=5)E.cbox(x0,y,s*z1-.01*q,x1,y+.1*q,s*z1+.01*q,.003,CWC.OC);}
    if(sz>=5)for(const x of[x0,x1])lamp(x,y+.95*q+.06*q,w*.44-.015*q);}}
function armSeg(P,st,len,w,f,col,lv,sz,i,cov){const L0=[],E=arMk(L0),L=len/f,W=w/f,D=1+.2*(sz-1),sd={armor:3,shell:5,frame:8,girder:12,tele:17,twin:22}[st]+i*2,cv=arCol(col,sd),R=cwRnd(sd*13+sz);
  (ARSEG[st]||ARSEG.armor)(L0,E,L,W,D,cv,R,col,sz);arEnds(L0,E,L,W,D,i,cv,st);arBig(L0,E,L,W,f,sz,i,cv,st,cov);P.push(...clawScale(L0,f));}
/* ---- 肩：車体に留める台・回る輪・油圧の受け ---- */
function armMount(P,p,f,col){const L=[],E=arMk(L),sz=p.sz,D=1+.2*(sz-1),C=CWC,cv=arCol(mixHex('#5e5c42',col,.5),6),R=cwRnd(41+sz),A=[],G=E.sub(q=>[q[0]-.0,q[1],q[2]]);
  // 台の板（角を落とす）と、ふちのボルト・三角の控え板
  const oct=(h,k)=>[[-h,-h+k],[-h+k,-h],[h-k,-h],[h,-h+k],[h,h-k],[h-k,h],[-h+k,h],[-h,h-k]],face=(x0,x1,h,k,c,b)=>E.rings([[x0,h],[x1-b,h],[x1,h-b]].map(([x,q])=>oct(q,k).map(([y,z])=>[x,y,z])),c);
  face(-.08,.05,.64,.16,shadeHex(cv[1],.86),.012);face(.045,.1,.55,.15,cv[0],.014);const n=Math.round(3*D);for(const s of[-1,1])for(let i=0;i<=n;i++){const t=-.42+.84*i/n;A.push([[.05,s*.595,t],[1,0,0],.024/Math.sqrt(D),.022,C.S],[[.05,t,s*.595],[1,0,0],.024/Math.sqrt(D),.022,C.S]);}
  E.lathe([.09,0,0],'x',[[0,.5],[.03,.5],[.045,.47],[.1,.45],[.12,.45],[.13,.42],[.19,.42],[.2,.4],[.23,.36],[.24,.3]],i=>i<3?C.G2:i===5||i===6?(sz>=2?C.OC:C.G2):i<5?C.G:C.D,26);
  arRing(L,.125,.468,Math.round(14*D),.018/Math.sqrt(D),.018,C.S);
  for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,c=Math.cos(a),s=Math.sin(a),K=E.sub(q=>[q[0],q[1]*c-q[2]*s,q[1]*s+q[2]*c]);K.pl([[.06,.4],[.06,.66],[.14,.62],[.27,.44],[.27,.38]],-.022,.022,cv[2],.012,.006);}
  // 玉の受け皿（関節の芯は j1）
  E.lathe([.26,0,0],'x',[[0,.33],[.02,.36],[.1,.37],[.13,.345],[.13,.3]],i=>i===2?C.G2:C.D,24);
  // 肩を上げる油圧2本の受け
  for(const s of[-1,1]){const z=s*.155;for(const g of[-1,1])E.pl([[.08,.3],[.08,.54],[.15,.575],[.22,.55],[.245,.5],[.22,.44],[.2,.36]],z+g*.052-.012,z+g*.052+.012,cv[2],.02,.004);E.tube([.18,.5,z-.09],[.18,.5,z+.09],.026,C.S2,8);E.lathe([.18,.5,z],'z',[[-.036,.036],[-.02,.055],[.02,.055],[.036,.036]],C.G3,12);}
  // 管の元栓と配管
  E.cbox(.09,.3,.27,.2,.5,.44,.014,C.G2);for(const z of[-.055,0,.055]){E.tube([.2,.44,.355+z],[.25,.46,.355+z],.02,C.OC,7);}A.push([[.2,.36,.31],[1,0,0],.014,.012,C.S],[[.2,.36,.4],[1,0,0],.014,.012,C.S]);
  for(const [y,c] of[[-.34,C.CU],[-.41,C.K]])E.path([[.09,y,-.5],[.15,y,-.44],[.15,y-.02,-.2],[.15,y-.02,.2],[.15,y,.44],[.09,y,.5]],.022,c,7,3);for(const z of[-.3,0,.3])E.cbox(.09,-.47,z-.02,.185,-.31,z+.02,.006,C.G2);
  const plate=(x0,x1,y0,y1,z,s,k)=>E.side(s,z).panel(y0,y1,x0,x1,.045,cv[k],.012,.04);
  if(sz>=3){// 肩を守る覆い：上と横の厚い板
    const F=cwSurf(arSec([[.0,.72,.6,.7],[.3,.74,.6,.72],[.58,.7,.56,.68]]),ARB),Q=arPlates(L,F,[[.02,.56,-1.42,1.42,0,{t:.06}],[.02,.4,1.56,3.02,2,{t:.06}]],cv,R,D);arAge(L,Q,col,R,3,1);for(const s of[-1,1]){E.cbox(-.02,.5,Math.min(s*.38,s*.5),.1,.7,Math.max(s*.38,s*.5),.01,C.G);E.pl([[.02,.36],[.02,.66],[.42,.66],[.36,.6],[.12,.36]],s*.6-.02,s*.6+.02,C.G,.01,.004);}E.work(.6,.77,0,.075/f*Math.min(f,1.6),12);E.cbox(.5,.68,-.03,.6,.75,.03,.006,C.K);}
  if(sz>=4){for(const s of[-1,1]){E.lathe([.0,-.5,s*.4],'x',[[.02,.04],[.06,.085],[.4,.085],[.46,.06],[.48,.03]],C.GR,16);for(const x of[.12,.36])E.lathe([x,-.5,s*.4],'x',[[0,.088],[.004,.096],[.03,.096],[.034,.088]],C.G2,16);E.hose([[.48,-.5,s*.4],[.55,-.46,s*.36],[.44,-.38,s*.3],[.3,-.33,s*.2]],.016,C.K);}
    G.side(1,.64).stripe(-.2,.2,-.06,.04,5,-.004,.01);G.side(-1,.64).stripe(-.2,.2,-.06,.04,5,-.004,.01);}
  if(sz>=5){const q=1/f;for(const s of[-1,1]){for(const x of[.04,.3,.54])E.tube([x,.62,s*.62],[x,.74+.9*q,s*.62],.02*q,C.OC,6);for(const t of[.45,.9])E.tube([.02,.74+t*q,s*.62],[.56,.74+t*q,s*.62],.021*q,C.OC,6);E.work(.1,-.62,s*.3,.09*q*1.5,-20);}}
  arRiv(L,A);P.push(...clawScale(L,f));}
/* ---- 付け根を伸ばす筒 ---- */
function armNeck(P,nl,f,col,sz){const L=[],E=arMk(L),C=CWC,D=1+.2*(sz-1),a=.36,b=.42+nl/f-.02,n=Math.max(1,Math.round((b-a)/.5)),cv=arCol(col,9),R=cwRnd(77),r=.375;
  E.lathe([a-.06,0,0],'x',[[0,r*.86],[b-a+.06,r*.86]],C.D,20);const S=arSec([[a,r,r,r],[b,r,r,r]]),F=cwSurf(S,ARR),A=[];for(let i=0;i<n;i++){const x0=a+(b-a)*i/n+.03,x1=a+(b-a)*(i+1)/n-.03;A.push([x0,x1,-2.2,2.2,i%3],[x0,x1,4.7,7.6,(i+1)%3]);}const Q=arPlates(L,F,A,cv,R,D,{t:.045,st:.2});arAge(L,Q,col,R,2,1);
  for(let i=0;i<=n;i++){const x=clamp(a+(b-a)*i/n,a,b-.03);E.lathe([x-.03,0,0],'x',[[0,r*.9],[.006,r*1.08],[.054,r*1.08],[.06,r*.9]],C.G2,22);arRing(L,x+.026,r*1.0,Math.round(12*D),.015/Math.sqrt(D),.014,C.S);}
  for(const s of[-1,1])for(const [y,q,c] of[[.07,.03,C.G3],[0,.024,C.CU],[-.06,.022,C.K]]){E.tube([a-.08,y,s*r*.93],[b+.03,y,s*r*.93],q,c,8);}
  for(let i=0;i<n;i++)for(const s of[-1,1])arClip(E,a+(b-a)*(i+.5)/n,-.1,.12,r*.9,s);P.push(...clawScale(L,f));}
/* ---- 車体から離す台：上下2段の桁・斜めの筋かい・足場 ---- */
function armStrut(P,o,f,col,sz){const L=[],E=arMk(L),C=CWC,D=1+.2*(sz-1),W=o/f,cv=arCol(mixHex('#6a6a52',col,.5),11),R=cwRnd(91),A=[],h=.5,z=.42,t=.1,a=-W,b=-.08;
  // 車体側の台
  E.rings([[-W-.1,.7],[-W+.005,.7],[-W+.02,.685]].map(([x,q])=>[[-q,-q+.14],[-q+.14,-q],[q-.14,-q],[q,-q+.14],[q,q-.14],[q-.14,q],[-q+.14,q],[-q,q-.14]].map(([y,w])=>[x,y,w])),shadeHex(cv[1],.82));const n=Math.round(3*D);for(const s of[-1,1])for(let i=0;i<=n;i++){const q=-.5+i/n;A.push([[a+.02,s*.645,q],[1,0,0],.024/Math.sqrt(D),.022,C.S],[[a+.02,q,s*.645],[1,0,0],.024/Math.sqrt(D),.022,C.S]);}
  // 桁：H形の鋼（つばと腹）
  for(const y of[-h,h])for(const s of[-1,1]){for(const k of[-1,1])E.cbox(a,y+k*t-.02,s*z-t,b,y+k*t+.02,s*z+t,.006,cv[s*k>0?0:2]);E.cbox(a,y-t,s*z-.02,b,y+t,s*z+.02,.004,cv[1]);
    if(W>.3){for(const e of[-1,1])E.pl([[a+.02,y+e*t],[a+.02,y+e*(t+.09)],[a+Math.min(.2,W*.3),y+e*t]],s*z-.018,s*z+.018,cv[2],.004,.003);}}
  const m=Math.max(1,Math.round((W-.08)/.75)),g=(b-a)/m;for(let i=0;i<=m;i++){const x=clamp(a+g*i,a+.05,b-.05);for(const s of[-1,1])E.cbox(x-.035,-h,s*z-.04,x+.035,h,s*z+.04,.008,cv[1]);for(const y of[-h,h])E.cbox(x-.035,y-.05,-z,x+.035,y+.05,z,.008,cv[1]);
    if(i<m){for(const s of[-1,1]){const u=i%2?1:-1;E.tube([a+g*i+.05,u*h*.86,s*z],[a+g*(i+1)-.05,-u*h*.86,s*z],.045,C.G2,8);for(const [q,v] of[[a+g*i+.05,u],[a+g*(i+1)-.05,-u]]){const zz=s*(z+.045);E.pl([[q-.1,v*h*.99],[q+.1,v*h*.99],[q+.1,v*h*.8],[q,v*h*.66],[q-.1,v*h*.8]].map(p=>[clamp(p[0],a+.01,b),p[1]]),Math.min(zz,zz+s*.02),Math.max(zz,zz+s*.02),cv[2],.01,.004);for(const e of[-.05,.05])A.push([[clamp(q+e,a+.03,b-.03),v*h*.88,zz+s*.02],[0,0,s],.017,.014,C.S]);}}}}
  // 上の足場（すべり止めのすのこ）とふちの縞
  if(W>.35){const y=h+t+.045;for(const s of[-1,1])E.cbox(a+.02,h+t,s*.2-.02,b,y,s*.2+.02,.004,C.G);const k=Math.round((b-a)/.07);for(let i=0;i<=k;i++)E.box(a+.03+(b-a-.05)*i/k-.012,y,-.27,a+.03+(b-a-.05)*i/k+.012,y+.016,.27,i%6<1?C.OC:C.G2);}
  if(sz>=2){for(const [y,q,c] of[[-.2,.034,C.G3],[-.1,.026,C.CU],[-.02,.024,C.K]]){E.tube([a,y,z+.06],[b,y,z+.06],q,c,8);}for(let i=0;i<=m;i++)E.cbox(clamp(a+g*i,a+.05,b-.05)-.025,-.25,z+.03,clamp(a+g*i,a+.05,b-.05)+.025,.04,z+.1,.006,C.G2);if(W>.35){const x=(a+b)/2;E.cbox(x-.05,h+t,z-.05,x+.05,h+t+.05,z+.05,.01,C.K);cyGlow(E.cbox(x-.035,h+t+.048,z-.035,x+.035,h+t+.08,z+.035,.008,LGC.lamp));}}
  arRiv(L,A);P.push(...clawScale(L,f));}
/* ---- 動く油圧の筒と管（x が 0〜1 で伸び縮みする。目玉は節の受けの方にある） ---- */
function armRamMeshes(M,f,mk){const C=CWC;M.barrel=mk(P=>{const E=arMk(P);E.lathe([0,0,0],'x',[[0,.05*f],[.03,.07*f],[.07,.092*f],[.09,.1*f],[.13,.1*f],[.14,.086*f],[.86,.086*f],[.87,.102*f],[.97,.102*f],[.975,.085*f],[1,.075*f]],i=>i===6?C.OC:i>8?C.K:C.G2,16);for(const z of[-1,1])E.tube([.16,.045*f,z*.082*f],[.88,.045*f,z*.082*f],.014*f,C.G3,6);});
  M.barrel2=mk(P=>{const E=arMk(P);E.lathe([0,0,0],'x',[[0,.04*f],[.04,.052*f],[.08,.07*f],[.13,.074*f],[.14,.062*f],[.86,.062*f],[.87,.075*f],[.97,.075*f],[1,.055*f]],i=>i===5?C.OC:i>7?C.K:C.G2,14);E.tube([.14,.07*f,0],[.9,.07*f,0],.012*f,C.G3,6);});
  M.rod=mk(P=>{const E=arMk(P);E.lathe([0,0,0],'x',[[0,.042*f],[.9,.042*f],[.91,.056*f],[1,.05*f]],i=>i>1?C.G3:C.CH,12);});
  M.hose=mk(P=>{const E=arMk(P),h=.17*f;for(let k=-1;k<=1;k++){const A=[];for(let i=0;i<=8;i++){const t=i/8;A.push([t,Math.sin(Math.PI*t)*h*(1-.1*Math.abs(k))+k*.012*f,k*.075*f]);}E.path(A,.021*f,k?C.K:C.CU,7,1);}});}
function armRam(M,m0,a,b){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Ln=Math.hypot(...d)||1e-3,x=d.map(v=>v/Ln),u=Math.abs(x[1])<.9?[0,1,0]:[1,0,0],z=norm([x[1]*u[2]-x[2]*u[1],x[2]*u[0]-x[0]*u[2],x[0]*u[1]-x[1]*u[0]]),v=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],m=(p,q)=>new Float32Array([d[0]*(q-p),d[1]*(q-p),d[2]*(q-p),0,...v,0,...z,0,a[0]+d[0]*p,a[1]+d[1]*p,a[2]+d[2]*p,1]);drawMesh(m0,m(0,.58));drawMesh(M.rod,m(.52,1));}
// 関節をまたぐ管：c＝関節の中心（管はそこから外へふくらむ）
function armHose(M,a,b,c,zv){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Ln=Math.hypot(...d);if(Ln<.02)return;const x=d.map(v=>v/Ln),m=[0,1,2].map(i=>(a[i]+b[i])/2-c[i]),k=m[0]*x[0]+m[1]*x[1]+m[2]*x[2];let u=m.map((v,i)=>v-x[i]*k);const l=Math.hypot(...u);u=l<1e-3?[0,1,0]:u.map(v=>v/l);const z=[x[1]*u[2]-x[2]*u[1],x[2]*u[0]-x[0]*u[2],x[0]*u[1]-x[1]*u[0]];drawMesh(M.hose,new Float32Array([...d,0,...u,0,...z,0,...a,1]));}
/* ==== 腕の装甲13種類（GEARC.LA と同じ名前。脚の装甲は前のまま）。袖（ハサミの筒）・手のひらにも同じ形を使う ====
   L＝長さ、w＝節の太さ（袖は筒の直径）、i＝0 上腕・1 前腕・-1 袖と手のひら。節の外 .6w あたりに張り、輪の枠（hoop）で節の芯まで留める。
   上腕と前腕の背には、油圧の受けの所に切り欠きを開ける */
const arGear={};
function armGearP(P,k,L,w,i,g0,vt){const f=w/.62,L0=[],E=arMk(L0),D=clamp(.78+.29*f,.85,1.5),W=.62,l=L/f,sd=Object.keys(arGear).indexOf(k)*5+2+(i>0?1:0),cv=arCol('#5a5c3c',sd),R=cwRnd(sd*17+3),g=g0!=null?g0||null:i===0?[l*.43,l*.68]:i===1?[l*.33,l*.51]:null,x0=i<0?.02:W*.5,x1=i<0?l-.02:l-W*.42;
  const G={P:L0,E,L:l,w:W,D,cv,R,i,x0,x1,vt,n:s=>Math.max(1,Math.round((x1-x0)/s)),g,
    cut:(a,b)=>g&&a<g[1]&&b>g[0],                                                                 // 切り欠きにかかる板か
    tops:(a,b)=>!g||b<=g[0]||a>=g[1]?[[a,b]]:[[a,g[0]],[g[1],b]].filter(q=>q[1]-q[0]>.07),
    box:(t,b,h,pf)=>cwSurf(arSec([[x0-.02,t*W,b*W,h*W],[(x0+x1)/2,t*W,b*W,h*W],[x1+.02,t*W,b*W,h*W]]),pf||ARB),
    pls:(F,A,o)=>arPlates(L0,F,A,cv,R,D,o),
    // 輪の枠と、芯まで届く足8本
    hoop:(xs,t,b,h)=>{for(const x of xs){const y1=t*W,y0=-b*W,z=h*W,q=.03;E.cbox(x-q,y1-.045,-z*.8,x+q,y1,-W*.12,.004,CWC.G);E.cbox(x-q,y1-.045,W*.12,x+q,y1,z*.8,.004,CWC.G);if(!g)E.box(x-q,y1-.04,-W*.13,x+q,y1-.004,W*.13,CWC.G);for(const s of[-1,1]){E.cbox(x-q,y0*.8,Math.min(s*z,s*(z-.04)),x+q,y1*.8,Math.max(s*z,s*(z-.04)),.004,CWC.G);E.tube([x,y1*.82,s*z*.98],[x,y1*.98,s*z*.78],.03,CWC.G,6);E.tube([x,y1*.9,s*z*.88],[x,W*.27,s*W*.26],.024,CWC.G2,6);E.tube([x,y0*.8,s*z*.97],[x,-W*.27,s*W*.26],.024,CWC.G2,6);E.tube([x,0,s*z*.98],[x,0,s*W*.26],.026,CWC.G2,6);}}},
    ends:()=>i<0&&l<.5?[l*.5]:[x0+Math.min(.09,l*.1),x1-Math.min(.09,l*.1)].concat(x1-x0>1.1?[g?(g[1]+x1)/2-.02:(x0+x1)/2]:[])};
  (arGear[k]||arGear.lamellar)(G);P.push(...clawScale(L0,f));}
Object.assign(arGear,{
 lamellar(G){const{P,E,w,cv,R,x0,x1}=G,n=G.n(w*.4*1/Math.sqrt(G.D)),m=(x1-x0)/n,Q=[];G.hoop(G.ends(),.56,.4,.56);
  for(let i=0;i<n;i++){const a=x0+m*i,b=Math.min(x1+.02,a+m*1.28),F=cwSurf(arSec([[a,w*.6,w*.52,w*.585],[b,w*.665,w*.575,w*.645]]),ARB),A=[];if(G.cut(a,b))A.push([a,b,.62,1.46,i%3,{t:.035}]);else A.push([a,b,-1.46,1.46,i%3,{t:.035}]);A.push([a,b,1.52,4.3,[1,0,2,0,3][i%5],{t:.035}]);const q=G.pls(F,A,{st:.2,r:.013,mg:.03});Q.push(...q);}
  // 革の帯と留め金
  for(const s of[-1,1])for(const y of[.2,-.2]){for(let i=0;i<n;i++){const a=x0+m*i+m*.18,b=a+m*.72;E.side(s,w*.632).panel(w*y-.03,w*y+.03,a,b,.014,'#46382a',.004,.008);}for(const x of[x0+m*.6,x1-m*.5])E.side(s,w*.645).panel(w*y-.042,w*y+.042,x-.035,x+.035,.016,CWC.OC,.005,.012);}
  arAge(P,Q,'#5a5c3c',R,1,0);},
 box(G){const{P,E,w,cv,R,x0,x1}=G,F=G.box(.66,.58,.65),Q=[],n=Math.max(2,Math.min(3,G.n(w*1.1))),m=(x1-x0)/n;G.hoop(G.ends(),.6,.5,.6);
  const A=[];for(let i=0;i<n;i++)A.push([x0+m*i,x0+m*(i+1),1.56,4.44,[0,1,0][i],{t:.06}]);for(const [a,b] of G.tops(x0,x1))A.push([a,b,-1.44,1.44,1,{t:.06}]);if(G.g)A.push([G.g[0],G.g[1],1.02,1.44,2,{t:.06}]);Q.push(...G.pls(F,A,{st:.16,r:.015}));
  // 角を守る山形の帯・押し出しの補強・ちょうつがい・取っ手
  const B=[];for(const [a,b] of[[x0+.02,x1-.02]])B.push([a,b,1.62,1.86,2,{x:.018,t:.03,nr:1}],[a,b,4.12,4.36,2,{x:.018,t:.03,nr:1}]);G.pls(F,B);
  for(const s of[-1,1]){const S=E.side(s,w*.65);for(let i=0;i<n;i++){const a=x0+m*i,b=a+m;if(i===(n>2?1:0))S.hatch(-w*.2,w*.2,a+m*.2,b-m*.2,cv[2],{t:.035});else{for(const y of[-.16,0,.16])S.panel(w*y-.02,w*y+.02,a+m*.2,b-m*.2,.022,cv[(i+1)%3],.008,.012);}}
    for(let i=0;i<n*2;i++){const x=x0+m*(i+.5)/2;E.tube([x-.05,w*.6,s*w*.625],[x+.05,w*.6,s*w*.625],.024,CWC.G2,8);}}
  arAge(P,Q,'#5a5c3c',R,3,1);},
 fin(G){const{P,E,w,cv,R,x0,x1}=G,pf=[[0,.3],[.1,.55],[.36,.98],[.46,1.04],[.72,1],[.86,.94]],F=G.box(.74,.44,.66,pf),n=Math.max(2,G.n(w*.8)),m=(x1-x0)/n,Q=[],A=[];G.hoop(G.ends(),.52,.36,.56);
  for(let i=0;i<n;i++){const a=x0+m*i,b=a+m;for(const [c,d] of G.tops(a,b))A.push([c,d,-.8,.8,2,{t:.05}]);A.push([a,b,.88,2.4,[0,1,2][i%3],{t:.055}],[a,b,2.5,4.4,[1,0,3][i%3],{t:.055}]);}Q.push(...G.pls(F,A,{st:.21}));
  // 背びれ：角を丸めた低い板。左右2列（まん中は油圧の通り道）
  const k=Math.max(2,G.n(w*.36)),h=(x1-x0)/k;for(const s of[-1,1])for(let i=0;i<k;i++){const x=x0+h*i,y=w*.6,t=w*(.3-.08*i/k),z=s*w*.31;E.pl([[x+h*.08,y-.03],[x+h*.92,y-.03],[x+h*.86,y+t*.72],[x+h*.7,y+t],[x+h*.5,y+t*.96],[x+h*.2,y+t*.3]],z-.022,z+.022,cv[i%2?2:0],.018,.01);E.cbox(x+h*.1,y-.03,z-.05,x+h*.9,y+.012,z+.05,.006,CWC.G2);}
  for(const s of[-1,1])for(let i=0;i<k;i++){const S=E.side(s,w*.66);S.panel(-w*.12,w*.0,x0+h*(i+.2),x0+h*(i+.8),.02,cv[2],.008,.02);}
  arAge(P,Q,'#5a5c3c',R,3,1);},
 slat(G){const{P,E,w,cv,R,x0,x1}=G,z=w*.72,D=G.D,A=[];const xs=G.ends(),xe=[x0+.03,x1-.03].concat(xs.slice(2));G.hoop(xs,.56,.44,.56);const n=Math.max(2,G.n(w*.75)),m=(x1-x0)/n;
  for(const s of[-1,1]){// 縦の柱と、斜めに寝かせた平たい棒の列
    for(let i=0;i<=n;i++){const x=clamp(x0+m*i,x0+.03,x1-.03);E.cbox(x-.026,-w*.52,Math.min(s*(z-.045),s*z),x+.026,w*.58,Math.max(s*(z-.045),s*z),.007,cv[1]);for(const y of[.5,.02,-.44])A.push([[x,w*y,s*z],[0,0,s],.018,.014,CWC.S]);}
    for(const x of xs)for(const y of[.4,-.3])E.tube([x,w*y,s*w*.5],[x,w*y,s*(z-.02)],.026,CWC.G2,8);
    const k=Math.round(8*Math.sqrt(D));for(let i=0;i<k;i++){const y=w*(-.47+1.0*i/(k-1)),b=.022,c=.011;E.rings([x0,x1].map(x=>[[x,y-b,s*(z+.05)],[x,y-b+c,s*(z+.062)],[x,y+b,s*(z-.002)],[x,y+b-c,s*(z-.012)]]),[cv[0],cv[2],cv[0],cv[1]][i%4]);}
    for(const x of[x0+.0,x1-.03])E.cbox(x,-w*.53,Math.min(s*(z-.02),s*(z+.068)),x+.03,w*.59,Math.max(s*(z-.02),s*(z+.068)),.006,cv[2]);}
  // 背：左右の棚のように並ぶ棒
  for(const s of[-1,1])for(const q of G.D>1.2?[.3,.44,.58]:[.32,.52]){E.rings([x0,x1].map(x=>[[x,w*.59,s*w*q-.036],[x,w*.62,s*w*q-.036],[x,w*.665,s*w*q+.036],[x,w*.63,s*w*q+.036]]),cv[q>.4?0:2]);}for(const x of xe)for(const s of[-1,1])E.cbox(x-.036,w*.53,Math.min(s*w*.24,s*z),x+.036,w*.675,Math.max(s*w*.24,s*z),.006,cv[1]);
  // 板を1枚はめて直した所
  {const s=1,a=x0+m*(n>2?1:0)+.05;E.side(s,z+.05).panel(-w*.3,w*.12,a,a+m-.1,.02,mixHex(CWC.RU2,cv[0],.35),.006,.02);for(const y of[-w*.25,w*.07])for(const x of[a+.045,a+m-.145])A.push([[x,y,s*(z+.07)],[0,0,s],.02,.016,CWC.S]);}arRiv(P,A);},
 era(G){const{P,E,w,cv,R,x0,x1}=G,n=Math.max(1,G.n(w*.56/Math.sqrt(G.D))),m=(x1-x0)/n,A=[],q=.016;G.hoop(G.ends(),.56,.46,.56);
  for(const s of[-1,1]){for(const y of[.44,.06,-.36])E.cbox(x0-.01,w*y-.03,Math.min(s*w*.54,s*w*.6),x1+.01,w*y+.03,Math.max(s*w*.54,s*w*.6),.006,CWC.G2);const S=E.side(s,w*.595);
    // 両端の枠と下の受け棚：箱の列がここに載って見える
    for(const x of[x0-.02,x1-.012])E.cbox(x,-w*.5,Math.min(s*w*.5,s*w*.7),x+.032,w*.56,Math.max(s*w*.5,s*w*.7),.006,CWC.G);E.cbox(x0-.02,-w*.52,Math.min(s*w*.42,s*w*.74),x1+.02,-w*.47,Math.max(s*w*.42,s*w*.74),.006,CWC.G);
    // 箱を受ける縦の柱（上の台から下の箱のすそまで。抜けた所では受けが見える）
    for(let i=0;i<=n;i++){const x=clamp(x0+m*i,x0+.03,x1-.03);E.cbox(x-.035,-w*.47,Math.min(s*w*.5,s*w*.615),x+.035,w*.55,Math.max(s*w*.5,s*w*.615),.008,CWC.G2);}
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=x0+m*i+q,b=a+m-q*2,y1=w*(.52-.5*j),y0=y1-w*.47,o=.006*((i+j)%2),miss=(i===n-2&&j===1&&s>0&&n>3);if(miss){for(const e of[.2,.8])S.panel(y0+.05,y1-.05,a+(b-a)*e-.03,a+(b-a)*e+.03,.03,CWC.G,.006,.01);continue;}
      const c=cv[[0,1,2,0,3][(i*2+j+(s>0?1:0))%5]];S.panel(y0,y1,a,b,.1+o,c,.022,.02);S.panel(y0+.05,y1-.05,a+.05,b-.05,.012,shadeHex(c,1.08),.006,.012,.1+o);for(const e of[a+.028,b-.028])for(const y of[y0+.028,y1-.028])A.push([[e,y,s*(w*.595+.098+o)],[0,0,s],.013,.014,CWC.S]);}}
  for(const s of[-1,1]){E.cbox(x0,w*.54,Math.min(s*w*.2,s*w*.56),x1,w*.58,Math.max(s*w*.2,s*w*.56),.006,CWC.G);for(let i=0;i<n;i++){const a=x0+m*i+q,b=a+m-q*2;if(G.cut(a,b))continue;const z0=s*w*.06,z1=s*w*.55,c=cv[(i+(s>0?1:0))%3];E.cbox(a,w*.57,Math.min(z0,z1),b,w*.57+.085,Math.max(z0,z1),.02,c);for(const e of[a+.035,b-.035])for(const z of[.14,.46])A.push([[e,w*.57+.085,s*w*z],[0,1,0],.013,.014,CWC.S]);}}for(const s of[-1,1])for(let i=0;i<=n;i++){const x=clamp(x0+m*i,x0+.03,x1-.03);if(G.cut(x-.03,x+.03))continue;E.cbox(x-.028,w*.56,Math.min(s*w*.08,s*w*.6),x+.028,w*.57+.06,Math.max(s*w*.08,s*w*.6),.008,CWC.G2);}arRiv(P,A);},
 shield(G){const{P,E,w,cv,R,x0,x1}=G,A=[],a=x0-.02,b=x1+.02,k=Math.min(.16,(b-a)*.2);G.hoop(G.ends(),.56,.46,.56);
  for(const s of[-1,1]){const Z=(u,t)=>[Math.min(s*w*.68+s*u,s*w*.68+s*(u+t)),Math.max(s*w*.68+s*u,s*w*.68+s*(u+t))],O=[[a,-w*.5],[a+k,-w*.72],[b-k,-w*.72],[b,-w*.5],[b,w*.6],[b-k,w*.84],[a+k,w*.84],[a,w*.6]],z=Z(0,.055);
    E.pl(O,z[0],z[1],cv[s>0?0:1],.03,.016);
    // 重ねた厚い板（下と上で色ちがい）、ふちの当て木、のぞき窓
    const y=Z(.05,.045),m=a+(b-a)*(s>0?.56:.44);E.pl([[a+.06,-w*.5],[a+k+.03,-w*.63],[m-.015,-w*.63],[m-.015,w*.3],[a+.06,w*.3]],...y,cv[2],.02,.012);E.pl([[m+.015,-w*.63],[b-k-.03,-w*.63],[b-.06,-w*.5],[b-.06,w*.3],[m+.015,w*.3]],...y,cv[s>0?3:0],.02,.012);
    const S=E.side(s,w*.68+.055);S.panel(w*.4,w*.74,a+k,b-k,.03,cv[1],.01,.03);const c=(a+b)/2;S.panel(w*.5,w*.62,c-.14,c+.14,.045,CWC.G2,.01,.02);S.panel(w*.535,w*.585,c-.11,c+.11,.05,'#101112',.003,.008);S.bolts(w*.44,w*.7,a+k+.04,b-k-.04,.028,.17/G.D,.014,CWC.S);
    const T=E.side(s,w*.68+.095);T.bolts(-w*.56,w*.25,a+.11,m-.055,0,.19/G.D,.015,CWC.S);T.bolts(-w*.56,w*.25,m+.055,b-.11,0,.19/G.D,.015,CWC.S);T.handle(-w*.1,(a+m)/2,.16,0,1,CWC.K);if(b-k-m>.36){T.panel(-w*.44,-w*.12,m+.09,b-k-.08,.03,CWC.RU,.02,.01);T.bolts(-w*.4,-w*.16,m+.12,b-k-.11,.03,.16/G.D,.013,CWC.S);}T.panel(-w*.42,-w*.36,a+k+.06,m-.08,.022,CWC.OC,.006,.006);T.panel(w*.06,w*.2,a+.12,m-.09,.028,cv[1],.015,.01);
    // 盾を支える腕：枠から外へ
    for(const x of G.ends())for(const y of[.3,-.26]){E.cbox(x-.04,w*y-.035,Math.min(s*w*.42,s*w*.69),x+.04,w*y+.035,Math.max(s*w*.42,s*w*.69),.008,CWC.G2);}
    for(const x of G.ends()){E.cbox(x-.05,w*.55,Math.min(s*w*.2,s*w*.69),x+.05,w*.66,Math.max(s*w*.2,s*w*.69),.012,CWC.G2);E.tube([x,w*.8,s*w*.68],[x,w*.6,s*w*.26],.024,CWC.G3,7);E.cbox(x-.05,w*.7,Math.min(s*w*.62,s*w*.69),x+.05,w*.83,Math.max(s*w*.62,s*w*.69),.01,CWC.G2);E.tube([x,w*.6,s*w*.62],[x,w*.6,s*w*.3],.05,CWC.G,8);}}
  const F=G.box(.64,.5,.6),Q=G.pls(F,G.tops(x0,x1).map((q,i)=>[...q,-1.4,1.4,i?0:2]));arAge(P,Q,'#5a5c3c',R,3,0);},
 pipes(G){const{P,E,w,cv,R,x0,x1}=G,C=CWC,l=x1-x0,A=[];G.hoop(G.ends(),.56,.48,.57);const F=G.box(.6,.54,.62),Q=G.pls(F,[[x0,x0+l*.12,1.56,4.4,1],[x1-l*.12,x1,1.56,4.4,2],[x0+l*.12,x1-l*.12,3.62,4.4,0],[x0+l*.12,x1-l*.12,1.56,2.2,0]]);
  for(const s of[-1,1]){const S=E.side(s,w*.57),a=x0+l*.14,b=x1-l*.14,m=a+(b-a)*.62;S.grille(-w*.27,w*.24,a+.03,m-.03,Math.round(6*G.D),cv[1],{d:.045,f:.03,m:l>.8?1:0});
    // 圧力計の台と、ひねる栓
    S.panel(-w*.3,w*.27,m,b,.05,cv[2],.012,.03);const c=(m+b)/2;if(b-m>.16){S.tube([.04,w*.1,c],[.085,w*.1,c],.06,C.K,16);S.tube([.08,w*.1,c],[.09,w*.1,c],.05,'#b9b5a2',16);S.tube([.09,w*.1,c],[.094,w*.1+.034,c-.02],.006,'#7a2a1e',4);S.lathe([.05,-w*.14,c],'x',[[0,.018],[.05,.018],[.05,.05],[.068,.05]],mixHex('#7a2a1e',C.G2,.2),10);}
    // 背の太い管：左右に2本ずつ、管どめと継ぎ手
    for(const [z,y,r,c1] of[[.33,.655,.052,C.GR],[.53,.62,.044,C.CU]]){const zz=s*w*z,yy=w*y;E.path([[x0+.03,w*.5,zz],[x0+.05,yy,zz],[x0+.16,yy,zz],[(x0+x1)/2,yy,zz],[x1-.16,yy,zz],[x1-.05,yy,zz],[x1-.03,w*.5,zz]],r,c1,10,3);for(const t of[.3,.72]){const x=x0+l*t;E.tube([x-.035,yy,zz],[x+.035,yy,zz],r*1.3,C.G2,10);}}
    const n=Math.max(2,Math.round(l/.4));for(let i=0;i<n;i++){const x=x0+l*(i+.5)/n;E.cbox(x-.02,w*.5,Math.min(s*w*.22,s*w*.62),x+.02,w*.6,Math.max(s*w*.22,s*w*.62),.005,C.G);for(const z of[.33,.53])E.path([[x,w*.58,s*w*z-.065],[x,w*(z<.4?.76:.71),s*w*z-.04],[x,w*(z<.4?.76:.71),s*w*z+.04],[x,w*.58,s*w*z+.065]],.012,C.S,5,2);}}
  arAge(P,Q,'#5a5c3c',R,2,0);},
 spikes(G){const{P,E,w,x0,x1}=G,R=G.R,l=x1-x0,c0=G.cv,cv=[mixHex('#6a3a22','#5a5c3c',.25),c0[0],mixHex(CWC.GR,'#5a5c3c',.3),mixHex('#7c4630','#4a4a40',.3)],F=G.box(.63,.54,.62),n=Math.max(2,G.n(w*.62)),m=l/n,A=[],RV=[],Q=[];G.hoop(G.ends(),.56,.46,.56);
  for(let i=0;i<n;i++){const a=x0+m*i,b=a+m,o=(R()-.5)*.12*m;for(const [c,d] of G.tops(a,b))A.push([c,d,-1.44,1.44,(i+1)%4,{x:.012*(i%2),t:.05}]);A.push([a+(i?o:0),b+.02,1.54,2.9+R()*.3,[0,3,1,2][i%4],{x:.012*(i%2),t:.05}],[a,b,3.05,4.4,[1,0,2,3][(i+1)%4],{x:.014*((i+1)%2),t:.05}]);}
  for(const q of A)Q.push(...arPlates(P,F,[q],cv,R,G.D,{st:.16,r:.015}));arAge(P,Q,'#5a4a38',R,3,2);
  // 鍛えた太い鋲（根元に座金）
  const sp=(p,d,h)=>{const K=E.sub(q=>d?[p[0]+q[1],p[1]+q[2],p[2]+d*q[0]]:[p[0]+q[1],p[1]+q[0],p[2]+q[2]]);K.lathe([0,0,0],'x',[[-.02,.062],[.018,.062],[.026,.05],[.026,.04],[h*.5,.027],[h,.004]],i=>i<3?CWC.G2:i===5?CWC.S2:CWC.G3,8,1);};
  for(let i=0;i<n;i++){const x=x0+m*(i+.5);for(const s of[-1,1]){if(!G.cut(x-.05,x+.05))sp([x,w*.63,s*w*.36],0,.19);sp([x+m*.2*(i%2?1:-1),w*.12,s*w*.62],s,.17);if(G.D>1)sp([x-m*.2*(i%2?1:-1),-w*.24,s*w*.62],s,.13);}}},
 carapace(G){const{P,E,w,cv,R,x0,x1}=G,n=Math.max(2,G.n(w*.6)),m=(x1-x0)/n,Q=[];G.hoop(G.ends(),.54,.3,.54);
  for(let i=0;i<n;i++){const k=1.02-.07*i/n,a=x0+m*i,b=Math.min(x1+.03,a+m*1.16),F=cwSurf(arSec([[a,w*.6*k,w*.5,w*.6*k],[a+m*.4,w*.69*k,w*.54,w*.69*k],[a+m*.8,w*.72*k,w*.56,w*.72*k],[b,w*.7*k,w*.54,w*.7*k]]),ARR),A=[];
    if(G.cut(a,b))A.push([a,b,1.5,5.2,i%3,{t:.05}]);else A.push([a,b,-3.1,3.1,i%3,{t:.05}],[a,b,3.2,5.2,[1,2,0][i%3],{t:.05}]);A.push([b-m*.24,b-m*.02,G.cut(a,b)?1.5:-3.05,G.cut(a,b)?5.1:3.05,2,{x:.022,t:.035,nr:1}]);if(!G.cut(a,b))A.push([b-m*.24,b-m*.02,3.26,5.1,1,{x:.022,t:.035,nr:1}]);Q.push(...arPlates(P,F,A,cv,R,G.D,{st:.21}));
    arPlates(P,F,[[a+.01,b-.01,2.8,3.5,0,{x:-.03,t:.02,nr:1}]],[CWC.D],R,G.D);
    // 甲羅のいぼ：丸い頭の太い鋲
    const B=[];for(const [u,j,r] of[[.4,2.3,.04],[.55,3.9,.032],[.3,4.6,.026],[.62,1.75,.03]])for(const jj of[j,16-j]){B.push([F.p(u,jj,0),F.nr(u,jj),r*1.4,.01,CWC.G2,10],[F.p(u,jj,.008),F.nr(u,jj),r,r*.62,mixHex(cv[2],CWC.S,.3),10]);}arRiv(P,B);
    // ふちの下へ出る丸い爪先のような板
    for(const s of[-1,1]){const x=a+m*.5;E.pl([[x-m*.3,w*.0],[x+m*.3,w*.0],[x+m*.3,-w*.2],[x+m*.2,-w*.42],[x-m*.12,-w*.42],[x-m*.3,-w*.2]],Math.min(s*w*.57,s*w*.63),Math.max(s*w*.57,s*w*.63),cv[1],.03,.01);E.tube([x-m*.24,-w*.17,s*w*.63],[x+m*.24,-w*.17,s*w*.63],.03,CWC.G2,8);arRiv(P,[[[x-m*.14,-w*.07,s*w*.63],[0,0,s],.02,.016,CWC.S],[[x+m*.14,-w*.07,s*w*.63],[0,0,s],.02,.016,CWC.S]]);}}
  arAge(P,Q,'#5a5c3c',R,2,0);},
 hex(G){const{P,E,w,cv,R,x0,x1}=G,F=G.box(.6,.54,.6),l=x1-x0;G.hoop(G.ends(),.55,.46,.55);arPlates(P,F,[[x0,x1,1.56,4.4,0,{t:.03,nr:1}]].concat(G.tops(x0,x1).map(q=>[...q,-1.44,1.44,0,{t:.03,nr:1}])),[CWC.D],R,G.D);
  const r=w*.142/Math.sqrt(G.D),px=r*1.62,py=r*1.87,f=[],A=[],tile=(M,c,h)=>{const p=(q,k,t)=>{const a=q*Math.PI/3;return M(t,Math.sin(a)*r*k,Math.cos(a)*r*k);},o=M(-.05,0,0);for(let q=0;q<6;q++)f.push(polyFace([p(q,.93,-.01),p(q+1,.93,-.01),p(q+1,.93,h*.7),p(q,.93,h*.7)],shadeHex(c,.72),o),polyFace([p(q,.93,h*.7),p(q+1,.93,h*.7),p(q+1,.78,h),p(q,.78,h)],shadeHex(c,1.14),o));f.push(polyFace([0,1,2,3,4,5].map(q=>p(q,.78,h)),c,o));};
  const nx=Math.max(1,Math.floor((l-r*.4)/px)),sx=x0+(l-(nx-1)*px)/2,pc=()=>{const q=R();return q<.03?null:q<.09?cv[3]:q<.4?cv[1]:q<.7?cv[2]:cv[0];};
  for(const s of[-1,1]){const ny=Math.floor(w*.94/py);for(let i=0;i<nx;i++)for(let j=0;j<ny+(i%2?-1:0);j++){const y=w*.44-r*.9-j*py-(i%2?py/2:0),x=sx+i*px,c=pc();if(!c)continue;tile((t,u,v)=>[x+v,y+u,s*(w*.6+t)],c,.05+.014*R());A.push([[x,y,s*(w*.6+(c?.05:.0))],[0,0,s],r*.2,c?.012:.03,CWC.S]);}
    for(let i=0;i<nx;i++){const x=sx+i*px;if(G.cut(x-r,x+r))continue;const c=pc();if(c)tile((t,u,v)=>[x+v,w*.6+t,s*(w*.3)+u+(i%2?-r*.45:r*.35)],c,.05);}}
  const p=partOf(f);p.dirt=1;P.push(p);arRiv(P,A);
  // ふちの止め枠
  for(const s of[-1,1])for(const y of[.5,-.46])E.cbox(x0-.01,w*y-.022,Math.min(s*w*.5,s*w*.66),x1+.01,w*y+.022,Math.max(s*w*.5,s*w*.66),.008,CWC.G2);},
 chain(G){const{P,E,w,cv,R,x0,x1}=G,F=G.box(.64,.4,.62),l=x1-x0;G.hoop(G.ends(),.58,.36,.57);const Q=G.pls(F,G.tops(x0,x1).map((q,i)=>[...q,-1.44,1.44,i?2:0]).concat([[x0,x1,1.54,2.36,1]]));arAge(P,Q,'#5a5c3c',R,3,1);
  // vt＝縦に立つ節（脚のすねと足先）：鎖は節の先（下）へ垂らす
  const V=G.vt,ln=V?w*.78:l,f=[],n=Math.max(2,Math.round(ln/(w*.27)*Math.sqrt(G.D))),lk=.142/Math.sqrt(G.D),rg=.019,A=[],mp=V?v=>[x0+w*.36-v[1],w*.36-(v[0]-x0),v[2]]:v=>v;const kL=V?Math.max(2,Math.floor((l-.08)/(lk*.98))):0;
  // 鎖の環：8角の輪を、たがいに直角に
  const link=(x,y,z,s,e)=>{const h=lk*.68,b=lk*.36,O=[[0,1],[.72,.62],[1,.2],[1,-.2],[.72,-.62],[0,-1],[-.72,-.62],[-1,-.2],[-1,.2],[-.72,.62]].map(q=>[q[0]*b,q[1]*h]),pt=(q,k,t)=>{const u=q[0]*k,v=y+q[1]*k;return mp(e?[x+t,v,z+s*u]:[x+u,v,z+s*t]);};
    for(let i=0;i<O.length;i++){const p=O[i],q=O[(i+1)%O.length],m=pt([(p[0]+q[0])/2,(p[1]+q[1])/2],1,0),k0=1-rg/b,k1=1+rg/b*.6;for(const [a,b2] of[[[k1,0],[1,rg]],[[1,rg],[k0,0]],[[k0,0],[1,-rg]],[[1,-rg],[k1,0]]])f.push(polyFace([pt(p,a[0],a[1]),pt(q,a[0],a[1]),pt(q,b2[0],b2[1]),pt(p,b2[0],b2[1])],i%5===0?CWC.S:CWC.G3,m));}};
  for(const s of[-1,1]){const z=w*.655,L1=[],E1=V?arMk(L1):E;E1.tube([x0-.02,w*.33,s*z],[x0+ln+.02,w*.33,s*z],.02,CWC.G2,8);if(!V)for(const x of G.ends())E.cbox(x-.03,w*.29,Math.min(s*w*.5,s*(z+.02)),x+.03,w*.37,Math.max(s*w*.5,s*(z+.02)),.006,CWC.G2);
    for(let i=0;i<n;i++){const x=x0+ln*(i+.5)/n,k=V?kL-(i%2):4+(i%2);let y=w*.33-lk*.4;for(let j=0;j<k;j++){link(x,y,s*z,s,(j+i)%2);y-=lk*.98;}
      // 先のおもり
      E1.lathe([x,y-lk*.55,s*z],'y',[[0,.018],[.02,.034],[.075,.034],[.1,.016]],CWC.G2,8);E1.tube([x,y+lk*.3,s*z],[x,y-lk*.05,s*z],.012,CWC.G2,5);}
    // 鎖を横につなぐ針金
    for(const y of V?[.04,(.36*w-l*.62)/w]:[.04,-.3])E1.tube([x0+ln*.5/n,w*y,s*z],[x0+ln-ln*.5/n,w*y,s*z],.009,CWC.S,5);
    if(V){for(const y of[.1,w*.68])E1.cbox(x0+y-.03,w*.29,Math.min(s*w*.4,s*(z+.02)),x0+y+.03,w*.37,Math.max(s*w*.4,s*(z+.02)),.006,CWC.G2);for(const p of L1)P.push(lgMv([p],mp)[0]);}}
  const p=partOf(f);p.dirt=1;P.push(p);},
 cloth(G){const{P,E,w,R,x0,x1}=G,l=x1-x0,cl=['#8f7f5c','#84744f','#978867'];G.hoop(G.ends(),.52,.34,.52);const F=G.box(.66,.58,.64,ARR),nu=Math.max(8,Math.round(l/.075)),sm=l/w<.75,st=sm?[.5]:l/w<1.15?[.2,.8]:[.16,.5,.84],jm=5.5,nj=22,f=[];
  // しわの寄った布：帯の所でしまり、間でふくらむ。すそは波打つ
  const ph=[R()*6,R()*6,R()*6],hs=(u,s)=>jm-.35+.45*Math.sin(u*l*7+ph[s>0?0:1])+.25*Math.sin(u*l*17+ph[2]),off=(u,q)=>{const a=Math.min(...st.map(t=>Math.abs(u-t)*l));return .012+.05*Math.min(1,a/.16)+.018*Math.sin(u*l*16+q*2.6+ph[0])*Math.min(1,a/.1)+.012*Math.sin(q*3.1+u*l*5)+(Math.abs(q)>.8?(Math.abs(q)-.8)*.25*(1+Math.sin(u*l*15)):0);};
  const cu=u=>G.g&&(x0+l*u)>G.g[0]-.03&&(x0+l*u)<G.g[1]+.03,V=[];for(let i=0;i<=nu;i++){const u=i/nu;V.push([...Array(nj+1)].map((_,j)=>{const q=-1+2*j/nj,jj=q*hs(u,q);return[F.p(u,jj,off(u,q)),F.p(u,jj,off(u,q)-.02)];}));}
  for(let i=0;i<nu;i++)for(let j=0;j<nj;j++){const u=(i+.5)/nu;if(cu(u)&&Math.abs(-1+2*(j+.5)/nj)<.3)continue;const c=shadeHex(cl[0],.95+.05*Math.sin(i*.9+j*.35)+.03*Math.sin(j*1.7)),o=F.c(u),A=[V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]];f.push(polyFace(A.map(v=>v[0]),c,o));f.push(polyFace(A.map(v=>v[1]),shadeHex(c,.6),cwV.a(A[0][0],cwV.s(A[0][0],o),1)));if(j===0||j===nj-1){const k=j?[A[3],A[2]]:[A[0],A[1]];f.push(polyFace([k[0][0],k[1][0],k[1][1],k[0][1]],shadeHex(c,.8),F.p(u,0)));}if(i===0||i===nu-1){const k=i?[A[1],A[2]]:[A[0],A[3]];f.push(polyFace([k[0][0],k[1][0],k[1][1],k[0][1]],shadeHex(c,.85),F.c(.5)));}}
  const p=partOf(f);p.dirt=1.1;P.push(p);
  // 革の帯・留め金・なわ・つぎ当て
  for(const u of st){const A=[],uu=.032/l;for(const s of[-1,1]){const j0=cu(u)?2:0;for(let k=0;k<8;k++){const a=j0+(5.2-j0)*k/8,b=j0+(5.2-j0)*(k+1)/8,g=j=>s>0?j:16-j,q=[[u-uu,a],[u+uu,a],[u+uu,b],[u-uu,b]],of=(x,j)=>off(x,s*j/hs(x,s)),t=q.map(([x,j])=>F.p(x,g(j),of(x,j)+.022)),d=q.map(([x,j])=>F.p(x,g(j),of(x,j)-.012));A.push(polyFace(t,'#443526',F.c(u)),polyFace([t[0],t[3],d[3],d[0]],'#33281d',F.c(u+.1)),polyFace([t[1],t[2],d[2],d[1]],'#33281d',F.c(u-.1)));}
      const n=F.p(u,s>0?3.6:12.4,off(u,s*3.6/hs(u,s))+.012),q=E.side(s,Math.abs(n[2]));q.panel(n[1]-.045,n[1]+.045,n[0]-.052,n[0]+.052,.018,CWC.OC,.005,.012);q.panel(n[1]-.022,n[1]+.022,n[0]-.028,n[0]+.028,.024,'#33281d',.003,.006);
      const e=F.p(u,s>0?5.1:10.9,.02);E.tube([e[0],e[1]+.02,e[2]],[e[0],-w*.3,s*w*.24],.016,'#6a5a40',5);}const b=partOf(A);b.dirt=1;P.push(b);}
  for(const s of[-1,1]){const A=[],n=Math.max(4,Math.round(l/.13));for(let i=0;i<=n;i++){const u=.03+.94*i/n,j=i%2?4.55:4.3;A.push(F.p(u,s>0?j:16-j,off(u,s*j/hs(u,s))+.004));}E.path(A,.007,'#6e6042',4,1);}
  {const A=[];if(!sm)for(const [u,j,k] of[[.33,3.2,0],[.67,12.6,1]]){const q=[[-1,-.8],[.9,-1],[1,.9],[-.85,1]].map(([a,b])=>F.p(u+a*.075/l,j+b*.62,off(u+a*.075/l,(j>8?j+b*.62-16:j+b*.62)/hs(u,j>8?-1:1))+.012));A.push(polyFace(q,k?'#6f6a4c':'#7a5a3e',F.c(u)));}if(A.length){const b=partOf(A);b.dirt=1;P.push(b);}}},
 double(G){const{P,E,w,cv,R,x0,x1}=G,pf=[[0,.42],[.04,.66],[.44,1],[.56,1],[.96,.66],[1,.42]],I=G.box(.6,.5,.58),F=G.box(.7,.62,.82,pf),n=Math.max(1,G.n(w*1.3)),m=(x1-x0)/n,A=[],Q=[];G.hoop(G.ends(),.55,.44,.54);
  arPlates(P,I,[[x0,x1,1.6,4.4,0,{t:.03,nr:1}]],[CWC.G],R,G.D);for(let i=0;i<n;i++){const a=x0+m*i,b=a+m;A.push([a,b,1.54,2.46,[0,2][i%2],{t:.06}],[a,b,2.54,3.46,1,{t:.06,nr:1}],[a,b,3.54,4.46,[2,0,3][i%3],{t:.06}]);for(const [c,d] of G.tops(a,b))A.push([c,d,-1.44,1.44,1,{t:.05}]);}Q.push(...G.pls(F,A,{st:.21,r:.017}));
  // 2枚の間の太い間隔ボルト（端から見える）と、上の細い黄色の線
  const k=Math.max(2,Math.round((x1-x0)/.32)),B=[];for(let i=0;i<=k;i++){const x=clamp(x0+(x1-x0)*i/k,x0+.05,x1-.05);for(const s of[-1,1])for(const [y,z] of[[.4,.62],[0,.8],[-.36,.62]]){E.tube([x,w*y,s*w*.5],[x,w*y*1.05,s*w*z*.98],.024,CWC.G2,8);if(y)continue;B.push([[x,w*y,s*w*.82],[0,0,s],.026,.02,CWC.S2]);}}arRiv(P,B);
  arPlates(P,F,[[x0+.05,x1-.05,1.58,1.7,0,{x:.008,t:.012,nr:1}]],[CWC.OC],R,G.D);arAge(P,Q,'#5a5c3c',R,3,1);}});
/* ==== 袖だけの装甲8種類（SLV と同じ名前。L＝長さ、r＝筒の半径）。形は r＝.31 で組んで合わせる ==== */
const arSlv={};
function armSlvP(P,k,L,r){const f=r/.31,L0=[],E=arMk(L0),sd=Object.keys(arSlv).indexOf(k)*3+1,cv=arCol('#5a5c3c',sd),R=cwRnd(sd*11+5);arSlv[k](L0,E,L/f,.31,cv,R,clamp(.78+.29*f,.85,1.5));P.push(...clawScale(L0,f));}
const arRd=(a,b,r0,r1)=>cwSurf(arSec([[a,r0,r0,r0],[b,r1==null?r0:r1,r1==null?r0:r1,r1==null?r0:r1]]),ARR);
Object.assign(arSlv,{
 sv_ring(P,E,L,r,cv,R,D){const n=Math.max(2,Math.round(L/(r*.95))),g=L/n,Q=[];E.lathe([0,0,0],'x',[[0,r*.98],[L,r*.98]],CWC.D,18);
  for(let i=0;i<n;i++){const x=i*g,F=cwSurf(arSec([[x,r*1.1,r*1.1,r*1.1],[x+g*.4,r*1.22,r*1.22,r*1.22],[x+g*.76,r*1.18,r*1.18,r*1.18]].concat([[x+g*.8,r*1.12,r*1.12,r*1.12]])),ARR);Q.push(...arPlates(P,F,[[x+g*.03,x+g*.79,-3.7,3.7,i%2?0:2,{t:.05}],[x+g*.03,x+g*.79,4.3,11.7,i%2?1:0,{t:.05}]],cv,R,D,{st:.18}));
    // 2つに割れた輪の合わせ目：つばとボルト
    for(const s of[-1,1]){E.cbox(x+g*.1,-.035,Math.min(s*r*1.0,s*r*1.3),x+g*.72,.035,Math.max(s*r*1.0,s*r*1.3),.01,CWC.G2);for(const t of[.24,.58])E.tube([x+g*t,-.055,s*r*1.24],[x+g*t,.055,s*r*1.24],.018,CWC.S,6);}
    E.lathe([x+g*.8,0,0],'x',[[0,r*1.02],[.006,r*1.26],[g*.13,r*1.26],[g*.15,r*1.02]],cv[1],20);}arAge(P,Q,'#5a5c3c',R,2,0);},
 sv_scale(P,E,L,r,cv,R,D){const n=Math.max(2,Math.round(L/(r*.72)*Math.sqrt(D))),g=L/n,m=8,RV=[];E.lathe([0,0,0],'x',[[0,r*1.04],[L,r*1.04]],CWC.D,16);for(let i=n-1;i>=0;i--){const b=Math.min(L+.01,i*g+g*1.42),F=arRd(i*g,b,r*1.08,r*1.27);for(let k=0;k<m;k++){const j=k*2+(i%2?1:0),q=cwPlate(P,F,0,1,j-.96,j+.96,cv[[0,2,1,0,0,2,3,1][(i*3+k)%8]],R,{t:.03,ch:.07,g:.004});for(const e of[-.45,.45])RV.push([F.p(.3,j+e,0),F.nr(.3,j+e),.014,.012,CWC.S]);}}arRiv(P,RV);
  E.lathe([-.0,0,0],'x',[[0,r*1.02],[.0,r*1.17],[.045,r*1.17],[.05,r*1.05]],CWC.G2,18);},
 sv_fin(P,E,L,r,cv,R,D){const F=arRd(0,L,r*1.14),n=Math.max(1,Math.round(L/(r*1.5))),A=[],m=L/n;E.lathe([0,0,0],'x',[[0,r*1.0],[L,r*1.0]],CWC.D,16);for(let i=0;i<n;i++)A.push([m*i,m*i+m,-2.9,2.9,i%2?0:2,{t:.05}],[m*i,m*i+m,5.6,10.4,1,{t:.05}]);const Q=arPlates(P,F,A,cv,R,D);arAge(P,Q,'#5a5c3c',R,2,0);
  const k=Math.max(2,Math.round(L/(r*.72))),g=L/k;for(let i=0;i<k;i++){const x=i*g,y=r*1.1,h=r*(.62-.2*i/k);E.pl([[x+g*.06,y-.03],[x+g*.94,y-.03],[x+g*.88,y+h*.72],[x+g*.7,y+h],[x+g*.5,y+h*.95],[x+g*.18,y+h*.3]],-.032,.032,cv[i%2?2:0],.02,.012);E.cbox(x+g*.08,y-.02,-.07,x+g*.92,y+.024,.07,.008,CWC.G2);for(const s of[-1,1])arRiv(P,[[[x+g*.66,y+h*.6,s*.032],[0,0,s],.024,.012,CWC.G2,8]]);}
  for(const s of[-1,1]){const S=arSec([[L*.03,r*.42,r*.42,r*1.42],[L*.97,r*.46,r*.46,r*1.48]]),q=r*1.36;E.pl([[L*.03,-r*.42],[L*.97,-r*.5],[L*.97,r*.4],[L*.86,r*.5],[L*.1,r*.42],[L*.03,r*.32]],Math.min(s*q,s*(q+.05)),Math.max(s*q,s*(q+.05)),cv[2],.02,.014);E.side(s,q+.05).bolts(-r*.3,r*.28,L*.1,L*.88,0,.18/D,.014,CWC.S);for(const x of[L*.2,L*.8])for(const y of[-.24,.2])E.tube([x,r*y,s*r*.9],[x,r*y,s*(q+.01)],.035,CWC.G2,8);}},
 sv_cage(P,E,L,r,cv,R,D){const n=Math.max(2,Math.round(L/(r*1.1))),m=8;E.lathe([0,0,0],'x',[[0,r*1.02],[L,r*1.02]],CWC.D,16);for(const s of[-1,1])for(const [y,q,c] of[[.12,.03,CWC.CU],[-.1,.024,CWC.K]])E.tube([0,y,s*r*1.02],[L,y,s*r*1.02],q,c,7);
  for(let k=0;k<m;k++){const a=(k+.5)/m*TAU,c=Math.cos(a),s=Math.sin(a);E.path([[.0,c*r*1.12,s*r*1.12],[.05,c*r*1.42,s*r*1.42],[L*.5,c*r*1.45,s*r*1.45],[L-.05,c*r*1.42,s*r*1.42],[L,c*r*1.12,s*r*1.12]],.024,k%2?cv[2]:CWC.G3,7,3);}
  for(let i=0;i<=n;i++){const x=clamp(L*i/n,.045,L-.045),e=i===0||i===n;E.lathe([x-.035,0,0],'x',[[0,r*1.0],[0,r*(e?1.24:1.12)],[.07,r*(e?1.24:1.12)],[.07,r*1.0]],e?CWC.OC:CWC.G2,18);const A=[];for(let k=0;k<=16;k++){const a=k/16*TAU;A.push([x,Math.cos(a)*r*1.43,Math.sin(a)*r*1.43]);}E.path(A,.021,e?CWC.OC:cv[0],6,1);for(let k=0;k<4;k++){const a=(k+.5)/4*TAU+.39;E.tube([x,Math.cos(a)*r*1.05,Math.sin(a)*r*1.05],[x,Math.cos(a)*r*1.44,Math.sin(a)*r*1.44],.026,CWC.G2,7);}if(e)arRing(P,x+(i?.035:-.035),r*1.16,8,.014,.012,CWC.S,i?1:-1);}},
 sv_hex(P,E,L,r,cv,R,D){const nut=(x,l,k,c)=>{E.lathe([x,0,0],'x',[[0,r*k*.9],[.02,r*k],[l-.02,r*k],[l,r*k*.9]],c,6,1);E.lathe([x-.012,0,0],'x',[[0,r*k*.78],[l+.024,r*k*.78]],CWC.G2,20);};E.lathe([0,0,0],'x',[[0,r*1.16],[L,r*1.16]],(i)=>cv[0],6,1);const l=Math.min(r*.46,L*.24);
  // ねじの山が見える筒と、大きな六角ナット
  const a=l,b=L-l,n=Math.max(2,Math.round((b-a)/.05));if(b-a>.1){const pr=[];for(let i=0;i<n;i++){const x=(b-a)*i/n,h=(b-a)/n;pr.push([x,r*1.05],[x+h*.5,r*1.13]);}pr.push([b-a,r*1.05]);const t=(b-a)*.3;E.lathe([a,0,0],'x',pr.filter(q=>q[0]<=t+.01),CWC.G3,18);}
  nut(0,l,1.42,cv[1]);nut(L-l,l,1.42,cv[2]);if(L>r*2)nut(L*.5-l*.4,l*.8,1.36,cv[3]);
  const A=[];for(let k=0;k<6;k++){const t=k/6*TAU+Math.PI/6,N=[0,Math.cos(t),Math.sin(t)],q=r*1.42*.866;for(const x of[l*.5,L-l*.5])A.push([[x,N[1]*q,N[2]*q],N,.034,.022,CWC.S,6],[[x,N[1]*(q-.002),N[2]*(q-.002)],N,.05,.008,CWC.G2,10]);for(let x=l+.09;x<L-l-.05;x+=.19/D){if(L>r*2&&Math.abs(x-L*.5)<l*.5)continue;A.push([[x,N[1]*r*1.005,N[2]*r*1.005],N,.015,.012,CWC.S]);}}arRiv(P,A);},
 sv_hyd(P,E,L,r,cv,R,D){const F=arRd(0,L,r*1.24),n=Math.max(1,Math.round(L/(r*1.6))),A=[];E.lathe([0,0,0],'x',[[0,r*1.0],[L,r*1.0]],CWC.D,16);for(let i=0;i<n;i++)A.push([L*i/n,L*(i+1)/n,-3.4,3.4,i%2?1:0,{t:.07}]);A.push([.02,L-.02,-.9,.9,2,{x:.03,t:.04}]);const Q=arPlates(P,F,A,cv,R,D);arAge(P,Q,'#5a5c3c',R,3,1);
  for(const x of[.05,L-.05]){E.lathe([x-.035,0,0],'x',[[0,r*1.0],[0,r*1.12],[.07,r*1.12],[.07,r*1.0]],CWC.G2,18);for(const s of[-1,1])E.cbox(x-.035,-r*.72,Math.min(s*r*.7,s*r*1.3),x+.035,-r*.3,Math.max(s*r*.7,s*r*1.3),.01,CWC.G2);}
  for(const s of[-1,1])E.cyl([.05,-r*.52,s*r*1.18],[L-.05,-r*.52,s*r*1.18],r*.2,{f:.58,c:CWC.OC});for(const [z,c] of[[0,CWC.CU],[.14,CWC.K]])E.tube([.0,-r*1.06,z],[L,-r*1.06,z],.028,c,7);for(const x of[L*.3,L*.7])E.cbox(x-.02,-r*1.18,-.06,x+.02,-r*.9,.2,.006,CWC.G2);},
 sv_cuff(P,E,L,r,cv,R,D){const F=cwSurf(arSec([[0,r*1.16],[L*.3,r*1.2],[L*.62,r*1.25],[L*.84,r*1.33],[L,r*1.42]].map(q=>[q[0],q[1],q[1],q[1]])),ARR),A=[];E.lathe([0,0,0],'x',[[0,r*1.0],[L*.6,r*1.04],[L*.95,r*1.2]],CWC.D,18);for(let k=0;k<4;k++)A.push([0,L*.36,k*4-1.92,k*4+1.92,k%2?1:0,{t:.05}]);for(let k=0;k<8;k++)A.push([L*.39,L*.985,k*2-.9,k*2+.9,[0,2,0,1,0,2,3,1][k],{t:.05}]);
  const RV=[],Q=[];for(const [a,b,j0,j1,k,o] of A){const q=cwPlate(P,F,arU(F.S,a),arU(F.S,b),j0,j1,cv[k],R,Object.assign({ch:.03},o));cwEdge(RV,q,.14/D,.013,CWC.S);Q.push(q);}arRiv(P,RV);arAge(P,Q,'#5a5c3c',R,2,0);
  // 広がったふちの丸い縁金と、しめる革帯
  {const B=[];for(let k=0;k<=24;k++){const a=k/24*TAU;B.push([L,Math.cos(a)*r*1.4,Math.sin(a)*r*1.4]);}E.path(B,.028,CWC.G3,7,1);}E.lathe([L*.37-.035,0,0],'x',[[0,r*1.1],[0,r*1.27],[.07,r*1.29],[.07,r*1.1]],'#46382a',22);for(const s of[-1,1])E.side(s,r*1.27).panel(-.05,.05,L*.37-.055,L*.37+.055,.022,CWC.OC,.006,.014);},
 sv_wrap(P,E,L,r,cv,R,D){const n=Math.max(3,Math.round(L/(r*.46))),g=L/n,cl=['#8f7f5c','#7f7050','#998a68','#86775a'];E.lathe([0,0,0],'x',[[0,r*1.03],[L,r*1.03]],'#6a5c42',16);
  // 布：少し斜めに、重ねて巻く
  for(let i=0;i<n;i++){const m=20,f=[],c=cl[(i*3)%4],q=g*.36*(i%2?1:.8),pt=(x,k,a)=>[clamp(x+Math.cos(a+1)*q,0,L),Math.cos(a)*r*k*(1+.012*Math.sin(a*5+i*2)),Math.sin(a)*r*k*(1+.012*Math.cos(a*4+i))],x=i*g+g*.1,pr=[[x,1.05],[x+g*.16,1.15],[x+g*.6,1.185],[x+g*1.02,1.17],[x+g*1.06,1.06]];for(let k=0;k<m;k++){const a=k/m*TAU,b=(k+1)/m*TAU;for(let j=0;j<4;j++)f.push(polyFace([pt(...pr[j],a),pt(...pr[j],b),pt(...pr[j+1],b),pt(...pr[j+1],a)],shadeHex(c,j===3?.7:j===0?.88:1-.03*Math.sin(k*1.1+i)),[pr[j][0]+(j===3?-.05:j===0?.05:0),0,0].map((v,z)=>z?pt(...pr[j],(a+b)/2)[z]*.8:v)));}const p=partOf(f);p.dirt=1.1;P.push(p);}
  // 革の帯と留め金・垂れた端・なわ
  const k=Math.max(2,Math.round(L/(r*1.3)));for(let i=0;i<k;i++){const x=L*(i+.5)/k;E.lathe([x-.035,0,0],'x',[[0,r*1.1],[.004,r*1.23],[.066,r*1.23],[.07,r*1.1]],'#443526',20);for(const s of[-1,1])E.side(s,r*1.22).panel(-.055,.055,x-.056,x+.056,.022,CWC.OC,.006,.014);const Z=r*1.23;E.rings([[[x-.026,-.03,Z],[x+.026,-.03,Z],[x+.026,-.03,Z+.012],[x-.026,-.03,Z+.012]],[[x-.02,-.16,Z*.99],[x+.03,-.16,Z*.99],[x+.03,-.16,Z*.99+.012],[x-.02,-.16,Z*.99+.012]]],'#4e3e2c');}
  {const A=[];for(let i=0;i<=30;i++){const t=i/30,a=t*TAU*1.5;A.push([L*(.08+.84*t),Math.cos(a)*r*1.21,Math.sin(a)*r*1.21]);}E.path(A,.012,'#b09a6a',5,1);}}});
