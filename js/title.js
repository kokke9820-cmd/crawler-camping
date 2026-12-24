'use strict';
/* タイトル画面と、ゲームの部品の読み込み（いちばん先に動く。ほかのファイルの物は使わない）
   ・タイトルの間は、ゲームの部品を動かさない（通信で取り寄せておくだけ）。だから重い処理で止まることがない
   ・ボタンを押したら、index.html の <template id="gameFiles"> の並びの順に、部品を1つずつ読む。間に画面を描く時間をはさむ
   ・動く飾り（絵・砂ぼこり・棒）は transform と opacity だけで動かす。重い処理の間も、画面を描く側だけで動き続ける */
const GAMELOAD={after:[],done:false};window.GAMELOAD=GAMELOAD;
window.GAMEREADY=new Promise(r=>GAMELOAD.ok=r); // 遊べるようになったら終わる（点検の道具が待つ）
(function(){
  const $=id=>document.getElementById(id),T=$('title'),wait=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(r=>{const t=setTimeout(r,120);requestAnimationFrame(()=>{clearTimeout(t);r();});});
  const get=k=>{try{return sessionStorage.getItem(k);}catch(e){return null;}},put=(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);}catch(e){}},has=k=>{try{return!!localStorage.getItem(k);}catch(e){return false;}};
  document.body.classList.add('titling');
  const Q=new URLSearchParams(location.search),FILES=[...$('gameFiles').content.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')).filter(s=>!s.includes('js/debug.js')||Q.get('debug')==='1');
  /* ---- 取り寄せ：ブラウザに覚えさせておくだけで、動かさない ---- */
  const GOT=new Map();let next=0,hurry=false;
  const fetch1=u=>{let p=GOT.get(u);if(!p)GOT.set(u,p=fetch(u,{priority:hurry?'high':'low'}).then(r=>r.arrayBuffer()).then(()=>{},()=>{}));return p;};
  const worker=async()=>{while(next<FILES.length)await fetch1(FILES[next++]);};
  const prefetch=()=>{for(let i=0;i<4;i++)worker();};
  /* ---- 読み込み ---- */
  let shown=0;const bar=(v,t)=>{shown=Math.max(shown,v);$('tBar').style.transform='rotate('+(shown-1)*126+'deg)';$('tLoad').setAttribute('aria-valuenow',Math.round(shown*100));if(t&&$('tMsg').textContent!==t)$('tMsg').textContent=t;};
  const script=u=>new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.async=false;s.onload=ok;s.onerror=()=>{s.remove();ng(new Error('読めない '+u));};document.body.appendChild(s);});
  const load=async u=>{await fetch1(u);for(let k=0;;k++)try{return await script(u);}catch(e){if(k>=2)throw e;await wait(600*(k+1));}};
  async function shaders(){ // 描く手順の準備が裏で終わるのを待つ。初めて開いたときだけ長い
    const t0=performance.now();while(glBusy()){const t=performance.now()-t0;bar(.6+.25*(1-Math.exp(-t/6000)),t>2500?'絵を描く準備をしています（初めてのときは少しかかります）':'絵を描く準備をしています');await wait(60);}
    glInit();await raf();ldInit();await raf();}
  let going=false;
  async function run(){if(going)return;going=true;hurry=true;T.classList.add('go');$('tMenu').inert=true;$('tAsk').hidden=true;bar(.02,'荷物を積み込んでいます');await raf();await raf();prefetch();
    try{const at=FILES.findIndex(f=>f.includes('js/start.js'));
      for(let i=0;i<FILES.length;i++){if(i===at){await shaders();bar(.87,'車両を組み立てています');await raf();await raf();}
        await load(FILES[i]);bar(i<at?.02+.58*(i+1)/at:.88+.08*(i-at+1)/(FILES.length-at));await raf();}
      while(glBusy())await wait(40); // 工房の部屋の分（js/bay.js）
      glBgGo(); // 人と風景の分は、ここから裏で準備する。先に頼むと、上の物が後回しになって始まるのが遅れる
      GAMELOAD.done=true;for(const f of GAMELOAD.after.splice(0))try{f();}catch(e){console.error(e);}
      bar(1,'出発します');await raf();await raf();await wait(60);
      document.body.classList.remove('titling');T.classList.add('bye');GAMELOAD.ok();setTimeout(()=>T.remove(),600);
    }catch(e){console.error(e);$('tMsg').textContent='読み込めませんでした。電波の良い所で、もう一度押してください';$('tRetry').hidden=false;$('tRetry').focus();}}
  $('tRetry').onclick=()=>location.reload();
  if(get('crawlerNoTitle')==='1'||Q.get('start')==='1'){run();return;} // 同じタブで開き直したときは、そのまま読み込む
  /* ---- タイトル ---- */
  const go=(mode,ng)=>{if(going)return;put('crawlerNoTitle','1');put('crawlerMode',mode);if(ng)put('crawlerNewGame',ng);run();};
  const ask=(msg,yes,f)=>{$('tAskMsg').textContent=msg;$('tYes').textContent=yes;$('tMenu').hidden=$('tHint').hidden=true;$('tAsk').hidden=false;$('tYes').onclick=f;$('tNo').onclick=()=>{$('tAsk').hidden=true;$('tMenu').hidden=$('tHint').hidden=false;};$('tNo').focus({preventScroll:true});};
  const save=has('crawlerFortress_v2');
  // まん中の大きな丸は「いちばん先に押す物」。今の旅がないときは「新しい旅」をまん中にし、「旅を続ける」を左の扇へ移す
  if(!save){const p=$('tPlay'),n=$('tNew');for(const k of['title','aria-label']){const v=p.getAttribute(k);p.setAttribute(k,n.getAttribute(k));n.setAttribute(k,v);}n.querySelector('text').textContent='旅を続ける';n.querySelector('.ic').innerHTML='<path d="M-9 -13L13 0L-9 13Z"/>';p.querySelector('text').textContent='新しい旅';p.id='tNew';n.id='tPlay';}
  const HT=save?'まん中を押すと、旅を続けます':'まん中を押すと、旅が始まります',hint=e=>{const b=e&&e.target.closest&&e.target.closest('#tMenu button');$('tHint').textContent=b?b.title:HT;};hint();
  for(const k of['mouseover','focusin'])$('tMenu').addEventListener(k,hint);for(const k of['mouseleave','focusout'])$('tMenu').addEventListener(k,()=>hint());
  $('tPlay').onclick=()=>go(null);$('tBuild').onclick=()=>go('build');$('tTour').onclick=()=>go('tour');
  $('tNew').onclick=()=>save?ask('今の旅（車両・乗組員・お金・持ち物・依頼）は控えに移します。タイトルの「控えの旅」で、いつでも入れ替えて戻せます。','新しく旅を始める',()=>go(null,'wipe')):go(null,'wipe');
  if(has('crawlerOldTrip')){$('tOld').hidden=false;T.classList.add('old');$('tOld').onclick=()=>ask('控えの旅に戻します。今の旅は控えに移り、もう一度押すと入れ替わります。','控えの旅に戻す',()=>go(null,'swap'));}
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!going&&!$('tAsk').hidden)$('tNo').click();});
  if(document.readyState==='complete')prefetch();else addEventListener('load',()=>setTimeout(prefetch,200),{once:true});
})();
