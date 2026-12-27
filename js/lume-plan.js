/* ================= ルーメの配置の表：クレーターの外の排熱部・太い管の通り道・まわりの道 =================
   作者の指示 2026-12-26「クレーターの外の部分を住居ではなくジェネレーターの排熱部にします。弐瓶勉風の無骨でシックな印象で、ポストアポカリプス風に汚します」
   「クレーター内部の太い配管をブラッシュアップ」「周囲の道も整備して重なりやおかしい形がないように」。
   形（js/lume-heat.js・js/lume-core.js）・当たり（lumBlkHit）・道（js/streets.js）・地図の絵が、同じ表を使う（見える物と止まる所をずらさないため）。
   排熱部の座標 [a＝外向き（中心の反対）, b＝横]。b のプラスが北西の門の側。街の中の管は [u＝丸屋根の向き, v＝横] */
// [種類, a, b, 奥行き, 幅, 高さ]。hall 管を受ける棟・stack 排熱塔・fin 放熱板の列・shaft 丸い縦穴の排気・louv 羽板の斜めの棟・cond 小さな冷却の箱
const LHB=[
  ['hall',812,452,66,64,46],['hall',812,-452,66,64,46],
  ['stack',842,352,34,46,96],['stack',846,294,30,30,72],['stack',842,-352,34,46,88],['stack',846,-294,30,30,102],
  ['fin',856,196,60,104,24],['fin',856,-196,60,104,24],
  ['shaft',852,100,56,56,30],['shaft',852,-100,56,56,30],['louv',850,0,72,104,38],
  ['fin',962,178,66,112,20],['fin',962,-178,66,112,20],['shaft',962,82,48,48,22],['shaft',962,-82,48,48,22],['louv',964,0,62,86,30],
  ['louv',930,322,56,72,30],['louv',930,-322,56,72,30],['cond',926,400,40,46,18],['cond',926,-400,40,46,18],['stack',976,262+22,26,26,54],['stack',976,-262-22,26,26,58]];
const LHD={A:804,Y:104,W:15,H:14,B:452};/* 排熱部を貫く太い角の送り管：場所 a・底の高さ・幅・高さ・両はしの b */
const LHR={R:1090,B:240,A:910,W:8};/* 外を回る道の半径・区画の中の道 */
const lhW=(a,b)=>{const t=LUM.e+Math.PI,c=Math.cos(t),s=Math.sin(t);return[a*c-b*s,a*s+b*c];};
const lhL=(x,z)=>{const t=LUM.e+Math.PI,c=Math.cos(t),s=Math.sin(t);return[x*c+z*s,-x*s+z*c];};
// 排熱部の当たり。m＝よけい
function lhHit(x,z,m){if(!LUM.c)return false;const q=lhL(x-LUM.c.x,z-LUM.c.z),a=q[0],b=q[1];m=m||0;if(a<760||a>1010||Math.abs(b)>500)return false;
  if(Math.abs(a-LHD.A)<13+m){const B=LHD.B-40,t=(b+B)/(2*B/16),i=clamp(Math.round(t),0,16);if(Math.abs(b+B-i*2*B/16)<4.4+m)return true;}/* 高架の送り管の脚（js/lume-heat.js と同じ並び） */
  for(const k of LHB){const da=a-k[1],db=b-k[2];if(k[0]==='shaft'?Math.hypot(da,db)<k[3]/2+m:Math.abs(da)<k[3]/2+m&&Math.abs(db)<k[4]/2+m)return true;}return false;}
// 岩を置かない所：外を回る道のわきと、排熱部の中
function lhKeep(x,z,r){if(!LUM.c)return false;const X=x-LUM.c.x,Z=z-LUM.c.z,d=Math.hypot(X,Z);if(d>1250||d<700)return false;if(lhHit(x,z,r+10))return true;for(const q of lhRoads())for(let i=0;i+1<q.p.length;i++){const a=q.p[i],b=q.p[i+1],ux=b[0]-a[0],uz=b[1]-a[1],t=clamp(((X-a[0])*ux+(Z-a[1])*uz)/(ux*ux+uz*uz||1),0,1);if(Math.hypot(X-a[0]-ux*t,Z-a[1]-uz*t)<r+16)return true;}return false;}
// なめらかな線：[横,高さ,縦,…] の点を通る曲線を、n 分けで返す
function lhCurve(P,n){const o=[],K=P.length;for(let k=0;k+1<K;k++){const a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(K-1,k+2)],N=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])/n));for(let s=0;s<N;s++){const t=s/N;o.push([0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t)));}}o.push(P[K-1].slice());return o;}
/* 街の中の太い管（イラストの並び）。p＝[u, v, 床からの高さ]…、r＝太さ、dv＝1なら終わりは床へ潜る（2＝両はし）、fl＝終わりに大きな輪のふた
   左：丸屋根の前から出て大きく丸まるCの字の管と、その先で横にのびる幹。幹から手前へ細い管が4本下りる。右：丸屋根の右前から出て、壁ぞいの輪の管へ流れこむ管と、足元へ折れる管。手前中央：床から立ち上がる1本 */
const LCP=[
  {n:'C',r:24,p:[[138,-92,33],[92,-132,34],[50,-178,34],[6,-222,36],[-46,-232,36],[-84,-196,35],[-87,-146,34],[-74,-108,33],[-69,-60,33],[-69,0,33],[-62,42,33],[-34,68,33],[6,74,34],[64,60,35],[108,46,35]]},
  {n:'b1',cs:30,r:9,p:[[-84,-186,30],[-120,-206,26],[-190,-232,17],[-262,-262,15]],dv:1},{n:'b2',cs:30,r:10,p:[[-82,-140,29],[-124,-146,25],[-200,-160,17],[-296,-176,16]],dv:1},
  {n:'b3',cs:32,r:11,p:[[-70,-92,31],[-108,-94,26],[-170,-98,18],[-236,-102,17]],dv:1},{n:'b4',cs:34,r:13,p:[[-70,-32,31],[-108,-31,28],[-160,-30,20],[-214,-29,19]],dv:1},
  {n:'e1',cs:34,r:14,p:[[20,-226,34],[8,-266,32],[-26,-300,28],[-74,-306,22],[-120,-296,19]],dv:1},
  {n:'R',r:20,p:[[138,90,29],[86,126,30],[44,158,33],[8,190,34],[-14,232,34],[-10,282,33],[14,328,32],[24,372,31]],fl:1},
  {n:'r2',cs:30,r:16,p:[[18,182,32],[-24,190,31],[-62,206,27],[-92,226,24]],dv:1},{n:'r3',cs:28,r:12,p:[[-10,262,32],[-50,280,29],[-100,292,20],[-150,290,17]],dv:1},
  {n:'m',r:15,p:[[-392,42,17],[-330,44,20],[-262,46,22],[-198,46,22]],dv:3,fl:2},
  {n:'d1',r:13,p:[[164,-124,28],[128,-172,28],[104,-226,27],[70,-272,24],[52,-318,20]],dv:1},{n:'d2',r:13,p:[[164,126,28],[130,172,28],[108,226,27],[96,276,24],[94,316,20]],dv:1}];
// 外を回る道：街道の上の、中心から R の所どうしを、同じ半径の弧で結ぶ。街道とはまっすぐ交わる。区画へはコの字の道
function lhRoads(){if(LUM.HR)return LUM.HR;const c=LUM.c,G=[];for(const rd of MAP.roads){let m=null,d=1e9;for(const s of rd)for(const k of[0,2]){const x=s[k]-c.x,z=s[k+1]-c.z,e=Math.abs(Math.hypot(x,z)-LHR.R);if(e<d&&Math.hypot(x,z)<1500){d=e;m=[x,z];}}if(m&&d<40)G.push(lhL(m[0],m[1]));}
  G.sort((p,q)=>p[1]-q[1]);if(G.length<2)return[];const t0=Math.atan2(G[0][1],G[0][0]),t1=Math.atan2(G[G.length-1][1],G[G.length-1][0]),r0=Math.hypot(...G[0]),r1=Math.hypot(...G[G.length-1]),ring=[];for(let i=0;i<=120;i++){const t=i/120,e=t0+(t1-t0)*t,r=LHR.R+(r0-LHR.R)*Math.max(0,1-t*8)+(r1-LHR.R)*Math.max(0,1-(1-t)*8);ring.push(lhW(Math.cos(e)*r,Math.sin(e)*r));}
  const B=LHR.B,A=LHR.A,O=Math.sqrt(LHR.R*LHR.R-B*B),U=[],f=22;const ar=(ca,cb,s)=>{const o=[];for(let i=0;i<=6;i++){const w=i/6*Math.PI/2;o.push(s>0?[ca-Math.sin(w)*f,cb+(1-Math.cos(w))*0+Math.cos(w)*f]:[ca-Math.cos(w)*f,cb-Math.sin(w)*f]);}return o;};
  U.push([O,B]);for(let a=O-14;a>A+f+4;a-=14)U.push([a,B]);U.push(...ar(A+f,B-f,1));for(let b=B-f-12;b>-B+f+6;b-=12)U.push([A,b]);U.push(...ar(A+f,-B+f,-1));for(let a=A+f+12;a<O-6;a+=14)U.push([a,-B]);U.push([O,-B]);
  return LUM.HR=[{p:ring,w:8},{p:U.map(q=>lhW(q[0],q[1])),w:6}];}

/* 穴の底の道の網（作者の指示 2026-12-27「道路が配管と重なったり接続されていないのを徹底的に修整」）。
   元の線（大通り8本・広場の輪・丸屋根の輪・ふちの環状道路・坂の下の道・区ごとの格子）を、交差点どうしの間の1区間ずつに分け、
   ・管の下が7mより低い所、管の真下にそって走る所（まっすぐ横切らない所）を通る区間は、丸ごと敷かない
   ・行き止まりになった区間は、次の交差点まで消す。ほかとつながらない道の島も消す
   → どの道も両はしが必ず交差点で終わり、管と重ならない。返す物：[{p:[[x,z]…]（街の中心から）, w, main, rad 大通り}] */
function lhNet(){if(LUM.NET)return LUM.NET;const Z=LMZ,e=LUM.e,D0=Z.DR*1.04+9,RI=Z.RI,dx=Math.cos(e)*Z.DU,dz=Math.sin(e)*Z.DU,SR=[],add=(w,p,o)=>SR.push({w,p,...o});
  const res=(P,st)=>{const o=[P[0]];for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}return o;},cir=(x,z,r,n)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*6.28318531)*r,z+Math.sin(i/n*6.28318531)*r]);
  for(let n=0;n<8;n++){const a=e+n*Math.PI/4;let p=[];for(let r=22;r<Z.RF;r+=2){const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-dx,z-dz)<D0-3){if(p.length>4)add(8,p,{main:1,rad:1});p=[];continue;}if(lumD(x,z)>RI+3)break;p.push([x,z]);}if(p.length>4)add(8,p,{main:1,rad:1});}
  add(8,cir(0,0,24,36),{main:1});add(8,cir(dx,dz,D0,260),{main:1});
  {const N=360,ok=[],P=[];for(let i=0;i<N;i++){const a=e+Math.PI+i/N*6.2832,r=RI*lumK(a),x=Math.cos(a)*r,z=Math.sin(a)*r;P.push([x,z]);ok.push(Math.hypot(x-dx,z-dz)>D0+26);}let i0=0,i1=0;while(ok[(i0-1+N)%N]&&i0>-N)i0--;while(ok[(i1+1)%N]&&i1<N)i1++;const p=[];for(let i=i0;i<=i1;i++)p.push(P[(i+N)%N]);if(i1-i0<N-1)for(const f of[0,1]){const q=f?p[p.length-1]:p[0],l=Math.hypot(q[0]-dx,q[1]-dz),t=[dx+(q[0]-dx)/l*(D0-2),dz+(q[1]-dz)/l*(D0-2)];f?p.push(t):p.unshift(t);}else p.push(p[0]);add(7,p,{main:1});}
  for(const q of lumRamp()){add(8,stCurve(q.B),{main:1,ramp:1});}
  const TN=Math.tan(Math.PI/8);for(let sc=0;sc<8;sc++){const ax=e+(sc+.5)*Math.PI/4,ca=Math.cos(ax),sa=Math.sin(ax);for(const h of[0,1])for(let i=h?-7:2;i<=(h?6:11);i++){const o=h?i*40+20:i*46;let p=[];const end=()=>{if(p.length>3)add(5.6,p,{h});p=[];};for(let s=-520;s<=560;s+=2){const u=h?s:o,v=h?o:s,x=u*ca-v*sa,z=u*sa+v*ca;if(u>44&&Math.abs(v)<u*TN+2.4&&lumD(x,z)<RI+3&&Math.hypot(x-dx,z-dz)>D0-3)p.push([x,z]);else end();}end();}}
  // 管とのかね合い
  const G=new Map(),gk=(a,b)=>a*4099+b;for(const p of LUM.PP||[]){const a=Math.floor(p[0]/40),b=Math.floor(p[1]/40),k=gk(a,b);(G.get(k)||G.set(k,[]).get(k)).push(p);}
  const bad=(x,z,ux,uz,hw)=>{const a=Math.floor(x/40),b=Math.floor(z/40);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of G.get(gk(a+i,b+j))||[]){const d=Math.hypot(p[0]-x,p[1]-z);if(d<p[2]+hw+.8&&(p[3]<7||p[2]>3&&Math.abs(ux*p[4]+uz*p[5])>.74))return true;}return false;};
  // 交差点
  const PT=[],par=[],find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},NG=new Map(),node=(x,z,own)=>{const i=PT.length;PT.push([x,z]);par.push(i);if(!own){const a=Math.floor(x/8),b=Math.floor(z/8);for(let g=-1;g<2;g++)for(let j=-1;j<2;j++)for(const m of NG.get(gk(a+g,b+j))||[])if(Math.hypot(PT[m][0]-x,PT[m][1]-z)<4)par[find(m)]=find(i);const k=gk(a,b);(NG.get(k)||NG.set(k,[]).get(k)).push(i);}return i;};
  const SG=new Map();SR.forEach((S,si)=>{S.p=res(S.p,4);S.D=[0];S.X=[];for(let i=1;i<S.p.length;i++)S.D.push(S.D[i-1]+Math.hypot(S.p[i][0]-S.p[i-1][0],S.p[i][1]-S.p[i-1][1]));for(let i=0;i+1<S.p.length;i++){const a=S.p[i],b=S.p[i+1],k=gk(Math.floor((a[0]+b[0])/24),Math.floor((a[1]+b[1])/24));(SG.get(k)||SG.set(k,[]).get(k)).push([si,i]);}});
  SR.forEach((S,si)=>{for(let i=0;i+1<S.p.length;i++){const a=S.p[i],b=S.p[i+1],A=Math.floor((a[0]+b[0])/24),B=Math.floor((a[1]+b[1])/24);for(let g=-1;g<2;g++)for(let j=-1;j<2;j++)for(const[sj,k]of SG.get(gk(A+g,B+j))||[]){if(sj<=si)continue;const T=SR[sj],c=T.p[k],d=T.p[k+1],r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],q=r[0]*s[1]-r[1]*s[0],l=Math.hypot(...r)*Math.hypot(...s);if(Math.abs(q)<1e-6)continue;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/q,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/q;if(t<0||t>=1||u<0||u>=1)continue;const x=a[0]+r[0]*t,z=a[1]+r[1]*t,ds=S.D[i]+t*Math.hypot(...r),dt=T.D[k]+u*Math.hypot(...s);
        if(Math.abs(q)/l<.56&&!(S.main&&T.main)){/* 浅い角度でぶつかる細い道は、そこで切る */const U=S.main?T:S,dd=S.main?dt:ds;U.X.push([dd-.01,node(x,z,1)],[dd+.01,node(x,z,1)]);continue;}
        const n=node(x,z);S.X.push([ds,n]);T.X.push([dt,n]);}}});
  // 区間
  const E=[],at=(S,d)=>{let i=0;while(i+2<S.p.length&&S.D[i+1]<d)i++;const t=clamp((d-S.D[i])/(S.D[i+1]-S.D[i]||1),0,1);return[S.p[i][0]+(S.p[i+1][0]-S.p[i][0])*t,S.p[i][1]+(S.p[i+1][1]-S.p[i][1])*t];};
  const term=new Set();SR.forEach((S,si)=>{const L=S.D[S.D.length-1],p=S.p,cl=Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<.5,n0=node(...p[0],1),n1=cl?n0:node(...p[p.length-1],1);if(S.ramp)term.add(n0);const X=[[0,n0],...S.X.sort((a,b)=>a[0]-b[0]),[L,n1]];for(let i=0;i+1<X.length;i++){const[d0,a]=X[i],[d1,b]=X[i+1];if(d1-d0<.3){if(find(a)!==find(b)&&!(S.X.length&&d1-d0<.05))par[find(a)]=find(b);continue;}let ok=true;for(let d=d0;ok&&d<=d1;d+=2){const m=at(S,d),n=at(S,Math.min(L,d+2)),k=at(S,Math.max(0,d-2)),l=Math.hypot(n[0]-k[0],n[1]-k[1])||1;if(bad(m[0],m[1],(n[0]-k[0])/l,(n[1]-k[1])/l,S.w/2+1.5))ok=false;}E.push({si,d0,d1,a,b,ok:ok||!!S.ramp,cut:!ok});}});
  for(const q of E){q.a=find(q.a);q.b=find(q.b);}const tm=new Set([...term].map(find));LUM.netCut=E.filter(q=>q.cut).map(q=>[at(SR[q.si],q.d0),at(SR[q.si],q.d1),SR[q.si].ramp?1:0]);
  for(;;){const dg=new Map();for(const q of E)if(q.ok)for(const n of[q.a,q.b])dg.set(n,(dg.get(n)||0)+1);let n=0;for(const q of E)if(q.ok&&[q.a,q.b].some(v=>dg.get(v)===1&&!tm.has(v))){q.ok=false;n++;}if(!n)break;}
  {const C=new Map(),f=n=>{while(C.has(n)&&C.get(n)!==n)n=C.get(n);return n;};for(const q of E)if(q.ok){for(const n of[q.a,q.b])if(!C.has(n))C.set(n,n);C.set(f(q.a),f(q.b));}const W=new Map();for(const q of E)if(q.ok)W.set(f(q.a),(W.get(f(q.a))||0)+q.d1-q.d0);LUM.netIsl=[...W.values()].map(Math.round);const m=[...W].sort((a,b)=>b[1]-a[1])[0];for(const q of E)if(q.ok&&f(q.a)!==m[0])q.ok=false;}
  const O=[];SR.forEach((S,si)=>{const L=E.filter(q=>q.si===si);let c=null;const end=()=>{if(c){const p=[at(S,c[0])];S.D.forEach((d,i)=>{if(d>c[0]+.5&&d<c[1]-.5)p.push(S.p[i]);});p.push(at(S,c[1]));O.push({p,w:S.w,main:S.main?1:0,rad:S.rad,ramp:S.ramp});}c=null;};for(const q of L){if(!q.ok){end();continue;}if(c&&Math.abs(c[1]-q.d0)<.4)c[1]=q.d1;else{end();c=[q.d0,q.d1];}}end();});return LUM.NET=O;}
// 道の網の、いちばん近い道の真ん中までの距離（ex は数えない）
function lhNetD(x,z,ex){let b=1e9;for(const q of lhNet())if(q!==ex)for(let i=0;i+1<q.p.length;i++){const a=q.p[i],e=q.p[i+1],ux=e[0]-a[0],uz=e[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1),0,1);b=Math.min(b,Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t));}return b;}
// いちばん近い道の点 [距離,x,z]。mn：1＝太い道だけ、0＝細い道だけ
function lhNear(x,z,mn){let b=1e9,X=x,Z=z;for(const q of lhNet()){if(q.main!==mn)continue;const B=q.B||(q.B=[Math.min(...q.p.map(p=>p[0])),Math.max(...q.p.map(p=>p[0])),Math.min(...q.p.map(p=>p[1])),Math.max(...q.p.map(p=>p[1]))]);if(x<B[0]-40||x>B[1]+40||z<B[2]-40||z>B[3]+40)continue;for(let i=0;i+1<q.p.length;i++){const a=q.p[i],e=q.p[i+1],ux=e[0]-a[0],uz=e[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1),0,1),px=a[0]+ux*t,pz=a[1]+uz*t,d=Math.hypot(x-px,z-pz);if(d<b){b=d;X=px;Z=pz;}}}return[b,X,Z];}
