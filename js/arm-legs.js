'use strict';
/* ==== 脚の作り込み（作者の指示 2026-12-23「脚のパーツと装甲の同じくブラッシュアップ。腕のときの部品が使えるなら流用していい」） ====
   脚の節6種類・関節・付け根の台（横・下）・首・箱桁・足先・つま先15種類・二足4種類・脚の装甲13種類の形。腕の道具（arm-std.js の ar〜）をそのまま使う。
   名前・選び方・節の長さ・関節の場所・足の高さは前と同じ（保存した車両はそのまま新しい形になる）。絵から作った脚（円盤・箱の太もも・とげ殻など）の節と足はそのまま。
   節の中の座標は、太さ w が .62 になる大きさで組み、最後に大きくする。車両の組み立てで使うので start.js の前に読む */
const LGW=.62;let LEGSTD=true;// false にすると前の形で描く（見くらべと重さの測定用）
const legNew=()=>LEGSTD;
const lgMv=(L,fn)=>{for(const p of L){for(const f of p.faces){f.v=f.v.map(fn);f.fc=fn(f.fc);}[p.cx,p.cy,p.cz]=fn([p.cx,p.cy,p.cz]);}return L;};
// 軽い形：d より小さな部品（遠くでは点にしか見えない）を省く
const lgLite=(P,d)=>P.filter(p=>{let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const f of p.faces)for(const v of f.v)for(let q=0;q<3;q++){a[q]=Math.min(a[q],v[q]);b[q]=Math.max(b[q],v[q]);}return p.em||Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>d;});
// 実寸の太さに合う細かさ（腕の sz にあたる）
const lgLv=u=>u<.8?1:u<1.2?2:u<1.75?3:u<2.6?4:5;
/* 節：i＝0 太もも・1 すね・2 足先。短い節は、形がつぶれない長さで組んでから縮める */
function legSegP(P,st,len,w,col,i,o){o=o||{};if(!ARSEG[st])st='armor';const u=w/LGW,sz=lgLv(u),W=LGW,L0=len/u,L=Math.max(L0,W*(i===2?1.45:1.75)),k=L0/L,l=[],E=arMk(l),D=clamp(.74+.22*u,.85,1.3),sd={armor:3,shell:5,frame:8,girder:12,tele:17,twin:22}[st]+i*2,cv=arCol(col,sd),R=cwRnd(sd*13+sz+7);
  ARSEG[st](l,E,L,W,D,cv,R,col,sz);arEnds(l,E,L,W,D,i,cv,st,{nl:1});arBig(l,E,L,W,Math.min(u,3.4),i||!o.up?Math.min(sz,4):sz,i||(o.up&&sz>4?0:1),cv,st,0);
  // 油圧の受け：太ももは背に2つ（持ち上げる筒）と腹に1つ、すねは腹に1つ（ひざを曲げる筒は、ひざの内側を通る）
  if(i<2&&!o.nl){if(!i)for(const s of[-1,1])lgLug(l,L*.6,W*.62,s*W*.25,.062,W,st,cv,1);lgLug(l,L*(i?.42:.45),W*(i?.55:.58),0,.07,W,st,cv,-1);}
  if(i===2)E.lathe([L-.24*W,0,0],'x',[[0,W*.34],[.03,W*.43],[.1*W,W*.45],[.12*W,W*.4],[.24*W,W*.4]],q=>q===1||q===2?CWC.G2:CWC.D,18);
  const tp=i<2&&/^insect/.test(legCfg().t)?lgTaper(i,L):null;P.push(...lgMv(l,v=>{const q=tp?tp(v[0]):1;return[v[0]*k*u,v[1]*u*q,v[2]*u*q];}));}
const lgTaper=(i,L)=>x=>{const t=clamp(x/L,0,1);return i?1.16-.4*t:.92+.3*Math.sin(t*Math.PI);};
function lgLug(P,x,y,z,g,W,st,cv,d){const l=[],E=arMk(l),b=W*.12,bs=W*({frame:.34,tele:.26,twin:.3}[st]||.42),A=[];for(const s of[-1,1])E.pl([[x-b*1.5,bs],[x-b*.75,y+b*.35],[x-b*.35,y+b*.75],[x+b*.35,y+b*.75],[x+b*.75,y+b*.35],[x+b*1.5,bs]],z+s*g-(s<0?.026:0),z+s*g+(s>0?.026:0),cv[2],.0,.006);E.tube([x,y,z-g-.045],[x,y,z+g+.045],b*.36,CWC.S2,8);E.lathe([x,y,z],'z',[[-g*.9,b*.5],[-g*.5,b*.74],[g*.5,b*.74],[g*.9,b*.5]],CWC.G3,12);
  // 受けの座：芯まで届く台と、輪・ボルト
  const q=b*2.1,z1=Math.min(W*.4,g+.09);E.cbox(x-q,st==='tele'?0:bs-.09,z-z1,x+q,Math.max(bs+.02,W*.47),z+z1,.012,cv[1]);for(const e of[-1,1])for(const s of[-1,1])A.push([[x+e*(q-.03),Math.max(bs+.02,W*.47),z+s*(z1-.026)],[0,1,0],.016,.013,CWC.S]);
  if(st==='tele')E.lathe([x-q*.6,0,0],'x',[[0,W*.4],[.012,W*.5],[q*1.2-.012,W*.5],[q*1.2,W*.4]],cv[1],22);
  arRiv(l,A);P.push(...(d<0?lgMv(l,v=>[v[0],-v[1],-v[2]]):l));}
const legJointP=(P,r,w,acc,col)=>{const u=w/LGW,l=[];arJoint(l,r/u,LGW,lgLv(u)>3?3:2,acc,col);P.push(...clawScale(l,u));};
// 輪に並ぶボルト（縦の軸のまわり）
const lgRingY=(L,y,r,n,s,h,d,o,c)=>{const A=[];o=o||[0,0];for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;A.push([[o[0]+Math.cos(a)*r,y,o[1]+Math.sin(a)*r],[0,d||1,0],s,h,c||CWC.S]);}arRiv(L,A);};
/* ---- 付け根 ---- 中の座標は X＝外へ・Y＝上・Z＝前後で組み、台の向き（外へ＝z）に直す。f＝1 で組む */
function legMountP(P,f,out,col,lv){const l=[],E=arMk(l),C=CWC,cv=arCol(mixHex('#5e5c42',col,.55),6),D=clamp(.8+.2*f,.9,1.35),R=cwRnd(43),A=[],o=-out/f;
  const oct=(h,k,t)=>[[-h,-h+k],[-h+k,-h],[h+t-k,-h],[h+t,-h+k],[h+t,h-k],[h+t-k,h],[-h+k,h],[-h,h-k]];
  const face=(x0,x1,h,k,t,c,b)=>E.rings([[x0,h],[x1-b,h],[x1,h-b]].map(([x,q])=>oct(q,k,t).map(([y,z])=>[x,y,z])),c);
  face(o-.1,o+.05,.78,.2,.26,shadeHex(cv[1],.86),.014);face(o+.045,o+.1,.68,.18,.26,cv[0],.014);
  const n=Math.round(4*D);for(let i=0;i<=n;i++){const t=-.52+1.04*i/n;A.push([[o+.05,-.73,t],[1,0,0],.026,.022,C.S],[[o+.05,.99,t],[1,0,0],.026,.022,C.S]);for(const s of[-1,1])A.push([[o+.05,-.5+1.24*i/n,s*.73],[1,0,0],.026,.022,C.S]);}
  E.lathe([o+.09,0,0],'x',[[0,.62],[.03,.62],[.045,.585],[.1,.56],[.12,.56],[.13,.52],[.2,.52],[.21,.47],[.25,.44]],i=>i<3?C.G2:i===5||i===6?(lv>=2?C.OC:C.G2):i<5?C.G:C.D,28);arRing(l,o+.125,.585,Math.round(16*D),.02,.018,C.S);
  // 玉の関節と、首をはさむ輪
  E.lathe([0,0,0],'z',[...Array(9)].map((_,i)=>{const t=-1+i/4;return[t*.45,.46*Math.sqrt(Math.max(0,1-t*t*.8))];}),i=>i===3||i===4?C.G2:C.G,22);
  // 三角の控え板
  for(const [y,z,s] of[[-.44,.44,1],[-.44,-.44,-1]])E.pl([[o+.06,y-.2],[o+.06,y+.1],[o+.3,y+.1],[o+.24,y-.02]],z-.02,z+.02,cv[2],.012,.005);
  // 太ももを上げる油圧2本の受け：台から立つ耳とピン
  for(const s of[-1,1]){const z=s*.24;for(const g of[-1,1])E.pl([[o+.06,.5],[o+.06,1.0],[-.14,1.0],[-.06,1.0],[.05,.96],[.08,.9],[.05,.83],[-.05,.78],[o+.22,.62]],z+g*.085-.016,z+g*.085+.016,cv[g>0?2:1],.02,.005);E.tube([0,.9,z-.125],[0,.9,z+.125],.045,C.S2,8);E.lathe([0,.9,z],'z',[[-.066,.06],[-.035,.09],[.035,.09],[.066,.06]],C.G3,12);for(const y of[.6,.94])A.push([[o+.17,y===.6?.68:y,z+s*.101],[0,0,s],.016,.013,C.S]);}
  E.cbox(o+.06,.52,-.13,o+.14,.94,.13,.012,C.G);
  // 管の元栓と、台を回る管
  for(const s of[-1,1]){E.cbox(o+.09,.16,s>0?.5:-.66,o+.22,.42,s>0?.66:-.5,.014,C.G2);for(const y of[.22,.29,.36])E.tube([o+.21,y,s*.58],[o+.28,y,s*.58],.022,C.OC,7);}
  for(const [q,c] of[[-.5,C.CU],[-.58,C.K]])E.path([[o+.1,q,-.56],[o+.17,q,-.5],[o+.17,q,0],[o+.17,q,.5],[o+.1,q,.56]],.026,c,7,3);for(const z of[-.36,0,.36])E.cbox(o+.09,-.64,z-.025,o+.205,-.45,z+.025,.006,C.G2);
  for(const s of[-1,1])E.path([[o+.25,.29,s*.58],[-.02,.3,s*.6],[.1,.2,s*.52],[.12,.06,s*.42]],.024,s>0?C.K:C.CU,8);
  const F=cwSurf(arSec([[o+.02,-.62,.8,.62],[o+.09,-.62,.8,.62]]),ARB);arAge(l,[],col,R,0,0);
  arRiv(l,A);P.push(...lgMv(l,v=>[-v[2]*f,v[1]*f,v[0]*f]));}
// 車体の下に付ける台：底の板 → 旋回輪 → 板で包んだ首 → 玉。X＝上へ
function legUnderP(P,f,drop,col,lv){const l=[],E=arMk(l),C=CWC,cv=arCol(col,6),D=clamp(.8+.2*f,.9,1.35),R=cwRnd(47),A=[],d=drop/f,oct=(h,k)=>[[-h,-h+k],[-h+k,-h],[h-k,-h],[h,-h+k],[h,h-k],[h-k,h],[-h+k,h],[-h,h-k]];
  E.rings([[d-.15,.7],[d-.135,.715],[d+.02,.715]].map(([x,q])=>oct(q,.2).map(([y,z])=>[x,y,z])),shadeHex(cv[1],.84));const n=Math.round(4*D);for(const s of[-1,1])for(let i=0;i<=n;i++){const t=-.46+.92*i/n;A.push([[d-.15,s*.63,t],[-1,0,0],.026,.022,C.S],[[d-.15,t,s*.63],[-1,0,0],.026,.022,C.S]);}
  E.lathe([d-.3,0,0],'x',[[0,.56],[.02,.6],[.13,.6],[.15,.64],[.16,.64]],i=>i===2?C.G2:C.OC,28);arRing(l,d-.3,.53,Math.round(16*D),.02,.018,C.S,-1);
  const m=Math.round(40);for(let i=0;i<m;i++){const a=i/m*TAU,c=Math.cos(a),s=Math.sin(a);l.push(...lgMv([boxPart(d-.26,.585,-.018,d-.19,.625,.018,C.G)],v=>[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]));}
  E.lathe([d-.6,0,0],'x',[[0,.46],[.05,.5],[.24,.5],[.3,.47]],i=>i===1?C.G2:C.G,24);
  E.lathe([.2,0,0],'x',[[0,.38],[.05,.4],[d-.78,.4],[d-.75,.44]],C.D,20);const a=.4,b=d-.6;
  if(b-a>.15){const k=Math.max(1,Math.round((b-a)/.55)),r=.42,F=cwSurf(arSec([[a,r,r,r],[b,r,r,r]]),ARR),Q=[];for(let i=0;i<k;i++)for(let j=0;j<4;j++)Q.push([a+(b-a)*i/k,a+(b-a)*(i+1)/k,j*4-1.8,j*4+1.8,(i+j)%3]);const V=[];const G=Q.map(q=>{const c=cwPlate(l,F,arU(F.S,q[0]),arU(F.S,q[1]),q[2],q[3],cv[q[4]],R,{t:.05,ch:.025});cwEdge(V,c,.16,.0135,C.S);return c;});arRiv(l,V);arAge(l,G,col,R,1,1);}
  E.lathe([.32,0,0],'x',[[0,.42],[.02,.48],[.09,.48],[.11,.42]],C.G2,24);arRing(l,.32,.45,Math.round(12*D),.018,.016,C.S,-1);
  for(let i=0;i<4;i++){const t=(i+.5)*Math.PI/2,c=Math.cos(t),s=Math.sin(t),q=[];arMk(q).pl([[d-.31,.42],[d-.31,.62],[d-.5,.52],[d-.62,.48],[d-.62,.4]],-.024,.024,cv[2],.012,.006);l.push(...lgMv(q,v=>[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]));}
  E.lathe([0,0,0],'z',[...Array(9)].map((_,i)=>{const t=-1+i/4;return[t*.45,.46*Math.sqrt(Math.max(0,1-t*t*.8))];}),i=>i===3||i===4?C.G2:C.G,22);
  // 玉の合わせ目の帯・ボルト・下の点検のふた（X の負＝下）
  E.lathe([-.06,0,0],'x',[[0,.45],[.015,.485],[.105,.485],[.12,.45]],C.G3,24);for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;A.push([[0,Math.cos(a)*.485,Math.sin(a)*.485],[0,Math.cos(a),Math.sin(a)],.028,.022,C.S]);}E.lathe([-.3,0,0],'x',[[0,.38],[-.05,.36],[-.1,.27],[-.17,.25],[-.185,.2]],i=>i===1?C.G2:i<3?cv[1]:C.OC,18);arRing(l,-.41,.31,8,.02,.018,C.S,-1);E.lathe([-.48,0,0],'x',[[0,.11],[-.04,.1],[-.05,.05]],C.S2,8);
  for(const s of[-1,1]){E.path([[d-.5,s*.2,.5],[b*.5+.2,s*.24,.53],[.2,s*.2,.44]],.026,s>0?C.K:C.CU,8);}
  arRiv(l,A);P.push(...lgMv(l,v=>[-v[1]*f,v[0]*f,v[2]*f]));}
// 首の筒（実際の長さで組み、1 に縮めて置く。描くときに元の長さへ戻る）
function legNeckP(P,f,rl,col){const l=[],E=arMk(l),L=Math.max(.3,rl/f),r=.36,n=Math.max(1,Math.round(L/.62)),cv=arCol(col,9),R=cwRnd(77),A=[],V=[],F=cwSurf(arSec([[0,r,r,r],[L,r,r,r]]),ARR);E.lathe([0,0,0],'x',[[0,r*.9],[L,r*.9]],CWC.D,20);
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const q=cwPlate(l,F,i/n+.01,(i+1)/n-.01,j*4-1.75,j*4+1.75,cv[(i+j)%3],R,{t:.05,ch:.025});cwEdge(V,q,.18,.0135,CWC.S);A.push(q);}arRiv(l,V);arAge(l,A,col,R,1,1);
  for(const [y,q,c] of[[.05,.03,CWC.G3],[-.03,.024,CWC.CU]])for(const s of[-1,1])E.tube([0,y,s*r*1.03],[L,y,s*r*1.03],q,c,8);P.push(...lgMv(l,v=>[v[0]/L,v[1]*f,v[2]*f]));}
/* ---- 足先（足首が原点、地面が -h、x が外、z が車両の前後）。q＝足先の節の太さを1とする ---- */
const lgSec=(t,b,y1,y0,k)=>{k=k==null?.3:k;const c=Math.min(b,(y1-y0)/2)*k;return[[t,y0+c,-b],[t,y0,-b+c],[t,y0,b-c],[t,y0+c,b],[t,y1-c,b],[t,y1,b-c],[t,y1,-b+c],[t,y1-c,-b]];};
// 曲がった爪：C＝[[前へ,高さ,太さの半分],…]
const lgNail=(E,C,c,fl)=>{const n=C.length,S=C.map(([x,y,r],i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,N=[-(b[1]-a[1])/l,(b[0]-a[0])/l];r=Math.max(r,.004);return[[1,-.35],[1,.35],[.2,.8*(fl||1)],[-.8,.4],[-.8,-.4],[.2,-.8*(fl||1)]].map(([q,z])=>[x+N[0]*q*r,y+N[1]*q*r,z*r]);});E.rings(S,c);};
const LGN={k:'#34332f',s:'#9d998c'},LGBIG=['pile','elephant','cat','dino','cloven','magnet','anchor','piston','mech','insect'];
/* 指1本：o＝{x,y,z,a,L,w,h,ty,c,nl}。根元 (x,y,z) から角度 a へ、関節2つ・上の装甲・細い油圧・爪 */
function lgDigit(P,o){const l=[],E=arMk(l),C=CWC,A=[],{L,w,h}=o,b=w/2,y0=o.y,yk=o.yk==null?y0*.55-h*.3:o.yk,x1=L*.44,x2=L*.76,yb=-h,hi=o.c[0],lo=o.c[1],y2=Math.min(yk-.02,-h+w*.42),T=w*.42;
  const bx=(xa,ya,xb,yb2,ta,tb,ba,bb,c)=>E.rings([[xa,ya,ta,ba*.86],[xa+(xb-xa)*.12,ya+(yb2-ya)*.12,ta,ba],[xa+(xb-xa)*.86,ya+(yb2-ya)*.86,tb,bb],[xb,yb2,tb*.8,bb*.84]].map(([x,y,t,q])=>lgSec(x,q,y+t,y-t)),c);
  bx(0,y0,x1,yk,T*.72,T*.66,b*.62,b*.6,C.D);bx(x1,yk,x2,y2,T*.64,T*.56,b*.62,b*.56,C.D);
  // 上の装甲（少し浮かせて重ねる）と横の板
  bx(L*.03,y0+T*.5,x1-w*.1,yk+T*.52,T*.36,T*.34,b,b*.94,hi);bx(x1+w*.12,yk+T*.42,x2-w*.06,y2+T*.42,T*.34,T*.3,b*.92,b*.8,lo);
  for(const s of[-1,1]){E.pl([[L*.05,y0-T*.5],[L*.05,y0+T*.2],[x1-w*.16,yk+T*.2],[x1-w*.16,yk-T*.44]],s*b*.6,s*b*.8,lo,.01,.004);A.push([[L*.12,y0+T*.86-L*.12*(y0-yk)/x1,s*b*.55],[0,1,0],.024,.018,C.S],[[x1*.72,y0+(yk-y0)*.72+T*.86,s*b*.52],[0,1,0],.024,.018,C.S]);}
  // 関節のピン
  for(const [x,y,r] of[[0,y0,w*.36],[x1,yk,w*.34],[x2,y2,w*.28]]){E.tube([x,y,-b*.94],[x,y,b*.94],r,C.G2,14);for(const s of[-1,1]){E.tube([x,y,s*b*.92],[x,y,s*b*1.06],r*.68,C.G3,10);E.tube([x,y,s*b*1.05],[x,y,s*b*1.16],r*.3,C.S2,6);}}
  if(!o.nr)E.cyl([L*.02,y0+T*1.35,0],[x1+w*.2,yk+T*1.12,0],w*.13,{f:.56,c:C.OC});
  // 接地のゴムと爪
  E.cbox(x1-w*.28,yb,-b*.72,x1+w*.3,Math.max(yb+.04,yk-T*.5),b*.72,.012,C.K);if(yb+.05<y2)E.cbox(x2-w*.2,yb,-b*.6,x2+w*.18,y2,b*.6,.01,C.K);
  const m=o.nl||1,e=L-x2;lgNail(E,[[x2-w*.02,y2+w*.02,w*.3],[x2+e*.3,y2+w*.1,w*.27],[x2+e*.68,y2-w*.02,w*.19],[L,yb+.004,.008]].map(q=>[x2+(q[0]-x2)*m,q[1],q[2]]),o.nc||LGN.k);
  const ca=Math.cos(o.a),sa=Math.sin(o.a);arRiv(l,A);P.push(...lgMv(l,v=>[o.x+v[0]*ca-v[2]*sa,v[1],o.z+v[0]*sa+v[2]*ca]));}
// 足首を受ける輪
const lgAnk=(l,E,r,y0,y1,c,n)=>{E.lathe([0,y0,0],'y',[[0,r*1.0],[.02,r*1.16],[.09,r*1.16],[.11,r*.96],[y1-y0-.03,r*.96],[y1-y0,r*.86]],i=>i<3?CWC.G2:c,20);lgRingY(l,y0+.105,r*1.06,n||10,.022,.018,1);};
function legFootP(P,ft,q,fh,col){const l=[],E=arMk(l),h=fh/q,C=CWC,cv=arCol(shadeHex(col,.94),4),A=[];
  if(ft==='pad'){E.lathe([0,-h,0],'y',[[0,.86],[.012,.9],[.07,.9],[.075,.86]],C.K,28);E.lathe([0,-h+.07,0],'y',[[0,.87],[.03,.87],[.05,.84],[.06,.66],[h*.72,.6],[h*.95,.52],[h+.02,.5]],i=>i<2?C.G2:i===2?cv[1]:i===3?cv[0]:C.G,28);lgRingY(l,-h+.12,.77,16,.026,.02,1);
    for(let k=0;k<8;k++){const a=k/8*TAU,c=Math.cos(a),s=Math.sin(a),g=[];arMk(g).pl([[.5,-h+.1],[.84,-h+.1],[.84,-h+.13],[.56,.04],[.5,.04]],-.022,.022,cv[2],.01,.005);l.push(...lgMv(g,v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c]));}
    for(let k=0;k<4;k++){const a=(k+.5)/4*TAU+.2,c=Math.cos(a),s=Math.sin(a);E.cyl([c*.46,.2,s*.46],[c*.72,-h+.14,s*.72],.05,{f:.55,c:C.OC});}}
  else if(ft==='wheel'){/* 車軸は足先の節（又）が受ける */}
  else{const n=ft==='toe'?3:2;E.rings([[-h,.4,.44],[-h+.03,.46,.5],[-h*.4,.46,.5],[.02,.42,.44]].map(([y,a,b])=>[[-a,y,-b*.6],[-a*.6,y,-b],[a*.6,y,-b],[a,y,-b*.6],[a,y,b*.6],[a*.6,y,b],[-a*.6,y,b],[-a,y,b*.6]]),C.D);E.cbox(-.4,-h,-.44,.4,-h+.05,.44,.012,C.K);
    // 足の甲を守る板とボルト
    for(const s of[-1,1]){E.cbox(-.36,-h*.72,s>0?.47:-.53,.3,h*.25,s>0?.53:-.47,.014,cv[1]);for(const x of[-.28,.22])A.push([[x,-h*.25,s*.53],[0,0,s],.026,.02,C.S]);}
    for(let i=0;i<n;i++){const z=(i-(n-1)/2)*(n===3?.36:.44);lgDigit(l,{x:.4,y:.03,z,a:z*.28,L:n===3?.86:.8,w:n===3?.27:.34,h,c:[cv[i%2],cv[2]],nr:h<.2&&n===2&&0});}
    lgDigit(l,{x:-.38,y:-.02,z:0,a:Math.PI,L:ft==='toe'?.66:.46,w:.24,h,c:[cv[1],cv[2]],nr:1});}
  arRiv(l,A);P.push(...clawScale(l,q));}
/* ---- 車輪の脚：足先の節は、車輪を両側から持つ又になる ---- */
function legForkP(P,len,w,r,col,st){const u=w/LGW,l=[],E=arMk(l),L=len/u,W=LGW,C=CWC,cv=arCol(col,5),A=[],rr=r/u,h=W*.62,x0=.16*W,top=L-rr-.05;
  E.lathe([.2*W,0,0],'x',[[0,W*.4],[.02*W,W*.44],[.12*W,W*.44],[.14*W,W*.36]],k=>k===2?C.G2:C.D,20);
  if(st){const g=[];legSegP(g,st,L*.95-rr,W*.86,col,2);l.push(...g);}
  E.cbox(st?top-.12:.3*W,-h,-W*.38,Math.max(.36*W,top),h,W*.38,.03,cv[1]);E.cbox(st?top-.1:.3*W,-W*.3,-W*.42,Math.max(.36*W,top)-.02,W*.3,W*.42,.02,cv[0]);
  for(const s of[-1,1]){const y0=s*h,y1=s*(h+.075),g=[];arMk(g).pl([[.26*W,-W*.3],[.42*W,-W*.42],[top,-W*.4],[L-.1,-W*.27],[L+.12,-W*.2],[L+.17,0],[L+.12,W*.2],[L-.1,W*.27],[top,W*.4],[.42*W,W*.42],[.26*W,W*.3]],Math.min(y0,y1),Math.max(y0,y1),cv[s>0?0:2],.03,.014);
    const G=arMk(g);G.lathe([L,0,y1],'z',[[0,.17],[s*.03,.17],[s*.045,.15],[s*.045,.1],[s*.09,.09],[s*.1,.07]],i=>i>2?C.S2:C.G2,18);for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;A.push([[L+Math.cos(a)*.13,s*(h+.075+.043),Math.sin(a)*.13],[0,s,0],.016,.014,C.S]);}
    G.pl([[top-.02,-W*.3],[L-.2,-W*.17],[L-.2,W*.17],[top-.02,W*.3]],Math.min(y1,y1+s*.02),Math.max(y1,y1+s*.02),cv[1],.02,.006);
    l.push(...lgMv(g,v=>[v[0],v[2],v[1]]));for(const x of[.45*W,top-.03])for(const z of[-.26,.26])A.push([[x,y1,z*W*1.2],[0,s,0],.02,.016,C.S]);
    E.path([[.4*W,s*h*.6,W*.44],[top,s*(h+.03),W*.36],[L-.12,s*(h+.11),W*.1]],.02,s>0?C.K:C.CU,8);}
  E.tube([L,-h-.09,0],[L,h+.09,0],.07,C.S,12);arRiv(l,A);P.push(...clawScale(l,u));}
// 車輪：軸は x。溝の深い塊のタイヤ・段のあるホイール
function legWheelP(P,r,hw){const l=[],E=arMk(l),h=hw/r,C=CWC,rb='#22211f',A=[];E.lathe([0,0,0],'x',[[-h*.86,.6],[-h*.96,.66],[-h,.78],[-h*.92,.88],[-h*.7,.93],[h*.7,.93],[h*.92,.88],[h,.78],[h*.96,.66],[h*.86,.6]],i=>i===4?shadeHex(rb,.8):rb,36);
  const n=20,f=[];for(let i=0;i<n;i++)for(const s of[-1,1]){const a=(i+(s>0?0:.5))/n*TAU,c=Math.cos(a),q=Math.sin(a);l.push(...lgMv([boxPart(Math.min(s*h*.06,s*h*.98),.86,-.095,Math.max(s*h*.06,s*h*.98),1,.095,'#2b2a27')],v=>{const z=v[2]+Math.abs(v[0])*.12*s,y=v[1]-(Math.abs(v[0])>h*.5?.045:0);return[v[0],y*c-z*q,y*q+z*c];}));}
  for(const s of[-1,1]){E.lathe([s*h*.5,0,0],'x',[[0,.1],[0,.5],[s*h*.38,.56],[s*h*.42,.62],[s*h*.5,.62],[s*h*.5,.56],[s*h*.3,.5],[s*h*.22,.34],[s*h*.36,.3],[s*h*.56,.24],[s*h*.58,.12]],i=>i>2&&i<5?C.G3:i>7?C.G2:'#6e6a58',26);const m=8;for(let i=0;i<m;i++){const a=(i+.5)/m*TAU;A.push([[s*h*.78,Math.cos(a)*.4,Math.sin(a)*.4],[s,0,0],.032,.03,C.S]);}for(let i=0;i<10;i++){const a=i/10*TAU;A.push([[s*h,Math.cos(a)*.59,Math.sin(a)*.59],[s,0,0],.018,.016,C.S]);}}
  arRiv(l,A);P.push(...clawScale(l,r));}
/* ---- つま先15種類 ---- 中の座標は q＝1。h＝地面までの高さ */
const LGT={
 spike(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.36,-h*.08,.06,cv[0],12);
  E.lathe([0,-h,0],'y',[[0,.006],[h*.42,.085],[h*.43,.12],[h*.66,.15],[h*.67,.185],[h*.82,.205],[h*.83,.25],[h*.97,.28]],i=>i<1?LGN.s:i===2||i===4||i===6?C.S:i<3?C.G3:C.G2,16);
  for(let k=0;k<4;k++){const a=(k+.5)/4*TAU,g=[];arMk(g).pl([[.2,.02],[.44,.02],[.42,-h*.1],[.17,-h*.46],[.1,-h*.44]],-.03,.03,cv[2],.02,.01);l.push(...lgMv(g,v=>[v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)]));}
  for(const s of[-1,1])E.cyl([s*.46,.12,0],[s*.19,-h*.36,0],.04,{f:.5,c:C.OC});},
 snow(l,E,h,cv,A){const C=CWC,el=(y,k)=>[...Array(24)].map((_,i)=>{const a=i/24*TAU;return[Math.cos(a)*.85*k,y,Math.sin(a)*1.5*k];});
  E.rings([el(-h,.97),el(-h+.025,1),el(-h+.05,1),el(-h+.06,.97)],C.D);const n=28,P=el(-h+.07,.97).concat([el(-h+.07,.97)[0]]);E.path(P,.042,cv[1],7,2);
  for(let k=-4;k<=4;k++){const z=k*.31,x=.82*Math.sqrt(Math.max(0,1-(z/1.46)**2));E.cbox(-x,-h+.05,z-.028,x,-h+.1,z+.028,.008,C.G2);if(k&&Math.abs(k)<4)E.cbox(-x*.8,-h-.0,z-.02,x*.8,-h+.02,z+.02,.004,C.K);}
  for(const x of[-.3,.3])E.cbox(x-.05,-h+.09,-1.25,x+.05,-h+.17,1.25,.012,cv[0]);for(const x of[-.3,.3])for(const z of[-1.15,-.8,-.55,.55,.8,1.15])A.push([[x,-h+.17,z],[0,1,0],.024,.02,C.S]);
  for(const s of[-1,1]){const zz=[s*.3,s*.38];E.pl([[-.34,-h+.16],[.34,-h+.16],[.18,.02],[-.18,.02]],Math.min(...zz),Math.max(...zz),cv[2],.03,.01);E.cyl([0,.0,s*.42],[0,-h+.22,s*1.0],.05,{f:.5,c:C.OC});E.cbox(-.36,-h+.09,s-.08,.36,-h+.14,s+.08,.012,cv[1]);for(const x of[-.085,.085])E.box(x-.02,-h+.12,s-.065,x+.02,-h+.28,s+.065,C.G2);E.tube([-.13,-h+.22,s],[.13,-h+.22,s],.03,C.S2,6);}
  E.tube([0,-.04,-.44],[0,-.04,.44],.1,C.G3,14);for(const s of[-1,1])E.tube([0,-.04,s*.42],[0,-.04,s*.48],.15,C.G2,14);E.cbox(-.16,-h*.7,-.27,.16,.03,.27,.02,C.D);},
 hoof(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.44,-h*.36,.06,cv[0],12);
  // 前が長く後ろの低い蹄：黒い壁・前の割れ目・蹄鉄（前のつまみと、かかとの切れ目）
  const S=(y,k,x,b)=>[...Array(28)].map((_,i)=>{const a=(i-13.5)/27*TAU*.44*2,c=Math.cos(a),q=Math.abs(i-13.5)<1?.93:1;return[(c>0?c*.78*q:c*.56)*k+(x||0),y+(c>0?0:(b||0)*-c),Math.sin(a)*.62*k];});
  E.rings([S(-h+.06,1.03,.06),S(-h*.8,1.0,.05),S(-h*.52,.84,0,-h*.1),S(-h*.46,.72,-.02,-h*.1)],'#3b3631');E.rings([S(-h,1.0,.06),S(-h+.012,1.06,.06),S(-h+.055,1.06,.06),S(-h+.065,1.02,.06)],C.G3);
  E.cbox(.7,-h*.99,-.09,.875,-h*.8,.09,.02,C.G3);E.cbox(-.62,-h*1.0,-.13,-.3,-h*.86,.13,.01,C.K);
  for(let i=0;i<8;i++){const a=(i<4?-1:1)*(.5+(i%4)*.36);A.push([[Math.cos(a)*(Math.cos(a)>0?.79:.57)+.06,-h*.86,Math.sin(a)*.635],[Math.cos(a),.1,Math.sin(a)],.034,.024,C.S]);}
  // 前の当て板2枚と、足首の輪
  for(const s of[-1,1])E.pl([[-.1,-h*.74],[.5,-h*.76],[.42,-h*.56],[.2,-h*.42],[-.12,-h*.42]],s>0?.5:-.57,s>0?.57:-.5,cv[1],.04,.014);E.pl([[.36,-h*.5],[.62,-h*.5],[.72,-h*.74],[.44,-h*.74]],-.2,.2,cv[2],.02,.012);for(const s of[-1,1])for(const [x,y] of[[.02,-.66],[.34,-.68],[.06,-.5]])A.push([[x,h*y,s*.57],[0,0,s],.024,.018,C.S]);
  E.lathe([-.02,-h*.48,0],'y',[[0,.5],[.01,.56],[.07,.54],[.08,.46]],C.G2,24);for(const s of[-1,1])E.cyl([-.3,.02,s*.3],[-.46,-h*.62,s*.3],.055,{f:.5,c:C.OC});},
 talon(l,E,h,cv,A){const C=CWC;E.lathe([0,-h*.86,0],'y',[[0,.2],[.03,.34],[h*.3,.42],[h*.62,.42],[h*.66,.34],[h*.92,.32]],i=>i<2?C.D:i===3?C.G2:cv[1],20);lgRingY(l,-h*.22,.38,10,.022,.018,1);
  for(let k=0;k<4;k++)lgDigit(l,{x:Math.cos(k*Math.PI/2+Math.PI/4)*.3,y:-h*.3,z:Math.sin(k*Math.PI/2+Math.PI/4)*.3,a:k*Math.PI/2+Math.PI/4,L:1.06,w:.27,h,yk:-h*.34,c:[cv[k%2],cv[2]]});},
 crawler(l,E,h,cv,A){const C=CWC,Lz=1.5,r=h*.4,yc=-h+r,hw=.34,T=[],tot=2*Lz+TAU*r,n=Math.round(tot/.155);
  const at=t=>{t=((t%tot)+tot)%tot;if(t<Lz)return[-r,-Lz/2+t,Math.PI];t-=Lz;if(t<Math.PI*r){const a=-Math.PI/2+t/r;return[Math.sin(a)*r,Lz/2+Math.cos(a)*r,Math.PI-t/r];}t-=Math.PI*r;if(t<Lz)return[r,Lz/2-t,0];t-=Lz;const a=Math.PI/2+t/r;return[Math.sin(a)*r,-Lz/2+Math.cos(a)*r,-t/r];};
  for(let i=0;i<n;i++){const [y,z,a]=at((i+.5)/n*tot),c=Math.cos(a),s=Math.sin(a),g=[],G=arMk(g);G.cbox(-hw,-.035,-tot/n*.46,hw,.0,tot/n*.46,.008,'#35332f');G.box(-hw*.98,-.0,-.02,hw*.98,.024,.02,C.G);for(const x of[-hw*.6,hw*.6])G.box(x-.05,-.075,-.03,x+.05,-.03,.03,C.G2);l.push(...lgMv(g,v=>[v[0],yc+y+v[1]*c-v[2]*s,z+v[1]*s+v[2]*c]));}
  for(const s of[-1,1]){for(const z of[-.5,.5])E.lathe([s*hw*.56,yc,z*Lz],'x',[[-.09,r*.5],[-.08,r*.84],[.08,r*.84],[.09,r*.55],[.11,r*.3]].map(p=>[p[0]*s,p[1]]),i=>i===1?C.G:C.G3,18);
    for(const z of[-.25,0,.25])E.lathe([s*hw*.56,yc-r*.3,z*Lz],'x',[[-.08,r*.36],[-.07,r*.56],[.07,r*.56],[.09,r*.3]].map(p=>[p[0]*s,p[1]]),i=>i===1?C.K:C.G2,14);
    // 横の枠：外から車輪を受ける板
    const g=[],zz=[s*(hw+.0),s*(hw+.055)];arMk(g).pl([[-Lz*.56,yc-r*.16],[-Lz*.5,yc-r*.36],[Lz*.5,yc-r*.36],[Lz*.56,yc-r*.16],[Lz*.5,yc+r*.3],[.36,-h*.2],[.2,.0],[-.2,.0],[-.36,-h*.2],[-Lz*.5,yc+r*.3]],Math.min(...zz),Math.max(...zz),cv[s>0?0:1],.03,.012);l.push(...lgMv(g,v=>[v[2],v[1],v[0]]));
    for(const z of[-.5,-.25,0,.25,.5]){E.tube([s*hw*.5,yc-(Math.abs(z)<.3?r*.3:0),z*Lz],[s*(hw+.08),yc-(Math.abs(z)<.3?r*.3:0),z*Lz],.05,C.S,8);}for(const z of[-.5,-.28,.28,.5])A.push([[s*(hw+.055),yc+r*.12,z],[s,0,0],.022,.018,C.S]);}
  E.tube([-.44,-.06,0],[.44,-.06,0],.12,C.G2,16);for(const s of[-1,1])E.tube([s*.42,-.06,0],[s*.48,-.06,0],.17,C.G3,14);E.cbox(-.3,-h*.42,-.24,.3,.04,.24,.03,C.D);for(const s of[-1,1])E.cbox(-hw,yc+r*1.12,s>0?.3:-Lz*.52,hw,yc+r*1.12+.03,s>0?Lz*.52:-.3,.01,cv[2]);for(const s of[-1,1])for(const x of[-1,1])E.cbox(x>0?hw*.9:-hw-.05,yc+r*.2,s*Lz*.42-.03,x>0?hw+.05:-hw*.9,yc+r*1.14,s*Lz*.42+.03,.006,C.G);},
 pile(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.42,-h*.32,.06,cv[0],12);E.lathe([0,-h,0],'y',[[0,.012],[h*.16,.1],[h*.17,.15],[h*.32,.2],[h*.33,.26],[h*.46,.28],[h*.72,.28]],i=>i<1?LGN.s:i===2?C.G3:C.G2,16);E.lathe([0,-h*.5,0],'y',[[0,.36],[.02,.4],[h*.14,.4],[h*.18,.36]],cv[1],20);
  // 張り出した腕の先に、筒で受けた打ち込み杭（輪・止めピン・横の取っ手）
  for(let k=0;k<3;k++){const a=k/3*TAU+Math.PI/2,g=[],G=arMk(g),x=.92;for(const z of[-.1,.1])G.pl([[.3,-h*.44],[.3,-h*.2],[.5,-h*.18],[x+.04,-h*.32],[x+.04,-h*.46]],z-.022,z+.022,cv[k%2],.03,.01);G.cbox(.34,-h*.4,-.1,x-.1,-h*.32,.1,.01,C.G2);
   G.lathe([x,-h*.6,0],'y',[[0,.1],[.015,.13],[h*.06,.13],[h*.075,.11],[h*.3,.11],[h*.31,.135],[h*.38,.135],[h*.4,.1]],i=>i===1||i===5?C.OC:cv[2],16);G.lathe([x,-h,0],'y',[[0,.008],[h*.18,.066],[h*.7,.066],[h*.7,.09],[h*.75,.09],[h*.76,.05]],i=>i<1?LGN.s:i<2?C.S2:C.G2,12);
   G.tube([x,-h*.2,-.12],[x,-h*.2,.12],.022,C.S2,6);G.tube([x-.14,-h*.27,0],[x+.17,-h*.27,0],.018,C.OC,6);for(const q of[.42,.66])for(const z of[-1,1])A.push([[Math.cos(a)*q-Math.sin(a)*z*.122,-h*.3,Math.sin(a)*q+Math.cos(a)*z*.122],[-Math.sin(a)*z,0,Math.cos(a)*z],.02,.015,C.S]);
   G.cyl([.34,-h*.02,0],[.7,-h*.3,0],.045,{f:.5,c:C.OC});l.push(...lgMv(g,v=>[v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)]));}},
 elephant(l,E,h,cv,A){const C=CWC;E.lathe([0,-h,0],'y',[[0,.8],[.015,.85],[h*.1,.85],[h*.11,.82]],C.K,30);
  E.lathe([0,-h*.89,0],'y',[[0,.8],[h*.02,.835],[h*.1,.835],[h*.12,.79],[h*.3,.77],[h*.45,.7],[h*.62,.64],[h*.8,.58],[h*.84,.52],[h*.95,.5]],i=>i===1?C.G2:i>6?C.D:C.D,30);
  // 重なる厚い板の皮（3段）と、押さえの輪
  for(const [y0,y1,r0,r1,n,c] of[[-.77,-.52,.83,.79,8,1],[-.55,-.3,.775,.71,7,0],[-.33,-.08,.7,.635,6,2]]){for(let k=0;k<n;k++){const a=(k+(c===0?.5:0))/n*TAU,da=TAU/n*.47,g=[],G=arMk(g),R=(y,r,t)=>[...Array(5)].map((_,i)=>{const b=-da+da*2*i/4;return[Math.cos(b)*(r+t),h*y,Math.sin(b)*(r+t)];}),O=(y,r,q)=>R(y,r,.05-q).concat(R(y,r,-.05).reverse());G.rings([O(y0,r0+.02,.015),O(y0+.02,r0+.02,0),O(y1-.02,r1,0),O(y1,r1,.015)],cv[(k%3===2?c+1:c)%3]);l.push(...lgMv(g,v=>[v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)]));for(const e of[-.62,.62]){const b=a+da*e;A.push([[Math.cos(b)*(r1+.065),h*(y1-.06),Math.sin(b)*(r1+.065)],[Math.cos(b),.12,Math.sin(b)],.022,.017,C.S]);}}}
  // 平たい鋼の爪5枚：面取りした板と根元の留め具
  for(let k=0;k<5;k++){const a=(k-2)*.42,g=[],G=arMk(g),b=k===2?.17:.15;G.rings([[-h,.9,b*.8,.0],[-h*.96,.955,b,.0],[-h*.74,.95,b*.96,.0],[-h*.62,.9,b*.7,.0]].map(([y,x,z])=>[[x-.2,y,-z],[x-.03,y,-z],[x,y,-z*.74],[x,y,z*.74],[x-.03,y,z],[x-.2,y,z]]),'#8b897f');G.cbox(.78,-h*.7,-b*.6,.965,-h*.6,b*.6,.012,C.G2);l.push(...lgMv(g,v=>[v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)]));A.push([[Math.cos(a)*.965,-h*.65,Math.sin(a)*.965],[Math.cos(a),0,Math.sin(a)],.028,.022,C.S]);}
  E.lathe([0,-h*.1,0],'y',[[0,.6],[.015,.64],[.05,.64],[.065,.58]],C.G2,28);lgRingY(l,-h*.1+.06,.57,12,.024,.018,1);
  for(const s of[-1,1])E.cyl([-.24,.06,s*.5],[-.5,-h*.5,s*.6],.055,{f:.5,c:C.OC});},
 cat(l,E,h,cv,A,op){const C=CWC;lgAnk(l,E,.34,-h*.38,.06,cv[0],10);const sp=.2+.26*op;
  E.lathe([.1,-h,0],'y',[[0,.4],[.02,.46],[h*.2,.47],[h*.24,.44]],'#2a2523',24);for(const s of[-1,1])E.lathe([-.12,-h,s*.24],'y',[[0,.24],[.02,.28],[h*.2,.29],[h*.24,.26]],'#2a2523',18);
  const oc=(y,k)=>[[.5,-.2],[.5,.2],[.3,.42],[-.2,.5],[-.42,.3],[-.42,-.3],[-.2,-.5],[.3,-.42]].map(([x,z])=>[x*k+.02,y,z*k]);E.rings([oc(-h*.78,1),oc(-h*.55,1.02),oc(-h*.4,.84),oc(-h*.32,.6)],cv[1]);for(const [x,z] of[[.36,.2],[.36,-.2],[-.2,.4],[-.2,-.4]])A.push([[x*.86,-h*.42,z*.86],[.2,1,0],.024,.018,C.S]);
  for(let k=0;k<4;k++){const a=(k-1.5)*sp,rr=k===0||k===3?.66:.76,g=[],G=arMk(g),b=.15,ex=op;
    G.lathe([rr,-h,0],'y',[[0,.15],[.015,.18],[h*.2,.19],[h*.24,.16]],'#3a2b29',16);G.rings([[.3,-h*.36,.16,.11],[.44,-h*.32,.2,.14],[rr,-h*.34,.24,.17],[rr+.14,-h*.42,.2,.15],[rr+.2,-h*.52,.1,.1]].map(([t,y,d,w])=>lgSec(t,w,y,Math.max(-h*.8,y-d),.5)),cv[k%2?0:2]);
    G.tube([.44,-h*.5,-.17],[.44,-h*.5,.17],.055,C.G3,10);G.cbox(rr+.1,-h*.72,-.07,rr+.2,-h*.44,.07,.012,C.D);
    const x=rr+.1+.06*ex,L=.12+.26*ex;lgNail(G,[[x,-h*.55,.09],[x+L*.5,-h*.52,.08],[x+L*.85,-h*.66,.05],[x+L,-h*(.76+.12*ex),.006]],'#c9c8bf',.8);G.cyl([.2,-h*.1,0],[rr-.06,-h*.33,0],.036,{f:.5,c:C.OC});G.rings([[rr+.1,.1,-h*.4,-h*.7],[rr+.19,.085,-h*.44,-h*.68]].map(([t,b,y1,y0])=>lgSec(t,b,y1,y0,.4)),C.G2);
    l.push(...lgMv(g,v=>[v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)]));}
  E.lathe([-.5,-h*.92,0],'y',[[0,.1],[.02,.13],[h*.3,.13],[h*.5,.1]],C.K,14);},
 dino(l,E,h,cv,A,op){const C=CWC;lgAnk(l,E,.4,-h*.28,.06,cv[0],12);E.rings([[-h*.62,.32,.34],[-h*.56,.4,.4],[-h*.3,.4,.4],[-h*.22,.32,.32]].map(([y,a,b])=>[[-a,y,-b*.6],[-a*.6,y,-b],[a*.7,y,-b],[a*1.1,y,-b*.6],[a*1.1,y,b*.6],[a*.7,y,b],[-a*.6,y,b],[-a,y,b*.6]]),C.D);E.tube([.1,-h*.45,-.46],[.1,-h*.45,.46],.13,C.G2,14);
  const sp=.07+.5*op;for(let k=0;k<3;k++){const g=[],dn=(1-op);lgDigit(g,{x:0,y:-h*.42,z:0,a:0,L:(k===1?1.42:1.18)*(.82+.18*op),w:.29,h,yk:-h*.5,c:[cv[k%2],cv[2]],nl:.8+.35*op,nc:'#2c2a27'});const a=(k-1)*sp,b=dn*.32,cb=Math.cos(b),sb=Math.sin(b);l.push(...lgMv(g,v=>{const x=v[0]*cb,y=v[1]+v[0]*sb*.55;return[(x+.24)*Math.cos(a)-v[2]*Math.sin(a),y,(x+.24)*Math.sin(a)+v[2]*Math.cos(a)];}));}
  lgDigit(l,{x:-.3,y:-h*.4,z:0,a:Math.PI,L:.6,w:.22,h,yk:-h*.52,c:[cv[1],cv[2]],nr:1,nc:'#2c2a27'});
  for(const s of[-1,1])E.cyl([-.1,.04,s*.36],[-.34,-h*.42,s*.22],.05,{f:.5,c:C.OC});},
 cloven(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.46,-h*.44,.06,cv[0],12);for(const s of[-1,1]){const O=(k,x)=>{const p=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI;p.push([Math.cos(a)*.66*k+x,(Math.sin(a)*.5+.5)*.5*k+.045]);}p.push([-.32*k+x,.5*k+.02],[-.52*k+x,.34*k],[-.52*k+x,.045]);return p;},R=(y,k,x)=>O(k,x).map(([a,b])=>[a,y,s*b]);
    E.rings([R(-h+.05,1,.02),R(-h*.78,.98,.0),R(-h*.5,.84,-.02),R(-h*.44,.7,-.02)],'#3b3631');E.rings([R(-h,1.0,.02),R(-h+.012,1.045,.02),R(-h+.055,1.045,.02)],C.G3);
    for(let i=0;i<5;i++){const a=-1.0+i*.5;A.push([[Math.cos(a)*.665+.01,-h*.8,s*((Math.sin(a)*.5+.5)*.49+.06)],[Math.cos(a),.1,s*Math.sin(a)],.028,.02,C.S]);}
    E.cyl([.1,.02,s*.42],[.3,-h*.52,s*.36],.045,{f:.5,c:C.OC});const zz=[s*.44,s*.5];E.pl([[-.36,-h*.62],[.12,-h*.62],[.02,-h*.1],[-.26,-h*.1]],Math.min(...zz),Math.max(...zz),cv[2],.03,.01);}
  E.cbox(-.4,-h*.96,-.05,.3,-h*.4,.05,.01,C.K);E.lathe([0,-h*.53,0],'y',[[0,.46],[.01,.52],[.06,.52],[.07,.46]],C.G2,24);for(const s of[-1,1])lgNail(E,[[-.42,-h*.4,.09],[-.56,-h*.46,.075],[-.66,-h*.62,.04],[-.68,-h*.72,.006]].map(q=>q),LGN.k);},
 magnet(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.36,-h*.44,.06,cv[0],10);E.lathe([0,-h,0],'y',[[0,.5],[0,.86],[.015,.94],[h*.2,.95],[h*.24,.88],[h*.24,.82]],i=>i===2||i===3?cv[1]:C.G2,32);
  for(let i=0;i<4;i++)E.lathe([0,-h*(.76-i*.075),0],'y',[[0,.7],[.006,.82],[h*.03,.84],[h*.06,.82],[h*.066,.7]],i%2?'#8a5a34':'#9c6a3c',30);E.lathe([0,-h*.46,0],'y',[[0,.86],[.02,.88],[h*.06,.88],[h*.1,.7],[h*.12,.4]],i=>i<3?cv[1]:cv[2],32);
  for(let k=0;k<8;k++){const a=(k+.5)/8*TAU,c=Math.cos(a),s=Math.sin(a),g=[];arMk(g).pl([[.84,-h*.82],[.93,-h*.8],[.93,-h*.42],[.86,-h*.38],[.8,-h*.38],[.84,-h*.44]],-.05,.05,C.G,.015,.008);l.push(...lgMv(g,v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c]));A.push([[c*.93,-h*.52,s*.93],[c,0,s],.026,.02,C.S],[[c*.93,-h*.72,s*.93],[c,0,s],.026,.02,C.S]);}
  for(let k=0;k<3;k++){const a=k/3*TAU+.5;E.path([[Math.cos(a)*.3,-.02,Math.sin(a)*.3],[Math.cos(a)*.56,.02,Math.sin(a)*.56],[Math.cos(a)*.66,-h*.3,Math.sin(a)*.66]],.034,k?C.K:C.CU,8,3);E.tube([Math.cos(a)*.66,-h*.4,Math.sin(a)*.66],[Math.cos(a)*.66,-h*.24,Math.sin(a)*.66],.06,C.OC,8);}
  const g=E.lathe([0,-h-.004,0],'y',[[0,.3],[0,.4],[.006,.4]],'#60a8c8',28);},
 anchor(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.36,-h*.2,.06,cv[0],10);
  // まん中の太い軸（角を落とした柱）と、横木、冠
  E.rings([[-h*.9,.13],[-h*.86,.17],[-h*.3,.15],[-h*.22,.24],[-h*.16,.26]].map(([y,r])=>[[-r,y,-r*.5],[-r*.5,y,-r],[r*.5,y,-r],[r,y,-r*.5],[r,y,r*.5],[r*.5,y,r],[-r*.5,y,r],[-r,y,r*.5]]),C.G2);
  E.tube([0,-h*.36,-.62],[0,-h*.36,.62],.055,C.G3,10);for(const s of[-1,1])E.lathe([0,-h*.36,s*.62],'z',[[-.07,.05],[-.05,.09],[.05,.09],[.07,.05]],C.OC,12);E.lathe([0,-h*.36,0],'z',[[-.2,.08],[-.19,.12],[.19,.12],[.2,.08]],C.G,14);
  E.rings([[-h,.02,.05],[-h*.93,.16,.14],[-h*.84,.3,.2],[-h*.72,.3,.2],[-h*.66,.2,.16]].map(([y,a,b])=>[[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]]),cv[1]);for(const s of[-1,1])for(const x of[-.17,.17])A.push([[x,-h*.78,s*.2],[0,0,s],.034,.024,C.S]);
  // 三日月の腕と、先へ細くなるとがった爪（左右おなじ）
  for(const s of[-1,1]){const pt=[...Array(9)].map((_,i)=>{const t=i/8,a=-Math.PI/2+t*1.24;return[s*(Math.cos(a)*1.02),-h*.86+(Math.sin(a)+1)*h*.92,.15-.05*t];});E.rings(pt.map(([x,y,b],i)=>{const a=pt[Math.max(0,i-1)],c=pt[Math.min(8,i+1)],m=Math.hypot(c[0]-a[0],c[1]-a[1]),n=[-(c[1]-a[1])/m*s,(c[0]-a[0])/m*s],d=.12-.045*i/8;return[[1,-.6],[1,.6],[.3,1],[-.7,.7],[-1,0],[-.7,-.7],[.3,-1]].map(([q,z])=>[x+n[0]*q*d,y+n[1]*q*d,z*b]);}),cv[0]);
    const e=pt[8],f=pt[6],T=[e[0]-f[0],e[1]-f[1]],m=Math.hypot(...T),u=[T[0]/m,T[1]/m],n=[-u[1]*s,u[0]*s],at=(x,k)=>[e[0]+u[0]*x+n[0]*k,e[1]+u[1]*x+n[1]*k],Q=k=>[[-.36,.05],[-.3,.17],[-.08,.31],[.02,.24],[.34,.012],[.34,-.012],[.02,-.24],[-.08,-.31],[-.3,-.17],[-.36,-.05]].map(([x,z])=>{const q=at(x,k*(x>.3?.2:1));return[q[0],q[1],z*(k>.06?.86:1)];});E.rings([Q(-.0),Q(.05),Q(.075)],C.G3);
    E.rings([[-.34,.07,.03],[-.05,.07,.05],[.28,.02,.012]].map(([x,d,b])=>{const p=at(x,.06),q=at(x,.06+d);return[[...p,-b],[...p,b],[...q,b*.5],[...q,-b*.5]];}),C.G2);
    E.cyl([s*.22,-h*.1,0],[pt[4][0],pt[4][1]+.1,0],.055,{f:.55,c:C.OC});{const a=pt[5],b=pt[7];E.rings([[a,.17,.12],[pt[6],.15,.15],[b,.08,.13]].map(([c,d,z])=>[[c[0],c[1]-d*.4,-z],[c[0]-s*d*.5,c[1]+d*.55,-z*.6],[c[0]-s*d*.5,c[1]+d*.55,z*.6],[c[0],c[1]-d*.4,z],[c[0]+s*d*.5,c[1]-d*.7,z*.6],[c[0]+s*d*.5,c[1]-d*.7,-z*.6]]),cv[2]);for(const z of[-1,1])A.push([[pt[6][0],pt[6][1],z*.15],[0,0,z],.034,.026,C.S]);}const j=pt[4];E.cbox(j[0]-.05,j[1],-.09,j[0]+.05,j[1]+.13,-.055,.008,C.G2);E.cbox(j[0]-.05,j[1],.055,j[0]+.05,j[1]+.13,.09,.008,C.G2);}},
 piston(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.4,-h*.2,.06,cv[0],12);const hx=(y,r)=>[...Array(12)].map((_,i)=>{const k=i>>1,a=k/6*TAU+Math.PI/6+(i%2?.12:-.12);return[Math.cos(a)*r,y,Math.sin(a)*r];});
  E.rings([hx(-h*.34,.56),hx(-h*.32,.62),hx(-h*.22,.62),hx(-h*.2,.56)],cv[1]);E.rings([hx(-h,.78),hx(-h+.015,.83),hx(-h*.9,.83),hx(-h*.88,.8)],C.D);E.rings([hx(-h*.89,.74),hx(-h*.84,.74),hx(-h*.83,.7)],cv[2]);
  for(let k=0;k<3;k++){const a=k/3*TAU,x=Math.cos(a)*.4,z=Math.sin(a)*.4;E.lathe([x,-h*.84,z],'y',[[0,.15],[.05,.15],[.06,.07],[h*.32,.07],[h*.33,.13],[h*.55,.13]],i=>i===2||i===3?C.CH:i<2?C.G2:C.G,14);const S=[];for(let i=0;i<=30;i++){const t=i/30,b=t*TAU*4.5;S.push([x+Math.cos(b)*.165,-h*.78+t*h*.44,z+Math.sin(b)*.165]);}E.path(S,.021,mixHex(LGC.org,C.RU,.4),5,1);}
  E.lathe([0,-h*.86,0],'y',[[0,.2],[.04,.2],[.05,.1],[h*.6,.1]],i=>i>1?C.CH:C.G2,14);for(let k=0;k<6;k++){const a=k/6*TAU+Math.PI/6;A.push([[Math.cos(a)*.64,-h*.83,Math.sin(a)*.64],[0,1,0],.032,.024,C.S],[[Math.cos(a)*.52,-h*.2,Math.sin(a)*.52],[0,1,0],.028,.02,C.S]);}
  for(let k=-2;k<=2;k++){const x=.7*Math.sqrt(1-(k*.25/.85)**2)*.9;E.box(-x,-h-.02,k*.25-.04,x,-h+.01,k*.25+.04,C.K);}},
 mech(l,E,h,cv,A){const C=CWC,O=(x0,x1,b0,b1,y0,y1)=>[[x0,y0],[x0,y1],[x1,y1],[x1,y0]];lgAnk(l,E,.36,-h*.4,.06,cv[0],10);
  const slab=(S,c)=>E.rings(S.map(([x,b,y1,y0])=>lgSec(x,b,y1*h,y0*h,.42)),c);
  slab([[-.72,.38,-.62,-.94],[-.66,.46,-.52,-.97],[-.2,.5,-.42,-.97],[-.16,.46,-.46,-.97]],cv[1]);slab([[-.12,.46,-.4,-.95],[-.08,.51,-.36,-.95],[.4,.52,-.5,-.95],[.44,.48,-.54,-.95]],cv[0]);
  for(const s of[-1,0,1]){const g=[],G=arMk(g);G.rings([[.5,.15,-.54,-.95],[.54,.165,-.5,-.96],[.94,.155,-.56,-.9],[1.04,.12,-.68,-.88]].map(([x,b,y1,y0])=>lgSec(x,b,y1*h,y0*h,.42)),s?cv[2]:cv[1]);l.push(...lgMv(g,v=>[v[0],v[1],v[2]+s*.335]));A.push([[.62,-h*.515,s*.335],[0,1,0],.024,.018,C.S],[[.86,-h*.545,s*.335],[0,1,0],.024,.018,C.S]);}
  for(const x of[-.14,.47]){E.tube([x,-h*.7,-.55],[x,-h*.7,.55],.1,C.G2,14);for(const s of[-1,1])E.tube([x,-h*.7,s*.54],[x,-h*.7,s*.58],.06,C.S2,6);}
  for(let k=0;k<9;k++){const x=-.68+k*.19;if(x<.98)E.cbox(x,-h-.02,-.48,x+.13,-h*.93,.48,.01,C.K);}
  for(const s of[-1,1]){E.cyl([-.16,-.04,s*.24],[-.52,-h*.5,s*.24],.05,{f:.5,c:C.OC});E.cyl([.16,-.04,s*.2],[.68,-h*.52,s*.2],.05,{f:.5,c:C.OC});for(const x of[-.56,-.32,.02,.3])A.push([[x,-h*.74,s*.505],[0,0,s],.024,.018,C.S]);}
  slab([[-.62,.3,-.36,-.52],[-.56,.34,-.32,-.52],[-.34,.34,-.26,-.5]],cv[2]);},
 insect(l,E,h,cv,A){const C=CWC;lgAnk(l,E,.36,-h*.14,.06,cv[0],10);E.lathe([0,-h*.3,0],'y',[[0,.22],[h*.02,.26],[h*.1,.33],[h*.14,.36],[h*.17,.34]],i=>i===2?C.G2:cv[1],18);
  for(let k=0;k<3;k++){const y0=-h*.3-k*h*.14,x=.02+k*.09,r=.27-k*.025;E.lathe([x,y0-h*.15,0],'y',[[0,r*.62],[h*.015,r*.92],[h*.08,r*1.04],[h*.13,r*.94],[h*.145,r*.7]],cv[k%2],16);E.lathe([x,y0-h*.165,0],'y',[[0,r*.66],[.008,r*.82],[.03,r*.82],[.036,r*.66]],C.D,14);A.push([[x+r*1.02,y0-h*.07,0],[1,0,0],.022,.018,C.S]);}
  const x=.3,y=-h*.76;for(const s of[-1,1])E.pl([[x-.26,y+h*.12],[x-.02,y+h*.16],[x+.13,y+.05],[x+.13,y-.09],[x-.05,y-.13],[x-.2,y-.02]],s>0?.2:-.25,s>0?.25:-.2,cv[2],.03,.01);E.tube([x,y,-.28],[x,y,.28],.075,C.S2,8);E.lathe([x,y,0],'z',[[-.2,.1],[-.18,.15],[.18,.15],[.2,.1]],C.G2,16);
  for(const s of[-1,1]){const g=[],G=arMk(g);G.rings([[-.02,.12,.13,-.13],[.12,.13,.17,-.1],[.24,.11,.19,-.02]].map(([t,b,a,c])=>lgSec(t,b*.9,a,c,.4)),cv[s>0?0:1]);G.tube([.1,.02,-.13],[.1,.02,.13],.03,C.S2,6);lgNail(G,[[.18,.07,.1],[.34,.1,.105],[.5,.05,.085],[.62,-h*.08,.058],[.67,-h*.235,.006]],LGN.k);G.cyl([-.1,.2,0],[.24,.21,0],.04,{f:.5,c:C.OC});const a=s*.52;l.push(...lgMv(g,v=>[x+v[0]*Math.cos(a)-v[2]*Math.sin(a),y+v[1],s*.13+v[0]*Math.sin(a)+v[2]*Math.cos(a)]));}
  E.lathe([x+.12,-h,0],'y',[[0,.2],[.015,.22],[.06,.2],[h*.1,.13],[h*.2,.1]],i=>i<2?C.K:C.G2,18);E.path([[-.3,.0,0],[-.36,-h*.36,0],[-.02,-h*.72,0],[x-.1,y,0]],.028,C.K,7,3);E.path([[-.26,.0,.14],[-.32,-h*.36,.12],[.0,-h*.7,.1],[x-.1,y+.02,.1]],.02,C.CU,7,3)}};
function legToeP(P,t,q,fh,col,op){const Q=LGBIG.includes(t)?q*1.55:q,l=[],A=[],E=arMk(l);LGT[t](l,E,fh/Q,arCol(shadeHex(col,.96),5),A,op==null?1:op);arRiv(l,A);P.push(...clawScale(l,Q));}
{const _t=lgToe;lgToe=function(P,t,q,fh,col,lv,op){return LEGSTD&&LGT[t]?legToeP(P,t,q,fh,col,op):_t.apply(this,arguments);};}
/* ---- 脚の装甲：腕の装甲と同じ形。k＝種類、i＝0 太もも・1 すね・2 足先・3 太ももの先。油圧の通る背だけ切り欠く ---- */
// 太い体の節（二足・絵からの脚）には、体の外側に出る太さと長さで装甲を組む。body＝節の形
// 面の広さで重みを付けて測る（鋲の数や角の数が変わる軽い形でも、同じ大きさの装甲になるように）
function legLaFit(body,len,w,i){const X=[],Y=[],Z=[];for(const p of body||[])for(const f of p.faces||[]){const V=f.v,n=V.length;let ar=0;for(let k=1;k+1<n;k++){const a=cwV.s(V[k],V[0]),b=cwV.s(V[k+1],V[0]);ar+=cwV.l(cwV.x(a,b));}ar/=n;for(const v of V){X.push([v[0],ar]);{Y.push([v[1],ar,v[0]]);Z.push([Math.abs(v[2]),ar,v[0]]);}}}if(Y.length<24)return null;const q=(A,t)=>{A.sort((a,b)=>a[0]-b[0]);let s=0;for(const a of A)s+=a[1];s*=t;for(const a of A)if((s-=a[1])<=0)return a[0];return A[A.length-1][0];};
  let x0=Math.min(0,q(X,.03)+.1*w),x1=clamp(q(X,.97),len*.7,len);const T=legCfg().t;if(T==='qd_disc'){if(i===1)x0=len*.56;if(i===0)x1=len*.74;}// 大きな円盤の手前で止める
  const k=h=>clamp((h+.03*w)/(.53*w),1,2.4),at=(a,b)=>{const f=A=>A.filter(v=>v[2]>=a&&v[2]<=b),y=f(Y),z=f(Z);if(y.length<12)return null;const lo=q(y,.05),hi=q(y,.95);return{ky:k((hi-lo)/2),kz:k(q(z,.9)),cy:(hi+lo)/2};};
  // 全体の太さと、付け根側・先側の太さ（細くなる節では装甲も細くする）
  const d=x1-x0,m=at(x0+d*.1,x0+d*.9)||at(-9,99),e=(i===2?[m,m]:[at(x0,x0+d*.42)||m,at(x0+d*.58,x1)||m]).map(v=>({ky:clamp(v.ky,m.ky*.72,m.ky*1.12),kz:clamp(v.kz,m.kz*.72,m.kz*1.12),cy:v.cy}));if(m.ky===1&&e[0].ky===1&&e[1].ky===1){m.cy=0;e[0].cy=e[1].cy=0;}return Object.assign(m,{x0,x1,e});}
function legLaP(P,k,i,len,w,body){const q=body&&legLaFit(body,len,w,i);if(q&&(q.ky>1.02||q.kz>1.02||q.x0<0)){const l=[],s=Math.sqrt(q.ky*q.kz);legLaP(l,k,i,q.x1-q.x0,w*s);P.push(...lgMv(l,v=>{const t=clamp((v[0]/(q.x1-q.x0)-.21)/.58,-.2,1.2),L=n=>q.e[0][n]+(q.e[1][n]-q.e[0][n])*t;return[v[0]+q.x0,v[1]*L('ky')/s+L('cy'),v[2]*L('kz')/s];}));
  // 体を巻く鋼の帯（四隅に締め具）：装甲の枠をここで受ける
  if(!/^bip_/.test(legCfg().t)||Math.abs(q.ky-q.kz)>.12||q.ky<1.3)return;const E=arMk(P),X=q.x1-q.x0,hy=.545*w*q.ky,hz=.545*w*q.kz,b=w*.075,t=w*.05,B=[];for(const u of X<w*1.1?[.5]:[.24,.74]){const x=q.x0+X*u;for(const e of[-1,1]){E.cbox(x-b,q.cy+e*hy-(e<0?t:0),-hz*.8,x+b,q.cy+e*hy+(e>0?t:0),hz*.8,t*.2,CWC.G);E.cbox(x-b,q.cy-hy*.8,e*hz-(e<0?t:0),x+b,q.cy+hy*.8,e*hz+(e>0?t:0),t*.2,CWC.G);for(const g of[-1,1]){E.tube([x,q.cy+g*hy*.76,e*(hz+t*.5)],[x,q.cy+g*(hy+t*.5),e*hz*.76],t*.75,CWC.G2,6);B.push([[x,q.cy+g*hy*.5,e*(hz+t)],[0,0,e],w*.028,w*.024,CWC.S]);}}}arRiv(P,B);return;}const l=[],r=len/w,m=Math.max(1,(i===2?1.15:1.7)/r),T=(LEGT[legCfg().t]||{}),NL=!T.tl&&!T.ua&&!T.bip,ii=i===0||i===3?0:i===1?1:-1,L=len*m;
  armGearP(l,k,L,w,ii,ii<0||T.bip||(NL&&ii===1)?0:NL?[L*.48/w*LGW,L*.72/w*LGW]:ii?[L*.36/w*LGW,L*.54/w*LGW]:[L*.45/w*LGW,L*.8/w*LGW],i===1||i===2);const tp=(i===0||i===1)&&/^insect/.test(legCfg().t)?lgTaper(i,L):null;P.push(...(m>1||tp?lgMv(l,v=>{const q=tp?tp(v[0]):1;return[v[0]/m,v[1]*q,v[2]*q];}):l));}
/* ---- 二足の脚（重装の前ひざ・逆関節・長い脚・履帯の足） ---- x＝節の先、y＝前、z＝外。外形の大きさは前と同じ */
function blHull(l,x0,x1,ty,tz,o){o=o||{};const e=Math.min((x1-x0)*.2,ty*.5),a=o.a||.74,b=o.b||.8;return cwSurf(arSec([[x0,ty*a,ty*a,tz*a],[x0+e,ty,ty,tz],[(x0+x1)/2,ty*1.04,ty*1.02,tz*1.04],[x1-e,ty,ty*.97,tz],[x1,ty*b,ty*b,tz*b]]),o.pf||ARB);}
function blSegP(P,st,len,w,col,i){const u=w/LGW,W=LGW,L=len/u,l=[],E=arMk(l),C=CWC,D=clamp(.8+.2*u,.9,1.25),sd=31+i*7+st.length,cv=arCol(col,sd),R=cwRnd(sd*5),A=[],arc=(x,r,h,d)=>arRing(l,x,r,Math.round(14*D),.017,.014,C.S,d);
  if(st==='box'||st==='pod'){const k=i===0?.93:.78,t=W*k,x0=i===0?-W*.85:L*.04,x1=i===0?L*.8:L*.95,X=x1-x0,F=blHull(l,x0,x1,t,t),n=i===0?3:Math.max(2,Math.round(X/.75)),g=X/n,B=[];
    E.lathe([Math.max(0,x0),0,0],'x',[[0,W*.3],[.04,W*.42],[L-Math.max(0,x0)-.08,W*.42],[L-Math.max(0,x0),W*.34]],C.D,18);cwCore(l,F,.88,C.D,[0,.25,.5,.75,1]);
    for(let q=0;q<n;q++){const a=x0+g*q,b=a+g,s={x:.02*(q%2),t:.055};B.push([a,b,-1.42,1.42,[0,2,1][q%3],s],[a,b,1.56,2.44,[1,0,2][q%3],s],[a,b,2.56,4.42,[2,0,1][(q+i)%3],s]);if(q%2===0||q===n-1)B.push([a,b,4.6,7.4,[1,0][q%2],s]);}
    const Q=arPlates(l,F,B,cv,R,D);
    // 重ねた厚い板：前の眉、外と内のほお
    const m=(x0+x1)/2;Q.push(...arPlates(l,F,[[x0+X*.06,m-X*.02,-1.2,1.2,2,{x:.07,t:.09,ch:.05}],[m+X*.04,x1-X*.1,-1.12,1.12,0,{x:.06,t:.075,ch:.05}],[x0+X*.16,x1-X*.16,2.72,3.86,1,{x:.07,t:.08,ch:.06}]],cv,R,D,{st:.2,r:.018}));arAge(l,Q,col,R,2,2);
    // 点検のふた・取っ手・放熱の口・警告の帯
    for(const s of[-1,1]){const G=E.side(s,t*1.04+.075);if(st!=='pod'||s<0){G.hatch(-t*.3,t*.16,m-.02,m+.32,cv[2],{t:.03});for(let q=0;q<4;q++)G.box(-t*.3,-t*.32,x0+X*.24+q*.055,.02,t*.14,x0+X*.24+q*.055+.026,C.K);}}
    {const Z=E.sub(p=>[x1-X*.24+p[1],t*1.02+p[0]+.07,p[2]]);E.cbox(x1-X*.24-.06,t*.8,-t*.52,x1-X*.24+.06,t*1.02+.072,t*.52,.01,C.G2);Z.stripe(-.05,.05,-t*.5,t*.5,6,0,.012);}
    for(const s of[-1,1])E.path([[x0+X*.16,t*.84,s*.1],[x0+X*.16,t+.22,s*.1],[x0+X*.16,t+.22,s*.1]],.018,C.OC,6,1);E.tube([x0+X*.16,t+.21,-.11],[x0+X*.16,t+.21,.11],.02,C.OC,6);
    // 後ろ：むき出しの管と筒
    for(const [z,r,c] of[[-.2,.05,C.G3],[.2,.05,C.G3],[-.07,.034,C.CU],[.07,.034,C.K]])E.tube([x0+X*.12,-t*.99,z],[x1-X*.08,-t*.97,z],r,c,10);for(const x of[.22,.5,.78])E.cbox(x0+X*x-.03,-t*1.06,-.28,x0+X*x+.03,-t*.8,.28,.01,C.G2);
    if(i===0)for(const s of[-1,1])E.cyl([x0+W*.2,t*.5,s*(t+.09)],[x0+X*.62,t*.42,s*(t+.09)],.06,{f:.55,c:C.OC});
    if(i===0){for(const s of[-1,1]){E.cbox(x0+W*.14,t*.38,s>0?t*.9:-t-.1,x0+W*.27,t*.62,s>0?t+.1:-t*.9,.012,C.G2);E.cbox(x0+X*.6,t*.3,s>0?t*.9:-t-.1,x0+X*.66,t*.54,s>0?t+.1:-t*.9,.012,C.G2);}}
    if(st==='pod'){const p0=L*.26,p1=L*.88,y0=-t*.74,y1=t*.66,z=t*1.04+.05;E.rings([[z-.06,.04],[z+.02,0],[z+.2,0],[z+.225,.03]].map(([q,b])=>[[p0+b,y0+.08+b],[p0+.08+b,y0+b],[p1-.08-b,y0+b],[p1-b,y0+.08+b],[p1-b,y1-.08-b],[p1-.08-b,y1-b],[p0+.08+b,y1-b],[p0+b,y1-.08-b]].map(([x,y])=>[x,y,q])),cv[1]);
      const r0=5,cx=(p1-p0-.08)/r0,cy=(y1-y0-.08)/2,r=Math.min(cx,cy)*.36;for(let a=0;a<r0;a++)for(let b=0;b<2;b++){const x=p0+.04+cx*(a+.5),y=y0+.04+cy*(b+.5);E.lathe([x,y,z+.2],'z',[[0,r*1.2],[.05,r*1.2],[.06,r*1.1],[.06,r*.92],[.02,r*.9]],q=>q>2?C.K:C.G2,14);E.lathe([x,y,z+.18],'z',[[0,r*.86],[.03,r*.8],[.085,r*.42],[.1,r*.12]],q=>q>1?'#8a4a34':C.TN,12);}
      for(const x of[p0+.04,p1-.04])for(const y of[y0+.14,0,y1-.14])A.push([[x,y,z+.225],[0,0,1],.02,.016,C.S]);for(const s of[-1,1])for(const x of[p0+.2,p1-.2])E.cbox(x-.05,s>0?y1-.02:y0-.05,z-.12,x+.05,s>0?y1+.05:y0+.02,z+.14,.01,C.G);}
    E.lathe([L-.3*W,0,0],'x',[[0,W*.4],[.02,W*.5],[.1*W,W*.5],[.13*W,W*.42]],q=>q===1?C.G2:C.D,20);arc(L-.3*W,.46*W,0,-1);}
  else if(st==='round'){const r=W*.98,x0=-W*.85,x1=L*.8,X=x1-x0,F=cwSurf(arSec([[x0,r*.8,r*.8,r*.8],[x0+.1,r*.96,r*.96,r*.96],[(x0+x1)/2,r,r,r],[x1-.1,r*.94,r*.94,r*.94],[x1,r*.78,r*.78,r*.78]]),ARR),B=[];E.lathe([0,0,0],'x',[[0,W*.42],[L-.06,W*.42],[L,W*.34]],C.D,18);cwCore(l,F,.9,C.D,[0,.25,.5,.75,1]);
    for(let q=0;q<3;q++)for(let j=0;j<6;j++)B.push([x0+X*q/3,x0+X*(q+1)/3,j*16/6-1.24,j*16/6+1.24,[0,1,2][(q+j)%3],{t:.06}]);const Q=[],V=[];for(const [a,b,j0,j1,c,o] of B){const p=cwPlate(l,F,arU(F.S,a),arU(F.S,b),j0,j1,cv[c],R,o);cwEdge(V,p,.18,.014,C.S);Q.push(p);}arRiv(l,V);
    for(const x of[x0+X/3,x0+X*2/3])E.lathe([x-.035,0,0],'x',[[0,r*.98],[.008,r*1.06],[.062,r*1.06],[.07,r*.98]],cv[2],28);
    Q.push(...arPlates(l,F,[[x0+X*.1,x1-X*.12,-1.3,1.3,2,{x:.09,t:.1,ch:.05}],[x0+X*.14,x1-X*.16,3.0,5.0,0,{x:.09,t:.1,ch:.05}]],cv,R,D,{st:.2,r:.018}));arAge(l,Q,col,R,2,2);
    for(const s of[-1,1]){const G=E.side(s,s>0?r+.11:r+.035);G.hatch(-.12,.14,x0+X*.4,x0+X*.6,cv[1],{t:.03});E.cyl([x0+.2,-r*.72,s*r*.74],[x1-.02,-r*.6,s*r*.7],.06,{f:.55,c:C.OC});}for(const y of[-.13,.13]){E.lathe([x1-.26,r+.07,y],'y',[[0,.075],[.05,.075],[.06,.06],[.04,.055]],q=>q>2?'#d8cfae':C.G2,14);}
    E.lathe([x1-.04,0,0],'x',[[0,r*.76],[.02,r*.82],[.07,r*.8],[.09,r*.6]],C.G2,26);arc(x1+.04,r*.7,0,1);}
  else if(st==='hyd'){const x0=.3*W,x1=L-.32*W,X=x1-x0;// 油圧のすね：左右の梁・太い筒2本・前の当て板
    for(const s of[-1,1]){const zz=[s*W*.42,s*W*.53];E.pl([[x0-.06,-W*.4],[x0+X*.3,-W*.52],[x1-.1,-W*.36],[x1+.08,-W*.26],[x1+.08,W*.2],[x1-.1,W*.3],[x0+X*.3,W*.14],[x0-.06,W*.34]],Math.min(...zz),Math.max(...zz),cv[s>0?0:1],.03,.014);for(let q=0;q<5;q++)A.push([[x0+X*(.1+.19*q),-W*.28,s*W*.53],[0,0,s],.017,.014,C.S]);E.lathe([x0+X*.32,-W*.16,s*W*.53],'z',[[0,.1],[s*.02,.1],[s*.03,.085],[s*.03,.055],[s*.0,.05]],q=>q>2?C.K:C.G2,16);
      E.cyl([x0,W*.12,s*W*.2],[x1+.03,W*.06,s*W*.2],W*.17,{f:.56,c:C.OC});}
    for(const x of[x0+.02,x0+X*.5,x1])E.cbox(x-.05,-W*.42,-W*.44,x+.05,-W*.22,W*.44,.012,C.G2);E.cbox(x0,-W*.34,-W*.16,x1,-W*.2,W*.16,.01,C.G);for(const s of[-1,1])E.tube([x0,-W*.42,s*.06],[x1,-W*.38,s*.06],.026,s>0?C.CU:C.K,8);
    const F=cwSurf(arSec([[x0-.04,W*.5,W*.3,W*.46],[x0+X*.3,W*.62,W*.3,W*.56],[x0+X*.62,W*.5,W*.3,W*.44]]),ARB),Q=arPlates(l,F,[[x0-.02,x0+X*.34,-1.42,1.42,0,{t:.07}],[x0+X*.35,x0+X*.6,-1.42,1.42,2,{t:.07}],[x0-.02,x0+X*.5,1.56,2.7,1,{t:.06}],[x0+X*.04,x0+X*.3,-1.1,1.1,2,{x:.06,t:.07}]],cv,R,D);arAge(l,Q,col,R,2,1);for(const x of[x0+.06,x0+X*.5])for(const s of[-1,1])E.cbox(x-.03,-W*.1,s>0?W*.4:-W*.5,x+.03,W*.5,s>0?W*.5:-W*.4,.008,C.G);
    for(const d of[0,1])E.lathe([d?L-.36*W:.18*W,0,0],'x',[[0,W*.34],[.02,W*.47],[.12*W,W*.47],[.15*W,W*.36]],q=>q===1?C.G2:C.D,20);}
  else{// 足首：芯・前の覆い・左右の円盤・細い油圧
    const t=W*.62;E.lathe([0,0,0],'x',[[0,t*.8],[L*.6,t*.8],[L*.7,t*.95],[L*.92,t*.95],[L,t*.8]],q=>q===2?C.G2:C.D,20);arRing(l,L*.68,t*.86,12,.018,.015,C.S,-1);
    const a=-W*.12,b=L*.78,F=cwSurf(arSec([[a,t*.95,t*.6,t*.8],[(a+b)/2,t*1.18,t*.7,t*1.02],[b,t*.86,t*.6,t*.82]]),ARB),Q=arPlates(l,F,[[a,b,-1.42,1.42,0,{t:.06}],[a,b,1.56,2.44,2,{t:.055}],[a+.05,b-.05,2.56,3.6,1,{t:.055}],[a+(b-a)*.2,b-(b-a)*.2,-.9,.9,2,{x:.06,t:.06}]],cv,R,D);arAge(l,Q,col,R,2,0);
    for(const s of[-1,1]){E.lathe([L*.5,-t*.35,s*t*.9],'z',[[0,.2],[s*.16,.2],[s*.18,.17],[s*.18,.11],[s*.2,.09]],q=>q>2?C.S2:C.G2,18);for(let q=0;q<6;q++){const g=(q+.5)/6*TAU;A.push([[L*.5+Math.cos(g)*.145,-t*.35+Math.sin(g)*.145,s*(t*.9+.178)],[0,0,s],.015,.013,C.S]);}E.cyl([-W*.05,-t*.85,s*t*.4],[L*.92,-t*.95,s*t*.4],.06,{f:.52,c:C.OC});}
    E.cbox(-W*.1,-t*.95,-t*.55,W*.06,-t*.5,t*.55,.012,C.G2);E.cbox(L*.84,-t*1.05,-t*.55,L,-t*.5,t*.55,.012,C.G2);}
  arRiv(l,A);P.push(...clawScale(l,u));}
// 付け根の箱：x＝外へ
function blHouse(P,o,w,col){const u=w/LGW,W=LGW,l=[],E=arMk(l),C=CWC,cv=arCol(col,8),R=cwRnd(19),x0=-(o+.15)/u,x1=-W*.35,X=x1-x0,t=W*.88,F=cwSurf(arSec([[x0,t,t,t*1.05],[x1-.14,t*.98,t*.95,t*1.02],[x1,t*.84,t*.84,t*.9]]),ARB),B=[],n=Math.max(1,Math.round(X/.6));cwCore(l,F,.9,C.D,[0,.5,1]);
  for(let q=0;q<n;q++){const a=x0+X*q/n,b=x0+X*(q+1)/n;B.push([a,b,-1.42,1.42,q%2?1:0],[a,b,1.56,2.44,2],[a,b,2.56,4.42,q%2?0:1],[a,b,4.6,7.4,2]);}const Q=arPlates(l,F,B,cv,R,1,{t:.06});if(X>.3)Q.push(...arPlates(l,F,[[x0+X*.1,x1-X*.15,-1.1,1.1,2,{x:.06,t:.08}],[x0+X*.12,x1-X*.2,2.8,3.9,0,{x:.06,t:.07}]],cv,R,1));arAge(l,Q,col,R,2,1);
  E.lathe([x1-.06,0,0],'x',[[0,t*.8],[.04,t*.82],[.1,t*.8],[.12,t*.66],[.16,t*.62]],i=>i===1?C.OC:C.G2,28);arRing(l,x1+.045,t*.73,18,.02,.016,C.S);for(const s of[-1,1])E.path([[x0+.02,-t*.5,s*(t+.06)],[x0+X*.5,-t*.62,s*(t+.12)],[x1,-t*.4,s*t*.9]],.032,s>0?C.CU:C.K,8,3);P.push(...clawScale(l,u));}
// 広い爪の足：前3本・横2本・後ろの蹴爪
function blClaw(P,q0,fh,col,b){const Q=q0*1.25,h=fh/Q,l=[],E=arMk(l),C=CWC,cv=arCol(col,12),A=[],O=(y,a,b2)=>[[-a,y,-b2*.6],[-a*.6,y,-b2],[a*.6,y,-b2],[a,y,-b2*.6],[a,y,b2*.6],[a*.6,y,b2],[-a*.6,y,b2],[-a,y,b2*.6]],L=(b==='d'?1.96:1.72);
  E.rings([O(-h,.5,.52),O(-h+.02,.56,.58),O(-h*.62,.56,.58),O(-h*.5,.46,.48)],C.D);E.rings([O(-h*.6,.5,.54),O(-h*.54,.55,.6),O(-h*.26,.5,.54),O(-h*.16,.4,.44)],cv[0]);E.lathe([0,-h*.3,0],'y',[[0,.36],[h*.08,.4],[h*.22,.4],[h*.3,.34]],C.G2,20);lgRingY(l,-h*.08,.36,12,.022,.018,1);for(let k=0;k<8;k++){const a=(k+.5)/8*TAU;A.push([[Math.cos(a)*.44,-h*.2,Math.sin(a)*.48],[Math.cos(a)*.5,1,Math.sin(a)*.5],.024,.02,C.S]);}
  for(const [z,a,k] of[[-.36,-.12,1],[0,0,1.08],[.36,.12,1]])lgDigit(l,{x:.38,y:-h*.5,z,a,L:(L-.38)*k,w:.34,h,yk:-h*.52,c:[cv[k>1?0:1],cv[2]]});
  for(const s of[-1,1])lgDigit(l,{x:.12,y:-h*.55,z:s*.46,a:s*1.0,L:.92,w:.28,h,yk:-h*.58,c:[cv[1],cv[2]]});
  lgDigit(l,{x:-.4,y:-h*.55,z:0,a:Math.PI,L:.86,w:.3,h,yk:-h*.58,c:[cv[0],cv[2]]});
  for(const s of[-1,1])E.cyl([-.12,.04,s*.4],[-.46,-h*.4,s*.3],.05,{f:.5,c:C.OC});arRiv(l,A);P.push(...clawScale(l,Q));}
// 履帯の足の部品
function blPlate(P,q,fh){const {rr}=bipTrkDim(q,fh),pl=rr*.5,th=rr*.12,b=q*.56,C=CWC,l=[],E=arMk(l),k=1/q;E.cbox(-pl*.47*k,0,-b*k,pl*.47*k,th*k,b*k,.012,'#33322e');E.cbox(-pl*.13*k,th*k,-b*k*.98,pl*.13*k,th*2*k,b*k*.98,.012,C.G);for(const s of[-1,1]){E.box(-pl*.5*k,-th*.5*k,s*b*k*.5-.05,pl*.5*k,.01,s*b*k*.5+.05,C.G2);E.tube([pl*.46*k,-th*.1*k,s*b*k*.86-.07],[pl*.46*k,-th*.1*k,s*b*k*.86+.07],th*.6*k,C.G3,6);E.pl([[-pl*.2*k,.0],[pl*.2*k,.0],[pl*.1*k,-th*1.9*k],[-pl*.1*k,-th*1.9*k]],s*.12-.02,s*.12+.02,C.G2,.004,.003);}P.push(...clawScale(l,q));}
function blTWheel(P,hw){const l=[],E=arMk(l),C=CWC,A=[];for(const s of[-1,1]){E.lathe([0,0,s*hw*.5],'z',[[-hw*.34,.5],[-hw*.32,.98],[hw*.3,1],[hw*.33,.9],[hw*.33,.78],[hw*.16,.72],[hw*.1,.42],[hw*.3,.36],[hw*.46,.28],[hw*.48,.1]].map(p=>[p[0]*s,p[1]]),i=>i===1?C.K:i<4?C.G:i<7?'#6a665a':C.G2,26);for(let i=0;i<8;i++){const a=i/8*TAU;A.push([[Math.cos(a)*.57,Math.sin(a)*.57,s*hw*.66],[0,0,s],.045,.04,C.S]);}}E.tube([0,0,-hw*.9],[0,0,hw*.9],.24,C.D,12);arRiv(l,A);P.push(...l);}
function blTSide(P,len,w1,q,col){const u=q/.62,l=[],E=arMk(l),C=CWC,k=1/u,z0=q*.66*k,z1=q*.8*k,L=len*k,H=w1*1.05*k,cv=arCol(col,14),A=[],a=L*.05,b=L*.92,pl=(O,za,zb,c)=>E.pl(O,za,zb,c,.04,.016);
  pl([[a,-H*.7],[a+H*.35,-H],[b-H*.35,-H],[b,-H*.7],[b,H*.7],[b-H*.35,H],[a+H*.35,H],[a,H*.7]],z0,z1,cv[1]);pl([[a+.08,-H*.62],[a+H*.4,-H*.84],[(a+b)/2-.02,-H*.84],[(a+b)/2-.02,H*.84],[a+H*.4,H*.84],[a+.08,H*.62]],z1-.01,z1+.06,cv[0]);pl([[(a+b)/2+.02,-H*.84],[b-H*.4,-H*.84],[b-.08,-H*.62],[b-.08,H*.62],[b-H*.4,H*.84],[(a+b)/2+.02,H*.84]],z1-.01,z1+.06,cv[2]);pl([[a+(b-a)*.28,-H*.4],[a+(b-a)*.66,-H*.4],[a+(b-a)*.7,0],[a+(b-a)*.66,H*.4],[a+(b-a)*.28,H*.4],[a+(b-a)*.24,0]],z1+.05,z1+.12,cv[0]);
  for(let i=0;i<=6;i++)for(const s of[-1,1])A.push([[a+H*.42+(b-a-H*.84)*i/6,s*H*.74,z1+.06],[0,0,1],.022,.018,C.S]);for(const x of[.34,.6])for(const s of[-1,1])A.push([[a+(b-a)*x,s*H*.28,z1+.12],[0,0,1],.026,.022,C.S]);
  const G=E.sub(p=>[p[2],p[1],z1+.12+p[0]]);for(let i=0;i<4;i++)G.box(0,-H*.16,a+(b-a)*(.42+i*.03),.012,H*.16,a+(b-a)*(.42+i*.03)+.03,C.K);const Z=E.sub(p=>[b-.16+p[1],p[2],z1+.06+p[0]]);Z.stripe(-.05,.05,-H*.55,H*.55,7,0,.012);arRiv(l,A);P.push(...clawScale(l,u));}
// 履帯の覆い（1×1×1 で組み、辺の長さに伸ばす）：上のどろよけと、横のすそ板（+y が外の縁、+z が外の面）
function blFender(P,col){const E=arMk(P),cv=arCol(col,16),n=5,A=[];E.box(0,-.4,-.5,1,.2,.5,cv[1]);for(let i=0;i<n;i++){const a=i/n+.006,b=(i+1)/n-.006,m=i%3===1;E.rings([[.2,0],[.46,0],[.56,.012]].map(([y,q])=>[[a+q,y,-.46+q*2],[b-q,y,-.46+q*2],[b-q,y,.4-q*2],[a+q,y,.4-q*2]]),cv[m?2:0]);if(m){E.box(a+.03,.5,-.26,b-.03,.86,.2,cv[1]);for(const z of[-.2,.02])E.box(a+.045,.84,z,b-.045,1.12,z+.09,CWC.G2);}else for(const z of[-.24,.1])E.box(a+.02,.5,z,b-.02,.74,z+.05,CWC.G2);for(const x of[a+.018,b-.026])for(const z of[-.4,.33])E.box(x,.5,z,x+.008,.8,z+.022,CWC.S);}
  for(const z of[-.5,.4])E.box(0,.2,z,1,.82,z+.045,CWC.G2);for(let i=0;i<=n;i++){const x=clamp(i/n-.011,0,.978);E.box(x,.3,-.48,x+.022,.92,.44,CWC.G);for(const z of[-.34,0,.28])E.box(x+.006,.9,z,x+.016,1.12,z+.03,CWC.S);}}
function blYel(P){const E=arMk(P),n=10;E.box(0,-.5,-.5,1,.5,.5,CWC.D);for(let i=0;i<n;i++)if(i%2===0)E.box(i/n+.01,-.56,-.4,(i+1)/n-.01,.56,.62,CWC.OC);}
function blSkirt(P,col){const E=arMk(P),cv=arCol(shadeHex(col,.94),17),n=4,A=[];E.box(0,-.5,-.5,1,.5,.1,CWC.D);for(let i=0;i<n;i++){const a=i/n+.006,b=(i+1)/n-.006;E.rings([[.1,0],[.42,0],[.5,.012]].map(([z,q])=>[[a+q,-.36+q*3,z],[a+.03,-.5+q*3,z],[b-.03,-.5+q*3,z],[b-q,-.36+q*3,z],[b-q,.5-q*3,z],[a+q,.5-q*3,z]]),cv[(i*2+1)%3]);for(const [x,y] of[[a+.03,.34],[b-.03,.34],[a+.04,-.3],[b-.04,-.3]])E.box(x-.007,y-.03,.5,x+.007,y+.03,.68,CWC.S);}for(const y of[.44])E.box(0,y,.45,1,.5,.75,CWC.G2);}
// 履帯の足首：すねの先を受ける軸受けと、車輪の台へ下りる梁
function blTrkAnkle(P,q,col){const l=[],E=arMk(l),C=CWC,cv=arCol(col,18),A=[];E.cbox(-.42,-.36,-.3,.42,.08,.3,.03,C.D);for(const s of[-1,1]){E.pl([[-.48,-.4],[.48,-.4],[.5,-.05],[.3,.3],[-.3,.3],[-.5,-.05]],s>0?.3:-.4,s>0?.4:-.3,cv[s>0?0:1],.05,.015);E.lathe([0,.02,s*.4],'z',[[0,.2],[s*.03,.2],[s*.045,.17],[s*.045,.1],[s*.07,.09]],i=>i>2?C.S2:C.G2,18);for(let i=0;i<6;i++){const a=i/6*TAU;A.push([[Math.cos(a)*.145,.02+Math.sin(a)*.145,s*.445],[0,0,s],.018,.014,C.S]);}for(const x of[-.36,.36])A.push([[x,-.28,s*.4],[0,0,s],.024,.018,C.S]);E.cyl([s*.2,.2,0],[s*.44,-.32,0],.06,{f:.5,c:C.OC});}
  E.tube([-.46,-.3,0],[.46,-.3,0],.1,C.G2,12);for(const x of[-.3,.3])E.cbox(x-.05,-.46,-.42,x+.05,-.34,.42,.012,C.G2);arRiv(l,A);P.push(...clawScale(l,q));}
// 二足の履帯の足の寸法（形を作る所と動かす所の両方が使う）
function bipTrkDim(q,fh){const a=q*1.7,rr=fh*.48,cy=-fh*.5;return{a,rr,cy,Pm:4*a+2*Math.PI*rr};}
