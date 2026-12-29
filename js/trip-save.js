'use strict';
/* ==== 旅のセーブとゲームオーバー（作者の指示 2026-12-29「負けたらゲームオーバー、セーブか前の街からやり直す」「イベント戦闘の枠では常にゲームオーバーがある」。画面は配置案2「手帳」を作者が選択） ====
   ・セーブの中身：旅の保存の鍵（js/core.js の TRIPKEYS）を全部写した物。置き場所は、大きい保存場所の crawlerSaveDB（m＝一覧に出す分、d＝中身）
   ・種類 k：hand 自分で押した物（TSV.max 個まで）、town 街を出たとき、battle 物語の戦いの直前、back セーブからやり直す直前。hand のほかは自動で、旅ごとに1つずつ
   ・やり直し：保存の鍵を書きかえてから、ページを開き直す。途中で失敗したら、書きかえる前に戻す
   ・TSV.lock：真の間は、旅の保存の鍵を書きかえない。物語の戦いの間は、これで「戦いの直前」のまま残る（途中でページを閉じても、直前から始まる）
   ・物語の戦いを作るとき：始める直前に await tsFight()、勝ったら tsFightEnd()、負けたら tsOver()。その場でやり直せる戦い（大空洞）は tsOver({retry:やり直す働き})
   base-house.js の片づけは、セーブの中の基地で使っている写しを残す（tsBases） */
const TSV={L:[],lock:0,over:null,busy:0,max:20,all:0,del:'',trip:'',raw:null};
const tsOn=()=>!BUILDMODE&&!TOURMODE;
if(tsOn()){const P=Storage.prototype,st=P.setItem,rm=P.removeItem,no=(o,k)=>TSV.lock&&o===localStorage&&TRIPKEYS.includes(k);TSV.raw={st,rm};
  P.setItem=function(k,v){if(!no(this,k))st.call(this,k,v);};P.removeItem=function(k){if(!no(this,k))rm.call(this,k);};
  // 旅ごとの名札。ほかの旅のセーブと混ざらないため
  try{TSV.trip=localStorage.getItem('crawlerTripId')||'';if(!TSV.trip){TSV.trip='t'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);localStorage.setItem('crawlerTripId',TSV.trip);}}catch(e){}}
/* ---- 置き場所 ---- */
let TSDB=null;const tsDB=()=>TSDB||(TSDB=new Promise((res,rej)=>{const q=indexedDB.open('crawlerSaveDB',1);q.onupgradeneeded=()=>{q.result.createObjectStore('m',{keyPath:'id'});q.result.createObjectStore('d',{keyPath:'id'});};q.onsuccess=()=>res(q.result);q.onerror=()=>{TSDB=null;rej(q.error);};}));
const tsTx=async f=>{const d=await tsDB();return new Promise((res,rej)=>{const t=d.transaction(['m','d'],'readwrite');f(t.objectStore('m'),t.objectStore('d'));t.oncomplete=()=>res(true);t.onerror=t.onabort=()=>rej(t.error);});};
const tsMetas=async()=>asReq((await tsDB()).transaction('m','readonly').objectStore('m').getAll());
async function tsList(){try{const a=await tsMetas();TSV.L=a.filter(m=>m.trip===TSV.trip).sort((p,q)=>q.t-p.t);}catch(e){console.warn('セーブの一覧',e);}if(DMENU.open==='diNote'&&DRIVE.on)dmShow();return TSV.L;}
// セーブの中の基地で使っている、建物と停めた車両の名札（片づけてはいけない物）
const tsBases=async()=>(await tsMetas()).map(m=>m.base||'').join('');
/* ---- 残す ---- */
function tsFlush(){for(const f of[save,saveWorld,saveInv,saveCr,crewSave,saveJobs,saveSites,ecSave,baSave,tcWhere])try{f();}catch(e){console.warn('セーブの前の保存',e);}}
// 旅の絵札（上半分が色、下半分が透けぐあい）から、一覧に出す小さい絵を作る
const tsImg=c=>new Promise(r=>{let s='';try{s=JSON.parse(c||'null').img;}catch(e){}if(!s)return r('');const im=new Image();im.onerror=()=>r('');im.onload=()=>{try{const w=im.width,h=im.height>>1,k=Math.min(96/w,60/h),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k)),o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
  g.drawImage(im,0,h,w,h,0,0,W,H);const m=g.getImageData(0,0,W,H).data;g.drawImage(im,0,0,w,h,0,0,W,H);const q=g.getImageData(0,0,W,H);for(let i=0;i<m.length;i+=4)q.data[i+3]=m[i];g.putImageData(q,0,0);r(o.toDataURL('image/png'));}catch(e){r('');}};im.src=s;});
async function tsKeep(k,place){if(!tsOn()||TSV.lock)return null;tsFlush();const d={};for(const q of TRIPKEYS){const v=localStorage.getItem(q);if(v!=null)d[q]=v;}if(!d.crawlerFortress_v2)return null;
  const t=Date.now(),r={id:k==='hand'?'hand:'+t:k+':'+TSV.trip,k,t,trip:TSV.trip,place:place||tcPlace(VEH.x,VEH.z),min:Math.floor(gameMin),base:d.crawlerBase||'',img:''};
  try{r.img=await tsImg(d.crawlerCard);await tsTx((m,D)=>{m.put(r);D.put({id:r.id,d});});await tsList();return r;}
  catch(e){console.warn('セーブ',e);saveWarn('セーブを残せませんでした（端末の保存場所が使えないか、いっぱいです）');return null;}}
// 今はセーブできない理由。できるときは空
function tsWhy(){if(TSV.busy)return'少し待ってください';if(TSV.lock)return'戦いの間は、セーブできません';if(typeof DPZ!=='undefined'&&DPZ.on)return'大空洞の中では、セーブできません';if(TC.on)return'試験の間は、セーブできません';if(typeof SUJ!=='undefined'&&SUJ)return'外の人が戻ってから、セーブできます';if(FA.on)return'着地してから、セーブできます';return'';}
async function tsHand(){const w=tsWhy();if(w)return toast(w);if(TSV.L.filter(m=>m.k==='hand').length>=TSV.max)return toast(`セーブは${TSV.max}個までです。古いセーブを消すと、残せます`);TSV.busy=1;try{const r=await tsKeep('hand');if(r)toast(`セーブしました：${r.place}　${tsTime(r.min)}`);}finally{TSV.busy=0;}}
async function tsDrop(m){try{await tsTx((a,b)=>{a.delete(m.id);b.delete(m.id);});}catch(e){console.warn(e);}TSV.del='';await tsList();toast('セーブを消しました');}
/* ---- やり直す ---- */
function tsGo(){try{sessionStorage.setItem('crawlerNoTitle','1');sessionStorage.setItem('crawlerGo','1');}catch(e){}location.reload();}
async function tsLoad(m){if(TSV.busy)return;TSV.busy=1;const lk=TSV.lock;let d=null;
  try{const o=await asReq((await tsDB()).transaction('d','readonly').objectStore('d').get(m.id));d=o&&o.d;}catch(e){console.warn(e);}
  if(!d||!d.crawlerFortress_v2){TSV.busy=0;return toast('このセーブは読み込めません');}
  if(!TSV.over&&!lk&&!(typeof DPZ!=='undefined'&&DPZ.on))await tsKeep('back');/* やり直す前の旅も、1つだけ残す */
  TSV.lock=1;const L=localStorage,{st,rm}=TSV.raw,old={};for(const k of TRIPKEYS){const v=L.getItem(k);if(v!=null)old[k]=v;}
  const put=o=>{for(const k of TRIPKEYS)rm.call(L,k);for(const k in o)if(TRIPKEYS.includes(k))st.call(L,k,o[k]);st.call(L,'crawlerTripId',TSV.trip);};
  try{put(d);}catch(e){console.error(e);try{put(old);}catch(x){}TSV.lock=lk;TSV.busy=0;return toast('端末の保存場所がいっぱいで、読み込めませんでした。今の旅は、そのままです');}
  toast('セーブを開いています');tsGo();}
if(tsOn()){let go=false;try{go=sessionStorage.getItem('crawlerGo')==='1';sessionStorage.removeItem('crawlerGo');}catch(e){}
  if(go)GAMELOAD.last.push(()=>setTimeout(()=>{if(!DRIVE.on&&!CITYUI.open)startDrive();},60));
  // 今の旅でも控えの旅でもない物を片づけて、一覧を読む
  afterLoad(async()=>{try{const a=await tsMetas(),s=localStorage.getItem('crawlerOldTrip'),o=s?JSON.parse(s):null,ok=new Set([TSV.trip,o&&o.d&&o.d.crawlerTripId]),D=a.filter(m=>!ok.has(m.trip));if(D.length)await tsTx((m,d)=>D.forEach(q=>{m.delete(q.id);d.delete(q.id);}));}catch(e){console.warn('セーブの片づけ',e);}tsList();});
  // 街を出るとき（改造のあとに走り出すときも）に、自動で残す
  const tw=()=>{if(TSV.lock||TC.on||!DRIVE.on)return;/* 改造の画面を開いただけのとき・会計で止まったときは、残さない */const c=cityAt(VEH.x,VEH.z);if(c)tsKeep('town',c.name);};
  {const c0=closeCity;closeCity=function(){const r=c0.apply(this,arguments);setTimeout(tw,0);return r;};const s0=startDrive;startDrive=function(){const on=DRIVE.on,r=s0.apply(this,arguments);if(!on)setTimeout(tw,0);return r;};}}
/* ---- 物語の戦い ---- */
async function tsFight(){if(!tsOn()||TSV.lock)return;const p=tsKeep('battle');/* 保存の鍵は、呼んだその場で書き終わっている */TSV.lock=1;await p;}
function tsFightEnd(){if(!tsOn())return;TSV.lock=0;tsFlush();}
/* ---- 旅の手帳の行 ---- */
const tsTime=m=>`${Math.floor(m/1440)+1}日目 ${String(Math.floor(m%1440/60)).padStart(2,'0')}:${String(Math.floor(m%60)).padStart(2,'0')}`,TSN={town:'街を出たとき',battle:'戦いの直前',back:'やり直す前'};
{const n0=DMR.diNote;DMR.diNote=function(){const R=n0.apply(this,arguments);if(!tsOn())return R;const L=TSV.all?TSV.L:TSV.L.slice(0,3),A=[{k:'sv',n:'セーブする',v:'',c:'go',go:tsHand}];
  for(const m of L){const s=[['ここからやり直す','',0,()=>tsLoad(m)]];if(m.k!=='hand')s.unshift(['自動のセーブ',TSN[m.k]]);else s.push([TSV.del===m.id?'もう一度押すと消えます':'このセーブを消す','',TSV.del===m.id,()=>{if(TSV.del===m.id)tsDrop(m);else TSV.del=m.id;}]);A.push({k:'s'+m.id+m.t,n:m.place,v:tsTime(m.min),img:m.img,c:'sv',s});}
  if(TSV.L.length>3)A.push({k:'sm',n:TSV.all?'新しい3つだけにする':'ほかのセーブ',v:TSV.all?'':TSV.L.length-3+'個',go:()=>{TSV.all=TSV.all?0:1;}});return A.concat(R);};}
/* ---- ゲームオーバー ---- 動けない車両と戦いの跡を暗くして見せ、右下にやり直す所を出す */
function tsOver(o){if(TSV.over||!tsOn())return;o=o||{};TSV.over=o;TSV.lock=1;DPAD.clear();cbFire(false);const e=document.createElement('div');e.id='tsOver';e.setAttribute('role','dialog');e.tabIndex=-1;e.setAttribute('aria-label','ゲームオーバー');e.innerHTML='<h1>ゲームオーバー</h1><div class="b"></div>';document.body.appendChild(e);document.body.classList.add('tsover');
  for(const v of['pointerdown','click','wheel','touchstart'])e.addEventListener(v,x=>x.stopPropagation(),{passive:true});tsOverUi();}
function tsOverUi(list){const e=document.getElementById('tsOver'),o=TSV.over;if(!e||!o)return;const B=e.querySelector('.b'),town=TSV.L.find(m=>m.k==='town'),b=(k,t,c,off)=>`<button type="button" data-o="${k}" class="${c||''}" ${off?'disabled':''}>${t}</button>`;
  B.className='b'+(list?' l':'');B.innerHTML=list?`<div class="ls">${TSV.L.filter(m=>m.k!=='battle').map(m=>b(m.id,`${m.img?`<img src="${m.img}" alt="">`:''}<span>${dmE(m.place)}${m.k!=='hand'?`<small>${TSN[m.k]}</small>`:''}</span><i>${tsTime(m.min)}</i>`,'sv')).join('')||'<p>セーブは、まだありません</p>'}</div>`+b('<','戻る'):b('r','戦いの直前から','go')+(town?b('t',`前の街から（${dmE(town.place)}）`):'')+b('l','ほかのセーブ');
  B.querySelectorAll('[data-o]').forEach(q=>q.onclick=()=>{const k=q.dataset.o;if(k==='l')return tsOverUi(1);if(k==='<')return tsOverUi();if(k==='r')return tsRetry();const m=k==='t'?town:TSV.L.find(m=>m.id===k);if(m)tsLoad(m);});
  e.focus({preventScroll:true});}
function tsRetry(){const o=TSV.over;if(!o||TSV.busy)return;if(!o.retry)return tsGo();document.getElementById('tsOver').remove();document.body.classList.remove('tsover');TSV.over=null;TSV.lock=0;o.retry();}
// ゲームオーバーの間は、旅を進めない
{const d0=driveUpdate;driveUpdate=function(){if(!TSV.over)return d0.apply(this,arguments);};const l0=lifeTick;lifeTick=function(){if(!TSV.over)return l0.apply(this,arguments);};const b0=burnFuel;burnFuel=function(){if(!TSV.over)return b0.apply(this,arguments);};}
{const s=document.createElement('style');s.textContent=`
#diTree .r img{width:52px;height:34px;object-fit:contain;flex:none;margin:-2px 0}#diTree .r.sv{min-height:48px}#diTree .r.sv>span{flex:0 1 auto;min-width:0}#diTree .r.sv>b{white-space:nowrap;font-size:14px}#diTree button.r.sv::before{order:9;margin-left:2px}
#diTree button.r.go{background:#f0a83c;color:#1c1712;border-color:#14100c;font-weight:700;min-height:52px;font-size:17px;justify-content:center}#diTree button.r.go::before{display:none}#diTree .r.go>b{display:none}
body.tsover>:not(canvas):not(#tsOver):not(#toast){visibility:hidden!important}body.tsover>:not(canvas):not(#tsOver) *{visibility:hidden!important}#tsOver:focus{outline:none}#tsOver{position:fixed;inset:0;z-index:90;color:#f4ead6;background:linear-gradient(180deg,rgba(10,7,5,.72),rgba(10,7,5,.34) 45%,rgba(10,7,5,.78));touch-action:none}#tsOver h1{position:absolute;left:clamp(20px,5vw,64px);top:clamp(20px,7vh,72px);margin:0;font-size:clamp(34px,6.4vw,72px);line-height:1.15;font-weight:800;letter-spacing:.04em;text-shadow:0 2px 12px rgba(0,0,0,.6)}
#tsOver .b{position:absolute;right:clamp(16px,4vw,48px);bottom:clamp(16px,5vh,48px);width:min(340px,calc(100vw - 32px));display:grid;gap:12px}#tsOver button{box-sizing:border-box;width:100%;min-height:56px;margin:0;padding:8px 16px;border:3px solid #14100c;border-radius:0;background:#4a3f34;color:#f4ead6;font-family:inherit;font-size:18px;font-weight:700;line-height:1.35;touch-action:manipulation;cursor:pointer}#tsOver button.go{background:#f0a83c;color:#1c1712}#tsOver button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}#tsOver button:active{transform:translateY(2px)}
#tsOver .b.l{width:min(460px,calc(100vw - 32px))}#tsOver .ls{display:grid;gap:8px;max-height:min(56vh,520px);overflow-y:auto;touch-action:pan-y;padding:5px;margin:-5px}#tsOver button.sv{display:flex;align-items:center;gap:12px;text-align:left;font-size:16px}#tsOver .sv img{width:64px;height:42px;object-fit:contain}#tsOver .sv span{flex:1;min-width:0}#tsOver .sv small{display:block;font-size:14px;font-weight:400;color:#d8c8ae}#tsOver .sv i{font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap}#tsOver p{margin:0;font-size:16px}`;document.head.appendChild(s);}
