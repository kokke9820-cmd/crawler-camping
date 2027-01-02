'use strict';
/* ==== 狩り（作者の指示 2026-12-24「車の武器で生物を攻撃して、残骸から回収するシステムにします」） ====
   獲物（下の HUK）を足すと、荒野を走っているときに、ときどき群れが前の方に現れる。武器のある車両は「撃つ」で武器が自動でねらい、腕の武器は近づくと自動で打つ。
   倒した獲物のそばで止まり、残骸から肉を回収する。砲弾やミサイルで倒すと、肉が減る。野生の生物（逃げる・襲う・砂にもぐる）は js/wild.js が HUK に足す。
   撃つ・当たる・傷む仕組みは射撃の試験と同じ（vehicle.js の CB）。ねらう1頭を CB.opp に入れる。動き・形・群れだけをここで持つ。
   新しい獲物は HUK に1行と、HUS に形を足す。中の座標：x＝前、y＝上、z＝右 */
// 獲物の1行の書き方（野生の生物は js/wild.js が足す）：
//   名札:{n:'名前',meat:肉の食数,hp:場所ごとの耐久,mm:皮の厚さ,walk:歩く速さ,run:走る速さ(m/s),num:[群れの最少,最多],see:逃げ始める距離,hl:,hw:,H:,cl: 当たる箱,cyc:1周期で進む長さ,w:出やすさ,low:体の低い生き物なら1}
const HUK={};
const HU={L:[],k:'',next:60,day:-1,cnt:0,go:0,on:false,mesh:{}};
const HUR={day:3,gap:[45,100],far:[190,300],lost:650,keep:24,hours:.5}; // 1日に出る群れの数・次に出るまでの秒・出る遠さ・見失う遠さ・残骸が残る時間・回収にかかる時間
/* ---- 形 ---- */
const huN=(x,y,z)=>{const h=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s);},i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=v=>v*v*(3-2*v),u=f(x-i),v=f(y-j),w=f(z-k);let r=0;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r;};
// 太さの変わる管。pts＝[x,y,z,縦の半径,横の半径]。間はなめらかにつなぐ。col(点,長さの割合,まわりの上下-1〜1)＝色
function huTube(pts,seg,sub,col){const Q=[],c4=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),P=pts,n=P.length;
  for(let i=0;i<n-1;i++)for(let s=0;s<sub;s++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];Q.push(b.map((_,k)=>{const v=c4(a[k],b[k],c[k],d[k],s/sub);return k>2?Math.max(.002,v):v;}));}Q.push(P[n-1].slice());
  const R=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),rf=Math.abs(t[2])>.85?[1,0,0]:[0,0,1],k=t[0]*rf[0]+t[1]*rf[1]+t[2]*rf[2],s=norm([rf[0]-t[0]*k,rf[1]-t[1]*k,rf[2]-t[2]*k]),u=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],o=[];
    for(let j=0;j<seg;j++){const w=j/seg*Math.PI*2,cw=Math.cos(w),sw=Math.sin(w),p=[0,1,2].map(e=>q[e]+s[e]*cw*q[4]+u[e]*sw*q[3]),m=norm([0,1,2].map(e=>s[e]*cw/Math.max(.01,q[4])+u[e]*sw/Math.max(.01,q[3])));o.push({p,m,c:col(p,i/(Q.length-1),m[1])});}return o;}),F=[];
  for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const e=(j+1)%seg,V=[R[i][j],R[i+1][j],R[i+1][e],R[i][e]],fc=[0,1,2].map(k=>V.reduce((a,v)=>a+v.p[k]/4,0));F.push({v:V.map(v=>v.p),pn:V.map(v=>v.m),pc:V.map(v=>v.c),n:V[0].m,c:V[0].c,s:1,fc});}
  return partOf(F);}
const huMix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1)),huBall=(x,y,z,r,c)=>huTube([[x-r,y,z,.002,.002],[x-r*.7,y,z,r*.7,r*.7],[x,y,z,r,r],[x+r*.7,y,z,r*.7,r*.7],[x+r,y,z,.002,.002]],8,1,()=>c);
/* 1種類の形を {B 胴, H 首と頭, at 首のつけ根, graze 草を食べるときの首の角度, T しっぽ, ta そのつけ根, legs 脚の一覧} で返す。
   脚は {at つけ根, U 太もも, D すね, kn ひざの位置, ph 歩きのずれ0〜1, b 後ろ脚なら1, sp 横に張り出す脚なら1} */
const HUS={}; // 名札:()=>形
function huMesh(k){let G=HU.mesh[k];if(G)return G;const S=HUS[k](),f=p=>fillMesh(mkMesh(),p,{});G=HU.mesh[k]={B:f(S.B),H:f(S.H),T:S.T?f(S.T):null,at:S.at,ta:S.ta,graze:S.graze,legs:S.legs.map(l=>({U:f(l.U),D:f(l.D),at:l.at,kn:l.kn,ph:l.ph,sp:l.sp,b:l.b}))};
  if(!HU.sh){const F=[],c=[14,11,9];for(let i=0;i<16;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;F.push(polyFace([[0,0,0],[Math.cos(a),0,Math.sin(a)],[Math.cos(b),0,Math.sin(b)]],c,[0,-1,0]));}HU.sh=f([partOf(F)]);}return G;}
/* ---- 描く ---- */
function huOne(O,WM){const G=huMesh(O.an),K=O.K,dead=O.dead,p=O.ph*Math.PI*2,A=O.amp,run=clamp(O.v/K.run,0,1),low=!!K.low;
  const OM=M4.mul(WM,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-O.h),M4.mul(M4.rz(O.pt||0),M4.rx(O.rl||0))))),f=O.fall||0;
  drawMesh(HU.sh,M4.mul(OM,M4.mul(M4.tr(0,.05,0),huSc(K.hl*.8,1,K.hw*1.2+f*.6))),{alpha:.24,noLines:1});
  const bob=low?0:Math.abs(Math.sin(p))*.1*A*run,VM=M4.mul(OM,M4.mul(M4.tr(0,bob+(low?-.1*f:K.hw*.62*f),0),M4.rx((low?.12:1.42)*f*O.side)));drawMesh(G.B,VM);
  drawMesh(G.H,M4.mul(VM,M4.mul(M4.tr(...G.at),M4.rz((G.graze*O.gz)*(1-f)+Math.sin(p*2)*.05*A+(low?0:-.5*f)))));
  if(G.T)drawMesh(G.T,M4.mul(VM,M4.mul(M4.tr(...G.ta),M4.ry(Math.sin(p)*.35*A))));
  for(const l of G.legs){const q=p+l.ph*Math.PI*2,sw=Math.sin(q)*(.3+.42*run)*A,kn=Math.max(0,Math.cos(q))*(.45+.7*run)*A;let U,D;
    if(l.sp){U=M4.mul(M4.tr(...l.at),M4.ry(-Math.sign(l.at[2])*sw*-1));D=M4.mul(U,M4.mul(M4.tr(...l.kn),M4.rz(kn*.4)));}
    else{U=M4.mul(M4.tr(...l.at),M4.rz(sw+f*(l.b?.35:-.35)));D=M4.mul(U,M4.mul(M4.tr(...l.kn),M4.rz(-kn-f*.4)));}
    drawMesh(l.U,M4.mul(VM,U));drawMesh(l.D,M4.mul(VM,D));}}
const huSc=(x,y,z)=>{const m=M4.id();m[0]=x;m[5]=y;m[10]=z;return m;};
function huDraw(sky){if(!HU.L.length)return;const WM=worldMatrix();setMainCommon(sky);useMain(sky.light,true);const g0=GHOSTA;GHOSTA=1;for(const O of HU.L)if(Math.hypot(O.x-VEH.x,O.z-VEH.z)<(O.K.far||520))huOne(O,WM);GHOSTA=g0;}
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(main&&DRIVE.on&&!CBREC&&HU.L.length)huDraw(sky);};}
/* ---- 群れを出す・片付ける ---- */
const huWild=()=>DRIVE.on&&(!!HU.tc&&TC.on&&CB.on||!TC.on&&!CB.on)&&!CITYUI.open&&!(typeof TOUR!=='undefined'&&TOUR.on);
let huOk=(x,z)=>{if(chkWater(x,z)||rvSD(x,z)<4||MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+260))return false;const h=groundH(x,z);return Math.max(Math.abs(groundH(x+6,z)-h),Math.abs(groundH(x-6,z)-h),Math.abs(groundH(x,z+6)-h),Math.abs(groundH(x,z-6)-h))<3;};
const huZ=(hp,K)=>({hp,ar:K.mm>=10&&!K.mk?hp*DMX.ar:0});
function huMake(k,x,z){const K=HUK[k],Z={};for(const q of ZK)Z[q]=huZ(K.hp*(q==='F'?1:q[0]==='G'?DMX.leg:DMX.side)/* 顔は1か所、ほかは3か所で倒れるので、1か所の耐久は小さくする */,K),Object.assign(Z[q],{mm:K.mm,base:K.mm,cov:.5,slope:0});
  return{an:k,K,name:K.n,x,z,y:groundH(x,z),h:Math.random()*6.28,v:0,pt:0,rl:0,L:K.hl*2,W:K.hw*2,hl:K.hl,hw:K.hw,H:K.H,FY:K.cl,cl:K.cl*.5,front:1,zones:Z,comps:[],weaps:[],seats:0,spd:0,maxR:0,wst:{},dmg:{z:{},c:{}},
    ph:Math.random(),amp:0,gz:1,t:Math.random()*4,md:'eat',th:0,wind:1,side:Math.random()<.5?1:-1,fall:0,last:0,boom:0,all:0};}
function huSpawn(k,dist){const [fx,fz]=fwdW();for(let q=0;q<14;q++){const a=(Math.random()-.5)*1.5,d=dist||HUR.far[0]+Math.random()*(HUR.far[1]-HUR.far[0]),c=Math.cos(a),s=Math.sin(a),x=VEH.x+(fx*c-fz*s)*d,z=VEH.z+(fz*c+fx*s)*d;if(!huOk(x,z))continue;
    const K=HUK[k],n=K.num[0]+((Math.random()*(K.num[1]-K.num[0]+1))|0);HU.L=[];for(let i=0;i<n;i++){const u=x+cbRnd(-9,9)*(i?1:0),w=z+cbRnd(-9,9)*(i?1:0);if(!i||huOk(u,w))HU.L.push(huMake(k,u,w));}
    HU.k=k;huPick();toast(`前の方に、${K.n}${HU.L.length>1?'の群れ':''}がいます（約${Math.round(d/10)*10}m）`);return true;}return false;}
// 地形に隠れた相手は後回しにする
function huHid(O,d){const V=d<900&&HU.L.length>1&&cbMe();return V&&!waLos(V,[VEH.x,VEH.y+(V.H||3)*.8,VEH.z],O,{x:O.x,y:O.y,z:O.z},V.hl).vis?600:0;}
function huPick(){let b=null,bd=1e9;for(const O of HU.L){if(O.dead||O.dg>.5)continue;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(O.K.gi&&d>600)continue;const q=d+huHid(O,d);if(q<bd){bd=q;b=O;}}if(CB.opp!==b&&(!CB.opp||CB.opp.an)){CB.opp=b;CB.shots=[];if(!b&&CB.fire)cbFire(false);}return b;}
function huClear(){HU.L=[];HU.tc=null;HU.go=0;if(CB.opp&&CB.opp.an){CB.opp=null;CB.shots=[];CB.fx=[];CB.txt=[];if(CB.fire)cbFire(false);}}
/* ---- 1コマの動き（逃げる・草を食べる・倒れる） ---- */
function huStep(O,dt){const K=O.K,dx=O.x-VEH.x,dz=O.z-VEH.z,d=Math.hypot(dx,dz)||1;O.t-=dt;let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;const hurt=s>O.last+.01;O.last=s;
  if(O.dead){O.fall+=(1-O.fall)*Math.min(1,dt*4);O.v*=Math.max(0,1-dt*4);O.amp*=Math.max(0,1-dt*5);O.left-=dt*GAMESPEED()/60;}
  else{if(hurt)for(const q of HU.L)if(!q.dead&&Math.hypot(q.x-O.x,q.z-O.z)<60){q.md='run';q.t=9;}
    if(d<K.see&&O.md!=='run'&&Math.abs(VEH.v||0)>.5){O.md='run';O.t=7;}
    if(O.md==='run'){if(O.t<=0){if(d>K.see*1.7){O.md='eat';O.t=3;}else O.t=2;}O.wind=Math.max(.55,O.wind-dt*.03);O.th=Math.atan2(dz,dx)+Math.sin(ANIMT*.7+O.side*2)*.55;}
    else{O.wind=Math.min(1,O.wind+dt*.05);if(O.t<=0){O.md=O.md==='eat'?'walk':'eat';O.t=3+Math.random()*5;O.th=O.h+cbRnd(-1.2,1.2);}}
    let tv=O.md==='run'?K.run*O.wind:O.md==='walk'?K.walk:0;if(cbSpeedMul(O,O.dmg)<=0)tv=0;
    // 急な坂・水・街をよける
    if(tv>0){for(const a of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const h=O.th+a*O.side,x=O.x+Math.cos(h)*14,z=O.z+Math.sin(h)*14;if(huOk(x,z)&&Math.abs(groundH(x,z)-O.y)<9){O.th=h;break;}if(a===-2.2)tv*=.4;}}
    O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-3*dt,3*dt));O.v+=clamp(tv-O.v,-14*dt,10*dt);O.amp+=((O.v>.2?1:0)-O.amp)*Math.min(1,dt*6);O.gz+=((O.md==='eat'?1:0)-O.gz)*Math.min(1,dt*2.5);}
  O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;O.ph=(O.ph+O.v*dt/K.cyc/(1+O.v/K.run))%1;
  if(!O.dead){const nd=Math.hypot(O.x-VEH.x,O.z-VEH.z),mn=Math.max(L,W)/2+1.5;if(nd<mn){O.x=VEH.x+dx/d*mn;O.z=VEH.z+dz/d*mn;}}
  const e=K.hl*.8,c=Math.cos(O.h),n=Math.sin(O.h),k=Math.min(1,dt*7);O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*9);O.pt+=(Math.atan((groundH(O.x+c*e,O.z+n*e)-groundH(O.x-c*e,O.z-n*e))/(2*e))-O.pt)*k;
  if(O.v>6&&Math.random()<dt*7)CB.fx.push({x:O.x,y:O.y+.2,z:O.z,r:.3,gr:1.2,col:[.74,.62,.46],a:.35,life:.8,max:.8,vy:.4});
  if(!O.dead&&cbWreck(O,O.dmg)){O.dead=true;O.left=HUR.keep;O.q=1-.5*clamp(O.boom/Math.max(1,O.all),0,1);cbLog(`${O.name}を倒しました`);toast(`${O.name}を倒しました。そばで止まると、肉を回収できます`);huPick();}}
// 迫撃砲を載せていれば、撃っている相手だけは迫撃砲の射程まで見失わない（倒したあとの残骸も。ほかの武器や、撃っていない相手は HUR.lost のまま。2026-12-28）
function huMort(O){if(CB.fire&&CB.opp===O&&!O.dead){const V=cbMe(),D=CFG.dmg||{};let r=0;if(V)for(const w of V.weaps)if(w.st.k==='mortar'&&!cbBroken(D,w)&&!wpOff(w))r=Math.max(r,cbW(w).r);O.mt=r;}return(O.dead||CB.fire&&CB.opp===O)&&O.mt||0;}
{const _s=cbStep;cbStep=function(dt){if(HU.L.length){if(!huWild()){huClear();}else{for(const O of HU.L)huStep(O,dt);HU.L=HU.L.filter(O=>!(O.dead&&O.left<=0)&&Math.hypot(O.x-VEH.x,O.z-VEH.z)<Math.max(O.K.lost||HUR.lost,huMort(O)));if(!CB.opp||!CB.opp.an||HU.L.indexOf(CB.opp)<0||Math.random()<dt&&(!CB.fire||waStuck()))huPick();
        if(!CB.opp){for(const f of CB.fx){f.life-=dt;f.y+=(f.vy||0)*dt;f.r+=(f.gr||0)*dt;}CB.fx=CB.fx.filter(f=>f.life>0);}}}
    if(!HU.L.some(O=>!O.K.gi)&&!HU.tc&&huWild()&&(!CB.opp||CB.opp.an)){HU.next-=dt*(timeScale>0?1:0)*(1+.9*wldNt())*(Math.abs(VEH.v||0)>1?1:.25+.3*wldNt());const day=Math.floor(dayNow());if(HU.day!==day){HU.day=day;HU.cnt=0;}
      if(HU.next<=0){HU.next=HUR.gap[0]+Math.random()*(HUR.gap[1]-HUR.gap[0]);const e=jobE('look')+jobE('scout');if(HU.cnt<HUR.day+Math.round(e)&&!SITE.cur){const ks=Object.keys(HUK);let r=Math.random()*ks.reduce((a,k)=>a+(HUK[k].w||1),0);const k=ks.find(k=>(r-=HUK[k].w||1)<=0)||ks[0];if(huSpawn(k))HU.cnt++;}}}
    return _s(dt);};}
// 爆ぜる弾で倒すと、肉が減る
{const _r=cbResolve;cbResolve=function(s,hit){const T=s.to;if(!T||!T.an)return _r(s,hit);const sum=()=>Object.values(T.dmg.z).reduce((a,v)=>a+v,0),b=sum(),n=CB.txt.length,lg=CB.log.slice();_r(s,hit);const d=sum()-b;T.all+=d;if(/he|mortar|missile/.test(s.W.k))T.boom+=d;CB.log=lg;if(CB.txt.length>n){const t=CB.txt[CB.txt.length-1];t.s=d>=1?`命中 −${Math.round(d)}`:'かすった';}};}
/* ---- 残骸から肉を回収する ---- */
const huNear=()=>{let b=null,bd=Math.max(L,W)/2+14+(typeof SUJ!=='undefined'&&SUJ&&SUJ.O?PX.suitX.far:0)/* スーツの人が運ぶとき（js/suit-gear.js） */;for(const O of HU.L){if(!O.dead)continue;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(d<bd){bd=d;b=O;}}return b;},huMeat=O=>Math.max(1,Math.round(O.K.meat*O.q)),huKg=t=>t<1?`${Math.round(t*1000)}kg`:`${Math.round(t*10)/10}t`,huQn=(k,a)=>RES[k].unit==='t'?huKg(a):qtyS(k,a),
 huLoot=O=>O.K.loot?O.K.loot(O):/* 脱皮殻（js/mukade-calm.js） */[['meat',huMeat(O)],['kara',(O.K.kara||0)*O.q],['rare',O.K.rare||0],...(O.mn||[])/* 体の色と同じ鉱物（js/dango.js） */].map(([k,a])=>[k,a-((O.got||{})[k]||0)]/* 前に取った分（js/loot-ui.js） */).filter(x=>x[1]>=(x[0]==='meat'?.5:.0005)),huFull=O=>huLoot(O).every(([k])=>capLeft(k)<(k==='meat'?1:.001));
{const l0=lifeTick;lifeTick=function(h){l0(h);if(!(HU.go>0)||h<=0)return;const O=huNear();if(!O||Math.abs(VEH.v||0)>.5&&!(SUJ&&SUJ.O===O)){HU.go=0;toast('動いたので、回収をやめました');return;}HU.go-=h;if(HU.go>0)return;HU.go=0;
  const G=[];let lack=0;for(const[k,a0]of huLoot(O)){const a=O.pick?Math.min(a0,O.pick[k]||0):a0;if(!(a>0))continue;const n=Math.min(a,Math.max(0,capLeft(k)));if(n<(k==='meat'?.5:.001)){lack=1;continue;}if(n<a-.001)lack=1;INV[k]=(INV[k]||0)+n;(O.got=O.got||{})[k]=(O.got[k]||0)+n;G.push(k==='meat'?`肉 ${Math.round(n)}食分`:`${RES[k].name} ${huQn(k,n)}`);}
  if(!G.length){toast('入れ物がいっぱいで、回収できませんでした');return;}const meat=G[0].startsWith('肉');if(meat)foMix(foSt());O.pick=null;const rest=huLoot(O).length;if(!rest)HU.L=HU.L.filter(q=>q!==O);huPick();saveInv();ecSave();toast(`${O.name==='脱皮殻'?'脱皮殻を切り出しました':'残骸から回収しました'}：${G.join('・')}${meat&&!(foSum(FOODT.cold)+foSum(FOODT.freeze))?'（冷蔵庫がないので、肉は1日で傷みます）':''}${lack?'。入りきらない分は残しました':rest?O.K.shed?'。残りは、また切り出せます':'。残りは、残骸に残っています':''}`);};}
/* ---- 「撃つ」のマーク ---- どの画面の「撃つ」も、照準の中の砲弾の丸いボタンにそろえる（作者の指示 2027-01-02「全てマークにする」）。撃っている間は赤。a＝押したときの印（data-hn="fire" など） */
const FIREMK='<svg viewBox="0 0 112 112" aria-hidden="true"><path fill-rule="evenodd" d="M56 14a42 42 0 1 0 .1 0zM56 23a33 33 0 1 1-.1 0z"/><path d="M51 2h10v24H51zM51 86h10v24H51zM2 51h24v10H2zM86 51h24v10H86z"/><path class="sh" d="M56 32c9 8 11 16 11 24v16H45V56c0-8 2-16 11-24zM45 75h22v6H45z"/></svg>';
const fireBtn=(a,dis)=>{const t=CB.fire?'撃つのをやめる':'撃つ';return`<button ${a} class="fmk${CB.fire?' on':''}" title="${t}" aria-label="${t}" ${dis?'disabled':''}>${FIREMK}</button>`;};
{const st=document.createElement('style');st.textContent=`button:is(#_x,.fmk){display:inline-grid;place-items:center;vertical-align:middle;box-sizing:border-box;width:60px!important;height:60px!important;min-height:0!important;padding:0!important;margin:6px 10px 2px 2px!important;border-radius:50%!important;border:3px solid #2a1f14!important;background:radial-gradient(circle at 40% 30%,#ffcf85,#f0a24a 60%,#b56a1c)!important;color:#2a1706!important;box-shadow:0 0 0 2px #c9b48c;pointer-events:auto;touch-action:manipulation}button:is(#_x,.fmk).on{background:radial-gradient(circle at 40% 30%,#ff9d7a,#d8492e 60%,#8a2413)!important;color:#fff3e4!important}.fmk:disabled{opacity:.45}.fmk svg{display:block;width:44px;height:44px;fill:currentColor;pointer-events:none}.fmk:focus-visible{outline:3px solid #ffd24a}`;document.head.append(st);}
/* ---- 運転中の札 ---- */
{const h0=siteHud;siteHud=function(){let h=h0();if(!HU.L.length||TC.on||!huWild())return h;const B=(a,t,on,dis)=>`<button data-hn="${a}" class="${on?'on':''}" ${dis?'disabled':''} style="pointer-events:auto;min-height:40px;padding:4px 14px;margin:4px 4px 0 0">${t}</button>`,O=CB.opp&&CB.opp.an?CB.opp:null,me=cbMe(),near=huNear();let t='';
  if(O){const d=Math.round(Math.hypot(O.x-VEH.x,O.z-VEH.z)),C=me?cbCtrl(me,cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}))):{list:[]},n=HU.L.filter(q=>!q.dead&&q.K===O.K).length,f=cbLife(O,O.dmg);
    t+=`🎯 <b>${O.name}</b>${n>1?` ${n}頭`:''}　${d}m${f<1?`　体力${Math.round(f*100)}%`:''}<br>`+(O.K.mk?`<span style="color:var(--dim);font-size:13px">${O.calm?'こちらを襲う様子はありません':'倒せる相手ではありません。離れてください'}</span><br>`:'')+(C.list.length?fireBtn('data-hn="fire"')+(d>me.maxR?`<span style="color:var(--dim);font-size:13px">射程 ${Math.round(me.maxR)}m。もっと近づいてください</span>`:''):`<span style="color:var(--dim);font-size:13px">${me&&me.weaps.some(w=>w.reach)?'腕の武器は、近づくと自動で打ちます':O.K.mk?'':'武器があると、撃って狩れます'}</span>`);}
  if(near)t+=`${t?'<br>':''}${near.K.shed?'':'🍖 '}${near.name}${near.K.shed?'':'の残骸'}<br>`+(HU.go>0?`<span style="color:#8fe08a">回収しています（あと約${Math.max(1,Math.ceil(HU.go*60))}分）</span>`:B('get',`${near.K.shed?'切り出す':'回収する'}（${huLoot(near).map(([k,a])=>k==='meat'?`肉 約${a}食分`:`${RES[k].name} ${huQn(k,a)}`).join('・')}）`,false,Math.abs(VEH.v||0)>.5)+(Math.abs(VEH.v||0)>.5?'<span style="color:var(--dim);font-size:13px">止まると回収できます</span>':huFull(near)?'<span style="color:var(--dim);font-size:13px">入れ物がいっぱいです。荷物を捨てると積めます</span>':''));
  else if(HU.L.some(q=>q.dead)){const q=HU.L.filter(q=>q.dead).sort((a,b)=>Math.hypot(a.x-VEH.x,a.z-VEH.z)-Math.hypot(b.x-VEH.x,b.z-VEH.z))[0],[fx,fz]=fwdW(),dx=q.x-VEH.x,dz=q.z-VEH.z,a=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);t+=`${t?'<br>':''}${q.K.shed?'脱皮殻':'🍖 残骸'}まで ${Math.round(Math.hypot(dx,dz))}m（${Math.abs(a)<.5?'前':Math.abs(a)>2.6?'後ろ':a>0?'右':'左'}）`;}
  return h+(h&&t?'<br>':'')+t;};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-hn]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();if(b.dataset.hn==='fire')cbFire(!CB.fire);else if(b.dataset.hn==='get'&&huNear()&&Math.abs(VEH.v||0)<=.5)ltOpen({O:huNear()});},true);
