'use strict';
/* ==== 遺跡で見つける炉 ==== 作者の決定 2026-12-30「１で。」（見つけた炉は、持ち帰って売るか、車両の動力にする）
   作者の設定 2026-12-30「普通は極めて小さいか部品だけの炉が、そのまま残っているのがヴェガです。」に合わせ、ヴェガを除く10か所を2種類に分ける
   ・極めて小さい炉（超小型核融合炉、1基3t。力はエンジンの中で一番。作者が了承 2026-12-30）：RUR.small か所（仮の数）。売るか、工房でエンジンとして載せる。載せるときは、積んでいる炉を使うので代金がかからない（js/econ.js の ecDiff）
   ・部品だけ（核融合炉の部品、RUR.part t）：残り（仮の数）。売れるが、そのままでは動力にできない（集めてルーメで炉を建造する。js/reac-build.js。作者の決定 2026-12-30「炉の部品は集めてルーメで完全な形に建造できます。」）
   ・ヴェガの炉は持ち出せない（物語で使う）
   ・そばで止まると札にボタンが出て、鉱石箱に積める。取った遺跡のまわりでは、生き物が光らなくなる。1つの旅で、取った場所にはもう出ない
   ・どちらが出るかと置く場所は、旅の種（ECO.vg.s）から決まるので、同じ旅の間は変わらない。取った場所は ECO.vg.rc に残す
   ・この分け方の前（2026-12-30の途中まで）に積んだ小型核融合炉（INV.reac、12t）は、そのまま売れて、載せられる */
const RUR={small:2,part:2,M:{},L:null,R:null,far:350,t:0},ruRcKey=q=>Math.round(q[0]/10)+','+Math.round(q[1]/10),ruRcGot=()=>{const E=vgEco();return E.rc||(E.rc={});};
// 遺跡のふちのすぐ外で、平らで、岩や壁のない所。見つからなければ少しずつ外へ
function ruRcSpot(q,i){const R=rng(vgEco().s*7+i*131+5),fl=(x,z,g)=>[[3,0],[-3,0],[0,3],[0,-3]].every(([a,b])=>Math.abs(groundH(x+a,z+b)-g)<(RUR.fl||.4));
 for(let t=0;t<260;t++){RUR.fl=t<130?.4:.9;const a=R()*6.2832,d=q[2]+5+R()*(12+t*.45),x=q[0]+Math.cos(a)*d,z=q[1]+Math.sin(a)*d,g=groundH(x,z);if(huOk(x,z)&&fl(x,z,g)&&roadDist(x,z)>14&&!obstNear(x,z,6).length&&!rocksNear(x,z,8).some(o=>Math.hypot(o.x-x,o.z-z)<o.r+4)&&!MAP.marks.some(o=>o.cols.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+4))){const h=R()*6.283,c=Math.cos(h),k=Math.sin(h),H=(a,b)=>groundH(x+a*c-b*k,z+a*k+b*c),A=H(2,0),B=H(-2,0),C=H(0,1.5),D=H(0,-1.5),m=(A+B+C+D)/4,sx=(A-B)/4,sz=(C-D)/3;let up=0;/* 地面の傾きに合わせて置き、台の板が土に埋まらない高さまで上げる */for(const a of[-2,0,2])for(const b of[-1.5,0,1.5])up=Math.max(up,H(a,b)-m-a*sx-b*sz);return{x,z,y:m+up-.01,h,sx,sz,q,k:ruRcKey(q),i,t:ruRcKind(i)};}}return null;}
// 何番目の遺跡に、極めて小さい炉が残っているか
function ruRcKind(i){const Q=vgReac();if(RUR.kq!==Q){RUR.kq=Q;const R=rng(vgEco().s*3+977),A=Q.map((q,j)=>j).slice(1);RUR.S=new Set();for(let n=0;n<RUR.small&&A.length;n++)RUR.S.add(A.splice(Math.floor(R()*A.length),1)[0]);}return RUR.S.has(i)?'reacS':'reacP';}
const ruRcWt=k=>REACI[k]?ENGINES[REACI[k]].wt:RUR.part,ruRcRoom=k=>REACI[k]?capLeft(k)>=1:capLeft(k)>=RUR.part-1e-6;
// 近くの遺跡の炉だけ、場所を決める（遠い所は地形を調べない）
function ruRcList(){const Q=vgReac();if(RUR.R!==Q){RUR.R=Q;RUR.L=new Map();const G=ruRcGot();for(const q of Q)q[4]=G[ruRcKey(q)]?1:0;}const O=[];Q.forEach((q,i)=>{if(!i||q[4]||Math.hypot(q[0]-VEH.x,q[1]-VEH.z)>q[2]+RUR.far+150)return;if(!RUR.L.has(i))RUR.L.set(i,ruRcSpot(q,i));const s=RUR.L.get(i);if(s)O.push(s);});return O;}
const ruRcOn=()=>DRIVE.on&&!TC.on&&!landTC()&&crtR(VEH.x,VEH.z)<11500&&!!MAP.draws&&!!VGA.s;
const ruRcNear=()=>{if(!ruRcOn()||!ecOn())return null;const m=Math.max(L,W)/2+13;return ruRcList().find(s=>Math.hypot(s.x-VEH.x,s.z-VEH.z)<m)||null;};
/* ---- 描く ---- 極めて小さい炉は、車両に載せる物と同じ形。部品は、同じ形（js/reac-std.js）の壊れた姿：割れた容器・2本だけ残った柱・切れた太い管・外へ倒れた殻。地面の傾きに合わせて置く */
function ruRcParts(put){const D=ENGINES.reactorS,g=mk=>({l:D.w/2-.08,w:D.d/2-.05,H:D.h,mk}),C=RSC,
  take=(T,f)=>{const Q=[];let k=0;rsMake(ckOn(p=>{Q.push([k,p]);return 0;},T,1),g(i=>k=i),D);for(const[k,p]of Q){const b=[9,9,9,-9,-9,-9];for(const f of p.faces)for(const v of f.v||[])for(let i=0;i<3;i++){b[i]=Math.min(b[i],v[i]);b[i+3]=Math.max(b[i+3],v[i]);}if(f(k,b,p))put(p);}};
 RSC.k=.4;try{
  // 台・柱2本・箱と管（輪になった管は1本だけ残す。灯りは消えている）
  take(p=>p,(k,b)=>k===0?!(b[4]>.3&&(b[0]>0)!==(b[2]>0))&&!(b[1]>.085&&b[4]<.16):k===2&&!(b[4]>.46&&b[0]>-.1&&b[3]<.25)&&!(b[4]>.46&&b[0]>.28)&&!(b[4]<.62&&b[4]>.55&&b[0]<-.15));
  // 外へ倒れた発電機の殻
  const c=Math.cos(1.42),s=Math.sin(1.42),q=Math.cos(.35),r=Math.sin(.35);take(p=>{const y=p[1]-.05,z=p[2]-.28,Y=.03+y*c-z*s,Z=y*s+z*c,x=p[0]-.65;return[.62+x*q-Z*r,Y,.52+x*r+Z*q];},(k,b)=>k===3&&b[3]-b[0]<.7);
 }finally{RSC.k=0;}
 // 割れた容器：高さのそろわない板が、半分だけ立つ
 const E=ckOn(p=>{put(p);return 0;},p=>p,1),X=-.47,Z=-.045,R=.252,at=(a,r,y)=>[X+Math.cos(a)*r,y,Z+Math.sin(a)*r];E.lathe([X,0,Z],'y',[[.05,.215],[.07,.22],[.085,.2],[.09,.1]],C.DD,18);E.lathe([X,0,Z],'y',[[.08,.12],[.13,.1],[.14,.05],[.19,.045],[.2,.01]],i=>i<2?C.ST2:C.CP,12);
 for(let i=0;i<13;i++){const a=1.45+i*.31,b=a+.312,h=[.3,.36,.33,.44,.4,.27,.46,.41,.5,.36,.42,.25,.2][i],h2=h+[.05,-.04,.07,.03,-.06,.08,-.03,.05,-.05,.04,-.07,.03,-.05][i],P=[];for(const[y,q]of[[.08,.21],[.13,.236],[.2,R]])P.push([at(a,q,y),at(b,q,y),at(b,q-.016,y),at(a,q-.016,y)]);P.push([at(a,R,h),at(b,R,h2),at(b,R-.016,h2),at(a,R-.016,h)]);E.rings(P,i%5===3?'#6b4636':i%2?C.T:'#3d4c58');}
 // 落ちたふたのかけら・切れた線・管
 {const F=E.sub(p=>[-.52+p[0]*.93-p[1]*.36,.085+p[0]*.36+p[1]*.93,.53+p[2]]);F.lathe([0,0,0],'y',[[-.03,.2],[-.012,.2],[.012,.16],[.022,.09],[.03,.06],[.075,.055],[.08,.03]],C.T,18);}
 E.path([[.08,.17,-.3],[.12,.3,-.42],[.3,.2,-.56],[.5,.03,-.6]],.028,C.IV,10,4);for(let i=0;i<3;i++)E.path([[.46,.1,-.1+i*.07],[.55,.17,-.02+i*.08],[.68,.075,.06+i*.07],[.78,.07,.1+i*.05]],.011,[C.D,'#7a3a34',C.CP][i],6,4);}
function ruRcMesh(k){if(!RUR.M[k]){let P=[];if(REACI[k]){const D=ENGINES[REACI[k]];P=egBuild({t:REACI[k],i:0,j:0,r:0},D,0,0,0,D.h);}else ruRcParts(p=>P.push(p));RUR.M[k]=fillMesh(mkMesh(),P,{});}return RUR.M[k];}
{const d0=vgKuda;vgKuda=function(sky,WM){d0(sky,WM);if(!ruRcOn())return;const e=eyeWorld();for(const s of ruRcList()){const d=Math.hypot(s.x-e[0],s.z-e[1]);if(d>RUR.far)continue;const T=M4.mul(WM,M4.tr(s.x,s.y,s.z));gl.useProgram(PM.p);if(HU.sh)drawMesh(HU.sh,M4.mul(T,M4.mul(M4.tr(0,.05,0),huSc(1.5,1,1.1))),{alpha:.3,noLines:1});const M=M4.mul(T,M4.mul(M4.ry(-s.h),M4.mul(M4.rz(Math.atan(s.sx)),M4.rx(-Math.atan(s.sz)))));drawMesh(ruRcMesh(s.t),M,{dirt:.55,noLines:d>60});if(NIGHT>.12&&REACI[s.t])/* 部品だけの炉は光らない */vgHalo([M[12]+M[4]*.4,M[13]+M[5]*.4,M[14]+M[6]*.4],2*(1+d/450),.5*NIGHT);}};}
{const o=obstNear;obstNear=function(x,z,r){const out=o(x,z,r);if(RUR.L&&ruRcOn())for(const s of RUR.L.values())if(s&&!s.q[4]&&Math.abs(s.x-x)<r+1.3&&Math.abs(s.z-z)<r+1.3)out.push({x:s.x,z:s.z,r:1.3,m:'炉'});return out;};}
/* ---- 積む ---- */
{const h0=siteHud;siteHud=function(){const h=h0.apply(this,arguments);if(SF.on)return h;const s=ruRcNear();if(!s)return h;const r=ruRcRoom(s.t),mv=Math.abs(VEH.v||0)>.5,w=ruRcWt(s.t),e=!!REACI[s.t];
 return h+(h?'<br>':'')+`<b>${RES[s.t].name}</b>があります。${e?'街で売るか、車両の動力にできます':'ルーメに集めると、炉を建造できます。街でも売れます'}<br><button data-rc="1" ${mv||!r?'disabled':''} style="pointer-events:auto;min-height:44px;padding:4px 16px;margin:4px 6px 0 0;font-size:16px">${e?'炉':'部品'}を積む（${w}t）</button>`+(!r?`<span style="color:#f0b080;font-size:14px">鉱石箱・ホッパーの空きが足りません（あと${Math.ceil((w-Math.max(0,capLeft('iron')))*10)/10}t）</span>`:mv?'<span style="color:var(--dim);font-size:14px">止まると積めます</span>':'');};}
function ruRcTake(){const s=ruRcNear();if(!s||Math.abs(VEH.v||0)>.5||!ruRcRoom(s.t))return false;const e=!!REACI[s.t];ruRcGot()[s.k]=1;s.q[4]=1;INV[s.t]=(INV[s.t]||0)+(e?1:RUR.part);VGL.at=null;VGL.K=null;saveInv();ecSave();toast(e?`${RES[s.t].name}を積みました。街の「交易」で売るか、工房の「エンジン」で車両に載せられます`:`${RES[s.t].name}を積みました。ルーメに預けて炉を建造するか、街の「交易」で売れます`);return true;}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();ruRcTake();},true);
