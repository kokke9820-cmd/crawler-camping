'use strict';
/* ==== 移動販売：車両に載せた店の設備で、積荷を売る（作者の指示 2026-12-25「車にも置けるようにして。移動販売車として使える。代わりに電気消費が発生するように。」） ====
   ・要る物：会計台・会話の窓口・受け渡しの回し窓のどれか1つと、品物の設備。売れるのは、その設備の種類の品物だけ
   ・街に止まっている間、時間がたつと少しずつ売れる。交易の画面でまとめて売るより高い（PX.van.up 倍）。代わりに、電気と時間と置き場所を使う
   ・その街の店の値段より高くは売れない（同じ街で買って、並べて売るだけのもうけを出さないため）。「満額あと」の残りは交易の画面と同じ物を使い、半値になる分は売らない
   ・何を売るかは作者（遊ぶ人）が選ぶ。初めは何も選ばれていない。乗組員の食べ物と飲料水は PX.van.keep 日分を残す
   ・電気が足りないと、店の設備がいちばん先に止まる（js/fuel.js の POWCUT）
   数字は js/price.js の PX.van と PX.item。town-prop.js・shop-mock.js のあとに読む */
const VANG={food:['food','veg','shio'],meat:['meat','jerky'],cook:['dish'],water:['drink','water'],ore:['iron','copper','silver','alloy','rare','ingIron','ingCopper','ingSilver','ingAlloy','ingRare']};
const VAN={h:0,got:0,on:'',down:0};
// 載せている品物の設備の数。{店:数}
function vanKinds(){const R={};for(const o of items){const s=SHPK[o.t];if(s&&s!=='all')R[s]=(R[s]||0)+1;}return R;}
const vanDesk=()=>items.some(o=>o.t==='shp_cash'||o.t==='shp_talk'||o.t==='shp_pass');
const vanSl=()=>ECO&&ECO.van||{};
// 1つの値段：街の買取より高く、その街の店の値段までは上げない
function vanPrice(city,k){const s=sellPrice(city,k);if(!(s>0))return null;const b=buyPrice(city,k),u=s*PX.van.up;return Math.round((b==null?u:Math.max(s,Math.min(u,b)))*10)/10;}
// 売ってよい量（乗組員の分を残す）
function vanHave(k){const n=INV[k]||0,D=PX.van.keep;if(k==='drink')return Math.max(0,n-drinkUse()*D);if(RES[k].food&&k!=='shio')return Math.max(0,Math.min(n,['food','veg','meat','jerky','dish'].reduce((a,q)=>a+(INV[q]||0),0)-crew.length*D));return n;}
function vanWhy(){return!Object.keys(vanKinds()).length?'品物の設備がありません':!vanDesk()?'会計台・会話の窓口・回し窓のどれかが要ります':!crew.length?'店に立つ人がいません':POW.off.shop?'電気が足りず、止まっています':'';}
const vanCity=()=>DRIVE.on&&Math.abs(VEH.v||0)<.3?(CITYUI.open?CITYUI.city:cityAt(VEH.x,VEH.z)):null;
// h 時間分売る。売れたお金を返す
function vanStep(c,h){const K=vanKinds(),S=vanSl();let got=0;VAN.on='';
  for(const s in K){let left=PX.van.day*Math.min(PX.van.max,K[s])*h/24;
    for(const k of VANG[s].filter(k=>S[k]).sort((a,b)=>(vanPrice(c,b)||0)-(vanPrice(c,a)||0))){const q=vanPrice(c,k);if(!(q>0))continue;const n=Math.min(vanHave(k),ecFull(c,k),left/q);if(!(n>1e-7))continue;
      ecSell(c,k,n,true);INV[k]-=n;if(INV[k]<1e-6)delete INV[k];got+=n*q;left-=n*q;VAN.on=VAN.on||k;if(left<=1e-6)break;}}
  return got;}
function vanTick(h){if(!VAN.got&&!Object.keys(vanSl()).length)return;const c=vanCity();
  if(!c){if(VAN.got>=1&&!CITYUI.open){toast(`移動販売で ${ecCr(VAN.got)} 売れました`);}VAN.got=VAN.h=0;VAN.on='';return;}
  if(!Object.keys(vanSl()).length||vanWhy()){VAN.h=0;VAN.on='';return;}
  VAN.h+=h;if(VAN.h<.25)return;const g=vanStep(c.name,Math.min(VAN.h,24));VAN.h=0;
  if(g>0){CR+=g;VAN.got+=g;if(VAN.got>=100)ecTrade(c.name,VAN.got);saveInv();saveCr();}
  // 押している途中のボタンを作り直さない
  if(CITYUI.open&&CITYUI.page==='trade'&&performance.now()-VAN.down>700&&document.getElementById('vanBx')){const b=document.getElementById('cyBody'),y=b.scrollTop;renderCity();b.scrollTop=y;}}
{const l0=lifeTick;lifeTick=function(h){l0(h);if(h>0&&!BUILDMODE&&!TESTMODE&&!TOURMODE)vanTick(h);};}
/* ---- 交易の画面の上の欄：売る物を選ぶ・いまの様子。店の設備を載せているときだけ出す ---- */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#vanBx{border:1px solid var(--bd);border-radius:10px;padding:8px 10px;margin-bottom:10px;font-size:14px;line-height:1.5}#vanBx b{color:var(--ac)}#vanBx .g{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
#vanBx button{min-height:40px;padding:2px 10px;font-size:14px;line-height:1.25;border-radius:8px;border:1px solid var(--bd);background:rgba(255,220,170,.08);color:var(--tx)}#vanBx button small{display:block;font-size:12px;color:var(--dim)}#vanBx button[aria-pressed=true]{background:var(--ac);color:#2a1a08;font-weight:700}#vanBx button[aria-pressed=true] small{color:#2a1a08}#vanBx .bad{color:#ff9a78}`}));
document.addEventListener('pointerdown',()=>{VAN.down=performance.now();},true);
function vanHtml(c){const K=vanKinds(),S=vanSl(),L=Object.keys(K).flatMap(s=>VANG[s]).filter(k=>vanPrice(c,k)&&((INV[k]||0)>=qtyMin(k)||S[k])),w=vanWhy(),n=L.filter(k=>S[k]);
  const st=w?`<span class="bad">${w}</span>`:!n.length?'売る物を選ぶと、止まっている間に少しずつ売れます':VAN.on?`${RES[VAN.on].name}を売っています`:n.every(k=>vanHave(k)<1e-6)?'売る荷がありません':n.every(k=>ecFull(c,k)<1e-6)?'街が満額で買う分が空くのを待っています':'客を待っています';
  return`<b>移動販売</b>　${st}${VAN.got>=1?`<br>この街での売り上げ ${ecCr(VAN.got)}`:''}<div class="g">${L.map(k=>`<button data-van="${k}" aria-pressed="${!!S[k]}">${RES[k].name}<small>${vanPrice(c,k)}Cr（買取 ${sellPrice(c,k)}）</small></button>`).join('')||'<span class="note">この設備で売れる積荷がありません</span>'}</div><div class="note">1日に約${Object.values(K).reduce((a,v)=>a+PX.van.day*Math.min(PX.van.max,v),0).toLocaleString()}Crまで。乗組員の食べ物と飲料水は${PX.van.keep}日分残します</div>`;}
{const r0=renderCity;renderCity=function(){r0();if(CITYUI.page!=='trade'||BUILDMODE||!Object.keys(vanKinds()).length)return;const c=CITYUI.city.name,d=document.createElement('div');d.id='vanBx';d.innerHTML=vanHtml(c);document.getElementById('cyBody').prepend(d);
  d.onclick=e=>{const b=e.target.closest('[data-van]');if(!b)return;ECO=ECO||{v:1};const S=ECO.van=ECO.van||{},k=b.dataset.van;if(S[k])delete S[k];else S[k]=1;ecSave();const y=document.getElementById('cyBody').scrollTop;renderCity();document.getElementById('cyBody').scrollTop=y;};};}
