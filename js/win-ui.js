'use strict';
/* ==== 小窓の大きさと、バーだけに畳む仕組み（作者の指示 2026-12-22「設定から出てくるUIのサイズを縮小できるように。上部のバーをクリックやタップでバーのみに」） ====
   ・大きさ：「≡」のいちばん上で、小窓ぜんぶと移動リモコンの大きさを選ぶ。1つずつは「▣ 小窓を1つずつ変える」。端末に覚える（crawlerUiSize）
   ・畳む：小窓の上のバーを押すと、バーと名前だけになる。もう一度押すと開く。いつも出ている小窓だけ、畳んだことを覚える（crawlerUiFold）
   ・縮めるのは scale（見た目の倍率）。文字と並びはそのままなので、縮めても折り返しや切れ方は変わらない。画面の場所は getBoundingClientRect で測る
   データ（WK・WF・winK）は js/game.js の「浮いている小窓」の前にある。start.js より前に読む */
const WFKEEP=new Set(['side','lvbar','viewbar','hudTop','pal','adjWin']);
// 縮めるときに動かさない点。画面のふちに付いている小窓は、そのふち側。translate(-50%…) で置いてある小窓は 0 0
const WORG={side:'100% 0',lvbar:'0 0',viewbar:'0 0',confirm:'0 0',bkConf:'0 0',selp:'0 0',hudTop:'0 0',hudCam:'100% 100%',hudSky:'100% 100%',topMenu:'100% 0',funcp:'100% 0',perfBox:'0 0',sndBox:'50% 0',winMove:'50% 0',garageBox:'50% 50%',keypBox:'50% 50%',helpBox:'50% 50%',crewBox:'50% 50%',cbPickBox:'50% 50%'};
const WSCSS=document.head.appendChild(document.createElement('style'));
const wkSave=()=>{try{localStorage.setItem('crawlerUiSize',JSON.stringify(WK));}catch(e){}};let wfSave=()=>{try{localStorage.setItem('crawlerUiFold',JSON.stringify({on:[...WF.on].filter(i=>WFKEEP.has(i)),sh:WF.sh,l:UIL.on}));}catch(e){}};
function winScale(){const o=[];
  for(const id in WORG){const k=winK(id);if(k!==1)o.push(`#${id}{scale:${k};transform-origin:${WORG[id]};--wk:${k}}`);}
  // 真ん中に出る画面は、縮めても画面の幅をいっぱいに使う（中身がたくさん見える）
  for(const[id,W,H]of[['garageBox',940,760],['keypBox',520],['helpBox',520],['crewBox',520],['cbPickBox',520]]){const k=winK(id);if(k!==1)o.push(`#${id}:not(.pfold){flex:none;width:min(${W}px,calc((100vw - 24px)/${k}))${H?`;height:min(${H}px,calc((100vh - 40px)/${k}))`:''}}`);}
  {const k=winK('hudCam');if(k!==1)o.push('body.tst #hudCam,body.tst #hudSky{transform-origin:100% 0}');}
  {const k=winK('sndBox');o.push(`#sndBox{max-height:calc((100vh - 66px)/${k});overflow-y:auto}`);}
  {const k=winK('topMenu');o.push(`#topMenu{max-width:calc((100vw - 16px)/${k});max-height:calc((100vh - 76px)/${k})!important;overflow-y:auto}body.short #topMenu{max-height:calc((100vh - 56px)/${k})!important}`);}
  for(const id of['lvbar','viewbar']){const k=winK(id);if(k!==1)o.push(`body:not(.land) #${id}{max-height:calc(var(--bh,100vh)/${k})}body.short #${id}{max-height:calc((100vh - 58px)/${k})}`);}
  {const k=winK('side');if(k!==1)o.push(`#side{max-height:calc((100% - 190px)/${k})}body.land.palon #side{max-height:calc((100% - 80px)/${k})}`);}
  {const k=winK('hudTop');o.push(`#hudTop{width:max-content;max-width:calc((100vw - 16px)/${k})}`);if(k!==1)o.push(`@media(max-width:560px){body.drv #hudTop{width:calc((100vw - 16px)/${k})}}`);}
  // 部品のメニュー：横長は右のふちに沿って上から下まで、縦長は下のふちに沿って左から右まで。縮めた分だけ、部品がたくさん見える
  {const k=winK('pal');UIL.k=winK1('pal');/* 棚の幅は小窓の大きさだけで決まる */if(k!==1)o.push(`#pal{--wk:${k};scale:${k};transform-origin:0 100%;right:auto;width:calc((100vw - 16px)/${k})}body.land #pal{transform-origin:100% 0;right:8px;width:calc(var(--pw)/${k});height:calc((100vh - 74px)/${k});bottom:auto}body.land #pal.collapsed{width:88px;height:auto;max-height:calc((100vh - 76px)/${k})}body.land #adjWin.out{width:min(400px,calc((100vw - var(--pw) - 204px)/${k}))}`);}
  WSCSS.textContent=o.join('\n');
  {const d=document.getElementById('dpad');if(d){d.style.scale=WK.pad===1?'':WK.pad;d.style.transformOrigin='0 100%';}}}
// 変えたあとに、場所を合わせ直す
function winSized(){winTouched();WF.sh={};winFoldTidy.s='';wkSave();winScale();resize();adjPos();if(typeof buildPalette==='function')buildPalette();placeViewBar();pdApply();winFitAll();winSizeUi();}
function winSetAll(k){WK.all=k;WK.id={};winSized();}
function winSetOne(id,k){if(id==='adjWin')id='pal';if(k===WK.all)delete WK.id[id];else WK.id[id]=k;winSized();}
/* ---- バーだけに畳む ---- */
const winBar=el=>el.id==='adjWin'?el.querySelector('.ah'):el.querySelector(':scope>.pgrip');
// 畳んだバーを、開いていたときのバーの場所（r0）に置く（メニューと、その中の「⚙ 調整」は、画面のふちに付いたまま）
function winPin(el,r0){const id=el.id,b=winBar(el);if(id==='pal'||id==='adjWin'||!b)return;
  if(!r0){el.classList.remove('pfold');r0=b.getBoundingClientRect();el.classList.add('pfold');}
  const r=b.getBoundingClientRect();if(!r.width||!r0.width)return;
  // 真ん中に出る画面（車庫など）のバーは、上のバーと運転のカードに重ならない高さまで下げる
  let y=r0.top;if(/^(garage|keyp|help|crew|cbPick)Box$/.test(id))for(const i of['top','hudTop']){const e=document.getElementById(i),q=e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'?e.getBoundingClientRect():null;if(q&&y<q.bottom+8)y=q.bottom+8;}
  const h=WF.sh[id]||[0,0];WF.sh[id]=[Math.round(h[0]+(r0.left+r0.right-r.left-r.right)/2),Math.round(h[1]+y-r.top)];pdApply();}
function winFold(id,on){const el=document.getElementById(id);if(!el)return;if(on==null)on=!WF.on.has(id);if(on===WF.on.has(id)&&el.classList.contains('pfold')===on)return;winTouched();
  const b=winBar(el),r0=b&&b.getBoundingClientRect();delete WF.sh[id];delete PD.fix[id];if(on)WF.on.add(id);else WF.on.delete(id);el.classList.toggle('pfold',on);
  if(b)b.setAttribute('aria-expanded',String(!on));pdApply();
  if(on)winPin(el,r0);
  if(id==='lvbar')placeViewBar();if(id==='pal'||id==='adjWin')dispatchEvent(new Event('resize'));wfSave();winFitAll();if(winMoveOpen())winMoveUi();}
// 上のバーを押した：畳む・開く。2回続けて押したら、元の場所に戻す（畳み方は元のまま）
// 指で押すと、離したあとに「クリック」が届く。畳む・開くで下に別のボタンが来ていると、それまで押されるので、このクリックは捨てる（WEAT）
let WEAT=null;let WTAP={id:null,t:0,x:0,y:0};
function winTap(id,e){WTAP={id,t:e.timeStamp,x:e.clientX,y:e.clientY};WEAT={t:e.timeStamp,x:e.clientX,y:e.clientY};winFold(id);if(window.sndUi)window.sndUi('tap');}
// 2回目は、畳んだ小窓がずれて指の下にバーがなくても分かるように、押した場所と時間で見る
{addEventListener('pointerdown',e=>{const w=WTAP;WEAT=null;if(!w.id||e.timeStamp-w.t>380||Math.hypot(e.clientX-w.x,e.clientY-w.y)>24)return;e.preventDefault();e.stopImmediatePropagation();WTAP={id:null,t:0,x:0,y:0};WEAT={t:e.timeStamp,x:e.clientX,y:e.clientY};winFold(w.id);winHome(w.id);},true);
  addEventListener('click',e=>{const w=WEAT;if(!w||!e.detail)return;WEAT=null;if(e.timeStamp-w.t<1200&&Math.hypot(e.clientX-w.x,e.clientY-w.y)<30){e.preventDefault();e.stopImmediatePropagation();}},true);}
const winMoveOpen=()=>{const w=document.getElementById('winMove');return!!w&&w.style.display!=='none';};
// 開いたときだけ出る小窓は、閉じたら畳みを解く（次に開いたとき、バーだけで出てこないように）
function winFoldTidy(){for(const id of[...WF.on]){const el=document.getElementById(id);if(!el){if(!WFKEEP.has(id)){WF.on.delete(id);delete WF.sh[id];}continue;}
    if(!WFKEEP.has(id)&&!el.offsetParent&&!el.getClientRects().length){WF.on.delete(id);delete WF.sh[id];el.classList.remove('pfold');pdApply();}
    else{if(!el.classList.contains('pfold'))el.classList.add('pfold');if(!WF.sh[id]&&el.getClientRects().length)winPin(el);}}
  // 階と視点の小窓は、出る・隠れる・大きさが変わるたびに並べ直す（隠れている間に並べると、場所が0になって上のバーに重なる）
  const l=document.getElementById('lvbar'),v=document.getElementById('viewbar');if(l&&v&&(!l.offsetHeight||!v.offsetHeight))winFoldTidy.s='';if(l&&v&&l.offsetHeight&&v.offsetHeight&&!v.classList.contains('pfold')){const s=[l.offsetHeight,l.offsetTop,l.offsetWidth,innerWidth,innerHeight].join();if(s!==winFoldTidy.s){placeViewBar();winFoldTidy.s=s;}}}
// 全部元に戻す（横長と縦長の両方の記憶）。戻す前の姿を取っておき、もう一度押すと戻せる
const WRK=['crawlerPanelOff','crawlerPanelOffL','crawlerAdjWin','crawlerAdjWinL','crawlerUiSize','crawlerUiFold'];let WUNDO=null;
function winUndoReset(){const u=WUNDO;if(!u)return;WUNDO=null;winResetLbl();for(const k of WRK)if(u[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,u[k]);const g=(k,d)=>JSON.parse(u[k]||'null')||d,L=UIL.on?'L':'';
  Object.assign(WK,{all:1,pad:1,id:{},bk:1,bt:1},g('crawlerUiSize',{}));PD.off=g('crawlerPanelOff'+L,{});PD.fix={};Object.assign(ADJ,{dx:0,dy:0},g('crawlerAdjWin'+L,{}));const f=g('crawlerUiFold',{});WF.sh=f.l===UIL.on&&f.sh||{};for(const i of f.on||[])WF.on.add(i);winSized();dispatchEvent(new Event('resize'));}
// 取り消せるのは、戻した直後だけ。そのあと小窓を動かす・畳む・大きさを変えると、ボタンは「元に戻す」へ戻る
let WRB=false;const winResetLbl=()=>{const b=document.getElementById('bWinReset');if(b)b.textContent=WUNDO?'↩ 小窓を戻したのを取り消す':'▣ 小窓の大きさ・場所・畳みを全部元に戻す';};
const winTouched=()=>{if(WUNDO&&!WRB){WUNDO=null;winResetLbl();}};
{const _p=pdSave,_a=adjSave;pdSave=function(){winTouched();return _p.apply(this,arguments);};adjSave=function(){winTouched();return _a.apply(this,arguments);};}
function winResetAll(){WRB=true;try{winReset0();}finally{WRB=false;}winResetLbl();}
function winReset0(){WUNDO={};for(const k of WRK)WUNDO[k]=localStorage.getItem(k);for(const k of WRK)if(!/AdjWin/.test(k))localStorage.removeItem(k);for(const k of['crawlerAdjWin','crawlerAdjWinL']){try{const o=JSON.parse(localStorage.getItem(k)||'null');if(o){o.dx=o.dy=0;localStorage.setItem(k,JSON.stringify(o));}}catch(e){}}
  for(const id of[...WF.on]){const el=document.getElementById(id);if(el)el.classList.remove('pfold');}WF.on.clear();WF.sh={};wfSave();ADJ.dx=ADJ.dy=0;adjSave();pdReset();WK.all=1;WK.pad=1;WK.id={};delete WK.bk;delete WK.bt;winSized();dispatchEvent(new Event('resize'));}
addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('#hudTop,#hudCam,#hudSky,#lvbar,#viewbar,#funcp,#side,#perfBox');if(!el||el.classList.contains('wtop'))return;document.querySelectorAll('.wtop').forEach(x=>x.classList.remove('wtop'));el.classList.add('wtop');},true);
/* ---- 小窓の中身が作り直されても、バーが消えないようにする ---- */
{const _g=pdGrip,seen=new WeakSet();pdGrip=function(el){_g(el);if(!el.id||seen.has(el)||!el.querySelector(':scope>.pgrip'))return;seen.add(el);new MutationObserver(()=>{if(!el.querySelector(':scope>.pgrip'))_g(el);}).observe(el,{childList:true});};}
/* ---- 「≡」のいちばん上：大きさを選ぶ ---- */
const wkBtns=(kind,cur)=>WKV.map(v=>`<button data-${kind}="${v}" class="${Math.abs(cur-v)<.001?'on':''}" aria-pressed="${Math.abs(cur-v)<.001}">${v===1?'標準':Math.round(v*100)+'%'}</button>`).join('');
function winSizeUi(){const b=document.getElementById('wkBox');if(b)b.innerHTML=`<div class="wkl">小窓の大きさ</div><div class="wkr">${wkBtns('wka',Object.keys(WK.id).length?0:WK.all)}</div><div class="wkl">移動リモコンの大きさ</div><div class="wkr">${wkBtns('wkp',WK.pad)}</div><div class="wkn">小さくすると文字とボタンも小さくなります。指で押すなら80%までがおすすめです。</div>`;if(winMoveOpen())winMoveUi();}
{const m=document.getElementById('topMenu'),b=document.createElement('div');b.id='wkBox';m.prepend(b);
  b.addEventListener('click',e=>{e.stopPropagation();const q=e.target.closest('button');if(!q)return;if(q.dataset.wka)winSetAll(+q.dataset.wka);else{WK.pad=+q.dataset.wkp;winSized();}
    const f=b.querySelector(q.dataset.wka?`[data-wka="${q.dataset.wka}"]`:`[data-wkp="${q.dataset.wkp}"]`);if(f)f.focus({preventScroll:true});});}
/* ---- 「▣ 小窓を1つずつ変える」の小窓に、大きさと畳むボタンを足す（バーを押せなくても同じことができる） ---- */
{const _m=winMoveUi;winMoveUi=function(show){const r=_m.apply(this,arguments),w=document.getElementById('winMove');if(show===false||!w||!WMV)return r;
    const f=WF.on.has(WMV),d=document.createElement('div');d.innerHTML=`<div class="wkl">大きさ</div><div class="wkr">${wkBtns('wk1',winK(WMV))}</div>${WMV==='hudCam'||WMV==='hudSky'?'':`<button data-wf style="width:100%;margin-top:6px">${f?'▾ 開く':'▴ バーだけに畳む'}</button>`}<div class="wkl" style="margin-top:8px">場所</div>`;
    w.querySelector('[data-wd]').parentElement.before(d);
    d.querySelectorAll('[data-wk1]').forEach(b=>b.onclick=()=>winSetOne(WMV,+b.dataset.wk1));{const q=d.querySelector('[data-wf]');if(q)q.onclick=()=>winFold(WMV);}if(w.dataset.for!==WMV){w.dataset.for=WMV;winAside(w,document.getElementById(WMV));}return r;};}
// 設定の小窓は、選んだ小窓を隠さない所へよける（自分で動かしてあるときは、そのまま）
function winAside(w,t){if(!t||t===w||PD.off.winMove)return;const s=w.style;s.marginLeft='0';s.left='0px';s.top='0px';delete PD.fix.winMove;pdApply();const a=w.getBoundingClientRect(),r=t.getBoundingClientRect(),W=a.width,H=Math.min(a.height,innerHeight-70),b=UIL.short?50:66;let B=null;
  for(const[x,y]of[[(innerWidth-W)/2,b+14],[(innerWidth-W)/2,r.bottom+10],[(innerWidth-W)/2,innerHeight-H-8],[(innerWidth-W)/2,r.top-H-10],[r.right+10,b+14],[r.left-W-10,b+14]]){const X=clamp(x,8,Math.max(8,innerWidth-W-8)),Y=clamp(y,b,Math.max(b,innerHeight-H-8)),o=Math.max(0,Math.min(X+W,r.right)-Math.max(X,r.left))*Math.max(0,Math.min(Y+H,r.bottom)-Math.max(Y,r.top));if(!B||o<B[2]-1)B=[X,Y,o];}
  s.left=Math.round(B[0]-a.left)+'px';s.top=Math.round(B[1]-a.top)+'px';}
{const st=document.createElement('style');st.textContent=`
.pgrip{left:0;right:0;width:auto;margin:0;height:16px;max-width:200px;margin:0 auto;cursor:pointer}
.pgrip::before{left:50%;right:auto;width:44px;margin-left:-22px;top:5px}
.panel>.pgrip:not(.x)::after,#funcp>.pgrip::after,#perfBox>.pgrip::after{content:'';position:absolute;left:calc(50% + 27px);top:4px;border:4px solid transparent;border-top:0;border-bottom:5px solid #e8a040}
#lvbar:not(.pfold),#viewbar:not(.pfold){padding-top:14px!important}#hudTop,#lvbar,#viewbar{z-index:6}#funcp{z-index:7!important}
.pfold{width:auto!important;min-width:0!important;height:auto!important;min-height:0!important;max-height:none!important;padding:0!important;overflow:visible!important;grid-template-columns:auto!important;grid-template-rows:auto!important;gap:0!important}
.pfold>*:not(.pgrip):not(#adjWin){display:none!important}
#hudTop.pfold>#bCity.on{display:block!important;position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);white-space:nowrap;min-height:calc(42px/var(--wk,1));padding:4px 14px}
.pfold>.pgrip{position:static;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:calc(36px/var(--wk,1));min-width:calc(92px/var(--wk,1));max-width:none;margin:0;padding:0 calc(14px/var(--wk,1));grid-area:auto}
.pfold>.pgrip::before{position:static;width:44px;margin:0;flex:none}
.panel.pfold>.pgrip:not(.x)::after,.pfold>.pgrip.pgrip::after{content:attr(data-n) ' ▾';position:static;border:0;font-size:calc(13px/var(--wk,1));line-height:1.1;font-weight:600;color:var(--tx);white-space:nowrap}
#adjWin.pfold{width:auto!important}#adjWin.pfold>.ah{display:flex!important;border-bottom:0}#adjWin .ah{cursor:pointer}#adjWin .ag{transition:transform .15s}
.modal:has(>.pfold),#crewp:has(>.pfold),#help:has(>.pfold){background:none!important;pointer-events:none}.modal>.pfold,#crewp>.pfold,#help>.pfold{pointer-events:auto}
#hudTop:not(.pfold){padding-top:18px!important}
#topMenu button{white-space:normal;text-align:left;flex-shrink:0}#wkBox{flex-shrink:0}
.wkl{font-size:12px;color:var(--dim);padding:2px 4px 4px}.wkr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:6px}#topMenu .wkr button,#winMove .wkr button{text-align:center;padding:6px 2px;font-size:14px;min-width:0}
@media (pointer:coarse){.pfold>.pgrip{height:calc(42px/var(--wk,1))}.pgrip{height:calc(18px/var(--wk,1))}}
.wkn{font-size:12px;color:var(--dim);line-height:1.5;padding:0 4px 6px}
/* 幅の狭い画面では、上のバーを横に送っても「≡」がいつも右端に見える */
#top #bMenu{position:sticky;right:-2px;z-index:2;flex:none;background:#3a332b;box-shadow:-10px 0 8px 2px #1c1916,8px 0 0 0 #1c1916}
/* 知らせは小窓より手前に。最後に触った小窓は、ほかの小窓より手前に */
#toast{z-index:950;background:rgba(20,18,16,.97)}.wtop{z-index:8!important}
@media (max-width:560px){#garageBox .ghd>.gtabs{order:3;flex:1 0 100%}#garageBox .ghd>#gClose{margin-left:auto}}`;document.head.appendChild(st);}
{let o=null;try{o=JSON.parse(localStorage.getItem('crawlerUiFold')||'null');}catch(e){}if(o&&Array.isArray(o.on)){for(const i of o.on)if(WFKEEP.has(i))WF.on.add(i);if(o.l===UIL.on&&o.sh)WF.sh=o.sh;}}
{let was=UIL.on;addEventListener('resize',()=>{if(was!==UIL.on){was=UIL.on;WF.sh={};pdApply();}});}// 横長と縦長が入れ替わったら、畳んだバーは元の置き場所へ
winScale();resize();winSizeUi();
afterLoad(()=>{pdScan();adjPos();winFoldTidy();pdApply();buildPalette();placeViewBar();setInterval(winFoldTidy,250);});
