/* 荒野の生き物が水場に来る（作者の了承 2027-01-02）。wild.js・dango.js・wild-eat.js・mukade-calm.js のあとに読む
   ・水を飲みに来る：朝夕によく来る＝アシナガ・ツチダマ・カナマル／たまに＝イワダマ・ヤマセオイ（歩いている途中に立ち寄る）
   ・夜は、水を飲む群れをねらって、カマアシ・ムレツツミ・ハリダキ・オオバサミが来る
   ・来るのは、泉・川の岸・真水の湖の岸。ポンプの井戸と塩湖には来ない。どの種類も、今の生息地の中の水場だけ
   ・車両が近づくと、ふだんと同じように逃げる。止まって待てば、そのまま飲みに来る */
/* rate その時間に何かいる割合（朝・昼・夕・夜）・w 種類ごとの来やすさ・foe ねらう種類・near 調べる遠さ(m)・stay 水場にいる秒・gap 岸で次の群れが来るまでの秒・hunt 夜に捕食者が来る割合・gi ヤマセオイが立ち寄る割合 */
const WWC={rate:[.7,.2,.7,.5],w:{ashinaga:1,tsuchi:1,kana:1,iwa:.25},foe:{ashinaga:['oobasami'],kana:['mure','hari','oobasami'],tsuchi:['mure','kamaashi'],iwa:['hari']},near:340,stay:[50,95],gap:[60,120],hunt:.6,gi:.35},
 WW={t:0,rest:0,want:null,V:null,m:new Map(),o:null};
const wwSlot=()=>{const h=hour();return h<4.5?3:h<9?0:h<16?1:h<19.5?2:3;},wwId=()=>Math.floor(dayNow()-(hour()<4.5?1:0))*4+wwSlot();
const wwF=(x,z)=>Math.min(rvSD(x,z),chkSDw(x,z),bspSD(x,z));// 真水の岸までの距離（水の中はマイナス）
const wwGrad=(x,z)=>{const e=1.5,a=wwF(x+e,z)-wwF(x-e,z),b=wwF(x,z+e)-wwF(x,z-e),l=Math.hypot(a,b);return l>.3&&l<50?[a/l,b/l]:null;};
// (x,z) から、岸まで f m の所へ寄せる
function wwTo(x,z,f){for(let i=0;i<9;i++){const d=wwF(x,z)-f;if(Math.abs(d)<.25)return[x,z];const g=wwGrad(x,z);if(!g)return null;x-=g[0]*clamp(d,-30,30);z-=g[1]*clamp(d,-30,30);}return Math.abs(wwF(x,z)-f)<.8?[x,z]:null;}
const wwTown=(x,z)=>MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+260);
// 近くの水場。泉を先に、なければ岸。同じ水場は、時間帯ごとに1回だけ決める
function wwSpots(){const id=wwId(),R=[];for(const s of sitesNear(VEH.x,VEH.z,WWC.near))if(s.big){if(WW.m.get('s'+s.id)===id)continue;const a=Math.random()*6.283,p=wwTo(s.x+Math.cos(a)*(s.R+5),s.z+Math.sin(a)*(s.R+5),5),g=p&&wwGrad(...p);if(g)R.push({key:'s'+s.id,x:p[0],z:p[1],g,n:'大きな泉'});}else if(s.kind==='spring'&&!stIsPump(s)&&!/塩湖/.test(s.name)&&WW.m.get('s'+s.id)!==id&&!wwTown(s.x,s.z))R.push({key:'s'+s.id,x:s.x,z:s.z,s,n:'水場'});if(R.length||WW.rest>0)return R;
 for(let i=0;i<4;i++){const a=Math.random()*6.28,r=130+Math.random()*190,x=VEH.x+Math.cos(a)*r,z=VEH.z+Math.sin(a)*r,f=wwF(x,z);if(f>140||f<-40)continue;const p=wwTo(x,z,5);if(!p)continue;const key='r'+Math.round(p[0]/500)+','+Math.round(p[1]/500),g=wwGrad(...p);if(!g||WW.m.get(key)===id||wwTown(...p)||roadFar(...p)<25)continue;
  const b=[p[0]+g[0]*26,p[1]+g[1]*26];if(!huOk(...b)||Math.abs(groundH(...b)-groundH(...p))>7)continue;R.push({key,x:p[0],z:p[1],g,n:rvSD(...p)<chkSDw(...p)?'川の岸':'湖の岸'});break;}return R;}
// 飲む場所 [x,z,水の方の向き]。重ならないように1頭ずつ決める
function wwPlace(S,O,A){const r=O.hl*.85+.5,sp=q=>(O.hw+q.hw)*(O.an==='ashinaga'?2.6:1.7)/* 脚の長い種類は広く */,ok=p=>p&&A.every(q=>Math.hypot(q.wp[0]-p[0],q.wp[1]-p[1])>sp(q));
 for(let i=0;i<60;i++){let p;if(S.s){const P=sitePools(S.s),q=P[i<14?0:i%P.length];if(!q)return null;const a=Math.random()*6.283,d=q[2]*.9+r*(1+(i>25?(i-25)*.12:0));p=[q[0]+Math.cos(a)*d,q[1]+Math.sin(a)*d,a+Math.PI];if(Math.abs(groundH(p[0],p[1])-groundH(q[0],q[1]))>1.8)continue;}
  else{const u=(i%2?1:-1)*i*(O.hw*.8+.5)*(i>40?1.5:1)+cbRnd(-1,1),e=wwTo(S.x-S.g[1]*u,S.z+S.g[0]*u,r+.4),g=e&&wwGrad(...e);if(!g)continue;p=[e[0],e[1],Math.atan2(-g[1],-g[0])];}
  if(ok(p))return p;}return null;}
function wwPick(S){const q=wldReg(S.x,S.z),w=bioW(S.x,S.z),o={};for(const k in WWC.w)if(WLDH[k](q,S.x,S.z,w)>0)o[k]=WWC.w[k]*wldPop(q,k);return shRnd(o);}
function wwCome(S,k){const q=wldReg(S.x,S.z),O0=HU.L,k0=HU.k,dv=Math.hypot(S.x-VEH.x,S.z-VEH.z),far=dv<130;let X=null;
 for(let i=0;i<24&&!X;i++){const a=S.g?Math.atan2(S.g[1],S.g[0])+cbRnd(-.9,.9):Math.random()*6.283,r=far?70+Math.random()*50:28+Math.random()*16,x=S.x+Math.cos(a)*r,z=S.z+Math.sin(a)*r;if(huOk(x,z)&&wldOk(WLDK[k],x,z)&&(!far||Math.hypot(x-VEH.x,z-VEH.z)>85))X=[x,z];}if(!X)return 0;
 const hx=WILD.hx;wldSpawn(k,q,X[0],X[1]);const N=HU.L.filter(O=>!O.K.gi&&O0.indexOf(O)<0),A=[];WILD.hx=hx;DGE.on=false;
 for(const O of N){const p=wwPlace(S,O,A);if(!p)continue;O.wp=p;A.push(O);O.ww=S;if(O.K.bug)O.sh=S;O.md='eat';O.t=2;if(!far&&Math.random()<.65){O.x=p[0];O.z=p[1];O.h=O.th=p[2];O.y=groundH(O.x,O.z);}}
 if(!A.length){HU.L=O0;HU.k=k0;return 0;}HU.L=O0.concat(A);S.ww=1;S.k=k;S.q=q;S.L=A;S.t=cbRnd(...WWC.stay);S.w=far?200:0;/* 歩いて来る間は、いる時間に数えない */S.ft=wldNt()>.3&&!JOBST.active.some(j=>j.tut)/* 最初の配送の間は、襲う物を出さない */&&Math.random()<WWC.hunt?cbRnd(12,34):0;
 const F={};for(const f of WWC.foe[k]){const w=bioW(S.x,S.z),H=WLDHN[f];if(WLDH[f](q,S.x,S.z,w)>0||H&&H.vis&&H.vis.test(q))F[f]=wldPop(q,f);}S.f=shRnd(F);WW.V=S;huPick();
 toast(`${S.n}に、${WLDK[k].n}${A.length>1?'の群れ':''}が水を飲みに来ています（約${Math.round(dv/10)*10}m）`);return A.length;}
const wwOff=O=>{if(O.jw){O.jt=O.jw;O.jw=0;}if(O.sh===O.ww)O.sh=null;O.ww=O.wp=null;};
// 夜、水を飲む群れをねらって来る
function wwFoe(S){const k=S.f,M=S.L.find(O=>!O.dead&&!O.gone&&HU.L.indexOf(O)>=0);if(!k||!M){S.ft=0;return;}if(!wldReady(k))return;const K=WLDK[k],a0=Math.atan2(M.z-VEH.z,M.x-VEH.x);S.ft=.5;
 for(let i=0;i<14;i++){const a=a0+cbRnd(-1.8,1.8),x=M.x+Math.cos(a)*92,z=M.z+Math.sin(a)*92;if(!huOk(x,z)||wwF((x+M.x)/2,(z+M.z)/2)<2||Math.hypot(x-VEH.x,z-VEH.z)<70)continue;const n=k==='mure'?3+(Math.random()*3|0):k==='kamaashi'?2+(Math.random()*2|0):1;WILD.reg=S.q;
  for(let j=0;j<n;j++){const u=x+(j?cbRnd(-6,6):0),w=z+(j?cbRnd(-6,6):0),O=K.bug?dgMk(k,u,w,.9+Math.random()*.2):huMake(k,u,w);O.h=a+Math.PI;if(K.bug)O.md='prey';O.lk=.2*j;HU.L.push(O);}
  WILD.reg=null;S.ft=0;S.t=Math.max(S.t,40);huPick();toast(`${K.n}が、水を飲む${WLDK[S.k].n}をねらっています`);return;}}
function wwTick(dt){if(!huWild()||HU.tc||TC.on){WW.V=WW.want=null;return;}WW.rest-=dt;const V=WW.V;
 if(V){V.L=V.L.filter(O=>HU.L.indexOf(O)>=0&&!O.dead);if(V.w>0){V.w-=dt;if(V.L.some(O=>O.wp&&Math.hypot(O.wp[0]-O.x,O.wp[1]-O.z)<1.5))V.w=0;}if(!V.L.length||!(V.w>0)&&(V.t-=dt)<=0){// 飲み終わると、水から離れて、ふだんの暮らしに戻る
   for(const O of V.L)if(O.ww){const a=O.wp[2]+Math.PI+cbRnd(-.5,.5);wwOff(O);O.md='walk';O.t=10+Math.random()*6;O.th=a;if(O.K.bug)HU.dir=a;}WW.V=null;WW.rest=cbRnd(...WWC.gap);}
  else if(V.ft>0&&(V.ft-=dt)<=0){V.ft=.01;wwFoe(V);}}
 if((WW.t-=dt)>0)return;WW.t=1;if(V&&V.ft>0&&V.f)wldReady(V.f);/* 先に読んでおく */const W=WW.want;
 if(W){if(Math.hypot(W.S.x-VEH.x,W.S.z-VEH.z)>520||(W.n=(W.n||0)+1)>40){WW.want=null;return;}if(HU.L.some(O=>!O.K.gi&&!O.dead))return;if(wldReady(W.k)){WW.want=null;wwCome(W.S,W.k);}return;}
 if(V||HU.L.some(O=>!O.K.gi&&!O.dead))return;
 for(const S of wwSpots()){if(WW.m.size>500)WW.m.clear();WW.m.set(S.key,wwId());if(Math.random()>=WWC.rate[wwSlot()])continue;const k=wwPick(S);if(k){WW.want={S,k};return;}}}
{const s=cbStep;cbStep=function(dt){wwTick(dt);return s(dt);};
 // 水を飲む生き物だけは、岸のすぐそばまで歩ける
 const h=huOk;huOk=(x,z)=>WW.o?wwF(x,z)>.2&&!wwTown(x,z)&&wldFlat(x,z):h(x,z);
 const w=huStep;huStep=function(O,dt){if(!O.ww)return w(O,dt);const S=O.ww;if(O.dead||O.hd||O.al>0||/^(run|flee|esc|hunt|prey|roll|tire|dig)$/.test(O.md)){wwOff(O);return w(O,dt);}
  if(!O.K.bug){const e=Math.hypot(O.wp[0]-O.x,O.wp[1]-O.z);if(!O.jw)O.jw=O.jt||1;O.jt=O.jw*(e>24?2.4:1);if(e>.7){O.md='walk';O.th=Math.atan2(O.wp[1]-O.z,O.wp[0]-O.x);}else{O.md='eat';O.th=O.wp[2];}O.t=2;}
  WW.o=O;try{return w(O,dt);}finally{WW.o=null;if(O.ww!==S&&O.jw)wwOff(O);}};
 const p=shPull;shPull=function(O){if(!O.ww)return O.sh&&O.sh.key?null:p(O);const e=Math.hypot(O.wp[0]-O.x,O.wp[1]-O.z);return e>.8?[Math.atan2(O.wp[1]-O.z,O.wp[0]-O.x),O.K.walk*(e>20?3:1.5)]:[O.wp[2],0];};
 // ヤマセオイは、歩く道の近くに水場があると、ときどき立ち寄って水を飲む
 const g=wldGiTo;wldGiTo=function(O){if(O.an!=='yamaseoi'||O.ma)return g(O);if(O.wy===undefined){O.wy=null;O.wq=0;}const Y=O.wy;
  if(!Y){if(O.last>0||ANIMT<O.wq)return g(O);O.wq=ANIMT+20;const id=wwId();if(O.wid===id)return g(O);let p=null;const s=sitesNear(O.x,O.z,380).find(s=>s.kind==='spring'&&!s.big/* 岸へ寄せる方で扱う */&&!stIsPump(s)&&!/塩湖/.test(s.name)&&!wwTown(s.x,s.z));if(s)p=[s.x,s.z];else if(wwF(O.x,O.z)<250)p=wwTo(O.x,O.z,2);/* 自分のいる側の岸 */
   if(p&&!wwTown(...p)){O.wid=id;if(Math.random()<WWC.gi)O.wy={x:p[0],z:p[1],s:ANIMT,a:0};}return g(O);}
  const e=Math.hypot(Y.x-O.x,Y.z-O.z);if(O.last>0||ANIMT-Y.s>420){O.wy=null;return g(O);}if(e>O.hl+4)return[Math.atan2(Y.z-O.z,Y.x-O.x),O.K.walk*1.2];if(!Y.a)Y.a=ANIMT;if(ANIMT-Y.a>60)O.wy=null;return[Math.atan2(Y.z-O.z,Y.x-O.x),0];};}
