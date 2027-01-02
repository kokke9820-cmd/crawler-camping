'use strict';
/* ==== 街の精製所の画面：原油 → 燃料と重油（作者が選択 2026-12-24 配置案1「流れを左から右へ」） ====
   街でたまに開く画面なので「雰囲気重視」。並び・色・ボタンは街の炉（js/smelt.js の SM_CSS）と同じにする。数字は js/price.js の PX.refine。js/fuel.js のすぐ後に読む */
const RFU={t:0,go:0,done:null,el:null,v:null};
const rfKind=c=>c&&PXF.refKind(c.name);
const rfOil=()=>RFU.go?RFU.v:INV.oil||0;
// 今の数：入れる量・できる量・料金・お金の比べ
function rfCalc(){const c=CITYUI.city,o=PX.refine.out[rfKind(c)],have=rfOil(),t=clamp(RFU.t,0,have),cost=Math.round(PX.refine.fee*(1-guildOff('mine'))*t),fuel=t*o.fuel,heavy=t*o.heavy;
  return{have,t,cost,fuel,heavy,ok:t>=.01&&CR>=cost,raw:ecSell(c.name,'oil',t),here:ecSell(c.name,'fuel',fuel)+ecSell(c.name,'heavy',heavy)-cost};}
/* ---- 絵 ---- */
// 鋼のタンク。f＝満ち具合、g＝そのうち使わずに残る分（うすく見せる）
function rfTank(col,hi,f,g){const y=v=>112-96*clamp(v,0,1);return`<svg class="tk" viewBox="0 0 100 124" aria-hidden="true"><path d="M8 14Q50 -2 92 14V114H8Z" fill="#14100c"/><path d="M14 18Q50 6 86 18V112H14Z" fill="#4a4038"/>${g>f?`<rect x="14" y="${y(g)}" width="72" height="${112-y(g)}" fill="${col}" opacity=".5"/>`:''}${f>.004?`<rect x="14" y="${y(f)}" width="72" height="${112-y(f)}" fill="${col}"/><rect x="14" y="${y(f)}" width="72" height="5" fill="${hi}"/>`:''}<path d="M8 40H92M8 78H92" stroke="#14100c" stroke-width="4"/><path d="M4 112H96V122H4Z" fill="#14100c"/>${[22,40,60,78].map(x=>`<circle cx="${x}" cy="40" r="2" fill="#8d8478"/><circle cx="${x}" cy="78" r="2" fill="#8d8478"/>`).join('')}</svg>`;}
// 蒸留塔（作者の指示 2026-12-24「分かりづらいので明確に、感覚的にわかるように」）：下の火で釜の原油を温める→湯気が上がる→重い油は下の段、軽い油は上の段にたまる。
// 油の色は、段・しずく・管・タンクで同じにする。f＝釜に入れる量（0〜1）、p＝精製の進み（0＝止まっている）
const RFC={oil:['#160e09','#6b5442'],fuel:['#f2b632','#ffe59a'],heavy:['#a5602a','#d99a5e']};
function rfTower(p,f){const s=p*9,fr=v=>v-Math.floor(v),drop=(x,y,r,k)=>`<path d="M${x} ${y-r*1.7}Q${x+r*1.25} ${y} ${x+r} ${y+r*.35}A${r} ${r} 0 0 1 ${x-r} ${y+r*.35}Q${x-r*1.25} ${y} ${x} ${y-r*1.7}Z" fill="${RFC[k][0]}" stroke="#14100c" stroke-width="2.500"/>`,lv=240-46*clamp(f,0,1);
  const fl=(x,h,k)=>{const q=h*(p?.82+.3*fr(s*1.7+k):f>0?.9:.45);return`<path d="M${x-15} 298Q${x-19} ${298-q*.5} ${x-3} ${298-q}Q${x+1} ${298-q*.62} ${x+9} ${298-q*.72}Q${x+19} ${298-q*.35} ${x+14} 298Z" fill="#e2571e" stroke="#14100c" stroke-width="2.500"/><path d="M${x-7} 298Q${x-8} ${298-q*.35} ${x} ${298-q*.55}Q${x+9} ${298-q*.3} ${x+7} 298Z" fill="#ffd24a"/>`;};
  const up=(x,y)=>`<path d="M${x} ${y}q-7 -8 0 -16t0 -16" fill="none" stroke="#f0e4cf" stroke-width="5" stroke-linecap="round"/><path d="M${x-8} ${y-30}L${x} ${y-43}L${x+8} ${y-30}Z" fill="#f0e4cf"/>`,m=p?-10*fr(s):0;
  return`<svg class="tw" viewBox="0 0 300 300" aria-hidden="true">${[92,121,150,179,208].map((x,i)=>fl(x,[34,42,46,42,34][i],i*.37)).join('')}
  <path d="M98 194V46Q150 2 202 46V194Z" fill="#14100c"/><path d="M107 194V51Q150 14 193 51V194Z" fill="#54493f"/>
  <path d="M62 192H238V226Q234 256 200 256H100Q66 256 62 226Z" fill="#14100c"/><path d="M71 201H229V225Q226 247 198 247H102Q74 247 71 225Z" fill="#54493f"/><path d="M107 190H193V204H107Z" fill="#54493f"/>
  ${f>.004?`<clipPath id="rfc"><path d="M71 201H229V225Q226 247 198 247H102Q74 247 71 225Z"/></clipPath><g clip-path="url(#rfc)"><path d="M60 ${lv}H240V250H60Z" fill="${RFC.oil[0]}"/><path d="M60 ${lv}H240V${lv+5}H60Z" fill="${RFC.oil[1]}"/>${[88,112,137,163,188,212].map((x,i)=>{const h=fr(s*.8+i*.41);return`<circle cx="${x}" cy="${250-h*(250-lv)}" r="${4+i%3*1.5}" fill="none" stroke="${RFC.oil[1]}" stroke-width="2.500"/>`;}).join('')}</g>`:''}
  ${f>.004?up(150,190+m)+up(150,110+m):''}
  ${[['fuel',88],['heavy',164]].map(([k,y])=>`<path d="M107 ${y-13}H136V${y}H107ZM164 ${y-13}H193V${y}H164Z" fill="${RFC[k][0]}"/><path d="M107 ${y-13}H136V${y-9}H107ZM164 ${y-13}H193V${y-9}H164Z" fill="${RFC[k][1]}"/><path d="M104 ${y}H140V${y+7}H104ZM160 ${y}H196V${y+7}H160ZM134 ${y-18}H140V${y+2}H134ZM160 ${y-18}H166V${y+2}H160Z" fill="#14100c"/>${f>.004?[121,180].map((x,i)=>drop(x,y-30+(p?12*fr(s+i*.5):0),7,k)).join(''):''}`).join('')}</svg>`;}
// 管：タンクと塔の実際の場所を測ってつなぐ。どの大きさの画面でも、線がタンクまで届く
function rfPipes(p){const bd=RFU.el.firstChild,tw=bd.querySelector('.tw'),ot=bd.querySelector('.ol .tk'),T=[...bd.querySelectorAll('.pd .tk')];{const g=bd.querySelector('.pp');if(g)g.remove();/* 前の大きさの管が残ると、画面がのびて見える */}if(!tw||!ot||T.length<2)return;const B=bd.getBoundingClientRect(),ox=B.left+bd.clientLeft-bd.scrollLeft,oy=B.top+bd.clientTop-bd.scrollTop,R=e=>{const r=e.getBoundingClientRect();return{l:r.left-ox,r:r.right-ox,t:r.top-oy,h:r.height,w:r.width};};
  const w=R(tw),k=Math.min(w.w,w.h)/300,x0=w.l+(w.w-300*k)/2,y0=w.t+(w.h-300*k)/2,X=v=>x0+v*k,Y=v=>y0+v*k,o=R(ot),q=clamp(13*k,6,12),P=[];
  const pipe=(c,pts,ar)=>{const d='M'+pts.map(a=>a.map(v=>Math.round(v*10)/10).join(' ')).join('L'),[ex,ey]=pts[pts.length-1],a=q*1.25,col=c==='oil'?'#54402f':RFC[c][0];/* 原油の色のままだと、暗くて背景に沈む */P.push(`<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="#14100c" stroke-width="${q+7}"/><path d="${d}" stroke="${col}" stroke-width="${q}"/><path d="${d}" stroke="${c==='oil'?'#a08468':RFC[c][1]}" stroke-width="${p?q*.5:2}" ${p?`stroke-dasharray="${q} ${q*1.6}" stroke-dashoffset="${-p*q*2.6*9}"`:''}/></g><path d="M${ex-a} ${ey-a*1.35}L${ex+a*.7} ${ey}L${ex-a} ${ey+a*1.35}Z" fill="${col}" stroke="#14100c" stroke-width="3" stroke-linejoin="round"/>`);};
  const py=Y(214),over=o.t+o.h<=w.t+20;if(over){const x=Math.min(X(62),o.l)-q-8;pipe('oil',[[o.l+4,o.t+o.h*.55],[x,o.t+o.h*.55],[x,py],[X(62)-q*.6,py]]);}else{const y=o.t+o.h*.3,x=(o.r+X(62))/2;pipe('oil',[[o.r-4,y],[x,y],[x,py],[X(62)-q*.6,py]]);}
  [['fuel',82,.55],['heavy',158,.4]].forEach(([c,v],i)=>{const t=R(T[i]),y=t.t+t.h*.3,a=X(200),b=t.l-q*.4,x=a+(b-a)*.45;pipe(c,[[a,Y(v)],[x,Y(v)],[x,y],[b,y]]);});
  const h=`<svg class="pp" width="${bd.clientWidth}" height="${bd.scrollHeight}" aria-hidden="true">${P.join('')}</svg>`;bd.insertAdjacentHTML('beforeend',h);}
/* ---- 画面 ---- */
function rfBuild(){const e=document.createElement('div');e.id='refi';e.setAttribute('role','dialog');e.setAttribute('aria-label','街の精製所');document.body.appendChild(e);RFU.el=e;const st=document.createElement('style');st.textContent=SM_CSS.replaceAll('#smelt','#refi')+`
#refi .fu:before,#refi .fu:after{display:none}#refi .fu svg{width:min(100%,310px)}#refi .pp{position:absolute;left:0;top:0;pointer-events:none}#refi .ol{grid-area:or;align-self:end;text-align:center}#refi .ol .tk{display:block;width:118px;margin:0 auto 4px}#refi .ol b,#refi .pd b{display:block;font-size:20px;line-height:1.35;color:#fff0c8}#refi .pd .fuel{color:#f8c85a}#refi .pd .heavy{color:#e0a068}#refi .ol span,#refi .pd span{font-size:14px;color:#d8c8ae}
#refi .in{display:flex;flex-direction:column;justify-content:space-around;gap:14px;text-align:left;align-self:stretch}#refi .pd{display:flex;align-items:center;gap:14px;min-width:0}#refi .pd .tk{width:92px;max-height:none;flex:none}#refi .rt{color:#d8c8ae}
/* 縦長：タンクを塔の真上に置き、管は左を回して釜へ入れる */
@media(max-width:860px){#refi .ol{display:flex;align-items:center;gap:14px;text-align:left;padding-left:calc(25% - 37px)}#refi .ol .tk{width:64px;margin:0}#refi .pd .tk{width:64px}#refi .pd{gap:10px}#refi .ol span{display:block}}
@media(max-width:460px){#refi .in{gap:8px;padding-left:10px}#refi .pd{gap:7px}#refi .pd .tk{width:40px}#refi .pd b{font-size:16px}}
@media(max-height:560px) and (min-width:861px),(max-height:500px){#refi .pd .tk{width:46px}#refi .in{gap:4px}#refi .ol .tk{width:60px}}
/* 横長のスマホ：横に並べたまま低くして、押すボタンまで1画面に入れる */
@media(max-height:500px) and (min-width:640px){#refi .bd{grid-template-columns:130px 1fr 230px;grid-template-areas:"hd hd hd" "or fu in" "or sl cp" "bk bk go";gap:4px 22px;padding:10px 18px}#refi .fu svg{height:136px}#refi .hd{height:44px;flex-wrap:nowrap}#refi .ol{display:block;text-align:center;padding:0}#refi .ol .tk{width:72px;margin:0 auto 2px}#refi .bk button,#refi .go button{min-height:48px;padding:2px 20px}}`;document.head.appendChild(st);
  e.addEventListener('pointerdown',x=>x.stopPropagation());
  e.addEventListener('click',x=>{const b=x.target.closest('button');if(!b||b.disabled||RFU.go)return;if(b.dataset.a==='x')rfClose();else if(b.dataset.a==='go')rfRun();});
  e.addEventListener('input',x=>{if(x.target.type==='range'){RFU.t=+x.target.value;RFU.done=null;rfLive();}});
  addEventListener('resize',()=>{if(e.style.display==='flex'&&e.querySelector('.pd'))rfPipes(RFU.go);});
  addEventListener('keydown',x=>{if(x.key==='Escape'&&e.style.display==='flex'){x.stopImmediatePropagation();rfClose();}},true);}
function rfOpen(){if(!rfKind(CITYUI.city))return;if(!RFU.el)rfBuild();RFU.t=1e9;RFU.go=0;RFU.done=null;RFU.el.style.display='flex';rfRender();}
function rfClose(){if(RFU.go)return;RFU.el.style.display='none';if(CITYUI.open)renderCity();}
function rfRender(){const c=CITYUI.city,o=PX.refine.out[rfKind(c)],e=RFU.el,have=rfOil();
  const hd=`<div class="hd"><h2>${c.name}の精製所<small style="display:block;font-size:14px;font-weight:400;line-height:20px;color:#d8c8ae">所持金 ${Math.floor(CR).toLocaleString()}Cr</small></h2><div class="rt">原油1kL → 燃料${qtyS('fuel',o.fuel)}・重油${qtyS('heavy',o.heavy)}</div></div>`;
  if(have<.01&&!RFU.done){e.innerHTML=`<div class="bd" style="grid-template-columns:1fr;grid-template-areas:'hd' 'fu' 'bk'">${hd}<div class="fu" style="position:static;overflow:hidden">${rfTower(0,0)}<div style="margin-top:12px">原油を積んでいません</div></div><div class="bk"><button data-a="x">◀ 戻る</button></div></div>`;return;}
  RFU.t=Math.min(RFU.t,have);
  e.innerHTML=`<div class="bd">${hd}<div class="ol"></div><div class="fu"></div><div class="in"></div><div class="sl"><b></b><input type="range" min="0" max="${Math.max(.01,have)}" step="any" value="${RFU.t}" aria-label="精製する原油の量（kL）" ${have<.01||RFU.go?'disabled':''}></div><div class="cp"></div><div class="bk"><button data-a="x">◀ 戻る</button></div><div class="go"><button data-a="go"></button></div></div>`;rfLive();}
// つまみを動かしている間と、精製している間に変わる所だけ。p＝精製の進み（0〜1）
function rfLive(){const q=rfCalc(),$=s=>RFU.el.querySelector(s),p=RFU.go,D=RFU.done,o=PX.refine.out[rfKind(CITYUI.city)],m0=Math.max(q.have,.01);
  $('.ol').innerHTML=rfTank(...RFC.oil,q.t*(1-p)/m0,(q.have-q.t*p)/m0)+`<div><b>原油 ${qtyS('oil',q.have-q.t*p)}</b><span>${p?'':D?'残り':'積んでいる量'}</span></div>`;
  $('.fu').innerHTML=rfTower(p,q.t/m0*(1-p*.95));
  // できる油は、押す前はうすく、できた分だけ濃く見せる
  const F=D?D.fuel:q.fuel,H=D?D.heavy:q.heavy,k=D?1:p,m=D?D.m:q.have,row=(id,v,mx)=>`<div class="pd">${rfTank(...RFC[id],v*k/mx,v/mx)}<div><b class="${id}">${RES[id].name} ${qtyS(id,v)}</b><span>${D?'積みました':p?'':(INV[id]||0)>=.001?'ほかに '+qtyS(id,INV[id]):''}</span></div></div>`;
  $('.in').innerHTML=row('fuel',F,Math.max(.01,m*o.fuel))+row('heavy',H,Math.max(.01,m*o.heavy));
  $('.sl b').textContent='入れる量 '+qtyS('oil',q.t);$('input').style.setProperty('--f',q.t/m0*100+'%');
  const mx=Math.max(1,q.raw,q.here),B=(v,c)=>`<i style="--w:${Math.max(2,Math.round(Math.max(0,v)/mx*56))}%;--c:${c}">${Math.round(v).toLocaleString()}</i>`;$('.cp').innerHTML=q.t<.01?'':`<span>そのまま売る</span>${B(q.raw,'#8d8478')}<span>精製して売る</span>${B(q.here,'#f0b04a')}`;
  const g=$('.go button');g.disabled=!q.ok||!!p;g.innerHTML=p?'精製しています':q.t<.01?'精製する':`精製する<small>料金 ${q.cost.toLocaleString()}Cr${CR<q.cost?'（お金が足りません）':''}</small>`;rfPipes(p);}
// 精製する：お金と積荷は押したときに変える（途中で閉じても残る）。できる油は原油より少ないので、積む場所はいつもある
function rfRun(){const q=rfCalc();if(!q.ok)return;RFU.v=q.have;RFU.t=q.t;CR-=q.cost;INV.oil-=q.t;if(INV.oil<.001)delete INV.oil;const f0=INV.fuel||0,h0=INV.heavy||0;INV.fuel=f0+q.fuel;INV.heavy=h0+q.heavy;saveInv();saveCr();
  RFU.go=.01;rfRender();const t0=performance.now(),tick=()=>{const p=(performance.now()-t0)/1800;if(p<1){RFU.go=Math.max(.01,p);rfLive();setTimeout(tick,60);}else{RFU.go=0;RFU.done={fuel:q.fuel,heavy:q.heavy,m:q.have};RFU.t=INV.oil||0;rfRender();document.getElementById('cyMoney').innerHTML=`所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr`;}};tick();}
/* ---- 街の画面に入口を足す（炉のとなり） ---- */
{const _r=renderCity;renderCity=function(){_r.apply(this,arguments);if(CITYUI.page!=='top'||!rfKind(CITYUI.city))return;const m=document.querySelector('#cyBody .cmenu');if(!m||m.querySelector('[data-refine]'))return;const b=document.createElement('button');b.dataset.refine=1;b.innerHTML=`<svg width="18" height="18" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path fill-rule="evenodd" d="M7 30V9Q13 1 19 9V11H27L31 14L27 17H19V21H27L31 24L27 27H19V30ZM10 12H16V15H10ZM10 19H16V22H10Z"/></svg> 精製所<small>原油を燃料と重油にする</small>`;b.onclick=rfOpen;m.appendChild(b);};}
