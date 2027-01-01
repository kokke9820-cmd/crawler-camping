'use strict';
/* ==== ノート：大事な言葉・行い・分かったことを、話ごとと人ごとにまとめる（作者 2026-12-31「案１と案２を並行して実装し、それぞれの大枠の議題と個別の言動を確認できるようにする。」） ====
   ・載せる物は NTE に [話の名前]:{t:議題, e:[…]} と書く。会話を見終えると、その話の分が自動で載る。新しい章を足したら、ここにも足す（足し忘れは ntMiss() で分かる）
     ['q',人,'せりふの初めの部分']＝言葉（文は会話のデータから取るので、直しは会話の側だけでよい）／['a',人,'した事']＝行い／['f','分かったこと',出す条件]
   ・覚えておくのは JOBST.note：h＝見終えた話 [時刻, 場所]、s＝もう読んだ話。この仕組みができる前に見た話は、進み具合から補う（ntBack。日と場所は出さない）
   ・まだ聞いていない話や、会っていない人は出さない
   ・開いている間は、旅の時間を止める */
const NOTEB={on:0,v:'t',t:'',p:'',d:0,el:null,back:null},NTP={rit2:'rita',rojin:'seng'},ntId=p=>NTP[p]||p; // 同じ人の別の印を1人にまとめる
const NTE={
 fg3:{t:'first',e:[['q','rita','「道は、あたしが無線で']]},
 fm:{t:'first',e:[['q','daru','「戻ったら、走っていて'],['a','daru','貸し出す車のエンジンと足回りを組み直した']]},
 fh:{t:'first',e:[['a','hako','燃料を分けた礼に、保存食をくれた']]},
 fd:{t:'first',e:[['a','rojin','郵便を受け取り、ハルシャへの返事と部品の箱を預けた']]},
 fe:{t:'first',e:[['q','rita','「おかえり']]},
 ft:{t:'first',e:[['q','rita','「借金は、ここの'],['f','ショベルと鉱石箱があれば、掘って売れる。鉄と銅は、鉄塔市ヴァラがいちばん高く買う']]},
 fz:{t:'first',e:[['a','daru','新しい浄水器を、1台だけ半額で譲ると約束した']]},
 grem:{t:'klz',e:[['q','grem','「若い連中は'],['q','grem','「それか。昔の崩落']]},
 nadi:{t:'klz',e:[['q','nadi','「父さんは鉱夫だった'],['q','nadi','「わたしたちは、チャルカムと組んで']]},
 tiri:{t:'klz',e:[['q','tiri','「もちろん、チャルカムは'],['q','tiri','「あなたは、どちらの側でもない']]},
 g1a:{t:'klz',e:[['q','grem','「ヴァラの炉は']]},
 g1b:{t:'klz',e:[['q','grem','「白い手の話、信じたか'],['f','「白い手」は、深く掘らせないためにグレムが使っている話']]},
 g2a:{t:'klz',e:[['q','grem','「外から借りればいい']]},
 g2b:{t:'klz',e:[['q','grem','「見たか。誰にも言うな'],['f','クラーゾの帳簿は、赤い字ばかり']]},
 n1a:{t:'klz',e:[['q','nadi','「ここでは、食べる物は']]},
 n1b:{t:'klz',e:[['q','nadi','「グレムにも同じことを']]},
 n2a:{t:'klz',e:[['q','nadi','「ハルシャの機械も']]},
 n2b:{t:'klz',e:[['q','nadi','「若い子たちが、白い手なんか']]},
 find:{t:'klz',e:[['a','grem','全員を上がらせ、広場に人を集めた'],['f','若い鉱夫たちが掘った先に、大きな空洞とレアメタルが見つかった。奥で何か音がした']]},
 meet:{t:'klz',e:[['q','grem','「穴はふさぐ'],['q','nadi','「ふさいで、また白い手'],['q','tiri','「……どちらの言い分にも'],['a','grem','報酬を街から出すと決めた']]},
 tiri2:{t:'klz',e:[['q','tiri','「調査の結果を、集会の前に'],['q','tiri','「チャルカムの利益になる']]},
 daru:{t:'klz',e:[['q','daru','「なぜただかって'],['a','daru','大深度の装備とスーツを、調査の間ただで貸した']]},
 told:{t:'klz',e:[['a','tiri','集会の前に結果を聞き、水の技師を2人、その夜のうちに呼んだ'],['q','tiri','「集会では、私は何も']]},
 meet2:{t:'klz',e:[['q','nadi','「……これ、父さんの字だ'],['q','grem','「一度は止めた'],['q','tiri','「買い手の街も同じです'],['q','nadi','「誰も本当のことを'],['f','ナディの父は、崩落の前に「これ以上は掘るな」と報告していた'],['f','壁の白い手の絵は、昔の人が道を閉じたことを伝える警告だった']]},
 pact:{t:'klz',e:[['q','grem','「街は苦しい'],['q','nadi','「それから、約束を1つ'],['a','grem','採掘を止める約束に、名を書いた'],['a','daru','柱を傷めない掘り方を、ハルシャが売ると約束した'],['a','tiri','採掘の帳簿だけを見て、街の決め事には口を出さないと約束した'],['f','レアメタルを少しずつ掘り、もうけは空気と水の設備に使う']]},
 stone:{t:'klz',e:[['f','広場の碑に、亡くなった人の名前と、掘るのを止める約束が刻まれている']]},
 c1:{t:'pact',e:[['q','goet','「クラーゾとの協定で'],['q','goet','「だから頼みたい'],['f','チャルカムの代表の中に、協定を広げることに反対する者たちがいる']]},
 c1z:{t:'pact',e:[['q','tiri','「どちらの街から回っても']]},
 h1:{t:'pact',e:[['q','kiri','「値を保証しろとは'],['q','kiri','「それから、魚'],['q','yona','「いい足回り'],['f','ハルシャの求め：書類を減らすこと、魚を増やすこと'],['f','ハルシャの船の部品は、もう残り少ない（ヨナスがもらした話）']]},
 v1:{t:'pact',e:[['q','orva','「水の値を握る者が'],['f','ヴァラの求め：水の量を紙に書くこと、炉に金を出すこと']]},
 vr:{t:'pact',e:[['q','ryuk','「あの人は、困っているとは']]},
 vg:{t:'pact',e:[['q','gado','「火を落とした炉が'],['f','ヴァラでは、水が足りずに炉が三つ止まっている（ガドの話）']]},
 ha:{t:'pact',e:[['q','goet','「座ってくれ'],['f','あなたは、キリエリの言葉を、一言も変えずに会議へ伝えた']]},
 hb:{t:'pact',e:[['f','あなたは、キリエリの求めを、言い方をやわらげて会議へ伝えた']]},
 hc:{t:'pact',e:[['q','goet','「そうか。それなら急いだ'],['f','あなたは、ハルシャの部品が残り少ないことを、会議で明かした']]},
 va:{t:'pact',e:[['q','goet','「静かに。'],['f','あなたは、オルヴァの言葉を、そのまま会議へ伝えた']]},
 vb:{t:'pact',e:[['f','あなたは、オルヴァの求めを、言い方をやわらげて会議へ伝えた']]},
 vc:{t:'pact',e:[['q','goet','「三つもか'],['f','あなたは、ヴァラの炉が三つ止まっていることを、会議で明かした']]},
 c2z:{t:'pact',e:[['q','goet','「手続きは減らそう'],['f','新しい親書は、先にハルシャ、次にヴァラで署名をもらう']]},
 h2:{t:'pact',e:[['q','kiri','「私の言ったことが'],['q','kiri','「私は、もっと強く'],['q','kiri','「船の部品のことを'],['a','kiri','親書に、1つ目の署名を入れた']]},
 v2:{t:'pact',e:[['q','orva','「俺の言葉を'],['q','orva','「会議は静かだった'],['q','orva','「炉のことを話したな'],['a','orva','水の量と工房への金を確かめて、署名した']]},
 vr2:{t:'pact',e:[['a','ryuk','車両の締め具を直してくれた']]},
 c3:{t:'pact',e:[['q','goet','「二つの街が署名した'],['a','goet','協定の成立を告げ、三つの街の間で重要な品を運ぶ料金を上げた'],['f','ハルシャ：手続きが軽くなり、湖の収穫物が毎日届く'],['f','ヴァラ：水の量と、工房への投資を約束された'],['f','チャルカム：レアメタルの値段の約束を、2つの街へ広げた']]},
 out:{t:'k1',e:[['q','tiri','「あの襲撃は'],['q','tiri','「雇ったのは'],['q','tiri','「あなたが通る道と日を']]},
 ask:{t:'k1',e:[['q','goet','「知っていた。道を'],['q','goet','「私ではない']]},
 mum:{t:'k1',e:[['q','tiri','「私が動けば目立ちます'],['f','あなたは、襲撃のことを、ゲーティアには尋ねなかった']]},
 k1a:{t:'k1',e:[['q','roza','「それでね、聞きに来たのは']]},
 k1b:{t:'k1',e:[['q','masi','「荷が来なくなって']]},
 k1c:{t:'k1',e:[['q','masi','「返す言葉がない'],['a','masi','支払いの控えを渡した'],['f','金の出どころは、協定に反対した三つの街の代表たち。ゲーティアの名前はない']]},
 k1d:{t:'k1',e:[['q','masi','「……借りができた'],['a','masi','支払いの控えを渡した'],['f','金の出どころは、協定に反対した三つの街の代表たち。ゲーティアの名前はない']]},
 k1g:{t:'k1',e:[['q','goet','「名前は、私が預かる'],['f','道と日を反対派へ伝えた者は、まだ分からない']]},
 k1t:{t:'k1',e:[['q','tiri','「ゲーティアの名前は'],['a','tiri','支払いの控えの写しを、隠して残した'],['f','道と日を反対派へ伝えた者は、まだ分からない']]},
 y1:{t:'k2',e:[['q','yona','「荒野に、大きな輸送船'],['a','tani','直したばかりの継ぎ手を、何も言わずにくれた']]},
 z1:{t:'k2',e:[['q','zain','「……手入れはしてあるな'],['f','土蜘蛛漠族の壊れた車両から、装甲を剥がしていった者がいる（ザインの話）']]},
 z2:{t:'k2',e:[['q','zain','「先代が急に'],['a','zain','水と食べ物が全部の小屋に届くまで見ていた'],['f','船の部品は、船首の下と、船腹と、船尾にある']]},
 y2:{t:'k2',e:[['q','zain','「通るときは'],['a','zain','最後の1箱を、荷台へ載せた']]},
 y3:{t:'k2',e:[['q','kiri','「部品がもうないことを']]},
 sena:{t:'sen',e:[['q','goet','「セナという学者がいる']]},
 n1:{t:'sen',e:[['q','rita','「昔は、どの街にも住まずに'],['q','rita','「あたしは、街の中で育った'],['a','rita','ギルドの受付を後輩に任せて、車両に乗った']]},
 n2:{t:'sen',e:[['q','seng','「頼みがある']]},
 n3:{t:'sen',e:[['q','rit2','「この絵、昔の人が']]},
 n4:{t:'sen',e:[['q','seng','「石の中に、記録の部品'],['q','seng','「4つの大きな遺跡'],['q','rit2','「何の信号なのか'],['f','リタの耳飾りに、欠けた信号が残っている']]},
 n5a:{t:'sen',e:[['q','shik','「武器を下ろせ']]},
 n5b:{t:'sen',e:[['a','shik','記録を探し終えるまで見張り、撃たずに通した']]},
 n6:{t:'sen',e:[['q','seng','「この信号は、2人で'],['q','seng','「だが、これだけでは'],['q','seng','「ヴェガを調べるといい'],['q','rit2','「この耳飾りを最初に'],['f','4つの遺跡の記録で、信号は初めから終わりまでつながった'],['f','外で使うには、足りない部品が要る。谷の遺跡と青い塔から、似た物が出ている']]}};
const NTNO=new Set(['fg1','fg2','c1b','c2','c2v']); // 載せる物のない話（続きの話に入っている）
/* 議題：n 名前、a 大枠の議題、s 今の進み具合 → [今すること, 行き先の名前か場所]。済んだら null */
const ntC=n=>cityByName(n),NTT={
 first:{n:'最初の仕事',a:'流れ者ギルドの見習いになり、郵便を1つ届けて帰る',s:()=>{const F=JOBST.fst||{},j=JOBST.active.find(j=>j.tut);return JOBST.tut===3?null:JOBST.tut===2?['ハルシャのギルドへ戻る',MAP.cities[0]]:j?[`${j.to}へ荷を届ける`,ntC(j.to)]:F.s===1?[`${TUTTO}で返事を受け取る`,ntC(TUTTO)]:['ギルドで話を聞く',MAP.cities[0]];}},
 klz:{n:'クラーゾの大空洞',a:'もっと深く掘るか、ふさぐか。古い住人と新しい住人が、争っている',s:()=>{const K=kzS(),c=ntC(KZH),n=Object.keys(KZJ).filter(i=>K.d[i]&&K.t[i+'b']).length;return K.s>=8?null:[['グレムとナディの、両方の話を聞く',c],[`4つの頼みごとを片づける（${n}／4）`,c],['クラーゾで何が起きたかを見に行く',c],['広場の集会に出る',c],['ハルシャの技師ダルマンを訪ねる',ntC('ハルシャ')],['ダルマンから、大深度の装備を借りる',ntC('ハルシャ')],kzDone()?['調べた結果を、広場の集会で話す',c]:['円盤で大空洞へ降りて、調べる',c],['話し合いに出る',c]][K.s];}},
 pact:{n:'三つの街の協定',a:'値段の約束に、ハルシャとヴァラにも加わってもらえるか',s:()=>{const K=chfS(),T=K.t,C=ntC(CHFC),H=ntC(CHFH),V=ntC(CHFV);return K.s>=7?null:K.s===0?['会議で、親書の話を受けるか決める',C]:K.s===1?(!T.h1?['ハルシャの代表に、親書を渡す'+(T.vg?'':'（ヴァラが先でもよい）'),H]:T.v1?['ヴァラで、炉のことを聞く',V]:['ヴァラの代表に、親書を渡す',V]):K.s===2?['2つの街の返事を、会議に伝える',C]:K.s===3?(T.h2?['ヴァラの署名をもらう',V]:['新しい親書を、先にハルシャへ届ける',H]):['署名のそろった親書を、会議へ届ける',C];}},
 k1:{n:'襲撃の雇い主',a:'親書を運ぶ車両を襲わせたのは、だれか',s:()=>{const a=chfK1(),C=ntC(CHFC);return a.s>=4?null:[['チャルカムで話を聞く',C],['茶店「湖灯」で、話を聞く',C],['船着場の裏で、運び屋に会う',C],[`支払いの控えを、${chfS().ask?'ゲーティア':'ティリアン'}に見せる`,C]][a.s];}},
 k2:{n:'ヨナスの大仕事',a:'ハルシャの船の部品の代わりを、荒野の輸送船の残骸で探す',s:()=>{const b=chfK2(),p=TRS.s?trsW(0,0,0):null,w=p&&{x:p[0],z:p[2]};return b.s>=5?null:b.s===4?['見つけた部品を、キリエリへ持ち帰る',ntC(CHFH)]:b.s===3?['残骸で、部品を探す',w]:b.s===2?[`土蜘蛛漠族へ届ける：${chfGift()}`,w]:['輸送船の残骸へ行く',w];}},
 sen:{n:'遺跡の信号',a:'リタの耳飾りに残った信号は、何なのか',s:()=>{const S=JOBST.sen||{s:0},D=ntC(SND_);if(S.s>=4)return null;if(!S.s)return['ハルシャのギルドの前で、リタに会う',ntC(CHFH)];if(S.s===1)return['ゲーティアの紹介状を、セナに渡す',D];if(S.s===2)return snOre()?['レアメタルを、セナに届ける',D]:[`クラーゾの大空洞で、レアメタルを${PX.sena.ore}t掘る`,ntC(KZH)];return snAll()?['4つの記録を、セナに渡す',D]:[`4つの大きな遺跡で、信号の記録を集める（${mkRn()}／4）`,S.ser===2?null:snC()];}}};
/* ---- 覚える ---- */
const ntS=()=>{const n=JOBST.note=JOBST.note||{};n.h=n.h||{};n.s=n.s||{};return n;};
{const e0=tlkEnd;tlkEnd=function(){const o=TLK.T;if(o&&!o.done&&!BUILDMODE&&NTE[o.k]){const n=ntS();if(!n.h[o.k]||!n.h[o.k][0]){n.h[o.k]=[Math.max(1,Math.round(gameMin)),CITYUI.open&&CITYUI.city?CITYUI.city.name:DPZ.on?'大空洞':'荒野'];delete n.s[o.k];}}return e0.apply(this,arguments);};}
// この仕組みの前に見た話を、進み具合から補う
function ntBack(){const n=ntS(),A=(...k)=>k.forEach(k=>{if(NTE[k]&&!n.h[k]){n.h[k]=[0,''];n.s[k]=1;}}),F=JOBST.fst,K=JOBST.klz,C=JOBST.chk,S=JOBST.sen;
 if(F&&JOBST.tut){A('fg3','fm');if(F.s===2)A('fd');if(F.th)A('fh');if(F.s===2&&JOBST.tut===3)A('fe','ft','fz');}
 if(K&&K.t)for(const k in K.t)if(K.t[k])A(k);
 if(C){const T=C.t||{},t=C.tell||{};for(const k of['c1','h1','v1','vr','vg','h2','v2'])if(T[k])A(k);if(C.s>=1)A('c1z');if(C.s>=3){A('c2z');if(t.h)A('h'+t.h);if(t.v)A('v'+t.v);}if(C.s>=4)A('vr2');if(C.s>=7)A('c3','out',C.ask?'ask':'mum','sena');
  const a=C.k1||{},b=C.k2||{};if(a.s>=2)A('k1a');if(a.s>=3)A('k1b',a.sp?'k1d':'k1c');if(a.s>=4)A(C.ask?'k1g':'k1t');if(b.s>=1)A('y1');if(b.s>=2)A('z1');if(b.s>=3)A('z2');if(b.s>=5)A('y3');}
 if(S){if(S.s>=1)A('n1');if(S.s>=2)A('n2');if(S.s>=3)A('n4');if(S.ser&&!S.war)A('n5a');if(S.ser===2&&!S.war)A('n5b');if(S.s>=4)A('n6');}}
// 点検：載せ忘れた話と、会話のデータに見つからない言葉
const ntMiss=()=>{const L=[];for(const k of[...Object.keys(CHFT),...Object.keys(KZT)])if(!NTE[k]&&!NTNO.has(k))L.push('載せていない話 '+k);for(const k in NTE){if(!NTT[NTE[k].t])L.push('議題がない '+k);for(const e of NTE[k].e)if(e[0]==='q'&&!ntSrc(k).some(l=>l[0]===e[1]&&l[1].startsWith(e[2])))L.push('言葉がない '+k+' '+e[2]);}return L;};
/* ---- 並べる ---- 話1つ＝{k, t:議題, m:時刻, w:場所, e:[{y:種類, p:人, x:文}]} 新しい順 */
const ntSrc=k=>CHFT[k]||KZT[k]||[],ntWho=p=>CHFP[p]||KZP[p],ntImg=p=>{const c=CHFP[p];if(c&&c.i==='')return'';return'img/'+(c&&c.i||(c?'chalkam/':'klazo/')+p)+'.webp';};
function ntList(){const n=ntS(),O=Object.keys(NTE);return O.filter(k=>n.h[k]).map(k=>({k,i:O.indexOf(k),t:NTE[k].t,m:n.h[k][0],w:n.h[k][1],nw:!n.s[k],e:NTE[k].e.map(e=>{if(e[0]==='q'){const l=ntSrc(k).find(l=>l[0]===e[1]&&l[1].startsWith(e[2])&&(!l[2]||l[2]()));return l&&{y:'q',p:ntId(e[1]),x:l[1]};}return e[0]==='a'?{y:'a',p:ntId(e[1]),x:e[2]}:!e[2]||e[2]()?{y:'f',x:e[1]}:null;}).filter(Boolean)})).sort((a,b)=>a.m&&b.m&&a.m!==b.m?b.m-a.m:(b.m?1:0)-(a.m?1:0)||b.i-a.i);}
const ntName=p=>p==='seng'&&!ntS().h.n2?ntWho('rojin'):ntWho(p); // 名乗るまでは「老人」
/* ---- 画面 ---- */
{const s=document.createElement('style');s.textContent=`
#nt{position:fixed;inset:0;z-index:62;display:none;box-sizing:border-box;padding:max(22px,env(safe-area-inset-top)) max(26px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(26px,env(safe-area-inset-left));background:rgba(14,11,9,.8);color:#241a10;font-size:17px;line-height:1.65;outline:none}
#nt .bk{position:relative;height:100%;max-width:1240px;margin:0 auto;display:grid;grid-template:auto minmax(0,1fr)/minmax(260px,33%) minmax(0,1fr);background:#4b3220;border:2px solid #17100a;padding:0 12px 12px;box-sizing:border-box;box-shadow:inset 0 0 0 3px #6a4a2e,0 10px 30px #000}
#nt .hd{grid-column:1/3;display:flex;gap:6px;align-items:flex-end;padding:10px 6px 0}#nt .hd .sp{flex:1}
#nt button{font:inherit;white-space:normal;max-width:none;color:inherit;margin:0;border-radius:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#nt button:focus-visible{outline:3px solid #b3471a;outline-offset:-3px}
#nt .hd button{min-height:46px;padding:6px 24px;border:2px solid #17100a;border-bottom:0;background:#8d7a58;font-weight:700}#nt .hd button.on{background:#d3c5a3;min-height:52px}#nt .hd .cl{position:absolute;left:12px;bottom:10px;background:#241a10;color:#f1e6d4;border-color:#8d7a58;border-bottom:2px solid #8d7a58}#nt .bk{padding-bottom:66px}
#nt .pg{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box;padding:16px 18px 24px;background-color:#d3c5a3;background-image:linear-gradient(90deg,rgba(60,38,16,.2),transparent 26px,transparent calc(100% - 26px),rgba(60,38,16,.2)),repeating-linear-gradient(rgba(80,56,28,.05) 0 1px,transparent 1px 4px)}#nt .l{border-right:3px solid #2c1c10}
#nt .nit{position:relative;display:block;width:100%;min-height:60px;padding:9px 12px;text-align:left;background:none;border:0;border-bottom:1px solid #8a744e;line-height:1.4}#nt .nit b{display:block;font-size:18px}#nt .nit small{font-size:14px;color:#5a4527}#nt .nit.on{background:#33241a;color:#f6ead2}#nt .nit.on small{color:#d9c7a0}
#nt .nw{display:inline-block;margin-left:8px;padding:0 6px;background:#a83c12;color:#fff;font-size:13px;font-weight:700;line-height:1.5;vertical-align:2px}
#nt .fs{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}#nt .fs .nit{padding:6px;text-align:center;border:0;min-height:0}#nt .fs .nit b{font-size:15px;overflow-wrap:anywhere}#nt .fs .nw{position:absolute;right:2px;top:2px;margin:0}
#nt .nim{display:block;background:#4a4743;border:3px solid #efe5cc;box-shadow:0 1px 4px rgba(30,16,4,.6);object-fit:cover;box-sizing:border-box}#nt span.nim{display:grid;place-items:center;color:#d3c5a3;font-weight:700}#nt .fs .nim{width:100%;aspect-ratio:1;font-size:30px;margin-bottom:4px}
#nt h2{margin:0;font-size:25px;line-height:1.35}#nt h3{margin:22px 0 8px;font-size:17px;border-bottom:2px solid #33241a}#nt .ag{margin:2px 0 14px}
#nt .go{border:3px solid #33241a;padding:9px 14px 11px;background:#e4d9bb}#nt .go i{font-style:normal;font-size:14px;font-weight:700;color:#8a2f0c}#nt .go b{display:block;font-size:19px;line-height:1.45}#nt .go span{font-size:15px}
#nt .fc{margin:0;padding:0;list-style:none}#nt .fc li{padding:4px 0 4px 14px;border-left:6px solid #7a5a30;margin:6px 0}
#nt .tk{margin:0 0 20px}#nt .dt{font-size:14px;color:#5a4527;font-weight:700}
#nt .sy{display:grid;grid-template-columns:60px minmax(0,1fr);gap:12px;margin-top:8px}#nt .sy .nim{width:60px;height:60px;font-size:22px}#nt .sy button{padding:0;border:0;background:none;text-align:left;align-self:start}#nt .sy .nnm{font-weight:700;min-height:40px;min-width:80px;padding:0 16px 0 6px!important;margin-left:-6px!important;font-size:17px;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}#nt .sy p,#nt .li p{margin:0 0 6px}#nt .ac::before{content:'行い';margin-right:8px;padding:0 5px;border:1px solid #5a4527;font-size:13px;color:#5a4527}
#nt .wh{display:flex;gap:16px;align-items:center}#nt .wh .nim{width:116px;height:116px;flex:none;font-size:40px}#nt .tp{display:block;width:100%;min-height:48px;padding:8px 12px;margin:22px 0 8px!important;text-align:left;background:#33241a;color:#f6ead2;border:0;line-height:1.45}#nt .tp b{font-size:18px}#nt .tp small{display:block;font-size:14px;color:#d9c7a0}
#nt .bb{display:none}#nt .em{color:#5a4527}
@media (max-width:700px){#nt{padding:max(6px,env(safe-area-inset-top)) 6px max(6px,env(safe-area-inset-bottom));font-size:16px}#nt .bk{grid-template-columns:minmax(0,1fr);padding:0 6px 64px}#nt .hd{grid-column:1;padding:6px 2px 0}#nt .hd button{padding:6px 14px}#nt .pg{padding:12px 12px 24px}#nt .l{border:0}#nt .bk:not(.d) .r,#nt .bk.d .l{display:none}#nt .bb{display:inline-block;min-height:44px;padding:4px 14px;margin:0 0 10px!important;border:2px solid #33241a;background:#e4d9bb}#nt .wh .nim{width:88px;height:88px}#nt .sy{grid-template-columns:52px minmax(0,1fr);gap:10px}#nt .sy .nim{width:52px;height:52px}}
@media (max-height:560px){#nt{padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left));font-size:15px}#nt .hd{padding-top:4px}#nt .hd button,#nt .hd button.on{min-height:44px;padding:4px 18px}#nt .pg{padding:10px 14px 18px}}
`;document.head.appendChild(s);}
const ntPic=(p,n)=>{const i=ntImg(p);return i?`<img class="nim" src="${i}" alt="">`:`<span class="nim">${n[0]}</span>`;},ntDay=q=>q.m?`${Math.floor(q.m/1440)+1}日目・${q.w}`:'',ntNew=b=>b?'<span class="nw">新</span>':'';
// 1つの話の、1人分の言葉と行い
const ntSay=L=>L.map(e=>`<p${e.y==='a'?' class="ac"':''}>${e.x.replace('{pay}',PX.klazo.survey.toLocaleString()+'Cr')}</p>`).join('');
function ntDraw(keep){const e=NOTEB.el,L=ntList(),T=Object.keys(NTT).filter(t=>L.some(q=>q.t===t)).map(t=>({t,q:L.filter(q=>q.t===t),s:NTT[t].s()})).sort((a,b)=>!!b.s-!!a.s||L.indexOf(a.q[0])-L.indexOf(b.q[0])),P=[];for(const q of L)for(const x of q.e)if(x.p&&!P.includes(x.p))P.push(x.p);
 if(!T.some(q=>q.t===NOTEB.t))NOTEB.t=T[0]?T[0].t:'';if(!P.includes(NOTEB.p))NOTEB.p=P[0]||'';const tp=NOTEB.v==='t',l=e.querySelector('.l'),r=e.querySelector('.r'),y=l.scrollTop;
 e.querySelectorAll('[data-nv]').forEach(b=>{const on=b.dataset.nv===NOTEB.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});e.querySelector('.bk').classList.toggle('d',!!NOTEB.d);
 const nq=q=>q.nw&&q.e.length,seen=new Set();
 l.innerHTML=!L.length?'<p class="em">大事な話を聞くと、ここに書き込まれます</p>':tp?T.map(q=>`<button class="nit${q.t===NOTEB.t?' on':''}" data-nt="${q.t}"><b>${NTT[q.t].n}${ntNew(q.q.some(nq))}</b><small>${q.s?'続いている':'済んだ'}</small></button>`).join(''):`<div class="fs">${P.map(p=>{const n=ntName(p).n;return`<button class="nit${p===NOTEB.p?' on':''}" data-np="${p}">${ntPic(p,n)}<b>${n}</b>${ntNew(L.some(q=>nq(q)&&q.e.some(x=>x.p===p)))}</button>`;}).join('')}</div>`;
 let h='<button class="bb" data-nb="1">一覧へ</button>';
 if(tp&&NOTEB.t){const D=NTT[NOTEB.t],q=T.find(q=>q.t===NOTEB.t),F=q.q.flatMap(q=>q.e.filter(x=>x.y==='f'));
  h+=`<h2>${D.n}</h2><p class="ag">${D.a}</p>`+(q.s?`<div class="go"><i>今すること</i><b>${q.s[0]}</b>${q.s[1]?`<span>${q.s[1].name?q.s[1].name+'　':''}${dmDir(q.s[1])}</span>`:''}</div>`:'<div class="go"><b>この話は済みました</b></div>');
  if(F.length)h+=`<h3>分かったこと</h3><ul class="fc">${F.map(x=>`<li>${x.x}</li>`).join('')}</ul>`;
  const S=q.q.filter(q=>q.e.some(x=>x.p));if(S.length)h+='<h3>言葉と行い（新しい順）</h3>'+S.map(q=>`<div class="tk"><div class="dt">${CHFTT[q.k]||KZTT[q.k]||(KZJ[q.k.slice(0,2)]||{}).b||''}　${ntDay(q)}${ntNew(q.nw)}</div>${[...new Set(q.e.filter(x=>x.p).map(x=>x.p))].map(p=>{const n=ntName(p).n;return`<div class="sy"><button data-np="${p}" aria-label="${n}のページ">${ntPic(p,n)}</button><div><button class="nnm" data-np="${p}">${n}</button>${ntSay(q.e.filter(x=>x.p===p))}</div></div>`;}).join('')}</div>`).join('');
  q.q.forEach(q=>seen.add(q.k));}
 else if(!tp&&NOTEB.p){const p=NOTEB.p,I=ntName(p),M=L.filter(q=>q.e.some(x=>x.p===p));h+=`<div class="wh">${ntPic(p,I.n)}<div><h2>${I.n}</h2>${I.r||''}</div></div>`+T.filter(t=>M.some(q=>q.t===t.t)).map(t=>`<button class="tp" data-nt="${t.t}"><b>${NTT[t.t].n}</b><small>${NTT[t.t].a}</small></button>`+M.filter(q=>q.t===t.t).map(q=>`<div class="tk li"><div class="dt">${CHFTT[q.k]||KZTT[q.k]||(KZJ[q.k.slice(0,2)]||{}).b||''}　${ntDay(q)}${ntNew(q.nw)}</div>${ntSay(q.e.filter(x=>x.p===p))}</div>`).join('')).join('');M.forEach(q=>seen.add(q.k));}
 r.innerHTML=h;if(!keep)r.scrollTop=0;l.scrollTop=y;NOTEB.seen=seen;}
// 開いたページの「新」は、次のページへ移るか閉じるときに消す
function ntRead(){if(!NOTEB.seen||innerWidth<=700&&!NOTEB.d)return;const n=ntS();for(const k of NOTEB.seen)n.s[k]=1;NOTEB.seen=null;}
function ntOpen(){if(BUILDMODE||TLK.on)return;ntBack();let e=NOTEB.el;if(!e){e=NOTEB.el=document.createElement('div');e.id='nt';e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-label','ノート');e.innerHTML='<div class="bk"><div class="hd"><button data-nv="t">話ごと</button><button data-nv="p">人ごと</button><span class="sp"></span><button class="cl" data-nx="1">◀ 戻る</button></div><div class="pg l"></div><div class="pg r"></div></div>';document.body.appendChild(e);
  for(const v of['pointerdown','wheel','touchstart'])e.addEventListener(v,x=>x.stopPropagation(),{passive:true});
  e.addEventListener('click',v=>{v.stopPropagation();const b=v.target.closest('button');if(!b)return;const d=b.dataset;if(d.nx)return ntClose();ntRead();if(d.nb)NOTEB.d=0;else if(d.nv){NOTEB.v=d.nv;NOTEB.d=0;}else if(d.nt){NOTEB.v='t';NOTEB.t=d.nt;NOTEB.d=1;}else if(d.np){NOTEB.v='p';NOTEB.p=d.np;NOTEB.d=1;}ntDraw();const o=e.querySelector('.l .on');if(o&&(d.nt||d.np))o.scrollIntoView({block:'nearest'});});
  addEventListener('keydown',v=>{if(!NOTEB.on||v.key==='Tab'||v.ctrlKey||v.metaKey||v.altKey)return;v.stopImmediatePropagation();if(v.key==='Escape')ntClose();},true);}
 NOTEB.on=window.noteOn=1;NOTEB.d=0;DPAD.clear();NOTEB.back=document.activeElement;e.style.display='block';ntDraw();e.focus({preventScroll:true});}
function ntClose(){if(!NOTEB.on)return;ntRead();NOTEB.on=window.noteOn=0;NOTEB.el.style.display='none';saveJobs();if(NOTEB.back&&NOTEB.back.isConnected)NOTEB.back.focus({preventScroll:true});if(CITYUI.open&&CITYUI.page==='top')renderCity();}
// 読んでいる間は、旅を進めない
{const d0=driveUpdate;driveUpdate=function(){if(!NOTEB.on)return d0.apply(this,arguments);};const l0=lifeTick;lifeTick=function(){if(!NOTEB.on)return l0.apply(this,arguments);};const b0=burnFuel;burnFuel=function(){if(!NOTEB.on)return b0.apply(this,arguments);};}
/* ---- 開く所 ---- 運転中は「旅の手帳」の「セーブする」のすぐ下、街ではメニュー */
const ntNews=()=>{const n=ntS();return Object.keys(n.h).filter(k=>NTE[k]&&!n.s[k]).length;};
{const n0=DMR.diNote;DMR.diNote=function(){const R=n0.apply(this,arguments);if(!BUILDMODE){const n=ntNews();R.splice(R[0]&&R[0].c==='go'?1:0,0,{k:'nt',n:'ノートを開く',v:n?`新しい話 ${n}`:'',go:ntOpen});}return R;};
 const r0=renderCity;renderCity=function(){const r=r0.apply(this,arguments);if(CITYUI.page==='top'&&!BUILDMODE){const m=document.querySelector('#cyBody .cmenu');if(m&&!m.querySelector('[data-note]')){const b=document.createElement('button'),n=ntNews();b.dataset.note=1;b.innerHTML=`<svg viewBox="0 0 48 48" width="17" height="17" style="vertical-align:-3px;margin-right:4px;fill:currentColor" aria-hidden="true">${document.querySelector('#diNote svg').innerHTML}</svg>ノート<small${n?' class="nw"':''}>${n?`新しい話が${n}つ`:'聞いた話を読み返す'}</small>`;b.onclick=ntOpen;m.appendChild(b);}}return r;};}
