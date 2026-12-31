'use strict';
/* ==== バギーとバスの部品を、使う場所の分類へ分ける（作者の指示 2026-12-26「バギーのパーツを適切なカテゴリに分配し直す。古いRVやバスのパーツを新しいものに置き換えて適切なカテゴリに分配し直す」） ====
   前は全部が「外壁→大型ブロック」に車両ごとの見出しで並び、336個になっていた（バギーの物は「車台→大きさ・形」にも同じ物が並んでいた）。
   今は、正面・ボンネット・バンパー・後部・車体の板・屋根・窓・灯り・付属品・エンジン・積荷の、同じ使い道の物が並ぶ分類に入れる。大型ブロックに残るのは、箱・傾斜・曲面などの元の形だけ。
   BKH＝見出し：[分類, 部品の名前（v_ と bg_ を除かない）]。部品の BKT.g を見出しに書き換えるので、選んだ物の小窓の「形」の一覧も同じ分け方になる。
   貼り方・動かし方・保存は変わらない。新しい部品（v_ か bg_）を足したら、ここにも足す（無い物は、大型ブロックの「そのほか」に出る） */
const BKX=(...a)=>a.flatMap(k=>k.endsWith('*')?['c','g','x'].map(t=>k.slice(0,-1)+t):[k]);
// 見出しは、前からある物を使う（同じ名前の見出しは、js/shelf-cat.js の最後で1つにまとめる）。新しい見出しを作るときは、必ず先に作者に聞く（作者の指示 2026-12-26「作るときは必ず聞いてからにして」）
const BKH={
  'バスの正面の窓':['正面操縦席',BKX('ht_slt','cf_whl','vq_vis','hs_win','hs_vis','hs_pil','vl_visor','ck_win','v_glass','v_brow','v_win_*')],
  '正面操縦席（操縦室ごと）':['正面操縦席',Object.keys(BKT).filter(k=>/^bg_fc_/.test(k))],
  'バギー用の操縦席の正面':['正面操縦席',Object.keys(BKT).filter(k=>/^bg_cf_/.test(k))],
  'ボンネットの形':['ボンネット',BKX('cn_gla','cn_prw','cn_hed','vq_nsb','vq_nst','ht_glc','hh_prw','cf_bow','cf_rmp','hs_nose','vl_beak','ck_nose','ck_bow','vl_jaw','v_panel','v_grille','v_nose_*','bg_nose','bg_hood','bg_scp','bg_grh','bg_grv')],
  ...Object.fromEntries(CWG.map(g=>[g,[g,Object.keys(CWK).filter(k=>BKT[k].g===g)]])), // 二輪の部品（js/free-parts.js。棚はそちらで並べる）
  'バンパー':['バンパー',BKX('hs_bpc','hs_bpe','v_bump','v_bump_*','bg_bar','bg_hoop','bg_bull','bg_b_roll','bg_b_claw','bg_b_cage','bg_winch','bg_skid')],
  '後部の形':['後部',BKX('cn_tail','cn_strn','vq_tail','ht_rear','cf_stn','hs_gt','hs_rbm','vl_rear','ck_jet','v_glassb','v_gate','v_back_*','bg_t_cowl','bg_h_back','v_bumpr','v_tail_*','bg_t_tow')],
  '羽根と背の荷台':['後部',BKX('bg_t_wlo','bg_t_whi','bg_t_tub','bg_t_rail','bg_t_boat','bg_t_pods','bg_t_tower','bg_b_tail')],
  '吸気・排気・冷やす物':['配管・排気',BKX('vq_noz','ht_muf','cf_fun','hs_pipe','hs_fin','vl_exh','vl_pipe','hs_cyl','hs_dsc','hs_fan','ck_vent','ck_stb','gd_eng','bg_pipe','bg_x_muf','bg_t_twin','bg_t_int','bg_t_snk','bg_pod','bg_t_rad')],
  '電池':['エンジン',['bg_batt']],
  '胴まるごと':['胴体',BKX('cn_cpf','cn_cpb','cn_bly','bg_b_salt','ck_hlf','ck_hlm','ck_hle','ck_shl','ck_she','gd_hull','gd_front','gd_hip','bg_b_hull','bg_b_farm','bg_b_beet','bg_b_tall','bg_b_box','bg_b_line','bg_b_bar','bg_b_step','bg_b_pick')],
  '横の板':['車体の板',BKX('cn_flk','cn_fl2','cn_fl3','cn_end','cn_en2','cn_rib','cn_hsd','cn_hsw','vq_side','vq_sidw','ht_side','ht_sidw','ht_slat','cf_sup','cf_sud','cf_end','cf_wal','hs_wdr','hs_wpl','hs_frm','hs_cag','hs_cgs','vl_arm','vl_armw','ck_rec','ck_hat','ck_strp','ck_gap','gd_side','v_side_*','bg_p_pl','bg_p_lou','bg_p_num','bg_p_bead','bg_p_door','bg_p_pat','bg_p_cl','bg_p_net','bg_h_side')],
  '裾の板':['車体の板',BKX('cn_skt','cn_kel','vq_chin','ht_sil','cf_hul','cf_huw','cf_fnd','hs_skp','hs_ske','hs_stp','vl_mech','ck_net','ck_ring','ck_flt','v_skirt','v_skir_*','v_skib_*','bg_p_sill','bg_nerf')],
  '泥よけ':['車体の板',BKX('cn_fen','cn_fnh','ht_fen','hh_trk','hh_tre','cf_pod','cf_pde','v_arch','v_arch_*','bg_f_flat','bg_f_body','bg_f_cyc','bg_f_snake','bg_f_step','bg_f_drop','bg_f_arm')],
  '屋根':['屋根',BKX('cn_roof','cn_ro2','cn_ro3','cn_vrt','cn_dek','cn_ddk','vq_deck','ht_deck','cf_rof','hs_cgt','hs_bem','vl_dkg','vl_dkl','vl_rail','ck_roof','ck_lid','v_roof','v_roofe','v_roof_*','v_roofe_*','bg_r_plate','bg_r_net','bg_r_cloth','bg_b_can','bg_r_hoop')],
  '屋根に載せる物':['屋根',BKX('cn_cry','cn_lok','hs_rck','hs_cas','hs_bx1','hs_rol','ck_sbx','v_load_*','bg_r_rack','bg_r_pod','bg_r_long','bg_r_dome')],
  '窓':['窓',BKX('v_tri','bg_w_glass','bg_w_net','bg_h_fore')],
  '壁や面に付ける灯り':['灯り',BKX('vl_eye','hs_wlt','ck_light','v_head','v_tail','v_sig','bg_lamp','bg_lpost','bg_lrow','bg_t_lamp','bg_k_twin','bg_k_orb','bg_x_nine')],
  '旗':['付属品',['bg_c_flag',...['sea','black','spider'].flatMap(k=>['bg_m_fl_'+k,'bg_m_pl_'+k])]],
  '鏡':['鏡・アンテナ・見張り',BKX('hs_mir','v_mir','v_mirr_*','bg_c_mir','bg_k_flap')],
  'アンテナ':['鏡・アンテナ・見張り',BKX('ck_spire','gd_ant','bg_c_ant','bg_k_dish')],
  'カメラと見張り':['鏡・アンテナ・見張り',BKX('cn_stk','vq_eye','gd_eye','bg_k_scp','bg_k_bot')],
  '車体の横や面に付ける武器':['武装',BKX('cn_lgn','cn_skg','cn_sgn','vq_gun','ht_gun','hh_gun','cf_gun','vq_smk','vl_gun','ck_gun','bg_k_mg','gd_gunr','gd_gunl','gd_mis','gd_smoke')], // 警備の二脚車両（js/guard-parts.js）
  '車体にくくる荷物':['くくる荷物',BKX('vq_pack','ht_tyr','cf_anc','vl_tbox','vl_cans','hs_can','ck_load','vl_rope','vl_ring','ck_wch','hs_lad','gd_can','gd_roll','bg_tank','bg_t_spare','bg_t_shelf','bg_c_can','bg_c_box','bg_c_roll','bg_c_bag','bg_c_rope','bg_c_shov','bg_c_lad','bg_x_cyl','bg_x_box','bg_x_door','bg_x_rib')]};
const BKHX='そのほか';
for(const [g,[,A]] of Object.entries(BKH))for(const k of A)if(BKT[k])BKT[k].g=g;
{const base=BKGROUPS.slice(0,7);for(const k in BKT)if(!base.includes(BKT[k].g)&&!BKH[BKT[k].g])BKT[k].g=BKHX;BKGROUPS.length=0;BKGROUPS.push(...base,...Object.keys(BKH),BKHX);}

/* ---- 分類の場所 ---- 「外壁」に、車体の板と屋根を足す */
{const g=PGROUPS.ext.find(x=>x[1].includes('ブロック'));g[1].splice(g[1].indexOf('外壁'),0,'車体の板','屋根');g[1].unshift('胴体');TABS.ext.push('胴体','車体の板','屋根');}
// 見出しを出す分類。今の画面（街の建物・家）にその分類が無いときは、大型ブロックに出す
const bkTabOf=g=>{const t=BKH[g]?BKH[g][0]:'ブロック';return t==='ブロック'||PGROUPS.ext.some(x=>x[1].includes(t))?t:'ブロック';};
bkHome=B=>B&&BKT[B.s]?bkTabOf(BKT[B.s].g):'ブロック';
// 同じ物が正面操縦席の一覧にもある物は、二重に出さない：バギー（操縦室なし）では一覧を押すと鼻に付き、ほかの車両では操縦席の正面に付く
// バンパーは、ふつうのバンパーの一覧に並ぶ（js/bump-more.js）。ここには出さない
const bkDup=g=>CWG.includes(g)||g==='バンパー'?true:g==='バギー用の操縦席の正面'?!(bgOn()&&bgCk()):g==='正面操縦席（操縦室ごと）'?bgOn()&&!bgCk():false,bgCk=()=>items.some(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit);
function bkShelf(t){let h='';for(const g of BKGROUPS){if(bkTabOf(g)!==t||t==='ブロック'||bkDup(g))continue;const K=Object.keys(BKT).filter(k=>BKT[k].g===g);if(!K.length)continue;if(bgOn())K.sort((a,b)=>b.startsWith('bg_')-a.startsWith('bg_'));
    h+=SEP(g)+K.map(k=>{const u=bkIcon(k),T=BKT[k];return`<button class="it${tool==='blkAdd'&&BKS.s===k?' on':''}" data-bks="${k}">${u?`<img src="${u}" style="width:46px;height:34px;object-fit:contain;display:block;margin:0 auto 2px">`:''}${T.n}<small>${(k.startsWith('v_')?'バス':BKT[k].tw?'':k.startsWith('gd_')?'二脚':k.startsWith('bg_m_')?'漠族':'バギー')+(T.dk?'・飾り':'')+(BGWN[k]?'・'+ecItem(BGWN[k][1],1).toLocaleString()+'Cr':'')}</small></button>`;}).join('');}return h;}
// 今までの一覧のあとに続ける。バギーのときは、合う物が先に見えるよう前に出す
for(const t of new Set(Object.values(BKH).map(v=>v[0]))){const _e=EXTTABS[t];EXTTABS[t]=function(){const a=_e?_e.apply(this,arguments):'',s=bkShelf(t);return bgOn()?s+a:a+s;};}
EXTTABS['ブロック']=(f=>function(){// 大型ブロックには、ここに出す見出しだけを残す
  const G=BKGROUPS.slice();BKGROUPS.length=0;BKGROUPS.push(...G.filter(g=>bkTabOf(g)==='ブロック'&&Object.keys(BKT).some(k=>BKT[k].g===g)));try{return f.apply(this,arguments);}finally{BKGROUPS.length=0;BKGROUPS.push(...G);}})(EXTTABS['ブロック']);
// 車体を包む殻（箱形RVの裾・トラックの車体・バスの細い車台・舟形）は、ボンネットから「胴体」へ（作者の指示 2026-12-26「バスやRV、バギーの胴体パーツなども正しいカテゴリに移す」）
{const cut=h=>{const m=SEP('車体を包む殻'),i=h.indexOf(m);return i<0?[h,'']:[h.slice(0,i),h.slice(i)];},_b=EXTTABS['ボンネット'],_p=EXTTABS['胴体'];let keep='';
  EXTTABS['ボンネット']=function(){const h=_b.apply(this,arguments),i=h.lastIndexOf(SEP('ボンネットの形'))/* 貼る部品の方（あとに続く） */,s=SEP('車体を包む殻'),j=h.indexOf(s);if(j<0)return h;const e=i>j?i:h.length;keep=h.slice(j,e);return h.slice(0,j)+h.slice(e);};
  EXTTABS['胴体']=function(){EXTTABS['ボンネット']();const p=_p.apply(this,arguments);return bgOn()?p:keep+p;};}
// 棚の置き場所を、使い道に合わせる：車台の幅いっぱいの前の形（顔や舳先）は「ボンネット」の中の見出しにまとめる（作者の指示 2026-12-31。前は「正面操縦席」に置いていた）、前面の傾斜装甲は「バンパー」、後部グリルは「後部」
{const but=(h,at,ok)=>{const O=[],r=h.replace(new RegExp('<button class="it"[^>]*data-'+at+'="([^"]*)"[\\s\\S]*?<\\/button>','g'),(m,k)=>ok(k)?(O.push(m),''):m);return[r,O.join('')];},E=EXTTABS,_b=E['ボンネット'],_o=E['小物'],_n=E['バンパー'],_r=E['後部'];
  E['ボンネット']=function(){const [h,f]=but(_b.apply(this,arguments),'bon',bmFull),i=h.indexOf(SEP('ボンネットの長さ')),a=f?SEP('車体の前の形（車台の幅いっぱい）')+f:'';return i<0?h+a:h.slice(0,i)+a+h.slice(i);};
  const fr=k=>k==='glacis',re=k=>k==='grille';E['小物']=function(){return but(_o.apply(this,arguments),'acc',k=>fr(k)||re(k))[0];};
  E['バンパー']=function(){return _n.apply(this,arguments)+SEP('バンパー（車台の正面）')+but(_o(),'acc',fr)[1];};E['後部']=function(){return _r.apply(this,arguments)+SEP('後部の形')+but(_o(),'acc',re)[1];};}
/* ---- 塗装：貼った部品も、並んでいる分類と同じ場所として塗る（作者の指示 2026-12-26「正面のパーツとして配置されているのに扱いが正面パーツとは違うものを修整」）。前は、正面に貼った顔やバンパーも全部「ブロック」で、「前後」を塗っても色が変わらなかった ----
   正面・ボンネット・バンパー・後部＝「前後」、胴体・板・屋根・窓＝「外壁・車台」、灯り・鏡・旗・吸気や排気＝「取り付け」、荷物＝「積荷」。箱などの元の形と電池は「ブロック」のまま。1つずつ塗る「ブロック」の道具は、今までどおり、貼った物なら何でも塗れる */
const PCBK={'正面操縦席':'ends','ボンネット':'ends','バンパー':'ends','後部':'ends','胴体':'wall','車体の板':'wall','屋根':'wall','窓':'wall','壁の装甲':'ap','付属品':'at','積荷':'cargo','二輪の部品':'at','二輪の小物':'at'},pcatBk=B=>PCBK[bkHome(B)]||'bk';
const pcatBks=t=>(CFG.bk||[]).filter(B=>B&&pcatBk(B)===t);
{const _a=pcatAll;pcatAll=function(t,v){let n=t==='bk'?0:_a.apply(this,arguments);if(t!=='face')for(const B of pcatBks(t)){bkSetPaint(B,v);n++;}return n;};
  const _c=pcatCount;pcatCount=function(t){if(t==='bk')return pcatBks(t).length;const n=_c.apply(this,arguments);return n<0?n:n+pcatBks(t).length;};}
// 「前後」の、1つずつ塗る道具：貼った正面やバンパーも、押せば塗れる
{const _t=tap;tap=function(x,y){if(tool==='cabPaint'&&editMode==='ext'&&PTAB()&&editable()){const b=bkPickB(x,y),o=pickItemRay(x,y);if(b&&CFG.bk[b.k]&&pcatBk(CFG.bk[b.k])==='ends'&&!(o&&PIRT<b.t-.02)){ptSync();pushHist();const B=CFG.bk[b.k];bkSetPaint(B,EPC);CFG.pcat=JSON.parse(JSON.stringify(PB.C||{}));changed(true);buildPalette();toast(`「${BKT[B.s].n}」を${EPC?'塗りました':'元の色に戻しました'}`);return;}}return _t.apply(this,arguments);};}
