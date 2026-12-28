'use strict';
/* ==== 燃料：燃料（軽油）・重油・石炭の採集、精製、運搬、消費（作者の依頼 2026-12-24「車両エンジンや発電機や各種機器と、一部製造や製錬に使える燃料の採集と運搬、売買と消費のシステム」） ====
   数字は js/price.js の PX.refine。econ.js・food.js・smelt.js のあとに読む。燃料は液体タンクにも積める（game.js の oilRoom）。 */
/* ---- 電気：使った電気の分だけ燃料を減らす。足りないと、大事でない機器から止まる ---- */
const POW={off:{},fuel:false,use:0};
// 止まる順。[印, 名前, その機器か]
const POWCUT=[['shop','店の設備',o=>/^shp_/.test(o.t)&&ITEMS[o.t].pw>0],['ref','精製装置',o=>o.t==='refinery'],['cold','冷蔵庫と冷凍庫',o=>!!(FOODT.cold[o.t]||FOODT.freeze[o.t])],['water','浄水器',o=>o.t==='purifier']];
// 燃料で作る電気（エンジンと、置く発電機）と、燃料のいらない電気（蓄電池・重油の機関・原子炉）に分ける
function powNow(){const s=STATS;let f=0;for(const e of engList()){const d=ENGINES[e.t];if(d.fuel==='fuel'&&d.gen>0)f+=d.gen;}for(const o of items)if(o.t==='generator')f+=8;
  f=Math.min(f,s.sup);const free=s.sup-f-engList().reduce((a,e)=>a+(ENGINES[e.t].gen>0&&ENGINES[e.t].fuel!=='fuel'&&!engFueled(e)?ENGINES[e.t].gen:0),0);return{f,free:Math.max(0,free),dem:s.dem+(ANIMT-(POW.lt||-9)<1.5?POW.las||0:0)/* 撃っているレーザーの分（js/weapon-kinds.js） */};}
// 蓄電モーターの力（0〜1）：生活の電気を先に使い、残りで回す。足りないときに止められる機器（POWCUT）よりは先
motPow=function(){const E=engList(),n=E.filter(e=>e.t==='motor').length;if(!n)return 1;const s=STATS,need=-ENGINES.motor.gen*n,net=E.reduce((a,e)=>a+ENGINES[e.t].gen,0),low=powLow();
  // STATS の供給と需要には、エンジンの発電とモーターの分が差し引きで入っているので、いったん外して数え直す
  let a=s.sup-Math.max(0,net)-(s.dem-Math.max(0,-net));for(const e of E){const d=ENGINES[e.t];if(e.t==='motor')continue;if(d.gen<0||(d.fuel==='fuel'?!low:engFueled(e)))a+=d.gen;}
  for(const o of items){if(low&&o.t==='generator')a-=8;if(POWCUT.some(c=>c[2](o)))a+=Math.max(0,ITEMS[o.t].pw||0);}
  return clamp(a/need,0,1);};
const powLow=()=>(INV.fuel||0)<=fuelCap()*PX.refine.low+1e-9;
function powTick(h){const q=powNow(),low=powLow(),need=Math.max(0,q.dem-q.free);let use=low?0:Math.min(need,q.f),d=q.dem-q.free-use;const off={};
  for(const[k,,is]of POWCUT){if(d<=1e-6)break;const w=items.reduce((a,o)=>a+(is(o)?Math.max(0,ITEMS[o.t].pw||0):0),0);if(!w)continue;off[k]=1;d-=w;}
  // 止まった機器の分は、電気を使わない
  if(!low&&d<0)use=Math.max(0,use+Math.min(0,d));
  POW.fuel=low&&q.f>0&&need>0;POW.off=off;POW.use=use;const a=use*PX.refine.power*h;if(a>0)INV.fuel=Math.max(Math.min(INV.fuel,fuelCap()*PX.refine.low),INV.fuel-a);}
const powCut=()=>POWCUT.filter(c=>POW.off[c[0]]).map(c=>c[1]).join('・');
function powWarn(s){const c=powCut();if(POW.fuel)return'走る分の燃料を残すため、発電を止めています'+(c?`（${c}が止まっています）`:'');return s.dem>s.sup?`電力が足りません${c?`（${c}が止まっています）`:''}。発電機を増やしましょう`:'';}
/* ---- 車両の精製装置：原油から、燃料と重油を作る。原油の出入りは液体タンクの中 ---- */
function refTick(h){const n=items.reduce((a,o)=>a+(o.t==='refinery'?1:0),0);if(!n||POW.off.ref||!((INV.oil||0)>.001))return;const R=PX.refine,o=R.out.own;
  // 原油が減って空く分より多くは作らないので、入る場所はいつもある
  const a=Math.min(INV.oil,n*R.rate*h);INV.oil-=a;INV.fuel=(INV.fuel||0)+a*o.fuel;INV.heavy=(INV.heavy||0)+a*o.heavy;if(INV.oil<.001)delete INV.oil;}
{const l0=lifeTick;lifeTick=function(h){if(!BUILDMODE&&h>0&&!(typeof bldOn==='function'&&bldOn())){powTick(h);refTick(h);}l0(h);};}
