'use strict';
/* ==== 物語の戦い：荒野で車両が道をふさぐ（作者の決定 2026-12-29） ====
   砂ぼこりが見える → 停止を求められる → 選ぶ（払う・逃げる・戦う・話す）。負けたら必ずゲームオーバー（js/trip-save.js）
   ・使い方：sfStart({cars:[見本の車両の名札,…], name:相手の呼び名, say:札に出す言葉, opts:()=>[[印,文字,働き],…], end:結果を受け取る働き})。結果は 'pay' 'flee' 'win' 'talk'
   ・相手の車両は、闘技場（js/arena.js）と同じ作り方の AR.M と arUnit。1台ずつ動かし、いまねらっている1台だけを CB.opp に置く。撃つ・当たる・傷む仕組みは、荒野と同じ物
   ・戦いの間は、旅の保存を止める（tsFight）。前の姿に戻してやり直せるようにするため */
const SFR={far:300,hold:1.5,rate:.25,hp:.4}; // 逃げ切る距離・離れている秒数・相手の撃つ速さと丈夫さ（3台を1台で相手にするので、見本の車両より弱くする）
const SFX=[]; // 戦わない、道ばたの車両（js/first-tale.js）。描くだけ
const SF={on:0,st:'',U:[],o:null,t:0,ft:0,pt:0,ids:0};
const sfLive=()=>SF.U.filter(arLive),sfD=U=>Math.hypot(U.x-VEH.x,U.z-VEH.z);
// 前の方で、3台が並べる平らな所。見つからなければ null。near＝条件をゆるめる
function sfSpot(near){const[fx,fz]=fwdW(),h=groundH(VEH.x,VEH.z);for(const d of near?[42,50,60,75,90]:[42,48])for(const a of near?[0,.3,-.3,.6,-.6,1,-1,1.5,-1.5,2.2,-2.2,3.1]:[0,.2,-.2,.45,-.45]){const c=Math.cos(a),s=Math.sin(a),ux=fx*c-fz*s,uz=fz*c+fx*s,P=[[0,d],[-17,d+5],[17,d+7]].map(([q,e])=>[VEH.x+ux*e-uz*q,VEH.z+uz*e+ux*q]);
  if(P.every(([x,z])=>huOk(x,z)&&!suIn(x,z)&&!cityAt(x,z)&&Math.abs(groundH(x,z)-h)<(near===2?30:near?14:6)&&(near===2||Math.max(Math.abs(groundH(x+6,z)-groundH(x-6,z)),Math.abs(groundH(x,z+6)-groundH(x,z-6)))<(near?4:2.4))))return{P,ux,uz};}return null;}
const sfFree=()=>DRIVE.on&&!BUILDMODE&&!TOURMODE&&!SF.on&&!TC.on&&!CB.on&&!AR.on&&!CITYUI.open&&!FA.on&&!VEH.tip&&!(typeof SUJ!=='undefined'&&SUJ)&&!MKG.A&&!TSV.lock&&!TSV.over&&!HU.L.some(O=>!O.dead&&O.md==='hunt'&&!O.K.gi)&&!cityAt(VEH.x,VEH.z);
// 見本の車両の形を用意する。画面が長く止まらないよう、1台ずつ
async function sfLoad(cars,ok){const N=[...new Set(cars)].filter(k=>!AR.M.has(k));for(const k of N){await arWait(60);if(!ok())return false;CB.hold=1;try{arModel({sample:k,name:SAMPLEV[k].n});}finally{CB.hold=0;}}if(N.length){buildVehicle();calcStats();GLdirty=true;GLtrackKey='';VEH.y=groundH(VEH.x,VEH.z);}return cars.every(k=>AR.M.has(k));}
const sfDrop=k=>{if(SFA.k!==k&&AR.M.has(k)&&!AR.on){cbFreeOpp(AR.M.get(k));AR.M.delete(k);}};
async function sfStart(o){if(SF.on)return false;const id=++SF.ids;Object.assign(SF,{on:1,st:'load',o,U:[],t:0,ft:0,pt:0});huClear();DPAD.clear();toast('前の方に、砂ぼこりが上がっています');await arWait(900);
  const ok=await sfLoad(o.cars,()=>SF.ids===id&&DRIVE.on);if(!ok||SF.ids!==id||!DRIVE.on){sfEnd();return false;}
  const s=sfSpot()||sfSpot(1)||sfSpot(2);if(!s){sfEnd();return false;}o.cars.forEach((k,i)=>{const U=arUnit(AR.M.get(k),2),[x,z]=s.P[i];Object.assign(U,{sf:1,_fl:null,x,z,y:groundH(x,z),rm:null,jam:0});const a=Math.atan2(VEH.z-z,VEH.x-x);U.h=U.front>0?a:cbWrap(a+Math.PI);U.zones=Object.fromEntries(Object.entries(U.zones).map(([z,v])=>[z,Object.assign({},v,{hp:v.hp*SFR.hp,ar:v.ar*SFR.hp})]));SF.U.push(U);});SF.st='stop';sfCam();DRIVE.hudT=5;return true;}
// 相手が見えるように、カメラを引く。終わったら、いつものカメラへ戻す
function sfCam(){setDriveCam();const g=camG();g.pitch=TN.camP1;g.dist=clamp(dcamMid()*1.75,38,80);}
function sfEnd(){const K=SF.o?SF.o.cars:[];if(CB.opp&&CB.opp.sf){CB.opp=null;CB.shots=[];cbFire(false);}SF.ids++;SF.on=0;SF.st='';SF.U=[];SF.o=null;if(DRIVE.on&&!TSV.over)setDriveCam();for(const k of new Set(K))sfDrop(k);DRIVE.hudT=5;}
async function sfFight(){if(SF.st!=='stop')return;SF.st='arm';await tsFight();if(SF.st!=='arm')return;SF.st='fight';SF.t=0;sfPick();DRIVE.hudT=5;}
function sfOver(r){tsFightEnd();const f=SF.o.end;if(r==='win'){SF.st='won';CB.opp=null;cbFire(false);}else{SF.st='leave';SF.t=0;CB.opp=null;cbFire(false);}f(r);saveJobs();DRIVE.hudT=5;}
function sfPick(next){const L=sfLive().sort((a,b)=>sfD(a)-sfD(b));if(!L.length)return;const i=L.indexOf(CB.opp);CB.opp=next?L[(i+1)%L.length]:L[0];if(next)SF.pt=6;}
/* ---- 相手の動き ---- */
function sfPose(U,dt){U.y+=(groundH(U.x,U.z)-U.y)*Math.min(1,dt*9);const ex=Math.cos(U.h),ez=Math.sin(U.h),hl=U.hl,hw=U.hw,k=Math.min(1,dt*4),l=U.lg?1-(U.lev||0):1,g=(a,b)=>groundH(U.x+a,U.z+b);U.pt+=(Math.atan((g(ex*hl,ez*hl)-g(-ex*hl,-ez*hl))/(2*hl))*l-U.pt)*k;U.rl+=(-Math.atan((g(-ez*hw,ex*hw)-g(ez*hw,-ex*hw))/(2*hw))*l-U.rl)*k;
  if(U.frames){const dh=U._h0==null?0:cbWrap(U.h-U._h0);U._h0=U.h;const mv=U.v*dt,tn=Math.abs(dh)*U.W*.5;U.trav+=mv*U.front;if(U.lg){U.ph+=(Math.abs(mv)+tn)/U.cyc*(mv<-1e-4?-1:1);U.still=Math.abs(mv)+tn>.06*dt?0:U.still+dt;}
    const q=U.lg?(U.still>.4?U.N:Math.floor(((U.ph%1)+1)%1*U.N)%U.N):Math.floor((((U.trav/U.P)%1)+1)%1*U.N)%U.N;U.ops=U.frames[q];}}
// (mx,mz) へ速さ sp で進む。水と街には入らない
function sfGo(U,mx,mz,sp,om,dt,acc){let rev=1,tv=0;if((mx||mz)&&om>0&&sp>0){let dh=cbWrap(Math.atan2(mz*U.front,mx*U.front)-U.h);const tr=clamp(11/(U.hl*2+3),.5,1.5)*(.45+.55*om)*(sp>30?1.7:1);U.h=cbWrap(U.h+clamp(dh,-tr*dt,tr*dt));tv=sp*om*(Math.abs(dh)<.6?1:Math.abs(dh)<1.2?.5:.2)*rev;}
  U.v+=clamp(tv-U.v,-(om>0?40:12)*dt,(acc||30)*dt);const x=U.x+U.front*Math.cos(U.h)*U.v*dt,z=U.z+U.front*Math.sin(U.h)*U.v*dt;if(chkWater(x,z)||cityAt(x,z))U.v*=.5;else{U.x=x;U.z=z;}suPush(U,U.hw+.6);
  if(U.v>8&&Math.random()<dt*8)CB.fx.push({x:U.x-Math.cos(U.h)*U.front*U.hl,y:U.y+.3,z:U.z-Math.sin(U.h)*U.front*U.hl,r:.6,gr:2,col:[.74,.62,.46],a:.35,life:1,max:1,vy:.5});sfPose(U,dt);}
function sfCar(U,dt,me,MD,MS){const D=U.dmg,om=cbSpeedMul(U,D),dx=VEH.x-U.x,dz=VEH.z-U.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,G=arGuns(U),r=G.length?Math.max(...G.map(w=>cbW(w).r)):0,des=r?Math.max(clamp(.42*r,28,65),waKeep(U,me)):0;let mx=ux,mz=uz,sp=17;
  if(r&&d<des+30){if((U.jt-=dt)<0){U.jt=3+Math.random()*4;if(Math.random()<.45)U.orbit*=-1;}const k=clamp((d-des)/22,-1,1);mx=-uz*U.orbit*(1-Math.abs(k)*.7)+ux*k;mz=ux*U.orbit*(1-Math.abs(k)*.7)+uz*k;}
  else sp=clamp(Math.abs(VEH.v||0)*.75+4,18,120);/* 追いかける速さは、逃げる車両より少し遅い。止まらずに走れば、必ず振り切れる */
  for(const q of SF.U)if(q!==U){const a=U.x-q.x,b=U.z-q.z,e=Math.hypot(a,b)||1,R=U.hl+q.hl+5;if(e<R){mx+=a/e*(1-e/R)*1.6;mz+=b/e*(1-e/R)*1.6;}}
  sfGo(U,mx,mz,Math.min(sp,sp>17?130:U.spd||17),om,dt);
  {const s=Object.assign({},RMC0);Object.assign(RMC0,U.rm||{opp:U,arm:true,tk:0,kx:0,kz:0,gap:99,cd:0});rmTouch(U,dt);U.rm=Object.assign({},RMC0);Object.assign(RMC0,s);}
  RCX.step(U,dt);if(cbWreck(U,D)||SF.t<2.5/* 選んでから撃ち始めるまで */)return;const o=CB.opp;CB.opp=U;try{cbShoot(U,D,{x:U.x,y:U.y,z:U.z,h:U.h},U.wst,me,MD,MS,dt*SFR.rate,false,null);}finally{CB.opp=o;}}
function sfStep(dt){HU.next=Math.max(HU.next,.4);if(HU.L.some(O=>!O.K.gi))HU.L=HU.L.filter(O=>O.K.gi);SF.t+=dt;const me=cbMe();if(!me)return;
  if(SF.st==='stop'||SF.st==='arm'){for(const U of SF.U)sfPose(U,dt);return;}
  if(SF.st==='fight'){CB.back=false;const MD=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),MS=cbMeS();for(const U of SF.U)arLive(U)?sfCar(U,dt,me,MD,MS):sfGo(U,0,0,0,0,dt);
    const nd=faNeed();/* 足回りが壊れても、武器が残っていれば戦い続けられる */if(/wreck|over/.test(nd)||nd==='gear'&&!cbCtrl(me,MD).list.length){SF.st='lost';cbFire(false);tsOver();return;}
    const L=sfLive().filter(U=>cbSpeedMul(U,U.dmg)>0||arGuns(U).length);if(!L.length)return sfOver('win');
    if(!L.includes(CB.opp)){SF.pt=1.5;SF.no=0;sfPick();}else if((SF.pt-=dt)<0){SF.pt=1.5;/* 同じ相手をねらい続ける（毎回いちばん近い相手に替えると、傷が散って倒せない）。どの武器も届かない間が続いたら、次の相手へ */if(me.weaps.some(w=>!w._why&&ANIMT-(w._wt||-9)<1))SF.no=0;else if(++SF.no>1){SF.no=0;sfPick(1);SF.pt=2;}}
    if(L.every(U=>sfD(U)>SFR.far)){if((SF.ft+=dt)>SFR.hold)return sfOver('flee');}else SF.ft=0;return;}
  if(SF.st==='leave'){for(const U of SF.U)sfGo(U,U.x-VEH.x,U.z-VEH.z,60,cbSpeedMul(U,U.dmg),dt);if(SF.t>9||SF.U.every(U=>sfD(U)>300))sfEnd();return;}
  if(SF.st==='won'){for(const U of SF.U)sfGo(U,0,0,0,0,dt);if(SF.got||SF.U.every(U=>sfD(U)>260))sfEnd();SF.got=0;}}
{const s0=cbStep;cbStep=function(dt){if(dt>0){if(SF.on)sfStep(dt);if(SFA.k||JOBST.chk&&JOBST.chk.guard)sfaStep(dt);}const r=s0.apply(this,arguments);if((SF.on||SFA.U)&&!CB.opp&&DRIVE.on&&!TC.on&&dt>0){const N=[];for(const s of CB.shots)if(cbShotStep(s,dt))N.push(s);CB.shots=N;if(!HU.L.length){for(const f of CB.fx){f.life-=dt;f.y+=(f.vy||0)*dt;f.r+=(f.gr||0)*dt;}CB.fx=CB.fx.filter(f=>f.life>0);}}return r;};
 // 弾は、撃ったときの相手に当てる。ねらう相手を替えたあとも、飛んでいる弾は前の相手へ向かう
 const h0=cbShotStep;cbShotStep=function(s,dt){if(s.from&&s.from.ally)return arAs(s.to,s.from,()=>h0(s,dt));if(s.to&&s.to.sf&&s.to!==CB.opp){const o=CB.opp;CB.opp=s.to;try{return h0(s,dt);}finally{CB.opp=o;}}return h0(s,dt);};}
/* ---- 止まる・抜けない ---- */
{const i0=driveInput;driveInput=function(){return SF.on&&/load|stop|arm/.test(SF.st)?[0,0]:i0.apply(this,arguments);};
 const s0=stopDrive;stopDrive=function(){if(SF.on&&!TSV.over&&/load|stop|arm|fight/.test(SF.st)&&DRIVE.on){toast('道をふさがれている間は、運転をやめられません');return;}if(SF.on)sfEnd();if(SFA.U)sfaEnd();return s0.apply(this,arguments);};
 const o0=openCity;openCity=function(){if(SF.on)sfEnd();return o0.apply(this,arguments);};}
/* ---- 描く ---- */
{const v0=drawVehBody;drawVehBody=function(sky,t,main){const r=v0.apply(this,arguments);if(!main||!DRIVE.on||CBREC||CB.building||!SF.U.length&&!SFA.U&&!SFX.length)return r;const o=CB.opp,sp=cbSprites,PV=M4.mul(VPm,worldMatrix());cbSprites=()=>{};
  try{for(const U of SF.U.concat(SFA.U||[],SFX)){if(U===o||!U.ops||!arSee(U,PV))continue;CB.opp=U;cbDraw(sky);}}finally{CB.opp=o;cbSprites=sp;}if(!o&&!HU.L.length){setMainCommon(sky);cbSprites(worldMatrix());}return r;};}
/* ---- 札 ---- 運転中の、上の札の所に出す */
const sfB=(k,t,on,off)=>`<button data-sf="${k}" class="${on?'on':''}" ${off?'disabled':''} style="pointer-events:auto;min-height:44px;padding:6px 16px;margin:6px 8px 0 0;font-size:15px">${t}</button>`;
const sfNear=()=>SF.U.find(U=>sfD(U)<U.hl+Math.max(L,W)/2+14);
function sfHud(){const o=SF.o,n=x=>`<span style="font-size:15px;line-height:1.6">${x}</span><br>`;if(SF.st==='load')return n('砂ぼこりの中から、車両が近づいてきます');
  if(SF.st==='stop')return n(`<b>${o.name}</b>が、道をふさいでいます<br>${o.say}`)+o.opts().map(([k,t])=>sfB(k,t)).join('');
  if(SF.st==='fight'){const O=CB.opp,L=sfLive();if(!O||!O.sf)return n('相手をさがしています');const me=cbMe(),C=me?cbCtrl(me,cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}))):{list:[]},far=Math.min(...L.map(sfD));
    return n(`<b>${o.name}</b>　残り${L.length}台　ねらっている相手 ${Math.round(sfD(O))}m・耐久${Math.round(cbLife(O,O.dmg)*100)}%<br>逃げ切るまで あと${Math.max(0,Math.round(SFR.far-far))}m`)+(C.list.length?sfB('fire',CB.fire?'撃つのをやめる':'撃つ',CB.fire):'<span style="font-size:14px;color:var(--dim)">撃てる武器がありません。</span>')+(L.length>1?sfB('next','別の相手をねらう'):'');}
  if(SF.st==='won'){const U=sfNear(),mv=Math.abs(VEH.v||0)>.5;return n('乗り手たちは、岩かげへ逃げていきました')+(U?sfB('loot',mv?'止まると回収できます':'残骸から回収する',0,mv):n('残骸のそばで止まると、使える物を回収できます'));}
  return'';}
{const h0=siteHud;siteHud=function(){return SF.on&&SF.st!=='leave'?sfHud():h0.apply(this,arguments);};const m0=mobHud;mobHud=function(){return SF.on&&SF.st!=='won'||TSV.over?'':m0.apply(this,arguments);};}
function sfLoot(){const P=PX.chalkam.loot,G=[];for(const k in P){const a=Math.min(P[k]*SF.U.length,Math.max(0,capLeft(k)||0));if(a<.01)continue;INV[k]=(INV[k]||0)+a;G.push(RES[k].name+' '+(RES[k].unit==='t'?huKg(a):qtyS(k,a)));}saveInv();toast(G.length?'残骸から回収しました：'+G.join('・'):'入れ物がいっぱいで、回収できませんでした');if(G.length)SF.got=1;}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-sf]');if(!b||b.disabled||!SF.on)return;e.preventDefault();e.stopPropagation();const k=b.dataset.sf;DRIVE.hudT=5;if(k==='fire')return cbFire(!CB.fire);if(k==='next')return sfPick(1);if(k==='loot')return SF.st==='won'&&sfLoot();if(SF.st==='stop'){const q=SF.o.opts().find(q=>q[0]===k);if(q)q[2]();}},true);
/* ---- 払う分 ---- 積荷の約3割と、所持金の約1割。預かっている依頼の荷は取られない */
const sfCr=()=>Math.round(CR*PX.chalkam.raid[1]/10)*10;
function sfPay(){const v=sfCr(),G=[];CR-=v;for(const k in INV){if(k==='fuel')continue;/* 燃料まで取ると、街へ着けなくなる */const a=INV[k]*PX.chalkam.raid[0];if(a>0){INV[k]-=a;if(INV[k]<qtyMin(k))delete INV[k];G.push(k);}}saveCr();saveInv();toast(`${v.toLocaleString()}Cr${G.length?'と、積荷の約3割':''}を渡しました`);sfOver('pay');}
/* ---- 帰り道の襲撃 ---- ヴァラで2つ目の署名をもらったあと、チャルカムへ近づくと、1度だけ起きる */
let CHFRT=0;
function chfRaid(){const K=chfS();let talk=0;sfStart({cars:['bkz_spider','bkz_black','bkz_quad'],name:'漠族の車両3台',get say(){return talk?'「その書類もだ」<br>親書のことは、まだ誰にも話していません':'「止まれ。荷を置いていけ」';},
  opts:()=>[...(talk?[]:[['talk','話す',()=>{talk=1;}]]),['pay',`払う（積荷の約3割と${sfCr().toLocaleString()}Cr）`,sfPay],['flee','逃げる',sfFight],['fight','戦う',sfFight]],
  end:r=>{K.amb=r;K.know=talk;K.s=5;toast(r==='win'?'勝ちました。親書は無事です':r==='flee'?'振り切りました。親書は無事です':'車両は去っていきました。親書は無事です');}});}
function chfRaidTick(dt){if((CHFRT-=dt)>0)return;CHFRT=.5;const K=JOBST.chk;if(!K||K.s!==4||!sfFree())return;const a=cityByName(CHFC),b=cityByName(CHFV);if(!a||!b)return;const d=Math.hypot(VEH.x-a.x,VEH.z-a.z),D=Math.hypot(b.x-a.x,b.z-a.z);if(d>D*.6||Math.abs(VEH.v||0)<1)return;if(sfSpot(d<2500?2:d<4500?1:0))chfRaid();}
let chfTicks=[chfRaidTick];
{const u0=driveUpdate;driveUpdate=function(dt){const r=u0.apply(this,arguments);if(DRIVE.on&&!BUILDMODE&&!TOURMODE&&chfOn())for(const f of chfTicks)f(dt);return r;};}
/* ---- 護衛の運び屋 ---- 許した運び屋を雇うと、次の街まで斜め後ろを走り、襲ってくる生き物と車両を撃つ */
const SFA={k:'',U:null,w:0,car:'ht_four'};
function sfaEnd(){const k=SFA.k;SFA.U=null;SFA.k='';CB.shots=CB.shots.filter(s=>!(s.from&&s.from.ally));if(k)sfDrop(k);}
async function sfaLoad(){SFA.w=1;SFA.k=SFA.car;try{if(await sfLoad([SFA.car],()=>DRIVE.on)&&DRIVE.on&&JOBST.chk.guard){const U=arUnit(AR.M.get(SFA.car),1);Object.assign(U,{ally:1});SFA.U=U;sfaPut(U);}else sfaEnd();}finally{SFA.w=0;}}
const sfaSlot=U=>{const[fx,fz]=fwdW(),b=L/2+3,e=W/2+U.hw+6;return[VEH.x-fx*b-fz*e,VEH.z-fz*b+fx*e];};
function sfaPut(U){const[x,z]=sfaSlot(U),[fx,fz]=fwdW();U.x=x;U.z=z;U.y=groundH(x,z);U.v=0;const a=Math.atan2(fz,fx);U.h=U.front>0?a:cbWrap(a+Math.PI);}
function sfaStep(dt){const g=JOBST.chk&&JOBST.chk.guard;if(!g){if(SFA.k&&!SFA.w)sfaEnd();return;}if(TC.on||CB.on||CITYUI.open)return;if(!SFA.U){if(!SFA.w&&!SF.on&&!cityAt(VEH.x,VEH.z))sfaLoad();return;}
  const U=SFA.U,[sx,sz]=sfaSlot(U),dx=sx-U.x,dz=sz-U.z,d=Math.hypot(dx,dz);if(d>260)sfaPut(U);sfGo(U,d>3?dx:0,d>3?dz:0,Math.min(150,Math.abs(VEH.v||0)*.9+d*1.2),1,dt,90);RCX.step(U,dt);
  let T=null,m=170;for(const O of SF.st==='fight'?sfLive():HU.L){if(!O.sf&&(O.dead||O.gone||O.K.gi||O.md!=='hunt'||O.dg>.3))continue;const q=Math.hypot(O.x-U.x,O.z-U.z),e=q<32?q+90/* 近すぎる相手は、大砲を下へ向けられない */:q;if(e<m){m=e;T=O;}}
  if(T)arAs(T,U,()=>cbShoot(U,U.dmg,{x:U.x,y:U.y,z:U.z,h:U.h},U.wst,T,T.dmg,{x:T.x,y:T.y,z:T.z,h:T.h},dt,false,null));}
{const o0=openCity;openCity=function(c){const K=JOBST.chk;if(K&&K.guard&&c.name!==K.guard.from){K.guard=null;saveJobs();sfaEnd();toast('マシルの護衛は、ここまでです');}return o0.apply(this,arguments);};}
