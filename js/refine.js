'use strict';
/* ==== 街の精製所の画面：原油 → 燃料と重油（作者が選択 2026-12-24 配置案1「流れを左から右へ」） ====
   街でたまに開く画面なので「雰囲気重視」。並び・色・ボタンは街の炉（js/smelt.js の SM_CSS）と同じにする。数字は js/price.js の PX.refine。js/fuel.js のすぐ後に読む */
const RFU={t:0,go:0,done:null,el:null,v:null};
const rfKind=c=>c&&PXF.refKind(c.name);
const rfOil=()=>RFU.go?RFU.v:INV.oil||0;
// 今の数：入れる量・できる量・料金・お金の比べ
function rfCalc(){const c=CITYUI.city,o=PX.refine.out[rfKind(c)],have=rfOil(),t=clamp(RFU.t,0,have),cost=Math.round(PX.refine.fee*t),fuel=t*o.fuel,heavy=t*o.heavy;
  return{have,t,cost,fuel,heavy,ok:t>=.01&&CR>=cost,raw:ecSell(c.name,'oil',t),here:ecSell(c.name,'fuel',fuel)+ecSell(c.name,'heavy',heavy)-cost};}
/* ---- 絵 ---- */
// 鋼のタンク。f＝満ち具合、g＝そのうち使わずに残る分（うすく見せる）
function rfTank(col,hi,f,g){const y=v=>112-96*clamp(v,0,1);return`<svg class="tk" viewBox="0 0 100 124" aria-hidden="true"><path d="M8 14Q50 -2 92 14V114H8Z" fill="#14100c"/><path d="M14 18Q50 6 86 18V112H14Z" fill="#4a4038"/>${g>f?`<rect x="14" y="${y(g)}" width="72" height="${112-y(g)}" fill="${col}" opacity=".45"/>`:''}${f>.004?`<rect x="14" y="${y(f)}" width="72" height="${112-y(f)}" fill="${col}"/><rect x="14" y="${y(f)}" width="72" height="5" fill="${hi}"/>`:''}<path d="M8 40H92M8 78H92" stroke="#14100c" stroke-width="4"/><path d="M4 112H96V122H4Z" fill="#14100c"/>${[22,40,60,78].map(x=>`<circle cx="${x}" cy="40" r="2" fill="#8d8478"/><circle cx="${x}" cy="78" r="2" fill="#8d8478"/>`).join('')}</svg>`;}
// 蒸留塔の断面。下の火で温めた油の、軽い分は上の棚、重い分は下の棚から右へ出る
function rfTower(go){const st=[70,104,138,172,206];return`<svg viewBox="0 0 300 300" aria-hidden="true"><path d="M96 60Q150 8 204 60V262H96Z" fill="#14100c"/><path d="M104 64Q150 20 196 64V254H104Z" fill="#4a4038"/>
  <rect x="104" y="214" width="92" height="40" fill="${go?'#7a3a1a':'#2a2019'}"/>${go?'<path d="M104 214Q127 206 150 214T196 214V222H104Z" fill="#e07a2e"/>':'<rect x="104" y="214" width="92" height="5" fill="#5a4632"/>'}
  ${st.map((y,i)=>`<path d="M${i%2?104:122} ${y}H${i%2?178:196}V${y+7}H${i%2?104:122}Z" fill="#14100c"/><path d="M${i%2?106:126} ${y-5}H${i%2?174:194}V${y}H${i%2?106:126}Z" fill="${i<2?'#d0a040':i<4?'#8a6a44':'#5a4632'}" opacity="${go?1:.55}"/>`).join('')}${go?[[132,196],[160,162],[136,128],[164,94]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#f0e4cf" opacity=".7"/>`).join(''):''}
  <g class="pl"><path d="M-150 183H96V197H-150Z" fill="#14100c"/><path d="M-150 187H100V193H-150Z" fill="#6a5238"/></g><path class="pw" d="M-430 185H-148V195H-430Z" fill="#6a5238" stroke="#14100c" stroke-width="4"/><path d="M204 78H284V64L300 85L284 106V92H204Z" fill="#14100c"/><path d="M200 81H287V73L296 85L287 97V89H200Z" fill="#d0a040"/><path d="M204 186H284V172L300 193L284 214V200H204Z" fill="#14100c"/><path d="M200 189H287V181L296 193L287 205V197H200Z" fill="#8a6a44"/>
  <path d="M84 262H216V294H84Z" fill="#241a15"/><path d="M112 290V276Q150 262 188 276V290Z" fill="${go?'#ffb648':'#14100c'}"/>${go?'<path d="M124 290Q130 274 138 282Q146 266 156 280Q166 270 176 290Z" fill="#c2491c"/>':''}<path d="M88 104H212V112H88ZM88 170H212V178H88Z" fill="#14100c"/></svg>`;}
/* ---- 画面 ---- */
function rfBuild(){const e=document.createElement('div');e.id='refi';e.setAttribute('role','dialog');e.setAttribute('aria-label','街の精製所');document.body.appendChild(e);RFU.el=e;const st=document.createElement('style');st.textContent=SM_CSS.replaceAll('#smelt','#refi')+`
#refi .fu:before,#refi .fu:after{display:none}#refi .fu svg{overflow:visible}#refi .pw{display:none}#refi .ol{grid-area:or;position:relative;z-index:1;align-self:end;text-align:center}#refi .ol .tk{display:block;width:118px;margin:0 auto 4px}#refi .ol b,#refi .pd b{display:block;font-size:20px;line-height:1.35;color:#fff0c8}#refi .ol span,#refi .pd span{font-size:14px;color:#d8c8ae}
#refi .in{display:flex;flex-direction:column;gap:14px;text-align:left}#refi .pd{display:flex;align-items:center;gap:14px;min-width:0}#refi .pd .tk{width:92px;max-height:none;flex:none}#refi .rt{color:#d8c8ae}
/* 縦長：タンクを塔の真上に置き、下向きの矢印でつなぐ */
@media(max-width:860px){#refi .fu:before{display:block}#refi .pl{display:none}#refi .ol{display:flex;align-items:center;gap:14px;text-align:left;margin-bottom:12px;padding-left:calc(25% - 37px)}#refi .ol .tk{width:64px;margin:0}#refi .pd .tk{width:64px}#refi .pd{gap:10px}#refi .ol span{display:block}}
@media(max-width:460px){#refi .in{gap:8px}#refi .pd .tk{width:46px}#refi .pd b{font-size:17px}}
@media(max-height:560px) and (min-width:861px),(max-height:500px){#refi .pd .tk{width:46px}#refi .in{gap:4px}#refi .ol .tk{width:60px}}
/* 横長のスマホ：横に並べたまま低くして、押すボタンまで1画面に入れる */
@media(max-height:500px) and (min-width:640px){#refi .bd{grid-template-columns:130px 1fr 230px;grid-template-areas:"hd hd hd" "or fu in" "or sl cp" "bk bk go";gap:4px 22px;padding:10px 18px}#refi .fu:before{display:none}#refi .pl,#refi .pw{display:block}#refi .ol{display:block;text-align:center;padding:0;margin:0}#refi .ol .tk{width:72px;margin:0 auto 2px}#refi .bk button,#refi .go button{min-height:48px;padding:2px 20px}}`;document.head.appendChild(st);
  e.addEventListener('pointerdown',x=>x.stopPropagation());
  e.addEventListener('click',x=>{const b=x.target.closest('button');if(!b||b.disabled||RFU.go)return;if(b.dataset.a==='x')rfClose();else if(b.dataset.a==='go')rfRun();});
  e.addEventListener('input',x=>{if(x.target.type==='range'){RFU.t=+x.target.value;RFU.done=null;rfLive();}});
  addEventListener('keydown',x=>{if(x.key==='Escape'&&e.style.display==='flex'){x.stopImmediatePropagation();rfClose();}},true);}
function rfOpen(){if(!rfKind(CITYUI.city))return;if(!RFU.el)rfBuild();RFU.t=1e9;RFU.go=0;RFU.done=null;RFU.el.style.display='flex';rfRender();}
function rfClose(){if(RFU.go)return;RFU.el.style.display='none';if(CITYUI.open)renderCity();}
function rfRender(){const c=CITYUI.city,o=PX.refine.out[rfKind(c)],e=RFU.el,have=rfOil();
  const hd=`<div class="hd"><h2>${c.name}の精製所<small style="display:block;font-size:14px;font-weight:400;line-height:20px;color:#d8c8ae">所持金 ${Math.floor(CR).toLocaleString()}Cr</small></h2><div class="rt">原油1kL → 燃料${qtyS('fuel',o.fuel)}・重油${qtyS('heavy',o.heavy)}</div></div>`;
  if(have<.01&&!RFU.done){e.innerHTML=`<div class="bd" style="grid-template-columns:1fr;grid-template-areas:'hd' 'fu' 'bk'">${hd}<div class="fu" style="position:static;overflow:hidden">${rfTower(0)}<div style="margin-top:12px">原油を積んでいません</div></div><div class="bk"><button data-a="x">もどる</button></div></div>`;return;}
  RFU.t=Math.min(RFU.t,have);
  e.innerHTML=`<div class="bd">${hd}<div class="ol"></div><div class="fu"></div><div class="in"></div><div class="sl"><b></b><input type="range" min="0" max="${Math.max(.01,have)}" step="any" value="${RFU.t}" aria-label="精製する原油の量（kL）" ${have<.01||RFU.go?'disabled':''}></div><div class="cp"></div><div class="bk"><button data-a="x">もどる</button></div><div class="go"><button data-a="go"></button></div></div>`;rfLive();}
// つまみを動かしている間と、精製している間に変わる所だけ。p＝精製の進み（0〜1）
function rfLive(){const q=rfCalc(),$=s=>RFU.el.querySelector(s),p=RFU.go,D=RFU.done,o=PX.refine.out[rfKind(CITYUI.city)],m0=Math.max(q.have,.01);
  $('.ol').innerHTML=rfTank('#2a1d14','#7a6048',q.t*(1-p)/m0,(q.have-q.t*p)/m0)+`<div><b>原油 ${qtyS('oil',q.have-q.t*p)}</b><span>${p?'':D?'残り':'積んでいる量'}</span></div>`;
  $('.fu').innerHTML=rfTower(p);
  // できる油は、押す前はうすく、できた分だけ濃く見せる
  const F=D?D.fuel:q.fuel,H=D?D.heavy:q.heavy,k=D?1:p,m=D?D.m:q.have,row=(id,col,hi,v,mx)=>`<div class="pd">${rfTank(col,hi,v*k/mx,v/mx)}<div><b>${RES[id].name} ${qtyS(id,v)}</b><span>${D?'積みました':p?'':(INV[id]||0)>=.001?'ほかに '+qtyS(id,INV[id]):''}</span></div></div>`;
  $('.in').innerHTML=row('fuel','#d0a040','#ffe08a',F,Math.max(.01,m*o.fuel))+row('heavy','#8a6a44','#c09a6c',H,Math.max(.01,m*o.heavy));
  $('.sl b').textContent='入れる量 '+qtyS('oil',q.t);$('input').style.setProperty('--f',q.t/m0*100+'%');
  const mx=Math.max(1,q.raw,q.here),B=(v,c)=>`<i style="--w:${Math.max(2,Math.round(Math.max(0,v)/mx*56))}%;--c:${c}">${Math.round(v).toLocaleString()}</i>`;$('.cp').innerHTML=q.t<.01?'':`<span>そのまま売る</span>${B(q.raw,'#8d8478')}<span>精製して売る</span>${B(q.here,'#f0b04a')}`;
  const g=$('.go button');g.disabled=!q.ok||!!p;g.innerHTML=p?'精製しています':q.t<.01?'精製する':`精製する<small>料金 ${q.cost.toLocaleString()}Cr${CR<q.cost?'（お金が足りません）':''}</small>`;}
// 精製する：お金と積荷は押したときに変える（途中で閉じても残る）。できる油は原油より少ないので、積む場所はいつもある
function rfRun(){const q=rfCalc();if(!q.ok)return;RFU.v=q.have;RFU.t=q.t;CR-=q.cost;INV.oil-=q.t;if(INV.oil<.001)delete INV.oil;const f0=INV.fuel||0,h0=INV.heavy||0;INV.fuel=f0+q.fuel;INV.heavy=h0+q.heavy;saveInv();saveCr();
  RFU.go=.01;rfRender();const t0=performance.now(),tick=()=>{const p=(performance.now()-t0)/1800;if(p<1){RFU.go=Math.max(.01,p);rfLive();setTimeout(tick,60);}else{RFU.go=0;RFU.done={fuel:q.fuel,heavy:q.heavy,m:q.have};RFU.t=INV.oil||0;rfRender();document.getElementById('cyMoney').innerHTML=`所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr`;}};tick();}
/* ---- 街の画面に入口を足す（炉のとなり） ---- */
{const _r=renderCity;renderCity=function(){_r.apply(this,arguments);if(CITYUI.page!=='top'||!rfKind(CITYUI.city))return;const m=document.querySelector('#cyBody .cmenu');if(!m||m.querySelector('[data-refine]'))return;const b=document.createElement('button');b.dataset.refine=1;b.innerHTML=`<svg width="18" height="18" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path fill-rule="evenodd" d="M7 30V9Q13 1 19 9V11H27L31 14L27 17H19V21H27L31 24L27 27H19V30ZM10 12H16V15H10ZM10 19H16V22H10Z"/></svg> 精製所<small>原油を燃料と重油にする</small>`;b.onclick=rfOpen;m.appendChild(b);};}
