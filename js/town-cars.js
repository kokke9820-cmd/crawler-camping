'use strict';
/* ==== ヴァラの軽四脚戦車・ハルシャの四輪中型戦車・チャルカムの四履帯の大型貨物兼戦車の組み立て（作者の指示 2026-12-29） ====
   部品は js/town-form2.js（形）と js/town-walkers.js（登録）。どれも、貼る部品を並べただけの物。town-legs.js の後に読む */
// 軽い脚：六脚の盾の脚と同じ作りで、節を細く、ひざを高くする
{const T={n:'細い盾の脚',sm:'高いひざ・細く長いすねの盾',ang:[30,-101,-19],len:[2.35,3.7,.34],w:[.78,.84,.92],col:VLC.R,foot:'pad',ua:'vtower',fh:.42},O=Object.entries(LEGT);for(const[k]of O)delete LEGT[k];for(const[k,v]of O){LEGT[k]=v;if(k==='vl_tower')LEGT.vl_lite=T;}}
const twCarEnd=B=>{CFG.bk=B;buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();},
 twRow=(B,k,wz,xs,q)=>{for(const x of xs)for(const s of[1,-1])twAt(B,k,wz,s,Object.assign({},q,{d:[x,(q&&q.d||[0,0,0])[1],(q&&q.d||[0,0,0])[2]]}));};
// ヴァラの軽四脚戦車
function twLite(){const c=twPc(VLC.R,'#b9a88a',TFI.c);svArt({L:5,W:2,col:VLC.R,rm:[[0,0,4,1,2]],nn:1,it:[['bridge2',4,0,1,{pc:c}],['bed',1,0,0,{pc:twPc('#8a6a5e','#b9a88a','#5a4a42')}],['lamp',3,1]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';CFG.marker=false;const B=[],a=(k,s,q)=>twAt(B,k,1,s||1,q);for(const s of[1,-1]){a('vq_side',s);a('vq_sidw',s,{d:[1.65,0,0]});a('vq_side',s,{d:[3.3,0,0]});a('vq_noz',s);a('vq_smk',s);a('vq_pack',s,{d:[-.1,0,0]});}
  for(const i of[0,1,2])a('vq_deck',1,{d:[1.65*i,0,0]});for(const k of['vq_nsb','vq_nst','vq_chin','vq_eye','vq_vis','vq_tail','vq_gun'])a(k,1,k==='vq_eye'?{d:[0,.1,0]}:null);for(const s of[1,-1])a('vl_ring',s,{d:[-1.24,.3,-.5]});
  twWa(['plates']);for(const s of[1,-1])for(const i of[0,1])a('vl_mech',s,{d:[.12+2.35*i,-.05,-1]});CFG.legs={on:true,t:'vl_lite',sz:1,n:4,at:'side',P:[[0,-1,-30],[0,2,-30],[4,-1,30],[4,2,30]].map(([i,j,a])=>i?{i,j,a}:{i,j,a,pz:{hip:1.45,thigh:1.75,knee:1.65,shin:1.75,ankle:1.6,end:1.5,toe:1.45,ram:1.4}})};twCarEnd(B);}// 後ろ足は太く（作者の指示 2026-12-29）
// ハルシャの四輪中型戦車
function twTank(){const c=twPc(HSC.EA,HSC.BL,TFI.c);svArt({L:7,W:3,col:HSC.EA,rm:[[0,0,6,2,2]],nn:1,ti:{t:'military',ac:HSC.EA,lift:-1.0,P:[[5,2.3,.95,.55],[1,2.3,.95,.55]]},it:[['bridge2',6,0,1,{pc:c}],['gunner',4,1,1,{pc:c}],['bed',1,0,0,{pc:HSP.bed}],['repair',3,0,2],['generator',0,2,0,{pc:HSP.generator}],['lamp',4,2]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';CFG.marker=false;const B=[],a=(k,s,q)=>twAt(B,k,1.5,s||1,q);for(const s of[1,-1]){for(let i=0;i<4;i++)a(i===1||i===2?'ht_sidw':'ht_side',s,{d:[1.75*i,0,0]});for(const x of[1.5,5.5])a('ht_fen',s,{d:[x,.68,.36]});a('ht_sil',s,{d:[2.55,.02,.1]});}
  for(let i=0;i<4;i++)a('ht_deck',1,{d:[1.75*i,0,0]});for(const k of['ht_glc','ht_slt','ht_rear','ht_gun'])a(k);{const g=B[B.length-1];g.a=r3(g.a*1.16);g.b=r3(g.b*1.2);g.h=r3(g.h*1.08);g.o[0]=r3(g.o[0]+.2);}for(const s of[1,-1]){a('hs_bx1',s,{d:[s>0?4.4:.35,1.24,.33]});a('hs_mir',s,{d:[-2.0,.15,-.5]});a('hs_wlt',s,{d:[.35,.13,.9]});}a('hs_cyl',1,{d:[-.35,-.32,.06]});a('hs_dsc',1,{d:[2.15,.35,-.22]});a('hs_rol',1,{d:[-5.25,.06,0]});a('ht_slat',-1,{d:[5.25,.98,-.5]});a('hs_bpc',1,{d:[-1.38,.3,0]});
  a('ht_slat',1,{d:[.05,0,0]});a('ht_tyr',-1,{d:[.2,.35,.1]});a('ht_muf',-1,{d:[3.2,.0,0]});a('hs_can',1,{d:[-.3,.5,0]});a('hs_lad',-1,{d:[-1.02,-.5,.75]});
  for(const q of CFG.tires.P)delete q.fa;twWa(['plates','plates']);twCarEnd(B);}
// チャルカムの四履帯の大型貨物兼戦車
function twFerry(){const c=twPc(CKH.H,CKH.W,TFI.c);svArt({L:14,W:6,col:CKH.W,rm:[[10,1,12,4,2],[0,1,2,4,2]],nn:1,en:[{t:'v8',i:1,j:2,r:0},{t:'v8',i:8,j:2,r:0}],it:[['bridge4',11,1,1,{pc:c}],['gunner',10,2,1,{pc:c}],['bed',0,1,0,{pc:twPc('#a89a7c',CKH.H,'#5a4a42')}],['repair',2,1,2],['generator',0,4,0],['tank',1,4,0],['lamp',2,4]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';CFG.marker=false;Object.assign(CFG,{trk:'tank',wr:.5,clear:1.05,under:false,trackCustom:true});CFG.tracks=[];for(const[x0,x1]of[[-6.9,-.9],[.9,6.9]])for(const s of[1,-1])CFG.tracks.push({x0,x1,z0:s>0?3.12:-4.42,z1:s>0?4.42:-3.12,u:1});
  items.push({id:nextId++,t:'bc_dry_0',i:3,j:1,r:0,lv:0,pc:c});for(const[j,k]of[[1,'#6f8584'],[2,'#b0a68d'],[3,'#8a6f5a'],[4,'#6f8584']])items.push({id:nextId++,t:'cargo3',i:7,j,r:0,lv:0,pc:twPc(k,'#4b5357',TFI.c)});
  const B=[],a=(k,s,q)=>twAt(B,k,3,s||1,q);for(const s of[1,-1]){for(let i=0;i<6;i++)a(i===1||i===4?'cf_huw':'cf_hul',s,{d:[2.334*i,0,0]});a('cf_bow',s,{d:[14,0,0]});a('cf_stn',s);
    for(const x of[.0,7.8]){for(const i of[0,1])a('cf_pod',s,{d:[x+.75+2.36*i,0,0]});a('cf_pde',s,{d:[x+.75+4.72,0,0]});a('cf_pde',s,{ex:-1,d:[x+.76,0,0]});}
    for(const i of[0,1,2])a('cf_wal',s,{d:[3.0+2.33*i,0,0]});a('cf_anc',s,{d:[13.1,0,0]});a('cf_fnd',s,{d:[6.42,0,-.05]});}
  for(const s of[1,-1]){for(const[x,k]of[[1,'cf_sup'],[10,'cf_sud'],[11,'cf_sup']])a(k,s,{d:[x,0,0]});a('cf_sud',s,{d:[-.02,0,0]});a('cf_end',s,{d:[3,0,0]});a('cf_end',s,{ex:-1,d:[0,0,0]});a('cf_end',s,{ex:-1,d:[10,0,0]});}
  for(const x of[0,1,10,11])a('cf_rof',1,{d:[x,0,0]});a('cf_whl',1,{d:[13,0,0]});a('cf_rmp',1,{d:[14,0,0]});a('cf_gun',1,{d:[10.5,0,0]});a('cf_fun',1,{d:[.3,0,0]});a('ck_gun',1,{d:[1.6,.44,0]});for(const s of[1,-1]){a('ck_jet',s,{d:[-.05,-.3,.6]});a('ck_flt',s,{d:[14.4,.6,1]});}a('ck_light',1,{d:[12.4,.7,1.2]});a('ck_spire',1,{d:[10.2,.62,-.7]});
  twWa(['plates','plates']);twCarEnd(B);}
SAMPLEV.vl_quad.f=twLite;SAMPLEV.ht_four.f=twTank;SAMPLEV.ck_four.f=twFerry;
