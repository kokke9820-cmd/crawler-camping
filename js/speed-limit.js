'use strict';
/* ==== 最高速度を抑える縦のスライド（作者の指示 2026-12-28「移動コントローラーの横に縦スライドを追加し、その割合で最大速度を制限。徐行モードを消してこちらに」） ====
   ・#dpad の中、扇の左どなりに置く（作者の指示 2026-12-28「場所は左に」）＝コントローラーの場所・大きさと一緒に変わる。左に入らない所へ動かしたときは、右どなりへ移る
   ・上の端＝制限なし、下の端＝10%。つまみの数字は、その割合で出せる時速。動かしている間だけ、上に割合も出す（指で隠れない所）
   ・割合（SPL）と上限の計算（spCap）は js/game.js。端末に覚える（crawlerSpLim） */
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const el=document.createElement('div');el.id='spdL';el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-orientation','vertical');el.setAttribute('aria-label','最高速度を抑える');el.setAttribute('aria-valuemin','10');el.setAttribute('aria-valuemax','100');
  el.innerHTML='<i class="t"><i class="f"></i></i><b></b><span></span>';pad.append(el);const kn=el.querySelector('b'),fi=el.querySelector('.f'),pc=el.querySelector('span'),KH=30;
  let id=null,off=0,key='',t=0;const f=()=>(SPL-.1)/.9;
  function draw(){const h=el.clientHeight,v=spTop()*SPL,s=String(Math.max(1,Math.round(Math.max(SPLMIN,v)))),k=[h,SPL,s,id!=null].join();if(!h||k===key)return;key=k;const y=(1-f())*(h-KH);
    kn.style.transform=`translateY(${y.toFixed(1)}px)`;fi.style.height=(h-KH)*f()+'px';kn.textContent=s;pc.textContent=Math.round(SPL*100)+'%';
    el.classList.toggle('lim',SPL<1);el.classList.toggle('on',id!=null);el.setAttribute('aria-valuenow',Math.round(SPL*100));el.setAttribute('aria-valuetext',SPL<1?`${Math.round(SPL*100)}パーセント、時速${s}キロまで`:'制限なし');}
  const set=v=>{SPL=clamp(Math.round(v*20)/20,.1,1);draw();},save=()=>{try{localStorage.setItem('crawlerSpLim',String(SPL));}catch(e){}};
  const at=e=>{const r=el.getBoundingClientRect(),k=r.height/el.clientHeight||1;return[(e.clientY-r.top)/k,el.clientHeight-KH];};
  el.addEventListener('pointerdown',e=>{if(e.button||id!=null)return;e.preventDefault();e.stopPropagation();id=e.pointerId;try{el.setPointerCapture(id);}catch(x){}const[y,h]=at(e),c=(1-f())*h+KH/2;
    off=Math.abs(y-c)<=KH/2+6?y-c:0;/* つまみをつかんだときは、押しただけでは動かない */if(!off&&Math.abs(y-c)>.5)set(1-(y-KH/2)/h*.9);draw();});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const[y,h]=at(e);set(1-(y-off-KH/2)/h*.9);});
  const end=e=>{if(id==null||e&&e.pointerId!=null&&e.pointerId!==id)return;id=null;save();draw();};for(const n of['pointerup','pointercancel'])addEventListener(n,end,true);el.addEventListener('lostpointercapture',end);addEventListener('blur',()=>end());
  el.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();set(SPL+(e.deltaY<0?.05:-.05));save();},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
  const loop=n=>{requestAnimationFrame(loop);if(!DRIVE.on||CITYUI.open||n-t<250)return;t=n;const r=pad.getBoundingClientRect();if(!r.width)return;const w=el.getBoundingClientRect().width+4;el.classList.toggle('right',r.left<w&&r.right+w<innerWidth);draw();};
  afterLoad(()=>requestAnimationFrame(loop));
  const st=document.createElement('style');st.textContent=`
#spdL{position:absolute;right:calc(100% + 6px);top:0;width:46px;height:calc(232px*var(--fu));pointer-events:auto;touch-action:none;cursor:ns-resize;outline:0;border-radius:23px}
#spdL.right{right:auto;left:calc(100% + 6px)}
#spdL .t{position:absolute;left:50%;top:9px;bottom:9px;width:12px;margin-left:-6px;box-sizing:border-box;border:2px solid rgba(255,240,214,.85);border-radius:6px;background:rgba(24,14,8,.55);box-shadow:0 0 0 1px rgba(24,14,8,.5)}
#spdL .f{position:absolute;left:0;right:0;bottom:0;border-radius:4px;background:rgba(255,196,106,.55)}
#spdL b{position:absolute;left:1px;top:0;width:44px;height:30px;box-sizing:border-box;border:2px solid rgba(255,240,214,.9);border-radius:9px;background:rgba(40,28,20,.94);color:#fff1d6;font:800 16px/26px "Hiragino Sans","Noto Sans JP",-apple-system,sans-serif;text-align:center;pointer-events:none}
#spdL.lim b{background:#ffb04a;border-color:#fff1d6;color:#2a1a08}#spdL.on b{box-shadow:0 0 0 3px rgba(255,210,74,.6)}
#spdL span{position:absolute;left:50%;translate:-50% 0;top:-36px;height:30px;padding:0 8px;border-radius:8px;background:rgba(24,14,8,.85);color:#ffd99a;font:800 16px/30px "Hiragino Sans","Noto Sans JP",-apple-system,sans-serif;pointer-events:none;display:none}#spdL.on span{display:block}
#spdL:focus-visible{outline:3px solid #ffd24a}
/* 射撃の試験：上の小窓の下から */
body.cbt.land #spdL{top:32px;height:calc(232px*var(--fu) - 32px)}body.cbt.short #spdL{top:84px;height:calc(232px*var(--fu) - 84px)}
/* スマホ：コントローラーを少し右へ寄せて、左にスライドの場所を空ける */
body.drv.short #dpad{left:60px}@media (max-width:560px){body.drv:not(.short) #dpad{left:54px}body.drv:not(.short) #spdL:not(.right){right:calc(100% + 4px)}body.drv #bmMapBtn{padding:5px 6px!important}body.drv:not(.short) #gaugeFuel:not(.shut){left:auto;right:1px;bottom:43px;width:36px;height:34px}}
@media (max-width:385px){body.drv:not(.short) #dpad{left:48px}body.drv:not(.short) #spdL{width:40px}body.drv:not(.short) #spdL b{left:0;width:40px;font-size:15px}}`;document.head.appendChild(st);})();
