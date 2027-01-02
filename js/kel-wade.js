/* ==== 塩湖の浅い水場を、車両で渡る（作者の指示 2026-12-27「塩湖自体は最大で水深4mくらいの浅い水場にする」。渡り方は作者が A を選択） ====
   ・進める深さは、いちばん下の床の高さ＋WDK.up。床が高い車両・脚の長い車両ほど深い所まで行ける
   ・水の中では遅くなり、燃料も多く使う。遅くなり方は、足回りと車体が水を押す広さと、底の固さで決まる（下の「水の中の速さ」）
   ・湖の底の形は map.js の kelGround。水から出ている残骸・杭・小舟の場所は、街の形を作るときに SKL.ob へ入る（kelParts の mark） */
const WDK={up:.5,min:.7,K:.0011,back:.35,min2:7,mud:{track:1,tri:1,leg:.6,lwalk:.6,biped:.6,bipedT:.85,two:.45,three:.5}};
const wdLim=()=>Math.max(WDK.min,lvY(0)+WDK.up);
const wdDep=(x,z)=>SKL.c&&SKL.W!=null&&kelSDw(x,z)<0?Math.max(0,SKL.W-groundH(x,z)):0;
// チャルカムの湖の岸ぞいの浅瀬（作者が A を選択 2026-12-30）
const wdChk=(x,z)=>CHL.c&&CHL.W!=null&&chkSDw(x,z)<5?Math.max(0,CHL.W-groundH(x,z)):0;
const wdLk=(x,z)=>wdDep(x,z)||wdChk(x,z)||bspDep(x,z)/* 大きな泉（js/big-spring.js） */,wdNear=(x,z)=>bspSD(x,z)<60||SKL.c&&SKL.W!=null&&kelSDw(x,z)<60||CHL.c&&CHL.W!=null&&chkSDw(x,z)<60;
// 車両の前・真ん中・後ろのうち、いちばん深い所
const wdMax=(x,z,h)=>{const m=wdLk(x,z);if(!m&&!wdNear(x,z))return 0;const q=vehHalf()[0]*.8,c=Math.cos(h)*q,s=Math.sin(h)*q;return Math.max(m,wdLk(x+c,z+s),wdLk(x-c,z-s));};
// 水の中の物：残骸・杭・小舟と、塔から沈んでいく白い壁
function wdObs(x,z){if(CHL.c&&chkSDw(x,z)<-20){const B=typeof CTW!=='undefined'&&CTW.BO,l=chkL(x,z);return !!B&&B.some(q=>Math.hypot(q[0]-l[0],q[1]-l[1])<q[2]-7);}if(!SKL.c||SKL.W==null||kelSDw(x,z)>0)return false;const[u,v]=kelL(x,z),q=SLZ.CU-u;if(SKL.ob&&SKL.ob.has(Math.floor(u/3)+','+Math.floor(v/3)))return true;
  if(q>0&&q<610)for(let i=1;i<CERS.length;i++)if(q<=CERS[i][0]){const a=CERS[i-1],b=CERS[i],t=(q-a[0])/(b[0]-a[0]);return a[2]+(b[2]-a[2])*t>.9&&Math.abs(v-a[1]-(b[1]-a[1])*t)<a[3];}return false;}
const wdObsV=(x,z,h)=>{if(!wdNear(x,z))return 0;const[a,b]=vehHalf(),c=Math.cos(h),s=Math.sin(h);let n=0;for(let i=-a;;i=Math.min(i+2.5,a)){for(const j of[-b,0,b])if(wdObs(x+c*i-s*j,z+s*i+c*j))n++;if(i>=a)break;}return n;};
{const _h=hitRock;hitRock=function(x,z,h){const r=_h.apply(this,arguments);if(r)return r;if(!wdNear(x,z))return r;const a=h==null?VEH.h||0:h,d=wdMax(x,z,a),L=wdLim();
  if(d>L&&d>wdMax(VEH.x,VEH.z,VEH.h||0)+1e-4)return`${bspSD(x,z)<60?'泉':chkSDw(x,z)<60?'湖':'塩湖'}の深い所（この車両が水の中を進めるのは、深さ${L.toFixed(1)}mまで）`;
  const n=wdObsV(x,z,a);return n&&n>wdObsV(VEH.x,VEH.z,VEH.h||0)?chkSDw(x,z)<60?'湖の船と、いけす':'水の中の残骸':r;};}
kelDeep=(x,z)=>wdDep(x,z)>wdLim()+.4;chkDeep=(x,z)=>wdChk(x,z)>wdLim()+.4;
/* ---- 水の中の速さ（作者の指示 2026-12-30「その形でお願いします」：ごく浅い所は車輪、泥の底は履帯、深い所は長い脚が速い） ----
   水の抵抗は、水を押す広さ×速さの2乗。抵抗と馬力がつり合う速さ vw を出し、陸の速さと合わせる。速い車両ほど、水に入ると大きく落ちる
   ・車輪：つかった深さ×幅（後ろの列は前の列の陰になるので WDK.back 倍）　・履帯：つかった深さ×幅。上の帯までつかると、前へ戻る帯も水を押す
   ・脚：細いすねの分だけ。足を水の上まで持ち上げられる深さでは、さらに小さい　・車体：底より深い所だけ。広いので、つかると急に重くなる
   ・泥の底：陸の泥の速さに WDK.mud を掛ける。履帯は沈みにくく、車輪は太く大きいほどよい */
const wdRiv=(x,z)=>{if(typeof rvSD!=='function'||rvSD(x,z)>=0||rvDeck(x,z)>-1e8||kpDike(x,z)>-1e8)return 0;const r=rvQ(x,z).reduce((a,b)=>a[1]-rvP(a,'hw')<b[1]-rvP(b,'hw')?a:b);return Math.max(0,rvP(r,'w')-groundH(x,z));};
// いる所の水の深さ（塩湖・チャルカムの湖・川の浅瀬）
const wdAt=(x,z)=>wdLk(x,z)||wdRiv(x,z)||ctDep(x,z);
// 底が泥か（0＝固い、1＝泥）。塩湖は1.5mより深いくぼ地、チャルカムは川の口と水田のそば。川の浅瀬は固い石
// 2＝中心部の川（脚をとられる。js/center.js）
const wdMud=(x,z)=>{if(ctW(x,z)!=null)return 2;if(wdDep(x,z))return wdDep(x,z)>KLD.mud?1:0;if(wdChk(x,z)){const l=chkL(x,z);return chkMudK(l[0],l[1])>.5?1:0;}return 0;};wdMud.on=true;
// 水を押す広さ(㎡)を、深さから出す関数。車両ごとに1回だけ形を調べる
function wdArea(M){if(M.wdA)return M.wdA;const k=M.k,cl=Math.max(.1,effClear()),P=[];let mud=WDK.mud[k];
  if(mvWheel(k)&&k!=='tri'){const T=tirePts(),fx=Math.max(...T.map(q=>q.x*FRONT));let s=0;for(const q of T){P.push([q.w*(q.x*FRONT>fx-q.R?1:WDK.back),q.R*2]);s+=q.w*q.R*2;}if(mud==null)mud=clamp(.45+.42*s/Math.max(1,T.length),.5,.9);}
  else if(k==='track'){for(const R of TK.rows||[])P.push([R.tw,Math.max(.4,TK.top||.8),1]);}
  else if(k==='tri'){for(const q of tirePts())P.push([q.w,q.R*2,1]);}
  else{const G=legGeom(),n=G.pts.length;for(let i=0;i<n;i++)P.push([(G.w[1]+G.w[2])*.35*(i<2?1:WDK.back),cl,0,Math.max(.25,cl*.28)]);if(mud==null)mud=.6;}
  const f=h=>{let a=Math.max(0,h-cl)*W;for(const[w,H,tr,up]of P){const d=Math.min(h,H);a+=w*d*(tr&&h>H*.6?1+.7*clamp((h-H*.6)/(H*.4),0,1):1)*(up?.35+.95*smooth01((h-up*.5)/up):1);}return a;};f.mud=mud==null?.6:mud;return M.wdA=f;}
// 深さ h(m)・底の泥の濃さ m の水の中で出せる速さ(km/h)。d＝坂(°) b＝でこぼこ
function wdV(M,h,m,d,b){if(m>1.5){/* 中心部の川：足回りによらず陸の半分より上げず、重い車両ほど遅い */const t=M.w,k=CTZ.slow*clamp(1-CTZ.hv*Math.log10(Math.max(2,t)/2),.5,1);return Math.min(CTZ.vmax*k/CTZ.slow,M.v(1,d||0,b||0)*k);}const v0=M.v(m>.5?4:1,d||0,b||0)*(m>.5?wdArea(M).mud:1);if(h<=.05||M.crawl)return v0;const vw=Math.cbrt(M.P(Math.max(0,d||0))*M.w/(WDK.K*wdArea(M)(h)))*Math.min(1,M.om);
  return Math.max(Math.min(v0,WDK.min2*M.om),v0/Math.cbrt(1+(v0/vw)**3));}
// いま、水のせいで何倍の速さになっているか（陸の固い地面との比）
const wdMul=()=>{const h=wdAt(VEH.x,VEH.z);if(h<=.05)return 1;const M=mvState();return clamp(wdV(M,h,wdMud(VEH.x,VEH.z))/Math.max(1,M.v(1)),.05,1);};
const wdSf=n=>SURF.findIndex((s,i)=>mvSurf(i).c===n&&Math.abs(mvSurf(i).k-1)<.05);let WDSF=null;
{const _d=mvDrive;mvDrive=function(tq,grade,rough,surf){const h=wdAt(VEH.x,VEH.z);if(h<=.05)return _d.apply(this,arguments);
  const m=wdMud(VEH.x,VEH.z);WDSF=WDSF||[Math.max(0,wdSf(1)),Math.max(0,wdSf(4))];const r=_d.call(this,tq,grade,rough,WDSF[m>.5?1:0]),M=mvState(),q=VEH._mv,v=M.v(q.c,q.d,rough,1),k=v>0?wdV(M,h,m,q.d,rough)/v:1;r.vmax*=k;q.v*=k;return r;};
 const _b=mvBurn;mvBurn=function(m,...a){return _b(m/Math.max(.25,wdMul()),...a);};
 // 工房の走りの表：足回りの違いが分かるように、深さと底ごとの速さを出す
 const _s=mvSide;mvSide=function(){let e='';try{const c=MVC,M=mvState(0),L=wdLim(),n=(h,m)=>h>L?'入れない':Math.round(wdV(M,h,m));e=`<div class="row"><span>浅い水の中の速さ（0.3m・1m・2m）</span><b>${n(.3,0)}・${n(1,0)}・${n(2,0)} km/h</b></div>`+(!wdMud.on?"":`<div class="row"><span>底が泥の水の中（0.3m）</span><b>${n(.3,1)} km/h</b></div>`);MVC=c;}catch(x){}
  return`<div class="row"><span>進める水の深さ</span><b>${wdLim().toFixed(1)} mまで</b></div>`+e+_s.apply(this,arguments);};}
// 水面より下へ、カメラを入れない
{const _t=terTop;terTop=function(x,z){const t=_t(x,z);return SKL.W!=null&&t<SKL.W&&kelSDw(x,z)<0?SKL.W:CHL.W!=null&&t<CHL.W&&chkSDw(x,z)<0?CHL.W:t;};}
// 深い水の中では、人は外へ出ない
{const _j=suJob;suJob=function(){return !SUJ&&wdLk(VEH.x,VEH.z)>1?null:_j.apply(this,arguments);};}
// しぶき：鼻先の左右と、後ろの白い泡。水の中では砂ぼこりの代わりに出す
wdSpray=dt=>{const d=wdAt(VEH.x,VEH.z);if(d<=.05)return false;const y=groundH(VEH.x,VEH.z)+d-VEH.y+.08,v=Math.min(speedNow,30),n=dt*v*4,R=Math.random;
  for(const s of[-1,1]){if(R()<n)dust.push({x:FRONT*(L/2-.2-R()*1.6),y,z:s*(W/2+R()*.7),r:.05+R()*.13,a:.55,life:.55+R()*.3,wet:y,vy:1+R()*(1.2+v*.12)});if(R()<n*.7)dust.push({x:-FRONT*(L/2+R()*1.2),y,z:s*R()*W*.55,r:.07+R()*.16,a:.3,life:.7+R()*.5,wet:y,vy:.4+R()*1.2});}return true;};
// 脚の横歩きも、水の中では同じだけ遅くする
{const _l=lwStrafe;lwStrafe=function(dt,q){return _l(dt,q*wdMul());};}
// 大きな滝の水煙（js/kel-fall.js）
{const h=huDraw;huDraw=function(sky){h(sky);if(!TC.on)kflMist(sky,worldMatrix());};}
/* ---------- 汚れた水の害 ----------
   外に出ている人と、バギー・二輪のように体が外に出る車両の乗組員は、汚れた水の中で体調が下がる。部屋のある車両の中は安全。倒れるまでは下げない */
let CTT=0;
function ctHurt(h){if(h<=0||typeof crew==='undefined'||typeof VEH==='undefined'||BUILDMODE||ctR(VEH.x,VEH.z)>CTZ.R)return;const J=typeof SUJ!=='undefined'?SUJ:null,op=ltFrame(),at=(x,z)=>ctDep(x,z)>.12?clamp((ctPol(x,z)-CTZ.safe)/(1-CTZ.safe),0,1):0;let hit=0;
  const pv=op?at(VEH.x,VEH.z):0;for(const c of crew){const o=J&&J.P.find(p=>p.c===c),p=o?o.s&&suE(o.s)>0?0:at(o.x,o.z):pv;if(p>0&&c.health>10){c.health=Math.max(10,c.health-p*CTZ.hurt*h);hit=1;}}
  if(hit&&performance.now()-CTT>9000){CTT=performance.now();toast('汚れた水をあびて、体調が下がっています。早く川から出ましょう');}}
{const _l=lifeTick;lifeTick=function(h){ctHurt(h);return _l.apply(this,arguments);};}
