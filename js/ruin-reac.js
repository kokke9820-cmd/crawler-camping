'use strict';
/* ==== 遺跡で見つける炉 ==== 作者の決定 2026-12-30「１で。」（見つけた炉は、持ち帰って売るか、車両の動力にする）
   ・炉のある遺跡（js/vega-life.js の vgReac）のうち、ヴェガを除く10か所のすぐ外に、小型核融合炉が1基ずつある。ヴェガの炉は持ち出せない（物語で使う）
   ・そばで止まると札にボタンが出る。鉱石箱に積む（1基12t。分けられないので「基」で数える）。取った遺跡のまわりでは、生き物が光らなくなる。1つの旅で、取った場所にはもう出ない
   ・街で売る（値段は js/price.js の reac）か、工房で「小型核融合炉」のエンジンを載せる。載せるときは、積んでいる炉を使うので代金がかからない（js/econ.js の ecDiff）
   ・置く場所は、旅の種（ECO.vg.s）から決まるので、同じ旅の間は動かない。取った場所は ECO.vg.rc に残す */
const RUR={M:null,L:null,R:null,far:350,t:0},ruRcKey=q=>Math.round(q[0]/10)+','+Math.round(q[1]/10),ruRcGot=()=>{const E=vgEco();return E.rc||(E.rc={});};
// 遺跡のふちのすぐ外で、平らで、岩や壁のない所。見つからなければ少しずつ外へ
function ruRcSpot(q,i){const R=rng(vgEco().s*7+i*131+5),fl=(x,z,g)=>[[3,0],[-3,0],[0,3],[0,-3]].every(([a,b])=>Math.abs(groundH(x+a,z+b)-g)<(RUR.fl||.4));
 for(let t=0;t<260;t++){RUR.fl=t<130?.4:.9;const a=R()*6.2832,d=q[2]+5+R()*(12+t*.45),x=q[0]+Math.cos(a)*d,z=q[1]+Math.sin(a)*d,g=groundH(x,z);if(huOk(x,z)&&fl(x,z,g)&&roadDist(x,z)>14&&!obstNear(x,z,6).length&&!rocksNear(x,z,8).some(o=>Math.hypot(o.x-x,o.z-z)<o.r+4)&&!MAP.marks.some(o=>o.cols.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+4))){const h=R()*6.283,c=Math.cos(h),k=Math.sin(h),H=(a,b)=>groundH(x+a*c-b*k,z+a*k+b*c),A=H(2,0),B=H(-2,0),C=H(0,1.5),D=H(0,-1.5),m=(A+B+C+D)/4,sx=(A-B)/4,sz=(C-D)/3;let up=0;/* 地面の傾きに合わせて置き、台の板が土に埋まらない高さまで上げる */for(const a of[-2,0,2])for(const b of[-1.5,0,1.5])up=Math.max(up,H(a,b)-m-a*sx-b*sz);return{x,z,y:m+up-.01,h,sx,sz,q,k:ruRcKey(q),i};}}return null;}
// 近くの遺跡の炉だけ、場所を決める（遠い所は地形を調べない）
function ruRcList(){const Q=vgReac();if(RUR.R!==Q){RUR.R=Q;RUR.L=new Map();const G=ruRcGot();for(const q of Q)q[4]=G[ruRcKey(q)]?1:0;}const O=[];Q.forEach((q,i)=>{if(!i||q[4]||Math.hypot(q[0]-VEH.x,q[1]-VEH.z)>q[2]+RUR.far+150)return;if(!RUR.L.has(i))RUR.L.set(i,ruRcSpot(q,i));const s=RUR.L.get(i);if(s)O.push(s);});return O;}
const ruRcOn=()=>DRIVE.on&&!TC.on&&!landTC()&&crtR(VEH.x,VEH.z)<11500&&!!MAP.draws&&!!VGA.s;
const ruRcNear=()=>{if(!ruRcOn()||!ecOn())return null;const m=Math.max(L,W)/2+13;return ruRcList().find(s=>Math.hypot(s.x-VEH.x,s.z-VEH.z)<m)||null;};
/* ---- 描く ---- 形は、車両に載せる小型核融合炉と同じ物。地面の傾きに合わせて置く */
function ruRcMesh(){if(!RUR.M){const D=ENGINES.reactor;RUR.M=fillMesh(mkMesh(),egBuild({t:'reactor',i:0,j:0,r:0},D,0,0,0,D.h),{});}return RUR.M;}
{const d0=vgKuda;vgKuda=function(sky,WM){d0(sky,WM);if(!ruRcOn())return;const e=eyeWorld();for(const s of ruRcList()){const d=Math.hypot(s.x-e[0],s.z-e[1]);if(d>RUR.far)continue;const T=M4.mul(WM,M4.tr(s.x,s.y,s.z));gl.useProgram(PM.p);if(HU.sh)drawMesh(HU.sh,M4.mul(T,M4.mul(M4.tr(0,.05,0),huSc(2.6,1,2.1))),{alpha:.3,noLines:1});const M=M4.mul(T,M4.mul(M4.ry(-s.h),M4.mul(M4.rz(Math.atan(s.sx)),M4.rx(-Math.atan(s.sz)))));drawMesh(ruRcMesh(),M,{dirt:.55,noLines:d>60});if(NIGHT>.12)vgHalo([M[12]+M[4]*.6,M[13]+M[5]*.6,M[14]+M[6]*.6],3.2*(1+d/450),.5*NIGHT);}};}
{const o=obstNear;obstNear=function(x,z,r){const out=o(x,z,r);if(RUR.L&&ruRcOn())for(const s of RUR.L.values())if(s&&!s.q[4]&&Math.abs(s.x-x)<r+2.3&&Math.abs(s.z-z)<r+2.3)out.push({x:s.x,z:s.z,r:2.3,m:'炉'});return out;};}
/* ---- 積む ---- */
{const h0=siteHud;siteHud=function(){const h=h0.apply(this,arguments);if(SF.on)return h;const s=ruRcNear();if(!s)return h;const r=capLeft('reac')>=1,mv=Math.abs(VEH.v||0)>.5,W12=ENGINES.reactor.wt;
 return h+(h?'<br>':'')+`<b>小型核融合炉</b>があります。街で売るか、車両の動力にできます<br><button data-rc="1" ${mv||!r?'disabled':''} style="pointer-events:auto;min-height:44px;padding:4px 16px;margin:4px 6px 0 0;font-size:16px">炉を積む（${W12}t）</button>`+(!r?`<span style="color:#f0b080;font-size:14px">鉱石箱・ホッパーの空きが足りません（あと${Math.ceil((W12-Math.max(0,capLeft('iron')))*10)/10}t）</span>`:mv?'<span style="color:var(--dim);font-size:14px">止まると積めます</span>':'');};}
function ruRcTake(){const s=ruRcNear();if(!s||Math.abs(VEH.v||0)>.5||capLeft('reac')<1)return false;ruRcGot()[s.k]=1;s.q[4]=1;INV.reac=(INV.reac||0)+1;VGL.at=null;VGL.K=null;saveInv();ecSave();toast('小型核融合炉を積みました。街の「交易」で売るか、工房の「エンジン」で車両に載せられます');return true;}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();ruRcTake();},true);
