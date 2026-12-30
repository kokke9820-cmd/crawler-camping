'use strict';
/* ==== 操縦席の見た目と働きをそろえる（作者の指示 2026-12-30「各操縦席について、ゲームシステムと今のデザインに齟齬があるものがないか探して」→ 7つを直す了承） ====
   ・CWGUN＝砲や機銃の付いた正面：[武器の名前, 強さ・重さ・値段の手本（WSTAT の名前）, 砲口の場所 [前, 高さ, 横（幅の半分に掛ける）]m]。正面に固定なので、振れる角度は左右45°
   ・CWARM＝装甲に見える正面の重さ t（幅1m・高さ1倍あたり）。守りは重さだけで決まる決まり（2026-12-29）なので、重さを付けると守りも付く
   ・どちらも、前が外に面していて正面が見えている操縦室だけ。バギーに付けた物（bg_cf_…）も同じ
   ・空いた席：乗組員が座るだけで、能力は変わらない。運転手の席（1番目）は空けておく
   front-swap.js のあと、start.js の前に読む。撃つ所と守りは js/cab-fight.js（強さの表 WSTAT のあと） */
const CWGUN={overhang:['正面の砲','sponson',[2.4,1.19,0]],skull:['あごの連装砲','w_twin',[1.68,.26,0]],mrap:['ひさしの機銃','rws',[1.5,2,0]],cupola:['頭の下の連装砲','w_twin',[1.9,.56,0]],fire:['あごの連装機銃','w_twin',[1.56,.2,0]],
  a_dome:['鼻の上の機銃','rws',[1.9,1.21,.35]],bg_fc_snout:['鼻の上の機銃','rws',[.95,1.1,0]]};
const CWARM={tiers:.8,overhang:.8,slit:.6,mrap:.6,a_dome:.6,a_kani:.6,a_skull:.6,facet:.5,prow:.5,shutter:.5,cage:.5,skull:.5,a_wedge:.5,a_helmet:.5,cupola:.4,bg_fc_hump:.4,bg_fc_lob:.4};
const CABW={gun(){},arm(){}}; // 中身は js/cab-fight.js
const CWARC=Math.PI/4,cwSt=(o,C)=>(o.cf!=null?o.cf:C.cabf)||'none';
// 操縦室の前が、横いっぱい外に面しているか（正面が描かれる条件と同じ）。R＝部屋かどうかを返す関数
const cwOn=(o,R)=>{const d=ITEMS[o.t];if(!d||!d.cockpit)return false;const lv=o.lv||0;for(let a=0;a<d.w;a++){const t=l2g(o,a+.5,.5),n=l2g(o,a+.5,-.5);if(!R(lv,Math.floor(t[0]),Math.floor(t[1]))||R(lv,Math.floor(n[0]),Math.floor(n[1])))return false;}return true;};
// 正面の上の点（前・高さ・横）→ 車両の中の座標
function cwAt(o,p){const d=ITEMS[o.t],w=o.fw||d.w,g=(a,b)=>g2w(...l2g(o,a,b)),q=g(d.w/2+p[2]*w/2,-.1-p[0]*(o.fd||1)),c=g(d.w/2,d.d/2),s=o.sc||1;return[c[0]+(q[0]-c[0])*s+(o.ox||0),lvY(o.lv||0)+p[1]*(o.fh||1)*s+(o.oy||0),c[1]+(q[1]-c[1])*s+(o.oz||0)];}
const cwDir=o=>{const p=l2g(o,.5,.5),q=l2g(o,.5,-.5);return[Math.round(q[0]-p[0]),0,Math.round(q[1]-p[1])];};
// 今の車両の、砲の付いた正面と装甲の正面：[{o, B, k 種類, m 重さ, P 場所, D 向き}]
function cwFronts(){const R=[];for(const o of items){const k=cwSt(o,CFG);if(!CWGUN[k]&&!CWARM[k]||!cwOn(o,isRoom))continue;const s=o.sc||1;R.push({o,k,m:(CWARM[k]||0)*(o.fw||ITEMS[o.t].w)*(o.fh||1)*s*s,P:cwAt(o,CWGUN[k]?CWGUN[k][2]:[.3,1.2,0]),D:cwDir(o)});}return R;}
const cwBg=B=>B&&/^bg_cf_/.test(B.s||'')&&CWGUN[B.s.slice(6)]?CWGUN[B.s.slice(6)]:null,cwBgs=bk=>(Array.isArray(bk)?bk:[]).filter(cwBg);
const cwWt=k=>k==='sponson'?ARMSTYLES.sponson.wt:ITEMS[k].wt;
const cwN=()=>cwFronts().filter(f=>CWGUN[f.k]).length+cwBgs(CFG.bk).length;
// 重さ：[[t, x, z]…]（calcStats が足す）と、守りになる重さ
const cwMass=()=>cwFronts().map(f=>[f.m+(CWGUN[f.k]?cwWt(CWGUN[f.k][1]):0),f.P[0],f.P[2],f.m]);
// バギーに付けた装甲の正面は、同じ割合の重さにする（大きさは約半分）
for(const k in CWARM)if(BGKG['cf_'+k])BGKG['cf_'+k]=Math.round(CWARM[k]*1.3*.5*1000);
// 値段：保存の形 o から、[[手本, 名前]…]
function cwBuy(o){const C=o.CFG||{},R=(k,i,j)=>i>=0&&j>=0&&i<o.L&&j<o.W&&!!(o.LV&&o.LV[k])&&o.LV[k][j*o.L+i]===1,A=[];for(const it of o.items||[]){const G=CWGUN[cwSt(it,C)];if(G&&cwOn(it,R))A.push([G[1],G[0]]);}for(const B of cwBgs(C.bk)){const G=cwBg(B);A.push([G[1],G[0]]);}return A;}
// 運転する席：車両の前を決めた操縦室（運転手の視点と同じ席）を先にする
const drvSeats=()=>items.filter(o=>isStation(o,'運転')).sort((a,b)=>(b.id===CKF.id)-(a.id===CKF.id));
// 運転する人：仕事が運転手の人。いないときは先頭の人
const drvMan=cr=>cr.job==='driver'||cr===crew[0]&&!crew.some(c=>c.job==='driver');
// 操縦室の空いた席に座る。運転手の席（1番目）は使わない
function cwSit(cr,label,dur){for(const o of drvSeats()){const d=ITEMS[o.t];if(!d.cockpit||d.use.slots.length<2)continue;const k=o.id+':0',h=!reserved.has(k);if(h)reserved.set(k,-1);let ok=false;try{ok=tryUse(cr,o,label,dur);}finally{if(h)reserved.delete(k);}if(ok)return true;}return false;}
