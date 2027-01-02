'use strict';
/* ==== 画面の配置と大きさを変える画面（作者の指示 2026-12-26「画面のすべての配置を、大きさ、自由にできるように。灰色の透過オーバーレイにマス目で細かく調整」） ====
   ・「≡」→「▦ 画面の配置と大きさを変える」。運転・試験・車両と家の組み立て・空の観光・街に置く画面・基地の線引きの画面で、出ている物を全部つかめる
   ・枠を引くと動く。角の三角を引くと大きさが変わる。棚や小窓（f:'wh'）は縦と横を別々に、ボタンや計器は形のまま（倍率）
   ・場所は「画面のどのふちから何ドットか」で、画面の種類と横長・縦長ごとに覚える（crawlerLay）。置いた物は、棚を開けても中身が変わっても、その場所にとどまる
   ・仕組み：変えた物だけ、要素に translate・scale・width・height を !important で直に付ける（laySolve）。変えていない物は今までのまま。前からの小窓のずれ（PD.off）は、その下でそのまま生きる
   ・画面に新しい物を足したら、LAYU の一覧に [覚える名前, 探し方, 呼び名, 種類] を足す。運転画面の物は、今までどおり DMENU.L に足せばよい */
const LAY={D:(()=>{try{return JSON.parse(localStorage.getItem('crawlerLay')||'{}')||{};}catch(e){return{};}})(),ed:null,undo:[],sel:null,g:10,k:null,el:new Map(),
  key(){const C=document.body.classList;let s=null;if(C.contains('titling'))return null;
    if(C.contains('touring')){const t=document.getElementById('tour');s=!t?null:t.classList.contains('town')?t.classList.contains('fine')?'town2':'town':'tour';}
    else if(C.contains('basing'))s='base';else if(DRIVE.on)s=C.contains('tst')?'tst':C.contains('ck')?'dck':'drv';/* dck＝旅の運転画面（js/cockpit.js） */else if(C.contains('bpt'))s='bld';
    return s&&s+(UIL.on?'L':'P');},
  has(id){const o=LAY.D[LAY.key()];return!!(o&&o[id]&&o[id].p);}};
const layLoad=()=>{try{LAY.D=JSON.parse(localStorage.getItem('crawlerLay')||'{}')||{};}catch(e){LAY.D={};}},laySave=()=>{try{if(Object.keys(LAY.D).length)localStorage.setItem('crawlerLay',JSON.stringify(LAY.D));else localStorage.removeItem('crawlerLay');}catch(e){}};
/* f：'wh'＝縦横べつべつ 'w'＝横だけ ''＝倍率だけ。t：並びを縦・横に替えられる（替える箱） */
const LAYU={
  bld:[['bpS','#bpS','階・視点・隠す','','#bpS'],['bpE','#bpE','戻す・やり直す・選択・複製・撤去','','#bpE'],['bpMi','#bpMi','左右対称',''],['bpH','#bpH','いま選んでいる物',''],['bpM','#bpM','動かす・回す・大きさの切り替え','','#bpM,#bpM .bps'],['bpX','#bpX','十字',''],['plW','#plW','部品一覧',''],['bpU','#bpU','上・下','','#bpU'],['bpR','#bpR','形と色のボタン','','#bpR'],['pal','#pal','部品の棚','wh'],['adjWin','#adjWin','形と色の小窓','wh'],['lvbar','#lvbar','階の一覧','','#lvbar'],['viewbar','#viewbar','視点の一覧','','#viewbar'],['side','#side','車両データ','wh'],['selp','#selp','選択の帯','']],
  tst:[['trMap','#trMap','コースの地図',''],['trAuto','#trAuto','自動運転',''],['trEnd','#trEnd','やめる',''],['trFix','#trFix','全部直す',''],['rcN','#rcN','順位と時間',''],['rcLk','#rcLk','見る車両','']],
  tour:[['tInfo','#tInfo','今いる所',''],['tTop','#tTop','上のボタン','','#tTop'],['tPad','#tPad','十字キー',''],['tCam','#tCam','カメラ',''],['tUd','#tUd','上へ・下へ','','#tUd'],['tSp','#tSp','速さ','','#tSp'],['tPan','#tPan','開いた一覧','wh']],
  town:[['teSh','#teSh','建物の棚','wh'],['teFo','#teFo','棚を畳むつまみ',''],['teTo','#teTo','書き出す・閉じる','','#teTo'],['teMp','#teMp','上から見た街','wh']],
  base:[['baBack','#baBack','戻る',''],['baLay','#baLay','配置のボタン',''],['baBar','#baBar','道具','w'],['baPick','#baPick','建物の一覧','w'],['baMs','#baMs','知らせ','']]};
LAYU.town2=LAYU.town;
const LAYN={bMenu:'≡',vehName:'車両の名前',bSave:'保存',modeSeg:'外側と室内',bDrive:'走らせる',bCourse:'試験場',bTmX:'やめる',clock:'時計',bStop:'止める',bSpeed:'速さ',bView:'視点'};
const layEl=u=>{let e=LAY.el.get(u[1]);if(!e||!e.isConnected){e=document.querySelector(u[1]);if(e)LAY.el.set(u[1],e);}return e;};
const layBox=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'?r:null;};
function layUnits(){const k=LAY.key();if(!k)return[];const s=k.slice(0,-1);let U=(LAYU[s]||[]).slice();
  if(s==='drv'||s==='dck'||s==='tst')for(const id in DMENU.L)if(!U.some(u=>u[0]===id))U.push([id,'#'+id,DMENU.L[id],id==='top'?'w':'']);
  if(s==='bld'){if(k==='bldP'||UIL.short)U=U.filter(u=>u[0]!=='adjWin');for(const e of document.getElementById('top').children)if(e.id&&e.id!=='bDay')U.push([e.id,'#'+e.id,LAYN[e.id]||e.textContent.trim().slice(0,12)||'上のボタン','']);}
  return U;}
/* ---- 覚えた場所と大きさを、実物に付ける ---- */
const LAYP=['translate','scale','width','height','min-width','max-width','min-height','max-height','right','bottom'];
const layPut=(e,p,v)=>{if(e.style.getPropertyValue(p)!==v||e.style.getPropertyPriority(p)!=='important')e.style.setProperty(p,v,'important');};
const layWipe=e=>{for(const p of LAYP)if(e.style.getPropertyPriority(p)==='important')e.style.removeProperty(p);if(e._ft)e._ft='',e.style.removeProperty('--ft');if(e._lt){for(const b of e._lt)b.classList.remove('layrow','laycol');e._lt=null;}e._lay=0;};
// 倍率と縦横：小窓を畳んでいる間は、縦横を付けない（札の大きさのまま）
function layShape(e,u,o){const fold=e.classList.contains('pfold'),pr=e.offsetParent||e.parentElement,ps=pr&&pr!==document.body&&pr!==document.documentElement&&pr.offsetWidth?pr.getBoundingClientRect().width/pr.offsetWidth||1:1,k=(WORG[u[0]]?winK(u[0]):u[0]==='dpad'?WK.pad:1)*(o.k||1);
  if(o.k)layPut(e,'scale',String(Math.round(k*1000)/1000));else if(e.style.getPropertyPriority('scale'))e.style.removeProperty('scale');
  for(const[d,v]of[['width',o.w],['height',o.h]]){if(v&&!fold){layPut(e,d,Math.round(Math.min(v,(d==='width'?innerWidth:innerHeight)-8)/k/ps)+'px');layPut(e,'min-'+d,'0px');layPut(e,'max-'+d,'none');}else for(const p of[d,'min-'+d,'max-'+d])if(e.style.getPropertyPriority(p))e.style.removeProperty(p);}
  {const f=o.f?String(Math.round(o.f*UIS.t()*100)/100):'';if((e._ft||'')!==f){e._ft=f;if(f){UIS.text();e.style.setProperty('--ft',f);}else e.style.removeProperty('--ft');UIS.refit();}}// 文字だけの大きさ（js/ui-scale.js）
  const L=u[4]&&o.t?[...document.querySelectorAll(u[4])]:[];if(e._lt)for(const b of e._lt)if(!L.includes(b))b.classList.remove('layrow','laycol');for(const b of L)b.classList.toggle('lay'+o.t,true),b.classList.toggle(o.t==='row'?'laycol':'layrow',false);e._lt=L.length?L:null;
  return ps;}
const layAt=(o,w,h)=>{const W=innerWidth,H=innerHeight,p=o.p,x=p[0]===0?p[1]:p[0]===1?W-p[1]-w:W/2+p[1]-w/2,y=p[2]===0?p[3]:p[2]===1?H-p[3]-h:H/2+p[3]-h/2;return[clamp(x,Math.min(4,W-4-w),Math.max(4,W-4-w)),clamp(y,Math.min(4,H-4-h),Math.max(4,H-4-h))];};
const layPin=(x,y,w,h)=>{const W=innerWidth,H=innerHeight,cx=x+w/2,cy=y+h/2,a=cx<W*.36?0:cx>W*.64?1:.5,b=cy<H*.36?0:cy>H*.64?1:.5;return[a,Math.round(a===0?x:a===1?W-x-w:cx-W/2),b,Math.round(b===0?y:b===1?H-y-h:cy-H/2)];};
function layMove(e,o,ps){if(!o.p){if(e.style.getPropertyPriority('translate'))e.style.removeProperty('translate');return;}
  for(let n=0;n<2;n++){const r=layBox(e);if(!r)return;const[x,y]=layAt(o,r.width,r.height),dx=x-r.left,dy=y-r.top;if(Math.abs(dx)<.6&&Math.abs(dy)<.6&&e.style.getPropertyPriority('translate'))return;
    const t=getComputedStyle(e).translate,q=t==='none'?[0,0]:t.split(' ').map(parseFloat);layPut(e,'translate',`${(q[0]+dx/ps).toFixed(1)}px ${((q[1]||0)+dy/ps).toFixed(1)}px`);}}
let layBusy=false;function laySolve(only){if(layBusy)return;layBusy=true;try{const k=LAY.key();if(k!==LAY.k){LAY.k=k;for(const e of document.querySelectorAll('[data-lay]')){layWipe(e);delete e.dataset.lay;}}
  const D=k&&LAY.D[k];if(!D&&!LAY.any)return;LAY.any=!!D;
  for(const u of layUnits()){if(only&&only!==u[0])continue;const o=D&&D[u[0]],e=layEl(u);if(!e)continue;if(!o){if(e.dataset.lay){layWipe(e);delete e.dataset.lay;}continue;}if(!layBox(e))continue;e.dataset.lay='1';layMove(e,o,layShape(e,u,o));}
  // 棚を左へ動かしたら、「形と色」の小窓は棚の右へ開く。撤去の確かめのボタンも、空いている側へ出す
  if(k&&k.startsWith('bld')){const C=document.body.classList,m=(q,h)=>{const r=h&&layBox(document.querySelector(q));return!!r&&r.left+r.right<innerWidth;},t=(c,v)=>{if(C.contains(c)!==v)C.toggle(c,v);};t('laypl',m('#pal',D&&D.pal&&D.pal.p&&UIL.on));const r=D&&D.bpE&&layBox(document.querySelector('#bpE'));t('layer',!!r&&r.left+r.right>innerWidth);t('layel',!!r&&r.left+r.right<=innerWidth);t('laypw',!!(D&&D.pal&&D.pal.w&&UIL.on));}
 }finally{layBusy=false;}}
/* ---- 前からの小窓の仕組みと合わせる ---- */
// 小窓のバーを引いたときは、覚えた場所を小窓のずれ（PD.off・ADJ）へ移してから、今までどおり動かす
function layFree(id){const D=LAY.D[LAY.key()],o=D&&D[id];if(!o||!o.p)return;const e=document.getElementById(id),r=e.getBoundingClientRect();delete o.p;if(!Object.keys(o).length)delete D[id];e.style.removeProperty('translate');delete PD.fix[id];pdApply();const q=e.getBoundingClientRect(),dx=Math.round(r.left-q.left),dy=Math.round(r.top-q.top);
  if(id==='adjWin'){ADJ.dx+=dx;ADJ.dy+=dy;adjPos();}else{const a=PD.off[id]||[0,0];PD.off[id]=[a[0]+dx,a[1]+dy];pdApply();}laySave();}
{const _b=pdBegin;pdBegin=function(d){layFree(d.el.id);return _b.apply(this,arguments);};
 const _n=winNudge;winNudge=function(id){layFree(id);return _n.apply(this,arguments);};
 const _h=winHome;winHome=function(id){const D=LAY.D[LAY.key()];if(D&&D[id]){delete D[id];laySave();}const r=_h.apply(this,arguments);LAY.any=true;laySolve();return r;};
 const _f=winFit;winFit=function(id){if(LAY.has(id)){if(PD.fix[id]){delete PD.fix[id];return true;}return false;}return _f.apply(this,arguments);};
 const _w=winScale;winScale=function(){const r=_w.apply(this,arguments);laySolve();return r;};
 const _p=pdApply;pdApply=function(){const r=_p.apply(this,arguments);laySolve();return r;};
 WRK.push('crawlerLay');const _r=winReset0;winReset0=function(){const r=_r.apply(this,arguments);LAY.any=true;layLoad();laySolve();return r;};const _u=winUndoReset;winUndoReset=function(){const r=_u.apply(this,arguments);LAY.any=true;layLoad();laySolve();return r;};}
afterLoad(()=>{new MutationObserver(()=>laySolve()).observe(document.body,{attributes:true,attributeFilter:['class']});addEventListener('resize',()=>{laySolve();setTimeout(laySolve,130);});setInterval(()=>{if(!document.hidden)laySolve();},100);laySolve();});
/* ---- 配置を変える画面 ---- */
function layEdit(on){if(on===!!LAY.ed)return;const C=document.body.classList;
  if(!on){const E=LAY.ed;LAY.ed=DMENU.ed=null;E.el.remove();C.remove('dmed');if(E.ts)setTS(E.ts);DMENU.pl=null;laySave();pdSave();laySolve();winFitAll();if(DRIVE.on&&DMENU.open)dmShow(),dmFit();return;}
  const key=LAY.key();if(!key){toast('この画面では、配置を変えられません');return;}
  const el=document.createElement('div'),G=LAY.g;el.id='dmEd';el.setAttribute('role','dialog');el.setAttribute('aria-label','画面の配置と大きさ');
  el.innerHTML=`<div id="dmBar"><div class="gp"></div><div class="hd"><div class="nm" aria-live="polite"></div><button data-a="fold"></button><button data-a="ok" class="on">できた</button></div><div class="rw"><button data-m="-1,0" aria-label="左へ">←</button><button data-m="1,0" aria-label="右へ">→</button><button data-m="0,-1" aria-label="上へ">↑</button><button data-m="0,1" aria-label="下へ">↓</button></div><div class="rw sz"><button data-z="-1" aria-label="小さく">小さく</button><b></b><button data-z="1" aria-label="大きく">大きく</button></div>${key.startsWith('bld')?'<div class="rw sz"><button data-f="-1" aria-label="文字を小さく">小さく</button><b></b><button data-f="1" aria-label="文字を大きく">大きく</button></div>':''}<div class="rw"><button data-a="turn">並びを縦・横に</button><button data-a="one">これだけ最初に</button></div><div class="rw"><button data-a="snap">マス目にそろえる</button><button data-a="grp">アイコンを一緒に</button></div><div class="rw"><button data-a="undo">もどす</button><button data-a="reset">全部最初に</button></div></div>`;
  (C.contains('touring')?document.getElementById('tour'):document.body).appendChild(el);C.add('dmed');LAY.ed=DMENU.ed={el,ts:DRIVE.on&&!C.contains('touring')?timeScale:0,key};LAY.undo=[];LAY.sel=null;if(LAY.ed.ts)setTS(0);DPAD.clear();
  const bar=el.querySelector('#dmBar'),q=s=>bar.querySelector(`[data-a="${s}"]`),S=()=>DMENU.set.snap,U=()=>layUnits().filter(u=>layBox(layEl(u))),un=id=>layUnits().find(u=>u[0]===id),D=()=>LAY.D[key]||(LAY.D[key]={}),ent=id=>D()[id]||(D()[id]={});
  const grp=id=>DMENU.set.grp&&DMENU.I.includes(id)&&key[0]==='d'?[id,...DMENU.I.filter(i=>i!==id&&dmBox(i))]:[id],box=id=>layBox(layEl(un(id)));
  const snap=()=>JSON.stringify([LAY.D[key]||null,PD.off,ADJ.dx,ADJ.dy]),mark=()=>{LAY.undo.push(snap());if(LAY.undo.length>40)LAY.undo.shift();};
  const done=()=>{const d=LAY.D[key];if(d){for(const i in d)if(!Object.keys(d[i]).length)delete d[i];if(!Object.keys(d).length)delete LAY.D[key];}LAY.any=true;laySolve();laySave();pdSave();ui();};
  const tiny=id=>{const e=layEl(un(id)),B=e.matches('button')?[e]:[...e.querySelectorAll('button')];return B.some(b=>{const r=b.getBoundingClientRect();return r.height>1&&Math.min(r.width,r.height)<30;});};
  const pct=id=>{const o=(LAY.D[key]||{})[id];return Math.round((o&&o.k||1)*100);},ftp=id=>{const o=(LAY.D[key]||{})[id];return Math.round((o&&o.f||1)*100);};
  const fold=v=>{bar.classList.toggle('min',v);q('fold').textContent=v?'開く ▾':'たたむ ▴';q('fold').setAttribute('aria-expanded',String(!v));if(bar.style.left){const r=bar.getBoundingClientRect();bar.style.top=clamp(r.top,6,Math.max(6,innerHeight-6-r.height))+'px';}};
  const ui=()=>{for(const k of['snap','grp']){q(k).classList.toggle('on',!!DMENU.set[k]);q(k).setAttribute('aria-pressed',String(!!DMENU.set[k]));}el.classList.toggle('sn',!!S());q('grp').style.display=key[0]==='d'?'':'none';q('undo').disabled=!LAY.undo.length;const s=LAY.sel,u=s&&un(s),b=s&&box(s);
    bar.querySelectorAll('[data-m],[data-z],[data-f]').forEach(x=>x.disabled=!b);q('turn').disabled=!(b&&(u[4]||DMENU.I.includes(s)&&key[0]==='d'));q('one').disabled=!(b&&(D()[s]||PD.off[s]));{const bl=key.startsWith('bld'),[z,f]=bar.querySelectorAll('.sz b');z.textContent=(bl?'ボタン ':'')+(b?pct(s)+'%':'');if(f)f.textContent='文字 '+(b?ftp(s)+'%':'');}
    const n=bar.querySelector('.nm'),t=b&&tiny(s);n.textContent=!b?'動かす物を引く':t?u[2]+'：押しにくい大きさ':u[2];n.classList.toggle('w',!!t);};
  // 場所を決める：R＝動かす前の四角、dx・dy＝動かす量。先頭の物をマス目にそろえ、全部が画面の中に収まる所まで
  const move=(ids,R,dx,dy,sn)=>{const W=innerWidth,H=innerHeight,r=R[0],m=4;if(sn){dx=Math.round((r.left+dx)/G)*G-r.left;dy=Math.round((r.top+dy)/G)*G-r.top;}
    let x0=-1e9,x1=1e9,y0=-1e9,y1=1e9;for(const b of R){x0=Math.max(x0,m-b.left);x1=Math.min(x1,W-m-b.right);y0=Math.max(y0,m-b.top);y1=Math.min(y1,H-m-b.bottom);}
    const cl=(d,a,b,p)=>{if(a>b)return a;if(d<a)d=sn?Math.min(b,Math.ceil((p+a)/G)*G-p):a;if(d>b)d=sn?Math.max(a,Math.floor((p+b)/G)*G-p):b;return clamp(d,a,b);};dx=cl(dx,x0,x1,r.left);dy=cl(dy,y0,y1,r.top);
    ids.forEach((id,i)=>{ent(id).p=layPin(R[i].left+dx,R[i].top+dy,R[i].width,R[i].height);});laySolve();};
  // 大きさ：fx・fy＝動かさない角（0＝左／上、1＝右／下）
  const hold=(id,r,fx,fy)=>{const b=box(id);if(b)ent(id).p=layPin(fx?r.right-b.width:r.left,fy?r.bottom-b.height:r.top,b.width,b.height);laySolve(id);};
  const kLim=(id,r,k0,k)=>clamp(k,.5,Math.max(.5,Math.min(2.5,k0*(innerWidth-8)/r.width,k0*(innerHeight-8)/r.height)));
  const zoom=(id,r,k0,k,fx,fy)=>{const o=ent(id),u=un(id);k=Math.round(kLim(id,u[3]?{width:1,height:1}:r,k0,k)*100)/100;if(u[3]){o.w=o.w||Math.round(r.width);if(u[3]==='wh')o.h=o.h||Math.round(r.height);}o.k=k;if(k===1)delete o.k;laySolve(id);hold(id,r,fx,fy);};
  const corner=r=>[r.left+r.right>innerWidth?1:0,r.top+r.bottom>innerHeight?1:0];// 動かさない角＝近い方のふちの側
  const nudge=(id,x,y)=>{mark();const ids=grp(id),n=S()?G:1;move(ids,ids.map(box),x*n,y*n,S());done();};
  const size=(id,s)=>{mark();for(const i of grp(id)){const r=box(i),k=pct(i)/100;zoom(i,r,k,S()?Math.round((k+s*.1)*10)/10:k+s*.02,...corner(r));}done();};
  // 文字だけ：ボタンの大きさは変えない
  const text=(id,s)=>{mark();const o=ent(id),r=box(id),f=clamp(Math.round(((o.f||1)+s*.1)*10)/10,.5,1.5);if(f===1)delete o.f;else o.f=f;LAY.any=true;laySolve(id);if(o.p)hold(id,r,...corner(r));done();};
  // 並びを替える：4〜5つのアイコンは、今の先頭から縦か横に並べ直す
  const turn=id=>{mark();const u=un(id);if(DMENU.I.includes(id)&&key[0]==='d'){const L=DMENU.I.filter(dmBox),R=L.map(dmBox),v=Math.abs(R[0].left-R[1].left)>Math.abs(R[0].top-R[1].top),n=L.length,w=R.reduce((a,r)=>a+(v?r.height:r.width)+8,-8),x=clamp(R[0].left,4,Math.max(4,innerWidth-4-(v?R[0].width:w))),y=clamp(R[0].top,4,Math.max(4,innerHeight-4-(v?w:R[0].height)));let a=0;for(let i=0;i<n;i++){const r=R[i];ent(L[i]).p=layPin(x+(v?0:a),y+(v?a:0),r.width,r.height);a+=(v?r.height:r.width)+8;}}
    else{const o=ent(id),r=box(id),f=corner(r),e=document.querySelector(u[4]);if(o.t)delete o.t;else o.t=getComputedStyle(e).flexDirection.startsWith('row')?'col':'row';LAY.any=true;laySolve(id);hold(id,r,...f);}done();};
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,s=LAY.sel;if(b.dataset.m){if(s)nudge(s,...b.dataset.m.split(',').map(Number));return;}if(b.dataset.z){if(s)size(s,+b.dataset.z);return;}if(b.dataset.f){if(s)text(s,+b.dataset.f);return;}
    if(a==='ok')return layEdit(false);if(a==='fold')return fold(!bar.classList.contains('min'));if(a==='turn')return s&&turn(s);
    if(a==='undo'){const t=LAY.undo.pop();if(t){const[d,o,x,y]=JSON.parse(t);if(d)LAY.D[key]=d;else delete LAY.D[key];PD.off=o;PD.fix={};ADJ.dx=x;ADJ.dy=y;adjPos();adjSave();LAY.any=true;pdApply();done();}}
    else if(a==='reset'||a==='one'){mark();for(const u of a==='one'?grp(s).map(un):layUnits()){delete D()[u[0]];delete PD.off[u[0]];delete PD.fix[u[0]];if(u[0]==='adjWin'){ADJ.dx=ADJ.dy=0;adjPos();adjSave();}}LAY.any=true;pdApply();done();}
    else{DMENU.set[a]=DMENU.set[a]?0:1;dmSave();ui();}});
  let P=null;el.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.button||P)return;const c=e.target.closest('.c'),h=e.target.closest('.h'),g=e.target.closest('.gp');if(!h&&!g)return;e.preventDefault();P={p:e.pointerId,x:e.clientX,y:e.clientY};if(g)P.bar=bar.getBoundingClientRect();
    else{P.id=LAY.sel=h.dataset.i;P.c=!!c;h.focus({preventScroll:true});ui();}try{el.setPointerCapture(e.pointerId);}catch(_){}});
  el.addEventListener('pointermove',e=>{e.stopPropagation();if(!P||e.pointerId!==P.p)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;if(P.bar){const r=P.bar;bar.style.transform='none';bar.style.left=clamp(r.left+dx,6,Math.max(6,innerWidth-6-r.width))+'px';bar.style.top=clamp(r.top+dy,6,Math.max(6,innerHeight-6-r.height))+'px';return;}
    if(!P.on){if(Math.hypot(dx,dy)<4)return;P.on=1;bar.classList.add('dim');mark();P.ids=P.c?[P.id]:grp(P.id);P.R=P.ids.map(box);P.k=pct(P.id)/100;P.f=corner(P.R[0]);}
    if(!P.c){move(P.ids,P.R,dx,dy,S());return;}
    const r=P.R[0],[fx,fy]=P.f,u=un(P.id),sn=v=>S()?Math.round(v/G)*G:Math.round(v),mw=fx?r.right-4:innerWidth-4-r.left,mh=fy?r.bottom-4:innerHeight-4-r.top,w=r.width+(fx?-dx:dx),h=r.height+(fy?-dy:dy);
    if(u[3]){const o=ent(P.id);o.w=clamp(sn(w),Math.min(120,r.width),mw);if(u[3]==='wh')o.h=clamp(sn(h),Math.min(100,r.height),mh);laySolve(P.id);hold(P.id,r,fx,fy);}
    else{// 引いた長さのうち、よく動いた向きに合わせる
      const byW=Math.abs(w-r.width)/r.width>Math.abs(h-r.height)/r.height,k=byW?clamp(sn(w),10,mw)/r.width:clamp(sn(h),10,mh)/r.height;zoom(P.id,r,P.k,P.k*Math.min(k,mw/r.width,mh/r.height),fx,fy);}ui();});
  for(const ev of['pointerup','pointercancel'])el.addEventListener(ev,e=>{e.stopPropagation();if(P&&e.pointerId===P.p){if(P.on)done();bar.classList.remove('dim');P=null;ui();}});
  for(const ev of['wheel','contextmenu','dblclick'])el.addEventListener(ev,e=>{e.stopPropagation();if(e.cancelable)e.preventDefault();},{passive:false});
  el.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],i=e.target.dataset.i;if(k&&i){LAY.sel=i;if(e.shiftKey)size(i,k[0]-k[1]);else nudge(i,...k);e.preventDefault();}else if(e.key==='Escape')layEdit(false);e.stopPropagation();});
  el.addEventListener('focusin',e=>{const i=e.target.dataset.i;if(i&&LAY.sel!==i){LAY.sel=i;ui();}});
  // 枠を、実物の場所に合わせ続ける。重なっている物は、枠が赤い点線になる
  const F={},tick=()=>{if(!LAY.ed||LAY.ed.el!==el)return;if(LAY.key()!==key){layEdit(false);return;}const L=U(),R=L.map(u=>layBox(layEl(u)));for(const id in F)if(!L.some(u=>u[0]===id)){F[id].remove();delete F[id];if(LAY.sel===id){LAY.sel=null;ui();}}
    const G2=LAY.sel?grp(LAY.sel):[];L.forEach((u,i)=>{const id=u[0],r=R[i];if(!r)return;let h=F[id];if(!h){h=F[id]=document.createElement('button');h.type='button';h.className='h';h.dataset.i=id;h.setAttribute('aria-label',u[2]);h.innerHTML='<span></span><i class="c"></i>';el.append(h);}
      const hit=R.some((o,j)=>j!==i&&o&&Math.min(o.right,r.right)-Math.max(o.left,r.left)>3&&Math.min(o.bottom,r.bottom)-Math.max(o.top,r.top)>3),[fx,fy]=corner(r),on=LAY.sel===id,s=`left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px;z-index:${on?1:0};--ox:${Math.round(clamp((fx?r.left:innerWidth-r.right)-1,-3,30))}px;--oy:${Math.round(clamp((fy?r.top:innerHeight-r.bottom)-1,-3,30))}px`;if(h._s!==s){h._s=s;h.style.cssText=s;}
      const c='h'+(hit?' hit':'')+(G2.includes(id)?' on':'')+(on?' me':'')+(fx?' cl':' cr')+(fy?' ct':' cb');if(h.className!==c)h.className=c;const x=id==='hudCards'&&!layEl(u).firstChild?u[2]:'';if(h.firstChild.textContent!==x)h.firstChild.textContent=x;});requestAnimationFrame(tick);};
  fold(true);/* はじめは小さく開く。大きさのボタンは畳んでも残る */ui();tick();q('ok').focus({preventScroll:true});}
{const _s=stopDrive;stopDrive=function(){layEdit(false);return _s.apply(this,arguments);};}
{const b=document.createElement('button');b.id='bDrvLay';b.textContent='▦ 画面の配置と大きさを変える';b.onclick=()=>layEdit(true);const k=document.getElementById('wkBox');if(k)k.after(b);else document.getElementById('topMenu').prepend(b);}
/* 「≡」を動かした先でも、一覧がそのそばの、画面の中に出るようにする */
document.getElementById('bMenu').addEventListener('click',()=>{const m=document.getElementById('topMenu');for(const p of['left','right'])m.style.removeProperty(p);if(m.style.display!=='flex')return;const r=document.getElementById('bMenu').getBoundingClientRect(),mv=LAY.has('bMenu')||LAY.has('top');
  if(mv){const w=m.getBoundingClientRect().width;m.style.setProperty('right','auto','important');m.style.setProperty('left','0px','important');delete PD.fix.topMenu;pdApply();const x=m.getBoundingClientRect().left;m.style.setProperty('left',Math.round(clamp(r.left+r.right<innerWidth?r.left:r.right-w,8,Math.max(8,innerWidth-8-w))-x)+'px','important');}
  if(r.top>innerHeight/2){delete PD.fix.topMenu;pdApply();m.style.top=Math.max(8,r.top-m.getBoundingClientRect().height-6)+'px';}});
{const st=document.createElement('style');st.textContent=`
#dmEd{position:fixed;inset:0;z-index:1000;background:rgba(196,196,196,.55);touch-action:none;user-select:none;-webkit-user-select:none;cursor:default}
#dmEd::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.22;background-image:linear-gradient(rgba(0,0,0,.42) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.42) 1px,transparent 1px),linear-gradient(rgba(0,0,0,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.2) 1px,transparent 1px);background-size:50px 50px,50px 50px,10px 10px,10px 10px}#dmEd.sn::before{opacity:1}
#dmEd .h{position:absolute;margin:0;padding:0;min-height:0!important;min-width:0!important;border:2px solid #1c1714;border-radius:6px;background:rgba(255,255,255,.1);box-shadow:0 0 0 1px rgba(255,255,255,.7);cursor:grab;touch-action:none;color:#1c1714;font-size:14px;font-weight:700}
#dmEd .h.hit{border-style:dashed;border-color:#e0401c}#dmEd .h.on{border:3px solid #ffb04a;background:rgba(255,176,74,.16)}#dmEd .h.on.hit{border-style:dashed;border-color:#e0401c}#dmEd .h:focus-visible{outline:3px solid #ffd24a}
/* 大きさを変える角の三角。画面の真ん中の側に出す（ふちに付いた物でもつかめるように）。小さい物でも場所をつかめるよう、選んだ物だけ外へはみ出させて大きくする */
#dmEd .c{position:absolute;width:20px;height:20px;background:#1c1714;box-shadow:none}#dmEd .cr .c{right:-2px;cursor:nwse-resize}#dmEd .cl .c{left:-2px;cursor:nesw-resize}#dmEd .cb .c{bottom:-2px}#dmEd .ct .c{top:-2px}
#dmEd .cr.cb .c{clip-path:polygon(100% 0,100% 100%,0 100%)}#dmEd .cr.ct .c{clip-path:polygon(0 0,100% 0,100% 100%);cursor:nesw-resize}#dmEd .cl.cb .c{clip-path:polygon(0 0,100% 100%,0 100%)}#dmEd .cl.ct .c{clip-path:polygon(0 0,100% 0,0 100%);cursor:nwse-resize}
#dmEd .h.me .c{width:44px;height:44px;clip-path:none!important;background:#ffb04a;border:3px solid #1c1714;border-radius:50%}#dmEd .me.cr .c{right:calc(-1*var(--ox))}#dmEd .me.cl .c{left:calc(-1*var(--ox))}#dmEd .me.cb .c{bottom:calc(-1*var(--oy))}#dmEd .me.ct .c{top:calc(-1*var(--oy))}
#dmEd .me .c::after{content:'';position:absolute;inset:9px;background:linear-gradient(#1c1714,#1c1714) center/3px 100% no-repeat,linear-gradient(#1c1714,#1c1714) top/11px 3px no-repeat,linear-gradient(#1c1714,#1c1714) bottom/11px 3px no-repeat;transform:rotate(-45deg)}#dmEd .me.cl.cb .c::after,#dmEd .me.cr.ct .c::after{transform:rotate(45deg)}
#dmBar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(372px,calc(100vw - 12px));max-height:calc(100vh - 12px);overflow:auto;padding:0 12px 12px;border-radius:8px;background:#1f1a16;border:1px solid rgba(255,220,170,.35);color:#f6e8cf;font-size:15px;display:grid;gap:8px;z-index:2}
#dmBar button:disabled{opacity:.4}#dmBar .gp{height:26px;margin:0 -12px;cursor:grab;touch-action:none;position:relative}#dmBar .gp::before{content:'';position:absolute;left:50%;top:11px;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:#e8a23a}
#dmBar .rw{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;align-items:center}#dmBar .sz{grid-template-columns:1fr 100px 1fr}#dmBar .sz b{text-align:center}#dmBar button{min-height:44px;min-width:0;width:auto;height:auto;padding:4px 6px;font-size:15px;line-height:1.2;margin:0;border-radius:6px}#dmBar button.on{background:var(--ac);color:#2a1a08}#dmBar .hd{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}#dmBar .hd button{padding:4px 12px;white-space:nowrap}#dmBar .nm{line-height:1.25}#dmBar.min>.rw{display:none}#dmBar.dim{opacity:.25}#dmBar .nm.w{color:#ffb090}
#dmBar [data-m]{font-size:18px}body.dmed #hudCards:empty{width:220px;height:36px}
@media (max-height:480px){#dmBar{width:min(560px,calc(100vw - 12px));grid-template-columns:1fr 1fr;padding-bottom:8px;gap:6px 8px}#dmBar .gp{height:18px}#dmBar .gp::before{top:7px}#dmBar .gp,#dmBar .hd{grid-column:1/3}}
.layrow{flex-direction:row!important;width:max-content!important;max-width:none!important;align-items:stretch}.laycol{flex-direction:column!important;width:max-content!important;height:max-content!important}body.bp #bpM.laycol button,body.bp #bpM.laycol .bps{flex:none!important}body.bp #bpR.layrow{height:auto!important}body.bp #bpR.layrow button{width:104px}body.bp #bpM{width:max-content}body.bp:not(.land) #bpM:not([data-lay]){width:auto}
body.bp #bpL:has([data-lay])>.pgrip{display:none}body.laypw #items{grid-template-columns:repeat(auto-fill,minmax(min(100%,124px),1fr))!important}
body.laypl.land.bp #adjWin:not(#x):not(.pfold){right:auto!important;left:calc(100% + 8px)}body.layer.bpt #bpE #bpQ,body.layer.bpt #bpE #bpSm{left:auto;right:calc(100% + 8px)}body.layel.bpt #bpE #bpQ,body.layel.bpt #bpE #bpSm{right:auto;left:calc(100% + 8px)}
`;document.head.appendChild(st);}
