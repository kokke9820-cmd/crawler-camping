'use strict';
/* ==== 闘技場と、二勢力の自動の戦い（作者の指示 2026-12-28「戦闘試験は広い八角形の石壁の中のコロシアムのような砂漠にし、二勢力に分けて自分の車両と生物とを分け隔てなく数を指定して出せるように。非戦闘的な生物も出せて、捕食の仕組みを見られる。戦闘は全て自動」） ====
   ・闘技場：差し渡し400mの八角形。石積みの壁の上に、段の観客席と、崩れた石の回廊
   ・出る物は、車両（AR.U）も生き物（HU.L）も side を持つ：1＝勢力1、2＝勢力2、0＝野生（どちらでもない）
   ・撃つ・当たる・傷む・襲う仕組みは、荒野と同じ物をそのまま使う。荒野の仕組みは「自分の車両（VEH）と相手（CB.opp）」の1対1で書いてあるので、
     1つ動かすたびに、ねらう相手を VEH の場所へ、動く物を CB.opp へ、少しの間だけ置き替える（arAs）。終わったら必ず元へ戻す
   ・作者の車両の保存データには何も書かない（傷みは、ここで作った写しの中だけ）
   画面は js/arena-ui.js */
const ARE={c:400,R:200,wall:11,tm:20,wl:30}; // 真ん中の場所（試験場の角から m）・壁までの距離・石壁の高さ・1つの勢力の上限（車両と生き物を合わせて。作者の指示 2026-12-29「各チーム20まで」）・野生の上限
const AR={on:false,st:'',U:[],M:new Map(),t:0,sp:1,pause:false,win:null,look:-1,f:null,mesh:null,n0:[0,0,0],keep:null};
const ARNX=[0,1,2,3,4,5,6,7].map(i=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
// 縦長の場所（作者の指示 2026-12-31「縦長長方形の1000mのフィールドを足します」）。tall＝今どちらで戦うか、W・H＝縦長の幅と長さの半分 m
const ARF={tall:false,W:150,H:500};
// 壁まで：[壁からの近さ, いちばん近い壁の向き]。どちらの場所でも、壁の所がちょうど ARE.R になる（八角形では真ん中からの距離、縦長では ARE.R−壁までの距離）。u,v は真ん中からの場所
const arOct=(u,v)=>{if(ARF.tall){const a=Math.abs(u)-ARF.W,b=Math.abs(v)-ARF.H;return a>b?[ARE.R+a,[u<0?-1:1,0]]:[ARE.R+b,[0,v<0?-1:1]];}let b=-1e9,n=ARNX[0];for(const q of ARNX){const d=u*q[0]+v*q[1];if(d>b){b=d;n=q;}}return[b,n];};
// 中へ戻るときに向かう所。八角形は真ん中、縦長は、真ん中を縦に通る線の上のいちばん近い所
const arMid=(u,v)=>ARF.tall?[0,clamp(v,ARF.W-ARF.H,ARF.H-ARF.W)]:[0,0];
// 地面：ゆるい砂の波。壁ぎわは吹き寄せられた砂が高くなる
function arenaH(u,v){const[d]=arOct(u-ARE.c,v-ARE.c),R=ARE.R;if(d>R+3)return -.6;const k=1-smooth01((d-R+26)/22);return(fbm(u/46,v/60,131,2)-.5)*2.6*(.35+.65*k)+Math.sin(u*.34+v*.12+fbm(u/20,v/20,133,1)*5)*.07+1.5*smooth01((d-R+15)/15)*(.5+.5*vnoise(u/17,v/17,5));}
function arenaCol(u,v){const[d]=arOct(u-ARE.c,v-ARE.c),n=vnoise(u*.11,v*.11,7),m=vnoise(u*.9,v*.9,3),w=.5+.5*Math.sin(u*.34+v*.12+fbm(u/20,v/20,133,1)*5);if(d>ARE.R+3)return[126,104,80];
  const c=[206+n*14+m*6,170+n*11+m*5,122+n*8+m*4],k=.93+.07*w;return c.map(q=>q*k);}
/* ---------- 石の形 ---------- */
// 壁の辺：n＝外の向き、r＝真ん中からの距離、h＝長さの半分、g＝門、a＝となりの辺との角の開き
const arSides=()=>ARF.tall?[[1,0],[0,1],[-1,0],[0,-1]].map((n,i)=>({n,r:i%2?ARF.H:ARF.W,h:i%2?ARF.W:ARF.H,g:i%2===1,a:1})):ARNX.map((n,i)=>({n,r:ARE.R,h:Math.tan(Math.PI/8)*ARE.R,g:i%4===0,a:Math.tan(Math.PI/8)}));
function arBuild(){const V=[],R=rng(5150),SD=arSides();let n=null,t=null,H=0,RR=0,AK=0;
  // 辺の中の座標（s＝辺にそって, y＝上, r＝外へ）を、試験場の場所に直す
  const P=(s,y,r)=>[ARE.c+n[0]*(RR+r)+t[0]*s,y,ARE.c+n[1]*(RR+r)+t[1]*s];
  const q4=(a,b,c,d,nl,col,k)=>{const N=[n[0]*nl[2]+t[0]*nl[0],nl[1],n[1]*nl[2]+t[1]*nl[0]],p=[a,b,c,d].map(e=>P(...e));for(const i of[0,1,2,0,2,3]){const y=p[i][1],s=(k||1)*(.8+.2*smooth01((y+1)/7));V.push(p[i][0],y,p[i][2],N[0],N[1],N[2],col[0]*s/255,col[1]*s/255,col[2]*s/255,0,0,0);}};
  const ST=[[176,150,118],[188,163,130],[165,139,108],[182,154,116],[158,136,110]],pick=f=>{const c=ST[(R()*ST.length)|0],k=(f||1)*(.92+R()*.16);return c.map(v=>v*k);};
  // 箱：s0..s1, y0..y1, r0..r1。見える面だけ（m：前1 上2 左右4 後ろ8）
  const box=(s0,y0,r0,s1,y1,r1,c,m)=>{m=m==null?7:m;if(m&1)q4([s0,y0,r0],[s1,y0,r0],[s1,y1,r0],[s0,y1,r0],[0,0,-1],c);if(m&2)q4([s0,y1,r0],[s1,y1,r0],[s1,y1,r1],[s0,y1,r1],[0,1,0],c,1.06);if(m&4){q4([s0,y0,r0],[s0,y1,r0],[s0,y1,r1],[s0,y0,r1],[-1,0,0],c,.94);q4([s1,y0,r0],[s1,y1,r0],[s1,y1,r1],[s1,y0,r1],[1,0,0],c,.94);}if(m&8)q4([s0,y0,r1],[s1,y0,r1],[s1,y1,r1],[s0,y1,r1],[0,0,1],c,.9);};
  // アーチの穴のまわり：幅w・立ち上がりh の穴を、上の石の輪で囲む。奥は暗い
  const arch=(s,y0,w,h,r,dp,dk)=>{const N=9,hw=w/2;q4([s-hw,y0,r+dp],[s+hw,y0,r+dp],[s+hw,y0+h+hw,r+dp],[s-hw,y0+h+hw,r+dp],[0,0,-1],dk,.5);q4([s-hw,y0,r],[s-hw,y0+h,r],[s-hw,y0+h,r+dp],[s-hw,y0,r+dp],[1,0,0],pick(.62));q4([s+hw,y0,r],[s+hw,y0+h,r],[s+hw,y0+h,r+dp],[s+hw,y0,r+dp],[-1,0,0],pick(.62));
    const A=i=>{const a=Math.PI*(1-i/N);return[Math.cos(a),Math.sin(a)];};for(let i=0;i<N;i++){const a=A(i),b=A(i+1),o=hw*1.32,c=pick(1.04);q4([s+a[0]*hw,y0+h+a[1]*hw,r],[s+b[0]*hw,y0+h+b[1]*hw,r],[s+b[0]*hw,y0+h+b[1]*hw,r+dp],[s+a[0]*hw,y0+h+a[1]*hw,r+dp],[-(a[0]+b[0])/2,-(a[1]+b[1])/2,0],pick(.6));
      const e=.16;q4([s+a[0]*hw,y0+h+a[1]*hw,r-e],[s+b[0]*hw,y0+h+b[1]*hw,r-e],[s+b[0]*o,y0+h+b[1]*o,r-e],[s+a[0]*o,y0+h+a[1]*o,r-e],[0,0,-1],c);q4([s+a[0]*o,y0+h+a[1]*o,r-e],[s+b[0]*o,y0+h+b[1]*o,r-e],[s+b[0]*o,y0+h+b[1]*o,r+.1],[s+a[0]*o,y0+h+a[1]*o,r+.1],[(a[0]+b[0])/2,(a[1]+b[1])/2,0],c);}};
  // 石積みの面：石を1つずつ。skip（s,y の範囲）の穴はあける
  const wallF=(s0,s1,y0,y1,r,bw,bh,holes,f,ru)=>{q4([s0,y0-2,r+.3],[s1,y0-2,r+.3],[s1,y0,r+.3],[s0,y0,r+.3],[0,0,-1],pick(.6));let row=0;for(let y=y0;y<y1-.05;y+=bh,row++){const yb=Math.min(y1,y+bh);let s=s0-(row%2?bw/2:0);while(s<s1){const w=bw*(.8+R()*.45),a=Math.max(s0,s),b=Math.min(s1,s+w);s+=w;if(b-a<.2)continue;
      const m=(a+b)/2,my=(y+yb)/2;if((holes||[]).some(h=>m>h[0]-h[1]/2*1.3&&m<h[0]+h[1]/2*1.3&&my<h[3]&&my>h[2]-.2))continue;if(ru&&y>ru(m))continue;
      const g=.05,p=R()<.1?.25+R()*.2:R()*.09,c=pick(f);if(R()<.07)for(let i=0;i<3;i++)c[i]*=.8;box(a+g,y+g,r+p,b-g,yb-g,r+.5,c,7);}}
    // 目地（石のすき間の暗い所）
    const H1=(holes||[]).slice().sort((a,b)=>a[0]-b[0]);let s=s0;const jt=(a,b,ya,yb)=>{if(b>a&&yb>ya)q4([a,ya,r+.46],[b,ya,r+.46],[b,yb,r+.46],[a,yb,r+.46],[0,0,-1],[92,74,56]);};if(!ru){for(const h of H1){jt(s,h[0]-h[1]/2,y0,y1);jt(h[0]-h[1]/2,h[0]+h[1]/2,h[3],y1);jt(h[0]-h[1]/2,h[0]+h[1]/2,y0,h[2]);s=h[0]+h[1]/2;}jt(s,s1,y0,y1);}};
  for(let i=0;i<SD.length;i++){const q=SD[i];n=q.n;RR=q.r;H=q.h;AK=q.a;t=[-n[1],n[0]];const LN=H>200/* 長い辺は、石を大きめにして面を減らす */,gate=q.g,yw=ARE.wall,dark=[44,34,28];
    /* 石壁：門は東と西の2つ。ほかの辺は、小さな口が2つ */
    const G=gate?[[0,15,0,17.5]]:LN?Array.from({length:Math.round(H/38)},(_,k,m=Math.round(H/38))=>[(k-(m-1)/2)*76,5,0,7.5]):[[-38,5,0,7.5],[38,5,0,7.5]];wallF(-H,H,0,yw,0,LN?5.2:3.2,LN?1.84:1.22,G.map(h=>[h[0],h[1],h[2],Math.min(h[3],yw)]),1);
    if(!gate)for(const h of G)arch(h[0],0,5,4,0,3.4,dark);
    // 壁の上のふち石と、角柱
    for(let s=-H;s<H;s+=4){if(gate&&Math.abs(s+2)<12)continue;box(s+.05,yw,-.7,Math.min(H,s+4)-.05,yw+.75,2.4,pick(1.1),15);}
    const NC=Math.max(4,Math.round(H/18.4-.5));for(let k=-NC;k<=NC;k++){const s=k*H/(NC+.5);if(gate&&!k)continue;const w=1.25;box(s-w-.35,-1,-1.5,s+w+.35,1.5,.6,pick(1.02));for(let y=1.5;y<yw-1.2;y+=1.8)box(s-w+R()*.06,y,-1.05-R()*.08,s+w-R()*.06,Math.min(yw-1.2,y+1.77),.6,pick(.98));box(s-w-.3,yw-1.2,-1.4,s+w+.3,yw,.6,pick(1.08));}
    // 大きな門：両わきの塔と、鉄の格子
    if(gate){arch(0,0,13,8,-1.2,7,[30,24,20]);for(const e of[-1,1]){for(let y=-1;y<21;y+=1.6)box(e*12-4.6+R()*.1,y,-3.4-R()*.12,e*12+4.6-R()*.1,y+1.56,5,pick(1),7);box(e*12-5.2,21,-4,e*12+5.2,22.2,5.6,pick(1.12));for(const a of[-3.6,0,3.6])box(e*12+a-1.1,22.2,-3.8,e*12+a+1.1,24.2,-1.8,pick(1.05),15);box(e*12-.9,11,-3.62,e*12+.9,15.5,-3.3,[26,20,17],1);}
      for(let y=16.4;y<20;y+=1.2)for(let s=-7.4;s<7.4;s+=2.5)box(s+.05,y+.04,-1.9,Math.min(7.4,s+2.5)-.05,y+1.16,3,pick(1),7);box(-7.6,20,-2.6,7.6,21,3.4,pick(1.12));
      for(let s=-6;s<=6;s+=1.2)box(s-.16,0,2.2,s+.16,14.5,2.5,[62,54,50],5);for(let y=1.4;y<14;y+=1.8)box(-6.4,y,2.1,6.4,y+.3,2.45,[70,60,54],3);}
    // 観客席：段。ところどころ石が欠け、階段の通路がある
    const NW=Math.max(2,Math.round(H/36.8-.25)),AW=H/(NW+.25);const NR=15,dr=1.9,dy=1.02,r0=2.4;for(let k=0;k<NR;k++){const y=yw-.2+k*dy,r=r0+k*dr,h=H+r*AK;let s=-h;while(s<h){const w=(LN?9:5)+R()*4,a=s,b=Math.min(h,s+w);s+=w;if(gate&&a<17&&b>-17&&r<6.5)continue;const ai=Math.round(((a+b)/2)/AW),nr=Math.abs((a+b)/2-ai*AW)<1.4,dn=R()<.05?.55:0;box(a+.03,y-1.2,r,b-.03,y+dy-.12-dn,r+dr+.5,pick(k%2?.93:1),nr?3:7);}
      // 通路の階段
      for(let c=-NW;c<=NW;c++){const s=c*AW;if(gate&&!c)continue;for(let e=0;e<2;e++)box(s-1.3,y-.5,r-.02+e*dr/2,s+1.3,y+dy*(e+1)/2-.06,r+dr*(e+1)/2+.1,pick(.8),7);}}
    // 上の回廊：アーチの並ぶ壁。上は崩れて高さが不ぞろい
    const rb=r0+NR*dr+1,yb=yw+NR*dy-.4,hb=H+rb*AK,nb=Math.max(16,Math.round(hb/6.2)),bw=2*hb/nb,seed=i*7.3,top=s=>yb+13.2+(fbm((s+500)/26,seed,141,2)-.55)*17,AH=[];for(let k=0;k<nb;k++){const s=-hb+(k+.5)*bw;if(top(s)>yb+9.5&&top(s-4)>yb+9&&top(s+4)>yb+9)AH.push([s,5.2,yb,yb+7.9]);}
    box(-hb,yb-1.4,rb-1,hb,yb,rb+.4,pick(.95),3);wallF(-hb,hb,yb,yb+15.5,rb,3.4,1.5,AH,.97,s=>top(s));for(const h of AH)arch(h[0],yb,5.2,4.4,rb,2.6,[150,140,126]);
    for(let s=-hb;s<hb;s+=3.4){const y=Math.min(yb+15.5,top(s+1.7));if(y>yb+.5){q4([s,yb-26,rb+3],[s+3.4,yb-26,rb+3],[s+3.4,y,rb+3],[s,y,rb+3],[0,0,1],pick(.85));q4([s,y,rb+.4],[s+3.4,y,rb+.4],[s+3.4,y,rb+3],[s,y,rb+3],[0,1,0],pick(1.05));}else q4([s,yb-26,rb+3],[s+3.4,yb-26,rb+3],[s+3.4,yb,rb+3],[s,yb,rb+3],[0,0,1],pick(.85));}
    // 壁ぎわに落ちた石
    for(let k=0;k<Math.round(H/9.2);k++){const s=(R()*2-1)*H*.95,r=-1-R()*4.5,z=.5+R()*1.1;if(gate&&Math.abs(s)<14)continue;box(s-z,-.4,r-z*.7,s+z*R(),.3+z*.8,r+z*.6,pick(.95),15);}}
  // 角の柱
  for(const q of SD){n=q.n;RR=q.r;H=q.h;t=[-n[1],n[0]];for(let y=-1;y<yw_();y+=1.7)box(H-1.9+R()*.1,y,-1.7,H+1.9-R()*.1,y+1.66,3,pick(1),7);box(H-2.4,yw_(),-2.3,H+2.4,yw_()+1.1,3.4,pick(1.1),15);}
  function yw_(){return ARE.wall+4.6;}
  const m=mkMesh(),T=new Float32Array(V);gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);m.tri.count=T.length/STRIDE;return m;}
const arWM=()=>M4.tr(TC.loc.x0,TC.loc.hb,TC.loc.z0);
{const _c=courseDraw;courseDraw=function(WM){_c.apply(this,arguments);if(TC.on&&TC.kind==='arena'){if(!AR.mesh)AR.mesh=arBuild();drawMesh(AR.mesh,M4.mul(WM,arWM()),{noLines:1});}};}
/* ---------- 置き替え ---------- */
const arDum={an:'',front:1,zones:Object.fromEntries(ZK.map(k=>[k,{hp:1,ar:0,arm:0}])),comps:[],weaps:[],hl:2,hw:1,H:2,cl:.5,FY:1,wt:20,dmg:{z:{},c:{}}};
// T＝VEH の代わりにする物（無ければ、遠くに何もないことにする）、o＝CB.opp の代わりにする物
function arAs(T,o,f){const V=VEH,s=[V.x,V.y,V.z,V.h,V.v,V.om,V.tip,CB.me,CB.meVer,CFG.dmg,CB.opp,FRONT,STATS.weight,CB.back],Q=T||arDum;
  if(T){V.x=T.x;V.y=T.y;V.z=T.z;V.h=T.h;V.v=T.v||0;}else{V.x+=6000;V.v=0;}V.om=0;V.tip=null;CB.me=Q;CB.meVer=CB.ver;CFG.dmg=Q.dmg;CB.opp=o;FRONT=Q.front;STATS.weight=Q.wt||(Q.an?rmWt(Q):20);CB.back=!!T;
  try{return f(Q);}finally{if(T){T.x=V.x;T.z=V.z;T.v=V.v;T.h=V.h;}[V.x,V.y,V.z,V.h,V.v,V.om,V.tip,CB.me,CB.meVer,CFG.dmg,CB.opp,FRONT,STATS.weight,CB.back]=s;}}
const arC=O=>[O.x-TC.loc.x0-ARE.c,O.z-TC.loc.z0-ARE.c],arD=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),arLive=O=>!O.dead&&!O.gone&&!(O.car&&cbWreck(O,O.dmg));
// 闘技場の内側に収める。壁へ向かって進んでいるときは、壁に沿う向きへ流す
function arKeep(O,m){const[u,v]=arC(O),[d,n]=arOct(u,v),lim=ARE.R-m;if(d<=lim)return;const e=d-lim;O.x-=n[0]*e;O.z-=n[1]*e;if(O.ft&&e>.5)for(const f of O.ft){f.p[0]-=n[0]*e;f.p[2]-=n[1]*e;}
  const dr=(O.front||1)*(O.v<0?-1:1),hx=Math.cos(O.h)*dr,hz=Math.sin(O.h)*dr;if(hx*n[0]+hz*n[1]>.05&&!O.car&&!O.dead){const s=hz*n[0]-hx*n[1]>=0?1:-1;O.h=Math.atan2(n[0]*s-n[1]*.12,-n[1]*s-n[0]*.12);}else if(O.car&&hx*n[0]+hz*n[1]>.3)O.v*=.9;}
/* ---------- ねらう相手 ---------- */
const arAll=()=>AR.U.concat(HU.L);
function arPick(O,A){if(O.car&&O.rnow){const q=aiPick(O);if(q)return q;}let b=null,m=1e9;if(O.K&&O.K.mk&&!O.side){/* 野生のムカデは、いちばん近い物を襲う */for(const q of A)if(q!==O&&arLive(q)&&!(q.dg>.5)&&arD(q,O)<m){m=arD(q,O);b=q;}return b;}const foe=q=>q!==O&&arLive(q)&&!(q.dg>.5&&!q.K.atk);
  if(O.side){for(const q of A){if(!foe(q))continue;if(q.side===3-O.side||!q.side&&q.K&&(q.K.atk||q.K.rage||q.K.mk)&&(q.K.mk||q.T===O&&arD(q,O)<45)){const d=Math.max(0,arD(q,O)-q.hl)+(O.car&&O.guns?12*A.filter(w=>w!==O&&w.T===q&&w.side===O.side).length:0)+(q===O.T?-10:0);if(d<m){m=d;b=q;}}}return b;}
  // 野生：襲う種類は、近くに来た車両をおそう。おとなしい種類は、近くの車両と、襲ってくる物から逃げる
  const K=O.K,see=Math.max(30,K.see||0);if(K.gi)return null;for(const q of AR.U){if(!foe(q)||!K.atk&&Math.abs(q.v)<.5)continue;const d=arD(q,O);if(d<(K.atk?Math.min(70,see):see)&&d<m){m=d;b=q;}}return b;}
/* ---------- 近接と射撃の期待値 ---------- 「おまかせ」が戦い方を選ぶのに使う（js/arena-ai.js）
   1秒の威力×相手の守りを貫ける割合×当たる割合（数字は仮） */
function arEV(U,T,mel,R){const mm=[];for(const z of['F','L','R','B'])if(T.zones&&T.zones[z])mm.push(cbPlate(T,T.dmg,z).mm);const pen=p=>mm.length?mm.reduce((a,m)=>a+(p>=m?1:p>=m*.6?.35:.04),0)/mm.length:1;
  const C=cbCtrl(U,U.dmg,null),D=clamp(.42*(U.maxR||200),26,85),hit=(q,man)=>(q.k==='missile'?.7*(1-wkLose(q,D))*(1+2*WKB.k)/* 爆風で、近い2つの面も傷む */:q.k==='mortar'?.7:clamp(Math.min(T.hl,(T.H||3)*.5)/(D*q.s*3.2+.01)*.6,.12,.9))*(man?1:cbFarK(D));let g=0;
  for(const w of C.list){const m=C.man.includes(w),W=cbW(w);g+=W.d*W.f*pen(W.p)*hit(W,m);for(const q of w.st.sub||[])g+=q.d*q.f*w.sk*pen(q.p)*hit(q,m);}g/=wkShr(C.list);
  const a=mel.reduce((s,m)=>s+m.d*pen(m.p)/(m.t*1.05+1),0);let r=0;for(const q of R){const e=Math.min(6,rmPow(U.wt||20,Math.min(U.spd,48)*.7/MVW));r=Math.max(r,(q.K.d*rmZ(q.z)*e*pen(q.K.p*(.7+.3*q.z)*rmPen(e)))/8);}return{g,a,r};}
/* ---------- 車両の動き ---------- */
const arGuns=U=>U.weaps.filter(w=>!cbBroken(U.dmg,w)),arBoxD=(U,T)=>{const l=cbToL(U,[T.x,T.y,T.z]);return Math.hypot(Math.max(0,Math.abs(l[0])-U.hl),Math.max(0,Math.abs(l[2])-U.hw))-Math.min(T.hl,T.hw);};
function arCar(U,dt){if(U.cr){if(mkArHeld(U,dt))return;/* 機械のハマガニは、動きも攻撃も js/creature.js */const T=U.T;if(T)U.hurtT=1;/* 闘技場では、遠くの相手にも向かっていく */U.y+=(groundH(U.x,U.z)-U.y)*Math.min(1,dt*8);arAs(T,U,me=>crStep(U,dt,me,me.dmg,cbSpeedMul(U,U.dmg)));{/* 背の低い相手には、ハサミの先が上を通ってしまう。届く近さなら当てる */const C=U.cr,K=C.K;if(T&&arLive(T)&&C.st==='hit'&&!C.hit&&C.t<.08&&Math.max(0,arD(U,T)-Math.min(T.hl,T.K&&T.K.gi?30:99))<K.reach+1){C.hit=true;const q=C.kd==='S'?K.slam:K.pinch;arBlow(U,T,C.arms[C.n].s>0?'右のハサミ':'左のハサミ',q.d,q.p);}}arKeep(U,U.hl+2);return;}
  const D=U.dmg,om=cbSpeedMul(U,D),T=U.T,hd=mkArHeld(U,dt);U.guns=arGuns(U).length;const mel=U.mel.filter(m=>!cbBroken(D,m.c)),M=T||AR.t>0&&U.rnow?aiMove(U,T,mel,dt):null,nr=!!(M&&M.nr),ram=!!(M&&M.ram);let tv=0,rev=1;
  if(!hd){if(om>0&&U.spd>0&&(M||U.v)){const[u,v]=arC(U),e=arOct(u,v)[0]/ARE.R;let mx=M?M.mx:0,mz=M?M.mz:0,sp=M?M.sp:0;const stay=!mx&&!mz;
    if(e>.8&&!LND.on){const w=(e-.8)*7,m=arMid(u,v),a=u-m[0],b=v-m[1],l=Math.hypot(a,b)||1;mx-=a/l*w;mz-=b/l*w;}
    // 動いているときは、味方・残骸・ほかの車両をよける向きを選ぶ（js/arena-ai.js の aiAvoid）。止まっているときは、近すぎる物から離れる
    if(!stay){let k;[mx,mz,k]=aiAvoid(U,T,M,mx,mz,sp,dt);sp*=k;}
    else for(const q of AR.U)if(q!==U&&!(nr&&q===T)){const a=U.x-q.x,b=U.z-q.z,d=Math.hypot(a,b)||1,r=U.hl+q.hl+5;if(d<r){mx+=a/d*(1-d/r)*1.6;mz+=b/d*(1-d/r)*1.6;}}
    if(stay&&M&&M.face!=null&&Math.hypot(mx,mz)<.25){const tr=clamp(11/(U.hl*2+3),.4,1.5)*(.45+.55*om),e=cbWrap(M.face-U.h);/* 脚の車両は、8度ずれるまで立って待ち、足踏みして一度に向き直る。少しずつ回し続けると、足を上げたまま固まって見える */U.tng=!U.lg||Math.abs(e)>(U.tng?.02:.14);if(U.tng)U.h=cbWrap(U.h+clamp(e,-tr*dt,tr*dt));}/* 止まって、硬い面を向ける */
    else if(mx||mz){let dh=cbWrap(Math.atan2(mz*U.front,mx*U.front)-U.h);/* 後ろ向きに走るのは、前を相手に向けたまま下がるときと、短い間だけ。長くなるときは向きを変えて前へ走る。前と後ろを細かく切り替えない */const bk=ram&&U.bk>0||U.abk/* 弾薬庫のある面を見せないため。js/ammo-face.js */||T&&Math.hypot(mx,mz)>0&&arD(U,T)<75&&(mx*(T.x-U.x)+mz*(T.z-U.z))/(Math.hypot(mx,mz)*(arD(U,T)||1))<(U.rv?-.2:-.55);if(Math.abs(dh)>(U.rv?1.4:U.abk?1.6:2.05)&&(!nr||U.bk>0)&&(bk||!(U.rn>0)&&(U.rt||0)<2)){dh=cbWrap(dh+Math.PI);rev=-1;U.rt=bk?0:(U.rt||0)+dt;if(U.rt>=2)U.rn=4;}else{const q=U.rn>0&&Math.abs(dh)>1/* 向きを変えると決めたら、変え終わるまで続ける。途中でやめて後ろ向きに走り出すと、街の狭い道で向きを変えられず、行ったり来たりした（2027-01-02） */;U.rn=Math.max(q?.1:0,(U.rn||0)-dt);if(!(U.rn>0))U.rt=0;}U.rv=rev<0;const tr=clamp(11/(U.hl*2+3),.4,1.5)*(.45+.55*om);U.h=cbWrap(U.h+clamp(dh,-tr*dt,tr*dt));tv=sp*om*rev*(Math.abs(dh)<.6?1:Math.abs(dh)<1.2?.5:.2)*(rev<0?.7:1);}}
  U.v+=clamp(tv-U.v,-(om>0?14:6)*dt,(ram&&!U.bk?15:8)*dt);U.x+=U.front*Math.cos(U.h)*U.v*dt;U.z+=U.front*Math.sin(U.h)*U.v*dt;arKeep(U,U.hl+2);
  if(U.frames){const dh=U._h0==null?0:cbWrap(U.h-U._h0);U._h0=U.h;const mv=U.v*dt,tn=Math.abs(dh)*U.W*.5;U.trav+=mv*U.front;if(U.lg){U.ph+=legAdv(U,Math.abs(mv)+tn,dt)*(mv<-1e-4?-1:1);U.still=Math.abs(mv)+tn>.06*dt?0:U.still+dt;}
    const k=U.lg?(U.still>.4?U.N:Math.floor(((U.ph%1)+1)%1*U.N)%U.N):Math.floor((((U.trav/U.P)%1)+1)%1*U.N)%U.N;U.ops=legOp(U,k);}
  U.y+=(groundH(U.x,U.z)-U.y)*Math.min(1,dt*8);{const ex=Math.cos(U.h),ez=Math.sin(U.h),hl=U.hl,hw=U.hw,k=Math.min(1,dt*4),l=U.lg?1-(U.lev||0):1,g=(a,b)=>groundH(U.x+a,U.z+b);U.pt+=(Math.atan((g(ex*hl,ez*hl)-g(-ex*hl,-ez*hl))/(2*hl))*l-U.pt)*k;U.rl+=(-Math.atan((g(-ez*hw,ex*hw)-g(ez*hw,-ex*hw))/(2*hw))*l-U.rl)*k;}}
  RCX.step(U,dt);
  if(om<=0&&cbWreck(U,D))return;
  // 撃つ
  if(T&&U.guns)arAs(T,U,()=>cbShoot(U,D,{x:U.x,y:U.y,z:U.z,h:U.h},U.wst,T,T.dmg,{x:T.x,y:T.y,z:T.z,h:T.h},dt,false,null));
  // 腕でなぐる・はさむ
  U.act=Math.max(0,(U.act||0)-dt);if(U.act>0&&U.strike)U.ops=arStrike(U,U.act>.42?0:1);
  if(T)for(const m of mel){m.cd-=dt;const o=cbToW(U,m.c.pos),g=Math.max(0,Math.hypot(T.x-o[0],T.z-o[2])-(T.K&&T.K.gi?22*(T.K.sc||1):Math.min(T.hl,T.hw)));if(m.hit>0){m.hit-=dt;if(m.hit<=0&&g<m.r+1.5){arBlow(U,T,ARMK[m.k].n,m.d,m.p);U.v*=.4;}continue;}if(m.cd<=0&&g<m.r){m.cd=m.t*(.8+Math.random()*.5)+.7;m.hit=.32;U.act=.74;}}
}
// 1回なぐる・ぶつける
function arBlow(U,T,nm,d,p){arAs(T,U,()=>{const TS={x:T.x,y:T.y,z:T.z,h:T.h},l=arD(U,T)||1,H=rmHit(TS,T,[U.x,T.y+Math.min((T.H||3)*.55,U.H*.7),U.z],[(U.x-T.x)/l,(U.z-T.z)/l]);const go=(k,h)=>cbResolve({w:{name:nm},W:{k:'claw',d:d*k,p},mine:false,from:U,to:T},h);if(T.an&&H.pl[1]<T.FY){const pl=H.pl.slice();pl[1]=Math.min(T.H*.85,T.FY+.5);go(.6,Object.assign({},H,{pl}));go(.4,H);}else go(1,H);rmSpark(H.p,6,.8);bjSound(.6);});}
// 車両どうし・車両と生き物の当たり
const ARRM=new Map();
function arHit(dt){const U=AR.U;for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){let a=U[i],b=U[j];if(arD(a,b)>a.hl+a.hw+b.hl+b.hw+14)continue;if(Math.abs(b.v)>Math.abs(a.v))[a,b]=[b,a];if(a.side===b.side||!arLive(a)||b.gone)continue;/* 味方どうしと残骸は、下の bhArena が押し離す */
    const k=a.id*1e5+b.id,S=ARRM.get(k)||{opp:b,arm:true,tk:0,kx:0,kz:0,gap:99,cd:0};Object.assign(RMC0,S);arAs(a,b,()=>rmTouch(b,dt));ARRM.set(k,Object.assign({},RMC0));}
  for(const a of U){const R=rmLive(a,a.dmg),ok=arLive(a);for(const O of HU.L){if(O.dead||O.gone||O.dg>.3)continue;const d=arD(a,O),gi=O.K.gi;if(d>a.hl+a.hw+(gi?80*(O.K.sc||1):O.hl+O.hw)+12)continue;
      if(ok&&(O.side!==a.side||!a.side))arAs(a,O,()=>{const MS=cbMeS();rmWild(O,dt,a,MS,a.dmg,R.length?R:rmBare(a));});/* ラムがなければ車体でぶつかる（自分も傷む） */}}}
/* ---------- 1コマ ---------- */
function arTick(dt){AR.t+=dt;eydTick(dt);aiTeams();const A=arAll(),me=O=>{if((O.tt=(O.tt||0)-dt)>0&&O.T&&arLive(O.T)&&A.indexOf(O.T)>=0)return;O.tt=.7+Math.random()*.4;O.T=arPick(O,A);};
  for(const U of AR.U){if(arLive(U))me(U);else U.T=null;if(!U.gone)arCar(U,dt);}arHit(dt);
  for(const O of HU.L.slice()){if(O.K.mk){me(O);mkArStep(O,A,dt);continue;}if(mkArHeld(O,dt)){if(cbWreck(O,O.dmg))arAs(null,O,()=>huStep(O,0));continue;}if(!O.dead){me(O);
      // 勢力の生き物も、近くに獲物がいて敵が遠ければ、食べに行く
      let T=O.T;const E=WLDHN[O.an]?WLDHN[O.an].eat:O.K.bug&&O.K.atk?O.K.eat:null;if(E&&T&&O.side){const d=arD(T,O);if(O.md==='prey'?d>26:d>45&&!(O.fu>0)&&HU.L.some(q=>!q.dead&&!q.gone&&q.side!==O.side&&E.includes(q.an)&&arD(q,O)<70))T=null;}
      if(T&&O.K.md==='amb'&&O.md!=='hunt'&&(O.side||AR.t>22)/* 勢力の生き物は、待ちぶせしないで最初から向かう */){O.md='hunt';O.mad=1;}if(T)O.st=24;
      if(O.K.gi&&!O.K.rage){const[u,v]=arC(O);const m=arMid(u,v);if(arOct(u,v)[0]>120)O.h=cbWrap(O.h+clamp(cbWrap(Math.atan2(m[1]-v,m[0]-u)-O.h),-.12*dt,.12*dt));}
      arAs(LND.on?lndLure(O,T,dt):T,O,()=>huStep(O,dt));}
    else arAs(null,O,()=>huStep(O,dt));
    arKeep(O,O.K.gi?34*(O.K.sc||1):O.hl+1.5);}
  bhArena(dt);// 体どうしの当たり（js/body-hit.js）
  HU.L=HU.L.filter(O=>!O.gone&&!(O.dead&&O.left<=0));
  // 弾
  const nx=[];for(const s of CB.shots){const go=arAs(s.to,s.from,()=>cbShotStep(s,dt));if(!go)continue;const[u,v]=arC(s),d=arOct(u,v)[0];if(d>ARE.R+(s.y>ARE.wall?30:0)&&s.y<ARE.wall+24){if(!GF.wall(s,[s.x,s.y,s.z]))CB.fx.push({x:s.x,y:s.y,z:s.z,r:.6,gr:1.6,col:[.72,.64,.52],a:.6,life:.9,max:.9,vy:.3});continue;}nx.push(s);}CB.shots=nx;
  for(const f of CB.fx){f.life-=dt;f.y+=(f.vy||0)*dt;f.r+=(f.gr||0)*dt;}CB.fx=CB.fx.filter(f=>f.life>0);if(CB.fx.length>500)CB.fx.splice(0,CB.fx.length-500);for(const t of CB.txt)t.life-=dt;CB.txt=CB.txt.filter(t=>t.life>0).slice(-8);
  if(!AR.win){const n=arCount();if(AR.n0[1]&&AR.n0[2]&&(!n[1]||!n[2])){AR.win=!n[1]&&!n[2]?'draw':n[1]?1:2;AR.winT=AR.t;arUi();}}}
const arCount=()=>{const n=[0,0,0];for(const O of arAll())if(arLive(O))n[O.side]++;return n;};
/* ---------- 見る所 ---------- VEH は、見ている所に置く目印として使う（地面や影は VEH のまわりを細かく描くため） */
function arFocus(dt){const L=arAll().filter(arLive),w=AR.look>=0?AR.see:null;if(w&&(!arLive(w)||arAll().indexOf(w)<0)&&(AR.seeT=(AR.seeT||0)+dt)>2.5){AR.look=-1;AR.see=null;AR.seeT=0;arUi();}
  let x=0,z=0,n=0;if(AR.see){x=AR.see.x;z=AR.see.z;n=1;}else{for(const O of L)if(O.side||!AR.n0[1]&&!AR.n0[2]){x+=O.x;z+=O.z;n++;}}if(!n){const q=AR.f;x=q[0];z=q[1];n=1;}x/=n;z/=n;const k=dt?1-Math.exp(-dt*(AR.see?5:.9)):1;AR.f[0]+=(x-AR.f[0])*k;AR.f[1]+=(z-AR.f[1])*k;
  VEH.x=AR.f[0];VEH.z=AR.f[1];VEH.h=0;VEH.v=0;VEH.pitch=VEH.roll=0;VEH.y=groundH(VEH.x,VEH.z);if(!AR.see&&AR.auto&&dt){/* 全体を見ている間は、散らばりに合わせて寄り引きする。自分で寄り引きしたら、まかせる */let q=0;for(const O of L)if(O.side||!AR.n0[1]&&!AR.n0[2])q=Math.max(q,arD(O,VEH)+O.hl);const mk=HU.L.some(O=>O.K.mk);cam.dist+=(clamp(q*1.35+22,mk?190:40,ARF.tall?640:mk?270:210)-cam.dist)*(1-Math.exp(-dt*.8));}
  cam.ty=AR.see?clamp((AR.see.H||3)*.55,1.2,40):3;if(TER.cx==null||Math.hypot(VEH.x-TER.cx,VEH.z-TER.cz)>100)recenterTerrain();}
function arFrame(dt){if(AR.st==='fight'&&!AR.pause){const n=Math.max(1,Math.ceil(dt*AR.sp/.034));for(let q=0;q<n;q++)try{arTick(dt*AR.sp/n);}catch(e){/* 1コマの間違いで、画面ごと止まらないように */console.error(e);break;}}arFocus(dt);}
/* ---------- 描く ---------- */
// 画面の外にいる車両は描かない
function arSee(U,M){const x=U.x,y=U.y+(U.H||4)/2,z=U.z,r=U.hl*1.5+U.hw+4,w=M[3]*x+M[7]*y+M[11]*z+M[15];if(w<-r)return false;const X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],q=Math.max(w,.1),e=r*2.6;return Math.abs(X)<q+e&&Math.abs(Y)<q+e;}
function arDraw(sky,t,main){const PV=main?M4.mul(VPm,worldMatrix()):null,vis=main?1e9:AR.shR*1.25,sp=cbSprites;cbSprites=()=>{};const o=CB.opp;try{for(const U of AR.U){if(!U.ops||U.gone||arD(U,VEH)>vis||PV&&!arSee(U,PV))continue;CB.opp=U;FARL=main?farLv(U):Math.max(1,farLv(U));cbDraw(sky);}}finally{FARL=0;CB.opp=o;cbSprites=sp;}
  if(main){if(HU.L.length)huDraw(sky);setMainCommon(sky);cbSprites(worldMatrix());}}
/* ---------- 用意する ---------- */
/* 組み立てた形を小さく詰める（2026-12-30。作者の報告「戦闘やレースの画面で読み込みが止まり、映像が黒や白で止まる」）。
   そのままだと1台で最大180MB、8種類で約770MB になり、描く部品の記憶が足りなくなると画面が空のまま止まる。
   1つの点を48バイトから32バイトにし（向きと色は小さい数で持つ）、同じ点は1回だけ持って番号で呼ぶ。見た目は変わらない。
   決まり：詰めたあとの形は、点の列を読んだり書き換えたりできない。塗装の基準（ptGpu）は詰める前に入れる。自分の車両とも共用する形（腕など、R.GM の外の物）は詰めない */
function arPack(R){const S=new Set(),walk=v=>{if(!v||typeof v!=='object'||ArrayBuffer.isView(v))return;if(v.tri&&v.lin){S.add(v);return;}if(v instanceof Map){v.forEach(walk);return;}for(const k in v)if(k!=='parts')walk(v[k]);};
  walk(R.GM);walk(R.LEGM);walk(R.BIPM);for(const e of R.VS.rot||[])walk(e.mesh);for(const e of R.VS.dpan||[]){walk(e.mesh);walk(e.gmesh);}
  for(const F of[...(R.frames||[]),R.ops,...(R.strike||[]),...(R.cr?Object.values(R.cr.sets).flat():[])])for(const o of F||[])if(o.m&&o.o&&o.o.paint&&o.m.pr===undefined&&S.has(o.m))ptGpu(o.m);
  let n=0;for(const m of S)if(!m.tri.ib)n=Math.max(n,m.tri.count);let sz=1024;while(sz<n*1.6)sz*=2;const W={A:new Float32Array(n*STRIDE),O:new Uint32Array(n*8),X:new Uint32Array(n),H:new Int32Array(sz)};/* 作業の場所は、いちばん大きい形の分を1回だけ用意して使い回す */
  for(const m of S)try{packMesh(m,W);}catch(e){console.warn('形を詰められません',e);}}
/* 遠い車両の軽い形（作者の指摘 2027-01-01「戦闘試験の画面がカクつく」。10台で1コマに約1500万の三角形を描いていた）。
   小さいます（FARC の広さ。m）の中で、向きと色の近い点を1つにまとめ、つぶれた三角形を捨てた番号の表を、元の表の後ろに足す。点は増えない。
   決まり：使うのは、ます1つが画面の約1点より小さく見える距離だけ（farLv）。目に見える形・段・凹凸は減らさない。影は、影の絵の1点（約0.16m）より細かい形が写らないので、いつも1つ目の軽い形で描く */
const FARC=[.05,.12];let FARL=0;
function farIdx(O,X,n,q,W){const fl=new Float32Array(O.buffer),out=[],H=W.H,Y=new Uint32Array(q),K=new Int32Array(q*4);let pv=X;
  for(const c of FARC){let sz=1024;while(sz<q*1.6)sz*=2;H.fill(-1,0,sz);const mk=sz-1,s10=v=>(v&1023)<<22>>22,g=v=>v>220?2:v<-220?0:1;
    for(let i=0;i<q;i++){const o=i*8,N=O[o+3],C=O[o+4],a=Math.floor(fl[o]/c),b=Math.floor(fl[o+1]/c),d=Math.floor(fl[o+2]/c),e=g(s10(N))|g(s10(N>>>10))<<2|g(s10(N>>>20))<<4|(C>>>5&7)<<6|(C>>>13&7)<<9|(C>>>21&7)<<12|(Math.round(fl[o+5]*8)&65535)<<15,p=i*4;K[p]=a;K[p+1]=b;K[p+2]=d;K[p+3]=e;
      let h=Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(d,83492791)^Math.imul(e,0x9E3779B1);h=(h^h>>>15)&mk;for(;;){const r=H[h];if(r<0){H[h]=i;Y[i]=i;break;}const k=r*4;if(K[k]===a&&K[k+1]===b&&K[k+2]===d&&K[k+3]===e){Y[i]=r;break;}h=h+1&mk;}}
    const A=[];for(let i=0;i<n;i+=3){const a=Y[X[i]],b=Y[X[i+1]],d=Y[X[i+2]];if(a!==b&&b!==d&&a!==d)A.push(a,b,d);}out.push(A);}
  return out;}
function farLv(U){const W=worldMatrix(),y=U.y||0,d=Math.hypot(...[0,1,2].map(i=>W[i]*U.x+W[4+i]*y+W[8+i]*U.z+W[12+i]-eye[i]))-Math.hypot(U.hl||0,U.hw||0),p=d>0?focal*(glc.height/CH)/d:1e9;return p*FARC[1]<1.1?2:p*FARC[0]<1.1?1:0;}
function packMesh(m,W){const t=m.tri,n=t.count;if(!n||t.ib||m.rg)return;const A=W.A.subarray(0,n*STRIDE);gl.bindBuffer(gl.ARRAY_BUFFER,t.buf);gl.getBufferSubData(gl.ARRAY_BUFFER,0,A);
  const I=new Uint32Array(A.buffer),O=W.O,X=W.X.subarray(0,n),c8=v=>v<=0?0:v>=1?255:v*255+.5|0,n8=v=>Math.round((v<-1?-1:v>1?1:v)*511)&1023;let sz=1024;while(sz<n*1.6)sz*=2;const H=W.H.fill(-1,0,sz),mk=sz-1;let q=0;
  for(let i=0,a=0;i<n;i++,a+=STRIDE){const o=q*8;O[o]=I[a];O[o+1]=I[a+1];O[o+2]=I[a+2];O[o+3]=n8(A[a+3])|n8(A[a+4])<<10|n8(A[a+5])<<20;O[o+4]=c8(A[a+6])|c8(A[a+7])<<8|c8(A[a+8])<<16|0xff000000;O[o+5]=I[a+9];O[o+6]=I[a+10];O[o+7]=I[a+11];
    let h=0;for(let k=0;k<8;k++)h=Math.imul(h^O[o+k],0x9E3779B1)^(h>>>15);h=(h^h>>>16)&mk;
    for(;;){const e=H[h];if(e<0){H[h]=q;X[i]=q++;break;}const p=e*8;if(O[p]===O[o]&&O[p+1]===O[o+1]&&O[p+2]===O[o+2]&&O[p+3]===O[o+3]&&O[p+4]===O[o+4]&&O[p+5]===O[o+5]&&O[p+6]===O[o+6]&&O[p+7]===O[o+7]){X[i]=e;break;}h=h+1&mk;}}
  const vb=gl.createBuffer(),ib=gl.createBuffer(),sm=q<65536,F=farIdx(O,X,n,q,W);gl.bindVertexArray(t.vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,O.subarray(0,q*8),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);{const sz=sm?2:4,T=sm?Uint16Array:Uint32Array;let a=n;for(const f of F)a+=f.length;const D=new T(a);D.set(X);a=n;t.fr=F.map(f=>{D.set(f,a);const r=[f.length,a*sz];a+=f.length;return r;});gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,D,gl.STATIC_DRAW);}
  gl.vertexAttribPointer(VLOC.aPos,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(VLOC.aNor,4,gl.INT_2_10_10_10_REV,true,32,12);gl.vertexAttribPointer(VLOC.aCol,4,gl.UNSIGNED_BYTE,true,32,16);gl.vertexAttribPointer(VLOC.aKind,1,gl.FLOAT,false,32,20);gl.vertexAttribPointer(VLOC.aWrap,2,gl.FLOAT,false,32,24);
  gl.bindVertexArray(null);gl.deleteBuffer(t.buf);t.buf=vb;t.ib=ib;t.it=sm?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;t.hh=null;}
// 車両：同じ車両は1回だけ組み立てて、形を使い回す。傷み・武器の向き・足の運びは1台ずつ
/* 選ぶ画面に出す、車両の重さ（t）。絵は組み立てず、設定だけを順に入れて重さを数え、いまの車両へ戻す。同じ車両は1度だけ数える */
const ARWT=new Map(),arWk=s=>s.sample||'d:'+s.data;
function arWts(L){L=L.filter(s=>!ARWT.has(arWk(s)));if(!L.length)return;const snap=snapshot(),pVS=VS,pL=LEGM,pM=mode,pE=editMode,pC=curLv,pU=vehUiReset,pS=STATS;LEGM=null;CB.building=true;
  try{vehUiReset=()=>{};for(const s of L)try{if(s.sample)SAMPLEV[s.sample].f();else restore(JSON.parse(s.data));rebuildOcc();buildTrack();fyFit();if(bgOn()){bgToParts();rebuildOcc();}calcStats();ARWT.set(arWk(s),STATS.weight);}catch(e){console.warn(e);ARWT.set(arWk(s),0);}}
  finally{VS=pVS;LEGM=pL;vehUiReset=pU;restore(JSON.parse(snap));rebuildOcc();buildTrack();fyFit();STATS=pS;GLtrackKey='';mode=pM;editMode=pE;curLv=pC;CB.building=false;try{renderSide();}catch(e){}}}
function arModel(src){const k=src.sample||'d:'+src.data;let R=AR.M.get(k);if(R)return R;AR.build=1;try{R=cbBuildOpp(src);}finally{AR.build=0;}if(R){/* 描くのに要る物だけを残す（面の元の一覧は大きく、何台も持つと iPad の記憶が足りなくなる） */for(const e of R.VS.rot||[])e.parts=null;R.VS={dpan:R.VS.dpan,rot:R.VS.rot};arPack(R);AR.M.set(k,R);}return R;}
const arKey=src=>src.sample||'d:'+src.data;
let arId=0;
function arUnit(R,side){const st=new Map(),C=R.comps.map(c=>{const q=Object.assign({},c);delete q._st;st.set(c,q);return q;}),U=Object.assign({},R,{car:1,side,id:++arId,comps:C,weaps:R.weaps.map(w=>st.get(w)||Object.assign({},w)),dmg:{z:{},c:{}},wst:{},v:0,h:0,pt:0,rl:0,x:0,y:0,z:0,trav:Math.random()*9,ph:Math.random(),still:9,jt:Math.random()*3,orbit:Math.random()<.5?1:-1,rc:null,_h0:null,bk:0});
  if(R.rams)U.rams=R.rams.map(r=>Object.assign({},r,{c:st.get(r.c)||r.c}));if(R.rmF){U.zones=Object.assign({},R.zones,{F:Object.assign({},R.zones.F)});}
  if(R.cr){U.cr=Object.assign({},R.cr);U.mel=[];crStart(U);return U;}
  U.mel=C.filter(c=>c.kind==='claw'&&c.ml).map(c=>Object.assign({c,cd:Math.random(),hit:0},c.ml));return U;}
/* 近接の腕で打つ間は、腕だけを打つ姿に替え、脚・履帯・タイヤは走っているコマのままにする（作者の指示 2027-01-02「装飾だけ動かして脚が動かない二脚を修整」。
   前は車両ごと、立ち止まって打つ姿に替えていたので、走りながら打つと脚が固まったまま滑っていた）。腕の描く物には、記録のときに am の印を付ける */
{const _d=drawArms;drawArms=function(){const L=CBREC,n=L?L.length:0;try{return _d.apply(this,arguments);}finally{for(let i=n;L&&i<L.length;i++)L[i].am=1;}};}
const ARSTK=new WeakMap();
function arStrike(U,i){const b=U.ops&&U.ops._b||U.ops,S=U.strike[i];if(!b||!S.length)return b;let c=ARSTK.get(b);if(!c)ARSTK.set(b,c=[]);if(!c[i]){const at=b.findIndex(o=>o.am),o=b.filter(o=>!o.am);o.splice(at<0?o.length:at,0,...S);o._b=b;c[i]=o;}return c[i];}
// 組み立ての中で、近接の腕の届く長さと、打つ姿（引く・打つ）の形も取っておく（cbBuildOpp から呼ばれる）
function arBuilt(R,rec){if(legMode())R.vh=vehHalf();/* 足先までの大きさ（体どうしの当たりに使う） */if(typeof rcCapture==='function')R.rv=rcCapture();/* 走行試験の競争で使う、走りの表（js/race.js） */const A=armCfg().P,ps=[];A.forEach((p,n)=>{const K=MLK[p.k],c=R.comps.find(c=>c.kind==='claw'&&c.arm===n);if(!K||!c)return;const q=armPose(p);if(!q)return;const M=armMeshes(p),h=mlHit(p),o={n,p,q,M};o.r=Math.min(24,(p.o+.42*M.f+M.nl+M.len[0]+M.len[1]+Math.min(M.tip||9,M.f*3))*armFs(p));c.ml={k:p.k,d:h.d,p:h.p,t:K.cd,r:o.r*.85};
    const s=mlSolveN(o,[c.pos[0]+FRONT*o.r*.78,Math.max(1,c.pos[1]*.7),c.pos[2]*.8]).P,r={};for(const k of MLQ)r[k]=p[k]+clamp((p[k]-s[k])*.45,-35,35);ps.push({n,wd:Object.assign({},p,r,{jw:34}),ht:Object.assign({},p,s,{jw:4})});});
  if(!ps.length)return;const _d=drawArms;try{R.strike=['wd','ht'].map(k=>{drawArms=function(VM){const y=mlY(),L=CBREC,n0=L?L.length:0;armCfg().P.forEach((p,n)=>{const q=armPose(p);if(!q)return;const o=ps.find(o=>o.n===n);armDraw(armFxM(p,q,VM),o?o[k]:p,q,armMeshes(p),y,null,o?o[k].jw:undefined,0);});for(let i=n0;L&&i<L.length;i++)L[i].am=1;};return rec().filter(o=>o.am);});}finally{drawArms=_d;}}
// 出す場所：勢力1は西、勢力2は東の半分に、列を作って並べる。野生は真ん中
function arPlace(L,side){let col=0,row=0,x=0;const X0=side===1?-1:1,put=[];L=L.slice().sort((a,b)=>b.hw-a.hw);let z=-1e9,cx=side?108:0,wd=0;const line=[];
  if(!side){let k=0;for(const O of L){const r=O.hw*2.2+3;let u=0,v=0;for(let q=0;q<80;q++){const a=k*2.4,d=Math.sqrt(k)*9;u=Math.cos(a)*d;v=Math.sin(a)*d*1.5;k++;if(!put.some(p=>Math.hypot(p[0]-u,p[1]-v)<p[2]+r)&&Math.hypot(u,v)<95)break;}put.push([u,v,r]);O.x=TC.loc.x0+ARE.c+u;O.z=TC.loc.z0+ARE.c+v;}return;}
  let cur=[];const rows=[cur];let len=0;for(const O of L){const w=Math.max(O.hw*2,O.K&&O.K.gi?70*(O.K.sc||1):0)+7;if(len+w>210&&cur.length){cur=[];rows.push(cur);len=0;}cur.push([O,w]);len+=w;}
  // 台数が多くて奥行きが足りないときは、真ん中へ寄せて並べ、それでも足りなければ列の間をつめる
  const dp=rows.map(R=>Math.max(...R.map(q=>q[0].hl*2))+6),al=dp.reduce((a,q)=>a+q,0),ks=Math.min(1,155/al);cx=clamp(185-al,30,108);
  for(const R of rows){let s=-R.reduce((a,q)=>a+q[1],0)/2,d=Math.max(...R.map(q=>q[0].hl*2));for(const[O,w]of R){O.x=TC.loc.x0+ARE.c+X0*(cx+d/2);O.z=TC.loc.z0+ARE.c+s+w/2;s+=w;O.h=side===1?(O.front>0?0:Math.PI):(O.front>0?Math.PI:0);if(O.sz)O.h=side===1?0:Math.PI;}cx+=(d+6)*ks;}}
const arWait=ms=>new Promise(r=>setTimeout(r,ms));
// S＝[野生, 勢力1, 勢力2]。それぞれ [{src か wl, n, s:戦い方, r:役目},…]
async function arLoad(S,say){const id=AR.id=(AR.id||0)+1,C=[],kinds=[...new Set(S.flat().filter(q=>q.wl).map(q=>q.wl))],cars=[...new Map(S.flat().filter(q=>!q.wl).map(q=>[q.src.sample||q.src.data,q])).values()],all=kinds.length+cars.length;let k=0;arWipe();AR.st='load';HU.tc=kinds.map(k=>[k,1]);/* 使う種類の形を、途中で捨てない */
  for(const q of AR.M.keys())if(!cars.some(c=>(c.src.sample||'d:'+c.src.data)===q)){cbFreeOpp(AR.M.get(q));AR.M.delete(q);}
  if(cars.some(q=>!AR.M.has(q.src.sample||'d:'+q.src.data))){for(const q of cars){say(++k,all,q.name);await arWait(40);if(AR.id!==id)return false;CB.hold=1;try{arModel(q.src);}finally{CB.hold=0;}}buildVehicle();calcStats();GLdirty=true;GLtrackKey='';VEH.y=groundH(VEH.x,VEH.z);}else k=cars.length;
  HU.wait=1;for(const w of kinds){say(++k,all,WLDK[w].n);const t0=performance.now();while(!arReady(w)){await arWait(30);if(AR.id!==id){HU.wait=0;return false;}if(performance.now()-t0>120000){HU.wait=0;toast(`${WLDK[w].n}を読み込めませんでした`);break;}}}HU.wait=0;
  const W=[];for(let s=0;s<3;s++){const A=[];for(const q of S[s])if(q.wl){if(!arReady(q.wl))continue;if(WLDK[q.wl].mk){if(!W.some(O=>O.K.mk)){const O=mkArSpawn(q.wl,s,q.p&&q.p[0]);O.side=s;O.T=null;W.push(O);}continue;}HU.L=[];wldSpawn(q.wl,'試験場',TC.loc.x0+ARE.c,TC.loc.z0+ARE.c,[q.n,q.n]);let L=HU.L.slice(0,q.n);while(L.length<q.n){const O=WLDK[q.wl].bug?dgMk(q.wl,0,0,1):huMake(q.wl,0,0);if(L[0]&&L[0].mx)O.mx=L[0].mx.slice();else if(WLDK[q.wl].bug&&!WLDK[q.wl].atk)O.mx=dgMix(q.wl,TC.loc.x0,TC.loc.z0);L.push(O);}for(const O of L){O.pp=q.p&&q.p[L.indexOf(O)];O.side=s;O.T=null;O.h=Math.random()*6.28;O.ma=null;O.gi=null;W.push(O);A.push(O);}}
    else{const R=AR.M.get(q.src.sample||'d:'+q.src.data);if(R)for(let i=0;i<q.n;i++){const U=arUnit(R,s);U.sty=q.s||'auto';U.role=q.r||'';U.pp=q.p&&q.p[i];AR.U.push(U);A.push(U);}}arPlace(A,s);}
  HU.L=W;AR.W0=W.slice();WILD.hx=null;DGE.on=false;for(const O of arAll())if(!(O.K&&O.K.mk)){O.y=groundH(O.x,O.z);if(O.K&&O.side)O.md='walk';}AR.n0=arCount();return true;}
const arReady=k=>WLDK[k].mk?mkReady(k):wldReady(k);
function arWipe(){if(MKG.A)mkEnd(0);AR.U=[];HU.L=[];AR.W0=[];CB.shots=[];CB.fx=[];GF.clear();CB.txt=[];CB.log=[];ARRM.clear();AR.t=0;AR.win=null;AR.look=-1;AR.see=null;AR.pause=false;AR.auto=true;}
/* ---------- 出入り ---------- 荒野の仕組みのうち、自分の車両に関わる物を、闘技場にいる間だけ止める */
function arEnter(){if(AR.on)return;AR.on=true;TC.kind='arena';tcLoc();CB.on=false;cbClear();const P={x:VEH.x,z:VEH.z,h:VEH.h,y:VEH.y,cam:Object.assign({},cam),gm:gameMin,wx:WX.mode};
  VEH.x=TC.loc.x0+ARE.c;VEH.z=TC.loc.z0+ARE.c;VEH.h=0;TC.mv=null;startDrive();TC.on=true;TER.dirty=true;AR.f=[VEH.x,VEH.z];camSet('free');camGoal=null;Object.assign(cam,{yaw:.5,pitch:.42,dist:170,tx:0,tz:0,ty:3});AR.shR=60;gameMin=Math.floor(gameMin/1440)*1440+9.4*60;WX.mode=1;wxTick(30);
  const K={P,driveUpdate,drawVehBody,crShadow,crShadowDraw,camZoom,huPick,toast,save,saveWorld,sndState,ldUni,dcamApply,huOk,bjSound,setDriveCam,fogD};AR.keep=K;
  driveUpdate=dt=>arFrame(dt);drawVehBody=(sky,t,main)=>{if(CBREC||CB.building)return K.drawVehBody(sky,t,main);arDraw(sky,t,main);};
  crShadow=()=>{AR.shR=clamp(cam.dist*.9,28,95);return AR.U.length?{c:[0,3,0],q:AR.shR,k:(ANIMT*20|0)+''/* 影は1秒に20回まで描き直す */}:null;};crShadowDraw=()=>{};
  fogD=()=>ARF.tall?[420,1500]:[150,900];camZoom=m=>{AR.auto=false;const g=camG();g.dist=clamp(g.dist*m,AR.see?clamp(AR.see.hl*1.6,3,60):12,ARF.tall?760:330);};huPick=()=>null;toast=()=>{};save=()=>{};saveWorld=()=>{};dcamApply=()=>{};setDriveCam=()=>{};bjSound=v=>{const n=performance.now();if(n-(AR.bj||0)>90){AR.bj=n;K.bjSound(v*.7);}};
  sndState=function(){return Object.assign(K.sndState.apply(this,arguments),{run:false,sp:0,ld:0});};ldUni=function(p,l){K.ldUni(p,l);if(p.u.uVB)gl.uniform2f(p.u.uVB,-60,-60);};LAND.dirty=1;}
function arLeave(){if(!AR.on)return;HU.tc=null;HU.wait=0;AR.id=(AR.id||0)+1;arWipe();mkFree('beni');mkFree('yoi');for(const R of AR.M.values())cbFreeOpp(R);AR.M.clear();const K=AR.keep;
  driveUpdate=K.driveUpdate;drawVehBody=K.drawVehBody;crShadow=K.crShadow;crShadowDraw=K.crShadowDraw;camZoom=K.camZoom;huPick=K.huPick;toast=K.toast;save=K.save;saveWorld=K.saveWorld;sndState=K.sndState;ldUni=K.ldUni;dcamApply=K.dcamApply;bjSound=K.bjSound;setDriveCam=K.setDriveCam;fogD=K.fogD;
  AR.on=false;AR.st='';VEH.x=K.P.x;VEH.z=K.P.z;VEH.h=K.P.h;VEH.y=K.P.y;gameMin=K.P.gm;WX.mode=K.P.wx;wxTick(30);if(AR.mesh){freeMesh(AR.mesh);AR.mesh=null;}LAND.dirty=1;tcEnd();}
// 見る相手を替える
function arLook(O){AR.see=O;AR.look=1;AR.seeT=0;cam.dist=O.K&&O.K.mk?190:clamp(O.hl*5+12,16,230);arUi();}
let arUi=()=>{};
let arOpen=()=>{};
