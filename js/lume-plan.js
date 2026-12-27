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
  {n:'C',r:24,p:[[138,-92,28],[92,-132,30],[50,-178,34],[6,-222,36],[-46,-232,36],[-84,-196,34],[-86,-146,32],[-66,-108,31],[-58,-60,31],[-58,0,31],[-52,34,31],[-28,54,31],[4,58,31],[62,48,32],[108,36,32]]},
  {n:'b1',cs:30,r:9,p:[[-84,-186,30],[-120,-206,26],[-190,-232,17],[-262,-262,15]],dv:1},{n:'b2',cs:30,r:10,p:[[-82,-140,29],[-124,-146,25],[-200,-160,17],[-296,-176,16]],dv:1},
  {n:'b3',cs:32,r:11,p:[[-62,-92,29],[-104,-94,25],[-170,-98,18],[-236,-102,17]],dv:1},{n:'b4',cs:34,r:13,p:[[-60,-24,29],[-104,-22,27],[-160,-20,20],[-214,-18,19]],dv:1},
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
