'use strict';
/* ==== 遮蔽に隠れて撃つ（作者の指示 2026-12-31「遮蔽に隠れて攻撃するよう一部の距離を取るAIに付け足して」） ====
   ・使うのは、離れて撃つ「射撃主体」「遠距離砲撃」と、「おまかせ」で距離を取って戦うとき。作者が選んだ「機動射撃」、詰める戦い方、前に立つ前衛、そばを離れない護衛は使わない
   ・その中でも、装填に3秒より長くかかる砲が主な車両だけ（AIC.per・AIC.sl）
   ・岩・がれき・丘の、相手から見えない側に「隠れる所」を、そこからすぐ出られて相手が見える所に「撃つ所」を決める。撃ったら隠れて装填し、撃てるようになる前に出る
   ・砲が高くて、隠れたまま物の上から撃てる所では、出たり入ったりしない。迫撃砲とミサイルは、位置を知る装置（見張り台など）があれば隠れたまま撃つ
   ・相手が近くへ来たとき・しばらく撃てないときは、隠れるのをやめて前からの動きに戻る（にらみ合いで戦いが止まらないように）
   ・1つの物に隠れるのは、味方の中で1台だけ。闘技場に物がないときは何もしない
   数字は仮 */
const AIC={fd:130/* 遠距離砲撃が、隠れる所を選ぶときの相手との距離の上限 m（遠い壁ぎわには隠れる物が少ないので、少し前へ出てよい） */,near:26/* 相手がこれより近いと、隠れない m */,far:65/* 探しに行く遠さ m */,idle:9/* 撃てないまま隠れている上限 秒 */,rest:7/* やめたあと、次に隠れるまで 秒 */,out:.6,loss:.05/* 撃つ所にいる間にこれだけ傷んだら、いったん隠れる（耐久の割合） */,tm:2.6,au:1/* おまかせが機動射撃を選んだときも、隠れる物があれば隠れる */,per:3/* 装填がこの秒より長い武器を「装填の長い砲」と数える */,sl:.4/* その砲が、武器の力のこの割合より多い車両だけが隠れる */,hill:1/* 丘は、砲が下を向ききれないことがあるので、岩より選びにくくする */,exp:.8/* ほかの相手1台から見えている所の、選びにくさ */,burst:99/* 続けて撃てる武器が、撃つ所にいる秒 */,run:26/* 歩く距離の重み（小さいほど近くの物を選ぶ） */,stick:2/* いまの物を使い続けたがる強さ */,see:.7/* 撃つ所から、武器の力のこの割合が相手に届くこと */,big:13/* これより長い車両（半分の長さ m）は、隠れられる物がないので使わない */,on:s=>s==='gun'||s==='far'};
// 2つの点の間が見えるか。場所は闘技場の真ん中から m、高さはその地面から m
function acSee(a,ha,b,hb){const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c,dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1,g=AMAP.G.length?amH:()=>0,ya=g(a[0],a[1])+ha,yb=g(b[0],b[1])+hb;
  for(const o of AMAP.G){if(o.h<=0)continue;const t=((o.u-a[0])*dx+(o.v-a[1])*dz)/d/d,p=clamp(t,0,1);if(Math.hypot(a[0]+dx*p-o.u,a[1]+dz*p-o.v)>o.r*1.2)continue;for(let i=-3;i<=3;i++){const s=t+o.r*i*.28/d;if(s<=.02||s>=.98)continue;if(g(a[0]+dx*s,a[1]+dz*s)>ya+(yb-ya)*s)return false;}}
  for(const c of AMAP.C){const u=c.x-X-a[0],v=c.z-Z-a[1],t=(u*dx+v*dz)/d/d;if(t<-.05||t>1.05||Math.abs(u*dz-v*dx)/d>c.r+.5)continue;const y0=c.y-TC.loc.hb;for(let i=-3;i<=3;i++){const s=t+c.r*i/3/d;if(s<=0||s>=1)continue;if(amIn(c,X+a[0]+dx*s,TC.loc.hb+ya+(yb-ya)*s,Z+a[1]+dz*s))return false;}}
  return true;}
/* 大破した車両も、隠れる物に数える（作者の指示 2027-01-01「残骸…遮蔽物として扱ったり」）。止まっているだけの車両は、動き出すと隠れられなくなるので数えない。中身は js/turret-aim.js */let acWk=()=>[];
const acHm=U=>{const w=U.guns!==0&&U.weaps?aiTop(U):null;return w?w.pos[1]:(U.H||3)*.7;}/* いちばん強い武器の高さ */,acHl=U=>{const L=arGuns(U).map(w=>[w.pos[1],wkPow(w)]).sort((a,b)=>b[0]-a[0]),m=L.reduce((a,q)=>a+q[1],0)*AIC.see;let a=0;for(const q of L)if((a+=q[1])>=m)return q[0];return acHm(U);}/* 武器の力の7割が、この高さより上にある */,acMid=U=>((U.H||3)+(U.cl||0))/2;
// 物の、ある向きに見た半分の幅
const acW=(c,x,z)=>{const p=Math.abs(x*c.c+z*c.s),q=Math.abs(z*c.c-x*c.s);return c.rk?Math.hypot(c.l*p,c.w*q):c.l*p+c.w*q;};
// 1つの物について、隠れる所 H と撃つ所 F を決める
function acSpot(U,T,o,hill,I){const cu=hill?o.u:o.x-TC.loc.x0-ARE.c,cv=hill?o.v:o.z-TC.loc.z0-ARE.c;let x=cu-I.t[0],z=cv-I.t[1];const l=Math.hypot(x,z)||1;x/=l;z/=l;const ok=p=>arOct(p[0],p[1])[0]<ARE.R-U.hl-6,hid=p=>!acSee(I.t,I.tm,p,I.mid),all=p=>!acSee(I.t,I.tm,p,(U.H||3)*.95),see=p=>acSee(p,I.hm-.5,I.t,I.tc)/* 少し低く見て、ぎりぎりの所を選ばない */;
  if(hill){if(o.h<U.H*.8)return null;let H=null,F=null;for(let k=1;k>=-.1;k-=.1){const p=[cu+x*o.r*k,cv+z*o.r*k];if(!ok(p))continue;if(!H&&hid(p))H=p;if(see(p)){F=p;break;}}
    if(H)for(let k=.9;k>=0;k-=.1){const p=[cu+x*o.r*k,cv+z*o.r*k];if(hid(p)&&(!F||Math.hypot(p[0]-F[0],p[1]-F[1])>1)&&Math.hypot(p[0]-F?.[0],p[1]-F?.[1])<Math.hypot(H[0]-F?.[0],H[1]-F?.[1]))H=p;}
    if(!H)return null;if(I.arc)return{H,F:H,w:1};return F?{H,F,w:1}:null;}
  const e=acW(o,x,z)+I.side+AIV.m+.7,H=[cu+x*e,cv+z*e],w=acW(o,-z,x);if(!ok(H)||LND.on&&lndCl(H[0],H[1])<Math.min(I.side,4)||!hid(H))return null;const wd=Math.min(1,w/(U.hl*.8));if(I.arc)return{H,F:H,w:wd};/* 上だけ出して撃つ形は、上の部品に弾が集まってかえって傷むので使わない（試した結果 2026-12-31） */
  let b=null;for(const s of[1,-1])for(let k=1;k<=7;k++){const m=(w+2.5)*k/5,p=[H[0]-z*m*s,H[1]+x*m*s];if(!ok(p))break;if(!see(p))continue;if(LND.on?lndCl(p[0],p[1])<I.side:AMAP.C.some(c=>c!==o&&aiSd(c,p[0]+TC.loc.x0+ARE.c,p[1]+TC.loc.z0+ARE.c)<I.side+1.5))break;const v=m+Math.hypot(p[0]-I.u[0],p[1]-I.u[1])*.15;if(!b||v<b[1])b=[p,v];break;}
  return b?{H,F:b[0],w:wd*(all(H)?1:.7)}:null;}
const acArc=U=>{let a=0,b=0;for(const w of arGuns(U)){const p=wkPow(w);b+=p;if(/mortar|missile/.test(w.st.k))a+=p;}return b?a/b:0;};/* 越えて撃てる武器の力の割合 */
const acLim=U=>{let a=0,b=0;for(const w of arGuns(U)){const p=wkPow(w);b+=p;if(w.arc<Math.PI*.95||w.side)a+=p;}return b?a/b:0;};/* 横を撃てない武器の力の割合 */
// 隠れて装填する砲＝装填の長い砲のうち、いちばん強い物。続けて撃てる武器が主な車両は null（隠れると撃つ数が減って損をした。試した結果 2026-12-31）
function acMain(U){let a=0,b=0,m=null,k=0;for(const w of arGuns(U)){const p=wkPow(w);b+=p;if(1/cbW(w).f<AIC.per)continue;a+=p;if(p>k){k=p;m=w;}}return b&&a/b>=AIC.sl?m:null;}
function acFind(U,T){const w=aiTop(U);if(!w)return null;const I={u:arC(U),t:arC(T),hm:acHl(U),mid:acMid(U),tm:acHm(T),tc:acMid(T),side:aiLeg(U,1),arc:!!U.scout&&acArc(U)>=AIC.see},rg=cbW(w).r,G=AITT[U.side],E=G?G.E:[],old=U.cv,fr=U.now==='far',des=fr?clamp(rg*.8,80,AIC.fd):clamp(rg*.42,...aiGun()),mn=Math.max(AIC.near+12,waKeep(U,T));let b=null;
  const used=new Set();for(const q of AR.U)if(q!==U&&q.side===U.side&&q.cv&&arLive(q))used.add(q.cv.o);
  const go=(o,hill)=>{const src=hill?o:o.o;if(used.has(src))return;const cu=hill?o.u:o.x-TC.loc.x0-ARE.c,cv=hill?o.v:o.z-TC.loc.z0-ARE.c,du=Math.hypot(cu-I.u[0],cv-I.u[1]);if(du>AIC.far*(fr?1.6:1)||Math.hypot(cu-I.t[0],cv-I.t[1])<mn-6)return;const s=acSpot(U,T,o,hill,I);if(!s)return;const D=Math.hypot(s.F[0]-I.t[0],s.F[1]-I.t[1]);if(D>rg*.95||D<mn)return;
    // 後衛は、前衛より前に出る所を使わない
    if(U.rnow==='rear'&&G&&G.vc&&G.ec){const v=arC(G.vc),e=arC(G.ec),x=e[0]-v[0],z=e[1]-v[1],l=Math.hypot(x,z)||1;if(((s.H[0]-v[0])*x+(s.H[1]-v[1])*z)/l>-12)return;}
    let n=0;for(const q of E)if(q!==T&&arLive(q)&&(q.guns||q.K)&&arD(q,U)<170&&acSee(arC(q),acHm(q),s.H,I.mid))n++;
    const f=Math.hypot(s.H[0]-I.u[0],s.H[1]-I.u[1]),pk=Math.hypot(s.H[0]-s.F[0],s.H[1]-s.F[1]);let v=f/AIC.run/(fr?1.8:1)+n*AIC.exp+(1-s.w)*1.2+Math.abs(D-des)/90+pk/22+(hill?AIC.hill:0);if(old&&old.o===src)v-=AIC.stick;if(!b||v<b.v)b=Object.assign(s,{v,o:src,hill});};
  for(const c of LND.on?lndNear(I.u[0],I.u[1],AIC.far*(fr?1.6:1)):AMAP.C)if(!(c.H<U.H*.6))go(c,false);for(const c of acWk())if(!(c.H<U.H*.6))go(c,false);for(const o of AMAP.G)go(o,true);return b&&b.v<3?b:null;}
const acHurt=U=>{let a=0,b=0;for(const z of ZK){b+=U.zones[z].hp;a+=Math.min(U.zones[z].hp,U.dmg.z[z]||0);}return b?a/b:0;};
/* 戻り値＝隠れて撃つ動き。null＝前からの動きのまま */
function aiCover(U,T,M,dt){U.cvn=Math.max(0,(U.cvn||0)-dt);const no=()=>{U.cv=null;return null;};
  if(!(AMAP.L.length||LND.on||acWk().length)||!T||!U.guns||!(U.spd>4)||U.hl>AIC.big||!(AIC.on(U.now)||AIC.au&&U.now==='run'&&(U.sty||'auto')==='auto')||U.rnow==='van'||U.rnow==='guard'||U.rnow==='flank'&&U.fk===0||U.cvn>0||M.nr)return no();
  if(aiGap(U,T,arD(U,T))<AIC.near)return no();const w=acMain(U);if(!w)return no();
  const cd=w._st?w._st.cd:0;if(U.cvc!=null&&cd>U.cvc+.05)U.cvs=0;/* 撃った */else U.cvs=(U.cvs||0)+dt;U.cvc=cd;
  if((U.cvt=(U.cvt||0)-dt)<=0||U.cv&&U.cv.T!==T){U.cvt=.7+Math.random()*.3;const s=acFind(U,T),o=U.cv;if(!s)return no();U.cv=Object.assign(s,{T,lim:acLim(U)>.3,ph:o&&o.o===s.o?o.ph:'hide',pt:o&&o.o===s.o?o.pt:0,h0:o&&o.o===s.o?o.h0:0,at:!!(o&&o.o===s.o&&o.at),ex:o&&o.o===s.o?o.ex:1});if(!o||o.o!==s.o)U.cvs=Math.min(U.cvs,0);}
  const C=U.cv;if(!C)return null;const p=arC(U),pk=Math.hypot(C.H[0]-C.F[0],C.H[1]-C.F[1]),tt=pk/Math.min(U.spd,11)+AIC.out,k=C.ph==='out'&&pk>1&&!C.hill?C.ex/pk:0,g=C.ph==='out'?C.F:C.H,dx=g[0]+(C.F[0]-C.H[0])*k-p[0],dz=g[1]+(C.F[1]-C.H[1])*k-p[1],e=Math.hypot(dx,dz);C.pt+=dt;if(e<4)C.at=true;
  if(!C.at)U.cvs=0;else if(U.cvs>AIC.idle){U.cvn=AIC.rest;return no();}/* 隠れてから長く撃てていない：出て戦う */
  if(pk>1&&C.at){if(C.ph==='hide'){if(cd<=tt&&(C.pt>AIC.tm||!C.hurt)){C.ph='out';C.pt=0;C.h0=acHurt(U);}}
    else{/* 物のふちが射線にかかるときは、もう少し外へ出る */if(e<2.5&&w._why==='hill'&&!C.hill)C.ex=Math.min(9,C.ex+4*dt);const hurt=acHurt(U)-C.h0>AIC.loss;if(e<5&&(cd>tt*2+.5||hurt||C.pt>AIC.burst)){C.ph='hide';C.pt0=C.pt;C.pt=0;C.hurt=hurt||C.pt0>AIC.burst;}}}
  const R=Object.assign(M,{mx:0,mz:0,nr:false,ram:false,face:null});
  if(e>(C.ph==='out'?1.2:2)){R.mx=dx/e;R.mz=dz/e;R.sp=Math.min(U.spd,C.at?Math.max(5,Math.min(14,e*1.6)):26);}
  else{const[ux,uz]=aiVec(U,T);if(pk>1&&!C.hill&&!C.lim)R.face=Math.atan2((C.F[1]-C.H[1])*U.front,(C.F[0]-C.H[0])*U.front);/* 出入りしやすいよう、撃つ所の方を向く */else R.face=C.lim?Math.atan2(uz*U.front,ux*U.front):aiFace(U,ux,uz);/* 横を向けると撃てない武器が多い車両は、いつも前を相手へ */}
  return R;}
{const _m=aiMove;aiMove=function(U,T,mel,dt){const M=_m.apply(this,arguments);return aiCover(U,T,M,dt)||M;};}
