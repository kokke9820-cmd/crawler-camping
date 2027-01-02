'use strict';
/* ==== 真ん中に置かない・大きさと場所を気軽に変える（作者の指示 2027-01-02「真ん中に置かない。ボタンとウィンドウのサイズと場所を気軽に変えられるようにして」） ====
   ・運転中と試験場では、札・お知らせ・順位・耐久の小窓を左右の端へ寄せ、真ん中は景色と車両のために空ける。「撃つ」は、どの運転でも右下の丸（js/cockpit.js の #ckFire）1つ
   ・「配置」のボタン：上のバーの「≡」の左（#layB）。試験場は「やめる」のそば（#layT）。押すと js/layout.js の配置の画面が開く
   ・運転中と試験場は、動かしたい物を0.55秒押し続けても開き、そのまま引ける。押し続けて使う物（SDP.no）は除く
   決まり：運転中に出す新しい物は、真ん中（画面の幅の中央の線）に重ねない。動かせるように DMENU.L か LAYU に足す */
const SDP={ms:550,no:new Set(['dpad','bJump','top','hudTop']),t:0,hold:null,skip:0};
LAYU.tst.push(['tsHp','#tsHp','耐久のボタン',''],['tsPan','#tsPan','耐久の小窓','wh'],['tsHeal','#tsHeal','全部直す',''],['tcPanel','#tcPanel','始める所','w'],['cbPanel','#cbPanel','狙う所','w'],['arEnd','#arEnd','やめる',''],['arN','#arN','残りの数',''],['arPs','#arPs','止める',''],['arSp','#arSp','速さ',''],['arLk','#arLk','見る相手',''],['layT','#layT','配置のボタン','']);
DMENU.L.diTree='開いた一覧';
{const _u=layUnits;layUnits=function(){return _u.apply(this,arguments).map(u=>u[0]==='diTree'&&!u[3]?[u[0],u[1],u[2],'wh']:u);};}
LAYN.layB='配置';
{const SV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h11v8H3zM17 3h4v4h-4zM3 14h4v7H3z"/><path d="M15.500 10l3 3.500h-2v2h2v-2l3.500 3-3.500 3v-2h-2v2h2L15.500 23l-3-3.500h2v-2h-2v2L9 16.500l3.500-3v2h2v-2h-2z"/></svg>';
 const mk=(id,c)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className=c;b.title='大きさと場所を変える';b.setAttribute('aria-label',b.title);b.innerHTML=SV;b.onclick=()=>layEdit(true);return b;};
 document.getElementById('bMenu').before(mk('layB',''));document.body.append(mk('layT','trb'));
 const st=document.createElement('style');st.textContent=`
#layB svg,#layT svg{display:block;width:24px;height:24px;margin:auto;fill:currentColor;pointer-events:none}#layB{padding:4px 9px}
body.ck:not(.ckd) #top #layB{display:block!important;order:3;padding:0 11px}body.ck:not(.ckd) #top #bMenu{order:4}
#layT{display:none;padding:0;min-width:48px;width:48px;left:calc(max(12px,env(safe-area-inset-left)) + 106px);top:max(12px,env(safe-area-inset-top))}body:is(.trr,.trd,.arf) #layT{display:block}body:has(.rcW.on,#arW.on) #layT{display:none}
body.dmed #diTree:not([hidden]){display:block!important}#diTree[data-lay]~.dln,body:has(#diTree[data-lay]) .dln{display:none!important}
#dmBar.min>.rw.sz{display:grid}
/* ---- 札とお知らせを左へ ---- */
body.ck #hudCards{left:calc(12px + env(safe-area-inset-left,0px));top:78px;transform:none;align-items:flex-start;max-width:min(360px,calc(100vw - 92px))}
body.ckd #hudCards{top:132px}body.ck.short #hudCards{left:calc(212px + env(safe-area-inset-left,0px));top:10px;max-width:calc(100vw - 480px)}
body.drv:not(.ck) #hudCards{align-items:flex-start}
@media (min-width:561px){body.drv:not(.ck):not(.short):not(.tst) :is(#hudTop,#hudCards){left:116px;transform:none}body.drv:not(.ck) #buildBadge{left:auto;right:12px;transform:none}
 #arN,#rcN{left:calc(max(12px,env(safe-area-inset-left)) + 164px)!important;transform:none!important}}
body.drv #toast{left:var(--tl,12px)!important;transform:none;text-align:left;max-width:min(420px,calc(100vw - var(--tl,12px) - 12px))}
body.drv #drvWait{left:12px!important;top:160px!important;right:auto!important;transform:none!important;width:max-content}body.drv.short #drvWait{left:264px!important;top:112px!important}
body.drv:not(.ck) #drvWait{top:232px!important}body.drv.short:not(.ck) #drvWait{top:200px!important}
/* スマホの「自由に作る画面」：右下はアイコンでいっぱいなので、撃つ丸はその内側の上 */
body.drv.short:not(.ck):not(.tst) #ckFire:not([hidden]){right:146px;bottom:126px}
@media (max-width:560px){body.drv:not(.short):not(.ck) #ckFire:not([hidden]){right:76px;bottom:300px}body.drv:not(.ck):not(.short) #hudCards{left:12px;transform:none}}
body.tst #hudCards{left:12px;top:220px;transform:none}body.trd.short #diWeap{right:232px}
body.trd.short #cbPanel.dpBox{left:176px;width:calc(50vw - 146px)}
@media (max-width:560px){body.ck:not(.ckd) #top #layB{position:absolute!important;right:0;top:54px}}
@media (max-width:760px){body:is(.trr,.arf) #layT{left:calc(max(12px,env(safe-area-inset-left)) + 104px);top:calc(max(12px,env(safe-area-inset-top)) + 62px)}body.arf #layT{top:calc(max(12px,env(safe-area-inset-top)) + 122px)}#arN{left:12px!important;transform:none!important}}
`;document.head.append(st);}
/* お知らせの左端と高さ：札があればその下（toastTop）、なければ左上の物の下か右 */
{const _t=toastTop;toastTop=function(){_t.apply(this,arguments);const t=document.getElementById('toast');if(!DRIVE.on){t.style.removeProperty('--tl');return;}const C=document.body.classList,b=i=>{const e=document.getElementById(i),r=e&&e.getClientRects().length?e.getBoundingClientRect():null;return r&&r.height>4?r:null;};let l=12,y=0;
  if(C.contains('tst')){const c=C.contains('trd')&&innerWidth>innerHeight&&b('cbPanel'),q=b('layT');if(c){l=C.contains('short')?264:c.left;y=c.bottom+8;}else if(q){l=q.right+8;y=q.top+4;if(innerWidth<=760&&!C.contains('trd')){l=12;y=q.bottom+8;}}}
  else{const k=b('hudCards'),h=C.contains('ck')?b('ckInfo'):b('hudTop'),r=k||h;if(r){l=r.left;y=r.bottom+8;if(C.contains('short')){if(!C.contains('ck'))l=Math.max(l,264);else if(!k){l=r.right+10;y=r.top;}}}}
  t.style.setProperty('--tl',Math.round(l)+'px');if(y)t.style.top=Math.round(y)+'px';};}
/* ---- 押し続けて、そのまま引く ---- */
{const off=()=>{clearTimeout(SDP.t);SDP.hold=null;};
 addEventListener('pointerdown',e=>{off();if(!e.isTrusted&&!SDP.test||e.button||!DRIVE.on||LAY.ed||!LAY.key()||!e.target.closest)return;const el=e.target;let u=null;for(const q of layUnits()){const b=layEl(q);if(b&&b.contains(el)&&!SDP.no.has(q[0]))u=q;}
   if(!u||el.closest('input,select,#camPop,#skyPop'))return;const h=SDP.hold={u,x:e.clientX,y:e.clientY,p:e.pointerId,k:e.pointerType};
   SDP.t=setTimeout(()=>{if(SDP.hold!==h||LAY.ed)return;SDP.hold=null;SDP.skip=1;layEdit(true);const b=LAY.ed&&LAY.ed.el.querySelector(`.h[data-i="${h.u[0]}"]`);if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:h.p,pointerType:h.k,isPrimary:true,clientX:h.x,clientY:h.y}));},SDP.ms);},true);
 addEventListener('pointermove',e=>{const h=SDP.hold;if(h&&e.pointerId===h.p&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>9)off();},true);
 for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{off();if(SDP.skip)setTimeout(()=>{SDP.skip=0;},80);},true);
 // 長く押して配置の画面を開いたときは、指を離しても、そのボタンの働きはしない
 addEventListener('click',e=>{if(SDP.skip){SDP.skip=0;e.stopImmediatePropagation();e.preventDefault();}},true);}
