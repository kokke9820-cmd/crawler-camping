'use strict';
/* ==== すぐ横の地面に落ちた弾の爆風（作者の了承 2027-01-01） ====
   理由：前は、砲弾・迫撃砲弾・ミサイルが相手の足もとに落ちても、傷みが0だった
   ・地面に落ちた所から車体までの近さで決まる。届く広さは弾の威力の平方根で広がり（NBL.r・3〜9m）、ふちで0になる。強さは、すぐ横でも直に当たったときの NBL.k 倍
   ・飛び散る破片は薄い物しか抜けない（貫く力の NBL.p 倍）。装甲で止まると NBL.arm 倍。半分は近い側の足回り、半分は近い面に入る。部品・弾薬庫・発射機には届かない
   ・味方は傷めない（弾が走っている味方を通り抜けるのと同じ）。巨大な生き物とオオムカデには効かない。岩や建物に当たった弾では起きない
   旅の中でも戦闘試験でも同じ。弾の包み（cbShotStep）のいちばん外に置くので、読む順番は js/eng-bat.js の後 */
const NBL={on:1,k:.35,r:.65,p:.25,arm:.3};
const nbR=d=>clamp(NBL.r*Math.sqrt(Math.max(0,d)),3,9);
function nbHit(s,T,x,y,z){if(!T||!T.zones||T.K&&(T.K.mk||T.K.gi||T.K.deep)||T.dead||T.gone)return 0;const me=T===CB.me&&!T.car,S=me?cbMeS():{x:T.x,y:T.y,z:T.z,h:T.h},D=me?cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})):T.dmg;if(!D||cbWreck(T,D))return 0;
  const l=cbToL(S,[x,y,z]),ex=Math.abs(l[0])-T.hl,ez=Math.abs(l[2])-T.hw,g=Math.hypot(Math.max(0,ex),Math.max(0,ez),Math.max(0,l[1]-T.H)),R=nbR(s.W.d);if(g>=R)return 0;
  const a=s.W.d*NBL.k*(1-g/R),sd=cbSide(l[2]||.01,T.front),fz=ex>ez?(l[0]*T.front>0?(T.an||T.cr?sd:'F')/* 生き物の顔には効かない */:'B'):sd;let n=0;
  for(const q of['G'+sd,fz]){if(cbWreck(T,D))break;n+=cbHurt(T,D,q,a/2*(s.W.p*NBL.p>=cbPlate(T,D,q).mm?1:NBL.arm))||0;}
  if(n>=1)CB.txt.push({p:[x,y+1.2,z],s:'近くで爆発 −'+Math.round(n),c:'#ffc080',life:1.3});if(!me&&cbWreck(T,D))cbLog(`${T.name||'相手'}を、近くの爆発で${T.an||T.cr?'倒しました':'大破させました'}`);return n;}
{const _r=cbResolve;cbResolve=function(s){s._rs=1;return _r.apply(this,arguments);};
 const _s=cbShotStep;cbShotStep=function(s,dt){const go=_s.apply(this,arguments);if(go||!NBL.on||s._rs||!(s.life>0)||!s.W||!/^(he|mortar|missile)$/.test(s.W.k))return go;const y=groundH(s.x,s.z);if(s.y>y+.05||s.y<y-12)return go;
   const L=[s.to];if(AR.on&&s.from)for(const q of arAll())if(q!==s.to&&q!==s.from&&q.side!==s.from.side)L.push(q);for(const T of L)nbHit(s,T,s.x,y,s.z);return go;};}
