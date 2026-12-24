/* ==== 食事：作物・食肉・干し肉・塩と、雇うときの食事の条件（作者の依頼 2026-12-24「作物と食肉でそれぞれに仕組みを作りたい」「狩りは形だけ」「保存食だけでもいいが、雇用時の条件で変わるように」） ====
   1日1食は変えない。作物・肉・保存食のどれも1食と数える（きびしさは前と同じ）。値段と街の倍率も、この上の表にまとめてある。econ.js のすぐあとに読む。
   食べ物の種類（RES）は、起動のとき積荷の計算で使うので game.js にある。 */
const FOODT={
  price:{veg:4,meat:14,jerky:18,shio:6},full:{veg:60,meat:30,jerky:30,shio:40},
  // 街ごとの倍率：[作物, 肉と干し肉, 塩]
  town:{'チャルカム':[.5,.9,1.2],'塩湖のケル':[.9,1.2,.3],'ドレン交易所':[1,1,1],'ハルシャ':[1.3,1,1],'南の検問所':[1.2,1,.8],'タリアリ':[1.1,.8,1.4],'ルーメ':[1.4,1.4,1.2],'鉄塔市ヴァラ':[1.7,1.5,1],'ガルナ':[1.6,.8,1.5],'クラーゾ':[1.8,1.5,1.4]},
  // 植える物：1日の実りの倍率と、もつ日数
  crop:{leaf:['葉物',1.3,4],bean:['豆',1,8],tuber:['芋',.8,20]},vegDays:6,
  // 肉のもつ日数：ふつう・冷蔵・冷凍。作物は冷蔵で3倍
  meatDays:[1,5,60],cold:{fridge:80,tkfri:80,cooler:20,coldroom:200},freeze:{freezer:120},
  cook:{day:12,slow:6,wat:.0005,sick:[30,400]}, // 台所1つが1日に作れる食数（急ぐ・しっかり）、1食に使う水(kL)、何食に1回体調をくずすか（急ぐ・しっかり）
  jerky:{salt:.1,keep:.75,fee:4},house:3,egg:.5,hen:.25,wilt:3,
  hunt:{h:4,miss:.3,min:3,max:8},want:{days:3,mood:8}};
Object.assign(PRICE,FOODT.price);Object.assign(EC.full,FOODT.full);
for(const c in FOODT.town){const M=CITYMUL[c]=CITYMUL[c]||{},t=FOODT.town[c];M.veg=t[0];M.meat=M.jerky=t[1];M.shio=t[2];}
{const p0=priceAt;priceAt=function(city,k){const p=p0(city,k);return p!=null&&k==='veg'&&ecDry(city)?Math.round(p*DRY.food):p;};}
// 雇うときの食事の条件：[名前, 日給の倍率]。条件がゆるい人ほど日給が高い
const MEALS={any:['保存食だけでよい',1.15],cook:['3日に1度は料理を食べたい',1],veg:['3日に1度は作物の料理を食べたい',.9],meat:['3日に1度は肉を食べたい',.9]};
const mealOf=c=>MEALS[c.meal]?c.meal:'any'; // 前からの乗組員と主人公は、保存食だけでよい
{const h0=hireCands;hireCands=function(city){return h0(city).map(x=>{let n=7;for(const ch of x.name+x.key)n=(n*31+ch.charCodeAt(0))%9973;const k=['any','cook','veg','meat'][n%4];return Object.assign(x,{meal:k,pay:Math.round(x.pay*MEALS[k][1])});});};}
const foSt=()=>{ECO=ECO||{v:1};return ECO.fd=ECO.fd||{crop:'bean',slow:1,use:1,hen:0,grow:1,v:1,m:1,vd:FOODT.vegDays,pv:INV.veg||0,pm:INV.meat||0,sh:[0,0],hunt:0,hd:-1};};
const foSum=T=>items.reduce((a,o)=>a+(T[o.t]||0),0),foKit=()=>items.filter(o=>/キッチン|調理台|コンロ|オールインワン|薪ストーブ|台所（/.test(ITEMS[o.t]?ITEMS[o.t].name:'')).length;
const foEat=()=>['food','veg','meat','jerky'].reduce((a,k)=>a+(INV[k]||0),0);
const foWat=()=>['water','lake'].find(k=>(INV[k]||0)>=.0005);
// 買った・もらった分は、新しい物として混ぜる（新しさ v・m は 1＝新しい、0＝傷んだ）
function foMix(P){const V=INV.veg||0,M=INV.meat||0;if(V>P.pv+1e-6){const a=V-P.pv;P.v=(P.v*P.pv+a)/V;P.vd=(P.vd*P.pv+(P.new||FOODT.vegDays)*a)/V;}if(M>P.pm+1e-6)P.m=(P.m*P.pm+(M-P.pm))/M;P.pv=V;P.pm=M;}
// 肉は冷凍庫・冷蔵庫の順に入れ、残りの冷蔵庫に作物を入れる。1日に傷む割合を返す
function foRot(P){const V=INV.veg||0,M=INV.meat||0,D=FOODT.meatDays,fz=Math.min(M,foSum(FOODT.freeze)),C=foSum(FOODT.cold),cm=Math.min(M-fz,C),cv=Math.min(V,C-cm);
  return{m:M?(fz/D[2]+cm/D[1]+(M-fz-cm)/D[0])/M:0,v:V?(cv/3+(V-cv))/V/P.vd:0,cold:C,fz};}
const foBed=()=>items.reduce((a,o)=>a+(o.t==='rack'?1:o.t==='greenhouse'?FOODT.house:0),0),foHens=()=>items.filter(o=>o.t==='coop').length,foFarm=()=>{const e=jobE('farm');return e>0?.6*Math.max(.6,e):.2;};
// 1日に食べる数から、1日に作れる数を引いて、あと何日もつか
const foDays=()=>{const P=foSt(),n=crew.length*(1-.12*Math.min(2,jobE('cook'))),mk=LIFE.dry?0:foBed()*P.grow*(FOODT.crop[P.crop]||FOODT.crop.bean)[1]*foFarm()+foHens()*(P.hen?FOODT.hen:FOODT.egg);return Math.min(999,foEatable()/Math.max(.01,n-mk));};
// 傷む・育つ・狩り・干す
function foGrow(h){const P=foSt(),d=h/24;foMix(P);const r=foRot(P);
  P.v-=r.v*d;P.m-=r.m*d;if((INV.veg||0)>0&&P.v<=0){if(INV.veg>=.5)toast(`作物が傷んだので捨てました（${Math.round(INV.veg)}食分）`);delete INV.veg;P.pv=0;P.v=1;}
  if((INV.meat||0)>0&&P.m<=0){if(INV.meat>=.5)toast(`肉が傷んだので捨てました（${Math.round(INV.meat)}食分）`);delete INV.meat;P.pm=0;P.m=1;}
  const bed=foBed(),hens=foHens();
  if(bed){const g0=P.grow;P.grow=clamp(P.grow+(LIFE.dry?-d:d)/FOODT.wilt,0,1);if(g0>0&&P.grow<=0)toast('水が足りず、作物が枯れました。水をやると3日で育ち直します');}
  const room=()=>Math.max(0,foodCap()-foEat()),C=FOODT.crop[P.crop]||FOODT.crop.bean;let a=LIFE.dry?0:Math.min(room(),bed*P.grow*C[1]*foFarm()*d);
  if(a>0){INV.veg=(INV.veg||0)+a;P.new=C[2];foMix(P);P.new=0;}
  if(hens&&!LIFE.dry){if(P.hen){a=Math.min(room(),hens*FOODT.hen*d);if(a>0){INV.meat=(INV.meat||0)+a;foMix(P);}}else INV.food=(INV.food||0)+Math.min(room(),hens*FOODT.egg*d);}
  if(P.hunt>0){if(!DRIVE.on||Math.abs(VEH.v||0)>.5){P.hunt=0;toast('動いたので、狩りをやめて戻りました');}else{P.hunt-=h;if(P.hunt<=0){P.hunt=0;const H=FOODT.hunt,e=jobE('look')+jobE('scout');
    if(Math.random()<H.miss/(1+e))toast('狩り：獲物は見つかりませんでした');else{const n=Math.min(room(),Math.round((H.min+Math.random()*(H.max-H.min))*(1+.2*e)));if(n>=1){INV.meat=(INV.meat||0)+n;foMix(P);toast(`狩り：肉を${Math.floor(n)}食分、持ち帰りました`);}else toast('狩り：食べ物の入れ物がいっぱいで、持ち帰れませんでした');}saveInv();}}}}
// 食べる：料理した肉と作物→生のままの作物→干し肉（3分の1まで）→保存食。足りなければ残りの干し肉。足りたら true
eatFood=function(need,h){const P=foSt(),d=h/24,CK=FOODT.cook;foMix(P);let left=need,cv=0,cm=0;const take=(k,n)=>{const a=Math.min(Math.max(0,n),left,INV[k]||0);if(a>0){INV[k]-=a;left-=a;if(INV[k]<1e-6)delete INV[k];}return a;};
  if(P.use){let pot=foWat()?foKit()*(P.slow?CK.slow:CK.day)*(1+.5*jobE('cook'))*d:0;const mix=(INV.veg||0)>1e-6?.5:1;
    cm=take('meat',Math.min(pot,need*mix));pot-=cm;cv=take('veg',pot);pot-=cv;const w=foWat();if(w)INV[w]=Math.max(0,INV[w]-(cm+cv)*CK.wat);
    if(cm>0&&Math.random()<cm/CK.sick[P.slow?1:0]){const c=crew[(Math.random()*crew.length)|0];c.health=Math.max(5,c.health-20);toast(`${c.name}が、火の通っていない肉で体調をくずしました`);}
    take('veg',left);cm+=take('jerky',need/3);}
  take('food',left);if(left>1e-9){cm+=take('jerky',left);take('veg',left);}
  P.pv=INV.veg||0;P.pm=INV.meat||0;const ok=left<=need*1e-6;
  // 最近3日の食事の中の、料理の割合
  const f=Math.min(1,d/3),q=need>0?1/need:0;P.sh=[P.sh[0]+(cv*q-P.sh[0])*f,P.sh[1]+(cm*q-P.sh[1])*f];
  for(const c of crew){const s=cv*q,m=cm*q,k=mealOf(c);if(ok){c.health=clamp(c.health+3*s*d,0,100);c.mood=clamp(c.mood+3*m*d,0,100);}
    if(k==='any'){c.mw=0;continue;}const g=k==='veg'?s:k==='meat'?m:s+m;c.mw=clamp((c.mw||0)+d-g*9*d,0,7);if(c.mw>FOODT.want.days)c.mood=clamp(c.mood-FOODT.want.mood*d,0,100);}
  return ok;};
{const l0=lifeTick;lifeTick=function(h){if(h>0&&crew.length&&!BUILDMODE)foGrow(h);l0(h);LIFE.foodDays=foDays();};}
const foEatable=()=>foEat()-(foKit()?0:INV.meat||0);
const mealNote=c=>{const k=mealOf(c);return`<br><span class="note" style="display:inline-block;min-width:120px;font-size:12px;white-space:normal${(c.mw||0)>FOODT.want.days?';color:#f08a6a':''}">🍴 ${MEALS[k][0]}${(c.mw||0)>FOODT.want.days?'（不満）':''}</span>`;};
/* ---- 食事の小窓 ---- */
const foBox=document.createElement('div');foBox.id='foodBox';foBox.className='modal';foBox.style.zIndex=60;document.body.appendChild(foBox);let foDown=0,foHtml='';
const foHere=()=>!CITYUI.open&&DRIVE.on&&Math.abs(VEH.v||0)<=.5&&!cityAt(VEH.x,VEH.z);
function foJerky(){const J=FOODT.jerky,M=INV.meat||0,own=foKit()&&(INV.shio||0)>0,n=own?Math.min(M,INV.shio/J.salt):CITYUI.open?Math.min(M,CR/J.fee):0;return{own,n,cr:own?0:n*J.fee};}
function foDraw(){const P=foSt();foMix(P);const r=foRot(P),K=foKit(),B=(a,t,dis,on)=>`<button data-fa="${a}" class="${on?'on':''}" style="min-height:40px;padding:4px 12px" ${dis?'disabled':''}>${t}</button>`,row=t=>`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${t}</div>`,sm=t=>`<div style="color:var(--dim);font-size:13px">${t}</div>`,N=k=>Math.round((INV[k]||0)*10)/10,left=(f,q)=>q>0?Math.max(0,f/q):0,dd=x=>x<1?Math.round(x*24)+'時間':Math.floor(x)+'日';
  const J=foJerky(),bed=items.some(o=>o.t==='rack'||o.t==='greenhouse'),hen=items.some(o=>o.t==='coop'),day=Math.floor(dayNow());
  let h=`<div class="box" style="line-height:1.6"><h2>🍴 食事</h2><div>食べ物 <b>${Math.round(foEat())}</b>／${foodCap()}食（${crew.length}人で、${foDays()>99?'足りている':'あと約'+Math.floor(foDays())+'日'}）</div>
    <div class="kg" style="margin-top:8px">入っている物</div><div>保存食 <b>${N('food')}食</b>（傷まない）</div><div>作物 <b>${N('veg')}食</b>${N('veg')?`（あと約${dd(left(P.v,r.v))}）`:''}</div><div>生肉 <b>${N('meat')}食</b>${N('meat')?`（あと約${dd(left(P.m,r.m))}）`:''}</div><div>干し肉 <b>${N('jerky')}食</b>（傷まない）・塩 <b>${N('shio')}kg</b></div>
    ${sm(`冷蔵できる量 ${r.cold}食・冷凍できる量 ${foSum(FOODT.freeze)}食。生肉は料理か干し肉にしないと食べられません。`)}
    ${row(B('jerky',J.own?`塩で干し肉にする（${Math.floor(J.n)}食分）`:CITYUI.open?`街で干し肉にする（${ecCr(J.cr)}）`:'干し肉にする（台所と塩が要ります）',J.n<.5))}
    <div class="kg" style="margin-top:10px">料理（台所 ${K}）</div>${sm(!K?'キッチンかコンロ台があると、作物と肉を料理できます。':!foWat()?'料理に使う、ただの水がありません。':'作物の料理は体調、肉の料理は気分によく効きます。')}
    ${row(B('use:1','料理を食べる',0,P.use)+B('use:0','保存食を先に食べる',0,!P.use))}${row(B('slow:1','肉にしっかり火を通す（ほぼ安全）',0,P.slow)+B('slow:0','急いで作る（2倍作れる・危険）',0,!P.slow))}`;
  if(bed)h+=`<div class="kg" style="margin-top:10px">育てる作物${LIFE.dry?'　<span style="color:#f08a6a">水が足りません</span>':P.grow<1?`　育ち直し中 ${Math.round(P.grow*100)}%`:''}</div>${row(Object.entries(FOODT.crop).map(([k,c])=>B('crop:'+k,`${c[0]}（実り${c[1]}倍・${c[2]}日もつ）`,0,P.crop===k)).join(''))}`;
  if(hen)h+=`<div class="kg" style="margin-top:10px">鶏小屋</div>${row(B('hen:0','卵をとる（1日0.5食）',0,!P.hen)+B('hen:1','肉にする（1日0.25食）',0,P.hen))}`;
  if(!CITYUI.open)h+=`<div class="kg" style="margin-top:10px">狩り</div>${sm(`荒野で4時間止まって、肉を探します。1日に1回。見張りと探査の人がいると、とれやすくなります。`)}${row(P.hunt>0?`<span style="color:#8fe08a">狩りの最中（あと約${Math.ceil(P.hunt*10)/10}時間）</span>`+B('hunt0','やめる'):B('hunt',P.hd===day?'今日はもう行きました':'狩りに出る',P.hd===day||!foHere()))}`;
  const w=crew.filter(c=>mealOf(c)!=='any');if(w.length)h+=`<div class="kg" style="margin-top:10px">食事の条件</div>`+w.map(c=>`<div>${c.name}：${MEALS[mealOf(c)][0]}${(c.mw||0)>FOODT.want.days?' <span style="color:#f08a6a">（不満。気分が下がります）</span>':''}</div>`).join('');
  h+=`<div style="margin-top:12px">${B('x','閉じる')}</div></div>`;if(h!==foHtml){foHtml=h;const b=foBox.querySelector('.box'),y=b?b.scrollTop:0;foBox.innerHTML=h;foBox.querySelector('.box').scrollTop=y;}}
function openFood(){foHtml='';foDraw();foBox.style.display='flex';}
function foAct(a){const P=foSt(),[t,k]=a.split(':');
  if(t==='x'){foBox.style.display='none';if(CITYUI.open)renderCity();if(document.getElementById('crewp').style.display==='flex')renderCrewP();return;}
  if(t==='use'||t==='slow'||t==='hen')P[t]=+k;if(t==='crop')P.crop=k;if(t==='hunt0')P.hunt=0;
  if(t==='hunt'&&foHere()&&P.hd!==Math.floor(dayNow())){P.hunt=FOODT.hunt.h;P.hd=Math.floor(dayNow());}
  if(t==='jerky'){const J=foJerky();if(J.n>=.5){if(J.own){INV.shio-=J.n*FOODT.jerky.salt;if(INV.shio<1e-6)delete INV.shio;}else CR-=J.cr;INV.meat-=J.n;if(INV.meat<1e-6)delete INV.meat;INV.jerky=(INV.jerky||0)+J.n*FOODT.jerky.keep;foMix(P);toast(`干し肉を${Math.round(J.n*FOODT.jerky.keep*10)/10}食分作りました`);}}
  saveInv();saveCr();ecSave();foDraw();}
foBox.addEventListener('pointerdown',()=>{foDown=1;});addEventListener('pointerup',()=>setTimeout(()=>{foDown=0;},60));addEventListener('pointercancel',()=>{foDown=0;});
foBox.addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(b&&!b.disabled)foAct(b.dataset.fa);else if(e.target===foBox)foAct('x');});
setInterval(()=>{if(foBox.style.display==='flex'&&!foDown)foDraw();},500);
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-fd]');if(b){e.preventDefault();e.stopPropagation();openFood();}},true);
