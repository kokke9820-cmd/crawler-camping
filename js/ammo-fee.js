'use strict';
/* ==== 弾代（作者の了承 2027-01-02「今の十分の一にして」「お願いします。」） ====
   ・旅の中で、自分の車両が撃った弾の代金を数えておき、街の「修理」の画面でまとめて払う。弾切れはない（弾薬庫から自動で装填し、不足は起きない決まりのまま）
   ・代金＝弾の威力×PX.ammo（js/price.js）。レーザーは無料（電気だけ）
   ・足りないときは払える分だけ払い、残りは次の街へ回す。払っていなくても撃てる。直すときは弾代を先に払う（払わずに直し続けられないように）
   ・数えない：自由制作・試験モード・戦闘試験・走行試験・大空洞（やり直しのある戦い）・基地の武器の台・見回りの車両
   まだ払っていない代金は ECO.af（Cr。小数も持つ）。前の保存データには無く、無ければ0
   cbFireShot をいちばん外から包む。読む順番は js/dim-aim.js の後 */
const AFE={t:0};
afDue=()=>BUILDMODE?0:Math.round(ECO&&ECO.af||0);
afPay=a=>{if(!ECO||!(a>0))return;const r=(ECO.af||0)-a;if(r<.5)delete ECO.af;else ECO.af=r;ecSave();};
{const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine){if(mine&&V&&V===CB.me&&W_&&!(w&&w.fw)&&!BUILDMODE&&!TESTMODE&&!TOURMODE&&!TC.on&&!AR.on){const c=(W_.d||0)*(PX.ammo[W_.k]||0)*(1-guildOff('guard'));if(c>0){ECO=ECO||{v:1};ECO.af=(ECO.af||0)+c;if(!AFE.t)AFE.t=setTimeout(()=>{AFE.t=0;ecSave();},3000);}}return _f.apply(this,arguments);};}
