'use strict';
/* ==== 囲んで選ぶ（作者の指摘 2026-12-26「範囲選択が使えない」） ====
   前は、床のマスで囲み、置いた物（家具・積荷）だけを選んでいた。外側では装甲・壁のパーツ・ブロックなどを囲んでも選べず、車両の外から引き始めると何も起きなかった。
   ・外側：画面の上で四角く囲む。四角の中を細かく「押した」ことにして、選べた物を集める＝押して選べる物と、いつも同じになる（開いている分類の決まりも同じ）。
     真ん中が四角の中にある物だけを選ぶ。1つもないときは、少しでも触れた物。
   ・室内と「型」：今までどおり床のマスで囲む（部屋の形を「型に保存」するため）。車両の外から引き始めてもよい。
   ・まとめて選んだ物（MSEL.A）：最後の1つをふつうに選んだ状態にしておき、動かす・回す・大きさ・撤去を、1つずつ選び直しながら全部に当てる（run）。組み直しと「戻す」は1回分。
     左右対称がオンのときは、組の片方だけに当てる（両方に当てると2倍動くため）。ほかの物を選ぶと、まとまりは解ける。置いた物だけのときは、前からある selSet をそのまま使う ==== */
// 棚に出ている分類の名前（絵文字なし）
const catName=t=>{const g=grpOf(editMode,t);return g?g[0].replace(/^[^\p{L}\p{N}]+/u,''):'';};
const MSEL={A:[],s:'',in:false,t:0,mode:false/* 「選択」の横が「範囲」になっている間（build-pad.js） */};let BOXR=null;
{
  // いま選んでいる物を、あとで選び直せる形にする
  const gc=g=>({t:'gear',g:Object.assign({},g),id:g.kind==='track'?'getrack'+g.k:'ge'+g.kind+g.i+','+g.j});// 足回り（脚・タイヤ・履帯・腕）
  const gsel=(g,f)=>{const o=SELG;SELG=g;try{return f();}finally{SELG=o;}},gP=()=>SELG.kind==='track'?selgT():SELG.kind==='arm'?armSelP():selgP();
  const cap=()=>{if(SELG)return gc(SELG);if(SELE)return{t:'fx',K:SELE.K,id:'fx'+SELE.K};const v=typeof seldV==='function'&&seldV();if(v)return{t:'edge',D:Object.assign({},SELD),id:'ed'+SELD.k+'|'+SELD.key};
    if(selwS()){const s=selwS();return{t:'bs',s,w:1,id:'bs'+SELW.q};}if(selsOn()){const s=selsS();if(s)return{t:'bs',s,mq:SELS.mq0,id:'bs'+SELS.q};const w=SELS.wall;return{t:'wl',w,id:'wl'+[w.k,w.key,w.c&&w.c.kind,w.c&&(w.c.id||w.c.bd||''),w.c&&w.c.b!=null?w.c.b:''].join('|')};}
    const B=selbB();if(B)return{t:'bk',k:SELB.k,s:B.s,id:'bk'+SELB.k};const I=[...selSet];return I.length?{t:'item',I,id:'it'+I.join()}:null;};
  const ok=a=>a.t==='gear'?!!gsel(a.g,gP):a.t==='bs'?(CFG.bs||[]).includes(a.s):a.t==='bk'?!!(CFG.bk||[])[a.k]&&CFG.bk[a.k].s===a.s/* 左右の組は、動かすと片方が作り直されるので、番号で覚える */:a.t==='fx'?fpAlive(a.K):a.t==='wl'?!!rmSegHas(a.w.k,a.w.key,a.w.c):a.t==='edge'?!!(EDG[a.D.k]&&EDG[a.D.k].get(a.D.key)):items.some(o=>a.I.includes(o.id));
  const pick=a=>{rmClear();if(!ok(a))return false;if(a.t==='gear')SELG=Object.assign({},a.g);else if(a.t==='fx')SELE={K:a.K};else if(a.t==='edge')SELD=Object.assign({},a.D);else if(a.t==='bs'){const q=CFG.bs.indexOf(a.s);if(a.w)SELW={q};else{SELS={q};if(a.mq!=null)SELS.mq0=a.mq;}}else if(a.t==='wl')SELS={wall:a.w};else if(a.t==='bk')selbPick(a.k);else selSet=new Set(a.I);return true;};
  const lead=()=>{const a=cap();return a?a.id:'';};
  let busy=false;MSEL.on=()=>{if(MSEL.in||busy||!MSEL.A.length)return false;if(tool!=='select'||editMode!==MSEL.m||lead()!==MSEL.s||!MSEL.A.every(ok)){MSEL.A=[];return false;}return true;};
  MSEL.n=()=>MSEL.A.reduce((n,a)=>n+(a.t==='item'?a.I.length:1),0);
  // 組み直し・知らせ・「戻す」の記録を止めて、f をする
  const quiet=f=>{const H=history.slice(),R=redoStack.slice(),k=['changed','showSel','selWinRender','buildPalette','toast'],o=[changed,showSel,selWinRender,buildPalette,toast];let m='';
    const fr=FRUN,wr=WRUN;FRUN=WRUN=false;/* 「並び全部」は、まとめて選んだときは使わない（何度も動くため） */changed=()=>{};showSel=()=>{};selWinRender=()=>{};buildPalette=()=>{};toast=s=>{m=s;};MSEL.in=true;
    try{f();}finally{[changed,showSel,selWinRender,buildPalette,toast]=o;history.length=0;history.push(...H);redoStack=R;MSEL.in=false;FRUN=fr;WRUN=wr;}return m;};
  // 壁に付いた物は、動かせる「面の部品」に替えてから動かす（1つを動かすときと同じ）
  const conv=()=>{if(!MSEL.A.some(a=>a.t==='wl'))return;quiet(()=>{const N=[];let g=0;for(const a of MSEL.A){if(a.t!=='wl'){N.push(a);continue;}if(!pick(a)){g++;continue;}if(selsConvert()){const c=cap();if(c&&c.t==='bs')N.push(c);}}
    // 反対側と一緒に替わった物は、替わった先で覚え直す
    if(g)for(const c of N.slice())if(c.mq!=null&&CFG.bs[c.mq]&&!N.some(a=>a.s===CFG.bs[c.mq]))N.push({t:'bs',s:CFG.bs[c.mq],id:'bs'+c.mq});MSEL.A=N;});changed(true);};
  const bkM=k=>{const M=bkMirror(CFG.bk[k]);return CFG.bk.findIndex((o,q)=>q!==k&&bkSame(o,M));};
  // 左右の組は片方だけ
  const half=A=>{const S=new Set(),R=[];for(const a of A){if(S.has(a.id))continue;let m=null;if(a.t==='gear')m=gsel(a.g,()=>{const p=gP();if(!p)return null;if(a.g.kind==='track'){const t=trkMate(p);return t?'getrack'+CFG.tracks.indexOf(t):null;}return p.m>=0?gc({kind:a.g.kind,i:p.P[p.m].i,j:p.P[p.m].j}).id:null;});else if(a.t==='fx'){const K=fpMate(a.K);m=K&&'fx'+K;}else if(a.t==='bs'){const q=a.mq!=null?a.mq:bsMate(CFG.bs.indexOf(a.s));m=q!=null?'bs'+q:null;}else if(a.t==='bk'){const n=bkM(a.k);m=n>=0?'bk'+n:null;}else if(a.t==='edge'){const k=seldMate(a.D.k,a.D.key);m=k?'ed'+a.D.k+'|'+k:null;}if(m)S.add(m);S.add(a.id);R.push(a);}return R;};
  const done=()=>{const L=MSEL.A.filter(ok);MSEL.A=L;if(L.length)pick(L[L.length-1]);else rmClear();const c=cap();MSEL.s=c?c.id:'';if(L.length)L[L.length-1]=c;};
  // 選んである全部に、f を1つずつ
  MSEL.run=f0=>{if(!editable()){toast('改造は都市の中でだけできます');return;}const pt=SELG&&SELG.pt,sp=()=>{if(SELG&&SELG.kind==='leg'){if(pt)SELG.pt=pt;else delete SELG.pt;}},f=()=>{sp();f0();};/* 脚の部分を選んでいるときは、どの脚もその部分に当てる */const snap=snapshot();busy=true;try{conv();let m='';const M=quiet(()=>{let Q=half(MSEL.A);const gs=()=>JSON.stringify([CFG.tires,CFG.legs,CFG.tracks,CFG.arms]);
      // 左右の相手は、動かしたあとの場所で覚え直す
      const mt=a=>a.t!=='gear'||a.g.kind==='track'?null:gsel(a.g,()=>{const p=gP();return p&&p.m>=0?gc({kind:a.g.kind,i:p.P[p.m].i,j:p.P[p.m].j}):null;});
      while(Q.length){const N=[];let mv=false;for(const a of Q){if(!pick(a))continue;const g=a.t==='gear',s=g&&gs(),b=mt(a);f();if(g&&gs()===s){N.push(a);continue;}mv=true;const c=cap();if(c&&c.t===a.t){const n=MSEL.A.indexOf(a);if(n>=0)MSEL.A[n]=c;if(b){const e=mt(c),q=MSEL.A.findIndex(o=>o.id===b.id&&o!==c);if(e&&q>=0)MSEL.A[q]=e;}}}
        /* となりの物が先に動くと空く場所があるので、動けなかった物は、もう1度 */if(!N.length||!mv)break;Q=N;}});m=M;
    done();if(snapshot()!==snap){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);}else if(m)toast(m);done();sp();}finally{busy=false;}showSel();selWinRender();PLIST.flashAll();};
  // 置いた物だけを、いくつも選んでいるとき（selSet）にも、同じように当てる
  MSEL.only=f=>{const a=cap();if(!a)return;MSEL.A=[a];MSEL.m=editMode;MSEL.s=a.id;try{MSEL.run(f);}finally{MSEL.A=[];}};
  let _i=rmInfo;
  MSEL.rm=()=>{const fr=FRUN,wr=WRUN;FRUN=WRUN=false;const A=half(MSEL.A),I=A.map(a=>{pick(a);return[a,_i()];}).filter(q=>q[1]),two=I.some(q=>q[1].both),all=MSEL.A.slice();done();FRUN=fr;WRUN=wr;
    const go=both=>()=>{const fr=FRUN,wr=WRUN;FRUN=WRUN=false;const L=both?I.map(q=>q[0]):all,bs=new Set(),bk=new Set(),rest=[];for(const a of L){if(a.t==='bk'){bk.add(CFG.bk[a.k]);if(both){const m=bkM(a.k);if(m>=0)bk.add(CFG.bk[m]);}continue;}if(a.t==='bs'){bs.add(a.s);if(both){const m=bsMate(CFG.bs.indexOf(a.s));if(m!=null)bs.add(CFG.bs[m]);}}else rest.push(a);}
      if(bk.size)CFG.bk=CFG.bk.filter(b=>!bk.has(b));if(bs.size)CFG.bs=CFG.bs.filter(s=>!bs.has(s));const nm=a=>a.t==='fx'?+a.K.slice(1)||0:a.t==='gear'&&a.g.kind==='track'?a.g.k:0;rest.sort((a,b)=>nm(b)-nm(a));/* 番号で覚えている物は、後ろから外す */
      for(const a of rest){if(!pick(a))continue;const R=_i();if(R)(both&&R.both||R.one)();}MSEL.A=[];FRUN=fr;WRUN=wr;};
    return I.length?{n:MSEL.n()+'個',one:go(false),both:two?go(true):null}:null;};
  /* ---- 四角の中の物を集める ---- */
  // 開いている分類の部品を、部品一覧（PLIST.all）から1つずつ調べる。前は、四角の中を細かく「押した」ことにして集めていて、ほかの部品の陰にある物や細い物が抜け、1つも選べない分類があった（作者の指摘 2026-12-26）
  const inCat=o=>{const k=o.id.slice(0,2),v=o.id.slice(2),I=editMode==='int';if(k==='it'){const t=items.find(q=>q.id==v);return!!t&&catItem(t)&&(!I||(t.lv||0)===curLv);}if(k==='fx')return catFx(v);if(k==='bs')return catBs(CFG.bs[v]);if(k==='bk')return catBlkT(CFG.bk[v]);if(k==='ed')return catIn(o.T)&&(!I||+v.split('|')[0]===curLv);return k==='wl'&&catIn(o.T);};
  // 車体を突き抜けた向こう側にあって、見えない物か。階ごとの部屋の箱と、車台の箱で見る（外側だけ）
  function hulls(){const R=[],q=.35;for(let lv=0;lv<MAXLV;lv++){let i0=99,i1=-1,j0=99,j1=-1;for(let j=0;j<W;j++)for(let i=0;i<L;i++)if(LV[lv]&&LV[lv][j*L+i]){i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);}if(i1>=i0)R.push([i0-L/2+q,lvY(lv),j0-W/2+q,i1+1-L/2-q,lvY(lv)+2,j1+1-W/2-q]);}return R;}
  const behind=(H,c)=>{const D=v3.sub(c,eye);return H.some(b=>{let a=0,z=1;for(let k=0;k<3;k++){if(b[k]>=b[k+3])return false;if(Math.abs(D[k])<1e-9){if(eye[k]<b[k]||eye[k]>b[k+3])return false;continue;}let p=(b[k]-eye[k])/D[k],q=(b[k+3]-eye[k])/D[k];if(p>q)[p,q]=[q,p];a=Math.max(a,p);z=Math.min(z,q);}return a<z-.004&&z<.999;});};
  const onScr=V=>{const S=V.map(p=>projPt(vtx(p))).filter(Boolean);if(!S.length)return null;const X=S.map(p=>p[0]),Y=S.map(p=>p[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];},corn=b=>{const V=[];for(let i=0;i<8;i++)V.push([b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]]);return V;};
  // 四角の中に真ん中がある＝2、少し触れている＝1、外＝0
  const hit=(q,x0,y0,x1,y1)=>{if(!q)return 0;const x=(q[0]+q[2])/2,y=(q[1]+q[3])/2;return x>=x0&&x<=x1&&y>=y0&&y<=y1?2:q[2]>x0&&q[0]<x1&&q[3]>y0&&q[1]<y1?1:0;};
  function scan(x0,y0,x1,y1){setupCam();const H=editMode==='ext'?hulls():[],R=[[],[],[],[]];for(const o of PLIST.all())if(o.b&&inCat(o)){const h=hit(onScr(corn(o.b)),x0,y0,x1,y1);if(h)R[behind(H,fpMid(o.b))?h===2?3:0:h].push(o);}
    const A=[],S=new Set(),o=[setLv,ADJ.open],c0=curLv;quiet(()=>{setLv=k=>{curLv=k;};try{/* 見えている物が1つもないときだけ、裏の物を選ぶ */for(const p of R[2].length?R[2]:R[3].length?R[3]:R[1]){rmClear();SELD=null;p.pick();const a=cap();if(a&&!S.has(a.id)){S.add(a.id);A.push(a);}}}finally{[setLv,ADJ.open]=o;curLv=c0;rmClear();SELD=null;}});A.hid=R[2].length?R[3].length:0;return A;}
  // 足回り：見えている形のまわりの箱で決める。車体の陰に半分隠れる物なので、真ん中が四角の中にあれば選ぶ
  const gearBoxes=()=>GEARHIT.list().map(q=>{const V=[];for(const [b,M]of q.b?[[q.b,q.M]]:(q.ops||[]).map(o=>[GEARHIT.T(o.m).b,o.M]))for(let i=0;i<8;i++){const p=[b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]];V.push(M?m4pt(M,p):p);}return{q,V};}).filter(o=>o.V.length);
  const gearOf=q=>{if(q.kind!=='track')return{kind:q.kind,i:q.p.i,j:q.p.j};if(!customTracks())tracksToCustom();/* 画面で1本を押したときと同じく、1本ずつ動かせる形にする */const z=q.r.zc,x=(q.b[0]+q.b[3])/2,k=(CFG.tracks||[]).findIndex(t=>Math.abs((t.z0+t.z1)/2-z)<.3&&Math.min(t.x0,t.x1)-1<x&&Math.max(t.x0,t.x1)+1>x);return k<0?null:{kind:'track',k};};
  function gears(x0,y0,x1,y1){if(!gearView())return[[],[]];const R=[],T=[];
    for(const {q,V}of gearBoxes()){let h=hit(onScr(V),x0,y0,x1,y1);
      // 脚と腕は大きく張り出して、真ん中が四角や画面の外に出やすい。節の3つに1つが中にあれば選ぶ
      if(h===1&&q.ops&&V.length>8){let n=0;for(let i=0;i<V.length;i+=8){const c=projPt(vtx([0,1,2].map(k=>(V[i][k]+V[i+7][k])/2)));if(c&&c[0]>=x0&&c[0]<=x1&&c[1]>=y0&&c[1]<=y1)n++;}if(n*3>=V.length/8)h=2;}
      if(h)(h===2?R:T).push(q);}
    return R.length?[gearCaps(R),[]]:[[],T];}
  const gearCaps=Q=>{const S=new Set(),O=[];for(const q of Q){const g=gearOf(q),a=g&&gc(g);if(a&&!S.has(a.id)){S.add(a.id);O.push(a);}}return O;};
  let GB={};const gearBox=id=>{if(GB.vs!==VS){GB={vs:VS,m:new Map()};for(const {q,V}of gearBoxes()){const g=q.kind==='track'&&!customTracks()?null:gearOf(q);if(g)GB.m.set(gc(g).id,{pts:V});/* 張り出す脚や腕は箱だと大きすぎるので、形に沿った輪郭で囲む */}}return GB.m.get(id);};
  MSEL.scan=scan;
  /* ---- 別の分類の部品を押したとき、どこを開けばよいかを知らせる（作者の選択 2026-12-26「2」。選ぶのは今までどおり、開いている分類の物だけ） ---- */
  // 押した所にある物を、分類の決まりを外して調べる
  const peek=(x,y)=>{const o=[tapDoor,setLv],t0=tool,c0=curLv,R=selRect;let a=null;quiet(()=>{tapDoor=()=>false;setLv=()=>{};tool='select';window.TAPSCAN=window.CATOFF=true;try{tap(x,y,'mouse');a=cap();}finally{window.TAPSCAN=window.CATOFF=false;[tapDoor,setLv]=o;tool=t0;curLv=c0;rmClear();selRect=R;}});return a;};
  const tabs=a=>a.t==='item'?catItemT(items.find(o=>o.id===a.I[0])):a.t==='bs'?catBsT(a.s):a.t==='wl'?catWallT(a.w.c):a.t==='edge'?catEdgeT(EDG[a.D.k].get(a.D.key)):a.t==='bk'?{ext:[bkHome(CFG.bk[a.k]),'ブロック']}:catFxT(a.K);
  // 履帯・タイヤ・脚：足回りの画面でつかめる物が、押した所にあるか
  const gear=(x,y)=>{if(editMode!=='ext'||gearView())return false;const [O,D]=bkRay(x,y),h=rayHit(VS_BK.concat(bodyParts()),O,D),g=GEARHIT.at(x,y,false);if(g&&(!h||g.t<h.t))return true;if(h&&O[1]+D[1]*h.t>FY)return false;const p0=palTab.ext,g0=SELG;let r=false;palTab.ext='履帯';try{r=!!gearGrabStart(x,y);}catch(e){}palTab.ext=p0;SELG=g0;ggrab=null;return r;};
  // 正面の部品（「前後」の分類の物）は、どの分類を開いていても、押せばそのまま選ぶ（作者の指示 2026-12-26「正面パーツのタッチ選択と移動が制限されてできないのを出来るようにする」）
  MSEL.front=(x,y)=>{if(editMode!=='ext'||gearView()||tool!=='select')return'';const a=peek(x,y),t=a&&(tabs(a)||{}).ext||[],G=grpOf('ext','バンパー');return t.find(n=>G&&G[1].includes(n))||'';};
  // 腕と脚も、どの分類を開いていても、見えている所のどこを押しても選ぶ（作者の指示 2026-12-26「腕や脚も選択でどこを触っても操作できるように」）。手前に別の物があるときは、その物を優先する。near＝指の太さの分、まわりも探す
  MSEL.limb=(x,y,near)=>{if(editMode!=='ext'||gearView()||tool!=='select')return null;const g=GEARHIT.at(x,y,near,['arm','leg']);if(!g)return null;if(near)return g;const [O,D]=bkRay(x,y),h=rayHit(VS_BK.concat(bodyParts()),O,D);if(h&&h.t<g.t)return null;const c0=window.CATOFF;window.CATOFF=true;try{if(pickItemRay(x,y)&&PIRT<g.t)return null;}finally{window.CATOFF=c0;}return g;};
  MSEL.peek=peek;
  MSEL.where=(x,y)=>{const a=peek(x,y);if(a){const t=(tabs(a)||{})[editMode]||[],s=t.find(n=>grpOf(editMode,n));return s?catName(s):'';}return gear(x,y)?catName('履帯'):'';};
  afterLoad(()=>{const _t=tap;tap=function(x,y){const er=tool==='erase',on=!window.TAPSCAN&&!MSEL.in&&(tool==='select'||er)&&!DRIVE.on&&!pending&&(editMode==='ext'&&mode==='out'||editMode==='int'&&mode==='in'),s0=on&&er?history.length+'|'+history[history.length-1]:'',r=_t.apply(this,arguments);
    if(!on||cenKind()||er&&history.length+'|'+history[history.length-1]!==s0)return r;if(!er&&!PTAB()){const any=!!PLIST.cur().length;let g=!(any&&frontTab())&&MSEL.limb(x,y,false);if(!g&&!any&&(g=MSEL.limb(x,y,true))&&peek(x,y))g=null;if(g){GEARHIT.sel(g,x,y);return r;}}if(!er&&!frontTab()&&!PTAB()){const f=MSEL.front(x,y);if(f){switchTab(f);return _t.apply(this,arguments);}}let n='';try{n=MSEL.where(x,y);}catch(e){console.error(e);}
    if(n&&n!==catName(palTab[editMode]))toast(`この部品は、「${n}」を開くと${er?'外せます':'動かせます'}`);return r;};});
  let el=null;const show=()=>{if(!el){el=document.createElement('div');el.id='boxR';el.style.cssText='position:fixed;z-index:5;pointer-events:none;border:2px dashed #ffe080;background:rgba(255,224,128,.12);display:none';document.body.append(el);}
    const b=BOXR;el.style.display=b?'':'none';if(b)Object.assign(el.style,{left:Math.min(b.x0,b.x1)+'px',top:Math.min(b.y0,b.y1)+'px',width:Math.abs(b.x1-b.x0)+'px',height:Math.abs(b.y1-b.y0)+'px'});};
  MSEL.start=(x,y,ty)=>{if(catTmpl()||!/^(ext|int)$/.test(editMode))return false;BOXR={x0:x,y0:y,x1:x,y1:y,ty};show();return true;};
  MSEL.move=(x,y)=>{if(!BOXR)return;BOXR.x1=x;BOXR.y1=y;show();};
  MSEL.cancel=()=>{BOXR=null;show();};
  MSEL.end=()=>{const b=BOXR;MSEL.cancel();if(!b)return;const x0=Math.min(b.x0,b.x1),x1=Math.max(b.x0,b.x1),y0=Math.min(b.y0,b.y1),y1=Math.max(b.y0,b.y1);if(x1-x0<8&&y1-y0<8){if(MSEL.mode){tap(b.x1,b.y1,b.ty);return;}/* 引かずに押しただけなら、その1つを選ぶ */toast('選びたい部品のまわりを、指で引いて四角く囲んでください');return;}
    const [G1,G2]=gears(x0,y0,x1,y1);const A0=scan(x0,y0,x1,y1);let A=A0.filter(a=>a.t!=='gear').concat(G1);if(!A.length)A=gearCaps(G2);const g=catName(palTab[editMode]),I=A.filter(a=>a.t==='item').flatMap(a=>a.I),R=A.filter(a=>a.t!=='item');
    if(palTab[editMode]==='塗装'){toast('「塗装」では、塗る場所を1つずつ押して選びます。続けて選ぶときは「いくつも選ぶ」を押してください');return;}
    if(!A.length){MSEL.A=[];toast(`この中に「${g}」の部品がありません。棚で分類を替えると、その分類の部品を選べます`);return;}
    pickTool('select');rmClear();MSEL.A=[];if(I.length)R.unshift({t:'item',I,id:'it'+I.join()});
    MSEL.m=editMode;if(R.length===1)pick(R[0]);else{MSEL.A=R;done();if(typeof BPAD!=='undefined')BPAD.win=false;}
    buildPalette();showSel();if(R.length>1||I.length>1)PLIST.flashAll();const n=R.reduce((n,a)=>n+(a.t==='item'?a.I.length:1),0);toast((n>1?`${n}個を選びました。左下の十字で、まとめて動かせます`:'1個を選びました')+(A0.hid?`（車体の裏に隠れた${A0.hid}個は、入れていません）`:''));};
  // 選んだ物の1つずつに黄色い枠を出す（裏の物にも見えるように、手前の画面に描く。少しすると消え、動かすとまた出る）
  const boxOf=a=>a.t==='bs'?(q=>fpBox(VS_BK.filter(p=>p.bsq===q)))(CFG.bs.indexOf(a.s)):a.t==='bk'?fpBox(VS_BK.filter(p=>p.bk===a.k)):a.t==='gear'?gearBox(a.id):a.t==='fx'?cenBox(a.K):a.t==='wl'?a.w.h&&a.w.h.P&&[...a.w.h.P.map(v=>v-.35),...a.w.h.P.map(v=>v+.35)]:a.t==='edge'?(([i,j,d])=>[i+(d===0?0:1)-L/2-.05,lvY(a.D.k)+.1,j+(d===0?1:0)-W/2-.05,i+1-L/2+.05,lvY(a.D.k)+2,j+1-W/2+.05])(parseKey(a.D.key)):null;
  MSEL.boxes=()=>!MSEL.A.length||!MSEL.on()?null:MSEL.A.flatMap(a=>a.t==='item'?items.filter(o=>a.I.includes(o.id)).map(o=>{const [w,d]=fp(o),x=o.i-L/2+(o.ox||0),y=lvY(o.lv||0)+(o.oy||0),z=o.j-W/2+(o.oz||0);return[x,y,z,x+w,y+1,z+d];}):[boxOf(a)]).filter(Boolean);
  afterLoad(()=>{_i=rmInfo;rmInfo=function(){return MSEL.on()?MSEL.rm():_i.apply(this,arguments);};});// ほかのファイルの rmInfo の包みが済んでから
}
