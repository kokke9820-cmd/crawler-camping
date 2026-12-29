/* ================= 迷路の街の城壁・塀・塔・門（2026-12-29） =================
   作者の指示「門を含め新しく作る塔や城壁を、弐瓶勉風とナウシカ風にしつつ今の無骨さを残したデザインにする」。
   今の無骨さ＝雨にけずられた土の肌・縦の溝・ふぞろいに欠けた上のふち（前の picEarth と同じ溝の式 picGul を使う）。
   その上に足した物：ずれて重なるうろこの板（mzPlates）・背骨のようなひれ（mzFin）・細く深い縦の切れこみ（mzSlot）・太い管・ふくらんだ頭。
   使わない物：のこぎり形の手すり、とがり屋根、鉄の格子、灯り、左右対称に並ぶ丸い口、1本の針のてっぺん。
   外壁・塀・4つの塔は全部 mzWall の1つの作り（4つの塔は、輪の城壁をそのまま上へ伸ばした物）。場所は js/maze-plan.js の表 */
const MZK=7.52;/* 壁・板・ひれの素材（wall-gl.js の土。端数で、近くで見えるうず模様を弱める）。4.3 は布の格子柄に見えたので使わない */
const MZC={col:['#c3ae8a','#b6a07d','#cebb97','#aa9571'],top:'#d8c79f',iron:'#4a4037',rust:['#7a4f38','#8a5e42','#634433'],dark:'#241f1a'},MZE=['#c8b492','#dccba0'],MZG=[142,134,92];
const mzSwap=fn=>{const o={...FTC};Object.assign(FTC,MZC);try{return fn();}finally{Object.assign(FTC,o);}};
const mzH1=k=>{const x=Math.sin(k*127.1+11.7)*43758.5453;return x-Math.floor(x);};
/* 壁の本体。L＝点の並び（closed なら輪）。o＝{th 上の厚み, h(u) 高さ, y(p,q) 足元の高さ, pf(t,s) 厚みへの足し引き, er 溝の深さ, sd, holes [[長さ,半幅,高さ]], rows, dk 内側を暗く} */
function mzWall(T,L,o){const{gh,Q,f,mul,rr}=T,cl=o.closed,P=L,n=P.length,N=picNor(P,cl),U=[0],sd=o.sd||0,er=o.er==null?2.4:o.er,HO=o.holes||[];for(let i=1;i<n+(cl?1:0);i++)U.push(U[i-1]+Math.hypot(P[i%n][0]-P[i-1][0],P[i%n][1]-P[i-1][1]));
  const len=U[U.length-1],Y=P.map(p=>o.y?o.y(p[0],p[1]):gh(p[0],p[1])),Hh=P.map((_,j)=>o.h(U[j])),pf=o.pf;
  const pos=u=>{if(cl)u=((u%len)+len)%len;else u=clamp(u,0,len);let a=0,b=U.length-1;while(b-a>1){const m=(a+b)>>1;U[m]<=u?a=m:b=m;}const t=(u-U[a])/(U[a+1]-U[a]||1),i=a,j=cl?(a+1)%n:Math.min(n-1,a+1),mx=(A,k)=>k==null?A[i]+(A[j]-A[i])*t:A[i][k]+(A[j][k]-A[i][k])*t;return{p:[mx(P,0),mx(P,1)],n:[mx(N,0),mx(N,1)],y:mx(Y),h:mx(Hh)};};
  const gu=(u,t,s)=>er*picGul(u+(s>0?300:0)+5*(1-t),sd+s)*(t>.95?.5:t<.08?.6:1),W={U,len,P,N,pos,cl,Y,Hh,o,sd,
    // s＝側（1＝N の側）、u＝壁にそった長さ、y＝足元からの高さ、d＝面から外へ
    at(s,u,y,d){const q=pos(u),t=clamp(y/q.h,0,1),e=s*(o.th/2+pf(t,s,u)+(d||0));return[q.p[0]+q.n[0]*e,q.p[1]+q.n[1]*e,q.y+y];},
    hole:(u,m)=>HO.find(h=>Math.abs(h[0]-u)<h[1]+m),
    // 何がどこに付いているかの表 [側, 長さ, 高さの下, 高さの上, 半分の幅]。通気口（切れこみ・丸い口）は、ここを見て、板・ひれ・管と重ならない所にだけ開ける（作者の指示 2026-12-29）
    oc:HO.flatMap(h=>[-1,1].map(s=>[s,h[0],-9,h[2]+4.4,h[1]+3.4])),
    put(s,u,y0,y1,w){W.oc.push([s,u,y0,y1,w]);},
    free(s,u,y0,y1,w){if(!cl&&(u-w<1||u+w>len-1))return false;for(const o of W.oc){if(o[0]!==s||y1<o[2]||y0>o[3])continue;let d=Math.abs(u-o[1]);if(cl)d=Math.min(d%len,len-d%len);if(d<w+o[4])return false;}return y1<Math.min(pos(u-w).h,pos(u).h,pos(u+w).h)-2;}};
  const fr=o.rows||[0,.1,.24,.4,.56,.7,.8,.88,.95,1],A=hx(MZE[0]),B=hx(MZE[1]),J=P.map((_,j)=>j);
  const sec=(s,j,t,lo)=>{const top=Y[j]+Hh[j],p=P[j],m=N[j];let l=lo;if(l==null){const e=s*(o.th/2+pf(0,s,U[j]));l=Math.min(gh(p[0]+m[0]*e,p[1]+m[1]*e),Y[j])-2.5;}const z=l+(top-l)*t,tt=clamp((z-Y[j])/Hh[j],0,1),e=s*(o.th/2+pf(tt,s,U[j])+gu(U[j],tt,s));return[p[0]+m[0]*e,p[1]+m[1]*e,z];};
  const piece=(I,lo,c)=>{for(const s of[-1,1]){const G=fr.map(t=>I.map((j,i)=>sec(s,j,t,lo&&lo[i])));picSkin(T,G,{closed:c,m:o.m||MZK,ref:(k,i)=>[P[I[i]][0],P[I[i]][1],Y[I[i]]+Hh[I[i]]*fr[k]],col:(k,i)=>{const j=I[i],t=fr[k],q=picGul(U[j]+(s>0?300:0)+5*(1-t),sd+s),w=clamp(.14+fbm(j/6,k/2+s*3+sd,949,2)*.8,0,.42)*(1-t*.6);return mul(lerp3(A,MZG,w),(.78+.22*t)*(1+.26*q)*(1+.10*fbm(j/3,k,951,1))*(o.dk&&s>0?.62:1));}});}
    const tp=[-1,-.5,0,.5,1];picSkin(T,tp.map(t=>I.map((j,i)=>{const a=sec(-1,j,1),b=sec(1,j,1),k=(t+1)/2;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(1-t*t)*(.5+.5*Math.sin(j*1.3+t*2))*Math.min(1.2,o.th*.12)];})),{closed:c,m:o.m||MZK,ref:(k,i)=>[P[I[i]][0],P[I[i]][1],Y[I[i]]+Hh[I[i]]-30],col:(k,i)=>mul(lerp3(B,MZG,clamp(.12+.8*fbm(I[i]/5,k/2+sd,953,2),0,.45)),.95+.16*fbm(I[i]/2,k,955,1))});
    if(!c)for(const e of[0,I.length-1]){const j=I[e],k=I[e?e-1:1],l=lo&&lo[e],rf=Q(P[k][0],P[k][1],Y[k]+Hh[k]/2);for(let i=0;i+1<fr.length;i++)f([Q(...sec(-1,j,fr[i],l)),Q(...sec(1,j,fr[i],l)),Q(...sec(1,j,fr[i+1],l)),Q(...sec(-1,j,fr[i+1],l))],mul(A,.62+.03*i),rf);}
    if(lo)for(let i=0;i+1<I.length;i++)f([Q(...sec(-1,I[i],0,lo[i])),Q(...sec(1,I[i],0,lo[i])),Q(...sec(1,I[i+1],0,lo[i+1])),Q(...sec(-1,I[i+1],0,lo[i+1]))],mul(A,.5),Q(P[I[i]][0],P[I[i]][1],lo[i]+30));};
  if(cl){piece(J,null,1);return W;}
  let a=0;for(const h of HO){const i0=J.find(j=>U[j]>=h[0]-h[1]-.02),i1=J.find(j=>U[j]>=h[0]+h[1]-.02);if(i0>a)piece(J.slice(a,i0+1),null);const I=J.slice(i0,i1+1);piece(I,I.map(j=>Y[j]+mzArcY(h,U[j]-h[0])));a=i1;}if(a<n-1)piece(J.slice(a),null);return W;}
const mzArcY=(h,x)=>h[2]*(.72+.28*Math.sqrt(Math.max(0,1-Math.pow(x/h[1],2))));
// まっすぐな塀の点の並び。口のはしに、必ず点を置く
function mzLine(A,B,HO){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),D=[];const E=[];for(const h of HO||[])for(const k of[-1,-.8,-.4,0,.4,.8,1])E.push(h[0]+h[1]*k);const n=Math.max(2,Math.round(L/4.2));for(let i=0;i<=n;i++){const d=L*i/n;if(i&&i<n&&E.some(e=>Math.abs(e-d)<1.6)||(HO||[]).some(h=>Math.abs(h[0]-d)<h[1]))continue;D.push(d);}D.push(...E);D.sort((a,b)=>a-b);return D.map(d=>[A[0]+(B[0]-A[0])*d/L,A[1]+(B[1]-A[1])*d/L]);}
/* うろこの板：右の板の下へ左の板のはしが入るように、ずらして重ねる。o＝{y0,y1 高さ（数か、長さの関数）, len, fl 下のふちの反り, gap 抜ける割合, u0,u1, sag, m, br, skip(u0,u1)} */
function* mzPlates(T,W,s,o){const{Q,f,mul,rr,R}=T,F=(v,u)=>typeof v==='function'?v(u):v,u0=o.u0==null?0:o.u0,u1=o.u1==null?W.len:o.u1,n=Math.max(1,Math.round((u1-u0)/o.len)),st=(u1-u0)/n,nx=o.nx||4,ny=3,c=MZC.col,m=o.m||MZK;
  for(let k=0;k<n;k++){if(k%12===0)yield;const a=u0+k*st,b=a+st*(W.cl||k<n-1?1.12:1),r=R(),j0=rr(-.5,.5)*(o.jit||1),j1=rr(-.4,.4)*(o.jit||1),w=rr(.75,1.2),cc=c[Math.floor(R()*4)],sg=o.sag==null?1.1:o.sag,lo=Math.min(F(o.y0,a),F(o.y0,b),F(o.y0,(a+b)/2)-sg)+j0-.7,hi=Math.max(F(o.y1,a),F(o.y1,b))+j1+.3;if(r<(o.gap||0)||W.hole(a+st/2,st/2+2.4)&&F(o.y0,a)<W.hole(a+st/2,st/2+2.4)[2]+4||o.skip&&o.skip(a,b)||W.VN&&W.VN.some(v=>{let d=Math.abs((a+b)/2-v[1]);if(W.cl)d=Math.min(d%W.len,W.len-d%W.len);return v[0]===s&&d<(b-a)/2+v[4]&&lo<v[3]&&hi>v[2];}))continue;W.put(s,(a+b)/2,lo,hi,(b-a)/2+.35);
    const y0=x=>{const u=a+(b-a)*x;return F(o.y0,u)+j0-(o.sag==null?1.1:o.sag)*4*x*(1-x);},y1=x=>F(o.y1,a+(b-a)*x)+j1,P=(i,v,e)=>{const x=i/nx,t=v/ny,u=a+(b-a)*x,d=(o.fl*w*Math.pow(1-t,1.5)+.3)*(1-.5*x)+.55*(1-x)+.12;return W.at(s,u,y0(x)+(y1(x)-y0(x))*t,e!=null?e:d);},G=[];
    for(let v=0;v<=ny;v++)G.push(Array.from({length:nx+1},(_,i)=>P(i,v)));const mid=W.at(s,(a+b)/2,(y0(.5)+y1(.5))/2,-4);picSkin(T,G,{m,ref:()=>mid,col:(v)=>mul(cc,(v?1:1.06)*(.92+.03*v)*(o.br||1))});
    for(let i=0;i<nx;i++)f([Q(...G[0][i]),Q(...G[0][i+1]),Q(...P(i+1,0,-.1)),Q(...P(i,0,-.1))],mul(c[3],.6),Q(...W.at(s,a,y0(.5)+20,0)));
    for(const[i,g]of[[0,-1],[nx,1]])for(let v=0;v<ny;v++)f([Q(...G[v][i]),Q(...G[v+1][i]),Q(...P(i,v+1,-.1)),Q(...P(i,v,-.1))],mul(c[3],.8),Q(...W.at(s,(a+b)/2,y0(.5)+3,.4)));}}
// 縦のひれ：O＝[高さ, 内, 外, 厚み]…。上へ突き出してよい
function mzFin(T,W,s,u,O,col,lx){O.forEach((q,k)=>{if(k)W.put(s,u+(lx||0)*(q[0]+O[k-1][0])/2,O[k-1][0]-.3,q[0]+.3,Math.max(q[3],O[k-1][3])/2+Math.abs((lx||0)*(q[0]-O[k-1][0]))/2+.45);});const{f,Q,mul,rr}=T,V=(k,e,g)=>{const q=O[k];return Q(...W.at(s,u+(lx||0)*q[0]+g*q[3]/2,q[0],e?q[2]:q[1]));},K=O.length-1;for(let k=0;k<K;k++){const m=(O[k][0]+O[k+1][0])/2,rf=Q(...W.at(s,u+(lx||0)*m,m,(O[k][1]+O[k][2]+O[k+1][1]+O[k+1][2])/4)),c=mul(col,rr(.96,1.04));for(const g of[-1,1])f([V(k,0,g),V(k,1,g*.62),V(k+1,1,g*.62),V(k+1,0,g)],mul(c,.92),rf);f([V(k,1,-.62),V(k,1,.62),V(k+1,1,.62),V(k+1,1,-.62)],mul(c,1.08),rf);if(O[k][0]>W.pos(u).h-4)f([V(k,0,-1),V(k,0,1),V(k+1,0,1),V(k+1,0,-1)],mul(c,.8),rf);}
  f([V(K,0,-1),V(K,1,-.62),V(K,1,.62),V(K,0,1)],mul(col,1.08),Q(...W.at(s,u,O[K][0]-20,0)));}
// 細く深い切れこみ
function mzSlot(T,W,s,u,y,w,h){const{f,Q,mul}=T,n=Math.max(1,Math.round(h/5)),P=(g,z,d)=>Q(...W.at(s,u+g*w/2,z,d));wlm(0,()=>{for(let k=0;k<n;k++){const a=y+h*k/n,b=y+h*(k+1)/n,rf=P(0,a,-5);f([P(-1,a,.5),P(1,a,.5),P(1,b,.5),P(-1,b,.5)],MZC.dark,rf);for(const g of[-1,1]){f([P(g,a,1),P(g*1.9,a,.75),P(g*1.9,b,.75),P(g,b,1)],mul(MZC.col[1],.98),rf);f([P(g,a,.4),P(g,a,1),P(g,b,1),P(g,b,.4)],mul(MZC.col[3],.6),P(g*3,a,.6));f([P(g*1.9,a,-.4),P(g*1.9,a,.75),P(g*1.9,b,.75),P(g*1.9,b,-.4)],mul(MZC.col[3],.85),P(0,a,.4));}}const t=y+h;f([P(-1.9,t,.9),P(1.9,t,.9),P(1.9,t,-.4),P(-1.9,t,-.4)],MZC.col[0],P(0,t-20,0));});}
// 壁にそう太い管。はしは壁の中へ曲げて入れる
/* 切れこみのむれを、空いている所にだけ開ける。だめなら、横か上下へずらす → 数をへらす → 短くする → 開けない */
function mzSlots(T,W,s,u,y,w,h,m,gp){const e=w*.95+.35;for(const k of[1,.7,.48])for(let n=m;n>0;n--)for(const dv of[0,-3,3,-6,6,-9])for(const du of[0,1.4,-1.4,2.8,-2.8,4.4,-4.4,6.2,-6.2]){const hh=h*k,c=u+du,v=y+dv,H2=(n-1)*gp/2;if(v<3||hh<2.2||!W.free(s,c,v-.4,v+hh+.6,H2+e))continue;W.put(s,c,v-.4,v+hh+.6,H2+e);for(let g=0;g<n;g++)mzSlot(T,W,s,c-H2+g*gp,v,w,hh);return true;}return false;}
function mzRun(T,W,s,u0,u1,y,r,d){W.put(s,(u0+u1)/2,y-r-1,y+r+1,(u1-u0)/2+1);const n=Math.max(5,Math.round((u1-u0)/5)),P=[W.at(s,u0,y,-1.5)];for(let i=0;i<=n;i++)P.push(W.at(s,u0+2+(u1-u0-4)*i/n,y+.7*Math.sin(i*.9),d));P.push(W.at(s,u1,y,-1.5));wlm(5,()=>ftPipe(T,P,[0,0,1],r,{n:8,ring:4}));}
/* 口の枠：両面とも、外へせり出した厚い石のアーチ。h＝[長さ,半幅,高さ] */
function mzPortal(T,W,h){const{f,Q,mul,rr}=T,n=10,c=MZC.col,w=h[1],X=(s,x,y,d)=>Q(...W.at(s,h[0]+x,y,d)),A=[[-w,-2.5]];for(let k=0;k<=n;k++){const x=-w*Math.cos(k/n*Math.PI);A.push([x,mzArcY(h,x)]);}A.push([w,-2.5]);const O=A.map(([x,y],i)=>i===0||i===A.length-1?[x*(1+2.4/w),y]:[x*(1+2.4/w),y+2.4*(.35+.65*Math.sin((i-1)/n*Math.PI))]);
  // 口の内側の壁
  for(let i=0;i+1<A.length;i++){const e=[0,1].map(g=>[-1,1].map(s=>X(s,...A[i+g],.9)));f([e[0][0],e[1][0],e[1][1],e[0][1]],mul(c[i%4],.66),X(1,A[i][0]*3,A[i][1]+(i&&i<A.length-2?14:0),-5));}
  for(const s of[-1,1])for(let i=0;i+1<A.length;i++){const C=mul(c[i%4],rr(.97,1.08)),rf=X(s,0,h[2]*.4,-2.5),d=i%2?1.7:1.35;f([X(s,...A[i],d),X(s,...A[i+1],d),X(s,...O[i+1],d*.6),X(s,...O[i],d*.6)],C,X(s,(A[i][0]+O[i][0])/2,A[i][1],-6));f([X(s,...A[i],-.2),X(s,...A[i+1],-.2),X(s,...A[i+1],d),X(s,...A[i],d)],mul(C,.7),X(s,A[i][0]*1.6,A[i][1]*1.3,.5));f([X(s,...O[i],-1.2),X(s,...O[i+1],-1.2),X(s,...O[i+1],d*.6),X(s,...O[i],d*.6)],mul(C,.95),rf);}}
/* 曲がり角とつなぎ目の柱：ふくらんだ頭と細い首。塀の端は、全部この中へ入る */
function mzPier(T,p,q,h,k,dr){const{gh,rr}=T,g=gh(p,q),c=MZC.col,a=k*1.7,n=16,H1=h+[7,12,5,16,9][k%5],r=[9.6,10.2,9.2,9.9][k%4],L=wlm(MZK,()=>ftLoft(T,p,q,g,[[-4,r*1.42],[h*.16,r*1.2],[h*.5,r*.93],[h*.78,r*.9],[h*.95,r*1.1],[H1*.98,r*.98],[H1+2.6,r*.6]],{a,n,st:4.6,col:c.concat(MZE[0]),sh:(e,y)=>.07*(Math.pow(Math.abs(Math.cos((e-a)*4)),.6)-.62)}));
  L.no=(e,y)=>y<h+3&&dr.some(d=>mzV.ang(e,d)<.72);/* 塀が入ってくる向き */
  wlm(MZK,()=>{for(let j=0;j<2+k%2;j++){const y=h*.72+j*4.4;mzV.shell(T,L,y,Math.min(H1+1.5,y+6.2),1.5-.25*j,{a,n,w:j%2?3.5:2.5,ph:k+j*1.3,sc:1.2,gap:(j+k)%3===0?2:0});}
    const e0=a+k,N=2+k%3;for(let j=0;j<N;j++){const e=e0+j*(2.1+.3*(k%2)),u=[11,7,15,9][(k+j)%4];mzV.fin(T,L,g,e,[[h*.5,r*.6,r*1.02,1.5],[h*.8,r*.6,r*1.3,1.5],[H1,r*.5,r*1.38,1.4],[H1+u*.6,r*.62,r*1.12,1],[H1+u,r*.8,r*.96,.6]],c[(k+j)%4]);}
    for(let j=0;j<4;j++)mzV.slot(T,L,a+.4+j*1.57+rr(-.2,.2),h*.34+rr(0,2),.7,rr(4,6.4));});return L;}
/* 丸い塔・門の塊・柱に付ける物。板とひれの場所を L.oc に書き留め、通気口はそれと重ならない所を探して開ける。L.no(向き,高さ)＝ほかの物（ひさし・管）が前にある所 */
const mzV={ang:(a,b)=>Math.abs(((a-b)%6.28318531+9.42477796)%6.28318531-3.14159265),
  shell(T,L,y0,y1,fl,o){(L.oc=L.oc||[]).push([0,y0-.6,y1+.4,9]);ftShell(T,L,y0,y1,fl,o);},
  fin(T,L,g,e,O,col){L.oc=L.oc||[];for(let k=1;k<O.length;k++){const p=O[k-1],q=O[k],w=Math.max(p[3],q[3])/2+.35;L.oc.push([e,p[0]-.3,q[0]+.3,w/Math.max(1,Math.min(L.rad(p[0]),L.rad(q[0])))]);}ftFin(T,L.C,g,e,O,col);},
  ok(L,e,y0,y1,w){if(y0<L.Y0+3||y1>L.Y1-1)return false;const a=w/Math.max(1,L.rad((y0+y1)/2));for(const o of L.oc||[])if(y1>o[1]&&y0<o[2]&&mzV.ang(e,o[0])<a+o[3])return false;if(L.no)for(const x of[-1,0,1])for(const t of[0,.5,1])if(L.no(e+a*x,y0+(y1-y0)*t))return false;return true;},
  find(L,e,y,w,b,t,ks){for(const k of ks)for(const dy of[0,-2,2,-4,4,-6.5,6.5,-9,9])for(let i=0;i<13;i++){const x=e+(i%2?1:-1)*Math.ceil(i/2)*.11;if(!mzV.ok(L,x,y+dy-b*k,y+dy+t*k,w*k))continue;(L.oc=L.oc||[]).push([x,y+dy-b*k,y+dy+t*k,w*k/Math.max(1,L.rad(y+dy))]);return[x,y+dy,k];}return null;},
  slot(T,L,e,y,w,h){const f=mzV.find(L,e,y,w*.85+.3,.4,h+.5,[1,.7,.45]);if(f)ftSlot(T,L,f[0],f[1],w,(h+.5)*f[2]-.5);return!!f;},
  port(T,L,e,y,r,o){const f=mzV.find(L,e,y,r*1.48+.3,r*1.48+.3,r*1.48+.3,[1,.8,.6]);if(f)ftPort(T,L,f[0],f[1],r*f[2],o);return!!f;}};
/* 外壁 */
function* mzOuter(H,T){const{gh,rr,R}=T,WH=MZ.WH;let k=-1;for(const[a0,a1]of mzArcs()){k++;const n=Math.round((a1-a0)*394/4.4),L=Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n,r=mzRW(a);return[Math.cos(a)*r,Math.sin(a)*r];}),yb=(p,q)=>{const l=Math.hypot(p,q);return gh(p*(1-24/l),q*(1-24/l));},sd=k*3.3+1,
      // 上のふち：46mほどの区切りごとに高さが違い、ところどころ欠けて低い
      h=u=>{const x=u/43+.35*Math.sin(u/60+k),i=Math.floor(x),t=smooth01(clamp((x-i-.86)/.14,0,1)),g=i=>{const z=mzH1(i+k*31);return z<.16?-9:z>.8?7:(z-.5)*8;};return WH+g(i)+(g(i+1)-g(i))*t+2.2*fbm(u/13,sd,945,3);},
      W=mzWall(T,L,{th:MZ.TH,h,y:yb,er:3.6,sd,pf:(t,s)=>7*Math.pow(1-t,1.9)+1.5*smooth01((t-.62)/.2)-1.6*smooth01((t-.93)/.07)});for(const n in MZN0)if(MZN0[n][2]==='o'){const N=MZN0[n];let b=0,m=1e9;L.forEach((p,j)=>{const d=Math.hypot(p[0]-N[0],p[1]-N[1]);if(d<m){m=d;b=j;}});if(m<9)W.put(1,W.U[b],-9,34,14);}/* 塀がつながる所 */yield;
    const F=Math.round(W.len/33);for(let i=0;i<F;i++){const u=(i+.5)/F*W.len+rr(-3,3),y=W.pos(u).h,z=(i*7+k)%5,up=[7,3,12,5,9][z];if(u<7||u>W.len-7)continue;const s=1;wlm(MZK,()=>{for(const s of[-1,1]){const g=s<0?1:.62;mzFin(T,W,s,u,[[-4,-2,8.4*g,4],[y*.2,-2,5.8*g,3.7],[y*.5,-2,3.8*g,3.3],[y*.74,-2,4.4*g,3.1],[y*.94,-2,5.2*g,2.8],[y+up*.45,-3,3.6*g,2.2],[y+up,-3.2,.2,1.2]],MZC.col[z%4],s*.06);}});}yield;
    yield*mzPlates(T,W,-1,{y0:u=>W.pos(u).h*.66,y1:u=>W.pos(u).h*.99,len:14,fl:2.4,gap:.05,jit:2,sag:1.8});
    yield*mzPlates(T,W,-1,{y0:u=>W.pos(u).h*.36,y1:u=>W.pos(u).h*.7,len:17,fl:1.7,gap:.42,jit:3,sag:1.6});
    yield*mzPlates(T,W,1,{y0:u=>W.pos(u).h*.72,y1:u=>W.pos(u).h*.99,len:15,fl:1.7,gap:.16,jit:2});yield;
    for(let i=0;i<W.len/150;i++){const u=20+i*150+rr(0,30),l=rr(50,95);if(u+l<W.len-8)mzRun(T,W,-1,u,u+l,rr(12,15),1.15,1.9);}yield;
    // 切れこみは、板・ひれ・管を付けたあと、空いた所に開ける。端は門と塔の中に入るので開けない
    for(let i=0;i<W.len/21;i++){const u=(i+rr(.2,.8))*21,y=W.pos(u).h;if(u<34||u>W.len-34)continue;mzSlots(T,W,-1,u,y*rr(.2,.26),.75,rr(5,9),1+Math.floor(R()*4),2.6);if(i%2)mzSlots(T,W,1,u,y*rr(.24,.36),.7,rr(4,8),1,0);if(i%8===0)yield;}}}
/* 塀：外壁と同じ作りを小さくした物。道の横切る所に口 */
function* mzInner(H,T){const{gh,rr,R}=T,HO=mzHoles();for(let i=0;i<MZW.length;i++){yield;const[a,b,h0,th]=MZW[i],big=th>7,ho=HO[i],L=mzLine(MZN0[a],MZN0[b],ho),sd=i*3.7,W=mzWall(T,L,{th,holes:ho,sd,er:big?2.2:1.7,rows:[0,.12,.32,.54,.74,.88,1],h:u=>h0+1.8*Math.sin(u/19+i*2)+2.4*fbm(u/12,sd,945,3),pf:t=>(big?4.4:3)*Math.pow(1-t,1.8)+.9*smooth01((t-.6)/.2)-1*smooth01((t-.93)/.07)}),h=u=>W.pos(u).h;
    for(const x of ho)mzPortal(T,W,x);
    for(const s of[-1,1])yield*mzPlates(T,W,s,{y0:u=>h(u)*(big?.64:.6),y1:u=>h(u)*.99,len:big?11:9.5,fl:big?1.5:1.1,gap:.12,jit:1.2,sag:1,nx:3});
    const F=Math.floor(W.len/26);for(let j=0;j<F;j++){const u=(j+.5)/F*W.len;if(W.hole(u,3.5)||u<13||u>W.len-13)continue;const y=h(u),up=[3,6,2,4][(i+j)%4];wlm(MZK,()=>{for(const s of[-1,1])mzFin(T,W,s,u,[[-3,-1,4.6,2.4],[y*.3,-1,3,2.2],[y*.7,-1,2.4,2],[y*.95,-1,2.9,1.8],[y+up,-2,.4,.9]],MZC.col[(i+j)%4]);});}
    for(let j=0;j<W.len/24;j++){const u=(j+rr(.3,.7))*24;if(u>21&&u<W.len-21)for(const s of[-1,1])mzSlots(T,W,s,u,h(u)*.3,.6,rr(3,5),1,0);}}
  let k=0;for(const n in MZN0){const N=MZN0[n];if(N[2])continue;yield;const h=Math.max(...MZW.filter(w=>w[0]===n||w[1]===n).map(w=>w[2]));mzPier(T,N[0],N[1],h,k++,MZW.filter(w=>w[0]===n||w[1]===n).map(w=>{const o=MZN0[w[0]===n?w[1]:w[0]];return Math.atan2(o[1]-N[1],o[0]-N[0]);}));}}
