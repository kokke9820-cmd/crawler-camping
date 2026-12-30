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
/* ---- 描く ---- 極めて小さい炉は、車両に載せる物と同じ形。部品は、割れた容器・巻いた線の輪・外れた胴と管。地面の傾きに合わせて置く */
function ruRcParts(E){const c='#6a7a80',cd=ckD(c),K=EGC;
 E.cbox(-1.05,0,-.75,1.05,.07,.75,.012,K.G);for(const x of[-.8,0,.8])E.cbox(x-.07,.06,-.72,x+.07,.12,.72,.01,K.G2);
 // 割れた容器：半分だけ残った筒
 {const X=-.42,R=.5,n=15,a0=.5,a1=4.5;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1.02)/n,h=.5+.2*Math.sin(i*2.1)+(i%3)*.05,m=(a+b)/2,F=E.sub(p=>[X+Math.cos(m)*p[0]-Math.sin(m)*p[2],p[1],Math.sin(m)*p[0]+Math.cos(m)*p[2]]),z=R*Math.tan((b-a)/2);F.box(R-.05,.1,-z,R,h,z,i%4===2?K.RU:c);F.box(R,.12,-z,R+.05,.19,z,K.G2);if(h>.62)F.box(R,.5,-z,R+.03,.55,z,cd);F.tube([R+.055,.155,0],[R+.07,.155,0],.018,K.S,6);}
  E.lathe([X,0,0],'y',[[.1,.42],[.14,.4],[.15,.24],[.3,.2],[.32,.12],[.33,.02]],i=>i<2?K.G2:i<4?K.S2:K.HOT,20);}
 // 外れて傾いた、線を巻いた輪
 {const F=E.sub(p=>[.5+p[0]*.92-p[1]*.38,.3+p[0]*.38+p[1]*.92,.28+p[2]]);egRing(F,0,0,0,.34,.05,K.G2,22,'y');for(let k=0;k<14;k++){if(k===3||k===4||k===9)continue;const a=k*.4488,x=Math.cos(a),z=Math.sin(a);F.tube([x*.34-z*.045,0,z*.34+x*.045],[x*.34+z*.045,0,z*.34-x*.045],.072,K.CU,10);}}
 // 転がった発電の胴と、折れた管・線
 {const F=E.sub(p=>[.42+p[0]*.9+p[2]*.43,p[1]+.27,-.42-p[0]*.43+p[2]*.9]);F.lathe([0,0,0],'x',[[-.34,.05],[-.33,.13],[-.28,.16],[.2,.16],[.24,.13],[.25,.05]],i=>i===2?K.RU:K.G2,18);for(let k=0;k<12;k++){const G=egTilt(F,0,k*30,1);G.box(-.26,.156,-.005,.18,.172,.005,'#8a4a22');}}
 E.path([[-.05,.3,.45],[.1,.42,.6],[.36,.3,.66],[.5,.1,.62]],.045,K.RU,10,4);E.path([[-.7,.3,-.45],[-.86,.42,-.6],[-.94,.1,-.66]],.038,K.BL,10,4);for(let i=0;i<3;i++)E.path([[.0,.2,-.1+i*.05],[.15,.24+i*.03,-.05+i*.05],[.3,.135,i*.06],[.86,.135,-.1+i*.09]],.014,[K.OR,K.K,K.K][i],6,4);for(const[x,z,a]of[[.88,.5,.3],[-.95,.55,.9],[.9,-.62,2]])E.sub(p=>[x+p[0]*Math.cos(a)-p[2]*Math.sin(a),p[1]+.07,z+p[0]*Math.sin(a)+p[2]*Math.cos(a)]).cbox(-.12,0,-.07,.12,.05,.07,.01,K.S2);}
function ruRcMesh(k){if(!RUR.M[k]){let P=[];if(REACI[k]){const D=ENGINES[REACI[k]];P=egBuild({t:REACI[k],i:0,j:0,r:0},D,0,0,0,D.h);}else ruRcParts(ckOn(p=>{P.push(p);return 0;},p=>p,1));RUR.M[k]=fillMesh(mkMesh(),P,{});}return RUR.M[k];}
{const d0=vgKuda;vgKuda=function(sky,WM){d0(sky,WM);if(!ruRcOn())return;const e=eyeWorld();for(const s of ruRcList()){const d=Math.hypot(s.x-e[0],s.z-e[1]);if(d>RUR.far)continue;const T=M4.mul(WM,M4.tr(s.x,s.y,s.z));gl.useProgram(PM.p);if(HU.sh)drawMesh(HU.sh,M4.mul(T,M4.mul(M4.tr(0,.05,0),huSc(1.5,1,1.1))),{alpha:.3,noLines:1});const M=M4.mul(T,M4.mul(M4.ry(-s.h),M4.mul(M4.rz(Math.atan(s.sx)),M4.rx(-Math.atan(s.sz)))));drawMesh(ruRcMesh(s.t),M,{dirt:.55,noLines:d>60});if(NIGHT>.12&&REACI[s.t])/* 部品だけの炉は光らない */vgHalo([M[12]+M[4]*.4,M[13]+M[5]*.4,M[14]+M[6]*.4],2*(1+d/450),.5*NIGHT);}};}
{const o=obstNear;obstNear=function(x,z,r){const out=o(x,z,r);if(RUR.L&&ruRcOn())for(const s of RUR.L.values())if(s&&!s.q[4]&&Math.abs(s.x-x)<r+1.3&&Math.abs(s.z-z)<r+1.3)out.push({x:s.x,z:s.z,r:1.3,m:'炉'});return out;};}
/* ---- 積む ---- */
{const h0=siteHud;siteHud=function(){const h=h0.apply(this,arguments);if(SF.on)return h;const s=ruRcNear();if(!s)return h;const r=ruRcRoom(s.t),mv=Math.abs(VEH.v||0)>.5,w=ruRcWt(s.t),e=!!REACI[s.t];
 return h+(h?'<br>':'')+`<b>${RES[s.t].name}</b>があります。${e?'街で売るか、車両の動力にできます':'ルーメに集めると、炉を建造できます。街でも売れます'}<br><button data-rc="1" ${mv||!r?'disabled':''} style="pointer-events:auto;min-height:44px;padding:4px 16px;margin:4px 6px 0 0;font-size:16px">${e?'炉':'部品'}を積む（${w}t）</button>`+(!r?`<span style="color:#f0b080;font-size:14px">鉱石箱・ホッパーの空きが足りません（あと${Math.ceil((w-Math.max(0,capLeft('iron')))*10)/10}t）</span>`:mv?'<span style="color:var(--dim);font-size:14px">止まると積めます</span>':'');};}
function ruRcTake(){const s=ruRcNear();if(!s||Math.abs(VEH.v||0)>.5||!ruRcRoom(s.t))return false;const e=!!REACI[s.t];ruRcGot()[s.k]=1;s.q[4]=1;INV[s.t]=(INV[s.t]||0)+(e?1:RUR.part);VGL.at=null;VGL.K=null;saveInv();ecSave();toast(e?`${RES[s.t].name}を積みました。街の「交易」で売るか、工房の「エンジン」で車両に載せられます`:`${RES[s.t].name}を積みました。ルーメに預けて炉を建造するか、街の「交易」で売れます`);return true;}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();ruRcTake();},true);
