'use strict';
/* ==== 組み立て画面の「走行試験」のボタン（作者の指示 2026-12-26「車両制作の場面に走行試験に飛べるボタンを作る」。配置案1「走らせるのすぐ左」を選択） ====
   組み立ての画面から1回で試験場へ行き、同じボタンで組み立てへ戻る。戻ったときは、行く前の視点・階・開いていた画面のまま（直して試すのをくり返せるように）。
   試験場では、いつもの扇で自分で運転できる。自動の動きも残す。家や街の建物を作っているときは出さない */
const TRUN={v:null};
if(BUILDMODE)afterLoad(()=>{const b=document.getElementById('bCourse'),d=document.getElementById('bDrive');if(!b)return;
  const css=document.createElement('style');css.textContent=`#bCourse{white-space:nowrap}
body.tst #bCourse{order:98;background:var(--ac)!important;color:#201810!important;border-color:var(--ac)!important}body.tst #bMenu{order:99}
body.tst #bDrive,body.tst #modeSeg,body.tst #bView,body.tst #bBattle,body.tst #hudTop,body.tst #buildBadge{display:none!important}
body.tst #bMenu{box-shadow:none!important}#tcPanel [data-tcx="1"]{display:none}/* 戻るボタンは、上の帯の1つだけ */
/* 試験の小窓は、左下の扇（自分で運転する）と右下の地図の間。縦長の画面では、車両の上（空の所）。せまい画面では、地面と動きを1行ずつにして、横へ送る */
body.land.tst:not(.short) #tcPanel{left:326px!important;max-width:min(640px,calc(100vw - 326px - 200px))!important;max-height:46vh;overflow-y:auto}
body.tst:not(.land):not(.short) #tcPanel{top:222px!important;bottom:auto!important}
body.short.tst #tcPanel{left:236px!important;max-width:calc(100vw - 236px - 120px)!important}
@media (max-width:560px),(max-height:480px){body.tst #tcPanel{width:calc(100vw - 16px);box-sizing:border-box;padding:12px 6px 6px!important}body.tst.short #tcPanel{width:calc(100vw - 356px)}body.tst #tcPanel>.tch{display:none}body.tst #tcPanel .tcr{display:flex;overflow-x:auto;scrollbar-width:none}body.tst #tcPanel .tcr button{flex:none;min-height:40px;white-space:nowrap}#tcPanel #tcMv{white-space:nowrap;overflow-x:auto;scrollbar-width:none}body.tst #bSpeed{display:none}}`;document.head.appendChild(css);
  const ui=()=>{const on=TC.on,ok=on||!DRIVE.on&&!CFG.tb&&!CFG.bldg,t=on?'組み立てへ戻る':'走行試験';b.style.display=ok?'':'none';if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',on);};
  b.onclick=()=>{if(TC.on){tcEnd();return;}TRUN.v={cam:Object.assign({},cam),mode,editMode,curLv};tcStart();ui();};
  // 地面の列と、動きの列に分ける（せまい画面で、1行ずつ横へ送れるように）
  const SC=[0,0];{const _p=tcPanel;tcPanel=function(){const r=_p.apply(this,arguments),el=document.getElementById('tcPanel');if(!el)return r;for(const d of el.querySelectorAll(':scope>div:not([id])'))d.classList.add('tch');const A=[...el.querySelectorAll('button')];
    [A.filter(q=>q.dataset.tck),A.filter(q=>!q.dataset.tck)].forEach((L,i)=>{if(!L.length)return;const d=document.createElement('div');d.className='tcr';L[0].before(d);d.append(...L);d.scrollLeft=SC[i];d.addEventListener('scroll',()=>{SC[i]=d.scrollLeft;},{passive:true});});return r;};}
  {const _s=stopDrive;stopDrive=function(){const r=_s.apply(this,arguments);if(TRUN.v&&!TRUN.busy){const v=TRUN.v;TRUN.v=null;curLv=v.curLv;setEditMode(v.editMode);const back=()=>{camGoal=null;Object.assign(cam,v.cam);};back();setTimeout(back,0);/* あとから視点を決める仕組みがあるため、もう1度 */}ui();return r;};}
  {const _t=tcStart;tcStart=function(){TRUN.busy=true;/* 地面を選び直すときも、いったん運転をやめる。このときは組み立てへ戻さない */try{return _t.apply(this,arguments);}finally{TRUN.busy=false;}};}
  {const _u=vnUpdate;vnUpdate=function(){const r=_u.apply(this,arguments);ui();return r;};}ui();});
