'use strict';
/* ==== チャルカムの章のあとの仕事2つ（作者の決定 2026-12-29） ====
   ・襲撃の雇い主を調べる：JOBST.chk.k1.s 1 茶店で話を聞く・2 運び屋に会う・3 頼んだ人へ報告・4 終わり。sp＝許した。許すと、護衛に雇える（JOBST.chk.guard、js/story-fight.js の SFA）
   ・ヨナスの大仕事：JOBST.chk.k2.s 1 輸送船の残骸へ・2 水と食べ物を届ける・3 部品を探す・4 ハルシャへ持ち帰る・5 終わり。g 渡した量、p 見つけた所
   ・残骸の中の会話は、街の会話と同じ見た目の CHFW（荒野で出す） */
Object.assign(CHFT,{
 k1a:[['','船着場の角にある、小さな茶店。店の人が、注文を聞く前に茶を注ぎ始める。'],
  ['roza','「いらっしゃい。あなた、襲われた親書の人でしょう。オルヴァに溶接を褒められたんですって？ お茶、熱いから気をつけて」'],
  ['roza','「それでね、聞きに来たのは運び屋のことでしょう。船着場の裏に、急に金払いのよくなった運び屋がいるわ。ひと月前は、お茶代も払えなかったのに」'],
  ['roza','「名前？ 言わないわよ。わたし、口は軽いけれど、そこは言わないの。行けば分かるわ」']],
 k1b:[['','船着場の裏。装甲をはがした跡のある車両の横で、男が荷箱に腰かけている。あなたの車両を見て、立ち上がった。'],
  ['masi','「……あんたか」'],
  ['','マシルは逃げなかった。'],
  ['masi','「荷が来なくなって、三月だ。断れなかった。……あんただと知っていたら、受けなかった」']],
 k1c:[['','なぜ荷を狙った、死人が出てもおかしくなかったと、あなたは責めた。'],
  ['','マシルは、言い返さなかった。'],
  ['masi','「返す言葉がない。これを持っていけ」'],
  ['','渡されたのは、支払いの控え。金の出どころに、三つの街の代表たちの名前が並んでいる。どれも、協定に反対した者だ。ゲーティアの名前はない。']],
 k1d:[['','仕事がなかったのだろう、もういいと、あなたは言った。'],
  ['','マシルは、しばらく黙っていた。'],
  ['masi','「……借りができた。護衛が要るときは、声をかけてくれ」'],
  ['','渡されたのは、支払いの控え。金の出どころに、三つの街の代表たちの名前が並んでいる。どれも、協定に反対した者だ。ゲーティアの名前はない。']],
 k1g:[['','ゲーティアは支払いの控えを、最後の行まで読んだ。'],
  ['goet','「……毎日、同じ部屋で顔を合わせている者たちだ」'],
  ['goet','「名前は、私が預かる。協定は変えない。変えれば、この者たちの望みどおりになる」'],
  ['','道と日を反対派へ伝えたのは誰か。控えには書かれていない。尋ねても、ゲーティアは「分からない」とだけ答えた。']],
 k1t:[['','ティリアンは支払いの控えを、2度読み返した。'],
  ['tiri','「ゲーティアの名前は、ありませんね。……ですが、道と日を反対派へ伝えた者のことも、書かれていません」'],
  ['tiri','「これは、写しを取って隠しておきます。調べてくれて、ありがとうございました」']],
 y1:[['','車両の修繕工場「錆鉄」。前の車輪を外した作業車が台に載り、壁いっぱいに工具が並ぶ。奥で大柄な職人が黙って手を動かしている。'],
  ['yona','「聞いて！ すごい仕事もらっちゃった。船の部品の代わりを全部探してこいって。全部だよ？ 無理だよね？ だから一緒に来て！」'],
  ['yona','「荒野に、大きな輸送船の残骸があるでしょ。型は違うけど、使える部品があるはずなの。ただ、土蜘蛛漠族がそこに住んでて……うん、だから一緒に来てほしいの！」'],
  ['','職人のタンインが、奥から出てきた。直したばかりの継ぎ手を、何も言わずにあなたへ差し出す。あなたの車両に合う寸法だ。'],
  ['yona','「それ、タンインが昨日からずっと直してたやつ！ ほら行こう、すぐ行こう！」']],
 z1:[['','止まった車両の1台から、若い男が降りてくる。ほかの者たちが、武器を下ろした。'],
  ['zain','「何の用だ。こっちは水も食い物も足りてねえ。用がないなら帰れ」'],
  ['','親書を運んでいて襲われたこと、装甲が漠族の物だったことを、あなたは話した。'],
  ['zain','「親書の運び屋を襲っただと？ うちじゃない。だが、うちの壊れた車両から、装甲を剥がしていった奴がいる」'],
  ['yona','「あの！ わたし、船の部品を探してて、あ、襲撃とは関係なくて！ その足回り、自分で組んだの？ 継ぎ手が3つとも違うのに、ちゃんとそろってる！」'],
  ['','ザインは、あなたの車両の下をのぞきこみ、足回りに手を当てた。'],
  ['zain','「……手入れはしてあるな。いいだろう。水と食い物を運んでこい。そうしたら、船の中の部品を分けてやる。うちの者には、もうあんたらを襲わせない」'],
  ['','頭になって間もないらしく、年上の者が何度もザインの顔を確かめていた。']],
 z2:[['','残骸の外板で作った小屋が並んでいる。水と食べ物が、1軒ずつに配られていく。ザインは、全部の小屋に届くまで見ていた。'],
  ['zain','「先代が急に逝って、この先の分の蓄えが足りなかった。……助かった」'],
  ['zain','「部品は、船首の下と、船腹と、船尾にある。好きに探せ。中は暗い。足もとに気をつけろ」']],
 y2:[['','集めた部品を、ヨナスが荷台に並べていく。'],
  ['yona','「これ、まだ動く！ こっちも！ ねえ、もう一回来ようよ、もう一回！」'],
  ['','ザインが、最後の1箱を荷台へ載せた。'],
  ['zain','「通るときは、止まらなくていい。うちの者には言っておく」']],
 y3:[['','船の残骸の中の部屋。キリエリが、並んだ部品と紙の数字を見くらべていく。'],
  ['kiri','「数は合っています。……ヨナス、顔を洗ってきなさい」'],
  ['yona','「はーい！ ね、ね、すごかったでしょ？ 今度は船尾の奥まで行こうね！」'],
  ['','ヨナスが走って出ていくと、キリエリは帳簿を閉じた。'],
  ['kiri','「部品がもうないことを、街の者には言っていませんでした。これで、しばらくは言わずに済みます。……よく無事に帰してくれました」']]});
Object.assign(CHFTT,{k1a:'茶店「湖灯」',k1b:'船着場の裏',k1c:'支払いの控え',k1d:'支払いの控え',k1g:'雇い主の名前',k1t:'雇い主の名前',y1:'ヨナスの大仕事',z1:'土蜘蛛漠族の頭',z2:'届いた水と食べ物',y2:'見つけた部品',y3:'持ち帰った部品'});
const chfK1=()=>chfS().k1||{s:0},chfK2=()=>{const K=chfS(),k=K.k2=K.k2||{s:0};k.g=k.g||{};k.p=k.p||{};return k;};
/* ---- 酒場の「街の話」の欄 ---- */
chfSubs=c=>{if(!chfDone())return[];const n=c.name,A=[],K=chfS(),a=chfK1(),b=chfK2(),who=K.ask?'goet':'tiri';
 if(a.s===1)A.push(n===CHFC?chfFrame('襲撃の雇い主を調べる',chfRow('roza','船着場の角で、茶店「湖灯」を開いている',chfBtn('k1a','話を聞く'))):'>襲撃の雇い主を調べましょう。チャルカムの茶店「湖灯」に、話を知っている人がいます');
 else if(a.s===2)A.push(n===CHFC?chfFrame('襲撃の雇い主を調べる',`<div style="margin:6px 0">船着場の裏に、運び屋がいます。</div>`+chfBtn('k1b','会いに行く')):'>チャルカムの船着場の裏で、運び屋に会いましょう');
 else if(a.s===3)A.push(n===CHFC?chfFrame('襲撃の雇い主を調べる',chfRow(who,'支払いの控えを待っている',chfBtn('k1r','報告する'))):`>支払いの控えを、チャルカムの${CHFP[who].n}に見せましょう`);
 if(b.s===0){if(n===CHFH)A.push(chfFrame('ヨナスの大仕事',chfRow('yona','修繕工場「錆鉄」で、大きな声を出している',chfBtn('y1','話を聞く'))));}
 else if(b.s<4)A.push('>'+(b.s===1?'ヨナスを乗せて、荒野の巨大輸送船の残骸へ行きましょう':b.s===2?`輸送船の残骸へ届ける物：${chfGift()}`:'輸送船の残骸で、部品を探しましょう'));
 else if(b.s===4)A.push(n===CHFH?chfFrame('ヨナスの大仕事',chfRow('kiri','部品の数を確かめる用意をしている',chfBtn('y3','部品を渡す'))):'>見つけた部品を、ハルシャのキリエリへ持ち帰りましょう');
 if(a.sp&&n===CHFC&&a.s>=3){const v=PX.chalkam.guard,w=K.guard?'頼んであります':CR<v?'お金が足りません':'';A.push(chfFrame('護衛',chfRow('masi','次の街に着くまで、戦車で斜め後ろを走る'+(w?'<br>'+w:''),chfBtn('grd',`頼む ${v}Cr`,!!w))));}
 return A;};
Object.assign(CHFA,{
 k1a:()=>chfTalk('k1a',()=>{chfK1().s=2;}),
 k1b:()=>chfTalk('k1b',v=>{chfK1().sp=v==='d'?1:0;chfTalk('k1'+v,()=>{chfK1().s=3;});return true;},[['c','責める'],['d','許す']]),
 k1r:()=>chfTalk(chfS().ask?'k1g':'k1t',()=>{chfK1().s=4;const v=PX.chalkam.owner;CR+=v;saveCr();addRep(CHFC,6);toast(`報酬 ${v.toLocaleString()}Cr を受け取りました`);}),
 y1:()=>chfTalk('y1',()=>{chfK2().s=1;const a=Math.min(.2,Math.max(0,capLeft('spare')));if(a>=.01){INV.spare=(INV.spare||0)+a;saveInv();}toast(`${a>=.01?`予備部品を${huKg(a)}受け取りました。`:''}ヨナスが車両に乗りました`);}),
 y3:()=>chfTalk('y3',()=>{chfK2().s=5;const v=PX.chalkam.yona;CR+=v;saveCr();addRep(CHFH,10);toast(`報酬 ${v.toLocaleString()}Cr を受け取りました`);}),
 grd:()=>{const v=PX.chalkam.guard,K=chfS();if(K.guard||CR<v)return;CR-=v;saveCr();K.guard={from:CHFC};saveJobs();toast('マシルを雇いました。街を出ると、戦車で斜め後ろを走ります');renderCity();}});
/* ---- 荒野での会話 ---- */
const CHFW={on:0,el:null};
{const s=document.createElement('style');s.textContent=`#ckw{position:fixed;inset:0;z-index:41;display:none;background:linear-gradient(90deg,rgba(12,9,7,.2),rgba(12,9,7,.6));color:var(--tx);font-family:inherit}#ckw .cpanel{position:absolute;right:14px;top:14px;bottom:14px;width:min(430px,46vw);box-sizing:border-box;background:rgba(22,19,16,.94);border:1px solid var(--bd);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}#ckw .cbody{flex:1;overflow:auto;font-size:14px}#ckw .cfoot{display:flex}#ckw .cfoot button{padding:11px;font-size:14px;border-radius:10px;border:1px solid var(--bd);background:var(--ac);color:#2a1a08;font-weight:700}#ckw .note{font-size:12px;color:var(--dim)}@media (max-width:760px){#ckw .cpanel{left:10px;right:10px;top:auto;height:58%;width:auto}}`;document.head.appendChild(s);}
function chfWild(k,end){if(!CHFW.el){const e=CHFW.el=document.createElement('div');e.id='ckw';e.setAttribute('role','dialog');e.innerHTML='<div class="cpanel"><div class="cbody"></div><div class="cfoot"></div></div>';document.body.appendChild(e);}
 const e=CHFW.el,b0=chfBox,k0=chfBack;CHFW.on=1;DPAD.clear();VEH.v=0;e.style.display='block';document.getElementById('drivehud').style.display='none';chfBox=()=>[e.querySelector('.cbody'),e.querySelector('.cfoot')];chfBack=()=>{chfBox=b0;chfBack=k0;CHFW.on=0;e.style.display='none';e.querySelector('.cfoot').innerHTML='';if(DRIVE.on)document.getElementById('drivehud').style.display='block';};chfTalk(k,()=>{end&&end();});}
{const i0=driveInput;driveInput=function(){return CHFW.on?[0,0]:i0.apply(this,arguments);};}
/* ---- 輸送船の残骸 ---- */
// 部品がそろったあとの話は、車両を止めたときに出す（js/talk-when.js）。街に入ったら、話を出さずに先へ進める
const chfY2=()=>{const go=()=>{if(chfK2().s===3){chfK2().s=4;chfS().tsu=1;saveJobs();}};chfCalm({k:'y2',who:'ヨナス',ok:()=>DRIVE.on&&!CITYUI.open&&chfK2().s===3,end:go,no:go});};
const CHFSP=[['船首の下',-70,330],['船腹',110,40],['船尾',60,-370]]; // 部品のある所 [名前, 遺跡の中の u, v]
const chfAt=()=>{if(!TRS.s)return 1e9;const l=trsL(VEH.x,VEH.z);return Math.hypot(l[0],l[1]);};
const chfGiftLeft=()=>Object.entries(PX.chalkam.gift).map(([k,n])=>[k,Math.max(0,Math.round((n-(chfK2().g[k]||0))*10)/10)]).filter(x=>x[1]>0);
const chfGift=()=>chfGiftLeft().map(([k,n])=>`${RES[k].name} ${qtyS(k,n)}`).join('・');
function chfGive(){const G=[];for(const[k,n]of chfGiftLeft()){const a=Math.min(n,INV[k]||0);if(a<qtyMin(k))continue;INV[k]-=a;if(INV[k]<qtyMin(k))delete INV[k];chfK2().g[k]=(chfK2().g[k]||0)+a;G.push(`${RES[k].name} ${qtyS(k,a)}`);}saveInv();saveJobs();if(!chfGiftLeft().length)chfWild('z2',()=>{chfK2().s=3;});else toast('渡しました：'+G.join('・')+'。あと '+chfGift());}
function chfZain(){chfWild('z1',()=>{chfK2().s=2;chfS().tsu=1;saveJobs();toast('水と食べ物を届けると、部品を探せます');});}
function chfStop(){let n=0;const go=()=>{/* 話が付いたら、すぐに車両を下げる */SF.st='leave';SF.t=0;DRIVE.hudT=5;};sfStart({cars:['bkz_spider','bkz_quad'],name:'土蜘蛛漠族の車両',get say(){return n?'ヨナスが窓から身を乗り出して、大きく手を振っています':'「ここから先は、うちの縄張りだ。止まれ」';},
  opts:()=>[['talk',n?'部品のことを話す':'話す',()=>{if(!n){n=1;return;}go();chfZain();}],['pay',`払う（積荷の約3割と${sfCr().toLocaleString()}Cr）`,sfPay],['fight','戦う',sfFight]],
  end:r=>{if(r==='flee')return toast('振り切りました。残骸へ近づくと、また止められます');setTimeout(chfZain,r==='win'?1500:300);}});}
let CHFST=0,chfGap=0;
chfTicks.push(dt=>{if((CHFST-=dt*Math.max(1,timeScale)/* 時間を速めて走っても、通りすぎないように */)>0)return;CHFST=.5;const b=JOBST.chk&&JOBST.chk.k2;if(!b)return;if(b.s===3&&b.p&&CHFSP.every((s,i)=>b.p[i])&&!SUJ)return chfY2();if(b.s===1){const d=chfAt();if(chfGap&&d>1900)chfGap=0;if(d>1500||!sfFree()||CHFW.on)return;if(Math.abs(VEH.v||0)>1){if(!chfGap&&sfSpot(d<900?2:d<1200?1:0)){chfGap=1;chfStop();}}else if(d<700){/* 止められないまま残骸に着いたときと、逃げ切ってから着いたとき。止まると、ザインの方から来る */chfZain();}}});
{const h0=siteHud;siteHud=function(){const h=h0.apply(this,arguments),b=!BUILDMODE&&JOBST.chk&&JOBST.chk.k2;if(!b||SF.on||TC.on||b.s!==2&&b.s!==3||chfAt()>900)return h;chfK2();const mv=Math.abs(VEH.v||0)>.5;let t='';
  if(b.s===2){const ok=chfGiftLeft().some(([k])=>(INV[k]||0)>=qtyMin(k));t=`土蜘蛛漠族へ届ける物　${chfGift()}<br><button data-ckg="1" ${mv||!ok?'disabled':''} style="pointer-events:auto;min-height:44px;padding:6px 16px;margin:6px 8px 0 0;font-size:15px">${ok?mv?'止まると渡せます':'積んでいる分を渡す':'まだ積んでいません'}</button>`;}
  else{const L=CHFSP.map((s,i)=>[s,i,chfPos(s)]).filter(([s,i])=>!b.p[i]).map(([s,i,p])=>[s[0],Math.hypot(p[0]-VEH.x,p[1]-VEH.z),p]).sort((a,c)=>a[1]-c[1]);if(L.length)t=`船の部品　${3-L.length}／3<br>`+L.map(([n,d,p])=>`${n} ${Math.round(d)}m（${dmDir({x:p[0],z:p[1]})}）`).join('<br>');}
  return h+(h?'<br>':'')+t;};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-ckg]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();chfGive();DRIVE.hudT=5;},true);
// 人が降りて探す。印・歩き方・戻り方は、外の行動（js/suit-gear.js）と同じ。スーツがなくても出られる
const chfPos=s=>{const p=trsW(s[1],0,s[2]);return[p[0],p[2]];};
SUJN.part='部品探し';{const n=SUJN.look;Object.defineProperty(SUJN,'look',{get:()=>SUJ&&SUJ.ck!=null?SUJN.part:n,enumerable:true});}SUMK.part=SUMK.look;
{const d0=dnDropJob;dnDropJob=()=>{const q=d0();if(q)return q;const b=!BUILDMODE&&JOBST.chk&&JOBST.chk.k2;if(!b||b.s!==3)return null;chfK2();let m=PX.suitX.far,T=null,n=-1;CHFSP.forEach((s,i)=>{if(b.p[i])return;const p=chfPos(s),d=Math.hypot(p[0]-VEH.x,p[1]-VEH.z);if(d<m){m=d;T=p;n=i;}});if(n<0)return null;const P=owPick('haul',2),why=P.length?'':'外へ出られる人がいません';return{k:'part',P,T,ck:n,on:0,ok:!why,why};};
 const g0=suGo;suGo=function(q){g0.apply(this,arguments);if(SUJ&&q.k==='part'&&SUJ.ck==null){SUJ.k='look';SUJ.ck=q.ck;SUJ.need=.5;}};
 const e0=suDone;suDone=function(){const J=SUJ;if(!J||J.ck==null)return e0.apply(this,arguments);J.st='back';const b=chfK2();b.p[J.ck]=1;saveJobs();const n=CHFSP.filter((s,i)=>!b.p[i]).length;toast(`${CHFSP[J.ck][0]}で、使える部品を見つけました${n?`。あと${n}か所`:''}`);if(!n)setTimeout(chfY2,2500);};}
