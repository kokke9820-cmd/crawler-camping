'use strict';
/* ==== 弾薬庫の置き場所と引火（作者の指示 2026-12-31「弱点は必ず作るが場所は選べるように」「基本的に全て、設置する武器に自動で装填するものとして考えたい」「車体の上部か下部か後か、階層の狭間か」。数字は戦闘試験で合わせた） ====
   装填手はいない。弾は弾薬庫から全部の武器へ自動で送られる。弾薬庫の数は、大砲・迫撃砲・ミサイルの量で自動で決まり（足りないことは起きない）、1つずつ4か所へ振り分ける
   ・CFG.ammo＝1つずつの置き場所の並び（top 上部・rear 後ろ・mid 階層の狭間・low 下部）。無い分は AMMO.def＝後ろ
   ・装甲を抜いた弾が弾薬庫に当たり、引火すると、その場所の分だけ爆発する。まとめて積むほど1回が重く、分けるほど弱点の面が増える
   ・D.am＝もう爆発した場所。車両を全部直すと、弾も積み直した物とする
   ・家具の弾薬庫（wf_mag）は装飾品で、働きは無い（作者の指示 2026-12-31）。生き物とハマガニには無い
   画面は js/ammo-ui.js。読む順番は js/func-loss.js の後 */
const AMMO={on:1,def:'rear',
  P:{top:{n:'上部',p:.1},rear:{n:'後ろ',p:.16},mid:{n:'階層の狭間',p:.13},low:{n:'下部',p:.04}},// p＝弱点の面を抜いた弾が、弾薬庫に当たる割合
  fire:1/3,// 弾薬庫に当たった弾が、引火させる割合
  k:{he:1,rail:1,mortar:1,missile:1,ac:.3,laser:.3,claw:.3,mg:.1},// 弾の種類ごとの、引火のしやすさ
  ext:1/3,// 自動の消火装置：引火しても、この割合で消し止める
  per:6,max:8,// 弾の量がこれだけ増えるごとに、弾薬庫が1つ増える。いちばん多いときの数
  amt:[.5,1.5,6],// その場所の弾の量での当たりやすさ：いちばん少ない時・いちばん多い時・真ん中になる量
  hurt:{top:.1,rear:.3,mid:.25,low:.72,small:.05},// 全部を1か所に積んで爆発したとき失う、全体の割合（分けた分だけ軽くなる）。small＝大砲・迫撃砲・ミサイルを積まない車両
  tail:.35,band:.8};// 横から当たったとき、車体の後ろのこの割合までが「後ろ」。階の境から上下にこの長さ（m）までが「階層の狭間」
const AMMOQ={he:1,mortar:1,missile:1.3,rail:.4,ac:.3};
const ammoGuns=V=>V.weaps.filter(w=>w.st.k!=='laser');
const ammoBig=V=>ammoGuns(V).some(w=>/^(he|mortar|missile)$/.test(w.st.k));
const ammoQty=V=>ammoGuns(V).reduce((a,w)=>a+(AMMOQ[w.st.k]||0)*(w.sk||1)**2*Math.min(2,w.st.d/60),0);
const ammoNum=V=>ammoGuns(V).length?clamp(Math.ceil(ammoQty(V)/AMMO.per),1,AMMO.max):0;
const ammoCan=(V,k)=>!!AMMO.P[k]&&(k!=='mid'||V.am.fl.length>0);// 階層の狭間は、2階建て以上だけ
// 今の車両の、場所ごとの数
function ammoSet(V){const N=ammoNum(V),o={top:0,rear:0,mid:0,low:0},A=Array.isArray(V.am.at)?V.am.at:[];for(let i=0;i<N;i++)o[ammoCan(V,A[i])?A[i]:AMMO.def]++;return o;}
const ammoUp=w=>w.nrm?w.nrm[1]>.5:!w.surf&&!/^(sp|cf)/.test(w.key);// 車体の上に載った武器
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V){const fl=[];for(let k=1;k<NLV;k++)if(LV[k].some(v=>v===1||v===2))fl.push(lvY(k));V.am={at:Array.isArray(CFG.ammo)?CFG.ammo.slice():null,fl,ext:items.some(o=>o.t==='wf_fire')};}return V;};}
// 当たった所が、その置き場所か
function ammoIn(V,at,z,pl){const x=pl[0]*V.front/V.hl,side=z==='L'||z==='R';
  if(at==='top')return z!=='F'&&z[0]!=='G';
  if(at==='rear')return z==='B'||side&&x<-1+2*AMMO.tail;
  if(at==='mid')return side&&V.am.fl.some(y=>Math.abs(pl[1]-y)<AMMO.band);
  return Math.abs(x)<.6&&(side&&pl[1]<V.FY+(V.H-V.FY)*.5||z[0]==='G'&&!V.lgs);}
// 1発で引火する割合（当たる×引火する）。n＝そこに積んだ数、N＝全部の数
const ammoP=(V,at,k,n,N)=>{const[a,b,m]=AMMO.amt,q=ammoQty(V)*n/N;return AMMO.P[at].p*(a+(b-a)*q/(q+m))*AMMO.fire*(AMMO.k[k]!=null?AMMO.k[k]:.3);};
function ammoLose(V,D,f){for(const z of ZK){const Q=V.zones[z],t=D.z[z]||0;if(t<Q.hp){D.z[z]=Math.min(Q.hp,t+Q.hp*f);if(D.z[z]>=Q.hp-1e-6)cbFell(V,D,z);}}}
// at の弾薬庫が爆発する。s＝車両の弾の、どれだけがそこにあるか（0〜1）
function ammoBoom(V,D,S,at,s){const big=ammoBig(V),me=cbMine(V,D),who=me?'自分':V===CB.opp&&!V.car?'相手':V.name,nm=AMMO.P[at].n;let t='';D.am=Object.assign({},D.am,{[at]:1});
  const ok=a=>a.filter(c=>!cbBroken(D,c)),kill=a=>{for(const c of a)D.c[c.key]=c.hp;return a.length;};
  if(!big){ammoLose(V,D,AMMO.hurt.small);t='小さく爆発しました';}
  else{
    if(at==='top'){const A=V.weaps.slice().sort((p,q)=>wkPow(q)-wkPow(p)),L=A.filter((w,i)=>!i||ammoUp(w));/* いちばん強い武器は、付いた場所によらず失う */const n=kill(ok(L.slice(0,Math.ceil(L.length*s))));t=n?`爆発し、上の武器を${n}門失いました`:'爆発しました';}
    else if(at==='rear'){const E=ok(V.comps.filter(c=>c.kind==='eng'&&!c.nohp)),n=s>=.5?kill(E.slice(0,Math.ceil(E.length/2))):0;t=n?'爆発し、エンジンも壊れました':'爆発しました';}
    else if(at==='mid'){const Q=ok(V.comps.filter(c=>c.kind==='seat')),n=kill(Q.slice(0,Math.ceil(Q.length*s)))+(s>=.5?kill(ok(V.comps.filter(c=>c.kind==='cab')).slice(0,1)):0);t=n?'爆発し、上下の部屋の持ち場が壊れました':'爆発しました';}
    if(at==='low'&&s>=.999){for(const z of ZK)D.z[z]=Math.max(D.z[z]||0,V.zones[z].hp*AMMO.hurt.low);t='爆発し、大破しました';}else{ammoLose(V,D,AMMO.hurt[at]*s);if(at==='low')t='大きく爆発しました';}}
  const x=(at==='low'?0:at==='rear'?-.8:at==='mid'?0:-.45)*V.hl*V.front,P=cbToW(S,[x,at==='top'?V.H+.6:at==='mid'?V.am.fl[0]:at==='rear'?(V.FY+V.H)/2:V.FY+.4,0]),n=big?Math.round(3+6*s):0;
  dmgBurst(P,1);for(let i=0;i<n;i++)CB.fx.push({x:P[0]+cbRnd(-1,1),y:P[1]+i*(at==='low'?.9:.5),z:P[2]+cbRnd(-1,1),r:1.1,gr:3.5,col:i%2?[1,.45,.12]:[1,.75,.3],a:1,life:.45+i*.06,max:.45+i*.06,vy:6,add:1},{x:P[0]+cbRnd(-1,1),y:P[1]+i*.6,z:P[2]+cbRnd(-1,1),r:1.2,gr:2.2,col:[.16,.15,.14],a:.7,life:3.5,max:3.5,vy:2.5});
  CB.txt.push({p:[P[0],P[1]+1.5,P[2]],s:'弾薬に引火',c:'#ff5a30',life:2.2});cbLog(`${who}の${nm}の弾薬庫に引火して${t}`);if(me)toast(`${nm}の弾薬庫に引火して${t}`);}
// 弾が当たるたびに、cbResolve から呼ばれる所に足す
{const _h=dmgAddHit;dmgAddHit=function(D,hit,W_,res,z,T){const r=_h.apply(this,arguments);
  try{if(AMMO.on&&res==='貫通'&&T&&!cbLive(T)&&T.weaps&&T.am){const o=ammoSet(T),N=ammoNum(T);
    for(const at in o){if(!o[at]||D.am&&D.am[at]||!ammoIn(T,at,z,hit.pl)||Math.random()>=ammoP(T,at,W_.k,o[at],N)||cbWreck(T,D))continue;
      if(T.am.ext&&Math.random()<AMMO.ext){CB.txt.push({p:hit.p,s:'引火を消し止めた',c:'#8fd0e0',life:1.8});cbLog(`${cbMine(T,D)?'自分':T.name||'相手'}の${AMMO.P[at].n}の弾薬庫に火が付いたが、消火装置が消し止めた`);}
      else ammoBoom(T,D,hit.TS,at,o[at]/N);break;}}}catch(e){console.error('弾薬',e);}
  return r;};}
// 車両を全部直すと、弾も積み直す
{const _f=cbFixAmt;cbFixAmt=function(V,D,hp){const g=_f.apply(this,arguments);if(D.am&&!cbHasDmg(D))delete D.am;return g;};}
