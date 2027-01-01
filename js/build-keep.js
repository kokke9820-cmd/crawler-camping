'use strict';
/* ==== 組み立て画面：棚の位置と、手に持った部品を保つ（作者の了承 2027-01-02。講評の4つの直し） ====
   1) 棚の位置を分類ごとに覚える。別の分類・室内と外側の行き来・運転のあとに戻っても、前に見ていた所が出る。車両を替えたら忘れる
   2) 部品を付けそこねて、別の分類の物（脚・履帯・前面など）に当たっても、持った部品と開いている分類を替えない
   3) 塗装を開いたら、前に持っていた部品を手から離す（塗るつもりで部品を付けないように）
   棚を作り直す物（shelf-fold.js まで）を全部包むので、そのあとに読む */
const BKEEP={pos:{},k:'',hold:false};
afterLoad(()=>{
  const I=document.getElementById('items'),key=()=>editMode+':'+palTab[editMode]+':'+shkNow()/* 目次で選んだ種類ごと */,seen=()=>I.clientHeight>0;
  const save=()=>{if(BKEEP.k&&seen()&&!DRIVE.on)BKEEP.pos[BKEEP.k]=[I.scrollTop,I.scrollLeft];},load=()=>{const p=BKEEP.pos[BKEEP.k]||[0,0];I.scrollTop=p[0];I.scrollLeft=p[1];if(typeof itScrollUpd==='function')itScrollUpd();};
  let vis=seen(),busy=false;
  I.addEventListener('scroll',()=>{if(vis&&!busy&&!calm&&BKEEP.k===key())save();},{passive:true});
  // 運転などで隠れていた棚が、また出たとき。出た直後は棚の幅や高さが落ち着くまで動くので、少しの間は覚え直さず、最後に合わせ直す（指で触ったらやめる）
  let calm=0;const end=()=>{if(!calm)return;clearTimeout(calm);calm=0;};for(const e of['pointerdown','wheel'])I.addEventListener(e,end,{passive:true,capture:true});
  new ResizeObserver(()=>{const v=seen();if(v&&!vis){end();load();calm=setTimeout(()=>{calm=0;if(seen()&&BKEEP.k===key())load();},300);}vis=v;}).observe(I);
  {const _b=buildPalette;buildPalette=function(){const top=!busy;if(top){if(vis&&!calm&&seen())save();busy=true;}try{return _b.apply(this,arguments);}finally{if(top){busy=false;const k=key();if(k!==BKEEP.k){end();BKEEP.k=k;if(seen())load();}else if(seen()&&!calm){if(PSH.on())load();/* 塗装は中身をあとから棚へ入れるので、合わせ直す */else save();}}}};}
  // 目次で種類を替えるとき：前の種類の位置を覚えてから替える
  BKEEP.swap=f=>{save();busy=true;try{f();}finally{busy=false;end();BKEEP.k=key();if(seen())load();}};
  {const _v=vehUiReset;vehUiReset=function(){BKEEP.pos={};BKEEP.k='';return _v.apply(this,arguments);};}
  {const _s=switchTab;switchTab=function(n){const m=editMode,was=palTab[m];if(BKEEP.hold&&grpOf(m,n)!==grpOf(m,was)){BKEEP.away=true;return;}const r=_s.apply(this,arguments);
    if(m==='ext'&&was!=='塗装'&&palTab.ext==='塗装'&&tool!=='select'&&tool!==ptTool())pickTool('select');return r;};}
});
