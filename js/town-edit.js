'use strict';
/* 自分で組んだ建物を街に置く画面（作者の決定 2026-12-24「案Aで、細かく設置するときは案Cになるようにする」）
   ・案A：下の棚から建物をつまんで街へ運ぶ。建てた物は体をつまむと動き、輪のつまみで回る
   ・案C（「細かく」）：左（縦長の画面では下）に真上から見た地図、右（上）に街。地図では、となりの建物と辺や向きがそろう所で止まり、10cm・1度ずつも動かせる
   ・カメラは観光モード（js/tour.js）のまま。観光の画面の部品だけを隠す。形・保存・街の家を隠す仕組みは js/my-town.js
   ・この画面は、組み立ての「街に置く」から開いたとき（crawlerTownEdit）だけ動く */
if(TOURMODE&&window.TOUR){let edit=null;try{edit=sessionStorage.getItem('crawlerTownEdit');}catch(e){}if(edit)(()=>{
 const T=TOUR,el=document.getElementById('tour'),mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;},esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 const MAXN=80,MAXT=1500000;let fine=false,fold=false,sel=null,hist=[],drag=null,guide=[],tipT=0;
 /* ---- 画面 ---- */
 const st=mk('style');st.textContent=`
 #tour.town>.p:not(#tWork){display:none!important}#tour.town #tWork{border-radius:4px;background:#1c1916;font-size:15px}
 #tour .te{position:absolute;box-sizing:border-box}#tour .te button{min-width:48px;min-height:48px}
 #teSh{left:0;right:0;bottom:0;height:calc(128px + env(safe-area-inset-bottom));padding:8px max(10px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));display:flex;gap:10px;background:#1c1916;border-top:2px solid #6a5a45;cursor:default}
 #teSh .c{flex:1;min-width:0;display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;scrollbar-width:thin}
 #teSh .b{flex:none;width:112px;height:104px;touch-action:pan-x;cursor:grab;display:flex;flex-direction:column;align-items:stretch;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
 #teSh .b img{width:112px;height:78px;object-fit:cover;pointer-events:none;border-bottom:3px solid #6a5a45}#teSh .b span{font-size:14px;line-height:24px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#teSh .b.lift{opacity:.35}
 #teSh .n{align-self:center;font-size:15px;color:var(--dim)}
 #teSh .t{flex:none;width:68px;height:104px;padding:4px;background:none;border:0;border-radius:4px;color:var(--tx);font-size:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;touch-action:manipulation}#teSh .t svg{width:42px;height:42px;fill:currentColor;pointer-events:none}
 #teSh .t:disabled{opacity:.32}#teSh .t.on{color:#201810;background:var(--ac)}#teSh .t.hot{background:var(--red);color:#fff;outline:3px solid #fff}
 #teFo{left:50%;bottom:calc(126px + env(safe-area-inset-bottom));width:104px;height:44px;margin-left:-52px;border:2px solid #6a5a45;border-bottom:0;border-radius:4px 4px 0 0;background:#1c1916;color:var(--tx);font-size:14px;padding:0}
 #tour.fold #teSh{display:none}#tour.fold #teFo{bottom:0}
 #teTo{right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));display:flex;gap:10px}#teTo button{padding:0 16px;font-size:15px;border-radius:4px;background:#1c1916}
 #teOv{inset:0;width:100%;height:100%;pointer-events:none}#teRo{width:52px;height:52px;margin:-26px 0 0 -26px;padding:6px;border-radius:50%;background:#1c1916;border:3px solid #fff2d8;color:#fff2d8;touch-action:none;cursor:grab}#teRo svg{width:100%;height:100%;fill:currentColor;pointer-events:none}
 #teMs{padding:7px 12px;font-size:15px;background:#1c1916;border:2px solid var(--red);border-radius:4px;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap}
 #teMp{display:none;overflow:hidden;background:#b99468;cursor:default;touch-action:none}#teMp canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
 #teNu{position:absolute;right:8px;bottom:8px;display:grid;grid-template-columns:48px 48px 48px;gap:8px}#teNu button{padding:9px;border-radius:4px;background:#1c1916;touch-action:manipulation}#teNu svg{width:100%;height:100%;fill:currentColor;display:block;pointer-events:none}#teNu i{font-style:normal;font-size:14px;align-self:center;justify-self:center;text-align:center;line-height:1.15;color:#1c1916;font-weight:bold}
 #tour.town #tWork{left:12px;transform:none;top:12px;bottom:auto}#tour.fine #tWork{left:calc(50% + 78px);top:72px}
 #tour.fine #teMp{display:block;left:132px;top:0;bottom:0;width:calc(50% - 66px);border-right:2px solid #6a5a45}
 #tour.fine #teSh{right:auto;top:0;width:132px;height:auto;flex-direction:column;padding:calc(8px + env(safe-area-inset-top)) 9px 8px;border-top:0;border-right:2px solid #6a5a45}#tour.fine #teSh .c{flex-direction:column;overflow-x:hidden;overflow-y:auto;touch-action:pan-y}#tour.fine #teSh .b{touch-action:pan-y}#tour.fine #teSh .t{width:112px;height:56px;flex-direction:row;gap:6px}#tour.fine #teSh .t svg{width:30px;height:30px;flex:none}#tour.fine #teFo{display:none}
 @media (max-width:700px),(orientation:portrait){
  #tour.fine #tWork,#tour.town #tWork{left:8px;top:72px}
  #tour.fine #teMp{left:0;right:0;width:auto;top:46%;bottom:calc(128px + env(safe-area-inset-bottom));border-right:0;border-top:2px solid #6a5a45}
  #tour.fine #teSh{right:0;top:auto;width:auto;height:calc(128px + env(safe-area-inset-bottom));flex-direction:row;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-right:0;border-top:2px solid #6a5a45}#tour.fine #teSh .c{flex-direction:row;overflow-x:auto;overflow-y:hidden;touch-action:pan-x}#tour.fine #teSh .b{touch-action:pan-x}#tour.fine #teSh .t{width:68px;height:104px;flex-direction:column;gap:8px}#tour.fine #teSh .t svg{width:42px;height:42px}}
 @media (max-width:520px){#teNu{left:8px;grid-template-columns:repeat(6,1fr)!important}#tour #teNu button{min-width:44px;height:48px}#teNu span:empty,#teNu>i{display:none}#teNu button[data-m="-1,0"]{order:1}#teNu button[data-m="0,-1"]{order:2}#teNu button[data-m="0,1"]{order:3}#teNu button[data-m="1,0"]{order:4}#teNu button[data-r="1"]{order:5}#teSh{gap:8px!important}#teSh .t{width:52px!important}#teSh .b,#teSh .b img{width:92px}}`;document.head.appendChild(st);
 const IC={undo:'<svg viewBox="0 0 42 42"><path d="M2 15L17 3v7h9c9 0 14 6 14 14s-5 14-14 14H9v-8h17c4 0 6-2 6-6s-2-6-6-6h-9v8z"/></svg>',
  // 解体の鉄球
  brk:'<svg viewBox="0 0 42 42"><path d="M3 2h26v5H21v9a11 11 0 1 1-6 0V7H3zM32 20l8-5-3 8zM34 29l7 1-6 5zM30 37l5 4-8 0z"/></svg>',
  // 差し金（大工の直角の物差し）
  fine:'<svg viewBox="0 0 42 42"><path fill-rule="evenodd" d="M3 3h11v25h25v11H3zM14 7h-4v2h4zM14 13h-6v2h6zM14 19h-4v2h4zM21 28v4h2v-4zM27 28v6h2v-6zM33 28v4h2v-4z"/></svg>',
  rot:'<svg viewBox="0 0 42 42"><path d="M21 5c6 0 11 3 14 8l5-3-2 15-14-6 5-3c-2-3-5-4-8-4-6 0-10 4-10 10s4 10 10 10c4 0 7-2 9-5l6 3c-3 6-9 9-15 9C11 39 4 32 4 22S11 5 21 5z"/></svg>'};
 const bt=(k,n,i)=>{const b=mk('button','t',i+`<span>${n}</span>`);b.dataset.k=k;return b;};
 const sh=mk('div','te');sh.id='teSh';const bU=bt('undo','もどす',IC.undo),bF=bt('fine','細かく',IC.fine),bX=bt('brk','こわす',IC.brk),list=mk('div','c');sh.append(bU,list,bF,bX);
 const fo=mk('button','te');fo.id='teFo';const top=mk('div','te','<button data-k="lay">配置</button><button data-k="out">書き出す</button><button data-k="x">閉じる</button>');top.id='teTo';
 const ov=document.createElementNS('http://www.w3.org/2000/svg','svg');ov.id='teOv';ov.setAttribute('class','te');ov.innerHTML='<path fill="none" stroke="#1c1916" stroke-width="7"/><path fill="none" stroke="#fff2d8" stroke-width="3"/>';
 const ro=mk('button','te',IC.rot);ro.id='teRo';ro.setAttribute('aria-label','向きを変える');const ms=mk('div','te');ms.id='teMs';ms.setAttribute('role','status');ms.hidden=ro.hidden=true;
 const mp=mk('div','te','<canvas></canvas><div id="teNu"></div>');mp.id='teMp';const cv=mp.firstChild,nu=mp.lastChild,ar=(a)=>`<svg viewBox="0 0 30 30"><path transform="rotate(${a} 15 15)" d="M15 3L27 17H19V27H11V17H3z"/></svg>`;
 nu.innerHTML=`<button data-r="-1" aria-label="左へ1度回す"><span style="display:block;height:100%;transform:scaleX(-1)">${IC.rot}</span></button><button data-m="0,-1" aria-label="上へ10cm">${ar(0)}</button><button data-r="1" aria-label="右へ1度回す">${IC.rot}</button><button data-m="-1,0" aria-label="左へ10cm">${ar(270)}</button><i>10cm<br>1度</i><button data-m="1,0" aria-label="右へ10cm">${ar(90)}</button><span></span><button data-m="0,1" aria-label="下へ10cm">${ar(180)}</button><span></span>`;
 el.append(ov,mp,ro,sh,fo,top,ms);el.classList.add('town');
 /* ---- 元に戻す・保存 ---- */
 const snap=()=>MT.P.map(p=>({id:p.id,b:p.b,x:p.x,z:p.z,h:p.h})),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function commit(f){const a=snap();f();if(same(a,snap()))return;hist.push(a);if(hist.length>60)hist.shift();mtTouch();mtSave();ui();}
 function undo(){const a=hist.pop();if(!a)return;const id=sel&&sel.id;MT.P=a.filter(p=>MT.B.has(p.b));sel=MT.P.find(p=>p.id===id)||null;mtTouch();mtSave();ui();}
 const kill=p=>{commit(()=>{MT.P=MT.P.filter(q=>q!==p);});if(sel===p)sel=null;ui();};
 function say(m,x,y){ms.textContent=m;ms.hidden=!m;if(!m)return;const w=ms.offsetWidth/2+8;ms.style.left=clamp(x,w,CW-w)+'px';ms.style.top=clamp(y,52,CH-8)+'px';clearTimeout(tipT);if(!drag)tipT=setTimeout(()=>{ms.hidden=true;},2600);}
 const why=(p,self)=>{const n=MT.P.length+(self?0:1);if(n>MAXN)return'これ以上は建てられない';let t=0;for(const q of MT.P.concat(self?[]:[p]))t+=MT.B.get(q.b).r.g[1].length/STRIDE/3;return t>MAXT&&!self?'街が重くなるので、これ以上は建てられない':mtWhy(p,self);};
 function ui(){bU.disabled=!hist.length;bX.disabled=!sel;bF.classList.toggle('on',fine);nu.hidden=!sel;fo.textContent=fold?'棚を出す':'しまう';el.classList.toggle('fold',fold&&!fine);el.classList.toggle('fine',fine);mapDirty=true;}
 function shelf(){const L=[...MT.B.values()].map(B=>B.r).sort((a,b)=>(b.t||0)-(a.t||0));list.innerHTML=L.length?'':'<p class="n">組んだ建物がまだありません</p>';for(const r of L){const b=mk('div','b',`<img alt="" src="${/^data:image\//.test(r.img||'')?esc(r.img):''}"><span>${esc(r.name)}</span>`);b.dataset.b=r.id;b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label',r.name+'を街に置く');list.append(b);}}
 /* ---- 画面の点と、街の場所 ---- */
 const eyeW=()=>[VEH.x+eye[0],VEH.y+eye[1],VEH.z+eye[2]];
 function ray(x,y){setupCam();const a=(x-CW/2+SCX)/focal,b=-(y-CH/2)/focal;return[eyeW(),norm([0,1,2].map(i=>FW[i]+RT[i]*a+UP[i]*b))];}
 function gHit(x,y){const[O,D]=ray(x,y);let a=0;for(let t=2;t<4000;t=t*1.03+.5){if(O[1]+D[1]*t<=groundH(O[0]+D[0]*t,O[2]+D[2]*t)){let b=t;for(let i=0;i<18;i++){const m=(a+b)/2;if(O[1]+D[1]*m<=groundH(O[0]+D[0]*m,O[2]+D[2]*m))b=m;else a=m;}return[O[0]+D[0]*b,O[2]+D[2]*b];}a=t;}return null;}
 const pHit=(x,y,h)=>{const[O,D]=ray(x,y),t=(h-O[1])/D[1];return D[1]<-.01&&t>0&&t<3000||D[1]>.01&&t>0&&t<300?[O[0]+D[0]*t,O[2]+D[2]*t]:null;};
 const scr=(x,y,z)=>{const e=eyeW(),d=[x-e[0],y-e[1],z-e[2]],w=d[0]*FW[0]+d[1]*FW[1]+d[2]*FW[2];if(w<.5)return null;return[CW/2-SCX+(d[0]*RT[0]+d[1]*RT[1]+d[2]*RT[2])*focal/w,CH/2-(d[0]*UP[0]+d[1]*UP[1]+d[2]*UP[2])*focal/w,w];};
 function pick(x,y){const[O,D]=ray(x,y);let best=null,bt=1e9;for(const p of MT.P){const R=mtRect(p),y0=mtGround(p)[1],y1=mtGround(p)[0]+mtBox(p)[4],dx=O[0]-R.x,dz=O[2]-R.z;let a=0,b=1e9;for(const[o,d,l,h]of[[dx*R.c+dz*R.s,D[0]*R.c+D[2]*R.s,-R.a,R.a],[-dx*R.s+dz*R.c,-D[0]*R.s+D[2]*R.c,-R.b,R.b],[O[1],D[1],y0,y1]]){if(Math.abs(d)<1e-9){if(o<l||o>h)b=-1;continue;}const t=(l-o)/d,u=(h-o)/d;a=Math.max(a,Math.min(t,u));b=Math.min(b,Math.max(t,u));}
   if(a<b&&a<bt){bt=a;best=p;}}
  if(best){for(let t=2;t<bt-2;t+=Math.max(1,t*.02))if(O[1]+D[1]*t<groundH(O[0]+D[0]*t,O[2]+D[2]*t))return null;return{p:best,y:O[1]+D[1]*bt};}
  for(const p of MT.P){const s=scr(p.x,mtGround(p)[0]+mtBox(p)[4]/2,p.z);if(s&&Math.hypot(s[0]-x,s[1]-y)<22)return{p,y:mtGround(p)[0]};}return null;}
 /* ---- となりの建物にそろえる（「細かく」のとき） ---- */
 function align(q,self){guide=[];if(!fine)return;let n=null,bd=30;for(const p of MT.P){if(p===self)continue;const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bd+mtRect(p).a){bd=d;n=p;}}if(!n)return;const A=mtRect(n),B=mtRect(q),k=Math.round((q.h-n.h)/(Math.PI/2));if(Math.abs(q.h-n.h-k*Math.PI/2)>.004)return;
  const odd=k%2!==0,a=odd?B.b:B.a,b=odd?B.a:B.b,dx=B.x-A.x,dz=B.z-A.z,u=dx*A.c+dz*A.s,v=-dx*A.s+dz*A.c,m=clamp(9/MV.s,.25,1.2),f=(v0,H,h)=>{let r=null,e=m;for(const[t,g]of[[0,0],[H-h,H],[h-H,-H],[H+h,H],[-H-h,-H]])if(Math.abs(v0-t)<e){e=Math.abs(v0-t);r=[t,g];}return r;};
  const U=f(u,A.a,a),V=f(v,A.b,b),W=(p,r)=>[A.x+p*A.c-r*A.s,A.z+p*A.s+r*A.c],du=U?U[0]-u:0,dv=V?V[0]-v:0;q.x+=du*A.c-dv*A.s;q.z+=du*A.s+dv*A.c;const L=60;if(U)guide.push([W(U[1],-L),W(U[1],L)]);if(V)guide.push([W(-L,V[1]),W(L,V[1])]);}
 function turnTo(q,h,self){if(fine){let bd=60,n=null;for(const p of MT.P)if(p!==self){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bd){bd=d;n=p;}}const s=n?n.h+Math.round((h-n.h)/(Math.PI/2))*Math.PI/2:h;q.h=Math.abs(h-s)<.07?s:h;}else{const k=Math.PI/12;q.h=Math.round(h/k)*k;}q.h=Math.atan2(Math.sin(q.h),Math.cos(q.h));}
 /* ---- 持ち運ぶ：棚から出す・建てた物を動かす・回す ---- */
 const inR=(e,r)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom,over=(n,e)=>!n.hidden&&n.offsetParent!==null&&inR(e,n.getBoundingClientRect());
 function start(e,o){drag=Object.assign({id:e.pointerId,x:e.clientX,y:e.clientY,on:false},o);clearTimeout(tipT);ms.hidden=true;}
 function lift(){const d=drag;d.on=true;MT.ghost=d.k==='new'?{b:d.b,x:1e7,z:1e7,h:lastH(),of:null}:{b:d.p.b,x:d.p.x,z:d.p.z,h:d.p.h,of:d.p};if(d.card)d.card.classList.add('lift');LAND.dirty=1;}
 const lastH=()=>MT.P.length?MT.P[MT.P.length-1].h:Math.atan2(-HSH.u[1],HSH.u[0]);
 addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;if(!d.on){const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(dx,dy)<(e.pointerType==='touch'?10:5))return;lift();}
  const g=MT.ghost,X=e.clientX,Y=e.clientY-(d.k==='new'&&e.pointerType==='touch'?34:0),onM=fine&&over(mp,e);guide=[];
  const brk=d.k!=='rot'&&d.p&&over(bX,e);bX.classList.toggle('hot',!!brk);d.brk=brk;d.off=!brk&&d.k!=='rot'&&(over(sh,e)||over(top,e));
  if(d.k==='rot'){const r=d.map?mW(X,Y):pHit(X,Y,mtGround(g)[0]);if(r){const a=Math.atan2(r[1]-g.z,r[0]-g.x);if(d.a0==null)d.a0=a-d.p.h;d.ha=a;turnTo(g,a-d.a0,d.p);}}
  else if(!brk&&!d.off){let r=null;if(onM){r=mW(X,Y);d.go=null;if(d.map)r=[r[0]+d.ox,r[1]+d.oz];}else if(d.map||d.k==='new')r=gHit(X,Y);else{r=pHit(X,Y,d.h);if(r)r=[r[0]+d.ox,r[1]+d.oz];}if(r){g.x=r[0];g.z=r[1];align(g,d.p);}}
  g.g=null;const w=brk||d.off||g.x>1e6?'':why(g,d.p);g.bad=w;mapDirty=true;if(w)say(w,X,Y-58);else ms.hidden=true;});
 function end(e,cancel){const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;const g=MT.ghost;MT.ghost=null;guide=[];bX.classList.remove('hot');if(d.card)d.card.classList.remove('lift');mapDirty=true;LAND.dirty=1;ms.hidden=true;
  if(!d.on){if(cancel)return;if(d.k==='new')drop(d.b);else if(d.k==='mv'){sel=d.p;ui();}return;}
  if(cancel||d.off||!g||g.x>1e6)return ui();if(d.brk)return kill(d.p);
  if(g.bad){say(g.bad,e.clientX,e.clientY-58);return ui();}
  commit(()=>{if(d.p){d.p.x=g.x;d.p.z=g.z;d.p.h=g.h;sel=d.p;}else add(g);});ui();}
 const add=g=>{const p={id:'p'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),b:g.b,x:g.x,z:g.z,h:g.h};MT.P.push(p);sel=p;};
 addEventListener('pointerup',e=>end(e,false));addEventListener('pointercancel',e=>end(e,true));
 // 棚の絵を押しただけのとき：見ている所の、いちばん近い置ける場所に建てる
 function drop(b){const c=fine?[MV.x,MV.z]:gHit(CW/2,(CH-(fold?0:128))/2)||[T.f[0],T.f[2]],g={b,x:0,z:0,h:lastH()};let w='';for(let i=0;i<120;i++){const r=i?2.2*Math.sqrt(i):0,a=i*2.39996;g.x=c[0]+Math.cos(a)*r;g.z=c[1]+Math.sin(a)*r;g.g=null;const v=why(g,null);if(!v){commit(()=>add(g));return ui();}if(!i)w=v;}say(w,CW/2-SCX,CH/2);}
 list.addEventListener('pointerdown',e=>{const c=e.target.closest('.b');if(!c||e.button||drag)return;start(e,{k:'new',b:c.dataset.b,card:c});});
 list.addEventListener('contextmenu',e=>e.preventDefault());list.addEventListener('dragstart',e=>e.preventDefault());
 // 街の中の建物をつまむ。建物でない所は、観光モードのカメラの操作になる。2本目の指が触れたら、運ぶのをやめてカメラへ
 el.addEventListener('pointerdown',e=>{if(e.target!==el)return;if(drag){e.stopImmediatePropagation();return;}if(e.button||e.shiftKey)return;const h=pick(e.clientX,e.clientY);if(!h){tapAt=[e.clientX,e.clientY];return;}e.stopImmediatePropagation();e.preventDefault();const r=pHit(e.clientX,e.clientY,h.y)||[h.p.x,h.p.z];sel=h.p;ui();start(e,{k:'mv',p:h.p,h:h.y,ox:h.p.x-r[0],oz:h.p.z-r[1]});},true);
 let tapAt=null;el.addEventListener('pointerup',e=>{if(tapAt&&e.target===el&&Math.hypot(e.clientX-tapAt[0],e.clientY-tapAt[1])<8&&sel){sel=null;ui();}tapAt=null;});
 ro.addEventListener('pointerdown',e=>{if(!sel||drag)return;e.preventDefault();e.stopPropagation();const r=pHit(e.clientX,e.clientY,mtGround(sel)[0]);start(e,{k:'rot',p:sel,a0:r?Math.atan2(r[1]-sel.z,r[0]-sel.x)-sel.h:null});});
 /* ---- 真上から見た地図 ---- */
 const MV={x:0,z:0,s:5};let mapDirty=true,base=null,baseK='';const pics=new Map();
 const mR=()=>mp.getBoundingClientRect(),mW=(x,y)=>{const r=mR();return[MV.x+(x-r.left-r.width/2)/MV.s,MV.z+(y-r.top-r.height/2)/MV.s];};
 const rgb=(v,k)=>`rgb(${[v%256,Math.floor(v/256)%256,Math.floor(v/65536)].map(q=>Math.min(255,Math.round(q*k))).join()})`;
 // 建物を真上から見た絵（実物の形から描く）。1m＝12点
 function pic(r){const o=pics.get(r.id);if(o&&o.g===r.g)return o;const T3=r.g[1],b=r.box,K=Math.min(12,900/Math.max(b[3]-b[0],b[5]-b[2])),c=mk('canvas');c.width=Math.ceil((b[3]-b[0])*K)+2;c.height=Math.ceil((b[5]-b[2])*K)+2;const g=c.getContext('2d'),F=[];for(let i=0;i<T3.length;i+=STRIDE*3){const ny=T3[i+4];if(ny>.15)F.push([Math.max(T3[i+1],T3[i+STRIDE+1],T3[i+STRIDE*2+1]),i,ny]);}F.sort((a,b)=>a[0]-b[0]);
  for(const[,i,ny]of F){g.fillStyle=g.strokeStyle=`rgb(${[6,7,8].map(k=>Math.min(255,Math.round(T3[i+k]*255*(.65+.45*ny)))).join()})`;g.beginPath();for(let k=0;k<3;k++)g.lineTo((T3[i+k*STRIDE]-b[0])*K+1,(T3[i+k*STRIDE+2]-b[2])*K+1);g.closePath();g.fill();g.stroke();}const q={g:r.g,c,K};pics.set(r.id,q);return q;}
 let ship=null;function shipPic(){if(ship)return ship;const c=mk('canvas'),R=HSH.c.r+120,n=ship=c;c.width=c.height=Math.ceil(R);const g=c.getContext('2d');g.fillStyle='rgba(58,55,52,.86)';for(let j=0;j<c.width;j++)for(let i=0;i<c.width;i++)if(hshOver(HSH.c.x-R+i*2,HSH.c.z-R+j*2,0,1e5))g.fillRect(i,j,1,1);n.R=R;return n;}
 function mapDraw(){const w=mp.clientWidth,h=mp.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(w*D)||cv.height!==Math.round(h*D)){cv.width=Math.round(w*D);cv.height=Math.round(h*D);baseK='';}
  const c=HSH.c,H=c.HI,k=[MV.x,MV.z,MV.s,H&&H.mt,H&&H.ok,w,h].join();const tf=g=>g.setTransform(D*MV.s,0,0,D*MV.s,D*(w/2-MV.x*MV.s),D*(h/2-MV.z*MV.s));
  if(k!==baseK){baseK=k;if(!base)base=mk('canvas');base.width=cv.width;base.height=cv.height;const g=base.getContext('2d');g.fillStyle='#b99468';g.fillRect(0,0,base.width,base.height);tf(g);const X=w/2/MV.s+75,Z=h/2/MV.s+75;
   if(H&&H.ok)for(const q of H.C.values()){if(Math.abs(q.x-MV.x)>X||Math.abs(q.z-MV.z)>Z)continue;for(const[ai,l]of q.L){const a=H.A[ai];if(a.sty==='yd'&&MV.s<4)continue;for(let i=0;i<l.length;i+=HSI){const d=a.d*l[i+4],b=a.w*l[i+6];g.save();g.translate(l[i],l[i+2]);g.rotate(-l[i+3]);if(a.sty==='tree'){g.fillStyle='#66703f';g.beginPath();g.arc(0,0,Math.max(d,b)/2,0,7);g.fill();}else{g.fillStyle=rgb(l[i+8],.62);g.fillRect(-d/2,-b/2,d,b);const e=Math.min(.35,d*.1);g.fillStyle=rgb(l[i+8],.9+.12*Math.sin(l[i+10]*99));g.fillRect(-d/2+e,-b/2+e,d-e*2,b-e*2);}g.restore();}}}
   g.strokeStyle='#4a3d30';g.lineWidth=7;g.beginPath();for(let i=0;i<=180;i++){const a=i/90*Math.PI,r=HSH.rE(a);g.lineTo(c.x+Math.cos(a)*r,c.z+Math.sin(a)*r);}g.stroke();const s=shipPic();g.imageSmoothingEnabled=true;g.drawImage(s,c.x-s.R,c.z-s.R,s.width*2,s.height*2);}
  const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);tf(g);const px=1/MV.s;
  for(const p of mtList()){const B=MT.B.get(p.b);if(!B||Math.abs(p.x)>1e6)continue;const q=pic(B.r),b=B.r.box,on=p===sel||p===MT.ghost;g.save();g.translate(p.x,p.z);g.rotate(p.h);g.drawImage(q.c,b[0]-1/q.K,b[2]-1/q.K,q.c.width/q.K,q.c.height/q.K);g.lineWidth=(on?4:2)*px;g.strokeStyle=p.bad?'#e05a4a':on?'#fff2d8':'#1c1916';g.strokeRect(b[0],b[2],b[3]-b[0],b[5]-b[2]);if(p.bad){g.fillStyle='rgba(200,40,20,.45)';g.fillRect(b[0],b[2],b[3]-b[0],b[5]-b[2]);}g.restore();}
  g.strokeStyle='#1c1916';g.lineWidth=2*px;g.setLineDash([7*px,6*px]);for(const[a,b]of guide){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();}g.setLineDash([]);
  const s=MT.ghost||sel;if(s&&Math.abs(s.x)<1e6){const a=hAng(s),R=hRad(s);g.strokeStyle='#fff2d8';g.lineWidth=2.5*px;g.beginPath();g.arc(s.x,s.z,R,0,7);g.stroke();g.fillStyle='#1c1916';g.beginPath();g.arc(s.x+Math.cos(a)*R,s.z+Math.sin(a)*R,15*px,0,7);g.fill();g.stroke();}
  // 見ている所：目の場所と、見ている向き
  const e=eM();g.save();g.translate(...e);g.rotate(Math.atan2(-Math.cos(T.yaw),-Math.sin(T.yaw)));g.scale(px,px);g.fillStyle='#1c1916';g.strokeStyle='#fff2d8';g.lineWidth=2.5;g.beginPath();g.moveTo(34,0);g.lineTo(8,-13);g.lineTo(8,13);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(0,0,11,0,7);g.fill();g.stroke();g.restore();}
 const hAng=s=>drag&&drag.k==='rot'&&drag.ha!=null?drag.ha:s.h+.6,hRad=s=>{const R=mtRect(s);return Math.max(Math.hypot(R.a,R.b)+1,46/MV.s);};
 // 目の印は、地図の外にあるときは縁に寄せて、いつもつまめるようにする
 const eM=()=>{const w=mp.clientWidth/2/MV.s,h=mp.clientHeight/2/MV.s,m=24/MV.s;let x=clamp(T.x,MV.x-w+m,MV.x+w-m),z=clamp(T.z,MV.z-h+m,MV.z+h-m);if(!nu.hidden){const r=mR(),n=nu.getBoundingClientRect(),l=MV.x+(n.left-r.left-r.width/2)/MV.s-m,k=MV.z+(n.top-r.top-r.height/2)/MV.s-m;if(x>l&&z>k){if(l>MV.x-w+m*2)x=l;else z=k;}}/* 動かすボタンの下に隠さない */return[x,z];};
 const MP=new Map();let pin=0,eyeD=null;
 cv.addEventListener('pointerdown',e=>{if(e.button||drag)return;e.preventDefault();const[x,z]=mW(e.clientX,e.clientY),nr=(a,b,r)=>Math.hypot(x-a,z-b)*MV.s<r;
  if(!MP.size){if(sel){const a=hAng(sel),R=hRad(sel);if(nr(sel.x+Math.cos(a)*R,sel.z+Math.sin(a)*R,26))return start(e,{k:'rot',p:sel,map:1,a0:a-sel.h});}
   for(let i=MT.P.length-1;i>=0;i--){const p=MT.P[i];if(mtIn(mtRect(p),x,z,0)||nr(p.x,p.z,18)){sel=p;ui();return start(e,{k:'mv',p,map:1,ox:p.x-x,oz:p.z-z});}}
   const m=eM();if(nr(m[0],m[1],26)){eyeD=[T.x-x,T.z-z];if(m[0]!==T.x||m[1]!==T.z)eyeD=[0,0];}}
  try{cv.setPointerCapture(e.pointerId);}catch(x){}MP.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);pin=0;});
 const mClamp=()=>{const c=HSH.c,R=c.r+420,d=Math.hypot(MV.x-c.x,MV.z-c.z);if(d>R){MV.x=c.x+(MV.x-c.x)/d*R;MV.z=c.z+(MV.z-c.z)/d*R;}MV.s=clamp(MV.s,.32,40);mapDirty=true;};
 const mZoom=(k,x,y)=>{const a=mW(x,y);MV.s=clamp(MV.s*k,.32,40);const b=mW(x,y);MV.x+=a[0]-b[0];MV.z+=a[1]-b[1];mClamp();};
 cv.addEventListener('pointermove',e=>{const p=MP.get(e.pointerId);if(!p)return;if(eyeD&&MP.size===1){const[x,z]=mW(e.clientX,e.clientY),dx=x+eyeD[0]-T.x,dz=z+eyeD[1]-T.z;T.f[0]+=dx;T.f[2]+=dz;T.f[1]=groundH(T.f[0],T.f[2])+3;mapDirty=true;return;}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(MP.size>1){const[a,b]=[...MP.values()],d=Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]));if(pin)mZoom(d/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=d;}MV.x-=dx/MV.s/MP.size;MV.z-=dy/MV.s/MP.size;mClamp();});
 const mUp=e=>{const p=MP.get(e.pointerId);if(!p)return;MP.delete(e.pointerId);pin=0;if(!eyeD&&e.type==='pointerup'&&!MP.size&&Math.hypot(p[0]-p[2],p[1]-p[3])<6&&sel){sel=null;ui();}eyeD=null;};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,mUp);
 mp.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();mZoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016),e.clientX,e.clientY);},{passive:false});sh.addEventListener('wheel',e=>e.stopPropagation());mp.addEventListener('contextmenu',e=>e.preventDefault());
 nu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sel)return;const p=sel,o={b:p.b,x:p.x,z:p.z,h:p.h};if(b.dataset.m){const[a,c]=b.dataset.m.split(',').map(Number);o.x+=a*.1;o.z+=c*.1;}else o.h+=b.dataset.r*Math.PI/180;const w=why(o,p),r=mR();if(w)return say(w,r.left+r.width/2,r.bottom-190);commit(()=>{p.x=o.x;p.z=o.z;p.h=o.h;});});
 /* ---- ボタン ---- */
 function setFine(on){fine=on;if(on){const c=sel||{x:T.f[0],z:T.f[2]};MV.x=c.x;MV.z=c.z;ui();MV.s=clamp(mp.clientWidth/90,3,9);mClamp();}ui();saveUi();}
 const saveUi=()=>mtTx('t',s=>s.put({id:'_ui',fine,fold})).catch(()=>{});
 bU.onclick=undo;bX.onclick=()=>sel&&kill(sel);bF.onclick=()=>setFine(!fine);fo.onclick=()=>{fold=!fold;ui();saveUi();};
 top.onclick=e=>{const k=(e.target.dataset||{}).k;if(k==='lay')layEdit(true);else if(k==='x'){try{sessionStorage.setItem('crawlerMode','build');for(const q of['crawlerTownEdit','crawlerTownPick','crawlerTour'])sessionStorage.removeItem(q);}catch(x){}location.reload();}
  else if(k==='out'){const U=new Set(MT.P.map(p=>p.b));gSaveFile(`街の建物_${MT.city}.json`,{kind:'crawler-town',v:1,city:MT.city,P:snap(),B:[...U].map(id=>{const r=MT.B.get(id).r;return{id,name:r.name,data:r.data};})});}};
 // キーは観光モードが先に受け取るので、そこから呼んでもらう。使ったときは true を返す
 T.key=e=>{const c=e.target.closest&&e.target.closest('#teSh .b');if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ')undo();else if((e.code==='Delete'||e.code==='Backspace')&&sel&&!drag)kill(sel);else if(e.code==='Escape'&&drag)end({pointerId:drag.id},true);else if(c&&(e.code==='Enter'||e.code==='Space')&&!e.repeat)drop(c.dataset.b);else return false;e.preventDefault();return true;};
 /* ---- 毎コマ ---- */
 const wide=()=>innerWidth>700&&innerWidth>innerHeight;
 {const _s=setupCam;setupCam=function(){if(!fine)return _s();if(wide()){_s();SCX=-Math.round(CW/4+33);}else{const p=T.pitch,f=Math.max(CH,CW*.62)*TN.camZ;T.pitch=p+Math.atan(CH*.27/f);_s();T.pitch=p;}};}
 let mk0='';{const _f=frame;frame=function(dt){_f(dt);const s=MT.ghost||sel,P=ov.children;let d='';const hid=!s||Math.abs(s.x)>1e6||drag&&(drag.brk||drag.off);if(!hid){const y=mtGround(s)[0]+.3,c=scr(s.x,y,s.z);if(c){const R0=mtRect(s),R=Math.max(Math.hypot(R0.a,R0.b)+1.2,58*c[2]/focal);let on=false;for(let i=0;i<=48;i++){const a=i/24*Math.PI,q=scr(s.x+Math.cos(a)*R,y,s.z+Math.sin(a)*R);if(!q){on=false;continue;}d+=(on?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1);on=true;}
     const a=drag&&drag.k==='rot'&&drag.ha!=null?drag.ha:Math.PI/2-T.yaw-.75,q=scr(s.x+Math.cos(a)*R,y,s.z+Math.sin(a)*R),lo=fine&&wide()?mR().right+30:30,hi=fine&&!wide()?mR().top-30:fold||fine?CH-30:CH-160;ro.hidden=!q||MT.ghost&&!(drag&&drag.k==='rot')||q[0]<lo||q[0]>CW-30||q[1]<30||q[1]>hi;if(q){ro.style.left=q[0]+'px';ro.style.top=q[1]+'px';}}}
   if(!d)ro.hidden=true;for(const p of P){p.setAttribute('d',d);}P[1].setAttribute('stroke',s&&s.bad?'#e05a4a':'#fff2d8');P[1].setAttribute('stroke-dasharray',s&&s.bad?'10 8':'');
   if(fine){const k=[T.x,T.z,T.yaw,MT.ver,HSH.c.HI&&HSH.c.HI.mt].join();if(mapDirty||k!==mk0){mk0=k;mapDirty=false;mapDraw();}}};}
 /* ---- 始まり ---- */
 let first=false;try{first=sessionStorage.getItem('crawlerTownPick')!=null;sessionStorage.removeItem('crawlerTownPick');}catch(e){}/* 「街に置く」から来たときは街の近くから。読み込み直しでは、前に見ていた所のまま */
 afterLoad(async()=>{for(let i=0;i<100&&!MT.ready&&!MT.err;i++)await new Promise(r=>setTimeout(r,50));if(MT.err)say(MT.err,CW/2,CH/2);try{const u=(await mtAll('t')).find(q=>q.id==='_ui');if(u){fold=!!u.fold;fine=!!u.fine;}}catch(e){}
  const c=HSH.c;if(first||T.d>700||Math.hypot(T.f[0]-c.x,T.f[2]-c.z)>c.r+500){const p=MT.P[MT.P.length-1]||{x:c.x-60,z:c.z+80},pi=.42,D=95;T.go(p.x+Math.sin(.6)*Math.cos(pi)*D,p.z+Math.cos(.6)*Math.cos(pi)*D,Math.sin(pi)*D,.6,pi,D);}
  shelf();if(fine)setFine(true);ui();});
 window.TEDIT={get sel(){return sel;},set sel(p){sel=p;ui();},pick,gHit,scr,setFine,undo,MV,get fine(){return fine;},get hist(){return hist.length;}};
})();}
