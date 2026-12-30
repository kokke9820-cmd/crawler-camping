'use strict';
/* ==== 運転中の計器と、運転中の小窓のまとめ方（作者の指示 2026-12-22「十字キーの上に今の速度と車体の耐久を。タップでしまえるように。わかりやすいUIにまとめて」） ====
   ・計器：移動コントローラーの輪のすぐ下の、透ける帯。左＝速さ（針と数字）。右＝上から見た車両の絵（前・左・右・後ろ・上・左右の足回りの7か所の耐久を色で）と、全体の耐久。文字は出さない
   ・燃料切れの印（作者が配置案1を選択 2026-12-25）：燃料が切れてのろのろとしか進めない間だけ、計器のすぐ右に空の燃料缶の絵を出す。文字は出さない。押す物ではない
   ・押すとしまい、いちばん弱った所の色の小さな車両だけが残る（端末に覚える：crawlerGauge）
   ・#dpad の中に置くので、リモコンの大きさ・場所と一緒に変わる。絵は値が変わったときだけ描き直す */
const GAU={open:(()=>{try{return localStorage.getItem('crawlerGauge')!=='0';}catch(e){return true;}})(),H:42,key:'',z:null,all:1,weak:null,st:'',top:20,t:0,fl:{}};
const gauCol=f=>f>.75?'#7fcf78':f>.35?'#f0b83c':f>0?'#f2553a':'#ff2413';
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const box=document.createElement('div');box.id='gauge';box.innerHTML='<canvas aria-hidden="true"></canvas>';const hit=document.createElement('button');hit.id='gaugeHit';hit.type='button';pad.prepend(box);pad.append(hit);
  const fu=document.createElement('div');fu.id='gaugeFuel';fu.hidden=true;fu.setAttribute('role','img');fu.setAttribute('aria-label','燃料切れ');fu.innerHTML='<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M3 9q0-2 2-2h9.4l3.4-3.8 3.2 2.6-2 3.2V23q0 2-2 2H5q-2 0-2-2z" fill="#ff7a5c"/><path d="M5.6 7V3h6.8v4" fill="none" stroke="#ff7a5c" stroke-width="2.2"/><path d="M7 12l8 9M15 12l-8 9" stroke="#1c100a" stroke-width="2.6" stroke-linecap="round"/></svg>';pad.append(fu);
  const cv=box.firstChild,g=cv.getContext('2d');
  const ft=(s,w)=>`${w||700} ${s}px "Hiragino Sans","Noto Sans JP",-apple-system,sans-serif`;
  function set(o){GAU.open=o;try{localStorage.setItem('crawlerGauge',o?'1':'0');}catch(e){}GAU.key='';lay();tick(true);}
  hit.addEventListener('pointerdown',e=>e.stopPropagation());hit.addEventListener('click',e=>{e.stopPropagation();set(!GAU.open);});
  function lay(){box.classList.toggle('shut',!GAU.open);hit.classList.toggle('shut',!GAU.open);fu.classList.toggle('shut',!GAU.open);hit.setAttribute('aria-expanded',String(GAU.open));}
  // 耐久を調べる（0.4秒ごと）。全体＝残りの耐久の合計÷もとの合計
  function look(){let V=null;const has=CFG.dmg&&cbHasDmg(CFG.dmg);try{V=has?cbMe():null;}catch(e){}
    if(!V){GAU.z={F:1,L:1,R:1,B:1,T:1,GL:1,GR:1};GAU.all=1;GAU.weak=null;GAU.st=VEH.tip?'転倒':'';}
    else{const D=cbD(CFG.dmg),n={};let b=0,c=0,w=null;for(const z of ZK){const f=n[z]=clamp(cbZf(V,D,z),0,1);b+=V.zones[z].hp;if(!w||f<n[w])w=z;const dz=D.z[z]||0;c+=Math.max(0,V.zones[z].hp-dz);if(GAU.dz&&dz>(GAU.dz[z]||0)+.5)GAU.fl[z]=performance.now()+450;}GAU.dz=Object.assign({},D.z);
      GAU.z=n;GAU.all=b?c/b:1;/* 装甲と耐久を合わせた残り */GAU.weak=n[w]<.9?w:null;GAU.st=VEH.tip?'転倒':cbWreck(V,D)?'大破':cbStall(D)>0?'操縦の切り替え中':cbSpeedMul(V,D)<=0?'走れない':'';}
    try{const M=mvState();GAU.top=Math.max(3,vehSpeed(M.load)*(0.7+0.25*Math.min(1.4,jobE('driver')))*TN.drvV);}catch(e){}}
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  const poly=a=>{g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();};
  // 上から見た車両。上が前（▲のキーと同じ向き）
  function car(x,y,w,h,now,one){const Z=GAU.z,c=z=>one||(GAU.fl[z]>now?'#fff':gauCol(Z[z])),t=w*.17,a=x+t+1.5,b=x+w-t-1.5,p=h*.2,q=(b-a)*.27,m=y+2,n=y+h-2;g.lineJoin='round';
    for(const[z,X]of[['GL',x],['GR',x+w-t]]){g.fillStyle=c(z);rr(X,y+3,t,h-6,1.8);g.fill();g.fillStyle='rgba(0,0,0,.5)';for(let i=1;i<7;i++)g.fillRect(X,y+3+(h-6)*i/7-.5,t,1);}
    const P={F:[a+q*.6,m,b-q*.6,m,b,m+p*.55,b-q,m+p,a+q,m+p,a,m+p*.55],B:[a+q,n-p*.8,b-q,n-p*.8,b,n,a,n],L:[a,m+p*.55+1.2,a+q,m+p+.8,a+q,n-p*.8-.8,a,n-1.4],R:[b,m+p*.55+1.2,b-q,m+p+.8,b-q,n-p*.8-.8,b,n-1.4],T:[a+q+1.2,m+p+1.2,b-q-1.2,m+p+1.2,b-q-1.2,n-p*.8-1.2,a+q+1.2,n-p*.8-1.2]};
    for(const z in P){poly(P[z]);g.fillStyle=c(z);g.fill();g.lineWidth=1.1;g.strokeStyle='#0d0c0a';g.stroke();}}
  // 文字は出さない（作者の指示 2026-12-23）。速さは計器の針の絵と数字、耐久は上から見た車両の色と数字
  function draw(v,lim,now){const W=PADA.W,H=GAU.H,k=Math.min(3,Math.max(2,devicePixelRatio||1));if(cv.width!==Math.round(W*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k);cv.style.width=W+'px';cv.style.height=H+'px';}
    g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);g.textBaseline='alphabetic';g.lineCap=g.lineJoin='round';const weak=Math.min(GAU.all,GAU.weak?GAU.z[GAU.weak]:1),col=GAU.st?'#ff7a5c':gauCol(weak),w=GAU.open?Math.min(W,196):58,h=GAU.open?H-2:32,x=(W-w)/2,y=GAU.open?1:H-1-h;
    rr(x+1,y,w-2,h,h/2);g.fillStyle='rgba(24,14,8,.7)';g.fill();g.lineWidth=1.4;g.strokeStyle=GAU.st?'#ff7a5c':'rgba(255,240,214,.6)';g.stroke();
    if(!GAU.open){// しまった姿：いちばん弱った所の色の車両と、開く印
      car(x+13,y+5,14,22,now,col);g.beginPath();g.moveTo(x+36,y+18.5);g.lineTo(x+41,y+13.5);g.lineTo(x+46,y+18.5);g.lineWidth=2.4;g.strokeStyle='#ffd99a';g.stroke();return;}
    // 速さ：針の計器。目盛りの端が、今の車両で出せるいちばんの速さ。青は後退
    const bk=VEH.v<-.15,cx=x+27,cy=y+24,r=13,a0=Math.PI*.8,a1=Math.PI*2.2,f=clamp(v/GAU.top,0,1),A=a0+(a1-a0)*f,c=bk?'#9ad4ff':'#ffb04a';g.lineWidth=4;g.beginPath();g.arc(cx,cy,r,a0,a1);g.strokeStyle='rgba(255,240,214,.28)';g.stroke();
    const L=a0+(a1-a0)*clamp(lim/GAU.top,0,1);if(L<a1-.05){g.beginPath();g.arc(cx,cy,r,L,a1);g.strokeStyle='rgba(24,14,8,.8)';g.stroke();}
    if(f>.01){g.beginPath();g.arc(cx,cy,r,a0,A);g.strokeStyle=c;g.stroke();}g.lineWidth=2.4;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(A)*(r-3),cy+Math.sin(A)*(r-3));g.strokeStyle='#fff1d6';g.stroke();
    g.font=ft(20,800);g.textAlign='left';g.fillStyle=bk?'#9ad4ff':v<.05?'#d6cbb3':'#ffd99a';g.fillText(v.toFixed(1),cx+r+8,y+27);
    // 耐久：車両の絵と、全体の残り。走れないときは、数字の代わりに注意の印
    const zx=x+w-83;car(zx,y+4,21,h-8,now);const tx=zx+27;if(GAU.st){g.beginPath();g.moveTo(tx+14,y+9);g.lineTo(tx+26,y+30);g.lineTo(tx+2,y+30);g.closePath();g.fillStyle='#ff5a3a';g.fill();g.lineWidth=2.6;g.strokeStyle='#fff1d6';g.beginPath();g.moveTo(tx+14,y+17);g.lineTo(tx+14,y+22.5);g.moveTo(tx+14,y+26.6);g.lineTo(tx+14,y+26.7);g.stroke();}
    else{g.font=ft(16,800);g.fillStyle=gauCol(GAU.all);g.fillText(Math.round(GAU.all*100)+'%',tx,y+26);}}
  function tick(force){const vis=DRIVE.on&&pad.style.display!=='none'&&getComputedStyle(pad).display!=='none'&&!CITYUI.open;document.body.classList.toggle('gon',vis);if(!vis||!PADA.B)return;const now=performance.now();
    if(force===true||now-GAU.t>400){GAU.t=now;look();cards();const e=engineHpAll()>0&&!(enginePower()>0);if(fu.hidden===e)fu.hidden=!e;}
    const v=Math.round(Math.hypot(VEH.v,VEH.vs||0)/MVW*10)/10,lim=Math.min(VEH._mv?VEH._mv.v*TN.drvV:GAU.top,spCap()),fl=Object.keys(GAU.fl).filter(z=>GAU.fl[z]>now).join(''),bk=VEH.v<-.15?1:0,key=GAU.open?[PADA.W,v,bk,Math.round(lim*2),Math.round(GAU.top*5),ZK.map(z=>Math.round(GAU.z[z]*50)).join(),Math.round(GAU.all*100),GAU.st,fl].join('|'):[PADA.W,'',GAU.st,GAU.weak&&gauCol(GAU.z[GAU.weak])].join('|');
    // 走れないほど傷んでいるのに進もうとしたら、理由を伝える
    if((GAU.st==='大破'||GAU.st==='走れない')&&now-(GAU.tt||0)>6000&&driveInput()[0]){GAU.tt=now;toast((GAU.st==='大破'?'車体が大破していて走れません。':'足回りが壊れていて走れません。')+'救助を呼ぶか、修理台と整備士と予備部品で直してください');}
    if(key===GAU.key)return;GAU.key=key;draw(v,lim,now);const lb=GAU.open?`時速${v}キロ。車体の耐久${Math.round(GAU.all*100)}パーセント${GAU.weak?'。'+ZN[GAU.weak]+'が弱っています':''}${GAU.st?'。'+GAU.st:''}。押すとしまう`:`時速${v}キロ。車体の耐久${Math.round(GAU.all*100)}パーセント。押すと計器を広げる`;
    if(!GAU.lt||now-GAU.lt>1000||force===true){GAU.lt=now;hit.setAttribute('aria-label',lb);}}
  // 警告と仕事の札は、運転のカードのすぐ下に出す（スマホでカードが2段になっても、ボタンに重ならない）
  function cards(){const h=document.getElementById('hudTop'),c=document.getElementById('hudCards'),r=h.getBoundingClientRect(),t=!PD.off.hudCards&&!(typeof LAY!=='undefined'&&LAY.has('hudCards'))&&r.height&&r.top<innerHeight*.3?Math.round(hudBot()+6)+'px':''/* 自分で動かした「知らせ」（js/drive-menu.js）は、その場所のまま */;if(c&&c.style.top!==t)c.style.top=t;toastTop();/* あとから「街に入る」が出てカードが伸びても、お知らせを下へよける */}
  const loop=()=>{tick();requestAnimationFrame(loop);};afterLoad(()=>{lay();requestAnimationFrame(loop);});
  GAU.set=set;GAU.tick=tick;
  const st=document.createElement('style');st.textContent=`
#gauge{position:absolute;left:0;bottom:0;width:100%;height:42px;pointer-events:none}
#gauge canvas{position:absolute;left:0;top:0}
#dpad #gaugeHit{position:absolute;left:50%;bottom:0;width:min(100%,196px);height:42px;min-height:0;margin:0;padding:0;transform:translateX(-50%);border:0;background:none;border-radius:21px;pointer-events:auto;cursor:pointer;touch-action:manipulation}
#gaugeFuel{position:absolute;left:calc(50% + min(50%,98px) + 6px);bottom:1px;width:44px;height:40px;box-sizing:border-box;border:2px solid #ff7a5c;border-radius:14px;background:rgba(24,14,8,.8);display:flex;align-items:center;justify-content:center;pointer-events:none}#gaugeFuel[hidden]{display:none}#gaugeFuel svg{width:26px;height:28px}#gaugeFuel.shut{left:calc(50% + 35px)}@media (max-width:370px){#gaugeFuel:not(.shut){left:auto;right:-3px;bottom:46px;width:36px;height:36px}}
#dpad #gaugeHit.shut{width:64px}#dpad #gaugeHit:focus-visible{outline:3px solid #ffd24a}
/* 計器に速度が出ている間は、上のカードの速度は出さない（同じ数字を2か所に出さない） */
body.gon #hudTxt .hs>b,body.gon #hudTxt .kmu{display:none}
/* スマホの横：上のカードは、計器とカメラの間に置く */
body.short.drv:not(.tst) #hudTop{left:calc(228px + env(safe-area-inset-left));max-width:calc(100vw - 350px);flex-wrap:wrap;gap:4px 8px;transform:none}
body.short.drv:not(.tst) #toast{left:calc(228px + (100vw - 350px)/2);width:max-content;max-width:calc(100vw - 350px)}
/* 長い地名でもボタンの場所が動かないよう、文字の幅を決めておく（入りきらない分は…） */
body.drv #hudTxt{flex:0 0 176px;width:176px}body.drv #hudTxt .hs,body.drv #hudTxt .sp2{min-width:0;width:100%}body.drv #hudTxt .sp2>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.drv #hudTxt .sp2 *{white-space:nowrap}
body.short.drv #hudTxt{flex-basis:150px;width:150px}@media (max-width:560px){body.drv #hudTxt{flex:1 1 130px;width:130px;min-width:0}}
/* スマホの縦：運転中は、上のバーの「外観・内部・見る」を出さない（押しても運転をやめるだけなので）。空いた所に「戦闘配置」が入る */
@media (max-width:560px){body.drv #top #modeSeg{display:none}#toast{width:max-content;max-width:calc(100vw - 32px)}}
/* 幅の狭いスマホ：「地図」が十字キーの右に重なるので、カメラのバーの上へ */
@media (max-width:385px){body.drv:not(.tst) #bmMapBtn{right:10px!important;left:auto!important;bottom:184px!important}}
/* 運転中に開いた階と視点の小窓は、計器の上まで（足りないときは中を送る） */
body.drv:not(.short) #lvbar:not(.pfold),body.drv:not(.short) #viewbar:not(.pfold){max-height:calc(100vh - 400px)!important;overflow-y:auto}`;document.head.appendChild(st);})();
/* ---- 運転中の小窓：最初は、階と視点をバーだけに畳んで、景色と車両を広く見せる。
   工房の畳み方とは別に覚える（crawlerDrvFold）。運転をやめると工房の姿に戻る ---- */
const DRF={ids:['lvbar','viewbar'],work:null,on:null};
{const load=()=>{try{const o=JSON.parse(localStorage.getItem('crawlerDrvFold')||'null');if(o&&typeof o==='object')return o;}catch(e){}return{};};
  const small=()=>innerWidth<=560||UIL.short,ph=()=>small()?'s':'b';
  const want=id=>{const o=load()[ph()]||{};return id in o?!!o[id]:true;};
  const _f=winFold,_s=wfSave,_b=startDrive,_e=stopDrive,_r=winReset0;const all=()=>DRF.ids;let auto=false;
  const app=()=>{auto=true;try{for(const id of all())_f(id,want(id));}finally{auto=false;}for(const t of[80,400])setTimeout(bars,t);};
  // 畳んだ階と視点のバーは、縦に並べる（自分で動かしてあるときは、そのまま）
  const bars=()=>{if(!DRF.work||typeof LAY!=='undefined'&&(LAY.has('viewbar')||LAY.has('lvbar'))||PD.off.viewbar||PD.off.lvbar||!WF.on.has('lvbar')||!WF.on.has('viewbar'))return;const a=document.getElementById('lvbar').getBoundingClientRect(),b=document.getElementById('viewbar').getBoundingClientRect();if(!a.width||!b.width)return;const h=WF.sh.viewbar||[0,0],n=[Math.round(h[0]+a.left-b.left),Math.round(h[1]+a.bottom+6-b.top)];if(n[0]!==h[0]||n[1]!==h[1]){WF.sh.viewbar=n;pdApply();}};
  winFold=function(id,on){const r=_f.apply(this,arguments);if(DRF.work&&!auto&&all().includes(id)){const o=load(),k=ph();(o[k]=o[k]||{})[id]=WF.on.has(id)?1:0;try{localStorage.setItem('crawlerDrvFold',JSON.stringify(o));}catch(e){}}return r;};
  // 運転中も、工房の畳み方のほうを記録に残す
  wfSave=function(){if(!DRF.work)return _s.apply(this,arguments);const on=new Set(WF.on),sh=WF.sh;WF.sh=Object.assign({},sh);for(const id of all()){WF.on.delete(id);delete WF.sh[id];if(DRF.work.has(id))WF.on.add(id);}try{_s.apply(this,arguments);}finally{WF.on.clear();for(const i of on)WF.on.add(i);WF.sh=sh;}};
  startDrive=function(){const was=DRIVE.on,r=_b.apply(this,arguments);if(!was&&DRIVE.on){DRF.work=new Set(all().filter(i=>WF.on.has(i)));DRF.p=ph();app();if(small())document.getElementById('top').scrollLeft=0;}return r;};
  stopDrive=function(){const was=DRIVE.on,r=_e.apply(this,arguments);if(was&&!DRIVE.on&&DRF.work){const w=DRF.work;auto=true;try{for(const id of all())_f(id,w.has(id));}finally{auto=false;DRF.work=null;}wfSave();for(const t of[60,350])setTimeout(()=>{winFoldTidy.s='';winFoldTidy();},t);}return r;};
  winReset0=function(){const r=_r.apply(this,arguments);localStorage.removeItem('crawlerDrvFold');if(DRF.work){DRF.work=new Set();app();}return r;};WRK.push('crawlerDrvFold');
  {const _u=winUndoReset;winUndoReset=function(){const u=WUNDO,r=_u.apply(this,arguments);if(u&&DRF.work){DRF.work=new Set((JSON.parse(u.crawlerUiFold||'null')||{}).on||[]);app();}return r;};}
  addEventListener('resize',()=>setTimeout(()=>{if(DRF.work&&DRF.p!==ph()){DRF.p=ph();app();}},60));}
