'use strict';
/* ==== 人が降りて行う作業（作者の仕様 2026-12-26） ====
   採掘・獲物の回収・水くみは、人が車両の外へ降りて行う。どれも同じ決まり：
   ・外に出た人が持ち場に着いている間だけ進む（量の計算は前からの oreTick・水・回収のまま。ここは「進めてよいか」だけを決める）
   ・車内にだれか残っていれば、作業の間も車両を動かせる。だれもいなければ動かない
   ・車両が作業を始めた所から PX.suitX.range m より離れたら、外の人は車両へ戻る
   外の人の一覧と歩き方は js/suit-gear.js の SUJ。スーツを着ていない人は p.s が null */
const OWN={p:1,s:2,g:0,h:0,c:0},owFit=c=>c.health>=PX.suitX.back;
// 車両から見た場所 [前, 右] ⇔ 地図の場所
const owRel=(x,z)=>{const c=Math.cos(VEH.h),n=Math.sin(VEH.h),dx=x-VEH.x,dz=z-VEH.z;return[c*dx+n*dz,-n*dx+c*dz];},owAbs=r=>{const c=Math.cos(VEH.h),n=Math.sin(VEH.h);return[VEH.x+c*r[0]-n*r[1],VEH.z+n*r[0]+c*r[1]];};
const owIn=()=>crew.filter(c=>!suOut(c)).length;
/* だれが降りるか：仕事に合う人から。運転手は最後まで車内に残す。1人旅のときだけ、その1人が降りる */
const OWJ={mine:['miner'],water:['farm','cook'],haul:['cook','gunner']};
function owPick(k,max){const J=OWJ[k],C=crew.map(c=>({c,s:suOf(c)})).filter(p=>owFit(p.c)&&(!p.s||suE(p.s)>=.5)),v=p=>(J.includes(p.c.job)?4:0)+skillLv(p.c,J[0])*.3+(p.s?1+suP(p.s).p*.3:0)-(p.c.job==='driver'?9:0);
  return C.sort((a,b)=>v(b)-v(a)).slice(0,Math.min(max||4,Math.max(1,crew.length-1)));}
// 手掘りの速さ：外の人（まだなら、降りる予定の人）の分を足す。珍しい鉱石は、力4以上のスーツの人だけ
oreHand=(k,s)=>{if(RES[s.res].rad||!PX.mine.hand[k])return 0;const hard=s.tier>PX.mineX.hard;return(SUJ&&SUJ.k==='mine'?SUJ.P.filter(p=>!p.op&&!p.out&&!p.fi):owPick('mine')).reduce((a,p)=>{const q=p.s?suP(p.s).p:0;return a+(hard&&q<4?0:PX.mine.hand[k]*(1+PX.suitX.dig*q));},0);};
/* ---- 始める ---- */
// 動かす機械のわき。車体のふちの外、機械にいちばん近い側
function owPost(m,k){const t=m==='drill'?'drill':m==='arms'?omkArm(k)[0]:null,o=items.find(o=>t?o.t===t:PX.mine[o.t]||/crane|davit|derrick|luffer/.test(o.t));let a=0,b=1;if(o){const d=ITEMS[o.t],r=o.r%2;[a,b]=g2w(o.i+(r?d.d:d.w)/2,o.j+(r?d.w:d.d)/2);}
  let g=b<0?-1:1;const u=clamp(a,-L/2+.6,L/2-.6);for(const e of[g,-g]){const r=[u,e*(W/2+1.3)];if(!suIn(...owAbs(r)))return r;}return[u,g*(W/2+1.3)];}
function owMine(s,m){const k=s.kind==='ruin'||s.kind==='wreck'?-1:oreKind(s),mac=m!=='arms'||omkArm(k)[1]>=oreHand(k,s),P=owPick('mine',mac?1:4);if(!P.length){owDep(0);DEP.want=null;toast('外へ出られる人がいないので、掘れません');return;}if(mac){P[0].op=1;P[0].at=owPost(m,k);}suGo({k:'mine',s,m,P,T:owRock(s)});}
// 手掘りの立ち位置：見た目の岩は当たりの丸より少し出ているので、半歩手前
// 採掘場（js/mine.js）の岩山は、見た目が当たりの丸より外にある。来る側に近い切り羽の前に立つ。露天掘りは、底の壁ぎわ。採掘場でなければ null
function owFront(s,x,z,i){if(s.kind!=='vein')return null;const L=siteLay(s),p=L.p,h=((i||0)%2?-1:1)*Math.ceil((i||0)/2);if(!p)return null;
  if(p.pit){for(let k=0;k<8;k++){const a=2.3+(h+k)*.35,g=stWarp(p,a)*p.a-1.3,X=s.x+Math.cos(p.an+a)*g,Z=s.z+Math.sin(p.an+a)*g;if(!suIn(X,Z))return[X,Z,p.an+a];}return null;}
  if(!L.o)return null;const w=cbWrap(Math.atan2(z-L.o[1],x-L.o[0])-p.an),a0=clamp(w,-1,1);for(let k=0;k<9;k++){const a=a0+h*.07+(k%2?-1:1)*Math.ceil(k/2)*.12,r=Math.abs(a)<1.15?L.q*1.02+1.1:L.q*1.22+1,X=L.o[0]+Math.cos(p.an+a)*r,Z=L.o[1]+Math.sin(p.an+a)*r;if(!suIn(X,Z))return[X,Z,p.an+a+Math.PI];}return null;}
const owRock=s=>{const F=owFront(s,VEH.x,VEH.z,0);if(F&&Math.hypot(F[0]-VEH.x,F[1]-VEH.z)<45)return F;const T=suSpot(s.x,s.z,14),d=Math.hypot(T[0]-s.x,T[1]-s.z)||1;return[T[0]+(T[0]-s.x)/d*.55,T[1]+(T[1]-s.z)/d*.55];};
function owWater(){const s=SITE.cur&&SITE.cur.res==='water'?SITE.cur:null,P=owPick('water',1);if(!P.length){HAUL.go=0;toast('外へ出られる人がいないので、くめません');return;}const q=owSrc(s);suGo({k:'water',s,P,T:q.T,src:q.src});}
// 水の口と、人が立つ岸：車両からまっすぐ近づき、水の手前で止まる
function owSrc(s){let S=HAUL.at||[VEH.x,VEH.z];if(s){const L=siteLay(s);if(L.pump)S=[L.pump.x,L.pump.z];else{let b=1e9;for(const p of sitePools(s)){const d=Math.hypot(p[0]-VEH.x,p[1]-VEH.z)-p[2];if(d<b){b=d;S=p;}}}}
  let[x,z]=suSpot(S[0],S[1],0);const wet=(X,Z)=>chkWater(X,Z)||kelWater(X,Z)||s&&!siteLay(s).pump&&sitePools(s).some(p=>Math.hypot(p[0]-X,p[1]-Z)<p[2]*1.05);let src=[S[0],S[1]];for(let i=0;i<120;i++){const dx=S[0]-x,dz=S[1]-z,d=Math.hypot(dx,dz);if(d<1.6)break;const X=x+dx/d*.6,Z=z+dz/d*.6;if(wet(X+dx/d*.5,Z+dz/d*.5)){src=[X+dx/d*1.3,Z+dz/d*1.3];break;}if(suIn(X,Z)){src=[X+dx/d,Z+dz/d];break;}x=X;z=Z;}return{T:[x,z],src};}
function owHaul(O){if(SUJ){toast('外の人が戻ってから、回収できます');return;}const P=owPick('haul');if(!P.length){toast('外へ出られる人がいないので、回収できません');return;}suGo({k:'haul',O,P});}
/* ---- 続ける・やめる ---- */
function owDep(on,m){for(const g of['drill','outrig'])DEP.g[g].on=false;DEP.arms=DEP.dig=false;if(on){if(m==='drill'){DEP.g.drill.on=true;if(STATS.cargo.outr)DEP.g.outrig.on=true;}else if(m==='arms')DEP.arms=true;else DEP.dig=true;}funcRender();}
const owOn=()=>DEP.g.drill.on||DEP.arms||DEP.dig;
function owStop(){const J=SUJ;if(J.k==='mine'){if(owOn())owDep(0);ltEnd();saveSites();saveInv();}else if(J.k==='water'){HAUL.go=0;saveInv();}else if(J.O)HU.go=0;}
function owBack(t){if(!SUJ||SUJ.st==='back')return;owStop();SUJ.st='back';if(t)toast(t);}
// 範囲の外へ動いたか。戻る途中で車両が遠くへ行ったら、追いつけたことにして乗せる。乗せたら true
function owMoved(){const J=SUJ,d=Math.hypot(VEH.x-J.v[0],VEH.z-J.v[1]);if(d>PX.suitX.range*2.5){suEnd();return true;}if(d>PX.suitX.range)owBack('作業の場所から離れたので、外の人は車両へ戻ります');return false;}
let owRaw=()=>[0,0];
function owKeep(dt){const J=SUJ;if(J.st==='back'||J.k!=='mine'&&J.k!=='water')return;const q=owRaw();
  if(Math.abs(VEH.v||0)>.5||DEP.busy||owIn()&&(q[0]||q[1])){J.mv=1;J.mt=0;for(const p of J.P)p.at='';return;}
  if(J.mv){if((J.mt+=dt)<.8)return;J.mv=0;if(J.k==='water'){if(!wHere()){owBack('水から離れたので、戻ります');return;}const r=owSrc(J.s);J.T=r.T;J.src=r.src;J.v=[VEH.x,VEH.z];}else if(owSame()){owDep(1,J.m);J.T=owRock(J.s);J.v=[VEH.x,VEH.z];}else{owBack('鉱脈から離れたので、戻ります');return;}}
  if(J.k==='water'){if(!HAUL.go)owBack();return;}
  const st=siteSt(J.s),lf=J.m!=='dig'&&capLeft(J.s.res)<.001;if(J.m==='dig'&&ltDone(J.s)){owBack('');return;}if(st.rem<.05||lf)owBack(lf?'積む場所がいっぱいなので、戻ります':'');else if(!owOn())owBack();}
const owSame=()=>{const a=SITE.cur,b=SUJ&&SUJ.s;return!!a&&!!b&&(a===b||a.rid!=null&&a.rid===b.rid);};
/* 1コマ：掘る・くむ量は、人が持ち場に着いている間だけ進める（着くまでは時間0で呼ぶ） */
function owTick(f,h,dt){let J=SUJ;const s=SITE.cur;
  if(!J&&DRIVE.on&&!CITYUI.open&&Math.abs(VEH.v||0)<=.5&&h>0){if(HAUL.go&&wHere()&&wRoom()>.0005)owWater();else if(s&&siteSt(s).rem>=.05){const w=s.kind==='ruin'||s.kind==='wreck',S=STATS.cargo,m=w?DEP.dig||DEP.g.drill.on&&S.drills?ltWant(s)?'dig':'pick':'':DEP.g.drill.on&&S.drills?'drill':DEP.arms&&oreKind(s)>=0&&Math.max(omkArm(oreKind(s))[1],oreHand(oreKind(s),s))>0&&capLeft(s.res)>=.001?'arms':'';if(m==='pick'){owDep(0);ltOpen({s});}/* 遺跡と車両の残骸は、先に取る物と量を選ぶ（js/loot-ui.js） */else if(m)owMine(s,m);}J=SUJ;}
  if(J&&J.k!=='mine'&&owOn())owDep(0);
  const ok=J&&J.st==='do'&&J.on&&(J.k==='water'||J.k==='mine'&&owSame()),r=f(ok?h:0,dt);
  if(!ok&&(owOn()||HAUL.go)&&J){SITE.rate=0;if(s)SITE.msg='人が持ち場へ向かっています';}return r;}
// 操作する人は、機械の方（車両の側）を向く
const owFace=p=>{const c=owAbs([p.at0[0],0]);return Math.atan2(c[1]-p.z,c[0]-p.x);};
/* ---- 運転 ---- 車内にだれもいなければ動かない */
{const _d=driveInput;owRaw=()=>_d();let t0=0;driveInput=function(){const r=_d.apply(this,arguments);if(!SUJ||owIn()||!(r[0]||r[1]))return r;const t=performance.now();if(t-t0>4000){t0=t;toast('車内にだれもいないので、動かせません。印を押すと、外の人が戻ります');}return[0,0];};
 const _l=lwInput;lwInput=function(){return SUJ&&!owIn()?0:_l.apply(this,arguments);};
 const _j=jobE;jobE=function(k){if(!SUJ||k!=='driver')return _j.apply(this,arguments);let e=0;for(const c of crew)if(c.job===k&&!suOut(c))e+=crewEff(c,k);return Math.min(2.5,e);};}
/* ---- 外の人の姿（スーツを着ていない人）と、手に持つ物・ホース ---- */
{const _p=hmPose;hmPose=function(b,p){if(p.kind!=='dig')return _p.apply(this,arguments);const r={},s=Math.sin(p.ph||0),u=.5+.5*s;/* u＝1で振り上げ、0で打ち下ろし */
  hmLimb(r,'L',{sh:0,cu:62,ua:[.05,-1+.75*u,.55+.35*u],fa:[-.42,-.35+.95*u,1],th:[.10,-1,.34],sn:[.02,-1,-.10],fo:0});hmLimb(r,'R',{sh:0,cu:62,ua:[.10,-1+1.0*u,.70+.30*u],fa:[-.34,-.15+1.15*u,1],th:[.12,-1,-.10],sn:[.02,-1,-.42],fo:12});
  r.spine05=[12-9*u,0,0];r.spine03=[10-10*u,0,0];r.neck01=[-4,0,0];r.head=[4,0,0];return r;};}
const OWM={};
function owMesh(k){if(OWM[k])return OWM[k];const wd=hx('#7a5a38'),ir=hx('#6b6e70'),dk=hx('#2e2c2a'),ye=hx('#c8963a'),T=(P,c)=>huTube(P,8,2,()=>c);let F=[];
  if(k==='pick')F=[T([[0,-.28,0,.017,.017],[0,.25,0,.015,.015],[0,.62,0,.02,.02]],wd),T([[-.28,.53,0,.004,.006],[-.15,.595,0,.018,.016],[0,.62,0,.032,.022],[.15,.595,0,.018,.016],[.28,.53,0,.004,.006]],ir)];
  else F=[T([[0,-.045,-.15,.002,.002],[0,-.045,-.145,.06,.09],[0,-.045,.145,.06,.09],[0,-.045,.15,.002,.002]],ye),T([[-.02,.0,-.07,.012,.012],[-.01,.075,-.07,.012,.012],[-.01,.095,-.07,.02,.02],[-.01,.1,-.07,.002,.002]],dk),T([[-.02,.0,.07,.012,.012],[-.01,.075,.07,.012,.012],[-.01,.095,.07,.02,.02],[-.01,.1,.07,.002,.002]],dk)];
  return OWM[k]=fillMesh(mkMesh(),F,{});}
// 手の場所（人の向きは +x）
const owHand=(o,e)=>{const b=HM.b,k='finger3-1.'+e,v=b.J(o.P,k),i=b.bi[k]*12,B=o.B,q=n=>B[i+n]*v[0]+B[i+n+1]*v[1]+B[i+n+2]*v[2]+B[i+n+3];return[q(8),q(4),-q(0)];};
function owDraw(WM,J=SUJ){if(!J)return;const L=[],X=[];if(J.P.some(p=>!p.s)&&HM.st!==2){hmLoad();return;}
  for(const p of J.P){const y=p.up||groundH(p.x,p.z);if(p.s){continue;}const vc=p.v||p.c/* 基地の人は、見た目だけの写し */,o=hmGet(vc,crew.length>8?1:0);if(!o)continue;hmPlace(o,vc,{kind:p.kd,ph:p.ph,ab:o.ab,br:Math.sin(ANIMT*1.5+p.i)});const M=suX(M4.tr(p.x,y,p.z),M4.ry(-p.h));L.push([o,M]);if(HU.sh)drawMesh(HU.sh,suX(WM,M4.tr(p.x,y+.05,p.z),huSc(.5,1,.5)),{alpha:.26,noLines:1});
    if(J.st==='do'&&p.kd==='dig'){const a=owHand(o,'L'),b=owHand(o,'R'),d=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),f=norm([d[1],-d[0],0]),z=[f[1]*d[2]-f[2]*d[1],f[2]*d[0]-f[0]*d[2],f[0]*d[1]-f[1]*d[0]];X.push(['pick',suX(M,new Float32Array([...f,0,...d,0,...z,0,...b,1]))]);}
    else if(p.op&&p.kd==='work'){const a=owHand(o,'L'),b=owHand(o,'R');X.push(['box',suX(M,M4.tr((a[0]+b[0])/2+.06,(a[1]+b[1])/2,0))]);}
    if(J.k==='water'&&J.st==='do'&&J.on)p.hand=suPt(M,owHand(o,'R'));}
  if(L.length){hmSkinAll(L);hmDrawGL(L,WM,{});}for(const[k,M]of X)drawMesh(owMesh(k),suX(WM,M),{});
  if(J.k==='water'&&J.st==='do'&&J.on)owHose(WM,J.P[0]);}
// ホース：車両のわき → 地面をはう → 手 → 水の口
function owHose(WM,p){const J=SUJ,H=OWM.hose||(OWM.hose={m:mkMesh(),k:''}),y=groundH(p.x,p.z),h=p.hand||[p.x,y+1,p.z],a=owAbs([p.r[0],Math.sign(p.r[1])*(W/2-.1)]),s=J.src,ya=groundH(...a)+1.1,ys=Math.min(groundH(...s),y)+.02,k=[...a,h[0],h[2],...s].map(v=>v.toFixed(1)).join();
  if(H.k!==k){H.k=k;const o=H.o=[p.x,y,p.z],R=.045,P=[[a[0],ya,a[1]]],g=(x,z)=>[x,groundH(x,z)+R+.06,z],dx=h[0]-a[0],dz=h[2]-a[1],d=Math.hypot(dx,dz)||1,n=Math.max(3,Math.min(14,Math.round(d/2)));for(let i=1;i<n;i++){const t=i/n,w=Math.sin(t*9)*Math.min(.7,d*.05)*Math.sin(t*Math.PI);P.push(g(a[0]+dx*t-dz/d*w,a[1]+dz*t+dx/d*w));}P.push([h[0],h[1],h[2]],[(h[0]+s[0])/2,(h[1]+ys)/2+.12,(h[2]+s[1])/2],[s[0],ys-.15,s[1]]);
    fillMesh(H.m,[huTube(P.map(q=>[q[0]-o[0],q[1]-o[1],q[2]-o[2],R,R]),8,3,()=>hx('#3a4a52'))],{});}
  drawMesh(H.m,suX(WM,M4.tr(...H.o)),{});}
