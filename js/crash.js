'use strict';
/* ==== ぶつかった傷み・宙に出る動き・レッカーと救助隊（作者の指示 2026-12-25「当たったとき耐久値を減らす」「速度を上げながら段差を下るとジャンプして、少しのダメージ」
   「崖などから落ちるときは、縁に引っかからず自由落下」「完全にひっくり返ったときは復帰できず、レッカーか救助隊を呼んで近くの都市で復帰。相応の費用」） ====
   ・当たる：正面に近いほど・速いほど傷む。浅い角度でこすって流れるだけなら、ほとんど傷まない
   ・宙に出る：地面が車体の落ちる速さより速く下がる所（段・尾根）と、車体が乗っていられない急な斜面（崖の縁）で、地面から離れて落ちる。落ちる強さは二脚のジャンプと同じ（BJK.g）
   ・着地：地面の傾きに沿って着くほど軽い（下り坂へ合わせて降りると傷まない）。高い所から落ちるほど大きく傷む
   ・動けない：完全にひっくり返った・大破・足回りが壊れた・押しても動けない、のどれか。運転のカードから、レッカー車か救助隊を呼ぶ
   数字はすべて仮。費用は js/price.js の PX.resc */
const FAK={hold:50,up:14,look:.35,min:14,v0:14,hk:.22,he:1.4,free:1.5,lk:.005,le:1.15,turn:.8,roll:.3};
const FA={on:false,y:0,vx:0,vy:0,vz:0,wp:0,wr:0,t:0,still:0,n:0,cd:0,hT:0,hF:0,st:0,ax:null,az:0,stuck:false,ask:false,last:null,msg:0};
function faReset(){Object.assign(FA,{on:false,vx:0,vy:0,vz:0,wp:0,wr:0,t:0,still:0,cd:0,hT:0,hF:0,st:0,ax:null,stuck:false,ask:false});}
// 傷みを場所ごとの割合（0〜1）で足す。前のラムは、受けた分を減らす
function faHurt(o){try{const me=cbMe();if(!me)return;const D=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}));{const k=o.F?rmSave(me,D,me.zones.F.hp*o.F):1;for(const z in o){const Q=me.zones[z];if(Q&&o[z]>0)cbHurt(me,D,z,Q.hp*o[z]*(z==='F'?k:1));}}faKeep();}catch(e){console.error(e);}}
const FAHK={step:.8,slope:.35,bump:.3,over:0},FANO=/端|不可侵|水の中|急な斜面/;
// 当たった。V＝当たった向きの速さ(km/h)、dir＝進む向き、q＝当たった側（−1・0・1）、k＝mobBlock の種類、n＝当たった物の名前
function faHit(V,dir,q,k,n){const now=performance.now();if(now-FA.hT>700)FA.hF=0;FA.hT=now;if(n&&FANO.test(n))return;
  const f1=FAK.hk*Math.pow(Math.max(0,V-FAK.v0)/60,FAK.he)*(FAHK[k]==null?1:FAHK[k]),f=f1-FA.hF;/* 当たっている間は、いちばん強かった分だけ */if(f<.004)return;FA.hF=f1;const z=dir>0?'F':'B',o={[z]:f};if(q)o[q*dir>0?'L':'R']=f*.4;if(k)o.GL=o.GR=f*.4;faHurt(o);bjSound(Math.min(1,f*5));
  if(f>.1&&now-FA.msg>2500){FA.msg=now;toast(`強くぶつかりました（${dir>0?'前':'後ろ'}の耐久 −${Math.round(f*100)}%）`);}}
// 着地の傷み。vn＝地面に向かう速さ（世界の秒速）
function faLand(vn,o){o=o||{};const h=vn*vn/(2*BJK.g),f=Math.min(1,FAK.lk*Math.pow(Math.max(0,h-FAK.free),FAK.le));if(f<.003&&!o.flip)return 0;const r={GL:f,GR:f};if(f>.02){r[o.nose?'F':'B']=f*.5;}if(o.flip){r.T=Math.min(1,f*.8+.12);r[o.side||'L']=f*.5+.06;}faHurt(r);
  const now=performance.now();if(f>.1&&now-FA.msg>2500){FA.msg=now;toast(`激しく落ちました（足回りの耐久 −${Math.round(f*100)}%）`);}return f;}
// 今の場所の地面：車体を置く高さ・前後と左右の坂（tan）
function faG(x,z){const c=Math.cos(VEH.h),s=Math.sin(VEH.h),hl=L/2,hw=W<3?Math.max(W/2,mobHalf()):W/2,g=(a,b)=>groundH(x+c*a-s*b,z+s*a+c*b),f=g(hl,0),b=g(-hl,0),p=g(0,hw),n=g(0,-hw);return{y:Math.max(g(0,0),(f+b+p+n)/4),gx:(f-b)/L,gz:(p-n)/(2*hw)};}
const faHold=()=>{const M=mvState();return Math.max(FAK.hold,Math.min(mvLeg4(M.k)?70:65,M.climb(1)+FAK.up));};
// 多脚は、登れる急な坂では、足で岩をつかんで止まっていられる（作者の指示 2026-12-28 登坂能力）。返すのは、足でつかまれる急さ(°)。ほかの足回りは0
const faGrip=()=>{const M=mvState();return mvLeg4(M.k)?M.climb(1):0;};
const faDeg=G=>Math.atan(Math.hypot(G.gx,G.gz))*57.3;
/* ---- 山の斜面ですべり落ちる（作者の指示 2026-12-30） ----
   足もとは崩れやすく、上ほどもろい。足回りで登れる坂を超えた所にいると、少しの間だけ持ちこたえ、そのあと低い方へすべり落ちる。ゆるい所まで落ちて止まる。
   坂のゆるい道筋を選べば、どの足回りでも登れる向きがある */
const MTS={lose:.3,side:5,hold:1.7,leg:2.4,v0:7,drag:.35,max:62,end:.72,to:.66,hurt:[.0006,.22]},MTSL={t:0,msg:0,n:0};
const mtGrip=(x,z)=>{const u=mtU(x,z);return u>0?1-MTS.lose*u:1;};
const mtLim=(x,z)=>{const M=mvState();return M.climb(mvSurf(surfAt(x,z)).c)*mtGrip(x,z);}; // ここで足もとが持つ坂(°)
function mtDown(G){const c=Math.cos(VEH.h),s=Math.sin(VEH.h),n=Math.hypot(G.gx,G.gz)||1;return[-(c*G.gx-s*G.gz)/n,-(s*G.gx+c*G.gz)/n];}
// 山のふもとへ向かう、いちばん下りのきつい向き（尾根の上の平らな所でも、クレーターの内側へ落とすため）
function mtInner(){const a=Math.atan2(CRT.cz-VEH.z,CRT.cx-VEH.x),g=groundH(VEH.x,VEH.z);let b=1e9,D=[Math.cos(a),Math.sin(a)];for(let i=-3;i<=3;i++){const c=Math.cos(a+i*.35),s=Math.sin(a+i*.35),h=groundH(VEH.x+c*90,VEH.z+s*90)-g+Math.abs(i)*5;if(h<b){b=h;D=[c,s];}}return D;}
// すべり落ちはじめる。v＝低い方への速さ、push＝ベニオニに突き落とされた（尾根からはじき出し、ゆるい坂でも長く落ちる）
function mtFall(v,push){const G=faG(VEH.x,VEH.z),d=push?mtInner():mtDown(G),n=Math.hypot(G.gx,G.gz)||1;Object.assign(FA,{on:true,y:VEH.y,vx:d[0]*v,vy:push?9:0,vz:d[1]*v,wp:G.gx/n*.12,wr:-G.gz/n*.3,t:0,still:0,free:1,mt:push?2:1,my:VEH.y});FA.n++;MTSL.n++;MTSL.t=0;VEH.rb=VEH.rf=0;VEH.stuck=null;faPuff(18);bjSound(.6);}
function mtSlip(){const now=performance.now(),dt=clamp((now-(MTSL.at||now))/1000,0,.1)*(timeScale||1);MTSL.at=now;if(TC.on||!mtOn(VEH.x,VEH.z)){MTSL.t=0;return false;}
  const M=mvState(),G=faG(VEH.x,VEH.z),dg=faDeg(G),lim=mtLim(VEH.x,VEH.z),k=VEH.stuck&&VEH.stuck.k==='slope'&&now-VEH.stuck.t<300?1:0,e=dg-lim-MTS.side;
  if(e<=0&&!(k&&dg>lim*.7)){MTSL.t=Math.max(0,MTSL.t-dt*1.5);return false;}MTSL.t+=dt*(1+clamp(e/8,0,1.5));if(MTSL.t>.25){if(Math.random()<dt*14)faPuff(2);if(now-MTSL.msg>7000){MTSL.msg=now;toast('足もとが崩れはじめました。坂のゆるい方へ逃げないと、すべり落ちます');}}
  if(MTSL.t<(mvLeg4(M.k)?MTS.leg:MTS.hold))return false;mtFall(MTS.v0);toast('足もとが崩れて、すべり落ちています');return true;}
// 宙に出るか。game.js の driveStep が、動いたあとに毎回呼ぶ
function faLook(){if(FA.on||VEH.tip||BJ.air||performance.now()<FA.cd)return false;FA.mt=0;if(mtSlip())return true;const now=surfAt(VEH.x,VEH.z);if(mvSurf(now).c===0&&!TC.on)return false;
  const [fx,fz]=fwdW(),v=VEH.v,G=faG(VEH.x,VEH.z),go=(vx,vy,vz)=>{Object.assign(FA,{on:true,y:VEH.y,vx,vy,vz,wp:0,wr:0,t:0,still:0});FA.n++;VEH.rb=VEH.rf=0;return true;};
  // 崖の縁：車体が乗っていられない急な斜面。低い方へすべり出し、遅いほど大きく回りながら落ちる
  const dg=faDeg(G),hd=Math.max(38,Math.min(faHold(),mobLimits().slope+21));let fall=dg>hd;const c=Math.cos(VEH.h),s=Math.sin(VEH.h),n=Math.hypot(G.gx,G.gz)||1,dx=-(c*G.gx-s*G.gz)/n,dz=-(s*G.gx+c*G.gz)/n;
  // まだ傾きかけでも、低い側のすぐ先が崖なら、縁で倒れて止まらずに落とす
  if(!fall&&dg>14){const e=Math.abs(G.gx)/n*L/2+Math.abs(G.gz)/n*W/2+4,gp=faGrip();fall=groundH(VEH.x+dx*e,VEH.z+dz*e)<groundH(VEH.x,VEH.z)-Math.max(6,e*Math.max(1.25,gp?Math.tan((gp+6)/57.3):0))&&Math.abs(v)<45;}
  if(fall){let vx=fx*v,vz=fz*v;const d=vx*dx+vz*dz,k=1-clamp(Math.hypot(vx,vz)/45,0,.85);
    if(d<5){vx+=dx*(5-d);vz+=dz*(5-d);}go(vx,0,vz);FA.wp=G.gx/n*FAK.turn*k;FA.wr=-G.gz/n*FAK.turn*k;FA.free=1;return true;}
  FA.free=0;if(Math.abs(v)<FAK.min*MVW||TC.on&&!tcIn(VEH.x+fx*v*.35,VEH.z+fz*v*.35))return false;
  const g=t=>groundH(VEH.x+fx*v*t,VEH.z+fz*v*t),g0=g(0),vy=clamp((g0-g(-.12))/.12,-40,14);
  for(const t of[.1,.2,.3])if(g(t)<g0+vy*t-BJK.g*t*t/2-FAK.look)return go(fx*v,vy,fz*v);return false;}
// 宙にいる間の動き。地面に着いたら終わり
function faStep(dt){const N=Math.max(1,Math.ceil(dt/.02));for(let i=0;i<N&&FA.on;i++)faSub(dt/N);if(!FA.on&&FA.mt){/* すべり落ちた高さの分だけ、下と横が傷む */const f=Math.min(MTS.hurt[1],Math.max(0,FA.my-VEH.y)*MTS.hurt[0]);FA.mt=0;if(f>.004)faHurt({GL:f,GR:f,[VEH.roll<0?'L':'R']:f*.6});}
  const [fx,fz]=fwdW();VEH.v=FA.on?FA.vx*fx+FA.vz*fz:VEH.v;VEH.om=0;VEH.y=Math.max(FA.y,-1e5);VEH._vp=VEH.pitch;VEH._vr=VEH.roll;VEH._sp=VEH.pitch;VEH._sr=VEH.roll;speedNow=Math.hypot(FA.vx,FA.vz);travel+=VEH.v*dt*FRONT;driving=true;}
function faSub(dt){FA.t+=dt;FA.vy-=BJK.g*dt;const nx=VEH.x+FA.vx*dt,nz=VEH.z+FA.vz*dt,G0=faG(VEH.x,VEH.z);let G=faG(nx,nz),hit;const sp=Math.hypot(FA.vx,FA.vz),[fx,fz]=fwdW();
  const f0=BJ.flt;BJ.flt=FA.y+.3;try{hit=hitRock(nx,nz,VEH.h);if(hit&&FA.y>G0.y+12&&/^(岩|残骸|残骸や岩|岩肌|崖|標識)$/.test(hit))hit=null;/* 高い所では、下の岩に当たらない */if(hit&&hitRock(VEH.x,VEH.z,VEH.h))hit=null;}finally{BJ.flt=f0;}
  // 進む先が壁（落ちながら向こう側の崖にぶつかる）
  if(hit||G.y>FA.y+2.5+sp*dt*1.2){const d=FA.vx*fx+FA.vz*fz>=0?1:-1;faHit(sp/MVW,d,0,null,hit);FA.vx*=-.12;FA.vz*=-.12;G=G0;}else{VEH.x=nx;VEH.z=nz;}
  FA.y+=FA.vy*dt;
  // 向き：勢いよく出たときは飛ぶ向きへ鼻先をそろえる。縁から転げ落ちたときは回りつづける
  if(FA.free){VEH.pitch+=FA.wp*dt;VEH.roll+=FA.wr*dt;}else{const e=Math.min(1,dt*2),v=FA.vx*fx+FA.vz*fz;VEH.pitch+=(clamp(Math.atan2(FA.vy,Math.max(12,Math.abs(v)))*.7*(v<0?-1:1),-.8,.5)*FRONT-VEH.pitch)*e;VEH.roll+=(0-VEH.roll)*e;}
  if(FA.y>G.y){FA.still=0;return;}
  const c=Math.cos(VEH.h),s=Math.sin(VEH.h),l=Math.sqrt(1+G.gx*G.gx+G.gz*G.gz),n=[-(c*G.gx-s*G.gz)/l,1/l,-(s*G.gx+c*G.gz)/l],vn=-(FA.vx*n[0]+FA.vy*n[1]+FA.vz*n[2]),dg=faDeg(G);
  // 車体の上の向きと、地面の上の向きのずれ
  const cp=Math.cos(VEH.pitch),u=[-Math.sin(VEH.pitch)*Math.cos(VEH.roll),cp*Math.cos(VEH.roll),Math.sin(VEH.roll)],th=Math.acos(clamp((-G.gx*u[0]+u[1]-G.gz*u[2])/l,-1,1))*57.3;
  const rock=!hit&&hitRock(VEH.x,VEH.z,VEH.h);FA.y=G.y;
  // 飛び出す前：縁を車体が離れるまでは、向きを保ったまま地面の上を走る
  if(!rock&&(vn<=0&&FA.t<3||!FA.free&&FA.t<FAK.roll&&vn<9&&dg<38)){if(vn>0){FA.vx+=n[0]*vn;FA.vy+=n[1]*vn;FA.vz+=n[2]*vn;}return;}
  const psh=FA.mt===2&&(FA.t<3||FA.t<16&&mtU(VEH.x,VEH.z)>MTS.to);if(psh){/* 突き落とされたら、最上部を出るまでは、平らな所でも下へ流れ続ける */const d=mtInner(),k=Math.min(1,dt*3);FA.vx+=(d[0]*42-FA.vx)*k;FA.vz+=(d[1]*42-FA.vz)*k;}
  if(FA.mt&&!rock){const v=Math.hypot(FA.vx,FA.vy,FA.vz),q=Math.max(1-MTS.drag*dt,0)*(v>MTS.max?MTS.max/v:1);FA.vx*=q;FA.vz*=q;if(FA.vy<0)FA.vy*=q;if(Math.random()<dt*20)faPuff(2);}
  const mtE=FA.mt&&mtOn(VEH.x,VEH.z)?FA.mt===2?psh?-1:13:Math.max(9,mtLim(VEH.x,VEH.z)*MTS.end):99;
  if(FA.t<(FA.mt?26:14)&&dg>Math.min(faHold(),Math.max(48,faGrip()),mtE)&&(FA.still<.5||psh)){ // 急な斜面：止まらずに、そのまますべり落ちる
    if(vn>0){if(vn>16)faLand(vn*.7,{nose:VEH.pitch<0});FA.vx+=n[0]*vn;FA.vy+=n[1]*vn;FA.vz+=n[2]*vn;}FA.still=Math.hypot(FA.vx,FA.vy,FA.vz)<2.5?FA.still+dt:0;
    if(th<70){const e=Math.min(1,dt*4);VEH.pitch+=(Math.atan(G.gx)-VEH.pitch)*e;VEH.roll+=(-Math.atan(G.gz)-VEH.roll)*e;FA.wp*=1-e;FA.wr*=1-e;}return;}
  if(rock&&FA.t<14&&!FANO.test(rock)&&/^(岩|残骸|残骸や岩|岩肌|崖|標識)$/.test(rock)){ // 岩の上に落ちた：はねて、岩の外へ出る
    if(vn>12)faLand(vn,{nose:VEH.pitch<0});const k=sp>1?Math.max(22,sp*.8)/sp:0;if(k){FA.vx*=k;FA.vz*=k;}else{FA.vx=-fx*22;FA.vz=-fz*22;}FA.vy=9;FA.y+=.05;return;}
  // 着地
  FA.on=false;FA.cd=performance.now()+60;const k=clamp(vn/40,0,1);if(vn>7){bjSound(k);faPuff(6+Math.round(16*k));}
  const flip=th>100||th>55&&vn>34,side=VEH.roll<0?'L':'R';faLand(vn,{nose:VEH.pitch<0,flip:flip||th>55,side});
  VEH.v=clamp((FA.vx*fx+FA.vz*fz)*(1-.25*k),-1e3,1e3);if(Math.abs(FA.vx*fx+FA.vz*fz)<.6*sp)VEH.v*=.6;
  if(flip){VEH.tip={s:Math.sign(VEH.roll)||1,ax:'r',over:true};VEH.v=0;toast('車両が完全にひっくり返りました。自力では起こせません');}
  else if(th>55){VEH.tip={s:Math.sign(VEH.roll)||1,ax:'r'};VEH.v=0;toast('車両が横倒しになりました。「起こす」で起こせます');}
  else MOBT.grace=Math.max(MOBT.grace||0,performance.now()+900);} // 着いた直後の揺れでは倒れない
function faPuff(n){if(!(TN.dstK>0))return;for(let k=0;k<n;k++){const a=Math.random()*6.28;dust.push({x:Math.cos(a)*(L/2+Math.random()),y:.2+Math.random()*.5,z:Math.sin(a)*(W/2+Math.random()),r:(.25+Math.random()*.5)*TN.dstR,a:TN.dstA,life:1.2+Math.random()*.5});}}
// ひっくり返ったときに、車体を地面の上に出す高さ
const faTipY=()=>{let H=4;try{const m=cbMe();H=m?m.H:4;}catch(e){}return Math.max(0,-H*Math.cos(VEH.roll));};

/* ---- 動けない車両と、レッカー車・救助隊 ---- */
// 押しているのに、6秒のあいだ車体の長さほども動けない
function faStuckTick(dt,t){if(FA.ax==null||Math.hypot(VEH.x-FA.ax,VEH.z-FA.az)>Math.max(4,L*.8)){FA.ax=VEH.x;FA.az=VEH.z;FA.st=0;if(FA.stuck){FA.stuck=false;FA.ask=false;}return;}if(t&&!DEP.busy&&!VEH.tip&&!FA.on&&!CITYUI.open&&(FA.st+=dt)>6)FA.stuck=true;}
function faNeed(){if(!DRIVE.on||TC.on||FA.on)return'';if(VEH.tip&&VEH.tip.over)return'over';if(CFG.dmg&&cbHasDmg(CFG.dmg)){const V=cbMe(),D=cbD(CFG.dmg);if(V){if(cbWreck(V,D))return'wreck';if(cbSpeedMul(V,D)<=0&&!(cbStall(D)>0))return'gear';}}return FA.stuck&&!VEH.tip?'stuck':'';}
const FANM={over:'完全にひっくり返って動けません',wreck:'大破して動けません',gear:'足回りが壊れて動けません',stuck:'はまって動けません'};
const faCity=()=>TOWNS().slice().sort((a,b)=>Math.hypot(a.x-VEH.x,a.z-VEH.z)-Math.hypot(b.x-VEH.x,b.z-VEH.z))[0];
// k＝tow レッカー車・team 救助隊
function faQuote(k,c){c=c||faCity();const P=PX.resc[k],km=Math.hypot(c.x-VEH.x,c.z-VEH.z)/1000,w=mvState().w;return{c,km,cost:BUILDMODE?0:Math.round((P.base+P.km*km+P.ton*w)*(1-guildOff('del'))/10)*10,h:Math.max(1,Math.round(P.h+P.hkm*km)),fix:P.fix};}
// 街の入口で、車両を置ける平らな場所を探す
function faSpot(c){if(c===BBL.c){const p=picW(c,0,-400);c=Object.assign(Object.create(c),{x:p[0],z:p[1]});}/* ドゥルガルは切り通しの外の坂の上へ（真ん中は塔） */if(c===URG.c){const w=mzoW(0,-40);c=Object.assign(Object.create(c),{x:w[0],z:w[1]});}/* ウリガリは街の壁の門の前へ（真ん中は家と塔） */if(c===SAR.c)c=Object.assign(Object.create(c),{x:c.p[0],z:c.p[1]});/* サッリは門の前へ（真ん中は塔） */if(c===OLM.c)c=Object.assign(Object.create(c),{x:RNT.RD[0][0],z:RNT.RD[0][1]});/* ルディナは橋のたもとへ（町の真ん中は円い畑） */const h0=VEH.h,o=[VEH.x,VEH.z];let best=null;try{for(let r=20;r<Math.max(1300,(c.r||200)+400)&&!best;r+=22)for(let i=0;i<40;i++){const a=i/40*6.2832+r*.013,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(cityDoor(x,z)?.name!==c.name)continue;
      for(const h of[a+Math.PI,a+Math.PI/2]){VEH.h=h;if(hitRock(x,z,h))continue;const G=faG(x,z);if(faDeg(G)>9)continue;const f=(d,q)=>{VEH.x=x+Math.cos(h)*d*q;VEH.z=z+Math.sin(h)*d*q;const e=!mobBlock(VEH.x,VEH.z,q*FRONT)&&!hitRock(VEH.x,VEH.z,h);VEH.x=o[0];VEH.z=o[1];return e;};if(f(3,1)||f(3,-1)){best={x,z,h};break;}}if(best)break;}}
  finally{VEH.h=h0;VEH.x=o[0];VEH.z=o[1];}return best;}
function faCall(k){const q=faQuote(k),near=TOWNS().slice().sort((a,b)=>Math.hypot(a.x-VEH.x,a.z-VEH.z)-Math.hypot(b.x-VEH.x,b.z-VEH.z));let p=null,c=null;for(const a of near){p=faSpot(a);if(p){c=a;break;}}if(!p)return toast('救助の車が近づける街が見つかりませんでした');
  const pay=Math.min(Math.floor(CR),q.cost),owe=q.cost-pay;if(q.cost){CR-=pay;saveCr();if(owe){JOBST.resc=(JOBST.resc||0)+owe;saveJobs();}}
  if(CFG.dmg){const V=cbMe(),D=cbD(CFG.dmg);if(V)for(const z of ZK){const m=V.zones[z].hp*Math.min(DMW.lim-.1/* 大破したままにしない */,1-(BUILDMODE?1:q.fix));if((D.z[z]||0)>m)D.z[z]=m;if(D.z[z]<.01)delete D.z[z];}if(V)for(const c of V.comps)if(/^(eng|cab)$/.test(c.kind)&&cbBroken(D,c))D.c[c.key]=c.hp*(1-q.fix)*.99;/* エンジンと操縦室も、動く所まで */delete D.bk;CB.ver=(CB.ver||0)+1;}
  if(CB.opp)try{cbClear();}catch(e){}
  if(!BUILDMODE)for(let i=0;i<q.h;i++){gameMin+=60;lifeTick(1);}
  faReset();DPAD.clear();Object.assign(VEH,{x:p.x,z:p.z,h:p.h,v:0,om:0,pitch:0,roll:0,tip:null,stuck:null,rb:0,rf:0,_sp:0,_sr:0,_vp:0,_vr:0});VEH.y=groundH(p.x,p.z);MOBT.grace=performance.now()+3000;recenterTerrain();setDriveCam();changed(false);save();crewSave();saveInv();openCity(c);
  toast(`${k==='tow'?'レッカー車':'救助隊'}が${c.name}まで運びました${q.cost?`（${pay} Cr${owe?`。足りない${owe} Crは、配送ギルドが立て替えました`:''}）`:''}。${CFG.dmg&&cbHasDmg(CFG.dmg)?'応急の直しだけなので、「修理」で直してください':''}`);}
{const _h=mobHud;mobHud=function(){const n=faNeed();document.body.classList.toggle('fahelp',!!n);if(!n){FA.ask=false;return VEH.tip||!FA.on?_h():'';}const B=(a,t)=>`<button data-resc="${a}" style="pointer-events:auto;min-height:44px;padding:6px 14px;margin:6px 8px 0 0;font-size:14px;line-height:1.4">${t}</button>`;let s=`<span style="color:${n==='stuck'?'#f0c060':'#ff8060'}">⚠ ${FANM[n]}</span><br>`;
  if(!FA.ask)return s+B('ask',n==='stuck'?'救助を頼む':'救助を呼ぶ');const T=q=>q.cost?q.cost.toLocaleString()+' Cr':'無料',a=faQuote('tow'),b=faQuote('team');
  return s+`<span style="font-size:14px">${a.c.name}まで運んでもらう</span><br>`+B('tow',`レッカー車　<b>${T(a)}</b><br><small style="font-size:12px">${a.h}時間・動ける所まで直す</small>`)+B('team',`救助隊　<b>${T(b)}</b><br><small style="font-size:12px">${b.h}時間・半分ほどまで直す</small>`)+B('no','やめる')+(a.cost>CR?'<br><span style="font-size:12px">足りない分は、配送ギルドが立て替えます</span>':'');};}
{const _r=mobRight;mobRight=function(){if(VEH.tip&&VEH.tip.over&&!TC.on)return;return _r.apply(this,arguments);};}
document.getElementById('drivehud').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-resc]');if(!b||!faNeed())return;const k=b.dataset.resc;if(k==='ask')FA.ask=true;else if(k==='no')FA.ask=false;else faCall(k);DRIVE.hudT=5;});
{const _s=startDrive;startDrive=function(){if(!DRIVE.on)faReset();return _s.apply(this,arguments);};}
{const _s=stopDrive;stopDrive=function(){if(FA.on){VEH.y=groundH(VEH.x,VEH.z);VEH.pitch=VEH.roll=0;}faReset();const r=_s.apply(this,arguments);if(DKP.sd){DKP.sd=0;try{calcStats();renderSide();renderLvBar();}catch(e){}}return r;};}
{const _v=vehUiReset;vehUiReset=function(){faReset();if(VEH.tip&&VEH.tip.over)VEH.tip=null;return _v.apply(this,arguments);};}
/* スマホの横画面では、救助の札をコントローラーの右へよける */
{const st=document.createElement('style');st.textContent='body.short.fahelp:not(.tst) #hudCards{left:calc(228px + env(safe-area-inset-left));right:auto;transform:none;max-width:calc(100vw - 350px)}';document.head.appendChild(st);}
