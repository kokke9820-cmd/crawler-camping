'use strict';
/* ==== バンパーを全部の車体で見えるようにする（作者の指示 2026-12-26「バンパーが全ての車体で表示されるように修整」） ====
   前は、次の車体でバンパーを選んでも出なかった：
   ① 車体の前の形（顔や舳先。t9_・ta_・tb_・uf_・ia_・rv_face・tk_face）を付けた車両：描くのをやめていた → 前の形の先へ付ける
   ② 二輪・トライク・前フォークの付いた車体：付ける所がなかった → 前輪の先に、車軸から出る2本の管で付ける
   ③ 前にブロックや別の正面が出ている車両：中に埋まっていた → 隠れるときだけ、ブロックの先まで前へ出す
   作者が選んだときだけ付ける（bmOn）。見本や前の車両の、はじめの「傾斜」が急に出て姿が変わるのを防ぐため。選んだ印は CFG.nb。
   この仕組みの前に作者が自分で前後に動かしたバンパー（CFG.endT.N.o があり、nb の無い物）は、置いた所のままにする */
const bmOn=()=>CFG.nb===1||!!CFG.nose&&CFG.nose!=='slope'&&CFG.nose!=='none';
// ボンネットを選んだとき：見えているバンパー（はじめの「傾斜」も）を、消さずに先へ付ける（作者の指示 2026-12-26「ボンネットを選んでもバンパーが表示されるようにする」）
function bmKeep(){if(!bgOn()&&!cyFrame()&&CFG.nose!=='none'&&!bmOff())CFG.nb=1;}
const bmOff=()=>{const T=CFG.endT&&CFG.endT.N;return!!(T&&T.off);},bmMoved=()=>{const T=CFG.endT&&CFG.endT.N;return CFG.nb!==1&&!!(T&&T.o&&T.o[0]);};
const bmFull=k=>isT9(k)||isTA(k)||isTB(k)||isUF(k)||isIAN(k)||isRVF(k)||isTKF(k);// 車台の幅いっぱいの、車体の前の形
// 面の集まりを正面から見た、ます目ごとの一番前（x）。sx＝前の向き
function bmMap(P,sx,z0,z1,y0,y1,dy){const NZ=16,NY=8,m=new Float64Array(NZ*NY).fill(-1e9),kz=NZ/(z1-z0),ky=NY/(y1-y0);
  for(const p of P)for(const f of p.faces||[]){const V=f.v;if(f.win||V.length<3)continue;for(let t=1;t+1<V.length;t++){const T=[V[0],V[t],V[t+1]].map(v=>[(v[2]-z0)*kz,(v[1]-dy-y0)*ky,v[0]*sx]),[a,b,c]=T,D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-7)continue;
    const i0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),i1=Math.min(NZ-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),j0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),j1=Math.min(NY-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const x=i+.5,y=j+.5,u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D,v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;const q=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v,k=j*NZ+i;if(q>m[k])m[k]=q;}}}
  return m;}
// ③ ブロックの先：バンパーの高さの正面が半分近く隠れるとき、その前の面の位置（隠れないときは null）
let BMC=['',null];
// 付ける場所は、バンパー・ボンネット・前の部品を選んだときに1度だけ決めて CFG.nbt に覚える。そのあと正面やボンネットを動かしても、バンパーは一緒に動かない（作者の指示 2026-12-26「バンパーと正面やボンネットが一緒に動くのを修整」）。
// k＝選んだ物と車台の大きさ、i＝決めたときにあったブロックの番号、x＝場所（前へ出さないときは null）。ブロックが増えたときは増えた物だけ、減ったときは残った物で決め直す
function bmTip(){if(!bmOn()||bmOff()||bmMoved()){return null;}const A=(Array.isArray(CFG.bk)?CFG.bk:[]).filter(Boolean),I=A.map((B,n)=>B.id==null?'n'+n:B.id),k=[CFG.nose,CFG.bon&&CFG.bon.k,L,W,FRONT,CFG.frm].join(),T=CFG.nbt;let r;
  if(T&&T.k===k){r=T.x;const S=new Set(T.i),N=new Set(I);if(T.i.some(i=>!N.has(i))){const a=bmTip0(A);r=a==null||r==null?null:Math.min(r,a);}const D=A.filter((B,n)=>!S.has(I[n]));if(D.length){const a=bmTip0(D);if(a!=null)r=r==null?a:Math.max(r,a);}}
  else r=bmTip0(A);
  CFG.nbt={k,i:I,x:r};if(r!=null&&CFG.nb!==1)CFG.nb=1;/* 前へ出したことを覚える。あとで動かしても、付け根が元へ戻らないように */return r;}
function bmTip0(BS){if(!BS.length)return null;const d=bgOn()?bgDim():null,xb=d?d.xn:bmBase(),key=JSON.stringify([BS,xb,L,W,FRONT,CFG.nose,r3(FY),r3(effClear())]);if(BMC[0]===key)return BMC[1];
  const hz=d?Math.max(d.nz+.08,d.hb*.86):W/2+.1,ym=d?(bgLy(d,d.xn)+bgWy(d,d.xn))/2-FY:0,hh=d?Math.max(.4,bgWy(d,d.xn)-bgLy(d,d.xn)+.08)/2:0,y1=d?ym+hh:-.04,y0=d?ym-hh:Math.min(y1-.3,Math.max(effClear()-FY,-1.1)),P=[];
  for(const B of BS)if(B&&(d||(B.o[0]-L/2)*FRONT>xb-6)&&!(BKT[B.s]&&BKT[B.s].wpn))try{P.push({faces:bkFaces(B,'#888888')});}catch(e){}
  const m=bmMap(P,FRONT,-hz,hz,y0,y1,FY),H=[...m].filter(x=>x>xb+(d?.04:.55)).sort((a,b)=>a-b),r=H.length>=m.length*(d?.12:.42)?r3(H[Math.floor(H.length*(d?.92:.8))]):null;/* バギーは鼻が細く、薄いバンパーが少しの出っぱりでも埋まるので、早めに前へ出す */BMC=[key,r];return r;}
const bmBase=()=>L/2+.25+(bonOf()&&!bmFull(CFG.bon.k)?bonLen()||0:0);// バンパーの付け根（前＝＋）
// 縮めて付ける：幅の半分 hz、高さ y0〜y1、付け根 x
function bmFit(base,x,hz,y0,y1,cl,ds,thin){const n=base.length,f0=FY,ac=CFG.acc,bn=CFG.bon,T=CFG.endT&&CFG.endT.N,zN=Math.max(.95,hz*1.15),H=.95,k=hz/zN,ky=(y1-y0)/H;
  FY=cl+H;CFG.acc=Object.assign({},ac,{ant:false,lights:true});delete CFG.bon;if(T)delete CFG.endT.N;
  try{noseParts(base,0,-zN,zN,cl);}finally{FY=f0;CFG.acc=ac;if(!ac)delete CFG.acc;if(bn)CFG.bon=bn;if(T)CFG.endT.N=T;}
  // 二輪では、車体につながる後ろの板の厚み（付け根から0.5m）を薄くする。箱が付いたように見えるため
  if(thin){const q=v=>[v[0]<.5?v[0]*.3:v[0]-.35,v[1],v[2]];for(const p of base.slice(n)){for(const f of p.faces||[]){f.v=f.v.map(q);if(f.fc)f.fc=q(f.fc);}if(isFinite(p.cx))p.cx=q([p.cx,0,0])[0];for(const g of p.lines||[]){g.segs=g.segs.map(([a,b])=>[q(a),q(b)]);if(g.c)g.c=q(g.c);}}}
  const M=M4.id();M[0]=ds;M[5]=ky;M[10]=k;M[12]=x;M[13]=y0-cl*ky;xfParts(base.slice(n),M);return n;}
function bmDone(base,n,piv){const R=base.slice(n);for(const p of R)p.endK='N';const m=endM('N',piv);if(m)xfParts(R,m);}
// ② 前輪の先へ付ける（二輪・トライク・前フォーク）
function bmWheel(base,cl){if(!bmOn()||bmOff()||!tireMode())return;const A=tirePts();if(!A.length)return;const xm=Math.max(...A.map(q=>q.x*FRONT)),F=A.filter(q=>q.x*FRONT>xm-.3),R=Math.max(...F.map(q=>q.R)),e=Math.max(...F.map(q=>Math.abs(q.zc)+q.w/2)),one=F.every(q=>q.mnt),
  hz=one?Math.max(.3,e+.16):e*.92,zt=one?e+.1:Math.max(.12,Math.min(...F.map(q=>Math.abs(q.zc)-q.w/2))-.12),h=clamp(R*.95,.34,.62),y0=R-h*.42,x=xm+R+(one?.07:.05),n=bmFit(base,x,hz,y0,y0+h,cl,clamp(R*.85,.3,.6),one),c='#34373a';
  for(const s of[-1,1]){const z=s*zt,zb=s*Math.min(zt,hz*.8);if(one){base.push(cyTube([xm-.03,R,s*(e-.05)],[xm-.03,R,z+s*.03],.03,c,10));}
    base.push(cyTube([one?xm-.02:Math.min(xm-.1,L/2-.05),one?R:Math.max(R,cl+.12),z],[x+.06,R+h*.12,zb],.022,c,10),cyTube([one?xm-.02:Math.min(xm-.1,L/2-.05),one?R:Math.max(R,cl+.12),z],[x+.06,R-h*.24,zb],.017,c,10));}
  bmDone(base,n,[x,R,0]);}
{const _c=cyFrameParts;cyFrameParts=function(base,cl){const r=_c.apply(this,arguments);if(cyFrame()&&!bgOn())try{bmWheel(base,cl);}catch(e){console.error(e);}return r;};}
// ①③ ふつうの車台
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf(),full=b&&bmFull(b.k);if(bgOn()&&!full||cyFrame()||!VBN.on)return _n.apply(this,arguments);
  const alone=X=>{const v=CFG.bon;delete CFG.bon;try{return _n.call(this,base,X,z0,z1,cl);}finally{if(v)CFG.bon=v;}};
  if(!full){const t=x>L/2-.6?bmTip():null;if(t==null)return _n.apply(this,arguments);if(b)bonParts(base,x,z0,z1,cl);bmStay(base,bmBase()-.2,t+.05,z0,z1,cl);return alone(Math.max(t-.03,bmBase()));}
  const n0=base.length,r=_n.apply(this,arguments);if(!bmOn()||bmOff())return r;
  // 前の形の、バンパーの高さでの先と幅
  const y1=FY-.04,y0=Math.min(y1-.3,Math.max(cl,FY-1.1)),hz=(z1-z0)/2,zc=(z0+z1)/2,m=bmMap(base.slice(n0),1,zc-hz,zc+hz,y0,y1,0),V=[...m].filter(v=>v>x-.3).sort((a,b)=>a-b),tip=Math.max(x,V.length?V[Math.floor(V.length*.85)]:x,bgOn()?-1e9:bmTip()||-1e9);/* バギーは、組んだあとに bgEnds が縮めて前へ動かす */
  bmStay(base,x-.1,tip+.05,z0,z1,cl);alone(tip-.03);return r;};}
// 車台から新しい付け根までの受けの管
function bmStay(base,xa,xb,z0,z1,cl){if(xb-xa<.35)return;const zc=(z0+z1)/2,w=(z1-z0)/2,y=cl+(FY-cl)*.45,n=base.length;for(const s of[-1,1])base.push(cyTube([xa,y,zc+s*w*.55],[xb,y,zc+s*w*.55],.06,'#34373a',12));for(const p of base.slice(n))p.endK='N';}
// 部品の絵を描くとき（組み立て中でないとき）は、今までどおり
const VBN={on:false};{const _b=buildVehicle0;buildVehicle0=function(){VBN.on=true;try{return _b.apply(this,arguments);}finally{VBN.on=false;}};}
