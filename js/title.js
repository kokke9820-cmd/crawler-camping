'use strict';
/* タイトル画面と、ゲームの部品の読み込み（いちばん先に動く。ほかのファイルの物は使わない）
   ・タイトルの間は、ゲームの部品を動かさない（通信で取り寄せておくだけ）。だから重い処理で止まることがない
   ・ボタンを押したら、index.html の <template id="gameFiles"> の並びの順に、部品を1つずつ読む。0.05秒ごとに画面を描く時間をはさむ
   ・動く飾り（絵・砂ぼこり・棒）は transform と opacity だけで動かす。重い処理の間も、画面を描く側だけで動き続ける */
const GAMELOAD={after:[],last:[],done:false};window.GAMELOAD=GAMELOAD;
window.GAMEREADY=new Promise(r=>GAMELOAD.ok=r); // 遊べるようになったら終わる（点検の道具が待つ）
/* タイトルの字（作者の指示 2026-12-24「フォントは入れ替えられるように」）。ここだけ直せば、題名と板の字が全部替わる
   ・TFONTUSE＝ふだん使う番号。アドレスに ?font=1 を付けて開くと、画面の札で見くらべて選べる（選んだ字はその端末が覚える）
   ・t＝題名、b＝板と札。左から順に、端末にある字を使う。字のファイルを足すときは file:'font/名前.woff2' と書く（t と b の先頭に自動で入る） */
const TFONT=[
  {n:'古い看板の字',file:'font/wdxl-title.woff2',t:'"Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif'}, // WDXL Lubrifont JP N（作者が選んだ 2026-12-25）。使う433字だけ。足りない字は後ろの字で出る
  {n:'太いゴシック',t:'"Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif'},
  {n:'明朝',t:'"Hiragino Mincho ProN","Yu Mincho Demibold","Yu Mincho","Noto Serif CJK JP",serif'},
  {n:'丸ゴシック',t:'"Hiragino Maru Gothic ProN","JK丸ゴシック Medium","BIZ UDPGothic",sans-serif'},
  {n:'教科書体',t:'"YuKyokasho","Klee","UD Digi Kyokasho NP-B","UD Digi Kyokasho NP",serif'},
];
const TFONTUSE=0;
(function(){
  const $=id=>document.getElementById(id),T=$('title'),wait=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(r=>{const t=setTimeout(r,120);requestAnimationFrame(()=>{clearTimeout(t);r();});});
  const get=k=>{try{return sessionStorage.getItem(k);}catch(e){return null;}},put=(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);}catch(e){}},has=k=>{try{return!!localStorage.getItem(k);}catch(e){return false;}};
  const FK='crawlerTitleFont',fontSet=i=>{const f=TFONT[i]||TFONT[TFONTUSE];let t=f.t;if(f.file){const u='tfont'+i;if(!f.on){f.on=1;const x=new FontFace(u,`url(${f.file})`,{display:'block'});document.fonts.add(x);x.load().catch(()=>{});}t=`"${u}",${t}`;if(!f.b)f.b=t;}T.style.setProperty('--ft',t);T.style.setProperty('--fb',f.b||t);};
  let fi=TFONTUSE;try{const v=localStorage.getItem(FK);if(v!=null&&TFONT[+v])fi=+v;}catch(e){}fontSet(fi);
  document.body.classList.add('titling');
  const Q=new URLSearchParams(location.search),FILES=[...$('gameFiles').content.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')).filter(s=>!s.includes('js/debug.js')||Q.get('debug')==='1');
  /* ---- 取り寄せ：ブラウザに覚えさせておくだけで、動かさない ---- */
  const GOT=new Map();let next=0,hurry=false;
  const fetch1=u=>{let p=GOT.get(u);if(!p)GOT.set(u,p=fetch(u,{priority:hurry?'high':'low'}).then(r=>r.arrayBuffer()).then(()=>{},()=>{}));return p;};
  const worker=async()=>{while(next<FILES.length)await fetch1(FILES[next++]);};
  const prefetch=()=>{for(let i=0;i<4;i++)worker();};
  /* ---- 読み込み ---- */
  let shown=0;const bar=(v,t)=>{shown=Math.max(shown,v);$('tBar').style.transform='scaleX('+shown+')';$('tLoad').setAttribute('aria-valuenow',Math.round(shown*100));if(t&&$('tMsg').textContent!==t)$('tMsg').textContent=t;};
  const script=u=>new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.async=false;s.onload=ok;s.onerror=()=>{s.remove();ng(new Error('読めない '+u));};document.body.appendChild(s);});
  const load=async u=>{await fetch1(u);for(let k=0;;k++)try{return await script(u);}catch(e){if(k>=2)throw e;await wait(600*(k+1));}};
  async function shaders(){ // 描く手順の準備が裏で終わるのを待つ。初めて開いたときだけ長い
    const t0=performance.now();while(glBusy()){const t=performance.now()-t0;bar(.6+.25*(1-Math.exp(-t/6000)),t>2500?'絵を描く準備をしています（初めてのときは少しかかります）':'絵を描く準備をしています');await wait(60);}
    glInit();await raf();ldInit();await raf();}
  let going=false;
  async function run(){if(going)return;going=true;hurry=true;T.classList.add('go');$('tMenu').inert=true;$('tAsk').hidden=true;if(!T.querySelector('.pk'))$('tMenu').hidden=true;bar(.02,'荷物を積み込んでいます');await raf();await raf();prefetch();
    let drew=performance.now();try{const at=FILES.findIndex(f=>f.includes('js/start.js'));
      for(let i=0;i<FILES.length;i++){if(i===at){await shaders();bar(.87,'車両を組み立てています');await raf();await raf();}
        await load(FILES[i]);bar(i<at?.02+.58*(i+1)/at:.88+.08*(i-at+1)/(FILES.length-at));if(performance.now()-drew>50){await raf();drew=performance.now();}} // 小さい部品は続けて読み、0.05秒たつごとに1回だけ画面を描く（1つずつ待つと、250個で数秒のむだになる）
      while(glBusy())await wait(40); // 工房の部屋の分（js/bay.js）
      glBgGo(); // 人と風景の分は、ここから裏で準備する。先に頼むと、上の物が後回しになって始まるのが遅れる
      GAMELOAD.done=true;for(const f of GAMELOAD.after.splice(0).concat(GAMELOAD.last.splice(0)))try{f();}catch(e){console.error(e);}
      bar(1,'出発します');await raf();await raf();await wait(60);
      document.body.classList.remove('titling');T.classList.add('bye');GAMELOAD.ok();setTimeout(()=>T.remove(),600);
    }catch(e){console.error(e);$('tMsg').textContent='読み込めませんでした。電波の良い所で、もう一度押してください';$('tRetry').hidden=false;$('tRetry').focus();}}
  $('tRetry').onclick=()=>location.reload();
  if(get('crawlerNoTitle')==='1'||Q.get('start')==='1'){run();return;} // 同じタブで開き直したときは、そのまま読み込む
  /* ---- タイトル ---- */
  const go=(mode,ng,tr)=>{if(going)return;put('crawlerNoTitle','1');put('crawlerMode',mode);try{for(const k of['crawlerTownEdit','crawlerModCity','crawlerModPick','crawlerModFrom','crawlerModEdit','crawlerTrial'])sessionStorage.removeItem(k);}catch(e){}/* 街に置く画面の印（js/town-edit.js）を残さない */if(ng)put('crawlerNewGame',ng);if(tr)put('crawlerTrial',tr);run();};
  // 旅の絵札（js/card.js が、遊んでいる間に残す）：車両の絵と街の名前。上半分が色、下半分が透けぐあいの1枚の絵
  const J=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}};
  const paint=(src,host,sun)=>new Promise(r=>{const im=new Image();im.onerror=()=>r(null);im.onload=()=>{const w=im.width,h=im.height>>1,c=document.createElement('canvas');if(!w||!h)return r(null);c.width=w;c.height=h;const g=c.getContext('2d');
      g.drawImage(im,0,h,w,h,0,0,w,h);const m=g.getImageData(0,0,w,h),d=m.data;g.drawImage(im,0,0,w,h,0,0,w,h);const q=g.getImageData(0,0,w,h),e=q.data;
      for(let i=0;i<e.length;i+=4){if(sun){const x=(i/4%w)/w,y=(i/4/w|0)/h,k=(.62+.5*x)*(1.06-.34*y);const n=.46,g=Math.max(0,x-.5)*.5;e[i]=e[i]*k*1.05*n+24+60*g;e[i+1]=e[i+1]*k*.95*n+10+38*g;e[i+2]=e[i+2]*k*.8*n+5+16*g;}e[i+3]=d[i];}// 砂ぼこりの逆光：暗い影になり、右の端だけ明るい
      g.putImageData(q,0,0);c.setAttribute('aria-hidden','true');host.append(c);r(c);};im.src=src;});
  const save=has('crawlerFortress_v2'),card=J('crawlerCard')||{},old=J('crawlerOldTrip');
  paint(save&&card.img||'img/title/car0.jpg',$('tCar'),true);
  const wh=J('crawlerWhere');if(save&&wh&&wh.place){const m=wh.min%1440,z=v=>String(v|0).padStart(2,'0');$('tTown').innerHTML='<span></span><time></time>';$('tTown').children[0].textContent=wh.place;$('tTown').children[1].textContent=z(m/60)+':'+z(m%60);$('tTown').hidden=false;}
  for(const m of[$('tMenu'),$('tTry')])m.addEventListener('click',e=>{const b=e.target.closest('.bd');if(b&&!going){for(const x of T.querySelectorAll('.pk'))x.classList.remove('pk');b.classList.add('pk');}},true);
  if(save)$('tPlay').hidden=false;else $('tNew').classList.add('top'); // 続ける旅がないときは「始める」がいちばん大きい板になる
  $('tPlay').onclick=()=>go(null);$('tBuild').onclick=()=>go('build');$('tTour').onclick=()=>go('tour');
  // 試験場：同じ場所が「走行試験」「戦闘試験」「戻る」に替わる
  const tryOn=on=>{$('tMenu').hidden=on;$('tTry').hidden=!on;$(on?'tRun':'tTest').focus({preventScroll:true});};$('tTest').onclick=()=>tryOn(true);$('tBack').onclick=()=>tryOn(false);$('tRun').onclick=()=>go('build',null,'run');$('tFight').onclick=()=>go('build',null,'fight');
  // 始めると今の旅は控えに移る（「控え」で戻せるので聞かない）。前の控えが消えるときだけ、取り消せないので確かめる
  $('tNew').onclick=()=>{if(!(save&&old))return go(null,'wipe');$('tAskMsg').innerHTML='今の旅は控えになります。<br>この控えの旅は消えます。<br>元に戻せません。';$('tMenu').hidden=true;$('tAsk').hidden=false;$('tNo').focus({preventScroll:true});};
  $('tYes').onclick=()=>{$('tAsk').hidden=true;$('tMenu').hidden=false;go(null,'wipe');};$('tNo').onclick=()=>{$('tAsk').hidden=true;$('tMenu').hidden=false;$('tNew').focus({preventScroll:true});};
  if(old){T.classList.add('old');$('tOld').hidden=false;$('tOld').onclick=()=>go(null,'swap');let oc=null;try{oc=JSON.parse(old.d.crawlerCard).img;}catch(e){}if(oc){paint(oc,$('tOld'));paint(oc,$('tAsk'));}}
  if(Q.get('font')==='1'){const d=document.createElement('div');d.className='fp';d.innerHTML='<button aria-label="前の字">◀</button><span></span><button aria-label="次の字">▶</button>';T.append(d);const[a,z]=d.querySelectorAll('button'),mv=k=>{fi=(fi+k+TFONT.length)%TFONT.length;fontSet(fi);d.children[1].textContent=TFONT[fi].n;try{localStorage.setItem(FK,fi);}catch(e){}};mv(0);a.onclick=()=>mv(-1);z.onclick=()=>mv(1);}
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!going&&!$('tAsk').hidden)$('tNo').click();else if(e.key==='Escape'&&!going&&!$('tTry').hidden)$('tBack').click();});
  if(document.readyState==='complete')prefetch();else addEventListener('load',()=>setTimeout(prefetch,200),{once:true});
})();
