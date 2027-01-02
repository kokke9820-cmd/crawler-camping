'use strict';
/* ==== 戦闘試験の4つの戦場：遺跡・家・岩・橋・水の形（作者の了承 2026-12-31。配置は下書きの地図のとおり） ====
   形を作るときに、当たる形（LND.C）も一緒に入れる。見える形と当たる形がずれないようにするため
   場所は真ん中から m、高さは試験場の基準から m。描く前に、試験場の角を基準にした場所へずらす（影も js/arena.js と同じ形で落ちる）
   街の家は js/house.js の仕組みで描く（同じ形をまとめて描くので軽い）。街並みの形は js/arena-town.js */
const lnR=s=>()=>(s=Math.imul(s^s>>>15,1|s),s=s+Math.imul(s^s>>>7,61|s)^s,((s^s>>>14)>>>0)/4294967296);
const LNC={w:['#cfc6b2','#bdb39e','#ddd5c3'],dk:'#3a332b',md:'#8f846f',gl:'#5fb0a6'};
function lndForm(k){const K=LND.K=rkKit(900+LNK.indexOf(k));K.sync=true;const g=(u,v)=>lndAt(LND.T.h,u,v),lo=(u,v,l,w,a)=>{let m=1e9;const c=Math.cos(a||0),s=Math.sin(a||0);for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]])m=Math.min(m,g(u+p*l*c-q*w*s,v+p*l*s+q*w*c));return m;};
  const hit=(u,v,a,l,w,H,y,rk,o)=>LND.C.push(lndBox(u,v,a,l,w,H,y,rk,o)),X={K,g,lo,hit};LND.P=[];LND.W=[];
  // 面の素材：11＝白い遺構、3＝日干しれんが（js/game.js の ruinMat・wallMat）
  X.mat=(pm,fn)=>{const n=K.F.length;fn();for(let i=n;i<K.F.length;i++)if(!K.F[i].pm)K.F[i].pm=pm;};
  // 岩：荒野と同じ岩の形。大きさは、できた形から測る
  X.rock=(u,v,r,h,q,b,st,a)=>{const x=TC.loc.x0+ARE.c+u,z=TC.loc.z0+ARE.c+v,y0=lo(u,v,r*.7,r*.7);/* 地面をはっきり低い所に合わせ、浮かせない */const F=rkStone({x,z,r,h,s:q,rot:a,b,st:st||'boulder',big:false,ore:null},TC.loc.hb+y0-r*.12,0),A=[],B=[],Y=[],c=Math.cos(a),s=Math.sin(a),pc=(L,k)=>{L.sort((a,b)=>a-b);return L[Math.min(L.length-1,L.length*k|0)];};
    for(const f of F){f.v=f.v.map(p=>[p[0]-TC.loc.x0-ARE.c,p[1]-TC.loc.hb,p[2]-TC.loc.z0-ARE.c]);for(const p of f.v){const e=p[1]-y0;Y.push(e);if(e>Math.min(1.2,h*.25)){const i=p[0]-u,j=p[2]-v;A.push(i*c+j*s);B.push(j*c-i*s);}}if(f.fc)f.fc=[f.fc[0]-TC.loc.x0-ARE.c,f.fc[1]-TC.loc.hb,f.fc[2]-TC.loc.z0-ARE.c];K.F.push(f);}
    if(!A.length)return;const H=Math.max(1.2,pc(Y,.985)),a0=pc(A,.03),a1=pc(A,.97),b0=pc(B,.03),b1=pc(B,.97),m=(a0+a1)/2,n=(b0+b1)/2;hit(u+m*c-n*s,v+m*s+n*c,a,Math.max(.8,(a1-a0)/2),Math.max(.8,(b1-b0)/2),H,y0,1);};
  LNF[k](X);LND.F=K.F;LND.K=null;}
function lndMesh(){const F=LND.F||[];LND.F=null;for(const f of F){/* 同じ点の並びを2つの面が使っていても、1回だけずらす */f.v=f.v.map(p=>[p[0]+ARE.c,p[1],p[2]+ARE.c]);if(f.fc)f.fc=[f.fc[0]+ARE.c,f.fc[1],f.fc[2]+ARE.c];}const L=[];for(let i=0;i<F.length;i+=4000)L.push(partOf(F.slice(i,i+4000)));return fillMesh(mkMesh(),L,{});}
function lndDraw(WM){if(LND.W&&LND.W.length){if(!LND.wat)LND.wat=fillMesh(mkMesh(),LND.W,{});rvWaterDraw([LND.wat],WM);}}
{const _f=lndDrop;lndDrop=function(){HSX.c=null;LND.F=null;LND.W=[];return _f.apply(this,arguments);};}
/* ---------- 壁 ---------- 点の列にそった、上の欠けた厚い壁。hf(t)＝高さ、th＝厚さ */
function lnWall(X,P,hf,th,o){const{K,g,hit}=X,n=P.length-1,R=K.R;o=o||{};let pv=null;for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,p=P[i],y0=Math.min(g(p[0]-nx*th/2,p[1]-nz*th/2),g(p[0]+nx*th/2,p[1]+nz*th/2)),h=y0+hf(i/n,i),q=(s,y)=>[p[0]+nx*s*th/2,y,p[1]+nz*s*th/2];const e={p,h,y0,q};
    if(pv){const A=pv,m=[(A.p[0]+p[0])/2,(A.y0+y0)/2+2,(A.p[1]+p[1])/2],c=RKmul(o.c?K.pick(o.c):K.pick(LNC.w),.94+R()*.1),T=Math.min(A.h,h);
      // 段ごとに少し引っこめ、横の溝を見せる
      const S=o.st||6,N=Math.max(1,Math.round((T-Math.min(A.y0,y0))/S));for(const s of[1,-1]){K.face([A.q(s*1.12,A.y0-3),e.q(s*1.12,y0-3),e.q(s*1.12,y0+1.4),A.q(s*1.12,A.y0+1.4)],RKmul(c,.86),m);K.face([A.q(s*1.12,A.y0+1.4),e.q(s*1.12,y0+1.4),e.q(s,y0+1.4),A.q(s,A.y0+1.4)],c,[m[0],-99,m[2]]);
        K.face([A.q(s,A.y0-1),e.q(s,y0-1),e.q(s,h),A.q(s,A.h)],c,m);
        for(let j=1;j<N;j++){const f=j/N,ya=A.y0+(T-A.y0)*f,yb=y0+(T-y0)*f;K.face([A.q(s*1.02,ya),e.q(s*1.02,yb),e.q(s*1.02,yb+.38),A.q(s*1.02,ya+.38)],RKmul(c,.5),m);}
        if(o.win!==0&&i%2&&T-y0>7&&R()<.7){const r=(a,b)=>[A.q(s*1.03,0)[0]*(1-a)+e.q(s*1.03,0)[0]*a,b,A.q(s*1.03,0)[2]*(1-a)+e.q(s*1.03,0)[2]*a],y=y0+3+R()*Math.max(0,T-y0-7),w=.1+R()*.12;K.face([r(.5-w,y),r(.5+w,y),r(.5+w,y+3),r(.5-w,y+3)],LNC.dk,m);}}
      K.face([A.q(1,A.h),e.q(1,h),e.q(-1,h),A.q(-1,A.h)],RKmul(c,1.12),[m[0],-99,m[2]]);
      if(R()<.35){/* 折れた上から出た鉄の筋 */const z=A.q((R()-.5)*1.4,A.h);K.bar([z[0],A.h-.6,z[2]],[z[0]+(R()-.5)*2,A.h+1.4+R()*2,z[2]+(R()-.5)*2],.28,.28,'#6a4a38');}
      const dx=p[0]-A.p[0],dz=p[1]-A.p[1];hit(m[0],m[2],Math.atan2(dz,dx),Math.hypot(dx,dz)/2+.3,th/2*1.08,(A.h+h)/2-Math.min(A.y0,y0),Math.min(A.y0,y0),0);}
    if(!i||i===n){const o2=i?pv.p:P[1];K.face([q(1,y0-3),q(1,h),q(-1,h),q(-1,y0-3)],RKmul(LNC.w[1],.9),[o2[0],h/2,o2[1]]);}pv=e;}}
const lnArc=(r,a,b,s,cx,cy)=>{const n=Math.max(3,Math.round(r*Math.abs(b-a)/s));return Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[(cx||0)+Math.cos(t)*r,(cy||0)+Math.sin(t)*r];});};
/* ---------- 倒れた塔 ---------- 横たわった12角の筒。a＝向き、L＝長さ、r＝太さ */
function lnFallen(X,u,v,a,L,r){const{K,g,hit}=X,R=K.R,c=Math.cos(a),s=Math.sin(a),N=Math.round(L/5.5),n=12,yb=Math.min(g(u-c*L/2,v-s*L/2),g(u+c*L/2,v+s*L/2),g(u,v)),y0=yb+r*.32,P=(d,t,k,lf)=>{const q=r*(k||1),e=d*L-L/2;return[u+c*e-s*Math.cos(t)*q,y0+Math.sin(t)*q+(lf||0)+(d-.5)*3,v+s*e+c*Math.cos(t)*q];},m=[u,y0,v];
  const gone=(i,j)=>i>=N-2&&rkn(i*3.1,j*1.7,5)>.42||i===0&&rkn(j*2.3,1,8)>.6;
  for(let i=0;i<N;i++)for(let j=0;j<n;j++){const t0=j/n*6.283,t1=(j+1)/n*6.283,d0=i/N,d1=(i+1)/N;if(Math.sin((t0+t1)/2)<-.75)continue;const c0=RKmul(K.pick(LNC.w),.93+R()*.1);if(gone(i,j)){K.face([P(d0,t0,.82),P(d1,t0,.82),P(d1,t1,.82),P(d0,t1,.82)],RKmul(LNC.dk,.9+R()*.4),m);continue;}
    K.face([P(d0,t0),P(d1,t0),P(d1,t1),P(d0,t1)],c0,m);K.face([P(d0,t0,.84),P(d1,t0,.84),P(d1,t1,.84),P(d0,t1,.84)],LNC.dk,[P(d0,t0,3)[0],P(d0,t0,3)[1],P(d0,t0,3)[2]]);
    if(i%2===0)K.face([P(d0+.002,t0,1.03),P(d0+.024,t0,1.03),P(d0+.024,t1,1.03),P(d0+.002,t1,1.03)],LNC.md,m);if(R()<.18){const b=t0+.12;K.face([P(d0+.03,b,1.012),P(d0+.05,b,1.012),P(d0+.05,b+.26,1.012),P(d0+.03,b+.26,1.012)],LNC.dk,m);}}
  for(const j of[2,3,4])K.bar(P(.02,j/n*6.283,1.05),P(.98-(j%2)*.1,j/n*6.283,1.05),1.4,1,RKmul(LNC.w[1],.9));for(let i=0;i<9;i++){const d=(R()-.5)*1.1+.5,sd=R()<.5?1:-1,x=P(d,sd>0?0:Math.PI,1.25+R()*.4);K.chunk([x[0],g(x[0],x[2])+.8,x[2]],1.4+R()*2.2,.5,K.pick(LNC.w));}
  hit(u,v,a,L/2,r,r*1.3,yb,0);hit(u,v,a,L/2,r*.55,r*1.32+1,yb,0);}
/* ---------- 4つの場所 ---------- */
const LNF={
ruin(X){const{K,g,lo,hit}=X,R=K.R;X.mat(11,()=>{
  for(const[a,b]of[[.25,.95],[1.35,1.75],[2.35,3.05],[3.4,4.1],[4.5,4.85],[5.4,6.1]]){const s=a*9;lnWall(X,lnArc(118,a,b,4.6),(t,i)=>(9+13*Math.sin(Math.min(1,t*1.1+.12)*2.6))*(.75+.5*rkn(i*.8,s,3))+2,8,{});}
  // 折れた塔：外の筒・控え・段のある縦穴
  {const N=36,G=g(0,0),ht=i=>{const a=i/N*6.283;return G+38+20*Math.sin(a*1+.7)+13*(rkn(Math.cos(a)*3+5,Math.sin(a)*3+5,17)-.5)*2+6*(rkn(i*1.7,2,4)-.5);},P=(r,i,y)=>[Math.cos(i/N*6.283)*r,y,Math.sin(i/N*6.283)*r],m=[0,G+20,0];
    for(let i=0;i<N;i++){const h0=ht(i),h1=ht((i+1)%N),c=RKmul(K.pick(LNC.w),.94+R()*.1),b=Math.min(h0,h1);K.face([P(44,i,G-4),P(44,i+1,G-4),P(43,i+1,h1),P(43,i,h0)],c,m);K.face([P(33,i,G+2),P(33,i+1,G+2),P(34,i+1,h1),P(34,i,h0)],RKmul(c,.72),P(80,i,G+20));K.face([P(43,i,h0),P(43,i+1,h1),P(34,i+1,h1),P(34,i,h0)],RKmul(c,1.12),[0,-99,0]);
      for(let y=G+7;y<b-2;y+=7){const q=r=>[P(r,i,y),P(r,i+1,y),P(r,i+1,y+.6),P(r,i,y+.6)];K.face(q(44.15),RKmul(c,.48),m);if(i%3===1&&R()<.6){const w=P(44.2,i+.35,0),e=P(44.2,i+.65,0);K.face([[w[0],y+2,w[2]],[e[0],y+2,e[2]],[e[0],y+5,e[2]],[w[0],y+5,w[2]]],LNC.dk,m);}}
      for(const[y,r]of[[G+30,25],[G+18,22],[G+7,24]])if(y<b-3&&(i*7+y|0)%5){K.face([P(33.5,i,y),P(33.5,i+1,y),P(r,i+1,y-1),P(r,i,y-1)],RKmul(LNC.md,.9),[0,-99,0]);K.face([P(r,i,y-1),P(r,i+1,y-1),P(r,i+1,y-2.4),P(r,i,y-2.4)],RKmul(LNC.md,.6),P(80,i,y));}
      if(R()<.5){const w=P(38.5,i+R(),0);K.bar([w[0],h0-1,w[2]],[w[0]+(R()-.5)*3,h0+2+R()*3,w[2]+(R()-.5)*3],.35,.35,'#6a4a38');}}
    K.face(Array.from({length:N},(_,i)=>P(33.5,i,G+3)),'#2a241e',[0,-99,0]);
    for(let i=0;i<12;i++){const a=i/12*6.283,h=(ht(i*3)-G)*(.5+.32*R()),c=LNC.w[i%3];for(const[f,l,w]of[[.55,12,15],[.8,10.5,13],[1,8.5,11]]){K.ub(Math.cos(a)*44,Math.sin(a)*44,a,l,w,G-4,G+h*f,RKmul(c,.92+f*.08));}K.ub(Math.cos(a)*50.1,Math.sin(a)*50.1,a,.5,2.4,G+1,G+h*.5,LNC.dk);hit(Math.cos(a)*44,Math.sin(a)*44,a,6,7.5,h*.9,G,0);}
    for(let i=0;i<6;i++){const a=i*Math.PI/6+Math.PI/12;hit(0,0,a,42.5,11.5,Math.min(ht(i*3+1),ht(i*3+19))-G-2,G,0);}}
  lnFallen(X,-178,-62,.42,118,17);lnFallen(X,178,66,.55,104,17);
  const Q=lnR(4),col=(x,y,i,H)=>{const y0=lo(x,y,6,6),c=LNC.w[i%3];K.ub(x,y,0,14,14,y0-3,y0+1.6,RKmul(c,.86));K.ub(x,y,0,11,11,y0+1.6,y0+H-3.2,c);for(const s of[-1,1]){K.ub(x+s*5.2,y,0,1.6,7,y0+1.6,y0+H-3.2,RKmul(c,1.05));K.ub(x,y+s*5.2,0,7,1.6,y0+1.6,y0+H-3.2,RKmul(c,1.05));for(let q=6;q<H-7;q+=6.5){K.ub(x+s*6.02,y,0,.1,3,y0+q,y0+q+3.2,LNC.dk);K.ub(x,y+s*6.02,0,3,.1,y0+q,y0+q+3.2,LNC.dk);}}
    if(i%2){K.ub(x,y,0,13.6,13.6,y0+H-3.2,y0+H,RKmul(c,.95));K.ub(x,y,0,12,12,y0+H,y0+H+1,RKmul(c,1.08));}else{for(let q=0;q<4;q++)K.ub(x+(q%2?2.6:-2.6),y+(q>1?2.6:-2.6),0,5.2,5.2,y0+H-3.4,y0+H-2+R()*5,RKmul(c,.9+R()*.15));}hit(x,y,0,6.4,6.4,H,y0,0);};
  for(const[sx,sy]of[[-1,-1],[1,1]])for(let k=0;k<2;k++)for(let i=0;i<6;i++){const x=sx*(-20-i*32+100),y=sy*(190+k*42)+Q()*4;if(Q()<.18){const a=.5+Q(),y0=lo(x,y+6,13,4.5,a);K.ub(x,y+6,a,26,9,y0-2,y0+6.6,LNC.w[2]);for(const s of[-9,-2,6])K.ub(x+Math.cos(a)*s,y+6+Math.sin(a)*s,a,.8,9.3,y0-1,y0+6.8,LNC.md);hit(x,y+6,a,13,4.5,6.6,y0,0);continue;}col(x,y,i+k,20+13*rkn(i*2.3,k+sx,7));}
  for(const[x,y,a]of[[195,-245,.3],[-195,245,3.44]]){const P=lnArc(48,a,a+4.2,5.2,x,y);lnWall(X,P,t=>3.5+15*Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.86)),1.2),9,{c:['#d8d0be','#cfc6b2'],win:0,st:9});for(let i=0;i+1<P.length;i++){const q=(p,r)=>{const l=Math.hypot(p[0]-x,p[1]-y);return[x+(p[0]-x)*(l+r)/l,y+(p[1]-y)*(l+r)/l];};for(const r of[4.62,-4.62]){const A=q(P[i],r),B=q(P[i+1],r),ya=g(...A)+3,yb=g(...B)+3;K.face([[A[0],ya,A[1]],[B[0],yb,B[1]],[B[0],yb+.8,B[1]],[A[0],ya+.8,A[1]]],LNC.gl,r>0?[x,ya,y]:[A[0]*2-x,ya,A[1]*2-y]);}}}
  // 建物の土台：実線の所だけ、低い壁が残る
  for(const[x,y,w,h]of[[-205,-215,66,46],[205,215,66,46],[215,-60,40,60],[-215,60,40,60]]){const C=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],on=w*.62,T=on+13;let d=0;for(let e=0;e<4;e++){const A=C[e],B=C[(e+1)%4],L=Math.hypot(B[0]-A[0],B[1]-A[1]);for(let s=0;s<L;){const f=(d+s)%T,go=f<on,l=Math.min(L-s,go?on-f:T-f);if(go&&l>4){const n=Math.max(1,Math.round(l/5)),P=Array.from({length:n+1},(_,i)=>{const t=(s+l*i/n)/L;return[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];}),z=x+e*7+s;lnWall(X,P,(t,i)=>3+5.5*rkn(i*1.3,z,6),6,{win:0,st:3});}s+=l+.001;}d+=L;}}
  for(let i=0;i<46;i++){const x=(Q()-.5)*520,y=(Q()-.5)*600;if(Math.hypot(x,y)<130||[[195,-245],[-195,245]].some(q=>Math.hypot(x-q[0],y-q[1])<66))continue;const r=3+Q()*5,y0=lo(x,y,r*.6,r*.6),a=rkn(i,3,2)*6.28;K.obj(()=>{K.ub(0,0,0,r*1.5,r*1.05,-r*.5,r*.62,K.pick(LNC.w));K.ub(r*.15,0,0,r*.95,r*1.08,r*.05,r*.2,LNC.md);K.ub(-r*.3,r*.1,.3,r*.8,r*.7,r*.5,r*1.02,K.pick(LNC.w));},x,y0+r*.12,y,a,(R()-.5)*.35,(R()-.5)*.35);for(let q=0;q<3;q++){const b=R()*6.28,e=r*(.9+R()*.5);K.chunk([x+Math.cos(b)*e,g(x+Math.cos(b)*e,y+Math.sin(b)*e)+.3,y+Math.sin(b)*e],r*.22,.6,K.pick(LNC.w));}hit(x,y,a,r*.78,r*.58,r*.95,y0,0);}
  });},
mt(X){const Z=LNDD.mt,R=lnR(9);for(let i=0;i<54;i++){const Q=i%2?Z.L:Z.Q,p=Q[4+(R()*(Q.length-8)|0)],a=R()*6.28,d=16+R()*13;if(Math.abs(p[1])>330)continue;const r=4+R()*7,q=rkn(i*1.3,2,7);X.rock(p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d*.7,r,r*(.8+q*.6),q,'rock',q>.8?'hoodoo':q>.5?'slab':'boulder',q*20);}},
river(X){const{K,g,hit}=X,Z=LNDD.river,R=lnR(31),R0=K.R;for(let i=0;i<150;i++){const x=(R()-.5)*530,y=(R()-.5)*760,d=Z.dv(x,y);if(d<58||Math.abs(x)<17&&Math.abs(y)<330||Z.RT.some(q=>lnD(x,y,q)<30)||Z.K.some(t=>Math.hypot((x-t[0])/t[2],(y-t[1])/t[3])<1.15)||Math.abs(y)>330&&Math.abs(x)<130)continue;if(Z.FD.some(f=>Math.abs(x-f[0])<34&&d<120))continue;const n=d<150?2:1;for(let k=0;k<n;k++){const a=x+(R()-.5)*22,b=y+(R()-.5)*18,r=5+R()*(d<170?9:6),q=rkn(i*1.7,k+4,7);X.rock(a,b,r,r*(.75+q*.55),q,'rock',q>.84?'hoodoo':q>.5?'slab':'boulder',q*20);}}
  for(const[a,b]of Z.FD)for(let i=0;i<12;i++){const x=a+(R()-.5)*92+(R()<.5?-26:26),y=b+(R()-.5)*70,r=2.5+R()*2.5,q=rkn(i,a,6);if(Math.abs(x-a)<13)continue;/* 渡る真ん中は空けておく */X.rock(x,y,r,r*(.7+q*.3),q,'crack','boulder',q*20);}
  // 橋：鉄の主桁・床の板・石の橋脚・低い手すり
  const y=Z.by,hw=11,L=59;for(let i=-Math.floor(L/2);i<Math.floor(L/2);i++){const v=i*2+1;K.ub(0,v,0,hw*2-.6,1.9,y-.55,y-.02,RKmul(K.pick(['#9a7c5c','#8c6f52','#a68766']),.92+R0()*.14));}
  for(const s of[-1,1]){K.ub(s*(hw+.5),0,0,1.5,L*2,y-3.4,y+.5,'#5c5148');K.ub(s*(hw+.5),0,0,2.2,L*2,y+.5,y+.8,'#6d6156');K.ub(s*(hw+.5),0,0,2.2,L*2,y-3.7,y-3.4,'#6d6156');K.ub(s*4,0,0,1,L*2,y-2.4,y-.6,'#4a4139');for(let v=-L+2;v<L;v+=5){K.ub(s*(hw+1.35),v,0,.35,.6,y-3.4,y+.5,'#463d35');K.ub(s*(hw+.5),v,0,.5,.5,y+.8,y+1.9,'#6d6156');}K.ub(s*(hw+.5),0,0,.4,L*2,y+1.75,y+2,'#7a5a48');for(const v of[-L,L]){K.ub(s*(hw+1.2),v-Math.sign(v)*2,0,4,5,g(s*(hw+1.2),v)-4,y+3.4,'#a5947a');K.ub(s*(hw+1.2),v-Math.sign(v)*2,0,4.8,5.8,y+3.4,y+4,'#b8a78c');hit(s*(hw+1.6),v-Math.sign(v)*2,0,1.7,2.6,4,y,0);}hit(s*(hw+.75),0,Math.PI/2,L-4,.7,2,y,0);}
  for(const v of[-30,30]){for(const s of[-1,1]){K.ub(s*9,v,0,8,9.6,-14,y-3.7,'#93866f');K.ub(s*9,v,0,9.2,10.8,y-5.2,y-3.7,'#a5987f');K.ub(s*9,v,0,9.4,11.2,-14,-3,'#7d715d');}K.ub(0,v,0,12,5,y-6,y-3.7,'#8a7d67');}
  for(let v=-L+4;v<L-4;v+=9)for(const s of[1,-1])K.bar([-hw,y-3,v],[hw,y-3,v+(s>0?9:0)],.4,.4,'#4a4139');
  // 水面：川の線にそった帯。浅さは、本当の川底から決める
  const V=lnP([[-420,110],[-300,70],[-210,48],[-120,6],[-40,-14],[40,14],[120,-6],[210,-48],[300,-70],[420,-110]],14).filter(p=>Math.abs(p[0])<372),wy=Z.water,OF=[-1,-.8,-.55,-.28,0,.28,.55,.8,1],T=[];let S=0;const N=V.map((p,i)=>{const a=V[Math.max(0,i-1)],b=V[Math.min(V.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(i)S+=Math.hypot(p[0]-a[0],p[1]-a[1]);let f=0;for(const[x,z]of Z.FD)f=Math.max(f,1-lnS(34,80,Math.hypot(p[0]-x,(p[1]-z)*.55)));return{x:p[0],z:p[1],tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l,L:S,hw:Z.wt(p[0])+9+f*14,f};});
  const PT=(i,o)=>{const p=N[i],x=p.x-p.tz*o*p.hw,z=p.z+p.tx*o*p.hw,dp=wy-g(x,z),X2=TC.loc.x0+ARE.c,Z2=TC.loc.z0+ARE.c;return[x+X2,wy+TC.loc.hb,z+Z2,p.tx*.02,1,p.tz*.02,clamp(1-dp/3.2,0,1),p.hw/40,0,.49-.035*p.f,p.L+100,.24+o*.08];};
  for(let i=0;i+1<N.length;i++)for(let j=0;j+1<OF.length;j++){const a=PT(i,OF[j]),c=PT(i,OF[j+1]),d=PT(i+1,OF[j+1]),e=PT(i+1,OF[j]);T.push(a,d,c,a,e,d);}
  const c0=[TC.loc.x0+ARE.c,wy+TC.loc.hb,TC.loc.z0+ARE.c];LND.W=[{faces:[{n:[0,1,0],c:[90,130,130],s:1,fc:c0,rv:T,v:[]}],cx:c0[0],cy:c0[1],cz:c0[2]}];}};
