'use strict';
/* ==== チャルカムの章：ドームの会議と、2つの街を回る使者の仕事（作者の決定 2026-12-29） ====
   ・出る所は、クラーゾの章と同じ、街の「依頼」の画面の「街の話」。クラーゾの章を終えると始まる
   ・進み具合は JOBST.chk：s 場面（0 呼ばれている・1 1周目・2 会議2回目・3 2周目・4 帰り道・5 会議3回目・7 終わり）、t 済んだ話、tell 伝え方 {h,v}、amb 帰り道の結果、ask 尋ねたか、k1・k2 サブクエスト（js/chalkam-sub.js）
   ・帰り道の戦いは js/story-fight.js。数字は js/price.js の chalkam
   ・せりふは CHFT。人の名前と役目は CHFP */
const CHFC='チャルカム',CHFH='ハルシャ',CHFV='鉄塔市ヴァラ';
const CHFP={tiri:{n:'ティリアン',r:'チャルカムの駐在官',i:'klazo/tiri'},goet:{n:'ゲーティア',r:'チャルカムの代表'},kiri:{n:'キリエリ',r:'ハルシャの代表'},orva:{n:'オルヴァ',r:'ヴァラの代表'},yona:{n:'ヨナス',r:'ハルシャのギルドの補佐'},tani:{n:'タンイン',r:'錆鉄の長'},ryuk:{n:'リュクナ',r:'ヴァラのギルドの長'},gado:{n:'ガド',r:'灰集め'},roza:{n:'ロザリ',r:'茶店「湖灯」の主人'},zain:{n:'ザイン',r:'土蜘蛛漠族の頭',i:''}};
function chfS(){const k=JOBST.chk=JOBST.chk||{s:0};k.t=k.t||{};k.tell=k.tell||{};return k;}
const chfOn=()=>!!(JOBST.klz&&JOBST.klz.s>=8),chfDone=()=>chfOn()&&!!JOBST.chk&&JOBST.chk.s>=7;
/* せりふ：[人, 文, 出す条件]。人が '' のときは、場面の説明 */
const chfIs=(c,v)=>()=>chfS().tell[c]===v;
const CHFT={
 c1:[['','湖に面した白いドームの会議室。長い机の片側に、協定を広げることに反対する代表たちが、固まって座っている。'],
  ['tiri','「クラーゾで話をまとめた方です。どの街にも属していません」'],
  ['goet','「遠いところをすまない。見てきたことを、順に聞かせてほしい」'],
  ['','高齢の痩せた男が、あなたの話を聞きながら、指で机に線を引いていく。話が終わると、その手が止まった。'],
  ['goet','「クラーゾとの協定で、レアメタルの権益は守られ、値段も保証された。同じ約束に、ハルシャとヴァラにも加わってほしいのだ」'],
  ['','反対の席から、声が上がる。「なぜ値を約束する。鉱脈はこちらの手にあるのだぞ。欲しければ、向こうが頭を下げに来ればいい！」'],
  ['goet','「聞いたとおりだ。この部屋の中さえ、まだ一つではない」'],
  ['goet','「だから頼みたい。どの街の味方でもない君の言葉なら、向こうも聞く。親書を届けて、返事を持ち帰ってほしい。……それでも行ってくれるかね」']],
 c1b:[['goet','「来てくれたか。親書は、ここに用意してある。行ってくれるかね」']],
 c1z:[['','ハルシャとヴァラにあてた、2通の親書を預かった。'],
  ['tiri','「どちらの街から回っても構いません。向こうの言葉を、そのまま覚えて帰ってください」']],
 h1:[['','船の残骸の中の、天井の高い部屋。高齢の女性が親書を読み終え、紙の端で数字を書き足している。'],
  ['kiri','「話は分かりました。では、いくらになるの？ ……その前に、そこのあなた。襟を直しなさい」'],
  ['kiri','「値を保証しろとは、高いまま買い続けろという意味ね。こちらは新しい機械を湖で一度試すのに、書類が山ほど要るのよ。まず、それを減らしなさい」'],
  ['kiri','「それから、魚。あの値では、うちの職人が食べていけません」'],
  ['','帰りぎわ、停めた車両の下から若い女性が顔を出した。部品を指で叩いて、音を確かめている。'],
  ['yona','「いい足回り！ この継ぎ手、うちの船のだよね？ もう出ないんだよ、これ。船の中、奥のほうまで空っぽでさ……あ。今の、聞かなかったことにして！」']],
 v1:[['','炉の熱が残る、鉄張りの部屋。壮健な男が、親書を受け取る前に、窓の下の車両をじっと見ている。'],
  ['orva','「チャルカムの使いか。水売りの言葉は聞き飽きた。……だが、その車両の溶接はいい仕事だ。誰にやらせた」'],
  ['','親書を読み終えると、机の上の鋳物を手に取り、仕上げを確かめながら話し出した。'],
  ['orva','「水の値を握る者が、今度は金属の値も決めるか。よかろう。ならば水の量を紙に書け。炉に金も出せ。ヴァラの鉄には、その値打ちがある」']],
 vr:[['','ギルドの荷さばき場。50代の女性が、積み荷の締め具を1つずつ自分の手で確かめている。'],
  ['ryuk','「代表に会ってきたね。炉に金を出せと言われただろう」'],
  ['ryuk','「あの人は、困っているとは言わないよ。炉のことなら、灰集めに聞きな」']],
 vg:[['','炉の裏の灰置き場。灰をかぶった寡黙な男が、荷車を止める。炉のことを尋ねると、しばらく黙ってから、口を開いた。'],
  ['gado','「……灰が、減った」'],
  ['gado','「火を落とした炉が、三つ。水だ」'],
  ['','ほかにも止まりそうな炉があるのかと聞くと、ガドは一度だけうなずいた。']],
 c2:[['','2度目の会議。ゲーティアが、向かいの椅子をあなたに勧める。'],
  ['goet','「よく戻ってくれた。まず、ハルシャの返事を聞かせてほしい」'],
  ['','キリエリの求めは、手続きを減らすことと、魚の値を下げること。船の部品が残り少ないことは、ヨナスがもらした話で、キリエリは言わなかった。']],
 ha:[['','「高いまま買い続けろという意味ね」。キリエリの言葉を、あなたは一言も変えずに伝えた。'],
  ['','反対の代表が、椅子を鳴らして立ち上がる。「買う側が、値に口を出すのか！」'],
  ['goet','「座ってくれ。向こうの言葉を、そのまま聞きたいと言ったのは私だ」']],
 hb:[['','強い言い方を除いて、求めだけを伝えた。反対の代表たちは、だまって聞いている。'],
  ['goet','「手続きと、魚の値か。それなら話ができる」']],
 hc:[['','ハルシャの船の部品が残り少ないことを、あなたは話した。'],
  ['goet','「そうか。それなら急いだほうがいい。手続きは、すぐに減らそう」'],
  ['','「困っているなら、なおさら値を上げろ！」反対の席から声が飛ぶ。'],
  ['goet','「それはしない」']],
 c2v:[['goet','「次に、ヴァラの返事を」'],
  ['','オルヴァの求めは、水の量を紙に書くことと、炉への投資。水が足りずに炉が三つ止まっていることは、ガドから聞いた話で、オルヴァは言わなかった。']],
 va:[['','「水の値を握る者が、今度は金属の値も決めるか」。オルヴァの言葉を、あなたはそのまま伝えた。'],
  ['','「水を売ってやっているのは、こちらだぞ！」反対の代表たちが、口々に怒鳴る。'],
  ['goet','「静かに。……言いにくいことを、よく伝えてくれた」']],
 vb:[['','強い言い方を除いて、求めだけを伝えた。部屋は静かなままだ。'],
  ['goet','「水の量と、炉への投資。分かった」']],
 vc:[['','水が足りずに炉が三つ止まっていることを、あなたは話した。'],
  ['goet','「三つもか。それは、向こうからは言えまい。水の量は、多めに書いておこう」'],
  ['','「困っているなら、なおさら値を上げろ！」反対の席から声が飛ぶ。',()=>chfS().tell.h!=='c'],
  ['','「水を止めれば、鉄も安くなるではないか」反対の席から、低い声がした。',()=>chfS().tell.h==='c'],
  ['goet','「それはしない」']],
 c2z:[['goet','「手続きは減らそう。水の量も紙に書く。これを持って、もう一度行ってくれ」'],
  ['','新しい親書を受け取った。先にハルシャ、次にヴァラで署名をもらい、この部屋へ持ち帰る。']],
 h2:[['','キリエリは親書を受け取ると、声に出さずに数を足し合わせていく。'],
  ['kiri','「私の言ったことが、そのまま書いてあるわね。使者を替えずに済みそうです」',chfIs('h','a')],
  ['kiri','「私は、もっと強く言ったはずですよ。次からは、言ったとおりに伝えなさい」',chfIs('h','b')],
  ['kiri','「船の部品のことを、話したのね。……ヨナスには、あとで言って聞かせます」',chfIs('h','c')],
  ['kiri','「書類は三枚まで。魚の値も下がる。……いいでしょう。書く物を貸して」'],
  ['','署名の前に、キリエリは自分の袖口を直した。親書に、1つ目の署名が入った。']],
 v2:[['','オルヴァは立ったまま親書を読む。指が、水の量を書いた行で止まった。'],
  ['orva','「俺の言葉を、曲げずに運んだようだな」',chfIs('v','a')],
  ['orva','「会議は静かだったと聞いた。俺の言い方を、直して伝えただろう。次は直すな」',chfIs('v','b')],
  ['orva','「炉のことを話したな。誰に聞いた。……いや、いい。事実だ」',chfIs('v','c')],
  ['orva','「水の量が書いてあるな。工房への金もだ。これならいい。署名する」']],
 vr2:[['','出発の前に、リュクナがあなたの車両の荷台へ上がり、締め具を順に引いていく。'],
  ['ryuk','「締め具が一つ甘い。直しておいたよ。帰り道は気をつけな」']],
 c3:[['','3度目の会議。2つの街の署名が入った親書を、机の上に置く。'],
  ['','「約束すれば、もう値を上げられんのだぞ！」'],
  ['goet','「二つの街が署名した。反対の者は、今ここで名乗ってくれ」'],
  ['','だれも立たない。'],
  ['goet','「……いないな。では、成立だ」'],
  ['','ハルシャは、新しい機械を試す手続きが軽くなり、湖の収穫物を安く買える。ヴァラは、水の供給量と工房への投資を約束された。チャルカムからヴァラへ水を運ぶ仕事が、決まった運び賃で毎日出るようになる。チャルカムは、レアメタルの値段の約束を2つの街へ広げた。'],
  ['goet','「君の働きだ。三つの街の間で重要な品を運ぶ料金も、今日から上げる」']],
 out:[['','ドームの外。人のいない岸まで歩いてから、ティリアンが足を止めた。'],
  ['tiri','「あの襲撃は、漠族ではありません。装甲は、漠族の残骸から取った物でした。乗っていたのは、あなたと同じ運び屋です」'],
  ['tiri','「雇ったのは、協定に反対する者たちです。三つの街の、どこにもいました」'],
  ['tiri','「あなたが通る道と日を知っていた者は、多くありません。ゲーティアも、その一人です。……証拠はありません」'],
  ['','呼ばれて部屋へ戻ると、ゲーティアが1人で待っていた。机に線を引く指は、止まっている。']],
 ask:[['','襲撃の日と道を知っていたかと、あなたは尋ねた。'],
  ['goet','「知っていた。道を決めたのは私だ」'],
  ['goet','「私ではない。疑うのなら、君が調べてくれ。雇った者の名が分かったら、教えてほしい」']],
 mum:[['','あなたは、襲撃のことを何も言わなかった。ゲーティアも、聞かなかった。'],
  ['','廊下で、ティリアンが待っていた。'],
  ['tiri','「私が動けば目立ちます。代わりに調べてもらえませんか」']],
 sena:[['','帰る前に、ゲーティアが封をした手紙を差し出した。'],
  ['goet','「セナという学者がいる。昔、同じ師に学んだ仲だ。会うなら、この紹介状を見せるといい」']]};
const CHFTT={c1:'ドームの会議',c1b:'ドームの会議',c1z:'2通の親書',h1:'ハルシャの返事',v1:'ヴァラの返事',vr:'リュクナの話',vg:'灰集めの話',c2:'2度目の会議',ha:'2度目の会議',hb:'2度目の会議',hc:'2度目の会議',c2v:'2度目の会議',va:'2度目の会議',vb:'2度目の会議',vc:'2度目の会議',c2z:'2度目の会議',h2:'1つ目の署名',v2:'2つ目の署名',vr2:'出発の前に',c3:'3度目の会議',out:'湖の岸で',ask:'ゲーティアの答え',mum:'ティリアンの頼み',sena:'紹介状'};
/* ---- 話の画面 ---- 人の絵は img/chalkam。絵のない人は、名前だけ */
const chfImg=(p,w)=>{const i=CHFP[p].i;return i===''?'':`<img src="img/${i||'chalkam/'+p}.webp" alt="${CHFP[p].n}" style="width:${w}px;height:${w}px;flex:none;border-radius:10px;border:1px solid rgba(240,162,74,.45);object-fit:cover;background:#4a4743">`;};
function chfText(k){const w=innerWidth<600?56:84;let last='',h=`<div style="color:var(--ac);font-weight:700;margin-bottom:8px">📖 ${CHFTT[k]}</div>`;
 for(const[p,t,when]of CHFT[k]){if(when&&!when())continue;const g=p&&chfImg(p,w);if(!p)h+=`<div style="color:var(--dim);line-height:1.8;margin:0 0 12px">${t}</div>`;else h+=`<div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:12px">${!g?'':p===last?`<div style="width:${w}px;flex:none"></div>`:g}<div style="flex:1;min-width:0;line-height:1.8">${p===last?'':`<div style="color:var(--ac);font-weight:700">${CHFP[p].n}<span class="note">　${CHFP[p].r}</span></div>`}${t}</div></div>`;last=p;}return h;}
// 話を出す所。街では「依頼」の画面、荒野では CHFW（js/chalkam-sub.js）
let chfBox=()=>[document.getElementById('cyBody'),document.getElementById('cyFoot')],chfBack=()=>{CITYUI.page='job';renderCity();};
// next(選んだ印) が true を返すと、次の話を自分で出したことにする。B＝[[印, ボタンの文字],…]
function chfTalk(k,next,B){const[body,foot]=chfBox();B=B||[['','続ける']];if(k)body.innerHTML=chfText(k);body.scrollTop=0;foot.innerHTML=`<div style="display:grid;gap:8px;flex:1">${B.map(([v,t])=>`<button data-ckn="${v}" style="min-height:44px;margin:0">${t}</button>`).join('')}</div>`;
 foot.querySelectorAll('[data-ckn]').forEach(b=>b.onclick=()=>{const r=next&&next(b.dataset.ckn);saveJobs();if(!r)chfBack();});}
// 続けて出す。[[話, 終わりにすること],…]
const chfChain=(L,end)=>{const go=i=>{if(i>=L.length){end&&end();return false;}const[k,f]=L[i];chfTalk(k,()=>{f&&f();return go(i+1);});return true;};return go(0);};
/* ---- 話の中身 ---- */
const chfRep=(c,v)=>{const q=v>0?1:-1;addRep(c,v);return`${c}の信用が${q>0?'上がりました':'下がりました'}`;};
function chfTell(c,v){const K=chfS(),P=PX.chalkam.tell;K.tell[c]=v;const city=c==='h'?CHFH:CHFV;toast(v==='a'?chfRep(city,P):v==='b'?chfRep(CHFC,P):chfRep(city,-P));}
const CHFW3=[['a','言われたとおりに伝える'],['b','言い方をやわらげて伝える'],['c','困っている事情も明かす']];
function chfPay(){const P=PX.chalkam;CR+=P.pay;saveCr();for(const c of[CHFC,CHFH,CHFV])addRep(c,P.rep);toast(`報酬 ${P.pay.toLocaleString()}Cr を受け取りました。3つの街の信用が上がりました`);}
const CHFA={
 c1:()=>{const K=chfS(),yes=v=>{K.t.c1=1;if(v!=='y')return false;chfTalk('c1z',()=>{K.s=1;});return true;};chfTalk(K.t.c1?'c1b':'c1',yes,[['y','引き受ける'],['n','今はやめておく']]);},
 h1:()=>chfTalk('h1',()=>{chfS().t.h1=1;chfTurn();}),v1:()=>chfTalk('v1',()=>{chfS().t.v1=1;}),vr:()=>chfTalk('vr',()=>{chfS().t.vr=1;}),vg:()=>chfTalk('vg',()=>{chfS().t.vg=1;chfTurn();}),
 c2:()=>chfTalk('c2',h=>{chfTell('h',h);chfTalk('h'+h,()=>{chfTalk('c2v',v=>{chfTell('v',v);return chfChain([['v'+v],['c2z']],()=>{chfS().s=3;});},CHFW3);return true;});return true;},CHFW3),
 h2:()=>chfTalk('h2',()=>{chfS().t.h2=1;}),v2:()=>chfTalk('v2',()=>{chfS().t.v2=1;chfTalk('vr2',()=>{chfS().s=4;});return true;}),
 c3:()=>chfTalk('c3',()=>{chfTalk('out',v=>{chfS().ask=v==='y'?1:0;return chfChain([[v==='y'?'ask':'mum'],['sena']],()=>{const K=chfS();K.s=7;K.day=Math.floor(dayNow());K.k1={s:1};chfPay();});},[['y','ゲーティアに尋ねる'],['n','何も言わない']]);return true;})};
function chfTurn(){const K=chfS();if(K.s===1&&K.t.h1&&K.t.vg)K.s=2;}
/* ---- 「依頼」の画面に足す ---- */
const chfRow=(p,t,b)=>`<div style="display:flex;gap:10px;align-items:center;margin-top:8px">${chfImg(p,56)}<div style="flex:1;min-width:0"><b>${CHFP[p].n}</b><span class="note">　${CHFP[p].r}</span><div class="note" style="color:var(--tx)">${t}</div></div>${b||''}</div>`;
const chfBtn=(k,t,off)=>`<button data-ck="${k}" ${off?'disabled':''} style="padding:6px 12px;min-height:44px;flex:none">${t}</button>`;
const chfFrame=(t,h)=>`<div style="border:1px solid rgba(240,162,74,.5);border-radius:10px;padding:8px 10px;margin-bottom:10px;background:rgba(240,162,74,.08)"><div style="color:var(--ac);font-weight:700">📖 街の話：${t}</div>${h}</div>`;
function chfMain(c){const K=chfS(),n=c.name,T=K.t,talk='話を聞く';
 if(K.s===0)return n===CHFC?chfFrame('ドームの会議',chfRow('tiri',T.c1?'「親書の話なら、いつでも受けられます」':'「代表が、クラーゾの話を直接聞きたいそうです」',chfBtn('c1','会議に出る'))):'>チャルカムのドームで、代表が待っています';
 if(K.s===1){if(n===CHFH&&!T.h1)return chfFrame('親書を届ける',chfRow('kiri','船の残骸の中の部屋にいる',chfBtn('h1','親書を渡す')));
  if(n===CHFV&&!T.vg)return chfFrame(T.v1?'炉のこと':'親書を届ける',!T.v1?chfRow('orva','炉を見下ろす部屋にいる',chfBtn('v1','親書を渡す')):!T.vr?chfRow('ryuk','荷さばき場にいる',chfBtn('vr',talk)):chfRow('gado','炉の裏の灰置き場にいる',chfBtn('vg',talk)));
  return'>'+(T.h1?'':'ハルシャの代表に親書を届けましょう')+(!T.h1&&!T.vg?'。':'')+(T.vg?'':T.v1?'ヴァラで、炉のことを聞きましょう':'ヴァラの代表に親書を届けましょう');}
 if(K.s===2)return n===CHFC?chfFrame('2度目の会議',chfRow('goet','2つの街の返事を待っている',chfBtn('c2','会議に出る'))):'>2つの街の返事を、チャルカムの会議に伝えましょう';
 if(K.s===3)return!T.h2?n===CHFH?chfFrame('1つ目の署名',chfRow('kiri','新しい親書を待っている',chfBtn('h2','親書を渡す'))):'>新しい親書を、先にハルシャへ届けましょう':n===CHFV?chfFrame('2つ目の署名',chfRow('orva','新しい親書を待っている',chfBtn('v2','親書を渡す'))):'>ハルシャの署名をもらいました。次はヴァラへ届けましょう';
 if(K.s===4)return n===CHFC?chfFrame('3度目の会議',chfRow('tiri','「代表がそろうまで、少し時間があります。街の外を一回りしてきてください」')):'>2つの署名がそろいました。チャルカムへ持ち帰りましょう';
 if(K.s===5)return n===CHFC?chfFrame('3度目の会議',chfRow('goet','親書を待っている',chfBtn('c3','親書を渡す'))):'>署名のそろった親書を、チャルカムの会議へ届けましょう';
 return'';}
let chfSubs=()=>[]; // サブクエストの欄（js/chalkam-sub.js）
function chfHtml(c){if(!chfOn()||JOBST.tut===1)return'';return[chfMain(c),...chfSubs(c)].filter(Boolean).map(h=>h[0]==='>'?`<div class="note" style="margin-bottom:8px">📖 話の続き：${h.slice(1)}</div>`:h).join('');}
{const r0=renderJobs;renderJobs=function(body,foot,c){const r=r0.apply(this,arguments),h=chfHtml(c);if(h){const d=document.createElement('div');d.innerHTML=h;const at=[...body.children].find(e=>/^📖/.test(e.textContent.trim()));body.insertBefore(d,at||body.firstChild);d.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{const f=CHFA[b.dataset.ck];if(f)f();});}
 return r;};}
/* ---- 協定のあと ---- 湖の収穫物はハルシャで安くなる。チャルカムでは、ヴァラへ水を運ぶ依頼が毎日出る。三つの街の間では、運び賃の高い「重要資源」の仕事が出る */
{const p0=priceAt;priceAt=function(city,k){const p=p0.apply(this,arguments),q=PX.chalkam.low[city];return p!=null&&q&&q[k]&&chfDone()?Math.max(1,Math.round(p*q[k])):p;};
 const CHFG={[CHFC]:['レアメタルの箱','封をした鉱石の見本'],[CHFH]:['新しい機械の部品','試作の計器'],[CHFV]:['鋳物の部品','合金の軸受け']};
 const o0=offers;offers=function(city){const L=o0.apply(this,arguments);if(!CHFG[city.name]||!chfDone())return L;const P=PX.chalkam.vital,day=Math.floor(dayNow()),R=rng(((day*9973+city.name.length*131+(city.x|0))%2147483646+2147483646)%2147483646+1),D=Object.keys(CHFG).filter(n=>n!==city.name);
  D.slice().reverse().forEach((n,i)=>{const key=city.name+':'+day+':vital'+i;if(R()>P.day||JOBST.taken[key])return;const to=cityByName(n);if(!to)return;const a=1+((R()*4)|0)/2,km=Math.hypot(to.x-city.x,to.z-city.z)/1000,G=CHFG[city.name];L.unshift({type:'deliver',size:'small',amt:a,to:n,what:'重要資源：'+G[(R()*G.length)|0],urg:false,days:0,reward:Math.round((PX.job.small[0]+km*PX.job.small[1]*a)*P.mul*EC.mul[guildRank()]*(1+repOf(city.name)/200)/10)*10,key,from:city.name});});
  if(city.name===CHFC){const to=cityByName(CHFV),W=PX.chalkam.water;if(to)W.amt.slice().reverse().forEach((a,i)=>{const key=city.name+':'+day+':mizu'+i,km=Math.hypot(to.x-city.x,to.z-city.z)/1000;if(!JOBST.taken[key])L.unshift({type:'deliver',size:'liquid',amt:a,to:CHFV,what:'飲み水',urg:false,days:0,reward:Math.round((PX.job.liquid[0]+km*PX.job.liquid[1]*a)*Math.max(W.mul,EC.mul[guildRank()]*(1+repOf(city.name)/200))/10)*10,key,from:city.name});});}return L;};}
