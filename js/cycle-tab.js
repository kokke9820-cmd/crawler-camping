'use strict';
/* ==== 「🏍 二輪」の分類（作者の指示 2026-12-22「二輪関係はカテゴリを変えてパーツはパーツ自体の見た目に変えて。」） ====
   二輪・トライクの物は、全部ここに集める：土台（車台・車輪・席・エンジン）／まるごと／部品を替える／小物。前は「前後」「足回り」「エンジン」に分かれていた。
   ボタンの絵は、部品の形そのもの。見本の二輪（L2・W1）を裏で1度だけ組み立て、区切りごとに描く（cyStdParts。ybFill の順番待ちで1枚ずつ）
   起動の組み立てで使うので start.js より前に読む */
PGROUPS.ext.splice(PGROUPS.ext.findIndex(g=>g[0]==='⭐ 型'),0,['🏍 二輪',['二輪の部品','二輪まるごと','二輪の小物','二輪の土台']]);
TABS.ext.push('二輪の部品','二輪まるごと','二輪の小物','二輪の土台');
Object.assign(TABL,{'二輪の部品':'部品を替える','二輪まるごと':'まるごと','二輪の小物':'小物','二輪の土台':'土台・車輪・席'});
for(const k of['saddle','saddle2','pillion'])ITEMS[k].tab='二輪の土台';
const cyNote=t=>`<div style="padding:6px 8px;font-size:13px;line-height:1.5;max-width:320px">${t}</div>`,cyNeed=()=>SEP('部品を選ぶには、土台がそろっていること')+cyBtn('data-cygo="1"',false,ybImg('g_frame','std'),'土台・車輪・席へ','車台・前フォーク・腕・席を付ける')+cyNote('骨組みの車台・前フォーク・後ろの腕・またがる席をそろえると、部品を1つずつ選べます。');
const cyEngK=()=>Object.keys(ENGINES).filter(k=>ENGINES[k].kind==='cy'),cyEngOn=()=>engList().find(e=>ENGINES[e.t]&&ENGINES[e.t].kind==='cy');
EXTTABS['二輪の部品']=()=>cyCan()?SEP('どの部品を替えるか')+Object.entries(CYSL).map(([a,n])=>cyBtn(`data-cysel="${a}"`,CYSEL===a,cyNowImg(a),n,cyNow(a))).join('')+cySlotBtns(CYSEL):cyNeed();
EXTTABS['二輪まるごと']=()=>cyCan()?cySetBtns():cyNeed();
EXTTABS['二輪の小物']=()=>cyAcBtns();
EXTTABS['二輪の土台']=()=>{const T=tireMode()&&tireCfg().P||[],has=m=>T.some(p=>p.m===m),k=cyKind(),e=cyEngOn();
  return SEP('車台と車輪')+cyBtn('data-cyf="1"',CFG.frm===1,ybImg('g_frame','std'),'骨組みの車台',CFG.frm===1?'付いている':'細いパイプ')+cyBtn('data-cym="fork"',has('fork'),ybImg('g_fork','std'),'前フォーク',has('fork')?'外す':'前の真ん中に1輪')+cyBtn('data-cym="arm"',has('arm'),ybImg('g_arm','std'),'後ろの腕',has('arm')?'外す':'後ろの真ん中に1輪')
    +(k?cyNote(`いまは <b style="color:var(--ac)">${k==='two'?'二輪':'トライク'}</b>`):cyNote('トライクの2輪の側は「足回り」の「置く・動かす」でタイヤを置きます。'))
    +SEP('またがる席（選んで車台に置く）')+['saddle','pillion'].map(k=>itemBtn(k,ITEMS[k])).join('')
    +SEP('エンジン（押すと、前の席の下に載る・載せ替わる）')+cyEngK().map(k=>cyBtn(`data-cyen="${k}"`,!!e&&e.t===k,ybImg('g_eng',k),ENGINES[k].name,(ENGINES[k].hp?ENGINES[k].hp+'馬力':'')+(ENGINES[k].price?'・'+ENGINES[k].price.toLocaleString()+'Cr':''))).join('')+(e?cyBtn('data-cyen=""',false,YBSV('<path d="M12 6L34 28M34 6L12 28"/>'),'外す','エンジンを降ろす'):'');};
// エンジンを、前の席の下（なければ空いている所）に載せる
function cyEngPut(k){const e=cyEngOn();if(!k){CFG.engines=engList().filter(q=>q!==e);return'エンジンを降ろしました';}
  if(e){CFG.engines=engList().map(q=>q===e?Object.assign({},q,{t:k}):q);return ENGINES[k].name+'に載せ替えました';}
  const o=items.find(cyFrontSad),C=[];for(let i=0;i<L;i++)for(let j=0;j<W;j++)C.push([Math.abs(i-(o?o.i:FRONT>0?L-2:1))+Math.abs(j-Math.floor((W-1)/2))*1.1,i,j]);C.sort((a,b)=>a[0]-b[0]);
  for(const [,i,j] of C){const n={t:k,i,j,r:0};if(!engWhy(n,null)){CFG.engines=[...engList(),n];return ENGINES[k].name+'を載せました';}}return'エンジンを載せる場所が空いていません';}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);document.querySelectorAll('[data-cygo]').forEach(b=>b.onclick=()=>switchTab('二輪の土台'));document.querySelectorAll('[data-cyen]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const m=cyEngPut(b.dataset.cyen);changed(true);buildPalette();toast(m);});};}
// いま付いている部品の絵（付いていなければ場所の図）
function cyNowImg(a){const v=cySrc(a),nb=CYLESS[a]&&CYLESS[a].includes(v);if(v==='none'||nb||v==='std'&&a==='box')return ybMapIc(a);if(CYBD[v]||CYNP[v]&&v!=='std')return ybImg(a,v);
  if(/^wh/.test(a))return`<img src="${cyIcon('cywh',v==='std'?'':v)}">`;const o={tank:'cytk',seat:'cyst',exh:'cyex'}[a];if(o)return`<img src="${cyIcon(o,cyOpt(o))}">`;
  if(a==='face')return ybImg(a,'std.'+(CYFR[CFG.cyfr]?CFG.cyfr:''));if(a==='eng'){const e=cyEngOn();return ybImg(a,'std.'+(e?e.t:'cy1'));}return ybImg(a,'std');}

const cyStdImg=a=>{const e=cyEngOn();return ybImg(a,a==='eng'?'std.'+(e?e.t:'cy1'):'std');};

/* ---- 部品の絵 ---- */
// 見本の二輪に mod を足した物を裏で組み立てて、区切りごとの部品を返す。今の車両は変えない
function cyStdParts(mod){const g=[L,W,FY,FRONT,HMASK,items,Object.assign({},CFG),CYM.rest,CYM.chk,CYM.hit];
  try{L=2;W=1;FRONT=1;HMASK=new Uint8Array(2).fill(1);items=[{id:-1,t:'saddle',i:1,j:0,r:1,lv:0}];for(const k in CFG)if(/^cy/.test(k)||k==='endT')delete CFG[k];
    Object.assign(CFG,{frm:1,legs:null,col:'#8f4a34',tires:{on:true,t:'military',P:[{i:2,j:0,d:.82,w:.17,m:'fork'},{i:-1,j:0,d:.78,w:.22,m:'arm'}]},engines:[{t:'cy1',i:1,j:0,r:0}]},mod||{});FY=cyIcFY();CYM.rest=null;CYM.chk=true;CYM.hit=new Map();
    let S;withCol(CFG.col,()=>{S=cyRest().S;});return S;
  }finally{[L,W,FY,FRONT,HMASK,items]=g;for(const k in CFG)if(!(k in g[6]))delete CFG[k];Object.assign(CFG,g[6]);CYM.rest=g[7];CYM.chk=true;CYM.hit=g[9];CYK=null;}}
const cyIcFY=()=>effClear()+.35;
const cyIcT=v=>[-v[2],v[1],v[0]];
function cyTabIcon(a,k){const key=ybIc(a,k);let P=[];try{const [s,op]=k.split('.'),mod={};
    if(a==='face'&&op)mod.cyfr=op;if(a==='eng'&&op||a==='g_eng')mod.engines=[{t:op||k,i:1,j:0,r:0}];if(a==='ac')mod.cyac=[k];if(a==='frame'&&s!=='std')mod.cybd=s;
    const S=cyStdParts(mod),A=a==='g_frame'?['frame']:a==='g_fork'?['fork','ffen','whf','bar']:a==='g_arm'?['arm','whr']:a==='g_eng'?['eng']:a==='all'?Object.keys(S).filter(x=>x!=='_ac'):a==='ac'?({gaiter:['fork'],hguard:['bar'],lguard:['face'],skid:['_ac'],fog:['fork'],troll:['fork']}[k]||[]):[a];
    if(a==='ac'&&(k==='fog'||k==='troll')){/* 前の脚に付く小物は、付ける前と比べて、増えた物だけを描く */const id=p=>p.faces.length+p.faces[0].v[0].map(v=>v.toFixed(3)).join(),B=new Set(cyStdParts({}).fork.map(id));S.fork=S.fork.filter(p=>!B.has(id(p)));}
    for(const x of A){if(/^wh/.test(x)){const q=(S[x]||[])[0];if(q)for(const p of cyHubS(cySymm(tireParts('military',.41,.18)),.09))P.push(cyCopy([p],M4.tr(...q.wq))[0]);if(q)P.push(...cyCopy(cyDiscs([],.41,.09)||[],M4.tr(...q.wq)));}else P.push(...(S[x]||[]));}
    THUMB[key]=P.length?thumbFromParts(P.map(p=>{const q=ybTurn(p,cyIcT);if(p.sm)for(const f of q.faces)f.ns=1;/* なめらかな面は、面ごとの線を引かない */return q;}),0,0,0):'data:,';}catch(e){console.error(e);THUMB[key]='data:,';}}
{const _i=cyIllIcon;cyIllIcon=function(a,k){return/^(g_|ac$|frame$)/.test(a)||/^std/.test(k)?cyTabIcon(a,k):_i.apply(this,arguments);};}
