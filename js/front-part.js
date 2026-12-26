'use strict';
/* ==== 正面の部品を、1つの部品として選ぶ・動かす（作者の指示 2026-12-26「正面パーツのタッチ選択と移動が制限されてできないのを出来るようにする」） ====
   ・前は、操縦室の正面を外観の画面で動かすと、中の席ごとマスを移る扱いだった。床に空きがないと「置けません」で止まり、指で引いても動かず、細かい移動も2mまでだった。
     外観の画面では正面だけが動く（席・画面・操縦室の場所はそのまま）。操縦室そのものは、室内の画面で動かす。データは今までと同じ it.ox・oy・oz
   ・正面の部品（正面・ボンネット・バンパー・後部・降車ハッチ）は、外観のどの分類を開いていても、押せば「前後」が開いて選ばれる（js/box-sel.js の、別の分類を知らせる所）。ほかの部品は今までどおり、開いている分類の物だけ
   ・正面の無い操縦室（「なし」、外に面していない、ボンネットの奥）は、外観では選ばない。動かしても何も変わらないため
   part-list.js のあとに読む */
const FCAB={LIM:12,at:null,m:new Map(),is:o=>!!(o&&ITEMS[o.t]&&ITEMS[o.t].cockpit),
  // 操縦室の正面の、描いている形
  parts:o=>{if(FCAB.at!==ITG){FCAB.at=ITG;FCAB.m.clear();}let P=FCAB.m.get(o.id);if(!P){const G=ITG.get(o.id);FCAB.m.set(o.id,P=G?G.a.filter(p=>p.cabf):[]);}return P;},
  name:o=>'正面：'+String(CABFS[cfSt(o)]||FSWN[cfSt(o)]||'操縦室の正面').replace(/^.*?<small>.*$/,''),
  // 外観の画面で、操縦室の正面だけを選んでいるとき、その操縦室
  sel:()=>{if(editMode!=='ext'||!selSet.size)return null;const A=items.filter(o=>selSet.has(o.id));return A.length&&A.every(FCAB.is)?A:null;},
  put:(o,x,y,z)=>{const s=(k,v,a,b)=>{v=r3(clamp(v,a,b));if(v)o[k]=v;else delete o[k];};s('ox',x,-FCAB.LIM,FCAB.LIM);s('oy',y,-4,oyMax(o));s('oz',z,-FCAB.LIM,FCAB.LIM);}};
{const _c=catItemT;catItemT=function(o){const T=_c.apply(this,arguments);return FCAB.is(o)&&o.id!=null&&!FCAB.parts(o).length?{int:T.int}:T;};}
// 外観の操縦室は、見えている正面だけで選ぶ（窓の奥や屋根の下の席を押しても、正面は選ばれない）
{const _g=itemGeoT;itemGeoT=function(o,O,D){const F=editMode==='ext'&&mode==='out'&&FCAB.is(o)?FCAB.parts(o):null;if(!F||!F.length)return _g.apply(this,arguments);if(!F.b)F.b=fpBox(F)||[0,0,0,0,0,0];if(!rayBox(F.b,O,D))return 1e9;const h=rayHit(F,O,D);return h?h.t:1e9;};}
// 前の形（CFG.bon）：車台の幅いっぱいの物は「正面」、ほかは「ボンネット」。名前も、付いている形の名前にする
{const full=()=>!!(CFG.bon&&bmFull(CFG.bon.k)),_c=catFxT,_n=fpName;catFxT=function(K){return K==='B'&&full()?{ext:['正面操縦席']}:_c.apply(this,arguments);};
  fpName=function(K){const o=K==='B'&&CFG.bon?BONK[CFG.bon.k]:null;return o?(full()?'正面：':'ボンネット：')+o[0]:_n.apply(this,arguments);};}
// 1マスずつ：外観では、マスではなく正面を1m動かす
{const _s=selMove;selMove=function(di,dj,dl){const A=!dl&&FCAB.sel();if(!A)return _s.apply(this,arguments);if(!editable()){toast('改造は都市の中でだけできます');return;}
  const M=symMates(A);pushHist();for(const o of A)FCAB.put(o,(o.ox||0)+di,o.oy||0,(o.oz||0)+dj);for(const o of M)FCAB.put(o,(o.ox||0)+di,o.oy||0,(o.oz||0)-dj);changed(true);showSel();};}
afterLoad(()=>{
  /* ---- 指でつかんで動かす：ほかの部品と同じ、つかんだ高さの水平な面で。真横から見ているときは、見えている面で（上下にも動く） ---- */
  const hit=(g,x,y)=>{const [O,D]=bkRay(x,y);if(Math.abs(D[g.ax])<1e-4)return null;const t=(g.c-O[g.ax])/D[g.ax];return t>0&&t<400?v3.add(O,v3.mul(D,t)):null;};
  {const _s=sgrabStart;sgrabStart=function(x,y){if(mode!=='out'||editMode!=='ext'||DRIVE.on||gearView()||PTAB()||tool!=='select'||!editable())return _s.apply(this,arguments);
      CATG.on++;let o;try{o=pickItemRay(x,y);}finally{CATG.on--;}const cab=FCAB.is(o)&&FCAB.parts(o).length>0,t0=cab?PIRT:0;
      // すぐそばのボンネットなどより、選んでいる正面と、押して選ばれる正面を先につかむ
      let own=cab&&selSet.has(o.id);if(cab&&!own){try{const a=MSEL.peek(x,y);own=!!a&&a.t==='item'&&a.I[0]===o.id;}catch(e){console.error(e);}}
      if(!own){if(_s.apply(this,arguments))return true;if(!cab)return false;}PIRT=t0;
      const [O,D0]=bkRay(x,y),D=norm(D0),h=v3.add(O,v3.mul(D,PIRT)),ax=Math.abs(D[1])>.3?1:Math.abs(D[0])>Math.abs(D[2])?0:2,M=symMates([o]);
      sgrab={kind:'cab',o,ax,c:h[ax],p0:h,A:[[o,1],...M.map(m=>[m,-1])].map(([m,s])=>[m,[m.ox||0,m.oy||0,m.oz||0],s]),snap:snapshot(),moved:false};sgrab.p0=hit(sgrab,x,y)||h;
      rmClear();selRect=null;if((o.lv||0)!==curLv)setLv(o.lv||0);selSet=new Set([o.id]);showSel();return true;};}
  {const _m=sgrabMove;sgrabMove=function(x,y){const g=sgrab;if(!g||g.kind!=='cab')return _m.apply(this,arguments);const P=hit(g,x,y);if(!P)return;const st=SNSTEP()||.05,d=P.map((v,i)=>i===g.ax?0:Math.round((v-g.p0[i])/st)*st),k=d.join();if(k===(g.k||'0,0,0'))return;g.k=k;
      for(const [o,b,s] of g.A)FCAB.put(o,b[0]+d[0],b[1]+d[1],b[2]+d[2]*s);g.moved=true;changed(true);};}
  /* ---- 操縦室が1つか、選んでいるときは、棚の正面を押すだけで付く（前は、選んだあとに車両の操縦室を押さないと付かなかった）。付けた正面は選ばれた状態になる ---- */
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);if(editMode!=='ext')return r;const C=items.filter(FCAB.is),S=C.filter(o=>selSet.has(o.id)),T=S.length?S:C.length===1?C:null;if(!T)return r;
      document.querySelectorAll('#pal [data-cabf]').forEach(b=>{b.dataset.keep='1';const st=b.dataset.cabf;b.classList.toggle('on',T.every(o=>(cfSt(o)||'none')===st));b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}
        if(tool!=='select')pickTool('select');pushHist();for(const o of T)o.cf=st;changed(true);rmClear();const V=T.filter(o=>FCAB.parts(o).length);if(V.length){if((V[0].lv||0)!==curLv)setLv(V[0].lv||0);selSet=new Set(V.map(o=>o.id));}showSel();buildPalette();
        toast(st==='none'?'正面を外しました（壁と窓だけになります）':V.length?`正面を「${CABFS[st]}」にしました。そのまま指や十字で動かせます`:'選びましたが、操縦室の前が外に面していないので、正面は出ません');};});return r;};}
});
