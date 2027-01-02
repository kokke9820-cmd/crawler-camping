'use strict';
/* ==== 新しい物がある所の「！」（作者の指示 2027-01-02「新しい情報や売り物、依頼、重要な話や更新があるところにビックリマークを出す」） ====
   ・街の入口のボタンと、中の見出し・行に出す。見た物は消える（その画面を開いている間は、行の印を残す）。話せる会話・渡せる品・報告は、済ませるまで残る
   ・出る物：交易＝まだ見ていない売り物・水不足の始まり／依頼＝まだ見ていない受けられる依頼・渡せる品や報告・上がったランク／酒場＝始められる会話・新しい街の話・初めての噂・街の人の新しい言葉／ノート＝読んでいない話／スーツ＝新しく売ってくれる強いスーツ
   ・覚えておく所は JOBST.nw（c 街ごと：j 依頼・t 売り物・d 水不足・s 言葉、r ランク、q 噂、k スーツ）。街の入口にボタンを足すファイルより後に読む */
const NWS={on:new Set(),pg:''};
const nwM=i=>`<em class="nwm${i?' i':''}" role="img" aria-label="新しい物があります">!</em>`,nwH=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))|0;return h;};
function nwS(c){const N=JOBST.nw||(JOBST.nw={c:{},q:[]});return N.c[c.name]||(N.c[c.name]={j:[],t:[],d:0,s:[]});}
// まだ見ていない物か（この画面で印を付けた物は、画面を出るまで新しいまま）
const nwNew=(L,k)=>NWS.on.has(k)||!(L||[]).includes(k),nwSee=(L,k)=>{NWS.on.add(k);if(!L.includes(k))L.push(k);};
/* ---- それぞれの場所の、新しい物 ---- */
const nwJobs=c=>{const L=nwS(c).j;return offers(c).filter(o=>!canTake(o)&&nwNew(L,o.key)).map(o=>o.key);};
const nwDone=c=>JOBST.active.map((j,i)=>j.type==='supply'&&j.from===c.name&&(INV[j.res]||0)>=j.amt||['survey','hunt','obs'].includes(j.type)&&j.done&&j.from===c.name||j.fk==='fix'&&j.to===c.name&&!JFK.fix.need()?i:-1).filter(i=>i>=0);
function nwRank(){const N=JOBST.nw||(JOBST.nw={c:{},q:[]}),R=N.r||(N.r=Object.fromEntries(Object.keys(GLD).map(k=>[k,guildRank(k)])));return Object.keys(GLD).filter(k=>guildRank(k)>(R[k]||0)||NWS.on.has('r'+k));}
const nwGoods=c=>{const L=nwS(c).t;return Object.keys(PRICE).filter(k=>buyPrice(c.name,k)!=null&&nwNew(L,k));},nwDry=c=>ecDry(c.name)>0&&(!nwS(c).d||NWS.on.has('dry'));
// 街の話：物語の人の話（段ごと）と、セナの話（段ごと）
function nwTale(c){const s=storyNow(),L=[];if(s&&s.at===c.name&&repOf(c.name)>=(s.rep||0))L.push('st'+JOBST.story.ch);if(c.name==='ドレン交易所')L.push('mk'+mkPh());return L.filter(k=>nwNew(nwS(c).s,k));}
const nwReady=c=>{const s=storyNow();return!!(s&&s.at===c.name&&repOf(c.name)>=(s.rep||0)&&s.need());};
const nwSay=c=>{const t=cityTalk(c.name);return t&&nwNew(nwS(c).s,nwH(t));},nwRum=c=>{const r=rumorFor(c);nwS(c);return!r.heard&&!JOBST.nw.q.includes(nwH(r.text));};
const nwSuit=c=>{const S=PX.suitShop;return c.name!==S.town?[]:Object.keys(S.rep).filter(k=>!suNo(k)&&!(JOBST.nw&&JOBST.nw.k||[]).includes(k));};
const NWT={trade:c=>nwDry(c)||nwGoods(c).length,job:c=>nwJobs(c).length||nwDone(c).length||nwRank().length,bar:c=>tkwList(c).length||nwReady(c)||nwTale(c).length||nwSay(c)||nwRum(c)};
const nwPut=(e,i)=>{if(!e||e.querySelector(':scope>.nwm'))return;e.insertAdjacentHTML(i?'afterbegin':'beforeend',nwM(i));};
/* ---- 街の入口 ---- */
{const r0=renderCity;renderCity=function(){if(NWS.pg!==CITYUI.page){NWS.pg=CITYUI.page;NWS.on.clear();}const r=r0.apply(this,arguments);if(CITYUI.page!=='top'||BUILDMODE)return r;const m=document.querySelector('#cyBody .cmenu'),c=CITYUI.city;if(!m)return r;
  for(const k in NWT)if(NWT[k](c))nwPut(m.querySelector(`[data-p="${k}"]`));if(ntNews())nwPut(m.querySelector('[data-note]'));if(nwSuit(c).length)nwPut(m.querySelector('[data-suit]'));document.querySelectorAll('#tkw button').forEach(b=>nwPut(b));return r;};
 const o0=openCity;openCity=function(){NWS.pg='';return o0.apply(this,arguments);};}
/* ---- 依頼 ---- */
{const r0=renderJobs;renderJobs=function(body,foot,c){const r=r0.apply(this,arguments);if(BUILDMODE)return r;const tb=body.querySelector(':scope>.tb');
  const draw=()=>{const J=nwJobs(c),D=nwDone(c),R=nwRank(),S=nwS(c),t=JLT.t,tab=(k,v)=>{const b=tb&&tb.querySelector(`[data-jl="${k}"]`),o=b&&b.querySelector('.nwm');if(v)nwPut(b);else if(o)o.remove();};
   for(const k of J)nwPut(body.querySelector(`[data-jp="${CSS.escape(k)}"]>span`),1);for(const i of D)nwPut(body.querySelector(`[data-jp="@${i}"]`),1);for(const k of R)nwPut(body.querySelector(`.gd[data-g="${k}"] b`),1);
   if(t==='b'){const now=new Set(offers(c).map(o=>o.key));S.j=S.j.filter(k=>now.has(k));J.forEach(k=>nwSee(S.j,k));}
   if(t==='g')for(const k of R){NWS.on.add('r'+k);JOBST.nw.r[k]=guildRank(k);}
   tab('b',t!=='b'&&J.some(k=>!NWS.on.has(k)));tab('a',D.length);tab('g',t!=='g'&&R.some(k=>!NWS.on.has('r'+k)));saveJobs();};
  draw();if(tb)tb.addEventListener('click',draw);return r;};}
/* ---- 交易 ---- 初めての街では全部が新しいので、行には付けない */
{const d0=tdDraw;tdDraw=function(body,foot,c){const r=d0.apply(this,arguments);if(BUILDMODE)return r;const S=nwS(c),first=!S.t.length||NWS.on.has('first'),G=nwGoods(c),q=body.querySelector(':scope>.note b');
  if(first)NWS.on.add('first');else for(const k of G)nwPut(body.querySelector(`.tdR[data-k="${k}"] .nm>b`),1);if(nwDry(c)){if(q)nwPut(q,1);NWS.on.add('dry');}S.d=ecDry(c.name)>0?1:0;for(const k of G)nwSee(S.t,k);saveJobs();return r;};}
/* ---- 酒場 ---- */
{const b0=barDraw;barDraw=function(body,foot,c){const r=b0.apply(this,arguments);if(BUILDMODE)return r;const S=nwS(c),T=body.querySelector('#brT'),L=tkwList(c);
  for(const q of L)nwPut(T.querySelector(`[data-${q.kz?'kz':'ck'}="${CSS.escape(q.k)}"]`),1);if(nwReady(c))nwPut(T.querySelector('[data-story]'),1);
  for(const k of nwTale(c)){nwPut(k.startsWith('mk')?T.querySelector('#mkSena>div'):T.querySelector('[data-tale]'),1);nwSee(S.s,k);}
  if(nwRum(c))nwPut(body.querySelector('[data-nw="rum"]'),1);if(nwSay(c)){nwPut(body.querySelector('[data-nw="say"] small'),1);nwSee(S.s,nwH(cityTalk(c.name)));}saveJobs();return r;};
 const h0=hearRumor;hearRumor=function(c){const r=h0.apply(this,arguments),Q=(nwS(c),JOBST.nw.q),k=nwH(rumorFor(c).text);if(!Q.includes(k))Q.push(k);if(Q.length>200)Q.shift();saveJobs();return r;};}
/* ---- スーツ ---- */
{const o0=suwOpen;suwOpen=function(){const c=CITYUI.open&&!BUILDMODE&&CITYUI.city,L=c?nwSuit(c):[],r=o0.apply(this,arguments);if(L.length){nwS(c);JOBST.nw.k=(JOBST.nw.k||[]).concat(L);saveJobs();const e=document.querySelector('#cyBody [data-suit] .nwm');if(e)e.remove();}return r;};}
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#cityui .cmenu button,#cityui .cbody .tb button,#cityui #tkw button{position:relative}
.nwm{position:absolute;right:4px;top:4px;box-sizing:border-box;width:20px;height:20px;border:2px solid #1c130d;border-radius:50%;background:#ffd24a;color:#1c130d;font:900 14px/16px "Hiragino Sans","Noto Sans JP",sans-serif;text-align:center;text-indent:0}
.nwm.i{position:static;display:inline-block;margin-right:6px;vertical-align:1px}`}));
