'use strict';
/* ==== カメラを選ぶボタンと、天気・時間のボタン（作者の選択 2026-12-23「K3で文字無しで」） ====
   ・ふだんは、今の様子を描いたボタンが2つだけ。押すと一覧が開き、カメラは選ぶと閉じる。文字は出さず、絵と数字で見分ける（読み上げと、マウスを乗せたときのために名前は付けておく）
   ・カメラの一覧の下のつまみの絵で、回す・寄る・傾ける・ずらすのボタンに入れ替わる（なぞれないときのため）
   カメラの動きは js/game.js の CMODE・camMode。天気は js/map.js の WX、時間は setTS */
{const $=id=>document.getElementById(id),cam=(x,y,r)=>`<g class="c" transform="translate(${x} ${y}) rotate(${r})"><rect x="-7" y="-4.5" width="10" height="9" rx="2"/><path d="M3 -1.500L8 -4.500V4.500L3 1.500Z"/></g>`,
  car='<path class="v" d="M24 17h20v8h-20zM27 11h9v6h-9z"/><rect class="v n" x="22" y="25" width="24" height="5.500" rx="2.700"/>',
  top='<rect class="v" x="26" y="9" width="14" height="22" rx="2"/><path class="v w" d="M23 10v20M43 10v20"/><path class="v n" d="M33 23v-9M29.500 17.500L33 14l3.500 3.500"/>',
  ln=d=>`<path class="l" d="${d}"/>`,svg=(s,b='0 0 66 41')=>`<svg viewBox="${b}" aria-hidden="true">${s}</svg>`,
  VI={follow:car+cam(9,13,14)+ln('M4 35H44M40 31.500L44 35L40 38.500'),free:car+cam(11,9,30)+ln('M6 20A26 15 0 0 0 34 37A26 15 0 0 0 60 24M56.500 27L60 23.500L62.500 28'),
    side:top+cam(11,20,0),side2:top+cam(55,20,180),front:car+cam(57,20,180),top:car+cam(34,4,90),
    // 風景＝山と日の下に、小さい車両。運転手の視点＝窓の向こうの山と、手前のハンドル
    view:'<path class="v" d="M3 24L16 9L24 17L35 5L48 19L54 14L63 24Z"/><circle class="c" cx="54" cy="7" r="3.600"/><path class="c" d="M27 28h10v3h3v4H24v-4h3z"/><path class="c" d="M24 36h16v2.500H24z"/>',
    eye:'<path class="v" d="M11 4H55L61 25H5Z"/><path class="v n" d="M9 20L22 11L30 17L41 9L58 20"/><path class="l" style="stroke-width:3" d="M20 39A13.500 13.500 0 0 1 46 39M33 38V30"/>'},
  VN={view:'風景',eye:'運転手の視点',follow:'追従',free:'自由',side:'横',front:'前',top:'真上'},
  // 車両の角度に追従するかのオン・オフ：真上から見た、右へ曲がった車両。オンはカメラも一緒に曲がった後ろに、オフはカメラが前のまま。右のつまみは、上がオン・下がオフ
  ang=on=>{const v='<rect class="v" x="-6.500" y="-10" width="13" height="20" rx="2"/><path class="v w" d="M-9.500-8V8M9.500-8V8"/><path class="l" d="M0 5V-5M-3.500-1.500L0-5L3.500-1.500"/>',m='<path class="c" d="M-5 1h10v7h-10zM-2 1L-4.500-3.500h9L2 1z"/>';
    return svg(on?`<g transform="translate(26 16) rotate(42)">${v}<g transform="translate(0 16)">${m}</g></g>`:`<g transform="translate(24 13) rotate(42) scale(.95)">${v}</g><g transform="translate(24 32)">${m}</g>`).replace('</svg>',`<rect class="v" x="50" y="6" width="12" height="29" rx="6" style="${on?'fill:var(--cc,#ffc46a)':'fill:none'}"/><circle cx="56" cy="${on?12:29}" r="4.200" fill="#f6e8cf"/></svg>`);},
  // 運転手の視点の、窓かモニターか：左が窓（山が見える）、右がモニター（走査線と足）。今の方に色が付く
  wmo=m=>svg(`<g class="${m?'of':''}"><path class="v" d="M4 9H28L31 28H1Z"/><path class="${m?'v n':'l'}" d="M4 25L12 16L18 21L25 13L29 24"/></g><g class="${m?'':'of'}"><rect class="v" x="37" y="8" width="26" height="19" rx="2.500"/><path class="${m?'l':'v n'}" d="M41 13.500H59M41 17.500H59M41 21.500H59"/><path class="v w" d="M50 28v4M44 33.500h12"/></g>`),
  // 細かく動かす：矢印は、押したときに景色ではなくカメラが動く向き
  mag=s=>svg(`<circle class="v" cx="29" cy="18" r="11"/><path class="v w" d="M37 26l9 9"/>${ln(s)}`),fr=svg.bind(null),
  FI=[['r1','左へ回す',svg(top+ln('M49 33A20 17 0 0 1 14 31M12 36.500L13.500 30L20 31.500'))],['r-1','右へ回す',svg(top+ln('M17 33A20 17 0 0 0 52 31M54 36.500L52.500 30L46 31.500'))],
    ['z-1','寄る',mag('M24 18h10M29 13v10')],['z1','離れる',mag('M24 18h10')],
    ['t-1','見上げる',svg(cam(22,27,-32)+ln('M46 33V9M40.500 15L46 9L51.500 15'))],['t1','見下ろす',svg(cam(22,13,32)+ln('M46 8V32M40.500 26L46 32L51.500 26'))],
    ['x-1','左へずらす',svg(cam(44,20,-90)+ln('M31 20H9M15 14.500L9 20L15 25.500'))],['x1','右へずらす',svg(cam(22,20,-90)+ln('M35 20H57M51 14.500L57 20L51 25.500'))]],
  sun=(x,y,r)=>`<g class="s"><circle cx="${x}" cy="${y}" r="${r}"/><path d="${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return`M${(x+c*(r+3)).toFixed(1)} ${(y+s*(r+3)).toFixed(1)}L${(x+c*(r+6.5)).toFixed(1)} ${(y+s*(r+6.5)).toFixed(1)}`;}).join('')}"/></g>`,
  cloud='<path class="v" d="M27 31a6.500 6.500 0 0 1 .5-13a9 9 0 0 1 17-1.500a7.300 7.300 0 0 1 1.500 14.500z"/>',
  WI=[svg(sun(24,14,5.5)+cloud+ln('M12 27A22 13 0 0 0 33 38.500A22 13 0 0 0 57 29M53 31.500L57.500 28L60 33')),svg(sun(33,20.5,8)),svg('<path class="s n" d="M12 11h34a5 5 0 1 0-5-5M9 20.500h45a5.500 5.500 0 1 1-5.500 5.500M15 30h24a4.500 4.500 0 1 1-4.500 4.500"/>')],WNM=['自動','晴れ','砂嵐'],
  slid=svg('<path class="v n" d="M13 12h40M13 28h40"/><circle class="k" cx="26" cy="12" r="5"/><circle class="k" cx="42" cy="28" r="5"/>'),back=svg(ln('M40 9L27 20.500L40 32'));
  const C=$('hudCam'),S=$('hudSky'),cb=$('bCamV'),sb=$('bSky'),cp=$('camPop'),sp=$('skyPop'),nm=(b,t)=>{b.title=t;b.setAttribute('aria-label',t);};
  $('camList').innerHTML=Object.keys(VN).map(k=>`<button data-cv="${k}">${svg(VI[k])}</button>`).join('')+`<button class="ca" data-ca="1"></button><button class="wm" data-wm="1" hidden></button><button class="mo" data-more="1">${slid}</button>`;
  $('camFine').innerHTML=FI.map(f=>`<button data-dc="${f[0]}">${f[2]}</button>`).join('')+`<button class="mo" data-more="0">${back}</button>`;
  $('camFine').querySelectorAll('[data-dc]').forEach((b,i)=>{const v=b.dataset.dc;nm(b,FI[i][1]);camHold(b,v[0],+v.slice(1));});
  $('wxRow').innerHTML=WI.map((s,i)=>`<button data-wx="${i}">${s}</button>`).join('');$('wxRow').querySelectorAll('button').forEach((b,i)=>nm(b,'天気：'+WNM[i]));
  document.querySelectorAll('#tsRow [data-ts]').forEach(b=>nm(b,+b.dataset.ts?'時間の速さ '+b.dataset.ts+'倍':'時間を止める'));
  C.querySelectorAll('.mo').forEach(b=>nm(b,b.dataset.more==='1'?'カメラを細かく動かす':'カメラの一覧へ戻る'));
  // 一覧は、ボタンの上に出す。上に入りきらないときは下、どちらも足りないとき（スマホの横）は左へ横並び
  const place=(w,p)=>{p.classList.remove('dn','lf');const top=()=>Math.max(...['top','hudTop'].map(i=>{const e=$(i),r=e&&e.getBoundingClientRect(),q=p.getBoundingClientRect();return r&&r.height&&r.right>q.left&&r.left<q.right?r.bottom:0;}))+4;
    const r=w.getBoundingClientRect(),h=p.getBoundingClientRect().height+6;if(r.top-h>=top())return;if(r.bottom+h<=innerHeight-6)p.classList.add('dn');else{p.classList.add('lf');}};
  const show=(w,p,b,o)=>{p.hidden=!o;b.setAttribute('aria-expanded',String(o));w.classList.toggle('op',o);if(o)place(w,p);};
  const fine=o=>{C.classList.toggle('fine',o);if(!cp.hidden)place(C,cp);};
  const camOpen=o=>{if(o){fine(false);show(S,sp,sb,false);}show(C,cp,cb,o);},skyOpen=o=>{if(o)show(C,cp,cb,false);show(S,sp,sb,o);};
  cb.onclick=()=>camOpen(cp.hidden);sb.onclick=()=>skyOpen(sp.hidden);
  C.addEventListener('click',e=>{const b=e.target.closest('[data-cv],[data-more],[data-ca],[data-wm]');if(!b)return;if(b.dataset.ca)camAngle(!CFA.on);/* 続けて見比べられるよう、開いたまま */else if(b.dataset.wm)EYV.flip();else if(b.dataset.more)fine(b.dataset.more==='1');else{camMode(b.dataset.cv);camOpen(false);}});
  $('wxRow').onclick=e=>{const b=e.target.closest('button');if(b){wxSet(+b.dataset.wx);skyOpen(false);}};
  // ほかの所を押したら閉じる。細かく動かす画面だけは、景色を見ながら使うので開いたまま
  addEventListener('pointerdown',e=>{if(!sp.hidden&&!S.contains(e.target))skyOpen(false);if(!cp.hidden&&!C.classList.contains('fine')&&!C.contains(e.target))camOpen(false);},true);
  addEventListener('resize',()=>{camOpen(false);skyOpen(false);});
  {const _e=stopDrive;stopDrive=function(){camOpen(false);skyOpen(false);return _e.apply(this,arguments);};}
  // 今の様子を絵に出す（変わったときだけ描き直す）
  let ck='',sk='';
  camFUi=()=>{const k=CMODE.k==='side'&&CMODE.s<0?'side2':CMODE.k,a=C.querySelector('.ca'),wm=C.querySelector('.wm'),E=window.EYV&&window.EYV.can&&window.EYV.can(),q=k+CFA.on+(E?E.mon:'-');if(q===ck)return;ck=q;wm.hidden=!E;C.classList.toggle('eyw',!!E);if(E){wm.innerHTML=wmo(E.mon);nm(wm,E.mon?'前の見え方：モニター越し（押すと窓越し）':'前の見え方：窓越し（押すとモニター越し）');}a.innerHTML=ang(CFA.on);a.setAttribute('role','switch');a.setAttribute('aria-checked',String(CFA.on));nm(a,CFA.on?'車両の角度に追従：オン':'車両の角度に追従：オフ（景色の向きを保つ）');cb.innerHTML=svg(VI[k]);nm(cb,'カメラ：'+VN[CMODE.k]);
    C.querySelectorAll('[data-cv]').forEach(b=>{const v=b.dataset.cv,o=v===CMODE.k;b.classList.toggle('on',o);b.setAttribute('aria-pressed',String(o));nm(b,v==='side'&&o?'横（もう一度で反対側）':VN[v]);if(v==='side')b.innerHTML=svg(VI[o&&CMODE.s<0?'side2':'side']);});};
  wxLabel=()=>{const k=WX.mode+'|'+timeScale;if(k===sk)return;sk=k;sb.innerHTML=WI[WX.mode]+(timeScale===1?'':`<b>${timeScale?'×'+timeScale:'Ⅱ'}</b>`);nm(sb,`天気：${WNM[WX.mode]}・時間：${timeScale?timeScale+'倍':'停止中'}`);
    document.querySelectorAll('#wxRow button').forEach((b,i)=>{b.classList.toggle('on',i===WX.mode);b.setAttribute('aria-pressed',String(i===WX.mode));});};
  {const _t=setTS;setTS=function(){const r=_t.apply(this,arguments);wxLabel();return r;};}
  camFUi();wxLabel();
  const st=document.createElement('style');st.textContent=`
#hudCam,#hudSky{position:fixed;bottom:204px;right:10px;z-index:6;padding:0;background:none;border:0;box-shadow:none;backdrop-filter:none}#hudSky{right:76px}
#hudCam button,#hudSky button{display:block;width:60px;height:48px;min-height:0;padding:3px;border-radius:12px;border:1px solid transparent;background:rgba(255,235,205,.08);color:var(--tx);font-size:15px;font-weight:700;touch-action:manipulation}
#hudCam #bCamV,#hudSky #bSky{position:relative;background:rgba(24,20,17,.88);border-color:rgba(255,220,170,.3)}#hudCam.op #bCamV,#hudSky.op #bSky{border-color:var(--ac)}
#bSky b{position:absolute;right:3px;bottom:2px;padding:0 4px;border-radius:7px;background:var(--ac);color:#2a1a08;font-size:12px;line-height:16px}
.cpop{position:absolute;right:0;bottom:calc(100% + 6px);display:block;padding:6px;border-radius:14px;background:rgba(24,20,17,.92);border:1px solid rgba(255,220,170,.22)}.cpop[hidden]{display:none}
.cpop.dn{bottom:auto;top:calc(100% + 6px)}.cpop.lf{bottom:0;right:calc(100% + 6px)}#camPop.lf{right:calc(100% + 72px)}/* となりの天気のボタンを隠さない */
#camList,#camFine{display:grid;gap:5px}#camList{grid-template-columns:60px 60px}#camList .mo{grid-column:1/3;width:100%}#camFine{display:none;grid-template-columns:60px 60px}#hudCam.fine #camList{display:none}#hudCam.fine #camFine{display:grid}
#hudCam .mo{height:40px;background:none}#hudCam .ca,#hudCam .wm{border-color:rgba(255,220,170,.3)}#hudCam .wm[hidden]{display:none}#hudCam .of{opacity:.34}#hudCam.eyw #camList .mo{grid-column:auto;height:48px}#camFine .mo{grid-column:1/3;width:100%}
.cpop.lf #camList{grid-template-columns:repeat(5,60px)}.cpop.lf #camList .mo{grid-column:auto;height:48px}#hudCam.fine .cpop.lf #camFine{grid-template-columns:repeat(5,60px)}.cpop.lf #camFine .mo{grid-column:5;grid-row:1/3;height:100%;width:60px}
#wxRow{display:grid;grid-template-columns:repeat(3,60px);justify-content:space-between;gap:5px;padding-bottom:6px;margin-bottom:6px;border-bottom:1px solid rgba(255,220,170,.18)}
#hudSky #tsRow{display:grid;grid-template-columns:repeat(4,48px);gap:5px}#hudSky #tsRow button{width:48px;height:44px}
#hudCam svg,#hudSky svg{display:block;width:100%;height:100%;pointer-events:none}
#hudCam svg *,#hudSky svg *{stroke-linecap:round;stroke-linejoin:round}
.c,.k{fill:var(--cc,#ffc46a)}.v{fill:var(--cf,rgba(255,235,205,.22));stroke:var(--cl,#f6e8cf);stroke-width:1.7}.v.n{fill:none}.v.w{fill:none;stroke-width:3}.l{fill:none;stroke:var(--cc,#ffc46a);stroke-width:2.2}.s{fill:var(--cc,#ffc46a);stroke:var(--cc,#ffc46a);stroke-width:2.2}.s.n{fill:none;stroke-width:2.8}
#hudCam .cpop button.on,#hudSky .cpop button.on{background:var(--ac);color:#2a1a08;--cc:#2a1a08;--cl:#2a1a08;--cf:rgba(42,26,8,.22)}
#hudCam button:focus-visible,#hudSky button:focus-visible{outline:3px solid #ffd24a}
body.short #hudCam,body.short #hudSky{bottom:118px}body.short #wxRow button{height:42px}body.short #hudSky #tsRow button{height:40px}
@media (max-width:560px){body.drv #hudCam,body.drv #hudSky{bottom:130px}#hudCam button{width:54px}#hudSky button{width:54px}#hudSky{right:67px}#camFine,#camList{grid-template-columns:54px 54px}#hudSky .cpop{right:-57px}#hudSky #tsRow{grid-template-columns:repeat(4,40px);gap:4px}#hudSky #tsRow button{width:40px;padding:0}#wxRow{grid-template-columns:repeat(3,54px)}}
/* 小さいスマホ：一覧が上のカードに届かない高さにし（7つあるので2列）、開いている間は下に来る「地図」を隠す */
@media (max-width:560px) and (max-height:720px){#hudCam:not(.fine) #camList{grid-template-columns:54px 54px}#camList .mo{height:41px!important}#camList,#camFine{gap:3px}#hudCam .cpop button{height:41px}#hudCam .cpop .mo{height:40px}}
@media (max-width:385px){#hudSky .cpop{right:-61px;padding:6px 3px}#hudSky #tsRow{gap:2px}body:has(#hudCam.op,#hudSky.op) #bmMapBtn{visibility:hidden}}`;document.head.appendChild(st);}
