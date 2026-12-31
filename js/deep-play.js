'use strict';
/* ==== クラーゾの大空洞：入る・走る・戻る（作者の決定 2026-12-28） ====
   荒野の上に重ねず、走行試験の場所を借りて、地面・壁・空・カメラ・弾の当たりを、空洞にいる間だけ取り替える。DPZ.on が消えると、どれも元の働きに戻る
   車両の制限：長さ12×幅4マス・高さ5.5m・45tまで（採掘装備と武器と重さの釣り合いを考えて組ませるため。作者の決定） */
const DPL={L:12,W:4,H:5.5,t:45};
// 入れない理由。入れるときは空
function dpWhy(){const m=cbMe(),H=m?m.H:0,t=STATS.weight||0,A=[];if(L>DPL.L)A.push(`長さ${L}マス（${DPL.L}まで）`);if(W>DPL.W)A.push(`幅${W}マス（${DPL.W}まで）`);if(H>DPL.H+.02)A.push(`高さ${H.toFixed(1)}m（${DPL.H}mまで）`);if(t>DPL.t)A.push(`重さ${Math.round(t)}t（${DPL.t}tまで）`);return A.join('・');}
/* 旅の中で入ったとき（js/klazo-deep.js）は、DPZ.st にこれまでの調べの記録 {box,hall,crack,won,ore} が入る。走行試験からは null */
let dpNote=()=>{};
const DPA={start:[22,0,'古い坑道'],hall:[104,0,'柱の間'],boss:[291,-9,'結晶の大広間']}; // 始める所
function dpPut(k){const[u,v]=DPA[k],p=dpW(u,v);VEH.x=p[0];VEH.z=p[1];VEH.h=FRONT>0?0:Math.PI;VEH.v=0;VEH.om=0;VEH.pitch=VEH.roll=0;VEH.tip=null;VEH.stuck=null;VEH.y=dpY(VEH.x,VEH.z);if(k==='boss'||DPZ.st&&DPZ.st.crack)DPZ.door=1;DPZ.at=k;}
function dpEnter(k='start'){const why=dpWhy();if(why){toast(`この車両は大空洞に入れません：${why}`);if(TC.on)tcPanel();return false;}
 const go=()=>{TRUN.busy=true;try{if(DPZ.on)dpLeave();if(DRIVE.on){TC.on=false;stopDrive();}tcLoc();}finally{TRUN.busy=false;}if(CITYUI.open)closeCity();if(!BUILDMODE)tcKeep();
  DPZ.sv={loc:TC.loc,LEN:TC.LEN,WID:TC.WID};DPZ.x0=TC.loc.x0;DPZ.z0=TC.loc.z0+DPZ.WID/2;TC.LEN=DPZ.LEN;TC.WID=DPZ.WID;TC.loc={x0:DPZ.x0,z0:DPZ.z0-DPZ.WID/2};TC.kind='deep';TC.mv=null;DPZ.door=0;DPZ.on=true;
  dpPut(k);dpReset();TER.dirty=true;startDrive();TC.on=true;CB.on=true;CB.dodge=false;MMAP.T.clear();tcPanel();cbPanel();
  toast(k==='boss'?'結晶の大広間の手前です。奥に、何かがいます':k==='hall'?'柱の間に入りました':'大空洞の、いちばん上の古い坑道に着きました。奥へ進めます');};
 if(DPZ.ok){go();return true;}if(DPZ.bld)return true;
 // 岩の形は、画面が固まらないよう少しずつ作る（iPad で長く止まると、開き直しになるため）
 const G=dpBuild(),on=DRIVE.on;let pc=-1;DPZ.bld=true;const step=()=>{let q;try{const t=performance.now();do q=G.next();while(!q.done&&performance.now()-t<24);}catch(e){DPZ.bld=false;dpFree();console.error('大空洞を作れません',e);toast('大空洞を作れませんでした');return;}
  if(DRIVE.on!==on||!BUILDMODE&&!CITYUI.open||dpWhy()){DPZ.bld=false;dpFree();return;}/* 待っている間に、ほかのことを始めた */
  if(q.done){DPZ.bld=false;go();return;}const n=Math.floor(q.value*10)*10;if(n!==pc){pc=n;toast(`大空洞を用意しています… ${n}%`);}setTimeout(step,0);};setTimeout(step,30);return true;}
function dpLeave(){if(!DPZ.on)return;dpStack(1);DPZ.on=false;const s=DPZ.sv;TC.loc=s.loc;TC.LEN=s.LEN;TC.WID=s.WID;if(TC.kind==='deep')TC.kind='run';if(TC.P){/* やめたときは、試験の前にいた所へもう戻っている（js/course.js の tcBack） */VEH.x=s.loc.x0+s.LEN/2;VEH.z=s.loc.z0+s.WID/2;}VEH.y=groundH(VEH.x,VEH.z);HU.L=[];HU.tc=null;CB.on=false;CB.dodge=true;cbClear();cbPanel();dpFree();LAND.dirty=1;LAND.vk=null;TER.dirty=true;CAMUP=0;CAMK=1;MMAP.T.clear();GM.rocks=null;try{recenterTerrain();}catch(e){}}
let dpReset=()=>{DPZ.rk=[];DPZ.pt=[];DPZ.stake=null;for(const p of DPP)p.hp=1;};
{const _t=tcStart;tcStart=function(){if(DPZ.on)dpLeave();return _t.apply(this,arguments);};}
{const _s=stopDrive;stopDrive=function(){const on=DPZ.on;if(on)dpLeave();return _s.apply(this,arguments);};}
/* ---- 地面・壁 ---- */
{const _g=groundH;groundH=function(x,z){return DPZ.on?dpY(x,z):_g(x,z);};const _s=surfAt;surfAt=function(x,z){return DPZ.on?0:_s(x,z);};const _r=rocksNear;rocksNear=function(){return DPZ.on?[]:_r.apply(this,arguments);};const _b=buildTerrainArrays;buildTerrainArrays=function(){return DPZ.on?new Float32Array(0):_b.apply(this,arguments);};const _m=markParts;markParts=function(){return DPZ.on?[]:_m.apply(this,arguments);};}
// 車両のふちを、足もと・胴・屋根の3つの高さで調べる
let DPHT=0;
{const _h=hitRock;hitRock=function(x,z,h){if(!DPZ.on)return _h.apply(this,arguments);const a=h==null?VEH.h||0:h,c=Math.cos(a),s=Math.sin(a),[hl,hw]=vehHalf(),H=DPHT||(DPHT=(cbMe()||{H:4}).H),n=Math.ceil(hl/1.3),T=(p,q)=>{const X=x+c*p-s*q,Z=z+s*p+c*q,y=dpY(X,Z);return dpD(X,y+1.3,Z)<.12||dpD(X,y+H*.55,Z)<.1||dpD(X,y+H*.92,Z)<.05;};
  for(let i=-n;i<=n;i++){const p=hl*i/n;if(T(p,hw)||T(p,-hw)||Math.abs(i)===n&&T(p,0))return DPZ.door<1&&Math.abs(x+c*p-DPZ.x0-DPDOOR.u)<4?'石の扉':'岩の壁';}return null;};
 const _b=buildVehicle;buildVehicle=function(){DPHT=0;return _b.apply(this,arguments);};}
{const _d=cbDodgeInput;cbDodgeInput=function(){return DPZ.on?null:_d.apply(this,arguments);};}
/* ---- 空・光・カメラ ---- */
{const _w=wxSky;wxSky=function(sky){if(!DPZ.on)return _w(sky);WX.nt=1;WX.fl=0;NIGHT=1;return Object.assign({},sky,{top:[9,9,13],hor:[14,14,19],gnd:[12,12,15],light:[.5,.5,.56],hz:[13,13,18],hzk:1});};}
{const _l=ldLight0;ldLight0=function(){if(!DPZ.on)return _l();const g=smooth01((VEH.x-DPZ.x0-285)/40);LAND.shk=1;LAND.amb=lerp3([.34,.31,.29],[.33,.31,.40],g);LAND.sc=lerp3([.58,.48,.36],[.52,.48,.56],g);LAND.air=[150,1.6,.2,0];LAND.sun=norm([-.5,.95,.32]);LDC=ldRot(LAND.sun);};
 const _w=landWork;landWork=function(){const g=LAND.G[0];if(DPZ.on){if(!g.live)g.live=DPZ.lv=[VEH.x,VEH.z,LAND.G[0].S*2];return 0;}/* 荒野の地面をまだ作っていないときの、仮の値 */if(DPZ.lv){if(g.live===DPZ.lv)g.live=null;DPZ.lv=null;}return _w.apply(this,arguments);};const _t=landTerrain;landTerrain=function(){return DPZ.on?0:_t.apply(this,arguments);};
 const _c=ldCast;ldCast=function(v,t,c){if(!DPZ.on)return _c(v,t,c);gl.bindFramebuffer(gl.FRAMEBUFFER,t.b);gl.viewport(0,0,t.N,t.N);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);};
 const _k=courseDraw;courseDraw=function(WM){return DPZ.on?dpDraw(WM):_k(WM);};const _h=hsDraw;hsDraw=function(){return DPZ.on?0:_h.apply(this,arguments);};
 const _g=glFrame;glFrame=function(){if(!DPZ.on)return _g.apply(this,arguments);const d=MAP.draws,c=MAP.cities,s=MAP.sites;MAP.draws=[];try{return _g.apply(this,arguments);}finally{MAP.draws=d;}};
 const _s=sitesNear;sitesNear=function(){return DPZ.on?[]:_s.apply(this,arguments);};}
// カメラ：車両から目へ線を引き、岩の手前で止める。天井につかえるときは、低い角度へ下げて距離を保つ
const DPC={k:1,y:1};
{const _c=camClear;camClear=function(){if(!DPZ.on)return _c();const mn=DPZ.J&&DPZ.J.cam;if(mn){/* 人を追うとき：細い割れ目でも、岩の中へ入らない */const t=[cam.tx,cam.ty,cam.tz],A=dpWld(t),d=wldV(eye,t),m=Math.hypot(...d)||1,w=wldV(dpWld(t.map((v,i)=>v+d[i]/m)),A),q=dpRay(A,w,m,.45),k=q?clamp((Math.hypot(...wldV(q,A))-.35)/m,.2,1):1;eye=t.map((v,i)=>v+d[i]*k);return;}const t=[cam.tx,Math.max(cam.ty,3.2),cam.tz],d0=wldV(eye,t),A=dpWld(t),pr=k=>{const e=[d0[0],d0[1]*k,d0[2]],m=Math.hypot(...e)||1,b=dpWld(t.map((v,i)=>v+e[i]/m)),w=wldV(b,A),q=dpRay(A,w,m,1.1);return clamp(((q?Math.hypot(...wldV(q,A)):m)-1.1)/m,.12,1);};
  /* 曲がった坑道で後ろがつかえるときは、左右に少し回して、広く見える向きを探す */if((DPC.f=((DPC.f||0)+1)%4)===0||DPC.t0!==DPZ.sv){let ba=0,b0=pr(.6);if(b0<.75)for(const a of[.3,-.3,.6,-.6,.95,-.95]){const c=Math.cos(a),s=Math.sin(a),x=d0[0],z=d0[2];d0[0]=x*c-z*s;d0[2]=x*s+z*c;const k=pr(.6)-Math.abs(a)*.12;d0[0]=x;d0[2]=z;if(k>b0+.08){b0=k;ba=a;}}DPC.ag=ba;}
  DPC.a=(DPC.a||0)+((DPC.ag||0)-(DPC.a||0))*(THUMBING||DPC.t0!==DPZ.sv?1:.05);{const c=Math.cos(DPC.a),s=Math.sin(DPC.a),x=d0[0],z=d0[2];d0[0]=x*c-z*s;d0[2]=x*s+z*c;}
  let by=1,bk=pr(1);if(bk<.97)for(const y of[.8,.62,.46,.32,.2]){const k=pr(y);if(k*(.55+.45*y)>bk*(.55+.45*by)+.02){by=y;bk=k;}}
  const n=THUMBING||DPC.t0!==DPZ.sv;DPC.t0=DPZ.sv;DPC.y+=(by-DPC.y)*(n?1:.09);const lim=pr(DPC.y);DPC.k+=(lim-DPC.k)*(n||lim<DPC.k?lim<DPC.k?.5:1:.06);const k=Math.min(DPC.k,lim+.02);eye=[t[0]+d0[0]*k,t[1]+d0[1]*DPC.y*k,t[2]+d0[2]*k];};}
/* ---- 弾：岩・柱・扉で止まる ---- */
let dpBang=()=>{};
{const _s=cbShotStep;cbShotStep=function(s,dt){if(!DPZ.on)return _s(s,dt);const p=[s.x,s.y,s.z];if(!_s(s,dt))return false;const d=wldV([s.x,s.y,s.z],p),m=Math.hypot(...d);if(m<1e-4)return true;const q=dpRay(p,d.map(v=>v/m),m,1.2);if(!q)return true;
  const he=/he|mortar|missile/.test(s.W.k);if(GF.wall(s,q)){dpBang(s,q);return false;}CB.fx.push({x:q[0],y:q[1],z:q[2],r:he?1.2:.3,gr:he?3:1,col:[.42,.39,.38],a:.7,life:he?1.6:.6,max:he?1.6:.6,vy:.2});if(he)CB.fx.push({x:q[0],y:q[1],z:q[2],r:1,gr:4,col:[1,.6,.25],a:1,life:.3,max:.3,add:1});dpBang(s,q);return false;};
 // 岩にさえぎられて見えない相手へは撃たない（柱をむだに傷めない）
 const _c=cbShoot;cbShoot=function(V,D,S,yaw,TV,TD,TS,dt,mine){if(DPZ.on&&mine){const a=[VEH.x,VEH.y+(V.H||4)*.8,VEH.z],b=TV.c||[TS.x,TS.y+2,TS.z],d=wldV(b,a),m=Math.hypot(...d);DPZ.seen=!dpRay(a,d.map(v=>v/m),Math.max(1,m-5),1.2);if(!DPZ.seen)return;}return _c.apply(this,arguments);};}
/* ---- 右下の地図：空洞の間取り ---- */
function dpPlan(){if(DPZ.plan)return DPZ.plan;const c=document.createElement('canvas');c.width=DPZ.LEN;c.height=DPZ.WID;const g=c.getContext('2d'),I=g.createImageData(c.width,c.height);for(let v=0;v<DPZ.WID;v++)for(let u=0;u<DPZ.LEN;u++){const d=dpAt(u,2,v-DPZ.WID/2),q=(v*DPZ.LEN+u)*4,C=d<0?[22,19,18]:d<1.4?[150,132,108]:u>290?[84,78,104]:[92,80,68];I.data.set([...C,255],q);}g.putImageData(I,0,0);return DPZ.plan=c;}
{const _m=drawMinimap;drawMinimap=function(){if(!DPZ.on)return _m();const c=document.getElementById('minimap'),w=c&&c.offsetWidth;if(!w)return;const px=Math.round(w*Math.min(3,window.devicePixelRatio||1)),g=c.getContext('2d');if(c.width!==px)c.width=c.height=px;const u=VEH.x-DPZ.x0,v=VEH.z-DPZ.z0+DPZ.WID/2,k=px/(MMAP.r?230:100);g.setTransform(1,0,0,1,0,0);g.fillStyle='#161312';g.fillRect(0,0,px,px);g.setTransform(k,0,0,k,px/2-u*k,px/2-v*k);g.drawImage(dpPlan(),0,0);
  const[D,a]=[DPDOOR,DPZ.door];if(a<1){g.fillStyle='#d8c49a';g.fillRect(D.u-1.5,D.v-7+DPZ.WID/2,3,14);}
  const O=HU.L[0];if(O&&O.K.deep&&DPZ.fight){g.fillStyle='#e9f1ff';g.beginPath();g.arc(O.x-DPZ.x0,O.z-DPZ.z0+DPZ.WID/2,5,0,7);g.fill();g.strokeStyle='#7a4fd0';g.lineWidth=1.5;g.stroke();}
  const[fx,fz]=fwdW(),e=Math.max(3.4,9/k*px/w*1);g.setTransform(1,0,0,1,px/2,px/2);g.rotate(Math.atan2(fz,fx));g.scale(k*e/3,k*e/3);g.beginPath();g.moveTo(3,0);g.lineTo(-2.2,2);g.lineTo(-1,0);g.lineTo(-2.2,-2);g.closePath();g.fillStyle='#7aff8a';g.strokeStyle='#0a280e';g.lineWidth=.8;g.stroke();g.fill();};}
{const _n=nearestPlace;nearestPlace=function(){return DPZ.on?[null,0]:_n.apply(this,arguments);};}
/* ---- 小窓 ---- 空洞にいる間だけ出す2つ：始める場所・回復・撃つ・狙う所・相手の体力 */
const dpBtn=(a,v,on,n,x='')=>`<button data-${a}="${v}" style="margin:2px;padding:7px 12px;min-height:40px;border-radius:7px;border:1px solid #7a6a4a;background:${on?'#e8a23a':'#3a3228'};color:${on?'#201810':'#f0e6d2'};font-size:14px;touch-action:manipulation" ${x}>${n}</button>`;
function dpBox(id){let el=document.getElementById(id);if(!DPZ.on||!TC.on){if(el)el.remove();return null;}if(!el){el=document.createElement('div');el.id=id;el.className='dpBox';document.body.appendChild(el);}return el;}
{const _t=tcPanel;tcPanel=function(){const r=_t.apply(this,arguments),el=dpBox('tcPanel');if(!el)return r;el.innerHTML='<div class="tcr">'+Object.entries(DPA).filter(([k])=>!DPZ.st||k==='start'||DPZ.st[k==='hall'?'hall':'crack']).map(([k,a])=>dpBtn('dpa',k,DPZ.at===k,a[2])).join('')+dpBtn('dpf',1,false,'直してやり直す')+'</div><div class="tcr">'+dpBtn('dpg',1,false,DPZ.st?'街へ戻る':'走行コースへ')+'</div>';
  el.querySelectorAll('[data-dpa]').forEach(b=>b.onclick=()=>dpGo(b.dataset.dpa));el.querySelector('[data-dpf]').onclick=()=>dpGo(DPZ.at||'start');el.querySelector('[data-dpg]').onclick=()=>DPZ.st?kzUp():tcStart();return r;};}
// 同じ空洞の中で、傷みを直して、選んだ場所から始める
function dpGo(k){CFG.dmg={z:{},c:{}};CB.ver=(CB.ver||0)+1;try{save();}catch(e){}DPZ.door=0;dpPut(k);dpReset();tcPanel();cbPanel();toast(`${DPA[k][2]}から始めます`);}
function cbPanel(){const el=dpBox('cbPanel');if(!el)return;const A=[['auto','おまかせ'],['gear','脚'],['weap','ハサミ']];el.style.display=DPZ.st&&DPZ.won?'none':'';
  el.innerHTML=`<div>${dpBtn('dpc','fire',CB.fire,CB.fire?'■ 撃つのを止める':'▶ 撃つ',CB.opp?'':'disabled')}</div><div style="margin-top:2px;font-size:14px">狙う所<br>${A.map(([k,n])=>dpBtn('dpc',k,CB.aim===k,n)).join('')}</div><div id="cbStat"></div>`;
  el.querySelectorAll('[data-dpc]').forEach(b=>b.onclick=()=>{const k=b.dataset.dpc;if(k==='fire')cbFire(!CB.fire);else CB.aim=k;cbPanel();});cbPanelUpd();}
function cbPanelUpd(){const el=document.getElementById('cbStat');if(!el)return;const O=HU.L[0],f=el.closest('#cbPanel').querySelector('[data-dpc=fire]');if(f){if(f.disabled!==!CB.opp)f.disabled=!CB.opp;const t=CB.fire?'■ 撃つのを止める':'▶ 撃つ';if(f.textContent!==t)cbPanel();}const h=DPZ.fight&&O&&O.hp!=null?`<div style="margin-top:6px;font-size:14px">${O.name}</div><div style="height:9px;margin-top:3px;background:#3a3228;border-radius:5px;overflow:hidden"><div style="height:100%;width:${Math.max(0,O.hp/O.K.hp*100)}%;background:#cbb6ff"></div></div>`:'';if(el._h!==h){el._h=h;el.innerHTML=h;}}
/* ---- 落石・ゆれ ---- 影で知らせてから落ちる。車両にも、クラガリワタリにも当たる */
let DPSK=0;const dpShake=k=>{DPSK=Math.max(DPSK,k);};
function dpRock(x,z,r,t=1){if((DPZ.rk||[]).length>24)return;const y=dpY(x,z);if(dpD(x,y+3,z)<1.5)return;const q=dpRay([x,y+3,z],[0,1,0],45);if(!q)return;DPZ.rk.push({x,z,y:q[1]-r,r,t,vy:0,a:Math.random()*6});}
function dpRocks(dt){for(const k of DPZ.rk){if(k.t>0){k.t-=dt;continue;}k.vy+=17*dt;k.y-=k.vy*dt;k.a+=dt*3;const l=cbToL(cbMeS(),[k.x,k.y,k.z]),me=cbMe(),O=HU.L[0];
   if(me&&Math.abs(l[0])<me.hl+k.r&&Math.abs(l[2])<me.hw+k.r&&l[1]<me.H+k.r*.6){k.hit=1;if(k.r>.6)wldDmg({name:'大空洞'},me,'T',22*k.r*k.r,60,'落石');dmgBurst([k.x,k.y,k.z],1);dpShake(.5);}
   else if(O&&O.K.deep&&!O.dg&&Math.hypot(k.x-O.c[0],k.y-O.c[1],k.z-O.c[2])<5.5+k.r&&k.r>.9){k.hit=1;dpHurt(O,120*k.r*k.r,'shell');}
   else if(k.y<dpY(k.x,k.z)+k.r*.4)k.hit=1;
   if(k.hit){bjSound(Math.min(1,k.r*.6));for(let i=0;i<6;i++)CB.fx.push({x:k.x+cbRnd(-1,1)*k.r,y:k.y+.2,z:k.z+cbRnd(-1,1)*k.r,r:k.r*.6,gr:2.4,col:[.42,.4,.4],a:.6,life:1.2,max:1.2,vy:.7});}}
 DPZ.rk=DPZ.rk.filter(k=>!k.hit);}
/* ---- 柱 ---- 街を支えている。威力の高い弾が当たると傷み、限りを超えると崩れて、負けになる */
const DPPH={d:35,hp:700}; // d＝柱が傷む弾の威力、hp＝柱1本の強さ
dpBang=function(s,q){if(s.W.d<DPPH.d)return;const u=q[0]-DPZ.x0,v=q[2]-DPZ.z0,p=DPP.find(p=>Math.hypot(p.u-u,p.v-v)<p.r*1.65+2);if(!p||DPZ.fail)return;const a=p.hp;p.hp=Math.max(0,a-s.W.d/DPPH.hp);const g=h=>h>.7?0:h>.4?1:h>.15?2:3;
 if(g(p.hp)>g(a)){const w=dpW(p.u,p.v);dpShake(.9);for(let i=0;i<4+g(p.hp)*2;i++){const e=Math.random()*6.283,r=p.r+3+Math.random()*8;dpRock(w[0]+Math.cos(e)*r,w[1]+Math.sin(e)*r,cbRnd(.6,1.5),.8+Math.random()*1.4);}toast(g(p.hp)===1?'柱にひびが入りました。街を支えている柱です':'柱が崩れかけています。柱の近くでは、強い武器を止めてください');}
 if(p.hp<=0)dpFail(DPZ.st?'柱が崩れ、天井が落ちてきました':'柱が崩れ始めたので、救助隊が急いで引き上げました');};
/* ---- 負けたとき ---- 旅の中ではゲームオーバー（作者の指示 2026-12-29。js/trip-save.js）。走行試験からの試しでは、傷みを直して、その場所の手前からやり直す */
function dpFail(t){if(DPZ.fail)return;DPZ.fail=2.6;cbFire(false);DPZ.failT=t;toast(t);}
/* ---- 人に頼むこと ---- 道具箱を調べる・割れ目の奥へ行って石の扉を開ける・音の杭を打つ。印は、荒野で人に頼むときと同じ形 */
const DPJ={box:['調べる','look'],crack:['割れ目へ','scout'],stake:['音の杭','hunt'],vein:['鉱脈へ','mine']};
const DPSTK={on:26,cd:16,far:24}; // 杭が鳴る秒・次までの秒・打つ場所までの距離
function dpJob(){if(!DPZ.on||!TC.on||DPZ.J||DPZ.fail||Math.abs(VEH.v||0)>.5)return null;const u=VEH.x-DPZ.x0,v=VEH.z-DPZ.z0,n=(p,r)=>Math.hypot(p[0]-u,p[1]-v)<r;if(!DPZ.box&&n(DPSP.box,16))return'box';if(DPZ.door<=0&&(n(DPSP.crack,26)||n([246,-18],20)))return'crack';if(DPZ.fight&&!DPZ.won&&!DPZ.stake&&(DPZ.scd||0)<=0)return'stake';if(DPZ.won&&u>300&&kzVein()&&dpWall())return'vein';return null;}
// 鉱脈：車両から人が歩いて行ける、いちばん近い壁
function dpWall(){let b=null,m=30;for(let i=0;i<16;i++){const a=i/16*6.283,c=Math.cos(a),s=Math.sin(a);for(let q=2;q<m;q+=1){const x=VEH.x+c*q,z=VEH.z+s*q;if(dpD(x,dpY(x,z)+1.2,z)<.9){if(q>7){m=q;b=[x-c*.6,z-s*.6];}break;}}}return b;}
const dpWho=()=>{const L=crew.map(c=>[c,suOf(c)]),q=L.find(a=>a[1])||L[0]||[{id:-1,name:'乗組員',col:'#c8b48a'},null];return{c:q[0],s:q[1]||{k:typeof kzSuit==='function'&&kzSuit()||3,c:null}};};/* スーツがない車両には、調査の間だけ貸し出す形で見せる */
function dpSend(k){const{c,s}=dpWho(),co=Math.cos(VEH.h),si=Math.sin(VEH.h),out=[VEH.x-si*(W/2+1.2),VEH.z+co*(W/2+1.2)],w=(u,v)=>dpW(u,v);let R;
 if(k==='box')R=[w(DPSP.box[0]+.4,DPSP.box[1]-1.7)];else if(k==='vein'){const q=dpWall();if(!q)return;R=[q];}else if(k==='crack')R=[w(212,17),...DPT[3][0].slice(0,4).map(p=>w(...p)),w(DPSP.lever[0]-.6,DPSP.lever[1]+1)];
 else{let b=null,m=-1;const O=HU.L[0];for(let i=0;i<16;i++){const a=i/16*6.283,x=VEH.x+Math.cos(a)*DPSTK.far,z=VEH.z+Math.sin(a)*DPSTK.far,y=dpY(x,z);let ok=true;for(let q=2;q<=DPSTK.far+3;q+=2)if(dpD(VEH.x+Math.cos(a)*q,y+1.2,VEH.z+Math.sin(a)*q)<.9){ok=false;break;}if(!ok)continue;const e=(x-O.c[0])**2+(z-O.c[2])**2;if(e>m&&e<3600||!b){m=e;b=[x,z];}}if(!b)return toast('近くに、杭を打てる場所がありません');R=[b];}
 if(!s.mk)suLoad(s.k);DPZ.J={k,P:[{c,s,x:out[0],z:out[1],h:VEH.h,ph:0,kd:'walk',i:0}],R,i:0,t:0,st:'go',cam:k!=='stake'};}
function dpMan(dt){const J=DPZ.J;if(!J)return;const p=J.P[0],go=(t,v)=>{const dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);if(d<.7)return true;const m=Math.min(d,v*dt),a=Math.atan2(dz,dx);p.x+=dx/d*m;p.z+=dz/d*m;p.h+=clamp(cbWrap(a-p.h),-8*dt,8*dt);p.ph+=dt*v*1.75;p.kd='walk';return false;};p.up=dpY(p.x,p.z);
 if(J.st==='go'){if(J.wait>0){J.wait-=dt;p.kd='stand';p.ph+=dt;return;}if(go(J.R[J.i],J.k==='stake'?6.5:J.k==='crack'?5:3.6)){if(J.k==='crack'&&J.i===3&&!J.seen){J.seen=1;J.wait=5;p.h=.2;toast('壁いっぱいに、白い手の絵があります。その横に、「この先を閉じる」と刻まれています');return;}if(++J.i>=J.R.length){J.st='do';J.t=J.k==='stake'?1.6:J.k==='box'?2.4:2;}}return;}
 if(J.st==='do'){p.kd='dig';p.ph+=dt*6;if((J.t-=dt)>0)return;J.st='back';if(J.k==='box'){J.hold=2.2;DPZ.box=1;dpNote('box');toast('道具箱の中に、崩落の危険を知らせる報告の控えと、グレムの署名がある採掘停止の命令書がありました');}
  if(J.k==='vein'){J.hold=1;dpNote('ore');}
  if(J.k==='crack'){DPZ.opening=1;dpNote('crack');J.R=[dpW(DPDOOR.u+7,-10),dpW(DPDOOR.u+3,-20),dpW(DPDOOR.u-5,-17)];J.i=0;J.hold=5.5;bjSound(1);dpShake(.8);toast('石のおもりが外れ、扉が下がっていきます。車両の道が開きました');}
  if(J.k==='stake'){DPZ.stake={x:p.x+Math.cos(p.h)*.9,z:p.z+Math.sin(p.h)*.9,on:DPSTK.on,t:0};toast('音の杭が鳴り始めました。注意がそれているうちに撃ちましょう');}return;}
 if(J.hold>0){J.hold-=dt;p.kd='stand';return;}if(J.k==='crack'&&J.i<J.R.length){if(go(J.R[J.i],5))J.i++;if(J.i>=2)J.cam=false;return;}
 const c=Math.cos(VEH.h),s=Math.sin(VEH.h);if(go([VEH.x-s*(W/2+.9),VEH.z+c*(W/2+.9)],7))DPZ.J=null;}
/* ---- 1コマ ---- */
dpReset=()=>{DPZ.rk=[];DPZ.pt=[];DPZ.stake=null;DPZ.J=null;DPZ.fail=0;DPZ.fight=false;DPZ.won=false;DPZ.opening=0;DPZ.scd=0;DPZ.t=0;DPZ.seen=true;DPZ.seen1=DPZ.at!=='start'&&DPZ.at!=='hall';DPZ.hits=DPZ.dealt=DPZ.stabs=0;for(const p of DPP)p.hp=1;CB.shots=[];CB.fx=[];HU.L=[];CB.opp=null;cbFire(false);if(DPZ.st&&DPZ.st.won){DPZ.won=true;DPZ.seen1=2;}else if(typeof dpFoe==='function')dpFoe(412,6);};
function dpTick(dt){DPZ.t+=dt;const O=HU.L[0],u=VEH.x-DPZ.x0;wldReady('kudo');if(DPZ.st&&u>100&&!DPZ.st.hall){dpNote('hall');tcPanel();}
 if(DPZ.opening&&DPZ.door<1){DPZ.door=Math.min(1,DPZ.door+dt/5.5);if(Math.random()<dt*8)CB.fx.push({x:DPZ.x0+DPDOOR.u-1.4,y:DPZ.h0+dpBase(DPDOOR.u)+.3,z:DPZ.z0+DPDOOR.v+cbRnd(-6,6),r:.6,gr:1.6,col:[.45,.42,.4],a:.6,life:1.4,max:1.4,vy:.5});dpShake(.12);}
 // 柱の間で、1度だけ天井を横切る
 if(!DPZ.seen1&&O&&O.st==='sleep'&&u>128&&u<205){DPZ.seen1=2;const P=dpFoe(clamp(u+34,150,206),-24);P.st='pass';P.f=[0,0,1];const g=dpSeat([VEH.x+26,0,DPZ.z0+30],2,[0,6],1);P.wp=g?[g]:[];const w=dpSeat([DPZ.x0+214,0,DPZ.z0+26],2,[0,8],1);if(w)P.wp.push(w);toast('天井を、白く大きな物が横切っていきます');bjSound(.7);for(let i=0;i<5;i++)dpRock(VEH.x+cbRnd(10,30),VEH.z+cbRnd(-14,14),cbRnd(.3,.6),Math.random()*2);}
 if(!DPZ.fight&&!DPZ.won&&O&&O.st==='sleep'&&u>300){DPZ.fight=true;O.st='hunt';O.dg=0;O.gap=4;O.hear=[VEH.x,VEH.y+1.5,VEH.z];dpGoal(O);huPick();cbPanel();dpShake(.8);bjSound(1);toast('クラガリワタリが動き出しました。目はなく、音と振動をたどってきます');}
 if(DPZ.stake){const S=DPZ.stake;S.on-=dt;S.t-=dt;if(S.t<=0){S.t=.8;bjSound(.35);CB.fx.push({x:S.x,y:dpY(S.x,S.z)+.3,z:S.z,r:.5,gr:9,col:[1,.75,.4],a:.35,life:.7,max:.7,add:1});}if(S.on<=0){DPZ.stake=null;DPZ.scd=DPSTK.cd;}}else if(DPZ.scd>0)DPZ.scd-=dt;
 dpMan(dt);dpRocks(dt);DPZ.pt=[];if(DPZ.J)DPZ.pt.push([DPZ.J.P[0].x,dpY(DPZ.J.P[0].x,DPZ.J.P[0].z)+2.1,DPZ.J.P[0].z,1.5]);if(DPZ.stake)DPZ.pt.push([DPZ.stake.x,dpY(DPZ.stake.x,DPZ.stake.z)+2.2,DPZ.stake.z,1.1]);
 const me=cbMe();if(DPZ.fail>0){DPZ.fail-=dt;if(DPZ.fail<=0){DPZ.fail=0;const k=DPZ.at==='boss'||u>285?'boss':u>100?'hall':'start',t=DPZ.failT;const again=()=>{dpGo(k);toast(`${t?t+'。':''}傷みを直して、${DPA[k][2]}の手前からやり直します`);};if(DPZ.st&&!BUILDMODE)tsOver({retry:again});/* 旅の中では、ゲームオーバー（作者の指示 2026-12-29）。走行試験からの試しは、すぐやり直す */else again();}}else if(me&&(cbWreck(me,cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})))||cbSpeedMul(me,CFG.dmg)<=0||VEH.tip&&VEH.tip.over))dpFail(DPZ.st?'車両が動けなくなりました':'車両が動けなくなり、救助隊が引き上げました');
 DPSK=Math.max(0,DPSK-dt*1.6);
 // 目のすぐ前の砂ぼこりは、画面をおおうので消す
 if(CB.fx.length){const e=dpWld(eye);CB.fx=CB.fx.filter(f=>f.beam||f.add||Math.hypot(f.x-e[0],f.y-e[1],f.z-e[2])>(f.r||0)+2.5);}
 if((DPZ.ui=(DPZ.ui||0)-dt)<0){DPZ.ui=.4;cbPanelUpd();dpStack();}}
// 縦長の画面では、2つの小窓が重ならないよう上下に並べる
function dpStack(off){const a=document.getElementById('cbPanel'),b=document.getElementById('tcPanel');if(!b)return;if(off||!a||innerWidth>innerHeight){if(b._dp){b.style.removeProperty('top');b._dp=0;}return;}b._dp=1;const q=Math.round(a.getBoundingClientRect().bottom+6)+'px';if(b.style.top!==q)b.style.setProperty('top',q,'important');}
{const _s=cbStep;cbStep=function(dt){if(DPZ.on&&DRIVE.on&&dt>0)dpTick(Math.min(dt,.1));return _s.apply(this,arguments);};}
/* ---- 戦いのカメラ ---- クラガリワタリが天井や横にいても画面に入るよう、少し引いて、低い所から見上げ、いる方へ半分だけ向く。自分で動かした向きは、そのまま足される */
const DPCM={k:0,y:0,p:0};
function dpBossCam(_c){const O=HU.L[0],on=DPZ.fight&&!DPZ.won&&O&&O.K.deep&&DRIVE.on&&!THUMBING;DPCM.k+=((on?1:0)-DPCM.k)*.04;if(DPCM.k<.01)return _c();const sv=Object.assign({},cam);
 if(on){const a=dpLoc(O.c),h=Math.atan2(-(a[0]-cam.tx),-(a[2]-cam.tz)),w=cbWrap(h-cam.yaw),d=Math.hypot(a[0]-cam.tx,a[2]-cam.tz);DPCM.y+=(clamp(w*.6,-1.15,1.15)*clamp(d/9,0,1)-DPCM.y)*.035;DPCM.p+=(clamp(Math.atan2(a[1]-3,d+22)*.5,.03,.27)-DPCM.p)*.04;}
 const k=DPCM.k;cam.yaw+=DPCM.y*k;cam.dist*=1+.3*k;cam.pitch=cam.pitch*(1-.55*k);_c();Object.assign(cam,sv);
 const h=Math.hypot(FW[0],FW[2])||1e-6,a=Math.asin(clamp(FW[1],-1,1))+DPCM.p*k,c=Math.cos(a)/h;FW=[FW[0]*c,Math.sin(a),FW[2]*c];RT=norm([-FW[2],0,FW[0]]);UP=[RT[1]*FW[2]-RT[2]*FW[1],RT[2]*FW[0]-RT[0]*FW[2],RT[0]*FW[1]-RT[1]*FW[0]];}
/* ---- 人を描く・人を追うカメラ・ゆれ ---- */
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(main&&DPZ.on&&DPZ.J&&DRIVE.on&&!CBREC){setMainCommon(sky);useMain(sky.light,true);try{suDrawOut(sky,DPZ.J);}catch(e){if(!DPZ.werr){DPZ.werr=1;console.warn('空洞の人',e);}}}};
 const _c=setupCam;setupCam=function(){const J=DPZ.on&&DPZ.J&&DPZ.J.cam?DPZ.J:null;if(!J){dpBossCam(_c);}else{const p=J.P[0],a=dpLoc([p.x,p.up||dpY(p.x,p.z),p.z]),sv=Object.assign({},cam),h=p.h-VEH.h;DPC.h=DPC.hj===J?DPC.h+cbWrap(h-DPC.h)*.05:h;DPC.hj=J;cam.tx=a[0];cam.ty=a[1]+(J.seen&&J.wait>0?2.2:1.5);cam.tz=a[2];cam.dist=J.wait>0?4.6:5.6;cam.pitch=J.wait>0?.04:.2;cam.yaw=Math.atan2(-Math.cos(DPC.h),-Math.sin(DPC.h));if(J.k==='crack'&&J.hold>0){/* 扉が下がる所を、車両の側から見せる */const w=dpW(DPDOOR.u-3.2,DPDOOR.v),b=dpLoc([w[0],dpY(...w)+3.4,w[1]]),h=-.12-VEH.h;cam.tx=b[0];cam.ty=b[1];cam.tz=b[2];cam.dist=14;cam.pitch=.1;cam.yaw=Math.atan2(-Math.cos(h),-Math.sin(h));}{/* 車両の中や岩のすぐ手前へ来てしまう向きは避ける */const y0=cam.yaw,ok=()=>{_c();const d=Math.hypot(eye[0]-cam.tx,eye[1]-cam.ty,eye[2]-cam.tz);return d>cam.dist*.62&&!(Math.abs(eye[0])<L/2+1.2&&Math.abs(eye[2])<W/2+1.2&&eye[1]<7);};for(const a of[DPC.pa||0,0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){cam.yaw=y0+a;if(ok()){DPC.pa=a;break;}}}Object.assign(cam,sv);}
  if(DPZ.on&&DPSK>.02){const k=DPSK*.16;eye=[eye[0]+cbRnd(-k,k),eye[1]+cbRnd(-k,k),eye[2]+cbRnd(-k,k)];}};}
/* ---- 印 ---- */
{const E={el:null,k:''};const _o=drawOverlay;drawOverlay=function(){/* 灯りのにじみは岩や人の手前にも描かれるので、空洞では弱くし、人を追う間は消す */const n0=NIGHT;if(DPZ.on)NIGHT=DPZ.J&&DPZ.J.cam?0:.45;const r=_o.apply(this,arguments);NIGHT=n0;const k=dpJob();if(!k){if(E.el)E.el.style.display='none';return r;}
  if(!E.el){suMarkCss();const e=E.el=document.createElement('div');e.id='dpMark';e.innerHTML='<button type="button"></button><span></span>';document.body.appendChild(e);e.firstChild.onclick=v=>{v.stopPropagation();const q=dpJob();if(q)dpSend(q);};e.firstChild.addEventListener('pointerdown',v=>v.stopPropagation());}
  E.el.style.display='';const[tx,ic]=DPJ[k];if(E.k!==k){E.k=k;E.el.firstChild.innerHTML=`<svg width="64" height="84" viewBox="0 0 64 84" aria-hidden="true"><path d="M32 82L20 58A30 30 0 1 1 44 58Z" fill="#f4ead6" stroke="#1c1712" stroke-width="4" stroke-linejoin="round"/><g transform="translate(14 12) scale(.75)" fill="#1c1712">${SUMI}</g><rect x="42" y="42" width="24" height="24" fill="#1c1712"/><g transform="translate(44.500 44.500) scale(.82)" fill="#f4ead6" fill-rule="evenodd"><path d="${k==='stake'?'M10 1H14V5H18V9H14V22L12 24L10 22V9H6V5H10ZM1 8L4 10V16L1 18ZM23 8L20 10V16L23 18Z':SUMK[ic]}"/></g></svg>`;E.el.lastChild.textContent=tx;E.el.firstChild.setAttribute('aria-label',`スーツの人に頼む：${tx}`);}
  const q=cv.getBoundingClientRect(),c=Math.cos(VEH.h),s=Math.sin(VEH.h),X=VEH.x+c*(L/2)-s*(W/2+2.6),Z=VEH.z+s*(L/2)+c*(W/2+2.6),a=omkAt(X,dpY(X,Z)+1.2,Z),x=clamp(a?a[0]*q.width/CW+q.left:innerWidth*.6,60,innerWidth-90),y=clamp(a?a[1]*q.height/CH+q.top:innerHeight*.5,200,innerHeight-190);E.el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;return r;};}
function suMarkCss(){const st=document.createElement('style');st.textContent='#dpMark{position:fixed;left:0;top:0;width:0;height:0;z-index:3}#dpMark button{position:absolute;left:-32px;top:-84px;width:64px;height:84px;min-height:0;margin:0;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}#dpMark svg{display:block;overflow:visible}#dpMark button:active svg{transform:translateY(3px)}#dpMark button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}#dpMark span{position:absolute;left:0;top:-110px;transform:translateX(-50%);pointer-events:none;white-space:nowrap;font-size:14px;line-height:20px;padding:0 8px;background:#1c1712;color:#f4ead6}';document.head.appendChild(st);}
/* ---- 小窓の置き場所 ---- 左上は「やめる」（走行試験と同じ）、その下に撃つ・狙う所、右上に始める所。地図は右下、武器のアイコンはいつもの所 */
{const st=document.createElement('style');st.textContent=`.dpBox{position:fixed;z-index:6;box-sizing:border-box;padding:8px;border-radius:10px;background:rgba(28,22,17,.86);border:1px solid rgba(255,240,214,.4);color:#fff1d6;font-size:14px;overflow-y:auto}.dpBox button{min-height:44px!important;margin:3px!important;font-size:15px!important}
#cbPanel.dpBox{left:12px;top:76px;width:min(280px,calc(100vw - 24px));max-height:calc(100vh - 420px)}#tcPanel.dpBox{right:12px;top:12px;max-width:min(520px,calc(100vw - 340px))}
@media (orientation:portrait){#tcPanel.dpBox{right:auto;left:12px;top:220px;max-width:calc(100vw - 24px)}}
body.short.land #cbPanel.dpBox{left:120px;top:12px;width:calc(50vw - 90px);max-height:none;display:flex;flex-wrap:wrap;padding:6px}body.short.land #cbPanel>div:nth-child(2){font-size:0!important;margin:0!important}body.short.land #cbPanel br{display:none}body.short.land #cbPanel button{padding:6px 9px!important}body.short.land #cbStat{flex-basis:100%}body.short.land #tcPanel.dpBox{max-width:calc(50vw - 60px);max-height:calc(100vh - 150px)}
body.trd #diWeap{display:block!important}body.trd:has(#diWeap.on) #diTree:not([hidden]){display:block!important;z-index:60}
@media (max-width:560px){body.trd:not(.short) #diWeap{z-index:7}}`;document.head.appendChild(st);}
