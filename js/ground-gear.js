'use strict';
/* ==== 足回りをいつも地面に着ける（作者の指示 2026-12-31「足回りの高さや走行を移動したあとに宙に浮いているのを修整して地面に接地させる」） ====
   履帯・タイヤ・脚を1本ずつ上下に動かす・傾ける・大きさを変える（fx）と、足回りだけが宙に浮いたり、地面にめり込んだりしていた。
   いまは、足回りのいちばん低い所（GND.lo）を測り、その分だけ車両の全体を下げる・上げる。上げた足回りは車体に近づき、車体が下がって地面に着く。
   ・何本かだけ上げたときは、残りの足回りが地面に着き、上げた物だけが持ち上がる
   ・車台の底が地面に着いたら、それより下げない
   ・上下・傾き・大きさを変えていない車両は GND.lo が 0 で、今までと同じ
   GND.lo は車両を組み立てるとき（buildVehicle0 が床の高さを決める所）に1回だけ測る。続けて動かしている間は、指で動かした物だけが動き、離すと地面に着く。
   使う所：effClear・床の高さ FY（車体の側）、fpTrackM と drawTires・drawLegs の split（足回りの側。js/vehicle.js） */
const GND={lo:0,raw:0,fn:0};
const gndMv=T=>!!T&&!!((T.o&&T.o[1])||(T.r&&(T.r[1]||T.r[2]))||(T.s&&T.s!==1));
function gndAny(){if(bldOn())return false;if(legMode())return((CFG.legs||{}).P||[]).some(p=>p&&gndMv(p.fx));
  if(tireMode())return((CFG.tires||{}).P||[]).some(p=>p&&gndMv(p.fx))||['ywhf','ywhr'].some(k=>CFG.endT&&gndMv(CFG.endT[k]));
  return customTracks()&&CFG.tracks.some(T=>T&&!T.hid&&gndMv(T.fx));}
const gndOff=()=>GND.raw||!GND.lo||!gndAny()?0:GND.lo;
// 足回り1本の動かし方から、車両が下がった分を引く
function gndFx(T){const g=gndOff();if(!g)return T||null;const o=(T&&T.o||[0,0,0]).slice();o[1]=Math.abs(o[1]-g)<1e-6?0:o[1]-g;return Object.assign({},T,{o});}
// 点 p を行列で動かしたあとの高さ
const gndY=(M,x,y,z)=>M?M[1]*x+M[5]*y+M[9]*z+M[13]:y;
let gndFeet=()=>0;// 傾けた・大きさを変えた脚の足のいちばん低い点を測る（中身は js/gear-pick.js）
// 上下・傾き・大きさを外した姿で f を動かす（つま先の部分だけを下へ向けた脚などは、もとの足の低さを地面の高さと見る）
function gndPlain(f){const A=((CFG.legs||{}).P||[]).filter(p=>p&&p.fx).map(p=>[p,p.fx]);for(const [p] of A)delete p.fx;try{return f();}finally{for(const [p,x] of A)p.fx=x;}}
function gndFit(){GND.lo=0;GND.raw=0;if(!gndAny())return;let lo=1e9;
  if(legMode()){const P=legGeom().pts.map(q=>(q.p||{}).fx);if(P.some(T=>T&&gndMv({r:T.r,s:T.s})))lo=gndFeet()-gndPlain(gndFeet);else for(const T of P)lo=Math.min(lo,T&&T.o&&T.o[1]||0);}
  else if(tireMode()){for(const q of tirePts()){const c=[q.x,q.R,q.zc],A=fpM((q.p||{}).fx,c),B=typeof cyFxT==='function'&&q.mnt&&cyCan()?fpM(cyFxT(cyWs(q)),c):null,M=A&&B?M4.mul(A,B):A||B;
      lo=Math.min(lo,M?gndY(M,...c)-Math.hypot(M[1],M[5])*q.R-Math.abs(M[9])*q.w/2:0);}}
  else for(const R of TK.rows){if(R.T&&R.T.hid)continue;const M=R.T&&R.units.length?fpM(R.T.fx,gndPiv(R)):null;if(!M){lo=Math.min(lo,0);continue;}const h=(R.tw||CFG.tw)/2;
      for(const U of R.units){let y0=1e9;for(let i=0;i<U.M;i++)y0=Math.min(y0,U.UY[i]);for(let i=0;i<U.M;i++)for(const s of[-h,h])lo=Math.min(lo,gndY(M,U.UX[i],U.UY[i]-y0,R.zc+s));}}
  if(lo>1e8||Math.abs(lo)<.002)return;GND.lo=lo>0?Math.min(lo,Math.max(0,clrRaw())):lo;}
