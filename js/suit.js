'use strict';
/* ==== パワードスーツ（作者の絵9枚 IMG_1354〜1362。2026-12-19「パワードスーツをイラストから作ってください」） ====
   形は、体の節（頭・胴・上腕・前腕・太もも・すね・足）と武器（右手・左手・腰）に分けて作り、姿勢に合わせて節ごとに置く。
   前が +x、上が +y、右が +z。節の原点は関節。左の節は右を鏡に映して描く。寸法は m（背の高さ約2.2m） */
const PSN={ps_gold:'黄金の機械鎧',ps_steel:'白鋼の鋲鎧',ps_olive:'顔なしの重鎧',ps_rock:'赤い目の岩鎧',ps_sand:'つば兜の砂鎧',ps_psi:'赤眼鏡の灰鎧',ps_mono:'一つ目の赤鎧',ps_scar:'箱肩の赤鎧',ps_hunch:'前かがみの赤鎧'};
const PSJ={hipY:1.0,hipZ:.18,th:.48,sh:.7};
// 1着ずつの体のバランス：tz・tx＝胴の幅・厚み、shY・shZ＝肩の高さ・開き、ua＝上腕の長さ、uS・fS・tS・sS＝上腕・前腕・太もも・すねの大きさ、lean＝前かがみ、hd＝頭[前, 高さ, 大きさ, うつむき]、sp＝脚の開き
const PSB0={tz:.94,tx:1,shY:1.65,shZ:.4,ua:.36,uS:1,fS:1.08,tS:1,sS:1,lean:0,sp:.17};
const PSBD={ps_gold:{tz:.84,shZ:.385,uS:1.04,hd:[.02,1.72,.96,-.02,-1.0]},ps_steel:{al:1.05,gS:1.12,shY:1.64,hd:[.02,1.67,.92,.02,.3]},ps_olive:{al:1.05,shY:1.64,uS:1.04,hd:[0,1.67,1.1,.1,.1]},ps_rock:{tz:1.02,shY:1.53,shZ:.385,uS:.98,tS:1.1,sS:1.1,hd:[.03,1.62,1.26,.04,.25]},
 ps_sand:{shY:1.62,hd:[.07,1.67,.98,.16,.3]},ps_psi:{gS:1.2,uS:1.02,fS:1.12,hd:[.1,1.66,1.0,.1,.35]},ps_mono:{gS:1.18,tz:.84,shZ:.365,uS:.96,fS:1.04,hd:[.05,1.71,1.04,.06,.4]},ps_scar:{al:1.03,tz:1.04,shZ:.45,uS:1,fS:1.14,hd:[.1,1.515,1.1,.1,.25]},ps_hunch:{al:1.02,gS:1.26,lean:.2,uS:1.12,hd:[.13,1.635,1.16,.1,.3]}};
for(const k in PSBD)PSBD[k]=Object.assign({},PSB0,PSBD[k]);
const PSK={bk:'#121212',gy:'#6a7078',dk:'#34383e',lt:'#a8aeb2',gd:'#c89a2c',gd2:'#8a6418'};
// 断面の表面：rows＝[y, 前, 後ろ, 横, 中心x, 中心z, 角ばり]。y の順はどちらでもよい
function psS(rows){const up=rows[rows.length-1][0]>rows[0][0],R=up?rows:rows.slice().reverse();
  const at=y=>{let i=0;while(i<R.length-2&&y>R[i+1][0])i++;const a=R[i],b=R[i+1],t0=clamp((y-a[0])/((b[0]-a[0])||1),0,1),t=t0*.45+t0*t0*(3-2*t0)*.55;return[0,1,2,3,4,5,6].map(q=>{const d=q===6?1:0,A=a[q]==null?d:a[q],B=b[q]==null?d:b[q];return A+(B-A)*t;});};
  const P=(y,a,o)=>{const [,xf,xb,rz,cx,cz,p]=at(y),c=Math.cos(a),s=Math.sin(a),rx=c>0?xf:xb,e=v=>Math.sign(v)*Math.pow(Math.abs(v),p);o=o||0;const n=Math.hypot(c*rz,s*rx)||1;return[cx+rx*e(c)+o*c*rz/n,y,cz+rz*e(s)+o*s*rx/n];};
  return{at,P,y0:R[0][0],y1:R[R.length-1][0]};}
// 布の体：しわの寄った筒
function psCloth(G,rows,col,wr,n,m){const S=psS(rows);n=Math.round((n||16)*1.4);m=Math.round((m||14)*1.35);wr=wr==null?.008:wr;const L=S.y1-S.y0;
  skin(G.out,G.M,[...Array(n+1)].map((_,i)=>[...Array(m)].map((_,q)=>{const t=i/n,a=q/m*6.2832,y=S.y0+L*t;return S.P(y,a,wr*1.7*(.75-1.6*Math.abs(Math.sin(i*.95+Math.sin(a*2+i*.31)*1.5+.7*Math.sin(a*3-i*.22)))+.35*Math.sin(a*4+i*1.7)));})),i=>shadeHex(col,[1,.96,1.04,.98][i%4]));G.out[G.out.length-1].mt=1;return S;}
/* 装甲の殻：表面 S の上に、高さ y0〜y1（横の位置 u＝-1〜1 で変えられる）・向き a（度）±w（度）の板。ふちは丸い縁。
   o＝面からの浮き、bulge＝ふくらみ、fl＝[上, 下]のふちの反り、cr＝角の丸み、rim＝縁の太さ（0＝なし）、deep＝縁の厚み */
function psShell(G,S,o,col){const D=Math.PI/180,nx=o.nx||14,ny=o.ny||8,f=(v,u)=>typeof v==='function'?v(u):v,cr=o.cr==null?.16:o.cr,a0=(o.a||0)*D,w0=o.w*D,fl=o.fl||[0,0],full=o.w>=179,r=t9Rn(Math.round(Math.abs(o.seed||17))+1),jit=o.j==null?.0018:o.j*.4;
  const off=v=>o.o+(v<.3?fl[1]*Math.pow((.3-v)/.3,2):v>.7?fl[0]*Math.pow((v-.7)/.3,2):0)+(o.bulge||0)*Math.sin(Math.PI*clamp(v,0,1));
  const pt=(u,v,e)=>{const w=full?w0:w0*(1-cr*Math.pow(Math.abs(2*v-1),5)),y=f(o.y0,u)+(f(o.y1,u)-f(o.y0,u))*v;return S.P(y,a0+u*w,off(v)+(e||0));};
  const J=[...Array(ny+1)].map(()=>[...Array(nx+1)].map(()=>(r()-.5)*2*jit)),g=[];
  for(let i=0;i<=ny;i++){g.push([]);for(let k=0;k<=nx;k++)g[i].push(G.M(...pt(-1+2*k/nx,i/ny,full&&k===nx?J[i][0]:i&&i<ny&&(full||k&&k<nx)?J[i][k]:0)));}
  const F=[];for(let i=0;i<ny;i++)for(let k=0;k<nx;k++){const u=-1+2*(k+.5)/nx,v=(i+.5)/ny,y=f(o.y0,u)+(f(o.y1,u)-f(o.y0,u))*v,ref=S.P(y,a0+u*w0,-.06),q=1+(v-.5)*.16+(r()-.5)*.022;F.push(polyFace([g[i][k],g[i][k+1],g[i+1][k+1],g[i+1][k]],shadeHex(col,q),G.M(...ref)));}
  G.out.push(partOf(F));
  if(o.rim!==0){const R=o.rim||.011,rc=o.rc||shadeHex(col,.72);
    if(full)for(const v of[0,1])sweepTube(G.out,G.M,[...Array(nx+1)].map((_,k)=>pt(-1+2*k/nx,v,-R*.1)),R,5,rc);
    else{const E=[];for(let k=0;k<=nx;k++)E.push([-1+2*k/nx,0]);for(let i=1;i<=ny;i++)E.push([1,i/ny]);for(let k=nx-1;k>=0;k--)E.push([-1+2*k/nx,1]);for(let i=ny-1;i>=0;i--)E.push([-1,i/ny]);
      sweepTube(G.out,G.M,E.filter((_,i)=>nx<11||i%2===0||i===nx||i===nx+ny||i===2*nx+ny).map(([u,v])=>pt(u,v,-R*.15)),R,5,rc);
      if(o.deep!==0){const dp=o.deep||.03,Q=[],rf=G.M(...pt(0,.5,0));for(let k=0;k<E.length-1;k++)Q.push(polyFace([G.M(...pt(...E[k],0)),G.M(...pt(...E[k+1],0)),G.M(...pt(...E[k+1],-dp)),G.M(...pt(...E[k],-dp))],shadeHex(col,.55),rf));G.out.push(partOf(Q));}}}
  // 板の上の点 (u,v) に面を向けた描く道具
  const k=(u,v,l)=>{const e=.04,p=pt(u,v,l||0),U=v3.sub(pt(u+e,v),pt(u-e,v)),V=v3.sub(pt(u,Math.min(1,v+e)),pt(u,Math.max(0,v-e))),c=S.at(clamp(p[1],S.y0,S.y1));let N=v3.cross(U,V);if(v3.dot(N,[p[0]-c[4],0,p[2]-c[5]])<0)N=v3.mul(N,-1);return G.fc(p,U,V,N);};
  const sh={pt,k,col,G};
  sh.st=(L,ty,c,q)=>{for(const [u,v,s] of L)psStud(k(u,v),ty,(s||.022)*(q||1),c||col);return sh;};
  sh.row=(v,n,s,ty,c,u0,u1)=>{u0=u0==null?-.86:u0;u1=u1==null?.86:u1;return sh.st([...Array(n)].map((_,i)=>[n>1?u0+(u1-u0)*i/(n-1):(u0+u1)/2,v,s]),ty,c);};
  sh.cl=(u,n,s,ty,c,v0,v1)=>{v0=v0==null?.1:v0;v1=v1==null?.9:v1;return sh.st([...Array(n)].map((_,i)=>[u,n>1?v0+(v1-v0)*i/(n-1):.5,s]),ty,c);};
  // ペンで引いたような短い傷
  sh.scr=(n,sd,s)=>{const q=t9Rn(Math.round(Math.abs(sd||5))+2);for(let i=0;i<n*3.6;i++){const K=k(-.9+1.8*q(),.05+.9*q()),t=q()*3,l=(.004+.0085*q())*(s||1),C=Math.cos(t)*l,Z=Math.sin(t)*l;K.poly([[-C-.0012,-Z],[C-.0012,Z],[C+.0012,Z+.001],[-C+.0012,-Z+.001]],-.004,.0025,shadeHex(col,.42));}return sh;};
  // 縦長の黒いすき間の列
  sh.slot=(n,u0,u1,v,h,w,tl)=>{for(let i=0;i<n;i++){const K=k(n>1?u0+(u1-u0)*i/(n-1):u0,v),sk=L=>L.map(([a,b])=>[a+b*(tl||0),b]),P=sk(K.rr(-w,w,-h,h,w*.9,3));K.ring(sk(K.rr(-w*1.5,w*1.5,-h-w*.5,h+w*.5,w*1.2,3)),P,-.01,.007,shadeHex(col,1.16));K.poly(P,-.012,.0035,PSK.bk);}return sh;};
  sh.port=(u,v,r,c2,gl)=>{const K=k(u,v);K.ring(K.ci(0,0,r*1.3,16),K.ci(0,0,r*.82,16),-.02,r*.55,c2||shadeHex(col,1.1));K.ring(K.ci(0,0,r*1.05,16),K.ci(0,0,r*.8,16),r*.5,r*.7,shadeHex(c2||col,.8));K.poly(K.ci(0,0,r*.84,14),-.02,r*.12,PSK.bk);if(gl)K.poly(K.ci(0,0,r*.45,10),r*.12,r*.2,gl,{em:1,glow:.35});return sh;};
  sh.line=(L,c,q)=>{sweepTube(G.out,G.M,L.map(([u,v])=>pt(u,v,.001)),q||.0045,5,c||shadeHex(col,.4));return sh;};
  return sh;}
// 鋲：dome＝丸い頭、ring＝目玉のような輪、cone＝盛り上がった段、bolt＝くぼんだ輪のボルト
function psStud(K,ty,s,c){const hi=shadeHex(c,1.14),lo=shadeHex(c,.72),rg=(L,n,cf)=>skin(K.out,K.M,L.map(([r,o])=>K.ci(0,0,s*r,n).map(([a,b])=>[a,b,s*o])),cf);
  if(ty==='ring'){rg([[1.35,-.3],[1.2,.3]],8,lo);K.ring(K.ci(0,0,s,8),K.ci(0,0,s*.62,8),0,s*.62,hi);K.poly(K.ci(0,0,s*.64,8),0,s*.42,'#2a2824');K.poly(K.ci(0,0,s*.36,6),s*.42,s*.66,'#d4d8dc');}
  else if(ty==='cone'){rg([[1.9,-.35],[1.4,.32],[.98,.5],[.78,.95],[.45,1.15]],s>.027?13:8,i=>i===1?lo:i%2?c:hi);K.poly(K.ci(0,0,s*.3,6),s*1.1,s*1.16,'#2c2624');}
  else if(ty==='bolt'){rg([[1.25,-.3],[1.1,.34]],9,hi);{const h=hx(c),rd=h[0]>h[1]*1.9;K.poly(K.ci(0,0,s*.84,9),0,s*.39,rd?shadeHex(c,.42):'#2e3238');K.poly(K.ci(0,0,s*.55,8),s*.39,s*.5,rd?shadeHex(c,.95):'#8a9096');}K.poly(K.ci(0,0,s*.2,6),s*.5,s*.52,'#1c1c1c');}
  else rg([[1.35,-.3],[1.04,.14],[.9,.55],[.35,.96]],8,i=>i===0?lo:i>1?hi:c);}
// 球（半径 rx,ry,rz）
function psBall(G,p,r,col,n){const [a,b,c]=typeof r==='number'?[r,r,r]:r;n=n||14;const e=n<9?4:8;skin(G.out,G.M,[...Array(e+1)].map((_,i)=>{const t=(i+.15)/(e+.3)*Math.PI;return[...Array(n)].map((_,q)=>{const h=q/n*6.2832;return[p[0]+Math.cos(h)*Math.sin(t)*a,p[1]-Math.cos(t)*b,p[2]+Math.sin(h)*Math.sin(t)*c];});}),i=>shadeHex(col,.92+i/e*.18));}
const psTube=(G,ps,r,c,f,n)=>sweepTube(G.out,G.M,f?filPath(ps,f,5):ps,r,n||9,c);
// 蛇腹の管
function psHose(G,ps,r,c,n){const Q=filPath(ps,.2,6),L=[0];for(let i=1;i<Q.length;i++)L.push(L[i-1]+Math.hypot(...v3.sub(Q[i],Q[i-1])));const T=L[L.length-1],at=s=>{let i=0;while(i<L.length-2&&s>L[i+1])i++;const t=clamp((s-L[i])/((L[i+1]-L[i])||1),0,1);return v3.add(Q[i],v3.mul(v3.sub(Q[i+1],Q[i]),t));};
  n=n||Math.round(T/(r*.55));sweepTube(G.out,G.M,[...Array(n*2+1)].map((_,i)=>at(T*i/(n*2))),t=>r*(Math.round(t*n*2)%2?1.1:.86),10,c);}
const psG=P=>T8K(0,0,0,P,1,0,0,0);
// 向きを付けた描く道具：原点 p、前の向き d、上の目安 u
function psO(P,p,d,u){const X=norm(d),Z=norm(v3.cross(X,u||[0,1,0])),Y=v3.cross(Z,X);return T8KM((a,b,c)=>[0,1,2].map(m=>p[m]+X[m]*a+Y[m]*b+Z[m]*c),P,1);}
const psRing=(n,f)=>[...Array(n+1)].map((_,q)=>f(q/n*6.2832));

/* ---- スーツごとの決まり：色（c＝装甲、cl＝布、mt＝金属）・鋲の形・足と腕の形 ---- */
const PSD={
 ps_gold:{c:'#ecba56',cl:'#5c6470',mt:'#5c6470',st:'bolt',bt:'#ecba56',sole:'#5c6470',knee:'ball',th:'split',sh:'split',pa:'dome',gl:'slim',hc:'#ecba56'},
 ps_steel:{c:'#abbccc',cl:'#6b5546',mt:'#7c8890',st:'dome',bt:'#9cabb8',sole:'#6c6a60',knee:'cap',th:'plate',sh:'tall',pa:'flap',gl:'wrap',hc:'#9aa6b0'},
 ps_olive:{c:'#aa9f84',cl:'#54301f',mt:'#6a7078',st:'cone',bt:'#a2977c',sole:'#5c573f',knee:'bump',th:'vent',sh:'tall',pa:'seg',gl:'wrap',hc:'#988e74'},
 ps_rock:{c:'#a68f88',cl:'#a08a6a',mt:'#6e6468',st:'cone',bt:'#a68f88',sole:'#6a5a56',knee:'band',th:'plate',sh:'rock',pa:'low',gl:'big',hc:'#a08a84'},
 ps_sand:{c:'#c8b48c',cl:'#7e7154',mt:'#585c60',st:'ring',bt:'#b8a47e',sole:'#6e6248',knee:'ball',th:'plate',sh:'tall',pa:'flare',gl:'wrap',hc:'#c0ac86'},
 ps_psi:{c:'#9c988e',cl:'#5e4c3a',mt:'#3c4048',st:'dome',bt:'#9c988e',sole:'#5a564c',knee:'bump',th:'plate',sh:'tall',pa:'two',gl:'big',hc:'#7a766c'},
 ps_mono:{c:'#cc2c34',cl:'#6f6b5c',mt:'#50545c',st:'bolt',sc:'#dc444a',bt:'#a8936a',sole:'#7a6a4a',knee:'top',th:'cloth',sh:'mono',pa:'dome',gl:'guard',hc:'#6f6b5c'},
 ps_scar:{c:'#d83040',cl:'#85706c',mt:'#8a9aa2',st:'dome',bt:'#d83040',sole:'#8e836c',knee:'bump',th:'box',sh:'tall',pa:'box',gl:'big',hc:'#8a9aa2'},
 ps_hunch:{c:'#d2363e',cl:'#363a42',mt:'#4c525c',st:'dome',bt:'#d2363e',sole:'#7a2026',knee:'cap',th:'plate',sh:'tall',pa:'bands',gl:'guard',hc:'#3c4048'}};
for(const k in PSD)PSD[k].id=k;
const psC=T=>T.sc||shadeHex(T.c,1.06);
const psSide=(G,x,y,z,e)=>G.fc([x,y,z],[1,0,0],[0,1,0],[0,0,e||1]),psFr=(G,x,y,z,e)=>G.fc([x,y,z],[0,0,1],[0,1,0],[e||1,0,0]);

/* ---- 脚 ---- */
function psThigh(G,T){const c=T.c,C=psC(T),S=psS([[.08,.11,.12,.1],[-.02,.14,.14,.125],[-.1,.155,.15,.14],[-.3,.135,.13,.125],[-.46,.11,.11,.105]]);psCloth(G,[[.1,.11,.12,.11],[.02,.13,.135,.12],[-.1,.14,.135,.125],[-.3,.12,.115,.11],[-.47,.1,.1,.095]],T.cl,.008,15);
  if(T.th==='plate'){const s=psShell(G,S,{y0:u=>-.39+.05*u*u,y1:u=>-.03+.07*u,a:42,w:118,o:.012,fl:[-.012,.022],cr:.12,nx:16,seed:3},c);s.row(.1,5,.021,T.st,C,-.5,.8).cl(.84,3,.02,T.st,C,.3,.85).cl(-.82,2,.018,T.st,C,.3,.7).scr(12,7);}
  else if(T.th==='vent'){const s=psShell(G,S,{y0:-.4,y1:u=>-.05+.05*u,a:36,w:125,o:.014,fl:[.01,.008],nx:16},c);s.slot(9,-.66,.66,.78,.026,.0085).slot(9,-.66,.66,.5,.026,.0085);psShell(G,S,{y0:-.24,y1:-.21,a:36,w:126,o:.026,nx:16,ny:2,rim:.007},c);s.row(.12,4,.022,T.st,C,-.5,.8).scr(8,3);}
  else if(T.th==='split'){const A=psShell(G,S,{y0:u=>-.36+.04*u,y1:u=>.03*u,a:72,w:62,o:.022,bulge:.028,fl:[-.01,-.01],nx:10,cr:.3,seed:5},c),B=psShell(G,S,{y0:u=>-.33-.03*u,y1:-.03,a:-22,w:34,o:.02,bulge:.022,nx:8,cr:.3,seed:8},c);
    A.st([[-.84,.82],[-.84,.5],[-.8,.16],[.7,.2],[.6,.86]],T.st,C,.95).scr(7,4).line([[-.3,.98],[-.1,.7],[-.25,.4],[-.1,.04]]);B.st([[.6,.8],[.6,.3],[-.6,.5]],T.st,C,.85).scr(5,6);
    psShell(G,S,{y0:-.43,y1:-.35,a:20,w:70,o:.012,nx:10,ny:3},c);G.cy([.06,-.4,.1],[.06,-.4,.155],.034,T.mt,14);G.cy([.06,-.4,.15],[.06,-.4,.165],.02,PSK.lt,10);}
  else if(T.th==='cloth'){const s=psShell(G,S,{y0:u=>-.33+.04*u*u,y1:u=>-.06+.04*u,a:25,w:105,o:.006,fl:[.004,.006],nx:14,cr:.1},mixHex(c,T.cl,.18));s.st([[.7,.14],[-.6,.16]],T.st,C,.9).scr(16,9);}
  else if(T.th==='box'){const h=(a,b,y0,y1,w,z,cc)=>G.hu([[a,w*.9,y0+.012,y1-.012],[a+.02,w,y0,y1],[b-.02,w,y0,y1],[b,w*.9,y0+.012,y1-.012]],.03,.03,cc,z);h(-.06,.2,-.36,-.14,.1025,.0825,c);const F=G.fr(.2);F.frame(.015,.125,-.3,-.2,.012,.016,-.01,.018,shadeHex(c,1.12));F.pan(.03,.11,-.285,-.215,.008,-.01,.004,'#2a3440');F.box(.066,.074,-.285,-.215,0,.016,shadeHex(c,.8));
    for(const [z,y] of[[0,-.17],[.15,-.17],[0,-.335],[.15,-.335]])psStud(psFr(G,.2,y,z),'dome',.017,C);for(const [x,y] of[[0,-.18],[.14,-.18],[0,-.32],[.14,-.32],[.07,-.25]])psStud(psSide(G,x,y,.185),'dome',.017,C);G.hu([[.03,.04,-.15,-.11],[.11,.04,-.15,-.11]],.015,.01,shadeHex(c,.9),.08);}}
const PSKY=y=>y>-.1?y:-.1+(y+.1)*1.64;
function psShin(G,T){const my=PSKY,mw=v=>typeof v==='function'?u=>my(v(u)):my(v),SH=(G,S,o,c)=>psShell(G,S,Object.assign({},o,{y0:mw(o.y0),y1:mw(o.y1)}),c),c=T.c,C=psC(T),D=T.sh,I=T.id,S=psS((D==='rock'?[[.02,.15,.12,.135],[-.12,.16,.145,.15],[-.3,.155,.14,.145],[-.44,.165,.14,.155]]:D==='split'?[[.02,.13,.11,.12],[-.12,.15,.14,.14],[-.22,.14,.14,.13],[-.34,.105,.1,.1],[-.46,.085,.08,.082]]:[[.02,.135,.11,.118],[-.1,.145,.13,.13],[-.2,.142,.138,.132],[-.31,.126,.118,.118],[-.4,.12,.108,.114],[-.46,.142,.112,.134]]).map(r=>[my(r[0]),...r.slice(1)]));
  psCloth(G,[[.06,.1,.1,.095],[-.1,.11,.12,.1],[my(-.26),.1,.12,.1],[my(-.46),.075,.075,.07]],T.cl,.008,22);
  if(D==='tall'||D==='rock'){const s=SH(G,S,{y0:u=>-.46+.035*u*u,y1:u=>(T.knee==='cap'?-.07:.02)-.03*u*u,a:18,w:D==='rock'?138:142,o:.012,fl:[.008,.038],nx:20,ny:10,cr:.05,j:D==='rock'?.012:.007,seed:21},c);
    if(D==='rock')s.st([[.02,.76,.042],[-.35,.5,.036],[.1,.42,.042],[-.45,.86,.024],[.45,.9,.024],[.52,.62,.036],[.6,.3,.034],[-.1,.12,.026],[-.6,.2,.03],[.82,.8,.028],[.84,.48,.03],[.82,.14,.028],[-.8,.5,.028],[.35,.16,.024]],'cone',C).scr(26,11);
    else{const d=I==='ps_steel'?5:7;s.cl(.82,d,.023,T.st,C,.1,.86).cl(-.84,d-1,.021,T.st,C,.12,.8).row(.1,I==='ps_hunch'?2:5,.024,T.st,C,-.6,.62).scr(20,13);if(I==='ps_psi')s.st([[.2,.72,.016],[-.3,.7,.016],[.35,.62,.016],[-.05,.56,.016],[.6,.7,.018],[.3,.2,.018],[-.4,.18,.018],[.65,.22,.018],[0,.42,.014],[-.62,.6,.018]],'dome',C);if(I==='ps_psi'||I==='ps_scar')s.st([[.5,.5],[.5,.3],[-.2,.28],[.2,.34],[-.5,.45]],T.st,C,.95);}
    if(I==='ps_hunch')for(let q=0;q<4;q++)SH(G,S,{y0:u=>-.36+.018*q+.02*Math.sin(u*5+q*2),y1:u=>-.1-.02*q+.018*Math.sin(u*6+q),a:24,w:74-q*13,o:.0143+q*.0007,cr:.5,nx:14,ny:6,rim:0,seed:9+q*4},mixHex(c,'#94827a',.2+.16*q)).scr(q===3?10:3,4+q);
    if(I==='ps_steel')SH(G,S,{y0:u=>-.47+.035*u*u,y1:u=>-.34+.02*u*u,a:18,w:146,o:.024,fl:[.004,.034],nx:20,ny:4,cr:.08},shadeHex(c,.96)).row(.5,6,.024,T.st,C);
    if(I==='ps_sand'||I==='ps_hunch')SH(G,S,{y0:u=>-.475+.03*u*u,y1:u=>-.41+.03*u*u,a:10,w:120,o:.03,fl:[-.006,.03],nx:16,ny:3,cr:.1},shadeHex(c,1.05));}
  else if(D==='split'){const A=SH(G,S,{y0:u=>-.36-.02*u,y1:u=>-.03+.02*u,a:60,w:66,o:.014,bulge:.02,fl:[.01,.014],nx:11,cr:.14,seed:4},c),B=SH(G,S,{y0:-.36,y1:-.04,a:-38,w:34,o:.012,bulge:.018,fl:[.01,.014],nx:8,cr:.14,seed:6},c);A.cl(-.84,7,.021,T.st,C,.08,.92).st([[.6,.85],[.6,.2]],T.st,C).scr(10,4);B.st([[.4,.88],[.3,.1],[-.6,.5]],T.st,C,.9).scr(5,9);
    SH(G,S,{y0:-.35,y1:-.05,a:180,w:58,o:.01,bulge:.02,nx:10,cr:.2,seed:9},shadeHex(c,.94)).cl(0,3,.02,T.st,C).scr(6,2);G.cy([0,-.66,.04],[0,-.66,.115],.05,T.mt,16);G.cy([0,-.66,.115],[0,-.66,.126],.032,PSK.lt,12);G.cy([0,-.66,.126],[0,-.66,.13],.016,PSK.bk,10);}
  else if(D==='mono'){SH(G,S,{y0:u=>-.43+.03*u*u-.03*Math.cos(u*5),y1:u=>.19-.07*u*u,a:16,w:104,o:.014,fl:[.012,.02],nx:18,ny:11,cr:.06,seed:31},c).row(.92,4,.023,'bolt',C,-.7,.7).row(.8,3,.023,'bolt',C,-.5,.5).cl(.84,7,.024,'bolt',C,.08,.74).cl(-.84,6,.023,'bolt',C,.12,.7).row(.08,3,.025,'bolt',C,-.5,.5).st([[0,.2,.025]],'bolt',C).scr(22,6);
    for(const y of[-.1,-.27])SH(G,S,{y0:y-.025,y1:y+.025,a:180,w:70,o:0,nx:10,ny:2,rim:.004,deep:0},'#9a7a48').k(.3,.5).frame(-.026,.026,-.026,.026,.006,.008,0,.012,'#b09a60');}
  // ひざ
  const kn=T.knee,gold=I==='ps_gold';
  if(kn==='ball'){psBall(G,[.085,.02,.005],[.118,.13,.13],c);for(const e of[-1,1]){G.cy([.05,.02,e*.09],[.05,.02,e*.148],.03,gold?T.mt:c,14);psStud(psSide(G,.05,.02,e*.146,e),gold?'bolt':'ring',.022,gold?'#8a9096':c);}if(gold){SH(G,psS([[.1,.1,.1,.1],[-.1,.11,.1,.11]]),{y0:-.1,y1:-.07,a:0,w:110,o:.02,nx:12,ny:2},T.mt);G.hu([[.02,.05,.09,.15],[.13,.045,.085,.14]],.015,.01,T.mt);G.cy([.13,.11,-.045],[.13,.11,.045],.022,PSK.lt,10);}}
  if(kn==='bump'){psBall(G,[.1,-.04,0],[.108,.118,.114],shadeHex(c,1.04));SH(G,S,{y0:0,y1:.06,a:20,w:100,o:.012,fl:[.012,0],nx:14,ny:3},c).st([[-.6,.5],[.62,.5]],T.st,C,1.05);psStud(psSide(G,.02,-.03,.14),T.st,.034,C);}
  if(kn==='cap')SH(G,psS([[.13,.14,.12,.125],[0,.155,.13,.14],[-.1,.15,.12,.135]]),{y0:u=>-.1+.05*u*u,y1:u=>.1-.02*u*u,a:15,w:112,o:.022,bulge:.03,fl:[.006,.012],nx:16,ny:6,cr:.16,seed:12},shadeHex(c,1.03)).st([[-.62,.5],[-.2,.5],[.22,.52],[.64,.5],[0,.16],[-.42,.16],[.42,.16],[0,.86]].slice(0,I==='ps_hunch'?7:8),T.st,C,1.12).scr(8,4);
  if(kn==='band')SH(G,S,{y0:u=>.02+.01*u*u,y1:u=>.12-.02*u*u,a:15,w:118,o:.02,fl:[.014,-.006],nx:16,ny:4},shadeHex(c,1.04)).st([[0,.5,.026],[-.6,.5,.018],[.6,.5,.018]],'cone',C).scr(6,8);
  if(D==='rock')for(const y of[-.06,-.115,-.17,-.225,-.28,-.335,-.39])SH(G,S,{y0:y-.03,y1:y+.035,a:196,w:40,o:.014,bulge:.016,nx:8,ny:3,cr:.2},shadeHex(c,.92));}
function psFoot(G,T){const b=T.bt,s=T.sole,I=T.id;tbPod(G,[[-.13,.04,.03,.045],[-.11,.075,.03,.07],[-.02,.088,.045,.095],[.08,.098,.02,.078],[.17,.09,0,.058],[.225,.066,-.012,.044],[.25,.03,-.02,.026]],b,.8,20);
  G.hu([[-.135,.06,-.075,-.02],[-.1,.086,-.08,-.022],[.08,.104,-.08,-.026],[.18,.094,-.08,-.026],[.245,.055,-.076,-.03],[.262,.03,-.07,-.036]],.016,.01,s);
  if(T.sh==='mono'){for(const x of[.03,.09,.15])psTube(G,[...Array(9)].map((_,q)=>{const a=-.2+q*.44;return[x+.01*Math.sin(a),-.02+Math.sin(a)*(.115-x*.28),Math.cos(a)*(.1-x*.03)];}),.006,shadeHex(b,.7));G.tb([[-.03,.09,.09],[.03,.1,0],[-.03,.09,-.09]],.012,.03,'#7a5c34',6);}
  else if(I==='ps_gold'){G.cy([0,.03,-.09],[0,.03,.1],.03,T.mt,14);psStud(psSide(G,0,.03,.1),'bolt',.02,b);psTube(G,[...Array(9)].map((_,q)=>{const a=-.2+q*.44;return[.1,.01+Math.sin(a)*.084,Math.cos(a)*.1];}),.005,shadeHex(b,.4));tbPod(G,[[.15,.1,-.035,.04],[.21,.09,-.04,.04],[.262,.05,-.045,.03]],T.mt,.8,16);}
  else{for(const [x,w] of[[.06,.1],[0,.096]])psTube(G,[...Array(11)].map((_,q)=>{const a=-.15+q*.344;return[x,.028+Math.sin(a)*(.1-x*.2),Math.cos(a)*w];}),.0075,shadeHex(b,.78));if(I==='ps_scar')tbPod(G,[[.12,.102,-.03,.05],[.19,.096,-.03,.048],[.255,.05,-.035,.034]],s,.8,16);for(const e of[-1,1])psStud(psSide(G,.02,0,e*.092,e),T.st==='cone'?'dome':T.st,.015,psC(T));}}

/* ---- 腕 ---- */
function psUA(G,T){const c=T.c,C=psC(T),p=T.pa,I=T.id;psCloth(G,[[.08,.1,.1,.09],[-.04,.105,.105,.1],[-.18,.092,.092,.088],[-.32,.08,.08,.076]],T.cl,.009,13);
  const S=psS([[.19,.03,.03,.03,0,-.02],[.17,.1,.1,.09,0,-.01],[.11,.16,.16,.145],[0,.185,.185,.17],[-.1,.185,.185,.175],[-.2,.175,.175,.17]]),lowS=psS([[0,.11,.11,.105],[-.32,.095,.095,.095]]);
  if(p!=='box'&&p!=='flap')psBall(G,[0,.14,-.03],[.12,.052,.12],shadeHex(c,.96));else if(p==='flap')psBall(G,[0,.07,-.02],[.15,.08,.13],T.cl);
  if(p==='dome'||p==='low'||p==='flare'||p==='two'){const lo=p==='low'?-.08:-.115,s=psShell(G,S,{y0:u=>lo+(p==='flare'?.05:.02)*Math.cos(u*3),y1:.18,a:p==='flare'?70:78,w:128,o:.012,fl:[0,p==='dome'?.012:p==='low'?.004:.02],nx:20,ny:9,cr:.04,seed:41,rim:p==='flare'?.016:.012},c);
    if(I==='ps_gold')s.line([[-.5,.02],[-.36,.4],[.05,.62],[.4,.98]]).line([[.05,.62],[.5,.3],[.62,.02]]).st([[-.36,.4],[.05,.62],[.5,.3],[-.5,.14],[.14,.1],[.7,.7],[-.7,.6]],'bolt',C).scr(14,5);
    else if(I==='ps_mono')s.row(.12,7,.027,'bolt',C,-.8,.8).row(.4,5,.025,'bolt',C,-.62,.62).row(.68,3,.022,'bolt',C,-.4,.4).scr(12,6);
    else if(p==='low')s.st([[-.3,.2,.026],[.12,.22,.026],[.5,.2,.026],[-.02,.55,.016]],'bolt',C).scr(16,9);
    else if(p==='flare')s.st([[-.62,.2,.027],[-.22,.2,.027],[.2,.22,.027],[.62,.2,.026]],'ring',C).st([[-.4,.48,.034],[.05,.52,.034],[.45,.5,.032],[0,.8,.026]],'dome',mixHex(c,'#b86a4a',.3)).scr(14,7);
    else s.st([[-.5,.3],[0,.3],[.5,.3],[-.28,.56],[.3,.56],[0,.76]],'dome',C,.75).scr(14,8);
    if(p==='two')psShell(G,S,{y0:-.16,y1:-.1,a:78,w:124,o:.022,fl:[0,.02],nx:18,ny:3,cr:.1,rim:.013},shadeHex(c,.96));
    if(p==='low')for(const y of[-.12,-.17,-.22])psShell(G,psS([[0,.12,.12,.115],[-.3,.1,.1,.1]]),{y0:y-.03,y1:y+.03,a:80,w:120,o:.006,bulge:.016,nx:14,ny:3,rim:.005},T.cl);
    if(I==='ps_mono'){G.hu([[-.05,.04,.16,.22],[.05,.04,.16,.22]],.02,.01,c,-.03);psStud(psFr(G,.05,.19,-.03),'bolt',.022,C);psShell(G,lowS,{y0:-.28,y1:-.15,a:80,w:60,o:.01,nx:10,ny:3},'#8a7448').st([[-.6,.5],[.6,.5]],'dome','#a89060',.7);}
    if(I==='ps_gold')psShell(G,lowS,{y0:-.3,y1:-.15,a:60,w:90,o:.018,bulge:.014,nx:12,ny:4,cr:.2},c).st([[-.6,.4],[.5,.5]],'bolt',C,.95);}
  else if(p==='flap')psShell(G,S,{y0:u=>-.12-.05*Math.cos(u*1.6),y1:u=>.15+.11*Math.exp(-Math.pow((u+.15)*3,2)),a:66,w:118,o:.014,fl:[.03,.026],nx:20,ny:10,cr:.06,rim:.016,seed:43},c).st([[-.6,.6],[-.62,.28],[-.2,.82],[-.24,.5,.032],[-.2,.18],[.2,.68],[.22,.36,.03],[.6,.62],[.6,.28],[.36,.12]],'dome',C,1.25).scr(20,9);
  else if(p==='seg'||p==='bands'){const b=p==='bands',n=b?4:3,yb=b?.03:-.02,s=psShell(G,S,{y0:yb,y1:.185,a:76,w:b?118:126,o:.02,fl:[0,.022],nx:20,ny:7,cr:.05,rim:.013,seed:45},c);if(!b)s.st([[-.45,.5,.036],[.15,.45,.03],[.6,.5,.02],[-.1,.8,.02]],'cone',C).row(.14,6,.016,'dome',C).scr(10,4);else s.scr(16,4);
    for(let i=1;i<n;i++){const y=yb-(b?.085:.068)*i,q=psShell(G,S,{y0:y-(b?.05:.035),y1:y+(b?.07:.06),a:80,w:b?122-i*3:116-i*6,o:(b?.03:.018)-i*(b?.006:.003),bulge:b?.012:0,fl:[0,.02],nx:18,ny:4,cr:.1,rim:.011,seed:46+i},shadeHex(c,1-i*.02));if(b)q.st([[-.66,.45],[-.05,.45],[.6,.45]],'dome',C,1.05);else q.slot(7,-.66,.66,.42,.021,.008);}}
  else if(p==='box'){const z=.06;G.hu([[-.17,.09,-.15,.1],[-.15,.12,-.17,.13],[.15,.12,-.17,.13],[.17,.09,-.15,.1]],.05,.035,c,z);G.hu([[-.05,.045,.1,.2],[.05,.045,.1,.2]],.03,.01,c,z);psTube(G,psRing(12,a=>[Math.cos(a)*.06,.14,z+Math.sin(a)*.055]),.01,shadeHex(c,.8));
    for(const [o,U,N,w] of[[[.17,-.02,z],[0,0,1],[1,0,0],.1],[[0,-.02,z+.12],[1,0,0],[0,0,1],.14]]){const K=G.fc(o,U,[0,1,0],N);K.frame(-.062,.062,-.06,.056,.014,.02,-.02,.024,shadeHex(c,1.12));K.pan(-.045,.045,-.044,.04,.008,-.02,.004,'#26303c');K.pan(-.03,.005,0,.03,.006,.004,.006,'#6a8298');for(const a of[-1,1])for(const b of[-.115,.085])psStud(G.fc([o[0]+U[0]*a*w*.8,o[1]+b,o[2]+U[2]*a*w*.8],U,[0,1,0],N),'dome',.02,C);}
    psShell(G,lowS,{y0:-.31,y1:-.16,a:70,w:125,o:.014,fl:[0,.014],nx:14,ny:4},c).st([[-.5,.4],[0,.4],[.5,.4]],'dome',C,.95);}
  if(p==='flap'||p==='flare')psShell(G,lowS,{y0:-.3,y1:-.12,a:60,w:140,o:.012,fl:[0,.01],nx:16,ny:4},shadeHex(c,.97)).st([[-.5,.5],[.1,.6],[.6,.4]],p==='flap'?'dome':'ring',C,.8).scr(8,3);}
// 握った手：甲・4本の指・親指
function psHand(G,y,c,ar,op){G.hu([[-.05,.036,y-.1,y+.01],[-.03,.044,y-.12,y+.02],[.04,.044,y-.12,y+.02],[.055,.034,y-.1,y]],.02,.02,c);if(op){for(let q=0;q<4;q++){const x=-.045+q*.03,l=[.11,.135,.14,.12][q];psTube(G,[[x,y-.09,.012],[x*1.1,y-.09-l*.55,.016],[x*1.16,y-.09-l,-.012]],t=>.019-.005*t,shadeHex(c,q%2?.94:1.05),.02,8);for(const e of[.2,.62])psStud(psSide(G,x*1.1,y-.09-l*e,.032),'ring',.0105,c);}psTube(G,[[.04,y-.03,-.02],[.075,y-.08,-.025],[.07,y-.14,-.03]],.019,shadeHex(c,.98),.02,8);}
  else{for(let q=0;q<4;q++){const x=-.04+q*.029;psTube(G,[[x,y-.095,.04],[x,y-.14,.02],[x,y-.145,-.025],[x+.002,y-.105,-.045]],.0165,shadeHex(c,q%2?.94:1.05),.02,7);}psTube(G,[[.045,y-.03,-.02],[.062,y-.08,-.04],[.04,y-.115,-.055]],.018,shadeHex(c,.98),.02,7);}
  if(ar){G.sd(1,.044).pan(-.045,.05,y-.11,y+.01,.02,-.01,.016,ar);for(const x of[-.025,.005,.035])psStud(psSide(G,x,y-.085,.06),'dome',.011,ar);}}
function psFA(G,T){const c=T.c,C=psC(T),g=T.gl,I=T.id,big=g==='big',mono=I==='ps_mono';psCloth(G,[[.05,.08,.08,.076],[-.1,.084,.084,.08],[-.24,.074,.074,.07],[-.36,.056,.056,.054]],T.cl,.008,13);
  const k=big?1.22:1,S=psS([[.1,.1*k,.1*k,.1*k],[-.02,.115*k,.115*k,.112*k],[-.18,.108*k,.108*k,.106*k],[-.34,.092*k,.092*k,.094*k]]);
  if(g==='guard'){const s=psShell(G,S,{y0:u=>-.32+.03*u*u,y1:u=>.06-.03*u*u+(mono?.05*Math.exp(-u*u*14):0),a:80,w:92,o:.014,fl:[.012,.022],nx:16,ny:9,cr:.1,seed:51},c);
    if(mono){s.cl(-.78,4,.024,'bolt',C,.1,.82).cl(.78,4,.024,'bolt',C,.1,.82).row(.82,3,.024,'bolt',C,-.4,.4).row(.1,2,.024,'bolt',C,-.3,.3).scr(14,4);for(const y of[-.04,-.2])psShell(G,psS([[.05,.09,.09,.088],[-.36,.08,.08,.078]]),{y0:y-.025,y1:y+.025,a:-90,w:88,o:.004,nx:12,ny:2,rim:.004,deep:0},'#9a7a48').k(0,.5).frame(-.026,.026,-.024,.024,.006,.008,0,.012,'#b09a60');}
    else s.cl(-.72,4,.02,'dome',C).cl(.72,4,.02,'dome',C).row(.86,3,.02,'dome',C,-.4,.4).st([[0,.6],[-.1,.14]],'dome',C,.95).scr(12,4);}
  else if(g==='slim'){psShell(G,S,{y0:-.31,y1:u=>.08-.03*u*u,a:82,w:80,o:.008,bulge:.014,nx:13,ny:8,cr:.2,seed:52},c).st([[-.72,.84],[-.75,.5],[-.7,.14],[.6,.86],[.7,.3]],'bolt',C).line([[0,.98],[.1,.6],[-.1,.3],[0,.02]]).scr(9,3);psShell(G,S,{y0:-.3,y1:-.04,a:-60,w:44,o:.004,bulge:.01,nx:9,cr:.2,seed:53},c).st([[.4,.8],[.4,.2]],'bolt',C,.8);G.cy([0,0,.07],[0,0,.135],.038,T.mt,14);psStud(psSide(G,0,0,.135),'bolt',.026,'#8a9096');for(const q of[0,1,2])G.cy([.07,-.06-q*.06,-.03],[.07,-.1-q*.06,-.03],.02,T.mt,10);}
  else{const s=psShell(G,S,{y0:u=>-.32+.02*u*u,y1:u=>(big?.1:.06)-.05*u*u*(big?1:.4),a:74,w:big?112:140,o:.014,fl:[.014,big?.004:.016],bulge:big?.02:.006,nx:20,ny:10,cr:.08,j:I==='ps_rock'?.011:.006,seed:54},c),grid=(r,q,u0,du,st,v0,dv,z)=>{const L=[];for(let a=0;a<r;a++)for(let b=0;b<q;b++)L.push([u0+b*du+(a%2?st:-.03),v0+a*dv,z]);return L;};
    if(I==='ps_rock')s.st([[-.6,.78,.03],[-.2,.84,.024],[.3,.8,.03],[.66,.74,.026],[-.4,.5,.034],[.08,.56,.03],[.5,.46,.032],[-.66,.24,.026],[-.1,.26,.03],[.36,.2,.026],[.74,.3,.022]],'cone',C,.9).scr(22,5);
    else if(big)s.st(grid(4,5,-.76,.38,.12,.13,.25,I==='ps_psi'?.024:.021),'dome',C).scr(16,5);
    else if(T.st==='ring')s.st(grid(3,6,-.8,.32,.1,.17,.32,.023),'ring',C).scr(10,5);
    else{s.st(grid(4,4,-.74,.48,.12,.12,.25,T.st==='cone'?.019:.023),T.st,C).scr(12,5);if(I==='ps_olive')psShell(G,S,{y0:-.4,y1:-.3,a:74,w:130,o:.012,fl:[0,-.02],nx:16,ny:3},shadeHex(c,.95)).row(.5,4,.016,'cone',C);}}
  psHand(G,-.36,T.hc,g==='guard'||I==='ps_rock'?null:g==='slim'?shadeHex(T.hc,1.05):T.c,I==='ps_sand');}

/* ---- 胴（腰から首。原点は足もとの真ん中） ---- */
const PSB=[[.88,.12,.13,.17],[.98,.165,.17,.235],[1.1,.165,.165,.23],[1.22,.18,.18,.235],[1.36,.225,.215,.29],[1.5,.25,.235,.33],[1.62,.235,.235,.33],[1.7,.18,.2,.25],[1.78,.1,.12,.12]];
const PST={};
function psTorso(G,T){const c=T.c,S=psS(PSB),C=psC(T);psCloth(G,PSB.map(r=>[r[0],r[1]*.93,r[2]*.93,r[3]*.93]),T.cl,.009,26,20);
  const E={S,C,c,
    // 股の前の板・腰の横の板・背中の板・背負った箱・帯
    cod:(w,y0,y1)=>psShell(G,S,{y0:u=>y0+.09*u*u,y1:u=>y1+.02*u*u,a:0,w,o:.022,bulge:.028,fl:[.004,.006],nx:14,ny:8,cr:.16,seed:61},c),
    hip:(a,ty)=>{for(const e of[-1,1])psShell(G,S,{y0:.9,y1:1.07,a:e*a,w:32,o:.05,fl:[0,.03],nx:8,ny:5,cr:.18,seed:63+e},c).st([[-.45,.3],[.45,.3],[0,.66]],ty,C,.95).scr(5,3);},
    back:(y0,y1,w)=>psShell(G,S,{y0,y1,a:180,w:w||78,o:.016,fl:[.01,.012],nx:16,ny:8,cr:.12,seed:65},c).scr(10,4),
    pack:(x0,x1,w,y0,y1,cc)=>{G.hu([[-x0,w*.95,y0+.02,y1-.02],[-x0-.03,w,y0,y1],[-x1+.03,w,y0,y1],[-x1,w*.9,y0+.03,y1-.03]],.05,.04,cc);return G.bk(-x1);},
    belt:(y,h,col)=>psShell(G,S,{y0:y-h,y1:y+h,a:0,w:180,o:.018,nx:28,ny:2,rim:.006},col),
    // 面の上の点に向けた道具（y, 角度, 浮き）
    at:(y,a,o)=>G.fc(S.P(y,a,o),[-Math.sin(a),0,Math.cos(a)],[0,1,0],[Math.cos(a),0,Math.sin(a)]),
    box:(y,d,o)=>{const a=d*Math.PI/180;return psO(G.out,S.P(y,a,o),[Math.cos(a),0,Math.sin(a)]);}};
  PST[T.id](G,T,E);
  if(T.id!=='ps_mono'){const g=T.id==='ps_gold',s=psShell(G,S,{y0:u=>(g?.9:.8)+.09*u*u,y1:g?1.04:1.08,a:180,w:g?44:66,o:.03,bulge:.03,fl:[.004,.014],nx:14,ny:6,cr:.16,seed:62},shadeHex(c,.97));s.row(.16,g?2:4,.021,T.st,C,-.55,.55).st([[-.75,.75],[.75,.75]],T.st,C).scr(10,6);}}
PST.ps_gold=(G,T,{S,C,c,cod,hip,back,pack,belt,at,box})=>{
  for(const y of[1.12,1.17,1.22,1.27])psShell(G,S,{y0:y-.02,y1:y+.02,a:0,w:180,o:-.008,bulge:.014,nx:24,ny:3,rim:0},T.mt);
  for(const e of[-1,1])for(const [y,a] of[[1.15,38],[1.24,50]]){const F=box(y,a*e,.02);F.cy([-.03,0,0],[.02,0,0],.034,PSK.gy,14);F.cy([.02,0,0],[.028,0,0],.02,PSK.bk,10);}
  for(const e of[-1,1]){psShell(G,S,{y0:u=>1.33-.05*e*u,y1:u=>1.67-.03*e*u,a:e*38,w:42,o:.03,bulge:.035,nx:13,ny:9,cr:.2,seed:66+e},c).st([[-.7,.8],[.7,.84],[-.75,.3],[.6,.12],[0,.06]],'bolt',C).scr(9,5+e).port(e*.12,.62,.034,T.mt).line([[-.9,.45],[-.3,.36],[.2,.42],[.9,.3]]);
    psShell(G,S,{y0:1.27,y1:1.36,a:e*34,w:34,o:.03,bulge:.02,nx:9,ny:4,cr:.3,seed:68+e},c).port(e*-.1,.5,.024,T.mt);G.hu([[-.07,.05,1.66,1.75],[.09,.05,1.64,1.73]],.03,.02,c,e*.24);psStud(psFr(G,.09,1.69,e*.24),'bolt',.024,C);}
  {const K=at(1.5,0,.04);K.poly([[-.05,-.07],[.05,-.07],[.065,.05],[0,.1],[-.065,.05]],-.02,.018,shadeHex(c,1.1));for(const [u,v,r] of[[-.02,.03,.014],[.02,.03,.014],[0,-.02,.018]]){K.ring(K.ci(u,v,r*1.4,12),K.ci(u,v,r*.8,12),.01,.03,T.mt);K.poly(K.ci(u,v,r*.8,10),.01,.02,PSK.bk);}}
  back(1.2,1.68).st([[-.6,.8],[.6,.8],[-.6,.2],[.6,.2]],'bolt',C);{const B=pack(.22,.36,.17,1.3,1.64,T.mt);B.pan(-.13,.13,1.34,1.6,.03,0,.02,c);for(const e of[-1,1]){G.cy([-.3,1.28,e*.12],[-.3,1.66,e*.12],.05,c,16);G.cy([-.3,1.22,e*.12],[-.3,1.28,e*.12],.034,PSK.dk,14);}for(const v of[1.4,1.47,1.54])B.box(-.08,.08,v-.012,v+.012,.02,.026,PSK.bk);}
  for(const e of[-1,1])psShell(G,S,{y0:1.12,y1:u=>1.23-.02*e*u,a:e*27,w:22,o:.02,bulge:.018,nx:7,ny:4,cr:.3,seed:70+e},c).st([[e*.5,.5],[-e*.4,.25]],'bolt',C,.8);psShell(G,S,{y0:1.1,y1:1.2,a:0,w:11,o:.034,bulge:.02,nx:5,ny:4,cr:.3},c).port(0,.5,.02,T.mt);
  belt(1.07,.03,c).row(.5,10,.018,'bolt',C,-.95,.8);cod(34,.82,1.05).st([[0,.2],[-.6,.8],[.6,.8]],'bolt',C).scr(6,3);hip(58,'bolt');
  for(const [a,q] of[[-52,1],[-74,.9],[52,1]]){const F=box(1.07,a,.07);F.hu([[-.04,.055,-.06*q,.055],[.03,.055,-.06*q,.055],[.042,.045,-.05*q,.045]],.015,.02,'#8a4a2c');F.hu([[-.03,.058,.01,.062],[.046,.056,.014,.06]],.012,.01,'#a05a34');psStud(psFr(F,.046,.02,0),'dome',.01,'#c8a050');}};
PST.ps_steel=(G,T,{S,C,c,cod,hip,back,pack,belt})=>{const s=psShell(G,S,{y0:u=>1.19+.07*u*u,y1:u=>1.7-.05*u*u,a:0,w:100,o:.034,bulge:.05,fl:[.01,.012],nx:24,ny:13,cr:.06,seed:71},c);s.st([[-.7,.7],[.72,.7],[-.72,.35],[.6,.42],[.72,.2],[.46,.6],[.42,.42],[-.5,.14],[.5,.12]],'dome',C,1.25).scr(34,5);
  {const K=s.k(-.05,.33);K.ring(K.ci(0,0,.088,20),K.ci(0,0,.06,20),-.03,.03,shadeHex(c,1.06));skin(G.out,K.M,[[.062,-.02],[.06,.02],[.045,.05],[.015,.062]].map(([r,o])=>K.ci(0,0,r,16).map(([a,b])=>[a,b,o])),shadeHex(c,1.02));}
  // 胸の青い紋章
  {const K=s.k(-.12,.72);K.ring(K.rr(-.085,.085,-.08,.085,.05,5),K.rr(-.07,.07,-.066,.07,.04,5),-.02,.014,shadeHex(c,1.16));K.poly(K.rr(-.07,.07,-.066,.07,.04,5),-.02,.006,'#b8c4cc');K.poly([[-.05,-.04],[-.02,-.055],[0,-.01],[.03,0],[.055,.045],[.02,.06],[-.005,.035],[-.035,.045],[-.03,.005]],.004,.012,'#2a58b0');K.poly(K.ci(.004,.018,.014,10),.012,.016,'#c83a34');K.poly(K.ci(.004,.018,.006,8),.016,.018,'#f0e8e0');}
  for(const e of[-1,1]){psTube(G,[[.2,1.6,e*.12],[.22,1.63,e*.22],[.12,1.68,e*.3]],.026,shadeHex(c,1.05),.05);for(let q=0;q<5;q++)psTube(G,[...Array(8)].map((_,i)=>S.P(1.2+q*.06,e*(1.1+i*.16),.004)),.022,q%2?'#7a5238':'#94683f');}
  for(const y of[1.15])psShell(G,S,{y0:y-.03,y1:y+.03,a:0,w:80,o:.016,bulge:.016,nx:16,ny:3,cr:.3},c).st([[-.5,.5],[.1,.5],[.6,.5]],'dome',C,.8);
  belt(1.09,.02,'#5a3a2c');cod(50,.8,1.08).st([[.5,.2],[.55,.7],[-.5,.75],[-.3,.16]],'dome',C).scr(16,3);hip(66,'dome');back(1.14,1.7).row(.85,4,.024,'dome',C).row(.15,4,.024,'dome',C);pack(.22,.35,.2,1.34,1.7,shadeHex(c,.94));for(const u of[-.12,0,.12])psStud(psFr(G,-.35,1.52,u,-1),'dome',.032,C);for(const e of[-1,1])G.cy([-.28,1.68,e*.12],[-.28,1.8,e*.12],.04,shadeHex(c,.8),14);};
PST.ps_olive=(G,T,{S,C,c,cod,hip,back,at})=>{const c2=mixHex(c,'#9a7a6a',.35);
  for(const [a,b,o,w] of[[1.28,1.42,.03,70],[1.4,1.6,.045,86]])psShell(G,S,{y0:u=>a+.03*Math.cos(u*2.4)*(a>1.35?-1:1),y1:u=>b-.03*u*u,a:0,w,o,bulge:.03,fl:[.004,.014],nx:22,ny:6,cr:.1,rim:.014,seed:72},c).st(a<1.35?[[-.6,.5,.015],[0,.4,.016],[.6,.5,.016]]:[[.5,.45,.034],[.3,.16,.02],[.72,.16,.02],[-.6,.2,.02],[-.2,.14,.018]],'cone',C).scr(14,6);
  psShell(G,S,{y0:u=>1.54+.04*u*u,y1:u=>1.66+.02*u*u,a:-8,w:52,o:.07,bulge:.014,fl:[0,.02],nx:16,ny:5,cr:.1,rim:.013,seed:74},c2).slot(4,-.5,.2,.55,.034,.0125).st([[.5,.4],[.74,.5]],'cone',C,.8);
  for(const [y,w] of[[1.66,62],[1.71,70]])psShell(G,S,{y0:y-.03,y1:y+.04,a:0,w,o:.06,nx:18,ny:3,cr:.1,rim:.012},mixHex(c,c2,.7)).row(.45,8,.012,'dome',C);
  psShell(G,S,{y0:u=>1.12+.02*u*u,y1:u=>1.3-.02*u*u,a:0,w:66,o:.028,bulge:.045,nx:18,ny:6,cr:.16,rim:.012,seed:75},c).st([[0,.2,.018],[.5,.2,.018]],'cone',C).scr(12,2);
  // 編んだ橙の帯と留め具
  for(let q=0;q<34;q++){const a=q/34*6.2832;for(const e of[-1,1])psBall(G,S.P(1.13+e*.012+.004*Math.sin(a*2),a+(e>0?.03:0),.062+(Math.cos(a)>.2?.035:0)),[.016,.012,.026],q%2?'#c8661e':'#a84c14',6);}
  for(const [da,dy,r] of[[0,0,.026],[-.14,.015,.018],[.14,.012,.018],[0,.034,.015],[.04,-.032,.016],[-.11,-.022,.014]])psStud(at(1.13+dy,-.5+da,.11),'bolt',r,'#8a9096');
  cod(54,.79,1.1).st([[.3,.62,.032],[.4,.24,.018],[-.6,.8,.018],[-.1,.12,.018]],'cone',C).scr(18,3);hip(68,'cone');
  back(1.14,1.66,86).st([[-.5,.75,.03],[.5,.75,.03],[-.5,.3,.024],[.5,.3,.024],[0,.5,.04]],'cone',C);for(const e of[-1,1])for(let q=0;q<5;q++)psStud(at(1.24+q*.05,e*1.75,0),'bolt',.02,'#7a8086');};
PST.ps_rock=(G,T,{S,C,c,back})=>{const s=psShell(G,S,{y0:u=>1.3+.04*u*u,y1:1.66,a:0,w:96,o:.03,bulge:.03,fl:[0,.016],nx:22,ny:10,cr:.08,j:.011,seed:81},c);s.st([[.62,.9,.013],[.74,.9,.013],[.86,.88,.013],[.68,.78,.013],[.8,.77,.013],[.66,.66,.012],[.84,.5,.02]],'bolt',C).scr(28,5);
  // 赤い目の群れ
  for(const [u,v,r] of[[-.22,.56,.044],[-.5,.62,.036],[-.36,.36,.036],[-.05,.5,.032],[-.36,.78,.026],[-.12,.76,.026],[-.6,.42,.024],[-.18,.3,.02],[-.5,.8,.018],[-.62,.74,.016],[-.02,.68,.018],[-.52,.28,.016]]){const K=s.k(u*1.05+.2,v*.86-.02),q=r/.04;K.poly(K.ci(0,0,r*1.9,12),-.03,.012,'#5a4650',null,.75);K.ring(K.ci(0,0,r*1.15,14),K.ci(0,0,r*.8,14),0,.026+r*.2,'#b8938c');skin(G.out,K.M,[[.82,.008],[.7,.03],[.4,.045]].map(([g,o])=>K.ci(0,0,r*g,12).map(([a,b])=>[a,b,o*q])),'#c03020',1,{em:1,glow:.25});K.poly(K.ci(0,0,r*.42,10),.02,.046*q+.002,'#3a0c0c');K.poly(K.ci(-r*.25,r*.3,r*.13,6),.02,.05*q,'#ffd8c8',{em:1});}
  for(const [y,w,q] of[[1.26,72,.034],[1.17,66,.036]])psShell(G,S,{y0:u=>y-.05+.01*u*u,y1:u=>y+.06-.01*u*u,a:0,w,o:.022,bulge:q,nx:18,ny:5,cr:.2,rim:.012,j:.009,seed:83+w},shadeHex(c,1.02)).scr(10,4);
  // 首まわりの太い管
  const ring=(y,dy,o,r,a0,a1)=>psTube(G,[...Array(21)].map((_,q)=>{const a=(a0+(a1-a0)*q/20)/57.3;return S.P(y+dy*(1-Math.cos(a))*.5-.055*Math.sin(a+.5),a,o);}),r,shadeHex(c,1.06));ring(1.6,.14,.085,.045,-125,125);ring(1.7,.1,.07,.04,-165,60);for(const e of[-1,1])psTube(G,[S.P(1.62,e*1.1,.06),S.P(1.72,e*.9,.02),[.06,1.78,e*.1]],.03,shadeHex(c,.98),.05);
  // 股の丸いふた
  {const p=S.P(1.0,0,.015);psBall(G,p,[.075,.1,.095],c);const F=G.fr(p[0]+.072);for(const u of[-.036,-.012,.012,.036])F.poly(F.rr(u-.0065,u+.0065,.97,1.035,.006,2),-.04,.004-u*u*9,PSK.bk);psTube(G,psRing(16,a=>[p[0]+.01,1.0+Math.sin(a)*.1,Math.cos(a)*.095]),.012,shadeHex(c,.8));}
  for(const e of[-1,1])for(const y of[1.04,1.09])psTube(G,[...Array(10)].map((_,q)=>S.P(y+.03*Math.sin(q*.35),e*(.55+q*.12),.01)),.022,T.cl);back(1.14,1.66,84).st([[-.5,.7,.034],[.45,.75,.03],[0,.45,.04],[-.5,.25,.03],[.5,.22,.034]],'cone',C).scr(14,6);psBall(G,[-.2,1.66,.12],[.13,.12,.13],c);psBall(G,[-.22,1.62,-.12],[.12,.13,.13],shadeHex(c,.96));};
PST.ps_sand=(G,T,{S,C,c,cod,back,pack,at})=>{
  psShell(G,S,{y0:u=>1.42-.05*Math.cos(u*2)+.06*u*u,y1:u=>1.62-.02*u*u,a:0,w:104,o:.044,bulge:.02,fl:[0,.02],nx:24,ny:6,cr:.08,rim:.014,seed:91},c).row(.28,8,.025,'ring',C,-.84,.84).row(.66,5,.022,'ring',C,-.5,.8).scr(16,5);
  psShell(G,S,{y0:u=>1.58+.03*u*u,y1:1.72,a:0,w:112,o:.05,bulge:.01,fl:[-.02,.018],nx:22,ny:4,cr:.08,rim:.014,seed:92},shadeHex(c,1.04)).row(.4,7,.02,'ring',C);
  psBall(G,[.12,1.34,-.02],[.2,.125,.2],shadeHex(c,.98),20);for(const r of[.03,.055,.08])psTube(G,psRing(16,a=>{const u=Math.cos(a)*r*1.2,v=Math.sin(a)*r;return[.12+.2*Math.sqrt(Math.max(0,1-u*u/.04-v*v/.0156)),1.34+v,-.02+u];}),.004,shadeHex(c,.6));for(const e of[-1,1])for(const [y,a] of[[1.27,1.0],[1.34,1.15]])psStud(at(y,e*a,.02),'ring',.022,C);
  psShell(G,S,{y0:1.2,y1:1.4,a:0,w:150,o:.012,nx:26,ny:5,cr:.1,seed:93},shadeHex(c,.95));psShell(G,S,{y0:1.08,y1:1.2,a:0,w:34,o:.045,bulge:.03,nx:10,ny:4,cr:.3,rim:.012},c).st([[-.5,.5,.026],[0,.5,.026],[.5,.5,.026]],'ring',C);
  for(const e of[-1,1])psShell(G,S,{y0:u=>.93+.03*u*e,y1:1.19,a:e*72,w:40,o:.05,fl:[0,.02],nx:10,ny:6,cr:.16,rim:.013,seed:94+e},c).st([[-.5,.72],[0,.78],[.5,.7],[-.4,.3],[.2,.35],[.62,.3]],'ring',C,1.05).scr(8,3);
  cod(48,.8,1.1).st([[0,.8,.028],[-.5,.55,.02],[.5,.55,.024],[-.3,.2,.02],[.35,.2,.02]],'dome',mixHex(c,'#b86a4a',.2)).scr(16,3);back(1.16,1.68,80).row(.2,4,.024,'ring',C);
  const cc=shadeHex(c,.96);pack(.2,.42,.19,1.34,1.74,cc);psShell(G,psS([[1.7,.14,.14,.17,-.31],[1.84,.1,.1,.12,-.31]]),{y0:1.7,y1:1.83,a:0,w:180,o:0,nx:20,ny:4},cc).row(.4,10,.016,'ring',C,-1,.8);psTube(G,[[-.31,1.8,-.09],[-.31,1.92,-.08],[-.31,1.92,.08],[-.31,1.8,.09]],.02,cc,.04);for(const [y,z] of[[1.42,-.1],[1.42,.1],[1.6,-.1],[1.6,.1]])psStud(psFr(G,-.42,y,z,-1),'ring',.024,C);};
PST.ps_psi=(G,T,{S,C,c,cod,back,pack,belt})=>{
  for(const [y,h,w,o] of[[1.25,.075,82,.03],[1.36,.085,88,.034]]){const s=psShell(G,S,{y0:u=>y-h+.01*u*u,y1:u=>y+h-.01*u*u,a:0,w,o,bulge:.04,nx:22,ny:7,cr:.12,rim:.012,seed:100+w},c);s.port(.46,.5,.03,null,'#5a1410').port(-.62,.5,.026).scr(14,w);if(y>1.3)s.port(.7,.45,.02);else s.st([[.75,.55,.03]],'dome',C);}
  const s=psShell(G,S,{y0:u=>1.44+.02*u*u,y1:u=>1.72-.04*u*u,a:0,w:98,o:.04,bulge:.03,fl:[.014,.008],nx:24,ny:9,cr:.08,rim:.014,seed:103},c);s.port(.26,.28,.034,null,'#c02818').port(.55,.2,.036,null,'#c02818').port(-.5,.22,.028).port(-.72,.26,.026).st([[-.2,.86,.02],[.2,.86,.02],[.5,.8,.02],[.76,.6,.02]],'dome',C).scr(20,6);
  // 胸の白い印
  {const K0=s.k(-.06,.5),K={M:(a,b,c)=>K0.M(a*1.35,b*1.35,c)},Q={out:G.out,M:K.M},L=(p,r)=>psTube(Q,p,r||.0085,'#e8e6de',.02,6);L([[-.085,-.005,.008],[-.06,.035,.008],[-.035,.01,.008],[-.045,-.03,.008],[-.01,-.045,.008],[.02,-.03,.008],[.03,.01,.008],[.055,.035,.008],[.085,.01,.008]]);L([[0,.05,.008],[0,-.05,.008]]);L([[-.01,-.045,.008],[-.05,-.055,.008],[-.075,-.035,.008]],.006);}
  const bl=belt(1.1,.034,'#5e3426');for(let q=0;q<26;q++)bl.k(-1+2*(q+.5)/26,.5).pan(-.018,.018,-.034,.034,.008,-.005,.012,q%2?'#70402e':'#643828');{const K=bl.k(0,.5);K.pan(-.065,.065,-.05,.05,.014,-.005,.03,'#a4a8a4',null,.94);for(const a of[-1,1])for(const e of[-1,1]){K.ring(K.ci(a*.032,e*.022,.013,10),K.ci(a*.032,e*.022,.007,10),.028,.036,'#c8ccc8');K.poly(K.ci(a*.032,e*.022,.007,8),.028,.031,PSK.bk);}}
  cod(48,.8,1.06).st([[.6,.7,.013],[.6,.4,.013]],'dome',C).scr(26,3);back(1.18,1.7,84).row(.8,5,.02,'dome',C).row(.15,5,.02,'dome',C);pack(.2,.4,.2,1.28,1.68,shadeHex(c,.92));for(const e of[-1,1])G.cy([-.34,1.24,e*.1],[-.34,1.7,e*.1],.062,shadeHex(c,1.02),18);
  // 首の後ろの高い襟とアンテナ
  psShell(G,psS([[1.66,.2,.2,.24,-.06],[1.82,.19,.2,.23,-.07],[2.0,.14,.17,.18,-.08]]),{y0:1.66,y1:u=>1.95-.16*u*u,a:180,w:96,o:.02,fl:[-.02,0],nx:20,ny:7,cr:.04,rim:.016,deep:.05},c).row(.35,7,.018,'dome',C);G.cy([-.26,1.6,.24],[-.26,1.8,.24],.032,shadeHex(c,.8),12);psTube(G,[...Array(19)].map((_,q)=>[-.26-.06*(q/18)**2,1.78+q*.037,.24]),t=>.02-(Math.round(t*18)%2?.005:0),'#8a7a60');G.cy([-.318,2.42,.24],[-.32,2.5,.24],.026,'#a89878',10);};
PST.ps_mono=(G,T,{S,C,c,back,pack,belt,at})=>{
  // 胸の小さな板の集まり
  psShell(G,S,{y0:1.33,y1:1.66,a:0,w:78,o:.016,nx:18,ny:6,cr:.06,rim:.01,seed:121},shadeHex(c,.78));
  const pl=(a,w,y0,y1,o,sd)=>psShell(G,S,{y0,y1,a,w,o,bulge:.014,nx:6,ny:5,cr:.14,rim:.009,seed:sd},c);
  for(const e of[-1,1]){for(const [y0,y1] of[[1.5,1.63],[1.36,1.47]]){const K=pl(e*12,10.5,y0,y1,.044,111).k(0,.5);for(const v of y0>1.45?[-.03,.03]:[0]){K.ring(K.ci(0,v,.02,12),K.ci(0,v,.012,12),-.01,.018,shadeHex(c,1.15));K.poly(K.ci(0,v,.012,10),-.01,.012,PSK.bk);}}
    for(let q=0;q<4;q++)pl(e*(30+q*10.5),5.2,1.49,1.62-q*.006,.038,114+q);pl(e*40,17,1.35,1.48,.034,119).st([[-.4,.5,.02],[.5,.5,.02]],'bolt',C);psShell(G,S,{y0:1.6,y1:1.7,a:e*38,w:30,o:.026,nx:8,ny:3,cr:.2},c).row(.5,3,.018,'bolt',C);
    psShell(G,S,{y0:1.6,y1:1.74,a:e*58,w:16,o:.03,nx:6,ny:4,rim:.006},'#8a7448').st([[-.4,.3],[.4,.6],[0,.8]],'dome','#a89060',.5);}
  psShell(G,S,{y0:1.25,y1:1.31,a:0,w:180,o:.016,nx:28,ny:2,rim:.006},'#7e6c48').row(.5,12,.011,'dome','#a89060',-.96,.8);
  const bl=belt(1.14,.042,'#6e4038');for(let q=0;q<30;q++)bl.k(-1+2*(q+.5)/30,.5).pan(-.015,.015,-.04,.04,.007,-.005,.013,q%2?'#7c4a42':'#704038');{const K=bl.k(-.04,.5);K.poly(K.rr(-.085,.085,-.07,.07,.03,4),-.005,.034,'#8ea4b0',null,.93);K.frame(-.05,.05,-.034,.034,.012,.012,.03,.042,'#b4c6d0');for(const a of[-1,1])for(const e of[-1,1]){K.ring(K.ci(a*.064,e*.05,.014,10),K.ci(a*.064,e*.05,.008,10),.028,.042,'#b4c6d0');K.poly(K.ci(a*.064,e*.05,.008,8),.03,.036,'#3a444c');}}
  psTube(G,[...Array(9)].map((_,q)=>S.P(1.14-q*.022,.22+q*.16,.03)),.024,'#70423a');for(let q=0;q<5;q++)psStud(at(1.12-q*.033,.35+q*.24,.056),'dome',.009,'#b08078');
  psShell(G,S,{y0:u=>.76+.05*u*u,y1:u=>1.07+.03*Math.abs(u)-.02*Math.cos(u*6),a:0,w:70,o:.04,bulge:.026,fl:[.01,.012],nx:18,ny:9,cr:.14,rim:.013,seed:123},c).cl(-.8,4,.023,'bolt',C,.2,.9).cl(.8,4,.023,'bolt',C,.2,.9).st([[-.4,.84,.023],[.4,.84,.023],[0,.1,.025],[-.4,.14,.022],[.4,.14,.022]],'bolt',C).scr(18,5);
  back(1.34,1.68,74).row(.8,4,.023,'bolt',C).row(.2,4,.023,'bolt',C);{const B=pack(.2,.33,.16,1.36,1.64,'#7e6c48');B.pan(-.11,.11,1.4,1.6,.02,0,.02,'#94804f');for(const u of[-.06,.06])B.frame(u-.02,u+.02,1.46,1.52,.005,.006,.02,.03,'#c0a868');}};
PST.ps_scar=(G,T,{S,C,c,back,pack,belt,at,box})=>{
  const s=psShell(G,S,{y0:u=>1.28+.05*u*u+.03*Math.cos(u*6),y1:u=>1.68-.03*u*u,a:0,w:104,o:.034,bulge:.042,fl:[.01,.016],nx:26,ny:12,cr:.06,rim:.014,seed:131},c);
  // 丸い通気口2つと、胸の筋
  for(const u of[.42,-.52]){const K=s.k(u,.5),r=.066;K.ring(K.ci(0,0,r*1.25,20),K.ci(0,0,r*.86,20),-.03,.034,shadeHex(c,1.08));K.ring(K.ci(0,0,r*.9,20),K.ci(0,0,r*.74,20),-.02,.046,shadeHex(c,.86));K.poly(K.ci(0,0,r*.78,16),-.02,.004,PSK.bk);for(const q of[-.026,0,.026]){const w=Math.sqrt(r*r*.55-q*q);K.box(-w,w,q-.008,q+.008,.004,.02,'#7a6a44');}}
  for(const v of[.74,.58,.42])psTube({out:G.out,M:s.k(-.12,v).M},[[-.055,0,.01],[.045,.004,.02]],.0145,shadeHex(c,1.1));for(const [u,v] of[[.06,.66],[.1,.4],[-.02,.3],[-.2,.28]])psStud(s.k(u,v),'dome',.026,C);s.row(.08,6,.02,'dome',C,-.8,.8).row(.92,5,.021,'dome',C,-.8,.8).st([[.8,.5],[-.84,.5]],'dome',C).scr(24,7);
  belt(1.17,.03,'#4c5236');for(const [a,w,h,cc] of[[54,.05,.06,'#5a6238'],[74,.055,.07,'#4e5a3a'],[-60,.05,.055,'#5a5238'],[100,.06,.09,'#56643a']]){const F=box(1.14,a,.05);F.hu([[-.05,w,-h,h*.8],[.03,w,-h,h*.8],[.045,w*.85,-h*.85,h*.65]],.02,.025,cc);psStud(psFr(F,.045,0,0),'bolt',.02,'#8a9078');}
  {const K=at(1.17,0,.03),g='#c4a44a';K.poly(K.ci(0,0,.076,20).map(([a,b])=>[a*1.2,b]),-.02,.032,g,null,.9);for(const v of[.026,-.004])K.pan(-.032,.032,v-.008,v+.008,.007,.02,.035,'#3a2e12');const p=S.P(1.17,0,.058);for(let q=0;q<9;q++){const t=q/9*6.283;psStud(psFr(G,p[0],p[1]+Math.sin(t)*.056,Math.cos(t)*.07),'dome',.0105,g);}}
  psShell(G,S,{y0:u=>.78+.16*u*u,y1:u=>1.1-.02*u*u,a:0,w:84,o:.036,bulge:.03,fl:[.006,.014],nx:20,ny:8,cr:.12,rim:.014,seed:133},c).row(.16,4,.023,'dome',C,-.4,.4).st([[-.8,.6],[.8,.6],[-.84,.85],[.84,.85]],'dome',C).scr(14,3).line([[-.4,.86],[-.2,.7],[.2,.7],[.4,.86]],shadeHex(c,.6),.006);
  back(1.22,1.68,78).row(.84,4,.022,'dome',C).row(.16,4,.022,'dome',C);pack(.2,.4,.2,1.3,1.66,c);for(const e of[-1,1]){G.cy([-.34,1.24,e*.25],[-.34,1.58,e*.25],.07,'#56643a',18);G.cy([-.34,1.58,e*.25],[-.34,1.62,e*.25],.04,'#8a9078',12);for(const y of[1.32,1.48])G.cy([-.34,y-.01,e*.25],[-.34,y+.01,e*.25],.075,'#3c4628',18);}for(const [y,z] of[[1.38,-.1],[1.38,.1],[1.58,-.1],[1.58,.1]])psStud(psFr(G,-.4,y,z,-1),'dome',.022,C);};
PST.ps_hunch=(G,T,{S,C,c,cod,hip,back,box})=>{
  // 前に張った箱の胸当て
  const Q=psS([[1.2,.23,.1,.31,.06,0,.62],[1.6,.25,.1,.33,.06,0,.62]]),bx=(z0,z1,y0,y1,o,cc)=>psShell(G,Q,{y0,y1,a:(z0+z1)/2,w:(z1-z0)/2,o,nx:8,ny:5,cr:.06,rim:.011,seed:140+Math.abs(z0)},cc||c).scr(6,9+Math.abs(z0));
  bx(-66,66,1.21,1.56,.002,shadeHex(c,.4));bx(-19,19,1.2,1.5,.05);bx(22.5,62,1.31,1.5,.056);bx(-62,-22.5,1.31,1.5,.056);for(const e of[-1,1])bx(Math.min(e*22,e*60),Math.max(e*22,e*60),1.2,1.285,.046).st([[0,.5,.02]],'dome',C);
  const s=psShell(G,S,{y0:u=>1.56+.06*Math.abs(u)-.05*Math.cos(u*3),y1:u=>1.76-.02*u*u,a:0,w:120,o:.09,fl:[-.03,.02],nx:26,ny:6,cr:.06,rim:.016,seed:144},c);s.row(.3,7,.024,'dome',C,-.8,.8).row(.74,6,.02,'dome',C,-.7,.7).scr(18,4);{const K=s.k(-.16,.5);K.poly(K.rr(-.03,.03,-.012,.012,.011,3),-.02,.004,PSK.bk);}
  for(const e of[-1,1]){const F=box(1.585,e*43,.05);F.cy([-.06,0,0],[.05,0,0],.034,T.mt,14);F.cy([.05,0,0],[.058,0,0],.02,PSK.bk,10);}
  for(const [z,r] of[[-.05,.036],[.05,.036],[-.13,.028],[.13,.028]]){G.cy([.12,1.2,z],[.22,1.2,z],r,T.mt,14);G.cy([.22,1.2,z],[.228,1.2,z],r*.6,PSK.bk,10);}
  cod(60,.79,1.15).st([[.5,.84,.02],[-.6,.84,.02]],'dome',C).scr(16,3);hip(70,'dome');
  // 背中から頭へ重なる帯のこぶ
  const at=(t,u,o)=>{const R=(.4+o)*(1-.34*u*u);return[-.02+Math.cos(t)*R*.95,1.55+Math.sin(t)*R*1.1,u*.36];},N=12,M2=3;
  for(let q=0;q<6;q++){const b0=2.75-q*.34,F=[];for(let i=0;i<M2;i++)for(let k=0;k<N;k++){const t=j=>b0+.02-.36*j/M2,u=j=>-1+2*j/N,o=j=>.026*j/M2;F.push(polyFace([at(t(i),u(k),o(i)),at(t(i),u(k+1),o(i)),at(t(i+1),u(k+1),o(i+1)),at(t(i+1),u(k),o(i+1))],shadeHex(c,i?1.02:.96),[-.06,1.5,u(k+.5)*.2]));}G.out.push(partOf(F));psTube(G,[...Array(N+1)].map((_,k)=>at(b0-.34,-1+2*k/N,.026)),.013,shadeHex(c,.82));
    for(const u of[-.7,-.25,.25,.7]){const p=at(b0-.18,u,.016),d=norm([p[0]+.02,p[1]-1.55,u*.1]);psStud(G.fc(p,[0,0,1],v3.cross(d,[0,0,1]),d),'dome',.02,C);}}
  back(1.14,1.68,92).row(.2,4,.022,'dome',C);};

/* ---- 頭（原点は首の付け根） ---- */
const PSH={};const psNeck=(G,T,r,h)=>psCloth(G,[[-.06,r,r,r],[h||.1,r*.85,r*.85,r*.85]],T.cl,.006,6,12),psDark=(G,L,c)=>skin(G.out,G.M,L.map(([y,r])=>[...Array(14)].map((_,q)=>[Math.cos(q*.4488)*r,y,Math.sin(q*.4488)*r])),c||PSK.bk);
PSH.ps_gold=(G,T,c,C)=>{psNeck(G,T,.07,.12);for(const e of[-1,1]){psTube(G,[[-.02,-.02,e*.06],[.04,.04,e*.085],[.09,.1,e*.06]],.018,T.mt,.04);psTube(G,[[-.06,0,e*.05],[-.06,.08,e*.09],[0,.14,e*.08]],.015,PSK.gy,.04);}
  tbPod(G,[[-.1,.05,.14,.05],[-.06,.085,.15,.075],[.05,.085,.15,.075],[.1,.06,.145,.06],[.125,.035,.135,.04]],T.mt,.8,18);for(const e of[-1,1]){const K=G.fc([.112,.165,e*.037],[-e*.25,0,1],[0,1,0],[1,0,e*.25]);K.ring(K.ci(0,0,.023,12),K.ci(0,0,.016,12),-.02,.016,PSK.gy);K.poly(K.ci(0,0,.016,12),-.02,.01,'#f07830',{em:1,glow:.5});G.cy([.07,.09,e*.04],[.15,.075,e*.03],.02,PSK.gy,12);G.cy([.15,.075,e*.03],[.156,.074,e*.03],.012,PSK.bk,8);}
  G.cy([.1,.11,0],[.16,.1,0],.022,T.mt,12);
  // 前へ長い、つばの深い頭の殻
  const E=tbPod(G,[[-.285,.03,.25,.03],[-.265,.08,.258,.06],[-.18,.125,.268,.088],[-.06,.14,.262,.092],[.05,.135,.245,.08],[.14,.11,.225,.06],[.19,.075,.21,.04],[.212,.03,.2,.02]],c,.9,28);
  for(const e of[-1,1]){const a=e>0?0:Math.PI;for(const x of[-.18,-.07,.05])psStud(E.at(x,a-e*.12),'bolt',.02,C);psStud(E.at(-.1,a+e*.55),'bolt',.016,C);}E.seam(.05,.1,3.04,shadeHex(c,.45));E.seam(-.12,.1,3.04,shadeHex(c,.45));const r=t9Rn(5);for(let q=0;q<16;q++)E.at(-.23+.4*r(),.4+2.3*r()).box(-.01,.01,-.0012,.0012,-.004,.0025,shadeHex(c,.42));};
PSH.ps_steel=(G,T,c,C)=>{psNeck(G,T,.09);const S=psS([[.02,.12,.12,.115],[.1,.15,.13,.125,.01],[.2,.15,.135,.13,.005],[.28,.11,.11,.105,-.005],[.32,.04,.05,.05,-.01]]);psShell(G,S,{y0:.02,y1:.32,a:180,w:126,o:.004,nx:20,ny:8,cr:0,seed:151},c).st([[-.8,.5,.03],[.8,.5,.03],[-.5,.75,.018],[.5,.75,.018],[0,.8,.018],[-.4,.2,.018],[.4,.2,.018]],'dome',C).scr(10,3);
  const V=psS([[0,.15,.1,.11,.02],[.09,.2,.1,.13,.01],[.2,.185,.1,.135,.01],[.3,.1,.1,.1,0]]);psShell(G,V,{y0:u=>.01+.05*u*u,y1:u=>.3-.03*u*u,a:0,w:78,o:.012,fl:[0,.012],nx:18,ny:8,cr:.1,rim:.012,seed:152},shadeHex(c,1.06)).slot(6,-.5,.5,.56,.052,.0085).scr(6,5);
  for(const e of[-1,1]){G.cy([0,.17,e*.12],[0,.17,e*.165],.036,c,16);psStud(psSide(G,0,.17,e*.165,e),'dome',.026,C);}psTube(G,psRing(18,a=>[Math.cos(a)*.17,0,Math.sin(a)*.17]),.028,shadeHex(c,.95));};
PSH.ps_olive=(G,T,c,C)=>{const S=psS([[-.05,.17,.17,.18],[.1,.125,.13,.135]]);psShell(G,S,{y0:-.04,y1:.115,a:0,w:180,o:0,nx:26,ny:4,rim:.013},mixHex(c,'#9a7a6a',.2)).slot(18,-.97,.91,.55,.026,.009);psBall(G,[-.01,.06,0],[.13,.105,.13],shadeHex(T.cl,.8));for(let q=0;q<3;q++)psTube(G,psRing(16,a=>[-.01+Math.cos(a)*(.128-q*.016),.075+q*.028,Math.sin(a)*(.13-q*.016)]),.012,T.cl);
  // 後ろから覆う、穴のあいた頭巾
  const H=psS([[.02,.16,.17,.18,-.03],[.12,.16,.175,.175,-.035],[.2,.12,.15,.14,-.045],[.25,.05,.07,.07,-.05]]),h=psShell(G,H,{y0:.02,y1:.25,a:180,w:136,o:.01,fl:[0,.01],nx:20,ny:8,cr:0,rim:.015,deep:.05,seed:153},c);for(let r=0;r<4;r++)h.row(.16+r*.2,9-r,.0135,'dome',C,-.86+r*.04,.86-r*.04);skin(G.out,G.M,[...Array(5)].map((_,i)=>[...Array(12)].map((_,q)=>H.P(.03+i*.05,2+q*.2,-.012))),'#2c1c14',0);};
PSH.ps_rock=(G,T,c,C)=>{psShell(G,psS([[-.06,.16,.15,.16],[.05,.13,.13,.13],[.18,.125,.13,.13]]),{y0:.03,y1:.2,a:0,w:100,o:.004,nx:18,ny:5,rim:.01,j:.008},c).slot(6,-.4,.4,.5,.044,.0085).scr(5,3);psShell(G,psS([[-.08,.21,.16,.18],[.05,.15,.14,.145]]),{y0:-.07,y1:.04,a:0,w:84,o:.01,fl:[0,.016],nx:16,ny:4,rim:.013,j:.008},shadeHex(c,1.03)).slot(5,-.62,.5,.5,.032,.006,-.25);psDark(G,[[-.05,.128],[.17,.11]],'#2a2220');psShell(G,psS([[-.06,.17,.18,.18],[.2,.13,.15,.145]]),{y0:-.05,y1:.2,a:180,w:92,o:0,nx:14,ny:5,rim:.011,seed:158},shadeHex(c,.95)).scr(6,7);
  psShell(G,psS([[.16,.2,.17,.165],[.21,.17,.165,.155],[.28,.11,.13,.12,-.01],[.34,.04,.07,.06,-.02]]),{y0:u=>.16+.02*Math.abs(u),y1:.34,a:0,w:180,o:0,nx:26,ny:8,rim:.013,j:.01,seed:155},shadeHex(c,1.05)).st([[.2,.5,.026],[-.3,.5,.02],[.6,.45,.026],[-.7,.5,.024]],'cone',C).scr(16,4);
  psBall(G,[-.12,.14,-.1],[.09,.08,.08],c);psTube(G,[[-.04,.18,-.15],[.06,.14,-.17],[.1,.04,-.18],[.04,-.04,-.2]],.024,shadeHex(c,1.06),.05);psTube(G,[[-.1,.12,.14],[0,.08,.19],[.02,-.04,.2]],.026,c,.05);};
PSH.ps_sand=(G,T,c,C)=>{const S=psS([[-.08,.17,.17,.17],[.14,.115,.115,.115]]);for(let q=0;q<4;q++)psShell(G,S,{y0:-.07+q*.048,y1:-.02+q*.048,a:0,w:180,o:.004,bulge:.016,nx:22,ny:3,rim:.005},shadeHex(c,q%2?.92:1)).row(.5,q%2?0:8,.013,'ring',C,-1,.75);psDark(G,[[.1,.1],[.2,.11]]);psShell(G,psS([[.06,.13,.14,.135],[.18,.12,.135,.13]]),{y0:.08,y1:.17,a:180,w:108,o:0,nx:14,ny:2,rim:.006},c);
  psShell(G,psS([[.145,.215,.19,.195,.01],[.165,.175,.16,.165,.005],[.21,.135,.135,.135],[.28,.105,.11,.11],[.33,.05,.06,.06],[.345,.02,.02,.02]]),{y0:u=>.145+.006*Math.cos(u*6),y1:.345,a:0,w:180,o:0,nx:28,ny:11,rim:.012,seed:156},shadeHex(c,1.06)).row(.24,10,.014,'ring',C,-1,.8).st([[.1,.9,.014],[-.4,.6,.012],[.5,.6,.012]],'dome',C).scr(18,3);};
PSH.ps_psi=(G,T,c,C)=>{psNeck(G,T,.1);const S=psS([[0,.11,.12,.11],[.12,.135,.14,.13],[.2,.13,.14,.13],[.28,.09,.1,.095],[.32,.03,.04,.04]]);psShell(G,S,{y0:0,y1:.2,a:0,w:180,o:-.004,nx:20,ny:5,rim:0},shadeHex(T.cl,1.1));psShell(G,S,{y0:u=>.17-.05*u*u,y1:.32,a:0,w:180,o:.012,fl:[0,.016],nx:26,ny:7,rim:.012,seed:157},c).row(.14,10,.013,'dome',C,-1,.8).row(.5,7,.013,'dome',C,-1,.7).st([[0,.97,.02]],'dome',C).scr(10,3);psTube(G,psRing(16,a=>S.P(.168,a,.004)),.016,shadeHex(c,.75));
  for(const e of[-1,1]){const K=G.fc([.135,.135,e*.058],[-.3*e,0,1],[0,1,0],[1,0,e*.3]);K.ring(K.ci(0,0,.052,20),K.ci(0,0,.038,20),-.04,.026,'#a09c92');K.ring(K.ci(0,0,.056,20),K.ci(0,0,.05,20),-.04,.008,'#4c4840');K.poly(K.ci(0,0,.039,18),-.03,.016,'#d82420',{em:1,glow:.35});K.poly([[-.02,.004],[-.004,.024],[.006,.022],[-.012,0]],.016,.019,'#ff9a88',{em:1});}
  tbPod(G,[[.1,.05,.06,.05],[.15,.052,.055,.052],[.2,.046,.045,.046],[.222,.034,.04,.036]],shadeHex(c,1.02),.85,18);{const F=G.fr(.222);for(const u of[-.018,-.006,.006,.018])F.poly(F.rr(u-.0035,u+.0035,.018,.062,.003,2),-.01,.004,PSK.bk);}for(const e of[-1,1])psHose(G,[[.16,.04,e*.045],[.17,.01,e*.12],[.1,.02,e*.19],[-.04,.06,e*.19],[-.16,.06,e*.12]],.036,'#80573a');};
PSH.ps_mono=(G,T,c,C)=>{for(let q=0;q<4;q++)psShell(G,psS([[-.08,.2,.2,.22,-.01],[.12,.12,.13,.125]]),{y0:-.085+q*.045,y1:-.02+q*.045,a:0,w:150,o:.012,fl:[0,.012],nx:20,ny:3,cr:.05,rim:.01,seed:160+q},shadeHex(c,q%2?.93:1.02)).row(.45,q%2?0:8,.013,'bolt',C);
  const S=psS([[.08,.12,.13,.125],[.2,.135,.145,.14],[.28,.115,.13,.12],[.34,.06,.08,.07],[.355,.02,.03,.03]]);psShell(G,S,{y0:.06,y1:.25,a:0,w:180,o:-.008,nx:18,ny:3,rim:0},'#1c2430');psShell(G,S,{y0:u=>Math.abs(u)<.22?.245:.09+.02*Math.abs(u),y1:.355,a:0,w:180,o:.008,nx:34,ny:9,rim:.011,seed:165},c).st([[.45,.35,.026],[-.45,.35,.026],[.6,.2,.02],[-.6,.2,.02],[.34,.62,.02],[-.34,.62,.02],[.8,.3,.02],[-.8,.3,.02],[0,.6,.016]],'bolt',C).scr(12,4);
  {const K=psFr(G,.118,.205,0);K.ring(K.ci(0,0,.046,20),K.ci(0,0,.034,20),-.02,.02,'#3a4658');skin(G.out,K.M,[[.035,0],[.03,.02],[.016,.03]].map(([r,o])=>K.ci(0,0,r,16).map(([a,b])=>[a,b,o])),'#28467a');K.poly(K.ci(0,0,.014,12),.02,.032,'#0c1424');K.poly(K.ci(-.012,.013,.006,8),.02,.034,'#e8f4ff',{em:1});}
  // くちばしの面：下へ長くのび、先が前へ出る。穴の並び
  const b=psShell(G,psS([[-.07,.27,.1,.075],[0,.215,.1,.105],[.1,.16,.1,.13],[.18,.14,.1,.135]]),{y0:u=>-.075+.09*u*u,y1:u=>.175-.02*u*u,a:0,w:76,o:.01,fl:[.004,.014],nx:18,ny:9,cr:.04,rim:.012,seed:166},shadeHex(c,1.04));for(const [u,v] of[[-.3,.82],[0,.84],[.3,.82],[-.16,.68],[.16,.68],[-.34,.54],[0,.54],[.34,.54],[-.16,.4],[.16,.4],[0,.28]]){const K=b.k(u,v);K.ring(K.ci(0,0,.0125,10),K.ci(0,0,.008,10),-.005,.006,shadeHex(c,1.2));K.poly(K.ci(0,0,.0085,10),-.005,.003,PSK.bk);}b.st([[-.8,.8],[.8,.8]],'bolt',C,.8).scr(8,5);};
PSH.ps_scar=(G,T,c,C)=>{psNeck(G,T,.1,.12);psShell(G,psS([[.02,.11,.12,.11],[.14,.13,.135,.13],[.22,.12,.13,.125]]),{y0:0,y1:.22,a:0,w:180,o:-.006,nx:20,ny:5,rim:0},shadeHex(c,.72));
  psShell(T8KM((x,y,z)=>G.M(x,.2+(y-.2)*.8-.05*Math.max(0,x),z*1.06),G.out,1),psS([[.205,.215,.19,.2,.01],[.22,.18,.165,.175],[.26,.135,.135,.14],[.32,.1,.105,.105],[.37,.04,.04,.04],[.38,.02,.02,.02]]),{y0:u=>.205-.012*Math.cos(u*3.14),y1:.38,a:0,w:180,o:0,nx:28,ny:10,rim:.014,seed:170},c).row(.3,12,.0165,'dome',C,-1,.83).row(.6,8,.015,'dome',C,-1,.75).scr(12,3);G.cy([0,.325,0],[0,.35,0],.032,shadeHex(c,.85),14);psBall(G,[0,.365,0],[.026,.024,.026],C);
  for(const e of[-1,1]){const K=G.fc([.128,.15,e*.056],[-.3*e,0,1],[0,1,0],[1,0,e*.3]);K.ring(K.ci(0,0,.044,18),K.ci(0,0,.031,18),-.03,.018,shadeHex(c,.9));K.poly(K.ci(0,0,.032,16),-.02,.012,'#2c3450');K.poly(K.ci(-.008,.01,.008,8),.012,.015,'#a8bcd8',{em:1});}
  const m=psShell(G,psS([[-.06,.225,.1,.115],[.05,.19,.1,.115],[.13,.145,.1,.112]]),{y0:u=>-.05+.05*u*u,y1:.12,a:0,w:78,o:.006,nx:16,ny:6,cr:.06,rim:.01,seed:171},shadeHex(c,1.03));for(const e of[-1,1])for(let q=0;q<4;q++){const K=m.k(e*(.2+q*.13),.72-q*.12);K.ring(K.ci(0,0,.013,10),K.ci(0,0,.0085,10),-.005,.007,shadeHex(c,1.2));K.poly(K.ci(0,0,.009,10),-.005,.003,PSK.bk);}m.line([[0,.98],[0,.1]],shadeHex(c,1.15),.009);
  for(const e of[-1,1])psShell(G,psS([[-.06,.17,.18,.25],[.16,.13,.15,.16]]),{y0:-.05,y1:.15,a:e*88,w:44,o:.012,fl:[.01,.012],nx:12,ny:5,cr:.14,rim:.012,seed:173+e},c).st([[-.5,.4],[.1,.4],[.6,.4]],'dome',C,.85);};
PSH.ps_hunch=(G,T,c,C)=>{const X=.07,Y=-.03,E=tbPod(G,[[-.14,.1,.1,.1],[-.06,.15,.1,.15],[.04,.16,.09,.155],[.13,.135,.075,.125],[.19,.09,.06,.085],[.215,.04,.05,.04]].map(([x,w,y,h])=>[x+X,w,y+Y,h]),c,.95,28);
  for(const a of[.75,2.39])for(let q=0;q<3;q++){const K=E.at(.06+X+q*.045,a),P=K.rr(-.034,.034,-.0085,.0085,.008,3);K.ring(K.rr(-.042,.042,-.015,.015,.013,3),P,-.01,.008,shadeHex(c,1.16));K.poly(P,-.01,.004,PSK.bk);}
  for(const x of[-.04,.06,.14])for(const a of[.25,1.57,2.89])psStud(E.at(x+X,a),'dome',.018,C);const r=t9Rn(8);for(let q=0;q<18;q++)E.at(-.06+X+.22*r(),.3+2.6*r()).box(-.01,.01,-.0012,.0012,-.004,.0025,shadeHex(c,.42));psTube(G,[...Array(23)].map((_,q)=>{const a=-1.9+q*.1727;return[.06+X+Math.cos(a)*.16,Y-.02*Math.cos(a),Math.sin(a)*.2];}),.024,shadeHex(c,1.03));};

/* ---- 武器。右手・左手（前腕の原点から手の所）・腰（胴と同じ原点） ---- */
// 銃の道具：握りが原点、+x が銃口、+y が上
const psHG=(P,t)=>psO(P,[0,-.47,0],[Math.sin(t),-Math.cos(t),0],[Math.cos(t),Math.sin(t),0]);
function psRifle(G,c,stock){const d=shadeHex(c,.6),h=shadeHex(c,1.2);G.hu([[-.2,.026,0,.09],[-.14,.032,-.01,.1],[.2,.032,0,.1],[.22,.026,.01,.09]],.012,.01,c);G.hu([[-.02,.018,-.11,0],[.02,.018,-.11,0]],.01,.01,d);G.hu([[-.36,.024,-.03,.085],[-.33,.028,-.045,.09],[-.19,.024,.01,.085]],.012,.012,h);if(stock)G.hu([[-.35,.032,0,.08],[-.23,.032,.02,.08]],.01,.01,stock);G.hu([[.06,.016,-.16,.01],[.12,.016,-.17,.01]],.008,.008,d);
  G.hu([[.2,.03,.01,.085],[.42,.027,.015,.08]],.016,.012,c);for(const e of[-1,1])for(let q=0;q<5;q++)G.sd(e,.028).pan(.225+q*.04,.25+q*.04,.03,.064,.008,-.004,.005,PSK.bk);G.la([[.42,.016],[.62,.015]],.05,0,d,12);G.la([[.58,.022],[.66,.022],[.664,.014]],.05,0,c,12);G.la([[.664,.01],[.666,.01]],.05,0,PSK.bk,8);G.hu([[-.08,.012,.1,.125],[.1,.012,.1,.125]],.005,.004,d);G.hu([[-.04,.02,.12,.16],[.07,.02,.12,.16]],.01,.008,c);for(const e of[-1,1]){const K=G.sd(e,.032);K.bolts(-.12,.02,.16,.02,0,5,.008);K.pan(-.06,.05,.035,.075,.008,-.004,.006,d);K.bolt(.09,.06,0,.012);}G.tb([[-.02,-.01,0],[.02,-.06,0],[.06,-.01,0]],.006,.02,d,6);}
function psShotgun(G,c){const d=shadeHex(c,.6);G.hu([[-.26,.022,-.07,.04],[-.22,.026,-.09,.05],[-.08,.026,-.04,.075],[0,.03,-.01,.09],[.18,.03,0,.09]],.014,.012,c);for(const e of[-1,1]){const K=G.sd(e,.03);for(let q=0;q<3;q++)K.box(.02+q*.035,.04+q*.035,.02,.07,-.004,.004,PSK.bk);K.bolts(-.05,.02,-.05,.06,0,2,.01);}for(const [y,r] of[[.072,.021],[.028,.017]]){G.la([[.16,r],[.74,r*.95]],y,0,c,14);G.la([[.7,r*1.25],[.75,r*1.25],[.752,r*.7]],y,0,d,14);G.la([[.752,r*.7],[.754,r*.7]],y,0,PSK.bk,10);}G.hu([[.28,.028,0,.06],[.44,.028,0,.06]],.014,.014,d);for(let q=0;q<5;q++)G.hu([[.3+q*.028,.031,-.004,.06],[.312+q*.028,.031,-.004,.06]],.014,.014,shadeHex(c,.8));G.tb([[-.06,-.03,0],[-.02,-.08,0],[.05,-.01,0]],.006,.03,d,6);}
function psTwinGun(G,c){const d=shadeHex(c,.65);G.hu([[-.12,.034,0,.1],[-.08,.04,-.015,.11],[.2,.04,-.015,.11],[.24,.034,0,.1]],.01,.01,c);G.hu([[-.04,.02,-.13,0],[.01,.02,-.12,0]],.01,.01,d);G.hu([[-.02,.03,.1,.15],[.14,.03,.1,.15]],.01,.008,shadeHex(c,1.15));G.hu([[.06,.046,-.05,.06],[.18,.046,-.05,.06]],.01,.01,shadeHex(c,.85));for(const z of[-.028,.028]){G.la([[.2,.024],[.42,.022]],.05,z,shadeHex(c,1.1),14);G.la([[.36,.03],[.45,.03],[.453,.018]],.05,z,c,14);G.la([[.453,.017],[.455,.017]],.05,z,PSK.bk,10);}for(const e of[-1,1]){const K=G.sd(e,.04);K.pan(-.04,.04,.02,.08,.008,-.004,.008,d);K.bolts(.08,.085,.18,.085,0,4,.008);}G.tb([[-.01,-.01,0],[.04,-.07,0],[.1,-.02,0]],.007,.03,d,6);}
function psBlunder(G){const g=PSK.gd,d=PSK.gd2,rd='#b02830';G.hu([[-.1,.022,-.06,.04],[-.04,.028,-.03,.07],[.1,.034,-.01,.085],[.2,.036,0,.085]],.016,.016,g);G.tb([[-.06,0,0],[-.1,-.06,0],[-.08,-.12,0]],.024,.05,d,10);G.la([[.16,.04],[.3,.046],[.34,.052],[.36,.046]],.045,0,g,18);G.la([[.34,.056],[.36,.06],[.385,.06],[.4,.054]],.045,0,rd,18);G.la([[.39,.05],[.5,.056],[.505,.044]],.045,0,'#4a4e50',18);G.la([[.504,.044],[.506,.044]],.045,0,PSK.bk,14);G.la([[-.04,.02],[.22,.022],[.26,.028],[.28,.018]],.1,0,d,12);
  for(const e of[-1,1]){const K=G.sd(e,.036);K.ring(K.ci(.12,.04,.028,14),K.ci(.12,.04,.018,14),-.005,.012,d);K.poly(K.ci(.12,.04,.018,12),-.005,.01,rd,{em:1,glow:.2});for(const [x,y] of[[.03,.04],[.06,.06],[.18,.065],[.19,.02]])K.bolt(x,y,0,.01,'#e8c460');for(let q=0;q<4;q++)psTube({out:G.out,M:K.M},psRing(6,a=>[.03+q*.05+Math.cos(a)*.012,.015+Math.sin(a)*.012,.002]),.004,'#f0d070');}G.tb([[-.02,-.02,0],[.02,-.07,0],[.07,-.01,0]],.007,.03,d,6);G.tb([[-.08,-.12,0],[0,-.16,.01],[.12,-.12,0],[.2,0,0]],.005,.08,'#4a3424',6);}
function psRevolver(G){const c='#565c64',d='#34383e';G.tb([[-.02,.02,0],[-.07,-.03,0],[-.07,-.1,0]],.024,.04,'#4a3020',10);G.hu([[-.05,.02,0,.08],[.1,.022,0,.085]],.01,.01,c);G.la([[0,.034],[.09,.034]],.045,0,d,12);for(let q=0;q<6;q++){const a=q*1.047,y=.045+Math.cos(a)*.028,z=Math.sin(a)*.028;G.cy([.005,y,z],[.085,y,z],.0095,c,8);}G.la([[.09,.019],[.5,.016]],.06,0,c,14);G.la([[.46,.021],[.5,.021],[.504,.012]],.06,0,d,12);G.la([[.09,.011],[.4,.011]],.027,0,d,10);G.hu([[.14,.006,.07,.088],[.48,.005,.07,.084]],.003,.002,d);G.tb([[0,0,0],[.03,-.05,0],[.08,0,0]],.006,.02,d,6);for(const x of[.2,.34])G.hu([[x,.02,.018,.082],[x+.02,.02,.018,.082]],.008,.008,d);}
// 幅の広い剣：刃が +x
function psBlade(G,x0,L,w,c,t){const e=shadeHex(c,1.35);G.fa([[x0,[[0,-w*.8],[t,-w*.3],[t,w*.3],[0,w*.8]]],[x0+L*.1,[[0,-w],[t,-w*.4],[t,w*.4],[0,w]]],[x0+L*.84,[[0,-w*.92],[t,-w*.36],[t,w*.36],[0,w*.92]]],[x0+L,[[0,-w*.02],[.002,-w*.01],[.002,w*.01],[0,w*.02]]]],c);
  for(const s of[-1,1])G.sd(s,t).pan(x0+L*.12,x0+L*.66,-w*.14,w*.14,w*.1,-.004,.002,shadeHex(c,.4));for(const b of[-1,1])G.tb([[x0+L*.1,b*w*.97,0],[x0+L*.84,b*w*.9,0],[x0+L*.995,0,0]],.0045,0,e,5);}
// さやに入った剣：柄が -x、さやが +x。原点は鍔
function psCross(G,o){const g=o.g||PSK.gd,gp=o.gp,sc=o.sc,L=o.L||.8,r=o.r||.026;G.la([[-.22,.016],[-.16,.018],[-.05,.017],[-.02,.02]],0,0,gp,12);for(let q=0;q<8;q++)G.la([[-.205+q*.022,.0195],[-.197+q*.022,.0195]],0,0,shadeHex(gp,.72),12);psBall(G,[-.245,0,0],o.pom||[.03,.028,.022],g,12);if(o.gem)for(const e of[-1,1])psBall(G,[-.245,0,e*.018],.012,'#c02830',8);
  if(o.kind==='saber'){G.hu([[-.03,.02,-.03,.03],[.01,.022,-.036,.036]],.01,.01,g);G.tb([[0,-.03,0],[-.06,-.075,0],[-.17,-.07,0],[-.23,-.02,0]],.009,.06,g,8);G.tb([[0,.03,0],[.03,.075,0],[.075,.085,0]],.011,.03,g,8);psBall(G,[.08,.086,0],.016,g,8);}
  else{G.tb([[0,-.13,0],[.012,-.09,0],[-.004,-.03,0],[-.004,.03,0],[.012,.09,0],[0,.13,0]],.0155,.04,g,8);for(const e of[-1,1])psBall(G,[0,e*.132,0],.022,g,8);G.hu([[-.03,.026,-.034,.034],[.03,.028,-.04,.04]],.012,.012,g);if(o.gem)for(const e of[-1,1]){const K=G.sd(e,.028);K.poly(K.ci(0,0,.014,10),-.005,.01,'#c02830',{em:1,glow:.15},.6);}}
  const b=o.bend||0,ax=t=>[.03+L*t,-b*t*t,0],rr=t=>r*(1.1-.28*t),sq=(x,y,z)=>G.M(x,y,z*.62),band=(t0,t1,k,cc)=>sweepTube(G.out,sq,[ax(t0),ax((t0+t1)/2),ax(t1)],rr(t0)*k,10,cc);sweepTube(G.out,sq,[...Array(13)].map((_,q)=>ax(q/12)),rr,10,sc);
  band(0,.07,1.2,g);for(const t of o.bd||[.3,.6])band(t,t+.025,1.22,o.bc||g);band(.88,.97,1.22,g);psBall(G,ax(1),[.03,r*.95,r*.6],g,10);for(const t of[.02,.92])for(const e of[-1,1]){const p=ax(t);psStud(psSide(G,p[0],p[1],e*rr(t)*.74,e),'dome',.009,o.gem?'#c02830':g);}for(const t of o.strap||[])band(t,t+.035,1.28,'#6a3028');}
function psSpear(G){const m='#50565e',br='#7a6248';G.la([[-.5,.02],[.1,.02]],0,0,br,12);for(let q=0;q<9;q++)G.la([[-.46+q*.062,.024],[-.445+q*.062,.024]],0,0,shadeHex(br,.75),12);G.la([[.08,.03],[.16,.034],[.2,.05],[.24,.05],[.3,.036]],0,0,m,14);const r=t9Rn(9);for(let q=0;q<13;q++){const a=q*2.4,x=.13+q*.013,l=.06+r()*.02;G.cy([x,Math.cos(a)*.02,Math.sin(a)*.02],[x+.02,Math.cos(a)*l,Math.sin(a)*l],.016,q%2?shadeHex(m,1.2):m,9);}G.cy([.17,.02,0],[.12,.12,0],.016,m,10);psBall(G,[.115,.128,0],.02,'#b0a488',8);psTube(G,[[-.1,.015,.015],[0,.06,.03],[.12,.04,.035]],.007,br,.06);psBlade(G,.28,.72,.062,'#9098a4',.018);G.hu([[.27,.024,-.05,.05],[.36,.02,-.03,.03]],.01,.01,m);}
const psHip=(P,p,d,o)=>psCross(psO(P,p,d,[.8,0,-.4]),o);
const PSW={
 ps_gold:{r:P=>{const H=psHG(P,.02);psRifle(T8KM((x,y,z)=>H.M(x*1.12,y*1.5-.02,z*1.7),P,1),'#68727f');for(const e of[-1,1]){const K=H.sd(e,.05);K.pan(-.3,-.12,-.02,.1,.02,-.01,.014,'#7a8490');K.pan(.0,.2,.0,.06,.012,-.01,.012,'#525a66');K.bolts(-.28,.0,-.14,.0,.014,3,.01);K.box(.24,.46,.05,.066,0,.01,'#3a4048');}H.hu([[-.12,.03,.14,.21],[.26,.03,.14,.2]],.02,.014,'#7a8490');},
  l:P=>{const G=psO(P,[0,-.45,.02],[-.41,-.2,.9],[.4,.6,0]),B='#26282a',Y='#dca53c';G.la([[-.78,.03],[.36,.026]],0,0,B,14);for(const x of[-.78,-.7,.31,.36])G.la([[x-.015,.037],[x+.02,.037]],0,0,PSK.lt,14);G.hu([[-.68,.034,-.04,.044],[-.5,.034,-.04,.044]],.02,.02,PSK.gy);for(const x of[-.66,-.52])psStud(G.fc([x,.046,0],[1,0,0],[0,0,1],[0,1,0]),'bolt',.016,PSK.gy);for(const x of[-.4,-.25,.18])G.la([[x,.034],[x+.025,.034]],0,0,PSK.gy,12);
   const A=t=>[-.8-.5*t,.07*t*t,0];sweepTube(P,G.M,[...Array(9)].map((_,q)=>A(q/8)),.023,10,Y);for(const e of[-1,1])sweepTube(P,G.M,[...Array(9)].map((_,q)=>v3.add(A(q/8),[0,0,e*.021])),.007,5,'#b83020');const q=A(1);G.la([[q[0]-.035,.034],[q[0]+.01,.034]],q[1],0,PSK.lt,14);G.la([[q[0]-.038,.015],[q[0]-.03,.015]],q[1],0,PSK.bk,8);},
  h:P=>{const G=psO(P,[-.38,1.86,-.3],[.05,-1,.25],[1,0,0]);G.la([[-.5,.018],[-.07,.021]],0,0,'#d8a038',12);for(const e of[-1,1])G.sd(e,.019).box(-.48,-.1,-.006,.006,0,.006,'#b83020');G.la([[-.54,.027],[-.49,.027]],0,0,PSK.lt,14);G.la([[-.08,.03],[-.03,.03]],0,0,PSK.lt,14);G.la([[-.03,.026],[.6,.022]],0,0,'#26282a',12);}},
 ps_steel:{r:P=>psBlunder(psHG(P,.35)),l:P=>psRevolver(psHG(P,.12)),h:P=>psHip(P,[0.295,1.100,-0.050],[-.1,-.72,-.62],{gp:'#b88a28',sc:'#6a2a24',L:.74,gem:1,pom:[.045,.026,.022],bd:[.2,.5],strap:[.34]})},
 ps_olive:{r:P=>psSpear(psHG(P,.22)),h:P=>psHip(P,[0.315,1.020,-0.090],[-.08,-.82,-.5],{gp:'#b03038',sc:'#3c6444',L:.62,gem:1,bd:[.1,.16]})},
 ps_rock:{r:P=>{const G=psHG(P,.2);G.hu([[-.08,.026,-.05,.05],[.1,.024,-.06,.06]],.02,.02,'#6a6880');for(const x of[-.04,.05])psStud(psSide(G,x,0,.026),'bolt',.02,'#7a7890');psBlade(G,.08,.84,.062,'#74748c',.02);},h:P=>{psHip(P,[0.295,1.080,-0.150],[-.14,-.8,-.56],{gp:'#5a4a48',sc:'#5e6444',L:.8,gem:1,bd:[.14,.3,.55],strap:[.06]});psCross(psO(P,[.06,1.0,-.32],[-.62,-.66,-.24],[.6,0,-.3]),{gp:'#6a3038',sc:'#4a4c60',L:.7,bd:[.2,.5,.8]});}},
 ps_sand:{h:P=>{psHip(P,[0.315,1.100,-0.130],[-.1,-.86,-.5],{kind:'saber',g:'#b0b4b8',gp:'#8a6a30',sc:'#34383e',L:.98,bend:.05,r:.032,bd:[.2,.42,.68],bc:'#a84038',strap:[.12]});psCross(psO(P,[-.4,1.98,-.36],[.02,-1,.3],[1,0,0]),{g:'#8e98a4',gp:'#4a5468',sc:'#4c5468',L:.76});}},
 ps_psi:{r:P=>psTwinGun(psHG(P,.25),'#484c5c'),h:P=>psHip(P,[0.315,1.080,-0.130],[-.1,-.76,-.6],{gp:'#2e5a44',sc:'#8a2430',L:.68,gem:1,pom:[.05,.036,.02],bd:[.1,.14]})},
 ps_mono:{r:P=>psShotgun(psHG(P,.2),'#50565e'),h:P=>psHip(P,[0.255,0.980,-0.210],[-.1,-.86,-.4],{kind:'saber',g:'#d0c490',gp:'#c0ac78',sc:'#c0a870',L:.66,gem:1,bd:[.16,.34],bc:'#a06a28'})},
 ps_scar:{h:P=>psHip(P,[0.315,1.000,-0.110],[-.1,-.82,-.56],{g:'#c4a44a',gp:'#b8a888',sc:'#6e5c38',L:.82,gem:1,pom:[.05,.046,.024],bd:[.32],r:.032})},
 ps_hunch:{r:P=>psRifle(psHG(P,.3),'#4a5260','#a03a36'),h:P=>psHip(P,[0.315,1.080,-0.150],[-.12,-.84,-.44],{g:'#c4a44a',gp:'#6a4028',sc:'#3a3c40',L:.56,r:.036,gem:1,strap:[.08,.15]})}};

/* ---- 節の形と姿勢 ---- */
const PSMAT=new Set(['ps_olive','ps_rock','ps_sand']); // つやのない地の鎧
const PSC={},PSMESH={};
function psParts(id,g){const k=id+g;if(PSC[k])return PSC[k];const P=PSC[k]=[],T=PSD[id],G=g==='to'?T8KM((x,y,z)=>{const t=clamp((y-.84)/.6,0,1),b=Math.sin(t*Math.PI);const w=id==='ps_mono'||id==='ps_hunch'?-.04:.1;return[x*(1-.05*b),y+.085*b,-z*(1-w*b)];},P,1):g==='hd'?T8KM((x,y,z)=>[x,y,-z],P,1):psG(P),F={to:psTorso,ua:psUA,fa:psFA,th:psThigh,sh:psShin,ft:psFoot}[g];if(g==='hd')PSH[id](G,T,T.c,psC(T));else if(F)F(G,T);else if(PSW[id][g])PSW[id][g](P);for(const p of P)if(p.faces.length>6&&!p.em){p.sm=1;if(!p.mt&&!PSMAT.has(id))p.gl=1;}return P;}
function psMesh(id,g){const k=id+g;if(PSMESH[k]===undefined){const P=psParts(id,g);PSMESH[k]=P.length?fillMesh(mkMesh(),P,{}):null;}return PSMESH[k];}
const PSALL=.95;
const psSc=(q,y,z)=>{const m=M4.id();m[0]=q;m[5]=y||q;m[10]=z||q;return m;},PSYS=(()=>{const m=M4.id();m[5]=1.09;return m;})();
const psRz=a=>axisRot([0,0,1],a),psRx=a=>axisRot([1,0,0],a),psX=(...A)=>A.reduce((a,b)=>M4.mul(a,b));
/* 節ごとの行列の一覧 [節, 行列]。p＝{kind:'stand'（立つ）|'walk'|'sit'|'work'|'ready'（構える）|'kneel'（片ひざ）, ph} */
function psPose(id,p){p=p||{};const J=PSJ,D=PSBD[id],HD=D.hd,k=p.kind||'stand',T4=M4.tr,mz=M4.mz(),O=[],ph=p.ph||0,sw=k==='walk'?Math.sin(ph):0,ln=D.lean;
  const lg=[1,-1].map(e=>{let h,kn,sp=D.sp;if(k==='walk'){h=e*sw*.5+.06;kn=-.14-.5*Math.max(0,Math.cos(ph+(e>0?0:Math.PI)));}else if(k==='sit'){h=1.86;kn=-1.62;sp=.1;}else if(k==='kneel'){h=e>0?1.45:-.12;kn=e>0?-1.45:-1.42;sp=.06;}else if(k==='ready'){h=e>0?-.26:.42;kn=e>0?-.22:-.46;sp=.12;}else{h=e>0?.0:.16;kn=e>0?-.05:-.2;}
    return{e,h,kn,sp,dn:k==='kneel'&&e<0?J.th*Math.cos(h)+.1:J.th*Math.cos(h)*Math.cos(sp)+J.sh*Math.cos(h+kn)+.09};});
  const B=T4(0,Math.max(...lg.map(l=>l.dn))-J.hipY,0),H0=psX(B,T4(0,J.hipY,0)),TO=psX(H0,psRz(-(ln+(k==='ready'?.1:k==='walk'?.05:0))),T4(0,-J.hipY,0));
  O.push(['to',psX(TO,psSc(D.tx,1,D.tz))],['h',TO],['hd',psX(TO,T4(HD[0],HD[1],0),psRz((k==='ready'?.08:ln*.5)-HD[3]),axisRot([0,1,0],k==='stand'?-(HD[4]||0):0),psSc(HD[2]))]);
  for(const l of lg){const H=psX(l.e<0?M4.mul(H0,mz):H0,T4(0,0,J.hipZ),psRx(-l.sp),psRz(l.h)),K=psX(H,T4(0,-J.th,0),psRz(l.kn));O.push(['th',psX(H,psSc(D.tS,1.09,D.tS))],['sh',psX(K,psSc(D.sS,1,D.sS))],['ft',psX(K,T4(0,-J.sh,0),psRz(k==='kneel'&&l.e<0?-.9:-(l.h+l.kn)),psRx(l.sp),psSc(1.04,1.12,1.12))]);}
  for(const e of[1,-1]){let s=e>0?-.02:.08,el=e>0?.3:.42,ab=.2;if(id==='ps_gold'&&e<0&&k==='stand'){s=.1;el=.36;ab=.3;}if(k==='walk'){s=-e*sw*.4;el=.4;}else if(k==='sit'){s=.45;el=.95;ab=.16;}else if(k==='work'){s=.5+.08*Math.sin(ph);el=1;ab=.1;}else if(k==='ready'){s=e>0?.5:.15;el=e>0?1:.5;ab=e>0?.14:.32;}else if(k==='kneel'){s=e>0?.5:.1;el=e>0?.95:.3;}
    const A0=psX(TO,T4(0,D.shY,0)),A=psX(e<0?M4.mul(A0,mz):A0,T4(0,0,D.shZ),psRx(-ab),psRz(s)),F=psX(A,T4(0,-D.ua,0),psRx(ab*.8),psRz(el));O.push(['ua',M4.mul(A,psSc(D.uS))],['fa',M4.mul(F,psSc(D.fS))],[e>0?'r':'l',psX(F,T4(0,-.47*D.fS,0),psSc(D.fS*(D.gS||1)),T4(0,.47,0))]);}
  return O.map(([g,m])=>[g,psX(psSc(PSALL*(D.al||1)),m)]);}
/* ---- 車両に置くスーツ ---- */
// 部品の組を行列で動かした写し（左は鏡）
function psMove(P,m,id,out){const p3=v=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]],n3=v=>norm([m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]]);
  for(const p of P){const c=p3([p.cx,p.cy,p.cz]);out.push(Object.assign({},p,{item:id,cx:c[0],cy:c[1],cz:c[2],faces:p.faces.map(f=>{const n=n3(f.n);return Object.assign({},f,{v:f.v.map(p3),n,s:shadeOf(n),fc:p3(f.fc)});})}));}}
const PSPOSE={stand:'立つ',ready:'構える',kneel:'片ひざ'};
const psGear=g=>g==='r'||g==='l'||g==='h';
for(const k in PSN)ITEMS[k]={name:PSN[k],cat:'設備',ext:1,w:1,d:1,col:PSD[k].c,wt:0.4,pw:0,cf:0,special:'suit',suit:1};
{const _s=specialParts;specialParts=function(it,base,out){if(!ITEMS[it.t].suit)return _s.apply(this,arguments);const [fw,fd]=fp(it),w0=g2w(it.i,it.j),B=psX(M4.tr(w0[0]+fw/2,base,w0[1]+fd/2),axisRot([0,1,0],-(it.r||0)*Math.PI/2));
  for(const [g,m] of psPose(it.t,{kind:PSPOSE[it.sp]?it.sp:'stand'}))if(!(it.nw&&psGear(g)))psMove(psParts(it.t,g),M4.mul(B,m),it.id,out);};}
// 外に置くときは「装備」、車内では「設備」の部品の列に、見出しを付けて並べる
{const _o=EXTTABS['装備'];EXTTABS['装備']=function(){const h=_o.apply(this,arguments),i=h.indexOf('<button class="it" data-tool="ps_gold"');return i>0?h.slice(0,i)+SEP('パワードスーツ')+h.slice(i):h;};}
// 姿勢と武器：置く前（PRE）と、選んだスーツの小窓。左右対称の相手も一緒に変わる
const psRow=(at,o)=>`<div class="ahd">姿勢</div>`+Object.keys(PSPOSE).map(k=>`<button class="it${(o.sp||'stand')===k?' on':''}" data-psu="${at}:sp:${k}">${PSPOSE[k]}</button>`).join('')+`<button class="it" data-psu="${at}:sp:stand"><div style="font-size:15px;line-height:18px;margin-bottom:1px">↺</div>最初に<small>立つ</small></button>`
  +`<div class="ahd">武器</div><button class="it${o.nw?'':' on'}" data-psu="${at}:nw:0">武器あり</button><button class="it${o.nw?' on':''}" data-psu="${at}:nw:1">武器なし</button><button class="it" data-psu="${at}:nw:0"><div style="font-size:15px;line-height:18px;margin-bottom:1px">↺</div>最初に<small>武器あり</small></button>`;
const psSet=(o,k,v)=>{if(k==='nw'){if(v==='1')o.nw=1;else delete o.nw;}else if(v==='stand')delete o.sp;else o.sp=v;};
const psSel=()=>{if(selbB()||selwS()||SELE||selsOn())return null;const L=items.filter(o=>selSet.has(o.id));return L.length&&L.every(o=>ITEMS[o.t]&&ITEMS[o.t].suit)?L:null;};
const psPreO=()=>pending&&pending.kind==='item'?{sp:pending.sp||PRE.sp,nw:pending.nw!=null?pending.nw:PRE.nw}:PRE;
{const _h=preHtml;preHtml=function(){const h=_h.apply(this,arguments),k=pending&&pending.kind==='item'?pending.t:tool;return ITEMS[k]&&ITEMS[k].suit?h+psRow('pre',psPreO()):h;};}
{const _h=selWinHtml;selWinHtml=function(){const h=_h.apply(this,arguments),L=psSel();return L?h+psRow('it',L[0]):h;};}
{const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-psu^="it:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const L=psSel();if(!L)return;if(!editable()){toast('改造は都市の中でだけできます');return;}
  pushHist();const [,k,v]=b.dataset.psu.split(':');for(const o of L){psSet(o,k,v);const m=itMate(o);if(m&&m.t===o.t)psSet(m,k,v);}changed(true);showSel();toast(k==='nw'?(v==='1'?'武器を外しました':'武器を持たせました'):'姿勢を「'+PSPOSE[v]+'」にしました');});return r;};}
{const _a=preApply;preApply=function(it){const r=_a.apply(this,arguments);if(r&&ITEMS[r.t]&&ITEMS[r.t].suit){if(PRE.sp)r.sp=PRE.sp;if(PRE.nw)r.nw=1;}return r;};}
{const _v=vehUiReset;vehUiReset=function(){delete PRE.sp;delete PRE.nw;return _v.apply(this,arguments);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-psu^="pre:"]');if(!b)return;const [,k,v]=b.dataset.psu.split(':');psSet(PRE,k,v);if(pending&&pending.kind==='item')psSet(pending,k,v);buildPalette();},true);

/* ---- 乗組員が着る：見た目の編集の「スーツ」。眠るときと、天井が1.8m以下の部屋では脱いだ姿になる ---- */
const PSKEY=Object.keys(PSN);
Object.assign(LOOKOPT,{suit:['着ない',...PSKEY.map(k=>PSN[k])],suitw:['武器あり','武器なし']});Object.assign(LOOKN,{suit:'スーツ',suitw:'武器'});
{const _l=lookOf;lookOf=function(cr){const L=_l.apply(this,arguments);if(L.suit==null){L.suit=0;L.suitw=0;}return L;};}
const PSCR=0.93; // 車内で動けるよう、着た姿は少し小さくする（背の高さ約2.1m）
{const _c=crewParts;crewParts=function(cr,out){const L=lookOf(cr),id=PSKEY[(L.suit|0)-1],q=id&&cr.pose!=='sleep'?crewLow(cr):null;if(!q||q.sp<0.8)return _c.apply(this,arguments);
  const [wx,wz]=g2w(cr.px,cr.pz),sit=cr.pose==='sit',kind=sit?'sit':cr.pose==='walk'||cr.pose==='climb'?'walk':cr.pose==='work'?'work':'stand',s=PSCR*(q.sp<1?0.9:1),PO=psPose(id,{kind,ph:cr.phase||0});
  let y0=FY+cr.wy+cr.py+(q.dy||0);if(sit)y0+=0.16-s*(PO[0][1][13]+PSJ.hipY*PSALL*(PSBD[id].al||1));
  const B=psX(M4.tr(wx,y0,wz),axisRot([0,1,0],Math.atan2(-cr.face[1],cr.face[0])),psSc(s)),nw=L.suitw||sit||cr.pose==='climb'||kind==='work';
  (out._suits||(out._suits=[])).push(...PO.filter(([g])=>!(psGear(g)&&nw)).map(([g,m])=>[id,g,M4.mul(B,m)]));cr._head=[wx,y0+(sit?1.75:2.25)*s,wz];};}
// 描くとき：乗組員の形と一緒に、スーツの節を1つずつ描く
{const _d=dynMesh;dynMesh=function(name,parts){const m=_d.apply(this,arguments);m._suits=parts._suits||null;return m;};}
{const _m=drawMesh;drawMesh=function(m,model,opt){const r=_m.apply(this,arguments);if(m._suits)for(const [id,g,M] of m._suits){const q=psMesh(id,g);if(q)_m(q,M4.mul(model||MODEL_ID,M),opt);}return r;};}
// 斜め前から見た、線のない小さな絵
const PSPIC={};function psPic(id,nw,W,H){const P=[],A=axisRot([0,1,0],-1.05);for(const [g,m] of psPose(id,{}))if(!(nw&&psGear(g)))psMove(psParts(id,g),M4.mul(A,m),0,P);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),F=[];let x0=9,x1=-9,y0=9,y1=-9;for(const p of P)for(const f of p.faces){if(f.n[2]<=0)continue;F.push(f);for(const v of f.v){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);}}
  F.sort((a,b)=>a.fc[2]-b.fc[2]);const k=Math.min(W*.92/(x1-x0),H*.94/(y1-y0)),cx=(x0+x1)/2,cy=(y0+y1)/2;for(const f of F){g.beginPath();f.v.forEach((v,i)=>{const X=W/2+(v[0]-cx)*k,Y=H/2-(v[1]-cy)*k;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.closePath();g.fillStyle=g.strokeStyle=`rgb(${f.c.map(v=>Math.min(255,v*f.s*1.12|0))})`;g.lineWidth=.6;g.fill();g.stroke();}return cv;}
// 見た目の編集の絵：スーツを着ているときは、その姿を描く
{const _p=lookPortrait;lookPortrait=function(cv,cr){cv.style.alignSelf='flex-start';const b=document.querySelector('[data-lk="suit"]');if(b){b.parentElement.style.flexWrap='wrap';b.parentElement.firstElementChild.style.flex='none';}const L=lookOf(cr),id=PSKEY[(L.suit|0)-1];if(!id)return _p.apply(this,arguments);const key='port_'+id+(L.suitw?1:0),g=cv.getContext('2d');
  const c=PSPIC[key]||(PSPIC[key]=psPic(id,L.suitw,cv.width*2,cv.height*2));g.fillStyle='#3a3530';g.fillRect(0,0,cv.width,cv.height);g.imageSmoothingQuality='high';g.drawImage(c,0,0,cv.width,cv.height);};}
// 部品の列の絵
{const _t=makeThumb;makeThumb=function(t){return ITEMS[t]&&ITEMS[t].suit?thumbCrop(psPic(t,0,368,512)):_t.apply(this,arguments);};}
