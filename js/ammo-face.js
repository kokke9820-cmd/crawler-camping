'use strict';
/* ==== 弾薬庫のある面を、なるべく敵に向けない（作者の指示 2026-12-31） ====
   自動で戦う車両が、向きと動き方を決めるときに使う。弾薬庫の場所ごとに「弾が入る面」（js/ammo.js の ammoIn と同じ分け方）の危なさを数え、まわりの敵から見えている広さと掛けて、いちばん安全な向きを選ぶ
   ・止まって撃つとき：安全な面を敵の方へ向ける。前の「いちばん硬い面を向ける」も、面の弱さとして一緒に数える
   ・下がるとき・場所を変えるとき：背を見せるより安全なら、前を敵に向けたまま後ろ向きに走る
   ・相手のまわりを回って撃つときも、前へ進むか後ろ向きに進むかを、同じように選ぶ。回るのをやめて止まる形（大きい車両だけ・足回りが壊れそうなときだけも）と、前を斜めに向けて出入りする形は、弾をよけられず勝率が4割前後に下がったので使わない（試した結果 2026-12-31）
   ・足回りが壊れて動けなくなった車両は向きを変えられないので、そのまま撃たれる
   ・殴る・ぶつかるときは何もしない（前から当たる）。大砲・迫撃砲・ミサイルを積まない車両と、弾薬庫が全部爆発した後も何もしない
   数字は仮。読む順番は js/arena-path.js と js/ammo.js の後 */
const AMF={on:1,k:3/* 弾薬庫のある面の危なさの重み（1＝装甲の弱さと同じ） */,far:220/* 数える敵の遠さ m */,back:[.97,1.12]/* 後ろ向きに走る方が、この割合より安全なら選ぶ。2つ目は、もう後ろ向きに走っているとき（細かく切り替えない） */,keep:.92/* 今の向きより、これだけ安全なら変える */};
// 面ごとの危なさ [F,L,R,B]。弾薬庫のことを考えなくてよい車両は null
function amfRisk(U){if(!U.am||!ammoBig(U))return null;const N=ammoNum(U);if(!N)return null;const o=ammoSet(U),D=U.dmg,r={F:0,L:0,R:0,B:0};let m=0;
  for(const k in o){if(!o[k]||D.am&&D.am[k])continue;const s=o[k]/N,q=AMMO.P[k].p*s*(k==='top'?.35:AMMO.hurt[k])*s,sd=k==='rear'?AMMO.tail:k==='top'?1:k==='mid'?Math.min(1,U.am.fl.length*2*AMMO.band/Math.max(1,U.H-U.FY)):.3;r.L+=q*sd;r.R+=q*sd;if(k==='rear'||k==='top')r.B+=q;}
  for(const z in r)m=Math.max(m,r[z]);if(!m)return null;const a={};let n=1e9;for(const z in r){a[z]=1/(cbArL(U,D,z)*2+Math.max(U.zones[z].hp*.15,U.zones[z].hp-(D.z[z]||0))+1);n=Math.min(n,a[z]);}
  for(const z in r)r[z]=Math.min(4,a[z]/n)*(1+AMF.k*r[z]/m);return r;}
// まわりの敵の向きと重さ。ねらっている相手と、こちらをねらう敵を重く見る
function amfFoe(U,T){const L=[];for(const q of arAll()){if(q.side===U.side&&q!==T||!arLive(q)||q.gone||q.K&&!q.K.atk&&!q.K.rage)continue;const d=arD(U,q);if(d>AMF.far||!q.guns&&q.car&&d>45)continue;L.push([Math.atan2(q.z-U.z,q.x-U.x),(q===T?1.5:1)*(q.T===U?2:1)/(1+d/90)]);}return L;}
// その向き h のとき、敵から見える面の危なさ
function amfCost(U,h){const S=U.amf,r=S.r;let c=0;for(const[a,w]of S.L){const t=cbWrap(a-h),x=Math.cos(t)*U.front*U.hw,z=Math.sin(t)*U.hl;c+=w*((x>0?x*r.F:-x*r.B)+(z>0?z*r.R:-z*r.L));}return c;}
function amfHead(U,T){const S=U.amf,t=Math.atan2((T.z-U.z)*U.front,(T.x-U.x)*U.front),lim=acLim(U)>.3?.7:9;let b=S.h,m=b!=null&&Math.abs(cbWrap(b-t))<lim?amfCost(U,b)*AMF.keep:1e9;for(let i=0;i<24;i++){const h=cbWrap(t+i*Math.PI/12);if(Math.abs(cbWrap(h-t))>lim)continue;const c=amfCost(U,h);if(c<m){m=c;b=h;}}return S.h=b;}
{const _m=aiMove;aiMove=function(U,T,mel,dt){const M=_m.apply(this,arguments);U.abk=false;if(!AMF.on||AMF.only&&AMF.only!==U.side||!M||!T||U.gone||M.nr||M.ram)return M;
  const S=U.amf||(U.amf={t:0,h:null});if((S.t-=dt)<=0){S.t=.3;S.r=amfRisk(U);S.L=S.r?amfFoe(U,T):[];}if(!S.r||!S.L.length)return M;
  const v=Math.hypot(M.mx,M.mz);if(v<.05){if(M.face!=null&&!(U.cv&&U.cv.H!==U.cv.F&&!U.cv.hill&&!U.cv.lim))M.face=amfHead(U,T);return M;}
  const h=Math.atan2(M.mz*U.front,M.mx*U.front);if(!(U.pgo&&U.pgo.fast))U.abk=amfCost(U,cbWrap(h+Math.PI))<amfCost(U,h)*AMF.back[U.rv?1:0];return M;};}
