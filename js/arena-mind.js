'use strict';
/* ==== 自動で戦う車両の、かしこい判断（作者の指示 2027-01-01「遮蔽を利用したり、当たらない角度から攻撃したり、むやみに突っ込まず安全に戦う、弱点を突く、お互いに協調して行動する、などの高度な行動をさせたい」） ====
   前からの戦い方と役目の上に足す。js/arena-ai.js が決めた動きを、離れて撃つ車両だけ、次の考えで直す
   ・場所：まわりの候補の場所ごとに「そこから与える傷み」と「そこで受ける傷み」を比べ、いちばん得な所へ動く。相手の武器が向かない側・薄い面が見える側・ほかの敵から岩のかげになる所・味方とはさむ側が選ばれる
   ・弱点：武器ごとに、見えている面の中で、抜けて、残りが少なく、弾薬庫や足回りに当たる所をねらう
   ・脅威度：敵ごとの危なさに順位を付け、チャンスのある敵の中では、いちばん危ない敵をねらう（作者の指示 2027-01-01）
   ・協力：倒しやすい相手に味方と一緒に撃ちこむ。味方のそばまで来た敵を先に撃つ。殴る車両は、1台だけ先に飛びこまない
   役目（前衛・後衛など）で立つ場所が決まっている車両と、隠れて撃っている車両の場所は変えない。数字は仮
   読む順番は js/ammo-face.js の後（弾薬庫の当たる所と、aiCover・cbFireShot を使うため） */
const MND={on:1,pos:1,aim:1,foc:1,wait:0,flank:1,turn:.2,dt:.8/* 場所を考え直す間 秒 */,hit:.85/* 弱点をねらう割合（残りは前と同じ所） */,
  A:[.3,-.3,.65,-.65,1.15,-1.15],D:[.78,1,1.25],loss:1/* 受ける傷みを、与える傷みの何倍に数えるか */,blind:.3/* 向けられない武器も、車体を回せば撃てるので、これだけ数える */,oth:.45/* こちらをねらっていない敵が、撃ってくる割合 */,cross:.18/* 味方とはさむ側の足し分 */,keep:.5/* いま向かっている側の足し分 */,lat:.5/* 走りながら撃つ車両が、相手から見て横へ動く足し分（横に動くほど弾が当たりにくい） */,team:.3/* 味方が1台ねらっているごとの足し分 */,stay:1.25,help:1.5,thr:.35/* いちばん危ない敵を1として、これより弱い敵は、わざわざ先にねらわない（0で、強い敵を先にする考えを止める） */,fin:4/* あと何秒の射撃で倒せる敵を、先に片づけるか */,dch:35/* いちばん近い敵より、これだけ奥の強い敵までねらう m */,opn:1,chk:.3/* 撃つ力の、これだけが通ればチャンスと見る */,room:5/* 敵に近づきすぎる所を避ける強さ */,deep:5/* いちばん近い敵より、これだけ遠い相手までは気にせずねらう m */,gap:30/* 殴る車両が、味方より先に出てよい長さ m */,wt:10/* 味方を待つ上限 秒 */};
const mndOn=(U,k)=>MND.on&&MND[k]&&!(MND.only&&MND.only!==U.side);
/* ---------- 数え方 ---------- */
const mndPen=(p,mm)=>p>=mm?1:p>=mm*.6?.35:.06;
// 当たる割合
const mndHit=(W,T,d)=>W.k==='missile'?.75*(1-wkLose(W,d)):W.k==='mortar'?.55:clamp(Math.min(T.hl,(T.H||3)*.5)/(d*W.s*3.2+.01)*.6,.12,.92)*(1-fitDodge(W.k,T,T.v||0))*(.5+.5*cbFarK(d));
// 面の厚さ（平均）と、当たったときの得。壊れた面は半分しか効かない
function mndFace(T,z){const Q=T.zones[z];if(!Q)return[0,0];const D=T.dmg;const mm=Q.ar>0&&cbArL(T,D,z)<=0?(T.an||T.cr?Math.min(Q.mm,Q.base)*DMX.bare:Q.base):Q.base+(Q.mm-Q.base)*Q.cov;return[mm,Q.hp-(D.z[z]||0)>.5?1:.5];}
// 武器の控え（0.5秒ごと）
function mndG(U){const S=U.mg||(U.mg={t:-9});if(AR.t-S.t<.5&&AR.t>=S.t)return S;S.t=AR.t;const L=arGuns(U),sh=L.length?wkShr(L):1;S.L=L.map(w=>({w,W:cbW(w)}));S.r=0;S.p=0;for(const q of S.L){q.p=(wkPow(q.w))/sh;S.p+=q.p;S.r=Math.max(S.r,q.W.r);}S.hp=Math.max(1,ZK.reduce((a,z)=>a+U.zones[z].hp-(U.dmg.z[z]||0),0)-(1-DMW.lim)*ZK.reduce((a,z)=>a+U.zones[z].hp,0));
  const f=z=>mndFace(U,z);S.f={F:f('F'),L:f('L'),R:f('R'),B:f('B')};return S;}
// T を、向き a（T から見た、撃つ側のいる向き）から撃つときに見える面：[面, 割合] を2つまで
function mndSeen(T,a){const t=cbWrap(a-T.h),c=Math.cos(t)*(T.front||1)*T.hw,s=Math.sin(t)*T.hl,A=Math.abs(c),B=Math.abs(s),n=A+B||1;return[[c>0?'F':'B',A/n],[s*(T.front||1)>0?'R':'L',B/n]];}
// その武器が、車体の向きを変えずに、その向きを撃てるか
function mndBear(U,w,dx,dz){const dl=cbDirL(U,[dx,0,dz]);let al=cbWrap(cbAng(dl)-cbAng(w.base));if(w.nrm){const n=cbNorm(dl);if(Math.abs(w.nrm[1])<.97&&v3.dot(n,w.nrm)<-.05)return false;al=Math.atan2(-v3.dot(n,w.zax),v3.dot(n,w.fwd));}return!(w.arc<Math.PI&&Math.abs(al)>w.arc||w.blk&&w.blk[cbBin(cbAng(dl))]);}
// U が P（真ん中から m）にいて T（Q にいる）を撃つときの、1秒の傷み。bear＝武器の向きも見る
function mndOut(U,P,T,Q,bear){const S=mndG(U);if(!S.L.length)return 0;const dx=Q[0]-P[0],dz=Q[1]-P[1],d=Math.hypot(dx,dz),V=T.an||T.cr?null:mndSeen(T,Math.atan2(-dz,-dx)),F=mndG(T).f;let s=0;
  for(const{w,W,p}of S.L){if(d>W.r||W.k==='mortar'&&d<WAX.near)continue;let e=0;if(V&&W.k!=='mortar')for(const[z,k]of V){if(k<.12)continue;e+=k*mndPen(W.p,F[z][0]/Math.max(.35,k))*F[z][1];}else e=.7;s+=p*e*mndHit(W,T,d)*(bear&&!mndBear(U,w,dx,dz)?MND.blind:1);}return s;}
// 生き物・腕のある車両が、近くで与える傷み
const mndNear=(E,T,d)=>{const r=(E.hl||3)+(T.hl||3)+(E.K?16:10);if(d>r+14)return 0;const k=clamp((r+14-d)/14,0,1),p=E.K?(E.K.d||E.K.dm||60)*.3:(E.mel||[]).reduce((a,m)=>a+(cbBroken(E.dmg,m.c)?0:m.d/(m.t+1)),0);return p*k;};
// p から q へ向かう初めの25mで、敵に近づきすぎる度合い（敵1台ごとに、r より内側へ入った割合の2乗を足す）。入り乱れないため
function mndCrowd(p,q,E,r){const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z)||1,m=Math.min(l,25);let s=0;for(const e of E){const c=arC(e),k=clamp(((c[0]-p[0])*x+(c[1]-p[1])*z)/l,0,m),d=Math.hypot(p[0]+x/l*k-c[0],p[1]+z/l*k-c[1])-(e.hl||2);if(d<r)s+=(1-Math.max(0,d)/r)**2;}return s;}
/* ---------- 場所を選ぶ ---------- */
function mndSpot(U,T,M){const S=mndG(U),p=arC(U),t=arC(T),d0=Math.hypot(p[0]-t[0],p[1]-t[1]),a0=Math.atan2(p[1]-t[1],p[0]-t[0]),G=AITT[U.side],E=(G&&G.E||[]).filter(q=>arLive(q)&&arD(q,U)<260),bar=LND.on||AMAP.L.length>0||acWk().length>0,hm=acHm(U),mid=acMid(U),old=U.mp,keep=waKeep(U,T),thp=mndG(T).hp,r1=U.now==='run'?[AITN.run[0]*.6+AITN.run[1]*.4,AITN.run[1]*1.35]:[aiGun()[0]*.4+aiGun()[1]*.6,aiGun()[1]*1.3]/* 近いほど当たるので、下の限りを決めないと、少しずつ詰めて入り乱れる */,lo=Math.max(keep,Math.min(r1[0],S.r*.5),T.hl+U.hl+18),hi=Math.max(lo+5,Math.min(r1[1],S.r*.92));
  const AL=AR.U.filter(q=>q!==U&&q.side===U.side&&arLive(q)),X=AL.filter(q=>q.T===T&&arD(q,T)<220&&q.guns).map(q=>{const c=arC(q);return Math.atan2(c[1]-t[1],c[0]-t[0]);}),C=[];
  let sg=0,sl=0;for(const a of MND.A)for(const k of MND.D){const d=clamp(d0*k,lo,hi),an=a0+a*clamp(80/Math.max(40,d),.5,1.3),q=[t[0]+Math.cos(an)*d,t[1]+Math.sin(an)*d];if(arOct(q[0],q[1])[0]>ARE.R*.86||LND.on&&lndCl(q[0],q[1])<aiLeg(U,1)+1)continue;
      let g=mndOut(U,q,T,t,false);if(bar&&!acSee(q,hm-.3,t,acMid(T)))g*=.12;let l=0;
      for(const e of E){const c=arC(e),de=Math.hypot(c[0]-q[0],c[1]-q[1]);let v=e.car?mndOut(e,c,U,q,true)*(e.T===U?1:MND.oth):0;if(v&&bar&&e!==T&&!acSee(c,acHm(e),q,mid))v*=.1;v+=mndNear(e,U,de);l+=v;}
      let b=-mndCrowd(p,q,E,lo+U.hl)*MND.room;if(X.length){let m=9;for(const x of X)m=Math.min(m,Math.abs(cbWrap(an-x)));b+=MND.cross*clamp(m/1.2,0,1);}
      for(const o of AL){const c=arC(o),e=Math.hypot(c[0]-q[0],c[1]-q[1])-o.hl-U.hl;if(e<9)b-=(9-e)*.04;}
      if(old&&Math.sign(a)===old.s)b+=MND.keep;{const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z)||1;b-=l/700;if(U.now==='run')b+=MND.lat*Math.abs(x*(t[1]-p[1])-z*(t[0]-p[0]))/(l*Math.max(1,d0));}
      g/=thp;l/=S.hp;sg+=g;sl+=l;C.push({a:an,d,s:Math.sign(a),g,l,b});}
  if(!C.length)return null;const n=(sg+sl*MND.loss)/C.length||1e-6;let m=null;for(const c of C){c.v=(c.g-c.l*MND.loss)/n+c.b;if(!m||c.v>m.v)m=c;}return m;}
function mndMove(U,T,M,dt){if(!M||!T||!mndOn(U,'pos')||!U.guns||M.nr||M.ram||U.pgo||U.cv||!(U.spd>4)||T.K&&(T.K.gi||T.K.mk))return null;const s=U.now;if(s!=='run'&&s!=='gun')return null;
  if((U.mpt=(U.mpt||0)-dt)<=0||U.mpT!==T){U.mpt=MND.dt*(.8+Math.random()*.4);if(U.mpT!==T)U.mp=null;U.mpT=T;U.mp=mndSpot(U,T,M);if(U.mp)U.orbit=U.mp.s>0?-1:1;}
  const P=U.mp;if(!P||U.ln)return null;const p=arC(U),t=arC(T),x=t[0]+Math.cos(P.a)*P.d-p[0],z=t[1]+Math.sin(P.a)*P.d-p[1],l=Math.hypot(x,z);if(l<4){U.mpt=0;return null;}
  /* 近い候補へ着く前に次を考えるので、止まらずに動き続ける */M.mx=x/l;M.mz=z/l;M.face=null;return M;}
/* ---------- 殴りに行く道 ---------- まっすぐ詰めずに、相手の武器がいちばん向けにくい側へ回りながら近づく */
function mndFlank(U,T,M,dt){if(!mndOn(U,'flank')||!M||!T||!M.nr||M.ram||U.now!=='mel'||!(U.spd>4)||!T.car||!T.guns)return null;const p=arC(U),t=arC(T),d=Math.hypot(p[0]-t[0],p[1]-t[1]),g=d-T.hl-U.hl;if(g<14||g>110)return null;
  if((U.mft=(U.mft||0)-dt)<=0){U.mft=.5;const a0=Math.atan2(p[1]-t[1],p[0]-t[0]),S=mndG(U);let m=1e9;for(const a of[0,.35,-.35,.7,-.7,1.05,-1.05]){const q=[t[0]+Math.cos(a0+a)*(T.hl+U.hl+18),t[1]+Math.sin(a0+a)*(T.hl+U.hl+18)];if(arOct(q[0],q[1])[0]>ARE.R*.9||LND.on&&lndCl(q[0],q[1])<aiLeg(U,1)+1)continue;const c=mndOut(T,t,U,q,true)/Math.max(1,mndG(T).p)+Math.abs(a)*MND.turn-(U.mfs&&Math.sign(a)===U.mfs?.05:0);if(c<m){m=c;U.mfa=a0+a;U.mfn=Math.sign(a);}}U.mfs=U.mfn;}
  const r=T.hl+U.hl+Math.min(18,g*.6),x=t[0]+Math.cos(U.mfa)*r-p[0],z=t[1]+Math.sin(U.mfa)*r-p[1],l=Math.hypot(x,z);if(l<3)return null;M.mx=x/l;M.mz=z/l;return M;}
/* ---------- 先に飛びこまない ---------- 殴る・近くで撃つ車両は、味方が追いつくまで、同じ速さで進む */
function mndWait(U,T,M,dt){if(!mndOn(U,'wait')||!M||!T||!(M.nr||U.now==='cqc')||U.rnow||M.ram&&U.bk>0)return null;const d=arD(U,T)-T.hl-U.hl;if(d<45){U.mw=MND.wt;return null;}if((U.mw||0)>=MND.wt)return null;
  const A=AR.U.filter(q=>q!==U&&q.side===U.side&&arLive(q)&&q.spd>4&&cbSpeedMul(q,q.dmg)>.3&&!q.rnow);if(!A.length)return null;const E=AITT[U.side]&&AITT[U.side].ec;if(!E)return null;const mine=Math.hypot(U.x-E.x,U.z-E.z),L=A.map(q=>Math.hypot(q.x-E.x,q.z-E.z)).sort((a,b)=>a-b),f=L[(L.length-1)>>1];if(f-mine<MND.gap)return null;
  U.mw=(U.mw||0)+dt;M.sp=Math.min(M.sp,5);return M;}
{const _c=aiCover;aiCover=function(U,T,M,dt){return _c.apply(this,arguments)||mndMove(U,T,M,dt)||mndWait(U,T,M,dt)||mndFlank(U,T,M,dt);};}
/* ---------- 脅威度 ---------- 敵1台が、こちらの車両へ1秒に与えられる傷み（撃つ力×抜ける割合＋近くでの殴る力）。いちばん危ない敵を1として、順位 rk（0が最上位）も付ける。1秒ごと */
const MNT={};
function mndThreat(side){const o=MNT[side];if(o&&AR.t>=o.t&&AR.t-o.t<1&&o.id===AR.id)return o.M;const M=new Map(),W=AR.U.filter(q=>q.side===side&&arLive(q)),L=[];let m=1e-6;
  for(const q of arAll()){if(q.side!==3-side||!arLive(q)||q.gone)continue;let v=0;if(q.car&&W.length){for(const{w,W:G,p}of mndG(q).L){let e=0;for(const u of W){const F=mndG(u).f;for(const z in F)e+=mndPen(G.p,F[z][0])/4;}v+=p*e/W.length;}for(const a of q.mel||[])if(!cbBroken(q.dmg,a.c))v+=a.d/(a.t+1)*.5;if(!(cbSpeedMul(q,q.dmg)>0))v*=.7;/* 動けない敵は、後でもよい */}else if(q.K)v=(q.K.d||q.K.dm||60)*.15;L.push([q,v]);m=Math.max(m,v);}
  L.sort((a,b)=>b[1]-a[1]).forEach(([q,v],i)=>M.set(q,{v:v/m,rk:i}));MNT[side]={t:AR.t,id:AR.id,M};return M;}
/* ---------- ねらう相手 ---------- 役目のない車両だけ。倒すまでの時間が短く、危ない相手を、味方と一緒にねらう */
function mndPick(U,A){if(!mndOn(U,'foc')||!U.car||U.rnow||!U.guns||U.now==='mel'||U.now==='ram')return null;const S=mndG(U),p=arC(U),bar=LND.on||AMAP.L.length>0||acWk().length>0;let b=null,m=0,nr=1e9,cb=null,cm=0,sv=0,bs=0;if(!S.L.length)return null;const TH=mndThreat(U.side),pw=MND.thr>0&&TH.size>1;for(const q of A)if(q.side===3-U.side&&arLive(q)&&!q.gone)nr=Math.min(nr,arD(q,U)-q.hl);
  for(const q of A){if(q.side!==3-U.side||!arLive(q)||q.dg>.5||q.gone||q.K&&!q.K.atk&&!q.K.rage&&!q.K.mk)continue;const c=arC(q),d=Math.hypot(c[0]-p[0],c[1]-p[1]),far=Math.max(0,d-Math.min(S.r*.9,160)),H=mndG(q),k=d>S.r*.9?(S.r*.85)/d:0;
    let v=mndOut(U,k?[c[0]-(c[0]-p[0])*k,c[1]-(c[1]-p[1])*k]:p,q,c,false);const ch=pw&&!far&&v>S.p*MND.chk&&(!bar||acSee(p,acHm(U),c,acMid(q)))&&(!MND.opn||q.T!==U||q.car&&dmLost(q,q.dmg)>.3||AR.U.some(o=>o!==U&&o.side===U.side&&o.T===q&&arLive(o)));/* チャンス：届いて、見えて、十分に抜けて、しかも、よそ見をしている・傷んでいる・味方も撃っている、のどれか */
    v*=(.5+Math.min(1.5,(q.car?H.p:60)/(S.p+1)))/H.hp;v/=(1+far/50)/(1+d/260);if(bar&&d<220&&!acSee(p,acHm(U),c,acMid(q)))v*=.35;
    let n=0;for(const o of AR.U)if(o!==U&&o.side===U.side&&o.T===q&&arLive(o))n++;v*=1+MND.team*Math.min(3,n);if(d-q.hl<32)v*=1.6;if(q.T&&q.T!==U&&q.T.side===U.side&&q.T.guns&&arD(q,q.T)-q.hl<30)v*=MND.help;v/=1+(Math.max(0,d-q.hl-nr-MND.deep)/25)**2;/* 手前の敵をこえて、奥の相手を追わない */if(q===U.T)v*=MND.stay;if(ch&&TH.has(q)&&d-q.hl-nr<MND.dch){const h=TH.get(q).v*(q===U.T?1.15:1);if(h>cm){cm=h;cb=q;}}if(d-q.hl<32||q.car&&H.hp<S.p*MND.fin)sv=1;/* すぐそばの敵と、あと少しで倒せる敵は、強さより先 */if(v>m){m=v;b=q;bs=sv;}sv=0;}
  /* チャンスのある敵の中で、いちばん危ない敵をねらう。こちらの撃つ力に見合う危なさ（MND.thr 以上）の敵だけ */U.mch=cb;return cb&&!bs&&cm>=MND.thr?cb:b;}
{const _p=arPick;arPick=function(O,A){return(O.car&&O.side&&((O.sty||'auto')==='auto'&&aiHug(O)/* すぐ近くの敵は、先に殴る */||mndPick(O,A)))||_p.apply(this,arguments);};}
/* ---------- 弱点をねらう ---------- */
let MNF=null;
// 見えている所の候補から、武器 W で撃つといちばん得な所。戻り値は車両の中の箱 [x0,x1,y0,y1,z0,z1] か 'gear'
function mndWeak(T,W,dl,d){const D=T.dmg,fr=T.front,am=T.am&&T.weaps&&ammoNum(T)?ammoSet(T):null,N=am?ammoNum(T):1,sum=ZK.reduce((a,z)=>a+T.zones[z].hp,0),sp=W.s*d*2+.15,top=T.H*.85,bot=Math.max(T.FY,T.cl),C=[];
  const add=(z,co,B,pl)=>{const Q=T.zones[z];if(!Q||co<.28)return;const[mm]=mndFace(T,z),sl=Q.ar>0&&cbArL(T,D,z)>0?Q.slope*Q.cov:0,left=Q.hp-(D.z[z]||0),eff=mm/Math.max(.3,co)*(1+.3*sl);let v=mndPen(W.p,eff)*(left>.5?1:.5)*fitMul(T,D,z,W.k);const pn=W.p>=eff;
    if(left>.5&&left<W.d*2.5&&(z==='F'||z[0]==='G'))v*=1.2;/* 目と足回りは、あと少しなら先に壊す */if(z[0]==='G'&&left>.5)v*=1.12;
    if(pn&&am&&pl)for(const k in am)if(am[k]&&!(D.am&&D.am[k])&&ammoIn(T,k,z,pl)){const h=ammoBig(T)?(k==='low'&&am[k]===N?.7:AMMO.hurt[k]*am[k]/N+.06):AMMO.hurt.small;v+=ammoP(T,k,W.k,am[k],N)*h*sum/Math.max(1,W.d);}
    const sz=Math.min(B?(B[3]-B[2])/2:T.FY*.4,2.5);v*=.35+.65*clamp(sz/sp,0,1);C.push([v,B||'gear']);};
  const f=dl[0]<0?1:-1/* 当たる端 x の向き */,zf=f*fr>0?'F':'B',cx=Math.abs(dl[0]),cz=Math.abs(dl[2]),r=dl[2]<0?1:-1,zs=cbSide(r,fr),hl=T.hl,hw=T.hw,my=(bot+top)/2;
  add(zf,cx,[f*hl*.97,f*hl*.97,bot,top,-hw*.5,hw*.5],[f*hl,my,0]);
  const sd=(a,b,y0,y1,pl)=>add(zs,cz,[a*hl,b*hl,y0,y1,r*hw*.97,r*hw*.97],[pl*hl,(y0+y1)/2,r*hw]);
  sd(-.55,.55,bot,top,0);if(am){sd(-fr*.92,-fr*.45,bot,top,-fr*.7);if(am.low)sd(-.45,.45,bot,(bot+T.H)/2-.1,0);if(am.mid&&T.am.fl.length){const y=T.am.fl[0];sd(-.5,.5,y-.5,y+.5,0);}}
  if(T.FY>.7)add('G'+zs,cz,null,[0,T.FY*.5,r*hw]);
  let b=null;for(const c of C)if(!b||c[0]>b[0])b=c;return b&&b[1];}
{const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine,bonus,dist,off){const o=MNF;MNF=AR.on&&V.car&&V.side&&mndOn(V,'aim')&&W_.k!=='mortar'&&W_.k!=='missile'&&!(TV.K&&(TV.K.gi||TV.K.mk||TV.K.deep))?{V,W:W_,S,TS,dist}:null;try{return _f.apply(this,arguments);}finally{MNF=o;}};
 const _a=cbAimPt;cbAimPt=function(TV,TD,md){const q=MNF;if(!q||WAI.hi||Math.random()>MND.hit)return _a.apply(this,arguments);if(TV.an||TV.cr||!TV.zones||!TV.weaps)return _a.apply(this,arguments);
   const k=q.W.k+Math.round(q.W.p/10)+(q.W.d|0),M=q.V.mw_||(q.V.mw_=new Map());let c=M.get(k);if(!c||c.T!==TV||AR.t-c.t>.4||AR.t<c.t){const l=Math.hypot(TV.x-q.S.x,TV.z-q.S.z)||1,dl=cbDirL(q.TS,[(TV.x-q.S.x)/l,0,(TV.z-q.S.z)/l]);c={T:TV,t:AR.t,b:mndWeak(TV,q.W,dl,q.dist)};M.set(k,c);}
   const B=c.b;if(!B)return _a.apply(this,arguments);if(B==='gear')return _a(TV,TD,'gear');return[cbRnd(B[0],B[1]),cbRnd(B[2],B[3]),cbRnd(B[4],B[5])];};}
