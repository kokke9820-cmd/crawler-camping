'use strict';
/* 調整できる値（作者の指示 2026-12-20「見た目とインタラクションの効果に影響するすべての主要パラメータを、リアルタイムに」）
   ・TN＝今の値。ゲームは、いつもここから読む。js/tune-fix.js の固定した値があれば、それで置き換えて始まる
   ・正式版でも読むのはこの値だけ。調整パネル（js/debug.js）は、アドレスに ?debug=1 があるときだけ読み込む
   ・色は [赤,緑,青]（0〜255）か '#rrggbb'。新しい値を足すときは、ここと js/debug.js の表の両方に書く */
const TN={
  // 光と影
  sunK:1,sunC:[255,255,255],ambK:1,ambC:[255,255,255],sunAz:0,sunEl:0,shOn:true,shK:1,shS:1,aoK:.82,
  // 風景の色の仕上げ
  grB:1,grS:1,grC:1,
  // 霞
  airD:9500,airP:.95,airY:.28,hazC:[220,190,150],hazK:0,
  // 空
  skyT:[34,98,186],skyH:[142,188,226],skyF:[222,219,210],nitT:[8,18,42],nitH:[30,50,84],redT:[104,20,22],redH:[208,80,52],redK:.9,drkT:[5,5,7],drkH:[38,33,32],cldK:1,
  // 砂嵐と灰
  sndC:[200,150,98],sndA:1,sndN:170,sndV:1.1,ashN:380,
  // 中心の嵐と雷
  stgB:1,stgV:1,stgG:1,bltOn:true,bltB:1,bltT:1,
  // 地面と岩
  gndC:[255,255,255],gndM:1,gndN:1,gndR:1,gndP:1,gndK:1,gndS:1,gndL:1,gndT:1,roadK:1,trlK:1,walK:1,rk0:[127.5,84.15,58.65],rk1:[204,147.9,102],rk2:[229.5,188.7,140.25],debOn:true,
  // 映画の風景（js/cine.js）
  cnOn:true,cnSand:1,cnGlt:1,cnRun:1,cnWind:1,cnDust:1,cnShft:1,cnGlow:1,cnBlm:1,cnSat:.76,cnCon:.3,cnVig:.3,cnGrn:.4,cnVeh:1,
  // ペン画
  penOn:true,penL:.85,penW:1,penD:1,penC:[43.35,29.325,25.5],penH:.5,penG:.62,penB:.17,penP:.13,penS:1.16,penV:.78,penT:.45,penY:.07,penJ:2.6,vpL:.9,vpD:.5,vpB:1.3,vpH:.7,
  // 車両の見た目
  vehB:1,vehF:.1,grmK:1,grmC:[63.75,53.55,40.8],winC:[255,198.9,119.85],glwK:1,
  // カメラ
  wrnOn:true,wrnT:6.5,sgnOn:true,
  camZ:1,camD:1,camH:0,camP1:.26,camUp:1.2,camS:8,camR:1,camW:1,
  // 走り
  cyL:1,cyG:1,drvW:.5,drvV:1,drvA:1,drvB:1,drvK:2.2,drvT:1,drvE:1,drvC:1,drvS:1,drvH:1,dstK:1,dstR:1,dstA:.35,
  // 画面
  scB:1,scC:1,scS:1,scH:0,uiC:[240,162,74],uiB:[24,22,20],uiA:.86,uiX:[241,230,212],uiP:1,uiT:2.4,
  // 音（js/sound.js）
  auEp:1,auTr:1,auWn:1,auSa:1,auTh:1,auSh:1,auDr:1,
  // 重さ
  qTop:2,autoQ:true,hsD:1};
const TNDEBUG=/[?&]debug=1(&|$)/.test(location.search);
const TN0=Object.assign({},TN); // 初めの値
const tnRGB=v=>typeof v==='string'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):v;
const tnC=k=>tnRGB(TN[k]);
// 値の形が正しいときだけ受け取る（古い・壊れた書き出しを読んでも、ゲームが壊れないように）
function tnOk(k,v){if(!Object.prototype.hasOwnProperty.call(TN0,k))return false;const d=TN0[k];if(Array.isArray(d))return typeof v==='string'?/^#[0-9a-f]{6}$/i.test(v):Array.isArray(v)&&v.length===3&&v.every(q=>typeof q==='number'&&q>=0&&q<=255);return typeof v===typeof d&&(typeof v!=='number'||isFinite(v));}
for(const k in TNFIX)if(tnOk(k,TNFIX[k]))TN[k]=TNFIX[k];
const TNB=Object.assign({},TN); // 正式版の値（初めの値＋固定した値）
/* ---- 描く手順へ渡す：値が変わったときだけ送る（毎コマの手間は増えない） ---- */
const TNP=[]; // 登録した描く手順
function tnArr(){const T=TN,c=k=>tnC(k).map(v=>v/255);return{
  tn:new Float32Array([T.aoK,T.grS,T.grC,T.grB, T.gndR,T.gndP,T.gndK,T.gndS, T.gndL,T.gndT,T.gndN,T.gndM, ...c('gndC'),T.walK, ...c('rk0'),T.roadK, ...c('rk1'),T.trlK, ...c('rk2'),0, T.shS,T.vehB,T.vehF,1, ...c('winC'),T.grmK, ...c('grmC'),0]),
  pn:new Float32Array([T.penL,T.penW,T.penD,T.penH, T.penG,T.penB,T.penP,T.penS, T.penV,T.penT,T.penY,T.penJ, ...c('penC'),0])};}
function tnReg(p,u){const a=u['uTn[0]']||u.uTn,b=u['uPn[0]']||u.uPn;if(!a&&!b)return;const o={p,a,b};TNP.push(o);tnSend(o,tnArr());}
function tnSend(o,A){gl.useProgram(o.p);if(o.a)gl.uniform4fv(o.a,A.tn);if(o.b)gl.uniform4fv(o.b,A.pn);}
function tnPush(){if(typeof gl==='undefined'||!gl)return;const A=tnArr();for(const o of TNP)tnSend(o,A);}
// 画面全体の色・小窓・十字キー。初めの値のままなら何も付けない
const tnFilter=()=>TN.scB===1&&TN.scC===1&&TN.scS===1&&TN.scH===0?'':`brightness(${TN.scB}) contrast(${TN.scC}) saturate(${TN.scS}) hue-rotate(${TN.scH}deg)`;
function tnCss(){const f=tnFilter();for(const id of['bg','gl','cv']){const e=document.getElementById(id);if(e&&e.style.filter!==f)e.style.filter=f;}
  const r=document.documentElement.style,set=(n,ks,v)=>{if(ks.every(k=>TN[k]===TN0[k]))r.removeProperty(n);else r.setProperty(n,v);},h=k=>tnC(k).map(v=>Math.round(v)).join();
  set('--ac',['uiC'],`rgb(${h('uiC')})`);set('--bg',['uiB','uiA'],`rgba(${h('uiB')},${TN.uiA})`);set('--tx',['uiX'],`rgb(${h('uiX')})`);
  const d=document.getElementById('dpad');if(d)d.style.transform=TN.uiP===1?'':`scale(${TN.uiP})`,d.style.transformOrigin='0 100%';}
// 値を変えたあとに呼ぶ。ks＝変えた値の名前
function tnApply(ks){tnPush();tnCss();const H=k=>!ks||ks.includes(k);
  try{if(DRIVE.on&&['camD','camH','camP1'].some(H))setDriveCam();if(H('qTop')||H('autoQ'))LAND.q=TN.qTop;}catch(e){}}
if(Object.keys(TNFIX).length){if(window.GAMELOAD)GAMELOAD.after.push(()=>tnApply());else addEventListener('DOMContentLoaded',()=>tnApply());}
