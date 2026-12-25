/* ================= クラーゾ：街と盛り土のあいだの建物と橋（作者の指示 2026-12-25「街と城壁の間も建築物や渡しの橋などを作って装飾する」） =================
   場所の計算は klazo-plan.js の klzMoatG。ここは形と、並べる側（kzMoat）。harsha-house.js・klazo-house.js のあとに読む。
   どの形も y=0 が堀の底の台（街の台から KLZQ の高さ）。街の通りは y=10、盛り土の頂は y=24。e＝家並みの外のふちからの外向きの距離
   kzr＝外ふちの石垣と歩く道・堀の底の道、kzj＝渡しの橋（0・2 トラス鉄橋、1・3 石造り。作者の指示 2026-12-25「端に渡す橋は種類を石造りとトラス鉄橋だけにし」）、kzk＝渡した綱と旗、kzs＝斜面の段の家（正面が街の側）、kzv＝斜面の階段・段の畑 */
Object.assign(HSDEF,{
  kzr:[[5,8,3],[5,8,3],[5,8,3],[5,8,3]],
  kzj:[[44,12,8],[44,12,8],[44,9,8],[44,9,8]],
  kzk:[[26,2,5]],
  kzs:[[22,11,8],[22,14,8],[22,12,8],[22,16,8],[22,10,8],[22,13,8],[22,16,8]],
  kzv:[[24,3,8],[24,9,8]]});
const KZN={ST:'#cdb48a',S2:'#b89a70',PV:'#d8c39a',WD:'#8a6c4c',W2:'#a08258',LT:'#ffe0a0',FL:['#d98a42','#c86a50','#93a850','#e0c070','#7fa0a0','#f0e4cc']};
const kzGe=y=>{let a=12,b=36;for(let i=0;i<14;i++){const m=(a+b)/2;if(klzMG(m)<y)a=m;else b=m;}return(a+b)/2;}; // 斜面が高さ y になる e
// 手すり：点の列に沿って柱と横木
function kzRail(K,P,c,h,st){h=h||1;if(K.q>1)return;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],U=(p,k)=>[p[0],p[1]+h*k,p[2]];K.beam(U(a,1),U(b,1),.12,c);if(!K.q){K.beam(U(a,.5),U(b,.5),.07,c);const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2],b[1]-a[1])/(st||1.6)));for(let k=0;k<n;k++){const p=[0,1,2].map(j=>a[j]+(b[j]-a[j])*k/n);K.beam(p,U(p,1),.1,c);}}}}
const kzLamp=(K,x,y,z,h)=>{if(K.q>1)return;K.beam([x,y,z],[x,y+h,z],.14,KZK.IR);K.box(x-.2,y+h,z-.2,x+.2,y+h+.4,z+.2,KZN.LT);K.cyl(x,z,.36,.05,y+h+.4,y+h+.62,6,KZK.RU);};
// ---- 街の外ふち：石垣の上の歩く道（e −1〜4.2）と、堀の底の石敷きの道（e 9.6〜13.4）・水路。横 8m ----
HSTY.kzr=(K,sp,i)=>{K.as=14;const z=4,q=K.q,R=K.R;K.box(-1,0,-z,4.2,10.2,z,KZN.ST,0,{top:KZN.PV,tm:0});K.box(3.8,10.2,-z,4.3,11,z,'#e0cca4');K.box(9.6,.6,-z,13.4,1.75,z,KZN.S2,0,{top:'#c2a880',tm:0});if(q>1)return;
  const S=K.side({x0:-1,x1:4.2,y0:0,y1:10.2,z0:-z,z1:z},0);K.slab(S,-z,9.5,z,9.85,0,.22,'#e0cca4',0,1);if(!q){for(const y of[6.4,7.4,8.4])K.on(S,-z,y,z,y+.06,.02,'#9c8058');for(let k=0;k<12;k++){const y=5.5+(k%4)*1,u=-3.7+k*.66;K.on(S,u,y-.1,u+.06,y+.9,.02,'#9c8058');}/* 互いちがいの石畳 */for(const[a,b,y,c]of[[-1,3.8,10.2,'#b89e74'],[9.85,13.4,1.75,'#9c8460']])for(let r=0;r<4;r++){const x=a+(b-a)*r/4,x1=a+(b-a)*(r+1)/4;if(r)K.box(x-.03,y,-z,x+.03,y+.03,z,c);for(let k=0;k<5;k++){const u=-z+(k+(r&1)*.5)*1.6+.4;if(u<z)K.box(x,y,u-.03,x1,y+.03,u+.03,c);}}}
  K.poly([[8,2.75,-z],[9.5,2.75,-z],[9.5,2.75,z],[8,2.75,z]],'#4f8088',0,[9,0,0]);K.box(7.6,.6,-z,8,3.05,z,KZN.ST);K.box(9.5,.6,-z,9.85,3,z,KZN.ST);/* 水路 */
  if(i===0||i===3)for(const u of[-3.2,3.2])K.poly([[4.2,9.5,u-.5],[4.2,9.5,u+.5],[5.4,3,u+.5],[5.4,3,u-.5]],'#c0a478',0,[0,5,u]),K.poly([[4.2,9.5,u-.5],[5.4,3,u-.5],[4.2,3,u-.5]],'#a88c62',0,[4.4,5,u]),K.poly([[4.2,9.5,u+.5],[5.4,3,u+.5],[4.2,3,u+.5]],'#a88c62',0,[4.4,5,u]);
  if(i===1){for(const u of[-2.2,1.6]){K.win(S,u,5.6,1.5,2.6,{k:'arch',fc:'#e0cca4',gl:.6});}K.beam([4.6,9,3.2],[4.6,3.4,3.2],.4,KZK.RU);K.beam([3.6,9,3.2],[4.6,9,3.2],.4,KZK.RU);}
  if(i===2){kzLamp(K,3.3,10.2,0,3.4);K.beam([4.2,8.2,-2],[5.6,8.2,-2],.7,'#a8643e');K.on(S,-2.3,3.6,-1.7,7.9,.03,'#8a8a70');if(!q){K.box(2.6,10.2,1.4,3.5,10.65,3.2,'#a08258');K.pot(3.2,10.2,-3.2,1.1);}}
  if(i===3){/* 石垣から堀の底へ下りる階段 */K.stair(S,-3.6,3.4,10.1,2.4,1.5,KZN.ST,0);kzRail(K,[S.P(-3.6,10.1,1.4),S.P(3.4,2.6,1.4)],KZK.IR,.95);}};
// ---- 大きな橋：街の側に石段の塔、堀をまたいで頂へ。x=e−18 ----
function kzArch(K,e0,e1,yt,z,col,yb){/* 橋の下の丸いアーチ（両面と、くぐる面）。e0〜e1 が口、yt＝上の高さ、yb＝頂の下の厚み */const X=e=>e-18,r=(e1-e0)/2,m=(e0+e1)/2,cy=yt-yb-r,n=K.q===2?10:K.q?16:32;for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,p=t=>[m-Math.cos(t)*r,cy+Math.sin(t)*r],A=p(a),B=p(b);for(const g of[-1,1])K.poly([[X(A[0]),A[1],g*z],[X(B[0]),B[1],g*z],[X(B[0]),yt,g*z],[X(A[0]),yt,g*z]],col,0,[X(m),cy,0]);K.poly([[X(A[0]),A[1],-z],[X(B[0]),B[1],-z],[X(B[0]),B[1],z],[X(A[0]),A[1],z]],'#a88c62',0,[X(m+(m-(A[0]+B[0])/2)*-9),cy+30,0]);if(!K.q)for(const g of[-1,1]){const q=(t,k)=>[X(m-Math.cos(t)*(r+k)),cy+Math.sin(t)*(r+k),g*(z+.08)];K.poly([q(a+(i&1?0:.02),.02),q(b-(i&1?.02:0),.02),q(b-(i&1?.02:0),.6),q(a+(i&1?0:.02),.6)],(i>>1)%2?'#efe0bc':'#dcc698',0,[X(m),cy,0]);}}return cy;}
HSTY.kzj=(K,sp,i)=>{K.as=14;const X=e=>e-18,q=K.q,sm=i>1,iron=i%2===0,T=24,hw=sm?1.9:2.6,tw=sm?2.6:3.1,CR='#efe0bc',C2='#e2cfa6',SG=i===1?[-1,1]:[i===0?1:-1];
  // 石段の塔：下は通り抜けの丸いアーチ
  const t={x0:X(-4.2),x1:X(1.5),z0:-tw,z1:tw,y0:8,y1:T-.05,t:0,ns:1,n:4};K.mass(t,CR,0,'#d8c39a',0);K.band(t,T-.7,T-.2,.25,C2,0);K.band(t,14.6,15,.18,C2,0);for(const s of[0,1]){const S=K.side(t,s),n=q===2?6:q?12:24,r=sm?1.6:1.9,p=(k,e,o)=>{const a=k/n*Math.PI;return S.P(-Math.cos(a)*(r+e),12.2+Math.sin(a)*(r-.2+e),o);};K.poly([S.P(-r,10.1,.05),...Array.from({length:n+1},(_,k)=>p(k,0,.05)),S.P(r,10.1,.05)],'#3a2c24',10,S.P(0,12,-3));if(!q)for(let k=0;k<n;k++)K.poly([p(k,.02,.08),p(k+1,.02,.08),p(k+1,.45,.08),p(k,.45,.08)],(k>>1)%2?CR:'#d2bc90',0,S.P(0,12,-3));}
  for(const s of[2,3]){const S=K.side(t,s);hzRow(K,S,16.4,-2.4,2.4,1.6,.7,2,{k:'arch',far:1});hzRow(K,S,20,-2.4,2.4,1.6,.7,2,{k:'arch',far:1});}
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.beam([X(-1.4)+a*2.3,T-.1,b*(tw-.6)],[X(-1.4)+a*2.3,T+3.1,b*(tw-.6)],.3,KZN.WD);K.hip({x0:X(-4),x1:X(1.2),z0:-tw+.3,z1:tw-.3,y0:T+2.9,y1:T+3.1,t:0},1.5,.6,iron?.95:KZK.R2,iron?2:0);
  // 石段：石垣の道から（大きな三角の壁に、丸いアーチの飾り）
  for(const g of SG){const n=q===2?5:q?10:26,z0=17.5,z1=tw-.6,e0=X(1.5),e1=X(3.7);for(let k=0;k<n;k++){const a=z0+(z1-z0)*k/n,b=z0+(z1-z0)*(k+1)/n,y=10.2+(T-10.2)*(k+1)/n;K.box(e0,10,Math.min(g*a,g*b),e1,y,Math.max(g*a,g*b),k%2?CR:'#e8d8b2');}
    for(const[u,h]of[[5.4,8],[9.4,4.6],[12.8,2]]){const x=e1+.05,m=q===2?6:q?10:20,P=Array.from({length:m+1},(_,k)=>{const a=k/m*Math.PI;return[x,10.2+h-1.2+Math.sin(a)*1.2,g*u-Math.cos(a)*1.2];});K.poly([[x,10.2,g*u-1.2],...P,[x,10.2,g*u+1.2]],'#5a4434',10,[e0,12,g*u]);}
    for(const x of[e1-.1,e0+.1])kzRail(K,[[x,10.2,g*z0],[x,T,g*z1]],KZK.IR,1.1);}
  // 橋の床
  const E1=38.4;K.box(X(1.5),T-.7,-hw,X(E1),T,hw,iron?'#a8885e':CR,0,{top:iron?KZN.W2:KZN.PV,tm:0,bot:1});if(!q&&iron)for(let e=2;e<E1;e+=.8)K.box(X(e),T,-hw+.1,X(e+.05),T+.03,hw-.1,'#6a5238');
  if(iron){/* トラス鉄橋：両側に組んだ鉄の骨。大きい方は上の線が丸く、頭の上もつなぐ */const n=q===2?4:sm?7:8,A=1.7,B=35.4,RS=KZK.RU,R2='#8e5236',z=hw+.28,e=k=>A+(B-A)*k/n,h=f=>sm?2.5*Math.min(1,f*n,(1-f)*n):1.1+5*Math.pow(Math.sin(Math.PI*clamp(f,0,1)),.75),y0=T-.6,p=(k,g)=>[X(e(k)),T+h(k/n),g*z],o=(k,g)=>[X(e(k)),y0,g*z];
    for(const g of[-1,1]){K.beam(o(0,g),o(n,g),.5,RS);const m=q?n:n*(sm?1:4);for(let k=0;k<m;k++)K.beam(p(k*n/m,g),p((k+1)*n/m,g),.44,RS);if(!sm)for(const k of[0,n])K.beam(o(k,g),p(k,g),.4,RS);if(q<2)for(let k=0;k<n;k++){if(k)K.beam(o(k,g),p(k,g),.28,R2);if(sm&&(k===0||k===n-1))continue;const a=k<n/2;K.beam(a?p(k,g):o(k,g),a?o(k+1,g):p(k+1,g),.22,R2);if(!q)K.beam(a?o(k,g):p(k,g),a?p(k+1,g):o(k+1,g),.16,R2);}
      if(!q)for(let k=1;k<n;k++)for(const w of[o(k,g),p(k,g)])K.box(w[0]-.42,w[1]-.34,w[2]-.3,w[0]+.42,w[1]+.34,w[2]+.3,'#7a4630');kzRail(K,[[X(1.8),T,g*(hw-.12)],[X(E1),T,g*(hw-.12)]],R2,1.1,1.4);}
    if(q<2)for(let k=0;k<=n;k++){K.beam(o(k,-1),o(k,1),.4,R2);if(!sm&&h(k/n)>4){K.beam(p(k,-1),p(k,1),.32,RS);if(!q&&h((k+1)/n)>4){K.beam(p(k,-1),p(k+1,1),.16,R2);K.beam(p(k,1),p(k+1,-1),.16,R2);}}}
    /* 橋を受ける石の台：街の側は塔から張り出し、頂の側は斜面に埋める */K.box(X(1.4),T-3,-z-.5,X(2.9),T-.95,z+.5,C2,0,{bot:1});K.box(X(32.6),klzMG(32.6)-2,-z-.6,X(37.6),T-.65,z+.6,CR);for(const u of[12,24,36])for(const g of u===24?[1]:[-1])kzLamp(K,X(u),T,g*(hw-.12),3.2);}
  else{/* 石造り：丸いアーチを並べる */const ar=sm?[[4.6,15.6],[17.4,28.4]]:[[5,12.6],[14.2,21.8],[23.4,30]],pi=[[1.4,ar[0][0]]];ar.forEach((a,k)=>{kzArch(K,a[0],a[1],T-.6,hw,CR,1.1);pi.push([a[1],k+1<ar.length?ar[k+1][0]:36.5]);});pi.forEach(([a,b],k)=>{const y0=Math.min(klzMG(a),klzMG(b))-1.5;K.box(X(a),y0,-hw,X(b),T-.6,hw,CR);if(k&&k<pi.length-1&&q<2)for(const g of[-1,1])K.box(X(a-.4),y0,g*hw-.5,X(b+.4),15.5,g*hw+.5,C2);});
    for(const g of[-1,1]){const w=g*(hw-.15);K.box(X(1.6),T-.05,w-.18,X(E1),T+.95,w+.18,C2);if(q<2)for(let e=4;e<E1;e+=5.6)K.box(X(e)-.3,T,w-.3,X(e)+.3,T+1.35,w+.3,CR);for(const e of sm?[20.8]:[9.6,20.8,32])kzLamp(K,X(e),T+1.3,w,2);}if(!q&&!sm)for(const e of[13,24.4]){K.box(X(e),T,1.2,X(e+1.8),T+.5,2.1,'#a08258');K.pot(X(e-.6),T,1.8,1);}}
  // 頂の側の門柱
  for(const g of[-1,1]){const w=g*(hw+(iron?.9:.3));K.box(X(37),T-2,w-.6,X(38.3),T+3,w+.6,CR);if(q<2){K.box(X(36.8),T+3,w-.8,X(38.5),T+3.35,w+.8,C2);K.box(X(37.3),T+3.35,w-.25,X(38),T+3.95,w+.25,KZN.LT);}}};
// ---- 堀に渡した綱と旗・洗濯物。x=e−14 ----
HSTY.kzk=(K,sp)=>{const q=K.q,R=K.R,X=e=>e-14,A=[2,14.6],B=[25.5,20.4],n=q?6:16,p=f=>[X(A[0]+(B[0]-A[0])*f),A[1]+(B[1]-A[1])*f-2.2*Math.sin(Math.PI*f),0];K.beam([X(2),9.8,0],[X(2),14.9,0],.2,KZN.WD);K.beam([X(25.5),klzMG(25.5)-1.2,0],[X(25.5),20.7,0],.2,KZN.WD);for(let k=0;k<n;k++){const a=p(k/n),b=p((k+1)/n);K.beam(a,b,.05,'#4a3e34');if(q<2&&k){const w=.8,h=1.1;for(const g of[-9,9])K.poly([a,[a[0]+w,a[1]+w*(b[1]-a[1])/(b[0]-a[0]),0],[a[0]+w*.5,a[1]-h,0]],KZN.FL[(k+(R()*3|0))%6],0,[a[0],a[1],g]);}}};
// ---- 斜面の段の家：正面（+x）が街の側。x=24−e ----
HSTY.kzs=(K,sp,i)=>{const R=K.R,q=K.q,w=sp[1],X=e=>24-e,B=[];let y=0,e=i===6?17.4:13.9+R()*.8,z0=-w/2,z1=w/2,first=1;
  while(y<22.5&&B.length<8){const h=first?(i===6?10.2:R()<.5?4.6:7.4):(R()<.22?6.2:3.1)+.05,y1=y+h,eb=Math.min(36,Math.max(e+4,kzGe(Math.min(23.8,y1+.4))+1.4)),n=Math.max(1,Math.round(h/HSH3)),g=R()<.4?2:1,b=hzB(K,X(eb),X(e),z0,z1,y,y1,1,1,{n,tp:R()<.35?.98:.95,tpm:g});B.push(b);
    const S=K.side(b,0),L=S.L/2,vis=first?Math.max(klzMG(e)+.4,.6):y;b.du=(R()-.5)*L;for(let k=0;k<n;k++){const yy=y+k*HSH3+(first&&i!==6?h-n*HSH3:0);if(yy+.4<vis-1.2)continue;const door=!first&&k===0;if(door&&q<2)K.door(S,b.du,1.1,2.1,{y:y+.05,fc:'#a08c6c'});const o={sk:u=>door&&Math.abs(u-b.du)<1.4};if(R()<.6)hzRow(K,S,yy+.6,-L+.35,L-.35,1.8,.75,1.85,o);else hzRow(K,S,yy+.7,-L+.5,L-.5,2.5,1.2,1.4,o);for(const s of[2,3]){const Q=K.side(b,s),l=Q.L/2;hzRow(K,Q,yy+.7,s===2?-l+.4:l-3.6,s===2?-l+3.6:l-.4,1.6,.7,1.5,{});}}
    hzLip(K,b,i===6&&first?.02:.4,[1.1,1.09,1.06]);if(q<2){if(R()<.5&&!first)K.awn(S,b.du,y+2.75,2.6+R()*2,1.6,{post:0,dr:.45});if(R()<.35&&n>1)K.balc(S,L*.3,y+3.2,Math.min(4,L),1.3,'#b9a582',{solid:R()<.5});}
    // 次の段：前を引っこめ、横も少しずらす
    y=y1;first=0;e=Math.min(eb-2.6,e+(i===6&&B.length===1?4.6:h/3.1*2.1+.5+R()*.9));const r=R();if(z1-z0>8){if(r<.3)z0+=1.2+R()*2;else if(r<.6)z1-=1.2+R()*2;else if(r<.75){z0=-w/2;z1=w/2;}}}
  for(let k=0;k+1<B.length;k++){const a=B[k],b=B[k+1];if(q>1)continue;/* 段の屋上の、暮らしの物と外の階段 */const x=(b.x1+a.x1)/2,D=K.D;if(a.x1-b.x1<1.2)continue;for(let m=0;m<2;m++){const z=a.z0+1+(a.z1-a.z0-2)*D(),r=D();if(Math.abs(z-b.du)<1.1)continue;if(r<.3){K.box(x-.4,a.y1,z-.9,x+.4,a.y1+.45,z+.9,'#a8906a');for(let j=0;j<3;j++)K.bush(x,a.y1+.4,z-.6+j*.6,.45,KZK.GN[j]);}else if(r<.5)K.line(x,a.y1,z-1.4,z+1.4,['#f0e4cc','#d98a52','#8fa8a4','#e0c070']);else if(r<.65)K.jar(x,a.y1,z,.8);else if(r<.8)K.barrel(x,a.y1,z,.8,KZK.TK[1]);else K.crate(x,a.y1,z,.8);}
    if(R()<.7&&b.y1-b.y0<4){const S=K.side(b,0),s=R()<.5?1:-1,l=S.L/2;if(l>3.6)K.stair(S,s*(l-3.9),s*(l-.3),b.y0,b.y1,.95,1.05,1);}}
  const T=B[B.length-1];kzTop(K,T);if(R()<.6)kzPole(K,T,4+R()*5);if(i%3===1){const r=Math.min(T.x1-T.x0,T.z1-T.z0)*.3;K.dome((T.x0+T.x1)/2,T.y1,(T.z0+T.z1)/2,r,r*.9,r,1.05,1);}if(i%3===2)K.tank((T.x0+T.x1)/2,T.y1,T.z0+1.6,2,KZK.TK[i%4]);if(q<2)K.beam([X(20),2,z0-.3],[X(33),24.4,z0-.3],.24,KZK.IR);};
// ---- 斜面の小物：0 石段、1 段の畑。x=e−25 ----
HSTY.kzv=(K,sp,i)=>{const X=e=>e-25,q=K.q,R=K.R;
  if(i===0){const n=q===2?6:q?12:34,P=[];for(let k=0;k<n;k++){const a=13.4+23*k/n,b=13.4+23*(k+1)/n,y=Math.max(1.8,klzMG(b)+.25);K.box(X(a),Math.max(0,klzMG(a)-1.6),-1.25,X(b),y,1.25,k%2?'#e2d0a8':'#d4be92');P.push([X(b),y]);}for(const g of[-1,1]){const s=q?3:5;kzRail(K,P.filter((_,k)=>k%s===0||k===n-1).map(p=>[p[0],p[1],g*1.2]),KZK.IR,1,3);}for(const e of[14,24.5,36])kzLamp(K,X(e),klzMG(e)+.2,1.35,3);}
  else if(i===1){const w=sp[1]/2-.1,Y=[4.4,7.6,10.8,14,17.2,20.4,23];for(let k=0;k<Y.length;k++){const y=Y[k],e=kzGe(y-2.7),f=Math.min(36,(k+1<Y.length?kzGe(Y[k+1]-2.7):35)+.6);K.box(X(e),Math.max(0,y-4),-w,X(f),y,w,k%2?'#c8ac7c':'#d2b88a',0,{top:'#7a5a3c',tm:0});if(q<2)K.box(X(e)-.05,y,-w,X(e)+.3,y+.3,w,'#e2d0a8');const d=f-.6-e,c=Math.min(3,(R()*3.5)|0),m=q===2?2:q?4:7;if(d>.7)for(let j=0;j<m;j++){const z=-w+.8+(2*w-1.6)*(j+.5)/m;if(q===2)K.box(X(e+.5),y,z-1.4,X(f-.8),y+.7,z+1.4,KZK.GN[c%3]);else if(c===3)K.box(X(e+.6),y,z-.35,X(f-.9),y+.9,z+.35,'#b39a56');else{const r=q?1:Math.max(1,Math.min(4,Math.round(d/1.7)));for(let v=0;v<(q?Math.min(3,Math.ceil(d/2.4)):r);v++)K.bush(X(e+.4+d*(v+.5)/(q?Math.min(3,Math.ceil(d/2.4)):r)),y,z,.5+K.D()*.2,KZK.GN[(c+(v+j)%2)%3]);}}if(!q&&k%2){K.beam([X(e+.4),y,w-.5],[X(e+.4),y+2.4,w-.5],.12,KZN.WD);K.beam([X(e+.4),y,-w+.5],[X(e+.4),y+2.4,-w+.5],.12,KZN.WD);K.beam([X(e+.4),y+2.4,w-.5],[X(e+.4),y+2.4,-w+.5],.1,KZN.WD);}}
    if(q<2)for(let k=0;k<6;k++){const a=kzGe(Y[k]-2.7),b=kzGe(Y[k+1]-2.7);K.beam([X(a+.3),Y[k],w-1],[X(b+.1),Y[k+1]+.4,w-1],.34,KZN.WD);}}};
for(const k of['kzr','kzj','kzk','kzs','kzv'])HSNR[k]=1.7;
// ---- 並べる ----
function* kzMoat(c){const M=yield*klzMoatG(),R=rng(3307),Y=c.h+KLZH+KLZQ,pk=A=>A[Math.floor(R()*A.length)],at=(t,e)=>{const r=klzTab(KLZ.RO,t)+e;return[c.x+Math.cos(t)*r,c.z+Math.sin(t)*r];},H=(s,i)=>HSDEF[s][i][2]*HSH3+.3;
  const put=(s,i,t,e,yaw,w,wall,acc,sd,dp)=>{const D=HSDEF[s][i],p=at(t,e);hsAdd(c,s,p[0],Y,p[1],yaw,D[0],w||D[1],H(s,i),Y-(dp||2),wall||'#ffffff',acc||'#d98a52',sd,i);};
  // ふちの曲がりに沿った向き
  const nr=t=>{const a=at(t-.004,0),b=at(t+.004,0);return Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;};
  for(const[t,k,s]of M.B){yield;put('kzj',k,t,18,nr(t),0,pk(KZC.W),pk(KZC.OR),s);}
  for(const[t,w,i,s]of M.S){yield;put('kzs',i,t,24,nr(t)+Math.PI,w,pk(KZC.W),pk(R()<.5?KZC.RF:R()<.5?KZC.GN:KZC.OR),s);}
  for(const[t,k,s]of M.V){yield;put('kzv',k,t,25,nr(t),0,0,0,s);}
  for(const[t,e,d,w,n,ty,s]of M.C){yield;const p=at(t,e);hsSeat(c,['kza','kzt','kzb','kzm','kzg'][ty],p[0],p[1],nr(t)+(ty===3?Math.PI:0),d,w,n*HSH3+.3,pk(KZC.W),pk(R()<.6?KZC.RF:KZC.OR),s,{dp:3});}
  for(const[t,e,k,s]of M.L){yield;const p=at(t,e),n=nr(t);if(k===0)hsSeat(c,'kzb',p[0],p[1],n,4.4,5.4,3.4,pk(KZC.W),pk(KZC.OR),s,{dp:3});else if(k===1){const D=HSDEF.hss[Math.floor(s*6)],q=at(t,11.6);hsAdd(c,'hss',q[0],Y+1.75,q[1],n+Math.PI,2.8,D[1],D[2]*HSH3+.3,Y,'#ffffff',pk(KZN.FL),s,Math.floor(s*6));}else if(k===2){const q=at(t,6.9),y=groundH(q[0],q[1]);hsTree(c,[0,2,5,3,2][Math.floor(s*5)],q[0],q[1],.8+s*.4,s,{G:()=>y});}else put('kzk',0,t,14,n,0,0,0,s);}
  // 街の外ふちの石垣と道：8m ずつ、ふちに沿って
  let a=0,p=at(0,4.2),k=0;const st=(t,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);for(let i=1;i<=9000;i++){const t=i/9000*Math.PI*2,q=at(t,4.2);if(st(t,q)<8&&i<9000)continue;if(k%8===0)yield;const m=(a+t)/2,l=st(t,q);if(klzGate(m,klzTab(KLZ.RO,m))>124){const near=M.B.some(b=>Math.abs(Math.atan2(Math.sin(b[0]-m),Math.cos(b[0]-m)))*820<22);const o=at(m,0),u=Math.atan2(q[1]-p[1],q[0]-p[0])-Math.PI/2;hsAdd(c,'kzr',o[0],Y,o[1],u,5,l+.35,H('kzr',0),Y-1.5,'#ffffff','#ffffff',R(),near?0:[0,1,2,0,1,2,3][k%7]);}k++;a=t;p=q;}}
