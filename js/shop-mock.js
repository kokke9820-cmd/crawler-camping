'use strict';
/* ==== 店の設備の置き場所：工房の「店の設備」の欄と、ハルシャの売り家の中の模擬店5軒（作者の指示 2026-12-25「模擬の店をそれぞれハルシャの販売住宅の中に展開してみてください」） ====
   ・場所：ハルシャの「すぐ使える・大」の売り家5軒（js/town-prop.js の tpAll）。買っても中身は残る。自分で組んだ建物に建て替えると、その家の模擬店は消える。値段と物件の働きは変えない
   ・物件の画面で近づいている間だけ、街の家を隠し、同じ形の家を、屋根と壁の上を外し（SHM.cut の高さで切る）、正面の戸2つ分を開けて描き直す。運転中は今までの家のまま（街の外を走る重さを変えないため。車両は街の中へ入れない）
   ・店ごとに等級を変えて、等級の差が見比べられるようにする
   ・形は、街に近づいてから1コマに1つずつ作る（止まらないように）。細かい形は、いちばん近い2軒だけ持つ
   設備の形は js/shop-parts.js。いちばん後（town-prop-ui.js のあと）に読む */
{const NM=[['all','どの店でも使う'],['food','食べ物の店'],['meat','肉の店'],['cook','食堂'],['water','水の店'],['ore','鉱石の店']];
 const g=PGROUPS.ext.find(x=>x[1].includes('採掘'));if(g)g[1].push('店の設備');TABS.ext.push('店の設備');
 const gi=PGROUPS.int.find(x=>x[1].includes('設備'));if(gi)gi[1].push('店の設備');TABS.int.splice(TABS.int.indexOf('設備')+1,0,'店の設備');
 EXTTABS['店の設備']=()=>NM.map(([s,n])=>SEP(n)+Object.keys(ITEMS).filter(k=>ITEMS[k].shop===s).map(k=>itemBtn(k,ITEMS[k])).join('')).join('')+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">置いたあと、選んだ窓の「見た目 1〜5」で等級を変えられます。車両に載せると、街で止まっている間だけ商売ができます（会計台・会話の窓口・回し窓のどれか1つと、品物の設備が要ります）。電気を使います。部屋の中では、天井に入る大きさまで縮みます</div>';}
const SHM={L:null,H:null,ok:false,open:false,job:null,cut:2.5,name:{food:'食べ物の店',meat:'肉の店',cook:'食堂',water:'水の店',ore:'鉱石の店'}};
/* ---- 並べ方：[部品,x,z,向き（度）,等級] x＝正面へ、z＝横。家の真ん中が 0。奥の仕切りは x=-2.5。
   家具は、使う側が正面を向くように -90 度 ---- */
const SMQ={
 food:{t:1,L:[['shp_sg_food',6.2,8.6],['shp_bd_food',6.3,3.2],['shp_crop',-1.2,-8],['shp_crop',-1.2,-4.85],['shp_salt',-1.2,-2.25],['shp_desk',-.7,.35],['shp_cash',-.75,3],['shp_talk',-1.1,5.75],['shp_pod',2.4,-7.4,25],['shp_pod',2.4,-4.5,-20],['shp_line',3.3,5.4,0],['shp_rate',6.1,5.9,10],
   ['crates',5.6,-8.8,-90],['crates',6.7,-8.7,-80],['pallet',5.7,-7.4,-90],['cooler',2.1,-1.6,-90],['aircon',-2,8.2,0],['bench',6.9,-3,90],['lf_tube',1.1,1.7,0],['copentop',5.4,-5.6,90],
   ['rack3',-6.9,-7.6,-90],['rack3',-6.9,-4.4,-90],['hydro3',-6.9,-1,-90],['freezer',-6.9,1.9,-90],['pallet',-4.2,-8.4,-90],['pallet',-4.2,-7.1,-80],['boxes',-4.1,-5.6,-90],['container',-4.3,-2.8,90],['boxes',-6.8,4.1,-90],['airscrub',-6.9,5.6,-90],['fusebox',-6.9,7,-90],['drum',-6.9,8.4,0]],C:[[-1.9,5.75,0],[-1.85,.5,0]]},
 meat:{t:0,L:[['shp_sg_meat',6.2,8.6],['shp_bd_meat',6.3,3.2],['shp_rail',-1.2,-6.4],['shp_dry',-1.2,-2.2],['shp_pass',-1.1,.1],['shp_cash',-.75,2.5],['shp_talk',-1.1,5.4],['shp_cold',2.3,-7.2],['shp_cold',2.3,-3.9],['shp_cut',2.2,-1,10],['shp_line',3.3,5.2],['shp_rate',6.1,5.9,10],['drum',5.9,-8.8,0],['crates',6.8,-8.8,-90],['trash',2,1.2,-90],['lf_tripod',1,-8.9,0],['bench',6.9,-5.4,90],['cooler',5.7,-7.6,-90],
   ['coldroom',-6.5,-7.9,-90],['freezer',-6.9,-5,-90],['freezer',-6.9,-2.8,-90],['creefer',-4.4,-6,90],['sinkc3',-6.9,.4,-90],['gascyl',-6.9,2.7,0],['gascyl',-6.9,3.5,0],['drumrack',-6.8,5.3,90],['compressor',-6.9,7.5,-90],['boxes',-4.2,-1.6,-90],['toolchest',-4.2,-.2,-90]],C:[[-1.9,5.4,0],[.9,-1.1,0]]},
 cook:{t:-1,L:[['shp_sg_cook',6.2,8.6],['shp_bd_cook',6.3,3.2],['shp_pots',-1.2,-7.4],['shp_boil',-1.2,-4.2],['shp_serve',-1.2,-.9],['shp_cash',-.75,2.5],['shp_talk',-1.1,5.4],['shp_rate',6.1,5.9,10],['dinette',5.2,-8,-90],['dinette',5.2,-5.3,-90],['table',3.6,-2.4,0],['stool',2.9,-3.5,0],['stool',4.3,-3.5,0],['stool',2.9,-1.3,0],['stool',4.3,-1.3,0],['shp_line',3.3,5.2],['trash',1.2,-9.1,-90],['lf_lantern',6.9,-3.5,0],['cards',6,-.9,0],
   ['range3',-6.9,-7.9,-90],['prep3',-6.9,-4.7,-90],['sinkc3',-6.9,-1.5,-90],['fridge',-6.9,.7,-90],['pantry',-6.9,1.9,-90],['rack2',-6.9,3.6,-90],['gascyl',-6.9,5.2,0],['drum',-6.9,6.1,0],['drum',-6.9,7,0],['tank',-6.9,8.3,0],['boxes',-4.2,-7.6,-90],['crates',-4.2,-6.4,-90],['stove',-4.4,-3,-90]],C:[[-1.9,5.4,0],[-2,-1,0],[.6,-7.6,180]]},
 water:{t:2,L:[['shp_sg_water',6.2,8.6],['shp_bd_water',6.3,3.2],['shp_filt',-1.2,-8],['shp_taps',-1.1,-4.3],['shp_pass',-1.1,-1.1],['shp_cash',-.75,1.3],['shp_talk',-1.1,4.2],['shp_arm',3.2,-7.2],['ltank2',3.4,-3.2,90],['shp_line',3.3,4],['shp_rate',6.1,5.9,10],['tank',6.6,-8.8,0],['drum',5.6,-8.9,0],['drumrack',6.7,-6.6,90],['bench',6.9,-3.2,90],['lf_tube',1.1,2.6,0],
   ['tanks',-6.8,-8.2,-90],['tank',-6.8,-6.3,0],['tank',-6.8,-5.1,0],['tank',-6.8,-3.9,0],['purifier',-6.9,-2.5,-90],['purifier',-6.9,-1.3,-90],['watertank',-6.9,0,-90],['dv_pump',-6.8,2,90],['compressor',-6.9,4,-90],['ltank',-4.3,-6.6,90],['pipes',-4.2,-2.4,90],['fusebox',-6.9,5.6,-90],['drumrack',-6.8,7.6,90]],C:[[-1.9,4.2,0],[-.1,-2.4,200]]},
 ore:{t:3,L:[['shp_sg_ore',6.2,8.6],['shp_bd_ore',6.3,3.2],['shp_hop',-.8,-7.6],['shp_weigh',-.8,-4],['shp_vault',-.8,-.8],['shp_assay',-.4,1.85],['shp_cash',-.75,3.95],['shp_talk',-1.1,6.5],['orebin',3.2,-7.4,90],['orebox',4.6,-7.4,90],['orebags',3.3,-3.6,90],['shp_line',3.3,6.2],['shp_rate',6.1,5.9,10],['toolchest',2.2,2,-90],['pallet',6.7,-4.6,-90],['lf_tripod',1.4,-9.3,0],['bench',6.9,-2.6,90],
   ['bulkhatch',-6.5,-8,90],['oretip',-6.5,-5.5,90],['oretip',-4.6,-8,90],['smelter',-5.6,-2.2,0],['rack3',-6.9,1,-90],['safe',-6.9,3.2,-90],['gascyl',-6.9,4.4,0],['gascyl',-6.9,5.2,0],['drum',-6.9,6.3,0],['compressor',-6.9,7.8,-90]],C:[[-1.9,6.5,0],[1.6,-5.9,150]]}};
// 部品1つを、家の中の場所へ置いた形にする
function smItem(t,x,z,ry,tier,y){const d=ITEMS[t],P=[],sc=CRANES.slice(),r0=ROTSINK;ROTSINK=null;try{buildItemParts({id:-9,t,i:0,j:0,r:0,lv:0,tier},P);}finally{ROTSINK=r0;CRANES.length=0;CRANES.push(...sc);}
 const o=g2w(0,0),cx=o[0]+d.w/2,cz=o[1]+d.d/2,cy=lvY(0),a=(ry||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),T=v=>{const u=v[0]-cx,w=v[2]-cz;return[x+u*c+w*s,v[1]-cy+y,z-u*s+w*c];},N=n=>[n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c];
 return P.filter(p=>p.faces).map(p=>Object.assign({},p,{faces:p.faces.map(f=>Object.assign({},f,{v:f.v.map(T),n:N(f.n),pn:f.pn&&f.pn.map(N),vn:undefined}))}));}
/* ---- 三角形を平らな面で切る（街の家の形は、点の並び T だけ） ---- */
// F(v)<=0 の側を O へ、反対側を Q へ
function smSplit(tri,ax,at,sg,In,Out){const N=STRIDE,f=tri.map(v=>(v[ax]-at)*sg),A=[],B=[];for(let i=0;i<tri.length;i++){const j=(i+1)%tri.length,p=tri[i],q=tri[j];(f[i]<=0?A:B).push(p);if((f[i]<=0)!==(f[j]<=0)){const t=f[i]/(f[i]-f[j]),m=new Array(N);for(let k=0;k<N;k++)m[k]=p[k]+(q[k]-p[k])*t;A.push(m);B.push(m);}}if(A.length>2)In.push(A);if(B.length>2)Out.push(B);}
function smCut(T,box,top){const N=STRIDE,O=[],put=P=>{for(let i=2;i<P.length;i++)for(const v of[P[0],P[i-1],P[i]])for(let k=0;k<N;k++)O.push(v[k]);};
 for(let i=0;i<T.length;i+=N*3){let L=[[0,1,2].map(k=>Array.from(T.subarray(i+N*k,i+N*k+N)))];if(top!=null){const a=[],b=[];for(const p of L)smSplit(p,1,top,1,a,b);L=a;}
  for(const p of L){if(!box||!p.some(v=>v[0]>box[0])){put(p);continue;}let R=[p];/* 箱の中だけ捨てる */for(const[ax,at,sg]of[[0,box[0],-1],[2,box[1],-1],[2,box[2],1],[1,box[3],1]]){const inn=[],o=[];for(const q of R)smSplit(q,ax,at,sg,inn,o);for(const q of o)put(q);R=inn;}}}
 return new Float32Array(O);}
const smJoin=L=>{let n=0;for(const a of L)n+=a.length;const O=new Float32Array(n);n=0;for(const a of L){O.set(a,n);n+=a.length;}return O;};
// 小さい三角形を捨てた、遠くから見る形
function smThin(T,m){const N=STRIDE,O=[];for(let i=0;i<T.length;i+=N*3){const a=T[i+N]-T[i],b=T[i+N+1]-T[i+1],c=T[i+N+2]-T[i+2],d=T[i+N*2]-T[i],e=T[i+N*2+1]-T[i+1],f=T[i+N*2+2]-T[i+2];if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)/2>m)for(let k=0;k<N*3;k++)O.push(T[i+k]);}return new Float32Array(O);}
// 上を切った形では、壁から離れた軒や窓の飾りの切れ端を外す（正面の積み荷は残す）
function smNear(T,o){const N=STRIDE,O=[],X=o.l/2+.22,Z=o.w/2+.22;for(let i=0;i<T.length;i+=N*3){let z=1e9,x=-1e9;for(let k=0;k<3;k++){z=Math.min(z,Math.abs(T[i+N*k+2]));x=Math.max(x,T[i+N*k]);}if(z<Z&&x>-X)for(let k=0;k<N*3;k++)O.push(T[i+k]);}return new Float32Array(O);}
/* ---- 家の内側：土間・壁・柱・仕切り・開けた戸の枠 ---- */
const SMO=[-4.05,9.35,4.3];// 開ける所：z の両端と高さ
function smRoom(l,w,top){const P=[],X=l/2,Z=w/2,H=top,I='#4b4d4f',D='#2c2e30',W=['#8f8c82','#86847b','#959288'];withCol('#77766e',()=>{const K=enKit(P,p=>p),B=(...a)=>K.cbox(...a);
  // 土間：打った板の目地と、溝ふた
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){const a=-X+.2+i*(l-.4)/4,b=-Z+.2+j*(w-.4)/5;B(a+.015,-.25,b+.015,a+(l-.4)/4-.015,.05,b+(w-.4)/5-.015,.012,['#6d6a62','#68665f','#716e65'][(i*3+j)%3]);}
  B(4.9,.04,-Z+.5,5.25,.062,Z-.5,.004,D);for(let j=0;j<46;j++)B(4.93,.06,-Z+.6+j*.41,5.22,.07,-Z+.78+j*.41,.002,I);
  // 壁：内側の板と、下の濃い帯、柱
  const wall=(F,a,b,skip)=>{const n=Math.round((b-a)/2);for(let k=0;k<n;k++){const u=a+(b-a)*k/n,v=a+(b-a)*(k+1)/n;if(skip&&v>skip[0]&&u<skip[1])continue;F.panel(.05,1.05,u+.01,v-.01,.06,'#5d605c',.01,.02);F.panel(1.07,H,u+.01,v-.01,.045,W[k%3],.008,.02);}for(let k=0;k<=n;k+=2){const u=a+(b-a)*k/n;if(skip&&u>skip[0]&&u<skip[1])continue;F.panel(.05,H,Math.max(a,u-.12),Math.min(b,u+.12),.16,I,.01,.01);}};
  const bk=K.sub(p=>[-X+.12+p[0],p[1],p[2]]),pf=K.sub(p=>[-2.44+p[0],p[1],p[2]]),pb=K.sub(p=>[-2.56-p[0],p[1],p[2]]);wall(bk,-Z+.12,Z-.12);const dr=[7.75,9.3];wall(pf,-Z+.12,Z-.12,dr);wall(pb,-Z+.12,Z-.12,dr);
  for(const s of[-1,1])wall(K.side(s,-(Z-.12)).sub(p=>[p[0],p[1],p[2]]),-X+.12,X-.12);
  // 仕切りの戸口の枠
  for(const z of dr)B(-2.7,.05,z-.08,-2.3,Math.min(H,2.3),z+.08,.01,I);if(H>2.4)B(-2.7,2.2,dr[0]-.08,-2.3,2.4,dr[1]+.08,.01,I);
  // 管と配線：奥の壁と、左右の壁
  for(let i=0;i<3;i++){const y=[1.35,1.55,1.68][i];if(y<H)K.tube([-X+.3+i*.02,y,-Z+.3],[-X+.3+i*.02,y,Z-.3],[.07,.04,.03][i],['#6d6f6c','#7a4a36',D][i],10);}for(const s of[-1,1]){K.tube([-X+.3,H-.3,s*(Z-.32)],[X-.4,H-.3,s*(Z-.32)],.05,I,9);for(let i=0;i<5;i++)B(-X+1+i*3.4,H-.38,s*(Z-.36)-.07,-X+1.1+i*3.4,H-.22,s*(Z-.36)+.07,.01,D);}
  // 正面の戸の枠と、巻き上げた戸
  const[a,b,h]=SMO,q=Math.min(h,H);for(const z of[a,b])K.prof([[X-.35,0],[X+.42,0],[X+.42,q],[X-.35,q]],z-.14,z+.14,I,.03,.02);
  // 段差をならす鉄の渡し板
  K.prof([[X-.1,.05],[X+.3,.05],[X+2.1,-.55],[X-.1,-.55]],a+.2,b-.2,'#5b5d5a',.01,.01);for(let i=0;i<9;i++)K.tube([X+.35+i*.19,.035-i*.0635,a+.3],[X+.35+i*.19,.035-i*.0635,b-.3],.014,I,5);
  // 切った壁の上をふさぐ
  {const c='#3b3a37';for(const[x0,z0,x1,z1]of[[-X-.02,-Z-.02,X+.02,-Z+.2],[-X-.02,Z-.2,X+.02,Z+.02],[-X-.02,-Z+.2,-X+.2,Z-.2],[X-.2,-Z+.2,X+.02,a],[X-.2,b,X+.02,Z-.2],[-2.66,-Z+.2,-2.34,dr[0]],[-2.66,dr[1],-2.34,Z-.2]])if(z1-z0>.05)B(x0,H-.03,z0,x1,H+.02,z1,.004,c);}});
 return geomFromParts(P,{}).T.slice();}
/* ---- 作る：1コマに1つずつ ---- */
function*smJob(){for(const s of SHM.L){const o=s.o,B=bahOf(tpTag(o.y,o.l,o.w)).r;yield;const a=smNear(smCut(B.g[0],[o.l/2-.6,...SMO],SHM.cut),o);yield;const T=smJoin([a,smRoom(o.l,o.w,SHM.cut)]);yield;
  s.u={r:{id:'mock',name:'家',g:[T,T,T],box:B.box},m:[],sorted:1,low:[0,0,0]};s.g1=[];for(const[t,x,z,r]of SMQ[s.k].L){s.g1.push(smThin(smGeo(s,t,x,z,r),.006));yield;}s.g1=smJoin(s.g1);yield;}
 SHM.ok=true;LAND.dirty=1;}
const smGeo=(s,t,x,z,r)=>geomFromParts(smItem(t,x,z,r,SMQ[s.k].t,.05),{}).T.slice();
// 近い家の細かい形
function*smFine(s){const A=[];for(const[t,x,z,r]of SMQ[s.k].L){A.push(smGeo(s,t,x,z,r));yield;}const T=smJoin(A);yield;s.m0=smMesh(T);LAND.dirty=1;}
const smMesh=T=>mtMesh({r:{g:[T]},m:[]},0);
const smFree=m=>{if(!m)return;gl.deleteVertexArray(m.tri.vao);const b=m.tri.vbo||m.tri.buf;if(b)gl.deleteBuffer(b);};
// 売り家5軒を決める。街が作り直されたら、はじめから
function smPick(){if(BUILDMODE||TOURMODE)return null;const c=MAP.cities.find(c=>c.name==='ハルシャ');if(!c||!c.HI||!c.HI.ok)return null;if(SHM.H===c.HI)return SHM.L;const A=(tpAll('ハルシャ')||[]).filter(o=>o.n==='l'&&!o.r).slice(0,5);SHM.H=c.HI;SHM.ok=SHM.open=false;SHM.job=null;if(SHM.L)for(const s of SHM.L){smFree(s.m0);smFree(s.m1);if(s.u)mtFree(s.u);}SHM.L=A.map((o,i)=>({o,k:Object.keys(SMQ)[i]}));return SHM.L;}
// 画面に入る店だけ描く（家の真ん中から14m以内が、画面の四角にかかるか）
const smSee=M=>{const Q=M4.mul(VPm,M),w=Q[15],o=i=>Math.abs(Q[12+i])<=w+14*Math.hypot(VPm[i],VPm[4+i],VPm[8+i]);return w>0&&o(0)&&o(1);};
const smOwn=s=>{const p=BA.T.find(p=>p.id===s.o.id);return!!(p&&p.b);};// 建て替えた家には描かない
const smAt=id=>SHM.L&&SHM.L.find(s=>s.o.id===id&&!smOwn(s));
{const h0=tpHid;tpHid=function(){const o=h0.apply(this,arguments);if(SHM.open&&SHM.L)for(const s of SHM.L)if(!smOwn(s))o.push(tpR(s.o,-.6));return o;};
 // 買った家（建て替えていない）の普通の姿は、開いている間は描かない
 const d0=tpDraw;tpDraw=function(WM){const c=!(BUILDMODE||TOURMODE)&&MAP.cities.find(c=>c.name==='ハルシャ'),L=c&&Math.hypot(c.x-VEH.x,c.z-VEH.z)<c.r+350?smPick():null,tw=typeof BU!=='undefined'&&BU.on&&BU.step==='town',op=!!(L&&SHM.ok&&tw&&BU.cam.d<230);
  if(op!==SHM.open){SHM.open=op;TPV++;LAND.dirty=1;if(!op&&SHM.L)for(const s of SHM.L){smFree(s.m0);s.m0=null;}}
  d0.apply(this,arguments);if(!L||!L.length||landTC())return;
  // 形は、街のそばに来たら少しずつ、物件の画面を開いていれば速めに作っておく
  if(!SHM.ok){SHM.job=SHM.job||smJob();const t=performance.now(),m=tw?12:3;while(!SHM.ok&&performance.now()-t<m)SHM.job.next();if(tw)LAND.dirty=1;return;}
  if(!op)return;
  const e=eyeWorld(),D=L.filter(s=>!smOwn(s)).map(s=>[Math.hypot(s.o.x-e[0],s.o.z-e[1],eye[1]),s]).sort((a,b)=>a[0]-b[0]);
  // 細かい形は近い2軒だけ持つ
  D.forEach(([d,s],i)=>{if(s.m0&&(i>1||d>260)){smFree(s.m0);s.m0=null;}});const n=D.find(([d,s],i)=>i<2&&d<190&&!s.m0);if(n){if(!SHM.fj||SHM.fs!==n[1]){SHM.fs=n[1];SHM.fj=smFine(n[1]);}const t=performance.now();while(performance.now()-t<5&&!SHM.fj.next().done);if(n[1].m0)SHM.fj=null;}
  for(const[d,s]of D){if(d>420)break;const p=s.s=s.s||{x:s.o.x,z:s.o.z,a:s.o.a,l:s.o.l,w:s.o.w};if(!s.m1){s.m1=smMesh(s.g1);s.g1=null;}const M=M4.mul(WM,baMat(p));if(!smSee(M))continue;gl.useProgram(PM.p);drawMesh(mtMesh(s.u,0),M);drawMesh(s.m0||s.m1,M);if(d<170)smFolk(s,M);}
  gl.useProgram(PM.p);};}
/* ---- 店員：乗組員と同じ人の形。立っているだけ ---- */
const SHMF=['トバ','ナギ','ハク','シマ','ロウ','イサ','クジ','タマ','モリ','セン','アオ'];
function smFolk(s,M){if(HM.st!==2){hmLoad();return;}const L=[];SMQ[s.k].C.forEach(([x,z,r],i)=>{const n=Object.keys(SMQ).indexOf(s.k)*3+i,cr=(s.cr=s.cr||[])[i]=s.cr&&s.cr[i]||{id:9100+n,name:SHMF[n%SHMF.length],col:'#5a5f58',job:'cook'},ra=-(r||0)*Math.PI/180;if(typeof MHP!=='undefined'&&Math.hypot(M[12]-eye[0],M[14]-eye[2])<60&&MHP.folk(cr,x,.05,z,ra,M))return;const o=hmGet(cr,1);if(!o)return;if(o!==cr._o){cr._o=o;hmPlace(o,cr,{kind:'stand',ab:o.ab,ph:0});hmSkinAll([[o]]);}const a=-(r||0)*Math.PI/180;L.push([o,M4.mul(M4.tr(x,.05,z),axisRot([0,1,0],a))]);});HMBUD=0;if(L.length)hmDrawGL(L,M);}
