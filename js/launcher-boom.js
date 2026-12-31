'use strict';
/* ==== ミサイルの発射機の誘爆（作者の了承 2027-01-01「お願いします。」。割合は、見本の車両を戦わせて合わせた） ====
   ミサイルは装甲の外の発射機に入っているので、発射機を付けた面を撃ち抜かれると、一定の割合で中のミサイルが爆発する
   ・当たる割合＝発射機の土台の広さ×3÷面の広さ（大きいほど当たる。3は、面の守りの「武器の穴」と同じ数え方。LBM.max まで）。火が付く割合＝LBM.fire×弾の種類（AMMO.k。機関銃は10分の1）
   ・入っている間だけ。撃ったあと、間隔の LBM.load だけ過ぎると、次を込め終わる
   ・爆発すると、その発射機を失い、付いている面と、近い2つの面が傷む。1つの発射機につき1回
   ・消火装置は、弾薬庫と同じ割合で消し止める。生き物とハマガニには無い
   読む順番は js/wpn-hole.js の後 */
const LBM={on:1,size:3,fire:1,max:.6,load:.5,self:1.5,near:.5};
// その武器のミサイル [性能, 次を撃つまでの残り]。複合武器の副のミサイルも数える
const lbGet=w=>{const s=w._st;if(w.st.k==='missile')return[w.st,s?s.cd:0];const i=(w.st.sub||[]).findIndex(q=>q.k==='missile');return i<0?null:[w.st.sub[i],s&&s.c?s.c[i]:0];};
const lbIn=w=>{const q=lbGet(w);return!!q&&q[1]<=(1-LBM.load)/q[0].f;};
const lbP=(V,w,k)=>Math.min(LBM.max,whoArea(w)*LBM.size/V.zones[w.zone].area)*LBM.fire*(AMMO.k[k]!=null?AMMO.k[k]:.3);
function lbBoom(V,D,S,w){const d=lbGet(w)[0].d*w.sk,me=cbMine(V,D),who=me?'自分':V===CB.opp&&!V.car?'相手':V.name,P=cbToW(S,w.pos),c=V.comps.find(c=>c.key===w.key);
  if(c)D.c[c.key]=c.hp;const h=cbHurt(V,D,w.zone,d*LBM.self)||0,m=wkBlast(V,D,w.zone,w.pos,{d:d*LBM.near/WKB.k,p:lbGet(w)[0].p});
  dmgBurst(P,1);const n=clamp(Math.round(2+d/30),3,7);for(let i=0;i<n;i++)CB.fx.push({x:P[0]+cbRnd(-.8,.8),y:P[1]+i*.35,z:P[2]+cbRnd(-.8,.8),r:.9,gr:3,col:i%2?[1,.45,.12]:[1,.75,.3],a:1,life:.4+i*.06,max:.4+i*.06,vy:4,add:1},{x:P[0]+cbRnd(-.8,.8),y:P[1]+i*.4,z:P[2]+cbRnd(-.8,.8),r:1,gr:2,col:[.16,.15,.14],a:.65,life:3,max:3,vy:2.2});
  CB.txt.push({p:[P[0],P[1]+1.4,P[2]],s:`ミサイルが誘爆 −${Math.round(h)}`,c:'#ff5a30',life:2.2});cbLog(`${who}の${w.name}のミサイルが誘爆しました${m}`);if(me)toast(`${w.name}のミサイルが誘爆しました`);}
{const _h=dmgAddHit;dmgAddHit=function(D,hit,W_,res,z,T){const r=_h.apply(this,arguments);
  try{if(LBM.on&&res==='貫通'&&T&&!cbLive(T)&&T.weaps)for(const w of T.weaps){if(w.zone!==z||cbBroken(D,w)||!lbIn(w)||Math.random()>=lbP(T,w,W_.k)||cbWreck(T,D))continue;
    if(T.am&&T.am.ext&&Math.random()<AMMO.ext){CB.txt.push({p:hit.p,s:'誘爆を消し止めた',c:'#8fd0e0',life:1.8});cbLog(`${cbMine(T,D)?'自分':T.name||'相手'}の${w.name}に火が付いたが、消火装置が消し止めた`);}else lbBoom(T,D,hit.TS,w);break;}}catch(e){console.error('誘爆',e);}
  return r;};}
// 工房での案内
const lbTxt=key=>{const V=cbMe(),w=V&&V.weaps.find(q=>q.key===key);return w&&lbGet(w)?`「${ZN[w.zone]}」を撃ち抜かれると、ミサイルが誘爆することがある（撃った直後は起きない）`:'';};
