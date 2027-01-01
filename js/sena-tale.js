'use strict';
/* ==== 章「セナとの協力」と、乗組員のリタ（作者の決定 2026-12-30） ====
   ・JOBST.sen：s（1 リタが乗った・2 レアメタルを頼まれた・3 遺跡の記録を集める・4 終わり）、ore 頼まれてから掘ったレアメタル(t)、ser（1 セレスに入れる・2 記録を取った）、war セレスで戦った（あとの章で使う印）
   ・リタ：見た目は look.fix==='rita'（js/mh/eng.js の MHFIX）。名前や番号ではなく、これで見分ける。給料なし・解雇できない・失わない。街に残した人は JOBST.rita＝{at 街, c 人}
     街のほか、荒野の基地と街の店にも、ほかの人と同じように残せる。話で要る所では、どこにいても車両に合流する（rtCome）
   ・乗っている間は、命中とレーダーが良くなる。量は js/price.js の PX.sena
   ・荒野の車両は js/story-fight.js、会話は js/chalkam-tale.js・js/chalkam-sub.js、記録の数え方は js/mukade-calm.js。これらのあとに読む */
Object.assign(CHFP,{rit2:{n:'リタ',r:'乗組員',i:'harsha/rita'},seng:{n:'セナ',r:'学者',i:'dren/rojin'},shik:{n:'ピアズ',r:'死海漠族の見張りの頭',i:'kao/piaz'},grem:{n:'グレム',r:'鉱山の経営者',i:'klazo/grem'},nadi:{n:'ナディ',r:'新しい住人の代表',i:'klazo/nadi'}});
const SNT='セナとの協力',SND_='ドレン交易所',SNK='クラーゾ',snS=()=>JOBST.sen||(JOBST.sen={s:0});
Object.assign(CHFTT,{n1:SNT,n2:SNT,n3:SNT,n4:SNT,n5a:SNT,n5b:SNT,n6:SNT});
Object.assign(CHFT,{
 n1:[['rita','「三つの街の協定、聞いたよ。街どうしの荷が増えて、ギルドは大忙し」'],
  ['rita','「受付は、後輩に任せてきた。……あんたの車に、乗せてくれない？」'],
  ['rita','「昔は、どの街にも住まずに、街と街をつないで回る人たちがいた。あたしの親も、その生まれだった」'],
  ['rita','「あたしは、街の中で育った。親がしていた仕事を、自分でもやってみたいんだ」'],
  ['rita','「給料はいらない。帳簿も無線もできる。よろしくね」']],
 n2:[['','市場の奥の机で、老人が紹介状を開いた。'],
  ['seng','「わしはセナ。遺跡の記録を読んでおる」',()=>JOBST.story.ch<1],
  ['seng','「ゲーティアの字だ。……あの男が人をほめるとは、めずらしい」'],
  ['seng','「頼みがある。遺跡の信号を読み取る機械を作っておる。レアメタルが1t要る。クラーゾの地下で採れる物がいい」'],
  ['rit2','「手、ふるえてるけど、大丈夫？」'],['seng','「年だ。細かい仕事は、肩の腕がやってくれる」']],
 n3:[['','掘った鉱石を積み終えて、車両へ戻る途中。リタが、壁の白い手の絵の前で足を止めた。'],['rit2','「この絵、昔の人が描いたんだ。……ちゃんと残ってるんだね」']],
 n4:[['','セナがレアメタルを機械に組みこみ、電気を入れた。まだ何も置いていないのに、針が動いた。'],
  ['seng','「おかしい。何に反応しておる。……お嬢さん、その耳飾りを見せてくれ」'],['rit2','「これ？ 親からもらった、たった1つの物だよ」'],
  ['seng','「石の中に、記録の部品が入っておる。今の街では作れん物だ。信号が残っているが、あちこち欠けておる」'],
  ['seng','「4つの大きな遺跡の記録があれば、欠けた所を埋められるかもしれん」'],
  ['rit2','「何の信号なのか、親は何も言わなかった。……知りたい。一緒に行ってくれる？」']],
 n5a:[['rit2','「塔には触らない。古い記録を1つ、探しに来ただけ」'],['shik','「武器を下ろせ。……掘る間、横で見ている。塔に近づいたら撃つ」']],
 n5b:[['shik','「言ったとおりにしたな。行け」']],
 n6:[['seng','「そろったな。欠けた所を埋めるぞ。……よし。初めから終わりまで、つながった」'],
  ['seng','「この信号は、2人で送る作りになっておる。1人が耳飾りを持ち、もう1人が送る」'],
  ['seng','「だが、これだけでは外で使えん。足りない部品が要る。谷の遺跡と、青い塔から、似た物が出たと聞いておる」'],
  ['rit2','「この耳飾りを最初に持っていたのは、どんな人だったんだろう」'],
  ['seng','「ヴェガを調べるといい。あの船には、まだ誰も読んでいない記録がある。何か見つけたら、ルーメに見せろ。あの街は、観測の記録をいちばん多く持っておる」'],
  ['rit2','「決まりだね。行こう」']]});
/* ================= リタ ================= */
const rtIs=c=>!!c&&!!c.look&&c.look.fix==='rita',rtCar=()=>BUILDMODE?null:crew.find(rtIs)||null;
const rtOn=()=>{const c=rtCar();return c&&c.health>=20&&!suOut(c)?c:null;};
function rtNew(){hireCrew({name:'リタ',best:'acct',pay:0});const n=crew[crew.length-1];n.col='#e23a5a';n.look=Object.assign({},lookOf(n),{fix:'rita',sex:1,ht:158,wt:-20,hair:7,hat:0,beard:0,glove:0,acc:0});n.mood=90;crewSave();return n;}
const rtUi=()=>{rescueCrew();redecideAll();calcStats();renderSide();};
function rtPut(c){c=Object.assign({},c);if(crew.some(x=>x.id===c.id))c.id=crew.reduce((a,x)=>Math.max(a,x.id),-1)+1;crew.push(crewMotion(c,crew.length));crewSave();}
// 今いる所。[場所の名前, 車両に乗せる働き] か null
function rtFind(){const R=JOBST.rita;if(R&&R.c)return[R.at,()=>{rtPut(R.c);delete JOBST.rita;saveJobs();return true;}];
 const S=(JOBST.stay||[]).find(q=>rtIs(q.c));if(S)return[S.at,()=>{rtPut(S.c);JOBST.stay=JOBST.stay.filter(q=>q!==S);saveJobs();return true;}];
 for(const b of[...BA.L,...BA.T]){const r=(b.C||[]).find(rtIs);if(r)return[b.c?b.c+'の店':'荒野の基地',()=>{const d=dnL().find(d=>d.b&&dnC(d)===r);if(d)dnSaved(d);return!bwBoard(b,r);}];}return null;}
// 話で要るとき：どこにいても車両に乗る
function rtCome(){const d=rtCar();if(d){const q=dnL().find(q=>!q.b&&q.id===d.id);if(q)dnSaved(q,1);return;}const f=rtFind();if(f&&f[1]()){rtUi();toast('リタが車両に合流しました');}else if(!f){rtNew();rtUi();}}
function rtLeave(city){const c=rtCar();if(!c||crew.length<2)return;JOBST.rita={at:city.name,c:bwRec(c)};saveJobs();dismissCrew(c);rtUi();toast(`リタを${city.name}に残しました`);}
{const q0=quitters;quitters=function(){return q0().filter(c=>!rtIs(c));};
 const l0=dnLose;dnLose=function(d){const c=dnC(d);if(!rtIs(c))return l0.apply(this,arguments);dnSaved(d,1);if(!d.b)toast('リタは、自分で歩いて車両へ戻りました');};
 // 乗っている間の効き目
 const j0=jobE;jobE=function(k){const e=j0.apply(this,arguments);return k==='scout'&&rtOn()?Math.min(2.5,e+PX.sena.sen):e;};
 const f0=cbFireShot;cbFireShot=function(){if(arguments[7]/* 自分が撃つとき */&&DRIVE.on&&rtOn())arguments[8]=Math.min(90,(arguments[8]||0)+PX.sena.aim);return f0.apply(this,arguments);};
 // 乗組員の画面
 const r0=renderCrewP;renderCrewP=function(){const r=r0.apply(this,arguments);if(BUILDMODE)return r;const box=document.getElementById('crewBox'),city=CREWP.city,c=rtCar(),h3=box.querySelector('h3'),row=(t,b)=>{const d=document.createElement('div');d.id='rtRow';d.style.cssText='display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0 8px;font-size:14px';d.innerHTML=`<span>${t}</span>${b||''}`;h3.after(d);return d.querySelector('button');};
  if(c){const l=box.querySelector(`[data-look="${c.id}"]`),f=box.querySelector(`[data-fire="${c.id}"]`);if(l)l.remove();if(f){const b=f.cloneNode();b.removeAttribute('data-fire');b.id='rtOff';b.textContent='街に残す';b.disabled=crew.length<2;b.style.minHeight='40px';f.replaceWith(b);b.onclick=()=>{rtLeave(city);renderCrewP();};}
   if(rtOn())row(`リタがセンサーを見ています：命中の補正 +${PX.sena.aim}%・レーダー +${Math.round(35*PX.sena.sen)}%`);}
  else{const f=rtFind();if(f){const here=city&&JOBST.rita&&JOBST.rita.at===city.name,b=row(`リタは${f[0]||'街'}にいます`,here?'<button style="min-height:40px;padding:4px 12px">車両に乗せる</button>':'');if(b)b.onclick=()=>{if(f[1]()){rtUi();toast('リタが車両に乗りました');}renderCrewP();};}}
  return r;};}
/* ================= 「依頼」の画面 ================= */
const snOre=()=>(snS().ore||0)>=PX.sena.ore-.01&&(INV.rare||0)>=PX.sena.ore-.01,snAll=()=>mkRn()>=MKC.ruin.length&&snS().ser===2;
function snBox(c){const S=snS(),n=c.name,F=h=>chfFrame(SNT,h),need=PX.sena.ore;
 if(S.s===0)return n===CHFH?F(chfRow('rita','ギルドの前で、荷物をまとめている',chfBtn('n1','話を聞く'))):'>ハルシャの流れ者ギルドの前で、リタが待っています';
 if(S.s===1)return n===SND_?F(chfRow('seng','机いっぱいに、古い機械を広げている',chfBtn('n2','紹介状を渡す'))):'>ゲーティアの紹介状を、ドレン交易所の学者セナに渡しましょう';
 if(S.s===2){if(n===SND_&&snOre())return F(chfRow('seng','組みかけの機械の前にいる',chfBtn('n4',`レアメタルを${need}t渡す`)));
  if(n===SNK)return F(chfRow('grem',`「掘るのは1日に${qtyS('rare',PX.klazo.ore)}までだ。${Math.ceil(need/PX.klazo.ore)}日かかる。約束だからな、誰が頼んでも変えん」`)+chfRow('nadi','「空気の機械、1台新しくなったよ。咳をする人が減った」')+`<div style="margin-top:8px">大空洞で掘ったレアメタル　${qtyS('rare',Math.min(need,S.ore||0))} ／ ${need}t${snOre()?'。ドレンのセナに届けましょう':''}</div>`);
  return snOre()?'>レアメタルを、ドレン交易所のセナに届けましょう':`>クラーゾの大空洞で、レアメタルを${need}t掘りましょう（いま${qtyS('rare',Math.min(need,S.ore||0))}）`;}
 if(S.s===3){mkRec(0);if(snAll())return n===SND_?F(chfRow('seng','集めた記録を待っている',chfBtn('n6','4つの記録を渡す'))):'>4つの遺跡の記録がそろいました。ドレン交易所のセナに見せましょう';
  return'>4つの大きな遺跡で、信号の記録を集めましょう：'+MKC.ruin.map(r=>`${r} ${(r==='セレス'?S.ser===2:mkMem().r[r])?'✓':r==='セレス'?'（車両を止めて、人が探す）':`（${MKC.dig}t以上掘る）`}`).join('・');}
 return n===SND_?F(chfRow('seng','「まずはヴェガだ。谷の遺跡と青い塔の部品も、気にかけておいてくれ」')):'';}
{const s0=chfSubs;chfSubs=c=>chfDone()?[snBox(c),...s0(c)]:s0(c);
 const g=MKSN.got;Object.defineProperty(MKSN,'got',{get:()=>JOBST.sen&&JOBST.sen.s>=4?'「信号は、初めから終わりまでつながった。だが、これだけでは外で使えん。足りない部品は、谷の遺跡と、青い塔だ」':g,enumerable:true});}
Object.assign(CHFA,{
 n1:()=>chfTalk('n1',()=>{const S=snS();if(S.s)return;S.s=1;rtCome();toast('リタが車両に乗りました。仕事は「乗組員」の画面で選べます');}),
 n2:()=>{rtCome();chfTalk('n2',()=>{snS().s=2;snS().ore=0;});},
 n4:()=>{if(!snOre())return;rtCome();chfTalk('n4',()=>{if(snS().s!==2)return;INV.rare-=PX.sena.ore;if(INV.rare<qtyMin('rare'))delete INV.rare;saveInv();snS().s=3;mkRec(0);});},
 n6:()=>{rtCome();chfTalk('n6',()=>{if(snS().s!==3)return;snS().s=4;addRep(SND_,PX.sena.rep);toast('ドレン交易所の信用が上がりました');});}});
/* ---- 大空洞で掘る ---- */
{const d0=dpNote;dpNote=function(k){const S=JOBST.sen,a=INV.rare||0,r=d0.apply(this,arguments);if(BUILDMODE||k!=='ore'||!S||S.s!==2)return r;const n=(INV.rare||0)-a;if(n>0){const f=!S.ore;S.ore=(S.ore||0)+n;saveJobs();if(f)setTimeout(()=>{if(DPZ.on){rtCome();chfCalm({k:'n3',who:'リタ',ok:()=>DPZ.on&&DRIVE.on});}},4500);}return r;};}
/* ================= セレス ================= */
const snC=()=>MAP.ruins.find(r=>r.name.includes('セレス')),snAt=()=>{const c=snC();return c?Math.hypot(c.x-VEH.x,c.z-VEH.z):1e9;},snOn=()=>!BUILDMODE&&chfDone()&&!!JOBST.sen&&JOBST.sen.s===3;
const SNW={U:null,K:[],go:0,t:0,gap:0};
function snDrop(){if(!SNW.U)return;for(const U of SNW.U){const i=SFX.indexOf(U);if(i>=0)SFX.splice(i,1);}SNW.U=null;for(const k of new Set(SNW.K))sfDrop(k);}
// 話が付いた車両は、戦う相手から外し、少し離れて付いてくる
function snWatch(){const U=SF.U,K=SF.o.cars;SF.U=[];SF.o=Object.assign({},SF.o,{cars:[]});sfEnd();snDrop();Object.assign(SNW,{U,K,go:0});SFX.push(...U);DRIVE.hudT=5;}
const snYes=()=>chfWild('n5a',()=>{snS().ser=1;saveJobs();toast('車両を止めると、記録を探せます');});
const snBack=()=>{SNW.gap=snAt();};
function snStop(){rtCome();snBack();sfStart({cars:['bkz_sea','bkz_ten','bkz_sea'],name:'死海漠族の車両3台',say:'「止まれ。この塔に手を出す者は、通さない」',
 opts:()=>[['talk','話す',()=>{snWatch();snYes();}],['back','引き返す',()=>{SF.st='leave';SF.t=0;DRIVE.hudT=5;toast('リタ「今日はやめよう。準備してから、また来ればいい」');}],['fight','戦う',sfFight]],
 end:r=>{snBack();if(r==='win'){const S=snS();S.ser=1;S.war=1;toast('勝ちました。車両を止めると、記録を探せます');}else toast('振り切りました。セレスへ近づくと、また止められます');}});}
function snFollow(dt){if(SF.on)return;const[fx,fz]=fwdW();if(SNW.go&&(SNW.t+=dt)>10)return snDrop();SNW.U.forEach((U,i)=>{const s=[-1,1,0][i],b=L/2+U.hl+16+(i===2?U.hl*2+12:0),e=s*(W/2+U.hw+5);let dx=VEH.x-fx*b-fz*e-U.x,dz=VEH.z-fz*b+fx*e-U.z;if(!SNW.go&&Math.hypot(dx,dz)>220){/* 大きく遅れたら、後ろの見えない所まで寄せる */const x=VEH.x-fx*(b+110)-fz*e,z=VEH.z-fz*(b+110)+fx*e;if(huOk(x,z)&&!cerHit(x,z)){U.x=x;U.z=z;U.h=VEH.h;dx=VEH.x-fx*b-fz*e-x;dz=VEH.z-fz*b+fx*e-z;}}const px=U.x-VEH.x,pz=U.z-VEH.z,q=Math.hypot(px,pz)||1;if(SNW.go){dx=px;dz=pz;}const d=Math.hypot(dx,dz),R=U.hl+Math.max(L,W)/2+6;if(q<R){dx+=px/q*(R-q)*4-pz/q*8;dz+=pz/q*(R-q)*4+px/q*8;}
  sfGo(U,d>4?dx:0,d>4?dz:0,SNW.go?55:Math.min(150,Math.abs(VEH.v||0)*.9+d*1.2),1,dt,90);});}
let snT=0;
chfTicks.push(dt=>{if(SNW.U)snFollow(dt);if((snT-=dt*Math.max(1,timeScale))>0)return;snT=.5;if(!snOn()||snS().ser)return;const d=snAt();if(SNW.gap&&d>SNW.gap+500)SNW.gap=0;if(d>1850||!sfFree()||CHFW.on)return;const lim=SNW.gap?SNW.gap-250:1850;
 if(Math.abs(VEH.v||0)>1){if(d<lim&&sfSpot(d<900?2:d<1400?1:0))snStop();}
 else if(d<700&&d<lim+200&&!sfSpot(2)){/* 車両の並べない所まで来て止まったとき。歩いて近づいてくる */rtCome();snYes();}});
{const s0=stopDrive;stopDrive=function(){const r=s0.apply(this,arguments);if(!DRIVE.on)snDrop();return r;};const o0=openCity;openCity=function(){snDrop();return o0.apply(this,arguments);};
 const h0=siteHud;siteHud=function(){const h=h0.apply(this,arguments);if(!snOn()||SF.on||TC.on||snS().ser===2)return h;const d=snAt();if(d>2600)return h;const c=snC(),t=!snS().ser?`セレス　${dmDir({x:c.x,z:c.z})}`:d<c.r+40?SUJ?'セレスの記録を探しています':Math.abs(VEH.v||0)>.5?'車両を止めると、セレスの記録を探せます':'右の印を押すと、人が降りてセレスの記録を探します':`セレスへ　${dmDir({x:c.x,z:c.z})}`;return h+(h?'<br>':'')+t;};}
// 人が降りて探す。出入りと歩き方は、外の行動（js/suit-gear.js）と同じ
SUJN.rec='記録探し';SUMK.rec=SUMK.look;{const D=Object.getOwnPropertyDescriptor(SUJN,'look');Object.defineProperty(SUJN,'look',{get:()=>SUJ&&SUJ.sn?SUJN.rec:D.get?D.get():D.value,enumerable:true,configurable:true});}
{const d0=dnDropJob;dnDropJob=()=>{const q=d0();if(q)return q;if(!snOn()||snS().ser!==1)return null;const c=snC();if(snAt()>c.r+40)return null;const P=owPick('haul',2),why=P.length?'':'外へ出られる人がいません',a0=Math.atan2(VEH.z-c.z,VEH.x-c.x);let T=null;for(const a of[1.2,-1.2,.6,-.6,0,1.8,-1.8]){const r=L/2+14,x=VEH.x+Math.cos(a0+a)*r,z=VEH.z+Math.sin(a0+a)*r;if(huOk(x,z)&&!cerHit(x,z)&&!chkWater(x,z)){T=[x,z];break;}}
  if(!T)return null;return{k:'rec',P,T,on:0,ok:!why,why};};
 const g0=suGo;suGo=function(q){g0.apply(this,arguments);if(SUJ&&q.k==='rec'){SUJ.k='look';SUJ.sn=1;SUJ.need=.5;}};
 const e0=suDone;suDone=function(){const J=SUJ;if(!J||!J.sn)return e0.apply(this,arguments);J.st='back';const S=snS();S.ser=2;mkMem().r['セレス']=1;saveJobs();toast(`セレスで、信号の記録を見つけました（${mkRn()}/4）。${snAll()?'ドレン交易所のセナに見せましょう':'残りの遺跡も回りましょう'}`);
  setTimeout(()=>{const go=()=>{SNW.go=1;SNW.t=0;};if(SNW.U)chfCalm({k:'n5b',who:'ピアズ',ok:()=>!!SNW.U&&DRIVE.on&&!CITYUI.open&&snAt()<2600,end:go,no:go});},3000);};}
