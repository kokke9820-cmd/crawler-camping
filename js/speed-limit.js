'use strict';
/* ==== 最高速度を抑えるスライド（作者の指示 2026-12-28「徐行モードを消してこちらに」） ====
   ・運転席の盤（js/cockpit.js）の、速度計の上に弧の形で置く（作者の指示 2027-01-02「速度制限のバーを速度メーターの上に︵の形で」）
   ・右の端＝制限なし、左の端＝10%。赤いつまみの数字は、その割合で出せる時速。動かしている間だけ、上に割合も出す（指で隠れない所）
   ・押せるのは弧から速度計の上半分まで。指の向きだけを見るので、弧から少し外れていても動かせる
   ・割合（SPL）と上限の計算（spCap）は js/game.js。端末に覚える（crawlerSpLim） */
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const el=document.createElement('div');el.id='spdL';el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label','最高速度を抑える');el.setAttribute('aria-valuemin','10');el.setAttribute('aria-valuemax','100');
  // 盤の目盛りで描く（箱は幅210・高さ106、弧の中心は (105,106)、半径78）
  const A=58*Math.PI/180,R=78,at=(a,r)=>[105+Math.sin(a)*(r||R),106-Math.cos(a)*(r||R)];
  el.innerHTML=`<svg viewBox="0 0 210 106" aria-hidden="true"><defs><radialGradient id="slK" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#d9694a"/><stop offset=".55" stop-color="#a83a20"/><stop offset="1" stop-color="#5a1a0d"/></radialGradient></defs><path class="f" fill="none" stroke="#ffb34f" stroke-width="7" stroke-linecap="round"/><g class="k"><circle r="20" cy="2" fill="#000" opacity=".45"/><circle r="19.5" fill="#1d120c"/><circle r="18" fill="url(#slK)"/><path d="M-12 -11A16.5 16.5 0 0 1 12 -11" fill="none" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/><text text-anchor="middle"></text></g></svg><span></span>`;pad.append(el);
  const kn=el.querySelector('.k'),fi=el.querySelector('.f'),tx=el.querySelector('text'),pc=el.querySelector('span');
  let id=null,off=0,key='',t=0;const ang=()=>((SPL-.1)/.9*2-1)*A;
  function draw(){const w=el.clientWidth,v=spTop()*SPL,s=String(Math.max(1,Math.round(Math.max(SPLMIN,v)))),k=[w,SPL,s,id!=null].join();if(!w||k===key)return;key=k;const a=ang(),p=at(a),q=at(-A),u=w/210,f=Math.max(s.length>2?15:18,12.5/u);
    kn.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);fi.setAttribute('d',a>-A+.02?`M${q}A${R} ${R} 0 0 1 ${p}`:'');tx.textContent=s;tx.style.fontSize=f+'px';tx.setAttribute('y',f*.36);pc.textContent=Math.round(SPL*100)+'%';
    el.classList.toggle('lim',SPL<1);el.classList.toggle('on',id!=null);el.setAttribute('aria-valuenow',Math.round(SPL*100));el.setAttribute('aria-valuetext',SPL<1?`${Math.round(SPL*100)}パーセント、時速${s}キロまで`:'制限なし');}
  const set=v=>{SPL=clamp(Math.round(v*20)/20,.1,1);draw();},save=()=>{try{localStorage.setItem('crawlerSpLim',String(SPL));}catch(e){}};
  const pa=e=>{const r=el.getBoundingClientRect(),k=210/r.width;return Math.atan2((e.clientX-r.left)*k-105,106-(e.clientY-r.top)*k);},to=a=>set(.1+(clamp(a,-A,A)/A+1)/2*.9);
  el.addEventListener('pointerdown',e=>{if(e.button||id!=null)return;e.preventDefault();e.stopPropagation();id=e.pointerId;try{el.setPointerCapture(id);}catch(x){}const a=pa(e),c=ang();
    off=Math.abs(a-c)<=.34?a-c:0;/* つまみをつかんだときは、押しただけでは動かない */if(!off&&a!==c)to(a);draw();});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let a=pa(e)-off;/* 下へはみ出したときは、いた側の端 */to(a);});
  const end=e=>{if(id==null||e&&e.pointerId!=null&&e.pointerId!==id)return;id=null;save();draw();};for(const n of['pointerup','pointercancel'])addEventListener(n,end,true);el.addEventListener('lostpointercapture',end);addEventListener('blur',()=>end());
  el.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();set(SPL+(e.deltaY<0?.05:-.05));save();},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
  const loop=n=>{requestAnimationFrame(loop);if(!DRIVE.on||CITYUI.open||n-t<250)return;t=n;draw();};
  afterLoad(()=>requestAnimationFrame(loop));
  const st=document.createElement('style');st.textContent=`
#spdL{position:absolute;left:calc(85px*var(--fu));top:0;width:calc(210px*var(--fu));height:calc(106px*var(--fu));border-radius:calc(105px*var(--fu)) calc(105px*var(--fu)) 0 0;pointer-events:auto;touch-action:none;cursor:ew-resize;outline:0}
#dpad.shut #spdL{display:none}
#spdL svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}#spdL text{font-family:"Hiragino Sans","Noto Sans JP",-apple-system,sans-serif;font-weight:800;fill:#fff3d6;stroke:#3a0f06;stroke-width:2.5px;paint-order:stroke}
#spdL .f{opacity:.45}#spdL.lim .f{opacity:1}#spdL.on .k{filter:drop-shadow(0 0 4px #ffd24a)}
#spdL span{position:absolute;left:50%;translate:-50% 0;top:-36px;height:30px;padding:0 8px;border-radius:8px;background:rgba(24,14,8,.85);color:#ffd99a;font:800 16px/30px "Hiragino Sans","Noto Sans JP",-apple-system,sans-serif;pointer-events:none;display:none}#spdL.on span{display:block}
#spdL:focus-visible{outline:3px solid #ffd24a}`;document.head.appendChild(st);})();
