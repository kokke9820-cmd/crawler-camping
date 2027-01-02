/* ==== 仕事とお金と腕前（設計の段階4。作者が選択 2026-12-20：働きのある物だけ有料・機材を買えば仕事が開く・借金は約1時間・仕事で使った腕前が伸びる） ====
   値段・報酬・費用の数字は、全部 js/price.js の表にある。旅のときだけ効く（自由に車両を作る画面と試験モードでは無料）。いちばん最後に読む。
   工房の買い物：変えている間は払わない。「走らせる」で出発するときに、前に払った姿と比べて、増えた物は値段どおり、減った物は半額で計算する。 */
const EC={job:PX.job,back:PX.deal.back,near:PX.near,skill:PX.skill,hull:PX.hull,room:PX.room,deck:PX.deck,bed:PX.bed,item:PX.item,gun:PX.gun,gear:PX.gear,gearT:PX.gearT,wall:PX.wall,arm:PX.varm,ram:PX.ram,cargo:PX.cargo,gunX:PX.gunX,
  full:Object.fromEntries(Object.entries(PX.goods).filter(([k,g])=>g.full!=null).map(([k,g])=>[k,g.full]))};
/* ---- 掘った金属の売値は街で大きく違う（作者の指示 2026-12-24。倍率は js/price.js）。ここは交易の画面に出す街の説明 ---- */
const EC_METAL=PXF.metal;
const EC_TOWN={
  '鉄塔市ヴァラ':'大きな工業炉の街。掘った金属を高く買う',
  'ハルシャ':'船を直す小さな炉の街。鉄と銅をやや高く買う',
  'ルーメ':'研究の街。めずらしい金属だけ高く買う',
  'ドレン交易所':'炉のない交易の街。金属はふつうの値段',
  '南の検問所':'炉のない街。金属は安い',
  'ガルナ':'炉のない山の街。金属は安い',
  'チャルカム':'農業と水の街。金属は安い',
  '塩湖のケル':'塩と水の村。金属は安い',
  'タリアリ':'炉のない見張りの村。金属は安い',
  'クラーゾ':'鉱山の町。金属は余っていて捨て値',
  'ルディナ':'荒野の穀倉。保存食と作物が安く、電子部品とインゴットを高く買う。炉がないので、鉱石は安い',
  'サッリ':'地下の水を守る壁の街。水を売り、食べ物と燃料を高く買う。よそ者をなかなか信用しない',
  'ドゥルガル':'周辺の警戒とギルドの安全管理を受け持つ街。部品・建材・燃料などの物資を高く買う',
  'ウリガリ':'地下の水で畑を耕す壁の街。作物がどこよりも安く、壁とくみ上げ機を直す建材と予備部品、燃料、干し肉を高く買う。炉がないので、鉱石は安い',
  'カンダラ':'崖に埋もれた古い工場を掘る街。発掘した合金素材・予備部品・建材が安く、食料と燃料、電子部品を高く買う',
  'ビダラ':'崖の奥の古い研究所を掘る街。発掘した電子部品とレアメタルが安く、水・食料・燃料と、合金素材・予備部品を高く買う'};
let ECO=null;
/* ---- 水と食料（作者の指示 2026-12-24「水は非常に貴重で、各都市には独自の水源がある。湖や塩湖の周囲は手に入りやすく、山際や広い平原では、いつでも水不足が起きやすい」） ----
   街ごと：[水源の名前, 水不足の起きやすさ（8日の区切りごと）, 1日に売ってくれる飲料水(×20L)]。値段の倍率は js/price.js。1人が1日に飲む量は game.js の DRINK_DAY */
const EC_WATER={
  'チャルカム':['大きな湖',.03,40],
  '塩湖のケル':['塩湖の水を真水にする工房',.06,30],
  'ドレン交易所':['荒れ谷の井戸',.15,15],
  'ルーメ':['地下の水脈',.15,15],
  '南の検問所':['低地の井戸',.25,12],
  'ハルシャ':['広い荒地の深い井戸',.35,10],
  '鉄塔市ヴァラ':['工場と分け合う地下水',.35,10],
  'タリアリ':['ふもとからくみ上げる水',.4,6],
  'ガルナ':['山はだのわずかな湧き水',.45,5],
  'クラーゾ':['坑道のにごった湧き水',.45,6],
  'ルディナ':['川から引いた水路',.06,30],
  'サッリ':['中央の塔が吸い上げる地下の水',.2,20],
  'ドゥルガル':['溝の外から引いた水',.25,12],
  'ウリガリ':['塔がくみ上げる地下の水',.15,20],
  'カンダラ':['谷底の水路',.15,18],
  'ビダラ':['岩からしみ出す水',.4,8]};
const DRY=PX.dry;
// いま水不足なら、終わるまでの日数（0＝足りている）。街ごとに区切りの日をずらす
const ecDry=city=>{const w=EC_WATER[city];if(!w)return 0;const n=PX.towns.indexOf(city),t=dayNow()+n*1.7,b=Math.floor(t/DRY.len);return rng((b*7369+n*3571+97)%2147483646+1)()<w[1]?(b+1)*DRY.len-t:0;};
priceAt=function(city,k){return PXF.at(city,k,ecDry(city)>0);};
// 今日その街で買える飲料水の残り(L)。水不足でも、乗っている人の5日分は売ってくれる
function ecWaterLeft(city){const w=EC_WATER[city];if(!w)return Infinity;const m=w[2]*20,max=ecDry(city)?Math.max(m*DRY.cut,drinkUse()*5):m,b=ECO&&ECO.wb&&ECO.wb[city];return Math.max(0,max-(b&&b[0]===Math.floor(dayNow())?b[1]:0));}
function ecBought(city,k,n){if(k!=='drink'||!ECO||BUILDMODE)return;const W=ECO.wb=ECO.wb||{},d=Math.floor(dayNow());W[city]=[d,(W[city]&&W[city][0]===d?W[city][1]:0)+n];ecSave();}
const ecL=v=>Math.round(v*10)/10+'L';
const ecWaterNote=city=>{const w=EC_WATER[city];if(!w)return'';const d=ecDry(city);return`水源：${w[0]}${d?`　<b style="color:#f08a6a">水不足（あと約${Math.ceil(d)}日）</b>`:w[1]<.1?'　<span style="color:#8fd0f0">水が豊か</span>':w[1]>=.3?'　<span style="color:#e0b080">水不足が起きやすい</span>':''}<br>飲料水：${ecL(INV.drink||0)}（1日に${ecL(drinkUse())}、あと約${Math.floor((INV.drink||0)/Math.max(.001,drinkUse()))}日）・食べ物：${foDays()>99?'足りている':'あと約'+Math.floor(foDays())+'日'}<br><button data-w="1" style="min-height:40px;margin-top:4px">💧 水の浄化</button> <button data-fd="1" style="min-height:40px;margin-top:4px">🍴 食事</button>`;};
/* ---- 水をくむ・浄化する（作者の指示 2026-12-24「くんだだけでは飲めず、浄化システムや浄水器を通す。廃井戸は汚染度が高く手間とリスク、湖も少し手間、塩湖の水はケルでしか加工できない。量の問題から質の問題に」） ----
   rate＝浄水器1台が1時間に作る飲料水(L)、filt＝ろ材1枚で作れる量(L)、fee＝街の浄化場の料金（その街の飲料水の買取の値段の何倍か）、sick＝何Lに1回、体調をくずすか */
const WSRC={water:{rate:12,filt:400,n:'そのまま浄水器に通せます'},lake:{rate:6,filt:150,n:'藻と泥が多く、浄化に2倍の時間がかかります'},
  dirty:{rate:4,filt:50,sick:40,n:'汚染がひどく、ろ材がすぐ傷みます。急ぐと体調をくずす危険があります'},salt:{n:'浄水器では飲めません。塩湖のケルの工房だけが飲料水にできます'}};
const FILTER=PX.cost.filter,HAUL={rate:.4,on:false,t:0,near:null,go:0},WKEYS=Object.keys(WSRC);
const wPur=()=>items.filter(o=>o.t==='purifier').length,wEco=()=>{ECO=ECO||{v:1};return ECO.wp=ECO.wp||{k:'',slow:1,f:1};};
const wKind=s=>s.res!=='water'?null:/塩湖/.test(s.name)?'salt':stIsPump(s)?'dirty':'water';
// いま居る所でくめる水：水場、または湖・塩湖のほとり
function wHere(){if(SITE.cur&&SITE.cur.res==='water')return wKind(SITE.cur);if(Math.abs(VEH.v||0)>.5)return null;
  if(!HAUL.t){HAUL.t=1;HAUL.near=null;for(let q=0;q<12&&!HAUL.near;q++){const a=q*Math.PI/6,r=L/2+18,x=VEH.x+Math.cos(a)*r,z=VEH.z+Math.sin(a)*r;HAUL.at=[x,z];if(chkWater(x,z))HAUL.near='lake';else if(kelWater(x,z))HAUL.near='salt';}}return HAUL.near;}
const wRoom=()=>Math.max(0,Math.min(capLeft('water'),waterExtra()-WKEYS.reduce((a,k)=>a+(INV[k]||0),0)));
{const t0=siteTick;siteTick=function(hours,dt){const b=INV.water||0;t0(hours,dt);HAUL.on=false;if(BUILDMODE)return;const s=SITE.cur&&SITE.cur.res==='water'?SITE.cur:null;
  if(s){const k=wKind(s),g=(INV.water||0)-b;if(k!=='water'&&g>0){INV.water=b;INV[k]=(INV[k]||0)+g;}} // ドリルでくんだ水も、水場の種類の水になる
  if(Math.abs(VEH.v||0)>.5){HAUL.t=0;if(!(SUJ&&SUJ.k==='water'))HAUL.go=0;return;}if(!HAUL.go)return;const k=wHere(),room=wRoom();if(!k||room<=.0005){HAUL.go=0;if(k){saveInv();toast('くんだ水の入れ物がいっぱいになりました');}return;}
  let a=Math.min(room,HAUL.rate*hours);if(s){const st=siteSt(s);a=Math.min(a,st.rem);st.rem-=a;if(st.rem<=0)HAUL.go=0;}if(a>0){INV[k]=(INV[k]||0)+a;HAUL.on=true;}};}
// 浄水器：選んだ水を、時間をかけて飲料水にする。走っている間も進む
function purify(h){const P=wEco(),k=P.k,w=WSRC[k],n=wPur();P.on=0;if(typeof POW!=='undefined'&&POW.off.water)return;if(!w||!w.rate||!n||P.f<=0||!((INV[k]||0)>0))return;const slow=k==='dirty'&&P.slow,room=capLeft('drink');if(room<=.05)return;
  const a=Math.min(w.rate*(slow?.5:1)*n*h,room,INV[k]*1000,P.f*w.filt);if(!(a>0))return;P.on=1;INV[k]-=a/1000;if(INV[k]<1e-6){delete INV[k];P.k='';toast(RES[k].name+'の浄化が終わりました');}
  INV.drink=(INV.drink||0)+a;P.f-=a/w.filt;if(P.f<=1e-6){P.f=0;toast('浄水器のろ材が使い切れました。街で新しいろ材に替えられます');}
  if(w.sick&&crew.length&&Math.random()<a/(w.sick*(slow?10:1))){const c=crew[(Math.random()*crew.length)|0];c.health=Math.max(5,c.health-20);toast(`${c.name}が、汚れの残った水で体調をくずしました`);}}
{const l0=lifeTick;lifeTick=function(h){if(!BUILDMODE&&h>0)purify(h);l0(h);};}
// 水の小窓
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'.payR button{min-width:46px!important;min-height:44px!important}'}));
const wBox=document.createElement('div');wBox.id='waterBox';wBox.className='modal';wBox.style.zIndex=60;document.body.appendChild(wBox);let wDown=0,wHtml='';
const wFee=(c,k)=>Math.round((sellPrice(c.name,'drink')||0)*PX.cost.purify[k]*10)/10;
let wPend=null; // 街で払う前の確認：{t:'filt'} か {t:'t',k 水の種類,n L}。「決める」まで、お金は動かない（作者の決定 2026-12-30）
const wMax=(c,k)=>{const f=wFee(c,k);return Math.max(0,Math.floor(Math.min(capLeft('drink'),(INV[k]||0)*1000,f?CR/f:1e9)*10)/10);};
// 量を増減して、合計を見て決める欄（水と干し肉で使う）。B＝ボタンを作る関数、p＝名札の頭
const payRow=(B,p,q,cr,up,dn)=>`<div class="payR" style="border:2px solid var(--ac);padding:8px 10px;margin-top:6px"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${q==null?'':B(p+':-','−',!dn)+`<b style="min-width:76px;text-align:center">${q}</b>`+B(p+':+','＋',!up)+B(p+':m','最大',!up)}<b style="flex:1;min-width:170px;color:#ffe08a">${ecCr(cr)} → 残り ${ecCr(Math.floor(CR-cr))}</b></div><div style="display:flex;gap:6px;margin-top:6px">${B(p+':no','やめる')+B(p+':ok','決める',CR<cr,1)}</div></div>`;
function wDraw(){const P=wEco(),n=wPur(),c=CITYUI.open?CITYUI.city:null,here=c?null:wHere(),B=(a,t,dis,on)=>`<button data-wa="${a}" class="${on?'on':''}" style="min-height:40px;padding:4px 12px" ${dis?'disabled':''}>${t}</button>`,room=capLeft('drink');
  let h=`<div class="box" style="line-height:1.6"><h2>💧 水</h2><div>飲料水 <b style="color:#bfe8ff">${ecL(INV.drink||0)}</b>／${ecL(drinkCap())}（1日に${ecL(drinkUse())}、あと約${Math.floor((INV.drink||0)/Math.max(.001,drinkUse()))}日）</div>
    <div>浄水器 <b>${n?n+'台':'なし'}</b>${n?`・ろ材 残り${Math.ceil(P.f*100)}%`:'<span style="color:var(--dim)">（工房の「水と食料」で付けられます。なければ街で浄化してもらいます）</span>'}</div>
    ${n&&c?wPend&&wPend.t==='filt'?'ろ材を新しくする'+payRow(B,'y',null,FILTER):B('filt',`ろ材を新しくする（${FILTER}Cr）`,P.f>.99||CR<FILTER):''}`;
  if(!c)h+=`<div style="margin-top:8px">${here?`ここでくめる水：<b>${RES[here].name}</b><br><span style="color:var(--dim);font-size:13px">${WSRC[here].n}</span><br>${B('draw',HAUL.go?'くむのを止める':'くむ',!HAUL.go&&(wRoom()<=.0005||Math.abs(VEH.v||0)>.5),HAUL.go)}`:'<span style="color:var(--dim)">湧き水・廃井戸・湖のほとりで止まると、水をくめます。</span>'}</div>`;
  const ks=WKEYS.filter(k=>(INV[k]||0)>=.0005);h+=`<div class="kg" style="margin-top:10px">くんだ水（空き${Math.round(wRoom()*1000)}L）</div>${ks.length?'':'<div style="color:var(--dim)">ありません</div>'}`;
  for(const k of ks){const w=WSRC[k],act=P.k===k;h+=`<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)"><b>${RES[k].name}</b> ${Math.round(INV[k]*1000).toLocaleString()}L${act?`　<span style="color:#8fe08a">${room<=.05?'飲料水が満タン':P.f<=0?'ろ材切れ':'浄化中'}</span>`:''}<br><span style="color:var(--dim);font-size:13px">${w.n}</span><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">`;
    if(w.rate&&n)h+=k==='dirty'?B('p:dirty:1','ていねいに浄化（倍の時間・ほぼ安全）',P.f<=0,act&&P.slow)+B('p:dirty:0','急いで浄化（危険）',P.f<=0,act&&!P.slow):B('p:'+k,'浄化する',P.f<=0,act);
    if(act)h+=B('stop','止める');
    if(c&&(k!=='salt'||c.name==='塩湖のケル')){const f=wFee(c,k),a=wMax(c,k),on=wPend&&wPend.k===k;if(on){wPend.n=Math.min(wPend.n,a);h+=`</div>${k==='salt'?'工房':'街'}で浄化する量（1Lにつき${f}Cr）`+payRow(B,'y',ecL(wPend.n),wPend.n*f,wPend.n<a-.05,wPend.n>10)+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">';}else h+=B('t:'+k,`${k==='salt'?'工房':'街'}で浄化 ${ecL(Math.max(0,a))}（${ecCr(Math.max(0,a)*f)}）`,a<.1);}
    h+=B('dump:'+k,'捨てる')+'</div></div>';}
  h+=`<div style="margin-top:12px">${B('x','閉じる')}</div></div>`;if(h!==wHtml){wHtml=h;wBox.innerHTML=h;}}
function openWater(){wHtml='';wPend=null;wDraw();wBox.style.display='flex';}
function wAct(a){const P=wEco(),c=CITYUI.open?CITYUI.city:null,[t,k,m]=a.split(':');
  if(t==='x'){wBox.style.display='none';if(CITYUI.open)renderCity();return;}
  if(t==='draw')HAUL.go=HAUL.go?0:1;if(t==='stop')P.k='';if(t==='p'){P.k=k;if(m!=null)P.slow=+m;}
  if(t==='dump'){if(P.k===k)P.k='';delete INV[k];toast(RES[k].name+'を捨てました');}
  if(t==='filt'&&c)wPend={t};if(t==='t'&&c)wPend={t,k,n:wMax(c,k)};else if(t!=='y'&&t!=='filt')wPend=null;
  if(t==='y'&&wPend&&k!=='ok'){if(k==='no')wPend=null;else wPend.n=k==='m'?1e9:k==='+'?wPend.n+10:Math.max(10,(Math.ceil(wPend.n/10-1e-6)-1)*10);}
  const G=t==='y'&&k==='ok'?wPend:null;if(G)wPend=null;if(G&&G.t==='filt'&&c&&CR>=FILTER){CR-=FILTER;P.f=1;}
  if(G&&G.t==='t'&&c&&(G.k!=='salt'||c.name==='塩湖のケル')){const k=G.k,f=wFee(c,k),n=Math.min(G.n,wMax(c,k));if(n>0){CR-=n*f;INV[k]-=n/1000;if(INV[k]<1e-6)delete INV[k];INV.drink=(INV.drink||0)+n;}}
  LIFE.waterDays=(INV.drink||0)/Math.max(.001,drinkUse());saveInv();saveCr();ecSave();wDraw();}
wBox.addEventListener('pointerdown',()=>{wDown=1;});addEventListener('pointerup',()=>setTimeout(()=>{wDown=0;},60));addEventListener('pointercancel',()=>{wDown=0;});
wBox.addEventListener('click',e=>{const b=e.target.closest('[data-wa]');if(b&&!b.disabled)wAct(b.dataset.wa);else if(e.target===wBox)wAct('x');});
setInterval(()=>{if(wBox.style.display==='flex'&&!wDown)wDraw();},500);
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-w]');if(b){e.preventDefault();e.stopPropagation();openWater();}},true);
/* 残りが少なくなったら知らせる（1回ずつ） */
{const l0=lifeTick;lifeTick=function(h){l0(h);if(BUILDMODE||TESTMODE||!DRIVE.on||h<=0)return;for(const[k,d,nm]of[['w',LIFE.waterDays,'飲料水'],['f',LIFE.foodDays,'食べ物']]){if(d>3)LIFE['al'+k]=0;const lv=d<=.01?2:d<2?1:0;if(lv>(LIFE['al'+k]||0)){LIFE['al'+k]=lv;let to='';
  if(k==='w'){const L=TOWNS().map(c=>[c.name,Math.max(0,Math.hypot(c.x-VEH.x,c.z-VEH.z)-c.r)]).concat(MAP.sites.filter(s=>wPur()&&s.res==='water'&&wKind(s)!=='salt'&&SITEST[s.id]&&SITEST[s.id].f).map(s=>[s.name,Math.hypot(s.x-VEH.x,s.z-VEH.z)])).sort((a,b)=>a[1]-b[1])[0];to=`いちばん近い補給先：${L[0]}（約${(L[1]/1000).toFixed(1)}km）`;}else to='街の「交易」で買えます';
  toast(lv===2?`${nm}がなくなりました。乗組員の体調が下がります。${to}`:`${nm}が残り約${Math.max(1,Math.ceil(d))}日分です。${to}`);}}};}
// 買うときの元の値段：安く買いたたく街でも、売ってくれる値段はふつうの6割まで（鉱山で買って炉へ運ぶだけで大もうけにならないように）
const ecBuyBase=(city,k)=>{const p=priceAt(city,k);if(RES[k].ing||k==='oil'&&PXF.refKind(city))return null;/* 精製所のある街は、原油を自分で使うので売らない。 インゴットは街では売っていない（買って素材払いに回すだけで得になるのを防ぐ） */return p!=null&&(k==='coal'||EC_METAL.includes(k))?Math.max(p,PRICE[k]*PX.deal.floor):p;};
// 売値の印：ふつうの値段と比べて
const ecMark=(city,k)=>{const p=priceAt(city,k);if(p==null||!(EC_METAL.includes(k)||k==='water'||RES[k].food))return'';const m=p/PRICE[k],t=m>=1.5?['高値','#8fe08a']:m<=.3?['捨て値','#f08a6a']:m<=.75?['安値','#e0b080']:null;return t?`<br><small style="font-size:12px;color:${t[1]};white-space:nowrap">${t[0]}</small>`:'';};
// 資源の場所に居るとき：高く売れる街2つと、いちばん安い街
const ecWhere=k=>{const L=TOWNS().map(c=>[c.name,priceAt(c.name,k)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);return`高く売れる街：${L.slice(0,2).map(x=>x[0]+' '+x[1]).join('・')}Cr／安い街：${L[L.length-1].join(' ')}Cr`;};
{const h0=siteHud;siteHud=function(){let h=h0();const s=SITE.cur,k=BUILDMODE?null:wHere();if(h&&s){if(EC_METAL.includes(s.res)||k==='water')h=h.replace(/売値の目安 [\d.]+Cr\/[^<]+/,ecWhere(s.res));else if(k)h=h.replace(/売値の目安 [\d.]+Cr\/[^<]+/,WSRC[k].n).replace('（'+RES.water.name,'（'+RES[k].name);}
  if(k)h+=`<br><button data-w="1" style="pointer-events:auto;min-height:40px;padding:4px 12px;margin-top:4px">💧 ${HAUL.on?RES[k].name+'をくんでいます':RES[k].name+'をくむ・浄化する'}</button>`;return h;};}
const ecOn=()=>!BUILDMODE&&!TESTMODE;
const ecSave=()=>{if(BUILDMODE||!ECO)return;try{localStorage.setItem('crawlerEco',JSON.stringify(ECO));}catch(e){}};
const ecCr=n=>Math.round(n).toLocaleString()+'Cr';

/* ---- 機材の値段 ---- */
// 1つの物の値段。n＝重ねた数。0なら無料（見た目の物・暮らしの家具）
function ecItem(t,sz,n){const d=ITEMS[t];if(!d)return 0;const z=sz||1;n=n||1;
  if(d.cargo){const c=d.cargo,m=c.mul;if(c.kind==='liquid')return d.bc?Math.round(EC.cargo.big*m/(CAPX.tankL*20)/100)*100*n:(d.w>=3?EC.cargo.tankW:EC.cargo.tank)*n;
    if(c.kind==='bulk')return d.bc?Math.round(PX.cargo.hop*m/PX.mineX.hop/100)*100*n:(PX.ore[t]||PX.ore.orebin).p*n;if(c.kind==='rad')return EC.cargo.rad*n;
    const h=c.h/.96;if(t==='container'||t==='container2'||t==='cargo3'||c.look)return d.bc?Math.round(EC.cargo.box*m/20*h/100)*100*n:Math.round(EC.cargo.small*(m||d.w/2)*h/10)*10*n;
    return Math.round(EC.cargo.deck*d.w*d.d*h/10)*10*n;}
  if(EC.item[t]!=null)return Math.round(EC.item[t]*(d.tab==='クレーン'?z*z:d.tab==='採掘'?PX.mineX.p[z-1]||1:1)/10)*10;
  if(d.use&&d.use.kind==='sleep')return EC.bed*d.use.slots.length;
  const w=typeof WSTAT!=='undefined'&&WSTAT[t];if(w)return(t==='rws'?EC.gunX.rws:w.k==='he'&&(w.d0||w.d)>=100?EC.gunX.he100:w.k==='he'&&(w.d0||w.d)>=70?EC.gunX.he70:EC.gun[w.k]||3000)*z*z;
  return 0;}
// 車両の働きのある物を数える。o＝保存の形（snapshot）、gear＝[足回りの種類,支えられる重さ]。{名札:[数,1つの値段,名前]}
const ecSzN=(z,g)=>z>1||g?'（'+['','小','中','大'][z]+(g?'×'+g:'')+'）':'';
function ecCount(o,gear){const R={},add=(k,n,p,nm)=>{if(!n||!p)return;const e=R[k]||(R[k]=[0,p,nm]);e[0]+=n;};const C=o.CFG||{};
  const hm=o.HM&&o.HM.length===o.L*o.W?o.HM:null;add('hull',hm?hm.reduce((a,v)=>a+(v?1:0),0):o.L*o.W,EC.hull,'車台のマス');
  let r=0,d=0;(o.LV||[]).forEach(a=>{for(const v of a){if(v===1)r++;else if(v===2)d++;}});add('room',r,EC.room,'部屋のマス');add('deck',d,EC.deck,'デッキ・バルコニーのマス');
  for(const it of o.items||[]){const D=ITEMS[it.t];if(!D)continue;const z=it.sz||1,g=WSTAT[it.t]&&it.sc,p=ecItem(it.t,g?wefI(it):z);if(p)add('i:'+it.t+':'+z+(g?'×'+g:''),D.cargo?cargoN(it):1,g?Math.round(p/10)*10:p,D.name+ecSzN(z,g));}
  for(const e of C.engines||[]){const D=ENGINES[e.t];if(D)add('e:'+e.t,1,D.price,D.name);}
  for(const s of C.bs||[])if(typeof isWpnS==='function'&&isWpnS(s)){const t=EDGET[s.e].w,z=s.sz||1,g=WSTAT[t]&&s.sc;add('i:'+t+':'+z+(g?'×'+g:''),1,g?Math.round(ecItem(t,wefS(s))/10)*10:ecItem(t,z),ITEMS[t].name+ecSzN(z,g));}R._ef=[0,0,''];
  for(const s of C.bs||[]){const m=/^tAtt_rm_(\w+)$/.exec(s&&s.e||''),k=m&&m[1];if(k&&EC.ram[k]){const z=s.sc||1;const w=rmWf(s);add('r:'+k+':'+z+(w!==1?':'+w:''),1,Math.round(EC.ram[k]*Math.max(.1,z*z)*w/100)*100,RMK[k].n+(z!==1?'（'+z+'倍）':'')+(w!==1?'（幅広）':''));}}
  for(const B of bgGuns(C.bk)){const [nm,t]=BGWN[B.s];add('i:'+t+':bg',1,ecItem(t,1),nm);}/* ブロックの銃の倍率は、値段には入れない */for(const [t,nm] of cwBuy(o))add('i:'+t+':cf',1,t==='sponson'?EC.wall.sponson:ecItem(t,1),nm);R._bg=R._ar=R._cf=[0,0,''];// バギーの部品に付いた武器（js/buggy-gun.js）
  for(const p of C.arms&&C.arms.P||[])if(EC.arm[p.k])add('a:'+p.k,1,EC.arm[p.k],'腕の武装');
  (o.A||[]).forEach(m=>m.forEach(([,v])=>{const p=v&&EC.wall[v.st];if(p){const z=v.sz||1;add('w:'+v.st+':'+z,1,p*z*z,'側面の砲');}}));
  /* 見た目の段階（上等・特注）：1マスごと。部品と一緒に「買う」で払う（作者の決定 2026-12-30） */
  let q2=0,q3=0,qa=0;for(const it of o.items||[]){const D=ITEMS[it.t];if(D&&D.tiers&&it.tier>1){q2+=D.w*D.d;if(it.tier>2)q3+=D.w*D.d;}}
  (o.S||[]).forEach(m=>m.forEach(([,v])=>{for(const b of v&&v.wa||[])for(const id of b||[]){const e=/^(.+)_2$/.exec(id);if(e&&WARM[e[1]]&&WARM[e[1]].tiers)qa++;}}));for(const s of C.bs||[])if(s&&/^wArm_x_(flag|sign|laundry|plant)_2$/.test(s.e))qa++;
  add('q:2',q2,TIERPRICE[2],'見た目を上等に（マス）');add('q:3',q3,TIERPRICE[3],'見た目を特注に（マス）');add('q:a',qa,100,'付属品の見た目を上等に');R._q=[0,0,''];
  if(gear){const p=Math.round((EC.gear[gear[0]]||1500)+Math.max(0,gear[1]-350)*EC.gearT);R['g:'+gear[0]]=[1,Math.round(p/100)*100,'足回り'];}
  return R;}
const ecGear=()=>{const g=STATS.gear||mvGear();return[wlOn()?'leg':mvKind(),g.cap];};
const ecNow=()=>ecCount({items,L,W,LV,HM:HMASK,A:ARM.map(m=>[...m]),S:SKIN.map(m=>[...m]),CFG},ecGear());
const ecTotal=R=>Object.values(R).reduce((a,e)=>a+e[0]*e[1],0);
// 前に払った姿との差：[{名前,数（減った物はマイナス）,お金（払うのがプラス）}]
function ecDiff(now){const b=ECO&&ECO.base||{},G=ECO&&ECO.guild&&JOBST.loan>0?ECO.guild:{},L=[];now=now||ecNow();if(ECO&&ECO.base&&!b._q){b._q=[0,0,''];for(const k in now)if(k.startsWith('q:')&&!b[k])b[k]=now[k];}/* 前にその場で払った見た目の分は、もう一度取らない *//* 武器の細かい倍率を値段に入れた 2026-12-31：前から載せていた物は、1度だけ名札を付け替える（代金も下取りも無し） */if(ECO&&ECO.base&&!b._ef){b._ef=[0,0,''];const g=ECO.guild||{};for(const k in now){const q=k.indexOf('×');if(q<0||!k.startsWith('i:')||b[k])continue;const u=k.slice(0,q),n=Math.min(now[k][0],b[u]?b[u][0]:0);if(!n)continue;b[k]=[n,now[k][1],now[k][2]];b[u][0]-=n;if(!b[u][0])delete b[u];const m=Math.min(n,g[u]||0);if(m){g[k]=(g[k]||0)+m;g[u]-=m;}}}if(ECO&&ECO.base&&!b._bg){b._bg=[0,0,''];for(const k in now)if(k.endsWith(':bg')&&!b[k])b[k]=now[k];}if(ECO&&ECO.base&&!b._cf){b._cf=[0,0,''];for(const k in now)if(k.endsWith(':cf')&&!b[k])b[k]=now[k];}/* 正面の砲が飾りだった間に付けた物の代金は取らない */if(ECO&&ECO.base&&!b._ar){b._ar=[0,0,''];for(const k in now)if(k.startsWith('a:')&&!b[k])b[k]=now[k];}/* 腕の武装が無料になっていた間（2026-12-26〜29）に載せた物の代金も取らない。武器になる前から載せていた物の代金は取らない */ // G＝借金を返すまではギルドの物（下取りに出せない）
  for(const k of new Set([...Object.keys(b),...Object.keys(now)])){const p=b[k]||[0,0,''],q=now[k]||[0,0,''],nm=q[2]||p[2];
    if(k.startsWith('g:')){if(p[0]&&q[0]){const d=q[1]-p[1];if(d)L.push({nm:nm+(d>0?'（強くする）':'（小さくする）'),n:d>0?1:-1,c:d>0?d:G[k]?0:d/2,k});}else L.push({nm:nm+'（'+({track:'履帯',tire:'大型タイヤ',two:'二輪',three:'トライク',tri:'三角の履帯'}[k.slice(2)]||'脚')+'）',n:q[0]?1:-1,c:q[0]?q[1]:G[k]?0:-p[1]/2,k});continue;}
    const n=q[0]-p[0];if(Math.abs(n)<1e-6)continue;const own=n<0&&G[k]?Math.min(-n,Math.max(0,p[0]-G[k])):-n;L.push({nm,n,c:n>0?n*q[1]:-own*p[1]/2,k});}
  /* 小型核融合炉は店で買えない（作者の決定 2026-12-30「小型核融合エンジンは遺跡からしか出てこない、一番性能の高いエンジンにします」）。積んでいる炉（js/ruin-reac.js）を使い、足りない分（no）があると出発できない */
  for(const r in REACI){const e=L.find(x=>x.k==='e:'+REACI[r]);if(e&&e.n>0){const f=Math.min(e.n,Math.floor(INV[r]||0));e.c=0;e.f=f;e.fr=r;e.no=e.n-f;if(f)e.nm+='（積んでいる炉を使う）';}else if(e)e.nm+='（手放すと、店では買い戻せません）';}
  for(const x of L){const g=x.c>0&&ecGld(x.k),o=g?guildOff(g):0;if(o){x.c*=1-o;x.nm+=`（${guildN(g)} ${Math.round(o*100)}%引き）`;}}
  return L.sort((x,y)=>y.c-x.c);}
/* ギルドのランクで安くなる物（作者の指示 2027-01-02「それぞれのギルドで信用を上げると関連する品やサービスの割引など得がある」）。k＝会計の名札。どのギルドにも当たらない物は null（値引きなし） */
const EC_GL={scout:['radar','radarcon','commroom','commseat','weather','cctv','periscope','mast','shipmast','bridgetower','lookout'],fix:['repair','mechbench','workshop','garage','enginemon','toolchest','welder','compressor','partsshelf','generator'],mine:['drill','smelter','smelter2','hopper','orelab','mineseat'],guard:['gunner','sponson'],pass:['medbay'],del:['craneseat']};
const ecGld=k=>{const [a,t]=String(k).split(':'),D=ITEMS[t];if(a==='st')return'del';if(a==='g'||a==='e')return'fix';if(a==='a'||a==='r'||a==='w')return'guard';if(a!=='i')return null;for(const g in EC_GL)if(EC_GL[g].includes(t))return g;if(!D)return null;if(WSTAT[t])return'guard';if(D.tab==='採掘')return'mine';if(D.tab==='クレーン')return'del';if(D.cargo)return D.cargo.kind==='rad'?'guard':D.cargo.kind==='bulk'?'mine':'del';return D.use&&D.use.kind==='sleep'?'pass':null;},ecOffP=(k,v)=>{const g=ecGld(k);return g?Math.round(v*(1-guildOff(g))):v;};
// 旅で、あと何基の核融合炉を載せられるか（r＝荷の名札）
const ecReacLeft=r=>{const b=ECO&&ECO.base,t=REACI[r];return(b?(b['e:'+t]||[0])[0]:99)+Math.floor(INV[r]||0)-(CFG.engines||[]).filter(e=>e.t===t).length;},ecReacOf=t=>Object.keys(REACI).find(r=>REACI[r]===t);
{const e0=engEdit;engEdit=function(P,p){if(ecReacOf(P.eng)&&ecOn()&&ecReacLeft(ecReacOf(P.eng))<1){const o=engAt(p.b[0],p.b[1]);if(!o||o.t!==P.eng){toast(ENGINES[P.eng].name+'は店で売っていません。遺跡で見つけた炉を積んでくると、載せられます');return false;}}return e0.apply(this,arguments);};}
const ecSum=L=>Math.round(L.reduce((a,x)=>a+x.c,0));
/* ---- 素材払い（作者の指示 2026-12-24「素材として車両制作などに使えるものとしても扱えるように」） ----
   買う物の代金の半分まで、積んでいるインゴットで払える。値打ちは元の値段の1.2倍（PX.smelt.mat）＝売るより少し得。使い道は金属で分ける：
   鉄＝車体・入れ物・クレーン・採掘の装置、銅＝エンジンと設備、合金＝武装と足回り、銀とレアメタル＝電子機器 */
const EC_ELEC=['radar','radarcon','commroom','commseat','tradeterm','weather','cctv','gunner','periscope','mast','shipmast','bridgetower','orelab','battery','lookout','mineseat','craneseat','enginemon'];
const ecMatOf=k=>{const [a,t]=k.split(':'),D=ITEMS[t];if(a==='g'||a==='a'||a==='r'||t==='sponson')return'alloy';if(a==='e')return'copper';if(a!=='i'||!D)return'iron';if(EC_ELEC.includes(t))return'elec';if(typeof WSTAT!=='undefined'&&WSTAT[t])return'alloy';return D.cargo||D.tab==='クレーン'||D.tab==='採掘'||D.use&&D.use.kind==='sleep'?'iron':'copper';};
// 使えるインゴット：[{k 名札, t 量, c 引けるお金}]。s＝下取りを引いたあとの代金（素材でお金は戻らない）
function ecMats(L,s){const need={},R=[];let rem=Math.max(0,s);for(const x of L)if(x.c>0){const g=ecMatOf(x.k);need[g]=(need[g]||0)+x.c*PX.smelt.max;}
  for(const g in need)for(const m of g==='elec'?['silver','rare']:[g]){const k=PXF.ing(m),v=PRICE[k]*PX.smelt.mat,c=Math.min((INV[k]||0)*v,need[g],rem);if(c<1)continue;need[g]-=c;rem-=c;R.push({k,t:c/v,c});}return R;}
const ecMatSum=R=>R.reduce((a,x)=>a+x.c,0);
// 今の姿を「払った姿」にする
function ecSettle(){if(BUILDMODE)return;ECO=ECO||{v:1};ECO.base=ecNow();if(NEWGAME&&!ECO.guild){ECO.guild={};for(const k in ECO.base)ECO.guild[k]=ECO.base[k][0];}
  ecSave();try{localStorage.setItem('crawlerEcoVeh',snapshot());}catch(e){try{localStorage.removeItem('crawlerEcoVeh');}catch(_){}}ecBtn();}

/* ---- 会計の画面 ---- */
const ecBox=document.createElement('div');ecBox.id='ecBill';ecBox.className='modal';document.body.appendChild(ecBox);
let ecGo=null;
function ecBill(go){ecGo=go||null;const L=ecDiff(),s=ecSum(L),no=L.reduce((a,x)=>a+(x.no||0),0),buy=L.filter(x=>x.c>0||x.f||x.no),sell=L.filter(x=>x.c<0),lost=L.filter(x=>!x.c&&!x.f&&!x.no),mats=ecMats(L,s),mOn=mats.length&&ECO&&ECO.mat,s1=mOn?Math.max(0,Math.round(s-ecMatSum(mats))):s,ok=CR>=s1&&!no;let old=false;try{old=!!localStorage.getItem('crawlerEcoVeh');}catch(e){}
  const row=x=>`<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07)"><span style="flex:1">${x.nm}</span><span style="color:var(--dim)">${Math.abs(Math.round(x.n*10)/10)}</span><b style="min-width:92px;text-align:right">${x.c<0?'＋':''}${ecCr(Math.abs(x.c))}</b></div>`;
  ecBox.innerHTML=`<div class="box" style="line-height:1.6"><h2>🧾 工房の会計</h2>${!L.length?'<div>払う物はありません。</div>':''}
    ${buy.length?'<div class="kg">買う物</div>'+buy.map(row).join(''):''}${sell.length?'<div class="kg">下取りに出す物（半額で戻る）</div>'+sell.map(row).join(''):''}${lost.length?'<div class="kg">外した物（お金は戻りません）</div>'+lost.map(row).join('')+'<div style="color:var(--dim);font-size:13px">ギルドの車両に初めから付いていた物は、借金を返し終えるまで下取りに出せません。</div>':''}
    ${mats.length?`<button data-mat="1" aria-pressed="${!!mOn}" style="display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin-top:10px;padding:6px 10px;text-align:left;border-radius:0;border:2px solid ${mOn?'#f0b04a':'var(--bd)'}"><svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true"><path d="M2 21L7 6H23L28 21Z" fill="${mOn?'#f0b04a':'none'}" stroke="#f0b04a" stroke-width="2.500"/></svg><span style="flex:1">インゴットを使う<br><small>${mats.map(x=>`${RES[x.k].name} ${x.t<1?Math.max(1,Math.round(x.t*1000))+'kg':Math.round(x.t*100)/100+'t'}`).join('・')}</small></span><b>${mOn?'−':''}${ecCr(ecMatSum(mats))}</b></button>`:''}
    ${L.length?`<div style="display:flex;gap:8px;margin-top:10px;font-size:16px"><span style="flex:1">${s>=0?'払うお金':'受け取るお金'}</span><b style="color:${ok?'#ffe08a':'#f08a6a'}">${ecCr(Math.abs(s1))}</b></div>`:''}
    <div style="display:flex;gap:8px"><span style="flex:1">所持金</span><b>${ecCr(Math.floor(CR))}</b></div>
    ${no?`<div style="color:#f08a6a;margin-top:4px">核融合炉があと${no}基足りません。店では売っておらず、遺跡で見つけた炉だけを載せられます。ほかのエンジンに替えるか、前の姿に戻してください。</div>`:''}
    ${CR>=s1?'':`<div style="color:#f08a6a;margin-top:4px">あと${ecCr(s1-Math.floor(CR))}足りません。買う物を減らすか、前の姿に戻してください。</div>`}
    ${!go?`<div style="color:var(--dim);font-size:13px;margin-top:6px">${L.length?'「買う」を押すまで、お金は動きません。いらない物は、撤去するか「戻す」で取り消せます。':'部品を付け外しすると、ここに出ます。'}色と形だけの物、装甲は無料です。</div>`:''}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${go||L.length?`<button data-ec="pay" class="on" style="flex:1;min-height:42px" ${ok?'':'disabled'}>${go?s1>0?'買って出発する':'出発する':s1>0?'買う':s1<0?'下取りに出す':'決める'}</button>`:''}<button data-ec="back" style="flex:1;min-height:42px">${go?'工房に戻る':'閉じる'}</button>${L.length&&old?'<button data-ec="undo" style="flex:1;min-height:42px">全部やめて前の姿に戻す</button>':''}</div></div>`;
  ecBox.style.display='flex';
  const mb=ecBox.querySelector('[data-mat]');if(mb)mb.onclick=()=>{const y=ecBox.firstChild.scrollTop;ECO.mat=!ECO.mat;ecSave();ecBill(ecGo);ecBox.firstChild.scrollTop=y;};
  ecBox.querySelectorAll('[data-ec]').forEach(b=>b.onclick=()=>{const k=b.dataset.ec;
    if(k==='undo'){let o=null;try{o=JSON.parse(localStorage.getItem('crawlerEcoVeh'));}catch(e){}if(!o)return;pushHist();restore(o);selSet.clear();changed(true);ecBox.style.display='none';toast('前に払った姿に戻しました（「戻す」で取り消せます）');return;}
    ecBox.style.display='none';if(k!=='pay')return;const D=ecDiff(),s0=ecSum(D),M=ECO&&ECO.mat?ecMats(D,s0):[],s2=M.length?Math.max(0,Math.round(s0-ecMatSum(M))):s0;if(CR<s2||D.some(x=>x.no))return;CR-=s2;for(const e of D)if(e.f){INV[e.fr]-=e.f;if(INV[e.fr]<.5)delete INV[e.fr];saveInv();}for(const x of M){INV[x.k]-=x.t;if(INV[x.k]<.001)delete INV[x.k];}if(M.length)saveInv();saveCr();ecSettle();if(s2)toast(s2>0?`工房に${ecCr(s2)}払いました`:`下取りで${ecCr(-s2)}受け取りました`);const f=ecGo;ecGo=null;if(f)f();});}
ecBox.addEventListener('pointerdown',e=>{if(e.target===ecBox)ecBox.style.display='none';});
{const s0=startDrive;startDrive=function(){if(DRIVE.on||BUILDMODE||TC.P)return s0();if(TESTMODE||!ECO||!ECO.base){ecSettle();return s0();}
  if(ecDiff().length){ecBill(()=>s0());return;}return s0();};}
// 上のバーの「🧾 買う」：工房で変えている間、まだ払っていない合計を出す。押すと一覧と「買う」（作者の決定 2026-12-30。出発のときにも同じ一覧が出る）
const ecB=document.createElement('button');ecB.id='bBill';ecB.title='買う物を見て、決める';ecB.style.cssText='display:none;white-space:nowrap';document.getElementById('bDrive').after(ecB);ecB.onclick=()=>ecBill(null);
function ecBtn(){const on=ecOn()&&ECO&&ECO.base&&!DRIVE.on;let t='';if(on){const L=ecDiff(),s=ecSum(L);if(L.length||editMode!=='view')t=L.length?`🧾 ${s<0?'下取り ＋':'買う '}${ecCr(Math.abs(s))}`:'🧾 買う物なし';ecB.style.color=s>CR?'#f08a6a':'';}ecB.style.display=t?'':'none';if(t&&ecB.textContent!==t)ecB.textContent=t;}
{const c0=changed;changed=function(){const r=c0.apply(this,arguments);ecBtn();return r;};}
{const e0=setEditMode;setEditMode=function(){const r=e0.apply(this,arguments);ecBtn();return r;};}
{const s0=stopDrive;stopDrive=function(){const r=s0.apply(this,arguments);ecBtn();return r;};}
// 部品のボタンに値段を出す
const ecTool=t=>{if(typeof kzLent==='function'&&kzLent(t))return'借り物';if(t==='paintRoom')return ecCr(EC.room)+'/マス';if(t==='hullAdd')return ecCr(EC.hull)+'/マス';const v=ITEMS[t]?ecOffP('i:'+t,ecItem(t,ITEMS[t].wsz?WEAPSZ:1)):ecOffP('r:',EC.ram[rmK({e:t})]||0);return v?ecCr(v):'';};
{const b0=buildPalette;buildPalette=function(){const r=b0.apply(this,arguments);if(ecOn())document.querySelectorAll('#items button[data-tool]').forEach(b=>{const t=b.dataset.tool,rc=t.startsWith('eng_')&&ecReacOf(t.slice(4));if(t==='eng_reactor'&&!INV.reac&&!(CFG.engines||[]).some(e=>e.t==='reactor')){b.style.display='none';return;}/* 大きい方は、前の旅で積んだ人だけに出す */const v=rc?(INV[rc]?'積んでいる炉':'遺跡でだけ見つかる'):t.startsWith('eng_')&&ENGINES[t.slice(4)]?ecCr(ecOffP('e:',ENGINES[t.slice(4)].price)):ecTool(t);if(!v||b.querySelector('.ecp'))return;const s=document.createElement('small');s.className='ecp';s.style.color='#ffe08a';s.textContent=v;b.appendChild(s);});return r;};}
bpCost=function(data){try{const o=JSON.parse(data),C=o.CFG||{},k=C.legs&&C.legs.on?'leg':C.tires&&C.tires.on?'tire':'track';return Math.round(ecTotal(ecCount(o,[k,(o.L||8)*(o.W||4)*10]))/10)*10;}catch(e){return 0;}};

/* ---- 掲示板の仕事 ---- */
/* 街ごとの荷物：穀倉のルディナからは、食べ物を運ぶ仕事が多く出る（作者の決定 2026-12-26「荒野の穀倉」） */
const CARGOC={'ルディナ':{big:['小麦','乾燥豆','種もみ','飼い葉'],small:['小麦粉','干し野菜','漬物のつぼ','薬草'],liquid:['植物油','酢','浄水']},
  'サッリ':{big:['水の樽','石のかめ'],small:['水の小びん','ろ過の砂','封をした手紙'],liquid:['地下の水','飲み水','飲み水']},
  'ドゥルガル':{big:['交換用の装甲板','警備の機材','詰め所の建材'],small:['弾薬の箱','修理の部品','薬の箱'],liquid:['燃料','潤滑油','飲み水']},
  /* ウリガリからは、作物を運ぶ仕事が中心（作者の決定 2026-12-29。討伐は出さない＝js/dango.js の dgMzNew） */
  'ウリガリ':{big:['褐色の麦','豆の袋','芋の箱','飼い葉'],small:['もぎたての野菜','ひき割り麦','種もみ','干し豆'],liquid:['植物油','地下の水','豆の煮汁']},
  /* 谷の2つの街は、発掘した物を運ぶ（作者の設定 2026-12-29「それぞれの都市で発掘されるものが違う」） */
  'カンダラ':{big:['掘り出した歯車','古い鋼の柱','組み立て前の脚'],small:['軸受けの箱','古いボルト','直した工具'],liquid:['機械油','洗い油','潤滑油']},
  'ビダラ':{big:['封をした古い計器','掘り出した記録装置'],small:['基板の箱','研究の写し','調べる前の遺物'],liquid:['冷却液','保存液']}};
/* サッリへ届ける荷物は、食べ物と燃料（作者の指示 2026-12-27「食品や燃料を配達する依頼が多く」）。CARGOT＝届け先ごとの荷物、JOBP＝仕事の種類の割合［運送・人・納品（それぞれ、ここまで）・大きな荷物・小口の荷物（ここまで。残りは液体）］ */
const CARGOT={'サッリ':{big:['保存食の箱','小麦','乾燥豆'],small:['保存食','干し肉','干し野菜'],liquid:['燃料','燃料','重油']},
  /* ドゥルガルへも、警備に使う物資の運送が出る（作者の指示 2026-12-28「依頼は物資が主」） */
  'ドゥルガル':{big:['装甲板','建材','保存食の箱'],small:['弾薬の箱','修理の部品','保存食'],liquid:['燃料','燃料','飲み水']}};
const JOBP={'ルディナ':[.56,.68,.83,.36,.78],'サッリ':[.2,.25,.95,.25,.5],'ドゥルガル':[.45,.47,.97,.45,.85],'ウリガリ':[.72,.77,.96,.55,.9],'カンダラ':[.46,.56,.86,.5,.88],'ビダラ':[.42,.56,.86,.28,.84]};
const SUPPLYC={'ルディナ':['elec','elec','iron','copper','coal','spare','mat'],'サッリ':['veg','jerky','dish','meat','heavy','heavy','coal','coal']/* 燃料と保存食は頼まない：頼んでいる物は街で買えなくなり、水から遠いこの街で動けなくなるため。燃料と保存食は、ほかの街からの運送で届ける */,'ドゥルガル':['spare','spare','mat','mat','iron','alloy','jerky','veg','coal']/* 燃料は同じ理由で頼まない */,'ウリガリ':['mat','mat','spare','spare','jerky','coal']/* 燃料は同じ理由で頼まない */,'カンダラ':['veg','jerky','dish','coal','elec'],'ビダラ':['veg','jerky','dish','coal','spare','mat','alloy']/* 水も同じ理由で頼まない（水不足のときは別） */}; // 納品も、農具と機械に使う物を頼む
CARGON.rad=['封をした燃料棒','古い炉の部品','遮蔽した標本'];
const ecHold=k=>{const r=RES[k],S=STATS.cargo;return r.food?foodCap():r.liquid?S.liquid+waterExtra():r.parts?S.small*CAPX.small:r.rad?S.radCap:oreCap();};
offers=function(city){const day=Math.floor(dayNow()),R=rng((city.name.length*7907+day*104729+city.x|0)%2147483646+1),rp=repOf(city.name),mulG=k=>(1+rp/200)*guildMul(k),rkD=guildRank('del'),J=EC.job,out=[],JP=JOBP[city.name]||[.46,.64,.83,.36,.78];
  const D=c=>Math.hypot(c.x-city.x,c.z-city.z);const toL={},toA=rk=>{if(toL[rk])return toL[rk];let to_=TOWNS().filter(c=>c!==city&&(rk>=2||c.name!=='ガルナ')&&!(city.name==='ウリガリ'&&c.name==='ルディナ')/* 穀倉へ作物は運ばない */).sort((a,b)=>D(a)-D(b));if(rk<1)to_=to_.filter((c,q)=>q<2||D(c)<EC.near);return toL[rk]=to_;};
  const n=5+(rp>=20?1:0)+(rp>=50?1:0),pay=(k,km,a,urg,g)=>Math.round((J[k][0]+km*J[k][1]*a)*mulG(g)*(urg?J.urg:1)/10)*10;
  for(let q=0;q<n;q++){const key=city.name+':'+day+':'+q,r=q?R():(R(),0),gk=r<JP[0]||!q||r<JP[1]&&rp<J.man?'del':r<JP[1]?'pass':r<JP[2]?'mine':'scout',rk=guildRank(gk),to_=toA(rk),to=to_[(R()*to_.length)|0],km=D(to)/1000,sr=R(),ar=R(),ur=R()<.3&&q>0,wr=R();let o=null;
    const days=ur?Math.ceil(km*J.day*1.05)+1:0;
    if(gk==='del'/* 人の移送は「信頼」から（作者の指示 2027-01-02）。足りない間は運送に替える */){const size=!q?'small':(rk>=2||guildRank('guard')>=1)/* 危険物は警護ギルドの仕事。配送で特級になっても、初めの1件を受けられる */&&sr>.88&&to.name!=='南の検問所'/* 放射性物質を通さない街 */?'rad':sr<JP[3]?'big':sr<JP[4]?'small':'liquid';
      const a=size==='big'?1+((ar*(rk>=1?3:2))|0):size==='small'?1+((ar*(q?4:3))|0)/2:size==='rad'?[.3,.6,1][(ar*3)|0]:(5+((ar*12)|0))/10;
      o={type:'deliver',size,amt:a,to:to.name,what:(N=>N[(wr*N.length)|0])((CARGOT[to.name]||CARGOC[city.name]||CARGON)[size]||CARGON[size]),urg:ur,days,reward:pay(size,km,a,ur,size==='rad'?'guard':'del')};}
    else if(gk==='pass'){const a=1+((ar*3)|0);o={type:'pass',amt:a,to:to.name,who:['行商人','巡礼者','技師','家族連れ','記者','学生'][(wr*6)|0],urg:ur,days,reward:pay('pass',km,a,ur,'pass')};}
    else if(gk==='mine'){const dry=ecDry(city.name),want=dry&&sr<.45?['water']:Object.entries(CITYMUL[city.name]||{}).filter(([k,v])=>v&&v>1&&RES[k]&&k!=='sake'/* 酒の納品は js/town-bar.js が、少ない量で頼む */&&!RES[k].fuelres&&!RES[k].ing&&(!RES[k].food||PXF.food.includes(k))).map(([k])=>k);let pool=dry&&sr<.45&&want||SUPPLYC[city.name]||want.length&&sr<.6&&want||['iron','copper','water','silver','oil','alloy','elec'];
      pool=pool.filter(k=>RES[k].tier<=1+guildRank(guildOf({type:'supply',res:k}))&&priceAt(city.name,k)!=null&&!(EC_METAL.includes(k)&&priceAt(city.name,k)<PRICE[k]*.3)/* 捨て値の街は、その金属の納品を頼まない */);if(!pool.length)pool=city.name==='クラーゾ'?['water']:['iron','copper','oil'];const k=pool[(wr*pool.length)|0],a=RES[k].food?10+5*Math.round(ar*4):RES[k].liquid?Math.round(4+ar*8)/10:RES[k].rad?Math.round(6+ar*4)/10:RES[k].parts?1+Math.round(ar*4)/2:Math.round(RES[k].tier>=2?2+ar*3:4+ar*8);
      o={type:'supply',res:k,amt:a,reward:Math.round(Math.max(PRICE[k],priceAt(city.name,k)||0)*a*J.supply*(J.supplyX[k]||1)*mulG(guildOf({type:'supply',res:k}))/10)*10};}
    else{const near=MAP.sites.filter(s=>(s.kind==='ruin'||s.kind==='crater'||(s.kind==='vein'&&s.res==='silver'))&&!(SITEST[s.id]&&SITEST[s.id].f)).map(s=>[s,D(s)]).filter(x=>x[1]<(rk>=1?9000:6000)).sort((a,b)=>a[1]-b[1]);
      if(!near.length)continue;const [s,d]=near[(ar*Math.min(6,near.length))|0];if(out.some(x=>x.site===s.id))continue;o={type:'survey',site:s.id,reward:pay('survey',d/1000,1,false,'scout')};}
    o.key=key;o.from=city.name;out.push(o);}
  // サッリとドゥルガルから頼まれた物を届ける運送を、届く範囲の街に1日おきくらいで1つ足す
  for(const to of toA(rkD))if(CARGOT[to.name]&&R()<.6){const km=D(to)/1000,size=R()<.5?'small':'liquid',a=size==='small'?1+((R()*4)|0)/2:(5+((R()*8)|0))/10,N=CARGOT[to.name][size];out.push({type:'deliver',size,amt:a,to:to.name,what:N[(R()*N.length)|0],urg:false,days:0,reward:pay(size,km,a,false,'del'),key:city.name+':'+day+':t'+(to.name==='サッリ'?'':to.name),from:city.name});}
  return out.filter(o=>!JOBST.taken[o.key]);};
{const t0=jobTitle;jobTitle=function(j){return j.type==='deliver'&&j.size==='rad'?`${j.to}へ ${j.what}（危険物${j.amt}t）`:t0(j);};}
{const u0=jobUse;jobUse=function(){const u=u0();u.rad=u.rad||0;return u;};}
{const c0=canTake;canTake=function(o){if(o.type==='deliver'&&o.size==='rad'){if(JOBST.active.length>=3)return'受けられるのは3つまで';return STATS.cargo.radCap-jobUse().rad-invSum(r=>r.rad)<o.amt?'遮蔽コンテナが足りません':'';}
  const w=c0(o);if(w)return w;if(o.type==='supply'&&ecHold(o.res)<o.amt)return RES[o.res].food?'食べ物の入れ物が足りません':RES[o.res].liquid?'液体タンクが足りません':RES[o.res].parts?'小口の荷台が足りません':RES[o.res].rad?'遮蔽コンテナが足りません':'鉱石箱が足りません';return'';};}
// その街が納品を頼んでいる資源は、その街では売っていない（その場で買って納めるだけで儲かるのを防ぐ）
function ecWant(city,k){const f=j=>j.type==='supply'&&j.res===k;if(JOBST.active.some(j=>f(j)&&j.from===city))return true;const c=cityByName(city);return!!c&&offers(c).some(f);}
const ecDays=d=>d>=2?'約'+Math.floor(d)+'日':Math.max(0,Math.round(d*24))+'時間';

/* ---- 資源の売値：同じ街に売りすぎると半値。日がたつと戻る ---- */
function ecFull(city,k){const f=PXF.full(city,k);if(f==null)return Infinity;const s=ECO&&ECO.sold&&ECO.sold[city]&&ECO.sold[city][k];if(s&&s[1]>dayNow())s[1]=dayNow();/* 開き直すと日付が1日目に戻るので、売った日が先の日付のままだと、いつまでも満額に戻らない */return s?clamp(f-Math.max(0,s[0]-(dayNow()-s[1])*f/EC.back),0,f):f;}
function ecSell(city,k,n,doIt){const p=sellPrice(city,k);if(p==null)return 0;const f=ecFull(city,k),a=Math.min(n,f);if(doIt&&EC.full[k]!=null&&ECO){const S=ECO.sold=ECO.sold||{},C=S[city]=S[city]||{};C[k]=[PXF.full(city,k)-f+a,dayNow()];ecSave();}return p*(a+(n-a)*.5);}
function ecTrade(city,v){ECO=ECO||{v:1};const d=Math.floor(dayNow());if(v<100||(ECO.td||{})[city]===d)return;(ECO.td=ECO.td||{})[city]=d;ecSave();ecLearn(['acct']);}
invValue=function(city){let v=0;for(const [k,a] of Object.entries(INV)){if(RES[k].food||k==='fuel')continue;v+=ecSell(city,k,a);}return Math.round(v);};

/* ---- 腕前：仕事を果たすと、使った腕前に1回つく。担当の人がいなければ主人公が覚える ---- */
skillLv=function(c,job){const x=(c.xp&&c.xp[job])||0;let l=0;while(l<5&&x>=EC.skill[l+1])l++;return Math.min(5,(c.best===job?2:0)+l);};
function ecNext(c,job){if(skillLv(c,job)>=5)return 0;const x=(c.xp&&c.xp[job])||0;const n=EC.skill.find(v=>v>x);return n?n-x:0;}
function ecLearn(jobs){if(BUILDMODE)return;for(const j of jobs){let A=crew.filter(c=>c.job===j);if(!A.length)A=crew.filter(c=>c.hero);for(const c of A){const l=skillLv(c,j);c.xp=c.xp||{};c.xp[j]=(c.xp[j]||0)+1;const m=skillLv(c,j);if(m>l)setTimeout(()=>toast(`${c.name}の「${JOBS[j].name}」の腕前が${m}に上がりました`),2600);}}crewSave();}
{const f0=finishJob;finishJob=function(j,ok){f0(j,ok);if(ok)ecLearn(j.lrn?j.lrn:j.type==='deliver'?j.size==='big'?['driver','crane']:['driver']:j.type==='pass'?['driver','cook']:j.type==='supply'?['miner']:['scout']);};}

/* ---- 始まり：小型運搬車はクレーンなし・寝床1人分（作者が選択 2026-12-20） ---- */
function ecStart(){const b=items.find(o=>o.t==='bunk');items=items.filter(o=>!['kcrane','bunk'].includes(o.t));if(b){b.t='bed';items.push(b);}rebuildOcc();}
/* ---- 今までの旅：今の車両は払い終わった物とし、ランクと腕前の段は下げない。日給は新しい水準に ---- */
afterLoad(()=>{if(BUILDMODE)return;try{ECO=JSON.parse(localStorage.getItem('crawlerEco')||'null');}catch(e){}
  if(!ECO){ECO={v:1};if(!NEWGAME){const g=JOBST.guild;if(g&&!g.g){const old=[0,1,4,10,20];let r=0;old.forEach((n,k)=>{if(g.pts>=n)r=k;});g.pts=Math.max(g.pts,[0,1,5,15,35][r]);}guildSt();saveJobs();
      for(const c of crew){for(const k in c.xp||{})c.xp[k]=EC.skill[Math.min(5,Math.floor(c.xp[k]/72))];if(!c.hero)c.pay=Math.round(c.pay*.55);}crewSave();ecSettle();}}
  ecBtn();if(typeof buildPalette==='function'&&editMode!=='view')buildPalette();});
