'use strict';
/* ==== 街の物件の画面（作者が選択 2026-12-24：配置案1「空から見て、家を押す」。中身は js/town-prop.js） ====
   街の画面の「物件」で開く → 街を空から見下ろし、売り家に値札が立つ → 押すと下に中身と「買う」
   自分の物件を押すと、右に「物件と荷」（店番・売る物・車両・積み下ろし）、下に建て替える建物の列が出る
   画面の入れ物・カメラ・指の動きは荒野の基地（js/base-ui.js）の物を使う。BU.step='town' の間、BU.T の関数が呼ばれる */
(()=>{
 if(BUILDMODE||TOURMODE||!BU.ui)return;
 const U={c:null,sel:null,pick:null,buy:false,gv:null,tags:[],arm:0,mine:null,busy:'',ready:false},{ui,go,bar,pk}=BU,mk=(t,id,h)=>{const e=document.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;return e;};
 document.head.appendChild(mk('style',null,`
#tpInfo{display:none;flex:0 1 640px;min-width:0;min-height:72px;gap:12px;align-items:center;background:#1c1916;border:2px solid #6a5a45;border-radius:4px;padding:5px 10px;box-sizing:border-box;font-size:15px;line-height:1.35}#baUi.twn #tpInfo{display:flex}#tpInfo canvas{width:92px;height:58px;flex:none}#tpInfo div{min-width:0;flex:1}#tpInfo b{font-size:17px;color:#f0a83c}#tpInfo span{display:block}#tpInfo .bad{color:#ff9a78}#baUi #tpInfo button{flex:none;padding:0 14px}
#tpInfo i{display:block;height:10px;background:#6a5a45;margin-top:5px}#tpInfo i u{display:block;height:100%;background:#f0a83c}
#baUi .tpT{position:absolute;display:none;top:max(10px,env(safe-area-inset-top));height:48px;box-sizing:border-box}#baUi.twn .tpT{display:block}#baUi.twn #baBack{top:auto;bottom:max(10px,env(safe-area-inset-bottom));height:72px;padding:0 10px}#baUi.twn #baBack::before{content:'◀ '}#baUi.twn #baBar{left:calc(max(10px,env(safe-area-inset-left)) + 84px)}#baUi #tpTo{left:max(10px,env(safe-area-inset-left));padding:0 14px}#baUi #tpCr{right:max(10px,env(safe-area-inset-right));background:#1c1916;border:2px solid #6a5a45;border-radius:4px;padding:0 14px;line-height:44px;font-size:16px;font-weight:700;white-space:nowrap}#baUi.twn.own #tpCr{right:calc(max(10px,env(safe-area-inset-right)) + 84px)}
#baUi.twn #baMs{top:calc(max(10px,env(safe-area-inset-top)) + 60px);z-index:2}#baUi.twn{cursor:grab}#baUi.twn #baBar .tl{display:none}
#baCrew .q{display:grid;grid-template-columns:124px minmax(0,1fr) 76px;gap:10px;align-items:center;padding:3px 0;font-size:14px}#baCrew .q i{display:block;height:12px;background:#3a332b}#baCrew .q i u{display:block;height:100%;background:#f0a83c}#baCrew .q span{text-align:right;white-space:nowrap}#baUi #baCrew .q button{line-height:1.2}#baUi #baCrew .q [aria-pressed=true]{background:#f0a83c;color:#1c1712;border-color:#f4ead6;font-weight:700}#baCrew .nt{font-size:14px;padding:4px 0}
@media(min-width:701px){#baUi.twn.men #baPick{right:calc(min(480px,100vw - 20px) + 24px)}}
@media(max-width:600px){#tpInfo canvas{display:none}#tpInfo{font-size:13px;padding:5px 8px;gap:6px}#tpInfo b{font-size:15px}#baUi #tpInfo button{padding:0 8px;font-size:13px}#baUi.twn.own #tpCr{display:none}#baUi #tpTo{padding:0 10px}#baUi #tpCr{padding:0 10px;font-size:15px}}`));
 const info=mk('div','tpInfo'),to=mk('button','tpTo'),cr=mk('div','tpCr');to.type='button';to.className=cr.className='tpT';bar.insertBefore(info,bar.firstChild);ui.append(to,cr);
 const NM={s:'小',m:'中',l:'大'},m2=o=>Math.round(o.l*o.w)+'㎡',own=()=>BA.T.filter(p=>p.c===U.c.name),sale=()=>tpSale(U.c.name),t1=v=>Math.round(v*10)/10;
 const has=(n,b)=>{const d=PX.prop.size[n];return['寝床'+(b!=null?b:d[3]),'倉庫'+d[4]+'t',d[5]?'店番':'',n==='l'?`車両${PX.prop.cars}台`:''].filter(Boolean).join('・');};
 const title=o=>(o.tp?tpDone(o)?'':'直している ':o.r?'廃屋・':'')+NM[o.n]+' '+m2(o)+(typeof smAt==='function'&&smAt(o.id)?'　'+SHM.name[smAt(o.id).k]+'の見本':'');
 const idOf=o=>o.tp?o.b||tpTag(o.y,o.l,o.w):tpTag(o.y,o.l,o.w)+(o.r?':r':'');
 /* ---- 開く・閉じる ---- */
 function open(c){if(BU.on||!DRIVE.on||TC.on||CB.on)return;closeCity();BU.on=true;BU.step='town';BU.b=BU.tp=null;BU.D=[];BU.hist=[];BU.sel=BU.line=null;U.c=c;U.sel=U.pick=null;U.buy=false;U.ready=false;VEH.v=0;driving=false;DPAD.clear();document.body.classList.add('basing');ui.classList.remove('look');ui.classList.add('twn');if(innerWidth>700)BU.sideOn(true);ui.style.display='block';
  Object.assign(BU.cam,{x:VEH.x,z:VEH.z,y:groundH(VEH.x,VEH.z),yaw:cam.yaw-VEH.h,p:.7,d:90});BU.to={x:c.x,z:c.z,d:700*Math.max(1,.8*CH/CW),p:1.05};paint();}
 function off(){BU.step='';ui.classList.remove('twn','own');BU.tp=null;U.sel=null;}
 function back(){if(U.busy)return;if(U.buy){U.buy=false;U.gv=null;return paint();}const c=U.c;BU.close();openCity(c);}
 function sel(o,far){U.sel=o;BU.tp=o&&o.tp?o:null;U.pick=null;U.buy=false;U.gv=null;U.arm=0;if(o){const d=far?300:clamp(BU.cam.d,60,130)*(CH>CW?1.25:1),y=BU.cam.yaw;let m=0;if(o.tp&&tpDone(o)&&innerWidth>700&&BU.sideOn())m=240*CW/cv.getBoundingClientRect().width*d/focal;/* 右の表に隠れない所へ */BU.to={x:o.x+Math.cos(y)*m,z:o.z-Math.sin(y)*m,d,p:.95};}paint();}
 function next(){const L=sale()||[];if(!L.length)return;const O=L.slice().sort((a,b)=>a.price-b.price||a.x-b.x),i=O.findIndex(o=>U.sel&&o.id===U.sel.id);sel(O[(i+1)%O.length]);}
 /* ---- 下の帯 ---- */
 let iK='',pK='';
 function setInfo(h,id){const k=h+id;if(k===iK)return;iK=k;info.innerHTML=(id?'<canvas width="184" height="116"></canvas>':'')+h;if(id){const v=info.querySelector('canvas');requestAnimationFrame(()=>bahPic(id,v));}}
 const btn=(t,dis,two)=>{go.style.display=t?'':'none';go.textContent=t||'';go.disabled=!!dis;go.classList.toggle('two',!!two);};
 function paint(){if(!BU.on||BU.step!=='town')return;const o=U.sel,p=BU.tp,A=sale(),mine=own();if(p){const d=tpDone(p);if(U.dn===p.id&&d){U.dn='';return sel(p);/* できあがったら、表に隠れない所へ寄せ直す */}U.dn=d?'':p.id;}ui.classList.toggle('own',!!p&&tpDone(p));cr.textContent='所持金 '+Math.floor(CR).toLocaleString()+' Cr';
  to.style.display=(p?(A&&A.length):mine.length)?'':'none';to.textContent=p?'売り家を見る':'自分の物件';
  if(U.busy){btn(U.busy,1);}
  else if(!A){setInfo('<div><b>街を組み立てています</b></div>','');btn('');}
  else if(!o){setInfo(`<div><b>${U.c.name}の売り家 ${A.length}軒</b><span>値札を押すと、中身が見られます</span></div>${A.length?'<button data-n="1">安い順に見る</button>':''}`,'');btn('');}
  else if(!p){const n=tpNeed(o),sh=CR<o.price;setInfo(`<div><b>${title(o)}</b><span class="${sh?'bad':''}">${ecCr(o.price)}${n?` ＋ 建材 ${n}t`:''}${sh?'　'+tpShort(o.price):''}</span><span>${o.r?'直すと ':''}${has(o.n)}</span></div><button data-n="1">次の売り家</button>`,idOf(o));btn('買う',sh);}
  else if(!tpDone(p)){const n=bahNeed(p.b),lack=n-p.m,hv=(p.st||0)+(INV.mat||0);setInfo(`<div><b>${tpOwn(p)?'建て替えている '+NM[p.n]+' '+m2(p):title(p)}</b><span>建材 ${t1(p.m)}／${n}t${lack>.05?hv>.005?`　車両に ${t1(hv)}t`:'　<em class="bad" style="font-style:normal">車両に建材がありません</em>':''}</span><span>${p.m>0?`できた所 ${Math.floor(p.p*100)}%（街に止まっている間に進みます）`:''}</span><i><u style="width:${Math.round(p.p*100)}%"></u></i></div>${p.m>0?'':'<button data-x="1">手放す</button>'}`,idOf(p));lack>.0005?btn('建材を\n入れる',!(hv>1e-6),1):btn('');}
  else{const c=p.C[0],n=U.pick!=null?cost(U.pick):0;setInfo(`<div><b>${title(p)}</b><span>${has(p.n,tpBeds(p))}</span><span>${c?c.name+'：'+tpState(p)[1]:''}</span></div>`,idOf(p));
   if(U.buy){const q=U.gv&&BAV.Q.get(U.gv),w=q&&wBuy(q);btn(q?'買う\n'+ecCr(q.price):U.gv?'調べています':'車両を\n選ぶ',!q||w,1);}else if(U.pick!=null)btn('建て替える'+(n?`\n建材 ${n}t`:''),wSwap(U.pick),1);else btn('');}
  strip();if(BU.side)BU.side();}
 /* ---- 建て替える建物の列と、買う車両の列 ---- */
 const cost=id=>id?bahNeed(id):BU.tp.r?bahNeed(tpTag(BU.tp.y,BU.tp.l,BU.tp.w)):0;
 const cur=p=>!tpOwn(p)?'':p.b.startsWith('p_')?p.b:(B=>B?'u_'+B.r.id:null)([...MT.B.values()].find(B=>p.b==='b_'+B.r.id+'_'+(B.r.t||0)));
 function wSwap(id){const p=BU.tp;return p.v&&p.v.length?'車両が停まっています':p.C.length?'店番がいます':bwUse(p)>.0005?'倉庫に荷があります':id&&tpFit(p,id)==null?'この土地には大きすぎます':'';}
 const wBuy=q=>{const p=BU.tp;if((p.v||[]).length>=PX.prop.cars)return`${PX.prop.cars}台までです`;const f=pvFit(p,q.box);return typeof f==='string'?f:CR<q.price?tpShort(q.price):'';};
 function strip(){const p=BU.tp,on=p&&tpDone(p)&&!U.busy;let k='';if(on)k=U.buy?'b'+garageList().map(v=>v.id):'s'+p.id+p.b+[...MT.B.keys()];if(k!==pK){pK=k;pk.innerHTML='';pk.scrollLeft=0;if(on&&U.buy){BU.card('c','back',null,'もどる');const G=garageList().filter(v=>!mtIsB(v.data));for(const v of G)BU.card('g',v.id,v.img,v.name,'約'+ecCr(bpCost(v.data)));if(!G.length)pk.appendChild(mk('span',null,'車庫に車両がありません'));}
   else if(on){const L=[''];if(p.n==='l')L.push(tpPark(p));for(const B of[...MT.B.values()].map(B=>B.r).sort((a,b)=>(b.t||0)-(a.t||0)))L.push('u_'+B.id);
    if(tpOwn(p)){const r=BU.card('c','rot',null,'向きを変える');r.querySelector('svg').innerHTML='<path d="M24 7A17 17 0 1 1 8 18L3 17L11 6L17 18L13 19A12 12 0 1 0 24 12Z"/>';}
    if(L.length>1||tpOwn(p))for(const id of L){const u=id&&bahOf(id),b=BU.card('bd',id||'home',u&&u.r.img&&/^data:image\//.test(u.r.img)?u.r.img:null,id?u.r.name:'街の家',id===cur(p)?'今の建物':(n=>n?'建材 '+n+'t':'無料')(cost(id))),s=b.querySelector('svg');if(s){const v=mk('canvas');v.width=200;v.height=124;s.replaceWith(v);requestAnimationFrame(()=>bahPic(id||tpTag(p.y,p.l,p.w),v));}}}}
  pk.style.display=on&&pk.children.length?'flex':'none';for(const b of pk.children)if(b.dataset)b.setAttribute('aria-pressed',U.buy?!!U.gv&&b.dataset.g===U.gv:b.dataset.bd!=null&&(b.dataset.bd==='home'?'':b.dataset.bd)===(U.pick!=null?U.pick:cur(p)));}
 function pick(b){const p=BU.tp,d=b.dataset;if(!p||U.busy)return;if(d.c==='back'){U.buy=false;U.gv=null;}else if(d.c==='rot'){const w=p.v&&p.v.length?'車両が停まっています':'';if(w)BU.say(w);else{p.t=((p.t||0)+2)%4;TPV++;baSave();LAND.dirty=1;}}
  else if(d.g){U.gv=d.g;const w=()=>{const q=BAV.Q.get(d.g),y=q&&wBuy(q);if(y)BU.say(y);};if(!BAV.Q.has(d.g))setTimeout(()=>{if(U.gv!==d.g||!BU.on||BU.step!=='town')return;if(!pvQuote(d.g)){U.gv=null;BU.say('この車両は組み立てられませんでした');}paint();w();},60);else w();}
  else if(d.bd!=null){const id=d.bd==='home'?'':d.bd;U.pick=id===cur(p)?null:id;if(U.pick!=null){const w=wSwap(id);if(w)BU.say(w);}}paint();}
 /* ---- 右下の大きいボタン ---- */
 async function run(t,f){U.busy=t;paint();await new Promise(r=>setTimeout(r,60));let w='';try{w=await f();}catch(e){console.error(e);w='うまくいきませんでした';}U.busy='';pK=iK='';if(BU.on&&BU.step==='town'){paint();if(w)BU.say(w);}return w;}
 const lot=p=>({x:p.x,z:p.z,A:[p]});
 function doGo(){const o=U.sel,p=BU.tp;if(!o||U.busy||BAV.busy)return;let y='';
  if(!p){y=tpBuy(o);if(!y){const q=BA.T.find(q=>q.id===o.id);sel(q);if(!tpDone(q)&&(INV.mat||0)<.01)BU.say('建材を運んでくると、直せます');}}
  else if(!tpDone(p))y=tpFeed(p);
  else if(U.buy){const id=U.gv;if(id)run('届けています',async()=>{const w=await pvBuy(lot(p),p,id);if(!w){U.buy=false;U.gv=null;}return w;});return;}
  else if(U.pick!=null){y=tpSwap(p,U.pick);if(!y){U.pick=null;if(!tpDone(p)&&(p.st||0)+(INV.mat||0)>1e-6)y=tpFeed(p);}}
  if(y)BU.say(y);paint();}
 function sell(p){const y=tpSellWhy(p);if(y)return y;if(!U.arm){U.arm=1;setTimeout(()=>{if(U.arm){U.arm=0;paint();}},5000);return ecCr(tpBack(p)+Math.floor(p.till))+' で手放します。もう一度押すと決まります';}U.arm=0;const w=tpSell(p);if(w)return w;U.sel=BU.tp=null;return'手放しました';}
 info.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.n)next();else if(b.dataset.x){const y=sell(BU.tp);BU.say(y);paint();}});
 to.onclick=()=>{if(BU.tp){sel(null);BU.to={x:U.c.x,z:U.c.z,d:700*Math.max(1,.8*CH/CW),p:1.05};paint();}else{const L=own(),i=(L.findIndex(p=>p.id===U.mine)+1)%L.length;U.mine=L[i].id;sel(L[i]);}};
 /* ---- 右の表「物件と荷」 ---- */
 function make(p,F){const c=p.C[0],e=F.esc,ct=p.c;let h='<h4>店番</h4>';
  if(!tpShop(p))h+='<div class="nt">小さな家には店を出せません</div>';
  else if(c){const s=tpState(p);h+=`<div class="r v" style="border:0">${F.face(c)}<div class="n"><b>${e(c.name)}</b><small class="${s[0]?'':'bad'}">${s[1]}</small></div><button data-b="0">乗る</button></div>${p.till>=1?`<div class="nt">売り上げ ${ecCr(Math.floor(p.till))}（次に街へ入ると受け取ります）</div>`:''}`;}
  else h+=!crew.length?'<div class="nt">車両に人がいません</div>':crew.map((c,i)=>{const y=tpStayWhy(p,c);return`<div class="r v">${F.face(c)}<div class="n"><b>${e(c.name)}</b><small>${y||(skillLv(c,'acct')?'経理の腕前 '+skillLv(c,'acct'):JOBS[c.best].name+'が得意')}</small></div><button data-s="${i}" ${y?'disabled':''}>任せる</button></div>`;}).join('');
  if(tpShop(p)){const K=[...new Set(Object.keys(p.S||{}).concat(Object.keys(p.sl).filter(k=>p.sl[k])))].filter(k=>RES[k]&&sellPrice(ct,k)>0);h+='<h4>売る物<span>満額で売れる残り</span></h4>'+(K.length?K.map(k=>{const f=ecFull(ct,k),m=PXF.full(ct,k);return`<div class="q"><button data-t="sl:${k}" aria-pressed="${!!p.sl[k]}">${RES[k].name}</button><i><u style="width:${m==null?100:Math.round(clamp(f/m,0,1)*100)}%"></u></i><span>${m==null?'いつでも':qtyS(k,f)}</span></div>`;}).join(''):'<div class="nt">倉庫に荷を入れると、ここで選べます</div>');}
  if(p.n==='l')h+=`<h4>車両<span>${(p.v||[]).length}／${PX.prop.cars}台</span></h4>`+(p.v||[]).map((v,i)=>{const w=pvWhy(null,p,v),r=pvR(v);return`<div class="r v">${r&&r.img&&/^data:image\//.test(r.img)?`<img alt="" style="border-radius:4px" src="${r.img}">`:'<div></div>'}<div class="n"><b>${e(v.n||'車両')}</b><small class="bad">${w}</small></div><button data-t="ride:${i}" ${w?'disabled':''}>乗る</button></div>`;}).join('')+`<div class="ch"><button data-t="car:1" ${(p.v||[]).length>=PX.prop.cars?'disabled':''}>車両を買って置く</button></div>`;
  h+=`<h4>積み下ろし<span class="${bwRoom(p)<.01?'bad':''}">倉庫 ${t1(bwUse(p))}／${Math.round(bwCap(p))}t</span></h4><div class="s" style="border:0"><span></span><span>車両</span><span></span><span>倉庫</span></div>${F.rows(p)}`;
  return h+`<div class="f"><button data-z="1">泊まる（8時間）</button><button data-t="sell:1">${U.arm?'もう一度押すと手放す':'手放す'}</button></div>`;}
 function act(p,t){const[k,v]=t.split(':');if(U.busy)return'';if(k==='sl'){p.sl=Object.assign({},p.sl);if(p.sl[v])delete p.sl[v];else p.sl[v]=1;return'';}if(k==='sell')return sell(p);if(k==='car'){U.buy=true;U.gv=null;U.pick=null;if(innerWidth<=700)BU.sideOn(false);return'';}
  if(k==='ride'){const o=p.v[+v];if(o)run('乗り換え中',()=>pvRide(lot(p),p,o));}return'';}
 /* ---- 街の上に描く：売り家の値札と、自分の物件の印 ---- */
 const top=o=>{const B=o.b||o.r?bahOf(idOf(o)):null;return groundH(o.x,o.z)+(B?B.r.box[4]:o.y[1]*3.2+.6);};
 function over(g){const w=innerWidth,h=innerHeight,A=sale();if(!A)return;if(!U.ready){U.ready=true;const L=own();if(L.length&&!U.sel)to.onclick();else paint();}
  const T=[],hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],s0=U.sel;U.tags=T;if(s0){BU.lineOn(g,BU.corners(s0),true,null);BU.ink(g,4,'#f0a83c');}
  const Q=own().concat(A).map(o=>{const k=o.hy||0;if(!k)Object.defineProperty(o,'hy',{value:top(o),configurable:true,writable:true});const q=BU.scr(o.x,o.z,o.hy);return q&&{o,q};}).filter(q=>q&&q.q[0]>-60&&q.q[0]<w+60&&q.q[1]>-20&&q.q[1]<h+60);Q.sort((a,b)=>(b.o===s0||s0&&b.o.id===s0.id)-(a.o===s0||s0&&a.o.id===s0.id)||!!b.o.tp-!!a.o.tp||b.q[1]-a.q[1]);const dots=[];
  for(const{o,q}of Q){const on=s0&&o.id===s0.id,W=o.tp?48:92,H=o.tp?44:42,R=[q[0]-W/2,q[1]-H-12,q[0]+W/2,q[1]-12];if(!on&&T.some(t=>hit(t.R,R))){dots.push({o,q});continue;}T.push({R,o,q,on});}
  for(const{o,q}of dots){if(T.some(t=>hit(t.R,[q[0]-14,q[1]-14,q[0]+14,q[1]+14])))continue;g.beginPath();g.arc(q[0],q[1],8,0,7);g.fillStyle=o.r?'#c9b48c':'#f4ead6';g.fill();g.lineWidth=3;g.strokeStyle='#1c1712';g.stroke();T.push({R:[q[0]-22,q[1]-22,q[0]+22,q[1]+22],o,dot:1});}
  for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.dot)continue;const[x0,y0,x1,y1]=t.R,x=t.q[0],o=t.o;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1,y1);g.lineTo(x+8,y1);g.lineTo(x,y1+11);g.lineTo(x-8,y1);g.lineTo(x0,y1);g.closePath();g.lineJoin='round';g.fillStyle=t.on||o.tp?'#f0a83c':o.r?'#cbb68e':'#f4ead6';g.fill();g.lineWidth=t.on?4:2.5;g.strokeStyle='#1c1712';g.stroke();g.fillStyle='#1c1712';
   if(o.tp){g.save();g.translate(x-17,y0+4);g.scale(.72,.72);g.fill(HOUSE);g.restore();}else{g.textAlign='center';g.textBaseline='middle';g.font='700 14px -apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';g.fillText((o.r?'廃屋・':'')+NM[o.n],x,y0+13);g.font='700 16px -apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';g.fillText(o.price.toLocaleString(),x,y0+30);}}}
 const HOUSE=new Path2D('M4 23L24 7L44 23L40 27V42H28V30H20V42H8V27Z');
 function tap(X,Y){if(U.busy)return;const t=U.tags.find(t=>X>=t.R[0]&&X<=t.R[2]&&Y>=t.R[1]&&Y<=t.R[3]+12);let o=t&&t.o;if(!o){const w=BU.hit(X,Y);if(w)o=own().concat(sale()||[]).find(o=>mtIn(tpR(o),w[0],w[1],.5));}if(o)sel(o);else if(!BU.tp&&U.sel)sel(null);}
 const lim=C=>{const r=U.c.r+320,d=Math.hypot(C.x-U.c.x,C.z-U.c.z);if(d>r){C.x=U.c.x+(C.x-U.c.x)/d*r;C.z=U.c.z+(C.z-U.c.z)/d*r;}C.d=clamp(C.d,35,1500);};
 BU.T={open,off,back,paint,over,tap,lim,make,act,pick,go:doGo,U,sel,next};
 setInterval(()=>{if(BU.on&&BU.step==='town'&&!U.busy)paint();},600);
 /* ---- 街の画面に入口を足す ---- */
 {const _r=renderCity;renderCity=function(){_r.apply(this,arguments);if(CITYUI.page!=='top'||!DRIVE.on||!PX.prop.towns.includes(CITYUI.city.name))return;const m=document.querySelector('#cyBody .cmenu');if(!m||m.querySelector('[data-prop]'))return;const b=document.createElement('button');b.dataset.prop=1;b.innerHTML='<svg width="18" height="18" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path d="M4 23L24 7L44 23L40 27V42H28V30H20V42H8V27Z"/></svg> 物件<small>家を買う・倉庫と店番</small>';b.onclick=()=>open(CITYUI.city);m.appendChild(b);};}
})();
