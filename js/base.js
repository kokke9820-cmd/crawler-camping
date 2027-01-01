'use strict';
/* ==== 荒野の基地（作者の依頼 2026-12-24） ====
   ・場所：止まって旗を押すと、空から見下ろす画面になる（作者が選択：配置案3）。周り1.5kmの資源が見え、旗を動かして決める
   ・造成：「実際の地形に線を引いて領域や建物の配置、地均しや造成をしていく」（作者の指示）。地面に指で線を引くと、囲んだ所が敷地・建物の場所・道になる
   ・BA.L＝基地（3つまで）。1つの基地は {id,x,z,A:[形]}。形は k＝area（平らにする敷地。P 角・h 高さ）・road（坂道。P [x,z,高さ]・w 半分の幅）・house（建物の場所。x,z,a 向き,l,w）
   ・地面の高さは groundH に重ねる。切った所・盛った所のふちは、横1.5に縦1の土手でまわりへつなぐ（本物の盛り土と同じくらいの傾き）
   先に読む物：map.js・land.js・game.js・my-town.js。旅の保存は crawlerBase（core.js の TRIPKEYS） */
const BA={L:[],T:[],max:3,R:1500,reach:260,slope:1.5};
const baNum=v=>typeof v==='number'&&isFinite(v),baPt=p=>Array.isArray(p)&&p.length>1&&p.every(baNum);
const baOk=s=>s&&(s.k==='area'?Array.isArray(s.P)&&s.P.length>2&&s.P.every(baPt)&&baNum(s.h):s.k==='road'?Array.isArray(s.P)&&s.P.length>1&&s.P.every(p=>baPt(p)&&p.length>2)&&baNum(s.w):s.k==='house'&&[s.x,s.z,s.a,s.l,s.w].every(baNum)&&(s.b==null||typeof s.b==='string'&&[s.m||0,s.p||0].every(baNum))&&(s.v==null||Array.isArray(s.v)&&s.v.every(v=>v&&typeof v.id==='string'&&baNum(v.u))));
const baCp=s=>{const o=Object.assign({},s);delete o.bb;return o;};
let cvJson=()=>BA.V0;/* 隊の車両と、街に預けた車両（js/convoy.js が入れる） */const baJson=()=>JSON.stringify({v:1,V:cvJson(),T:BA.T.length?BA.T.map(p=>Object.assign({},p)):undefined,L:BA.L.map(b=>({id:b.id,x:b.x,z:b.z,st:b.st||0,C:b.C&&b.C.length?b.C:undefined,P:b.P,off:b.off&&b.off.length?b.off:undefined,S:b.S&&Object.keys(b.S).length?b.S:undefined,A:b.A.map(baCp),D:b.D&&b.D.length?b.D.map(baCp):undefined/* 予定の線。まだ建材を使っていない */}))});
const baSave=()=>{if(BUILDMODE||TESTMODE)return;try{localStorage.setItem('crawlerBase',baJson());}catch(e){saveWarn('基地を保存できませんでした（端末の保存場所がいっぱいです）');}};
/* ---- 形と高さ ---- */
// 点から多角形のふちまで。中はマイナス
function baSd(P,x,z){let d=1e18,c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1),0,1),q=(a[0]+ex*t-x)**2+(a[1]+ez*t-z)**2;if(q<d)d=q;if((a[1]>z)!==(b[1]>z)&&x<ex*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return Math.sqrt(d)*(c?-1:1);}
// 道：[ふちまで, そこの道の高さ]
function baRd(s,x,z){let d=1e18,h=0;const P=s.P;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1),0,1),q=(a[0]+ex*t-x)**2+(a[1]+ez*t-z)**2;if(q<d){d=q;h=a[2]+(b[2]-a[2])*t;}}return[Math.sqrt(d)-s.w,h];}
function baBB(s){if(s.bb)return s.bb;const b=[1e9,1e9,-1e9,-1e9];for(const p of s.P){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1]);}const m=60+(s.w||0);return s.bb=[b[0]-m,b[1]-m,b[2]+m,b[3]+m];}
function baShape(s,x,z,h){if(s.k==='house')return h;const b=baBB(s);if(x<b[0]||z<b[1]||x>b[2]||z>b[3])return h;let d,y;if(s.k==='area'){d=baSd(s.P,x,z);y=s.h;}else[d,y]=baRd(s,x,z);const o=Math.max(0,d),e=s.sm?o<5?o*o/25:(o-2.5)/2.5/* スロープ：ふちを丸めて、ゆるくつなぐ */:o/BA.slope;return clamp(h,y-e,y+e);}
const baNear=(b,x,z)=>Math.abs(b.x-x)<420&&Math.abs(b.z-z)<420;
function baH(x,z,h){for(const b of BA.L)if(baNear(b,x,z)){for(const k of['area','road'])for(const s of b.A)if(s.k===k)h=baShape(s,x,z,h);}return h;}
// 造成した平らな所か（m＝ふちからの余り）
const baOn=(x,z,m)=>BA.L.some(b=>baNear(b,x,z)&&b.A.some(s=>{if(s.k==='house')return false;const q=baBB(s);return x>q[0]&&z>q[1]&&x<q[2]&&z<q[3]&&(s.k==='area'?baSd(s.P,x,z):baRd(s,x,z)[0])<m;}));
let baRaw=groundH;{const g0=groundH;baRaw=g0;groundH=function(x,z){const h=g0(x,z);return BA.L.length?baH(x,z,h):h;};}
const BASURF=SURF.push({name:'ならした土',spd:1.1,col:[164,128,92]})-1;
{const s0=surfAt;surfAt=function(x,z){return BA.L.length&&baOn(x,z,0)?BASURF:s0(x,z);};}
{const r0=rocksIn;rocksIn=function(cx,cz){const L=r0(cx,cz);return BA.L.length&&BA.L.some(b=>Math.abs(b.x-(cx+.5)*RCELL)<420+RCELL&&Math.abs(b.z-(cz+.5)*RCELL)<420+RCELL)?L.filter(o=>!baOn(o.x,o.z,(o.r||0)+3)):L;};}
// 土の色：ふみ固めた敷地はくすんだ茶、削りたて・盛りたての土手は濃い赤茶、道は明るい砂利（どこを造ったか、離れても分かるように）
{const c0=ldCol;ldCol=function(x,z,t,h,ny,S){let c=c0(x,z,t,h,ny,S);if(BA.L.length&&t!==255)for(const b of BA.L){if(!baNear(b,x,z))continue;let a=1e9,r=1e9;for(const s of b.A){if(s.k==='house')continue;const q=baBB(s);if(x<q[0]||z<q[1]||x>q[2]||z>q[3])continue;if(s.k==='area')a=Math.min(a,baSd(s.P,x,z));else r=Math.min(r,baRd(s,x,z)[0]);}
  if(a>1e8&&r>1e8)continue;const n=fbm(x/14,z/14,641,2)*.25;if(Math.min(a,r)>0){const d=Math.abs(baH(x,z,baRaw(x,z))-baRaw(x,z));c=lerp3(c,[.47,.30,.20],clamp(d/1.6,0,1)*(.62+n));}else if(r<=.6)c=lerp3(c,[.80,.71,.58],.72+n);else c=lerp3(c,[.56,.43,.32],.5+n);}return c;};}
// 変えた所の地面だけを調べ直す
function baRedraw(q){BA.ver=(BA.ver||0)+1;for(const g of LAND.G){if(!g.live||g.i===3)continue;const S=g.S,h=g.N/2+LDM,i0=Math.max(g.cx-h,Math.floor(q[0]/S)),i1=Math.min(g.cx+h,Math.ceil(q[2]/S)),j0=Math.max(g.cz-h,Math.floor(q[1]/S)),j1=Math.min(g.cz+h,Math.ceil(q[3]/S)),P=[];if(i1<i0||j1<j0)continue;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){ldSample(g,i,j,ldIx(g,i,j));P.push(i,j);}const p0=g.P;ldMark(g,P);g.P=p0;if(!g.pend)ldFinish(g);}
 // 岩は新しい高さで作り直す（敷地の中の岩はなくなる）。できるまでは前の形を見せる
 for(const[k,c]of RCM){const[i,j]=k.split(',').map(Number);if((i+1)*RCELL>q[0]&&i*RCELL<q[2]&&(j+1)*RCELL>q[1]&&j*RCELL<q[3])c.lod=-1;}RCJ=null;
 LAND.dirty=1;if(typeof recenterTerrain==='function')recenterTerrain();}
/* ---- 建てられる場所か。だめなら短い理由 ---- */
function baWhy(x,z){for(const c of MAP.draws||MAP.cities){const m=(c.r||300)+(MAP.cities.includes(c)?2000:300);if(Math.hypot(c.x-x,c.z-z)<m)return MAP.cities.includes(c)?'街に近すぎます':'ほかの建物に近すぎます';}
  const r=crtR(x,z);if(r<CRT.zone+300)return'不可侵地域です';if(r>CRT.foot-300)return'山が近すぎます';if(roadDist(x,z)<18)return'道の上です';if(MAP.ruins.some(s=>Math.hypot(s.x-x,s.z-z)<(s.r||200)+300))return'遺跡に近すぎます';if(lakeSDw(x,z)<25)return'水の上です';if(rvSD(x,z)<25)return'川に近すぎます';
  if(MAP.sites.some(s=>s.kind!=='wreck'&&Math.hypot(s.x-x,s.z-z)<s.r+15))return'資源の真上です';if(BA.L.some(b=>Math.hypot(b.x-x,b.z-z)<800))return'前の基地に近すぎます';
  const e=12,a=[[e,0],[-e,0],[0,e],[0,-e]].map(q=>baRaw(x+q[0],z+q[1]));return Math.hypot(a[0]-a[1],a[2]-a[3])/(2*e)>.45?'坂が急すぎます':'';}
const baSites=(x,z)=>MAP.sites.filter(s=>s.kind!=='wreck'&&s.kind!=='ruin'&&s.res&&Math.hypot(s.x-x,s.z-z)<BA.R);
if(!BUILDMODE)try{const o=JSON.parse(localStorage.getItem('crawlerBase')||'null');BA.T0=o&&Array.isArray(o.T)?o.T:[];/* 街の物件。中身を確かめて BA.T に入れるのは js/town-prop.js */BA.T=BA.T0;BA.V0=o&&Array.isArray(o.V)&&o.V.length?o.V:undefined;if(o&&Array.isArray(o.L))BA.L=o.L.filter(b=>b&&baNum(b.x)&&baNum(b.z)&&Array.isArray(b.A)).slice(0,BA.max).map(b=>Object.assign(b,{st:baNum(b.st)?Math.max(0,b.st):0,A:b.A.filter(baOk),D:Array.isArray(b.D)?b.D.filter(baOk):[],C:Array.isArray(b.C)?b.C.filter(c=>c&&typeof c.name==='string'&&baNum(c.id)&&baNum(c.pay)).map(c=>Object.assign(c,{pr:c.pr&&typeof c.pr==='object'?c.pr:{},w:null})):[],off:Array.isArray(b.off)?b.off.filter(baNum):[],P:b.P&&typeof b.P==='object'?b.P:undefined,S:Object.fromEntries(Object.entries(b.S||{}).filter(([k,v])=>RES[k]&&baNum(v)&&v>0))}));}catch(e){}
