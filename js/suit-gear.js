'use strict';
/* ==== パワードスーツの持ち物と働き（作者の決定 2026-12-26） ====
   ・役割は「装備」。性能と値段は js/price.js の PX.suit：g 守り・p 力・s 速さ（1〜5）、h 動ける時間、c 中心部（0 使えない・1 短い間だけ・2 使える）、cr 値段
   ・車両を止めて、着ている人に外の行動を頼むと、歩いて行って結果を持ち帰る（採掘・調査・偵察・狩り・残骸の回収）。操作は鉱脈と同じ「印を押す」形
   ・バギーや二輪など、人が外に出ている車両で危険な地域に入ると、着ていない人の体調が下がり続ける。入る前に知らせる。死なない（10で止まる）
   だれが着ているかは、着のほうに人の番号 w で持つ。旅は ECO.su（crawlerEco に入る）、自由制作は crawlerSuitB */
const SUG={b:null,z:0,warn:'',wt:0,sv:0};
const suN=k=>PX.suit[k].n;
const suD=mk=>{if(BUILDMODE){if(!SUG.b){try{SUG.b=JSON.parse(localStorage.getItem('crawlerSuitB')||'null');}catch(e){}SUG.b=SUG.b||{n:1,L:[]};}return SUG.b;}if(!ECO){if(!mk)return null;ECO={v:1};}return ECO.su||(mk?ECO.su={n:1,L:[]}:null);};
const suSave=()=>{if(BUILDMODE)try{localStorage.setItem('crawlerSuitB',JSON.stringify(SUG.b));}catch(e){}else ecSave();};
// 持ち物の w：車両の人は人の番号、荒野の基地の人は基地での番号 bk（文字。js/base-out.js）
const suKey=c=>c.bk||c.id;let suHas=w=>crew.some(c=>c.id===w);
suOf=cr=>{const D=suD();return D&&D.L.find(s=>s.w===suKey(cr))||null;};
const suP=s=>PX.suit[s.k],suFull=s=>suP(s).h,suE=s=>s.e==null?suFull(s):s.e;
// いなくなった人が着ていた分は、持ち物に戻す（人の番号は使い回されるため）
let suSync=()=>{const D=suD();if(D)for(const s of D.L)if(s.w!=null&&!suHas(s.w))s.w=null;};
{const _d=dismissCrew;dismissCrew=function(c){const s=suOf(c);if(s){s.w=null;suSave();}return _d.apply(this,arguments);};const _h=hireCrew;hireCrew=function(){suSync();return _h.apply(this,arguments);};}
/* 買う・売る・着る・色。画面から呼ぶ */
// 今いる所で買えない理由（買えるなら ''）。強いスーツはサッリだけ、信用が上がってから。自由制作はどこでも
function suNo(k){const S=PX.suitShop,r=S.rep[k];if(BUILDMODE||r==null)return'';if(!CITYUI.open||CITYUI.city.name!==S.town)return S.town+'だけで買えます';const v=Math.floor(repOf(S.town));return v<r?`信用${r}から（いま${v}）`:'';}
function suBuy(k){if(!PX.suit[k]||suNo(k))return null;if(!BUILDMODE){if(CR<PX.suit[k].cr)return null;CR-=PX.suit[k].cr;saveCr();}const D=suD(1),s={u:D.n++,k:+k,w:null,c:null};D.L.push(s);suSave();return s;}
const suSellP=s=>Math.round(suP(s).cr*PX.suitX.sell);
function suSell(s){const D=suD();if(!D||!D.L.includes(s))return;D.L=D.L.filter(q=>q!==s);if(!BUILDMODE){CR+=suSellP(s);saveCr();}suSave();}
function suWear(cr,s){const D=suD();if(!D)return;suSync();for(const q of D.L)if(q.w===cr.id)q.w=null;if(s)s.w=cr.id;suSave();}
function suPaint(s,i,col){const c=s.c||Array(16).fill(SUCOL);if(i<0)c.fill(col);else c[i]=col;s.c=c.every(v=>v===SUCOL)?null:c;SUCF.delete(s);suSave();}
/* ---- 危険な地域 ---- 0 なし・1 黒い空の地域・2 灰の嵐の地域（クレーターの中心）。空の変わり方と同じ境目（wxZone） */
const SUZN=['','黒い空の地域','灰の嵐の地域'],suZone=(x,z)=>{const Z=wxZone(x,z);return Z.ash>.35?2:Z.wd>.5?1:0;};
const suSafe=(s,z)=>!z?1:!s||suE(s)<=0?0:[[1,.7,.3],[1,1,.7],[1,1,1]][suP(s).c][z]; // その地域で、どれだけ守られるか 0〜1
const suBare=z=>cyOpen()?crew.filter(c=>suSafe(suOf(c),z)<1):[]; // 人が外に出ている車両で、守りの足りない人
const suNames=L=>L.slice(0,3).map(c=>c.name).join('・')+(L.length>3?`ほか${L.length-3}人`:'');
function suDanger(h){const z=SUG.z=suZone(VEH.x,VEH.z),v=VEH.v||0;
  if(z&&cyOpen())for(const c of crew){const s=suOf(c),k=1-suSafe(s,z);if(k>0){c.health=Math.max(Math.min(c.health,PX.suitX.low),c.health-PX.suitX.hurt[z]*k*h);c.mood=Math.max(0,c.mood-PX.suitX.gloom[z]*k*h);}if(s)s.e=Math.max(0,suE(s)-h*PX.suitX.ride);}
  else{if(z&&SUJ)for(const p of SUJ.P){const c=p.c,k=1-suSafe(p.s,z);if(k>0){c.health=Math.max(0,c.health-PX.suitX.hurt[z]*k*h);c.mood=Math.max(0,c.mood-PX.suitX.gloom[z]*k*h);}if(c.health<PX.suitX.back&&SUJ.st!=='back'&&SUJ.k!=='save'&&!p.out){p.out=1;toast(`${c.name}は体調が悪くなり、車両へ戻ります`);}}
  for(const s of(suD()||{L:[]}).L)if(s.e!=null&&!(SUJ&&SUJ.P.some(p=>p.s===s))){s.e+=h*PX.suitX.charge;if(s.e>=suFull(s))s.e=null;}}
  // 入る前に知らせる：進む先（約30秒ぶん、最低600m）を見る
  if((SUG.wt-=h)>0)return;SUG.wt=.05;let n=z;if(Math.abs(v)>1){const[fx,fz]=fwdW(),d=Math.max(600,Math.abs(v)*30)*Math.sign(v);for(const q of[.5,1])n=Math.max(n,suZone(VEH.x+fx*d*q,VEH.z+fz*d*q));}
  const L=n>z?suBare(n):[],key=L.length?n+':'+L.map(c=>c.id).join():'';if(key&&key!==SUG.warn)toast(`この先は${SUZN[n]}です。${suNames(L)}は、このままだと体調が下がり続けます。引き返すか、中心部で使えるスーツを着せましょう`);SUG.warn=n>z?key||SUG.warn:'';}
/* ---- 外の行動 ---- SUJ＝いま外に出ている人たち。車両が走り出すと戻る。保存はしない */
let SUJ=null;const SUJN={mine:'採掘',water:'水くみ',look:'調査',scout:'偵察',hunt:'狩り',haul:'回収'},suOut=cr=>!!SUJ&&SUJ.P.some(p=>p.c===cr)||dnIs(cr);
// 倒れた人のこと（中身は js/out-down.js）
let dnIs=()=>false,dnJob=()=>null,dnDropJob=()=>null,dnStep=null;
const suSum=k=>SUJ.P.reduce((a,p)=>a+(p.s?suP(p.s)[k]:0),0),suBestS=P=>Math.max(...P.map(p=>suP(p.s).s));
// 止まっている今、何を頼めるか。null＝印を出さない
function suJob(){if(!DRIVE.on||BUILDMODE||TC.on||CB.on||CITYUI.open||typeof TOUR!=='undefined'&&TOUR.on||Math.abs(VEH.v||0)>.5||FA.on)return null;if(SUJ)return SUJ.k==='mine'&&omkState()?null:/* 鉱脈の印が、同じ作業を出している */{k:SUJ.k,on:1,ok:1};
  let C=crew.map(c=>({c,s:suOf(c)})).filter(p=>p.s);if(cityDoor(VEH.x,VEH.z))return null;/* 街の範囲の端にある鉱脈や湧き水では、降りて働ける */const z=suZone(VEH.x,VEH.z),s=SITE.cur,m=Math.max(L,W)/2;let k='',O=null,why='';const dq=dnJob();if(dq)return dq;
  for(const q of HU.L){if(q.K.gi)continue;const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(q.dead?d>m+14&&d<PX.suitX.far&&!k:q.K.atk&&!(q.dg>.3)&&d<PX.suitX.far){O=q;k=q.dead?'haul':'hunt';if(k==='hunt')break;}}
  if(k==='haul'){const P=owPick('haul');if(!P.length)why='外へ出られる人がいません';return{k,O,s,P,on:0,ok:!why,why};}if(!k){const q=dnDropJob();if(q)return q;}if(!C.length)return null;
  if(!k&&s){const st=siteSt(s);if(st.rem<.05||s.kind!=='ruin'&&s.kind!=='wreck')return null;k='look';}
  if(!k){const a=SUG.sc;if(a&&Math.hypot(a[0]-VEH.x,a[1]-VEH.z)<250)return null;k='scout';}
  const P=C.filter(p=>suE(p.s)>=.5&&(k!=='hunt'||oaOf(p.c))&&p.c.health>=PX.suitX.back&&(!z||suP(p.s).c>=z));
  if(!why&&!P.length)why=k==='hunt'&&!C.some(p=>oaOf(p.c))?'武器を持ったスーツの人が要ります':z&&!C.some(p=>suP(p.s).c>=z)?'中心部で使えるスーツが要ります':C.every(p=>suE(p.s)<.5)?'スーツの電気がたまるまで待ちます':'着ている人の体調が悪く、出られません';
  return{k,O,s,P,on:0,ok:!why,why};}
// 岩や残骸の中に入らないように、外へ押し出す。押したら true
function suPush(p,m){let k=false;for(const o of obstNear(p.x,p.z,3)){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01,R=o.r+m;if(d<R){p.x=o.x+dx/d*R;p.z=o.z+dz/d*R;k=true;}}return k;}
const suIn=(x,z)=>obstNear(x,z,3).some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.5);
// 車両のまわりで、岩に入らず、目当て(x,z)にいちばん近い側の立てる場所。そこから目当てへ向かって、岩に当たる手前まで進む
function suSpot(x,z,far){const a0=Math.atan2(z-VEH.z,x-VEH.x)+(far?.7:0)/* 車両の陰になりにくいよう、少し横にずらす */,c=Math.cos(VEH.h),n=Math.sin(VEH.h);for(let i=0;i<16;i++){const a=a0+(i%2?-1:1)*Math.ceil(i/2)*.4,u=Math.cos(a-VEH.h),v=Math.sin(a-VEH.h),m=Math.min(L/2/Math.max(.01,Math.abs(u)),W/2/Math.max(.01,Math.abs(v)))+1.6;let X=VEH.x+Math.cos(a)*m,Z=VEH.z+Math.sin(a)*m;if(suIn(X,Z))continue;
    for(let k=0;k<far;k++){const dx=x-X,dz=z-Z,d=Math.hypot(dx,dz);if(d<2.5||suIn(X+dx/d,Z+dz/d))break;X+=dx/d;Z+=dz/d;}return[X,Z];}return[VEH.x+c*(L/2+2),VEH.z+n*(L/2+2)];}
function suGo(q){if(SUJ||!q.P.length)return;const c=Math.cos(VEH.h),n=Math.sin(VEH.h),at=(a,b)=>[VEH.x+c*a-n*b,VEH.z+n*a+c*b];let T;
  if(q.O)T=[q.O.x,q.O.z];else if(q.k==='scout')T=at(L/2+30,W/2+18);else{const s=q.s;T=q.T||suSpot(s.x,s.z,q.k==='look'?26:14);}
  SUJ={k:q.k,O:q.O,s:q.s,D:q.D,m:q.m||'',src:q.src,T,h:0,st:'go',v:[VEH.x,VEH.z],got:0,need:q.k==='scout'?PX.suitX.scout*3/suBestS(q.P):q.k==='look'?PX.suitX.look*3/suBestS(q.P):0,P:q.P.map((p,i)=>{const a=clamp(L/2-1-i*1.3,-L/2,L/2),g=(i%2?-1:1)*(W/2+.9);let o=at(a,g);if(suIn(...o))o=at(a,-g);if(suIn(...o))o=suSpot(...o,0);return{c:p.c,s:p.s,op:p.op,at0:p.at,x:o[0],z:o[1],r:owRel(...o),h:VEH.h,ph:i*1.7,kd:'walk',i,cd:1};})};
  for(const p of SUJ.P){release(p.c);p.c.path=[];p.c.final=null;p.c.after=null;p.c.timer=1e9;p.c.label='外で'+SUJN[q.k];}suLoads();}
const suLoads=()=>{for(const p of SUJ.P)if(p.s)suLoad(p.s.k);};
function suEnd(){if(!SUJ)return;const P=SUJ.P;owStop();SUJ=null;for(const p of P){p.c.pose='stand';p.c.timer=0;p.c.label='…';}suSave();crewSave();}
function suPress(){const q=suJob();if(!q)return;if(q.on){owBack('外の人が、車両へ戻ります');return;}if(!q.ok){toast(q.why);return;}if(q.k==='haul'){ltOpen({O:q.O});return;}/* 取る物と量を選んでから（js/loot-ui.js） */suGo(q);}
// 結果
const suGive=(ys,t)=>{const G=[];let n=0;for(const k in ys){const a=Math.min(t*ys[k],Math.max(0,capLeft(k)));if(a>=.001){INV[k]=(INV[k]||0)+a;n+=a;G.push(`${RES[k].name} ${a<1?Math.round(a*1000)+'kg':Math.round(a*10)/10+'t'}`);}}return[G,n];};
function suDone(){const J=SUJ,s=J.s;J.st='back';
  if(J.k==='look'){const st=siteSt(s),[G,n]=suGive(s.yields,Math.min(st.rem,PX.suitX.find*suSum('p')));st.rem=Math.max(0,st.rem-n);st.k=1;if(n>0)storyDig(s,n);saveSites();saveInv();toast(G.length?`${s.name}を調べて、持ち帰りました：${G.join('・')}`:`${s.name}を調べました。積む場所（小口の荷台・鉱石箱）が空いていれば、見つけた物を持ち帰れます`);}
  else if(J.k==='scout'){SUG.sc=[VEH.x,VEH.z];const R=PX.suitX.see[0]+PX.suitX.see[1]*suBestS(J.P),N=[];for(const q of sitesNear(VEH.x,VEH.z,R)){const st=siteSt(q),d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d>R+q.r)continue;if(!st.f||!st.k)N.push(`${q.name}（${Math.round(d/10)*10}m）`);st.f=st.k=1;}saveSites();toast(N.length?`まわりを見てきました：${N.slice(0,3).join('・')}${N.length>3?`ほか${N.length-3}か所`:''}。地図に書き込みました`:'まわりを見てきましたが、新しい物はありませんでした');}}
// 1コマ：h＝ゲームの時間、dt＝秒
function suStep(h,dt){const J=SUJ;if(!J||dt<=0)return;if(J.k==='save'||J.k==='pick'){dnStep(h,dt);return;}if(owMoved())return;owKeep(dt);
  const O=J.O;if(J.st!=='back'&&(O&&(HU.L.indexOf(O)<0||O.gone||Math.hypot(O.x-VEH.x,O.z-VEH.z)>PX.suitX.far*1.6))){J.st='back';if(!O.dead)toast(`${O.name}は、逃げていきました`);}
  let home=1,there=0;for(const p of J.P){const q=p.s?suP(p.s):OWN;[p.hx,p.hz]=owAbs(p.r);if(p.s)p.s.e=Math.max(0,suE(p.s)-h*(J.k==='hunt'&&J.st==='do'?2:1));if(J.st!=='back'&&!p.out&&oaAct(p,dt,O)){if(O&&!O.dead)there++;continue;}
    let tx,tz,stop=.5;if(J.st==='back'||p.out){tx=p.hx;tz=p.hz;}else if(O){tx=O.x;tz=O.z;stop=O.hl*(O.dead?.9:.8)+1.1+(p.i>>1)*.5;if(O.dead){/* 残骸のまわりに、間をあけて並ぶ */const a=Math.atan2(J.P[0].hz-O.z,J.P[0].hx-O.x)+(p.i%2?-1:1)*Math.ceil(p.i/2)*Math.min(1,1.5/stop);tx+=Math.cos(a)*stop;tz+=Math.sin(a)*stop;stop=.3;}}else if(J.k==='scout'&&J.st==='do'){const a=J.h*2.2+p.i*2.1,r=Math.max(L,W)/2+26+p.i*5;tx=VEH.x+Math.cos(a)*r;tz=VEH.z+Math.sin(a)*r;}else if(p.at0){[tx,tz]=owAbs(p.at0);}else{const a=Math.atan2(J.T[1]-VEH.z,J.T[0]-VEH.x),o=(p.i%2?-1:1)*Math.ceil(p.i/2)*1.7;tx=J.T[0]-Math.sin(a)*o;tz=J.T[1]+Math.cos(a)*o;}
    const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),v=(2.2+.9*q.s)*(J.st==='back'?1.7:1),here=p.at&&!O&&J.k!=='scout'&&J.st!=='back'&&!p.out;if(d>stop&&!here){const m=Math.min(d-stop+.01,v*dt);let a=Math.atan2(dz,dx);const x0=p.x,z0=p.z;p.x+=Math.cos(a)*m;p.z+=Math.sin(a)*m;/* 岩に沿ってよける。進めなくなったら、そこを着いた所にする */if(suPush(p,.45)&&Math.hypot(p.x-x0,p.z-z0)<v*dt*.3)p.jam=(p.jam||0)+dt;else p.jam=0;if(p.jam>.6){if(J.st==='back'||p.out){p.x=p.hx;p.z=p.hz;}else p.at=J.st+(O?'':'x');}p.h+=clamp(cbWrap(a-p.h),-7*dt,7*dt);p.ph+=dt*v*1.75;p.kd='walk';if(J.st==='back'||p.out)home=0;}
    else{if(J.st!=='back'&&!p.out){there++;const a=O?Math.atan2(O.z-p.z,O.x-p.x):p.op?owFace(p):J.src?Math.atan2(J.src[1]-p.z,J.src[0]-p.x):Math.atan2((J.s?J.s.z:tz)-p.z,(J.s?J.s.x:tx)-p.x);p.h+=clamp(cbWrap(a-p.h),-7*dt,7*dt);p.ph+=dt*(J.k==='look'||p.op||J.k==='water'?3:6);p.kd=J.k==='mine'&&!p.op||J.k==='hunt'&&!O.dead?'dig':J.k==='scout'?'stand':'work';}else p.kd='stand';}}
  if(J.st==='back'){if(home)suEnd();return;}
  if(J.st==='go'&&(there||J.k==='scout'&&J.P.every(p=>Math.hypot(p.x-p.hx,p.z-p.hz)>9)))J.st='do';if(J.st!=='do')return;J.h+=h;
  if(J.P.every(p=>p.s&&suE(p.s)<=0||p.out)){owBack(J.P.every(p=>p.out)?'':'スーツの電気が残り少ないので、戻ります');return;}
  J.on=there>0;if(J.k==='mine'||J.k==='water')return;/* 量は siteTick（下の包み）で進む */
  if(J.k==='look'||J.k==='scout'){if(J.h>=J.need)suDone();return;}
  if(O.dead){if(J.k==='hunt'){J.k='haul';J.wait=1;}if(J.wait){/* 倒したら、取る物を選ぶ画面を出し、決まるまでそばで待つ。ほかに襲う生き物がいれば、いなくなってから */if(!J.ask&&there&&!HU.L.some(q=>!q.dead&&q.md==='hunt'&&!q.K.gi)){J.ask=1;ltOpen({O});}return;}if(!J.lt&&there){J.lt=1;if(huNear()===O&&!huFull(O))HU.go=HUR.hours;else{J.st='back';toast('入れ物がいっぱいで、回収できませんでした');}}else if(J.lt&&!(HU.go>0))J.st='back';return;}}
{const _s=siteTick;siteTick=function(h,dt){const go=!BUILDMODE&&!TC.on,r=go?owTick(_s,h,dt):_s.apply(this,arguments);if(go&&h>0){suStep(h,dt);suDanger(h);if((SUG.sv+=h)>2){SUG.sv=0;if(suD())suSave();}}return r;};}
{const _o=openCity;openCity=function(){suEnd();const D=suD();if(D)for(const s of D.L)s.e=null;return _o.apply(this,arguments);};const _s=stopDrive;stopDrive=function(){suEnd();return _s.apply(this,arguments);};}
/* ---- 外の人を描く ---- */
{const _c=crewParts;crewParts=function(cr){if(suOut(cr)){cr._head=null;return;}return _c.apply(this,arguments);};}
function suDrawOut(sky,J=SUJ){const WM=worldMatrix(),L=[],S=huSc;for(const p of J.P){if(!p.s)continue;const k=p.s.k;if(!suGot(k))continue;const y=p.up||groundH(p.x,p.z)/* up＝武器の台の上の高さ */;const B=suX(M4.tr(p.x,y,p.z),M4.ry(-p.h)),PO=suPose(k,{kind:p.kd,ph:p.ph,ak:p.ak}),a=oaOf(p.c);L.push([k,suColsOf(p.s),B,PO]);if(a)oaDraw(WM,B,k,PO,p.kd,a.t);if(HU.sh)drawMesh(HU.sh,suX(WM,M4.tr(p.x,y+.05,p.z),S(.6,1,.6)),{alpha:.26,noLines:1});}
  const g0=GHOSTA;GHOSTA=1;suDrawGL(L,WM,{});owDraw(WM,J);GHOSTA=g0;}
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(main&&SUJ&&DRIVE.on&&!CBREC){setMainCommon(sky);useMain(sky.light,true);suDrawOut(sky);}};}
/* ---- 印 ---- 鉱脈の印（js/ore-mark.js）と同じ形・色・押し方。絵はスーツの人の輪郭と、右下に行動の印 */
const SUMI='<path d="M24 2C29 2 32 5 32 10V14H37L43 19V30L39 33V24L36 22L35 31L38 46H28L25 34H23L20 46H10L13 31L12 22L9 24V33L5 30V19L11 14H16V10C16 5 19 2 24 2ZM19 8V11H29V8Z" fill-rule="evenodd"/>';
const SUMK={mine:'M4 9Q12 1 20 9L18 11Q14 8 13 8V22H11V8Q8 8 6 11Z',water:'M12 1L18 12Q19 21 12 21Q5 21 6 12Z',look:'M10 3A7 7 0 1 1 6 16L2 21L0 19L4 14A7 7 0 0 1 10 3ZM10 6A4 4 0 1 0 10 14A4 4 0 0 0 10 6Z',scout:'M12 1L22 21L12 16L2 21Z',hunt:'M3 3L12 9L21 3L16 12L21 21L12 15L3 21L8 12Z',haul:'M4 9H20L18 21H6ZM8 8V3H16V8H13V6H11V8Z'};
const SUK={el:null,k:''};
function suMark(){const q=suJob();if(!q){if(SUK.el)SUK.el.style.display='none';return;}
  if(!SUK.el){const e=SUK.el=document.createElement('div');e.id='suMark';e.innerHTML='<button type="button"></button><span></span>';document.body.appendChild(e);const b=e.firstChild;b.onclick=v=>{v.stopPropagation();suPress();};b.addEventListener('pointerdown',v=>v.stopPropagation());
    const st=document.createElement('style');st.textContent=`#suMark{position:fixed;left:0;top:0;width:0;height:0;z-index:3}#suMark button{position:absolute;left:-32px;top:-84px;width:64px;height:84px;min-height:0;margin:0;padding:0;border:0;background:none;color:#1c1712;cursor:pointer;touch-action:manipulation;pointer-events:auto}#suMark svg{display:block;overflow:visible}#suMark button:active svg{transform:translateY(3px)}#suMark button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}#suMark span{position:absolute;left:0;top:-110px;transform:translateX(-50%);pointer-events:none;white-space:nowrap;font-size:14px;line-height:20px;padding:0 8px;background:#1c1712;color:#f4ead6}`;document.head.appendChild(st);}
  SUK.el.style.display='';const J=SUJ,f=q.on?J.k==='save'?clamp(Math.min(1,...dnL().map(d=>d.left/PX.suitX.down)),0,1):J.k==='look'||J.k==='scout'?clamp(J.h/J.need,0,1):J.k==='mine'?0:J.k==='water'?clamp(1-wRoom()/Math.max(.001,waterExtra()),0,1):J.O&&!J.O.dead?1-Math.max(0,Math.min(...['F','L','R','B','T'].map(z=>cbZf(J.O,J.O.dmg,z)))):HU.go>0?1-HU.go/HUR.hours:0:0,back=q.on&&J.st==='back',tx=q.why||(back?'戻っています':SUJN[q.k]),key=[q.k,q.on,q.ok,tx,Math.round(f*60)].join();
  if(SUK.k!==key){SUK.k=key;const C=2*Math.PI*25,bg=q.on?'#f0a83c':q.ok?'#f4ead6':'#8c857a',b=SUK.el.firstChild;b.innerHTML=`<svg width="64" height="84" viewBox="0 0 64 84" aria-hidden="true"><path d="M32 82L20 58A30 30 0 1 1 44 58Z" fill="${bg}" stroke="#1c1712" stroke-width="4" stroke-linejoin="round" ${q.ok||q.on?'':'stroke-dasharray="7 5"'}/><g transform="translate(14 12) scale(.75)" fill="#1c1712">${q.on&&!SUJ.P.some(p=>p.s)?`<path transform="scale(2)" fill-rule="evenodd" d="${SUMK[q.k]}"/>`:SUMI}</g>${q.on?`<circle cx="32" cy="32" r="25" fill="none" stroke="#1c1712" stroke-opacity=".25" stroke-width="5"/><circle cx="32" cy="32" r="25" fill="none" stroke="#1c1712" stroke-width="5" stroke-dasharray="${C*f} ${C}" transform="rotate(-90 32 32)"/>`:''}<rect x="42" y="42" width="24" height="24" fill="#1c1712"/>${q.on?'<rect x="49" y="49" width="10" height="10" fill="#f4ead6"/>':`<g transform="translate(44.500 44.500) scale(.82)" fill="#f4ead6" fill-rule="evenodd"><path d="${SUMK[q.k]}"/></g>`}</svg>`;SUK.el.lastChild.textContent=tx;
    b.setAttribute('aria-label',q.on?SUJN[q.k]+'をやめて戻す':q.ok?'スーツの人に'+SUJN[q.k]+'を頼む':q.why);b.setAttribute('aria-pressed',!!q.on);}
  // 場所：外の人の頭の上。まだ出ていないときは、車両の右前
  const r=cv.getBoundingClientRect(),sx=r.width/CW,sy=r.height/CH,c=Math.cos(VEH.h),n=Math.sin(VEH.h),p=q.on?J.P.find(p=>!p.out)||J.P[0]:null,X=p?p.x:VEH.x+c*(L/2+2)-n*(W/2+2.5),Z=p?p.z:VEH.z+n*(L/2+2)+c*(W/2+2.5),a=omkAt(X,groundH(X,Z)+(p?2.5:1),Z),hc=document.getElementById('hudCards').getBoundingClientRect(),lo=Math.max(hc.height?hc.bottom:0,60)+118,hw=Math.max(40,Math.min(innerWidth/2-8,tx.length*7+12));
  let x=clamp(a?a[0]*sx+r.left:innerWidth*.6,hw,innerWidth-hw),y=clamp(a?a[1]*sy+r.top:innerHeight*.5,lo,innerHeight-16);
  if(OMK.el&&OMK.el.style.display!=='none'&&OMK.at&&Math.abs(OMK.at[0]-x)<hw+40&&Math.abs(OMK.at[1]-y)<112){const e=OMK.at[0]+hw+44;x=e<innerWidth-hw?e:OMK.at[0]-hw-44;}
  for(const id of['dpad','minimap','bSky','bCamV','bJump','bDriveCam','bmMapBtn','diBag','diCrew','diCar','diNote','diWeap']){const e=document.getElementById(id),b=e&&e.getBoundingClientRect();if(!b||!b.width||x+hw+8<=b.left||x-hw-8>=b.right||y+8<=b.top||y-112>=b.bottom)continue;if(b.top-10>=lo)y=b.top-10;else x=clamp(b.left+b.width/2<innerWidth/2?b.right+hw+10:b.left-hw-10,hw,innerWidth-hw);}
  SUK.el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;}
{const _o=drawOverlay;drawOverlay=function(){const r=_o.apply(this,arguments);suMark();return r;};}
/* ---- 運転中の札 ---- */
{const _h=siteHud;siteHud=function(){let h=_h.apply(this,arguments);const A=[];if(BUILDMODE||TC.on)return h;const z=SUG.z,B=z?suBare(z):[];
  if(B.length)A.push(`<span style="font-size:14px;color:#ffb27a"><b>${SUZN[z]}</b>：体調が下がっています　${B.slice(0,4).map(c=>`${c.name} ${Math.round(c.health)}`).join('・')}</span>`);
  if(SUJ){const J=SUJ,m=J.st==='do'&&(J.k==='look'||J.k==='scout')?`あと約${Math.max(1,Math.ceil((J.need-J.h)*60))}分`:'';const w=J.P.map(p=>{const e=p.s?suE(p.s):9,c=p.c.health;return e<2?`${p.c.name} 電気あと${Math.round(e*60)}分`:c<60?`${p.c.name} 体調${Math.round(c)}`:'';}).filter(Boolean);A.push(`<span style="font-size:14px">${suNames(J.P.map(p=>p.c))}：${J.st==='back'?'戻っています':SUJN[J.k]+(m?`（${m}）`:'')}</span>`);if(w.length)A.push(`<span style="font-size:14px;color:#ffb27a">${w.join('・')}</span>`);}
  return h+(A.length?'<br>'+A.join('<br>'):'');};}
