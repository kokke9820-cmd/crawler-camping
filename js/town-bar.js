'use strict';
/* ==== 酒場と酒（作者の決定 2027-01-02「噂は酒場で出るようにして、各街の酒場を作る。依頼にも酒の運搬を追加し、酒を商品としても追加する」） ====
   ・酒場は街の窓の1ページ（CITYUI.page='bar'）。全部の街にあり、噂・街の人の話・酒の仕事・酒の値段を置く。店の名前は付けない
   ・噂の中身は前のまま（js/game.js の rumorFor・hearRumor。章のファイルが足す噂もここに出る）
   ・酒は小口の荷台に積む（RES.sake は js/vehicle-late.js）。値段は js/price.js の goods.sake、仕事の数字は PX.bar
   ・酒の運搬＝酒を作る街からはほぼ毎日。酒場の納品＝酒を作らない街で、少ない量を頼む。頼まれている街では酒を売っていない（ほかの資源と同じ）
   依頼の短い言葉は js/job-words.js */
// d 店の様子・t 店で聞く話（日ごとに1つ）
const BARS={
 'ハルシャ':{d:'船の食堂だった広い部屋。拾ってきた机と椅子がふぞろいに並び、解体屋と流れ者で混んでいる。',t:['「解体場で一日働くと、のどが砂だらけだ。仕事のあとは、みんなここへ寄る」','「ギルドの掲示板は、毎日貼り替わる。良い仕事があったら、その日のうちに受けておけ」','「酒はルディナから来る。道が荒れた週は、値が上がって困るよ」']},
 'ドレン交易所':{d:'市場の裏にある、天井の低い店。商人と学者が同じ机で、品物の値段と遺物の話をしている。',t:['「ここで飲む商人の話は、半分だけ信じておきな。値段の話だけは本当だ」','「セナの先生は飲まないよ。茶だけ飲んで、古い板の話をして帰る」','「遺跡の物を売るなら、ここより高い街がある。だが、買い手はいつでもいるのがここの良い所だ」']},
 '塩湖のケル':{d:'塩を干す小屋の並びにある、白い壁の小さな店。塩をつまみに、静かに飲む人が多い。',t:['「塩を買うなら、ここが一番安い。山の方へ持って行くと喜ばれるよ」','「昼の湖は目が痛い。白い所を走るなら、朝のうちがいい」','「昔の人の話が聞きたけりゃ、年寄りに一杯おごることだ」']},
 '鉄塔市ヴァラ':{d:'太い鉄骨の下の店。炉の仕事を終えた人が、交代の時間ごとにどっと入ってくる。',t:['「炉の前に立つ者は、よく飲む。だから、ここの酒はすぐ無くなるし、値も高い」','「鉄も銅も、持って来た分だけ買う。ほかの街で安く売るのは損だぞ」','「下の街から上の街へ行く門は、夜になると閉まる。遅くまで飲んでいると帰れない」']},
 '南の検問所':{d:'防壁の中の、元は兵舎だった店。壁に通行の決まりが貼ってあり、兵隊と商人が離れて座っている。',t:['「放射性物質を積んでいる車両は、門で止める。隠しても計器で分かる」','「非番の兵隊に話しかけるなら、先に一杯出すのが礼儀だ」','「原油なら、いくらでも買う。見張りの車両は、止めておくわけにいかないんだ」']},
 'チャルカム':{d:'船着場のそばの、窓の大きな店。米の酒と湖の魚が出る。奥の席は、話し合いの客が使う。',t:['「米の酒は、ここの水で造る。よその街へ運べば、いい値になるよ」','「奥の席の客の顔は、覚えないほうがいい」','「魚の市は朝だけだ。昼に来ても、もう片付いている」']},
 'ガルナ':{d:'船の講堂の下にある、石の壁の店。飲む前に、山の方へ一度だけ頭を下げるのが決まり。',t:['「最初の一杯は、山へ向けて置く。よそ者も、ここではそうしてくれ」','「上りの道では、重い車両は足が止まる。荷を分けて来るといい」','「夜は冷える。温めた酒がよく出るよ」']},
 'タリアリ':{d:'見張り台のふもとの、風よけの壁に囲まれた店。無線の当番が終わった人が集まる。',t:['「砂嵐は、見えてからでは遅い。空の下の方が茶色くなったら、街で待て」','「夜は無線がよく届く。遠くの街の歌が入ることもある」','「風が強い日は、背の高い車両は橋の上でゆっくり走れよ」']},
 'クラーゾ':{d:'坑道の入口を板で囲った店。古くからの坑夫と、新しく来た人の席が、左右に分かれている。',t:['「ここでは、水より先に酒が売り切れる。積んで来てくれれば、すぐ引き取るよ」','「鉄も銅も、ここで売るな。捨て値だ。買って外へ運べ」','「坑道から上がって来た者には、席をゆずる。それだけは、どっちの組も守っている」']},
 'ルーメ':{d:'地下の施設の一角にある店。開いている時間が決まっていて、飲む量も札で決められている。',t:['「札は1人2枚。使い切ったら、明日まで待つんだ」','「遺物の話は、ここではしないでくれ。聞いている者がいる」','「中心へ行く許しは、そう簡単に出ない。見張りの者でも、全員は入れないよ」']},
 'ルディナ':{d:'畑の帰りの人が寄る、土壁の明るい店。壁ぎわに麦の酒の樽が積んである。',t:['「麦の酒は、荒野のどこよりも安い。樽を積めるなら、積んで行くといい」','「機械の部品を持って来る人には、店のみんなが席を空けるよ」','「取り入れの前は、誰も飲みに来ない。朝が早いからね」']},
 'サッリ':{d:'門の内側にある、よそ者も入れる小さな店。客は少なく、こちらを見ると話をやめる。',t:['「……飲んだら帰れ。長居をする所じゃない」','「水で割るなら、金は別にもらう。ここの水は安くない」','「外の車両が来ると、水の番の者が数を書きつける。悪く思うな。決まりだ」']},
 'ドゥルガル':{d:'二脚の車両の車庫のとなりの店。見回りから戻った乗り手が、装備を着けたまま座っている。',t:['「二脚は揺れる。降りてしばらくは、何も飲めない者もいるよ」','「見回りの道を外れるな。外れた所までは、助けに行けない」','「弾と部品はいくらでも要る。酒は、その次に要る」']},
 'ウリガリ':{d:'いびつな壁のすき間に建てた店。畑でとれた芋の酒が、大きなかめから出てくる。',t:['「芋の酒は強いぞ。走らせる前には飲むな」','「作物は安く出せる。帰りの荷が空なら、積んで行ってくれ」','「壁が曲がっているのは、建て足しを続けたからだ。図面なんて、誰も見たことがない」']},
 'カンダラ':{d:'遺跡の工場の、制御室だった店。動かない計器の前に長い机を置き、採掘人と修理工が並んで飲む。',t:['「掘り出した機械の半分は、まだ動く。直せる者が足りないだけだ」','「谷の底に畑は無い。食べ物も酒も、全部外から来る」','「崖の上の方は崩れやすい。車両は壁から離して止めておけ」']},
 'ビダラ':{d:'研究所の待合室だった店。椅子が床に留めてあり、研究者が書き物をしながら飲んでいる。',t:['「あの人たちは、店を閉める時間になっても気づかない。毎晩、声をかけて帰すんだ」','「掘った物には、さわる前に札を付ける。何か分からない物が、いちばん高く売れるからね」','「夜中に、止まっているはずの機械が鳴ることがある。……どこから鳴るのか、まだ分かっていない」']}};
/* ---- 酒の仕事 ---- 街と日で決まる。sk＝酒の仕事の印 */
function bsOffers(c){const day=Math.floor(dayNow()),B=PX.bar,rk=guildRank('del'),mul=(1+repOf(c.name)/200)*guildMul('del'),J=EC.job,mk=B.made.includes(c.name),R=rng((c.name.length*4409+day*22307+(c.x|0)*3+(c.z|0))%2147483646+1),out=[];for(let i=0;i<4;i++)R();
  const D=t=>Math.hypot(t.x-c.x,t.z-c.z);let T=TOWNS().filter(t=>t!==c&&!B.made.includes(t.name)&&(rk>=2||t.name!=='ガルナ')).sort((a,b)=>D(a)-D(b));if(rk<1)T=T.filter((t,q)=>q<2||D(t)<EC.near);
  const r=[R(),R(),R(),R(),R(),R()];if(r[0]<B.run[mk?0:1]&&T.length){const t=T[(r[1]*T.length)|0],km=D(t)/1000,a=1+((r[2]*(rk>=1?4:3))|0)/2,urg=r[3]<.25;
    out.push({type:'deliver',size:'small',amt:a,to:t.name,what:'酒',urg,days:urg?Math.ceil(km*J.day*1.05)+1:0,reward:Math.round((J.small[0]+km*J.small[1]*a)*mul*(urg?J.urg:1)/10)*10,sk:1,key:c.name+':'+day+':s1',from:c.name});}
  if(!mk&&r[4]<B.ask){const a=B.amt[(r[5]*B.amt.length)|0];out.push({type:'supply',res:'sake',amt:a,reward:Math.round(Math.max(PRICE.sake,priceAt(c.name,'sake')||0)*a*J.supply*mul/10)*10,sk:1,key:c.name+':'+day+':s2',from:c.name});}
  return out;}
{const o0=offers;offers=function(c){const L=o0.apply(this,arguments);return BUILDMODE||JOBST.tut===1?L:L.concat(bsOffers(c).filter(o=>!JOBST.taken[o.key]));};}
/* ---- 酒場のページ ---- */
barDraw=function(body,foot,c){const B=BARS[c.name]||{d:'',t:[]},day=Math.floor(dayNow()),ru=rumorFor(c),L=offers(c).filter(o=>o.what==='酒'||o.res==='sake'),sp=sellPrice(c.name,'sake'),bp=buyPrice(c.name,'sake'),n=INV.sake||0,say=B.t.length?B.t[(day+c.name.length)%B.t.length]:'';
  body.innerHTML=`<p class="brd">${B.d}</p><div id="brT"></div><div class="brs">${say?`<p><small>店の客</small>${say}</p>`:''}<p data-nw="say"><small>街の人</small>${cityTalk(c.name)}</p></div>
    <h4 data-nw="rum">噂</h4>${ru.heard?`<div class="brs"><p>${ru.text}${ru.site!=null?'<small>地図に印を付けました</small>':''}</p></div>`:'<button class="brb" data-rumor="1">噂を聞く</button>'}
    <h4>酒の仕事</h4>${L.length?L.map(o=>{const w=canTake(o),s=jpNote(o,c);return`<div class="jr"><button class="jt jb${w?' no':''}" data-jp="${o.key}"><span>${jobTitle(o)}<small>${JTYPE[o.type]}${s?'・'+s:''}${o.urg?'・<i>急ぎ '+ecDays(o.days)+'</i>':''}${w?'<br>'+w:''}</small></span><b>${o.reward.toLocaleString()}</b></button></div>`;}).join(''):'<div class="note">今日はありません</div>'}
    <h4>酒の値段</h4><div class="brp"><span>売値 <b>${sp==null?'—':sp.toLocaleString()}</b>　買値 <b>${bp==null?'—':bp.toLocaleString()}</b><small>1tあたりのCr${n>=.05?'・積んでいる酒 '+qtyS('sake',n):''}${bp==null?'・納品を頼んでいるので、今は売っていません':''}</small></span><button data-bs="1">売り買いする</button></div>`;
  foot.innerHTML='<button data-p="top">◀ 戻る</button>';talkDraw(document.getElementById('brT'),c);
  const q=s=>body.querySelector(s);if(q('[data-rumor]'))q('[data-rumor]').onclick=()=>{hearRumor(c);renderCity();};body.querySelectorAll('[data-jp]').forEach(b=>b.onclick=()=>jpOpen(b.dataset.jp));
  q('[data-bs]').onclick=()=>{TRD.g=PX.goods.sake.g;CITYUI.page='trade';renderCity();const r=document.querySelector('#tdT .tdR[data-k="sake"]');if(r){const d=r.closest('details');if(d)d.open=true;r.scrollIntoView({block:'center'});}};};
