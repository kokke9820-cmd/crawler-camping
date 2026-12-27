'use strict';
/* ================= ハルシャ：開いた門・門の通路・街へ上がる昇降台（作者の指示 2026-12-27「ハルシャは門を開けて中に入れるようにして、門の前から入る表示が出るように」） =================
   街の地面は門の外の砂より約96m高い。門の奥は、壁の下の通路（長さ45m）→ 昇降台の縦穴 → 街の大通りの始まり、と続く。
   門ごとの座標：u＝横、o＝壁の線（HSH.rE）から外へ、h＝街の地面から上へ。低い側（通路）は o が S0 より外、街は S1 より内。間が縦穴。
   ・hsgDeck：車両から見た地面の高さ（map.js の groundH から）／hsgHit：止まるわけ（hitRock から）／hsgOpen：その場所が車両の通れる所か（hshWall から）
   ・街の中で走れるのは、大通り・広場への枝・大市場と、幅6m以上の通り。細い路地は入れない。家と屋台には当たる
   ・昇降台：全部が乗って止まると動く。着いたあとは、一度降りるまで動かない。だれも乗っていないときは、車両のいる側へ来て待つ */
const HGZ={HW:18,S0:-26,S1:-90,PSW:23.4,LIP:19.5,H:74,v:11,acc:3,wait:1.2};
function hsgL(){if(HSH.GL)return HSH.GL;const c=HSH.c;if(!c||!HSH.gates||!HSH.rE||!MAP.rg)return[];const o=TERDRAW;TERDRAW=true;HSH.GLB=1;
  const L=HSH.gates.map(g=>{const re=HSH.rE(g),cs=Math.cos(g),sn=Math.sin(g),gh=(u,q)=>groundH(c.x+cs*(re+q)-sn*u,c.z+sn*(re+q)+cs*u)-c.h,LO=Math.max(-HSH.PL-3,gh(0,60)-1)+2.6;return{g,re,cs,sn,LO,ly:LO,v:0,t:0,go:-1,hold:false,on:false,gh};});HSH.GLB=0;TERDRAW=o;return HSH.GL=L;}
// いちばん近い門の座標（門から離れていれば null）
function hsgLoc(x,z){const c=HSH.c;if(!c)return null;const dx=x-c.x,dz=z-c.z;for(const q of hsgL()){const o=dx*q.cs+dz*q.sn-q.re;if(o<-130||o>160)continue;const u=-dx*q.sn+dz*q.cs;if(Math.abs(u)<70)return{q,u,o};}return null;}
const hsgIn=(u,o,m)=>Math.abs(u)<HGZ.HW+(m||0)&&o>HGZ.S1-(m||0)&&o<HGZ.S0;
// 街の座標で、昇降台のまわりか（家・木・石畳を置かない所）
function hsgNo(x,z,m){const l=hsgLoc(HSH.c.x+x,HSH.c.z+z);return!!l&&Math.abs(l.u)<HGZ.HW+(m||0)&&l.o>HGZ.S1-(m||0);}
// 車両のいる所：out＝門の外と通路、on＝昇降台、top＝街
const HSGS={x:NaN,z:NaN,s:'out'};/* 同じ場所を何度も聞かれるので、前の答えを使う */
function hsgSide(){if(VEH.x===HSGS.x&&VEH.z===HSGS.z)return HSGS.s;const l=hsgLoc(VEH.x,VEH.z);HSGS.x=VEH.x;HSGS.z=VEH.z;return HSGS.s=l&&l.o>HGZ.S0?'out':l&&hsgIn(l.u,l.o)?'on':hshIn(VEH.x,VEH.z,0)?'top':'out';}
function hsgDeck(x,z,h){const c=HSH.c;if(HSH.GLB||!MAP.rg)return h;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>1.3e6)return h;const l=hsgLoc(x,z);
  if(TERDRAW){/* 描く地面は、通路と縦穴のまわりだけ底まで下げる。すき間は街の床と石畳がかくす */if(l){const a=Math.abs(l.u);if(l.o<12&&l.o>HGZ.S1-17&&a<(l.o>HGZ.S0-17?42:HGZ.HW+17))return Math.min(h,c.h+l.q.LO-1.5);}return h;}
  if(TOURMODE)return h;const sd=hsgSide(),town=hshIn(x,z,8)&&sd!=='out'&&Math.abs(x-VEH.x)<60&&Math.abs(z-VEH.z)<60?Math.max(h,c.h+.18):h;if(!l)return town;const{q,u,o}=l,a=Math.abs(u),vq=sd==='on'?hsgLoc(VEH.x,VEH.z).q:null;
  if(vq===q){if(a<HGZ.HW+14&&o>HGZ.S1-14&&(o<HGZ.S0||q.ly>q.LO+.1&&o<HGZ.S0+14))return c.h+q.ly+.12;}
  else if(hsgIn(u,o))return c.h+(sd==='top'?.18:q.LO+.12);
  if(sd==='top'||a>30||o>40)return town;
  if(o>HGZ.S0-1&&o<22)return c.h+q.LO+.12;if(o>=22&&o<36){const k=(o-22)/14,g=Math.min(h,c.h+q.LO);return(c.h+q.LO+.12)*(1-k)+g*k;}return town;}
/* ---- 街の中の走れる所 ---- */
function hsgGrid(){if(HSH.GR)return HSH.GR;const M=new Map(),K=40,put=(x0,z0,x1,z1,k,e)=>{for(let i=Math.floor(x0/K);i<=Math.floor(x1/K);i++)for(let j=Math.floor(z0/K);j<=Math.floor(z1/K);j++){const n=i*1000+j;let v=M.get(n);if(!v)M.set(n,v=[[],[]]);v[k].push(e);}};
  const seg=(a,b,w)=>put(Math.min(a[0],b[0])-w-12,Math.min(a[1],b[1])-w-12,Math.max(a[0],b[0])+w+12,Math.max(a[1],b[1])+w+12,0,[a,b,w]);
  for(const T of hszTk())for(let i=1;i<T.P.length;i++)seg(T.P[i-1],T.P[i],Math.max(T.W[i],T.W[i-1])+1.1);/* 歩道の灯りの手前まで */
  for(const q of HSZ_S)if(q[0]>1&&q[0]<4){const L=[];for(let i=2;i<q.length;i+=2)L.push([q[i]/10,q[i+1]/10]);for(let i=1;i<L.length;i++)seg(L[i-1],L[i],q[1]/20);for(const[a,b]of[[L[1],L[0]],[L[L.length-2],L[L.length-1]]]){const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=[b[0]+(b[0]-a[0])/d*15,b[1]+(b[1]-a[1])/d*15];if(hszPl(b[0],b[1])>1&&hszPl(e[0],e[1])<1)seg(b,e,q[1]/20);}/* 大市場の手前で終わる通りは、広場までつなぐ */}
  for(let i=0;i<HSZ_H.length;i+=7){const x=HSZ_H[i]/10,z=HSZ_H[i+1]/10,a=HSZ_H[i+2]/100,d=HSZ_H[i+3]/20-.4,w=HSZ_H[i+4]/20-.4,r=Math.hypot(d,w);if(hsgNo(x,z,3+Math.max(d,w)))continue;put(x-r,z-r,x+r,z+r,1,[x,z,Math.cos(a),Math.sin(a),d,w]);}
  return HSH.GR=M;}
// 走れる所のふちまでの距離（中は負）。st＝家と屋台も見る
function hsgTown(x,z,st){const c=HSH.c,X=x-c.x,Z=z-c.z,v=hsgGrid().get(Math.floor(X/40)*1000+Math.floor(Z/40));let m=(hszPl(X,Z)-1)*78;if(v)for(const s of v[0]){const d=stSegD([X,Z],s[0],s[1])-s[2];if(d<m)m=d;}m=Math.min(m,12);
  if(st){if(v)for(const b of v[1]){const p=X-b[0],r=Z-b[1],e=Math.min(b[4]-Math.abs(p*b[2]+r*b[3]),b[5]-Math.abs(-p*b[3]+r*b[2]));if(e>m)m=e;}for(const b of HSZ.OB||[]){const e=b[2]-Math.hypot(X-b[0],Z-b[1]);if(e>m)m=e;}}return m;}
function hsgOpen(x,z){if(!HSH.GL&&!hsgL().length||typeof HSZ_S==='undefined')return false;const l=hsgLoc(x,z);if(l){const a=Math.abs(l.u);if(l.o>=HGZ.S0)return a<HGZ.PSW+Math.max(0,l.o-36)*.6;if(l.o>HGZ.S1)return a<HGZ.HW;}return hshIn(x,z,8)&&hsgTown(x,z)<=0;}
// 車体が走れる所からはみ出す量
function hsgOver(x,z,h,hx,hz,sd,vq){const C=Math.cos(h),S=Math.sin(h);let m=-9;const top=sd==='top'||sd==='on'&&vq.ly>-.05,low=sd==='out'||sd==='on'&&vq.ly<vq.LO+.05,w=sd==='top'?Math.min(hz,9.4):Math.min(hz,HGZ.HW-1);hx=Math.min(hx,31);
  const n=Math.max(2,Math.ceil(hx/4));for(let i=0;i<=n;i++)for(const k of i&&i<n?[-1,1]:[-1,0,1]){const a=(i/n*2-1)*hx,b=k*w,X=x+C*a-S*b,Z=z+S*a+C*b,l=hsgLoc(X,Z);let e;
    if(l&&l.o>=HGZ.S0)e=low?Math.abs(l.u)-HGZ.PSW-Math.max(0,l.o-36)*.6:l.o-HGZ.S0;
    else if(l&&l.o>HGZ.S1)e=sd==='on'&&vq===l.q||(low?l.q.ly<l.q.LO+.05:l.q.ly>-.05)?Math.abs(l.u)-HGZ.HW+.3:low?HGZ.S0-l.o:Math.min(l.o-HGZ.S1,40);
    else e=top?hsgTown(X,Z,1):HGZ.S1-(l?l.o:-200);
    if(e>m)m=e;}return m;}
function hsgHit(x,z,h,hx,hz){const c=HSH.c;if(!c||typeof HSZ_S==='undefined'||!hsgL().length||!hshIn(x,z,-40))return null;const sd=hsgSide(),l=hsgLoc(VEH.x,VEH.z),n=hsgLoc(x,z),vq=l?l.q:null,o=hsgOver(x,z,h,hx,hz,sd,vq);if(o<=0||o<=hsgOver(VEH.x,VEH.z,VEH.h||0,hx,hz,sd,vq)+.005)return null;
  if(sd==='on')return vq.ly>-.05?'昇降台の手すり':vq.ly<vq.LO+.05?'昇降台の縦穴の壁':'昇降台のふち（着くまで待ってください）';
  if(n&&n.o>HGZ.S1-hx-3&&Math.abs(n.u)<HGZ.HW+hz){if(sd==='out'&&n.o<HGZ.S0+hx+3&&n.q.ly>n.q.LO+.05)return'ハルシャの昇降台（下りてくるまで待ってください）';if(sd==='top'&&n.q.ly<-.05)return'ハルシャの昇降台（上がってくるまで待ってください）';}
  return sd==='out'?'ハルシャの門の通路の壁':'ハルシャの家並み（大通りと大市場を通ってください）';}
// カメラがもぐらない高さ：街の床と、家並みの屋根
function hsgCam(x,z){const c=HSH.c;if(!c||!HSH.GL||!hshIn(x,z,8))return -1e9;const l=hsgLoc(x,z);if(l&&(l.o>HGZ.S0-2||hsgIn(l.u,l.o,2)))return VEH.y>c.h-1?c.h:-1e9;return hsgSide()==='top'?c.h+(hsgTown(x,z)>1.5?13:0):-1e9;}
/* ---- 昇降台の動き ---- */
function hsgStep(q,dt){const c=HSH.c,l=hsgLoc(VEH.x,VEH.z),me=l&&l.q===q,sd=hsgSide(),dr=DRIVE.on&&!TOURMODE;let on=me&&sd==='on'&&!TOURMODE,full=false,part=false;
  if(me&&!TOURMODE){const[hx,hz]=vehHalf(),d=VEH.h-q.g,a=Math.abs(Math.cos(d)),b=Math.abs(Math.sin(d)),eo=a*hx+b*hz,eu=b*hx+a*hz;full=on&&Math.abs(l.u)+eu<HGZ.HW+1&&l.o+eo<HGZ.S0+.6&&l.o-eo>HGZ.S1-.6;part=Math.abs(l.u)-eu<HGZ.HW&&l.o-eo<HGZ.S0&&l.o+eo>HGZ.S1;}
  if(on&&!q.on&&Math.abs(VEH.y-c.h-q.ly)>4){q.ly=VEH.y>c.h+q.LO/2?0:q.LO;q.v=0;q.go=q.ly?-1:1;}/* 保存から始めたときなど：床を車両の高さに合わせる */
  if(on&&!q.on){q.hold=false;q.t=0;if(dr&&!full)toast('昇降台の上で止まると動きます');}q.on=on;const end=q.ly>-.02?1:q.ly<q.LO+.02?-1:0;
  if(on){if(end&&end===q.go){if(!q.hold&&dr&&full&&Math.abs(VEH.v)<.4&&!VEH.tip){if((q.t+=dt)>=HGZ.wait){q.go=-end;q.t=0;q.hold=true;toast(end<0?'昇降台が上がります':'昇降台が下がります');}}else q.t=0;}}
  else if(part){if(end)q.go=end;}
  else if(me||Math.hypot(VEH.x-c.x-q.cs*q.re,VEH.z-c.z-q.sn*q.re)<230)q.go=sd==='top'?1:-1;
  const T=q.go>0?0:q.LO,D=T-q.ly;if(Math.abs(D)<1e-4){q.v=0;return;}const vt=Math.sign(D)*Math.min(HGZ.v,Math.sqrt(2*HGZ.acc*Math.abs(D))+.12);q.v+=clamp(vt-q.v,-HGZ.acc*1.6*dt,HGZ.acc*1.6*dt);let s=q.v*dt;if(Math.sign(s)===Math.sign(D)&&Math.abs(s)>=Math.abs(D)){s=D;q.v=0;}q.ly=clamp(q.ly+s,q.LO,0);if(on)VEH.y+=s;}
let HSGT=0;function hsgTick(){const c=HSH.c,t=performance.now()/1000,d=Math.min(.1,Math.max(0,t-(HSGT||t)));HSGT=t;if(!c||Math.hypot(VEH.x-c.x,VEH.z-c.z)>1500)return;const r=d*timeScale,n=Math.min(40,Math.ceil(r/.05));for(const q of hsgL())for(let i=0;i<n;i++)hsgStep(q,r/n);}
{const _u=driveUpdate;driveUpdate=function(dt){hsgTick();return _u(dt);};}
/* ---- 形（門の真ん中・街の地面の高さが原点） ---- */
function hsgMesh(q){const R=rng(771+Math.round(q.g*100)),F=[],E=[],P=(u,h,o)=>[q.cs*o-q.sn*u,h,q.sn*o+q.cs*u],rr=(a,b)=>a+(b-a)*R(),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255)),f=(v,col,ref)=>F.push(polyFace(v,col,ref)),e=(v,col,ref)=>E.push(polyFace(v,col,ref)),bar=(a,b,w,col)=>F.push(...beamPart(a,b,w,col).faces),pick=A=>A[Math.floor(R()*A.length)];
  const{HW,S0,S1,LIP,H}=HGZ,LO=q.LO,ST=['#b59d78','#a68e6b','#c0a985','#9a8a74'],WL=['#a98f6c','#b39a75','#9c8463','#ab926f'],IR='#5b504a',YE='#c8963a',RU='#7d4f38';
  const box=(u0,u1,o0,o1,h0,h1,col,top)=>{const Q=[[u0,o0],[u1,o0],[u1,o1],[u0,o1]],m=P((u0+u1)/2,(h0+h1)/2,(o0+o1)/2);for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];f([P(a[0],h0,a[1]),P(b[0],h0,b[1]),P(b[0],h1,b[1]),P(a[0],h1,a[1])],i%2?mul(col,.86):col,m);}f(Q.map(a=>P(a[0],h1,a[1])),top||mul(col,1.08),m);f(Q.map(a=>P(a[0],h0,a[1])),mul(col,.6),m);};
  const lamp=(u,h,o,du,dO)=>{/* 壁の灯り */const s=[P(u-.9*(dO?1:0),h,o-.9*(du?1:0)),P(u+.9*(dO?1:0),h,o+.9*(du?1:0))],p=[...s,...s.map(v=>[v[0],v[1]+1.1,v[2]]).reverse()];e(p,'#ffd48a',P(u-(du||0)*3,h,o-(dO||0)*3));};
  // 通路：角の丸い口の形を、奥へのばす
  const A=[[-25.4,0]];for(const h of[16,32,48,64.4])A.push([-25.4,h]);for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;A.push([-25.4+9.6-Math.cos(a)*9.6,64.4+Math.sin(a)*9.6]);}for(const u of[-8,0,8])A.push([u,H]);for(let i=5;i>=0;i--){const a=i/5*Math.PI/2;A.push([25.4-9.6+Math.cos(a)*9.6,64.4+Math.sin(a)*9.6]);}for(const h of[48,32,16,0])A.push([25.4,h]);
  const N=6,OO=i=>LIP+(S0-LIP)*i/N;for(let i=0;i<N;i++)for(let j=0;j+1<A.length;j++){const a=A[j],b=A[j+1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];f([P(a[0],LO+a[1],OO(i)),P(b[0],LO+b[1],OO(i)),P(b[0],LO+b[1],OO(i+1)),P(a[0],LO+a[1],OO(i+1))],mul(pick(WL),(m[1]>60?.72:.8+.1*(m[1]<17))*rr(.96,1.04)*(1-.05*i)),P(m[0]*1.6,LO+m[1]+(m[1]>70?30:0),(OO(i)+OO(i+1))/2));}
  for(let i=1;i<N;i++){for(let j=0;j+1<A.length;j++){const k=p=>[p[0]*.978,p[1]*.988];bar(P(k(A[j])[0],LO+k(A[j])[1],OO(i)),P(k(A[j+1])[0],LO+k(A[j+1])[1],OO(i)),1.1,i%2?IR:RU);}for(const s of[-1,1])if(i>2){lamp(s*24.1,LO+13,OO(i),-s,0);lamp(s*24.1,LO+38,OO(i),-s,0);}}
  // 通路の床と、門の前の砂へ下りる坂
  for(let o=22;o>S0;o-=6)for(let u=-25.4;u<25.3;u+=6.35){const o1=Math.max(S0,o-6);f([P(u+.08,LO+.12,o),P(u+6.27,LO+.12,o),P(u+6.27,LO+.12,o1+.08),P(u+.08,LO+.12,o1+.08)],mul(Math.abs(Math.abs(u+3.2)-6.4)<3.3?'#8b7a62':pick(ST),rr(.9,1.04)),P(u,LO-20,o));}f([P(-25.4,LO+.02,22),P(25.4,LO+.02,22),P(25.4,LO+.02,S0),P(-25.4,LO+.02,S0)],'#6f6150',P(0,LO-20,0));
  for(let i=0;i<4;i++)for(let u=-24;u<23.9;u+=6){const y=(o,k)=>(LO+.13)*(1-k)+(Math.min(q.gh(0,o),LO)+.16)*k,a=22+i*3.5,b=a+3.5;f([P(u,y(a,i/4),a),P(u+6,y(a,i/4),a),P(u+6,y(b,(i+1)/4),b),P(u,y(b,(i+1)/4),b)],mul(pick(ST),rr(.92,1.05)),P(u,LO-30,a));}for(const s of[-1,1])f([P(s*24,LO+.13,22),P(s*24,q.gh(0,36)+.1,36),P(s*24,q.gh(0,36)-1,36),P(s*24,LO-3,22)],'#94786a',P(0,LO-1,28));
  // 開いた扉：両わきへ押し開いた2枚の黒い格子（上は細かい格子、下は縦の棒、間に太い横木）
  for(const s of[-1,1]){const an=.09,D=(w,h,k)=>P(s*(24.3-Math.sin(an)*w-k),LO+h,LIP-1.4-Math.cos(an)*w),rf=(w,h)=>D(w,h,-6),hi=w=>w<9.6?64.4+Math.sqrt(Math.max(0,9.6*9.6-(9.6-w)*(9.6-w)))-.8:73;
    const v=(w,h0,h1,t,k,col)=>{f([D(w-t,h0,k),D(w+t,h0,k),D(w+t,h1,k),D(w-t,h1,k)],col,rf(w,(h0+h1)/2));for(const g of[-t,t])f([D(w+g,h0,k-1),D(w+g,h0,k),D(w+g,h1,k),D(w+g,h1,k-1)],mul(col,.7),D(w,h0+9,k-.5));},z=(h,t,k,col)=>{f([D(.6,h-t,k),D(24.6,h-t,k),D(24.6,h+t,k),D(.6,h+t,k)],col,rf(12,h));f([D(.6,h+t,k-1),D(24.6,h+t,k-1),D(24.6,h+t,k),D(.6,h+t,k)],mul(col,1.2),D(12,h-9,k));};
    for(let w=1.4,i=0;w<24.4;w+=2.3,i++){v(w,.8,34,i%4?.5:.85,.6,i%4?'#453c3d':'#64534c');v(w,39,hi(w),i%3?.42:.75,.6,i%3?'#4a4246':'#5d5150');}for(let h=44;h<70;h+=4.6)z(h,.42,.2,'#4a4246');for(const h of[7,20,31])z(h,.8,1,'#5b4c47');z(36.4,2.6,1.7,'#a8948a');z(1.6,1.2,1.2,'#6f5d52');bar(D(24.4,.6,.6),D(24.4,72.6,.6),1.3,'#6b5850');bar(D(.8,.6,.4),D(.8,65,.4),1.3,'#6b5850');for(const h of[9,36,60])bar(D(-1,h,-.4),D(4,h,1.6),1.5,'#8a6a56');}
  // 縦穴：通路の口のまわりの袖壁と、石積みの3つの壁
  for(const s of[-1,1])f([P(s*HW,LO,S0),P(s*25.4,LO,S0),P(s*25.4,LO+64.4,S0),P(s*22.6,LO+71.2,S0),P(s*15.8,LO+H,S0),P(s*HW,LO+H,S0)].slice(0,4).concat([P(s*HW,LO+73.6,S0)]),'#8c7658',P(s*21,LO+30,S0-9));
  const nh=12,pan=(a,b,n,ref)=>{for(let j=0;j<nh;j++)for(let i=0;i<n;i++){const h0=LO-3+(-LO+2.8)*j/nh,h1=LO-3+(-LO+2.8)*(j+1)/nh,p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],r=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n];if(a[1]===S0&&h1<LO+H+.1)continue;const y0=a[1]===S0?Math.max(h0,LO+H):h0;f([P(p[0],y0,p[1]),P(r[0],y0,r[1]),P(r[0],h1,r[1]),P(p[0],h1,p[1])],mul(j<4?['#8f7a60','#86725a'][(i+j)%2]:pick(WL),rr(.88,1.03)*(.78+.24*j/nh)),ref);}};
  pan([-HW,S0],[-HW,S1],8,P(-60,LO/2,-58));pan([HW,S0],[HW,S1],8,P(60,LO/2,-58));pan([-HW,S1],[HW,S1],5,P(0,LO/2,-160));pan([-HW,S0],[HW,S0],5,P(0,LO/2,20));
  for(let h=LO+7.6;h<-2;h+=15.4){for(const s of[-1,1])bar(P(s*(HW-.1),h,S0-.5),P(s*(HW-.1),h,S1+.5),.8,'#7a6650');bar(P(-HW,h,S1+.1),P(HW,h,S1+.1),.8,'#7a6650');for(const s of[-1,1])for(const o of[S0-16,S1+16])lamp(s*(HW-.12),h+4,o,-s,0);lamp(0,h+4,S1+.14,0,1);}
  for(const s of[-1,1])for(const o of[S0-6,(S0+S1)/2,S1+6]){bar(P(s*(HW-.25),LO,o),P(s*(HW-.25),0,o),1,IR);bar(P(s*(HW-.8),LO,o),P(s*(HW-.8),0,o),.36,'#8d8378');}
  {const u=9;for(const g of[-.4,.4])bar(P(u+g,LO,S1+.7),P(u+g,1,S1+.7),.16,IR);for(let h=LO+1;h<0;h+=1.6)bar(P(u-.4,h,S1+.7),P(u+.4,h,S1+.7),.12,IR);}
  // 街の側：まわりの石畳・手すり壁・巻き上げのやぐら
  const pv=(u0,u1,o0,o1)=>{const a=Math.max(1,Math.round((u1-u0)/5)),b=Math.max(1,Math.round((o1-o0)/5));for(let i=0;i<a;i++)for(let j=0;j<b;j++){const x0=u0+(u1-u0)*i/a,x1=u0+(u1-u0)*(i+1)/a,z0=o0+(o1-o0)*j/b,z1=o0+(o1-o0)*(j+1)/b;f([P(x0,.16,z0),P(x1,.16,z0),P(x1,.16,z1),P(x0,.16,z1)],mul(pick(['#d9c8a4','#cdb990','#e4d5b2','#c6b189']),rr(.94,1.04)),P(x0,-20,z0));}};
  pv(-HW-5,-HW,S1-8,-8.4);pv(HW,HW+5,S1-8,-8.4);pv(-HW,HW,S1-8,S1);pv(-HW,HW,S0,-8.4);for(const s of[-1,1]){box(s*(HW+.7)-.55,s*(HW+.7)+.55,S1,S0+1.2,-.3,1.35,'#c6ad84','#d8c39a');for(let o=S1+4;o<S0;o+=8)box(s*(HW+.7)-.8,s*(HW+.7)+.8,o-.8,o+.8,-.3,1.9,'#a8936c');}box(-HW-1.2,HW+1.2,S0+.1,S0+1.2,-.3,1.35,'#c6ad84','#d8c39a');
  for(let i=0;i<18;i++)f([P(-HW+i*2,.2,S1-1.3),P(-HW+i*2+1,.2,S1-1.3),P(-HW+i*2+1.8,.2,S1-.05),P(-HW+i*2+.8,.2,S1-.05)],YE,P(0,-20,S1));
  const TH=31;for(const o of[S0-6,S1+6]){for(const s of[-1,1]){const U=s*(HW+3.4);box(U-2.2,U+2.2,o-2.2,o+2.2,-.3,1.5,'#a8936c');for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])bar(P(U+i*1.6,1.4,o+j*1.6),P(U+i*1.1,TH,o+j*1.1),.62,IR);for(let h=2;h<TH-2;h+=5.6)for(const j of[-1,1]){bar(P(U-1.5,h,o+j*1.5),P(U+1.4,h+5.4,o+j*1.4),.3,RU);bar(P(U+j*1.5,h,o-1.5),P(U+j*1.4,h+5.4,o+1.4),.3,RU);}
      for(let k=0;k<20;k++){const a=k/20*6.2832,b=(k+1)/20*6.2832,w=(t,r)=>P(s*(HW-1.6)+Math.cos(t)*r,TH+3.4+Math.sin(t)*r,o);bar(w(a,2.6),w(b,2.6),.5,YE);if(k%4===0)bar(w(a,.3),w(a,2.6),.3,RU);}
      e([[-.6,-.6],[.6,-.6],[.6,.6],[-.6,.6]].map(([a,b])=>P(s*(HW+1)+a,TH-1.6,o+b)),'#ffe0a0',P(s*(HW+1),TH+9,o));}
    for(const g of[-1.1,1.1])bar(P(-HW-4.6,TH+.6,o+g),P(HW+4.6,TH+.6,o+g),1.1,IR);for(let u=-HW-3;u<HW+2;u+=5)bar(P(u,TH+.7,o-1.1),P(u+5,TH+.7,o+1.1),.35,RU);}
  for(const s of[-1,1])bar(P(s*(HW+3.4),TH+.4,S0-6),P(s*(HW+3.4),TH+.4,S1+6),1,IR);
  {const u0=HW+6.2;box(u0,u0+6,S0-15,S0-8,-.3,4.6,'#c9b088','#8a4f36');e([P(u0-.05,1.7,S0-13),P(u0-.05,1.7,S0-10),P(u0-.05,3.3,S0-10),P(u0-.05,3.3,S0-13)],'#ffcf86',P(u0+3,2,S0-11));}/* 巻き上げの番小屋 */
  return[partOf(F),partOf(E,{em:1,glow:.7})];}
// 台：厚い板の床と、しま模様のふち、下の太い桁
function hsgPlat(q){const F=[],E=[],W=HGZ.HW-.45,A=HGZ.S0-.35,B=HGZ.S1+.35,P=(u,h,o)=>[q.cs*o-q.sn*u,h,q.sn*o+q.cs*u],mu=(h,k)=>hx(h).map(v=>clamp(v*k,0,255)),f=(v,col,ref)=>F.push(polyFace(v,col,ref)),hv=(i,j)=>{const v=Math.sin(i*12.9+j*78.2)*43758.5;return v-Math.floor(v);},n=16,m=8;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const o0=A+(B-A)*i/n,o1=A+(B-A)*(i+1)/n,u0=-W+2*W*j/m,u1=-W+2*W*(j+1)/m;f([P(u0,.1,o0),P(u1,.1,o0),P(u1,.1,o1),P(u0,.1,o1)],mu('#8f806c',.84+.26*hv(i,j)),P(0,-50,A));}
  const st=(u0,u1,o0,o1,col,h)=>f([P(u0,h||.14,o0),P(u1,h||.14,o0),P(u1,h||.14,o1),P(u0,h||.14,o1)],col,P(0,-50,A));for(let i=0;i<=n;i++){const o=A+(B-A)*i/n;st(-W,W,o-.12,o+.12,'#5e5044',.13);}for(let i=0;i<32;i++){const o=A+(B-A)*i/32,p=(B-A)/32;for(const s of[-1,1])st(s*W,s*(W-1.1),o,o+p,i%2?'#d8a838':'#3a322c');}for(let i=0;i<18;i++){const u=-W+2*W*i/18,p=2*W/18;for(const[a,b]of[[A,A-1.1],[B,B+1.1]])st(u,u+p,a,b,i%2?'#d8a838':'#3a322c',.15);}
  for(const s of[-1,1]){const k=(A+B)/2+s*8;for(const g of[-1,1])f([P(0,.16,k+s*5),P(g*5,.16,k),P(g*5,.16,k-s*2.4),P(0,.16,k+s*2.6)],'#e8dcc0',P(0,-50,k));}/* 行き来の矢じるし */
  const C=[[-W,A],[W,A],[W,B],[-W,B]],M=P(0,-1.5,(A+B)/2);for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];f([P(a[0],-3,a[1]),P(b[0],-3,b[1]),P(b[0],.1,b[1]),P(a[0],.1,a[1])],'#6b5a4a',M);}f(C.map(a=>P(a[0],-3,a[1])),'#4a3e34',P(0,20,A));for(let i=0;i<7;i++){const o=A+(B-A)*(i+.5)/7;F.push(...beamPart(P(-W,-3.6,o),P(W,-3.6,o),1.6,i%2?'#7a4630':'#5b504a').faces);}
  for(const s of[-1,1])for(const o of[HGZ.S0-6,HGZ.S1+6]){F.push(...beamPart(P(s*(W-1.2),0,o),P(s*(W-1.2),2.6,o),1.5,'#7a4630').faces);const p=P(s*(W-3.4),.17,o);E.push(polyFace([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[p[0]+a*.6,.17,p[2]+b*.6]),'#ffe2a0',[p[0],-9,p[2]]));}
  return[partOf(F),partOf(E,{em:1,glow:.4})];}
const hsgCab=q=>[-1,1].flatMap(s=>[HGZ.S0-6,HGZ.S1+6].map(o=>{const u=s*(HGZ.HW-1.65),p=y=>[q.cs*o-q.sn*u,y,q.sn*o+q.cs*u];return beamPart(p(0),p(1),.32,'#3a322c');}));
function hsgDraw(WM){const c=HSH.c;if(!c||!HSH.GL||landTC()||!GM.city||!GM.city[(MAP.draws||MAP.cities).indexOf(c)])return;const e=eyeWorld();let on=0;
  for(const q of HSH.GL){const X=c.x+q.cs*q.re,Z=c.z+q.sn*q.re;if(Math.hypot(X-e[0],Z-e[1])>2600)continue;if(!q.m){if(HSH.gmB===frameNo_())continue;HSH.gmB=frameNo_();q.m=hsgMesh(q).map(p=>fillMesh(mkMesh(),[p],{}));q.p=hsgPlat(q).map(p=>fillMesh(mkMesh(),[p],{}));q.k=fillMesh(mkMesh(),hsgCab(q),{});}
    if(!on){on=1;gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,[(c.f0||420)-(WX.fk||0)*((c.f0||420)+1250),(c.f1||c.far*2.4)*(1-.93*(WX.fk||0))]);}
    const M=M4.mul(WM,M4.tr(X,c.h,Z)),Y=M4.mul(WM,M4.tr(X,c.h+q.ly,Z)),S=M4.id();S[5]=32-q.ly;S[12]=X;S[13]=c.h+q.ly+2;S[14]=Z;for(const m of q.m)drawMesh(m,M,{noLines:true});for(const m of q.p)drawMesh(m,Y,{noLines:true});drawMesh(q.k,M4.mul(WM,S),{noLines:true});}
  if(on){gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,fogD());}}
let HSGF=0;const frameNo_=()=>HSGF;
{const _h=hsDraw;hsDraw=function(sky,WM){HSGF++;_h(sky,WM);hsgDraw(WM);};}
