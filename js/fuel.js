'use strict';
/* ==== 燃料：燃料（軽油）・重油・石炭の採集、精製、運搬、消費（作者の依頼 2026-12-24「車両エンジンや発電機や各種機器と、一部製造や製錬に使える燃料の採集と運搬、売買と消費のシステム」） ====
   数字は js/price.js の PX.refine。econ.js・food.js・smelt.js のあとに読む。燃料は液体タンクにも積める（game.js の oilRoom）。 */
/* ---- 電気：使った電気の分だけ燃料を減らす。足りないと、大事でない機器から止まる ---- */
const POW={off:{},fuel:false,use:0,tc:null,dry:false};
// 止まる順。[印, 名前, その機器か]
const POWCUT=[['shop','店の設備',o=>/^shp_/.test(o.t)&&ITEMS[o.t].pw>0],['ref','精製装置',o=>o.t==='refinery'],['cold','冷蔵庫と冷凍庫',o=>!!(FOODT.cold[o.t]||FOODT.freeze[o.t])],['water','浄水器',o=>o.t==='purifier']];
/* 作る電気と使う電気を数える（作者の指示 2026-12-28「蓄電池を実際に電力を貯めるようにする」「エンジンが壊れれば電力は発生させません」）
   free＝燃料のいらない電気（重油の機関・核融合炉・車体の分）、fuel＝燃料で作れる電気（エンジンと、置く発電機）、life＝機器が使う分、mot＝モーターが全力で使う分。壊れたエンジンは数えない */
const EHP={hp:80,t:2.6,min:.3},engHpOf=e=>{const d=ENGINES[e&&e.t]||{};return d.bat?EHP.hp:Math.round(EHP.hp*Math.cbrt(Math.max(EHP.min,d.wt||EHP.t)/EHP.t));}; // エンジンの耐久：重いほど少しだけ頑丈（js/part-hp.js）
const engDead=n=>{const d=CFG.dmg&&CFG.dmg.c&&CFG.dmg.c['e'+n]||0;return d>0&&d>=engHpOf(engList()[n])-1e-6;};
function powSum(){const s=STATS,g=s.pw0||{sup:s.sup,dem:s.dem};let ge=0;for(const o of items)if(o.t==='generator')ge+=8;let free=g.sup-ge,fuel=ge,mot=0,dead=0;
  engList().forEach((e,n)=>{const d=ENGINES[e.t],v=d.gen||0;if(!v)return;if(engDead(n)){if(v>0)dead+=v;return;}if(v<0)mot-=v;else if(d.fuel==='fuel')fuel+=v;else if(engFueled(e))free+=v;});return{free:Math.max(0,free),fuel,mot,life:g.dem,dead};}
/* ---- 蓄電池：余った電気をため、足りないときに出す。ためた量は CFG.chg（電力×時間）。書いていなければ満タン ---- */
const batN=()=>items.reduce((a,o)=>a+(ITEMS[o.t]&&ITEMS[o.t].bat?1:0),0)+engList().reduce((a,e,n)=>a+(ENGINES[e.t].bat&&!engDead(n)?1:0),0),batCap=()=>items.reduce((a,o)=>a+(ITEMS[o.t]&&ITEMS[o.t].bat?PX.refine.bat.cap:0),0)+engList().reduce((a,e,n)=>a+(ENGINES[e.t].bat&&!engDead(n)?batCapOf(e.t):0),0);
// 工房では満タンのまま。試験場の間だけ、試験用の分（POW.tc）が減る。旅の分は減らない
const batGet=()=>{const c=batCap(),v=BUILDMODE?(TC.on?POW.tc:null):CFG.chg;return v==null?c:Math.min(v,c);},batSet=v=>{if(BUILDMODE)POW.tc=v;else CFG.chg=Math.round(v*1000)/1000;};
const batUse=()=>{const b=batGet();return b>.01&&!(POW.dry&&b<batCap()*PX.refine.bat.back);}; // 使い切ったら、半分たまるまで機器とモーターには出さない（止まる・動くをくり返さないように）
const powLas=()=>ANIMT-(POW.lt||-9)<1.5?POW.las||0:0; // 撃っているレーザーの分（js/weapon-kinds.js）
const motDrv=()=>ANIMT-(POW.mt||-9)<.5?POW.mf||0:0;   // 走っているモーターの、力の使いぐあい（0〜1）
{const b0=burnFuel;burnFuel=function(fr,h,hours){if(h>0){POW.mt=ANIMT;POW.mf=clamp(fr||0,0,1);}return b0(fr,h,hours);};}
const powLow=()=>!BUILDMODE&&(INV.fuel||0)<=fuelCap()*PX.refine.low+1e-9;
// 電池を除いて、いま作れる電気
const powGen=P=>P.free+(powLow()?0:P.fuel);
const powOffW=()=>POWCUT.reduce((a,c)=>a+items.reduce((b,o)=>b+(c[2](o)?Math.max(0,ITEMS[o.t].pw||0):0),0),0);
// 蓄電モーターの力（0〜1）：生活の電気を先に使い、残りと電池で回す。足りないときに止められる機器（POWCUT）よりは先
motPow=function(){if(!engList().some(e=>e.t==='motor'))return 1;if(batUse())return 1;const P=powSum();return P.mot?clamp((powGen(P)-P.life+powOffW())/P.mot,0,1):1;};
function powTick(h){const P=powSum(),R=PX.refine,low=powLow(),F=low?0:P.fuel,cap=batCap();let bat=batGet();if(!(bat>.01))POW.dry=true;else if(bat>=cap*R.bat.back)POW.dry=false;
  const las=powLas(),need=P.life+P.mot*motDrv(),off={};let d=need+las-P.free-F; // d＝作る分だけでは足りない電気
  if(d>0&&bat>0){// レーザーの分は、いつでも電池から出す
    const w=POW.dry?Math.min(d,las):d,u=Math.min(bat,w*h);bat-=u;d-=h>0?u/h:0;if(bat<=.01)POW.dry=true;}
  if(d>1e-6&&(POW.dry||!cap))for(const[k,,is]of POWCUT){if(d<=1e-6)break;const w=items.reduce((a,o)=>a+(is(o)?Math.max(0,ITEMS[o.t].pw||0):0),0);if(!w)continue;off[k]=1;d-=w;}
  const cut=POWCUT.reduce((a,[k,,is])=>a+(off[k]?items.reduce((b,o)=>b+(is(o)?Math.max(0,ITEMS[o.t].pw||0):0),0):0),0);let out=Math.max(0,need+las-cut);
  // 余りをためる。燃料で作った分も、ためた分だけ燃料が減る
  if(cap&&bat<cap){const c=Math.min(P.free+F-out,cap/R.bat.cap*R.bat.inp,(cap-bat)/Math.max(h,1e-9));if(c>1e-9){bat+=c*h;out+=c;}}
  if(cap)batSet(bat);else{POW.dry=false;if(!BUILDMODE&&CFG.chg!=null)delete CFG.chg;}
  POW.off=BUILDMODE?{}:off;if(BUILDMODE)return;const use=clamp(out-P.free,0,F);POW.fuel=low&&P.fuel>0&&need>P.free&&!batUse();POW.use=use;const a=use*R.power*h;if(a>0)INV.fuel=Math.max(Math.min(INV.fuel,fuelCap()*R.low),INV.fuel-a);}
// 街に着いたら、電池は満タンになる（燃料のいらない車両が、荒野で電気を使い切ったままにならないように）
{const o0=openCity;openCity=function(){if(!BUILDMODE&&batN()){batSet(batCap());POW.dry=false;}return o0.apply(this,arguments);};}
const powCut=()=>POWCUT.filter(c=>POW.off[c[0]]).map(c=>c[1]).join('・');
// 画面に出す数：使う・作る・電池
function powView(){const P=powSum(),c=batCap(),r=v=>Math.round(v*10)/10;return{dem:r(P.life+P.mot),sup:r(P.free+P.fuel),dead:P.dead,cap:c,bat:Math.round(batGet())};}
function powWarn(){const c=powCut(),V=powView(),t=c?`（${c}が止まっています）`:'';if(POW.fuel)return'走る分の燃料を残すため、発電を止めています'+t;if(V.dem<=V.sup)return'';if(V.dead)return`壊れたエンジンが発電できず、電力が足りません${t}。修理しましょう`;
  if(batUse())return'使う電力が作る電力より多く、蓄電池が減っていきます。発電機を増やしましょう';return`電力が足りません${t}。発電機を増やしましょう`;}
{const l0=lifeTick;lifeTick=function(h){if(BUILDMODE&&h>0){if(TC.on){if(batN())powTick(h);}else if(POW.tc!=null){POW.tc=null;POW.dry=false;}}return l0(h);};}
/* ---- 車両の精製装置：原油から、燃料と重油を作る。原油の出入りは液体タンクの中 ---- */
function refTick(h){const n=items.reduce((a,o)=>a+(o.t==='refinery'?1:0),0);if(!n||POW.off.ref||!((INV.oil||0)>.001))return;const R=PX.refine,o=R.out.own;
  // 原油が減って空く分より多くは作らないので、入る場所はいつもある
  const a=Math.min(INV.oil,n*R.rate*h);INV.oil-=a;INV.fuel=(INV.fuel||0)+a*o.fuel;INV.heavy=(INV.heavy||0)+a*o.heavy;if(INV.oil<.001)delete INV.oil;}
{const l0=lifeTick;lifeTick=function(h){if(!BUILDMODE&&h>0&&!(typeof bldOn==='function'&&bldOn())){powTick(h);refTick(h);}l0(h);};}
