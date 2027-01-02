'use strict';
/* ==== 倒れる・助ける・失う（作者の決定 2026-12-26） ====
   ・外にいる人は、体調が0になると倒れる。決まった時間（PX.suitX.down 時間）のうちに仲間が車両へ運べば助かる。間に合わなければ失う
   ・失った人のスーツと武器は、倒れた場所に残り、あとで拾える
   ・主人公は失わない。だれも助けに行けないか、時間が切れたら、救助隊が車両ごと街へ運ぶ（費用はレッカー・救助隊と同じ）
   ・倒れた人がいる間の時計は、運転の画面にいる間だけ進む（車内を直している間や街にいる間に、知らないうちに失わないように）
   記録：ECO.dn＝倒れている人 {id 人の番号, x, z, h, left 残りの時間}、ECO.drop＝残った物 {n 名前, x, z, h, s スーツ, a 武器} */
const dnL=()=>!BUILDMODE&&ECO&&ECO.dn||[],dnDrop=()=>!BUILDMODE&&ECO&&ECO.drop||[],dnC=d=>d.b?bsRec(d):crew.find(c=>c.id===d.id);
// 荒野の基地の人（d.b＝基地の番号）のこと。中身は js/base-out.js
let bsRec=()=>null,bsCar=()=>null,bsNear=()=>false,bsSaved=null,bsLose=null,bsView=c=>c;
dnIs=c=>dnL().some(d=>d.id===suKey(c));
const dnCar=d=>SUJ&&SUJ.P.find(p=>p.car===d)||bsCar(d)||null,dnDist=(d,o)=>Math.hypot(d.x-o.x,d.z-o.z);
SUJN.save='救助';SUJN.pick='拾う';SUMK.save='M9 2H15V9H22V15H15V22H9V15H2V9H9Z';SUMK.pick='M11 1H13V10L17 6L19 8L12 15L5 8L7 6L11 10ZM2 14H5V20H19V14H22V23H2Z';
/* ---- 倒れる ---- */
function dnFall(p){const J=SUJ,c=p.c;c.health=0;p.car=null;if(!ECO)ECO={v:1};(ECO.dn=ECO.dn||[]).push({id:c.id,x:p.x,z:p.z,h:p.h,left:PX.suitX.down});J.P=J.P.filter(q=>q!==p);c.label='倒れている';
  if(!J.P.length){owStop();SUJ=null;}else if(J.k!=='save')dnTurn();ecSave();crewSave();
  toast(`${c.name}が倒れました。${J.P.length?'外の人が助けに向かいます':crew.some(q=>!dnIs(q))?'印を押すと、仲間が助けに行きます':'動ける人がいません'}`);}
// 外の人は、していた作業をやめて助けに向かう
function dnTurn(){const J=SUJ;owStop();if(LTW.el&&LTW.el.style.display==='flex')ltShut();Object.assign(J,{k:'save',O:null,s:null,src:null,st:'go',wait:0,on:0});for(const p of J.P){p.out=0;p.at='';p.op=0;p.go=null;p.t=0;p.c.label='外で救助';}}
/* ---- 印に出す仕事 ---- 救助がいちばん先。けがをしていても、動ける人なら行く */
const dnPick=n=>crew.filter(c=>!dnIs(c)).sort((a,b)=>(a.job==='driver')-(b.job==='driver')||b.health-a.health).slice(0,Math.max(1,Math.min(n,crew.filter(c=>!dnIs(c)).length-1))).map(c=>({c,s:suOf(c)}));
dnJob=()=>{const L=dnL().filter(d=>dnDist(d,VEH)<PX.suitX.far&&!bsCar(d)).sort((a,b)=>dnDist(a,VEH)-dnDist(b,VEH));if(!L.length)return null;const P=dnPick(L.length);return P.length?{k:'save',P,T:[L[0].x,L[0].z],on:0,ok:true,why:''}:null;};
dnDropJob=()=>{const D=dnDrop().filter(d=>dnDist(d,VEH)<PX.suitX.far).sort((a,b)=>dnDist(a,VEH)-dnDist(b,VEH))[0];if(!D)return null;const P=owPick('haul',1),why=P.length?'':'外へ出られる人がいません';return{k:'pick',D,P,T:[D.x,D.z],on:0,ok:!why,why};};
/* ---- 助けに行く・拾いに行く ---- */
dnStep=function(h,dt){const J=SUJ;J.v=[VEH.x,VEH.z];if(J.P.some(p=>dnDist(p,VEH)>300)){suEnd();return;}const W=J.k==='save'?dnL().filter(d=>!bsCar(d)):dnDrop().includes(J.D)?[J.D]:[];let busy=0;J.st=J.st==='back'||!W.length?'back':'do';
  for(const p of J.P){const q=p.s?suP(p.s):OWN;[p.hx,p.hz]=owAbs(p.r);if(p.s)p.s.e=Math.max(0,suE(p.s)-h);
    if(p.car||J.st==='back')p.go=null;else if(!p.go||!W.includes(p.go))p.go=W.filter(d=>!J.P.some(o=>o!==p&&(o.go===d||o.car===d))).sort((a,b)=>dnDist(a,p)-dnDist(b,p))[0]||null;
    if(!p.go&&!p.car&&J.st!=='back'&&oaAct(p,dt,null)){busy=1;continue;}/* 運ぶ担当は、戦うより先に運ぶ。ほかの人は守る */
    const D=p.go,tx=D?D.x:p.hx,tz=D?D.z:p.hz,stop=D?.9:.5,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),v=(2.2+.9*q.s)*(p.car?.75+.05*q.p:1.7);
    if(d>stop&&!(D&&p.jam>.6&&d<4)){busy=1;const m=Math.min(d-stop+.01,v*dt),a=Math.atan2(dz,dx),x0=p.x,z0=p.z;p.x+=dx/d*m;p.z+=dz/d*m;if(suPush(p,.45)&&Math.hypot(p.x-x0,p.z-z0)<v*dt*.3)p.jam=(p.jam||0)+dt;else p.jam=0;if(p.jam>1.5){/* 岩で進めないときは、目当てのそばへ */p.x=tx-dx/d*stop;p.z=tz-dz/d*stop;p.jam=0;}p.h+=clamp(cbWrap(a-p.h),-7*dt,7*dt);p.ph+=dt*v*1.75;p.kd=p.car?'drag':'walk';p.t=0;}
    else if(D){busy=1;p.h+=clamp(cbWrap(Math.atan2(dz,dx)-p.h),-7*dt,7*dt);p.kd='work';p.ph+=dt*4;if((p.t=(p.t||0)+dt)>1.2){p.go=null;p.t=0;if(J.k==='pick'){dnTake(D);J.st='back';}else p.car=D;}}
    else{p.kd='stand';if(p.car){const D=p.car;p.car=null;dnSaved(D);busy=1;}}
    if(p.car){p.car.x=p.x;p.car.z=p.z;p.car.h=p.h;}}
  if(!busy)suEnd();};
// 途中で外の人を車両に戻すとき（街に入る・運転をやめる）は、運んでいた人も一緒に乗せる
{const _e=suEnd;suEnd=function(){if(SUJ)for(const p of SUJ.P)if(p.car){const D=p.car;p.car=null;dnSaved(D,1);}return _e.apply(this,arguments);};}
function dnUp(c){c.health=PX.suitX.saved;c.pose='stand';c.path=[];c.timer=0;c.label='…';}
function dnSaved(d,quiet){const c=dnC(d);if(d.b){bsSaved(d,c);return;}ECO.dn=dnL().filter(q=>q!==d);if(c){dnUp(c);if(!quiet)toast(`${c.name}を車両へ運びました。命は助かりました`);}ecSave();crewSave();}
function dnTake(D){const S=suD(1);if(D.s){D.s.w=null;S.L.push(D.s);}if(D.a){D.a.w=null;(S.A=S.A||[]).push(D.a);}ECO.drop=dnDrop().filter(q=>q!==D);suSave();toast(`${D.n}の${dnThing(D)}を拾いました`);}
const dnThing=D=>[D.s?'スーツ':'',D.a?PX.arm[D.a.t].n:''].filter(Boolean).join('と');
/* ---- 失う ---- */
function dnLose(d){const c=dnC(d);ECO.dn=dnL().filter(q=>q!==d);if(!c)return;const S=suD(),s=suOf(c),a=oaOf(c);if(s||a){if(s)S.L=S.L.filter(q=>q!==s);if(a)S.A=S.A.filter(q=>q!==a);(ECO.drop=ECO.drop||[]).push({n:c.name,x:d.x,z:d.z,h:d.h,s:s||undefined,a:a||undefined});}
  if(d.b)bsLose(d,c);else dismissCrew(c);suSave();ecSave();toast(`${c.name}を助けられませんでした${s||a?`。${dnThing({s,a})}は、倒れた場所に残っています`:''}`);}
// 救助隊：倒れている人を全員乗せて、車両ごと近くの街へ
function dnTeam(){const q=faQuote('team'),N=dnL().filter(d=>!d.b).map(dnC).filter(Boolean);if(SUJ)suEnd();ECO.dn=dnL().filter(d=>d.b);for(const c of N)dnUp(c);DNW.t=0;ecSave();crewSave();faCall('team');toast(`${suNames(N)}が倒れたので、救助隊が街まで運びました（${q.cost.toLocaleString()} Cr${CITYUI.open&&JOBST.resc>0?'。足りない分は、配送ギルドが立て替えています':''}）`);}
const DNW={t:0};
function dnTick(h,dt){if(SUJ)for(const p of SUJ.P.slice())if(p.c.health<1&&SUJ)dnFall(p);const L=dnL();if(!L.length)return;
  for(const d of L.slice()){const c=dnC(d);if(!c){ECO.dn=dnL().filter(q=>q!==d);continue;}c.health=0;if(!d.b){c.path=[];c.timer=1e9;}else if(!bsNear(d))continue;/* 基地の人の時計は、車両が基地のそばにいる間だけ */if(dnCar(d))continue;d.left-=h;if(d.left<=0){if(c.hero){dnTeam();return;}dnLose(d);}}
  if(dnL().length&&crew.every(c=>dnIs(c))){if((DNW.t+=dt)>3)dnTeam();}else DNW.t=0;}
{const _s=siteTick;siteTick=function(h,dt){const r=_s.apply(this,arguments);if(!BUILDMODE&&!TC.on&&h>0)dnTick(h,dt);return r;};}
/* ---- 知らせ ---- 運転中の札と、旅の手帳 */
const dnTm=d=>`あと${d.left>=1?Math.floor(d.left)+'時間':''}${Math.floor(d.left%1*6)*10}分`;
{const _h=siteHud;siteHud=function(){const h=_h.apply(this,arguments);if(BUILDMODE||TC.on)return h;const L=dnL();return h+L.map(d=>{const c=dnC(d);return c?`<br><span style="font-size:14px;color:#ffb27a"><b>${c.name}が倒れています</b>　${dnCar(d)?bsCar(d)?'家へ運んでいます':'車両へ運んでいます':`${dmDir(d)}　${dnTm(d)}`}</span>`:'';}).join('');};
 const _n=DMR.diNote;DMR.diNote=()=>{const R=_n();dnDrop().forEach((D,i)=>R.push({k:'dr'+i,n:`${D.n}の${dnThing(D)}`,v:dmDir(D)}));return R;};}
// 引いて運ぶ姿：歩きながら、両手を後ろへ伸ばす
{const _p=hmPose;hmPose=function(b,p){if(p.kind!=='drag')return _p.apply(this,arguments);const r=_p.call(this,b,{...p,kind:'walk'});for(const e of['L','R'])hmLimb(r,e,{sh:-4,cu:55,ua:[.12,-.88,-.46],fa:[-.04,-.86,-.5]});r.spine03=[8,0,0];return r;};
 const _s=suPose;suPose=function(k,p){return _s.call(this,k,p&&p.kind==='drag'?{...p,kind:'walk'}:p);};}
/* ---- 描く ---- 倒れた人・運ばれる人・残った物 */
const dnLie=y=>suX(M4.tr(.9,y,0),suRz(Math.PI/2)); // 足が前、あおむけ
function dnDraw(){const WM=worldMatrix(),S=[],H=[];const put=(B,s,c,a)=>{if(s){if(suGot(s.k)){S.push([s.k,suColsOf(s),B,suPose(s.k,{kind:'stand'})]);}else suLoad(s.k);}else if(c){if(HM.st!==2){hmLoad();return;}c=bsView(c);const o=hmGet(c,crew.length>8?1:0);if(o){hmPlace(o,c,{kind:'lie',ab:o.ab,br:0});H.push([o,B]);}}};
  for(const d of dnL()){const c=dnC(d);if(!c||dnDist(d,VEH)>400)continue;const p=dnCar(d),s=suOf(c),y=groundH(d.x,d.z),b=suX(M4.tr(d.x,y,d.z),M4.ry(-d.h));if(p)put(suX(b,M4.tr(-2.15,0,0),suRz(.24),M4.tr(.9,0,0),M4.ry(Math.PI),dnLie(s?.36:.13)),s,c);/* 肩をつかんで、引いて運ぶ */else{put(suX(b,dnLie(s?.36:.13)),s,c);if(HU.sh)drawMesh(HU.sh,suX(WM,b,M4.tr(0,.05,0),huSc(1.1,1,.55)),{alpha:.26,noLines:1});const a=oaOf(c);if(a)drawMesh(oaMesh(a.t),suX(WM,b,M4.tr(-.2,.07,1),suRx(Math.PI/2)),{});}}
  for(const D of dnDrop()){if(dnDist(D,VEH)>400)continue;const b=suX(M4.tr(D.x,groundH(D.x,D.z),D.z),M4.ry(-D.h));if(D.s)put(suX(b,dnLie(.36)),D.s);if(D.a)drawMesh(oaMesh(D.a.t),suX(WM,b,M4.tr(-.2,.07,1),suRx(Math.PI/2)),{});}
  if(S.length)suDrawGL(S,WM,{});if(H.length){hmSkinAll(H);hmDrawGL(H,WM,{});}}
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v.apply(this,arguments);if(main&&DRIVE.on&&!CBREC&&(dnL().length||dnDrop().length)){setMainCommon(sky);useMain(sky.light,true);const g0=GHOSTA;GHOSTA=1;dnDraw();GHOSTA=g0;}};}
