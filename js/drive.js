/* ==== 走りの仕組み（作者の指示 2026-12-19）：重さ・馬力・移動装置・地面・坂・凹凸・積んだ荷で、走りが変わる ====
   数字の元：D:\Documents\voxel-tools\game_shots\2026-12-19\drive\model.js（確認ページ「走りの数字の叩き台」と同じ式）
   速さ(km/h)＝0.274×馬力×力の伝わり÷(総重量×(進みにくさ＋坂の重さ×坂の急さ))。これに風の抵抗（下の mvAir）と、足回りが耐えられる速さ sc を足して解く。坂でのすべりと凹凸の分を引く
   馬力÷総重量は、そのままでなくゆるめて使う（作者の指示 2026-12-20）：1tあたり MVP0 馬力より少ないときは、足りない分を底上げする（mvHpt。TN.drvW＝1 で、ゆるめる前の厳しさ）
   数字はすべて仮。全部のファイルのいちばん最後に読む（ほかの関数を置き換えるため） */
// eff=力の伝わり R=地面ごとの進みにくさ(%) T=加速 stop=横歩きの止まる pv=その場で向きを変える速さ(0＝できない) tn=走って曲がる速さ rm=最小の回転半径(車体の長さの何倍か) gp=速いときの曲がる踏ん張り sp=坂の重さ cs=地面ごとの登れる坂(°) slip=限界の坂でのすべり bl=限界の凹凸で失う速さ
const MVSF=['道','固い地面','岩場','砂・砂丘','泥'],MVSPD=[1.35,1,0.6,0.7,0.35];
// sc＝足回りが耐えられる速さ(km/h。道・固い地面・岩場・砂・泥)。
const MVG={
  tire:{n:'タイヤ',eff:.80,sc:[190,180,105,95,60],R:[2.5,4,12,14,35],T:.8,stop:.6,pv:0,rm:1,gp:1,tn:1.1,sp:.75,cs:[24,24,20,13,8],slip:.6,bl:.85},
  // 二輪・トライク（作者の指示 2026-12-23「二輪車で100kmを超えるように」。荷は少なく、砂と泥に弱い）
  two:{n:'二輪',eff:.85,D:4e-6,sc:[0,0,95,85,48],R:[2.2,4,13,19,44],T:.6,stop:.55,pv:0,rm:1.1,gp:1,tn:1.6,sp:.75,cs:[26,25,19,11,6],slip:.6,bl:.9},
  three:{n:'トライク',eff:.82,D:5.6e-6,sc:[0,0,85,75,42],R:[2.4,4,12.5,16,39],T:.7,stop:.55,pv:0,rm:1.1,gp:.95,tn:1.15,sp:.75,cs:[25,24,20,12,7],slip:.6,bl:.88},
  track:{n:'履帯',eff:.70,sc:[115,105,78,84,62],R:[4.5,6,9,9,14],T:1,stop:.5,pv:1,gp:.9,tn:.95,sp:.6,cs:[32,32,30,24,18],slip:.4,bl:.7},
  tri:{n:'三角の履帯',eff:.65,sc:[108,100,78,82,62],R:[5,6.5,8,8,12],T:1,stop:.5,pv:.9,gp:.95,tn:1,sp:.6,cs:[32,32,31,26,20],slip:.4,bl:.6},
  leg:{n:'脚',eff:.80,sc:[100,100,92,88,80],R:[5,5,6,7,10],T:.7,stop:.35,pv:1.15,gp:1.05,tn:1.05,sp:.16,cs:[62,62,60,46,38],slip:.08,bl:.3},
  biped:{n:'二足',eff:.90,sc:[190,180,105,95,72],R:[2.5,4,11.5,14.5,21],T:.8,stop:.45,pv:1.4,gp:1.05,tn:1.15,sp:.38,cs:[40,40,38,27,20],slip:.2,bl:.4},
  bipedT:{n:'履帯の足の二足',eff:.90,sc:[190,180,102,95,70],R:[2.5,4,12.5,13.5,21],T:.8,stop:.5,pv:1.15,gp:.95,tn:1.05,sp:.5,cs:[34,34,31,26,20],slip:.35,bl:.55}};
// 多脚（4本以上の脚）の登坂（作者の指示 2026-12-28「二脚はジャンプ、四輪は速度と安定性で優れているので、多脚のメリットを追加したい。登坂能力を上げたい」）：
// 登れる坂を 48°→62° に、坂で失う速さを約半分にした。MVLG.old＝大きな段の崖と街の中だけで使う、前の限界（崖の段は道か崩れた斜面で越える決まりと、街の壁を守る）。bal＝重心の高さ・荷の偏りで減る分の効き
const MVLG={old:[48,48,46,34,28],bal:.15},mvLeg4=k=>k==='leg'||k==='lwalk';
const mvOldHill=(x,z)=>!TC.on&&(bowlCliff(x,z)||MAP.cities.some(c=>Math.hypot(c.x-x,c.z-z)<c.r));
// 足先が車輪の脚（作者の指示 2026-12-25）：平地は車輪で走り（lroll＝タイヤと同じ数字）、タイヤで進めない所は脚で歩く（lwalk＝ふつうの多脚と同じ数字で、速さだけ sk 倍に落とす）。切り替えは js/wheel-leg.js
MVG.lroll=Object.assign({},MVG.tire,{n:'車輪の脚（車輪で走行）',pv:1});MVG.lwalk=Object.assign({},MVG.leg,{n:'車輪の脚（脚で歩行）',sk:.8});
// 1tあたりの馬力をゆるめる。重い・非力な車両ほど大きく底上げするが、馬力を足す・軽くするほど速い関係は残る
const MVP0=14,mvHpt=p=>p<=0?0:p>=MVP0?p:MVP0*Math.pow(p/MVP0,TN.drvW);
// 速さを上げる割合（作者の指示 2026-12-25「速度だけは大きく変えたい。二輪車で100キロ以上、四輪車でも90キロ出るくらいの方が走っている感じがある」）。力を何倍かにして解く。燃料は、元の力で同じ距離を走ったのと同じだけ使う
const MVFAST=2.6,MVFAST2=1.3,mvFast=G=>G.D?MVFAST2:MVFAST;
const mvTop=(x,c)=>x/Math.sqrt(1+(x/c)**2);
// 車体の形（作者が選択 2026-12-25「3にします」：細かい形は風、全体の体つきは安定）。形を測るのは js/shape.js。測る前は、幅と階数からの見当を使う
let mvShape=()=>null;
// 二足の、ふらつきによる頭打ち。c に近づくほど伸びにくい
const mvStab=(v,c)=>v/Math.pow(1+Math.pow(v/c,4),.25);
// 二輪・トライクは、背が高いほどバランスが悪くなって遅い（作者の指示 2026-12-25「高さ次第でバランスの悪化を見て速度を落とす」）。返すのは速さの倍率
// 形のまん中の高さ1.3m・重心の高さ0.95mまでは影響なし（見本の二輪は全部この中）。トライクは車輪の幅が広いほど高くまでよい
const mvTall=(k,sh)=>{if(k!=='two'&&k!=='three')return 1;const q=k==='three'?Math.sqrt(Math.max(1,mobHalf()/.5)):1,b=Math.max(sh?sh.y/1.3:0,smallCG()/.95)/q;return b<=1?1:1/(1+1.8*(b-1));};
// 最高の速さは風の抵抗 D で決める（二輪は作者の了承、全部の車両は作者の指示 2026-12-23）。二輪・トライクの D は決まった値、ほかは 風を受ける広さ（幅×高さ m2。脚の長さは細いので数えない）×MVAIR。sc＝足回りが耐えられる速さ（近づくほど伸びにくい。0＝なし）。力＝速さ×進みにくさ＋D×速さの3乗÷重さ、を解く。
const MVAIR=.35e-5;
/* ---- 速さを決める3つの重み（作者の指示 2026-12-28「重心のバランスとエンジンの馬力、空力の重みを強く。操縦席の見通しの設定は消す」） ----
   ・馬力：装置ごとの、ふつうの馬力（1tあたり。ref）を1とし、それより強いほど余計に速く、弱いほど余計に遅い。登れる坂の限界には掛けない
   ・空力：風の抵抗そのものを強くし、正面の傾き（受けやすさ c）の違いも余計に効かせる
   ・重心：本当の重さから求めた重心の高さと足回りの幅の比（r。装置ごとのふつうを1とする）で、速さそのものを増減する。左右・前後の偏りでも遅くなる
   前は「ふらつきで頭打ち」の形だったので、頭打ちの車両は馬力を足しても軽くしても速くならなかった。3つを掛け算にして、どれも必ず効くようにした
   （二足だけは、平らな所で四輪より遅く、でこぼこ・泥・坂で速い性格を残すため、頭打ちのまま。頭打ちの高さが馬力と重心で動く） */
const MVK={ref:{tire:24,tri:14,track:13,leg:14,biped:35,bipedT:35,lroll:24,lwalk:14,two:130,three:62},hi:.4,lo:.25,top:1.35,sc:[.3,.3,.2,.2,.2],pw:{tire:1.4,lroll:1.4,tri:1.15,track:1.15,leg:1.2,lwalk:1.2,biped:1.2,bipedT:1.2},air:3.2,air2:1.15,form:1.6,
  r:{tire:.72,tri:.65,track:.65,leg:1,lroll:1,lwalk:1,biped:.14,bipedT:.14},be:.6,bcap:92,fu:.82,dz:.06,dx:{leg:.4,lroll:.4,lwalk:.4,biped:.55,bipedT:.55,two:.55,three:.8},off:[1.6,.7]};
/* 重さと速さ（作者の決定 2026-12-31「案Cを入れます」。数字は仮）：総重量（積んだ荷も入る）が重いほど、最高の速さと加速に同じ割合を掛ける。全部の車両に同じ1つの式で、境目はない。
   MVHV.w＝効き方が変わっていくまん中の重さ(t)、p＝強さ。33tで0.98・100tで0.85・334tで0.56・1060tで0.34。登れる坂・止まる強さには掛けない */
const MVHV={w:100,p:.23},mvHv=w=>Math.pow(1+(w/MVHV.w)**2,-MVHV.p);
const mvPw=(k,h)=>{const x=h/(MVK.ref[k]||20);return clamp(Math.pow(x,x>1?MVK.hi:MVK.lo),.7,MVK.top);};
const mvAir=(P,x,k)=>{let v=Math.min(P/x,Math.cbrt(P/k));for(let i=0;i<7;i++)v-=(x*v+k*v*v*v-P)/(x+3*k*v*v);return v;};
const MVMAN=.08; // またがって乗る人1人の重さ(t)
const mvMen=()=>cyKind()&&cyOpen()?Math.min(crew.length,cySeats().length)*MVMAN:0;
const mvTri=()=>tireMode()&&tireCfg().t==='tritrk';
let wlRoll=()=>true; // 車輪の脚が、いま車輪で走っているか（js/wheel-leg.js）
const mvKind=()=>mvTri()?'tri':cyKind()||(wlOn()?wlRoll()?'lroll':'lwalk':mobKind()),mvWheel=k=>k==='tire'||k==='tri'||k==='two'||k==='three';
// 足回りの重さ(t)・地面に着く広さ(㎡)・支えられる重さ(t)
function mvGear(){let wt=0,area=0,cap=0;try{const k=mvKind();
  if(k==='track'){for(const R of TK.rows||[])for(const u of R.units){const A=Math.abs(u.spr.x-u.idl.x)*R.tw;area+=A;wt+=A*.6*(u.rw||CFG.wr||.36)/.36;cap+=A*25;}}
  else if(mvWheel(k)){const t=k==='tri';for(const q of tirePts()){const d=q.R*2,w=q.w;wt+=d*d*w*(t?.5:.35);area+=d*w*(t?.7:.25);cap+=d*d*w*(t?6:7);}}
  else{const G=legGeom(),n=G.pts.length,f=G.f;wt=3*Math.pow(f,2.2)*n;area=f*f*(k==='bipedT'?2.5:1)*n;cap=30*f*f*(k==='leg'||k==='lroll'||k==='lwalk'?1:1.3)*n;}}catch(e){}
  wt*=ltFrame()?1:WTK.gear;return{wt,area:Math.max(.1,area),cap:Math.max(.1,cap)};}
{const _c=calcStats;calcStats=function(){const r=_c.apply(this,arguments);if(STATS){const g=mvGear();STATS.gear=g;STATS.men=mvMen();STATS.weight=(STATS.weight||0)+g.wt+STATS.men;}return r;};}
// 乗り越えられる凹凸（段差）の高さ(m)
// 長い腕でつながった車輪（バギー）の、ふつうのばねより余計に動く長さ(m)。腕は上下に約25°ずつ振れ、ふつうのタイヤのばねは半径の0.75倍動く。いちばん短い車輪に合わせ、二輪と同じ「半径の1.15倍」までにする
// バギーだけの足し算ではなく、腕の長さとばねのかたさから決まる。腕の短い車両は 0 のまま（速さの見直し 2026-12-25）
const MVSWING=2*Math.sin(25*Math.PI/180);
function mvLong(){if(!tireMode()||typeof bgOn!=='function'||!bgOn())return 0;let e=9,rm=0;try{const d=bgDim();for(const q of tirePts()){rm=Math.max(rm,q.R);if(q.under)return 0;const X=q.x*FRONT,z=q.s*q.zc-q.w/2+Math.min(.09,q.w*.25),fr=X>(d.xc0+d.xc1)/2;
    const arm=fr?z-bgHf(d,X):Math.hypot(Math.min(1.18,d.xc0-X+.04),z-Math.min(d.hb,bgHf(d,X+1)));e=Math.min(e,arm*MVSWING*suspK()-.75*q.R);}}catch(x){return 0;}return rm?clamp(e,0,rm*.65):0;}
{const _s=mobStepCap;mobStepCap=function(){if(mvTri()){let r=.4;for(const q of tirePts())r=Math.max(r,q.R);return r*.7;}if(cyKind()){let r=9;for(const q of tirePts())r=Math.min(r,q.R);return r*1.15;}if(wlOn()&&wlRoll()){const G=legGeom();return(G.fh||.4)*(G.toeS||1)*1.15;/* 脚がばねの代わりに上下するので、バギーと同じ割合 */}return _s()+mvLong();};}
// 依頼で預かっている荷の重さ(t)
function mvJobWt(){try{const u=jobUse();return u.big*CAPX.box+u.small+u.liquid*.9+(u.rad||0);}catch(e){return 0;}}
// 地面の種類を5つに分ける。k は同じ分類の中での走りにくさの差
const mvSand=/砂/,mvRock=/岩|瓦礫/;
function mvSurf(i){const s=SURF[i]||SURF[0];if(s._mv)return s._mv;const c=s.mv!=null?s.mv:s.name==='道'?0:s.name==='泥地'?4:mvSand.test(s.name)?3:mvRock.test(s.name)?2:1;return s._mv={c,k:clamp(MVSPD[c]/s.spd,.7,2.5)};}
// 重心の高さ・車体の長さ・荷の偏りで変わる、登れる坂の倍率
const mvBal=k=>{const b=mobLimits().slope/MOB[mobKind()].slope;return k==='biped'||k==='lroll'?1-(1-b)*.35:b;};
// 多脚は胴体を水平に保てるので、減る分は MVLG.bal だけ（試験場の自動運転・競争・標識も、この数字で道を選ぶ）
{const _l=mobLimits;mobLimits=function(){const r=_l.apply(this,arguments);if(mobKind()==='leg'){const m=MOB.leg.slope;r.slope=m-(m-r.slope)*MVLG.bal;}return r;};}
// その場所で足回りが登れる坂(°)。grade＝今の坂（ゆるいときは場所を調べない）
const mvHill=(M,c,grade,x,z)=>(mvLeg4(M.k)&&grade>MVLG.old[c]*.8&&mvOldHill(x,z)?MVLG.old[c]*.92:M.G.cs[c]*mvBal(M.k))*TN.drvC*(grade>8?mtGrip(x,z):1);
// 今の車両の走りの値。load＝荷の重さ(t)。同じ1コマの中では使い回す
let MVC=null;
// 積める荷の目安：車両の重さの何倍か（実物の鉱山用ダンプで約1.4倍）。足回りが強くても、これを超えると遅くなる。二輪・トライクは足回りだけで決まる
const MVLOAD=1.5;
function mvState(load){if(load==null)load=invWeight()+mvJobWt();const hp=enginePower(),W0=STATS.weight||1,sh=mvShape(),key=load.toFixed(2)+'|'+hp+'|'+W0+'|'+mvKind()+'|'+L+'|'+TN.drvW+'|'+(CFG.gear||'')+'|'+(sh?sh.id:0);if(MVC&&MVC.key===key&&MVC.st===STATS)return MVC;
  // 重すぎると遅くなり、1.5倍で動けない。旅では、荒野で動けなくなって困らないよう、のろのろとは進める
  const k=mvKind(),G=MVG[k]||MVG.track,q=STATS.gear||mvGear(),w=W0+load;let low=1,up=1;
  if(hp>0){low=up=0;for(const e of engList()){const d=ENGINES[e.t];if(!engFueled(e)||!d.hp)continue;low+=(d.low||1)*d.hp/hp;up+=(d.up||1)*d.hp/hp;}}
  const hpt=mvHpt(hp/w),pr=w/q.area,cap=k==='two'||k==='three'?q.cap:Math.min(q.cap,W0*(1+MVLOAD)),over=w/cap,om=over<=1?1:Math.max(BUILDMODE?0:.15,1-(over-1)*2),step=Math.max(.1,mobStepCap());
  const F=mvFast(G),cg=mvCG(),pw=mvPw(k,hpt),frm=sh?Math.pow(sh.c/SHPC0,MVK.form):1,gr=mvGearSet(),hv=mvHv(w),M={hv,cg,pw,gr,rev:mvEngLim()*gr.lim,key,st:STATS,k,G,w,W0,load,hp,hpt,pr,over,om,low,up,step,crawl:hp<=0,sh,
    // 風：二輪・トライクは、またがる人の分(0.5㎡)を足した広さで決まった値を増減する
    D:G.D?G.D*MVK.air2*(sh?clamp((sh.S*frm+.5)/(k==='two'?.85:1.3),.6,2.5):1):MVAIR*MVK.air*(sh?sh.S*frm:W*(Math.max(1,STATS.floors||0)*LH+Math.min(FY,1.5))),
    bal:mvBalV(k,cg),cap2:k==='biped'||k==='bipedT'?MVK.bcap*mvBalV(k,cg)*Math.pow(pw,.6):0,off:mvOff(k,cg),tall:mvTall(k,sh)};
  M.R=(c,m)=>G.R[c]/100*(m||1)*(c>=3?clamp(Math.sqrt(pr/10),.7,2):1);
  // 登れる坂(°)：装置と地面の限界と、馬力で時速1kmを保てる坂の低い方。燃料切れのときは、のろのろと登れる（動けなくならないように）
  M.pow=(c,m)=>{if(M.crawl)return 90;const x=(.274*F*hpt*low*gr.hill*G.eff-M.R(c,m))/G.sp;return x>=1?90:x<=0?0:Math.asin(x)*180/Math.PI;};
  // 脚は、重心の高さ・車体の長さ・荷の偏りで減る分も入れて出す（画面の数字と、本当に登れる坂をそろえる）
  M.climb=(c,m)=>Math.min(G.cs[c]*TN.drvC*(mvLeg4(k)?M.bal==null?M.bal=mvBal(k):M.bal:1),M.pow(c,m));
  M.P=u=>.274*F*(MVK.pw[k]||1)*pw*hpt*(1+(low*gr.hill-1)*Math.min(1,u/10))*G.eff;
  M.bump=h=>h<=0?1:1-G.bl*Math.pow(Math.min(1,h/step),.8);
  // o＝画面で「風で」「背の高さで」遅くなる分を出すときだけ使う（1＝風の抵抗が半分で安定なし、2＝安定なし）
  M.v=(c,d,h,m,o)=>{if(!engList().length)return 0;if(M.crawl)return 3*om;d=d||0;const up_=Math.max(0,d),P=M.P(up_),r=M.R(c,m),x=Math.max(r*.7,r+G.sp*Math.sin(d*Math.PI/180));
    let v=mvAir(P,x,(o===1?.5:1)*M.D/w);if(G.sc[c])v=mvTop(v,G.sc[c]*Math.pow(pw,MVK.sc[c])*(d<0?1.1:1));if(!o)v=(M.cap2?mvStab(v,M.cap2):v*M.bal)*M.tall*M.off;v=mvRev(v*gr.top,M.rev)*(G.sk||1)*M.hv;
    return Math.max(om>0?1:0,v*(1-G.slip*Math.min(1,up_/G.cs[c])**2)*M.bump(h||0)*om);};
  // 加速と止まる強さ（km/h毎秒）。重い車両ほど、力があってもゆっくり
  M.pull=(v,top)=>M.hv*gr.pull*clamp(3.4*Math.pow(pw,.6)*Math.sqrt(hpt*low)*Math.pow(up,.4),6,55)*(G.D?1.1:1.45/G.T/(1+w/500))*(1.05-Math.pow(clamp(v/Math.max(1,top),0,1),1.5));
  M.brk=G.D?80:62/(1+w/140);
  {const top=M.v(1);let t=0,v=0;while(top>1&&v<top*.95&&t<60){v+=M.pull(v,top)*.05;t+=.05;}M.acc=Math.max(.1,t);M.stop=Math.max(.1,top/M.brk);} // 最高の速さの95%までの秒
  // 曲がる速さ(rad/秒)。v＝今の時速、e＝端まで引いた分(0〜1)、c＝地面。車体が長いほど小回りが利かない（作者の指示 2026-12-25）
  // ・w：足回りと車体の長さで決まる速さ　・踏ん張り：速いほど大きくふくらむ　・rm：四輪などは、最小の回転半径より小さくは回れない＝止まったままでは向きが変わらない
  const lk=1/(1+L/11),hk=clamp(Math.sqrt(hpt/15),.65,1.2);
  M.rmin=e=>G.rm?(G.rm*L+2)*(1.8-.8*e):0;
  M.yaw=(v,e,c)=>{v=Math.abs(v);const p=G.pv||G.tn,w=MVTN.w*lk*hk*(p+(G.tn-p)*Math.min(1,v/20))*(1+MVTN.e*e);
    const vr=Math.max(.5,v/3.6),g=k==='two'?9.8*Math.tan(TN.cyG*CYG[c]*.86*Math.PI/180)/(vr*CYLN*TN.cyL)*(.72+.28*e):9.8*MVTN.g*G.gp*MVTN.s[c]*clamp(1.45/(1+L/18),.4,1.2)*(1+MVTN.e*e)/vr;
    let r=1/Math.pow(Math.pow(w,-4)+Math.pow(g,-4),.25);if(G.rm)r=Math.min(r,v*MVW/M.rmin(e));return r;};
  // 時速 v で走るときに使う馬力の割合（0〜1）：地面・坂・凹凸の抵抗×速さ＋風。燃料はこの割合で決まる（作者が了承 2026-12-25）
  M.use=(c,d,h,m,v)=>{if(M.crawl)return 0;const x=M.R(c,m)*(1+.6*G.bl*Math.min(1,(h||0)/step))+G.sp*Math.sin((d||0)*Math.PI/180);return clamp((Math.max(0,x)*v+M.D/w*v*v*v)/M.P(Math.max(0,d||0)),0,1);};
  M.F=F*pw*MVK.fu; // fu＝前の版と、同じ距離でだいたい同じ燃料になるように合わせる割合
  
  // 1km走るときの燃料の合計(L)。画面と点検用
  M.perKm=(c,v,d,h)=>{v=v||M.v(c,d,h);const f=M.use(c,d,h,1,v);return v>0?engList().reduce((a,e)=>a+(engFueled(e)&&ENGINES[e.t].fuel!=='rad'?engBurn(ENGINES[e.t],f):0),0)*1000*F/v:0;};
  return MVC=M;}
// 速さの目安(km/h)：固い平らな地面。傷みの分は vehicle-late.js の包みが掛ける
_cbVehSpeed=function(extra){return mvState(extra||0).v(1);};
// 走った分の燃料を減らす。m＝進んだ長さ（世界のm）、sp＝今の速さ（世界の秒速）、grade＝進む向きの坂(°)
mvBurn=function(m,sp,d,rough,surf){const v=Math.abs(sp)/MVW;if(!(m>0)||v<.05)return;const M=mvState(),s=mvSurf(surf);burnFuel(M.use(s.c,d,rough,s.k,v),m/1000/v*M.F,0);};
// 曲がり方の数字（仮）：w＝基本の速さ e＝端まで引いたときに足す割合 g＝踏ん張り s＝地面ごとの踏ん張り v・q＝端まで引いたときに落とす先の時速（v＋出せる速さ×q） a・p＝引いた分の効き始めと効き方（作者が了承 2026-12-28「引いた分だけ、なめらかに強く曲がり、減速もする」）
const MVTN={w:1.08,e:.75,g:1.1,s:[1,.95,.85,.72,.6],v:24,q:.06,a:.2,p:1.3};
// 運転の1コマ（game.js の driveStep から呼ぶ）：出せる速さ(m/s)・加速・減速・曲がる速さ
const MVW=3*DRIVE_TEST/3.6; // 画面の時速 → 世界の秒速
function mvDrive(t,grade,rough,surf){const M=mvState(),s=mvSurf(surf),dir=Math.sign(VEH.v||t),d=Math.atan(grade*dir)*180/Math.PI;
  const base=vehSpeed(M.load)*(0.7+0.25*Math.min(1.4,jobE('driver'))),f=M.v(1);const k=f>0?base/f:0; // 傷み・運転の腕前をまとめた倍率
  const vmax=M.v(s.c,d,rough,s.k)*k*MVW,top=Math.max(.5,f*k*MVW);const V=Math.abs(VEH.v)/MVW,ov=V-vmax/MVW,acc=M.pull(V,vmax/MVW)*MVW,dec=(t*VEH.v>0&&ov>0?Math.min(M.brk,8+ov*1.2):M.brk)*MVW; // 進む間に小さな坂やでこぼこで上限が下がったときは、惰性でゆっくり遅くなる
  VEH._mv={top:base,d,rough,c:s.c,v:vmax/MVW,climb:M.climb(s.c,s.k),step:M.step};
  return{vmax,acc,dec,piv:M.G.pv>0,yaw:e=>M.yaw(V,e,s.c),turn:M.yaw(Math.max(V,8),1,s.c)};}
// ハンドルを深く引いた分（0〜1）。引いた量が2割を超えた所から、端まで少しずつ増える。キーと自動の操作は0か1しかないので、押し続けた長さで端まで切れる（ちょっと押すだけなら、ゆるく曲がる）
function mvLock(dt,s){const t=Math.pow(clamp((Math.abs(s)-MVTN.a)/(.98-MVTN.a),0,1),MVTN.p),h=VEH.lk||0;VEH.sa=(VEH.sa||0)+(s*(.18+.26*h)-(VEH.sa||0))*Math.min(1,dt*9);/* 車輪の見た目の切れ角 */return VEH.lk=h+clamp(t-h,-dt*6,dt*(DPS!=null?7:2.4));}
// 深く切ったまま速く走るときは、切った分だけ自然に速さを落として回り込む（まっすぐに戻すとまた加速する）。遅いときは落とさない
const mvScrub=(vmax,e)=>{const lo=Math.min(vmax,MVTN.v*MVW+vmax*MVTN.q);return Math.max(vmax*.2,vmax+(lo-vmax)*e*TN.drvE);};
const strAng=()=>DRIVE.on&&!(typeof CBREC!=='undefined'&&CBREC)?VEH.sa||0:0;
// その場で向きを変えられる足回りか（履帯・脚。タイヤはできない）
const mvPivot=()=>(MVG[mvKind()]||MVG.track).pv>0;
// 四輪が、前にも後ろにも進めない所にはまったときだけ、切り返しの代わりにゆっくり向きを変えられるようにする（動けなくなるのを防ぐ）
function mvJam(dir){const [fx,fz]=fwdW(),d=-dir*.4;if(!mvPivot()&&mobBlock(VEH.x+fx*d,VEH.z+fz*d,-dir))VEH.jam=performance.now();}
// 凹凸の高さ(m)：前後2.5mの地面をつないだ線から、地面がどれだけ出っぱる・へこむか。車体の下の6か所（f が 1・−1 のときは、その端の2か所だけ）のいちばん大きい所
function mvRough(x,z,f){const c=Math.cos(VEH.h),s=Math.sin(VEH.h),B=2.5;let m=0;for(const a of f?[f*FRONT*.45]:[-.45,0,.45])for(const q of[-.4,.4]){const u=a*L,v=q*W,X=x+c*u-s*v,Z=z+s*u+c*v;
  m=Math.max(m,Math.abs(groundH(X,Z)-(groundH(X+c*B,Z+s*B)+groundH(X-c*B,Z-s*B))/2));}return m;}
/* 勢いと、壁沿いに流れる動き（作者の指示 2026-12-25「崖や段差に突っ込んで動けなくなることが頻発」「操縦を爽快で楽しく、テクニカルな楽しみも」）
   ・勢い：速いほど、いつもの限界より少し高い段差・急な坂・大きな凹凸を越えられる。その分、登った高さだけ速さを失う（高い崖は登りきれない）
   ・流れる：進めない所に当たっても止めず、いちばん近い進める向きへ鼻先を振って流す。浅い角度で当たるほど速さが残り、正面からだと大きく落ちる
   st・bp・sl＝全速で越えられる段差(倍)・凹凸(倍)・坂(°)の足し分、v＝勢いがいっぱいになる時速、up＝登った1mごとに失う勢い（時速の2乗。本物は約254） */
const MVSL={st:.6,bp:.7,b0:1.3,sl:8,v:55,up:254,a:[10,20,32,46,62,80]};
let MVU=null; // 運転の1コマの間だけ、今の勢い（0〜1）。標識の下見などでは null＝いつもの限界
const mvU=()=>clamp(Math.abs(VEH.v)/MVW/MVSL.v,0,1);
const mvFree=(x,z,h,dir)=>{const h0=VEH.h;VEH.h=h;try{return !mobBlock(x,z,dir);}finally{VEH.h=h0;}};
// 横の傾きが、倒れる傾きの7割を超える向きへは流さない
const mvLevel=(x,z,h)=>{const w=Math.max(W/2,mobHalf()),s=Math.sin(h)*w,c=Math.cos(h)*w;return Math.abs(Math.atan((groundH(x-s,z+c)-groundH(x+s,z-c))/(2*w)))*180/Math.PI<mobLimits().tip*.72-Math.abs(STATS.roll||0)*57.3;};
// 進めないときに呼ぶ。流せたら true（場所・向き・速さを変える）
function mvSlide(dt,nh,s,dir,k,n){const V=Math.abs(VEH.v)/MVW,now=performance.now(),old=now-(VEH.slT||0)<700?VEH.slS:0;
  const sd=old||Math.sign(s)||(VEH.slS||1),R=Math.PI/180,go=(a,q)=>{const h=nh+a*q*R,ca=Math.cos(a*R),d=Math.max(Math.abs(VEH.v)*ca,8*MVW)*dt;let x=VEH.x+Math.cos(h)*dir*FRONT*d,z=VEH.z+Math.sin(h)*dir*FRONT*d;
    if(!mvFree(x,z,h,dir)||!mvLevel(x,z,h))return false;
    const t=clamp(.6+V/18,.6,2.6)*dt,hs=[nh+q*Math.min(a*R,t),VEH.h,VEH.h-q*t],ok=(X,Z)=>hs.find(b=>!hitRock(X,Z,b)&&mvLevel(X,Z,b)&&(k!=='step'||mvFree(X,Z,b,dir)));let h2=ok(x,z);
    if(h2==null&&k!=='step')return false;if(h2==null){/* 段差で鼻先がまだつかえている：先に向きだけ変え、空いてから進む（段差に乗り上げないように） */x=VEH.x;z=VEH.z;h2=hs[0];if(hitRock(x,z,h2)||!mvLevel(x,z,h2))return false;}
    faHit(V*Math.sin(a*R),dir,q,k,n);VEH.h=h2;/* 岩に沿うときは、向きを変える余地がなければ車体ごと横へ */
    VEH.x=x;VEH.z=z;VEH.slS=q;VEH.slT=now;const lo=Math.max(9*MVW,Math.abs(VEH.v)*ca*.96);if(Math.abs(VEH.v)>lo)VEH.v=dir*Math.max(lo,Math.abs(VEH.v)*(1-Math.min(1,dt*5)));return true;};
  for(const a of MVSL.a)for(const q of[sd,-sd])if((q===sd||!old||a<60)&&go(a,q))return true;
  // 行き止まり：進む向きを押したままでも、少し下がりながら鼻先を振る（自動の切り返し）
  if(mvBack(dir)){faHit(V,dir,0,k,n);VEH.rbN=now-(VEH.rbT||0)<4000?Math.min(4,(VEH.rbN||0)+1):0;VEH.rbT=now;/* 続けて行き止まりなら、くり返すほど大きく切り返す */VEH.rb=.7+.35*VEH.rbN;VEH.rbD=dir;VEH.rbS=Math.sign(s)||(VEH.rbN?VEH.rbS:old||mvSide1(dir));VEH.rf=0;VEH.v=-dir*Math.min(V*.15,4)*MVW;return true;}
  return false;}
const mvBack=dir=>{const [fx,fz]=fwdW(),x=VEH.x-fx*dir*.5,z=VEH.z-fz*dir*.5;return !hitRock(x,z,VEH.h)&&!mobBlock(x,z,-dir);};
// 鼻先を振る側：左右のななめ前の、低い方
const mvSide1=dir=>{const D=dir*FRONT*(L/2+6),f=q=>groundH(VEH.x+Math.cos(VEH.h+q*.9)*D,VEH.z+Math.sin(VEH.h+q*.9)*D);return f(1)<f(-1)?1:-1;};
// 切り返しの間の操作（t＝前後、s＝左右）を返す。指を離すか反対へ押すと、すぐ終わる
function mvBackInput(dt,t,s){if(!(VEH.rb>0)){/* 下がったあと、ハンドルを切っていなければ、振った側へ少しの間だけ曲がりながら進む */if(VEH.rf>0){VEH.rf-=dt;if(t*VEH.rbD>0&&!s&&mvLevel(VEH.x,VEH.z,VEH.h+VEH.rbS*.35))return[t,VEH.rbS*VEH.rbD];if(!t||s)VEH.rf=0;}return[t,s];}if(!t||t*VEH.rbD<0){VEH.rb=0;return[t,s];}
  const steep=Math.abs(VEH.pitch)*180/Math.PI>mobLimits().slope*.75;VEH.rb-=steep?dt*.4:dt;VEH.rf=.5+.2*VEH.rbN;VEH.rbT=performance.now();if(!mvBack(VEH.rbD)){VEH.rb=0;return[t,s];}
  const q=Math.sign(s)||VEH.rbS,x=VEH.x-Math.cos(VEH.h)*VEH.rbD*FRONT*2,z=VEH.z-Math.sin(VEH.h)*VEH.rbD*FRONT*2,g=[q,0,-q].find(a=>mvLevel(x,z,VEH.h+a*.35))||0;
  MOBT.grace=Math.max(MOBT.grace||0,performance.now()+400);/* 自分で操作していない間は倒れない */return[-VEH.rbD*.6,-g*(steep?.3:1)];}
// 鼻先が崖や段の縁から出ていく所（先が落ちている）。縁に引っかけず、前へ出す
const mvEdge=(x,z,dir)=>{const c=Math.cos(VEH.h)*dir*FRONT,s=Math.sin(VEH.h)*dir*FRONT,u=L*.45,g=a=>groundH(x+c*a,z+s*a),m=g(u),p=g(u+2.5);return p<m&&p+g(u-2.5)<2*m;};
// 勢いでいつもの限界を超えている間は、登った高さの分だけ速さを失う
function mvClimb(h0,h1){const o=VEH._ov;if(!o||!VEH.v)return;const v=Math.abs(VEH.v)/MVW;let q=v*v;if(o==='slope')q-=MVSL.up*Math.max(0,h1-h0);else if(v>22)q*=.985;VEH.v=Math.sign(VEH.v)*Math.sqrt(Math.max(0,q))*MVW;}
// 進む先を調べる：段差が高すぎる・坂が急すぎる・凹凸が大きすぎる・重すぎるとスタック。下りと、凹凸が小さくなる向きへは動ける
/* dir は運転席から見た向き（1＝前・-1＝後ろ）。操縦室が後ろ向きの車両（FRONT=-1）では、車体の向き VEH.h と前が逆になる */
mobBlock=function(nx,nz,dir){if(!dir)return null;const ex=Math.cos(VEH.h)*dir*FRONT,ez=Math.sin(VEH.h)*dir*FRONT,hl=L/2+.3,dd=.6;const M=mvState(),s=mvSurf(surfAt(nx,nz)),u=MVU||0;VEH._ov=null;
  const a=groundH(nx+ex*hl,nz+ez*hl),b=groundH(nx+ex*(hl-dd),nz+ez*(hl-dd)),back=groundH(nx-ex*(L/2),nz-ez*(L/2));
  let grade=Math.atan((a-back)/(L+.3))*180/Math.PI;let up=a-b;/* 速いと1コマで段差を飛び越して見落とすので、進んだ分もさかのぼって見る */for(let q=1,n=Math.min(5,Math.floor(Math.hypot(nx-VEH.x,nz-VEH.z)/dd)),p=b;q<=n;q++){const g=groundH(nx+ex*(hl-dd*(q+1)),nz+ez*(hl-dd*(q+1)));up=Math.max(up,p-g);p=g;}
  const step=up-dd*Math.tan(Math.max(0,grade)*Math.PI/180);
  if(M.om<=0)return{k:'over'};// 道の上では、地面の継ぎ目の段や凹凸で止めない（遅くなるだけ）
  const road=s.c===0||mvSurf(surfAt(nx+ex*hl,nz+ez*hl)).c===0;if(step>(road?Math.max(6,M.step):M.step)*(1+MVSL.st*u))return{k:'step',step};if(!road&&step>M.step)VEH._ov='step';
  // 道の坂は、継ぎ目の段を坂と数えないよう、長い区間（前後に約20m）でならして見る
  if(road){const g=hl+16;grade=Math.min(grade,Math.atan((groundH(nx+ex*g,nz+ez*g)-groundH(nx-ex*g,nz-ez*g))/(2*g))*180/Math.PI);}
  // 車体の高さ・長さ・荷の偏りでの増減は今までどおり（mobLimits の坂÷装置の値）
  // 脚は胴体を水平に保てるので、増減は3割5分だけ。4本以上なら1割5分だけ（mvBal・mobLimits）
  const lim=mvHill(M,s.c,grade,nx+ex*hl,nz+ez*hl),pw=M.pow(s.c,s.k);
  if(grade>Math.min(lim,pw)+MVSL.sl*u)return{k:'slope',grade,lim:Math.min(lim,pw),pw:pw<lim,s:s.c};if(grade>Math.min(lim,pw))VEH._ov='slope';
  // 大きな凹凸：乗り越えられる高さを超える所へは進めない（道の上では遅くなるだけ。抜け出す向きへは動ける）
  if(!road&&!mvEdge(nx,nz,dir)){const h=mvRough(nx,nz,dir);if(h>M.step&&!VEH._ov)VEH._ov='bump';if(h>M.step*(MVU==null?1:MVSL.b0+MVSL.bp*u)&&h>mvRough(VEH.x,VEH.z,dir)+.002)return{k:'bump',h};}
  return null;};
// 道の上では、地面の継ぎ目の段のせいで転倒しない
{const _t=mobTipCheck;mobTipCheck=function(){if(mvSurf(surfAt(VEH.x,VEH.z)).c===0&&!(TC.on))return;return _t.apply(this,arguments);};}
const _mvStuck=mobStuck;
mobStuck=function(b,spd,dir){if(b.k!=='slope'&&b.k!=='over'&&b.k!=='bump')return _mvStuck(b,0,dir);/* 傷みは js/crash.js の faHit がつける */const now=performance.now();VEH.stuck={k:b.k,t:now};if(now-(MOBT.msg||0)<3000)return;MOBT.msg=now;const n=mvState().G.n;
  toast(b.k==='bump'?`凹凸が大きすぎて車体の下がつかえます（${n}で越えられるのは約${mvState().step.toFixed(1)}mまで）。後ろへ下がって回り道してください`:b.k==='over'?'重すぎて足回りが支えられず、動けません。荷を減らすか、足回りを大きくしてください':b.pw?`馬力が足りず登れません（約${Math.round(b.grade)}°。今の重さで登れるのは約${Math.round(b.lim)}°まで）`:`坂が急すぎて登れません（約${Math.round(b.grade)}°。${n}が${MVSF[b.s]}で登れるのは約${Math.round(b.lim)}°まで）`);};
{const _h=mobHud;mobHud=function(){if(!VEH.tip&&VEH.stuck&&(VEH.stuck.k==='over'||VEH.stuck.k==='bump')&&performance.now()-VEH.stuck.t<1500)return`<span style="color:#f0c060">⚠ ${VEH.stuck.k==='over'?'重すぎて動けません':'スタック：凹凸が大きすぎる'}</span>`;return _h();};}
// ---- 画面：右の車両データの「走り」と、注意 ----
function mvWarns(){const r=[],M=mvState();if(motPow()<.995)r.push(`電気が足りず、蓄電モーターの力が${Math.round(motPow()*100)}%に落ちています。発電機やエンジン、蓄電池を足すか、電気を使う設備を減らしましょう`);if(M.hp<=0)return r;
  if(M.over>1.5)r.push(`重すぎて足回りが支えられず、${BUILDMODE?'動けません':'のろのろとしか進めません'}（総重量${Math.round(M.w)}t・支えられるのは${Math.round(M.w/M.over)}t）。足回りを大きくするか増やしましょう`);
  else if(M.over>1)r.push(`足回りに重さがかかりすぎて遅くなっています（支えられるのは${Math.round(M.w/M.over)}t）`);
  if(M.climb(1)<15)r.push(`馬力が足りません（固い地面で登れる坂は約${Math.round(M.climb(1))}°まで）。エンジンを足すか、軽くしましょう`);return r;}
// 形で遅くなる分（固い平らな地面・今の荷）と、どこを直せば速くなるか
function mvShapeRows(M){const s=M.sh;if(!s||M.crawl)return'';const a=M.v(1,0,0,1,1),b=M.v(1,0,0,1,2),c=M.v(1),n=x=>x<.5?'影響なし':'−'+Math.round(x)+' km/h',row=(p,q)=>`<div class="row"><span>${p}</span><b>${q}</b></div>`,T=[],g=M.cg;
  if(s.c>.85&&a-b>=3)T.push('正面が平らです。鼻先や前の壁を傾けると、風を逃がせます');if(s.up>.12)T.push(`風の${Math.round(s.up*100)}%は、屋根より上の物が受けています`);if(s.side>.12)T.push(`風の${Math.round(s.side*100)}%は、横に張り出した物が受けています`);
  if(M.off<.985)T.push(g.z-MVK.dz[0]>(g.x-MVK.dz[1])*.4?'重さが左右に偏っています。反対側へ物を移すと速くなります':'重さが前後に偏っています。まん中へ物を移すと速くなります');
  if(M.tall<1)T.push('重心が高く、バランスが悪くなっています。上の物を減らすか、低く積むと速くなります');else if(M.bal<.92)T.push('足回りの幅のわりに重心が高く、ふらつきます。重い物を低く置くか、足回りの幅を広げると速くなります');
  const u=M.v(1),w0=M.rev;M.rev=0;const fr=M.v(1);M.rev=w0;if(fr-u>=5)T.push(`エンジンの回転の限界で、${Math.round(fr-u)} km/h 抑えられています。余った力は加速と坂に効きます。速く回るエンジンに替えると、もっと速くなります`);
  return row('エンジンの限界',Math.round(w0)+' km/h')+row('馬力の強さ（同じ装置のふつうを100%）',Math.round(M.hpt/(MVK.ref[M.k]||20)*100)+'%')+row('風で遅くなる分',n(a-b))+row('重心の良し悪しで',Math.abs(c-b)<.5?'影響なし':(c>b?'＋':'−')+Math.round(Math.abs(c-b))+' km/h')+row('重さで遅くなる分','−'+Math.round((1-M.hv)*100)+'%')+row('重心の高さ',g.h.toFixed(1)+' m')+row('正面の広さ',`${s.A<10?s.A.toFixed(1):Math.round(s.A)} ㎡`)+row('風の受けやすさ',Math.round(s.c*100)+'%')+[...T,'「風で」は、風の抵抗が半分の形と比べた差です'].map(t=>`<div style="color:var(--dim);font-size:12px;margin:2px 0">・${t}</div>`).join('');}
function mvSide(){const M=mvState(),f=STATS.cargo?STATS.cargo.fullWt:0,F=M.load,N=mvState(f),kmh=v=>Math.round(v*10)/10,row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`,g=STATS.gear;MVC=null;
  const td='style="text-align:right;padding:3px 4px"';
  return row('移動装置',M.G.n)+row('総重量（積んだ荷）',`${M.w<10?M.w.toFixed(1):Math.round(M.w)} t（${Math.round(F*10)/10} t）`)+row('うち足回り',g.wt.toFixed(1)+' t')+(STATS.men?row('うち乗る人',STATS.men.toFixed(2)+' t'):'')
    +row('支えられる重さのうち',`${Math.round(M.over*100)}% 使用`)+`<div class="bar"><i style="width:${Math.min(100,M.over*100)}%;background:${M.over>1?'#e05a4a':M.over>.85?'#f0a24a':'#6ac07a'}"></i></div>`
    +row('地面にかかる重さ',M.pr.toFixed(1)+' t/㎡')+row('越えられる凹凸',M.step.toFixed(1)+' mまで')
    +mvShapeRows(M)+row('最高の速さの95%まで',M.acc.toFixed(1)+' 秒')+row('止まるまで',M.stop.toFixed(1)+' 秒')+(M.G.pv?row('その場で1回転',Math.round(6.283/Math.max(.01,M.yaw(0,1,1)))+' 秒'):row('その場で転回','できない')+row('いちばん小さく回れる半径',Math.round(M.rmin(1))+' m'))
    +`<table style="width:100%;font-size:13px;margin-top:6px;border-collapse:collapse"><tr style="color:var(--dim)"><td>地面</td><td ${td}>今の荷</td><td ${td}>満載</td><td ${td}>坂</td></tr>${MVSF.map((n,c)=>`<tr><td>${n}</td><td ${td}>${kmh(M.v(c))}</td><td ${td}>${kmh(N.v(c))}</td><td ${td}>${Math.round(M.climb(c))}°</td></tr>`).join('')}</table><div style="color:var(--dim);font-size:12px;margin-top:4px">速さはkm/h、坂は登れる限界。満載は荷${f}t</div>`;}
/* ---- エンジンの回転の限界と、変速の設定（作者が採用 2026-12-28「案の１と２を採用」。元の相談は「速すぎる車両に整合性がある形で速度制限を加える」） ----
   ・限界：エンジンごとに、出せる速さの限り(km/h。ENGINES の lim)がある。同じエンジンを何台積んでも変わらず、違うエンジンを混ぜると馬力の割合で平均する。増えた馬力は加速と坂に効く
   ・変速：CFG.gear（なし＝標準）。lim＝限界、top＝馬力で決まる速さ、hill＝坂での力、pull＝加速、に掛ける */
const MVGR={pow:{n:'力重視',lim:.8,top:.9,hill:1.35,pull:1.3},std:{n:'標準',lim:1,top:1,hill:1,pull:1},spd:{n:'速度重視',lim:1.15,top:1.06,hill:.75,pull:.75}};
const mvGearSet=()=>MVGR[CFG.gear]||MVGR.std;
function mvEngLim(){let a=0,b=0;for(const e of engList()){const d=ENGINES[e.t];if(!d.hp||!engFueled(e))continue;a+=d.hp*(d.lim||150);b+=d.hp;}return b?a/b:0;}
const mvRev=(v,c)=>c>0&&v>0?v/Math.pow(1+Math.pow(v/c,8),.125):v;
/* ---- 重心：高さ(m)と、足回りのまん中からの偏り ---- */
// 高さは、足回り・エンジン・車体の大きさ・部屋・載せた物・装甲・外壁の重さから。どれも車両の総重量に入れている重さと同じ割合で数える
let MVCG=null;
function mvCG(){if(MVCG&&MVCG.st===STATS&&MVCG.y0===FY)return MVCG;let h=1,x=0,z=0;try{
  const cl=effClear();if(ltFrame())h=smallCG();else{let w=0,m=0;const add=(t,y)=>{w+=t;m+=t*y;},g=STATS.gear;
    if(g)add(g.wt,legMode()?cl*.8:tireMode()?Math.max(.2,...tirePts().map(q=>q.R)):TK.top*.5);for(const e of engList())add(ENGINES[e.t].wt,cl);
    let n=L*W*.5,q=n*(cl+FY)/2;for(let k=0;k<MAXLV;k++)for(const v of LV[k])if(v){const u=v===1?1:.3;n+=u;q+=u*(lvY(k)+(v===1?1:0));}add(STATS.wSz||0,q/n);
    for(const o of items)add(ITEMS[o.t].wt*WTK.item*cargoN(o)*wefI(o)**2,lvY(o.lv)+(o.oy||0)+.5);
    ARM.forEach((M,k)=>M.forEach(v=>{const a=ARMSTYLES[v.st];if(a)add(a.wt*armMul(v)*WTK.arm,lvY(k)+1);}));
    SKIN.forEach((M,k)=>M.forEach(v=>add((wsMass(v.ws)+wsArmMass(v.wa))*WTK.arm,lvY(k)+1)));
    for(let k=0;k<MAXLV;k++)for(let i=0;i<L*W;i++)if(AFD[k][i]&&LV[k][i])add(.6*([.6,1,1.8][AFR[k][i]]||1)*WTK.arm,lvY(k));
    if(Array.isArray(CFG.bs))for(const s of CFG.bs)if(isWpnS(s))add(ITEMS[EDGET[s.e].w].wt*wefS(s)**2*WTK.item,(s.P||[0,FY])[1]);
    for(const p of armWs())add(armWt(p)*WTK.item,FY+(p.mh||0));
    h=w>0?m/w:1;}
  // 偏り（0＝まん中、1＝足回りの端）。前後は、足回りの着いている所のまん中から数える（トライクや、前後にずらした足回りのため）
  const P=mobFeet();if(P.length){const X=P.map(p=>p[0]),a=Math.min(...X),b=Math.max(...X);x=bipT()?(STATS.cx||0)/(L/2):((STATS.cx||0)-(a+b)/2)/Math.max(L*.35,(b-a)/2);}z=(STATS.cz||0)/Math.max(.5,mobHalf());
  }catch(e){console.warn('重心を測れません',e);}
  return MVCG={st:STATS,y0:FY,h:Math.max(.2,h),x:Math.abs(x),z:Math.abs(z)};}
// 偏りで遅くなる倍率。少しの偏りは影響なし
const mvOff=(k,q)=>1/(1+MVK.off[0]*Math.max(0,q.z-MVK.dz)+MVK.off[1]*Math.max(0,q.x-(MVK.dx[k]||.25)));
// 重心の高さと足回りの幅による倍率。ふつうより良いときは1.12倍まで
const mvBalV=(k,q)=>{const a=MVK.r[k];if(!a)return 1;const b=clamp(Math.pow(mobHalf()/Math.max(.2,q.h*1.33)/a,MVK.be),.45,3);return b<=1?b:1+.12*(1-Math.exp(-(b-1)/.12));};
/* ---- 車体の高さと傾きを地面に合わせる（作者の指示 2026-12-25「先に車両の加速時の描写の問題を」） ----
   ・前は速さに関係なく決まった早さで追いついていたので、速く走ると車体が地面から数m浮いたり、もぐったりして見えた
   ・速いほど早く追いつかせ、ずれは足回りのばねが届く分（bodyTrav）までに収める。遅いときのやわらかい動きは前と同じ
   ・倒れるかどうかは、前と同じ早さで追う傾き（VEH._sp・_sr）で決める。倒れやすさは変えない */
let BTRC=null;
function bodyTrav(){if(BTRC&&BTRC.st===STATS&&BTRC.s===CFG.susp)return BTRC.v;const k=suspK();let r=.45;try{if(legMode()){const R=lwRange(),m=clamp(Math.min(R.dn,R.up)*.5,.15,1.2);BTRC={st:STATS,s:CFG.susp,v:{dn:m,up:m}};return BTRC.v;}else if(tireMode()){const P=tirePts();if(P.length)r=P.reduce((a,q)=>a+q.R,0)/P.length;}}catch(e){}
  const v={dn:clamp(r*.3*k,.08,.8),up:clamp(r*.22*k,.06,.6)};BTRC={st:STATS,s:CFG.susp,v};return v;}
bodyFit=(dt,ty,pt,rl)=>{const v=Math.abs(VEH.v),kr=Math.min(1,dt*(VEH.tip?1.6:suspR()*TN.drvS)),two=cyKind()==='two';
  if(VEH.pitch!==VEH._vp||VEH.roll!==VEH._vr){VEH._sp=VEH.pitch;VEH._sr=VEH.roll;} // ほかの所で置き直されたとき
  const p0=VEH.pitch,r0=VEH.roll;VEH.pitch=VEH._sp+=(pt-VEH._sp)*kr;VEH.roll=VEH._sr+=(rl-VEH._sr)*kr;mobTipCheck();
  if(VEH.tip){VEH.y+=(ty+faTipY()-VEH.y)*Math.min(1,dt*6);VEH._vp=VEH.pitch;VEH._vr=VEH.roll;return;}
  const T=bodyTrav(),q=v/Math.max(3,L*(legMode()?.8:.5)),k=Math.min(1,dt*Math.max(6,q)),a=Math.max(kr,Math.min(1,dt*q)),pm=Math.atan(T.dn/(L/2)),rm=Math.atan(T.dn/Math.max(1,W/2));
  {const y=VEH.y+(ty-VEH.y)*k,c=clamp(y,ty-T.up,ty+T.dn);VEH.y=legMode()?y+(c-y)*Math.min(1,dt*25):c;} // 脚は、足先が伸び縮みして受けるので、少しだけ遅らせて段にならないようにする
  VEH.pitch=clamp(p0+(pt-p0)*a,pt-pm,pt+pm);if(!two)VEH.roll=clamp(r0+(rl-r0)*a,rl-rm,rl+rm); // 二輪の左右は、曲がるときの傾き
  VEH._vp=VEH.pitch;VEH._vr=VEH.roll;};
