/* ==== 足先が車輪の脚（車輪脚・とげ殻の車輪の脚）の走り方（作者の指示 2026-12-25） ====
   ・平地：脚は振らず、足先の車輪を進む向きへ回して、タイヤの車両と同じように走る。横移動・その場の旋回も、車輪がその向きを向く
   ・タイヤで進めない所（段差・急な坂・大きな凹凸・歩く方が倍以上速い所）：脚で歩く。車輪は止めて足の代わりにする
   ・切り替えたら、しばらく（WLT.keep 秒）は同じ動きを続け、平地が WLT.flat 秒続いたら車輪に戻る
   ・歩くときの速さは、ふつうの多脚の8割（drive.js の MVG.lwalk.sk）。足先に別の物を付けたときは車輪がないので、ふつうの多脚になる */
const WLT={keep:4,flat:3};
const WL={walk:false,t:99,ok:0,r:1,drv:false,k:0,a:{},s:{},M:{}};
wlOn=()=>{if(!legMode())return false;const c=legCfg(),T=LEGT[c.t];return!!T&&T.foot==='wheel'&&!T.bip&&(c.toe||'std')==='std';};
wlRoll=()=>!WL.walk;
function wlReset(){WL.walk=false;WL.t=99;WL.ok=0;WL.r=1;WL.k=0;WL.a={};WL.s={};WL.M={};}
// 車輪・歩き、それぞれの走りの値。今の動きは変えない
function wlM(walk,load){const w=WL.walk,c=MVC;WL.walk=walk;MVC=WL.M[walk]||null;try{return WL.M[walk]=mvState(load);}finally{WL.walk=w;MVC=c;}}
function wlGo(walk){if(WL.walk===walk)return;WL.walk=walk;WL.t=0;WL.ok=0;MVC=null;}
// 荒れた所では、車輪で走っていても、同じ車体のふつうの多脚より遅くする（0.1mの荒れから効き始め、0.3mで多脚の9割まで）
{const _m=mvState;mvState=function(){const M=_m.apply(this,arguments);if(M.k!=='lroll'||M.wl)return M;M.wl=1;const v0=M.v;
  M.v=(c,d,h,m,o)=>{const v=v0(c,d,h,m,o),u=clamp(((h||0)-.1)/.2,0,1);if(!u||M.crawl)return v;const x=wlM(true,M.load).v(c,d,h,m)/MVG.lwalk.sk*.9;return v<=x?v:v+(x-v)*u;};return M;};}
// 運転の1コマごとに、今の地面で車輪と歩きのどちらが向くかを見る
function wlTick(dt){WL.t+=dt;if(VEH.tip||!(Math.hypot(VEH.v||0,VEH.vs||0)>MVW*3))return; // 止まっている間・つかえている間は数えない
  const s=mvSurf(surfAt(VEH.x,VEH.z)),h=VEH._rg||0,d=Math.abs(VEH._mv?VEH._mv.d:0),A=wlM(false),B=wlM(true),r=A.v(s.c,d,h,s.k)/Math.max(1,B.v(s.c,d,h,s.k));
  WL.r+=(r-WL.r)*Math.min(1,dt*2); // 小さなでこぼこ1つで変わらないよう、ならして見る
  if(!WL.walk){if(WL.t>WLT.keep&&WL.r<.5)wlGo(true);return;}
  WL.ok=WL.r>1&&h<A.step*.7&&d<A.climb(s.c,s.k)*.7?WL.ok+dt:0;if(WL.t>WLT.keep&&WL.ok>WLT.flat)wlGo(false);}
{const _s=driveStep;driveStep=function(dt){if(!wlOn())return _s.apply(this,arguments);wlTick(dt);WL.drv=true;try{return _s.apply(this,arguments);}finally{WL.drv=false;}};}
// 車輪で進めないと分かったら、止まらずに脚で歩く。運転中でないとき（標識の下見など）は、脚で越えられるかだけを答える
const wlTry=f=>function(){const b=f.apply(this,arguments);if(!b||b.k==='over'||!wlOn()||WL.walk)return b;
  if(WL.drv){wlGo(true);return f.apply(this,arguments);}
  const c=MVC;WL.walk=true;MVC=null;try{return f.apply(this,arguments);}finally{WL.walk=false;MVC=c;}};
mobBlock=wlTry(mobBlock);lwBlock=wlTry(lwBlock);
{const _s=startDrive;startDrive=function(){if(!DRIVE.on)wlReset();return _s.apply(this,arguments);};}
{const _s=stopDrive;stopDrive=function(){wlReset();MVC=null;return _s.apply(this,arguments);};}
{const _v=vehUiReset;vehUiReset=function(){wlReset();return _v.apply(this,arguments);};}

/* ---- 描く：車輪の向きと回り ---- */
// 1コマ分。足先ごとに、進んだ向き（前後・横・旋回を合わせた物）へ車輪を向けて転がす。返すのは歩く割合
const wlRec=()=>!!LZREC||(typeof CBREC!=='undefined'&&!!CBREC);
wlSet=function(G,dx,dz,dH,dt){if(wlRec())return 0;WL.k+=((WL.walk?1:0)-WL.k)*Math.min(1,dt*5);if(WL.k<.004)WL.k=0;if(WL.k>.996)WL.k=1;
  const D=Math.PI/180,r=(G.fh||1)*(G.toeS||1),R=G.rl+G.reach;for(const q of G.pts){const k=q.x+','+q.z,a=(q.a||0)*D,fx=q.x+Math.sin(a)*R*FRONT,fz=q.z+q.s*(G.ro+(G.under?0:G.out)+Math.cos(a)*R),X=dx-dH*fz,Z=dz+dH*fx,m=Math.hypot(X,Z);
    let A=WL.a[k]||0,t=A;if(WL.walk)t=0;else if(m>.002){t=Math.atan2(Z,X);
      // 車輪は前にも後ろにも転がるので、近い方の向きを使う（まっすぐ走るときは0に戻る）
      if(t>Math.PI/2+.2||(t>Math.PI/2-.2&&A<0))t-=Math.PI;else if(t<-Math.PI/2-.2||(t<-Math.PI/2+.2&&A>0))t+=Math.PI;}
      if(!WL.walk&&Math.abs(t)<.5)t+=clamp(t*13,-.45,.45)*(1-Math.abs(t)/.5); // 走りながら曲がるときは、実際の角度だと小さくて見えないので大きく切って見せる
    A+=clamp(t-A,-5*dt,5*dt);WL.a[k]=A;WL.s[k]=((WL.s[k]||0)+(X*Math.cos(A)+Z*Math.sin(A))/r*(1-WL.k))%(Math.PI*2);}
  return WL.k;};
wlYaw=q=>{if(wlRec()){const G=legGeom();return[0,LZREC?0:travel/((G.fh||1)*(G.toeS||1))];}const k=q.x+','+q.z;return[WL.a[k]||0,WL.s[k]||0];};

/* ---- 右の車両データ：表は車輪で走るときの値。歩くときの値を下に足す ---- */
{const _m=mvSide;mvSide=function(){if(!wlOn())return _m.apply(this,arguments);const w=WL.walk,c=MVC;WL.walk=false;MVC=null;let h;try{h=_m.apply(this,arguments);}finally{WL.walk=w;MVC=c;}
  const B=wlM(true),v=mvVis(),row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
  return h+row('歩くときの速さ',[1,2,4].map(i=>Math.round(B.v(i)*v)).join('・')+' km/h')+row('歩いて越えられる凹凸',B.step.toFixed(1)+' mまで')+row('歩いて登れる坂',Math.round(B.climb(1))+'°')+'<div style="color:var(--dim);font-size:12px;margin:2px 0">・歩く速さは、固い地面・岩場・泥の順。タイヤで進めない所だけ歩きます</div>';};}
