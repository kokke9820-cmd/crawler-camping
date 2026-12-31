/* ==== 置く前に、透けた姿で場所がわかる（作者の指示 2026-12-20「設置前に透過した絵でどこに置かれるかわかるようにする」） ====
   決まり：透けた姿は、本当に置く処理を「ためし」に動かして（dry）、できた物をそのまま描く。だから、見えた所と置かれる所は必ず同じになる。
     面の部品・面の武装・大型ブロック＝surf ／ 窓・扉・ハッチ・柵・壁・外壁の材質＝edge ／ 家具・設備・武装・積荷など＝item ／ 囲む物（部屋・幌・荷台・装甲床・エンジンなど）＝area ／ 履帯・タイヤ・脚・腕＝gear ／ 正面操縦席＝cab
   マウス：乗せた所に出る。指：押している間出て、指をずらすと指の少し上に動き、離した所に置く。2本目の指を置くか、車体の外で離すとやめる。窓・扉・壁・柵などの縁に付く物は、指でもマウスでも、なぞるとまっすぐな線で並び、離すと付く（lineAt）。家具などマスに置く物は、今までどおり押すと透けた姿と「置く」が出る
   左右対称がオンなら反対側にも出る。置けない所では赤くなるか、出ない。
   新しく足す物も、今ある置き方（CFG.bs・CFG.bk・EDG など・ITEMS・PAINT・trackEdit）に入れれば、そのまま出る ==== */
const GHO={on:false,key:'',sig:'',M:null,R:[],draw:null,ok:true,front:false,p:null,aim:null,at:0,ms:0,dirty:true,err:0,kind:''};
afterLoad(()=>{
  const J=o=>JSON.stringify(o),copy=o=>o==null?o:JSON.parse(J(o));
  // 置く処理を、画面・履歴・お金・保存を変えずに動かす
  function dry(f){const S={toast,changed,pushHist,showSel,buildPalette,updPal,selWinRender,pickTool,snapshot,noteRecent},V=[history,redoStack,SELS,SELW,SELD,SELE,SELB,SELG,selSet,selRect,PLQ,BKLAST,SYMPRE,CR,nextId,epaint,paint,SGUIDE],st=window.setTimeout,cr=CR;let m='';
    const no=()=>{};toast=s=>{m=String(s);};changed=no;pushHist=no;showSel=no;buildPalette=no;updPal=no;selWinRender=no;pickTool=no;noteRecent=no;snapshot=()=>'';GHO.dry=(GHO.dry||0)+1;window.setTimeout=()=>0;history=[];redoStack=[];selSet=new Set(selSet);
    try{return{r:f(),m};}finally{GHO.dry--;const paid=CR!==cr;window.setTimeout=st;({toast,changed,pushHist,showSel,buildPalette,updPal,selWinRender,pickTool,snapshot,noteRecent}=S);[history,redoStack,SELS,SELW,SELD,SELE,SELB,SELG,selSet,selRect,PLQ,BKLAST,SYMPRE,CR,nextId,epaint,paint,SGUIDE]=V;if(paid)saveCr();}}
  /* ---- 面に付ける物・ブロック ---- */
  function put2(f){const b0=CFG.bs,k0=CFG.bk;bkIds();const B=Array.isArray(b0)?b0:[],K=Array.isArray(k0)?k0:[];CFG.bs=B.slice();CFG.bk=K.slice();let nb,nk;
    try{dry(f);const h=new Set(B),g=new Set(K);nb=CFG.bs.filter(s=>!h.has(s));nk=CFG.bk.filter(s=>!g.has(s));}finally{CFG.bs=b0;CFG.bk=k0;}
    if(!nb.length&&!nk.length)return null;
    return{sig:J([nb,nk]),make(){const bs=CFG.bs,bk=CFG.bk,S=[VS_BK,BSW,ROOMBOX,WPNROT,WPNINFO,BSLAD,BSLADK,rebuildOcc],ids=new Set(nb.filter(s=>s.id!=null).map(s=>s.id)),ref=K.filter(q=>q&&ids.has(q.id));
      try{rebuildOcc=()=>{};CFG.bs=nb;CFG.bk=ref.concat(nk);const go=()=>{VS_BK=[];BSW=[];WPNROT=[];WPNINFO=[];blocksAll([]);};go();if(nb.length>1&&bsMxFix())go();
        return{P:VS_BK.filter(p=>p.bsq!=null||p.bk>=ref.length).map(bkStill),R:WPNROT.filter(e=>!e.bgw||-300000-e.id>=ref.length)};}finally{CFG.bs=bs;CFG.bk=bk;[VS_BK,BSW,ROOMBOX,WPNROT,WPNINFO,BSLAD,BSLADK,rebuildOcc]=S;}}};}
  /* ---- 窓・扉・ハッチ・柵・壁・外壁の材質 ---- */
  function edgePut(k,key,o,DP){const [i,j,d]=key.split(',').map(Number),[[a,b],[c,e]]=edgeCells(i,j,d),y0=lvY(k),v=EDG[k].get(key),n0=o.length,r1=isRoom(k,a,b),r2=isRoom(k,c,e),kk=k+':'+key;
    if(v&&v.t==='door'&&v.m)return;let h=CABH;
    if(r1&&r2){const g=edgeGeo(a,b,c-a,e-b);h=Math.min(roomH(k,a,b),roomH(k,c,e));if(!v)return;if(v.t==='door')doorDesign(o,spanG(g,v.w||1),y0,v.st,'full',[-.07,.07],DP,kk);else if(v.t==='wall'&&v.st&&WALLSTYLES[v.st])wallStyle(o,g,y0,CABH,v.st);else partWall(o,g,y0,CABH,v.t==='window'?v.st:null);}
    else if(r1||r2){const [x,z,X,Z]=r1?[a,b,c,e]:[c,e,a,b],g=edgeGeo(x,z,X-x,Z-z);h=roomH(k,x,z);if(v&&v.t==='door')doorDesign(o,spanG(g,v.w||1),y0,v.st,'full',null,DP,kk);else{const sk=SKIN[k].get(key);extWall(o,x,z,k,g,rng(1),winAt(k,x,z,X,Z),sk);if(sk&&(sk.ws||sk.wa))wallShapeAt(o,k,x,z,X-x,Z-z,g,sk);}}
    else{const s=surf(k,a,b),[x,z,X,Z]=s?[a,b,c,e]:[c,e,a,b],g=edgeGeo(x,z,X-x,Z-z),rv=RAIL[k].get(key);if(v&&v.t==='door')doorDesign(o,spanG(g,v.w||1),y0,v.st,'deck',[-.06,.02],DP,kk);else if(rv){railing(o,g,y0,rv.st);yShift(o,n0,-roofDrop(k,x,z));}}
    if(h<CABH)ySquash(o,n0,y0,h);}
  function edge(L0){const E=EDGET[tool],S=[EDG,RAIL,SKIN,ARM,ATT],g0=CFG.glacis,w0=CFG.wpc,cl=m=>m.map(x=>new Map(x));let N=[];
    const put=T=>{[EDG,RAIL,SKIN,ARM,ATT]=T;},T=S.map(cl);
    try{put(T);dry(()=>{for(const e of L0){epaint={snap:'',done:new Set(),changed:false,last:null};edgeApply(e);}});
      for(const n of[0,1,2])T[n].forEach((m,k)=>m.forEach((v,key)=>{const o=S[n][k].get(key);if(o!==v&&J(o)!==J(v))N.push([k,key,n,v]);}));}finally{put(S);CFG.glacis=g0;CFG.wpc=w0;rebuildOcc();}
    if(E.layer==='rail'&&E.st==='none')N=[];if(!N.length)return null;
    return{sig:'e'+J(N),make(){const o=[],DP=[];try{put(T);for(const [k,key] of N)edgePut(k,key,o,DP);}finally{put(S);}for(const p of DP)o.push(...p.parts,...p.gparts);return{P:o,R:[]};}};}
  /* ---- マスに置く物 ---- */
  function item(pv){const L1=[pv],out=[];if(symOn()&&(editMode==='int'||outItem(pv.t))){const m=symOf(Object.assign({},pv));if(m)L1.push(Object.assign(m,{id:-2}));}
    for(const o of L1){const st=stackTarget(o);if(st&&cargoN(st)<ITEMS[st.t].cargo.max){out.push([Object.assign({},st,{n:cargoN(st)+1,id:o.id}),true]);continue;}if(inB(o.i,o.j))out.push([o,!st&&fitsWhy(o,o.i,o.j,o.r||0).ok]);}
    if(!out.length)return null;return{sig:'i'+J(out),ok:out[0][1],make:()=>({P:items2parts(out.filter(q=>q[1]===out[0][1]).map(q=>q[0])),R:[]})};}
  function items2parts(A){const P=[],c0=CRANES.slice(),r0=ROTSINK;ROTSINK=null;try{for(const o of A)buildItemParts(o,P);}finally{ROTSINK=r0;CRANES.length=0;CRANES.push(...c0);}return P;}
  /* ---- 囲んで置く物 ---- */
  const adds=P=>!!P&&P.v!==0&&!P.paintAF&&!P.rh&&!P.cut&&!P.hc&&!P.rfit&&!P.shape&&!(P.horo&&!HOROS[P.v])&&!(P.carry&&P.v!=='add')&&!(P.eng&&!ENGINES[P.eng])&&!(P.track&&!P.eng&&!/^(add|tireadd|legadd|armadd)$/.test(P.track));
  const tileOf=(P,x,y)=>P.track?pickTrackTile(x,y):P.hull?pickHullTile(x,y):P.deck?pickDeckTile(x,y,curLv):pickTile(x,y);
  function area(pt){const P=PAINT[tool],k=pt.lv;const run=()=>{dry(()=>{paint=pt;return paintRect();});};
    if(P.track&&!P.eng)return gear(pt,P,run);
    if(P.eng){const e0=CFG.engines;let N;CFG.engines=copy(e0)||[];const b=new Set(CFG.engines.map(J));try{run();N=CFG.engines.filter(e=>!b.has(J(e)));}finally{CFG.engines=e0;}if(!N.length)return null;mxPair(N,e=>e.j+engFp(e)[1]/2);
      return{sig:'g'+J(N),front:true,make(){const f=[],c=effClear(),s=effClear;CFG.engines=N;effClear=()=>c;try{engineFaces(f);}finally{CFG.engines=e0;effClear=s;}return{P:[partOf(f)],R:[]};}};}
    if(P.horo){const h0=CFG.horo;let N;CFG.horo=copy(h0)||[];const b=new Set(CFG.horo.map(J));try{run();N=CFG.horo.filter(r=>!b.has(J(r)));}finally{CFG.horo=h0;}if(!N.length)return null;mxPair(N,r=>(r.j0+r.j1+1)/2);
      return{sig:'h'+J(N),make(){const o=[];for(const r of N)horoBuild(r,o);return{P:o,R:[]};}};}
    if(P.carry){const c0=CFG.carry;let N;CFG.carry=copy(c0)||[];const b=new Set(CFG.carry.map(J));try{run();N=CFG.carry.filter(r=>!b.has(J(r)));}finally{CFG.carry=c0;rebuildOcc();}if(!N.length)return null;return{sig:'c'+J(N),make(){const o=[];for(const c of N)carryParts(c,o);return{P:o,R:[]};}};}
    if(P.cargo){const i0=items;let N;items=i0.slice();try{run();N=items.filter(o=>!i0.includes(o));}finally{items=i0;rebuildOcc();}if(!N.length)return null;return{sig:'b'+J(N),make:()=>({P:items2parts(N),R:[]})};}
    if(P.roof){const r0=RHT;let N=[];RHT=r0.map(m=>new Map(m));const R1=RHT;try{run();R1.forEach((m,q)=>m.forEach((v,key)=>{if(/,5$/.test(key)&&v&&J(r0[q].get(key))!==J(v))N.push('r'+q+','+key.replace(/,5$/,''));}));}finally{RHT=r0;}if(!N.length)return null;
      const S1=new Set(N);return{sig:'r'+J(N.map(n=>[n,J([...R1[k]])])),make(){const lv=[];for(let q=0;q<NLV;q++)lv.push({nw:[],wf:[],pf:[]});RHT=R1;try{roofShapesAll(lv);}finally{RHT=r0;}return{P:lv.flatMap(g=>g.nw).filter(p=>S1.has(p.fpK)),R:[]};}};}
    if(P.afloor){const S=[AFD,AFT,AFS,AFR,AFG],T=S.map(a=>a.map(x=>x.slice()));try{[AFD,AFT,AFS,AFR,AFG]=T;run();}finally{[AFD,AFT,AFS,AFR,AFG]=S;}const C=[];for(let q=0;q<L*W;q++){if(T[0][k][q]&&T[4][k][q]!==S[4][k][q])C.push(q);}if(!C.length)return null;
      return{sig:'f'+J([tool,k,C,afShape,afTeeth,afRise]),make(){const D=T[0][k],keep=new Set(C);for(let q=0;q<D.length;q++)if(!keep.has(q))D[q]=0;const o=[],a=AFPARTS;AFPARTS=[];try{[AFD,AFT,AFS,AFR,AFG]=T;afloorMasses(k,o);}finally{[AFD,AFT,AFS,AFR,AFG]=S;AFPARTS=a;}return{P:o,R:[]};}};}
    // 部屋・デッキ・車台・床材：囲んだマスに、その形を作る
    const i0=Math.min(pt.a[0],pt.b[0]),i1=Math.max(pt.a[0],pt.b[0]),j0=Math.min(pt.a[1],pt.b[1]),j1=Math.max(pt.a[1],pt.b[1]),RS=[[j0,j1]];if(symOn()&&W-1-j1!==j0)RS.push([W-1-j1,W-1-j0]);
    if(!P.floor&&k>=MAXLV||k===0&&P.v===2&&!P.deck)return null;
    return{sig:'q'+J([tool,k,i0,i1,RS,RHSEL,L,W]),make(){const o=[],C=new Map();for(const [a,b] of RS)for(let j=a;j<=b;j++)for(let i=i0;i<=i1;i++)C.set(i+','+j,[i,j]);const y0=lvY(k);
      if(P.hull||P.deck){for(const [i,j] of C.values()){if(P.hull?hullAt(i,j):inB(i,j)&&surf(k,i,j))continue;const x=i-L/2,z=j-W/2;o.push(P.hull?boxPart(x,effClear(),z,x+1,FY+.01,z+1,HULL,{top:HULLT}):boxPart(x,y0-SLAB,z,x+1,y0+.01,z+1,CABT,{top:'#7a6a4a'}));}return{P:o,R:[]};}
      if(P.floor){const f0=FM[k];FM[k]=f0.slice();try{for(const [i,j] of C.values()){const s=inB(i,j)&&surf(k,i,j);if(!s)continue;FM[k][j*L+i]=P.v;o.push(floorPart(k,i,j,s,y0+.005,y0+.03,CABT));}}finally{FM[k]=f0;}return{P:o,R:[]};}
      const l0=LV[k],h=P.v===1?RHS[RHSEL]||CABH:0;LV[k]=l0.slice();try{const A=[...C.values()].filter(([i,j])=>inB(i,j)&&!(k===0&&!HMASK[j*L+i])&&l0[j*L+i]!==P.v);for(const [i,j] of A)LV[k][j*L+i]=P.v;
        for(const [i,j] of A){const x=i-L/2,z=j-W/2,n=o.length;o.push(boxPart(x,y0-(k?SLAB:0),z,x+1,y0+.02,z+1,CABT));for(const [dx,dz] of DIR4){const g=edgeGeo(i,j,dx,dz);if(P.v===1){if(!isRoom(k,i+dx,j+dz))extWall(o,i,j,k,g,rng(1),null,null);}else if(!surf(k,i+dx,j+dz))railing(o,g,y0,null);}
          if(P.v===1){if(h<CABH)ySquash(o,n+1,y0,h);o.push(boxPart(x,y0+h,z,x+1,y0+h+.05,z+1,CABT));}}}finally{LV[k]=l0;}return{P:o,R:[]};}};}
  const mxPair=(N,mid)=>{if(N.length===2&&Math.abs(mid(N[0])+mid(N[1])-W)<.01){const a=mid(N[0])<mid(N[1])?N[0]:N[1];a.mx=1;}};
  /* ---- 履帯・タイヤ・脚・腕：新しく足す物だけを、いつもの描き方で透かして描く ---- */
  function gear(pt,P,run){const t=P.track,K=t==='add'?'tracks':t==='tireadd'?'tires':t==='legadd'?'legs':'arms',c0=CFG[K],id=p=>K==='tracks'?J([p.x0,p.x1,p.z0,p.z1]):p.i+','+p.j;
    const list=()=>K==='tracks'?CFG.tracks||[]:K==='tires'?tireCfg().P||tireStdCells():K==='legs'?legCfg().P||legStdCells():armCfg().P;
    let B,A,c1;const Z=Object.assign({},CFG);CFG[K]=copy(c0);const s0=K==='tracks'?null:list().map(id);try{if(K==='tracks'){const q=CFG.trackCustom;tracksToCustom();B=new Set(CFG.tracks.map(id));}else B=new Set(s0);run();A=list().filter(p=>!B.has(id(p)));c1=CFG[K];}finally{for(const q of Object.keys(CFG))if(!(q in Z))delete CFG[q];Object.assign(CFG,Z);if(K==='tracks')buildTrack();}
    if(!A.length)return null;const sig='t'+J([K,A,c1&&c1.t,CFG.trk,CFG.wr]);
    if(K==='tracks')return{sig,front:true,make(){const o=[];let R=[];CFG.tracks=A;CFG.trackCustom=true;try{buildTrack();R=TK.rows.slice();}finally{Object.assign(CFG,Z);if(!('tracks' in Z))delete CFG.tracks;if(!('trackCustom' in Z))delete CFG.trackCustom;buildTrack();}
      for(const r of R)for(const U of r.units){const n=Math.max(24,U.N),z0=r.zc-r.tw/2,z1=r.zc+r.tw/2,th=TK.th*.6,f=[];for(let q=0;q<n;q++){const a=trackAt(U,q/n*U.Lt),b=trackAt(U,((q+.82)/n*U.Lt)%U.Lt),nx=-a[3]*th,ny=a[2]*th,cen=[(a[0]+b[0])/2,(a[1]+b[1])/2,r.zc];
            o.push(partOf([polyFace([[a[0]+nx,a[1]+ny,z0],[b[0]+nx,b[1]+ny,z0],[b[0]+nx,b[1]+ny,z1],[a[0]+nx,a[1]+ny,z1]],'#5a564c',[cen[0]-nx*4,cen[1]-ny*4,cen[2]]),polyFace([[a[0]-nx,a[1]-ny,z0],[b[0]-nx,b[1]-ny,z0],[b[0]-nx,b[1]-ny,z1],[a[0]-nx,a[1]-ny,z1]],'#46423a',[cen[0]+nx*4,cen[1]+ny*4,cen[2]])]));}
          for(const w of [...U.wheels.map(w=>[w.x,w.y,w.r]),[U.idl.x,U.idl.y,U.idl.r],[U.spr.x,U.spr.y,U.spr.r]])o.push(prismZ(w[0],w[1],w[2],z0+r.tw*.12,z1-r.tw*.12,16,'#7a7460','#8e886e'));}
      return{P:o,R:[]};}};
    const S1=new Set(A.map(id)),keep=q=>S1.has(id(q.p||q));
    return{sig,front:true,make:()=>({P:[],R:[]}),draw(VM){const T=[tirePts,legGeom,armCfg,effClear];CFG[K]=c1;try{const cl=effClear();effClear=()=>cl;
        if(K==='tires'){const p=tirePts().filter(keep);tirePts=()=>p;drawTires(VM);}else if(K==='legs'){const f=legGeom;legGeom=function(){const G=f.apply(this,arguments);if(G.pts)G.pts=G.pts.filter(q=>S1.has(q.i+','+q.j)||q.p&&keep(q));return G;};drawLegs(VM);}else{const c=armCfg();c.P=c.P.filter(keep);armCfg=()=>c;drawArms(VM);}}
      finally{CFG[K]=c0;[tirePts,legGeom,armCfg,effClear]=T;}}};}
  /* ---- 正面操縦席 ---- */
  function cab(x,y){const o=pickItemRay(x,y);if(!o||!ITEMS[o.t].cockpit||CABFSEL==='none')return null;const A=[Object.assign({},o,{cf:CABFSEL})],m=symOn()&&itMate(o);if(m)A.push(Object.assign({},m,{cf:CABFSEL}));return{sig:'k'+J(A),make:()=>({P:items2parts(A),R:[]})};}

  /* ---- いまの道具で、どの透けた姿を出すか ---- */
  const live=()=>!DRIVE.on&&editMode!=='view'&&editable()&&!document.body.classList.contains('titling');
  const isEdge=()=>{const E=EDGET[tool];return!!E&&!E.recolor&&!E.retune&&!E.reset&&!E.paint&&!E.wErase&&!E.waErase&&!E.wpsave&&!E.dhErase&&!E.winOnly&&E.layer!=='apaint'&&(E.layer==='rail'?!!E.st:E.layer==='skin'?!!(E.body||E.wshape||E.wpreset):E.t==='wall'||!!(E.t&&E.st));};
  const ekind=()=>tool==='cabfSet'?'cab':tool==='blkAdd'?'blk':ITEMS[tool]?mode==='out'&&editMode==='ext'&&(WSTAT[tool]||CFG.tb)&&tool!=='sponson'&&!gearView()?'wpn':'item':EDGET[tool]&&bsKind(EDGET[tool])&&extTool()?'bs':isEdge()?'edge':PAINT[tool]&&adds(PAINT[tool])?'area':'';
  const atEdge=(x,y)=>extTool()?wallPick(x,y):pickEdge(x,y);
  // 押すと、付いている物が選ばれる所（vehicle-late.js の placing）では、透けた姿を出さない
  const over=(x,y)=>{if(mode!=='out'||editMode!=='ext'||gearView()||!catMode()||!(CFG.bs||[]).length||!(EDGET[tool]||PAINT[tool]||ITEMS[tool]))return false;CATG.on++;let q=null;try{q=sgRay(x,y);}finally{CATG.on--;}if(!q)return false;const b=bodyHit(x,y);return!b||b.t>q.t-.03;};
  function find(x,y){const k=ekind();if(!(GHO.aim&&GHO.aim.k==='edge')&&over(x,y))return null;if(k==='cab')return cab(x,y);if(k==='blk')return put2(()=>bkTap(x,y));
    if(k==='wpn')return put2(()=>wpnPlace(x,y));if(k==='bs')return put2(()=>bsTap(x,y));
    if(k==='edge'){if(extBox)return null;const L0=GHO.aim&&GHO.aim.L||[atEdge(x,y)].filter(Boolean);return L0.length?edge(L0):null;}
    if(k==='area'){const t=tileOf(PAINT[tool],x,y);return t?area({lv:PAINT[tool].hull||PAINT[tool].track?0:curLv,tool,snap:'',a:t,b:t}):null;}return null;}
  function clear(){GHO.on=false;GHO.sig='';GHO.key='';GHO.draw=null;GHO.surf=false;}
  function show(q,kind){if(!q){clear();return;}GHO.ok=q.ok!==false;GHO.front=!!q.front;GHO.kind=kind;GHO.surf=kind==='wpn';
    if(q.sig!==GHO.sig){const r=q.make();GHO.M=fillMesh(GHO.M||mkMesh(),r.P,{});for(const e of GHO.R)freeMesh(e.mesh);GHO.R=r.R.map(e=>Object.assign(e,{mesh:fillMesh(mkMesh(),e.parts,{})}));GHO.draw=q.draw||null;GHO.sig=q.sig;GHO.n=r.P.length;}GHO.on=true;}
  function tick(){const k=live()?ekind():'';if(!k){clear();return;}const now=performance.now();
    try{
      // マスに置く物：置く前の確認が出ている間と、面に付かない武装
      const pend=pending&&pending.kind==='item'&&pending.i!=null;
      if(pend||k==='item'){const pv=previewItem();show(pv&&item(pv),'item');if(pend&&GHO.on){const P=pendingInfo();if(P&&!P.w.ok)GHO.ok=false;}return;}
      if(paint&&PAINT[paint.tool]){if(!adds(PAINT[paint.tool])){clear();return;}const key='p'+J([paint.a,paint.b,paint.lv,tool,symOn()]);if(key===GHO.key)return;show(area(Object.assign({},paint)),k);GHO.key=key;return;}
      const p=GHO.p;if(!p||epaint||!GHO.aim&&ptrs.size||sgrab||grab||ggrab){if(p&&k==='wpn'&&!ptrs.size){}else{clear();GHO.key='';return;}}
      if(!p){clear();GHO.key='';return;}
      const ln=GHO.aim&&GHO.aim.k==='edge'&&GHO.aim.L;   // なぞっている間は、線が変わったときだけ調べ直す（指が動くたびに調べない）
      const key=J([ln?0:p.x|0,ln?0:p.y|0,tool,cam.yaw,cam.pitch,cam.dist,cam.tx,cam.ty,cam.tz,CB.ver,curLv,rotNext,GHO.aim&&GHO.aim.L]);
      if(key===GHO.key&&!GHO.dirty)return;if(now-GHO.at<Math.min(400,GHO.ms*2))return;   // 重い車両では、調べる回数を自動で減らす
      GHO.dirty=false;const q=find(p.x,p.y);
      if(!q&&k==='wpn'){GHO.surf=false;if(GHO.aim)hoverTile=pickTile(p.x,p.y);const pv=previewItem();show(pv&&item(pv),'item');GHO.key='';}else{show(q,k);GHO.key=key;}
      GHO.at=performance.now();GHO.ms=GHO.at-now;
    }catch(e){clear();if(GHO.err++<5)console.warn('置く前の姿',e);}}
  /* ---- 描く：先に奥行きだけを描いてから色を重ねるので、中身が透けて重ならない ---- */
  function paintG(VM){if(!GHO.on)return;const gA=GHOSTA,A=.7,tint=GHO.ok?[.45,1,.72,.42]:[1,.12,.06,.62];
    const all=()=>{const _d=drawMesh;drawMesh=(m,X,o)=>_d(m,X,Object.assign({},o,{alpha:A,tint,noLines:true}));try{drawMesh(GHO.M,VM);for(const e of GHO.R)drawMesh(e.mesh,M4.mul(VM,rotMat(e)));if(GHO.draw)GHO.draw(VM);}finally{drawMesh=_d;}};
    try{GHOSTA=1;if(GHO.front)gl.depthRange(0,.02);gl.polygonOffset(-1,-2);gl.depthMask(true);gl.colorMask(false,false,false,false);all();gl.colorMask(true,true,true,true);gl.depthMask(false);all();}
    catch(e){clear();if(GHO.err++<5)console.warn('置く前の姿',e);}
    finally{gl.colorMask(true,true,true,true);gl.depthMask(true);gl.polygonOffset(1,1);gl.depthRange(0,1);GHOSTA=gA;}}
  {const _v=drawVehBody;drawVehBody=function(sky,t,main){const r=_v.apply(this,arguments);if(main&&!DRIVE.on&&!THUMBING&&!(typeof CBREC!=='undefined'&&CBREC)){tick();if(GHO.on){useMain(sky.light,false);paintG(vehMatrix());}}return r;};}
  // 面に付くときは、マスの方の印を出さない
  {const _p=previewItem;previewItem=function(){if(GHO.on&&GHO.surf&&!(pending&&pending.kind==='item'))return null;return _p.apply(this,arguments);};}

  GHO.find=find;GHO.ekind=ekind;GHO.area=area;GHO.item=item; // 調べるとき用
  /* ---- マウスと指 ---- */
  const C=cv;C.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!ptrs.size)GHO.p={x:e.clientX,y:e.clientY};},true);
  C.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!ptrs.size){GHO.p=null;hoverTile=null;hoverEdge=null;hoverWall=null;}});
  addEventListener('keydown',()=>{GHO.dirty=true;});addEventListener('click',()=>{GHO.dirty=true;});
  /* 窓・扉・壁・柵などを、なぞって続けて付ける（作者の指示 2026-12-30「はじめの引いた角度のまま直線で進む。途中で直角に付いたりしない。離すまで透過の仮の姿で結果を示す」）
     押した所から12ドット動いたときの向きで、線の向きを決める。あとは指がそれても、その線の上だけを伸び縮みする。内装は床の前後か左右、外観は押した壁の横か縦（階をまたぐ） */
  function lineAt(x,y){const a=GHO.aim;if(!a.s){const w=atEdge(x,y);if(!w)return;a.s=w;a.sx=x;a.sy=y;a.L=[w];const ext=a.ext=extTool();
        if(ext){const [O,D]=bkRay(x,y);a.P=v3.add(O,v3.mul(D,w.t));}else{const g=pickFloor(x,y);a.P=[g[0]-L/2,lvY(curLv),g[1]-W/2];}return;}
    const s=a.s,E=EDGET[tool],lim=(v,n)=>clamp(Math.floor(v),0,n-1);
    if(!a.ax){const dx=x-a.sx,dy=y-a.sy;if(Math.hypot(dx,dy)<12){a.L=[s];return;}setupCam();const o=projPt(a.P);let b=-1;for(const c of a.ext?[s.d===1?0:2,1]:[0,2]){const Q=a.P.slice();Q[c]+=.2;const q=projPt(Q);if(!o||!q)continue;const u=q[0]-o[0],v=q[1]-o[1],l=Math.hypot(u,v);if(l<.3)continue;const m=Math.abs(u*dx+v*dy)/l;if(m>b){b=m;a.ax='xyz'[c];}}if(!a.ax)return;
      if(!a.ext){const d=a.ax==='x'?1:0;if(s.d!==d)a.s=d?{i:lim(a.P[0]+L/2,L),j:clamp(Math.round(a.P[2]+W/2)-1,-1,W-1),d}:{i:clamp(Math.round(a.P[0]+L/2)-1,-1,L-1),j:lim(a.P[2]+W/2,W),d};}}
    let P;if(a.ext){const [O,D]=bkRay(x,y),n=s.d===1?2:0;if(Math.abs(D[n])<1e-3)return;const t=(a.P[n]-O[n])/D[n];if(!(t>0))return;P=v3.add(O,v3.mul(D,t));}else{const g=pickFloor(x,y);if(!g)return;P=[g[0]-L/2,0,g[1]-W/2];}
    const e=a.s,out=[];if(a.ax==='y'){const k1=clamp(Math.floor((P[1]-lvY(0))/LH),0,NLV-1),u=k1<e.k?-1:1;for(let k=e.k;;k+=u){out.push(Object.assign({},e,{k}));if(k===k1)break;}}
    else{const f=a.ax==='x'?'i':'j',c=a.ax==='x'?lim(P[0]+L/2,L):lim(P[2]+W/2,W),w=E.t==='door'&&E.st?doorW:1,c0=e[f],u=c<c0?-1:1,n=Math.floor((u>0?c-c0:c0+w-1-c)/w);for(let q=0;q<=Math.max(0,n);q++)out.push(Object.assign({},e,{[f]:c0+u*q*w}));}
    a.L=out;}
  const LIFT=58,at=(a,e)=>{const m=a.mv||Math.hypot(e.clientX-a.sx,e.clientY-a.sy)>12;if(m&&!a.mv){a.mv=true;toast('指の少し上に付きます。離すと決まり、車体の外で離すとやめます');}return{x:e.clientX,y:e.clientY-(a.mv?LIFT:0)};};
  C.addEventListener('pointerdown',e=>{
    const a=GHO.aim;if(a){/* 2本目の指：やめて、カメラを動かす */GHO.aim=null;GHO.p=null;clear();ptrs.set(a.id,{x:a.x,y:a.y});return;}
    if(e.button||!e.isPrimary||ptrs.size||!live()||extTool()&&extBoxMode)return;const k=ekind();if(e.pointerType==='mouse'&&k!=='edge')return;if(!['bs','wpn','blk','edge','cab'].includes(k))return;
    const x=e.clientX,y=e.clientY;
    if(k==='edge'){const w=atEdge(x,y);if(!w&&extTool())return;/* 外壁でない所は、カメラを回す */e.stopImmediatePropagation();try{C.setPointerCapture(e.pointerId);}catch(_){}GHO.aim={id:e.pointerId,ms:e.pointerType==='mouse',k,x,y,L:[]};lineAt(x,y);GHO.p={x,y};GHO.key='';hoverEdge=hoverWall=null;return;}
    let q=null;GHO.aim={id:e.pointerId,sx:x,sy:y,x,y,k,L:null};try{q=find(x,y);}catch(err){console.warn(err);}
    if(!q){GHO.aim=null;return;}
    e.stopImmediatePropagation();try{C.setPointerCapture(e.pointerId);}catch(_){}GHO.p={x,y};GHO.key='';try{show(q,k);}catch(err){}},true);
  C.addEventListener('pointermove',e=>{const a=GHO.aim;if(!a||e.pointerId!==a.id)return;e.stopImmediatePropagation();a.x=e.clientX;a.y=e.clientY;if(a.k==='edge'){lineAt(a.x,a.y);GHO.p={x:a.x,y:a.y};return;}const p=at(a,e);GHO.p=p;
    },true);
  C.addEventListener('pointerup',e=>{const a=GHO.aim;if(!a||e.pointerId!==a.id)return;if(a.k==='edge')lineAt(e.clientX,e.clientY);const p=a.k==='edge'?{x:e.clientX,y:e.clientY}:at(a,e);GHO.aim=null;GHO.p=a.ms?p:null;GHO.key='';GHO.dirty=true;clear();ptrs.delete(e.pointerId);
    hoverTile=null;if(a.mv&&a.k!=='edge'&&!find(p.x,p.y)&&!(a.k==='wpn'&&pickTile(p.x,p.y))||a.k==='edge'&&!a.L.length){e.stopImmediatePropagation();toast('そこには付けられないので、置いていません');return;}
    if(a.k==='edge'){epaint={snap:snapshot(),done:new Set(),changed:false,last:null,warned:a.L.length>1?1:0};for(const w of a.L)edgeApply(w);if(a.L.length>1&&!epaint.changed)toast('この線の上には、新しく付けられる所がありません');}
    else if(a.k==='bs')bsTap(p.x,p.y);else tap(p.x,p.y,e.pointerType);},true);
  C.addEventListener('pointercancel',e=>{if(GHO.aim&&e.pointerId===GHO.aim.id){GHO.aim=null;GHO.p=null;clear();}},true);
});
