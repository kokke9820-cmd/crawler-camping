'use strict';
/* ==== 荒野の基地の倉庫と、残した乗組員の仕事（作者が決めたこと 2026-12-24「残した乗組員が旅の間も働く」） ====
   ・b.C＝基地に残した人（乗組員の記録＋ pr:{仕事:優先度の数字 1〜4。無い仕事はしない}・w:{j いまの仕事,s 掘る場所の番号}）、b.S＝倉庫の中身 {資源:量}。建材だけは前からの b.st を使う
   ・人は、車両か基地のどちらか片方にだけいる。移すときは旅の保存をまとめて書き、書けなければ元へ戻す（pvCommit）
   ・仕事は4つ：mine 掘る・water 水をくむ・grow 育てる・smelt 溶かす。
     どこで働くかは、数字の小さい順に空きを探して自動で決める（作者の指示 2026-12-24「空いてるところに優先度順で、空いていなければ次の優先度で」。bwAssign）。進むのは、ゲームの中の時間が進んだ分だけ（閉じている間は進まない）
   ・食べ物か飲み水が切れると止まる。水をくむ人と育てる人だけは続ける（止めると、二度と動き出せないため）。人は飢えでは死なない（襲われて失うことは js/base-out.js）
   ・数字は js/price.js の PX.base。溶かす燃料は bwHeat・bwBurn だけで決める（車両の炉 js/smelt.js と同じ決まり） */
const BW={t:null,sv:0,J:{mine:'掘る',water:'水をくむ',grow:'育てる',smelt:'溶かす'},Q:new Map(),FOOD:['veg','jerky','food'],RAW:['water','lake'],KEEP:['id','name','col','look','job','best','xp','pay','owed','health','mood','meal','mw']};
// 炉の燃料：倉庫の石炭、重油、燃料の順に使う。bwHeat＝燃料に直して何kL分あるか
const BWF=[['coal',PX.smelt.alt.coal],['heavy',PX.smelt.alt.heavy],['fuel',1]];
const bwHeat=b=>BWF.reduce((a,[k,r])=>a+bwHas(b,k)/r,0);
function bwBurn(b,f){for(const[k,r]of BWF){const a=Math.min(f,bwHas(b,k)/r);if(a>0){bwAdd(b,k,-a*r);f-=a;}}}
/* ---- 建物の役目 ---- */
const bwBeds=id=>{if(id in PX.base.beds)return PX.base.beds[id];if(!id.startsWith('b_'))return 0;const B=bahOf(id);if(!B)return 0;return B.r.beds!=null?B.r.beds:Math.max(1,Math.floor(B.r.L*B.r.W/12));};
const bwSum=(b,f,no)=>b.A.reduce((a,s)=>a+(s!==no&&s.k==='house'&&s.b&&s.p>=1?f(s):0),0);
const bwRooms=(b,no)=>b.tp?tpBeds(b):bwSum(b,s=>bwBeds(s.b),no),bwCap=(b,no)=>b.tp?tpCap(b):PX.base.pile+bwSum(b,s=>s.b==='s_store'?s.l*s.w*PX.base.store:0,no);
const bwPlot=b=>bwSum(b,s=>s.b.startsWith('w_farm')?s.l*s.w:0),bwFur=b=>bwSum(b,s=>s.b==='w_fur'?1:0);
// 1つ分の重さ(t)：食べ物は1食0.6kg、飲み水は1L1kg
const bwWt=k=>REACI[k]?ENGINES[REACI[k]].wt:k==='drink'||k==='shio'?.001:RES[k]&&RES[k].food?.0006:1;
const bwUse=b=>Object.keys(b.S||{}).reduce((a,k)=>a+b.S[k]*bwWt(k),0),bwRoom=b=>Math.max(0,bwCap(b)-bwUse(b));
// 置けない物：すぐ傷む肉と合わせ料理、遮蔽の要る放射性物質
const bwCan=k=>!!RES[k]&&!['meat','dish','rad'].includes(k);
const bwHas=(b,k)=>k==='mat'?b.st||0:b.S&&b.S[k]||0;
const bwAdd=(b,k,n)=>{if(k==='mat'){b.st=Math.max(0,(b.st||0)+n);return;}b.S=b.S||{};b.S[k]=(b.S[k]||0)+n;if(b.S[k]<1e-6)delete b.S[k];};
/* ---- 積み下ろし ---- */
// n＞0 は車両から倉庫へ、n＜0 は倉庫から車両へ。動かした量を返す
function bwMove(b,k,n){if(!bwCan(k))return 0;const up=n<0;let a=up?Math.min(-n,bwHas(b,k),Math.max(0,capLeft(k))):Math.min(n,INV[k]||0,k==='mat'?1e9:bwRoom(b)/bwWt(k));if(REACI[k])a=Math.floor(a+1e-6);if(!(a>1e-9))return 0;if(up)a=-a;
  const S0=JSON.stringify(b.S||{}),st=b.st||0,I0=INV;const go=()=>{INV=Object.assign({},I0);INV[k]=(INV[k]||0)-a;if(INV[k]<1e-6){if(['food','drink','water','fuel'].includes(k))INV[k]=0;else delete INV[k];}bwAdd(b,k,a);const i=JSON.stringify(INV),j=baJson();localStorage.setItem('crawlerInv',i);localStorage.setItem('crawlerBase',j);go.want={crawlerInv:i,crawlerBase:j};};
  if(!pvCommit(go,()=>{INV=I0;b.S=JSON.parse(S0);b.st=st;}))return 0;return a;}
/* ---- 人を残す・乗せる ---- */
const bwRec=c=>{const o={};for(const k of BW.KEEP)if(c[k]!==undefined)o[k]=JSON.parse(JSON.stringify(c[k]));return o;};
const bwCrewOk=()=>{crewSave();const o=JSON.parse(localStorage.getItem('crawlerCrew'));if(!o||o.list.length!==crew.length+cvMen().length||crew.some((c,i)=>o.list[i].name!==c.name))throw new Error('crew');};
const bwCrewUi=()=>{if(typeof rescueCrew==='function')rescueCrew();redecideAll();calcStats();renderSide();};
function bwStayWhy(b,c){if(c.hero)return'主人公は残れません';if(crew.length<2)return'車両に1人は要ります';if((b.C||[]).length>=bwRooms(b))return bwRooms(b)?'寝床がいっぱいです':'寝床のある建物が要ります';return'';}
function bwStay(b,c,pr){const y=bwStayWhy(b,c);if(y)return y;const C0=b.C,i=crew.indexOf(c),r=Object.assign(bwRec(c),{pr:pr||b.P&&b.P[c.name]||bwPr(c),w:null});const go=()=>{release(c);crew.splice(i,1);b.C=(C0||[]).concat(r);const j=baJson();localStorage.setItem('crawlerBase',j);bwCrewOk();go.want={crawlerBase:j};};
  if(!pvCommit(go,()=>{b.C=C0;if(!crew.includes(c))crew.splice(i,0,c);}))return'保存できませんでした（端末の保存場所がいっぱいです）';bwCrewUi();return'';}
function bwBoard(b,r){const C0=b.C||[];if(!C0.includes(r))return'';const c=bwRec(r);if(crew.some(x=>x.id===c.id))c.id=crew.reduce((a,x)=>Math.max(a,x.id),-1)+1;crewMotion(c,crew.length);const go=()=>{b.C=C0.filter(x=>x!==r);b.P=Object.assign({},b.P,{[r.name]:r.pr});/* 次に残すときも同じ数字にする */crew.push(c);bwCrewOk();const j=baJson();localStorage.setItem('crawlerBase',j);go.want={crawlerBase:j};};
  if(!pvCommit(go,()=>{b.C=C0;const i=crew.indexOf(c);if(i>=0)crew.splice(i,1);}))return'保存できませんでした（端末の保存場所がいっぱいです）';bwCrewUi();return'';}
/* ---- 働く場所 ---- */
// 手で掘れる鉱脈（基地から1.5kmの中）。近い順
const bwSites=b=>baSites(b.x,b.z).filter(s=>!RES[s.res].liquid&&!RES[s.res].rad&&s.tier<=PX.mineX.hard&&oreKind(s)>=0&&PX.mine.hand[oreKind(s)]>0).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z));
// くめる水：湧き水、湖、廃井戸（にごり水）の順。塩湖の水は使えない
function bwWell(b){const k=b.x+','+b.z;if(BW.Q.has(k))return BW.Q.get(k);let r=null;const W=baSites(b.x,b.z).filter(s=>s.res==='water').map(s=>({s,k:wKind(s)})).filter(o=>o.k!=='salt');r=W.find(o=>o.k==='water')||null;
  if(!r)for(let d=100;d<=BA.R&&!r;d+=100)for(let i=0;i<32;i++){const a=i*Math.PI/16;if(chkWater(b.x+Math.cos(a)*d,b.z+Math.sin(a)*d)){r={k:'lake'};break;}}
  r=r||W[0]||null;BW.Q.set(k,r);return r;}
let bwEff=(c,j)=>.6+.2*skillLv(c,j);
const bwNeed=b=>({food:(b.C||[]).length,drink:(b.C||[]).length*DRINK_DAY});// 1日に食べる数・飲む量
const bwEat=b=>BW.FOOD.reduce((a,k)=>a+bwHas(b,k),0);
// その仕事ができないときの理由（始める前と、止まっているとき）
function bwWhy(b,j,s){if(j==='mine'){const t=s!=null&&MAP.sites[s];if(!t||!bwSites(b).includes(t))return'掘れる鉱脈がありません';return siteSt(t).rem<.05?'掘り尽くしました':'';}
  if(j==='water')return bwWell(b)?'':'近くに水場がありません';if(j==='grow')return!bwPlot(b)?'畑が要ります':BW.RAW.some(k=>bwHas(b,k)>1e-6)?'':'畑の水がありません';
  if(j==='smelt'){if(!bwFur(b))return'炉が要ります';const L=PXF.metal.filter(k=>bwHas(b,k)>.001&&!PX.smelt.ore[k].shop);return!L.length?'溶かす鉱石がありません':bwHeat(b)>1e-5?'':'炉の燃料がありません';}return'';}
/* ---- 優先度の数字から、働く場所を決める ---- */
// 残したときの初めの数字：得意な仕事が1、あとは水・畑・掘る・溶かすの順
const bwPr=c=>{const f={miner:'mine',farm:'grow',mech:'smelt'}[c.best],o={water:2,grow:3,mine:3,smelt:4};if(f)o[f]=1;return o;};
const BWSK={mine:'miner',grow:'farm',smelt:'mech'};
// 仕事ごとの空き。いま働いている仕事は、ぎりぎりまで続ける（あふれる・足りるの境目で、行ったり来たりしないように）
function bwSpots(b){const on=j=>(b.C||[]).some(c=>c.w&&c.w.j===j),o={mine:[],water:0,grow:0,smelt:0},room=bwRoom(b),n=bwNeed(b).drink*PX.base.drink,W=bwWell(b),f=j=>on(j)?.999:.7,fit=j=>room>(on(j)?1e-3:.3);
  if(W&&fit('water')&&(!W.s||siteSt(W.s).rem>.01)&&(bwHas(b,W.k)<PX.base.raw*f('water')||W.k!=='dirty'&&bwHas(b,'drink')<n*f('water')))o.water=PX.base.men;
  if(fit('grow')&&!bwWhy(b,'grow'))o.grow=Math.ceil(bwPlot(b)/PX.base.plot-.01);if(b.no)return o;
  if(!bwWhy(b,'smelt'))o.smelt=bwFur(b);if(fit('mine'))for(const s of bwSites(b))if(!(b.off||[]).includes(s.id)&&siteSt(s).rem>(b.C.some(c=>c.w&&c.w.s===s.id)?.05:.5))for(let i=0;i<PX.base.men;i++)o.mine.push(s.id);return o;}
// 数字の小さい順に、空いている所へ。同じ数字の人が重なったら腕前の高い人が先。同じ人の同じ数字は、掘る・水・畑・溶かすの順
function bwAssign(b){const C=b.C||[];if(!C.length)return;const S=bwSpots(b),free=new Set(C),was=new Map(C.map(c=>[c,c.w]));for(const c of C)c.w=null;
  for(let p=1;p<=4;p++)for(const j in BW.J)for(const c of C.filter(c=>free.has(c)&&c.pr&&c.pr[j]===p).sort((x,y)=>BWSK[j]?skillLv(y,BWSK[j])-skillLv(x,BWSK[j]):0)){
   if(j==='mine'){if(!S.mine.length)break;const w=was.get(c),i=w&&w.j==='mine'?Math.max(0,S.mine.indexOf(w.s)):0;c.w={j,s:S.mine.splice(i,1)[0]};}else{if(S[j]<1)break;S[j]--;c.w={j};}free.delete(c);}}
/* ---- 時間を進める（h 時間。長いときは1時間ずつ） ---- */
function bwStep(b,h){const C=b.C;if(!C||!C.length)return;b.S=b.S||{};const d=h/24,wk=PX.base.work/24*h,N=bwNeed(b);
  const fed=bwEat(b)>=N.food*d-1e-9,wet=bwHas(b,'drink')>=N.drink*d-1e-9;b.no=!fed?'食べ物がない':!wet?'飲み水がない':'';
  if(!b.no){let n=N.food*d;for(const k of BW.FOOD){const a=Math.min(n,bwHas(b,k));if(a>0){bwAdd(b,k,-a);n-=a;}}bwAdd(b,'drink',-N.drink*d);}
  bwAssign(b);let plot=bwPlot(b)/PX.base.plot,fur=bwFur(b);
  const put=(k,n)=>{const a=Math.min(n,bwRoom(b)/bwWt(k));if(a>0)bwAdd(b,k,a);return Math.max(0,a);};
  for(const c of C){const w=c.w,j=w&&w.j;c.on=0;if(b.no&&j!=='water'&&j!=='grow')continue;c.owed=(c.owed||0)+c.pay*d;c.health=Math.min(100,(c.health==null?100:c.health)+12*d);if(!j)continue;let got=0;
   if(j==='mine'){const s=MAP.sites[w.s];if(!s||bwWhy(b,j,w.s))continue;const st=siteSt(s);got=put(s.res,Math.min(st.rem,PX.mine.hand[oreKind(s)]*bwEff(c,'miner')*wk));st.rem-=got;}
   else if(j==='water'){const o=bwWell(b);if(!o)continue;let a=PX.base.haul*wk;if(o.s){const st=siteSt(o.s);a=Math.min(a,st.rem);st.rem-=a;}
     // 飲み水が20日分たまるまでは、沸かして飲み水にする。残りは、ただの水として5kLまでためる
     if(o.k!=='dirty'){const g=put('drink',Math.min(a*1000,Math.max(0,N.drink*PX.base.drink-bwHas(b,'drink'))));got+=g/1000;a-=g/1000;}const g=put(o.k,Math.min(a,Math.max(0,PX.base.raw-bwHas(b,o.k))));got+=g;}
   else if(j==='grow'){const q=Math.min(1,plot);plot-=q;const k=BW.RAW.find(k=>bwHas(b,k)>1e-6);if(!k||q<=0)continue;got=put('veg',Math.min(PX.cost.farm*q*bwEff(c,'farm')*d,bwHas(b,k)/PX.cost.water));if(got>0)bwAdd(b,k,-got*PX.cost.water);}
   else if(j==='smelt'){if(fur<1)continue;fur--;let r=PX.smelt.rate.smelter*Math.min(1,bwEff(c,'mech'))*h;for(const k of PXF.metal.filter(k=>bwHas(b,k)>.001&&!PX.smelt.ore[k].shop).sort((p,q)=>PRICE[q]-PRICE[p])){const F=PX.smelt.ore[k].fuel,t=Math.min(r,bwHas(b,k),bwHeat(b)/F);if(!(t>1e-9))continue;bwBurn(b,t*F);bwAdd(b,k,-t);bwAdd(b,smIng(k),t*PXF.melt(k,'own'));r-=t;got+=t;}}
   if(got>1e-9){c.on=1;c.wx=(c.wx||0)+d;if(c.wx>=1){c.wx-=1;const x={mine:'miner',grow:'farm',smelt:'mech'}[j];if(x){c.xp=c.xp||{};c.xp[x]=(c.xp[x]||0)+1;}}}}}
const bwTouch=b=>{if(b.tp)return;const N=bwNeed(b);b.no=!(b.C||[]).length?'':bwEat(b)<N.food/24?'食べ物がない':bwHas(b,'drink')<N.drink/24?'飲み水がない':'';bwAssign(b);};
function bwTick(){const m=gameMin;if(BW.t==null||m<BW.t){BW.t=m;return;}let h=(m-BW.t)/60;if(h<.25)return;BW.t=m;if(!BA.L.some(b=>b.C&&b.C.length)||typeof MAP==='undefined'||!BOWL.ready)return;h=Math.min(h,240);BW.sv+=h;while(h>1e-9){const q=Math.min(1,h);for(const b of BA.L)bwStep(b,q);h-=q;}if(BW.sv>=1){BW.sv=0;baSave();saveSites();}}
{const l0=lifeTick;lifeTick=function(h){l0(h);if(!BUILDMODE&&!TESTMODE&&!TOURMODE&&!BAV.busy)bwTick();};}
// いまの様子：[働いているか, 短い文]
function bwState(b,c){const w=c.w;if(w&&w.j)return[1,w.j==='mine'?RES[MAP.sites[w.s].res].name+'を掘る':BW.J[w.j]];return[0,b.no||(c.pr&&Object.keys(c.pr).length?bwRoom(b)<1e-3?'倉庫がいっぱい':'空きがない':'休み')];}
// 1日にできる量（見せるための目安）
function bwRate(b,c,j,s){if(j==='mine'){const t=MAP.sites[s];return t?[t.res,PX.mine.hand[oreKind(t)]*bwEff(c,'miner')*PX.base.work]:null;}if(j==='water'){const o=bwWell(b);return o?[o.k,PX.base.haul*PX.base.work]:null;}if(j==='grow')return['veg',PX.cost.farm*bwEff(c,'farm')*Math.min(1,bwPlot(b)/PX.base.plot)];return null;}
/* ---- 寝泊まり・たたむ・消すときの確かめ ---- */
function bwSleep(b){if(!bwRooms(b))return'寝床のある建物が要ります';for(let i=0;i<8;i++){gameMin+=60;lifeTick(1);}for(const c of crew){c.health=Math.min(100,c.health+40);c.mood=Math.min(100,c.mood+15);}crewSave();saveInv();return'';}
function bwDelWhy(b,s){const n=(b.C||[]).length;if(s.k==='house'&&s.b&&s.p>=1&&bwBeds(s.b)&&bwRooms(b,s)<n)return'残した人の寝床がなくなります';if(s.k==='house'&&s.b==='s_store'&&s.p>=1&&bwUse(b)>bwCap(b,s)+1e-6)return'倉庫に荷があります';if(b.A.length<2&&(n||bwUse(b)>1e-6))return'人か荷が残っています';return'';}
const bwFoldWhy=b=>(b.C||[]).length?'残した人がいます':pvAll(b).length?'車両が停まっています':bwUse(b)>.0005?'倉庫に荷が残っています':'';
const bwFoldMat=b=>(b.st||0)+b.A.reduce((a,s)=>a+(s.k==='house'&&s.m>0?s.m*(s.p>.002?PX.base.back:1):0),0);
// 基地をたたむ。建材の半分を、車両に積める分だけ持っていく
function bwFold(b){const y=bwFoldWhy(b);if(y)return y;const t=Math.min(bwFoldMat(b),Math.max(0,capLeft('mat'))),I0=INV,L0=BA.L;const go=()=>{INV=Object.assign({},I0);if(t>0)INV.mat=(INV.mat||0)+t;BA.L=L0.filter(o=>o!==b);const i=JSON.stringify(INV),j=baJson();localStorage.setItem('crawlerInv',i);localStorage.setItem('crawlerBase',j);go.want={crawlerInv:i,crawlerBase:j};};
  if(!pvCommit(go,()=>{INV=I0;BA.L=L0;}))return'保存できませんでした（端末の保存場所がいっぱいです）';const q=[1e9,1e9,-1e9,-1e9];for(const s of b.A)if(s.k!=='house'){const r=baBB(s);q[0]=Math.min(q[0],r[0]);q[1]=Math.min(q[1],r[1]);q[2]=Math.max(q[2],r[2]);q[3]=Math.max(q[3],r[3]);}if(q[0]<1e8)baRedraw(q);LAND.dirty=1;return'';}
/* ---- 畑と炉の形 ---- */
function bwParts(k,l,w){const P=[],B=(x0,y0,z0,x1,y1,z1,c)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c)),X=l/2,Z=w/2,R=(a,b,c,d)=>{const p=beamPart(a,b,c,d);if(p)P.push(p);},H=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v);};
  if(k==='farm'){B(-X,-.3,-Z,X,.05,Z,'#6e5238');for(const s of[-1,1]){B(-X,-.2,s*Z,X,.26,s*(Z-.16),'#8b6a46');B(s*X,-.2,-Z,s*(X-.16),.26,Z,'#7c5a42');}
   const n=Math.max(2,Math.floor((w-1)/1.1));for(let i=0;i<n;i++){const z=-Z+.5+(i+.5)*(w-1)/n;B(-X+.5,.05,z-.3,X-.5,.17,z+.3,'#5a4129');B(-X+.6,.17,z-.17,X-.6,.23,z+.17,'#674b31');B(-X+.4,.22,z+.34,X-.4,.27,z+.39,'#3a3f3c');
    const m=Math.floor((l-1.4)/.62);for(let j=0;j<m;j++){const x=-X+.9+j*.62+H(i,j)*.12,h=.24+H(j,i)*.24,c=['#6f8a45','#5f7a3c','#82994f'][(H(i+3,j)*3)|0];for(let q=0;q<4;q++){const a=q*1.57+H(i,j+9)*1.5;R([x,.2,z],[x+Math.cos(a)*.2,.2+h,z+Math.sin(a)*.2],.07,c);}B(x-.05,.2,z-.05,x+.05,.24+h*.7,z+.05,c);}}
   // 水の桶と、かかし代わりの風よけの布
   B(-X-.9,0,-Z+.3,-X-.1,1.1,-Z+1.1,'#5d7a86');B(-X-.94,.3,-Z+.26,-X-.06,.38,-Z+1.14,'#3f4442');B(-X-.94,.8,-Z+.26,-X-.06,.88,-Z+1.14,'#3f4442');R([-X-.1,.2,-Z+.7],[-X+.5,.24,-Z+.7],.07,'#3a3f3c');B(-X+.38,.2,-Z+.4,-X+.46,.26,Z-.4,'#3a3f3c');
   const np=Math.max(2,Math.round(l/3));for(let i=0;i<=np;i++){const x=-X+.1+i*(l-.2)/np;B(x-.06,0,-Z-.1,x+.06,1.7,-Z+.02,'#6d5a44');if(i<np)B(x+.06,.55,-Z-.06,x+(l-.2)/np-.06,1.5+(i%2)*.06,-Z-.02,i%3===1?'#a8542e':'#b7a57e');}return P;}
  // 炉：土台・れんがの胴・煙突・屋根・燃料の缶・型の台
  B(-X,-.3,-Z,X,.14,Z,'#8b877d');const br=['#7d4a36','#8a5540','#74432f'];for(let y=0;y<9;y++){const g=1.55-y*.06,y0=.14+y*.34;for(let q=0;q<4;q++)for(let i=0;i<4;i++){const a=-g+i*g/2,b=a+g/2-.03,c=br[(H(y*4+q,i)*3)|0];if(q===0&&y<4&&(i===1||i===2))continue;if(q<2){const s=q?-1:1;B(a,y0,s*g,b,y0+.31,s*(g-.32),c);}else{const s=q===2?1:-1;B(s*g,y0,a,s*(g-.32),y0+.31,b,c);}}}
  B(-1.2,.14,-1.2,1.2,3.1,.9,'#2a211c');B(-.62,.2,.9,.62,.62,1.3,'#f08a34');B(-.5,.62,.92,.5,.86,1.2,'#ffc45a');B(-.85,1.48,1.2,.85,1.72,1.66,'#4b4f4c');for(const y of[1.75,2.75])for(const s of[-1,1]){B(-1.62,y,s*1.6,1.62,y+.12,s*1.5,'#4b4f4c');B(s*1.62,y,-1.6,s*1.52,y+.12,1.6,'#4b4f4c');}
  for(let y=0;y<4;y++)B(-1.02+y*.12,3.18+y*.24,-1.02+y*.12,1.02-y*.12,3.44+y*.24,1.02-y*.12,br[y%3]);const n=10;for(let y=0;y<6;y++)for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;R([Math.cos((a+b)/2)*.42,4.1+y*.6,Math.sin((a+b)/2)*.42],[Math.cos((a+b)/2)*.42,4.68+y*.6,Math.sin((a+b)/2)*.42],.27,y%2?'#6d6a62':'#77736a');}B(-.6,7.6,-.6,.6,7.7,.6,'#4b4f4c');for(const s of[-1,1])R([s*.4,6.6,0],[s*(X-.3),.2,-Z+.4],.04,'#3a3f3c');
  // 前の屋根と、型の台・インゴット
  for(const s of[-1,1])B(s*(X-.3)-.08,.14,Z-.3,s*(X-.3)+.08,2.9,Z-.14,'#6d5a44');R([-X+.3,2.9,Z-.22],[X-.3,2.9,Z-.22],.16,'#6d5a44');const nr=Math.round((l-.2)/.7);for(let i=0;i<nr;i++){const x=-X+.1+i*(l-.2)/nr;R([x+.35,3.35,1.5],[x+.35,2.95,Z+.1],.1,'#6d5a44');B(x,3.0+(i%2)*.03,Z-.75,x+(l-.2)/nr,3.08+(i%2)*.03,Z+.2,i%3===1?'#7d6f5c':'#87796a');B(x,3.2+(i%2)*.03,1.6,x+(l-.2)/nr,3.28+(i%2)*.03,Z-.72,i%3===1?'#87796a':'#7d6f5c');}
  B(-.9,.14,1.9,.9,.62,2.7,'#5c625d');for(let i=0;i<5;i++){B(-.8+i*.33,.62,2.0,-.56+i*.33,.72,2.6,'#a9adb0');}for(let y=0;y<3;y++)for(let i=0;i<3-y;i++)B(1.5+i*.42+y*.21,.14+y*.22,2.0,1.84+i*.42+y*.21,.34+y*.22,2.7,'#8f959a');
  for(const[x,z,c]of[[-X+.7,-Z+.7,'#a8542e'],[-X+1.4,-Z+.65,'#5d7a86'],[-X+.75,-Z+1.4,'#a8823c']]){for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;R([x+Math.cos(a)*.24,.14,z+Math.sin(a)*.24],[x+Math.cos(a)*.24,1.04,z+Math.sin(a)*.24],.21,c);}B(x-.22,1.0,z-.22,x+.22,1.03,z+.22,'#6e726c');}
  for(let i=0;i<9;i++){const x=X-1.3+(H(i,1)-.5)*1.4,z=-Z+1.1+(H(i,2)-.5)*1.4,h=.3+H(i,3)*.5;B(x-.32,.14,z-.32,x+.32,.14+h,z+.32,i%3?'#6b4a3c':'#7d6a58');}return P;}
{const o0=bahOf;bahOf=function(id){if(!id.startsWith('w_'))return o0(id);let B=BAB.S.get(id);if(B)return B;let[k,l,w]=id.slice(2).split(':');if(k==='fur')l=w=7;else if(k!=='farm'||!(l>=4&&l<=80&&w>=4&&w<=60))return null;const T=geomFromParts(bwParts(k,+l,+w),{}).T.slice();B={r:{id,name:k==='farm'?'畑':'炉',g:[T,T,T],box:[-l/2,0,-w/2,l/2,k==='farm'?.5:4,w/2],L:+l,W:+w},m:[]};BAB.S.set(id,B);return B;};
 const n0=bahNeed;bahNeed=function(id){if(!id.startsWith('w_'))return n0(id);if(id==='w_fur')return PX.base.fur;const[,l,w]=id.slice(2).split(':');return Math.max(.5,Math.round(l*w*PX.base.farm*10)/10);};}
let bahCost=id=>id==='w_fur'?PX.item.smelter:0;
