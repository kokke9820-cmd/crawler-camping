'use strict';
/* ================= ドゥルガルの見回りと護送（2026-12-28） =================
   作者の指示 2026-12-28「街の役割は周辺の警戒とギルドの安全管理で、重装の二脚車両で警戒パトロールをしています」「信用が上がると貨物輸送での護送を依頼できます」。
   形と歩き方は babel-guard.js。ここは動き：見回りの道・立ち止まって見張る・危険な生き物と戦う・頼んだ人の車両に付いていく。
   決まり：
   ・荒野に敵の車両はまだ出ないので、戦う相手は、襲ってくる生き物だけ（巨大な2種類とは戦わない。マチクイは、討伐の仕事を取らないよう、見回りは手を出さず、護送のときだけ撃つ）
   ・二脚車両は壊れない（壊れる・失う仕組みは、敵の設定と一緒に決める）。車両の道をふさがない（近づくと、よける）
   ・弾は、荒野の基地の武器の台と同じやり方（js/base-wall.js の fwWith）で、車両の撃つ仕組みを使う
   ・護送は1つの行き先まで。JOBST.esc＝{to 行き先, pay 払ったお金} に入り、保存される
   ・護衛は、哨戒戦車（右）と軽二脚遊撃戦車（左）の2台（作者の指示 2026-12-28「通常護衛任務では、哨戒戦車と二脚戦車が最高速度の一番低い車両に合わせて並走し、戦闘時は護衛車両のそばを離れずに敵に攻撃をします」）
     最高速度の一番低い車両に合わせる＝護衛の間は、頼んだ人の車両も、護衛の2台の遅い方（GWSP）までしか出さない（spEsc。js/game.js の spTop が読む） */
const GWT={L:null,S:[],E:[],T:[],tr:null,near:1700,see:150,hold:75,lod:60,t:0};
// 護衛の2台が出せる速さ（時速km。道・固い地面・岩・砂・泥の順）。作者の機体2台を車両として走らせたときの値の、遅い方
const GWSP=[73,72,63,60,50];
const gwMk=(P,d,dir,v,k,J)=>({J:J||GWJ,P,D:gwLen(P),d,dir,v0:v,k,x:0,y:0,z:0,h:0,ph:Math.random(),amp:0,ty:0,el:0,rc:0,v:0,vx:0,vz:0,yw:[0,0],cl:[0,0],cc:0,st:(J||GWJ).st,fy:[0,0],md:'walk',t:20+Math.random()*30,cd:[0,0]});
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
function gwClear(G,O){const y0=G.y+G.J.eye,y1=O.y+(O.H+O.cl)/2;for(let i=1;i<10;i++){const u=i/10;if(groundH(G.x+(O.x-G.x)*u,G.z+(O.z-G.z)*u)>y0+(y1-y0)*u-.1)return false;}return true;}
function gwFire(G,O,dt){const J=G.J,TS={x:O.x,y:O.y,z:O.z,h:O.h},S={x:G.x,y:G.y,z:G.z,h:G.h},c=cbToW(TS,[0,(O.H+O.cl)/2,0]),dx=c[0]-G.x,dz=c[2]-G.z,dist=Math.hypot(dx,dz)||1,to=cbWrap(Math.atan2(dz,dx)-G.h)/* 体から見た右への角 */,el=clamp(Math.atan2(c[1]-G.y-J.eye,dist),-.7,.5),one=J.arc<3;
  if(one)G.ty+=clamp(clamp(to,-J.arc,J.arc)-G.ty,-1.5*dt,1.5*dt);/* 哨戒戦車の武器は左右に少ししか振れないので、残りは体ごと向く */else J.guns.forEach((g,i)=>{G.yw[i]=cbWrap(G.yw[i]+clamp(cbWrap(to-g[3]-G.yw[i]),-2.2*dt,2.2*dt));});/* 遊撃戦車の砲塔は、走る向きと関係なく回る */
  G.el+=clamp(el-G.el,-1.2*dt,1.2*dt);if(Math.abs(el-G.el)>.1)return;if((G.sc=(G.sc||0)-dt)<=0){G.sc=.15;G.see=gwClear(G,O);}if(!G.see)return;
  J.guns.forEach(([k,t,l,d0],i)=>{const W0=WSTAT[t],yw=gdYaw(G,i),g=J[k];if(Math.abs(cbWrap(to-d0-yw))>.1||dist>Math.min(W0.r,220)||(G.cd[i]-=dt)>0)return;const w=GWW[k]||(GWW[k]={key:'bw'+k,name:'警備の二脚車両の武器',st:W0,sk:1,base:[d0?-1:1,0,0],rotId:null,reach:l,arc:Math.PI,pos:g.slice(),fw:1}),W_=cbW(w);G.cd[i]=1/W_.f*(.85+.3*Math.random());
    w.pos=[g[0],g[1]+(one?Math.sin(G.el)*l:.35),g[2]];if(i===0)G.rc=1;
    fwWith(O,()=>{const q=CB.shots;CB.shots=[];try{cbFireShot(w,W_,GWVH,S,-yw,O,TS,true,0,dist,false);GWT.S.push(...CB.shots);}finally{CB.shots=q;}});O.nr=1;/* 車両の攻撃ではないので、怒りの相手にしない */if(GWT.S.length>160)GWT.S.splice(0,GWT.S.length-160);});}
// 遊撃戦車の爪：相手の方から届く所まで来たときだけ、左右かわるがわる振り下ろす（自分からは追いかけない）
function gwClaw(G,O,dt){if(!G.J.C)return;G.cc-=dt;const s=G.cs||0,q=O&&cbToL({x:O.x,y:O.y,z:O.z,h:O.h},[G.x,G.y+1.8,G.z]),d=q?Math.hypot(Math.max(0,Math.abs(q[0])-O.hl),Math.max(0,Math.abs(q[2])-O.hw)):99,al=O?Math.abs(cbWrap(Math.atan2(O.z-G.z,O.x-G.x)-G.h)):9;
  if(G.cc<=0&&d<4.6&&al<1.1){G.cs=1-s;G.cc=.95;G.hit=0;}const t=.95-G.cc,on=G.cc>0;for(const i of[0,1]){const w=on&&i===(G.cs||0)?(t<.3?.95*t/.3:t<.45?.95-1.15*(t-.3)/.15:-.2*(1-(t-.45)/.5)):0;G.cl[i]+=(w-G.cl[i])*Math.min(1,dt*24);}
  if(!on||G.hit||t<.42)return;G.hit=1;if(d>5.4||al>1.3)return;const OS={x:O.x,y:O.y,z:O.z,h:O.h},H=O.H||4,ax=Math.abs(q[0])/O.hl>Math.abs(q[2])/O.hw?0:2,pl=[clamp(q[0],-O.hl,O.hl),clamp(q[1],.3,H),clamp(q[2],-O.hw,O.hw)],dl=[0,0,0],g=Math.sign(q[ax])||1;pl[ax]=g*(ax?O.hw:O.hl);dl[ax]=-g;const P=cbToW(OS,pl);
  fwWith(O,()=>cbResolve({w:{name:'大きな爪'},W:{k:'claw',d:MLK.talon.d,p:MLK.talon.p},mine:true,from:GWVH,to:O},{pl,ax,dl,p:P,TS:OS}));O.nr=1;if(!GF.on())for(let i=0;i<6;i++)CB.fx.push({x:P[0]+cbRnd(-.5,.5),y:P[1]+cbRnd(-.4,.5),z:P[2]+cbRnd(-.5,.5),r:.1,gr:.3,col:[1,.8,.4],a:1,life:.3,max:.3,vy:cbRnd(-1,3),add:1});}
// 相手がいないとき：武器をゆっくり振って見張る（k＝振れ幅）
function gwIdle(G,dt,k,f){const a=Math.sin(ANIMT*f+G.v0*9+G.dir),e=Math.min(1,dt);if(G.J.arc<3)G.ty+=(a*k-G.ty)*e;else G.yw=G.yw.map((y,i)=>cbWrap(y-cbWrap(y-a*(i?-1:1)*k*1.6)*e));G.el+=(0-G.el)*e;gwClaw(G,null,dt);}
function gwShots(dt){if(GWT.S.length)GWT.S=GWT.S.filter(s=>{let r=false;if(HU.L.includes(s.to)&&!s.to.dead)fwWith(s.to,()=>{r=cbShotStep(s,dt);s.to.nr=1;});return r;});}
/* ---- 動く ---- G を、向き th・速さ tv へ */
function gwMove(G,th,tv,dt,turn){const dh=clamp(cbWrap(th-G.h),-turn*dt,turn*dt);G.h=cbWrap(G.h+dh);if(Math.abs(cbWrap(th-G.h))>.9)tv*=.25;G.v+=clamp(tv-G.v,-8*dt,3.5*dt);G.x+=Math.cos(G.h)*G.v*dt;G.z+=Math.sin(G.h)*G.v*dt;gwDodge(G,dt);gwFeet(G,dt,G.v,0,dh);}
// 車両とぶつかったら、よける
function gwDodge(G,dt){const q=cbToL(cbMeS(),[G.x,0,G.z]),bx=L/2+.4,bz=W/2+.4,m=G.k==='esc'?G.J.hip[2]+1.6:2.4,dx=q[0]-clamp(q[0],-bx,bx),dz=q[2]-clamp(q[2],-bz,bz),e=Math.hypot(dx,dz);if(e>=m||Math.abs(VEH.y-G.y)>9)return;const k=(m-e)*Math.min(1,dt*6)*2,r=cbDirW(cbMeS(),e<.05?[0,0,q[2]<0?-k:k]:[dx/e*k,0,dz/e*k]);G.x+=r[0];G.z+=r[2];}
// 足の運び：v 速さ・dr 進む向き（体から見た右への角）・dh 体の回った角。速いときは、足の回る速さに上限を付けて大またで走る
function gwFeet(G,dt,v,dr,dh){const J=G.J,e=Math.min(1,dt*7);G.kf=(G.kf==null?1:G.kf)+(Math.cos(dr)-(G.kf==null?1:G.kf))*e;G.kl=(G.kl||0)+(Math.sin(dr)-(G.kl||0))*e;G.run=(G.run||0)+(clamp((v-5)/12,0,1)-(G.run||0))*Math.min(1,dt*3);
  G.st=clamp((1.05+v*.17)*J.st/1.7,.65*J.st,J.sm*(1+.3*G.run));const cyc=2*G.st/.58,cad=(1.3-.35*G.run)*clamp(Math.sqrt(1.7/J.st),1,1.25),o=G.ph;G.amp+=clamp((v>.15||Math.abs(dh)>.002?1:0)-G.amp,-1.6*dt,1.6*dt);const gv=v+Math.abs(dh)/Math.max(dt,.001)*1.6,gc=legCad(gv/cyc*dt,dt,cad);G.ph=(G.ph+gc)%1;if(dt>1e-4){G.du=Math.min(.58,brDu(2*G.st*G.amp,gc,gv*dt));G.cf=(G.cf||1)+(gc/dt-(G.cf||1))*Math.min(1,dt*6);}
  // 足音と砂ぼこり：足が着いたとき
  const at=s=>{const[a,,,b]=gdLeg(G,s),z=s*J.hip[2]+b;return[G.x+Math.cos(G.h)*a-Math.sin(G.h)*z,G.z+Math.sin(G.h)*a+Math.cos(G.h)*z];},big=J.st/1.7;
  const lit=u=>(G.ph+u)%1<(o+u)%1;for(const[u,s]of[[0,1],[.5,-1]])if(G.amp>.6&&lit(u)){const[x,z]=at(s),d=Math.hypot(x-VEH.x,z-VEH.z);if(d<120)for(let i=0;i<3;i++)CB.fx.push({x:x+cbRnd(-.8,.8),y:groundH(x,z)+.2,z:z+cbRnd(-.8,.8),r:.45*big,gr:1.3,col:[.76,.64,.48],a:.32,life:.9,max:.9,vy:.35});if(d<60)bjSound(.55*big*(1-d/60));}
  // 高さは、両足の地面。体は低い方の足に合わせ、もう片方は曲げる
  const g=s=>groundH(...at(s)),a=g(1),b=g(-1),m=Math.min(a,b)+Math.min(.5,Math.abs(a-b)*.35);G.y+=(m-G.y)*Math.min(1,dt*(9+v*.35));for(const[i,q]of[[0,a],[1,b]])G.fy[i]+=(clamp(q-G.y,-.7*big,1.2*big)-G.fy[i])*Math.min(1,dt*14);
  G.lean=clamp(-v*.006*Math.max(0,Math.cos(dr)),-.13,0);G.rc=Math.max(0,G.rc-dt*7);}
function gwWalk(G,dt){const F=gwFoe(G,false),end=G.D[G.D.length-1],p=gwOn(G,G.d);
  if(F){const d=Math.hypot(F.x-G.x,F.z-G.z),th=Math.atan2(F.z-G.z,F.x-G.x),far=Math.hypot(p[0]-G.x,p[1]-G.z)>45;gwMove(G,th,G.v0&&d>(G.see===false?18:GWT.hold)&&!far?G.v0*1.8:0,dt,1);gwFire(G,F,dt);G.md='look';G.t=5;return;}
  G.t-=dt;
  if(G.k==='post'){const e=Math.hypot(p[0]-G.x,p[1]-G.z),back=e>1.5;gwMove(G,back?Math.atan2(p[1]-G.z,p[0]-G.x):G.h0,back?1.6:0,dt,.8);G.ty+=(Math.sin(ANIMT*.16+p[0])*.42-G.ty)*Math.min(1,dt*.8);G.el+=(0-G.el)*Math.min(1,dt);return;}
  if(G.md==='look'){const u=clamp(G.t/7,0,1);if(G.lh==null)G.lh=G.h;gwMove(G,G.lh-Math.sin((1-u)*6.283)*.5/* 足踏みして、体ごと見回す */,0,dt,.45);G.ty+=(Math.sin((1-u)*6.283)*GWJ.arc-G.ty)*Math.min(1,dt*1.6);G.el+=(0-G.el)*Math.min(1,dt);if(G.t<=0){G.md='walk';G.lh=null;G.t=30+Math.random()*40;}return;}
  if(G.t<=0){G.md='look';G.t=7;}
  // 道の少し先を目あてに歩く
  const loop=G.k==='loop',e=Math.hypot(p[0]-G.x,p[1]-G.z);if(e<9)G.d+=G.dir*G.v0*dt*(e<6?1.15:.6);if(loop)G.d=(G.d+end)%end;else if(G.d<=0||G.d>=end){G.d=clamp(G.d,0,end);G.dir*=-1;}
  let a=G.d+G.dir*5;if(loop)a=(a+end)%end;const q=gwOn(G,clamp(a,0,end));gwMove(G,Math.atan2(q[1]-G.z,q[0]-G.x),G.v0,dt,.8);gwIdle(G,dt,.35,.22);}
/* ---- 護送 ---- */
const gwRep=()=>repOf(PX.escort.town),gwCost=to=>{const c=cityByName(to),a=cityByName(PX.escort.town);return c&&a?Math.round((PX.escort.base+PX.escort.km*Math.hypot(c.x-a.x,c.z-a.z)/1000)*(1-guildOff('guard'))/10)*10:0;};
// 頼めない理由（頼めるなら ''）
function gwWhy(j){const P=PX.escort;if(!j||j.type!=='deliver')return'荷物の運送だけに付けられます';if(JOBST.esc)return JOBST.esc.to===j.to?'頼んであります':'護送は、一度に1つの行き先までです';if(gwRep()<P.rep)return`信用${P.rep}から`;if(CR<gwCost(j.to))return'お金が足りません';return'';}
// 掲示板の「受けている依頼」に足すボタン。頼めるのはドゥルガルだけ。付いている依頼には、どの街でも「護送つき」と出す
function gwBtn(j,c){if(j.type!=='deliver')return'';if(JOBST.esc&&JOBST.esc.to===j.to)return'<span style="color:#8fe08a">護送つき</span> ';if(c.name!==PX.escort.town)return'';const w=gwWhy(j);return`<button data-esc="${JOBST.active.indexOf(j)}" ${w?'disabled':''} style="padding:3px 8px">護送を頼む ${gwCost(j.to)}Cr</button>${w?`<span class="note">${w}</span> `:''}`;}
{const r0=renderJobs;renderJobs=function(body,foot,c){r0(body,foot,c);body.querySelectorAll('[data-quit]').forEach(b=>{const j=JOBST.active[+b.dataset.quit],h=j&&gwBtn(j,c);if(h)b.insertAdjacentHTML('beforebegin',h);});
  body.querySelectorAll('[data-esc]').forEach(b=>b.onclick=()=>{const j=JOBST.active[+b.dataset.esc];if(gwAsk(j))toast(`護送を頼みました：${j.to}まで。街を出ると、哨戒戦車と軽二脚遊撃戦車が並んで走ります。いちばん遅い車両に合わせるので、最高速度は時速${GWSP[0]}kmまでです`);renderCity();});};}
function gwAsk(j){if(gwWhy(j))return false;const v=gwCost(j.to);CR-=v;saveCr();JOBST.esc={to:j.to,pay:v};saveJobs();GWT.E=[];return true;}
function gwEnd(s){if(!JOBST.esc)return;JOBST.esc=null;GWT.E=[];GWT.T=[];saveJobs();if(s)toast(s);}
// 荷を届けるか、やめるまで
function gwJob(){const e=JOBST.esc;if(e&&!JOBST.active.some(j=>j.type==='deliver'&&j.to===e.to))gwEnd(`${e.to}までの護送が終わりました。2台の二脚車両は${PX.escort.town}へ帰ります`);}
// 並ぶ所：車両の右に哨戒戦車、左に遊撃戦車。せまい所・段差・水・岩では、車両の通った跡に1列で付く
let gwOk=(x,z)=>Math.abs(groundH(x,z)-VEH.y)<5&&!hitRock(x,z,VEH.h)&&!chkWater(x,z);
const gwGap=G=>G.J.hip[2]+4.2;
function gwSlot(G){const[hl,hw]=vehHalf(),s=G.sd,c=Math.cos(GWT.h),n=Math.sin(GWT.h),a=2,b=s*(hw+gwGap(G));return[VEH.x+c*a-n*b,VEH.z+n*a+c*b];}
function gwTail(G){const T=GWT.T;let need=vehHalf()[0]+7+(G.sd<0?10:0),x=VEH.x,z=VEH.z;for(let i=T.length-1;i>=0;i--){const l=Math.hypot(T[i][0]-x,T[i][1]-z);if(l>=need&&l>0){const u=need/l;return[x+(T[i][0]-x)*u,z+(T[i][1]-z)*u];}need-=l;[x,z]=T[i];}const[fx,fz]=fwdW();return[x-fx*need,z-fz*need];}
// 車両のまわり a の向き（世界の角）で、車両に触れない所
function gwRound(G,a){const[fx,fz]=fwdW(),[hl,hw]=vehHalf(),q=a-Math.atan2(fz,fx),R=Math.min(hl/Math.max(.05,Math.abs(Math.cos(q))),hw/Math.max(.05,Math.abs(Math.sin(q))))+gwGap(G)+.5;return[VEH.x+Math.cos(a)*R,VEH.z+Math.sin(a)*R];}
function gwPut(){const[fx,fz]=fwdW();GWT.h=Math.atan2(fz,fx);GWT.T=[];GWT.E=[[GWJ,1],[GWL,-1]].map(([J,sd])=>{const G=gwMk([[0,0],[0,0]],0,1,0,'esc',J);G.sd=sd;const p=gwSlot(G),ok=gwOk(...p),q=ok?p:gwTail(G);G.tr=!ok;G.tt=.3;[G.x,G.z]=q;G.y=groundH(...q);G.h=GWT.h;return G;});}
// 護衛の間の最高速度（時速km）。護衛がいないときは制限なし
spEsc=function(){return JOBST.esc&&DRIVE.on&&!TC.on?GWSP[mvSurf(surfAt(VEH.x,VEH.z)).c]*TN.drvV:1e9;};
function gwEsc(dt){if(!JOBST.esc){GWT.E=[];return;}const T=GWT.T;if(GWT.E.length<2||GWT.E.some(G=>Math.hypot(G.x-VEH.x,G.z-VEH.z)>330))gwPut();/* 街から出た・救助で運ばれた・遠くに離れたときは、そばに出直す */
  const t=T[T.length-1];if(!t||Math.hypot(VEH.x-t[0],VEH.z-t[1])>4){T.push([VEH.x,VEH.z]);if(T.length>60)T.shift();}
  const[fx,fz]=fwdW(),h0=GWT.h;GWT.h=cbWrap(GWT.h+clamp(cbWrap(Math.atan2(fz,fx)-GWT.h),-1.8*dt,1.8*dt));GWT.om=cbWrap(GWT.h-h0)/Math.max(dt,.001);for(const G of GWT.E)gwGuard(G,dt,fx,fz);
  const[A,B]=GWT.E,dx=A.x-B.x,dz=A.z-B.z,d=Math.hypot(dx,dz)||.01;if(d<6){const k=(6-d)*Math.min(1,dt*4)/2/d;A.x+=dx*k;A.z+=dz*k;B.x-=dx*k;B.z-=dz*k;}}
function gwGuard(G,dt,fx,fz){const F=gwFoe(G,true),v0=VEH.v||0,sp=Math.abs(v0);let p,vx=fx*v0,vz=fz*v0;
  if((G.tt-=dt)<=0){const ok=gwOk(...gwSlot(G));if(!ok){G.tr=true;G.tt=1.2;}else{G.tr=false;G.tt=.2;}}
  if(F&&sp<9){/* 車両が止まっている・ゆっくりのとき：車両のそばのまま、車両と敵の間に立つ。左右は、近い方へ */const a=Math.atan2(F.z-VEH.z,F.x-VEH.x);if(!GWT.f||GWT.f!==F){GWT.f=F;const u=GWT.E.map(E=>cbWrap(Math.atan2(E.z-VEH.z,E.x-VEH.x)-a)),t=u[0]>=u[1]?1:-1;GWT.E[0].ds=t;GWT.E[1].ds=-t;}
    p=gwRound(G,a+(G.ds||G.sd)*.62);const d=Math.hypot(F.x-G.x,F.z-G.z)||1;if(G.J.C&&Math.hypot(F.x-VEH.x,F.z-VEH.z)<F.hl+vehHalf()[0]+9){const k=(F.hl+3.4)/d;p=[F.x+(G.x-F.x)*k,F.z+(G.z-F.z)*k];/* 車両のすぐそばまで来た敵には、遊撃戦車が爪の届く所まで寄る */}else if(!gwOk(...p))p=G.tr?gwTail(G):gwSlot(G);}
  else{if(GWT.f&&!F)GWT.f=null;p=G.tr?gwTail(G):gwSlot(G);if(!G.tr){/* 曲がるとき、外側は速く・内側はゆっくり */vx-=GWT.om*(p[1]-VEH.z);vz+=GWT.om*(p[0]-VEH.x);}}
  if(sp<9){/* 車両をまたがず、まわりを回って行く */const c=Math.atan2(G.z-VEH.z,G.x-VEH.x),d=cbWrap(Math.atan2(p[1]-VEH.z,p[0]-VEH.x)-c);if(Math.abs(d)>.6)p=gwRound(G,c+Math.sign(d)*.6);}
  let ex=p[0]-G.x,ez=p[1]-G.z;const e=Math.hypot(ex,ez);if(sp<.4&&e<(G.v>.3?.5:1.6)){vx=vz=0;}else{vx+=ex*1.7;vz+=ez*1.7;const m=Math.max(sp*1.4+8,Math.min(26,sp+4+e)),k=Math.hypot(vx,vz);if(k>m){vx*=m/k;vz*=m/k;}}
  const ax=vx-G.vx,az=vz-G.vz,al=Math.hypot(ax,az),am=(sp>9||G.v>9?60+G.v*1.6:16)*dt,k=al>am?am/al:1;G.vx+=ax*k;G.vz+=az*k;G.x+=G.vx*dt;G.z+=G.vz*dt;gwDodge(G,dt);G.v=Math.hypot(G.vx,G.vz);
  // 体の向き：進む向き。戦うときは、遅いほど敵の方へ体を向けたまま横や後ろへ歩く
  const hv=Math.atan2(fz,fx),hm=G.v>.6?Math.atan2(G.vz,G.vx):hv;let w=G.v>.6?(G.v<22&&Math.cos(hm-hv)<-.3?hv:hm):hv;if(F){const th=Math.atan2(F.z-G.z,F.x-G.x),dv=G.v<10?Math.PI:G.J.arc<3?(G.v<40?1:.5):0;w=hm+clamp(cbWrap(th-hm),-dv,dv);}
  const dh=clamp(cbWrap(w-G.h),-2.6*dt,2.6*dt);G.h=cbWrap(G.h+dh);gwFeet(G,dt,G.v,G.v>.3?cbWrap(hm-G.h):0,Math.abs(dh)>.004?dh:0);
  if(F){gwFire(G,F,dt);gwClaw(G,F,dt);}else gwIdle(G,dt,sp<1?.42:.2,.3);}
/* ---- 1コマ ---- */
const gwLive=()=>DRIVE.on&&!TC.on&&!CITYUI.open;
function gwTick(dt){if(!BBL.c||!gwLive())return;dt=Math.min(.05,dt);const c=BBL.c,near=Math.hypot(VEH.x-c.x,VEH.z-c.z)<GWT.near;if(near){for(const G of GWT.L||gwInit())if(Math.hypot(G.x-VEH.x,G.z-VEH.z)<900)gwWalk(G,dt);else if(G.k!=='post'){/* 遠い物は、道の上を進めるだけ */const e=G.D[G.D.length-1];G.d+=G.dir*G.v0*dt;if(G.k==='loop')G.d=(G.d+e)%e;else if(G.d<=0||G.d>=e){G.d=clamp(G.d,0,e);G.dir*=-1;}const p=gwOn(G,G.d);G.x=p[0];G.z=p[1];G.y=groundH(...p);}}
  if((GWT.t-=dt)<=0){GWT.t=1;if(JOBST.esc)gwJob();}if(!(typeof TOUR!=='undefined'&&TOUR.on))gwEsc(dt);gwShots(dt);}
let gwAll=()=>(GWT.L&&Math.hypot(VEH.x-BBL.c.x,VEH.z-BBL.c.z)<GWT.near?GWT.L:[]).concat(GWT.E||[]);
{const s0=cbStep;cbStep=function(dt){gwTick(dt);return s0.apply(this,arguments);};}
/* ---- 描く ---- 近くは細かい形、遠くは軽い形 */
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(!main||CBREC||!DRIVE.on||TC.on||!BBL.c)return;const A=gwAll();if(!A.length)return;const WM=worldMatrix();setMainCommon(sky);useMain(sky.light,true);const g0=GHOSTA;GHOSTA=1;for(const G of A){const d=Math.hypot(G.x-VEH.x,G.z-VEH.z);if(d<1100)gdDraw(G,WM,d<GWT.lod?null:{noLines:1},d<GWT.lod?0:1);}GHOSTA=g0;};
 const _c=cbSprites;cbSprites=function(WM,SH,FX){if(!SH&&GWT.S.length&&DRIVE.on)return _c.call(this,WM,CB.shots.concat(GWT.S),FX);return _c.apply(this,arguments);};}
// 影：すぐそばの2台（護衛）か、いちばん近い1台を、車両の影の絵に入れる（js/creature.js の決まりと同じ）
{const s0=crShadow,d0=crShadowDraw,near=()=>{const A=gwAll().map(G=>[Math.hypot(G.x-VEH.x,G.z-VEH.z),G]).filter(a=>a[0]<70).sort((a,b)=>a[0]-b[0]);return A.filter((a,i)=>!i||i<2&&a[0]<22).map(a=>a[1]);};
 crShadow=function(){const r=s0();GWT.sh=null;if(r||!DRIVE.on||TC.on||!BBL.c)return r;const A=near();if(!A.length)return null;GWT.sh=A;const P=A.map(G=>cbToL(cbMeS(),[G.x,G.y,G.z])),m=i=>{const v=P.map(l=>l[i]).concat(0);return[(Math.max(...v)+Math.min(...v))/2,(Math.max(...v)-Math.min(...v))/2];},x=m(0),y=m(1),z=m(2);return{c:[x[0],FY/2+2+y[0],z[0]],q:Math.hypot(x[1],z[1])+9,k:['bw',...A.map((G,i)=>[P[i][0]*4|0,P[i][2]*4|0,G.h*20|0,G.ph*12|0,G.ty*12|0,G.yw[0]*12|0].join('/'))].join('/')};};
 crShadowDraw=function(sky){if(!GWT.sh)return d0(sky);useMain(sky.light,false);const WM=worldMatrix();for(const G of GWT.sh)gdDraw(G,WM,{noLines:1},1);};}
