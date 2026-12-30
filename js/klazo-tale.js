'use strict';
/* ==== クラーゾの章：4人の会話と頼みごと4つ（作者の決定 2026-12-28。決まりは 決まり/旅と仕事と乗組員と音.md の「クラーゾの章」） ====
   ・出る所は、街の「依頼」の画面の「街の話」。新しい画面は作らない
   ・進み具合は JOBST.klz：s 場面（0 話を聞く・1 頼みごと・2 空洞の知らせ・3 集会・4 ハルシャへ・5 装備の支度。6〜8 は js/klazo-deep.js）、t 聞いた話、d 終えた頼みごと、g 渡した量
   ・頼みごとは、ふつうの依頼と同じ JOBST.active に入れる（印は kz）。量と報酬は js/price.js の klazo
   ・せりふは KZT。人の名前と役目は KZP
   econ.js・drive.js・mine.js のあとに読む */
const KZP={grem:{n:'グレム',r:'鉱山の経営者'},nadi:{n:'ナディ',r:'新しい住人の代表'},tiri:{n:'ティリアン',r:'チャルカムの駐在官'},daru:{n:'ダルマン',r:'ハルシャの技師'}};
// 頼みごと：w 頼む人・話の題・受ける前の話・終えたあとの話。種類と量は PX.klazo.job
const KZJ={
 g1:{w:'grem',b:'石炭をヴァラへ'},g2:{w:'grem',b:'円盤の修理'},n1:{w:'nadi',b:'食べる物'},n2:{w:'nadi',b:'空気と水の設備'}};
/* せりふ：[人, 文]。人が '' のときは、場面の説明 */
const KZT={
 grem:[['','石造りの事務所。壁には、古い坑道の図面が何枚も重ねて貼ってある。'],
  ['grem','「流れ者か。クラーゾは石炭で食ってきた街だ。掘る者がいて、束ねる者がいる。それで街は回ってきた」'],
  ['grem','「若い連中は、もっと深く掘らせろ、設備を替えろと言う。……深く掘れば、白い手に掴まれる。昔からそう決まっている」'],
  ['','机のすみに、古い坑夫の帽子が置いてある。'],
  ['grem','「それか。昔の崩落で死んだ、腕のいい坑夫の物だ。わしの古い仲間だった。……その話はいい。働く気があるなら、仕事はある」']],
 nadi:[['','配管のもれる音がひびく、坑夫長屋の集会所。若い鉱夫たちが、こちらを見ている。'],
  ['nadi','「あなた、外から来た人ね。なら、この空気が普通じゃないって分かるでしょう。ここの人は、みんな慣れてしまったの」'],
  ['nadi','「父さんは鉱夫だった。危ないって、ちゃんと言ったのよ。それなのに掘らされて、古い設備と一緒に埋まった」'],
  ['nadi','「あの人たちは、何でも白い手のせいにする。掘らせないのも、直さないのも。もうけを手放したくないだけなのに」'],
  ['nadi','「わたしたちは、チャルカムと組んで街を変えたい。口先だけの人は、もうたくさん。手伝ってくれるなら、話の続きをするわ」']],
 tiri:[['','広場に面した、小さな駐在所。机の上はきれいに片づいている。'],
  ['tiri','「チャルカムから来ています、ティリアンです。ここでの私の仕事は、見ることと、報告すること。口を出せば、内政への干渉になります」'],
  ['tiri','「もちろん、チャルカムはこの街ともっと深く付き合いたい。それは隠しません。ですが、咳の止まらない子どもを見て、黙って報告書だけを書くのも、性に合わないのです」'],
  ['tiri','「あなたは、どちらの側でもない。だからこそ、私には言えないことが言える。……覚えておいてください」']],
 g1a:[['grem','「ヴァラの炉は、じいさんの代からうちの石炭で燃えている。約束の荷が遅れておる。石炭を運んでくれ」'],
  ['grem','「一度に積めんなら、何度かに分けてもいい。向こうの炉を止めんことが大事だ」']],
 g1b:[['grem','「ヴァラから知らせが来た。確かに届いたそうだな。……荷を待つ相手がいる。それだけで、この街は続いてきた」'],
  ['','ほかに誰もいないのを確かめてから、グレムは声を落とした。'],
  ['grem','「白い手の話、信じたか。手などおらん。だが、崩れると言っても若い連中は聞かん。化け物の方が、よほど人を守ってくれる」']],
 g2a:[['grem','「街の真ん中の円盤を見たか。あれが止まれば、下の者が上がれん。直すための建材を持ってきてくれ」'],
  ['grem','「外から借りればいいだと？ 貸す連中は、必ず見返りに深い所を掘れと言う。その話は、二度と受けん」']],
 g2b:[['','円盤が、重い音を立てて動き出す。'],
  ['grem','「よし、まだ使える。……新しい物に替えろと言われるが、給料と、岩を支える柱が先だ。空気や水は、昔からこうだ」'],
  ['','帳簿を閉じる手が、少し早かった。のぞいた数字は、赤い字ばかりだった。'],
  ['grem','「見たか。誰にも言うな。苦しいと知れれば、また深く掘れと言う者が出る」']],
 n1a:[['nadi','「ここでは、食べる物は全部外から来るの。値段が上がると、子どもと年寄りの皿から減っていく。作物を届けてほしい」'],
  ['nadi','「何度かに分けてもいいわ。届いた分から配るから」']],
 n1b:[['nadi','「ありがとう。長屋の子が、生の葉っぱを初めて食べたって。苦いって、泣きながら笑ってた」'],
  ['nadi','「グレムにも同じことを頼んだの。そうしたら『何が不満なんだ』って。不満じゃない。どうしてそう決まっているのかを、聞いているのに」']],
 n2a:[['nadi','「空気を送る機械も、水をこす機械も、わたしが生まれる前の物よ。直せる人はいる。部品がないの。電子部品をお願い」'],
  ['nadi','「ハルシャの機械も、チャルカムの水も、十何年か前にはなかった。よそは変われたのに、ここだけ変われないなんておかしいでしょう」']],
 n2b:[['','古い機械がうなり、集会所の空気が少しだけ軽くなった。'],
  ['nadi','「……父さんにも、これを吸わせてあげたかったな」'],
  ['nadi','「若い子たちが、白い手なんか怖くないって騒いでるの。気持ちは分かる。作り話で止められるのは、もう嫌だって。……無茶をしないといいけど」']],
 find:[['','街じゅうに警鐘が鳴っている。円盤の下から、土ぼこりにまみれた若い鉱夫たちが上がってくる。'],
  ['','「迷信で止められるのは、もうたくさんだったんだ。夜のうちに、おれたちだけで深い所を掘った。……そうしたら、壁の向こうが抜けた」'],
  ['','「でかい空洞だ。底が見えない。紫に光る石が、壁いっぱいに……レアメタルだ。それと、奥で何か、音がした」'],
  ['nadi','「けが人は？ ……全員いるのね。よかった。どうして、わたしに黙って」'],
  ['grem','「全員、上がれ。誰も下へ行くな。……広場に人を集めろ」']],
 meet:[['','広場の集会。古い住人と新しい住人が、円盤をはさんで向かい合っている。'],
  ['grem','「穴はふさぐ。真上はこの街だ。今の掘り方で手を付ければ、街ごと落ちる」'],
  ['nadi','「ふさいで、また白い手の話で終わらせるの？ 何があるのかも、本当に危ないのかも、誰も見ていないのに」'],
  ['tiri','「……どちらの言い分にも、確かめた事実がありません。どちらの側でもない人に、見てきてもらうのはいかがでしょう」'],
  ['','みんなの目が、あなたに集まる。'],
  ['grem','「石炭を運び、円盤を直した。口の軽い者かどうかも、もう知っておる。わしは構わん」'],
  ['nadi','「わたしも、この人ならいい。見たままを、全員の前で話して。約束よ」'],
  ['grem','「報酬は街から出す。{pay}だ。ただし、そこらの装備で行く場所ではないぞ」'],
  ['tiri','「ハルシャに、大深度の装備を作っている技師がいます。名前はダルマン。私から知らせておきましょう」']],
 tiri2:[['','駐在所の戸を閉めてから、ティリアンが切り出す。'],
  ['tiri','「調査の結果を、集会の前に、私へ先に教えてもらえませんか。……無理にとは言いません。早く知れば、早く人と技術を動かせます」'],
  ['tiri','「チャルカムの利益になる、とも正直に言っておきます。どうするかは、あなたが下を見てから決めてください」']],
 daru:[['','船の解体場のわき。火花の向こうから、大きな体の若い男が手をふる。'],
  ['daru','「あんたがクラーゾの調査役か！ 待ってたぞ。大深度用の車両の装備と、スーツだ。調査の間は、ただで貸す」'],
  ['daru','「なぜただかって？ 使わない技術は、ただの鉄くずだ。壊れた所だけ、必ず教えてくれ！」'],
  ['daru','「……白状すると、そんなに深い所で試したことは、まだない。だからゆうべ、もう一度全部ばらして組み直した。さあ、持っていってくれ」']]};
const KZTT={grem:'鉱山の事務所',nadi:'坑夫長屋の集会所',tiri:'駐在所',tiri2:'駐在官の頼み',find:'空洞の知らせ',meet:'広場の集会',daru:'大深度の装備'};
function kzS(){const k=JOBST.klz=JOBST.klz||{s:0};k.t=k.t||{};k.d=k.d||{};k.g=k.g||{};return k;}
const KZH='クラーゾ',kzJob=id=>JOBST.active.find(j=>j.kz===id),kzLeft=id=>Math.max(0,Math.round((PX.klazo.job[id].a-(kzS().g[id]||0))*100)/100);
/* ---- 人の絵：ゲームの人の形で撮った物（img/klazo）。その場で撮ると、出るまで30秒ほど待つため。撮る道具は voxel-tools/klazo_kao ---- */
const kzImg=(p,w)=>`<img src="img/klazo/${p}.webp" alt="${KZP[p].n}" style="width:${w}px;height:${w}px;flex:none;border-radius:10px;border:1px solid rgba(240,162,74,.45);object-fit:cover;background:#4a4743">`;
/* ---- 話の画面 ---- */
function kzTalk(k,next,btn){const body=document.getElementById('cyBody'),foot=document.getElementById('cyFoot'),w=innerWidth<600?56:84;let last='',h=`<div style="color:var(--ac);font-weight:700;margin-bottom:8px">📖 ${KZTT[k]||KZJ[k.slice(0,2)].b}</div>`;
 for(const[p,t0,when]of KZT[k]){if(when&&!when())continue;const t=t0.replace('{pay}',PX.klazo.survey.toLocaleString()+'Cr');if(!p)h+=`<div style="color:var(--dim);line-height:1.8;margin:0 0 12px">${t}</div>`;else h+=`<div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:12px">${p===last?`<div style="width:${w}px;flex:none"></div>`:kzImg(p,w)}<div style="flex:1;min-width:0;line-height:1.8">${p===last?'':`<div style="color:var(--ac);font-weight:700">${KZP[p].n}<span class="note">　${KZP[p].r}</span></div>`}${t}</div></div>`;last=p;}
 body.innerHTML=h;body.scrollTop=0;foot.innerHTML=`<button data-kzn="1">${btn||'続ける'}</button>`;foot.querySelector('[data-kzn]').onclick=()=>{next&&next();saveJobs();CITYUI.page='job';renderCity();};}
/* ---- 頼みごと ---- */
function kzOffer(id){const q=PX.klazo.job[id],o={kz:id,key:'kz:'+id,from:KZH,urg:false,days:0},l=kzLeft(id);
 if(q.to){const a=Math.min(l,Math.floor(Math.max(0,capLeft(q.res))*2+.001)/2);return Object.assign(o,{type:'deliver',size:'ore',amt:a,to:q.to,what:RES[q.res].name,reward:Math.round(q.cr*a/q.a)});}
 return Object.assign(o,{type:'supply',res:q.res,amt:l,reward:q.cr});}
function kzWhy(id){const o=kzOffer(id);if(JOBST.tut===1)return'最初の仕事を終えてから';if(JOBST.active.length>=3)return'受けられるのは3つまで';if(o.size==='ore'&&o.amt<Math.min(1,kzLeft(id)))return'鉱石箱の空きが足りません';return'';}
{const f0=finishJob;finishJob=function(j,ok){const r=f0.apply(this,arguments);if(j.kz&&ok){const K=kzS(),q=PX.klazo.job[j.kz];K.g[j.kz]=(K.g[j.kz]||0)+j.amt;if(K.g[j.kz]>=q.a-.01)K.d[j.kz]=1;saveJobs();}return r;};}
{const t0=jobTitle;jobTitle=function(j){return j.type==='deliver'&&j.size==='ore'?`${j.to}へ ${j.what}（鉱石箱に${j.amt}t）`:t0.apply(this,arguments);};}
{const u0=jobUse;jobUse=function(){const u=u0.apply(this,arguments);u.ore=u.ore||0;return u;};}
{const w0=mvJobWt;mvJobWt=function(){return w0.apply(this,arguments)+oreHeld();};}
// 頼まれている品は、この街では売らない（その場で買って渡せないように。ほかの納品と同じ）
{const w0=ecWant;ecWant=function(city,k){return city===KZH&&kzS().s===1&&Object.entries(PX.klazo.job).some(([id,q])=>!q.to&&q.res===k&&!kzS().d[id])||w0.apply(this,arguments);};}
/* ---- 噂：話を聞く前は、クラーゾと近い街で「白い手」の話が出る ---- */
{const r0=rumorFor;rumorFor=function(city){const k=city.name+':'+Math.floor(dayNow());if(JOBST.rum[k]||kzS().s>0&&kzS().s<3)return r0.apply(this,arguments);const h=cityByName(KZH),d=h?Math.hypot(h.x-city.x,h.z-city.z):1e9,q=((Math.floor(dayNow())*37+city.name.length*11+(city.x|0))%10+10)%10;
 if(d<PX.klazo.near&&(city.name===KZH?q<6:q<3)){const L=kzS().s>=8?['「クラーゾの白い手な、あれは迷信じゃなくて、先祖の警告だったんだとさ」','「クラーゾは、危ないと言われたら掘るのを止めるそうだ。買い手が何と言ってもな」']:kzS().s?['「クラーゾの下に、でかい空洞が見つかったそうだ。白い手の住みかだって、年寄りはふるえてるよ」']:['「クラーゾの鉱山じゃ、深く掘りすぎると白い手に掴まれるんだとさ」','「クラーゾの若いのは、白い手なんて作り話だと言ってる。年寄りは、その名を聞くだけで黙るがな」'];return JOBST.rum[k]={text:L[q%L.length]};}
 return r0.apply(this,arguments);};}
/* ---- 「依頼」の画面に足す ---- */
const kzRow=(p,t,b)=>`<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${kzImg(p,56)}<div style="flex:1;min-width:0"><b>${KZP[p].n}</b><span class="note">　${KZP[p].r}</span><div class="note" style="color:var(--tx)">${t}</div></div>${b||''}</div>`;
const kzBtn=(k,t,off)=>`<button data-kz="${k}" ${off?'disabled':''} style="padding:6px 12px;min-height:40px;flex:none">${t}</button>`;
function kzBox(c){const K=kzS(),here=c.name===KZH;let t='',h='';if(JOBST.tut===1)return'';
 if(here){
  if(K.s===0){t='割れた街';h=kzRow('grem',K.t.grem?'話を聞きました':'古い住人をまとめている',kzBtn('t:grem','話を聞く'))+kzRow('nadi',K.t.nadi?'話を聞きました':'街を変えたい若い人たちの声を集めている',kzBtn('t:nadi','話を聞く'));}
  else if(K.s===1){t='4つの頼みごと';for(const id in KZJ){const J=KZJ[id],q=PX.klazo.job[id],j=kzJob(id),l=kzLeft(id),u=v=>qtyS(q.res,v),nm=RES[q.res].name;let s,b='';
    if(K.d[id]){s=`${J.b}：終わりました`;if(!K.t[id+'b'])b=kzBtn('b:'+id,'報告する');else s='✓ '+s;}
    else{s=q.to?`${J.b}：石炭を${q.to}へ運ぶ（あと${u(l)}）`:`${J.b}：${nm}を届ける（あと${u(l)}）`;s+=`<span class="note">　報酬 ${q.cr.toLocaleString()}Cr</span>`;
     if(j){const have=INV[q.res]||0;if(q.to)s+=`<br>${j.amt}tを積んでいます。${q.to}に着くと渡せます`;else{s+=`<br>いま${u(have)}`;b=have>=l?kzBtn('g:'+id,'渡す'):kzBtn('g:'+id,'ある分を渡す',have<qtyMin(q.res));}}
     else if(!K.t[id+'a'])b=kzBtn('a:'+id,'話を聞く');else{const w=kzWhy(id);if(w)s+=`<br>${w}`;b=kzBtn('k:'+id,'受ける',!!w);}}
    h+=kzRow(J.w,s,b);}}
  else if(K.s===2){t='空洞の知らせ';h=`<div style="margin:4px 0">街じゅうに警鐘が鳴っています。</div>`+kzBtn('t:find','見に行く');}
  else if(K.s===3){t='広場の集会';h=`<div style="margin:4px 0">広場に、街の人が集まっています。</div>`+kzBtn('t:meet','集会に出る');}
  else{t='大空洞の調査';h=`<div style="margin:4px 0">${K.s===4?'ハルシャの技師ダルマンを訪ねましょう':'ダルマンが、大深度の装備を仕上げています'}</div>`;}
  if(K.s>=1)h+=K.s>=4?kzRow('tiri',K.t.tiri2?'「どうするかは、下を見てから決めてください」':'話があるようです',K.t.tiri2?'':kzBtn('t:tiri2','話を聞く')):kzRow('tiri',K.t.tiri?'「あなたは、どちらの側でもない」':'広場の駐在所にいる',kzBtn('t:tiri','話を聞く'));}
 else if(c.name==='ハルシャ'&&K.s>=4){t='大深度の装備';h=kzRow('daru',K.s===4?'解体場で待っている':'「仕上がったら、すぐ知らせる」',K.s===4?kzBtn('t:daru','話を聞く'):'');}
 else if(K.s===4)return`<div class="note" style="margin-bottom:8px">📖 クラーゾの話の続き：ハルシャの技師ダルマンが待っています</div>`;
 return t?`<div style="border:1px solid rgba(240,162,74,.5);border-radius:10px;padding:8px 10px;margin-bottom:10px;background:rgba(240,162,74,.08)"><div style="color:var(--ac);font-weight:700">📖 街の話：${t}</div>${h}</div>`:'';}
function kzAct(v){const K=kzS(),[a,k]=v.split(':');
 if(a==='t')kzTalk(k,()=>{K.t[k]=1;if(K.s===0&&K.t.grem&&K.t.nadi)K.s=1;else if(k==='find')K.s=3;else if(k==='meet')K.s=4;else if(k==='daru'&&K.s===4)K.s=5;},k==='meet'?'調査を引き受ける':'');
 else if(a==='a')kzTalk(k+'a',()=>{K.t[k+'a']=1;});
 else if(a==='b')kzTalk(k+'b',()=>{K.t[k+'b']=1;if(K.s===1&&Object.keys(KZJ).every(i=>K.d[i]&&K.t[i+'b']))K.s=2;});
 else if(a==='k'){if(!kzWhy(k)){const o=kzOffer(k);takeJob(o);delete JOBST.taken[o.key];saveJobs();toast('依頼を受けました：'+jobTitle(o));}renderCity();}
 else if(a==='g'){const j=kzJob(k),h=j?INV[j.res]||0:0;if(j&&h>0){const n=Math.min(h,j.amt);INV[j.res]-=n;if(INV[j.res]<qtyMin(j.res))delete INV[j.res];saveInv();if(n>=j.amt-.001){finishJob(j,true);toast(`届けました：${j.reward.toLocaleString()}Cr`);}else{K.g[k]=(K.g[k]||0)+n;j.amt=kzLeft(k);saveJobs();toast(`${RES[j.res].name}を${qtyS(j.res,n)}渡しました（あと${qtyS(j.res,j.amt)}）`);}}renderCity();}}
{const r0=renderJobs;renderJobs=function(body,foot,c){const r=r0.apply(this,arguments),h=kzBox(c);if(h){const d=document.createElement('div');d.innerHTML=h;const at=[...body.children].find(e=>/^📖/.test(e.textContent.trim()));body.insertBefore(d,at||body.firstChild);d.querySelectorAll('[data-kz]').forEach(b=>b.onclick=()=>kzAct(b.dataset.kz));}
 return r;};}
