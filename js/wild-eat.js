/* 荒野のカニの狩り（作者の決定 2026-12-27「全て入れてください」）。wild.js・dango.js のあとに読む
   ・カニが獲物を探す → 追う → 飛びかかる → 食べる → 満腹になると休む
   ・獲物は逃げる。スナツブは砂へもぐり、ダンゴムシは丸まって転がる
   ・獲物の群れのそばに、あとから捕食者が現れることがある（逆に、捕食者の先に獲物がいることもある）
   ・ソコヌシの親は、子どもをねらう白青のオオバサミを脚とハサミで追い払う
   試験場では狩りをしない。車両が近づくか、攻撃されると、狩りをやめて車両へ向かう */
/* eat 獲物・need 満腹になる肉(食)・see 飛び出す距離(m。砂や水にひそむ種類だけ)・vis 狩りのときだけ入る、となりの領域 */
const WLDHN={kamaashi:{eat:['sunatsubu','tsuchi'],need:3,vis:/^(E2|E11|D7|D9)$/},oobasami:{eat:['ashinaga','kana'],need:20},
 sunagakure:{eat:['ashinaga','tsuchi'],need:14,see:26,vis:/^(E1|E3|E4|E6|E10)$/},fuka:{eat:['kabe'],need:25,see:30}};
const WLDHC={far:130,rate:.6,rest:150,car:50};
const wldDs=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wldHq=(O,s)=>{O.md='walk';O.t=5;O.tg=null;O.sx=0;O.hn=0;O.ch=0;O.at=0;O.fu=Math.max(O.fu||0,s||0);O.lk=1;};
// 獲物を探す（1秒に1回）
function wldSeek(O,dt,d,mv,calm){const H=WLDHN[O.an];if(!H||(TC.on||calm)&&!AR.on||O.md!=='eat'&&O.md!=='walk')return;if((O.fu=(O.fu||0)-dt)>0||(O.lk=(O.lk||0)-dt)>0)return;O.lk=1;if(mv&&d<WLDHC.car)return;
 let b=null,m=WLDHC.far;for(const q of HU.L)if(H.eat.includes(q.an)&&!q.dead&&!q.gone&&!q.hd&&q.md!=='dig'&&!HU.L.some(o=>o!==O&&o.md==='prey'&&o.tg===q)){const e=wldDs(q,O)*(q.md==='tire'?.5:1);if(e<m){m=e;b=q;}}
 if(b){O.md='prey';O.tg=b;O.sx=0;O.ch=0;}}
// かみつく・挟む。丸まったダンゴムシは2回、ほかは1回で倒れる
function wldBite(O,T){const f=T.K.bug&&T.ps.cu>.6?.55:1.02;T.hb=(T.hb||0)+f;for(const z of['F','L','R','B','T'])T.dmg.z[z]=Math.min(T.zones[z].hp,(T.dmg.z[z]||0)+T.zones[z].hp*f);T.nr=1;if(T.hb>=1)T.pr=T.by=1;wldPuff(T,6,Math.max(.4,T.hl));if(wldDs(O,VEH)<140)bjSound(.35);}
/* 狩りの1コマ。返すのは速さ。向きは O.th に入れる */
function wldHunt(O,dt,d,mv,hurt,go){const H=WLDHN[O.an],K=O.K,A=K.atk,T=O.tg;
 if(hurt||mv&&d<(H.see?K.see:WLDHC.car)){wldHq(O);go();return 0;}
 if(!T||T.gone||T.hd||T.md==='dig'&&!T.dead||HU.L.indexOf(T)<0){wldHq(O);O.lk=.3;return 0;}
 const e=wldDs(T,O),near=O.hl+T.hl*.7;O.th=Math.atan2(T.z-O.z,T.x-O.x);O.hn=!(O.dg>.3)&&!T.dead;
 if(T.dead){// 食べる。食べ終わると残骸はなくなる
  O.at=0;O.sx=O.sx||1;if(e>near+.4)return K.walk*1.8;if(O.eT!==T){O.eT=T;O.eq=T.q;}T.left=Math.max(T.left,1);T.q-=dt*O.eq/clamp(T.K.meat*O.eq*1.3,5,45);
  if(Math.random()<dt*2)wldPuff(T,1,.3);if(T.q<=O.eq*.05){T.q=0;T.left=0;T.gone=1;O.ate=(O.ate||0)+T.K.meat*O.eq;if(O.ate>=H.need){O.ate=0;wldHq(O,WLDHC.rest);O.md='eat';O.t=14;}else{wldHq(O);O.lk=.2;}}return 0;}
 if(H.see&&!O.sx){if(e>H.see){if(O.dg>.2&&Math.random()<dt*3)wldPuff(O,2,2);return O.dg>.2?4.5:K.walk;}/* ひそんだまま近づく */O.sx=.001;O.ch=0;}
 O.ch=(O.ch||0)+dt;if(O.sx)O.sx+=dt;if(O.ch>(H.see?8:35)){wldHq(O,30);return 0;}/* 逃げられた */
 for(const q of HU.L)if(!q.K.bug&&!q.dead&&H.eat.includes(q.an)&&O.hn&&wldDs(q,O)<60){q.fr=O;q.frt=2.5;}
 const R=K.run*(H.see?O.sx<4?1.4:.85:1);O.cd-=dt;
 if(O.at>0){const b=O.at;O.at-=dt;if(b>A.t*.42&&O.at<=A.t*.42&&e<near+A.r*1.05)wldBite(O,T);if(O.at<=0)O.at=0;return e>near+A.r*.3?Math.min(R,T.v+5):0;}
 if(e<near+A.r*.8&&O.cd<=0&&O.dg<.15&&Math.abs(cbWrap(O.th-O.h))<.9){O.at=A.t;O.cd=A.t+.5;}
 return e>near+A.r*.3?R:Math.min(R,T.v);}
// 獲物が、捕食者から逃げる。返すのは速さ
function wldEsc(O,dt){const F=O.fr;if(!(O.frt>0)||!F||HU.L.indexOf(F)<0){O.md='eat';O.t=3;O.fr=null;return 0;}O.th=Math.atan2(O.z-F.z,O.x-F.x)+Math.sin(ANIMT*.7+O.side*2+O.jt*9)*.45;O.wind=Math.max(.55,O.wind-dt*.03);
 if(O.K.md==='dig'&&(O.et-=dt)<0){O.md='dig';wldPuff(O,4,.25);}return O.K.run*O.wind;}
/* ---- ソコヌシの親が、子どもを守る ---- 近づいて、脚を踏み下ろすかハサミでたたく。2回当たると、白青のオオバサミは逃げていく */
const wldChs=M=>HU.L.find(q=>q.md==='prey'&&!q.dead&&q.tg&&!q.tg.dead&&q.tg.K.rage&&(q.tg.ma===M||q.tg===M)&&wldDs(q,M)<(M.gd?280:75)/* 近づかれるまで気づかない。間に合わないこともある */);
function wldGuard(O,dt){const G=O.K.rage,sc=O.K.sc||1;if(!G)return null;
 if(O.ma){const F=HU.L.find(q=>q.md==='prey'&&q.tg===O&&!q.dead);return F&&wldDs(F,O)<200?[Math.atan2(O.z-F.z,O.x-F.x),O.K.run]:null;}// 子どもは逃げる
 if(O.sk&&O.sk.gd){const q=O.sk,F=q.gd,b=q.t/q.T;q.t+=dt;const u=q.t/q.T;
  if(u<.6){const k=Math.min(1,dt*7);q.p[0]+=(F.x-q.p[0])*k;q.p[2]+=(F.z-q.p[2])*k;const[lx,lz]=wldLoc(O,q.p[0],q.p[2]),h=q.k==='arm'?[6.6,q.s*5.8]:[q.f.J[0][0],q.f.J[0][2]],r=Math.hypot(lx-h[0],lz-h[1])||1,m=clamp(r,q.k==='arm'?24:9,q.k==='arm'?56:46)/r,X=(h[0]+(lx-h[0])*m)*sc,Z=(h[1]+(lz-h[1])*m)*sc,c=Math.cos(O.h),s=Math.sin(O.h);q.p[0]=O.x+X*c-Z*s;q.p[2]=O.z+X*s+Z*c;}
  if(b<.7&&u>=.7){const R=(q.k==='arm'?6:4)*sc,y=groundH(q.p[0],q.p[2]);for(let i=0;i<14;i++){const a=i/14*6.28,r=R*.8;CB.fx.push({x:q.p[0]+Math.cos(a)*r,y:y+.3,z:q.p[2]+Math.sin(a)*r,r:.9*sc,gr:3.4*sc,col:[.76,.64,.46],a:.55,life:1.3,max:1.3,vy:1.2});}if(wldDs(O,VEH)<500)bjSound(.7);
   if(!F.dead&&Math.hypot(F.x-q.p[0],F.z-q.p[2])<R+F.hw){F.gh=(F.gh||0)+1;F.dmg.z.T=Math.min(F.zones.T.hp*.7,(F.dmg.z.T||0)+F.zones.T.hp*.2);F.nr=1;F.at=0;F.cd=2.4;F.v*=.2;if(F.gh>1&&F.md==='prey'){F.md='esc';F.fr=O;F.frt=16;F.tg=null;toast(`${O.name}が、${F.name}を追い払いました`);}}}
  if(q.t>=q.T){O.sk=null;O.cd=G.cd*(.8+Math.random()*.6);}return[Math.atan2(F.z-O.z,F.x-O.x),0];}
 const F=wldChs(O);if(!F){O.gd=0;return null;}if(!O.gd){O.gd=1;O.cd=3+Math.random()*3;}O.cd-=dt;const e=wldDs(F,O),to=Math.atan2(F.z-O.z,F.x-O.x);
 if(O.cd<=0&&!O.sk){const[x,z]=wldLoc(O,F.x,F.z),mk=o=>{O.sk=Object.assign({t:0,T:G.t,p:[F.x,0,F.z],y:F.H*.8,gd:F},o);};let bf=null,bd=60;if(O.ft)for(const f of O.ft){const h=f.J[0],r=Math.hypot(x-h[0],z-h[2]),a=Math.abs(cbWrap(Math.atan2(z-h[2],x-h[0])-Math.atan2(f.f[2]-h[2],f.f[0]-h[0])));if(r<46&&r>9&&a<1.35&&r+a*14<bd){bd=r+a*14;bf=f;}}
  if(x>24&&x<60&&Math.abs(z)<x*.6)mk({k:'arm',s:z>=0?1:-1});else if(bf)mk({k:'leg',f:bf});}
 return[to,e>40*sc?G.v:0];}
/* ---- 狩りの相手を、あとから出す ---- */
WILD.hx=null;
{const w0=wldSpawn,ok=(k,q,x,z)=>{const w=bioW(x,z),H=WLDHN[k];return(WLDH[k](q,x,z,w)>0||!!H&&!!H.vis&&H.vis.test(q)&&(!H.see||w.dune>.2))&&Math.random()<wldPop(q,k);};
 wldSpawn=function(k,q,x,z,num){const n=w0.apply(this,arguments);WILD.hx=null;if(TC.on||JOBST.active.some(j=>j.tut)||Math.random()>WLDHC.rate)return n;
  if(WLDHN[k]){const L=WLDHN[k].eat.filter(p=>ok(p,q,x,z));if(L.length)WILD.hx={h:k,p:L[Math.random()*L.length|0],t:1,add:'p',q};}
  else if(!DGE.on){const L=Object.keys(WLDHN).filter(h=>WLDHN[h].eat.includes(k)&&ok(h,q,x,z));if(L.length)WILD.hx={h:L[Math.random()*L.length|0],p:k,t:8+Math.random()*22,add:'h',q};}return n;};
 window.wldHx=function(dt){const X=WILD.hx;if(!X)return;const B=HU.L.filter(O=>!O.dead&&O.an===(X.add==='h'?X.p:X.h));if(TC.on||SITE.cur||!B.length){WILD.hx=null;return;}if((X.t-=dt)>0)return;const nk=X.add==='h'?X.h:X.p;if(!wldReady(nk))return;const M=B[0],a0=Math.atan2(M.z-VEH.z,M.x-VEH.x),K=WLDK[nk],H=WLDHN[X.h];
  for(let i=0;i<8;i++){const a=a0+cbRnd(-1.2,1.2),r=X.add==='h'&&H.see?65:88,x=M.x+Math.cos(a)*r,z=M.z+Math.sin(a)*r;if(!wldOk(K,x,z))continue;WILD.hx=null;
   if(X.add==='p'){const S=HU.L,k0=HU.k;w0(nk,X.q,x,z);HU.L=S.concat(HU.L.filter(O=>!O.K.gi));HU.k=k0;DGE.on=false;}
   else{WILD.reg=X.q;const n=nk==='kamaashi'?2+(Math.random()*2|0):1;for(let j=0;j<n;j++){const O=huMake(nk,x+(j?cbRnd(-6,6):0),z+(j?cbRnd(-6,6):0));if(K.hide)O.dg=K.hide;O.h=a+Math.PI;O.lk=.2*j;HU.L.push(O);}WILD.reg=null;toast(H.see?`${WLDK[X.p].n}の群れのそばに、何かがひそんでいるようです`:`${K.n}が、${WLDK[X.p].n}の群れをねらっています`);}
   huPick();return;}
  X.t=3;};
 const s=cbStep;cbStep=function(dt){wldHx(dt);return s(dt);};}
