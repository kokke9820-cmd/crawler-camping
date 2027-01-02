'use strict';
/* ==== 戦闘試験の4つの戦場：並び方・道の選び方・図（作者の了承 2026-12-31） ====
   ・5mのますの上で、車両の幅が通れる道を探す。壁のそば・急な坂・浅瀬は、少し遠回りしてでもよける。道は1台ごとに約2秒に1回、1コマに2台まで探し直す
   ・まっすぐ行ける所では、前からの戦い方のまま動く。行けないとき、撃つ相手が建物や山の向こうで見えないときだけ、道にそって進む
   ・動けないまま3秒たったら、広い方へ少し下がってから探し直す
   ・25秒、相手を傷められないときは、撃てる所まで道にそって近づく（隠れたまま、にらみ合いが続かないように）
   ・生き物は、道の少し先に置いた、見えない目じるしを追わせる */
const LNP={c:null,q:0,S:2/* 表の何ますごとか（2.5m×2＝5m） */,rd:2};
/* ---------- 並べる ---------- */
function lndFree(O,put,pos,m){for(const[u,v]of pos){const r=Math.max(O.hl,O.hw);if(lndCl(u,v)<m)continue;if(put.some(q=>Math.hypot(q[0]-u,q[1]-v)<q[2]+r+1.5))continue;return[u,v,r];}return null;}
function lndPos(side){const Z=LNDD[LND.k],P=[];if(side){const s=side===1?1:-1;for(let v=Z.st+30;v>Z.st-150;v-=5)for(let u=-150;u<=150;u+=5)if(v<Z.H-12)P.push([u,v*s,Math.abs(u)+(v>Z.st?(v-Z.st)*1.2:(Z.st-v)*2.2)]);}else for(let v=-Z.H*.55;v<=Z.H*.55;v+=8)for(let u=-Z.W+30;u<=Z.W-30;u+=8)P.push([u,v,Math.hypot(u,v)]);return P.sort((a,b)=>a[2]-b[2]);}
function lndPlace(L,side){const put=[],P=lndPos(side);for(const O of L.slice().sort((a,b)=>b.hw-a.hw)){const r=Math.min(Math.max(O.hl,O.hw)+1,26);let p=null;for(const m of[r,O.hw+2,5]){p=lndFree(O,put,P,m);if(p)break;}if(!p){const q=lndSnap(P[0][0],P[0][1]);p=[q[0],q[1],r];}put.push(p);O.x=TC.loc.x0+ARE.c+p[0];O.z=TC.loc.z0+ARE.c+p[1];if(side)O.h=cbWrap((side===1?-1:1)*Math.PI/2+(O.front>0||O.sz?0:Math.PI));}}
function lndSlot(f,i,n){const Z=LNDD[LND.k];let p;if(!f){const a=i*2.4+.6,d=(LND.k==='ruin'?78:0)+Math.sqrt(i)*16;p=[Math.cos(a)*d,Math.sin(a)*d*1.4];}else{const s=f===1?1:-1,r=i/5|0,m=Math.min(5,n-r*5);p=[((i%5)-(m-1)/2)*26,s*(Z.st+12-r*28)];}return lndCl(p[0],p[1])>5?p:lndSnap(p[0],p[1]);}
// 図で動かした物が、建物の中や急な斜面に置かれたときは、近い広い所へ移す
function lndOut(A){for(const O of A){if(O.K&&O.K.gi)continue;const[u,v]=arC(O);if(lndCl(u,v)>=O.hw+1)continue;const p=lndFree(O,A.filter(q=>q!==O).map(q=>[...arC(q),Math.max(q.hl,q.hw)]),lndRing(u,v),O.hw+1.5)||lndSnap(u,v);O.x=TC.loc.x0+ARE.c+p[0];O.z=TC.loc.z0+ARE.c+p[1];}}
const lndRing=(u,v)=>{const P=[[u,v]];for(let r=4;r<90;r+=4)for(let i=0,n=Math.round(r*1.2);i<n;i++)P.push([u+Math.cos(i/n*6.283)*r,v+Math.sin(i/n*6.283)*r]);return P;};
const lndIn=(x,z)=>{const Z=LNDD[LND.k],X0=TC.loc.x0+ARE.c,Z0=TC.loc.z0+ARE.c,u=clamp(x-X0,24-Z.W,Z.W-24),v=clamp(z-Z0,24-Z.H,Z.H-24);if(lndCl(u,v)>=5)return{x:X0+u,z:Z0+v};const p=lndSnap(u,v);return{x:X0+p[0],z:Z0+p[1]};};
/* ---------- 道を探す ---------- */
function lndGrid(){if(LNP.c&&LNP.c.T===LND.T&&LNP.c.cl===LND.cl)return LNP.c;const T=LND.T,S=LNP.S,nx=Math.floor(T.nx/S),nz=Math.floor(T.nz/S),N=nx*nz,C=new Float32Array(N),W=new Float32Array(N),H=new Float32Array(N),wt=LNDD[LND.k].water;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const o=j*nx+i,p=j*S*T.nx+i*S,u=T.x0+i*S*LNS,v=T.z0+j*S*LNS;C[o]=LND.cl[p];H[o]=lndH(u,v);W[o]=1+Math.min(1.5,T.sl[p]*1.4)+(wt!=null&&H[o]<wt-.3?.8:0);}
  return LNP.c={T,cl:LND.cl,nx,nz,C,W,H,g:new Float32Array(N),f:new Int32Array(N),st:new Int32Array(N),n:0,heap:new Int32Array(N*8),key:new Float32Array(N*8)};}
const lndCell=(u,v)=>{const c=lndGrid(),s=LNP.S*LNS;return clamp(Math.round((v-c.T.z0)/s),0,c.nz-1)*c.nx+clamp(Math.round((u-c.T.x0)/s),0,c.nx-1);};
const lndCellP=o=>{const c=LNP.c,s=LNP.S*LNS;return[c.T.x0+(o%c.nx)*s,c.T.z0+((o/c.nx)|0)*s];};
// a から b までの道（点の列）。need＝要る広さの半分。なければ null
function lndWay(a,b,need,dg/* ますごとの、敵に撃たれる危なさ（js/arena-wary.js）。なくてもよい */){const c=lndGrid(),{nx,nz,C,W,H,g,f,st,heap,key}=c,fit=(p,m)=>{let o=lndCell(...p);if(C[o]>=m)return o;let best=-1,bd=1e9;const i0=o%nx,j0=(o/nx)|0;for(let r=1;r<9&&best<0;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const x=i0+i,y=j0+j;if(x<0||y<0||x>=nx||y>=nz)continue;const q=y*nx+x,d=i*i+j*j;if(C[q]>=m&&d<bd){bd=d;best=q;}}return best;},A=fit(a,need),B=fit(b,need);if(A<0||B<0)return null;if(A===B)return[b];
  const id=(c.n+=2),bx=B%nx,by=(B/nx)|0,est=o=>{const i=Math.abs(o%nx-bx),j=Math.abs(((o/nx)|0)-by);return(Math.max(i,j)+.414*Math.min(i,j))*.98;};let n=0;const push=(o,k)=>{let i=n++;while(i){const p=(i-1)>>1;if(key[p]<=k)break;heap[i]=heap[p];key[i]=key[p];i=p;}heap[i]=o;key[i]=k;},pop=()=>{const r=heap[0],o=heap[--n],k=key[n];let i=0;for(;;){let m=2*i+1;if(m>=n)break;if(m+1<n&&key[m+1]<key[m])m++;if(key[m]>=k)break;heap[i]=heap[m];key[i]=key[m];i=m;}heap[i]=o;key[i]=k;return r;};
  g[A]=0;st[A]=id;f[A]=-1;push(A,est(A));let ok=false;while(n){const o=pop();if(st[o]===id+1)continue;st[o]=id+1;if(o===B){ok=true;break;}const i=o%nx,j=(o/nx)|0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){if(!x&&!y)continue;const I=i+x,J=j+y;if(I<0||J<0||I>=nx||J>=nz)continue;const p=J*nx+I;if(st[p]===id+1||C[p]<need)continue;const l=x&&y?1.414:1,k=g[o]+l*(W[p]+(dg?dg[p]:0)+(C[p]<need+4?(need+4-C[p])*.35:0)+Math.max(0,H[p]-H[o])*.12);if(st[p]!==id||k<g[p]){g[p]=k;f[p]=o;st[p]=id;if(n<heap.length-1)push(p,k+est(p));}}}
  if(!ok)return null;const P=[];for(let o=B;o>=0;o=f[o])P.push(lndCellP(o));P.reverse();if(lndCl(b[0],b[1])>=need)P.push(b);return P;}
// まっすぐ行けるか
function lndClear(a,b,need){const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),n=Math.ceil(d/3),c0=lndCl(a[0],a[1]);for(let i=1;i<=n;i++){const t=i/n,m=d*t<10?Math.min(need,c0-.2):need;if(lndCl(a[0]+dx*t,a[1]+dz*t)<m)return false;}return true;}
const lndNeed=U=>clamp(U.car?aiLeg(U,1)+.9+Math.max(0,U.hl-U.hw)*.22/* 長い車両は、曲がるときに角へ当たりやすい */:Math.min(U.hw||1,11)+.8,2.6,12);
// O が goal（真ん中から m）へ向かうときの、次に目ざす点。まっすぐ行けるなら null
function lndStep(O,goal,dt,far){const S=O.lw||(O.lw={t:0,P:null,i:0}),p=arC(O),need=O.lnn||lndNeed(O),d=Math.hypot(goal[0]-p[0],goal[1]-p[1]);S.t-=dt;if((S.ct=(S.ct||0)-dt)<=0){S.ct=.25;S.cl=lndClear(p,far&&d>far?[p[0]+(goal[0]-p[0])*far/d,p[1]+(goal[1]-p[1])*far/d]:goal,Math.min(need,Math.max(2.5,lndCl(goal[0],goal[1]))));}if(S.cl&&!(O.wcl&&d>30)){S.P=null;return null;}
  if(!S.P||S.t<=0||Math.hypot(S.g[0]-goal[0],S.g[1]-goal[1])>30){if(LNP.q>0){LNP.q--;S.t=2+Math.random();S.g=goal;let w=null;for(const m of[need,(U=>U.car?aiLeg(U,1)+.4:need*.75)(O),need*.7,2.6]){w=lndWay(p,goal,m,O.car&&O.side?wrWay(O):null);if(w)break;}S.P=w;S.i=0;S.at=0;}else if(!S.P)return S.P0||null;}
  const P=S.P;if(!P||!P.length)return null;let b=S.i,bd=1e9;for(let i=S.i;i<Math.min(P.length,S.i+14);i++){const e=Math.hypot(P[i][0]-p[0],P[i][1]-p[1]);if(e<bd){bd=e;b=i;}}S.i=b;
  /* 見えている中で、いちばん先の点へ向かう */if((S.at-=dt)<=0||!S.P0||S.pi<b){S.at=.2;let k=Math.min(P.length-1,b+1);for(let i=Math.min(P.length-1,b+9);i>k;i--)if(lndClear(p,P[i],need-.3)){k=i;break;}S.pi=k;S.P0=P[k];}return S.P0;}
/* ---------- 車両 ---------- */
{const _m=aiMove;aiMove=function(U,T,mel,dt){const M=_m.apply(this,arguments);if(!LND.on||!M)return M;const p=arC(U),s=U.now,C=U.cv,mv=Math.hypot(M.mx,M.mz);
   // 動けていないか
   const S=U.lk||(U.lk={x:U.x,z:U.z,t:0,b:0});if(S.b>0){S.b-=dt;let x=lndCl(p[0]+4,p[1])-lndCl(p[0]-4,p[1]),z=lndCl(p[0],p[1]+4)-lndCl(p[0],p[1]-4),l=Math.hypot(x,z);if(l<.4){x=-Math.cos(U.h)*U.front;z=-Math.sin(U.h)*U.front;l=1;}M.mx=x/l;M.mz=z/l;M.sp=8;M.nr=false;M.face=null;return M;}
   if(mv>.3&&M.sp>4&&cbSpeedMul(U,U.dmg)>0){S.t+=dt;if(Math.hypot(U.x-S.x,U.z-S.z)>(M.sp>8&&cbSpeedMul(U,U.dmg)>.6?5:2.5)){S.x=U.x;S.z=U.z;S.t=0;}else if(S.t>3){S.t=0;S.b=1+Math.random()*.6;S.n=(S.n||0)+1;if(U.lw)U.lw.P=null;U.orbit*=-1;}}else{S.t=0;S.x=U.x;S.z=U.z;}
   // どこへ行きたいか
   let G=null,sp=M.sp;const seen=!T||!U.guns||(w=>w&&w._why!=='hill')(aiTop(U));U.lb=T&&U.guns&&!seen?(U.lb||0)+dt:Math.max(0,Math.min(U.lb||0,1.6)-dt*1.2);
   // 25秒、相手を傷めていなければ、隠れ場所や山の上をはなれて、撃てる所まで近づく
   if(T){let n=0;for(const z of ZK)n+=T.dmg.z[z]||0;if(U.nT!==T){U.nT=T;U.nn=n;U.nd=Math.min(U.nd||0,14);}else if(n>U.nn+.5){U.nn=n;U.nd=0;}else U.nd=(U.nd||0)+dt;}const go=T&&U.nd>25;U.wcl=!!T&&U.car&&wrOn(U)&&!C&&(go||U.lb>1);/* 近づくときは、まっすぐ行けても、物かげを通る道を探す */
   if(go){const w=aiTop(U),d=arD(U,T);if(d<(U.guns?U.wcl&&U.nd<45?aiGun()[1]:38:8)&&(!w||!w._why||!U.guns))return M;G=arC(T);sp=Math.max(sp,Math.min(U.spd,d>120?26:16));}
   else if(C){const q=C.ph==='out'?C.F:C.H;G=q;}else if(U.wgo){/* 撃たれる危なさまで数えて選んだ場所（js/arena-wary.js） */if(mv<.05)return M;G=U.wgo;}else if(U.pgo&&!U.pgo.wait&&(mv>.3||Math.hypot(U.pgo.x-U.x,U.pgo.z-U.z)>12))G=arC(U.pgo);
   else if(T){const[ux,uz,d]=aiVec(U,T),ap=(M.mx*ux+M.mz*uz)/(mv||1);if(U.lb>1&&!(s==='far'&&U.scout)||mv>.3&&ap>.35){G=arC(T);if(U.lb>1)sp=Math.max(sp,Math.min(U.spd,d>120?26:16));}}
   if(!G)return M;const n=lndStep(U,G,dt,go||C||U.pgo?0:U.lb>1?0:55);if(!n){if(go||U.lb>1&&T&&!C&&!U.pgo&&mv<.3){const[ux,uz]=aiVec(U,T);M.mx=ux;M.mz=uz;M.sp=sp;M.face=null;}return M;}
   const x=n[0]-p[0],z=n[1]-p[1],l=Math.hypot(x,z);if(l<1)return M;M.mx=x/l;M.mz=z/l;M.sp=Math.min(U.spd,Math.max(sp,10));M.face=null;M.nr=false;M.ram=false;M.np=true;return M;};
 const _t=arTick;arTick=function(){LNP.q=LNP.rd;return _t.apply(this,arguments);};
 // 浅瀬は遅くなる
 const _c=arCar;arCar=function(U,dt){if(!LND.on||LNDD[LND.k].water==null)return _c.apply(this,arguments);const x=U.x,z=U.z;_c.apply(this,arguments);const[u,v]=arC(U);if(lndH(u,v)<LNDD[LND.k].water-.35){U.x=x+(U.x-x)*.62;U.z=z+(U.z-z)*.62;}};}
/* ---------- 生き物 ---------- */
function lndLure(O,T,dt){if(!T||O.K.gi||O.K.mk)return T;const n=lndStep(O,arC(T),dt,0),sl=(x,z,l)=>{/* 角でつかえたら、道の方へ少しずつずれる */const S=O.lk||(O.lk={x:O.x,z:O.z,t:0});if(Math.hypot(O.x-S.x,O.z-S.z)>3&&!(S.t>2.2)||S.t>4){S.x=O.x;S.z=O.z;S.t=0;}else if(cbSpeedMul(O,O.dmg)>.2&&(S.t+=dt)>2.2)rmShift(O,(x-O.x)/l*5*dt,(z-O.z)/l*5*dt);};if(!n){const d=arD(O,T);if(d>O.hl+T.hl+12)sl(T.x,T.z,d);return T;}const x=TC.loc.x0+ARE.c+n[0],z=TC.loc.z0+ARE.c+n[1];if(arD(O,{x,z})<O.hl+3&&arD(O,T)<O.hl+T.hl+8)return T;const l=Math.hypot(x-O.x,z-O.z)||1;sl(x,z,l);const e=Math.max(l,O.hl+14);return Object.assign({},arDum,{x:O.x+(x-O.x)/l*e,y:groundH(x,z),z:O.z+(z-O.z)/l*e,h:T.h,v:T.v,hl:T.hl,hw:T.hw,H:T.H,wt:T.wt||20,dmg:{z:{},c:{}}});}
/* ---------- 図 ---------- 地面の色と陰に、建物・岩・壁の形を重ねた、上から見た絵 */
function lndPic(){const k=LND.k,Z=LNDD[k];if(!LND.img[k]){const c=document.createElement('canvas'),q=1.5,w=2*Z.W*q,h=2*Z.H*q;c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h),d=I.data,T=LND.T;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/q-Z.W,v=j/q-Z.H,a=(lndAt(T.h,u+1.5,v)-lndAt(T.h,u-1.5,v))/3,b=(lndAt(T.h,u,v+1.5)-lndAt(T.h,u,v-1.5))/3,l=Math.hypot(a,b,1),s=clamp(.36+1.13*(a*.62+b*.62+.6)/l/1.06,.42,1.28),o=(Math.round((v-T.z0)/LNS)*T.nx+Math.round((u-T.x0)/LNS))*3,p=(j*w+i)*4,g=lndAt(T.h,u,v),wa=Z.water!=null&&g<Z.water,t=wa?clamp((Z.water-g)/4,.35,.9):0;for(let e=0;e<3;e++)d[p+e]=T.c[o+e]*s*(1-t)+[52,104,116][e]*t;d[p+3]=255;}x.putImageData(I,0,0);x.scale(q,q);x.translate(Z.W,Z.H);
   if(LND.br){const b=LND.br;x.fillStyle='#a08262';x.fillRect(-b.hw,-b.hl,b.hw*2,b.hl*2);}
   const T0={ruin:[44,'#d2c8b2',33,'#4a4034'],town:[17.4,'#8d9a97',8.5,'#a5b0ac']}[k];if(T0){x.save();x.shadowColor='rgba(40,22,10,.55)';x.shadowOffsetX=x.shadowOffsetY=14*q;x.shadowBlur=3;for(const i of[0,2]){x.fillStyle=T0[i+1];x.beginPath();x.arc(0,0,T0[i],0,7);x.fill();x.shadowColor='transparent';x.lineWidth=.8;x.strokeStyle='rgba(60,38,22,.75)';x.stroke();}x.restore();}
   for(const e of LND.C.filter(e=>e.u||e.vv).sort((a,b)=>a.y+a.H-b.y-b.H)){const t=Math.min(1,e.H/26);x.save();x.translate(e.u,e.vv);x.rotate(e.h);x.shadowColor='rgba(40,22,10,.55)';x.shadowOffsetX=x.shadowOffsetY=Math.min(14,e.H*.5)*q;x.shadowBlur=3;x.fillStyle=k==='ruin'?`rgb(${168+t*52},${158+t*50},${138+t*50})`:e.rk?'#8f6b50':k==='town'?`rgb(${176+t*40},${134+t*42},${94+t*44})`:'#6d6156';x.beginPath();if(e.rk)x.ellipse(0,0,e.l,e.w,0,0,7);else x.rect(-e.l,-e.w,2*e.l,2*e.w);x.fill();x.shadowColor='transparent';if(!(k==='ruin'&&e.l>40)){x.lineWidth=.7;x.strokeStyle='rgba(60,38,22,.75)';x.stroke();}x.restore();}
   LND.img[k]=c.toDataURL('image/jpeg',.86);}
  return`<rect x="${-Z.W-14}" y="${-Z.H-14}" width="${2*Z.W+28}" height="${2*Z.H+28}" fill="#4a3626"/><image href="${LND.img[k]}" x="${-Z.W}" y="${-Z.H}" width="${2*Z.W}" height="${2*Z.H}" preserveAspectRatio="none"/>`;}
