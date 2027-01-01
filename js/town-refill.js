'use strict';
/* ==== 街の入口の、黄色と黒の帯（作者の決定 2027-01-02「名称が冗長なので黄色と黒のコーションマークで帯をつけるだけでいい。そこの補充するボタンから市場に飛ぶと、自動で一定数購入する数を選択した状態に取引が進んでいるようにする。調整と決定をプレイヤーに委ねる」） ====
   ・足りない物（飲料水・食べ物・燃料）と傷みがあるときだけ出す。欄の名前は付けない
   ・「補充する」は交易の表に、買う数を入れて開くだけ。お金は「決める」を押すまで動かない
   ・warn を切ると帯に出て、full まで買う数を入れる。入れ物が小さい車両で出たままにならないように、warn は入れ物の6割まで */
const RSP={warn:{day:5,km:60},full:{day:10,km:120},cap:.6};
// 燃料の種類ごとに、d日の電気と km 走る分で要る量（kL・t）。空でも数えられるように、足してから測る
function rsFuel(r){const O={},B={},L=engList().filter(e=>!['none','rad'].includes(ENGINES[e.t].fuel));
  for(const e of L){const k=ENGINES[e.t].fuel;B[k]=(B[k]||0)+engBurn(ENGINES[e.t],.5);}
  const ks=Object.keys(B),s={};for(const k of ks){s[k]=INV[k];INV[k]=Math.max(INV[k]||0,.01);}
  try{const M=mvState(),v=M.crawl?0:M.v(0),p=v>0?M.perKm(0,v)/1000:0,t=ks.reduce((a,k)=>a+B[k],0);for(const k of ks)O[k]=t>0?p*r.km*B[k]/t:0;
    const P=powSum(),w=Math.min(P.fuel,Math.max(0,P.life-P.free));if(w>0)O.fuel=(O.fuel||0)+w*PX.refine.power*24*r.day;
  }finally{for(const k in s)if(s[k]===undefined)delete INV[k];else INV[k]=s[k];}
  if(O.fuel>0)O.fuel+=fuelCap()*PX.refine.low;/* これより減ると、電気が止まる */return O;}
// 足りない物の一覧：{k 買う品物, n 名前, have, lo これより少ないと出す, hi ここまで買う, t 今の様子}
function rsList(c){const R=[],add=(k,n,have,lo,hi,cap,t)=>{if(cap>0&&hi>0&&have<Math.min(lo,cap*RSP.cap)-1e-6)R.push({k,n,have,lo:Math.min(lo,cap*RSP.cap),hi:Math.min(hi,cap),t,ok:!!k&&buyPrice(c.name,k)!=null});};
  const dy=v=>v<1?'1日分もない':`あと約${Math.floor(v)}日`,w=drinkUse(),W=RSP.warn,F=RSP.full;
  if(crew.length){add('drink','飲料水',INV.drink||0,w*W.day,w*F.day,drinkCap(),dy((INV.drink||0)/w));
    const d=foDays(),e=foEatable(),u=d>0&&d<999?e/d:crew.length;add(['food','jerky','dish'].find(k=>buyPrice(c.name,k)!=null)||'','食べ物',e,u*W.day,u*F.day,foodCap(),dy(d));}
  const a=rsFuel(W),b=rsFuel(F);for(const k in a)add(k,RES[k].name,INV[k]||0,a[k],b[k],k==='fuel'?fuelCap():(INV[k]||0)+Math.max(0,capLeft(k)),`残り${qtyS(k,INV[k]||0)}`);return R;}
// 交易の表に、買う数を入れる。先に全部を lo まで、残りのお金で hi まで
function rsFill(c,L){if(TRD.c!==c.name){TRD.c=c.name;TRD.d={};}let any=false;for(const g of['lo','hi'])for(const q of L){if(!q.ok)continue;const k=q.k,st=RES[k].unit==='kL'?.01:RES[k].unit==='t'?.1:1;if((TRD.d[k]||0)<0)delete TRD.d[k];
    const n=TRD.d[k]||0,m=Math.ceil((q[g]-q.have)/st-1e-6)*st-n;if(m<=0){any=any||n>0;continue;}const u=Math.floor(Math.min(m,tdUp(k))/st+1e-6)*st;if(u>0){tdSet(k,n+u);any=true;}}return any;}
{const r0=renderCity;renderCity=function(){const r=r0.apply(this,arguments),c=CITYUI.city,m=CITYUI.page==='top'&&!BUILDMODE&&document.querySelector('#cyBody .cmenu');if(!m||document.getElementById('rsB'))return r;
  let L=[],hp=null;try{L=rsList(c);const V=cbMe(),l=V&&cbLost(V,cbD(CFG.dmg||{}));if(l&&l.hp>.5)hp=l;}catch(e){console.error(e);}if(!L.length&&!hp)return r;
  const can=L.some(q=>q.ok&&CR>=buyPrice(c.name,q.k)*(RES[q.k].unit==='kL'?.01:RES[q.k].unit==='t'?.1:1)),sell=L.some(q=>q.ok),b=document.createElement('div');b.id='rsB';
  b.innerHTML=`<i></i>${L.length?`<div class="rs"><div>${L.map(q=>`<p><b>${q.n}</b> ${q.t}${q.ok?'':'<small>この街では買えません</small>'}</p>`).join('')}</div><button data-rs="buy" ${can?'':'disabled'}>${can||!sell?'補充する':'お金が足りません'}</button></div>`:''}${hp?`<div class="rs"><div><p><b>車両の傷み</b> ${Math.round(hp.hp)}</p></div><button data-rs="fix">修理する</button></div>`:''}<i></i>`;
  m.before(b);b.onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;if(t.dataset.rs==='fix'){CITYUI.page='fix';renderCity();return;}rsFill(c,rsList(c));CITYUI.page='trade';renderCity();document.getElementById('cyBody').scrollTop=0;};return r;};}
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#rsB{margin-bottom:12px;background:#17130f}#rsB i{display:block;height:12px;background:repeating-linear-gradient(-45deg,#f2c21a 0 12px,#14110d 12px 24px)}
#rsB .rs{display:flex;align-items:center;gap:12px;padding:8px 12px}#rsB .rs+.rs{border-top:1px solid rgba(242,194,26,.35)}#rsB .rs>div{flex:1;min-width:0}#rsB p{margin:0;font-size:14px;line-height:1.6}#rsB p b{display:inline-block;min-width:5em;color:#ffe08a}#rsB small{display:block;font-size:12px;color:var(--dim)}
#cityui #rsB button{flex:none;min-width:104px;min-height:44px;margin:0;padding:6px 12px;border:0;border-radius:4px;background:#f2c21a;color:#14110d;font-size:15px;font-weight:700}#cityui #rsB button:disabled{background:#4a4136;color:#d8c8ae}`}));
