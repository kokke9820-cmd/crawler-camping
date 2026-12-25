/* ==== 二脚の勢いとジャンプ（作者の指示 2026-12-25「動き出しの加速を少し遅く。一方で加速し出すと勢いがつき、段差や高低差、ジャンプなどもできるように」） ====
   ・加速：止まった所からはゆっくり、速さがのるほど強く踏み出す（BJK.a0 → BJK.a1 倍）
   ・勢い mo（0〜1）：速く走り続けるとたまり、遅くなると抜ける。勢いがあるほど、高い段差・急な坂を駆け上がり、高く跳べる
   ・ジャンプ：前の岩・段差・溝を見つけ、跳んで越えられるときだけ自分で跳ぶ。地面が急に落ちる所では、そのまま宙に出る。キー（U）でも跳べる
   ・跳べる高さは、脚の長さ・勢い・足回りにかかる重さで決まる。家・壁・大岩・水・町の境は跳び越えない
   ・履帯の足の二足は歩かないので、対象にしない */
const BJK={g:36,a0:.5,a1:1.6,h0:.3,h1:.75,see:.5,min:22,cool:.35,fol:14};
const BJ={air:false,y:0,vy:0,t:0,mo:0,land:0,cd:0,scan:0,flt:null,drv:false,ph:0,T:1,n:0,top:0};
const bjOn=()=>!!bipWalk()&&!VEH.tip;
function bjReset(){Object.assign(BJ,{air:false,vy:0,t:0,mo:0,land:0,cd:0,scan:0,flt:null,n:0,top:0});}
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
function bjPlan(v,v0,y0){const [fx,fz]=fwdW(),s=Math.sign(v)||1,hl=L/2,tk=bjTuck()*.75,M=mvState();v=Math.abs(v);
  for(let t=.06;t<1.8;t+=.06){const d=v*t*s,y=y0+v0*t-BJK.g*t*t/2,X=VEH.x+fx*d,Z=VEH.z+fz*d,a=groundH(X+fx*hl*s,Z+fz*hl*s),g=groundH(X,Z);
    if(a>y+tk)return false;if(y<=g&&v0*t<BJK.g*t*t){if(bjHit(X,Z,null))return false;const b=groundH(X-fx*hl*s,Z-fz*hl*s);return Math.atan((a-b)/L)*180/Math.PI<M.climb(mvSurf(surfAt(X,Z)).c);}
    if(bjHit(X,Z,Math.max(y,g)+tk))return false;}
  return true;}
function bjGo(vy){BJ.air=true;{const p=lwPose();BJ.y=Math.max(VEH.y,p?p.y:-1e9);}BJ.vy=vy;BJ.t=0;BJ.top=0;BJ.n++;BJ.T=Math.max(.3,(vy+Math.sqrt(vy*vy+2*BJK.g*.5))/BJK.g);BJ.ph=Math.round((LEGST.ph||0)*2)/2+.02;}
const bjV0=()=>Math.sqrt(2*BJK.g*bjH(BJ.mo));
// 走りながら前を見て、跳ぶか・宙に出るかを決める
function bjLook(){const v=Math.abs(VEH.v),kmh=v/MVW;if(BJ.cd>0||kmh<BJK.min||VEH.v<=0)return;const [fx,fz]=fwdW(),D=v*BJK.see+L/2,st=Math.max(3,D/18);let s0=0;
  const _s=mobBlock0;for(let s=st;s<=D&&!s0;s+=st){const X=VEH.x+fx*s,Z=VEH.z+fz*s,b=_s(X,Z,1);if(b&&b.k!=='over'||hitRock(X,Z,VEH.h))s0=s;}
  if(s0){const v0=bjV0();if(bjPlan(v,v0,VEH.y))bjGo(v0);return;}
  // 地面が、跳び出した体より速く落ちていく所（尾根・段の縁）
  const g=t=>groundH(VEH.x+fx*v*t,VEH.z+fz*v*t),g0=g(0),vy=clamp((g0-g(-.1))/.1,-30,12),y=t=>g0+vy*t-BJK.g*t*t/2;if(g(.3)<y(.3)-1.2&&g(.5)<y(.5)-1.2&&bjPlan(v,vy,g0))bjGo(vy);}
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
  const M=mvState(),r=Math.abs(VEH.v)/MVW/Math.max(1,M.v(1)),m=clamp((r-.2)/.45,0,1);BJ.mo+=(m-BJ.mo)*Math.min(1,dt*(m>BJ.mo?2:2.5));BJ.cd-=dt;BJ.land=Math.max(0,BJ.land-dt*2.6);
  if(!BJ.air){if(HELD.has('jump')&&BJ.cd<=0&&!CITYUI.open)bjGo(bjV0());else if((BJ.scan-=dt)<=0){BJ.scan=.05;bjLook();}}
  BJ.drv=true;if(BJ.air)BJ.flt=BJ.y+bjTuck();
  const v1=VEH.v;let R;try{R=_s.apply(this,arguments);}finally{BJ.drv=false;BJ.flt=null;}
  // 二脚は脚で地面を追うので、速く走っても体が地面から遅れて浮いて見えないよう、高さを早く合わせる（ほかの車両は今までどおり）
  if(!BJ.air){if(!VEH.tip&&Math.abs(VEH.v)>MVW*10){const p=lwPose();if(p)VEH.y+=(p.y-VEH.y)*Math.min(1,dt*BJK.fol);}return R;}
  if(VEH.tip){bjReset();return R;}
  if(v1>0&&VEH.v>v1*.5)VEH.v=v1; // 空中では、加速も減速もしない
  BJ.t+=dt;BJ.vy-=BJK.g*dt;BJ.y+=BJ.vy*dt;const p=lwPose(),g=p?p.y:groundH(VEH.x,VEH.z);BJ.top=Math.max(BJ.top,BJ.y-g);
  if(BJ.y<=g&&BJ.vy<=g-BJ.y+8){
    if(hitRock(VEH.x,VEH.z,VEH.h)&&BJ.vy<0&&bjRock()){BJ.y=g;BJ.vy=bjV0()*.7;BJ.t=0;VEH.v=Math.max(VEH.v,MVW*20);} // 岩の上に落ちたら、踏んでもう一度跳ぶ
    else{const k=clamp(-BJ.vy/36,0,1);BJ.air=false;BJ.cd=BJK.cool;BJ.land=.35+.65*k;VEH.v*=1-.1*k;BJ.y=g;bjSound(k);}}
  VEH.y=BJ.y;const e=Math.min(1,dt*5);VEH.pitch+=(0-VEH.pitch)*e;VEH.roll+=(0-VEH.roll)*e;return R;};}
const bjRock=()=>{const a=hitRock(VEH.x,VEH.z,VEH.h);return a==='岩'||a==='残骸';};
function bjSound(k){try{const N=SND.N;if(SND.on&&N&&N.ac.state==='running'&&N.B.step)sndHit(N.B.step,N.eng,.6+.6*k,.62);}catch(e){}}

/* ---- 脚の形：空中で前後に開き、着地の前に下へ伸ばす。着地で腰を沈める ---- */
bjLeg=G=>{if(!BJ.air||wlRec())return null;const len=bjLen(),up=clamp(BJ.t/.14,0,1),dn=BJ.vy<0?clamp((BJ.y-groundH(VEH.x,VEH.z))/(len*.5),0,1):1;return{k:up,ph:BJ.ph,wide:1+.5*up,y:bjTuck()*up*dn-(1-dn)*len*.1};};
{const _o=legOffUpdate;legOffUpdate=function(){const r=_o.apply(this,arguments);return BJ.land>0&&!BJ.air&&bipWalk()?r-Math.min(bjLen()*.2,lwRange().up*.6)*Math.sin(Math.PI*Math.min(1,BJ.land))*Math.min(1,BJ.land*1.4):r;};}
KEYACTS.splice(KEYACTS.findIndex(a=>a[0]==='strR')+1,0,['jump','ジャンプ（二脚で運転中）','u','そのほか',1]);loadKeys();
{const _s=startDrive;startDrive=function(){if(!DRIVE.on)bjReset();return _s.apply(this,arguments);};}
{const _s=stopDrive;stopDrive=function(){bjReset();return _s.apply(this,arguments);};}
{const _v=vehUiReset;vehUiReset=function(){bjReset();return _v.apply(this,arguments);};}
