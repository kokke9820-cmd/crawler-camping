'use strict';
/* ==== 自分で設計したコース（作者の指示 2026-12-28「試験のコースを設計できる機能」） ====
   ・標準コース（js/course.js）と同じ800m四方の場所に、道・地面・坂・岩を、設計の記録から作る。TC.crs が null なら標準コース
   ・記録：{id,name,w:道の幅(m),P:[[u,v]…]道の丸,G:'0…'地面（20mのます40×40）,H:[[u,v,度]…]坂,K:[[u,v,半径]…]岩}。端末の crawlerCourses に入れる
   ・坂と岩は場所で覚える。坂は、いちばん近い道の上にいつも載る（道の形を直しても、坂が宙に残らない）
   ・地面の種類は標準コースと同じ形と走りにくさ。となりの地面とは、なだらかにつなぐ
   設計する画面は js/course-edit.js */
const CUG=40,CUS=TC.LEN/CUG,CUK=[['flat','平地',[186,152,112]],['fine','起伏',[172,136,98]],['big','凸凹',[156,120,86]],['rock','岩場',[134,114,96]],['sand','砂地',[214,178,126]],['mud','泥地',[98,75,53]]];
const CUST=10; // スタートの線：1つ目の丸から20m先（丸と重ねない）
const CUH={10:4,20:5.4,30:8,45:9},CUKEY='crawlerCourses';
const cuLoad=()=>{try{const a=JSON.parse(localStorage.getItem(CUKEY)||'[]');return Array.isArray(a)?a.filter(c=>c&&Array.isArray(c.P)&&c.P.length>=4&&typeof c.G==='string'&&c.G.length===CUG*CUG):[];}catch(e){return[];}};
const cuStore=a=>{try{localStorage.setItem(CUKEY,JSON.stringify(a));return true;}catch(e){return false;}};
const cuNew=()=>({id:'c'+Date.now().toString(36),name:'',w:20,P:[[250,150],[540,150],[660,270],[640,520],[520,650],[270,640],[150,520],[140,260]],G:'0'.repeat(CUG*CUG),H:[],K:[]});
// 丸をなめらかにつないで、2mごとの点の輪にする
function cuCurve(C){const n=C.length,R=[],at=i=>C[(i%n+n)%n];for(let i=0;i<n;i++){const[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],k=(p,q)=>Math.max(1e-3,Math.sqrt(Math.hypot(q[0]-p[0],q[1]-p[1]))),t1=k(a,b),t2=t1+k(b,c),t3=t2+k(c,d);
    for(let s=0;s<24;s++){const t=t1+(t2-t1)*s/24,L_=(p,q,u,v)=>[(p[0]*(v-t)+q[0]*(t-u))/(v-u),(p[1]*(v-t)+q[1]*(t-u))/(v-u)],A=L_(a,b,0,t1),B=L_(b,c,t1,t2),D=L_(c,d,t2,t3),E=L_(A,B,0,t2),F=L_(B,D,t1,t3);R.push(L_(E,F,t1,t2));}}
  const m=R.length;let len=0;const S=[0];for(let i=0;i<m;i++){const p=R[i],q=R[(i+1)%m];len+=Math.hypot(q[0]-p[0],q[1]-p[1]);S.push(len);}
  const N=Math.max(8,Math.round(len/2)),O=[];let j=0;for(let i=0;i<N;i++){const s=len*i/N;while(S[j+1]<s)j++;const t=(s-S[j])/Math.max(1e-6,S[j+1]-S[j]),p=R[j%m],q=R[(j+1)%m];O.push([clamp(p[0]+(q[0]-p[0])*t,18,TC.LEN-18),clamp(p[1]+(q[1]-p[1])*t,18,TC.LEN-18)]);}O.len=len;return O;}
const cuNear=(P,u,v)=>{let b=0,d=1e9;for(let i=0;i<P.length;i++){const e=(P[i][0]-u)**2+(P[i][1]-v)**2;if(e<d){d=e;b=i;}}return[b,Math.sqrt(d)];};
// いちばんきつい曲がりの半径(m)：i のまわり w 点の間
function cuRad(P,i,w){const n=P.length,at=k=>P[(k%n+n)%n];let r=1e9;for(let k=i-w;k<=i+w;k++){const a=at(k-4),b=at(k),c=at(k+4),t=Math.abs(cbWrap(Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0])));if(t>.01)r=Math.min(r,8/t);}return r;}
const cuHillOf=(P,h)=>{const top=CUH[h[2]]||5,run=top/Math.tan(h[2]*Math.PI/180),half=run+4,i=cuNear(P,h[0],h[1])[0];return{i,deg:h[2],top,run,half,k:Math.ceil(half/2)};};
function cuCompile(D){const P=cuCurve(D.P),n=P.length,T=[],B=20;for(let q=0;q<CUG*CUG;q++)T.push(null);
  P.forEach((p,i)=>{for(let a=Math.floor((p[0]-34)/B);a<=(p[0]+34)/B;a++)for(let b=Math.floor((p[1]-34)/B);b<=(p[1]+34)/B;b++)if(a>=0&&b>=0&&a<CUG&&b<CUG)(T[b*CUG+a]||(T[b*CUG+a]=[])).push(i);});
  const H=D.H.map(h=>{const q=cuHillOf(P,h),L_=[];for(let k=-q.k;k<=q.k;k++)L_.push(P[((q.i+k)%n+n)%n]);const c=P[q.i];return Object.assign(q,{L:L_,c,r:q.half+D.w/2+14});});
  const C={D,id:D.id,name:D.name,w:D.w,P,n,len:P.len,T,H,G:Uint8Array.from(D.G,c=>+c),BM:new Map(),ver:(cuCompile.v=(cuCompile.v||0)+1),q:[1e9,0,0]};
  // 岩：置いた岩と、岩場にひとりでに散らばる岩（道のまわりはあける）
  C.K=D.K.map(([u,v,r],i)=>({u,v,r,s:(i*.37+.2)%1,rot:i*2.1}));const R=rng(3301);for(let b=0;b<CUG;b++)for(let a=0;a<CUG;a++){const f=R(),x=R(),z=R(),r=1.6+R()*2.8,s=R(),t=R()*6.28;if(C.G[b*CUG+a]!==3||f>.3)continue;const u=(a+x)*CUS,v=(b+z)*CUS;if(u<16||v<16||u>TC.LEN-16||v>TC.LEN-16||cuRoadOf(C,u,v)<D.w/2+r+7||C.K.some(o=>Math.hypot(o.u-u,o.v-v)<o.r+r+6))continue;C.K.push({u,v,r,s,rot:t});}
  return C;}
// 道の真ん中からの離れ（34mより遠い所は99）
function cuRoadOf(C,u,v){const L_=C.T[clamp(Math.floor(v/20),0,CUG-1)*CUG+clamp(Math.floor(u/20),0,CUG-1)];if(!L_)return 99;const P=C.P,n=C.n;let b=1e9,j=0;for(const i of L_){const e=(P[i][0]-u)**2+(P[i][1]-v)**2;if(e<b){b=e;j=i;}}
  let d=Math.sqrt(b);for(const k of[j-1,j]){const p=P[(k+n)%n],q=P[(k+1)%n],x=q[0]-p[0],z=q[1]-p[1],t=clamp(((u-p[0])*x+(v-p[1])*z)/(x*x+z*z||1),0,1);d=Math.min(d,Math.hypot(u-p[0]-x*t,v-p[1]-z*t));}return Math.min(d,99);}
const cuRoad=(u,v)=>{const q=TC.crs.q;if(q[0]!==u||q[1]!==v){q[2]=cuRoadOf(TC.crs,u,v);q[0]=u;q[1]=v;}return q[2];};
// 坂：道の点の並びに沿って、山形に盛る。[高さ, 坂の上か(0〜1), その坂, 上り口からの距離]
function cuHill(u,v){const C=TC.crs;let h=0,m=0,o=null,ot=0;for(const q of C.H){if(Math.abs(u-q.c[0])>q.r||Math.abs(v-q.c[1])>q.r)continue;const L_=q.L;let b=1e9,j=0;for(let i=0;i<L_.length;i++){const e=(L_[i][0]-u)**2+(L_[i][1]-v)**2;if(e<b){b=e;j=i;}}
    let t=j,d=Math.sqrt(b);for(const k of[j-1,j])if(k>=0&&k<L_.length-1){const p=L_[k],r=L_[k+1],x=r[0]-p[0],z=r[1]-p[1],s=clamp(((u-p[0])*x+(v-p[1])*z)/(x*x+z*z||1),0,1),e=Math.hypot(u-p[0]-x*s,v-p[1]-z*s);if(e<=d+1e-9){d=e;t=k+s;}}
    const w=q.half-Math.abs(t-q.k)*2,e=smooth01((C.w/2+10-d)/7),y=clamp(w/q.run,0,1)*q.top*e;if(w>-3&&e>0)m=Math.max(m,e*smooth01((w+3)/3));if(y>h||!o&&w>-1&&d<C.w/2+3){h=Math.max(h,y);o=q;ot=[w,d];}}return[h,m,o,ot];}
const cuCell=(a,b)=>TC.crs.G[clamp(b,0,CUG-1)*CUG+clamp(a,0,CUG-1)];
const cuZone=(u,v)=>{const a=u+(vnoise(u*.09,v*.09,31)-.5)*11,b=v+(vnoise(u*.09,v*.09,37)-.5)*11;return CUK[cuCell(Math.floor(a/CUS),Math.floor(b/CUS))][0];};
// 凸凹のこぶ：10mのますごとに、決まった形で作る
function cuBump(k,u,v){const M=TC.crs.BM,i0=Math.floor(u/10),j0=Math.floor(v/10);let h=0;for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const id=(k*200+i+20)*200+j+20;let L_=M.get(id);if(!L_){const R=rng(id*7+11);L_=[];let c=k===2?.75:1.35;for(;c>0;c--){if(R()>c)break;L_.push(k===2?{r:2.5+R()*5,h:(R()<.25?-1:1)*(.6+R()*1.9),x:(i+R())*10,z:(j+R())*10}:{r:1.2+R()*2.6,h:.2+R()*.7,x:(i+R())*10,z:(j+R())*10});}M.set(id,L_);}
    for(const o of L_){const d=Math.hypot(u-o.x,v-o.z);if(d<o.r)h+=o.h*(.5+.5*Math.cos(d/o.r*Math.PI));}}return h;}
function cuH(u,v){const C=TC.crs,base=fbm(u/38,v/38,79,2)*.5-.25,x=u/CUS-.5,z=v/CUS-.5,a=Math.floor(x),b=Math.floor(z),s=x-a,t=z-b,K=[cuCell(a,b),cuCell(a+1,b),cuCell(a,b+1),cuCell(a+1,b+1)],W_=[(1-s)*(1-t),s*(1-t),(1-s)*t,s*t],d=cuRoad(u,v)-C.w/2+4.6;
  const[hh,hm]=cuHill(u,v);let y=0;for(let k=1;k<6;k++){let w=0;for(let i=0;i<4;i++)if(K[i]===k)w+=W_[i];if(!w)continue;w=smooth01(w);
    y+=w*(k===1?fbm(u/2.2,v/2.2,81,2)*.28+fbm(u/.9,v/.9,83,1)*.1:k===5?fbm(u/6,v/6,85,2)*.25-.35:k===4?(fbm(u/17,v/26,87,2)*2.2-1.1)*(.35+.65*smooth01((d-6)/20)):k===3?cuBump(3,u,v)*smooth01((d-5)/7)+fbm(u/1.6,v/1.6,91,2)*.24:(q=>cuBump(2,u,v)*q+(1-q)*Math.sin(u*.45)*Math.sin(v*.3+u*.05)*.5)(smooth01((d-7)/8)));}
  return base+y*(1-hm)+hh;}
function cuCol(u,v){const C=TC.crs,k=cuZone(u,v),d=cuRoad(u,v),n=vnoise(u*.35,v*.35,9),w=C.w/2;let c=k==='mud'?[90+n*12,69,48]:k==='sand'?[204+n*10,168,116]:k==='rock'?[138+n*18,116,94]:k==='flat'?[182+n*8,148,108]:k==='big'?[160+n*12,124,88]:[174+n*10,138,99];
  if(d<w&&k!=='mud')c=c.map((q,i)=>q*.62+[138,110,82][i]*.38-8);if(d>w-.7&&d<w+.7)c=k==='mud'?[150,130,104]:[214,204,180];
  const[h,m,o,q]=cuHill(u,v);if(o&&q[1]<w+3&&q[0]>-1){c=[150+n*12,144,134];if(q[0]<1.3||Math.abs(q[0]-o.run)<.8)c=o.deg>=35?[196,84,48]:[222,206,160];}return c;}
// 登れない坂は、道の横のあいている側へよける
function cuPath(lim){const C=TC.crs,P=C.P,n=C.n,off=C.w/2+22,X=new Float32Array(n);for(const h of C.H){if(h.deg<=lim)continue;const s=[1,-1].map(e=>{let m=1e9;for(let k=-h.k;k<=h.k;k+=2){const i=(h.i+k+n)%n,p=P[i],a=P[(i-1+n)%n],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=p[0]+(b[1]-a[1])/l*off*e,v=p[1]-(b[0]-a[0])/l*off*e;m=Math.min(m,u-16,v-16,TC.LEN-16-u,TC.LEN-16-v,...C.K.map(o=>Math.hypot(o.u-u,o.v-v)-o.r-3));P.forEach((q,j)=>{const g=Math.min((j-h.i+n)%n,(h.i-j+n)%n);if(g>h.k+30)m=Math.min(m,Math.hypot(q[0]-u,q[1]-v));});}return m;}),e=s[0]>=s[1]?1:-1;
    for(let k=-h.k-25;k<=h.k+25;k++){const i=(h.i+k+n*2)%n,g=smooth01(1-Math.max(0,Math.abs(k)-h.k-3)/22);if(g>Math.abs(X[i]))X[i]=g*e;}}
  return P.map((p,i)=>{const a=P[(i-1+n)%n],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[clamp(p[0]+(b[1]-a[1])/l*off*X[i],16,TC.LEN-16),clamp(p[1]-(b[0]-a[0])/l*off*X[i],16,TC.LEN-16)];});}
// 走るコースを替える。D＝設計の記録、null＝標準
function cuUse(D){if(TC.crs&&D&&TC.crs.D===D)return;if(!TC.crs&&!D)return;TC.crs=D?cuCompile(D):null;TC.path=null;TC.au=null;if(TC.loc)tcRocks();TER.dirty=true;}
/* ---------- 真上からの絵 ---------- 設計の画面・最初の画面・走っている間の地図で使う */
function cuDraw(g,w,C,o){o=o||{};const k=w/TC.LEN,D=C.D,P=C.P;if(!C.im||C.imv!==C.ver){const c=C.im=document.createElement('canvas');C.imv=C.ver;c.width=c.height=CUG;const q=c.getContext('2d'),I=q.createImageData(CUG,CUG);for(let i=0;i<CUG*CUG;i++)I.data.set([...CUK[C.G[i]][2],255],i*4);q.putImageData(I,0,0);}
  g.save();g.imageSmoothingEnabled=true;g.drawImage(C.im,0,0,w,w);
  // 地面の模様：色だけでは見分けにくいので、種類ごとに形を変える
  g.lineWidth=Math.max(1,1.3*k);for(let b=0;b<CUG;b++)for(let a=0;a<CUG;a++){const t=C.G[b*CUG+a];if(!t)continue;const x=(a+.5+((a*7+b*3)%5-2)*.07)*CUS*k,y=(b+.5+((a*3+b*5)%5-2)*.07)*CUS*k,s=CUS*k;g.strokeStyle=g.fillStyle=t===5?'rgba(40,24,14,.55)':t===4?'rgba(140,96,48,.6)':'rgba(58,38,24,.5)';g.beginPath();if(t===1){g.moveTo(x-s*.3,y);g.quadraticCurveTo(x-s*.15,y-s*.2,x,y);g.quadraticCurveTo(x+s*.15,y+s*.2,x+s*.3,y);g.stroke();}else if(t===2){g.arc(x,y+s*.12,s*.27,Math.PI,0);g.stroke();}else if(t===3){g.moveTo(x-s*.22,y+s*.16);g.lineTo(x-s*.05,y-s*.2);g.lineTo(x+s*.2,y+s*.16);g.closePath();g.fill();}else if(t===4){for(const[p,q]of[[-.2,-.1],[.15,.05],[-.05,.22]]){g.moveTo(x+p*s+s*.05,y+q*s);g.arc(x+p*s,y+q*s,s*.05,0,7);}g.fill();}else{g.moveTo(x-s*.28,y-s*.08);g.lineTo(x+s*.1,y-s*.08);g.moveTo(x-s*.1,y+s*.14);g.lineTo(x+s*.28,y+s*.14);g.stroke();}}
  const road=()=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.closePath();};g.lineJoin='round';road();g.strokeStyle='#fff1d6';g.lineWidth=Math.max(4,D.w*k+3);g.stroke();road();g.strokeStyle='#6e5338';g.lineWidth=Math.max(2,D.w*k);g.stroke();
  // 坂：山形の印と角度
  for(const h of C.H){const n=C.n,W_=Math.max(7,D.w*.62*k);g.strokeStyle=h.deg>=35?'#ff8a5c':'#ffe9bd';g.lineWidth=Math.max(1.6,2.6*k);for(let q=-1;q<=1;q++){const i=(h.i+Math.round(q*h.k*.6)+n)%n,p=P[i],b=P[(i+1)%n],a=Math.atan2(b[1]-p[1],b[0]-p[0]);g.save();g.translate(p[0]*k,p[1]*k);g.rotate(a);g.beginPath();g.moveTo(-W_*.25,-W_*.5);g.lineTo(W_*.25,0);g.lineTo(-W_*.25,W_*.5);g.stroke();g.restore();}
    if(w>200){const p=P[h.i],f=Math.max(14*(o.r||1),15*k),a=P[(h.i+2)%n],l=Math.hypot(a[0]-p[0],a[1]-p[1])||1,x=clamp(p[0]*k+(a[1]-p[1])/l*(D.w*.5*k+f),f*1.4,w-f*1.4),y=clamp(p[1]*k-(a[0]-p[0])/l*(D.w*.5*k+f),f,w-f);g.font=`700 ${f}px ${getComputedStyle(document.body).fontFamily}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=f*.28;g.strokeStyle='rgba(30,20,12,.8)';g.strokeText(h.deg+'°',x,y);g.fillStyle='#fff1d6';g.fillText(h.deg+'°',x,y);}}
  g.fillStyle='#4a3a30';g.strokeStyle='rgba(255,241,214,.7)';g.lineWidth=1;for(const r of C.K){g.beginPath();g.arc(r.u*k,r.v*k,Math.max(2,r.r*k*1.2),0,7);g.fill();if(D.K.length&&C.K.indexOf(r)<D.K.length)g.stroke();}
  if(C.n>50)rcFlag(g,w,P,CUST,D.w,o.r||1);if(w>200*(o.r||1)&&C.n>50){const p=P[CUST],b=P[CUST+2],l=Math.hypot(b[0]-p[0],b[1]-p[1])||1,f=14*(o.r||1),e=D.w*.5*k+f*1.5,x=clamp(p[0]*k+(b[1]-p[1])/l*e*1.25,f*2.6,w-f*2.6),y=clamp(p[1]*k-(b[0]-p[0])/l*e,f,w-f);g.font=`700 ${f}px ${getComputedStyle(document.body).fontFamily}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=f*.28;g.strokeStyle='rgba(30,20,12,.8)';g.strokeText('スタート',x,y);g.fillStyle='#fff1d6';g.fillText('スタート',x,y);}g.restore();}
// スタートの線
function rcFlag(g,w,P,s,W_,r){const k=w/TC.LEN,n=P.length,p=P[s],b=P[(s+2)%n],a=Math.atan2(b[1]-p[1],b[0]-p[0]);g.save();g.translate(p[0]*k,p[1]*k);g.rotate(a);const h=Math.max(8*r,W_*k*.75);g.fillStyle='#1a120c';g.fillRect(-2.6*r,-h-1.5*r,5.2*r,h*2+3*r);g.fillStyle='#fff';g.fillRect(-1.3*r,-h,2.6*r,h*2);g.beginPath();g.moveTo(5*r,-5*r);g.lineTo(13*r,0);g.lineTo(5*r,5*r);g.closePath();g.fillStyle='#fff';g.strokeStyle='#1a120c';g.lineWidth=1.5*r;g.stroke();g.fill();g.restore();}
