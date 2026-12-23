'use strict';
/* ==== 都市ごとの整備所の道具（作者の指示 2026-12-23「都市ごとの特色を出した整備所をデザインして」） ====
   街で「🔧 改造」を押したときと、街で止まっているときに、車両のまわりに描く部屋。仕組み（大きさ・消え方・描き方）は js/bay.js。
   街ごとに、壁の作り（wall_）・部屋の外の景色（scene・ground）・屋根（roof_）・設備（BYMOD の区画）・床の質感・光を変える。
   街の中身は js/bay-town.js。題材と色は、街に入ったときの絵（img/city）と、作者が決めた街の設定からとる。
   座標は壁ごと：a＝壁に沿う向き、y＝高さ、b＝壁から部屋の中へ。b がマイナスなら部屋の外 */

/* ---- 形の道具（どれも部品か部品の列を返す。K.push で置く） ---- */
const btCr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const btF=(v,c,ref,mt)=>{const f=polyFace(v,c,ref);if(mt)f.mt=mt;f.noInk=1;return f;};
// 2点をつなぐ筒（太さを変えられる）
function btCyl(p,q,r0,r1,c,n,mt,cap){n=n||10;const d=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=norm(btCr(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),w=btCr(d,u),R=(o,r,t)=>[0,1,2].map(i=>o[i]+(u[i]*Math.cos(t)+w[i]*Math.sin(t))*r),f=[],m=[0,1,2].map(i=>(p[i]+q[i])/2),A=[],B=[];
  for(let i=0;i<n;i++){const t=i/n*Math.PI*2,t1=(i+1)/n*Math.PI*2;f.push(btF([R(p,r0,t),R(p,r0,t1),R(q,r1,t1),R(q,r1,t)],c,m,mt));A.push(R(p,r0,t));B.push(R(q,r1,t));}
  if(cap!==0){if(r0>.01)f.push(btF(A,c,m,mt));if(r1>.01)f.push(btF(B,c,m,mt));}return partOf(f);}
// 曲がる管と、つなぎ目の輪
function btTube(L,r,c,fl,n){const o=[];for(let i=0;i+1<L.length;i++){o.push(btCyl(L[i],L[i+1],r,r,c,n||9,16,0));if(fl){const d=norm(L[i+1].map((v,k)=>v-L[i][k]));for(const e of[L[i],L[i+1]])o.push(btCyl(e.map((v,k)=>v-d[k]*.05),e.map((v,k)=>v+d[k]*.05),r*1.25,r*1.25,fl,n||9,16));}}return o;}
// ろくろの形：[半径, 高さ] を下から上へ
function btLathe(L,c,n,mt,inv){n=n||14;const f=[];for(let i=0;i+1<L.length;i++){const [r0,y0]=L[i],[r1,y1]=L[i+1],C=typeof c==='function'?c(i):c;for(let k=0;k<n;k++){const t=k/n*Math.PI*2,u=(k+1)/n*Math.PI*2,p=(r,y,t)=>[Math.cos(t)*r,y,Math.sin(t)*r],V=[p(r0,y0,t),p(r0,y0,u),p(r1,y1,u),p(r1,y1,t)];if(r0<.005)V.splice(0,1);else if(r1<.005)V.splice(2,1);
  const q=btF(V,C,null,mt),a=(t+u)/2,e=norm([Math.cos(a)*(y1-y0),-(r1-r0),Math.sin(a)*(y1-y0)]),s=(e[0]*q.n[0]+e[1]*q.n[1]+e[2]*q.n[2])*(inv?-1:1);if(s<0)q.n=q.n.map(v=>-v);f.push(q);}}return partOf(f);}
const btAt=(P,x,y,z,ry,rx,sc)=>byXf(Array.isArray(P)?P:[P],x,y,z,ry,rx,sc);
const btH=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
// なめらかにつながる乱れ（岩の壁の凸凹）
function btN(x,y,z){const i=[x,y,z].map(Math.floor),f=[x-i[0],y-i[1],z-i[2]].map(t=>t*t*(3-2*t));let s=0;for(let k=0;k<8;k++){const a=k&1,b=k>>1&1,c=k>>2;s+=btH(i[0]+a,i[1]+b,i[2]+c)*(a?f[0]:1-f[0])*(b?f[1]:1-f[1])*(c?f[2]:1-f[2]);}return s;}
// ごつごつした岩・袋・山
function btRock(r,c,mt,sd,sy,nn,mm){const f=[],N=nn||8,M=mm||5,p=(i,j)=>{const t=(i%N)/N*Math.PI*2,u=j/M*Math.PI,k=j===0||j===M?1:.78+.44*btH(i%N,j,sd);return[Math.sin(u)*Math.cos(t)*r*k,-Math.cos(u)*r*(sy||.8)*k,Math.sin(u)*Math.sin(t)*r*k];};for(let j=0;j<M;j++)for(let i=0;i<N;i++){const V=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];if(j===0)V.splice(0,1);else if(j===M-1)V.splice(2,1);f.push(btF(V,byC(c,.86+.28*btH(i,j,sd+3)),[0,0,0],mt));}return partOf(f);}
const btSack=(c,sd)=>{const f=[],N=8,L=[[.0,0],[.27,.02],[.33,.16],[.31,.36],[.2,.5],[.07,.56],[.11,.64],[0,.65]],p=(i,j)=>{const t=(i%N)/N*Math.PI*2,k=L[j][0]*(1+.12*(btH(i%N,j,sd)-.5));return[Math.cos(t)*k,L[j][1],Math.sin(t)*k*.86];};for(let j=0;j+1<L.length;j++)for(let i=0;i<N;i++){const V=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];if(j===0)V.splice(0,1);else if(j===L.length-2)V.splice(2,1);f.push(btF(V,c,[0,.3,0]));}return partOf(f);};
function btHeap(ra,rb,h,c,mt,sd){const f=[],N=16,M=5,p=(i,j)=>{const t=(i%N)/N*Math.PI*2,u=j/M,k=(1-u)*(1+.22*(btH(i%N,1,sd)-.5));return[Math.cos(t)*ra*k,h*(1-(1-u)**1.35)*(j===M?1:1-.12*btH(i%N,j,sd+5)),Math.sin(t)*rb*k];};for(let j=0;j<M;j++)for(let i=0;i<N;i++){const V=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];if(j===M-1)V.splice(2,1);f.push(btF(V,byC(c,.88+.24*btH(i,j,sd+9)),[0,-1,0],mt));}return partOf(f);}
// 布：4すみから、たるませて張る。col は1色か、しまの色の列（向き sd＝0は横、1は縦）
function btCloth(a,b,c,d,sag,col,nu,nv,sd){const f=[],C=Array.isArray(col)?col:[col],p=(u,v)=>[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v-(i===1?sag*4*u*(1-u)*(.35+.65*4*v*(1-v)):0));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=btF([p(i/nu,j/nv),p((i+1)/nu,j/nv),p((i+1)/nu,(j+1)/nv),p(i/nu,(j+1)/nv)],byC(C[(sd?j:i)%C.length],.92+.12*btH(i,j,3)));if(q.n[1]<0)q.n=q.n.map(v=>-v);f.push(q);}return partOf(f);}
const btSag=(a,b,s,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[0,1,2].map(k=>a[k]+(b[k]-a[k])*t-(k===1?s*4*t*(1-t):0));});
const btRope=(a,b,s,r,c)=>{const L=btSag(a,b,s,7);return L.slice(1).map((q,i)=>beamPart(L[i],q,r,c));};
// 旗の列
function btFlags(a,b,s,n,C,w,h){const L=btSag(a,b,s,n*2),o=[],f=[];for(let i=0;i+1<L.length;i++)o.push(beamPart(L[i],L[i+1],.025,'#5a5044'));for(let i=0;i<n;i++){const p=L[i*2],q=L[i*2+1],k=(btH(i,2,1)-.5)*.16,m=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],d=norm([q[0]-p[0],0,q[2]-p[2]]),V=t=>[m[0]+d[0]*w*t,m[1],m[2]+d[2]*w*t],a0=V(-.5),b0=V(.5);f.push(btF([a0,b0,[b0[0]-d[2]*k,b0[1]-h,b0[2]+d[0]*k],[a0[0]-d[2]*k*.4,a0[1]-h*.96,a0[2]+d[0]*k*.4]],C[i%C.length]));}o.push(partOf(f));return o;}
// 灯り：裸電球・ランタン・ろうそく（周りの面も照らす）
const btBulb=(K,a,y,b,c,p,r)=>{const g=btLathe([[0,-.17],[.07,-.12],[.08,-.05],[.03,0]],c||'#ffe2a8',8);g.em=true;K.push(boxPart(a-.04,y,b-.04,a+.04,y+.09,b+.04,'#3a3630'),btAt(g,a,y,b));K.glow(a,y-.1,b+.05,c||'#ffcf8a',p||.7,r||3.2);};
const btLantern=(K,a,y,b)=>{K.B(a-.11,y,b-.11,a+.11,y+.05,b+.11,'#3b3a36');K.B(a-.11,y+.3,b-.11,a+.11,y+.36,b+.11,'#3b3a36');for(const s of[-1,1])for(const t of[-1,1])K.B(a+s*.09-.012,y+.05,b+t*.09-.012,a+s*.09+.012,y+.3,b+t*.09+.012,'#3b3a36');K.push(boxPart(a-.06,y+.06,b-.06,a+.06,y+.26,b+.06,'#ffd58c',{em:1}));K.glow(a,y+.2,b+.1,'#ffb862',.8,3.4);};
const btCandle=(K,a,y,b,h)=>{K.C(a,y,b,-.02,h,'#e6dcc2');K.push(boxPart(a-.018,y+h,b-.018,a+.018,y+h+.09,b+.018,'#ffcf7a',{em:1}));};
// 皿形のアンテナ
const btDish=(r,c)=>{const L=[];for(let i=0;i<=5;i++)L.push([r*i/5,.36*r*(i/5)**2]);return[btLathe(L,c,18,16),btLathe(L.map(q=>[q[0],q[1]+.03]),byC(c,1.06),18,16,1),btCyl([0,.05,0],[0,r*.72,0],.03,.03,'#6d6a62',6),btCyl([0,r*.7,0],[0,r*.84,0],.1,.06,'#54544e',8),...[0,2.1,4.2].map(t=>beamPart([Math.cos(t)*r*.86,.28*r,Math.sin(t)*r*.86],[0,r*.76,0],.03,'#77746a'))];};
// 木箱・樽・かめ
const btCrate=(w,h,d,c)=>{const o=[boxPart(-w/2,0,-d/2,w/2,h,d/2,c)];for(const f of o[0].faces)f.mt=19;for(const y of[.04,h-.1])for(const s of[-1,1])o.push(boxPart(-w/2-.02,y,s*d/2-.02,w/2+.02,y+.07,s*d/2+.02,byC(c,.8)));for(const s of[-1,1])for(const t of[-1,1])o.push(boxPart(s*w/2-.04,0,t*d/2-.03,s*w/2+.04,h,t*d/2+.03,byC(c,.84)));return o;};
const btJar=(h,c)=>btLathe([[.0,0],[h*.2,0],[h*.36,h*.3],[h*.38,h*.55],[h*.2,h*.86],[h*.17,h*.92],[h*.23,h]],c,12,18);
// 弓なりの面を張る：b＝bf(a,y)
function btSkin(W,a0,y0,a1,y1,nu,nv,bf,c,mt){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=k=>a0+(a1-a0)*k/nu,v=k=>y0+(y1-y0)*k/nv,p=(x,y)=>[x,y,bf(x,y)],V=[p(u(i),v(j)),p(u(i+1),v(j)),p(u(i+1),v(j+1)),p(u(i),v(j+1))],g=polyFace(V,'#888');if(g.n[2]<0)g.n=g.n.map(t=>-t);const C=typeof c==='function'?c(i,j):c;W.P.push(partOf([byF(V,g.n,C,W.lit,mt)]));}}
// 角ばった部屋のふつうの柱と戸
const btPost=(W,a,w,d,c,mt,h)=>W.B3(a-w/2,0,0,a+w/2,h||W.H,d,c,mt);
// 外の家：部屋の外の景色（mt に30を足す）
function btHouse(P,a,b,y,w,d,h,c,wc){const m=[a,y+h/2,b],x0=a-w/2,x1=a+w/2,z0=b-d/2,z1=b+d/2,f=[btF([[x0,y,z1],[x1,y,z1],[x1,y+h,z1],[x0,y+h,z1]],c,m,48),btF([[x0,y,z0],[x0,y,z1],[x0,y+h,z1],[x0,y+h,z0]],byC(c,.9),m,48),btF([[x1,y,z0],[x1,y,z1],[x1,y+h,z1],[x1,y+h,z0]],byC(c,.9),m,48),btF([[x0,y+h,z0],[x1,y+h,z0],[x1,y+h,z1],[x0,y+h,z1]],byC(c,1.05),m,48)];
  for(let q=.7;q<h-.4;q+=1.35)for(let k=0;k<Math.floor(w/1.2);k++){if(btH(a+k,q,b)<.3)continue;const x=x0+.6+k*1.2;f.push(btF([[x-.2,y+q,z1+.03],[x+.2,y+q,z1+.03],[x+.2,y+q+.6,z1+.03],[x-.2,y+q+.6,z1+.03]],wc||'#4a4038',m,30));}
  if(btH(a,b,1)>.5)f.push(...boxPart(a-w*.2,y+h,b-d*.2,a+w*.12,y+h+.9,b+d*.15,byC(c,.94)).faces.map(q=>Object.assign(q,{mt:48,noInk:1})));P.push(partOf(f));}
function btTown(W,o){const L=W.le+(o.wide==null?14:o.wide);for(let r=0;r<(o.rows||5);r++){const b=-(o.from||5)-r*(o.step||6.5);
  // 段になった斜面：家を載せる台地
  if(o.rise){const y=(o.y||-.42)+o.rise*r,z0=b+2.4,z1=b-(o.step||6.5)+2.4,w=L+14+r*5,f=[],N=14;for(let i=0;i<N;i++){const x=k=>-w+2*w*k/N,z=k=>z0+(k===0||k===N?-3:btH(k,r,4)*1.6-.8),c=byC(o.tc||'#a8734f',.86+.24*btH(i,r,8));f.push(btF([[x(i),y-o.rise-(r?.1:8),z(i)+.7],[x(i+1),y-o.rise-(r?.1:8),z(i+1)+.7],[x(i+1),y,z(i+1)],[x(i),y,z(i)]],c,[0,y,z0-99],47));const t=btF([[x(i),y,z(i)],[x(i+1),y,z(i+1)],[x(i+1),y,z1-3],[x(i),y,z1-3]],byC(c,1.08),null,52);t.n=[0,1,0];f.push(t);}for(const s of[-1,1])f.push(btF([[s*w,y-o.rise-(r?.1:8),z0-3],[s*w,y,z0-3],[s*w,y,z1-3],[s*w,y-o.rise-(r?.1:8),z1-3]],o.tc||'#a8734f',[0,y,b],47));W.P.push(partOf(f));}
  for(let a=-L-r*4;a<L+r*4;a+=3.2+W.R()*3.4){if(o.skip&&o.skip(a,b))continue;const w=2.6+W.R()*2.4,c=o.cols[Math.floor(W.R()*o.cols.length)];btHouse(W.P,a,b-W.R()*2.5,(o.y||-.42)+(o.rise||0)*r,w,2.6+W.R()*2,(2.4+Math.floor(W.R()*(o.fl||3))*1.4)*(o.k||1),c,o.win);}}}
// 地面の広がり：円盤。遠くは空の霞にとける
function btGround(E,c,mt,y,r1){const f=[],N=36,R=[y<-5?0:Math.min(E.hw,E.hd)*.6,Math.max(E.hw,E.hd)+6,46,90,160,r1||250];for(let j=0;j+1<R.length;j++)for(let i=0;i<N;i++){const p=(r,t)=>[Math.cos(t)*r,y,Math.sin(t)*r],a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,q=btF([p(R[j],a),p(R[j],b),p(R[j+1],b),p(R[j+1],a)],typeof c==='function'?c(i,j):c,null,mt+30);q.n=[0,1,0];f.push(q);}E.P.push(partOf(f));}
// 遠くの山なみ
function btMount(E,c,r,h,sd,y,a0,a1){const f=[],N=64;let p=null;for(let i=0;i<=N;i++){const t=(a0||0)+((a1||Math.PI*2)-(a0||0))*i/N,k=h*(.35+.9*btN(Math.cos(t)*4+9,sd,Math.sin(t)*4+9)+.25*btN(Math.cos(t)*15+20,sd,Math.sin(t)*15+20)),q=[Math.cos(t)*r,k,Math.sin(t)*r];if(p){const e=btF([[p[0],y||-1,p[2]],[q[0],y||-1,q[2]],q,p],c,null,47);e.n=norm([-Math.cos(t),.35,-Math.sin(t)]);f.push(e);}p=q;}E.P.push(partOf(f));}
// 湖：岸の線を少し波打たせる
function btLake(E,z0,c,shore){const f=[],X=[-250,-120,-60,-34,-20,-10,0,10,20,34,60,120,250],s=x=>z0+Math.sin(x*.21)*1.3+Math.sin(x*.07+2)*3;for(let i=0;i+1<X.length;i++){const a=X[i],b=X[i+1];let q=btF([[a,-.36,s(a)],[b,-.36,s(b)],[b,-.36,-60],[a,-.36,-60]],c,null,57);q.n=[0,1,0];f.push(q);q=btF([[a,-.36,-60],[b,-.36,-60],[b,-.36,-250],[a,-.36,-250]],c,null,57);q.n=[0,1,0];f.push(q);q=btF([[a,-.35,s(a)+1.6],[b,-.35,s(b)+1.6],[b,-.35,s(b)-.5],[a,-.35,s(a)-.5]],shore,null,52);q.n=[0,1,0];f.push(q);}E.P.push(partOf(f));}
const btPick=(R,A)=>A[Math.floor(R()*A.length)];
// 明るさ：外に開いた整備所（灯りにたよらない）と、屋内
const btLitOpen=(q,le,H)=>(.86+.2*Math.min(1,q[1]/2.2))*(.86+.14*Math.min(1,(le-Math.abs(q[0]))/1.6));
const btLitIn=(q,le,H)=>(.74+.26*Math.min(1,q[1]/1.6)-.24*Math.max(0,(q[1]-H*.55)/(H*.5)))*(.78+.22*Math.min(1,(le-Math.abs(q[0]))/1.6));
