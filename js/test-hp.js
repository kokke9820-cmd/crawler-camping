'use strict';
/* ==== 試験場で共通：全部をすぐ直す・全部の耐久（作者の指示 2026-12-28「全ての試験ですべての機体生物を即回復ボタン」「すべての機体生物のすべての耐久の表示」） ====
   ・耐久の印：実物の頭の上に、上から見た形（上が前）で7か所。棒の長さ＝残り、色＝クリーム→だいだい→赤
   ・「耐久」の小窓：見ている1つの、場所ごとの数字と部品の残り。下に、出ている全部の一覧。行を押すと、それを見る
   ・倒れない巨大ムカデは、耐久の代わりに「ひるむまで」を出す
   ・旅の中（クラーゾの大空洞）では出さない。自由制作の試験だけ */
const HPT={on:null,pick:null,h:''};
const HPNC={F:'顔',B:'後ろ',L:'左の側面',R:'右の側面',T:'背中',GL:'左の脚',GR:'右の脚'};
// 1つ分：f＝場所ごとの残り(0〜1)、one＝1本だけで表す物（倒れないムカデ・大空洞の主）
function hpOf(O){if(O.K&&O.K.mk)return{O,n:O.name,one:clamp(1-O.fl/mkFlin(O),0,1),on:'ひるむまで',ex:'倒れない相手です。撃ってひるませると、つかんだ物を放します'};
  if(O.K&&O.K.deep)return{O,n:O.name,one:clamp(O.hp/O.K.hp,0,1),on:'体力',max:O.K.hp,dead:O.dead};
  const D=O.dmg,f={};for(const z of ZK)f[z]=cbZf(O,D,z);return{O,n:O.car?O.name:O.name||O.K.n,f,D,dead:O.dead||O.gone||cbWreck(O,D)};}
function hpAll(){if(!BUILDMODE||!TC.on)return[];if(TC.kind==='arena')return AR.st==='fight'?arAll().map(hpOf):[];
  const me=cbMe(),A=[];if(me){const D=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),f={};for(const z of ZK)f[z]=cbZf(me,D,z);A.push({O:me,self:1,n:'自分の車両',f,D,dead:cbWreck(me,D)});}
  if(RCE.on){/* 競争：自分の車両がないときは、出ている車両だけ */const m=A[0];if(m&&RCE.me){m.O=Object.assign(Object.create(m.O),{});m.n=RCE.me.name+'（自分）';}else A.length=0;for(const U of RCE.U)if(U!==RCE.me)A.push(hpOf(U));}
  if(TC.kind==='deep')for(const O of HU.L)A.push(hpOf(O));return A;}
/* ---- 全部をすぐ直す ---- */
function arHeal(){const live=arAll(),fix=O=>{O.dmg={z:{},c:{}};O.hurtT=0;if(O.car){if(O.cr&&O.cr.st==='dead')crStart(O);return;}Object.assign(O,{last:0,all:0,boom:0});if(O.K.mk){O.fl=0;O.rage=0;return;}
    if(O.dead||O.gone||live.indexOf(O)<0){Object.assign(O,{dead:false,gone:false,fall:0,left:0,dg:0,at:0,rs:0,sk:null,rg:0,md:O.side?'walk':'eat',t:2,v:0,got:null,tg:null});O.y=groundH(O.x,O.z);if(live.indexOf(O)<0)HU.L.push(O);}};
  for(const O of AR.U)fix(O);for(const O of AR.W0||[])fix(O);AR.win=null;arUi();}
function testHeal(){if(!BUILDMODE||!TC.on)return;if(TC.kind==='arena'){arHeal();return;}tcHeal();if(RCE.on)for(const U of RCE.U)U.dmg={z:{},c:{}};
  if(TC.kind==='deep'){const O=HU.L[0];if(DPZ.won||!O||O.dead){DPZ.won=false;DPZ.fight=false;HU.L=[];CB.opp=null;dpFoe(412,6);}else{O.hp=O.K.hp;O.lgd=0;}DPZ.fail=0;cbPanel();toast('車両とクラガリワタリが、すっかり直りました');}}
/* ---- 印の形 ---- 34×40。[x,y,幅,高さ,縦か] */
const HPG={F:[7,0,20,7,0],B:[7,33,20,7,0],L:[7,9,5,22,1],R:[22,9,5,22,1],T:[14,9,6,22,1],GL:[0,3,5,34,1],GR:[29,3,5,34,1]};
const hpC=f=>f>.6?'#f4e2b8':f>.3?'#ffb04a':'#ff5a3c';
const hpR=(z,f)=>{const[x,y,w,h,v]=HPG[z];return v?[x,y+h*(1-f),w,h*f]:[x,y,w*f,h];};
const hpSvg=q=>q.f?`<svg viewBox="-1 -1 36 42" width="26" height="30" aria-hidden="true">${ZK.map(z=>{const[x,y,w,h]=HPG[z],r=hpR(z,q.f[z]);return`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#120d09" stroke="#7d6b55" stroke-width=".8"/>${q.f[z]>0?`<rect x="${r[0].toFixed(1)}" y="${r[1].toFixed(1)}" width="${r[2].toFixed(1)}" height="${r[3].toFixed(1)}" fill="${hpC(q.f[z])}"/>`:''}`;}).join('')}</svg>`:`<svg viewBox="-1 -1 36 42" width="26" height="30" aria-hidden="true"><rect x="0" y="15" width="34" height="10" fill="#120d09" stroke="#7d6b55" stroke-width=".8"/><rect x="0" y="15" width="${(34*q.one).toFixed(1)}" height="10" fill="${hpC(q.one)}"/></svg>`;
/* ---- 実物の上の印 ---- */
function hpMarks(){if(!BUILDMODE||!TC.on||TC.kind==='run'&&!RCE.on)return;const A=hpAll();if(!A.length)return;const WM=worldMatrix(),P=[];ctx.save();ctx.setLineDash([]);
  for(const q of A){if(q.self)continue;const O=q.O;if(O.dg>.5||O.gone)continue;let p=[O.x,O.y+(O.H||3)+1.2,O.z];if(O.K&&O.K.deep&&O.c)p=[O.c[0],O.c[1]+6,O.c[2]];
    const v=[WM[0]*p[0]+WM[4]*p[1]+WM[8]*p[2]+WM[12],WM[1]*p[0]+WM[5]*p[1]+WM[9]*p[2]+WM[13],WM[2]*p[0]+WM[6]*p[1]+WM[10]*p[2]+WM[14]],s=projPt(v);if(!s||s[0]<-30||s[1]<-30||s[0]>innerWidth+30||s[1]>innerHeight+40)continue;P.push([Math.hypot(v[0]-eye[0],v[1]-eye[1],v[2]-eye[2]),q,s]);}
  P.sort((a,b)=>b[0]-a[0]);for(const[d,q,s]of P){const k=clamp(75/d,.5,1.05),x=s[0]-17*k,y=s[1]-46*k;ctx.setTransform(1,0,0,1,0,0);const r=DPR;ctx.setTransform(k*r,0,0,k*r,x*r,y*r);ctx.globalAlpha=q.dead?.45:1;ctx.fillStyle='rgba(18,13,9,.72)';
    if(q.f){ctx.fillRect(-3,-3,40,46);for(const z of ZK){const[a,b,w,h]=HPG[z];ctx.fillStyle='#3a2f26';ctx.fillRect(a,b,w,h);if(q.f[z]>0){ctx.fillStyle=hpC(q.f[z]);ctx.fillRect(...hpR(z,q.f[z]));}}}
    else{ctx.fillRect(-25,25,84,14);ctx.fillStyle='#3a2f26';ctx.fillRect(-22,28,78,8);ctx.fillStyle=hpC(q.one);ctx.fillRect(-22,28,78*q.one,8);}
    const sd=q.O.side;if(sd!=null&&TC.kind==='arena'){ctx.fillStyle=sd===1?'#d8582a':sd===2?'#5a9cc0':'#f4e2b8';ctx.strokeStyle='#120d09';ctx.lineWidth=1.5;ctx.beginPath();if(sd===1)ctx.rect(11,-17,12,11);else if(sd===2){ctx.moveTo(17,-18);ctx.lineTo(24,-5);ctx.lineTo(10,-5);ctx.closePath();}else ctx.arc(17,-11,6,0,7);ctx.fill();ctx.stroke();}}
  ctx.restore();}
{const _o=drawOverlay;drawOverlay=function(){const r=_o.apply(this,arguments);try{hpMarks();}catch(e){if(!HPT.er){HPT.er=1;console.error('耐久の印',e);}}return r;};}
/* ---- 小窓とボタン ---- */
if(BUILDMODE)afterLoad(()=>{const css=document.createElement('style');css.textContent=`
.tsb{z-index:7}body.trr .trb.tsb#tsHeal{display:none}#tsHp,#tsHeal{display:none}body.trr #tsHp,body.trd #tsHp,body.arf #tsHp,body.trd #tsHeal,body.arf #tsHeal{display:block}
#tsHp{left:max(12px,env(safe-area-inset-left));top:calc(max(12px,env(safe-area-inset-top)) + 62px);height:46px;min-width:96px}#tsHeal{left:max(12px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom))}
#tsPan{position:fixed;z-index:6;box-sizing:border-box;width:268px;padding:10px 12px;border-radius:10px;background:rgba(28,22,17,.9);border:2px solid rgba(255,240,214,.5);color:#fff1d6;font-size:14px;line-height:1.35;overflow-y:auto;display:none;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#a08a6c transparent}#tsPan.on{display:block}
#tsPan h4{margin:0 0 6px;font-size:16px}#tsPan h5{margin:10px 0 4px;font-size:14px;color:#d8c4a0;font-weight:400}.tsZ{display:grid;grid-template-columns:76px 1fr 82px;gap:8px;align-items:center;min-height:23px;font-variant-numeric:tabular-nums}.tsZ i{display:block;height:9px;background:#120d09;border:1px solid #7d6b55}.tsZ i b{display:block;height:100%}.tsZ em{font-style:normal;text-align:right}.tsZ i{position:relative}.tsZ s{position:absolute;left:0;bottom:-5px;height:3px;background:#8fc4d8;text-decoration:none}#tsPan u{color:#8fc4d8;text-decoration:none}.tsZ.c{grid-template-columns:1fr 60px 52px}
#tsPan button{display:flex;width:100%;align-items:center;gap:9px;min-height:44px;margin-top:4px;padding:3px 8px;border:2px solid #7d6b55;border-radius:8px;background:#33281e;color:#fff1d6;font:600 14px/1.2 inherit;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation}#tsPan button.on{border-color:#ffb04a}#tsPan button span{flex:1;min-width:0}#tsPan button em{font-style:normal;color:#ff9a78}
@media (max-width:760px){body.arf #tsHp{top:calc(max(12px,env(safe-area-inset-top)) + 122px)}}`;document.head.append(css);
  const mk=(t,id,c,h)=>{const e=document.createElement(t);e.id=id;e.className=c;e.innerHTML=h||'';if(t==='button')e.type='button';document.body.append(e);return e;},B=mk('button','tsHp','trb tsb','耐久'),H=mk('button','tsHeal','trb tsb','全部直す'),P=mk('div','tsPan',''),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  try{HPT.on=localStorage.getItem('crawlerTestHp');}catch(e){}HPT.on=HPT.on==null?Math.min(innerWidth,innerHeight)>=700:HPT.on==='1';
  H.onclick=()=>{testHeal();draw();};B.onclick=()=>{HPT.on=!HPT.on;try{localStorage.setItem('crawlerTestHp',HPT.on?'1':'0');}catch(e){}draw();};
  const bar=(n,f,t,c='')=>`<div class="tsZ ${c}"><span>${esc(n)}</span><i><b style="width:${(f*100).toFixed(0)}%;background:${hpC(f)}"></b></i><em>${t}</em></div>`;
  const body=(A,q)=>{const O=q.O;let h=`<h4>${TC.kind==='arena'?['●','■','▲'][O.side]+' ':''}${esc(q.n)}${q.dead?`<span style="color:#ff9a78">　${O.car&&O.gone?'抜けた':O.car||q.self?'大破':'倒れた'}</span>`:''}</h4>`;
    if(q.f){const N=O.an?Object.assign({},HPNC,O.K.zn):O.cr&&O.cr.K&&O.cr.K.zn?Object.assign({},ZN,O.cr.K.zn):ZN;for(const z of ZK){const Q=O.zones[z],r=Q.ar||0,m=Q.hp-r,al=r?cbArL(O,q.D,z):0;h+=bar(N[z],q.f[z],(r?`<u>${Math.ceil(al)}</u>＋`:'')+`${Math.ceil(m*q.f[z])}`).replace('<i>',`<i style="box-shadow:inset 0 -${r?3:0}px #120d09"><s style="width:${r?al/r*100:0}%"></s>`);}if(flOn(O))h+=`<h5>残った働き（全体は${Math.round((1-DMW.lim)*100)}%で大破）</h5>`+flRows(O,q.D).concat(ebRow(O,q.D)).map(r=>bar(...r)).join('');if(ZK.some(z=>O.zones[z].ar))h+='<div style="margin-top:5px;font-size:12px"><u>青い数字と細い線</u>は残りの装甲、右の数字は残りの耐久</div>';
      const C=(O.comps||[]).map(c=>[c.name,clamp(1-((q.D.c||{})[c.key]||0)/c.hp,0,1)]).sort((a,b)=>a[1]-b[1]);if(C.length)h+=`<h5>部品（傷んだ順）</h5>`+C.map(([n,f])=>bar(n,f,f>0?Math.ceil(f*100)+'%':'壊れた','c')).join('');}
    else h+=bar(q.on,q.one,q.max?`${Math.ceil(q.max*q.one)}／${q.max}`:Math.ceil(q.one*100)+'%')+(q.ex?`<div style="margin-top:6px">${q.ex}</div>`:'');
    if(A.length>1)h+=`<h5>出ている全部（押すと見る）</h5>`+A.map((a,i)=>`<button type="button" data-i="${i}" class="${a===q?'on':''}">${hpSvg(a)}<span>${TC.kind==='arena'?['●','■','▲'][a.O.side]+' ':''}${esc(a.n)}</span>${a.dead?`<em>${a.O.car&&a.O.gone?'抜けた':a.O.car||a.self?'大破':'倒れた'}</em>`:''}</button>`).join('');return h;};
  let last=[];
  // 小窓の置き場所：「耐久」の下・右・左のうち、ほかのボタンや操作に重ならずに、いちばん縦に長く取れる所
  const OB=['tsHeal','trEnd','trFix','trAuto','trMap','dpad','spdL','gearL','gaugeHit','minimap','bCamV','bSky','diWeap','tcPanel','cbPanel','rcN','rcLk','arN','arPs','arSp','arLk','layT','ckFire'],PW=268;
  function place(){const r=B.getBoundingClientRect(),R=[r];for(const i of OB){const e=document.getElementById(i),q=e&&e.getClientRects().length&&e.getBoundingClientRect();if(q&&q.width>2&&getComputedStyle(e).visibility!=='hidden')R.push(q);}
    let b=null;/* 真ん中の線にかかる所は、左右の端に入らないときだけ使う（作者の指示 2027-01-02「真ん中に置かない」） */for(const md of[0,1]){if(b&&b[2]>=150)break;for(const[x,y]of[[r.left,r.bottom+8],[r.right-PW,r.bottom+8],[r.right+8,12],[r.left-PW-8,12],[(innerWidth-PW)/2,12],[8,12],[innerWidth-PW-8,12]]){if(x<6||x+PW>innerWidth-6||!md&&x<innerWidth*.5&&x+PW>innerWidth*.5)continue;const S=R.filter(q=>q.left<x+PW+6&&q.right>x-6).sort((a,c)=>a.top-c.top);let t=y;for(let i=0;i<=S.length;i++){const e=S[i]?S[i].top-8:innerHeight-12,h=e-t;if(h>60&&(!b||h>b[2]&&b[2]<420))b=[x,t,h];if(S[i])t=Math.max(t,S[i].bottom+8);}}}
    if(!b)b=[clamp(r.left,8,innerWidth-PW-8),r.bottom+8,150];const k=b.map(Math.round).join();if(k!==P._k){P._k=k;P.style.left=b[0]+'px';P.style.top=b[1]+'px';P.style.maxHeight=b[2]+'px';}}
  function draw(){const C=document.body.classList,show=C.contains('trr')||C.contains('trd')||C.contains('arf'),A=show&&HPT.on?hpAll():[];B.classList.toggle('on',HPT.on);B.setAttribute('aria-expanded',HPT.on);P.classList.toggle('on',A.length>0);last=A;
    if(C.contains('trd')){/* 大空洞では、上の左右の小窓の下に置く */const t=document.getElementById('tcPanel'),r=t&&t.getBoundingClientRect();if(r){const po=innerHeight>innerWidth||innerHeight<500;const c1=`top:${Math.round(r.bottom+8)}px;left:${po?Math.round(r.left):innerWidth-108}px`,c2=`top:${Math.round(r.bottom+8)}px;bottom:auto;height:46px;left:${po?Math.round(r.left)+104:innerWidth-236}px`;if(c1+c2!==P._c){P._c=c1+c2;B.style.cssText=c1;H.style.cssText=c2;}}}else if(P._c){P._c='';B.style.cssText=H.style.cssText='';}
    if(!A.length)return;place();
    const see=A.find(a=>a.O===(TC.kind==='arena'?AR.see:RCE.on?RCE.see:HPT.pick))||A[0],h=body(A,see);if(h!==HPT.h){const y=P.scrollTop;HPT.h=h;P.innerHTML=h;P.scrollTop=y;}}
  P.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const q=last[+b.dataset.i];if(!q)return;if(TC.kind==='arena')arLook(q.O);else if(RCE.on)rcLook(q.self?RCE.me:q.O);else HPT.pick=q.O;P.scrollTop=0;draw();});
  setInterval(()=>{if(!document.hidden&&(TC.on||P.classList.contains('on')))draw();},500);});
