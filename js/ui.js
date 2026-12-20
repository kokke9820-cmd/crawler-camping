/* ==== 横長の画面の並べ方（作者の指示 2026-12-20「選択メニューは横長では右に縦に出るようにする」） ====
   横長のとき、部品のメニュー（#pal）は右に縦に出る（見た目は index.html の body.land）。縦長のときは今までどおり下。
   「⚙ 調整・選んだ物」は、横長ではメニューの下の方に入る（車両を隠さない）。見出しを引くと外へ出せて、元の所の近くで離すとまた入る。
   メニューを畳んだとき・高さの足りない画面（スマホの横）では、メニューの左に出る。小窓の場所は、横長と縦長で別々に覚える。いちばん最後に読む。 */
(function(){const pal=document.getElementById('pal');let was=null;
  const g=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
  function adj(){const aw=document.getElementById('adjWin');if(!aw)return;const L=UIL.on,out=L&&(UIL.short||pal.classList.contains('collapsed')),fl=L&&!out&&(Math.abs(ADJ.dx)>3||Math.abs(ADJ.dy)>3);
    aw.classList.toggle('out',out);aw.classList.toggle('fl',fl);
    if(L&&!out&&!fl){const pr=document.getElementById('palR'),its=document.getElementById('items'),lc=its.lastElementChild,av=pal.clientHeight-6-pr.offsetTop,ih=lc?lc.offsetTop+lc.offsetHeight-its.firstElementChild.offsetTop+10:0,m=Math.max(150,Math.round(av-Math.min(!its.querySelector('button')?72:aw.classList.contains('selw')?96:172,ih)-6))+'px';if(pal.style.getPropertyValue('--am')!==m)pal.style.setProperty('--am',m);}
    const h=L&&!out&&!fl&&aw.style.display!=='none'?aw.offsetHeight+6:0,v=h+'px';if(pal.style.getPropertyValue('--ah')!==v)pal.style.setProperty('--ah',v);}
  function lay(){document.body.classList.toggle('drv',!!DRIVE.on);document.body.classList.toggle('tst',!!(typeof TC!=='undefined'&&TC.on));document.body.classList.toggle('cbt',!!(typeof CB!=='undefined'&&CB.on&&DRIVE.on));document.body.classList.toggle('palon',UIL.on&&!pal.classList.contains('hidden')&&!document.body.classList.contains('titling'));
    const c=document.getElementById('bCol');if(c){const k=pal.classList.contains('collapsed'),t=UIL.on?(k?'◀ 開く':'▶ 畳む'):(k?'▲ 開く':'▼ 畳む');if(c.textContent!==t)c.textContent=t;}adj();
    const pt=UIL.on||pal.classList.contains('hidden')?innerHeight:pal.getBoundingClientRect().top,bh=Math.max(150,Math.round(pt-76))+'px',bs=document.body.style;if(bs.getPropertyValue('--bh')!==bh){bs.setProperty('--bh',bh);placeViewBar();}}
  // 横長と縦長が入れ替わったら、その向きで覚えている小窓の場所にする
  function turn(){if(was===UIL.on)return;const first=was===null;was=UIL.on;if(!first){PD.off=g(UIL.on?'crawlerPanelOffL':'crawlerPanelOff',{});PD.fix={};pdApply();Object.assign(ADJ,{dx:0,dy:0},g(UIL.on?'crawlerAdjWinL':'crawlerAdjWin',{}));
      const aw=document.getElementById('adjWin');if(aw){aw.style.right='';aw.style.maxHeight='';delete aw.dataset.fitH;aw.style.transform=`translate(${ADJ.dx}px,${ADJ.dy}px)`;}buildPalette();}
    if(CW<(UIL.on?1250:700))document.getElementById('side').classList.add('hide');}// 幅の狭い画面では、車両データは「≡」から開く（車両が見える広さを残す）
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);lay();return r;};}
  {const _s=selWinRender;selWinRender=function(){const r=_s.apply(this,arguments);lay();return r;};}
  addEventListener('resize',()=>setTimeout(()=>{turn();lay();placeViewBar();},0));
  afterLoad(()=>{turn();buildPalette();lay();setInterval(lay,200);new MutationObserver(lay).observe(pal,{attributes:true,attributeFilter:['class']});});
})();
