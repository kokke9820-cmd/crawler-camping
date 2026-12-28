'use strict';
/* ==== 変速レバー（作者が採用 2026-12-28「案の１と２を採用」、場所は配置案2「運転中、扇の右どなりに変速レバー」を作者が選択「案２で」） ====
   ・#dpad の中、扇の右どなりに置く＝コントローラーの場所・大きさと一緒に変わる。右に入らない所へ動かしたときは、左（最高速度のスライドの外側）へ移る。縦に持ったスマホ（幅560以下）は右に場所がないので、扇のすぐ上に横向きで置く（右ほど速い）
   ・上＝速度重視（前へ進む矢じり2つの絵）、真ん中＝標準、下＝力重視（坂の絵）。段を押すか、つまみを引く。替えたときだけ、上に「名前と、出せる時速」を短く出す
   ・中身は CFG.gear（なし＝標準）。車両ごとに覚え、別の車両に替えると、その車両の物になる。効き方は js/drive.js の MVGR */
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const G=['spd','std','pow'],SH=['速度','標準','力'],IC={spd:'<path d="M6 4l7 7-7 7M15 4l7 7-7 7"/>',std:'<circle cx="14" cy="11" r="5.5"/>',pow:'<path d="M3 19L23 6v13z"/>'},KH=36,KW=48,MQ=matchMedia('(max-width:560px)');let hz=false;/* 横向き */
  const el=document.createElement('div');el.id='gearL';el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-orientation','vertical');el.setAttribute('aria-label','変速');el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax','2');
  el.innerHTML='<i class="t"></i>'+G.map((g,i)=>`<i class="n" style="--i:${i}"></i><em style="--i:${i}">${SH[i]}</em>`).join('')+'<b></b><span></span>';pad.append(el);
  const kn=el.querySelector('b'),tip=el.querySelector('span'),em=[...el.querySelectorAll('em')];let id=null,off=0,py=null,key='',t=0,tt=0,g0='',tk='';
  const now=()=>{const i=G.indexOf(CFG.gear);return i<0?1:i;};
  function draw(){const h=el.clientHeight&&(hz?el.clientWidth-KW:el.clientHeight-KH);if(!h)return;const i=now(),k=[hz,h,i,py==null?'':py.toFixed(1),id!=null,tt>performance.now()].join();if(k!==key){key=k;
      kn.style.transform=`translate${hz?'X':'Y'}(${(py==null?(hz?2-i:i)/2*h:py).toFixed(1)}px)`;if(kn._i!==i){kn._i=i;kn.innerHTML=`<svg viewBox="0 0 28 22" aria-hidden="true">${IC[G[i]]}</svg>`;em.forEach((e,j)=>e.classList.toggle('on',j===i));el.setAttribute('aria-valuenow',2-i);}
      el.classList.toggle('ch',i!==1);el.classList.toggle('on',id!=null);el.classList.toggle('tip',tt>performance.now());}
    const m=VEH._mv,s=MVGR[G[i]].n+(m&&m.top?`　${Math.round(m.top*TN.drvV)}km/h`:'');if(s!==tk){tk=s;tip.textContent=s;el.setAttribute('aria-valuetext',s);}}
  const set=i=>{i=clamp(i,0,2);if(i===now())return;if(i===1)delete CFG.gear;else CFG.gear=G[i];tt=performance.now()+1600;draw();},keep=()=>{const g=CFG.gear||'';if(g===g0)return;g0=g;try{save();}catch(e){}};
  const at=e=>{const r=el.getBoundingClientRect(),k=r.height/el.clientHeight||1;return hz?[(e.clientX-r.left)/k-KW/2,el.clientWidth-KW]:[(e.clientY-r.top)/k-KH/2,el.clientHeight-KH];},pick=(p,h)=>{const n=Math.round(p/h*2);set(hz?2-n:n);};
  el.addEventListener('pointerdown',e=>{if(e.button||id!=null)return;e.preventDefault();e.stopPropagation();g0=CFG.gear||'';id=e.pointerId;try{el.setPointerCapture(id);}catch(x){}const[y,h]=at(e),c=(hz?2-now():now())/2*h;
    if(Math.abs(y-c)<=(hz?KW:KH)/2+4)off=y-c;/* つまみをつかんだときは、押しただけでは替わらない */else{off=0;pick(clamp(y,0,h),h);}draw();});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const[y,h]=at(e);py=clamp(y-off,0,h);pick(py,h);draw();});
  const end=e=>{if(id==null||e&&e.pointerId!=null&&e.pointerId!==id)return;id=null;py=null;keep();draw();};for(const n of['pointerup','pointercancel'])addEventListener(n,end,true);el.addEventListener('lostpointercapture',end);addEventListener('blur',()=>end());
  let wt=0;el.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const n=performance.now();if(!e.deltaY||n-wt<180)return;wt=n;g0=CFG.gear||'';set(now()+(e.deltaY<0?-1:1));keep();},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
  const loop=n=>{requestAnimationFrame(loop);if(!DRIVE.on||CITYUI.open||n-t<(id!=null?30:200))return;t=n;const r=pad.getBoundingClientRect();if(!r.width)return;{const z=MQ.matches&&!document.body.classList.contains('short');if(z!==hz){end();hz=z;el.classList.toggle('hz',z);el.setAttribute('aria-orientation',z?'horizontal':'vertical');}}if(hz){el.classList.remove('far','left');return draw();}const sp=document.getElementById('spdL'),sr=!!sp&&sp.classList.contains('right'),k=r.width/pad.offsetWidth||1,w=el.offsetWidth*k+6;
    el.classList.toggle('far',sr);el.classList.toggle('left',r.right+w+(sr?52*k:0)>innerWidth&&r.left-w-52*k>0);draw();};
  afterLoad(()=>requestAnimationFrame(loop));
  const F='"Hiragino Sans","Noto Sans JP",-apple-system,sans-serif',st=document.createElement('style');st.textContent=`
#gearL{--kh:${KH}px;position:absolute;left:calc(100% + 6px);top:0;width:88px;height:calc(232px*var(--fu));pointer-events:auto;touch-action:none;cursor:pointer;outline:0;border-radius:23px;user-select:none;-webkit-user-select:none}
#gearL.far{left:calc(100% + 58px)}#gearL.left{left:auto;right:calc(100% + 58px)}
#gearL .t{position:absolute;left:18px;top:12px;bottom:12px;width:12px;box-sizing:border-box;border:2px solid rgba(255,240,214,.85);border-radius:6px;background:rgba(24,14,8,.55);box-shadow:0 0 0 1px rgba(24,14,8,.5)}
#gearL .n,#gearL em{position:absolute;top:calc(var(--kh)/2 + (100% - var(--kh))*var(--i)/2)}
#gearL .n{left:8px;width:32px;height:4px;margin-top:-2px;border-radius:2px;background:rgba(255,240,214,.9);box-shadow:0 0 0 1px rgba(24,14,8,.6)}
#gearL em{left:52px;translate:0 -50%;font:700 14px/20px ${F};color:#fff1d6;white-space:nowrap;text-shadow:0 0 3px #180e08,0 0 3px #180e08,0 1px 4px #180e08}#gearL em.on{font-size:16px;font-weight:800;color:#ffd99a}
#gearL b{position:absolute;left:0;top:0;width:48px;height:${KH}px;box-sizing:border-box;border:2px solid rgba(255,240,214,.9);border-radius:10px;background:rgba(40,28,20,.94);pointer-events:none}
#gearL b svg{display:block;width:32px;height:25px;margin:3px auto 0;fill:none;stroke:#fff1d6;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#gearL.ch b{background:#ffb04a;border-color:#fff1d6}#gearL.ch b svg{stroke:#2a1a08}#gearL.on b{box-shadow:0 0 0 3px rgba(255,210,74,.6)}
#gearL span{position:absolute;left:0;top:-38px;height:30px;padding:0 10px;border-radius:8px;background:rgba(24,14,8,.88);color:#ffd99a;font:800 16px/30px ${F};white-space:nowrap;pointer-events:none;display:none}#gearL.on span,#gearL.tip span{display:block}
#gearL.hz{left:0;right:auto;top:auto;bottom:calc(100% + 4px);width:100%;height:62px;border-radius:12px}
#gearL.hz .t{left:16px;right:16px;top:auto;bottom:13px;width:auto;height:12px}#gearL.hz .n{left:calc(24px + (100% - 48px)*(2 - var(--i))/2);top:auto;bottom:3px;width:4px;height:32px;margin:0 0 0 -2px}
#gearL.hz em{left:calc(24px + (100% - 48px)*(2 - var(--i))/2);top:10px;translate:-50% -50%}#gearL.hz b{top:auto;bottom:1px}#gearL.hz span{top:-34px}
#gearL:focus-visible{outline:3px solid #ffd24a}`;document.head.appendChild(st);})();
