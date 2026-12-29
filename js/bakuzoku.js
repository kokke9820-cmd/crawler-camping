'use strict';
/* ==== 漠族の車両3台の下書き（作者の指示 2026-12-29「それぞれ見本に入れておいてください。あとで改造して送ります。」） ====
   見本の車両から選んで改造できるように、今ある部品だけで組んである。作者の改造した車両が届いたら、その形と入れ替える。
   荒野に出す仕組みはまだ無い。漠族の設定は 決まり/旅と仕事と乗組員と音.md の「荒野の敵で決まったこと」。sample-art.js（svArt）の後に読む */
const BKZ={
  // 側面に立てる箱：s＝1で右、-1で左。x＝前後、y＝床からの高さ
  side:(k,x,y,s,a,b,h,c,z)=>CFG.bk.push({s:/^bg_/.test(k)?k:'box',o:[x+L/2,y,W/2+s*(W/2+.1+(z||0))].map(r3),n:[0,0,s],t:[1,0,0],a,b,h,f:s<0,...(c?{k,c}:{})}),
  top:(q,x,y,z,a,b,h,c,k)=>CFG.bk.push(Object.assign({s:q,o:[x+L/2,y,W/2+z].map(r3),n:[0,1,0],t:[1,0,0],a,b,h,f:false},c?{c}:{},k?{k}:{})),
  ram:(e,x,y,g)=>{CFG.bs=CFG.bs||[];CFG.bs.push({wl:1,P:[L/2+x,FY+y,0].map(r3),N:[1,0,0],e:'tAtt_rm_'+e,g});},
  // 黒漠族：履帯の装甲車。長い大砲・箱形の装甲・くさびの衝角
  black(){svArt({L:10,W:4,col:'#3b3c3e',rm:[[3,0,9,3,2],[0,0,2,3]],tk:{trk:'tank',wr:.55,tw:1.1,rows:2,skirt:'plate'},it:[['bridge4',8,0,1,{cf:'a_skull'}],['bed',5,0,0],['w_kbone',4,1,0,{sc:1.25,pc:{c:['#c6bba2','#5a5248','#6a3a30'],p:'solid',m:'plain',d:1}},1],['dv_box',0,0,0],['dv_box',0,3,0]],an:[[-4.4,1.6,'an_whip_m'],[-4.4,-1.6,'an_whip_m']]});
    CFG.bk=[];const h=roomH(0,5,0);for(const s of[1,-1]){for(let i=0;i<4;i++)BKZ.side('era',-1.2+i*1.5,h*.5,s,1.42,r3(h*.78),.18,i%2?'#303134':'#46474a');for(let i=0;i<2;i++)BKZ.side('bolt',-4.2+i*1.5,.6,s,1.42,1.1,.12,'#38393b');}
    for(const s of[1,-1])BKZ.side('bg_m_pl_black',-3.45,.55,s,1.35,1.35,.1,'#b9ae96',.12);BKZ.top('bg_m_fl_black',-4.1,h+.2,1.35,1.8,.2,3.4);
    BKZ.ram('beak',1.35,-.35,.5);},
  // 土蜘蛛漠族：荷台を、くず鉄とトゲの鉄板で囲んだ改造トラック。機関銃座は屋根と荷台
  spider(){svArt({L:10,W:4,col:'#7a5c42',rm:[[6,0,9,3,2]],ti:{t:'mining',lift:-.6,P:[[8,2.1,.8],[4,1.8,.7],[2,1.8,.7],[0,1.8,.7]]},it:[['bridge4',8,0,1,{cf:'a_kani'}],['crates',2,0,0],['crates',5,3,0]]});
    CFG.bk=[];const h=roomH(0,8,0),C=['#94482c','#6b7a5a','#b09a62','#5d6a74','#a57a44'];
    for(const s of[1,-1]){for(let i=0;i<4;i++)BKZ.side(i%2?'spike':'scrap',-4.3+i*1.4,.72+i%3*.12,s,1.42,1.45+i%3*.24,.1,C[(i+(s>0?0:2))%5]);BKZ.side('scrap',2.3,h*.5,s,1.7,r3(h*.8),.09,C[s>0?3:1]);}
    CFG.bk.push({s:'box',o:[-.1,.95,W/2],n:[-1,0,0],t:[0,0,1],a:3.8,b:1.9,h:.1,f:false,k:'spike',c:C[0]});
    BKZ.top('bg_k_mg',2.4,h+.12,0,1.9,1.26,1.09,C[0]);BKZ.top('box',-1.8,0,0,1.3,1.3,1,C[3],'scrap');BKZ.top('bg_k_mg',-1.8,1,0,2.1,1.4,1.2,C[4]);
    BKZ.top('bg_m_fl_spider',-4.7,.1,1.6,1.8,.2,3.4);for(const s of[1,-1])BKZ.side('bg_m_pl_spider',2.3,h*.5-.05,s,1.35,1.35,.1,null,.12);BKZ.top('bg_c_flag',.8,.1,-1.7,.9,.2,4.4,C[2]);
    // 足回りは「高く長い脚」（作者の指示 2026-12-29）。前の8輪の配置は CFG.tires に残してあり、足回りの棚で「大型タイヤ」を選ぶと戻る。床の高さが変わるので、前枠は脚に替えてから付ける
    CFG.legs={on:true,t:'ua_tsuchi',sz:2,n:8,at:'side'};CFG.tires.on=false;buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);BKZ.ram('thorn',1.02,-.62);CFG.bs[CFG.bs.length-1].wd=.75;rebuildOcc();}};
// 死海漠族：武装バギーが元。塩で白い車体・布張り・細い旗2本
BGSMP.bkz_sea=Object.assign({},BGSMP.bug8,{col:'#d6d0c0',ex:'salt'});
BGEX.salt=function(){BGEX.raid();CFG.bk=CFG.bk.map(b=>/^bg_fc_/.test(b.s)?bgFaceB('fc_salt'):b);for(const s of CFG.bs||[])if(s.e==='tAtt_rm_thorn')s.e='tAtt_rm_spine';for(const b of CFG.bk){if(b.k==='spike')b.c='#b9b4a6';else if(b.k==='scrap'){b.s='bg_p_cl';delete b.k;b.c='#8d8262';}if(b.s==='bg_k_mg')b.c='#c9c3b2';}
  const g=CFG.bk.find(b=>b.s==='bg_k_mg');const F=(s,z,a,b,h,c)=>CFG.bk.push(Object.assign({s,o:[g.o[0]-1.55*FRONT,g.o[1]-.55,W/2+z].map(r3),n:[0,1,0],t:[FRONT,0,0],a,b,h,f:FRONT<0},c?{c}:{}));F('bg_m_fl_sea',-.62,1.05,.12,1.95);F('bg_c_flag',.62,.5,.12,1.9,'#4f6a72');
  // 横の布張りの上に、マークのプレート
  for(const b of CFG.bk.filter(b=>b.s==='bg_p_cl'&&Math.abs(b.n[1])<.2&&b.a>.5))CFG.bk.push({s:'bg_m_pl_sea',o:b.o.map((v,i)=>r3(v+b.n[i]*.05)),n:b.n.slice(),t:b.t.slice(),a:.44,b:.44,h:.037,f:b.f});};
// 名前と並ぶ場所は js/vehicle.js の SAMPLEV
SAMPLEV.bkz_sea.f=()=>bgSample('bkz_sea');SAMPLEV.bkz_black.f=()=>BKZ.black();SAMPLEV.bkz_spider.f=()=>BKZ.spider();
