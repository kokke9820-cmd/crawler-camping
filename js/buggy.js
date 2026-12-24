'use strict';
/* ==== バギー（作者の指示 2026-12-25「パイプのフレームと剥き出しの幅広い四輪、直線の車体」「今の車体基礎のフレームタイプに新しく追加」「室内扱いにはなるが底が浅い」） ====
   車台の作り CFG.frm='bug'。1階の部屋のマス＝人の乗る籠、その前＝くさびの鼻、後ろ＝エンジンの籠。マスの使い方は今までの車両と同じ（室内扱い）で、壁と屋根の代わりに管と直線の板で描く。
   ・床は車体の底から BGF だけ上。1階の天井は 1.5m（RHS の3段目）に決まる
   ・形の選び：CFG.bgn 鼻・CFG.bgr 屋根・CFG.bgt 後ろ・CFG.bgp 車体の板（bare＝板を外して、管に車体の色を塗る。作者の追加の参考「sand buggy」2026-12-25）
   ・車輪は今までのタイヤ（CFG.tires）。外へ離し、長い腕とばねで車体につなぐ（bgSide）。前輪は切れ角で向きが変わる
   起動の組み立てで使うので start.js より前（frame.js のすぐ後）に読む。座標は、前が +x（FRONT<0 の車両は、組み立ての最後に前後を入れ替える） */
const bgOn=()=>CFG.frm==='bug',BGF=.15,BGH=1.5;
const ltFrame=()=>cyFrame()||bgOn(); // 軽い骨組みの車体（重さの計算）
const BGN={'':'くさびの鼻',open:'むき出しの鼻',twin:'大きな灯りの鼻'},BGR={'':'板の屋根',net:'網の屋根',lamp:'灯りの列'},BGT={'':'管の籠',cowl:'板の覆い',spare:'予備タイヤ'},BGP={'':'板の車体',bare:'管だけの車体'};
const bgPick=(T,k)=>CFG[k]&&T[CFG[k]]?CFG[k]:'';
const bgI=i=>FRONT<0?L-1-i:i;
// 車体の主な場所（前が +x、m）。xc0〜xc1＝人の乗る所、xn・xr＝前と後ろの端、hb＝幅の半分、nz・rz＝両端の幅の半分
function bgDim(){let a=1e9,b=-1;for(let i=0;i<L;i++)for(let j=0;j<W;j++)if(LV[0][j*L+bgI(i)]===1){a=Math.min(a,i);b=Math.max(b,i);}if(b<0){a=Math.floor(L*.35);b=Math.max(a,Math.ceil(L*.7)-1);}
  const h=L/2,xc0=a-h,xc1=b+1-h,hb=W/2-.03,cl=effClear();return{xc0,xc1,xA:xc1+(h-xc1>.6?.2:-.12),xn:h+.14,xr:-h-.06,hb,nz:W<2?.24:W*.17,rz:W<2?.36:W*.33,cl,fy:FY};}
// 幅の半分・腰の高さ・底の高さ（x ごと）
const bgHf=(d,x)=>x>d.xA?lerp(d.hb,d.nz,clamp((x-d.xA)/(d.xn-d.xA),0,1)):x<d.xc0?lerp(d.hb,d.rz,clamp((d.xc0-x)/(d.xc0-d.xr),0,1)):d.hb;
const bgWy=(d,x)=>d.fy+(x>d.xA?lerp(.6,.17,clamp((x-d.xA)/(d.xn-d.xA),0,1)):x<d.xc0?lerp(.68,.56,clamp((d.xc0-x)/(d.xc0-d.xr),0,1)):lerp(.68,.6,(x-d.xc0)/(d.xA-d.xc0)));
const bgLy=(d,x)=>d.cl+(x>d.xA?lerp(.03,.16,clamp((x-d.xA)/(d.xn-d.xA),0,1)):x<d.xc0?lerp(.03,.14,clamp((d.xc0-x)/(d.xc0-d.xr),0,1)):.03);
// ばねの上の付け根（車輪の x から）
function bgTop(d,X){const fr=X>(d.xc0+d.xc1)/2;return fr?[X-.12,bgWy(d,X-.12)+.03,bgHf(d,X-.12)+.055]:[X+.3,d.fy+.98,bgHf(d,X+.3)*.92];}

/* ---- 道具 ---- */
// 角を丸めた1本の管
function bgBend(A,r){const o=[A[0]],n=A.length;for(let i=1;i<n-1;i++){const p=A[i-1],b=A[i],q=A[i+1],u=b.map((v,k)=>p[k]-v),w=b.map((v,k)=>q[k]-v),lu=Math.hypot(...u)||1,lw=Math.hypot(...w)||1,d=Math.min(r,lu*.45,lw*.45),a=b.map((v,k)=>v+u[k]/lu*d),c=b.map((v,k)=>v+w[k]/lw*d);for(let s=0;s<=4;s++){const t=s/4;o.push(b.map((v,k)=>a[k]*(1-t)*(1-t)+2*v*t*(1-t)+c[k]*t*t));}}o.push(A[n-1]);return o;}
const BGC={P:'#34373a',P2:'#46494b',AL:'#8d9190',AL2:'#a7aaa6',K:'#1d1e20',G:'#55595b',CR:'#d3c8ac',NT:'#2a2b2a',RU:'#7c4d34',GL:'#f2ecd2',OR:'#b8602c'};
function bgKit(P){const K=cyKit(P),Z={K,P,
  t(A,r,c,b){const n=P.length;K.loftW(A.length>2?bgBend(A,b==null?.09:b):A,r||.024,c||BGC.P,9);P[n].sm=1;P[n].nt=1;},
  lr(A,r,c,b){for(const s of[1,-1])Z.t(A.map(p=>[p[0],p[1],p[2]*s]),r,c,b);},
  x(x,y,z,r,c){Z.t([[x,y,-z],[x,y,z]],r,c);},
  // 四角い板：O＝4つの角、外向きに t の厚み。鋲も付ける
  pl(O,d,c,bolt){K.plate(O,d,c);if(!bolt)return;const n=P.length,m=[0,1,2].map(k=>O.reduce((a,p)=>a+p[k],0)/O.length),l=Math.hypot(...d)||1,u=d.map(v=>v/l);for(let i=0;i<O.length;i++){const a=O[i],b=O[(i+1)%O.length],L_=Math.hypot(...a.map((v,k)=>v-b[k])),N=Math.max(1,Math.round(L_/bolt));for(let q=0;q<N;q++){const t=(q+.5)/N,p=a.map((v,k)=>{const e=v+(b[k]-v)*t;return e+(m[k]-e)*Math.min(.3,.022/Math.max(.05,Math.hypot(...m.map((w,g)=>w-(a[g]+(b[g]-a[g])*t)))))+d[k];});K.tube(p,p.map((v,k)=>v+u[k]*.005),.0095,BGC.AL2,6);}}for(let i=n;i<P.length;i++)P[i].nt=1;},
  nt(f){const n=P.length;f();for(let i=n;i<P.length;i++)P[i].nt=1;},
  ring(c,ax,R,r,col){const A=[];for(let i=0;i<=22;i++){const a=i/22*6.28319,u=Math.cos(a)*R,v=Math.sin(a)*R;A.push(ax==='x'?[c[0],c[1]+u,c[2]+v]:ax==='z'?[c[0]+u,c[1]+v,c[2]]:[c[0]+u,c[1],c[2]+v]);}const n=P.length;K.loftW(A,r,col,7);P[n].sm=1;P[n].nt=1;},
  // 前向き・後ろ向きの丸い灯り
  lamp(x,y,z,r,D){D=D||1;Z.nt(()=>{const n=P.length;K.loftW([[x-D*.1,y,z],[x-D*.07,y,z],[x-D*.02,y,z],[x,y,z]],t=>r*(t<.2?.45:t<.5?.8:1),BGC.K,18);K.tube([x-D*.004,y,z],[x+D*.018,y,z],r*1.08,BGC.AL2,20);P[n].sm=1;K.glow([x+D*.014,y,z],[x+D*.024,y,z],r*.92,BGC.GL,20);for(const s of[-.4,.4])K.tube([x+D*.03,y-r*.85,z+s*r],[x+D*.03,y+r*.85,z+s*r],.0045,BGC.K,5);});},
  // ひもの網：4つの角の間を格子に
  net(A,nu,nv,w){Z.nt(()=>{const q=(u,v)=>[0,1,2].map(k=>lerp(lerp(A[0][k],A[1][k],u),lerp(A[3][k],A[2][k],u),v));for(let i=0;i<=nu;i++)K.tube(q(i/nu,0),q(i/nu,1),w||.008,BGC.NT,5);for(let i=0;i<=nv;i++)K.tube(q(0,i/nv),q(1,i/nv),w||.008,BGC.NT,5);});}};return Z;}
// 塗った色：車台の側面と同じ「外壁」の塗り。場所（前からの x・左右 s）のマスに塗りが無ければ車体の色
function bgCol(x,s){const i=bgI(clamp(Math.floor(x+L/2),0,L-1)),j=s>0?W-1:0,v=SKIN[0].get(ekey(i,j,i,j+s));return v&&v.col||CFG.col;}

/* ---- 車体 ---- */
function bgParts(base,cl){const n0=base.length,d=bgDim(),{xc0,xc1,xA,xn,xr,hb,nz,rz}=d,B=bgKit(base),K=B.K,fy=FY,top=fy+BGH-.028,wy=x=>bgWy(d,x),ly=x=>bgLy(d,x),hf=x=>bgHf(d,x);
  const hp=boxPart(-L/2-.05,cl,-W/2,L/2+.1,fy+.02,W/2,HULL);hp._hpx=1;base.push(hp); // 押した所を調べる面
  const nk=bgPick(BGN,'bgn'),tk=bgPick(BGT,'bgt'),bare=bgPick(BGP,'bgp')==='bare',C1=CAB,C2=shadeHex(CAB,.72),p=(x,y,z)=>[x,y,z];
  // 屋根の籠の場所：前の柱は寝かせ、横は少し内へ
  const hr=Math.max(.3,hb-(W<2?.05:.13)),xF=Math.max(xc0+.42,Math.min(xA-.42,xc1-.2)),xR=xc0+.06;
  // --- 底：平らな板と、前の反り上がり
  const seg=[xr,xc0,xA,xn];for(let i=0;i<3;i++){const a=seg[i],b=seg[i+1],ya=ly(a),yb=ly(b);K.plate([p(a,ya-.02,-hf(a)+.02),p(b,yb-.02,-hf(b)+.02),p(b,yb-.02,hf(b)-.02),p(a,ya-.02,hf(a)-.02)],[0,-.012,0],BGC.AL);base[base.length-1].nt=1;}
  for(let x=xc0+.25;x<xA;x+=.4)B.nt(()=>K.box(x-.02,cl-.012,-hb+.06,x+.02,cl+.006,hb-.06,BGC.G));
  // --- 上下の長い管
  const rail=(f,o)=>[xr,xc0,xA,xn].map(x=>p(x,f(x),hf(x)-(o||0)));B.lr(rail(ly),.027,0,.2);B.lr(rail(wy),.025,0,.2);
  for(const x of[xr,xc0,xA,xn]){B.x(x,ly(x),hf(x),.024);if(x!==xA)B.x(x,wy(x),hf(x),.022);B.lr([p(x,ly(x),hf(x)),p(x,wy(x),hf(x))],.023);}
  for(let x=xc0+1;x<xA-.3;x+=1)B.lr([p(x,ly(x),hb),p(x,wy(x),hb)],.02,BGC.P2);
  // --- 籠：後ろの輪、屋根の縁から寝た前の柱、後ろへ下がる支え
  B.t([p(xR,wy(xR),-hb),p(xR,fy+1.0,-hb+.02),p(xR,top,-hr),p(xR,top,hr),p(xR,fy+1.0,hb-.02),p(xR,wy(xR),hb)],.028,0,.13);
  B.lr([p(xR,top,hr-.03),p(xF,top,hr-.03),p(xA,wy(xA),hb)],.027,0,.16);B.x(xF,top,hr-.03,.024);
  for(let x=xR+1;x<xF-.35;x+=1){B.x(x,top,hr-.03,.02);B.lr([p(x,top,hr-.03),p(x,wy(x),hb)],.021);}
  if(W>1){B.t([p(xR,top,-hr+.1),p(xF,top,hr-.12)],.015,BGC.P2);B.t([p(xR,top,hr-.1),p(xF,top,-hr+.12)],.015,BGC.P2);}
  B.lr([p(xR,wy(xR),hb-.05),p(xR,top-.03,hr*.2)],.017,BGC.P2);                                   // 後ろの輪の斜めの筋交い
  B.lr([p(lerp(xA,xF,.42),lerp(wy(xA),top,.42),lerp(hb,hr-.03,.42)),p(Math.min(xA-.6,xF+.02),wy(xA-.6),hb)],.017,BGC.P2); // 前の柱の支え
  for(const s of[1,-1])for(const [x,y,z] of[[xA,wy(xA),hb],[xR,wy(xR),hb],[xR,top-.02,hr-.05]])B.nt(()=>K.plate([p(x-.07,y,s*z),p(x+.07,y,s*z),p(x,y+(y>fy+1?-.09:.09),s*(z-.006))],[0,0,s*.007],BGC.P2)); // 溶接の当て板
  // --- 腰の板：下の縁はまっすぐ、後ろへ高くなる斜めの塗り分け
  if(bare)for(const [a,c] of[[xr,xc0],[xc0,xA],[xA,xn]]){const n=Math.max(1,Math.round((c-a)/.62));for(let i=0;i<n;i++){const u=lerp(a,c,i/n),v=lerp(a,c,(i+1)/n),e=x=>hf(x)-.004;B.lr([p(u,(i&1?wy:ly)(u),e(u)),p(v,(i&1?ly:wy)(v),e(v))],.016);if(i)B.lr([p(u,ly(u),e(u)),p(u,wy(u),e(u))],.016);}} // 板の代わりの、斜めの管
  for(const s of[1,-1]){const o=.03,q=(x,y,z)=>p(x,y,s*(z+o-.006)),side=(a,b,f)=>{const c=bgCol((a+b)/2,s);withCol(c,()=>f(CAB,shadeHex(CAB,.66)));},t=[0,0,s*.008];
    if(!bare)side(xc0,xA,(c,c2)=>{const a=xc0+.02,b=xA-.03,m=lerp(a,b,.42),lo=x=>ly(x)+.035,hi=x=>wy(x)-.035;
      B.pl([q(a,lo(a),hb),q(b,lo(b),hb),q(b,lerp(lo(b),hi(b),.3),hb),q(a,lerp(lo(a),hi(a),.62),hb)],t,c2,.24);
      B.pl([q(a,lerp(lo(a),hi(a),.62)+.012,hb),q(b,lerp(lo(b),hi(b),.3)+.012,hb),q(b,hi(b),hb),q(a,hi(a),hb)],t,c,.24);
      const e=lerp(.62,.3,(m-a)/(b-a)),yl=lerp(lo(m),hi(m),e)+.012;K.plate([q(a+.1,lerp(lo(a),hi(a),.62)+.03,hb+.008),q(m,yl+.02,hb+.008),q(m-.05,yl+.055,hb+.008),q(a+.1,lerp(lo(a),hi(a),.62)+.075,hb+.008)],[0,0,s*.003],BGC.CR);base[base.length-1].nt=1;});
    // 鼻の横
    if(nk!=='open'&&!bare)side(xA,xn,(c,c2)=>{const a=xA+.03,b=xn-.05;K.plate([q(a,ly(a)+.035,hf(a)),q(b,ly(b)+.03,hf(b)),q(b,wy(b)-.03,hf(b)),q(a,wy(a)-.035,hf(a))],[0,0,s*.007],c2);});
    // 後ろの横：下半分だけの板（覆いを選べば全部）
    if(!bare)side(xr,xc0,(c,c2)=>{const a=xr+.06,b=xc0-.04;if(b-a<.25)return;const k=tk==='cowl'?.94:.5;B.pl([q(lerp(a,b,.25),ly(a)+.03,hf(lerp(a,b,.25))),q(b,ly(b)+.035,hf(b)),q(b,lerp(ly(b),wy(b),.94),hf(b)),q(lerp(a,b,tk==='cowl'?.06:.5),lerp(ly(a),wy(a),tk==='cowl'?.94:.94),hf(lerp(a,b,tk==='cowl'?.06:.5)))],t,tk==='cowl'?c:c2,.26);});
    // 籠の横のひもの網（後ろ半分）
    const xm=Math.min(xR+.62,xF-.02);B.net([p(xR+.04,wy(xR)+.04,s*(hb-.01)),p(xm,wy(xm)+.04,s*(hb-.01)),p(xm,top-.05,s*(hr+.0)),p(xR+.04,top-.05,s*(hr+.0))],5,5);}
  // --- 鼻
  if(nk!=='open'){const a=xA+.02,b=xn-.02,ya=wy(a)+.03,yb=wy(b)+.03,za=hf(a)-.02,zb=hf(b)-.01,ri=.05;
    for(const s of[1,-1])B.pl([p(a,ya+ri,0),p(b,yb+ri*.5,0),p(b,yb,s*zb),p(a,ya,s*za)],[0,.008,0],C1,.26);
    B.nt(()=>{for(const s of[1,-1])K.plate([p(a+.06,ya+ri-.005+.012,s*.05),p(b-.03,yb+ri*.5-.005+.012,s*.035),p(b-.03,yb+ri*.5-.01+.012,s*.075),p(a+.06,ya+ri-.014+.012,s*.15)],[0,.004,0],BGC.CR);});
    // 前の面：風の入る口
    K.plate([p(xn,ly(xn)+.02,-nz+.02),p(xn,ly(xn)+.02,nz-.02),p(xn-.02,wy(xn)+.03,nz-.02),p(xn-.02,wy(xn)+.03,-nz+.02)],[.008,0,0],C2);
    B.nt(()=>{for(let i=0;i<4;i++)K.box(xn+.004,lerp(ly(xn)+.06,wy(xn)-.02,i/3)-.006,-nz*.7,xn+.02,lerp(ly(xn)+.06,wy(xn)-.02,i/3)+.006,nz*.7,BGC.K);});}
  else{B.t([p(xA,wy(xA),-hb*.5),p(xn,wy(xn),0),p(xA,wy(xA),hb*.5)],.017,BGC.P2,.04);B.lr([p(xA,ly(xA),hb),p(lerp(xA,xn,.5),wy(lerp(xA,xn,.5)),hf(lerp(xA,xn,.5))),p(xn,ly(xn),nz)],.016,BGC.P2,.01);
    B.nt(()=>{const x=lerp(xA,xn,.42),y=ly(x);K.cbox(x-.13,y-.025,-.12,x+.13,y+.2,.12,.015,BGC.K);K.cbox(x-.1,y+.2,-.09,x+.1,y+.215,.09,.005,BGC.OR);});}
  // 前の守り：二重の管の輪と、下の受け板
  B.t([p(xn-.02,ly(xn),-nz),p(xn+.17,ly(xn)+.05,-nz*.9),p(xn+.17,ly(xn)+.05,nz*.9),p(xn-.02,ly(xn),nz)],.025,0,.1);B.t([p(xn-.03,wy(xn),-nz),p(xn+.12,wy(xn)+.05,-nz*.8),p(xn+.12,wy(xn)+.05,nz*.8),p(xn-.03,wy(xn),nz)],.022,0,.1);
  for(const z of[-nz*.55,nz*.55])B.t([p(xn+.17,ly(xn)+.05,z),p(xn+.12,wy(xn)+.05,z)],.016,BGC.P2);
  K.plate([p(xn-.05,ly(xn)-.03,-nz*.85),p(xn-.05,ly(xn)-.03,nz*.85),p(xn+.17,ly(xn)+.03,nz*.8),p(xn+.17,ly(xn)+.03,-nz*.8)],[.003,-.01,0],BGC.AL);base[base.length-1].nt=1;
  const ns=nz*.62;if(nk==='twin'){for(const s of[1,-1]){B.lamp(xn+.02,wy(xn)+.16,s*Math.max(.17,ns),.115);B.t([p(xn-.08,wy(xn)+.02,s*Math.max(.17,ns)),p(xn-.05,wy(xn)+.12,s*Math.max(.17,ns))],.014);}}else for(const s of[1,-1]){B.lamp(xn+.09,wy(xn)-.02,s*ns,.062);B.t([p(xn+.02,wy(xn)-.02,s*ns),p(xn-.03,wy(xn)-.02,s*ns)],.014);}
  // --- 前のばねの塔（車輪の場所に）
  const X=[...new Set((tireMode()?tirePts():[]).filter(q=>!q.under&&!q.mnt).map(q=>+(q.x*FRONT).toFixed(2)))],mid=(xc0+xc1)/2;
  for(const x of X){const [tx,ty,tz]=bgTop(d,x);if(x>mid)B.lr([p(tx,ly(tx),hf(tx)),p(tx,wy(tx),hf(tx))],.022);
    else{B.x(tx,ty,tz,.022);const zd=Math.max(.12,(hf(x)-.01)*.45);for(const s of[1,-1])B.nt(()=>K.cbox(x-.05,ly(x)-.02,s*(zd-.05),x+.05,fy+.1,s*(zd+.02),.012,BGC.G));} /* 動力の軸を受ける箱 */
   
    for(const s of[1,-1])B.nt(()=>K.cbox(tx-.05,ty-.045,s*tz-.02,tx+.05,ty+.03,s*tz+.02,.01,BGC.P2));}
  // --- 後ろの籠：屋根から後ろの端へ下がる支えと、端の輪
  const yE=wy(xr)+.12,rear=X.filter(x=>x<=mid),x0=rear.length?bgTop(d,Math.max(...rear)):null;
  const ps=[p(xR,top-.02,hr-.04)];if(x0&&x0[0]<xR-.12&&x0[0]>xr+.2)ps.push(p(x0[0],x0[1],x0[2]));ps.push(p(xr,yE,rz));B.lr(ps,.025,0,.2);const stay=x=>{let i=0;while(i<ps.length-2&&ps[i+1][0]>x)i++;const a=ps[i],c=ps[i+1],t=(x-a[0])/(c[0]-a[0]);return p(x,lerp(a[1],c[1],t),lerp(a[2],c[2],t));};
  B.t([p(xr,ly(xr),-rz),p(xr-.1,ly(xr)+.1,-rz),p(xr-.12,yE,-rz),p(xr-.12,yE,rz),p(xr-.1,ly(xr)+.1,rz),p(xr,ly(xr),rz)],.026,0,.1);B.lr([p(xr,yE,rz),p(xr-.12,yE,rz)],.022);B.lr([p(xr,yE,rz),p(xr,wy(xr),rz)],.022);
  B.lr([p(xc0,ly(xc0),hb),p(lerp(xc0,xr,.55),wy(lerp(xc0,xr,.55)),hf(lerp(xc0,xr,.55))),p(xr,ly(xr),rz)],.017,BGC.P2,.02);
  if(tk==='cowl'){for(const s of[1,-1]){const zt=s*.0;B.pl([p(xR-.05,top-.12,s*(hr-.08)),p(xr+.02,yE+.03,s*(rz-.01)),p(xr+.02,yE+.05,zt),p(xR-.05,top-.05,zt)],[0,.008,0],C1,.3);}B.nt(()=>{for(let i=0;i<5;i++){const t=.3+i*.11,x=lerp(xR,xr,t),y=lerp(top-.05,yE+.05,t)+.012;K.plate([p(x,y,-rz*.55),p(x,y,rz*.55),p(x-.045,y+.02,rz*.55),p(x-.045,y+.02,-rz*.55)],[0,.006,0],BGC.K);}});}
  if(tk==='spare'){const c=tireCfg(),q=tirePts()[0],R=q?Math.min(.5,q.R):.45,w=Math.min(.3,(q?q.w:.3)),xm=lerp(xR,xr,.5),ym=stay(xm)[1]+w/2+.03,a=Math.atan2(top-yE,xR-xr),P=[];{const h=typeof HUBN!=='undefined'&&HUBN[c.hb];if(h){HUBCUR=c.hb;HUBRR=R*(HUBF[c.t]||.5);}try{P.push(...(h?hubTire:tireParts)(TIRET[c.t]?c.t:'desert',R,w));}finally{if(h){HUBCUR=null;HUBRR=0;}}}for(const o of P){for(const f of o.faces){const F=v=>{const u=v[0],g=v[2],e=v[1];return[u*Math.cos(a)-g*Math.sin(a),u*Math.sin(a)+g*Math.cos(a),-e];};f.v=f.v.map(v=>{const r=F(v);return[xm+r[0],ym+r[1],r[2]];});f.n=F(f.n);if(f.fc){const r=F(f.fc);f.fc=[xm+r[0],ym+r[1],r[2]];}}const e=[o.cx||0,o.cy||0,o.cz||0];o.cx=xm;o.cy=ym;o.cz=-e[1];o.nt=1;base.push(o);}
    for(const t of[.3,.5,.72]){const v=stay(lerp(xR,xr,t));B.x(v[0],v[1],v[2],.018);}B.nt(()=>K.tube([xm+Math.sin(a)*(w/2+.03),ym-Math.cos(a)*(w/2+.03),0],[xm-Math.sin(a)*(w/2+.02),ym+Math.cos(a)*(w/2+.02),0],.03,BGC.AL2,8));}
  // --- 席の後ろ：防火の板、放熱器と扇、燃料の箱
  B.nt(()=>{K.plate([p(xc0-.0,ly(xc0)+.02,-hb+.04),p(xc0,ly(xc0)+.02,hb-.04),p(xc0,wy(xc0)-.02,hb-.04),p(xc0,wy(xc0)-.02,-hb+.04)],[-.008,0,0],BGC.AL2);
    const w=Math.min(.42,hr-.16),yr=fy+.84;if(tk!=='cowl'){const o=(u,v,z)=>p(xR-.09-u*.94-v*.34,yr+v*.94-u*.34,z);const S=(u0,u1,g0,g1,z0,z1,c)=>K.rings([[o(u0,g0,z0),o(u1,g0,z0),o(u1,g1,z0),o(u0,g1,z0)],[o(u0,g0,z1),o(u1,g0,z1),o(u1,g1,z1),o(u0,g1,z1)]],c);
      S(0,.07,0,.42,-w,w,BGC.K);S(-.01,.08,-.02,.02,-w-.02,w+.02,BGC.AL);S(-.01,.08,.4,.44,-w-.02,w+.02,BGC.AL);for(const s of[1,-1]){S(-.01,.08,0,.42,s*w-.02,s*w+.02,BGC.AL);const N=W<2?0:s*w*.5;if(W<2&&s<0)break;const R=Math.min(.18,w*.46),A=[];for(let i=0;i<=20;i++){const a=i/20*6.28319;A.push(o(.085,.21+Math.cos(a)*R,N+Math.sin(a)*R));}K.loftW(A,.014,BGC.P2,6);for(let i=0;i<6;i++){const a=i/6*6.28319,q=(r,e)=>o(.08,.21+Math.cos(a+e)*r,N+Math.sin(a+e)*r);K.plate([q(.03,0),q(R*.94,-.18),q(R*.94,.22)],[-.004,0,0],BGC.G);}K.tube(o(.07,.21,N),o(.105,.21,N),.035,BGC.G,10);}
      for(const s of[1,-1])K.tube(o(.03,.4,s*(w-.03)),p(xR,top-.02,s*(w-.03)),.012,BGC.P2,6);for(const s of[1,-1])K.tube(o(.03,0,s*(w-.03)),p(xR-.0,wy(xR)+.0,s*(w-.03)),.012,BGC.P2,6);}
    });
  if(tk!=='cowl')B.t([p(xR-.13,fy+.86,-Math.min(.36,hr-.2)),p(xR-.24,fy+.7,-Math.min(.36,hr-.2)),p(xc0-.2,fy+.35,-.2)],.02,BGC.K,.1);
  // --- エンジンを受ける梁（エンジンの上の高さに左右）
  for(const e of engList()){if(ENGINES[e.t].kind==='cy'&&0)continue;const [fw,fd]=engFp(e),ex=(e.i+fw/2-L/2)*FRONT,ez=(e.j+fd/2-W/2),h=bgEng(e);if(!h)continue;B.t([p(ex-fw/2-.02,h.yt+.02,ez-fd/2+.16),p(ex+fw/2+.02,h.yt+.02,ez-fd/2+.16)],.02,BGC.P2);B.t([p(ex-fw/2-.02,h.yt+.02,ez+fd/2-.16),p(ex+fw/2+.02,h.yt+.02,ez+fd/2-.16)],.02,BGC.P2);for(const g of[-1,1]){const x=ex+g*fw/2,z=hf(x);B.t([p(x,h.yt+.02,ez-fd/2+.1),p(x,h.yt+.02,ez+fd/2-.1)],.018,BGC.P2);B.lr([p(x,h.yt+.02,Math.min(z,fd/2-.1)),p(x,clamp(h.yt,ly(x),wy(x)),z)],.017,BGC.P2);}}
  // --- 後ろの灯り・泥の板・牽く輪
  for(const s of[1,-1])B.nt(()=>{K.cbox(xr-.17,yE-.045,s*rz*.72-.075,xr-.135,yE+.045,s*rz*.72+.075,.01,BGC.K);K.glow(p(xr-.168,yE,s*rz*.72-.03*s),p(xr-.18,yE,s*rz*.72-.03*s),.032,'#ff5030',12);K.glow(p(xr-.168,yE,s*rz*.72+.036*s),p(xr-.18,yE,s*rz*.72+.036*s),.026,'#ffa040',12);});
  B.nt(()=>{K.cbox(xr-.16,ly(xr)+.08,-.05,xr-.08,ly(xr)+.12,.05,.008,BGC.G);});B.x(xr-.1,ly(xr)+.1,rz,.018,BGC.P2);B.ring([xr-.2,ly(xr)+.1,0],'y',.045,.012,BGC.OR);
  // --- 小物：横の鏡・消火器・細いアンテナ
  for(const s of[1,-1]){const x=lerp(xA,xF,.3),y=lerp(wy(xA),top,.3),z=lerp(hb,hr,.3);B.t([p(x,y,s*z),p(x+.03,y+.03,s*(z+.14))],.009);B.nt(()=>K.cbox(x+.01,y-.01,s*(z+.12)-.055,x+.045,y+.1,s*(z+.12)+.055,.012,BGC.K));}
  if(bare){const a=p(xR,top,-hr+.03),h=1.35;B.t([a,p(xR-.05,top+h*.5,-hr+.02),p(xR-.2,top+h,-hr)],.007,BGC.K,.4);B.nt(()=>K.plate([p(xR-.2,top+h,-hr),p(xR-.14,top+h-.2,-hr+.003),p(xR-.5,top+h-.13,-hr)],[0,0,.004],BGC.OR));} // 砂丘で見えるための、旗の付いた長い棒
  else if(W>1){B.t([p(xR,top,-hr+.06),p(xR-.16,top+.5,-hr+.04),p(xR-.4,top+.95,-hr+.02)],.006,BGC.K,.4);}
  // 籠と板のうち、内装の画面で上から邪魔になる物は、階の部品へ回す（bgUp）
}
// 屋根（1階の壁と同じ組。内装を見るときは隠れる）
function bgUp(G){const n=G.length,d=bgDim(),{xc0,xc1,xA,hb}=d,B=bgKit(G),K=B.K,top=FY+BGH-.028,hr=Math.max(.3,hb-(W<2?.05:.13)),xF=Math.max(xc0+.42,Math.min(xA-.42,xc1-.2)),xR=xc0+.06,k=bgPick(BGR,'bgr'),p=(x,y,z)=>[x,y,z];
  if(k==='net')B.net([p(xR,top+.0,-hr+.04),p(xF,top,-hr+.04),p(xF,top,hr-.04),p(xR,top,hr-.04)],Math.round((xF-xR)/.11),Math.round(hr*2/.11),.007);
  else{const y=top+.02;for(const s of[1,-1])B.pl([p(xR-.05,y+.012,0),p(xF+.06,y+.0,0),p(xF+.06,y-.0,s*(hr-.03)),p(xR-.05,y,s*(hr-.03))],[0,.007,0],CAB,.24);B.nt(()=>{for(let i=0;i<3;i++){const x=lerp(xR,xF,.25+i*.25);K.box(x-.012,y+.002,-hr+.08,x+.012,y+.026,hr-.08,shadeHex(CAB,.7));}});}
  if(k==='lamp'){const N=W<2?2:Math.min(6,W*2),y=top+.12;B.t([p(xF,top,-hr+.03),p(xF+.03,y-.03,-hr+.08),p(xF+.03,y-.03,hr-.08),p(xF,top,hr-.03)],.014,0,.05);for(let i=0;i<N;i++)B.lamp(xF+.09,y+.03,lerp(-hr+.16,hr-.16,N<2?.5:i/(N-1)),.075);}
  if(FRONT<0)mirrorX(G,n);}
// 管だけの車体は、管に車体の色（外壁の塗り）を塗る
function bgTint(f){if(bgPick(BGP,'bgp')!=='bare')return f();const a=BGC.P,b=BGC.P2,d=bgDim(),c=bgCol((d.xc0+d.xc1)/2,1);BGC.P=c;BGC.P2=shadeHex(c,.8);try{return f();}finally{BGC.P=a;BGC.P2=b;}}
{const _p=bgParts,_u=bgUp;bgParts=function(...a){return bgTint(()=>_p(...a));};bgUp=function(...a){return bgTint(()=>_u(...a));};}
// エンジンの上下の高さ：床の上に据えて、外から見せる（席の下に重なる所では、床の下に吊る）
function bgEng(e){const d=ENGINES[e.t],[fw,fd]=engFp(e),cl=effClear();for(let a=0;a<fw;a++)for(let b=0;b<fd;b++)if(LV[0][(e.j+b)*L+e.i+a]===1)return null;return{yb:cl+.05,yt:cl+.05+d.h};}

/* ---- 車輪の付け根：前は上下の長い腕、後ろは前から引く太い腕。どちらもばね2本組。凹凸に合わせて動く ---- */
const BGM=new Map();
function bgMat(VM,q){const X=q.x*FRONT,d=bgDim();if(X<(d.xc0+d.xc1)/2)return VM;const a=cySteer();return Math.abs(a)<1e-4?VM:M4.mul(VM,M4.mul(M4.tr(q.x,0,q.zc),M4.mul(M4.ry(-a),M4.tr(-q.x,0,-q.zc))));}
function bgSide(VM,U,q,Y){const {x,zc,s,R,w}=q,d=bgDim(),X=x*FRONT,fr=X>(d.xc0+d.xc1)/2,zw=s*zc-w/2+Math.min(.09,w*.25),yk=Math.round(Y*40)/40,tp=bgTop(d,X),z0=o=>bgHf(d,X+o)-.01,key=[fr,X,R,w,zw,d.cl,FY,yk,d.hb,d.xc0,d.xA].map(v=>typeof v==='number'?v.toFixed(2):v).join()+(FRONT*s);
  let m=BGM.get(key);if(!m){const o1={one:1,p:0},P=cyS([],v=>[v[0]*FRONT,v[1],s*v[2]],V=>{const {la,t,bx,C,I}=V,y=yk*100,c0=d.cl*100+5,Lg=(a,b,p,c,n)=>la(a,b,p,c,{one:1,p:0,n:n||18}),T=(a,r,c,k)=>t(a,r,c,{one:1,p:0,n:12,k:k||4}),zi=zw-.06;
      // 軸受け・円盤・締め具
      Lg([0,y,zi-.08],[0,y,zw+.03],[[0,.045],[.2,.07],[.8,.075],[1,.06]],C.LG,22);Lg([0,y,zi-.03],[0,y,zi-.016],[[0,R*.44],[1,R*.44]],'#9a9ea0',36);bx(R*18*(fr?-1:1)-6,y-7,R*18*(fr?-1:1)+6,y+8,zi-.06,zi+.005,BGC.OR,.014,o1);
      const joint=(a,r)=>Lg([a[0]-5,a[1],a[2]],[a[0]+5,a[1],a[2]],[[0,r*.8],[.1,r],[.9,r],[1,r*.8]],BGC.K,16);
      const shock=(a,b,r,co)=>{const mm=k=>a.map((v,i)=>v+(b[i]-v)*k);Lg(mm(0),mm(.55),[[0,r*.7],[.04,r],[.96,r],[1,r*.85]],co?C.LG:BGC.K,16);Lg(mm(.5),mm(1),[[0,r*.42],[1,r*.42]],I.CH,12);if(co){const N=9,A0=[],l=Math.hypot((b[0]-a[0]),(b[1]-a[1]),(b[2]-a[2])*100)||1,dv=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])*100/l],u=norm([dv[1],-dv[0],0]),v2=[dv[1]*u[2]-dv[2]*u[1],dv[2]*u[0]-dv[0]*u[2],dv[0]*u[1]-dv[1]*u[0]];for(let j=0;j<=N*10;j++){const e=j/10*6.2832,k=.1+.78*j/(N*10),p=mm(k),g=r*1.75;A0.push(V.T([p[0]/100+(u[0]*Math.cos(e)+v2[0]*Math.sin(e))*g,p[1]/100+(u[1]*Math.cos(e)+v2[1]*Math.sin(e))*g,p[2]+(u[2]*Math.cos(e)+v2[2]*Math.sin(e))*g]));}const i=V.P.length;V.K.loftW(A0,.0095,'#b8602c',6);V.mk(i,'',0);for(const k of[.08,.88])Lg(mm(k),mm(k+.03),[[0,r*2],[1,r*2]],BGC.G,18);}else{const e=mm(.1),f=mm(.5);Lg([e[0]+5.5,e[1],e[2]],[f[0]+5.5,f[1],f[2]],[[0,r*.4],[.05,r*.55],[.95,r*.55],[1,r*.4]],C.LG,12);}for(const p of[a,b])Lg([p[0]-3,p[1],p[2]],[p[0]+3,p[1],p[2]],[[0,r*.8],[1,r*.8]],BGC.G,12);};
      const tx=(tp[0]-X)*100,ty=tp[1]*100-1,tz=tp[2];
      if(fr){const lo=y-R*20,up=y+R*22,ca=FY*100+20;
        for(const k of[-1,1]){const a=[k*24,c0+4,z0(k*.24)],b=[k*20,ca,z0(k*.2)];T([a,[k*3,lo,zi-.03]],.021,BGC.P2);T([b,[k*2.4,up,zi-.05]],.0165,BGC.P2);joint(a,.028);joint(b,.024);}
        const mL=k=>lerp(z0(0),zi-.03,k),yL=k=>lerp(c0+4,lo,k);const n=V.P.length;V.K.plate([[-24*.75,yL(.25),mL(.25)],[24*.75,yL(.25),mL(.25)],[4,yL(.93),mL(.93)],[-4,yL(.93),mL(.93)]].map(v=>[v[0]/100,v[1]/100+.012,v[2]]),[0,.007,0],BGC.G);V.mk(n,'',0);
        for(const b of[lo,up])Lg([0,b-3.4,zi-.035],[0,b+3.4,zi-.035],[[0,.02],[.3,.03],[.7,.03],[1,.02]],BGC.K,16);T([[0,lo,zi-.035],[0,y,zi-.03],[0,up,zi-.045]],.027,C.LG);
        const kb=.7,by=yL(kb)+4,bz=mL(kb);shock([tx+7,ty,tz],[6,by,bz],.026,1);shock([tx-7,ty,tz],[-7,by,bz],.03,0);
        T([[-9,c0+13,z0(0)-.05],[-10,y-2,zi-.04]],.011,I.CH);Lg([-9,c0+13,z0(0)-.02],[-9.4,lerp(c0+13,y-2,.35),lerp(z0(0),zi-.04,.35)],[[0,.022],[.2,.032],[.4,.022],[.6,.03],[.8,.02],[1,.024]],BGC.K,14);}
      else{const pv=[Math.min(118,(d.xc0-X)*100+4),c0+5,Math.min(d.hb,bgHf(d,X+1))+.03],pz=lerp(pv[2],zi,.0);
        // 引く腕：前の付け根から車輪まで、先が細くなる箱形の腕
        const n=V.P.length,E=(k,h,g)=>{const e=k===0?pv:[4,y-1,zi-.075];return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[e[0]/100,(e[1]+b*h)/100,e[2]+a*g]);};V.K.rings([E(0,3.2,.026),[-1,-1,1,1].map((a,i)=>[lerp(pv[0],4,.6)/100,(lerp(pv[1],y-1,.6)+[-7,-7,7,7][i])/100,lerp(pv[2],zi-.075,.6)+[-1,1,1,-1][i]*.036]),E(1,6,.036)].map((r,i)=>i===1?r:r),BGC.P2);V.mk(n,'',0);
        Lg([pv[0],pv[1],pv[2]-.08],[pv[0],pv[1],pv[2]+.05],[[0,.034],[.1,.042],[.9,.042],[1,.034]],BGC.K,18);
        // 横の2本のつなぎ棒と、動力の軸（ゴムの蛇腹）
        for(const [b,c,z] of[[-8,c0+6,Math.max(.1,z0(-.08)-.05)],[-4,c0+15,Math.max(.12,z0(0)*.45)]])T([[b,c,z],[-6,y+(c>c0+10?9:-9),zi-.05]],.016,C.LG);
        const zd=Math.max(.12,z0(0)*.45);Lg([0,FY*100+4,zd],[0,y,zi-.05],[[0,.022],[1,.022]],I.GD,14);for(const [u,v] of[[.0,.2],[.8,.98]]){const e=k=>{const g=u+(v-u)*k;return[0,lerp(FY*100+4,y,g),lerp(zd,zi-.05,g)];};Lg(e(0),e(1),[[0,.03],[.15,.052],[.3,.038],[.45,.047],[.6,.034],[.75,.041],[1,.026]],BGC.K,18);}
        const ka=.66,b=[lerp(pv[0],4,ka),lerp(pv[1],y-1,ka)+7,lerp(pv[2],zi-.075,ka)];shock([tx+6,ty,tz],[b[0]+6,b[1],b[2]],.028,1);shock([tx-8,ty,tz],[b[0]-10,b[1],b[2]],.032,0);}
      });m=fillMesh(mkMesh(),P,{});if(BGM.size>220)BGM.clear();BGM.set(key,m);}
  drawMesh(m,M4.mul(VM,M4.tr(x,0,0)));}

/* ---- 席：深いいす。運転席にはハンドルとペダル、となりの席には握り棒 ---- a＝左右、x＝席のマスの前の端から後ろへ（cm）、y＝床から（cm） */
const BGS={bgseat:{name:'バギーの運転席',wt:.05,st:'運転',col:'#6a3a2c'},bgseat2:{name:'バギーの同乗席',wt:.04,col:'#3e4a42'}};
function bgSeatParts(it,out){const base=lvY(it.lv||0),P=[],drv=it.t==='bgseat';cyS(P,v=>{const w=g2w(...l2g(it,.5+v[2],v[0]));return[w[0],base+v[1],w[1]];},V=>{const {la,t,bx,C,I,K}=V,CL='#7a7058',CL2='#4d4538',o1={p:0};
    // 殻と座布団：前の縁から背もたれの上までの1つながり
    const S=[[44,21,.205],[56,17.5,.215],[70,15,.225],[79,16.5,.23],[85,25,.232],[88,40,.235],[91,58,.225],[93.5,72,.17],[95,80,.135],[97,95,.125]],N=S.map((p,j)=>{const a=S[Math.max(0,j-1)],b=S[Math.min(S.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l];});
    const slab=(i0,i1,off,th,dw,c)=>{const n=P.length;K.rings(S.slice(i0,i1+1).map((p,k)=>{const j=i0+k,[u,v]=N[j],w=p[2]+dw,g=(z,h)=>[(p[0]+u*h)/100,(p[1]+v*h)/100,z];return[g(-w,off+th*.5),g(-w+.025,off),g(w-.025,off),g(w,off+th*.5),g(w-.025,off+th),g(-w+.025,off+th)];}),c);P[n].sm=1;V.mk(n,'',0);};
    slab(0,9,-5,3,.03,BGC.K);slab(0,6,-2.2,4.4,-.05,CL);slab(7,9,-2.2,4,-.01,CL2);
    for(const s of[1,-1]){const n=P.length,F=(i0,i1,h)=>K.loftW(S.slice(i0,i1+1).map((p,k)=>{const j=i0+k;return V.T([(p[0]+N[j][0]*h)/100,(p[1]+N[j][1]*h)/100,s*(p[2]-.01)]);}),t=>.026+.026*Math.sin(Math.PI*clamp(t*.9+.05,0,1)),CL2,10);F(0,3,2.5);F(4,6,3.5);for(let i=n;i<P.length;i++)P[i].sm=1;V.mk(n,'',0);}
    for(let i=0;i<4;i++){const j=[1,2,4,5][i],p=S[j],[u,v]=N[j];t([[p[0]+u*2.4,p[1]+v*2.4,-p[2]+.08],[p[0]+u*2.4,p[1]+v*2.4,p[2]-.08]],.004,CL2,{one:1,p:0});}
    // 締める帯（肩・腰）と留め金
    for(const s of[1,-1]){const n=P.length,B=[[91.4,70],[88.9,58],[85.7,41],[82.3,26]].map(([x,y])=>[x/100,y/100]);K.rings(B.map(([x,y],i)=>{const z=s*lerp(.075,.03,i/3);return[[x,y,z-.02],[x,y,z+.02],[x+.004,y,z+.02],[x+.004,y,z-.02]];}),BGC.OR);V.mk(n,'',0);}bx(70,17.6,77,19.4,-.035,.035,I.CH,.006,{one:1,p:0});
    // 足と床のレール
    for(const x of[50,76])t([[x,13,.17],[x,2,.19]],.013,BGC.P2,{p:0});bx(42,0,86,2.4,.17,.21,BGC.G,.006,o1);
    for(const s of[1,-1]){t([[-1,56,.2*s],[-6,1.2,.17*s]],.013,BGC.P2,{one:1,p:0});t([[-6,-17,.17*s],[-6,1.2,.17*s],[-26,1.2,.17*s],[-26,-15,.17*s]],.013,BGC.P2,{one:1,p:0,k:3});} // 棒を床へ下ろす柱と、足元の板をつなぐ管
    if(drv){// 計器の箱・ハンドルの軸・輪・ペダル・変速の棒
      bx(-7,52,6,63,-.17,.17,BGC.K,.02,{one:1,p:0});t([[-1,56,-.42],[-1,56,.42]],.019,BGC.P,{one:1,p:0});for(const [z,r] of[[-.09,.034],[0,.045],[.09,.034]]){la([5,58,z],[7,58,z],[[0,r],[1,r]],I.CH,{one:1,p:0});la([6.6,58,z],[7.4,58,z],[[0,r*.86],[1,r*.86]],'#d8d2bc',{one:1,p:0});}
      la([0,53,0],[23,61,0],[[0,.022],[.8,.018],[.86,.035],[1,.035]],BGC.G,{one:1,p:0});{const n=P.length,A=[],c=[24,61.5],a=Math.atan2(8,23);for(let i=0;i<=26;i++){const e=i/26*6.2832,r=.158,f=Math.sin(e)<-.75?.93:1;A.push(V.T([(c[0]-Math.sin(e)*r*100*Math.sin(a))/100,(c[1]+Math.sin(e)*f*r*100*Math.cos(a))/100,Math.cos(e)*r]));}K.loftW(A,.0145,BGC.K,8);P[n].sm=1;for(const e of[.2,2.94,4.71]){const q=[c[0]-Math.sin(e)*15*Math.sin(a),c[1]+Math.sin(e)*14.6*Math.cos(a),Math.cos(e)*.15];V.mk(n,'',0);t([[c[0]-.6,c[1],0],q],.0095,BGC.AL2,{one:1,p:0});}V.mk(n,'',0);}
      for(const [z,c] of[[-.12,BGC.AL],[.0,BGC.AL],[.12,BGC.AL2]]){t([[-20,2,z],[-24,14,z]],.009,BGC.G,{one:1,p:0});bx(-26.5,10,-24,19,z-.035,z+.035,c,.006,{one:1,p:0});}bx(-30,0,-14,2.4,-.2,.2,BGC.G,.008,{one:1,p:0});
      t([[26,1,.29],[25,30,.29],[29,42,.285]],.0105,I.CH,{one:1,p:0});la([29,41,.285],[30,48,.285],[[0,.014],[.3,.024],[.8,.024],[1,.012]],BGC.K,{one:1,p:0});bx(18,0,36,8,.255,.325,BGC.K,.012,{one:1,p:0});}
    else{t([[-1,56,-.42],[-1,56,.42]],.019,BGC.P,{one:1,p:0});t([[-1,56,-.15],[13,58,-.15],[13,58,.15],[-1,56,.15]],.013,BGC.P2,{one:1,p:0,k:3});la([13,58,-.1],[13,58,.1],[[0,.019],[1,.019]],BGC.K,{one:1,p:0});bx(-34,0,-18,3,-.18,.18,BGC.G,.01,{one:1,p:0});}
  });for(const p of P){p.item=it.id;out.push(p);}}
for(const [k,d] of Object.entries(BGS)){ITEMS[k]=Object.assign({name:d.name,cat:'操縦室',w:1,d:1,col:d.col,wt:d.wt,pw:0,cf:0,bgs:1,tiers:0,use:d.st?{on:true,slots:[[.5,.7,.17,'sit']]}:{on:true,kind:'sit',slots:[[.5,.7,.17,'sit']]},build(){}},d.st?{station:d.st}:{});FDOFF.add(k);}
// 形は js/vehicle-base.js の buildItemParts から bgSeatParts を呼ぶ（細かい位置・傾き・倍率・塗装の計算より内側で作らないと、効かない）
// 運転席があれば、前がよく見える
{const _c=calcBridgeWin;calcBridgeWin=function(){_c.apply(this,arguments);const o=items.find(o=>o.t==='bgseat');if(!o||items.some(q=>ITEMS[q.t].cockpit)&&VIS.v>=.8)return;const p=l2g(o,.5,.5),q=l2g(o,.5,-.5),fx=Math.round(q[0]-p[0]),side=!fx;if(fx)FRONT=fx;VIS={v:side?.55:1,front:FRONT,why:side?'運転席が横を向いています':'',side,aid:0};};}
// 座り方（js/human-sit.js の hmSeat から呼ぶ）：深く寝たいすに背を付け、足は前へ伸ばす。運転する人はハンドルを握る
function bgSeatAt(cr){const o=cr.pose==='sit'&&cr.res?items.find(q=>String(q.id)===cr.res.split(':')[0]):null;if(!o||!ITEMS[o.t]||!ITEMS[o.t].bgs)return null;const k=o.sc||1,e=-(o.ry||0)*Math.PI/180,m=g2w(...l2g(o,.5,.5)),mv=q=>{const u=(q[0]-m[0])*k,v=(q[1]-m[1])*k;return[m[0]+u*Math.cos(e)-v*Math.sin(e)+(o.ox||0),m[1]+u*Math.sin(e)+v*Math.cos(e)+(o.oz||0)];},a=mv(g2w(...l2g(o,.5,.7))),b=mv(g2w(...l2g(o,.5,.2))),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,[x,z]=g2w(cr.px,cr.pz);
  return{ok:1,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,h0:.175*k+(o.oy||0),ox:a[0]-x,oz:a[1]-z,ef:.24,eb:.12,B:[[.14,.15],[.22,.17],[.30,.185],[.38,.20],[.46,.215]],al:null,ar:null,ride:{foot:[1,-1].map(()=>[.11,-.03,.86]),grip:o.t==='bgseat'?[1,-1].map(()=>[.152,.45,.455]):[1,-1].map(()=>[.085,.42,.57])}};}

/* ---- 乗る人：停まっている間も席に座る。席の無い人は、車両の横に立って待つ（籠の中を歩き回らない） ---- */
const bgAll=()=>bgOn()&&!LV.slice(1).some(a=>a.some(v=>v===1))&&items.some(o=>o.t==='bgseat');
{const _u=updateCrew;updateCrew=function(dt){if(DRIVE.on||battle||!bgAll())return _u.apply(this,arguments);cySit();const n=cySeats().length;crew.forEach((c,k)=>{if(k<n)return;if(c.res)release(c);c.path=[];c.final=null;c.after=null;c.headW=null;c.pose='stand';c.label='車両の横で待っている';c.px=L/2-(k-n)*.9;c.pz=W+2.4;c.wy=-FY;c.py=0;c.face=[0,-1];c.timer=.5;c.phase+=dt*.2;});};}

/* ---- 車台の作りを替える・形を選ぶ ---- */
// 何も付いていない車台には、幅広の四輪を付ける（前は細め、後ろは太め）
function bgWheels(d0){const d=d0||1,P=[],f=L-1,r=L>4?0:0;for(const j of[-1,W]){P.push({i:f,j,d,w:+(d*.3).toFixed(2),o:.18});P.push({i:r,j,d:+(d*1.06).toFixed(2),w:+(d*.48).toFixed(2),o:.1});}return{on:true,t:'desert',P,lift:0,hb:'dish'};}
function bgSet(){CFG.frm='bug';let m='車台をバギーにしました。部屋のマスが人の乗る籠、その後ろがエンジンの場所です';if(!tireMode()){CFG.tires=bgWheels(clamp(.7+W*.15,.85,2));CFG.legs=null;m+='。幅広の四輪も付けました';}return m;}
function bgBtns(){if(!bgOn())return'';const I={bgp:{'':'M4 24L6 14L42 12V26H8Z',bare:'M4 26L6 14L42 12V26H4M6 14L16 26L25 13L34 26L42 12'},bgn:{'':'M3 24L8 14L42 22V27H3Z',open:'M3 24L8 14L42 22L40 27H3M8 14L20 27L30 19L36 27',twin:'M3 26L8 16L36 21V27H3Z M33 12a5 5 0 1 0 .1 0'},bgr:{'':'M6 26L12 9H32L42 26M10 7H34V10H10Z',net:'M6 26L12 9H32L42 26M16 9V14M20 9V14M24 9V14M28 9V14M13 14H33',lamp:'M6 26L12 12H32L42 26M28 6h4v5h-4zM21 6h4v5h-4zM14 6h4v5h-4z'},bgt:{'':'M40 26V8L8 17L5 27H40M40 8L20 27L8 17',cowl:'M40 26V7L6 17V27H40Z',spare:'M40 27V12L6 22V27H40M12 14L30 7L32 11L14 18Z'}},
    B=(k,T,v)=>`<button class="it${bgPick(T,k)===v?' on':''}" data-keep="1" data-bgk="${k}:${v}"><svg width="46" height="34" viewBox="0 0 46 34"><path d="${I[k][v]}" fill="${v==='cowl'||k==='bgn'&&v!=='open'||k==='bgp'&&!v?'#8a7448':'none'}" fill-rule="evenodd" stroke="#b8b09a" stroke-width="2.2" stroke-linejoin="round"/></svg>${T[v]}</button>`;
  return SEP('バギーの車体')+Object.keys(BGP).map(v=>B('bgp',BGP,v)).join('')+SEP('バギーの鼻')+Object.keys(BGN).map(v=>B('bgn',BGN,v)).join('')+SEP('バギーの屋根')+Object.keys(BGR).map(v=>B('bgr',BGR,v)).join('')+SEP('バギーの後ろ')+Object.keys(BGT).map(v=>B('bgt',BGT,v)).join('');}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);document.querySelectorAll('[data-bgk]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const [k,v]=b.dataset.bgk.split(':');if(v)CFG[k]=v;else delete CFG[k];changed(true);buildPalette();});};}
{const _p=pickTool;pickTool=function(k){if(ITEMS[k]&&ITEMS[k].bgs&&tool!==k)rotNext=FRONT<0?3:1;return _p.apply(this,arguments);};}

// 席は、内部の「操縦室」の先頭に並べる（バギーの車台のときだけ。js/cab-ui.js から呼ぶ）
const bgSeatBtns=()=>bgOn()?SEP('バギーの席')+Object.keys(BGS).map(k=>itemBtn(k,ITEMS[k])).join(''):'';

/* ---- 見本の車両 ---- rm＝部屋のマス [i0,i1]、s＝席 [種類,i,j]、T＝[i,直径,幅,離す] */
const BGSMP={bug1:{L:4,W:1,rm:[2,2],col:'#a8532c',s:[['bgseat',2,0]],e:['i4',0,0,0],T:[[3,.88,.27,.32],[0,.94,.42,.24]],o:{bgn:'open',bgr:'net'}},
  bug2:{L:5,W:2,rm:[2,2],col:'#c08a3a',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[4,1,.3,.2],[0,1.06,.5,.08]],o:{}},
  bug3:{L:6,W:2,rm:[2,2],col:'#4a6c8c',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[5,.92,.24,.2],[0,1.12,.58,.08]],o:{bgp:'bare',bgn:'open',bgr:'net'}},
  bug4:{L:6,W:2,rm:[2,3],col:'#6f7c5a',s:[['bgseat',3,0],['bgseat2',3,1],['bgseat2',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[5,1.06,.32,.2],[0,1.12,.52,.1]],o:{bgn:'twin',bgr:'lamp',bgt:'spare'}}};
function bgSample(k){const S=BGSMP[k];SIZES.C={name:'自由',L:S.L,W:S.W,base:0};setSize('C',false);svReset();newLevels();items=[];rect(0,S.rm[0],0,S.rm[1],S.W-1,1);Object.assign(CFG,{frm:'bug',col:S.col,cabf:null,railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},
    tires:{on:true,t:'desert',P:S.T.flatMap(([i,d,w,o])=>[-1,S.W].map(j=>({i,j,d,w,o}))),lift:0,hb:'dish'},engines:[{t:S.e[0],i:S.e[1],j:S.e[2],r:S.e[3]}]},S.o);for(const [t,i,j] of S.s)items.push({id:nextId++,t,i,j,r:1,lv:0});rebuildOcc();}
