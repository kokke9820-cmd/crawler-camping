/* ================= 壁の町の塔と見張りの塔（2026-12-27） =================
   作者の指示「西洋の城風にせず、塔の様相は弐瓶勉や風の谷のナウシカのようなSFと建築の間の子のようなデザインに」。
   借りるのは性質だけ：殻の重なり・背骨のような縦のひれ・ふくらんだ頭と細い胴・丸い吸い込み口・太い管のアーチ・深い溝と大きさの差。
   のこぎり形の手すり・四角い櫓・格子の門・とがり屋根は使わない（城に見えるため）。光る線や灯りも付けない。石は壁・家と同じ。
   道具：ftLoft＝断面をなめらかにつないだ胴、ftShell＝重なる殻、ftFin＝縦のひれ、ftPort＝丸い口、ftSlot＝深い縦の窓、ftPipe＝曲がる管、ftBand＝帯の窓 */
// [高さ, 太さ, 横ずれp, 横ずれq] の表を、なめらかにつなぐ
const ftSpl=(K,y,c)=>{const n=K.length-1;let i=0;while(i<n-1&&y>K[i+1][0])i++;const a=K[i],b=K[i+1],v=k=>k[c]||0,h=b[0]-a[0],t=clamp((y-a[0])/h,0,1),m=(p,q,r)=>p&&r?(v(r)-v(p))/(r[0]-p[0]):p?(v(q)-v(p))/(q[0]-p[0]):(v(r)-v(q))/(r[0]-q[0]),m0=m(K[i-1],a,b)*h,m1=m(a,b,K[i+2])*h,t2=t*t,t3=t2*t,s=v(a)*(2*t3-3*t2+1)+m0*(t3-2*t2+t)+v(b)*(3*t2-2*t3)+m1*(t3-t2);return c===1?Math.max(.15,s):s;};
function ftLoft(T,p,q,y0,K,o){const{f,Q,mul,rr,R}=T,n=o.n||20,Y0=K[0][0],Y1=K[K.length-1][0],m=Math.max(2,Math.round((Y1-Y0)/(o.st||3.2))),sh=o.sh||(()=>0),col=o.col||FTC.col,
  C=y=>[p+ftSpl(K,y,2),q+ftSpl(K,y,3)],rad=y=>ftSpl(K,y,1),at=(e,y,d)=>{const c=C(y),r=rad(y)*(1+sh(e,y))+(d||0);return[c[0]+Math.cos(e)*r,c[1]+Math.sin(e)*r,y0+y];},
  N=(e,y)=>{const A=Q(...at(e-.06,y)),B=Q(...at(e+.06,y)),D=Q(...at(e,Math.max(Y0,y-.4))),E=Q(...at(e,Math.min(Y1,y+.4))),u=[0,1,2].map(k=>B[k]-A[k]),v=[0,1,2].map(k=>E[k]-D[k]),w=norm([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),c=Q(...C(y),y0+y),g=Q(...at(e,y));return w[0]*(g[0]-c[0])+w[2]*(g[2]-c[2])<0?w.map(x=>-x):w;},
  uw=6.2832/n*ftSpl(K,(Y0+Y1)/2,1),a0=o.a||0,G=[];for(let k=0;k<=m;k++){const y=Y0+(Y1-Y0)*k/m,l=[];for(let i=0;i<n;i++){const e=a0+i/n*6.2832;l.push([Q(...at(e,y)),N(e,y),sh(e,y)]);}G.push(l);}
  for(let k=0;k<m;k++){const ym=Y0+(Y1-Y0)*(k+.5)/m,rf=Q(...C(ym),y0+ym);for(let i=0;i<n;i++){const j=(i+1)%n,A=G[k][i],B=G[k][j],D=G[k+1][j],E=G[k+1][i];WLU=[i*uw,i*uw+uw,i*uw+uw,i*uw];WLN=[A[1],B[1],D[1],E[1]];f([A[0],B[0],D[0],E[0]],mul(col[Math.floor(R()*col.length)],(o.br||1)*(1+clamp((A[2]+B[2])*1.3,-.4,.12))*rr(.96,1.04)),rf);WLU=WLN=null;}}
  if(o.cap!==0){const c=C(Y1);for(let i=0;i<n;i++)f([G[m][i][0],G[m][(i+1)%n][0],Q(...c,y0+Y1+(o.cap||.2))],mul(col[0],1.05),Q(...c,y0+Y1-30));}
  if(o.bot){const c=C(Y0);for(let i=0;i<n;i++)f([G[0][i][0],G[0][(i+1)%n][0],Q(...c,y0+Y0)],mul(col[3],.6),Q(...c,y0+Y0+30));}
  return{at,C,rad,y0,Y0,Y1,p,q};}
// 重なる殻：胴 L の yb〜yt を、下のふちが外へ反った板で包む。ふちは波打ち、ところどころ欠ける
function ftShell(T,L,yb,yt,fl,o){const{f,Q,mul,rr,R}=T,n=o.n||20,w=o.w||3,ph=o.ph||0,col=o.col||FTC.col,sc=o.sc==null?.8:o.sc,G=[],bt=e=>yb+sc*Math.abs(Math.sin(e*w+ph)),m=3,c0=col[Math.floor(R()*col.length)],uw=6.2832/n*L.rad(yb);
  for(let k=0;k<=m;k++)G.push(Array.from({length:n},(_,i)=>{const e=(o.a||0)+i/n*6.2832,t=k/m,y=bt(e)+(yt-bt(e))*t;return Q(...L.at(e,y,fl*Math.pow(1-t,1.6)+.18*(1-t)+.12));}));
  const gone=new Set();if(o.gap)for(let g=0;g<o.gap;g++){const s=Math.floor(R()*n),l=1+Math.floor(R()*2.5);for(let i=0;i<l;i++)gone.add((s+i)%n);}
  for(let i=0;i<n;i++){if(gone.has(i))continue;const j=(i+1)%n,e=(o.a||0)+(i+.5)/n*6.2832,E0=(o.a||0)+i/n*6.2832,E1=E0+6.2832/n;for(let k=0;k<m;k++){const y=yb+(yt-yb)*(k+.5)/m;WLU=[i*uw,i*uw+uw,i*uw+uw,i*uw];f([G[k][i],G[k][j],G[k+1][j],G[k+1][i]],mul(c0,(k?1:1.08)*rr(.95,1.05)),Q(...L.C(y),L.y0+y));WLU=null;}
    // ふちの厚みと裏
    const I0=Q(...L.at(E0,bt(E0)+.25,.05)),I1=Q(...L.at(E1,bt(E1)+.25,.05));f([G[0][i],G[0][j],I1,I0],mul(col[3],.55),Q(...L.C(yb),L.y0+yb+40));
    for(const[g,x,I]of[[(i+n-1)%n,i,I0],[j,j,I1]])if(gone.has(g))f([I,G[0][x],G[1][x],G[2][x],G[3][x]],mul(col[3],.7),Q(...L.at(e,(yb+yt)/2,.3)));}}
// 縦のひれ：O＝[高さ, 内の半径, 外の半径, 厚み]。C＝中心の線
function ftFin(T,C,y0,a,O,col){const{f,Q,mul,rr}=T,ca=Math.cos(a),sa=Math.sin(a),V=(k,r,s)=>{const c=C(O[k][0]);return Q(c[0]+ca*r-sa*s,c[1]+sa*r+ca*s,y0+O[k][0]);};for(let k=0;k+1<O.length;k++){const A=O[k],B=O[k+1],wa=A[3]/2,wb=B[3]/2,c=C((A[0]+B[0])/2),rm=(A[1]+A[2]+B[1]+B[2])/4,rf=Q(c[0]+ca*rm,c[1]+sa*rm,y0+(A[0]+B[0])/2),cc=mul(col,rr(.96,1.04));for(const s of[-1,1])f([V(k,A[1],s*wa),V(k,A[2],s*wa*.7),V(k+1,B[2],s*wb*.7),V(k+1,B[1],s*wb)],mul(cc,.93),rf);f([V(k,A[2],-wa*.7),V(k,A[2],wa*.7),V(k+1,B[2],wb*.7),V(k+1,B[2],-wb*.7)],mul(cc,1.08),rf);f([V(k,A[1],-wa),V(k,A[1],wa),V(k+1,B[1],wb),V(k+1,B[1],-wb)],mul(cc,.8),rf);}
  const k=O.length-1,w=O[k][3]/2;f([V(k,O[k][1],-w),V(k,O[k][2],-w*.7),V(k,O[k][2],w*.7),V(k,O[k][1],w)],mul(col,1.08),Q(...C(O[k][0]),y0+O[k][0]-30));}
// 丸い口：石の縁・暗い奥・錆びた鉄の桟
function ftPort(T,L,e,y,r,o){o=o||{};const{f,Q,mul,rr,bar}=T,n=r>2?16:10,b=L.at(e,y),ca=Math.cos(e),sa=Math.sin(e),V=(d,t,s)=>[b[0]+ca*d-sa*Math.cos(t)*s,b[1]+sa*d+ca*Math.cos(t)*s,b[2]+Math.sin(t)*s],P=(d,t,s)=>Q(...V(d,t,s)),c=FTC.col[2],D=o.d||Math.max(.5,r*.42),r1=r*1.32,in_=Q(...V(-9,0,0)),ax=x=>Q(...V(x,0,0));
  wlm(0,()=>{for(let i=0;i<n;i++){const s=i/n*6.2832,t=(i+1)/n*6.2832,k=mul(c,rr(.93,1.05));f([P(-r*.8,s,r1*1.12),P(-r*.8,t,r1*1.12),P(D,t,r1),P(D,s,r1)],mul(k,.92),ax(0));f([P(D,s,r1),P(D,t,r1),P(D*.8,t,r),P(D*.8,s,r)],mul(k,1.08),in_);const m=Q(...V(D*.4,(s+t)/2,r*3));f([P(D*.8,s,r),P(D*.8,t,r),P(.12,t,r*.94),P(.12,s,r*.94)],mul(c,.46),m);f([P(.12,s,r*.95),P(.12,t,r*.95),ax(.12)],FTC.dark,in_);}
    if(r>1){const N=r>2?3:2;for(let i=0;i<N;i++){const s=(o.t||.3)+i/N*3.1416;bar(P(D*.45,s,r),P(D*.45,s+3.1416,r),Math.max(.16,r*.09),FTC.rust[i%3]);}if(r>2){const s=8;for(let i=0;i<s;i++)bar(P(D*.45,i/s*6.2832,r*.42),P(D*.45,(i+1)/s*6.2832,r*.42),r*.11,FTC.iron);}}});}
// 深い縦の窓：胴の形にそう細い溝。まわりに枠や飾りは付けない
function ftSlot(T,L,e,y,w,h){const{f,Q,mul}=T,n=Math.max(1,Math.round(h/3)),P=(s,z,d)=>{const r=L.rad(z);return Q(...L.at(e+s*w/2/r,z,d));};wlm(0,()=>{for(let k=0;k<n;k++){const a=y+h*k/n,b=y+h*(k+1)/n,rf=Q(...L.C(a),L.y0+a);f([P(-1,a,.16),P(1,a,.16),P(1,b,.16),P(-1,b,.16)],FTC.dark,rf);for(const s of[-1,1]){f([P(s,a,.5),P(s*1.7,a,.35),P(s*1.7,b,.35),P(s,b,.5)],mul(FTC.col[1],.98),rf);f([P(s,a,.1),P(s,a,.5),P(s,b,.5),P(s,b,.1)],mul(FTC.col[3],.6),P(s*3,a,.3));}}});}
// 曲がる管：P＝[p,q,高さ] の点、b＝曲がる面に直角の向き。rs＝太さ（1つか、点ごと）
function ftPipe(T,P,b,rs,o){o=o||{};const{f,Q,mul,rr}=T,n=o.n||10,N=P.length,RA=i=>Array.isArray(rs)?rs[i]:rs,cr=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],nm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},G=P.map((c,i)=>{const t=nm([0,1,2].map(k=>P[Math.min(N-1,i+1)][k]-P[Math.max(0,i-1)][k])),w=nm(cr(t,b));return(e,r)=>Q(...[0,1,2].map(k=>c[k]+(b[k]*Math.cos(e)+w[k]*Math.sin(e))*r));}),uw=6.2832/n*RA(0),C=o.col||FTC.rust;
  for(let i=0;i+1<N;i++){const rf=Q(...[0,1,2].map(k=>(P[i][k]+P[i+1][k])/2)),cc=C[i%C.length];for(let j=0;j<n;j++){const a=j/n*6.2832,c=(j+1)/n*6.2832;WLU=[j*uw,j*uw+uw,j*uw+uw,j*uw];f([G[i](a,RA(i)),G[i](c,RA(i)),G[i+1](c,RA(i+1)),G[i+1](a,RA(i+1))],mul(cc,rr(.93,1.06)),rf);WLU=null;}
    // つば
    if(o.ring&&i&&i%o.ring===0)wlm(0,()=>{const r=RA(i)*1.16+.08,t=nm([0,1,2].map(k=>P[i+1][k]-P[i-1][k])),D=s=>P[i].map((v,k)=>v+t[k]*s),g=s=>{const c=D(s),w=nm(cr(t,b));return(e,q)=>Q(...[0,1,2].map(k=>c[k]+(b[k]*Math.cos(e)+w[k]*Math.sin(e))*q));},A=g(-.28),B=g(.28),k2=o.rc||mul(FTC.iron,1.15);for(let j=0;j<n;j++){const a=j/n*6.2832,c=(j+1)/n*6.2832;f([A(a,r),A(c,r),B(c,r),B(a,r)],k2,Q(...P[i]));for(const[S,s]of[[A,8],[B,-8]])f([S(a,r),S(c,r),S(c,RA(i)*.95),S(a,RA(i)*.95)],mul(k2,.85),Q(...D(s)));}});}
  if(o.end){const i=N-1,t=nm([0,1,2].map(k=>P[i][k]-P[i-1][k])),bk=Q(...P[i].map((v,k)=>v-t[k]*9));for(let j=0;j<n;j++)f([G[i](j/n*6.2832,RA(i)),G[i]((j+1)/n*6.2832,RA(i)),Q(...P[i])],o.end,bk);}}
// 帯の窓：下の皿と上のふたの間の、一周つづく暗いすき間。ふぞろいな石の柱で支える
function ftBand(T,c,y,h,r0,r1,o){o=o||{};const{f,Q,cyl,box,mul,rr,R}=T,n=o.n||20,np=o.np||9;wlm(0,()=>{cyl(...c,Math.min(r0,r1)*.84,Math.min(r0,r1)*.84,y-.1,y+h+.1,n,FTC.dark,0);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,P=(e,r,z)=>Q(c[0]+Math.cos(e)*r,c[1]+Math.sin(e)*r,z);f([P(a,r1,y+h),P(b,r1,y+h),P(b,r1*.7,y+h),P(a,r1*.7,y+h)],mul(FTC.col[3],.55),Q(...c,y+h+30));f([P(a,r0,y),P(b,r0,y),P(b,r0*.7,y),P(a,r0*.7,y)],mul(FTC.col[1],.95),Q(...c,y-30));}for(let i=0;i<np;i++){const e=(o.a||0)+(i+rr(-.16,.16))/np*6.2832,r=Math.min(r0,r1)*.93;box(c[0]+Math.cos(e)*r,c[1]+Math.sin(e)*r,e,.9,rr(.5,1.1),y-.05,y+h+.05,mul(FTC.col[i%4],.92));}});}
const ftRib=(m,d,p)=>e=>d*(Math.pow(Math.abs(Math.cos(e*m/2+(p||0))),.6)-.62);/* 縦の溝：m 本 */
/* 城壁の塔17か所：城壁の区切りの尖った溝をおおう。全部、帯の窓のあるつば広の丸い頭にそろえる（作者が写真に赤丸を付けて選んだ 2026-12-27「城壁の塔はすべて赤丸の造形にして」）。
   高さと、頭のうしろの背びれの向き・大きさだけを、1つずつ少し変える */
function* ftTowers(H,T){const{Q,gh,rr,R,mul,bar}=T,c=FTC.col;let i=-1;for(const[p,q,r,a]of ftTow()){yield;i++;const g=gh(p,q),gw=gh(...ftP(a,ftRE(a))),h=gw-g+FTZ.H+rr(9.5,13.5)+(i%5===2?3:0),z=v=>h*v,iw=e=>Math.cos(e-a),low=ftTY(a)-g+1.5,win=(L,e,y,w,H2)=>{if(iw(e)<.25&&y<low)y=low+(y%3);ftSlot(T,L,e,y,w,H2);},top=(L,l)=>{/* 頭の上の、折れた管と細い針 */const C=L.C(L.Y1);for(const[x,s,w]of l){const e=a+x,P=[C[0]+Math.cos(e)*w,C[1]+Math.sin(e)*w];ftPipe(T,[[...P,g+L.Y1-1.5],[...P,g+L.Y1+s*.6],[P[0]+.2,P[1],g+L.Y1+s]],[1,0,0],[.75,.7,.62],{n:8,end:FTC.dark,ring:1});}};
    {const L=ftLoft(T,p,q,g,[[-7,r*1.32],[3,r*1.14],[z(.26),r*.76],[z(.6),r*.6],[z(.76),r*.7],[z(.86),r*1.16],[z(.9),r*1.4]],{a,n:22,cap:0,sh:ftRib(11,.13,-a*5.5)}),y=z(.9),C=L.C(y);ftBand(T,C,g+y,1.5,r*1.4,r*1.38,{n:22,np:11,a});
      const U=ftLoft(T,...C,g,[[y+1.5,r*1.46],[y+3.4,r*1.34],[y+6.2,r*.86],[y+7.8,r*.5]],{a,n:22,st:1.6,sh:(e,Y)=>-.04*Math.abs(Math.sin((e-a)*5.5))});const sd=i%2?1:-1,U0=rr(.85,1.2);for(const[x,u0,w]of[[Math.PI,11,1.3],[Math.PI-.62*sd,7,1.1],[Math.PI+.7*sd,4.5,1]]){const u=u0*U0;ftFin(T,L.C,g,a+x+sd*.12,[[z(.7),r*.4,r*.8,w],[y-1,r*.7,r*1.5,w],[y+4,r*.6,r*1.62,w],[y+4+u*.6,r*.66,r*1.4,w*.8],[y+4+u,r*.86,r*1.12,w*.5]],c[2]);}top(U,[[.5,2.6,1.6],[1.5,1.5,2]]);
      for(let j=0;j<11;j++){const e=a+j/11*6.2832;ftFin(T,L.C,g,e,[[z(.66),r*.5,r*.72,.8],[z(.78),r*.5,r*.98,.75],[z(.885),r*.6,r*1.42,.6]],c[j%2?1:3]);if(j%2)win(L,e+.285,z(.36)+rr(0,6),.55,rr(3,5));}for(const x of[.95,-.7,2.6])ftPort(T,U,a+x,y+4,.85,{d:.8});}}}
/* 見張りの塔：タンクの間から、根のような太いひれに支えられて立ち上がる。細い首・殻の重なる大きな頭・もう1つの小さな頭。
   タンクの上からは、太い管がアーチになって胴へ入る。横へは、見張りの房がふぞろいに突き出す */
function* ftKeep(H,T,B){const{f,Q,rr,R,mul,bar,pick}=T,c=FTC.col,F=FTG,sh=(e,y)=>.09*(Math.pow(Math.abs(Math.cos((e-F)*6)),.6)-.62)*smooth01((36-y)/12)+.07*(Math.pow(Math.abs(Math.cos((e-F)*4)),.6)-.62)*smooth01((y-60)/6)*smooth01((80-y)/6);
  const L=ftLoft(T,0,0,B,[[-1,10.4],[9,9],[20,7.4],[30,7.2,.3,.4],[38,9.4,.5,.9],[47,12.2,.4,1.4],[55,11,0,1.4],[61,7.4,-.5,1],[68,5.2,-.9,.6],[78,4.8,-.7,.3],[83,6.6,-.4,0],[87,8.4,-.2,-.2]],{a:F,n:36,st:2.9,cap:0,sh});yield;
  // 根のひれ：タンクとタンクの間へ広がる
  for(let k=0;k<6;k++){const a=F+(k+.5)*Math.PI/3,u=[1,1.12,.94,1.08,.9,1.04][k],w=2.4;ftFin(T,L.C,B,a,[[-1,7,k===0||k===5?15:21.5,w*1.2],[5*u,7,k===0||k===5?13.6:18,w*1.1],[12*u,6,13.4,w],[20*u,5.5,10.6,w*.95],[29*u,5.5,9.7,w*.9],[37*u,7,11,w*.85],[44*u,9,13.9,w*.75],[50*u,10,14.6,w*.55],[54*u,10.6,13,w*.3]],c[k%4]);yield;}
  // 大きな頭の殻
  for(let j=0;j<8;j++){ftShell(T,L,35.5+j*3.25,35.5+(j+1)*3.25+1.6,1.7-.13*j,{a:F,n:36,w:j%2?4.5:3.5,ph:j*1.1,sc:1.5,gap:j===1||j===4||j===6?2:0,col:[c[j%4],c[(j+2)%4],c[1],c[3]]});yield;}
  // 丸い口：正面に大きな吸い込み口、まわりにふぞろいの小さい口
  for(const[x,y,s]of[[.62,49.4,2.9],[.34,42.6,1.7],[.1,38.6,1.1],[-.5,41.4,2.2],[-.78,46.6,1.3],[-.98,51.2,.9],[1.7,47,2.2],[2.15,51.5,1.1],[3.25,46,1.7],[3.6,50.5,2.3],[-1.75,48.5,1.9],[-2.1,44.4,1]])ftPort(T,L,F+x,y,s,{d:2.4+s*.2,t:x});yield;
  // 深い縦の窓
  for(let k=0;k<12;k++){const e=F+(k+.5)*Math.PI/6+.13;ftSlot(T,L,e,k%2?22:11+rr(0,4),.7,rr(4.5,8));if(k%2===0)ftSlot(T,L,F+k*Math.PI/6+.39,65+rr(0,3),.5,rr(4,7));}yield;
  // 上の頭：帯の窓と、つば広のふた、曲がった細い管
  const t=L.C(87);ftBand(T,t,B+87,1.7,8.4,8.4,{n:24,np:12});const U=ftLoft(T,...t,B,[[88.7,8.9],[91,8],[93.6,6],[95.6,3]],{a:F,n:24,st:1.7,sh:(e,y)=>-.05*Math.abs(Math.sin((e-F)*6))*smooth01((97-y)/4)});
  for(let j=0;j<2;j++)ftShell(T,U,90.2+j*2.1,90.2+j*2.1+2.9,.6,{a:F,n:24,w:4.5,ph:j,sc:.7,gap:j?0:1});for(const x of[.6,2.4,-1.3])ftPort(T,U,F+x,91.4,.9,{d:1});
  for(const[x,d,y0,y1,l,w]of[[2.75,5.2,62,121,5.4,1.5],[3.45,5.6,58,110,4.4,1.7],[2.1,5.4,66,103,3.6,1.2],[-.95,5.4,70,106,3,1.1]])ftFin(T,L.C,B,F+x,[[y0,3,d,w],[y0+8,3,d+l*.75,w],[y0+22,3.4,d+l,w*.95],[y1-12,4.6,d+l*.98,w*.85],[y1-3,6,d+l*.85,w*.7],[y1,7.4,d+l*.7,w*.5]],c[1]);ftNo(()=>{for(const[x,h]of[[2.75,121],[3.45,110]]){const P=ftP(F+x,9.6);bar(Q(P[0],P[1],B+h-1),Q(P[0]+.5,P[1],B+h+7),.2,'#5a4636');}});
  for(let k=0;k<12;k++)ftFin(T,L.C,B,F+k*Math.PI/6,[[76,4,5.4,.8],[81,5,7.4,.75],[86.6,6,8.7,.6]],c[k%2?1:3]);yield;
  // 横へ突き出す見張りの房：先は暗い口
  for(const[x,y,l,r]of[[.9,33,7.5,2.3],[-1.35,28,6.5,2],[2.5,30,8.5,2.6],[-2.45,60,6.5,2],[1.35,63,7,1.8],[-.5,71,5,1.5]]){const e=F+x,C=L.C(y),d0=L.rad(y)-1,X=(d,z)=>[C[0]+Math.cos(e)*(d0+d),C[1]+Math.sin(e)*(d0+d),B+y+z];wlm(1,()=>ftPipe(T,[X(0,-1.6),X(l*.3,-.9),X(l*.55,0),X(l*.8,.5),X(l,.7),X(l*1.12,.75)],[-Math.sin(e),Math.cos(e),0],[r*.62,r*.8,r*1.05,r*1.08,r*.86,r*.6],{n:12,col:c,end:FTC.dark}));ftNo(()=>{const Z=X(l*1.12,.75),s=[-Math.sin(e),Math.cos(e)];bar(Q(Z[0]-s[0]*r*.6,Z[1]-s[1]*r*.6,Z[2]),Q(Z[0]+s[0]*r*.6,Z[1]+s[1]*r*.6,Z[2]),.2,FTC.rust[0]);bar(Q(Z[0],Z[1],Z[2]-r*.6),Q(Z[0],Z[1],Z[2]+r*.6),.2,FTC.rust[1]);});}yield;
  // 太い管のアーチ：タンクの上から胴へ
  for(const[k,h,m]of FTK.T){if(m===2)continue;const a=FTK.A(k),b=[-Math.sin(a),Math.cos(a),0],y=B+h,X=(d,z)=>[...ftP(a,d),z],e=[34,33,36,0,34][k-1]||34;wlm(5,()=>ftPipe(T,Array.from({length:9},(_,i)=>{const t=i/8;return X(FTK.R-2.6-(FTK.R-8.8)*Math.pow(t,1.7),y+2+(B+e+3-y-2)*Math.sin(t*1.9)/Math.sin(1.9)*(1));}),b,1.15,{n:10,ring:2}));}
  // たるんだ太い綱：上の頭から、タンクのふたへ
  ftNo(()=>{for(const[k,h,m]of FTK.T){if(m===2)continue;const a=FTK.A(k)+.16,A=[...ftP(a,8),B+86.4],Z=[...ftP(a,FTK.R+4),B+h+1.2],n=9,P=t=>[A[0]+(Z[0]-A[0])*t,A[1]+(Z[1]-A[1])*t,A[2]+(Z[2]-A[2])*t-7*Math.sin(Math.PI*t)*(1-t*.4)];const o=t=>{const p=P(t),d=Math.max(0,14.8-Math.hypot(p[0],p[1]))*smooth01((p[2]-B-30)/8)*smooth01((B+64-p[2])/8);const l=Math.hypot(p[0],p[1])||1;return[p[0]*(1+d/l),p[1]*(1+d/l),p[2]];};for(let i=0;i<n;i++)bar(Q(...o(i/n)),Q(...o((i+1)/n)),.2,'#4e4238');}});
  // 欠けた石のくず
  for(let i=0;i<20;i++){const a=rr(0,6.28),q=ftP(a,rr(24.5,27.5));if(Math.abs(q[0])<6&&q[1]<0)continue;T.box(...q,rr(0,3),rr(.7,2),rr(.6,1.5),B-.3,B+rr(.2,1),mul(pick(c),rr(.86,1.05)));}}
// タンクのふた：ふくらんだ石の殻と、上へ伸びる首・頭
function ftTankTop(T,p,q,y,a,k){const r=FTK.r,c=FTC.col,hh=[0,15,7,19,0,10][k],s=.4,L=ftLoft(T,p,q,y,[[-.6,r*1.1],[1.4,r*1.08],[4,r*.86],[6.4,r*.5],[hh*.72+2,r*.36],[hh+1,r*.44],[hh+3,r*.6]],{a,n:18,st:1.8,cap:0,sh:(e,z)=>-.07*Math.pow(Math.abs(Math.sin((e-a)*4.5)),3)*smooth01((7-z)/3)});
  ftBand(T,[p,q],y+hh+3,1.1,r*.6,r*.66,{n:18,np:7,a});const U=ftLoft(T,p,q,y,[[hh+4.1,r*.66],[hh+5.4,r*.56],[hh+7.2,r*.22]],{a,n:18,st:1});for(let j=0;j<2;j++)ftShell(T,L,.6+j*2.1,.6+j*2.1+3,.7,{a,n:18,w:3.5,ph:k+j,sc:.8,gap:j?0:1});for(const x of[0,2.2,-1.9])ftPort(T,L,a+x,4.4,1,{d:1.3});ftPort(T,U,a,hh+5.3,.55,{d:.6});}
