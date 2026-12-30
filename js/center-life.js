'use strict';
/* ==== 中心の近くにすむ生き物 ==== 作者の指示 2026-12-30「中心近くには青白い生物とヨイオニがいます」
   ・青白い生物＝前からいる白青のカマアシと白青のオオバサミ（js/wild.js）。中心の巨大な構造物のまわりに、いつも数頭がいて歩き回る。近づくと襲うのは、ほかの場所と同じ
     倒すと領域 A1 の数が減り、日がたつと戻る（wldPop）。いる場所は CLF.S に覚え、遠ざかってもどっても同じあたりにいる
   ・ヨイオニは、運転中は前からの決まりのまま、中心から5.5kmより内で地面を破って出る（js/mukade.js）。中心の配管のあいだでは、管をよけて進む
   ・マップ観光では襲う相手がいないので、青白い生物は歩き回るだけ、ヨイオニは配管の外側をゆっくり回っている姿を見せる
   js/wild.js・js/mukade.js・js/center-heart.js より後、js/tour.js より前に読む */
// n：頭数・r：中心からの距離の範囲(m)・see：姿を出す距離・yo：観光でヨイオニが回る輪の半径
const CLV={n:{kamaashi_w:7,oobasami_w:3},r:[400,1650],see:1500,yo:1190};
const CLF={S:null,K:{},t:0,T:null,y:null,at:0};
const clOk=(x,z)=>!hrtHit(x,z,9);
// 群れの表と同じ数字を使い、遠くから見える距離だけ変えた写し
function clK(k){return CLF.K[k]||(CLF.K[k]=Object.assign({},WLDK[k],{far:1900,lost:2300,hr:1}));}
function clS(){if(CLF.S)return CLF.S;const S=CLF.S=[],R=rng(9137);for(const k in CLV.n)for(let i=0;i<CLV.n[k];i++)for(let q=0;q<40;q++){const a=(i+.15+.7*R())/CLV.n[k]*6.283+(k==='oobasami_w'?.5:0),r=lerp(CLV.r[0],CLV.r[1],Math.pow(R(),.8)),x=CRT.cx+Math.cos(a)*r,z=CRT.cz+Math.sin(a)*r;if(!clOk(x,z)||S.some(s=>Math.hypot(s.x-x,s.z-z)<90))continue;S.push({k,i,x,z,O:null});break;}return S;}
function clMake(s){const O=huMake(s.k,s.x,s.z);O.K=clK(s.k);O.hr=s;O.reg='A1';O.md='walk';O.t=2+Math.random()*6;O.th=O.h;return O;}
const clMine=O=>O.hr&&O.hr.O===O;
// 運転中：近づいたら出す
function clTick(dt){if((CLF.t-=dt)>0)return;CLF.t=1;if(ctR(VEH.x,VEH.z)>CLV.r[1]+CLV.see+400||!huWild()||HU.tc||SITE.cur||JOBST.active.some(j=>j.tut))return;
 for(const s of clS()){if(s.O&&HU.L.indexOf(s.O)>=0)continue;s.O=null;const d=Math.hypot(s.x-VEH.x,s.z-VEH.z);if(d>CLV.see||d<150||s.i>=Math.round(CLV.n[s.k]*wldPop('A1',s.k)))continue;if(!wldReady(s.k))return;s.O=clMake(s);HU.L.push(s.O);
  if(!CLF.said){CLF.said=1;toast('青白い大きな生き物が、歩き回っています。近づくと襲ってきます');}}}
{const o=huOk;huOk=(x,z)=>o(x,z)&&!(ctR(x,z)<1100&&!clOk(x,z));
 // 野生の群れが出るとき、ここの生き物まで消さない
 const p=wldSpawn;wldSpawn=function(){const M=HU.L.filter(clMine),n=p.apply(this,arguments);for(const O of M)if(HU.L.indexOf(O)<0)HU.L.push(O);return n;};
 const c=cbStep;cbStep=function(dt){clTick(dt);return c(dt);};
 const h=huStep;huStep=function(O,dt){const r=ctR(O.x,O.z);if(r>3000||!O.K.wl||O.dead)return h(O,dt);
  if(O.an==='yoi'){if(!/coil|crush|lift|bite|rise/.test(O.st))clTurn(O,dt);return h(O,dt);}
  const x=O.x,z=O.z,m=O.hw*.6;h(O,dt);if(O.hr){if(O.md==='walk'&&r>CLV.r[1])O.th=Math.atan2(CRT.cz-O.z,CRT.cx-O.x);O.hr.x=O.x;O.hr.z=O.z;}
  if(r<1100&&hrtHit(O.x,O.z,m)&&!hrtHit(x,z,m)){/* 管にぶつかったら、わきへそれる */O.x=x;O.z=z;for(const a of[.6,-.6,1.2,-1.2,1.8,-1.8]){const g=O.h+a*O.side,l=Math.max(.02,Math.abs(O.v)*dt),X=x+Math.cos(g)*l,Z=z+Math.sin(g)*l;if(!hrtHit(X,Z,m)){O.x=X;O.z=Z;O.h=cbWrap(O.h+Math.sign(a)*O.side*2.4*dt);break;}}}};}
// ヨイオニの頭の先に管があれば、空いている側へ向きを変える
function clTurn(O,dt){const f=a=>{for(const d of[30,55,85])if(hrtHit(O.hx+Math.cos(O.h+a)*d,O.hz+Math.sin(O.h+a)*d,15))return d;return 1e3;},c=f(0);if(c>100)return;const l=f(-.5),r=f(.5),s=l===r?O.side:r>l?1:-1;O.h=cbWrap(O.h+s*1.1*dt*(c<40?1.6:1));}
/* ---- マップ観光 ---- */
const clYr=a=>CLV.yo+46*Math.sin(a*5+1)+28*Math.sin(a*11);
function clYo(){const D=MKD.yoi,a0=.9,P=a=>{const r=clYr(a);return[CRT.cx+Math.cos(a)*r,CRT.cz+Math.sin(a)*r];},O=mkSpawn('yoi',[P(a0),0]);MKG.A=null;HU.L=HU.L.filter(q=>q!==O);O.tr=[];let a=a0;const L=[],n=(D.ns+D.tl+6)*D.p/MKV.trail|0;for(let i=0;i<n;i++){L.push(P(a));a-=MKV.trail/clYr(a);}L.reverse();
 L.forEach((p,i)=>{const q=L[Math.min(n-1,i+1)],b=L[Math.max(0,i-1)];O.h=Math.atan2(q[1]-b[1],q[0]-b[0]);O.tr.push(mkPt(O,p[0],p[1],O.h,0));});[O.hx,O.hz]=P(a0);Object.assign(O,{st:'tour',dep:0,up:0,mo:.12,wk:1,v:D.run*.45,fr:0,rage:0});mkSync(O);mkSpine(O);mkLegs(O);return O;}
function clYoStep(O,dt){const D=MKD.yoi,a=Math.atan2(O.hz-CRT.cz,O.hx-CRT.cx)+.05,r=clYr(a);O.h=cbWrap(O.h+clamp(cbWrap(Math.atan2(CRT.cz+Math.sin(a)*r-O.hz,CRT.cx+Math.cos(a)*r-O.hx)-O.h),-.3*dt,.3*dt));O.mo=.12+.1*Math.sin(ANIMT*1.7);O.up=3+3*Math.sin(ANIMT*.35);
 let go=O.v*dt;O.way+=go;while(go>0){const m=Math.min(go,MKV.trail-O.fr);O.hx+=Math.cos(O.h)*m;O.hz+=Math.sin(O.h)*m;O.fr+=m;go-=m;if(O.fr>=MKV.trail-1e-6){O.fr=0;O.tr.push(mkPt(O,O.hx,O.hz,O.h,0));const mx=(D.ns+D.tl+4)*D.p/MKV.trail|0;if(O.tr.length>mx+40)O.tr.splice(0,O.tr.length-mx);}}mkSync(O);mkSpine(O);mkLegs(O);}
function clWalk(O,dt){const K=O.K;O.t-=dt;O.fd=(O.fd+dt/5)%1;if(O.t<=0){O.md=O.md==='walk'?'eat':'walk';O.t=O.md==='walk'?9+Math.random()*12:3+Math.random()*5;O.th=ctR(O.x,O.z)>CLV.r[1]?Math.atan2(CRT.cz-O.z,CRT.cx-O.x):O.h+cbRnd(-.8,.8);}
 let tv=O.md==='walk'?K.walk:0;if(tv){let k=0;for(const a of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const g=O.th+a*O.side,x=O.x+Math.cos(g)*22,z=O.z+Math.sin(g)*22;if(clOk(x,z)&&Math.abs(groundH(x,z)-O.y)<12){O.th=g;k=1;break;}}if(!k)tv=0;}
 O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-.8*dt,.8*dt));O.v+=clamp(tv-O.v,-6*dt,3*dt);O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;O.ph=(O.ph+Math.min(O.v/K.cyc,K.rate)*dt)%1;
 if(K.lv)wldFeet(O,dt);else{const e=O.hl*.9,c=Math.cos(O.h),n=Math.sin(O.h);O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*10);O.pt+=(Math.atan((groundH(O.x+c*e,O.z+n*e)-groundH(O.x-c*e,O.z-n*e))/(2*e))-O.pt)*Math.min(1,dt*7);}}
function clTour(sky,WM){if(!DRIVE.on||ctR(VEH.x,VEH.z)>4200||CTZ.A==null&&!ctInit()){CLF.at=ANIMT;return;}const dt=clamp(ANIMT-CLF.at,0,.1);CLF.at=ANIMT;
 const T=CLF.T||(CLF.T=[]);for(const s of clS())if(!s.O&&wldReady(s.k)){s.O=clMake(s);T.push(s.O);}if(!CLF.y&&mkReady('yoi'))CLF.y=clYo();
 WILD.sky=sky;WILD.fr=null;setMainCommon(sky);useMain(sky.light,true);const g=GHOSTA;GHOSTA=1;
 for(const O of T){wldReady(O.an);if(dt>0)clWalk(O,dt);}
 if(dt>0)bhTour(T,CLF.y,dt);for(const O of T)if(Math.hypot(O.x-VEH.x,O.z-VEH.z)<O.K.far)huOne(O,WM);
 if(CLF.y){if(dt>0)clYoStep(CLF.y,dt);huOne(CLF.y,WM);}GHOSTA=g;setMainCommon(sky);}
if(typeof TOURMODE!=='undefined'&&TOURMODE){const h=hsDraw;hsDraw=function(sky,WM){const r=h.apply(this,arguments);try{clTour(sky,WM);}catch(e){if(!CLF.bad){CLF.bad=1;console.error('中心の生き物',e);}gl.useProgram(PM.p);}return r;};}
