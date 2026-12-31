'use strict';
/* ==== レール砲（作者の指示 2026-12-31「今のレーザーみたいな見た目から変える。高い貫通力にし、高速で弾体を撃ち出すエフェクトにする。撃った後の武器のダメージ、発射後の火花とバチバチする電気のエフェクトを足す」） ====
   ・貫く力は RAILX.p 倍。装甲を抜くと、車体を突き抜けて反対の面からも出る。入った面は今までどおり（keep）、出た面にも威力の thru 倍の傷みが付く
   ・装甲が残っていても、中の部品まで届く（in＝届く割合。ほかの弾は、装甲がなくなってから45%）
   ・撃つたびに、その砲の耐久が wear の割合だけ減る。尽きると壊れて撃てない。ほかの傷みと同じように、修理で直る
   ・見た目（砲口の火・飛ぶ弾体・突き抜けた火花・焼けた砲身と放電）は js/gun-fx.js。撃つ所と当たる所は js/vehicle.js の cbShoot・cbResolve
   数字（RAILX。js/vehicle.js）はすべて仮 */
for(const k in WSTAT){const w=WSTAT[k];if(w.k==='rail'&&!w.p0){w.p0=w.p;w.p=Math.round(w.p*RAILX.p);}}
// 当たった所から車体の箱を突き抜けて、出る所。{pl：車両の中の位置 z：出た面 p：荒野の位置}
railOut=function(T,h){const lo=[-T.hl,.15,-T.hw],hi=[T.hl,T.H,T.hw];let t=1e9,ax=0;for(let i=0;i<3;i++){const d=h.dl[i];if(Math.abs(d)<1e-6)continue;const u=((d>0?hi[i]:lo[i])-h.pl[i])/d;if(u<t){t=u;ax=i;}}if(!(t>.2&&t<1e3))return null;
  const pl=h.pl.map((v,i)=>v+h.dl[i]*t),z=pl[1]<T.FY-.1?'G'+cbSide(pl[2],T.front):ax===1?'T':ax===0?Math.sign(pl[0])*T.front>0?'F':'B':cbSide(pl[2],T.front);return{pl,z,p:cbToW(h.TS,pl)};};
// 撃ったあと：砲が焼けて傷む
railShot=function(V,D,w,yaw){try{GF.rail(V,w,yaw);w._rs=-(w._rs||1);/* 砲身が左右にある砲は、代わる代わる撃つ */if(!D||!w.hp||w.fw)return;D.c=D.c||{};const a=D.c[w.key]||0;if(a>=w.hp)return;const b=a+w.hp*RAILX.wear;D.c[w.key]=b>w.hp-.01?w.hp:b;
  if(D.c[w.key]>=w.hp){const me=cbMine(V,D);cbLog(`${me?'自分':V.name||'相手'}の${w.name}が焼けて壊れた`);if(me)toast(`${w.name}は、撃ちすぎて焼け、壊れました。修理すると直ります`);}}catch(e){console.warn('レール砲',e);}};
const railTxt=w=>{const n=Math.round(1/RAILX.wear);return`車体を突き抜けて、反対の面と中の部品も傷める<br>撃つたびに砲が傷む（続けて約${n}発で壊れる）`;};
{const _n=rcNote;rcNote=function(w){return _n(w)+(w.st&&w.st.k==='rail'?'<br>'+railTxt(w):'');};}
/* ---- 砲口の場所 ---- 砲の形から、砲身の先と太さを測る（車両を調べるときに1回。同じ砲は控えを使う）。w.rm＝{f：砲身の先 b：付け根 u：武器の場所からの高さ h：砲身の太さの半分 z：左右の砲身までの幅（1本なら0）} */
const RAILM=new Map();
function railMeas(w){const e=(VS.rot||[]).find(r=>r.id===w.rotId);if(!e||!e.parts)return null;const k=w.name+'|'+w.sk+'|'+(w.nrm?1:0);if(RAILM.has(k))return RAILM.get(k);
  const F=w.nrm?w.fwd:w.base,N=w.nrm||[0,1,0],Z=w.nrm?w.zax:v3.cross(F,N),m=e.xf,P=[];let mx=-1e9;for(const p of e.parts)for(const f of p.faces||[])for(const v of f.v||[]){const q=(m?[0,1,2].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]):v).map((x,i)=>x-w.pos[i]),a=v3.dot(q,F);if(a>0){P.push([a,v3.dot(q,N),v3.dot(q,Z)]);if(a>mx)mx=a;}}
  let r=null;const T=P.filter(p=>p[0]>mx*.93);if(T.length&&mx>.2&&mx<40){let lo=1e9,hi=-1e9,zn=1e9,zx=0;for(const p of T){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);zn=Math.min(zn,Math.abs(p[2]));zx=Math.max(zx,Math.abs(p[2]));}r={f:mx,b:mx*.4,u:(lo+hi)/2,h:(hi-lo)/2,z:zn>.3*w.sk?(zn+zx)/2:0};}RAILM.set(k,r);return r;}
afterLoad(()=>{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V&&V.weaps)for(const w of V.weaps)if(w.st.k==='rail')try{w.rm=railMeas(w);}catch(e){console.warn('砲口',e);}return V;};});
// 砲身の線：車両の中の [付け根, 砲口]。d＝今の向き
railAx=(w,d)=>{const r=w.rm;if(!r)return null;const N=w.nrm||[0,1,0],Z=v3.cross(d,N),s=r.z*(w._rs||1),at=a=>w.pos.map((v,i)=>v+d[i]*a+N[i]*r.u+Z[i]*s);return[at(r.b),at(r.f)];};
/* ---- 音 ---- 空気を裂く鋭い音と、そのあとのバチバチという放電 */
Object.assign(SNDSRC,{r_fire:[1.9,function(d,n){const R=rng(2611);sndHiss(d,n,0,2.6,.0025,R,1);sndHiss(d,n,.003,1.5,.03,R,.75);sndHiss(d,n,.01,1.1,.16,R,.12);sndRing(d,n,0,54,1.7,.1);sndRing(d,n,0,97,1,.06);for(const[f,a,c]of[[1340,.2,.05],[2210,.2,.07],[3650,.15,.05]]){sndRing(d,n,.002,f,a,c);sndRing(d,n,.004,f*1.02,a*.6,c);}
  let t=.1;while(t<1.55){const g=(.25+R()*.75)*Math.exp(-(t-.1)/.55)*.8;for(let q=0,m=1+R()*4;q<m;q++){const s=t+q*(.004+R()*.006);sndHiss(d,n,s,g,.0016+R()*.002,R,1);sndRing(d,n,s,1900+R()*3800,g*.22,.004);}t+=.02+R()*R()*.16;}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.85);}]});
{const _m=GF.muz;GF.muz=(W,p,d)=>{if(W.k==='rail')mfSnd('r_fire',p,clamp(.55*Math.pow(W.d/70,.25),.4,.9),clamp(1.05*Math.pow(70/W.d,.12),.8,1.15));return _m(W,p,d);};}
