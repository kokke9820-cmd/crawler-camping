/* ================= ドレン交易所の配置（作者の指示 2026-12-26） =================
   「ドレン全体を持ち上げて、街道との接続部を緩い坂にする。周囲は白い傾斜の白い土塁」「塔の周囲の市場をきれいに整え、その周囲にも市場」「街路と細い道を整備」「周囲の道と街道を整えてムダなものを消す」。手本は IMG_1231。
   形の座標は街の中心から。輪の半径 d は、いびつな輪郭（drnK）で割った値。map.js より前に読む。
   DRZ：MD 塔の群れの外／MR 市場の環状の道／HO 家並みの外／CA0-CA1 水路／RD0-RD1 ふちの環状の道／RT1 台のふち／RO 土塁のすそ／RH 台の高さ／RE 坂の終わり（m）／RR 外の環状の街道（m） */
var DRN={c:null,G:[1.769,1.101,-0.49,-2.086,2.98]},DRZ={MD:150,MR:204,HO:500,CA0:508,CA1:526,RD0:551,RD1:581,RT1:590,RO:690,RH:45,RE:1000,RR:1040,AW:9,DIG:8};
const drnA=a=>Math.atan2(Math.sin(a),Math.cos(a)),drnP=(t,d)=>{const k=d*drnK(t);return[Math.cos(t)*k,Math.sin(t)*k];};
function drnK(t){return 1+0.07*Math.sin(2*t+0.8)+0.04*Math.sin(3*t+2.1)+0.025*Math.sin(5*t+0.4);}
function drnD(dx,dz){return Math.hypot(dx,dz)/drnK(Math.atan2(dz,dx));}
// いちばん近い大通り（門の向き）の真ん中の線からの横のへだたり（m）
function drnLat(dx,dz){let m=1e9;for(const g of DRN.G){const c=Math.cos(g),s=Math.sin(g);if(dx*c+dz*s>0)m=Math.min(m,Math.abs(dz*c-dx*s));}return m;}
function drnGateD(t,d){let m=1e9;for(const g of DRN.G)m=Math.min(m,Math.abs(drnA(t-g))*d);return m;}
// 街のまわりの街道を引き直す：中心からまっすぐ出て、外の環状の街道を越え、もとの街道へなめらかにつなぐ
function drnRoads(){const c=MAP.cities.find(q=>q.name==='ドレン交易所');if(!c)return;const seg=P=>{const r=[];for(let i=1;i<P.length;i++)r.push([P[i-1][0],P[i-1][1],P[i][0],P[i][1]]);return r;},ray=(g,r1)=>{const p=[];for(let r=0;r<=r1+.1;r+=26)p.push([c.x+Math.cos(g)*r,c.z+Math.sin(g)*r]);return p;};
  for(const rd of MAP.roads){const a=rd[0],b=rd[rd.length-1];if(!a)continue;const st=Math.hypot(a[0]-c.x,a[1]-c.z)<2,en=Math.hypot(b[2]-c.x,b[3]-c.z)<2;if(!st&&!en)continue;let P=rd.map(s=>[s[0],s[1]]);P.push([b[2],b[3]]);if(en)P.reverse();
    let j=0;while(j<P.length-8&&Math.hypot(P[j][0]-c.x,P[j][1]-c.z)<1290)j++;const q=P[j],t=Math.atan2(q[1]-c.z,q[0]-c.x);let g=DRN.G[0];for(const e of DRN.G)if(Math.abs(drnA(e-t))<Math.abs(drnA(g-t)))g=e;
    const A=ray(g,1066),p=A[A.length-1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=P[Math.min(P.length-1,j+4)],h=Math.hypot(n[0]-q[0],n[1]-q[1])||1,m0=[Math.cos(g)*l,Math.sin(g)*l],m1=[(n[0]-q[0])/h*l,(n[1]-q[1])/h*l],N=Math.max(3,Math.round(l/26));
    for(let i=1;i<=N;i++){const u=i/N,u2=u*u,u3=u2*u;A.push([0,1].map(k=>(2*u3-3*u2+1)*p[k]+(u3-2*u2+u)*m0[k]+(3*u2-2*u3)*q[k]+(u3-u2)*m1[k]));}
    const Q=A.concat(P.slice(j+1));if(en)Q.reverse();rd.length=0;rd.push(...seg(Q));}
  for(const g of DRN.G.filter((_,i)=>i===2||i===4)){const r=seg(ray(g,DRZ.RR));r.big=1;MAP.roads.push(r);}
  const R=[];for(let i=0;i<=240;i++){const a=(i%240)/240*Math.PI*2;R.push([c.x+Math.cos(a)*DRZ.RR,c.z+Math.sin(a)*DRZ.RR]);}const r=seg(R);r.big=1;MAP.roads.push(r);}
function drnInit(){const c=MAP.cities.find(q=>q.name==='ドレン交易所');DRN.c=c;if(!c)return;c.r=DRZ.RD1+15;c.far=2600;c.edge=1;c.fa=4600;}
function drnNear(x,z){const c=DRN.c;return !!c&&Math.hypot(x-c.x,z-c.z)<DRZ.RR+60;}
// 坂の高さ（中心からの m）。上と下の端はなめらかに
function drnRamp(r,k){const a=DRZ.RT1*k,b=DRZ.RE,t=clamp((r-a)/(b-a),0,1),e=.09,L=1-e;return DRZ.RH*(1-(t<e?t*t/(2*e*L):t>1-e?1-(1-t)*(1-t)/(2*e*L):(t-e/2)/L));}
// 街の台・土塁・坂の高さ
function drnProf(dx,dz){const Z=DRZ,r=Math.hypot(dx,dz),t=Math.atan2(dz,dx),k=drnK(t),d=r/k,l=drnLat(dx,dz);let p;
  if(d<=Z.RT1){p=Z.RH;if(d<Z.MD+8)p+=15*Math.pow(1-smooth01((d-24)/(Z.MD-20)),.85);if(d>Z.CA0-3&&d<Z.CA1+3&&l>Z.AW+3)p-=Z.DIG*smooth01((d-Z.CA0+3)/3)*smooth01((Z.CA1+3-d)/3);return p;}
  const u=(d-Z.RT1)/(Z.RO-Z.RT1);p=u<1?Z.RH*(u<.86?1-u*1.075:.0755*Math.pow((1-u)/.14,2)*1):0;
  if(l<90&&r<Z.RE)p=Math.max(p,drnRamp(r,k)-Math.max(0,l-Z.AW-4)*.62);
  // 土塁のすそから外へ、雨で削れた浅い溝と土の背（イラストの、外の赤土）
  if(d>Z.RO-14&&r<Z.RR-36){const m=smooth01((d-Z.RO+14)/40)*smooth01((Z.RR-36-r)/110)*smooth01((l-34)/50);if(m>0)p+=m*(fbm(Math.cos(t)*13+d/420,Math.sin(t)*13,2141,3)*15-2.5+fbm(dx/44,dz/44,2142,2)*4);}
  return p;}
function drnGround(x,z,h){const c=DRN.c;if(!c)return h;const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>1500||Math.abs(dz)>1500)return h;const r=Math.hypot(dx,dz);if(r>1500)return h;h+=(c.h-h)*(1-smooth01((r-1090)/400));return r<Z_DR?h+drnProf(dx,dz):h;}
const Z_DR=1010;
// 白い土のすそからの外へのへだたり（m。内側は負）と、砂をかぶせない強さ
function drnFoot(dx,dz){const r=Math.hypot(dx,dz),k=drnK(Math.atan2(dz,dx)),l=drnLat(dx,dz);let q=r/k-DRZ.RO-4;if(l<130&&r<DRZ.RE+30)q=Math.min(q,Math.max(l-DRZ.AW-4-drnRamp(r,k)/.62,r-DRZ.RE));return q;}
function drnStain(x,z){const c=DRN.c;if(!c)return 0;const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>1100||Math.abs(dz)>1100)return 0;return 1-smooth01((drnFoot(dx,dz)-8)/44);}
// 遠くの粗い地面は、街の形（土塁の面・水路）の上に出ないよう沈める
function drnLow(x,z){const c=DRN.c;if(!c)return 0;const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>1050||Math.abs(dz)>1050)return 0;return 11*smooth01(-drnFoot(dx,dz)/30);}
// 地面の色：台の上は明るい石混じりの土、土塁と坂の肩は白い石灰、すその外は赤土
function drnCol(x,z,b){const c=DRN.c;if(!c)return b;const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>1100||Math.abs(dz)>1100)return b;const r=Math.hypot(dx,dz);if(r>1090)return b;const d=drnD(dx,dz),n=fbm(x/34,z/34,2111,2),Z=DRZ;
  if(d<Z.MD+6)return lerp3([178,172,160],[146,140,130],clamp(.5+n,0,1));if(d<Z.RT1)return lerp3([216,206,186],[196,184,160],clamp(.5+n,0,1));
  const l=drnLat(dx,dz),w=lerp3([238,232,218],[214,205,188],clamp(.4+n*.9+.12*Math.sin(d*.5+n*5),0,1));const q=drnFoot(dx,dz);if(q<=8)return w;/* すその外へ流れ出た白い土。遠くの粗い地面が土塁の上に出ても、色が続いて見える */
  return lerp3(w,lerp3(b,[196,130,84],.5*(1-smooth01((r-860)/200))),smooth01((q-8+n*26)/44));}
// ---- 車両の入れる所：外の坂から大通りを上り、ふちの環状の道と、市場の環状の道まで ----
function drnOpen(dx,dz,m){m=m||0;const d=drnD(dx,dz),Z=DRZ;if(d>Z.RD0-1&&d<Z.RD1+5+m)return true;if(Math.abs(d-Z.MR)<7+m)return true;return d>Z.MR-6&&drnLat(dx,dz)<Z.AW+m;}
function drnIn(x,z,m){const c=DRN.c;if(!c)return false;const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>720||Math.abs(dz)>720)return false;return drnD(dx,dz)<DRZ.RD0+(m||0)&&!drnOpen(dx,dz);}
function drnAt(x,z){const c=DRN.c;if(!c)return false;const dx=x-c.x,dz=z-c.z;return Math.hypot(dx,dz)<720&&drnD(dx,dz)<DRZ.RT1+6;}
// 土塁の斜面（坂のほかは上れない）
function drnRampHit(x,z){const c=DRN.c;if(!c)return false;const dx=x-c.x,dz=z-c.z,r=Math.hypot(dx,dz);if(r>DRZ.RE)return false;const d=drnD(dx,dz);if(d<DRZ.RT1-3)return false;const l=drnLat(dx,dz);if(l<DRZ.AW+3)return false;return d<DRZ.RO-6||l<DRZ.AW+4+drnRamp(r,drnK(Math.atan2(dz,dx)))/.62-3;}
function drnOut(){const c=DRN.c;if(!c||typeof VEH==='undefined'||!(drnIn(VEH.x,VEH.z,-3)||drnRampHit(VEH.x,VEH.z)))return false;const t0=Math.atan2(VEH.z-c.z,VEH.x-c.x),g=DRN.G.reduce((m,q)=>Math.abs(drnA(t0-q))<Math.abs(drnA(t0-m))?q:m),p=drnP(g,(DRZ.RD0+DRZ.RD1)/2);VEH.x=c.x+p[0];VEH.z=c.z+p[1];VEH.h=g+Math.PI/2;VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
/* ---- 通り・家・市場の場所 ----
   S＝通り{p,w,k,n}、H＝家[x,z,向き,奥行き,幅,階,種類,たね]（種類 0 住まい・1 高い家・2 小さな家・3 店・4 ふちの橙の家）、
   M＝市場の建物[x,z,向き,奥行き,幅,種類(0 屋台・1 市場の館),色の番号,たね]、T＝木と植え込み[x,z,種類,大きさ] */
function* drnPlanG(){if(DRN.PL)return DRN.PL;const R=rng(1226231),rr=(a,b)=>a+(b-a)*R(),TAU=Math.PI*2,Z=DRZ,S=[],H=[],M=[],T=[],add=(p,w,k,n)=>S.push({p,w,k,n}),ring=r=>Array.from({length:361},(_,i)=>drnP(i/360*TAU,r)),ray=(a,r0,r1)=>{const p=[],n=Math.max(2,Math.ceil((r1-r0)/12));for(let i=0;i<=n;i++)p.push(drnP(a,r0+(r1-r0)*i/n));return p;};
  const G=DRN.G.map(g=>(g+TAU)%TAU).sort((a,b)=>a-b),SB=[],RG=[250,300,350,400,450,500];
  // 大通りの間を等しく分ける脇道（市場の区切りも、この線にそろえる）
  G.forEach((g,i)=>{const e=i+1<G.length?G[i+1]:G[0]+TAU,n=Math.max(2,Math.round((e-g)/.36));for(let k=1;k<n;k++)SB.push((g+(e-g)*k/n)%TAU);});DRN.SB=SB;
  add(ring((Z.RD0+Z.RD1)/2),24,'stone','rim');add(ring(Z.MR),14,'stone','mk');for(const g of DRN.G)add(ray(g,Z.MR,Z.RT1+2),Z.AW*2,'stone','av'),add(ray(g,Z.RT1+2,Z.RE/drnK(g)),Z.AW*2,'stone','rp');for(const g of DRN.G)add(ray(g,Z.MD+4,Z.MR),9,'stone','sb');
  for(const r of[166,235])add(ring(r),r<200?7:6,'stone','wk');for(const r of RG)add(ring(r),r===350?8:r===500?6:5,'stone',r===350?'main':'rg');
  for(const a of SB)add(ray(a,Z.MD+12,Z.HO),6,'stone','sb');for(let i=0;i<RG.length-1;i++)add(ring(RG[i]+25),2.4,'alley','al');yield;
  const near=(a,r,m)=>[...G,...SB].some(b=>Math.abs(drnA(a-b))*r<m);
  for(let b=0;b<10;b++){const r0=250+b*25,n=Math.round(TAU*(r0+12)/52);for(let i=0;i<n;i++){const a=(i+(b%2?.5:0)+rr(-.12,.12))/n*TAU;if(!near(a,r0+12,17))add(ray(a,r0,r0+25),2.2,'alley','al');}}yield;
  // 通りからの空き
  const Q=new Map(),key=(a,b)=>(a+99)*512+b+99;for(const s of S)for(let i=1;i<s.p.length;i++){const a=s.p[i-1],b=s.p[i],g=[a[0],a[1],b[0]-a[0],b[1]-a[1],s.w/2];for(let x=Math.floor((Math.min(a[0],b[0])-14)/20);x<=Math.floor((Math.max(a[0],b[0])+14)/20);x++)for(let z=Math.floor((Math.min(a[1],b[1])-14)/20);z<=Math.floor((Math.max(a[1],b[1])+14)/20);z++){const k=key(x,z);let l=Q.get(k);if(!l)Q.set(k,l=[]);l.push(g);}}yield;
  const clr=(x,z)=>{let m=99;const l=Q.get(key(Math.floor(x/20),Math.floor(z/20)));if(l)for(const g of l){const q=clamp(((x-g[0])*g[2]+(z-g[1])*g[3])/(g[2]*g[2]+g[3]*g[3]||1),0,1);m=Math.min(m,Math.hypot(x-g[0]-g[2]*q,z-g[1]-g[3]*q)-g[4]);}return m;};DRN.clr=clr;
  // 市場：内側は屋台4列（2列ずつ背中合わせ）、外側は回廊のある市場の館と、向かいの屋台。区切りごとに色をそろえる
  const CT=[...G,...SB].sort((a,b)=>a-b);DRN.CT=CT;CT.forEach((a,i)=>{const e=i+1<CT.length?CT[i+1]:CT[0]+TAU,row=(d,w,dp,out,ty,m0,g)=>{const am=(a+e)/2,k=d*drnK(am),A=a+m0/k,B=e-m0/k,n=Math.max(1,Math.floor((B-A)*k/(w+g)));for(let j=0;j<n;j++){const t=A+(B-A)*(j+.5)/n,p=drnP(t,d),u=drnP(t+.01,d),v=drnP(t-.01,d);let an=Math.atan2(-(u[0]-v[0]),u[1]-v[1]);if(Math.cos(an-t)<0)an+=Math.PI;if(!out)an+=Math.PI;M.push([p[0],p[1],an,dp,(B-A)*k/n-g,ty,i,R(),j,n]);}};
    row(172.4,4.6,3.2,0,0,6.5,.5);row(177.2,4.6,3.2,1,0,6.5,.5);row(186.8,4.6,3.2,0,0,6.5,.5);row(191.6,4.6,3.2,1,0,6.5,.5);row(221.6,11,14,0,1,i>=0?11.5:0,.05);row(241.6,4.6,3.2,0,0,8,.7);});yield;
  // 家：通りに向けて並べ、残りを小さな家と植え込みで埋める
  const B=new Map(),box=(x,z,an,d,w)=>{const c=Math.cos(an),s=Math.sin(an);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*d/2*c-b*w/2*s,z+a*d/2*s+b*w/2*c]);},hit=(A,C)=>{for(const p of[A,C])for(let i=0;i<2;i++){const nx=p[i+1][1]-p[i][1],nz=p[i][0]-p[i+1][0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of A){const v=q[0]*nx+q[1]*nz;a0=Math.min(a0,v);a1=Math.max(a1,v);}for(const q of C){const v=q[0]*nx+q[1]*nz;b0=Math.min(b0,v);b1=Math.max(b1,v);}if(a1<=b0+1e-6||b1<=a0+1e-6)return false;}return true;};
  const put=(x,z,an,d,w,o)=>{const b=box(x,z,an,d,w),lo=o.lo||253,hi=o.hi||497;for(let i=0;i<4;i++)for(const t of[0,.5]){const u=b[i][0]*(1-t)+b[(i+1)%4][0]*t,v=b[i][1]*(1-t)+b[(i+1)%4][1]*t,r=drnD(u,v);if(r<lo||r>hi||clr(u,v)<.35)return 0;}if(clr(x,z)<1)return 0;
    const i=Math.floor(x/18),j=Math.floor(z/18);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const l=B.get(key(i+p,j+q));if(l)for(const e of l)if(hit(b,e))return 0;}const k=key(i,j);let l=B.get(k);if(!l)B.set(k,l=[]);l.push(b);
    if(o.t)return 1;const q=R(),r=drnD(x,z);let ty,n;if(o.rim){ty=4;n=1;}else if(o.shop&&q<.75){ty=3;n=2+(R()<.45?1:0);}else if(d*w<64){ty=2;n=1+(R()<.4?1:0);}else{const f=fbm(x/80,z/80,1621,2),v=R()*1.5+(1-(r-250)/250)*1.1+f;n=1+Math.max(0,Math.min(3,Math.floor(v)));ty=n>=3?1:0;}H.push([x,z,an,d,w,n,ty,R()]);return 1;};
  const front=(p,w,o)=>{for(const sd of[1,-1]){let t=rr(.5,2);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;while(t<l){const ww=o.shop?rr(9,13):rr(7.6,11.5),dd=rr(8.7,9.9)*clamp(drnK(Math.atan2(a[1],a[0])),.84,1.06),e=w/2+dd/2+.7;t+=put(a[0]+ux*(t+ww/2)-uz*e*sd,a[1]+uz*(t+ww/2)+ux*e*sd,Math.atan2(-ux*sd,uz*sd),dd,ww,o)?ww+(R()<.8?.15:rr(1,2.6)):1.6;}t-=l;}}};
  for(const s of S.filter(s=>s.n==='av'||s.n==='main')){front(s.p,s.w,{shop:1});yield;}for(const n of['rg','sb','al'])for(const s of S.filter(s=>s.n===n)){front(s.p,s.w,{});yield;}
  for(let r=0;r<2;r++)for(let x=-560;x<560;x+=8){yield;for(let z=-560;z<560;z+=8){const u=x+rr(-3,3),v=z+rr(-3,3),d=drnD(u,v);if(d<254||d>498)continue;const a=Math.atan2(v,u)+(R()<.5?0:Math.PI);put(u,v,a,[7.4,5.4][r]*rr(.9,1.2),[7.4,5.4][r]*rr(.9,1.2),{});}}
  // 残ったすき間の木と植え込み（イラストの、屋根の間の緑）
  for(let x=-560;x<560;x+=5){yield;for(let z=-560;z<560;z+=5){const u=x+rr(-2,2),v=z+rr(-2,2),d=drnD(u,v);if(d<256||d>496||R()<.35)continue;if(put(u,v,0,2,2,{t:1}))T.push([u,v,R()<.55?4:[0,3,2,1][Math.floor(R()*4)],rr(.7,1.2)]);}}
  // 水路の外：橙の屋根の低い家と畑・木（イラストの手前のふち）
  for(let a=0;a<TAU;){const r=538*drnK(a),w=rr(7,11),t=a+w/2/r;a+=(w+rr(.6,6))/r;const p=drnP(t,538);if(drnLat(p[0],p[1])<Z.AW+9)continue;const u=drnP(t+.005,538),v=drnP(t-.005,538);let an=Math.atan2(-(u[0]-v[0]),u[1]-v[1]);if(Math.cos(an-t)<0)an+=Math.PI;if(R()<.6)put(p[0],p[1],an,rr(7,9),w,{rim:1,lo:530,hi:548});else for(let k=0;k<5;k++){const q=drnP(t+rr(-3,3)/r,rr(531,546));T.push([q[0],q[1],[4,2,3,0][Math.floor(R()*4)],rr(.8,1.3)]);}}
  return DRN.PL={S,H,M,T};}
