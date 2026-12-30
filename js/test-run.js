'use strict';
/* ==== 試験場の入口と、走行試験の画面（作者の指示 2026-12-28。配置案1「地図を押して行き先を選ぶ」を選択） ====
   ・入口は2つ：タイトルの「試験場」と、組み立て画面の「試験場」。どちらも「走行試験」「戦闘試験」を選ぶ
   ・走行試験は、最初の画面（js/race-ui.js）で車両とコースを選んでから走る。やめると、その最初の画面へ戻る（作者の指示 2026-12-28）
   ・最初の画面の「戻る」で、来た所へ戻る。組み立てから来たときは、行く前の視点・階・開いていた画面のまま（直して試すのをくり返せるように）
   ・走行試験：右上の地図を押すと、その地面へ移る。扇の横の「自動運転」で、自動と自分を切り替える。扇を動かしても自分の運転に替わる
   ・地面の形と自動運転は js/course.js。戦闘試験の画面は js/arena-ui.js */
const TRUN={v:null,title:false};
const trKind=()=>!TC.on?'':TC.kind;
function trialGo(k){ // k＝'run' か 'fight'
  if(!BUILDMODE)return;if(!TRUN.title)TRUN.v={cam:Object.assign({},cam),mode,editMode,curLv};if(k==='fight')arOpen();else rcOpen();TRUN.go=TC.on;}
// 組み立ての、行く前の視点へ戻す
function trView(){const v=TRUN.v;if(!v)return;TRUN.v=null;curLv=v.curLv;setEditMode(v.editMode);const back=()=>{camGoal=null;Object.assign(cam,v.cam);};back();setTimeout(back,0);/* あとから視点を決める仕組みがあるため、もう1度 */}
let trMapDraw=()=>{};
function trialBack(){ // やめる
  if(!TRUN.title)return;TC.on=false;try{for(const k of['crawlerMode','crawlerNoTitle','crawlerTrial'])sessionStorage.removeItem(k);}catch(e){}location.reload();}
let trUi=()=>{};
if(BUILDMODE)afterLoad(()=>{const $=id=>document.getElementById(id),mk=(t,id,h)=>{const e=document.createElement(t);e.id=id;e.innerHTML=h||'';document.body.append(e);return e;};
  const css=document.createElement('style');css.textContent=`#bCourse{white-space:nowrap}
body.tst #top,body.tst #hudTop,body.tst #buildBadge,body.tst:not(.trd) #minimap,body.tst #bmMapBtn,body.tst #lvbar,body.tst #viewbar{display:none!important}
.trb{position:fixed;z-index:6;box-sizing:border-box;min-width:96px;height:52px;padding:0 18px;border:2px solid rgba(255,240,214,.75);border-radius:10px;background:rgba(28,22,17,.88);color:#fff1d6;font:700 18px/1 inherit;font-family:inherit;white-space:nowrap;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;display:none}
.trb:active{background:#5a4630}.trb:focus-visible,#trMap:focus-visible{outline:3px solid #ffd24a}.trb.on{background:#ffb04a;border-color:#fff1d6;color:#2a1a08}
body.trr .trb,body.trd #trEnd{display:block}#trEnd{left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top))}#trFix{right:max(12px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom))}
#trAuto{height:62px;padding:0 14px 0 12px;align-items:center;gap:10px}body.trr #trAuto{display:flex}#trAuto svg{width:34px;height:34px;flex:none}
#trMap{position:fixed;z-index:5;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:252px;display:none;-webkit-user-select:none;user-select:none}body.trr #trMap{display:block}
#trMap canvas{display:block;width:100%;aspect-ratio:1;border:2px solid rgba(255,240,214,.75);border-radius:8px;box-sizing:border-box;cursor:pointer;touch-action:manipulation}
#trInf{margin-top:6px;padding:7px 10px;border-radius:8px;background:rgba(28,22,17,.82);color:#fff1d6;font-size:14px;line-height:1.5;font-variant-numeric:tabular-nums}#trInf b{font-size:17px}#trInf .ng{color:#ff9a78}
body.trr #hudCam,body.trr #hudSky{bottom:82px}
body.short.tst #trMap{width:150px}body.short.tst #trInf{font-size:14px;padding:4px 8px}body.short.trr #hudCam,body.short.trr #hudSky{bottom:14px;right:180px}body.short.trr #hudSky{right:248px}
@media (max-width:560px){#trMap{width:190px}#trInf{padding:5px 8px}body.trr #hudCam,body.trr #hudSky{bottom:80px}#trAuto{padding:0 10px;font-size:16px}#trAuto svg{width:28px;height:28px}}`;document.head.append(css);
  const end=mk('button','trEnd','やめる'),fix=mk('button','trFix','全部直す'),au=mk('button','trAuto','<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="9" width="28" height="22" rx="10"/><path d="M15 4l6 5-6 5M25 26l-6 5 6 5" /></svg><span>自動運転</span>'),box=mk('div','trMap','<canvas role="img" aria-label="コースの地図。行きたい地面を押すと移ります"></canvas><div id="trInf"></div>');
  for(const b of[end,fix,au]){b.className='trb';b.type='button';}
  end.onclick=()=>rcQuit();fix.onclick=()=>testHeal();au.onclick=()=>{tcAutoOn(TC.mv!=='auto');trUi();};
  /* ---- 地図 ---- 下絵は、実際の地面の色と起伏から1回だけ描く */
  const cv=box.querySelector('canvas'),g=cv.getContext('2d'),inf=box.querySelector('#trInf'),N=400;let base=null,bk='';
  const mkBase=()=>{bk=tcKey();base=document.createElement('canvas');base.width=base.height=TC.crs?800:N;const c=base.getContext('2d');if(TC.crs){cuDraw(c,800,TC.crs,{r:800/Math.max(120,cv.clientWidth||240)});return;}const D=c.createImageData(N,N),s=TC.LEN/N;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(i+.5)*s,v=(j+.5)*s,h=tcH(u,v),dx=h-tcH(u-2,v),dz=h-tcH(u,v-2),l=clamp(1+(dx+dz)*.28,.55,1.4),q=tcCol(u,v,1),o=(j*N+i)*4;for(let k=0;k<3;k++)D.data[o+k]=q[k]*255*l;D.data[o+3]=255;}c.putImageData(D,0,0);c.fillStyle='#4a3a30';for(const r of TC.rk){c.beginPath();c.arc(r.u/s,r.v/s,Math.max(1.5,r.r/s),0,7);c.fill();}};
  // まん中の空きますは、クラーゾの大空洞の入口（js/deep-play.js）
  let hit=null;const TZ=Object.assign({mid:{n:'大空洞',c:[1,1]}},TCZ);
  // 標準コースの、地面の名前
  const names=(g,w,k,cw,me)=>{const G=w/3;g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle='rgba(40,26,16,.55)';g.lineWidth=1.5*k;for(let i=1;i<3;i++){g.beginPath();g.moveTo(G*i,0);g.lineTo(G*i,w);g.moveTo(0,G*i);g.lineTo(w,G*i);g.stroke();}
    const big=cw>220;for(const id in TZ){const z=TZ[id],x=(z.c[0]+.5)*G,y=(z.c[1]+.5)*G,on=id===me,L_=z.s&&cw>170?[z.n,z.s]:[z.n],f=big?16:14,lh=f*1.25*k;g.font=`700 ${f*k}px ${getComputedStyle(document.body).fontFamily}`;const tw=Math.max(...L_.map(t=>g.measureText(t).width))+12*k,th=lh*L_.length+6*k;
      if(hit===id){g.fillStyle='rgba(255,176,74,.6)';g.fillRect(z.c[0]*G,z.c[1]*G,G,G);}g.fillStyle=on?'#1a120c':'rgba(255,244,224,.86)';g.beginPath();g.roundRect(x-tw/2,y-th/2,tw,th,5*k);g.fill();g.fillStyle=on?'#ffd28a':'#2a1a10';L_.forEach((t,i)=>g.fillText(t,x,y+(i-(L_.length-1)/2)*lh));}};
  // 最初の画面の、コースの絵
  trMapDraw=c=>{if(!base||bk!==tcKey())mkBase();const w=Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1));if(!w)return;c.width=c.height=w;const q=c.getContext('2d');if(TC.crs)cuDraw(q,w,TC.crs,{r:w/c.clientWidth});else{q.drawImage(base,0,0,w,w);hit=null;names(q,w,w/c.clientWidth,c.clientWidth,'');rcFlag(q,w,tcPath(999),rcStart(),18,w/c.clientWidth);}};
  function map(){if(!base||bk!==tcKey())mkBase();const w=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1));if(!w)return;if(cv.width!==w)cv.width=cv.height=w;const k=w/cv.clientWidth,u=VEH.x-TC.loc.x0,v=VEH.z-TC.loc.z0;g.drawImage(base,0,0,w,w);if(RCE.on){if(!TC.crs)rcFlag(g,w,RCE.ref,RCE.s0,18,k);rcDots(g,w,k);inf.style.display='none';return;}inf.style.display='';if(!TC.crs)names(g,w,k,cv.clientWidth,tcZone(u,v));
    const s=w/TC.LEN,h=VEH.h+(FRONT>0?0:Math.PI);g.save();g.translate(u*s,v*s);g.rotate(h);g.beginPath();g.moveTo(11*k,0);g.lineTo(-8*k,8*k);g.lineTo(-4*k,0);g.lineTo(-8*k,-8*k);g.closePath();g.fillStyle='#ff7a1e';g.strokeStyle='#fff6e4';g.lineWidth=2.4*k;g.stroke();g.fill();g.restore();
    const m=VEH._mv;if(m){const s=`坂 <b class="${Math.abs(m.d)>m.climb?'ng':''}">${Math.abs(Math.round(m.d))}°</b>（登れるのは${Math.round(m.climb)}°まで）<br>出せる速さ <b>${Math.round(m.v)}</b> km/h`;if(inf._s!==s){inf._s=s;inf.innerHTML=s;}}}
  cv.addEventListener('pointerup',e=>{e.preventDefault();if(RCE.on)return;const r=cv.getBoundingClientRect();if(TC.crs){/* 自分のコース：押した所にいちばん近い道の上へ */const P=TC.crs.P,n=P.length,i=cuNear(P,(e.clientX-r.left)/r.width*TC.LEN,(e.clientY-r.top)/r.height*TC.LEN)[0],a=TC.mv==='auto';tcPut(P[i],P[(i+3)%n]);TC.au=null;if(a)tcAutoOn(true);map();return;}const z=tcZone((e.clientX-r.left)/r.width*TC.LEN,(e.clientY-r.top)/r.height*TC.LEN);if(z==='mid')return void dpEnter();if(!TCZ[z])return;const a=TC.mv==='auto';tcGo(z);if(a)tcAutoOn(true);hit=z;map();setTimeout(()=>{hit=null;},300);});
  const place=()=>{const r=$('dpad').getBoundingClientRect();if(!r.width)return;const gl=$('gearL'),gr=gl&&gl.getBoundingClientRect(),x=Math.max(r.right,gr&&gr.width?gr.right:0)+14,w=au.offsetWidth;let l=x,b=innerHeight-r.bottom+46;if(x+w>innerWidth-(innerWidth<560?100:12)){l=Math.min(r.left,innerWidth-w-12);b=innerHeight-(gr&&gr.width?Math.min(r.top,gr.top):r.top)+12;}au.style.left=Math.max(12,l)+'px';au.style.bottom=b+'px';};
  trUi=function(){const on=TC.on&&TC.kind==='run';document.body.classList.toggle('trr',on);document.body.classList.toggle('trd',TC.on&&TC.kind==='deep');ui();if(!on)return;au.classList.toggle('on',TC.mv==='auto');au.setAttribute('aria-pressed',TC.mv==='auto');place();map();};
  setInterval(()=>{if(TC.on&&TC.kind==='run'&&!document.hidden){place();map();}},120);
  /* ---- 組み立て画面の入口 ---- */
  const b=$('bCourse'),pop=mk('div','trPick','<button type="button" data-t="run">走行試験</button><button type="button" data-t="fight">戦闘試験</button>');
  const pc=document.createElement('style');pc.textContent=`#trPick{position:fixed;z-index:60;display:none;flex-direction:column;gap:8px;padding:8px;border-radius:10px;background:rgba(28,22,17,.96);border:1px solid var(--bd)}#trPick.on{display:flex}#trPick button{min-height:48px;min-width:150px;font-size:17px;padding:0 16px}`;document.head.append(pc);
  const shut=()=>{pop.classList.remove('on');b.classList.remove('on');b.setAttribute('aria-expanded','false');};
  const ui=()=>{if(!b)return;const ok=!DRIVE.on&&!CFG.tb&&!CFG.bldg;b.style.display=ok?'':'none';if(b.textContent!=='試験場')b.textContent='試験場';if(!ok)shut();};
  if(b){b.setAttribute('aria-haspopup','true');b.onclick=e=>{e.stopPropagation();if(pop.classList.contains('on'))return shut();pop.classList.add('on');b.classList.add('on');b.setAttribute('aria-expanded','true');const r=b.getBoundingClientRect(),w=pop.offsetWidth;pop.style.left=clamp(r.left+r.width/2-w/2,8,innerWidth-w-8)+'px';pop.style.top=r.bottom+8+'px';};
    pop.onclick=e=>{const k=e.target.dataset.t;if(k){shut();trialGo(k);}};addEventListener('pointerdown',e=>{if(!pop.contains(e.target)&&e.target!==b)shut();},true);addEventListener('keydown',e=>{if(e.key==='Escape')shut();});}
  /* ---- 戻る ---- */
  {const _s=stopDrive;stopDrive=function(){const r=_s.apply(this,arguments);if(TRUN.go&&TRUN.title&&!TRUN.busy)trialBack();else if(TRUN.v&&!TRUN.busy)trView();ui();return r;};}
  {const _u=vnUpdate;vnUpdate=function(){const r=_u.apply(this,arguments);ui();return r;};}ui();
  let t=null;try{t=sessionStorage.getItem('crawlerTrial');}catch(e){}if(t==='run'||t==='fight'){let b=null;try{b=sessionStorage.getItem('crawlerTrialB');if(b)for(const k of['crawlerTrial','crawlerTrialB'])sessionStorage.removeItem(k);}catch(e){}/* 組み立てから来ていて、描く部品が止まって開き直したとき（js/game.js の glLost）は、「戻る」で組み立てへ戻る */TRUN.title=!b;GAMEREADY.then(()=>trialGo(t));}});
// 描く部品が止まったときの、戻る場所と保存（js/game.js の glLost）。試験場の中では save は何もしないので、試している車両で上書きしない
afterLoad(()=>{lostKind=()=>{if(!BUILDMODE)return'';if(TC.on&&TC.kind==='arena'||document.querySelector('#arW.on'))return'fight';return TC.on&&TC.kind==='run'||RCE.on||RCE.d0||document.querySelector('.rcW.on')?'run':'';};lostSave=()=>{save();saveWorld();};});
