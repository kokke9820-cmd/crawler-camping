'use strict';
/* ==== 自動で戦う車両が、撃たれることを警戒して動く（作者の指示 2027-01-02「相手に撃たれることを警戒せず近づいてしまう」） ====
   js/arena-mind.js の場所選び（mndSpot・mndMove）を、次の3つで作り直す。使うのは、そこと同じく、役目がなく、離れて撃つ車両だけ
   ・「その場で撃つ」「下がる」「物かげで待つ」も候補に入れる。前は、遠くにいると、候補が全部、今より近い所になっていた
   ・着いた所だけでなく、そこまで走る間に撃たれる分も数える（これから WRY.H 秒の、与える傷みと受ける傷みを足し比べる）
   ・どこが敵から見えるかの表（wrF）を、場所をますに分けて少しずつ作り続ける。物かげの候補と、4つの戦場で道を選ぶとき（js/arena-path.js の lndWay）に使う
   にらみ合いで終わらないように、相手を傷められない時間が続くほど、受ける傷みを軽く見て、前へ出る。数字は仮
   読む順番は js/turret-aim.js の後（残骸も遮蔽に数える acSee を使うため） */
const WRY={on:1,only:0/* 測るとき、片側だけ新しい動きにする */,H:4/* 何秒先まで数えるか。7秒では、待つ車両が増えて負けやすかった */,loss:1.1/* 受ける傷みの重み */,idle:[10,22,.3]/* 相手を傷められないまま、この秒から重みを下げ始め、この秒で、この割合まで下げる */,cell:14/* 表のます m */,per:600/* 1秒に調べるますの数（片側ごと） */,foe:5/* 表に数える敵の数 */,cov:4/* 物かげの候補の数 */,cr:70/* 物かげを探す遠さ m */,hid:.2/* 見えている割合がこれより小さいますを、物かげと見る */,way:.35/* 道を選ぶとき、敵から丸見えの所を、何割ぶん遠いと数えるか。1以上にすると、遠回りで味方より遅れて着き、負けやすかった（試した結果 2027-01-02） */,still:1.25/* 止まっている間は当たりやすい */,stay:.15,gate:1/* 物かげで待つのは、2台以上から撃たれるとき・3割以上傷んだときだけ */};
const wrOn=U=>WRY.on&&!(WRY.only&&WRY.only!==U.side)&&mndOn(U,'pos');
/* ---------- 敵から見える所の表 ---------- F＝見ている敵の撃つ力の割合 0〜1 */
const wrT=[null,null,null];
const wrHalf=()=>LND.on?[LNDD[LND.k].W,LNDD[LND.k].H]:ARF.tall?[ARF.W,ARF.H]:[ARE.R*1.08,ARE.R*1.08];
const wrBar=()=>LND.on||AMAP.L.length>0||acWk().length>0;
function wrF(side){const k=AR.id+'/'+LND.k+'/'+(ARF.tall?1:0),o=wrT[side],[hx,hz]=wrHalf();if(o&&o.k===k&&AR.t>=o.t0)return o;const c=WRY.cell,nx=Math.ceil(hx*2/c),nz=Math.ceil(hz*2/c);return wrT[side]={k,t0:AR.t,nx,nz,hx,hz,F:new Float32Array(nx*nz).fill(1),i:0,E:[],et:-9,full:false,D:null,dt:-9};}
const wrSeen=(f,u,v)=>{const i=clamp(((u+f.hx)/WRY.cell)|0,0,f.nx-1),j=clamp(((v+f.hz)/WRY.cell)|0,0,f.nz-1);return f.F[j*f.nx+i];};
function wrScan(side,dt){const G=AITT[side];if(!G||!G.L||!G.L.some(U=>U.car&&!U.rnow&&wrOn(U)))return;const f=wrF(side);
  if(AR.t-f.et>.5||AR.t<f.et){f.et=AR.t;f.E=(G.E||[]).filter(q=>q.car&&arLive(q)&&q.guns).map(q=>{const g=mndG(q);return{q,p:g.p,r:g.r};}).sort((a,b)=>b.p-a.p).slice(0,WRY.foe);f.P=f.E.reduce((a,e)=>a+e.p,0)||1;for(const e of f.E){e.c=arC(e.q);e.h=acHm(e.q);}}
  const n=f.nx*f.nz;f.m=Math.min(n,(f.m||0)+WRY.per*dt*(f.full?1:3));for(;f.m>=1;f.m--){const o=f.i,u=(o%f.nx+.5)*WRY.cell-f.hx,v=(((o/f.nx)|0)+.5)*WRY.cell-f.hz;if(++f.i>=n){f.i=0;f.full=true;}
    if(LND.on&&lndCl(u,v)<1.5){f.F[o]=1;continue;}let s=0;for(const e of f.E){if(Math.hypot(e.c[0]-u,e.c[1]-v)<e.r&&acSee(e.c,e.h,[u,v],1.8))s+=e.p;}f.F[o]=s/f.P;}}
// 道を選ぶときの、ますごとの足し分（js/arena-path.js の lndGrid と同じ並び）
function wrWay(U){if(!LND.on||!(WRY.way>0)||!U.car||U.now!=='gun'&&U.now!=='run'&&U.now!=='far'||!wrOn(U))return null;const f=wrF(U.side);if(!f.full)return null;if(f.D&&AR.t-f.dt<1)return f.D;f.dt=AR.t;const c=lndGrid(),s=LNP.S*LNS,N=c.nx*c.nz;if(!f.D||f.D.length!==N)f.D=new Float32Array(N);for(let j=0,o=0;j<c.nz;j++)for(let i=0;i<c.nx;i++,o++)f.D[o]=wrSeen(f,c.T.x0+i*s,c.T.z0+j*s)*WRY.way;return f.D;}
/* ---------- 相手を傷められない時間 ---------- */
function wrIdle(U,T,dt){let n=0;if(T.zones)for(const z of ZK)n+=T.dmg.z[z]||0;if(U.wiT!==T){U.wiT=T;U.win=n;U.wi=Math.min(U.wi||0,WRY.idle[0]);}else if(n>U.win+.5){U.win=n;U.wi=0;}else U.wi=(U.wi||0)+dt;const[a,b,m]=WRY.idle;return 1-(1-m)*clamp(((U.wi||0)-a)/(b-a),0,1);}
/* ---------- 場所を選ぶ ---------- */
function wrSpot(U,T,lam){const S=mndG(U),p=arC(U),t=arC(T),d0=Math.hypot(p[0]-t[0],p[1]-t[1]),a0=Math.atan2(p[1]-t[1],p[0]-t[0]),G=AITT[U.side],E=(G&&G.E||[]).filter(q=>arLive(q)&&arD(q,U)<300),bar=wrBar(),hm=acHm(U),mid=acMid(U),tm=acMid(T),old=U.mp,keep=waKeep(U,T),thp=mndG(T).hp,run=U.now==='run',r1=run?[AITN.run[0]*.6+AITN.run[1]*.4,AITN.run[1]*1.35]:[aiGun()[0]*.4+aiGun()[1]*.6,aiGun()[1]*1.3],
   lo=Math.max(keep,Math.min(r1[0],S.r*.5),T.hl+U.hl+18),hi=Math.max(lo+5,Math.min(r1[1],S.r*.92)),hi2=Math.max(hi,Math.min(S.r*.92,d0*1.25))/* 届くなら、今の遠さのままでも、もっと下がってもよい */,sp=Math.max(6,Math.min(U.spd,AITN.sp[U.now]||17)*.8),f=bar?wrF(U.side):null,leg=aiLeg(U,1)+1;
  const AL=AR.U.filter(q=>q!==U&&q.side===U.side&&arLive(q)),X=AL.filter(q=>q.T===T&&arD(q,T)<220&&q.guns).map(q=>{const c=arC(q);return Math.atan2(c[1]-t[1],c[0]-t[0]);});
  const gain=q=>{let g=mndOut(U,q,T,t,false);if(bar&&g&&!acSee(q,hm-.3,t,tm))g*=.12;return g/thp;};
  // 受ける傷み：見えている分と、全部見えているとした分
  const lose=q=>{let l=0,a=0;for(const e of E){const c=arC(e),de=Math.hypot(c[0]-q[0],c[1]-q[1]);let v=e.car?mndOut(e,c,U,q,true)*(e.T===U?1:MND.oth):0;a+=v;if(v&&bar&&!acSee(c,acHm(e),q,mid))v*=.1;const n=mndNear(e,U,de);l+=v+n;a+=n;}return[l/S.hp,a/S.hp];};
  const g0=gain(p),[l0,f0]=lose(p),C=[];
  const add=(q,an,d,kind)=>{if(arOct(q[0],q[1])[0]>ARE.R*.86||LND.on&&kind!=='stay'&&lndCl(q[0],q[1])<leg)return;const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z),st=kind==='stay',g=st?g0:gain(q),[lq,fq]=st?[l0,f0]:lose(q);
    // 走る間：表で、途中の見えている割合を見る
    let lp=(l0+lq)/2;if(f&&f.full&&!st){let s=0;for(const k of[.25,.5,.75])s+=wrSeen(f,p[0]+x*k,p[1]+z*k);lp=(l0+lq)/8+(f0+fq)/2*s/3*.75;}
    const tt=Math.min(WRY.H,l/sp),k=tt/WRY.H,gv=(g0+g)/2*k+g*(1-k),lv=(lp*k+lq*(1-k)*(st||kind==='cov'?WRY.still:1))*WRY.loss*lam;
    let b=-mndCrowd(p,q,E,lo+U.hl)*MND.room;if(X.length){let m=9;for(const y of X)m=Math.min(m,Math.abs(cbWrap(an-y)));b+=MND.cross*clamp(m/1.2,0,1);}
    for(const o of AL){const c=arC(o),e=Math.hypot(c[0]-q[0],c[1]-q[1])-o.hl-U.hl;if(e<9)b-=(9-e)*.04;}
    const s=Math.sign(cbWrap(an-a0))||U.orbit;if(old&&!st&&s===old.s&&kind!=='cov')b+=MND.keep;if(old&&old.kind===kind&&kind==='cov'&&Math.hypot(q[0]-old.q[0],q[1]-old.q[1])<WRY.cell*1.5)b+=MND.keep;b-=l/700;if(st)b+=WRY.stay;
    if(run&&l>1)b+=MND.lat*Math.abs(x*(t[1]-p[1])-z*(t[0]-p[0]))/(l*Math.max(1,d0));C.push({a:an,d,q,s,g:gv,l:lv,b,kind,see:!bar||acSee(q,hm-.3,t,tm)});};
  for(const a of MND.A)for(const k of MND.D){const d=clamp(d0*k,lo,hi2),an=a0+a*clamp(80/Math.max(40,d),.5,1.3);add([t[0]+Math.cos(an)*d,t[1]+Math.sin(an)*d],an,d,d>d0*1.08?'back':'go');}
  add([p[0]+Math.cos(a0)*35,p[1]+Math.sin(a0)*35],a0,d0+35,'back');if(d0>=lo*.9)add(p,a0,d0,'stay');
  if(f&&f.full&&f0>0&&(!WRY.gate||acHurt(U)>.3||E.filter(e=>e.car&&arD(e,U)<mndG(e).r&&acSee(arC(e),acHm(e),p,mid)).length>1)){const L=[],R=Math.ceil(WRY.cr/WRY.cell),i0=((p[0]+f.hx)/WRY.cell)|0,j0=((p[1]+f.hz)/WRY.cell)|0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=i0+i,c=j0+j;if(a<0||c<0||a>=f.nx||c>=f.nz||f.F[c*f.nx+a]>WRY.hid)continue;const q=[(a+.5)*WRY.cell-f.hx,(c+.5)*WRY.cell-f.hz],l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=Math.hypot(q[0]-t[0],q[1]-t[1]);if(l>WRY.cr||d<lo*.8||LND.on&&lndCl(q[0],q[1])<leg||!LND.on&&AMAP.C.some(o=>aiSd(o,q[0]+TC.loc.x0+ARE.c,q[1]+TC.loc.z0+ARE.c)<leg))continue;L.push([l+Math.max(0,d-hi)*.4,q,d]);}
    L.sort((a,b)=>a[0]-b[0]);for(const[,q,d]of L.slice(0,WRY.cov))add(q,Math.atan2(q[1]-t[1],q[0]-t[0]),d,'cov');}
  if(!C.length)return null;let n=0;for(const c of C)n+=c.g+c.l;n=n/C.length||1e-6;let m=null;for(const c of C){c.v=(c.g-c.l)/n+c.b;if(!m||c.v>m.v)m=c;}return m;}
/* ---------- 動く ---------- */
{const _m=mndMove;mndMove=function(U,T,M,dt){U.wgo=null;if(!wrOn(U))return _m.apply(this,arguments);if(!M||!T||!U.guns||M.nr||M.ram||U.pgo||U.cv||!(U.spd>4)||T.K&&(T.K.gi||T.K.mk))return null;const s=U.now;if(s!=='run'&&s!=='gun')return null;
   const lam=wrIdle(U,T,dt);if((U.mpt=(U.mpt||0)-dt)<=0||U.mpT!==T){U.mpt=MND.dt*(.8+Math.random()*.4);if(U.mpT!==T)U.mp=null;U.mpT=T;U.mp=wrSpot(U,T,lam);if(U.mp&&U.mp.kind!=='stay')U.orbit=U.mp.s>0?-1:1;}
   const P=U.mp;if(!P)return null;const[ux,uz]=aiVec(U,T);
   /* 相手が1秒見えず、選んだ所からも見えないときは、隠れたままにせず、物かげを通る道で撃てる所へ出る（js/arena-path.js）。これがないと、味方だけが戦って負けやすかった */
   if(LND.on&&P.kind!=='cov'&&!P.see&&U.lb>1)return null;
   if(U.ln&&P.kind!=='cov'){/* 射線をあけるために横へ動く間も、前へは出ない */M.mx=-uz*U.ln;M.mz=ux*U.ln;M.face=null;return M;}
   const p=arC(U),x=P.q[0]-p[0],z=P.q[1]-p[1],l=Math.hypot(x,z);
   if(P.kind==='stay'||l<4){if(P.kind!=='stay'&&P.kind!=='cov')U.mpt=Math.min(U.mpt,0);if(P.kind!=='cov'&&fitSmall(U)>.3){/* 小さい車両は、止まらずに横へ動いて弾をよける */M.mx=-uz*U.orbit;M.mz=ux*U.orbit;M.face=null;return M;}
     M.mx=M.mz=0;M.face=aiFace(U,ux,uz);U.wgo=p;return M;}
   M.mx=x/l;M.mz=z/l;M.face=null;if(P.kind==='cov'||P.kind==='back')M.sp=Math.min(U.spd,Math.max(M.sp,24));U.wgo=P.q;return M;};
 const _t=arTick;arTick=function(dt){if(WRY.on&&AR.on&&AR.st==='fight'&&wrBar())for(const s of[1,2])wrScan(s,dt||0);return _t.apply(this,arguments);};}
