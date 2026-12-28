'use strict';
/* ==== 走行試験の競争（作者の指示 2026-12-28「走行試験で複数の車両を同時にスタートさせて競わせる機能」） ====
   ・自分で運転する1台は、いつもの車両（VEH）のまま走る。ほかは、組み立てた形の写し（RCE.U。js/arena.js の arModel・arUnit）を軽い計算で走らせる
   ・ほかの車両の速さ・登れる坂・曲がりやすさは、自分で運転するときと同じ仕組み（js/drive.js の mvState）で組み立てのときに測って表にし、それを引いて走る。だから順位は車両の性能で決まる
   ・全部が自動のときは、VEH はコースのすみに置いて描かない。見ている車両の場所へ、描く間だけ VEH を移す（視点と影と地面の細かさが、そのまま使える）
   ・自分で運転する車両を、いま作っている車両のほかから選んだときは、走る間だけ入れ替え、作っている車両は RCE.d0 に取っておく。入れ替えている間は、端末に何も保存しない
   ・競争の間の傷みはつけない。ぶつかった車両どうしは押し合うだけ
   最初の画面と順位の表は js/race-ui.js */
const RCE={on:false,U:[],me:null,st:'',t:0,cd:0,laps:1,see:null,ref:null,n:0,s0:0,TL:null,d0:null,cur:'',mesh:null,mk:'',max:8};
/* ---------- 走りの表 ---------- 組み立ての途中（その車両の設計が読み込まれている間）に呼ばれる */
const RCEG=[-45,-35,-25,-15,-8,0,5,10,15,20,25,30,35,40,45,50],RCEB=[0,.12,.3,.6,1],RCEV=[0,5,10,20,30,45,60,80,110,150,200];
function rcCapture(){const M=mvState(),f=M.v(1),k=f>0?vehSpeed(M.load)*(.7+.25*Math.min(1.4,jobE('driver')))/f:0,S={};
  for(const i of new Set([0,1,2,MUDI])){const s=mvSurf(i);S[i]={c:s.c,v:RCEG.map(d=>RCEB.map(b=>M.v(s.c,d,b*M.step,s.k)*k*TN.drvV)),y:[.25,1].map(e=>RCEV.map(v=>M.yaw(v,e,s.c)*TN.drvT))};}
  return{S,step:M.step,lim:Math.min(mobLimits().slope,M.climb(0,1))-1,pull:M.pull,brk:M.brk*TN.drvB,piv:M.G.pv>0,k:M.k,top:M.v(1)*k,dead:!(k>0)||M.om<=0};}
const rcLerp=(X,Y,x)=>{const n=X.length;if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];let i=1;while(X[i]<x)i++;const t=(x-X[i-1])/(X[i]-X[i-1]);return Y[i-1]+(Y[i]-Y[i-1])*t;};
const rcVmax=(R,s,d,b)=>{const A=(R.S[s]||R.S[0]).v,x=clamp(b/R.step,0,1);let i=1;while(i<RCEB.length-1&&RCEB[i]<x)i++;const t=(x-RCEB[i-1])/(RCEB[i]-RCEB[i-1]),q=rcLerp(RCEG,A.map(r=>r[i-1]+(r[i]-r[i-1])*t),d);return d>R.lim+9?0:q;};
const rcYaw=(R,s,v,e)=>rcLerp(RCEV,(R.S[s]||R.S[0]).y[e?1:0],Math.abs(v));
/* ---------- 道 ---------- */
// その車両が走る線と、線の各点で出してよい速さ（曲がり角の手前から落とす）
function rcLine(R){const P=tcPath(R.lim),n=P.length,V=new Float32Array(n),N=[],at=i=>P[(i%n+n)%n];
  for(let i=0;i<n;i++){const a=at(i-5),b=P[i],c=at(i+5),l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;N.push([-(c[1]-a[1])/l,(c[0]-a[0])/l]);
    const w=Math.abs(cbWrap(Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]))),ds=(Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1]))/2||1,cv=w/ds,s=tcSurf(b[0],b[1]);let v=300;
    if(cv>.003){v=6;for(let q=8;q<=300;q+=6){if(rcYaw(R,s,q,1)*.82<q*MVW*cv)break;v=q;}}V[i]=v;}
  for(let r=0;r<2;r++)for(let i=n-1;i>=0;i--){const j=(i+1)%n,ds=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1])/MVW;V[i]=Math.min(V[i],Math.sqrt(V[j]*V[j]+2*R.brk*.6*ds));}
  return{P,N,V,n};}
const rcStart=()=>TC.crs?CUST:24; // スタートの線（道の点の番号）
/* ---------- 用意 ---------- E＝[{src,name,key}…]（並ぶ順）、me＝自分で運転する番号（-1＝なし） */
const rcFree=()=>{for(const R of AR.M.values())cbFreeOpp(R);AR.M.clear();};
function rcSwap(src,key){ // src＝null で、作っている車両へ戻す
  if(!src){if(!RCE.d0)return;src={data:RCE.d0};}else{if(RCE.d0&&RCE.cur===key)return;if(!RCE.d0)RCE.d0=snapshot();}
  const back=src.data===RCE.d0,u=vehUiReset;vehUiReset=()=>{};CB.building=true;try{if(src.sample)SAMPLEV[src.sample].f();else restore(JSON.parse(src.data));rebuildOcc();if(!back){try{migrateDoors();sanitizeEdges();rebuildOcc();sanitizeItems();}catch(e){}CFG.dmg={z:{},c:{}};}}finally{vehUiReset=u;CB.building=false;}
  buildVehicle();rebuildOcc();try{rescueCrew();}catch(e){}calcStats();GLdirty=true;GLtrackKey='';CB.ver=(CB.ver||0)+1;RCE.cur=back?'':key;if(back)RCE.d0=null;try{renderSide();showSel();renderLvBar();}catch(e){}}
{const _s=save;save=function(){if(RCE.d0)return;return _s.apply(this,arguments);};}
async function rcLoad(E,me,say){const use=E.filter((e,i)=>i!==me||E.length>1),cars=[...new Map(use.map(e=>[arKey(e.src),e])).values()];for(const q of[...AR.M.keys()])if(!cars.some(c=>arKey(c.src)===q)){cbFreeOpp(AR.M.get(q));AR.M.delete(q);}
  const need=cars.filter(c=>!AR.M.has(arKey(c.src)));let k=0;for(const c of need){say(++k,need.length,c.name);await arWait(40);CB.hold=1;try{arModel(c.src);}finally{CB.hold=0;}}
  if(need.length){buildVehicle();calcStats();GLdirty=true;GLtrackKey='';}
  if(me>=0){const e=E[me];if(e.key!=='now'){say(0,0,e.name);await arWait(40);rcSwap(e.src,e.key);}else rcSwap(null);}else rcSwap(null);}
// スタートの線の後ろに、2列で並べる。幅の広い車両は1台で1列にし、いちばん後ろへ（前に置くと、後ろの全部がふさがれるため）
function rcGrid(A){const P=RCE.ref,n=P.length,hw=tcHalf(),at=m=>P[((RCE.s0-Math.round(m/2))%n+n)%n];let b=5,row=[];const put=()=>{if(!row.length)return;const l=Math.max(...row.map(o=>o.hl*2));row.forEach((o,i)=>{const p=at(b+l/2),q=at(b+l/2-6),L_=Math.hypot(q[0]-p[0],q[1]-p[1])||1,s=row.length>1?(i?1:-1)*(Math.min(hw*.5,row[1-i].hw+o.hw+2)):0;o.x=TC.loc.x0+p[0]-(q[1]-p[1])/L_*s;o.z=TC.loc.z0+p[1]+(q[0]-p[0])/L_*s;o.lane=s;o.dir=Math.atan2(q[1]-p[1],q[0]-p[0]);o.gi=Math.round((b+l/2)/2);});b+=l+5;row=[];};
  const big=o=>o.hw>Math.min(5,hw*.55);for(const o of[...A.filter(o=>!big(o)),...A.filter(big)]){if(row.length&&row[0].hw+o.hw+1>hw)put();row.push(o);if(row.length===2||big(o))put();}put();}
function rcBegin(E,me,laps){tcStart();RCE.on=true;RCE.st='wait';RCE.laps=laps;RCE.U=[];RCE.me=null;RCE.see=null;
  E.forEach((e,i)=>{const R=AR.M.get(arKey(e.src));if(!R)return;const U=arUnit(R,0);U.race=i;U.name=e.name;U.hand=i===me;RCE.U.push(U);if(U.hand)RCE.me=U;});rcReset();RCE.st='wait';}
function rcReset(){const U=RCE.U;RCE.ref=tcPath(999);RCE.n=RCE.ref.length;RCE.s0=rcStart();RCE.TL=new Float32Array(RCE.n*RCE.laps+2).fill(-1);RCE.t=0;RCE.cd=3.6;RCE.st='count';RCE.end=0;RCE.last=0;
  rcGrid(U);const L=new Map();for(const o of U){if(!L.has(o.rv))L.set(o.rv,rcLine(o.rv));Object.assign(o,{ln:L.get(o.rv),h:o.dir+(o.front>0?0:Math.PI),v:0,om:0,pt:0,rl:0,vy:0,qi:(RCE.s0-o.gi+RCE.n)%RCE.n,pr:-o.gi,i:null,fin:0,lap:0,lt:0,best:0,off:false,sx:o.x,sz:o.z,st:0,lt0:o.lane,dmg:{z:{},c:{}},bad:0});o.y=groundH(o.x,o.z);}
  const m=RCE.me;if(m){VEH.x=m.x;VEH.z=m.z;VEH.h=m.h;}else{VEH.x=TC.loc.x0+30;VEH.z=TC.loc.z0+30;VEH.h=0;if(!RCE.see)RCE.see=U[0];}Object.assign(VEH,{v:0,vs:0,om:0,pitch:0,roll:0,tip:null,stuck:null,rb:0});VEH.y=groundH(VEH.x,VEH.z);tcAutoOn(false);recenterTerrain();TER.dirty=true;rcUi();}
function rcEnd(){if(!RCE.on)return;RCE.on=false;RCE.U=[];RCE.me=RCE.see=null;RCE.st='';rcUi();}
/* ---------- 1台の動き ---------- */
const rcAll=()=>RCE.U;
function rcCar(U,dt){const R=U.rv,LN=U.ln,L0=TC.loc,u=U.x-L0.x0,v=U.z-L0.z0,fr=U.front,V=Math.abs(U.v)/MVW,len=U.hl*2,s=surfAt(U.x,U.z);let[i,d]=tcNear(LN.P,u,v,U.i);if(d>60)[i,d]=tcNear(LN.P,u,v);U.i=i;
  // 前の遅い車両と岩をよける
  const hw=tcHalf()-1,room=Math.max(0,hw-U.hw),N=LN.N[i],p=LN.P[i],mine=(u-p[0])*N[0]+(v-p[1])*N[1];let want=clamp(U.lt0,-room,room),near=1e9,cap=1e9;const fx=Math.cos(U.h)*fr,fz=Math.sin(U.h)*fr,see=Math.min(70,12+len*.6+Math.abs(U.v)*1.6);
  const dodge=(x,z,w,l,vo,hard)=>{const a=x-U.x,b=z-U.z,f=a*fx+b*fz-l-U.hl;if(f<-1||f>see||f>near)return;const q=(x-L0.x0-p[0])*N[0]+(z-L0.z0-p[1])*N[1],g=w+U.hw+1.4;if(Math.abs(q-want)>=g&&Math.abs(q-mine)>=g)return;if(!hard&&vo>Math.abs(U.v)+1)return;near=f;const A=[q-g,q+g].filter(e=>Math.abs(e)<=room+2);if(A.length)want=A.sort((e,h)=>Math.abs(e-mine)-Math.abs(h-mine))[0];else if(!hard)cap=Math.max(3,vo/MVW);if(!hard&&f<5)cap=Math.min(cap,Math.max(4,vo/MVW*1.02));};
  for(const o of RCE.U)if(o!==U)dodge(o.x,o.z,o.hw,o.hl,Math.abs(o.v),0);for(const o of TC.rk)if(Math.abs(o.x-U.x)<80&&Math.abs(o.z-U.z)<80)dodge(o.x,o.z,o.r+.6,o.r,0,1);
  U.lane+=clamp(want-U.lane,-dt*(2+V*.12),dt*(2+V*.12));
  const j=(i+Math.round((Math.max(9,len*.9)+Math.abs(U.v)*.75)/2))%LN.n,q=LN.P[j],M=LN.N[j],dx=q[0]+M[0]*U.lane-u,dz=q[1]+M[1]*U.lane-v,er=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);
  const hl=U.hl,g=(a,b)=>groundH(U.x+a,U.z+b),gc=g(0,0),ff=g(fx*hl,fz*hl),bb=g(-fx*hl,-fz*hl),dg=Math.atan((ff-bb)/(2*hl))*180/Math.PI,bp=Math.max(Math.abs(gc-(g(fx*2.5,fz*2.5)+g(-fx*2.5,-fz*2.5))/2),0);
  const air=U.y>gc+1.2,vm=rcVmax(R,s,dg,bp),slow=clamp(1.2-Math.abs(er)*1.1,.25,1);let tv=Math.min(vm*slow,LN.V[i]*1.02,cap);if(U.fin)tv=Math.min(tv,U.fin+12<RCE.t?0:Math.max(12,vm*.45));if(Math.abs(er)>1.9&&R.piv)tv=0;if(R.dead)tv=0;
  if(!air){const a=(tv>V?R.pull(V,vm):R.brk)*(tv>V?TN.drvA:1)*dt*MVW;U.v+=clamp(tv*MVW-U.v,-a,a);}
  {const ym=rcYaw(R,s,V,1),w=clamp(er*2.6,-ym,ym),a=Math.max(.35,ym)*3.6*dt;if(!air)U.om+=clamp(w-U.om,-a,a);U.h=cbWrap(U.h+U.om*dt);}
  const x0=U.x,z0=U.z;U.x+=Math.cos(U.h)*fr*U.v*dt;U.z+=Math.sin(U.h)*fr*U.v*dt;
  for(const o of TC.rk){const a=U.x-o.x,b=U.z-o.z,e=Math.hypot(a,b)||1,r=o.r+U.hw+.2;if(e<r+U.hl)for(const t of[-1,0,1]){const c=Math.max(0,U.hl-U.hw)*t,A=a+fx*c,B=b+fz*c,E=Math.hypot(A,B)||1;if(E<r){U.x+=A/E*(r-E);U.z+=B/E*(r-E);U.v*=1-Math.min(1,dt*3);}}}
  const m=TC.E;U.x=clamp(U.x,L0.x0+m,L0.x0+TC.LEN-m);U.z=clamp(U.z,L0.z0+m,L0.z0+TC.WID-m);
  // 足の動き・高さ・傾き
  if(U.frames){const dh=U._h0==null?0:cbWrap(U.h-U._h0);U._h0=U.h;const mv=U.v*dt,tn=Math.abs(dh)*U.W*.5;U.trav+=mv*fr;if(U.lg){U.ph+=(Math.abs(mv)+tn)/U.cyc;U.still=Math.abs(mv)+tn>.06*dt?0:U.still+dt;}const k=U.lg?(U.still>.4?U.N:Math.floor(((U.ph%1)+1)%1*U.N)%U.N):Math.floor((((U.trav/U.P)%1)+1)%1*U.N)%U.N;U.ops=U.frames[k];}
  rcPose(U,dt);
  // 進めないまま8秒たったら、道の少し先へ移す
  if(U.fin||R.dead)return;if(Math.hypot(U.x-U.sx,U.z-U.sz)>5){U.sx=U.x;U.sz=U.z;U.st=0;}else if((U.st+=dt)>8){U.st=0;U.bad++;const a=LN.P[(U.i+20)%LN.n],b=LN.P[(U.i+23)%LN.n];U.x=U.sx=L0.x0+a[0];U.z=U.sz=L0.z0+a[1];U.h=Math.atan2(b[1]-a[1],b[0]-a[0])+(fr>0?0:Math.PI);U.v=0;U.om=0;U.y=groundH(U.x,U.z);U.i=null;}}
function rcPose(U,dt){const ex=Math.cos(U.h),ez=Math.sin(U.h),hl=U.hl,hw=U.hw,g=(a,b)=>groundH(U.x+a,U.z+b),f=g(ex*hl,ez*hl),b=g(-ex*hl,-ez*hl),p=g(-ez*hw,ex*hw),n=g(ez*hw,-ex*hw),gc=g(0,0),ty=Math.max(gc,(f+b+p+n)/4),k=Math.min(1,dt*8),l=U.lg?1-(U.lev||0):1;
  if(U.y<=ty+.02){const r=ty-U.y;U.vy=Math.max(0,Math.min(12,r/Math.max(dt,.004)));U.y=ty;}else{U.vy-=26*dt;U.y=Math.max(ty,U.y+U.vy*dt);}
  let pt=Math.atan((f-b)/(2*hl))*l,rl=-Math.atan((p-n)/(2*hw))*l;if(U.rv.k==='two')rl=clamp(Math.atan(U.v*U.front/MVW/3.6*CYLN*U.om/9.8*TN.cyL),-.7,.7);U.pt+=(pt-U.pt)*k;U.rl+=(rl-U.rl)*k;}
// ぶつかった車両どうしを離す。重い方は動きにくい
function rcBump(dt){const A=RCE.U,P=[-1,0,1];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(Math.hypot(a.x-b.x,a.z-b.z)>a.hl+b.hl+1)continue;let D=0,nx=0,nz=0;for(const s of P)for(const t of P){const p=Math.max(0,a.hl-a.hw)*s,q=Math.max(0,b.hl-b.hw)*t,x=a.x+Math.cos(a.h)*p-b.x-Math.cos(b.h)*q,z=a.z+Math.sin(a.h)*p-b.z-Math.sin(b.h)*q,d=Math.hypot(x,z)||.01,e=a.hw+b.hw+.2-d;if(e>D){D=e;nx=x/d;nz=z/d;}}
    if(!D)continue;D=Math.min(D,6*dt+.02);const w=(b.wt||20)/((a.wt||20)+(b.wt||20)),go=(o,x,z)=>{if(o.hand){if(!hitRock(VEH.x+x,VEH.z+z,VEH.h)){VEH.x+=x;VEH.z+=z;}}else{o.x+=x;o.z+=z;}};go(a,nx*D*w,nz*D*w);go(b,-nx*D*(1-w),-nz*D*(1-w));}}
/* ---------- 進みと順位 ---------- */
function rcProg(U,dt){const u=U.x-TC.loc.x0,v=U.z-TC.loc.z0,n=RCE.n,[i,d]=tcNear(RCE.ref,u,v,U.qi);U.off=d>70;if(U.off)return;let q=i-U.qi;if(q>n/2)q-=n;if(q<-n/2)q+=n;if(Math.abs(q)>62)return;U.qi=i;U.pr+=q;if(U.fin)return;
  for(let k=Math.min(U.pr,RCE.n*RCE.laps);k>=0&&RCE.TL[k]<0;k--)RCE.TL[k]=RCE.t;const lp=Math.max(0,Math.floor(U.pr/n));if(lp>U.lap){const t=RCE.t-U.lt;U.lt=RCE.t;U.lap=lp;if(!U.best||t<U.best)U.best=t;if(lp>=RCE.laps){U.fin=RCE.t;U.gap=RCE.t-RCE.TL[n*RCE.laps];if(U===RCE.me||!RCE.me&&!RCE.U.some(o=>!o.fin))RCE.end=RCE.t;rcUi();}}}
const rcOrder=()=>RCE.U.slice().sort((a,b)=>a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.pr-a.pr||a.race-b.race);
const rcGap=U=>U.fin?U.gap:U.pr<=0?0:Math.max(0,RCE.t-RCE.TL[Math.min(U.pr,RCE.n*RCE.laps)]);
function rcTick(dt){if(RCE.st==='count'){RCE.cd-=dt;if(RCE.cd<=0){RCE.st='run';rcUi();}return;}if(RCE.st!=='run')return;RCE.t+=dt;if(cbHasDmg(CFG.dmg)){CFG.dmg={z:{},c:{}};CB.ver=(CB.ver||0)+1;}const m=RCE.me;
  if(m){m.x=VEH.x;m.z=VEH.z;m.h=VEH.h;m.y=VEH.y;m.v=VEH.v;}for(const U of RCE.U)if(U!==m)rcCar(U,dt);rcBump(dt);if(m){m.x=VEH.x;m.z=VEH.z;if(m.frames&&RCE.see&&RCE.see!==m){m.trav+=VEH.v*dt*m.front;m.ph+=Math.abs(VEH.v)*dt/(m.cyc||1);m.pt=VEH.pitch||0;m.rl=VEH.roll||0;m.ops=m.frames[m.lg?(Math.abs(VEH.v)<.05?m.N:Math.floor(m.ph%1*m.N)):Math.floor((((m.trav/m.P)%1)+1)%1*m.N)%m.N];}}
  for(const U of RCE.U)rcProg(U,dt);}
{const _d=driveUpdate;driveUpdate=function(dt){const r=_d.apply(this,arguments);if(RCE.on&&DRIVE.on&&TC.on){const t=dt*(typeof timeScale!=='undefined'?timeScale:1),n=Math.max(1,Math.ceil(t/.034));if(t>0)try{for(let q=0;q<n;q++)rcTick(t/n);}catch(e){if(!RCE.er){RCE.er=1;console.error('競争',e);}}}return r;};
 const _i=driveInput;driveInput=function(){if(RCE.on&&(RCE.st!=='run'||!RCE.me))return[0,0];return _i.apply(this,arguments);};
 // 競争の間は、ぶつかっても傷まない（順位を、傷みの運で決めないため）
 const _f=faHit;faHit=function(){if(RCE.on)return;return _f.apply(this,arguments);};}
/* ---------- 描く ---------- */
// 見ている車両の場所へ、描く間だけ VEH を移す
function rcView(f){const o=RCE.on&&RCE.see;if(!o||o===RCE.me)return f();const V=VEH,s=[V.x,V.y,V.z,V.h,V.v,V.pitch,V.roll,V.om,V.tip];RCE.vw=o;V.x=o.x;V.y=o.y;V.z=o.z;V.h=o.front*FRONT>0?o.h:o.h+Math.PI;V.v=o.v;V.pitch=o.pt;V.roll=o.rl;V.om=0;V.tip=null;try{return f();}finally{RCE.vw=null;[V.x,V.y,V.z,V.h,V.v,V.pitch,V.roll,V.om,V.tip]=s;}}
// 見ている車両とカメラの間をふさぐ車両は、その間だけ描かない（移動要塞の中にカメラが入ると、何も見えなくなるため）
function rcBlock(U,W){const p=M4.pt?M4.pt(W,[U.x,U.y,U.z]):[0,1,2].map(i=>W[i]*U.x+W[4+i]*U.y+W[8+i]*U.z+W[12+i]),c=Math.cos(U.h),s=Math.sin(U.h),ax=W[0]*c+W[8]*s,az=W[2]*c+W[10]*s,H=(U.H||4)+.8;for(let i=0;i<=14;i++){const k=i/14*.86,x=eye[0]+(cam.tx-eye[0])*k-p[0],y=eye[1]+(cam.ty-eye[1])*k-p[1],z=eye[2]+(cam.tz-eye[2])*k-p[2];if(y<H&&Math.abs(x*ax+z*az)<U.hl+.8&&Math.abs(z*ax-x*az)<U.hw+.8)return true;}return false;}
{const _f=frame;frame=function(){const A=arguments,t=this;return rcView(()=>_f.apply(t,A));};const _c=camTick;camTick=function(){const A=arguments,t=this;return rcView(()=>_c.apply(t,A));};
 const _v=drawVehBody;drawVehBody=function(sky,t,main){if(!RCE.on||CBREC||CB.building)return _v.apply(this,arguments);if(RCE.me&&!RCE.vw)_v.apply(this,arguments);
   const W=worldMatrix(),PV=main?M4.mul(VPm,W):null,sp=cbSprites,o=CB.opp;cbSprites=()=>{};try{for(const U of RCE.U){if(!U.ops||U===RCE.me&&!RCE.vw||!main&&Math.hypot(U.x-VEH.x,U.z-VEH.z)>RCE.shR*1.2||PV&&(!arSee(U,PV)||U!==RCE.vw&&rcBlock(U,W)))continue;CB.opp=U;cbDraw(sky);}}finally{CB.opp=o;cbSprites=sp;}};
 const _s=crShadow;crShadow=function(){if(!RCE.on)return _s.apply(this,arguments);let r=0;const w=RCE.vw||RCE.me;for(const U of RCE.U)if(U!==w){const d=Math.hypot(U.x-VEH.x,U.z-VEH.z)+U.hl;if(d<75)r=Math.max(r,d);}if(!r&&!RCE.vw)return null;RCE.shR=clamp(r+3,w?w.hl+6:12,80);return{c:[0,3,0],q:RCE.shR,k:(ANIMT*20|0)+''};};const _e=crShadowDraw;crShadowDraw=function(){if(!RCE.on)return _e.apply(this,arguments);};}
/* ---------- スタートの線と旗の柱 ---------- */
function rcMesh(){const m=mkMesh(),V=[],P=tcPath(999),n=P.length,s=rcStart(),a=P[(s-2+n)%n],b=P[(s+2)%n],c=P[s],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,F=[(b[0]-a[0])/l,(b[1]-a[1])/l],S=[-F[1],F[0]],hw=TC.crs?TC.crs.w/2:9,W2=(f,q)=>[c[0]+F[0]*f+S[0]*q,c[1]+F[1]*f+S[1]*q];
  const tri=(p,q,r,N,C)=>{for(const v of[p,q,r])V.push(v[0],v[1],v[2],...N,C[0]/255,C[1]/255,C[2]/255,0,0,0);},quad=(p,q,r,t,N,C)=>{tri(p,q,r,N,C);tri(p,r,t,N,C);};
  for(let i=0;i<3;i++)for(let q=-hw;q<hw;q+=1.5){const e=Math.min(hw,q+1.5),g=(f,k)=>{const w=W2(f,k);return[w[0],tcH(w[0],w[1])+.07,w[1]];};quad(g(i*1.5,q),g(i*1.5,e),g(i*1.5+1.5,e),g(i*1.5+1.5,q),[0,1,0],(i+Math.round((q+hw)/1.5))%2?[236,228,210]:[34,30,28]);}
  const box=(f0,q0,y0,f1,q1,y1,C)=>{const p=(f,q,y)=>{const w=W2(f,q);return[w[0],y,w[1]];},N=(f,q)=>[F[0]*f+S[0]*q,0,F[1]*f+S[1]*q];for(const[A,B,D,E,M]of[[[f0,q0],[f0,q1],0,0,N(-1,0)],[[f1,q1],[f1,q0],0,0,N(1,0)],[[f1,q0],[f0,q0],0,0,N(0,-1)],[[f0,q1],[f1,q1],0,0,N(0,1)]])quad(p(A[0],A[1],y0),p(B[0],B[1],y0),p(B[0],B[1],y1),p(A[0],A[1],y1),M,C);quad(p(f0,q0,y1),p(f1,q0,y1),p(f1,q1,y1),p(f0,q1,y1),[0,1,0],C);};
  // 両わきの柱：足もとの土台・柱・市松の旗板。車両の通る上には何も渡さない（背の高い要塞も通るため）
  for(const e of[-1,1]){const q=e*(tcHalf()+2.5),w=W2(2.2,q),y=tcH(w[0],w[1]);box(1.2,q-1,y-1.5,3.2,q+1,y+.6,[118,106,92]);box(1.95,q-.24,y+.6,2.45,q+.24,y+11,[74,66,60]);for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(2.02,q-e*(.3+(j+1)*1),y+6.6+i,2.38,q-e*(.3+j),y+7.6+i,(i+j)%2?[232,222,202]:[36,32,30]);box(1.9,q-e*.3-(e>0?3.1:-.1),y+6.45,2.5,q-e*.3+(e>0?.1:3.1)-0,y+6.6,[74,66,60]);}
  const T=new Float32Array(V);gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);m.tri.count=T.length/STRIDE;return m;}
{const _c=courseDraw;courseDraw=function(WM){_c.apply(this,arguments);if(!TC.on||TC.kind!=='run'||!TC.loc)return;const k=tcKey();if(RCE.mk!==k){if(RCE.mesh)freeMesh(RCE.mesh);RCE.mesh=rcMesh();RCE.mk=k;}drawMesh(RCE.mesh,M4.mul(WM,arWM()),{noLines:1});};}
let rcUi=()=>{};
