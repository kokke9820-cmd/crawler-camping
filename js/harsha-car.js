'use strict';
/* ==== ハルシャの軽車両：最初に借りる小型運搬車と、その外側の部品（作者の指示 2026-12-29「最初に借りる見本車両を徹底的にブラッシュアップしてください。ハルシャの軽車両としてのデザインになるようにして。」） ====
   街の3つの形から性質を取る：
   ・墜落した船 … 前。青い外板。不ぞろいに割った板と本物の溝、丸い角の窓、丸い目（5つの穴）、四角い安定板、白い蛇腹の管
   ・街を囲む土の壁 … 横と屋根のふち。黄土色のなめらかな厚い壁、頭の丸い深いくぼみ、せり出した丸いふちと短い縦の筋、下へ太くなる控え壁
   ・大門 … 後ろとバンパー。角の丸い赤茶の太い枠とびょう、黒い格子の扉
   どれも1つずつ貼る大型ブロック（専用の胴体は作らない。マイクロバスの指示 2026-12-20 と同じ）。塗れる面は BAC の印、金具・布・ガラスは決まった色。
   座標は x＝面の外へ、y＝上、z＝横（m。真ん中が0）。描く道具は ends-kit.js・rv-kit.js・bus-arr.js。起動の組み立てで描くので start.js より前に読む */
const HSC={EA:'#d9c9a2',BL:'#8badc2',TE:'#b5877a',WH:'#cfcabb',CL:'#d8cdb0',ST:'#56738a',SH:'#5c6472',DK:'#22262b'};
/* ---- 面の道具 ---- S(u,v,e)＝面の上の点（u 横、v 高さ、e 面からの浮き） */
const hsFlat=x=>(u,v,e)=>[x+e,v,u];
// baShell と同じ、角の丸い前の面
const hsBull=(A,hw,R)=>{const X=baX(A),f=hw-R,S=(u,v,e)=>{const a=Math.abs(u),s=Math.sign(u)||1;if(a<=f)return[X(v)+e,v,u];const t=(a-f)/R;if(t>Math.PI/2)return[X(v)-R-(a-f-R*Math.PI/2),v,s*(hw+e)];return[X(v)-R+(R+e)*Math.cos(t),v,s*(f+(R+e)*Math.sin(t))];};S.f=f;S.U=f+R*Math.PI/2+Math.max(0,Math.min(...A.map(p=>p[0]).slice(1,-2))-R+.08);S.R=R;return S;};
// 船の外板：不ぞろいに割った板を1枚ずつ高さを変えて持ち上げ、すき間を溝にする。no＝よける所 [u0,u1,va,vb]、kv＝折れ目の高さ
function hsTiles(K,S,u0,u1,va,vb,o){o=o||{};let q=o.q||1;const rn=()=>rvH(q++,o.q||1),G=[BAC.M,BAC.M,BAC.L,BAC.M,BAC.D],mx=o.mx||.62,g=o.g||.011,no=o.no||[],kv=o.kv||[];
  const hit=(a,b,c,d)=>no.some(n=>a<n[1]&&b>n[0]&&c<n[3]&&d>n[2]);
  const put=(a,b,c,d)=>{const w=b-a,h=d-c;if(w<.035||h<.035)return;const e=.012+.013*rn(),cc=G[Math.floor(rn()*5)],cu=S.f!=null&&(Math.abs(a)>S.f-.01||Math.abs(b)>S.f-.01)?Math.max(1,Math.ceil(w/.16)):1,R=[],bv=.008;
    for(let i=0;i<=cu;i++){const u=a+g/2+(w-g)*i/cu;R.push([S(u,c+g/2,-.01),S(u,c+g/2+bv,e),S(u,d-g/2-bv,e),S(u,d-g/2,-.01)]);}K.rings(R,cc);
    // 板の中：盛り上がった細い線と、短い刻み
    const k=rn(),m=(a+b)/2;if(w>.2&&h>.14){if(k<.3){const y=c+h*(.3+.4*rn());K.rings([a+w*.15,a+w*(.5+.3*rn())].map(u=>[S(u,y-.012,e-.005),S(u,y-.012,e+.012),S(u,y+.012,e+.012),S(u,y+.012,e-.005)]),BAC.L);}
      else if(k<.5){for(let i=0;i<3;i++){const u=a+w*(.25+.12*i);K.rings([c+h*.25,c+h*.6].map(y=>[S(u-.008,y,e-.004),S(u+.008,y,e-.004),S(u+.008,y,e+.007),S(u-.008,y,e+.007)]),BAC.E);}}
      else if(k<.62)for(const [i,j] of[[.12,.16],[.88,.16],[.12,.84],[.88,.84]])K.tube(S(a+w*i,c+h*j,e-.004),S(a+w*i,c+h*j,e+.009),.011,RVC.PL,6);}};
  const go=(a,b,c,d,n)=>{const w=b-a,h=d-c;for(const y of kv)if(c<y-.02&&d>y+.02){go(a,b,c,y,n);go(a,b,y,d,n);return;}
    const H=hit(a,b,c,d);if(H&&(w<.1&&h<.1||n>9))return;if(!H&&n>0&&(w<mx&&h<mx*.62&&rn()<.75||n>7||w<.2&&h<.2)){put(a,b,c,d);return;}
    if(w>h*1.25){const m=a+w*(.34+.32*rn());go(a,m,c,d,n+1);go(m,b,c,d,n+1);}else{const m=c+h*(.34+.32*rn());go(a,b,c,m,n+1);go(a,b,m,d,n+1);}};go(u0,u1,va,vb,0);}
// 角の丸い四角の輪かく（u,v の列）
const hsRR=(cu,cv,w,h,r,n)=>{const P=[];n=n||5;r=Math.min(r,w/2,h/2);for(const [x,y,s] of[[cu+w/2-r,cv-h/2+r,-1],[cu+w/2-r,cv+h/2-r,0],[cu-w/2+r,cv+h/2-r,1],[cu-w/2+r,cv-h/2+r,2]])for(let k=0;k<=n;k++){const t=(s+k/n)*Math.PI/2;P.push([x+r*Math.cos(t),y+r*Math.sin(t)]);}return P;};
// 船の丸い角の窓：太い枠・内側の黒いゴム・ガラス・映り込み・びょう。S の面に沿って曲がる
function hsPort(K,S,cu,cv,w,h,r,o){o=o||{};const f=o.f||.07,t=o.t||.07,c=o.c||BAC.L,O=hsRR(cu,cv,w,h,r),I=hsRR(cu,cv,w-f*2,h-f*2,Math.max(.02,r-f)),J=hsRR(cu,cv,w-f*2-.05,h-f*2-.05,Math.max(.015,r-f-.025)),at=(A,e)=>A.map(([u,v])=>S(u,v,e)),n=O.length;
  const band=(A,B,cc)=>{const F=[];for(let i=0;i<n;i++){const j=(i+1)%n,m=[0,1,2].map(q=>(A[i][q]+A[j][q]+B[i][q]+B[j][q])/4),ctr=S(cu,cv,-.6);F.push(polyFace([A[i],A[j],B[j],B[i]],cc,ctr));}K.P.push(partOf(F));};
  const o0=at(O,-.02),o1=at(O,t-.015),o2=at(O.map(([u,v])=>[cu+(u-cu)*(1-.03/w),cv+(v-cv)*(1-.03/h)]),t),i2=at(I,t),i0=at(I,.02);band(o0,o1,c);band(o1,o2,c);band(o2,i2,c);
  {const F=[];for(let i=0;i<n;i++){const j=(i+1)%n;F.push(polyFace([i2[i],i2[j],i0[j],i0[i]],c,[0,1,2].map(q=>i2[i][q]*2-S(cu,cv,t)[q])));}K.P.push(partOf(F));}
  band(at(I,.024),at(J,.024),ENC.RB);
  // ガラス：真ん中から縦に細く分けて、曲面でも割れないようにする
  if(o.gl!==0){const j=J.map(p=>S(p[0],p[1],.02)),m=S(cu,cv,.02),F=[];for(let i=0;i<n;i++)F.push(polyFace([m,j[i],j[(i+1)%n]],o.g||ENC.GL,S(cu,cv,-.5)));K.P.push(partOf(F));
    if(w>.3&&h>.25)for(const [s,k] of[[-.22,.09],[-.03,.035]]){const q=(a,b)=>S(cu+w*a,cv+h*b,.026);K.P.push(partOf([polyFace([q(s-.08,-.3),q(s-.08+k,-.3),q(s+.06+k,.33),q(s+.06,.33)],'#5f8798',S(cu,cv,-.5))]));}}
  if(o.nut!==0){const L=(w+h)*2-r*1.7,k=Math.max(6,Math.round(L/(o.st||.24)));for(let i=0;i<k;i++){const a=O[Math.floor(i/k*n)],b=I[Math.floor(i/k*n)],u=(a[0]+b[0])/2,v=(a[1]+b[1])/2;K.tube(S(u,v,t-.008),S(u,v,t+.01),.013,RVC.PL,6);}}
  for(let i=1;i<=(o.bar||0);i++){const u=cu-w/2+w*i/(o.bar+1);K.tube(S(u,cv-h/2+f*.5,t+.03),S(u,cv+h/2-f*.5,t+.03),.012,RVC.IR2,6);}
  if(o.bar)for(const v of[cv-h*.2,cv+h*.2])K.tube(S(cu-w/2+f*.5,v,t+.045),S(cu+w/2-f*.5,v,t+.045),.012,RVC.IR2,6);}
// 船の目：丸い台に5つの穴
function hsEye(K,S,u,v,r){const F=K.sub(p=>{const a=S(u+p[2],v+p[1],p[0]);return a;}),d=(y,z,x0,x1,q,c)=>F.tube([x0,y,z],[x1,y,z],q,c,22);d(0,0,-.02,.05,r,BAC.L);d(0,0,.03,.062,r*.86,BAC.M);for(let i=0;i<5;i++){const t=i/5*TAU+Math.PI/2,y=Math.sin(t)*r*.5,z=Math.cos(t)*r*.5;d(y,z,.05,.085,r*.24,BAC.D);d(y,z,.08,.092,r*.165,HSC.DK);}d(0,0,.05,.08,r*.17,BAC.D);d(0,0,.07,.086,r*.09,HSC.DK);for(let i=0;i<10;i++){const t=(i+.5)/10*TAU;F.tube([.045,Math.sin(t)*r*.92,Math.cos(t)*r*.92],[.06,Math.sin(t)*r*.92,Math.cos(t)*r*.92],.012,RVC.PL,6);}}
/* ---- 土の壁 ---- くぼみ：頭の丸い開いた所。z0〜z1 の1枠を描く */
// 枠の輪かく：半分の幅 r、足もと y0、頭のてっぺん y1
const hsArcP=(m,r,y0,y1)=>{const P=[[m-r,y0]],c=y1-r;for(let i=0;i<=12;i++){const t=Math.PI*(1-i/12);P.push([m+Math.cos(t)*r,c+Math.sin(t)*r]);}P.push([m+r,y0]);return P;};
// 控え壁のように下へ太くなる厚み
const hsBat=(b,h)=>y=>h*(.62+.38*Math.pow(Math.max(0,Math.min(1,(b-y)/(2*b))),1.6));
function hsBay(K,a,c,b,h,A,dep,back){const T=hsBat(b,h),G=BAC.M,f=[],g=[],m=(a+c)/2,Q=(v,cc,r,B)=>B.push(polyFace(v,cc,r)),V=(y,z)=>[T(y),y,z],P=A.slice(),y0=P[0][1],ys=[-b,y0,...P.slice(1,8).map(p=>p[1]),b].filter((y,i,q)=>!i||y>q[i-1]+.004);
  // 左右の柱
  for(const s of[-1,1]){const e=s<0?a:c,x=y=>{if(y<=y0)return m;const p=P.slice(1,8).find(p=>p[1]>=y-1e-6);return p?(s<0?p[0]:2*m-p[0]):m;};for(let i=0;i<ys.length-1;i++){const u=ys[i],v=ys[i+1];if(v<=y0+1e-6)Q([V(u,e),V(u,m),V(v,m),V(v,e)],G,[-1,(u+v)/2,(e+m)/2],f);else if(u<P[7][1]-1e-6)Q([V(u,e),V(u,u<=y0+1e-6?P[0][0]*(s<0?1:0)+(s>0?2*m-P[0][0]:0):x(u)),V(v,x(v)),V(v,e)],G,[-1,(u+v)/2,e],f);else Q([V(u,e),V(u,m),V(v,m),V(v,e)],G,[-1,(u+v)/2,(e+m)/2],f);}}
  // くぼみの内がわ：角を丸めた明るいふちと、暗い奥
  const cy=(y0+P[7][1])/2,In=k=>P.map(([z,y])=>[m+(z-m)*k,y0+(y-y0)*(1-(1-k)*.5)]);const I=In(.93);
  for(let i=0;i<P.length;i++){const j=(i+1)%P.length,p=P[i],q=P[j],u=I[i],w=I[j],r=[.0,cy,m],o=v=>[2*v[0]-r[0],2*v[1]-r[1],2*v[2]-r[2]],e=.035;Q([V(p[1],p[0]),V(q[1],q[0]),[T(w[1])-e,w[1],w[0]],[T(u[1])-e,u[1],u[0]]],BAC.L,[-.6,p[1]+(p[1]-cy)*.6,p[0]+(p[0]-m)*.6],f);Q([[T(u[1])-e,u[1],u[0]],[T(w[1])-e,w[1],w[0]],[-dep,w[1],w[0]],[-dep,u[1],u[0]]],i===P.length-1?BAC.M:BAC.D,o([0,(u[1]+w[1])/2,(u[0]+w[0])/2]),g);}
  if(back){const n=I.length,o=[-dep,cy,m];for(let i=0;i<n;i++){const p=I[i],q=I[(i+1)%n];g.push(polyFace([o,[-dep,p[1],p[0]],[-dep,q[1],q[0]]],HSC.SH,[-dep-1,cy,m]));}}
  K.P.push(partOf(f),partOf(g));}
function hsWall(K,w,b,h,back,fill){const n=Math.max(1,Math.round(w*2)),s=w*2/n,T=hsBat(b,h);for(let i=0;i<n;i++){const a=-w+s*i,c=a+s,m=(a+c)/2,r=Math.min(.31,s*.34);hsBay(K,a,c,b,h,hsArcP(m,r,-b*.56,b*.72),back?.02:.0,back);if(fill)rvFix(K,()=>fill(m,r*.93,-b*.56,b*.72,i));}
  // 上下と左右のふた
  {const F=[],y=[-b,-b*.5,0,b*.5,b];for(const e of[-1,1]){F.push(polyFace([[0,-b,e*w],...y.map(v=>[T(v),v,e*w]),[0,b,e*w]],BAC.D,[0,0,0]));F.push(polyFace([[0,e*b,-w],[T(e*b),e*b,-w],[T(e*b),e*b,w],[0,e*b,w]],e>0?BAC.L:BAC.D,[0,0,0]));}K.P.push(partOf(F));}
  // 控え壁：区切りごとに、足もとが張り出す
  for(let i=0;i<=n;i++){const z=clamp(-w+s*i,-w+.07,w-.07),q=.07;K.rings([[-b,.075,1.25],[-b*.45,.04,1.05],[b*.35,.02,.9],[b*.86,.006,.8]].map(([y,e,k])=>[[T(y)-.03,y,z-q*k-.02],[T(y)+e,y,z-q*k],[T(y)+e,y,z+q*k],[T(y)-.03,y,z+q*k+.02]]),BAC.M);}
  // ふちの下の短い縦の筋、足もとの幅木
  for(let i=0;i<w*2/.13;i++){const z=-w+.06+i*.13+.05*rvH(i,3);if(z>w-.05||rvH(i,7)<.3)continue;const l=.05+.13*rvH(i,5);K.panel(b-.02-l,b-.03,z-.007,z+.007,T(b*.9)+.004,BAC.E,.002,.002);}
  K.panel(-b,-b+.1,-w,w,h+.035,BAC.D,.02,.01);rvFix(K,()=>K.rowZ(-b+.05,-w+.12,w-.12,h+.035,.5,.016,RVC.PL));}
// くぼみの中身：棚と缶・巻いた布・縄と水入れ
const hsFill=(K,h)=>(m,r,y0,y1,i)=>{const x=.02,F=K;for(const y of[y0+.0,y0+.62])F.cbox(x,y,m-r+.005,h*.75,y+.03,m+r-.005,.005,RVC.WD);
  if(i%3===0){rvCan(F,x+.01,y0+.03,m-.13,HSC.ST,.62);rvCan(F,x+.01,y0+.03,m+.1,RVC.GN,.62);rvRoll(F,x+.09,y0+.74,m-r+.05,m+r-.05,.075,HSC.CL);rvRoll(F,x+.08,y0+.88,m-r+.09,m+r-.09,.06,HSC.ST);}
  else if(i%3===1){rvRoll(F,x+.09,y0+.12,m-r+.03,m+r-.03,.08,HSC.ST);rvRoll(F,x+.09,y0+.28,m-r+.05,m+r-.05,.075,HSC.CL);rvRoll(F,x+.08,y0+.42,m-r+.05,m+r-.05,.06,HSC.TE);rvCoil(F,x,y0+.82,m,.12);}
  else{F.tube([x+.09,y0+.03,m-.02],[x+.09,y0+.46,m-.02],.12,HSC.WH,16);for(const y of[.09,.4])F.tube([x+.09,y0+y,m-.02],[x+.09,y0+y+.025,m-.02],.125,RVC.IR,16);F.tube([x+.09,y0+.45,m-.02],[x+.09,y0+.5,m-.02],.05,RVC.CU,10);rvCrate(F,x,x+.17,y0+.65,y0+.86,m-r+.07,m+r-.08);}
  F.tube([h*.72,y0+.5,m-r],[h*.72,y0+.5,m+r],.011,RVC.IR2,6);};
/* ---- 布 ---- 骨の間でたるむ、丸い幌 */
const hsHoop=(hw,h,y0,n)=>[...Array(n+1).keys()].map(i=>{const t=Math.PI*(1-i/n),c=Math.cos(t),s=Math.sin(t);return[Math.sign(c)*Math.pow(Math.abs(c),.55)*hw,y0+(h-y0)*Math.pow(s,.62)];});
const HST={
 hs_cab:['船の外板の運転台（丸い角の窓）',[4.24,2.3,.82],(K,w,b,h)=>{const G=BAC,yL=b-.74,A=[[h-.02,-b],[h,-b+.3],[h-.03,-b+.42],[h-.17,yL-.04],[h-.17,yL],[h-.0,yL+.05],[h+.02,yL+.16],[h-.05,yL+.34],[h-.2,b-.2],[h-.46,b-.04],[h-.6,b]],R=.66,S=hsBull(A,w,R),U=S.U;baShell(K,A,w,R,{c:k=>k===4||k===5?G.D:G.E});
   const y0=-b+.42,yc=(y0+yL)/2,H=yL-y0-.05,ww=(S.f-.05),n=Math.max(1,Math.round(S.f*2/1.4)),cw=S.f*2/n;
   for(let i=0;i<n;i++){const u=-S.f+cw*(i+.5);hsPort(K,S,u,yc,cw-.1,H,.2,{f:.075,t:.075});const s=u<0?-1:1,p=S(u+s*(cw*.3),yc-H/2+.03,.09),q=S(u-s*.12,yc+H*.18,.09);rvFix(K,()=>{K.tube(S(u+s*cw*.3,yc-H/2+.03,.04),p,.026,RVC.DK,8);K.tube(p,q,.011,RVC.DK,5);K.tube(S(u+s*.05,yc-H*.16,.06),S(u-s*.26,yc+H*.4,.06),.013,'#1b1b1a',5);});}
   for(const s of[-1,1])hsPort(K,S,s*(S.f+R*.8),yc,R*1.12,H,.2,{f:.07,t:.07});
   hsTiles(K,S,-U,U,-b+.02,y0-.02,{q:11,mx:.5,kv:[-b+.3]});hsTiles(K,S,-U,U,yL+.16,b-.05,{q:23,mx:.56,kv:[yL+.34,b-.2],no:n>1?[[-.34,.34,yL+.16,yL+.34]]:[]});
   // ひさしの明るい帯と、下の細かい刻み
   {const N=28;for(const [a,c,e,cc] of[[yL+.045,yL+.16,.03,G.L]])K.rings([...Array(N+1).keys()].map(i=>{const u=-U+2*U*i/N;return[S(u,a,-.01),S(u,a+.012,e),S(u,c-.012,e),S(u,c,-.01)];}),cc);for(let u=-U+.1;u<U-.05;u+=.17)K.rings([yL+.055,yL+.15].map(y=>[S(u-.01,y,.02),S(u+.01,y,.02),S(u+.01,y,.042),S(u-.01,y,.042)]),G.D);}
   if(n>1){for(let i=-2;i<=2;i++)hsPort(K,S,i*.125,yL+.25,.1,.13,.05,{f:.018,t:.05,nut:0});}
   // 屋根の投光器2つ
   for(const s of[-1,1]){const z=s*Math.min(1.12,w*.55),F=rvAt(K,h-.42);rvFix(F,()=>{F.cbox(-.16,b-.1,z-.05,.02,b+.03,z+.05,.01,RVC.IR2);});rvAt(F,-.06).lampR(b+.1,z,.12,.12,0,RVC.IR);rvFix(F,()=>F.tube([-.1,b+.1,z],[-.05,b+.1,z],.09,RVC.IR2,14));}}],
 hs_nose:['船の外板の丸い鼻（丸い目）',[4.24,1.5,1.06],(K,w,b,h)=>{const G=BAC,A=[[h-.42,-b],[h-.14,-b+.26],[h-.02,-b+.56],[h,-.02],[h,b-.2],[h-.06,b-.06],[h-.2,b]],R=.7,S=hsBull(A,w,R),U=S.U,lu=Math.min(S.f*.86,S.f-.05),ly=.08;baShell(K,A,w,R,{c:k=>k===5||k===6?G.M:k===0?G.D:G.E});
   const r=Math.min(.36,w*.2),e0=S.f>.9;if(e0)hsEye(K,S,0,.12,r);
   // 灯り：丸い窓と同じ太い枠の奥
   for(const s of[-1,1]){const u=s*lu;hsPort(K,S,u,ly,.56,.56,.28,{f:.075,t:.09,gl:0});const p=S(u,ly,0);K.sub(q=>[p[0]+q[0]-.03,q[1],q[2]]).lampR(ly,p[2],.185,.07,0,RVC.IR);const u2=s*(S.f+R*.95);hsPort(K,S,u2,ly,.2,.42,.1,{f:.04,t:.06,g:ENC.AM,nut:0});}
   // 低い格子の口
   const gy=-b+.46,gw=Math.min(.95,S.f*.7),F=rvAt(K,baX(A)(gy)+.0);hsPort(K,S,0,gy,gw*2,.3,.13,{f:.05,t:.06,g:HSC.DK,st:.3});rvFix(F,()=>{for(let i=0;i<Math.round(gw*2/.085);i++){const z=-gw+.09+i*.085;if(z<gw-.08)F.panel(gy-.1,gy+.1,z-.012,z+.012,.05,RVC.IR,.005,.003);}});
   hsTiles(K,S,-U,U,-b+.03,b-.21,{q:5,mx:.52,kv:[-b+.26,-b+.56,-.02],no:[...(e0?[[-r*.8,r*.8,.12-r*.8,.12+r*.8]]:[]),...[-1,1].flatMap(s=>[[s*lu-.23,s*lu+.23,ly-.23,ly+.23],[s*(S.f+R*.95)-.08,s*(S.f+R*.95)+.08,ly-.19,ly+.19]]),[-gw+.03,gw-.03,gy-.12,gy+.12]]});
   {const N=26,y=b-.17;K.rings([...Array(N+1).keys()].map(i=>{const u=-U+2*U*i/N;return[S(u,y-.05,-.01),S(u,y-.04,.045),S(u,y+.04,.045),S(u,y+.05,-.01)];}),G.L);}
   rvFix(K,()=>{for(const s of[-1,1])K.path([S(s*.62*S.f-.12,b-.28,.0),S(s*.62*S.f-.1,b-.28,.08),S(s*.62*S.f+.1,b-.28,.08),S(s*.62*S.f+.12,b-.28,.0)],.014,RVC.IR,6,3);});}],
 hs_bump:['大門の枠のバンパー',[5.5,.56,.6],(K,w,b,h)=>{const G=BAC,x0=h-.42;
   // 角の丸い太い枠
   {const N=8,P=[],R=Math.min(.4,w*.4),o=[[-w+0,-.1]];const pt=[];pt.push([-.05,-w+.13]);for(let i=0;i<=N;i++){const t=i/N*Math.PI/2;pt.push([h-.2-R+R*Math.sin(t),-(w-.13-R+R*Math.cos(t))]);}for(let i=N;i>=0;i--){const t=i/N*Math.PI/2;pt.push([h-.2-R+R*Math.sin(t),w-.13-R+R*Math.cos(t)]);}pt.push([-.05,w-.13]);
    K.rings(pt.map(([x,z],i)=>{const a=pt[Math.max(0,i-1)],c=pt[Math.min(pt.length-1,i+1)],d=[c[0]-a[0],c[1]-a[1]],l=Math.hypot(...d),n=[d[1]/l,-d[0]/l];return enRnd([[-.15,-b+.02],[.17,-b+.04],[.2,b-.04],[-.15,b-.02]],.07,3,1).map(([e,y])=>[x+n[0]*e,y,z+n[1]*e]);}),G.M);
    for(let i=1;i<pt.length-1;i++){const [x,z]=pt[i],a=pt[i-1],c=pt[i+1],d=[c[0]-a[0],c[1]-a[1]],l=Math.hypot(...d),n=[d[1]/l,-d[0]/l];if(i%4===2)for(const y of[-b*.55,b*.55]){const e=.19;K.tube([x+n[0]*e,y,z+n[1]*e],[x+n[0]*(e+.03),y,z+n[1]*(e+.03)],.034,G.L,10);}}}
   const F=rvAt(K,h),L=w-.62;F.panel(-b*.62,b*.62,-L,L,.03,G.L,.012,.05);const n=Math.max(2,Math.round(L*2/.42));for(let i=0;i<=n;i++)for(const y of[-b*.36,b*.36]){const z=-L+.08+(L*2-.16)*i/n;K.tube([h+.02,y,z],[h+.055,y,z],.032,G.D,10);}
   rvFix(F,()=>{for(const s of[-1,1])F.shackle(.02,s*Math.min(1.1,L*.62),1.1,RVC.IR);F.panel(-b*.5,b*.5,-.24,.24,.05,RVC.IR2,.012,.04);F.fairlead&&rvAt(F,.03).fairlead(0,0,.17,.8);rvAt(F,.1).hook(-.06,0,.8,RVC.IR);});
   rvFix(K,()=>{const U=K.up(b);for(const s of[-1,1]){const z=s*(L*.72);K.tread&&K.tread(h-.3,h+.06,b+.0,Math.min(z-.3,z+.3),Math.max(z-.3,z+.3),RVC.IR,RVC.RU2);}});}],
 hs_side:['くぼみの並ぶ土の壁（窓の所が開く）',[3,2.3,.24],(K,w,b,h)=>hsWall(K,w,b,h,0,null)],
 hs_nich:['くぼみに荷をしまう土の壁',[1,2.3,.3],(K,w,b,h)=>hsWall(K,w,b,h,1,hsFill(K,h))],
 hs_skir:['船の外板の裾',[2.6,.5,.09],(K,w,b,h)=>{const G=BAC;K.panel(-b,b,-w,w,h*.45,G.E,.006,.06);hsTiles(K,hsFlat(h*.45),-w+.02,w-.02,-b+.05,b-.07,{q:31+Math.round(w*10),mx:.6});K.prof([[0,b-.07],[h+.02,b-.075,.02],[h+.02,b+.0,.02],[0,b+.01]],-w,w,G.L,.01,.01);K.tube([h*.4,-b+.02,-w+.04],[h*.4,-b+.02,w-.04],.022,G.D,8);rvFix(K,()=>{const m=Math.max(1,Math.round(w*2/.9));for(let i=0;i<=m;i++){const z=-w+.1+(w*2-.2)*i/m;K.panel(b-.16,b-.02,z-.03,z+.03,h+.04,RVC.IR,.006,.01);K.nut(b-.05,z,h+.04,.015,RVC.PL);K.nut(b-.12,z,h+.04,.015,RVC.PL);}});}],
 hs_rim:['土の壁のせり出したふち',[3,.44,.32],(K,w,b,h)=>{const G=BAC,sec=[[-.05,-b],[h*.5,-b+.01,.03],[h*.72,-b+.1,.05],[h*.94,-b+.13,.05],[h,.02,.08],[h*.9,b-.05,.08],[h*.5,b,.06],[-.05,b]];K.prof(sec,-w,w,G.M,.05,.004);
   for(let i=0;i<w*2/.115;i++){const z=-w+.05+i*.115+.04*rvH(i,9);if(z>w-.03||rvH(i,2)<.25)continue;const l=.07+.1*rvH(i,4);K.panel(-.02-l*.5,.02+l*.5,z-.006,z+.006,h+.003,G.E,.002,.002);}
   for(let i=0;i<w*2/1.0;i++){const z=-w+.5+i;if(z>w-.1)break;K.cbox(h*.5,-b-.0,z-.05,h*.86,-b+.11,z+.05,.015,G.D);}}],
 hs_gate:['大門の形の後ろ（格子の扉）',[4.4,2.6,.42],(K,w,b,h)=>{const G=BAC,t=Math.min(.42,w*.22),R=Math.min(.62,w*.35),O=(d,x)=>{const P=[],a=w-d,r=Math.max(.05,R-d),T=b-d;P.push([x,-b,-a]);for(let i=0;i<=6;i++){const q=i/6*Math.PI/2;P.push([x,T-r+r*Math.sin(q),-(a-r+r*Math.cos(q))]);}for(let i=6;i>=0;i--){const q=i/6*Math.PI/2;P.push([x,T-r+r*Math.sin(q),a-r+r*Math.cos(q)]);}P.push([x,-b,a]);return P;};
   // 太い枠：外の角と内の角を大きく丸める
   const sk=[[0,0],[0,h-.12],[.05,h-.03],[.12,h],[t-.12,h],[t-.04,h-.05],[t,h-.14],[t,0]].map(([d,x])=>O(d,x)),F=[],m=sk[0].length;for(let i=0;i<sk.length-1;i++)for(let j=0;j<m-1;j++){const v=[sk[i][j],sk[i][j+1],sk[i+1][j+1],sk[i+1][j]],c=O(t/2,h*.5),r=[0,1,2].map(q=>(c[j][q]+c[j+1][q])/2);F.push(polyFace(v,i===0?G.D:i>5?G.D:i===3?G.M:G.L,r));}for(const s of[0,m-1])F.push(polyFace(sk.map(k=>k[s]),G.D,[h*.5,0,sk[0][s][2]*.8]));K.P.push(partOf(F));
   // 大きなびょう
   {const c=O(t/2,h),L=[];for(let j=0;j<c.length-1;j++){const a=c[j],e=c[j+1],l=Math.hypot(e[1]-a[1],e[2]-a[2]),n=Math.max(1,Math.round(l/.42));for(let i=0;i<n;i++)L.push([a[1]+(e[1]-a[1])*(i+.5)/n,a[2]+(e[2]-a[2])*(i+.5)/n]);}for(const [y,z] of L.filter((_,i)=>L.length<14||i<4||i>=L.length-4||i%2===0)){K.tube([h-.01,y,z],[h+.02,y,z],.062,G.D,14);K.tube([h+.01,y,z],[h+.045,y,z],.042,G.L,12);}}
   // 足もとの石の台
   for(const s of[-1,1])K.cbox(-.02,-b,Math.min(s*(w+.02),s*(w-t-.05)),h+.06,-b+.3,Math.max(s*(w+.02),s*(w-t-.05)),.03,G.D);
   // 下の扉：黒い格子の2枚。上は開いたまま
   const a=w-t,y1=-b+1.0;rvFix(K,()=>{K.cbox(.02,-b+.0,-a,h-.12,-b+.1,a,.01,RVC.IR2);for(const s of[-1,1]){const z0=s>0?.02:-a+.02,z1=s>0?a-.02:-.02,E=rvAt(K,.12);E.panel(-b+.1,y1,z0,z1,.03,'#26292c',.006,.02);const nz=Math.max(2,Math.round((z1-z0)/.3));for(let i=0;i<=nz;i++){const z=z0+.03+(z1-z0-.06)*i/nz;E.panel(-b+.1,y1,z-.025,z+.025,.07,RVC.IR2,.008,.004);}for(let i=0;i<=3;i++){const y=-b+.13+(y1+b-.16)*i/3;E.panel(y-.025,y+.025,z0,z1,.085,RVC.IR2,.008,.004);for(let k=0;k<=nz;k++)E.nut(y,z0+.03+(z1-z0-.06)*k/nz,.085,.016,RVC.PL);}for(const y of[-b+.28,y1-.2])E.tube([.05,y-.09,s*(a-.01)],[.05,y+.09,s*(a-.01)],.035,RVC.IR,10);}
     const E=rvAt(K,.2);E.cbox(0,y1-.34,-.16,.05,y1-.24,.16,.01,RVC.IR);E.handle(y1-.3,.0,.2,.05,0,RVC.PL);E.chain&&E.chain([[.0,y1-.05,-a+.05],[.03,y1-.35,-a*.6],[.02,y1-.08,-a*.3]],1,RVC.IR);});
   // 尾灯
   for(const s of[-1,1]){const E=rvAt(K,h+.04);E.lampR(-b+.45,s*(w-t*.5),.085,.06,'#e02818',RVC.IR);E.lampR(-b+.66,s*(w-t*.5),.06,.05,ENC.AM,RVC.IR);}}],
 hs_tarp:['縞の布の幌（骨と低い板の囲い）',[2.2,4.3,2.5],(K,w,b,h)=>{const R=baTop(K),y0=.62,hb=b-.1,n=Math.max(2,Math.round(w*2/.72)),N=22;
   // 囲いの板
   for(const s of[-1,1]){const S=R.sub(p=>[p[2],p[1],s*(b-.1+p[0])]);S.panel(0,y0,-w,w,.05,BAC.D,.008,.02);S.prof([[-.03,y0-.08],[.08,y0-.08,.02],[.08,y0+.02,.02],[-.03,y0+.02]],-w,w,BAC.L,.012,.01);hsTiles(S,hsFlat(.05),-w+.03,w-.03,.04,y0-.1,{q:s>0?41:47,mx:.7});}
   rvFix(R,()=>{const P=hsHoop(hb,h,y0,N);for(let i=0;i<=n;i++){const x=-w+.05+(w*2-.1)*i/n;R.path(P.map(([z,y])=>[x,y-.075,z*.972]),.024,RVC.IR,7,1);for(const s of[-1,1])R.tube([x,.05,s*hb*.985],[x,y0+.03,s*hb*.985],.03,RVC.IR2,8);}
     // 布：骨の間でたるむ。すその少し上まで。青い縞2本
     const M=n*4,i0=2,i1=N-2,at=(k,i)=>{const [z,y]=P[i],t=k/M,x=-w+w*2*t,q=Math.sin(((t*n)%1)*Math.PI),d=.055*q*(.4+.6*Math.sin(i/N*Math.PI)),l=Math.hypot(z/hb,(y-y0)/(h-y0))||1;return[x,y-d*(y-y0)/(h-y0)/l*1.2+.012*Math.sin(i*1.9+k*.7),z-d*z/hb/l*.6];};
     const col=i=>i===4||i===5||i===N-6||i===N-5?HSC.ST:i===7||i===N-8?HSC.TE:HSC.CL,F=[];for(let k=0;k<M;k++)for(let i=i0;i<i1;i++){const v=[at(k,i),at(k+1,i),at(k+1,i+1),at(k,i+1)],r=[v[0][0],y0,0],c=shadeHex(col(i),.96+.06*rvH(k>>2,i));const q=v.map(R.T),z=R.T(r);F.push(polyFace([q[0],q[1],q[2]],c,z),polyFace([q[0],q[2],q[3]],c,z));const u=v.map(p=>R.T([p[0],p[1]-.03,p[2]*.985])),o=R.T([v[0][0],h*4,v[0][2]*4]),d=shadeHex(col(i),.62);F.push(polyFace([u[0],u[1],u[2]],d,o),polyFace([u[0],u[2],u[3]],d,o));}
     const p=partOf(F);p.sm=1;R.P.push(p);
     // すその巻きと、縛る縄
     for(const s of[-1,1]){const [z,y]=P[s<0?i0:i1];rvRoll(R.sub(p=>[p[2],p[1],s*p[0]]),Math.abs(z)+.015,y-.03,-w+.03,w-.03,.07,HSC.CL);for(let i=0;i<=n;i++){const x=clamp(-w+w*2*i/n,-w+.08,w-.08);R.path([[x,y-.08,z*1.02],[x+.02,y0+.14,s*(b-.03)],[x,y0-.05,s*(b+.0)]],.0085,RVC.RP,4,2);}}});}],
 hs_load:['布をかけて縛った屋根の荷',[3,2.8,.7],(K,w,b,h)=>{const R=baTop(K);rvFix(R,()=>{for(const z of[-b*.78,-b*.26,b*.26,b*.78])R.cbox(-w+.02,0,z-.035,w-.02,.05,z+.035,.006,BAC.D);const n=Math.max(3,Math.round(w*2/.3));for(let i=0;i<n;i++){const a=-w+.04+(w*2-.08)*i/n;R.cbox(a+.02,.05,-b+.04,a+.22,.08,b-.04,.005,i%2?RVC.WD:RVC.WD2);}
     for(const s of[-1,1])baRail(R,-w+.04,w-.04,s*(b-.03),.08,.24,BAC.E);const Lx=w*2-.24,x=-w+.12,H=h-.1;baPack(R,x,x+Lx*.46,.08,-b+.12,b*.02,H,HSC.CL);baPack(R,x+.03,x+Lx*.42,.08,b*.08,b-.12,H*.72,HSC.ST);const C=R.sub(p=>[p[2],p[1],p[0]]);rvCrate(C,-b+.14,-b*.2,.08,.08+H*.62,x+Lx*.5,x+Lx*.76);rvCrate(C,-b*.12,b*.42,.08,.08+H*.48,x+Lx*.5,x+Lx*.8);baPack(R,x+Lx*.5,x+Lx*.8,.08,b*.48,b-.12,H*.55,HSC.TE);rvRoll(C,-b*.55,.08+H*.62+.1,x+Lx*.5,x+Lx*.78,.1,HSC.CL);
     for(let i=0;i<Math.floor((b*2-.3)/.36);i++)rvCan(R,x+Lx*.84,.08,-b+.3+i*.36,i%3===1?RVC.GN:HSC.ST,.95);});}],
 hs_fin:['船の四角い安定板（3枚）',[.9,.36,1.5],(K,w,b,h)=>{const G=BAC;K.panel(-b,b,-w,w,.05,G.D,.012,.05);K.bolts(-b+.05,b-.05,-w+.05,w-.05,.05,.3,.014,RVC.PL);for(const [z,H,q,l] of[[-w*.62,1,.13,-.12],[-w*.02,.74,.1,-.09],[w*.52,.52,.085,-.06]]){const T=H*h,s=(k,x)=>[x,k,z+l*x/h*2];K.cbox(.04,-b*.5,z-q*1.05,.15,b*.5,z+q*1.05,.02,G.M);K.rings([[.12,1],[T*.55,.78],[T*.55+.012,.86],[T*.55+.06,.86],[T*.55+.07,.7],[T,.52]].map(([x,k])=>{const c=z+l*x,d=b*.34*k,e=q*k;return[[x,-d,c-e],[x,d,c-e],[x,d,c+e],[x,-d,c+e]];}),G.M);const c=z+l*T;for(const e of[-1,1])K.cbox(T-.01,-.016,c+e*q*.36-.014,T+.13*H,.016,c+e*q*.36+.014,.004,RVC.IR2);K.tube([.1,0,z+q*1.5],[T*.45,0,z+l*T*.45+q*.6],.013,RVC.IR2,6);}}],
 hs_pipe:['船の白い蛇腹の管',[.5,2,.42],(K,w,b,h)=>{const x=h-.16,A=[[-.02,b-.18,0],[x*.7,b-.14,0],[x,b-.34,0],[x,-b+.42,0],[x*.7,-b+.17,0],[-.02,-b+.14,0]],r=Math.min(.14,w*.6);for(const y of[b-.17,-b+.15]){K.panel(y-.19,y+.19,-w+.02,w-.02,.04,BAC.M,.012,.05);K.bolts(y-.15,y+.15,-w+.06,w-.06,.04,.3,.014,RVC.PL);}
   rvFix(K,()=>{K.path(A,r,HSC.WH,14,5);for(let i=0;i<9;i++){const y=b-.5-i*.075;K.tube([x,y-.022,0],[x,y+.022,0],r*1.12,shadeHex(HSC.WH,i%2?.97:.92),18);}for(const y of[-b+.5,-b+.95]){if(y>b-1.2)continue;K.tube([x,y-.03,0],[x,y+.03,0],r*1.1,RVC.IR,18);K.cbox(-.02,y-.025,-.03,x,y+.025,.03,.006,RVC.IR2);}});}]
};
for(const [k,[n,def,f]] of Object.entries(HST)){BKT[k]={g:'車の外装',n,def,dr:0,M:D=>baBlkM(D,f)};BKNOK.add(k);}

/* ================= 最初に借りる車両（SAMPLEV.hauler。js/vehicle.js が呼ぶ） =================
   車台は前と同じ 8×4。部屋・持ち場・家具・足回りの働きは前と同じ物を残し、外側と並べ方を替える。
   履帯は車体の横へ出して床を低くする（前は履帯の上に車体が載り、背の高い箱に見えた） */
const hsPc=(a,b,c)=>({c:[a,b,c],p:'solid'}),HSP={rws:hsPc('#7d8a92','#4a5258','#b5877a'),lookout:hsPc('#cfc09a','#8badc2','#b5877a'),container2:hsPc('#b5877a','#8f6a5f','#d8cdb0'),generator:hsPc('#8badc2','#5d6b74','#d8cdb0'),tank:hsPc('#e0d8c2','#8badc2','#b5877a'),
  sofa:hsPc('#7d9bb0','#d8cdb0','#b5877a'),rug:hsPc('#56738a','#d8cdb0','#a87d69'),bed:hsPc('#d8cdb0','#7d9bb0','#a87d69'),kitchen:hsPc('#d5c8a6','#8badc2','#a87d69')};
function hsHauler(){setSize('S',false);svReset();items=[];newLevels();rect(0,2,0,7,3,1);frect(0,2,0,7,3,2);rebuildOcc();
  Object.assign(CFG,{trk:'rubber',under:false,clear:.45,tw:.66,wr:.38,col:HSC.EA,body:'plain',nose:'none',rear:'flat',railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},paint:{col:HSC.EA}});CFG['endT']={N:{off:1},R:{off:1}}; // 前と後ろの標準の形は出さず、下の部品で組む
  add('bed',2,0,0);add('kitchen',2,3,0);add('door',2,2);add('repair',4,0,2);add('sofa',4,3,0);add('lamp',6,3);add('bridge',6,0,1);add('gunner',5,1,1);add('lookout',7,3,0);add('rug',3,1);
  add('generator',0,0,0);add('tank',0,3,0);
  add('container2',0,1,0);
  add('rws',7,1,0,1);
  for(const o of items)if(HSP[o.t])o.pc=JSON.parse(JSON.stringify(HSP[o.t]));
  for(const [i,j] of[[3,-1],[4,-1],[6,-1],[7,-1],[3,3],[4,3],[5,3],[7,3]])EDG[0].set(i+','+j+',1',{t:'window',st:'tall'});
  const B=[],F=(s,o,n,t,a,b,h,c,f)=>B.push({s,o:o.map(r3),n,t,a,b,h,f:!!f,c:c||HSC.EA,id:B.length+1}),fr=[[1,0,0],[0,0,-1]],bk=[[-1,0,0],[0,0,1]],up=[[0,1,0],[1,0,0]];
  F('hs_cab',[8.12,1.62,2],...fr,4.24,2.3,.82,HSC.BL);F('hs_nose',[8.12,-.28,2],...fr,4.24,1.5,1.06,HSC.BL);F('hs_bump',[8.72,-.9,2],...fr,5.6,.56,.6,HSC.TE);
  for(const s of[1,-1]){const z=s>0?4.1:-.1,n=[[0,0,s],[1,0,0]],q=(k,x0,x1,y,b,h,c,d)=>F(k,[(x0+x1)/2,y,z+s*(d||0)],...n,x1-x0,b,h,c,s<0);
    for(const [k,a,c] of s>0?[['hs_nich',2,3],['hs_side',3,6],['hs_nich',6,7],['hs_side',7,8.06]]:[['hs_nich',2,3],['hs_side',3,5],['hs_nich',5,6],['hs_side',6,8.06]])q(k,a,c,1.27,2.3,k==='hs_nich'?.3:.24);
    q('hs_rim',2,5,2.62,.44,.34);q('hs_rim',5,8.02,2.62,.44,.34);
    for(const [a,c] of[[.35,2.9],[2.95,5.45],[5.5,7.9]])q('hs_skir',a,c,-.44,.46,.08,HSC.BL,.88);}
  F('hs_tarp',[1.0,0,2],...up,2.1,4.24,2.45);F('hs_gate',[-.08,1.12,2],...bk,4.4,2.6,.42,HSC.TE);
  F('hs_load',[4.0,2.9,2],...up,3.6,2.95,.74);F('hs_fin',[2.45,2.9,3.55],...up,.9,.36,1.5,HSC.BL);F('hs_fin',[2.45,2.9,.45],...up,.9,.36,1.5,HSC.BL,true);
  F('hs_skir',[-.36,-.62,2],...bk,4.0,.55,.08,HSC.BL);
  F('hs_pipe',[2.02,1.3,4.42],[0,0,1],[1,0,0],.5,2.1,.42,HSC.BL);
  // 装甲：土の壁と船の外板の裏に、薄い装甲板を入れる（外の形は変えずに、前の車両と同じくらいの防護力にする。貼った部品だけでは防護力にならない）。奥の見えるくぼみと、荷台側の壁には入れない
  for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){const w=wpFace(0,i,j,d);if(w&&w.face!=='back'&&(w.face==='front'||EDG[0].has(i+','+j+',1')))SKIN[0].set(i+','+j+','+d,Object.assign({},SKIN[0].get(i+','+j+','+d),{wa:[0,1,2].map(()=>w.face==='front'?['plates','scrap','ledp']:['plates','scrap'])}));}
  CFG.bk=B;rebuildOcc();buildTrack();tracksToCustom();for(const u of CFG.tracks)u.pc=hsPc('#74736c','#4a4b4a','#b5877a');}
