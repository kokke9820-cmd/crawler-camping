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
// この下の「道の網」は、ルーメのほか、塩湖のケル（js/kel-plan.js）も使う。LHS＝いま組んでいる網の入れ物（空ならルーメ）。src(add)＝元の線を足す関数
let LHS=null;const lhS=()=>LHS||LUM,lhUse=(o,f)=>{const q=LHS;LHS=o;try{return f();}finally{LHS=q;}};
function lhNet(){if(lhS().NET)return lhS().NET;const X=lhS().NX=new Set();/* 角がきれいに組めない交差点は、いちばん狭い角の細い道を1本外して組み直す */for(let i=0;i<40;i++){lhNet0();lhS().NM=null;lhS().NMx=0;const b=lhMesh().bad;lhS().NXn=[i,X.size,b.length];if(!b.length)break;for(const k of b)X.add(k);}return lhS().NET;}
function lhNet0(){const Z=LMZ,e=LUM.e,D0=Z.DR*1.04+9,RI=Z.RI,dx=Math.cos(e)*Z.DU,dz=Math.sin(e)*Z.DU,SR=[],add=(w,p,o)=>SR.push({w,p,...o});
  const res=(P,st)=>{const o=[P[0]];for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}return o;},cir=(x,z,r,n)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*6.28318531)*r,z+Math.sin(i/n*6.28318531)*r]);
  if(lhS().src)lhS().src(add);else{
  for(let n=0;n<8;n++){const a=e+n*Math.PI/4;let p=[];for(let r=18;r<Z.RF;r+=2){const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-dx,z-dz)<D0-3){if(p.length>4)add(8,p,{main:1,rad:1});p=[];continue;}if(lumD(x,z)>RI+3)break;p.push([x,z]);}if(p.length>4)add(8,p,{main:1,rad:1});}
  add(8,cir(0,0,20,36),{main:1});add(8,cir(dx,dz,D0,260),{main:1});
  {const N=360,ok=[],P=[];for(let i=0;i<N;i++){const a=e+Math.PI+i/N*6.2832,r=RI*lumK(a),x=Math.cos(a)*r,z=Math.sin(a)*r;P.push([x,z]);ok.push(Math.hypot(x-dx,z-dz)>D0+26);}let i0=0,i1=0;while(ok[(i0-1+N)%N]&&i0>-N)i0--;while(ok[(i1+1)%N]&&i1<N)i1++;const p=[];for(let i=i0;i<=i1;i++)p.push(P[(i+N)%N]);if(i1-i0<N-1)for(const f of[0,1]){const q=f?p[p.length-1]:p[0],l=Math.hypot(q[0]-dx,q[1]-dz),t=[dx+(q[0]-dx)/l*(D0-2),dz+(q[1]-dz)/l*(D0-2)];f?p.push(t):p.unshift(t);}else p.push(p[0]);add(7,p,{main:1});}
  for(const q of lumRamp()){add(8,stCurve(q.B),{main:1,ramp:1});}
  const TN=Math.tan(Math.PI/8);for(let sc=0;sc<8;sc++){const ax=e+(sc+.5)*Math.PI/4,ca=Math.cos(ax),sa=Math.sin(ax);for(const h of[0,1])for(let i=h?-7:2;i<=(h?6:11);i++){const o=h?i*40+20:i*46;let p=[];const end=()=>{if(p.length>3)add(5.6,p,{h});p=[];};for(let s=-520;s<=560;s+=2){const u=h?s:o,v=h?o:s,x=u*ca-v*sa,z=u*sa+v*ca;if(u>44&&Math.abs(v)<u*TN+2.4&&lumD(x,z)<RI+3&&Math.hypot(x-dx,z-dz)>D0-3)p.push([x,z]);else end();}end();}}
  }
  // 管とのかね合い
  const G=new Map(),gk=(a,b)=>a*4099+b;for(const p of lhS().PP||[]){const a=Math.floor(p[0]/40),b=Math.floor(p[1]/40),k=gk(a,b);(G.get(k)||G.set(k,[]).get(k)).push(p);}
  const bad=(x,z,ux,uz,hw)=>{const a=Math.floor(x/40),b=Math.floor(z/40);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of G.get(gk(a+i,b+j))||[]){const d=Math.hypot(p[0]-x,p[1]-z);if(d<p[2]+hw+.8&&(p[3]<7||p[2]>3&&Math.abs(ux*p[4]+uz*p[5])>.74))return true;}return false;};
  // 交差点
  const PT=[],par=[],find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},NG=new Map(),node=(x,z,own)=>{const i=PT.length;PT.push([x,z]);par.push(i);if(!own){const a=Math.floor(x/8),b=Math.floor(z/8);for(let g=-1;g<2;g++)for(let j=-1;j<2;j++)for(const m of NG.get(gk(a+g,b+j))||[])if(Math.hypot(PT[m][0]-x,PT[m][1]-z)<4)par[find(m)]=find(i);const k=gk(a,b);(NG.get(k)||NG.set(k,[]).get(k)).push(i);}return i;};
  const SG=new Map();SR.forEach((S,si)=>{S.p=res(S.p,4);S.D=[0];S.X=[];for(let i=1;i<S.p.length;i++)S.D.push(S.D[i-1]+Math.hypot(S.p[i][0]-S.p[i-1][0],S.p[i][1]-S.p[i-1][1]));for(let i=0;i+1<S.p.length;i++){const a=S.p[i],b=S.p[i+1],k=gk(Math.floor((a[0]+b[0])/24),Math.floor((a[1]+b[1])/24));(SG.get(k)||SG.set(k,[]).get(k)).push([si,i]);}});
  SR.forEach((S,si)=>{for(let i=0;i+1<S.p.length;i++){const a=S.p[i],b=S.p[i+1],A=Math.floor((a[0]+b[0])/24),B=Math.floor((a[1]+b[1])/24);for(let g=-1;g<2;g++)for(let j=-1;j<2;j++)for(const[sj,k]of SG.get(gk(A+g,B+j))||[]){if(sj<=si)continue;const T=SR[sj],c=T.p[k],d=T.p[k+1],r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],q=r[0]*s[1]-r[1]*s[0],l=Math.hypot(...r)*Math.hypot(...s);if(Math.abs(q)<1e-6)continue;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/q,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/q;if(t<0||t>=1||u<0||u>=1)continue;const x=a[0]+r[0]*t,z=a[1]+r[1]*t,ds=S.D[i]+t*Math.hypot(...r),dt=T.D[k]+u*Math.hypot(...s);
        if(Math.abs(q)/l<.56&&!(S.main&&T.main)){/* 浅い角度でぶつかる細い道は、そこで切る */const U=S.main?T:S,dd=S.main?dt:ds;U.X.push([dd-.01,node(x,z,1)],[dd+.01,node(x,z,1)]);continue;}
        const n=node(x,z);S.X.push([ds,n]);T.X.push([dt,n]);}}});
  // 区間
  const E=[],at=(S,d)=>{let i=0;while(i+2<S.p.length&&S.D[i+1]<d)i++;const t=clamp((d-S.D[i])/(S.D[i+1]-S.D[i]||1),0,1);return[S.p[i][0]+(S.p[i+1][0]-S.p[i][0])*t,S.p[i][1]+(S.p[i+1][1]-S.p[i][1])*t];};
  const term=new Set();SR.forEach((S,si)=>{const L=S.D[S.D.length-1],p=S.p,cl=Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<.5,n0=node(...p[0],1),n1=cl?n0:node(...p[p.length-1],1);if(S.ramp)term.add(n0);if(S.ramp===2)term.add(n1);const X=[[0,n0],...S.X.sort((a,b)=>a[0]-b[0]),[L,n1]];for(let i=0;i+1<X.length;i++){const[d0,a]=X[i],[d1,b]=X[i+1];if(d1-d0<.3){if(find(a)!==find(b)&&!(S.X.length&&d1-d0<.05))par[find(a)]=find(b);continue;}let ok=true;for(let d=d0;ok&&d<=d1;d+=2){const m=at(S,d),n=at(S,Math.min(L,d+2)),k=at(S,Math.max(0,d-2)),l=Math.hypot(n[0]-k[0],n[1]-k[1])||1;if(bad(m[0],m[1],(n[0]-k[0])/l,(n[1]-k[1])/l,S.w/2+1.5))ok=false;}if(ok&&!S.main){/* 太い道のすぐわきに並んで走る細い道は敷かない（歩道が重なって、角が作れない） */const e0=at(S,d0),e1=at(S,d1);for(let d=d0;ok&&d<=d1;d+=4){const m=at(S,d);if(Math.hypot(m[0]-e0[0],m[1]-e0[1])<22||Math.hypot(m[0]-e1[0],m[1]-e1[1])<22)continue;for(const M of SR)if(ok&&M.main)for(let i=0;i<M.p.length;i++)if(Math.hypot(M.p[i][0]-m[0],M.p[i][1]-m[1])<13){ok=false;break;}}}
    E.push({si,d0,d1,a,b,ok:ok||!!S.ramp,cut:!ok});}});
  E.forEach((q,i)=>{q.i=i;if(lhS().NX.has(i))q.ok=false;});
  for(const q of E){q.a=find(q.a);q.b=find(q.b);}const tm=new Set([...term].map(find));lhS().netCut=E.filter(q=>q.cut).map(q=>[at(SR[q.si],q.d0),at(SR[q.si],q.d1),SR[q.si].ramp?1:0]);
  for(;;){const dg=new Map();for(const q of E)if(q.ok)for(const n of[q.a,q.b])dg.set(n,(dg.get(n)||0)+1);let n=0;for(const q of E)if(q.ok&&[q.a,q.b].some(v=>dg.get(v)===1&&!tm.has(v))){q.ok=false;n++;}if(!n)break;}
  {const C=new Map(),f=n=>{while(C.has(n)&&C.get(n)!==n)n=C.get(n);return n;};for(const q of E)if(q.ok){for(const n of[q.a,q.b])if(!C.has(n))C.set(n,n);C.set(f(q.a),f(q.b));}const W=new Map();for(const q of E)if(q.ok)W.set(f(q.a),(W.get(f(q.a))||0)+q.d1-q.d0);lhS().netIsl=[...W.values()].map(Math.round);const m=[...W].sort((a,b)=>b[1]-a[1])[0];for(const q of E)if(q.ok&&f(q.a)!==m[0])q.ok=false;}
  lhS().NE=E.filter(q=>q.ok).map(q=>{const S=SR[q.si],p=[at(S,q.d0)];S.D.forEach((d,i)=>{if(d>q.d0+.5&&d<q.d1-.5)p.push(S.p[i]);});p.push(at(S,q.d1));return{a:q.a,b:q.b,p,w:S.w,main:S.main?1:0,rad:S.rad?1:0,ramp:S.ramp?1:0,src:[q.i]};}); // 区間の表（lhMesh が交差点を組む）
  const O=[];SR.forEach((S,si)=>{const L=E.filter(q=>q.si===si);let c=null;const end=()=>{if(c){const p=[at(S,c[0])];S.D.forEach((d,i)=>{if(d>c[0]+.5&&d<c[1]-.5)p.push(S.p[i]);});p.push(at(S,c[1]));O.push({p,w:S.w,main:S.main?1:0,rad:S.rad,ramp:S.ramp});}c=null;};for(const q of L){if(!q.ok){end();continue;}if(c&&Math.abs(c[1]-q.d0)<.4)c[1]=q.d1;else{end();c=[q.d0,q.d1];}}end();});return lhS().NET=O;}
// 道の網の、いちばん近い道の真ん中までの距離（ex は数えない）
function lhNetD(x,z,ex){let b=1e9;for(const q of lhNet())if(q!==ex)for(let i=0;i+1<q.p.length;i++){const a=q.p[i],e=q.p[i+1],ux=e[0]-a[0],uz=e[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1),0,1);b=Math.min(b,Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t));}return b;}
// いちばん近い道の点 [距離,x,z]。mn：1＝太い道だけ、0＝細い道だけ
function lhNear(x,z,mn){let b=1e9,X=x,Z=z;for(const q of lhNet()){if(q.main!==mn)continue;const B=q.B||(q.B=[Math.min(...q.p.map(p=>p[0])),Math.max(...q.p.map(p=>p[0])),Math.min(...q.p.map(p=>p[1])),Math.max(...q.p.map(p=>p[1]))]);if(x<B[0]-40||x>B[1]+40||z<B[2]-40||z>B[3]+40)continue;for(let i=0;i+1<q.p.length;i++){const a=q.p[i],e=q.p[i+1],ux=e[0]-a[0],uz=e[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1),0,1),px=a[0]+ux*t,pz=a[1]+uz*t,d=Math.hypot(x-px,z-pz);if(d<b){b=d;X=px;Z=pz;}}}return[b,X,Z];}
/* 道の面の平面図（作者の指示 2026-12-27「道路のコーナーの精度が低いので、確実に角が接続するように」）。
   交差点を1つの形として組む：集まる道を向きの順に並べ、となりどうしの縁石の線と歩道の外の線を丸い角で結ぶ。道の帯は、その角が始まる所（T）で止め、同じ点から始める。だから角と帯のあいだに、すき間も重なりも出ない。
   近すぎる交差点は1つにまとめる。返す物：{J:[{c 中心, L:[{I:[縁石の点], O:[歩道の外の点]}…]（ひと回り）}], S:[{p,n 横の向き,w,sw 歩道の幅,main,e0,e1 はしが交差点か}]} */
function lhMesh(){if(lhS().NM)return lhS().NM;let E=lhS().NE.map(q=>({...q}));const G=new Map(),f=n=>{while(G.has(n))n=G.get(n);return n;},SW=q=>q.main?1.45:1.35;
  for(const q of E){q.D=[0];for(let i=1;i<q.p.length;i++)q.D.push(q.D[i-1]+Math.hypot(q.p[i][0]-q.p[i-1][0],q.p[i][1]-q.p[i-1][1]));q.L=q.D[q.D.length-1];}
  const at=(q,d)=>{let i=0;while(i+2<q.p.length&&q.D[i+1]<d)i++;const t=(d-q.D[i])/(q.D[i+1]-q.D[i]||1);return[q.p[i][0]+(q.p[i+1][0]-q.p[i][0])*t,q.p[i][1]+(q.p[i+1][1]-q.p[i][1])*t];},tan=(q,d)=>{const a=at(q,Math.max(0,d-1.5)),b=at(q,Math.min(q.L,d+1.5)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];};
  // 2本だけが集まって、ほぼまっすぐ続く所は、1本の道にする
  const join=()=>{for(let go=true;go;){go=false;const N=new Map();for(const q of E)for(const k of[0,1]){const n=f(k?q.b:q.a);(N.get(n)||N.set(n,[]).get(n)).push([q,k]);}for(const[n,L]of N){if(L.length!==2||L[0][0]===L[1][0]||L[0][0].w!==L[1][0].w)continue;const[[q,k],[r,j]]=L,u=tan(q,k?q.L:0),v=tan(r,j?r.L:0),c=(u[0]*v[0]+u[1]*v[1])*(k===j?-1:1);if(c<.93)continue;const A=k?q.p:[...q.p].reverse(),B=j?[...r.p].reverse():r.p;if(Math.hypot(A[A.length-1][0]-B[0][0],A[A.length-1][1]-B[0][1])>1)continue;const o={a:k?q.a:q.b,b:j?r.a:r.b,p:[...A,...B.slice(1)],w:q.w,main:q.main,rad:q.rad,ramp:q.ramp||r.ramp,src:[...q.src,...r.src]};o.D=[0];for(let i=1;i<o.p.length;i++)o.D.push(o.D[i-1]+Math.hypot(o.p[i][0]-o.p[i-1][0],o.p[i][1]-o.p[i-1][1]));o.L=o.D[o.D.length-1];E=E.filter(e=>e!==q&&e!==r);E.push(o);go=true;break;}}};
  let J;for(let round=0;round<400;round++){join();const N=new Map();for(const q of E)for(const k of[0,1]){const n=f(k?q.b:q.a);(N.get(n)||N.set(n,[]).get(n)).push({q,k,T:q.w/2+3});}
    J=[];for(const[n,A]of N){if(A.length===1){A[0].T=0;continue;}
      const pos=o=>{const d=o.k?o.q.L-o.T:o.T,t=tan(o.q,clamp(d,0,o.q.L)),s=o.k?-1:1;o.P=at(o.q,clamp(d,0,o.q.L));o.u=[t[0]*s,t[1]*s];};for(const o of A)pos(o);let c=[0,0];for(const o of A){const e=o.k?o.q.p[o.q.p.length-1]:o.q.p[0];c[0]+=e[0]/A.length;c[1]+=e[1]/A.length;}
      for(let it=0;it<12;it++){A.sort((a,b)=>Math.atan2(a.P[1]-c[1],a.P[0]-c[0])-Math.atan2(b.P[1]-c[1],b.P[0]-c[0]));let ch=0;const ad=A.map(()=>0);A.forEach((a,i)=>{const j=(i+1)%A.length,b=A[j],oa=a.q.w/2+SW(a.q),ob=b.q.w/2+SW(b.q),cr=a.u[0]*b.u[1]-a.u[1]*b.u[0];if(cr<.08)return;const pa=[a.P[0]-a.u[1]*oa,a.P[1]+a.u[0]*oa],pb=[b.P[0]+b.u[1]*ob,b.P[1]-b.u[0]*ob],dx=pb[0]-pa[0],dz=pb[1]-pa[1],s=(dx*b.u[1]-dz*b.u[0])/cr,t=(dx*a.u[1]-dz*a.u[0])/cr;if(s>-1.2)ad[i]=Math.max(ad[i],s+1.3);if(t>-1.2)ad[j]=Math.max(ad[j],t+1.3);});A.forEach((a,i)=>{if(ad[i]>.05){a.T+=Math.min(ad[i],15);ch=1;pos(a);}});if(!ch)break;}
      J.push({n,c,A});}
    // 短すぎる区間は、両はしの交差点を1つにまとめる（いちばん短い物から）
    let w=null,ws=0;for(const q of E){let T=0;for(const A of N.values())for(const o of A)if(o.q===q)T+=o.T;const s=T+1.5-q.L;if(s>ws){ws=s;w=q;}}
    if(!w)break;const a=f(w.a),b=f(w.b);E=E.filter(q=>q!==w);if(a!==b)G.set(a,b);lhS().NMr=round;}
  const S=[],ends=new Map();for(const j of J)for(const o of j.A)(ends.get(o.q)||ends.set(o.q,[0,0,0,0]).get(o.q)).splice(o.k?2:0,2,1,o.T);
  for(const q of E){const e=ends.get(q)||[0,0,0,0],d0=e[1],d1=q.L-e[3],n=Math.max(1,Math.round((d1-d0)/5)),p=[],nn=[];for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n,t=tan(q,d);p.push(at(q,d));nn.push([-t[1],t[0]]);}S.push({p,n:nn,w:q.w,sw:SW(q),main:q.main,e0:e[0],e1:e[2]});}
  const K=6,arc=(p,u,q,v,r)=>{/* p から −u へ進み、q へ v 向きに入る、角の丸い線 */const cr=u[0]*v[1]-u[1]*v[0],l=Math.hypot(q[0]-p[0],q[1]-p[1]);let C=null;if(Math.abs(cr)>.08){const dx=q[0]-p[0],dz=q[1]-p[1],s=(dx*v[1]-dz*v[0])/cr,t=(dx*u[1]-dz*u[0])/cr;if(s<=.01&&t<=.01&&-s<l*2+9&&-t<l*2+9)C=[p[0]+u[0]*s,p[1]+u[1]*s,-s,-t];}const O=[p];if(!C){for(let k=0;k<=K;k++)O.push([p[0]+(q[0]-p[0])*(k+.5)/(K+1),p[1]+(q[1]-p[1])*(k+.5)/(K+1)]);O.push(q);return O;}
    const a=Math.min(r,C[2]*.98,C[3]*.98),A=[C[0]-u[0]*-a,C[1]-u[1]*-a],B=[C[0]+v[0]*a,C[1]+v[1]*a];for(let k=0;k<=K;k++){const t=k/K,m=1-t;O.push([m*m*A[0]+2*m*t*C[0]+t*t*B[0],m*m*A[1]+2*m*t*C[1]+t*t*B[1]]);}O.push(q);return O;};
  for(const j of J){j.L=j.A.map((a,i)=>{const b=j.A[(i+1)%j.A.length],sd=(o,w,s)=>[o.P[0]-o.u[1]*w*s,o.P[1]+o.u[0]*w*s],cr=a.u[0]*b.u[1]-a.u[1]*b.u[0];const ha=a.q.w/2,hb=b.q.w/2;return{I:arc(sd(a,ha,1),a.u,sd(b,hb,-1),b.u,cr>0?3.4:1.6),O:arc(sd(a,ha+SW(a.q),1),a.u,sd(b,hb+SW(b.q),-1),b.u,cr>0?2:3)};});}
  // 組めたか：縁石のひと回りがねじれず、歩道の外の線が車道に入らないこと
  const bad=[];{const dg=new Map();for(const q of E)for(const n of[f(q.a),f(q.b)])dg.set(n,(dg.get(n)||0)+1);for(const q of E)if(!q.ramp&&(dg.get(f(q.a))===1||dg.get(f(q.b))===1))bad.push(...q.src);}/* 行き止まりになった物も外す */
  const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),cx=(a,b,c,d)=>X(a,b,c)*X(a,b,d)<-1e-6&&X(c,d,a)*X(c,d,b)<-1e-6,inn=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
  for(const j of J){const P=j.L.flatMap(l=>l.I),n=P.length;let b=0;for(let i=0;i<n&&!b;i++)for(let k=i+2;k<n;k++)if((k+1)%n!==i&&cx(P[i],P[(i+1)%n],P[k],P[(k+1)%n])){b=1;break;}if(!b)for(const l of j.L)for(const p of l.O)if(inn(p,P))b=1;if(!b&&lhTri(P.filter((p,i)=>Math.hypot(p[0]-P[(i+1)%n][0],p[1]-P[(i+1)%n][1])>.02)).bad)b=1;if(!b)continue;const m=j.A.length;let w=null,wa=1e9;for(const mn of[0,1]){if(w)break;j.A.forEach((a,i)=>{if(a.q.main&&!(mn&&a.q.rad))return;for(const o of[j.A[(i+1)%m],j.A[(i+m-1)%m]]){const g=Math.acos(clamp(a.u[0]*o.u[0]+a.u[1]*o.u[1],-1,1))+a.q.L*1e-4;if(g<wa){wa=g;w=a;}}});}if(w)for(const k of w.q.src)bad.push(k);else lhS().NMx=(lhS().NMx||0)+1;}
  return lhS().NM={J,S,bad};}
// 多角形を三角に分ける（耳を切る）
function lhTri(P){const n=P.length,I=[...P.keys()],T=[];let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}const s=A>0?1:-1,X=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*s;let g=0;while(I.length>3&&g++<2000){let ok=0,bi=-1,bv=-1;for(let i=0;i<I.length;i++){const a=P[I[(i+I.length-1)%I.length]],b=P[I[i]],c=P[I[(i+1)%I.length]],v=X(a,b,c);if(v<=1e-9){if(v>-1e-9){bi=i;bv=9;break;}continue;}let h=0;for(const k of I){const p=P[k];if(p===a||p===b||p===c)continue;if(X(a,b,p)>=-1e-9&&X(b,c,p)>=-1e-9&&X(c,a,p)>=-1e-9){h=1;break;}}if(h)continue;const q=v/(Math.hypot(a[0]-b[0],a[1]-b[1])*Math.hypot(b[0]-c[0],b[1]-c[1])*Math.hypot(c[0]-a[0],c[1]-a[1])+1e-9);if(q>bv||bi<0){bv=q;bi=i;}}if(bi<0)return{T,bad:I.length};const i=bi;if(bv!==9)T.push([I[(i+I.length-1)%I.length],I[i],I[(i+1)%I.length]]);I.splice(i,1);}if(I.length===3)T.push(I);return{T,bad:0};}
// 道の面を作る（js/streets.js の stRun から）。TH＝地面の高さ（世界の位置）
function* lhDraw(face,TH,R,cx,cz){lhNet();const M=lhMesh(),NS=lhS(),C=NS.pal||{},XZ=NS.W||(p=>[cx+p[0],cz+p[1]]),ml=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255)),H=new Map(),V=(p,h)=>{const k=p[0].toFixed(2)+','+p[1].toFixed(2);let y=H.get(k);const w=XZ(p);if(y===undefined)H.set(k,y=TH(w[0],w[1]));return[w[0],y+h,w[1]];},dn=p=>{const v=V(p,0);v[1]-=60;return v;},rd=()=>ml(lerp3(hx(C.a||'#5b5a5c'),hx(C.b||'#6e685f'),.25+.4*R()),R()<.07?1.14:1),wk=i=>ml(C.walk||'#b4aa98',.88+.13*(i%2)+.05*R()),curbC=C.curb||'#d2cabb',skC=C.skirt||'#857e72',rsC=C.rise||'#8f897e',LW=.14,LH=.29;
  for(const S of M.S){const N=S.p.length,hw=S.w/2,o=(i,w,h)=>V([S.p[i][0]+S.n[i][0]*w,S.p[i][1]+S.n[i][1]*w],h);for(let i=0;i+1<N;i++){yield;const d=dn(S.p[i]),q=(w0,h0,w1,h1,c,r)=>face([o(i,w0,h0),o(i,w1,h1),o(i+1,w1,h1),o(i+1,w0,h0)],c,r||d);
      const cr=k=>k===0&&S.e0||k===N-1&&S.e1?LW:.2,c0=cr(i),c1=cr(i+1);for(const s of[-1,1])face([o(i,hw*s,LW),o(i,0,c0),o(i+1,0,c1),o(i+1,hw*s,LW)],rd(),d);
      if(!C.plain&&(i%2===0||N<4))face([o(i,-.13,c0+.02),o(i,.13,c0+.02),o(i+1,.13,c1+.02),o(i+1,-.13,c1+.02)],S.main?'#cfc6a8':'#b9b29a',d);
      for(const s of[-1,1]){q(hw*s,LW,hw*s,LH,rsC,o(i,hw*s*1.6,0));q(hw*s,LH,(hw+.25)*s,LH,S.main&&i%4===0&&!C.plain?'#c9a23e':curbC);q((hw+.25)*s,LH,(hw+S.sw)*s,LH,wk(i));q((hw+S.sw)*s,LH,(hw+S.sw+.05)*s,-1.4,skC,o(i,0,-.5));}}}
  NS.NMb=0;for(const j of M.J){yield;const P=[],at=[];for(const L of j.L)for(const p of L.I){const l=P[P.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>.02)P.push(p);}while(P.length>3&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<.02)P.pop();const t=lhTri(P),c=ml(lerp3(hx(C.a||'#5b5a5c'),hx(C.b||'#6e685f'),.4),1);if(t.bad)NS.NMb++;for(const[a,b,e]of t.T)face([V(P[a],LW),V(P[b],LW),V(P[e],LW)],c,dn(P[a]));
    for(const L of j.L){const n=L.I.length,mid=(k)=>{const a=L.I[k],b=L.O[k],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=.25/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};for(let k=0;k+1<n;k++){const a=L.I[k],b=L.I[k+1],A=L.O[k],B=L.O[k+1],ma=mid(k),mb=mid(k+1),out=[(A[0]+B[0])/2,(A[1]+B[1])/2],inn=[(a[0]+b[0])/2,(a[1]+b[1])/2],rv=(p,h)=>V(p,h);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.02){face([rv(a,LW),rv(b,LW),rv(b,LH),rv(a,LH)],rsC,rv(out,0));}face([rv(a,LH),rv(b,LH),rv(mb,LH),rv(ma,LH)],curbC,dn(inn));face([rv(ma,LH),rv(mb,LH),rv(B,LH),rv(A,LH)],wk(k),dn(inn));if(Math.hypot(A[0]-B[0],A[1]-B[1])>.02)face([rv(A,LH),rv(B,LH),rv(B,-1.4),rv(A,-1.4)],skC,rv(inn,0));}}}}
// その点が、組み上がった車道（交差点も）の上か
function lhOn(x,z){lhNet();const M=lhMesh();if(!M.G){const G=M.G=new Map(),ad=P=>{const X=P.map(p=>p[0]),Z=P.map(p=>p[1]);for(let i=Math.floor(Math.min(...X)/20);i<=Math.floor(Math.max(...X)/20);i++)for(let j=Math.floor(Math.min(...Z)/20);j<=Math.floor(Math.max(...Z)/20);j++){const k=i*4099+j;(G.get(k)||G.set(k,[]).get(k)).push(P);}};for(const j of M.J)ad(j.L.flatMap(l=>l.I));for(const s of M.S)for(let i=0;i+1<s.p.length;i++){const f=(k,w)=>[s.p[k][0]+s.n[k][0]*w,s.p[k][1]+s.n[k][1]*w],h=s.w/2;ad([f(i,-h),f(i,h),f(i+1,h),f(i+1,-h)]);}}
  return(M.G.get(Math.floor(x/20)*4099+Math.floor(z/20))||[]).some(P=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;});}
