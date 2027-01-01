/* ==== 食事：作物・食肉・干し肉・塩と、雇うときの食事の条件（作者の依頼 2026-12-24「作物と食肉でそれぞれに仕組みを作りたい」「狩りは形だけ」「保存食だけでもいいが、雇用時の条件で変わるように」） ====
   1日1食は変えない。作物・肉・保存食のどれも1食と数える（きびしさは前と同じ）。値段・街の倍率・作る費用・冷やす費用は js/price.js の表。econ.js のすぐあとに読む。
   合わせ料理（作者の指示 2026-12-24「肉と野菜を合わせてどちらの効果もある料理」）：肉と作物を半分ずつ使い、1食で両方の効き目がある。
   食べ物の種類（RES）は、起動のとき積荷の計算で使うので game.js にある。 */
const FOODT={
  // 植える物：1日の実りの倍率と、もつ日数
  crop:{leaf:['葉物',1.3,4],bean:['豆',1,8],tuber:['芋',.8,20]},vegDays:6,
  // 肉・合わせ料理のもつ日数：ふつう・冷蔵・冷凍。作物は冷蔵で3倍
  meatDays:[1,5,60],dishDays:[2,8,60],cold:{fridge:80,tkfri:80,cooler:20,coldroom:200},freeze:{freezer:120},
  cook:{day:12,slow:6,wat:.0005,sick:[30,400]}, // 台所1つが1日に作れる食数（急ぐ・しっかり）、1食に使う水(kL)、何食に1回体調をくずすか（急ぐ・しっかり）
  jerky:{salt:PX.make.jerky.use.shio,keep:PX.make.jerky.keep,fee:PX.cost.dry},house:3,egg:.5,hen:.25,wilt:3,
  want:{days:3,mood:8}};
// 雇うときの食事の条件：[名前, 日給の倍率]。条件がゆるい人ほど日給が高い
const MEALS={any:['保存食だけでよい',1.15],cook:['3日に1度は料理を食べたい',1],veg:['3日に1度は作物の料理を食べたい',.9],meat:['3日に1度は肉を食べたい',.9]};
const mealOf=c=>MEALS[c.meal]?c.meal:'any'; // 前からの乗組員と主人公は、保存食だけでよい
{const h0=hireCands;hireCands=function(city){return h0(city).map(x=>{let n=7;for(const ch of x.name+x.key)n=(n*31+ch.charCodeAt(0))%9973;const k=['any','cook','veg','meat'][n%4];return Object.assign(x,{meal:k,pay:Math.round(x.pay*MEALS[k][1])});});};}
const foSt=()=>{ECO=ECO||{v:1};const P=ECO.fd=ECO.fd||{crop:'bean',slow:1,use:1,hen:0,grow:1,v:1,m:1,vd:FOODT.vegDays,pv:INV.veg||0,pm:INV.meat||0,sh:[0,0]};if(P.d==null){P.d=1;P.pd=INV.dish||0;P.mk=0;}return P;};
const foSum=T=>items.reduce((a,o)=>a+(T[o.t]||0),0),foKit=()=>items.filter(o=>/キッチン|調理台|コンロ|オールインワン|薪ストーブ|台所（/.test(ITEMS[o.t]?ITEMS[o.t].name:'')).length;
const foEat=()=>['food','veg','meat','jerky','dish'].reduce((a,k)=>a+(INV[k]||0),0);
const foWat=()=>['water','lake'].find(k=>(INV[k]||0)>=.0005);
// 買った・もらった分は、新しい物として混ぜる（新しさ v・m・d は 1＝新しい、0＝傷んだ）
function foMix(P){const V=INV.veg||0,M=INV.meat||0,D=INV.dish||0;if(D>P.pd+1e-6)P.d=(P.d*P.pd+(D-P.pd))/D;P.pd=D;if(V>P.pv+1e-6){const a=V-P.pv;P.v=(P.v*P.pv+a)/V;P.vd=(P.vd*P.pv+(P.new||FOODT.vegDays)*a)/V;}if(M>P.pm+1e-6)P.m=(P.m*P.pm+(M-P.pm))/M;P.pv=V;P.pm=M;}
// 冷やすには燃料を使う（値段は js/price.js の cost.cold・freeze）。燃料のエンジンがない車両は、蓄電池や核融合炉の電気で冷やす
const foPow=()=>engList().some(e=>ENGINES[e.t]&&ENGINES[e.t].fuel==='fuel'),foOn=()=>(!foPow()||(INV.fuel||0)>0)&&!(typeof POW!=='undefined'&&POW.off.cold); // POW＝電気不足（js/fuel.js）
// 肉・合わせ料理は冷凍庫・冷蔵庫の順に入れ、残りの冷蔵庫に作物を入れる。1日に傷む割合と、冷やす費用（1日のCr）を返す
let jfCold=()=>0; // 依頼の冷やす荷物がふさいでいる分(kg。js/furn-jobs.js)
function foRot(P){const V=INV.veg||0,M=INV.meat||0,Q=INV.dish||0,D=FOODT.meatDays,E=FOODT.dishDays,on=foOn(),F0=on?foSum(FOODT.freeze):0,jc=jfCold(),F=Math.max(0,F0-jc),C=Math.max(0,(on?foSum(FOODT.cold):0)-Math.max(0,jc-F0));
  const fm=Math.min(M,F),fq=Math.min(Q,F-fm),cm=Math.min(M-fm,C),cq=Math.min(Q-fq,C-cm),cv=Math.min(V,C-cm-cq);
  return{m:M?(fm/D[2]+cm/D[1]+(M-fm-cm)/D[0])/M:0,d:Q?(fq/E[2]+cq/E[1]+(Q-fq-cq)/E[0])/Q:0,v:V?(cv/3+(V-cv))/V/P.vd:0,cold:C,fz:F,cr:(cm+cq+cv)*PX.cost.cold+(fm+fq)*PX.cost.freeze};}
const foBed=()=>items.reduce((a,o)=>a+(o.t==='rack'?1:o.t==='greenhouse'?FOODT.house:0),0),foHens=()=>items.filter(o=>o.t==='coop').length,foFarm=()=>{const e=jobE('farm');return e>0?.6*Math.max(.6,e):.2;};
// 1日に食べる数から、1日に作れる数を引いて、あと何日もつか
const foDays=()=>{const P=foSt(),n=crew.length*(1-.12*Math.min(2,jobE('cook'))),mk=LIFE.dry?0:foBed()*P.grow*(FOODT.crop[P.crop]||FOODT.crop.bean)[1]*foFarm()+foHens()*(P.hen?FOODT.hen:FOODT.egg);return Math.min(999,foEatable()/Math.max(.01,n-mk));};
// 冷やす・傷む・育つ
function foGrow(h){const P=foSt(),d=h/24;foMix(P);const r=foRot(P);
  if(r.cr>0&&foPow()){INV.fuel=Math.max(0,(INV.fuel||0)-r.cr*d/PX.goods.fuel.base);if(INV.fuel<=0)toast('燃料が切れて、冷蔵庫と冷凍庫が止まりました。生肉・合わせ料理・作物が早く傷みます');}
  P.v-=r.v*d;P.m-=r.m*d;if((INV.veg||0)>0&&P.v<=0){if(INV.veg>=.5)toast(`作物が傷んだので捨てました（${Math.round(INV.veg)}食分）`);delete INV.veg;P.pv=0;P.v=1;}
  if((INV.meat||0)>0&&P.m<=0){if(INV.meat>=.5)toast(`肉が傷んだので捨てました（${Math.round(INV.meat)}食分）`);delete INV.meat;P.pm=0;P.m=1;}
  P.d-=r.d*d;if((INV.dish||0)>0&&P.d<=0){if(INV.dish>=.5)toast(`合わせ料理が傷んだので捨てました（${Math.round(INV.dish)}食分）`);delete INV.dish;P.pd=0;P.d=1;}
  const bed=foBed(),hens=foHens();
  if(bed){const g0=P.grow;P.grow=clamp(P.grow+(LIFE.dry?-d:d)/FOODT.wilt,0,1);if(g0>0&&P.grow<=0)toast('水が足りず、作物が枯れました。水をやると3日で育ち直します');}
  const room=()=>Math.max(0,foodCap()-foEat()),C=FOODT.crop[P.crop]||FOODT.crop.bean;let a=LIFE.dry?0:Math.min(room(),bed*P.grow*C[1]*foFarm()*d);
  if(a>0){INV.veg=(INV.veg||0)+a;P.new=C[2];foMix(P);P.new=0;}
  if(hens&&!LIFE.dry){if(P.hen){a=Math.min(room(),hens*FOODT.hen*d);if(a>0){INV.meat=(INV.meat||0)+a;foMix(P);}}else INV.food=(INV.food||0)+Math.min(room(),hens*FOODT.egg*d);}}
// 食べる：その場で料理した肉と作物→作り置きの合わせ料理→生のままの作物→干し肉（3分の1まで）→保存食。足りなければ残りの物。足りたら true
// sv・sm＝作物の効き目・肉の効き目がある食数。肉と作物を合わせた分は、両方に数える
eatFood=function(need,h){const P=foSt(),d=h/24,CK=FOODT.cook;foMix(P);let left=need,sv=0,sm=0;const take=(k,n)=>{const a=Math.min(Math.max(0,n),left,INV[k]||0);if(a>0){INV[k]-=a;left-=a;if(INV[k]<1e-6)delete INV[k];}return a;};
  const dish=n=>{const a=take('dish',n);sv+=a;sm+=a;},pot0=foWat()?foKit()*(1+.5*jobE('cook'))*d:0;let used=0;
  if(P.use){let pot=pot0*(P.slow?CK.slow:CK.day);const all=pot,mix=(INV.veg||0)>1e-6?.5:1;
    const cm=take('meat',Math.min(pot,need)*mix);pot-=cm;const cv=take('veg',pot);pot-=cv;const w=foWat(),two=Math.min(cm,cv);if(w)INV[w]=Math.max(0,INV[w]-(cm+cv)*CK.wat);sv+=cv+two;sm+=cm+two;used=all>0?1-pot/all:0;
    if(cm>0&&Math.random()<cm/CK.sick[P.slow?1:0]){const c=crew[(Math.random()*crew.length)|0];c.health=Math.max(5,c.health-20);toast(`${c.name}が、火の通っていない肉で体調をくずしました`);}
    if(!P.mk)dish(left);take('veg',left);sm+=take('jerky',need/3);}
  take('food',left);if(left>1e-9){sm+=take('jerky',left);dish(left);take('veg',left);}
  // 作り置き：台所の残りの手で、肉と作物を半分ずつ使って合わせ料理を作る（いつもしっかり火を通す）
  if(P.mk){const w=foWat(),a=Math.min(pot0*(1-used)*CK.slow,(INV.veg||0)*2,(INV.meat||0)*2,w?INV[w]/CK.wat:0);if(a>1e-9){for(const k of['veg','meat']){INV[k]-=a/2;if(INV[k]<1e-6)delete INV[k];}INV[w]=Math.max(0,INV[w]-a*CK.wat);INV.dish=(INV.dish||0)+a;foMix(P);}}
  P.pd=INV.dish||0;
  P.pv=INV.veg||0;P.pm=INV.meat||0;const ok=left<=need*1e-6;
  // 最近3日の食事の中の、料理の割合
  const f=Math.min(1,d/3),q=need>0?1/need:0;P.sh=[P.sh[0]+(sv*q-P.sh[0])*f,P.sh[1]+(sm*q-P.sh[1])*f];
  for(const c of crew){const s=Math.min(1,sv*q),m=Math.min(1,sm*q),k=mealOf(c);if(ok){c.health=clamp(c.health+3*s*d,0,100);c.mood=clamp(c.mood+3*m*d,0,100);}
    if(k==='any'){c.mw=0;continue;}const g=k==='veg'?s:k==='meat'?m:Math.min(1,s+m);c.mw=clamp((c.mw||0)+d-g*9*d,0,7);if(c.mw>FOODT.want.days)c.mood=clamp(c.mood-FOODT.want.mood*d,0,100);}
  return ok;};
{const l0=lifeTick;lifeTick=function(h){if(h>0&&crew.length&&!BUILDMODE)foGrow(h);l0(h);LIFE.foodDays=foDays();};}
const foEatable=()=>foEat()-(foKit()?0:INV.meat||0);
const mealNote=c=>{const k=mealOf(c);return`<br><span class="note" style="display:inline-block;min-width:80px;font-size:12px;white-space:normal${(c.mw||0)>FOODT.want.days?';color:#f08a6a':''}">🍴 ${MEALS[k][0]}${(c.mw||0)>FOODT.want.days?'（不満）':''}</span>`;};
/* ---- 食事の小窓 ---- */
const foBox=document.createElement('div');foBox.id='foodBox';foBox.className='modal';foBox.style.zIndex=60;document.body.appendChild(foBox);let foDown=0,foHtml='';
function foJerky(){const J=FOODT.jerky,M=INV.meat||0,own=foKit()&&(INV.shio||0)>0,n=own?Math.min(M,INV.shio/J.salt):CITYUI.open?Math.min(M,CR/J.fee):0;return{own,n,cr:own?0:n*J.fee};}
let foPend=0; // 街に頼む干し肉の量（食）。「決める」まで、お金は動かない（作者の決定 2026-12-30）
function foDraw(){const P=foSt();foMix(P);const r=foRot(P),K=foKit(),B=(a,t,dis,on)=>`<button data-fa="${a}" class="${on?'on':''}" style="min-height:40px;padding:4px 12px" ${dis?'disabled':''}>${t}</button>`,row=t=>`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${t}</div>`,sm=t=>`<div style="color:var(--dim);font-size:13px">${t}</div>`,N=k=>Math.round((INV[k]||0)*10)/10,left=(f,q)=>q>0?Math.max(0,f/q):0,dd=x=>x<1?Math.round(x*24)+'時間':Math.floor(x)+'日';
  const J=foJerky(),bed=items.some(o=>o.t==='rack'||o.t==='greenhouse'),hen=items.some(o=>o.t==='coop'),day=Math.floor(dayNow());
  let h=`<div class="box" style="line-height:1.6"><h2>🍴 食事</h2><div>食べ物 <b>${Math.round(foEat())}</b>／${foodCap()}食（${crew.length}人で、${foDays()>99?'足りている':'あと約'+Math.floor(foDays())+'日'}）</div>
    <div class="kg" style="margin-top:8px">入っている物</div><div>保存食 <b>${N('food')}食</b>（傷まない）</div><div>作物 <b>${N('veg')}食</b>${N('veg')?`（あと約${dd(left(P.v,r.v))}）`:''}</div><div>生肉 <b>${N('meat')}食</b>${N('meat')?`（あと約${dd(left(P.m,r.m))}）`:''}</div><div>合わせ料理 <b>${N('dish')}食</b>${N('dish')?`（あと約${dd(left(P.d,r.d))}）`:''}</div><div>干し肉 <b>${N('jerky')}食</b>（傷まない）・塩 <b>${N('shio')}kg</b></div>
    ${sm(`冷蔵できる量 ${r.cold}食・冷凍できる量 ${r.fz}食${!foOn()?'<b style="color:#f08a6a">（燃料切れで止まっています）</b>':r.cr>=.05?`（いま1日に燃料${Math.round(r.cr*10)/10}Cr分）`:''}。生肉は料理か干し肉にしないと食べられません。`)}
    ${foPend&&!J.own&&CITYUI.open?(foPend=Math.min(foPend,J.n),`街で干し肉にする生肉の量（1食につき${FOODT.jerky.fee}Cr。干し肉${Math.round(foPend*FOODT.jerky.keep*10)/10}食分になります）`+payRow(B,'y',Math.round(foPend*10)/10+'食',foPend*FOODT.jerky.fee,foPend<J.n-.05,foPend>1)):row(B('jerky',J.own?`塩で干し肉にする（${Math.floor(J.n)}食分）`:CITYUI.open?`街で干し肉にする（${ecCr(J.cr)}）`:'干し肉にする（台所と塩が要ります）',J.n<.5))}
    <div class="kg" style="margin-top:10px">料理（台所 ${K}）</div>${sm(!K?'キッチンかコンロ台があると、作物と肉を料理できます。':!foWat()?'料理に使う、ただの水がありません。':'作物の料理は体調、肉の料理は気分によく効きます。肉と作物が両方あると合わせ料理になり、1食で両方に効きます。')}
    ${row(B('use:1','料理を食べる',0,P.use)+B('use:0','保存食を先に食べる',0,!P.use))}${row(B('slow:1','肉にしっかり火を通す（ほぼ安全）',0,P.slow)+B('slow:0','急いで作る（2倍作れる・危険）',0,!P.slow))}
    ${row(B('mk:'+(P.mk?0:1),P.mk?'合わせ料理を作り置き中（押すとやめる）':'合わせ料理を作り置きする',!K&&!P.mk,P.mk))}${sm('台所の空いた手で、肉と作物を半分ずつ使って作ります。街で売れます。作り置き中は、乗組員はこれを後回しにします。')}`;
  if(bed)h+=`<div class="kg" style="margin-top:10px">育てる作物${LIFE.dry?'　<span style="color:#f08a6a">水が足りません</span>':P.grow<1?`　育ち直し中 ${Math.round(P.grow*100)}%`:''}</div>${row(Object.entries(FOODT.crop).map(([k,c])=>B('crop:'+k,`${c[0]}（実り${c[1]}倍・${c[2]}日もつ）`,0,P.crop===k)).join(''))}`;
  if(hen)h+=`<div class="kg" style="margin-top:10px">鶏小屋</div>${row(B('hen:0','卵をとる（1日0.5食）',0,!P.hen)+B('hen:1','肉にする（1日0.25食）',0,P.hen))}`;
  if(!CITYUI.open&&Object.keys(HUK).length)h+=`<div class="kg" style="margin-top:10px">狩り</div>${sm('荒野を走っていると、ときどき獲物の群れに出会います。武器で倒し、残骸のそばで止まると肉を回収できます。砲弾やミサイルで倒すと、肉が減ります。')}`;
  const w=crew.filter(c=>mealOf(c)!=='any');if(w.length)h+=`<div class="kg" style="margin-top:10px">食事の条件</div>`+w.map(c=>`<div>${c.name}：${MEALS[mealOf(c)][0]}${(c.mw||0)>FOODT.want.days?' <span style="color:#f08a6a">（不満。気分が下がります）</span>':''}</div>`).join('');
  h+=`<div style="margin-top:12px">${B('x','閉じる')}</div></div>`;if(h!==foHtml){foHtml=h;const b=foBox.querySelector('.box'),y=b?b.scrollTop:0;foBox.innerHTML=h;foBox.querySelector('.box').scrollTop=y;}}
function openFood(){foHtml='';foPend=0;foDraw();foBox.style.display='flex';}
function foAct(a){const P=foSt(),[t,k]=a.split(':');
  if(t==='x'){foBox.style.display='none';if(CITYUI.open)renderCity();if(document.getElementById('crewp').style.display==='flex')renderCrewP();return;}
  if(t==='use'||t==='slow'||t==='hen'||t==='mk')P[t]=+k;if(t==='crop')P.crop=k;
  if(t==='jerky'&&!foJerky().own&&CITYUI.open){foPend=foJerky().n;return foDraw();}if(t==='y'&&k!=='ok'){foPend=k==='no'?0:k==='m'?1e9:k==='+'?foPend+1:Math.max(1,Math.ceil(foPend-1e-6)-1);return foDraw();}
  if(t==='jerky'||t==='y'&&foPend){const J=foJerky();if(!J.own){J.n=Math.min(J.n,foPend);J.cr=J.n*FOODT.jerky.fee;}foPend=0;if(J.n>=.5){if(J.own){INV.shio-=J.n*FOODT.jerky.salt;if(INV.shio<1e-6)delete INV.shio;}else CR-=J.cr;INV.meat-=J.n;if(INV.meat<1e-6)delete INV.meat;INV.jerky=(INV.jerky||0)+J.n*FOODT.jerky.keep;foMix(P);toast(`干し肉を${Math.round(J.n*FOODT.jerky.keep*10)/10}食分作りました`);}}
  saveInv();saveCr();ecSave();foDraw();}
foBox.addEventListener('pointerdown',()=>{foDown=1;});addEventListener('pointerup',()=>setTimeout(()=>{foDown=0;},60));addEventListener('pointercancel',()=>{foDown=0;});
foBox.addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(b&&!b.disabled)foAct(b.dataset.fa);else if(e.target===foBox)foAct('x');});
setInterval(()=>{if(foBox.style.display==='flex'&&!foDown)foDraw();},500);
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-fd]');if(b){e.preventDefault();e.stopPropagation();openFood();}},true);
