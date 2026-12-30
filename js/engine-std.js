'use strict';
/* ==== エンジン12種類の作り直し（2026-12-23） ====
   名前・広さ・馬力・重さ・値段・燃料・置き方・保存データは今までと同じで、形だけを新しくする（二輪の3種類は cycle.js のまま）。
   呼ぶのは vehicle.js の engineFaces。道具は crane-kit.js の ckOn。start.js の前に読む。
   座標：x＝長さの向き（−x が力の出る端、+x が冷やす端）、y＝上（0〜H。H が車台の底）、z＝横。原点は置いた所の真ん中の、いちばん下。単位は m。
   決まり：
   ・力の出る軸の高さは H×0.42（履帯へ力を伝える軸とそろえる）
   ・車台の底から吊る：支えは必ず H まで届かせる。何も H より上へ出さない
   ・置いた広さの内側に収める（隣のエンジンや履帯に刺さらない）
   ・番号・文字は付けない */
const EGC={K:'#1b1c1d',G:'#3c3e40',G2:'#55595b',S:'#a2a6a7',S2:'#777b7d',CH:'#cfd3d4',AL:'#b4b6b0',RU:'#7c4d34',RU2:'#5d3d2c',HOT:'#8d6a4c',CU:'#a8623a',BR:'#c29a3e',RB:'#141516',Y:'#c8961e',OR:'#d2691e',RD:'#b8362a',BL:'#2f5f8f',CAN:'#d5cfbd'};
const EGR=Math.PI/180;let EGN=0;
/* ---- 道具 ---- */
// 軸（x）のまわりに a 度かたむけた枠：中の y＝軸から外へ、z＝外側へ。s＝左右
const egTilt=(E,yc,a,s,zc)=>{const c=Math.cos(a*EGR),n=Math.sin(a*EGR);return E.sub(p=>[p[0],yc+p[1]*c-p[2]*n,(zc||0)+s*(p[1]*n+p[2]*c)]);};
const egRing=(E,x,y,z,R,r,c,n,ax)=>{const P=[];n=n||20;for(let i=0;i<=n;i++){const a=i/n*6.28319,u=Math.cos(a)*R,v=Math.sin(a)*R;P.push(ax==='y'?[x+u,y,z+v]:[x,y+u,z+v]);}E.loftW(P.map(E.T),r,c,5);};
const egHose=(E,P,r,c)=>{E.path(P,r,c||EGC.RB,7,3);for(const [a,b] of[[P[0],P[1]],[P[P.length-1],P[P.length-2]]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,q=[0,1,2].map(k=>a[k]+(b[k]-a[k])/l*r*1.5),w=[0,1,2].map(k=>a[k]+(b[k]-a[k])/l*r*.4);E.tube(w,q,r*1.14,EGC.S,8);}};
// 車台の底から吊る支え：胴 (yb,zb) から外 zt へ腕、その上にゴムと柱
function egMount(E,x,s,yb,zb,zt,H,c){E.sub(p=>[x+p[2],p[1],s*p[0]]).pl([[zb-.03,yb-.06],[zt-.05,yb+.02],[zt+.045,yb+.02],[zt+.045,yb+.045],[zb-.03,yb+.06]],-.035,.035,c||EGC.G,.012,.004);const h=H-yb-.045,q=Math.min(.05,h*.45);
  E.lathe([x,yb+.045,s*zt],'y',[[0,.036],[.006,.042],[q-.006,.042],[q,.036]],EGC.RB,10);if(h-q>.02)E.box(x-.022,yb+.045+q-.004,s*zt-.022,x+.022,H-.012,s*zt+.022,EGC.G2);E.box(x-.06,H-.016,s*zt-.05,x+.06,H,s*zt+.05,EGC.G);for(const e of[-1,1])E.tube([x+e*.042,H-.028,s*zt],[x+e*.042,H-.01,s*zt],.01,EGC.S,6);}
// はずみ車の覆い・変速機・力の出る継ぎ手（xe から x まで）
function egBell(E,xe,x,yc,R,c,o){o=o||{};const g=x-xe,r=R*(o.r||.62),d=ckD(c),m=xe+g*.46;
  E.lathe([0,yc,0],'x',[[xe,.05],[xe+.03,.05],[xe+.03,r*.55],[xe+.05,r*.62],[xe+.06,r*.86],[m-.03,r*.92],[m-.03,r*1.08],[m,r*1.08],[m,r*.94],[x-g*.26,r],[x-.045,R],[x-.016,R],[x-.016,R*1.06],[x,R*1.06]],i=>i<2?EGC.S:i<9?EGC.S2:i<11?EGC.AL:i<13?c:d,22);
  for(let k=0;k<8;k++){const F=egTilt(E,yc,k*45+22,1);F.pl([[x-g*.27,r*.9],[x-.02,R*.96],[x-.02,R*1.03],[x-g*.27,r*1.06]],-.006,.006,c,0,.001);F.tube([x-.03,R*1.02,0],[x-.004,R*1.02,0],.011,EGC.G,6);}
  for(let k=0;k<6;k++){const F=egTilt(E,yc,k*60,1);F.tube([m-.042,r*1.0,0],[m-.024,r*1.0,0],.01,EGC.G,6);}
  for(const s of[-1,1])for(let k=0;k<3;k++){const q=xe+.09+(m-xe-.15)*k/2;E.side(s,r*.84).box(-.01,yc-r*.5,q-.007,.024,yc+r*.5,q+.007,EGC.S2);}
  E.cbox(xe+.08,yc-r*1.12,-r*.5,m-.05,yc-r*.6,r*.5,.012,EGC.S2);E.tube([xe+g*.26,yc-r*1.12-.012,0],[xe+g*.26,yc-r*1.1,0],.016,EGC.BR,6);E.cbox(xe+.1,yc+r*.7,-r*.3,m-.06,yc+r*1.08,r*.3,.01,EGC.AL);E.tube([xe+g*.26,yc+r,0],[xe+g*.26,yc+r*1.26,.0],.016,EGC.G,8);
  E.tube([xe-.012,yc,0],[xe+.02,yc,0],.075,EGC.S,14);for(let k=0;k<4;k++){const F=egTilt(E,yc,k*90+45,1);F.tube([xe-.02,.055,0],[xe+.004,.055,0],.009,EGC.G,6);}}
// 油受け：ふち・浅い所・深い所・抜き栓
function egPan(E,x0,x1,w,y0,y1,c,deep){const ym=y1-(y1-y0)*.55,xs=x0+(x1-x0)*(deep||.5),r=(x,y,k)=>[[x,y1,-w],[x,y+.03,-w*k],[x,y,-w*k+.03],[x,y,w*k-.03],[x,y+.03,w*k],[x,y1,w]];E.rings([r(x0+.02,y0+.02,.8),r(x0+.05,y0,.82),r(xs-.05,y0,.82),r(xs+.06,ym,.86),r(x1-.02,ym,.86)],c);
  E.box(x0,y1-.014,-w-.018,x1,y1+.008,w+.018,EGC.G);const n=Math.max(3,Math.round((x1-x0)/.17));for(let i=0;i<=n;i++)for(const s of[-1,1])E.tube([x0+.02+(x1-x0-.04)*i/n,y1-.024,s*(w+.007)],[x0+.02+(x1-x0-.04)*i/n,y1-.01,s*(w+.007)],.008,EGC.S2,6);E.tube([x0+(xs-x0)*.5,y0-.012,0],[x0+(xs-x0)*.5,y0+.01,0],.018,EGC.BR,6);
  for(let i=0;i<3;i++){const q=x0+.1+(xs-x0-.22)*i/2;E.box(q-.006,y0-.006,-w*.6,q+.006,y0+.004,w*.6,c);}}
// 冷やす羽根：軸・ひねった羽根7枚・外の輪
function egFan(E,x,y,z,R,n,c){E.lathe([x,y,z],'x',[[-.05,R*.13],[-.02,R*.13],[-.02,R*.22],[.022,R*.22],[.034,R*.12]],i=>i<2?EGC.S:EGC.G,14);for(let k=0;k<n;k++){const F=egTilt(E.sub(p=>[p[0]+x,p[1],p[2]]),y,k*360/n,1,z),a=R*.16,b=R*.95;F.rings([[[-.02,a,-.015],[-.014,a,-.02],[.024,a,.02],[.018,a,.025]],[[-.022,b*.6,-R*.05],[-.016,b*.6,-R*.06],[.022,b*.6,R*.16],[.016,b*.6,R*.17]],[[-.02,b,-R*.02],[-.014,b,-R*.03],[.02,b,R*.25],[.014,b,R*.26]]],c||EGC.CAN);}}
// 放熱器：上下のタンク・縦の細い板・枠・注ぎ口・羽根の覆い。xf＝羽根の場所、R＝羽根の半径
function egRad(E,x0,x1,y0,y1,w,xf,yf,R,c){const h=y1-y0,t=Math.min(.09,h*.16);E.box(x0+.008,y0+t*.8,-w+.02,x1-.012,y1-t*.8,w-.02,EGC.K);E.cbox(x0-.012,y1-t,-w+.01,x1,y1,w-.01,.014,c);E.cbox(x0-.012,y0,-w+.01,x1,y0+t,w-.01,.014,c);for(const s of[-1,1])E.box(x0-.004,y0+t*.4,s>0?w-.035:-w,x1,y1-t*.4,s>0?w:-w+.035,EGC.G);
  const n=Math.round(w*2/.034);for(let i=1;i<n;i++){const z=-w+.03+(w*2-.06)*i/n;E.box(x1-.014,y0+t*.9,z-.004,x1-.003,y1-t*.9,z+.004,EGC.S2);}const m=Math.max(2,Math.round(h/.16));for(let i=1;i<m;i++){const y=y0+t+(h-2*t)*i/m;E.box(x1-.008,y-.005,-w+.03,x1,y+.005,w-.03,EGC.G2);}
  for(let i=0;i<=Math.round(w*2/.15);i++){const z=-w+.03+(w*2-.06)*i/Math.round(w*2/.15);for(const y of[y0+t*.8,y1-t*.8])E.tube([x1-.004,y,z],[x1+.006,y,z],.008,EGC.S,6);}
  if(R){const N=24,r=(x,k)=>[...Array(N).keys()].map(i=>{const a=i/N*6.28319,u=Math.cos(a),v=Math.sin(a),q=1/Math.max(Math.abs(u),Math.abs(v)),yy=(y0+y1)/2;return[x,(yf+u*R)*(1-k)+(yy+u*q*(h/2-t*.5))*k,v*R*(1-k)+v*q*(w-.03)*k];}),A=r(x0,1),B=r(x0-(x0-xf)*.45,.12),C=r(xf-.03,0),f=[];for(const [P,Q] of[[A,B],[B,C]])for(let i=0;i<N;i++){const j=(i+1)%N,ref=[(P[i][0]+Q[i][0])/2,yf,0];f.push(polyFace([P[i],P[j],Q[j],Q[i]].map(E.T),EGC.G,E.T(ref)),polyFace([Q[i],Q[j],P[j],P[i]].map(E.T),EGC.K,E.T([ref[0],(P[i][1]-yf)*3+yf,P[i][2]*3])));}E.smooth(()=>E.A.push(partOf(f)));egRing(E,xf-.03,yf,0,R,.011,EGC.G2,24);}}
// 帯と滑車：L＝[[y,z,r,色],…]。外側を巻く
function egBelt(E,x,L,w){const P=[];for(const [y,z,r,c] of L){E.lathe([x,y,z],'x',[[-w*.75,r*.3],[-w*.75,r*1.08],[-w*.5,r*1.08],[-w*.45,r*.95],[w*.45,r*.95],[w*.5,r*1.08],[w*.75,r*1.08],[w*.75,r*.5],[w*.95,r*.3]],c||EGC.G2,16);for(let i=0;i<14;i++){const a=i/14*6.28319;P.push([y+Math.cos(a)*r*1.02,z+Math.sin(a)*r*1.02]);}}
  if(L.length<2)return;P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=Q=>{const h=[];for(const p of Q){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;},B=half(P).concat(half(P.slice().reverse())),m=B.reduce((a,p)=>[a[0]+p[0]/B.length,a[1]+p[1]/B.length],[0,0]);
  const R=B.map(p=>{const l=Math.hypot(p[0]-m[0],p[1]-m[1]),o=[p[0]+(p[0]-m[0])/l*.009,p[1]+(p[1]-m[1])/l*.009];return[[x-w*.42,p[0],p[1]],[x+w*.42,p[0],p[1]],[x+w*.42,o[0],o[1]],[x-w*.42,o[0],o[1]]];});R.push(R[0]);E.rings(R,EGC.RB);}
// 過給機：中 x＝軸（−x が排気側、+x が吸気側）。うず巻きの殻2つ・軸受け・口。a＝吹き出しの向き
function egTurbo(E,r,a,o){o=o||{};const F=egTilt(E,0,a||0,1),sc=(x,R,k,c,out,s)=>{const q=[];for(let i=0;i<=18;i++){const t=i/18*6.1;q.push([x,Math.cos(t)*R,s*Math.sin(t)*R]);}const e=q[18];q.push([x,R*1.02,s*out*.5],[x,R*1.02,s*out]);F.loftW(q.map(F.T),t=>r*k*(.5+.5*Math.min(1,t*1.12)),c,10);F.tube([x,R*1.02,s*(out-.012)],[x,R*1.02,s*(out+.006)],r*k*1.3,c===EGC.AL?EGC.S:EGC.RU2,12);};
  sc(r*.5,r*.68,.33,EGC.AL,r*1.15,1);sc(-r*.5,r*.62,.31,EGC.RU,r*1.0,-1);
  E.lathe([0,0,0],'x',[[-r*1.35,r*.34],[-r*1.3,r*.5],[-r*1.2,r*.5],[-r*1.2,r*.4],[-r*.8,r*.46],[-r*.7,r*.78],[-r*.3,r*.78],[-r*.24,r*.4],[r*.2,r*.4],[r*.26,r*.86],[r*.6,r*.84],[r*.82,r*.5],[r*1.25,r*.46],[r*1.3,r*.52],[r*1.4,r*.52],[r*1.4,r*.4],[r*1.05,r*.34]],i=>i<1||i>15?EGC.K:i<7?EGC.RU:i<9?EGC.G2:EGC.AL,18);
  E.tube([0,0,0],[0,r*.62,0],r*.13,EGC.S,8);E.tube([0,-r*.62,0],[0,0,0],r*.16,EGC.S2,8);}
// 排気：口ごとの曲がり管を1本に集める。F の中で v＝外へ。xs＝口の場所
function egExh(F,xs,u,v,o){o=o||{};const r=o.r||.026,d=o.d||.1,dn=o.dn||.06,c=o.c||EGC.RU,x0=o.x0==null?xs[0]-.03:o.x0,x1=o.x1==null?xs[xs.length-1]+.03:o.x1;for(const x of xs){F.box(x-r*1.5,u-r*1.6,v-.006,x+r*1.5,u+r*1.6,v+.012,EGC.RU2);F.path([[x,u,v],[x,u-.004,v+d*.55],[x,u-dn*.5,v+d*.95],[x,u-dn,v+d]],r,c,7,2);}
  F.lathe([0,u-dn,v+d],'x',[[x0,r*1.2],[x0+.02,r*1.5],[x1-.02,r*1.5],[x1,r*1.2]],c,12);for(const x of xs.slice(0,-1).map((q,i)=>(q+xs[i+1])/2))F.lathe([x,u-dn,v+d],'x',[[-.013,r*1.5],[-.013,r*1.75],[.013,r*1.75],[.013,r*1.5]],EGC.RU2,12);return[u-dn,v+d];}
// 発電機（小）：ひだのある筒
const egAlt=(E,x0,x1,y,z,r,c)=>{E.lathe([0,y,z],'x',[[x0,r*.7],[x0+.012,r],[x0+(x1-x0)*.3,r],[x0+(x1-x0)*.3,r*1.06],[x0+(x1-x0)*.62,r*1.06],[x0+(x1-x0)*.62,r],[x1-.012,r],[x1,r*.7]],c||EGC.AL,14);for(let k=0;k<8;k++){const F=egTilt(E,y,k*45,1,z);F.box(x0+.02,r*.6,-.005,x0+(x1-x0)*.28,r*1.03,.005,EGC.K);}};
// 縦の缶（ろ過器）
const egCan=(E,x,y0,y1,z,r,c)=>E.lathe([x,0,z],'y',[[y0,r*.55],[y0+r*.25,r],[y1-r*.7,r],[y1-r*.6,r*1.08],[y1-r*.15,r*1.08],[y1,r*.6]],i=>i<3?c:EGC.G,14);
// 空気を吸う缶：ひだの帯とふた。軸は ax
const egAir=(E,o,ax,l,r,c)=>{E.lathe(o,ax,[[0,r*.9],[l*.06,r],[l*.2,r],[l*.2,r*.92],[l*.8,r*.92],[l*.8,r],[l*.94,r],[l,r*.8],[l,.02]],i=>i>2&&i<5?EGC.BR:c||EGC.G,18);};
// 排気の端：曲がり管と、斜めに切った口
const egPipe=(E,P,r,c)=>{E.path(P,r,c||EGC.RU,10,4);const a=P[P.length-1],b=P[P.length-2],l=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])||1,d=[0,1,2].map(k=>(a[k]-b[k])/l);E.tube([0,1,2].map(k=>a[k]-d[k]*.02),[0,1,2].map(k=>a[k]+d[k]*.012),r*1.12,EGC.RU2,12);E.tube(a,[0,1,2].map(k=>a[k]+d[k]*.014),r*.86,'#0d0c0b',12);};
const egSeq=(a,b,n)=>[...Array(n).keys()].map(i=>a+(b-a)*(i+.5)/n);
/* ================= 12種類 ================= */
const EGX={
  // 直列4・6気筒：縦に並ぶ頭のふた・右に排気と過給機・左に噴射の列と吸気の箱
  inline(E,g,d){const {l,w,H}=g,h=H/.7,yc=H*.42,n=d.cyl,c=d.col,cd=ckD(c),cl=ckL(c),x0=-l+.52,x1=l-.33,Y=v=>v*h,b=.13;egBell(E,-l,x0,yc,Math.min(.24,yc-.02),cd);egPan(E,x0+.01,x1-.02,b+.03,.02,Y(.2),EGC.G,.5);
    E.cbox(x0,Y(.19),-b,x1,Y(.41),b,.014,c);E.cbox(x0+.02,Y(.41),-b+.015,x1-.01,Y(.485),b-.015,.008,cl);E.box(x0+.015,Y(.405),-b+.008,x1-.005,Y(.415),b-.008,EGC.S2);const xs=egSeq(x0+.03,x1-.02,n),s=(x1-x0-.05)/n;
    for(let i=0;i<n;i++){const x=xs[i];E.cbox(x-s*.44,Y(.48),-b+.035,x+s*.44,Y(.565),b-.035,.02,cd);for(const q of[-.24,.24])E.tube([x+s*q,Y(.56),0],[x+s*q,Y(.565)+.014,0],.012,EGC.CH,6);for(const e of[-1,1]){const S=E.side(e,b);S.panel(Y(.215),Y(.39),x-s*.36,x+s*.36,.014,c,.006,.03);if(e<0)S.tube([.0,Y(.3),x],[.02,Y(.3),x],.024,EGC.S,12);}}
    // 右：排気・過給機
    const [,ez]=egExh(E.sub(p=>p),xs,Y(.45),b-.015,{r:.021,d:.085,dn:.03});const T=E.at(xs[0]+s*.2,Y(.45)-.03+.075,ez+.05);egTurbo(T,.085,90);E.box(xs[0]+s*.2-.075,Y(.42),ez-.025,xs[0]+s*.2-.01,Y(.45)+.03,ez+.045,EGC.RU2);egPipe(E,[[xs[0]+s*.2-.1,Y(.45)+.045,ez+.05],[xs[0]+s*.2-.17,Y(.44),ez+.05],[xs[0]+s*.2-.2,Y(.33),ez+.05],[xs[0]+s*.2-.2,Y(.14),ez+.05]],.034);
    const ax=xs[0]+s*.2+.13;egHose(E,[[ax-.02,Y(.45)+.045,ez+.05],[ax+.06,Y(.45)+.045,ez+.05],[ax+.12,Y(.42),ez+.045]],.036,EGC.RB);egAir(E,[ax+.1,Y(.4),ez+.03],'x',Math.min(.3,x1-ax-.12),.075,EGC.G);E.box(ax+.16,Y(.26),b-.01,ax+.2,Y(.36),ez+.03,EGC.G);
    // 左：吸気の箱・噴射の箱と細い管・ろ過器
    E.cbox(x0+.08,Y(.4),-b-.1,x1-.05,Y(.475),-b-.02,.02,EGC.AL);for(const x of xs)E.box(x-.035,Y(.42),-b-.03,x+.035,Y(.465),-b+.03,EGC.AL);const px=x0+s*.5,pl=Math.min(s*n*.55,.62);E.cbox(px,Y(.27),-b-.11,px+pl,Y(.355),-b+.006,.01,EGC.S2);E.tube([px+pl-.01,Y(.31),-b-.055],[x1+.005,Y(.31),-b-.055],.028,EGC.S,12);
    xs.forEach((x,i)=>{const q=px+.04+(pl-.08)*i/(n-1);E.tube([q,Y(.35),-b-.07],[q,Y(.355)+.018,-b-.07],.011,EGC.BR,6);E.path([[q,Y(.355)+.01,-b-.07],[q,Y(.385),-b-.115],[x,Y(.48),-b-.112],[x,Y(.52),-b-.05],[x,Y(.525),-b+.04]],.0055,EGC.S,4,2);});
    egCan(E,x1-.09,Y(.13),Y(.29),-b-.06,.045,EGC.OR);egCan(E,x1-.2,Y(.13),Y(.29),-b-.06,.04,EGC.CAN);E.box(x1-.25,Y(.28),-b-.09,x1-.04,Y(.315),-b+.01,EGC.G);E.lathe([0,Y(.24),b+.065],'x',[[x0-.005,.03],[x0+.03,.05],[x0+.18,.05],[x0+.19,.036],[x0+.2,.02]],EGC.K,12);E.box(x0+.02,Y(.2),b-.01,x0+.1,Y(.27),b+.05,EGC.G);
    // 前：歯車の覆い・帯・羽根・放熱器
    E.cbox(x1-.006,Y(.17),-b+.01,x1+.04,Y(.47),b-.01,.012,EGC.AL);egAlt(E,x1-.12,x1+.03,Y(.4),b+.08,.05);E.box(x1-.09,Y(.32),b-.01,x1-.05,Y(.38),b+.07,EGC.G);const fy=H*.5;E.tube([x1+.03,fy,0],[x1+.13,fy,0],.022,EGC.S,10);egBelt(E,x1+.065,[[yc-.06,0,.065],[fy,0,.05],[Y(.4),b+.08,.032]],.03);const R=Math.min(w-.06,H*.4);egFan(E,x1+.15,fy,0,R*.94,7);egRad(E,l-.085,l-.005,.05,H-.03,w-.02,x1+.18,fy,R,cd);
    egHose(E,[[x1-.02,Y(.45),-.04],[x1+.03,H-.07,-.09],[l-.17,H-.065,-w*.5],[l-.09,H-.07,-w*.5]],.024);egHose(E,[[x1-.02,Y(.23),-.06],[x1+.05,Y(.14),-.13],[l-.16,.09,-w*.45],[l-.09,.09,-w*.45]],.024);E.box(l-.08,H-.04,-.12,l-.02,H,.12,EGC.G);
    for(const x of[x0+.1,x1-.06])for(const e of[-1,1])egMount(E,x,e,Y(.24),b,w-.05,H);},
  // V型：かたむいた2列（X型は4列）・外へ排気・谷に吸気の箱・後ろに過給機
  vee(E,g,d){const {l,w,H}=g,yc=H*.42,n=d.cyl,X4=!!d.x4,c=d.col,cd=ckD(c),cl=ckL(c),x0=-l+(n>4?.62:.54),x1=l-.4,big=X4?1.35:1,xs=egSeq(x0+.05,x1-.04,n),s=(x1-x0-.09)/n;
    egBell(E,-l,x0,yc,Math.min(.3*big,yc-.02),cd);const bw=X4?.24:.2;if(!X4)egPan(E,x0+.01,x1-.02,bw*.86,.02,yc-.12,EGC.G,.55);else egPan(E,x0+.01,x1-.02,.17,.02,yc-.2,EGC.G,.6);
    E.sub(p=>[p[2],p[1],p[0]]).pl(X4?[[-.17,yc-.21],[.17,yc-.21],[.3,yc-.1],[.3,yc+.08],[.13,yc+.27],[-.13,yc+.27],[-.3,yc+.08],[-.3,yc-.1]]:[[-bw*.86,yc-.13],[bw*.86,yc-.13],[bw*1.05,yc],[bw*.9,yc+.12],[.07,yc+.24],[-.07,yc+.24],[-bw*.9,yc+.12],[-bw*1.05,yc]],x0,x1,c,.02,.01);
    for(let i=0;i<=n;i++){const x=i===n?x1-.02:x0+.05+s*i;for(const e of[-1,1])E.side(e,bw*(X4?1.1:.96)).box(-.03,yc-.1,x-.012,.03,yc+.06,x+.012,cd);}
    // 気筒の列。a＝縦からの角度、U＝外の端までの長さ
    const bank=(a,U,sd,low)=>{const F=egTilt(E,yc,a,sd),v=X4?.115:.095,u0=.1,u1=U*.62;F.cbox(x0+.02,u0,-v,x1-.02,u1,v,.012,c);F.box(x0+.03,u1-.004,-v+.006,x1-.03,u1+.006,v-.006,EGC.S2);
      for(let i=0;i<n;i++){const x=xs[i];F.cbox(x-s*.46,u1+.004,-v+.004,x+s*.46,U*.8,v-.004,.008,cl);F.cbox(x-s*.44,U*.79,-v+.03,x+s*.44,U,v-.03,.022,cd);for(const q of[-.25,.25]){F.box(x+s*q-.008,U-.008,-v+.045,x+s*q+.008,U+.007,v-.045,cd);}F.tube([x,U-.004,0],[x,U+.011,0],.013,EGC.CH,6);for(const e of[-1,1]){const S=F.side(e,v-.002);S.panel(u0+.04,u1-.02,x-s*.36,x+s*.36,.012,c,.005,.02);for(const q of[-.4,.4])F.tube([x+s*q,U*.8-.004,e*(v-.018)],[x+s*q,U*.8+.012,e*(v-.018)],.009,EGC.S,6);}
        // 噴射の管（谷の側）
        F.path([[x-.03,u1-.03,-v-.004],[x-.03,u1+.02,-v-.03],[x-.02,U*.82,-v-.012],[x,U*.86,-v+.04]],.006,EGC.S,4,2);}
      const ex=egExh(F,xs,u1+.045,v-.008,{r:X4?.034:.028,d:X4?.1:.085,dn:X4?.07:.065,x0:x0-.02});return{F,v,U,ex};};
    const B=[];for(const sd of[-1,1]){if(X4){B.push(bank(52,.68,sd),bank(107,.82,sd,1));}else B.push(bank(45,Math.min(.5,(H-yc-.03)*1.414-.105),sd));}
    // 過給機：外の後ろ
    const tr=X4?.13:.1;for(const b of B){const s2=b.ex,W=b.F.T([x0+.02,s2[0],s2[1]]),V=b.F.T([x0+.02,s2[0],s2[1]+.01]);}
    for(const sd of[-1,1]){const a=X4?52:45,q=B[sd<0?0:X4?2:1],u=q.ex[0],v=q.ex[1],cy=yc+u*Math.cos(a*EGR)-v*Math.sin(a*EGR),cz=sd*(u*Math.sin(a*EGR)+v*Math.cos(a*EGR)),tz=sd*Math.min(w-tr*1.25,Math.abs(cz)+tr*.7),ty=Math.min(H-tr*1.2,cy+tr*(X4?.35:.5)),tx=x0-tr*1.0;
      egTurbo(E.sub(p=>[tx+p[0],ty+p[1],tz+sd*p[2]]),tr,X4?-60:-40);E.path([[x0-.01,cy,cz],[x0-.04,cy,cz],[tx-tr*.45,(cy+ty)/2-.01,(cz+tz)/2],[tx-tr*.5,ty-tr*.4,tz]],tr*.36,EGC.RU,9,3);
      if(X4){const q2=B[sd<0?1:3],u2=q2.ex[0],v2=q2.ex[1],a2=107,y2=yc+u2*Math.cos(a2*EGR)-v2*Math.sin(a2*EGR),z2=sd*(u2*Math.sin(a2*EGR)+v2*Math.cos(a2*EGR));E.path([[x0-.01,y2,z2],[x0-.1,y2+.01,z2],[tx-tr*.5,y2+.12,(z2+tz)/2],[tx-tr*.5,ty-tr*.5,tz]],.046,EGC.RU,9,4);}
      egPipe(E,[[tx-tr*1.3,ty,tz],[tx-tr*1.75,ty,tz],[tx-tr*2.0,ty-.09,tz+sd*.02],[tx-tr*2.0,Math.max(.1,ty-.32),tz+sd*.03]],tr*.42);
      // 吸気の管：過給機から谷の箱へ
      const iy=H-(X4?.1:.095);egHose(E,[[tx+tr*.5,ty+tr*.5,tz-sd*tr*.5],[tx+tr*.6,iy-.0,tz-sd*tr*1.4],[x0-.02,iy-.01,sd*.12],[x0+.08,iy-.01,sd*.05]],tr*.36,EGC.S);
      if(X4)egAir(E,[tx+tr*1.25,ty,tz],'x',.3,tr*.9,EGC.G);else egAir(E,[tx+tr*1.25,ty,tz],'x',.17,tr*.85,EGC.G);}
    // 谷：吸気の箱と冷やす箱
    const vy=H-(X4?.16:.15),vw=X4?.2:.12;E.cbox(x0+.04,vy,-vw,x1-.04,H-.035,vw,.024,EGC.AL);E.cbox(x0+.2,yc+.15,-.05,x1-.2,vy+.01,.05,.01,EGC.G2);for(const x of xs)for(const e of[-1,1])E.cbox(x-.04,vy+.015,e>0?vw-.01:-vw-.05,x+.04,vy+.07,e>0?vw+.05:-vw+.01,.012,EGC.AL);for(let i=0;i<=n*2;i++){const x=x0+.08+(x1-x0-.16)*i/(n*2);E.box(x-.006,H-.04,-vw+.03,x+.006,H-.026,vw-.03,EGC.S2);}
    // 前：歯車の覆い・帯・羽根・放熱器
    const R=Math.min(w-.08,H*.42),fy=H*.5;E.lathe([0,yc,0],'x',[[x1-.01,bw*.9],[x1+.03,bw*.9],[x1+.045,bw*.75]],EGC.AL,20);const az=bw+.12,ay=yc-.02;egAlt(E,x1-.16,x1+.04,ay,az,.062);egAlt(E,x1-.14,x1+.04,ay,-az,.05,EGC.G);for(const e of[-1,1])E.box(x1-.1,ay-.03,e>0?bw*.9:-az,x1-.05,ay+.03,e>0?az:-bw*.9,EGC.G);
    E.tube([x1+.03,fy,0],[x1+.17,fy,0],.026,EGC.S,10);egBelt(E,x1+.075,[[yc-.05,0,.085],[fy+.05,0,.055],[ay,az,.04],[ay,-az,.036]],.042);egFan(E,x1+.195,fy,0,R*.94,9);egRad(E,l-.12,l-.005,.05,H-.03,w-.03,x1+.23,fy,R,cd);
    for(const e of[-1,1]){egHose(E,[[x1-.02,H-.09,e*.06],[x1+.05,H-.08,e*.14],[l-.2,H-.075,e*w*.55],[l-.125,H-.08,e*w*.55]],.032);egCan(E,x1-.36,.05,yc-.05,e*(bw+.08),.05,e>0?EGC.OR:EGC.CAN);E.box(x1-.4,yc-.09,e>0?bw*.8:-bw-.1,x1-.32,yc-.045,e>0?bw+.1:-bw*.8,EGC.G);}egHose(E,[[x1,yc-.1,.07],[x1+.06,.12,.12],[l-.2,.1,w*.4],[l-.125,.1,w*.4]],.034);
    E.lathe([0,yc-.12,bw+.05],'x',[[x0-.01,.04],[x0+.04,.062],[x0+.24,.062],[x0+.25,.03]],EGC.K,12);E.box(x0+.03,yc-.13,bw*.7,x0+.12,yc-.06,bw+.05,EGC.G);E.box(l-.11,H-.04,-.2,l-.02,H,.2,EGC.G);
    if(X4){for(const x of[x0+.12,x1-.12])for(const e of[-1,1]){E.sub(p=>[x+p[2],p[1],e*p[0]]).pl([[.26,yc+.02],[1.12,yc+.17],[1.2,yc+.17],[1.2,yc+.2],[1.1,yc+.23],[.26,yc+.12]],-.03,.03,EGC.G,.012,.004);egMount(E,x,e,yc+.2,1.1,1.25,H);}}
    else for(const x of[x0+.06,x1-.05])for(const e of[-1,1])egMount(E,x,e,yc-.05,bw*.9,w-.06,H);},
  // 水平対向8気筒：左右に寝かせたひだの筒・上に平たい大きな羽根・下に消音器
  boxer(E,g,d){const {l,w,H}=g,yc=H*.45,n=d.cyl,c=d.col,cd=ckD(c),x0=-l+.46,x1=l-.26,xs=egSeq(x0+.02,x1-.02,n),s=(x1-x0-.04)/n;egBell(E,-l,x0,yc,Math.min(.2,yc-.02),cd,{r:.66});E.cbox(x0,yc-.13,-.15,x1,yc+.12,.15,.03,EGC.AL);for(const e of[-1,1])for(const q of[-1,1])E.box(x0+.02,yc+q*.1-.01,e*.15-.015,x1-.02,yc+q*.1+.01,e*.15+.015,EGC.S2);E.cbox(x0+.1,.03,-.11,x1-.1,yc-.12,.11,.02,EGC.AL);for(let i=0;i<9;i++){const x=x0+.14+(x1-x0-.28)*i/8;E.box(x-.006,.016,-.1,x+.006,.04,.1,EGC.S2);}
    for(const e of[-1,1]){const S=E.side(e,0);for(const x of xs){const r=s*.44,P=[[.14,r*.78]];for(let i=0;i<7;i++){const t=.155+i*.03;P.push([t,r*.8],[t,r],[t+.01,r],[t+.01,r*.8]);}P.push([.365,r*.8]);const F=E.sub(p=>[x+p[2],yc+p[1],e*p[0]]);F.lathe([0,0,0],'x',P,(i)=>i%4===2?EGC.S:EGC.S2,14);
        S.cbox(.36,yc-.1,x-s*.46,.47,yc+.1,x+s*.46,.012,EGC.AL);for(let q=0;q<4;q++)S.box(.375+q*.024,yc-.108,x-s*.44,.383+q*.024,yc+.108,x+s*.44,EGC.S2);S.panel(yc-.085,yc+.085,x-s*.42,x+s*.42,.06,c,.018,.03,.465);for(const q of[-.045,0,.045])S.panel(yc+q-.006,yc+q+.006,x-s*.34,x+s*.34,.064,cd,.002,.004,.465);for(const a of[-1,1])for(const b of[-1,1])S.tube([.52,yc+a*.066,x+b*s*.34],[.532,yc+a*.066,x+b*s*.34],.009,EGC.CH,6);
        // 吸気の管（上）と排気の管（下）
        E.path([[x,yc+.09,e*.42],[x,yc+.17,e*.4],[x,yc+.175,e*.28],[x*.92,yc+.13,e*.13]],.026,EGC.S,8,3);E.path([[x,yc-.09,e*.42],[x,yc-.15,e*.43],[x*.85+.02,.075,e*.47],[x*.6,.075,e*.5]],.022,EGC.RU,8,3);}
      E.lathe([0,.085,e*.55],'x',[[x0+.05,.03],[x0+.07,.068],[x1-.1,.068],[x1-.08,.03]],EGC.HOT,16);for(const x of[x0+.2,x1-.25])E.lathe([x,.085,e*.55],'x',[[-.012,.07],[-.012,.073],[.012,.073],[.012,.07]],EGC.S,16);egPipe(E,[[x0+.06,.085,e*.55],[x0-.05,.085,e*.56],[x0-.16,.09,e*.62],[x0-.26,.09,e*.64]],.028);for(const x of[x0+.2,x1-.25])E.box(x-.012,.14,e*.55-.01,x+.012,yc-.08,e*.55+.01,EGC.G);E.box(x0+.18,yc-.1,e>0?.44:-.58,x1-.22,yc-.08,e>0?.58:-.44,EGC.G);}
    // 上の羽根：平たい輪・羽根・真ん中の発電機
    const fx=(x0+x1)/2,fy=yc+.12,R=.27;E.lathe([fx,fy,0],'y',[[0,R*.95],[.02,R],[.025,R]],EGC.K,24);egRing(E,fx,H-.03,0,R,.014,c,28,'y');egRing(E,fx,fy+.03,0,R,.014,c,28,'y');for(let k=0;k<8;k++){const a=k*.7854;E.tube([fx+Math.cos(a)*R,fy+.02,Math.sin(a)*R],[fx+Math.cos(a)*R,H-.03,Math.sin(a)*R],.012,cd,6);}E.lathe([fx,fy,0],'y',[[0,.07],[H-fy-.05,.07],[H-fy-.03,.045]],EGC.AL,16);for(let k=0;k<11;k++){const a=k/11*6.28319,F=E.yaw(a/EGR,fx,0);F.rings([[[.06,fy+.03,-.03],[.06,fy+.035,-.034],[.06,H-.045,.03],[.06,H-.05,.034]],[[R*.93,fy+.03,-.05],[R*.93,fy+.035,-.056],[R*.93,H-.045,.05],[R*.93,H-.05,.056]]],EGC.CAN);}
    egBelt(E,x1+.05,[[yc,0,.075],[yc+.09,.17,.035]],.032);egAlt(E,x1-.09,x1+.03,yc+.09,.17,.042);E.tube([x1-.01,yc,0],[x1+.05,yc,0],.03,EGC.S,10);
    egRad(E,l-.09,l-.005,.05,H-.03,w-.08,0,0,0,cd);for(const e of[-1,1])egHose(E,[[x1-.02,yc-.06,e*.1],[x1+.07,yc-.1,e*.2],[l-.14,.1,e*.45],[l-.09,.1,e*.45]],.02,EGC.G);for(const e of[-1,1])E.box(l-.08,H-.04,e*.5-.05,l-.02,H,e*.5+.05,EGC.G);E.path([[x1+.0,yc-.02,-.12],[l-.16,yc-.03,-.14],[l-.09,yc-.03,-.14]],.022,EGC.S2,8,3);
    egCan(E,x1-.05,.05,yc-.1,-.2,.04,EGC.OR);E.box(x1-.09,yc-.13,-.23,x1-.01,yc-.09,-.13,EGC.G);for(const x of[x0+.02,x1-.03])for(const e of[-1,1])egMount(E,x,e,yc-.03,.14,w-.12,H);},
  // 星型9気筒：放射に並ぶひだの筒・押し棒・後ろを回る排気の輪・前の歯車箱
  radial(E,g,d){const {l,w,H}=g,yc=H*.5,yo=H*.42,R=H*.47,c=d.col,cd=ckD(c),X=.12,n=d.cyl;
    E.lathe([0,yc,0],'x',[[X-.3,R*.3],[X-.28,R*.36],[X-.13,R*.4],[X-.1,R*.44],[X+.1,R*.44],[X+.13,R*.4],[X+.24,R*.34],[X+.34,R*.2],[X+.36,R*.12]],i=>i>4?EGC.AL:c,27);
    for(let k=0;k<n;k++){const F=egTilt(E,yc,k*360/n,1),r=.068,P=[[R*.41,r*.8]];for(let i=0;i<6;i++){const t=R*.45+i*R*.045;P.push([t,r*.8],[t,r],[t+R*.016,r],[t+R*.016,r*.8]);}P.push([R*.72,r*.8]);F.lathe([X,0,0],'y',P,i=>i%4===2?EGC.S2:EGC.G2,12);F.cbox(X-.075,R*.71,-.07,X+.075,R*.9,.07,.016,EGC.AL);for(let q=0;q<3;q++)F.box(X-.08,R*(.745+q*.045),-.075,X+.08,R*(.757+q*.045),.075,EGC.S2);for(const e of[-1,1]){F.cbox(X+e*.05-.028,R*.87,-.032,X+e*.05+.028,R*.985,.032,.012,cd);F.tube([X+.105,R*.4,e*.026],[X+.085,R*.88,e*.026],.0085,EGC.CH,6);}F.tube([X-.07,R*.8,.03],[X-.1,R*.8,.03],.012,EGC.CAN,8);
      F.path([[X-.07,R*.78,-.035],[X-.13,R*.77,-.04],[X-.17,R*.7,-.03],[X-.2,R*.66,0]],.021,EGC.RU,8,3);F.path([[X-.15,R*.38,.05],[X-.16,R*.5,.06],[X-.13,R*.7,.05],[X-.07,R*.75,.045]],.017,EGC.S,7,3);F.tube([X+.09,R*.42,.06],[X+.115,R*.42,.06],.011,EGC.S,6);}
    egRing(E,X-.2,yc,0,R*.66,.034,EGC.RU,27);egRing(E,X-.1,yc,0,R*.5,.0085,EGC.BR,27);
    for(const e of[-1,1])egPipe(E,[[X-.2,yc-R*.5,e*R*.44],[X-.24,yc-R*.66,e*R*.7],[X-.36,.1,e*(R*.7+.1)],[X-.56,.09,e*(R*.7+.13)]],.036);
    // 後ろ：補機・歯車で下げて継ぎ手へ
    E.lathe([0,yc,0],'x',[[X-.46,R*.18],[X-.44,R*.26],[X-.28,R*.3]],EGC.G2,20);egBell(E,-l,X-.42,yo,Math.min(.24,yo-.04),cd);for(const e of[-1,1]){E.tube([X-.29,yc+.05,e*.09],[X-.46,yc+.05,e*.09],.04,EGC.K,12);E.lathe([0,yc-.09,e*.1],'x',[[X-.52,.02],[X-.5,.034],[X-.28,.034]],EGC.S2,10);}
    // 前：冷やす羽根と油の冷却器
    E.tube([X+.3,yc,0],[X+.5,yc,0],.028,EGC.S,12);egFan(E,X+.5,yc,0,R*.92,9,cd);const xr=l-.09;egRad(E,xr,l-.005,.04,H-.03,Math.min(w-.12,.62),X+.52,yc,R*.97,cd);for(const e of[-1,1]){egHose(E,[[X+.1,.1,e*.1],[X+.24,.075,e*.24],[xr-.06,.09,e*.42],[xr,.09,e*.42]],.018,EGC.G);E.box(xr+.01,H-.04,e*.3-.06,l-.02,H,e*.3+.06,EGC.G);}
    // 吊る輪と、斜めの管
    egRing(E,X-.32,yc,0,R*.4,.018,EGC.G2,20);for(const e of[-1,1]){for(const [y,z] of[[yc+R*.28,R*.28],[yc-R*.2,R*.34]])E.tube([X-.32,y,e*z],[X-.42,H-.03,e*.62],.016,EGC.G2,8);E.tube([X+.13,yc+R*.2,e*R*.33],[X+.27,yc+R*.62,e*R*.8],.014,EGC.G2,8);E.tube([X+.27,yc+R*.62,e*R*.8],[X+.3,H-.03,e*.62],.014,EGC.G2,8);E.box(X-.5,H-.034,e*.62-.04,X+.4,H,e*.62+.04,EGC.G);}
    // 油のタンク
    E.lathe([0,H-.2,-w+.17],'x',[[-l+.14,.05],[-l+.17,.12],[-l+.54,.12],[-l+.57,.05]],EGC.S,18);for(const x of[-l+.25,-l+.46]){E.lathe([x,H-.2,-w+.17],'x',[[-.014,.12],[-.014,.126],[.014,.126],[.014,.12]],EGC.G,18);E.box(x-.014,H-.1,-w+.1,x+.014,H,-w+.24,EGC.G);}egHose(E,[[-l+.35,H-.31,-w+.17],[-l+.4,.2,-w+.24],[X-.44,yc-.12,-.16],[X-.4,yc-.09,-.1]],.016,EGC.G);},
  // 重油の大きな機関：油受けの台・点検の戸が並ぶ枠・太い筒の列・左右の長い空気と排気の胴・大きなはずみ車
  marine(E,g,d){const {l,w,H}=g,yc=H*.42,n=d.cyl,c=d.col,cd=ckD(c),cl=ckL(c),x0=-l+.62,x1=l-.32,xs=egSeq(x0+.06,x1-.04,n),s=(x1-x0-.1)/n,b=.36;
    // はずみ車（歯付き）と継ぎ手
    E.lathe([0,yc,0],'x',[[-l,.06],[-l+.05,.06],[-l+.05,.13],[-l+.1,.13],[-l+.1,.1],[-l+.3,.1],[-l+.3,.3],[-l+.33,.34],[-l+.33,.375],[-l+.46,.375],[-l+.46,.34],[-l+.44,.3],[-l+.44,.12],[x0+.02,.12]],i=>i<6?EGC.S:EGC.G2,30);for(let k=0;k<30;k++){const F=egTilt(E,yc,k*12,1);F.box(-l+.345,.37,-.018,-l+.445,.392,.018,EGC.G2);}for(let k=0;k<8;k++){const F=egTilt(E,yc,k*45,1);F.tube([-l+.285,.2,0],[-l+.305,.2,0],.035,EGC.K,10);F.tube([-l+.08,.105,0],[-l+.115,.105,0],.013,EGC.S,6);}
    E.cbox(-l+.24,.0,-.4,-l+.52,.05,.4,.01,EGC.G);for(const e of[-1,1])E.cbox(-l+.12,.0,e*.12-.05,-l+.22,yc-.08,e*.12+.05,.01,cd);E.cbox(-l+.12,yc-.13,-.17,-l+.22,yc+.13,.17,.03,cd);
    // 台と枠
    E.cbox(x0,.0,-b-.1,x1,.12,b+.1,.02,cd);for(const e of[-1,1])for(let i=0;i<=n*2;i++){const x=x0+.06+(x1-x0-.12)*i/(n*2);E.tube([x,.11,e*(b+.06)],[x,.145,e*(b+.06)],.018,EGC.S2,6);}E.sub(p=>[p[2],p[1],p[0]]).pl([[-b-.04,.115],[b+.04,.115],[b-.02,.5],[-b+.02,.5]],x0+.02,x1-.02,c,.02,.01);E.cbox(x0+.01,.49,-b,x1-.01,.56,b,.012,cl);
    for(let i=0;i<=n;i++){const x=i===n?x1-.05:x0+.05+s*i;for(const e of[-1,1])E.sub(p=>[x+p[2],p[1],e*p[0]]).pl([[b-.06,.12],[b+.075,.12],[b+.02,.5],[b-.06,.5]],-.022,.022,cd,.01,.004);}
    for(const x of xs)for(const e of[-1,1]){const F=E.sub(p=>{const t=(p[1]-.12)/.38;return[x+p[2],p[1],e*(b+.038-.06*t+p[0])];});F.panel(.17,.43,-s*.32,s*.32,.02,cl,.008,.05);F.bolts(.19,.41,-s*.29,s*.29,.02,.11,.009,EGC.S2);F.handle(.3,0,.12,.02);}
    // 筒の列
    for(let i=0;i<n;i++){const x=xs[i],r=Math.min(s*.41,.27);E.lathe([x,0,0],'y',[[.55,r*1.06],[.58,r*1.06],[.58,r*.92],[.68,r*.92],[.68,r],[.71,r],[.71,r*.9],[.8,r*.9],[.8,r*1.0],[.845,r*1.0],[.86,r*.8]],j=>j>8?EGC.G2:j%4<2?cl:c,24);for(let k=0;k<8;k++){const a=k*.7854+.39;E.tube([x+Math.cos(a)*r*.86,.835,Math.sin(a)*r*.86],[x+Math.cos(a)*r*.86,.885,Math.sin(a)*r*.86],.019,EGC.S,6);}
      E.lathe([x,0,0],'y',[[.84,r*.5],[.9,r*.44],[.9,r*.3],[.96,r*.28],[.975,r*.16]],j=>j>1?EGC.S:EGC.G2,16);for(const e of[-1,1]){E.tube([x+e*r*.5,.85,r*.3],[x+e*r*.5,.93,r*.3],.022,EGC.BR,8);E.path([[x+e*r*.5,.92,r*.3],[x+e*r*.55,.93,r*.7],[x+e*r*.4,.8,b+.0],[x+e*r*.4,.68,b+.06]],.011,EGC.S,6,3);}
      // 排気の曲がり（右）と、空気の口（左）
      E.path([[x,.9,r*.3],[x,.915,r*.75],[x,.89,b+.14],[x,.83,b+.24]],.062,EGC.HOT,10,4);E.lathe([x,.9,r*.42],'z',[[0,.082],[.02,.082]],EGC.RU2,14);E.cbox(x-s*.26,.58,-b-.16,x+s*.26,.7,-r*.7,.02,cd);}
    // 右の排気の胴（帯と留め金）
    const dz=w-.2;E.lathe([0,.74,dz],'x',[[x0+.02,.06],[x0+.05,.13],[x0+.1,.165],[x1-.12,.165],[x1-.07,.13],[x1-.04,.06]],EGC.HOT,22);for(let i=0;i<=n;i++){const x=i===n?x1-.14:x0+.12+s*i*.99;E.lathe([x,.74,dz],'x',[[-.018,.165],[-.018,.174],[.018,.174],[.018,.165]],EGC.S,22);}for(const x of[xs[0]-s*.3,xs[n>>1]+s*.5,xs[n-1]+s*.3]){E.sub(p=>[x+p[2],p[1],p[0]]).pl([[b-.02,.36],[dz+.05,.59],[dz-.09,.62],[b-.02,.5]],-.02,.02,cd,.01,.004);}
    // 左の空気の胴（丸い点検口）
    const az=-w+.21;E.lathe([0,.6,az],'x',[[x0+.02,.05],[x0+.05,.14],[x0+.1,.18],[x1-.12,.18],[x1-.07,.14],[x1-.04,.05]],c,22);for(let i=0;i<n;i++){const S=E.side(-1,-az+.176);if(i%2===0){S.lathe([0,.6,xs[i]],'x',[[-.03,.085],[.012,.085],[.014,.06],[.022,.05]],cl,16);for(let k=0;k<6;k++){const a=k*1.0472;S.tube([.004,.6+Math.cos(a)*.072,xs[i]+Math.sin(a)*.072],[.02,.6+Math.cos(a)*.072,xs[i]+Math.sin(a)*.072],.008,EGC.S,6);}}}for(const x of[xs[0]-s*.45,xs[1]+s*.5,xs[n-2]+s*.5,xs[n-1]+s*.45])E.cbox(x-.025,.1,az-.05,x+.025,.45,az+.06,.01,cd);for(const x of[xs[0]-s*.45,xs[1]+s*.5,xs[n-2]+s*.5,xs[n-1]+s*.45])E.cbox(x-.025,.06,az-.05,x+.025,.11,-b,.01,cd);
    // 前の端：過給機と吸気の筒、排気の口
    const T=E.at(x1+.05,.74,dz-.02);egTurbo(T,.15,150);egAir(E,[x1+.21,.74,dz-.02],'x',.1,.14,EGC.G);E.path([[x1+.1,.62,dz-.16],[x1+.12,.6,.3],[x1+.12,.6,-.3],[x1+.06,.6,az+.1],[x1-.07,.6,az]],.075,EGC.S2,12,4);E.lathe([0,yc,0],'x',[[x1-.03,.17],[x1+.03,.17],[x1+.05,.1],[x1+.12,.1]],cd,20);E.cbox(x1-.04,.02,-.3,x1+.16,.24,.3,.02,EGC.G2);for(const e of[-1,1]){E.lathe([0,.16,e*.18],'x',[[x1+.15,.07],[x1+.24,.07],[x1+.26,.04]],EGC.K,14);}
    // 足場の手すり代わりの細い管・歩み板
    E.grate(x0+.05,x1-.05,.53,b+.03,b+.2,EGC.G2);for(const x of xs)E.box(x-.012,.42,b-.02,x+.012,.505,b+.19,EGC.G);
    for(const y of[.2,.25])E.tube([x0+.05,y,-b-.085],[x1+.02,y,-b-.085],.013,y>.22?EGC.CU:EGC.S,8);for(let i=0;i<=n;i++)E.box(x0+.08+(x1-x0-.16)*i/n-.012,.18,-b-.1,x0+.08+(x1-x0-.16)*i/n+.012,.27,-b-.0,EGC.G);
    // 吊る柱
    for(const x of[x0+.02,(xs[1]+xs[2])/2,(xs[3]+xs[2])/2,x1-.02])for(const e of[-1,1]){const z=e*(b+.075);E.box(x-.03,.1,z-.022,x+.03,H-.012,z+.022,EGC.G2);E.box(x-.07,H-.018,z-.05,x+.07,H,z+.05,EGC.G);}},
  // ガスタービン：吸い口・細かい羽根の段・燃える筒の輪・焼けた色の胴・左右の排気の箱・減速の歯車箱
  turbine(E,g,d){const {l,w,H}=g,yo=H*.42,yc=H*.56,R=Math.min(.23,H-yc-.035),c=d.col,cd=ckD(c),A=[l-.02,l-.3,l-1.35,l-2.05,l-2.55,l-2.95];
    // 吸い口と奥の羽根
    E.lathe([0,yc,0],'x',[[A[1],R*.9],[A[1]+.05,R*.92],[A[0]-.1,R*1.0],[A[0]-.03,R*1.1],[A[0],R*1.08],[A[0]-.02,R*1.0],[A[0]-.1,R*.88],[A[1]+.06,R*.84]],i=>i>4?EGC.K:EGC.AL,26);E.lathe([0,yc,0],'x',[[A[1]+.03,R*.36],[A[1]+.1,R*.3],[A[1]+.17,R*.18],[A[1]+.2,R*.04]],EGC.S,16);for(let k=0;k<16;k++){const F=egTilt(E,yc,k*22.5,1);F.rings([[[A[1]+.07,R*.3,-.008],[A[1]+.074,R*.3,-.01],[A[1]+.1,R*.3,.012],[A[1]+.096,R*.3,.014]],[[A[1]+.07,R*.86,-.022],[A[1]+.074,R*.86,-.026],[A[1]+.11,R*.86,.024],[A[1]+.106,R*.86,.028]]],EGC.S2);}
    // 圧縮の胴：段の継ぎ目・動く羽根の輪と小さな腕
    E.lathe([0,yc,0],'x',[[A[2],R*.72],[A[2]+.03,R*.8],[A[2]+.03,R*.74],[A[1]-.45,R*.8],[A[1]-.02,R*.92],[A[1]-.02,R*1.0],[A[1]+.02,R*1.0]],c,26);const rad=x=>R*(.74+.18*(x-A[2])/(A[1]-A[2]));for(let i=0;i<6;i++){const x=A[1]-.14-i*.145,r=rad(x);E.lathe([x,yc,0],'x',[[-.012,r],[-.012,r+.014],[.012,r+.014],[.012,r]],cd,26);if(i<4){egRing(E,x-.05,yc,0,r+.03,.0065,EGC.BR,26);for(let k=0;k<14;k++){const F=egTilt(E,yc,k*360/14,1);F.tube([x-.075,r-.004,0],[x-.075,r+.022,0],.008,EGC.S,6);F.box(x-.08,r+.018,-.004,x-.045,r+.026,.004,EGC.S2);}}}
    for(const e of[-1,1])E.side(e,0).box(R*.7,yc-.012,A[2]+.03,R*.96,yc+.012,A[1]-.03,cd);
    // 燃える所：8本の筒と、燃料の輪
    E.lathe([0,yc,0],'x',[[A[3],R*.8],[A[3]+.03,R*.86],[A[3]+.07,R*.62],[A[2]-.06,R*.62],[A[2]-.03,R*.84],[A[2],R*.84]],EGC.HOT,24);for(let k=0;k<8;k++){const F=egTilt(E,yc,k*45+22.5,1),q=R*.72;F.lathe([0,q,0],'x',[[A[3]+.05,.03],[A[3]+.12,.052],[A[2]-.2,.056],[A[2]-.12,.056],[A[2]-.12,.062],[A[2]-.09,.062],[A[2]-.05,.036]],i=>i<2?EGC.RU:i>3?EGC.S:EGC.HOT,12);F.path([[A[2]-.07,q+.02,0],[A[2]-.03,q+.045,.0],[A[2]-.1,q+.055,.03],[A[2]-.16,q+.05,.04]],.0065,EGC.CU,5,3);F.tube([A[3]+.24,q+.05,0],[A[3]+.24,q+.066,0],.012,EGC.S,6);}egRing(E,A[2]-.03,yc,0,R*.99,.011,EGC.CU,26);
    // 羽根車の胴（焼けた色）
    E.lathe([0,yc,0],'x',[[A[4],R*.9],[A[4]+.03,R*.98],[A[4]+.05,R*.98],[A[4]+.05,R*.9],[A[3]-.14,R*.78],[A[3]-.12,R*.88],[A[3]-.09,R*.88],[A[3]-.09,R*.78],[A[3]-.02,R*.8],[A[3]-.02,R*.92],[A[3]+.02,R*.92]],i=>i<3?EGC.RU2:i<5?'#6d5a5c':EGC.RU,26);for(let k=0;k<16;k++){const F=egTilt(E,yc,k*22.5,1);F.tube([A[3]-.04,R*.86,0],[A[3]+.035,R*.86,0],.0085,EGC.S,6);}
    // 排気の箱：左右の下へ
    E.cbox(A[5]+.02,yc-R*.98,-R*1.0,A[4]+.02,yc+R*.98,R*1.0,.05,EGC.RU2);for(const e of[-1,1]){const S=E.side(e,R*.98),z0=A[5]+.06,z1=A[4]-.02;S.panel(yc-R*.72,yc+R*.62,z0,z1,w-R-.02,EGC.RU,.01,.05);const G=S.at(w-R-.022,0,0);G.panel(yc-R*.62,yc+R*.52,z0+.035,z1-.035,.006,'#120d0a',.001,.03);cyGlow(G.panel(yc-R*.5,yc+R*.4,z0+.07,z1-.07,.0075,'#ff7a30',.001,.03));for(let q=0;q<4;q++)G.box(.004,yc-R*.55+q*R*.3,z0+.03,.022,yc-R*.51+q*R*.3,z1-.03,EGC.RU2);S.bolts(yc-R*.66,yc+R*.57,z0+.02,z1-.02,w-R-.02,.11,.008,EGC.G);}
    // 減速の歯車箱と継ぎ手
    egBell(E,-l,A[5]+.03,yo,Math.min(.2,yo-.03),cd,{r:.7});E.cbox(A[5]-.09,yo-.17,-.19,A[5]+.03,yc+R*.7,.19,.03,EGC.AL);E.at(A[5]-.09,0,0);for(const e of[-1,1])E.tube([A[5]-.12,yc+.06,e*.09],[A[5]-.08,yc+.06,e*.09],.05,EGC.G,12);
    // 下：補機の歯車箱・油のタンク・管
    const bx=(A[1]+A[2])/2;E.cbox(bx-.3,.05,-.14,bx+.3,yc-R*.78,.14,.025,EGC.AL);for(let i=0;i<3;i++)for(const e of[-1,1]){const x=bx-.2+i*.2;E.side(e,.13).lathe([0,.13,x],'x',[[-.01,.05],[.02,.05],[.025,.04],[.12,.036],[.13,.02]],i===1?EGC.K:EGC.S2,12);}E.lathe([0,.12,-.19],'x',[[A[4]+.1,.04],[A[4]+.13,.08],[A[3]+.1,.08],[A[3]+.13,.04]],EGC.S,16);E.box(A[4]+.2,.1,-.19,A[4]+.23,yc-R*.7,-.12,EGC.G);E.box(A[3]-.02,.1,-.19,A[3]+.01,yc-R*.6,-.12,EGC.G);
    egHose(E,[[A[3]+.12,.12,-.19],[A[3]+.3,.11,-.2],[bx-.4,.12,-.1],[bx-.29,.12,-.08]],.016,EGC.G);E.path([[bx-.29,.16,.08],[A[2]-.02,.16,.16],[A[2]-.03,yc-R*.75,R*.62]],.011,EGC.CU,6,4);E.path([[bx+.05,yc-R*.85,.13],[bx-.1,yc-.02,R+.03],[A[2]-.1,yc+.05,R+.045],[A[3]+.0,yc+.04,R+.015]],.0085,EGC.Y,6,4);for(const x of[bx-.02,A[2]-.05])E.box(x-.01,yc-.03,R*.8,x+.01,yc+.05,R+.03,EGC.G);
    // 吊る輪
    for(const [x,r] of[[A[1]-.02,R*1.0],[A[3]+.0,R*.9],[A[5]+.24,R*.98]])for(const e of[-1,1]){E.box(x-.028,yc-.03,e>0?r*.85:-w+.045,x+.028,yc+.02,e>0?w-.045:-r*.85,EGC.G);E.box(x-.022,yc-.02,e*(w-.07)-.022,x+.022,H-.01,e*(w-.07)+.022,EGC.G2);E.box(x-.055,H-.016,e*(w-.07)-.05,x+.055,H,e*(w-.07)+.045,EGC.G);}},
  // 蓄電モーター：縦のひだの筒・はしのふた・橙の太い線・電気を整える箱・蓄電池の箱
  motor(E,g,d){const {l,w,H}=g,yo=H*.42,yc=H*.5,R=Math.min(.21,H*.4),c=d.col,cd=ckD(c),x0=-l+.34,x1=x0+.66;egBell(E,-l,x0,yo,Math.min(.19,yo-.03),EGC.AL,{r:.72});
    E.lathe([0,yc,0],'x',[[x0-.03,R*.5],[x0-.02,R*.94],[x0+.05,R*.98],[x0+.05,R*.88],[x1-.06,R*.88],[x1-.06,R*.98],[x1,R*.94],[x1+.02,R*.5]],i=>i<3||i>4?EGC.AL:cd,28);for(let k=0;k<28;k++){const F=egTilt(E,yc,k*360/28,1);F.box(x0+.045,R*.86,-.0055,x1-.055,R*1.04,.0055,c);}for(let k=0;k<8;k++){const F=egTilt(E,yc,k*45+10,1);F.tube([x1-.02,R*.8,0],[x1+.018,R*.8,0],.01,EGC.G,6);F.tube([x0+.03,R*.99,0],[x0+.05,R*.99,0],.01,EGC.G,6);}E.lathe([0,yc,0],'x',[[x1+.01,R*.46],[x1+.045,R*.44],[x1+.05,R*.3]],EGC.G,18);
    // 端子の箱と橙の線
    E.cbox(x0+.22,yc+R*.8,-.1,x0+.5,H-.035,.1,.014,EGC.G2);E.box(x0+.21,H-.045,-.11,x0+.51,H-.03,.11,EGC.G);const bx=x1+.12,bw=w-.03;
    // 整える箱（上に放熱のひだ）と蓄電池
    E.cbox(bx,H*.52,-bw,l-.01,H-.09,bw,.016,EGC.G2);for(let i=0;i<13;i++){const z=-bw+.05+(bw*2-.1)*i/12;E.box(bx+.03,H-.095,z-.006,l-.04,H-.03,z+.006,EGC.S);}E.box(bx+.02,H-.032,-bw+.06,l-.03,H-.018,-bw+.1,EGC.G);E.box(bx+.02,H-.032,bw-.1,l-.03,H-.018,bw-.06,EGC.G);
    E.cbox(bx-.02,.035,-bw,l-.01,H*.5,bw,.012,EGC.K);const m=4;for(let i=0;i<m;i++){const F=E.at(l-.012,0,0),a=-bw+.03+(bw*2-.06)*i/m,b=a+(bw*2-.06)/m-.018;F.panel(.06,H*.47,a,b,.012,cd,.004,.014);F.tube([.01,H*.42,(a+b)/2],[.02,H*.42,(a+b)/2],.012,EGC.S,8);cyGlow(F.panel(H*.33,H*.35,(a+b)/2-.03,(a+b)/2+.03,.0145,'#6dff9a',.001,.003));}for(const e of[-1,1]){const S=E.side(e,bw-.002);S.panel(.06,H*.47,bx,l-.04,.01,cd,.004,.02);for(let i=0;i<4;i++)S.panel(.09+i*.042,.108+i*.042,bx+.05,l-.09,.017,c,.005,.008);S.bolts(.075,H*.455,bx+.018,l-.058,.01,.14,.008,EGC.S);S.hatch(H*.56,H-.12,bx+.04,l-.05,EGC.G2,{t:.014});}E.box(bx,H*.49,-bw+.05,l-.03,H*.53,bw-.05,EGC.G);
    for(let i=0;i<3;i++){const z=-.06+i*.06;E.path([[x0+.49,H-.09,z],[x0+.6,H-.085,z],[bx-.06,H*.72,z*1.8],[bx+.01,H*.7,z*2]],.0155,EGC.OR,8,4);E.tube([x0+.495,H-.09,z],[x0+.52,H-.09,z],.021,EGC.K,8);E.tube([bx-.022,H*.7,z*2],[bx+.004,H*.7,z*2],.021,EGC.K,8);}
    for(const e of[-1,1]){egHose(E,[[x1-.12,yc-R*.75,e*R*.5],[x1-.02,yc-R*1.02,e*(R*.6)],[bx-.08,.16,e*.24],[bx-.01,.17,e*.25]],.017,e>0?EGC.BL:EGC.RB);egMount(E,x0+.02,e,yc-.03,R*.8,w-.08,H);E.box(bx+.02,H-.03,e*(bw-.08)-.03,bx+.12,H,e*(bw-.08)+.03,EGC.G);E.box(l-.14,H-.03,e*(bw-.08)-.03,l-.04,H,e*(bw-.08)+.03,EGC.G);}},
  // 蓄電池：鋼の受け皿・電池の箱4つ・押さえの帯・銅の渡し板・橙の太い線・残りを見せる灯り
  batt(E,g,d){const {l,w,H}=g,c=d.col,cd=ckD(c),yt=H*.74;E.cbox(-l,.03,-w,l,.075,w,.012,EGC.G);for(const e of[-1,1]){E.box(-l,.07,e*w-(e>0?.02:0),l,.13,e*w+(e>0?0:.02),EGC.G2);E.box(e*l-(e>0?.02:0),.07,-w,e*l+(e>0?0:.02),.13,w,EGC.G2);}
    for(const a of[-1,1])for(const b of[-1,1]){const x=a*l*.49,z=b*w*.49,p=l*.45,q=w*.45;E.cbox(x-p,.07,z-q,x+p,yt-.035,z+q,.014,c);E.cbox(x-p-.006,yt-.04,z-q-.006,x+p+.006,yt,z+q+.006,.01,cd);for(let i=0;i<5;i++){const u=x-p+.04+(p*2-.08)*i/4;E.box(u-.006,.15,z+b*q-(b>0?.002:.008),u+.006,yt-.07,z+b*q+(b>0?.008:.002),cd);}
      for(const s of[-1,1]){E.tube([x+s*p*.55,yt-.004,z],[x+s*p*.55,yt+.018,z],.02,EGC.BR,10);E.tube([x+s*p*.55,yt+.016,z],[x+s*p*.55,yt+.026,z],.011,EGC.S,6);}}
    for(const b of[-1,1])E.box(-l*.26,yt+.017,b*w*.49-.018,l*.26,yt+.024,b*w*.49+.018,EGC.CU);E.box(l*.735-.018,yt+.024,-w*.49-.018,l*.735+.018,yt+.03,w*.49+.018,EGC.CU);
    for(const s of[-1,1]){E.path([[-l*.735,yt+.02,s*w*.49],[-l*.735,yt+.05,s*w*.4],[-l*.735,H-.05,s*w*.2],[-l*.735,H-.045,s*.05]],.014,s>0?EGC.OR:EGC.K,8,4);}
    E.cbox(-l*.735-.07,H-.075,-.075,-l*.735+.07,H,.075,.01,EGC.G2);
    for(const s of[-1,1]){E.box(-.018,.07,s*w-.012,.018,H-.01,s*w+.012,EGC.G2);E.box(-.05,H-.016,s*(w-.03)-.04,.05,H,s*(w-.03)+.04,EGC.G);for(const x of[-l+.03,l-.03])E.tube([x,.07,s*(w-.03)],[x,H,s*(w-.03)],.012,EGC.G2,8);}E.box(-.018,yt-.002,-w,.018,yt+.008,w,EGC.G2);
    {const S=E.side(1,w);S.cbox(0,.2,l*.3,.018,.32,l*.75,.005,EGC.K);for(let i=0;i<4;i++)cyGlow(S.panel(.235,.285,l*.36+i*l*.08,l*.41+i*l*.08,.0195,'#6dff9a',.001,.003));}},
  // 補助発電機：管の枠・ひだの付いた小さな機関・丸い発電機・上のタンク・操作の板・消音器
  apu(E,g,d){const {l,w,H}=g,c=d.col,cd=ckD(c),r=.017,X=l-.03,Z=w-.04;for(const e of[-1,1]){E.path([[-X,.03,e*Z],[-X,H*.5,e*Z],[-X+.03,H-.05,e*Z],[-X+.09,H-.022,e*Z],[X-.09,H-.022,e*Z],[X-.03,H-.05,e*Z],[X,H*.5,e*Z],[X,.03,e*Z]],r,EGC.K,8,3);E.tube([-X,.045,e*Z],[X,.045,e*Z],r,EGC.K,8);E.box(-X+.12,H-.03,e*Z-.03,X-.12,H,e*Z+.03,EGC.G);}for(const x of[-X,X])for(const y of[.045,H*.5])E.tube([x,y,-Z],[x,y,Z],r,EGC.K,8);for(const x of[-.2,.2])E.box(x-.025,.03,-Z,x+.025,.06,Z,EGC.G);
    // 機関（左）
    const ex=-.17,ey=.17;E.cbox(ex-.12,.06,-.12,ex+.09,.25,.12,.025,EGC.AL);for(const x of[ex-.06,ex+.05])E.box(x-.02,.05,-.1,x+.02,.075,.1,EGC.G);const F=egTilt(E,ey,-28,1),P=[[.06,.05]];for(let i=0;i<6;i++){const t=.09+i*.019;P.push([t,.05],[t,.075],[t+.007,.075],[t+.007,.05]);}P.push([.205,.05]);F.lathe([ex-.01,0,0],'y',P,i=>i%4===2?EGC.S:EGC.S2,14);F.cbox(ex-.075,.2,-.06,ex+.055,.245,.06,.01,EGC.AL);F.cbox(ex-.055,.24,-.045,ex+.035,.265,.045,.012,cd);F.tube([ex-.075,.22,0],[ex-.105,.22,0],.012,EGC.CAN,8);
    E.lathe([ex-.12,ey,0],'x',[[-.1,.04],[-.09,.09],[-.075,.115],[-.02,.12],[.01,.115]],i=>i<1?EGC.K:c,20);for(let k=0;k<10;k++){const G=egTilt(E,ey,k*36,1);G.box(ex-.206,.04,-.005,ex-.19,.1,.005,EGC.K);}
    // 発電機（右）
    E.lathe([0,ey,0],'x',[[ex+.08,.09],[ex+.1,.125],[ex+.14,.125],[ex+.14,.112],[ex+.35,.112],[ex+.35,.125],[ex+.4,.125],[ex+.43,.09],[ex+.44,.05]],i=>i===3||i===4?c:EGC.AL,22);for(let k=0;k<16;k++){const G=egTilt(E,ey,k*22.5,1);G.box(ex+.14,.108,-.005,ex+.35,.122,.005,cd);}for(let k=0;k<8;k++){const G=egTilt(E,ey,k*45,1);G.box(ex+.405,.05,-.012,ex+.434,.095,.012,EGC.K);}E.box(ex+.16,.05,-.08,ex+.33,.075,.08,EGC.G);
    // タンク
    E.cbox(-.2,H-.145,-.2,.26,H-.04,.2,.035,c);E.box(-.21,H-.1,-.21,.27,H-.088,.21,cd);E.tube([.12,H-.045,.08],[.12,H-.012,.08],.032,EGC.K,14);for(const x of[-.12,.18])for(const e of[-1,1])E.box(x-.012,H-.1,e>0?.2:-Z,x+.012,H-.08,e>0?Z:-.2,EGC.G);E.path([[-.1,H-.14,.1],[-.12,.27,.13],[ex+.02,.24,.13],[ex+.03,.21,.115]],.007,EGC.RB,6,3);
    // 操作の板
    {const S=E.side(1,Z-.05);S.cbox(-.03,.08,.02,.03,H*.5+.0,X-.03,.01,EGC.G2);const G=S.at(.03,0,0);for(const [z,k] of[[.1,EGC.K],[.19,EGC.K]]){G.tube([0,.14,z],[.012,.14,z],.03,k,14);G.tube([.01,.14,z],[.014,.14,z],.02,'#5a5d5f',12);}G.tube([0,.2,.29],[.02,.2,.29],.02,EGC.RD,12);G.tube([0,.135,.29],[.006,.135,.29],.03,EGC.S,16);G.tube([.004,.135,.29],[.008,.135,.29],.025,'#e4e2d8',14);cyGlow(G.panel(.2,.215,.09,.13,.006,'#6dff9a',.001,.003));E.box(X-.05,.045,Z-.08,X-.02,.1,Z-.02,EGC.G);E.box(.03,.045,Z-.08,.06,.1,Z-.02,EGC.G);}
    // 消音器
    E.lathe([0,.27,-Z+.09],'x',[[-.24,.03],[-.225,.058],[.02,.058],[.035,.03]],EGC.HOT,16);for(const x of[-.18,-.03])E.box(x-.008,.05,-Z+.083,x+.008,.215,-Z+.097,EGC.G);E.path([[ex-.03,.3,-.11],[ex-.03,.31,-.16],[ex-.03,.3,-Z+.11]],.018,EGC.RU,8,3);egPipe(E,[[.03,.27,-Z+.09],[.1,.27,-Z+.09],[.17,.24,-Z+.08],[.2,.2,-Z+.06]],.016);egAir(E,[ex+.02,.31,.06],'z',.11,.045,EGC.K);E.tube([ex+.02,.31,.07],[ex-.005,.29,.0],.018,EGC.S2,8);},
  // 超小型核融合炉（2×1）：寝かせた輪の容器・巻いた線・発電の胴・放熱の板
  reactorS(E,g,d){const {l,w,H}=g,c=d.col,cd=ckD(c),cl=ckL(c),X=-l*.34,yo=H*.42,R=.27;
    for(const e of[-1,1])E.cbox(-l,.02,e>0?w-.1:-w,l,.1,e>0?w:-w+.1,.01,EGC.G);for(const x of[-l+.06,X+.34,l-.06])E.cbox(x-.05,.03,-w+.03,x+.05,.095,w-.03,.008,EGC.G);E.box(-l+.03,.09,-w+.05,l-.03,.105,w-.05,EGC.G2);
    // 容器：平たい筒と、まわりを巻く線の束
    E.lathe([X,0,0],'y',[[.1,R*.8],[.14,R*.84],[.14,R*1.1],[.19,R*1.1],[.19,R],[.46,R],[.46,R*1.1],[.51,R*1.1],[.52,R*.88],[.57,R*.7],[.6,R*.34],[.62,R*.3]],i=>i<4?EGC.G2:i<6?c:i<8?EGC.G2:i<10?cl:cd,28);{const p=E.lathe([X,0,0],'y',[[.31,R*1.005],[.313,R*1.03],[.337,R*1.03],[.34,R*1.005]],'#8df5e4',28);cyGlow(p);p.glow=.5;}
    for(let k=0;k<10;k++){const a=k*.6283+.3,x=Math.cos(a),z=Math.sin(a),P=r=>[X+x*R*r,0,z*R*r],q=(r,y)=>{const p=P(r);p[1]=y;return p;};E.path([q(1.02,.2),q(1.13,.23),q(1.13,.42),q(1.02,.45)],.02,EGC.CU,6,3);E.tube(q(1.04,.5),q(1.04,.535),.014,EGC.S,6);}
    E.lathe([X,0,0],'y',[[.6,.05],[H-.05,.05],[H-.035,.03]],EGC.S,12);for(let k=0;k<3;k++){const a=k*2.094+.5;E.tube([X+Math.cos(a)*.13,.56,Math.sin(a)*.13],[X+Math.cos(a)*.13,.65,Math.sin(a)*.13],.022,EGC.S2,8);}
    // 発電の胴と、軸
    E.lathe([0,yo,0],'x',[[-.02,.07],[0,.15],[.05,.18],[.08,.18],[.09,.16],[.4,.16],[.41,.18],[.45,.18],[.49,.12],[.5,.05]],i=>i===4||i===5?EGC.OR:EGC.G2,22);for(let k=0;k<14;k++){const F=egTilt(E,yo,k*360/14,1);F.box(.1,.158,-.005,.39,.174,.005,'#a8551c');}for(const x of[.05,.43])E.cbox(x-.025,.1,-.12,x+.025,yo-.1,.12,.008,EGC.G);
    for(const e of[-1,1]){E.path([[X+R*.6,.5,e*R*.72],[X+R*1.05,.56,e*R*.85],[.12,.56,e*.2],[.18,yo+.1,e*.1]],.032,e>0?EGC.RU:EGC.BL,10,4);E.path([[.36,yo+.13,e*.08],[.44,.55,e*.2],[.6,.55,e*.26],[.64,.5,e*.26]],.024,e>0?EGC.CU:EGC.S,8,4);}
    // 放熱の板
    for(let i=0;i<11;i++){const x=.6+i*(l-.68)/10;E.box(x-.005,.14,-w+.06,x+.005,H-.12,w-.06,EGC.S2);}for(const z of[-w+.05,w-.05])for(const y of[.2,.38,.54])E.tube([.57,y,z],[l-.04,y,z],.015,EGC.CU,8);E.cbox(.56,H-.13,-w+.03,l-.02,H-.1,w-.03,.008,EGC.G);E.cbox(.56,.1,-w+.03,l-.02,.14,w-.03,.008,EGC.G);for(const e of[-1,1])E.box(.56,.13,e>0?w-.05:-w+.03,.59,H-.12,e>0?w-.03:-w+.05,EGC.G);
    // 操作の板・力の出る継ぎ手・吊る柱
    {const S=E.side(1,w-.05);S.cbox(-.06,.105,.04,.03,.32,.42,.008,EGC.G2);cyGlow(S.panel(.2,.28,.1,.24,.036,'#5fe0e8',.001,.006));}
    E.lathe([0,yo,0],'x',[[-l-.01,.06],[-l+.02,.06],[-l+.02,.04],[-l+.07,.04],[-l+.07,.09],[X-R*.95,.1]],i=>i<3?EGC.S:EGC.G2,16);
    for(const x of[-l+.05,l-.05])for(const e of[-1,1]){const z=e*(w-.05);E.box(x-.02,.09,z-.02,x+.02,H-.012,z+.02,EGC.G2);E.box(x-.05,H-.016,z-.045,x+.05,H,z+.045,EGC.G);}},
  // 小型核融合炉：厚い台・丸いふたの容器・2本の蒸気の筒・太い管の輪・発電の胴・放熱の板
  reactor(E,g,d){const {l,w,H}=g,c=d.col,cd=ckD(c),cl=ckL(c),X=-l*.36,R=.62,yb=.14,yo=H*.42;
    // 台
    E.cbox(-l,.02,-w+.02,l,yb-.015,-w+.2,.012,EGC.G);E.cbox(-l,.02,w-.2,l,yb-.015,w-.02,.012,EGC.G);for(const x of[-l+.1,X,-.05,.75,l-.1])E.cbox(x-.09,.03,-w+.05,x+.09,yb-.02,w-.05,.01,EGC.G);E.box(-l+.03,yb-.025,-w+.05,l-.03,yb,w-.05,EGC.G2);for(const e of[-1,1]){const S=E.side(e,w-.021);S.stripe(.045,yb-.035,-l+.1,-l+.7,6,0,.006);S.stripe(.045,yb-.035,l-.7,l-.1,6,0,.006);}
    // 容器
    E.lathe([X,0,0],'y',[[yb-.01,R*.82],[yb+.05,R*.86],[yb+.05,R],[yb+.13,R],[yb+.13,R*.92],[.56,R*.92],[.56,R*1.06],[.62,R*1.06],[.625,R*1.02],[.63,R*1.06],[.69,R*1.06],[.7,R*.86],[.78,R*.72],[.84,R*.46],[.86,R*.3]],i=>i<4?EGC.G2:i===7||i===8?EGC.K:i<6?c:i<11?cl:cd,32);{const p=E.lathe([X,0,0],'y',[[.36,R*.925],[.365,R*.94],[.4,R*.94],[.405,R*.925]],'#8df5e4',32);cyGlow(p);p.glow=.5;}for(const y of[.35,.415])E.lathe([X,y,0],'y',[[-.012,R*.92],[-.012,R*.97],[.012,R*.97],[.012,R*.92]],cd,32);
    for(let k=0;k<20;k++){const a=k*.31416,x=X+Math.cos(a)*R*.97,z=Math.sin(a)*R*.97;E.tube([x,.54,z],[x,.73,z],.017,EGC.S,6);E.tube([x,.69,z],[x,.722,z],.026,EGC.G,6);}
    // 上：制御の棒の筒の束と、輪
    for(const [q,m,o] of[[0,1,0],[.13,6,0]])for(let k=0;k<m;k++){const a=k*1.0472,x=X+Math.cos(a)*q,z=Math.sin(a)*q;E.lathe([x,0,z],'y',[[.8,.03],[.9,.03],[.9,.038],[H-.045,.038],[H-.03,.024]],i=>i>1?EGC.S:EGC.G2,10);}egRing(E,X,.91,0,.2,.012,EGC.Y,20,'y');for(let k=0;k<4;k++){const a=k*1.5708+.78;E.tube([X+Math.cos(a)*.2,.91,Math.sin(a)*.2],[X+Math.cos(a)*.27,.79,Math.sin(a)*.27],.01,EGC.Y,6);}
    // 蒸気の筒2本・太い管（熱い管と冷めた管）
    for(const e of[-1,1]){const sx=-.18,sz=e*(w-.42),r=.23;E.lathe([sx,0,sz],'y',[[yb-.01,r*.7],[yb+.03,r*.72],[yb+.05,r*.86],[.52,r*.86],[.6,r*1.06],[.62,r*1.1],[.8,r*1.1],[.87,r*.8],[.9,r*.4]],i=>i<2?EGC.G2:i<4?EGC.S2:i<6?EGC.S:EGC.AL,22);for(const y of[.28,.44])E.lathe([sx,y,sz],'y',[[-.012,r*.86],[-.012,r*.92],[.012,r*.92],[.012,r*.86]],EGC.G,22);
      const A=[X+R*.6,.5,e*R*.68];E.path([A,[X+R*.95,.5,e*R*1.0],[sx-.34,.46,sz-e*.05],[sx-.16,.38,sz]],.072,EGC.RU,12,4);E.path([[X+R*.5,.25,e*R*.74],[X+R*.8,.25,e*R*1.25],[sx-.32,.24,sz+e*.06],[sx-.16,.25,sz]],.062,EGC.BL,12,4);for(const [p,q,k] of[[[X+R*.72,.5,e*R*.8],[X+R*.78,.5,e*R*.855],.092],[[sx-.21,.405,sz-e*.01],[sx-.17,.385,sz],.092]])E.tube(p,q,k,EGC.G2,14);E.lathe([X+R*.95,0,e*R*1.45],'y',[[yb-.01,.1],[.17,.12],[.3,.12],[.31,.075],[.46,.07],[.47,.04]],i=>i>2?EGC.K:EGC.BL,14);
      // 蒸気の管 → 発電の胴
      E.path([[sx,.88,sz],[sx+.03,.935,sz],[sx+.22,.935,sz-e*.1],[.36,.9,e*.34],[.46,.72,e*.17]],.042,EGC.S,10,4);E.tube([sx,.85,sz],[sx,.9,sz],.06,EGC.G2,12);}
    // 発電の胴と電気の胴（軸は yo の高さ）
    const T=.46;E.lathe([0,yo+.08,0],'x',[[T-.3,.08],[T-.28,.2],[T-.18,.26],[T-.02,.28],[T,.31],[T+.05,.31],[T+.07,.28],[T+.18,.2],[T+.24,.18],[T+.26,.1],[T+.36,.1]],i=>i<3?EGC.S:i<6?EGC.G2:EGC.S,26);for(let k=0;k<14;k++){const F=egTilt(E,yo+.08,k*360/14,1);F.tube([T-.012,.293,0],[T+.062,.293,0],.011,EGC.G,6);}E.lathe([0,yo+.08,0],'x',[[T+.32,.12],[T+.34,.23],[T+.38,.25],[T+.8,.25],[T+.84,.23],[T+.86,.12]],i=>i===2?EGC.OR:EGC.G2,26);for(let k=0;k<20;k++){const F=egTilt(E,yo+.08,k*18,1);F.box(T+.39,.245,-.006,T+.79,.268,.006,'#a8551c');}for(const x of[T-.2,T+.12,T+.44,T+.74])E.cbox(x-.035,yb-.01,-.2,x+.035,yo-.09,.2,.01,EGC.G);
    // 放熱の板の列（端）
    for(const e of[-1,1]){const x0=l-.52,x1=l-.03,z0=e>0?.08:-w+.05,z1=e>0?w-.05:-.08;for(let i=0;i<13;i++){const x=x0+.03+(x1-x0-.06)*i/12;E.box(x-.006,yb+.04,z0+.03,x+.006,H-.1,z1-.03,EGC.S2);}for(const z of[z0+.03,z1-.03,(z0+z1)/2])for(const y of[yb+.1,(yb+H)/2-.02,H-.17])E.tube([x0,y,z],[x1,y,z],.02,EGC.CU,8);for(const z of[z0,z1-.03]){E.box(x0-.01,yb-.01,z,x0+.03,H-.06,z+.03,EGC.G);E.box(x1-.03,yb-.01,z,x1+.01,H-.06,z+.03,EGC.G);}E.cbox(x0-.01,H-.1,z0,x1+.01,H-.055,z1,.008,EGC.G);for(const F of[E.back(x0-.008),E.at(x1+.004,0,0)])for(const [a,b] of[[z0+.03,(z0+z1)/2-.01],[(z0+z1)/2+.01,z1-.03]]){F.panel(yb+.05,H-.11,a,b,.012,c,.005,.03);for(let i=0;i<4;i++)F.panel(yb+.14+i*.12,yb+.17+i*.12,a+.06,b-.06,.02,cd,.006,.012);F.bolts(yb+.075,H-.135,a+.025,b-.025,.012,.16,.009,EGC.S);}E.cbox(x0-.01,yb-.01,z0,x1+.01,yb+.045,z1,.008,EGC.G);
      E.path([[x0+.01,H-.17,e*.45],[x0-.12,H-.17,e*.45],[T+.4,.72,e*.44],[T+.1,.66,e*.3],[T+.03,.58,e*.24]],.032,e>0?EGC.RU:EGC.BL,10,4);}
    E.grate(-l+.4,-.45,yb+.012,-w+.12,-w+.5,EGC.G);E.grate(-.02,l-.56,yb+.012,-w+.08,-w+.42,EGC.G);E.grate(-.02,l-.56,yb+.012,w-.42,w-.12,EGC.G);for(const [i,k] of[[0,EGC.OR],[1,EGC.K],[2,EGC.K]])E.path([[T+.6,yo-.12,-.2-i*.012],[T+.5-i*.05,yb+.03,-.36-i*.05],[.1,yb+.022,-.52-i*.05],[-.5,yb+.022,-.86-i*.05],[-l+.33,yb+.05,-w+.36+i*.05]],.017,k,7,4);
    // 操作の箱・圧をためる筒
    {const z=-w+.08;E.cbox(-l+.06,yb-.01,z,-l+.34,.76,z+.42,.014,EGC.G2);const F=E.back(-l+.06);F.panel(.5,.68,z+.06,z+.36,.008,EGC.K,.002,.01);cyGlow(F.panel(.52,.66,z+.08,z+.34,.01,'#5fe0e8',.001,.008));F.hatch(.2,.44,z+.06,z+.36,EGC.G2,{t:.014});}
    E.lathe([-l+.24,0,w-.28],'y',[[yb-.01,.1],[yb+.05,.13],[yb+.09,.17],[.7,.17],[.78,.12],[.8,.05]],EGC.AL,20);for(const y of[.3,.58])E.lathe([-l+.24,y,w-.28],'y',[[-.014,.17],[-.014,.178],[.014,.178],[.014,.17]],EGC.G,20);E.path([[-l+.24,.79,w-.28],[-l+.26,.86,w-.3],[-l+.45,.84,w-.55],[X-R*.45,.72,R*.62],[X-R*.42,.6,R*.6]],.026,EGC.S,8,4);
    // 力の出る継ぎ手と、吊る柱
    E.lathe([0,yo,0],'x',[[-l-.01,.075],[-l+.03,.075],[-l+.03,.05],[-l+.12,.05],[-l+.12,.15],[-l+.16,.17],[X-R*.8,.17]],i=>i<3?EGC.S:EGC.G2,18);E.cbox(-l+.13,yb-.01,-.13,X-R*.8,yo-.1,.13,.012,EGC.G);
    for(const x of[-l+.42,.12,l-.58])for(const e of[-1,1]){const z=e*(w-.07);E.box(x-.03,yb-.03,z-.03,x+.03,H-.012,z+.03,EGC.G2);E.box(x-.08,H-.018,z-.06,x+.08,H,z+.05,EGC.G);}}};
/* ---- 置いた1基を作る。yb〜yt＝高さの範囲（車高が低いと、その分だけ縦に縮む） ---- */
function egBuild(e,d,xc,zc,yb,yt){const P=[],H=d.h,q=(yt-yb)/H,E=ckOn(p=>{P.push(p);return 0;},p=>[xc+p[0],yb+p[1],zc+p[2]],1);(EGX[d.kind]||EGX.inline)(E,{l:d.w/2-.08,w:d.d/2-.05,H},d);if(Math.abs(q-1)>.002){/* 管の太さも一緒に縮めないと、底より上へ出る */const S=M4.id();S[5]=q;S[13]=yb*(1-q);xfParts(P,S);}if(e.r)rotParts(P,xc,zc,Math.PI/2);return P;}
// 履帯へ力を伝える軸：真ん中の歯車箱・継ぎ手・横の軸。x1＝エンジンの継ぎ手の場所（無ければ箱を出さない）
function egShaft(sx,ys,zc,za,zb,x1){const P=[],E=ckOn(p=>{P.push(p);return 0;},p=>p,1);if(x1!=null){E.lathe([sx,ys,zc],'z',[[-.17,.06],[-.15,.09],[-.09,.1],[-.06,.135],[.06,.135],[.09,.1],[.15,.09],[.17,.06]],EGC.G2,18);E.tube([sx,ys,zc],[x1+.02,ys,zc],.05,EGC.S,12);for(let k=0;k<6;k++){const F=egTilt(E,ys,k*60,1,zc);F.tube([sx+.1,.045,0],[sx+.14,.045,0],.01,EGC.S,6);}}
  E.tube([sx,ys,za],[sx,ys,zb],.036,EGC.S2,12);for(const [z,s] of[[za,1],[zb,-1]])if(Math.abs(z-zc)>.35){E.lathe([sx,ys,z],'z',s>0?[[-.02,.075],[.02,.075],[.03,.055],[.09,.05]]:[[-.09,.05],[-.03,.055],[-.02,.075],[.02,.075]],EGC.G,14);const m=zc-s*.25;E.lathe([sx,ys,m],'z',[[-.05,.045],[-.04,.062],[.04,.062],[.05,.045]],EGC.G,14);}return P;}
// 面だけを渡すので、なめらかな部品は、動かし終わってから頂点ごとの向きを面に持たせる
{const _e=engineFaces;engineFaces=function(out){const n0=out.length;_e(out);const G=new Map();for(let i=n0;i<out.length;i++){const f=out[i];if(f.egS){let a=G.get(f.egS);if(!a)G.set(f.egS,a=[]);a.push(f);}}for(const F of G.values()){const N=smoothN(F);F.forEach((f,i)=>{const c=f.c.map(v=>v/255);f.vn=N[i].map(n=>[...n,...c]);f.noInk=1;});}};}
