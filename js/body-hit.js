'use strict';
/* ==== 体どうしの当たり ==== 作者の指示 2026-12-30「生き物同士車両同士がお互いの身体に干渉するようにする」
   ・動く物を、向きの付いた箱（BH の l＝前後の半分・w＝左右の半分・上下の範囲）で表し、めり込んだ分だけ押し離す。軽い方が多く下がる
   ・効く所：荒野（生き物・街の見回りと護衛の二脚車両・物語の戦いの相手・自分の車両）、戦闘試験、マップ観光の中心の生き物、競争の車両どうし
   ・巨大な物は、着いている足と、高い所の胴で当たる。小さい物は腹の下をくぐれる。オオムカデは、地面に出ている胴の輪で当たる
   ・当てない組：つかんでいる・包んでいる・車両に張り付いている・砂にもぐっている物どうし。食べている相手は、口が届くように箱を小さくする
   ・体当たりの傷みは js/ram.js が先に決める。ここは押し離すだけで、傷みは付けない
   生き物の動き（huStep・cbStep）を包むファイルの後、js/tour.js より前に読む */
let cvCars=()=>[]; // 隊の車両（js/convoy.js が入れる）
const BHK={c:1.3/* 生き物どうし：胴の箱より広げ、脚の付け根までを体とみなす */,v:1.1/* 車両と生き物 */,eat:.6,leg:.5/* 脚の車両：胴から足先までの、この割合までを体とみなす */};
const BHS=[0,0,0],BHB=[],BHR=[];BHR.ns=1;
// 1つの物を箱にする。k＝種類（c 生き物・a 車両・v 自分の車両・g 見回りの二脚・f 巨大な物の足と胴・m ムカデ）
function bhBox(O,k,x,z,h,l,w,y0,y1,m){return{O,k,x,z,c:Math.cos(h),s:Math.sin(h),l,w,y0,y1,m,r:Math.hypot(l,w),mv:0};}
function bhAdd(L,O){const K=O.K;if(O.gone||!K||K.deep||K.shed)return;
 if(K.mk){if(O.G)for(const q of O.G)if(q.dep>-16&&q.dep<12&&q.up<12){const r=MKD[O.an].W*1.05*Math.min(1,q.k),b=bhBox(O,'m',q.x,q.z,Math.atan2(-q.S[0],q.S[2]),q===O.G[0]?15:MKD[O.an].p*.6,r,-1e9,1e9,1e9);b.sd=q!==O.G[0];/* 頭のほかは、横へだけ押す（前後へ押すと、輪と輪の間で行き来して抜けられない） */L.push(b);}return;}
 if(O.dg>.3||O.md==='dig')return;const m=rmWt(O);
 if(K.gi){const sc=K.sc||1;if(O.ft&&!O.dead)for(const f of O.ft)if(f.u>=1)L.push(bhBox(O,'f',f.p[0],f.p[2],0,1.3*sc,1.3*sc,-1e9,f.p[1]+K.cl*.8,1e9));
  L.push(bhBox(O,'c',O.x,O.z,O.h,O.hl*1.25,O.hw*1.25,O.dead?-1e9:O.y+K.cl*.8,O.y+O.H,m));return;}
 const cu=K.bug&&O.ps?O.ps.cu:0,r=cu>0?DGS[O.an][3]*K.u*O.sz*.95:0;/* 丸まると、短く太くなる */
 L.push(bhBox(O,'c',O.x,O.z,O.h,O.hl+(r-O.hl)*cu,O.hw+(r-O.hw)*cu,O.y-1,O.y+O.H,O.ps&&O.ps.la>.3?1e9:m));/* 車両に張り付いている間は動かさず、相手の方をどかす */}
function bhCar(L,U,k){const v=U.vh,a=v?Math.max(0,v[0]-U.hl)*BHK.leg:0,b=v?Math.max(0,v[1]-U.hw)*BHK.leg:0,B=bhBox(U,k||'a',U.x,U.z,U.h,U.hl,U.hw,U.y-1,U.y+(U.H||3),U.wt||20);B.el=a;B.ew=b;B.live=arLive(U);B.rm=U.rams&&U.rams.length&&B.live?rmLive(U,U.dmg).length:0;L.push(B);}
// 2つの箱のめり込み。BHS＝[深さ, a から b への向き x, z]。離れていれば false
function bhSat(a,b,al,aw,bl,bw){const dx=b.x-a.x,dz=b.z-a.z,cc=Math.abs(a.c*b.c+a.s*b.s),cs=Math.abs(a.c*b.s-a.s*b.c);let d=1e9,nx=0,nz=0;
 for(let i=0;i<4;i++){const q=i<2?a:b,x=i%2?-q.s:q.c,z=i%2?q.c:q.s,p=dx*x+dz*z,R=i===0?al+bl*cc+bw*cs:i===1?aw+bl*cs+bw*cc:i===2?bl+al*cc+aw*cs:bw+al*cs+aw*cc,e=R-Math.abs(p);if(e<=0)return false;if(e<d&&!(i===0&&a.sd||i===2&&b.sd||i>1&&a.sd||i<2&&b.sd)){const g=p<0?-1:1;d=e;nx=x*g;nz=z*g;}}
 BHS[0]=d;BHS[1]=nx;BHS[2]=nz;return true;}
// 当てない組・箱の大きさの倍率（0＝当てない）
function bhRate(a,b){const A=a.O,B=b.O,ca=a.k==='c'||a.k==='f'||a.k==='m',cb=b.k==='c'||b.k==='f'||b.k==='m';
 if(A===B)return 0;const H=MKG.hold;if(H){if(a.k==='m'&&(H.T||VEH)===B||b.k==='m'&&(H.T||VEH)===A)return 0;}if(A.mkF||B.mkF)return 0;
 if(ca&&cb){if(A.hd===B||B.hd===A||A.pa&&A.pa.T===B||B.pa&&B.pa.T===A)return 0;
  if(A.tg===B&&(A.md==='prey'||A.md==='sc'))return B.dead?BHK.eat:1;if(B.tg===A&&(B.md==='prey'||B.md==='sc'))return A.dead?BHK.eat:1;
  if(A.sk&&A.sk.gd===B||B.sk&&B.sk.gd===A)return 1;return BHK.c;}
 if(ca||cb){const C=ca?A:B,V=ca?b:a;if(C.pa&&C.pa.car||C.ps&&C.ps.la>.3)return 0;return V.rm?1:BHK.v;}
 return 1;}
// 動かす。動けたら true。TC.on＝試験場（壁は arKeep が受け持つ）
function bhMove(b,x,z){const O=b.O;if(b.k==='f'||b.k==='m')return false;const X=O.x,Z=O.z;
 if(b.k==='v'){if(hitRock(VEH.x+x,VEH.z+z,VEH.h))return false;VEH.x+=x;VEH.z+=z;}
 else if(b.k==='c'){if(!TC.on&&BA.L.length){const w=fwB(O.x,O.z,560);if(w&&fwX(fwL(w),O.x,O.z,O.x+x,O.z+z))return false;}if(!TC.on&&!O.K.vg&&!huOk(O.x+x,O.z+z)&&huOk(O.x,O.z))return false;rmShift(O,x,z);if(O.x===X&&O.z===Z)return false;}
 else{if(!TC.on&&(chkWater(X+x,Z+z)||Math.abs(groundH(X+x,Z+z)-groundH(X,Z))>Math.hypot(x,z)*1.4+.25))return false;O.x+=x;O.z+=z;}
 b.x+=x;b.z+=z;b.mv=1;return true;}
// 相手へ向かう分の速さを落とす。しるし g は、b が進むと相手に近づく向き
function bhSlow(b,nx,nz,k){const O=b.k==='v'?VEH:b.O;if(b.k==='f'||b.k==='m'||!O.v)return;let f;if(b.k==='v'){const w=fwdW();f=w[0]*nx+w[1]*nz;}else f=(b.c*nx+b.s*nz)*(O.front||1);f*=Math.sign(O.v);if(f>.25)O.v*=1-Math.min(.9,k*f);}
/* 1コマ。L＝箱の一覧。2回くり返して、かたまりになった物もほどく */
function bhStep(L,dt){const n=L.length;let any=0;for(const b of L){/* 前のコマから本当に動いた速さ（突撃や体当たりは O.v に出ない） */const O=b.O;b.sp=b.k==='f'||b.k==='m'?Math.abs(O.v||0):Math.max(Math.abs(O.v||0),O._bx==null?0:Math.min(70,Math.hypot(O.x-O._bx,O.z-O._bz)/dt));}for(let q=0;q<2;q++){let hit=0;for(let i=0;i<n;i++){const a=L[i];for(let j=i+1;j<n;j++){const b=L[j];
  if((a.m>=1e9||a.k==='g')&&(b.m>=1e9||b.k==='g')&&!(a.k==='g'&&b.k==='g'))continue;const dx=b.x-a.x,dz=b.z-a.z,R=(a.r+b.r)*1.35+(a.el||0)+(a.ew||0)+(b.el||0)+(b.ew||0);if(dx*dx+dz*dz>R*R||a.y0>b.y1||b.y0>a.y1)continue;
  const k=bhRate(a,b);if(!k)continue;const cars=(a.k==='a'||a.k==='v')&&(b.k==='a'||b.k==='v');if(cars&&(a.k==='v'||b.k==='v')&&(a.k==='v'?b:a).live)continue;/* 自分と生きている相手は js/ram.js */
  const ex=!(a.rm||b.rm),A=k===1||a.k==='a'||a.k==='v'?1:k,B=k===1||b.k==='a'||b.k==='v'?1:k,E=ex?1:0,ca=a.k==='f'||a.k==='m'?1:A,cb=b.k==='f'||b.k==='m'?1:B;
  if(!bhSat(a,b,a.l*ca+(a.el||0)*E,a.w*ca+(a.ew||0)*E,b.l*cb+(b.el||0)*E,b.w*cb+(b.ew||0)*E))continue;
  let[d,nx,nz]=BHS;if(Math.abs(dx)+Math.abs(dz)<.02){/* 同じ所に重なって出た */const g=(i*7+j*3)%6;nx=Math.cos(g);nz=Math.sin(g);}
  const va=a.sp,vb=b.sp;d=Math.min(d,(a.k==='m'||b.k==='m'?14+(va+vb)*2.2:4+(va+vb)*1.3)*dt+.01);/* ふだんは近づいた分だけ。重なって出た物は、ゆっくりほどける */
  let s=b.m/(a.m+b.m);if(a.m>=1e9)s=0;else if(b.m>=1e9)s=1;
  // 自分の車両が下がるのは、進んだ分まで（寄ってきた生き物に、車両が押し流されないように）
  if(a.k==='v'&&b.m<1e9)s=Math.min(s,va*dt/d);else if(b.k==='v'&&a.m<1e9)s=Math.max(s,1-vb*dt/d);
  let ok=s<=0||bhMove(a,-nx*d*s,-nz*d*s),o2=s>=1||bhMove(b,nx*d*(1-s),nz*d*(1-s));if(!ok&&o2&&s<1)bhMove(b,nx*d*s,nz*d*s);else if(!o2&&ok&&s>0)bhMove(a,-nx*d*(1-s),-nz*d*(1-s));
  if(!q&&!L.ns){bhSlow(a,nx,nz,s*dt*7);bhSlow(b,-nx,-nz,(1-s)*dt*7);}hit=any=1;}}if(!hit)break;}for(const b of L)if(b.k!=='f'&&b.k!=='m'){b.O._bx=b.O.x;b.O._bz=b.O.z;}return any;}
/* ---- 荒野 ---- */
function bhWild(dt){const L=BHB;L.length=0;for(const O of HU.L)bhAdd(L,O);let G=0;
 if(!TC.on&&BBL.c)for(const g of gwAll())if(Math.hypot(g.x-VEH.x,g.z-VEH.z)<900){const w=g.J.hip[2]+.9;L.push(bhBox(g,'g',g.x,g.z,g.h,w,w,g.y-1,g.y+g.J.wst[1]+2,35));G=1;}
 if(SF.on)for(const U of SF.U)bhCar(L,U);for(const U of cvCars()){bhCar(L,U);L[L.length-1].live=0;/* 隊の車両。自分の車両とも、ここで押し離す */}if(!L.length||L.length===1&&G)return;
 const me=cbMe();if(me&&!FA.on&&!MKG.hold){const b=bhBox(VEH,'v',VEH.x,VEH.z,VEH.h,me.hl,me.hw,VEH.y-1,VEH.y+me.H,Math.max(1,(STATS.weight||20)+invWeight()));b.rm=me.rams&&me.rams.length?rmLive(me,cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}))).length:0;L.push(b);}
 bhStep(L,dt);if(TC.on&&TC.loc){const q=TC.loc;for(const b of L)if(b.mv&&b.k==='c'){b.O.x=clamp(b.O.x,q.x0+4,q.x0+TC.LEN-4);b.O.z=clamp(b.O.z,q.z0+4,q.z0+TC.WID-4);}}}
{const s=cbStep;cbStep=function(dt){const r=s.apply(this,arguments);if(dt>0&&DRIVE.on&&!AR.on&&!RCE.on&&(HU.L.length||SF.on||cvCars().length||gwAll().length))bhWild(Math.min(dt,.05));return r;};}
/* ---- 戦闘試験 ---- js/arena.js の arTick から */
function bhArena(dt){const L=BHB;L.length=0;for(const U of AR.U)if(!U.gone&&(!U.cr||arLive(U)))bhCar(L,U);for(const O of HU.L)bhAdd(L,O);bhStep(L,dt);for(const b of L)if(b.mv)arKeep(b.O,b.k==='a'?b.O.hl+2:b.O.K.gi?34*(b.O.K.sc||1):b.O.hl+1.5);}
/* ---- 競争 ---- js/race.js の rcBump から。速さは落とさない（競争の釣り合いを変えないため） */
function bhRace(dt){const L=BHR;L.length=0;for(const U of RCE.U)if(U.hand)L.push(bhBox(VEH,'v',VEH.x,VEH.z,VEH.h,U.hl,U.hw,-1e9,1e9,U.wt||20));else L.push(bhBox(U,'a',U.x,U.z,U.h,U.hl,U.hw,-1e9,1e9,U.wt||20));bhStep(L,dt);}
/* ---- マップ観光 ---- js/center-life.js の clTour から */
function bhTour(T,y,dt){const L=BHB;L.length=0;for(const O of T)bhAdd(L,O);if(y)bhAdd(L,y);bhStep(L,dt);}
