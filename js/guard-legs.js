'use strict';
/* ==== 警備の二脚車両の脚（説明は js/guard-parts.js）。脚の仕組み（js/vehicle-late.js）の後に読む ==== */
/* ---- 脚 ---- */
{const T={n:'二足・ドゥルガルの警備',sm:'逆関節・重ね板の装甲',ang:[-140,85,-35],len:[GDJ.l1,GDJ.l2,.1],w:[1.2,1.1,.9],col:GDC.A,foot:'claw',bip:'d',fh:GDJ.ank,gd:1},O=Object.entries(LEGT);for(const[k]of O)delete LEGT[k];for(const[k,v]of O){LEGT[k]=v;if(k==='bip_t')LEGT.gd_guard=T;}}
{const _b=bipMeshes;bipMeshes=function(G){const M=_b(G),T=G.T;if(!T.gd||M.gd)return M;M.gd=1;const{len,w}=G,kx=[len[0]/GDJ.l1,len[1]/GDJ.l2],kw=w[0]/T.w[0],set=(k,P)=>{if(M[k]&&M[k].tri)freeMesh(M[k]);M[k]=fillMesh(mkMesh(),P,{});},
    seg=(f,k)=>gpMap(f(1),v=>[-v[1]*k,v[0]*kw,v[2]*kw],n=>[-n[1],n[0],n[2]]),L0=GDLITE,kit=f=>{const P=[];f(gdKit(P));return P;};GDLITE=ARLITE?1:0;
  try{set('s0',seg(gdThigh,kx[0]));set('s1',seg(gdShin,kx[1]));set('foot',gpMap(gdFoot(1),v=>v.map(c=>c*kw*(G.fh/(T.fh*G.f)||1)),n=>n));
    // 関節は、太もも・すね・足の形に入っている。ここは軸の棒だけ
    // 二足共通の付け根の箱は、腰（gd_hip）にかぶさって隠すので、溝の付いた軸に替える
    {const o=-(G.out+G.rl+.1),r=.5*kw;set('house',kit(E=>E.lathe([0,0,0],'x',[[o,r*.8],[o+.06,r],[-.62*kw,r],[-.56*kw,r*.86],[-.5*kw,r],[-.44*kw,r*.86],[-.38*kw,r],[-.3*kw,r*.8]],i=>i>2?CWC.BT:CWC.G2,22)));}
    set('hip',kit(E=>E.tube([0,0,-.62*kw],[0,0,.3*kw],.44*kw,GDC.G2,20)));set('j1',kit(E=>E.tube([0,0,-.5*kw],[0,0,.5*kw],.2*kw,GDC.S,12)));set('j2',kit(E=>E.tube([0,0,-.4*kw],[0,0,.4*kw],.16*kw,GDC.S,12)));set('s2',kit(E=>E.tube([0,0,-.3*kw],[0,0,.3*kw],.2*kw,GDC.D,12)));}
  finally{GDLITE=L0;}return M;};}

/* ---- 見本の車両 ---- 部品の置き方は gpBlk（js/guard-parts.js） */
function gpSample(){const c=GDC.A;svArt({L:3,W:2,col:c,body:'armor',nose:'none',rear:'flat',it:[],rm:[[0,0,2,1,3]],en:[{t:'i4',i:0,j:0,r:0}]});
  items.push({id:nextId++,t:'bridge2',i:2,j:0,r:1,lv:0});CFG.acc={ant:false,boxes:false,grille:false,lights:false,pipes:false};CFG.endT={N:{off:1}};
  CFG.legs={on:true,t:'gd_guard',sz:2,L:[2,2,2],at:'under',wh:0,fold:false,lh:3,rh:.5,rl:.75,ro:0,sw:0,P:[{i:1,j:0,a:0,t:0},{i:1,j:1,a:0,t:0}],S:['armor','armor','armor'],toe:'std'};
  const w=[0,-1,0],K=[['hip'],['hull'],['front'],['eng'],['eye'],['ant'],['roll'],['side',1],['side',-1],['smoke',1],['smoke',-1],['can',1],['can',-1],['gunr',1],['gunl',-1],['mis',-1]];
  CFG.bk=K.map(([k,s])=>gpBlk(k,w,s||1));CFG.bk.forEach((B,i)=>B.id=i+1);rebuildOcc();}
SAMPLEV.guard.f=()=>gpSample();
