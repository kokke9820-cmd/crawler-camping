'use strict';
/* ==== ドゥルガルの警備の二脚車両を、自分の車両として組める部品にする（作者の指示 2026-12-28「これを自由制作の見本に加えてください。手直しして再度送ります。」） ====
   形の元は js/babel-guard.js（街を見回る二脚と同じ物）。ここでは、それを1つずつ動かせる部品に分ける。元の形を直すと、こちらも変わる。
   ・脚：js/guard-legs.js。LEGT の gd_guard（「足回り」→「脚」の二足の並び）。太もも・すね・足首・足は bipMeshes の M に入れるので、部分ごとに動かす・歩く・跳ぶ・塗るは、ほかの二足と同じ仕組みがそのまま効く
   ・胴と武器：貼る部品 BKT の gd_〇〇（GPDN の表）。選ぶ・動かす・回す・大きさ・左右対称・塗る・撤去は、貼る部品の仕組みのまま。棚の場所は js/block-cat.js の BKH（前からある見出しに入れた）
   ・武器3つは BGWN に入れて撃てる。強さと値段は手本の武装と同じ。腕の先に付く武器なので、左右に振れる角度は GPARC まで（それより回すと胴にめり込む）
   ・見本は js/guard-legs.js の gpSample。3×2 の小さな車台を胴の中に隠し、操縦席と機関を入れてある
   babel-guard.js のすぐ後、start.js の前に読む（保存した車両の、起動の組み立てで使うため） */
// 部品の列を、m で写して作り直す（面の向きも。kx,ky,kz＝伸び縮み）
function gpMap(P,m,d){return P.map(p=>{const q=partOf(p.faces.map(f=>{const v=f.v.map(m),r=m(f.fc.map((c,i)=>c-f.n[i]*.02)),g=polyFace(v,f.c,r);for(const k of['em','sm','ns','hd'])if(f[k])g[k]=f[k];if(f.pn)g.pn=f.pn.map(d);return g;}),p);for(const k of['sm','nsm','dirt','gt'])if(p[k])q[k]=p[k];return q;});}
/* ---- 貼る部品 ---- 向き：t＝下の面を付ける、f＝後ろの面を付ける、r＝前の面を付ける、s＝横の面を付ける（右側の形。左は左右を返す） */
const GPDN={hull:['二脚の警備車の胴','t'],front:['二脚の警備車の前の装甲とのぞき窓','f'],hip:['二脚の警備車の腰','t'],side:['厚い鋲の装甲板','s'],eng:['機関の箱と2本の排気管','r'],eye:['探照灯と望遠の見張り台','t'],ant:['長い2本のアンテナ','t'],
  smoke:['三連の発煙筒','s'],can:['燃料の缶2つ','s'],roll:['丸めた布','t'],gunr:['二脚の右腕の機関砲','s'],gunl:['二脚の左腕の6本銃身','s'],mis:['8連のミサイルの箱','s']},GPDM=new Map(),GPARC=.45;
// 部品の大きさの枠（最初に公開した形の寸法）。形を作り込んでも枠は変えない：前に置いた部品と、保存した車両の位置と比率がずれないように。細部が少しはみ出すのはよい
const GPBX={"hull":[[-1.937,-1.55,-0.28],[2.314,1.55,3.146]],"front":[[-1.36,0.166,1.391],[1.36,2.42,2.478]],"hip":[[-1.116,-1,-1.411],[1.136,1,0.18]],"side":[[-1.62,0.3,1.488],[1.5,2.5,1.645]],"eng":[[-1.144,0.55,1.75],[1.144,3.332,2.692]],"eye":[[0.01,-1.135,2.6],[0.855,-0.1,3.85]],"ant":[[-1.914,-1.376,2.6],[-1.56,-1.035,5.703]],"smoke":[[1.15,2.42,1.22],[1.895,2.949,1.653]],"can":[[-2.2,1.42,1.14],[-1.76,1.96,1.42]],"roll":[[-2.075,-0.95,2.565],[-1.645,0.95,2.995]],"gunr":[[-1.042,0.8,1.5],[3.955,2.45,2.731]],"gunl":[[-0.845,0.93,1.5],[2.775,2.45,2.711]],"mis":[[-1.046,2.15,1.88],[0.98,3.349,2.818]]};
let GPSRC=null;
// 元の形を1度だけ組み、名札で分ける。座標は胴の回る所が原点（x＝前、y＝上、z＝右）
function gpSrc(){if(GPSRC)return GPSRC;const S={},add=(k,p)=>(S[k]=S[k]||[]).push(p),L0=GDLITE;GDLITE=0;try{for(const p of gdBody()){const t=p.gt;if(/-1$/.test(t))continue;add(t.replace(/1$/,''),p);}for(const p of gdHip())add('hip',p);
    const A=GDJ.arm,at=P=>gpMap(P,v=>[v[0]+A[0],v[1]+A[1],v[2]+A[2]-.12],n=>n),L=gdGunL();
    S.gunr=[...S.sh,...at(gdGunR()).map(p=>(p.gw=1,p))];S.gunl=[...S.sh,...at(L.filter(p=>p.gt!=='mis')).map(p=>(p.gw=1,p))];S.mis=at(L.filter(p=>p.gt==='mis')).map(p=>(p.gw=1,p));}finally{GDLITE=L0;}
  return GPSRC=S;}
const GPDG={gunr:{p:[.15,1.85,2.26],m:[3.95,1.85,2.26]},gunl:{p:[.15,1.79,2.26],m:[2.78,1.79,2.26]},mis:{p:[-.05,2.7,2.32],m:[.95,2.9,2.32]}};
const gpHex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),gpLum=c=>c[0]*.3+c[1]*.59+c[2]*.11,gpNear=(a,b)=>{const s=a[0]+a[1]+a[2]||1,t=b[0]+b[1]+b[2]||1;return Math.abs(a[0]/s-b[0]/t)+Math.abs(a[1]/s-b[1]/t)+Math.abs(a[2]/s-b[2]/t)<.025;};
// 0〜1の割合の面。砂色の装甲は塗れる面、緑の板も塗ったときは一緒に色が変わる（c0＝塗らないときの色）
function gpMesh(k,painted){const key=k+(painted?1:0);let m=GPDM.get(key);if(m)return m;const P=gpSrc()[k],o=GPDN[k][1],Q=o==='t'?p=>[p[0],-p[2],p[1]]:o==='f'?p=>[-p[2],p[1],p[0]]:o==='r'?p=>[p[2],p[1],-p[0]]:p=>[p[0],p[1],p[2]],[lo,hi]=GPBX[k];
  const d=lo.map((l,i)=>hi[i]-l),U=p=>Q(p).map((c,i)=>(c-lo[i])/d[i]),F=[],A=gpHex(GDC.A),B=gpHex(GDC.B),lA=gpLum(A);
  P.forEach((p,pi)=>{for(const f of p.faces){const g={q:f.v.map(U),r:U(f.fc.map((c,i)=>c-f.n[i]*.02)),pi},em=p.em||f.em;if(!em&&gpNear(f.c,A))g.k=clamp(gpLum(f.c)/lA,.15,1.7);else if(!em&&painted&&gpNear(f.c,B))g.k=clamp(gpLum(f.c)/lA*1.02,.15,1.7);else{g.c=f.c;g.fx=1;if(em)g.ek=1;}if(p.sm)g.sm=1;if(p.gw)g.gw=1;F.push(g);}});
  const G=GPDG[k];if(G)F.guns=[{p:U(G.p),m:U(G.m)}];m={F,d:d.map(r3),lo,hi};GPDM.set(key,m);return m;}
for(const[k,[n,o]]of Object.entries(GPDN)){const s='gd_'+k;BKT[s]={g:'警備の二脚車両',n,dr:0,bg:o,gd:k,dc:GDC.A,M:()=>gpMesh(k,0).F,get def(){return gpMesh(k,0).d;}};BKNOK.add(s);}
{const _m=bkMesh;bkMesh=function(B){const T=BKT[B.s];if(!T||!T.gd)return _m.apply(this,arguments);return gpMesh(T.gd,!!(B.c&&B.c!==T.dc)).F;};}
Object.assign(BGWN,{gd_gunr:['二脚の右腕の機関砲','w_twin',GPARC],gd_gunl:['二脚の左腕の6本銃身','gatling',GPARC],gd_mis:['8連のミサイルの箱','w_mpod',GPARC]});

/* ---- 見本 ---- 胴の回る所（元の形の原点）を、車両の中の [x,y,z]（床から）に置く。s＝-1 は左（左右を返す） */
function gpBlk(k,w,s){const{d,lo,hi}=gpMesh(k,0),o=GPDN[k][1],F=FRONT,mid=i=>(lo[i]+hi[i])/2;let p,n,t;
  if(o==='t'){p=[mid(0),lo[2],-mid(1)];n=[0,1,0];t=[F,0,0];}else if(o==='f'){p=[lo[2],mid(1),-mid(0)];n=[F,0,0];t=[0,0,-F];}else if(o==='r'){p=[-lo[2],mid(1),mid(0)];n=[-F,0,0];t=[0,0,F];}else{p=[mid(0),mid(1),lo[2]*s];n=[0,0,s*F];t=[F,0,0];}
  return{s:'gd_'+k,o:[p[0]*F+w[0]+L/2,p[1]+w[1],p[2]*F+w[2]+W/2].map(r3),n,t,a:d[0],b:d[1],h:d[2],f:o==='s'&&s<0};}
