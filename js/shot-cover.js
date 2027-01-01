'use strict';
/* ==== 弾が、残骸と停止中の車両に当たる ==== 作者の指示 2027-01-01「砲撃が別の車両の残骸や停止中の車両にぶつかるようにし、遮蔽物として扱ったりできるようにする」
   ・弾を止める物：大破した車両・止まっている車両（敵も味方も）・荒野の車両の残骸・基地に停めた車両・見回りの二脚。走っている車両は、今までどおり通り抜ける
   ・当たる形は、ねらわれたときと同じ（js/vehicle.js の cbRay。脚の車両は、脚のすき間を抜ける）
   ・止まっている敵に当たれば、その敵が傷む。味方・残骸・停めた車両は、弾を止めるだけで傷まない
   ・見通し（waLos）もさえぎる。まっすぐ飛ぶ武器は撃たず、迫撃砲とミサイルは越えて撃つ（地形と同じ決まり）
   ほかのファイルから使う物：
     SHC.list()          今、弾を止める物の一覧。形は js/arena-map.js の AMAP.C と同じ {x,z,y,c,s,l,w,H,r,hl,hw,h} に、O＝車両（荒野の残骸などは null）
     SHC.ray(p,q,A,B)    p から q までの線が最初に当たる物 {t:割合, b:一覧の1つ, hit} か null。A・B＝数えない車両（撃つ車両とねらう相手）
     SHC.see(p,q,A,B)    間に何もなければ true。p・q は荒野の位置 [x,y,z]
   弾・体の当たり・大空洞・レール砲のファイルの後に読む */
const SHC={v:.5/* これより遅ければ止まっている m/秒 */,key:null,L:[]};
// 車両1台の箱。止まっていなければ null。機械のハマガニは、動きが v に出ないので数えない
const shcCar=(U,live)=>!U||U.gone||U.cr||!U.hl||live&&Math.abs(U.v||0)>=SHC.v?null:{O:U,x:U.x,y:U.y,z:U.z,h:U.h,c:Math.cos(U.h),s:Math.sin(U.h),l:U.hl,w:U.hw,H:U.H,r:Math.hypot(U.hl,U.hw),hl:U.hl,hw:U.hw};
const shcBox=(x,y,z,h,l,w,H)=>({O:null,x,y,z,h,c:Math.cos(h),s:Math.sin(h),l,w,H,r:Math.hypot(l,w),hl:l,hw:w});
// 荒野の車両の残骸：かたまりごとの高さを、形から1回だけ測る
function shcWreck(s){if(s._shc)return s._shc;const W=rkWreck(s),k=s.r/19,c=Math.cos(s.ang),n=Math.sin(s.ang),y=groundH(s.x,s.z),o=[];for(const[a,b,r]of W.c){const Y=[];for(const f of W.F)for(const v of f.v)if(Math.hypot(v[0]-a,v[2]-b)<r)Y.push(v[1]);if(!Y.length)continue;Y.sort((p,q)=>p-q);const H=Y[Y.length*.9|0]*k;if(H>.6)o.push(shcBox(s.x+(a*c-b*n)*k,y,s.z+(a*n+b*c)*k,s.ang,r*k*.85,r*k*.85,H));}return s._shc=o;}
SHC.list=()=>{const k=ANIMT+(AR.on?AR.t:0);if(SHC.key===k)return SHC.L;SHC.key=k;const L=SHC.L=[],add=b=>{if(b)L.push(b);};
  if(AR.on){for(const U of AR.U)add(shcCar(U,arLive(U)));return L;}
  if(!DRIVE.on||TC.on)return L;for(const U of SF.U.concat(SFA.U||[],SFX))add(shcCar(U,arLive(U)));
  try{for(const s of sitesNear(VEH.x,VEH.z,900))if(s.kind==='wreck')L.push(...shcWreck(s));
   for(const b of pvSp())if(Math.hypot(b.x-VEH.x,b.z-VEH.z)<900)for(const[s,v]of pvAll(b)){const p=pkAt(s,v),r=p&&pvR(v);if(r){const q=r.box,a=(q[0]+q[3])/2,e=(q[2]+q[5])/2,c=Math.cos(p.h),n=Math.sin(p.h);L.push(shcBox(p.x+a*c-e*n,p.y,p.z+a*n+e*c,p.h,(q[3]-q[0])/2,(q[5]-q[2])/2,q[4]));}}
   if(BBL.c)for(const g of gwAll())if(!(Math.abs(g.v||0)>=SHC.v)){const w=g.J.hip[2]+.9;L.push(shcBox(g.x,g.y,g.z,g.h,w,w,g.J.wst[1]+2));}
  }catch(e){if(!SHC.err){SHC.err=1;console.warn('弾を止める物',e);}}
  return L;};
const shcIn=(b,p)=>{const x=p[0]-b.x,z=p[2]-b.z;return p[1]<b.y+b.H&&p[1]>b.y-1&&Math.abs(x*b.c+z*b.s)<b.l&&Math.abs(z*b.c-x*b.s)<b.w;};
// 1つの物に当たるか。車両は、ねらわれたときと同じ形で見る
let shcRay0=()=>null;
function shcHit(b,p,q){let h;if(b.O){const o=CB.opp;CB.opp=b.O;try{h=shcRay0({x:p[0],y:p[1],z:p[2],to:b.O},q);}finally{CB.opp=o;}}
  else{const T={hl:b.l,hw:b.w,H:b.H,FY:0,x:b.x,y:b.y,z:b.z,h:b.h},o=CB.opp;CB.opp=T;try{h=shcRay0({x:p[0],y:p[1],z:p[2],to:T},q);}finally{CB.opp=o;}}
  return h;}
SHC.ray=(p,q,A,B,skip)=>{const L=SHC.list();if(!L.length)return null;let R=null;const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],d2=dx*dx+dz*dz,ln=Math.hypot(dx,dy,dz)||1,y0=Math.min(p[1],q[1]);
  for(const b of L){if(b.O&&(b.O===A||b.O===B)||y0>b.y+b.H||skip&&skip.includes(b.O||b.x))continue;const u=b.x-p[0],v=b.z-p[2],t=d2>1e-9?clamp((u*dx+v*dz)/d2,0,1):0,a=u-dx*t,e=v-dz*t;if(a*a+e*e>(b.r+.3)**2)continue;
    const h=shcHit(b,p,q);if(!h)continue;const k=Math.hypot(h.p[0]-p[0],h.p[1]-p[1],h.p[2]-p[2])/ln;if(!R||k<R.t)R={t:k,b,hit:h};}return R;};
SHC.see=(p,q,A,B)=>!SHC.ray(p,q,A,B,SHC.list().filter(b=>shcIn(b,p)).map(b=>b.O||b.x));
/* ---- 弾と光線 ---- ねらう相手より手前に物があれば、そちらに当たったことにする */
{const _r=cbRay;shcRay0=_r;cbRay=function(s,p1){const h=_r.apply(this,arguments);if(!s.W||s.W.k==='claw')return h;const p=[s.x,s.y,s.z];if(!SHC.list().length)return h;
   if(!s._shc)s._shc=SHC.L.filter(b=>shcIn(b,p)).map(b=>b.O||b.x);/* 砲口が物に入り込んでいるときは、その物では止めない */
   const g=SHC.ray(p,p1,s.from,s.to,s._shc);if(!g||h&&Math.hypot(h.p[0]-p[0],h.p[1]-p[1],h.p[2]-p[2])<=g.t*Math.hypot(p1[0]-p[0],p1[1]-p[1],p1[2]-p[2]))return h;
   return Object.assign({},g.hit,{shc:g.b});};
 // 止まっている敵か（撃った側から見て）
 const foe=(s,O)=>{if(!O||!arLive(O))return false;if(AR.on)return!!(s.from&&s.from.side&&O.side&&s.from.side!==O.side);return SF.st==='fight'&&SF.U.includes(O)&&(s.mine&&s.from===cbMe()||!!(s.from&&s.from.ally));};
 const _v=cbResolve;cbResolve=function(s,hit){const b=hit&&hit.shc;if(!b)return _v.apply(this,arguments);const O=b.O;
   if(foe(s,O)){const t=Object.assign({},s,{to:O}),h=Object.assign({},hit);delete h.shc;if(AR.on||s.from.ally)return arAs(O,s.from,()=>_v(t,h));const o=CB.opp;CB.opp=O;try{return _v(t,h);}finally{CB.opp=o;}}
   // 止めるだけ
   const d=s.vx==null?cbDirW(hit):null,q=d?Object.assign({},s,{vx:d[0],vy:d[1],vz:d[2]}):s,P=hit.p;if(GF.wall(q,P))return;const he=/he|mortar|missile/.test(s.W.k);
   CB.fx.push({x:P[0],y:P[1],z:P[2],r:he?1.2:.35,gr:he?2.8:1,col:he?[.4,.36,.32]:[1,.85,.5],a:.8,life:he?1.2:.2,max:he?1.2:.2,vy:.6,add:he?0:1});};
 // 車両の中の向きを、荒野の向きに
 const cbDirW=h=>{const a=cbToW(h.TS,[0,0,0]),b=cbToW(h.TS,h.dl);return[b[0]-a[0],b[1]-a[1],b[2]-a[2]];};}
/* ---- 見通し ---- 地面・岩と同じ考え方（js/weapon-aim.js の waLos）に足す */
{const _w=waLos;waLos=function(own,m,TV,TS,hl){const o=_w.apply(this,arguments);if(o._sh===o.t||typeof DPZ!=='undefined'&&DPZ.on)return o;o._sh=o.t;const L=SHC.list();if(!L.length)return o;
   const sk=L.filter(b=>shcIn(b,m)).map(b=>b.O||b.x),c=TS.y+(TV.H+TV.cl)/2,g=SHC.ray(m,[TS.x,c,TS.z],own,TV,sk);if(!g)return o;
   o.vis=Math.min(o.vis,SHC.ray(m,[TS.x,TS.y+TV.H*.95,TS.z],own,TV,sk)?0:1);const b=g.b,d=Math.hypot(TS.x-m[0],TS.z-m[2])||1,u=clamp(((b.x-m[0])*(TS.x-m[0])+(b.z-m[2])*(TS.z-m[2]))/d/d,0,1),y=b.y+b.H;
   if(u>.03&&u<.97)o.need=Math.max(o.need,(y-(m[1]+(c-m[1])*u)+4)/(u*(1-u)));if(!o.top||(y-m[1])/Math.max(1,d*u)>(o.top[1]-m[1])/Math.max(1,Math.hypot(o.top[0]-m[0],o.top[2]-m[2])))o.top=[b.x,y,b.z];return o;};}
WAT.hill='地形や物のかげに隠れている';
