/* ==== 脚で車体を水平に保つ・横へ平行移動（作者の指示 2026-12-20「脚のタイプの車体は、凸凹や傾くときに足で調節して水平に保てるようにする。
   また、四脚以上の足は左右に平行移動できるようにする」） ====
   ・水平：足先ごとに地面の高さを調べ、脚の曲げ伸ばしが届く間は、車体をまっすぐ水平に保つ。荷の偏りの傾きも脚で直す。
     届かなくなった分だけ傾く。車体の底が地面に当たらない高さも一緒に決める
   ・重さと荷の偏り（作者の指示 2026-12-18）：重すぎる・偏りが大きいほど、使える曲げ伸ばしが減り、水平にできる坂がゆるくなる
   ・平行移動：4本以上の脚で、向きを変えずに左右へ歩く。前後と一緒に押すと斜めに進む。速さは前進の6割（仮） */
const LWS=.6;
// 脚の曲げ伸ばしが届く量：dn＝足をいまより下へ、up＝上へ（m）。dnD・upD は描くときの限界（歩いて足を前後へ出した分の余裕）
let LWRC=null;
function lwRange(){const G=legGeom(),off=LEGST.off||0,k=[G.c.t,G.c.sz,G.len.join(),G.c.kb,G.c.hb,G.spr,G.under,G.rh,G.rl,G.hip,off.toFixed(2)].join();if(LWRC&&LWRC.k===k)return LWRC;
  const [a,b,c]=G.len,D=Math.PI/180;let dn,up;
  if(bipT()){const n=G.bang,lm=G.lm||0,sum=(a+lm+b)*.97,X=a*Math.cos(n[0])+(lm?lm*Math.cos(n[3]):0)+b*Math.cos(n[1]),V=-(a*Math.sin(n[0])+(lm?lm*Math.sin(n[3]):0)+b*Math.sin(n[1]))+off,h2=X*X+G.spr*G.spr;
    let dm=Math.abs(a-b)*1.1;if(lm){const [p,q]=G.bend,m=2.4/Math.max(Math.abs(p),q),e=bipChain(a,lm,b,p*m,q*m)[2];dm=Math.hypot(e[0],e[1]);}
    dn=Math.sqrt(Math.max(0,sum*sum-h2))-V;up=V-Math.max(Math.sqrt(Math.max(0,dm*dm-h2)),(a+b)*.3);}
  else{const A=G.T.ang,a2=(A[0]+A[1]+A[2])*D,V=-(G.footY-off-c*Math.sin(a2)),X=a*Math.cos(A[0]*D)+b*Math.cos((A[0]+A[1])*D),m=(a+b)*.97,x=Math.abs(X)*.8;
    dn=Math.sqrt(Math.max(0,m*m-x*x))-V;up=G.under?V*.4:V*.8;up=Math.min(up,V-Math.sqrt(Math.max(0,((a-b)*1.1)**2-X*X)));}
  dn=Math.max(.05,dn);up=Math.max(.05,up);return LWRC={k,dn,up,dnD:dn*1.15,upD:up*(bipT()||G.under?1.1:1.7)};}
// 重さと荷の偏りで、使える曲げ伸ばしの割合（0.45〜1）
const lwForce=()=>.45+.55*clamp((legLevel()-.15)/.75,0,1);
// 足先が地面に着く場所（車両の中の位置）
function lwFeet(){const G=legGeom(),D=Math.PI/180,b=bipT();return G.pts.map(q=>{const a=(q.a||0)*D,o=G.ro+(G.under?0:G.out);
  if(b){const X=G.reach,Z=G.spr,s=q.s;return[q.x+FRONT*(X*Math.cos(a)-Z*Math.sin(a)),q.z+s*(o+G.rl+Z*Math.cos(a)+X*Math.sin(a))];}
  const r=G.rl+G.reach;return[q.x+FRONT*Math.sin(a)*r,q.z+q.s*(o+Math.cos(a)*r)];});}
// 今の場所での車体の高さと傾き {y,pt,rl}
function lwPose(){const F=lwFeet(),R=lwRange(),f=lwForce(),up=R.up*f,dn=R.dn*f,sk=typeof mudSink==='function'?mudSink():0,c=Math.cos(VEH.h),s=Math.sin(VEH.h),gh=(x,z)=>groundH(VEH.x+c*x-s*z,VEH.z+s*x+c*z)-sk;
  if(!F.length)return null;const g=F.map(p=>gh(p[0],p[1]));
  // 車体の底（エンジンも）が地面に当たらない高さ
  let eh=0;try{for(const e of engList()){const d=ENGINES[e.t];if(d)eh=Math.max(eh,d.h);}}catch(e){}
  const clr=legClear()+(LEGST.off||0),bot=Math.max(.1,clr-Math.min(eh,Math.max(0,clr-.4))-.15),B=[];for(const u of[-.5,-.17,.17,.5])for(const v of[-.5,0,.5])B.push([u*L,v*W]);const bg=B.map(p=>gh(p[0],p[1]));
  // 足先の地面にいちばん近い平らな面（前後・左右の坂）
  let mx=0,mz=0,mg=0;const n=F.length;F.forEach((p,i)=>{mx+=p[0]/n;mz+=p[1]/n;mg+=g[i]/n;});
  let xx=0,zz=0,xz=0,xg=0,zg=0;F.forEach((p,i)=>{const x=p[0]-mx,z=p[1]-mz,q=g[i]-mg;xx+=x*x;zz+=z*z;xz+=x*z;xg+=x*q;zg+=z*q;});
  let px=0,pz=0;const det=xx*zz-xz*xz;if(n>=3&&det>1e-3*xx*zz){px=(xg*zz-zg*xz)/det;pz=(zg*xx-xg*xz)/det;}else if(zz>1e-3)pz=zg/zz;
  // k＝坂に合わせて傾く割合（0＝水平）。脚が届くいちばん小さい k を探す
  const lim=k=>{let lo=-1e9,hi=1e9;F.forEach((p,i)=>{const r=g[i]-k*(px*p[0]+pz*p[1]);lo=Math.max(lo,r-up);hi=Math.min(hi,r+dn);});B.forEach((p,i)=>{lo=Math.max(lo,bg[i]-k*(px*p[0]+pz*p[1])-bot);});return[lo,hi];};
  let k=0,m=lim(0);if(m[0]>m[1]){const e=lim(1);if(e[0]-e[1]>=m[0]-m[1]){}else if(e[0]>e[1]){k=1;m=e;}else{let a=0,b=1;for(let i=0;i<12;i++){const h=(a+b)/2,q=lim(h);if(q[0]>q[1])a=h;else b=h;}k=b;m=lim(b);}}
  let mean=0;F.forEach((p,i)=>{mean+=(g[i]-k*(px*p[0]+pz*p[1]))/n;});
  return{y:m[0]>m[1]?m[0]:clamp(mean,m[0],m[1]),pt:Math.atan(k*px),rl:-Math.atan(k*pz),k};}
// 水平のままでいられる坂の目安（度）：[前後, 左右]
function lwSlope(){const F=lwFeet(),R=lwRange(),h=(R.up+R.dn)*lwForce(),a=i=>{const v=F.map(p=>p[i]),w=Math.max(...v)-Math.min(...v);return w>.1?Math.min(60,Math.round(Math.atan(h/w)*180/Math.PI)):60;};return[a(0),a(1)];}
// 足首を (X,V)（付け根から外へ・上へ）に置く、太ももとすねの角度。ひざの向き sg は今の形のまま
function lwIK(G,X,V,sg){const [a,b]=G.len,mx=(a+b)*.998,mn=Math.abs(a-b)*1.02+.01;let d=Math.hypot(X,V);
  if(d>mx){if(Math.abs(V)<mx)X=(Math.sign(X)||1)*Math.sqrt(mx*mx-V*V);else{X=.001;V=Math.sign(V)*mx;}d=Math.hypot(X,V);}
  else if(d<mn){X=(Math.sign(X)||1)*Math.sqrt(Math.max(0,mn*mn-V*V));d=Math.max(mn,Math.hypot(X,V));}
  const n0=Math.atan2(V,X)+sg*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));return[n0,Math.atan2(V-a*Math.sin(n0),X-a*Math.cos(n0))];}

/* ---- 左右の平行移動 ---- */
let travelS=0; // 横へ進んだ距離（車両の中の z の向きが正）
const lwCan=()=>{if(!legMode())return false;const T=bipT();return!(T&&!T.quad)&&legGeom().pts.length>=4;};
// 押している向き：左 −1・右 ＋1（運転席から見て）
function lwInput(){if(!DRIVE.on||CITYUI.open||!lwCan())return 0;let q=0;if(TC.on){if(typeof CB!=='undefined'&&CB.opp&&CB.dodge)return 0;if(TC.mv)return TC.mv==='sl'?-1:TC.mv==='sr'?1:0;/* 自動で動かしていないときは、下の自分の操作を使う */}
  if(DPAD.has('sl')||HELD.has('strL'))q--;if(DPAD.has('sr')||HELD.has('strR'))q++;return q;}
// 横へ進む先を調べる（前後の mobBlock と同じ決まり。dz＝車両の中の z の向き）
function lwBlock(nx,nz,dz){const ex=-Math.sin(VEH.h)*dz,ez=Math.cos(VEH.h)*dz,ux=Math.cos(VEH.h),uz=Math.sin(VEH.h),hl=W/2+.3,d=.6,M=mvState(),s=mvSurf(surfAt(nx,nz)),G=(x,z,a)=>groundH(x+ex*a,z+ez*a);
  if(M.om<=0)return{k:'over'};const road=s.c===0||mvSurf(surfAt(nx+ex*hl,nz+ez*hl)).c===0,far=Math.max(hl,4)+(road?16:0);
  const grade=Math.atan((G(nx,nz,far)-G(nx,nz,-far))/(2*far))*180/Math.PI,step=G(nx,nz,hl)-G(nx,nz,hl-d)-d*Math.tan(Math.max(0,grade)*Math.PI/180);
  if(step>(road?Math.max(6,M.step):M.step))return{k:'step',step};
  const lim=M.G.cs[s.c]*TN.drvC,pw=M.pow(s.c,s.k);if(grade>Math.min(lim,pw))return{k:'slope',grade,lim:Math.min(lim,pw),pw:pw<lim,s:s.c};
  if(!road){const h=(x,z)=>{let m=0;for(const q of[-.45,0,.45]){const X=x+ux*q*L+ex*W*.45,Z=z+uz*q*L+ez*W*.45;m=Math.max(m,Math.abs(groundH(X,Z)-(G(X,Z,2.5)+G(X,Z,-2.5))/2));}return m;},v=h(nx,nz);if(v>M.step&&v>h(VEH.x,VEH.z)+.002)return{k:'bump',h:v};}
  return null;}
// 1コマ分、横へ動かす（game.js の driveStep から。q＝押している向き）
function lwStrafe(dt,q){if(!q&&!VEH.vs){VEH.vs=0;return;}if(VEH.tip||!lwCan()){VEH.vs=0;return;}
  const M=mvState(),s=mvSurf(surfAt(VEH.x,VEH.z)),dir=Math.sign(VEH.vs||q),zx=-Math.sin(VEH.h)*FRONT,zz=Math.cos(VEH.h)*FRONT; // 右の向き
  const hw=Math.max(W/2,2),d=Math.atan((groundH(VEH.x+zx*hw,VEH.z+zz*hw)-groundH(VEH.x-zx*hw,VEH.z-zz*hw))/(2*hw)*dir)*180/Math.PI;
  const f=M.v(1),base=vehSpeed(M.load)*(0.7+0.25*Math.min(1.4,jobE('driver'))),k=f>0?base/f:0,top=Math.max(.5,f*k*MVW)*LWS,vmax=M.v(s.c,d,VEH._rg||0,s.k)*k*MVW*TN.drvV*LWS,tg=q*Math.min(vmax,spCap()*MVW),acc=top/M.acc*TN.drvA,a=(Math.abs(tg)>Math.abs(VEH.vs||0)&&tg*(VEH.vs||0)>=0?acc:acc/M.G.stop)*dt;
  VEH.vs=(VEH.vs||0)+clamp(tg-(VEH.vs||0),-a,a);if(Math.abs(VEH.vs)<1e-4&&!q){VEH.vs=0;return;}
  const nx=VEH.x+zx*VEH.vs*dt,nz=VEH.z+zz*VEH.vs*dt,dz=Math.sign(VEH.vs)*FRONT,mb=lwBlock(nx,nz,dz),hit=mb?null:hitRock(nx,nz,VEH.h);
  if(mb){mobStuck(mb,0,1);VEH.vs=0;return;}
  if(hit){VEH.vs*=-.15;if(performance.now()-(MOBT.side||0)>2500){MOBT.side=performance.now();toast(`${hit}にぶつかりました`);}return;}
  VEH.x=nx;VEH.z=nz;travelS+=VEH.vs*dt*FRONT;mvBurn(Math.abs(VEH.vs)*dt,VEH.vs,d,VEH._rg||0,surfAt(VEH.x,VEH.z));}
// 向きを変えるときの足の運び（作者の指示 2026-12-25「その場足踏み」）：左右の足は逆向きに、前後の足は横へ踏み出す。x・z＝足の場所。返すのは [前後（車両の中の x の向き）, 横（z の向き）] に足す割合
const lwRot=(x,z)=>{const k=(LEGST.kr||0)/Math.max(1,W*.5);return[clamp(-k*z,-1,1),clamp(k*x,-1,1)];};
// 足の運び：進んだ向きの割合（kf＝前後、kl＝横。向きの符号つき）
function lwGait(dTr,dH,dt){const d=LEGST.trs==null?0:travelS-LEGST.trs;LEGST.trs=travelS;if(typeof CBREC!=='undefined'&&CBREC){const g=LEGST.rk;LEGST.kr=0;LEGST.kf=g?g[0]:1;LEGST.kl=g?g[1]:0;return 0;}
  const r=dH*W*.5,t=Math.abs(dTr)+Math.abs(r),n=Math.hypot(t,d);if(n>1e-5){const e=Math.min(1,dt*8),kf=Math.abs(dTr)/n,kl=d/n;LEGST.kr=(LEGST.kr||0)+(r/n-(LEGST.kr||0))*e;LEGST.kf=LEGST.kf==null?kf:LEGST.kf+(kf-LEGST.kf)*e;LEGST.kl=(LEGST.kl||0)+(kl-(LEGST.kl||0))*e;}
  return Math.abs(d);}

/* ---- 画面：移動コントローラーの横移動・キー・試験場・小窓 ---- */
KEYACTS.splice(KEYACTS.findIndex(a=>a[0]==='drive')+1,0,['strL','左へ平行移動（4本以上の脚で運転中）','j','そのほか',1],['strR','右へ平行移動（4本以上の脚で運転中）','l','そのほか',1]);loadKeys();
function lwUi(){const on=DRIVE.on&&lwCan();document.querySelectorAll('#dpad [data-dp="sl"],#dpad [data-dp="sr"]').forEach(b=>{b.style.display=on?'':'none';});if(!on){DPAD.delete('sl');DPAD.delete('sr');}return on;}
{const _s=startDrive;startDrive=function(){const was=DRIVE.on,r=_s.apply(this,arguments);VEH.vs=0;if(lwUi()&&!was&&!TC.on)toast('左下の扇（キーボードは矢印キーかW/A/S/D）で運転します。まん中から左右へすべらせると（キーはJとL）、向きを変えずに横へ歩きます');return r;};}
{const _s=stopDrive;stopDrive=function(){VEH.vs=0;const r=_s.apply(this,arguments);lwUi();return r;};}
Object.assign(TCM,{sl:['左へ横歩き',[0,0]],sr:['右へ横歩き',[0,0]]});
{const _t=tcPanel;tcPanel=function(){if((TC.mv==='pl'||TC.mv==='pr')&&!mvPivot())TC.mv=null;if(!lwCan()&&(TC.mv==='sl'||TC.mv==='sr'))TC.mv=null;const r=_t.apply(this,arguments);if(!mvPivot())document.querySelectorAll('#tcPanel [data-tcm="pl"],#tcPanel [data-tcm="pr"]').forEach(b=>b.remove());/* タイヤは、その場で向きを変えられない */if(!lwCan())document.querySelectorAll('#tcPanel [data-tcm="sl"],#tcPanel [data-tcm="sr"]').forEach(b=>b.remove());return r;};}
