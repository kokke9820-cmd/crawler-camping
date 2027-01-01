'use strict';
/* ==== 大砲とレール砲は、弾が遮蔽に当たるときは撃たず、撃てる所へ動く（作者の指示 2027-01-01「遮蔽にぶつかったりする際に撃たないよう移動するようにしたい」） ====
   ・前からの見通し（js/weapon-aim.js の waLos）は、砲の根元から相手の真ん中と上への線だけを見る。砲口の場所・ねらう所の低さ・横の広がりを見ないので、遺跡では、大砲の弾の17%が手前の建物に当たっていた
   ・ここでは、砲口から相手の見えている所（9か所）へ、弾が通る線を引いて調べる。1つも通らなければ撃たない（撃てない理由は「地形に隠れている」と同じ hill）。通る所があれば、そこだけをねらう
   ・自動の車両は、どちらへ動けば先に弾が通るかを調べて、その横へ動く。装填している間も調べるので、撃てるようになる前に動き始める
   弾の線をさえぎる物（地面・岩・建物・残骸・止まっている車両）は tuRay だけで決める。遮蔽になる物を増やすときは、そこへ足す。数字は仮 */
const TUA={cell:.3/* 調べ直す間 秒 */,now:.06/* 装填がすんで、いまにも撃つとき */,P:[[0,.55],[0,.85],[.6,.6],[-.6,.6],[0,.3],[.6,.85],[-.6,.85],[.6,.3],[-.6,.3]]/* ねらう所：[相手の体の横の位置, 高さの割合] */,S:[5,10,17,26]/* 横へ動いて見る長さ m */,tries:5,need:.25/* 9か所のうち、この割合が通れば撃つ */};
const tuHv=k=>k==='he'||k==='rail';
// p から q まで、弾が何にも当たらずに進めるか。砲口が岩の中にあるときは、外へ出た所から見る（弾の決まりと同じ）
function tuRay(p,q,A,B){const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],L=Math.hypot(dx,dy,dz)||1;
  {const n=Math.min(60,Math.ceil(L/4));for(let i=1;i<n;i++){const t=i/n;if(groundH(p[0]+dx*t,p[2]+dz*t)+.25>p[1]+dy*t)return false;}}
  if(AR.on&&amAny()){let a=p;for(let i=1;i<9&&amAt(...a);i++){if(i>=L)return true;a=[p[0]+dx*i/L,p[1]+dy*i/L,p[2]+dz*i/L];}if(amRay(a,q)<=1)return false;}
  return SHC.see(p,q,A,B);/* 残骸と止まっている車両（js/shot-cover.js）。A・B＝撃つ車両とねらう相手 */}
// 砲口の場所。yw＝砲の向き
function tuMuz(w,S,yw){const d=w.nrm?w.fwd.map((v,i)=>v*Math.cos(yw)-w.zax[i]*Math.sin(yw)):rotVec(w.base,yw);return cbToW(S,[w.pos[0]+d[0]*w.reach,w.pos[1]+(w.nrm?d[1]*w.reach:0),w.pos[2]+d[2]*w.reach]);}
// 相手の体の手前の面の、ねらう所（世界の場所）
function tuPts(m,TV,TS){const x=TS.x-m[0],z=TS.z-m[2],l=Math.hypot(x,z)||1,a=cbDirL(TS,[-z/l,0,x/l]),f=cbDirL(TS,[x/l,0,z/l]),hw=Math.min(TV.hl/Math.max(.05,Math.abs(a[0])),TV.hw/Math.max(.05,Math.abs(a[2]))),hf=Math.min(TV.hl/Math.max(.05,Math.abs(f[0])),TV.hw/Math.max(.05,Math.abs(f[2]))),y0=Math.max(.4,(TV.cl||0)*.6);
  return TUA.P.map(([s,h])=>[TS.x-x/l*hf*(1-Math.abs(s)*.5)-z/l*hw*s,TS.y+y0+(TV.H-y0)*h,TS.z-z/l*hf*(1-Math.abs(s)*.5)+x/l*hw*s]);}
const tuSkip=TV=>TV.K&&(TV.K.gi||TV.K.mk||TV.K.deep)||typeof DPZ!=='undefined'&&DPZ.on;/* とても大きな生き物と大空洞は、前からの見通しのまま */
// 通る割合 0〜1
function tuSee(m,TV,TS,V){let n=0;const P=tuPts(m,TV,TS);for(const p of P)if(tuRay(m,p,V,TV))n++;return n/P.length;}
tuGate=(w,W_,S,al,TV,TS,V)=>{if(!tuHv(W_.k)||tuSkip(TV))return'';const c=w._tu;if(!c||c.T!==TV||ANIMT-c.t>(w._st&&w._st.cd<=.05?TUA.now:TUA.cell)||ANIMT<c.t)w._tu={T:TV,t:ANIMT-(c?0:Math.random()*TUA.cell),k:tuSee(tuMuz(w,S,al),TV,TS,V)};return w._tu.k<TUA.need?'hill':'';};
/* ---------- ねらう所 ---------- 前からの選び方で何回か選び、弾が通る所を使う。通る所が出なければ、上の9か所から選ぶ */
{let Q=null;const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine,bonus,dist){const o=Q;if(tuHv(W_.k)&&!tuSkip(TV)){/* 弾が着くまでに相手が動く先で調べる（cbFireShot の先読みと同じ） */const O=CB.opp,f=mine?[O.front*Math.cos(O.h),O.front*Math.sin(O.h)]:fwdW(),t=(mine?O.v||0:VEH.v||0)*dist/(W_.v||1e9);Q={m:tuMuz(w,S,yw),TS:{x:TS.x+f[0]*t,y:TS.y,z:TS.z+f[1]*t,h:TS.h},TV,V};}else Q=null;try{return _f.apply(this,arguments);}finally{Q=o;}};
 const _a=cbAimPt;cbAimPt=function(TV){const q=Q;if(!q||q.TV!==TV)return _a.apply(this,arguments);let r=null;const nr=p=>{const d=[p[0]-q.m[0],p[1]-q.m[1],p[2]-q.m[2]],l=Math.hypot(...d)||1,k=Math.max(0,1-TV.hw*.9/l);return[q.m[0]+d[0]*k,q.m[1]+d[1]*k,q.m[2]+d[2]*k];};
   for(let i=0;i<TUA.tries;i++){const p=_a.apply(this,arguments);r=r||p;if(tuRay(q.m,nr(cbToW(q.TS,p)),q.V,TV))return p;}
   const L=tuPts(q.m,TV,q.TS).filter(p=>tuRay(q.m,p,q.V,TV));return L.length?cbToL(q.TS,L[(Math.random()*L.length)|0]):r;};}
/* ---------- 撃てる所へ動く ---------- 左右のどちらへ動けば、先に弾が通るか。両方とも通らなければ、前からの動き（回りこむ・道にそって近づく）のまま */
{const _l=aiLane;aiLane=function(U,T){const w=aiTop(U);if(!w||!tuHv(w.st.k)||w._why!=='hill'||tuSkip(T))return _l.apply(this,arguments);const[ux,uz]=aiVec(U,T),TS={x:T.x,y:T.y,z:T.z,h:T.h},r=aiLeg(U,1);
   const a=Math.atan2(uz,ux);for(const s of TUA.S){let b=0,m=TUA.need;for(const o of U.orbit>0?[1,-1]:[-1,1]){const x=U.x-uz*s*o,z=U.z+ux*s*o,X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c;if(arOct(x-X,z-Z)[0]>ARE.R-U.hl-3||(LND.on?lndCl(x-X,z-Z)<r:AMAP.C.some(c=>aiSd(c,x,z)<r))||acWk().some(c=>aiSd(c,x,z)<r))continue;
       const k=tuSee([x+ux*w.reach,groundH(x,z)+w.pos[1],z+uz*w.reach],T,TS,U);if(k>m){m=k;b=o;}}if(b)return b;}
   return _l.apply(this,arguments);};}
/* ---------- 残骸を遮蔽に数える ---------- 隠れる所（acFind）・見えるか（acSee）・立つ場所（mndSpot）が使う。1コマに1回だけ作る */
{const W={k:null,L:[]};acWk=()=>{if(!AR.on)return[];const A=SHC.list();if(W.k!==A){W.k=A;W.L=A.filter(b=>b.O&&!arLive(b.O)).map(b=>Object.assign({},b,{o:b.O}));}return W.L;};
 // 線が箱を横切る間の、高さを比べる
 const cut=(c,a,ha,b,hb)=>{const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c,x=X+a[0]-c.x,z=Z+a[1]-c.z,dx=b[0]-a[0],dz=b[1]-a[1];let t0=0,t1=1;for(const[p,d,l]of[[x*c.c+z*c.s,dx*c.c+dz*c.s,c.l],[z*c.c-x*c.s,dz*c.c-dx*c.s,c.w]]){if(Math.abs(d)<1e-6){if(Math.abs(p)>l)return false;continue;}let u=(-l-p)/d,v=(l-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);}
   if(t0>=t1||t0<=0)return false;return Math.min(ha+(hb-ha)*t0,ha+(hb-ha)*t1)<c.y+c.H;};
 const _s=acSee;acSee=function(a,ha,b,hb){const L=acWk();if(L.length){const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c,ya=groundH(X+a[0],Z+a[1])+ha,yb=groundH(X+b[0],Z+b[1])+hb;for(const c of L)if(cut(c,a,ya,b,yb))return false;}return _s(a,ha,b,hb);};}
/* ---------- 工房での案内 ---------- */
{const _n=rcNote;rcNote=function(w){return _n(w)+(tuOn(w)?`<br>砲塔：威力${TUR.d}倍。代わりに、ゆっくり回る`:'');};}
