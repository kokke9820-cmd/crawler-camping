'use strict';
/* ==== 棚の見出しを畳む・武装を攻撃の種類で並べる（作者の指示 2026-12-31「武装タブをその武器としての攻撃の種類によって並び替える。全ての中のタブを畳んでしまえるようにする」。畳み方は案1「見出しの帯」、武装は9つの見出しを作者が選択） ====
   ・棚の見出し（SEP）は、押すと開く・畳む帯になる。右の数字は中の部品の数。見出しのない並びは、そのタブの名前の帯にする（新しい名前は作らない）
   ・一番上の「全部たたむ／全部ひらく」は、いま開いているタブの帯をまとめて動かす。最初は全部ひらいている
   ・大きい分類（前後・外壁など）をもう一度押すと、その下の小さいタブも畳める。畳んでいる間は、選んでいる小さいタブの名前が下に出る
   ・畳んだことは端末に覚える（crawlerShelfFold）。車両の保存には入れない
   ・畳んだ中に、いま選んでいる部品があると、帯がだいだいになる。案内などが中の部品を指すときは shfShow で開く
   ・武装の分け方：主砲の弾の種類（WSTAT の k）で決める。新しい武器は WSTAT に足せば、自動でその見出しに入る。どれでもない物は「発煙弾・擲弾」
   build-pad.js が、棚の高さをそろえる直前に shfApply を呼ぶ。ほかの棚の直しが全部終わったあとにもう1回呼ぶので、一番あとに読む */
const SHF={F:{},P:{}};try{SHF.F=JSON.parse(localStorage.getItem('crawlerShelfFold'))||{};}catch(e){}try{SHF.P=JSON.parse(localStorage.getItem('crawlerShelfPick'))||{};}catch(e){}
const shfSave=()=>{try{localStorage.setItem('crawlerShelfFold',JSON.stringify(SHF.F));}catch(e){}};
const SHFW=[['機関銃','mg'],['機関砲','ac'],['大砲','he'],['迫撃砲','mortar'],['ミサイル','missile'],['レール砲','rail'],['レーザー','laser'],['発煙弾・擲弾',''],['ラム','rm']];
function shfKind(b){if(/data-rmc=/.test(b))return'rm';const m=b.match(/data-(tool|bks)="([^"]*)"/);if(!m)return null;let k=m[2];if(/^tAtt_rm_/.test(k))return'rm';if(m[1]==='bks'&&BGWN[k])k=BGWN[k][1];const w=WSTAT[k]||WSTAT[k.replace(WPN_PRE,'')];return w&&SHFW.some(q=>q[1]===w.k)?w.k:'';}
function shfWeap(h){const G=new Map(SHFW.map(q=>[q[1],''])),end=[];for(const [n,x] of sepSplit(h)){if(n==='大きさ'||n&&!/data-(tool|bks|rmc)=/.test(x)){end.push(x);continue;}const rest=x.slice(n?x.indexOf('</div>')+6:0).replace(/<button[^]*?<\/button>/g,b=>{const k=shfKind(b);if(k==null)return b;G.set(k,G.get(k)+b);return'';});if(rest.trim())end.push(rest);}
  return SHFW.map(([n,k])=>G.get(k)?SEP(n)+G.get(k):'').join('')+end.join('');}

/* ---- 目次（作者が配置案1を選択 2027-01-02「今の棚に、目次を付ける」） ----
   棚の上に、いまのタブの見出しをいつも出す。押すと、その種類の部品だけが並び、「全部」で前からの帯の並びに戻る。
   選んだ種類はタブごとに端末へ覚える（crawlerShelfPick）。車両の保存には入れない。見出しが2つより少ないタブには出さない */
const shkTab=()=>editMode+'|'+palTab[editMode],shkNow=()=>UIL.bp&&SHF.P[shkTab()]||'';
function shkSet(n){const f=()=>{if(n)SHF.P[shkTab()]=n;else delete SHF.P[shkTab()];try{localStorage.setItem('crawlerShelfPick',JSON.stringify(SHF.P));}catch(e){}shfPaint();};if(typeof BKEEP!=='undefined'&&BKEEP.swap)BKEEP.swap(f);else f();if(typeof itScrollUpd==='function')itScrollUpd();}
// 縦長の画面は棚が低いので、「使い方」を目次の右の端に並べて、1行分を部品に使う
const shkRow=on=>document.getElementById('palR').classList.toggle('toc',on);
function shkBox(){let t=document.getElementById('shT');if(!t){t=document.createElement('div');t.id='shT';document.getElementById('items').before(t);t.addEventListener('click',e=>{const b=e.target.closest('[data-shp]');if(b)shkSet(b.dataset.shp);});}return t;}
function shkDraw(N,p,hold){const t=shkBox();if(t.dataset.ps)return;/* 塗装は js/paint-shelf.js が使う */const k=N.length>1?shkTab()+N.join('|'):'';if(t.dataset.k!==k){t.dataset.k=k;t.replaceChildren();if(k)for(const n of['',...N]){const b=document.createElement('button');b.type='button';b.dataset.shp=n;b.textContent=n||'全部';t.append(b);}t.scrollTop=t.scrollLeft=0;}
  t.style.display=k?'':'none';shkRow(!!k);let on=null;for(const b of t.children){const o=b.dataset.shp===p;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o);b.classList.toggle('hold',!o&&!!p&&!!hold&&b.dataset.shp===hold);if(o)on=b;}
  if(on&&t.dataset.n!==k+p){t.dataset.n=k+p;const a=on.offsetTop-t.offsetTop,l=on.offsetLeft-t.offsetLeft;if(a<t.scrollTop||a+on.offsetHeight>t.scrollTop+t.clientHeight)t.scrollTop=a-8;if(l<t.scrollLeft||l+on.offsetWidth>t.scrollLeft+t.clientWidth)t.scrollLeft=l-8;}}

/* ---- 見出しの帯 ---- */
const shfKey=n=>editMode+'|'+palTab[editMode]+'|'+n,shfTab=()=>TABL[palTab[editMode]]||palTab[editMode];
function shfApply(){const I=document.getElementById('items');if(!I||editMode==='view')return;const isH=e=>e.classList.contains('shf')||e.tagName==='DIV'&&/vertical-rl/.test(e.getAttribute('style')||'');
  if(![...I.children].some(e=>e.matches('button:not(.shf):not(.shfall)')||isH(e)))return;
  const mk=(n,c)=>{const b=document.createElement('button');b.type='button';b.className=c;b.dataset.shf=n;return b;};
  for(const e of[...I.children])if(isH(e)&&!e.classList.contains('shf')){const b=mk(e.textContent.trim(),'shf');b.innerHTML='<i></i><span></span><b></b>';b.children[1].textContent=b.dataset.shf;e.replaceWith(b);}
  let a=I.querySelector(':scope>.shfall');if(!a){a=mk('','shfall');I.prepend(a);}
  const f=a.nextElementSibling;if(f&&!f.classList.contains('shf')){const b=mk(shfTab(),'shf');b.innerHTML='<i></i><span></span><b></b>';b.children[1].textContent=b.dataset.shf;a.after(b);}
  I.onclick=e=>{const b=e.target.closest('.shf,.shfall');if(!b||b.parentNode!==I)return;if(b===a){const H=[...I.querySelectorAll(':scope>.shf')].filter(x=>x.style.display!=='none'),any=H.some(x=>!SHF.F[shfKey(x.dataset.shf)]);for(const x of H){const k=shfKey(x.dataset.shf);if(any)SHF.F[k]=1;else delete SHF.F[k];}I.scrollTop=0;}
    else{const k=shfKey(b.dataset.shf);if(SHF.F[k])delete SHF.F[k];else SHF.F[k]=1;}shfSave();shfPaint();if(b!==a&&b.getAttribute('aria-expanded')==='true'&&!document.body.classList.contains('land'))b.scrollIntoView({block:'start'});/* 縦画面は棚が低いので、開いた帯を棚の上にそろえる */else b.scrollIntoView({block:'nearest'});if(typeof itScrollUpd==='function')itScrollUpd();};
  shfPaint();}
function shfPaint(){const I=document.getElementById('items'),a=I&&I.querySelector(':scope>.shfall');if(!a){if(I)shkDraw([],'');return;}let h=null,n=0,on=false,m=0,open=0;const N=[];let hold='',p=shkNow();if(p&&![...I.children].some(e=>e.classList.contains('shf')&&e.dataset.shf===p))p='';
  const end=()=>{if(!h)return;const c=!!SHF.F[shfKey(h.dataset.shf)];h.style.display=n<0?'none':'';h.setAttribute('aria-expanded',!c);h.children[0].textContent=c?'▸':'▾';h.children[2].textContent=n>0?n:'';h.classList.toggle('on',c&&on);if(on)hold=h.dataset.shf;if(n>=0){m++;if(!c)open++;if(!N.includes(h.dataset.shf))N.push(h.dataset.shf);}h.classList.toggle('shfoff',!!p);};
  for(const e of I.children){if(e===a)continue;if(e.classList.contains('shf')){end();h=e;n=-1;on=false;continue;}if(e.style.display!=='none'){if(n<0)n=0;if(e.matches('button,label'))n++;if(e.classList.contains('on')&&e.dataset.tool)on=true;}e.classList.toggle('shfoff',!!h&&(p?h.dataset.shf!==p:!!SHF.F[shfKey(h.dataset.shf)]));}
  end();a.style.display=m>1?'':'none';a.textContent=open?'全部たたむ':'全部ひらく';a.classList.toggle('shfoff',!!p);shkDraw(N,p,hold);}
// 畳んだ中の部品を見せる
function shfShow(e){if(!e||!e.classList||!e.classList.contains('shfoff'))return false;let h=e;while(h&&!h.classList.contains('shf'))h=h.previousElementSibling;if(!h)return false;delete SHF.F[shfKey(h.dataset.shf)];shfSave();if(shkNow())shkSet(h.dataset.shf);else shfPaint();return true;}

/* ---- 小さいタブの列 ---- */
const shfG=()=>grpOf(editMode,palTab[editMode]);
function shfGrp(){const g=shfG(),k=editMode+'|分類|'+(g?g[0]:'');if(SHF.F[k])delete SHF.F[k];else SHF.F[k]=1;shfSave();shfTabs();}
function shfTabs(){const T=document.getElementById('tabs'),g=shfG();if(!T||!g||!UIL.bp)return;const b=T.querySelector('.tg>button.on'),ts=T.querySelector('.ts'),has=!!ts&&ts.querySelectorAll('[data-tab]').length>1,c=has&&!!SHF.F[editMode+'|分類|'+g[0]];if(ts)ts.classList.toggle('shf0',c);if(b){b.classList.toggle('shfg',has);b.classList.toggle('shfc',c);b.dataset.sub=shfTab();if(has){b.setAttribute('aria-expanded',!c);b.onclick=shfGrp;}}}

{const s=document.createElement('style');s.textContent=`#items>.shf,#items>.shfall{grid-column:1/-1;flex:1 0 100%;box-sizing:border-box;display:flex;align-items:center;gap:6px;min-height:44px;padding:4px 10px;background:#1b1816;border:1px solid #4a4138;border-radius:6px;color:#f0e6d6;font-size:14px;font-weight:600;line-height:1.25;text-align:left;touch-action:pan-y}
body:not(.land) #items>.shf[aria-expanded=false],body:not(.land) #items>.shfall{flex:1 0 calc(50% - 8px)}
#items>.shfall{justify-content:center;font-weight:400}#items>.shf i{font-style:normal;font-size:12px;width:12px;flex:none}#items>.shf span{flex:1;min-width:0;overflow-wrap:anywhere}#items>.shf b{flex:none;font-size:12px;font-weight:400;color:#b9ad9c}#items>.shf.on{border-color:var(--ac);color:var(--ac)}#items>.shfoff{display:none!important}
#shT{flex:none;display:flex;gap:6px;min-width:0;scrollbar-width:thin;scrollbar-color:#6b6053 transparent;overscroll-behavior:contain}body.land #shT{display:grid;grid-template-columns:repeat(auto-fit,minmax(60px,1fr));grid-auto-rows:max-content;max-height:46%;overflow:hidden auto;padding-bottom:6px;border-bottom:1px solid #4a4138}body:not(.land) #shT{overflow:auto hidden;scrollbar-width:none;margin-right:80px}body.bp:not(.land) #palR>#bpF{order:3}body.bp:not(.land) #palR.toc>#bpF{position:absolute;top:0;right:0;z-index:1}body.bp:not(.land) #palR.toc>#bpF .it{padding:4px 10px}#shT:empty,body:not(.bp) #shT{display:none!important}
#shT>button{flex:none;min-width:0;min-height:44px;padding:3px 4px;border:1px solid #4a4138;border-radius:6px;background:#1b1816;color:#f0e6d6;font-size:13px;line-height:1.2;overflow-wrap:anywhere;touch-action:manipulation}body:not(.land) #shT>button{padding:3px 12px;white-space:nowrap}#shT>.on{background:var(--ac);border-color:var(--ac);color:#201a12;font-weight:700}#shT>.hold{border-color:var(--ac)}
#tabs .ts.shf0>[data-tab]{display:none}body.land #tabs .tg>.ts.shf0{display:none!important}#tabs .tg>.shfg::after{content:' ▾';font-size:12px}#tabs .tg>.shfg.shfc::after{content:'▸ ' attr(data-sub);display:block;font-size:12px;font-weight:400}`;document.head.append(s);}
afterLoad(()=>{{const _w=EXTTABS['武装'];EXTTABS['武装']=function(){return shfWeap(_w.apply(this,arguments));};}
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);shfApply();shfTabs();return r;};}{const _u=updPal;updPal=function(){const r=_u.apply(this,arguments);shfPaint();return r;};}
  if(editMode!=='view')buildPalette();});
