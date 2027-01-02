'use strict';
/* ==== 最初の章：ハルシャとドレンの往復（作者の決定 2026-12-30） ====
   ギルドで登録（リタ）→ 整備場で小型運搬車を受け取る（ダルマン）→ ドレンへ郵便 → 途中で、燃料の切れた運び屋を助けるか選ぶ → ドレンの市場で老人に渡し、返事と箱を預かる → ハルシャへ戻る
   ・進み具合：JOBST.tut（1 往復の間・2 戻った・3 終わり）と JOBST.fst：s（1 郵便を届けた・2 帰りの荷を預かった）、r（運び屋に 'help' 分けた・'pass' 通り過ぎた）、pur（1 浄水器が半額・2 使った）
   ・依頼の印 j.tut は、行きが 1、帰りが 2。どちらかを抱えている間は、襲う生き物や次の話が出ない
   ・話の画面はチャルカムの章と同じ物（js/chalkam-tale.js の chfTalk）、道ばたの車両は js/story-fight.js の SFX。数字は js/price.js の first */
Object.assign(CHFP,{rita:{n:'リタ',r:'配送ギルドの受付',i:'harsha/rita'},daru:{n:'ダルマン',r:'ハルシャの技師',i:'klazo/daru'},hako:{n:'ユリアス',r:'運び屋',i:'kao/yuri'},rojin:{n:'老人',r:'',i:'dren/rojin'}});
const fstS=()=>JOBST.fst=JOBST.fst||{},fstHero=()=>crew.find(x=>x.hero)||crew[0],fstOut=()=>JOBST.tut===1&&JOBST.active.some(j=>j.tut===1);
Object.assign(CHFTT,{fg1:'配送ギルド本部',fg2:'配送ギルド本部',fg3:'配送ギルド本部',fm:'整備場',fh:'市場の入口で',fd:'郵便の届け先',fe:'ハルシャへ戻って',ft:'駆け出しの仕事',fz:'ダルマンの整備場'});
const FSRT={
 fg1:()=>[['rita','「配送ギルドへようこそ。登録？ じゃあ、名前と得意な仕事を教えて」']],
 fg2:()=>[['rita',`「名前は${fstHero().name}、得意な仕事は${JOBS[fstHero().best].name}。……よし、登録した。ランクは初等からね。依頼を果たすとランクが上がって、受けられる仕事が増えるよ」`],
  ['rita',`「車はギルドが出す。代金${PX.start.loan.toLocaleString()}Crは借金で、利子はなし。ギルドのある街なら、いつでも返せる。${GUILDC.join('と')}ね」`]],
 fg3:()=>[['rita',`「最初の仕事は、${TUTTO}まで郵便を1つ。届けたら、ここまで戻ってきて。報酬は${tutJob().reward}Cr」`],
  ['rita','「道は、あたしが無線で付き添う。出ていったきり戻らなかった人を、何人も見てきたから。……行って、帰ってくる。そこまでが仕事だよ」']],
 fm:()=>[['','解体場のそばの整備場。油のついた手をふきながら、大きな男が出てきた。'],['daru','「あんたが新入りか！ 技師のダルマンだ。エンジンも足回りも、俺が組み直してある」'],
  ['daru','「戻ったら、走っていて気になった所を教えてくれ。次の車に生かす」']],
 fh:()=>[['hako','「来たか！ さっきは本当に助かった。約束の礼だ、持っていってくれ」']],
 fd:()=>[['','市場の奥に、古い機械を積んだ机がある。白いローブの老人が顔を上げ、肩当てから伸びた細い機械の腕が、郵便を受け取った。'],['rojin','「ハルシャからの郵便か。待っておったよ。……うむ、確かに受け取った」'],
  ['rojin',`「すまんが、返事とこの箱をハルシャへ頼めるかね。中は古い機械の部品だ。運び賃は${tutJob().reward}Cr払おう」`]],
 fe:()=>[['rita',`「おかえり、${fstHero().name}。ちゃんと帰ってきたね。はい、報酬。これで、あんたも運び屋だよ。掲示板の仕事も、もう受けられる」`]],
 ft:()=>[['rita','「仕事は3つまで抱えられる。行き先の近い物をまとめると稼ぎやすいよ」'],['rita','「稼いだら、街の『改造』で機材を買うといい。寝床があれば人を、クレーンがあればコンテナを運べる。ショベルと鉱石箱があれば、掘って売れる。鉄と銅は、鉄塔市ヴァラがいちばん高く買うよ」'],
  ['rita','「借金は、ここの『依頼』の画面で返せる。急がなくていいからね」']],
 fz:()=>[['daru','「どうだった、気になる所はあったか？ ……なるほど、直しておく」'],['daru',`「礼に、新しい浄水器を半額の${Math.round(ecItem('purifier',1)*PX.first.cut).toLocaleString()}Crで譲ろう。くんだ水を、走りながら飲めるようにできる」`],
  ['','ハルシャでも、ほかの街でも、「改造」で浄水器を付けると、1台だけ半額になります。急がなくても、なくなりません。']]};
for(const k in FSRT)Object.defineProperty(CHFT,k,{get:FSRT[k],enumerable:true});
// 順に出して、最後に end。B＝最後のボタンの文字
function fstRun(L,b,end){const go=i=>chfTalk(L[i],()=>{if(i+1<L.length)go(i+1);else end();return true;},i+1<L.length?0:[['',b]]);go(0);}
const fstTop=()=>{CITYUI.page='top';renderCity();};
function fstGo(){if(!JOBST.active.some(j=>j.tut)){JOBST.active.push(tutJob());JOBST.taken.tut=1;}JOBST.fst={};JOBST.tut=1;if(JOBST.loan==null)JOBST.loan=PX.start.loan;saveJobs();
 try{sessionStorage.removeItem('crawlerNewGame');}catch(e){}NEWGAME=false;CITYUI.page='exit';renderCity();/* 出る門を選ぶ（js/town-exit.js） */toast(`行き先は${TUTTO}です。出る門を選びましょう`);}
function fstThanks(){const n=Math.min(PX.first.food,Math.max(0,Math.floor(capLeft('food'))));if(n>0){INV.food=(INV.food||0)+n;saveInv();}toast(n>0?`保存食を${n}食もらいました`:'食べ物を入れる所がいっぱいで、受け取れませんでした');fstS().th=1;saveJobs();}
const fstOld=()=>chfTalk('fd',()=>{const F=fstS();if(F.s!==2){F.s=2;JOBST.active.push(Object.assign(tutJob(),{to:MAP.cities[0].name,from:TUTTO,what:'返事の手紙と部品の箱',key:'tut2',tut:2}));saveJobs();}toast('荷を預かりました。ハルシャへ戻りましょう');fstTop();return true;},[['','引き受ける']]);
const FSRP={guild:()=>fstRun(['fg1','fg2','fg3','fm'],'▶ 出発する',fstGo),
 fstold:()=>{const F=fstS();if(F.r==='help'&&!F.th)chfTalk('fh',()=>{fstThanks();fstOld();return true;});else fstOld();},
 tutdone:()=>fstRun(['fe','ft','fz'],'街のメニューへ',()=>{fstS().pur=fstS().pur||1;JOBST.tut=3;saveJobs();fstTop();})};
{const r0=renderCity;renderCity=function(){const p=FSRP[CITYUI.page],c=CITYUI.city;if(!p)return r0.apply(this,arguments);const $=i=>document.getElementById(i);
 $('cyTitle').textContent=c.name;$('cyDesc').textContent=CITYDESC[c.name]||c.desc;$('cyMoney').innerHTML=`所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr`;p();};
 const o0=openCity;openCity=function(c){const r=o0.apply(this,arguments);let p='';if(JOBST.tut===2)p='tutdone';else if(JOBST.tut===1){if(fstS().s===1){if(c.name===TUTTO)p='fstold';}else if(!JOBST.active.some(j=>j.tut)&&c===MAP.cities[0]&&!NEWGAME){JOBST.active.push(tutJob());saveJobs();}/* 前の版で、最初の仕事をやめて進めなくなった旅 */}
  if(p){CITYUI.page=p;renderCity();}return r;};}
// 行きの郵便を届けたとき：まだ終わりにしない（js/game.js の finishJob が聞く）。往復で1件と数える
fstMail=function(j){if(j.tut!==1)return false;Object.assign(fstS(),{s:1});guildAdd('del',-1);return true;};
/* ---- 半額の浄水器 ---- */
{const d0=ecDiff;ecDiff=function(){const L=d0.apply(this,arguments);if(!BUILDMODE&&JOBST.fst&&JOBST.fst.pur===1){const x=L.find(x=>/^i:purifier:/.test(x.k)&&x.n>0&&x.c>0);if(x){x.c-=x.c/x.n*(1-PX.first.cut);x.nm+='（1台は半額）';}}return L;};
 const n=()=>{const b=ECO&&ECO.base||{};let a=0;for(const k in b)if(/^i:purifier:/.test(k))a+=b[k][0];return a;},s0=ecSettle;ecSettle=function(){const a=n(),r=s0.apply(this,arguments);if(!BUILDMODE&&JOBST.fst&&JOBST.fst.pur===1&&n()>a){JOBST.fst.pur=2;saveJobs();}return r;};}
/* ---- 道ばたの運び屋 ---- 行きの道の途中に、燃料の切れた運搬車（作者の自作車両のカーゴRV）が止まっている。近くで止まると分けられる。離れると、通り過ぎたことになる */
const FSR={U:null,w:0,at:null,near:0,say:'',t:0,car:'own_cargo'};
function fstAt(){if(FSR.at&&FSR.at.k===MAP.roads)return FSR.at;const H=MAP.cities[0],T=cityByName(TUTTO),D=(x,z,c)=>Math.hypot(x-c.x,z-c.z);let R=null,b=1e9;
 for(const rd of MAP.roads){if(!rd.length)continue;const e=rd[rd.length-1],p=[rd[0][0],rd[0][1]],q=[e[2],e[3]],f=D(...p,H)+D(...q,T),g=D(...q,H)+D(...p,T),m=Math.min(f,g);if(m<b){b=m;R=f<=g?rd:rd.slice().reverse().map(s=>[s[2],s[3],s[0],s[1]]);}}
 if(!R)return null;const all=R.reduce((a,s)=>a+Math.hypot(s[2]-s[0],s[3]-s[1]),0);let l=0;
 for(const s of R){const d=Math.hypot(s[2]-s[0],s[3]-s[1]);l+=d;if(l<all*.38||!d)continue;const ux=(s[2]-s[0])/d,uz=(s[3]-s[1])/d;for(const o of[13,-13,17,-17]){const x=s[2]-uz*o,z=s[3]+ux*o,h=groundH(x,z);if(huOk(x,z)&&!suIn(x,z)&&!cityAt(x,z)&&Math.abs(h-groundH(s[2],s[3]))<1.2&&Math.abs(groundH(x+3,z)-groundH(x-3,z))<1.4&&Math.abs(groundH(x,z+3)-groundH(x,z-3))<1.4)return FSR.at={k:MAP.roads,x,z,a:Math.atan2(uz,ux)+.5};}}
 return null;}
const fstD=()=>FSR.U?Math.hypot(FSR.U.x-VEH.x,FSR.U.z-VEH.z):1e9;
function fstDrop(){if(!FSR.U)return;FSR.U=null;SFX.length=0;sfDrop(FSR.car);}
async function fstLoad(){const at=fstAt();if(!at)return;FSR.w=1;try{if(await sfLoad([FSR.car],()=>DRIVE.on&&fstOut()&&!CITYUI.open)){const U=arUnit(AR.M.get(FSR.car),1);Object.assign(U,{x:at.x,z:at.z,y:groundH(at.x,at.z),h:at.a});FSR.U=U;FSR.near=0;SFX.push(U);}}finally{FSR.w=0;}}
const fstTell=(s,n)=>{FSR.say=s;FSR.t=n||9;};
function fstPick(k){const F=fstS();if(!FSR.U||F.r)return;if(k==='help'){if((INV.fuel||0)<PX.first.fuel*2||Math.abs(VEH.v||0)>.5)return;INV.fuel-=PX.first.fuel;saveInv();toast(`燃料を${Math.round(PX.first.fuel*1000)}L分けました`);fstTell('「助けたんだね。じゃあ、ドレンまで気をつけて」');}
 else fstTell('「わかった。救助隊には、あたしから知らせておく」');F.r=k;saveJobs();DRIVE.hudT=5;}
function fstTick(dt){if(FSR.t>0)FSR.t-=dt;if(!FSR.U){if(!FSR.w&&fstOut()&&!fstS().r&&!fstS().s&&!CITYUI.open&&!TC.on&&!CB.on&&!SF.on&&!AR.on)fstLoad();return;}
 sfPose(FSR.U,dt);const d=fstD();if(!fstOut()||fstS().r&&d>500)return fstDrop();if(d<140)FSR.near=1;else if(FSR.near&&d>260&&!fstS().r)fstPick('pass');}
const fstHud=()=>{const F=JOBST.fst;if(!FSR.U||!F||SF.on||fstD()>140||F.r==='pass')return'';const n=x=>`<span style="font-size:15px;line-height:1.6">${x}</span><br>`;if(F.r==='help')return n('<b>ユリアス</b><small>（運び屋）</small>　「助かった！ ドレンに着いたら、礼をさせてくれ」');
 const mv=Math.abs(VEH.v||0)>.5,L=Math.round(PX.first.fuel*1000),no=(INV.fuel||0)<PX.first.fuel*2,B=(k,t,off)=>`<button data-fst="${k}" ${off?'disabled':''} style="pointer-events:auto;min-height:44px;padding:6px 16px;margin:6px 8px 0 0;font-size:15px">${t}</button>`;
 return n('<b>ユリアス</b><small>（運び屋）</small>　「燃料が切れて動けないんだ。少し分けてもらえないか」')+B('help',mv?'止まると分けられます':no?'燃料が足りません':`燃料を${L}L分ける`,mv||no)+B('pass','通り過ぎる');};
{const h0=siteHud;siteHud=function(){return fstHud()||h0.apply(this,arguments);};const u0=driveUpdate;driveUpdate=function(dt){const r=u0.apply(this,arguments);if(DRIVE.on&&!BUILDMODE&&!TOURMODE&&(JOBST.tut===1||FSR.U))fstTick(dt);return r;};
 const s0=stopDrive;stopDrive=function(){fstDrop();return s0.apply(this,arguments);};const o0=openCity;openCity=function(){fstDrop();FSR.t=0;return o0.apply(this,arguments);};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-fst]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();fstPick(b.dataset.fst);},true);
/* ---- リタの無線 ---- 運転中の上の札（js/game.js の tutHint）に出す言葉。'' なら出さない */
fstRadio=function(){if(fstHud())return'';if(FSR.t>0)return FSR.say;const j=JOBST.active.find(j=>j.tut),T=cityByName(j?j.to:TUTTO);if(!T)return'';const d=fstD();if(d<700&&!fstS().r)return'「前に止まってる車がいる。運び屋みたい。どうするかは、あんたが決めて」';
 const dx=T.x-VEH.x,dz=T.z-VEH.z,D=Math.hypot(dx,dz),dir=['北','北東','東','南東','南','南西','西','北西'][Math.round(((Math.atan2(dx,-dz)*180/Math.PI+360)%360)/45)%8],home=j&&j.tut===2;
 return D<T.r||cityAt(VEH.x,VEH.z)===T?`「${home?'見えたよ、おかえり':'着いたね'}。止まって『入る』を押して、${T.name}に入って」`:`「${T.name}は${dir}へ約${(D/1000).toFixed(1)}km。右下の小地図を見て、道に沿って進んで」`;};
