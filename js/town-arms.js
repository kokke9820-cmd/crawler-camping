'use strict';
/* ==== 街の中では武器を使えない（作者の指示 2026-12-27「街の中では武器を使えないという縛りを加えることで、街の範囲での狩りはできないようにする」） ====
   街＝都市・交易所・集落の10か所とルディナ（TOWNS）。範囲は、街の真ん中から街の広さ（r）までと、「入る」が出る所（cityAt。ハルシャの門の前は r の外にあるため）。
   ・車両が街の中：撃てない・腕の武器も打たない・外の人の武器も使わない。撃っている途中で入ったら、止める
   ・相手が街の中：外からねらえない（街の範囲での狩りをふせぐため）
   ・襲ってくる生き物は、車両が街に入ると追うのをやめて離れる（撃ち返せないまま襲われ続けないため）。試験場には効かない
   js/hunt.js・js/wild.js・js/melee.js・js/out-arm.js のあとに読む */
const twnIn=(x,z)=>{for(const c of TOWNS()){const r=c.r||200,a=x-c.x,b=z-c.z;if(a*a+b*b<r*r)return c;}return cityAt(x,z)||null;};
const twnOn=()=>DRIVE.on&&!TC.on&&!CB.on,twnMe=()=>twnOn()?twnIn(VEH.x,VEH.z):null;
const TWN={t:-1e9,say(c){const n=performance.now();if(n-TWN.t<4000)return;TWN.t=n;toast(`${c.name}の中では、武器を使えません`);}};
{const f0=cbFire;cbFire=function(on){if(on){const c=twnMe();if(c){TWN.say(c);return;}}return f0(on);};}
// 街の中の生き物はねらわない
{const p0=huPick;huPick=function(){if(!twnOn())return p0();const L=HU.L,F=L.filter(O=>!twnIn(O.x,O.z));if(F.length===L.length)return p0();HU.L=F;try{return p0();}finally{HU.L=L;}};}
{const s0=cbStep;cbStep=function(dt){if(twnOn()){const O=CB.opp;if(O&&O.an&&twnIn(O.x,O.z))huPick();if(CB.fire){const c=twnMe();if(c){cbFire(false);CB.shots=[];TWN.say(c);}}}return s0(dt);};}
{const m0=mlStep;mlStep=function(dt){if(twnMe()){if(ML.A.length){ML.A=[];ML.ver=null;}return;}return m0(dt);};}
{const o0=oaFoe;oaFoe=function(p,A,O){if(twnOn()&&twnIn(p.x,p.z))return null;const F=o0(p,A,O);return F&&twnOn()&&twnIn(F.x,F.z)?null:F;};}
{const w0=wldStep;wldStep=function(O,dt){if(O.K.atk&&!O.dead&&twnMe()){O.st=Math.min(O.st,8);/* 8以下なら襲い始めない */if(O.md==='hunt'){O.md='run';O.t=9;O.at=0;O.rs=0;O.mad=0;}}return w0(O,dt);};}
{const h0=siteHud;siteHud=function(){const h=h0();return h.includes('data-hn="fire"')&&twnMe()?h.replace(/<button data-hn="fire"[^>]*>[^<]*<\/button>/,'<span style="color:var(--dim);font-size:13px">街の中では、武器を使えません</span>'):h;};}
