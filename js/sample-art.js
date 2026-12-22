'use strict';
/* ==== 絵の車両を再現した見本の車両7台（作者の指示 2026-12-22「イラストから拾って新しい車体やパーツ類を追加して」。絵 c81・c84・c86〜c90） ====
   今ある仕組み（車台・部屋・足回り・正面操縦席・クレーン・装置・面に付ける物）だけで組む。専用の形は無いので、全部を選んで動かしたり外したりできる。
   vehicle-late.js・side-art.js の後に読む（見本を選んだときだけ使う） */
// o＝{L,W,col,rm:[[i0,j0,i1,j1,高さの段,階],…]部屋,dk:[[i0,j0,i1,j1,階],…]上の階の通路,ho:[[i0,j0,i1,j1],…]車台を抜く所,rf:[[i0,j0,i1,j1,形,傾き,向き],…]屋根,ti 足回り,it:[[種類,i,j,向き,{…},階],…],bs:[[種類,大きさ,x,高さ,横の位置（無ければ車体の壁）],…]}
// 形の決め方：絵ごとに外の線がちがって見えるように、部屋の高さ（2.4〜1.2m）・長さ・屋根の形・すき間を変える（全部を同じ背の高い箱にしない）
function svArt(o){SIZES.C={name:'自由',L:o.L,W:o.W,base:9};setSize('C',false);svReset();items=[];newLevels();rebuildOcc();
  Object.assign(CFG,{col:o.col,body:o.body||'plain',nose:o.nose||'upright',rear:o.rear||'flat',railOn:!!o.rail,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},engines:o.en||[{t:'v8',i:Math.floor(o.L/2),j:Math.floor(o.W/2)-1,r:0}]});CFG.paint={col:o.col};
  for(const [a,b,c,d] of o.ho||[])for(let j=b;j<=d;j++)for(let i=a;i<=c;i++){HMASK[j*L+i]=0;LV[0][j*L+i]=0;}
  for(const [a,b,c,d,h,k] of o.rm){rect(k||0,a,b,c,d,1);frect(k||0,a,b,c,d,2);if(h)for(let j=b;j<=d;j++)for(let i=a;i<=c;i++)RHT[k||0].set(i+','+j+',0',h);}
  for(const [a,b,c,d,k] of o.dk||[])rect(k,a,b,c,d,2);
  (o.rf||[]).forEach(([a,b,c,d,s,t,r,k],g)=>{for(let j=b;j<=d;j++)for(let i=a;i<=c;i++)RHT[k||0].set(i+','+j+',5',{s,t,d:r||0,a:i-a,b:j-b,w:c-a+1,h:d-b+1,g:g+1});});rebuildOcc();
  if(o.ti){const P=[];for(const [i,d,w,off] of o.ti.P)for(const j of[-1,o.W])P.push(Object.assign({i,j,d,w,o:off==null?-.6:off},{fa:'round',ac:o.ti.ac||o.col}));CFG.tires={on:true,t:o.ti.t,P,lift:o.ti.lift||0};}
  if(o.tk)Object.assign(CFG,o.tk);
  for(const [t,i,j,r,q,lv] of o.it)items.push(Object.assign({id:nextId++,t,i,j,r:r||0,lv:lv||0},q));
  buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);const bs=[]; // 床の高さは足回りで決まるので、先に求める
  const rh=x=>{const i=clamp(Math.floor(x+L/2),0,L-1);return isRoom(0,i,0)?roomH(0,i,0):0;},sf=(k,z,x,y,w)=>{for(const s of[1,-1])bs.push(Object.assign({wl:1,P:[x,FY+y,s*(w||o.W/2+.1)],N:[0,0,s],e:'tAtt_sp_'+k+'_'+z},s<0?{mx:1}:{}));};
  for(const [k,z,x,y,w] of o.bs||[])sf(k,z,x,y,w);
  for(const x of o.sk||[])sf('ca_skirt','m',x,-.42);            // 床の下の、折れ曲がる板の列
  for(const x of o.gr||[])sf('hr_grip','m',x,rh(x)-.22);        // 屋根のふちの取っ手
  for(const [x,z,k,y] of o.an||[])bs.push({wl:1,P:[x,FY+(y==null?rh(x)+SLAB:y),z],N:[0,1,0],e:'tAtt_sp_'+(k||'an_whip_s')});
  if(bs.length)CFG.bs=bs;rebuildOcc();}
const SVART={
  art_track:{n:'履帯の重クレーン車',sm:'13×4・低い車体の上に箱腕のクレーン',o:{L:13,W:4,col:'#5f7a5c',rm:[[3,0,12,3,3],[0,0,2,3]],tk:{trk:'tank',wr:.5,tw:.95,rows:2},it:[['bridge4',11,0,1,{cf:'a_dome'}],['bed',4,0,0],['kitchen',0,3,2],['fcrane',5,0,3,{sz:2,el:6},1],['dv_box',3,0,0,,1],['dv_box',3,3,0,,1],['dv_pod',0,1,0,,1],['dv_box',9,0,0,,1],['dv_box',9,3,0,,1]],sk:[-5,-2.9,-.8,1.3,3.4,5.4],gr:[],an:[[-5.8,1.6,'an_whip_m'],[4.9,-1.6]],bs:[['ca_louv','m',3.2,.78],['ca_louv','m',.9,.78],['ca_louv','m',-1.4,.78],['ca_bulge','m',-5.0,1.2]]}},
  art_8wd:{n:'くさびの8輪クレーン車',sm:'12×4・低いくさびの車体と二本柱のクレーン',o:{L:12,W:4,col:'#9ba26c',rm:[[4,0,8,3,2],[9,0,11,3,3]],ti:{t:'military',lift:-.7,P:[[10,2.1,.8],[8,2.1,.8],[3,1.9,.7],[1,1.9,.7]]},it:[['bridge4',10,0,1,{cf:'a_wedge'}],['bed',5,0,0],['cook2',5,3,2],['mastbox',0,0,3,{sz:2,el:8}],['dv_lens',6,1,0,,1]],sk:[.4],gr:[-.6,1.4],an:[[.2,-1.6,'an_whip_m'],[1.6,1.6,'an_hoop_s']],bs:[['ca_box','m',1.9,.95],['cg_cu','s',.2,.95],['ca_louv','s',-1.2,.95],['ca_skirt','m',4.3,.72]]}},
  art_fix:{n:'修理の4輪車',sm:'9×4・運転席と箱の間に三つ折れ腕',o:{L:9,W:4,col:'#cf6c34',rm:[[7,0,8,3,2],[2,0,4,3,1]],ti:{t:'military',lift:-.75,P:[[7,2.0,.75],[1,2.0,.75]]},it:[['bridge4',7,0,1,{cf:'a_bonnet'}],['bed',2,0,0],['repair',2,3,2],['tri',5,1,3,{sc:1.6}],['dv_claw',0,0,1],['dv_box',0,2,1]],sk:[],gr:[-1.6],an:[[-.9,1.6,'an_whip_m']],bs:[['cg_mach','m',-1.55,1.05],['ca_box','s',.0,1.1],['ca_skirt','m',2.9,.9]]}},
  art_long:{n:'長い大型クレーン車',sm:'16×4・低く長い台と角塔のクレーン',o:{L:16,W:4,col:'#dfa045',rail:1,rm:[[13,0,15,3,2],[10,0,12,3,4]],ti:{t:'mining',lift:-.7,P:[[14,2.3,1.0],[9,1.5,.6],[7,1.5,.6],[5,1.5,.6],[3,1.5,.6],[1,1.5,.6]]},it:[['bridge4',14,0,1,{cf:'a_bubble'}],['bed',10,0,0],['bed',12,0,0],['bigmast',5,0,3,{sz:2,el:10}],['dv_tubes',0,0,1],['dv_box',3,0,0],['dv_box',3,3,0],['dv_pod',1,1,0]],sk:[4.7],gr:[5.6],an:[[5.4,1.6,'an_whip_m']],bs:[['ca_box','m',3.2,.6],['ca_louv','s',4.5,.6],['cg_cu','s',5.6,.95]]}},
  art_balloon:{n:'大きな丸タイヤのクレーン車',sm:'11×4・低い機械の前と、後ろの箱',o:{L:11,W:4,col:'#e0b83a',rm:[[8,0,10,3,3],[0,0,2,3]],ti:{t:'mining',lift:-.6,P:[[9,2.4,1.1,-.35],[6,2.4,1.1,-.35],[1,2.4,1.1,-.35]]},it:[['bridge4',9,0,1,{cf:'a_brow'}],['bed',0,0,0],['kitchen',0,3,2],['drumhead',3,0,3,{sz:2,el:6}],['dv_pump',7,0,1],['dv_box',7,2,1]],sk:[],gr:[-4],an:[[-3,1.6,'an_whip_m']],bs:[['cg_mach','s',3.9,.8],['ca_louv','s',2.95,.8],['ca_box','m',-3.6,1.2],['cg_cu','s',-5.0,1.2]]}},
  art_half:{n:'梁のクレーントラック',sm:'13×4・箱形の運転席と、長い荷台の梁クレーン',o:{L:13,W:4,col:'#df842e',rm:[[9,0,12,3]],ti:{t:'mining',lift:-.6,P:[[11,2.0,.8],[8,1.75,.7],[6,1.75,.7],[4,1.75,.7],[2,1.75,.7],[0,2.1,.8]]},it:[['bridge4',11,0,1,{cf:'a_truck'}],['bed',9,0,0],['kitchen',9,3,2],['cbeam',0,0,3,{sz:2}],['dv_tower',7,0,1],['dv_tower',7,3,1],['dv_box',5,0,0],['dv_box',5,2,0]],sk:[-5,-2.9,-.8,1.3],gr:[3.6,5.4],an:[[3,-1.6,'an_whip_m']],bs:[['ca_louv','m',3.4,1.2],['cg_pill','s',4.65,.75]]}},
  art_tall:{n:'背の高い砂色の多輪車',sm:'13×3・かぶと形の鼻先と、すき間をまたぐ梁',o:{L:13,W:3,col:'#c89a54',rm:[[11,0,12,2],[0,0,5,2],[0,0,3,2,1,1]],dk:[[4,1,10,1,1]],ho:[[7,0,10,0],[7,2,10,2]],ti:{t:'military',lift:-.75,P:[[12,2.3,.9,.1],[6,1.8,.7],[4,1.8,.7],[2,1.8,.7],[0,1.8,.7]]},it:[['bridge',11,0,1,{cf:'a_helmet'}],['bed',0,0,0,,1],['kitchen',2,2,2],['dv_tower',4,0,1,,1],['dv_tower',4,2,1,,1],['dv_box',11,0,0,,1],['dv_pod',0,0,0,,2]],sk:[-5,-2.9,-.8],gr:[5.2],an:[[-5,1.1,'an_whip_m',5.2]],bs:[['cg_mach','m',-1.6,1.25],['cg_frame','m',-3.6,1.25],['cg_slab','m',-5.4,1.25],['ca_box','m',-4.6,3.8],['ca_louv','s',-3.0,3.8],['ca_skirt','m',5,1.0],['fg_brace','l',2.4,1.3,.5]]}}};
for(const [k,v] of Object.entries(SVART))SAMPLEV[k]={n:v.n,sm:v.sm,f(){svArt(v.o);}};
