'use strict';
/* 起動（タイトル画面は js/title.js）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
/* ================= 起動 ================= */
if(!load()){setSize('M',false);preset();}
if(BUILDMODE){CFG.freeEdit=true;}
syncCfgUI();
rebuildOcc();
crew.forEach((c,k)=>{c.px=clamp(L/2+k*1.2-1.5,0.5,L-0.5);c.pz=W/2-0.5+(k%2);c.wy=0;});
// 起動のときの組み立てで間違いが起きても、止まらずに続ける（まだ読んでいないファイルの物を使っていても、全部読み終えてから組み立て直す）
let BOOTERR=null;const bootTry=f=>{try{f();}catch(e){BOOTERR=e;console.error(e);}};
bootTry(loadTemplates);bootTry(buildVehicle);bootTry(()=>setMode('in'));bootTry(()=>setEditMode('int'));bootTry(()=>changed(true));bootTry(renderViewBar);
afterLoad(()=>{const late=lateBack();if(!BOOTERR&&!late)return;try{rebuildOcc();buildVehicle();rebuildOcc();rescueCrew();calcStats();renderSide();setMode(mode);buildPalette();renderViewBar();BOOTERR=null;}
  catch(e){console.error(e); // どうしても組み立てられない車両：元のデータを別の名前で残してから、見本の車両で開く
    try{const s=localStorage.getItem(SAVEKEY);if(s)localStorage.setItem('crawlerStuck_'+Date.now(),s);svReset();setSize('M',false);preset();setCurSlot(null);changed(true);setMode('in');buildPalette();renderViewBar();
      setTimeout(()=>toast('今の車両を開けなかったので、見本の車両で開きました。元の車両のデータは消さずに残してあります'),1500);}catch(x){console.error(x);}}});
// 操作説明は自動では出さない（「≡」メニューの「？ 使い方」でだけ開く）
window.__dbg={under:()=>setView('under'),setView,setEditMode,get pending(){return pending},placePending,get selSet(){return selSet},crew,get items(){return items},cam,get mode(){return mode},setMode,setLv,frame:()=>frame(0.016),setTime:h=>{gameMin=h*60},tap,
  toggleDrive:()=>document.getElementById('bDrive').click(),toggleBattle:()=>document.getElementById('bBattle').click(),
  step:(s)=>{for(let k=0;k<s*30;k++){gameMin+=GAMESPEED()/30;updateWorld(1/30);updateCrew(1/30);}},
  stats:()=>STATS,CFG,changed,setSize:(k)=>{pushHist();setSize(k,false);preset();changed();}};
/* タイトル画面は js/title.js（ゲームの部品より先に動く） */
if(BUILDMODE){document.getElementById('buildBadge').style.display='block';document.body.classList.add('build');}
afterLoad(()=>requestAnimationFrame(loop));
