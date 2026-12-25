/* ==== 二脚の勢いとジャンプ（作者の指示 2026-12-25「動き出しの加速を少し遅く。一方で加速し出すと勢いがつき、段差や高低差、ジャンプなどもできるように」） ====
   ・加速：止まった所からはゆっくり、速さがのるほど強く踏み出す（BJK.a0 → BJK.a1 倍）
   ・勢い mo（0〜1）：速く走り続けるとたまり、遅くなると抜ける。勢いがあるほど、高い段差・急な坂を駆け上がり、高く跳べる
   ・ジャンプ：前の岩・段差・溝を見つけ、跳んで越えられるときだけ自分で跳ぶ。地面が急に落ちる所では、そのまま宙に出る。キー（U）でも跳べる
   ・跳べる高さは、脚の長さ・勢い・足回りにかかる重さで決まる。家・壁・大岩・水・町の境は跳び越えない
   ・履帯の足の二足は歩かないので、対象にしない */
const BJK={g:36,a0:.5,a1:1.6,h0:.3,h1:.75,see:.5,min:22,cool:.35,tw:.18,ta:.14,tp:.13};
const BJ={air:false,y:0,vy:0,t:0,mo:0,land:0,cd:0,scan:0,flt:null,drv:false,ph:0,T:1,n:0,top:0,want:0,w:0,wt:.18,wv:0,ph0:0,ph1:0,lk:0};
const bjOn=()=>!!bipWalk()&&!VEH.tip&&!FA.on;
function bjReset(){Object.assign(BJ,{air:false,vy:0,t:0,mo:0,land:0,cd:0,scan:0,flt:null,n:0,top:0,w:0,lk:0});}
const bjLen=()=>{const G=legGeom();return G.len[0]+G.len[1]+(G.lm||0);};
// 跳べる高さ(m)
const bjH=mo=>bjLen()*(BJK.h0+BJK.h1*mo)*clamp(1.25-.5*mvState().over,.4,1);
const bjTuck=()=>bjLen()*.34; // 空中で足をちぢめる量
// 加速の強さ
const bjPull=x=>{const u=clamp(x/.45,0,1);return BJK.a0+(BJK.a1-BJK.a0)*u*u*(3-2*u);};
{const _m=mvState;mvState=function(){const M=_m.apply(this,arguments);if(M.k!=='biped'||M.bj)return M;M.bj=1;const p=M.pull;M.pull=(v,top)=>p(v,top)*bjPull(v/Math.max(1,top));
  const top=M.v(1);let t=0,v=0;while(top>1&&v<top*.95&&t<60){v+=M.pull(v,top)*.05;t+=.05;}M.acc=Math.max(.1,t);return M;};}
// 空中では、足の下を通り過ぎる岩に当たらない（BJ.flt＝足先の高さ）
{const _r=rocksNear;rocksNear=function(){const R=_r.apply(this,arguments);return BJ.flt==null?R:R.filter(o=>o.big||o.m||o.h==null||groundH(o.x,o.z)+o.h>BJ.flt);};}
const bjHit=(x,z,y)=>{const f=BJ.flt;BJ.flt=y;try{return hitRock(x,z,VEH.h);}finally{BJ.flt=f;}};
// 今ここで跳んだら、何にも当たらずに着地できるか
function bjPlan(v,v0,y0,o){o=o||0; // o＝踏み切るまでの秒
  const [fx,fz]=fwdW(),s=Math.sign(v)||1,hl=L/2,tk=bjTuck()*.75,M=mvState();v=Math.abs(v);
  if(o){const d=v*o*s;y0+=groundH(VEH.x+fx*d,VEH.z+fz*d)-groundH(VEH.x,VEH.z);}
  for(let t=.06;t<1.8;t+=.06){const d=v*(t+o)*s,y=y0+v0*t-BJK.g*t*t/2,X=VEH.x+fx*d,Z=VEH.z+fz*d,a=groundH(X+fx*hl*s,Z+fz*hl*s),g=groundH(X,Z);
    if(a>y+tk)return false;if(y<=g&&v0*t<BJK.g*t*t){if(bjHit(X,Z,null))return false;const b=groundH(X-fx*hl*s,Z-fz*hl*s);return Math.atan((a-b)/L)*180/Math.PI<M.climb(mvSurf(surfAt(X,Z)).c);}
    if(bjHit(X,Z,Math.max(y,g)+tk))return false;}
  return true;}
// 踏み切りの前に腰を沈める。脚の運びは、踏み切る足がちょうど体の下に来る所（.3）へ進める
function bjReady(vy,tw){if(BJ.w>0||BJ.air)return;BJ.w=BJ.wt=tw;BJ.wv=vy;BJ.ph0=LEGST.ph||0;BJ.ph1=BJ.ph0+(((.3-BJ.ph0)%.5+.5)%.5);BJ.want=0;}
function bjGo(vy,run){BJ.lk=run?0:1;if(!BJ.w){BJ.ph0=LEGST.ph||0;BJ.ph1=BJ.ph0+(((.3-BJ.ph0)%.5+.5)%.5);}BJ.w=0;if(!run){bjSound(.25);bjPuff(18,1);}BJ.air=true;{const p=lwPose();BJ.y=Math.max(VEH.y,p?p.y:-1e9);}BJ.vy=vy;BJ.t=0;BJ.top=0;BJ.n++;BJ.T=Math.max(.3,(vy+Math.sqrt(vy*vy+2*BJK.g*.5))/BJK.g);}
const bjV0=()=>Math.sqrt(2*BJK.g*bjH(BJ.mo));
// 走りながら前を見て、跳ぶか・宙に出るかを決める
function bjLook(){const v=Math.abs(VEH.v),kmh=v/MVW;if(BJ.cd>0||kmh<BJK.min||VEH.v<=0)return;const [fx,fz]=fwdW(),D=v*BJK.see+L/2,st=Math.max(3,D/18);let s0=0;
  const _s=mobBlock0;for(let s=st;s<=D&&!s0;s+=st){const X=VEH.x+fx*s,Z=VEH.z+fz*s,b=_s(X,Z,1);if(b&&b.k!=='over'||hitRock(X,Z,VEH.h))s0=s;}
  if(s0){const v0=bjV0(),w=BJK.ta;if(s0-L/2>v*w&&bjPlan(v,v0,VEH.y,w)&&bjPlan(v,v0,VEH.y,w+.05))bjReady(v0,w);else if(bjPlan(v,v0,VEH.y))bjGo(v0);return;}
  // 地面が、跳び出した体より速く落ちていく所（尾根・段の縁）
  const g=t=>groundH(VEH.x+fx*v*t,VEH.z+fz*v*t),g0=g(0),vy=clamp((g0-g(-.1))/.1,-30,12),y=t=>g0+vy*t-BJK.g*t*t/2;if(g(.3)<y(.3)-1.2&&g(.5)<y(.5)-1.2&&bjPlan(v,vy,g0))bjGo(vy,1);}
const mobBlock0=mobBlock;
mobBlock=function(nx,nz,dir){const b=mobBlock0(nx,nz,dir);if(!BJ.drv)return b;
  if(BJ.air){const [fx,fz]=[Math.cos(VEH.h)*dir,Math.sin(VEH.h)*dir],a=groundH(nx+fx*L/2,nz+fz*L/2);return a>BJ.y+mvState().step?{k:'step',step:a-BJ.y}:null;}
  if(!b||b.k==='over'||dir<0||Math.abs(VEH.v)/MVW<BJK.min)return b;
  if(BJ.cd<=0){const v0=bjV0();if(bjPlan(VEH.v,v0,VEH.y)){bjGo(v0);return null;}}
  const up=1+.6*BJ.mo; // 勢いで駆け上がる
  return b.k==='step'&&b.step<=mvState().step*up||b.k==='bump'&&b.h<=mvState().step*up||b.k==='slope'&&b.grade<=b.lim+9*BJ.mo?null:b;};
// 空中で前がふさがったときは、その場に落ちるだけ（1コマごとに当たった傷みが積もらないように）
{const _s=mobStuck;mobStuck=function(){if(BJ.drv&&BJ.air)return;return _s.apply(this,arguments);};}
{const _s=driveStep;driveStep=function(dt,last){if(!bjOn()){if(BJ.air||BJ.mo)bjReset();return _s.apply(this,arguments);}
  const M=mvState(),r=Math.abs(VEH.v)/MVW/Math.max(1,M.v(1)),m=clamp((r-.2)/.45,0,1);BJ.mo+=(m-BJ.mo)*Math.min(1,dt*(m>BJ.mo?2:2.5));BJ.cd-=dt;BJ.want-=dt;BJ.land=Math.max(0,BJ.land-dt*2.6);
  if(BJ.w>0&&(BJ.w-=dt)<=0){BJ.w=0;bjGo(BJ.wv);LEGST.ph=BJ.ph0=BJ.ph1;}
  else if(!BJ.air&&BJ.w<=0){if((HELD.has('jump')||BJ.want>0)&&BJ.cd<=0&&!CITYUI.open)bjReady(bjV0(),BJK.tw);else if((BJ.scan-=dt)<=0){BJ.scan=.05;bjLook();}}
  BJ.drv=true;if(BJ.air)BJ.flt=BJ.y+bjTuck();
  const v1=VEH.v;let R;try{R=_s.apply(this,arguments);}finally{BJ.drv=false;BJ.flt=null;}
  if(!BJ.air)return R;
  if(VEH.tip){bjReset();return R;}
  if(v1>0&&VEH.v>v1*.5)VEH.v=v1; // 空中では、加速も減速もしない
  VEH.y0=BJ.y;BJ.t+=dt;BJ.vy-=BJK.g*dt;BJ.y+=BJ.vy*dt;const p=lwPose(),g=p?p.y:groundH(VEH.x,VEH.z);BJ.top=Math.max(BJ.top,BJ.y-g);
  if(BJ.y<=g&&BJ.vy<=g-BJ.y+8){
    if(hitRock(VEH.x,VEH.z,VEH.h)&&BJ.vy<0&&bjRock()){BJ.y=g;BJ.vy=bjV0()*.7;BJ.t=0;VEH.v=Math.max(VEH.v,MVW*20);} // 岩の上に落ちたら、踏んでもう一度跳ぶ
    else{const k=clamp(-BJ.vy/36,0,1);BJ.air=false;BJ.cd=BJK.cool;BJ.land=.35+.65*k;VEH.v*=1-.1*k;BJ.y=g;bjSound(k);bjPuff(8+14*k,0);if(-BJ.vy>Math.sqrt(2*BJK.g*bjH(1))*1.1)faLand(-BJ.vy);}}/* 自分で跳べる高さより上から落ちたときだけ傷む */
  {const d=BJ.y-VEH.y0;for(const p of dust)if(p.bj)p.y-=d;}VEH.y=BJ.y;const e=Math.min(1,dt*5);VEH.pitch+=(0-VEH.pitch)*e;VEH.roll+=(0-VEH.roll)*e;return R;};}
const bjRock=()=>{const a=hitRock(VEH.x,VEH.z,VEH.h);return a==='岩'||a==='残骸';};
function bjSound(k){try{const N=SND.N;if(SND.on&&N&&N.ac.state==='running'&&N.B.step)sndHit(N.B.step,N.eng,.6+.6*k,.62);}catch(e){}}

/* ---- 踏み切りから着地までの体の形（踏み切りは作者の指示 2026-12-25「二脚のジャンプの踏切の瞬間のリアルさを」） ----
   沈む（BJ.w）：踏み切る足を体の下へ運びながら腰を落とし、前を少し下げる
   蹴る（BJK.tp 秒）：踏み切る足は、脚が伸びきるまで地面に残る。かかとが上がり、つま先で押す。反対のひざは高く振り上げ、車体の前が上がる
   空中：蹴った足は後ろへ流れ、前の足は曲げて運ぶ。着地の前に下へ伸ばし、着いたら腰を沈める */
const bjS=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const bjPush=()=>BJ.lk?bjS(BJ.t/BJK.tp):1;
const bjDepth=()=>Math.min(bjLen()*.22,lwRange().up*.75);
bjLeg=G=>{if(wlRec())return null;const len=bjLen();
  if(BJ.w>0){const p=1-BJ.w/BJ.wt;return{k:0,ph:BJ.ph0+(BJ.ph1-BJ.ph0)*p,wide:1,yf:-99,yr:-99,toe:0};}
  if(!BJ.air)return null;const P=bjPush(),up=clamp((BJ.t-(BJ.lk?BJK.tp*.7:0))/.16,0,1),dn=BJ.vy<0?clamp((BJ.y-groundH(VEH.x,VEH.z))/(len*.5),0,1):1,tk=bjTuck();
  return{k:up,ph:BJ.ph1+.295*P,wide:1+.45*up,yf:tk*(BJ.lk?1.25-.25*up:up)*(BJ.lk?P:1)*dn-(1-dn)*len*.1,yr:up>0||!BJ.lk?-len*.5*(1-up)+tk*.5*up*dn-(1-dn)*len*.1:-99,toe:(BJ.lk?.95*P*(1-.35*up):.35*up)*dn};};
{const _o=legOffUpdate;legOffUpdate=function(){const r=_o.apply(this,arguments);if(!bipWalk())return r;
  if(BJ.w>0)return r-bjDepth()*bjS(1-BJ.w/BJ.wt);if(BJ.air)return BJ.lk?r-bjDepth()*(1-bjPush()):r;
  return BJ.land>0?r-Math.min(bjLen()*.2,lwRange().up*.6)*Math.sin(Math.PI*Math.min(1,BJ.land))*Math.min(1,BJ.land*1.4):r;};}
// 車体の前の上げ下げ（見た目だけ）
bjNose=()=>{if(!DRIVE.on||CBREC||!bipWalk())return 0;let a=0;if(BJ.w>0)a=-.045*bjS(1-BJ.w/BJ.wt);else if(BJ.air)a=BJ.lk?-.045+.145*bjPush()-.1*bjS((BJ.t-BJK.tp)/.35)-.035*clamp(-BJ.vy/20,0,1):-.035*clamp(-BJ.vy/20,0,1);else if(BJ.land>0)a=-.035*bjS(BJ.land);return a*FRONT;};
// 蹴った所・着いた所の土ぼこり
function bjPuff(n,kick){if(!(TN.dstK>0))return;const G=legGeom(),F=lwFeet(),i=(((BJ.ph1%1)+1)%1)>.55?1:0;F.forEach((f,m)=>{const q=G.pts[m];if(kick&&((q.r+(q.s>0?0:1))%2)!==i)return;for(let k=0;k<n;k++){const a=Math.random()*6.28,r=Math.random()*.9;
  dust.push({bj:1,x:f[0]+Math.cos(a)*r-(kick?FRONT*Math.random()*1.2:0),y:.15+Math.random()*.35,z:f[1]+Math.sin(a)*r,r:(.16+Math.random()*.3)*TN.dstR,a:TN.dstA,life:1.1+Math.random()*.4});}});}
KEYACTS.splice(KEYACTS.findIndex(a=>a[0]==='strR')+1,0,['jump','ジャンプ（二脚で運転中）','u','そのほか',1]);loadKeys();
{const _s=startDrive;startDrive=function(){if(!DRIVE.on)bjReset();return _s.apply(this,arguments);};}
{const _s=stopDrive;stopDrive=function(){bjReset();return _s.apply(this,arguments);};}
{const _v=vehUiReset;vehUiReset=function(){bjReset();return _v.apply(this,arguments);};}

/* ---- 丸いジャンプボタン（配置案1を作者が選択 2026-12-25）。二脚で運転しているときだけ、右の親指の所（カメラのボタンの上）に出す。文字なし。空中では暗くする ---- */
{const b=document.createElement('button');b.id='bJump';b.type='button';b.title='ジャンプ';b.setAttribute('aria-label','ジャンプ');b.hidden=true;
  b.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><path class="f" d="M20 10h18l8 6v8H20z"/><path d="M27 24l-2 11-11 6-6-5M39 24l11 8-2 11h9"/><path class="g" d="M20 56h24"/></svg>';document.body.appendChild(b);
  const go=()=>{BJ.want=.3;},up=()=>{HELD.delete('jump');b.classList.remove('on');};
  b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId);}catch(x){}go();b.classList.add('on');});
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up);
  b.addEventListener('click',e=>{if(!e.detail)go();});b.addEventListener('contextmenu',e=>e.preventDefault());
  let k='';setInterval(()=>{const s=DRIVE.on&&bjOn()&&!CITYUI.open?(BJ.air||BJ.w>0?2:1):0;if(s===k)return;k=s;b.hidden=!s;b.classList.toggle('air',s===2);if(!s)up();},80);
  const st=document.createElement('style');st.textContent=`
#bJump{position:fixed;right:14px;bottom:268px;width:72px;height:72px;min-height:0;padding:0;border-radius:50%;z-index:5;background:rgba(24,20,17,.88);border:3px solid #ffb04a;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#bJump[hidden]{display:none}#bJump svg{display:block;width:100%;height:100%;pointer-events:none}#bJump path{fill:none;stroke:#ffb04a;stroke-width:6;stroke-linejoin:round;stroke-linecap:round}#bJump .f{fill:#ffb04a;stroke-width:3}#bJump .g{stroke-width:4}
#bJump.on{background:#ffb04a}#bJump.on path{stroke:#2a1a08}#bJump.on .f{fill:#2a1a08}#bJump.air{opacity:.45}#bJump:focus-visible{outline:3px solid #ffd24a}
body.short #bJump{width:66px;height:66px;bottom:176px}
@media (max-width:560px){body.drv:not(.tst) #bJump{width:68px;height:68px;bottom:192px}}
@media (max-width:385px){body.drv:not(.tst) #bJump{bottom:230px}}
/* 試験場の縦画面は、下が試験の小窓なので上に出す。射撃の試験の縦画面は場所がないので出さない */
@media (max-width:560px){body.tst #bJump{width:68px;height:68px;bottom:auto;top:236px}body.cbt #bJump{display:none}}
body.basing #bJump,body:has(#hudCam.op,#hudSky.op) #bJump{visibility:hidden}`;document.head.appendChild(st);}
