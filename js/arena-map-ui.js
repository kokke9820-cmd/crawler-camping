'use strict';
/* ==== 闘技場の地形を作る画面（作者の選択 2026-12-31。配置案2「広い図の画面で置く」） ====
   ・戦闘試験の図か「地形」のボタンを押すと開く。左で置く物を選び、広い図を押すと置ける。置いた物は引くと動く
   ・「車両を動かす」を選ぶと、■▲●を引いて、戦いを始める位置を変えられる。右上で、戦う場所（八角形・縦長）を選ぶ（作者の選択 2026-12-31。配置案1。中身は js/arena-field.js）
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
#amT .amB{flex:0 1 92px;display:flex;align-items:center;gap:10px}#amT svg{width:58px;height:46px;flex:none}#amT .amB[data-t=mv]{font-size:16px;line-height:1.25;text-align:left;word-break:keep-all}#amT .amB[data-t=del] svg,#amT .amB[data-t=mv] svg{fill:currentColor}#amO .g.g2 .amF{flex-direction:column;display:flex;align-items:center;justify-content:center;gap:2px;min-height:76px}#amO .amF svg{height:36px;fill:none;stroke:currentColor;stroke-width:3}
#amC{grid-area:c;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center}#amC svg{display:block;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
#amO{grid-area:o;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;font-size:16px;line-height:1.5;scrollbar-width:thin;scrollbar-color:#a08a6c transparent}#amO p{margin:0}#amO .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#amO .g.g2{grid-template-columns:1fr 1fr}#amO .g .amB{padding:0 4px;min-width:0}#amO .g+p,#amO .g+.g2{margin-top:6px}#amM{color:#d8c4a0}#amM b{color:#ff9a78}
#amGo{min-width:0!important;min-height:48px!important;font-size:18px!important}#amW .arB:disabled{opacity:.4;cursor:default}
#arO{cursor:pointer}#arO:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
@media (max-width:1100px) and (min-width:761px){#amW{grid-template-columns:150px minmax(0,1fr) 200px}#amT svg{width:42px;height:36px}}
@media (max-width:900px) and (min-width:761px) and (min-height:900px){#amW{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "c" "t" "o"}#amT{flex-direction:row}#amT .amB{flex:1;justify-content:center;min-height:64px}#amO{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:10px 16px}#amM{grid-column:1/-1}}
@media (max-width:760px){#amW{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "c" "t" "o"}#amW .rcH h2{display:none}#amW .rcH #amU{margin-left:auto}#amW .rcH .arB{padding:0 10px;font-size:15px}#amT{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#amT .amB[data-t=mv]{font-size:14px;line-height:1.1;text-align:center}#amT .amB{flex-direction:column;gap:0;padding:3px 0;font-size:14px;justify-content:center;min-height:62px}#amT svg{width:38px;height:30px}#amO{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:8px 12px;font-size:15px;line-height:1.4}#amO .amB{min-height:46px;font-size:15px}#amO .g .amB{padding:0 2px}#amO .g{gap:6px}#amM{grid-column:1/-1}}
@media (max-height:640px) and (min-width:761px){#amT{gap:6px}#amT .amB{min-height:42px;font-size:16px}#amT svg{height:30px}#amO{gap:6px;font-size:14px;line-height:1.35}#amO .amB{min-height:42px;font-size:15px}#amW .rcH{padding-right:0}#amGo{min-height:46px!important}}`;document.head.append(css);
  const ic=k=>k==='mv'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l5 5.500h-3.200v4.700h4.700V7L24 12l-5.500 5v-3.200h-4.700v4.700H17L12 24l-5-5.500h3.200v-4.700H5.500V17L0 12l5.500-5v3.200h4.700V5.500H7z"/></svg>':k==='del'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 1l8 8 8-8 3 3-8 8 8 8-3 3-8-8-8 8-3-3 8-8-8-8z"/></svg>':`<svg viewBox="-9 -9 18 18" aria-hidden="true"><g transform="scale(${(8.2/AMK[k].r[1]).toFixed(3)})">${amPic({k,u:0,v:0,s:1,a:k==='rub'?.3:0,q:.31})}</g></svg>`;
  const W=document.createElement('div');W.id='amW';W.className='rcW';W.setAttribute('role','dialog');W.setAttribute('aria-label','場所を作る');
  W.innerHTML=`<div class="rcH"><button type="button" class="arB" id="amX">戻る</button><h2>場所を作る</h2><button type="button" class="arB" id="amU">もどす</button><button type="button" class="arB" id="amR">やり直す</button><button type="button" class="arB rcGo" id="amGo">これで戦う</button></div>
    <div id="amT">${['mv',...Object.keys(AMK),'del'].map(k=>`<button type="button" class="amB" data-t="${k}">${ic(k)}<span>${k==='mv'?'車両を<wbr>動かす':k==='del'?'消す':AMK[k].n}</span></button>`).join('')}</div><div id="amC"><svg role="img" aria-label="真上から見た戦う場所。押すと物を置けます"></svg></div>
    <div id="amO"><div><p>戦う場所</p><div class="g g2"><button type="button" class="amB amF" data-f="o"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M11 2h14l9 9v14l-9 9H11l-9-9V11z"/></svg>八角形</button><button type="button" class="amB amF" data-f="t"><svg viewBox="0 0 16 36" aria-hidden="true"><path d="M2 2h12v32H2z"/></svg>縦長</button></div></div><div><p>大きさ</p><div class="g">${['小','中','大'].map((n,i)=>`<button type="button" class="amB" data-s="${i}">${n}</button>`).join('')}</div></div><div><p>向き</p><div class="g g2"><button type="button" class="amB" data-a="-1">↺ 左へ</button><button type="button" class="amB" data-a="1">右へ ↻</button></div></div><button type="button" class="amB" id="amA">おまかせで置く</button><button type="button" class="amB" id="amZ">全部どける</button><button type="button" class="amB" id="amP">並びを最初に戻す</button><p id="amM" role="status"></p></div>`;document.body.append(W);
  const sv=W.querySelector('#amC svg'),KEY=()=>ARF.tall?'crawlerArenaMapL':'crawlerArenaMap';let L=[],U=[],R=[],tool='rock',size=1,sel=null,drag=null,msg='',sm=null/* つかんでいる印 */;
  const jsL=()=>JSON.stringify(L.map(o=>[o.k,+o.u.toFixed(1),+o.v.toFixed(1),o.s,+o.a.toFixed(2),+o.q.toFixed(3)])),js=()=>jsL()+'\n'+AR.pos(),back=t=>{const[a,b]=t.split('\n');L=un(a);AR.posB(b);sel=null;fresh();},fresh=()=>{AR.redraw();sm=null;},un=t=>{try{return amClean(JSON.parse(t||'[]').map(q=>({k:q[0],u:q[1],v:q[2],s:q[3],a:q[4],q:q[5]})));}catch(e){return[];}};
  const keep=()=>{try{localStorage.setItem(KEY(),jsL());}catch(e){}},push=t=>{U.push(t);if(U.length>60)U.shift();R=[];};
  const HELP=()=>tool==='mv'?(AR.marks.length?(sm?`${['●','■','▲'][sm.f]} ${sm.name}<br>`:'')+'印を引くと、戦いを始める位置が変わります。':''):tool==='del'?'押すか、なぞると消えます。':`図を押すと「${AMK[tool].n}」を置けます。置いた物は、引くと動きます。${amLow({k:tool})?'':'丘やくぼみの上にも置けます。'}`;
  const vw=()=>arVw(),mk1=()=>Math.max(1,9*vw()[2]/(sv._w||432)/13)/* 印は、小さい図でも指でねらえる大きさにする */;
  function draw(){const v=vw(),k=mk1(),ln=v[2]/432*(432/(sv._w||432)),r=sel?AMK[sel.k].r[sel.s]+4:sm?17*k:0,q=sel||sm;sv.setAttribute('viewBox',v.join(' '));
    sv.innerHTML=`${arGround()}${amPics(L)}<g opacity="${tool==='mv'?1:.8}" pointer-events="none">${AR.marks.map(m=>arMark(m,k)).join('')}</g>${q?`<rect x="${q.u-r}" y="${q.v-r}" width="${2*r}" height="${2*r}" fill="none" stroke="#2a1a08" stroke-width="${5*ln}"/><rect x="${q.u-r}" y="${q.v-r}" width="${2*r}" height="${2*r}" fill="none" stroke="#fff" stroke-width="${2.5*ln}" stroke-dasharray="${9*ln} ${6*ln}"/>`:''}`;}
  function opts(){for(const b of W.querySelectorAll('[data-t]')){const on=b.dataset.t===tool;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}for(const b of W.querySelectorAll('[data-s]')){const on=+b.dataset.s===(sel?sel.s:size);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=tool==='del'||tool==='mv';}
    for(const b of W.querySelectorAll('[data-a]'))b.disabled=!sel||amLow(sel);$('amU').disabled=!U.length;$('amR').disabled=!R.length;$('amZ').disabled=!L.length;$('amP').disabled=!/\[\[|\[0,/.test(AR.pos().replace(/\[(0,)*0\]/g,''));for(const b of W.querySelectorAll('[data-f]')){const on=b.dataset.f===arFk();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}const no=$('arGo').disabled;$('amGo').disabled=no;$('amM').innerHTML=`${msg?`<b>${msg}</b><br>`:''}${HELP()}<br>置いた数 ${L.length}／${AMAP.max}${no?'<br>戦う車両や生き物は、「戻る」で前の画面へ戻って選びます。':tool!=='mv'?'<br>■▲●は、車両と生き物が並ぶ場所です。':''}`;}
  const all=()=>{draw();opts();};
  function fit(){const b=$('amC');sv.style.width=sv.style.height='0';const one=getComputedStyle(W).gridTemplateColumns.split(' ').length===1,v=vw(),as=v[2]/v[3],hh=one?innerHeight*(innerWidth<761?.46:.58)*(as<1?1.08:1):b.clientHeight,w=Math.floor(Math.min(b.clientWidth,hh*as));sv.style.width=w+'px';sv.style.height=Math.floor(w/as)+'px';sv._w=w;}
  const at=e=>{const r=sv.getBoundingClientRect();const v=vw();return[(e.clientX-r.left)/r.width*v[2]+v[0],(e.clientY-r.top)/r.height*v[3]+v[1]];};
  // 押した所にある物。丘とくぼみは、丘・くぼみ・消すを選んでいるときだけつかめる（その上に岩を置けるように）
  const hit=p=>{const m=18*vw()[2]/(sv._w||432);let b=null,d=1e9;for(const o of L){const low=amLow(o);if(low&&!(tool==='del'||amLow({k:tool})))continue;const r=AMK[o.k].r[o.s],e=Math.hypot(o.u-p[0],o.v-p[1]);if(e<Math.max(m,r*(low?.8:1))&&e+(low?500:0)<d){d=e+(low?500:0);b=o;}}return b;};
  sv.addEventListener('pointerdown',e=>{if(drag||e.button)return;e.preventDefault();try{sv.setPointerCapture(e.pointerId);}catch(x){}const p=at(e),o=hit(p);msg='';drag={id:e.pointerId,was:js(),p0:p};
    if(tool==='mv'){sel=null;let b=null,d=1e9;for(const m of AR.marks){const e=Math.hypot(m.u-p[0],m.v-p[1]);if(e<Math.max(22*vw()[2]/(sv._w||432),mk1()*14)&&e<d){d=e;b=m;}}sm=b;if(b)drag.m=[b.u-p[0],b.v-p[1]];}
    else if(tool==='del'){sel=null;if(o)L.splice(L.indexOf(o),1);}
    else if(o){sel=o;drag.o=o;drag.d=[o.u-p[0],o.v-p[1]];}
    else if(arOct(p[0],p[1])[0]>ARE.R)sel=null;
    else if(L.length>=AMAP.max){msg=`${AMAP.max}個まで置けます`;sel=null;}
    else{const n=amClean([{k:tool,u:p[0],v:p[1],s:size,a:Math.random()*6.283,q:Math.random()}])[0];L.push(n);sel=n;drag.o=n;drag.d=[0,0];drag.mv=1;}all();});
  sv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=at(e);if(tool==='mv'){if(!sm||!drag.m||!drag.mv&&Math.hypot(p[0]-drag.p0[0],p[1]-drag.p0[1])<5*vw()[2]/(sv._w||432))return;drag.mv=1;const q=arFit([p[0]+drag.m[0],p[1]+drag.m[1]],14);sm.u=q[0];sm.v=q[1];draw();return;}if(tool==='del'){const o=hit(p);if(o){L.splice(L.indexOf(o),1);draw();}return;}if(!drag.o)return;if(!drag.mv&&Math.hypot(p[0]-drag.p0[0],p[1]-drag.p0[1])<5*vw()[2]/(sv._w||432))return;drag.mv=1;const q=amClean([Object.assign({},drag.o,{u:p[0]+drag.d[0],v:p[1]+drag.d[1]})])[0];drag.o.u=q.u;drag.o.v=q.v;draw();});
  const up=e=>{if(!drag||e.pointerId!==drag.id)return;const w=drag.was,mv=tool==='mv'&&drag.mv&&sm;if(mv&&e.type!=='pointercancel')for(const m of AR.marks)if(m.f===sm.f)AR.move(m,[m.u,m.v]);drag=null;if(e.type==='pointercancel')back(w);else if(js()!==w){push(w);keep();}all();};
  sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);sv.addEventListener('contextmenu',e=>e.preventDefault());
  $('amT').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tool=b.dataset.t;sel=null;sm=null;msg='';all();};
  const edit=f=>{const w=js();f();if(js()!==w){push(w);keep();}all();};
  $('amO').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;msg='';
    if(b.dataset.s){size=+b.dataset.s;if(sel)edit(()=>{Object.assign(sel,amClean([Object.assign({},sel,{s:size})])[0]);});else opts();}
    else if(b.dataset.a){if(sel)edit(()=>{sel.a=(sel.a+b.dataset.a*Math.PI/12+6.2832)%6.2832;});}
    else if(b.dataset.f){if(b.dataset.f===arFk())return;amSet(L);keep();arField(b.dataset.f==='t');try{L=un(localStorage.getItem(KEY()));}catch(e){L=[];}amSet(L);U=[];R=[];sel=null;fresh();fit();all();}
    else if(b.id==='amP'){edit(()=>{AR.clr();fresh();});}
    else if(b.id==='amA')edit(()=>{L=amAuto();sel=null;});else if(b.id==='amZ')edit(()=>{L=[];sel=null;});};
  const step=(A,B)=>{if(!A.length)return;B.push(js());back(A.pop());msg='';keep();all();};$('amU').onclick=()=>step(U,R);$('amR').onclick=()=>step(R,U);
  const shut=()=>{W.classList.remove('on');amSet(L);if(AR.redraw)AR.redraw();};
  $('amX').onclick=()=>{shut();$('arO').focus();};$('amGo').onclick=()=>{shut();$('arGo').click();};
  amOpen=()=>{if(!AR.on||AR.st!=='pick')return;L=AMAP.L.map(o=>({...o}));U=[];R=[];sel=null;msg='';tool=AR.marks.length?'mv':'rock';sm=null;W.classList.add('on');fit();all();};
  addEventListener('resize',()=>{if(W.classList.contains('on')){fit();draw();}});
  {const _o=arOpen;arOpen=function(){if(!AR.on)try{amSet(un(localStorage.getItem(KEY())));}catch(e){}return _o.apply(this,arguments);};}
  const O=$('arO');O.tabIndex=0;O.setAttribute('role','button');O.setAttribute('aria-label','戦う場所の図。押すと、場所と並びを変えられます');O.addEventListener('click',()=>amOpen());O.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();amOpen();}});$('arTe').onclick=()=>amOpen();
});
/* おまかせ：どちらの勢力にも同じになるよう、半分を決めて、真ん中をはさんで反対側にも置く。並ぶ場所には岩とがれきを置かない */
function amAuto(){const L=[],R=Math.random,T=ARF.tall,X=T?2.2:1/* 縦長は広いので、数を増やす */,put=(k,n)=>{for(let i=0,t=0;i<n&&t<90;t++){const s=R()<.35?0:R()<.7?1:2,r=AMK[k].r[s],u=T?(R()*2-1)*122:-R()*(amLow({k})?120:74),v=T?-R()*365:(R()*2-1)*150,o={k,u,v,s,a:R()*6.283,q:R()};if(arOct(u,v)[0]>ARE.R-14-r||Math.hypot(u,v)<r+4||L.some(q=>Math.hypot(q.u-u,q.v-v)<(amLow(q)===amLow(o)?AMK[q.k].r[q.s]+r+13:0)))continue;L.push(o,Object.assign({},o,{u:-u,v:-v,a:(o.a+Math.PI)%6.283}));i++;}};
  put('hill',Math.round((1+(R()*2|0))*X));put('dip',R()<.6?T?2:1:0);put('rock',Math.round((3+(R()*2|0))*X));put('rub',Math.round((2+(R()*2|0))*X));return amClean(L);}
