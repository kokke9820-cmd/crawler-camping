'use strict';
/* ==== 正面・バンパー・後部の作り直し（作者の指示 2026-12-22「初期に作った車両の正面モデルとバンパー、後部パーツを講評して徹底的にディティールアップして作り直して。」） ====
   このファイルは描く道具。形は ends-bumper.js（バンパー36）・ends-rear.js（後部18）・ends-cab.js（正面操縦席20）。
   cycle.js のすぐ後、start.js の前に読む（起動の組み立てで使うため）。
   部品の名前と保存データ（CFG.nose・CFG.rear・cf）は今までと同じ。ENX に無い名前は前の形（ENDSC）で描く。
   座標：b＝外へ、y＝高さ（車台の底 0.5・甲板 1.55。操縦席は床 0〜天井 2.4）、z＝横（真ん中が0）。w＝幅の半分。
   幅が広くなっても細部は伸びず、数が増える */
const ENX={N:{},R:{},C:{}};
const ENC={X:'#232426',G:'#4a4d50',G2:'#63676a',S:'#a4a8aa',Y:'#c8961e',R:'#a8321e',W:'#d8d4c6',RB:'#1b1b1a',GL:'#24414e',AM:'#f0a030',LT:'#fff2c4',RD:'#e03a22',RU:'#7a4a2c'};
const enSY=f=>{f(-1);f(1);};
// 角を丸める（2次の曲線。r＝丸みの大きさ、数か、角ごとの関数）
function enRnd(A,r,n,all){if(!r)return A;n=n||3;const O=[];for(let i=0;i<A.length;i++){const p=A[i],a=A[(i+A.length-1)%A.length],b=A[(i+1)%A.length],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),R=Math.min(p[2]!=null?p[2]:r,la*.45,lb*.45);if(R<.004){for(let k=0;k<(all?n+1:1);k++)O.push([p[0],p[1]]);continue;}
    const s=[p[0]+(a[0]-p[0])/la*R,p[1]+(a[1]-p[1])/la*R],e=[p[0]+(b[0]-p[0])/lb*R,p[1]+(b[1]-p[1])/lb*R];for(let k=0;k<=n;k++){const t=k/n,q=1-t;O.push([q*q*s[0]+2*q*t*p[0]+t*t*e[0],q*q*s[1]+2*q*t*p[1]+t*t*e[1]]);}}return O;}
const enArea=A=>{let s=0;for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];s+=a[0]*b[1]-b[0]*a[1];}return s/2;};
// 内へ寄せた輪郭（端の面取り用）
function enIn(A,d){const s=Math.sign(enArea(A))||1,n=A.length;return A.map((p,i)=>{const a=A[(i+n-1)%n],b=A[(i+1)%n],e=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/l*s,(v[0]-u[0])/l*s];},x=e(a,p),y=e(p,b),m=[x[0]+y[0],x[1]+y[1]],l=Math.hypot(...m)||1,k=d/Math.max(.5,(m[0]*x[0]+m[1]*x[1])/l);return p[2]!=null?[p[0]+m[0]/l*k,p[1]+m[1]/l*k,p[2]*.6]:[p[0]+m[0]/l*k,p[1]+m[1]/l*k];});}
// 凹みのある輪郭のふたを三角に分ける
function enEar(A){const s=Math.sign(enArea(A))||1,I=A.map((_,i)=>i),T=[],cr=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*s;let g=0;while(I.length>3&&g++<400){let ok=false;for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],c=I[(i+1)%I.length];if(cr(A[a],A[b],A[c])<=1e-9)continue;if(I.some(q=>q!==a&&q!==b&&q!==c&&cr(A[a],A[b],A[q])>1e-9&&cr(A[b],A[c],A[q])>1e-9&&cr(A[c],A[a],A[q])>1e-9))continue;T.push([a,b,c]);I.splice(i,1);ok=true;break;}if(!ok){I.splice(0,1);}}if(I.length===3)T.push([I[0],I[1],I[2]]);return T;}
function enKit(P,T,lim){const K=cyKit(P,T),{X,G,G2,S,Y,LT,AM,RD,GL}=ENC;
  // 車体の厚みで全体の大きさが変わるとき、管や灯りの太さも同じ倍率にする（しないと、すき間ができる）
  {const o=T([0,0,0]),x=T([1,0,0]),q=Math.hypot(x[0]-o[0],x[1]-o[1],x[2]-o[2]);if(Math.abs(q-1)>.004){const lw=K.loftW;K.tube=(p,e,r,c,n)=>{P.push(cyTube(T(p),T(e),r*q,c,n||8));};K.glow=(p,e,r,c,n)=>{P.push(cyGlow(cyTube(T(p),T(e),r*q,c,n||16)));};K.loftW=(A,r,c,n)=>lw.call(K,A,typeof r==='function'?u=>r(u)*q:r*q,c,n);}}
  const sub=f=>enKit(P,p=>T(f(p)));K.sub=sub;K.T=T;
  // 面の上で描く道具を返す。その中では x＝面から外へ、y＝面に沿って上へ、z＝横
  K.face=(b0,y0,b1,y1)=>{const L=Math.hypot(b1-b0,y1-y0),u=[(b1-b0)/L,(y1-y0)/L],F=sub(p=>[b0+u[0]*p[1]+u[1]*p[0],y0+u[1]*p[1]-u[0]*p[0],p[2]]);F.L=L;return F;};
  // 横の面（s＝±1）：x＝外へ、y＝上へ、z＝前へ
  K.side=(s,z)=>sub(p=>[p[2],p[1],s*(z+p[0])]);
  // 上の面：x＝上へ、y＝前へ、z＝横
  K.up=y=>sub(p=>[p[1],y+p[0],p[2]]);
  // 平面の中で曲がった面（V字など）：真ん中 (b0,z0) から (b1,z1) へ向く縦の面。x＝外へ、y＝上へ、z＝線に沿って
  K.wall=(b0,z0,b1,z1)=>{const L=Math.hypot(b1-b0,z1-z0),u=[(b1-b0)/L,(z1-z0)/L],n=u[1]>=0?[u[1],-u[0]]:[-u[1],u[0]],F=sub(p=>[b0+u[0]*p[2]+n[0]*p[0],p[1],z0+u[1]*p[2]+n[1]*p[0]]);F.L=L;return F;};
  // 横へ並ぶ輪郭をつなぐ。R＝[[z,輪郭],…]。c＝色か、辺ごとの色の関数
  K.loftZ=(R,c)=>{const f=[],C=typeof c==='function'?c:()=>c;for(let i=0;i<R.length-1;i++){const [za,A]=R[i],[zb,B]=R[i+1],s=Math.sign(enArea(A))||1,sz=Math.sign(zb-za)||1;for(let k=0;k<A.length;k++){const j=(k+1)%A.length,v=[[...A[k],za],[...A[j],za],[...B[j],zb],[...B[k],zb]],l=Math.hypot(A[j][0]-A[k][0],A[j][1]-A[k][1]);if(l<1e-5&&Math.hypot(B[j][0]-B[k][0],B[j][1]-B[k][1])<1e-5)continue;
        const Q=l<1e-5?B:A,lq=Math.hypot(Q[j][0]-Q[k][0],Q[j][1]-Q[k][1]),n=[(Q[j][1]-Q[k][1])/lq*s,-(Q[j][0]-Q[k][0])/lq*s,0],e=[B[k][0]-A[k][0],B[k][1]-A[k][1],zb-za],t=[(Q[j][0]-Q[k][0])/lq,(Q[j][1]-Q[k][1])/lq,0];let N=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];if(N[0]*n[0]+N[1]*n[1]<0)N=N.map(q=>-q);const ln=Math.hypot(...N)||1,m=[0,1,2].map(q=>(v[0][q]+v[1][q]+v[2][q]+v[3][q])/4-N[q]/ln*.05);
        const q=v.map(T),flat=Math.abs(A[k][0]-B[k][0])+Math.abs(A[k][1]-B[k][1])+Math.abs(A[j][0]-B[j][0])+Math.abs(A[j][1]-B[j][1])<1e-6;if(flat)f.push(polyFace(q,C(k,i),T(m)));else f.push(polyFace([q[0],q[1],q[2]],C(k,i),T(m)),polyFace([q[0],q[2],q[3]],C(k,i),T(m)));}}
    const e=R.length-1,cap=(i,o)=>{const [z,A]=R[i],zi=z+(R[o][0]-z>0?.05:-.05);for(const t of enEar(A)){const v=t.map(k=>[...A[k],z]),m=[0,1].map(q=>(v[0][q]+v[1][q]+v[2][q])/3);f.push(polyFace(v.map(T),C(-1,i),T([m[0],m[1],zi])));}};cap(0,1);cap(e,e-1);const p=partOf(f);P.push(p);return p;};
  // 横から見た輪郭を横へ押し出す（角を丸め、両はしを面取り）
  K.prof=(A,z0,z1,c,r,bv)=>{const A0=A;A=enRnd(A,r||0,3,1);bv=bv==null?.03:bv;if(z1<z0){const t=z0;z0=z1;z1=t;}bv=Math.min(bv,(z1-z0)*.3);if(!bv)return K.loftZ([[z0,A],[z1,A]],c);const I=enRnd(enIn(A0,bv),(r||0)*.6,3,1);return K.loftZ([[z0,I],[z0+bv,A],[z1-bv,A],[z1,I]],c);};
  // 上から見た形で前へふくらむ体：輪郭を横の位置ごとに変える
  K.bowl=(f,w,n,c)=>{const R=[];for(let i=0;i<=n;i++){const t=-1+2*i/n;R.push([t*w,f(t)]);}return K.loftZ(R,c);};
  /* ---- 面の上の部品（x＝外へ） ---- */
  const rect=(x,y0,y1,z0,z1,k)=>[[x,y0+k,z0],[x,y0,z0+k],[x,y0,z1-k],[x,y0+k,z1],[x,y1-k,z1],[x,y1,z1-k],[x,y1,z0+k],[x,y1-k,z0]];
  K.panel=(y0,y1,z0,z1,t,c,bv,k,x0)=>{x0=x0||0;bv=bv==null?Math.min(.015,t*.6):bv;k=k==null?.03:k;const q=Math.min(k,Math.abs(y1-y0)*.3,Math.abs(z1-z0)*.3);if(y1-y0<.005||z1-z0<.005)return;return K.rings([rect(x0-.012,y0,y1,z0,z1,q),rect(x0+t-bv,y0,y1,z0,z1,q),rect(x0+t,y0+bv,y1-bv,z0+bv,z1-bv,q)],c);};
  K.nut=(y,z,x,r,c)=>{K.tube([(x||0)-.012,y,z],[(x||0)+(r||.016)*.8,y,z],r||.016,c||G,6);};
  // ふちに沿うボルト
  K.bolts=(y0,y1,z0,z1,x,st,r,c)=>{const ny=Math.max(1,Math.round((y1-y0)/st)),nz=Math.max(1,Math.round((z1-z0)/st));for(let i=0;i<=nz;i++)for(const y of[y0,y1])K.nut(y,z0+(z1-z0)*i/nz,x,r,c);for(let i=1;i<ny;i++)for(const z of[z0,z1])K.nut(y0+(y1-y0)*i/ny,z,x,r,c);};
  K.rowZ=(y,z0,z1,x,st,r,c)=>{const n=Math.max(1,Math.round((z1-z0)/st));for(let i=0;i<=n;i++)K.nut(y,z0+(z1-z0)*i/n,x,r,c);};
  // 溶接の筋（小さなこぶの列）
  K.weld=(A,c)=>{const q=[];for(let i=0;i<A.length-1;i++){const L=Math.hypot(...[0,1,2].map(k=>A[i+1][k]-A[i][k])),n=Math.max(2,Math.min(24,Math.round(L/.07)));for(let j=0;j<n;j++)q.push([0,1,2].map(k=>A[i][k]+(A[i+1][k]-A[i][k])*j/n));}q.push(A[A.length-1]);K.loftW(q.map(T),t=>.009+.005*Math.abs(Math.sin(t*(q.length-1)*1.57)),c||G,5);};
  // 羽板の格子（暗い奥・枠・斜めの羽）。o.v＝縦に並べる
  K.grille=(y0,y1,z0,z1,n,c,o)=>{o=o||{};const d=o.d||.05,fr=o.f||.045;K.panel(y0,y1,z0,z1,.006,'#0e0f10',.002,.01);const V=o.v;for(let i=0;i<n;i++){const t=(i+.5)/n;if(V){const z=z0+(z1-z0)*t,h=(z1-z0)/n*.3;K.rings([[[0,y0,z-h],[d*.6,y0,z-h*.6],[d,y0,z],[d*.6,y0,z+h*.6],[0,y0,z+h]],[[0,y1,z-h],[d*.6,y1,z-h*.6],[d,y1,z],[d*.6,y1,z+h*.6],[0,y1,z+h]]],c);}
      else{const y=y0+(y1-y0)*t,h=(y1-y0)/n;K.rings([z0,z1].map(z=>[[0,y+h*.42,z],[.006,y+h*.5,z],[d,y-h*.12,z],[d,y-h*.26,z],[0,y+h*.2,z]]),c);}}
    if(!o.nf){const F=o.fc||c;K.panel(y0-fr,y0,z0-fr,z1+fr,d+.012,F,.01,.012);K.panel(y1,y1+fr,z0-fr,z1+fr,d+.012,F,.01,.012);K.panel(y0,y1,z0-fr,z0,d+.012,F,.01,.005);K.panel(y0,y1,z1,z1+fr,d+.012,F,.01,.005);K.bolts(y0-fr/2,y1+fr/2,z0-fr/2,z1+fr/2,d+.01,.3,.011,o.bc);}
    const m=o.m==null?Math.floor((V?y1-y0:z1-z0)/.7):o.m;for(let i=1;i<=m;i++){const t=i/(m+1);if(V)K.panel(y0+(y1-y0)*t-.012,y0+(y1-y0)*t+.012,z0,z1,d+.006,c,.004,.004);else K.panel(y0,y1,z0+(z1-z0)*t-.016,z0+(z1-z0)*t+.016,d+.006,c,.004,.004);}};
  // 金網
  K.net=(y0,y1,z0,z1,st,c,x,r)=>{x=x||.03;r=r||.007;const ny=Math.max(1,Math.round((y1-y0)/st)),nz=Math.max(1,Math.round((z1-z0)/st));for(let i=0;i<=ny;i++)K.tube([x,y0+(y1-y0)*i/ny,z0],[x,y0+(y1-y0)*i/ny,z1],i%ny?r:r*2,c,4);for(let i=0;i<=nz;i++)K.tube([x+r,y0,z0+(z1-z0)*i/nz],[x+r,y1,z0+(z1-z0)*i/nz],i%nz?r:r*2,c,4);};
  // 丸い灯り：筒・縁の環・反射鏡・レンズの筋。g＝灯りの色
  K.lampR=(y,z,r,d,g,c)=>{d=d||r*.7;c=c||S;K.tube([-.02,y,z],[d*.6,y,z],r*.82,X,18);K.tube([d*.45,y,z],[d,y,z],r,X,22);K.tube([d-.006,y,z],[d+.012,y,z],r*1.07,c,22);K.glow([d+.01,y,z],[d+.018,y,z],r*.88,g||LT,20);K.tube([d+.016,y,z],[d+.021,y,z],r*.24,'#cfc6a0',10);for(const k of[-.42,.42]){const h=r*.86*Math.sqrt(1-k*k);K.tube([d+.018,y-h,z+r*k],[d+.018,y+h,z+r*k],r*.02,'#b8b090',4);}};
  // 四角い灯り
  K.lampQ=(y0,y1,z0,z1,g,o)=>{o=o||{};const d=o.d||.05,b=Math.min(.018,(y1-y0)*.18,(z1-z0)*.18);K.panel(y0-b,y1+b,z0-b,z1+b,d,o.c||X,.012,b);cyGlow(K.panel(y0,y1,z0,z1,.012,g||LT,.006,b,d));const n=o.n==null?Math.min(3,Math.floor((z1-z0)/.09)):o.n;for(let i=1;i<=n;i++){const z=z0+(z1-z0)*i/(n+1);K.tube([d+.013,y0,z],[d+.013,y1,z],.004,'#8a8470',4);}};
  // 灯りの組：装甲の箱・ひさし・丸い灯り n 個・方向指示の橙・格子のガード。s＝外側の向き
  K.pod=(y,z,n,r,c,o)=>{o=o||{};const hw=r*1.25*n+(o.am===0?.03:.07),d=o.d||.12,s=o.s||1;K.panel(y-r*1.35,y+r*1.35,z-hw,z+hw,d,c,.025,.04);for(let i=0;i<n;i++)K.sub(p=>[p[0]+d-.01,p[1],p[2]]).lampR(y,z+(i-(n-1)/2)*r*2.45-(o.am===0?0:s*.045),r,r*.4,o.g);if(o.am!==0)K.sub(p=>[p[0]+d-.01,p[1],p[2]]).lampQ(y-r*.8,y+r*.8,Math.min(z+s*(hw-.075),z+s*(hw-.03)),Math.max(z+s*(hw-.075),z+s*(hw-.03)),AM,{d:.02,n:0});
    if(o.hood!==0)K.rings([z-hw-.01,z+hw+.01].map(q=>[[-.01,y+r*1.55,q],[-.01,y+r*1.3,q],[d+r*1.1,y+r*1.12,q],[d+r*1.15,y+r*1.2,q]]),c);
    if(o.cage!==0){const e=d+r*.75,q=r*1.2;for(let i=0;i<=n*2;i++){const zz=z-hw+.02+(hw*2-.04)*i/(n*2);K.path([[d-.03,y-q,zz],[e,y-q*.85,zz],[e,y+q*.75,zz],[d-.02,y+q*.95,zz]],.009,X,5,2);}for(const yy of[-.4,.35])K.tube([e,y+r*yy,z-hw+.02],[e,y+r*yy,z+hw-.02],.009,X,5);}
    K.bolts(y-r*1.2,y+r*1.2,z-hw+.02,z+hw-.02,d,9,.01);};
  // 点検ふた：縁・ちょうつがい・取っ手・ボルト
  K.hatch=(y0,y1,z0,z1,c,o)=>{o=o||{};const t=o.t||.03;K.panel(y0-.018,y1+.018,z0-.018,z1+.018,.008,X,.003,.04);K.panel(y0,y1,z0,z1,t,c,.01,.035);const H=z1-z0,V=y1-y0;for(const q of[.2,.8]){const z=z0+H*q;K.tube([t*.7,y1+.004,z-.045],[t*.7,y1+.004,z+.045],.016,G,8);K.panel(y1-.06,y1,z-.03,z+.03,t+.008,G,.004,.01);K.nut(y1-.035,z,t+.006,.009);}
    if(V>.16)K.handle(y0+V*.3,(z0+z1)/2,Math.min(.16,H*.5),t);K.bolts(y0+.025,y1-.025,z0+.025,z1-.025,t,.24,.009,o.bc);};
  // 取っ手（横向き。v＝縦向き）
  K.handle=(y,z,l,x,v,c)=>{x=x||0;const a=l/2,Q=v?[[x-.01,y-a,z],[x+.05,y-a*.85,z],[x+.05,y+a*.85,z],[x-.01,y+a,z]]:[[x-.01,y,z-a],[x+.05,y,z-a*.85],[x+.05,y,z+a*.85],[x-.01,y,z+a]];K.path(Q,.011,c||X,6,2);for(const q of[Q[0],Q[3]])K.tube([x-.006,q[1],q[2]],[x+.01,q[1],q[2]],.022,c||X,8);};
  // 警告の縞
  K.stripe=(y0,y1,z0,z1,n,x,t)=>{x=x||0;t=t||.012;K.panel(y0,y1,z0,z1,t,Y,.003,.004,x);const W=(z1-z0)/n,h=(y1-y0)*.55;for(let i=0;i<n;i++){const a=z0+W*(i+.1),f=z=>Math.max(z0+.004,Math.min(z1-.004,z)),X0=x+t+.002;P.push(partOf([polyFace([[X0,y0+.003,f(a)],[X0,y0+.003,f(a+W*.5)],[X0,y1-.003,f(a+W*.5+h)],[X0,y1-.003,f(a+h)]].map(T),X,T([x-.1,(y0+y1)/2,a]))]));}};
  // けん引の環（台・耳2枚・ピン・U字の環）
  K.shackle=(y,z,k,c)=>{k=k||1;K.panel(y-.1*k,y+.1*k,z-.1*k,z+.1*k,.03,c||G,.01,.03);K.bolts(y-.075*k,y+.075*k,z-.075*k,z+.075*k,.03,1,.013*k);for(const q of[-1,1])K.prof([[.0,y-.055*k],[.13*k,y-.045*k,.05*k],[.13*k,y+.045*k,.05*k],[0,y+.055*k]],z+q*.05*k-.014*k,z+q*.05*k+.014*k,c||G,.03*k,.005);
    K.tube([.09*k,y,z-.09*k],[.09*k,y,z+.09*k],.02*k,S,8);K.tube([.09*k,y,z-.1*k],[.09*k,y,z-.08*k],.03*k,ENC.R,8);K.path([[.09*k,y,z-.035*k],[.13*k,y-.09*k,z-.055*k],[.13*k,y-.17*k,z-.035*k],[.13*k,y-.195*k,z],[.13*k,y-.17*k,z+.035*k],[.13*k,y-.09*k,z+.055*k],[.09*k,y,z+.035*k]],.018*k,S,7,2);};
  // フック
  K.hook=(y,z,k,c)=>{k=k||1;K.panel(y-.07*k,y+.09*k,z-.07*k,z+.07*k,.03,G,.008,.02);K.bolts(y-.045*k,y+.065*k,z-.045*k,z+.045*k,.03,1,.012*k);K.path([[.0,y+.03*k,z],[.09*k,y+.05*k,z],[.17*k,y+.0*k,z],[.15*k,y-.08*k,z],[.07*k,y-.09*k,z],[.045*k,y-.045*k,z]],q=>(.034-.014*q)*k,c||ENC.R,8,4);};
  // 窓：ゴムの縁・ガラス・映り込み
  K.win=(y0,y1,z0,z1,o)=>{o=o||{};const f=o.f||.04;K.panel(y0-f,y1+f,z0-f,z1+f,.03,o.c||X,.014,o.k==null?.05:o.k);K.panel(y0,y1,z0,z1,.012,o.g||GL,.004,o.k==null?.04:o.k*.8,.026);
    const H=y1-y0,V=z1-z0;if(V>.18&&H>.12){const a=z0+V*.12,b=Math.min(V*.2,.16);P.push(partOf([polyFace([[.0395,y0+H*.35,a],[.0395,y0+H*.35,a+b*.6],[.0395,y1-H*.08,a+b*1.3],[.0395,y1-H*.08,a+b*.7]].map(T),o.hl||'#5f8798',T([-.1,y0,a]))]));}};
  K.wiper=(y,z,l,a)=>{const e=[.055,y+Math.cos(a)*l,z+Math.sin(a)*l];K.tube([.0,y,z],[.06,y,z],.02,X,8);K.tube([.055,y,z],e,.008,X,5);const n=[-Math.sin(a),Math.cos(a)],h=l*.42,c=Math.cos(a)*.9+n[0]*.1,s=Math.sin(a);K.tube([.045,e[1]-h*Math.cos(a*.6),e[2]-h*Math.sin(a*.6)],[.045,e[1]+h*.35*Math.cos(a*.6),e[2]+h*.35*Math.sin(a*.6)],.011,ENC.RB,5);};
  // 油圧の筒：太い筒・銀の棒・両はしの環・管
  K.hyd=(p,q,r,c)=>{const at=t=>[0,1,2].map(i=>p[i]+(q[i]-p[i])*t);K.tube(at(.04),at(.58),r,c||G,12);K.tube(at(.05),at(.1),r*1.18,X,12);K.tube(at(.53),at(.6),r*1.2,X,12);K.tube(at(.58),at(.97),r*.52,'#d0d4d6',10);for(const e of[p,q])K.tube([e[0],e[1],e[2]-r*1.3],[e[0],e[1],e[2]+r*1.3],r*1.05,G2,10);K.path([at(.12),at(.2),at(.5)].map((v,i)=>[v[0],v[1]+r*(i===1?1.7:1.15),v[2]]),r*.22,X,5,3);};
  // 鎖
  K.chain=(A,k,c)=>{const L=[];let D=0;for(let i=0;i<A.length-1;i++)D+=Math.hypot(...[0,1,2].map(q=>A[i+1][q]-A[i][q]));const n=Math.max(1,Math.ceil(D/(.082*k)));const at=t=>{let d=t*D;for(let i=0;i<A.length-1;i++){const l=Math.hypot(...[0,1,2].map(q=>A[i+1][q]-A[i][q]));if(d<=l||i===A.length-2)return[0,1,2].map(q=>A[i][q]+(A[i+1][q]-A[i][q])*d/l);d-=l;}};
    for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n),d=norm([0,1,2].map(q=>b[q]-a[q])),u=norm(Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0]),v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],e=i%2?u:v,m=[0,1,2].map(q=>(a[q]+b[q])/2),h=.058*k,g=.026*k,W=[[-h,0],[-h*.7,g],[h*.7,g],[h,0],[h*.7,-g],[-h*.7,-g],[-h,0]].map(w=>[0,1,2].map(q=>m[q]+d[q]*w[0]+e[q]*w[1]));K.loftW(W.map(T),.0115*k,c||G,5);}};
  // たるんだワイヤー（両はしに輪）
  K.wire=(A,r,c)=>{K.path(A,r||.016,c||'#6a6e70',6,4);for(const p of[A[0],A[A.length-1]])K.tube([p[0]-.02,p[1],p[2]],[p[0]+.02,p[1],p[2]],(r||.016)*2.2,G,10);};
  // はしご：p＝下、q＝上、h＝幅の半分（z の向き）
  K.ladder=(p,q,h,n,c,r)=>{r=r||.018;for(const s of[-1,1])K.tube([p[0],p[1],p[2]+s*h],[q[0],q[1],q[2]+s*h],r,c||S,7);for(let i=0;i<n;i++){const t=(i+.5)/n,m=[0,1,2].map(k=>p[k]+(q[k]-p[k])*t);K.tube([m[0],m[1],m[2]-h],[m[0],m[1],m[2]+h],r*1.05,c||S,7);}};
  // 手すり：足元の点の列、高さ h
  K.rail=(A,h,c,o)=>{o=o||{};const r=o.r||.018;for(const p of A){K.tube(p,[p[0],p[1]+h,p[2]],r,c||S,7);K.tube([p[0],p[1]-.008,p[2]],[p[0],p[1]+.014,p[2]],r*2.1,X,8);}for(const k of(o.k||[1,.52])){for(let i=0;i<A.length-1;i++)K.tube([A[i][0],A[i][1]+h*k,A[i][2]],[A[i+1][0],A[i+1][1]+h*k,A[i+1][2]],k===1?r*1.1:r*.8,c||S,7);if(k===1)for(const p of A)K.tube([p[0],p[1]+h-r*1.1,p[2]],[p[0],p[1]+h+r*1.1,p[2]],r*1.1,c||S,7);}};
  // 滑り止めの板（上の面）：小さな山を散らす
  K.tread=(b0,b1,y,z0,z1,c,cb)=>{K.cbox(b0,y-.035,z0,b1,y,z1,.008,c);const nb=Math.max(1,Math.round((b1-b0)/.13)),nz=Math.min(26,Math.max(1,Math.round(Math.abs(z1-z0)/.17)));for(let i=0;i<nb;i++)for(let j=0;j<nz;j++){const b=b0+(b1-b0)*(i+.5)/nb,z=z0+(z1-z0)*(j+.5)/nz,s=(i+j)%2?1:-1;K.rings([[[b-.03,y-.004,z-s*.03-.008],[b-.03,y-.004,z-s*.03+.008],[b-.03,y+.008,z-s*.03]],[[b+.03,y-.004,z+s*.03-.008],[b+.03,y-.004,z+s*.03+.008],[b+.03,y+.008,z+s*.03]]],cb||shadeHex(c,1.18));}};
  // さびのたれ・はげ（面の上の薄い筋）
  K.rust=(y1,z,l,wd)=>{const w0=wd||.02;P.push(partOf([polyFace([[.0035,y1,z-w0],[.0035,y1,z+w0],[.0035,y1-l,z+w0*.3],[.0035,y1-l,z-w0*.2]].map(T),ENC.RU,T([-.1,y1,z]))]));};
  // ウインチ：台・太鼓・巻いた綱・歯車箱・ローラーの口
  K.winch=(y,z,hw,k)=>{k=k||1;const r=.1*k;K.cbox(-.0,y-r*1.6,z-hw-.05,.24*k,y-r*1.25,z+hw+.05,.01,G);for(const s of[-1,1]){K.tube([.12*k,y,z+s*(hw-.05)],[.12*k,y,z+s*hw],r*1.35,X,18);K.cbox(.0,y-r*1.4,z+s*hw-(s<0?.1:0),.24*k,y+r*1.1,z+s*hw+(s>0?.1:0),.025,s>0?ENC.G:ENC.G2);K.tube([.12*k,y,z+s*(hw+.09)],[.12*k,y,z+s*(hw+.125)],r*.5,S,10);}
    const n=Math.max(4,Math.round(hw*2/(.034*k)));for(let i=0;i<n;i++){const q=z-hw+.055+(hw*2-.11)*(i+.5)/n;K.tube([.12*k,y,q-.012*k],[.12*k,y,q+.012*k],r*(1+.03*(i%2)),i%2?'#5c6062':'#74787a',14);}};
  K.fairlead=(y,z,hw,k)=>{k=k||1;const h=.075*k;K.panel(y-h*1.7,y+h*1.7,z-hw-.06,z+hw+.06,.02,G,.006,.03);K.panel(y-h*.75,y+h*.75,z-hw+.02,z+hw-.02,.004,'#0c0d0e',.001,.01,.02);for(const q of[-1,1]){K.tube([.06*k,y+q*h,z-hw],[.06*k,y+q*h,z+hw],.026*k,S,10);K.tube([.075*k,y-h*1.2,z+q*hw],[.075*k,y+h*1.2,z+q*hw],.026*k,S,10);for(const p of[-1,1])K.tube([.0,y+q*h*1.45,z+p*hw],[.1*k,y+q*h*1.45,z+p*hw],.024*k,X,8);}};
  // 鏡：柱2本・裏の殻・ガラス。d＝横の向き
  K.mirror=(b,y,z,d,h,c)=>{h=h||.32;const e=z+d*.3;K.tube([b,y,z],[b+.06,y+.03,e],.014,X,6);K.tube([b,y+h*.8,z],[b+.06,y+h*.72,e],.014,X,6);K.cbox(b+.02,y-.08,e-.09,b+.085,y+h+.0,e+.09,.02,c||X);K.panel&&K.rings([[[b+.022,y-.05,e-.07],[b+.022,y+h-.03,e-.07],[b+.022,y+h-.03,e+.07],[b+.022,y-.05,e+.07]],[[b+.014,y-.045,e-.065],[b+.014,y+h-.035,e-.065],[b+.014,y+h-.035,e+.065],[b+.014,y-.045,e+.065]]],'#8fb4c4');};
  // 並べる：幅 a〜b を約 st ごとに n 等分して f(左, 右, 番号, 数)
  K.cells=(a,b,st,f)=>{const n=Math.max(1,Math.round((b-a)/st));for(let i=0;i<n;i++)f(a+(b-a)*i/n,a+(b-a)*(i+1)/n,i,n);};
  return K;}
// 色：車体の色から作る
const enCol=()=>{const c=shadeHex(CAB,.9);return{M:c,D:shadeHex(CAB,.72),L:shadeHex(CAB,1.05),E:shadeHex(CAB,.58)};};
// 前・後ろ（車台の高さ）
function enEnd(g,k,c){const f=ENX[g][k];if(!f)return false;const s=endsS(c.cl),dir=g==='N'?1:-1,lo=.5*s,kk=c.cl>=lo+.02?1:Math.max(.05,(c.cl-.02)/lo),zc=(c.z0+c.z1)/2;
  const K=enKit(c.base,p=>[c.x+dir*p[0]*s,p[1]<.5?c.cl-(.5-p[1])*s*kk:c.cl+(p[1]-.5)*s,zc+p[2]*s]);f(K,(c.z1-c.z0)/2/s,enCol());return true;}
// 窓のガラスは塗らない：ガラスの色の面だけを別の部品に分けて印（nt）を付ける
const ENGL=new Set(['#24414e','#2b4f60','#16222b','#3d7c8e','#5f8ea2','#5f8798','#3b5868','#8fb4c4','#3a7486','#9cd4e2','#a8dce8','#6b9cb0'].map(h=>hx(h).join()));
function enGlass(out,n0){for(let i=n0,e=out.length;i<e;i++){const p=out[i];if(!p.faces||p.em)continue;const A=p.faces.filter(f=>ENGL.has(String(f.c)));if(!A.length)continue;if(A.length===p.faces.length){p.nt=1;continue;}const q=Object.assign({},p,partOf(A));q.nt=1;const r=partOf(p.faces.filter(f=>!ENGL.has(String(f.c))));out[i]=Object.assign({},p,r);out.push(q);}}
for(const [g,X] of[['N',NOSEX],['R',REARX]])for(const k of Object.keys(g==='N'?ENDSL.N:ENDSL.R)){const old=X[k];X[k]=c=>{const st=g==='N'&&!c.wide?'slope':k;if(!ENX[g][st])return old(c);const n0=c.base.length;let ok=false;try{ok=enEnd(g,st,c);}catch(e){console.error(e);}if(!ok){c.base.length=n0;return old(c);}enGlass(c.base,n0);endsPost(g,c.base,n0);};}
// 正面操縦席
{const _c=cabfParts;cabfParts=function(it,out,W2,base,d){const st=it.cf!=null?it.cf:CFG.cabf,f=ENX.C[st];if(!f)return _c.apply(this,arguments);
  for(let a=0;a<d.w;a++){const t=l2g(it,a+0.5,0.5),n=l2g(it,a+0.5,-0.5);if(!isRoom(it.lv||0,Math.floor(t[0]),Math.floor(t[1]))||isRoom(it.lv||0,Math.floor(n[0]),Math.floor(n[1])))return;}
  const n0=out.length;try{f(enKit(out,p=>{const w=W2(d.w/2+p[2],-.1-p[0]);return[w[0],base+p[1],w[1]];}),d.w/2,enCol());}catch(e){console.error(e);out.length=n0;return _c.apply(this,arguments);}
  enGlass(out,n0);endsPost('C',out,n0,it.cpc||undefined);for(let q=n0;q<out.length;q++){out[q].item=it.id;out[q].cabf=1;}};}
// 部品の絵（ボタン）も新しい形で描く
{const _t=endsThumb;endsThumb=function(gk,st){const f=ENX[gk]&&ENX[gk][st];if(!f)return _t.apply(this,arguments);const key='ends3_'+gk+st;if(THUMB[key])return THUMB[key];const P=[];
  try{if(gk==='C'){P.push(boxPart(-.12,0,-1.05,0,CABH,1.05,CAB));f(enKit(P,p=>[p[0],p[1],p[2]]),1,enCol());}else{P.push(boxPart(-.5,.55,-1.5,0,1.5,1.5,CAB));f(enKit(P,p=>[p[0],p[1],p[2]]),1.5,enCol());}
    return THUMB[key]=thumbFromParts(P,0,.6,0);}catch(e){console.error(e);return null;}};}
