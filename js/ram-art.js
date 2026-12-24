'use strict';
/* ==== 前方の体当たり武器「ラム」8種類の形（作者の指示 2026-12-24） ====
   象の牙・トリケラトプスの飾り角・大きな牙・破城槌・ドリルと、足した3つ（くさびの衝角・一角の槍・とげのローラー）。
   ここは描くだけ。付け方・ぶつかる働き・値段は js/ram.js。melee.js の後に読む。
   座標：x＝車両の前へ、y＝上、z＝横（真ん中が0）、原点は付けた面。x<0 は車体の中へ伸びる受け（面が丸くても、すき間が出ないように）。
   動く所（ドリル・あご・槌・ローラー）は mv(種類, 軸の点[x,y,z], 描く関数) で分けて出し、ram.js が動かす。
   g＝左右の幅（0＝中央に寄せた姿、m）。長い物（牙・槌・ドリル・槍）は左右の2本に分かれて離れ、一体の物（盾・あご・衝角・ローラー）は横へ伸びて、板・歯・とげの数が増える（作者の指示 2026-12-25）。
   細部の大きさは幅が変わっても同じ
   色：C（地の色）で描いた殻は塗装が着く。刃・牙・角の先・油圧は鋼のまま（nd）。文字・番号・印は付けない。錆色は使わない */
const RMC={st:'#4d5153',sd:'#303436',sl:'#858b8d',ch:'#b9bdbc',ed:'#d3d6d3',bk:'#1b1d1e',rb:'#232423',iv:'#b8ad95',iv2:'#a3987f',cu:'#8a6a4c',am:'#d89a3a'};
/* ---- 道具 ---- */
// 四角い板：4点（まわり順）と厚み t。面取り付き（ふちを k だけ内へ）
function rmSlab(E,Q,t,c,k){k=k==null?.018:k;const n=norm(v3.cross([0,1,2].map(i=>Q[1][i]-Q[0][i]),[0,1,2].map(i=>Q[Q.length-1][i]-Q[0][i]))),m=[0,1,2].map(i=>Q.reduce((a,p)=>a+p[i],0)/Q.length),up=(a,s)=>Q.map(p=>{const d=[0,1,2].map(i=>m[i]-p[i]),l=Math.hypot(...d)||1;return[0,1,2].map(i=>p[i]+d[i]/l*s+n[i]*a);});const T=E.T,A=up(0,0),B=up(t-Math.min(k,t*.5),0),D=up(t,k),o=T([0,1,2].map(i=>m[i]+n[i]*t*.4)),N=Q.length,ce=shadeHex(c,1.2),F=[polyFace(D.map(T),c,o),polyFace(A.map(T),c,o)];for(let i=0;i<N;i++){const j=(i+1)%N;F.push(polyFace([A[i],A[j],B[j],B[i]].map(T),c,o),polyFace([B[i],B[j],D[j],D[i]].map(T),ce,o));}const p=partOf(F);E.A.push(p);return p;}
// 向き d の側へ厚みが出る板。q＝面から浮かせる高さ
function rmPl(E,Q,d,t,c,k,q){const X=Q=>v3.cross([0,1,2].map(i=>Q[1][i]-Q[0][i]),[0,1,2].map(i=>Q[Q.length-1][i]-Q[0][i]));if(v3.dot(X(Q),d)<0)Q=Q.slice().reverse();const n=norm(X(Q));if(q)Q=Q.map(p=>p.map((v,i)=>v+n[i]*q));return rmSlab(E,Q,t,c,k);}
// 曲線の上の点と、ある所の輪
const rmMid=(C,t)=>{const f=clamp(t,0,1)*(C.length-1),i=Math.min(C.length-2,Math.floor(f)),u=f-i;return[0,1,2].map(k=>C[i][k]+(C[i+1][k]-C[i][k])*u);};
// 節の重なった角・牙：n 節の殻が根元から先へ重なり、先は磨いた鋼。r(t)＝太さ
function rmHorn(E,A,r0,r1,o){o=o||{};const D=wmCv(A,8),n=o.n||6,tp=o.tip||.34,q=o.q||14,R=t=>r1+(r0-r1)*Math.pow(1-t,o.pw||.8),cs=o.c||[E.C.c,E.C.hi],sub=(a,b,m)=>[...Array(m)].map((_,i)=>rmMid(D,a+(b-a)*i/(m-1)));
  // 芯
  wmTb(E,sub(0,1-tp*.9,14),i=>R(i/13*(1-tp*.9))*.86,RMC.sd,q);
  for(let i=0;i<n;i++){const a=(1-tp)*i/n,b=(1-tp)*(i+1)/n+.006,g=(b-a),P=[a,a+.008,a+g*.5,b-g*.24,b-g*.18,b-.004,b].map(t=>rmMid(D,t)),k=[.9,1,1.01,1.03,1.11,1.11,.96];wmTb(E,P,j=>R(a+g*[0,.03,.5,.76,.82,.98,1][j])*k[j],cs[i%cs.length],q);
    // 節のふちの留め：上下左右に4つ
    if(!o.nb){const m=rmMid(D,b-g*.1),e=rmMid(D,b),d=norm([0,1,2].map(z=>e[z]-m[z])),u=norm(v3.cross(d,[0,.31,.95])),w=v3.cross(d,u),r=R(b)*1.08;for(let h=0;h<6;h++){const x=h*TAU/6+.4,v=[0,1,2].map(z=>u[z]*Math.cos(x)+w[z]*Math.sin(x)),s=Math.max(.008,r*.075);E.tube([0,1,2].map(z=>m[z]+v[z]*r*.9),[0,1,2].map(z=>m[z]+v[z]*(r+s*.9)),s,RMC.sl,6);}}}
  // 先：口金の輪と、磨いた先端
  const a=1-tp,T=sub(a-.01,1,12);wmTb(E,sub(a-.03,a+.03,5),i=>R(a)*[1.02,1.16,1.18,1.16,1][i],RMC.st,q);wmTb(E,T,i=>i===11?.004:R(a+(1-a)*i/11)*Math.pow(1-i/11*.86,.62),i=>o.tc||(i<3?RMC.iv2:i<8?RMC.iv:RMC.ch),q);return{D,R};}
// 曲線に巻く締め金と、耳（油圧の受け）。戻り値＝耳の穴の場所
function rmClamp(E,H,t,w,up){const p=rmMid(H.D,t-w),q=rmMid(H.D,t+w),m=rmMid(H.D,t),r=H.R(t)*1.16;wmTb(E,[p,p.map((v,i)=>v+(q[i]-v)*.12),p.map((v,i)=>v+(q[i]-v)*.88),q],i=>r*(i%3?1.06:.98),RMC.st,16);const e=[m[0]+up[0]*(r+.05),m[1]+up[1]*(r+.05),m[2]+up[2]*(r+.05)];for(const s of[-1,1])E.pl([[m[0]-.06,m[1]+up[1]*r*.7],[m[0]+.06,m[1]+up[1]*r*.7],[e[0]+.035,e[1]+up[1]*.035],[e[0]-.035,e[1]+up[1]*.035]],Math.min(m[2]+s*.045,m[2]+s*.065),Math.max(m[2]+s*.045,m[2]+s*.065),RMC.st,.01,.003);E.tube([e[0],e[1],m[2]-.08],[e[0],e[1],m[2]+.08],.02,RMC.sl,8);return[e[0],e[1],m[2]];}
// 小さな座標：中では x＝向き d、y＝上 u、z＝横
function rmAim(E,P,d,u){d=norm(d);const w=norm(v3.cross(d,u||[0,1,0])),y=v3.cross(w,d);return E.sub(p=>[0,1,2].map(i=>P[i]+d[i]*p[0]+y[i]*p[1]+w[i]*p[2]));}
// 左右の1台ぶん：付け根の面（x＝.17）を基準に k 倍し、横へ z ずらす。m＝-1 で鏡写し
const rmUnit=(E,z,k,m)=>k===1&&!z&&m!==-1?E:E.sub(p=>[.17+(p[0]-.17)*k,p[1]*k,z+p[2]*k*(m||1)]);
// 曲線 D に沿う鍛造の形。S(t)＝[上下の半分, 横の半分, 角の落とし方]。t0〜t1 の間を m 個の断面で
function rmLoft(E,D,t0,t1,m,S,c){const R=[];let u=[0,1,0];for(let i=0;i<m;i++){const t=t0+(t1-t0)*i/(m-1),p=rmMid(D,t),a=rmMid(D,Math.max(0,t-.02)),b=rmMid(D,Math.min(1,t+.02)),d=norm(v3.sub(b,a)),w=norm(v3.cross(d,u));u=v3.cross(w,d);const [h,v,k]=S(t,i/(m-1));R.push(rmOct(0,0,h,v,k==null?.5:k).map(([,y,z])=>[0,1,2].map(q=>p[q]+u[q]*y+w[q]*z)));}return E.rings(R,c);}
// ボルト1本：P から d の向きへ頭が出る
const rmBo=(E,P,d,r,c)=>{const n=norm(d);E.tube([0,1,2].map(i=>P[i]-n[i]*r*.4),[0,1,2].map(i=>P[i]+n[i]*r*.85),r,c||RMC.sl,6);};
// 掘削機の爪のような、差し込み式の歯：鋳物の受け・かぶせた歯・横に通した留めピン。x＝先へ、L＝長さ、h・b＝厚みと幅の半分
function rmTooth(E,L,h,b,o){o=o||{};const q=(x,a,c,k)=>rmOct(x,0,h*a,b*c,k==null?.55:k);
  E.rings([q(-L*.12,1.02,1.05,.6),q(L*.14,1.06,1.08,.6),q(L*.2,.94,.98,.6)],o.ad||RMC.st);
  E.rings([q(L*.19,1.12,1.14,.62),q(L*.23,1.2,1.2,.62),q(L*.4,.9,.98,.42),q(L*.5,.77,.87,.38)],RMC.sl);
  E.rings([q(L*.49,.8,.9,.38),q(L*.68,.5,.64,.3),q(L*.86,.2,.32,.25),q(L,.015,.03,.2)],RMC.ed);
  const r=Math.min(h,b)*.3;for(const s of[-1,1])E.tube([L*.32,0,s*b*1],[L*.32,0,s*b*1.24],r,RMC.sd,8);
  if(o.rg)E.rings([[[L*.24,h*1.1,-b*.16],[L*.24,h*1.1,b*.16],[L*.24,h*1.42,0]],[[L*.8,h*.36,-b*.05],[L*.8,h*.36,b*.05],[L*.8,h*.5,0]]],RMC.sl);}
// 受け：上下2本の箱桁を縦の柱と斜めの棒でつないだ枠。車体の中へ入る押し桁と、車台の下へ回る支えつき。w＝幅の半分（広いほど柱が増える）
function rmBase(E,h,w,o){o=o||{};const C=E.C,y=o.y||0,b=.085,wi=h-b*2,z0=Math.min(w*.62,.8);
  E.cbox(-.05,y-h+.02,-w+.02,.02,y+h-.02,w-.02,.01,RMC.sd);
  for(const k of[-1,1]){const yy=y+k*(h-b);E.cbox(-.01,yy-b,-w,.17,yy+b,w,.022,C.c);
    // 桁の前の当て板：継ぎ目ごとに分かれ、四隅をボルトで留める
    const n=Math.max(2,Math.round(w*2/.52)),d=(w*2-.16)/n;for(let i=0;i<n;i++){const a=-w+.08+d*i+.012,e=a+d-.024;E.cbox(.165,yy-.055,a,.186,yy+.055,e,.006,i%2?C.lo:C.hi);wmRv(E,[[.186,yy+.03,a+.035],[.186,yy-.03,a+.035],[.186,yy+.03,e-.035],[.186,yy-.03,e-.035]],.0125,RMC.sl);}
    for(const s of[-1,1]){const a=[s*(w-.03),s*(w+.03)].sort((p,q)=>p-q);E.cbox(-.02,yy-b-.014,a[0],.184,yy+b+.014,a[1],.01,RMC.st);for(const u of[-.05,.05])for(const x of[.035,.13])rmBo(E,[x,yy+u,s*(w+.03)],[0,0,s],.014);}}
  // 縦の柱（溝形）と、間の斜めの棒
  const n=Math.max(2,Math.round(w*2/.5)),Z=i=>-w+.1+(w*2-.2)*i/n;for(let i=0;i<=n;i++){const z=Z(i);E.cbox(.015,y-wi,z-.05,.05,y+wi,z+.05,.006,RMC.st);for(const s of[-1,1])E.cbox(.04,y-wi,z+s*.05-.011,.125,y+wi,z+s*.05+.011,.004,RMC.st);
    for(const k of[-1,1])E.pl([[.04,y+k*wi],[.165,y+k*wi],[.13,y+k*(wi-.09)],[.04,y+k*(wi-.12)]],z-.012,z+.012,C.lo,.008,.003);
    if(i<n){const a=i%2?1:-1;E.tube([.06,y-a*wi*.9,z+.07],[.06,y+a*wi*.9,Z(i+1)-.07],.022,RMC.st,7);}}
  for(const s of[-1,1]){const z=s*z0;
    // 押し桁（車体へ）：継ぎ手の板とピン
    E.cbox(-.75,y-h*.42,z-.075,-.02,y+h*.1,z+.075,.015,RMC.sd);E.cbox(-.12,y-h*.54,z-.115,-.02,y+h*.22,z+.115,.012,RMC.st);
    // 車台の下へ回る斜めの支え
    const v=s*Math.min(w*.8,.95),yb=y-h;E.tube([.05,yb+.1,v],[-.95,yb-.16,v*.9],.05,RMC.st,10);E.tube([-.2,yb+.035,v*.98],[-.34,yb-.0,v*.965],.066,RMC.sl,10);
    E.pl2&&E.pl([[-.03,yb+.2],[.13,yb+.2],[.13,yb+.02],[.07,yb-.05],[-.0,yb-.03]],v-.085,v-.062,RMC.st,.02,.004);E.pl([[-.03,yb+.2],[.13,yb+.2],[.13,yb+.02],[.07,yb-.05],[-.0,yb-.03]],v+.062,v+.085,RMC.st,.02,.004);E.tube([.05,yb+.06,v-.1],[.05,yb+.06,v+.1],.03,RMC.sl,10);}
  const v=Math.min(w*.8,.95);E.tube([-.34,y-h,-v*.965],[-.34,y-h,v*.965],.036,RMC.sd,8);}
// 油圧の分配箱：つなぎ口の並ぶ箱。P＝面の点（x＝前へ）
function rmVal(E,x,y,z,n){n=n||3;const w=.05+n*.045;E.cbox(x-.01,y-.07,z-w,x+.1,y+.07,z+w,.01,RMC.st);for(let i=0;i<n;i++){const q=z-w+.05+i*(w*2-.1)/(n-1||1);E.tube([x+.09,y+.02,q],[x+.135,y+.02,q],.022,RMC.sl,6);E.tube([x+.05,y+.06,q],[x+.05,y+.1,q],.018,RMC.cu,6);}}
// 三角の支え板（根元から前へ）：x0〜x1、高さ h0→h1、横 z
const rmRib=(E,x0,x1,y0,y1,z,c,t)=>{t=t||.018;E.pl([[x0,y0],[x1,y0+(y1-y0)*.62],[x1,y1],[x0,y1]],z-t,z+t,c,.02,.005);};
// 八角の筒の断面
const rmOct=(x,y,h,w,k)=>[[-1,k],[-k,1],[k,1],[1,k],[1,-k],[k,-1],[-k,-1],[-1,-k]].map(([a,b])=>[x,y+a*h,b*w]);
// 油の管（つなぎ口つき）
const rmHo=(E,P,r)=>{r=r||.02;E.path(P,r,RMC.rb,7,4);for(const [a,b] of[[P[0],P[1]],[P[P.length-1],P[P.length-2]]]){const m=a.map((v,i)=>v+(b[i]-v)*.28/Math.max(.28,Math.hypot(...a.map((v,j)=>b[j]-v))/.3+.0));E.tube(a,a.map((v,i)=>v+(b[i]-v)*Math.min(.45,.07/(Math.hypot(...a.map((v,j)=>b[j]-v))||1))),r*1.45,RMC.sl,6);}};
// 輪に並ぶボルト（x の面に、中心 y,z・半径 r）
const rmCi=(E,x,y,z,r,n,s,c)=>wmRv(E,[...Array(n)].map((_,i)=>[x,y+Math.sin(i*TAU/n)*r,z+Math.cos(i*TAU/n)*r]),s||.014,c||RMC.sl);
// らせんの刃：中心は x 軸（y,z）。f(t)＝[x, 根元の半径, 刃の高さ]
function rmHelix(E,y,z,f,turn,a0,n,th,c,ce){const F=[],T=E.T,G=[...Array(n+1)].map((_,i)=>{const t=i/n,[x,r,h]=f(t),a=a0+turn*TAU*t,p=(rr,dx)=>[x+dx,y+Math.cos(a)*rr,z+Math.sin(a)*rr];return[p(r*.9,-th),p(r+h*.72,-th*.55),p(r+h,0),p(r+h*.72,th*.55),p(r*.9,th)];});
  for(let i=0;i<n;i++){const o=[0,1,2].map(k=>(G[i][0][k]+G[i][4][k]+G[i+1][0][k]+G[i+1][4][k])/4);for(let j=0;j<4;j++)F.push(polyFace([G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]].map(T),j===1||j===2?ce:c,T(o)));}
  for(const g of[G[0],G[n]])F.push(polyFace(g.map(T),c,T(g===G[0]?G[1][2]:G[n-1][2])));const p=partOf(F);E.A.push(p);return p;}
// 2台に離したときの、真ん中のつなぎ：左右の間を埋める重ねの装甲。w＝幅の半分
function rmMidArm(E,w,y1,y0,t){const C=E.C;if(w<.09)return;
  if(t==='b'){// 槌：左右を結ぶ太い梁と、締め輪
    E.cbox(.15,y0,-w,.22,y1,w,.015,RMC.sd);E.lathe([.36,.02,-w-.1],'z',[[0,.115],[w*2+.2,.115]],C.c,20);const n=Math.max(1,Math.round(w/.3));for(let i=0;i<=n;i++){const z=-w+.02+(w*2-.04)*i/n;E.lathe([.36,.02,z-.045],'z',[[0,.13],[.008,.145],[.082,.145],[.09,.13]],RMC.st,20);E.pl([[.18,-.25],[.3,-.25],[.42,-.05],[.42,.09],[.3,.31],[.18,.31]],z-.016,z+.016,RMC.st,.03,.004);for(const y of[-.11,.15])rmBo(E,[.3,y,z+.016],[0,0,1],.016);}for(const y of[.27,-.21])E.tube([.26,y,-w-.08],[.26,y,w+.08],.028,RMC.sl,10);return;}
  if(t==='d'){// ドリル：共用の油の分配箱と、左右へ渡る管
    E.cbox(.15,y0,-w,.3,y1-.1,w,.02,C.c);const n=Math.max(1,Math.round(w/.36));for(let i=0;i<n;i++){const a=-w+w*2*i/n+.05,b=-w+w*2*(i+1)/n-.05;E.cbox(.29,y0+.05,a,.325,-.02,b,.008,C.hi);for(let k=0;k<4;k++)E.cbox(.32,y0+.075+k*.036,a+.04,.332,y0+.092+k*.036,b-.04,.003,RMC.bk);rmVal(E,.29,.09,(a+b)/2,b-a>.3?4:3);}for(let k=0;k<3;k++)E.tube([.2+k*.06,y1-.04,-w-.12],[.2+k*.06,y1-.04,w+.12],.02,k%2?RMC.cu:RMC.sl,9);for(let i=0;i<=n;i++){const z=-w+.03+(w*2-.06)*i/n;E.cbox(.17,y1-.1,z-.02,.36,y1-.015,z+.02,.005,RMC.st);}return;}const n=Math.max(1,Math.round(w*2/.6)),d=w*2/n;E.cbox(.15,y0,-w,.26,y1,w,.015,RMC.sd);for(let i=0;i<n;i++){const a=-w+d*i+.01,b=a+d-.02,h=(y1-y0)/2;for(const [p,q,c] of[[y0+h-.01,y1+.02,C.c],[y0-.02,y0+h+.02,C.hi]]){const f=c===C.c;rmPl(E,[[f?.22:.36,f?q:q,a],[f?.22:.36,q,b],[f?.38:.24,p,b],[f?.38:.24,p,a]],[1,f?.4:-.3,0],.045,c,.016);}for(const z of[a+.045,b-.045])for(const y of[y0+h*.35,y1-h*.35])rmBo(E,[y>y0+h?.355:.35,y,z],[1,y>y0+h?.4:-.3,0],.014);}}
/* ---- 8種類の形。返り値＝[先の x, 横の半分の幅, 下の y, 上の y] ---- */
// 長い物の1台：g が 0 なら真ん中に大きな1台、離すと k 倍の2台
const rmTwo=(g,k,z0,f)=>g>0?[-1,1].map(s=>f(s*(z0+g),k,s)):[f(0,1,1)];
const RMART={
 // 機械の象の牙：枠に据えた首振りの受けから、装甲の節を重ねて下へ回り、前上がりに反る鍛造の牙。左右の2本が離れる
 tusk(E,mv,g){const C=E.C,z0=.4+g;rmBase(E,.46,z0+.38);
  // 真ん中のつなぎ：左右の間を埋める、段の重なる額の装甲
  const cw=z0-.27;if(cw>.18){const n=Math.max(1,Math.round(cw*2/.62)),d=cw*2/n;E.cbox(.16,-.2,-cw,.3,.34,cw,.02,RMC.sd);for(let i=0;i<n;i++){const a=-cw+d*i+.012,b=a+d-.024,m=(a+b)/2;
    for(const [x0,x1,y0,y1,c] of[[.24,.44,.16,.42,C.c],[.36,.54,-.04,.2,C.hi],[.34,.5,-.26,.0,C.lo]]){rmPl(E,[[x0,y1,a],[x0,y1,b],[x1,y0,b],[x1,y0,a]],[1,.6,0],.045,c,.018);const N=norm([y1-y0,x1-x0,0]);for(const z of[a+.05,b-.05])for(const t of[.18,.82]){const x=x0+(x1-x0)*t+N[0]*.045,y=y1+(y0-y1)*t+N[1]*.045;rmBo(E,[x,y,z],N,.014);}}
    // 押し棒：重ねの板の前を通る太い梁
    E.tube([.585,.17,a-.02],[.585,.17,b+.02],.042,RMC.sl,14);for(const z of[a+.12,b-.12])E.pl([[.44,.1],[.6,.1],[.645,.17],[.6,.23],[.4,.23]],z-.018,z+.018,RMC.st,.02,.004);
    // 下の面の冷却の羽
    for(let k=0;k<4;k++)E.cbox(.16,-.36+k*.03,a+.05,.42,-.348+k*.03,b-.05,.003,RMC.st);}}
  else{E.cbox(.1,-.3,-.1,.42,.26,.1,.02,C.lo);for(const y of[-.2,-.02,.16])E.cbox(.4,y-.05,-.13,.44,y+.05,.13,.008,RMC.st);}
  for(const s of[-1,1]){const z=s*z0,P=[.46,-.06];
   // 受け：頬の板2枚・首の軸・軸のふた
   for(const q of[-1,1]){const a=[z+q*.2,z+q*.255].sort((x,y)=>x-y);E.pl([[.15,-.36],[.4,-.32],[.6,-.18],[.62,.02],[.5,.16],[.3,.3],[.15,.34]],...a,C.c,.05,.01);const o=[z+q*.255,z+q*.275].sort((x,y)=>x-y);E.lathe([P[0],P[1],o[0]],'z',[[0,.135],[.02,.135]],RMC.st,20);for(let i=0;i<8;i++){const t=i*TAU/8;rmBo(E,[P[0]+Math.cos(t)*.105,P[1]+Math.sin(t)*.105,z+q*.275],[0,0,q],.014);}E.tube([P[0],P[1],z+q*.27],[P[0],P[1],z+q*.31],.055,RMC.sl,14);
    for(const [x,y] of[[.22,-.24],[.22,.2],[.36,.14],[.34,-.24]])rmBo(E,[x,y,z+q*.255],[0,0,q],.015);}
   E.lathe([P[0],P[1],z-.19],'z',[[0,.15],[.02,.19],[.36,.19],[.38,.15]],RMC.st,22);
   // 牙：芯・重なる装甲の節・鍛造の本体・差し替えの先
   const D=wmCv([[.5,-.07,z],[.92,-.25,z+s*.06],[1.45,-.38,z+s*.13],[2.0,-.29,z+s*.12],[2.45,.0,z+s*.0],[2.72,.42,z-s*.1]],8),R=t=>.045+.18*Math.pow(1-t,.8);
   rmLoft(E,D,0,.5,12,t=>[R(t)*.84,R(t)*.84,.55],RMC.sd);
   [[.05,.165],[.18,.285],[.3,.395]].forEach(([a,b],i)=>{rmLoft(E,D,a,b,6,(t,u)=>{const k=[1,1.06,1.08,1.1,1.17,1.12][Math.round(u*5)];return[R(t)*k,R(t)*k,.5];},i%2?C.hi:C.c);
     // 節の合わせ目：左右の耳と締めボルト、下の当て板
     const m=rmMid(D,(a+b)/2),e=rmMid(D,b-.02),d=norm(v3.sub(e,m)),r=R((a+b)/2);for(const q of[-1,1]){const X=rmAim(E,m,d);X.cbox(-.09,-.03,q>0?r*.98:-r*1.24,.08,.03,q>0?r*1.24:-r*.98,.006,RMC.st);for(const x of[-.05,.04]){X.tube([x,-.055,q*r*1.15],[x,.055,q*r*1.15],.013,RMC.sl,6);}}});
   const H={D,R};
   // 口金：段の付いた輪と、締めボルト
   {const p=rmMid(D,.415),q=rmMid(D,.47),d=norm(v3.sub(q,p)),X=rmAim(E,p,d),r=R(.44);X.lathe([0,0,0],'x',[[0,r*.98],[.01,r*1.22],[.05,r*1.22],[.06,r*1.08],[.09,r*1.08],[.1,r*1.2],[.145,r*1.2],[.16,r*1.02]],i=>i<3?RMC.st:i<5?RMC.sd:RMC.st,22);for(let i=0;i<10;i++){const t=i*TAU/10;X.tube([.02,Math.cos(t)*r*1.1,Math.sin(t)*r*1.1],[-.008,Math.cos(t)*r*1.1,Math.sin(t)*r*1.1],.012,RMC.sl,6);}}
   rmLoft(E,D,.46,.8,14,t=>[R(t)*1.0,R(t)*.94,.62],RMC.iv2);
   rmLoft(E,D,.775,.8,3,t=>[R(t)*1.14,R(t)*1.1,.6],RMC.st);rmLoft(E,D,.795,1,10,(t,u)=>[R(t)*1.04*Math.pow(1-u,.55)+.003,R(t)*Math.pow(1-u,.55)+.003,.6],RMC.ch);
   {const p=rmMid(D,.788);E.tube([p[0],p[1],p[2]-R(.788)*1.25],[p[0],p[1],p[2]+R(.788)*1.25],.018,RMC.sl,8);}
   // 肉盛りの筋（すり減りを止める溶接）と、腹に留めた当て金
   for(const t of[.53,.565,.6]){rmLoft(E,D,t-.004,t+.016,4,(q,u)=>{const k=u>0&&u<1?.1:.0;return[R(q)*(1+k),R(q)*(.94+k),.6];},RMC.st);}
   for(let i=0;i<4;i++){const t=.63+i*.036,p=rmMid(D,t),e=rmMid(D,t+.03),X=rmAim(E,p,v3.sub(e,p)),r=R(t);X.cbox(.0,-r-.028,-r*.42,.085,-r*.9,r*.42,.008,RMC.sl);X.tube([.042,-r-.034,0],[.042,-r-.02,0],.014,RMC.sd,6);}
   // 首を振る太い油圧（上）と、下の控え
   const e=rmClamp(E,H,.235,.03,[0,1,0]);E.lug([.16,.36],[.29,.4,z],.06,.06,RMC.st);E.cyl([.29,.4,z],e,.062,{f:.56,c:RMC.st,rr:.038});
   const e2=rmClamp(E,H,.2,.025,[0,-1,0]);E.lug([.16,-.42],[.26,-.45,z],.045,.045,RMC.st);E.cyl([.26,-.45,z],e2,.038,{f:.5,c:RMC.st});
   rmHo(E,[[.18,.3,z-s*.24],[.34,.46,z-s*.24],[.46,.5,z-s*.14],[.42,.42,z-s*.06]],.017);rmHo(E,[[.18,.22,z-s*.27],[.42,.34,z-s*.31],[.66,.2,z-s*.25],[.78,.06,z-s*.12]],.014);}
  return[2.74,z0+.4,-.66,.52];},
 // 三本角の飾り盾：扇の襟の盾。左右は節のある長い反り角、真ん中は油圧で受ける短く太い鋼の打ち込み刃。盾が横へ伸びる
 horn(E,mv,g){const C=E.C,zh=.47+g;rmBase(E,.42,.98+g,{y:-.08});for(const s of[-1,1])for(let z=.6;z<.98+g;z+=.42){E.pl([[.12,-.46],[.2,-.46],[.3,-.12],[.3,.06],[.12,.06]],s*z-.05,s*z+.05,C.lo,.02,.008);for(const y of[-.34,-.22])rmBo(E,[.2+(.46+y)*.28-.03,y,s*z],[1,-.3,0],.018);}
  const N=9+2*Math.round(g/.34),A0=-.16,A1=3.46,R=a=>{const c=Math.cos(a);return[.92*Math.sin(a),1.16*c+Math.sign(c)*g*Math.min(1,Math.abs(c)*1.7)];},dx=r=>.34-.2*r*r;
  // 横に伸ばしても板の幅がそろうように、外まわりの長さで割る
  const K=400,Ls=[0];for(let i=1;i<=K;i++){const p=R(A0+A1*(i-1)/K),q=R(A0+A1*i/K);Ls.push(Ls[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));}const An=u=>{const v=u*Ls[K];let i=1;while(i<K&&Ls[i]<v)i++;return A0+A1*(i-1+(v-Ls[i-1])/(Ls[i]-Ls[i-1]||1))/K;};
  for(let i=0;i<N;i++){const a=An(i/N),b=An((i+1)/N),w=b-a,k=w*.045,P=(t,r)=>{const q=R(t);return[dx(r),-.1+q[0]*r,q[1]*r];},c=[C.c,C.hi,C.lo][(i*2+(i>N/2?1:0))%3],m=(a+b)/2,f=[1,.1,0];
   rmPl(E,[P(a+k,.6),P(b-k,.6),P(b-k,.96),P(a+k,.96)],f,.05,c,.02);rmPl(E,[P(a+k*.5,.3),P(b-k*.5,.3),P(b-k*.5,.62),P(a+k*.5,.62)],f,.045,i%2?C.lo:C.c,.016);
   rmPl(E,[P(a,.3),P(b,.3),P(b,.93),P(a,.93)].map(v=>[v[0]-.04,v[1],v[2]]),f,.03,RMC.sd,.004);
   // 板のふちの当て金とボルト
   rmPl(E,[P(a+k*1.6,.86),P(b-k*1.6,.86),P(b-k*2,.95),P(a+k*2,.95)].map(v=>[v[0]+.05,v[1],v[2]]),f,.018,RMC.st,.005);
   wmRv(E,[P(a+w*.16,.905),P(b-w*.16,.905),P(m,.905)].map(v=>[v[0]+.07,v[1],v[2]]),.014);wmRv(E,[P(a+w*.16,.67),P(b-w*.16,.67)].map(v=>[v[0]+.05,v[1],v[2]]),.014);
   if(i%3===1)rmPl(E,[P(a+w*.3,.7),P(b-w*.3,.7),P(b-w*.3,.82),P(a+w*.3,.82)].map(v=>[v[0]+.05,v[1],v[2]]),f,.02,C.lo,.006);
   // ふちの歯：差し込み式
   {const p=P(m,.97),q=P(m,1.2);const X=rmAim(E,[p[0]+.03,p[1],p[2]],[-.05,q[1]-p[1],q[2]-p[2]],[1,0,0]),l=i%2?.25:.32;
     X.cbox(-.1,-.04,-.1,.03,.045,.1,.01,RMC.st);for(const w of[-.06,.06])X.tube([-.04,.04,w],[-.04,.062,w],.016,RMC.sl,6);X.rings([[[-.0,-.026,-.115],[-.0,.026,-.115],[-.0,.026,.115],[-.0,-.026,.115]],[[.06,-.026,-.115],[.06,.026,-.115],[.06,.026,.115],[.06,-.026,.115]],[[l*.6,-.022,-.055],[l*.6,.022,-.055],[l*.6,.022,.055],[l*.6,-.022,.055]]],RMC.sl);X.rings([[[l*.59,-.023,-.057],[l*.59,.023,-.057],[l*.59,.023,.057],[l*.59,-.023,.057]],[[l,-.004,-.004],[l,.004,-.004],[l,.004,.004],[l,-.004,.004]]],RMC.ed);X.rings([[[.0,.02,-.02],[.0,.02,.02],[.0,.05,0]],[[l*.9,.0,-.004],[l*.9,.0,.004],[l*.9,.012,0]]],RMC.sl);}
   // 裏の骨
   const u=P(m,.95),v=P(m,.2);E.tube([.06,v[1],v[2]],[u[0]-.03,u[1]*.98,u[2]*.98],.026,RMC.sd,6);}
  // 頭：くさび形の多面の殻（真ん中は動かない）
  E.rings([rmOct(.16,-.08,.42,.42,.5),rmOct(.46,-.1,.36,.37,.5),rmOct(.84,-.17,.25,.26,.5)],RMC.sd);
  for(const s of[-1,1]){const z=s*zh;
   rmPl(E,[[.3,.32,s*.02],[.3,.3,s*.27],[.8,.09,s*.2],[.84,.09,s*.02]],[.3,1,0],.045,C.c,.02);
   rmPl(E,[[.3,.1,s*.42],[.3,-.4,s*.42],[.84,-.38,s*.27],[.84,-.1,s*.27]],[.2,0,s],.045,C.hi,.02);
   // 頬の細い窓3本と、その枠
   {const q=x=>s*(.42-.278*(x-.3)),P=(x0,x1,y0,y1,t,c,o)=>rmPl(E,[[x0,y0,q(x0)],[x1,y0,q(x1)],[x1,y1,q(x1)],[x0,y1,q(x0)]],[.2,0,s],t,c,.006,o);P(.42,.74,-.32,-.12,.025,RMC.st,.045);for(let i=0;i<3;i++)P(.45,.71,-.3+i*.058,-.268+i*.058,.012,RMC.bk,.068);for(const x of[.435,.725])for(const y of[-.305,-.135])rmBo(E,[x,y,q(x)+s*.07],[.25,0,s],.011);}
   // 左右の角の台：枠から立ち上がる箱と、段の付いた受け筒
   E.rings([rmOct(.1,.16,.2,.2,.5),rmOct(.36,.2,.19,.19,.5)],C.lo);for(const q of[-1,1])E.pl([[.15,-.0],[.42,.08],[.42,.32],[.15,.4]],z+q*.2-.014,z+q*.2+.014,RMC.st,.02,.004);
   E.rings([rmOct(.12,.18,.2,.2,.5).map(p=>[p[0],p[1],p[2]+z]),rmOct(.4,.22,.2,.2,.5).map(p=>[p[0],p[1],p[2]+z])],C.lo);
   {const X=rmAim(E,[.36,.23,z],[1,.5,s*.22]);X.lathe([0,0,0],'x',[[0,.2],[.01,.235],[.05,.235],[.06,.2],[.13,.2],[.14,.225],[.19,.225],[.2,.18]],i=>i<3?RMC.st:i<4?RMC.sd:RMC.st,24);for(let i=0;i<10;i++){const t=i*TAU/10;X.tube([.05,Math.cos(t)*.215,Math.sin(t)*.215],[.064,Math.cos(t)*.215,Math.sin(t)*.215],.013,RMC.sl,6);}}
   // 長い反り角：節のある殻3つから、細かい年輪の付いた角へ
   const D=wmCv([[.46,.28,z],[.82,.49,z+s*.1],[1.32,.7,z+s*.15],[1.86,.82,z+s*.1],[2.34,.82,z-s*.02]],9),Rr=t=>.032+.128*Math.pow(1-t,.85),H={D,R:Rr};
   rmLoft(E,D,0,.3,8,t=>[Rr(t)*.86,Rr(t)*.86,.6],RMC.sd);[[.04,.14],[.15,.24],[.25,.33]].forEach(([a,b],i)=>rmLoft(E,D,a,b,5,(t,u)=>{const k=[1,1.08,1.1,1.2,1.14][Math.round(u*4)];return[Rr(t)*k,Rr(t)*k,.55];},i%2?C.hi:C.c));
   {const T=[];for(let i=0;i<=44;i++){const t=.32+.56*i/44;T.push([rmMid(D,t),Rr(t)*(1.02+(i%2?.05:0)*(1-i/60))]);}wmTb(E,T.map(q=>q[0]),i=>T[i][1],i=>i%2?RMC.iv:RMC.iv2,14);}
   {const T=[...Array(9)].map((_,i)=>rmMid(D,.87+.13*i/8));wmTb(E,T,i=>[1.18,1.22,1.1,.98,.9,.78,.6,.36,.05][i]*Rr(.87+.13*i/8),i=>i<2?RMC.st:RMC.ch,14);const p=rmMid(D,.885);E.tube([p[0],p[1]-.075,p[2]],[p[0],p[1]+.075,p[2]],.014,RMC.sl,8);}
   {const p=rmMid(D,.335),q=rmMid(D,.36),X=rmAim(E,p,v3.sub(q,p)),r=Rr(.34);X.lathe([-.03,0,0],'x',[[0,r],[.008,r*1.28],[.045,r*1.28],[.052,r*1.12],[.075,r*1.12],[.08,r*1.24],[.1,r*1.24],[.108,r]],RMC.st,20);}
   const e=rmClamp(E,H,.2,.024,[0,-1,0]);E.lug([.3,-.02],[.42,-.03,z],.045,.05,RMC.st);E.cyl([.42,-.03,z],e,.042,{f:.52,c:RMC.st});rmHo(E,[[.18,-.12,z-s*.05],[.32,-.16,z-s*.05],[.46,-.14,z-s*.03],[.5,-.06,z-s*.02]],.015);}
  // 真ん中の角：緩衝の油圧筒に載った、四枚刃の打ち込み。左右と違い、短く太く、全部が鋼
  {const X=rmAim(E,[.62,.04,0],[1,.36,0]);X.lathe([-.12,0,0],'x',[[0,.2],[.02,.23],[.07,.23],[.08,.185],[.34,.185],[.35,.225],[.42,.225],[.43,.15]],i=>i<3?RMC.st:i<4?C.c:RMC.st,24);
   for(let i=0;i<6;i++){const t=i*TAU/6+.3,c=Math.cos(t),q=Math.sin(t);X.tube([-.05,c*.208,q*.208],[.25,c*.208,q*.208],.015,RMC.sl,7);X.tube([.3,c*.205,q*.205],[.318,c*.205,q*.205],.022,RMC.sl,6);}
   X.lathe([.3,0,0],'x',[[0,.11],[.14,.11],[.15,.15],[.2,.15],[.22,.12]],i=>i<1?RMC.ch:RMC.sd,20);
   X.rings([rmOct(.5,0,.15,.15,.4),rmOct(.56,0,.17,.17,.4),rmOct(.62,0,.15,.15,.4)],RMC.st);
   X.rings([rmOct(.6,0,.1,.1,.4),rmOct(.95,0,.07,.07,.4),rmOct(1.22,0,.006,.006,.4)],RMC.sl);
   for(let i=0;i<4;i++){const t=i*TAU/4,c=Math.cos(t),q=Math.sin(t),P=(x,r,o)=>[x,c*r-q*o,q*r+c*o];X.rings([[P(.6,.05,-.03),P(.6,.05,.03),P(.6,.17,.006),P(.6,.17,-.006)],[P(.72,.05,-.03),P(.72,.05,.03),P(.72,.185,.004),P(.72,.185,-.004)],[P(1.2,0,-.004),P(1.2,0,.004),P(1.2,.012,.002),P(1.2,.012,-.002)]],i%2?RMC.ed:RMC.ch);}
   rmHo(E,[[.42,.28,.1],[.5,.4,.14],[.62,.36,.17],[.68,.24,.16]],.015);rmHo(E,[[.42,.28,-.1],[.5,.4,-.14],[.62,.36,-.17],[.68,.24,-.16]],.015);}
  // くちばし：差し替えの刃と、あごの板
  E.rings([rmOct(.8,-.2,.22,.24,.5),rmOct(1.02,-.26,.17,.15,.5)],C.lo);
  E.pl([[.96,-.08],[1.2,-.13],[1.4,-.29],[1.42,-.5],[1.28,-.42],[1.0,-.44]],-.11,.11,RMC.st,.02,.035);E.pl([[1.14,-.12],[1.34,-.2],[1.48,-.36],[1.46,-.6],[1.38,-.46],[1.22,-.34]],-.055,.055,RMC.ch,.015,.04);for(const s of[-1,1])for(const [x,y] of[[1.06,-.17],[1.08,-.34],[1.22,-.24]])rmBo(E,[x,y,s*.11],[0,0,s],.018);
  E.pl([[.4,-.42],[1.06,-.46],[1.18,-.53],[1.04,-.58],[.4,-.55]],-.16,.16,C.lo,.02,.02);
  return[2.36,1.38+g,-.6,1.02];},
 // 大きな牙のあご：獣用の鉄罠の作り。1本の太い弓形の枠に、差し込み式の歯が1本ずつ並び、上下が互い違いに噛み合う。枠が横へ伸びて歯が増える
 fang(E,mv,g){const C=E.C,hz=.86+g,px=.36,A=.4;rmBase(E,.44,hz+.12);
  const J=wmCv([[px,0,hz],[.8,0,hz+.02],[1.2,0,hz-.02],[1.52,0,hz-.17],[1.72,0,hz-.45],[1.79,0,Math.max(.0,hz-.8)]].concat(g>.2?[[1.8,0,0]]:[]).concat([[1.79,0,-Math.max(.0,hz-.8)],[1.72,0,-hz+.45],[1.52,0,-hz+.17],[1.2,0,-hz+.02],[.8,0,-hz-.02],[px,0,-hz]]).filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[2]-a[i-1][2])>.02),8);
  const Ls=[0];for(let i=1;i<J.length;i++)Ls.push(Ls[i-1]+Math.hypot(J[i][0]-J[i-1][0],J[i][2]-J[i-1][2]));const LL=Ls[J.length-1],at=s=>{s=clamp(s,0,LL);let i=1;while(i<J.length-1&&Ls[i]<s)i++;const f=(s-Ls[i-1])/(Ls[i]-Ls[i-1]||1),a=J[i-1],b=J[i],d=norm(v3.sub(b,a));return{p:[0,1,2].map(q=>a[q]+(b[q]-a[q])*f),d,o:[-d[2],0,d[0]]};};
  // 外向き：前では +x
  const sg=at(LL/2).o[0]>0?1:-1;
  // 蝶番：横に通した軸、左右の頬の板、ねじりばね
  E.tube([px,0,-hz-.2],[px,0,hz+.2],.062,RMC.sl,16);
  for(const s of[-1,1]){for(const [q,t] of[[hz+.12,.05],[hz-.32,.045]]){const a=[s*q,s*(q+t)].sort((x,y)=>x-y);E.pl([[.14,-.4],[.3,-.36],[.52,-.12],[.54,.0],[.52,.12],[.3,.36],[.14,.4]],...a,C.c,.05,.01);}
   E.lathe([px,0,s>0?hz+.17:-hz-.21],'z',[[0,.12],[.04,.12]],RMC.st,18);E.tube([px,0,s*(hz+.2)],[px,0,s*(hz+.245)],.07,RMC.sl,6);for(const [x,y] of[[.22,.27],[.22,-.27],[.22,0]])rmBo(E,[x,y,s*(hz+.17)],[0,0,s],.018);
   // 罠の板ばね：頬の板の外で、重ねた鋼の帯が輪になって上下のあごを押さえる
   for(let k=0;k<3;k++){const r=.05*k,A_=[[.16,.33-r],[.5,.36-r],[.78-r,.24-r*.5],[.86-r,0],[.78-r,-.24+r*.5],[.5,-.36+r],[.16,-.33+r]].map(p=>[p[0],p[1],s*(hz+.275)]);wmRib(E,wmCv(A_,5),[0,0,1],.085,.026,k===1?RMC.st:RMC.sl);}
   for(const q of[-1,1]){E.cbox(.12,q*.28-.09,Math.min(s*(hz+.17),s*(hz+.335)),.27,q*.28+.09,Math.max(s*(hz+.17),s*(hz+.335)),.012,RMC.st);for(const x of[.16,.23])rmBo(E,[x,q*.28,s*(hz+.335)],[0,0,s],.018);}
   // ねじりばね：軸に巻き、上下の腕へ足が伸びる
   {const z0=hz-.25,T=[...Array(61)].map((_,i)=>{const t=i/60,a=t*TAU*5;return[px+Math.cos(a)*.115,Math.sin(a)*.115,s*(z0+t*.17)];});wmTb(E,T,.02,RMC.sl,7);E.tube([px+.115,0,s*z0],[.17,.2,s*z0],.02,RMC.sl,7);E.tube([px+.115,0,s*(z0+.17)],[.17,-.2,s*(z0+.17)],.02,RMC.sl,7);}}
  // 奥：油圧の箱と、踏み板（罠の引き金）
  const n=Math.max(1,Math.round((hz*2-.5)/.8));for(let i=0;i<n;i++){const z=(i-(n-1)/2)*.8;rmVal(E,.17,.12,z,4);rmHo(E,[[.3,.14,z-.08],[.42,.26,z-.12],[.36,.3,z-.24],[.18,.26,z-.28]],.018);rmHo(E,[[.3,.14,z+.08],[.42,.26,z+.12],[.36,.3,z+.24],[.18,.26,z+.28]],.018);
   E.pl([[.16,-.16],[.5,-.1],[1.0,-.05],[1.0,-.0],[.5,-.02],[.16,-.02]],z-.045,z+.045,RMC.st,.02,.006);const X=rmAim(E,[1.02,-.0,z],[-.16,1,0],[1,0,0]);X.lathe([-.02,0,0],'x',[[0,.2],[.008,.235],[.03,.235],[.036,.2],[.03,.19]],RMC.st,22);X.lathe([.005,0,0],'x',[[0,.17],[.03,.16],[.034,.05],[.05,.045]],C.hi,18);for(let k=0;k<6;k++){const t=k*TAU/6;X.tube([.0,Math.cos(t)*.21,Math.sin(t)*.21],[.045,Math.cos(t)*.21,Math.sin(t)*.21],.013,RMC.sl,6);}}
  // 上（u=1）と下（u=-1）のあご：開いた姿で描く。平らな面（y＝0）に描いてから、軸のまわりに A だけ開く
  const pit=.262,nt=Math.max(9,Math.round((LL-.36)/pit)|1);
  for(const u of[1,-1])mv(u>0?'jawU':'jawL',[px,0,0],M0=>{const c=Math.cos(A),q=Math.sin(A),M=M0.sub(p=>[px+(p[0]-px)*c-p[1]*q*u,(p[0]-px)*q*u+p[1]*c,p[2]]),D=M.C,y=v=>u*v,W=(s,e,h)=>{const k=at(s);return[k.p[0]+k.o[0]*sg*e,y(h),k.p[2]+k.o[2]*sg*e];};
    // 枠：角を落とした太い鋼の弓。上に補強のひれ
    const S=[...Array(Math.round(LL/.12)+1)].map((_,i,a)=>LL*i/(a.length-1));
    M.rings(S.map(s=>[[-.07,.0],[-.045,-.03],[.045,-.03],[.07,.0],[.07,.13],[.045,.16],[-.045,.16],[-.07,.13]].map(([e,h])=>W(s,e,h))),RMC.st);
    M.rings(S.filter(s=>s>.3&&s<LL-.3).map(s=>[[-.02,.15],[.02,.15],[.016,.235],[-.016,.235]].map(([e,h])=>W(s,e,h))),RMC.sl);
    // 外の装甲：1枚ずつ分かれてボルトで留まる（塗装の着く所）
    const m=Math.max(5,Math.round((LL-.5)/.4)),st=(LL-.5)/m;for(let i=0;i<m;i++){const a=.25+st*i+.018,b=a+st-.036;const n0=at((a+b)/2),o=[n0.o[0]*sg,0,n0.o[2]*sg];
      M.rings([0,.12,.5,.88,1].map((t,j)=>{const s=a+(b-a)*t,x=j===0||j===4?.1:.115;return[[.068,.0],[x,.012],[x,.1],[.1,.178],[-.03,.19],[-.03,.165],[.068,.15]].map(([e,h])=>W(s,e,h));}),i%2?D.hi:D.c);
      for(const t of[.16,.84]){const p=W(a+(b-a)*t,.113,.056);rmBo(M,p,o,.017);}}
    // 歯：1本ずつ、枠にまたがる受け金とボルト2本。前の両角は長い牙
    const off=u>0?.5:0,cnt=u>0?nt:nt+1,sAt=i=>.2+(LL-.4)*(i+off)/nt,near=z=>{let b=0,d=9;for(let i=0;i<cnt;i++){const k=at(sAt(i));if(k.p[0]>1.2&&Math.abs(k.p[2]-z)<d){d=Math.abs(k.p[2]-z);b=i;}}return b;},B1=[near(hz-.3),near(-hz+.3)];for(let i=0;i<cnt;i++){const s=sAt(i),k=at(s);if(k.p[0]<px+.26)continue;const big=B1.includes(i),fr=clamp((k.p[0]-.5)/1.1,0,1),l=big?.46:.27+.08*fr,o=[k.o[0]*sg,0,k.o[2]*sg];
      const X=rmAim(M,W(s,.0,-.02),[o[0]*.1,-u,o[2]*.1],o);// x＝噛む向き、y＝外、z＝枠に沿う
      X.cbox(-.1,-.088,-.066,.03,.088,.066,.01,RMC.sd);for(const w of[-.032,.032])X.tube([-.05,.08,w],[-.05,.102,w],.013,RMC.sl,6);
      if(big){rmTooth(X,l,.075,.08,{rg:1});}else rmTooth(X,l,.056,.062,{rg:1});}
    // 蝶番の輪と、枠へ回る縦の骨。開閉の油圧
    for(const s of[-1,1]){M.lathe([px,0,s*hz-.075],'z',[[0,.1],[.01,.125],[.14,.125],[.15,.1]],RMC.st,18);}
    const nb=Math.max(2,Math.round(hz*2/.62)),zs=[...Array(nb)].map((_,i)=>(i-(nb-1)/2)*(hz*2-.7)/(nb-1||1));for(const z of zs){let x1=1.74;for(let i=0;i<J.length;i++)if(Math.abs(J[i][2]-z)<.12&&J[i][0]>1)x1=J[i][0];
      M.pl([[px-.09,y(-.09)],[px+.09,y(-.09)],[px+.24,y(.06)],[1.05,y(.2)],[x1-.02,y(.1)],[x1-.02,y(.2)],[1.05,y(.33)],[px+.12,y(.2)],[px-.09,y(.09)]],z-.032,z+.032,D.lo,.03,.008);M.lathe([px,0,z-.06],'z',[[0,.11],[.12,.11]],RMC.st,16);
      for(const x of[.75,1.05,1.35])for(const s of[-1,1])rmBo(M,[x,y(.255-.0*x),z+s*.032],[0,0,s],.014);}
    for(let i=0;i<zs.length-1;i++){const a=zs[i]+.045,b=zs[i+1]-.045;for(const [x0,x1,h0,h1,cc] of[[.62,.9,.21,.285,D.c],[.93,1.21,.3,.31,D.hi],[1.24,1.52,.3,.235,D.c]])rmPl(M,[[x0,y(h0),a],[x1,y(h1),a],[x1,y(h1),b],[x0,y(h0),b]],[0,u,0],.035,cc,.014);}
    // 骨の間をふさぐ裏板
    rmPl(M,[[.55,y(.17),-hz+.12],[1.05,y(.235),-hz+.12],[1.05,y(.235),hz-.12],[.55,y(.17),hz-.12]],[0,u,0],.02,RMC.sd,.004);{const X=1.62,H=Math.max(.2,hz-.42);rmPl(M,[[1.05,y(.235),-hz+.12],[X,y(.13),-H],[X,y(.13),H],[1.05,y(.235),hz-.12]],[0,u,0],.02,RMC.sd,.004);}
    for(const s of[-1,1]){const z=s*(hz-.2);M.cyl([px+.1,y(.1),z],[1.3,y(.16),z],.045,{f:.55,c:RMC.sd});}});
  return[2.0,hz+.35,-.74,.8];},
 // 破城槌：杭打ち機の作り。太い鋼の胴を油圧と緩衝のばねで受け、頭に差し替えの打撃板を並べる。離すと2本
 batter(E,mv,g){const two=g>0,k=two?.74:1,z0=.3,zo=two?z0+g:0;rmBase(E,.52,two?zo+.6:.86);
  if(two)rmMidArm(E,zo-.6,.3,-.26,'b');
  rmTwo(g,k,z0,(z,k,m)=>{const E1=rmUnit(E,z,k,m),C1=E1.C=E.C;
   // 受け筒：八角の鋳物に、縦横の補強のひれ
   E1.rings([rmOct(.14,0,.46,.46,.5),rmOct(.2,0,.46,.46,.5),rmOct(.22,0,.38,.38,.5),rmOct(.62,0,.35,.35,.5)],C1.lo);
   for(let i=0;i<8;i++){const a=i*TAU/8,X=rmAim(E1,[.2,0,0],[1,0,0],[0,Math.cos(a),Math.sin(a)]);X.pl([[.0,.34],[.42,.31],[.42,.37],[.1,.455],[.0,.455]],-.02,.02,C1.c,.02,.005);if(i%2===0){X.cbox(.06,.33,-.115,.4,.365,.115,.012,C1.hi);X.tube([.12,.36,-.08],[.12,.378,-.08],.014,RMC.sl,6);X.tube([.12,.36,.08],[.12,.378,.08],.014,RMC.sl,6);X.tube([.34,.35,-.08],[.34,.37,-.08],.014,RMC.sl,6);X.tube([.34,.35,.08],[.34,.37,.08],.014,RMC.sl,6);}}
   rmCi(E1,.2,0,0,.425,16,.016);
   E1.lathe([.6,0,0],'x',[[0,.3],[0,.39],[.02,.4],[.07,.4],[.08,.37],[.12,.37],[.13,.385],[.17,.385],[.18,.33],[.19,.29]],i=>i<4?RMC.st:i<6?RMC.sd:RMC.st,28);rmCi(E1,.77,0,0,.355,14,.015);
   // 緩衝：案内の棒・ばね・前の当て板
   for(const s of[-1,1]){const z=s*.56;for(const y of[-.26,.26]){E1.tube([.05,y,z],[1.34,y,z],.036,RMC.ch,12);wmTb(E1,[...Array(85)].map((_,i)=>{const t=i/84,a=t*TAU*10.5;return[.27+t*.78,y+Math.sin(a)*.08,z+Math.cos(a)*.08];}),.0155,RMC.sl,6);E1.lathe([.15,y,z],'x',[[0,.115],[.05,.115],[.06,.095],[.12,.095],[.125,.05]],RMC.st,16);E1.lathe([1.04,y,z],'x',[[0,.06],[.004,.1],[.03,.1],[.036,.07],[.09,.07]],RMC.st,16);E1.tube([1.36,y,z],[1.41,y,z],.055,RMC.sl,6);}
    const a=[s*.47,s*.65].sort((p,q)=>p-q);E1.pl([[1.13,-.4],[1.3,-.4],[1.37,-.32],[1.37,.32],[1.3,.4],[1.13,.4]],...a,C1.c,.03,.014);E1.cbox(1.365,-.15,s*.56-.05,1.385,.15,s*.56+.05,.006,RMC.st);wmRv(E1,[[1.385,-.11,s*.56],[1.385,.11,s*.56]],.016);
    for(const y of[-.26,0,.26]){E1.cbox(1.15,y-.045,Math.min(s*.33,s*.5),1.3,y+.045,Math.max(s*.33,s*.5),.01,RMC.st);}}
   // 上の蓄圧の筒と、油の管
   E1.lathe([.24,.5,0],'x',[[0,.03],[.02,.075],[.05,.09],[.5,.09],[.53,.075],[.55,.03]],i=>i===3||i===2?C1.c:RMC.st,18);for(const x of[.34,.64]){E1.lathe([x,.5,0],'x',[[0,.096],[.035,.096]],RMC.st,18);E1.cbox(x,.36,-.05,x+.035,.45,.05,.004,RMC.st);}
   for(const s of[-1,1]){rmHo(E1,[[.79,.5,s*.02],[.92,.52,s*.08],[.94,.42,s*.22],[.76,.34,s*.24]],.02);rmHo(E1,[[.16,.42,s*.26],[.32,.52,s*.28],[.48,.48,s*.25],[.54,.36,s*.2]],.017);}
   E1.lathe([1.13,0,0],'x',[[0,.3],[0,.36],[.02,.37],[.15,.37],[.17,.35],[.17,.3]],RMC.st,28);rmCi(E1,1.3,0,0,.335,12,.014);});
  mv('ram',[0,0,0],M0=>rmTwo(g,k,z0,(z,k,m)=>{const M=rmUnit(M0,z,k,m),D=M.C=M0.C;M.lathe([-.2,0,0],'x',[[0,.25],[.02,.28],[1.62,.28],[1.64,.25]],i=>RMC.ch,28);for(const x of[.95,1.02,1.4])M.lathe([x,0,0],'x',[[0,.281],[.003,.288],[.018,.288],[.021,.281]],RMC.sl,28);
    // 頭の付け根：段の付いた継ぎ手とボルト
    M.lathe([1.42,0,0],'x',[[0,.27],[.02,.35],[.07,.35],[.09,.31],[.13,.31]],RMC.st,28);rmCi(M,1.49,0,0,.325,12,.014);
    M.rings([rmOct(1.5,0,.3,.3,.45),rmOct(1.58,0,.42,.42,.45),rmOct(2.04,0,.45,.45,.45),rmOct(2.1,0,.42,.42,.45)],D.lo);
    // 頭の8つの面に、1枚ずつ留めた殻
    for(let i=0;i<8;i++){const a=i*TAU/8,X=rmAim(M,[1.6,0,0],[1,.05,.0],[0,Math.cos(a),Math.sin(a)]),r=i%2?.415:.43,w=i%2?.15:.185;const Y=rmAim(M,[1.6,0,0],[1,0,0],[0,Math.cos(a),Math.sin(a)]);Y.cbox(.0,r-.03,-w,.42,r+.035,w,.016,i%2?D.hi:D.c);for(const x of[.06,.36])for(const z of[-w+.045,w-.045])Y.tube([x,r+.03,z],[x,r+.048,z],.017,RMC.sl,6);if(i%4===0)Y.cbox(.14,r+.03,-.07,.28,r+.05,.07,.006,D.lo);}
    for(const x of[1.56,2.02])M.rings([rmOct(x,0,.445,.445,.45),rmOct(x+.01,0,.465,.465,.45),rmOct(x+.045,0,.465,.465,.45),rmOct(x+.055,0,.445,.445,.45)],RMC.st);
    // つり上げの環
    M.path([[1.72,.46,-.06],[1.72,.55,-.05],[1.72,.55,.05],[1.72,.46,.06]],.018,RMC.st,8,3);
    // 打つ面：分厚い当て金と、1枚ずつ差し替える四角錐の打撃板
    M.rings([rmOct(2.09,0,.43,.43,.45),rmOct(2.12,0,.5,.5,.5),rmOct(2.28,0,.5,.5,.5),rmOct(2.32,0,.47,.47,.5)],RMC.sl);M.rings([rmOct(2.16,0,.503,.503,.5),rmOct(2.165,0,.512,.512,.5),rmOct(2.195,0,.512,.512,.5),rmOct(2.2,0,.503,.503,.5)],RMC.sd);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){if((i===0||i===3)&&(j===0||j===3))continue;const y=(i-1.5)*.222,z=(j-1.5)*.222,q=(x,h)=>[[x,y-h,z-h],[x,y-h,z+h],[x,y+h,z+h],[x,y+h,z-h]];M.rings([q(2.3,.102),q(2.345,.102),q(2.355,.092)],RMC.st);M.rings([q(2.35,.082),q(2.375,.082),q(2.47,.026),q(2.48,.02)],RMC.ch);for(const [a,b] of[[1,1],[-1,-1]])rmBo(M,[2.352,y+a*.088,z+b*.088],[1,0,0],.0095,RMC.sd);}}));
  return[2.48,two?zo+.52:.72,-.6,.6];},
 // 大きなドリル：岩を削る円錐の頭。らせんの刃と、刃の上に並ぶ差し込みの超硬の爪。離すと逆向きに回る2本
 drill(E,mv,g){const two=g>0,k=two?.76:1,z0=.33,zo=two?z0+g:0;rmBase(E,.52,two?zo+.6:.86);
  if(two)rmMidArm(E,zo-.62,.3,-.26,'d');
  const f=t=>.55*(1-t)+.035*t+.045*Math.sin(t*Math.PI),x0=.74,x1=2.64;
  rmTwo(g,k,z0,(z,k,m)=>{const E1=rmUnit(E,z,k,m),C1=E1.C=E.C;
   // 減速機：段の付いた箱と、締めボルト、冷却のひれ
   E1.lathe([.14,0,0],'x',[[0,.5],[0,.55],[.05,.56],[.06,.49],[.24,.48],[.25,.53],[.3,.53],[.31,.45],[.4,.43],[.41,.3]],i=>i<3?RMC.st:i===3||i===4?C1.c:i<8?RMC.st:C1.lo,32);rmCi(E1,.195,0,0,.525,20,.014);rmCi(E1,.44,0,0,.505,20,.013);
   for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,X=rmAim(E1,[.2,0,0],[1,0,0],[0,Math.cos(a),Math.sin(a)]);X.pl([[.01,.47],[.18,.46],[.18,.5],[.01,.525]],-.011,.011,C1.hi,.005,.002);}
   E1.lathe([.55,0,0],'x',[[0,.4],[.02,.47],[.07,.47],[.08,.43],[.11,.43],[.12,.485],[.16,.485],[.17,.44]],i=>i<3?RMC.st:i<5?RMC.sd:RMC.st,32);rmCi(E1,.62,0,0,.45,18,.012);
   for(const s of[-1,1]){// 左右の油圧モーター
    const z=s*.6;E1.lathe([.15,.2,z],'x',[[0,.12],[.02,.15],[.06,.15],[.07,.125],[.3,.125],[.31,.15],[.36,.15],[.37,.1],[.43,.085],[.44,0]],i=>i<3||i>4&&i<8?RMC.st:i<5?C1.c:RMC.sd,18);for(let i=0;i<5;i++)E1.lathe([.235+i*.045,.2,z],'x',[[0,.12],[.002,.143],[.014,.143],[.016,.12]],i%2?C1.hi:C1.lo,18);for(let i=0;i<4;i++){const a=i*TAU/4+.78;E1.tube([.5,.2+Math.cos(a)*.115,z+Math.sin(a)*.115],[.525,.2+Math.cos(a)*.115,z+Math.sin(a)*.115],.016,RMC.sl,6);}
    E1.cbox(.18,-.12,Math.min(s*.5,s*.7),.4,.06,Math.max(s*.5,s*.7),.016,C1.lo);for(let i=0;i<4;i++)E1.cbox(.2,-.1+i*.036,Math.min(s*.69,s*.715),.38,-.086+i*.036,Math.max(s*.69,s*.715),.003,RMC.st);
    rmHo(E1,[[.56,.2,s*.6],[.68,.28,s*.58],[.62,.46,s*.44],[.48,.5,s*.3]],.022);rmHo(E1,[[.17,.36,s*.62],[.3,.44,s*.62],[.4,.4,s*.6],[.38,.33,s*.6]],.017);
    for(const y of[-.4,.42]){E1.tube([.17,y*1.08,s*.62],[.6,y*.8,s*.32],.03,RMC.st,10);E1.lathe([.15,y*1.08,s*.62],'x',[[0,.055],[.03,.055],[.04,.04]],RMC.sl,10);}}
   E1.cbox(.2,.46,-.17,.42,.6,.17,.02,C1.c);E1.cbox(.24,.595,-.12,.38,.62,.12,.008,C1.hi);for(const x of[.255,.365])for(const z of[-.105,.105])E1.tube([x,.61,z],[x,.632,z],.011,RMC.sl,6);E1.tube([.42,.53,0],[.45,.53,0],.045,RMC.sl,12);});
  const L=two?[-1,1]:[0];for(const s of L)mv(s<0?'spinL':'spin',[0,0,s*zo],M0=>{const M=rmUnit(M0,s*zo,k,s||1),D=M.C=M0.C;
    // 芯：段の付いた円錐（板の継ぎ目つき）
    const Q=[[-.02,.4],[0,.52],[.05,.52],[.06,.5]];for(let i=0;i<8;i++){const a=.03+.97*i/8,b=.03+.97*(i+1)/8;Q.push([(x1-x0)*a+.004,f(a)*.985],[(x1-x0)*b-.012,f(b)+.004],[(x1-x0)*b-.006,f(b)-.012]);}Q.push([x1-x0,0]);
    M.lathe([x0,0,0],'x',Q,i=>i<4?RMC.st:(i-4)%3===2?RMC.sd:'#5d6365',32);for(let i=0;i<14;i++){const a=i*TAU/14;M.tube([x0+.04,Math.cos(a)*.51,Math.sin(a)*.51],[x0+.04,Math.cos(a)*.535,Math.sin(a)*.535],.016,RMC.sl,6);}
    const n=3,tu=1.75,h=t=>.125*(1-t*.72)*Math.min(1,.05+t*6);for(let q=0;q<n;q++){const a0=q*TAU/n,X=t=>x0+.05+(x1-x0-.16)*t;
     rmHelix(M,0,0,t=>[X(t),f(t),h(t)],tu,a0,72,.05,D.c,RMC.sl);
     // 爪：刃の背に溶接した受けと、円錐の超硬の先
     for(let i=1;i<14;i++){const t=(i+q/n)/14.2,a=a0+tu*TAU*t,s=.096*(1-t*.45),c=Math.cos(a),e=Math.sin(a),r=f(t)+h(t)*.78,T=norm([.34,.34*c-.88*e,.34*e+.88*c]),Y=rmAim(M,[X(t),c*r,e*r],T,[-.2,c,e]);
      Y.rings([rmOct(-s*.9,0,s*.62,s*.55,.5),rmOct(s*.5,0,s*.6,s*.52,.5),rmOct(s*.72,0,s*.42,s*.38,.5)],RMC.st);Y.lathe([s*.68,0,0],'x',[[0,s*.34],[s*.18,s*.36],[s*.24,s*.26],[s*.75,s*.19],[s*1.35,0]],i=>i<2?RMC.sl:RMC.ed,8);}}
    // 先：四角い刃を持つ心出しの錐
    M.lathe([x1-.17,0,0],'x',[[0,.09],[0,.12],[.04,.125],[.05,.1],[.08,.1],[.09,.115],[.12,.115],[.13,.085]],i=>i<3?RMC.st:i<5?RMC.sd:RMC.st,20);M.rings([rmOct(x1-.05,0,.08,.08,.45),rmOct(x1+.06,0,.075,.075,.45),rmOct(x1+.24,0,.004,.004,.45)],RMC.ed);for(let i=0;i<4;i++){const a=i*TAU/4,Y=rmAim(M,[x1-.05,0,0],[1,0,0],[0,Math.cos(a),Math.sin(a)]);Y.rings([[[0,.05,-.018],[0,.05,.018],[0,.12,.004],[0,.12,-.004]],[[.12,.03,-.016],[.12,.03,.016],[.12,.1,.003],[.12,.1,-.003]],[[.24,0,-.003],[.24,0,.003],[.24,.012,.002],[.24,.012,-.002]]],RMC.ch);}});
  return[two?.17+2.71*k:2.88,two?zo+.56:.72,-.64,.66];},
 // くさびの衝角：砕氷の舳先の作り。鋼の骨に厚い板を留め、横の稜に差し替えの刃を並べる。横へ伸びて板の列が増える。一番守りが固い
 beak(E,mv,g){const C=E.C;rmBase(E,.52,1.1+g);
  const q=u=>Math.pow(1-u,.82),e=u=>g*Math.pow(1-u,.62),T=(u,s)=>[.17+1.55*u,.58-.66*Math.pow(u,1.25),s*(.36*q(u)+.03+e(u)*.85)],K=(u,s)=>[.17+1.71*u,-.06-.16*u,s*(1.14*q(u)+.05+e(u))],B=(u,s)=>[.17+1.53*u,-.62+.3*Math.pow(u,1.3),s*(.6*q(u)+.03+e(u)*.9)];
  const L=(P,Q,k)=>P.map((v,i)=>v+(Q[i]-v)*k),U=[[0,.3],[.31,.62],[.63,.95]];
  E.rings([0,.15,.3,.5,.75,1].map(u=>[T(u,-1),T(u,1),K(u,1),B(u,1),B(u,-1),K(u,-1)]),RMC.sd);
  // 上と下の平らな面：横に広いほど列が増える
  const cols=(A,B_)=>{const w=Math.abs(A[2]-B_[2]);return Math.max(1,Math.round(w/.62));};
  U.forEach(([a,b],i)=>{const h=.014+.026*i;for(const [F,d,cc] of[[T,[.2,1,0],[C.c,C.hi]],[B,[.1,-1,0],[C.lo,C.c]]]){const n=cols(F(a,-1),F(a,1));for(let j=0;j<n;j++){const z=(u,v)=>L(F(u,-1),F(u,1),v),p=j/n+.012/n,r=(j+1)/n-.012/n,X=[z(a+.008,p),z(a+.008,r),z(b-.008,r),z(b-.008,p)];rmPl(E,X,d,.05,cc[(i+j)%2],.018,h);
     const N=norm(v3.cross(v3.sub(X[1],X[0]),v3.sub(X[3],X[0]))),s=v3.dot(N,d)>0?1:-1;for(const [x,y] of[[.12,.14],[.88,.14],[.12,.86],[.88,.86]]){if(n===1&&i===2&&F===T)continue;const o=L(L(X[0],X[1],x),L(X[3],X[2],x),y);rmBo(E,[0,1,2].map(k=>o[k]+N[k]*s*(h+.048)),N.map(v=>v*s),.017);}}}
   for(const s of[-1,1]){const O=[.25,.6,s],W=[.25,-.6,s],at=(P,Q,u,v)=>L(P(u,s),Q(u,s),v),z=(u0,u1,v0,v1)=>[at(T,K,u0,v0),at(T,K,u1,v0),at(T,K,u1,v1),at(T,K,u0,v1)],y=(u0,u1,v0,v1)=>[at(K,B,u0,v0),at(K,B,u1,v0),at(K,B,u1,v1),at(K,B,u0,v1)],w=b-a;
    rmPl(E,z(a+.006,b-.006,.03,.9),O,.06,[C.c,C.hi,C.c][i],.022,h);rmPl(E,y(a+.006,b-.006,.12,.96),W,.06,[C.lo,C.c,C.lo][i],.022,h);
    const nrm=(X,d)=>{const m=norm(v3.cross(v3.sub(X[1],X[0]),v3.sub(X[3],X[0])));return v3.dot(m,d)>0?m:m.map(v=>-v);},nO=nrm(z(a,b,.05,.9),O),nW=nrm(y(a,b,.1,.95),W),bo=(P,N,hh,r)=>rmBo(E,[0,1,2].map(k=>P[k]+N[k]*(h+hh)),N,r||.017);
    // 板の合わせ目：当て帯と、2列のボルト
    if(i<2){rmPl(E,z(b-.034,b+.044,.03,.88),O,.022,RMC.st,.006,h+.058);rmPl(E,y(b-.034,b+.044,.14,.95),W,.022,RMC.st,.006,h+.058);for(const v of[.12,.32,.52,.72])for(const du of[-.018,.028])bo(at(T,K,b+du,v+.03),nO,.08,.014);for(const v of[.28,.54,.8])for(const du of[-.018,.028])bo(at(K,B,b+du,v),nW,.08,.014);}
    for(const u of[.1,.5,.86])for(const v of[.09,.83])bo(at(T,K,a+w*u*(i<2?.86:1),v),nO,.058,.014);
    // 根元の列：通気の羽。中の列：点検のふた。先の列：重ねの当て板
    if(i===0){rmPl(E,z(.05,.24,.4,.86),O,.028,RMC.st,.008,h+.056);for(let k=0;k<6;k++)rmPl(E,z(.065,.225,.435+k*.068,.466+k*.068),O,.02,RMC.bk,.003,h+.078);}
    if(i===1){rmPl(E,z(.38,.54,.26,.68),O,.022,C.lo,.01,h+.056);for(const [c,d] of[[.4,.31],[.52,.31],[.4,.63],[.52,.63]])bo(at(T,K,c,d),nO,.078,.013);const P0=at(T,K,.43,.47),P1=at(T,K,.49,.47),l=(p,k)=>[0,1,2].map(q=>p[q]+nO[q]*(h+k));E.path([l(P0,.07),l(P0,.12),l(P1,.12),l(P1,.07)],.011,RMC.sl,6,2);}
    if(i===2)rmPl(E,z(.68,.86,.2,.76),O,.03,C.hi,.012,h+.056);
    rmPl(E,y(a+w*.16,b-w*.2,.3,.78),W,.025,i%2?C.lo:C.c,.01,h+.056);
    // 横の稜：1枚ずつ留める切れ刃（掘削板の刃先）。大きさは変えず、広いほど数が増える
    {const len=Math.hypot(...v3.sub(K(b,s),K(a,s))),n=Math.max(2,Math.round(len/.27));for(let j=0;j<n;j++){const u0=a+w*(j+.04)/n,u1=a+w*(j+.96)/n,M=(u,k)=>{const p=K(u,s),t=L(p,T(u,s),k>0?.13:0),r=L(p,B(u,s),k<0?.16:0);return k>0?t:r;},o=norm([.35,0,s]),x=(p,d)=>[p[0]+o[0]*d,p[1],p[2]+o[2]*d];
      E.rings([u0,(u0+u1)/2,u1].map((u,c)=>[x(M(u,1),-.02),x(M(u,1),.075+h),x(K(u,s),.15+h+(c===1?.035:0)),x(M(u,-1),.075+h),x(M(u,-1),-.02)]),j%2?RMC.sl:RMC.ch);const p=x(L(K((u0+u1)/2,s),T((u0+u1)/2,s),.085),.09+h);rmBo(E,p,[.2,.5,s],.016,RMC.sd);}}}});
  // 先：鍛えた鋼のくちばし
  const V=(x,y0,y1,w)=>[[x,y1,-w*.4],[x,y1,w*.4],[x,(y0+y1)/2,w],[x,y0,w*.4],[x,y0,-w*.4],[x,(y0+y1)/2,-w]],e9=e(.86)*.9;E.rings([V(1.46,-.46,.18,.32+e9),V(1.54,-.48,.19,.33+e9),V(1.74,-.41,.05,.23+e9*.95)],RMC.st);E.rings([V(1.72,-.38,.02,.19+e9*.9),V(1.94,-.31,-.09,.11+e9*.75),V(2.16,-.23,-.18,.014+e9*.6)],RMC.ch);for(const s of[-1,1])for(const y of[-.02,-.28])rmBo(E,[1.66,y,s*(.255+e9*.5)],[.4,y>-.1?.5:-.5,s],.02);
  // 背の切れ刃：座にボルトで留めた鋸歯。広いと左右にも並ぶ
  const rows=g>=.75?[-1,0,1]:[0];for(const r of rows){const G=u=>{const p=T(u,1);return[p[0],p[1],r*(p[2]*.8)];},m=r?2:4;for(let i=0;i<m;i++){const a=G(.05+i*(r?.3:.215)),b=G(.235+i*(r?.3:.215)),d=norm(v3.sub(b,a)),X=rmAim(E,a,d,[0,1,0]),l=Math.hypot(...v3.sub(b,a)),h=.05+.026*i;
    X.cbox(-.02,h-.02,-.065,l+.02,h+.035,.065,.008,RMC.st);for(const x of[.04,l-.04])for(const z of[-.042,.042])X.tube([x,h+.03,z],[x,h+.05,z],.011,RMC.sl,6);
    X.pl([[.0,h+.02],[l,h+.02],[l+.06,h+.12],[l+.13,h+.36-.03*i],[l*.45,h+.17],[.0,h+.08]],-.038,.038,RMC.sl,.012,.012);X.rings([[[l*.42,h+.16,-.037],[l*.42,h+.16,.037],[l*.5,h+.12,.037],[l*.5,h+.12,-.037]],[[l+.15,h+.4-.03*i,-.003],[l+.15,h+.4-.03*i,.003],[l+.09,h+.24,.036],[l+.09,h+.24,-.036]]],RMC.ed);}}
  // 根元の左右：枠に抑える太い留め具
  for(const s of[-1,1])for(const y of[-.32,.24]){const z=[s*(.98+g),s*(1.15+g)].sort((p,q)=>p-q);E.cbox(.1,y-.075,z[0],.27,y+.075,z[1],.02,RMC.st);E.tube([.265,y,s*(1.065+g)],[.3,y,s*(1.065+g)],.036,RMC.sl,6);}
  // 根元の油圧：枠の上から、横の面を押さえる
  for(const s of[-1,1]){const z=.62+g*.95,P=L(T(.3,s),K(.3,s),.17),N=norm([.25,.6,s]);E.lug([.17,.46],[.24,.53,s*z],.05,.055,RMC.st);const e=[0,1,2].map(i=>P[i]+N[i]*.15);E.cyl([.24,.53,s*z],e,.052,{f:.52,c:RMC.st});E.cbox(e[0]-.07,e[1]-.13,e[2]-.075,e[0]+.07,e[1]-.0,e[2]+.075,.012,RMC.st);E.tube([e[0],e[1],e[2]-.085],[e[0],e[1],e[2]+.085],.028,RMC.sl,10);rmHo(E,[[.18,.44,s*(z-.16)],[.28,.56,s*(z-.16)],[.4,.6,s*(z-.1)],[.4,.55,s*(z-.03)]],.014);}
  return[2.16,1.28+g,-.66,.9];},
 // 一角の槍：油圧の緩衝筒で受ける長い鋼の槍。らせんの溝を切り、先だけ硬い合金。根元に扇の盾。離すと2本
 lance(E,mv,g){const two=g>0,k=two?.82:1,z0=.32,zo=two?z0+g:0;rmBase(E,.46,two?zo+.56:.72);
  if(two)rmMidArm(E,zo-.58,.24,-.22);
  rmTwo(g,k,z0,(z,k,m)=>{const E1=rmUnit(E,z,k,m),C1=E1.C=E.C;
   E1.lathe([.14,0,0],'x',[[0,.38],[0,.41],[.05,.42],[.06,.33],[.3,.29],[.31,.32],[.36,.32],[.37,.26],[.5,.26],[.51,.3],[.57,.3],[.58,.24],[.64,.23]],i=>i<3?RMC.st:i<5?C1.lo:i<8?RMC.st:i<9?RMC.sd:RMC.st,28);rmCi(E1,.19,0,0,.385,16,.015);
   // 緩衝の太いばね
   wmTb(E1,[...Array(73)].map((_,i)=>{const t=i/72,a=t*TAU*4.5;return[.215+t*.34,Math.cos(a)*(.375-.03*t),Math.sin(a)*(.375-.03*t)];}),.034,RMC.sl,8);
   for(const s of[-1,1])for(const y of[-1,1]){E1.tube([.16,y*.4,s*.44],[.6,y*.2,s*.2],.03,RMC.st,9);E1.lathe([.15,y*.4,s*.44],'x',[[0,.055],[.03,.055],[.04,.04]],RMC.sl,10);}
   // 盾：花びらの板を2段に重ね、骨と縁の帯で押さえる。裏から油圧の棒が支える
   for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16,b=TAU/16,o=.03,P=(t,r,x)=>[x,Math.cos(t)*r,Math.sin(t)*r],d=[1,Math.cos(a)*.3,Math.sin(a)*.3];
    rmPl(E1,[P(a-b+o*2.4,.21,.76),P(a+b-o*2.4,.21,.76),P(a+b-o,.42,.64),P(a-b+o,.42,.64)],d,.04,i%2?C1.c:C1.hi,.014);rmPl(E1,[P(a-b+o,.405,.63),P(a+b-o,.405,.63),P(a+b-o*.6,.64,.45),P(a-b+o*.6,.64,.45)],d,.045,i%2?C1.hi:C1.c,.016);
    // 外の板の当て金と、ボルト
    rmPl(E1,[P(a-b*.5,.47,.625),P(a+b*.5,.47,.625),P(a+b*.55,.58,.542),P(a-b*.55,.58,.542)],d,.02,C1.lo,.008);for(const [t,r,x] of[[a-b*.38,.5,.618],[a+b*.38,.5,.618],[a-b*.42,.556,.576],[a+b*.42,.556,.576],[a,.32,.735]])rmBo(E1,P(t,r,x+.012),d,.012);
    {const R=(r,x,q)=>{const t=a+b,c=Math.cos(t),n=Math.sin(t);return[[x,c*r-n*q,n*r+c*q],[x,c*r+n*q,n*r-c*q]];},M=[[.21,.82],[.41,.705],[.65,.505]].map(([r,x])=>{const [p,q]=R(r,x,.026),[p1,q1]=R(r,x-.06,.026);return[p,q,q1,p1];});E1.rings(M,RMC.st);const t=a+b;for(const [r,x] of[[.28,.785],[.36,.742],[.47,.665],[.58,.575]])rmBo(E1,P(t,r,x),[1,Math.cos(t)*.5,Math.sin(t)*.5],.0125);
     const e0=P(a-b,.625,.485),e1=P(a+b,.625,.485),e2=P(a+b,.665,.45),e3=P(a-b,.665,.45),k=v=>[v[0]-.05,v[1],v[2]];E1.rings([[e0,e3,k(e3),k(e0)],[e1,e2,k(e2),k(e1)]],RMC.sl);}
    if(i%2===0){const q=P(a+TAU/16,.5,.51),w=P(a+TAU/16,.5,.2);E1.cyl([.2,clamp(w[1],-.4,.4),w[2]],q,.042,{f:.55,c:RMC.st});}else E1.tube([.45,Math.cos(a+b)*.25,Math.sin(a+b)*.25],P(a+b,.52,.5),.02,RMC.st,7);}
   // 槍：緩衝の筒・締め輪・溝を切った軸・合金の先
   const f=t=>.158*Math.pow(1-t,.88)+.012,x0=.8,x1=3.35,X=t=>x0+(x1-x0)*t;
   E1.lathe([.74,0,0],'x',[[0,.2],[.0,.235],[.04,.245],[.09,.245],[.1,.2],[.22,.2],[.23,.225],[.29,.225],[.3,.18]],i=>i<3?RMC.st:i<6?C1.c:RMC.st,28);for(let i=0;i<8;i++){const a=i*TAU/8;E1.tube([.82,Math.cos(a)*.212,Math.sin(a)*.212],[1.0,Math.cos(a)*.212,Math.sin(a)*.212],.014,RMC.sl,7);E1.tube([1.03,Math.cos(a)*.202,Math.sin(a)*.202],[1.047,Math.cos(a)*.202,Math.sin(a)*.202],.013,RMC.sl,6);}
   E1.lathe([1.02,0,0],'x',[[0,.17],[.14,.17],[.15,.2],[.2,.2],[.21,.165]],i=>i<1?RMC.ch:RMC.st,24);
   const Q=[];for(let i=0;i<=12;i++){const t=.14+.62*i/12;Q.push([X(t)-X(.14),f(t)*.86]);}E1.lathe([X(.14),0,0],'x',Q,RMC.st,20);
   for(let q=0;q<3;q++)rmHelix(E1,0,0,t=>[X(.155+.59*t),f(.155+.59*t)*.86,f(.155+.59*t)*.3],2.4,q*TAU/3,90,.062,RMC.sl,RMC.ch);
   E1.lathe([X(.745),0,0],'x',[[0,f(.745)],[.012,f(.745)*1.38],[.05,f(.745)*1.38],[.06,f(.745)*1.12],[.085,f(.745)*1.12],[.09,f(.745)*1.28],[.115,f(.745)*1.28],[.125,f(.78)]],RMC.st,20);
   E1.rings([rmOct(X(.785),0,f(.785)*1.02,f(.785)*1.02,.42),rmOct(X(.9),0,f(.9)*1.05,f(.9)*1.05,.42),rmOct(x1,0,.003,.003,.42)],RMC.ed);
   for(const s of[-1,1])rmHo(E1,[[.18,.24,s*.44],[.32,.32,s*.42],[.44,.3,s*.34],[.5,.2,s*.22]],.017);});
  return[two?.17+3.18*k:3.36,two?zo+.55:.66,-.66,.66];},
 // とげのローラー：林を砕く機械の作り。太い胴に、とげの受けがらせんに並ぶ。胴が横へ伸び、とげと支えが増える
 roll(E,mv,g){const C=E.C,hw=1.06+g,ax=.94,ay=-.08,tt=TAU;rmBase(E,.44,hw);
  for(const s of[-1,1]){const a=[s*(hw-.0),s*(hw+.075)].sort((p,q)=>p-q),b=[s*(hw+.075),s*(hw+.105)].sort((p,q)=>p-q);E.pl([[.1,-.36],[.5,-.38],[ax+.12,ay-.26],[ax+.25,ay-.06],[ax+.25,ay+.06],[ax+.12,ay+.26],[.5,.27],[.1,.38]],...a,C.c,.05,.012);
   E.pl([[.18,-.22],[.46,-.24],[.6,-.17],[.6,.06],[.46,.14],[.18,.22]],...b,C.hi,.04,.006);for(const [x,y] of[[.23,-.17],[.23,.16],[.55,-.13],[.55,.03],[.4,-.19],[.4,.12]])rmBo(E,[x,y,s*(hw+.105)],[0,0,s],.015);
   // すそのそり：地面をすべる厚い当て板
   E.pl([[.16,-.4],[.98,-.42],[1.12,-.36],[1.14,-.32],[.98,-.37],[.16,-.35]],s*(hw+.037)-.07,s*(hw+.037)+.07,RMC.sl,.02,.006);
   const X=E.side(s,hw+.075);// x＝外、y＝上、z＝前
   X.at(0,ay,ax).lathe([0,0,0],'x',[[0,.2],[.05,.2],[.06,.175],[.09,.175],[.1,.19],[.13,.19],[.14,.15],[.3,.145],[.31,.165],[.35,.165],[.36,.12],[.39,.11],[.4,0]],i=>i<2?RMC.st:i<6?RMC.sd:i<9?C.lo:RMC.st,22);const Y=X.at(0,ay,ax);rmCi(Y,.05,0,0,.187,10,.012);rmCi(Y,.13,0,0,.17,8,.013);rmCi(Y,.35,0,0,.143,6,.012);for(let i=0;i<4;i++)Y.lathe([.16+i*.034,0,0],'x',[[0,.14],[.002,.163],[.012,.163],[.014,.14]],i%2?C.hi:C.c,20);
   rmHo(E,[[ax-.06,ay+.16,s*(hw+.4)],[ax-.12,ay+.32,s*(hw+.36)],[.62,.3,s*(hw+.22)],[.4,.3,s*(hw+.06)],[.22,.22,s*(hw-.1)]],.022);rmHo(E,[[ax-.15,ay+.06,s*(hw+.4)],[ax-.3,ay+.22,s*(hw+.36)],[.52,.2,s*(hw+.24)],[.32,.26,s*(hw+.06)],[.2,.14,s*(hw-.1)]],.022);
   E.lug([.16,.34],[.26,.36,s*(hw-.16)],.045,.05,RMC.st);E.cyl([.26,.36,s*(hw-.16)],[.6,.2,s*(hw-.03)],.05,{f:.55,c:RMC.st});}
  // 上のおおい：分かれた鋼の板と、裏の骨
  const n=Math.max(4,Math.round(hw*2/.42)),d=hw*2/n;for(let i=0;i<n;i++){const a=-hw+d*i+.008,b=a+d-.016,z=(a+b)/2;E.pl([[.16,.32],[.38,.42],[.64,.47],[.69,.44],[.67,.415],[.63,.435],[.38,.385],[.16,.285]],a,b,i%2?C.lo:C.c,.01,.005);for(const q of[a+.05,b-.05]){E.tube([.24,.34,q],[.24,.372,q],.014,RMC.sl,6);E.tube([.55,.43,q],[.55,.467,q],.014,RMC.sl,6);}if(i)E.pl([[.16,.3],[.38,.4],[.64,.45],[.64,.5],[.38,.45],[.16,.36]],a-.018,a+.002,RMC.st,.01,.003);
   // 後ろの砕き歯：胴のとげの間を通るくし
   E.cbox(.15,-.34,a,.36,-.25,b,.008,RMC.st);for(const q of[.25,.75]){const zz=a+(b-a)*q;E.pl([[.33,-.33],[.44,-.29],[.45,-.26],[.33,-.26]],zz-.022,zz+.022,RMC.sl,.006,.004);}}
  // 奥の減速の箱と分配
  const m=Math.max(1,Math.round(hw*2/1.5));for(let i=0;i<m;i++){const z=(i-(m-1)/2)*1.4;E.cbox(.16,-.18,z-.34,.38,.14,z+.34,.025,C.lo);E.cbox(.375,-.13,z-.28,.395,.09,z+.28,.008,C.hi);for(const a of[-.24,.24])for(const y of[-.1,.06])rmBo(E,[.395,y,z+a],[1,0,0],.014);}
  mv('rollS',[ax,ay,0],M=>{const D=M.C,W=hw-.03;M.lathe([ax,ay,-W],'z',[[0,.2],[0,.27],[.04,.285],[W*2-.04,.285],[W*2,.27],[W*2,.2]],i=>i===2?'#54595b':RMC.st,28);
    // 帯：塗った鋼の輪。間は地金
    const nb=Math.max(4,Math.round(W*2/.4)),db=W*2/nb;for(let i=0;i<=nb;i++){const z=clamp(-W+db*i,-W+.05,W-.05);M.lathe([ax,ay,z-.04],'z',[[0,.284],[.01,.312],[.07,.312],[.08,.284]],D.c,28);for(let k=0;k<6;k++){const a=k*tt/6+i;M.tube([ax+Math.cos(a)*.305,ay+Math.sin(a)*.305,z],[ax+Math.cos(a)*.323,ay+Math.sin(a)*.323,z],.014,RMC.sl,6);}}
    // とげ：溶接した受けの塊に差し込む。真ん中から左右へ、山形のらせんに並ぶ
    const ns=Math.round(W*2/.135),dz=(W*2-.16)/ns;for(let i=0;i<=ns;i++){const z=-W+.08+dz*i;for(let k=0;k<4;k++){const a=k*tt/4+Math.abs(z)*2.6+(i%2)*tt/8,c=Math.cos(a),s=Math.sin(a),lo=i%2,X=rmAim(M,[ax+c*.27,ay+s*.27,z],[c,s,0],[-s,c,0]),l=lo?.16:.225;
      X.rings([rmOct(-.0,0,.078,.05,.5),rmOct(.05,0,.066,.046,.5),rmOct(.07,.0,.05,.038,.5)],RMC.st);X.lathe([.06,.0,0],'x',[[0,.044],[.03,.05],[.04,.044],[l*.55,.033],[l,.0]],i=>i<2?RMC.sl:RMC.ch,8);}}});
  return[1.46,hw+.48,-.62,.5];}
};
