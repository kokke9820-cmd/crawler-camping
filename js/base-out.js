'use strict';
/* ==== 荒野の基地の人の姿と、外での働き・戦い（作者の仕様 2026-12-26「過拠点を作ってそこで活動するときも、人間だけで動き働いたりします。武器の攻撃や採掘など同じくです」） ====
   ・基地に残した人（b.C）は、車両が近くにいる間だけ姿を見せ、いまの仕事の場所（掘る・水・畑・炉）へ歩いて働く。量の計算は前からの bwStep のまま
   ・スーツと武器は、身につけたまま残れる。持ち物の w に、基地での番号 c.bk（文字）を書く。乗せると、人の番号に戻る
   ・車両が基地のそば（BA.reach）にいる間、襲ってくる生き物は、車両より近い基地の人をねらう。戦い方・けが・倒れ方は車両の人と同じ（out-arm.js・out-down.js）
   ・けがをした人（体調が PX.suitX.back より下）は家に入り、PX.base.rest まで休む。家の中では襲われない
   ・失うのは、車両が基地のそばにいる間だけ。離れている間は時計が止まり、倒れたまま待つ。戻ると続きから数える（作者の了承 2026-12-27）
   BSP＝いま見せている基地と人（保存しない）。p は SUJ の P と同じ形で、bs:1・v 見た目の写し・g 行き先・in 家の中 */
const BSP={b:null,P:[],T:[],on:0,t:0,n:0};
suHas=(h=>w=>h(w)||typeof w==='string'&&BA.L.some(b=>(b.C||[]).some(c=>c.bk===w)))(suHas);
const bsBase=d=>BA.L.find(b=>b.id===d.b);
bsRec=d=>{const b=bsBase(d);return b&&(b.C||[]).find(c=>c.bk===d.id)||null;};
bsNear=d=>{const b=bsBase(d);return!!b&&Math.hypot(b.x-VEH.x,b.z-VEH.z)<BA.reach;};
bsCar=d=>BSP.P.find(p=>p.car===d)||null;
/* ---- 残す・乗せる ---- 身につけた物も一緒に移る */
{const _w=bwStayWhy;bwStayWhy=function(b,c){return _w.apply(this,arguments)||(dnIs(c)?'倒れています':suOut(c)?'外に出ています':'');};
 const _s=bwStay;bwStay=function(b,c){const s=suOf(c),a=oaOf(c),y=_s.apply(this,arguments);if(y||b.tp)return y;const r=b.C[b.C.length-1];r.bk='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);if(s)s.w=r.bk;if(a)a.w=r.bk;baSave();if(s||a)suSave();return y;};
 const _b=bwBoard;bwBoard=function(b,r){if(r&&r.bk&&dnIs(r))return'倒れています。先に助けましょう';const s=r&&r.bk?suOf(r):null,a=r&&r.bk?oaOf(r):null,n=crew.length,y=_b.apply(this,arguments);if(y||crew.length===n)return y;const c=crew[n];if(s)s.w=c.id;if(a)a.w=c.id;if(s||a)suSave();return y;};}
/* ---- 仕事 ---- 倒れた人とけがの人は、仕事に数えない。力のあるスーツは、手掘りが速い（車両の人の手掘りと同じ割合） */
const bsHp=c=>c.health==null?100:c.health,bsOff=c=>{if(dnIs(c))return true;const h=bsHp(c);if(h<PX.suitX.back)c.rs=1;else if(c.rs&&h>=PX.base.rest)delete c.rs;return!!c.rs;};
{const _a=bwAssign;bwAssign=function(b){const C=b.C||[],X=C.filter(bsOff);if(!X.length)return _a(b);for(const c of X)c.w=null;b.C=C.filter(c=>!X.includes(c));try{_a(b);}finally{b.C=C;}};
 const _t=bwState;bwState=function(b,c){return dnIs(c)?[0,'倒れています']:c.rs?[0,'けがで休んでいる']:_t(b,c);};
 const _e=bwEff;bwEff=(c,j)=>{const s=j==='miner'&&c.bk?suOf(c):null;return _e(c,j)*(s?1+PX.suitX.dig*suP(s).p:1);};}
/* ---- 立つ場所 ---- */
// 建物の中の場所 [長さの向き, 奥行きの向き] → 地図の場所
const bsAt=(s,u,v)=>{const c=Math.cos(s.a),n=Math.sin(s.a);return[s.x+c*u-n*v,s.z+n*u+c*v];};
const bsWall=s=>s.k==='house'&&s.b&&s.p>0&&!baPass(s)&&baPk(s)!=='park',bsBad=(b,x,z)=>suIn(x,z)||b.A.some(s=>bsWall(s)&&mtIn(baRect(s),x,z,.4));
const bsBeds=b=>b.A.filter(s=>s.k==='house'&&s.b&&s.p>=1&&bwBeds(s.b));
// 家の前。i 人目ごとに、横へずらす。ふさがっていれば、ほかの面
function bsDoor(b,i){const L=bsBeds(b),s=L[i%Math.max(1,L.length)];if(!s)return{x:b.x+i,z:b.z,a:0,s:null};const o=((i/L.length|0)%3-1)*1.3;for(const[u,v]of[[o,s.w/2+1.5],[s.l/2+1.5,o],[-s.l/2-1.5,o],[o,-s.w/2-1.5]]){const[x,z]=bsAt(s,u,v);if(!bsBad(b,x,z))return{x,z,a:Math.atan2(z-s.z,x-s.x),s};}const[x,z]=bsAt(s,o,s.w/2+1.5);return{x,z,a:0,s};}
// 基地の側から目当て(x,z)へ近づき、岩や水の手前で止まる（内側から外へ探すと、岩と岩のすき間に埋まる）
function bsBack(b,x,z,i,wet){const a=Math.atan2(b.z-z,b.x-x)+(i%2?.35:0)*(i%4>1?-1:1),c=Math.cos(a),n=Math.sin(a),no=r=>suIn(x+c*r,z+n*r)||wet&&wet(x+c*r,z+n*r);let r=wet?70:24;while(r<90&&no(r))r+=.5;while(r>1.6&&!no(r-.3))r-=.3;return[x+c*r,z+n*r];}
const BSWA=new Map();
function bsWater(b){const o=bwWell(b);if(!o)return null;const s=o.s;if(s){if(siteLay(s).pump)return{x:siteLay(s).pump.x,z:siteLay(s).pump.z};let r=null,d=1e9;for(const p of sitePools(s)){const q=Math.hypot(p[0]-b.x,p[1]-b.z);if(q<d){d=q;r=p;}}return r?{x:r[0],z:r[1],wet:(x,z)=>chkWater(x,z)||sitePools(s).some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]*1.05)}:{x:s.x,z:s.z};}
  const k=b.x+','+b.z;if(!BSWA.has(k)){let r=null;for(let d=100;d<=BA.R&&!r;d+=100)for(let i=0;i<32&&!r;i++){const a=i*Math.PI/16,x=b.x+Math.cos(a)*d,z=b.z+Math.sin(a)*d;if(chkWater(x,z))r={x,z,wet:chkWater};}BSWA.set(k,r);}return BSWA.get(k);}
// いまの仕事の場所：{x,z,a 向き,kd 姿}
function bsGoal(b,c,i,f){const j=!bsOff(c)&&!b.no&&c.w&&c.w.j,D=bsDoor(b,i);if(c.rs)return{...D,kd:'stand',hide:1};
  if(j==='mine'){const s=MAP.sites[c.w.s];if(s){const F=owFront(s,b.x,b.z,i);if(F)return{x:F[0],z:F[1],a:F[2],kd:'dig'};const[x,z]=bsBack(b,s.x,s.z,i),d=Math.hypot(x-s.x,z-s.z)||1;return{x:x+(s.x-x)/d*.55,z:z+(s.z-z)/d*.55,a:Math.atan2(s.z-z,s.x-x),kd:'dig'};}}
  if(j==='water'){const w=bsWater(b);if(w){const[x,z]=bsBack(b,w.x,w.z,i,w.wet);return{x,z,a:Math.atan2(w.z-z,w.x-x),kd:'work'};}}
  const L=j==='grow'||j==='smelt'?b.A.filter(s=>s.k==='house'&&s.b&&s.p>=1&&s.b.startsWith(j==='grow'?'w_farm':'w_fur')):[];if(L.length){const s=L[i%L.length];
    if(j==='smelt'){const[x,z]=bsAt(s,(i%3-1)*.8,s.w/2+.7);return{x,z,a:Math.atan2(s.z-z,s.x-x),kd:'work'};}
    /* 畑：うねの間を、しばらくごとに移る */const h=(p,q)=>{const v=Math.sin(p*127.1+q*311.7)*43758.5453;return v-Math.floor(v);},[x,z]=bsAt(s,(h(i+1,f)-.5)*(s.l-2.4),(h(f+3,i+5)-.5)*(s.w-2.4));return{x,z,a:s.a+(h(f,i)<.5?Math.PI/2:-Math.PI/2),kd:'work'};}
  return{...D,kd:'stand'};}
/* ---- 見た目だけの写し ---- 人の番号は車両の人と重なりうるので、絵の入れ物を分ける */
const BSV=new WeakMap();bsView=c=>{if(!c.bk)return c;let v=BSV.get(c);if(!v){lookOf(c);BSV.set(c,v={id:20000+BSP.n++,mid:c.id,name:c.name,col:c.col,look:c.look,job:c.job||c.best,best:c.best});}return v;};
/* ---- 倒れる・助かる・失う ---- */
function bsFall(p){const b=BSP.b,c=p.c;c.health=0;c.w=null;if(p.car)p.car=null;BSP.P=BSP.P.filter(q=>q!==p);if(!ECO)ECO={v:1};(ECO.dn=ECO.dn||[]).push({id:c.bk,b:b.id,x:p.x,z:p.z,h:p.h,left:PX.suitX.down});ecSave();baSave();
  toast(`基地の${c.name}が倒れました。${BSP.P.some(q=>!q.in&&!bsOff(q.c))?'基地の人が助けに向かいます':'印を押すと、車両の人が助けに行きます'}`);}
bsSaved=(d,c,t)=>{ECO.dn=dnL().filter(q=>q!==d);if(c){c.health=PX.suitX.saved;c.rs=1;toast(t||`${c.name}を助けました。基地の家で休みます`);}ecSave();baSave();};
bsLose=(d,c)=>{const b=bsBase(d);if(b)b.C=b.C.filter(q=>q!==c);BSP.P=BSP.P.filter(q=>q.c!==c);baSave();};
function bsBit(p,O){const c=p.c;if(c.health<PX.suitX.back){if(!c.rs){c.rs=1;toast(`基地の${c.name}がけがをして、家へ戻ります`);}}else if(performance.now()-OAW.t>8000){OAW.t=performance.now();toast(`基地の${c.name}が${O.name}に襲われています`);}}
oaPs=(f=>()=>BSP.T.length?f().concat(BSP.T):f())(oaPs);
/* ---- 1コマ ---- */
// js/base-wall.js が替える：門を通る道順・武器の台に登って撃つ（true＝撃っている、場所＝そこへ向かう）
let bsVia=(b,p,g)=>g,bsGun=()=>null;
function bsShut(){for(const p of BSP.P)if(p.car)p.car=null;BSP.b=null;BSP.P=[];BSP.T=[];}
function bsStep(h,dt){if((BSP.t-=dt)<=0){BSP.t=.5;let b=null,m=BA.R+300;for(const q of BA.L)if(q.C&&q.C.length){const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d<m){m=d;b=q;}}if(b!==BSP.b){bsShut();BSP.b=b;}
    if(b){BSP.on=m<BA.reach;const f=Math.floor(gameMin/45),L=b.C.filter(c=>c.bk||(c.bk='b'+c.id+'_'+b.id+'_'+Date.now().toString(36)+(BSP.n++)));BSP.P=BSP.P.filter(p=>L.includes(p.c)&&!dnIs(p.c));
      L.forEach((c,i)=>{if(dnIs(c))return;let p=BSP.P.find(p=>p.c===c);const s=suOf(c),k=[bsOff(c),b.no||'',c.w&&c.w.j,c.w&&c.w.s,c.w&&c.w.j==='grow'?f:'',b.A.length].join();if(!p){const g=bsGoal(b,c,i,f);p={bs:1,c,i,v:bsView(c),x:g.x,z:g.z,h:g.a,ph:i*1.7,kd:g.kd,g,gk:k,in:!!g.hide};BSP.P.push(p);}else if(p.gk!==k){p.gk=k;p.g=bsGoal(b,c,i,f);p.jam=0;}if(p.s!==s)p.s=s;if(s&&!suGot(s.k)&&bsSee(p))suLoad(s.k);});}}
  const b=BSP.b;BSP.T=[];if(!b)return;const on=BSP.on;
  for(const p of BSP.P.slice()){const c=p.c;if(on&&!p.in&&bsHp(c)<1&&!dnIs(c)){bsFall(p);continue;}const q=p.s?suP(p.s):OWN;let g=p.g,stop=.35,run=1,u=null;
    if(on&&!p.car){/* 動ける人が、いちばん近い倒れた人を助ける */if(p.go&&(!dnL().includes(p.go)||dnCar(p.go)))p.go=null;if(!p.go&&!c.rs)p.go=dnL().filter(d=>d.b===b.id&&!dnCar(d)&&!BSP.P.some(o=>o!==p&&o.go===d)).sort((x,y)=>dnDist(x,p)-dnDist(y,p))[0]||null;}else if(!on)p.go=null;
    if(p.car){g=bsDoor(b,p.i);run=.75+.05*q.p;}else if(p.go){p.in=false;g=p.go;stop=.9;run=1.7;}
    else if(on&&!c.rs&&(u=bsGun(b,p,dt))){if(u===true)continue;g=u;run=u.run||1.7;}
    else if(on&&!c.rs&&oaAct(p,dt,null)){p.in=false;BSP.T.push(p);continue;}
    else if(on&&!c.rs&&oaCan(c)){/* 武器のある人は、襲ってくる生き物へ向かう */let F=null,m=70;for(const O of HU.L)if(!O.dead&&!O.gone&&!O.K.gi&&O.md==='hunt'&&!(O.dg>.3)){const d=oaD(O,p);if(d<m&&!oaBar(p.x,p.z,O.x,O.z)){m=d;F=O;}}if(F){g={x:F.x,z:F.z};stop=oaR(F)+Math.max(1,PX.arm[oaOf(c).t].r*.8);run=1.7;}}
    if(c.rs)run=1.7;if(p.in&&g.hide)continue;p.in=false;
    {const v=bsVia(b,p,g);if(v!==g){g=v;stop=.3;}}const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz),v=(2.2+.9*q.s)*run;
    if(d>stop){/* 遠くて見えない移動は、着いたことにする */if(!p.go&&!p.car&&!bsSee(p)&&Math.hypot(g.x-VEH.x,g.z-VEH.z)>200){p.x=g.x;p.z=g.z;}else{const m=Math.min(d-stop+.01,v*dt),x0=p.x,z0=p.z;p.x+=dx/d*m;p.z+=dz/d*m;const k=bsPush(b,p,g);if(k&&Math.hypot(p.x-x0,p.z-z0)<v*dt*.3)p.jam=(p.jam||0)+dt;else p.jam=0;if(p.jam>1.2){p.x=g.x-dx/d*stop;p.z=g.z-dz/d*stop;p.jam=0;}const a=Math.hypot(p.x-x0,p.z-z0)>.001?Math.atan2(p.z-z0,p.x-x0):Math.atan2(dz,dx);p.h+=clamp(cbWrap(a-p.h),-7*dt,7*dt);p.ph+=dt*v*1.75;p.kd=p.car?'drag':'walk';p.t=0;}}
    else if(p.go){p.kd='work';p.ph+=dt*4;if((p.t=(p.t||0)+dt)>1.2){p.car=p.go;p.go=null;p.t=0;}}
    else if(p.car){const D=p.car;p.car=null;bsSaved(D,bsRec(D));}
    else if(g.hide)p.in=true;else{p.h+=clamp(cbWrap((g.a==null?p.h:g.a)-p.h),-7*dt,7*dt);p.kd=g.kd||'stand';p.ph+=dt*(p.kd==='dig'?6:3);}
    if(p.car){p.car.x=p.x;p.car.z=p.z;p.car.h=p.h;}if(on&&!p.in)BSP.T.push(p);}}
// 岩・建物・車両に入らないように、外へ押し出す。押したら true。行き先が建物のきわのときは、その手前まで通す
function bsPush(b,p,g){let k=suPush(p,.45);if(Math.hypot(p.x-g.x,p.z-g.z)<1.2)return false;for(const s of b.A)if(bsWall(s)){const R=baRect(s,.6),dx=p.x-R.x,dz=p.z-R.z,u=dx*R.c+dz*R.s,v=-dx*R.s+dz*R.c;if(Math.abs(u)<R.a&&Math.abs(v)<R.b){const gu=(g.x-R.x)*R.c+(g.z-R.z)*R.s,gv=-(g.x-R.x)*R.s+(g.z-R.z)*R.c;let U=u,V=v;/* 角へ向かって、壁に沿って回る */if(R.a-Math.abs(u)<R.b-Math.abs(v)){U=Math.sign(u||1)*R.a;if(Math.abs(gv)<R.b)V+=(gv<0?-1:1)*.05;}else{V=Math.sign(v||1)*R.b;if(Math.abs(gu)<R.a)U+=(gu<0?-1:1)*.05;}p.x=R.x+U*R.c-V*R.s;p.z=R.z+U*R.s+V*R.c;k=true;}}
  const r=owRel(p.x,p.z);if(Math.abs(r[0])<L/2+.6&&Math.abs(r[1])<W/2+.6){r[1]=(r[1]<0?-1:1)*(W/2+.6);[p.x,p.z]=owAbs(r);k=true;}return k;}
{const _s=siteTick;siteTick=function(h,dt){const r=_s.apply(this,arguments);if(!BUILDMODE&&!TC.on&&!TOURMODE&&dt>0&&(BA.L.length||BSP.b))bsStep(h,dt);return r;};}
/* ---- 描く ---- */
const bsSee=p=>Math.hypot(p.x-VEH.x,p.z-VEH.z)<250;
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v.apply(this,arguments);if(!main||!BSP.P.length||!DRIVE.on||CBREC||TC.on)return;const e=eyeWorld(),P=BSP.P.filter(p=>!p.in&&Math.hypot(p.x-e[0],p.z-e[1])<170&&(Math.hypot(p.x-e[0],p.z-e[1])<8||omkAt(p.x,groundH(p.x,p.z)+1,p.z)));/* 遠い人と、カメラの後ろの人は描かない */if(!P.length)return;setMainCommon(sky);useMain(sky.light,true);const g0=GHOSTA;suDrawOut(sky,{k:'',st:'do',P});GHOSTA=g0;};}
