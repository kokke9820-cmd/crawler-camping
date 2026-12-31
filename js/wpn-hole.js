'use strict';
/* ==== 武器を付けた面は、装甲が薄くなる（作者の決定 2026-12-31「武器のある所は装甲が薄くなる、という表現がわかりやすい計算式に」「お願いします」） ====
   面の守り ＝ 元の守り × 面の広さ ÷（面の広さ ＋ 武器の穴 × WHO.k）
   ・武器の穴＝その面に付けた遠距離武器の土台の広さ（㎡。大きさの倍率も入れる）。面は、傷みの7か所（戦いで当たる面と同じ分け方）
   ・守り＝装甲の厚さ（mm）と、面の耐久（装甲の分も車体の分も）。装甲だけを薄くする形は、戦わせても差が出なかった（面の耐久の半分以上が車体の分で、厚さは大砲にはもともと足りないため）
   ・主砲も小さな機銃も同じ式で、区切りも例外もない。近接の腕とラムは穴に数えない
   ・壊れた武器の穴も残る。面に装甲を足せば、薄くなった分を補える（その分重くなる） */
const WHO={k:3,arm:.5,m:null};
const whoArea=w=>{if(!WHO.m){WHO.m=new Map();for(const t in WSTAT)if(ITEMS[t]&&ITEMS[t].w)WHO.m.set(WSTAT[t],ITEMS[t].w*ITEMS[t].d);}return(WHO.m.get(w.st)||WHO.arm)*w.sk*w.sk;}; // 腕の銃と側面の砲は、土台の寸法がないので WHO.arm
function whoSet(V){if(!V||cbLive(V)||!V.zones)return V;const H={};for(const w of V.weaps||[])H[w.zone]=(H[w.zone]||0)+whoArea(w);
  for(const z in H){const Q=V.zones[z];if(!Q||!Q.area)continue;const f=Q.area/(Q.area+WHO.k*H[z]),a=Math.round((Q.ar||0)*f);Q.hole=1-f;Q.hp=Math.round((Q.hp-(Q.ar||0))*f)+a;Q.ar=a;
    if(z==='F'&&V.rmF){V.rmF.mm*=f;Q.mm=V.rmF.mm;rmArm(V,V===CB.opp||CB.building?null:cbD(CFG.dmg||{}));/* ラムの厚さは、薄くなった装甲に足す */}else Q.mm*=f;}
  return V;}
afterLoad(()=>{const _a=cbAnalyze;cbAnalyze=function(){return whoSet(_a.apply(this,arguments));};});
// 工房での案内：その武器を付けた面が、どれだけ薄くなっているか
const whoTxt=key=>{const V=cbMe(),w=V&&V.weaps.find(q=>q.key===key),h=w&&V.zones[w.zone]&&V.zones[w.zone].hole;return h?`「${ZN[w.zone]}」の守りは、付けた武器の分だけ${Math.max(1,Math.round(h*100))}%低い`:'';};
{const _n=rcNote;rcNote=function(w){return _n(w)+[whoTxt(w.key),lbTxt(w.key),shrTxt()].filter(Boolean).map(t=>'<br>'+t).join('');};}
