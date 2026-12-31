'use strict';
/* ==== 近接攻撃の見せ方・押され方・衝撃音（作者の指示 2026-12-31「近接攻撃の打撃や突撃、斬ったりする際、火花、吹き飛ばしなどと衝撃音のエフェクトを強化」） ====
   ・傷みの計算には触らない。cbResolve が GF.hit を呼ぶ所（W.k が claw の物）と、生き物の攻撃（wldDmg）、人の刃物（oaFx）で受け取り、火花・押し・音を足す
   ・火花や煙は js/gun-fx.js の粒を使う（別の描画を増やさない）。生き物が受けたときは火花の代わりに殻のかけらと砂
   ・押され方：攻撃した側が重く、威力が大きいほど遠くへ。車体は js/recoil.js の揺れで傾く。自分の車両は控えめ。巨大な生き物・張り付いている生き物は動かない
   ・音は js/sound.js と同じ作り（裏で計算しておく）に、録音の hatch・cannon を重ねる。遠いほど小さくこもる
   数字は全部仮 */
/* 種類ごとの  v 押す速さ(m/秒)・s 見た目の大きさ・a 音・g 音の大きさ・r 音の高さ */
const MFK={blunt:{v:5.8,s:1.2,a:'m_hit',g:1,r:.92},pinch:{v:2.4,s:1.3,a:'m_hit',g:.8,r:1.25},slash:{v:2.8,s:1.45,a:'m_slash',g:.95,r:1},rip:{v:3.8,s:1.4,a:'m_slash',g:1.1,r:.8},
  pierce:{v:3.6,s:1.15,a:'m_pile',g:.8,r:1.25},pile:{v:7,s:1.3,a:'m_pile',g:1.2,r:.9},saw:{v:.7,s:1.45,a:'m_saw',g:.85,r:1},drill:{v:.7,s:1.35,a:'m_saw',g:.85,r:.72},grind:{v:0,s:1.25,a:'m_saw',g:.7,r:.85},
  charge:{v:5.5,s:1.5,a:'m_ram',g:1.25,r:1},stomp:{v:1,s:1.4,a:'m_ram',g:1,r:.85}};
// 腕の種類・技の名前 → 見せ方の種類
const MFA={claw:'pinch',tsclaw:'pinch',hookarm:'rip',hand5:'blunt',fist:'blunt',sword:'slash',saw:'saw',drill:'drill',talon:'rip',tsspike:'pierce',pile:'pile',pilel:'pile'},
  MFN={'右のハサミ':'blunt','左のハサミ':'blunt','突進':'charge','体当たり':'charge','大きな爪':'rip','カマ':'slash','ハサミ':'pinch','挟みつけ':'pinch','突撃':'charge','脚':'stomp','のしかかり':'blunt'};
let MFM=null;
function mfKind(nm,T){if(!MFM){MFM=Object.assign({},MFN);for(const k in MFA)if(ARMK[k])MFM[ARMK[k].n]=MFA[k];for(const k in RMK)MFM[RMK[k].n]='ram';}
  const k=MFM[nm]||'blunt';return k!=='ram'?k:Math.max(RMC0.cd||0,T&&T.rmT&&T.rmT.cd||0)>.89?'charge':'grind';}/* ラム：ぶつかった瞬間は cd が .9 に戻った直後。ほかは当てたまま削っている間 */

/* ---------- 見せ方 ---------- t 時刻・p 場所・n 面の向き・S 大きさ・gy 地面・sf 生き物か */
const MFX=(()=>{const X=GFX.T,{add,rep,spark,chunk,glow,gglow,ring,cone,mul,plus,crs,nrm,rr,pf}=X,UP=[0,1,0],HOT=[1,.74,.36],SHELL=[.52,.42,.31],DUST=[.72,.6,.45];
 // 面に沿った向き2つ
 const tan=n=>{const a=nrm(crs(n,Math.abs(n[1])>.9?[1,0,0]:UP));return[a,nrm(crs(a,n))];};
 // 面に沿って四方へ飛ぶ火花（たたいたとき、すき間から横へ噴く形）
 const burst=(t,p,n,S,c,v0,v1,o)=>{const[a,b]=tan(n);rep(c,()=>{const w=rr(0,6.283),d=nrm([0,1,2].map(i=>a[i]*Math.cos(w)+b[i]*Math.sin(w)+n[i]*rr(.1,.75)));add(Object.assign({k:2,m:1,p:plus(p,d,.12*S),v:mul(d,rr(v0,v1)*Math.sqrt(S)),t,dr:2,g:9.8,s:.042*S,st:.03,l:rr(.3,.95),c:HOT,fi:.01},o));});};
 const chips=(t,p,n,S,c,sf)=>chunk(t,plus(p,n,.12),nrm(plus(n,UP,.35)),c,.85,4*Math.sqrt(S),13*Math.sqrt(S),.04*S,.13*S,sf?{c:SHELL}:{c:[.23,.21,.19],h:.5,co:2});
 const puff=(t,p,n,S,c,col,a=.7)=>rep(c,()=>add({tl:pf(),p:plus(p,n,.15*S),v:mul(cone(n,.8),rr(1.5,7)*S),t,dr:4,g:-.25,s:.28*S,e:rr(.9,1.7)*S,l:rr(1.1,2.4),c:col,a,h:col===DUST?0:.5,co:9,rv:rr(-1.2,1.2)}));
 // 押しつぶされた空気の輪（面に平行に広がる）
 const disc=(t,p,n,S,a=.3)=>add({m:2,tl:14,p:plus(p,n,.2),v:n,t,s:.4*S,e:1.7*S,l:.11,c:[1,.93,.82],a:a*.5,gp:1.5});
 const flash=(t,p,n,S,gy,k=1)=>{glow(t,plus(p,n,.15),1.9*S*k,.085,[1,.76,.42],1);add({k:1,tl:10,p:plus(p,n,.12),t,s:.85*S*k,e:1.1*S*k,l:.065,c:[1,.86,.6],fi:.01});gglow(t,p,gy,3.2*S*k,.08,[1,.65,.3],.45);};
 // 1本の切り筋：光る線が走り、線の全部から、切った向きへ火花が流れる
 const cut=(t,p,n,u,Z,S,c,sf)=>{const a=plus(p,mul(u,-Z));if(!sf){add({k:8,m:3,p:plus(a,n,.08),v:u,t,s:.13*S,st:2*Z/(.13*S),l:.1,c:HOT,a:.8,fi:.01});add({k:8,m:3,p:plus(a,n,.09),v:u,t,s:.04*S,st:2*Z/(.04*S),l:.15,c:[1,.95,.82],a:1.2,fi:.01});}
  rep(sf?c*.3:c,()=>{const x=rr(0,1),d=nrm(plus(plus(u,n,rr(.15,.7)),cone(UP,1),.22));add({k:2,m:1,p:plus(plus(a,u,2*Z*x),n,.08),v:mul(d,rr(9,34)*Math.sqrt(S)),t:t+x*.05,dr:2,g:9.8,s:.04*S,st:.034,l:rr(.3,.95),c:HOT,fi:.01});});
  rep(4,()=>add({tl:pf(),p:plus(plus(a,u,2*Z*rr(0,1)),n,.1),v:plus(mul(n,rr(.5,2.5)*S),u,rr(1,4)*S),t:t+.03,dr:4,g:-.3,s:.12*S,e:rr(.45,.8)*S,l:rr(.7,1.4),c:sf?DUST:[.6,.57,.53],a:.5,rv:rr(-1,1)}));};
 const slant=n=>{const[a,b]=tan(n),w=(Math.random()<.5?1:-1)*rr(.45,1);return nrm(plus(mul(a,Math.sign(w)),b,-Math.abs(w)));};/* ななめに振り下ろす向き */
 // 削る：一方向へ流れ続ける火花
 const grind=(t,p,n,S,gy,sf,ln,c)=>{const[a,b]=tan(n),u=nrm(plus(plus(mul(a,Math.random()<.5?1:-1),n,.45),b,rr(-.2,.7)));if(!sf)glow(t,plus(p,n,.1),.9*S,ln,[1,.7,.35],.6);
  rep(sf?c*.25:c,()=>add({k:2,m:1,p:plus(p,cone(n,1),.12*S),v:mul(cone(u,.2),rr(10,32)*Math.sqrt(S)),t:t+rr(0,ln),dr:1.8,g:9.8,s:.036*S,st:.032,l:rr(.3,.9),c:HOT,fi:.01}));
  chunk(t,plus(p,n,.1),u,sf?8:4,.5,4,12,.02*S,.06*S,{t:t+rr(0,ln),c:sf?SHELL:[.3,.27,.24]});rep(4,()=>add({tl:pf(),p:plus(p,n,.12),v:mul(cone(n,.5),rr(1,3)*S),t:t+rr(0,ln),dr:3,g:-.6,s:.12*S,e:rr(.5,.9)*S,l:rr(.8,1.7),c:sf?DUST:[.5,.48,.46],a:.5,rv:rr(-1,1)}));};
 return{
  blunt(t,p,n,S,gy,sf){if(!sf){flash(t,p,n,S,gy);burst(t,p,n,S,34,7,26);}else burst(t,p,n,S,6,5,16);disc(t,p,n,S);chips(t,p,n,S,sf?16:9,sf);puff(t,p,n,S,7,sf?DUST:[.62,.58,.53]);},
  pinch(t,p,n,S,gy,sf){const[a]=tan(n);for(const q of[-1,1]){const c=plus(p,a,q*.55*S);if(!sf){flash(t,c,n,S,gy,.6);burst(t,c,n,.8*S,15,6,24);}chips(t,c,n,S,sf?7:4,sf);}spark(t+.03,plus(p,n,.1),nrm(plus(n,UP,.6)),sf?3:14,.5,8,26,{s:.04*S,st:.03});puff(t,p,n,S,4,sf?DUST:[.62,.58,.53]);},
  slash(t,p,n,S,gy,sf){const u=slant(n);if(!sf)flash(t,p,n,S,gy,.75);cut(t,p,n,u,1.15*S,S,42,sf);chips(t,p,n,S,sf?9:5,sf);},
  rip(t,p,n,S,gy,sf){const u=slant(n),w=nrm(crs(u,n));if(!sf)flash(t,p,n,S,gy,.8);for(const q of[-1,0,1])cut(t+.012*(q+1),plus(plus(p,w,q*.36*S),u,q*.15*S),n,u,S,.85*S,18,sf);chips(t,p,n,S,sf?14:9,sf);},
  pierce(t,p,n,S,gy,sf){if(!sf){flash(t,p,n,S,gy,.85);spark(t,plus(p,n,.1),n,28,.4,14,46,{s:.042*S,st:.032,l:.6});}burst(t,p,n,S,sf?4:12,5,18);disc(t,p,n,.8*S);chips(t,p,n,S,sf?11:7,sf);puff(t,p,n,.8*S,4,sf?DUST:[.6,.57,.53]);},
  pile(t,p,n,S,gy,sf){flash(t,p,n,S,gy,sf?.8:1.2);disc(t,p,n,1.3*S,.7);if(!sf){spark(t,plus(p,n,.1),n,44,.45,16,58,{s:.048*S,st:.034,l:.8});burst(t+.02,p,n,S,22,8,30);}chips(t,p,n,1.15*S,sf?18:13,sf);puff(t,p,n,1.2*S,10,[.66,.62,.57],.8);ring(t+.03,p,gy,.7*S,9,{a:.45});},
  saw(t,p,n,S,gy,sf){grind(t,p,n,S,gy,sf,.34,62);},drill(t,p,n,S,gy,sf){grind(t,p,n,S,gy,sf,.34,40);chips(t+.1,p,n,S,6,sf);},grind(t,p,n,S,gy,sf){grind(t,p,n,S,gy,sf,.34,34);},
  charge(t,p,n,S,gy,sf){flash(t,p,n,S,gy,sf?.6:1.25);disc(t,p,n,1.5*S,.7);if(!sf){burst(t,p,n,S,58,9,38,{l:.9});burst(t+.06,p,n,S,20,5,18,{l:1.1});}chips(t,p,n,1.3*S,sf?20:18,sf);puff(t,p,n,1.2*S,9,DUST,.75);ring(t+.02,p,gy,1.1*S,14,{a:.7});},
  stomp(t,p,n,S,gy,sf){if(!sf){flash(t,p,n,S,gy,.9);burst(t,p,n,S,36,7,26);}chips(t,p,n,1.2*S,12,sf);disc(t,p,n,1.4*S);ring(t+.02,p,gy,1.4*S,15,{a:.75});},
  skid(t,p,S,gy,v){rep(2,()=>add({tl:pf(),p:[p[0]+rr(-1,1)*S,gy+.15,p[2]+rr(-1,1)*S],v:[v[0]*.35,rr(.3,1.1),v[1]*.35],t,dr:2.5,g:-.1,s:.3*S,e:rr(1,1.8)*S,l:rr(1.2,2.4),c:X.SAND,a:.55,gy,rv:rr(-.6,.6),fi:.08}));}};})();

/* ---------- 音 ---------- 裏で作る元（sound.js の sndMake がまとめて計算する。使えるのは rng・sndRing・sndHiss だけ） */
Object.assign(SNDSRC,{
 // 厚い鉄板をたたく：低い胴の音＋不揃いな響き＋割れる音
 m_hit:[1.2,function(d,n){const R=rng(311);sndRing(d,n,0,47,1.5,.07);sndRing(d,n,0,83,1.1,.05);sndHiss(d,n,0,1.6,.006,R,.9);sndHiss(d,n,.004,1.1,.035,R,.28);for(const[f,a,c]of[[151,.75,.15],[238,.6,.13],[327,.5,.14],[463,.42,.1],[611,.34,.11],[874,.28,.08],[1190,.22,.07],[1733,.16,.05],[2480,.11,.035]]){sndRing(d,n,0,f,a,c);sndRing(d,n,.002,f*1.013,a*.6,c);}for(const[t,g]of[[.034,.4],[.071,.26],[.125,.15]]){sndHiss(d,n,t,g,.008,R,.6);sndRing(d,n,t,520+R()*700,g*.6,.03);}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.75);}],
 // 刃がすべる：高くざらついた音が下がりながら走り、余韻が残る
 m_slash:[1.1,function(d,n){const R=rng(77);let y=0,z=0,p=0;const m=Math.round(.24*24000);for(let i=0;i<m;i++){const u=i/m,w=R()*2-1;y+=(w-y)*.62;z+=(y-z)*.2;p+=6.28318*(3300-1700*u)/24000;d[i]+=(y-z)*(1.5+.8*Math.sin(p))*Math.pow(1-u,1.3)*Math.min(1,i/60);}sndHiss(d,n,0,1.1,.005,R,.95);sndRing(d,n,0,96,.75,.03);for(const[f,a,c]of[[1420,.3,.11],[2130,.34,.14],[3270,.3,.13],[4310,.22,.1],[5480,.15,.08],[7050,.1,.05]]){sndRing(d,n,.006,f,a,c);sndRing(d,n,.006,f*1.007,a*.7,c);}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.9);}],
 // 削る：刃が次々に当たる
 m_saw:[.62,function(d,n){const R=rng(905);for(let t=.004;t<.4;t+=.0095+R()*.003){const g=.5+R()*.5;sndHiss(d,n,t,g,.005,R,.8);for(const f of[940,1810,2960,4120])sndRing(d,n,t,f*(.93+R()*.14),g*.2*Math.pow(940/f,.4),.012);sndRing(d,n,t,128,g*.4,.012);}for(let i=0;i<n;i++){const s=i/24000;d[i]=Math.tanh(d[i]*.8)*Math.min(1,s/.02)*(s<.3?1:Math.max(0,1-(s-.3)/.3));}}],
 // ぶつかる：腹にひびく低い音＋つぶれる音が続き、破片が落ちる
 m_ram:[2,function(d,n){const R=rng(1207);sndRing(d,n,0,36,2,.16);sndRing(d,n,0,58,1.5,.11);sndHiss(d,n,0,1.8,.01,R,.8);sndHiss(d,n,.005,2.2,.11,R,.13);for(let q=0;q<11;q++){const t=q?.012+R()*R()*.42:0,g=(q?.2+R()*.5:1)*(1-t);sndHiss(d,n,t,g*.8,.014,R,.45);const b=120+R()*190;for(const k of[1,1.58,2.24,2.92,4.15,5.6])sndRing(d,n,t,b*k,g*.36/Math.sqrt(k),.05+R()*.08);}for(let q=0;q<9;q++){const t=.35+R()*.95,g=.1*(1.4-t);for(const f of[1700,2900,4300])sndRing(d,n,t,f*(.8+R()*.5),g*.5,.02);sndHiss(d,n,t,g,.004,R,.7);}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.7);}],
 // 杭を打つ：鋭い破裂＋打ちこむ低い音
 m_pile:[1,function(d,n){const R=rng(48);sndHiss(d,n,0,2.4,.004,R,1);sndHiss(d,n,.002,1.5,.03,R,.4);sndRing(d,n,0,62,1.7,.08);sndRing(d,n,0,121,1,.045);for(const[f,a,c]of[[402,.5,.09],[689,.42,.1],[1127,.36,.1],[1864,.26,.08],[2951,.2,.06],[4420,.12,.04]]){sndRing(d,n,.001,f,a,c);sndRing(d,n,.003,f*1.01,a*.5,c);}sndHiss(d,n,.055,.5,.012,R,.5);sndRing(d,n,.055,310,.4,.05);for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.8);}],
 // 殻を割る：にぶく短い
 m_shell:[.6,function(d,n){const R=rng(640);sndRing(d,n,0,68,1.4,.045);sndRing(d,n,0,131,.8,.03);sndHiss(d,n,0,1.2,.012,R,.35);for(let q=0;q<7;q++){const t=R()*.07,g=.8-t*6;sndHiss(d,n,t,g,.004,R,.7);sndRing(d,n,t,380+R()*900,g*.35,.012);}for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.8);}]});
const MFS={l:{},q:[]};
// a の音を場所 p から。同じ音は間をあけ、いちどに鳴らすのは5つまで
function mfSnd(a,p,v,r){try{const N=SND.N;if(!SND.on||!N||N.ac.state!=='running'||!SNDA||!SNDA[a])return false;const now=N.ac.currentTime,e=GF.on()?GF.eye():[VEH.x,VEH.y,VEH.z],D=Math.max(0,Math.hypot(p[0]-e[0],p[1]-e[1],p[2]-e[2])-18),g=v/(1+D/55)*(D>420?0:1);
  MFS.q=MFS.q.filter(t=>now-t<.22);if(g<.03||now-(MFS.l[a]==null?-9:MFS.l[a])<.06||MFS.q.length>=5)return false;MFS.l[a]=now;MFS.q.push(now);
  const s=N.ac.createBufferSource(),G=N.ac.createGain();s.buffer=N.B[a]||(N.B[a]=sndBuf(N.ac,SNDA[a]));s.playbackRate.value=r*(.93+Math.random()*.14);G.gain.value=g;let o=s;const lp=11000*Math.exp(-D/110);if(lp<9000){const f=N.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(300,lp);s.connect(f);o=f;}o.connect(G);G.connect(N.eng);s.start();return g;}catch(e){return false;}}
function mfSound(k,p,d,sf){const K=MFK[k],z=clamp(Math.pow(d/40,.3),.6,1.6),r=K.r/Math.pow(z,.35);if(sf&&!/charge|stomp|pile/.test(k)){mfSnd('m_shell',p,.95*z,1/Math.pow(z,.4));if(/slash|rip|saw/.test(k))mfSnd(K.a,p,K.g*z*.4,r);return;}
  const g=mfSnd(K.a,p,K.g*z,r);if(!g)return;/* 録音の音を重ねて、作り物らしさを消す */if(/blunt|pinch|charge|pile/.test(k))sndFx('hatch',SND.N.eng,.6*g,k==='charge'?.6:.8,0,g<.4?2500:0);if(/charge|stomp|pile/.test(k))sndFx('cannon',SND.N.eng,.45*g,.62,0,700);}

/* ---------- 押される ---------- */
const MFP=new Map(),mfSelf=V=>V.x==null;/* 自分の車両（cbMe）は場所を VEH が持つ */
const mfFix=V=>!!(V.K&&(V.K.gi||V.K.mk||V.K.deep)||V.dead||V.gone||V.pa||V.hd||V.ps&&V.ps.la>.3||V.dg>.3||V===(typeof GWVH==='undefined'?0:GWVH));
// 走れなくなった車両は、揺れるだけですべらない（届かない所まで離れて、どちらも手が出せなくなるのを防ぐ）
const mfStop=V=>{if(V.an)return false;const D=mfSelf(V)?CFG.dmg:V.dmg;return!!D&&cbSpeedMul(V,D)<=0;};
// V を、地図の向き (x,z) へ速さ v で押す。TS＝V の場所と向き
function mfPush(V,TS,x,z,v,all){const l=Math.hypot(x,z);if(l<1e-3||v<.2)return;x/=l;z/=l;const me=mfSelf(V);if(me){v=Math.min(v,4.5);if(VEH.tip||typeof FA!=='undefined'&&FA.on||typeof MKG!=='undefined'&&MKG.hold)return;}
  // 車体の傾き：押された向きへ、上が持っていかれる
  if(!V.an&&!V.cr){const q=rmDir(TS,[x,z]),R=me?RC:V.rc=V.rc||rcNew(),a=Math.min(1.5,.35+v*.13)*(me?.6:1);R.vp=clamp(R.vp-q[0]*a,-1.7,1.7);R.vr=clamp(R.vr+q[2]*a,-1.7,1.7);}
  if(mfFix(V)||!all&&mfStop(V))return;const M=MFP.get(V)||{x:0,z:0,h:0,u:0,t:0};M.x+=x*v;M.z+=z*v;const s=Math.hypot(M.x,M.z),mx=me?5:13;if(s>mx){M.x*=mx/s;M.z*=mx/s;}if(!me&&v>3.2&&M.h<=0)M.u=Math.min(3.4,v*.42);/* 強い一撃では、一瞬浮く */MFP.set(V,M);}
function mfTick(dt){if(!MFP.size||!(dt>0))return;for(const[V,M]of MFP){if(mfFix(V)&&!V.dead||mfSelf(V)&&(V!==CB.me||!DRIVE.on||VEH.tip)){MFP.delete(V);continue;}
  const me=mfSelf(V),O=me?VEH:V,b=bhBox(O,me?'v':V.an?'c':'a',O.x,O.z,O.h,V.hl,V.hw,0,1,1);
  if(!bhMove(b,M.x*dt,M.z*dt)){M.x=M.z=0;}else if(!me&&TC.on){if(AR.on)arKeep(V,V.hl+2);else if(TC.loc){const L0=TC.loc;V.x=clamp(V.x,L0.x0+6,L0.x0+TC.LEN-6);V.z=clamp(V.z,L0.z0+6,L0.z0+TC.WID-6);}}
  const s=Math.hypot(M.x,M.z),k=Math.exp(-dt*3.4);M.x*=k;M.z*=k;if(M.u||M.h>0){M.u-=16*dt;M.h=Math.max(0,M.h+M.u*dt);if(M.h<=0)M.u=0;else{const g=groundH(V.x,V.z);if(V.y<g+M.h)V.y=g+M.h;}}
  // すべる間、足元から砂が上がる
  if((M.t-=dt)<=0&&s>2.2&&M.h<.15){M.t=.05;const p=[O.x,O.y,O.z];GF.at(p,0,(t,q,gy,S)=>MFX.skid(t,q,clamp(V.hw*.6,.5,2.2)*Math.sqrt(S),gy,[M.x,M.z]));}
  if(s<.25&&M.h<=0)MFP.delete(V);}}
{const _c=cbStep;cbStep=function(dt){const r=_c.apply(this,arguments);if(DRIVE.on&&!AR.on)mfTick(Math.min(dt,.05));return r;};}
{const _a=arTick;arTick=function(dt){const r=_a.apply(this,arguments);mfTick(dt);return r;};}
{const _w=arWipe;arWipe=function(){MFP.clear();return _w.apply(this,arguments);};}
{const _s=startDrive;startDrive=function(){MFP.clear();return _s.apply(this,arguments);};}

/* ---------- 当たったとき ---------- F 攻撃した側・T 受けた側・h 当たった所（pl・ax・dl・p・TS） */
const MFD={};
function mfBlow(F,T,h,nm,d,ric){if(!T||!h||!h.p)return;const now=performance.now();/* 1回の攻撃が2か所に分かれて届くときは、見せるのは1回 */if(MFD.F===F&&MFD.T===T&&MFD.nm===nm&&now-MFD.t<25)return;Object.assign(MFD,{F,T,nm,t:now});
  const k=mfKind(nm,T),K=MFK[k],sf=!!T.an,S0=K.s*1.25*clamp(Math.pow(d/34,.33),.6,1.6)*(ric?.8:1);
  GF.mel(h,T,(t,p,n,gy,V)=>MFX[k](t,p,n,S0*V,gy,sf));mfSound(k,h.p,d,sf);
  if(K.v&&h.TS){let x=-0,z=0;const o=F&&F.x!=null?F:F&&F!==T?VEH:null;/* 攻撃した側から離れる向き。重なっているときは、当たった面の向き */if(o){x=h.TS.x-o.x;z=h.TS.z-o.z;}if(Math.hypot(x,z)<.5){const c=cbToW(h.TS,h.dl||[1,0,0]);x=c[0]-h.TS.x;z=c[2]-h.TS.z;}
    const wt=V=>{const w=V?rmWt(V):30;return isFinite(w)&&w>0?w:30;},m1=wt(F),m2=wt(T);const v=Math.min(12,K.v*Math.sqrt(clamp(d,4,160)/40)*clamp(2*m1/(m1+m2),.15,1.7)*(ric?.6:1));mfPush(T,h.TS,x,z,v,k==='charge'/* 突撃は、その一撃で足回りが壊れても飛ばす */);
    /* 攻撃した側は、押した分だけ踏み込む（間合いが開いて手数が減り、近接が弱くなるのを防ぐ）。自分の車両は運転に任せる */const P=MFP.get(T);if(P&&F&&F!==T&&!mfSelf(F)&&!/charge|grind|stomp/.test(k)&&!mfFix(F)&&!mfStop(F)){const l=Math.hypot(x,z)||1,w=Math.min(v,mfSelf(T)?4.5:12)*.9,A=MFP.get(F)||{x:0,z:0,h:0,u:0,t:0};A.x+=x/l*w;A.z+=z/l*w;const q=Math.hypot(A.x,A.z);if(q>9){A.x*=9/q;A.z*=9/q;}MFP.set(F,A);}}}
{const _h=GF.hit;GF.hit=(s,h,ric)=>{if(!s.W||s.W.k!=='claw')return _h(s,h,ric);try{mfBlow(s.from,s.to,h,s.w&&s.w.name||'',s.W.d,ric);}catch(e){if(!MFD.er){MFD.er=1;console.warn('近接の見せ方',e);}}return GF.on();};}
// 野生の生物の攻撃（傷みは wldDmg が決める）
{const _w=wldDmg;wldDmg=function(O,me,z,d,p,nm){const r=_w.apply(this,arguments);if(MFN[nm])try{const S=cbMeS(),l=Math.hypot(O.x-S.x,O.z-S.z)||1,h=rmHit(S,me,[O.x,O.y+Math.min(O.H*.7,me.H*.75),O.z],[(O.x-S.x)/l,(O.z-S.z)/l]);if(z==='T'){h.ax=1;h.dl=[0,-1,0];h.pl[1]=me.H;h.pl[0]*=.4;h.pl[2]*=.4;h.p=cbToW(S,h.pl);}mfBlow(O,me,h,nm,d);}catch(e){if(!MFD.er){MFD.er=1;console.warn('近接の見せ方',e);}}return r;};}
// 人の刃物
{const _o=oaFx;oaFx=function(p,G,t){const r=_o.apply(this,arguments);if(!(t>1))try{const c=Math.cos(p.h),n=Math.sin(p.h),q=[G.x-c*G.hl*.7,G.y+Math.min(G.H*.55,1.6),G.z-n*G.hl*.7];GF.at(q,1,(T,w,gy,V)=>MFX.slash(T,w,[-c,0,-n],.45*V,gy,true));mfSnd('m_slash',q,.4,1.35);mfSnd('m_shell',q,.4,1.4);}catch(e){}return r;};}
