'use strict';
/* ==== 警備の二脚車両の脚（説明は js/guard-parts.js）。脚の仕組み（js/vehicle-late.js）の後に読む ==== */
/* ---- 脚 ---- */
{const T={n:'二足・ドゥルガルの警備',sm:'鳥足・重ね板の装甲',ang:[-85,-55,-35],mid:{l:GDJ.l1,b:85},len:[GDJ.l0,GDJ.l2,.1],w:[1.2,1.1,.9],col:GDC.A,foot:'claw',bip:'d',fh:GDJ.ank,gd:1},O=Object.entries(LEGT);for(const[k]of O)delete LEGT[k];for(const[k,v]of O){LEGT[k]=v;if(k==='bip_t')LEGT.gd_guard=T;}}
{const _b=bipMeshes;bipMeshes=function(G){const M=_b(G),T=G.T;if(!T.gd||M.gd)return M;M.gd=1;const{len,w}=G,kx=[len[0]/GDJ.l0,len[1]/GDJ.l2,G.lm/GDJ.l1],kw=w[0]/T.w[0],set=(k,P)=>{if(M[k]&&M[k].tri)freeMesh(M[k]);M[k]=fillMesh(mkMesh(),P,{});},
    SG=new Map(),of=f=>SG.get(f)||(SG.set(f,f(1)),SG.get(f)),
    // 形 f の、名札 t の所だけを、x 軸の向きに置く。関節（t あり）は、長さを変えても丸いまま。x0＝関節の中心までの長さ
    seg=(f,k,t,x0)=>gpMap(of(f).filter(p=>(p.gt||'')===(t||'')),v=>[t?(-v[1]-(x0||0))*kw:-v[1]*k,v[0]*kw,v[2]*kw],n=>[-n[1],n[0],n[2]]),L0=GDLITE,kit=f=>{const P=[];f(gdKit(P));return P;};GDLITE=ARLITE?1:0;
  try{set('s0',seg(gdFemur,kx[0]));set('sm',seg(gdThigh,kx[2]));set('s1',seg(gdShin,kx[1]));set('foot',gpMap(of(gdFoot).filter(p=>p.gt!=='e'),v=>v.map(c=>c*kw*(G.fh/(T.fh*G.f)||1)),n=>n));
    // 関節の円盤は、節とは別の部品にする（作者の指示 2026-12-28「全て大きさや移動を既存のものと同じようにできるようにして」）。中に軸の棒を通す
    // 二足共通の付け根の箱は、腰（gd_hip）にかぶさって隠すので、溝の付いた軸に替える
    {const o=-(G.out+G.rl+.1),r=.5*kw;set('house',kit(E=>E.lathe([0,0,0],'x',[[o,r*.8],[o+.06,r],[-.62*kw,r],[-.56*kw,r*.86],[-.5*kw,r],[-.44*kw,r*.86],[-.38*kw,r],[-.3*kw,r*.8]],i=>i>2?CWC.BT:CWC.G2,22)));}
    set('hip',seg(gdFemur,0,'j').concat(kit(E=>E.tube([0,0,-.62*kw],[0,0,.3*kw],.44*kw,GDC.G2,20))));set('jk',seg(gdThigh,0,'j').concat(kit(E=>E.tube([0,0,-.62*kw],[0,0,.3*kw],.44*kw,GDC.G2,20))));set('j1',seg(gdShin,0,'j').concat(kit(E=>E.tube([0,0,-.5*kw],[0,0,.5*kw],.2*kw,GDC.S,12))));set('j2',seg(gdShin,0,'a',GDJ.l2).concat(kit(E=>E.tube([0,0,-.4*kw],[0,0,.4*kw],.16*kw,GDC.S,12))));set('s2',seg(gdFoot,0,'e',-len[2]/kw).concat(kit(E=>E.tube([0,0,-.3*kw],[0,0,.3*kw],.2*kw,GDC.D,12))));}
  finally{GDLITE=L0;}return M;};}

// 大腿部を足す前（2026-12-28 の午前まで）に保存した車両：部分ごとの直しの「太もも・ひざの関節」は、いまの「中の節・もう1つの関節」に当たるので、名前を移す。bf＝移した印
const gdOld=z=>{if(!z||z.thigh2||z.knee2)return;for(const[a,b]of[['thigh','thigh2'],['knee','knee2'],['la0','la3']])if(z[a]!=null){z[b]=z[a];delete z[a];}};
{const _l=legCfg;legCfg=function(){const g=CFG.legs;if(g&&g.t==='gd_guard'&&!g.bf){gdOld(g.pz);for(const p of g.P||[]){gdOld(p.pm);gdOld(p.pz);}g.bf=1;}const r=_l.apply(this,arguments);if(r.t==='gd_guard')r.bf=1;return r;};}

/* ---- 見本の車両 ---- 部品の置き方は gpBlk（js/guard-parts.js） */
function gpSample(){const c=GDC.A;svArt({L:3,W:2,col:c,body:'armor',nose:'none',rear:'flat',it:[],rm:[[0,0,2,1,3]],en:[{t:'i4',i:0,j:0,r:0}]});
  items.push({id:nextId++,t:'bridge2',i:2,j:0,r:1,lv:0});CFG.acc={ant:false,boxes:false,grille:false,lights:false,pipes:false};CFG.endT={N:{off:1}};
  CFG.legs={on:true,t:'gd_guard',bf:1,sz:2,L:[2,2,2],at:'under',wh:0,fold:false,lh:3,rh:.5,rl:.75,ro:0,sw:0,P:[{i:1,j:0,a:0,t:0},{i:1,j:1,a:0,t:0}],S:['armor','armor','armor'],toe:'std'};
  const w=[0,-1,0],K=[['hip'],['hull'],['front'],['eng'],['eye'],['ant'],['roll'],['side',1],['side',-1],['smoke',1],['smoke',-1],['can',1],['can',-1],['gunr',1],['gunl',-1],['mis',-1]];
  CFG.bk=K.map(([k,s])=>gpBlk(k,w,s||1));CFG.bk.forEach((B,i)=>B.id=i+1);rebuildOcc();}
SAMPLEV.guard.f=()=>gpSample();
