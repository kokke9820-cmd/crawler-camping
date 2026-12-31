'use strict';
/* ==== 弾薬の置き場所と引火（作者の指示 2026-12-31「弱点は必ず作るが場所は選べるように」「全て追加して」。数字は戦闘試験で合わせた） ====
   車両ごとに、弾薬の置き場所を1つ選ぶ（CFG.ammo。無ければ AMMO.def＝車体の後ろ）。装甲を抜いた弾が弾薬に当たり、引火すると爆発する
   ・当たりやすい所ほど、爆発の被害が軽い。はじめから弱点のない車両は無い（撃つ物が無い車両は、弾薬も無い）
   ・引火は1回だけ（D.am＝爆発した場所。車両を全部直すと、弾薬も積み直した物とする）
   ・生き物とハマガニには無い。読む順番は js/func-loss.js の後 */
const AMMO={on:1,def:'rear',
  P:{bustle:{n:'砲塔の後ろ',p:.13},rear:{n:'車体の後ろ',p:.16},ring:{n:'砲塔の真下',p:.06}},// p＝弱点の面を抜いた弾が、弾薬に当たる割合
  fire:1/3,// 弾薬に当たった弾が、引火させる割合
  k:{he:1,rail:1,mortar:1,missile:1,ac:.3,laser:.3,claw:.3,mg:.1},// 弾の種類ごとの、引火のしやすさ
  mag:.5,ext:1/3,// 弾薬庫：引火が半分。自動の消火装置：引火しても、この割合で消し止める
  amt:[.5,1.5,6],// 弾の量での当たりやすさ：いちばん少ない時・いちばん多い時・真ん中になる弾の量
  hurt:{bustle:.1,rear:.3,small:.05},// 爆発で失う、全体の割合。small＝大砲・迫撃砲・ミサイルを積まない車両
  tail:.35};// 横から当たったとき、車体の後ろのこの割合までが弾薬の所
const AMMOQ={he:1,mortar:1,missile:1.3,rail:.4,ac:.3};
const ammoAt=V=>AMMO.P[V.am&&V.am.at]?V.am.at:AMMO.def;
const ammoGuns=V=>V.weaps.filter(w=>w.st.k!=='laser');
const ammoBig=V=>ammoGuns(V).some(w=>/^(he|mortar|missile)$/.test(w.st.k));
const ammoQty=V=>ammoGuns(V).reduce((a,w)=>a+(AMMOQ[w.st.k]||0)*(w.sk||1)**2*Math.min(2,w.st.d/60),0);
const ammoMul=V=>{const[a,b,m]=AMMO.amt,q=ammoQty(V);return a+(b-a)*q/(q+m);};
const ammoUp=w=>w.nrm?w.nrm[1]>.5:!w.surf&&!/^(sp|cf)/.test(w.key);// 車体の上に載った武器
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V)V.am={at:CFG.ammo,mag:items.some(o=>o.t==='wf_mag'),ext:items.some(o=>o.t==='wf_fire')};return V;};}
// 当たった所が、弾薬の置き場所か
function ammoIn(V,z,pl){const at=ammoAt(V),x=pl[0]*V.front/V.hl,side=z==='L'||z==='R';
  if(at==='bustle')return z!=='F'&&z[0]!=='G';
  if(at==='rear')return z==='B'||side&&x<-1+2*AMMO.tail;
  return Math.abs(x)<.6&&(side&&pl[1]<V.FY+(V.H-V.FY)*.5||z[0]==='G'&&!V.lgs);}
// 1発で引火する割合（当たる×引火する）
const ammoP=(V,k)=>AMMO.P[ammoAt(V)].p*ammoMul(V)*AMMO.fire*(AMMO.k[k]!=null?AMMO.k[k]:.3)*(V.am&&V.am.mag?AMMO.mag:1);
function ammoLose(V,D,f){for(const z of ZK){const Q=V.zones[z],t=D.z[z]||0;if(t<Q.hp){D.z[z]=Math.min(Q.hp,t+Q.hp*f);if(D.z[z]>=Q.hp-1e-6)cbFell(V,D,z);}}}
function ammoBoom(V,D,S){const at=ammoAt(V),big=ammoBig(V),me=cbMine(V,D),who=me?'自分':V===CB.opp&&!V.car?'相手':V.name,nm=AMMO.P[at].n;let t='';D.am=at;
  const kill=a=>{for(const c of a)D.c[c.key]=c.hp;};
  if(!big){ammoLose(V,D,AMMO.hurt.small);t='小さく爆発しました';}
  else if(at==='bustle'){{const w=V.weaps.filter(w=>!cbBroken(D,w)).sort((p,q)=>wkPow(q)-wkPow(p))[0];kill(V.weaps.filter(ammoUp).concat(w||[]));/* いちばん強い武器は、付いた場所によらず失う */}ammoLose(V,D,AMMO.hurt.bustle);t='爆発し、主砲と上の武器を失いました';}
  else if(at==='rear'){const E=V.comps.filter(c=>c.kind==='eng'&&!c.nohp&&!cbBroken(D,c));kill(E.slice(0,Math.ceil(E.length/2)));ammoLose(V,D,AMMO.hurt.rear);t=E.length?'爆発し、エンジンも壊れました':'爆発しました';}
  else{for(const z of ZK)D.z[z]=Math.max(D.z[z]||0,V.zones[z].hp*(DMW.lim+.02));t='爆発し、大破しました';}
  const x=(at==='ring'?0:at==='rear'?-.8:-.45)*V.hl*V.front,P=cbToW(S,[x,at==='bustle'?V.H+.6:at==='rear'?(V.FY+V.H)/2:V.FY+.4,0]);
  dmgBurst(P,1);if(big)for(let i=0;i<(at==='ring'?9:5);i++)CB.fx.push({x:P[0]+cbRnd(-1,1),y:P[1]+i*(at==='ring'?.9:.5),z:P[2]+cbRnd(-1,1),r:1.1,gr:3.5,col:i%2?[1,.45,.12]:[1,.75,.3],a:1,life:.45+i*.06,max:.45+i*.06,vy:6,add:1},{x:P[0]+cbRnd(-1,1),y:P[1]+i*.6,z:P[2]+cbRnd(-1,1),r:1.2,gr:2.2,col:[.16,.15,.14],a:.7,life:3.5,max:3.5,vy:2.5});
  CB.txt.push({p:[P[0],P[1]+1.5,P[2]],s:'弾薬に引火',c:'#ff5a30',life:2.2});cbLog(`${who}の弾薬（${nm}）に引火して${t}`);if(me)toast(`${nm}の弾薬に引火して${t}`);}
// 弾が当たるたびに、cbResolve から呼ばれる所に足す
{const _h=dmgAddHit;dmgAddHit=function(D,hit,W_,res,z,T){const r=_h.apply(this,arguments);
  try{if(AMMO.on&&res==='貫通'&&T&&!cbLive(T)&&T.weaps&&!D.am&&ammoGuns(T).length&&ammoIn(T,z,hit.pl)&&Math.random()<ammoP(T,W_.k)&&!cbWreck(T,D)){
    if(T.am&&T.am.ext&&Math.random()<AMMO.ext){CB.txt.push({p:hit.p,s:'引火を消し止めた',c:'#8fd0e0',life:1.8});cbLog(`${cbMine(T,D)?'自分':T.name||'相手'}の弾薬に火が付いたが、消火装置が消し止めた`);}
    else ammoBoom(T,D,hit.TS);}}catch(e){console.error('弾薬',e);}
  return r;};}
// 車両を全部直すと、弾薬も積み直す
{const _f=cbFixAmt;cbFixAmt=function(V,D,hp){const g=_f.apply(this,arguments);if(D.am&&!cbHasDmg(D))delete D.am;return g;};}
