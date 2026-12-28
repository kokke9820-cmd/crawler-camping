'use strict';
/* ================= ドゥルガルの見回りと護送（2026-12-28） =================
   作者の指示 2026-12-28「街の役割は周辺の警戒とギルドの安全管理で、重装の二脚車両で警戒パトロールをしています」「信用が上がると貨物輸送での護送を依頼できます」。
   形と歩き方は babel-guard.js。ここは動き：見回りの道・立ち止まって見張る・危険な生き物と戦う・頼んだ人の車両に付いていく。
   決まり：
   ・荒野に敵の車両はまだ出ないので、戦う相手は、襲ってくる生き物だけ（巨大な2種類とは戦わない。マチクイは、討伐の仕事を取らないよう、見回りは手を出さず、護送のときだけ撃つ）
   ・二脚車両は壊れない（壊れる・失う仕組みは、敵の設定と一緒に決める）。車両の道をふさがない（近づくと、よける）
   ・弾は、荒野の基地の武器の台と同じやり方（js/base-wall.js の fwWith）で、車両の撃つ仕組みを使う
   ・護送は1台・1つの行き先まで。JOBST.esc＝{to 行き先, pay 払ったお金} に入り、保存される */
const GWT={L:null,S:[],E:null,T:[],tr:null,near:1700,see:150,hold:75,lod:60,t:0};
const GWG=[/* 武器：[名札, 撃つ物（vehicle-late.js の WSTAT）, 付け根, 銃口までの長さ] */['R','w_twin',GWJ.gR,3.8],['L','gatling',GWJ.gL,2.63]];
const gwMk=(P,d,dir,v,k)=>({P,D:gwLen(P),d,dir,v0:v,k,x:0,y:0,z:0,h:0,ph:Math.random(),amp:0,ty:0,el:0,rc:0,v:0,st:GWJ.st,fy:[0,0],md:'walk',t:20+Math.random()*30,cd:[0,0]});
function gwLen(P){const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return D;}
const gwOn=(G,d)=>{const D=G.D,P=G.P;let i=1;while(i<D.length-1&&D[i]<d)i++;const l=D[i]-D[i-1]||1,u=clamp((d-D[i-1])/l,0,1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u];};
// 見回りの道：溝の外を一周・引き込みの道・街道のわき。立ち番は切り通しの両わき
function gwInit(){const H=BBL.c;if(!H)return GWT.L=[];const L=[],loop=[];for(let i=0;i<=120;i++){const a=i/120*6.28318-Math.PI/2;let r=blRL(a)+16;const p=[Math.cos(a)*r,Math.sin(a)*r];loop.push(picW(H,...p));}
  const n=gwLen(loop)[120],A=gwMk(loop,n*.06,1,2.6,'loop'),B=gwMk(loop,n*.56,-1,2.6,'loop');L.push(A,B);
  const W=blWay().filter(p=>p[1]<-395),way=W.map((p,i)=>{const a=W[Math.max(0,i-1)],b=W[Math.min(W.length-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return picW(H,p[0]-z/l*4.6,p[1]+x/l*4.6);});L.push(gwMk(way,gwLen(way)[way.length-1]*.4,1,2.4,'way'));
  // 街道：入口からいちばん近い道の点の前後 約900m。道のわきを歩く
  const J=picW(H,0,-859);let R=null,bi=0,bd=1e9;for(const r of ROADX){const P=r[2];for(let i=0;i*2<P.length;i++){const d=Math.hypot(P[2*i]-J[0],P[2*i+1]-J[1]);if(d<bd){bd=d;R=P;bi=i;}}}
  if(R&&bd<200){const at=i=>[R[2*i],R[2*i+1]],m=R.length/2;let a=bi,b=bi,l=0;while(a>0&&l<900){l+=Math.hypot(at(a)[0]-at(a-1)[0],at(a)[1]-at(a-1)[1]);a--;}l=0;while(b<m-1&&l<900){l+=Math.hypot(at(b)[0]-at(b+1)[0],at(b)[1]-at(b+1)[1]);b++;}
    for(const s of[1,-1]){const Q=[];for(let i=a;i<=b;i++){const u=at(Math.max(a,i-1)),w=at(Math.min(b,i+1)),x=w[0]-u[0],z=w[1]-u[1],k=Math.hypot(x,z)||1,p=at(i);Q.push([p[0]-z/k*11*s,p[1]+x/k*11*s]);}const e=gwLen(Q);L.push(gwMk(Q,e[e.length-1]*(s>0?.3:.72),s,3,'road'));}}
  for(const s of[-1,1]){const p=picW(H,s*(BLZ.CW+7),-404),q=picW(H,s*(BLZ.CW+7),-600),G=gwMk([p,p],0,1,0,'post');G.h0=Math.atan2(q[1]-p[1],q[0]-p[0]);L.push(G);}
  for(const G of L){const p=gwOn(G,G.d);G.x=p[0];G.z=p[1];G.y=groundH(G.x,G.z);const q=gwOn(G,G.d+G.dir*3);G.h=G.k==='post'?G.h0:Math.atan2(q[1]-p[1],q[0]-p[0]);}
  return GWT.L=L;}
/* ---- 戦う ---- */
const gwFoe=(G,esc)=>{let b=null,m=GWT.see;for(const O of HU.L){if(O.dead||O.gone||O.dg>.3||O.K.gi||!O.K.atk||O.mz&&!esc)continue;if(esc&&O.md!=='hunt')continue;/* 護送は、襲ってくる物だけを撃つ */if(babIn(O.x,O.z,-20))continue;const d=Math.hypot(O.x-G.x,O.z-G.z)-O.hl;if(d<m){m=d;b=O;}}return b;};
const GWVH={weaps:[],comps:[],front:1,hl:1,hw:1,wt:40,zones:{}},GWW={};
// 地面に隠れず見えているか（見えないと、弾が手前の土に当たる）
function gwClear(G,O){const y0=G.y+GWJ.eye,y1=O.y+(O.H+O.cl)/2;for(let i=1;i<10;i++){const u=i/10;if(groundH(G.x+(O.x-G.x)*u,G.z+(O.z-G.z)*u)>y0+(y1-y0)*u-.1)return false;}return true;}
function gwFire(G,O,dt){const TS={x:O.x,y:O.y,z:O.z,h:O.h},S={x:G.x,y:G.y,z:G.z,h:G.h},c=cbToW(TS,[0,(O.H+O.cl)/2,0]),dx=c[0]-G.x,dz=c[2]-G.z,dist=Math.hypot(dx,dz)||1,al=cbWrap(G.h-Math.atan2(dz,dx))/* 車体から見た左への角（銃の向きと同じ数え方） */;
  G.ty+=clamp(clamp(cbWrap(-al),-GWJ.arc,GWJ.arc)-G.ty,-1.5*dt,1.5*dt);/* 武器は左右に少ししか振れないので、残りは体ごと向く */const el=clamp(Math.atan2(c[1]-G.y-GWJ.eye,dist),-.7,.5);G.el+=clamp(el-G.el,-1.2*dt,1.2*dt);if(Math.abs(cbWrap(-al-G.ty))>.1||Math.abs(el-G.el)>.1||!(G.see=gwClear(G,O)))return;
  GWG.forEach(([k,t,g,l],i)=>{const W0=WSTAT[t];if(dist>Math.min(W0.r,220)||(G.cd[i]-=dt)>0)return;const w=GWW[k]||(GWW[k]={key:'bw'+k,name:'警備の二脚車両の武器',st:W0,sk:1,base:[1,0,0],rotId:null,reach:l,arc:Math.PI,pos:g.slice(),fw:1}),W_=cbW(w);G.cd[i]=1/W_.f*(.85+.3*Math.random());
    const a=-G.ty;w.pos=[g[0],g[1]+Math.sin(G.el)*l,g[2]];if(i===0)G.rc=1;
    fwWith(O,()=>{const q=CB.shots;CB.shots=[];try{cbFireShot(w,W_,GWVH,S,a,O,TS,true,0,dist,false);GWT.S.push(...CB.shots);}finally{CB.shots=q;}});O.nr=1;/* 車両の攻撃ではないので、怒りの相手にしない */if(GWT.S.length>160)GWT.S.splice(0,GWT.S.length-160);});}
function gwShots(dt){if(GWT.S.length)GWT.S=GWT.S.filter(s=>{let r=false;if(HU.L.includes(s.to)&&!s.to.dead)fwWith(s.to,()=>{r=cbShotStep(s,dt);s.to.nr=1;});return r;});}
/* ---- 動く ---- G を、向き th・速さ tv へ */
function gwMove(G,th,tv,dt,turn){const dh=clamp(cbWrap(th-G.h),-turn*dt,turn*dt);G.h=cbWrap(G.h+dh);if(Math.abs(cbWrap(th-G.h))>.9)tv*=.25;G.v+=clamp(tv-G.v,-8*dt,(G.k==='esc'?6.5:3.5)*dt);const px=G.x,pz=G.z;G.x+=Math.cos(G.h)*G.v*dt;G.z+=Math.sin(G.h)*G.v*dt;
  // 車両とぶつかったら、よける
  const q=cbToL(cbMeS(),[G.x,0,G.z]),[hw,hl]=(()=>{const h=vehHalf();return[Math.min(...h),Math.max(...h)];})(),ex=Math.max(0,Math.abs(q[0])-L/2-.4),ez=Math.max(0,Math.abs(q[2])-W/2-.4),e=Math.hypot(ex,ez);if(e<2.4&&Math.abs(VEH.y-G.y)<9){const s=(q[2]<0?-1:1)*(2.4-e)*Math.min(1,dt*6)*2,r=cbDirW(cbMeS(),[0,0,s]);G.x+=r[0];G.z+=r[2];}
  G.st=clamp(1.05+G.v*.17,1.1,2.5);const cyc=2*G.st/.58,o=G.ph;G.amp+=clamp((G.v>.15||Math.abs(dh)>.002?1:0)-G.amp,-1.6*dt,1.6*dt);G.ph=(G.ph+(G.v+Math.abs(dh)/Math.max(dt,.001)*1.6)/cyc*dt)%1;
  // 足音と砂ぼこり：足が着いたとき
  const lit=u=>(G.ph+u)%1<(o+u)%1;for(const[u,s]of[[0,1],[.5,-1]])if(G.amp>.6&&lit(u)){const x=G.x+Math.cos(G.h)*G.st-Math.sin(G.h)*s*GWJ.hip[2],z=G.z+Math.sin(G.h)*G.st+Math.cos(G.h)*s*GWJ.hip[2],d=Math.hypot(x-VEH.x,z-VEH.z);if(d<120)for(let i=0;i<3;i++)CB.fx.push({x:x+cbRnd(-.8,.8),y:groundH(x,z)+.2,z:z+cbRnd(-.8,.8),r:.45,gr:1.3,col:[.76,.64,.48],a:.32,life:.9,max:.9,vy:.35});if(d<60)bjSound(.55*(1-d/60));}
  // 高さは、両足の地面。体は低い方の足に合わせ、もう片方は曲げる
  const g=s=>{const[a]=gdLeg(G,s);return groundH(G.x+Math.cos(G.h)*a-Math.sin(G.h)*s*GWJ.hip[2],G.z+Math.sin(G.h)*a+Math.cos(G.h)*s*GWJ.hip[2]);},a=g(1),b=g(-1),m=Math.min(a,b)+Math.min(.5,Math.abs(a-b)*.35);G.y+=(m-G.y)*Math.min(1,dt*9);for(const[i,v]of[[0,a],[1,b]])G.fy[i]+=(clamp(v-G.y,-.7,1.2)-G.fy[i])*Math.min(1,dt*14);
  G.lean=clamp(-G.v*.006,-.1,0);G.rc=Math.max(0,G.rc-dt*7);}
function gwWalk(G,dt){const F=gwFoe(G,false),end=G.D[G.D.length-1],p=gwOn(G,G.d);
  if(F){const d=Math.hypot(F.x-G.x,F.z-G.z),th=Math.atan2(F.z-G.z,F.x-G.x),far=Math.hypot(p[0]-G.x,p[1]-G.z)>45;gwMove(G,th,G.v0&&d>(G.see===false?18:GWT.hold)&&!far?G.v0*1.8:0,dt,1);gwFire(G,F,dt);G.md='look';G.t=5;return;}
  G.t-=dt;
  if(G.k==='post'){const e=Math.hypot(p[0]-G.x,p[1]-G.z),back=e>1.5;gwMove(G,back?Math.atan2(p[1]-G.z,p[0]-G.x):G.h0,back?1.6:0,dt,.8);G.ty+=(Math.sin(ANIMT*.16+p[0])*.42-G.ty)*Math.min(1,dt*.8);G.el+=(0-G.el)*Math.min(1,dt);return;}
  if(G.md==='look'){const u=clamp(G.t/7,0,1);if(G.lh==null)G.lh=G.h;gwMove(G,G.lh-Math.sin((1-u)*6.283)*.5/* 足踏みして、体ごと見回す */,0,dt,.45);G.ty+=(Math.sin((1-u)*6.283)*GWJ.arc-G.ty)*Math.min(1,dt*1.6);G.el+=(0-G.el)*Math.min(1,dt);if(G.t<=0){G.md='walk';G.lh=null;G.t=30+Math.random()*40;}return;}
  if(G.t<=0){G.md='look';G.t=7;}
  // 道の少し先を目あてに歩く
  const loop=G.k==='loop',e=Math.hypot(p[0]-G.x,p[1]-G.z);if(e<9)G.d+=G.dir*G.v0*dt*(e<6?1.15:.6);if(loop)G.d=(G.d+end)%end;else if(G.d<=0||G.d>=end){G.d=clamp(G.d,0,end);G.dir*=-1;}
  let a=G.d+G.dir*5;if(loop)a=(a+end)%end;const q=gwOn(G,clamp(a,0,end));gwMove(G,Math.atan2(q[1]-G.z,q[0]-G.x),G.v0,dt,.8);G.ty+=(Math.sin(ANIMT*.22+G.v0*9+G.dir)*.35-G.ty)*Math.min(1,dt);G.el+=(0-G.el)*Math.min(1,dt);}
/* ---- 護送 ---- */
const gwRep=()=>repOf(PX.escort.town),gwCost=to=>{const c=cityByName(to),a=cityByName(PX.escort.town);return c&&a?Math.round((PX.escort.base+PX.escort.km*Math.hypot(c.x-a.x,c.z-a.z)/1000)/10)*10:0;};
// 頼めない理由（頼めるなら ''）
function gwWhy(j){const P=PX.escort;if(!j||j.type!=='deliver')return'荷物の運送だけに付けられます';if(JOBST.esc)return JOBST.esc.to===j.to?'頼んであります':'護送は、一度に1つの行き先までです';if(gwRep()<P.rep)return`信用${P.rep}から`;if(CR<gwCost(j.to))return'お金が足りません';return'';}
// 掲示板の「受けている依頼」に足すボタン。頼めるのはドゥルガルだけ。付いている依頼には、どの街でも「護送つき」と出す
function gwBtn(j,c){if(j.type!=='deliver')return'';if(JOBST.esc&&JOBST.esc.to===j.to)return'<span style="color:#8fe08a">護送つき</span> ';if(c.name!==PX.escort.town)return'';const w=gwWhy(j);return`<button data-esc="${JOBST.active.indexOf(j)}" ${w?'disabled':''} style="padding:3px 8px">護送を頼む ${gwCost(j.to)}Cr</button>${w?`<span class="note">${w}</span> `:''}`;}
{const r0=renderJobs;renderJobs=function(body,foot,c){r0(body,foot,c);body.querySelectorAll('[data-quit]').forEach(b=>{const j=JOBST.active[+b.dataset.quit],h=j&&gwBtn(j,c);if(h)b.insertAdjacentHTML('beforebegin',h);});
  body.querySelectorAll('[data-esc]').forEach(b=>b.onclick=()=>{const j=JOBST.active[+b.dataset.esc];if(gwAsk(j))toast(`護送を頼みました：${j.to}まで。街を出ると、二脚車両が付いてきます`);renderCity();});};}
function gwAsk(j){if(gwWhy(j))return false;const v=gwCost(j.to);CR-=v;saveCr();JOBST.esc={to:j.to,pay:v};saveJobs();GWT.E=null;return true;}
function gwEnd(s){if(!JOBST.esc)return;JOBST.esc=null;GWT.E=null;GWT.T=[];saveJobs();if(s)toast(s);}
// 荷を届けるか、やめるまで
function gwJob(){const e=JOBST.esc;if(e&&!JOBST.active.some(j=>j.type==='deliver'&&j.to===e.to))gwEnd(`${e.to}までの護送が終わりました。二脚車両は${PX.escort.town}へ帰ります`);}
function gwPut(){const[fx,fz]=fwdW(),G=GWT.E=gwMk([[0,0],[0,0]],0,1,0,'esc');let b=null;for(const[a,s]of[[-16,9],[-16,-9],[-20,0],[0,13],[0,-13],[-28,0]]){const x=VEH.x+fx*a-fz*s,z=VEH.z+fz*a+fx*s;if(Math.abs(groundH(x,z)-VEH.y)<4&&!hitRock(x,z,VEH.h)&&!chkWater(x,z)){b=[x,z];break;}}b=b||[VEH.x-fx*20,VEH.z-fz*20];G.x=b[0];G.z=b[1];G.y=groundH(...b);G.h=Math.atan2(fz,fx);GWT.T=[b.slice()];return G;}
function gwEsc(dt){if(!JOBST.esc){GWT.E=null;return;}const T=GWT.T,t=T[T.length-1];let G=GWT.E;const d=G?Math.hypot(G.x-VEH.x,G.z-VEH.z):1e9;if(!G||d>330)G=gwPut();/* 街から出た・救助で運ばれた・遠くに離れたときは、そばに出直す */
  if(!t||Math.hypot(VEH.x-t[0],VEH.z-t[1])>4){T.push([VEH.x,VEH.z]);if(T.length>110)T.shift();}
  const F=gwFoe(G,true),sp=Math.abs(VEH.v||0),dv=Math.hypot(G.x-VEH.x,G.z-VEH.z),gap=L/2+11;
  if(F&&dv<60&&sp<9){const e=Math.hypot(F.x-G.x,F.z-G.z);gwMove(G,Math.atan2(F.z-G.z,F.x-G.x),e>55?4:0,dt,1.3);gwFire(G,F,dt);return;}
  // 車両の通った跡をたどる。広い所では、そのままだと後ろに付く
  while(T.length>1&&Math.hypot(T[0][0]-G.x,T[0][1]-G.z)<5)T.shift();let i=0,m=1e9;for(let k=0;k<T.length;k++){const e=Math.hypot(T[k][0]-G.x,T[k][1]-G.z);if(e<m){m=e;i=k;}}if(m<9&&i>0)T.splice(0,i);
  const q=T[Math.min(1,T.length-1)]||[VEH.x,VEH.z],tv=dv>gap?Math.min(Math.max(26,sp+6),sp+(dv-gap)*.6+.6):0;gwMove(G,tv>.2?Math.atan2(q[1]-G.z,q[0]-G.x):G.h,tv,dt,2);
  if(F)gwFire(G,F,dt);else{G.ty+=(Math.sin(ANIMT*.3)*(sp<1?.42:.2)-G.ty)*Math.min(1,dt);G.el+=(0-G.el)*Math.min(1,dt);}}
/* ---- 1コマ ---- */
const gwLive=()=>DRIVE.on&&!TC.on&&!CITYUI.open;
function gwTick(dt){if(!BBL.c||!gwLive())return;dt=Math.min(.05,dt);const c=BBL.c,near=Math.hypot(VEH.x-c.x,VEH.z-c.z)<GWT.near;if(near){for(const G of GWT.L||gwInit())if(Math.hypot(G.x-VEH.x,G.z-VEH.z)<900)gwWalk(G,dt);else if(G.k!=='post'){/* 遠い物は、道の上を進めるだけ */const e=G.D[G.D.length-1];G.d+=G.dir*G.v0*dt;if(G.k==='loop')G.d=(G.d+e)%e;else if(G.d<=0||G.d>=e){G.d=clamp(G.d,0,e);G.dir*=-1;}const p=gwOn(G,G.d);G.x=p[0];G.z=p[1];G.y=groundH(...p);}}
  if((GWT.t-=dt)<=0){GWT.t=1;if(JOBST.esc)gwJob();}if(!(typeof TOUR!=='undefined'&&TOUR.on))gwEsc(dt);gwShots(dt);}
const gwAll=()=>(GWT.L&&Math.hypot(VEH.x-BBL.c.x,VEH.z-BBL.c.z)<GWT.near?GWT.L:[]).concat(GWT.E||[]);
{const s0=cbStep;cbStep=function(dt){gwTick(dt);return s0.apply(this,arguments);};}
/* ---- 描く ---- 近くは細かい形、遠くは軽い形 */
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(!main||CBREC||!DRIVE.on||TC.on||!BBL.c)return;const A=gwAll();if(!A.length)return;const WM=worldMatrix();setMainCommon(sky);useMain(sky.light,true);const g0=GHOSTA;GHOSTA=1;for(const G of A){const d=Math.hypot(G.x-VEH.x,G.z-VEH.z);if(d<1100)gdDraw(G,WM,d<GWT.lod?null:{noLines:1},d<GWT.lod?0:1);}GHOSTA=g0;};
 const _c=cbSprites;cbSprites=function(WM,SH,FX){if(!SH&&GWT.S.length&&DRIVE.on)return _c.call(this,WM,CB.shots.concat(GWT.S),FX);return _c.apply(this,arguments);};}
// 影：いちばん近い1台を、車両の影の絵に入れる（js/creature.js の決まりと同じ）
{const s0=crShadow,d0=crShadowDraw,near=()=>{let b=null,m=70;for(const G of gwAll()){const d=Math.hypot(G.x-VEH.x,G.z-VEH.z);if(d<m){m=d;b=G;}}return b;};
 crShadow=function(){const r=s0();GWT.sh=null;if(r||!DRIVE.on||TC.on||!BBL.c)return r;const G=near();if(!G)return null;const l=cbToL(cbMeS(),[G.x,G.y,G.z]),d=Math.hypot(l[0],l[2]);GWT.sh=G;return{c:[l[0]/2,FY/2+2+l[1]/2,l[2]/2],q:d/2+9,k:['bw',l[0]*4|0,l[2]*4|0,G.h*20|0,G.ph*12|0,G.ty*12|0].join('/')};};
 crShadowDraw=function(sky){if(!GWT.sh)return d0(sky);useMain(sky.light,false);gdDraw(GWT.sh,worldMatrix(),{noLines:1},1);};}
