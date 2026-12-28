/* 谷底の2つの街の家（2026-12-28）。作者の指示「崖の岩と同じ材料から切り出して作った住宅で、崖にこびりつくような建築物。
   デザインは弐瓶勉ふうに無骨さとナウシカの造形が合わさった、ポストアポカリプス世界の建築」。家の道具（js/house.js）のあとに読む。
   決まり：板や煉瓦は使わず、1つの岩から切り出した一体の胴。無骨さ＝分厚い石の塊・深い縦の溝窓・持ち送り・むき出しの太い管。
   ナウシカ的な所＝裾のしぼりと上のふくらみ、窓の上に重なる殻のひさし、背骨のような峰。とがり屋根・のこぎり形の手すり・光る線は使わない。
   dga 平地の家／dgt 細い塔の家／dgc 崖に付く家（後ろ半分は岩の中、下は持ち送りになって岩へすぼまる） */
HSDEF.dga=[[8,8,1],[8.4,10.4,1],[8,7.6,2],[8.6,10,2],[8.2,8.4,2],[8.4,9.4,3],[8,7.6,3],[8.8,10.8,3],[8.4,8.6,4],[8.2,9.6,2],[8.6,9.2,4],[8.4,8.2,5]];HSMAT.dga=4.3;HSNR.dga=2;
HSDEF.dgt=[[8.6,8.6,6],[9,9,8],[8.2,8.2,7],[9.4,9.4,5]];HSMAT.dgt=4.3;HSNR.dgt=2;
HSDEF.dgc=[[9,8,1],[9.6,9.6,2],[9,7.6,2],[9.6,10.4,1],[9.4,8.6,3],[9.8,10.6,2],[9,8.4,3],[10,9.4,4]];HSMAT.dgc=4.3;HSNR.dgc=2;
const DGH={SK:'#a87b55',IR:'#5d4a3c',RU:'#7b4b34',WD:'#6b4f38',CL:['#a3573c','#5b7478','#b8934c','#c9b591','#6f7350'],WF:[.93,.91,.88]};
/* 一体の胴：L＝[高さ, 奥行きの半分, 幅の半分, ずれx, ずれz, 角ばり]（角ばり 2＝だ円、7＝ほぼ四角）。rb＝縦の溝（本数, 深さ） */
function dgLoft(K,L,o){o=o||{};const q=K.q,n=q>1?8:q?12:(o.n||22),rb=!q&&o.rb,pt=(r,a)=>{const[y,rx,rz,ox=0,oz=0,p=5]=r,c=Math.cos(a),s=Math.sin(a),k=Math.pow(Math.pow(Math.abs(c),p)+Math.pow(Math.abs(s),p),-1/p)*(rb?1-rb[1]*Math.pow(Math.abs(Math.sin(a*rb[0]/2)),8):1);return[ox+c*k*rx,y,oz+s*k*rz];},A=i=>(i+.5)/n*6.2832,R=q>1&&L.length>3?[L[0],L[L.length>>1],L[L.length-1]]:L;
  for(let k=0;k+1<R.length;k++){const a=R[k],b=R[k+1],f=[((a[3]||0)+(b[3]||0))/2,(a[0]+b[0])/2,((a[4]||0)+(b[4]||0))/2],ty=((a[1]-b[1])+(a[2]-b[2]))/2/Math.max(.2,b[0]-a[0]),p=((a[5]||5)+(b[5]||5))/2,sn=v=>{const x=(v[0]-f[0])/((a[1]+b[1])/2),z=(v[2]-f[2])/((a[2]+b[2])/2),u=Math.sign(x)*Math.pow(Math.abs(x),p-1),w=Math.sign(z)*Math.pow(Math.abs(z),p-1),l=Math.hypot(u,w)||1;return[u/l,clamp(ty,-2,2),w/l];},c=o.c||1;
    for(let i=0;i<n;i++)K.poly([pt(a,A(i)),pt(a,A(i+1)),pt(b,A(i+1)),pt(b,A(i))],(a[6]||1)*(i%2&&!q?.97:1.02)*c,o.m==null?1:o.m,f,0,Math.abs(ty)<4?sn:null);}
  const t=R[R.length-1];if(o.cap!==0)K.poly(Array.from({length:n},(_,i)=>pt(t,A(i))),o.top||DGH.WF,1,[t[3]||0,t[0]-4,t[4]||0]);
  const at=y=>{let k=0;while(k+2<L.length&&L[k+1][0]<y)k++;const a=L[k],b=L[k+1],u=clamp((y-a[0])/((b[0]-a[0])||1),0,1),m=(i,d)=>(a[i]==null?d:a[i])*(1-u)+(b[i]==null?d:b[i])*u;return[m(1,0),m(2,0),m(3,0),m(4,0)];};
  const T=L[L.length-1],B={x0:-T[1]+(T[3]||0),x1:T[1]+(T[3]||0),z0:-T[2]+(T[4]||0),z1:T[2]+(T[4]||0),y0:L[0][0],y1:T[0],n:1},M=at((L[0][0]+T[0])/2);
  /* 面の座標 s＝0 正面 1 後ろ 2 右 3 左。角の丸みのぶん、はしは内へ寄せる */
  return{at,B,side:s=>{const b={x0:M[2]-M[0],x1:M[2]+M[0],z0:M[3]-M[1],z1:M[3]+M[1],y0:L[0][0],y1:T[0],n:1};return{L:(s<2?M[1]:M[0])*2,b,s,P:(u,y,e)=>{const[rx,rz,ox,oz]=at(y),w=s<2?rz:rx,v=clamp(Math.abs(u)/w,0,.995),k=Math.pow(1-Math.pow(v,5),1/5),r=(s<2?rx:rz)*k+(e||0);return s===0?[ox+r,y,oz+u]:s===1?[ox-r,y,oz-u]:s===2?[ox-u,y,oz+r]:[ox+u,y,oz-r];}};}};}
/* 殻のひさし：窓や口の上に、まぶたのようにかぶさる */
function dgHood(K,S,u,y,w,h,o,c){const n=K.q?3:6,P=(t,r,k,e)=>S.P(u-Math.cos(t)*w/2*r,y+Math.sin(t)*h*k,e),rf=S.P(u,y,-1.2);for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,ea=o*(.35+.65*Math.sin(a)),eb=o*(.35+.65*Math.sin(b));K.poly([P(a,1,1,ea),P(b,1,1,eb),P(b,1.42,1.62,-.05),P(a,1.42,1.62,-.05)],(c||1.06)*(i%2?.97:1.02),1,rf);if(!K.q)K.poly([P(a,1,1,ea),P(b,1,1,eb),P(b,.93,.86,0),P(a,.93,.86,0)],.55,1,S.P(u,y+h*3,o*.5));}}
/* 曲がった壁の上の、その場所だけの平らな面。窓や入口はこの上に作る（曲面のまま作ると、口の形がゆがんで壁にうもれる） */
function dgFlat(S,u,y,w,h){const c=S.P(u,y+h/2,0),a=S.P(u-w/2,y+h/2,0),b=S.P(u+w/2,y+h/2,0),lo=S.P(u,y,0),hi=S.P(u,y+h,0),n0=S.P(u,y+h/2,1),n=[n0[0]-c[0],0,n0[2]-c[2]],l=Math.hypot(n[0],n[2])||1;n[0]/=l;n[2]/=l;const dt=p=>(p[0]-c[0])*n[0]+(p[2]-c[2])*n[2],e=Math.max(0,dt(a),dt(b),dt(lo),dt(hi))+.04,t=[b[0]-a[0],0,b[2]-a[2]],m=Math.hypot(t[0],t[2])||1,k=(dt(hi)-dt(lo))/h*.5;return{L:S.L,b:S.b,s:S.s,P:(v,z,o)=>{const d=e+(o||0)+(z-y-h/2)*k;return[c[0]+t[0]/m*(v-u)+n[0]*d,z,c[2]+t[2]/m*(v-u)+n[2]*d];}};}
// 深い縦の溝窓：両わきに厚い石の縁
function dgSlit(K,S,u,y,w,h,o){o=o||{};S=dgFlat(S,u,y,w,h);K.win(S,u,y,w,h,{k:'plain',fc:'#8c6446',fw:.1});if(K.q>1)return;for(const e of[-1,1])K.slab(S,u+e*(w/2+.17)-.17,y-.18,u+e*(w/2+.17)+.17,y+h+.1,-.4,.26,1.04,1);if(o.hood)dgHood(K,S,u,y+h-.02,w+.7,.5,o.hood);else if(!K.q)K.slab(S,u-w/2-.42,y+h+.06,u+w/2+.42,y+h+.34,-.45,.42,1.08,1);}
// 太い管：床から屋根へ。曲がりは2か所
function dgTube(K,S,u,y0,y1,r,c){if(K.q>1)return;const a=S.P(u,y0,r*.7),b=S.P(u,y1,r*.7),d=S.P(u,y1+.9,-r*1.6);K.beam(a,b,r*2,c||DGH.RU,0);K.beam(b,d,r*2,c||DGH.RU,0);if(!K.q)for(let y=y0+.9;y<y1;y+=2.4)K.slab(S,u-r*1.6,y,u+r*1.6,y+.22,0,r*1.9,DGH.IR,0,1);}
// 屋上の、背の曲がった吸い込み口（風取り）
function dgHorn(K,x,y,z,r,h,a){const q=K.q,ca=Math.cos(a),sa=Math.sin(a),n=q?6:9,R=[[0,1.25,0],[h*.3,.92,0],[h*.62,.86,.25],[h*.86,1,.75],[h,1.12,1.5]].map(([v,k,s])=>({c:[x+ca*s*r,y+v,z+sa*s*r],r:r*k,t:Math.min(1.25,s*.75)})),P=(e,i)=>{const g=i/n*6.2832,u=Math.cos(g)*e.r,v=Math.sin(g)*e.r,ct=Math.cos(e.t),st=Math.sin(e.t);return[e.c[0]+ca*u*ct-sa*v,e.c[1]-u*st,e.c[2]+sa*u*ct+ca*v];};
  for(let k=0;k+1<R.length;k++)for(let i=0;i<n;i++)K.poly([P(R[k],i),P(R[k],i+1),P(R[k+1],i+1),P(R[k+1],i)],1+.05*(k%2),1,[(R[k].c[0]+R[k+1].c[0])/2,(R[k].c[1]+R[k+1].c[1])/2,(R[k].c[2]+R[k+1].c[2])/2],0,p=>{const c=R[k].c;return[p[0]-c[0],(p[1]-c[1])*.2,p[2]-c[2]];});const t=R[R.length-1];K.poly(Array.from({length:n},(_,i)=>P(t,i)),'#2c211b',0,R[2].c);}
// 屋上の暮らし
function dgRoof(K,B,R,k){const q=K.q,y=B.y1,w=B.x1-B.x0,d=B.z1-B.z0;if(w<3||d<3)return;const p=()=>[B.x0+w*(.24+.52*R()),B.z0+d*(.24+.52*R())];
  // 厚い縁（ふぞろい）
  if(q<2){const n=q?8:18,rx=w/2,rz=d/2,cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2,g=R()*6,P=(a,e,h)=>{const c=Math.cos(a),s=Math.sin(a),m=Math.pow(Math.pow(Math.abs(c),5)+Math.pow(Math.abs(s),5),-.2);return[cx+c*m*(rx-e),y+h,cz+s*m*(rz-e)];};for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,h=.5+.3*Math.sin(a*2+g)+(Math.cos(a-g)>.75?.7:0),h1=.5+.3*Math.sin(b*2+g)+(Math.cos(a-g)>.75?.7:0),rf=P((a+b)/2,.2,h/2);K.poly([P(a,-.04,-.1),P(b,-.04,-.1),P(b,-.02,h1),P(a,-.02,h)],1.03,1,rf);K.poly([P(a,.42,0),P(b,.42,0),P(b,.36,h1),P(a,.36,h)],.88,1,rf);K.poly([P(a,-.02,h),P(b,-.02,h1),P(b,.36,h1),P(a,.36,h)],1.12,1,rf);}}
  const[a,b]=p();if(k%3===0){K.dome(a,y-.1,b,w*.26,1.9,d*.24,1.03,1);if(!q)K.win({P:(u,v,e)=>[a+w*.26*.9+(e||0),y+v,b+u],b:{x0:a-1,x1:a+1,z0:b-1,z1:b+1}},0,.35,.8,.9,{k:'plain'});}
  else if(k%3===1)dgHorn(K,a,y,b,.62,2.6,R()*6.28);else{K.box(a-1,y,b-.9,a+1,y+2,b+.9,1.02,1,{top:DGH.WF,tm:1});if(!q)K.on(K.side({x0:a-1,x1:a+1,z0:b-.9,z1:b+.9,y0:y,y1:y+2},0),-.4,y+.05,.4,y+1.6,.04,DGH.WD,10);}
  if(q)return;const[e,f]=p(),r=R();if(r<.28)K.line(B.x0+1,y,B.z0+1,B.z1-1,DGH.CL);else if(r<.5){K.jar(e,y,f,.9,'#a86a48');K.jar(e+.7,y,f+.3,.7,'#8f5a40');}else if(r<.68)K.tank(e,y,f,1.1,'#7d6a58');else if(r<.82)K.bush(e,y,f,.6,'#75803f');}
HSTY.dga=(K,sp,i)=>{const R=K.R,q=K.q,[d,w,n]=sp,H=n*HSH3+.5,a=d/2-.5,b=w/2-.5,sk=[-1,a+.3,b+.3,0,0,6],up=n>1;
  // 胴：裾をしぼり、上の階がふくらんで張り出す
  const v=i%4,ox=v===1?.25:0,L=up?[sk,[0,a+.3,b+.3,0,0,6],[1,a-.05,b-.05,0,0,6],[H*.42,a-.32,b-.3,0,0,5],[H*.56,a+.1,b+.12,ox,0,4.4],[H*.76,a+.36,b+.4,ox,0,4],[H*.93,a+.2,b+.24,ox,0,4.4],[H,a-.12,b-.1,ox,0,5]]:[sk,[0,a+.3,b+.3,0,0,6],[.9,a,b,0,0,6],[H*.66,a+.05,b+.08,0,0,4.6],[H*.92,a-.05,b-.02,0,0,4.6],[H,a-.35,b-.32,0,0,5]];
  const M=dgLoft(K,L,{rb:[v===2?12:16,.05]}),S0=M.side(0),h=b-1.1,du=(R()-.5)*h*.8;
  // 正面の背骨：地面から屋根まで続く厚い石の峰
  if(q<2&&up)for(const e of v===0?[-1,1]:[du>0?-1:1]){const u=e*(b-.75);for(let k=0;k<n*2;k++){const y0=k*H/(n*2),y1=y0+H/(n*2)*.93,o=.34+.42*Math.sin((k+1)/(n*2+1)*3.1);K.slab(S0,u-.42,y0,u+.42,y1,-.3,o,k%2?1:1.06,1);}}
  // 入口：深い石の口と殻のひさし
  const D0=dgFlat(S0,du,0,1.9,2.4);K.door(D0,du,1.2,2.15,{fc:'#8c6446',st:'#a17a58'});if(q<2){for(const e of[-1,1])K.slab(D0,du+e*.95-.27,-.6,du+e*.95+.27,2.5,-.5,.55,1.05,1);dgHood(K,D0,du,2.35,2.5,.85,1.15,1.08);if(!q)K.slab(S0,du-1.1,-.8,du+1.1,.1,0,1.25,.98,1);}
  for(let s=0;s<4;s++){const S=M.side(s),e=S.L/2-1.15,m=Math.max(2,Math.round(S.L/2.5));for(let k=0;k<n;k++){const y=k*HSH3+(k?.9:1.05);if(k&&R()<.24&&!(s===0)){/* 横に長い、目のような窓 */const F=dgFlat(S,0,y+.3,2.6,.62);K.win(F,0,y+.3,2.6,.62,{k:'plain',fc:'#8c6446',fw:.1});if(q<2)dgHood(K,F,0,y+.86,3.4,.5,.75);continue;}
    for(let j=0;j<m;j++){const u=-e+2*e*(j+.5)/m,r=R();if(s===0&&k===0&&Math.abs(u-du)<1.9||r<.2)continue;dgSlit(K,S,u,y-(r>.8?.4:0),r>.6?.46:.66,r>.8?2.1:1.35,{hood:(j+k+s)%3===0?.55:0});}}
    if(up&&q<2&&s!==1){/* 張り出した階を受ける持ち送り */const y=H*.5,m2=Math.max(2,Math.round(S.L/1.9));for(let j=0;j<m2;j++){const u=-e-.4+(2*e+.8)*j/(m2-1);K.slab(S,u-.2,y-.55,u+.2,y+.35,-.4,.3,.96,1,q);}}}
  // 横に付いた無骨な塊（張り出しの部屋・水の箱）
  if(q<2){const s=2+(i&1),S=M.side(s),y=up?H*.6:.9,u=(R()-.5)*1.5;K.slab(S,u-1.1,y,u+1.1,y+1.9,-.3,1.05,1.03,1);K.slab(S,u-.8,y-.7,u+.8,y,-.3,.6,.92,1);if(!q)K.win({...S,P:(a1,b1,c1)=>S.P(a1,b1,1.05+(c1||0))},u,y+.5,.5,.9,{k:'plain'});
    dgTube(K,M.side(3-(i&1)),b*.3*(i%3-1),.2,H-.4,.17+.06*(i%2));if(n>2)dgTube(K,M.side(1),1.2,.2,H*.7,.24,'#6a5a4c');}
  dgRoof(K,M.B,R,i);if(!q&&R()<.4)K.awn(S0,du,3.2,2.4,1.2,{});};
HSTY.dgt=(K,sp,i)=>{const R=K.R,q=K.q,[d,,n]=sp,H=n*HSH3+.5,r=d/2-.7,L=[[-1,r+.6,r+.6,0,0,2.6],[0,r+.6,r+.6,0,0,2.6],[H*.1,r-.1,r-.1,0,0,2.6],[H*.42,r-.75,r-.75,0,0,2.4],[H*.62,r-.55,r-.55,.1,0,2.3],[H*.74,r+.25,r+.25,.25,0,2.2],[H*.84,r+.35,r+.35,.3,0,2.2],[H*.94,r-.2,r-.2,.25,0,2.2],[H,r-1.1,r-1.1,.2,0,2.2]];
  const M=dgLoft(K,L,{rb:[10,.07],n:24}),at=y=>M.at(y);
  const SD=a=>({L:2,b:M.B,s:0,P:(u,y,e)=>{const[x,,ox]=at(y),t=a+u/Math.max(1,x);return[ox+Math.cos(t)*(x+(e||0)),y,Math.sin(t)*(x+(e||0))];}});
  // 重なる殻：下のふちが外へ反った板が、段になって胴を包む
  if(q<2)for(const[y0,y1,f]of[[H*.16,H*.33,.75],[H*.36,H*.52,.6],[H*.66,H*.86,.5]]){const m=q?9:18,c0=R()*6;for(let k=0;k<m;k++){const a=k/m*6.2832,b=(k+1)/m*6.2832,g=t=>y0+.5*Math.abs(Math.sin(t*2.5+c0));if(Math.cos(a-c0)>.86)continue;const P=(t,y,e)=>{const[x,,ox]=at(y);return[ox+Math.cos(t)*(x+e),y,Math.sin(t)*(x+e)];},rf=[0,(y0+y1)/2,0];K.poly([P(a,g(a),f),P(b,g(b),f),P(b,(y0+y1)/2,f*.42),P(a,(y0+y1)/2,f*.42)],1.05,1,rf);K.poly([P(a,(y0+y1)/2,f*.42),P(b,(y0+y1)/2,f*.42),P(b,y1,.04),P(a,y1,.04)],1.01,1,rf);if(!q)K.poly([P(a,g(a),f),P(b,g(b),f),P(b,g(b)+.3,0),P(a,g(a)+.3,0)],.5,1,[0,y0+20,0]);}}
  // 背びれと太い管
  if(q<2)for(const a of[Math.PI,Math.PI-1.9]){const S=SD(a);for(let k=0;k<n;k++){const y0=k*H/n+.1;K.slab(S,-.34,y0,.34,y0+H/n*.94,-.4,.75-.35*Math.abs(k/n-.45),k%2?1:1.06,1,q);}}
  dgTube(K,SD(1.75),.0,.2,H*.7,.26);
  for(let k=0;k<n;k++){const m=k>n*.7?7:5;for(let j=0;j<m;j++){if(k===0&&j===0||R()<.3)continue;const S=SD(j/m*6.2832+k*.35);dgSlit(K,S,0,k*HSH3+.9,.46,k%2?1.9:1.3,{hood:(j+k)%4===0?.5:0});}}
  // 頭の帯の窓
  if(q<2){const m=q?8:14;for(let j=0;j<m;j++){const S=dgFlat(SD((j+.5)/m*6.2832),0,H*.87,1.1,.7);K.win(S,0,H*.87,1.1,.7,{k:'plain'});}}
  const S=dgFlat(SD(0),0,0,1.9,2.4);K.door(S,0,1.15,2.1,{fc:'#8c6446',st:'#a17a58'});if(q<2){dgHood(K,S,0,2.3,2.3,.8,1,1.08);for(const e of[-1,1])K.slab(S,e*.92-.24,-.6,e*.92+.24,2.4,-.6,.5,1.04,1);}
  dgHorn(K,.2,H-.1,0,.8,3.2,i*1.7);if(q<2)K.beam([.9,H-.2,.7],[1.1,H+4.5,.8],.16,DGH.IR,0);};
HSTY.dgc=(K,sp,i)=>{const R=K.R,q=K.q,[d,w,n]=sp,H=n*HSH3+.6,a=d/2-.3,b=w/2-.5;/* 後ろ（-x）は岩の中。y<0 は岩へすぼまる根（床から根の先まで、置くときに決めた深さに伸びる） */
  const L=[[-1,a*.3,b*.34,-a*.78,0,2.4,.8],[-.72,a*.5,b*.6,-a*.55,0,2.6,.86],[-.4,a*.78,b*.86,-a*.24,0,3,.92],[-.08,a+.12,b+.2,0,0,4,.97],[.25,a+.16,b+.24,0,0,4.4],[.5,a-.1,b,0,0,4.4],[H*.5,a+.02,b+.1,0,0,4],[H*.8,a+.1,b+.16,-.05,0,3.6],[H*.95,a-.2,b-.1,-.15,0,3.8],[H,a-.6,b-.45,-.2,0,4]];
  const M=dgLoft(K,L,{rb:[14,.05]}),S=M.side(0),h=b-1.05;
  // 前の張り出し床と厚い手すり
  if(q<2){K.slab(S,-b*.94,-.3,b*.94,.12,-.6,1.5,.98,1);const m=q?3:6;for(let k=0;k<m;k++){const u=-b*.94+(k+.5)*b*1.88/m,ww=b*1.88/m*(k===1?.3:.46);K.slab(S,u-ww,.1,u+ww,.75+.25*(k%3===0),1.2,1.5,1.04,1);}for(let k=0;k<3;k++){/* 床を受ける骨：床の先から、岩へすぼまる根まで */const u=(k-1)*b*.62,P=(y,e,s,m)=>S.P(u*(m||1)+s*.22,y,e),A=s=>P(-.25,1.4,s),B=s=>P(-.25,-.3,s),C=s=>P(-.8,-.35,s,.45);for(const s of[-1,1])K.poly([A(s),B(s),C(s)],.9,1,B(0));K.poly([A(-1),A(1),C(1),C(-1)],.96,1,B(0));}}
  const du=(i%3-1)*h*.55;const D=dgFlat(S,du,.12,1.6,2.1);K.door(D,du,1.1,2.05,{fc:'#8c6446',st:'#a17a58'});if(q<2)dgHood(K,D,du,2.25,2.3,.75,.95,1.08);
  for(const s of[0,2,3]){const Z=M.side(s),e=s?a*.62:h,m=s?2:Math.max(2,Math.round(w/2.6));for(let k=0;k<n;k++)for(let j=0;j<m;j++){const u=s?(s===2?-1:1)*(-.2+j*e*.95)*1:-e+2*e*(j+.5)/m,r=R();if(!s&&!k&&Math.abs(u-du)<1.7||r<.16)continue;dgSlit(K,Z,u,k*HSH3+1,r>.6?.46:.64,r>.8?1.9:1.3,{hood:(j+k+s)%2===0?.55:0});}}
  // 横にふくらむ小部屋（繭のような）
  if(q<2&&i%2===0){const s=i%4?-1:1,z=s*(b+.35),y=H*.42;K.dome(-a*.15,y,z,1.7,1.5,1.5,1.03,1);const P=(t,r,y1)=>[-a*.15-(1-r)*1.4+Math.cos(t)*1.7*r,y1,z+Math.sin(t)*1.5*r-(1-r)*s*1.2];const m=q?6:12;for(let k=0;k<m;k++){const t=k/m*6.2832,t1=(k+1)/m*6.2832;K.poly([P(t,1,y),P(t1,1,y),P(t1,.35,y-1.7),P(t,.35,y-1.7)],.92,1,[-a*.15,y-.6,z]);}if(!q)K.win({P:(u,v,e)=>[-a*.15+u,v,z+s*(1.42+(e||0))],b:{x0:-1,x1:1,z0:z-1,z1:z+1}},0,y+.15,.6,.6,{k:'plain'});}
  // 岩にそって上る峰と管
  if(q<2){for(const e of[-1,1]){const u=e*(b-.55);for(let k=0;k<n*2;k++){const y0=.3+k*(H-.3)/(n*2);K.slab(S,u-.32,y0,u+.32,y0+(H-.3)/(n*2)*.92,-.3,.42-.1*(k%2),k%2?1:1.06,1,q);}}dgTube(K,M.side(i&1?2:3),(i&1?1:-1)*a*.35,.2,H-.3,.2);}
  dgRoof(K,{...M.B,x0:M.B.x0+1.5},R,i+1);if(!q&&R()<.45)K.awn(S,du,3.1,2.3,1.3,{});if(!q)K.jar(a+.75,.1,-b*.6,.7,'#a86a48');};
