'use strict';
/* ==== 外に付けた兵器への直撃と破片（作者の了承 2027-01-02「お願いします」。旅と戦闘試験の両方） ====
   理由：前は、兵器が装甲の奥にある扱いで、付けた面の装甲が残っている間はほとんど傷まなかった。現実では外にあるので、車体より先に壊れる
   ・直撃：面に占める兵器の大きさの割合で、弾が兵器に当たる（WHIT.max まで）。装甲が残っていても傷む。届くのは、当たった面に付いた兵器と、屋根の兵器。足回りに当たった弾は届かない
   ・車体：兵器に当たった弾は、車体の面への傷みが WHIT.body 倍になる
   ・破片：砲弾・迫撃砲弾・ミサイルが車体か近くの地面で爆発すると、近い兵器が少し傷む
   ・丈夫さ：大砲とレール砲は破片と機関銃にとても強い（WHIT.soft）。機関銃・発射機・レーザーは弱い
   生き物とハマガニには無い。cbResolve と nbHit のいちばん外を包むので、読む順番は js/near-blast.js と js/launcher-boom.js の後 */
const WHIT={on:1,size:2,near:2.5,max:.6,dmg:.8,body:.5,frag:.12,
  soft:{mg:1,ac:.7,he:.45,mortar:.7,missile:1,rail:.45,laser:1}, // 直撃と破片の効き方
  hard:{he:30,rail:30,ac:15,mortar:15},low:.15,fl:{he:.2,rail:.3}}; // 貫く力がこれより低い弾は low 倍。fl＝破片の効き方にさらに掛ける
const whOk=(T,D)=>WHIT.on&&T&&D&&T.weaps&&T.weaps.length&&!cbLive(T)&&!cbWreck(T,D);
const whR=w=>w._whr||(w._whr=Math.max(.3,Math.sqrt(whoArea(w))*.5));
// 弾が当たった兵器。割合＝兵器の土台の広さ×WHIT.size÷当たった面の広さ（2倍は、土台より上に出ている砲身や箱の分）。弾の通り道のすぐ近くにある兵器は WHIT.near 倍（兵器をねらって撃つと当たりやすい）
function whFind(T,D,z,pl,dl){if(z[0]==='G'||!T.zones[z])return null;const A=T.zones[z].area||1,L=[];let sum=0;for(const w of T.weaps){if(w.zone!==z&&w.zone!=='T'||cbBroken(D,w))continue;
  const q=[w.pos[0]-pl[0],w.pos[1]-pl[1],w.pos[2]-pl[2]],t=q[0]*dl[0]+q[1]*dl[1]+q[2]*dl[2],r=whR(w)+.4,p=whoArea(w)*WHIT.size/A*(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-t*t<=r*r?WHIT.near:1);L.push([w,p]);sum+=p;}
  if(!(sum>0))return null;let x=Math.random();const k=Math.min(1,WHIT.max/sum);for(const[w,p]of L)if((x-=p*k)<0)return w;return null;}
function whHurt(T,D,w,a,S){if(!(a>0)||cbBroken(D,w))return;D.c=D.c||{};D.c[w.key]=Math.min(w.hp,(D.c[w.key]||0)+a);if(!cbBroken(D,w))return;
  cbLog(`${cbMine(T,D)?'自分':T.name||'相手'}の${w.name}が壊れた`);try{dmgBurst(cbToW(S,w.pos),1);}catch(e){}}
// 爆発の破片。pl＝爆発した所（車両の中の位置）、skip＝直撃した兵器
function whFrag(T,D,z,pl,W,S,skip){const R=nbR(W.d);for(const w of T.weaps){if(w===skip||w.zone!==z&&w.zone!=='T'||cbBroken(D,w))continue;const d=Math.max(0,Math.hypot(w.pos[0]-pl[0],w.pos[1]-pl[1],w.pos[2]-pl[2])-whR(w));if(d<R)whHurt(T,D,w,W.d*WHIT.frag*(1-d/R)*(WHIT.soft[w.st.k]||1)*(WHIT.fl[w.st.k]||1),S);}}
afterLoad(()=>{let q=null;
  const _f=fitMul;fitMul=function(T,D,z){const m=_f.apply(this,arguments);if(!q||q.T!==T||q.w||!whOk(T,D))return m;q.D=D;q.z=z;q.w=whFind(T,D,z,q.hit.pl,q.hit.dl);return q.w?m*WHIT.body:m;};
  const _r=cbResolve;cbResolve=function(s,hit){const p=q,c=q={T:s.to,hit,w:null,D:null};let r;try{r=_r.apply(this,arguments);}finally{q=p;}
    if(!c.D)return r;const W=s.W,T=c.T,D=c.D,w=c.w;
    if(w&&!cbBroken(D,w)){const k=w.st.k;whHurt(T,D,w,W.d*WHIT.dmg*(WHIT.soft[k]||1)*(W.p<(WHIT.hard[k]||0)?WHIT.low:1),hit.TS);if(W.d>=20)CB.txt.push({p:[hit.p[0],hit.p[1]+.8,hit.p[2]],s:`${w.name}に直撃`,c:'#ffd060',life:1.3});}
    if(/^(he|mortar|missile)$/.test(W.k)&&!cbWreck(T,D))whFrag(T,D,c.z,hit.pl,W,hit.TS,w);return r;};
  const _n=nbHit;nbHit=function(s,T,x,y,z){const n=_n.apply(this,arguments);if(!(n>0))return n;const me=T===CB.me&&!T.car,S=me?cbMeS():{x:T.x,y:T.y,z:T.z,h:T.h},D=me?CFG.dmg:T.dmg;if(!whOk(T,D))return n;
    const l=cbToL(S,[x,y,z]),ex=Math.abs(l[0])-T.hl,ez=Math.abs(l[2])-T.hw;whFrag(T,D,ex>ez?(l[0]*T.front>0?'F':'B'):cbSide(l[2]||.01,T.front),l,s.W,S,null);return n;};});
