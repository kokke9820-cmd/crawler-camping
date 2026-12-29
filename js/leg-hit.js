'use strict';
/* ==== 脚の車両への弾の当たり方（作者の指摘 2026-12-29「多脚戦車が他車種と比べてすぐ脚を破壊されている気がする」） ====
   前は、車体の底から地面までの全部を「足回り」の1つの箱と見なしていたので、脚と脚のすき間に来た弾も全部、脚への命中になっていた。脚が長い車両ほど、弾の大半が脚に当たった。
   ・脚の車両は、本当に脚のある所を通った弾だけが脚に当たる。すき間を通った弾は車体の下を抜ける。
   ・おまかせのねらいは、低い所（車体の底より下）へ向く分を、ほかの足回りと同じくらい（LGH.lo）までにする。「足回りを狙う」ときは、脚そのものを狙う。
   生物とハマガニの敵（V.an・V.cr）、履帯・タイヤは前のまま。V.lgs＝脚ごとの [点の並び, 太さの並び, 左右]。止まった姿で調べる */
const LGH={lo:.35,r:.6};
// 止まった姿の脚を1回だけ「描かずに記録」して、関節の位置を取る（js/legs-late.js の LZREC）
function lghScan(){const S=Object.assign({},LEGST),g0=GGF,b0=VT.bob,r0=LZREC,o=(legCfg().wh||0)*.12*legClear(),A=[],rec=LZREC=[];
  try{Object.assign(LEGST,{amp:0,off:o,ff:0,gd:{}});GGF=null;VT.bob=0;drawLegs(M4.id());}finally{LZREC=r0;for(const k in LEGST)if(!(k in S))delete LEGST[k];Object.assign(LEGST,S);GGF=g0;VT.bob=b0;}
  const w=legGeom().w;let c=null;for(const q of rec){const M=q.X,p=[M[12],M[13]+o,M[14]],i={s0:0,'s0+':0,s1:1,s2:2}[q.id];
    if(q.id==='s0'){c={P:[],R:[]};A.push(c);}if(!c)continue;if(i!=null){c.P.push(p);c.R.push(w[i]*LGH.r);}else if(/^foot/.test(q.id)&&c.P.length){c.P.push(p);c.R.push(w[2]*LGH.r);c=null;}}
  return A.filter(c=>c.P.length>2).map(c=>[c.P,c.R]);}
// 自分の車両は、初めて撃たれるか狙われるまで調べない（組み立て中を重くしない）。相手の車両は組み立てのときに調べる
const lghGet=()=>{try{const A=lghScan();return A.length?A:null;}catch(e){console.warn(e);return null;}};
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(!V||!V.zones||!legMode())return V;if(CB.building)V.lgs=lghGet();
  else Object.defineProperty(V,'lgs',{configurable:true,enumerable:true,get(){const v=lghGet();Object.defineProperty(V,'lgs',{value:v,writable:true,enumerable:true,configurable:true});return v;}});return V;};}
const lghOn=T=>!!(T&&!T.an&&!T.cr&&T.lgs);
// 弾の道 a→b（車両の中の位置）が、いちばん先に触れる脚。y が top より下の所だけを見る。戻り値 {t, p, z 脚の左右の位置}
function lghRay(T,a,b){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],A=v3.dot(d,d)||1e-9,top=T.FY-.12;let R=null;
  for(const[P,W_]of T.lgs)for(let i=0;i<P.length-1;i++){let p=P[i],q=P[i+1];if(p[1]>top&&q[1]>top)continue;
    const cut=(u,v)=>{const k=(top-u[1])/(v[1]-u[1]);return[u[0]+(v[0]-u[0])*k,top,u[2]+(v[2]-u[2])*k];};if(p[1]>top)p=cut(p,q);else if(q[1]>top)q=cut(q,p);
    // 2つの線分のいちばん近い所
    const e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],r=[a[0]-p[0],a[1]-p[1],a[2]-p[2]],E=v3.dot(e,e)||1e-9,f=v3.dot(e,r),c=v3.dot(d,r),B=v3.dot(d,e),D=A*E-B*B;
    let s=D>1e-9?clamp((B*f-c*E)/D,0,1):0,t=clamp((B*s+f)/E,0,1);s=clamp((B*t-c)/A,0,1);
    const x=[0,1,2].map(n=>a[n]+d[n]*s),g=Math.hypot(...[0,1,2].map(n=>x[n]-p[n]-e[n]*t));if(g>W_[i]||x[1]>top||x[1]<0)continue;if(!R||s<R.t)R={t:s,p:x,z:p[2]+e[2]*t};}
  return R;}
{const _r=cbRay;cbRay=function(s,p1){const T=s.to;if(!lghOn(T))return _r(s,p1);const TS=T===CB.opp?{x:T.x,y:T.y,z:T.z,h:T.h}:cbMeS(),a=cbToL(TS,[s.x,s.y,s.z]),b=cbToL(TS,p1);
  // 車体の箱（底から上）
  const lo=[-T.hl,T.FY-.1,-T.hw],hi=[T.hl,T.H,T.hw];let t0=0,t1=1,ax=-1,ok=true;for(let i=0;i<3&&ok;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-9){if(a[i]<lo[i]||a[i]>hi[i])ok=false;continue;}let u=(lo[i]-a[i])/d,v=(hi[i]-a[i])/d;if(u>v)[u,v]=[v,u];if(u>t0){t0=u;ax=i;}t1=Math.min(t1,v);if(t0>t1)ok=false;}
  const L=lghRay(T,a,b),dl=cbNorm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);let pl;
  if(L&&(!ok||L.t<t0)){pl=L.p;if(pl[2]*L.z<=0)pl[2]=L.z||.01;ax=Math.abs(dl[0])>Math.abs(dl[2])?0:2;}
  else if(ok){if(ax<0)ax=1;pl=[0,1,2].map(i=>a[i]+(b[i]-a[i])*t0);if(ax===1&&dl[1]>0)pl[1]=T.FY-.12;/* 下から底に当たった弾は、足回りの分（決まりどおり） */}else return null;
  return{pl,ax,dl,p:cbToW(TS,pl),TS};};}
{const _a=cbAimPt;cbAimPt=function(TV,TD,mode){if(!lghOn(TV)||mode==='weap')return _a.apply(this,arguments);const r=()=>Math.random()*2-1;
  if(mode==='gear'){const c=TV.lgs[Math.random()*TV.lgs.length|0][0],n=c.length,i=n-3+(Math.random()*2|0),k=Math.random();return[0,1,2].map(j=>c[i][j]+(c[i+1][j]-c[i][j])*k).map((v,j)=>j===1?clamp(v,.2,TV.FY-.2):v);}
  const p=_a.apply(this,arguments),lo=Math.max(.4,TV.cl*.6),hi=TV.H*.85,f=clamp((TV.FY-lo)/Math.max(.1,hi-lo),0,1);
  if(p&&p[1]<TV.FY&&f>LGH.lo&&!WAI.hi&&Math.random()>LGH.lo*(1-f)/(f*(1-LGH.lo)))p[1]=cbRnd(TV.FY,Math.max(TV.FY+.1,hi));return p;};}
