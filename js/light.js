'use strict';
/* ==== 制作の画面を軽くする（作者の指示 2026-12-23「制作の画面がとても重い。可能な限り軽量化したい」） ====
   1. 描く回数：さわっていない間は1秒に約30回、時間を止めている間は約5回だけ描く。さわっている間・視点が動いている間は毎回描く。
   2. 細かさ：視点を動かしている間に描くのが追いつかない端末だけ、描く細かさを自動で下げる。手を止めるとすぐ元の細かさで描き直す。
   3. 部品の絵のボタン：一覧を開いたときは空の枠を先に出し、見えている物から1つずつ描いて入れる（前は全部描き終わるまで画面が止まった）。
   重さを測っている間は、1と2は働かない。運転中は、下の DR が別に決める。 */
{const S={in:0,cam:'',mv:0,dr:0,rt:0,iv:[],lv:0,ok:0,lock:0},LV=[1,.8,.62];
  const wake=()=>{S.in=performance.now();};
  for(const e of['pointerdown','pointermove','pointerup','pointercancel','wheel','keydown','keyup','click','input','change','resize','visibilitychange'])addEventListener(e,wake,{capture:true,passive:true});
  /* 運転中の細かさ（作者の指示 2026-12-23「運転したり動かすの場面での重さ」）：1秒30コマに届かない端末だけ、描く細かさを段階で下げる。
     重さの大半は、画面の点1つずつの色と光の計算で、点の数にほぼ比例するため。画面の点の細かさ（CSSの1点）より粗くはしない。
     余りが続いたら1段だけ戻し、戻して重くなったら、その段には戻さない。決まった段は端末に覚える（crawlerDriveK） */
  const DV=[1,.85,.72,.6,.5],DR={lv:0,aa:0,a:[],ok:0,top:0,t:0,up:0,on:0,
    k(){return LITEH.fine?1:Math.min(1,Math.max(DV[DR.lv],1/DPR));},
    off(){if(DR.on){DR.on=0;LITEH.ms=0;}},
    step(gap){const t=performance.now();if(!DR.on){DR.on=1;DR.t=t;DR.a=[];}
      if(PERF.auto)return PERF.auto.k||(PERF.auto.k0=PERF.auto.k0||DR.k());
      if(GLdirty||gap>2500||document.hidden||t-DR.t<1200)return DR.k();// 入った直後と、止まった分は数えない
      DR.a.push(gap);const s=DR.a.reduce((x,y)=>x+y);if(DR.a.length<6||s<700)return DR.k();
      const m=DR.a.slice().sort((x,y)=>x-y)[DR.a.length>>1];DR.a=[];LITEH.ms=m;if(LITEH.fine)return 1;
      if(m>25&&LITEH.aa!==2&&++DR.aa>2)LITEH.aa=2;else if(m<=25)DR.aa=0;// 1秒40コマに届かない間が続く端末は、ふちをなめらかにする回数を4から2に減らす（PCで1コマ約3ms）。切り替えのたびに絵を作り直すので、開き直すまで戻さない
      if(m>36){DR.ok=0;if(DR.lv<DV.length-1&&DV[DR.lv]>1/DPR){if(DR.up)DR.top=DR.lv+1;DR.lv=Math.min(DV.length-1,DR.lv+(m>75?2:1));DR.t=t-700;keep();}DR.up=0;}
      else if(m<18.5&&DR.lv>DR.top){if(++DR.ok>12){DR.ok=0;DR.lv--;DR.up=1;DR.t=t-700;keep();}}else{DR.ok=0;}
      if(DR.up&&m<=36&&++DR.up>6)DR.up=0;return DR.k();}},keep=()=>{try{localStorage.setItem('crawlerDriveK',DR.lv);}catch(e){}};
  try{DR.lv=clamp(+localStorage.getItem('crawlerDriveK')||0,0,DV.length-1);LITEH.fine=localStorage.getItem('crawlerDriveFine')==='1';}catch(e){}
  LITEH.fineSet=v=>{LITEH.fine=!!v;LITEH.aa=4;DR.aa=0;DR.a=[];try{localStorage.setItem('crawlerDriveFine',v?'1':'0');}catch(e){}};LITEH.DR=DR;
  LITEH.skip=now=>{const gap=now-S.rt;S.rt=now;
    if(DRIVE.on&&!document.body.classList.contains('titling')){S.cam='';LITEH.k=DR.step(gap);return false;}DR.off();
    if(PERF.on||document.body.classList.contains('titling')){LITEH.k=1;S.cam='';return false;}
    const c=[cam.yaw,cam.pitch,cam.dist,cam.tx,cam.ty,cam.tz].join(),t=performance.now(),mv=c!==S.cam;
    if(mv){if(S.cam&&t-S.mv<120&&gap<150){ // 続けて動いている間だけ、間隔を測る（組み直しで止まった分は数えない）
        S.iv.push(gap);if(S.iv.length>=10){const a=S.iv.reduce((x,y)=>x+y)/S.iv.length;S.iv=[];
          if(a>26){S.ok=0;if(S.lv<LV.length-1){S.lv++;if(S.up){S.lock=1;S.up=0;}}}
          else if(a<18.5&&S.lv&&!S.lock&&++S.ok>9){S.ok=0;S.lv--;S.up=1;}else if(S.up&&++S.ok>9)S.up=0;}}
      S.cam=c;S.mv=t;}
    const moving=t-S.mv<160;LITEH.k=moving?Math.min(1,Math.max(LV[S.lv],1/DPR)):1;
    const sharp=!moving&&S.k!==LITEH.k; // 手を止めた直後の1回は、必ず元の細かさで描く
    const busy=mv||moving||sharp||GLdirty||t-S.in<600||camGoal||CAMHOLD||HELD.size||ptrs.size;
    if(!busy&&now-S.dr<(timeScale&&!(makeOn()&&!dust.length)?30:190))return true;/* 制作画面は、部品も人も動かないので、さわっていない間は1秒に約5回でよい */
    S.dr=now;S.k=LITEH.k;return false;};
  {const _v=vehThumb;vehThumb=function(){LITEH.k=1;return _v.apply(this,arguments);};}// 車庫の小さな絵は、いつも元の細かさで撮る
  LITEH.S=S;}

/* ---- 部品の絵のボタン ----
   形を作るのも後回しにできる物は lazy で包む。ほかの絵は、形はすぐ作り、絵を描く所（thumbFromParts）だけを後回しにする。
   仮の印（url）を絵の代わりに返し、描き終えたら、覚えている所（THUMB・BKICON）と画面の絵を本物に差し替える */
{const J=new Map(),D=new Map(),IMG="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='184' height='128'/%3E#lt";let on=0,n=0,tm=0,cur=null;
  const add=o=>{o.url=IMG+(n++)+'.';J.set(o.url,o);kick();return o.url;};
  const lazy=(name,f,has)=>{const M=new Map();return function(){const a=[...arguments];if(!on||cur||has&&!has.apply(null,a))return f.apply(this,a);
    const id=name+'|'+a.join('|')+(name==='e'?'|'+doorW:'');let j=M.get(id);if(j&&j.done)return j.r||f.apply(this,a);
    if(!j)M.set(id,j={id,dw:doorW,run:()=>f.apply(null,a)});if(!j.url)add(j);else kick();return j.url;};};
  makeThumb=lazy('i',makeThumb);
  edgeThumb=lazy('e',edgeThumb,k=>{const E=EDGET[k];return!!E&&!(E.layer==='rail'&&(!E.st||E.st==='none'));});
  endsThumb=lazy('n',endsThumb);bonThumb=lazy('b',bonThumb);spThumb=lazy('s',spThumb);afThumb=lazy('a',afThumb);cyIcon=lazy('c',cyIcon);bkIcon=lazy('k',bkIcon);gearIcon=lazy('g',gearIcon);cvIcon=lazy('v',cvIcon);
  {const _t=thumbFromParts;thumbFromParts=function(P,x,y,z){if(cur){cur.g=thumbGen(P,x,y,z);return cur.url;}return on?add({id:'絵',g:thumbGen(P,x,y,z)}):_t(P,x,y,z);};}
  {const _b=buildPalette;buildPalette=function(){on++;try{return _b.apply(this,arguments);}finally{on--;for(const q of imgs()){const r=D.get(q.getAttribute('src'));if(r)q.src=r;}}};}
  const imgs=()=>document.querySelectorAll('img[src*="#lt"]'),kick=()=>{if(!tm)tm=setTimeout(step,30);};
  function end(j,r){const u=j.url;j.done=1;j.r=r;j.g=null;J.delete(u);if(r)D.set(u,r);
    for(const T of[THUMB,BKICON])for(const k in T)if(T[k]===u){if(r)T[k]=r;else delete T[k];}
    for(const q of imgs())if(q.getAttribute('src')===u){if(r)q.src=r;else q.removeAttribute('src');}}
  // すべらせる入れ物（棚）の見えている枠に、入っているか。m＝枠の先まで広げる割合
  const sees=(q,r,m)=>{for(let p=q.parentElement;p&&p!==document.body;p=p.parentElement){if(p.scrollWidth<=p.clientWidth+1&&p.scrollHeight<=p.clientHeight+1)continue;const o=getComputedStyle(p);if(!/auto|scroll|hidden/.test(o.overflowX+o.overflowY))continue;const b=p.getBoundingClientRect(),w=b.width*m,h=b.height*m;if(r.right<b.left-w||r.left>b.right+w||r.bottom<b.top-h||r.top>b.bottom+h)return false;}return true;};
  for(const e of['scroll','resize','click','transitionend'])addEventListener(e,()=>{if(J.size)kick();},{capture:true,passive:true});
  let now=null;// 描きかけの物
  function step(){tm=0;if(ptrs.size||pinch){tm=setTimeout(step,120);return;}// 車両を回している間は待つ
    if(!now){const L=[...imgs()].filter(q=>J.has(q.getAttribute('src')));if(!L.length)return;// 今の一覧で見えている所と、そのすぐ先だけ描く。続きは、すべらせて近づいたとき（一覧を開くたびに全部描くと、iPad で記憶が足りなくなって落ちる。作者の報告 2026-12-27）
      const R=L.map(q=>[q,q.getBoundingClientRect()]).filter(([q,r])=>r.width>0),n=(m)=>{const w=innerWidth*m,h=innerHeight*m,f=R.find(([q,r])=>r.bottom>-h&&r.top<innerHeight+h&&r.right>-w&&r.left<innerWidth+w&&sees(q,r,m));return f&&f[0];},e=n(0)||n(.4);if(!e)return;now=J.get(e.getAttribute('src'));}
    const j=now,t=performance.now();try{
      if(!j.g){const dw=doorW,n0=BKMC.size,k0=BKMN;cur=j;let r;try{doorW=j.dw;r=j.run();}finally{doorW=dw;cur=null;/* 絵のためだけに作った形は覚えておかない */if(BKMN>k0&&BKMC.size>n0){[...BKMC.keys()].slice(n0).forEach(k=>BKMC.delete(k));j.big=BKMN-k0;BKMN=k0;}}if(!j.g||r!==j.url){now=null;end(j,r);}}
      else{let r;do r=j.g.next();while(!r.done&&performance.now()-t<8);if(r.done){now=null;end(j,r.value);}}
    }catch(x){console.warn('部品の絵を描けません：'+j.id,x);now=null;end(j,null);}
    tm=setTimeout(step,!now&&j.big>3000?160:8);/* 面の多い絵のあとは少し休み、使い終わった記憶が片付くのを待つ */}
  LITEH.thumbs=J;}

/* ---- 置く・動かすときの組み直しを軽くする（作者の指示 2026-12-23「置いたり、置いたものを動かすときとてつもなく重くなる」） ----
   前は、部品を1歩動かすたびに車両を全部組み直し、全部の形を送り直していた。
   大型ブロック（CFG.bk）と面の部品（CFG.bs）だけが変わったときは、前に組んだ車体・部屋・家具をそのまま使い、ブロックと面の部品だけを作り直す（VS.root＝使い回す元の組み立て）。
   ほかの物が1つでも変わったとき、何も変わっていないのに組み直しを頼まれたとき（端末の設定が変わったときなど）は、今までどおり全部組む */
// 部屋どうしの間（壁・扉・窓を置いても、外の部品に関係しない所）か
const edgeIn=(k,q)=>{const a=q.split(','),x=+a[0],y=+a[1];return isRoom(k,x,y)&&isRoom(k,x+(a[2]==='0'?1:0),y+(a[2]==='1'?1:0));};
/* 車両の前後と縁の部品（バンパー・後部・ボンネット・縁の灯り・配管など）だけを変えたときは、ほかの部品の形は変わらない。覚えた形を全部捨てる鍵から、この設定を外す（2027-01-01。前は、バンパーを1つ外すだけで、ブロックも装甲も全部作り直して1〜2秒止まった）。
   二輪の区切りの動き（endT の y〇〇）と、車体を包む殻（hsh）・前面の傾斜装甲（glacis）は、ほかの部品の形や場所も変えるので残す。この6つの設定でほかの部品の形を変える作りを足すときは、ここから外す */
const LENDS=['endT','acc','bon','marker','nose','rear'],lendY=()=>JSON.stringify(Object.entries(CFG.endT||{}).filter(e=>e[0][0]==='y'));
afterLoad(()=>{let K='',KB='',W0=null,END=0;
  const js=v=>JSON.stringify(v||0),key=()=>{const bt=bmTip()/* ブロックに合わせてバンパーの付け根が動いたら、車体から組み直す */,h=['bs','bk','nbt'].map(k=>[k,k in CFG,CFG[k]]);CFG.bs=CFG.bk=CFG.nbt=0;try{return snapshot()+[FRONT,curLv,mode,editMode,planView,FY,bt];}finally{for(const [k,q,v] of h)if(q)CFG[k]=v;else delete CFG[k];}},keyB=()=>js(CFG.bs)+js(CFG.bk);
  /* 変わっていないブロック・面の部品は、前に作った形をそのまま使う（車体が同じ間だけ。IN＝部分だけの組み直しの最中） */
  let IN=0,MS=new WeakMap(),MB=new WeakMap(),EP='';
  /* 「戻す」「やり直す」では中身が同じでも別の物になり、全部作り直していた（2026-12-30）。中身の文字（k）でも引けるように覚え、前の持ち主がもう車両にないときだけ、その形をゆずる */
  const KS=new Map(),KB2=new Map(),heir=(T,k,L,M,s)=>{const o=T.get(k);if(!o||o===s||L.includes(o))return null;const h=M.get(o);if(!h||h.k!==k)return null;M.delete(o);T.set(k,s);M.set(s,h);return h;},keep=(T,k,s)=>{if(T.size>3000)T.clear();T.set(k,s);};
  const epoch=()=>{const f0=FM,e0=EDG,i0=items,h=['bs','bk','nbt',...LENDS].map(k=>[k,k in CFG,CFG[k]]);items=[];FM=[];EDG=e0.map((M,k)=>new Map([...M].filter(([q])=>!edgeIn(k,q))));CFG.bs=CFG.bk=CFG.nbt=0;const y=lendY();for(const k of LENDS)if(k in CFG)CFG[k]=undefined;/* 文字にしたとき、有る・無いの違いも並びも残らない */try{return snapshot()+FRONT+y;}finally{items=i0;FM=f0;EDG=e0;for(const [k,q,v] of h)if(q)CFG[k]=v;else delete CFG[k];}};// 家具・床・部屋どうしの間の壁だけが変わったときは、ブロックの形も使い回せる
  let RB=null,RK='';const rk=()=>{if(RB!==ROOMBOX){RB=ROOMBOX;RK=js(RB);}return RK+(typeof bgLK==='function'?bgLK():'');};// 部屋の形が変わったら、ブロックの切り抜きもやり直す
  {const _s=bsBuild,_k=bkPart,_c=bkClipPart;
    bsBuild=function(s,P,N,B){/* 決まり：試合用の車両を組み立てる間（CB.building）は使い回さない。武器の形の入れ物を自分の車両と共有すると、試合用が面の一覧を捨てたとき（arModel）に自分の側も消え、画面が止まるため */if(!IN||CB.building||!s||typeof s!=='object')return _s.apply(this,arguments);const w=isWpnS(s),k=()=>js(s)+js([P,N,B,w?CFG.bs.indexOf(s):0]),k1=k();let h=MS.get(s);if(!h||h.k!==k1)h=heir(KS,k1,CFG.bs,MS,s);if(h){WPNROT.push(...h.R);WPNINFO.push(...h.I);return h.o;}
      const a=WPNROT.length,b=WPNINFO.length,o=_s.apply(this,arguments);{const k2=k();MS.set(s,{k:k2,o,R:WPNROT.slice(a),I:WPNINFO.slice(b)});keep(KS,k2,s);}return o;};
    bkPart=function(B,k){if(!IN||!B)return _k.apply(this,arguments);const q=js(B)+rk();let h=MB.get(B);if(!h||h.k!==q)h=heir(KB2,q,CFG.bk,MB,B);if(h){h.p.bk=k;return h.p;}/* 決まり：ブロックの形は並びの番号（k）では変わらない。鍵に番号を入れると、1つ外しただけで後ろのブロックが全部作り直しになる */const p=_k.apply(this,arguments);_c(p);p.clipd=1;{const q2=js(B)+rk();MB.set(B,{k:q2,p});keep(KB2,q2,B);}return p;};
    bkClipPart=function(p){if(p.clipd)return;return _c.apply(this,arguments);};}
  function part(){const v0=VS,rt=v0.root||v0;const go=()=>{WPNROT=[];WPNINFO=[];FPX.build=true;IN=1;const b=[];try{blocksAll(b);}finally{FPX.build=false;IN=0;}VS=Object.assign({},v0,{root:rt,bk:VS_BK,rot:rt.rot0.concat(WPNROT)});return!b.length;};
    CB.ver++;CYM.chk=true;let ok=go();if(ok&&bsMxFix())ok=go();if(!ok){VS=v0;return false;}markGL();return true;}
  const _b=buildVehicle;buildVehicle=function(){const t=performance.now();if(LITEH.same&&VS&&VS===W0&&!CB.building&&key()===K&&keyB()===KB)return;
    if(VS&&VS===W0&&!CB.building&&!DRIVE.on&&LITEH.part!==0){const kb=keyB();if((kb!==KB||END)&&key()===K){let ok=false;try{ok=part();}catch(e){console.warn(e);VS=W0;}if(ok){W0=VS;KB=keyB();PERF.buildMs=performance.now()-t;LITEH.np=(LITEH.np||0)+1;return;}}}
    {const e=epoch();if(e!==EP){EP=e;MS=new WeakMap();MB=new WeakMap();KS.clear();KB2.clear();}}pvEnd();let r;IN=LITEH.part===0?0:1;try{r=_b.apply(this,arguments);}finally{IN=0;}LITEH.nf=(LITEH.nf||0)+1;POS=new Map(items.map(o=>[o.id,[o.i+(o.ox||0),o.j+(o.oz||0)]]));if(sgrab&&sgrab.kind==='end'){sgrab.bo={};for(const k of ends(sgrab))sgrab.bo[k]=((fpT(k)||{}).o||[0,0,0]).slice();}W0=null;if(VS&&VS.rot&&!CB.building){const n=VS.rot.length-WPNROT.length;VS.rot0=VS.rot.slice(0,n);if(WPNROT.every((e,i)=>VS.rot[n+i]===e)){W0=VS;K=key();KB=keyB();}}return r;};
  /* 家具・設備・武装・積荷と、前後の部品・箱・灯りなど（印 fpK）を動かしている間：つかんだ物だけを別の形に分け、ずらして描く。離したときに、いつもどおり全部組み直す
     LITEH.pv＝{g:つかんでいる物の印, A:[{o,x0,z0,lv,ms,rots}]}。組み直すと消える */
  const own=(P,S)=>P.filter(p=>S.has(p)),not=(P,S)=>P.filter(p=>!S.has(p));let PV=null,POS=new Map();// POS＝組み立てたときの場所
  function pvEnd(){if(!PV)return;for(const a of PV.A){for(const m of a.M)freeMesh(m.m);for(const e of a.R)e.dv=null;}PV=LITEH.pv=null;if(GM.base)GM.base.root=null;}
  const mesh=P=>fillMesh(mkMesh(),P,{});
  const ready=()=>LITEH.part!==0&&!GLdirty&&VS&&VS.rot0&&GM.base&&GM.lv&&!CB.building&&!DRIVE.on;
  LITEH.grab=g=>{if(!PV||PV.g!==g){if(PV||!ready()||g.group.some(o=>!ITG.has(o.id)||(ITEMS[o.t]||{}).cockpit||(ITEMS[o.t]||{}).place||!POS.has(o.id)||items.some(q=>q.on===o.id)||/^(stairs|elevator|ladder|hatch|lookout)$/.test(o.t)))return false;
      PV=LITEH.pv={g,A:g.group.map(o=>({o,x0:POS.get(o.id)[0],z0:POS.get(o.id)[1],R:(VS.rot||[]).filter(e=>e.id===o.id),M:[]}))};for(const a of PV.A)a.M=pvCutI(a);GM.base.root=null;}
    for(const a of PV.A){a.d=[a.o.i+(a.o.ox||0)-a.x0,0,a.o.j+(a.o.oz||0)-a.z0];for(const e of a.R)e.dv=a.d;}return true;};
  let CUT=null;const pvCutI=a=>{if(a===PV.A[0]){const S=new Set();for(const b of PV.A)for(const p of ITG.get(b.o.id).a)S.add(p);const all=[];CUT=new Map();for(let k=0;k<NLV;k++){const P=VS.lv[k].nw;if(P.some(p=>S.has(p))){fillMesh(GM.lv[k].nw,not(P,S),{inc:1});CUT.set(k,P);}}}
    const S=new Set(ITG.get(a.o.id).a),M=[];for(const [k,P] of CUT){const Q=own(P,S);if(Q.length)M.push({at:GM.lv[k].nw,m:mesh(Q)});}return M;};
  // 印の付いた部品：ずらした量（fx の o）だけが変わる間
  const ends=g=>g.S?g.S.map(q=>q[0]):[g.K,g.m].filter(Boolean),fxs=k=>{const T=fpT(k)||{};return js([T.r,T.s,T.off]);};
  function pvFx(g){const E=ends(g);if(!PV||PV.g!==g){if(PV||!ready()||!E.every(k=>/^[NRBSGMXLAhfar]/.test(k)))return false;const A=[];
      for(const k of E){const S=new Set();for(const P of[VS.base,...VS.lv.flatMap(l=>[l.nw,l.wf,l.pf])])for(const p of P)if(p.endK===k)S.add(p);if(!S.size)return false;A.push({k,S,o0:(g.bo||{})[k]||((g.S||[]).find(q=>q[0]===k)||[])[1]||g.lt&&g.lt[k]||[0,0,0],f:fxs(k),R:[],M:[]});}
      PV=LITEH.pv={g,A};const S=new Set(A.flatMap(a=>[...a.S])),L0=[[VS.base,GM.base]];for(let k=0;k<NLV;k++)for(const n of['nw','wf','pf'])L0.push([VS.lv[k][n],GM.lv[k][n]]);
      for(const [P,m] of L0){let hit=false;for(const a of A){const Q=own(P,a.S);if(Q.length){hit=true;a.M.push({at:m,m:mesh(Q)});}}if(hit)fillMesh(m,not(P,S),{inc:1});}GM.base.root=null;}
    for(const a of PV.A){if(fxs(a.k)!==a.f)return false;const o=(fpT(a.k)||{}).o||[0,0,0];a.d=o.map((v,i)=>v-a.o0[i]);}return true;}
  {const _d=drawMesh;drawMesh=function(m,M,o){const r=_d.apply(this,arguments);if(PV&&m&&M)for(const a of PV.A)if(a.d)for(const q of a.M)if(q.at===m)_d(q.m,M4.mul(M,M4.tr(...a.d)),o);return r;};}
  {const _r=rotMat;rotMat=function(e){const R=_r.apply(this,arguments);return e.dv?M4.mul(M4.tr(...e.dv),R):R;};}
  {const _k=LITEH.skip;LITEH.skip=function(){if(PV&&grab!==PV.g&&sgrab!==PV.g){rebuildOcc();buildVehicle();rebuildOcc();}return _k.apply(this,arguments);};}// 途中でやめたとき（2本目の指など）
  // 操縦席の正面（js/front-part.js）：引いている間は、正面だけをずらして描く（前は1歩ごとに車両を全部組み直していた。2026-12-30）
  function pvCab(g){if(!PV||PV.g!==g){if(PV||!ready())return false;const A=g.A.map(([o,b])=>({o,b,S:new Set(FCAB.parts(o)),R:[],M:[]}));if(A.some(a=>!a.S.size))return false;const S=new Set(A.flatMap(a=>[...a.S])),C=[];
      for(const [P,m] of[[VS.base,GM.base],...VS.lv.flatMap((l,k)=>['nw','wf','pf'].map(n=>[l[n],GM.lv[k][n]]))])if(P.some(p=>S.has(p)))C.push([P,m]);if(!C.length)return false;PV=LITEH.pv={g,A};
      for(const [P,m] of C){for(const a of A){const Q=own(P,a.S);if(Q.length)a.M.push({at:m,m:mesh(Q)});}fillMesh(m,not(P,S),{inc:1});}GM.base.root=null;}
    for(const a of PV.A)a.d=['ox','oy','oz'].map((k,i)=>(a.o[k]||0)-a.b[i]);return true;}
  {const _c=changed;changed=function(){if(sgrab&&sgrab.moved&&LITEH.part!==0&&!RAYX&&(sgrab.kind==='end'?pvFx(sgrab):sgrab.kind==='cab'&&pvCab(sgrab)))return;return _c.apply(this,arguments);};}
  /* 足回りを引いている間（2026-12-30）：前は1マスごとに車両を全部組み直していた（歩行戦車で1マス約3秒）。タイヤ・脚・腕は毎コマ設定から描くので、組み直さなくても動いて見える。
     履帯は、履帯の形だけ作り直す。時間のかかる車両（移動要塞など）では、指が止まってから作る。離したとき・途中でやめたときに、いつもどおり1回だけ全部組み直す */
  let GI=0,GT=0,GMS=0;const gTrk=()=>{GT=0;if(!ggrab||!ready())return;buildTrack();CB.ver++;};// 形は、次に描くときに buildRunningGear が作る
  {const _r=buildRunningGear;buildRunningGear=function(){const t=performance.now();try{return _r.apply(this,arguments);}finally{GMS=performance.now()-t;}};}
  {const _g=gearGrabMove;gearGrabMove=function(){GI++;try{return _g.apply(this,arguments);}finally{GI--;}};}
  {const _c=changed;changed=function(){if(!GI||!ggrab||!ggrab.moved||LITEH.part===0||RAYX||!ready())return _c.apply(this,arguments);if(ggrab.kind!=='track'){CB.ver++;return;}clearTimeout(GT);if(GMS>60)GT=setTimeout(gTrk,140);else gTrk();};}
  /* 十字の長押し（js/build-pad.js）で続けて動かす間（2026-12-30）：前は1歩ごとに車両を全部組み直していた。指で引くときと同じ仕組みを使い、離したときに1回だけ組み直す。対象は、前後の部品・操縦席の正面・足回り */
  let H=null;LITEH.hold=on=>{if(on){if(H||sgrab||ggrab||LITEH.part===0||!ready()||mode!=='out')return;const k=cenKind(),C=FCAB.sel();
      if(SELE&&SELE.K[0]!=='y'){const K=SELE.K,m=symOn()&&fpMate(K)||null,lt={};for(const q of[K,m])if(q)lt[q]=((fpT(q)||{}).o||[0,0,0]).slice();sgrab=H={kind:'end',K,m,lt,snap:snapshot(),moved:true};}
      else if(C){sgrab=H={kind:'cab',A:[...new Set([...C,...symMates(C)])].map(o=>[o,[o.ox||0,o.oy||0,o.oz||0],1]),snap:snapshot(),moved:true};}
      else if(k==='gear'){ggrab=H={kind:SELG.kind,snap:snapshot(),moved:true};GI++;}return;}
    if(!H)return;const h=H;H=null;if(h===ggrab)ggrab=null;if(h===sgrab)sgrab=null;if(!h.K&&!h.A)GI--;clearTimeout(GT);changed(true);};
  cv.addEventListener('pointerdown',()=>LITEH.hold(false),true);
  /* つかんで動かす間：指の動きは1コマに1回だけ使い、端末への保存は離したときに1回だけにする */
  let P=null,rq=0;const run=()=>{const p=P;P=null;rq=0;if(p&&sgrab===p.g)_m(p.x,p.y);},_m=sgrabMove,_e=sgrabEnd,_s=save;
  sgrabMove=function(x,y){if(LITEH.part===0||RAYX)return _m.apply(this,arguments);P={g:sgrab,x,y};if(sgrab&&sgrab.kind==='end'&&!sgrab.lt){sgrab.lt={};for(const k of[sgrab.K,sgrab.m,...(sgrab.S||[]).map(q=>q[0])])if(k)sgrab.lt[k]=((fpT(k)||{}).o||[0,0,0]).slice();}if(!rq)rq=requestAnimationFrame(run);};
  sgrabEnd=function(){if(rq)cancelAnimationFrame(rq);run();END++;try{return _e.apply(this,arguments);}finally{END--;}};
  save=function(){if(sgrab&&sgrab.moved&&LITEH.part!==0)return;return _s.apply(this,arguments);};
});

/* ---- 作った形を覚えておく（作者の指示 2026-12-30「壁や床など設置後に長時間止まるものを修正」） ----
   前は、壁を1枚置くだけで、外壁の飾り・装甲・コンテナなど時間のかかる部品も全部作り直していた（移動要塞で約0.4秒、コンテナの多い車両では約0.9秒）。
   全体の設定と、その部品のまわり4マスが同じ間は、前に作った部品をそのまま使う。組み立ての途中で形を書き換えられる部品（動かした物・縮めた物など）は使い回さない：
   作った直後の印と、組み立てが終わって送るときの印（js/game.js の partSig）が同じだった物だけを使う。確かめる前にもう一度組むときも、作り直す */
LITEH.memo=1;
afterLoad(()=>{const R=new Map();let EP='',G=0,on=0,C1=null,C2=null,ALL='',IL=null,PC='';
  // 全体の設定（変わったら全部忘れる）。床・壁・窓・装甲・塗装・家具は、その部品のまわり4マスの分だけを見る（loc）
  // 画面の見せ方（外・中・真上・階）では形が変わらないことを、15台で確かめた（2026-12-30）
  const epoch=()=>{const h=[items,EDG,FM,LV,ARM,RAIL,SKIN,ATT,AFD,AFT,AFS,AFR,AFG,HMASK],mf=maskFull();AFD=[];AFT=[];AFS=[];AFR=[];AFG=[];HMASK=[];items=[];EDG=[];FM=[];LV=[];ARM=[];RAIL=[];SKIN=[];ATT=[];const c=LENDS.map(k=>[k,k in CFG,CFG[k]]),y=lendY();for(const k of LENDS)if(k in CFG)CFG[k]=undefined;/* 文字にしたとき、有る・無いの違いも並びも残らない */try{return snapshot()+y+[mf,FRONT,FY,LATEIT.length,typeof TESTMODE==='undefined'?0:TESTMODE,JSON.stringify(PAL)];}finally{for(const [k,q,v] of c)if(q)CFG[k]=v;else delete CFG[k];[items,EDG,FM,LV,ARM,RAIL,SKIN,ATT,AFD,AFT,AFS,AFR,AFG,HMASK]=h;}};
  const hs=(s,q)=>{let a=C1[q]|0,b=C2[q]|0;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,0x9E3779B1);a^=a>>>15;b=Math.imul(b^c,0x85EBCA6B)+0x3C6EF372|0;b^=b>>>13;}C1[q]=a;C2[q]=b;};
  // 1マスずつの印を作る
  const cells=()=>{const X=L+2;C1=new Int32Array(X*(W+2));C2=new Int32Array(X*(W+2));for(let j=0;j<W;j++)for(let i=0;i<L;i++){const o=j*L+i;let s=HMASK[o]+':';for(let k=0;k<NLV;k++)s+=LV[k][o]+','+(AFD[k][o]?[AFD[k][o],AFT[k][o],AFS[k][o],AFR[k][o],AFG[k][o]]:'')+';';hs(s,(j+1)*X+i+1);}
    [EDG,ARM,RAIL,SKIN,ATT].forEach((A,n)=>A.forEach((M,k)=>M.forEach((v,q)=>{const a=q.split(','),x=+a[0],y=+a[1];if(!n&&edgeIn(k,q))return;const i=clamp(x+1,0,L+1),j=clamp(y+1,0,W+1);hs(n+':'+k+':'+q+JSON.stringify(v),j*X+i);})));
    let a=7,b=9;for(let q=0;q<C1.length;q++){a=Math.imul(a^C1[q],0x9E3779B1)+b|0;b=Math.imul(b^C2[q],0x85EBCA6B)^(a>>>13);}ALL='|'+a+','+b;};
  const loc=(i0,j0,w,d)=>{let a=7,b=9;const X=L+2,x0=Math.max(0,i0-3),x1=Math.min(L+1,i0+(w||1)+4),y0=Math.max(0,j0-3),y1=Math.min(W+1,j0+(d||1)+4);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const q=j*X+i;a=Math.imul(a^C1[q],0x9E3779B1)+b|0;b=Math.imul(b^C2[q],0x85EBCA6B)^(a>>>13);}return'|'+a+','+b;};
  const near=it=>{let s='';for(const o of IL)if(o[0]!==it&&(Math.abs(o[1]-it.i)<7&&Math.abs(o[2]-it.j)<7||o[0].id===it.on||o[0].on===it.id))s+=o[3];return s;};
  function use(key,L,run,bad){key+=PC||(PC='|'+JSON.stringify(PAINTCTX)+[CEN.win,CAB,HULL]);let e=R.get(key);if(e&&e.ok){e.g=G;for(let q=0;q<L.length;q++)for(const p of e.P[q])L[q].push(p);LITEH.nm=(LITEH.nm||0)+1;return;}
    if(e&&!e.bad&&e.g!==G&&e.m!==PSGM)e.bad=1;if(e&&e.bad){e.g=G;e.P=null;return run();}
    const n=L.map(l=>l.length),r=run();e={g:G,m:PSGM,n:0,ok:0,bad:bad&&bad()?1:0,P:null};R.set(key,e);if(e.bad)return r;e.P=L.map((l,q)=>l.slice(n[q]));for(const P of e.P)for(const p of P){if(p._e||p._o===p){e.bad=1;continue;}sgKeep(p);p._e=e;e.n++;}if(!e.n&&!e.bad)e.ok=1;return r;}
  {const _b=buildVehicle0;buildVehicle0=function(){if(CB.building||DRIVE.on||LITEH.part===0||!LITEH.memo)return _b.apply(this,arguments);
    const k=epoch();if(k!==EP){if(LITEH.dbg)LITEH.dbg(EP,k);EP=k;R.clear();}G++;PC='';cells();IL=items.map(o=>[o,o.i,o.j,JSON.stringify(o)]);
    on=1;try{const r=_b.apply(this,arguments);if(VS)VS.memoG=G;return r;}finally{on=0;for(const [q,e] of R)if(e.g<G-(q[0]==='c'?1:0))R.delete(q);}};}
  // 手前を切り取った壁（室内の編集）の、奥の壁の装甲。組んだあとの次のコマで作るので、1回前の物まで残す
  {const _c=buildCutWalls;buildCutWalls=function(){if(on||!C1||CB.building||DRIVE.on||LITEH.part===0||!LITEH.memo||!VS||VS.memoG!==G)return _c.apply(this,arguments);on=2;try{return _c.apply(this,arguments);}finally{on=0;}};}
  {const _w=wallShapeAt;wallShapeAt=function(out,k,i,j,dx,dz,g,sk){if(!on||!sk||!(sk.ws||sk.wa))return _w.apply(this,arguments);return use('w'+[k,i,j,dx,dz]+loc(i,j),[out],()=>_w.apply(this,arguments));};}
  {const _a=armorAt;armorAt=function(k,key,v,wf,nw,base,cut){if(!on||cut)return _a.apply(this,arguments);const a=key.split(',');return use((on>1?'c':'a')+k+':'+key+loc(+a[0],+a[1]),[wf,nw,base],()=>_a.apply(this,arguments));};}
  {const _h=horoParts;horoParts=function(k,out){if(!on||carryList().length)return _h.apply(this,arguments);return use('h'+k+ALL,[out],()=>_h.apply(this,arguments));};}
  {const _t=attachAll;attachAll=function(lv,base){if(!on)return _t.apply(this,arguments);return use('t'+ALL,[base,...lv.flatMap(l=>[l.nw,l.wf,l.pf])],()=>_t.apply(this,arguments));};}
  {const _i=buildItemParts;buildItemParts=function(it,out){const d=ITEMS[it.t];if(!on||!d||!(d.tab==='積荷'||d.ride||d.cockpit))return _i.apply(this,arguments);const r=ROTSINK?ROTSINK.length:0,c=CRANES.length;
    return use('i'+JSON.stringify(it)+'|'+near(it)+loc(it.i,it.j,...fp(it)),[out],()=>_i.apply(this,arguments),()=>(ROTSINK?ROTSINK.length:0)!==r||CRANES.length!==c);};}
  LITEH.memoN=()=>{let ok=0,bad=0;for(const e of R.values())e.ok?ok++:e.bad?bad++:0;return[R.size,ok,bad];};
});

/* ---- 運転中に何が重いか調べる（「📊 重さを測る」のボタン） ----
   1つずつ描くのをやめて、1コマの時間がどれだけ減るかを測る。端末ごとに重い所が違い、作者の端末でしか確かめられないため */
{let sv=null;const T=[['そのまま'],['細かさを半分',A=>{A.k=Math.max(.25,A.k0*.5);}],['「映画」の仕上げなし',()=>{sv.c=CINE.on;CINE.on=false;},()=>{CINE.on=sv.c;}],['車両なし',()=>{sv.v=drawVehBody;drawVehBody=()=>{};},()=>{drawVehBody=sv.v;}],['大型ブロックなし',()=>{sv.b=drawBlocks;drawBlocks=()=>{};},()=>{drawBlocks=sv.b;}],['地面なし',()=>{sv.t=landTerrain;landTerrain=()=>{};},()=>{landTerrain=sv.t;}],['車の影の描き直しなし',()=>{sv.s=ldVehShadow;ldVehShadow=()=>{};},()=>{ldVehShadow=sv.s;}],['そのまま（2回目）']];
  const off=A=>{if(A.on){const f=T[A.i][2];A.k=0;A.on=0;if(f)f();}},med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1]||0,ui=()=>{const e=document.getElementById('perfWhy');if(e)e.innerHTML=(PERF.auto&&PERF.auto.why?'<div>調べています…（'+T[PERF.auto.i][0]+'）</div>':'')+(PERF.why||[]).map(r=>'<div>'+r.n+'：'+r.ms.toFixed(0)+'ms</div>').join('');};
  LITEH.whyGo=()=>{if(!DRIVE.on){toast('運転中に押してください（「走らせる」を押してから）');return;}if(PERF.auto)return;PERF.why=[];PERF.n=1;sv={};PERF.auto={why:1,i:0,t0:0,a:[],b:[],on:0};ui();};
  LITEH.whyEnd=()=>{const A=PERF.auto;if(A&&A.why)off(A);PERF.auto=null;};
  LITEH.why=(now,ms,js)=>{const A=PERF.auto;if(!DRIVE.on){LITEH.whyEnd();ui();toast('運転をやめたので、調べるのを止めました');return;}
    if(!A.t0){A.t0=now;A.a=[];A.b=[];const f=T[A.i][1];A.on=1;if(f)f(A);ui();return;}
    if(now-A.t0<1000)return;A.a.push(ms);A.b.push(js);if(now-A.t0<3400||A.a.length<5)return;
    PERF.why.push({n:T[A.i][0],ms:med(A.a),js:med(A.b),px:glc.width+'×'+glc.height});off(A);A.t0=0;if(++A.i>=T.length){PERF.auto=null;ui();perfShow();toast('調べ終わりました。「文章でコピー」で結果を貼り付けられます');}};
  LITEH.whyText=()=>PERF.why&&PERF.why.length?['','■ 何が重いか（1つずつ外して測った、1コマの時間の真ん中の値）',...PERF.why.map(r=>`${r.n}：${r.ms.toFixed(1)}ms（うち計算 ${r.js.toFixed(1)}ms・描いた細かさ ${r.px}）`)]:[];}
