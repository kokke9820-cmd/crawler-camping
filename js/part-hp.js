'use strict';
/* ==== エンジンと武器の丈夫さ：重いほど、少しだけ頑丈（作者の了承 2027-01-01「お願いします」） ====
   ・丈夫さ＝基準×（重さ÷基準の重さ）の3乗根。重さが8倍で2倍。エンジンは 2.6t で 80、武器は 3t で 40（数字は js/fuel.js の EHP と、下の WHP。仮）
   ・理由：重い物ほど金属が厚いが、管・照準器・回す装置は大きくても弱く、的も大きくなるので、重さどおりには頑丈にならない
   ・武器を拡大・縮小したときの丈夫さ（倍率の2乗）は、前の決まりのまま、これに掛ける。重さの値がない武器（腕の武器・正面の砲など）は基準のまま
   ・蓄電池・操縦室・火器管制席は変えない。生き物には関係ない
   ・前に保存した傷み：壊れていた物は壊れたまま、途中の傷みは同じ割合になるように1度だけ直す（印は CFG.hv）
   cbAnalyze をいちばん外から包むので、読む順番は js/near-blast.js の後 */
const WHP={t:3,min:.3},whpK=st=>{const t=hvyT(st,1);return t>0?Math.cbrt(Math.max(WHP.min,t)/WHP.t):1;};
afterLoad(()=>{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(!V||!V.comps)return V;const E=engList();
  for(const c of V.comps){let h=c.hp;if(c.kind==='eng'){const e=E[+c.key.slice(1)];if(e)h=engHpOf(e);}else if(c.kind==='weap'&&c.st)h=Math.max(6,Math.round(c.hp*whpK(c.st)));if(h!==c.hp){c.hp0=c.hp;c.hp=h;}}return V;};CB.ver++;});
{const _m=cbMe;cbMe=function(){const V=_m.apply(this,arguments);if(V&&CFG.hv!==1&&!CB.building){const D=CFG.dmg&&CFG.dmg.c;if(D)for(const c of V.comps)if(c.hp0&&D[c.key]>0)D[c.key]=D[c.key]>=c.hp0?c.hp:D[c.key]*c.hp/c.hp0;CFG.hv=1;}return V;};}
