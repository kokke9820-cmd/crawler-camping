'use strict';
/* ==== 戦闘試験の闘技場に置く地形（作者の指示 2026-12-30「試験場に起伏や遮蔽の岩やがれきを置けるようにする」） ====
   ・置く物は4つ：丘・くぼみ・岩・がれき。それぞれ小・中・大
   ・丘とくぼみは地面の高さそのものを変える。車両の傾きも、弾が地面で止まるのも、丘に隠れた相手を撃たないのも、荒野と同じ仕組みがそのまま働く
   ・岩とがれきは、体どうしの当たり（js/body-hit.js）に「動かない箱」として入れる。車両も生き物も通れず、弾は止まる。見通しもさえぎる
   ・自動の車両は、味方や残骸と同じ考え方（js/arena-ai.js）で、岩とがれきをよける
   形は、荒野の岩（js/ruins.js の rkStone）と小さなかけら（js/wreck.js の WKJ）を使う。画面は別のファイル
   AMAP.L＝置いた物の一覧 {k:種類, u,v:闘技場の真ん中からの場所 m, s:大きさ 0〜2, a:向き, q:形の番号 0〜1} */
const AMK={hill:{n:'丘',r:[15,26,38],h:[4.5,8.5,13]},dip:{n:'くぼみ',r:[13,21,30],h:[-2.4,-4.2,-6.5]},rock:{n:'岩',r:[4,7,11],h:[5,8.5,13]},rub:{n:'がれき',r:[5,8,12],h:[3.2,5,7.5]}};
const AMAP={L:[],G:[],C:[],P:[],ver:0,cv:-1,mesh:null,mv:-1,max:60};
const AMJ=[0,1,2,3,5]; // がれきに使うかけら（WKJ の番号）。すき間だらけの鉄塔・窓枠・小屋は、弾を止める物に見えないので使わない
// 一覧を入れ替える。置いた物は、壁から離れた中だけに入れる
function amClean(L){return (L||[]).filter(o=>o&&AMK[o.k]&&isFinite(o.u)&&isFinite(o.v)).slice(0,AMAP.max).map(o=>{const s=clamp(o.s|0,0,2),r=AMK[o.k].r[s],m=ARE.R-8-(o.k==='rock'||o.k==='rub'?r:r*.5);let u=+o.u,v=+o.v;for(let i=0;i<3;i++){const[d,n]=arOct(u,v);if(d>m){u-=n[0]*(d-m);v-=n[1]*(d-m);}}return{k:o.k,u,v,s,a:+o.a||0,q:clamp(+o.q||0,0,.999)};});}
function amSet(L){AMAP.L=amClean(L);
  AMAP.G=AMAP.L.filter(o=>o.k==='hill'||o.k==='dip').map(o=>({u:o.u,v:o.v,r:AMK[o.k].r[o.s],h:AMK[o.k].h[o.s],q:o.q}));AMAP.ver++;AMAP.C=[];AMAP.cv=-1;TER.dirty=true;LAND.dirty=1;}
// 岩とがれきの形を作り、当たる形を、その形の本当の大きさから決める。l・w＝前後と左右の半分、H＝高さ、r＝弾を見るときの外まわり
function amCov(){if(!TC.loc||AMAP.cv===AMAP.ver)return;AMAP.cv=AMAP.ver;AMAP.C=[];AMAP.P=[];const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c;for(const o of AMAP.L){if(o.k!=='rock'&&o.k!=='rub')continue;const K=AMK[o.k],x=X+o.u,z=Z+o.v,rk=o.k==='rock',c=Math.cos(o.a),s=Math.sin(o.a),y0=groundH(x,z),q={x,z,r:K.r[o.s],h:K.h[o.s],s:o.q,rot:o.a,b:rk?'dune':'',big:false,ore:null/* 鉱石の筋は付けない（掘れる岩と間違えないように） */};let F;
    if(rk){q.st=o.q<.7?'boulder':'slab';F=rkStone(q,gsRockY(q,1),1);}else{q.s=(AMJ[Math.floor(o.q*AMJ.length)]+.5)/RKJ.length;F=rkJunk(q,gsRockY(q,1));}
    AMAP.P.push(partOf(F));const A=[],B=[],Y=[];for(const f of F)for(const v of f.v)Y.push(v[1]-y0);const pc=(L,k)=>{L.sort((a,b)=>a-b);return L[Math.min(L.length-1,L.length*k|0)];},H=Math.max(1.5,pc(Y,.985));
    for(const f of F)for(const v of f.v)if(v[1]-y0>Math.min(1.2,H*.25)){const a=v[0]-x,b=v[2]-z;A.push(a*c+b*s);B.push(b*c-a*s);}
    if(!A.length)continue;/* とても低いがれき：かげにならず、乗り越えられる（当たりの大きさが出せず、近くの車両の位置が壊れて消えていた） */
    const e=rk?.02:.04,a0=pc(A,e),a1=pc(A,1-e),b0=pc(B,e),b1=pc(B,1-e),l=(a1-a0)/2,w=(b1-b0)/2,ma=(a0+a1)/2,mb=(b0+b1)/2;
    AMAP.C.push({am:1,o,x:x+ma*c-mb*s,z:z+ma*s+mb*c,h:o.a,c,s,l,w,H,y:y0,rk,r:Math.hypot(l,w)*(rk?.75:.95),hl:Math.max(l,w),hw:Math.min(l,w),v:0,vx:0,vz:0,K:{cl:0}});}}
/* ---------- 地面 ---------- */
const amH=(u,v)=>{let h=0;for(const o of AMAP.G){const a=u-o.u,b=v-o.v,d2=a*a+b*b;if(d2>o.r*o.r*1.5)continue;const d=Math.sqrt(d2)/(o.r*(1+(vnoise(u*.07+o.q*50,v*.07,137)-.5)*.3));if(d<1){const t=.5+.5*Math.cos(d*Math.PI);h+=o.h*t;}}return h;};
{const g=arenaH;arenaH=function(u,v){const h=g(u,v);return AMAP.G.length?h+amH(u-ARE.c,v-ARE.c):h;};
 // 岩とがれきの根元は、地面を少し暗くして、置いただけに見えないようにする
 const c=arenaCol;arenaCol=function(u,v){const q=c(u,v);if(!AMAP.L.length)return q;let k=1;for(const o of AMAP.L){const r=AMK[o.k].r[o.s],d=Math.hypot(u-ARE.c-o.u,v-ARE.c-o.v);if(o.k==='rock'||o.k==='rub'){if(d<r*1.7)k*=1-.3*smooth01((r*1.7-d)/(r*.8));}else if(d<r){const t=.5+.5*Math.cos(d/r*Math.PI);k*=o.k==='dip'?1-.16*t:1+.05*t;}}return k===1?q:q.map(e=>e*k);};
 const n=tcKey;tcKey=()=>n()+(TC.kind==='arena'?'#'+AMAP.ver:'');}
/* ---------- 描く ---------- */
function amBuild(){if(!AMAP.mesh)AMAP.mesh=mkMesh();fillMesh(AMAP.mesh,AMAP.P,{});AMAP.P=[];AMAP.mv=AMAP.ver;}
{const _c=courseDraw;courseDraw=function(WM){_c.apply(this,arguments);if(TC.on&&TC.kind==='arena'&&AMAP.L.length){amCov();if(!AMAP.C.length)return;if(AMAP.mv!==AMAP.ver)amBuild();drawMesh(AMAP.mesh,WM);}};
 const _l=arLeave;arLeave=function(){const r=_l.apply(this,arguments);if(AMAP.mesh){freeMesh(AMAP.mesh);AMAP.mesh=null;AMAP.mv=-1;}AMAP.C=[];AMAP.P=[];AMAP.cv=-1;return r;};
 // 並べ終わったら、岩やがれきに重なった物を外へずらす
 const _d=arLoad;arLoad=async function(){amCov();const r=await _d.apply(this,arguments);if(r)amOut();return r;};}
function amOut(){for(const O of arAll())if(!(O.K&&O.K.mk))for(let k=0;k<4;k++){let hit=0;for(const c of AMAP.C){const m=Math.max(O.hl,O.hw)+1.5,d=aiSd(c,O.x,O.z);if(d>=m)continue;let a=O.x-c.x,b=O.z-c.z,l=Math.hypot(a,b);if(l<.5){a=0;b=1;l=1;}O.x+=a/l*(m-d);O.z+=b/l*(m-d);hit=1;}if(!hit)break;arKeep(O,O.hl+2);O.y=groundH(O.x,O.z);}}
/* ---------- 弾 ---------- 進む分の線が、岩やがれきに入るか。戻り値＝入る所までの割合（入らなければ 2） */
function amRay(p,q){let m=2;for(const c of AMAP.C){const dx=q[0]-p[0],dz=q[2]-p[2],R=c.r+1;if(Math.min(p[0],q[0])>c.x+R||Math.max(p[0],q[0])<c.x-R||Math.min(p[2],q[2])>c.z+R||Math.max(p[2],q[2])<c.z-R||Math.min(p[1],q[1])>c.y+c.H)continue;
    const L=Math.hypot(dx,dz,q[1]-p[1]),n=clamp(Math.ceil(L/.7),1,60);for(let i=1;i<=n;i++){const t=i/n;if(t>=m)break;if(amIn(c,p[0]+dx*t,p[1]+(q[1]-p[1])*t,p[2]+dz*t)){m=t;break;}}}return m;}
// 上へ行くほど細くなる形で見る
function amIn(c,x,y,z){const e=(y-c.y)/c.H;if(e>=1)return false;const k=e<=0?1:Math.sqrt(1-e*e*.8);const a=x-c.x,b=z-c.z,p=(a*c.c+b*c.s)/(c.l*k),q=(b*c.c-a*c.s)/(c.w*k);return c.rk?p*p+q*q<1.1:Math.abs(p)<1&&Math.abs(q)<1;}
// 弾が当たる物があるか・その点が物の中か（4つの戦場では js/arena-land.js が、場所の表で見る）
let amAny=()=>AMAP.C.length>0,amAt=(x,y,z)=>AMAP.C.some(c=>amIn(c,x,y,z));
{const _s=cbShotStep;cbShotStep=function(s,dt){if(!AR.on||!amAny())return _s.apply(this,arguments);const p=[s.x,s.y,s.z];if(s._am==null)s._am=amAt(...p)?1:0;/* 岩に寄せた砲口から出た弾は、岩の外へ出るまで止めない */
   if(s._am){if(!amAt(...p))s._am=0;return _s.apply(this,arguments);}
   const q=[p[0]+s.vx*dt,p[1]+(s.vy-(s.g||0)*dt)*dt,p[2]+s.vz*dt],t=amRay(p,q);if(t>1)return _s.apply(this,arguments);
   const e=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];if(cbRay(s,e))return _s.apply(this,arguments);/* 岩の手前で相手に当たる */
   if(GF.wall(s,e))return false;const he=/he|mortar|missile/.test(s.W.k);CB.fx.push({x:e[0],y:e[1],z:e[2],r:he?1.2:.4,gr:he?2.8:1,col:[.66,.58,.48],a:.75,life:he?1.3:.6,max:he?1.3:.6,vy:.6});if(he)CB.fx.push({x:e[0],y:e[1],z:e[2],r:1.1,gr:3,col:[1,.55,.2],a:1,life:.35,max:.35,add:1});return false;};
 /* ---------- 見通し ---------- 地面と同じ考え方（js/weapon-aim.js の waLos）に、岩とがれきを足す */
 const _w=waLos;waLos=function(own,m,TV,TS,hl){const o=_w.apply(this,arguments);if(!AR.on||!AMAP.C.length||o._am===o.t)return o;o._am=o.t;const c=TS.y+(TV.H+TV.cl)/2,tp=TS.y+TV.H*.95,dx=TS.x-m[0],dz=TS.z-m[2],d=Math.hypot(dx,dz)||1;
   for(const q of AMAP.C){const u=((q.x-m[0])*dx+(q.z-m[2])*dz)/d/d;if(u<.01||u>.99||Math.abs((q.x-m[0])*dz-(q.z-m[2])*dx)/d>q.r+.5)continue;let hc=false,ht=false;const r=q.r/d;for(let i=-4;i<=4;i++){const t=u+r*i/4;if(t<=0||t>=1)continue;const x=m[0]+dx*t,z=m[2]+dz*t;if(!hc)hc=amIn(q,x,m[1]+(c-m[1])*t,z);if(!ht)ht=amIn(q,x,m[1]+(tp-m[1])*t,z);}
     if(!hc)continue;o.vis=Math.min(o.vis,ht?0:1);const g=q.y+q.H,s=d*u;if(u>.03&&u<.97)o.need=Math.max(o.need,(g-(m[1]+(c-m[1])*u)+4)/(u*(1-u)));if(!o.top||(g-m[1])/s>(o.top[1]-m[1])/Math.max(1,Math.hypot(o.top[0]-m[0],o.top[2]-m[2])))o.top=[q.x,g,q.z];}return o;};}
/* ---------- 体の当たり ---------- 動かない箱として、同じ一覧に入れる。生き物は、頭から当たって止まらないように横へすべらせる */
{const _b=bhStep;bhStep=function(L,dt){if(L===BHB&&AR.on&&AMAP.C.length)for(const c of AMAP.C){const b=bhBox(c,'f',c.x,c.z,c.h,c.l,c.w,-1e9,c.y+c.H,1e9);b.am=1;L.push(b);
     for(const O of HU.L){if(O.dead||O.gone||O.K.gi||O.K.mk||!(Math.abs(O.v||0)>.5))continue;const x=O.x-c.x,z=O.z-c.z,d=aiSd(c,O.x,O.z);if(d>O.hl+1.2)continue;const l=Math.hypot(x,z)||1,f=O.front||1,hx=Math.cos(O.h)*f,hz=Math.sin(O.h)*f;if((hx*x+hz*z)/l>-.2)continue;const g=hx*-z+hz*x>0?1:-1,e=Math.min(10,Math.abs(O.v))*.8*dt;O.x+=-z/l*g*e;O.z+=x/l*g*e;}}
   return _b.apply(this,arguments);};}
/* ---------- 自動の車両 ---------- */
{const _n=aiNear;aiNear=function(U,T,nr,R){const L=_n.apply(this,arguments);for(const c of AMAP.C)if(Math.hypot(c.x-U.x,c.z-U.z)<R+c.hl+U.hl)L.push(c);return L;};
 // 岩で射線がふさがっているとき・丘に隠れて撃てないときも、横へ動く
 const _l=aiLane;aiLane=function(U,T){const r=_l.apply(this,arguments);if(r||!AMAP.L.length)return r;const w=aiTop(U);if(!w||/mortar|missile/.test(w.st.k))return 0;const[ux,uz,d]=aiVec(U,T);let m=0,o=0;for(const c of AMAP.C){if(c.y+c.H<U.y+w.pos[1]*.6)continue;const a=(c.x-U.x)*ux+(c.z-U.z)*uz;if(a<2||a>d-T.hl)continue;const n=-(c.x-U.x)*uz+(c.z-U.z)*ux,f=c.r+1.5-Math.abs(n);if(f>m){m=f;o=n>0?-1:1;}}
   return o||(w._why==='hill'?U.orbit||1:0);};
 const _f=aiFree;aiFree=function(U,p){_f(U,p);const r=U.hw+3;for(const c of AMAP.C){const d=aiSd(c,p.x,p.z);if(d>=r)continue;let x=p.x-c.x,z=p.z-c.z,l=Math.hypot(x,z);if(l<.5){x=U.x-c.x;z=U.z-c.z;l=Math.hypot(x,z)||1;}const n=aiIn(p.x+x/l*(r-d),p.z+z/l*(r-d));p.x=n.x;p.z=n.z;}return p;};}
