'use strict';
/* ==== 収納量（作者の指示 2026-12-26「全ての収納や箱パーツに収納量を設定する」） ====
   ・収納・箱・袋・棚・缶・樽の部品1つに入る量は、全部 STO の表に書く。新しい箱の部品を足したら、ここに1行足す（表にない部品は、入る量なし）。
   ・量は [小口の荷物(t), 食べ物(食), 液体(kL), 燃料(kL)]。燃料はエンジンのある車両だけ。前から量のあった物（コンテナ・鉱石箱・液体タンク・荷物棚・ケースの棚・冷蔵庫など）は、
     今までの計算（calcStats・foodCap・fuelCan）のままで、二重に数えない。STO0 は、その量を画面に出すためだけの表。
   ・置いた物と、面に付けた部品・ブロックは、大きさを変えると体積の割合で量も変わる。
   ・量の決まり（作者の指示 2026-12-28「積荷パーツの容量を統一的に考えてバランスを整える」）：外の大きさ（m³）× 種類ごとの割合。新しい部品もこの割合で決める。
     コンテナ・荷箱 1m³に約1t／液体のタンク 0.83kL／鉱石の箱 中の広さ×2t／むき出しで積む荷（ケース・パレット・シート・缶）0.5t／面に付ける閉じた物入れ 0.3t／車内の棚・机 0.1〜0.2t（人が使う隙間があるため）
   ・値段は js/price.js の PX.sto（旅のときだけ）。econ.js のすぐ後に読む ==== */
// 面に付ける閉じた物入れは、小・中・大の外の大きさ（SPG の z。幅×高さ×奥行き）から決める。1m³に0.3t（荷箱の3分の1。薄くて棚や仕切りがあるため）。樽は丸い分を引いて、中に0.83kL/m³
function stoVol(k,z){const g=Object.values(SPG).find(g=>g.k[k]),q=g&&g.z['sml'.indexOf(z)];if(!q)return[0];const v=q[0]*q[1]*q[2],R=x=>x>=1?Math.round(x*20)/20:Math.round(x*100)/100||Math.round(x*1000)/1000;return k==='uz_keg'?[0,0,R(v*.67*.83)]:[R(v*.3)];}
const STO={
 // 置いた物（ITEMS）
 i:{armory:[.4],tkfri:[0,80],shelf:[.1],locker:[.12],wardrobe:[.15],nightstand:[.02],footlocker:[.1],dresser:[.05],desk:[.05],bookshelf:[.1],appl:[.06],cupboard:[.1,10],counter:[.1],stereo:[.03],tv:[.03],
  shoerack:[.04],boxes:[.1],chest:[.15],organizer:[.02],micro:[.04,5],prep1:[.05,5],prep2:[.1,10],prep3:[.15,15],sinkc1:[.04],sinkc2:[.08],sinkc3:[.12],cook1:[.04],cook2:[.08],cook3:[.12],aio_s:[.05,10],aio_l:[.1,20],
  wallrack:[.04],book_low:[.06],book_tall:[.12],book_wide:[.24],book_wall:[.4],rack1:[.2],rack2:[.4],rack3:[.6],workbench:[.15],mechbench:[.15],gamedesk:[.04],boardgames:[.06],coldroom:[0,400],partsshelf:[.3],
  toolchest:[.15],ckf_tool:[.15],ckf_chart:[.06],ckf_shell:[.2],ammo:[.2],safe:[.1],lf_lantern:[.03],drum:[0,0,0,.2],w_shelf:[.03],w_shelf2:[.06],w_cab:[.12],w_pegs:[.04],w_med:[.01],w_spice:[0,5],
  tkcab:[.12],bsrack:[.1],tkgal:[.08,10],tkent:[.08],tkwash:[.05],ham_rack:[.03],
  drumrack:[0,0,.8],tarp:[1],pallet:[.4],ir_roll:[.1],ir_case:[.25],ir_can:[.9],ir_cube:[.2],ir_trio:[1],dv_tubes:[.5],shp_pod:[0,60],shp_cold:[0,150],shp_vault:[2]},
 // 壁や屋根の面に付ける小物（ATTS）。大きさ（小・中・大）のある物（sp_）は stoVol が大きさごとに決める
 a:{box:[.04],jerry:[0,0,0,.02],tools:[.02],...Object.fromEntries(['lk_three','lk_wide','lk_drop','gb_small','gb_big','bp_slab','uz_keg','ib_cube','ib_rear','ib_under','ia_bulge'].map(k=>['sp_'+k,stoVol(k,'l')]))},
 // 外壁（ARM）
 w:{cases:[.3],mesh:[.3],toolrack:[.1]},
 // 大型ブロック・バス・バギーの部品（BKT）。初めの大きさの量
 b:{v_skir_c:[.2],v_skib_c:[.3],v_skib_g:[.3],v_skib_x:[.3],v_skir_x:[0,0,.3],v_load_c:[.8],v_load_x:[0,0,.3],bg_tank:[0,0,0,.06],bg_r_rack:[.1],bg_t_shelf:[.02],bg_c_can:[0,0,0,.02],bg_c_box:[.04],bg_c_bag:[.03],
  bg_x_cyl:[0,0,0,.05],bg_x_door:[.04],bg_x_rib:[.05],bg_x_box:[.06],bg_t_pods:[.15],bg_t_tub:[.3],bg_t_rail:[.25],bg_t_boat:[.25],bg_b_tall:[.3],bg_b_box:[.4],bg_b_line:[.3],bg_b_step:[.3],bg_b_pick:[.3],bg_fc_tank:[0,0,0,.08]},
 // 屋根の収納箱・荷物・荷台（CFG.horo）。1マス（1m×1m）の量
 h:{sb_lamp:[.08],sb_sleek:[.08],sb_twin:[.08],lg_long:[.05],lg_tall:[.07],lg_roll:[.03],lg_mix:[.07],rk_cage:[.05],rk_two:[.05],rk_truss:[.05],rl_bed:[.05]},
 // 後部（CFG.rear）。車体の幅1マスの量
 r:{bins:[.15],deck:[.12],fuel:[0,0,0,.06]},
 // 二輪・トライクの小物（CFG.cyac）
 c:{troll:[.003],tbag:[.01],bags:[.04],cases:[.06],rack:[.03],roll:[.01]}};
for(const k in STO.b)if(BKT[k])delete BKT[k].dk; // 入れ物になった部品には「飾り」と出さない
const STO0={i:{crates:[.5,30],cargo:[CAPX.cbox,100],fridge:[0,80],shelf:[0,50],pantry:[0,60],freezer:[0,120],cooler:[0,20]},w:{caserack:[.5],jerry:[.5,0,0,.06],overhang:[1]}};
const stoMul=(q,k)=>q?[0,1,2,3].map(i=>(q[i]||0)*k):null,stoAdd=(a,b)=>a&&b?a.map((v,i)=>v+(b[i]||0)):a||(b?stoMul(b,1):null),stoCube=s=>clamp(Math.pow(+s||1,3),.05,27);
const stoItem=o=>stoMul(STO.i[o.t],stoCube(o.sc));
// 面の小物：名前の終わりの _s・_m・_l が大きさ。量は、重さと同じ割合で小さくする
function stoAtt(id,sc){const m=/^(sp_\w+?)(?:_([sml]))?$/.exec(id),r=m?m[1]:id,q=STO.a[r];if(!q)return null;if(r.startsWith('sp_')&&r!=='sp_')return stoMul(stoVol(r.slice(3),m&&m[2]||'m'),stoCube(sc));const A=ATTS[id],B=ATTS[r+'_l'];return stoMul(q,(m&&A&&B&&B.wt?clamp(A.wt/B.wt,.05,1):1)*stoCube(sc));}
const stoBs=s=>{const E=s&&EDGET[s.e];if(!E)return null;if(E.layer==='att')return stoAtt(E.st,s.sc);if(E.warm!=null&&WARM[E.warm]&&WARM[E.warm].cat==='rack')return stoMul([CAPX.small*.5],stoCube(s.sc));return null;};
function stoBk(B){const q=B&&STO.b[B.s],d=q&&BKT[B.s].def;return q?stoMul(q,d?clamp(Math.abs(B.a*B.b*B.h)/(d[0]*d[1]*d[2])||1,.05,27):1):null;}
const stoHoro=r=>stoMul(STO.h[r.s],Math.max(1,(r.i1-r.i0+1)*(r.j1-r.j0+1)));
// 車両の収納の部品を1つずつ渡す。o＝{items,CFG,A,T,W}（今の車両でも、保存の形でも同じ）
function stoEach(o,f){const C=o.CFG||{},off=K=>!!(C.endT&&C.endT[K]&&C.endT[K].off);
  for(const it of o.items||[]){const q=stoItem(it);if(q)f(q,ITEMS[it.t].name,'i'+it.t,it.t);}
  for(const M of o.T||[])for(const [,v] of M||[])for(const b in v||{})if(v[b]&&v[b].t){const q=stoAtt(v[b].t,v[b].sc);if(q)f(q,ATTS[v[b].t].name,'a'+v[b].t);}
  for(const M of o.A||[])for(const [,v] of M||[]){const q=v&&stoMul(STO.w[v.st],1);if(q)f(q,(ARMSTYLES[v.st]||{}).name||'外壁の棚','w'+v.st);}
  for(const s of C.bs||[]){const q=stoBs(s);if(q)f(q,EDGET[s.e].name,'s'+s.e);}
  for(const B of C.bk||[]){const q=stoBk(B);if(q)f(q,BKT[B.s].n,'b'+B.s);}
  (Array.isArray(C.horo)?C.horo:[]).forEach((r,k)=>{const q=r&&!off('h'+k)&&stoHoro(r);if(q)f(q,HOROS[r.s]&&HOROS[r.s].n||HOROS[r.s]||'屋根の荷台','h'+r.s);});
  if(STO.r[C.rear]&&!off('R'))f(stoMul(STO.r[C.rear],clamp(o.W||4,1,8)),REARS[C.rear]+'（後部）','r'+C.rear);
  if(o.cy&&Array.isArray(C.cyac))for(const k of C.cyac)if(STO.c[k])f(stoMul(STO.c[k],1),CYAC[k],'c'+k);}
// 今の車両の合計：{s 小口(t), f 食べ物(食), lq 液体(kL), fu 燃料(kL)}。calcStats（vehicle.js）が呼び、STATS.sto に入れる
function stoAll(){let t=[0,0,0,0];stoEach({items,CFG,A:ARM,T:ATT,W,cy:cyKind()},q=>{t=stoAdd(t,q);});return{s:t[0],f:Math.round(t[1]),lq:t[2],fu:t[3]};}
/* ---- 画面に出す ---- */
const stoT=t=>t>=1?Math.round(t*100)/100+'t':Math.max(1,Math.round(t*1000))+'kg';
const stoTxt=q=>q?[q[0]>.0004?'荷物 '+stoT(q[0]):'',q[1]>=.5?'食べ物 '+Math.round(q[1])+'食':'',q[2]>.0004?'液体 '+qtyS('water',q[2]):'',q[3]>.0004?'燃料 '+qtyS('fuel',q[3]):'',q.x||''].filter(Boolean).join('・'):'';
// コンテナ・鉱石箱・タンクなど、前から量のある物も同じ書き方で
function stoItemAll(o){const d=ITEMS[o.t],c=d&&d.cargo;if(!d)return null;if(c){const n=cargoN(o),r=[0,0,0,0];if(c.kind==='liquid')r[2]=(c.mul||(d.w>=3?CAPX.tank3:CAPX.tank2))*n;else if(c.kind==='bulk')r.x='鉱石 '+stoT((c.mul||8)*n);else if(c.kind==='rad')r.x='放射性の荷 '+stoT(CAPX.rad*n);
    else if(/^(container2?|cargo3)$/.test(o.t)||c.look)r.x='大型の荷 '+stoT((c.mul||d.w/2)*n*(c.h/.96)*CAPX.box)+'（クレーンが必要）';else r[0]=d.w*d.d*n*(c.h/.96)*CAPX.small;return r;}
  if(o.t==='hopper'){const r=[0,0,0,0];r.x='鉱石 12t';return r;}if(o.t==='tank')return Object.assign([0,0,CAPX.wtank,0],{x:'飲料水 48L'});return stoAdd(stoItem(o),STO0.i[o.t]);}
// いま選んでいる物に入る量
function stoSel(){try{if(SELE){const K=SELE.K;if(K==='R')return STO.r[CFG.rear]?stoMul(STO.r[CFG.rear],clamp(W,1,8)):null;const m=/^h(\d+)$/.exec(K),r=m&&CFG.horo&&CFG.horo[+m[1]];return r?stoHoro(r):null;}
  if(SELG||seldV())return null;const B=selbB();if(B)return stoBk(B);if(SELS&&SELS.q!=null)return stoBs(CFG.bs[SELS.q]);
  if(SELS&&SELS.wall&&SELS.wall.c){const c=SELS.wall.c;if(c.kind==='wa')return WARM[c.id]&&WARM[c.id].cat==='rack'?[.5]:null;if(c.kind==='att')return stoAtt(c.v.t,c.v.sc);if(c.kind==='arm')return stoAdd(stoMul(STO.w[c.v.st],1),STO0.w[c.v.st]);return null;}
  let t=null;const X=new Set();for(const o of items)if(selSet.has(o.id)){const q=stoItemAll(o);if(q){t=stoAdd(t,q);if(q.x)X.add(q.x);}}if(t&&X.size)t.x=[...X].join('・');return t;}catch(e){return null;}}
// 棚のボタンの部品に入る量（道具の名前から）
function stoTool(t){const h=/^(?:horo|rk|fg)_(\w+)$/.exec(t),E=EDGET[t];if(h&&STO.h[h[1]])return Object.assign(stoMul(STO.h[h[1]],1),{per:1});if(ITEMS[t])return stoItemAll({t});if(!E)return null;
  if(E.layer==='att')return stoAtt(E.st);if(E.layer==='arm')return stoAdd(stoMul(STO.w[E.st],1),STO0.w[E.st]);if(E.warm!=null)return WARM[E.warm]&&WARM[E.warm].cat==='rack'?[.5]:null;return null;}
{const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);try{document.querySelectorAll('#items button[data-tool],#items button[data-bks]').forEach(b=>{if(b.querySelector('.stq'))return;const q=b.dataset.bks?STO.b[b.dataset.bks]:stoTool(b.dataset.tool),s=stoTxt(q);if(!s)return;const e=document.createElement('small');e.className='stq';e.textContent='入る量 '+s+(q.per?'／マス':'');b.appendChild(e);});}catch(e){console.warn(e);}return r;};}
{const _s=selWinRender;selWinRender=function(){const r=_s.apply(this,arguments);const box=document.getElementById('adjSel');if(!box)return r;const o=box.querySelector('.stl'),s=stoTxt(stoSel());if(o)o.remove();if(s){const e=document.createElement('div');e.className='stl';e.textContent='入る量：'+s;box.prepend(e);}return r;};}
document.head.append(Object.assign(document.createElement('style'),{textContent:'.stq{color:#a9d6c8!important}#adjSel .stl{flex:1 0 100%;font-size:14px;line-height:1.5;padding:4px 2px;color:#a9d6c8}'}));
/* ---- 値段（旅のときだけ）：前から値段のある物は、今までの値段のまま ---- */
{const _c=ecCount;ecCount=function(o){const R=_c.apply(this,arguments),P=PX.sto;stoEach({items:o.items,CFG:o.CFG,A:o.A,T:o.T,W:o.W,cy:o.CFG&&o.CFG.frm},(q,n,id,it)=>{if(it&&ecItem(it,1))return;const p=Math.round((q[0]*P.t+q[1]*P.food+(q[2]+q[3])*P.kL)/5)*5;if(!p)return;const k='st:'+id+':'+p;(R[k]||(R[k]=[0,p,String(n).replace(/<.*$/,'')]))[0]++;});R._sto=[0,0,''];R._sto2=[0,0,''];return R;};}
// 収納量が付く前から載せていた物の代金は取らない（下取りもしない）
{const _d=ecDiff;ecDiff=function(now){const b=ECO&&ECO.base;now=now||ecNow();if(b&&!b._sto){b._sto=[0,0,''];for(const k in now)if(k.startsWith('st:')&&!b[k])b[k]=now[k].slice();}
  // 量をそろえ直した 2026-12-28：値段が名札に入っているので、前から載せていた物を1度だけ新しい名札に付け替える（代金も下取りも無し）
  if(b&&!b._sto2){const G=ECO.guild||{},id=k=>k.slice(0,k.lastIndexOf(':'));b._sto2=[0,0,''];for(const k in b)if(k.startsWith('st:')&&!now[k]){const n=Object.keys(now).find(q=>id(q)===id(k));delete b[k];if(n&&G[k]){G[n]=(G[n]||0)+G[k];delete G[k];}}for(const k in now)if(k.startsWith('st:'))b[k]=now[k].slice();}
  return _d.call(this,now);};}
calcStats();
