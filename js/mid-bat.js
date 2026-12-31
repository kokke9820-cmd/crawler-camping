'use strict';
/* ==== 見本の車両の、中心近くの蓄電池（作者の指示 2026-12-31「全ての車両に2x1電池を車両の中心らへんにおいて。幅が偶数なら横、奇数なら縦置きで」） ====
   ・見本を組み立てるたびに、2×1の蓄電池を1つ足す。相手・街の見回り・戦闘試験・レースの車両も、見本から作るので同じ
   ・車台の幅が偶数なら横向き（左右の真ん中の2マス）、奇数なら縦向き（真ん中の1列）。エンジンや履帯があって置けなければ、いちばん近い空いた所
   ・2マス続きの空きがない小さな車両と、二輪（電池が後輪に食い込むため）には足さない。車庫に保存した車両は変えない
   見本を足す全部のファイルより後に読む */
function midBat(){if(CFG.tb||CFG.bldg)return null;engineMigrate();buildTrack();if(cyFrame()&&((CFG.tires||{}).P||[]).length<3)return null;const r=W%2?0:1,C=[];
  for(let i=0;i<L;i++)for(let j=0;j<W;j++){const e={t:'batt2',i,j,r},[a,b]=engFp(e);if(engWhy(e))continue;C.push([Math.hypot(i+a/2-L/2,(j+b/2-W/2)*1.5)+(i+a/2>L/2?.001:0),e]);}
  if(!C.length)return null;C.sort((p,q)=>p[0]-q[0]);CFG.engines.push(C[0][1]);return C[0][1];}
for(const k in SAMPLEV){const S=SAMPLEV[k],f=S.f;S.f=function(){const r=f.apply(this,arguments);if(!(typeof CRK!=='undefined'&&CRK[k]))try{rebuildOcc();midBat();}catch(e){console.warn('電池を置けません：'+k,e);}return r;};}
