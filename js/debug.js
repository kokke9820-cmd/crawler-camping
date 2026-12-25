'use strict';
/* 調整パネル（作者の指示 2026-12-20）。アドレスの最後に ?debug=1 を付けたときだけ、いちばん最後に読む。正式版では読まれない。
   値そのものは js/tune.js の TN。ここにあるのは、名前・範囲と、画面の部品だけ。
   開いている間は旅のセーブを書き換えない（場所や時刻を自由に変えて見られるように） */
{
/* ---------- 旅のセーブを守る ---------- */
const P0=Storage.prototype.setItem,R0=Storage.prototype.removeItem,SAFE=new Set([...TRIPKEYS,'crawlerOldTrip','crawlerTestMode']);
Storage.prototype.setItem=function(k,v){if(this===localStorage&&SAFE.has(k))return;return P0.call(this,k,v);};
Storage.prototype.removeItem=function(k){if(this===localStorage&&SAFE.has(k))return;return R0.call(this,k);};
/* ---------- 値の表 ---------- [名前, 見出し, 最小, 最大, 刻み]（色とスイッチは見出しだけ） */
const G=[
 ['☀ 光と影',[['sunK','日の光の強さ',0,2.5,.01],['sunC','日の光の色'],['ambK','空からの光の強さ',0,2.5,.01],['ambC','空からの光の色'],['sunAz','日の向きを回す（度）',-180,180,1],['sunEl','日の高さを変える（度）',-50,50,1],['shOn','影を落とす'],['shK','影の濃さ（1より上は砂嵐だけ効きます）',0,1.6,.01],['shS','影のふちのぼけ',0,6,.05],['aoK','すき間・谷の暗さ',0,1,.01]]],
 ['🎞 風景の色の仕上げ',[['grB','風景の明るさ',.3,2,.01],['grS','風景の鮮やかさ',0,2.5,.01],['grC','風景のくっきりさ',.4,2,.01]]],
 ['🌫 遠くの霞',[['airD','見通せる遠さ（m）',600,30000,100],['airP','霞み方（小さいと手前から）',.4,2.5,.01],['airY','高い所の霞の薄さ',0,1,.01],['hazC','霞に混ぜる色（下の量を上げると出ます）'],['hazK','混ぜる量',0,1,.01]]],
 ['🌤 空',[['skyT','青空の上の色'],['skyH','青空の下の色'],['skyF','青空の地平線の霞の色'],['nitT','中原の夜空の上の色'],['nitH','中原の夜空の下の色'],['redT','山側の赤い空の上の色'],['redH','山側の赤い空の下の色'],['redK','赤い空の強さ',0,1,.01],['drkT','中心の暗い空の上の色'],['drkH','中心の暗い空の下の色'],['cldK','筋雲の濃さ',0,1.5,.01]]],
 ['🌪 砂嵐と灰',[['sndC','砂の色'],['sndA','砂の幕の濃さ',0,4,.05],['sndN','飛ぶ砂の数',0,800,10],['sndV','飛ぶ砂の速さ',0,5,.05],['ashN','舞う灰の数',0,1200,10]]],
 ['⛈ 中心の嵐と雷',[['stgB','嵐の雲の明るさ',0,3,.01],['stgV','空が黒くなる幕の濃さ',0,1.2,.01],['stgG','地平線の明かり',0,4,.05],['bltOn','雷を出す'],['bltB','雷の明るさ',0,2,.01],['bltT','雷の間隔（小さいと多い）',.3,5,.05]]],
 ['🏜 地面と岩',[['gndC','地面の色味（白でそのまま）'],['gndM','色むら',0,3,.05],['gndN','でこぼこの陰',0,3,.05],['gndR','砂の風紋',0,2.5,.05],['gndP','小石',0,2.5,.05],['gndK','ひび割れ',0,2,.05],['gndS','塩の白い縁',0,2.5,.05],['gndL','崖の地層',0,1.2,.01],['gndT','道のわだち',0,2.5,.05],['roadK','街道の踏み固め',0,1.2,.05],['trlK','わだちの残る道',0,2,.05],['rk0','地層の暗い色'],['rk1','地層の真ん中の色'],['rk2','地層の明るい色'],['walK','岩と壁の汚れむら',0,3,.05],['debOn','足元の石と枯れ草'],['sgnOn','標識と崖の札'],['wrnOn','進む先の警告'],['wrnT','警告を出す早さ（秒前）',2,14,.5]]],
 ['🎬 映画の風景',[['cnOn','映画の仕上げをする'],['cnSand','砂の質感（風紋）',0,1.5,.01],['cnGlt','砂粒のきらめき',0,3,.05],['cnRun','地面をはう砂',0,3,.05],['cnWind','砂とほこりの流れる速さ',0,4,.05],['cnDust','空気の砂ぼこりの濃さ',0,4,.05],['cnShft','光の筋の強さ',0,3,.05],['cnGlow','日のまわりの明るさ',0,2,.01],['cnBlm','明るい所のにじみ',0,3,.05],['cnSat','色の鮮やかさ',0,1.5,.01],['cnCon','明暗の差',0,1,.01],['cnVig','周辺の暗さ',0,1,.01],['cnGrn','画面の粒',0,3,.05],['cnVeh','車体への光と砂ぼこり',0,1.5,.01]]],
 ['🖋 ペン画',[['penOn','ペン画にする'],['penL','線の濃さ',0,1.5,.01],['penW','線の太さ',.3,4,.05],['penD','線の多さ',.2,3,.05],['penJ','線のゆれ',0,10,.1],['penC','線の色'],['penH','影の斜線',0,1.5,.01],['penG','地面の短い線',0,1.5,.01],['penB','絵の具のにじみ',0,.8,.01],['penT','塗りの段',0,1,.01],['penP','紙のざらつき',0,.8,.01],['penY','紙の白さが透ける',0,.6,.01],['penS','絵の具の鮮やかさ',0,2.5,.01],['penV','絵の具の暗さ',.4,1.6,.01],['vpL','車両：線の濃さ',0,2,.01],['vpD','車両：線の多さ',0,2,.01],['vpB','車両：にじみ',0,3,.01],['vpH','車両：影の斜線',0,2,.01]]],
 ['🚚 車両の見た目',[['vehB','運転中の車両の明るさ',.3,2,.01],['vehF','陰になった面の明るさ',0,.6,.01],['grmK','汚れの強さ',0,1.6,.01],['grmC','泥と油の色'],['winC','夜の窓の灯りの色'],['glwK','夜の灯りのにじみ',0,2,.01]]],
 ['🎥 カメラ',[['camZ','画角（大きいと望遠）',.5,2.5,.01],['camD','車両からの距離',.4,3,.01],['camH','見る高さ（m）',-3,15,.1],['camP1','はじめの角度（大きいと見下ろす）',-.5,1,.01],['camUp','見上げられる角度',.1,1.4,.01],['camS','「視点を戻す」の速さ（小さいとゆっくり）',1,25,.5],['camR','なぞって回る速さ',.2,3,.05],['camW','ホイールで寄る速さ',.2,4,.05]]],
 ['🏁 走りと手ごたえ',[['drvV','走る速さ',.2,5,.05],['drvW','重さと馬力の効き（1＝厳しい）',.1,1,.05],['cyL','二輪が曲がるときの傾き',0,2,.05],['cyG','二輪の倒れにくさ',.3,3,.05],['drvA','加速',.2,5,.05],['drvB','止まる力',.2,5,.05],['drvK','ブレーキ（スペース）の強さ',1,6,.1],['drvT','曲がる速さ',.2,4,.05],['drvE','端まで引いたときに速さが落ちる強さ',0,1.6,.1],['drvC','登れる坂',.5,2,.05],['drvS','車体が地面に合う速さ',.2,4,.05],['drvH','走るときの揺れ',0,6,.1],['dstK','土ぼこりの量',0,6,.1],['dstR','土ぼこりの大きさ',.3,6,.1],['dstA','土ぼこりの濃さ',0,1,.01]]],
 ['🖥 画面と小窓',[['scB','画面の明るさ',.4,1.8,.01],['scC','画面のくっきりさ',.4,1.8,.01],['scS','画面の鮮やかさ',0,2.5,.01],['scH','画面の色合いを回す（度）',-180,180,1],['uiC','目立つ色'],['uiX','文字の色'],['uiB','小窓の色'],['uiA','小窓の濃さ',.2,1,.01],['uiP','十字キーの大きさ',.6,1.8,.01],['uiT','知らせが出ている秒数',.8,8,.1]]],
 ['🔊 音',[['auEp','エンジンの音の高さ',.5,2,.01],['auTr','履帯の音の大きさ',0,3,.05],['auWn','風の音の大きさ',0,3,.05],['auSa','砂の音の大きさ',0,3,.05],['auTh','雷の大きさ',0,2,.05],['auSh','射撃の大きさ',0,2,.05],['auDr','扉の大きさ',0,2,.05]]],
 ['⚖ 細かさと重さ',[['qTop','細かさの上限（2＝全部）',0,2,1],['autoQ','重いとき自動で減らす'],['hsD','家を細かく描く距離',.4,2,.05]]]];
const DEF={};for(const[,L]of G)for(const q of L)DEF[q[0]]=q;
const hex=v=>{if(typeof v==='number')return +v.toFixed(4);if(typeof v==='boolean')return v;return'#'+tnRGB(v).map(q=>Math.round(clamp(q,0,255)).toString(16).padStart(2,'0')).join('');},same=(a,b)=>hex(a)===hex(b);
/* ---------- 覚えておく物（この端末だけ。正式版は読まない） ---------- */
const LS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},SV=(k,v)=>{try{P0.call(localStorage,k,JSON.stringify(v));}catch(e){}};
const S={pin:new Set(LS('crawlerTunePin',Object.keys(TNFIX)).filter(k=>k in DEF)),open:LS('crawlerTuneOpen',['☀ 光と影']),fold:LS('crawlerTuneFold',false),A:null,holdA:false,split:false,pos:.5,sets:LS('crawlerTuneSets',{}),q:'',only:'',hist:[]};
{const w=LS('crawlerTune',{});for(const k in w)if(tnOk(k,w[k]))TN[k]=w[k];}
S.A=Object.assign({},TNB);S.An='正式版の値';
let HB=null; // 「前」を見ている間の、今の値の控え
const now_=()=>HB||TN;
const changed=()=>Object.keys(DEF).filter(k=>!same(now_()[k],TNB[k]));
const keep=()=>{const w={};for(const k of changed())w[k]=hex(now_()[k]);SV('crawlerTune',w);};
/* ---------- 変える ---------- */
let tmr=0;
function setV(o){if(S.holdA)hold(false);const ks=[];for(const k in o)if(tnOk(k,o[k])){TN[k]=o[k];ks.push(k);}if(!ks.length)return 0;tnApply(ks);clearTimeout(tmr);tmr=setTimeout(keep,250);ks.forEach(sync);head();return ks.length;}
function snap(){S.hist.push(Object.assign({},now_()));if(S.hist.length>60)S.hist.shift();}
const reset=ks=>{snap();const o={};for(const k of ks)o[k]=TNB[k];return setV(o);};
/* ---------- 見比べ ---------- 押している間は前の値。左右に分けるときは、1コマに2回描く */
const swap=(o,f)=>{const n=Object.assign({},TN);Object.assign(TN,o);try{return f();}finally{Object.assign(TN,n);}};
const lightNew=()=>{if(typeof LAND!=='undefined'&&LAND.casc){for(const c of LAND.casc)c.v=null;LAND.vk=null;}};
const sunDif=()=>TN.sunAz!==S.A.sunAz||TN.sunEl!==S.A.sunEl;
function hold(v){if(v===S.holdA)return;const d=sunDif()||HB;S.holdA=v;if(v){HB=Object.assign({},TN);Object.assign(TN,S.A);}else{Object.assign(TN,HB);HB=null;}if(d)lightNew();tnApply();head();}
const cmp=document.createElement('canvas');cmp.id='tnCmp';cmp.style.cssText='position:fixed;inset:0;pointer-events:none;display:none';document.getElementById('cv').after(cmp);
const bar=document.createElement('div');bar.id='tnBar';bar.innerHTML='<b>前</b><i></i><b>今</b>';document.body.appendChild(bar);
{const _f=frame;frame=function(dt){if(!S.split||S.holdA)return _f(dt);
  const dif=sunDif(),fl=swap(S.A,tnFilter),P=WX.P.map(p=>({...p})),A=WX.A.map(p=>({...p}));
  swap(S.A,()=>{if(dif)lightNew();tnPush();_f(dt);});
  if(cmp.width!==cv.width||cmp.height!==cv.height){cmp.width=cv.width;cmp.height=cv.height;cmp.style.width=CW+'px';cmp.style.height=CH+'px';}
  const c=cmp.getContext('2d'),w=Math.ceil(cmp.width*S.pos);c.clearRect(0,0,cmp.width,cmp.height);for(const id of['bg','gl','cv']){const e=document.getElementById(id),r=e.width/cmp.width;c.drawImage(e,0,0,w*r,e.height,0,0,w,cmp.height);}
  if(cmp._f!==fl){cmp._f=fl;cmp.style.filter=fl;}WX.P=P;WX.A=A;if(dif)lightNew();tnPush();return _f(dt);};}
function split(v){S.split=v;if(v&&S.holdA)hold(false);cmp.style.display=bar.style.display=v?'block':'none';bar.style.left=S.pos*100+'%';lightNew();tnApply();head();}
bar.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bar.setPointerCapture(e.pointerId);bar._d=true;});
bar.addEventListener('pointermove',e=>{if(!bar._d)return;S.pos=clamp(e.clientX/innerWidth,.04,.96);bar.style.left=S.pos*100+'%';});
for(const n of['pointerup','pointercancel'])bar.addEventListener(n,()=>bar._d=false);
/* ---------- 書き出し・読み込み・固定 ---------- */
const vals=ks=>{const v={};for(const k of ks)v[k]=hex(now_()[k]);return v;};
const pack=()=>JSON.stringify({type:'crawler-tune',v:1,values:vals(changed())},null,1);
// 読み込む：書かれていない値は正式版の値に戻す（同じ見た目になるように）
function take(txt,nm){let d;try{d=JSON.parse(txt);}catch(e){toast('読み込めません（書き出した物ではないようです）');return false;}
  const v=d&&typeof d==='object'?(d.values&&typeof d.values==='object'?d.values:d):null;if(!v){toast('読み込めません（書き出した物ではないようです）');return false;}
  const ok={};let n=0,bad=0;for(const k in v){const q=DEF[k];if(q&&tnOk(k,v[k])){ok[k]=typeof v[k]==='number'?clamp(v[k],q[2],q[3]):v[k];n++;}else if(k!=='type'&&k!=='v')bad++;}
  if(!n&&(bad||!d.values)){toast('使える値が1つもありません');return false;}
  snap();const o={};for(const k in DEF)o[k]=TNB[k];setV(Object.assign(o,ok));toast(`${nm?`「${nm}」の`:''}${n}個の値を読み込みました${bad?`（分からない物${bad}個は飛ばしました）`:''}`);return true;}
function save(name,txt,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
const fixText=()=>{const ks=Object.keys(DEF).filter(k=>S.pin.has(k));return`/* 固定した値（プロジェクトの設定）：ここに書いた値が、すべての人の画面で js/tune.js の初めの値の代わりに使われる。
   調整パネル（アドレスの最後に ?debug=1）の「📌 固定」で書き出す。手で書き換えなくてよい。空なら初めの値のまま */
const TNFIX={${ks.map(k=>`\n  ${k}:${JSON.stringify(hex(now_()[k]))}, // ${DEF[k][1]}`).join('')}${ks.length?'\n':''}};\n`;};
// PCの Chrome・Edge はゲームのフォルダへ直接書く。ほかはファイルで書き出す
async function pinWrite(){const t=fixText();
  if(window.showDirectoryPicker){try{const d=await showDirectoryPicker({id:'crawler',mode:'readwrite'});let js=null;
      try{await d.getFileHandle('tune.js');js=d;}catch(e){try{const q=await d.getDirectoryHandle('js');await q.getFileHandle('tune.js');js=q;}catch(e2){}}
      if(!js){toast('ゲームのフォルダではないようです。中に index.html のあるフォルダを選んでください');return;}
      const w=await(await js.getFileHandle('tune-fix.js',{create:true})).createWritable();await w.write(t);await w.close();toast('プロジェクトに書き込みました。公開すると、正式版に反映されます');return;}
    catch(e){if(e&&e.name==='AbortError')return;}}
  save('tune-fix.js',t,'text/javascript');toast('「tune-fix.js」を書き出しました。このファイルを Claude に送ると、プロジェクトに入れます');}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('コピーしました');}catch(e){ioBox(t);}}
/* ---------- 画面 ---------- */
const st=document.createElement('style');st.textContent=`
#tnBtn{position:fixed;right:0;top:45%;z-index:30;writing-mode:vertical-rl;padding:12px 7px;border-radius:10px 0 0 10px;background:#22343a;color:#d8f0ee;border:1px solid #5aa;border-right:0;font-size:13px;letter-spacing:.12em}
#tnP{position:fixed;right:8px;top:60px;bottom:8px;width:min(350px,calc(100vw - 16px));z-index:30;display:flex;flex-direction:column;background:#16201ff2;border:1px solid #4a7a78;border-radius:12px;color:#e4f0ec;font-size:12.5px;overflow:hidden}
#tnP.mini{bottom:auto;height:auto!important}#tnP.mini .tb,#tnP.mini .tf{display:none}
#tnP button{font-size:12px;padding:6px 8px;min-height:36px;background:#2a3b3a;color:#e4f0ec;border-color:#4a6a68}#tnP button.on{background:#7fd0c4;color:#10201e;border-color:#7fd0c4}#tnP button:disabled{opacity:.4}
#tnP .th{display:flex;align-items:center;gap:6px;padding:6px 8px;cursor:move;touch-action:none;background:#1f302f}#tnP .th b{flex:1;font-size:13.5px;white-space:nowrap}#tnP .th button{min-width:36px}
#tnP .tf{display:flex;flex-wrap:wrap;gap:5px;padding:7px 8px;border-bottom:1px solid #35504e}#tnP .tf>button{flex:1 1 40%;touch-action:none;-webkit-touch-callout:none}
#tnP .tb{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 0 14px}
#tnP input[type=search],#tnP textarea,#tnP select{font:inherit;font-size:13px;width:100%;background:#0f1817;color:#e4f0ec;border:1px solid #4a6a68;border-radius:8px;padding:7px 8px;user-select:text;-webkit-user-select:text}
#tnP details{border-bottom:1px solid #2c4341}#tnP summary{padding:11px 10px;font-weight:700;font-size:13px;cursor:pointer;list-style:none;display:flex;align-items:center}#tnP summary::-webkit-details-marker{display:none}#tnP summary::before{content:'▸';width:16px;color:#7fd0c4}#tnP details[open]>summary::before{content:'▾'}#tnP summary i{margin-left:auto;font-style:normal;font-weight:400;font-size:12px;color:#ffcf7a}
#tnP .r{display:grid;grid-template-columns:1fr auto auto auto;gap:2px 5px;align-items:center;padding:5px 8px 5px 10px}#tnP .r.ch{background:#ffcf7a14}#tnP .r.ch .nm{color:#ffcf7a}
#tnP .r .nm{line-height:1.3}#tnP .r input[type=range]{grid-column:1/5;width:100%;height:28px;margin:0;accent-color:#7fd0c4;touch-action:pan-y}
#tnP .r input[type=number]{width:74px;font:inherit;text-align:right;background:#0f1817;color:#e4f0ec;border:1px solid #4a6a68;border-radius:6px;padding:5px;user-select:text;-webkit-user-select:text}
#tnP .r input[type=color]{width:74px;height:32px;padding:0;border:1px solid #4a6a68;border-radius:6px;background:none}
#tnP .r .ib{padding:0;width:36px;font-size:14px}#tnP .r .pi{opacity:.4;filter:grayscale(1)}#tnP .r .pi.on{opacity:1;filter:none;background:#6a5020;border-color:#ffcf7a}
#tnP .sw{width:74px}#tnP .v{padding:8px 10px 12px;display:flex;flex-wrap:wrap;gap:5px;align-items:center}#tnP .v small{flex-basis:100%;color:#9fbab5;line-height:1.5;font-size:12px}#tnP .v input[type=range]{flex:1;min-width:110px;accent-color:#7fd0c4}
#tnBar{position:fixed;top:0;bottom:0;width:44px;margin-left:-22px;z-index:3;display:none;cursor:ew-resize;touch-action:none}#tnBar i{position:absolute;left:21px;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 5px #000}#tnBar b{position:absolute;top:42%;font-size:13px;background:#10201ecc;color:#fff;padding:3px 9px;border-radius:8px;white-space:nowrap}#tnBar b:first-child{right:28px}#tnBar b:last-child{left:28px}
@media(pointer:coarse){#tnP button{min-height:40px}#tnP .r .ib{width:40px}}
@media(max-width:700px){#tnP{top:auto;height:48vh}#tnP.mini{top:172px;width:auto}}`;document.head.appendChild(st);
const btn=document.createElement('button');btn.id='tnBtn';btn.textContent='調整パネル';document.body.appendChild(btn);
const el=document.createElement('div');el.id='tnP';document.body.appendChild(el);
el.innerHTML=`<div class="th"><b>🎛 調整パネル</b><button data-a="undo" aria-label="1つ前に戻す">↶</button><button data-a="mini" aria-label="たたむ・開く">▁</button><button data-a="close" aria-label="しまう">✕</button></div>
<div class="tf"><button data-a="hold">👁 押している間「前」</button><button data-a="split">◧ 左右で見比べ</button><button data-a="base">今を「前」に覚える</button><button data-a="all">↺ 全部を最初に戻す</button><div data-i="st" style="flex-basis:100%;color:#9fbab5;line-height:1.5"></div></div>
<div class="tb"><div class="v"><input type="search" placeholder="名前で探す（例：雷、影、色）" aria-label="名前で探す"><button data-f="ch">変えた物だけ</button><button data-f="pin">📌 固定する物だけ</button></div>
<details data-g="見る"><summary>📍 見る場所・時刻・天気</summary><div class="v"><small>見るための切り替えです。書き出しや固定には入りません。旅のセーブも変わりません。</small><button data-a="drive"></button><select data-i="pl" aria-label="場所へ飛ぶ"></select><span>時刻</span><input type="range" data-i="hr" min="0" max="23.9" step=".1" aria-label="時刻"><b data-i="hrv"></b><button data-w="0">天気：自動</button><button data-w="1">晴れ</button><button data-w="2">砂嵐</button><button data-a="stop"></button></div></details>
<div data-i="gs"></div>
<details data-g="保存"><summary>💾 保存・書き出し・読み込み</summary><div class="v"><small>正式版から変えた値を、まとめて保存したり受け渡したりできます。</small><button data-a="exp">⬇ ファイルに書き出す</button><button data-a="cpy">📋 コピー</button><button data-a="imp">⬆ ファイルを読み込む</button><button data-a="pst">貼り付けて読み込む</button><input type="file" accept=".json,application/json,text/plain" hidden><button data-a="sav">＋ 名前を付けてこの端末に保存</button><div data-i="io" style="flex-basis:100%"></div><div data-i="sets" style="flex-basis:100%;display:grid;gap:5px"></div></div></details>
<details data-g="固定"><summary>📌 正式版に固定する</summary><div class="v"><small>各項目の 📌 を押すと、下の一覧に入ります。ボタンを押すと、一覧の今の値をプロジェクトの設定に書き込みます（PCの Chrome・Edge では、中に index.html のあるゲームのフォルダを選びます）。公開するまで、正式版は変わりません。</small><div data-i="pins" style="flex-basis:100%;line-height:1.8"></div><button data-a="fix">プロジェクトに書き込む</button><button data-a="fixc">📋 中身をコピー</button></div></details></div>`;
const $=k=>el.querySelector(`[data-i="${k}"]`),A=k=>el.querySelector(`[data-a="${k}"]`),ROW={};
// 項目の行
for(const[n,L]of G){const d=document.createElement('details');d.dataset.g=n;d.innerHTML=`<summary>${n}<i></i></summary>`;
  for(const q of L){const[k,nm,a,b,s]=q,v=TN0[k],r=document.createElement('div');r.className='r';r.dataset.k=k;const ty=Array.isArray(v)?'c':typeof v==='boolean'?'b':'n';
    r.innerHTML=`<span class="nm">${nm}</span>${ty==='c'?`<input type="color" aria-label="${nm}">`:ty==='b'?`<button class="sw" aria-label="${nm}"></button>`:`<input type="number" min="${a}" max="${b}" step="any" inputmode="decimal" aria-label="${nm}の数字">`}<button class="ib" data-r aria-label="${nm}を最初に戻す">↺</button><button class="ib pi" data-p aria-label="${nm}を正式版に固定する">📌</button>${ty==='n'?`<input type="range" min="${a}" max="${b}" step="${s}" aria-label="${nm}">`:''}`;
    const I=r.querySelector('input[type=range]'),N=r.querySelector('input[type=number]'),C=r.querySelector('input[type=color]'),B=r.querySelector('.sw');let on=false;const beg=()=>{if(!on){on=true;snap();}},end=()=>on=false;
    if(I){I.addEventListener('input',()=>{beg();setV({[k]:+I.value});});I.addEventListener('change',end);N.addEventListener('change',()=>{if(N.value!==''&&isFinite(+N.value)){snap();N.blur();setV({[k]:clamp(+N.value,a,b)});}sync(k);});}
    if(C){C.addEventListener('input',()=>{beg();setV({[k]:C.value});});C.addEventListener('change',end);}
    if(B)B.onclick=()=>{snap();setV({[k]:!TN[k]});};
    r.querySelector('[data-r]').onclick=()=>reset([k]);
    r.querySelector('[data-p]').onclick=()=>{S.pin.has(k)?S.pin.delete(k):S.pin.add(k);SV('crawlerTunePin',[...S.pin]);sync(k);head();};
    ROW[k]={r,I,N,C,B};d.appendChild(r);}
  const f=document.createElement('div');f.className='v';f.innerHTML='<button>↺ この分類を最初に戻す</button>';f.firstChild.onclick=()=>{reset(L.map(q=>q[0]));toast(`「${n.replace(/^\S+\s/,'')}」を最初に戻しました`);};d.appendChild(f);$('gs').appendChild(d);}
function sync(k){const o=ROW[k];if(!o)return;const v=now_()[k];if(o.I){o.I.value=v;if(document.activeElement!==o.N)o.N.value=+(+v).toFixed(4);}if(o.C)o.C.value=hex(v);if(o.B){o.B.textContent=v?'オン':'オフ';o.B.classList.toggle('on',v);}
  const c=!same(v,TNB[k]);o.r.classList.toggle('ch',c);o.r.querySelector('[data-r]').disabled=!c;o.r.querySelector('[data-p]').classList.toggle('on',S.pin.has(k));}
function head(){const ch=changed();$('st').textContent=S.holdA?`「前」を見ています（${S.An}）`:`変えた値 ${ch.length}個・固定する値 ${S.pin.size}個・「前」＝${S.An}`;A('all').disabled=!ch.length;
  for(const d of $('gs').children){const L=G.find(q=>q[0]===d.dataset.g)[1],n=L.filter(q=>ch.includes(q[0])).length;d.querySelector('summary i').textContent=n?`${n}個変更`:'';}
  A('hold').classList.toggle('on',S.holdA);A('split').classList.toggle('on',S.split);A('undo').disabled=!S.hist.length;
  const P=Object.keys(DEF).filter(k=>S.pin.has(k));$('pins').innerHTML=P.length?P.map(k=>{const v=hex(now_()[k]);return`・${DEF[k][1]}：<b>${typeof v==='boolean'?(v?'オン':'オフ'):v}</b>${typeof v==='string'?` <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${v}"></span>`:''}`;}).join('<br>'):'（まだありません）';
  filt(ch);}
function filt(ch){const f=S.only,q=S.q.trim();for(const d of $('gs').children){let n=0;for(const r of d.querySelectorAll('.r')){const k=r.dataset.k,ok=(!q||DEF[k][1].includes(q)||d.dataset.g.includes(q))&&(f!=='ch'||ch.includes(k))&&(f!=='pin'||S.pin.has(k));r.style.display=ok?'':'none';if(ok)n++;}d.style.display=n?'':'none';d.open=q||f?n>0:S.open.includes(d.dataset.g);}
  el.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',S.only===b.dataset.f));}
el.querySelectorAll('details').forEach(d=>{d.open=S.open.includes(d.dataset.g);d.querySelector('summary').addEventListener('click',()=>setTimeout(()=>{if((S.q||S.only)&&d.parentNode===$('gs'))return;S.open=S.open.filter(g=>g!==d.dataset.g);if(d.open)S.open.push(d.dataset.g);SV('crawlerTuneOpen',S.open);},0));});
el.querySelector('input[type=search]').addEventListener('input',e=>{S.q=e.target.value;filt(changed());});
el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{S.only=S.only===b.dataset.f?'':b.dataset.f;filt(changed());});
// 名前を付けた保存
function sets(){const b=$('sets');b.innerHTML='';for(const n of Object.keys(S.sets)){const r=document.createElement('div');r.style.cssText='display:flex;gap:5px;align-items:center';r.innerHTML='<span style="flex:1;overflow-wrap:anywhere"></span><button>使う</button><button>「前」に</button><button>削除</button>';r.firstChild.textContent=n;const[u,a,x]=r.querySelectorAll('button');
    u.onclick=()=>take(JSON.stringify({values:S.sets[n]}),n);a.onclick=()=>{if(S.holdA)hold(false);S.A=Object.assign({},TNB);for(const k in S.sets[n])if(tnOk(k,S.sets[n][k]))S.A[k]=S.sets[n][k];S.An=`保存した「${n}」`;head();};x.onclick=()=>{if(x.dataset.s){delete S.sets[n];SV('crawlerTuneSets',S.sets);sets();}else{x.dataset.s=1;x.textContent='本当に削除';}};b.appendChild(r);}}
function ioBox(t,ok){$('io').innerHTML=`<textarea rows="6" aria-label="調整の中身" placeholder="書き出した中身を、ここに貼り付けてください"></textarea><div style="display:flex;gap:5px;margin-top:5px"><button>読み込む</button><button>閉じる</button></div>`;$('io').closest('details').open=true;const x=$('io').querySelector('textarea'),[y,n]=$('io').querySelectorAll('button');x.value=t||'';y.style.display=ok?'':'none';y.onclick=()=>{if(take(x.value))$('io').innerHTML='';};n.onclick=()=>$('io').innerHTML='';x.focus();if(t)x.select();}
function nameBox(){$('io').innerHTML='<input type="search" placeholder="保存する名前" maxlength="30" aria-label="保存する名前"><div style="display:flex;gap:5px;margin-top:5px"><button>保存</button><button>やめる</button></div>';const x=$('io').querySelector('input'),[y,n]=$('io').querySelectorAll('button');y.onclick=()=>{const s=x.value.trim();if(!s){toast('名前を入れてください');return;}S.sets[s]=vals(changed());SV('crawlerTuneSets',S.sets);$('io').innerHTML='';sets();toast(`「${s}」を保存しました`);};n.onclick=()=>$('io').innerHTML='';x.focus();}
const ACT={undo(){const h=S.hist.pop();if(h)setV(h);},mini(){S.fold=!S.fold;fold();},close(){if(S.split)split(false);el.style.display='none';btn.style.display='';},split(){split(!S.split);if(S.split&&!DRIVE.on)toast('風景の違いは運転中に見られます（「見る場所」から運転を始められます）');},
  base(){if(S.holdA)hold(false);S.A=Object.assign({},TN);S.An='さっき覚えた値';head();toast('今の見た目を「前」として覚えました');},all(){if(reset(Object.keys(DEF)))toast('全部を最初に戻しました（↶ で取り消せます）');},
  exp(){save('crawler_tune_'+new Date().toISOString().slice(0,10)+'.json',pack(),'application/json');},cpy(){copy(pack());},imp(){el.querySelector('input[type=file]').click();},pst(){ioBox('',true);},sav(){nameBox();},fix(){pinWrite();},fixc(){copy(fixText());},
  drive(){DRIVE.on?stopDrive():startDrive();view();},stop(){setTS(timeScale?0:tsLast||1);view();}};
el.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a&&ACT[a.dataset.a])ACT[a.dataset.a]();const w=e.target.closest('[data-w]');if(w){WX.mode=+w.dataset.w;still();wxLabel();view();}});
{const h=A('hold');h.addEventListener('pointerdown',e=>{e.preventDefault();try{h.setPointerCapture(e.pointerId);}catch(x){}hold(true);});for(const n of['pointerup','pointercancel','lostpointercapture','blur'])h.addEventListener(n,()=>hold(false));h.addEventListener('contextmenu',e=>e.preventDefault());h.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')hold(true);});h.addEventListener('keyup',()=>hold(false));}
el.querySelector('input[type=file]').addEventListener('change',async e=>{const f=e.target.files[0];if(f)take(await f.text());e.target.value='';});
// ゲームの操作（視点・キー・小窓の移動）に伝えない
for(const n of['pointerdown','pointerup','pointermove','wheel','keydown','keyup','touchstart'])el.addEventListener(n,e=>e.stopPropagation(),{passive:true});
// 時間を止めている間も、選んだ天気・場所・時刻の空にすぐ変える
const still=()=>{if(!timeScale)wxTick(30);};
// 見る場所
function view(){A('drive').textContent=DRIVE.on?'■ 運転をやめる':'▶ 運転を始める';const h=hour();if(document.activeElement!==$('hr'))$('hr').value=h;$('hrv').textContent=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0');A('stop').textContent=timeScale?'⏸ 時間を止める':'▶ 時間を進める';el.querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('on',WX.mode===+b.dataset.w));}
// 飛べる所か：当たりは「今いる所」でも変わるので、何もない中原にいることにして調べる
const free=(x,z,h)=>{const o=[VEH.x,VEH.z,VEH.y];VEH.x=CRT.cx+Math.cos(4.2)*14600;VEH.z=CRT.cz+Math.sin(4.2)*14600;VEH.y=groundH(VEH.x,VEH.z);try{return!hitRock(x,z,h)&&!steep(x,z);}finally{[VEH.x,VEH.z,VEH.y]=o;}};
const steep=(x,z)=>{const h=groundH(x,z);return[[60,12],[22,5]].some(([d,m])=>[[d,0],[-d,0],[0,d],[0,-d]].some(([a,b])=>Math.abs(groundH(x+a,z+b)-h)>m));};
{const s=$('pl'),C=MAP.draws||MAP.cities;s.innerHTML='<option value="">場所へ飛ぶ…</option>'+C.map((c,i)=>`<option value="${i}">${c.name}</option>`).join('')+[['山側の赤い空（外側の荒野）',19200,2.1],['中原の荒野',14600,4.2],['中心の近く（黒い空）',7000,3.4]].map(q=>`<option value="r" data-r="${q[1]}" data-n="${q[2]}">${q[0]}</option>`).join('');
  s.onchange=()=>{const o=s.selectedOptions[0],v=s.value;s.value='';if(!v)return;let p=null,c,face;
    if(v==='r'){c={x:CRT.cx,z:CRT.cz};for(let i=0;i<89&&!p;i++){const a=+o.dataset.n+i*.0706,X=c.x+Math.cos(a)*o.dataset.r,Z=c.z+Math.sin(a)*o.dataset.r;if(free(X,Z,0))p=[X,Z];}}
    else{c=C[+v];const t=Math.atan2(CRT.cz-c.z,CRT.cx-c.x);for(let i=0;i<72&&!p;i++){const a=t+(i%2?1:-1)*Math.ceil(i/2)*.0873;for(let d=c.r+420;d<c.r+900&&!p;d+=80){const X=c.x+Math.cos(a)*d,Z=c.z+Math.sin(a)*d;if(free(X,Z,a+Math.PI))p=[X,Z];}}}
    if(!p){toast('そこには車両を置ける場所が見つかりませんでした');return;}
    if(!DRIVE.on)startDrive();face=Math.atan2(c.z-p[1],c.x-p[0]);Object.assign(VEH,{x:p[0],z:p[1],h:face+(FRONT>0?Math.PI:0),v:0,pitch:0,roll:0,tip:null});VEH.y=groundH(VEH.x,VEH.z);hshOut();recenterTerrain();still();view();};
  $('hr').addEventListener('input',e=>{gameMin=Math.floor(gameMin/1440)*1440+(+e.target.value)*60;still();view();});$('hr').addEventListener('change',e=>e.target.blur());}
// 開け閉め・動かす
function fold(){el.classList.toggle('mini',S.fold);A('mini').textContent=S.fold?'▢':'▁';SV('crawlerTuneFold',S.fold);}
btn.onclick=()=>{el.style.display='';btn.style.display='none';view();};
{const h=el.querySelector('.th');let d=null;h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=el.getBoundingClientRect();d=[e.clientX-r.left,e.clientY-r.top];h.setPointerCapture(e.pointerId);});
  h.addEventListener('pointermove',e=>{if(!d)return;const t=clamp(e.clientY-d[1],4,innerHeight-200);Object.assign(el.style,{left:clamp(e.clientX-d[0],4,Math.max(4,innerWidth-el.offsetWidth-4))+'px',right:'auto',top:t+'px',bottom:'auto',height:S.fold?'':Math.min(innerHeight*.9,innerHeight-t-4)+'px'});});for(const n of['pointerup','pointercancel'])h.addEventListener(n,()=>d=null);
  addEventListener('resize',()=>{for(const p of['left','right','top','bottom','height'])el.style[p]='';});}
afterLoad(()=>{btn.style.display='none';fold();tnApply();Object.keys(DEF).forEach(sync);sets();head();view();setInterval(()=>{if(el.style.display!=='none'&&!document.hidden)view();},1000);});
}
