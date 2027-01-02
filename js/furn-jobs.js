'use strict';
/* ==== 家具があると増える依頼（作者の依頼と了承 2027-01-02「依頼の種類を増やしたい。特定の家具があると増える依頼など」「お願いします。人の移送を扱う仕事は信頼がないと出てこないように」） ====
   ・5種類：sick 患者を運ぶ（医務室）・vip 上客を運ぶ（体を洗う所＋冷蔵庫＋ソファ）・cold 冷やす荷物（冷凍庫・冷凍貯蔵室）・fix 出張修理（整備士の作業台・工作室）・obs 観測と中継（気象観測卓・通信室）
   ・依頼の種類は j.fk。sick と vip は type:'pass'（寝床を使い、着くと自動で終わる）、cold は type:'deliver' の size:'cold'（冷凍庫の中に入れる）、fix と obs は新しい type。荒野に行き先がある物は j.x・j.z を持つ（地図の印は js/game.js 以外の3か所が見る）
   ・家具を持っている種類は毎日 PX.jobF.p の割合で出る。持っていない種類は1日1〜2件だけ、受けられない形で出す（次に買う物の目標になるように）
   ・人の移送（前からの「人を運ぶ」・患者・上客）は、街の信用が PX.job.man（「信頼」）以上のときだけ出る。前からの分は js/econ.js の offers が、足りない間は小口などの運送に替える
   ・報酬は、家具の代金を約5回の仕事で取り戻せる額（数字は js/price.js の job と jobF）
   包む物：offers・canTake・finishJob・jobTitle・jobUse・foodCap・renderJobs・siteTick・siteHud・lifeTick。読む順番は js/first-tale.js（道ばたの車両の仕組み）と js/ammo-fee.js の後 */
const JFN=(re,o)=>!/^shp_/.test(o.t)&&ITEMS[o.t]&&re.test(ITEMS[o.t].name||''),JFV=[['体を洗う所',/浴槽|風呂|浴場|シャワー/],['冷蔵庫',/冷蔵/],['ソファ',/ソファ/]];
const jfN=t=>items.reduce((a,o)=>a+(o.t===t?1:0),0);
const jfCap=()=>jfN('freezer')*PX.jobF.cold.freezer+jfN('coldroom')*PX.jobF.cold.coldroom; // 冷やす荷物が入る量(t)
const JFK={sick:{n:'患者を運ぶ',man:1,need:()=>jfN('medbay')?'':'医務室が要ります'},
  vip:{n:'上客を運ぶ',man:1,need:()=>{const L=JFV.filter(v=>!items.some(o=>JFN(v[1],o))).map(v=>v[0]);return L.length?L.join('・')+'が要ります':'';}},
  cold:{n:'冷やす荷物',need:()=>jfCap()>0?'':'冷凍庫か冷凍貯蔵室が要ります'},
  fix:{n:'出張修理',need:()=>jfN('mechbench')||jfN('workshop')?'':'整備士の作業台か工作室が要ります'},
  obs:{n:'観測と中継',need:o=>o&&o.ob?(jfN(o.ob)?'':o.ob==='weather'?'気象観測卓が要ります':'通信室が要ります'):jfN('weather')||jfN('commroom')?'':'気象観測卓か通信室が要ります'}};
for(const k in JFK)JTYPE[k]=JFK[k].n;
const jfA=()=>JOBST.active.filter(j=>j.fk),jfKg=()=>jfA().reduce((a,j)=>a+(j.fk==='cold'?j.amt*1000:0),0),jfH=j=>j.fk==='fix'?Math.max(1,Math.round(j.h/jfRate(j))):j.h;
// 修理の速さ：工作室と、整備士の腕前で速くなる
function jfRate(j){return j.fk==='fix'?(jfN('workshop')?PX.jobF.fix.shop:1)*(1+.5*jobE('mech')):1;}
jfCold=jfKg; // js/food.js：冷凍庫のうち、荷物でふさがっている分（1食＝1kg）
/* ---- 行き先：道のそばの平らな所。街から lo〜hi m ---- */
function jfSpot(c,R,lo,hi,off){const P=[];for(const r of MAP.roads)for(const s of r){const d=Math.hypot(s[2]-c.x,s[3]-c.z);if(d>lo&&d<hi)P.push(s);}if(!P.length){R();return null;}
  const n0=(R()*P.length)|0;for(let i=0;i<Math.min(80,P.length);i++){const s=P[(n0+i*7)%P.length],l=Math.hypot(s[2]-s[0],s[3]-s[1]);if(!l||TOWNS().some(t=>Math.hypot(t.x-s[2],t.z-s[3])<t.r+500)||HAM.L.some(t=>Math.hypot(t.x-s[2],t.z-s[3])<400)||Math.hypot(s[2]-CRT.cx,s[3]-CRT.cz)<CRT.zone+1500)continue;
    const ux=(s[2]-s[0])/l,uz=(s[3]-s[1])/l,h0=groundH(s[2],s[3]);
    for(const q of[off,-off,off*1.3,-off*1.3]){const x=s[2]-uz*q,z=s[3]+ux*q,h=groundH(x,z);if(!huOk(x,z)||suIn(x,z)||cityAt(x,z)||Math.abs(h-h0)>off*.12||Math.abs(groundH(x+3,z)-groundH(x-3,z))>1.4||Math.abs(groundH(x,z+3)-groundH(x,z-3))>1.4)continue;return{x:Math.round(x*10)/10,z:Math.round(z*10)/10,a:Math.round((Math.atan2(uz,ux)+.5)*100)/100};}}
  return null;}
/* ---- 掲示板に足す ---- その日・その街で決まる。同じ日に家具を買うと、その種類がすぐ出る */
const JFC={k:'',L:[]},JFGL={sick:'pass',vip:'pass',cold:'del',fix:'fix',obs:'scout'};// 受け持つギルド
function jfOffers(c){const day=Math.floor(dayNow()),rp=repOf(c.name),J=EC.job,F=PX.jobF,own=Object.keys(JFK).filter(k=>!JFK[k].need()),ob=['weather','commroom'].filter(jfN),cap=jfCap(),key=[c.name,day,rp,Object.keys(GLD).map(guildMul),Object.keys(GLD).map(guildRank),own,ob,cap,jfN('workshop')].join('|');if(JFC.k===key&&JFC.m===MAP.roads)return JFC.L;
  let mul=1,T=[];const D=t=>Math.hypot(t.x-c.x,t.z-c.z);const T0=TOWNS().filter(t=>t!==c).sort((a,b)=>D(a)-D(b));
  const out=[],lock=[],pick=(A,r)=>A[(r*A.length)|0],P=v=>Math.round(v*mul/10)*10,lim=km=>Math.ceil(km*J.day*1.05)+1;
  for(const[i,k]of Object.keys(JFK).entries()){const K=JFK[k],have=own.includes(k);if(K.man&&rp<J.man)continue;const rk=guildRank(JFGL[k]);mul=(1+rp/200)*guildMul(JFGL[k]);T=T0.filter(t=>rk>=2||t.name!=='ガルナ');if(rk<1)T=T.filter((t,q)=>q<2||D(t)<EC.near);
    const R=rng((c.name.length*6007+day*15731+i*7717+(c.x|0))%2147483646+1);for(let q=0;q<4;q++)R();const r0=R(),r1=R(),r2=R(),r3=R(),r4=R();if(have&&r0>F.p)continue;if(!T.length)continue;
    const to=pick(T,r1),km=D(to)/1000;let o=null;
    if(k==='sick')o={type:'pass',amt:1,to:to.name,who:pick(['けがをした採掘人','高い熱の続く患者','手術を待つ患者','骨を折った運び屋'],r2),urg:true,days:lim(km),reward:P(J.sick[0]+km*J.sick[1]),lrn:['driver','doc']};
    else if(k==='vip'){const a=1+((r3*2)|0);o={type:'pass',amt:a,to:to.name,who:pick(['大商人','工房の主人','街の役人','旅の歌手'],r2),reward:P(J.vip[0]+km*J.vip[1]*a),lrn:['driver','cook']};}
    else if(k==='cold'){const A=[.1,.2,.3].filter(a=>a<=cap+1e-9),a=have?pick(A,r3):.1;o={type:'deliver',size:'cold',amt:a,to:to.name,what:pick(['凍らせた肉','凍らせた魚','冷やして運ぶ薬','凍らせた種'],r2),reward:P((J.cold[0]+km*J.cold[1])*(.8+2*a)),lrn:['driver']};}
    else if(k==='fix'){const x=jfN('workshop')?F.fix.pay:1,car=r3<.5&&jfSpot(c,rng(day*977+i*31+(c.z|0)),1800,6500,14);o=car?Object.assign({type:'fix',h:4+((r4*3)|0),what:pick(['止まったトラック','動かなくなったトラック'],r2),reward:P((J.fix[0]+F.fix.car+Math.hypot(car.x-c.x,car.z-c.z)/1000*J.fix[1])*x)},car)
      :{type:'fix',h:4+((r4*5)|0),to:to.name,what:pick(['くみ上げのポンプ','荷揚げのクレーン','街の発電機','水を送る機械'],r2),reward:P((J.fix[0]+km*J.fix[1])*x)};o.lrn=['mech'];}
    else{const b=have?pick(ob,r2):pick(['weather','commroom'],r2),p=jfSpot(c,rng(day*1013+i*37+(c.z|0)),2200,7000,70);if(!p)continue;o=Object.assign({type:'obs',ob:b,h:F.obs[b],reward:P((J.obs[0]+Math.hypot(p.x-c.x,p.z-c.z)/1000*J.obs[1])*(b==='commroom'?F.obs.pay:1)),lrn:['scout']},p);}
    Object.assign(o,{fk:k,key:c.name+':'+day+':f'+k,from:c.name});(have?out:lock).push(o);}
  // 持っていない家具の依頼は、1日1〜2件だけ
  const R=rng((c.name.length*3571+day*8629+(c.z|0))%2147483646+1);R();let n=1+(R()<F.two?1:0);while(n-->0&&lock.length)out.push(lock.splice((R()*lock.length)|0,1)[0]);
  return Object.assign(JFC,{k:key,m:MAP.roads,L:out}).L;}
{const o0=offers;offers=function(c){const L=o0.apply(this,arguments);return BUILDMODE||JOBST.tut===1?L:L.concat(jfOffers(c).filter(o=>!JOBST.taken[o.key]));};
 const c0=canTake;canTake=function(o){const w=o.fk?JFK[o.fk].need(o):'';if(w)return w;const r=c0.apply(this,arguments);if(r||o.fk!=='cold')return r;return jfKg()/1000+o.amt>jfCap()+1e-9||foodCap()-foEat()<o.amt*1000-1e-6?'冷凍庫の空きが足りません':'';};
 const t0=jobTitle;jobTitle=function(j){if(j.fk==='cold')return`${j.to}へ ${j.what}（冷凍庫に${Math.round(j.amt*1000)}kg）`;
   if(j.fk==='fix')return j.to?`${j.to}で ${j.what}を直す（約${jfH(j)}時間）`:`${j.from}の近くで ${j.what}を直す（約${jfH(j)}時間）`;
   if(j.fk==='obs')return`${j.from}の近くの荒野で ${j.ob==='weather'?'空と砂嵐を観測する':'無線を中継する'}（${j.h}時間とどまる）`;return t0.apply(this,arguments);};
 const u0=jobUse;jobUse=function(){const u=u0.apply(this,arguments);if(!(u.cold>=0))u.cold=jfKg()/1000;return u;};
 const f0=foodCap;foodCap=function(){const n=f0.apply(this,arguments),k=jfKg();return k?Math.max(0,n-k):n;};
 const w0=mvJobWt;mvJobWt=function(){return w0.apply(this,arguments)+jfKg()/1000;};}
/* ---- 果たしたときの報酬 ---- */
function jfPay(j){const F=PX.jobF;let m=1;const no=JFK[j.fk].need(j);
  if(j.fk==='sick')m=no?F.miss:crew.some(c=>c.job==='doc')?F.doc:1;
  else if(j.fk==='vip'){if(no)m=F.miss;else{const a=JFV.reduce((s,v)=>s+Math.max(...items.filter(o=>JFN(v[1],o)).map(o=>tierOf(o))),0)/3;m=1+clamp((a-1)*F.tier,0,F.tier*2);}}
  else if(j.fk==='cold')m=1-(1-F.rot)*clamp(j.sp||0,0,1);
  return Math.round(j.reward*m/10)*10;}
{const f0=finishJob;finishJob=function(j,ok){if(ok&&j.fk){const r=jfPay(j);if(r!==j.reward){j.note=r>j.reward?(j.fk==='sick'?'医者の付き添いで':'車内の居心地がよく')+`＋${r-j.reward}Cr`:j.fk==='cold'?`荷が解けた分 −${j.reward-r}Cr`:`道中の設備が足りず −${j.reward-r}Cr`;j.reward=r;const t=`${jobTitle(j)}：${j.note}`;setTimeout(()=>toast(t),2800);}}return f0.apply(this,arguments);};}
/* ---- 街で直す ---- 「依頼」の画面の「直す」。かかる時間だけ旅の時刻が進む */
{const r0=renderJobs;renderJobs=function(body,foot,c){r0.apply(this,arguments);body.style.overflowX='hidden';/* 行の終わりの空白の分だけ横に動くのを止める */body.querySelectorAll('[data-quit]').forEach(b=>{const j=JOBST.active[+b.dataset.quit];if(!j||j.fk!=='fix'||j.to!==c.name)return;const w=JFK.fix.need();b.insertAdjacentHTML('beforebegin',`<button data-jfix="${b.dataset.quit}" ${w?'disabled':''} style="padding:3px 8px">${w||`直す（${jfH(j)}時間）`}</button> `);});
  body.querySelectorAll('[data-jfix]').forEach(b=>b.onclick=()=>{const j=JOBST.active[+b.dataset.jfix];if(!j||JFK.fix.need())return;const h=jfH(j);for(let i=0;i<h;i++){gameMin+=60;lifeTick(1);}if(!JOBST.active.includes(j))return renderCity();finishJob(j,true);crewSave();saveInv();toast(`${j.what}を直しました（${h}時間）：${j.reward}Cr`);renderCity();});};}
/* ---- 荒野で直す・とどまる ---- そばで止まっている間だけ進む。離れても、進んだ分は残る */
const jfR=j=>j.fk==='obs'?PX.jobF.obs.r:Math.max(L,W)/2+22,jfD=j=>Math.hypot(j.x-VEH.x,j.z-VEH.z),jfAt=(m=600)=>{let b=null;for(const j of jfA())if(j.x!=null&&!j.done){const d=jfD(j);if(d<m){m=d;b=j;}}return b;};
const jfBusy=()=>TC.on||SF.on||AR.on||BUILDMODE||TOURMODE;
function jfStay(h){const j=jfAt();if(!j||jfD(j)>jfR(j)||Math.abs(VEH.v||0)>.5||JFK[j.fk].need(j))return;const a=Math.floor(j.t||0);j.t=(j.t||0)+h*jfRate(j);if(j.t<j.h){if(Math.floor(j.t)>a)saveJobs();return;}
  if(j.fk==='fix'){finishJob(j,true);toast(`${j.what}を直しました：${j.reward}Cr`);}else{j.t=j.h;j.done=1;saveJobs();toast(`${j.ob==='weather'?'観測':'無線の中継'}が終わりました。${j.from}へ報告しましょう`);}DRIVE.hudT=5;}
{const s0=siteTick;siteTick=function(h,dt){const r=s0.apply(this,arguments);if(h>0&&jfA().length&&!jfBusy())jfStay(h);return r;};
 const h0=siteHud;siteHud=function(){const s=h0.apply(this,arguments);if(jfBusy())return s;const j=jfAt();if(!j)return s;const d=jfD(j),w=JFK[j.fk].need(j),q=jfRate(j),v=x=>Math.round(x/q*10)/10;
  return s+(s?'<br>':'')+`<span style="font-size:14px;color:#ffe08a"><b>${JTYPE[j.fk]}</b>　`+(d>jfR(j)?`${j.what||(j.ob==='weather'?'観測する所':'中継する所')}まで ${dmDir(j)}`:w||(Math.abs(VEH.v||0)>.5?'ここで止まると始めます':`${j.fk==='fix'?'直しています':j.ob==='weather'?'観測しています':'中継しています'}　${v(j.t||0)} ／ ${v(j.h)}時間（時間を早められます）`))+'</span>';};}
/* ---- 冷やす荷物 ---- 冷凍庫が止まる（電気か燃料が足りない）か、冷凍庫を外すと、解けていく */
{const l0=lifeTick;lifeTick=function(h){const r=l0.apply(this,arguments);if(h>0&&!BUILDMODE&&!CVY.cap)for(const j of jfA())if(j.fk==='cold'){const bad=!foOn()||jfKg()/1000>jfCap()+1e-9;if(bad){const a=j.sp||0;j.sp=Math.min(1,a+h/PX.jobF.thaw);if(!j.al){j.al=1;toast(`冷凍庫が止まり、${j.what}が解け始めました。長く続くと報酬が減ります`);saveJobs();}else if(Math.floor(j.sp*10)>Math.floor(a*10))saveJobs();}else if(j.al){j.al=0;saveJobs();}}return r;};}
/* ---- 止まっている運搬車 ---- 直す相手。近づくと出て、離れると消える（最初の章の運び屋と同じ仕組み）
   形を作る間は画面が1秒ほど止まるので、街を出る前など、止まっているときに先に作っておく。走ったまま近づいたときだけ、その場で作る */
const JFU={U:null,j:null,w:0,t:0,car:'tk4x4'};
function jfDrop(all){if(!JFU.U){if(all&&!SFX.length)sfDrop(JFU.car);return;}const i=SFX.indexOf(JFU.U);if(i>=0)SFX.splice(i,1);JFU.U=JFU.j=null;if(!SFX.length&&(all||!jfA().some(j=>j.fk==='fix'&&j.x!=null)))sfDrop(JFU.car);}
async function jfLoad(j){JFU.w=1;const ok=()=>DRIVE.on&&JOBST.active.includes(j)&&!CITYUI.open&&!jfBusy();try{if(await sfLoad([JFU.car],ok)&&ok()){const U=arUnit(AR.M.get(JFU.car),1);Object.assign(U,{x:j.x,z:j.z,y:groundH(j.x,j.z),h:j.a||0});JFU.U=U;JFU.j=j;SFX.push(U);}}finally{JFU.w=0;}}
function jfCar(dt){if(JFU.U){sfPose(JFU.U,dt);if(jfD(JFU.j)>(JFU.j.x!=null&&JOBST.active.includes(JFU.j)?1200:250))jfDrop();return;}if(JFU.w||(JFU.t-=dt)>0)return;JFU.t=1;if(CB.on||CITYUI.open||jfBusy()||JOBST.tut===1)return;const c=jfA().filter(j=>j.fk==='fix'&&j.x!=null).sort((a,b)=>jfD(a)-jfD(b))[0];if(!c)return;const d=jfD(c);if(d<1000&&(d<600||AR.M.has(JFU.car)))jfLoad(c);else if(!AR.M.has(JFU.car)&&Math.abs(VEH.v||0)<.5){JFU.w=1;sfLoad([JFU.car],()=>DRIVE.on&&!CITYUI.open&&!jfBusy()).finally(()=>{JFU.w=0;});}}
{const u0=driveUpdate;driveUpdate=function(dt){const r=u0.apply(this,arguments);if(DRIVE.on&&(JFU.U||jfA().length))jfCar(dt);return r;};
 const s0=stopDrive;stopDrive=function(){jfDrop(1);return s0.apply(this,arguments);};const o0=openCity;openCity=function(){jfDrop(1);return o0.apply(this,arguments);};}
