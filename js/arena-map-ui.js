'use strict';
/* ==== 闘技場の地形を作る画面（作者の選択 2026-12-31。配置案2「広い図の画面で置く」） ====
   ・戦闘試験の図か「地形」のボタンを押すと開く。左で置く物を選び、広い図を押すと置ける。置いた物は引くと動く
   ・右は、選んでいる物の大きさと向き、「おまかせで置く」「全部どける」。まちがえても「もどす」で戻る
   ・直した形は、そのつど端末に覚える（保存のボタンはない）。戦いに入るときに、本物の地面へ移す
   置く物の決まりは js/arena-map.js、「コースを作る」画面（js/course-edit.js）と同じ使い方 */
const amR3=(q,i)=>{const s=Math.sin((q+.013)*(i+1)*917.3)*43758.5;return s-Math.floor(s);};
// 1つの物を、上から見た絵にする。大きさは m
function amPic(o){const r=AMK[o.k].r[o.s],P=(n,f)=>Array.from({length:n},(_,i)=>f(i).map(v=>v.toFixed(1)).join()).join(' ');let g='';
  if(o.k==='hill')g=[[1,'#d6b07a'],[.68,'#e6c793'],[.36,'#f6e0b4']].map(([k,c])=>`<circle r="${(r*k).toFixed(1)}" fill="${c}" stroke="#7c5c3a" stroke-width="1.2"/>`).join('');
  else if(o.k==='dip')g=[[1,'#ab8151'],[.68,'#8c6640'],[.36,'#6b4c30']].map(([k,c])=>`<circle r="${(r*k).toFixed(1)}" fill="${c}" stroke="#4a3320" stroke-width="1.2" stroke-dasharray="4 3"/>`).join('');
  else if(o.k==='rock'){const e=i=>{const a=i/9*6.283,d=r*(.78+.2*amR3(o.q,i));return[Math.cos(a)*d,Math.sin(a)*d*.88];};g=`<polygon points="${P(9,e)}" fill="#6a5a4e" stroke="#2a1d14" stroke-width="1.4"/><polygon points="${P(9,i=>e(i).map(v=>v*.5-r*.08))}" fill="#8f7c6b"/>`;}
  else g=[0,1,2,3].map(i=>{const w=r*(.5+.4*amR3(o.q,i)),h=r*(.5+.3*amR3(o.q,i+5)),x=r*(i-1.5)*.42,y=r*(amR3(o.q,i+9)-.5)*.6;return`<rect x="${(x-w/2).toFixed(1)}" y="${(y-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" transform="rotate(${(amR3(o.q,i+13)*70-35).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i%2?'#a9a698':'#8b887c'}" stroke="#2a1d14" stroke-width="1.3"/>`;}).join('');
  return`<g transform="translate(${o.u.toFixed(1)} ${o.v.toFixed(1)}) rotate(${(o.a*57.296).toFixed(0)})">${g}</g>`;}
// 地面（丘・くぼみ）が下、岩とがれきが上
const amLow=o=>o.k==='hill'||o.k==='dip',amPics=L=>[...L.filter(amLow),...L.filter(o=>!amLow(o))].map(amPic).join('');
let amOpen=()=>{};
if(BUILDMODE)afterLoad(()=>{const $=id=>document.getElementById(id);
  const css=document.createElement('style');css.textContent=`
#amW{grid-template:auto minmax(0,1fr)/190px minmax(0,1fr) 236px;grid-template-areas:"h h h" "t c o"}
#amT{grid-area:t;display:flex;flex-direction:column;gap:10px}#amW .amB{min-height:52px;padding:0 10px;border:2px solid #7d6b55;border-radius:9px;background:#33281e;font-weight:700;font-size:18px}#amW .amB:active{border-color:#ffb04a}#amW .amB.on{background:#ffb04a;color:#2a1a08;border-color:#fff1d6}#amW .amB:disabled{opacity:.4;cursor:default}
#amT .amB{flex:0 1 92px;display:flex;align-items:center;gap:10px}#amT svg{width:58px;height:46px;flex:none}#amT .amB[data-t=del] svg{fill:currentColor}
#amC{grid-area:c;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center}#amC svg{display:block;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
#amO{grid-area:o;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;font-size:16px;line-height:1.5;scrollbar-width:thin;scrollbar-color:#a08a6c transparent}#amO p{margin:0}#amO .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#amO .g.g2{grid-template-columns:1fr 1fr}#amO .g .amB{padding:0 4px;min-width:0}#amO .g+p,#amO .g+.g2{margin-top:6px}#amM{color:#d8c4a0}#amM b{color:#ff9a78}
#amGo{min-width:0!important;min-height:48px!important;font-size:18px!important}#amW .arB:disabled{opacity:.4;cursor:default}
#arO{cursor:pointer}#arO:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
@media (max-width:1100px) and (min-width:761px){#amW{grid-template-columns:150px minmax(0,1fr) 200px}#amT svg{width:42px;height:36px}}
@media (max-width:900px) and (min-width:761px) and (min-height:900px){#amW{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "c" "t" "o"}#amT{flex-direction:row}#amT .amB{flex:1;justify-content:center;min-height:64px}#amO{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:10px 16px}#amM{grid-column:1/-1}}
@media (max-width:760px){#amW{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "c" "t" "o"}#amW .rcH h2{display:none}#amW .rcH #amU{margin-left:auto}#amW .rcH .arB{padding:0 10px;font-size:15px}#amT{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#amT .amB{flex-direction:column;gap:0;padding:3px 0;font-size:14px;justify-content:center;min-height:62px}#amT svg{width:38px;height:30px}#amO{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:8px 12px;font-size:15px;line-height:1.4}#amO .amB{min-height:46px;font-size:15px}#amO .g .amB{padding:0 2px}#amO .g{gap:6px}#amM{grid-column:1/-1}}
@media (max-height:640px) and (min-width:761px){#amT{gap:6px}#amT .amB{min-height:42px;font-size:16px}#amT svg{height:30px}#amO{gap:6px;font-size:14px;line-height:1.35}#amO .amB{min-height:42px;font-size:15px}#amW .rcH{padding-right:0}#amGo{min-height:46px!important}}`;document.head.append(css);
  const ic=k=>k==='del'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 1l8 8 8-8 3 3-8 8 8 8-3 3-8-8-8 8-3-3 8-8-8-8z"/></svg>':`<svg viewBox="-9 -9 18 18" aria-hidden="true"><g transform="scale(${(8.2/AMK[k].r[1]).toFixed(3)})">${amPic({k,u:0,v:0,s:1,a:k==='rub'?.3:0,q:.31})}</g></svg>`;
  const W=document.createElement('div');W.id='amW';W.className='rcW';W.setAttribute('role','dialog');W.setAttribute('aria-label','地形を作る');
  W.innerHTML=`<div class="rcH"><button type="button" class="arB" id="amX">戻る</button><h2>地形を作る</h2><button type="button" class="arB" id="amU">もどす</button><button type="button" class="arB" id="amR">やり直す</button><button type="button" class="arB rcGo" id="amGo">これで戦う</button></div>
    <div id="amT">${[...Object.keys(AMK),'del'].map(k=>`<button type="button" class="amB" data-t="${k}">${ic(k)}<span>${k==='del'?'消す':AMK[k].n}</span></button>`).join('')}</div><div id="amC"><svg viewBox="-216 -216 432 432" role="img" aria-label="真上から見た闘技場。押すと物を置けます"></svg></div>
    <div id="amO"><div><p>大きさ</p><div class="g">${['小','中','大'].map((n,i)=>`<button type="button" class="amB" data-s="${i}">${n}</button>`).join('')}</div></div><div><p>向き</p><div class="g g2"><button type="button" class="amB" data-a="-1">↺ 左へ</button><button type="button" class="amB" data-a="1">右へ ↻</button></div></div><button type="button" class="amB" id="amA">おまかせで置く</button><button type="button" class="amB" id="amZ">全部どける</button><p id="amM" role="status"></p></div>`;document.body.append(W);
  const sv=W.querySelector('#amC svg'),KEY='crawlerArenaMap';let L=[],U=[],R=[],tool='rock',size=1,sel=null,drag=null,msg='';
  const js=()=>JSON.stringify(L.map(o=>[o.k,+o.u.toFixed(1),+o.v.toFixed(1),o.s,+o.a.toFixed(2),+o.q.toFixed(3)])),un=t=>{try{return amClean(JSON.parse(t||'[]').map(q=>({k:q[0],u:q[1],v:q[2],s:q[3],a:q[4],q:q[5]})));}catch(e){return[];}};
  const keep=()=>{try{localStorage.setItem(KEY,js());}catch(e){}},push=t=>{U.push(t);if(U.length>60)U.shift();R=[];};
  const HELP=()=>tool==='del'?'押すか、なぞると消えます。':`図を押すと「${AMK[tool].n}」を置けます。置いた物は、引くと動きます。${amLow({k:tool})?'':'丘やくぼみの上にも置けます。'}`;
  function draw(){const o=(r)=>[0,1,2,3,4,5,6,7].map(i=>{const a=(i+.5)*Math.PI/4,q=r/Math.cos(Math.PI/8);return`${(Math.cos(a)*q).toFixed(1)},${(Math.sin(a)*q).toFixed(1)}`;}).join(' '),r=sel?AMK[sel.k].r[sel.s]+4:0;
    sv.innerHTML=`<polygon points="${o(214)}" fill="#6d5640"/><polygon points="${o(200)}" fill="#c79f6c" stroke="#3a2a1c" stroke-width="5"/><path d="M0-198V198" stroke="#7c5c3a" stroke-width="2.500" stroke-dasharray="12 12"/>${amPics(L)}<g transform="scale(2.150)" opacity=".8" pointer-events="none">${AR.fig||''}</g>${sel?`<rect x="${sel.u-r}" y="${sel.v-r}" width="${2*r}" height="${2*r}" fill="none" stroke="#2a1a08" stroke-width="5"/><rect x="${sel.u-r}" y="${sel.v-r}" width="${2*r}" height="${2*r}" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="9 6"/>`:''}`;}
  function opts(){for(const b of W.querySelectorAll('[data-t]')){const on=b.dataset.t===tool;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}for(const b of W.querySelectorAll('[data-s]')){const on=+b.dataset.s===(sel?sel.s:size);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=tool==='del';}
    for(const b of W.querySelectorAll('[data-a]'))b.disabled=!sel||amLow(sel);$('amU').disabled=!U.length;$('amR').disabled=!R.length;$('amZ').disabled=!L.length;const no=$('arGo').disabled;$('amGo').disabled=no;$('amM').innerHTML=`${msg?`<b>${msg}</b><br>`:''}${HELP()}<br>置いた数 ${L.length}／${AMAP.max}${no?'<br>戦う車両や生き物は、「戻る」で前の画面へ戻って選びます。':AR.fig?'<br>■▲●は、車両と生き物が並ぶおおよその場所です。':''}`;}
  const all=()=>{draw();opts();};
  function fit(){const b=$('amC');sv.style.width=sv.style.height='0';const one=getComputedStyle(W).gridTemplateColumns.split(' ').length===1,w=Math.floor(one?Math.min(b.clientWidth,innerHeight*(innerWidth<761?.46:.58)):Math.min(b.clientWidth,b.clientHeight));sv.style.width=sv.style.height=w+'px';sv._w=w;}
  const at=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*432-216,(e.clientY-r.top)/r.height*432-216];};
  // 押した所にある物。丘とくぼみは、丘・くぼみ・消すを選んでいるときだけつかめる（その上に岩を置けるように）
  const hit=p=>{const m=18*432/(sv._w||432);let b=null,d=1e9;for(const o of L){const low=amLow(o);if(low&&!(tool==='del'||amLow({k:tool})))continue;const r=AMK[o.k].r[o.s],e=Math.hypot(o.u-p[0],o.v-p[1]);if(e<Math.max(m,r*(low?.8:1))&&e+(low?500:0)<d){d=e+(low?500:0);b=o;}}return b;};
  sv.addEventListener('pointerdown',e=>{if(drag||e.button)return;e.preventDefault();try{sv.setPointerCapture(e.pointerId);}catch(x){}const p=at(e),o=hit(p);msg='';drag={id:e.pointerId,was:js(),p0:p};
    if(tool==='del'){sel=null;if(o)L.splice(L.indexOf(o),1);}
    else if(o){sel=o;drag.o=o;drag.d=[o.u-p[0],o.v-p[1]];}
    else if(arOct(p[0],p[1])[0]>ARE.R)sel=null;
    else if(L.length>=AMAP.max){msg=`${AMAP.max}個まで置けます`;sel=null;}
    else{const n=amClean([{k:tool,u:p[0],v:p[1],s:size,a:Math.random()*6.283,q:Math.random()}])[0];L.push(n);sel=n;drag.o=n;drag.d=[0,0];drag.mv=1;}all();});
  sv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=at(e);if(tool==='del'){const o=hit(p);if(o){L.splice(L.indexOf(o),1);draw();}return;}if(!drag.o)return;if(!drag.mv&&Math.hypot(p[0]-drag.p0[0],p[1]-drag.p0[1])<5*432/(sv._w||432))return;drag.mv=1;const q=amClean([Object.assign({},drag.o,{u:p[0]+drag.d[0],v:p[1]+drag.d[1]})])[0];drag.o.u=q.u;drag.o.v=q.v;draw();});
  const up=e=>{if(!drag||e.pointerId!==drag.id)return;const w=drag.was;drag=null;if(e.type==='pointercancel'){L=un(w);sel=null;}else if(js()!==w){push(w);keep();}all();};
  sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);sv.addEventListener('contextmenu',e=>e.preventDefault());
  $('amT').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tool=b.dataset.t;sel=null;msg='';all();};
  const edit=f=>{const w=js();f();if(js()!==w){push(w);keep();}all();};
  $('amO').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;msg='';
    if(b.dataset.s){size=+b.dataset.s;if(sel)edit(()=>{Object.assign(sel,amClean([Object.assign({},sel,{s:size})])[0]);});else opts();}
    else if(b.dataset.a){if(sel)edit(()=>{sel.a=(sel.a+b.dataset.a*Math.PI/12+6.2832)%6.2832;});}
    else if(b.id==='amA')edit(()=>{L=amAuto();sel=null;});else if(b.id==='amZ')edit(()=>{L=[];sel=null;});};
  const step=(A,B)=>{if(!A.length)return;B.push(js());L=un(A.pop());sel=null;msg='';keep();all();};$('amU').onclick=()=>step(U,R);$('amR').onclick=()=>step(R,U);
  const shut=()=>{W.classList.remove('on');amSet(L);if(AR.redraw)AR.redraw();};
  $('amX').onclick=()=>{shut();$('arO').focus();};$('amGo').onclick=()=>{shut();$('arGo').click();};
  amOpen=()=>{if(!AR.on||AR.st!=='pick')return;L=AMAP.L.map(o=>({...o}));U=[];R=[];sel=null;msg='';if(tool==='del')tool='rock';W.classList.add('on');fit();all();};
  addEventListener('resize',()=>{if(W.classList.contains('on')){fit();draw();}});
  {const _o=arOpen;arOpen=function(){if(!AR.on)try{amSet(un(localStorage.getItem(KEY)));}catch(e){}return _o.apply(this,arguments);};}
  const O=$('arO');O.tabIndex=0;O.setAttribute('role','button');O.setAttribute('aria-label','闘技場の図。押すと地形を作れます');O.addEventListener('click',()=>amOpen());O.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();amOpen();}});$('arTe').onclick=()=>amOpen();
});
/* おまかせ：どちらの勢力にも同じになるよう、半分を決めて、真ん中をはさんで反対側にも置く。並ぶ場所には岩とがれきを置かない */
function amAuto(){const L=[],R=Math.random,put=(k,n)=>{for(let i=0,t=0;i<n&&t<90;t++){const s=R()<.35?0:R()<.7?1:2,r=AMK[k].r[s],u=-R()*(amLow({k})?120:74),v=(R()*2-1)*150,o={k,u,v,s,a:R()*6.283,q:R()};if(arOct(u,v)[0]>ARE.R-14-r||Math.hypot(u,v)<r+4||L.some(q=>Math.hypot(q.u-u,q.v-v)<(amLow(q)===amLow(o)?AMK[q.k].r[q.s]+r+13:0)))continue;L.push(o,Object.assign({},o,{u:-u,v:-v,a:(o.a+Math.PI)%6.283}));i++;}};
  put('hill',1+(R()*2|0));put('dip',R()<.6?1:0);put('rock',3+(R()*2|0));put('rub',2+(R()*2|0));return amClean(L);}
