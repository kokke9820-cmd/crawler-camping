'use strict';
/* ==== 外壁の部品を描く道具（装甲・窓・扉・柵の作り直し。2026-12-22） ====
   形は wall-arm.js（装甲）・wall-open.js（窓・扉・柵）。start.js の前に読む（起動の組み立てで使うため）。
   座標：u＝壁に沿って（m）、y＝高さ、o＝外へ。M(u,y,o) が車両の中の場所を返す。
   色：数字＝地の色（K.B）の明るさの倍率。塗装・模様が着く。文字＝その色のまま（ボルト・金具・ゴム。塗り替えない印 nd が付く）。
   壁の部品は1台に何百も並ぶので、裏の見えない面は描かず、丸い物の角の数も少なくする（n で決める） */
const WLC={G:'#4c4e4a',S:'#8a8d88',X:'#262724',RB:'#1d1d1b',GL:'#2b434f',Y:'#c8961e',RD:'#a8321e',BR:'#b08a3a',WD:'#8a6238',LT:'#fff2c4',AM:'#ff9a30',HL:'#5f8798'};
// 角の丸い四角（n＝1角の分け方。0＝角のまま、1＝斜めに切る）
function wlRR(a,b,c,d,r,n){if(!r||!n)return[[a,c],[b,c],[b,d],[a,d]];r=Math.min(r,(b-a)*.48,(d-c)*.48);const P=[];[[b-r,c+r,-90],[b-r,d-r,0],[a+r,d-r,90],[a+r,c+r,180]].forEach(([x,y,g])=>{for(let i=0;i<=n;i++){const t=(g+90*i/n)*Math.PI/180;P.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);}});return P;}
const wlCi=(u,y,r,n,a)=>[...Array(n).keys()].map(i=>{const t=(a||0)+i/n*TAU;return[u+Math.cos(t)*r,y+Math.sin(t)*r];});
// 折れ線の角を丸める
function wlBend(A,r,n){n=n||3;const O=[A[0]];for(let i=1;i<A.length-1;i++){const p=A[i],D=q=>{const v=[0,1,2].map(k=>q[k]-p[k]),l=Math.hypot(...v)||1,R=Math.min(r,l*.48);return v.map((x,k)=>p[k]+x/l*R);},s=D(A[i-1]),e=D(A[i+1]);for(let k=0;k<=n;k++){const t=k/n,q=1-t;O.push([0,1,2].map(j=>q*q*s[j]+2*q*t*p[j]+t*t*e[j]));}}O.push(A[A.length-1]);return O;}
function wlKit(out,M,B){
  const K={out,M,B:B||CAB};
  const col=c=>typeof c==='number'?shadeHex(K.B,c):c;
  const add=(F,c,op)=>{const p=partOf(F,op);if(typeof c==='string')p.nd=1;if(op){if(op.glass)p.glass=true;if(op.sm)p.sm=1;}out.push(p);return p;};
  const mid=A=>{const m=[0,0,0];for(const p of A)for(let i=0;i<3;i++)m[i]+=p[i]/A.length;return m;};
  K.sub=(f,b)=>wlKit(out,(u,y,o)=>M(...f(u,y,o)),b||K.B);
  // 傾いた面の道具：下 (oA,yA) から上 (oB,yB) へ。その中では y＝面に沿って上へ、o＝面から外へ
  K.tilt=(oA,yA,oB,yB)=>{const l=Math.hypot(oB-oA,yB-yA),a=(oB-oA)/l,b=(yB-yA)/l,Q=K.sub((u,v,o)=>[u,yA+b*v-a*o,oA+a*v+b*o]);Q.L=l;return Q;};
  // 輪郭 A を o0 から o1 へ押し出す（裏は描かない）。b＝ふちの面取り
  K.poly=(A,o0,o1,c,op)=>{op=op||{};const h=col(c),b=Math.min(op.b==null?.01:op.b,Math.abs(o1-o0)*.8),n=A.length,m=[0,0];for(const p of A){m[0]+=p[0]/n;m[1]+=p[1]/n;}const rf=M(m[0],m[1],(o0+o1)/2),s=Math.sign(o1-o0),F=[],R=[A.map(p=>M(p[0],p[1],o0))];
    if(op.sl)R.push(enIn(A,op.sl).map(p=>M(p[0],p[1],o1)));/* 側面と面取りを1枚にする（たくさん並ぶ板） */else if(b>0){R.push(A.map(p=>M(p[0],p[1],o1-s*b)));R.push(enIn(A,b*(op.w||1)).map(p=>M(p[0],p[1],o1)));}else R.push(A.map(p=>M(p[0],p[1],o1)));
    for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n;F.push(polyFace([R[k][i],R[k][j],R[k+1][j],R[k+1][i]],h,rf));}F.push(polyFace(R[R.length-1],op.fc!=null?col(op.fc):h,rf));return add(F,c,op);};
  K.pan=(u0,u1,y0,y1,o0,o1,c,op)=>{if(u1-u0<.004||y1-y0<.004)return;op=op||{};return K.poly(wlRR(u0,u1,y0,y1,op.r||0,op.n==null?1:op.n),o0,o1,c,op);};
  K.disc=(u,y,r,o0,o1,c,n,op)=>K.poly(wlCi(u,y,r,n||12,op&&op.a),o0,o1,c,Object.assign({sm:1,b:Math.min(.012,r*.2)},op||{}));
  // 枠：外の輪郭 A と内の輪郭 I（同じ数）。oi＝内側のふちの高さ、ob＝内側の壁の底
  K.ring=(A,I,o0,o1,c,op)=>{op=op||{};const h=col(c),n=A.length,oi=op.oi==null?o1:op.oi,ob=op.ob==null?o0:op.ob,F=[];for(let i=0;i<n;i++){const j=(i+1)%n,a=A[i],b=A[j],p=I[i],q=I[j],m=[(a[0]+b[0]+p[0]+q[0])/4,(a[1]+b[1]+p[1]+q[1])/4],rf=M(m[0],m[1],Math.min(o0,ob)-.02+(Math.max(o1,oi)-Math.min(o0,ob))*.5);
      F.push(polyFace([M(...a,o0),M(...b,o0),M(...b,o1),M(...a,o1)],h,rf),polyFace([M(...a,o1),M(...b,o1),M(...q,oi),M(...p,oi)],h,M(m[0],m[1],-1)));if(oi-ob>.002)F.push(polyFace([M(...p,ob),M(...q,ob),M(...q,oi),M(...p,oi)],h,rf));}return add(F,c,op);};
  K.frame=(u0,u1,y0,y1,w,o0,o1,c,op)=>{op=op||{};const n=op.n==null?1:op.n,r=op.r||0;return K.ring(wlRR(u0,u1,y0,y1,r||.0001,Math.max(1,n)),wlRR(u0+w,u1-w,y0+w,y1-w,Math.max(.0001,r-w*(op.rk==null?.6:op.rk)),Math.max(1,n)),o0,o1,c,op);};
  K.ann=(u,y,r1,r0,o0,o1,c,n,op)=>K.ring(wlCi(u,y,r1,n||16),wlCi(u,y,r0,n||16),o0,o1,c,Object.assign({sm:1},op||{}));
  // 六角ボルト・丸い鋲（軽い）
  K.hex=(u,y,o,r,c)=>(r||.018)<.025?K.riv([[u,y]],o,(r||.018)*1.1,c||WLC.S,6):K.poly(wlCi(u,y,r||.018,6,.3),o-.004,o+(r||.018)*.75,c||WLC.S,{b:0});
  K.riv=(L,o,r,c,n)=>{n=n||5;r=r||.013;c=c==null?1.12:c;const h=col(c),F=[];for(const [u,y,q] of L){const O=q==null?o:q,V=wlCi(u,y,r,n,.3).map(p=>M(p[0],p[1],O-.001)),t=M(u,y,O+r*.7),rf=M(u,y,O-.03);for(let i=0;i<n;i++)F.push(polyFace([V[i],V[(i+1)%n],t],h,rf));}if(F.length)add(F,c);};
  // 遠目には同じに見える、いちばん軽い鋲（菱形の板1枚）
  K.dot=(L,o,r,c)=>{c=c==null?WLC.S:c;const h=col(c);add(L.map(([u,y])=>polyFace([[u,y-r],[u+r,y],[u,y+r],[u-r,y]].map(p=>M(p[0],p[1],o+.004)),h,M(u,y,o-.05))),c);};
  K.row=(u0,y0,u1,y1,o,st,r,c)=>{const l=Math.hypot(u1-u0,y1-y0),n=Math.max(1,Math.round(l/st));K.riv([...Array(n+1).keys()].map(i=>[u0+(u1-u0)*i/n,y0+(y1-y0)*i/n]),o,r,c);};
  // 管（折れ目がなめらか）。A＝[u,y,o] の列
  K.tube=(A,r,c,n,op)=>{n=n||6;op=op||{};const h=col(c),R=[];let w=null;for(let i=0;i<A.length;i++){const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],d=norm([0,1,2].map(k=>b[k]-a[k]));if(!w)w=Math.abs(d[2])<.9?[0,0,1]:[0,1,0];const k=w[0]*d[0]+w[1]*d[1]+w[2]*d[2];w=norm([0,1,2].map(q=>w[q]-d[q]*k));const v=[d[1]*w[2]-d[2]*w[1],d[2]*w[0]-d[0]*w[2],d[0]*w[1]-d[1]*w[0]],q=typeof r==='function'?r(i/(A.length-1)):r;
      R.push([...Array(n).keys()].map(j=>{const t=(j+.5)/n*TAU;return M(...[0,1,2].map(e=>A[i][e]+(w[e]*Math.cos(t)+v[e]*Math.sin(t))*q));}));}
    const F=[],C=R.map(mid);for(let i=0;i<R.length-1;i++){const m=mid([C[i],C[i+1]]);for(let j=0;j<n;j++)F.push(polyFace([R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]],h,m));}
    if(!op.nc){const e=R.length-1,x=(a,b)=>[0,1,2].map(k=>a[k]*2-b[k]);F.push(polyFace(R[e],h,C[e-1]));if(op.nc!==0)F.push(polyFace(R[0],h,C[1]));}return add(F,c,Object.assign({sm:n>4?1:0},op));};
  // 横へ押し出す断面 [o,y]（ふくらんだ形だけ）
  K.pr=(P,u0,u1,c,op)=>{const h=col(c),A=P.map(p=>M(u0,p[1],p[0])),E=P.map(p=>M(u1,p[1],p[0])),rf=mid(A.concat(E)),F=[];for(let i=0;i<P.length;i++){const j=(i+1)%P.length;F.push(polyFace([A[i],A[j],E[j],E[i]],h,rf));}F.push(polyFace(A,h,rf),polyFace(E,h,rf));return add(F,c,op);};
  // 縦に押し出す断面 [u,o]
  K.pv=(P,y0,y1,c,op)=>{const h=col(c),A=P.map(p=>M(p[0],y0,p[1])),E=P.map(p=>M(p[0],y1,p[1])),rf=mid(A.concat(E)),F=[];for(let i=0;i<P.length;i++){const j=(i+1)%P.length;F.push(polyFace([A[i],A[j],E[j],E[i]],h,rf));}F.push(polyFace(A,h,rf),polyFace(E,h,rf));return add(F,c,op);};
  // 縦の軸の回転体（缶・びん）。P＝[[半径,高さ],…]
  K.lathe=(u,o,P,c,n,op)=>{n=n||12;const h=col(c),F=[],R=P.map(p=>wlCi(0,0,Math.max(p[0],.0005),n).map(q=>M(u+q[0],p[1],o+q[1])));for(let i=0;i<P.length-1;i++){const rf=M(u,(P[i][1]+P[i+1][1])/2+(P[i][0]-P[i+1][0])*-.5,o);for(let j=0;j<n;j++)F.push(polyFace([R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]],h,rf));}return add(F,c,Object.assign({sm:1},op||{}));};
  /* ---- よく使う金具 ---- */
  // 溶接の筋（三角の細い棒）
  K.weld=(u0,y0,u1,y1,o,c)=>{const l=Math.hypot(u1-u0,y1-y0)||1,a=-(y1-y0)/l*.009,b=(u1-u0)/l*.009,h=col(c==null?.8:c),V=(u,y)=>[M(u-a,y-b,o-.002),M(u,y,o+.009),M(u+a,y+b,o-.002)],P=V(u0,y0),Q=V(u1,y1),rf=M((u0+u1)/2,(y0+y1)/2,o-.02);add([polyFace([P[0],P[1],Q[1],Q[0]],h,rf),polyFace([P[1],P[2],Q[2],Q[1]],h,rf)],c==null?.8:c);};
  K.grip=(u,y,l,o,v,c,h)=>{const a=l/2,H=h||.05,P=v?[[u,y-a,o-.006],[u,y-a*.8,o+H],[u,y+a*.8,o+H],[u,y+a,o-.006]]:[[u-a,y,o-.006],[u-a*.8,y,o+H],[u+a*.8,y,o+H],[u+a,y,o-.006]];K.tube(P,.011,c||WLC.G,5);};
  // ちょうつがい：縦の筒と、左右の羽
  K.hinge=(u,y,o,s,h,l,c)=>{h=h||.07;l=l||.1;K.tube([[u,y-h,o+.018],[u,y+h,o+.018]],.02,c||WLC.G,7);K.pan(Math.min(u,u+s*l),Math.max(u,u+s*l),y-h*.75,y+h*.75,o-.004,o+.014,c||WLC.G,{b:.004});K.riv([[u+s*l*.5,y-h*.4],[u+s*l*.5,y+h*.4]],o+.014,.011,WLC.S);};
  // つり上げの輪
  K.eye=(u,y,o,c)=>{K.pan(u-.05,u+.05,y-.02,y+.02,o-.004,o+.012,c||WLC.G,{b:.004});K.tube(wlBend([[u-.034,y,o+.006],[u-.034,y+.012,o+.06],[u+.034,y+.012,o+.06],[u+.034,y,o+.006]],.03,2),.01,c||WLC.G,5);};
  // 灯り：筒・ふち・光る面
  K.lamp=(u,y,o,r,c,op)=>{op=op||{};const d=op.d||r*.8,n=op.n||12;K.disc(u,y,r,o-.01,o+d*.8,op.c||WLC.X,n,{b:0});K.ann(u,y,r*1.12,r*.84,o+d*.7,o+d,op.rc||WLC.S,n,{ob:o+d*.75});K.disc(u,y,r*.86,o+d*.7,o+d*.92,c||WLC.LT,n,{em:1,glow:op.g==null?.35:op.g,b:r*.15});};
  // ガラスと、斜めの映り込み2本
  K.glass=(u0,u1,y0,y1,o,op)=>{op=op||{};K.pan(u0,u1,y0,y1,o-.02,o,op.c||WLC.GL,{r:op.r||0,n:op.n==null?1:op.n,b:0,win:true});const w=u1-u0,h=y1-y0,k=Math.min(w,h*.9)*.42,x=u0+w*.14,q=(a,b)=>{const s=h*.09,V=[[x+a,y0+s],[x+b,y0+s],[x+b+k,y1-s],[x+a+k,y1-s]].filter(p=>p[0]<u1+1e-6);if(V.length===4)add([polyFace(V.map(p=>M(p[0],p[1],o+.002)),op.h||WLC.HL,M(x,y0,o-1))],'x');};if(op.h!==0&&w>.12&&h>.1){q(0,k*.34);q(k*.5,k*.62);}};
  // 羽板（よろい戸）：斜めの板を n 枚
  K.lou=(u0,u1,y0,y1,n,o,d,c)=>{for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,h=(y1-y0)/n;K.pr([[o,a+h*.45],[o+d,a+h*.02],[o+d,a+h*.16],[o,a+h*.95]],u0,u1,c);}};
  // 箱（前の角を丸く、上のふた・留め具・取っ手・帯の溝つき）
  K.crate=(u0,u1,y0,y1,o0,o1,c,op)=>{op=op||{};const h=y1-y0,l=op.l==null?Math.min(.12,h*.22):op.l,w=u1-u0;K.B=c;K.pan(u0+.008,u1-.008,y0,y1-l,o0,o1-.012,1,{r:.03,b:.012});K.pan(u0,u1,y1-l,y1,o0,o1,1.12,{r:.025,b:.014});
    const n=Math.max(2,Math.round(w/.13));for(let i=0;i<n;i++){const u=u0+w*(i+.5)/n;K.pan(u-w/n*.22,u+w/n*.22,y0+.04,y1-l-.05,o1-.014,o1-.002,.9,{b:.006});}
    for(const u of w>.3?[u0+w*.2,u1-w*.2]:[(u0+u1)/2]){K.pan(u-.022,u+.022,y1-l-.045,y1-l+.035,o1-.012,o1+.014,WLC.S,{b:.005});}if(w>.3)K.grip((u0+u1)/2,y1-l*.5,Math.min(.14,w*.4),o1,0,WLC.X,.035);};
  return K;}
// 辺 g の面の道具。off＝辺から面までの距離、T＝厚みの倍率
function wlEdge(out,g,off,B,T){const L=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1])||1,ux=(g.b[0]-g.a[0])/L,uz=(g.b[1]-g.a[1])/L,[nx,,nz]=g.n;T=T||1;const K=wlKit(out,(u,y,o)=>[g.a[0]+ux*u+nx*(off+o*T),y,g.a[1]+uz*u+nz*(off+o*T)],B);K.W=L;return K;}
// 塗り替えない部品（nd）は、外壁の配色・模様から外す
{const _r=recolorArmor;recolorArmor=function(parts,sk,ori){return _r(parts.filter(p=>!p.nd),sk,ori);};}
