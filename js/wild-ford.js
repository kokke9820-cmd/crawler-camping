/* 川底に張りついて待つ生き物（作者の決定 2027-01-02「橋を渡るときは関係ないが、水場を渡ろうとしたときに急に確率で現れる」「これでいいです」。名前はソコヒソミ＝底＋潜む。作者の決定 2027-01-02）。wild-water.js のあとに読む
   ・川の浅瀬（白いくいの並ぶ所。rvFords）のわき、体がすっかり沈む深さの川底で待つ。車両が水に入ると、飛び出して襲う
   ・橋の上では出ない。水から出れば追ってこない（水の中だけを動く）。大きな泉（js/big-spring.js）の深い穴にもいる（作者の指示 2027-01-02）。小さな泉・湖・塩湖・中心部の川にはいない。最初の配送の間も出さない
   ・知らせは、出てきたときだけ。待っている間は、狙う相手にも選ばれない */
/* p 浅瀬に近づくごとに、いる割合・ps 大きな泉にいる割合・near いるかを決める遠さ(m)・put 置く遠さ・off いなくなる遠さ・dep 待つ所の水の深さ(m)・see 水に入った車両に気づく距離・low 伏せて下がる高さ(m) */
const KWC={p:.3,ps:.5,near:420,put:190,min:48,off:300,dep:[.95,1.3],see:46,low:.62},KW={t:0,f:null,on:null};
WLDK.kawa={n:'ソコヒソミ',lv:1,meat:130,kara:.9,hp:240,mm:16,walk:1.6,run:16,sat:1.35,num:[1,1],see:9999,A:1.1,md:'amb',hide:.7,hid:'水の中',cap:3,rate:2.2,B:[2.1,2.1,1.8],cl:.5,atk:{d:15,p:65,r:4.4,t:1.25},
 zn:{F:'顔',B:'尻',L:'左の殻',R:'右の殻',T:'甲羅',GL:'左の脚',GR:'右の脚'}};
{const K=WLDK.kawa;HUK.kawa=Object.assign(K,{wl:1,hl:K.B[0],hw:K.B[1],H:K.B[2],low:1,cyc:4*K.A,w:1});}
WLDH.kawa=()=>0;WLDP.kawa=WLDP.oobasami;/* 腕は下の kwArm で動かす */
const kwDp=(x,z)=>wdRiv(x,z)||bspDep(x,z);// 川の浅瀬か、大きな泉（js/big-spring.js）の深さ
WLDK.kawa.ok=(x,z)=>TC.on||kwDp(x,z)>.25;/* 試験場では、陸でも動ける */
/* ---- 腕：2回折れる長い腕。姿勢ごとの3本の節の向きと、曲がる面の向き（x＝右・y＝前・z＝上）を混ぜる。S は元の形（伸ばしきった姿） ----
   F 伏せて折りたたむ・G 歩く・C 振り上げる・P 引き寄せる */
const KWP={F:[[16,11.1,1.4],[-20.9,8.8,.3],[20,3.6,-.9],[0,0,1]],G:[[.6,.6,.5],[-.35,.85,.35],[.1,-.25,-.95],[.95,.2,.1]],C:[[.35,.5,.8],[-.1,.7,.7],[.05,.1,-1],[.97,.1,.1]],P:[[.6,.65,.3],[-.35,.9,.15],[-.1,-.2,-.97],[.95,.2,.1]],S:null};
for(const k in KWP)if(KWP[k])KWP[k]=KWP[k].map(v=>norm([v[1],v[2],v[0]]));
const KWS=[[0,'G'],[.3,'C'],[.48,'C'],[.58,'S'],[.64,'S'],[.8,'P'],[1,'G']];// 襲うときの順番（当たるのは .58）
function kwW(O){const w={F:0,G:0,C:0,P:0,S:0};if(O.dead){w.F=1;return w;}if(O.at>0){const u=clamp(1-O.at/O.K.atk.t,0,1);let i=0;while(i<KWS.length-2&&u>KWS[i+1][0])i++;const a=KWS[i],b=KWS[i+1],t=smooth(clamp((u-a[0])/(b[0]-a[0]),0,1));w[a[1]]+=1-t;w[b[1]]+=t;return w;}const f=clamp(O.dg/O.K.hide,0,1);w.F=f;w.G=1-f;return w;}
const kwFr=(T,a)=>{const S=norm(wldX(T,a));return[T,wldX(S,T),S];};
function kwArm(A,s,O){const w=O.kwW,J=[A.sh,A.el,A.wr,A.tip].map(p=>[p[0],p[1],p[2]*s]);if(!KWP.S)KWP.S=[0,1,2].map(i=>norm(wldV(J[i+1],J[i]))).concat([norm([.1,.1,.92])]);
 const mx=i=>{const v=[0,0,0];for(const k in w)for(let c=0;c<3;c++)v[c]+=KWP[k][i][c]*w[k];return norm(v);},ax=mx(3),R=[];let q=J[0];
 for(let i=0;i<3;i++){const T=mx(i),a=kwFr(KWP.S[i],KWP.S[3]),b=kwFr(T,ax),M=M4.id(),L=Math.hypot(...wldV(J[i+1],J[i]));for(let r=0;r<3;r++)for(let c=0;c<3;c++)M[c*4+r]=b[0][r]*a[0][c]+b[1][r]*a[1][c]+b[2][r]*a[2][c];
  for(let r=0;r<3;r++)M[12+r]=q[r]-(M[r]*J[i][0]+M[4+r]*J[i][1]+M[8+r]*J[i][2]);q=q.map((v,r)=>v+T[r]*L);if(s<0)for(const e of[2,6,8,9,14])M[e]=-M[e];R.push(M);}
 return R;}
{const a=wldArm;wldArm=function(A,s,o){return KW.dr?kwArm(A,s,KW.dr):a(A,s,o);};
 const b=wldBig;wldBig=function(O,WM,S){if(O.an!=='kawa')return b(O,WM,S);const g=O.dg,W=kwW(O),P=O.kwW,t=ANIMT,k=P?1-Math.exp(-clamp(t-O.kwT,0,.2)*(O.at>0?26:7)):1;O.kwT=t;if(P)for(const i in P)P[i]+=(W[i]-P[i])*k;else O.kwW=W;
  KW.dr=O;O.dg=(O.dead?smooth(O.fall)*.6:g/O.K.hide)*KWC.low/(O.H*1.3);if(O.at>0)O.mm=null;/* 襲う間は、腕を毎コマ動かす */try{return b(O,WM,S);}finally{O.dg=g;KW.dr=null;}};}
/* ---- 待つ・飛び出す・戻る ---- */
// 浅瀬のわきで、体が沈む深さの所（川の向きにさがす）
function kwSpot(p){if(p.R){/* 泉：底の深い穴の1つで、車両の方を向いて待つ */const H=bspSh(p).H.filter(h=>bspDep(p.x+h[0],p.z+h[1])>=KWC.dep[0]);if(!H.length)return null;const h=H[Math.random()*H.length|0],x=p.x+h[0],z=p.z+h[1];return[x,z,Math.atan2(VEH.z-z,VEH.x-x)+cbRnd(-.6,.6)];}const s0=Math.random()<.5?1:-1;for(const s of[s0,-s0])for(let e=18;e<40;e+=1){const x=p.x+p.tx*e*s,z=p.z+p.tz*e*s,d=wdRiv(x,z);if(d<KWC.dep[0])continue;if(d>KWC.dep[1]||rvDeck(x,z)>-1e8||rvUnder(x,z)||[[3,0],[-3,0],[0,3],[0,-3]].some(o=>wdRiv(x+o[0],z+o[1])<.5))break;return[x,z,Math.atan2(-p.tz*s,-p.tx*s)];}return null;}
function kwPut(p){const s=kwSpot(p);if(!s)return null;const O=huMake('kawa',s[0],s[1]);Object.assign(O,{h:s[2],th:s[2],kw:'wait',hx:s[0],hz:s[1],jt:1,dg:O.K.hide,md:'eat',st:5});O.y=groundH(O.x,O.z);HU.L.push(O);return O;}
const kwSpl=(O,n,r)=>{const y=groundH(O.x,O.z)+kwDp(O.x,O.z);for(let i=0;i<n;i++)CB.fx.push({x:O.x+cbRnd(-r,r),y:y+.1,z:O.z+cbRnd(-r,r),r:.3+Math.random()*.4,gr:1.8,col:[.86,.92,.92],a:.55,life:.9,max:.9,vy:1+Math.random()*3});};
function kwTick(dt){if((KW.t-=dt)>0)return;KW.t=.5;if(!huWild()||HU.tc||TC.on){KW.f=KW.on=null;return;}
 let p=null,d=1e9;for(const q of rvFords().concat(OIZ.L)){const e=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(e<d){d=e;p=q;}}
 if(KW.on&&HU.L.indexOf(KW.on)<0)KW.on=null;
 if(KW.on&&KW.on.kw==='wait'&&Math.hypot(KW.on.x-VEH.x,KW.on.z-VEH.z)>KWC.off){HU.L=HU.L.filter(O=>O!==KW.on);KW.on=null;}
 if(d>KWC.near){if(d>KWC.near+80)KW.f=null;return;}
 if(!KW.f||KW.f.p!==p)KW.f={p,y:!JOBST.active.some(j=>j.tut)/* 最初の配送の間は、襲う物を出さない */&&Math.random()<(p.R?KWC.ps:KWC.p)*wldPop(wldReg(p.x,p.z),'kawa')};
 if(!KW.f.y||KW.on)return;const r=wldReady('kawa');if(d<KWC.min){KW.f.y=false;return;}/* 目の前には出さない */if(r&&d<KWC.put){KW.f.y=false;KW.on=kwPut(p);}}
const kwSplT=(O,dt)=>{if(O.v>.8&&Math.random()<dt*12)kwSpl(O,1,2);};
{const s=cbStep;cbStep=function(dt){kwTick(dt);return s(dt);};
 const w=huStep;huStep=function(O,dt){if(O.an!=='kawa'||TC.on||!O.kw)return w(O,dt);if(O.dead)return w(O,dt);
  const wet=kwDp(VEH.x,VEH.z)>.05,d=Math.hypot(O.x-VEH.x,O.z-VEH.z);
  if(O.kw==='wait'){let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;
   if(s<=O.last+.01&&!(wet&&d<KWC.see)){if(O.ft&&!O.kwf){O.kwf=1;for(const f of O.ft){f.p[0]=O.x+(f.p[0]-O.x)*1.13;f.p[2]=O.z+(f.p[2]-O.z)*1.13;f.p[1]=groundH(f.p[0],f.p[2]);}}/* 脚を広げて伏せる */O.v=0;O.dg=Math.min(O.K.hide,O.dg+dt*.6);O.fd=(O.fd+dt/5)%1;if(!O.ft)wldFeet(O,dt);return;}
   O.kw='out';O.out=0;O.kwf=0;O.md='hunt';O.mad=1;O.st=24;kwSpl(O,26,2.6);bjSound(.6);}
  const g=O.dg;w(O,dt);kwSplT(O,dt);if(g>.35&&O.dg<=.35)kwSpl(O,14,2.4);
  if(O.kw==='out'){O.out=wet||wldBox(O).d<O.K.atk.r+O.hl?0:O.out+dt;if(O.out>1.5||O.md==='eat'||O.md==='run'){O.kw='back';O.at=0;}}
  if(O.kw==='back'&&!O.dead){// 車両が川から出たら、追わずに待っていた所へ戻る。また水に入れば襲う
   const e=Math.hypot(O.hx-O.x,O.hz-O.z);O.md='flee';O.wa=Math.atan2(O.hz-O.z,O.hx-O.x);O.bk=(O.bk||0)+dt;if(wet&&d<KWC.see*.7&&O.st>6&&cbLife(O,O.dmg)>=.3){O.kw='out';O.md='hunt';O.out=0;O.wa=null;O.bk=0;}
   else if(e<3||O.bk>12){O.kw='wait';O.md='eat';O.wa=null;O.bk=0;O.st=5;O.wind=1;}}};}
