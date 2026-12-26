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
const MSEL={A:[],s:'',in:false,t:0};let BOXR=null;
{
  // いま選んでいる物を、あとで選び直せる形にする
  const cap=()=>{if(SELE)return{t:'fx',K:SELE.K,id:'fx'+SELE.K};const v=typeof seldV==='function'&&seldV();if(v)return{t:'edge',D:Object.assign({},SELD),id:'ed'+SELD.k+'|'+SELD.key};
    if(selwS()){const s=selwS();return{t:'bs',s,w:1,id:'bs'+SELW.q};}if(selsOn()){const s=selsS();if(s)return{t:'bs',s,mq:SELS.mq0,id:'bs'+SELS.q};const w=SELS.wall;return{t:'wl',w,id:'wl'+[w.k,w.key,w.c&&w.c.kind,w.c&&(w.c.id||w.c.b||'')].join('|')};}
    const B=selbB();if(B)return{t:'bk',k:SELB.k,s:B.s,id:'bk'+SELB.k};const I=[...selSet];return I.length?{t:'item',I,id:'it'+I.join()}:null;};
  const ok=a=>a.t==='bs'?(CFG.bs||[]).includes(a.s):a.t==='bk'?!!(CFG.bk||[])[a.k]&&CFG.bk[a.k].s===a.s/* 左右の組は、動かすと片方が作り直されるので、番号で覚える */:a.t==='fx'?fpAlive(a.K):a.t==='wl'?!!rmSegHas(a.w.k,a.w.key,a.w.c):a.t==='edge'?!!(EDG[a.D.k]&&EDG[a.D.k].get(a.D.key)):items.some(o=>a.I.includes(o.id));
  const pick=a=>{rmClear();if(!ok(a))return false;if(a.t==='fx')SELE={K:a.K};else if(a.t==='edge')SELD=Object.assign({},a.D);else if(a.t==='bs'){const q=CFG.bs.indexOf(a.s);if(a.w)SELW={q};else{SELS={q};if(a.mq!=null)SELS.mq0=a.mq;}}else if(a.t==='wl')SELS={wall:a.w};else if(a.t==='bk')selbPick(a.k);else selSet=new Set(a.I);return true;};
  const lead=()=>{const a=cap();return a?a.id:'';};
  let busy=false;MSEL.on=()=>{if(MSEL.in||busy||!MSEL.A.length)return false;if(tool!=='select'||editMode!=='ext'||lead()!==MSEL.s||!MSEL.A.every(ok)){MSEL.A=[];return false;}return true;};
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
  const half=A=>{const S=new Set(),R=[];for(const a of A){if(S.has(a.id))continue;let m=null;if(a.t==='fx'){const K=fpMate(a.K);m=K&&'fx'+K;}else if(a.t==='bs'){const q=a.mq!=null?a.mq:bsMate(CFG.bs.indexOf(a.s));m=q!=null?'bs'+q:null;}else if(a.t==='bk'){const n=bkM(a.k);m=n>=0?'bk'+n:null;}else if(a.t==='edge'){const k=seldMate(a.D.k,a.D.key);m=k?'ed'+a.D.k+'|'+k:null;}if(m)S.add(m);S.add(a.id);R.push(a);}return R;};
  const done=()=>{const L=MSEL.A.filter(ok);MSEL.A=L;if(L.length)pick(L[L.length-1]);else rmClear();const c=cap();MSEL.s=c?c.id:'';if(L.length)L[L.length-1]=c;MSEL.t=performance.now();};
  // 選んである全部に、f を1つずつ
  MSEL.run=f=>{if(!editable()){toast('改造は都市の中でだけできます');return;}const snap=snapshot();busy=true;try{conv();let m='';const M=quiet(()=>{for(const a of half(MSEL.A)){if(!pick(a))continue;f();const c=cap();if(c&&c.t===a.t){const n=MSEL.A.indexOf(a);if(n>=0)MSEL.A[n]=c;}}});m=M;
    done();if(snapshot()!==snap){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);}else if(m)toast(m);done();}finally{busy=false;}showSel();selWinRender();};
  let _i=rmInfo;
  MSEL.rm=()=>{const fr=FRUN,wr=WRUN;FRUN=WRUN=false;const A=half(MSEL.A),I=A.map(a=>{pick(a);return[a,_i()];}).filter(q=>q[1]),two=I.some(q=>q[1].both),all=MSEL.A.slice();done();FRUN=fr;WRUN=wr;
    const go=both=>()=>{const fr=FRUN,wr=WRUN;FRUN=WRUN=false;const L=both?I.map(q=>q[0]):all,bs=new Set(),bk=new Set(),rest=[];for(const a of L){if(a.t==='bk'){bk.add(CFG.bk[a.k]);if(both){const m=bkM(a.k);if(m>=0)bk.add(CFG.bk[m]);}continue;}if(a.t==='bs'){bs.add(a.s);if(both){const m=bsMate(CFG.bs.indexOf(a.s));if(m!=null)bs.add(CFG.bs[m]);}}else rest.push(a);}
      if(bk.size)CFG.bk=CFG.bk.filter(b=>!bk.has(b));if(bs.size)CFG.bs=CFG.bs.filter(s=>!bs.has(s));const nm=a=>a.t==='fx'?+a.K.slice(1)||0:0;rest.sort((a,b)=>nm(b)-nm(a));/* 番号で覚えている物は、後ろから外す */
      for(const a of rest){if(!pick(a))continue;const R=_i();if(R)(both&&R.both||R.one)();}MSEL.A=[];FRUN=fr;WRUN=wr;};
    return I.length?{n:MSEL.n()+'個',one:go(false),both:two?go(true):null}:null;};
  /* ---- 四角の中の物を集める ---- */
  const cen=a=>{let c=null;if(a.t==='bs'){const q=CFG.bs.indexOf(a.s),b=fpBox(VS_BK.filter(p=>p.bsq===q));c=b&&fpMid(b);if(!c){const w=BSW.find(x=>x.q===q);c=w&&w.P;}}else if(a.t==='wl')c=a.w.h&&a.w.h.P;else if(a.t==='bk'){const B=CFG.bk[a.k];c=bkW(v3.add(B.o,v3.mul(norm(B.n),(B.h||0)/2)));}else if(a.t==='fx'){const b=cenBox(a.K);c=b&&fpMid(b);}else if(a.t==='item'){const o=items.find(q=>q.id===a.I[0]),q=o&&fp(o);c=o&&[o.i+q[0]/2-L/2+(o.ox||0),lvY(o.lv||0)+.5+(o.oy||0),o.j+q[1]/2-W/2+(o.oz||0)];}return c&&projPt(vtx(c));};
  function scan(x0,y0,x1,y1){const F=new Map(),NO=new Map(),t0=tool,o=[tapDoor,setLv],c0=curLv,w=x1-x0,h=y1-y0,st=Math.max(12,Math.sqrt(w*h/500)),nx=Math.max(1,Math.round(w/st)),ny=Math.max(1,Math.round(h/st)),T=performance.now();
    // 粗い順に見て、時間がかかる車両では細かい所を省く
    const P=[],G=new Map(); const add=(k,p)=>{let q=G.get(k);if(!q)G.set(k,q=[]);q.push(p);};
    // 先に、見えている部品の面の真ん中を押す（小さい部品を見落とさない）
    for(const p of VS_BK){if(p.bsq!=null){if(catBs(CFG.bs[p.bsq]))add('s'+p.bsq,p);}else if(p.bk!=null&&CFG.bk[p.bk]&&catBlkT(CFG.bk[p.bk]))add('b'+p.bk,p);}
    for(const p of bodyParts())if(p.endK&&catFx(p.endK))add(p.endK,p);
    for(const Q of G.values()){const C=[];for(const p of Q)for(const f of p.faces||[]){const v=f.v,m=[0,1,2].map(i=>v.reduce((a,q)=>a+q[i],0)/v.length),e=v3.sub(m,eye),d=Math.hypot(...e);if(f.n&&v3.dot(f.n,e)>-.1*d)continue;const c=projPt(vtx(m));if(c&&c[0]>x0&&c[0]<x1&&c[1]>y0&&c[1]<y1)C.push([d,c]);}C.sort((a,b)=>a[0]-b[0]);for(const n of new Set([0,C.length>>2,C.length>>1]))if(C[n])P.push([C[n][1][0],C[n][1][1],n?1:0]);}
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)P.push([x0+w*i/nx,y0+h*j/ny,(i%4||j%4)?(i%2||j%2)?2:1:0]);P.sort((a,b)=>a[2]-b[2]);
    quiet(()=>{tapDoor=()=>false;setLv=()=>{};tool='select';window.TAPSCAN=true;try{for(const [x,y,g] of P){if(g&&performance.now()-T>(g===1?700:500))break;if(document.elementFromPoint(x,y)!==cv&&!BOXR)continue;rmClear();tap(x,y,'mouse');const a=cap();if(!a||F.has(a.id)||(NO.get(a.id)||0)>4)continue;
      // ほかの分類の物の奥に隠れて見えない物は、囲んでも選ばない（1つずつ押すときは、素通りして選べる決まり）
      rmClear();window.CATOFF=true;tap(x,y,'mouse');window.CATOFF=false;const b=cap();if(b&&b.id===a.id)F.set(a.id,a);else NO.set(a.id,(NO.get(a.id)||0)+1);}}finally{window.TAPSCAN=window.CATOFF=false;[tapDoor,setLv]=o;tool=t0;curLv=c0;rmClear();}});
    const A=[...F.values()],B=A.filter(a=>{const c=cen(a);return c&&c[0]>=x0&&c[0]<=x1&&c[1]>=y0&&c[1]<=y1;});return B.length?B:A;}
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
  MSEL.start=(x,y)=>{if(editMode!=='ext'||catTmpl())return false;BOXR={x0:x,y0:y,x1:x,y1:y};show();return true;};
  MSEL.move=(x,y)=>{if(!BOXR)return;BOXR.x1=x;BOXR.y1=y;show();};
  MSEL.cancel=()=>{BOXR=null;show();};
  MSEL.end=()=>{const b=BOXR;MSEL.cancel();if(!b)return;const x0=Math.min(b.x0,b.x1),x1=Math.max(b.x0,b.x1),y0=Math.min(b.y0,b.y1),y1=Math.max(b.y0,b.y1);if(x1-x0<8&&y1-y0<8){toast('選びたい部品のまわりを、指で引いて四角く囲んでください');return;}
    const A=scan(x0,y0,x1,y1),g=catName(palTab.ext),I=A.filter(a=>a.t==='item').flatMap(a=>a.I),R=A.filter(a=>a.t!=='item');
    if(!A.length){toast(`この中に「${g}」の部品がありません。棚で分類を替えると、その分類の部品を選べます`);return;}
    pickTool('select');rmClear();MSEL.A=[];if(I.length)R.unshift({t:'item',I,id:'it'+I.join()});
    if(R.length===1)pick(R[0]);else{MSEL.A=R;done();if(typeof BPAD!=='undefined')BPAD.win=false;}
    buildPalette();showSel();const n=R.reduce((n,a)=>n+(a.t==='item'?a.I.length:1),0);toast(n>1?`${n}個を選びました。左下の十字で、まとめて動かせます`:'1個を選びました');};
  // 選んだ物の黄色い枠（少しすると消える。1つを選んだときと同じ）
  {const _f=floorMarkParts;floorMarkParts=function(){const out=_f.apply(this,arguments);if(!MSEL.A.length||performance.now()-MSEL.t>2200||!MSEL.on())return out;const c='#ffd84a',w=.025;
    for(const a of MSEL.A){let b=null;if(a.t==='bs'){const q=CFG.bs.indexOf(a.s);b=fpBox(VS_BK.filter(p=>p.bsq===q));}else if(a.t==='bk'){b=fpBox(VS_BK.filter(p=>p.bk===a.k));}else if(a.t==='fx')b=cenBox(a.K);else if(a.t==='wl'&&a.w.h&&a.w.h.P)b=[...a.w.h.P.map(v=>v-.35),...a.w.h.P.map(v=>v+.35)];if(!b)continue;const [x0,y0,z0,x1,y1,z1]=b,B=(...q)=>out.push(boxPart(...q,c,{em:1}));
      for(const y of[y0,y1]){for(const z of[z0,z1])B(x0,y-w,z-w,x1,y+w,z+w);for(const x of[x0,x1])B(x-w,y-w,z0,x+w,y+w,z1);}for(const x of[x0,x1])for(const z of[z0,z1])B(x-w,y0,z-w,x+w,y1,z+w);}return out;};}
  afterLoad(()=>{_i=rmInfo;rmInfo=function(){return MSEL.on()?MSEL.rm():_i.apply(this,arguments);};});// ほかのファイルの rmInfo の包みが済んでから
}
