'use strict';
/* ==== 会話のシーン：上下2つの窓に、顔とせりふが交互に出る（作者の選択 2026-12-30「Aにします。背景の絵も作って見せられますし」） ====
   ・4つの章の chfTalk（js/chalkam-tale.js）と kzTalk（js/klazo-tale.js）を、この画面に差し替える。せりふの書き方 [人, 文, 出す条件] と、呼び方は前のまま。新しい章も chfTalk を呼べば、この見せ方になる
   ・背景：街では街の絵（昼と夜）、荒野では運転中の景色。場面ごとの絵は TLKBG に [話の名前]:'img/talk/…'（.webp と、夜の _n.webp の2枚）と足す
   ・乗組員のリタは、いつも下の窓。ほかの人は、同じ話の間は同じ窓にとどまる
   ・「戻る」（作者 2026-12-31「戻って会話を遡れるようにする」）：見せた画面を TLK.H に1つずつ取っておき、前の姿を見せるだけ。話の進み具合には触らないので、選んだ後に戻っても選び直しにはならない。押すと1つずつ今の所へ進む
   ・いつも、話の終わりの処理（next）は、最後のせりふを見終えるか、選んだときに1回だけ動く */
const TLKBG={};
for(const k of['c1','c1b','c1z','c2','ha','hb','hc','c2v','va','vb','vc','c2z','c3','ask','mum','sena','k1g','k1t'])TLKBG[k]='img/talk/kaigi'; // チャルカムのドームの最上部の会議場（作者 2026-12-31）
for(const k of['find','meet','meet2'])TLKBG[k]='img/talk/hiroba';TLKBG.pact='img/talk/hiroba_n';TLKBG.stone='img/talk/ishibumi'; // クラーゾの広場と円盤・石の碑（作者 2026-12-31）。約束の話は夜まで続くので、いつも夜の絵
// 部屋の絵（作者「1から進めて」2026-12-31）：ハルシャの船の中・ギルドの受付、ドレンのセナの机、クラーゾの坑夫長屋・鉱山の事務所
for(const[g,K]of Object.entries({fune:'h1 h2 y3',guild:'fg1 fg2 fg3 fe ft n1',sena:'fd n2 n4 n6',nagaya:'nadi n1a n1b n2a n2b',kozan:'grem g1a g1b g2a g2b',orva:'v1 v2',daru:'fm fz daru',tiri:'tiri tiri2 told',ura:'k1b k1c k1d',nisa:'vr vr2',hai:'vg',chaya:'k1a',sabi:'y1',kishi:'out',arano:'z1',koya:'z2 y2',kabe:'n3',seres:'n5a n5b',ichi:'fh'}))for(const k of K.split(' '))TLKBG[k]='img/talk/'+g;
// 人ごとの文字の色（作者 2026-12-31「文字の色はキャラごとに変える」「通常画面では前のまま同じ色、ログだけ色つけます」）。「読み返す」の一覧だけで使う。髪や服の色から選んだ、暗い窓で読める明るい色。新しい人はここに足す。足していない人は、名前から決まる色になる
const TLKC={rita:'#ff8fa8',rit2:'#ff8fa8',tiri:'#ffe066',goet:'#a9c4ea',kiri:'#f6f2ea',orva:'#ff9d5e',yona:'#6fbcff',ryuk:'#86e3cd',gado:'#dcb489',roza:'#d6ec9a',zain:'#cfa6ff',masi:'#8fd68a',tani:'#d9bf62',seng:'#c4ecf7',rojin:'#c4ecf7',shik:'#ff7f6e',grem:'#b3cc6e',nadi:'#eeaeea',daru:'#5fd9ea',hako:'#cfc7b8'};
const tlkCol=(p,n)=>TLKC[p]||`hsl(${[...n].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7)},75%,78%)`;
const TLK={on:0,n:0,el:null,pos:{},log:[],H:[],v:-1,T:null,at:0};
{const s=document.createElement('style');s.textContent=`
#tlk{position:fixed;inset:0;z-index:45;display:none;flex-direction:column;align-items:center;gap:12px;box-sizing:border-box;padding:max(28px,env(safe-area-inset-top)) max(28px,env(safe-area-inset-right)) max(28px,env(safe-area-inset-bottom)) max(28px,env(safe-area-inset-left));color:var(--tx);font-size:20px;line-height:1.7;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;overflow:hidden;outline:none}
body.tlk #toast{top:4px!important;bottom:auto!important;z-index:46}
body.tlk>:not(#tlk):not(#cityui):not(#toast):not(.tlkv),body.tlk #cityui .cpanel{visibility:hidden!important}
#tlk .bg,#tlk .bg i{position:absolute;inset:0;background-size:cover;background-repeat:no-repeat}#tlk .bg{z-index:-1;isolation:isolate;pointer-events:none}
#tlk .w,#tlk .m,#tlk .r{width:100%;max-width:1100px;box-sizing:border-box;flex:none}
#tlk .w{position:relative;display:flex;gap:20px;min-height:196px;padding:14px 48px 14px 20px;background:#1e1a16;border:2px solid #80694a;border-left:8px solid var(--ac);box-shadow:inset 0 0 0 3px #1e1a16,inset 0 0 0 4px rgba(128,105,74,.45)}
#tlk .w.off{filter:brightness(.6);border-left-color:#80694a}#tlk .w.no{display:none}
#tlk .w img{width:160px;height:160px;flex:none;object-fit:cover;background:#4a4743;border:2px solid #80694a}
#tlk .x{flex:1;min-width:0;overflow-wrap:anywhere}#tlk .nm{font-weight:700;color:var(--ac);line-height:1.4;margin-bottom:4px}#tlk .nm small{font-size:15px;font-weight:400;color:var(--dim);margin-left:12px}
#tlk .w .go{position:absolute;right:16px;bottom:12px;border:9px solid transparent;border-top:13px solid var(--ac);border-bottom:0}#tlk .w.off .go,#tlk.ask:not(.rev) .go{display:none}
#tlk .t{order:1}#tlk .m{order:2;flex:1 1 0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:12px;overflow:auto}#tlk .r{order:3;display:flex;gap:10px;align-items:center}#tlk .b{order:4}
#tlk .na{background:rgba(20,17,14,.9);border-top:2px solid #80694a;border-bottom:2px solid #80694a;padding:14px 24px;text-align:center}#tlk .na:empty{display:none}
#tlk .c{display:grid;gap:10px;width:min(560px,100%);margin:0 auto}#tlk .c:empty,#tlk.rev .c{display:none}
#tlk button{min-height:48px;margin:0;padding:8px 18px;border:2px solid #80694a;border-radius:0;background:#2a231c;color:var(--tx);font-family:inherit;font-size:16px;cursor:pointer}#tlk button:active{background:#5a3d1d}#tlk button:focus-visible{outline:3px solid #ffe08a;outline-offset:1px}
#tlk .c button{min-height:56px;font-size:19px;font-weight:700;border-left:8px solid var(--ac)}
#tlk button:disabled{opacity:.45}
#tlk .tt{margin-right:auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px 14px;background:rgba(20,17,14,.9);font-size:16px;color:var(--tx)}
#tlk .lg{position:absolute;inset:0;z-index:1;display:none;flex-direction:column;align-items:center;gap:12px;box-sizing:border-box;padding:inherit;background:rgba(14,11,9,.66)}#tlk .lg.on{display:flex}#tlk.lgon>.w,#tlk.lgon>.m,#tlk.lgon>.r{visibility:hidden}#tlk .lg>div{width:100%;max-width:960px;flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;text-shadow:0 1px 3px #000,0 0 6px #000}#tlk .lg p{display:grid;grid-template-columns:7.5em 1fr;gap:12px;margin:0 0 12px}#tlk .lg button{width:min(360px,100%);flex:none}
@media (max-width:760px){#tlk{font-size:16px;gap:8px;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}#tlk .r{order:0;gap:8px}body.tlk #toast{top:246px!important}#tlk .r button{padding:8px;flex:none}#tlk .tt{padding:4px 6px;font-size:14px}#tlk .w{min-height:168px;gap:12px;padding:10px 12px 26px 10px;border-left-width:6px}#tlk .w img{width:88px;height:88px}#tlk .nm small{font-size:13px;margin-left:8px}#tlk .na{padding:10px 14px}#tlk .lg p{grid-template-columns:5.6em 1fr;gap:8px}}
@media (max-height:560px){#tlk{font-size:15px;line-height:1.5;gap:6px;padding-top:8px;padding-bottom:8px}#tlk .w{min-height:96px;gap:12px;padding:6px 40px 6px 10px}#tlk .w img{width:76px;height:76px}#tlk .na{padding:6px 14px}#tlk .m{flex-basis:40px}#tlk .c{grid-auto-flow:column;grid-auto-columns:1fr;width:100%;gap:8px}#tlk .c button{min-height:44px;font-size:15px;padding:4px 10px}#tlk .r{order:0}#tlk button{min-height:44px}#tlk.ask:not(.rev) .w.off{display:none}}
`;document.head.appendChild(s);}
function tlkMake(){if(TLK.el)return TLK.el;const e=TLK.el=document.createElement('div');e.id='tlk';e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-label','会話');
 const w=c=>`<div class="w ${c} no"><span class="f"></span><div class="x"><div class="nm"></div><div class="s" aria-live="polite"></div></div><span class="go"></span></div>`;
 e.innerHTML=`<div class="bg"></div>${w('t')}<div class="m"><div class="na" aria-live="polite"></div><div class="c"></div></div><div class="r"><span class="tt"></span><button data-tlk="prev">戻る</button><button data-tlk="log">読み返す</button><button data-tlk="skip">とばす</button></div>${w('b')}<div class="lg"><div></div><button data-tlk="back">会話に戻る</button></div>`;
 document.body.appendChild(e);for(const c of document.body.children)if(c.id!=='tlk'&&(c.tagName==='CANVAS'||c.querySelector('#gl')))c.classList.add('tlkv'); // 景色の画面だけ残し、ほかのボタンや計器は会話の間だけ隠す
 e.addEventListener('click',v=>{const b=v.target.closest('button'),lg=e.querySelector('.lg');v.stopPropagation();
  if(b){const k=b.dataset.tlk;if(k==='prev')tlkPrev();else if(k==='log')tlkLog(1);else if(k==='back')tlkLog(0);else if(k==='skip')tlkSkip();else if(b.dataset.tlkv!=null)tlkEnd(b.dataset.tlkv);return;}
  if(lg.classList.contains('on'))tlkLog(0);else tlkNext();});
 // 会話の間は、鍵盤の操作を車両やカメラへ渡さない
 addEventListener('keydown',v=>{if(!TLK.on||v.ctrlKey||v.metaKey||v.altKey)return;if(v.key==='Tab')return;v.stopImmediatePropagation();const lg=e.querySelector('.lg').classList.contains('on');
  if(v.key==='Escape'&&lg)tlkLog(0);else if((v.key==='ArrowLeft'||v.key==='Backspace')&&!lg){v.preventDefault();tlkPrev();}else if(v.key==='ArrowRight'&&!lg)tlkNext();else if(v.key==='Enter'||v.key===' '){if(e.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON')return;v.preventDefault();if(!v.repeat&&!lg)tlkNext();}},true);
 return e;}
/* ---- 背景 ---- */
function tlkBack(k){const g=TLK.el.querySelector('.bg');if(TLKBG[k]){const h=hour();g.innerHTML=`<i style="background-image:url(${TLKBG[k]+((h<5.4||h>=18.6)&&!TLKBG[k].endsWith('_n')?'_n':'')}.webp);background-position:center"></i>`;return;}
 const c=CITYUI.open&&CITYUI.city,K=c&&CARTK[c.name],o=K&&cartLoad(c.name);if(!K||o.bad){g.innerHTML='';return;} // 荒野では運転中の景色がそのまま見える
 const h=hour(),n=Math.max(smooth01((h-18.3)/1.4),1-smooth01((h-4.6)/1.5)),dk=K[3]||1,m=(a,q)=>`rgb(${a.map(v=>Math.round(255+(v-255)*q)).join(',')})`,P=`background-position:${K[2]*100}% 45%`,u=s=>`background-image:url(img/city/${K[0]+s}.webp);${P}`;
 g.innerHTML=`<i style="${u('')}"></i>`+(n>.01?`<i style="mix-blend-mode:multiply;background:linear-gradient(${m([46,54,98],n*dk)},${m([66,70,112],n*dk)})"></i><i style="mix-blend-mode:screen;opacity:${n.toFixed(2)};${u('_n')}"></i>`:'');}
/* ---- 進める ---- */
// o：k 話の名前、title 見出し、L せりふ、P 人の一覧、img 人の絵の場所、B 選ぶ物 [[印, 文字],…]（なければ押して進む）、next 終わりの処理（true を返すと、次の画面は自分で出したことにする）、back 元の画面へ戻す
function tlkRun(o){const e=tlkMake();TLK.n++;TLK.T=o;o.i=-1;o.done=0;o.who=[...new Set(o.L.map(l=>l[0]).filter(Boolean))];o.last='';if(!TLK.on){TLK.on=1;TLK.pos={};TLK.log=[];TLK.H=[];document.body.classList.add('tlk');e.style.display='flex';}
 e.querySelector('.tt').textContent=o.title;for(const w of e.querySelectorAll('.w'))w.classList.add('no');e.querySelector('.na').textContent='';e.querySelector('.c').innerHTML='';e.classList.remove('ask');TLK.v=-1;e.classList.remove('rev');tlkLog(0);tlkBack(o.k);e.focus({preventScroll:true});tlkShow();}
function tlkSide(p){const o=TLK.T,S=TLK.pos,at=q=>Object.keys(S).find(n=>S[n]===q);let q=p==='rit2'?'b':S[p];if(!q)q=o.who.includes('rit2')?'t':o.who.length<2?'b':!at('t')?'t':!at('b')?'b':S[o.last]==='t'?'b':'t';const x=at(q);if(x&&x!==p)delete S[x];S[p]=q;return q;}
function tlkShow(){const o=TLK.T,e=TLK.el;o.i++;const l=o.L[o.i];if(!l){if(o.B)tlkAsk();else tlkEnd('');return;}
 const[p,t]=l,na=e.querySelector('.na'),W={t:e.querySelector('.w.t'),b:e.querySelector('.w.b')};for(const w of[W.t,W.b])w.classList.add('off');
 if(!p){na.innerHTML=t+(o.B&&o.i>=o.L.length-1?'':'<span style="color:var(--ac);margin-left:10px">▼</span>');TLK.log.push(['',t]);}
 else{na.textContent='';const q=tlkSide(p),w=W[q],I=o.P[p],im=o.img(p);w.classList.remove('off','no');w.querySelector('.f').innerHTML=im?`<img src="${im}" alt="${I.n}">`:'';w.querySelector('.nm').innerHTML=I.n+(I.r?`<small>${I.r}</small>`:'');w.querySelector('.s').innerHTML=t;o.last=p;TLK.log.push([I.n,t,tlkCol(p,I.n)]);}
 TLK.H.push({o,t:[W.t.className,W.t.innerHTML],b:[W.b.className,W.b.innerHTML],n:na.innerHTML});tlkPb();TLK.at=performance.now();if(o.B&&o.i>=o.L.length-1)tlkAsk();}
/* ---- 戻る ---- */
function tlkPb(){TLK.el.querySelector('[data-tlk=prev]').disabled=(TLK.v<0?TLK.H.length-1:TLK.v)<1;}
function tlkView(i){const e=TLK.el,H=TLK.H,h=H[i],bk=(TLK.v<0?H[H.length-1]:H[TLK.v]).o.k;for(const q of['t','b']){const w=e.querySelector('.w.'+q);w.className=h[q][0];w.innerHTML=h[q][1];}e.querySelector('.na').innerHTML=h.n;e.querySelector('.tt').textContent=h.o.title;if(bk!==h.o.k)tlkBack(h.o.k);TLK.v=i<H.length-1?i:-1;e.classList.toggle('rev',TLK.v>=0);TLK.at=performance.now();tlkPb();}
function tlkPrev(){const i=TLK.v<0?TLK.H.length-1:TLK.v;if(TLK.T&&i>0)tlkView(i-1);}
function tlkAsk(){const o=TLK.T,e=TLK.el;if(e.classList.contains('ask'))return;e.classList.add('ask');e.querySelector('.c').innerHTML=o.B.map(([v,t])=>`<button data-tlkv="${v}">${t}</button>`).join('');}
function tlkNext(){const o=TLK.T;if(o&&TLK.v>=0){if(performance.now()-TLK.at>=160)tlkView(TLK.v+1);return;}if(!o||o.done||TLK.el.classList.contains('ask')||performance.now()-TLK.at<160)return;tlkShow();}
// とばす：残りを読み返しに入れて、選ぶ所か終わりまで進める
function tlkSkip(){const o=TLK.T;if(o&&TLK.v>=0)tlkView(TLK.H.length-1);if(!o||o.done||TLK.el.classList.contains('ask'))return;const n=TLK.n;while(TLK.n===n&&!o.done&&!TLK.el.classList.contains('ask'))tlkShow();}
function tlkEnd(v){const o=TLK.T,n=TLK.n;if(!o||o.done)return;o.done=1;let r=false;try{r=o.next&&o.next(v);saveJobs();if(!r)o.back();}finally{if(TLK.n===n)tlkShut();}}
function tlkShut(){TLK.on=0;TLK.T=null;document.body.classList.remove('tlk');TLK.el.style.display='none';TLK.el.querySelector('.bg').innerHTML='';}
// 読み返す：薄い幕に、名前とせりふだけを上から順に並べる（作者 2026-12-31）。人のいない説明は入れない。どこを押しても会話に戻る
function tlkLog(on){const g=TLK.el.querySelector('.lg');g.classList.toggle('on',!!on);TLK.el.classList.toggle('lgon',!!on);if(on){const d=g.firstElementChild;d.innerHTML=TLK.log.filter(l=>l[0]).map(([n,t,c])=>`<p style="color:${c}"><b>${n}</b><span>${t}</span></p>`).join('')||'<p><b></b><span>まだ、だれも話していません</span></p>';d.scrollTop=d.scrollHeight;}}
/* ---- 4つの章をつなぐ ---- */
const tlkLines=L=>L.filter(l=>!l[2]||l[2]());
chfTalk=function(k,next,B){tlkRun({k,title:CHFTT[k]||'',L:tlkLines(CHFT[k]),P:CHFP,img:p=>{const i=CHFP[p].i;return i===''?'':`img/${i||'chalkam/'+p}.webp`;},B:B||null,next,back:()=>chfBack()});};
kzTalk=function(k,next,btn){tlkRun({k,title:KZTT[k]||KZJ[k.slice(0,2)].b,L:tlkLines(KZT[k]).map(l=>[l[0],l[1].replace('{pay}',PX.klazo.survey.toLocaleString()+'Cr')]),P:KZP,img:p=>`img/klazo/${p}.webp`,B:btn?[['',btn]]:null,next:()=>{next&&next();return false;},back:()=>{CITYUI.page='bar';renderCity();}});};
