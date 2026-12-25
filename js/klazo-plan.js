/* ================= クラーゾの配置（作者の指示 2026-12-25「地図の構造にして」） =================
   作者が画面写真に描いた線：家並みを一周する大通り、門の内側の広場2つ、外から広場までの街道。
   大通りの線（KLZ_M）は、描き込みを地面へ写してならした物。ほかの通り・家の場所は、ここで計算する。
   角度 t は東が0・南が90度。長さは街の中心からの m。map.js より前に読む */
const KLZ_M=[701.2,704.2,704.5,703.7,702.3,699.8,696.1,692.6,690.8,690.9,692.1,693.8,695.5,696.9,698.3,700.3,703.1,706.4,709.9,713.2,716.4,719.6,723.4,727.8,732.3,736.0,737.8,737.5,735.7,733.7,732.5,732.1,731.5,729.8,726.8,722.7,717.2,710.0,701.0,691.2,681.7,673.4,666.5,661.3,658.5,658.4,659.9,660.8,660.1,658.1,656.7,657.4,660.5,665.0,669.2,671.7,671.6,669.0,664.3,658.6,653.0,648.6,645.3,642.8,640.9,639.5,638.2,637.1,635.8,634.6,634.0,634.9,638.3,644.5,653.3,663.5,673.4,681.2,685.7,687.0,686.0,683.8,681.5,680.5,681.2,683.1,685.3,687.2,688.8,689.8,690.3,690.1,689.0,686.3,682.1,677.8,675.1,675.3,678.0,681.3,683.1,681.7,676.6,668.9,660.6,654.1,651.0,651.2,653.3,655.5,656.9,657.6,658.4,660.1,663.2,667.6,673.0,679.5,687.1,695.0]; // 大通りの半径（3度ごと）
const KLZE={CR:44,E0:36,E1:58}; // 盛り土：頂の高さ（街の台から）、平らな頂の始まりと終わり（家並みの外のふちから）
function klzM(t){const N=KLZ_M.length,f=((t/(Math.PI*2))%1+1)%1*N,i=Math.floor(f)%N,k=f-Math.floor(f);return KLZ_M[i]+(KLZ_M[(i+1)%N]-KLZ_M[i])*k;}
const klzP=(t,r)=>[Math.cos(t)*r,Math.sin(t)*r];
// 広場：門の向きの、大通りの上。[x,z,半径,門の向き]
function klzPZ(){return KLZ.PZ||(KLZ.PZ=KLZ.G.map(g=>[...klzP(g,klzM(g)),Math.cos(g)<0?86:80,g]));}
// 車両が走れる所：街道・広場・一周する大通り
function klzOpen(x,z,m){const dx=x-KLZ.c.x,dz=z-KLZ.c.z,d=Math.hypot(dx,dz),t=Math.atan2(dz,dx);m=m||0;if(klzCore(dx,dz))return false;if(d<860&&(d<KCB.RQ||klzLat(dx,dz)<(d<klzTab(KLZ.RP,t)+12?KCB.DW:11.5)&&d<klzM(t)))return true;for(const p of klzPZ())if(Math.hypot(dx-p[0],dz-p[1])<p[2]-5+m)return true;const r=klzM(t);if(d>r&&klzGate(t,d)<11+m)return true;return Math.abs(d-r)<5.5+m;}
// 中央への渡し橋3本と昇降床（作者の指示 2026-12-25「中央の採掘場への渡し橋を車両が通れる大きさ頑強さにし、中央には昇降式の巨大な円盤床にする」）
// DW＝橋の道の幅の半分、G＝塔の冠を切り通す幅の半分、RD＝円盤の半径、RQ＝円盤のまわりの固定の床の外、Y＝橋と円盤（上）の高さ、LO＝円盤が下りきった高さ（街の台から）
const KCB={DW:13,G:16.5,RD:104,RQ:110,Y:1.2,LO:-249};
// 渡し橋の向き：門の広場2つの先と、いちばん広い側のまん中の脇道の先
function klzCB(){if(KLZ.CB)return KLZ.CB;const T=Math.PI*2,g=KLZ.G.slice().sort((a,b)=>a-b);let w=0,m=0;g.forEach((a,i)=>{const b=i+1<g.length?g[i+1]:g[0]+T;if(b-a>w){w=b-a;m=a+w/2;}});let o=null;for(let i=0;i<13;i++){const a=KLZ.G[0]+(i+.5)/13*T,d=Math.abs(Math.atan2(Math.sin(a-m),Math.cos(a-m)));if(!o||d<o[1])o=[a,d];}return KLZ.CB=[...KLZ.G,o[0]];}
// 渡し橋のまん中の線からの、横のへだたり（m）。橋の向きの側だけ
function klzLat(dx,dz){let m=1e9;for(const a of klzCB()){const c=Math.cos(a),s=Math.sin(a);if(dx*c+dz*s>0)m=Math.min(m,Math.abs(-dx*s+dz*c));}return m;}
// 広場のまん中の滑車の台（車両は、まわりを回る）
const klzCore=(dx,dz)=>klzPZ().some(p=>Math.hypot(dx-p[0],dz-p[1])<10.5);
// 橋・円盤の上の高さ。h＝もとの地面。観光モードでは橋の下をくぐれるよう、地面のまま
function klzDeck(x,z,h){const c=KLZ.c;if(!KLZ.RP||!KLZ.G||TOURMODE)return h;const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>4.6e5)return h;const d=Math.sqrt(d2),Y=c.h+KLZH;if(d<KCB.RD)return Y+(KLZ.ly==null||!KLZ.rd&&VEH.y>Y-6?KCB.Y:KLZ.ly);/* 床に乗っていない車両（KLZ.rd が偽）には、下にある床を地面として渡さない。渡すと、穴に少し重なっただけで空中を下りる（作者の指摘 2026-12-25） */if(d<KCB.RQ)return Y+KCB.Y;const rp=klzTab(KLZ.RP,Math.atan2(dz,dx));if(d>rp+18)return h;if(klzLat(dx,dz)>KCB.DW+.8){/* 手すりや円盤のふちからはみ出した車体・脚の下も、橋と同じ高さとみなす。穴の底を地面にすると、幅の広い車両が大きく傾く */if(h>-1e8&&d<rp+9&&VEH.y>Y-6&&Math.abs(x-VEH.x)<45&&Math.abs(z-VEH.z)<45&&(Math.hypot(VEH.x-c.x,VEH.z-c.z)<KCB.RQ||klzLat(VEH.x-c.x,VEH.z-c.z)<KCB.DW))return Math.max(h,Y+KCB.Y);return h;}const k=smooth01((d-rp-9)/9);return Math.max(h,Y+KCB.Y)*(1-k)+h*k;}
// カメラがもぐってはいけない高さ（橋と円盤の上・塔の冠の上）
function klzCam(x,z){const c=KLZ.c,dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d>720||!KLZ.RP||!KLZ.G)return -1e9;const Y=c.h+KLZH,l=klzLat(dx,dz);if(d>KCB.RQ-1&&d<208&&l>KCB.G-1.5)return Y+(d<130?10:d<156?26:d<186?44:23);const k=klzDeck(x,z,-1e9);return k>-1e8&&VEH.y>k-4?k:-1e9;}
// 橋の手すりと円盤のふちから、車両がはみ出す量（0以下なら乗っている）
function klzOver(x,z,h,hx,hz){const c=KLZ.c;if(!c||!KLZ.RP)return -9;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d>klzTab(KLZ.RP,Math.atan2(dz,dx))+10)return -9;const ca=Math.cos(h),sa=Math.sin(h),ex=(u,v)=>Math.abs(ca*u+sa*v)*hx+Math.abs(-sa*u+ca*v)*hz,top=KLZ.ly==null||KLZ.ly>KCB.Y-.02;let o=d<1?-8:d+Math.min(ex(dx/d,dz/d),KCB.RD*.8)-(top?KCB.RQ-1:KCB.RD-1);if(top||d>KCB.RD)for(const a of klzCB()){const u=Math.cos(a),v=Math.sin(a);if(dx*u+dz*v>0)o=Math.min(o,Math.abs(-dx*v+dz*u)+Math.min(ex(-v,u),KCB.DW-2)-(KCB.DW-.8));}return o;}
// 渡し橋と昇降床で止まるわけ。止まらないなら null
function klzCbHit(x,z,h,hx,hz){const c=KLZ.c;if(!c||!KLZ.RP)return null;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz)||1;if(d>klzTab(KLZ.RP,Math.atan2(dz,dx))+10)return null;const top=KLZ.ly==null||KLZ.ly>KCB.Y-.02;if(!top){const in_=(X,Z,H)=>{const D=Math.hypot(X,Z)||1;return D-Math.abs(Math.cos(H)*X+Math.sin(H)*Z)/D*hx-Math.abs(-Math.sin(H)*X+Math.cos(H)*Z)/D*hz;},vx=VEH.x-c.x,vz=VEH.z-c.z,e=in_(dx,dz,h);/* 進むときも、その場で回るときも、車体の先が穴へ入らないように */if(Math.hypot(vx,vz)>KCB.RD-(KLZ.rd?0:2)&&e<KCB.RD+2&&e<in_(vx,vz,VEH.h||0)-.005)return'クラーゾの昇降床の口（上がってくるまで、橋の上で待ってください）';}
  return klzOver(x,z,h,hx,hz)>Math.max(0,klzOver(VEH.x,VEH.z,VEH.h||0,hx,hz)+.005)?top?'クラーゾの渡し橋の手すり':'クラーゾの昇降床のふち（上に着くまで待ってください）':null;}
// 穴の中の黒さ（0＝ふち、1＝底）。作者の指示 2026-12-25「中央の陥没は下に行くほど黒く変色していくように」
const klzDark=y=>Math.pow(clamp((-y-4)/(KLZ.D-14),0,1),.62);
// 地面の仕上げの色：岩の色を混ぜたあとにも、深さの黒を重ねる（js/land.js の ldCol）
function klzInk(x,z,b){const c=KLZ.c;if(!KLZ.RO)return b;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d>720)return b;const t=Math.atan2(dz,dx);if(d>=klzTab(KLZ.RP,t))return b;return lerp3(b,[13,11,11],klzDark(klzProf0(d,t,dx,dz))*.96);}
// 車両が入れない所：バリケードの内側（走れる所はのぞく）
function klzBlk(x,z){const c=KLZ.c;if(!c||!KLZ.RO)return false;const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>9.4e5)return false;const d=Math.sqrt(d2),t=Math.atan2(dz,dx),ro=klzTab(KLZ.RO,t),g=klzGate(t,d);return d<ro+(g<118?14:KLZE.E1)&&!klzOpen(x,z);}
// 街に入れる所：門の前・街道・広場・大通り
function klzAt(x,z){const c=KLZ.c;if(!c||!KLZ.RO)return false;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d>1000)return false;const t=Math.atan2(dz,dx);return d>klzTab(KLZ.RP,t)+4&&d<klzTab(KLZ.RO,t)+90&&(klzGate(t,d)<48||klzOpen(x,z,2));}
// 地面の色：穴の底は暗い鉱石くずの輪の段、壁のすそへ赤茶。街の中は赤みのある土（イラストの色）
function klzCol(x,z,b){const c=KLZ.c;if(!KLZ.RO)return b;const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>9.6e5)return b;const d=Math.sqrt(d2),t=Math.atan2(dz,dx),rp=klzTab(KLZ.RP,t);
  if(d<rp){const n=fbm(x/38,z/38,1631,3),f=1-smooth01((d/rp-.55+n*.08)/.2),w=.5+.5*Math.sin(d/6.2+n*2.5),k=lerp3([84,68,58],[122,100,80],w*.7+n*.4);return lerp3(lerp3(lerp3(b,[178,112,72],.45),k,f*.92),[13,11,11],klzDark(klzProf0(d,t,dx,dz))*.96);}
  const ro=klzTab(KLZ.RO,t);return lerp3(b,[204,142,94],.55*(1-smooth01((d-ro+20)/90)));}
// 通りと家の場所。{S:[{p,w,k,n}], H:[[x,z,向き,奥行き,幅,階,種類,たね]…], LK:[見晴らし台の向き]}
function* klzPlanG(){if(KLZ.PL)return KLZ.PL;const R=rng(20261225),rr=(a,b)=>a+(b-a)*R(),TAU=Math.PI*2,rp=t=>klzTab(KLZ.RP,t),ro=t=>klzTab(KLZ.RO,t),PZ=klzPZ(),S=[],LK=[],da=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  const arc=(f,n)=>Array.from({length:n+1},(_,i)=>klzP(i/n*TAU,f(i/n*TAU))),add=(p,w,k,n)=>S.push({p,w,k,n});
  const rim=t=>rp(t)+13,inn=t=>rim(t)+(klzM(t)-rim(t))*.5,o1=t=>klzM(t)+(ro(t)-klzM(t))*.33,o2=t=>klzM(t)+(ro(t)-klzM(t))*.66;
  add(arc(klzM,540),14,'stone','main');add(arc(rim,720),6,'stone','rim');add(arc(inn,540),4,'earth','lane');add(arc(o1,540),4,'earth','lane');add(arc(o2,540),4,'earth','lane');
  for(const q of PZ)add([[q[0],q[1]],klzP(q[3],ro(q[3])+10),klzP(q[3],905)],18,'stone','road');
  const big=[];for(let i=0;i<13;i++){const a=KLZ.G[0]+(i+.5)/13*TAU;if(KLZ.G.some(g=>da(a,g)<.2))continue;big.push(a);LK.push(a);const cb=klzCB().includes(a);add(cb?[klzP(a,klzM(a)),klzP(a,ro(a)-6)]:[klzP(a,rim(a)),klzP(a,klzM(a)),klzP(a,ro(a)-6)],7,'stone','br');}for(const a of klzCB())add([klzP(a,rp(a)+10),klzP(a,klzM(a))],24,'stone','road');
  const al=(f0,f1,st,of)=>{const N=Math.floor(TAU*690/st);for(let i=0;i<N;i++){const a=(i+of+rr(-.18,.18))/N*TAU;if(big.some(b=>da(a,b)*690<22)||klzCB().some(b=>da(a,b)*690<24))continue;add([klzP(a,f0(a)),klzP(a,f1(a))],2.6,'alley','al');}};
  al(rim,inn,58,0);al(inn,klzM,58,.5);al(klzM,o1,54,.2);al(o1,o2,54,.7);al(o2,t=>ro(t)-5,54,.1);yield;
  // 広場の中には通りを引かない
  const inP=(x,z,m)=>PZ.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+m);{const N=[];for(const s of S){let p=[];const end=()=>{if(p.length>1)N.push({...s,p});p=[];};for(const q of stSample(s.p,3,1)){if(inP(q[0],q[1],-1.5))end();else p.push(q);}end();yield;}S.length=0;S.push(...N);}
  // 通りからの空き
  const G=new Map(),key=(a,b)=>(a+99)*512+b+99;for(const s of S)for(let i=1;i<s.p.length;i++){const a=s.p[i-1],b=s.p[i],g=[a[0],a[1],b[0]-a[0],b[1]-a[1],s.w/2];for(let x=Math.floor((Math.min(a[0],b[0])-14)/20);x<=Math.floor((Math.max(a[0],b[0])+14)/20);x++)for(let z=Math.floor((Math.min(a[1],b[1])-14)/20);z<=Math.floor((Math.max(a[1],b[1])+14)/20);z++){const k=key(x,z);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(g);}}yield;
  const clr=(x,z)=>{let m=99;const l=G.get(key(Math.floor(x/20),Math.floor(z/20)));if(l)for(const g of l){const q=clamp(((x-g[0])*g[2]+(z-g[1])*g[3])/(g[2]*g[2]+g[3]*g[3]||1),0,1);m=Math.min(m,Math.hypot(x-g[0]-g[2]*q,z-g[1]-g[3]*q)-g[4]);}return m;};KLZ.clr=clr;
  const H=[],Q=new Map(),box=(x,z,an,d,w)=>{const c=Math.cos(an),s=Math.sin(an);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*d/2*c-b*w/2*s,z+a*d/2*s+b*w/2*c]);};
  const hit=(A,B)=>{for(const p of[A,B])for(let i=0;i<2;i++){const nx=p[i+1][1]-p[i][1],nz=p[i][0]-p[i+1][0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of A){const v=q[0]*nx+q[1]*nz;a0=Math.min(a0,v);a1=Math.max(a1,v);}for(const q of B){const v=q[0]*nx+q[1]*nz;b0=Math.min(b0,v);b1=Math.max(b1,v);}if(a1<=b0+1e-6||b1<=a0+1e-6)return false;}return true;};
  const put=(x,z,an,d,w,fr)=>{const b=box(x,z,an,d,w);for(let i=0;i<4;i++)for(const t of[0,.5]){const u=b[i][0]*(1-t)+b[(i+1)%4][0]*t,v=b[i][1]*(1-t)+b[(i+1)%4][1]*t,a=Math.atan2(v,u),r=Math.hypot(u,v);if(r<rp(a)+17||r>ro(a)-1.5||clr(u,v)<.5||inP(u,v,2.5)||klzGate(a,r)<15&&r>klzM(a))return 0;}if(clr(x,z)<1)return 0;
    const i=Math.floor(x/16),j=Math.floor(z/16);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const l=Q.get(key(i+p,j+q));if(l)for(const o of l)if(hit(b,o))return 0;}const k=key(i,j);let l=Q.get(k);if(!l)Q.set(k,l=[]);l.push(b);
    const a=Math.atan2(z,x),r=Math.hypot(x,z),e=clamp((r-rp(a))/(ro(a)-rp(a)),0,1),q=R(),s=R(),f=fbm(x/70,z/70,1621,2);
    // 階：外のふちへ近いほど高い。種類：穴のふちは鉱山の仕事場とタンク、大通りは店の並ぶ家
    let n=1+Math.floor(q*1.7+e*1.9+Math.max(0,f)*1.6),ty=d*w<62?2:n>3&&s<.8?1:0;if(e<.22&&s<.42&&d*w>85)ty=3;else if(s>.955&&d*w>70)ty=4;if(ty===2)n=Math.min(n,2);if(ty===3)n=Math.min(n,2);H.push([x,z,an,d,w,n,ty,s,fr]);return 1;};
  const front=(p,w,o)=>{for(const sd of[1,-1]){let need=rr(1,4),L=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let t=need-L;while(t<l){const big=o||R()<.12,ww=big?rr(11,16):rr(7.5,12),dd=big?rr(11,14):rr(8.5,12),e=w/2+dd/2+.9+(R()<.3?rr(0,1):0);t+=put(a[0]+ux*(t+ww/2)-uz*e*sd,a[1]+uz*(t+ww/2)+ux*e*sd,Math.atan2(-ux*sd,uz*sd)+rr(-.02,.02),dd,ww,1)?ww+(R()<.72?.12:rr(.6,2.2)):2.4;}L=0;need=Math.max(0,t-l);}}};
  for(const q of PZ){const p=[];for(let i=0;i<=80;i++){const a=i/80*TAU;p.push([q[0]+Math.cos(a)*(q[2]+2.8),q[1]+Math.sin(a)*(q[2]+2.8)]);}front(p,0,1);yield;}
  for(const s of[...S].sort((a,b)=>b.w-a.w)){front(s.p,s.w,s.n==='main');yield;}
  // 区画の奥と、残ったすき間を小さな家で埋める
  for(let r=0;r<3;r++)for(let x=-860;x<860;x+=[9,8,7][r]){yield;for(let z=-860;z<860;z+=[9,8,7][r]){const u=x+rr(-3,3),v=z+rr(-3,3),d=Math.hypot(u,v);if(d<500||d>850)continue;const a=Math.atan2(v,u);if(d<rp(a)+20||d>ro(a)-4)continue;const s=[9,7,5.6][r]*rr(.86,1.25),w=[9,7.4,6][r]*rr(.86,1.25);put(u,v,a+(R()<.5?0:Math.PI)+(R()<.3?Math.PI/2:0)+rr(-.08,.08),s,w,0);}}
  return KLZ.PL={S,H,LK,rim};}
// ---- 街と盛り土のあいだ（作者の指示 2026-12-25「街と城壁の間も建築物や渡しの橋などを作って装飾する」） ----
// e＝家並みの外のふち（KLZ.RO）からの外向きの距離。堀の底は e 12 あたり、盛り土の頂は e 36 から。高さは堀の底の台（街の台から＋KLZQ）から：通り 10・頂 24
const KLZQ=20,klzMG=e=>10+14*smooth01((e-12)/24)-9*Math.sin(Math.PI*clamp(e/26,0,1));
// B＝橋[向き,種類（0 大きなトラス鉄橋・1 大きな石造り・2 小さなトラス鉄橋・3 小さな石造り。作者の指示 2026-12-25「端に渡す橋は種類を石造りとトラス鉄橋だけにし、橋の数を今の三分の一にする」＝61本から20本へ）,たね]、S＝斜面の段の家[向き,幅,形,たね]、V＝斜面の小物[向き,種類,たね]、C＝頂の家[向き,e,奥行き,幅,階,種類,たね]、L＝堀の底の物[向き,e,種類,たね]
function* klzMoatG(){if(KLZ.MT)return KLZ.MT;const P=yield*klzPlanG(),R=rng(612025),TAU=Math.PI*2,ro=t=>klzTab(KLZ.RO,t),ok=(t,m)=>klzGate(t,ro(t))>126+(m||0),B=[],S=[],V=[],C=[],L=[],wB=[11,11,8.5,8.5],df=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  // 脇道の先に大きな橋12本、そのあいだに小さな橋8本。石造りと鉄橋を交互に
  let k=0;const LA=P.LK.slice().sort((a,b)=>a-b).filter(a=>ok(a,22)),MD=LA.map((a,i)=>i+1<LA.length?(a+LA[i+1])/2:0).filter((m,i)=>i+1<LA.length&&ok(m,30));while(MD.length>8)MD.splice(MD.length>9?2:MD.length-3,1);for(const a of LA)B.push([a,k++%2,R()]);k=0;for(const a of MD)B.push([a,k++%2?2:3,R()]);yield;
  // 斜面：段の家を群れにして並べ、あいだに階段・段の畑・土の斜面
  const SW=[11,14,12,16,10,13];
  const free=(t,w)=>B.every(b=>df(b[0],t)*(ro(t)+22)>w/2+wB[b[1]]/2+.8);
  let a=0;while(a<TAU){const r=ro(a)+22,g=fbm(Math.cos(a)*7+5,Math.sin(a)*7,1711,2),h=g>-.12,i=(R()*6)|0,w=h?SW[i]:R()<.78?9:5,t=a+w/2/r;if(!ok(t,w/2)||!free(t,w)){a+=1.5/r;continue;}if(h)S.push([t,w,i,R()]);else{const v=w>6?1:R()<2/3?0:-1,q=R();if(v>=0)V.push([t,v,q]);/* −1 は何も置かない土の斜面。前は荷上げの線路と小屋とトロッコ（作者の指示 2026-12-25 で消した） */}a+=(w+(R()<.55?.15:1+R()*3.5))/r;}yield;
  // 頂：バリケードの内側に、見張りの小屋・蔵・水の塔。橋の口はあける
  a=0;while(a<TAU){const r=ro(a)+42,w=5.5+R()*7,t=a+w/2/r,g=fbm(Math.cos(a)*9,Math.sin(a)*9+3,1713,2);if(!ok(t,w/2+4)||!B.every(b=>df(b[0],t)*r>w/2+wB[b[1]]/2+1.6)||g<-.2){a+=2/r;continue;}const q=R();C.push([t,42.2,6+R()*2,w,q<.6?1:2,q>.93?4:q>.8?3:w>8.5?0:2,R()]);a+=(w+(R()<.4?.3:2+R()*9))/r;}yield;
  // 堀の底：小さな家・屋台・木・物干し
  a=0;while(a<TAU){const r=ro(a)+10,t=a;a+=(5+R()*7)/r;if(!ok(t,3)||!B.every(b=>df(b[0],t)*r>(b[1]<2?8:6)))continue;const q=R();L.push([t,q<.3?7.6:12.6,q<.3?0:q<.5?1:q<.8?2:3,R()]);}
  return KLZ.MT={B,S,V,C,L};}
