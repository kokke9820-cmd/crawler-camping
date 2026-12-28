'use strict';
/* ==== クラーゾの章の後半：装備を借りる・円盤で大空洞へ降りる・報告と約束・その後の街（作者の決定 2026-12-28。決まりは 決まり/旅と仕事と乗組員と音.md） ====
   ・JOBST.klz の続き：s 6 調査中・7 話し合い・8 約束のあと、loan 借りている物、v 大空洞で調べた記録、told 結果を先に話した、od 鉱脈を掘った日
   ・貸し方は KZL_.kind で選ぶ。a＝今の自分の車両に付ける装備を貸す。ほかの貸し方（専用の車両など）を足すときは、KZLEND に1つ足す
   ・借りた装備は、働きのある部品の数（econ.js の ecCount の名札）から、借りた数だけ引く。だから付けても代金がかからず、外しても下取りにならない
   ・大空洞の中では、旅の時間・燃料・水と食べ物は減らない。傷みは、街へ戻ると入る前に戻る
   klazo-tale.js・deep-play.js・storage.js のあとに読む */
const KZLEND={kind:'a',
 a:{list:w=>[...PX.klazo.lend.i,w],opt:()=>PX.klazo.lend.w}};
const kzKey=t=>'i:'+t+':1';
Object.assign(KZTT,{stone:'広場の碑',told:'先に話す',meet2:'2度目の集会',pact:'深い所の約束'});
Object.assign(KZT,{
 told:[['tiri','「……よく、無事に戻ってくれました。水の技師を2人、今夜のうちに呼んでおきます。結果がどう転んでも、街の役に立ちますから」'],
  ['tiri','「集会では、私は何も言いません。最初に話すのは、あなたであるべきです」']],
 meet2:[['','広場の集会。あなたは見てきた物を、全員の前に1つずつ並べる。壁の絵の写し。道具箱にあった報告の控え。そして、採掘停止の命令書。'],
  ['nadi','「……これ、父さんの字だ。『岩が鳴っている。これ以上は掘るな』。父さん、ちゃんと書いて、出してたんだ」'],
  ['nadi','「こっちは、採掘を止める命令。……グレム、あなたの名前よ」'],
  ['','広場が静まり返る。'],
  ['grem','「一度は止めた。だが、わしは圧力に負けて掘らせた。だから二度と、深くは掘らせんと決めた」'],
  ['','年を取った坑夫が、帽子を取った。「再開しろと押しかけたのは、おれたちだ。稼ぎが欲しかった。あいつの忠告は、みんな聞いていたのに」'],
  ['tiri','「買い手の街も同じです。レアメタルを早くよこせと、何度も催促していました。その記録は、駐在所に残っています」'],
  ['','老人が、壁の絵の写しに手を重ねる。「大昔の人は、下にいる物を見て、道を閉じた。それを、おれたちに伝えようとしたんだ。迷信じゃない。先祖の警告だ」'],
  ['nadi','「誰も本当のことを知らなかった。なら、これから一緒に調べよう」']],
 pact:[['','話し合いは、夜まで続いた。'],
  ['grem','「街は苦しい。空気も水も、直す金がない。……隠しておったのは、わしだ」'],
  ['nadi','「なら、下のレアメタルを少しずつ掘って、もうけは空気と水に使おう。石炭は、今までの相手に今までどおり売ればいい」'],
  ['grem','「付き合いも、持ち分も残すか。……それなら、年寄り連中もうなずく」'],
  ['tiri','「チャルカムが見せてもらうのは、新しい採掘の帳簿だけです。街の決め事には、口を出しません」'],
  ['tiri','「水の技師が2人、もう街に着いています。先に知らせてくれた人のおかげです」',()=>kzS().told],
  ['tiri','「水の技師を2人、チャルカムから呼びます。約束します」',()=>!kzS().told],
  ['daru','「深い所を掘る技術は、ハルシャが売る。柱を1本も傷めない掘り方だ。任せてくれ！」'],
  ['nadi','「それから、約束を1つ。危ないという報告があったら、採掘は必ず止める。買い手が何と言っても、再開しない」'],
  ['grem','「……わしも、それに名を書こう。今度は、取り消さん」'],
  ['','約束は石の板に刻まれ、広場に立てられた。グレムが、調査の報酬{pay}を差し出す。']],
 stone:[['','広場に、新しい石の碑が立っている。'],
  ['','上の段には、崩落で亡くなった人たちの名前。ナディの父の名前は、いちばん新しい花の横にある。'],
  ['','下の段には、白い手の絵と、短い言葉。「この先を閉じた人たちへ。伝えてくれて、ありがとう」'],
  ['','裏には、約束が刻まれている。「危ないという声があれば、掘るのを止める。誰が何と言っても」']]});
/* ---- 借りる・返す・買い取る ---- */
const kzLoan=()=>typeof JOBST!=='undefined'&&JOBST.klz&&JOBST.klz.loan||null;
const kzSuit=()=>{const l=kzLoan();return l&&l.su||JOBST.klz&&JOBST.klz.su||0;};
// いまの車両に付いている、借りた装備の数。{名札:数}
function kzOnCar(now,base){const l=kzLoan(),R={};if(!l||BUILDMODE)return R;base=base||ECO&&ECO.base||{};for(const t of l.it){const k=kzKey(t),n=now[k]?now[k][0]:0,b=base[k]?base[k][0]:0,m=Math.min(l.it.filter(q=>q===t).length,Math.max(0,n-b));if(m>0)R[k]=m;}return R;}
function kzCut(now,base){const m=kzOnCar(now,base);for(const k in m){if(now[k][0]-m[k]<1e-6)delete now[k];else now[k]=[now[k][0]-m[k],...now[k].slice(1)];}return now;}
const kzLent=t=>{const l=kzLoan();return!!l&&!BUILDMODE&&l.it.includes(t);};
{const d0=ecDiff;ecDiff=function(now){return d0.call(this,kzCut(Object.assign({},now||ecNow())));};
 const s0=ecSettle;ecSettle=function(){const b=ECO&&ECO.base;const r=s0.apply(this,arguments);if(kzLoan()&&ECO&&ECO.base&&!BUILDMODE){kzCut(ECO.base,b||{});ecSave();}return r;};}
const kzBuyCost=()=>{const l=kzLoan();if(!l)return 0;const m=kzOnCar(ecNow());return Math.round(Object.entries(m).reduce((a,[k,n])=>a+n*ecItem(k.split(':')[1],1),0)*PX.klazo.lend.buy/10)*10;};
function kzReturn(){const m=kzOnCar(ecNow());for(const k in m){const t=k.split(':')[1];let n=m[k];for(let i=items.length-1;i>=0&&n>0;i--)if(items[i].t===t&&(items[i].sz||1)===1){items.splice(i,1);n--;}
  const S=CFG.bs||[];for(let i=S.length-1;i>=0&&n>0;i--)if(isWpnS(S[i])&&EDGET[S[i].e].w===t&&(S[i].sz||1)===1){S.splice(i,1);n--;}}
 kzS().loan=null;selSet.clear();changed(true);save();}
function kzBuy(){const c=kzBuyCost();if(CR<c)return false;const now=ecNow(),m=kzOnCar(now);CR-=c;ECO.base=ECO.base||{};for(const k in m){const b=ECO.base[k];ECO.base[k]=[(b?b[0]:0)+m[k],...now[k].slice(1)];}kzS().loan=null;ecSave();saveCr();return true;}
/* ---- 降りる・戻る ---- */
{const n0=dpNote;dpNote=function(k){n0(k);const s=DPZ.st,K=kzS();if(!s)return;if(k==='ore'&&s.ore){if(K.s<8)return;const a=Math.min(PX.klazo.ore,Math.max(0,capLeft('rare')));if(a<.01)return toast('鉱石箱に空きがないので、レアメタルの鉱石を積めませんでした');INV.rare=(INV.rare||0)+a;K.od=Math.floor(dayNow());saveInv();saveJobs();return toast(`レアメタルの鉱石を${qtyS('rare',a)}積みました。約束で、掘るのは1日に${qtyS('rare',PX.klazo.ore)}までです`);}
  s[k]=1;saveJobs();if(k==='ore')toast('紫に光る、レアメタルの鉱脈です。すぐ横の岩には、昔の人が入口をふさいだ跡が残っています');};}
const kzVein=()=>!!DPZ.st&&(!DPZ.st.ore||kzS().s>=8&&kzS().od!==Math.floor(dayNow()));
const kzDone=()=>{const v=kzS().v||{};return!!(v.box&&v.crack&&v.won&&v.ore);};
function kzDown(){if(!DRIVE.on)return;const K=kzS();K.v=K.v||{};DPZ.st=K.v;DPZ.box=K.v.box?1:0;dpEnter('start');}
function kzUp(){if(!DPZ.on||BUILDMODE)return;stopDrive();startDrive();const c=cityByName(KZH);if(c){openCity(c);CITYUI.page='job';renderCity();}toast('円盤で、街へ戻りました');}
{const l0=dpLeave;dpLeave=function(){const on=DPZ.on,r=l0.apply(this,arguments);if(on)DPZ.st=null;return r;};
 const p0=tcPanel;tcPanel=function(){if(!BUILDMODE)document.body.classList.toggle('trd',TC.on&&TC.kind==='deep');return p0.apply(this,arguments);};
 // 大空洞にいる間は、旅の時間が進まず、燃料・水・食べ物も減らない（時計は js/game.js の loop）
 const in_=()=>DPZ.on&&!BUILDMODE;
 const a=lifeTick;lifeTick=function(){if(!in_())return a.apply(this,arguments);};const b=burnFuel;burnFuel=function(){if(!in_())return b.apply(this,arguments);};
 const s=siteTick;siteTick=function(){if(!in_())return s.apply(this,arguments);SITE.cur=null;SITE.msg='';};
 // 途中で閉じても、車両は入る前の傷みのまま残る
 const n=snapshot;snapshot=function(){if(!in_()||!TC.P)return n.apply(this,arguments);const d=CFG.dmg,p=JSON.parse(TC.P.dmg);if(p)CFG.dmg=p;else delete CFG.dmg;try{return n.apply(this,arguments);}finally{if(d)CFG.dmg=d;else delete CFG.dmg;}};}
if(!BUILDMODE){const st=document.createElement('style');st.textContent='body.trd #top,body.trd #hudTop,body.trd #lvbar,body.trd #viewbar,body.trd #bmMapBtn{display:none!important}@media (min-width:900px){body.trd #toast{top:150px}}';document.head.appendChild(st);}
/* ---- その後の街：空気と水の設備が新しくなり、水が少し安く、水不足も減る ---- */
{const p0=priceAt;priceAt=function(city,k){const p=p0.apply(this,arguments);return p!=null&&city===KZH&&(k==='drink'||k==='water')&&kzS().s>=8?Math.max(1,Math.round(p*PX.klazo.water)):p;};}
const kzWell=()=>{if(kzS().s>=8)EC_WATER[KZH]=['新しい設備でこした湧き水',.3,10];};
/* ---- 「街の話」の続き ---- */
const kzName=t=>ITEMS[t].name;
const kzSel=(id,L,n)=>`<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><span style="flex:none;min-width:64px">${n}</span><select id="${id}" style="flex:1;min-width:0;min-height:44px;font-size:16px;background:#2a231c;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:0 8px">${L.map(([v,t])=>`<option value="${v}"${+v===3?' selected':''}>${t}</option>`).join('')}</select></label>`;
const kzWrap=(t,h)=>`<div style="border:1px solid rgba(240,162,74,.5);border-radius:10px;padding:8px 10px;margin-bottom:10px;background:rgba(240,162,74,.08)"><div style="color:var(--ac);font-weight:700">📖 街の話：${t}</div>${h}</div>`;
const kzCarOk=()=>{const w=dpWhy();return`<div style="margin-top:8px;color:${w?'#f0a080':'var(--tx)'}">${w?`今の車両は大空洞に入れません：${w}`:'今の車両は、大空洞に入れる大きさと重さです'}</div>`;};
{const b0=kzBox;kzBox=function(c){const K=kzS(),here=c.name===KZH,v=K.v||{};if(K.s<5||JOBST.tut===1)return b0(c);kzWell();
 if(c.name==='ハルシャ'){let h;
  if(K.s===5){h=kzRow('daru','「調査の間は、ただで貸す。今の車両に付けてくれ」')+`<div style="margin-top:8px">${PX.klazo.lend.i.map(kzName).join('・')}と、下の2つを借りられます</div>`+kzSel('kzW',KZLEND[KZLEND.kind].opt().map(t=>[t,kzName(t)]),'武器')+kzSel('kzS',Object.entries(PX.suit).map(([k,s])=>[k,s.n]),'スーツ')+kzCarOk()+`<div style="margin-top:8px">${kzBtn('L:lend','借りる')}</div>`;}
  else if(K.loan&&K.s===6)h=kzRow('daru','「壊れた所だけ、必ず教えてくれ！」')+`<div style="margin-top:8px">借りている物：${K.loan.it.map(kzName).join('・')}<br>「改造」で付けると、代金はかかりません</div>`+kzCarOk();
  else if(K.loan){const c=kzBuyCost();h=kzRow('daru','「戻ったか！ どこが壊れた？ 全部聞かせてくれ」')+`<div style="margin-top:8px">借りている物：${K.loan.it.map(kzName).join('・')}</div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${kzBtn('L:back','返す（車両から外れます）')}${c?kzBtn('L:buy',`付けている物を半額で買い取る　${c.toLocaleString()}Cr`,CR<c):''}</div>`;}
  else h=kzRow('daru','「あんたの報告のおかげで、もっといい物が作れそうだ。また寄ってくれ」');
  return kzWrap('大深度の装備',h);}
 if(!here)return K.s===5?`<div class="note" style="margin-bottom:8px">📖 クラーゾの話の続き：ハルシャのダルマンが、装備を用意しています</div>`:'';
 const down=t=>`<div style="margin-top:8px">${kzBtn('L:down',t,!!dpWhy())}</div>`+kzCarOk();
 if(K.s===5)return kzWrap('大空洞の調査','<div style="margin:4px 0">ハルシャのダルマンから、大深度の装備を借りましょう</div>'+(K.t.tiri2?'':kzRow('tiri','話があるようです',kzBtn('t:tiri2','話を聞く'))));
 if(K.s===6){const L=[['box','古い坑道の、道具箱'],['crack','割れ目の奥の、壁の絵'],['won','奥にいる物'],['ore','大広間の鉱脈']],ok=kzDone();
  return kzWrap('大空洞の調査','<div style="margin:4px 0;line-height:1.8">'+L.map(([k,t])=>`${v[k]?'✓':'・'} ${t}`).join('<br>')+'</div>'+(ok?`<div style="margin-top:8px">${kzBtn('t:meet2','集会で話す')}</div>${K.told?'':kzRow('tiri','「結果を、先に聞かせてもらえませんか」',kzBtn('t:told','先に話す'))}`:down('円盤で降りる')+(K.t.tiri2?'':kzRow('tiri','話があるようです',kzBtn('t:tiri2','話を聞く')))));}
 if(K.s===7)return kzWrap('深い所の約束','<div style="margin:4px 0">古い住人と新しい住人が、同じ机を囲んでいます。</div>'+kzBtn('t:pact','話し合いに出る'));
 return kzWrap('クラーゾのこれから',kzRow('grem','「年寄りどもが、壁の絵を見たいと言ってな。円盤が忙しい」')+kzRow('nadi','「空気が軽くなったって、みんな言うの。次は長屋の配管よ」')+kzRow('tiri','「帳簿はきれいなものです。報告書が短くて助かります」')+`<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">${kzBtn('t:stone','広場の碑を見る')}</div>`+down('大空洞へ降りる'));};
 const a0=kzAct;kzAct=function(v){const K=kzS();
  if(v==='L:lend'){const w=document.getElementById('kzW').value;K.su=+document.getElementById('kzS').value;K.loan={v:KZLEND.kind,it:KZLEND[KZLEND.kind].list(w),su:K.su};K.v=K.v||{};K.s=6;saveJobs();toast('装備を借りました。「改造」で車両に付けましょう');return renderCity();}
  if(v==='L:back'){kzReturn();saveJobs();toast('装備を返しました');return renderCity();}
  if(v==='L:buy'){if(kzBuy()){saveJobs();toast('装備を買い取りました');}return renderCity();}
  if(v==='L:down')return kzDown();
  if(v==='t:told')return kzTalk('told',()=>{K.told=1;});
  if(v==='t:meet2')return kzTalk('meet2',()=>{K.t.meet2=1;if(K.s===6)K.s=7;});
  if(v==='t:pact')return kzTalk('pact',()=>{if(K.s!==7)return;K.s=8;K.t.pact=1;CR+=PX.klazo.survey;saveCr();kzWell();toast(`調査の報酬を受け取りました：${PX.klazo.survey.toLocaleString()}Cr`);});
  return a0(v);};}
afterLoad(()=>{if(!BUILDMODE)kzWell();});
