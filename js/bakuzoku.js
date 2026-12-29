'use strict';
/* ==== 漠族の車両3台の下書き（作者の指示 2026-12-29「それぞれ見本に入れておいてください。あとで改造して送ります。」） ====
   見本の車両から選んで改造できるように、今ある部品だけで組んである。作者の改造した車両が届いたら、その形と入れ替える。
   荒野に出す仕組みはまだ無い。漠族の設定は 決まり/旅と仕事と乗組員と音.md の「荒野の敵で決まったこと」。sample-art.js（svArt）の後に読む */
const BKZ={
  // 側面に立てる箱：s＝1で右、-1で左。x＝前後、y＝床からの高さ
  side:(k,x,y,s,a,b,h,c,z)=>CFG.bk.push({s:/^bg_/.test(k)?k:'box',o:[x+L/2,y,W/2+s*(W/2+.1+(z||0))].map(r3),n:[0,0,s],t:[1,0,0],a,b,h,f:s<0,...(c?{k,c}:{})}),
  top:(q,x,y,z,a,b,h,c,k)=>CFG.bk.push(Object.assign({s:q,o:[x+L/2,y,W/2+z].map(r3),n:[0,1,0],t:[1,0,0],a,b,h,f:false},c?{c}:{},k?{k}:{})),
  ram:(e,x,y,g)=>{CFG.bs=CFG.bs||[];CFG.bs.push({wl:1,P:[L/2+x,FY+y,0].map(r3),N:[1,0,0],e:'tAtt_rm_'+e,g});},
  // 黒漠族：履帯の装甲車。骸骨の頭から、背骨とあばらの鋳物が後ろへ続く（作り直し。作者の指示 2026-12-29）。骨の手の連装砲とくさびの衝角はそのまま
  black(){svArt({L:10,W:4,col:'#3b3c3e',rm:[[0,0,9,3,2]],tk:{trk:'excavator',wr:.55,tw:1.1,rows:2},it:[['bridge4',8,0,1,{cf:'a_skull'}],['bed',5,0,0],['w_kbone',4,1,0,{sc:1.25,pc:{c:['#c6bba2','#5a5248','#6a3a30'],p:'solid',m:'plain',d:1}},1],['dv_box',0,0,0],['dv_box',0,3,0]],an:[[-4.4,1.6,'an_whip_m'],[-4.4,-1.6,'an_whip_m']]});
    CFG['endT']={R:{off:1}};const B=[],K=CNC.K,o=Math.max(...TK.rows.map(r=>Math.abs(r.zc)+r.tw/2),2);for(const s of[1,-1]){for(let i=0;i<7;i++)twAt(B,'cn_rib',W/2,s,{d:[.02+i*1.42,0,0]});for(let i=0;i<6;i++)twAt(B,'cn_skt',W/2,s,{d:[.2+i*1.6,-.12,o-2.05]});twAt(B,'vl_exh',W/2,s,{d:[.6,-.1,.2]},K);}
    for(const i of[0,1,2,3,9,10,11])twAt(B,'cn_vrt',W/2,1,{d:[.3+i*.78,-.02,0]});twAt(B,'cn_tail',W/2,1,{d:[0,-.05,0]},K);
    CFG.bk=B;for(const s of[1,-1])BKZ.side('bg_m_pl_black',-3.1,-.55,s,.86,.86,.08,'#b9ae96',o-1.62);BKZ.top('bg_m_fl_black',-4.1,2.45,1.25,1.8,.2,3.2);BKZ.ram('beak',1.35,-.72,.5);},
  // 土蜘蛛漠族：丸い鋳物の横腹を並べた、8本脚の機械のカニ。腹の下に機械の帯、前半分は大きくふくらむ、背に機関銃座（作り直し。作者の指示 2026-12-29）
  spider(){const c={c:[CNC.S,'#80483c',TGI.c],p:'solid'};svArt({L:9,W:4,col:CNC.S,rm:[[0,0,8,3,2]],nn:1,it:[['bridge4',7,0,1,{cf:'a_kani'}],['bed',0,0,0],['crates',2,0,0],['crates',4,3,0]]});
    CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';const B=[],h=roomH(0,5,0);for(const s of[1,-1]){for(let i=0;i<4;i++)twAt(B,['cn_flk','cn_flk','cn_fl2','cn_fl3'][i],W/2,s,{d:[-.2+i*2.3,0,0]});twAt(B,'cn_en2',W/2,s,{d:[9,0,0]});twAt(B,'cn_end',W/2,s,{ex:-1,d:[-.15,0,0]});for(let i=0;i<4;i++)twAt(B,'vl_mech',W/2,s,{d:[-.2+i*2.35,0,0]});twAt(B,'vl_exh',W/2,s,{d:[.2,.05,.1]});}
    for(let i=0;i<4;i++)twAt(B,['cn_roof','cn_roof','cn_ro2','cn_ro3'][i],W/2,1,{d:[-.2+i*2.3,.02,0]});twAt(B,'cn_tail',W/2,1,{d:[-.85,0,0]});twAt(B,'vl_jaw',W/2,1,{d:[2.0,-.1,0]},CNC.S);for(const s of[1,-1])twAt(B,'vl_rail',W/2,s,{d:[3.4,.12,1.3]});twWa(['plates','plates','scrap']);
    CFG.bk=B;BKZ.top('bg_k_mg',1.3,3.16,0,2.1,1.4,1.2,CNC.S);BKZ.top('bg_k_mg',-2.6,2.92,0,2.1,1.4,1.2,CNC.S);BKZ.top('bg_m_fl_spider',-4.2,2.85,1.1,1.8,.2,3.0);for(const s of[1,-1])BKZ.side('bg_m_pl_spider',-1.25,1.45,s,1.2,1.2,.1,null,.76);
    // 足回りは「高く長い脚」。前の8輪の配置は残さない（床の高さが変わるので、前枠は脚に替えてから付ける）
    CFG.legs={on:true,t:'ua_tsuchi',sz:2,n:8,at:'side',P:[[8,44],[5,25],[3,-25],[0,-44]].flatMap(([i,a])=>[-1,4].map(j=>({i,j,a})))};/* 幅広の盾が、歩いても隣と重ならない間隔と向き */CFG.tires&&(CFG.tires.on=false);buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();}};
// 死海漠族：塩の湖を走る白い鋳物の舟。車体は fc_salt・b_salt（js/clan-face.js）
BGSMP.bkz_sea={L:4,W:2,b:'tub',rm:[1,2],col:'#cfc8b6',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[3,1.0,.36,.14,'bk_vee','bk_ring'],[0,1.12,.46,.1,'bk_vee','bk_ring']],o:{bgh:'low',bgd:'slim'},li:0,pk:['fc_salt','b_salt'],ex:'salt'};
BGEX.salt=function(){const d=bgDim(),D=bgFormD(bgFormQ()),V=(x,y,z)=>[x*FRONT+L/2,y-FY,W/2+z].map(r3),F=(s,x,y,z,a,b,h,c)=>CFG.bk.push(Object.assign({s,o:V(x,y,z),n:[0,1,0],t:[FRONT,0,0],a,b,h,f:FRONT<0},c?{c}:{})),y=Math.max(D.top,D.U*1.95)+.05;
  // 座席の上の覆いに機関銃座、右の背に旗、舟べりにマークのプレート、舳先に棘のバンパー
  F('bg_k_mg',(D.xF+D.xR)/2,y+.1,0,1.4,.95,.82,'#b9b19c');F('bg_m_fl_sea',D.xR-.3,D.U*1.95,D.hb*.55,1.05,.12,1.7);
  for(const s of[1,-1])CFG.bk.push({s:'bg_m_pl_sea',o:V(lerp(D.xR-.04,D.xA-.3,.5),D.U*1.06,s*(D.hb+.305)),n:[0,0,s],t:[FRONT,0,0],a:.44,b:.44,h:.037,f:s*FRONT<0});
  CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];CFG.bs.push({wl:1,P:[d.xn*FRONT,D.U*.6,0].map(r3),N:[FRONT,0,0],e:'tAtt_rm_spine'});};
// 名前と並ぶ場所は js/vehicle.js の SAMPLEV
SAMPLEV.bkz_sea.f=()=>bgSample('bkz_sea');SAMPLEV.bkz_black.f=()=>BKZ.black();SAMPLEV.bkz_spider.f=()=>BKZ.spider();
/* ---- 2組目の3台（作者の指示 2026-12-29「さらに全て同じデザインの性質と講評を繰り返して、土蜘蛛の軽四脚車両と、黒の四輪戦車と、死海の十脚大型戦車を作って」） ----
   部品の形は js/clan-form2.js。どれも貼る部品を並べただけの物 */
Object.assign(BKZ,{
  // 直前に置いた部品を、根元を動かさずに k 倍にする（dx＝前へずらす量）
  sc(B,k,dx){const g=B[B.length-1];for(const q of['a','b','h'])g[q]=r3(g[q]*k);g.o[0]=r3(g.o[0]+(dx||0));},
  end(){buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();},
  off(){CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';},
  // 真ん中の点（x は後ろの壁から）に、上向きの部品
  pt:(k,x,y,z,a,b,h,c)=>BKZ.top(k,x-L/2,y,z,a,b,h,c),
  // 土蜘蛛の軽四脚：小さな胴に、甲羅の殻を前後2枚。腹は機械がむき出し
  quad(){svArt({L:4,W:2,col:CNC.S,rm:[[0,0,3,1,1]],nn:1,it:[['bridge2',3,0,1],['bed',0,0,0]]});BKZ.off();const B=[],a=(k,s,q,c)=>twAt(B,k,W/2,s||1,q,c);
    a('cn_cpf');a('cn_cpb');a('cn_bly');a('cn_hed');a('cn_stk',1,{d:[0,.34,0]});a('cn_lgn',1,{d:[0,.12,0]});CFG.bk=B;BKZ.pt('bg_m_fl_spider',.1,2.6,-.95,1.2,.14,2.2);
    CFG.legs={on:true,t:'ua_tsulit',sz:2,at:'side',P:[[0,-1,-38],[0,2,-38],[3,-1,38],[3,2,38]].map(([i,j,a])=>({i,j,a}))};BKZ.end();},
  // 黒の四輪戦車：くさびの低い車体に、骸骨の砲塔。前の2輪を骨の手がつかむ
  four(){svArt({L:8,W:4,col:'#3b3c3e',rm:[[0,0,7,3,2]],nn:1,ti:{t:'military',ac:'#3b3c3e',lift:-1.0,P:[[6,3.1,1.25,-.4],[1,3.1,1.25,-.4]]},it:[['bridge4',7,0,1],['bed',4,0,0],['gunner',3,2,1],['lamp',2,3]].filter(q=>ITEMS[q[0]])});BKZ.off();const B=[],K=CNC.K,a=(k,s,q,c)=>twAt(B,k,W/2,s||1,q,c);
    a('cn_gla',1,{d:[7.98,0,0]});a('cn_tail',1,{d:[0,-.05,0]},K);for(let i=0;i<5;i++)a('cn_dek',1,{d:[.02+i*1.6,0,0]});for(const s of[1,-1]){for(let i=0;i<5;i++)a('cn_rib',s,{d:[.0+i*1.59,0,-.12]},'#666966');
      a('cn_skt',s,{d:[3.2,-.1,-.2]});for(const[k,x]of[['cn_fnh',6.5],['cn_fen',1.5]]){a(k,s,{d:[x,1.55-FY,.08]});const g=B[B.length-1],y=g.o[1]-(1.55-FY);g.a=r3(g.a*1.14);g.b=r3(g.b*1.14);g.o[1]=r3(1.55-FY+y*1.14);}a('vl_exh',s,{d:[.4,-.1,.1]},K);}
    for(let i=0;i<3;i++){a('cn_kel',1,{d:[.35+i*2.33,-.02,0]},K);B[B.length-1].b=r3(B[B.length-1].b*.6);}a('cn_skg',1,{d:[4.3,.12,0]});for(const q of CFG.tires.P){delete q.fa;q.pc='#6a6c69';}BKZ.sc(B,1.18,.36);CFG.bk=B;BKZ.pt('bg_m_fl_black',.35,2.6,1.35,1.5,.17,2.7);BKZ.end();},
  // 死海の十脚：反り上がる白い舟。左の後ろにだけ、塩の結晶が帆のように立つ
  ten(){svArt({L:14,W:4,col:CNC.W,rm:[[0,0,13,3,2]],nn:1,en:[{t:'v8',i:2,j:1,r:0},{t:'v8',i:9,j:1,r:0}],it:[['bridge4',13,0,1],['gunner',9,2,1],['bed',5,0,0],['bed',7,0,0],['lamp',4,3]].filter(q=>ITEMS[q[0]])});BKZ.off();const B=[],a=(k,s,q,c)=>twAt(B,k,W/2,s||1,q,c);
    for(let i=0;i<6;i++){for(const s of[1,-1]){a(s>0&&(i===1||i===2)||s<0&&i===4?'cn_hsw':'cn_hsd',s,{d:[2.334*i,0,0]});}a('cn_kel',1,{d:[2.334*i,-.02,0]});a('cn_ddk',1,{d:[2.334*i,0,0]});}
    a('cn_prw',1,{d:[14,0,0]});a('cn_strn');a('cn_lok',1,{d:[12.3,.06,1.05]});BKZ.sc(B,.82);a('cn_sgn',1,{d:[7.4,.02,-.1]});BKZ.sc(B,1.16,.4);a('cn_cry',1,{d:[3.4,-.1,-.9]});BKZ.sc(B,1.3,-.1);a('cn_cry',1,{d:[1.5,-.2,-1.2]});BKZ.sc(B,.66);
    CFG.bk=B;BKZ.pt('bg_m_fl_sea',.5,2.8,1.1,2.0,.22,3.6);const X=[13,10,7,4,1],A=[42,21,0,-21,-42];CFG.legs={on:true,t:'ua_shio',sz:2,at:'side',P:X.flatMap((i,k)=>[-1,4].map(j=>({i,j,a:A[k]})))};BKZ.end();}});
SAMPLEV.bkz_quad.f=()=>BKZ.quad();SAMPLEV.bkz_four.f=()=>BKZ.four();SAMPLEV.bkz_ten.f=()=>BKZ.ten();
