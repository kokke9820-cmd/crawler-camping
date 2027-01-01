'use strict';
/* ==== 車輪や脚が多い車両は、足回りが壊れても遅くなりながら動ける（作者の了承 2027-01-01「お願いします。」） ====
   理由：現実でも、車輪の多い装甲車は何本か失っても走れる。履帯は1か所切れると走れない。多輪と多脚の長所になり、履帯との違いがはっきりする
   ・左右それぞれに車輪（または脚）が3本以上ある車両だけ。少ない方の側の本数で決まる（V.gn）。履帯は何本あっても数えない。二輪・四輪・四脚・二脚は前のまま
   ・足回りが傷むほど遅くなるが、片側の耐久がなくなっても LIMPK.k の速さが残る。左右の両方がなくなると走れない
   ・旅の中でも戦闘試験でも同じ。計算は js/vehicle.js の cbGearF、走れるかどうかは js/func-loss.js の flGo
   ・生き物とハマガニは前のまま。読む順番は js/func-loss.js の後 */
const LIMPK={on:1,k:{3:.3,4:.4,5:.5}/* 片側の本数ごとの、片側が壊れたときに残る速さの割合。5本以上は同じ。数字は仮 */};
function lmpN(){const k=mvKind();if(k==='track')return 0;const P=mvWheel(k)?tirePts():legGeom().pts;let a=0,b=0;for(const p of P){const z=p.zc==null?p.z:p.zc;if(z>.15)a++;else if(z<-.15)b++;}return Math.min(a,b);}
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V&&V.zones)try{V.gn=lmpN();}catch(e){console.warn('足回りの本数',e);}return V;};}
cbGearK=V=>LIMPK.on&&!(LIMPK.only&&V.side!==LIMPK.only)&&!cbLive(V)&&V.gn>=3?LIMPK.k[Math.min(5,V.gn)]:0;
const lmpWord=()=>mvWheel(mvKind())?'車輪':'脚';
