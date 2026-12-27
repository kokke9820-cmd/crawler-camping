/* ================= ドゥルガルの形（2026-12-28） =================
   配置は js/babel-plan.js、家は js/babel-house.js。作者の指示「塔をデザインを大きく変えずさらにディティールアップ」「盛り土は上に塔と同じ素材で覆う」「都市の入口になるところは切り通し」。
   決まり：塔・盛り土・切り通し・畑の囲いは、同じ石の色（BLC）・同じ素材（1 大きな切石）・同じ意匠（すその広がる控え壁、縦長のアーチ、石の帯と持ち送り、欠けた頂）で作る。
   塔の輪郭（BLT の高さと半径、22本の控え壁、2段のアーチ）は、絵 IMG_1272 から起こした前の形のまま。細かい物は面の上に足すだけにする */
const BLC=['#e2cda8','#d4bc94','#ecdab8','#c6ae88'],BLD='#2c2622',BLB='#e6d3b0';
const BLT=[[0,96],[9,85],[20,76],[34,69],[45,66],[46,61],[62,58],[80,56],[100,54],[120,50],[138,47],[150,46],[158,45.6]];
const blTR=h=>{let k=0;while(k+2<BLT.length&&BLT[k+1][0]<h)k++;const[a,r]=BLT[k],[b,s]=BLT[k+1],o=h<46?-2.2:-1.1;return r+(s-r)*clamp((h-a)/(b-a),0,1)+o;};
// 面の座標：[横, 高さ, 外へ] → 点。at を渡して、塔・盛り土・壁で同じ部品を使う
/* アーチのくぼみ：暗い奥、張り出した石の枠、持ち送りの台。w＝半分の幅。o＝{d 枠の張り出し, t 枠の太さ, mu 中の柱, sill} */
function blArch(T,X,s,y0,y1,w,o){const{f,mul,rr,pick}=T,n=o.n||8,rf=X(s,(y0+y1)/2,-3),A=[[-w,y0],[-w,y1-w]];for(let k=1;k<n;k++){const t=Math.PI*(1-k/n);A.push([Math.cos(t)*w,y1-w+Math.sin(t)*w]);}A.push([w,y1-w],[w,y0]);const P=(p,e)=>X(s+p[0],p[1],e),m=A.length,O=A.map(([x,y],i)=>{const cy=Math.max(y0,Math.min(y,y1-w)),dy=y-cy,l=Math.hypot(x,dy)||1;return[x+x/l*o.t,y+(y>y1-w?dy/l*o.t:0)];});
  wlm(0,()=>{for(let k=1;k+1<m;k++)f([P(A[0],.12),P(A[k],.12),P(A[k+1],.12)],o.dk||BLD,rf);});
  for(let k=0;k+1<m;k++){const seg=k===0||k===m-2?Math.max(1,Math.round((y1-w-y0)/(o.t*1.6))):1;for(let g=0;g<seg;g++){const L=(U,V,t)=>[U[0]+(V[0]-U[0])*t,U[1]+(V[1]-U[1])*t],a=L(A[k],A[k+1],g/seg),b=L(A[k],A[k+1],(g+1)/seg),c=L(O[k],O[k+1],(g+1)/seg),d=L(O[k],O[k+1],g/seg),q=o.d*(((g+k)%2)?1:.82),cc=mul(BLC[(k+g)%2?2:0],rr(.94,1.06));f([P(a,q),P(b,q),P(c,q),P(d,q)],cc,rf);f([P(a,.1),P(b,.1),P(b,q),P(a,q)],mul(cc,.72),P([(d[0]+c[0])/2,(d[1]+c[1])/2],q/2));if(o.d>.5)f([P(d,0),P(c,0),P(c,q),P(d,q)],mul(cc,.86),rf);}}
  if(o.sill){f([X(s-w-o.t*1.3,y0,o.d*1.5),X(s+w+o.t*1.3,y0,o.d*1.5),X(s+w+o.t*1.3,y0,0),X(s-w-o.t*1.3,y0,0)],mul(BLB,1.06),X(s,y0-9,0));f([X(s-w-o.t*1.3,y0-o.sill,o.d*1.5),X(s+w+o.t*1.3,y0-o.sill,o.d*1.5),X(s+w+o.t*1.3,y0,o.d*1.5),X(s-w-o.t*1.3,y0,o.d*1.5)],mul(BLB,.94),rf);}
  if(o.mu)for(const[u,a,b,v]of o.mu){/* 奥の柱と床：[横, 下, 上, 半分の幅] */f([X(s+u-v,a,.3),X(s+u+v,a,.3),X(s+u+v,b,.3),X(s+u-v,b,.3)],mul(BLC[1],.62),rf);}}
// 面から張り出す石：u0〜u1、y0〜y1、張り出し o
function blBlk(T,X,u0,u1,y0,y1,o,col,b){const{f,mul}=T,rf=X((u0+u1)/2,(y0+y1)/2,-1),c=mul(col,1);b=b||0;f([X(u0,y0,o),X(u1,y0,o),X(u1,y1,o),X(u0,y1,o)],c,rf);f([X(u0,y1,b),X(u1,y1,b),X(u1,y1,o),X(u0,y1,o)],mul(c,1.1),X((u0+u1)/2,y0-6,0));f([X(u0,y0,b),X(u1,y0,b),X(u1,y0,o),X(u0,y0,o)],mul(c,.6),X((u0+u1)/2,y1+6,0));for(const u of[u0,u1])f([X(u,y0,b),X(u,y0,o),X(u,y1,o),X(u,y1,b)],mul(c,.84),rf);}
function* blTower(H,T){const{f,Q,gh,rr,R,mul,box,bar,pick}=T,COL=BLC,g=gh(0,0),N=22,ba=i=>(i*4+2)/88*6.2832/* 控え壁の間 */,ra=i=>i*4/88*6.2832/* 控え壁 */,XA=(a,e)=>{const c=Math.cos(a),s=Math.sin(a);return(u,y,o)=>{const r=blTR(y)+(e||0)+o;return Q(c*r-s*u,s*r+c*u,g+y);};};
  // もとの形：すその支え壁→アーチの段→溝のある胴→崩れた頂
  picTower(H,T,0,0,{n:88,rp:4,lv:BLT,col:COL,win:.28,wh:4.6,wz:.5,wy:.95,rag:20,dish:6,sd:3,dig:9,rb:(i,k)=>{const r=i%4===0;return k<5?(r?6.5-k*.8:-2.2):r?3.2-.12*k:-1.1;}});yield;
  for(let i=0;i<N;i++){yield;const X=XA(ba(i)),fr=i===16/* 入口の正面 */;
    // すその大きなアーチ：奥に柱と床の残り
    blArch(T,X,0,fr?3:12,31,fr?3.4:2.9,{d:1.5,t:1.05,n:10,sill:fr?0:.8,mu:fr?[[0,15,28,.3],[0,14.4,15.2,3.2]]:[[0,12,28.5,.32],[0,18.4,19,2.8],[0,24.6,25.1,2.7]]});
    blArch(T,X,0,35,43.4,1.9,{d:.9,t:.7,sill:.6,mu:[[0,35,42.6,.22]]});
    for(const s of[-1,1])blArch(T,X,s*3.75,36,41.5,.62,{d:.5,t:.4,n:6,sill:.35});
    // 胴：上の2段のアーチ、その間の細い窓の組
    blArch(T,X,0,84,94,1.75,{d:.75,t:.6,sill:.5,mu:[[0,84,93,.2]]});blArch(T,X,0,124,133,1.75,{d:.75,t:.6,sill:.5,mu:[[0,124,132,.2]]});
    for(const[y,h,w]of[[50,7,.8],[60.5,6,.72],[69.5,6.4,.72],[100,6,.68],[109.5,5.6,.64],[138.5,5.4,.62]])for(const s of[-1,1])if(R()>.1)blArch(T,X,s*2.2,y,y+h,w,{d:.45,t:.42,n:6,sill:.34});
    // くぼんだ四角い飾りの列（アーチの上）
    for(const y of[78,96.6,117,134.8])for(const s of[-2.4,0,2.4])blBlk(T,X,s-.75,s+.75,y,y+1.5,.35,pick(COL));
    // 縦のひび・はがれた石
    if(R()<.7){const y=rr(54,120),u=rr(-3,3);let p=[u,y];for(let k=0;k<6;k++){const q=[p[0]+rr(-.7,.7),p[1]-rr(1.4,3)];wlm(0,()=>f([X(p[0]-.09,p[1],.1),X(p[0]+.12,p[1],.1),X(q[0]+.1,q[1],.1),X(q[0]-.08,q[1],.1)],'#5a4c3c',X(p[0],p[1],-3)));p=q;}}
    for(let k=0;k<9;k++){const y=rr(48,146),u=rr(-3.6,3.6),w=rr(.5,1.3);blBlk(T,X,u-w,u+w,y,y+rr(.6,1.2),rr(.12,.4),mul(pick(COL),rr(.86,1.08)));}
    // 控え壁：段のある水切り石と、上の細い尖り
    const Z=XA(ra(i),0),rb=y=>y<46?8.7-.8*Math.max(0,[0,9,20,34,45].filter(v=>v<=y).length-1)+.1:4;for(const[y,w]of[[8.5,2.2],[19.6,2],[33.6,1.8]]){const e=rb(y);blBlk(T,(u,v,o)=>Z(u,v,o),-w,w,y,y+1.3,e+.9,BLB,e-4);blBlk(T,Z,-w*.7,w*.7,y+1.3,y+2.3,e+.35,COL[2],e-4);}
    for(const y of[62,79,99,119,137]){blBlk(T,Z,-.95,.95,y,y+1.1,4.3,BLB,.5);}
    // 控え壁の間のすその石の台と、入口の並び
    if(!fr){blBlk(T,X,-4.4,4.4,-3,3.4,1.8,COL[1],-1);blBlk(T,X,-3.9,3.9,3.4,4.6,1.1,BLB,-1);for(const u of[-2.4,2.4])blArch(T,X,u,5.4,10.2,.8,{d:.6,t:.45,n:6});}}
  // 石の帯と、下に並ぶ持ち送り
  for(const[h,e]of[[46,61.4],[80,55.9],[120,50.2],[149,46.2]]){yield;picTube(T,[0,0,g+h],[0,0,g+h+2.4],[[0,e],[.3,e+.7],[.75,e+.7],[1,e]],66,{col:BLB});for(let i=0;i<132;i++){const a=i/132*6.2832,c=Math.cos(a),s=Math.sin(a),X=(u,y,o)=>Q(c*(e+o)-s*u,s*(e+o)+c*u,g+y);blBlk(T,X,-.42,.42,h-1.5,h+.2,.75,mul(pick(COL),rr(.92,1.06)),-1.6);}}
  // 棚（高さ46）の回廊：低い手すりと、所々抜けた石
  for(let i=0;i<110;i++){if(R()<.1)continue;const a=(i+.5)/110*6.2832,c=Math.cos(a),s=Math.sin(a),X=(u,y,o)=>Q(c*(65.6+o)-s*u,s*(65.6+o)+c*u,g+y),w=1.84;blBlk(T,X,-w,w,44,46.8+rr(0,.5),.5,mul(COL[i%3],rr(.95,1.05)),-.5);}yield;
  // 棚の上の小さな塔：帯・窓・欠けた頭
  for(let i=0;i<N;i++){yield;const a=ra(i)+.02,p=Math.cos(a)*65,q=Math.sin(a)*65,h=rr(57,62);picTower(H,T,p,q,{n:8,lv:[[30,3.5],[46,3.1],[46.1,3.5],[47.2,3.5],[47.3,2.9],[54,2.7],[54.1,3.1],[55,3.1],[55.1,2.4],[h,1.3]],col:COL,win:0,sd:i,dig:-28,rag:1.4});const cs=Math.cos(a),sn=Math.sin(a);for(const e of[-1.57,0,1.57]){const c=Math.cos(a+e),s=Math.sin(a+e),X=(u,y,o)=>Q(p+c*(2.75+o)-s*u,q+s*(2.75+o)+c*u,g+y);blArch(T,X,0,48.6,52.4,.5,{d:.4,t:.3,n:6});}}
  // 頂：がれき・内側に残る壁・折れた柱
  for(let i=0;i<90;i++){const a=rr(0,6.28),r=Math.sqrt(R())*46,h=g+147+10*(1-r/48);box(Math.cos(a)*r,Math.sin(a)*r,rr(0,3),rr(1.6,7),rr(1.4,5),h-6,h+rr(1,5.5),mul(pick(COL),rr(.85,1.12)));}yield;
  for(const[r,n,h0,h1]of[[33,20,154,167],[19,12,158,171]])for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832,k=.5+.5*Math.sin(a*2+r);if(k<.3)continue;const w=3.1416*r/n*.96,c=Math.cos(a),s=Math.sin(a),X=(u,y,o)=>Q(c*(r+o)-s*u,s*(r+o)+c*u,g+y),t=h0+(h1-h0)*k*rr(.75,1);blBlk(T,X,-w,w,140,t,1.2,mul(pick(COL),rr(.92,1.05)),-1.2);if(t-h0>4){blArch(T,(u,y,o)=>X(u,y,o+1.2),0,h0-2,t-1.8,w*.42,{d:.4,t:.5,n:6});blArch(T,(u,y,o)=>X(-u,y,-1.2-o),0,h0-2,t-1.8,w*.42,{d:.4,t:.5,n:6});}blBlk(T,X,-w*.5,w*.2,t,t+rr(.6,2),.9,pick(COL),-.9);}
  for(let i=0;i<11;i++){const a=i*.9,r=rr(18,40);wlm(0,()=>bar(Q(Math.cos(a)*r,Math.sin(a)*r,g+146),Q(Math.cos(a)*r+rr(-7,7),Math.sin(a)*r+rr(-7,7),g+rr(163,182)),rr(1,2),pick(['#a89478','#8c7a66','#c4b294'])));}
  // 欠けた縁に残る石の歯
  for(let i=0;i<88;i++){if(R()<.45)continue;const a=(i+.5)/88*6.2832,c=Math.cos(a),s=Math.sin(a),X=(u,y,o)=>Q(c*(44.4+o)-s*u,s*(44.4+o)+c*u,g+y);blBlk(T,X,-1.4,1.4,136,rr(150,161),1.1,mul(pick(COL),rr(.9,1.06)),-1.3);}yield;
  // すその岩がかった土台と、まわりの丸い塔。塔どうしの間に崩れた石
  for(let i=0;i<30;i++){const a=i/30*6.2832+rr(-.05,.05),r=rr(92,101),h=rr(9,28);if(Math.abs(Math.sin((a+1.571)/2))<.09)continue;const p=Math.cos(a)*r,q=Math.sin(a)*r,r0=rr(5,7.6),y=gh(p,q);picTower(H,T,p,q,{n:16,rp:2,rb:(j,k)=>j%2?0:.7-k*.09,lv:[[0,r0],[h*.42,r0*.8],[h*.43,r0*.9],[h*.48,r0*.9],[h*.49,r0*.74],[h*.88,r0*.66],[h*.89,r0*.76],[h,r0*.74]],col:COL,win:0,sd:i,rag:2.2});for(let j=0;j<4;j++){const b=a+(j-1.5)*.8,c=Math.cos(b),s=Math.sin(b),X=(u,v,o)=>Q(p+c*(r0*.74+o)-s*u,q+s*(r0*.74+o)+c*u,y+v);if(h>13)blArch(T,X,0,h*.55,h*.8,.6,{d:.75,t:.35,n:6});}}
  for(let i=0;i<150;i++){const a=rr(0,6.28),r=rr(92,107);if(Math.abs(Math.sin((a+1.571)/2))<.09)continue;const p=Math.cos(a)*r,q=Math.sin(a)*r,y=gh(p,q);box(p,q,rr(0,3),rr(.8,2.8),rr(.7,2),y-1,y+rr(.3,1.5),mul(pick(COL),rr(.82,1.08)));}
  // 正面の石段と、両わきの低い柱
  {const y=gh(0,-104),D=XA(-Math.PI/2);for(let k=0;k<12;k++)box(0,-(103.6-k*.95),0,11-k*.1,1.15+.01,y-2,y+(g+3-y)*(k+1)/12,mul(k%2?COL[1]:COL[0],rr(.97,1.04)));box(0,-89,0,10,8,g-3,g+3,COL[0]);for(const s of[-1,1]){picFrus(T,s*7.2,-97,0,2.6,13,2.2,12,y-3,g+4.4,COL[1]);picFrus(T,s*7.2,-104.5,0,3.4,3.4,2.4,2.4,y-3,y+8,COL[2]);box(s*7.2,-104.5,0,3,3,y+8,y+8.8,BLB);}}}
/* 盛り土：外の面は塔のすそと同じ控え壁とアーチ、頂は石敷き、内の面は石の段。地面の落ち込み（blG）を下に隠す */
const blGA=()=>Math.asin((BLZ.CW+4)/(blRL(BLG)-30));
function* blBank(H,T){const{f,Q,gh,rr,R,mul,pick,box}=T,E=BLZ.E,N=432/* 控え壁は6つごと */,ga=blGA(),A=i=>BLG+ga+(6.28318531-2*ga)*i/N,J=[];
  for(let i=0;i<=N;i++){const a=A(i),r=blRL(a),c=Math.cos(a),s=Math.sin(a),e=(o)=>[c*(r+o),s*(r+o)],m=e(-30),t=blPL(m[0],m[1])+BLZ.BH,b=Math.min(gh(...e(E[0]+1)),gh(...e(E[0]-3)),t-4)-3,n=e(E[3]);J.push({a,r,c,s,t,b,g:gh(...n)-1});if(i%60===0)yield;}
  const V=(j,o,y)=>Q(j.c*(j.r+o),j.s*(j.r+o),y),S=[0,.12,.26,.42,.58,.74,.88,1],OP=t=>E[0]+(E[1]-E[0])*Math.pow(t,.62)/* 塔のすそと同じ、下ほど広がる反り */,OO=t=>{let n=0;while(n<S.length-2&&S[n+1]<t)n++;const u=(t-S[n])/(S[n+1]-S[n]);return OP(S[n])+(OP(S[n+1])-OP(S[n]))*u;};
  const ST=5,W=J.map((j,i)=>i?0:0);for(let i=1;i<=N;i++)W[i]=W[i-1]+Math.hypot(J[i].c*J[i].r-J[i-1].c*J[i-1].r,J[i].s*J[i].r-J[i-1].s*J[i-1].r);
  for(let i=0;i<N;i++){if(i%8===0)yield;const j=J[i],k=J[i+1],rf=V(j,-34,(j.b+j.t)/2),up=V(j,-30,j.t-60),qd=(P,c)=>{WLU=[W[i],W[i+1],W[i+1],W[i]];f(P,c,rf);WLU=null;};
    for(let n=0;n+1<S.length;n++){const Y=(q,t)=>q.b+(q.t-q.b)*t;qd([V(j,OO(S[n]),Y(j,S[n])),V(k,OO(S[n]),Y(k,S[n])),V(k,OO(S[n+1]),Y(k,S[n+1])),V(j,OO(S[n+1]),Y(j,S[n+1]))],mul(pick(BLC),(.86+.14*S[n])*rr(.95,1.05)));}
    // 頂の石敷き
    for(let n=0;n<3;n++){const o=E[1]+(E[2]-E[1])*n/3,o1=E[1]+(E[2]-E[1])*(n+1)/3;f([V(j,o,j.t),V(k,o,k.t),V(k,o1,k.t),V(j,o1,j.t)],mul(n===1?'#d8c49e':'#e0cca6',rr(.94,1.05)),up);}
    // 内の石の段
    for(let n=0;n<ST;n++){const o=E[2]+(E[3]-E[2])*n/ST,o1=E[2]+(E[3]-E[2])*(n+1)/ST,y=q=>q.t-(q.t-q.g-1.2)*n/ST,y1=q=>n===ST-1?q.g:q.t-(q.t-q.g-1.2)*(n+1)/ST,rr1=V(j,-28,(j.t+j.g)/2);if(n)f([V(j,o,y(j)),V(k,o,y(k)),V(k,o1,y(k)),V(j,o1,y(j))],mul('#dcc8a2',rr(.94,1.05)),up);WLU=[W[i],W[i+1],W[i+1],W[i]];const oo=n?o1:o;f([V(j,oo,y(j)),V(k,oo,y(k)),V(k,oo,y1(k)),V(j,oo,y1(j))],mul(pick(BLC),rr(.86,.98)),rr1);WLU=null;if(!n)f([V(j,o,y1(j)),V(k,o,y1(k)),V(k,o1,y1(k)),V(j,o1,y1(j))],mul('#dcc8a2',rr(.94,1.05)),up);}
    // 帯と、頂の欠けた手すり
    const c=(j.c+k.c)/2,s=(j.s+k.s)/2,l=Math.hypot(c,s),C=c/l,D=s/l,r=(j.r+k.r)/2,w=(W[i+1]-W[i])/2+.03,tt=(j.t+k.t)/2,bb=(j.b+k.b)/2,dt=(k.t-j.t)/(2*w),tg=[k.c*k.r-j.c*j.r,k.s*k.r-j.s*j.r],tl=Math.hypot(...tg),ux=tg[0]/tl,uy=tg[1]/tl,nx=uy*(uy*C-ux*D>0?1:-1),ny=-ux*(uy*C-ux*D>0?1:-1),mx=(j.c*j.r+k.c*k.r)/2,my=(j.s*j.r+k.s*k.r)/2,ct=Math.abs(nx*C+ny*D)/* 赤い線が斜めの所では、中心へ向かう距離と面に直角の距離がずれる。そのぶんを直す */,X=()=>(u,y,o)=>{const e=OO(clamp((y-bb)/(tt-bb),0,1))*ct;return Q(mx+ux*u+nx*(e+o),my+uy*u+ny*(e+o),y+dt*u);};
    const Xs=X();blBlk(T,Xs,-w,w,tt-1.6,tt-.5,.7,BLB,-.4);if(i%2)blBlk(T,Xs,-.5,.5,tt-2.7,tt-1.6,.55,BLC[1],-.4);blBlk(T,Xs,-w,w,bb+(tt-bb)*.42,bb+(tt-bb)*.42+.8,.5,BLB,-.5);
    if(R()>.12)blBlk(T,Xs,-w*.98,w*.98,tt-.6,tt+(R()<.3?rr(1.6,2.3):rr(.7,1.3)),.12,mul(pick(BLC),rr(.95,1.06)),-1);
    const rb=i%6===0,H0=tt-bb;if(rb){/* 控え壁 */const h=H0*.9,st=[[0,3.9],[.3,3],[.3,2.4],[.62,1.9],[.62,1.35],[1,.8]],wd=1.45;for(let n=0;n+1<st.length;n++){const[a,o]=st[n],[b,o1]=st[n+1],y=bb+h*a,y1=bb+h*b,rq=Xs(0,(y+y1)/2,-3);f([Xs(-wd,y,o),Xs(wd,y,o),Xs(wd,y1,o1),Xs(-wd,y1,o1)],mul(b===a?BLB:pick(BLC),rr(.96,1.05)),b===a?Xs(0,y-9,0):rq);if(b>a)for(const u of[-wd,wd])f([Xs(u,y,-.6),Xs(u,y,o),Xs(u,y1,o1),Xs(u,y1,-.6)],mul(BLC[1],.86),rq);}f([Xs(-wd,bb+h,.8),Xs(wd,bb+h,.8),Xs(wd,bb+h+1,-.3),Xs(-wd,bb+h+1,-.3)],mul(BLB,1.06),Xs(0,bb,0));}
    const XA=(u,y,o)=>Xs(u,y,o+(o>0?.45:0));/* くぼんだ所でも、となりの面に隠れないように少し前へ */if(i%6===3&&H0>17){/* 控え壁の間の大きなアーチ */const y=Math.max(bb+4,gh(mx+nx*-9,my+ny*-9)+1.5),y1=bb+H0*.4;if(y1-y>6)blArch(T,XA,0,y,y1,2.7,{d:.9,t:.8,sill:.6});const y2=bb+H0*.5,y3=tt-3.4;if(y3-y2>4)for(const u of[-2.6,0,2.6])blArch(T,XA,u,y2,y3,.72,{d:.5,t:.42,n:6,sill:.34});}
    if(i%18===0&&i>6&&i<N-6){/* 頂の小塔：塔の棚の小塔と同じ形 */const p=mx-nx*27.6*ct,q=my-ny*27.6*ct,y=tt,h=rr(9,13);picTubeAt(T,p,q,y-3,[[0,2.9],[3,2.9],[3.1,3.2],[4,3.2],[4.1,2.6],[3+h*.75,2.4],[3+h*.76,2.8],[3+h*.84,2.8],[3+h*.85,2.1],[3+h,1.1]],8);for(let e=0;e<4;e++){const a=e*1.5708+.39+j.a,cc=Math.cos(a),ss=Math.sin(a);blArch(T,(u,v,o)=>Q(p+cc*(2.35+o)-ss*u,q+ss*(2.35+o)+cc*u,y+v),0,h*.25,h*.6,.5,{d:.4,t:.3,n:6});}}
    // 内の段へ上る石段
    if(i%36===18)for(let n=0;n<14;n++){const o=(E[3]-.6+(E[2]-E[3]+.4)*n/14)*ct,y=j.g+(j.t-j.g)*(n+1)/14,m=[mx+nx*(o+.5),my+ny*(o+.5)];box(m[0],m[1],Math.atan2(ny,nx),1.2,3.4,j.g-1,y,mul(n%2?BLC[0]:BLC[2],rr(.97,1.03)));}}}
// 地面を測らずに、高さを渡して立てる八角の小塔
function picTubeAt(T,p,q,y,L,n){const h=L[L.length-1][0];picTube(T,[p,q,y],[p,q,y+h],L.map(([a,r],i)=>[a/h,r,BLC[i%3]]),n,{fl:1});}
/* 切り通し：道の両わきの石の壁。外のはしに、段の塔を小さくした形の塔を1本ずつ。門のアーチや扉は付けない（切り通しなので空が抜ける） */
function* blCut(H,T){const{f,Q,gh,rr,R,mul,pick,box}=T,E=BLZ.E,R0=blRL(BLG),W=BLZ.CW,q0=-(R0-6),q1=-(R0-49),L=q1-q0,n=20;
  for(const s of[-1,1]){yield;const top=q=>{const e=-q-R0,t=blPL(0,q)+BLZ.BH+.9;return e>E[1]?t:e>E[2]?t:t-(t-blPL(0,q)-2.4)*clamp((E[2]-e)/(E[3]-E[2])*-1,0,1);},X=(u,y,o)=>Q(s*(W-o),(q0+q1)/2+u,y);
    for(let i=0;i<n;i++){const a=q0+L*i/n,b=q0+L*(i+1)/n,ya=gh(s*W,a)-3,yb=gh(s*W,b)-3,ta=top(a),tb=top(b),rf=Q(s*(W+3),(a+b)/2,ta-3),m=6,P=(q,y,y1,t,o)=>Q(s*(W+o*1+.9*t),q,y+(y1-y)*t);for(let k=0;k<m;k++)f([P(a,ya,ta,k/m,0),P(b,yb,tb,k/m,0),P(b,yb,tb,(k+1)/m,0),P(a,ya,ta,(k+1)/m,0)],mul(pick(BLC),(.86+.02*k)*rr(.95,1.05)),rf);
      f([Q(s*(W+.9),a,ta),Q(s*(W+.9),b,tb),Q(s*(W+6),b,tb),Q(s*(W+6),a,ta)],mul('#e0cca6',rr(.95,1.05)),Q(s*W,a,ta-60));f([Q(s*(W+6),a,ta),Q(s*(W+6),b,tb),Q(s*(W+6),b,yb-2),Q(s*(W+6),a,ya-2)],BLC[1],Q(s*W,a,ta-3));if(R()>.12)box(s*(W+1.5),(a+b)/2,0,1,L/n*.98,Math.min(ta,tb)-.5,Math.max(ta,tb)+rr(.7,1.5),mul(pick(BLC),rr(.96,1.06)));}
    for(const q of[q0,q1]){const y=gh(s*W,q)-3,t=top(q);f([Q(s*W,q,y),Q(s*(W+6),q,y),Q(s*(W+6),q,t),Q(s*(W+.9),q,t)],BLC[1],Q(s*(W+3),(q0+q1)/2,t-3));}
    // 控え壁とアーチ
    for(let i=0;i<=4;i++){const q=q0+3+(L-6)*i/4,g=gh(s*W,q),t=top(q);picFrus(T,s*(W+.5),q,0,3.2,2.6,1.2,2,g-3,t-1.4,BLC[2]);if(i<4){const m=q+(L-6)/8,gm=gh(s*W,m),h=top(m)-gm;if(h>6)blArch(T,(u,y,o)=>Q(s*(W-o+.9*clamp((y-gm)/h,0,1)-.05),m+u,y),0,gm+.6,gm+h*.72,1.9,{d:.55,t:.6});}}
    // 小さな段の塔
    const p=s*(W+10.5),q=-(R0-13),y=gh(0,q),k=.235,h0=y-gh(p,q);yield;picTubeAt(T,p,q,y-34,[[0,15],[34,12.4]],16);
    {const lv=[[0,12.6],[4,10.6],[9,9.4],[13,8.8],[13.2,8],[22,7.2],[30,6.7],[38,6.2],[41,6.1]],m=44,pt=(i,l)=>{const a=i/m*6.2832,r=lv[l][1]+(i%4===0?(l<4?1.3-l*.15:.7):-.2),Y=y+lv[l][0]-(l===lv.length-1?Math.abs(fbm(i/1.7,s+5,911,2))*5:0);return Q(p+Math.cos(a)*r,q+Math.sin(a)*r,Y);};for(let l=0;l+1<lv.length;l++)for(let i=0;i<m;i++)f([pt(i,l),pt(i+1,l),pt(i+1,l+1),pt(i,l+1)],mul(pick(BLC),(i%4===0||i%4===3?1.02:.9)*rr(.95,1.05)),Q(p,q,y+lv[l][0]));
      for(let i=0;i<m;i++)f([pt(i,lv.length-1),pt(i+1,lv.length-1),Q(p,q,y+36)],BLC[1],Q(p,q,y-20));const rad=v=>{let l=0;while(l+2<lv.length&&lv[l+1][0]<v)l++;return lv[l][1]+(lv[l+1][1]-lv[l][1])*clamp((v-lv[l][0])/(lv[l+1][0]-lv[l][0]),0,1)-.2;};
      for(let i=0;i<11;i++){const a=(i*4+2)/m*6.2832,c=Math.cos(a),e=Math.sin(a),Z=(u,v,o)=>Q(p+c*(rad(v)+o)-e*u,q+e*(rad(v)+o)+c*u,y+v);blArch(T,Z,0,3,8.6,.85,{d:.5,t:.36,n:6});for(const[v,h,w]of[[15,4.4,.6],[24,4,.55],[32,3.4,.5]])blArch(T,Z,0,v,v+h,w,{d:.36,t:.3,n:6,sill:.3});}
      for(const[v,r]of[[13,8.6],[22.4,7.5],[30.4,7]]){picTube(T,[p,q,y+v],[p,q,y+v+.9],[[0,r],[.3,r+.4],[.8,r+.4],[1,r]],28,{col:BLB});}}}
  // 登り坂の両わきの低い石の柱と手すり
  const P=blWay().filter(o=>o[1]>-520&&o[1]<q0-4);for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l,an=Math.atan2(z,x);for(const s of[-1,1]){const o=s*7.3,u=a[0]-z*o,v=a[1]+x*o,g=gh(u,v);picFrus(T,u,v,an,1.7,1.7,1.1,1.1,g-2,g+2.1,BLC[2]);box(u,v,an,1.5,1.5,g+2.1,g+2.5,BLB);if(R()>.16){const m=[(a[0]+b[0])/2-z*o,(a[1]+b[1])/2+x*o],y=gh(...m);box(m[0],m[1],an,l-1,.8,y-1.6,y+1+rr(0,.25),mul(pick(BLC),rr(.95,1.04)));}}}}
/* 丸い畑の囲い：前の土手を、塔と同じ石の輪にする */
function* blFields(H,T){const{f,Q,gh,rr,R,mul,pick,box}=T,fld=()=>null;for(const[x,y,r]of BLF){yield;picDisc(H,T,x,y,r*.97,r*.97,fld,{in:.2,soil:'#c08a54',pal:['#96a45c','#aeb068','#84985a','#b8a868']});yield;const n=Math.round(r*1.7/4)*4,D=j=>{const a=j/n*6.2832,c=Math.cos(a),s=Math.sin(a);return{c,s,g:gh(x+c*r*1.05,y+s*r*1.05)};},V=(d,o,h)=>Q(x+d.c*(r+o),y+d.s*(r+o),d.g+h),PR=[[4.4,-3],[3.5,2.2],[3,5.6],[2.9,7.2]];
    for(let i=0;i<n;i++){const a=D(i),b=D(i+1),rf=V(a,1,3),u=i*r*6.2832/n,U=r*6.2832/n,q=(P,c)=>{WLU=[u,u+U,u+U,u];f(P,c,rf);WLU=null;};for(let k=0;k+1<PR.length;k++)q([V(a,...PR[k]),V(b,...PR[k]),V(b,...PR[k+1]),V(a,...PR[k+1])],mul(pick(BLC),rr(.92,1.04)));for(const[h0,h1]of[[-2,3],[3,7.2]])q([V(a,-.4,h0),V(b,-.4,h0),V(b,-.2,h1),V(a,-.2,h1)],mul(pick(BLC),rr(.8,.92)));f([V(a,2.9,7.2),V(b,2.9,7.2),V(b,-.2,7.2),V(a,-.2,7.2)],mul('#e0cca6',rr(.94,1.05)),V(a,1,-60));
      const m=D(i+.5),X=(w,h,o)=>Q(x+m.c*(r+3.3+o)-m.s*w,y+m.s*(r+3.3+o)+m.c*w,m.g+h);if(R()>.15)blBlk(T,X,-U/2,U/2,7,7.9+rr(0,.9),-.3,mul(pick(BLC),rr(.95,1.06)),-1.3);blBlk(T,X,-U/2,U/2,5.5,6.2,.25,BLB,-.6);
      if(i%4===0)picFrus(T,x+m.c*(r+3.3),y+m.s*(r+3.3),Math.atan2(m.s,m.c),4.2,1.5,1.5,1.2,m.g-3,m.g+6.6,BLC[2]);if(i%4===2)blArch(T,(w,h,o)=>X(w,h,o+.35),0,.6,4.7,1,{d:.4,t:.4,n:6});}
    const m=picW(H,x,y);for(let i=0;i<12;i++){const a=rr(0,6.28),k=rr(8,30),w=picW(H,x+Math.cos(a)*k,y+Math.sin(a)*k);hsTree(H,pick([4,4,0]),w[0],w[1],rr(.6,1),R());}const g=gh(x,y);picTubeAt(T,x,y,g-1,[[0,3.6],[4.4,3],[4.5,3.3],[5,3.3],[5.1,2.4],[7,.4]],8);}}
function* blYard(H,T){const{rr,R,pick,gh,box,mul}=T,CLO=['#a34f3a','#4d7a80','#bd9448','#cdbf9f'];for(const[p,q,a,b]of H.YD){const w=picW(H,p,q);if(a<.5)hsTree(H,pick([0,4,2,0,4]),w[0],w[1],rr(.7,1.15),b);else ydPut(H,pick(['jars','bags','bench','shade','junk','stall','rack']),w[0],w[1],b*6.28,0,'#a08a68',pick(CLO),b);}yield;
  // 削った底に落ちた石
  for(let i=0;i<120;i++){const a=rr(0,6.28),r=blRL(a)+rr(-10,22),p=Math.cos(a)*r,q=Math.sin(a)*r;if(q<0&&Math.abs(p)<34)continue;const y=gh(p,q);box(p,q,rr(0,3),rr(1,4),rr(.8,2.8),y-1.4,y+rr(.4,2),mul(pick(BLC),rr(.8,1.05)));}}
PIC.babel={mat:1,r:540,dist:0,far:3000,rE:a=>blRL(a)-50,net:()=>blNet(),NT:BLN,g:blG,wall:BLC,acc:['#a34f3a','#4d7a80','#bd9448','#cdbf9f'],
  plan(H,R){blPlan(H,R);},
  *parts(H,T){yield*blTower(H,T);yield*blBank(H,T);yield*blCut(H,T);yield*blFields(H,T);yield*blYard(H,T);}};
