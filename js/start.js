'use strict';
/* 起動とタイトル画面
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
afterLoad(()=>{if(!BOOTERR)return;try{buildVehicle();setMode(mode);buildPalette();renderViewBar();BOOTERR=null;}
  catch(e){console.error(e); // どうしても組み立てられない車両：元のデータを別の名前で残してから、見本の車両で開く
    try{const s=localStorage.getItem(SAVEKEY);if(s)localStorage.setItem('crawlerStuck_'+Date.now(),s);svReset();setSize('M',false);preset();setCurSlot(null);changed(true);setMode('in');buildPalette();renderViewBar();
      setTimeout(()=>toast('今の車両を開けなかったので、見本の車両で開きました。元の車両のデータは消さずに残してあります'),1500);}catch(x){console.error(x);}}});
// 操作説明は自動では出さない（「≡」メニューの「？ 使い方」でだけ開く）
window.__dbg={under:()=>setView('under'),setView,setEditMode,get pending(){return pending},placePending,get selSet(){return selSet},crew,get items(){return items},cam,get mode(){return mode},setMode,setLv,frame:()=>frame(0.016),setTime:h=>{gameMin=h*60},tap,
  toggleDrive:()=>document.getElementById('bDrive').click(),toggleBattle:()=>document.getElementById('bBattle').click(),
  step:(s)=>{for(let k=0;k<s*30;k++){gameMin+=GAMESPEED()/30;updateWorld(1/30);updateCrew(1/30);}},
  stats:()=>STATS,CFG,changed,setSize:(k)=>{pushHist();setSize(k,false);preset();changed();}};
/* ================= 仮タイトル画面 ================= */
(function(){const T=document.getElementById('title');let skip=false;try{skip=sessionStorage.getItem('crawlerNoTitle')==='1';}catch(e){}
  if(BUILDMODE){document.getElementById('buildBadge').style.display='block';document.body.classList.add('build');}
  if(skip){T.remove();return;}
  document.getElementById('help').style.display='none';
  let m0='in';const go=m=>{try{sessionStorage.setItem('crawlerNoTitle','1');if(m)sessionStorage.setItem('crawlerMode',m);else sessionStorage.removeItem('crawlerMode');}catch(e){}
    if((m==='build')!==BUILDMODE){location.reload();return;}document.body.classList.remove('titling');setMode(m0);T.style.opacity='0';T.style.pointerEvents='none';setTimeout(()=>T.remove(),520);};
  document.getElementById('tPlay').onclick=()=>go(null);
  {const tO=document.getElementById('tOld');let has=false;try{has=!!localStorage.getItem('crawlerOldTrip')&&!BUILDMODE;}catch(e){}if(has)tO.style.display='';
    const re=(f,msg)=>{if(msg&&!confirm(msg))return;try{sessionStorage.setItem('crawlerNewGame',f);sessionStorage.setItem('crawlerNoTitle','1');sessionStorage.removeItem('crawlerMode');}catch(e){}location.reload();};
    document.getElementById('tNew').onclick=()=>re('wipe','新しく旅を始めます。今の旅（車両・乗組員・お金・持ち物・依頼）は控えに移します。タイトルの「控えの旅に戻す」で、いつでも入れ替えて戻せます。\n始めますか？');
    tO.onclick=()=>re('swap','控えの旅に戻します。今の旅は控えに移り、もう一度押すと入れ替わります。\n戻しますか？');}document.getElementById('tBuild').onclick=()=>go('build');
  // 背景：車両のまわりをゆっくり回る
  document.body.classList.add('titling');m0=mode;setMode('out');
  const c0=Object.assign({},cam);Object.assign(cam,{pitch:0.16,dist:Math.max(16,L*1.5)*(innerHeight>innerWidth?1.7:1)});const spin=()=>{if(!T.isConnected){Object.assign(cam,{yaw:c0.yaw,pitch:c0.pitch,dist:c0.dist});return;}cam.yaw+=0.0025;requestAnimationFrame(spin);};spin();})();
afterLoad(()=>requestAnimationFrame(loop));
