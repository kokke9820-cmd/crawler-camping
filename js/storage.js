'use strict';
/* ==== 収納量（作者の指示 2026-12-26「全ての収納や箱パーツに収納量を設定する」） ====
   ・収納・箱・袋・棚・缶・樽の部品1つに入る量は、全部このファイルで決める。新しい箱の部品を足したら、ここに1行足す（表にない部品は、入る量なし）。
   ・量は [小口の荷物(t), 食べ物(食), 液体(kL), 燃料(kL)]。燃料はエンジンのある車両だけ。コンテナ・鉱石箱・液体タンク・冷蔵庫などは calcStats・foodCap で数え、二重に数えない。STO0 は、その量を画面に出すためだけの表。
   ・量の決まり（作者の指示 2026-12-28「積荷パーツの容量を統一的に考えてバランスを整える」「装甲やパーツ扱いのもので積載重量が設定されているものを、大きさとのバランスで決まるようにする」）：外の大きさ（m³）× 種類ごとの割合（STOR）。
     コンテナ・荷箱 1m³に約1t／液体のタンク 0.83kL（樽は丸い分を引く）／鉱石の箱 中の広さ×2t／むき出しで積む荷（壁の荷物棚・荷台・ケース・缶）0.5t／閉じた物入れ・屋根の荷物・二輪のかばん 0.3t／車内の棚・机 0.1〜0.2t
     外に付ける部品（壁・屋根・後部・裾・バギー・二輪）は、数字を書かず、大きさと種類だけを書く。大きさや高さを変えると、量も値段も一緒に変わる。
   ・値段は js/price.js の PX.sto（旅のときだけ。荷物1tあたり200Cr）。econ.js のすぐ後に読む ==== */
// 種類ごとの割合（1m³あたり）：c 閉じた物入れ・o むき出しで積む荷・w 水の樽・f 燃料の樽・g 角の燃料缶
const STOR={c:[.3],o:[.5],w:[0,0,.556],f:[0,0,0,.556],g:[0,0,0,.83]},stoR=x=>x>=1?Math.round(x*20)/20:x>=.1?Math.round(x*100)/100:Math.round(x*200)/200||Math.round(x*1000)/1000;
const stoV=(k,v)=>[0,1,2,3].map(i=>stoR((STOR[k][i]||0)*v));
// 面に付ける閉じた物入れは、小・中・大の外の大きさ（SPG の z。幅×高さ×奥行き）から決める
function stoVol(k,z){const g=Object.values(SPG).find(g=>g.k[k]),q=g&&g.z['sml'.indexOf(z)];return q?stoV(k==='uz_keg'?'w':'c',q[0]*q[1]*q[2]):[0];}
// 外壁に付ける棚と荷台（ARM）：[種類, 奥行き, 中身の高さの上限]。幅は1マス。高さは「低・中・高」で変わる
const STOW={caserack:['o',.53,9],jerry:['o',.53,9],overhang:['o',1.03,9],mesh:['o',.35,9],cases:['c',.46,1.35],toolrack:['c',.22,1.1]};
function stoArmH(st,h){const D=STOW[st];if(!D)return null;const q=stoV(D[0],D[1]*Math.min(h,D[2]));if(st==='jerry')q[3]=stoR(PX.refine.can*h/1.67);return q;}
const stoArm=(st,hl)=>{if(!STOW[st])return null;const q=armRange(st,hl==null?1:hl);return stoArmH(st,q[1]-q[0]);};
// 外壁に貼るケースの棚（WARM の rack）：1段の高さ × 奥行き th
const stoWarm=id=>{const w=WARM[id];return w&&w.cat==='rack'?stoV('o',WSBAND*w.th):null;};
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
 // 大型ブロック・バス・バギーの部品（BKT）：[種類, 部品の中で入れ物が占める割合（省くと全部）]。大きさは BKT の def
 b:{vq_pack:['c'],ht_sil:['c',.5],hs_can:['o'],hs_bx1:['c'],hs_cas:['c'],hs_rck:['o',1.6],vl_tbox:['c'],vl_cans:['g',.6],ck_sbx:['c'],ck_load:['c'],v_skir_c:['o'],v_skib_c:['c'],v_skib_g:['c'],v_skib_x:['c'],v_skir_x:['w'],v_load_c:['c'],v_load_x:['w',.1],bg_tank:['f'],bg_r_rack:['c'],bg_t_shelf:['o',3.3],bg_c_can:['g'],bg_c_box:['c'],bg_c_bag:['c'],
  bg_x_cyl:['f'],bg_x_door:['c'],bg_x_rib:['c'],bg_x_box:['c'],bg_t_pods:['c',.5],bg_t_tub:['c'],bg_t_rail:['c'],bg_t_boat:['c'],bg_b_tall:['c',.07],bg_b_box:['c',.07],bg_b_line:['c',.07],bg_b_step:['c',.07],bg_b_pick:['c',.07],bg_fc_tank:['f',.35]},
 // 屋根の収納箱・荷物・荷台（CFG.horo）：囲んだ広さ × 高さ × 0.3t × この割合（寝袋は軽いので半分）。むき出しの荷台も、屋根の上は高く積めないので0.3t
 h:{sb_lamp:1,sb_sleek:1,sb_twin:1,lg_long:1,lg_tall:1,lg_roll:.5,lg_mix:1,rk_cage:1,rk_two:1,rk_truss:1,rl_bed:1},
 // 後部（CFG.rear）：[種類, 幅1mあたりの大きさ(m³)]
 r:{bins:['c',.65],deck:['o',1.34],fuel:['f',.9]},
 // 二輪・トライクの小物（CFG.cyac）：[種類, 大きさ(m³)]。かばんと箱は左右の合計
 c:{troll:['c',.01],tbag:['c',.034],bags:['c',.054],cases:['c',.084],rack:['c',.06],roll:['c',.0175]}};
for(const k in STO.b){const D=BKT[k]&&BKT[k].def,q=STO.b[k];if(D)STO.b[k]=stoV(q[0],D[0]*D[1]*D[2]*(q[1]||1));else delete STO.b[k];}
for(const k of['r','c'])for(const i in STO[k])STO[k][i]=stoV(...STO[k][i]);
for(const k in STO.b)if(BKT[k])delete BKT[k].dk; // 入れ物になった部品には「飾り」と出さない
const STO0={i:{crates:[.5,30],cargo:[CAPX.cbox,100],fridge:[0,80],shelf:[0,50],pantry:[0,60],freezer:[0,120],cooler:[0,20]}};
const stoMul=(q,k)=>q?[0,1,2,3].map(i=>(q[i]||0)*k):null,stoAdd=(a,b)=>a&&b?a.map((v,i)=>v+(b[i]||0)):a||(b?stoMul(b,1):null),stoCube=s=>clamp(Math.pow(+s||1,3),.05,27);
const stoItem=o=>stoMul(STO.i[o.t],stoCube(o.sc));
// 面の小物：名前の終わりの _s・_m・_l が大きさ。量は、重さと同じ割合で小さくする
function stoAtt(id,sc){const m=/^(sp_\w+?)(?:_([sml]))?$/.exec(id),r=m?m[1]:id,q=STO.a[r];if(!q)return null;if(r.startsWith('sp_')&&r!=='sp_')return stoMul(stoVol(r.slice(3),m&&m[2]||'m'),stoCube(sc));const A=ATTS[id],B=ATTS[r+'_l'];return stoMul(q,(m&&A&&B&&B.wt?clamp(A.wt/B.wt,.05,1):1)*stoCube(sc));}
const stoBs=s=>{const E=s&&EDGET[s.e];if(!E)return null;if(E.layer==='att')return stoAtt(E.st,s.sc);if(E.warm!=null)return stoMul(stoWarm(E.warm),stoCube(s.sc));if(E.layer==='arm'&&STOW[E.st])return stoMul(stoArmH(E.st,WSBAND*((s.hl==null?1:s.hl)+1)),stoCube(s.sc));return null;};
function stoBk(B){const q=B&&STO.b[B.s],d=q&&BKT[B.s].def;return q?stoMul(q,d?clamp(Math.abs(B.a*B.b*B.h)/(d[0]*d[1]*d[2])||1,.05,27):1):null;}
// 屋根の物の高さ：荷台は0.7、ほかは群れごとの初めの高さ。形を作る所（rkBuild・fgBuild）と同じ範囲に収める
const stoHm=r=>{const G=FGK[FGOF[r.s]];return G?clamp(+r.hm||G.d,G.a,G.b):clamp(+r.hm||.7,.3,2);};
const stoHoro=r=>STO.h[r.s]?stoV('c',(Math.abs(r.i1-r.i0)+1)*(Math.abs(r.j1-r.j0)+1)*stoHm(r)*STO.h[r.s]):null;
// 車両の収納の部品を1つずつ渡す。o＝{items,CFG,A,T,W}（今の車両でも、保存の形でも同じ）
function stoEach(o,f){const C=o.CFG||{},off=K=>!!(C.endT&&C.endT[K]&&C.endT[K].off);
  for(const it of o.items||[]){const q=stoItem(it);if(q)f(q,ITEMS[it.t].name,'i'+it.t,it.t);}
  for(const M of o.T||[])for(const [,v] of M||[])for(const b in v||{})if(v[b]&&v[b].t){const q=stoAtt(v[b].t,v[b].sc);if(q)f(q,ATTS[v[b].t].name,'a'+v[b].t);}
  for(const M of o.A||[])for(const [,v] of M||[]){const q=v&&stoArm(v.st,v.h);if(q)f(q,(ARMSTYLES[v.st]||{}).name||'外壁の棚','w'+v.st);}
  for(const M of o.S||[])for(const [,v] of M||[])if(v&&v.wa)for(const b of v.wa)for(const id of b||[]){const q=stoWarm(id);if(q)f(q,WARM[id].name,'k'+id);}
  for(const s of C.bs||[]){const q=stoBs(s);if(q)f(q,EDGET[s.e].name,'s'+s.e);}
  for(const B of C.bk||[]){const q=stoBk(B);if(q)f(q,BKT[B.s].n,'b'+B.s);}
  (Array.isArray(C.horo)?C.horo:[]).forEach((r,k)=>{const q=r&&!off('h'+k)&&stoHoro(r);if(q)f(q,HOROS[r.s]&&HOROS[r.s].n||HOROS[r.s]||'屋根の荷台','h'+r.s);});
  if(STO.r[C.rear]&&!off('R'))f(stoMul(STO.r[C.rear],clamp(o.W||4,1,8)),REARS[C.rear]+'（後部）','r'+C.rear);
  if(o.cy&&Array.isArray(C.cyac))for(const k of C.cyac)if(STO.c[k])f(stoMul(STO.c[k],1),CYAC[k],'c'+k);}
// 今の車両の合計：{s 小口(t), f 食べ物(食), lq 液体(kL), fu 燃料(kL)}。calcStats（vehicle.js）が呼び、STATS.sto に入れる
function stoAll(){let t=[0,0,0,0];stoEach({items,CFG,A:ARM,S:SKIN,T:ATT,W,cy:cyKind()},q=>{t=stoAdd(t,q);});return{s:t[0],f:Math.round(t[1]),lq:t[2],fu:t[3]};}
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
  if(SELS&&SELS.wall&&SELS.wall.c){const c=SELS.wall.c;if(c.kind==='wa')return stoWarm(c.id);if(c.kind==='att')return stoAtt(c.v.t,c.v.sc);if(c.kind==='arm')return stoArm(c.v.st,c.v.h);return null;}
  let t=null;const X=new Set();for(const o of items)if(selSet.has(o.id)){const q=stoItemAll(o);if(q){t=stoAdd(t,q);if(q.x)X.add(q.x);}}if(t&&X.size)t.x=[...X].join('・');return t;}catch(e){return null;}}
// 棚のボタンの部品に入る量（道具の名前から）
function stoTool(t){const h=/^(?:horo|rack|fg)_(\w+)$/.exec(t),E=EDGET[t];if(h&&STO.h[h[1]])return Object.assign(stoHoro({s:h[1],i0:0,i1:0,j0:0,j1:0}),{per:1});if(ITEMS[t])return stoItemAll({t});if(!E)return null;
  if(E.layer==='att')return stoAtt(E.st);if(E.layer==='arm')return stoArm(E.st,armHl);if(E.warm!=null)return stoWarm(E.warm);return null;}
{const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);try{document.querySelectorAll('#items button[data-tool],#items button[data-bks]').forEach(b=>{if(b.querySelector('.stq'))return;const q=b.dataset.bks?STO.b[b.dataset.bks]:stoTool(b.dataset.tool),s=stoTxt(q);if(!s)return;const e=document.createElement('small');e.className='stq';e.textContent='入る量 '+s+(q.per?'／マス':'');b.appendChild(e);});}catch(e){console.warn(e);}return r;};}
{const _s=selWinRender;selWinRender=function(){const r=_s.apply(this,arguments);const box=document.getElementById('adjSel');if(!box)return r;const o=box.querySelector('.stl'),s=stoTxt(stoSel());if(o)o.remove();if(s){const e=document.createElement('div');e.className='stl';e.textContent='入る量：'+s;box.prepend(e);}return r;};}
document.head.append(Object.assign(document.createElement('style'),{textContent:'.stq{color:#a9d6c8!important}#adjSel .stl{flex:1 0 100%;font-size:14px;line-height:1.5;padding:4px 2px;color:#a9d6c8}'}));
/* ---- 値段（旅のときだけ）：前から値段のある物は、今までの値段のまま ---- */
{const _c=ecCount;ecCount=function(o){const R=_c.apply(this,arguments),P=PX.sto;stoEach({items:o.items,CFG:o.CFG,A:o.A,S:o.S,T:o.T,W:o.W,cy:o.CFG&&o.CFG.frm},(q,n,id,it)=>{if(it&&ecItem(it,1))return;const p=Math.round((q[0]*P.t+q[1]*P.food+(q[2]+q[3])*P.kL)/5)*5;if(!p)return;const k='st:'+id+':'+p;(R[k]||(R[k]=[0,p,String(n).replace(/<.*$/,'')]))[0]++;});R._sto=[0,0,''];R._sto2=[0,0,''];R._sto3=[0,0,''];return R;};}
// 収納量が付く前から載せていた物の代金は取らない（下取りもしない）
{const _d=ecDiff;ecDiff=function(now){const b=ECO&&ECO.base;now=now||ecNow();if(b&&!b._sto){b._sto=[0,0,''];for(const k in now)if(k.startsWith('st:')&&!b[k])b[k]=now[k].slice();}
  // 量をそろえ直した 2026-12-28：値段が名札に入っているので、前から載せていた物を1度だけ新しい名札に付け替える（代金も下取りも無し）
  if(b&&!b._sto2){const G=ECO.guild||{},id=k=>k.slice(0,k.lastIndexOf(':'));b._sto2=[0,0,''];for(const k in b)if(k.startsWith('st:')&&!now[k]){const n=Object.keys(now).find(q=>id(q)===id(k));delete b[k];if(n&&G[k]){G[n]=(G[n]||0)+G[k];delete G[k];}}for(const k in now)if(k.startsWith('st:'))b[k]=now[k].slice();}
  // 外に付ける部品の量も大きさで決める形にした 2026-12-28：壁の荷物棚とケースの棚の名札（w:・rackw）もここにまとめた。代金も下取りも無し
  if(b&&!b._sto3){const G=ECO.guild||{},pre=k=>k==='rackw'?'st:k':/^w:(caserack|jerry|overhang):/.test(k)?'st:w'+k.split(':')[1]+':':k.startsWith('st:')?k.slice(0,k.lastIndexOf(':')+1):null,g={};b._sto3=[0,0,''];
    for(const k in G){const p=pre(k);if(p&&!(k.startsWith('st:')&&now[k])){g[p]=(g[p]||0)+G[k];delete G[k];}}for(const k in b)if(pre(k))delete b[k];
    for(const k in now)if(k.startsWith('st:')){b[k]=now[k].slice();for(const p in g)if(g[p]>0&&k.startsWith(p)){const t=Math.min(g[p],Math.max(0,now[k][0]-(G[k]||0)));if(t){G[k]=(G[k]||0)+t;g[p]-=t;}}}}
  return _d.call(this,now);};}
calcStats();
