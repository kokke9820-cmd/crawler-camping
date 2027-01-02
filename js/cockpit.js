'use strict';
/* ==== 運転席の盤と、旅の運転画面の並べ方（作者の指示と選択 2027-01-02） ====
   ・盤：左下の角につながる1枚の板に、移動の扇・最高速度の弧・ギア・丸い計器3つをまとめる（「ひとかたまりの車両の内装風に」「革部分はいらない。砂色で、方向のメーターの矢印を消す。速度メーターを少し大きく、速度制限のバーを速度メーターの上に︵の形で」）。
     下地の絵は img/cockpit.webp（幅380・高さ396の2倍の大きさ）。上に乗る物は js/pad-art.js（扇）・speed-limit.js（弧）・gear-lever.js（ギア）・drive-ui.js（針と数字）。場所は、どれも盤の目盛り（幅380）× --fu で決める
   ・計器を押すと盤をしまい、扇と小さな車両の絵だけになる（#dpad.shut）
   ・旅の運転中（body.ck）だけ、確認用のボタンをしまい、配置案1（両手の親指に集める）に並べる。自由に車両を作る画面・試験場は、今までどおり全部出す
   ・「≡」の一番下の「確認用のボタン」をオンにすると、しまったボタンが戻る（body.ckd。最初はオフ。端末に覚える：crawlerCkDev）
   ・敵や危険な生物が近づいたら、早送りを1倍に戻す（ckDanger。1回戻したら、危険が去るまでは、もう一度速くしても戻さない） */
const CKPT={on:false,dev:(()=>{try{return localStorage.getItem('crawlerCkDev')==='1';}catch(e){return false;}})(),dz:0,t:0,tk:''};
const ckTrip=()=>DRIVE.on&&!BUILDMODE&&!(typeof TC!=='undefined'&&TC.on)&&!document.body.classList.contains('tst');
/* ---- 危険が近いか ---- */
function ckDanger(){if(SF.on&&/load|stop|fight/.test(SF.st))return'車両が道をふさいでいる';if(MKG.A||MKG.w)return'地面の下から音がする';
  for(const O of HU.L){if(O.dead||!O.K||!O.K.atk||O.K.pal||O.dg>.3&&O.md!=='hunt')continue;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(O.md==='hunt'||O.mad||O.rg>0||O.K.md==='atk'&&d<(O.K.see||60)*1.8+60)return O.name+'が近い';}
  return'';}
(function(){const pad=document.getElementById('dpad'),hud=document.getElementById('drivehud'),top=document.getElementById('top'),$=i=>document.getElementById(i);if(!pad)return;
  const bg=document.createElement('div');bg.className='ckp';bg.setAttribute('aria-hidden','true');pad.prepend(bg);
  for(const n of['pointerdown','wheel'])bg.addEventListener(n,e=>e.stopPropagation(),{passive:true});
  /* ---- 左上の札・右の親指の丸・時間の一覧 ---- */
  const mk=(t,id,h)=>{const e=document.createElement(t);e.id=id;if(t==='button')e.type='button';e.innerHTML=h||'';hud.append(e);return e;};
  const info=mk('div','ckInfo','<b></b><span></span><div></div>'),fire=mk('button','ckFire','撃つ'),face=mk('button','ckFace','顔を<br>ねらう'),city=mk('button','ckCity','<small></small>街に入る'),ts=mk('div','ckTs');
  ts.hidden=true;ts.setAttribute('role','group');ts.setAttribute('aria-label','時間の速さ');ts.innerHTML=TSTEPS.map(v=>`<button type="button" data-v="${v}">×${v}</button>`).join('');document.body.append(ts);
  const q=s=>document.querySelector('#hudCards '+s),fb=()=>q('[data-hn="fire"],[data-sf="fire"]');
  fire.onclick=()=>{cbFire(!CB.fire);DRIVE.hudT=5;tick();};face.onclick=()=>{CB.aim=CB.aim==='face'?'auto':'face';DRIVE.hudT=5;tick();};city.onclick=()=>$('bCity').click();
  const sp=$('bSpeed'),stp=$('bStop');
  const tsShut=()=>{ts.hidden=true;sp.setAttribute('aria-expanded','false');};
  sp.addEventListener('click',e=>{if(!CKPT.on||CKPT.dev||!e.detail)return;e.stopImmediatePropagation();if(!ts.hidden)return tsShut();ts.hidden=false;sp.setAttribute('aria-expanded','true');const r=sp.getBoundingClientRect(),w=ts.offsetWidth,h=ts.offsetHeight;ts.style.left=clamp(r.right-w,8,innerWidth-w-8)+'px';ts.style.top=(r.bottom+h+8>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+'px';},true);
  ts.onclick=e=>{const b=e.target.closest('button');if(b){setTS(+b.dataset.v);tsShut();}};
  addEventListener('pointerdown',e=>{if(!ts.hidden&&!ts.contains(e.target)&&!sp.contains(e.target))tsShut();},true);
  const PS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z"/></svg>',PL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500v17L20 12z"/></svg>';
  function time(){if(!CKPT.on||CKPT.dev)return;sp.textContent='×'+(timeScale||tsLast||1);stp.innerHTML=timeScale?PS:PL;stp.setAttribute('aria-label',timeScale?'止める':'動かす');sp.setAttribute('aria-label',`時間の速さ ${timeScale||tsLast||1}倍${timeScale?'':'（停止中）'}`);sp.classList.toggle('fast',timeScale>1);ts.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v===timeScale));}
  {const _t=setTS;setTS=function(){const r=_t.apply(this,arguments);time();return r;};}
  /* ---- カメラの一覧に「車内を見る」「後ろへ戻す」 ---- */
  {const L=$('camList'),b=(k,n,d)=>{const e=document.createElement('button');e.type='button';e.dataset.ck=k;e.title=n;e.setAttribute('aria-label',n);e.innerHTML=`<svg viewBox="0 0 66 40" aria-hidden="true">${d}</svg>`;L.insertBefore(e,L.querySelector('.mo'));return e;};
   b('back','視点を車両の後ろへ戻す','<path class="v" d="M26 5h14v15H26z"/><path class="c" d="M28 35l5-9 5 9z"/><path class="l" d="M54 9v14q0 7-9 7M49 25l-5 5 5 5"/>').onclick=()=>{setDriveCam();$('bCamV').click();};
   b('in','車内を見る（止まって降りる）','<path class="v n" d="M7 8h52v25H7z"/><path class="v" d="M12 23h15v10H12zM12 18h6v5h-6z"/><path class="l" d="M39 33V16h12v17"/>').onclick=()=>{$('bCamV').click();stopDrive();if(!DRIVE.on){setMode('in');toast('車内です。上の「走らせる」を押すと、運転に戻ります');}};}
  /* ---- 「≡」：旅で要らない物をしまい、いちばん下に「確認用のボタン」 ---- */
  const db=document.createElement('button'),dl=()=>{db.textContent='確認用のボタン：'+(CKPT.dev?'オン（しまったボタンも出す）':'オフ');};db.id='ckDev';db.onclick=()=>{CKPT.dev=!CKPT.dev;try{localStorage.setItem('crawlerCkDev',CKPT.dev?'1':'0');}catch(e){}dl();CKPT.k='';tick();toast(CKPT.dev?'確認用のボタンを出しました':'確認用のボタンをしまいました');};dl();
  afterLoad(()=>{const m=$('topMenu');m.append(db);const no=/試験モード|どこでも改造|重さを測る/;let day=0;for(const e of[...m.children]){if(e.id==='bDay')day=1;else if(day===1&&e.tagName==='DIV'){e.classList.add('ckx');day=2;}if(['bDay','bStats'].includes(e.id)||no.test(e.textContent)||e.tagName==='DIV'&&e.textContent==='昼と夜')e.classList.add('ckx');}
    const mp=$('bmMapBtn');if(mp){mp.setAttribute('aria-label','大きな地図を開く');mp.title='大きな地図を開く';mp.insertAdjacentHTML('beforeend','');const t=mp.textContent;mp.innerHTML=`<span>${t}</span><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 11l11-5v31L5 42zM19 6l10 5v31l-10-5zM32 11l11-5v31l-11 5z"/></svg>`;}
    document.body.style.setProperty('--dn',DMENU.I.length);tick();setInterval(tick,200);});
  {const _o=openGarage;openGarage=function(t){if(CKPT.on&&!CKPT.dev&&(t==='new'||t==null&&gTab==='new'))t='car';return _o.call(this,t);};}
  {const _s=startDrive,_e=stopDrive;startDrive=function(){const r=_s.apply(this,arguments);tick();return r;};stopDrive=function(){const r=_e.apply(this,arguments);tick();return r;};}
  /* ---- 0.2秒ごと：出す物を決める ---- */
  const put=(e,v)=>{if(e.textContent!==v)e.textContent=v;},show=(e,v)=>{if(e.hidden===v)e.hidden=!v;};
  function tick(){const on=ckTrip(),k=on+'/'+CKPT.dev;if(k!==CKPT.k){CKPT.k=k;CKPT.on=on;document.body.classList.toggle('ck',on);document.body.classList.toggle('ckd',on&&CKPT.dev);tsShut();
      if(on&&!CKPT.dev)time();else{stp.removeAttribute('aria-label');sp.removeAttribute('aria-label');sp.classList.remove('fast');setTS(timeScale);}DMENU.pl=null;}
    if(!on||document.hidden)return;const m=Math.floor(gameMin)%1440,T=$('hudTxt').querySelector('small'),D=$('hudTxt').querySelector('.sp2>span');
    put(info.children[0],String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));put(info.children[1],D?D.textContent.replace('km/h','').trim().split('　')[0]:'');put(info.children[2],T?T.textContent.replace('🏙','').trim():'');
    const f=fb(),c=$('bCity'),a=q('[data-hn="face"]');show(fire,!!f);show(face,!!a);if(f){put(fire,CB.fire?'やめる':'撃つ');fire.classList.toggle('on',!!CB.fire);}if(a){face.classList.toggle('on',CB.aim==='face');face.setAttribute('aria-pressed',CB.aim==='face');}
    const C=c&&c.classList.contains('on')&&!CITYUI.open?cityAt(VEH.x,VEH.z):null;show(city,!!C);if(C)put(city.firstChild,C.name);city.classList.toggle('up',!!f);
    // 早送りを1倍に戻す
    const n=performance.now();if(n-CKPT.t>400){CKPT.t=n;let w='';try{w=ckDanger();}catch(e){if(!CKPT.er){CKPT.er=1;console.warn('危険の見張り',e);}}if(w){if(timeScale>1&&!CKPT.dz){setTS(1);toast(w+'ので、時間を1倍に戻しました');}CKPT.dz=n;}else if(CKPT.dz&&n-CKPT.dz>8000)CKPT.dz=0;}}
  const st=document.createElement('style');st.textContent=`
#dpad{--fu:.95;display:block;left:env(safe-area-inset-left,0px);bottom:0;width:calc(380px*var(--fu));height:calc(396px*var(--fu));isolation:isolate;pointer-events:none}
body.short #dpad{--fu:.66}@media (max-width:560px){body:not(.short) #dpad{--fu:.7}}@media (max-width:372px){body:not(.short) #dpad{--fu:.62}}
#dpad .ckp{position:absolute;inset:0;background:url(img/cockpit.webp) 0 0/100% 100% no-repeat;filter:drop-shadow(2px -2px 5px rgba(0,0,0,.4))}
#dpad .ckp::before{content:'';position:absolute;left:0;right:0;top:20%;bottom:0;pointer-events:auto}/* 盤の上では、景色を回さない */
#dpad .ckp::after{content:'';position:absolute;right:calc(100% - 1px);top:16.2%;bottom:0;width:env(safe-area-inset-left,0px);background:#8a7350}/* 画面の左がへこんだスマホ：すき間を盤の色でうめる */
#dpad.shut{left:calc(12px + env(safe-area-inset-left,0px));bottom:8px;width:calc(208px*var(--fu));height:calc(218px*var(--fu) + 38px)}#dpad.shut .ckp{display:none}
#ckInfo,#ckFire,#ckFace,#ckCity,#ckTs{display:none}#bmMapBtn svg{display:none}
#camList [data-ck]{display:none}body.ck #camList [data-ck]{display:block}
body.ck:not(.ckd) .ckx,body.ck:not(.ckd) #garage :is([data-gt="new"],[data-gp="new"],[data-gl]){display:none!important}/* 走っている間は、車庫で車両を替えたり作ったりできない（保存・受け渡し・控え・書き出しは使える） */body:not(.ck) #ckDev{display:none}
/* ---- 旅の運転画面 ---- */
body.ck #hudTop,body.ck #hudSky,body.ck #lvbar,body.ck #viewbar{display:none!important}
body.ck:not(.ckd) #top{left:auto;right:calc(10px + env(safe-area-inset-right,0px));top:10px;width:auto;padding:0;gap:8px;background:none;border:0;box-shadow:none;backdrop-filter:none;overflow:visible;display:flex!important}
body.ck:not(.ckd) #top>*:not(#bSpeed):not(#bStop):not(#bMenu){display:none!important}
body.ck:not(.ckd) #top button{position:static;min-height:46px;min-width:48px;height:46px;margin:0;padding:0 12px;border-radius:12px;background:rgba(24,20,17,.88);border:1px solid rgba(255,220,170,.3);color:#f6e8cf;font-size:18px;font-weight:700;box-shadow:none!important}
body.ck:not(.ckd) #top #bSpeed{order:1;min-width:58px}body.ck:not(.ckd) #top #bStop{order:2;padding:0 11px}body.ck:not(.ckd) #top #bMenu{order:3}body.ck:not(.ckd) #top svg{display:block;width:24px;height:24px;fill:currentColor}
body.ck:not(.ckd) #top #bSpeed.fast,body.ck:not(.ckd) #top #bStop.paused{background:var(--ac);color:#2a1a08}
body.ck #ckInfo{display:block;position:fixed;left:calc(12px + env(safe-area-inset-left,0px));top:10px;z-index:4;max-width:min(300px,calc(100vw - 210px));padding:7px 12px;border-radius:10px;background:rgba(26,18,11,.66);color:#f6e8cf;font-size:14px;line-height:1.5;pointer-events:none}#ckInfo b{font-size:16px;margin-right:12px}#ckInfo div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ckInfo div:empty{display:none}
body.ckd #ckInfo{top:64px}body.ckd:not(.short) #hudSky{display:block!important}
body.ck #hudCards{left:50%;top:10px;transform:translateX(-50%);max-width:min(440px,calc(100vw - 560px));width:max-content}body.ckd #hudCards{top:64px}
body.ck #hudCards [data-hn="fire"],body.ck #hudCards [data-hn="face"],body.ck #hudCards [data-sf="fire"]{display:none}
#ckTs{position:fixed;z-index:20;grid-template-columns:repeat(4,52px);gap:6px;padding:8px;border-radius:14px;background:rgba(24,20,17,.94);border:1px solid rgba(255,220,170,.3)}#ckTs:not([hidden]){display:grid}#ckTs button{min-height:46px;padding:0;border-radius:10px;background:rgba(255,235,205,.1);color:#f6e8cf;border:0;font-size:16px;font-weight:700}#ckTs button.on{background:var(--ac);color:#2a1a08}
body.ck #ckFire:not([hidden]),body.ck #ckCity:not([hidden]){display:flex;flex-direction:column;align-items:center;justify-content:center;position:fixed;z-index:5;right:204px;bottom:14px;width:112px;height:112px;min-height:0;padding:0;border-radius:50%;border:4px solid #2a1f14;background:radial-gradient(circle at 40% 30%,#ffcf85,#f0a24a 60%,#b56a1c);color:#2a1706;font-weight:800;font-size:25px;line-height:1.25;box-shadow:0 0 0 2px #c9b48c,0 3px 8px rgba(0,0,0,.5);touch-action:manipulation}
#ckFire.on{background:radial-gradient(circle at 40% 30%,#ff9d7a,#d8492e 60%,#8a2413)!important;color:#fff3e4!important}#ckFire:active,#ckCity:active{transform:translateY(2px)}
body.ck #ckCity:not([hidden]){font-size:20px}#ckCity small{font-size:13px;font-weight:700;white-space:nowrap}body.ck #ckCity.up:not([hidden]){bottom:140px}
body.ck #ckFace:not([hidden]){display:block;position:fixed;z-index:5;right:330px;bottom:92px;width:74px;min-height:50px;padding:0;border-radius:12px;border:1px solid rgba(255,220,170,.4);background:rgba(24,20,17,.88);color:#f6e8cf;font-size:14px;font-weight:700;line-height:1.3}body.ck #ckFace.on{background:var(--ac)!important;color:#2a1a08!important}
body.ck #bJump{right:332px;bottom:14px;width:72px;height:72px}
body.ck #hudCam{right:10px;bottom:204px;translate:none!important}
body.ck .dic{top:auto;right:10px;bottom:calc(262px + var(--i)*60px)}
body.ck #minimap{right:10px;bottom:12px}
body.ck #bmMapBtn{right:80px!important;bottom:204px!important;width:60px;height:48px;min-height:0;padding:8px!important;border-radius:12px!important;border:1px solid rgba(255,220,170,.3)!important;background:rgba(24,20,17,.88)!important}body.ck #bmMapBtn span{display:none}body.ck #bmMapBtn svg{display:block;width:100%;height:100%;fill:#f6e8cf;pointer-events:none}
body.ckd #hudSky{right:150px;bottom:204px}
/* スマホの横 */
body.ck.short #minimap{right:8px;bottom:6px}body.ck.short .dic{width:52px;height:45px;right:8px;bottom:auto;top:calc(62px + (var(--dn) - 1 - var(--i))*48px)}body.ck.short #diWeap{right:66px;top:62px}
body.ck.short #hudCam{right:66px;bottom:auto;top:110px}body.ck.short #hudCam #bCamV{width:52px;height:45px}body.ck.short #bmMapBtn{right:66px!important;bottom:auto!important;top:158px;width:52px;height:45px}
body.ck.short #ckFire:not([hidden]),body.ck.short #ckCity:not([hidden]){width:92px;height:92px;right:124px;bottom:10px;font-size:21px}body.ck.short #ckCity:not([hidden]){font-size:17px}body.ck.short #ckCity small{font-size:12px}body.ck.short #ckCity.up:not([hidden]){bottom:10px;right:228px}
body.ck.short #ckFace:not([hidden]){right:128px;bottom:110px;width:58px;min-height:46px;font-size:13px}body.ck.short #bJump{right:228px;bottom:12px;width:64px;height:64px}body.ck.short:has(#ckCity.up:not([hidden])) #bJump{bottom:110px}
body.ck.short #hudCards{left:calc(50% + 20px);max-width:calc(100vw - 440px);top:8px}body.ck.short #ckInfo{max-width:190px}
/* スマホの縦 */
@media (max-width:560px){body.ck:not(.short) #minimap{right:8px;bottom:8px;width:104px;height:104px}
 body.ck:not(.short) #ckFire:not([hidden]),body.ck:not(.short) #ckCity:not([hidden]){width:90px;height:90px;right:14px;bottom:120px;font-size:21px}body.ck:not(.short) #ckCity:not([hidden]){font-size:16px}body.ck:not(.short) #ckCity small{font-size:12px}body.ck:not(.short) #ckCity.up:not([hidden]){width:74px;height:74px;font-size:14px;right:70px;bottom:284px}
 body.ck:not(.short) #bJump{right:10px;bottom:216px;width:56px;height:56px}body.ck:not(.short) #ckFace:not([hidden]){right:66px;bottom:220px;width:54px;min-height:48px;font-size:13px}
 body.ck:not(.short) #hudCam{right:10px;bottom:282px}body.ck:not(.short) #bmMapBtn{right:10px!important;bottom:336px!important;width:54px;height:48px}body.ck:not(.short) .dic{width:54px;height:48px;right:10px;bottom:calc(390px + var(--i)*54px)}
 body.ck:not(.short) #hudCards{left:12px;top:76px;transform:none;max-width:calc(100vw - 92px)}body.ckd:not(.short) #hudCards{top:122px}body.ckd:not(.short) #hudSky{right:72px;bottom:282px}}
@media (max-width:560px) and (max-height:760px){body.ck:not(.short) #hudCam{bottom:226px}body.ck:not(.short) #bmMapBtn{bottom:226px!important;right:67px!important}body.ck:not(.short) .dic{height:45px;bottom:calc(278px + var(--i)*48px)}body.ck:not(.short) #bJump{right:70px;bottom:280px}body.ck:not(.short) #ckFace:not([hidden]){right:70px;bottom:342px}}
body.ck:has(#hudCam.op) :is(#ckFire,#ckCity,#ckFace,#bmMapBtn,#bJump){visibility:hidden}
body.basing :is(#ckInfo,#ckFire,#ckFace,#ckCity){display:none!important}
#ckFire:focus-visible,#ckCity:focus-visible,#ckFace:focus-visible,#ckTs button:focus-visible{outline:3px solid #ffd24a}`;document.head.append(st);})();
