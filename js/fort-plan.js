/* ================= 壁の町の配置の表（2026-12-27） =================
   作者の指示「外側の集落はなくして」「街の住宅の雰囲気と構造はあまり変えず、重なりや不自然な道を徹底的に探ってブラッシュアップして」
   「壁の内側の尖ったところは丸めて、窓をつけて塔にする」「中央に大きめの水の吸い上げ施設と保管のタンクの遺跡を置いて、その上に見張りの城を作る」。
   街の座標は js/pic-towns.js の頭と同じ [p,q]（真ん中 0,0、門は q のマイナスの側）。
   道は輪が3本・門からの大通り・枝の道・路地。交差点の角は js/lume-plan.js の道の網が1つの形で組む。
   家は道か路地に正面を向けた列に並べ、家・道・塔・真ん中の遺跡と、四角どうしの重なりを調べてから置く（重なりは作らない）。
   形（js/fort-town.js）・当たり・道の面が、同じ表を使う */
const FTZ={N:17,PT:44,H:31,TY:25,RI:40,RO:53,WI:7,WM:6,WO:7,WA:3,WS:5.4,WG:9,RC:33.5,GW:6.5,GH:14,TR:8.6,SP:[52,103,154,206,257,308]};
const ftRE=a=>205*(1+.05*Math.sin(2*a+1)+.035*Math.sin(3*a+.4)),FTG=-Math.PI/2;
const ftP=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],ftRO=a=>ftRE(a)-FTZ.RO,ftRM=a=>95+.38*(ftRO(a)-152)/* 真ん中の輪も、壁の形に少しならう：帯の幅をそろえ、家のない広い空き地を作らないため */;
// 塔：城壁の区切りの溝（角の番号 i＋0.5）
const ftTow=()=>Array.from({length:FTZ.N},(_,i)=>{const a=FTG+(i+.5)*6.28318531/FTZ.N;return[...ftP(a,ftRE(a)-3.4),FTZ.TR,a];});
// 高い段の床の高さ：門の所の地面からの高さを、壁の足元にそってなめらかに変える
const FTH={H:null};
const ftGr=(p,q)=>{const w=picW(FTH.H,p,q),t=TERDRAW;TERDRAW=true;const h=groundH(w[0],w[1]);TERDRAW=t;return h;};
function ftTY(a){const T=FTH.TY||(FTH.TY=(()=>{const n=120,l=Array.from({length:n},(_,i)=>ftGr(...ftP(i/n*6.28318531,ftRE(i/n*6.28318531)))+FTZ.TY);let o=l;for(let k=0;k<6;k++)o=o.map((v,i)=>(o[(i+n-1)%n]+v*2+o[(i+1)%n])/4);return o;})());const x=((a/6.28318531)%1+1)%1*120,i=Math.floor(x)%120,t=x-Math.floor(x);return T[i]+(T[(i+1)%120]-T[i])*t;}
// 高い段がある角か（門のわきは開ける）。m＝門の真ん中からの横の幅
const FTGA=11.5,ftOn=(a,o)=>{const r=ftRE(a)-(o||0);return!(Math.sin(a)<0&&Math.abs(Math.cos(a)*r)<FTGA);};
// 段へ上る石段：[下のはしの角, 上のはしの角]。擁壁にそって、高さ20mを約42mで上る
const FTS=[[27,1],[80,-1],[129,1],[180,-1],[231,1],[282,-1],[333,-1]].map(([d,s])=>{const a=FTG+d*Math.PI/180,e=21/(ftRE(a)-46);return[a-s*e,a+s*e];});
const FTN={pal:{a:'#b9a688',b:'#cbb898',walk:'#c0ae90',curb:'#d6c5a4',rise:'#9c8b6e',skirt:'#96856a',plain:1},W:p=>picW(FTH.H,p[0],p[1])};
const ftSp=()=>FTZ.SP.map((d,i)=>{const a=FTG+d*Math.PI/180;return r=>a+.13*(i%2?-1:1)*Math.sin(Math.PI*clamp((r-FTZ.RI)/(ftRO(a)-FTZ.RI),0,1));});
FTN.src=add=>{const Z=FTZ,ring=(f,n)=>Array.from({length:n+1},(_,i)=>{const a=i/n*6.28318531;return ftP(a,typeof f==='number'?f:f(a));});
  {const p=[];for(let q=-FTH.H.dist+1;q<-Z.RI+3;q+=3)p.push([2.2*Math.sin((q+205)/52)*smooth01((q+205)/40)*smooth01((-q-Z.RI)/40),q]);add(Z.WG,p,{main:1,rad:1,ramp:1});}
  add(Z.WI,ring(Z.RI,72),{main:1});add(Z.WM,ring(ftRM,140),{main:1});add(Z.WO,ring(ftRO,220),{main:1});
  for(const f of ftSp()){const p=[];for(let r=Z.RI-3;r<ftRO(f(200))+3;r+=3)p.push(ftP(f(r),r));p.push(ftP(f(r1(f)),r1(f)));add(Z.WS,p,{});}function r1(f){return ftRO(f(200))+3.4;}
  // 路地：2つの帯の中を1周ずつ
  add(Z.WA,ring(65.8,100),{h:1});
  add(Z.WA,ring(a=>ftRO(a)-20.9,200),{h:1});};
const ftNet=()=>lhUse(FTN,lhNet);
/* 四角どうしの重なり。b＝[p,q,向き,奥行き,幅] */
function ftC(b,m){const c=Math.cos(b[2]),s=Math.sin(b[2]),d=b[3]/2+(m||0),w=b[4]/2+(m||0);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[b[0]+c*d*x-s*w*y,b[1]+s*d*x+c*w*y]);}
function ftHit(a,b,m){const A=ftC(a,m/2),B=ftC(b,m/2);for(const an of[a[2],a[2]+1.5708,b[2],b[2]+1.5708]){const c=Math.cos(an),s=Math.sin(an),f=P=>{let l=1e9,h=-1e9;for(const p of P){const v=p[0]*c+p[1]*s;l=Math.min(l,v);h=Math.max(h,v);}return[l,h];},x=f(A),y=f(B);if(x[1]<y[0]||y[1]<x[0])return false;}return true;}
const ftCir=(b,x,y,r)=>{const c=Math.cos(b[2]),s=Math.sin(b[2]),u=Math.abs((x-b[0])*c+(y-b[1])*s)-b[3]/2,v=Math.abs(-(x-b[0])*s+(y-b[1])*c)-b[4]/2;return Math.hypot(Math.max(0,u),Math.max(0,v))<r;};
function ftPlan(H,R){FTH.H=H;FTH.TY=null;FTN.NET=FTN.NM=FTN.NE=FTN.G=null;const Z=FTZ,net=ftNet(),M=lhUse(FTN,lhMesh),TW=ftTow(),B=H.B,rr=(a,b)=>a+(b-a)*R(),JO=M.J.map(j=>({P:j.L.flatMap(l=>l.O),c:j.c})),inn=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
  const road=(b,m)=>{const C=ftC(b,0),P=C.slice();for(let i=0;i<4;i++)for(const t of[.25,.5,.75]){const e=C[(i+1)%4];P.push([C[i][0]+(e[0]-C[i][0])*t,C[i][1]+(e[1]-C[i][1])*t]);}for(const q of net){const d=q.w/2+1.45+m;for(let i=0;i+1<q.p.length;i++){const a=q.p[i];if(Math.abs(a[0]-b[0])>26||Math.abs(a[1]-b[1])>26)continue;for(const p of P)if(picSeg([a,q.p[i+1]],p[0],p[1])<d)return true;}}for(const j of JO){if(Math.hypot(j.c[0]-b[0],j.c[1]-b[1])>34)continue;for(const p of P)if(inn(p,j.P))return true;for(const p of j.P)if(inn(p,C))return true;}return false;};
  const ST=FTS.map(([a,b])=>[Math.min(a,b),Math.max(a,b)]);
  const ok=(b,up)=>{if(B.some(q=>(q[8]!=null)===!!up&&Math.hypot(q[0]-b[0],q[1]-b[1])<20&&ftHit(q,b,.5)))return false;for(const t of TW)if(ftCir(b,t[0],t[1],t[2]+2.2))return false;if(up)return ftC(b,0).every(p=>{const a=Math.atan2(p[1],p[0]);return ftOn(a,24)&&!(p[1]<0&&Math.abs(p[0])<16.5&&Math.hypot(p[0],p[1])>ftRE(a)-14);});return!road(b,.35)&&!ftCir(b,0,0,Z.RC+1);};
  /* 1列：fr(角)＝正面の線の長さ、s＝1 正面が内側（家は外へのびる）・−1 正面が外側 */
  const row=(fr,s,a0,a1,o)=>{const nrm=a=>{const e=.01,p=ftP(a-e,fr(a-e)),q=ftP(a+e,fr(a+e)),l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,-(q[0]-p[0])/l];};let n=0;for(let a=a0;a<a1;){const w=rr(...(o.w||[6.6,10.2])),d=rr(...(o.d||[7.2,8.2])),r=fr(a),g=s>0?r:r-d,da=(w/2)/g,m=a+da,x=ftP(m,fr(m)),v=nrm(m),b=[x[0]+v[0]*s*d/2,x[1]+v[1]*s*d/2,Math.atan2(-v[1]*s,-v[0]*s),d,w];
      if(!ok(b,o.y)||o.cut&&o.cut(m)){a+=.5/g;continue;}if(R()<(o.gap||.05)){a+=w/g;continue;}/* 小さな庭 */const h=R();B.push([...b,o.hh(h),R(),'fst',...(o.y?[ftTY(m)]:[])]);a+=(w+(++n%6===0?2.4:.55))/g;}};
  const T2=6.28318531,A0=FTG,A1=FTG+T2,hA=h=>h<.2?1:h<.66?2:h<.92?3:4,hB=h=>h<.34?1:h<.8?2:3,fIn=Z.RI+3.5+1.45+.95,fM0=a=>ftRM(a)-3-1.45-.95,fM1=a=>ftRM(a)+3+1.45+.95,al=Z.WA/2+1.35+.95;
  row(()=>fIn,1,A0,A1,{hh:hA,gap:.02});row(fM0,-1,A0,A1,{hh:hA,gap:.04});row(()=>65.8-al,-1,A0,A1,{hh:hB});row(()=>65.8+al,1,A0,A1,{hh:hB});
  row(fM1,1,A0,A1,{hh:hA,gap:.04});row(a=>ftRO(a)-Z.WO/2-1.45-.95,-1,A0,A1,{hh:hB,gap:.04});
  row(a=>ftRO(a)-20.9+al,1,A0,A1,{hh:hB});row(a=>ftRO(a)-20.9-al,-1,A0,A1,{hh:hB});
  // 高い段の3列：壁ぎわ（内向き）・路地・真ん中（外向き）・ふち（内向き。前は手すりぞいの通り）
  for(const[o,s,g]of[[17.6,1,.03],[21.8,-1,.05],[38.4,1,.1]])row(a=>ftRE(a)-o,s,A0+.05,A1-.05,{y:1,hh:h=>h<.42?1:h<.86?2:3,gap:g,d:[7,7.9],w:[6.4,9.4]});
  // 庭：家も道もない所に木と暮らしの物
  H.YD=[];for(let t=0;t<2600&&H.YD.length<200;t++){const a=rr(0,T2),r=rr(44,ftRE(a)-59),p=ftP(a,r),b=[p[0],p[1],0,2.2,2.2];if(road(b,.4)||B.some(q=>q[8]==null&&Math.abs(q[0]-p[0])<12&&Math.abs(q[1]-p[1])<12&&ftCir(q,p[0],p[1],1.5))||H.YD.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<4.6))continue;H.YD.push([p[0],p[1],R(),R()]);}
  H.CHK={house:B.length,up:B.filter(b=>b[8]!=null).length,hit:0,road:0};B.forEach((b,i)=>{for(let j=0;j<i;j++){const q=B[j];if((q[8]!=null)===(b[8]!=null)&&Math.hypot(q[0]-b[0],q[1]-b[1])<20&&ftHit(b,q,0))H.CHK.hit++;}if(b[8]==null&&road(b,0))H.CHK.road++;});
  // 当たり：城壁・塔・段・真ん中・外へのびる壁（家の丸は hamPlan が足す）
  picWallCol(H,ftRE,{n:Z.N,th:7,gate:Z.GW*2});for(const t of TW)picCol(H,t[0],t[1],t[2]+1);for(let i=0;i<150;i++){const a=i/150*T2,r=ftRE(a)-22;let k=21;for(let e=k;e>2;e-=1){const d=Math.abs(Math.cos(a)*r);if(Math.sin(a)>0||d-e>FTGA){k=e;break;}k=0;}if(k)picCol(H,...ftP(a,r),k);}picCol(H,0,0,Z.RC-1);for(const[a,b]of FTS)for(let t=0;t<=1;t+=.05)picCol(H,...ftP(a+(b-a)*t,ftRE(a+(b-a)*t)-Z.PT-1.4),1.7);
  H.LW=[[[-205,66],[-262,96],[-330,92],[-392,120]],[[204,-20],[262,-34],[330,-18]]];for(const L of H.LW)for(let i=0;i+1<L.length;i++)for(let t=0;t<1;t+=.12)picCol(H,L[i][0]+(L[i+1][0]-L[i][0])*t,L[i][1]+(L[i+1][1]-L[i][1])*t,3.4);}
