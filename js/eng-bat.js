'use strict';
/* ==== エンジンが全部壊れたら電池で戦い、電池が切れたら大破（作者の了承 2027-01-01「お願いします」） ====
   理由：武器へ弾を送る仕組みも腕も電気で動く。現実の戦車も、エンジンが止まったあと、しばらくは電池で砲塔を動かせる。エンジンが壊れた瞬間に大破とすると、大破の9割がエンジンで決まり、装甲や足回りの意味が薄れた
   ・エンジンが全部壊れると、武器と腕は電池の電気で動く。1秒に EBT.use ずつ減る（2×1の蓄電池300で20秒、始動用の150で10秒）。レーザーとレール砲は、その分も減る。ほかの発電機の分は差し引く
   ・戦闘試験では、電池が切れると大破。旅の中では大破にせず、武器と腕だけが止まる（時速3kmほどで、のろのろ走れる）。旅で減るのは、撃つ相手がいる間だけ
   ・蓄電池がない・壊れた車両も、エンジンの始動用の電池（EBT.min）の分だけは戦える
   ・エンジンが初めからない車両、生き物、ハマガニは前のまま。読む順番は js/func-loss.js と js/weapon-kinds.js の後 */
const EBT={on:1,use:15,min:150,v:3,S:new WeakMap()/* 傷みの記録ごとの、始動用の電池の残りと、知らせを出したか */};
const ebSt=D=>{let s=EBT.S.get(D);if(!s)EBT.S.set(D,s={st:EBT.min,at:-1,n:0});return s;};
const ebDead=(V,D)=>{if(!EBT.on||!V||!D||!flOn(V))return false;const E=flK(V).eng;return E.length>0&&E.every(c=>cbBroken(D,c));};
const ebMine=V=>V===CB.me&&!V.car&&!(typeof AR!=='undefined'&&AR.on);
const ebBat=V=>ebMine(V)?batGet():Math.max(0,V.bat||0);
const ebCap=(V,D)=>ebMine(V)?batCap():V.comps.reduce((a,q)=>a+(q.bcap&&!cbBroken(D,q)?q.bcap:0),0)+(V.broom||0);
const ebUse=V=>{const g=ebMine(V)?(P=>powGen(P))(powSum()):V.gen0||0;return Math.max(0,EBT.use-g*.1);};
// 電池で戦える残りの秒。エンジンが生きていれば null
const ebLeft=(V,D)=>{if(!ebDead(V,D))return null;const u=ebUse(V);return u>0?(ebBat(V)+ebSt(D).st)/u:999;};
const ebOut=(V,D)=>{const t=ebLeft(V,D);return t!=null&&t<=.01;};
const ebSec=t=>t>=999?'発電機で動く':`あと${Math.ceil(t)}秒`;
// 電池を減らす
function ebTick(V,D,dt){if(!ebDead(V,D)){if(V.pwE!=null){V.pwr=V.pwE;V.pwE=null;}return;}const s=ebSt(D);let u=ebUse(V)*dt;if(!ebMine(V)&&V.pwE==null){V.pwE=V.pwr;V.pwr=Math.min(0,V.pwr||0);}/* 止まったエンジンは、電池をためない */
  if(!s.n){s.n=1;const t=ebSec(ebLeft(V,D));cbLog(`${ebMine(V)?'自分':V.name}のエンジンが全部止まり、電池で戦う（${t}）`);if(ebMine(V))toast(`エンジンが全部止まりました。武器と腕は電池で動きます（${t}）。`);}
  const b=ebBat(V),q=Math.min(b,u);if(q>0){if(ebMine(V))batSet(b-q);else V.bat=b-q;u-=q;}if(u>0)s.st=Math.max(0,s.st-u);
  if(s.n===1&&ebOut(V,D)){s.n=2;if(ebMine(V)){cbLog('自分の電池が切れ、武器と腕が止まった');toast('電池が切れました。武器と腕は、エンジンを直すまで動きません。'+(flGo(V,D)?'時速3kmほどでなら走れます。':''));}}}
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V)V.gen0=Math.max(0,(STATS.sup||0)-engList().reduce((a,e)=>a+Math.max(0,ENGINES[e.t].gen||0),0));return V;};
 const _w=cbWreck;cbWreck=(V,D)=>_w(V,D)||!!(V&&V.dk&&flAr(V)&&D===V.dmg);
 const _l=cbLife;cbLife=(V,D)=>{const r=_l(V,D);if(!flAr(V)||!ebDead(V,D))return r;const c=ebCap(V,D)+EBT.min;return Math.min(r,clamp((ebBat(V)+ebSt(D).st)/c,0,1));};
 const _t=arTick;arTick=function(dt){for(const U of AR.U)if(!U.cr&&!U.gone&&U.comps&&arLive(U)){ebTick(U,U.dmg,dt);if(ebOut(U,U.dmg)){U.dk=true;cbLog(`${U.name}は電池が切れ、大破しました`);}}return _t.apply(this,arguments);};
 const _h=arHeal;arHeal=function(){const r=_h.apply(this,arguments);for(const U of AR.U)if(!U.cr&&U.comps){U.dk=false;if(U.pwE!=null){U.pwr=U.pwE;U.pwE=null;}U.bat=ebCap(U,U.dmg);}return r;};
 // 旅の中：相手がいる間だけ減り、切れたら撃てない
 const _s=cbShoot;cbShoot=function(V,D,S,yaw,TV,TD,TS,dt){if(V&&D&&!flAr(V)&&ebDead(V,D)){ebSt(D).at=ANIMT;ebTick(V,D,dt);if(ebOut(V,D)){for(const w of V.weaps){w._why='bat';w._wt=ANIMT;}return;}}return _s.apply(this,arguments);};
 const _m=mlStep;mlStep=function(dt){const V=CB.opp&&ML.A.length&&dt>0&&cbMe(),D=V&&CFG.dmg;if(V&&D&&D.c&&ebDead(V,D)){if(ebSt(D).at!==ANIMT)ebTick(V,D,dt);if(ebOut(V,D))return;}return _m.apply(this,arguments);};
 /* 旅の中でエンジンが全部壊れた車両は、燃料切れと同じ速さ（時速 EBT.v）。燃料も使わない（作者の了承 2027-01-01。前は元の15%で、燃料切れより速かった）。戦闘試験では走れない */
 const _v=vehSpeed;vehSpeed=function(x){const v=_v(x),D=CFG.dmg;if(!(v>0)||!D||!D.c||CB.building)return v;const V=cbMe();return V&&ebDead(V,D)?EBT.v*Math.min(1,cbGearF(V,D)):v;};
 const _p=cbSpeedMul;cbSpeedMul=function(V,D){const m=_p(V,D);return m>0&&V&&V!==CB.me&&V.spd>0&&!flAr(V)&&ebDead(V,D)?Math.min(m,EBT.v*MVW/V.spd):m;};
 const _b=mvBurn;mvBurn=function(){const D=CFG.dmg;if(D&&D.c&&ebDead(cbMe(),D))return;return _b.apply(this,arguments);};
 WAT.bat='電池が切れて動かない';}
// 「耐久」の小窓の行
const ebRow=(V,D)=>{const t=ebLeft(V,D);return t==null?[]:[['電池',t>=999?1:clamp((ebBat(V)+ebSt(D).st)/(ebCap(V,D)+EBT.min),0,1),t<=.01?'切れた':ebSec(t)]];};
