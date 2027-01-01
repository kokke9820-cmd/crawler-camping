'use strict';
/* ==== 傷みの決まり（作者の指示 2026-12-28） ====
   ・耐久の前に装甲を失い、装甲がなくなった面は、攻撃をそのまま耐久で受ける。
   ・D.z[場所] は「装甲と耐久を合わせて減った量」。はじめの Q.ar までが装甲の分、残り（Q.hp−Q.ar）が耐久の分。保存の形は前と同じ。
   ・車両は、全体の7割を失うか、働きを失うと破壊（下の DMW と js/func-loss.js）。生物は、顔ならそこだけで、ほかは3か所で倒れる（cbWreck）。
   ・車両の前は「目」（作者の決定 2026-12-30）：大破しても戦えるが、EYD.stall 秒は操縦が止まり、そのあとは予備の操縦で走る。速さは EYD.spd 倍、弾は散り、EYD.miss の割合で大きく外れる。運転手の視点では、窓にひび・モニターに砂の嵐。
   ・大破した面にさらに当たると、余った傷みの半分が、残っている中でいちばん弱い面へ抜ける。前と顔へは抜けない（3か所の決まりが2か所で終わらないように）。
   ・大破した面の武装・火器管制席・操縦室は止まり、近い貨物の置き場の中身を半分失う（試験場では失わない）。
   傷みを足すときは、必ず cbHurt を通す。 */
/* ==== 全体の何割を失うと大破するか・突撃の返り（作者の決定 2026-12-31。数字は仮） ====
   ・車両は、7か所の装甲と耐久を合わせた量の DMW.lim（7割）を失うと大破する。戦闘試験でも旅の中でも同じ。生き物とハマガニは前のまま（顔か、3か所）
   ・突撃した側には、相手に与えた傷みの一部が返る。生き物は DMW.back（1割5分）、ラムは形ごと（js/ram.js の rmRet） */
const DMW={lim:.7,back:.15};
const dmSum=D=>{let s=0;for(const z of ZK)s+=(D&&D.z||{})[z]||0;return s;};
// 失った割合（0〜1）
const dmLost=(V,D)=>{let a=0,b=0;for(const z of ZK){const h=V.zones[z].hp;a+=Math.min(h,(D&&D.z||{})[z]||0);b+=h;}return b?a/b:0;};
const dmLeft=(V,D)=>`全体の残りは${Math.max(0,Math.ceil((1-dmLost(V,D))*100))}%です（${Math.round((1-DMW.lim)*100)}%になると大破します）。`;
// 突撃した生き物に返る傷み。顔には返さない（顔は1か所で倒れるため）。自分の突撃でついた傷は、襲われたとは数えない
function dmBack(O,a){a*=DMW.back;if(!(a>0)||!O.dmg||!O.zones)return;const b=dmSum(O.dmg);cbHurt(O,O.dmg,'L',a/2);cbHurt(O,O.dmg,'R',a/2);if(O.last!=null)O.last+=dmSum(O.dmg)-b;}
const DMX={face:[.28,.17],mel:.3,side:.3,leg:.5,ar:.35,bare:.3};
// 当たった所の厚さと傾き。装甲がなくなっていれば、地の板だけ（生物は殻の中の薄い所）
function cbPlate(V,D,z){const Q=V.zones[z];if(Q.ar>0&&cbArL(V,D,z)<=0)return{mm:V.an||V.cr?Math.min(Q.mm,Q.base)*DMX.bare:Q.base,sl:0};const c=Math.random()<Q.cov;return{mm:c?Q.mm:Q.base,sl:c?Q.slope:0};}
function eydTick(dt){for(const [D,t] of EYD.M)if(t>dt)EYD.M.set(D,t-dt);else{EYD.M.delete(D);if(D===CFG.dmg&&DRIVE.on){const V=cbMe();if(V&&!cbWreck(V,D)&&cbSpeedMul(V,D)>0)toast('予備の操縦に切り替わりました。走れます');}}}
{const _r=cbRepairStep;cbRepairStep=function(dt){if(!(typeof AR!=='undefined'&&AR.on))eydTick(dt);return _r.apply(this,arguments);};} // 戦闘試験では arTick が呼ぶ
// 倒れるまでの残り（0〜1）：弱い方から3か所の平均。生物は、顔とくらべて低い方
let cbLife=(V,D)=>Math.min(cbLive(V)?cbZf(V,D,'F'):1,(cbLive(V)?DMK3:ZK).map(z=>cbZf(V,D,z)).sort((a,b)=>a-b).slice(0,3).reduce((a,v)=>a+v,0)/3);
const cbMine=(V,D)=>V!==CB.opp&&!V.an&&!V.car&&D===CFG.dmg&&!(TC.on&&TC.kind==='arena');
// 傷みを足す。戻り値は、本当に減った量
let cbInside=()=>0; // 大破した面から車内へ抜けた傷み（戦闘試験だけ。js/func-loss.js）
let DMF=0;/* この1発で、面が大破したお知らせを出した */
function cbHurt(V,D,z,a){let sum=0;const was=cbWreck(V,D),mine=cbMine(V,D);DMF=0;for(let n=0;n<4&&z&&a>.01;n++){const Q=V.zones[z];if(!Q)break;const t=D.z[z]||0,u=Math.min(a,Math.max(0,Q.hp-t));if(u>0){D.z[z]=t+u;sum+=u;if(D.z[z]>=Q.hp-1e-6){D.z[z]=Q.hp;cbFell(V,D,z);}}
    a=(a-u)*.5;if(!n&&a>.01)sum+=cbInside(V,D,z,a);if(a<=.01||cbWreck(V,D))break;const gk=cbGearK(V)>0;z=DMK3.filter(k=>cbZf0(V,D,k)>0&&!(gk&&k[0]==='G')/* 車輪や脚の多い車両は、壊れた所に当たった弾の余りで、反対側の足回りまで壊れない */).sort((p,q)=>cbZf0(V,D,p)-cbZf0(V,D,q)||V.zones[p].hp-V.zones[q].hp)[0];}
  if(mine&&!was&&!DMF&&cbWreck(V,D)){cbLog('自分の車両が大破した');toast(dmLost(V,D)>=DMW.lim?`車体の装甲と耐久の${Math.round(DMW.lim*100)}%を失い、大破しました。動けず、撃てません`:'車両が大破しました。動けず、撃てません');}return sum;}
// 1つの面が大破した
function cbFell(V,D,z){const C=V.comps.filter(c=>c.zone===z&&/^(weap|seat|cab)$/.test(c.kind)&&!cbBroken(D,c));for(const c of C)D.c[c.key]=c.hp;const eye=z==='F'&&!cbLive(V)&&!cbWreck(V,D);if(eye)EYD.M.set(D,EYD.stall);if(!cbMine(V,D))return;DMF=1;
  const L_=TC.on?'':cargoLose(z),dead=cbWreck(V,D);cbLog(`自分の${ZN[z]}が大破した`);
  toast(`${ZN[z]}${/^G/.test(z)?'':'の面'}が大破しました。`+(dead?'車両は動けません。':/^G/.test(z)?cbGearF(V,D)>0?`残った${lmpWord()}で、遅くなりながら走れます。${dmLeft(V,D)}`:'足回りが壊れて走れません。':(eye?`目を失い、${EYD.stall}秒ほど操縦できません。そのあとは予備の操縦で走れますが、速さと命中が下がります。`:'')+dmLeft(V,D))+(C.length?`${[...new Set(C.map(c=>c.name))].slice(0,3).join('・')}が止まりました。`:'')+L_);}
/* ---- 生物の顔 ---- 頭の小さな範囲だけが顔。弾の通り道がそこを横切ったときだけ当たる（後ろからは当たらない） */
const faceBox=T=>{const K=T.K||{},y=T.H*(K.gi?.8:T.cr?.5:.55),r=Math.max(.16,T.hw*DMX.face[0]),h=Math.max(.16,T.H*DMX.face[1]*(K.gi?.6:1));return[T.hl*.66,y-h,-r,T.hl*1.02,y+h,r];};
function faceHit(T,pl,d){if(d[0]>.3)return false;const B=faceBox(T);let a=-.05,b=1e9;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-6){if(pl[i]<B[i]||pl[i]>B[i+3])return false;continue;}let u=(B[i]-pl[i])/d[i],v=(B[i+3]-pl[i])/d[i];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v);if(a>b)return false;}return true;}
// 当たった場所 z を、顔に当たったかどうかで直す
function faceZone(T,z,hit,W_){if(!(T.an||T.cr)||W_.k==='mortar')return z==='F'&&(T.an||T.cr)?'T':z;const near=()=>cbSide(hit.pl[2]||Math.random()-.5,T.front);
  if(W_.k==='claw')return z==='F'&&Math.random()>DMX.mel?near():z;if(faceHit(T,hit.pl,hit.dl)&&(W_.k!=='missile'||Math.random()<.15/* 体の真ん中へ飛ぶので、顔には当たりにくい */))return'F';return z==='F'?hit.pl[1]>T.H*.78?'T':near():z;}
// 顔をねらった1発が、顔へまっすぐ向かう割合：ばらつき（s）の小さい武器・近い相手・止まっているとき・火器管制席があるほど高い。外れた弾は顔のわきへ
const faceP=(W_,d,mv,bn)=>clamp((.85-40*W_.s)*(1-.5*clamp((d-40)/160,0,1))*(mv?.75:1)*(1+(bn||0)/100),.05,.9);
let FSH=null;
{const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine,bonus,dist,off){const D=V===TV||w.fw?null:mine?CFG.dmg:V.dmg;if(D&&cbBlind(V,D)){bonus=(bonus||0)-EYD.spr;off=off||Math.random()<EYD.miss;}FSH={p:faceP(W_,dist,Math.abs(V===TV?0:mine?VEH.v:V.v||0)>.5,bonus)};try{return _f.call(this,w,W_,V,S,yw,TV,TS,mine,bonus,dist,off);}finally{FSH=null;}};
 const _a=cbAimPt;cbAimPt=function(TV,TD,md){if(md!=='face'||!(TV.an||TV.cr)||TV.K&&(TV.K.deep||TV.K.mk))return _a(TV,TD,md==='face'?'auto':md);const B=faceBox(TV),r=()=>(Math.random()*2-1)*.3,q=[0,1,2].map(i=>(B[i]+B[i+3])/2+(B[i+3]-B[i])/2*r());
  if(FSH&&Math.random()>FSH.p){const a=Math.random()*6.283,k=1.7+Math.random()*2;q[1]=clamp(q[1]+Math.sin(a)*k*(B[4]-B[1])/2,.3,TV.H*1.15);q[2]+=(Math.cos(a)<0?-1:1)*Math.max(.9,Math.abs(Math.cos(a))*k)*(B[5]-B[2])/2*1.3;}return q;};}
/* ---- 貨物 ---- 積荷は車両全体の合計で数えているので、その面に近い置き場の容量の割合で分け、その半分を失う */
function cargoNear(z){const N={big:0,small:0,bulk:0,liquid:0,rad:0,food:0,fuel:0,drink:0},fr=FRONT,
    at=(x,y)=>{const nx=Math.abs(x)/(L/2),nz=Math.abs(y)/(W/2);return Math.max(nx,nz)<.55?'T':nx>=nz?(Math.sign(x)*fr>0?'F':'B'):cbSide(y,fr);},
    sto=q=>{if(!q)return;N.small+=q[0]/CAPX.small;N.food+=q[1];N.liquid+=q[2];N.fuel+=q[3];},edge=key=>{const[i,j,d]=parseKey(key);return d===0?(Math.sign(i+1-L/2)*fr>0?'F':'B'):cbSide(j+1-W/2,fr);};
  for(const o of items){const d=ITEMS[o.t];if(!d)continue;const w0=l2g(o,d.w/2,d.d/2),w=g2w(w0[0],w0[1]);if(at(w[0]+(o.ox||0),w[1]+(o.oz||0))!==z)continue;const c=d.cargo;
    if(c){const n=cargoN(o);if(c.kind==='liquid')N.liquid+=(c.mul||(d.w>=3?CAPX.tank3:CAPX.tank2))*n;else if(c.kind==='bulk')N.bulk+=(c.mul||8)*n;else if(c.kind==='rad')N.rad+=CAPX.rad*n;else{const m=n*(c.h/.96);if(/^(container2?|cargo3)$/.test(o.t)||c.look)N.big+=(c.mul||d.w/2)*m;else N.small+=d.w*d.d*m;}}
    else if(o.t==='hopper')N.bulk+=12;else if(o.t==='crates'){N.small+=.5;N.food+=30;}else if(o.t==='cargo'){N.small+=CAPX.cbox;N.food+=100;}else if(o.t==='tank'){N.liquid+=CAPX.wtank;N.drink+=48;}else if(d.cat==='屋外')sto(stoItem(o));}
  ARM.forEach(m=>m.forEach((v,key)=>{if(edge(key)===z)sto(stoArm(v.st,v.h));}));
  SKIN.forEach(m=>m.forEach((v,key)=>{if(v.wa&&edge(key)===z)for(const b of v.wa)if(b)for(const id of b)sto(stoWarm(id));}));
  ATT.forEach(m=>m.forEach((v,key)=>{if(edge(key)===z)for(const b in v||{})if(v[b]&&v[b].t)sto(stoAtt(v[b].t,v[b].sc));}));
  (CFG.bs||[]).forEach((s,q)=>{const e=stoBs(s);if(!e)return;const b=BSW.find(b=>b.q===q),P=b&&b.P||s.P;if(P&&at(P[0],P[2])===z)sto(e);});
  for(const B of CFG.bk||[])if(B&&B.o&&at(B.o[0],B.o[2])===z)sto(stoBk(B));
  for(const r of Array.isArray(CFG.horo)?CFG.horo:[])if(r&&at((r.i0+r.i1+1)/2-L/2,(r.j0+r.j1+1)/2-W/2)===z)sto(stoHoro(r));
  if(z==='B'&&STO.r[CFG.rear])sto(stoMul(STO.r[CFG.rear],clamp(W,1,8)));return N;}
function cargoCut(z){const S=STATS.cargo,N=cargoNear(z),f=(a,b)=>b>0?clamp(a/b,0,1)*.5:0;return{big:f(N.big,S.big),small:f(N.small,S.small),bulk:f(N.bulk,S.bulk+S.bag),liquid:f(N.liquid,S.liquid+waterExtra()),rad:f(N.rad,S.radCap),food:f(N.food,foodCap()),fuel:f(N.fuel,fuelCap()),drink:f(N.drink,drinkCap())};}
const cargoCat=k=>{const r=RES[k];return k==='shio'||!r?'':k==='drink'?'drink':r.food?'food':k==='fuel'?'fuel':r.liquid||k==='oil'||k==='heavy'?'liquid':r.parts?'small':r.rad?'rad':'bulk';};
function cargoLose(z){try{const C=cargoCut(z),G=[];let food=0;for(const k of Object.keys(INV)){const c=cargoCat(k);let a=(INV[k]||0)*(C[c]||0);if(k==='fuel'){const o=fuelOver();a=(INV.fuel-o)*C.fuel+o*C.liquid;}if(RES[k]&&RES[k].unit==='基')a=Math.floor(a);if(!(a>=qtyMin(k)))continue;INV[k]-=a;if(INV[k]<qtyMin(k)&&!/^(fuel|food|drink|water)$/.test(k))delete INV[k];G.push([a*(PRICE[k]||1),`${RES[k].name} ${qtyS(k,a)}`]);if(c==='food')food=1;}
    if(food)foMix(foSt());let pay=0;for(const j of JOBST.active){if(j.type!=='deliver')continue;const f=C[j.size==='ore'?'bulk':j.size]||0;if(f<.005)continue;const r=Math.max(1,Math.round(j.reward*(1-f)));pay+=j.reward-r;j.reward=r;}
    if(G.length)saveInv();if(pay)saveJobs();if(!G.length&&!pay)return'';G.sort((a,b)=>b[0]-a[0]);
    return(G.length?`近くの荷を失いました：${G.slice(0,3).map(g=>g[1]).join('・')}${G.length>3?` ほか${G.length-3}種類`:''}。`:'')+(pay?`預かった荷も傷み、報酬が${pay}Cr減りました。`:'');}catch(e){console.error(e);return'';}}
