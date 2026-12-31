'use strict';
/* ==== 見本の車両を、役割ごとにまとめる（作者の指示 2026-12-31「今の見本車両を役割ごとにカテゴリで分けて、しまえる形でまとめてください」） ====
   ・役割は SVCAT の8つ。見出しの帯を押すと開く・しまう。最初は全部しまってあり、開いた物は端末に覚える（crawlerSampleOpen）
   ・使う画面：車庫の「新しく作る」、戦闘試験と走行試験の棚、搭載する車両を選ぶ画面。どこで開いても同じ記憶
   ・見本を足したら SVCAT のどれかに id を足す。忘れた物は、最後に「そのほか」として出る（消えないように）
   SAMPLEV の並びと id は変えない（戦闘試験などの記憶に使うため）。棚を使う画面は、開くときにここを呼ぶ */
const SVCAT=[
  ['home','旅と暮らし','minirv own_minirv2 rv6wd tk4x4 camper microbus busx'],
  ['haul','荷物を運ぶ','hauler own_cargo own_bigtruck ck_four busc bgp7 bgp11 trike moto own_carry'],
  ['work','採掘・クレーン・修理','own_ore art_track art_8wd art_long art_balloon art_half art_tall art_fix bgp2'],
  ['war','戦う','ht_heavy ht_four fortress vl_eight vl_six vl_quad ck_two own_walk1 own_walk2 own_v9 own_biped own_crab own_redcrab spider bug8 bgp1'],
  ['guard','見回り・護衛','guard guardl busg'],
  ['trek','探検','bug7 bug4 bug5 bgp6 bgp8 bgp9 bgp10'],
  ['run','競走・身軽な移動','bug1 bug2 bug3 bug6 bgp4 bgp5 own_bike2 moto2 trikeR bd_b1 bd_b2 bd_b3 bd_b4 bd_b5 bd_b6'],
  ['foe','敵の車両','bkz_sea bkz_ten bkz_black bkz_four bkz_spider bkz_quad hamagani']].map(([k,n,s])=>({k,n,L:s.split(' ')}));
const SVO={F:{}};try{SVO.F=JSON.parse(localStorage.getItem('crawlerSampleOpen'))||{};}catch(e){}
const svoSet=(k,on)=>{if(on)SVO.F[k]=1;else delete SVO.F[k];try{localStorage.setItem('crawlerSampleOpen',JSON.stringify(SVO.F));}catch(e){}};
// 役割ごとの一覧 [{k,n,L:[id]}]
function svGroups(){const C=SVCAT.map(c=>({k:c.k,n:c.n,L:c.L.filter(id=>SAMPLEV[id])})),S=new Set(C.flatMap(c=>c.L)),r=Object.keys(SAMPLEV).filter(id=>!S.has(id));if(r.length)C.push({k:'etc',n:'そのほか',L:r});return C.filter(c=>c.L.length);}
const svHead=(c,on)=>`<button type="button" class="svH${on?' on':''}" data-sv="${c.k}" aria-expanded="${!!SVO.F[c.k]}"><i>${SVO.F[c.k]?'▾':'▸'}</i><span>${c.n.replace(/・/g,'・<wbr>')}</span><b>${c.L.length}</b></button>`;
// 縦に並ぶ画面：帯の下に中身。html(id)＝1台分のボタン
const svBands=html=>svGroups().map(c=>svHead(c)+`<div class="svL" data-svl="${c.k}"${SVO.F[c.k]?'':' hidden'}>${c.L.map(html).join('')}</div>`).join('');
function svTap(b){const k=b.dataset.sv,on=!SVO.F[k];svoSet(k,on);svPaint(b.parentNode);if(on)b.scrollIntoView({block:'nearest'});}
function svPaint(box){for(const b of box.querySelectorAll(':scope>.svH')){const on=!!SVO.F[b.dataset.sv];b.setAttribute('aria-expanded',on);b.children[0].textContent=on?'▾':'▸';b.nextElementSibling.hidden=!on;}const a=box.querySelector(':scope>.svA');if(a)a.textContent=svAny()?'全部たたむ':'全部ひらく';}
const svAny=()=>svGroups().some(c=>SVO.F[c.k]);
// 横に送る棚：見本でない物はそのまま先頭、見本は帯ごと。card(k,物)＝1台分、has(k)＝選んでいる
function svStrip(E,card,has){const M=new Map(E),h=[];for(const [k,q] of E)if(!k.startsWith('s:'))h.push(card(k,q));
  for(const c of svGroups()){const L=c.L.map(id=>'s:'+id).filter(k=>M.has(k));if(!L.length)continue;h.push(svHead(c,!SVO.F[c.k]&&L.some(has)));if(SVO.F[c.k])for(const k of L)h.push(card(k,M.get(k)));}return h.join('');}
// しまった帯の中に、選んでいる物があるとだいだい色にする
function svMark(box,has){for(const b of box.querySelectorAll(':scope>.svH')){const c=svGroups().find(c=>c.k===b.dataset.sv);b.classList.toggle('on',!SVO.F[c.k]&&c.L.some(id=>has('s:'+id)));}}
// 棚の帯を押したとき：開け閉めして描き直し、押した帯を同じ場所に保つ
function svStripTap(e,box,draw){const b=e.target.closest('.svH');if(!b)return false;const k=b.dataset.sv,x=b.getBoundingClientRect().left;svoSet(k,!SVO.F[k]);draw();const n=box.querySelector(`.svH[data-sv="${k}"]`);if(n){box.scrollLeft+=n.getBoundingClientRect().left-x;n.focus({preventScroll:true});}return true;}
gsBuild=function(){const g=document.getElementById('gSamples');g.style.display='block';
  g.innerHTML=`<button type="button" class="svA">${svAny()?'全部たたむ':'全部ひらく'}</button>`+svBands(k=>{const v=SAMPLEV[k];return`<button data-gsam="${k}" style="text-align:left;line-height:1.3">${v.n}<br><small style="opacity:.75">${v.sm}</small></button>`;});
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('svA')){const o=!svAny();for(const c of svGroups())svoSet(c.k,o);svPaint(g);}else if(b.dataset.sv)svTap(b);else if(b.dataset.gsam&&confirmBtn(b,'もう一度押す（今の車両は控えに残ります）'))newSample(b.dataset.gsam);};};
{const _o=openGarage;openGarage=function(){svPaint(document.getElementById('gSamples'));return _o.apply(this,arguments);};}
{const s=document.createElement('style');s.textContent=`.svH{display:flex;align-items:center;gap:8px;box-sizing:border-box;min-height:46px;padding:4px 12px;background:#1b1816;border:1px solid #4a4138;border-radius:6px;color:#f0e6d6;font:600 15px/1.25 inherit;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation}
.svH i{font-style:normal;font-size:20px;line-height:1;width:18px;flex:none}.svH span{flex:1;min-width:0;word-break:keep-all}.svH b{flex:none;font-size:14px;font-weight:400;color:#cbbfae}.svH.on{border-color:#ffb04a;color:#ffc36e}
#gSamples>.svH,#cbPickL>.svH{width:100%;margin:0 0 6px}.svA{display:block;min-height:44px;margin:0 0 8px;padding:0 16px;font-size:14px}.svL{display:flex;gap:6px;flex-wrap:wrap;padding:2px 0 10px}.svL[hidden]{display:none}#gSamples .svL>button{min-height:46px;max-width:100%;white-space:normal}
#arS>.svH,#rcS>.svH{flex:none;width:122px;padding:4px 8px;flex-direction:column;justify-content:center;gap:8px;text-align:center;border:2px solid #7d6b55;border-radius:9px;background:#241b14;font-size:15px}#arS>.svH span,#rcS>.svH span{flex:none}#arS>.svH[aria-expanded=true],#rcS>.svH[aria-expanded=true]{background:#4a3219}#arS>.svH.on,#rcS>.svH.on{border-color:#ffb04a}
@media (max-height:640px){#arS>.svH,#rcS>.svH{flex-direction:row;width:auto;max-width:214px;gap:6px}}@media (min-height:1000px){#arS>.svH{grid-row:1/-1}}`;document.head.append(s);}
gsBuild();
