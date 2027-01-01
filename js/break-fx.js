'use strict';
/* ==== 壊れる演出（作者の指示 2027-01-02「破損や破壊されたエフェクトを派手にしたい。」） ====
   ・傷みの計算には触らない。1コマごとに、車両の傷みの記録を前のコマと比べ、新しく壊れた物を見つけて見せる。だから砲・近接・体当たり・誘爆・生き物のどれで壊れても出る
   ・部品が壊れた＝小さな爆発。面が大破した＝装甲の板が飛ぶ爆発。車両が大破した＝大きな火の玉・続く爆発・砲塔が飛ぶ・燃え続ける
   ・砲塔が飛ぶのは見た目だけ。大破した車両は地面に落ち、直すと元の場所に戻る。大破していない車両（上の弾薬庫の爆発）では、浮いて元の場所に落ちる
   ・電池が切れて止まった車両（js/eng-bat.js）は爆発させない。火花と煙だけ
   ・煙と火は js/gun-fx.js の粒。相手の車両にも出す（前は、戦闘試験の車両には煙も火も出ていなかった）。工房と、粒を用意できない機械では、前の丸い煙のまま
   数字は全部仮。大きさは bfS（車両の大きさ）に比例する */
const BFC={burn:25/* 激しく燃える秒 */,low:.4/* そのあとの火の強さ */,tur:3/* 1台で飛ぶ砲塔の数 */,sh:1/* 画面の揺れ */};
const BF={M:new WeakMap(),see:new Map(),Q:[],T:[],sk:0,me:null,mute:0,p:null};
const bfOk=()=>DRIVE.on&&GF.on()&&!THUMBING&&!CBREC&&!CB.building&&mode!=='in';
const bfS=V=>clamp(Math.sqrt(V.hl*V.hw)/2.6,.65,2.7);

/* ---------- 形 ---------- t 時刻・p 場所・S 大きさ・gy 地面 */
const BFX=(()=>{const X=GFX.T,{add,rep,spark,chunk,glow,gglow,ring,cone,mul,plus,nrm,rr,pf,shock,fire,streak,ember,jet,arc}=X,UP=[0,1,0],O=[0,0,0],OR=[1,.52,.18],BK=[.13,.12,.115];
 // はがれた装甲の板：大きく、回りながら落ちて、しばらく地面に残る
 const plates=(t,p,d,n,w,S,gy)=>rep(n,()=>add({k:9,p:plus(p,cone(O,1),.3*S),v:plus(mul(cone(d,w),rr(4,13)*Math.sqrt(S)),UP,rr(2,7)),t,dr:.25,g:9.8,s:rr(.12,.34)*S,rv:rr(-9,9),l:rr(3,5.5),c:GFX.T.rr(0,1)<.5?[.34,.31,.27]:[.24,.2,.17],h:rr(.3,.9),co:3,gy,fi:.01}));
 // 立ちのぼる黒い煙
 const col=(t,p,S,gy,n,o={})=>rep(n,i=>add(Object.assign({tl:pf(),p:plus(p,cone(O,1),.5*S),v:[rr(-.7,.7)*S,rr(3,8)*Math.sqrt(S),rr(-.7,.7)*S],t:t+.08+i*.07,dr:.75,g:-.5,s:.75*S,e:rr(2.4,3.8)*S,l:rr(4,7),c:BK,a:.85,h:rr(.6,1.5),co:3,gy,rv:rr(-.6,.6),fi:.04},o)));
 const flame=(t,p,S,gy)=>add({tl:pf(),p:plus(p,cone(O,1),.22*S),v:[rr(-.5,.5)*S,rr(1.6,4)*Math.sqrt(S),rr(-.5,.5)*S],t,dr:1,g:-2.2,s:.34*S,e:rr(.6,1.05)*S,l:rr(.55,1.1),c:[.16,.14,.13],a:1,h:2,co:2.3,gy,rv:rr(-2,2),fi:.08});
 return{plates,col,flame,arc,rr,cone,plus,mul,glow,gglow,
  // 部品が壊れた
  part(t,p,S,gy){glow(t,p,4.6*S,.14,[1,.62,.26],.95);glow(t+.05,p,2.8*S,.4,OR,.6);gglow(t,p,gy,6*S,.2,[1,.55,.2],.5);fire(t,p,UP,13,.9,3,12,S,{gy});shock(t,p,UP,1.3*S,.18,.55);streak(t,p,UP,5,.9,8,19,.8*S,gy);spark(t,p,UP,38,1.1,7,34,{l:1,s:.032*S,st:.026,dr:1.5});chunk(t,p,UP,12,1,5,15,.025*S,.07*S,{gy,h:.8,co:1.5,l:rr(1.6,3)});ember(t+.06,p,14,S);plates(t,p,UP,3,.8,.8*S,gy);col(t,p,.55*S,gy,5);},
  // 面が大破した。n＝面の向き
  zone(t,p,n,S,gy){const u=nrm(plus(n,UP,.45));glow(t,plus(p,n,.5*S),6.4*S,.17,[1,.64,.28],1);glow(t+.06,plus(p,n,.6*S),4*S,.5,OR,.65);gglow(t,p,gy+.25,6.5*S,.25,[1,.55,.2],.55);add({k:1,tl:13,p:plus(p,n,.3*S),t,s:1.3*S,e:4*S,l:.11,c:[1,.86,.6],gp:2,fi:.01});
   fire(t,plus(p,n,.3*S),u,18,.8,4,17,1.25*S,{gy});shock(t,plus(p,n,.2*S),n,2*S,.2,.65);streak(t,plus(p,n,.2*S),u,8,.8,11,25,S,gy);spark(t,plus(p,n,.1),n,60,.95,10,52,{l:1.1,s:.036*S,st:.026,dr:1.5});plates(t,plus(p,n,.2*S),n,11,.7,S,gy);chunk(t,p,u,14,.9,6,18,.025*S,.07*S,{gy,h:.9,co:1.3});ember(t+.08,p,22,S);ring(t+.03,p,gy,1.4*S,12,{a:.5});col(t,plus(p,n,.3*S),.8*S,gy,7);},
  // 車両が大破した
  wreck(t,p,S,gy){const q=[p[0],gy+.25,p[2]];glow(t,p,11*S,.2,[1,.72,.38],1);glow(t+.07,plus(p,UP,S),7.5*S,.75,OR,.75);gglow(t,p,gy+.3,10*S,.45,[1,.55,.2],.7);add({k:1,tl:13,p:plus(p,UP,.5*S),t,s:2.2*S,e:7*S,l:.14,c:[1,.88,.64],gp:2,fi:.01});
   fire(t,plus(p,UP,.4*S),UP,26,1,4,16,2*S,{gy,l:rr(1.1,1.9)});fire(t+.12,plus(p,UP,1.6*S),UP,16,.55,3,11,2.3*S,{gy,dr:2.8,h:2.2,co:2.6,l:rr(1.6,2.6)});shock(t,q,UP,4.6*S,.34,.8);shock(t,plus(p,UP,.6*S),UP,3*S,.2,.5);
   streak(t,plus(p,UP,.4*S),UP,15,1,13*Math.sqrt(S),30*Math.sqrt(S),1.25*S,gy);spark(t,p,UP,90,1.3,12,60,{l:1.5,s:.045*S,st:.026,dr:1.2});plates(t,plus(p,UP,.4*S),UP,16,1.1,1.25*S,gy);chunk(t,p,UP,24,1.1,7,22,.03*S,.085*S,{gy,h:1,co:1.1,l:rr(2,3.6)});
   ember(t+.1,plus(p,UP,S),46,1.6*S);ring(t+.02,p,gy,2.6*S,20,{a:.75});col(t,plus(p,UP,.8*S),1.35*S,gy,18);add({k:4,m:2,tl:13,p:[p[0],gy+.07,p[2]],v:UP,t,s:3.4*S,l:60,c:[.1,.09,.08],a:.8});},
  // 弾薬に火が付いた：上へまっすぐ噴く炎。1コマ分
  torch(t,p,S,gy,k){for(const a of[0,.02])jet(t+a,p,nrm(cone(UP,.06)),.75*S*k,7.5,.06,[1,.72,.34],.9);glow(t,plus(p,UP,1.5*S),4.5*S*k,.07,[1,.6,.25],.7);gglow(t,p,gy+.25,6.5*S*k,.07,[1,.55,.2],.35);rep(2,()=>add({tl:pf(),p,v:mul(cone(UP,.12),rr(13,26)*Math.sqrt(S)*k),t,dr:2.2,g:-1,s:.4*S,e:rr(1.1,1.9)*S,l:rr(.9,1.7),c:BK,a:1,h:2.8,co:3.2,gy,rv:rr(-2,2)}));spark(t,p,UP,3,.3,16,42,{l:1.1,s:.032*S,st:.026,dr:1.2});},
  // 砲塔が地面に落ちた
  land(t,p,S,gy,k){ring(t,p,gy,1.2*S*k,12,{a:.65*k});chunk(t,[p[0],gy+.2,p[2]],UP,8,.9,3,9,.02*S,.06*S,{gy});spark(t,[p[0],gy+.2,p[2]],UP,24*k,1,5,20,{l:.7,s:.03*S,st:.026});}};})();

/* ---------- 音と揺れ ---------- */
// 腹にひびく爆発。あとから破片が降る
Object.assign(SNDSRC,{b_boom:[3,function(d,n){const R=rng(2207);sndRing(d,n,0,29,2.3,.34);sndRing(d,n,0,44,1.9,.2);sndRing(d,n,.01,71,1,.1);sndHiss(d,n,0,2.6,.012,R,.85);sndHiss(d,n,.004,2.2,.16,R,.16);sndHiss(d,n,.03,2.6,.6,R,.05);sndHiss(d,n,.16,1,.2,R,.1);
  for(let q=0;q<15;q++){const t=.55+R()*1.9,g=.11*(1.3-t*.4),b=300+R()*1300;sndHiss(d,n,t,g,.006,R,.6);for(const k of[1,1.56,2.31])sndRing(d,n,t,b*k,g*.4/k,.03+R()*.05);}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.75);}]});
function bfSnd(p,v,r){const g=mfSnd('b_boom',p,v,r);if(g)sndFx('cannon',SND.N.eng,.7*g,.55*r,0,g<.4?900:0);}
function bfShake(p,k){const e=GF.eye();BF.sk=Math.min(2,Math.max(BF.sk,k*BFC.sh/(1+Math.hypot(p[0]-e[0],p[1]-e[1],p[2]-e[2])/45)));}
{const _c=setupCam;setupCam=function(){const r=_c.apply(this,arguments);if(BF.sk>.02&&DRIVE.on){const k=BF.sk*BF.sk*.16,t=ANIMT*37;eye=[eye[0]+Math.sin(t*1.3)*k,eye[1]+Math.sin(t*1.7+1)*k,eye[2]+Math.sin(t*1.1+2)*k];}return r;};}
const bfJolt=(V,k)=>{const R=V===CB.me?RC:V.rc||(V.rc=rcNew());if(V.an||V.cr||!R)return;R.vp=clamp(R.vp+GFX.T.rr(-1,1)*k,-1.8,1.8);R.vr=clamp(R.vr+GFX.T.rr(-1,1)*k,-1.8,1.8);};

/* ---------- 砲塔が飛ぶ ---------- F＝{t 経った秒, T 落ちるまで, p0…} を V._bt（武器の名前 → F）に持つ */
const bfRot=(a,g)=>{const[x,y,z]=a,c=Math.cos(g),s=Math.sin(g),t=1-c,m=M4.id();m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m;};
function bfTop(V,S,full){const rr=GFX.T.rr,sc=w=>cbW(w).d*(Math.abs(w.pos[2])<.7?3:1)*Math.pow(w.pos[1]/V.H,5),/* 真ん中の高い所にある、1発の重い砲塔から */A=V.weaps.filter(w=>w.rotId!=null&&w.pos[1]>V.FY&&w.base).sort((a,b)=>sc(b)-sc(a));V._bt=V._bt||{};let n=0;
 for(const w of A){if(V._bt[w.key]||n>=BFC.tur||n&&Math.random()<.45)continue;const k=Math.max(.6,w.sk||1),F={t:full?-n*rr(.15,.4):0,k,full,sp:0};
  if(full){const sd=w.pos[2]>.3?1:w.pos[2]<-.3?-1:Math.random()<.5?1:-1,a=rr(-.55,.55),L=(V.hw+k*1.4+1.6+rr(0,2.5)-Math.abs(w.pos[2]))/Math.cos(a);F.o=[Math.sin(a)*L,0,sd*Math.cos(a)*L];const q=cbToW(S,[w.pos[0]+F.o[0],0,w.pos[2]+F.o[2]]);F.g=groundH(q[0],q[2])-S.y-w.pos[1]+.12*k;F.u=rr(9.5,14)/Math.pow(k,.15);F.sp=(Math.random()<.5?1:-1)*(Math.random()<.5?1:2);F.ro=rr(.2,.42)*(Math.random()<.5?1:-1);}
  else{F.o=[0,0,0];F.g=0;F.u=rr(4.5,6.5);F.sp=0;F.ro=0;}
  F.T=(F.u+Math.sqrt(Math.max(1,F.u*F.u-19.6*F.g)))/9.8;const b=rr(0,6.28);F.ax=[Math.cos(b),0,Math.sin(b)];V._bt[w.key]=F;BF.T.push({V,w,F,S:Object.assign({},S)});n++;}
 return n;}
// 今の [ずれ, 回った角度の割合, 寝かせる割合]
function bfPose(F){const t=Math.max(0,F.t),T=F.T,u=Math.min(1,t/T);if(t<T)return[[F.o[0]*u*.9,F.u*t-4.9*t*t,F.o[2]*u*.9],u,u];const b=Math.min(1,(t-T)/.5);return[[F.o[0]*(.9+.1*b),F.g+(F.full?2.4:.7)*b*(1-b),F.o[2]*(.9+.1*b)],1,1];}
{const _t=dmgTilt;dmgTilt=function(e,R,V,D){const B=V&&DRIVE.on&&V._bt;if(!B)return _t.apply(this,arguments);const w=V.weaps.find(q=>q.rotId===e.id),F=w&&B[w.key];if(!F||!F.full&&!cbBroken(D,w))return _t.apply(this,arguments);
  const M=F.full?R:_t.apply(this,arguments),p=e.wq!=null&&e.xf?m4pt(e.xf,e.pivot):e.pivot,[o,u,f]=bfPose(F);let Q=bfRot(F.ax,F.sp*6.28319*u);
  if(F.ro){const d=w.base,x=R[0]*d[0]+R[8]*d[2],z=R[2]*d[0]+R[10]*d[2],l=Math.hypot(x,z)||1;Q=M4.mul(Q,bfRot([x/l,0,z/l],F.ro*f));}
  return M4.mul(M4.tr(p[0]+o[0],p[1]+o[1],p[2]+o[2]),M4.mul(Q,M4.mul(M4.tr(-p[0],-p[1],-p[2]),M)));};}

/* ---------- 壊れた物を見つける ---------- */
const bfSt=()=>({b:new Set(),z:new Set(),w:false,s:-1,t:0});
const bfFire=(t,V,f)=>BF.Q.push({t,V,f});
function bfLook(V,D,S,mine){let st=BF.M.get(V),first=false;if(!st){if(mine&&BF.me&&BF.me.D===CFG.dmg)st=BF.me.st;else{st=bfSt();first=true;st.t0=BFC.burn;}BF.M.set(V,st);}if(mine)BF.me={D:CFG.dmg,st};
 let s=(D.bk||0)+(V.dk?1e6:0)+.5;for(const k in D.z)s+=D.z[k];for(const k in D.c)s+=D.c[k];if(s===st.s)return st;st.s=s;
 const b=new Set(),z=new Set(),nb=[],nz=[];for(const c of V.comps||[])if(!c.nohp&&cbBroken(D,c)){b.add(c.key);if(!st.b.has(c.key))nb.push(c);}for(const k of ZK)if(V.zones[k]&&(D.z[k]||0)>=V.zones[k].hp-1e-6){z.add(k);if(!st.z.has(k))nz.push(k);}
 const w=cbWreck(V,D),nw=w&&!st.w;st.b=b;st.z=z;if(!w&&V._bt){for(const k in V._bt)if(V._bt[k].full||!b.has(k))delete V._bt[k];}if(nw)st.t=first?st.t0:0;/* 読み込んだときに、もう大破していた車両は、くすぶるところから */st.w=w;if(first||!bfOk())return st;
 const Z=bfS(V),at=c=>{const p=c.pos||[0,V.H*.6,0];return[p[0],c.kind==='eng'?Math.max(p[1],V.FY+(V.H-V.FY)*.55):p[1]+.25,p[2]];},dead=nw&&!V.dk;
 if(nw&&V.dk){bfFire(0,V,S=>{for(let i=0;i<4;i++){const p=[BFX.rr(-.6,.6)*V.hl,V.FY+(V.H-V.FY)*.6,BFX.rr(-.9,.9)*V.hw],q=cbToW(S,p);GF.at(q,1,(t,a,gy,K)=>{for(let j=0;j<3;j++)BFX.arc(t+j*.09,a,BFX.plus(a,BFX.cone([0,.4,0],1),1.1*Z),.4*Z,.07,K*Z);GFX.T.spark(t,a,[0,1,0],20,1,4,16,{l:.8,s:.03*Z});BFX.col(t,a,.5*Z*K,gy,4);});}});return st;}
 // 一度に壊れた物は、少しずつ時間をずらす
 nz.slice(0,dead?2:3).forEach((k,i)=>bfFire(i*.13,V,S=>{const l=dmgZonePt(V,k),f=V.front||1,g=k[0]==='G',n=k==='F'?[f,0,0]:k==='B'?[-f,0,0]:k==='T'?[0,1,0]:k==='R'||k==='GR'?[0,0,f]:[0,0,-f],p=cbToW(S,l),q=cbToW(S,l.map((v,j)=>v+n[j])).map((v,j)=>v-p[j]),y=g?.8*Z:Z;GF.at(p,1,(t,a,gy,K)=>BFX.zone(t,a,q,.85*y*K,gy));bfSnd(p,.85*Math.sqrt(Z),1.25);bfShake(p,.7*Z);bfJolt(V,.7);}));
 nb.sort((p,q)=>(q.kind==='weap')-(p.kind==='weap')).slice(0,dead?3:4).forEach((c,i)=>bfFire(.05+i*.16,V,S=>{const p=cbToW(S,at(c)),y=clamp(Math.sqrt(c.sk||1),.8,1.8)*Math.min(1.3,Math.sqrt(Z));GF.at(p,1,(t,a,gy,K)=>BFX.part(t,a,.85*y*K,gy));bfSnd(p,.6*y,1.6);bfShake(p,.4*y);bfJolt(V,.35);}));
 if(dead){const Y=V.FY+(V.H-V.FY)*.5;bfFire(.02,V,S=>{const p=cbToW(S,[0,Y,0]);GF.at(p,1,(t,a,gy,K)=>BFX.wreck(t,a,Z*Math.min(K,1.7),gy));bfSnd(p,1.5*Math.sqrt(Z),.9/Math.pow(Z,.25));bfShake(p,1.5*Math.sqrt(Z));bfJolt(V,1.5);if(!V.cr)bfTop(V,S,true);});
  const n=2+Math.round(Math.random()*2+Math.min(3,Z));for(let i=0;i<n;i++)bfFire(.5+i*GFX.T.rr(.3,.6),V,S=>{const p=cbToW(S,[BFX.rr(-.75,.75)*V.hl,BFX.rr(Y,V.H),BFX.rr(-.7,.7)*V.hw]);GF.at(p,1,(t,a,gy,K)=>BFX.part(t,a,GFX.T.rr(.7,1.2)*Z*Math.min(K,1.7),gy));bfSnd(p,.7,GFX.T.rr(1.2,1.6));bfShake(p,.5*Z);bfJolt(V,.5);});}
 return st;}

/* ---------- 燃える・くすぶる ---------- */
function bfBurn(V,D,S,st,dt){const Z=bfS(V),e=GF.eye(),d=Math.hypot(S.x-e[0],S.y-e[1],S.z-e[2]);if(d>1100)return;const lod=clamp(95/d,.3,1)*clamp(1.25-GFX.live/1700,.25,1),rr=BFX.rr,n=r=>dmgRate(r*lod,dt),put=(l,f)=>GF.at(cbToW(S,l),0,f),up=V.H-V.FY;
 const smoke=(l,z,g,a,v=1)=>put(l,(t,p,gy,K)=>{const k=z*Math.min(K,1.8)/Math.sqrt(lod);GFX.T.add({tl:GFX.T.pf(),p:BFX.plus(p,BFX.cone([0,0,0],1),.15*k),v:[rr(-.3,.3),rr(1,2.2)*v*Math.sqrt(z),rr(-.3,.3)],t,dr:.5,g:-.35,s:.26*k,e:rr(.95,1.6)*k,l:rr(2.4,4.4),c:[g,g*.97,g*.93],a,gy,rv:rr(-.7,.7),fi:.08});});
 const flame=(l,z)=>put(l,(t,p,gy,K)=>BFX.flame(t,p,z*Math.min(K,1.8),gy)),spk=(l,m)=>put(l,(t,p)=>GFX.T.spark(t,p,[0,1,0],m,1,3,13,{l:.8,s:.026,st:.028}));
 if(st.w){const k=V.dk?0:st.t<BFC.burn?1:Math.max(BFC.low,1-(st.t-BFC.burn)/12);st.t+=dt;const H=st.h||(st.h=[0,1,2].map(()=>[rr(-.6,.6)*V.hl,V.FY+up*rr(.55,.95),rr(-.55,.55)*V.hw]));/* 燃える所 */
  const at=()=>H[Math.random()*3|0];if(!k){for(let i=n(3);i-->0;)smoke(at(),Z,.2,.5);if(Math.random()<dt*.8)spk(at(),8);return;}
  for(let i=n(24*k);i-->0;)flame(at(),Z*(.8+.5*k));
  for(let i=n(8*k);i-->0;)put(at(),(t,p,gy,K)=>BFX.col(t-.08,[p[0],p[1]+.7*Z,p[2]],Z*Math.min(K,1.8)*(.5+.35*k),gy,1,{h:rr(.2,.9),l:rr(4.5,8)}));
  for(let i=n(7*k);i-->0;)put(at(),(t,p)=>GFX.T.ember(t,p,1,1.3*Z));
  if(n(11*k))put(at(),(t,p,gy,K)=>{const f=rr(.7,1);BFX.glow(t,BFX.plus(p,[0,1,0],.4*Z),3.4*Z*f,.16,[1,.5,.16],.3*k);BFX.gglow(t,p,gy+.25,5.5*Z*f,.16,[1,.48,.15],.3*k);});/* ゆらぐ火の明かり */
  if(st.t<BFC.burn&&Math.random()<dt*.22){const l=at(),p=cbToW(S,l);GF.at(p,0,(t,a,gy,K)=>BFX.part(t,a,.6*Z*Math.min(K,1.7),gy));bfSnd(p,.35,1.9);}return;}
 ZK.forEach((z,zi)=>{if(!V.zones[z])return;const q=1-cbZf(V,D,z);if(q<.4)return;const P=(D.h||[]).filter(h=>h[8]===zi&&h[6]===2).slice(-3),Q=(V._dzp=V._dzp||{})[z]||(V._dzp[z]=dmgZonePt(V,z)),h=P.length&&P[Math.random()*P.length|0],l=h?[h[0]-h[3]*.3,h[1]-h[4]*.3,h[2]-h[5]*.3]:Q,y=Math.min(1.5,Z);
  for(let i=n((q-.35)*7);i-->0;)smoke(l,y*(.7+.5*q),.42-q*.28,.35+.35*q);if(q>.75)for(let i=n(9+12*(q-.75)*4);i-->0;)flame(l,y*(.45+.35*q));if(Math.random()<dt*.9*q)spk(l,9);if(q>.75&&n(3))put(l,(t,p)=>GFX.T.ember(t,p,1,y));});
 const C=(V.comps||[]).filter(c=>!c.nohp&&st.b.has(c.key)).slice(0,5);for(const c of C){const g=c.kind==='eng',l=[c.pos[0]+rr(-.2,.2),g?Math.max(c.pos[1],V.FY+up*.6):c.pos[1]+.25,c.pos[2]+rr(-.2,.2)],y=clamp(Math.sqrt(c.sk||1),.7,1.7);
  for(let i=n(g?5:3.2);i-->0;)smoke(l,y*(g?1.3:.9),.13,.6,1.3);if(g||c.kind==='weap')for(let i=n(g?9:6);i-->0;)flame(l,y*(g?.8:.6));if(Math.random()<dt*.5)spk(l,10);}}

/* ---------- 1コマ ---------- */
const bfPos=V=>V===CB.me?cbMeS():{x:V.x,y:V.y,z:V.z,h:V.h};
function bfCars(){if(AR.on)return AR.U.filter(U=>!U.gone&&U.zones);const A=[];if(CFG.dmg){const m=cbMe();if(m)A.push(m);}else{BF.me=null;const m=CB.me,s=m&&BF.M.get(m);if(m&&(!s||s.s!==-1))BF.M.set(m,bfSt());/* 傷みのない間も見ておき、初めの一撃で壊れた物も見せる */}const O=CB.opp;if(O&&O.zones&&!O.an)A.push(O);for(const U of SF.U)if(U.zones&&U!==O)A.push(U);for(const U of cvCars())if(U.zones&&U.dmg&&U!==O)A.push(U);return A;}
function bfTick(dt){if(!(dt>0))return;BF.sk=Math.max(0,BF.sk-dt*1.9);
 for(const V of bfCars()){const me=V===CB.me&&!AR.on,D=me?cbD(CFG.dmg):V.dmg;if(!D)continue;const S=bfPos(V),st=bfLook(V,D,S,me);{const q=st.q;if(q){const x=(S.x-q[0])/dt,z=(S.z-q[1])/dt,l=Math.hypot(x,z);st.v=l>1&&l<160?[x*.85,z*.85]:null;}st.q=[S.x,S.z];}/* 走りながら壊れたら、火と破片も車両と一緒に進む */if(BF.see.has(V)&&bfOk())bfBurn(V,D,S,st,Math.min(dt,.06));}BF.see.clear();
 if(BF.Q.length){const Q=BF.Q;BF.Q=[];for(const q of Q){if((q.t-=dt)>0)BF.Q.push(q);else if(!q.V.gone&&bfOk()){const s=BF.M.get(q.V);GFX.bv=s&&s.v||null;try{q.f(bfPos(q.V));}finally{GFX.bv=null;}}}}
 for(const o of BF.T){const{V,w,F}=o;if(!V._bt||V._bt[w.key]!==F){o.x=1;continue;}const a=F.t;F.t+=dt;if(F.t<0)continue;const S=bfPos(V),[q]=bfPose(F),p=cbToW(S,[w.pos[0]+q[0],w.pos[1]+q[1]+.3*F.k,w.pos[2]+q[2]]);
  if(a<=0)GF.at(p,1,(t,s,gy,K)=>BFX.part(t,s,F.k*.9*Math.min(K,1.7),gy));
  if(F.t<F.T){for(let i=dmgRate(26,dt);i-->0;)GF.at(p,0,(t,s,gy,K)=>{BFX.flame(t,s,.8*F.k*Math.min(K,1.7),gy);BFX.col(t-.08,s,.3*F.k*Math.min(K,1.7),gy,1,{v:[0,.5,0],l:BFX.rr(1.6,2.8)});});}
  else if(a<F.T){if(F.full){GF.at(p,0,(t,s,gy,K)=>BFX.land(t,s,F.k*Math.min(K,1.7),gy,1));mfSnd('m_ram',p,.9*Math.sqrt(F.k),1.1);bfShake(p,.5*F.k);}else{GF.at(p,1,(t,s)=>GFX.T.spark(t,s,[0,1,0],24,1,5,18,{l:.7,s:.03}));mfSnd('m_hit',p,.8,.8);}}
  else if(F.full&&F.t<F.T+14){for(let i=dmgRate(4,dt);i-->0;)GF.at(p,0,(t,s,gy,K)=>BFX.flame(t,s,.5*F.k*Math.min(K,1.7),gy));}else if(F.t>F.T+.5)o.x=1;}
 if(BF.T.some(o=>o.x))BF.T=BF.T.filter(o=>!o.x);}
{const _d=GF.draw;GF.draw=function(){const r=_d.apply(this,arguments);try{bfTick(GF.dt());}catch(e){if(!BF.er){BF.er=1;console.error('壊れる演出',e);}}return r;};
 const _c=GF.clear;GF.clear=function(){BF.Q=[];BF.T=[];BF.sk=0;return _c.apply(this,arguments);};
 // 煙と火：運転中は粒で出す（描いた車両だけ）
 const _e=dmgEmit;dmgEmit=function(V){if(DRIVE.on&&GF.on()){if(V)BF.see.set(V,1);return;}return _e.apply(this,arguments);};
 const _b=dmgBurst;dmgBurst=function(p,big){BF.p=p;if(!bfOk())return _b.apply(this,arguments);if(!BF.mute)GF.at(p,1,(t,a,gy,K)=>BFX.part(t,a,(big?.55:.35)*K,gy));};
 // 弾薬庫とミサイルの発射機の誘爆：前の丸い火の代わりに、上へ噴く炎と大きな爆発
 const boom=(V,S,g,P,Z,T)=>{GF.at(P,1,(t,a,gy,K)=>BFX.zone(t,a,[0,1,0],1.15*Z*Math.min(K,1.7),gy));bfSnd(P,1.2*Math.sqrt(Z),1);bfShake(P,1.1*Z);bfJolt(V,1);const l=cbToL(S,P);for(let i=0;i*.035<T;i++)bfFire(.12+i*.035,V,S=>GF.at(cbToW(S,l),1,(t,a,gy,K)=>BFX.torch(t,a,.75*Z*Math.min(K,1.7),gy,1-.6*i*.035/T)));};
 const wrap=(f,Z,T,g)=>function(V,D,S){if(!bfOk())return f.apply(this,arguments);const n=CB.fx.length;BF.mute=1;BF.p=null;let r;try{r=f.apply(this,arguments);}finally{BF.mute=0;}CB.fx.length=Math.min(n,CB.fx.length);try{const P=BF.p,A=arguments;if(P){boom(V,S,0,P,Z(V,A),T(A));g&&g(V,S,A);}}catch(e){console.error('壊れる演出',e);}return r;};
 ammoBoom=wrap(ammoBoom,(V,A)=>bfS(V)*(ammoBig(V)?.75+.5*A[4]:.5),A=>.7+1.1*A[4],(V,S,A)=>{if(A[3]==='top'&&ammoBig(V)&&!cbWreck(V,A[1]))bfTop(V,S,false);});
 lbBoom=wrap(lbBoom,(V,A)=>Math.min(1.5,bfS(V))*.8,()=>.7);}
// 直した・別の車両に替えた・運転を始めたときは、飛んだ砲塔と順番待ちを消す
const bfWipe=()=>{BF.Q=[];BF.T=[];BF.sk=0;BF.see.clear();if(CB.me)delete CB.me._bt;};
{const _s=startDrive;startDrive=function(){bfWipe();return _s.apply(this,arguments);};const _v=vehUiReset;vehUiReset=function(){bfWipe();BF.me=null;return _v.apply(this,arguments);};
 const _h=arHeal;arHeal=function(){for(const U of AR.U)delete U._bt;bfWipe();return _h.apply(this,arguments);};}
