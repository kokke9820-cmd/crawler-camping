'use strict';
/* ==== クレーン・採掘の装置の作り直し（作者の指示 2026-12-22「写真検索などをしつつ今までのパーツのブラッシュアップをして」） ====
   このファイルは描く道具。形は crane-std.js（今までの12種類）・crane-mine.js（採掘の7種類）・crane-art.js（絵から作った新しい種類）。
   車両の組み立てで使うので、ends-kit.js の後・start.js の前に読む。
   座標：x＝腕を伸ばす向き、y＝上、z＝横（真ん中が0）、原点は置いた床の中心。大きさ小のときの m で書き、中・大は K.s 倍になる。
   ボルト・はしご・手すり・取っ手・灯り・綱の太さは、大きさが変わっても元の寸法のまま（作者の指示。E.real の中が実寸） */
const CKC={K:'#1d1e1f',G:'#4b4e50',G2:'#66696b',S:'#9fa3a5',CH:'#d4d7d8',rope:'#343536',hose:'#18191a',Y:'#c8961e',cw:'#55585a',cw2:'#47494b',LT:'#fff0c0',AM:'#ffa040',RD:'#ff4030',GL:'#2c4654',GH:'#6d8d9b',gr:'#54575a',lad:'#6c7072',seat:'#2a2826',sand:'#8d8a82'};
const ckD=c=>shadeHex(c,.82),ckL=c=>mixHex(c,'#ffffff',.1);
// K（KB の作図）に描く道具を作る。K.base が true の間は回らない側へ入る
function ckE(K){return ckOn(p=>K.put(p),p=>K.W(p[0],-p[2],p[1]),K.s);}
function ckOn(put,T,S){const A={sm:0,win:0,em:0,push(){for(const p of arguments){if(A.sm&&!p.nsm){p.sm=1;for(const f of p.faces)f.ns=1;}if(A.win)p.win=true;put(p);}return 0;},get length(){return 0;}};return ckWrap(enKit(A,T),S||1,A);}
function ckWrap(E,S,A){const sb=E.sub,o0={};for(const k of['tube','path','loftW','rail','ladder','handle','shackle','lampR','lampQ','panel','bolts','chain'])o0[k]=E[k];
  const sub=f=>ckWrap(sb(f),S,A),flag=(k,f)=>function(){const o=A[k];A[k]=1;try{return f.apply(E,arguments);}finally{A[k]=o;}};
  E.S=S;E.A=A;E.sub=sub;E.smooth=f=>flag('sm',f)();E.glass=f=>flag('win',f)();
  for(const k of['tube','path','loftW'])E[k]=flag('sm',o0[k]);
  // 実寸の道具：o を原点に、長さをそのままの m で書ける
  E.real=(x,y,z)=>S===1?sub(p=>[x+p[0],y+p[1],z+p[2]]):sub(p=>[x+p[0]/S,y+p[1]/S,z+p[2]/S]);
  E.face=(b0,y0,b1,y1)=>{const L=Math.hypot(b1-b0,y1-y0),u=[(b1-b0)/L,(y1-y0)/L],F=sub(p=>[b0+u[0]*p[1]+u[1]*p[0],y0+u[1]*p[1]-u[0]*p[0],p[2]]);F.L=L;return F;};
  E.side=(s,z)=>sub(p=>[p[2],p[1],s*(z+p[0])]);          // 横の面：x＝外へ、y＝上、z＝前
  E.up=y=>sub(p=>[p[1],y+p[0],p[2]]);                     // 上の面：x＝上、y＝前、z＝横
  E.at=(x,y,z)=>sub(p=>[x+p[0],y+p[1],z+p[2]]);
  E.back=x=>sub(p=>[x-p[0],p[1],p[2]]);                   // 後ろの面：x＝後ろへ
  // 腕：根元 (x0,y0)、角度 el（度）。中は x＝腕に沿う・y＝腕に直角（上）・z＝横。P(t,n,z)＝外の座標
  E.arm=(x0,y0,el,z0)=>{const c=Math.cos(el*Math.PI/180),s=Math.sin(el*Math.PI/180),f=p=>[x0+p[0]*c-p[1]*s,y0+p[0]*s+p[1]*c,(z0||0)+p[2]],F=sub(f);F.P=(t,n,z)=>f([t,n||0,z||0]);F.el=el;return F;};
  // 縦の軸のまわりに回す（度）
  E.yaw=(a,x,z)=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);x=x||0;z=z||0;return sub(p=>[x+p[0]*c-p[2]*s,p[1],z+p[0]*s+p[2]*c]);};
  const r3=k=>r=>r/(k===1?S:Math.sqrt(S));
  E.nut=(y,z,x,r,c)=>{const q=r3(1)(r||.016);o0.tube([(x||0)-.012/S,y,z],[(x||0)+q*.8,y,z],q,c||CKC.G,6);};
  E.bolts=(y0,y1,z0,z1,x,st,r,c)=>o0.bolts(y0,y1,z0,z1,x,st>5?st:st/Math.sqrt(S),r,c);
  E.rail=(P,h,c,o)=>{o=Object.assign({},o||{});o.r=(o.r||.016)/S;const B=[];const st=(o.st||.6)/S;for(let i=0;i<P.length;i++){B.push(P[i]);if(i<P.length-1){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(l/st));for(let k=1;k<n;k++)B.push([0,1,2].map(q=>a[q]+(b[q]-a[q])*k/n));}}
    flag('sm',o0.rail)(B,h/S,c||CKC.Y,o);};
  E.ladder=(p,q,c,hw)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])*S;flag('sm',o0.ladder)(p,q,(hw||.13)/S,Math.max(2,Math.round(L/.24)),c||CKC.lad,.013/S);};
  E.handle=(y,z,l,x,v,c)=>{const R=E.real(x||0,y,z);R.handle0(0,0,l,0,v,c);};E.handle0=flag('sm',o0.handle);
  E.panel=o0.panel;
  /* ---- 回した形（軸 ax に沿う長さ t と半径 r の並び） ---- */
  E.lathe=(o,ax,pr,c,n,flat)=>{n=n||18;const n0=n,F=[],pt=(t,r,a)=>{const u=Math.cos(a)*r,v=Math.sin(a)*r;return ax==='x'?[o[0]+t,o[1]+u,o[2]+v]:ax==='y'?[o[0]+u,o[1]+t,o[2]+v]:[o[0]+u,o[1]+v,o[2]+t];},T=E.T,C=typeof c==='function'?c:()=>c;{const R=Math.max(...pr.map(p=>p[1])),a=T(pt(pr[0][0],0,0)),b=T(pt(pr[0][0],R,0));n=rSeg(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),n);}
    if(pr[0][1]>1e-4)pr=[[pr[0][0],0]].concat(pr);if(pr[pr.length-1][1]>1e-4)pr=pr.concat([[pr[pr.length-1][0],0]]);
    for(let i=0;i<pr.length-1;i++){const [t0,r0]=pr[i],[t1,r1]=pr[i+1],l=Math.hypot(t1-t0,r1-r0);if(l<1e-6)continue;const nt=-(r1-r0)/l,nr=(t1-t0)/l;for(let k=0;k<n;k++){const a=k/n*6.28319,b=(k+1)/n*6.28319,m=(a+b)/2,tm=(t0+t1)/2,rm=(r0+r1)/2,q=[];
        if(r0<1e-4)q.push(pt(t0,0,a),pt(t1,r1,b),pt(t1,r1,a));else if(r1<1e-4)q.push(pt(t0,r0,a),pt(t0,r0,b),pt(t1,0,a));else q.push(pt(t0,r0,a),pt(t0,r0,b),pt(t1,r1,b),pt(t1,r1,a));
        F.push(polyFace(q.map(T),C(i),T(pt(tm-nt*.02,rm-nr*.02,m))));}}
    const p=partOf(rSt(F,n0,n));if(!flat){const s=A.sm;A.sm=1;A.push(p);A.sm=s;}else A.push(p);return p;};
  // 滑車：溝・ハブ・肉抜き穴
  E.sheave=(x,y,z,r,w,c,lo)=>{c=c||CKC.G;const h=w/2;E.lathe([x,y,z],'z',lo?[[-h,r*.98],[-h*.6,r],[0,r*.84],[h*.6,r],[h,r*.98]]:[[-h,.2*r],[-h,.32*r],[-h*.4,.36*r],[-h*.4,.76*r],[-h,.82*r],[-h,.97*r],[-h*.7,r],[0,.84*r],[h*.7,r],[h,.97*r],[h,.82*r],[h*.4,.76*r],[h*.4,.36*r],[h,.32*r],[h,.2*r]],c,lo?14:18);
    if(!lo){for(let k=0;k<5;k++){const a=k*1.2566+.3,q=[x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56];o0.tube([q[0],q[1],z-h*.44],[q[0],q[1],z+h*.44],r*.11,'#121314',8);}E.tube([x,y,z-h*1.12],[x,y,z+h*1.12],r*.14,CKC.S,10);}};
  // ピン：両はしの止め板とボルト付き。hw＝幅の半分
  E.pin=(x,y,z,r,hw,c)=>{E.tube([x,y,z-hw],[x,y,z+hw],r,c||CKC.S,12);for(const s of[-1,1]){E.tube([x,y,z+s*hw],[x,y,z+s*(hw+r*.35)],r*1.45,CKC.G,12);const B=E.side(s,s*z+hw+r*.35);o0.tube([x,y,z+s*(hw+r*.3)],[x,y,z+s*(hw+r*.62)],r*.55,CKC.S,6);}};
  // 板：横から見た輪郭（角の丸み r）を z0〜z1 へ
  E.pl=(P,z0,z1,c,r,bv)=>E.prof(P,z0,z1,c,r==null?.03:r,bv==null?Math.min(.008,Math.abs(z1-z0)*.25):bv);
  // 左右の板
  E.pl2=(P,z,t,c,r)=>{for(const s of[-1,1])E.pl(P,s*z-(s<0?t:0),s*z+(s>0?t:0),c,r);};
  // 曲がった箱形の腕：中心線 C＝[[x,y,厚みの半分],…] を幅 ±hz に。端の面取り付き
  E.beam=(C,hz,c,o)=>{o=o||{};const n=o.n||5,g=i=>C[Math.max(0,Math.min(C.length-1,i))],P=[];for(let i=0;i<C.length-1;i++)for(let k=0;k<(o.st?1:n);k++){const t=k/n,a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);P.push(o.st?b:[0,1,2].map(q=>.5*(2*b[q]+(d[q]-a[q])*t+(2*a[q]-5*b[q]+4*d[q]-e[q])*t*t+(3*b[q]-a[q]-3*d[q]+e[q])*t*t*t)));}P.push(C[C.length-1]);
    const U=[],D=[];P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=[-(b[1]-a[1])/l,(b[0]-a[0])/l];U.push([p[0]+q[0]*p[2],p[1]+q[1]*p[2]]);D.unshift([p[0]-q[0]*p[2],p[1]-q[1]*p[2]]);});
    const O=U.concat(D),bv=o.bv==null?.022:o.bv;E.prof(O,-hz,hz,c,0,bv);
    if(o.fl){for(const Q of[U,D]){const F=[];for(let i=0;i<Q.length;i++){const p=P[Q===U?i:P.length-1-i],v=[Q[i][0]-p[0],Q[i][1]-p[1]],l=Math.hypot(...v)||1;F.push([Q[i],[Q[i][0]+v[0]/l*o.fl,Q[i][1]+v[1]/l*o.fl]]);}E.prof(F.map(f=>f[0]).concat(F.map(f=>f[1]).reverse()),-hz-.012,hz+.012,o.fc||c,0,0);}}
    return{P,U,D};};
  // 断面の列：S＝[[x,半分の高さ,半分の幅,角],…]。u＝底を丸くする
  E.sect=(S1,c,u)=>{const ring=([x,h,w,k])=>{k=k==null?.03:k;const Q=u?[[-h+k*.4,w-k*.0],[-h*.55,w],[h-k,w],[h,w-k],[h,-w+k],[h-k,-w],[-h*.55,-w],[-h+k*.4,-w+k*.0]]:[[-h+k,w],[h-k,w],[h,w-k],[h,-w+k],[h-k,-w],[-h+k,-w],[-h,-w+k],[-h,w-k]];
      if(u){const R=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;R.push([-h*.45-Math.sin(a)*h*.55,-Math.cos(a)*w]);}return[[h-k,-w],[h,-w+k],[h,w-k],[h-k,w]].concat(R.reverse()).map(([y,z])=>[x,y,z]);}
      return Q.map(([y,z])=>[x,y,z]);};
    return E.rings(S1.map(ring),c);};
  /* ---- 油圧の筒（目玉・口金・管の口・銀の棒） ---- */
  E.cyl=(p,q,r,o)=>{o=o||{};const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),d=[0,1,2].map(k=>(q[k]-p[k])/L),at=(t,n)=>[p[0]+d[0]*L*t-d[1]*(n||0),p[1]+d[1]*L*t+d[0]*(n||0),p[2]+d[2]*L*t],f=o.f||.56,c=o.c||CKC.G,e=r*1.5/L,rr=o.rr||r*.56,sg=o.up===-1?-1:1;
    E.tube(at(e*.6),at(f),r,c,14);E.tube(at(e*.6),at(e*1.2),r*1.1,CKC.K,14);E.tube(at(f-r*.9/L),at(f),r*1.16,CKC.G2,14);E.tube(at(f),at(f+r*.35/L),r*.86,CKC.K,14);E.tube(at(f),at(1-e*.5),rr,CKC.CH,12);
    for(const [m,k] of[[p,1.1],[q,.95]]){E.tube([m[0],m[1],m[2]-r*1.05],[m[0],m[1],m[2]+r*1.05],r*k,CKC.G2,14);E.tube([m[0],m[1],m[2]-r*1.4],[m[0],m[1],m[2]+r*1.4],r*.42,CKC.S,10);}
    const a=at(e*1.6,sg*r*1.05),b=at(f-r*1.6/L,sg*r*1.05);o0.tube(at(e*1.6,0),at(e*1.6,sg*r*1.35),r*.26,CKC.K,6);o0.tube(at(f-r*1.6/L,0),at(f-r*1.6/L,sg*r*1.35),r*.26,CKC.K,6);E.tube(at(e*1.6,sg*r*1.28),at(f-r*1.6/L,sg*r*1.28),r*.13,CKC.S,6);
    return[at(e*1.6,sg*r*1.4),at(f-r*1.6/L,sg*r*1.4)];};
  // 受け金具：面の点 a からピン p へ、2枚の耳。g＝間の半分
  E.lug=(a,p,g,h,c,t)=>{t=t||.016;const L=Math.hypot(p[0]-a[0],p[1]-a[1])||1e-3,F=E.arm(a[0],a[1],Math.atan2(p[1]-a[1],p[0]-a[0])*180/Math.PI,p[2]||0);for(const s of[-1,1])F.pl([[-.02,-h*1.25],[-.02,h*1.25],[L,h*.8],[L+h*.8,h*.25],[L+h*.8,-h*.25],[L,-h*.8]],s*g,s*(g+t),c,h*.4,.003);E.pin(p[0],p[1],p[2]||0,h*.42,g+t);};
  E.hose=(P,r,c)=>E.path(P,(r||.013)/Math.sqrt(S),c||CKC.hose,6,3);
  E.rope=(P,r)=>{for(let i=0;i<P.length-1;i++)E.tube(P[i],P[i+1],(r||.008)/S,CKC.rope,5);};
  /* ---- 滑り止めの平らな板 ---- */
  E.deck=(x0,x1,y,z0,z1,c,t)=>{t=t||.03;E.cbox(x0,y-t,z0,x1,y,z1,.006,c||CKC.gr);const nx=Math.min(14,Math.max(2,Math.round((x1-x0)*S/.16))),nz=Math.min(14,Math.max(2,Math.round((z1-z0)*S/.16))),f=[];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+(x1-x0)*(i+.5)/nx,z=z0+(z1-z0)*(j+.5)/nz,s=(i+j)%2?1:-1,a=.045/S,b=.009/S;f.push(polyFace([[x-a,y+.004/S,z-s*a-b],[x+a,y+.004/S,z+s*a-b],[x+a,y+.004/S,z+s*a+b],[x-a,y+.004/S,z-s*a+b]].map(E.T),mixHex(c||CKC.gr,'#ffffff',.14),E.T([x,y-1,z])));}A.push(partOf(f));};
  // すのこ（細い板の並び）
  E.grate=(x0,x1,y,z0,z1,c)=>{c=c||CKC.gr;const t=.03/S;for(const z of[z0,z1-.02/S])E.cbox(x0,y-t,z,x1,y,z+.02/S,.002,c);for(const x of[x0,x1-.02/S])E.cbox(x,y-t,z0,x+.02/S,y,z1,.002,c);const n=Math.min(26,Math.max(3,Math.round((x1-x0)*S/.06)));for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n;E.box(x-.005/S,y-t*.9,z0,x+.005/S,y-.002/S,z1,c);}for(let k=1;k<3;k++){const z=z0+(z1-z0)*k/3;E.box(x0,y-t*.8,z-.004/S,x1,y-t*.2,z+.004/S,c);}};
  // 警告の斜め縞（面の道具の中で）
  E.hz=(y0,y1,z0,z1,x)=>E.stripe(y0,y1,z0,z1,Math.max(2,Math.round((z1-z0)/((y1-y0)*1.15))),x||0,.006);
  // 作業灯（実寸の箱）：x＝向き
  E.work=(x,y,z,r,tilt)=>{const R=E.real(x,y,z),c=Math.cos((tilt||0)*Math.PI/180),s=Math.sin((tilt||0)*Math.PI/180),F=R.sub(p=>[p[0]*c+p[1]*s,-p[0]*s+p[1]*c,p[2]]);r=r||.055;R.tube([0,-r*1.7,0],[0,-r*.6,0],r*.22,CKC.K,6);F.cbox(-r*.7,-r*.85,-r*1.05,r*.35,r*.85,r*1.05,r*.25,CKC.K);F.glow([r*.34,0,0],[r*.44,0,0],r*.72,CKC.LT,14);};
  E.beacon=(x,y,z,c)=>{const R=E.real(x,y,z);R.lathe([0,0,0],'y',[[0,.055],[.025,.055],[.03,.045]],CKC.K,12);const g=R.lathe([0,0,0],'y',[[.03,.042],[.085,.04],[.105,.025],[.11,0]],c||CKC.AM,12);cyGlow(g);};
  return E;}
/* ---- 旋回輪：下の輪（回らない）・歯・ボルトの輪・回す電動機 ---- */
function ckSlew(E,K,R,y0,h,c){const b=K.base;K.base=true;E.lathe([0,0,0],'y',[[y0,R*1.06],[y0+h*.18,R*1.06],[y0+h*.24,R*.98],[y0+h*.3,R*.93]],CKC.G,32);for(let i=0;i<20;i++){const a=i/20*6.283;const R1=E.up(y0+h*.18).sub(p=>p);R1.nut(Math.cos(a)*R*1.015,Math.sin(a)*R*1.015,0,.017,CKC.S);}
  {const n=48,f=[],T=E.T,ya=y0+h*.3,yb=y0+h*.58,r=i=>R*((i%4)<2?.95:.9);for(let i=0;i<n*2;i++){const a=i/n/2*6.28319,b2=(i+1)/n/2*6.28319,p=[r(i)*Math.cos(a),r(i)*Math.sin(a)],q=[r(i+1)*Math.cos(b2),r(i+1)*Math.sin(b2)];f.push(polyFace([[p[0],ya,p[1]],[q[0],ya,q[1]],[q[0],yb,q[1]],[p[0],yb,p[1]]].map(T),'#75797b',T([p[0]*.5,(ya+yb)/2,p[1]*.5])));}E.A.push(partOf(f));}
  K.base=b;E.lathe([0,0,0],'y',[[y0+h*.58,R*.97],[y0+h*.66,R],[y0+h*.92,R],[y0+h,R*.96]],c||CKC.K,32);}
/* ---- 巻き上げ機：台・側板・つばと巻いた綱・歯車箱・油圧モーター ----  (x,y)＝太鼓の芯、r＝綱の半径、hw＝幅の半分 */
function ckDrum(E,x,y,z,r,hw,c){const n=Math.max(4,Math.min(11,Math.round(hw*2/(r*.24)))),pr=[[-hw,r*1.5],[-hw*.94,r*1.52],[-hw*.88,r*1.5],[-hw*.88,r]];for(let i=0;i<n;i++){const t=-hw*.88+hw*1.76*i/n,d=hw*1.76/n;pr.push([t+d*.1,r*.97],[t+d*.5,r*1.05],[t+d*.9,r*.97]);}pr.push([hw*.88,r],[hw*.88,r*1.5],[hw*.94,r*1.52],[hw,r*1.5]);const m=pr.length;E.lathe([x,y,z],'z',pr,i=>i<4||i>m-4?c:i%3===1?'#5d6163':'#6d7173',18);}
function ckWinch(E,x,y,z,r,hw,c,o){o=o||{};const d=ckD(c),b=o.y0==null?y-r*2:o.y0,T=r*.22;ckDrum(E,x,y,z,r,hw,CKC.G2);
  const F=E.at(x,0,z);F.pl2([[-r*2,b],[r*2,b],[r*1.75,b+(y-b)*.45],[r*.9,y+r*1.05],[-r*.9,y+r*1.05],[-r*1.75,b+(y-b)*.45]],hw+r*.12,T,c,r*.5);for(const s of[-1,1])F.cbox(s*r*1.7-r*.25,b,-hw-r*.5,s*r*1.7+r*.25,b+r*.3,hw+r*.5,.008,d);
  const e=hw+r*.12+T,s=o.s||1;F.lathe([0,y,0],'z',(s>0?[[e,r*.95],[e+r*.35,r*.95],[e+r*.4,r*.8],[e+r*.75,r*.8],[e+r*.8,r*.5],[e+r*1.45,r*.5],[e+r*1.5,r*.38]]:[[-e-r*1.5,r*.38],[-e-r*1.45,r*.5],[-e-r*.8,r*.5],[-e-r*.75,r*.8],[-e-r*.4,r*.8],[-e-r*.35,r*.95],[-e,r*.95]]),i=>(s>0?i<3:i>5)?c:CKC.K,16);
  F.lathe([0,y,0],'z',s>0?[[-e-r*.3,r*.55],[-e,r*.6]]:[[e,r*.6],[e+r*.3,r*.55]],CKC.G2,14);for(let k=0;k<8;k++){const a=k*.7854;const N=F.side(s,e);N.nut(y+Math.sin(a)*r*.86,Math.cos(a)*r*.86,r*.36,.013,CKC.S);}
  for(const k of[-.3,.3])E.hose([[x+k*r,y+r*.45,z+s*(e+r*1.2)],[x+k*r*1.5,y+r*1.1,z+s*(e+r*1.3)],[x-r*.8+k*r,y+r*.6,z+s*(e+r*1.0)],[x-r*1.6,b+r*.6,z+s*(hw*.6)]],.011);}
/* ---- 窓：面の道具（x＝外へ・y＝上・z＝横）の中で、ゴムの縁・ガラス・映り ---- */
function ckWin(F,P,o){o=o||{};const m=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),f=o.f||.022,x=o.x||0,G=(Q,d)=>{const A=enIn(Q,d);return A;},R=(A,a,b)=>[a,b].map(q=>A.map(p=>[q,p[0],p[1]]));
  const O=enRnd(G(P,-f),.035,2,1),I=enRnd(P.map(p=>[p[0],p[1]]),.028,2,1);F.rings(R(O,x-.004,x+.014),CKC.K);F.glass(()=>{F.rings(R(I,x,x+.018),o.c||CKC.GL);});
  // 斜めの映り
  const ys=P.map(p=>p[0]),zs=P.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),z0=Math.min(...zs),z1=Math.max(...zs),W=z1-z0,H=y1-y0;if(!o.nh&&W>.12&&H>.12){const c=m[1],b=W*.12;F.glass(()=>F.A.push(partOf([polyFace([[x+.0195,m[0]-H*.18,c-W*.22],[x+.0195,m[0]-H*.18,c-W*.22+b],[x+.0195,m[0]+H*.22,c-W*.05+b],[x+.0195,m[0]+H*.22,c-W*.05]].map(F.T),CKC.GH,F.T([x-1,m[0],c]))])));}}
const ckQ=(y0,y1,z0,z1)=>[[y0,z0],[y0,z1],[y1,z1],[y1,z0]];
/* ---- 運転室：斜めの前窓・扉・横窓・ひさし・灯り・鏡・ワイパー・足場 ----
   o＝{x0,x1,y0,y1,z0,z1,c, d:扉の側(±1、0＝両側), r:屋根の色, tilt:前の傾き} */
function ckCab(E,o){const {x0,x1,y0,y1,z0,z1,c}=o,W=x1-x0,H=y1-y0,D=z1-z0,d=ckD(c),t=o.tilt==null?.2:o.tilt,zc=(z0+z1)/2,rf=o.r||c,xb=x1+.03*H,yb=y0+H*.4,xt=x1-t*H,yt=y1-.075*H,lx=x1-.1*H;
  E.prof([[x0,y0+.02,.02],[lx,y0+.02,.03],[x1,y0+H*.14,.03],[xb,yb,.05],[xt,yt,.02],[x0,yt,.02]],z0,z1,c,.03,.022);
  // 屋根とひさし
  E.prof([[x0-.02,yt-.004],[xt+.09*H,yt-.012],[xt+.1*H,yt+.02],[xt-.02,y1-.004],[x0+.05,y1],[x0-.02,yt+.05*H]],z0-.014,z1+.014,rf,.02,.018);
  // 前窓
  {const F=E.face(xb,yb,xt,yt),m=.05*H;ckWin(F,ckQ(F.L*.06,F.L*.93,z0+m,z1-m));const w=F.real(.024,F.L*.08,zc+D*.12);w.tube([0,0,0],[.03,0,0],.016,CKC.K,8);w.tube([.022,0,0],[.022,F.L*S0(E)*.55,-D*S0(E)*.2],.006,CKC.K,5);w.tube([.016,F.L*S0(E)*.28,-D*S0(E)*.16],[.016,F.L*S0(E)*.8,-D*S0(E)*.23],.009,CKC.hose,5);
   const G=E.face(x1,y0+H*.14,xb,yb);ckWin(G,ckQ(G.L*.16,G.L*.8,z0+m*1.2,z1-m*1.2),{nh:1});}
  // 両横
  for(const s of[-1,1]){const F=E.side(s,s>0?z1:-z0),dr=o.d===0||o.d===s||o.d==null,xm=x0+W*.34,e=.045*H,xs=y=>xb+(xt-xb)*(y-yb)/(yt-yb);const ya=y0+H*.44,yc=yt-.05*H;
    if(dr){const P=[[y0+.06*H,xm],[y0+.06*H,lx-.0],[y0+H*.17,x1-e*.5],[yb,xb-e*.7],[yt-.025*H,xs(yt)-e*.7],[yt-.025*H,xm]];F.rings([-.004,.004].map(q=>enRnd(enIn(P,-.008),.03,2,1).map(p=>[q,p[0],p[1]])),CKC.K);F.rings([[.0,0],[.012,0],[.016,.005]].map(([q,i])=>enRnd(enIn(P,i),.03,2,1).map(p=>[q,p[0],p[1]])),c);
      const h=F.at(.016,0,0);ckWin(h,[[ya,xm+e],[ya,xs(ya)-e*1.9],[yc,xs(yc)-e*1.9],[yc,xm+e]]);F.handle(y0+H*.36,xm+W*.1,.12,.016,0,CKC.K);for(const y of[.14,.34]){const q=F.real(.016,y0+H*y,x1-e*1.4);q.tube([0,-.035,0],[0,.035,0],.012,CKC.G,8);}
      F.path([[.01,y0+H*.3,xm-W*.05],[.05,y0+H*.33,xm-W*.05],[.05,y0+H*.8,xm-W*.05],[.01,y0+H*.83,xm-W*.05]],.011/Math.sqrt(E.S),CKC.Y,6,2);}
    else ckWin(F,[[ya,xm+e*.5],[ya,xs(ya)-e*2],[yc,xs(yc)-e*2],[yc,xm+e*.5]]);
    if(W*.3>.09)ckWin(F,ckQ(ya+H*.04,yc,x0+.05*H,xm-.07*H),{nh:1});
    // 鏡
    if(o.mir!==0){const q=F.real(.0,yt-.02*H,xt+.06*H);q.path([[0,0,0],[.12,.0,.07],[.13,-.05,.08]],.009,CKC.K,6,2);q.cbox(.1,-.24,.05,.17,-.04,.085,.012,CKC.K);}}
  // 後ろの窓・屋根の物
  ckWin(E.back(x0),ckQ(y0+H*.5,yt-.06*H,z0+.07*H,z1-.07*H),{nh:1});
  for(const k of o.lm||[-1,1])E.work(xt+.03*H,y1+.02,zc+k*D*.34,.05,8);E.beacon(x0+.1*H,y1-.006,zc+(o.bz||0)*D);
  E.cbox(x0+W*.22,y1-.006,zc-D*.22,x0+W*.62,y1+.05*H,zc+D*.22,.012,CKC.G2);{const U=E.up(y1+.05*H);U.grille(x0+W*.27,x0+W*.57,zc-D*.17,zc+D*.17,4,CKC.G,{nf:1,m:0,d:.012});}
  E.cbox(x0+.02,y0-.03,z0+.02,lx-.02,y0+.03,z1-.02,.008,CKC.K);}
const S0=E=>E.S;
/* ---- 機械室：角の丸い箱・点検ふた・羽板・排気管・屋根の物 ---- o＝{x0,x1,y0,y1,z0,z1,c, sd:横の並び, bk:後ろの羽板} */
function ckHouse(E,o){const {x0,x1,y0,y1,z0,z1,c}=o,d=ckD(c),H=y1-y0,W=x1-x0,zc=(z0+z1)/2,D=z1-z0,k=o.k==null?.07:o.k;
  E.prof([[x0,y0],[x1,y0],[x1,y1-k*.4,k*.6],[x1-k*.4,y1,k*.6],[x0+k,y1,k],[x0,y1-k,k]],z0,z1,c,.02,.02);E.cbox(x0-.008,y0-.004,z0-.01,x1+.008,y0+.045,z1+.01,.008,d);
  for(const s of o.sides||[-1,1]){const F=E.side(s,s>0?z1:-z0),n=Math.max(1,Math.round(W/(o.st||.42)));for(let i=0;i<n;i++){const a=x0+W*i/n+.03,b=x0+W*(i+1)/n-.03,g=(i+(s>0?0:1))%2===0;if(g){F.grille(y0+H*.42,y1-.13,a+.04,b-.04,Math.max(4,Math.round(H*.36*E.S/.05)),c,{f:.022,d:.028,m:0,bc:CKC.K});F.hatch(y0+.075,y0+H*.33,a+.015,b-.015,c,{t:.014});}else F.hatch(y0+.075,y1-.09,a+.01,b-.01,c,{t:.016});}}
  if(o.bk){const B=E.back(x0);B.grille(y0+H*.2,y1-.12,z0+.09,z1-.09,Math.max(5,Math.round(H*.6*E.S/.06)),c,{f:.03,d:.03,bc:CKC.K});}
  if(o.ex!==0){const ex=o.ex||[x0+W*.3,z0+D*.25];ckStack(E,ex[0],y1,ex[1],.03,.26);}
  if(o.top!==0){const U=E.up(y1);U.hatch(x0+W*.5,x1-.06,zc-D*.26,zc+D*.26,c,{t:.014});for(const a of[x0+.09,x1-.05])for(const b of[z0+.05,z1-.05]){const q=E.real(a,y1,b);q.path([[-.035,-.01,0],[-.03,.05,0],[.03,.05,0],[.035,-.01,0]],.01,CKC.G,6,2);}
    const q=E.real(x0+W*.22,y1,z1-D*.2);q.lathe([0,0,0],'y',[[0,.05],[.03,.05],[.035,.04]],CKC.K,12);}}
// 排気管（遮熱の筒・雨よけのふた）
function ckStack(E,x,y,z,r,h,c){E.lathe([x,y,z],'y',[[0,r*2],[h*.06,r*2],[h*.08,r*1.7],[h*.55,r*1.7],[h*.6,r*1.1],[h*.95,r]],i=>i<4?(c||CKC.G2):CKC.K,14);for(const t of[.18,.32,.46])E.tube([x-r*1.72,y+h*t,z-r*.5],[x-r*1.76,y+h*t,z+r*.5],r*.3,'#121314',4);const F=E.arm(x-r,y+h*.96,28,z);F.pl([[0,-.004],[r*2.3,-.004],[r*2.3,.006],[0,.006]],-r*1.15,r*1.15,CKC.G,0,0);}
/* ---- 重ねたおもり ---- 後ろの面 x0、前の面 x1 */
function ckCW(E,x0,x1,y0,z0,z1,n,h,o){o=o||{};const g=.008,D=z1-z0;for(let i=0;i<n;i++){const a=y0+i*h,b=a+h-g,e=(o.tp||0)*i;E.rings([[a,.016],[a+.018,0],[b-.018,0],[b,.016]].map(([y,q])=>{const r=.09,X0=x0+q+e,X1=x1-q,Z0=z0+q,Z1=z1-q;return[[X1,y,Z0],[X1,y,Z1],[X0+r,y,Z1],[X0+r*.3,y,Z1-r*.3],[X0,y,Z1-r],[X0,y,Z0+r],[X0+r*.3,y,Z0+r*.3],[X0+r,y,Z0]];}),i%2?CKC.cw:CKC.cw2);
    for(const s of[-1,1])E.tube([(x0+x1)/2,a+h*.5,s>0?z1-.002:z0+.002],[(x0+x1)/2,a+h*.5,s>0?z1+.012:z0-.012],h*.17,CKC.K,10);}
  const t=y0+n*h;for(const z of[z0+D*.2,z1-D*.2]){E.tube([(x0+x1)/2,t-.02,z],[(x0+x1)/2,t+.03,z],.018,CKC.S,8);const q=E.real((x0+x1)/2,t,z);q.path([[-.05,-.01,0],[-.045,.075,0],[.045,.075,0],[.05,-.01,0]],.013,CKC.S,6,2);}
  if(o.hz!==0){const B=E.back(x0);B.hz(y0+h*.12,y0+h*.72,z0+.1,z1-.1,.0);}}
/* ---- 格子の腕（A＝腕の道具） ---- 弦材4本・斜材・つなぎの金具・根元の板・先の板と滑車。[hn,hz] を返す */
function ckLat(A,L,c,o){o=Object.assign({h:.16,w:.18,foot:.06,head:.1,wt:.13,wf:.18,rc:.024,rl:.0105,st:.4,ti:.9,to:.7,j:[.34,.66],sh:3,sr:.13},o||{});const d=ckD(c);
  const hn=t=>t<o.ti?o.foot+(o.h-o.foot)*t/o.ti:t>L-o.to?o.h-(o.h-o.head)*(t-(L-o.to))/o.to:o.h,hz=t=>t<o.ti?o.wf+(o.w-o.wf)*t/o.ti:t<L-o.to?o.w:o.w-(o.w-o.wt)*(t-(L-o.to))/o.to;
  const ts=[.02,o.ti,L-o.to,L];for(const a of[-1,1])for(const b of[-1,1])for(let i=0;i<3;i++)A.tube([ts[i],a*hn(ts[i]),b*hz(ts[i])],[ts[i+1],a*hn(ts[i+1]),b*hz(ts[i+1])],o.rc,c,8);
  const n=Math.round((L-.4)/o.st),st=(L-.4)/n;for(let k=0;k<n;k++){const t=.2+k*st,u=t+st,e=k%2?1:-1;for(const a of[-1,1])A.tube([t,a*hn(t),e*hz(t)],[u,a*hn(u),-e*hz(u)],o.rl,d,6);for(const b of[-1,1])A.tube([t,e*hn(t),b*hz(t)],[u,-e*hn(u),b*hz(u)],o.rl,d,6);if(k%2===0){for(const a of[-1,1])A.tube([t,a*hn(t),-hz(t)],[t,a*hn(t),hz(t)],o.rl,d,6);for(const b of[-1,1])A.tube([t,-hn(t),b*hz(t)],[t,hn(t),b*hz(t)],o.rl,d,6);}}
  for(const j of o.j){const t=L*j;for(const a of[-1,1])for(const b of[-1,1]){const y=a*hn(t),z=b*hz(t);A.tube([t-.045,y,z],[t-.006,y,z],o.rc*1.55,CKC.G,10);A.tube([t+.006,y,z],[t+.045,y,z],o.rc*1.55,CKC.G,10);A.tube([t-.03,y,z],[t+.03,y,z],o.rc*1.1,CKC.S,8);A.tube([t,y-o.rc*2.1,z],[t,y+o.rc*2.1,z],o.rc*.5,CKC.S,6);}}
  // 根元：弦材を受ける先細りの板とピン
  for(const s of[-1,1]){const z=s*o.wf;A.pl([[-.055,-.05],[.0,-.062],[.34,-hn(.34)-.012],[.34,-hn(.34)+.03],[.12,0],[.34,hn(.34)-.03],[.34,hn(.34)+.012],[.0,.062],[-.055,.05]],z-.016,z+.016,c,.02,.004);A.tube([0,0,z-.032],[0,0,z+.032],.052,CKC.G2,14);}
  // 先：左右の板・滑車・綱の外れ止め
  if(o.sh){const w=hz(L)+.012;A.pl2([[L-.3,-hn(L-.3)-.02],[L+.1,-.13],[L+.17,-.06],[L+.17,.09],[L+.08,.16],[L-.3,hn(L-.3)+.02]],w,.018,c,.03);for(let i=0;i<o.sh;i++)A.sheave(L+.04,.01,(i-(o.sh-1)/2)*.062,o.sr,.046,CKC.G,i>0&&i<o.sh-1);A.pin(L+.04,.01,0,.03,w+.018);A.tube([L+.15,.05,-w],[L+.15,.05,w],.012,CKC.S,8);A.tube([L-.2,hn(L-.2)+.03,-w],[L-.2,hn(L-.2)+.03,w],.018,CKC.G,8);A.sheave(L-.2,hn(L-.2)+.075,0,.055,.05,CKC.G,1);}
  return[hn,hz];}
/* ---- 四角い格子の塔 ---- */
function ckMast(E,x,z,y0,y1,h,c,o){o=Object.assign({st:.34,rc:.026,rl:.0115,j:1.02},o||{});const d=ckD(c),C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*h,z+b*h]),n=Math.max(1,Math.round((y1-y0)/o.st)),st=(y1-y0)/n;
  for(const [a,b] of C)E.tube([a,y0,b],[a,y1,b],o.rc,c,8);for(let k=0;k<=n;k++){const y=y0+k*st;for(let e=0;e<4;e++){const a=C[e],b=C[(e+1)%4];if(k&&k<n)E.tube([a[0],y,a[1]],[b[0],y,b[1]],o.rl,d,6);if(k<n){const [p,q]=(k+e)%2?[a,b]:[b,a];E.tube([p[0],y,p[1]],[q[0],y+st,q[1]],o.rl,d,6);}}}
  for(let y=y0+o.j;y<y1-.2;y+=o.j)for(const [a,b] of C){E.tube([a,y-.05,b],[a,y+.05,b],o.rc*1.6,CKC.G,10);for(const s of[-1,1])E.tube([a-o.rc*2.2,y+s*.025,b],[a+o.rc*2.2,y+s*.025,b],o.rc*.4,CKC.S,6);}}
/* ---- 伸縮する箱形の腕 ---- S＝[[t0,t1,高さの半分,幅の半分],…] */
function ckTele(A,S,c,o){o=o||{};const d=ckD(c);S.forEach(([a,b,h,w],i)=>{A.sect([[a,h,w,.03],[b,h,w,.03]],mixHex(c,'#ffffff',.04*i),1);if(i<S.length-1){A.sect([[b-.1,h+.016,w+.016,.03],[b-.02,h+.016,w+.016,.03],[b,h+.006,w+.006,.03]],d,1);for(const s of[-1,1]){const F=A.side(s,w+.016);F.bolts(-h*.3,h*.6,b-.085,b-.035,0,9,.011,CKC.S);}
      A.cbox(b-.07,h+.012,-w*.5,b+.02,h+.034,w*.5,.006,CKC.K);}
    // 補強の筋
    if(i===0)for(let t=a+.5;t<b-.35;t+=.5)for(const s of[-1,1])A.pl([[t,-h*.4],[t+.03,-h*.4],[t+.03,h-.03],[t,h-.03]],s*w,s*(w+.012),d,0,0);});}
// 腕の先（綱の滑車と案内）
function ckHead(A,L,h,w,c,o){o=o||{};const d=ckD(c),n=o.n||2,r=o.r||.12;A.sect([[L-.16,h*1.12,w*1.12,.02],[L,h*1.12,w*1.12,.02]],d);A.pl2([[L-.12,-h*1.1],[L+.1,-h*1.5],[L+.24,-h*1.2],[L+.26,-.01],[L+.16,h*1.7],[L-.02,h*1.9],[L-.12,h*1.1]],w*1.02,.02,c,.03);
  for(let i=0;i<n;i++)A.sheave(L+.13,-h*.55,(i-(n-1)/2)*.062,r,.05,CKC.G,0);A.pin(L+.13,-h*.55,0,.028,w*1.02+.02);A.sheave(L+.03,h*1.45,0,r*.62,.05,CKC.G,1);A.pin(L+.03,h*1.45,0,.018,w*1.02+.02);A.tube([L+.23,-h*.1,-w],[L+.23,-h*.1,w],.012,CKC.S,8);
  return[L+.13,-h*.55-r*.5];}
/* ---- つり具（フックの滑車箱） ---- 上の綱の口が (0,0,0)。k＝形：''・hex（六角）・block（四角いおもり）・two（2段の大きな滑車）・twin（2つの滑車） */
function ckHookOn(E,s,k,c){c=c||'#c9a227';const d=ckD(c),F=E.sub(p=>[p[0]*s,p[1]*s,p[2]*s]),B=.35;
  const hk=(y,q)=>{F.lathe([0,y,0],'y',[[-.09,.034],[-.05,.036],[-.045,.055],[0,.055]].map(([a,b])=>[a*q,b*q]),CKC.G2,12);const P=[];for(const [a,b] of[[0,-.07],[.0,-.13],[.055,-.17],[.095,-.235],[.08,-.31],[.01,-.345],[-.065,-.32],[-.092,-.26],[-.088,-.225]])P.push([a*q,y+b*q,0]);F.path(P,t=>(t<.25?.028:t<.75?.028+.012*Math.sin((t-.25)*6.28):.028-.05*(t-.75))*q,CKC.G,8,3);F.pl([[.045*q,y-.155*q],[.03*q,y-.165*q],[-.09*q,y-.235*q],[-.078*q,y-.215*q]],-.02*q,.02*q,CKC.S,0,0);};
  if(k==='block'){F.cbox(-.17,-.42,-.15,.17,-.1,.15,.03,CKC.cw2);F.cbox(-.18,-.3,-.16,.18,-.22,.16,.008,c);for(const s2 of[-1,1]){const S1=F.side(s2,.15);S1.bolts(-.38,-.14,-.13,.13,0,9,.014,CKC.S);}F.pl2([[-.07,-.12],[.07,-.12],[.05,.05],[-.05,.05]],.05,.015,c,.02);F.sheave(0,-.0,0,.085,.05,CKC.G,1);F.pin(0,0,0,.018,.068);hk(-.42,1.1);return;}
  if(k==='two'){F.pl2([[-.1,.02],[.1,.02],[.2,-.14],[.2,-.3],[.09,-.56],[-.09,-.56],[-.2,-.3],[-.2,-.14]],.1,.02,c,.05);F.pl2([[-.07,-.05],[.07,-.05],[.13,-.16],[.13,-.28],[.05,-.48],[-.05,-.48],[-.13,-.28],[-.13,-.16]],.12,.018,CKC.cw2,.03);for(const z of[-.055,0,.055])F.sheave(0,-.2,z,.17,.045,CKC.G,z===0);for(const z of[-.03,.03])F.sheave(0,-.42,z,.1,.045,CKC.G,1);F.pin(0,-.2,0,.03,.14);F.pin(0,-.42,0,.022,.12);F.cbox(-.06,-.62,-.075,.06,-.52,.075,.015,CKC.G);hk(-.61,1.35);return;}
  if(k==='twin'){F.cbox(-.21,-.16,-.07,.21,-.09,.07,.015,c);for(const x of[-.13,.13]){F.pl2([[x-.075,-.12],[x+.075,-.12],[x+.085,-.02],[x+.04,.07],[x-.04,.07],[x-.085,-.02]],.045,.015,c,.03);F.sheave(x,-.01,0,.085,.055,CKC.G,0);F.pin(x,-.01,0,.018,.06);}F.pl2([[-.1,-.1],[.1,-.1],[.05,-.32],[-.05,-.32]],.045,.018,c,.03);F.pin(0,-.27,0,.022,.07);F.cbox(-.05,-.36,-.05,.05,-.24,.05,.012,CKC.G);hk(-.35,1.15);return;}
  if(k==='stack'){F.pl2([[-.17,.02],[.17,.02],[.2,-.03],[.13,-.2],[-.13,-.2],[-.2,-.03]],.045,.02,c,.03);for(const x of[-.1,.1]){F.sheave(x,-.02,0,.075,.05,CKC.G,1);F.pin(x,-.02,0,.016,.062);}F.pl([[-.24,-.3],[-.18,-.34],[-.1,-.2],[.1,-.2],[.18,-.34],[.24,-.3],[.15,-.15],[-.15,-.15]],-.035,.035,CKC.G2,.02,.008);F.chain([[-.09,-.2,0],[0,-.43,0]],1,CKC.S);F.chain([[.09,-.2,0],[0,-.43,0]],1,CKC.S);
    F.cbox(-.12,-.66,-.1,.12,-.46,.1,.03,CKC.G2);F.lathe([0,-.56,-.13],'z',[[0,.07],[.03,.09],[.23,.09],[.26,.07]],CKC.G,16);F.lathe([0,-.46,0],'y',[[0,.05],[.04,.05],[.05,.03]],c,12);F.pl2([[-.045,-.64],[.045,-.64],[.035,-1.0],[-.035,-1.0]],.02,.022,CKC.G2,.02);F.pin(0,-.94,0,.02,.05);hk(-.95,1.55);return;}
  if(k==='hex'){const H=[];for(let i=0;i<6;i++){const a=i*1.0472+.5236;H.push([Math.cos(a)*.17,-.15+Math.sin(a)*.17]);}F.pl(H,-.085,.085,c,.015,.02);F.pl(H.map(p=>[p[0]*.7,(p[1]+.15)*.7-.15]),-.098,.098,CKC.cw2,.01,.006);F.pin(0,-.15,0,.03,.1);F.pl2([[-.035,-.04],[.035,-.04],[.03,.06],[-.03,.06]],.02,.012,CKC.G,.01);F.pin(0,.03,0,.014,.032);F.cbox(-.045,-.38,-.045,.045,-.29,.045,.012,CKC.G);hk(-.37,1.1);return;}
  // ふつうの形：丸みのある側板2枚・おもり・滑車・回る首
  F.pl2([[-.055,.03],[.055,.03],[.125,-.07],[.125,-.17],[.06,-.33],[-.06,-.33],[-.125,-.17],[-.125,-.07]],.055,.018,c,.04);F.pl2([[-.1,-.13],[.1,-.13],[.085,-.25],[-.085,-.25]],.073,.022,CKC.cw2,.02);for(const z of[-.027,.027])F.sheave(0,-.085,z,.098,.045,CKC.G,1);F.pin(0,-.085,0,.02,.078);
  for(const s2 of[-1,1]){const S1=F.side(s2,.095);S1.bolts(-.225,-.155,-.065,.065,0,9,.01,CKC.S);}F.cbox(-.05,-.36,-.058,.05,-.27,.058,.012,CKC.G);hk(-.35,1);}
// 止まっているつり具（綱の下）：(x,y,z)＝綱の口
function ckHook(E,x,y,z,s,k,c){ckHookOn(E.at(x,y,z),s,k,c);}
/* ---- 動くつり具 ---- 今までは毎コマ部品を作り直して送っていたので、形は1度だけ作り、置く場所だけを変えて描く（細かくしても重くならない）
   塗った色は、見えない小さな面の色を塗装の関数に塗らせて読み取る */
const HKM=new Map();let HKQ=[];const HKNOP=[0.0001,0.0002];
hookParts=function(x,y,z,s,ropeTop,out){const k=(s&&s.k)||'',S=+s||1,c=hx('#c9a227');const st={faces:[{v:[[x,y,z],[x+1e-4,y,z],[x,y,z+1e-4]],n:[0,1,0],c:c,s:1,fc:[x,y,z]}],cx:x,cy:y,cz:z,em:false,glow:0,win:false};
  out.push(st);if(ropeTop){const d=(k==='two'?.11:k==='twin'?.13:.045)*S,n=k==='two'?2:1;for(const a of[-1,1])for(let q=0;q<n;q++){const zz=(n>1?(q-.5)*.09:0)*S;out.push(beamPart([ropeTop[0]+.03+a*Math.min(d,.09),ropeTop[1],z+zz],[x+a*d,y-.02*S,z+zz],.016,CKC.rope));}}
  HKQ.push({x,y,z,S,k,st});};
{const _u=updRot;updRot=function(){HKQ.length=0;return _u.apply(this,arguments);};
 const _d=drawRot;drawRot=function(VM,filter){_d.apply(this,arguments);const n=PERF&&PERF.cat;for(const h of HKQ){const c='#'+h.st.faces[0].c.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join(''),key=h.k+'|'+h.S+'|'+c;let m=HKM.get(key);if(!m){if(HKM.size>40){HKM.forEach(freeMesh);HKM.clear();}const P=[];ckHookOn(ckOn(p=>P.push(p),p=>p,1),h.S,h.k,c);HKM.set(key,m=fillMesh(mkMesh(),P,{}));}drawMesh(m,M4.mul(VM,M4.tr(h.x,h.y,h.z)));}};}
// つり具の種類を大きさの数に添えて渡す（CRANES の hs）
const ckHs=(s,k)=>k?Object.assign(new Number(s),{k}):s;
{const _k=kTurn;kTurn=function(key,cx,cz,top,B,U,it,def){const n0=CRANES.length;_k.apply(this,arguments);const h=CKHK[key];if(h)for(let i=n0;i<CRANES.length;i++)CRANES[i].hs=ckHs(+CRANES[i].hs,h);};}
const CKHK={};
