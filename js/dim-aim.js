'use strict';
/* ==== 砂嵐と夜は、遠い相手ほど弾が散る（作者の了承 2027-01-01「お願いします」） ====
   ・夜：60m から散り始め、250m より先で散りが1.5倍。前照灯か投光器の付いた車両は、90m 遠くまで届く（150mまで昼と同じ）
   ・砂嵐：40m から散り始め、200m より先で2倍。砂が光を隠すので、灯りは効かない。夜の砂嵐は掛け合わせず、強い方だけ
   ・車両が撃つ弾の全部（自分・敵の車両・見回り・基地の武器の台）。基地の台は灯りがある物とする。生き物の攻撃は変えない
   ・ミサイルは、砂嵐で外れやすくなる決まりが前からあるので入れない。レーザーは夜だけ（砂嵐で弱まる決まりが前からある）
   ・戦闘試験は、いつも晴れた昼の扱い。夜は画面の明るさで決める（昼夜の固定を選ぶと、見えているとおりになる）
   理由：砂嵐で弱くなるのがミサイルとレーザーだけだったため。近づいて戦う車両と、逃げる手と、灯りに意味を持たせる
   cbFireShot をいちばん外から包む。読む順番は js/part-hp.js の後 */
const DMA={on:1,n:[60,250,1.5],lit:90,s:[40,200,2]};
const dmNight=()=>{const l=(skyAt(visHour())||{}).light;return l?smooth01((clamp(1-(l[0]+l[1])/2*1.4+.35,0,1)-.4)/.4):0;};
const dmLit=V=>{if(!V)return false;if(V===CB.me)try{return lampList().some(o=>o.w>0);}catch(e){return false;}return V.lit!=null?V.lit:!V.car;};
// 散りの倍率。k＝弾の種類、d＝距離、lit＝灯りがあるか
const dmK=(k,d,lit,n,s)=>{if(k==='missile')return 1;const f=(q,a)=>1+(q[2]-1)*clamp((d-q[0]-a)/(q[1]-q[0]),0,1),N=1+(f(DMA.n,lit?DMA.lit:0)-1)*n,S=k==='laser'?1:1+(f(DMA.s,0)-1)*s;return Math.max(N,S);};
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V&&CB.building)try{V.lit=lampScan().some(o=>o.w>0);}catch(e){V.lit=false;}return V;};
 const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine,bonus,dist){if(DMA.on&&DRIVE.on&&!AR.on&&W_&&V&&!V.an&&!V.cr){const m=dmK(W_.k,dist||0,w&&w.fw||dmLit(V),dmNight(),wkStorm());if(m>1)arguments[8]=100-(100-(bonus||0))*m;}return _f.apply(this,arguments);};}
