'use strict';
/* ==== 交易の表（作者の決定 2026-12-30「一般の荷物なども表で増減させてから購入を選んで初めてお金が引かれるようにする」。案1＝1枚の表で増減） ====
   ・決めるまで、お金も荷物も動かない。TRD.d＝品物ごとの増減（買う＝＋、売る＝−）。街を出ると消える
   ・積める量と残りのお金は、増減したあとの姿で数える（売って空いた所に買った物を積める）
   値段・満額・水の残りの計算は js/econ.js と game.js。画面の枠は game.js の renderCity（trade） */
const TRD={c:'',d:{},h:0,held:0,g:'',z:0}; // g 絞っている種類・z 買えない物を開いているか
const tdBuyable=(c,k)=>buyPrice(c,k),tdStep=k=>qtyStep(k),tdAny=()=>Object.keys(TRD.d).length>0;
// 増減したあとの積荷で f を計算する
function tdSim(f){const o={};for(const k in TRD.d){o[k]=INV[k];INV[k]=Math.max(0,(INV[k]||0)+TRD.d[k]);}try{return f();}finally{for(const k in o)if(o[k]===undefined)delete INV[k];else INV[k]=o[k];}}
// お金：{sell 売る合計, buy 買う合計, left 残り}
function tdSum(){const c=TRD.c;let sell=0,buy=0;for(const k in TRD.d){const n=TRD.d[k];if(n<0)sell+=ecSell(c,k,-n);else buy+=n*(tdBuyable(c,k)||0);}return{sell,buy,left:CR+sell-buy};}
const tdMoney=k=>{const n=TRD.d[k]||0;return n<0?ecSell(TRD.c,k,-n):-n*(tdBuyable(TRD.c,k)||0);};
// あとどれだけ増やせるか・減らせるか
function tdUp(k){const c=TRD.c,n=TRD.d[k]||0,bp=tdBuyable(c,k);if(n<0){const b=Object.values(TRD.d).some(v=>v>0);return b?Math.min(-n,Math.max(0,tdSim(()=>capLeft(k)))):-n;}
  if(bp==null)return 0;return Math.max(0,Math.min(tdSim(()=>capLeft(k)),k==='drink'?ecWaterLeft(c)-n:Infinity,tdSum().left/bp));}
function tdDown(k){const n=TRD.d[k]||0,have=INV[k]||0,sp=sellPrice(TRD.c,k);return n>0?n:sp==null||have<qtyMin(k)?0:have+n;}
const tdRound=(k,v)=>RES[k].unit==='kL'?Math.round(v*1000)/1000:Math.round(v*100)/100;
function tdSet(k,n){const have=INV[k]||0;n=n<0&&-n>have-qtyMin(k)?-have:tdRound(k,n);if(Math.abs(n)<1e-6)delete TRD.d[k];else TRD.d[k]=n;}
// a：-1・1＝1回分、10・-10＝10回分、'all'＝全部売る、'max'＝入るだけ買う
function tdMove(k,a){const n=TRD.d[k]||0,st=tdStep(k),w0=tdWhy();let v=n;
  if(a==='all'){if(sellPrice(TRD.c,k)==null)return false;v=-(INV[k]||0);}
  else if(a==='max'){if(n<0)delete TRD.d[k];const u=tdUp(k),m=Math.max(0,TRD.d[k]||0),q=RES[k].unit==='kL'||k==='drink'?.01:st;v=m+Math.floor(u/q+1e-6)*q;}
  else if(a>0){const u=tdUp(k);v=n<0?Math.min(0,n+Math.min(u,st*a)):n+Math.floor(Math.min(u,st*a)/st+1e-6)*st;}
  else{const d=tdDown(k);v=n>0?Math.max(0,n+st*a):n-Math.min(d,-st*a);}
  tdSet(k,v);if(!w0&&tdWhy()){tdSet(k,n);return false;}return(TRD.d[k]||0)!==n;}
// 決められるか。だめなら理由
function tdWhy(){if(tdSum().left<-.005)return'お金が足りません';for(const k in TRD.d){const n=TRD.d[k];if(n<0&&-n>(INV[k]||0)+1e-6)return RES[k].name+'が、いま積んでいる量より多くなっています';if(n>0&&(tdBuyable(TRD.c,k)==null||tdSim(()=>capLeft(k))<-1e-3||k==='drink'&&n>ecWaterLeft(TRD.c)+1e-3))return RES[k].name+'が入りきりません';}return'';}
function tdDo(){if(!tdAny()||tdWhy())return;const c=TRD.c,D=TRD.d,S=tdSum();TRD.d={};
  for(const k in D)if(D[k]<0){ecSell(c,k,-D[k],true);INV[k]+=D[k];if(INV[k]<qtyMin(k))delete INV[k];}
  for(const k in D)if(D[k]>0){INV[k]=(INV[k]||0)+D[k];ecBought(c,k,D[k]);}
  CR=Math.max(0,S.left);if(S.sell>0)ecTrade(c,S.sell);saveInv();saveCr();const v=Math.round(S.sell-S.buy);toast(v>=0?`${v.toLocaleString()} Cr 受け取りました`:`${(-v).toLocaleString()} Cr 払いました`);renderCity();}
/* ---- 画面 ---- */
const TDKEEP=['fuel','water','lake']; // 「積荷を全部売る」で売らない物：燃料と水（食べ物も売らない。作者の了承 2027-01-02）
const TDO=['food','drink','sake','dish','veg','meat','jerky','shio','fuel','heavy','coal','oil'];
tdDraw=function(body,foot,c){if(TRD.c!==c.name){TRD.c=c.name;TRD.d={};}const q=k=>TDO.includes(k)?TDO.indexOf(k):99,ks=Object.keys(PRICE).filter(k=>!RES[k].ing||(INV[k]||0)>=.001).sort((a,b)=>q(a)-q(b)),S=STATS.cargo,z=v=>Math.max(0,v);
  let h=(PXE.on?'<div class="note" style="color:#f0c060">値段の試し中（値段の管理表で変えた数字で動いています）</div>':'')+(EC_TOWN[c.name]?`<div class="note" style="margin-bottom:6px;color:var(--tx)">${EC_TOWN[c.name]}。${ecWaterNote(c.name)}</div>`:'')+`<div class="tb tbs" role="group" aria-label="種類で絞る">${[['','すべて'],...[...new Set(ks.map(k=>(PX.goods[k]||{}).g))].filter(Boolean).map(g=>[g,g.split('・')[0].split('（')[0]])].map(([g,n])=>`<button data-tg="${g}" aria-pressed="${(TRD.g||'')===g}">${n}</button>`).join('')}</div><div id="tdT">`;
  const row=k=>{const r=RES[k],sp=sellPrice(c.name,k),bp=buyPrice(c.name,k),nm=r.name,u=r.unit==='kL'?'100L':qtyStep(k)+r.unit;
    return`<div class="tdR" data-k="${k}"><div class="nm"><b><i style="background:${r.col}"></i>${nm}</b><small>${sp==null?r.only?'買取なし':'<span style="color:var(--red)">持ち込み禁止</span>':'売値 '+sp+ecMark(c.name,k).replace('<br>',' ')}　${bp==null?'':'買値 '+bp}</small><small class="ex"></small></div>
      <div class="ct"><button data-t="all" aria-label="${nm}を全部売る">全部<br>売る</button><button data-t="-1" class="pm" aria-label="${nm}を${u}減らす">−</button><span class="q"></span><button data-t="1" class="pm" aria-label="${nm}を${u}増やす">＋</button><button data-t="max" aria-label="${nm}を入るだけ買う">最大<br>買う</button></div><b class="mo"></b></div>`;};
  // 積んでいる物が上、買える物が下。どちらでもない物は畳む（作者が案1を選択 2027-01-02）。数を入れてある物は、それぞれの一番上
  const has=k=>(INV[k]||0)>=qtyMin(k),up=L=>L.sort((a,b)=>(TRD.d[b]?1:0)-(TRD.d[a]?1:0)).map(row).join(''),G=k=>(PX.goods[k]||{}).g||'',K=ks.filter(k=>!TRD.g||G(k)===TRD.g),A=K.filter(has),B=K.filter(k=>!has(k)&&buyPrice(c.name,k)!=null),Z=K.filter(k=>!has(k)&&buyPrice(c.name,k)==null);
  if(A.length)h+='<h4>積んでいる物</h4>'+up(A);if(B.length)h+='<h4>買える物</h4>'+up(B);if(Z.length)h+=`<details class="tdz"${TRD.z?' open':''}><summary>この街では買えない物 ${Z.length}種類</summary>${up(Z)}</details>`;
  h+=`</div><div class="cap" id="tdC"></div><div class="note">− で売り、＋ で買います。押し続けると速く変わります。値段は1tか1kL（食べ物は1食、飲料水は1L、塩は1kg）あたりのCrです。「満額あと」を超えた分は半値になり、約10日で元に戻ります。この街が納品を頼んでいる資源は、ここでは買えません。<br>買った物は種類ごとの入れ物に入ります（鉱物とインゴットは鉱石箱・ホッパー、液体と、エンジンのタンクに入りきらない燃料は液体タンク、電子部品と酒は小口の荷台、放射性物質は遮蔽コンテナ）。</div>`;
  body.innerHTML=h;foot.innerHTML='<div id="tdS" aria-live="polite"></div><button data-p="top">◀ 戻る</button><button id="tdAll">積荷を全部売る</button><button id="tdNo">元に戻す</button><button id="tdGo" class="go">決める</button>';
  document.getElementById('tdNo').onclick=()=>{TRD.d={};tdShow();};document.getElementById('tdGo').onclick=tdDo;
  document.getElementById('tdAll').onclick=()=>{for(const k of Object.keys(INV))if(!RES[k].food&&!TDKEEP.includes(k)&&sellPrice(c.name,k)!=null&&INV[k]>=qtyMin(k))tdSet(k,-INV[k]);tdShow();};
  body.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{TRD.g=b.dataset.tg;renderCity();body.scrollTop=0;});{const z=body.querySelector('.tdz');if(z)z.ontoggle=()=>{TRD.z=z.open;};}
  const T=document.getElementById('tdT'),hit=e=>{const b=e.target.closest('[data-t]');return b&&!b.disabled?[b.closest('.tdR').dataset.k,isNaN(+b.dataset.t)?b.dataset.t:+b.dataset.t]:null;};
  T.onclick=e=>{if(TRD.held){TRD.held=0;return;}const a=hit(e);if(a){tdMove(...a);tdShow();}};
  T.onpointerdown=e=>{tdStop();TRD.held=0;const a=hit(e);if(!a||typeof a[1]!=='number')return;let n=0;const go=()=>{TRD.held=1;const m=tdMove(a[0],a[1]*(++n>12?10:1))||n>12&&tdMove(a[0],a[1]);tdShow();if(m&&CITYUI.open)TRD.h=setTimeout(go,n>12?120:90);};TRD.h=setTimeout(go,420);};
  T.oncontextmenu=e=>{if(e.target.closest('[data-t]'))e.preventDefault();};tdShow();};
const tdStop=()=>{clearTimeout(TRD.h);TRD.h=0;};addEventListener('pointerup',tdStop);addEventListener('pointercancel',tdStop);
// 数字とボタンだけを書き直す（押している途中のボタンを作り直さない）
function tdShow(){const T=document.getElementById('tdT');if(!T)return;const c=TRD.c,cr=v=>Math.round(v).toLocaleString();
  for(const R of T.querySelectorAll('.tdR')){const k=R.dataset.k,n=TRD.d[k]||0,have=INV[k]||0,sp=sellPrice(c,k),bp=buyPrice(c,k),st=tdStep(k),B=t=>R.querySelector(`[data-t="${t}"]`),w=v=>v>=qtyMin(k)?qtyS(k,v):'0',f=ecFull(c,k),up=tdUp(k),dn=tdDown(k);
    R.classList.toggle('ch',!!n);R.querySelector('.q').innerHTML=n?`${w(have)}<br><b>→ ${w(have+n)}</b>`:have>=qtyMin(k)?w(have):'—';
    const m=tdMoney(k);R.querySelector('.mo').innerHTML=n?(m>=0?'＋':'−')+cr(Math.abs(m)):'';
    const x=[];if(sp!=null&&EC.full[k]!=null)x.push(`満額あと${qtyS(k,Math.max(0,f+Math.min(0,n)))}${-n>f+1e-6?'<span style="color:#f0a080">（超えた分は半値）</span>':''}`);if(k==='drink'&&bp!=null&&ecWaterLeft(c)<1e9)x.push(`今日買える残り${Math.floor(Math.max(0,ecWaterLeft(c)-Math.max(0,n)))}L`);R.querySelector('.ex').innerHTML=x.join('　');
    B('-1').disabled=dn<qtyMin(k);B('all').disabled=sp==null||have<qtyMin(k)||n<=-have+1e-9;B('1').disabled=n<0?up<qtyMin(k):up<st-1e-9;B('max').disabled=bp==null||(n<0?false:up<(RES[k].unit==='kL'||k==='drink'?.01:st)-1e-9);}
  const g=tdSum(),y=tdWhy(),v=g.sell-g.buy,a=tdAny(),z=x=>Math.max(0,x);
  document.getElementById('tdS').innerHTML=a?`<span>売る ${cr(g.sell)} − 買う ${cr(g.buy)}</span><b>残り ${cr(g.left)} Cr</b>${y?`<span style="color:#f0a080">${y}</span>`:''}`:'<span>増やすか減らすと、ここに合計が出ます。決めるまで、お金も荷物も動きません</span>';
  document.getElementById('tdNo').disabled=!a;{const b=document.getElementById('tdGo');b.disabled=!a||!!y;b.textContent=a?`${v>=0?'受け取る':'払う'} ${cr(Math.abs(v))} で決める`:'決める';}document.getElementById('tdAll').disabled=!Object.keys(INV).some(k=>!RES[k].food&&!TDKEEP.includes(k)&&sellPrice(c,k)!=null&&INV[k]>=qtyMin(k)&&(TRD.d[k]||0)>-INV[k]+1e-9);
  document.getElementById('tdC').textContent=tdSim(()=>`空き：飲料水 ${z(Math.round(capLeft('drink')))}L／燃料 ${qtyS('fuel',z(capLeft('fuel')))}（液体タンクの分も入れて）／食べ物 ${z(Math.round(capLeft('food')))}食／鉱石 ${z(Math.round(capLeft('iron')*10)/10)}t／液体 ${qtyS('water',z(capLeft('water')))}／小口 ${z(Math.round(capLeft('elec')*10)/10)}t／遮蔽 ${z(Math.round(capLeft('rad')*10)/10)}t`);}
{const o0=openCity;openCity=function(){TRD.c='';TRD.d={};TRD.g='';return o0.apply(this,arguments);};}
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#cityui .cpanel.td{width:min(620px,62vw)}#tdT{container-type:inline-size}
.tdR{display:grid;grid-template-columns:minmax(0,1fr) auto 78px;align-items:center;gap:6px 8px;padding:5px 6px;border-bottom:1px solid rgba(255,220,170,.12);border-left:4px solid transparent}.tdR.ch{background:rgba(240,162,74,.16);border-left-color:var(--ac)}
.tdR .nm b{display:block;font-size:15px}.tdR .nm i{display:inline-block;width:9px;height:9px;margin-right:6px}.tdR small,.tdR .nm .note{display:block;font-size:12px!important;line-height:1.4;color:var(--dim)}.tdR small small{display:inline}.tdR .ex:empty{display:none}
.tdR .ct{display:flex;align-items:center;gap:4px}.tdR .ct button{width:46px;min-height:44px;padding:0;margin:0;font-size:12px;line-height:1.25;border-radius:8px;border:1px solid var(--bd);background:rgba(255,220,170,.1);color:var(--tx);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.tdR .ct .pm{width:44px;font-size:22px;font-weight:700}.tdR .ct button:disabled{opacity:.32}
.tdR .q{width:84px;text-align:center;font-size:13px;line-height:1.35;font-variant-numeric:tabular-nums;white-space:nowrap}.tdR .q b{font-size:15px;color:#ffe08a}.tdR .mo{text-align:right;font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap}
@container (max-width:500px){.tdR{grid-template-columns:minmax(0,1fr) auto}.tdR .ct{grid-column:1/3;grid-row:2;justify-content:space-between}.tdR .q{flex:1}}
#cityui .td .cfoot{flex-wrap:wrap}#tdS{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:2px 14px;align-items:baseline;font-size:14px;line-height:1.5}#tdS b{font-size:17px;color:#ffe08a}#cityui .td .cfoot button{min-height:46px;padding:6px 4px;white-space:nowrap}#cityui .td .cfoot button:disabled{opacity:.4}
@media (max-width:760px){#cityui .td .cdesc{display:none}#cityui .cpanel.td{width:auto;height:74%}}`}));
