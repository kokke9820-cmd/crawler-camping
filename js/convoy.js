'use strict';
/* ==== 隊：複数の車両で旅をする（作者の決定 2027-01-01「全部Aで進めて」） ==== 第1段階「一緒に走る」
   ・隊の中心は、主人公の乗る車両（VEH）。ほかの車両は CVY.L に並べ、荒野では組み立てた形の写し（CVY.U。js/arena.js の arUnit と同じ作り）を走らせる
   ・速さ・坂・曲がりやすさは、自分で運転するときと同じ仕組みを組み立てのときに測った表（js/race.js の rcCapture）。燃料も同じ計算で、車両ごとに減る
   ・走るときの役割 rl：f 追従・l 先行・g 護衛・p 守られる・w 待つ。並べない所（崖・岩・水・街の中）では、全員が主人公の車両の通った跡を1列でたどる
   ・車両の中身は、基地に停めた車両と同じ入れ物（crawlerBaseB）。ここに置くのは {id,n,rl,q 燃料など,p 待っている場所,c 預けた街}。旅の保存の crawlerBase の V に入れる
   ・人は乗組員の名簿（crawlerCrew）に、乗っている車両 cv と操縦者の印 cd を付けて書く。名簿は1つなので、途中で止まっても人が消えたり増えたりしない。ほかの車両の人は crew から外して CVY.C に置く
   ・食べ物・飲料水・給料・体調は隊で1つ（cvAll で、計算の間だけ1つの名簿に戻す）
   読む順番：js/base-park.js・js/arena.js・js/race.js の rcCapture を使うが、rcCapture を包むので、js/race.js の後（いちばん最後） */
const CVY={L:[],C:[],U:[],M:new Map(),T:[],S:0,all:0,busy:0,max:4,off:0,t:0,sv:0,cap:0};
const CVR={f:'追従',l:'先行',g:'護衛',p:'守られる',w:'待つ'};
const cvE=id=>CVY.L.find(e=>e.id===id),cvIn=()=>CVY.L.filter(e=>!e.c),cvMan=id=>CVY.C.filter(c=>c.cv===id),cvDrv=id=>CVY.C.find(c=>c.cv===id&&c.cd);
/* ---------- 保存と名簿 ---------- */
cvJson=()=>CVY.L.length?CVY.L:undefined;
cvMen=()=>CVY.all?[]:CVY.C;cvOut=()=>CVY.all?CVY.C.length:0;
// 計算の間だけ、隊の全員を1つの名簿にする
function cvAll(f){if(CVY.all||!CVY.C.length)return f();const n=CVY.C.slice();CVY.all=1;crew.push(...n);try{return f();}finally{cvApart(n);}}
function cvApart(n){let out=0;for(const c of n){const i=crew.indexOf(c);if(i>=0)crew.splice(i,1);else{CVY.C=CVY.C.filter(x=>x!==c);/* 名簿から降りた人 */out=1;}}CVY.all=0;if(out)cvLost();}
let cvLost=()=>{}; // 操縦者が降りた車両の始末（js/convoy-men.js）
if(!BUILDMODE&&!TOURMODE){
 CVY.L=(BA.V0||[]).filter(e=>e&&typeof e.id==='string').map(e=>Object.assign(e,{n:String(e.n||'車両'),rl:CVR[e.rl]?e.rl:'f',q:e.q&&typeof e.q==='object'?e.q:null}));
 for(let i=crew.length-1;i>=0;i--){const c=crew[i];if(!c.cv)continue;if(c.hero||!cvE(c.cv)){delete c.cv;delete c.cd;/* 車両が見つからない人は、主人公の車両へ */continue;}crew.splice(i,1);CVY.C.unshift(c);}
 // 操縦者がいない車両は、乗っている人の1人目を操縦者にする
 for(const e of CVY.L)if(!cvDrv(e.id)){const c=cvMan(e.id)[0];if(c)c.cd=1;}
 const wrap=(g,s)=>{const f=g();s(function(){const A=arguments,t=this;return cvAll(()=>f.apply(t,A));});};
 wrap(()=>lifeTick,f=>lifeTick=f);wrap(()=>hireCrew,f=>hireCrew=f);wrap(()=>hireCands,f=>hireCands=f);wrap(()=>ecLearn,f=>ecLearn=f);wrap(()=>quitters,f=>quitters=f);wrap(()=>bwBoard,f=>bwBoard=f);wrap(()=>rtPut,f=>rtPut=f);wrap(()=>cyBack,f=>cyBack=f);/* 番号が重ならないように */
 {const s=suHas;suHas=w=>s(w)||CVY.C.some(c=>c.id===w);}
}
/* ---------- 形を用意する ---------- 1台ずつ、間に画面を返しながら */
{const r0=rcCapture;rcCapture=function(){const o=r0.apply(this,arguments);if(CVY.cap){const M=mvState();o.mu=M;o.en=engList().map(e=>{const d=ENGINES[e.t];return{k:d.fuel==='none'?'':d.fuel,d};});o.fc=fuelCap();o.jf=.7+.25*Math.min(1.4,jobE('driver'));}return o;};}
function cvBuild(r,e){const I=INV,A=JOBST.active;let R=null;
 // 重さと燃料は、その車両の積荷で測る。燃料が切れていても、走りの表は燃料のあるときの値で作る
 INV=Object.assign({},r.inv);if(e&&e.q)Object.assign(INV,e.q);for(const k of['fuel','heavy'])INV[k]=Math.max(INV[k]||0,.3);JOBST.active=[];CVY.cap=1;AR.build=1;CB.hold=1;
 try{R=cbBuildOpp({data:r.d,name:r.name});}finally{AR.build=0;CB.hold=0;CVY.cap=0;INV=I;JOBST.active=A;}
 if(R){for(const q of R.VS.rot||[])q.parts=null;R.VS={dpan:R.VS.dpan,rot:R.VS.rot};arPack(R);}return R;}
const cvRdy=()=>DRIVE.on&&!BUILDMODE&&!TOURMODE&&!TC.on&&!AR.on&&!RCE.on&&!FA.on&&!TSV.over&&!TSV.lock&&(!CITYUI.open||CVU.on/* 隊を組む画面では、速さと燃料を出すために形を用意する */),cvOn=()=>cvRdy()&&!CITYUI.open;
async function cvLoad(){if(CVY.busy)return;CVY.busy=1;let n=0;try{for(const e of cvIn()){if(!DRIVE.on||CVY.M.has(e.id))continue;const B=BAB.U.get(e.id);if(!B||!B.r||typeof B.r.d!=='string')continue;await arWait(60);if(!cvRdy()||CB.building||BAV.busy)break;const R=cvBuild(B.r,e);n++;if(R)CVY.M.set(e.id,R);else e.bad=1;}
 }catch(x){console.warn('隊の用意',x);}finally{if(n){buildVehicle();calcStats();GLdirty=true;GLtrackKey='';}CVY.busy=0;}cvSync();}
function cvFree(id){const R=CVY.M.get(id);if(R){cbFreeOpp(R);CVY.M.delete(id);}CVY.U=CVY.U.filter(U=>U.e.id!==id);}
// 一覧に合わせて、走らせる車両をそろえる
function cvSync(){for(const id of[...CVY.M.keys()]){const e=cvE(id);if(!e||e.c)cvFree(id);}for(const e of cvIn()){if(CVY.U.some(U=>U.e===e)||!CVY.M.has(e.id)||!cvDrv(e.id))continue;const R=CVY.M.get(e.id),U=arUnit(R,1),r=BAB.U.get(e.id).r;Object.assign(U,{e,ally:1,cvy:1,name:e.n,hid:1,ht:0,s:null,go:0,st:0,sx:0,sz:0,wl:9});try{U.dmg=cbD(JSON.parse(r.d).CFG.dmg||{z:{},c:{}});}catch(x){}
  if(!e.q){e.q={};for(const k of['fuel','heavy','oil','coal'])if(r.inv&&r.inv[k]>0)e.q[k]=r.inv[k];}CVY.U.push(U);}
 CVY.U=CVY.U.filter(U=>!U.e.c&&CVY.L.includes(U.e));}
/* ---------- 通った跡 ---------- 3mごとの点。s＝通しの長さ。下がったときは、点を戻す */
function cvTrail(){const T=CVY.T,n=T.length,t=T[n-1];if(!t){T.push([VEH.x,VEH.z,CVY.S]);return;}const d=Math.hypot(VEH.x-t[0],VEH.z-t[1]);if(d>90){/* 運ばれた・街を出た */CVY.T=[[VEH.x,VEH.z,CVY.S]];for(const U of CVY.U)if(U.e.rl!=='w')U.hid=1,U.s=null;return;}
 if(n>1&&(VEH.v||0)<-.2){const p=T[n-2];if(Math.hypot(VEH.x-p[0],VEH.z-p[1])<Math.hypot(t[0]-p[0],t[1]-p[1])){T.pop();CVY.S=p[2];return;}}
 if(d>=3){CVY.S+=d;T.push([VEH.x,VEH.z,CVY.S]);if(T.length>900)T.splice(0,200);}}
// 跡の先頭（今の場所）の長さ
const cvHead=()=>{const t=CVY.T[CVY.T.length-1];return t?t[2]+Math.hypot(VEH.x-t[0],VEH.z-t[1]):0;};
// 長さ s の所。跡より後ろは、跡の始まりの向きにまっすぐのばす
function cvAt(s){const T=CVY.T,n=T.length;if(!n)return[VEH.x,VEH.z];if(s>=T[n-1][2]){const t=T[n-1],l=Math.hypot(VEH.x-t[0],VEH.z-t[1]),u=l>.01?Math.min(1,(s-t[2])/l):1;return[t[0]+(VEH.x-t[0])*u,t[1]+(VEH.z-t[1])*u];}
 if(s<=T[0][2]){const[a,b]=n>1?[T[0],T[1]]:[[VEH.x-fwdW()[0],VEH.z-fwdW()[1]],[VEH.x,VEH.z]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=(s-T[0][2])/l;return[T[0][0]+(b[0]-a[0])*k,T[0][1]+(b[1]-a[1])*k];}
 let i=0,j=n-1;while(j-i>1){const m=i+j>>1;T[m][2]<=s?i=m:j=m;}const a=T[i],b=T[j],u=(s-a[2])/(b[2]-a[2]||1);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
// 車両にいちばん近い跡の長さ。前の値の近くだけを探し、離れていれば全部から探す
function cvNear(U){const T=CVY.T;let b=1e9,s=0;const go=(lo,hi)=>{for(let i=0;i<T.length;i++){if(T[i][2]<lo||T[i][2]>hi)continue;const a=T[i],q=T[i+1]||[VEH.x,VEH.z,cvHead()],x=q[0]-a[0],z=q[1]-a[1],l=x*x+z*z,u=l?clamp(((U.x-a[0])*x+(U.z-a[1])*z)/l,0,1):0,d=Math.hypot(U.x-a[0]-x*u,U.z-a[1]-z*u);if(d<b){b=d;s=a[2]+(q[2]-a[2])*u;}}};
 if(U.s!=null)go(U.s-25,U.s+60);if(b>40){b=1e9;go(-1e9,1e9);}if(T.length&&s<=T[0][2]+.01)s-=b;/* 跡の始まりより後ろにいる */U.s=s;U.off=b;return s;}
/* ---------- どこを走るか ---------- */
const cvF=()=>{const[x,z]=fwdW();return Math.atan2(z,x);};
// そこに立てるか：段差・急な坂・岩・水・街
function cvOk(U,x,z){const h=groundH(x,z);if(Math.abs(h-VEH.y)>7||chkWater(x,z)||wdAt(x,z)>.5||cityAt(x,z)||suIn(x,z))return false;const r=Math.max(3,U.hl*.7);if(Math.max(Math.abs(groundH(x+r,z)-groundH(x-r,z)),Math.abs(groundH(x,z+r)-groundH(x,z-r)))/(2*r)>Math.tan(Math.min(28,U.rv.lim*.7)*Math.PI/180))return false;return!obstNear(x,z,U.hw+1.5).some(o=>Math.hypot(o.x-x,o.z-z)<o.r+U.hw+1);}
// 役割ごとの場所。並べないときは null（＝跡をたどる）
function cvSlot(U,i,v){const[hl,hw]=CVY.hf,a=CVY.h,c=Math.cos(a),s=Math.sin(a),at=(f,r)=>[VEH.x+c*f-s*r,VEH.z+s*f+c*r];
 if(U.e.rl==='g'){const sd=U.e.sd||(i%2?-1:1),n=U.e.sd?CVY.U.filter(q=>q.e.rl==='g'&&q.e.sd===sd).indexOf(U):i>>1,p=at(-n*(U.hl*2+6),sd*(hw+U.hw+4+v*.03)),m=at(-n*(U.hl*2+6),sd*(hw+U.hw+4)*.6);return cvOk(U,...p)&&Math.abs(groundH(...m)-VEH.y)<6?p:null;}
 if(U.e.rl==='l'){const d=hl+U.hl+16+i*(U.hl*2+8)+v*.35;for(const k of[0,.3,-.3,.6,-.6]){const C=Math.cos(k),S=Math.sin(k),p=at(d*C,d*S),m=at(d*C*.5,d*S*.5);if(cvOk(U,...p)&&cvOk(U,...m))return p;}}return null;}
function cvPlan(dt){const v=Math.abs(VEH.v||0),h=cvF();CVY.hf=vehHalf();CVY.h=CVY.h==null?h:cbWrap(CVY.h+clamp(cbWrap(h-CVY.h),-1.6*dt,1.6*dt));const A=CVY.U.filter(U=>U.e.rl!=='w'&&!U.dry),no=CVY.town=cityAt(VEH.x,VEH.z)?1:0;let gi=0,li=0;
 for(const U of A){if(U.e.rl==='g'||U.e.rl==='l'){const i=U.e.rl==='g'?gi++:li++;if((U.wk=(U.wk||0)-dt)<=0){const p=no?null:cvSlot(U,i,v);if(p){U.ok=(U.ok||0)+1;U.wk=.25;}else{U.ok=0;U.wk=.8;}U.fr=(U.ok||0)>=(U.fr?1:3);/* 並べる所がしばらく続いたら、列から出る */}U.pq=U.fr?cvSlot(U,i,v)||U.pq:null;if(!U.pq)U.fr=false;}else{U.fr=false;U.pq=null;}}
 // 跡をたどる車両は、守られる・護衛・先行・追従の順に1列
 const K={p:0,g:1,l:1,f:2},Q=A.filter(U=>!U.fr).sort((a,b)=>K[a.e.rl]-K[b.e.rl]);let g=CVY.hf[0];for(const U of Q){U.gap=g+U.hl+4+v*.24;g=U.gap+U.hl;}}
/* ---------- 1台の動き ---------- */
let cvSlow,cvSpd=()=>[0,'']; // 隊の速さ：いちばん遅い車両の［時速, 名前（主人公の車両なら空）］
const cvSkill=e=>{const c=cvDrv(e.id);return c?(.7+.25*Math.min(1.4,(.6+.2*skillLv(c,'driver'))*workMul(c)+(c.job==='driver'?0:-.1))):.7;};
function cvCar(U,dt){const R=U.rv,fr=U.front,V=Math.abs(U.v)/MVW,hl=U.hl,s=surfAt(U.x,U.z),fx=Math.cos(U.h)*fr,fz=Math.sin(U.h)*fr,vl=VEH.v||0,va=Math.abs(vl);let tx=U.x+fx,tz=U.z+fz,tv=0,e=0;
 if(U.e.rl!=='w'&&!U.dry){const s0=cvNear(U);
  if(U.fr&&U.pq){const c=Math.cos(CVY.h),n=Math.sin(CVY.h),dx=U.pq[0]-U.x,dz=U.pq[1]-U.z,f=dx*c+dz*n,d=Math.hypot(dx,dz);e=d;
   if(va<1.5){/* 主人公の車両が止まっている：着いたら止まる。少しのずれでは動き直さない */if(d<(U.go?3.5:9)){U.go=0;}else{U.go=1;tx=U.pq[0];tz=U.pq[1];tv=Math.min(45,3+d*.6);}}
   else{U.go=1;const k=Math.max(10,hl*1.6+V*MVW*.9);tx=U.pq[0]+c*k;tz=U.pq[1]+n*k;if(f<-1)tv=Math.max(0,va+f*.6);else tv=va+Math.min(f*.7,26);if(d>40&&f>0){tx=U.pq[0]+c*va;tz=U.pq[1]+n*va;}}}
  else{const H=cvHead(),g=H-U.gap;e=g-s0;const k=Math.max(6,hl*1.25+V*MVW*.7);
   if(va<.6&&Math.abs(e)<(U.go?1.2:5)&&U.off<12)U.go=0;else{U.go=1;tv=Math.max(0,(vl>0?va:0)+clamp(e*.75,-40,28));if(e<-3&&va<8&&U.off<8){/* 主人公の車両が下がってきた：跡を戻る */tv=-Math.min(7,1+(-e-3)*.6);}
    const[a,b]=cvAt(tv<0?s0-k:Math.min(Math.max(s0+k,CVY.T[0][2]),H));tx=a;tz=b;if(tv>0)tv=Math.max(tv,U.off>14?10:3);}}}
 // よける：岩と、ほかの隊の車両と、主人公の車両
 let ax=tx-U.x,az=tz-U.z,al=Math.hypot(ax,az)||1;ax/=al;az/=al;const see=Math.min(45,hl+6+V*MVW*1.3);let turn=0,slow=1;
 if(tv>.3){const ob=(x,z,r,ov)=>{const dx=x-U.x,dz=z-U.z,f=dx*ax+dz*az,q=-dx*az+dz*ax,w=r+U.hw+1.2;if(f<-1||f-r>see||Math.abs(q)>=w)return;const t=Math.atan2(w-Math.abs(q)+.4,Math.max(2,f))*(q>0?-1:1);if(Math.abs(t)>Math.abs(turn))turn=t;const u=f-r-hl;if(u<5&&ov<tv)slow=Math.min(slow,clamp(u/5,.15,1));};
  if(U.fr||U.off>6)for(const o of obstNear(U.x+ax*see*.5,U.z+az*see*.5,see*.5+4))ob(o.x,o.z,o.r,0);
  if(U.fr||va<2||U.off>6){const[h1,w1]=CVY.hf,c=Math.cos(VEH.h),n=Math.sin(VEH.h);for(const k of[-1,0,1]){const m=k*Math.max(0,h1-w1);ob(VEH.x+c*m,VEH.z+n*m,w1,va);}}
  for(const o of CVY.U)if(o!==U&&!o.hid){const m=Math.max(0,o.hl-o.hw);for(const k of[-1,0,1])ob(o.x+Math.cos(o.h)*m*k,o.z+Math.sin(o.h)*m*k,o.hw,Math.abs(o.v));}}
 turn=clamp(turn,-1.2,1.2);const th=Math.atan2(az,ax)+turn,er=tv<0?cbWrap(Math.atan2(-az,-ax)-Math.atan2(fz,fx)):cbWrap(th-Math.atan2(fz,fx));
 if(U.back>0){U.back-=dt;tv=-5;}
 const gh=(a,b)=>groundH(U.x+a,U.z+b),sg=U.v<-.1?-1:1,ff=gh(fx*hl,fz*hl),bb=gh(-fx*hl,-fz*hl),dg=Math.atan((ff-bb)/(2*hl))*180/Math.PI*sg,gc=gh(0,0),bp=Math.max(0,Math.abs(gc-(gh(fx*2.5,fz*2.5)+gh(-fx*2.5,-fz*2.5))/2)),k=cvSkill(U.e)/R.jf,vm=rcVmax(R,s,dg,bp)*k;
 let want=Math.min(Math.abs(tv)/MVW,vm*(tv<0?.45:1))*clamp(1.25-Math.abs(er)*.9,.3,1)*slow*Math.sign(tv);
 if(!tv)want=0;if(R.dead&&!U.dry)want=0;if(Math.abs(er)>1.7&&R.piv)want=0;
 {const up=Math.abs(want)>V&&want*U.v>=0,a=(up?R.pull(V,Math.max(1,vm))*1.15:R.brk)*dt*MVW;U.v+=clamp(want*MVW-U.v,-a,a);if(!want&&Math.abs(U.v)<.05)U.v=0;}
 {const ym=rcYaw(R,s,V,1)*(tv||Math.abs(U.v)>.3?1:0),w=clamp(er*2.4,-ym,ym)*(tv<0&&!R.piv?1:1),a=Math.max(.35,ym)*3.6*dt;U.om+=clamp(w-U.om,-a,a);if(U.back>0)U.om*=.9;U.h=cbWrap(U.h+U.om*dt);}
 const x0=U.x,z0=U.z;U.x+=Math.cos(U.h)*fr*U.v*dt;U.z+=Math.sin(U.h)*fr*U.v*dt;
 // 岩にめり込まない。車体の前・まん中・後ろの3か所で見る
 if(!U.nc||(U.nc-=dt)<0){U.nc=.25;U.ob=obstNear(U.x,U.z,hl+8);}for(const o of U.ob||[]){const r=o.r+U.hw*.9;for(const t of[-1,0,1]){const m=Math.max(0,hl-U.hw)*t,A=U.x-o.x+fx*m,B=U.z-o.z+fz*m,E=Math.hypot(A,B)||1;if(E<r){const p=Math.min(r-E,4*dt+.02);U.x+=A/E*p;U.z+=B/E*p;U.v*=1-Math.min(1,dt*2);}}}
 if(chkWater(U.x,U.z)&&!chkWater(x0,z0)&&!chkWater(VEH.x,VEH.z)){U.x=x0;U.z=z0;U.v=0;}
 const m=Math.hypot(U.x-x0,U.z-z0);if(m>1e-4)cvBurn(U,m,dg,bp,s);
 cvAnim(U,dt);rcPose(U,dt);
 if(Math.abs(U.v)>7&&Math.random()<dt*9)CB.fx.push({x:U.x-fx*hl,y:U.y+.3,z:U.z-fz*hl,r:.6,gr:2,col:[.74,.62,.46],a:.32,life:1,max:1,vy:.5});
 cvStuck(U,dt,tv,e);}
function cvAnim(U,dt){if(!U.frames)return;const dh=U._h0==null?0:cbWrap(U.h-U._h0);U._h0=U.h;const mv=U.v*dt,tn=Math.abs(dh)*U.W*.5;U.trav+=mv*U.front;if(U.lg){U.ph+=legAdv(U,Math.abs(mv)+tn,dt);U.still=Math.abs(mv)+tn>.06*dt?0:U.still+dt;}const k=U.lg?(U.still>.4?U.N:Math.floor(((U.ph%1)+1)%1*U.N)%U.N):Math.floor((((U.trav/U.P)%1)+1)%1*U.N)%U.N;U.ops=legOp(U,k);}
// 動けないとき：3秒で少し下がり、それでもだめで、画面の外にいるか大きく離れたら、跡の上に出直す
const cvSeen=U=>{try{return arSee(U,M4.mul(VPm,worldMatrix()))&&Math.hypot(U.x-VEH.x,U.z-VEH.z)<350;}catch(e){return false;}};
function cvStuck(U,dt,tv,e){if(U.e.rl==='w'||U.dry)return;const d=Math.hypot(U.x-VEH.x,U.z-VEH.z);if(Math.abs(tv)<1){U.st=0;U.sx=U.x;U.sz=U.z;}else if(Math.hypot(U.x-U.sx,U.z-U.sz)>3){U.sx=U.x;U.sz=U.z;U.st=0;U.bn=0;}else{U.st+=dt;if(U.st>3+(U.bn||0)*3&&(U.bn||0)<2){U.bn=(U.bn||0)+1;U.back=1.6;}}
 if(d>500||(U.st>9||d>220)&&d>45&&!cvSeen(U)){U.hid=1;U.s=null;U.ht=0;}}
// 出直す：跡の上か、主人公の車両の後ろのあいている所
function cvPut(U,dt){if((U.ht-=dt)>0)return;U.ht=.4;const H=cvHead(),g=U.gap||CVY.hf[0]+U.hl+6,T=CVY.T,free=(x,z)=>!CVY.U.some(o=>o!==U&&!o.hid&&Math.hypot(o.x-x,o.z-z)<o.hl+U.hl+1)&&Math.hypot(VEH.x-x,VEH.z-z)>CVY.hf[0]+U.hl+1;let p=null,a=cvF();
 if(U.e.rl==='w'&&U.e.p){p=[U.e.p[0],U.e.p[1]];a=U.e.p[2];}
 else{for(const k of[0,10,20,35,55])if(T.length>1&&H-g-k>=T[0][2]){const q=cvAt(H-g-k),r=cvAt(H-g-k+4);if(free(...q)){p=q;a=Math.atan2(r[1]-q[1],r[0]-q[0]);break;}}
  if(!p&&!CVY.town)for(const r of[g,g+12,g+25,g+45])for(const k of[Math.PI,2.7,-2.7,2.2,-2.2,1.6,-1.6,1,-1]){const q=[VEH.x+Math.cos(a+k)*r,VEH.z+Math.sin(a+k)*r];if(!p&&free(...q)&&cvOk(U,...q))p=q;}}
 if(!p)return;U.x=p[0];U.z=p[1];U.h=U.front>0?a:cbWrap(a+Math.PI);U.y=groundH(...p);U.v=U.e.rl==='w'?0:Math.max(0,VEH.v||0)*.8;Object.assign(U,{om:0,vy:0,pt:0,rl:0,hid:0,s:null,st:0,bn:0,back:0,go:0,sx:p[0],sz:p[1],fr:false,ok:0,_h0:null,ob:null,nc:0});}
/* ---------- 燃料 ---------- */
function cvBurn(U,m,d,bp,surf){const M=U.rv.mu,q=U.e.q,v=Math.max(.05,Math.abs(U.v)/MVW);if(!M||!q)return;const s=mvSurf(surf),f=M.use(s.c,d,bp,s.k,v),h=m/1000/v*M.F;let run=0,any=0;
 for(const E of U.rv.en){if(!E.k||E.d.fuel==='rad'){if(E.d.hp>0)run=1;/* 蓄電池は走る力にならない */continue;}any=1;const k=E.k==='heavy'&&!(q.heavy>.0005)?'oil':E.k;if(!(q[k]>.0005))continue;run=1;q[k]=Math.max(0,q[k]-engBurn(E.d,f)*h);}
 if(any&&!run){U.dry=1;toast(`${U.name}の燃料がなくなり、止まりました。そばに止まると、燃料を分けられます`);baSave();}}
// その車両が主に使う燃料［種類, 入る量, 今の量］。重油の車両は液体の入れ物、石炭の車両は小口の荷台に積む。燃料の要らない車両は null
function cvFk(e){const M=CVY.M.get(e.id);if(!M)return null;const r=(BAB.U.get(e.id)||{}).r,c=r&&r.cap||{},q=e.q||{},K=M.rv.en.map(x=>x.k);return K.includes('fuel')&&M.rv.fc>0?['fuel',M.rv.fc,q.fuel||0]:K.includes('heavy')&&c.liquid>0?['heavy',c.liquid,(q.heavy||0)+(q.oil||0)]:K.includes('coal')&&c.small>0?['coal',c.small,q.coal||0]:null;}
const cvMy=k=>k==='fuel'?fuelCap():engList().some(x=>ENGINES[x.t].fuel===k)?pvCap()[k==='coal'?'small':'liquid']:0;
// 止まっている間に分け合う：残りが4分の1を切った車両へ、4割より多く持つ車両から、4分の1になるまで
function cvShare(dt){if(Math.abs(VEH.v||0)>.5)return;const G={};for(const U of CVY.U){if(U.hid||Math.abs(U.v)>.5||Math.hypot(U.x-VEH.x,U.z-VEH.z)>80)continue;const f=cvFk(U.e);if(f)(G[f[0]]=G[f[0]]||[]).push({a:f[2],c:f[1],U,put:n=>{U.e.q=U.e.q||{};U.e.q[f[0]]=Math.max(0,(U.e.q[f[0]]||0)+n);},n:U.name});}
 for(const k in G){const A=G[k],c0=cvMy(k);if(c0>0)A.push({a:INV[k]||0,c:c0,put:n=>INV[k]=Math.max(0,(INV[k]||0)+n),n:'主人公の車両'});
 for(const o of A){if(o.a/o.c>=.25)continue;const g=A.filter(q=>q!==o&&q.a/q.c>.4).sort((a,b)=>b.a/b.c-a.a/a.c)[0];if(!g)continue;const n=Math.min(o.c*.25-o.a,g.a-g.c*.4,.02*dt+o.c*.02*dt);if(!(n>0))continue;g.a-=n;o.a+=n;g.put(-n);o.put(n);CVY.sv=Math.max(CVY.sv,20);
  if(o.U&&o.U.dry&&o.a>o.c*.03){o.U.dry=0;toast(`${g.n}から${o.n}へ、燃料を分けています`);}}}}
// 先行の車両は、主人公より先に生き物を見つけて知らせる。同じ群れは1回だけ
function cvScout(dt){if((CVY.sc=(CVY.sc||0)-dt)>0)return;CVY.sc=1;for(const U of CVY.U){if(U.e.rl!=='l'||U.hid||U.dry)continue;const A=HU.L.filter(O=>!O.dead&&!O.cvs&&O.K&&O.K.n&&Math.hypot(O.x-U.x,O.z-U.z)<260);if(!A.length)continue;let b=null,bd=1e9;for(const O of A){O.cvs=1;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(d<bd){bd=d;b=O;}}if(bd<90)continue;const n=A.filter(O=>O.K===b.K).length,a=Math.abs(cbWrap(Math.atan2(b.z-VEH.z,b.x-VEH.x)-cvF())),s=Math.sin(Math.atan2(b.z-VEH.z,b.x-VEH.x)-cvF())>0?'右':'左';toast(`先行の${U.name}が${a<.5?'前方':a<2.2?s:'後方'} 約${Math.round(bd/10)*10}mに${b.K.n}${n>1?n+'頭':''}を見つけました`);CVY.sc=8;return;}}
/* ---------- 1コマ ---------- */
const cvWant=()=>BAB.ok&&!CVY.busy&&cvIn().some(e=>!CVY.M.has(e.id)&&!e.bad&&cvDrv(e.id)&&BAB.U.has(e.id)); // まだ形のない車両がある
function cvTick(dt){if(!cvIn().length){if(CVY.U.length)CVY.U=[];return;}if((CVY.t-=dt)<=0){CVY.t=1;if(cvWant())cvLoad();else cvSync();}
 if(!CVY.U.length)return;cvTrail();cvPlan(dt);for(const U of CVY.U){if(U.e.rl==='w'&&U.e.p&&Math.hypot(U.e.p[0]-VEH.x,U.e.p[1]-VEH.z)>1200){U.hid=1;continue;}if(U.hid)cvPut(U,dt);else cvCar(U,dt);}
 cvShare(dt);cvScout(dt);if((CVY.sv+=dt)>25){CVY.sv=0;baSave();}}
{const d0=driveUpdate;driveUpdate=function(dt){const r=d0.apply(this,arguments);if(CVY.L.length&&cvOn()){const t=dt*(typeof timeScale!=='undefined'?timeScale:1),n=clamp(Math.ceil(t/.035),1,14);if(t>0)try{for(let q=0;q<n;q++)cvTick(t/n);}catch(e){if(!CVY.er){CVY.er=1;console.error('隊',e);}}}return r;};
 const s0=stopDrive;stopDrive=function(){const on=DRIVE.on,r=s0.apply(this,arguments);if(on&&!DRIVE.on){for(const U of CVY.U){U.hid=1;U.s=null;}CVY.T=[];if(CVY.L.length)baSave();}return r;};
 // 隊の速さは、いちばん遅い車両に合わせる。少しだけ下げて、遅れた車両が追い付けるようにする
 const e0=spEsc;cvSlow=function(v){let n='';if(CVY.U.length&&cvRdy()){const c=surfAt(VEH.x,VEH.z);for(const U of CVY.U)if(U.e.rl!=='w'&&!U.dry&&!U.rv.dead){const q=Math.max(5,rcVmax(U.rv,c,0,0)*cvSkill(U.e)/U.rv.jf*.93);if(q<v){v=q;n=U.e.n;}}}return[v,n];};cvSpd=()=>cvSlow(Math.min(e0(),VEH._mv&&VEH._mv.top?VEH._mv.top*TN.drvV:1e9));spEsc=function(){return cvSlow(e0.apply(this,arguments))[0];};}
cvCars=()=>cvOn()?CVY.U.filter(U=>!U.hid):[];
/* ---------- 描く ---------- 近くは部品ごとの形、遠くは停めた車両と同じ1つにまとめた形 */
const cvMat=U=>M4.mul(M4.tr(U.x,U.y,U.z),M4.mul(M4.ry(-U.h),M4.mul(M4.rz(U.pt||0),M4.rx(U.rl||0))));
function cvDraw(sky){const A=CVY.U.filter(U=>!U.hid&&U.ops);if(!A.length)return;const WM=worldMatrix(),PV=M4.mul(VPm,WM),o=CB.opp,sp=cbSprites,lm=[.5,.75,1][LAND.q!=null?LAND.q:2]||1;cbSprites=()=>{};try{for(const U of A){if(!arSee(U,PV))continue;const d=Math.hypot(...[0,1,2].map(i=>WM[i]*U.x+WM[4+i]*U.y+WM[8+i]*U.z+WM[12+i]-eye[i])),B=BAB.U.get(U.e.id);if(d>2600)continue;
  if(d>(55+U.hl*3)*lm&&B&&B.r&&B.r.g){const q=d>700*lm?2:d>280*lm?1:0;mtMesh(B,q);setMainCommon(sky);useMain(sky.light,true);pvMesh(B,q,M4.mul(WM,cvMat(U)));continue;}CB.opp=U;FARL=farLv(U);cbDraw(sky);}}finally{FARL=0;CB.opp=o;cbSprites=sp;}setMainCommon(sky);useMain(sky.light,true);if(!o&&CB.fx.length&&!HU.L.length&&!SF.on)cbSprites(WM);}
{const v0=drawVehBody;drawVehBody=function(sky,t,main){const r=v0.apply(this,arguments);if(main&&CVY.U.length&&!CBREC&&!CB.building&&cvOn())cvDraw(sky);return r;};
 const h0=hsShadow;hsShadow=function(v,cas,R){h0(v,cas,R);if(!CVY.U.length||!cvOn()||landTC())return;const P=LAND.PD;gl.useProgram(P.p);for(const U of CVY.U){if(U.hid||Math.hypot(U.x-VEH.x,U.z-VEH.z)>R+60)continue;const B=BAB.U.get(U.e.id);if(!B||!B.r||!B.r.g)continue;const m=mtMesh(B,cas===1?2:1);gl.uniformMatrix4fv(P.u.uModel,false,cvMat(U));gl.bindVertexArray(m.tri.vao);gl.drawArrays(gl.TRIANGLES,0,m.tri.count);}};
 // 弾も相手もいないときも、砂ぼこりを消していく
 const c0=cbStep;cbStep=function(dt){const r=c0.apply(this,arguments);if(dt>0&&CVY.U.length&&cvOn()&&!CB.opp&&!HU.L.length&&!SF.on&&!SFA.U&&CB.fx.length){for(const f of CB.fx){f.life-=dt;f.y+=(f.vy||0)*dt;f.r+=(f.gr||0)*dt;}CB.fx=CB.fx.filter(f=>f.life>0);}return r;};}
