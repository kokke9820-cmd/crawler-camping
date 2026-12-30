'use strict';
/* ==== 回収で取る物と量を選ぶ・荷物から選んで捨てる（作者の指示と選択 2026-12-26「案１でお願いします」） ====
   左＝獲物の残骸・遺跡・車両の残骸から取れる物、右＝車両の荷物。運転中の「荷物」のアイコンからは、右だけが開く
   ・決めた分だけを、人が降りて取ってくる。残した分は、その場に残る（獲物は O.got、遺跡と車両の残骸は siteSt の b に、種類ごとの残りを持つ）
   ・捨てる前に、下の帯で一度だけ確かめる。依頼の納品に足りなくなるときは、そこで知らせる。依頼は残り、あとで採って補える
   ・街で預かって届ける荷は、採って補えないので捨てられない（手放すときは「依頼をやめる」。作者の了承 2026-12-26）
   急いで触る画面なので、飾らず、形と長さで分かる作り（感覚重視） */
const LTW={el:null,O:null,s:null,T:{},X:{},sig:'',drag:null,tm:0};
/* ---- 数と入れ物 ---- */
const ltMin=k=>RES[k].unit==='食'||RES[k].unit==='基'?.5:RES[k].unit==='L'?.05:.0005;
const ltQ=(k,v)=>{const u=RES[k].unit;return u==='食'||u==='基'?Math.round(v)+u:u==='t'?v<.9995?Math.round(v*1000)+'kg':(v<9.95?Math.round(v*100)/100:Math.round(v*10)/10)+'t':qtyS(k,v);};
// 1回押したときに動く量：全体の約10分の1を、切りのよい数にする
const ltStep=(k,a)=>{if(RES[k].unit==='食'||RES[k].unit==='基')return Math.max(1,Math.round(a/10));const e=Math.pow(10,Math.floor(Math.log10(Math.max(1e-4,a/10)))),m=a/10/e;return e*(m<1.5?1:m<3.5?2:m<7.5?5:10);};
const LTG={ore:'鉱石箱',parts:'小口の荷台',liquid:'液体タンク',rad:'遮蔽コンテナ',food:'食べ物',drink:'飲み水',fuel:'燃料',shio:'塩'};
const ltG=k=>{const r=RES[k];return k==='drink'||k==='shio'?k:r.food?'food':r.fuelres?'fuel':r.liquid?'liquid':r.parts?'parts':r.rad?'rad':'ore';};
const ltCap=g=>{const S=STATS.cargo;return g==='ore'?oreCap():g==='parts'?S.small*CAPX.small:g==='liquid'?S.liquid+waterExtra():g==='rad'?S.radCap||0:g==='food'?foodCap():g==='drink'?drinkCap():g==='fuel'?fuelCap():50;};
const ltRoom=k=>Math.max(0,capLeft(k)||0);
// 種類 k に、いま決めている量のほかに、あといくつ入るか
const ltFree=k=>{const g=ltG(k);let r=ltRoom(k);for(const q in LTW.T)if(ltG(q)===g)r-=LTW.T[q];return Math.max(0,r);};
/* ---- 左：取れる物 ---- */
// 遺跡と車両の残骸の、種類ごとの残り。全体の残りが増えた分（毎日少し戻る）と、ほかの仕組みで減った分を合わせる
function ltSite(s){const st=siteSt(s),Y=s.yields,b=st.b;if(!b){const o={};for(const k in Y)o[k]=st.rem*Y[k];return o;}let n=0;for(const k in Y)n+=b[k]||0;const d=st.rem-n;if(d>1e-9)for(const k in Y)b[k]=(b[k]||0)+d*Y[k];else if(d<-1e-9)for(const k in Y)b[k]=(b[k]||0)*Math.max(0,st.rem)/n;return b;}
const ltSrc=()=>{const L=LTW.O?huLoot(LTW.O):LTW.s?Object.entries(ltSite(LTW.s)):[];return L.filter(([k,a])=>a>=ltMin(k)&&!(RES[k].rad&&ltCap('rad')<=0));};
// はじめの量：入る分だけ。同じ入れ物に入る物は、同じ割合で
function ltFill(){LTW.T={};const L=ltSrc(),G={};for(const[k,a]of L)(G[ltG(k)]=G[ltG(k)]||[]).push([k,a]);for(const g in G){const n=G[g].reduce((s,q)=>s+q[1],0),f=Math.min(1,ltRoom(G[g][0][0])/n);for(const[k,a]of G[g])LTW.T[k]=RES[k].unit==='食'?Math.floor(a*f+1e-6):a*f;}}
function ltSet(k,v){const a=(ltSrc().find(q=>q[0]===k)||[0,0])[1],o=LTW.T[k]||0;LTW.T[k]=0;v=clamp(v,0,Math.min(a,ltFree(k)));if(RES[k].unit==='食')v=Math.floor(v+1e-6);LTW.T[k]=v<ltMin(k)?0:v;return LTW.T[k]!==o;}
/* ---- 右：荷物 ---- */
const ltNeed=k=>JOBST.active.reduce((a,j)=>a+(j.type==='supply'&&j.res===k?j.amt:0),0);
const LTO=['ore','parts','rad','liquid','food','drink','fuel','shio'];
const ltBag=()=>Object.entries(INV).filter(([k,v])=>RES[k]&&v>=ltMin(k)).sort((a,b)=>LTO.indexOf(ltG(a[0]))-LTO.indexOf(ltG(b[0]))||b[1]-a[1]);
const ltMark=(k,v)=>{v=clamp(v,0,INV[k]||0);if(RES[k].unit==='基')v=Math.round(v);else if(RES[k].unit==='食'&&v<(INV[k]||0)-1)v=Math.round(v);if(v<ltMin(k))delete LTW.X[k];else LTW.X[k]=v;};
function ltDump(){const G=[];for(const k in LTW.X){const a=Math.min(LTW.X[k],INV[k]||0);if(a<=0)continue;INV[k]-=a;if(INV[k]<ltMin(k)){delete INV[k];if(typeof wEco==='function'&&wEco().k===k)wEco().k='';}G.push(`${RES[k].name} ${ltQ(k,a)}`);}LTW.X={};foMix(foSt());saveInv();ecSave();if(G.length)toast(`捨てました：${G.join('・')}`);}
/* ---- 絵 ---- その物の形と色 */
const LTI={ore:'M5 33L13 15L26 7L42 17L45 32L33 43L14 42ZM13 15L22 24L33 43M22 24L42 17',ing:'M4 38L10 20H38L46 38ZM10 20L15 13H33L38 20M10 20H38',liquid:'M25 4L38 25Q42 45 25 45Q8 45 12 25ZM18 30Q18 38 25 39',parts:'M8 8H42V42H8ZM16 16H34V34H16ZM2 15H8M2 25H8M2 35H8M42 15H48M42 25H48M42 35H48',rad:'M13 10H37V44H13ZM10 6H40V12H10ZM25 20L33 35H17Z',food:'M12 9H38V43H12ZM12 9Q25 3 38 9Q25 15 12 9M12 19H38M12 34H38',meat:'M8 32Q3 14 20 8Q40 3 44 18Q45 34 27 40Q13 44 8 32ZM18 20A5 5 0 1 0 28 20A5 5 0 1 0 18 20',jerky:'M8 10L20 6L22 38L12 44ZM28 8L40 10L42 40L31 43ZM13 16L18 15M33 18L37 19',veg:'M25 46Q8 38 14 22Q25 14 36 22Q42 38 25 46ZM25 18Q20 6 10 5Q12 16 25 18Q38 16 40 5Q29 6 25 18',dish:'M4 22H46Q44 42 32 44H18Q6 42 4 22ZM15 15Q12 11 16 6M25 15Q22 11 26 6M35 15Q32 11 36 6',drink:'M19 4H31V11Q38 16 38 23V46H12V23Q12 16 19 11ZM12 28H38',fuel:'M9 12H30L41 20V45H9ZM16 5H28V12H16ZM16 21L33 39M33 21L16 39',shio:'M14 14Q25 8 36 14L42 44H8ZM16 6H34L36 14H14Z',slough:'M4 34Q6 14 20 10L23 18L26 9Q42 12 46 34L39 40L35 32L29 41L24 33L18 41L13 32L9 40ZM16 18L14 30M33 17L36 29',kara:'M4 36Q6 8 25 6Q44 8 46 36L38 30L32 39L25 31L18 39L12 30ZM25 6V31M14 12L18 34M36 12L32 34',big:'M4 12H46V40H4ZM11 12V40M18 12V40M25 12V40M32 12V40M39 12V40',job:'M10 4H40V46H10ZM16 14H34M16 23H34M16 32H27'};
const ltIc=(k,c)=>{const r=RES[k],p=LTI[k]||(r?r.ing?LTI.ing:LTI[ltG(k)]:LTI.big);return`<svg viewBox="0 0 50 50" aria-hidden="true"><path d="${p}" fill="${c||r.col}" fill-rule="evenodd" stroke="#14100c" stroke-width="3" stroke-linejoin="round"/></svg>`;};
/* ---- 画面 ---- */
function ltCss(){const s=document.createElement('style');s.textContent=`
#lootw{position:fixed;inset:0;z-index:55;display:none;color:#f4ead6;font-size:15px;line-height:1.4;background:rgba(20,16,12,.5);padding:68px 20px 16px;box-sizing:border-box;justify-content:center;gap:16px;align-items:stretch}
#lootw *{box-sizing:border-box}#lootw button{font-family:inherit;color:inherit;margin:0;border-radius:0;touch-action:manipulation;border:3px solid #14100c;background:#4a3f34;font-weight:700;font-size:16px;min-height:46px;min-width:46px;padding:0 8px;white-space:nowrap}#lootw button:focus-visible,#lootw .br:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}#lootw button:disabled{opacity:1;background:#2c241d;color:#8c8270}#lootw button:not(:disabled):active{transform:translateY(2px)}
#lootw .pn{flex:1 1 0;max-width:580px;min-width:0;display:flex;flex-direction:column;background:#2c241d;border:3px solid #14100c;min-height:0}#lootw .pn>h2{margin:0;padding:12px 16px 6px;font-size:21px;line-height:1.3;color:#f4ead6}
#lootw .ls{flex:1 1 auto;min-height:0;overflow:auto;padding:0 16px 8px}#lootw .ft{padding:12px 16px;border-top:3px solid #14100c}#lootw .ft button{width:100%;min-height:58px;font-size:19px}#lootw .go{background:#f0a83c!important;color:#1c1712!important}#lootw .go:disabled{background:#6b604f!important;color:#1c1712!important}
#lootw .rw{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:9px 0;border-bottom:2px solid #453a2f}#lootw .rw>svg{width:40px;height:40px}#lootw .nm{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 10px}#lootw .nm b{font-size:16px}#lootw .nm span{font-variant-numeric:tabular-nums}#lootw .bs{display:flex;gap:8px}
#lootw .tg{display:inline-block;font-style:normal;font-size:13px;line-height:18px;padding:0 6px;margin-left:8px;border:2px solid #f4ead6}#lootw .tg.lo{border-style:dashed}
#lootw .br{position:relative;height:32px;cursor:ew-resize;touch-action:none}#lootw .br i{position:absolute;inset:9px 0;background:#14100c}#lootw .br i:before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--a);background:#c8ad7f}#lootw .br i:after{content:"";position:absolute;top:0;bottom:0;left:var(--a);width:var(--b);background:repeating-linear-gradient(135deg,#e0673a 0 4px,#14100c 4px 8px)}#lootw .tk .br i:before{background:#f0a83c}#lootw .br u{position:absolute;top:2px;bottom:2px;left:calc(var(--a) - 5px);width:10px;background:#f4ead6;border:2px solid #14100c}
#lootw .gs{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:2px 16px 10px;font-size:14px;border-bottom:3px solid #14100c}#lootw .gs i{height:14px;background:#14100c;position:relative;display:block;overflow:hidden}#lootw .gs i:before{content:"";position:absolute;inset:0 auto 0 0;width:var(--a);background:#c8ad7f}#lootw .gs i:after{content:"";position:absolute;top:0;bottom:0;left:var(--a);width:var(--b);background:repeating-linear-gradient(135deg,#f0a83c 0 4px,#14100c 4px 8px)}#lootw .gs span{font-variant-numeric:tabular-nums}
#lootw .wn{border:3px dashed #f0a83c;padding:10px 12px;margin:10px 16px 12px;background:#1c1712}#lootw .wn div{display:flex;gap:10px;margin-top:8px}#lootw .wn button{flex:1;min-height:48px}#lootw .no{color:#d8c8ae;font-size:14px;padding:8px 0}
#lootw .x{position:absolute;right:20px;top:10px;width:50px;height:50px;padding:0;background:#f4ead6;color:#1c1712}#lootw .x svg{width:24px;height:24px;display:block;margin:auto}
@media(max-width:860px){#lootw{flex-direction:column;justify-content:flex-start;align-items:center;overflow:auto;padding:68px 10px 10px;gap:10px}#lootw .pn{flex:0 0 auto;width:100%;max-width:620px}#lootw .ls{overflow:visible}#lootw .x{position:fixed;right:10px}#lootw .wn{position:sticky;bottom:0}}
@media(max-width:1100px) and (min-width:861px),(max-width:460px){#lootw .rw{grid-template-columns:36px minmax(0,1fr)}#lootw .rw>svg{width:36px;height:36px}#lootw .bs{grid-column:2}#lootw .bs button{flex:1}}`;document.head.appendChild(s);}
const ltP=v=>(clamp(v,0,1)*100).toFixed(1)+'%';
function ltRow(sd,k,a,v,tag,btn){const pc=sd==='T'?v/a:1-v/a;return`<div class="rw ${sd==='T'?'tk':''}">${ltIc(k)}<div><div class="nm"><b>${RES[k].name}${tag}</b><span>${sd==='T'?`${ltQ(k,v)} ／ ${ltQ(k,a)}`:v>0?`${ltQ(k,a)} → ${ltQ(k,Math.max(0,a-v))}`:ltQ(k,a)}</span></div><div class="br" tabindex="0" role="slider" aria-label="${RES[k].name}${sd==='T'?'を取る量':'を残す量'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pc*100)}" data-s="${sd}" data-k="${k}" style="--a:${ltP(pc)};--b:${sd==='T'?'0%':ltP(1-pc)}"><i></i><u></u></div></div><div class="bs">${btn}</div></div>`;}
const ltB=(a,k,t,dis)=>`<button type="button" data-a="${a}" data-k="${k}" ${dis?'disabled':''} aria-label="${RES[k].name} ${t}">${t}</button>`;
function ltDraw(){const E=LTW.el;if(!E||E.style.display==='none')return;const top=[...E.querySelectorAll('.ls')].map(q=>q.scrollTop),f=document.activeElement,fk=f&&E.contains(f)?[f.dataset.a,f.dataset.s,f.dataset.k]:null,et=E.scrollTop;let h='';const src=LTW.O||LTW.s,L=ltSrc(),add={};
  if(src){for(const k in LTW.T)if(!L.some(q=>q[0]===k))delete LTW.T[k];const any=Object.values(LTW.T).some(v=>v>0);let r='';for(const[k,a]of L){const v=Math.min(a,LTW.T[k]||0),fr=ltFree(k),full=fr<ltMin(k);add[ltG(k)]=(add[ltG(k)]||0)+v;r+=ltRow('T',k,a,v,'',ltB('t-',k,'−',v<=0)+ltB('t+',k,'＋',v>=a-ltMin(k)||full)+ltB('ta',k,'全部',v>=a-ltMin(k)||full));if(full&&v<a-ltMin(k))r+=`<div class="no">${LTG[ltG(k)]}が${ltCap(ltG(k))>0?'いっぱいです':'ありません'}</div>`;}
    h+=`<section class="pn"><h2>${LTW.O&&!src.K.shed?src.name+'の残骸':src.name}</h2><div class="ls">${r||'<div class="no">取れる物は、もうありません</div>'}</div><div class="ft"><button type="button" class="go" data-a="go" ${any?'':'disabled'}>${any||!L.length?'回収する':'取る量を決めてください'}</button></div></section>`;}
  const B=ltBag(),U=jobUse(),gs=new Set(Object.keys(add));for(const[k]of B)gs.add(ltG(k));let g='';for(const q of LTO){if(!gs.has(q)||q==='shio')continue;const cap=ltCap(q);let us=0;for(const k in INV)if(RES[k]&&ltG(k)===q)us+=INV[k];us+=q==='parts'?U.small:q==='liquid'?U.liquid:q==='rad'?U.rad||0:0;for(const k in LTW.X)if(ltG(k)===q)us-=LTW.X[k];const u={ore:'iron',parts:'elec',liquid:'water',rad:'rad',food:'food',drink:'drink',fuel:'fuel'}[q];g+=`<span>${LTG[q]}</span><i style="--a:${ltP(cap?us/cap:1)};--b:${ltP(cap?(add[q]||0)/cap:0)}"></i><span>${ltQ(u,us)} ／ ${ltQ(u,cap)}</span>`;}
  let r='';for(const[k,a]of B){const n=ltNeed(k),v=Math.min(a,LTW.X[k]||0),left=a-v;r+=ltRow('X',k,a,v,n?`<em class="tg ${left<n-1e-6?'lo':''}">依頼 ${ltQ(k,n)}${left<n-1e-6?`・あと${ltQ(k,n-left)}`:''}</em>`:'',ltB('x-',k,'−',v>=a)+ltB('xa',k,'捨てる',v>=a));}
  for(const j of JOBST.active)if(j.type==='deliver')r+=`<div class="rw">${ltIc(j.size==='liquid'?'water':j.size==='rad'?'rad':'big','#a08a68')}<div><div class="nm"><b>${j.what}</b></div><div class="no" style="padding:0">${j.to}へ届ける荷。捨てられません</div></div></div>`;
  h+=`<section class="pn"><h2>車両の荷物</h2><div class="gs">${g}</div><div class="ls">${r||'<div class="no">荷物はありません</div>'}</div>`;const X=Object.keys(LTW.X);
  if(X.length){const lo=X.filter(k=>{const n=ltNeed(k);return n&&(INV[k]||0)-LTW.X[k]<n-1e-6;}),z=[X.includes('fuel')&&INV.fuel-LTW.X.fuel<fuelCap()*.1?'燃料がほとんど残らず、走れなくなります。':'',X.includes('drink')&&INV.drink-LTW.X.drink<drinkUse()?'飲み水が、1日分より少なくなります。':''].join('');
    h+=`<div class="wn" role="alert"><b>${X.map(k=>`${RES[k].name} ${ltQ(k,LTW.X[k])}`).join('・')}を捨てます。</b>${lo.length?`<br>${lo.map(k=>`${RES[k].name}が、依頼の${ltQ(k,ltNeed(k))}より少なくなります。`).join('')}依頼は残り、あとで補えます。`:''}${z?'<br>'+z:''}<div><button type="button" data-a="xn">やめる</button><button type="button" class="go" data-a="xy">捨てる</button></div></div>`;}
  h+='</section>';E.innerHTML=h+'<button type="button" class="x" data-a="q" aria-label="閉じる"><svg viewBox="0 0 24 24"><path d="M4 1L12 9L20 1L23 4L15 12L23 20L20 23L12 15L4 23L1 20L9 12L1 4Z" fill="currentColor"/></svg></button>';
  E.querySelectorAll('.ls').forEach((q,i)=>q.scrollTop=top[i]||0);E.scrollTop=et;if(fk){const q=[...E.querySelectorAll('[data-a],[data-s]')].find(x=>x.dataset.a===fk[0]&&x.dataset.s===fk[1]&&x.dataset.k===fk[2]);if(q&&!q.disabled)q.focus({preventScroll:true});}LTW.sig=ltSig();}
const ltSig=()=>JSON.stringify([ltSrc().map(q=>[q[0],ltQ(...q)]),ltBag().map(q=>[q[0],ltQ(...q)]),JOBST.active.length]);
function ltAct(a,k){const all=k&&(ltSrc().find(q=>q[0]===k)||[0,0])[1];
  if(a==='q')return ltClose();if(a==='go')return ltGo();if(a==='t-'||a==='t+')ltSet(k,(LTW.T[k]||0)+(a==='t+'?1:-1)*ltStep(k,all));else if(a==='ta')ltSet(k,all);
  else if(a==='x-')ltMark(k,(LTW.X[k]||0)+ltStep(k,INV[k]||0));else if(a==='xa')ltMark(k,INV[k]||0);else if(a==='xn')LTW.X={};else if(a==='xy')ltDump();ltDraw();}
function ltBuild(){ltCss();const e=LTW.el=document.createElement('div');e.id='lootw';e.setAttribute('role','dialog');e.setAttribute('aria-label','回収と荷物');document.body.appendChild(e);
  const at=(q,x)=>{const r=q.getBoundingClientRect();return clamp((x-r.left)/Math.max(1,r.width),0,1);},mv=x=>{const D=LTW.drag,q=[...e.querySelectorAll('.br')].find(b=>b.dataset.s===D.s&&b.dataset.k===D.k);if(!q)return;const f=at(q,x);if(D.s==='T')ltSet(D.k,f*(ltSrc().find(z=>z[0]===D.k)||[0,0])[1]);else ltMark(D.k,(1-f)*(INV[D.k]||0));ltDraw();};
  e.addEventListener('pointerdown',v=>{v.stopPropagation();const b=v.target.closest('.br');if(!b)return;v.preventDefault();LTW.drag={s:b.dataset.s,k:b.dataset.k,id:v.pointerId};try{e.setPointerCapture(v.pointerId);}catch(_){}mv(v.clientX);});
  e.addEventListener('pointermove',v=>{if(LTW.drag&&LTW.drag.id===v.pointerId)mv(v.clientX);});for(const t of['pointerup','pointercancel'])e.addEventListener(t,()=>{LTW.drag=null;});
  e.addEventListener('click',v=>{const b=v.target.closest('button');if(b&&!b.disabled)ltAct(b.dataset.a,b.dataset.k);});
  addEventListener('keydown',v=>{if(e.style.display!=='flex')return;if(v.key==='Escape'){v.stopImmediatePropagation();ltClose();return;}const b=v.target.closest&&v.target.closest('#lootw .br');if(b&&(v.key==='ArrowLeft'||v.key==='ArrowRight')){v.stopImmediatePropagation();v.preventDefault();const k=b.dataset.k,u=v.key==='ArrowRight'?1:-1;if(b.dataset.s==='T')ltAct(u>0?'t+':'t-',k);else{ltMark(k,(LTW.X[k]||0)-u*ltStep(k,INV[k]||0));ltDraw();}}},true);}
// q＝{O:獲物の残骸} か {s:遺跡・車両の残骸}。どちらもなければ、荷物だけ
function ltOpen(q){q=q||{};if(LTW.el&&LTW.el.style.display==='flex')return;if(!LTW.el)ltBuild();LTW.O=q.O||null;LTW.s=q.s||null;if(LTW.s)siteSt(LTW.s).k=1;/* 目の前で見たので、残りの量が分かる */LTW.X={};LTW.drag=null;ltFill();LTW.el.style.display='flex';ltDraw();clearInterval(LTW.tm);LTW.tm=setInterval(ltWatch,500);}
function ltShut(){clearInterval(LTW.tm);LTW.el.style.display='none';LTW.O=LTW.s=null;}
function ltClose(){ltShut();if(SUJ&&SUJ.wait)owBack('');}
// 開いている間に、残骸がなくなる・荷物が変わる・車両が動くのを見る
function ltWatch(){if(LTW.drag)return;if(LTW.O&&HU.L.indexOf(LTW.O)<0||LTW.s&&SITE.cur!==LTW.s||CITYUI.open||!DRIVE.on){ltClose();return;}for(const k in LTW.X)ltMark(k,LTW.X[k]);if(ltSig()!==LTW.sig){for(const[k]of ltSrc())ltSet(k,LTW.T[k]||0);ltDraw();}}
function ltGo(){const O=LTW.O,s=LTW.s,T={};for(const k in LTW.T)if(LTW.T[k]>0)T[k]=LTW.T[k];if(Math.abs(VEH.v||0)>.5){toast('止まると回収できます');return;}
  if(O){if(SUJ&&SUJ.wait&&SUJ.O===O){O.pick=T;SUJ.wait=0;ltShut();return;}if(SUJ){toast('外の人が戻ってから、回収できます');return;}O.pick=T;ltShut();owHaul(O);return;}
  if(SUJ){toast('外の人が戻ってから、回収できます');return;}const st=siteSt(s);if(!st.b){const b=ltSite(s);st.b=b;}DEP.want={s,k:T,got:{}};ltShut();owDep(1,'dig');}
/* ---- 遺跡と車両の残骸：選んだ物だけを掘り出す（js/map.js の siteTick が使う） ---- */
const ltWant=s=>DEP.want&&DEP.want.s===s?DEP.want:null;
// 種類 k を、いま a だけ取ってよいか。取る量を返す
const ltTake=(s,k,a)=>{const W=ltWant(s);if(!W)return a;return Math.min(a,W.k[k]||0,ltSite(s)[k]||0);};
function ltTook(s,k,a){const W=ltWant(s);if(!W)return;W.k[k]=Math.max(0,(W.k[k]||0)-a);W.got[k]=(W.got[k]||0)+a;const b=siteSt(s).b;if(b)b[k]=Math.max(0,(b[k]||0)-a);}
const ltDone=s=>{const W=ltWant(s);return!!W&&Object.keys(W.k).every(k=>W.k[k]<ltMin(k)||capLeft(k)<ltMin(k));};
function ltEnd(){const W=DEP.want;if(!W)return;DEP.want=null;const G=Object.keys(W.got).filter(k=>W.got[k]>=ltMin(k)).map(k=>`${RES[k].name} ${ltQ(k,W.got[k])}`);if(G.length)toast(`${W.s.name}から回収しました：${G.join('・')}`);}
DEP.take=ltTake;DEP.took=ltTook; // map.js はこのファイルより前に読まれるので、ここから渡す
/* ---- 入口：運転中の「荷物」の一覧 ---- */
{const _d=DMR.diBag;DMR.diBag=()=>{const R=_d();if(DRIVE.on&&!BUILDMODE)R.push({k:'drop',n:'荷物を捨てる',v:'',go:()=>ltOpen()});return R;};}
