'use strict';
/* ==== 開いた一覧・小窓を、空いている所に出す（作者の指示 2027-01-01「展開したUIが展開元のボタンやほかのUIに被らないようにする」） ====
   ・ボタンを押して開く物は POPP.add で登録する。開くたびに、画面に出ている物（ボタン・棚・計器・地図など）を全部測り、どれにも重ならない所のうち、押したボタンにいちばん近い所へ出す。
   ・高さが足りないときは縮めて、中を上下に送る。それでも入らないときだけ、重なる物を開いている間だけ隠し、閉じると戻す。押したボタンと、そのボタンが入っている帯は、いつも隠さない。
   ・人が動かした小窓（PD.off・LAY）は、その場所のまま。
   ・出したまま遊ぶ小窓（o.stay。重さを測る・車両データ）は、入りきらなくても下の物を隠さない。
   決まり：開く一覧を新しく作ったら POPP.add({id,src}) を足す（id＝開く物、src＝押すボタンの探し方（#id など）） */
const POPP={L:[],g:6,
  add(...a){for(const o of a){o.minW=o.minW||220;o.minH=o.minH||180;POPP.L.push(o);}},
  // 見えている四角。中を送る入れ物で隠れた分は除かない（入れ物ごと1つに数えるため）
  box(e){if(!e||!e.getClientRects().length)return null;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<.06)return null;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight?r:null;},
  src:o=>o.src?[...document.querySelectorAll(o.src)].find(POPP.box):null,
  skip:new Set(['bg','gl','cv','wfT','plF','tnCmp','dragIcon','toast','drvWait','cityWait','gdR','gdB','title','boxR']),
  // 出ている物の一覧。透明な入れ物は中へ降りて、色の付いた板・ボタン・絵の1つずつを数える。画面いっぱいの物（街の画面など）は除く
  units(root){const o=[],al=c=>{const m=/rgba?\(([^)]+)\)/.exec(c);if(!m)return 0;const a=m[1].split(/[ ,/]+/);return a.length>3?+a[3]:1;},go=e=>{if(POPP.skip.has(e.id)||/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(e.tagName))return;const c=getComputedStyle(e);if(c.display==='none'||+c.opacity<.06)return;
      const r=e.getBoundingClientRect(),big=r.width*r.height>innerWidth*innerHeight*.9;
      if(!big&&c.visibility!=='hidden'&&(al(c.backgroundColor)>.05||c.backgroundImage!=='none'||/^(BUTTON|CANVAS|svg|IMG|INPUT)$/.test(e.tagName)||root&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))){if(r.width>4&&r.height>4&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight)o.push({e,r});return;}
      if(big&&c.zIndex!=='auto'&&+c.zIndex>8&&al(c.backgroundColor)>.05)return;
      for(const k of e.children)go(k);};
    for(const k of(root||document.body).children)go(k);return o;},
  hit:(x,y,w,h,r,g)=>x<r.right+g&&x+w>r.left-g&&y<r.bottom+g&&y+h>r.top-g,
  /* 置き場所を決める。S＝試す大きさ [[幅,高さ],…]、b＝押したボタンの四角、O＝よける物 [{r,keep}]（keep＝隠してはいけない物）、q＝今の場所。{x,y,w,h,over} を返す */
  find(S,b,O,o,q){const W=innerWidth,H=innerHeight,m=8,g=POPP.g,cw=clamp(W*.2,160,300),car={left:(W-cw)/2,right:(W+cw)/2,top:H*.38,bottom:H*.68};let B=null;
    const score=(x,y,w,h,full)=>{const dx=Math.max(0,b.left-(x+w),x-b.right),dy=Math.max(0,b.top-(y+h),y-b.bottom),cv=Math.max(0,Math.min(x+w,car.right)-Math.max(x,car.left))*Math.max(0,Math.min(y+h,car.bottom)-Math.max(y,car.top))/(cw*H*.3);
      return Math.hypot(dx,dy)+(full-h)*.5+Math.max(0,Math.min(full,320)-h)*1.2+cv*140+(q?Math.hypot(x-q.x,y-q.y)*.5:0);};
    const run=(all,cost)=>{for(const[w,full]of S){if(w>W-2*m)continue;const xs=new Set([m,W-m-w,b.left,b.right-w,b.left-g-w,b.right+g,(b.left+b.right-w)/2]);for(const u of O){xs.add(u.r.right+g);xs.add(u.r.left-g-w);}
        for(let x of xs){x=Math.round(x);if(x<m||x+w>W-m)continue;
          // この横の場所で、上下に空いている間を順に見る
          const V=O.filter(u=>(all||u.keep)&&x<u.r.right+g-1&&x+w>u.r.left-g+1).sort((a,c)=>a.r.top-c.r.top);let y0=m;
          for(const u of[...V,{r:{top:H-m+g,bottom:H}}]){const y1=u.r.top-g,room=y1-y0;if(room>=Math.min(full,o.minH)){const h=Math.min(full,room),y=Math.round(clamp(b.top<y0?y0:b.bottom>y1?y1-h:(b.top+b.bottom)/2-h/2,y0,y1-h));
              for(const Y of new Set([y,y0,Math.round(y1-h)])){let s=score(x,Y,w,h,full)+(S[0][0]-w)*.6,over=[];if(cost)for(const u of O)if(!u.keep&&POPP.hit(x,Y,w,h,u.r,0)){over.push(u.e);s+=u.pref?10:150+(u.r.width*u.r.height)*.01;}if(!B||s<B.s-.5)B={s,x,y:Y,w,h,over};}}
            y0=Math.max(y0,u.r.bottom+g);}}}};
    run(true,false);if(!B)run(false,true);return B;},
  // 開いている物ごとの覚え：key＝押したボタンと画面の大きさ、con＝中身の大きさ
  st:new Map(),
  hide(o,L){for(const e of o.hid||[])if(!L.includes(e))e.removeAttribute('data-popph');for(const e of L)e.setAttribute('data-popph','');o.hid=L;},
  put(o,e){const s=e.style,set=(k,v)=>s.setProperty(k,v,'important'),src=POPP.src(o),t0=e.scrollTop,old=POPP.st.get(o);
    if(typeof PD!=='undefined'&&PD.fix[o.id]){delete PD.fix[o.id];pdApply();}
    POPP.hide(o,[]);for(const k of['width','max-height','height'])s.removeProperty(k);if(o.maxW)set('max-width',o.maxW+'px');set('max-height','none');
    const r0=e.getBoundingClientRect(),K=e.offsetWidth?r0.width/e.offsetWidth:1,S=[[r0.width,r0.height]];
    // 幅をつめた形も測っておく（細い空きに入れるため）
    if(!o.fixW)for(const f of[.9,.8,.7,.6]){const w=r0.width*f;if(w<o.minW*K)break;set('width',w/K+'px');S.push([w,e.getBoundingClientRect().height]);}
    s.removeProperty('width');
    const b=src?src.getBoundingClientRect():{left:r0.left+r0.width/2,right:r0.left+r0.width/2,top:r0.top,bottom:r0.top},key=src?[b.left,b.top,innerWidth,innerHeight].map(Math.round).join():[innerWidth,innerHeight].join();
    const O=POPP.units(POPP.root(o)).filter(u=>u.e!==e&&!(o.stay&&u.e.id==='topMenu')&&!e.contains(u.e)&&!(u.e.contains(e)&&!(src&&u.e.contains(src)))).map(u=>({...u,keep:!!src&&(u.e===src||u.e.contains(src)),pref:!!o.pref&&u.e.matches(o.pref)}));if(src&&!O.some(u=>u.keep))O.push({e:src,r:b,keep:true});
    // o.soft：もとの場所で何にも重ならなければ、そのまま
    if(o.soft&&r0.left>=0&&r0.top>=0&&r0.right<=innerWidth&&r0.bottom<=innerHeight&&!O.some(u=>POPP.hit(r0.left,r0.top,r0.width,r0.height,u.r,-2))){s.removeProperty('max-height');POPP.st.set(o,{key,x:r0.left,y:r0.top,con:POPP.con(e),n:0});return;}
    const B=POPP.find(S,b,O,o,old&&old.key===key?old:null);if(!B){s.removeProperty('max-height');return;}
    if(B.w!==S[0][0])set('width',B.w/K+'px');
    set('max-height',Math.ceil(B.h)/K+'px');if(B.h<S.find(q=>q[0]===B.w)[1]-1)set('overflow-y','auto');else s.removeProperty('overflow-y');
    set('right','auto');set('bottom','auto');set('margin','0');set('left','0px');set('top','0px');
    // 入れ物の中にある物・縮めた物でも合うように、置いてから測ってずれを足す
    const P=e.offsetParent&&getComputedStyle(e).position!=='fixed'?e.offsetParent.getBoundingClientRect().width/(e.offsetParent.offsetWidth||1)||1:1,r1=e.getBoundingClientRect();set('left',(B.x-r1.left)/P+'px');set('top',(B.y-r1.top)/P+'px');
    e.scrollTop=t0;POPP.hide(o,o.stay?[]:B.over);POPP.st.set(o,{key,x:B.x,y:B.y,con:POPP.con(e),n:POPP.hits(o,e,O)});},
  // o.root：画面いっぱいの板の中で開く物は、その板の中だけを測る。o.pref：重なってもよい飾りの絵
  root:o=>o.root?document.querySelector(o.root):null,
  con:e=>e.offsetWidth+'/'+e.scrollHeight,
  hits(o,e,O){const r=e.getBoundingClientRect();return(O||POPP.units(POPP.root(o)).filter(u=>u.e!==e&&!e.contains(u.e)&&!u.e.contains(e))).filter(u=>!u.e.hasAttribute('data-popph')&&POPP.hit(r.left,r.top,r.width,r.height,u.r,-2)).length;},
  clear(o,e){POPP.hide(o,[]);POPP.st.delete(o);if(e)for(const k of['left','top','right','bottom','margin','width','max-width','max-height','overflow-y'])if(e.style.getPropertyPriority(k)==='important')e.style.removeProperty(k);},
  // 人が動かした小窓・畳んだ小窓は、そのまま
  own:o=>{const e=document.getElementById(o.id);return typeof PD!=='undefined'&&!!PD.off[o.id]||LAY.has(o.id)||WF.on.has(o.id)||!!(e&&e.dataset.lay)||typeof PDR!=='undefined'&&PDR&&PDR.el===e;},
  // 自分の決まりで場所を決める物（o.over）：場所は変えず、下に重なる物を、開いている間だけ隠す
  over(o,e){const r=e.getBoundingClientRect();for(const x of o.hid||[])x.removeAttribute('data-popph');const L=POPP.units().filter(u=>u.e!==e&&!e.contains(u.e)&&!u.e.contains(e)&&POPP.hit(r.left,r.top,r.width,r.height,u.r,-3)).map(u=>u.e);o.hid=L;for(const x of L)x.setAttribute('data-popph','');},
  tick(full){for(const o of POPP.L){const e=document.getElementById(o.id),on=e&&!e.hidden&&POPP.box(e)&&!(o.off&&o.off());if(o.over){if(e&&e.hasAttribute('data-popph'))continue;/* ほかの一覧の下で隠れている間は、自分が隠した物もそのまま */if(on&&!POPP.own(o))POPP.over(o,e);else if(o.hid&&o.hid.length)POPP.hide(o,[]);continue;}if(!on){if(POPP.st.has(o))POPP.clear(o,e);continue;}if(POPP.own(o)){if(POPP.st.has(o))POPP.clear(o,e);continue;}
      const c=POPP.st.get(o);if(!c){POPP.put(o,e);continue;}const src=POPP.src(o),b=src&&src.getBoundingClientRect(),key=src?[b.left,b.top,innerWidth,innerHeight].map(Math.round).join():[innerWidth,innerHeight].join();
      if(c.key!==key||c.con!==POPP.con(e)||full&&POPP.hits(o,e)>c.n)POPP.put(o,e);}
    POPP.toast();},
  /* お知らせの文は、開いている一覧に重なるときだけ、上か下の空いている所へずらす */
  toast(){const t=document.getElementById('toast');if(!t)return;t.style.removeProperty('translate');const r=POPP.box(t);if(!r)return;const P=POPP.L.map(o=>POPP.st.has(o)&&POPP.box(document.getElementById(o.id))).filter(Boolean);if(!P.some(p=>POPP.hit(r.left,r.top,r.width,r.height,p,0)))return;
    const O=POPP.units().map(u=>({...u,keep:true})),B=POPP.find([[r.width,r.height]],r,O,{minH:r.height});if(B)t.style.setProperty('translate',Math.round(B.x-r.left)+'px '+Math.round(B.y-r.top)+'px','important');}};
POPP.add({id:'topMenu',src:'#bMenu',maxW:360,minW:250},{id:'funcp',src:'#bFunc',minW:280},{id:'camPop',src:'#bCamV',fixW:1},{id:'skyPop',src:'#bSky',fixW:1},{id:'trPick',src:'#bCourse',fixW:1,minH:60},{id:'palHelp',src:'#bpF .qh,.qh',minW:240,minH:120},
  {id:'sndBox',minW:260},{id:'perfBox',minW:150,minH:90,stay:1},{id:'side',src:'#bMenu',minW:200,minH:120,stay:1},{id:'winMove',minW:260},{id:'arL',src:'#arLk',fixW:1},{id:'rcL',src:'#rcLk',fixW:1},{id:'arQ',src:'#arW [data-o][aria-expanded=true]',soft:1,minH:120,root:'#arW',pref:'#arO,#arO *'},{id:'tPan',src:'#tTop',minW:250},
  {id:'lvbar',src:'#bpLv',fixW:1,minH:150,off:()=>!document.body.classList.contains('bp')},{id:'viewbar',src:'#bpVw',fixW:1,minH:150,off:()=>!document.body.classList.contains('bp')},
  // 「そろえる」「細かく」は自分で場所を選び、入りきらない小さい画面でだけ、下の物を隠す。スマホの横では、部品一覧と「細かく」が部品の棚と入れ替わりに出る
  {id:'bpAw',over:1},{id:'bpFw',over:1},{id:'plW',over:1,off:()=>!UIL.short||!PLIST.open});
afterLoad(()=>{const st=document.createElement('style');st.textContent='[data-popph]{visibility:hidden!important}[data-popph] *{visibility:hidden!important}';document.head.append(st);
  // 押した直後（画面に出る前）に場所を決める。あとは、中身や画面の大きさが変わったときと、新しく何かが重なったときだけ決め直す
  const now=()=>setTimeout(()=>POPP.tick(),0);for(const ev of['click','keyup'])addEventListener(ev,now,true);addEventListener('resize',()=>{POPP.tick();setTimeout(()=>POPP.tick(true),180);});
  let n=0;setInterval(()=>{if(!document.hidden)POPP.tick(++n%3===0);},250);
  {const _t=toast;toast=function(){const r=_t.apply(this,arguments);try{POPP.toast();}catch(e){}return r;};}});
