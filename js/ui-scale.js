'use strict';
/* ==== 組み立て画面（車両・家）の、ボタンの大きさと文字の大きさ（作者の指示 2026-12-29「ウィンドウの大きさだけでなくUIのサイズと文字の縮小ができるように」） ====
   ・全部いっぺんに変える：「≡」のいちばん上。ボタン（WK.bk）と文字（WK.bt）を別々に選ぶ。1つずつは「画面の配置と大きさを変える」（js/layout.js の o.k と o.f）
   ・ボタンの大きさ：棚と小窓は、枠の大きさはそのままで、中身だけが小さくなる＝たくさん見える。ほかのボタンは形のまま小さくなる
   ・文字の大きさ：ボタンの大きさは変えずに、字だけを変える。字の大きさの決まり（font-size の px）に、倍率 --ft を掛ける。使う人だけに掛け、標準のままなら何も書きかえない
   データは WK（js/game.js）。端末に覚える（crawlerUiSize） */
const UIS={V:[1,.9,.8,.7,.6],R:'#pal,#adjWin,#bpS,#bpE,#bpL,#bpR,#bpFw,#bpAw,#plW,#vpW,#top,#lvbar,#viewbar,#side,#selp,#confirm',on:false,done:new WeakSet(),css:document.head.appendChild(document.createElement('style')),tx:document.head.appendChild(document.createElement('style')),
  t:()=>document.body.classList.contains('bpt')?+WK.bt||1:1};
{
  // 字の大きさに倍率を掛ける。--ft のない所では1倍のまま
  const conv=L=>{for(const r of L){if(r.cssRules&&r.cssRules.length)conv(r.cssRules);const s=r.style;if(!s)continue;const v=s.fontSize;if(v&&v.includes('px')&&!v.includes('--ft'))s.setProperty('font-size',`max((${v})*var(--ft,1),var(--fmn,0px))`,s.getPropertyPriority('font-size'));}};
  const all=()=>{for(const s of document.styleSheets){if(UIS.done.has(s))continue;try{conv(s.cssRules);UIS.done.add(s);}catch(e){}}};
  UIS.text=()=>{const d=Object.entries(LAY.D).some(([k,o])=>k.startsWith('bld')&&Object.values(o).some(q=>q.f)),t=+WK.bt||1;
    if(!UIS.on&&(d||t!==1)){UIS.on=true;all();new MutationObserver(all).observe(document.head,{childList:true,subtree:true,characterData:true});
      const o=[`:where(${UIS.R}){font-size:calc(16px*var(--ft,1))}`];for(let n=9;n<=24;n++)for(const q of['',' '])o.push(`:is(${UIS.R}) [style*="font-size:${q}${n}px"]{font-size:max(${n}px*var(--ft,1),var(--fmn,0px))!important}`);
      const s=document.createElement('style');s.textContent=o.join('\n');UIS.tx.before(s);}
    /* --fmn：どんなに縮めても、画面の上で7より小さい字にはしない（読めなくなるため） */const c=!UIS.on?'':`body.bpt :is(${UIS.R}){--ft:${t};--fmn:${(7/winK('bpL')).toFixed(2)}px}`;if(UIS.tx.textContent!==c)UIS.tx.textContent=c;};
  UIS.refit=()=>setTimeout(()=>{if(FITT.again)for(const e of document.querySelectorAll(UIS.R))FITT.again(e);},30);
  // 縮めた小窓が、画面のふちと、となりの物に合うように
  UIS.box=()=>{const b=+WK.bk||1,o=[],B='body.bpt',S=winK('bpS'),L=winK('bpL'),P=winK('pal'),E=winK('bpE'),W=winK('plW');
    if(b!==1)o.push(`${B} #top:not(#x){scale:${b};transform-origin:0 0;right:auto;width:calc((100vw - 16px)/${b})}`,`body.land.bp #adjWin:not(#x):not(.pfold){width:min(${Math.round(348/b)}px,calc((100vw - var(--pw) - 100px)/${P}));max-height:calc((100vh - 288px)/${P})}`,`#plW:not(.fold){width:${Math.round(176/b)}px}`);
    if(S!==1)o.push(`@media(min-width:561px){body.bpt:not(.short) #bpE:not(#x):not(#y){top:${Math.round(64+140*S)}px}}`,`#plW{left:${Math.round(16+64*S)}px}`);
    if(W!==1)o.push('body.short #plW:not(.fold){transform-origin:100% 0!important}');
    if(E!==1)o.push(`@media(max-width:560px){${B}:not(.land) #bpE:not(#x){transform-origin:100% 0}}body.short #bpE{transform-origin:100% 0!important}`);
    if(P!==1)o.push(`body.bp:not(.land) #pal:not(#x){right:auto;width:calc(100vw/${P});height:calc(var(--sz)/${P})}`);
    if(L!==1)o.push(`body.bp:not(.land) #bpL:not(#x){right:auto;width:calc(100vw/${L})}body.bp:not(.land) #bpR:not(#x){bottom:calc(var(--lo) + ${Math.round(65*L)}px)}`);
    const c=o.join('\n');if(UIS.css.textContent!==c)UIS.css.textContent=c;};
  {const _w=winScale;winScale=function(){UIS.text();UIS.box();return _w.apply(this,arguments);};}
  for(const f of[()=>{const _r=winReset0;winReset0=function(){const r=_r.apply(this,arguments);UIS.refit();return r;};},()=>{const _u=winUndoReset;winUndoReset=function(){const r=_u.apply(this,arguments);UIS.refit();return r;};}])f();
  // 組み立て画面に入った・出たときに、掛け直す（運転中や街の小窓には掛けない）
  let was=null;new MutationObserver(()=>{const v=document.body.classList.contains('bpt');if(v===was)return;was=v;if((+WK.bk||1)===1)return;winScale();resize();adjPos();if(typeof buildPalette==='function')buildPalette();placeViewBar();pdApply();}).observe(document.body,{attributes:true,attributeFilter:['class']});
  /* ---- 「≡」のいちばん上 ---- */
  const d=document.createElement('div'),row=(k,n)=>`<div class="wkl">${n}</div><div class="wkr uis">${UIS.V.map(v=>{const on=Math.abs((+WK[k]||1)-v)<.001;return`<button data-uis="${k}" data-v="${v}" class="${on?'on':''}" aria-pressed="${on}">${v===1?'標準':Math.round(v*100)+'%'}</button>`;}).join('')}</div>`;
  d.id='uisBox';document.getElementById('topMenu').prepend(d);
  const ui=()=>{d.innerHTML=row('bk','ボタンの大きさ（車両と家を作る画面）')+row('bt','文字の大きさ（車両と家を作る画面）')+'<div class="wkn">棚と小窓は、枠の大きさはそのままで、中のボタンだけが小さくなります。1つずつ変えるときは「画面の配置と大きさを変える」で。</div>';};
  {const _u=winSizeUi;winSizeUi=function(){ui();return _u.apply(this,arguments);};}
  d.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const k=b.dataset.uis,v=+b.dataset.v;if(v===1)delete WK[k];else WK[k]=v;winSized();UIS.refit();const f=d.querySelector(`[data-uis="${k}"][data-v="${v}"]`);if(f)f.focus({preventScroll:true});});
  const st=document.createElement('style');st.textContent=`#uisBox{display:none;flex-shrink:0}body.bpt #uisBox{display:block}#topMenu .wkr.uis{grid-template-columns:repeat(5,1fr)}`;document.head.append(st);
  ui();winScale();
}
