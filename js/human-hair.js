'use strict';
/* ==== 人の頭と髪（js/human.js の hmMake から呼ぶ） ====
   2026-12-22 作者の指示「受付のリタとの違いを洗い出して、基本から作り直せ」。人体データの頭をゆがめるのをやめ、
   リタ（voxel-tools/chara2/p3.mjs）と同じ作り方にした：高さごとの断面をつないだなめらかな頭・線で描く顔・大きなかたまりと、とがった束の髪。
   頭の中の場所（単位 m。身長172cmのとき）：目の高さが y＝0、左が +x、前が +z（目玉の奥行きが0）。角度は正面が0、左が＋（度） */
const hvN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];},hvX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],hvD=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// 高さごとの断面 [高さ, 横の半分, 前, 後ろ]（mm）。女＝リタの頭そのまま、男＝あごを広く長く
const HDT=(()=>{const T=[[131,0,-68,-68],[130.4,5,-63,-73],[128,23,-42,-95],[122.4,39,-22.7,-110],[113.3,54.4,-7.5,-124.6],[99.7,69.3,7.9,-138.2],[86.1,78.4,17,-147.3],[68,85.4,24,-155.2],[45.3,88.3,26.3,-158.6],[22.7,86.8,24.5,-156.4],[9.1,83.6,19.9,-150.2],[-4.5,78.9,16.5,-139.4],[-18.1,74.3,16.8,-128],[-31.7,69.6,17.7,-119],[-45.3,64,17.2,-107.6],[-58.9,56,15.9,-91.8],[-70.2,46.2,12.7,-77],[-79.3,36.9,10,-64.6],[-88.4,25.2,6.8,-47.6],[-95.2,14.3,2.7,-28.3],[-98.8,5.2,-2.3,-14.7],[-99.6,0,-8,-9]];
 const M=T.filter(r=>r[0]>0).map(([y,w,f,b])=>[y,w*.955,f,b]).concat([[-4.5,77,17.5,-140],[-18.1,74.5,17.5,-129],[-31.7,71.6,18,-120],[-45.3,67.8,17.8,-109],[-58.9,62.4,17,-95],[-70.2,55.6,15.4,-82],[-79.3,48,13.8,-70],[-88.4,37.6,11.8,-56],[-96,26,8.6,-40],[-101.5,14,3.5,-24],[-103.4,6,-2,-14],[-104,0,-7,-8]]);
 return[M,T].map(t=>t.map(r=>r.map(v=>v/1000)));})();
const hdG=(a,c,s)=>Math.exp(-(((a-c)/s)**2)),hdS=e=>v=>Math.sign(v)*Math.abs(v)**e;
function hdLin(T,x){let i=0;while(i<T.length-2&&T[i+1][0]<x)i++;const a=T[i],b=T[i+1],h=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/h)),p=T[i-1]||a,q=T[i+2]||b,m0=i?(b[1]-p[1])/(b[0]-p[0])*h:0,m1=T[i+2]?(q[1]-a[1])/(q[0]-a[0])*h:0,u=t*t,w=u*t;return(2*w-3*u+1)*a[1]+(w-2*u+t)*m0+(3*u-2*w)*b[1]+(w-u)*m1;}
/* 髪の生えぎわ：角度（正面0〜後ろ180）ごとの高さ。js/human-gl.js の hdHL と同じ表 */
const HDL=[[0,.062],[22,.065],[38,.060],[50,.046],[58,.028],[64,.006],[70,-.012],[80,-.012],[86,.008],[94,.018],[106,.012],[114,-.006],[122,-.028],[140,-.040],[180,-.042]];
/* 1人ぶんの頭の面。p(y,角度,外へ)＝面の上の点、xy(x,y)＝正面から見た場所の点、can＝スライダーで動かす前の点 */
function hdMake(L){const T=HDT[L.sex?1:0],fem=!!L.sex,f=L.face||{},wt=(L.wt|0)/100,v=k=>(f[k]|0)/100+(k==='ck'?.55*Math.max(-.6,wt):k==='fw'?.30*Math.max(-.4,wt):0),ss=hmSS,n=T.length,mem=new Map();
 const row=y=>{y=Math.max(T[n-1][0],Math.min(T[0][0],y));let r=mem.get(y);if(r)return r;let i=0;while(i<n-2&&T[i+1][0]>y)i++;const g=k=>T[Math.max(0,Math.min(n-1,k))],P0=g(i-1),A=g(i),B=g(i+1),C=g(i+2),h=B[0]-A[0],t=(y-A[0])/h,o=[y];
  for(let k=1;k<4;k++){const m0=i?(B[k]-P0[k])/(B[0]-P0[0])*h:(B[k]-A[k]),m1=i<n-2?(C[k]-A[k])/(C[0]-A[0])*h:(B[k]-A[k]),t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*A[k]+(t3-2*t2+t)*m0+(3*t2-2*t3)*B[k]+(t3-t2)*m1);}
  o[1]=Math.max(0,o[1]);const face=ss(.050,-.004,y)*(1-ss(-.082,-.098,y)*.5);o.push(Math.max(-.066,(o[2]+o[3])/2+.0136*ss(-.091,-.045,y)),1+(.02+(fem?.10:.05)*ss(-.009,-.045,y))*face);mem.set(y,o);return o;};
 // 顔の小さな起伏（リタと同じ：鼻・鼻すじ・唇・あご先・目のくぼみ・まゆの下）
 const bump=(x,y)=>{const a=Math.abs(x);return .0168*(fem?1:1.12)*hdG(x,0,.0072)*(y>-.0304?hdG(y,-.0304,.0140):hdG(y,-.0304,.0054))+(fem?.0027:.0040)*hdG(x,0,.0102)*hdG(y,-.0068,.0159)+.0030*hdG(x,0,.0125)*hdG(y,-.0557,.0042)+.0024*hdG(x,0,.0115)*hdG(y,-.0657,.0042)+.0027*hdG(x,0,.0150)*hdG(y,-.0884,.0070)
  -(.0100+.0022*v('ez'))*ss(.0057,.0193,a)*(1-ss(.052,.075,a))*hdG(y,.0005,.0140)-.0025*hdG(x,0,.0136)*hdG(y,-.0739,.0045)+(fem?.0023:.0036)*hdG(a,.0408,.0227)*hdG(y,.0204,.0070)+.0018*hdG(a,.0476,.0180)*hdG(y,-.0204,.0113);};
 const can=(y,th,off)=>{const r=row(y),s=Math.sin(th),c=Math.cos(th),A=c>0?hdS(r[5]):q=>q,o=off||0,x=(r[1]+o)*A(s);let z=c>0?r[4]+(r[2]+o-r[4])*A(c):r[4]-(r[4]-r[3]+o)*Math.abs(A(c));if(c>0)z+=bump(x,r[0])*(o?Math.max(0,1-o/.006):1);return[x,r[0]+(o?o*ss(.036,.100,r[0])*1.7:0),z];};
 // 顔の編集のスライダー：面の上の点をなめらかに動かす（髪・帽子・目も同じ式で付いてくる）
 const mv=p=>{let [x,y,z]=p;const a=Math.abs(x),sg=x<0?-1:1,fr=ss(-.065,-.005,z);
  let k=1+.10*v('fw')*ss(.085,.015,y)+.13*v('jw')*hdG(y,-.064,.021)+.08*v('ck')*hdG(y,-.046,.019)+.045*v('cb')*hdG(y,-.016,.015);x*=k;x+=sg*v('cw')*(v('cw')<0?.0050:.0055)*ss(0,.007,a)*hdG(y,-.092,.012);
  z+=fr*(v('ck')*.0030*hdG(a,.045,.020)*hdG(y,-.045,.018)+v('cb')*.0032*hdG(a,.050,.016)*hdG(y,-.018,.012)+v('fh')*.0085*hdG(y,.058,.030)*Math.max(0,1-(a/.075)**2)+v('cp')*(v('cp')<0?.0045:.0085)*ss(-.056,-.092,y));
  if(z>0){const N=hdG(x,0,.0078),t=hdG(y,-.0304,.0120);z+=v('nh')*.0070*N*t+v('nb')*.0034*N*hdG(y,-.0120,.0100)+v('nw')*.0036*hdG(a,.0095,.0050)*hdG(y,-.0335,.0060)+v('mp')*.0045*hdG(x,0,.0150)*hdG(y,-.0600,.0110);y+=hdG(x,0,.0120)*(v('nt')*.0045*hdG(y,-.0300,.0090)-v('nl')*.0052*hdG(y,-.0320,.0130));}
  y-=v('cl')*(v('cl')<0?.0070:.0095)*ss(-.068,-.098,y)*ss(-.075,-.02,z);if(y<0)y*=1+.12*v('fl')*ss(-.150,-.03,z);return[x,y,z];};
 const p=(y,th,off)=>mv(can(y,th,off)),ang=(x,y)=>{const r=row(y);return Math.asin(Math.max(-1,Math.min(1,hdS(1/r[5])(x/(r[1]||1e-4)))));},xy=(x,y,off)=>{const q=can(y,ang(x,y),0);q[2]+=off||0;return mv(q);};
 // 髪の面：耳の下からは、まっすぐ下へ下ろす
 const hs=(y,deg,off)=>{const th=deg*Math.PI/180,y0=-.022;if(y>=y0)return p(y,th,off);const q=p(y0,th,off);q[1]+=y-y0;return q;};
 return{can,mv,p,xy,hs,v,fem,top:T[0][0],bot:T[n-1][0]};}
/* 首の付け根の輪：体を高さ yc で切った所の、角度ごとの半径 */
function hmNeckRing(q){const {b,P,V,h,tri,kS}=q,m=q.lod?14:28,J=k=>b.J(P,k),yc=J('neck01')[1]+.13*(J('head')[1]-J('neck01')[1]),cz=(J('neck01')[2]+J('neck02')[2])/2+.006*kS,A=new Float32Array(m);
 for(let k=0;k<tri.length;k+=3)for(let e=0;e<3;e++){const a=tri[k+e],c=tri[k+(e+1)%3],y0=V[a*3+1]-yc,y1=V[c*3+1]-yc;if(y0*y1>0||y0===y1||h[a*4+3]>.03||h[a*4+3]<-1||h[a*4+1]<5.5||h[a*4+1]>6.6)continue;const t=y0/(y0-y1),x=V[a*3]+(V[c*3]-V[a*3])*t,z=V[a*3+2]+(V[c*3+2]-V[a*3+2])*t-cz,r=Math.hypot(x,z),j=Math.round((Math.atan2(x,z)/(Math.PI*2)+1)*m)%m;if(r>.02*kS&&(!A[j]||r<A[j]))A[j]=r;}
 let R=[...A];for(let it=0;it<m;it++)R=R.map((r,j)=>{if(r)return r;const a=R[(j+1)%m],c=R[(j+m-1)%m];return a&&c?(a+c)/2:a||c;});for(let it=0;it<3;it++)R=R.map((r,j)=>(r*2+R[(j+1)%m]+R[(j+m-1)%m])/4);
 const jn=['neck01','neck02','neck03','head'].map(k=>[J(k)[1],b.bi[k]]),bw=y=>{let i=0;while(i<2&&y>jn[i+1][0])i++;const t=Math.max(0,Math.min(1,(y-jn[i][0])/(jn[i+1][0]-jn[i][0])));return[[jn[i][1],1-t],[jn[i+1][1],t]];};
 return{R,m,yc,cz,bw,at:a=>{const u=((a/(Math.PI*2)*m)%m+m)%m,i=Math.floor(u),f=u-i;return R[i%m]*(1-f)+R[(i+1)%m]*f;}};}
/* 頭・首・耳を組み立てて G に入れる。返り値の V・h は、帽子や髪が頭の形を調べるための点 */
function hmHeadGeo(G,q){const {b,L,lod,fine,V,h,nv,kS,P,tri}=q,D=hdMake(L),hd=b.bi.head,ss=hmSS,fem=!!L.sex,E=[0,0,0];let k0=0;for(let i=0;i<nv;i++)if(b.eye[i]){E[1]+=V[i*3+1];E[2]+=V[i*3+2];k0++;}E[1]=E[1]/k0-.012*kS;E[2]=E[2]/k0-.004*kS;
 const W=p=>[p[0]*kS,E[1]+p[1]*kS,E[2]+p[2]*kS],XV=[],XH=[];
 const grid=(gr,H,B,cb,out,uv)=>{const N=gr.length,M=gr[0].length,b0=G.v.length/3,NN=new Float32Array(N*M*3),id=(i,j)=>i*M+j,T=[];for(let i=0;i+1<N;i++)for(let j=0;j+1<M;j++){const a=id(i,j),c=id(i,j+1),d=id(i+1,j),e=id(i+1,j+1);T.push(out>0?[a,d,e]:[a,e,d],out>0?[a,e,c]:[a,c,e]);}
  for(const t of T){const [a,c,d]=t.map(i=>gr[i/M|0][i%M]),u=[0,1,2].map(k=>c[k]-a[k]),w=[0,1,2].map(k=>d[k]-a[k]),n=hvX(u,w);for(const i of t)for(let k=0;k<3;k++)NN[i*3+k]+=n[k];}
  const same=(i,j)=>{for(let k=0;k<3;k++)NN[i*3+k]=NN[j*3+k]=NN[i*3+k]+NN[j*3+k];};if(gr[0][0].every((v,k)=>Math.abs(v-gr[0][M-1][k])<1e-7))for(let i=0;i<N;i++)same(id(i,0),id(i,M-1));
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const o=id(i,j)*3;let n=[NN[o],NN[o+1],NN[o+2]];if(Math.hypot(...n)<1e-12)n=[0,i<N/2?1:-1,0];n=hvN(n);G.v.push(...gr[i][j]);G.n.push(...n);G.c.push(.5,0,cb);G.h.push(...H(i,j));G.em.push(0);G.uv.push(...(uv?uv(j):[0,0]));hmBW(G,B(i,j));}for(const t of T)G.t.push(...t.map(i=>i+b0));};
 // 頭。正面のほうを細かく分ける
 const N=lod?26:fine?84:46,M=lod?36:fine?120:64,ths=[...Array(M+1)].map((_,j)=>{const t=j/M*2-1;return Math.PI*(t*.66+.34*t*t*t);}),ys=[...Array(N+1)].map((_,i)=>{const t=i/N;return D.top+(D.bot-D.top)*(.32*(1-Math.cos(Math.PI*t))/2+.68*t);}),C=ys.map(y=>ths.map(t=>D.can(y,t))),gr=C.map(r=>r.map(p=>W(D.mv(p))));
 grid(gr,(i,j)=>[C[i][j][0],10+C[i][j][1]*10,C[i][j][2],0],()=>hd,1,1,j=>[.05+.9*Math.abs(ths[j])/Math.PI,.5]);for(let i=0;i<=N;i++)for(let j=0;j<M;j++){XV.push(...gr[i][j]);XH.push(C[i][j][0],10+C[i][j][1]*10,C[i][j][2],0);}
 // 首：体の首の輪から、頭の中まで
 {const J=k=>b.J(P,k),{R,m,yc:y0,cz,bw}=q.nr;
  const n=lod?6:10,yt=E[1]-.004*kS,zt=E[2]-.080*kS;
  const th=1+.12*Math.max(0,(L.wt|0)/100),gn=[];for(let i=0;i<=n;i++){const t=i/n,k=ss(0,.75,t),y=y0+(yt-y0)*t,c=cz+(zt-cz)*t;gn.push([...Array(m+1)].map((_,j)=>{const a=j%m/m*Math.PI*2,s=Math.sin(a),co=Math.cos(a),ex=(fem?.0415:.0535)*th*kS,ez=(co>0?(fem?.040:.043):(fem?.045:.050))*th*kS,r1=1/Math.hypot(s/ex,co/ez),r=R[j%m]*(1-k)+r1*k;return[s*r,y,c+co*r];}));}
  const hy=y=>{let k=5;const ja=['upperarm01.L','neck01','head'].map(k=>J(k)[1]);return y<ja[1]?5+(y-ja[0])/(ja[1]-ja[0]):6+(y-ja[1])/(ja[2]-ja[1]);},yr=p=>(p[1]-E[1])/kS;
  grid(gn,(i,j)=>{const p=gn[i][j];return[p[0]/kS,10+yr(p)*10,(p[2]-E[2])/kS,0];},i=>bw(gn[i][0][1]),0,-1);/* 面の向きは真横にそろえる（体とのつなぎ目に筋が出ないように） */for(let i=0,o=G.n.length-(n+1)*(m+1)*3;i<=n;i++)for(let j=0;j<=m;j++,o+=3){const a=j%m/m*Math.PI*2;G.n[o]=Math.sin(a);G.n[o+1]=0;G.n[o+2]=Math.cos(a);}for(const r of gn)for(let j=0;j<m;j++){XV.push(...r[j]);XH.push(r[j][0]/kS,Math.min(6.95,hy(r[j][1])),r[j][2]/kS,0);}}
 // 耳：前のはしが頭に付き、後ろが浮く皿の形。中の線を1本。長髪とおかっぱは髪に隠れるので作らない（髪から突き出るため）
 if(q.hst!==1&&q.hst!==5){const rs=1+.24*D.v('rs'),rt=D.v('rt'),n=lod?10:22,m=lod?3:6,yc=-.014,zc=-.066;for(const s of[-1,1]){const base=(y,z)=>{let lo=.6,hi=2.6;for(let i=0;i<18;i++){const t=(lo+hi)/2;if(D.can(y,t)[2]>z)lo=t;else hi=t;}return D.p(y,(lo+hi)/2);};
   const pt=(r,g,d)=>{const u=Math.cos(g),w=Math.sin(g),wy=r*w*.0290*rs,hw=(.0165-.0050*ss(.1,1,-w))*rs,dz=-r*u*hw-wy*.20,q=base(yc+wy,Math.min(-.03,zc+dz)),back=Math.max(0,(r*u+.75)/1.75),lift=.0010+(.0125+.0105*rt)*back**1.2+(r>.99?.0004:0)-.0040*Math.sin(Math.min(1,r)*Math.PI)*.8+d;return W([s*(q[0]+lift),q[1],q[2]]);};
   const gs=[...Array(m+1)].map((_,i)=>[...Array(n+1)].map((_,j)=>pt(i/m,(j%n)/n*Math.PI*2,0))),bk=[...Array(3)].map((_,i)=>[...Array(n+1)].map((_,j)=>pt(1-.35*i/2,(j%n)/n*Math.PI*2,-.0010-.0050*(i?1:0)-(i>1?.004:0))));
   grid(gs,()=>[0,10,0,-2],()=>hd,1,s);grid(bk,()=>[0,10,0,-2],()=>hd,1,s);
   if(!lod){const ln=[];for(let i=0;i<=9;i++){const g=2.75-3.35*i/9;ln.push(pt(.63,g,.0030));}hmLine(G,ln,ln.map((_,i)=>.0011*kS*Math.sin(Math.PI*(.12+.80*i/9))),hd);}}}
 return{D,W,E,XV,XH};}
/* 細い線：輪郭の線を付けない（二重に太くなるため） */
function hmLine(G,P,R,bone){const a=G.v.length/3;hmTube(G,P,R,4,[.055,.045,.11],bone);for(let i=a;i<G.v.length/3;i++)G.h[i*4+3]=-5.2;}
/* 髪：大きなかたまり（shell）に、とがった束（lock）を付ける。髪型 0短髪 1長髪 2結び髪 3坊主 4逆立ち 5おかっぱ */
function hmHair(G,q){const {b,L,lod,fine,kS,hat,hst,HD}=q;if(hst===3)return;const {D,W}=HD,hd=b.bi.head,ss=hmSS,fem=!!L.sex,cap=hat===1||hat===4,R=rng(L.hair*97+L.hairStyle*7+L.sex*3+5),SK=hst===1?hmBodyR(q):null,sp=b.bi.spine01,yn=b.J(q.P,'neck01')[1],yh=b.J(q.P,'head')[1],mir=R()<.5?1:-1;
 const bone=hst===1?p=>{const t=ss(yh-.02*kS,yn-.02*kS,p[1])*.75;return t>.01?[[hd,1-t],[sp,t]]:[[hd,1]];}:()=>hd,fit=(p,off)=>{const w=W(p);return SK?SK(w,(off||.004)*kS):w;};
 const add=(gr,ring,tone,out)=>{const N=gr.length,M=gr[0].length,V=[],T=[];for(const r of gr)for(const p of r)V.push(p);for(let i=0;i+1<N;i++)for(let j=0;j<(ring?M:M-1);j++){const a=i*M+j,c=i*M+(j+1)%M,d=a+M,e=c+M;T.push(out>0?[a,d,e]:[a,e,d],out>0?[a,e,c]:[a,c,e]);}const b0=G.v.length/3;hmAdd(G,V,T,[tone,0,0],(i,p)=>bone(p));for(let i=b0;i<G.v.length/3;i++)G.h[i*4+3]=-13;};
 const bl=a=>hdLin(HDL,Math.abs(a)),saw=(a,p,sh)=>{const u=(((a+720+6*Math.sin(a*.07))/p+(sh||0))%1+1)%1;return u<.70?u/.70:(1-u)/.30;};
 // かたまり：e＝下のはし・vol＝ふくらみ・eo＝はしの浮き
 const N=lod?12:fine?34:22,M=lod?48:fine?200:112,ag=j=>j/M*360-180,shell=(e,vol,eo)=>{const y0=D.top,gr=[...Array(N+1)].map((_,i)=>[...Array(M)].map((_,j)=>{const a=ag(j),s=i/N,ye=e(a),y=y0+(ye-y0)*Math.sin(s*Math.PI/2)**1.2,k=ss(.72,1,s)<1?1-ss(.72,1,s):0,o=vol(a,y)*(.22+.78*k)*(1-.38*hdG(y,.096,.026))+(1-k)*(eo?eo(a):0);return fit(D.hs(Math.min(y,y0-1e-5),a,o),o);}));add(gr,true,1,1);add([gr[N],[...Array(M)].map((_,j)=>{const a=ag(j),ye=e(a);return fit(D.hs(ye+.004,a,ye<-.03?-.004:-.0008),.001);})],true,.62,1);return gr;};
 // 髪の線：かたまりの上の細い線
 const line=(L9,w,vol)=>{if(lod)return;const P=L9.length>2?L9:[L9[0],L9[0].map((v,i)=>(v+L9[1][i])/2),L9[1]],Q=[];for(let i=0;i<=10;i++){const t=i/10,a=P[0].map((v,c)=>v*(1-t)**2+2*P[1][c]*t*(1-t)+P[2][c]*t*t);Q.push(fit(D.hs(a[1]/1000,a[0]*mir,vol(a[0]*mir,a[1]/1000)+.0004),.004));}hmLine(G,Q,Q.map((_,i)=>(w||.8)*.0014*kS*Math.sin(Math.PI*(.06+.90*i/10))),Q[5][1]<yn?sp:hd);};
 /* とがった束：A・B・C＝根元・途中・先。[角度,高さ,浮き] か {c:[x,y,z]}（mm）。w＝はば */
 const PF=[.30,.80,1,.86,.58,.28,0],lock=(A,B,C,w,fl,pf)=>{const at=p=>{if(p.c)return[p.c[0]*mir/1000,p.c[1]/1000,p.c[2]/1000];return D.hs(Math.min(p[1]/1000,D.top-1e-5),p[0]*mir,p[2]/1000);},a=at(A),c=at(B),e=at(C),n=lod?6:fine?18:12,m=lod?5:8,pr=pf||PF,gr=[];
  for(let i=0;i<=n;i++){const t=i/n,o=a.map((v,k)=>v*(1-t)**2+2*c[k]*t*(1-t)+e[k]*t*t),d=hvN(a.map((v,k)=>2*(1-t)*(c[k]-v)+2*t*(e[k]-c[k]))),rd=hvN([o[0],(o[1]-.035)*(o[1]>.035?1:.25),o[2]+.068]);let s=hvX(d,rd);if(Math.hypot(...s)<.15)s=hvX(d,[.2,.3,1]);s=hvN(s);const u=hvX(s,d),x=t*(pr.length-1),i0=Math.min(pr.length-2,x|0),k=Math.max(.012,pr[i0]+(pr[i0+1]-pr[i0])*ss(0,1,x-i0)*.5+(pr[i0+1]-pr[i0])*(x-i0)*.5),W2=w*k/2000,H2=W2*(fl||.42);const pw=v=>Math.sign(v)*Math.abs(v)**.9;gr.push([...Array(m)].map((_,j)=>{const g=j/m*Math.PI*2,cx=pw(Math.cos(g))*W2,cy=pw(Math.sin(g))*H2;return fit(o.map((v,q)=>v+s[q]*cx+u[q]*cy),.002);}));}
  const cp=r=>{const z=[0,1,2].map(k=>r.reduce((t,p)=>t+p[k],0)/m);return r.map(()=>z.slice());};gr.unshift(cp(gr[0]));gr.push(cp(gr[gr.length-1]));add(gr,true,1,1);};
 const J=x=>x*(.9+.2*R());
 if(hst===0){const vol=(a,y)=>cap?.004:(.009+.009*ss(.03,.11,y)+.003*ss(110,160,Math.abs(a))),e=a=>bl(a)-.004-(Math.abs(a)>72&&Math.abs(a)<112?0:.012*saw(a,15))+.004;shell(e,vol,()=>.003);
  if(!cap){for(const [a,t,y,w] of[[-44,-52,16,32],[-24,-36,28,34],[-2,-20,14,38],[18,4,30,32],[36,40,18,32]])lock([a+10,102,10],[a+4,84,20],[t,J(y),11],w,.36);
   for(const p of[[[16,112,-40],[-10,172,-10],[-62,150,14],50],[[-14,112,-62],[14,182,-54],[76,156,-22],52],[[4,108,-96],[30,172,-128],[46,142,-192],50],[[-22,104,-100],[-54,160,-130],[-98,120,-172],48],[[40,96,-60],[86,134,-78],[122,98,-118],44],[[-44,92,-40],[-90,128,-52],[-124,90,-92],44],[[0,60,-140],[30,70,-190],[20,20,-206],44],[[-30,50,-130],[-56,56,-176],[-70,6,-184],40]])lock({c:p[0]},{c:p[1]},{c:p[2]},p[3],.45);}
  for(const s of[-1,1]){lock([s*82,58,cap?3:7],[s*78,24,cap?5:12],[s*70,-20,3],20,.3);lock([s*112,50,cap?3:8],[s*118,18,cap?5:14],[s*124,-34,6],26,.34);}
  for(const [a,y] of[[180,-46],[158,-40],[-160,-42],[138,-36],[-140,-38]])lock([a,36,8],[a+3,2,18],[a+8,J(y)-14,8],30,.36);
  line([[-60,70],[-72,40]],.8,vol);line([[150,80],[146,44]],.8,vol);line([[-140,70],[-150,36]],.8,vol);line([[60,88],[74,58]],.8,vol);}
 else if(hst===4){const vol=(a,y)=>cap?.004:(.007+.008*ss(.03,.11,y)),e=a=>bl(a)-(Math.abs(a)>72&&Math.abs(a)<112?0:.010*saw(a,17));shell(e,vol,()=>.003);
  for(const [a,y,l,w] of[[-58,66,46,30],[-34,78,66,36],[-8,84,76,38],[18,82,72,38],[44,74,58,34],[-86,84,52,32],[-46,112,80,38],[8,116,92,42],[52,110,78,38],[88,82,52,32],[126,82,54,34],[178,90,66,38],[-130,82,54,34],[150,54,46,32],[-154,52,46,32],[-178,46,44,30],[112,44,36,26],[-112,44,36,26]]){if(cap&&y>50)continue;const p=D.hs(y/1000,a*mir,.004).map(v=>v*1000),r=hvN([p[0],(p[1]-20)*.9,p[2]+68]),up=ss(40,90,y),d=hvN([r[0]*.85,r[1]*.6+.95*up-.25*(1-up),r[2]*.7-.10]),k=J(l);lock({c:[p[0]*mir,p[1],p[2]]},{c:[(p[0]+(r[0]*.55+d[0]*.35)*k*.6)*mir,p[1]+(r[1]*.55+d[1]*.35)*k*.6,p[2]+(r[2]*.55+d[2]*.35)*k*.6]},{c:[(p[0]+d[0]*k)*mir,p[1]+d[1]*k,p[2]+d[2]*k]},w,.55,[1,.92,.74,.54,.34,.15,0]);}}
 else if(hst===2){const vol=(a,y)=>cap?.003:(.0065+.004*ss(.04,.11,y)),e=a=>bl(a);shell(e,vol,()=>.0025);const tz=-.166,ty=.058;
  for(const s of[-1,1]){for(const [a,y,m1,m2] of[[14,80,60,104],[38,66,86,84],[66,34,112,52]])line([[s*a*mir,y],[s*m1*mir,m2],[s*150*mir,64]],.8,vol);line([[s*124*mir,-20],[s*146*mir,8],[s*162*mir,40]],.8,vol);}
  if(!cap)lock([-16,66,6],[-46,54,20],[-60,-26,8],13,.4);if(!cap&&fem)lock([14,66,6],[44,54,20],[60,-34,8],13,.4);
  const cc=LOOKOPT.top[L.top],ring=[...Array(9)].map((_,i)=>{const g=i/8*Math.PI*2;return W([Math.cos(g)*.0135,ty+Math.sin(g)*.0135,tz-.006]);});hmTube(G,ring,ring.map(()=>.0050*kS),lod?5:8,shadeHex(cc,.75),hd,{up:[0,0,1]});
  const l=fem?1:.55,T9=(x,y,z,x1,y1,z1,x2,y2,z2,w)=>lock({c:[x,y,z]},{c:[x1,y1,z1]},{c:[x2,y2,z2]},w,.6,[.42,.80,1,.92,.70,.38,0]);T9(0,58,-160,4,92-20*(1-l),-262,10,58-250*l,-196,62);T9(6,60,-162,40,66,-240,34,58-200*l,-206,36);T9(-6,58,-162,-38,60,-236,-30,58-180*l,-200,34);}
 else if(hst===5){const vol=(a,y)=>(cap?.005:.011+.007*ss(.03,.11,y))+.004*ss(-.02,-.05,y)*(1-ss(-.06,-.085,y)),ear=(a,y)=>.009*hdG(Math.abs(a),100,24)*hdG(y,-.012,.038),e=a=>{const x=Math.abs(a),k=ss(43,56,x),bg=cap?bl(a):.022+.010*saw(a,21,.2)-.006*Math.cos(x*.06);return bg*(1-k)+(-.074-.012*saw(a,24))*k;};shell(e,(a,y)=>vol(a,y)+ear(a,y),a=>Math.abs(a)<50?.006:.002);
  if(!cap){for(const [a,t,y,w] of[[-30,-38,14,38],[-6,-12,5,42],[18,14,12,38],[38,42,12,32]])lock([a+4,100,12],[a+2,72,20],[t,y,12],w,.28);}
  for(const s of[-1,1]){lock([s*56,cap?30:70,cap?6:14],[s*60,-20,16],[s*(46+4*s),-104,10],34,.34);lock([s*82,30,3],[s*90,-60,14],[s*74,-108,30],40,.32);lock([s*116,30,4],[s*120,-60,16],[s*104,-104,40],42,.32);lock([s*152,30,4],[s*150,-56,18],[s*140,-100,42],42,.32);}
  for(const s of[-1,1]){line([[s*70*mir,84],[s*76*mir,30],[s*74*mir,-26]],.8,vol);line([[s*140*mir,86],[s*146*mir,30],[s*142*mir,-30]],.8,vol);}if(!cap){lock({c:[4,112,-56]},{c:[-26,168,-46]},{c:[-64,146,-20]},34,.45);lock({c:[-4,110,-74]},{c:[26,162,-84]},{c:[62,138,-116]},34,.45);}}
 else{const vol=(a,y)=>(cap?.004:.009+.007*ss(.03,.11,y))+.003*ss(-.02,-.10,y),e=a=>{const x=Math.abs(a),k=ss(40,66,x);return(cap?Math.min(.05,bl(a)):bl(a))*(1-k)+(-.250-.045*saw(a,26)+.03*ss(110,66,x))*k;};shell(e,(a,y)=>vol(a,y)+.009*hdG(Math.abs(a),100,24)*hdG(y,-.012,.038),a=>Math.abs(a)<56?.005:.003);
  if(!cap){lock([4,100,12],[-40,72,22],[-54,-70,14],46,.34);lock([-2,98,12],[30,84,22],[50,-26,14],42,.34);lock([2,86,8],[-14,72,14],[-26,16,10],30,.3);lock({c:[2,112,-60]},{c:[30,164,-54]},{c:[70,140,-30]},32,.45);}
  for(const s of[-1,1]){lock([s*60,50,3],[s*62,-60,18],[s*(50+3*s),-222-14*s,20],38,.36);lock([s*80,30,3],[s*80,-90,20],[s*68,-250,44],44,.34);lock([s*112,20,3],[s*116,-140,20],[s*112,-304,10],40,.32);lock([s*150,20,3],[s*150,-140,20],[s*154,-310,10],42,.32);}
  for(const s of[-1,1]){line([[s*66*mir,60],[s*78*mir,-20],[s*76*mir,-130]],.9,vol);line([[s*128*mir,70],[s*132*mir,-20],[s*130*mir,-150]],.9,vol);line([[s*168*mir,60],[s*166*mir,-30],[s*168*mir,-130]],.9,vol);}}}
/* 長い髪が肩と背中にめりこまないようにする：高さと向きごとの体の半径 */
function hmBodyR(q){const {b,P,V,nv,h,kS}=q,M=32,K=22,ya=b.J(P,'neck01')[1]+.06*kS,yb=b.J(P,'spine02')[1]-.10*kS,hc=[0,b.J(P,'neck01')[2]+.004*kS],ys=[...Array(K)].map((_,i)=>ya+(yb-ya)*i/(K-1)),R=hmRad(q,ys,M,hc,i=>h[i*4+1]>3.6&&h[i*4+1]<8);for(let i=1;i<K;i++)for(let j=0;j<M;j++){const p=R[i-1][j];R[i][j]=Math.min(R[i][j]||p,p*1.30+.004);}
 return(p,off)=>{if(p[1]>ya)return p;const x=p[0]-hc[0],z=p[2]-hc[1],r=Math.hypot(x,z)||1e-4,v=Math.min(K-1.001,(p[1]-ya)/(yb-ya)*(K-1)),i=v|0,g=v-i,jj=((Math.atan2(x,z)/(Math.PI*2)*M)%M+M)%M,j0=jj|0,f=jj-j0,X=k=>R[k][j0%M]*(1-f)+R[k][(j0+1)%M]*f,w=hmSS(ya,ya-.03*kS,p[1]),T=(X(i)*(1-g)+X(i+1)*g+off)*w;return r<T?[hc[0]+x/r*T,p[1],hc[1]+z/r*T]:p;};}
/* 目とまゆ：顔の面に合わせた薄い板に、js/human-gl.js の humEye が描く */
function hmEyes(G,q){const {b,L,lod,kS,HD}=q,{D,W}=HD,hd=b.bi.head,fem=!!L.sex,v=D.v,ss=hmSS,ek=hmEk(L),op=Math.max(.34,Math.min(1.45,(fem?1:.86)*(L.eyes===1?.66:L.eyes===2?1.15:1)*(1+v('eo')*.42))),sc=.00224*(fem?.80:.72)*(1+v('es')*.24),tl=(fem?.05:.02)+v('et')*.20,ex=(fem?.0345:.0340)+v('ed')*.0045,ey=v('ey')*.0060;
 const put=(x,y,o,hh,c)=>{const p=D.xy(x,y,o),e=D.xy(x+.001,y,o),u=D.xy(x,y+.001,o),n=hvN(hvX([0,1,2].map(k=>e[k]-p[k]),[0,1,2].map(k=>u[k]-p[k]))),r=hvN([p[0],p[1]-.041,p[2]+.072]);G.v.push(...W(p));G.n.push(...hvN(n.map((a,k)=>a*.35+r[k]*.65)));G.c.push(c,0,0);G.h.push(...hh);G.em.push(0);G.bi.push(hd,0,0,0);G.bw.push(255,0,0,0);return G.v.length/3-1;},quad=(a,c,d,e,s)=>s>0?G.t.push(a,c,d,a,d,e):G.t.push(a,d,c,a,e,d);
 for(const s of[1,-1]){const nx=lod?10:24,ny=lod?7:16,I=[],ct=Math.cos(tl),st=Math.sin(tl);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=-12+26.5*i/nx,w=-9+20*j/ny;I.push(put(s*(ex+(u*ct-w*st)*sc),ey+(u*st+w*ct)*sc,lod?.0032:.0007,[u,w,op,-12],ek));}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;quad(I[a],I[a+1],I[a+nx+2],I[a+nx+1],s);}
  const m=lod?6:16,bt=1+v('bt')*(v('bt')>0?.95:.55),B=[];for(let i=0;i<=m;i++){const t=i/m,x=ex-.0205+.0430*t-v('bs')*.0050,y=ey+.0185+.0068*Math.sin(t*2.3)+v('bh')*(v('bh')>0?.0070:.0036)+v('ba')*(t-.42)*.0130,hw=(fem?.0014:.0025)*bt*(1-.82*ss(.35,1,t))*(.55+.45*ss(0,.10,t));for(const g of[-1,1])B.push(put(s*(x+g*(t<.05?.0012:0)),y+g*hw,lod?.0040:.0017,[0,0,0,-13],.52));}for(let i=0;i<m;i++)quad(B[i*2],B[i*2+2],B[i*2+3],B[i*2+1],s);}}
/* 帽子（1）とニット帽（4）の布：頭の面からふくらませる */
function hmCap(G,q){const {b,L,lod,kS,hat,HD,top}=q,{D,W}=HD,hd=b.bi.head,ss=hmSS,kn=hat===4,N=lod?8:16,M=lod?28:96,e=a=>{const x=Math.abs(a);return kn?.040-.036*ss(40,110,x):.046-.012*ss(40,90,x)-.030*ss(90,150,x);},gr=[...Array(N+1)].map((_,i)=>[...Array(M)].map((_,j)=>{const a=j/M*360-180,s=i/N,y=D.top-1e-5+(e(a)-D.top)*s**.9,rim=kn&&y-e(a)<.034;return W(D.hs(y,a,(kn?.016+.006*ss(.05,.12,y)+(rim?.005:0)+(lod?0:.0012*Math.cos(j/M*Math.PI*2*32)):.013+.008*ss(.05,.12,y))));}));
 const rimI=i=>D.top+(.02-D.top)*(i/N)**.9<.056;hmSheet(G,gr.slice().reverse(),true,(i,j)=>{i=N-i;return kn?(rimI(i)?mixHex(top,'#ffffff',.14):shadeHex(top,j%3?1:.92)):shadeHex(top,(!lod&&j%16===8)?.72:.95);},hd,.003);}
