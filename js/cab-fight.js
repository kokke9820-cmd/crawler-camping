'use strict';
/* ==== 正面の砲を撃てるようにし、装甲の正面に守りを付ける。表と説明は js/cab-work.js ==== */
// 戦い：cbAnalyze が呼ぶ。arm＝守りを面に足す、gun＝砲を部品と武装の一覧に足す
CABW.arm=(add,fr)=>{for(const f of cwFronts())if(f.m)add(f.D[0]?(f.D[0]*fr>0?'F':'B'):cbSide(f.D[2],fr),f.m);};
CABW.gun=(mk,W,fr)=>{const g=(key,nm,k,P,D)=>W.push(Object.assign(mk(key,nm,'weap',P,40,{zone:D[0]?(D[0]*fr>0?'F':'B'):cbSide(D[2],fr)}),{st:WSTAT[k],sk:1,base:D,rotId:null,reach:.6,arc:CWARC,surf:1}));
  for(const f of cwFronts()){const G=CWGUN[f.k];if(G)g('cf'+f.o.id,G[0],G[1],f.P,f.D);}
  (Array.isArray(CFG.bk)?CFG.bk:[]).forEach((B,i)=>{const G=cwBg(B);if(!G)return;const n=norm(B.n);g('bg'+(B.id!=null?B.id:'k'+(300000+i)),G[0],G[1],bgGunW(B,[.5,G[2][1]/2.4,1.02]),[Math.round(n[0]),0,Math.round(n[2])]);});};
