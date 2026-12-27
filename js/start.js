'use strict';
/* 起動（タイトル画面は js/title.js）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
/* ================= 起動 ================= */
if(!load()){setSize('M',false);preset();}
if(BUILDMODE){CFG.freeEdit=true;}
syncCfgUI();
rebuildOcc();
crew.forEach((c,k)=>{c.px=clamp(L/2+k*1.2-1.5,0.5,L-0.5);c.pz=W/2-0.5+(k%2);c.wy=0;});
/* 起動の組み立ては1回だけ（2026-12-26）。前は、読み込みの途中と、読み終えたあとのファイルごとの組み直しで8回組み立てていて、
   そのたびに記憶を大きく使い、iPad のページが落ちる一因になっていた。読み終えるまで（BOOTHOLD）は buildVehicle を何もせずに返し、
   全部のファイルと afterLoad が済んでから、最後に bootEnd で1回組み立てる */
let BOOTERR=null,BOOTHOLD=true;const bootTry=f=>{try{f();}catch(e){BOOTERR=e;console.error(e);}};
{const _b=buildVehicle;buildVehicle=function(){if(BOOTHOLD)return;return _b.apply(this,arguments);};}
bootTry(loadTemplates);bootTry(()=>setMode('in'));bootTry(()=>setEditMode('int'));bootTry(renderViewBar);
afterLoad(()=>{if(lateBack())rebuildOcc();});
GAMELOAD.last.push(function bootEnd(){BOOTHOLD=false;const go=()=>{changed(true);if(mode==='in'&&!DRIVE.on)setMode('in');buildPalette();renderViewBar();};
  try{go();BOOTERR=null;}
  catch(e){BOOTERR=e;console.error(e); // どうしても組み立てられない車両：元のデータを別の名前で残してから、見本の車両で開く
    try{const s=localStorage.getItem(SAVEKEY);if(s)localStorage.setItem('crawlerStuck_'+Date.now(),s);svReset();setSize('M',false);preset();setCurSlot(null);go();setMode('in');
      setTimeout(()=>toast('今の車両を開けなかったので、見本の車両で開きました。元の車両のデータは消さずに残してあります'),1500);}catch(x){BOOTERR=x;console.error(x);}}});
// 操作説明は自動では出さない（「≡」メニューの「？ 使い方」でだけ開く）
window.__dbg={under:()=>setView('under'),setView,setEditMode,get pending(){return pending},placePending,get selSet(){return selSet},crew,get items(){return items},cam,get mode(){return mode},setMode,setLv,frame:()=>frame(0.016),setTime:h=>{gameMin=h*60},tap,
  toggleDrive:()=>document.getElementById('bDrive').click(),toggleBattle:()=>document.getElementById('bBattle').click(),
  step:(s)=>{for(let k=0;k<s*30;k++){gameMin+=GAMESPEED()/30;updateWorld(1/30);updateCrew(1/30);}},
  stats:()=>STATS,CFG,changed,setSize:(k)=>{pushHist();setSize(k,false);preset();changed();}};
/* タイトル画面は js/title.js（ゲームの部品より先に動く） */
if(BUILDMODE){document.getElementById('buildBadge').style.display='block';document.body.classList.add('build');}
afterLoad(()=>requestAnimationFrame(loop));
