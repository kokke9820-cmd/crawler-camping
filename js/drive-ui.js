'use strict';
/* ==== 運転中の計器と、運転中の小窓のまとめ方（作者の指示 2026-12-22「十字キーの上に今の速度と車体の耐久を。タップでしまえるように。わかりやすいUIにまとめて」） ====
   ・計器：移動リモコンの箱につながった計器盤。左＝速度と、出せる速さの目盛り。右＝上から見た車両の絵（前・左・右・後ろ・上・左右の足回りの7か所の耐久を色で）と、全体の耐久
   ・押すと箱の中へ引っ込み、速度と耐久の数字だけの細いふたが残る（端末に覚える：crawlerGauge）
   ・#dpad の中に置くので、リモコンの大きさ・場所と一緒に変わる。絵は値が変わったときだけ描き直す */
const GAU={open:(()=>{try{return localStorage.getItem('crawlerGauge')!=='0';}catch(e){return true;}})(),H:74,LID:27,key:'',z:null,all:1,weak:null,st:'',top:20,t:0,fl:{}};
const gauCol=f=>f>.75?'#7fcf78':f>.35?'#f0b83c':f>0?'#f2553a':'#ff2413';
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const box=document.createElement('div');box.id='gauge';box.innerHTML='<canvas aria-hidden="true"></canvas>';const hit=document.createElement('button');hit.id='gaugeHit';hit.type='button';pad.prepend(box);pad.append(hit);
  const cv=box.firstChild,g=cv.getContext('2d');let plate=null;
  const ft=(s,w)=>`${w||700} ${s}px "Hiragino Sans","Noto Sans JP",-apple-system,sans-serif`;
  function set(o){GAU.open=o;try{localStorage.setItem('crawlerGauge',o?'1':'0');}catch(e){}GAU.key='';lay();tick(true);}
  hit.addEventListener('pointerdown',e=>e.stopPropagation());hit.addEventListener('click',e=>{e.stopPropagation();set(!GAU.open);});
  function lay(){box.classList.toggle('shut',!GAU.open);hit.classList.toggle('shut',!GAU.open);hit.setAttribute('aria-expanded',String(GAU.open));}
  // 耐久を調べる（0.4秒ごと）。全体＝残りの耐久の合計÷もとの合計
  function look(){let V=null;const has=CFG.dmg&&cbHasDmg(CFG.dmg);try{V=has?cbMe():null;}catch(e){}
    if(!V){GAU.z={F:1,L:1,R:1,B:1,T:1,GL:1,GR:1};GAU.all=1;GAU.weak=null;GAU.st=VEH.tip?'転倒':'';}
    else{const D=cbD(CFG.dmg),n={};let a=0,b=0,w=null;for(const z of ZK){const f=n[z]=clamp(cbZf(V,D,z),0,1);a+=f*V.zones[z].hp;b+=V.zones[z].hp;if(!w||f<n[w])w=z;if(GAU.z&&f<GAU.z[z]-.002)GAU.fl[z]=performance.now()+450;}
      GAU.z=n;GAU.all=b?a/b:1;GAU.weak=n[w]<.9?w:null;GAU.st=VEH.tip?'転倒':cbWreck(V,D)?'大破':cbSpeedMul(V,D)<=0?'走れない':'';}
    try{const M=mvState();GAU.top=Math.max(3,vehSpeed(M.load)*(0.7+0.25*Math.min(1.4,jobE('driver')))*TN.drvV);}catch(e){}}
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  const poly=a=>{g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();};
  // 上から見た車両。上が前（▲のキーと同じ向き）
  function car(x,y,w,h,now){const Z=GAU.z,c=z=>GAU.fl[z]>now?'#fff':gauCol(Z[z]),t=w*.17,a=x+t+1.5,b=x+w-t-1.5,p=h*.2,q=(b-a)*.27,m=y+2,n=y+h-2;g.lineJoin='round';
    for(const[z,X]of[['GL',x],['GR',x+w-t]]){g.fillStyle=c(z);rr(X,y+3,t,h-6,1.8);g.fill();g.fillStyle='rgba(0,0,0,.5)';for(let i=1;i<7;i++)g.fillRect(X,y+3+(h-6)*i/7-.5,t,1);}
    const P={F:[a+q*.6,m,b-q*.6,m,b,m+p*.55,b-q,m+p,a+q,m+p,a,m+p*.55],B:[a+q,n-p*.8,b-q,n-p*.8,b,n,a,n],L:[a,m+p*.55+1.2,a+q,m+p+.8,a+q,n-p*.8-.8,a,n-1.4],R:[b,m+p*.55+1.2,b-q,m+p+.8,b-q,n-p*.8-.8,b,n-1.4],T:[a+q+1.2,m+p+1.2,b-q-1.2,m+p+1.2,b-q-1.2,n-p*.8-1.2,a+q+1.2,n-p*.8-1.2]};
    for(const z in P){poly(P[z]);g.fillStyle=c(z);g.fill();g.lineWidth=1.1;g.strokeStyle='#0d0c0a';g.stroke();}}
  function draw(v,lim,now){const W=PADA.S,H=GAU.H,k=PADA.k,col=CFG.col||'#77734f';
    if(!plate||plate.s!==PADA.sig+GAU.open){PADA.lid=!GAU.open;plate=PADA.panel(W,H+14,GAU.LID);plate.s=PADA.sig+GAU.open;cv.width=Math.round(W*k);cv.height=Math.round((H+14)*k);cv.style.width=W+'px';cv.style.height=H+14+'px';}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(plate,0,0);g.setTransform(k,0,0,k,0,0);g.textBaseline='alphabetic';
    if(!GAU.open){// ふただけ
      g.font=ft(14,800);g.textAlign='right';g.fillStyle='#ffd99a';const e=W<210?W/2-31:W/2-24;g.fillText(v.toFixed(1),e,20);g.textAlign='left';const bk=VEH.v<-.15;g.font=ft(12,bk?700:600);g.fillStyle=bk?'#8fc8ee':'#cfc4ac';g.fillText(bk?'後退':'km/h',e+(bk?5:3),20);
      // 数字は全体の残り、色はいちばん弱った場所に合わせる（しまっていても危ない所に気づけるように）
      g.font=ft(GAU.st?12:14,800);g.fillStyle=GAU.st?'#ff7a5c':gauCol(Math.min(GAU.all,GAU.weak?GAU.z[GAU.weak]:1));g.fillText(GAU.st||Math.round(GAU.all*100)+'%',e+38,20);g.fillStyle='#e8a040';poly([W-39,17.5,W-31,17.5,W-35,12]);g.fill();return;}
    g.fillStyle='#e8a040';poly([W/2+27,5.5,W/2+35,5.5,W/2+31,10.5]);g.fill();
    // 左：速度
    const x=17,m=Math.round(W*(W<210?.45:.5)),bw=m-x-7;g.textAlign='left';const s=v.toFixed(1),nr=W<210,bk=VEH.v<-.15;g.font=ft(nr?22:v>=10?23:27,800);g.fillStyle=v<.05?'#c9bea6':'#ffd99a';const tw=g.measureText(s).width;g.fillText(s,x,nr?48:43);g.font=ft(12,600);g.fillStyle='#cfc4ac';g.fillText('km/h',nr?x:x+tw+4,nr?27:43);if(bk){g.fillStyle='#8fc8ee';g.fillText('後退',nr?x+33:x+tw+4,nr?27:29);}
    const n=14,sw=bw/n,on=clamp(v/GAU.top,0,1)*n,lm=clamp(lim/GAU.top,0,1)*n;for(let i=0;i<n;i++){const a=clamp(on-i,0,1);g.fillStyle=i>=lm-.02?'#2b2823':'#4b463b';g.fillRect(x+i*sw,51,sw-1.6,9);if(a>.05){g.fillStyle=i>n*.8?'#ff9a4a':'#f0b04a';g.fillRect(x+i*sw,51,(sw-1.6)*a,9);}}
    // 右：車体の耐久
    const cw=Math.min(31,W*.165);car(m+3,17,cw,46,now);const tx=m+cw+(nr?6:9),al=Math.round(GAU.all*100),wk=GAU.weak;g.font=ft(12,600);g.fillStyle='#cfc4ac';g.fillText('車体',tx,28);
    g.fillStyle=GAU.st?'#ff7a5c':gauCol(GAU.all);{let z=19;do g.font=ft(--z,800);while(z>12&&g.measureText(al+'%').width>W-14-tx);}g.fillText(al+'%',tx,45);
    g.font=ft(12,700);if(GAU.st){g.fillStyle='#ff7a5c';g.fillText(GAU.st,tx,61);}else if(wk){g.fillStyle=gauCol(GAU.z[wk]);const nm={GL:'左足',GR:'右足'}[wk]||ZN[wk],pc=nm+Math.round(GAU.z[wk]*100)+'%';g.fillText(g.measureText(pc).width<=W-12-tx?pc:nm,tx,61);}else{g.fillStyle='#9fbf98';g.fillText('良好',tx,61);}}
  function tick(force){const vis=DRIVE.on&&pad.style.display!=='none'&&getComputedStyle(pad).display!=='none'&&!CITYUI.open;document.body.classList.toggle('gon',vis);if(!vis||!PADA.panel||!PADA.S||!PADA.B)return;const now=performance.now();
    if(force===true||now-GAU.t>400){GAU.t=now;look();cards();}
    const v=Math.round(Math.hypot(VEH.v,VEH.vs||0)/MVW*10)/10,lim=VEH._mv?VEH._mv.v*TN.drvV:GAU.top,fl=Object.keys(GAU.fl).filter(z=>GAU.fl[z]>now).join(''),bk=VEH.v<-.15?1:0,key=GAU.open?[PADA.sig,v,bk,Math.round(lim*2),Math.round(GAU.top*5),ZK.map(z=>Math.round(GAU.z[z]*50)).join(),Math.round(GAU.all*100),GAU.st,fl].join('|'):[PADA.sig,GAU.st,v,bk,Math.round(GAU.all*100),GAU.weak&&gauCol(GAU.z[GAU.weak])].join('|');
    // 走れないほど傷んでいるのに進もうとしたら、理由を伝える
    if((GAU.st==='大破'||GAU.st==='走れない')&&now-(GAU.tt||0)>6000&&driveInput()[0]){GAU.tt=now;toast((GAU.st==='大破'?'車体が大破していて走れません。':'足回りが壊れていて走れません。')+'街の「🛠 修理」か、修理台と整備士と予備部品で直してください');}
    if(key===GAU.key)return;GAU.key=key;draw(v,lim,now);const lb=GAU.open?`時速${v}キロ。車体の耐久${Math.round(GAU.all*100)}パーセント${GAU.weak?'。'+ZN[GAU.weak]+'が弱っています':''}${GAU.st?'。'+GAU.st:''}。押すとしまう`:`時速${v}キロ。車体の耐久${Math.round(GAU.all*100)}パーセント。押すと計器を広げる`;
    if(!GAU.lt||now-GAU.lt>1000||force===true){GAU.lt=now;hit.setAttribute('aria-label',lb);}}
  // 警告と仕事の札は、運転のカードのすぐ下に出す（スマホでカードが2段になっても、ボタンに重ならない）
  function cards(){const h=document.getElementById('hudTop'),c=document.getElementById('hudCards'),r=h.getBoundingClientRect(),t=r.height&&r.top<innerHeight*.3?Math.round(r.bottom+6)+'px':'';if(c&&c.style.top!==t)c.style.top=t;toastTop();/* あとから「街に入る」が出てカードが伸びても、お知らせを下へよける */}
  const loop=()=>{tick();requestAnimationFrame(loop);};afterLoad(()=>{lay();requestAnimationFrame(loop);});
  GAU.set=set;GAU.tick=tick;
  const st=document.createElement('style');st.textContent=`
#gauge{position:absolute;left:calc(-1*var(--pm));bottom:calc(100% + var(--pm) - 12px);width:calc(100% + 2*var(--pm));height:86px;pointer-events:none;z-index:-3;transition:transform .22s ease-out;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}
#gauge canvas{position:absolute;left:0;top:0}
#gauge.shut{transform:translateY(47px)}
#dpad #gaugeHit{position:absolute;left:calc(-1*var(--pm));right:calc(-1*var(--pm));bottom:calc(100% + var(--pm));height:74px;min-height:0;border-radius:10px;cursor:pointer;touch-action:manipulation}
#dpad #gaugeHit.shut{height:44px}
@media (prefers-reduced-motion:reduce){#gauge{transition:none}}
/* 計器に速度が出ている間は、上のカードの速度は出さない（同じ数字を2か所に出さない） */
body.gon #hudTxt .hs>b,body.gon #hudTxt .kmu{display:none}
/* スマホの横：上のカードは、計器とカメラの間に置く */
body.short.drv:not(.tst) #hudTop{left:calc(228px + env(safe-area-inset-left));max-width:calc(100vw - 480px);flex-wrap:wrap;gap:4px 8px;transform:none}
body.short.drv:not(.tst) #toast{left:calc(228px + (100vw - 480px)/2);width:max-content;max-width:calc(100vw - 480px)}
body.short.drv:not(.tst):has(#hudCam.pfold) #hudTop{max-width:calc(100vw - 350px)}
/* 長い地名でもボタンの場所が動かないよう、文字の幅を決めておく（入りきらない分は…） */
body.drv #hudTxt{flex:0 0 176px;width:176px}body.drv #hudTxt .hs,body.drv #hudTxt .sp2{min-width:0;width:100%}body.drv #hudTxt .sp2>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.drv #hudTxt .sp2 *{white-space:nowrap}
body.short.drv #hudTxt{flex-basis:150px;width:150px}@media (max-width:560px){body.drv #hudTxt{flex:1 1 130px;width:130px;min-width:0}}
/* スマホの縦：カメラの小窓は、計器の上に出す */
/* スマホの縦：運転中は、上のバーの「外観・内部・見る」を出さない（押しても運転をやめるだけなので）。空いた所に「戦闘配置」が入る */
@media (max-width:560px){body.drv #top #modeSeg{display:none}body.drv:not(.tst) #hudCam{bottom:270px}#toast{width:max-content;max-width:calc(100vw - 32px)}}
/* 幅の狭いスマホ：「地図」が十字キーの右に重なるので、カメラのバーの上へ */
@media (max-width:385px){body.drv:not(.tst) #bmMapBtn{right:10px!important;left:auto!important;bottom:184px!important}}
/* 運転中に開いた階と視点の小窓は、計器の上まで（足りないときは中を送る） */
body.drv:not(.short) #lvbar:not(.pfold),body.drv:not(.short) #viewbar:not(.pfold){max-height:calc(100vh - 400px)!important;overflow-y:auto}`;document.head.appendChild(st);})();
/* ---- 運転中の小窓：最初は、階と視点（スマホはカメラ）をバーだけに畳んで、景色と車両を広く見せる。
   工房の畳み方とは別に覚える（crawlerDrvFold）。運転をやめると工房の姿に戻る ---- */
const DRF={ids:['lvbar','viewbar'],work:null,on:null};
{const load=()=>{try{const o=JSON.parse(localStorage.getItem('crawlerDrvFold')||'null');if(o&&typeof o==='object')return o;}catch(e){}return{};};
  const small=()=>innerWidth<=560||UIL.short,ph=()=>small()?'s':'b';
  const want=id=>{const o=load()[ph()]||{};return id in o?!!o[id]:id!=='hudCam'||small();};
  const _f=winFold,_s=wfSave,_b=startDrive,_e=stopDrive,_r=winReset0;const all=()=>[...DRF.ids,'hudCam'];let auto=false;
  const app=()=>{auto=true;try{for(const id of all())_f(id,want(id));}finally{auto=false;}for(const t of[80,400])setTimeout(()=>{bars();camBar();},t);};
  // 畳んだ階と視点のバーは、縦に並べる（自分で動かしてあるときは、そのまま）
  const bars=()=>{if(!DRF.work||PD.off.viewbar||PD.off.lvbar||!WF.on.has('lvbar')||!WF.on.has('viewbar'))return;const a=document.getElementById('lvbar').getBoundingClientRect(),b=document.getElementById('viewbar').getBoundingClientRect();if(!a.width||!b.width)return;const h=WF.sh.viewbar||[0,0],n=[Math.round(h[0]+a.left-b.left),Math.round(h[1]+a.bottom+6-b.top)];if(n[0]!==h[0]||n[1]!==h[1]){WF.sh.viewbar=n;pdApply();}};
  // スマホの縦：畳んだカメラのバーは、右下の小地図のすぐ上に置く（お知らせや景色にかからない）。スマホの横は、右の端にそろえる
  const camBar=()=>{const e=document.getElementById('hudCam'),m=document.getElementById('minimap');if(!DRF.work||(innerWidth>560&&!UIL.short)||PD.off.hudCam||!WF.on.has('hudCam')||!m.offsetHeight||!e.offsetHeight)return;const a=e.getBoundingClientRect(),b=m.getBoundingClientRect(),h=WF.sh.hudCam||[0,0],n=[Math.round(h[0]+b.right-a.right),UIL.short?h[1]:Math.round(h[1]+b.top-8-a.bottom)];if(n[0]!==h[0]||n[1]!==h[1]){WF.sh.hudCam=n;pdApply();}};
  winFold=function(id,on){const r=_f.apply(this,arguments);if(DRF.work&&!auto&&all().includes(id)){const o=load(),k=ph();(o[k]=o[k]||{})[id]=WF.on.has(id)?1:0;try{localStorage.setItem('crawlerDrvFold',JSON.stringify(o));}catch(e){}if(id==='hudCam')camBar();}return r;};
  // 運転中も、工房の畳み方のほうを記録に残す
  wfSave=function(){if(!DRF.work)return _s.apply(this,arguments);const on=new Set(WF.on),sh=WF.sh;WF.sh=Object.assign({},sh);for(const id of all()){WF.on.delete(id);delete WF.sh[id];if(DRF.work.has(id))WF.on.add(id);}try{_s.apply(this,arguments);}finally{WF.on.clear();for(const i of on)WF.on.add(i);WF.sh=sh;}};
  startDrive=function(){const was=DRIVE.on,r=_b.apply(this,arguments);if(!was&&DRIVE.on){DRF.work=new Set(all().filter(i=>WF.on.has(i)));DRF.p=ph();app();if(small())document.getElementById('top').scrollLeft=0;}return r;};
  stopDrive=function(){const was=DRIVE.on,r=_e.apply(this,arguments);if(was&&!DRIVE.on&&DRF.work){const w=DRF.work;auto=true;try{for(const id of all())_f(id,w.has(id));}finally{auto=false;DRF.work=null;}wfSave();for(const t of[60,350])setTimeout(()=>{winFoldTidy.s='';winFoldTidy();},t);}return r;};
  winReset0=function(){const r=_r.apply(this,arguments);localStorage.removeItem('crawlerDrvFold');if(DRF.work){DRF.work=new Set();app();}return r;};WRK.push('crawlerDrvFold');
  {const _u=winUndoReset;winUndoReset=function(){const u=WUNDO,r=_u.apply(this,arguments);if(u&&DRF.work){DRF.work=new Set((JSON.parse(u.crawlerUiFold||'null')||{}).on||[]);app();}return r;};}
  addEventListener('resize',()=>setTimeout(()=>{if(DRF.work&&DRF.p!==ph()){DRF.p=ph();app();}},60));}
