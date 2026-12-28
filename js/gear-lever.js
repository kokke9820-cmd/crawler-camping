'use strict';
/* ==== 変速レバー（作者が採用 2026-12-28「案の１と２を採用」、場所は配置案2「運転中、扇の右どなりに変速レバー」を作者が選択「案２で」） ====
   ・#dpad の中、扇の右どなりに置く＝コントローラーの場所・大きさと一緒に変わる。右に入らない所へ動かしたときは、左（最高速度のスライドの外側）へ移る。縦に持ったスマホ（幅560以下）は右に場所がないので、扇のすぐ上に横向きで置く（右ほど速い）
   ・上＝速度重視（前へ進む矢じり2つの絵）、真ん中＝標準、下＝力重視（坂の絵）。段を押すか、握りを引く。替えたときだけ、上に「名前と、出せる時速」を短く出す
   ・見た目と動きは実車のシフトレバー（作者の指示 2026-12-28「ギアを切り替える音と、ガチッとスイッチングする動きを」「実車のギアと同じような装飾に」）：ねじで留めた金属の板・黒い溝・横へ切れ込んだ段・黒い玉の握り。
     握りはばねで動き、段の近くでは引っかかって、半分を越えると次の段へ飛び込む。段に入ると切れ込みの側へ少しずれる。溝の端では当たって跳ね返る
   ・音は計算で作る（gearSnd。段から抜ける小さな音 → はまる重い音）。大きさは音の小窓の「ボタンと扉」に従う
   ・中身は CFG.gear（なし＝標準）。車両ごとに覚え、別の車両に替えると、その車両の物になる。効き方は js/drive.js の MVGR */
/* 音：0秒で段から抜け、0.05秒で次の段にはまる（握りのばねが届く時と合わせてある） */
function gearSnd(d,n){const R=rng(331),H=.05;
  for(const[f,a,dc]of[[1850,.16,.006],[2900,.12,.004]])sndRing(d,n,.001,f,a,dc);sndHiss(d,n,.001,.3,.003,R,.7);sndHiss(d,n,.012,.1,.012,R,.3);
  for(const[f,a,dc]of[[92,1,.03],[148,.8,.026],[265,.55,.018],[470,.4,.014],[890,.3,.016],[1430,.24,.02],[2240,.15,.014],[3350,.09,.009]])sndRing(d,n,H,f,a,dc);sndHiss(d,n,H,.9,.005,R,.5);
  for(const[f,a,dc]of[[210,.2,.012],[1120,.13,.012],[2600,.08,.007]])sndRing(d,n,H+.034,f,a,dc);sndHiss(d,n,H+.034,.2,.003,R,.6);}
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const G=['spd','std','pow'],SH=['速度','標準','力'],IC={spd:'<path d="M-9-7l7 7-7 7M1-7l7 7-7 7"/>',std:'<circle r="5.5"/>',pow:'<path d="M-10 7L10-7V7z"/>'},ED=34/* 端の段の中心まで */,KR=21/* 握りの半径 */,ST=5/* 段に入ったときの横ずれ */,MQ=matchMedia('(max-width:560px)'),RM=matchMedia('(prefers-reduced-motion:reduce)');
  const el=document.createElement('div');el.id='gearL';el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-orientation','vertical');el.setAttribute('aria-label','変速');el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax','2');
  el.innerHTML=`<svg class="glp" aria-hidden="true"></svg><svg class="glk" viewBox="-28 -28 56 56" aria-hidden="true"><defs><radialGradient id="glB" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="#77726b"/><stop offset=".22" stop-color="#3b3834"/><stop offset=".62" stop-color="#1b1917"/><stop offset="1" stop-color="#0a0908"/></radialGradient><linearGradient id="glC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf6ea"/><stop offset=".45" stop-color="#8d887f"/><stop offset=".6" stop-color="#5b5751"/><stop offset="1" stop-color="#cfc8ba"/></linearGradient></defs>
<ellipse cx="4" cy="6" rx="22" ry="21" fill="#000" opacity=".42"/><circle r="${KR}" fill="url(#glC)"/><circle r="${KR-2.6}" fill="url(#glB)"/><circle r="12.8" fill="#141210" stroke="#57524b" stroke-width="1"/><g class="gli"></g><ellipse cx="-6.5" cy="-12.5" rx="7" ry="3" transform="rotate(-28 -6.5 -12.5)" fill="#fff" opacity=".34"/></svg><span></span>`;pad.append(el);
  const pl=el.querySelector('.glp'),kn=el.querySelector('.glk'),ic=el.querySelector('.gli'),tip=el.querySelector('span');
  let hz=false,W=0,H=0,len=0,id=null,off=0,py=null,x=null,v=0,raf=0,lt=0,t=0,tt=0,g0='',tk='',shown=-1;
  const now=()=>{const i=G.indexOf(CFG.gear);return i<0?1:i;},spot=i=>(hz?2-i:i)/2*len;/* 段 → 溝の上の位置 */
  /* ---- 板：ねじ4本・磨いた金属・彫った字・段のある溝 ---- */
  function plate(){pl.setAttribute('viewBox',`0 0 ${W} ${H}`);const c=hz?H-25:29,P=[0,1,2].map(i=>ED+spot(i)),L=[];
    for(let y=3;y<H-2;y+=2)L.push(`M3 ${y}H${W-3}`);
    const sl=(w,col)=>{const at=(a,b)=>hz?`${a} ${c-b}`:`${c+b} ${a}`;return`<path d="M${at(ED,0)}L${at(ED+len,0)}${P.map(p=>`M${at(p,0)}L${at(p,ST+1)}`).join('')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;};
    const sc=(a,b,r)=>`<g transform="translate(${a} ${b}) rotate(${r})"><circle r="4.4" fill="#2a2723"/><circle r="3.6" fill="url(#glC)"/><path d="M-2.6 0H2.6" stroke="#2a2723" stroke-width="1.3"/></g>`;
    pl.innerHTML=`<defs><linearGradient id="glP" x1="0" y1="0" x2="${hz?1:.5}" y2="1"><stop offset="0" stop-color="#8b857a"/><stop offset=".3" stop-color="#69645b"/><stop offset=".52" stop-color="#7d776c"/><stop offset="1" stop-color="#47433d"/></linearGradient></defs>
<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="9" fill="#1d1a17"/><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="8" fill="url(#glP)"/><path d="${L.join('')}" stroke="#fff" stroke-width=".6" opacity=".07"/><rect x="2.8" y="2.8" width="${W-5.6}" height="${H-5.6}" rx="7.4" fill="none" stroke="#d8cfbd" stroke-width="1" opacity=".55"/>
${sl(20,'#c9c1b0')}${sl(17.5,'#35312c')}${sl(13,'#080706')}${sc(9,9,25)}${sc(W-9,9,-50)}${sc(9,H-9,70)}${sc(W-9,H-9,10)}
${P.map((p,i)=>{const a=hz?p:72,b=hz?15:p;return`<g class="gll" data-i="${i}"><text x="${a}" y="${b+5.4}" class="gld">${SH[i]}</text><text x="${a}" y="${b+4.6}">${SH[i]}</text>${hz?'':`<circle cx="${a}" cy="${b+16}" r="3.4" fill="#15120f"/><circle class="glo" cx="${a}" cy="${b+16}" r="2.3"/>`}</g>`;}).join('')}`;shown=-1;}
  /* ---- 握り：ばねで動く。溝の端では跳ね返る ---- */
  function put(){let d=1e9;for(let i=0;i<3;i++)d=Math.min(d,Math.abs(x-spot(i)));const q=ST*(1-Math.min(1,d/9)),a=ED+x,c=hz?H-25-q:29+q,z=1+.05*Math.min(1,d/14);kn.style.transform=`translate(${((hz?a:c)-28).toFixed(2)}px,${((hz?c:a)-28).toFixed(2)}px) scale(${z.toFixed(3)})`;}
  // 引いているとき：段の近くでは重く、半分を越えると次の段の側へ飛ぶ
  const goal=()=>{if(py==null)return spot(now());const s=len/2,k=Math.min(1,Math.floor(py/s)),u=py/s-k;return(k+(u<.5?.3*Math.pow(2*u,1.5):1-.3*Math.pow(2-2*u,1.5)))*s;};
  function step(n){raf=0;if(!len)return;let dt=Math.min(.04,(n-lt)/1000);lt=n;const g=goal();if(RM.matches){x=g;v=0;}
    else for(;dt>0;dt-=.004){const h=Math.min(.004,dt);v+=((g-x)*4200-v*91)*h;x+=v*h;if(x<-1.5){x=-1.5;v*=-.4;}else if(x>len+1.5){x=len+1.5;v*=-.4;}}
    if(Math.abs(g-x)<.08&&Math.abs(v)<3){x=g;v=0;}put();if(x!==g||v)raf=requestAnimationFrame(step);}
  const run=()=>{if(!raf&&len&&x!==goal()){lt=performance.now();raf=requestAnimationFrame(step);}};
  const clunk=i=>{const N=SND.N;if(!SND.on||!N||N.ac.state!=='running')return;try{sndHit(N.B.gear||(N.B.gear=sndBuf(N.ac,sndArr(.4,gearSnd))),N.ui,.85,[1.07,1,.92][i]*(.98+Math.random()*.04));}catch(e){}};
  function draw(){const w=el.clientWidth,h=el.clientHeight;if(!h)return;if(w!==W||h!==H){W=w;H=h;len=(hz?W:H)-ED*2;plate();x=spot(now());v=0;put();}
    const i=now();if(shown!==i){shown=i;ic.innerHTML=IC[G[i]];for(const g of pl.querySelectorAll('.gll'))g.classList.toggle('on',+g.dataset.i===i);el.setAttribute('aria-valuenow',2-i);el.classList.toggle('ch',i!==1);}
    el.classList.toggle('on',id!=null);el.classList.toggle('tip',tt>performance.now());run();
    const m=VEH._mv,s=MVGR[G[i]].n+(m&&m.top?`　${Math.round(m.top*TN.drvV)}km/h`:'');if(s!==tk){tk=s;tip.textContent=s;el.setAttribute('aria-valuetext',s);}}
  const set=i=>{i=clamp(i,0,2);if(i===now())return;if(i===1)delete CFG.gear;else CFG.gear=G[i];tt=performance.now()+1600;clunk(i);draw();},keep=()=>{const g=CFG.gear||'';if(g===g0)return;g0=g;try{save();}catch(e){}};
  const at=e=>{const r=el.getBoundingClientRect(),k=r.height/el.clientHeight||1;return(hz?e.clientX-r.left:e.clientY-r.top)/k-ED;},pick=p=>{const n=Math.round(clamp(p,0,len)/len*2);set(hz?2-n:n);};
  el.addEventListener('pointerdown',e=>{if(e.button||id!=null||!len)return;e.preventDefault();e.stopPropagation();sndWake();g0=CFG.gear||'';id=e.pointerId;try{el.setPointerCapture(id);}catch(q){}const y=at(e),c=spot(now());
    if(Math.abs(y-c)<=KR+4)off=y-c;/* 握りをつかんだときは、押しただけでは替わらない */else{off=0;pick(y);}draw();});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;py=clamp(at(e)-off,0,len);pick(py);draw();});
  const end=e=>{if(id==null||e&&e.pointerId!=null&&e.pointerId!==id)return;id=null;py=null;keep();draw();};for(const n of['pointerup','pointercancel'])addEventListener(n,end,true);el.addEventListener('lostpointercapture',end);addEventListener('blur',()=>end());
  let wt=0;el.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const n=performance.now();if(!e.deltaY||n-wt<180)return;wt=n;g0=CFG.gear||'';set(now()+(e.deltaY<0?-1:1));keep();},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
  const loop=n=>{requestAnimationFrame(loop);if(!DRIVE.on||CITYUI.open||n-t<200)return;t=n;const r=pad.getBoundingClientRect();if(!r.width)return;
    const z=MQ.matches&&!document.body.classList.contains('short');if(z!==hz){end();hz=z;W=0;el.classList.toggle('hz',z);el.setAttribute('aria-orientation',z?'horizontal':'vertical');}
    if(hz){el.classList.remove('far','left');return draw();}
    const sp=document.getElementById('spdL'),sr=!!sp&&sp.classList.contains('right'),k=r.width/pad.offsetWidth||1,w=el.offsetWidth*k+6;
    el.classList.toggle('far',sr);el.classList.toggle('left',r.right+w+(sr?52*k:0)>innerWidth&&r.left-w-52*k>0);draw();};
  afterLoad(()=>requestAnimationFrame(loop));
  const F='"Hiragino Sans","Noto Sans JP",-apple-system,sans-serif',st=document.createElement('style');st.textContent=`
#gearL{position:absolute;left:calc(100% + 8px);top:0;width:92px;height:calc(232px*var(--fu));pointer-events:auto;touch-action:none;cursor:pointer;outline:0;border-radius:10px;user-select:none;-webkit-user-select:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
#gearL.far{left:calc(100% + 60px)}#gearL.left{left:auto;right:calc(100% + 60px)}#gearL.hz{left:0;right:auto;top:auto;bottom:calc(100% + 4px);width:100%;height:76px}
#gearL svg{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}#gearL .glp{width:100%;height:100%}#gearL .glk{width:56px;height:56px;transform-origin:50% 50%;will-change:transform}
#gearL text{font:800 15px ${F};text-anchor:middle;fill:#f3ead6}#gearL .gld{fill:#14110e;opacity:.8}#gearL .gll.on text:not(.gld){fill:#ffc15e}#gearL .glo{fill:#4a3a26}#gearL .gll.on .glo{fill:#ffb84a;filter:drop-shadow(0 0 3px #ffb04a)}
#gearL .gli{fill:none;stroke:#f3ead6;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}#gearL.ch .gli{stroke:#ffb84a}
#gearL span{position:absolute;left:0;top:-38px;height:30px;padding:0 10px;border-radius:8px;background:rgba(24,14,8,.88);color:#ffd99a;font:800 16px/30px ${F};white-space:nowrap;pointer-events:none;display:none}#gearL.on span,#gearL.tip span{display:block}
body.short #gearL:not(.hz) span{left:calc(100% + 6px);top:2px}
#gearL:focus-visible{outline:3px solid #ffd24a}`;document.head.appendChild(st);})();
