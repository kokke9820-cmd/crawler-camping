'use strict';
/* ==== 人の武器と、外で襲われること（作者の仕様と決定 2026-12-26） ====
   ・武器は 刃物・銃・大型の銃 の3つ。形はスーツのイラストから外した剣と銃（10着目の剣と丸い弾倉の銃、8着目の銃剣付きの長い銃）
   ・スーツを着て武器を持った人だけが、外で攻撃できる。性能と値段は js/price.js の PX.arm：d 1回の威力・t 間の秒・r 届く距離m・mm 貫く厚さ・cr 値段
   ・外の作業中に襲ってくる生き物は、車両より近くに人がいれば、人をねらう。武器を持つ人は手を止めて応戦する
   ・襲われる、危険な地域にさらされると、体調と気分が下がる。0になると倒れる（js/out-down.js）
   持ち物は、スーツと同じ所の A に {u 番号, t 種類, w 持つ人の番号} で入れる */
const oaL=()=>{const D=suD();return D&&D.A||[];},oaOf=c=>oaL().find(a=>a.w===suKey(c))||null;
function oaBuy(t){const A=PX.arm[t];if(!BUILDMODE){if(CR<A.cr)return null;CR-=A.cr;saveCr();}const D=suD(1),a={u:D.n++,t:+t,w:null};(D.A||(D.A=[])).push(a);suSave();return a;}
const oaSellP=a=>Math.round(PX.arm[a.t].cr*PX.suitX.sell);
function oaSell(a){const D=suD();if(!D||!oaL().includes(a))return;D.A=D.A.filter(q=>q!==a);if(!BUILDMODE){CR+=oaSellP(a);saveCr();}suSave();}
function oaTake(c,a){suSync();for(const q of oaL())if(q.w===c.id)q.w=null;if(a)a.w=c.id;suSave();}
// いなくなった人の分は、持ち物に戻す
{const _s=suSync;suSync=()=>{_s();for(const a of oaL())if(a.w!=null&&!suHas(a.w))a.w=null;};const _d=dismissCrew;dismissCrew=function(c){const a=oaOf(c);if(a){a.w=null;suSave();}return _d.apply(this,arguments);};}
/* ---- 形 ---- 握る所が原点、先が +x、上が +y（m） */
const OAM={};
function oaParts(t){const st=hx('#5d6b7a'),dk=hx('#39434e'),bl=hx('#c3cbd0'),go=hx('#b8963f'),gr=hx('#4a3a4c'),T=(P,c,s)=>huTube(P,s||10,2,()=>c),B=(x0,y0,x1,y1,w,c)=>boxPart(x0,y0,-w,x1,y1,w,c,{top:c.map(v=>Math.min(255,v*1.14))}),R=(x,y,r,z,c)=>huTube([[x,y,-z-.004,.004,.004],[x,y,-z,r,r],[x,y,z,r,r],[x,y,z+.004,.004,.004]],14,1,()=>c);
  if(t===1){const F=[T([[-.13,0,0,.026,.022],[-.1,0,0,.018,.015],[.07,0,0,.019,.016],[.1,0,0,.022,.018]],gr),T([[-.17,0,0,.004,.004],[-.155,0,0,.027,.025],[-.13,0,0,.027,.024]],go),T([[.1,-.06,0,.006,.012],[.105,-.03,0,.012,.03],[.105,.03,0,.012,.03],[.1,.075,0,.006,.012]],go),T([[.1,-.055,0,.008,.012],[.03,-.1,0,.008,.012],[-.07,-.095,0,.008,.012],[-.145,-.02,0,.008,.012]],go,8)],P=[];
    for(let i=0;i<=9;i++){const u=i/9;P.push([.1+u*.98,-.085*u*u+.012,0,i>8?.003:i>7?.02:.036-.01*u,i>8?.002:.0065-.0025*u]);}F.push(huTube(P,8,2,(p,u,ny)=>ny<-.3?bl.map(v=>Math.min(255,v*1.15)):bl));return F;}
  if(t===2)return[T([[-.035,-.15,0,.02,.02],[-.025,-.13,0,.03,.021],[.0,-.02,0,.026,.02],[.005,.03,0,.026,.02]],dk),B(-.09,.02,.3,.1,.028,st),B(-.06,.1,.27,.118,.014,dk),T([[-.09,.06,0,.034,.026],[-.2,.045,0,.026,.02],[-.29,.02,0,.045,.02],[-.31,.015,0,.045,.018]],st),R(.17,-.045,.082,.036,st),R(.17,-.045,.05,.044,dk),B(.14,-.0,.2,.03,.022,dk),T([[.3,.066,0,.026,.026],[.33,.066,0,.02,.02],[.5,.066,0,.019,.019],[.52,.066,0,.024,.024],[.57,.066,0,.024,.024],[.575,.066,0,.008,.008]],dk),T([[.3,.03,0,.01,.01],[.46,.03,0,.01,.01]],st),B(.5,.09,.515,.115,.006,dk),T([[.03,-.0,0,.005,.007],[.05,-.045,0,.005,.007],[.085,-.045,0,.005,.007],[.1,.015,0,.005,.007]],dk,6)];
  // 大型の銃：太い機関部・上の照準・横に並ぶ筒・先に銃剣
  const F=[T([[-.04,-.16,0,.02,.02],[-.03,-.14,0,.032,.023],[0,-.01,0,.03,.024]],dk),B(-.14,.0,.34,.125,.036,st),B(-.08,.125,.22,.145,.018,dk),T([[-.14,.07,0,.052,.034],[-.27,.05,0,.036,.028],[-.4,.015,0,.07,.027],[-.45,.0,0,.072,.026]],st),T([[.02,.185,0,.02,.02],[.03,.185,0,.032,.032],[.1,.185,0,.026,.026],[.2,.185,0,.026,.026],[.27,.185,0,.036,.036],[.275,.185,0,.026,.026]],dk,12),B(.05,.14,.08,.17,.012,dk),B(.19,.14,.22,.17,.012,dk),
    T([[.34,.075,0,.04,.034],[.4,.075,0,.034,.03],[.62,.075,0,.034,.03],[.66,.075,0,.03,.028]],st),T([[.64,.085,0,.02,.02],[.88,.085,0,.019,.019],[.89,.085,0,.03,.03],[.98,.085,0,.03,.03],[.985,.085,0,.012,.012]],dk),T([[.34,.03,0,.012,.012],[.8,.035,0,.011,.011]],dk,8),B(.76,.02,.8,.1,.014,st)];
  for(const z of[-.04,.04])F.push(T([[.4,-.03,z,.02,.02],[.41,-.03,z,.036,.036],[.45,-.03,z,.036,.036],[.455,-.03,z,.029,.029],[.55,-.03,z,.029,.029],[.555,-.03,z,.036,.036],[.6,-.03,z,.036,.036],[.61,-.03,z,.02,.02]],dk,12));
  for(let i=0;i<4;i++)F.push(B(.42+i*.055,.1,.445+i*.055,.118,.02,dk));
  F.push(huTube([[.78,.03,0,.016,.012],[.84,.03,0,.03,.01],[.88,.03,0,.034,.009],[1.12,.025,0,.029,.007],[1.27,.018,0,.017,.005],[1.35,.012,0,.003,.002]],8,2,()=>bl),T([[.03,-.02,0,.006,.008],[.055,-.07,0,.006,.008],[.095,-.07,0,.006,.008],[.11,-.0,0,.006,.008]],dk,6));return F;}
const oaMesh=t=>OAM[t]||(OAM[t]=fillMesh(mkMesh(),oaParts(t),{}));
/* 一覧の絵：同じ形を横から見て、2Dで描く */
const OAI={};
function oaImg(t){if(OAI[t])return OAI[t];const cv=document.createElement('canvas'),W0=cv.width=240,H0=cv.height=96,g=cv.getContext('2d'),F=oaParts(t).flatMap(p=>p.faces),V=F.flatMap(f=>f.v),b=[0,1].map(k=>[Math.min(...V.map(v=>v[k])),Math.max(...V.map(v=>v[k]))]),sc=Math.min((W0-14)/(b[0][1]-b[0][0]),(H0-12)/(b[1][1]-b[1][0])),X=v=>W0/2+(v[0]-(b[0][0]+b[0][1])/2)*sc,Y=v=>H0/2-(v[1]-(b[1][0]+b[1][1])/2)*sc;
  const S=F.map(f=>{const[a,c,d]=f.v,u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=norm([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);return[f,f.v.reduce((s,v)=>s+v[2],0)/f.v.length,Math.abs(n[2])*.45+.55+(f.fc?0:0),f.v.reduce((s,v)=>s+v[1],0)/f.v.length];}).sort((a,b)=>a[1]-b[1]);
  const P=f=>{g.beginPath();f.v.forEach((v,i)=>i?g.lineTo(X(v),Y(v)):g.moveTo(X(v),Y(v)));g.closePath();};g.lineJoin='round';g.strokeStyle='#14100c';g.lineWidth=5;for(const[f]of S){P(f);g.stroke();}
  for(const[f,,l]of S){const c=f.c||f.col||[120,120,120],q=(Array.isArray(c)?c:hx(c)).map(v=>v<=1&&v>0?v*255:v);g.fillStyle=g.strokeStyle=`rgb(${q.map(v=>Math.min(255,Math.round(v*l*1.25))).join()})`;g.lineWidth=.7;P(f);g.fill();g.stroke();}return OAI[t]=cv.toDataURL();}
/* ---- 持つ姿 ---- p.kd に aim（銃を構える）・slash（切る）を足す。腕は今の姿勢の上から置き直す */
{const _p=suPose;suPose=function(k,p){const kd=p&&p.kind;if(kd!=='aim'&&kd!=='slash')return _p.apply(this,arguments);const M=_p.call(this,k,{kind:'ready',ph:p.ph}),J=SUA[k].J,ag=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]),az=(a,b)=>Math.atan2(b[2]-a[2],a[1]-b[1]),u=clamp(p.ak==null?1:p.ak,0,1);
  // 切る：u 0→.3 で振り上げ、.3→.55 で振り下ろし、あとは戻す
  const w=u<.3?smooth(u/.3):u<.55?1-1.25*smooth((u-.3)/.25):-.25+.25*smooth((u-.55)/.45),kick=kd==='aim'?Math.max(0,1-u*5)*.12:0;
  for(const e of['R','L']){const sd=e==='R'?1:-1,sh=J['sh'+e],el=J['el'+e],wr=J['wr'+e],s0=ag(sh,el),f0=ag(el,wr),a0=az(sh,el)*sd;let a,l,ab;if(kd==='aim'){a=e==='R'?.12-kick:.62-kick;l=e==='R'?1.42:.86;ab=e==='R'?.16:-.3;}else if(e==='R'){a=.75+1.35*w;l=.55+.5*Math.max(0,w);ab=.16;}else{a=.35-.3*w;l=1;ab=.3;}
    const A=suX(M.to,suAt(sh,suX(suRx(-(ab-a0)*sd),suRz(a-s0)))),F=suX(A,suAt(el,suRz(l+s0-f0)));M['ua'+e]=A;M['fa'+e]=M['ha'+e]=F;if(e==='R')M.fw=a+l;}
  return M;};}
// 手の中の武器の行列。人の体から見た場所（前が +x）
function oaMat(k,PO,kd,t){const J=SUA[k].J,w=J.wrR,e=J.elR,d=norm([w[0]-e[0],w[1]-e[1],w[2]-e[2]]),h=[w[0]+d[0]*.1,w[1]+d[1]*.1,w[2]+d[2]*.1],H=suPt(PO.haR||PO.all,h);
  const a=kd==='aim'?Math.PI/2:kd==='slash'?PO.fw+.75:kd==='walk'||kd==='stand'?t===1?.95:t===3?2.45:.55:null;
  if(a==null){/* 手がふさがっているときは、背中に斜めに下げる */const q=suPt(PO.to||PO.all,[J.wa[0]-.42,J.wa[1]+.42,J.wa[2]+.12]);return suX(M4.tr(...q),suRx(.45),suRz(-Math.PI/2));}
  return suX(M4.tr(...H),suRz(a-Math.PI/2));}
function oaDraw(WM,base,k,PO,kd,t){drawMesh(oaMesh(t),suX(WM,base,oaMat(k,PO,kd,t)),{});}
/* ---- 戦う ---- */
const oaCan=c=>{const s=suOf(c),a=oaOf(c);return s&&a&&suE(s)>0?a:null;}; // スーツと武器がそろった人の武器
const oaR=O=>Math.max(O.hl,O.hw)*1.25,oaD=(O,p)=>Math.max(0,Math.hypot(O.x-p.x,O.z-p.z)-oaR(O)); // 体の大きさと、体のふちから人まで
let oaBar=()=>false; // 間に基地の壁があるか（js/base-wall.js）
// 相手：頼まれた獲物か、襲ってくる生き物のうち、届く所の一番近い物
function oaFoe(p,A,O){if(O&&!O.dead&&HU.L.indexOf(O)>=0&&oaD(O,p)<A.r&&!(O.dg>.3)&&(p.up||!oaBar(p.x,p.z,O.x,O.z)))return O;let b=A.r,r=null;for(const q of HU.L)if(!q.dead&&!q.gone&&!q.K.gi&&q.md==='hunt'&&!(q.dg>.3)){const d=oaD(q,p);if(d<b&&(p.up||!oaBar(p.x,p.z,q.x,q.z))){b=d;r=q;}}return r;}
// 1人の1コマ。戦っている間は true（作業の手は止まる）
function oaAct(p,dt,O){const a=p.s&&oaCan(p.c);p.fi=0;if(!a)return false;const A=PX.arm[a.t],F=oaFoe(p,A,O);p.wc=Math.max(0,(p.wc||0)-dt);if(!F){p.ak=null;return false;}
  const w=Math.atan2(F.z-p.z,F.x-p.x),bl=a.t===1,q=suP(p.s).p;p.h+=clamp(cbWrap(w-p.h),-7*dt,7*dt);p.fi=1;p.kd=bl?'slash':'aim';p.ak=clamp((p.ak==null?1:p.ak)+dt/(bl?.75:.6),0,1);
  if(p.wc<=0&&Math.abs(cbWrap(w-p.h))<.35){p.wc=A.t*(.9+Math.random()*.2);p.ak=0;p.hw=bl?.33:0;p.hf=F;}
  if(p.hf&&(p.hw-=dt)<=0){const G=p.hf;p.hf=null;if(!G.dead){const miss=!bl&&Math.random()>1-.4*clamp(oaD(G,p)/A.r,0,1);oaFx(p,G,a.t);if(!miss)oaHit(G,p,A,bl?.55+.15*q:1);}}return true;}
function oaHit(G,p,A,k){const l=cbToL({x:G.x,y:G.y,z:G.z,h:G.h},[p.x,0,p.z]),z=Math.abs(l[0])/G.hl>Math.abs(l[2])/Math.max(.1,G.hw)?l[0]>0?'F':'B':l[2]>0?'R':'L',Z=z==='F'&&Math.random()>DMX.mel?(l[2]>0?'R':'L'):G.zones[z]?z:'F',mm=Math.max(.5,cbPlate(G,G.dmg,Z).mm),pr=A.mm*(k<1.4?k:1.4);cbHurt(G,G.dmg,Z,A.d*k*(pr>=mm?1:Math.max(.12,pr/mm*.6))*(.85+Math.random()*.3));}
function oaFx(p,G,t){const c=Math.cos(p.h),n=Math.sin(p.h),y=p.up||groundH(p.x,p.z),gx=G.x-c*G.hl*.6,gz=G.z-n*G.hl*.6,gy=G.y+G.H*.55;if(t>1){const L=t===3?1.35:.95,m=[p.x+c*L-n*.3,y+1.36,p.z+n*L+c*.3],s=t===3?1.6:1;CB.fx.push({x:m[0],y:m[1],z:m[2],r:.09*s,gr:2.2*s,col:[1,.82,.45],a:1,life:.08,max:.08,add:1});
    const d=Math.hypot(gx-m[0],gy-m[1],gz-m[2]),N=Math.min(10,Math.ceil(d/2.2));for(let i=1;i<=N;i++){const u=i/N;CB.fx.push({x:m[0]+(gx-m[0])*u,y:m[1]+(gy-m[1])*u,z:m[2]+(gz-m[2])*u,r:.035*s,gr:.1,col:[1,.86,.55],a:.8,life:.05+.05*u,max:.1,add:1});}bjSound(t===3?.9:.35);}
  for(let i=0;i<3;i++)CB.fx.push({x:gx+cbRnd(-.2,.2),y:gy+cbRnd(-.2,.2),z:gz+cbRnd(-.2,.2),r:.1,gr:1.1,col:[.72,.62,.5],a:.5,life:.45,max:.45,vy:.6});}
/* ---- 襲われる ---- 生き物から見て、車両より近い外の人。js/wild.js の wldStep が使う */
// 外にいて襲われうる人。荒野の基地の人は js/base-out.js が足す
let oaPs=()=>SUJ?SUJ.P:[];
function oaNear(O){if(TC.on||O.K.gi)return null;let b=null,bd=1e9;for(const p of oaPs()){const d=Math.hypot(p.x-O.x,p.z-O.z);if(d<bd){bd=d;b=p;}}return b&&bd<wldBox(O).d+1?{p:b,d:bd}:null;}
// 生き物が人に重ならないように、体のふちの少し外で止める
function oaPush(O){if(O.dead||O.gone||O.K.gi||O.dg>.3)return;for(const p of oaPs()){const x=O.x-p.x,z=O.z-p.z,d=Math.hypot(x,z)||.01,m=oaR(O)+.9;if(d<m){O.x=p.x+x/d*m;O.z=p.z+z/d*m;O.v*=.5;}}}
const OAW={t:0};
function oaBite(p,O){if(!oaPs().includes(p))return;const c=p.c,g=p.s&&suE(p.s)>0?suP(p.s).g:0,h0=c.health;c.health=Math.max(0,h0-O.K.atk.d*PX.suitX.bite*(1-.15*g));c.mood=Math.max(0,c.mood-PX.suitX.fear*(1-.1*g));CB.fx.push({x:p.x,y:groundH(p.x,p.z)+1.2,z:p.z,r:.3,gr:1.5,col:[1,.8,.45],a:.9,life:.22,max:.22,add:1});bjSound(.5);
  if(c.health<1)return;/* 倒れる（js/out-down.js） */if(p.bs){bsBit(p,O);return;}if(c.health<PX.suitX.back&&!p.out&&SUJ.k!=='save'){p.out=1;toast(`${c.name}がけがをして、車両へ戻ります`);if(SUJ.P.every(q=>q.out))owBack('');}
  else if(performance.now()-OAW.t>8000){OAW.t=performance.now();toast(`${c.name}が${O.name}に襲われています。${SUJ.P.some(q=>oaCan(q.c)&&!q.out)?'武器を持つ人が応戦しています':'印を押すと、車両へ戻ります'}`);}}
