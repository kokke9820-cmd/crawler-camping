/* ==== 仕事とお金と腕前（設計の段階4。作者が選択 2026-12-20：働きのある物だけ有料・機材を買えば仕事が開く・借金は約1時間・仕事で使った腕前が伸びる） ====
   値段と報酬の数字は、全部この上の表にまとめてある。旅のときだけ効く（自由に車両を作る画面と試験モードでは無料）。いちばん最後に読む。
   工房の買い物：変えている間は払わない。「▶ 運転」で出発するときに、前に払った姿と比べて、増えた物は値段どおり、減った物は半額で計算する。 */
const EC={
  // 報酬＝（基本＋1kmごと×量）×信用×ランク×急ぎ
  job:{small:[150,20],big:[300,60],liquid:[200,7],rad:[600,150],pass:[150,45],survey:[300,60],supply:1.4,urg:1.4,day:1},
  price:{food:8,water:60,iron:30,copper:40,oil:60,silver:120,alloy:280,elec:360,rare:900,rad:1200},
  full:{water:20,iron:40,copper:40,oil:30,silver:12,alloy:8,elec:6,rare:3,rad:3},back:10, // 1つの街が満額で買う量と、元に戻るまでの日数
  rank:[0,1,5,15,35],mul:[1,1,1.15,1.3,1.5],near:20000,
  rankUp:['','約20kmまでの仕事','遠い街への仕事・コンテナ3個の仕事・報酬1.15倍','危険物の運送・ガルナ行き・報酬1.3倍','報酬1.5倍'],
  skill:[0,2,6,14,28,50],
  hull:20,room:40,deck:20,bed:400,
  item:{gcrane:2300,kcrane:2500,dcrane:2600,tcrane:2700,crane:2900,tower:3100,luffer:3300,pcrane:3400,derrick:3700,aframe:4000,...Object.fromEntries(Object.entries(CKNEW).map(([k,v])=>[k,v.p])),
    drill:2400,outrig:400,hopper:1500,exbucket:1600,exbreaker:1600,excrusher:1600,exdrill:1600,
    engine:1000,medbay:2000,greenhouse:2000,coldroom:2000,garage:3000,orelab:2000,workshop:2500,commroom:2000,refinery:3000,
    gunner:1000,repair:1000,lookout:800,radarcon:1500,enginemon:1000,tradeterm:1000,weather:1000,cctv:1000,mechbench:1000,periscope:600,commseat:1000,craneseat:1000,mineseat:1000,safe:800,
    saddle:200,saddle2:300,pillion:120,tank:500,generator:800,rack:500,purifier:800,battery:500,coop:500,cargo:500,crates:100,shelf:500,freezer:500,toolchest:500,welder:500,compressor:500,partsshelf:500,radar:1500,mast:800,shipmast:800,bridgetower:1500},
  gun:{mg:3000,ac:4000,he:5000,mortar:3000,missile:8000,rail:12000,laser:12000},gear:{track:1500,tire:1500,two:500,three:700,tri:2500,leg:4000,biped:4000,bipedT:4000},gearT:3,
  wall:{caserack:100,jerry:100,overhang:200,sponson:3000},arm:{gatling:3000,cannon:5000,missile:8000,tubes:8000,twin:5000,pods:5500,mortar:3500,rail:12000,laser:12000,fork:12000,talon:5500,pile:6000,pilel:9000}};
Object.assign(PRICE,EC.price);GRANKN.splice(0,5,...EC.rank);
/* ---- 掘った金属の売値：街によって大きく違う（作者の指示 2026-12-24「工業炉がある都市では高く、農業都市や炉がない都市では低く、鉱山のある町では捨て値」） ----
   数字は、上の price にかける倍率。水・原油・電子部品・放射性物質は map.js の CITYMUL のまま */
const EC_METAL=['iron','copper','silver','alloy','rare'];
const EC_TOWN={
  '鉄塔市ヴァラ':['大きな工業炉の街。掘った金属を高く買う',[4,4,2,1.6,1.5]],
  'ハルシャ':['船を直す小さな炉の街。鉄と銅をやや高く買う',[1.8,1.8,1.1,1.1,1]],
  'ルーメ':['研究の街。めずらしい金属だけ高く買う',[.7,.9,1.2,1.3,1.5]],
  'ドレン交易所':['炉のない交易の街。金属はふつうの値段',[1,1,.9,.9,.9]],
  '南の検問所':['炉のない街。金属は安い',[.7,.7,.7,.7,.7]],
  'ガルナ':['炉のない山の街。金属は安い',[.6,.6,.6,.6,.6]],
  'チャルカム':['農業と水の街。金属は安い',[.5,.5,.5,.5,.5]],
  '塩湖のケル':['塩と水の村。金属は安い',[.5,.5,.5,.5,.5]],
  'タリアリ':['炉のない見張りの村。金属は安い',[.5,.5,.5,.5,.5]],
  'クラーゾ':['鉱山の町。金属は余っていて捨て値',[.2,.2,.2,.2,.2]]};
for(const c in EC_TOWN){const M=CITYMUL[c]=CITYMUL[c]||{};EC_METAL.forEach((k,q)=>M[k]=EC_TOWN[c][1][q]);}
/* ---- 水と食料（作者の指示 2026-12-24「水は非常に貴重で、各都市には独自の水源がある。湖や塩湖の周囲は手に入りやすく、山際や広い平原では、いつでも水不足が起きやすい」） ----
   街ごと：[水源の名前, 水の値段の倍率, 水不足の起きやすさ（8日の区切りごと）, 1日に売ってくれる水(kL), 食料の値段の倍率]。1人が1日に使う水は game.js の WATER_DAY */
const EC_WATER={
  'チャルカム':['大きな湖',.35,.03,40,.6],
  '塩湖のケル':['塩湖のほとりの湧き水',.45,.06,30,1],
  'ドレン交易所':['荒れ谷の井戸',.9,.15,15,1],
  'ルーメ':['地下の水脈',.9,.15,15,1.4],
  '南の検問所':['低地の井戸',1.1,.25,12,1.2],
  'ハルシャ':['広い荒地の深い井戸',1.3,.35,10,1.1],
  '鉄塔市ヴァラ':['工場と分け合う地下水',1.6,.35,10,1.4],
  'タリアリ':['ふもとからくみ上げる水',1.7,.4,6,1.4],
  'ガルナ':['山はだのわずかな湧き水',1.9,.45,5,1.6],
  'クラーゾ':['坑道のにごった湧き水',2,.45,6,1.7]};
const DRY={len:8,mul:2,food:1.3,cut:.25}; // 水不足：続く日数・水の値段・食料の値段・売ってくれる量
for(const c in EC_WATER){const M=CITYMUL[c]=CITYMUL[c]||{};M.water=EC_WATER[c][1];M.food=EC_WATER[c][4];}
// いま水不足なら、終わるまでの日数（0＝足りている）。街ごとに区切りの日をずらす
const ecDry=city=>{const w=EC_WATER[city];if(!w)return 0;const n=MAP.cities.findIndex(c=>c.name===city),t=dayNow()+n*1.7,b=Math.floor(t/DRY.len);return rng((b*7369+n*3571+97)%2147483646+1)()<w[2]?(b+1)*DRY.len-t:0;};
{const p0=priceAt;priceAt=function(city,k){const p=p0(city,k);if(p==null||(k!=='water'&&k!=='food')||!ecDry(city))return p;return Math.round(p*(k==='water'?DRY.mul:DRY.food));};}
// 今日その街で買える水の残り(kL)。水不足でも、乗っている人の5日分は売ってくれる
function ecWaterLeft(city){const w=EC_WATER[city];if(!w)return Infinity;const max=ecDry(city)?Math.max(w[3]*DRY.cut,waterUse()*5):w[3],b=ECO&&ECO.wb&&ECO.wb[city];const l=Math.max(0,max-(b&&b[0]===Math.floor(dayNow())?b[1]:0));/* 水の納品を頼んでいる街でも、乗っている人の5日分までは売ってくれる */return ecWant(city,'water')?Math.min(l,Math.max(0,waterUse()*5-(INV.water||0))):l;}
function ecBought(city,k,n){if(k!=='water'||!ECO||BUILDMODE)return;const W=ECO.wb=ECO.wb||{},d=Math.floor(dayNow());W[city]=[d,(W[city]&&W[city][0]===d?W[city][1]:0)+n];ecSave();}
const ecWaterNote=city=>{const w=EC_WATER[city];if(!w)return'';const d=ecDry(city),n=waterUse();return`水源：${w[0]}${d?`　<b style="color:#f08a6a">水不足（あと約${Math.ceil(d)}日）</b>`:w[2]<.1?'　<span style="color:#8fd0f0">水が豊か</span>':w[2]>=.3?'　<span style="color:#e0b080">水不足が起きやすい</span>':''}<br>飲み水：${Math.round((INV.water||0)*100)/100}kL（1日に${Math.round(n*1000)}L使い、あと約${Math.floor(LIFE.waterDays)}日）・保存食：あと約${LIFE.foodDays>99?'99日以上':Math.floor(LIFE.foodDays)+'日'}`;};
/* 水場での補給：泉・井戸・湖のほとりで止まると、飲み水の入れ物（水タンク）まで無料でくめる。売るほどの量をくむには、今までどおり掘削ドリル塔が要る */
const HAUL={rate:.4,on:false,t:0,near:0};
function ecAtWater(){if(!HAUL.t){HAUL.t=1;HAUL.near=0;for(let q=0;q<12&&!HAUL.near;q++){const a=q*Math.PI/6,r=L/2+18;if(chkWater(VEH.x+Math.cos(a)*r,VEH.z+Math.sin(a)*r))HAUL.near=1;}}return!!HAUL.near;}
{const t0=siteTick;siteTick=function(hours,dt){t0(hours,dt);HAUL.on=false;if(BUILDMODE)return;if(Math.abs(VEH.v||0)>.5){HAUL.t=0;return;}
  const s=SITE.cur&&SITE.cur.res==='water'?SITE.cur:null,room=Math.min(capLeft('water'),waterExtra()-(INV.water||0));if(room<=.0005||(!s&&!ecAtWater()))return;
  let a=Math.min(room,HAUL.rate*hours);if(s){const st=siteSt(s);a=Math.min(a,st.rem);st.rem-=a;}if(a>0){INV.water=(INV.water||0)+a;HAUL.on=true;if(room-a<=.0005){saveInv();toast('飲み水の入れ物がいっぱいになりました');}}};}
/* 残りが少なくなったら知らせる（1回ずつ） */
{const l0=lifeTick;lifeTick=function(h){l0(h);if(BUILDMODE||TESTMODE||!DRIVE.on||h<=0)return;for(const[k,d,nm]of[['w',LIFE.waterDays,'飲み水'],['f',LIFE.foodDays,'保存食']]){if(d>3)LIFE['al'+k]=0;const lv=d<=.01?2:d<2?1:0;if(lv>(LIFE['al'+k]||0)){LIFE['al'+k]=lv;let to='';
  if(k==='w'){const L=MAP.cities.map(c=>[c.name,Math.max(0,Math.hypot(c.x-VEH.x,c.z-VEH.z)-c.r)]).concat(MAP.sites.filter(s=>s.res==='water'&&SITEST[s.id]&&SITEST[s.id].f).map(s=>[s.name,Math.hypot(s.x-VEH.x,s.z-VEH.z)])).sort((a,b)=>a[1]-b[1])[0];to=`いちばん近い補給先：${L[0]}（約${(L[1]/1000).toFixed(1)}km）`;}else to='街の「交易」で買えます';
  toast(lv===2?`${nm}がなくなりました。乗組員の体調が下がります。${to}`:`${nm}が残り約${Math.max(1,Math.ceil(d))}日分です。${to}`);}}};}
// 買うときの元の値段：安く買いたたく街でも、売ってくれる値段はふつうの6割まで（鉱山で買って炉へ運ぶだけで大もうけにならないように）
const ecBuyBase=(city,k)=>{const p=priceAt(city,k);return p!=null&&EC_METAL.includes(k)?Math.max(p,PRICE[k]*.6):p;};
// 売値の印：ふつうの値段と比べて
const ecMark=(city,k)=>{const p=priceAt(city,k);if(p==null||!(EC_METAL.includes(k)||k==='water'||k==='food'))return'';const m=p/PRICE[k],t=m>=1.5?['高値','#8fe08a']:m<=.3?['捨て値','#f08a6a']:m<=.75?['安値','#e0b080']:null;return t?`<br><small style="font-size:12px;color:${t[1]};white-space:nowrap">${t[0]}</small>`:'';};
// 資源の場所に居るとき：高く売れる街2つと、いちばん安い街
const ecWhere=k=>{const L=MAP.cities.map(c=>[c.name,priceAt(c.name,k)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);return`高く売れる街：${L.slice(0,2).map(x=>x[0]+' '+x[1]).join('・')}Cr／安い街：${L[L.length-1].join(' ')}Cr`;};
{const h0=siteHud;siteHud=function(){const h=h0(),s=SITE.cur;if(!h||!s)return h;const w=s.res==='water';return(EC_METAL.includes(s.res)||w?h.replace(/売値の目安 [\d.]+Cr\/[^<]+/,ecWhere(s.res)):h)+(w?`<br><span style="font-size:12px;color:#8fd0f0">${HAUL.on?'飲み水をくんでいます':(INV.water||0)>=waterExtra()-.001?'飲み水の入れ物はいっぱいです':'止まると、飲み水をくめます'}（${Math.round((INV.water||0)*100)/100}／${Math.round(waterExtra()*10)/10}kL）</span>`:'');};}
let ECO=null;const ecOn=()=>!BUILDMODE&&!TESTMODE;
const ecSave=()=>{if(BUILDMODE||!ECO)return;try{localStorage.setItem('crawlerEco',JSON.stringify(ECO));}catch(e){}};
const ecCr=n=>Math.round(n).toLocaleString()+'Cr';

/* ---- 機材の値段 ---- */
// 1つの物の値段。n＝重ねた数。0なら無料（見た目の物・暮らしの家具）
function ecItem(t,sz,n){const d=ITEMS[t];if(!d)return 0;const z=sz||1;n=n||1;
  if(d.cargo){const c=d.cargo,m=c.mul;if(c.kind==='liquid')return m>=100?Math.round(12000*m/320/100)*100*n:(d.w>=3?1400:900)*n;
    if(c.kind==='bulk')return m>=100?Math.round(12000*m/160/100)*100*n:600*n;if(c.kind==='rad')return 5000*n;
    const h=c.h/.96;if(t==='container'||t==='container2'||t==='cargo3'||c.look)return m>=20?Math.round(5000*m/20*h/100)*100*n:Math.round(300*(m||d.w/2)*h/10)*10*n;
    return Math.round(100*d.w*d.d*h/10)*10*n;}
  if(EC.item[t]!=null)return EC.item[t]*(d.tab==='クレーン'?z*z:1);
  if(d.use&&d.use.kind==='sleep')return EC.bed*d.use.slots.length;
  const w=typeof WSTAT!=='undefined'&&WSTAT[t];if(w)return(t==='rws'?1500:w.k==='he'&&w.d>=100?9000:w.k==='he'&&w.d>=70?7000:EC.gun[w.k]||3000)*z*z;
  return 0;}
// 車両の働きのある物を数える。o＝保存の形（snapshot）、gear＝[足回りの種類,支えられる重さ]。{名札:[数,1つの値段,名前]}
function ecCount(o,gear){const R={},add=(k,n,p,nm)=>{if(!n||!p)return;const e=R[k]||(R[k]=[0,p,nm]);e[0]+=n;};const C=o.CFG||{};
  const hm=o.HM&&o.HM.length===o.L*o.W?o.HM:null;add('hull',hm?hm.reduce((a,v)=>a+(v?1:0),0):o.L*o.W,EC.hull,'車台のマス');
  let r=0,d=0;(o.LV||[]).forEach(a=>{for(const v of a){if(v===1)r++;else if(v===2)d++;}});add('room',r,EC.room,'部屋のマス');add('deck',d,EC.deck,'デッキ・バルコニーのマス');
  for(const it of o.items||[]){const D=ITEMS[it.t];if(!D)continue;const z=it.sz||1,p=ecItem(it.t,z);if(p)add('i:'+it.t+':'+z,D.cargo?cargoN(it):1,p,D.name+(z>1?'（'+['','小','中','大'][z]+'）':''));}
  for(const e of C.engines||[]){const D=ENGINES[e.t];if(D)add('e:'+e.t,1,D.price,D.name);}
  for(const s of C.bs||[])if(typeof isWpnS==='function'&&isWpnS(s)){const t=EDGET[s.e].w,z=s.sz||1;add('i:'+t+':'+z,1,ecItem(t,z),ITEMS[t].name+(z>1?'（'+['','小','中','大'][z]+'）':''));}
  for(const p of C.arms&&C.arms.P||[])if(EC.arm[p.k])add('a:'+p.k,1,EC.arm[p.k],'腕の武装');
  (o.A||[]).forEach(m=>m.forEach(([,v])=>{const p=v&&EC.wall[v.st];if(p){const z=v.st==='sponson'?v.sz||1:1;add('w:'+v.st+':'+z,1,p*z*z,v.st==='sponson'?'側面の砲':'壁の荷物棚');}}));
  (o.S||[]).forEach(m=>m.forEach(([,v])=>{if(v&&v.wa)for(const b of v.wa)for(const id of b||[])if(WARM[id]&&WARM[id].cat==='rack')add('rackw',1,100,'ケースの棚');}));
  if(gear){const p=Math.round((EC.gear[gear[0]]||1500)+Math.max(0,gear[1]-350)*EC.gearT);R['g:'+gear[0]]=[1,Math.round(p/100)*100,'足回り'];}
  return R;}
const ecGear=()=>{const g=STATS.gear||mvGear();return[mvKind(),g.cap];};
const ecNow=()=>ecCount({items,L,W,LV,HM:HMASK,A:ARM.map(m=>[...m]),S:SKIN.map(m=>[...m]),CFG},ecGear());
const ecTotal=R=>Object.values(R).reduce((a,e)=>a+e[0]*e[1],0);
// 前に払った姿との差：[{名前,数（減った物はマイナス）,お金（払うのがプラス）}]
function ecDiff(now){const b=ECO&&ECO.base||{},G=ECO&&ECO.guild&&JOBST.loan>0?ECO.guild:{},L=[];now=now||ecNow(); // G＝借金を返すまではギルドの物（下取りに出せない）
  for(const k of new Set([...Object.keys(b),...Object.keys(now)])){const p=b[k]||[0,0,''],q=now[k]||[0,0,''],nm=q[2]||p[2];
    if(k.startsWith('g:')){if(p[0]&&q[0]){const d=q[1]-p[1];if(d)L.push({nm:nm+(d>0?'（強くする）':'（小さくする）'),n:d>0?1:-1,c:d>0?d:G[k]?0:d/2});}else L.push({nm:nm+'（'+({track:'履帯',tire:'大型タイヤ',two:'二輪',three:'トライク',tri:'三角の履帯'}[k.slice(2)]||'脚')+'）',n:q[0]?1:-1,c:q[0]?q[1]:G[k]?0:-p[1]/2});continue;}
    const n=q[0]-p[0];if(Math.abs(n)<1e-6)continue;const own=n<0&&G[k]?Math.min(-n,Math.max(0,p[0]-G[k])):-n;L.push({nm,n,c:n>0?n*q[1]:-own*p[1]/2});}
  return L.sort((x,y)=>y.c-x.c);}
const ecSum=L=>Math.round(L.reduce((a,x)=>a+x.c,0));
// 今の姿を「払った姿」にする
function ecSettle(){if(BUILDMODE)return;ECO=ECO||{v:1};ECO.base=ecNow();if(NEWGAME&&!ECO.guild){ECO.guild={};for(const k in ECO.base)ECO.guild[k]=ECO.base[k][0];}
  ecSave();try{localStorage.setItem('crawlerEcoVeh',snapshot());}catch(e){try{localStorage.removeItem('crawlerEcoVeh');}catch(_){}}ecBtn();}

/* ---- 会計の画面 ---- */
const ecBox=document.createElement('div');ecBox.id='ecBill';ecBox.className='modal';document.body.appendChild(ecBox);
let ecGo=null;
function ecBill(go){ecGo=go||null;const L=ecDiff(),s=ecSum(L),buy=L.filter(x=>x.c>0),sell=L.filter(x=>x.c<0),lost=L.filter(x=>!x.c),ok=CR>=s;let old=false;try{old=!!localStorage.getItem('crawlerEcoVeh');}catch(e){}
  const row=x=>`<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07)"><span style="flex:1">${x.nm}</span><span style="color:var(--dim)">${Math.abs(Math.round(x.n*10)/10)}</span><b style="min-width:92px;text-align:right">${x.c<0?'＋':''}${ecCr(Math.abs(x.c))}</b></div>`;
  ecBox.innerHTML=`<div class="box" style="line-height:1.6"><h2>🧾 工房の会計</h2>${!L.length?'<div>払う物はありません。</div>':''}
    ${buy.length?'<div class="kg">買う物</div>'+buy.map(row).join(''):''}${sell.length?'<div class="kg">下取りに出す物（半額で戻る）</div>'+sell.map(row).join(''):''}${lost.length?'<div class="kg">外した物（お金は戻りません）</div>'+lost.map(row).join('')+'<div style="color:var(--dim);font-size:13px">ギルドの車両に初めから付いていた物は、借金を返し終えるまで下取りに出せません。</div>':''}
    ${L.length?`<div style="display:flex;gap:8px;margin-top:10px;font-size:16px"><span style="flex:1">${s>=0?'払うお金':'受け取るお金'}</span><b style="color:${ok?'#ffe08a':'#f08a6a'}">${ecCr(Math.abs(s))}</b></div>`:''}
    <div style="display:flex;gap:8px"><span style="flex:1">所持金</span><b>${ecCr(Math.floor(CR))}</b></div>
    ${ok?'':`<div style="color:#f08a6a;margin-top:4px">あと${ecCr(s-Math.floor(CR))}足りません。買う物を減らすか、前の姿に戻してください。</div>`}
    ${!go?'<div style="color:var(--dim);font-size:13px;margin-top:6px">お金は「▶ 運転」で出発するときに払います。色と見た目の物、装甲は無料です。</div>':''}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${go?`<button data-ec="pay" class="on" style="flex:1;min-height:42px" ${ok?'':'disabled'}>${s>0?'払って出発する':'出発する'}</button>`:''}<button data-ec="back" style="flex:1;min-height:42px">${go?'工房に戻る':'閉じる'}</button>${L.length&&old?'<button data-ec="undo" style="flex:1;min-height:42px">前の姿に戻す</button>':''}</div></div>`;
  ecBox.style.display='flex';
  ecBox.querySelectorAll('[data-ec]').forEach(b=>b.onclick=()=>{const k=b.dataset.ec;
    if(k==='undo'){let o=null;try{o=JSON.parse(localStorage.getItem('crawlerEcoVeh'));}catch(e){}if(!o)return;pushHist();restore(o);selSet.clear();changed(true);ecBox.style.display='none';toast('前に払った姿に戻しました（「戻す」で取り消せます）');return;}
    ecBox.style.display='none';if(k!=='pay')return;const s2=ecSum(ecDiff());if(CR<s2)return;CR-=s2;saveCr();ecSettle();if(s2)toast(s2>0?`工房に${ecCr(s2)}払いました`:`下取りで${ecCr(-s2)}受け取りました`);const f=ecGo;ecGo=null;if(f)f();});}
ecBox.addEventListener('pointerdown',e=>{if(e.target===ecBox)ecBox.style.display='none';});
{const s0=startDrive;startDrive=function(){if(DRIVE.on||BUILDMODE)return s0();if(TESTMODE||!ECO||!ECO.base){ecSettle();return s0();}
  if(ecDiff().length){ecBill(()=>s0());return;}return s0();};}
// 上のバーの「🧾」：工房で変えている間、出発のときに払うお金を出す
const ecB=document.createElement('button');ecB.id='bBill';ecB.title='工房の会計（出発するときに払うお金）';ecB.style.cssText='display:none;white-space:nowrap';document.getElementById('bDrive').after(ecB);ecB.onclick=()=>ecBill(null);
function ecBtn(){const on=ecOn()&&ECO&&ECO.base&&!DRIVE.on;let t='';if(on){const L=ecDiff(),s=ecSum(L);if(L.length||editMode!=='view')t=`🧾 ${s<0?'＋':''}${ecCr(Math.abs(s))}`;ecB.style.color=s>CR?'#f08a6a':'';}ecB.style.display=t?'':'none';if(t&&ecB.textContent!==t)ecB.textContent=t;}
{const c0=changed;changed=function(){const r=c0.apply(this,arguments);ecBtn();return r;};}
{const e0=setEditMode;setEditMode=function(){const r=e0.apply(this,arguments);ecBtn();return r;};}
{const s0=stopDrive;stopDrive=function(){const r=s0.apply(this,arguments);ecBtn();return r;};}
// 部品のボタンに値段を出す
const ecTool=t=>{if(t==='paintRoom')return ecCr(EC.room)+'/マス';if(t==='hullAdd')return ecCr(EC.hull)+'/マス';const v=ITEMS[t]?ecItem(t,ITEMS[t].wsz?WEAPSZ:1):0;return v?ecCr(v):'';};
{const b0=buildPalette;buildPalette=function(){const r=b0.apply(this,arguments);if(ecOn())document.querySelectorAll('#items button[data-tool]').forEach(b=>{const t=b.dataset.tool,v=t.startsWith('eng_')&&ENGINES[t.slice(4)]?ecCr(ENGINES[t.slice(4)].price):ecTool(t);if(!v||b.querySelector('.ecp'))return;const s=document.createElement('small');s.className='ecp';s.style.color='#ffe08a';s.textContent=v;b.appendChild(s);});return r;};}
bpCost=function(data){try{const o=JSON.parse(data),C=o.CFG||{},k=C.legs&&C.legs.on?'leg':C.tires&&C.tires.on?'tire':'track';return Math.round(ecTotal(ecCount(o,[k,(o.L||8)*(o.W||4)*10]))/10)*10;}catch(e){return 0;}};

/* ---- 掲示板の仕事 ---- */
CARGON.rad=['封をした燃料棒','古い炉の部品','遮蔽した標本'];
const ecHold=k=>{const r=RES[k],S=STATS.cargo;return r.liquid?S.liquid+waterExtra():r.parts?S.small*1.5:r.rad?S.radCap:S.bulk;};
offers=function(city){const day=Math.floor(dayNow()),R=rng((city.name.length*7907+day*104729+city.x|0)%2147483646+1),rp=repOf(city.name),rk=guildRank(),mul=(1+rp/200)*EC.mul[rk],J=EC.job,out=[];
  const D=c=>Math.hypot(c.x-city.x,c.z-city.z);let to_=MAP.cities.filter(c=>c!==city&&(rk>=3||c.name!=='ガルナ')).sort((a,b)=>D(a)-D(b));if(rk<2)to_=to_.filter((c,q)=>q<2||D(c)<EC.near);
  const n=5+(rp>=20?1:0)+(rp>=50?1:0),pay=(k,km,a,urg)=>Math.round((J[k][0]+km*J[k][1]*a)*mul*(urg?J.urg:1)/10)*10;
  for(let q=0;q<n;q++){const key=city.name+':'+day+':'+q,r=q?R():(R(),0),to=to_[(R()*to_.length)|0],km=D(to)/1000,sr=R(),ar=R(),ur=R()<.3&&q>0,wr=R();let o=null;
    const days=ur?Math.ceil(km*J.day*1.05)+1:0;
    if(r<.46||!q){const size=!q?'small':rk>=3&&sr>.88?'rad':sr<.36?'big':sr<.78?'small':'liquid';
      const a=size==='big'?1+((ar*(rk>=2?3:2))|0):size==='small'?1+((ar*(q?4:3))|0):size==='rad'?1+((ar*3)|0):5+((ar*12)|0);
      o={type:'deliver',size,amt:a,to:to.name,what:CARGON[size][(wr*CARGON[size].length)|0],urg:ur,days,reward:pay(size,km,a,ur)};}
    else if(r<.64){const a=1+((ar*3)|0);o={type:'pass',amt:a,to:to.name,who:['行商人','巡礼者','技師','家族連れ','記者','学生'][(wr*6)|0],urg:ur,days,reward:pay('pass',km,a,ur)};}
    else if(r<.83){const dry=ecDry(city.name),want=dry&&sr<.45?['water']:Object.entries(CITYMUL[city.name]||{}).filter(([k,v])=>v&&v>1&&RES[k]&&!RES[k].fuelres&&k!=='food').map(([k])=>k);let pool=want.length&&sr<.6?want:['iron','copper','water','silver','oil','alloy','elec'];
      pool=pool.filter(k=>RES[k].tier<=1+(rk>=2?1:0)+(rk>=3?1:0)&&priceAt(city.name,k)!=null&&!(EC_METAL.includes(k)&&priceAt(city.name,k)<PRICE[k]*.3)/* 捨て値の街は、その金属の納品を頼まない */);if(!pool.length)pool=city.name==='クラーゾ'?['water']:['iron','copper','oil'];const k=pool[(wr*pool.length)|0],a=Math.round(RES[k].tier>=2?2+ar*3:4+ar*8);
      o={type:'supply',res:k,amt:a,reward:Math.round(Math.max(PRICE[k],priceAt(city.name,k)||0)*a*J.supply*mul/10)*10};}
    else{const near=MAP.sites.filter(s=>(s.kind==='ruin'||s.kind==='crater'||(s.kind==='vein'&&s.res==='silver'))&&!(SITEST[s.id]&&SITEST[s.id].f)).map(s=>[s,D(s)]).filter(x=>x[1]<(rk>=2?9000:6000)).sort((a,b)=>a[1]-b[1]);
      if(!near.length)continue;const [s,d]=near[(ar*Math.min(6,near.length))|0];if(out.some(x=>x.site===s.id))continue;o={type:'survey',site:s.id,reward:pay('survey',d/1000,1,false)};}
    o.key=key;o.from=city.name;out.push(o);}
  return out.filter(o=>!JOBST.taken[o.key]);};
{const t0=jobTitle;jobTitle=function(j){return j.type==='deliver'&&j.size==='rad'?`${j.to}へ ${j.what}（危険物${j.amt}t）`:t0(j);};}
{const u0=jobUse;jobUse=function(){const u=u0();u.rad=u.rad||0;return u;};}
{const c0=canTake;canTake=function(o){if(o.type==='deliver'&&o.size==='rad'){if(JOBST.active.length>=3)return'受けられるのは3つまで';return STATS.cargo.radCap-jobUse().rad-invSum(r=>r.rad)<o.amt?'遮蔽コンテナが足りません':'';}
  const w=c0(o);if(w)return w;if(o.type==='supply'&&ecHold(o.res)<o.amt)return RES[o.res].liquid?'液体タンクが足りません':RES[o.res].parts?'小口の荷台が足りません':RES[o.res].rad?'遮蔽コンテナが足りません':'鉱石箱が足りません';return'';};}
// その街が納品を頼んでいる資源は、その街では売っていない（その場で買って納めるだけで儲かるのを防ぐ）
function ecWant(city,k){const f=j=>j.type==='supply'&&j.res===k;if(JOBST.active.some(j=>f(j)&&j.from===city))return true;const c=cityByName(city);return!!c&&offers(c).some(f);}
const ecDays=d=>d>=2?'約'+Math.floor(d)+'日':Math.max(0,Math.round(d*24))+'時間';

/* ---- 資源の売値：同じ街に売りすぎると半値。日がたつと戻る ---- */
function ecFull(city,k){const f=EC.full[k];if(f==null)return Infinity;const s=ECO&&ECO.sold&&ECO.sold[city]&&ECO.sold[city][k];return s?clamp(f-Math.max(0,s[0]-(dayNow()-s[1])*f/EC.back),0,f):f;}
function ecSell(city,k,n,doIt){const p=sellPrice(city,k);if(p==null)return 0;const f=ecFull(city,k),a=Math.min(n,f);if(doIt&&EC.full[k]!=null&&ECO){const S=ECO.sold=ECO.sold||{},C=S[city]=S[city]||{};C[k]=[EC.full[k]-f+a,dayNow()];ecSave();}return p*(a+(n-a)*.5);}
function ecTrade(city,v){ECO=ECO||{v:1};const d=Math.floor(dayNow());if(v<100||(ECO.td||{})[city]===d)return;(ECO.td=ECO.td||{})[city]=d;ecSave();ecLearn(['acct']);}
invValue=function(city){let v=0;for(const [k,a] of Object.entries(INV)){if(k==='food'||k==='fuel'||k==='water')continue;v+=ecSell(city,k,a);}return Math.round(v);};

/* ---- 腕前：仕事を果たすと、使った腕前に1回つく。担当の人がいなければ主人公が覚える ---- */
skillLv=function(c,job){const x=(c.xp&&c.xp[job])||0;let l=0;while(l<5&&x>=EC.skill[l+1])l++;return Math.min(5,(c.best===job?2:0)+l);};
function ecNext(c,job){if(skillLv(c,job)>=5)return 0;const x=(c.xp&&c.xp[job])||0;const n=EC.skill.find(v=>v>x);return n?n-x:0;}
function ecLearn(jobs){if(BUILDMODE)return;for(const j of jobs){let A=crew.filter(c=>c.job===j);if(!A.length)A=crew.filter(c=>c.hero);for(const c of A){const l=skillLv(c,j);c.xp=c.xp||{};c.xp[j]=(c.xp[j]||0)+1;const m=skillLv(c,j);if(m>l)setTimeout(()=>toast(`${c.name}の「${JOBS[j].name}」の腕前が${m}に上がりました`),2600);}}crewSave();}
{const f0=finishJob;finishJob=function(j,ok){f0(j,ok);if(ok)ecLearn(j.type==='deliver'?j.size==='big'?['driver','crane']:['driver']:j.type==='pass'?['driver','cook']:j.type==='supply'?['miner']:['scout']);};}
{const g0=guildBox;guildBox=function(c){const r=guildRank();return g0(c)+(r<4?`<div class="note" style="margin:-4px 0 8px">「${GRANK[r+1]}」で増えること：${EC.rankUp[r+1]}</div>`:'');};}

/* ---- 始まり：小型運搬車はクレーンなし・寝床1人分（作者が選択 2026-12-20） ---- */
function ecStart(){const b=items.find(o=>o.t==='bunk');items=items.filter(o=>!['kcrane','bunk'].includes(o.t));if(b){b.t='bed';items.push(b);}rebuildOcc();}
/* ---- 今までの旅：今の車両は払い終わった物とし、ランクと腕前の段は下げない。日給は新しい水準に ---- */
afterLoad(()=>{if(BUILDMODE)return;try{ECO=JSON.parse(localStorage.getItem('crawlerEco')||'null');}catch(e){}
  if(!ECO){ECO={v:1};if(!NEWGAME){const g=guildSt(),old=[0,1,4,10,20];let r=0;old.forEach((n,k)=>{if(g.pts>=n)r=k;});g.pts=Math.max(g.pts,EC.rank[r]);saveJobs();
      for(const c of crew){for(const k in c.xp||{})c.xp[k]=EC.skill[Math.min(5,Math.floor(c.xp[k]/72))];if(!c.hero)c.pay=Math.round(c.pay*.55);}crewSave();ecSettle();}}
  ecBtn();if(typeof buildPalette==='function'&&editMode!=='view')buildPalette();});
