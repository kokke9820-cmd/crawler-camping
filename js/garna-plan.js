'use strict';
/* ================= ガルナの配置（作者の指示 2026-12-25「都市の作り直し」） =================
   作者が画面に描いた線と、承認した下書き3の形。後ろの雪山はなく、街は山脈と同じ見た目の崖に囲まれた、奥へ上るひと続きの坂。
   街道から中央の一本道が奥の講堂（半分崖に埋まった宇宙船）まで続き、そこから枝分かれする道に家が並ぶ。
   座標：u＝谷の奥へ、v＝横（奥を向いて右が＋）。原点は街の中心（garL・garW。map.js）
   ・BL＝街の範囲（青い線）、OUT＝崖の上の線、LV＝中央の道の高さ（広場の所はゆるい坂）、SQ＝広場 [u,v,半径]、RV＝川（本流・右の支流・左の支流。上流から）
   ・地面の高さは garGround、川の掘りは garRiver。どちらも map.js の groundH から呼ぶ。map.js より前に読む */
const GNZ={
 BL:[[-1010,-150],[-960,-172],[-880,-179],[-820,-162],[-750,-124],[-675,-92],[-589,-85],[-505,-92],[-430,-125],[-357,-150],[-280,-174],[-198,-213],[-130,-272],[-71,-314],[20,-336],[175,-399],[320,-416],[432,-405],[563,-348],[680,-245],[760,-165],[860,-105],[890,0],[872,95],[815,170],[785,252],[735,350],[600,408],[430,436],[265,432],[140,440],[60,466],[-20,470],[-88,461],[-200,426],[-300,402],[-400,389],[-520,386],[-560,354],[-620,334],[-690,337],[-770,357],[-880,359],[-950,326],[-1010,290]],
 OUT:[[-1010,-270],[-841,-300],[-743,-340],[-600,-400],[-430,-470],[-180,-580],[60,-610],[330,-640],[620,-640],[900,-560],[1120,-400],[1270,-180],[1310,20],[1260,230],[1120,430],[900,600],[620,690],[380,670],[136,670],[-102,660],[-386,600],[-613,545],[-823,500],[-1010,450]],
 LV:[[-3000,610],[-1400,707],[-690,814],[-610,818],[-138,892],[-42,897],[290,949],[370,953],[625,993],[725,997],[900,1001],[5000,1001]],
 SQ:[[-650,97,40],[-90,38,48],[330,-9,40],[675,14,50]],
 RD:[[-1450,55],[-1250,85],[-1110,60],[-1050,0],[-1000,-60],[-950,-66],[-880,-35],[-800,10],[-720,60],[-640,100],[-560,102],[-450,72],[-340,30],[-220,10],[-100,38],[40,60],[180,36],[320,-8],[460,-22],[600,8],[680,14],[760,16]],
 END:680,RW:8,SH:{u:922,v:38,y:1038,a:187,b:203,h:152},
 RV:[[[752,690],[738,620],[722,556],[706,496],[690,440],[676,376],[668,306],[650,244],[616,212],[576,212],[486,224],[374,175],[271,146],[176,168],[90,181],[3,198],[-100,189],[-195,167],[-255,172],[-341,167],[-419,150],[-488,168],[-540,198],[-634,208],[-721,198],[-816,158],[-928,134],[-1057,137],[-1157,170]],[[245,529],[124,456],[47,396],[-22,310],[-109,241],[-195,206],[-276,172]],[[202,-211],[124,-218],[38,-218],[-83,-182],[-229,-95],[-324,17],[-402,120],[-488,168]]],W:4,DP:2.8};
// 点のあいだをなめらかに結ぶ
function gnCurve(P,n,cl){const o=[],N=P.length,g=k=>cl?P[(k+N)%N]:P[clamp(k,0,N-1)];for(let i=0;i<(cl?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<n;k++){const t=k/n,f=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t);o.push([f(0),f(1)]);}}if(!cl)o.push(P[N-1]);return o;}
function gnDens(P,s){const o=[];for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/s));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}o.push(P[P.length-1]);return o;}
function gnIn(u,v,Q){let r=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++)if((Q[i][1]>v)!==(Q[j][1]>v)&&u<(Q[j][0]-Q[i][0])*(v-Q[i][1])/(Q[j][1]-Q[i][1])+Q[i][0])r=!r;return r;}
function gnLv0(u){const L=GNZ.LV;let i=0;while(i<L.length-2&&L[i+1][0]<u)i++;const a=L[i],b=L[i+1];return a[1]+(b[1]-a[1])*clamp((u-a[0])/(b[0]-a[0]),0,1);}
const gnLv=u=>(gnLv0(u-14)+2*gnLv0(u)+gnLv0(u+14)+gnLv0(u-7)*1.5+gnLv0(u+7)*1.5)/7;
let GNQ=null;
function gnInit(){if(GNQ)return GNQ;const q=GNQ={B:gnDens(gnCurve(GNZ.BL,8),12),O:gnDens(gnCurve(GNZ.OUT,8),12),T:new Map(),R:null};
  // 崖の上の高さ：今の山の高さを下回らず、街の床から50〜350mの高さ
  q.H=q.O.map(p=>{const w=garW(p[0],0,p[1]);return Math.max(rawH(w[0],w[2])-10,gnLv(p[0])+50+300*smooth01((p[0]+1000)/1500));});
  const n=q.H.length,H=q.H;q.H=H.map((_,i)=>{let a=0,b=0;for(let k=-4;k<=4;k++){const w=5-Math.abs(k);a+=H[clamp(i+k,0,n-1)]*w;b+=w;}return a/b;});
  return q;}
// 街の範囲までの距離（−は中）・崖の上の線までの距離（−は中）・崖の上の高さ・崖にそった長さ。160mのます目ごとに、初めて要るときに作る
const GNU0=-1040,GNV0=-1100,GNT=160,GNS=10,GNC=GNT/GNS+1;
function gnTile(i,j){const q=gnInit(),k=i*64+j;let t=q.T.get(k);if(t)return t;t=new Float32Array(GNC*GNC*4);const u0=GNU0+i*GNT,vv0=GNV0+j*GNT,CU=u0+GNT/2,CV=vv0+GNT/2;
  const cut=P=>{let m=1e9;for(const p of P)m=Math.min(m,Math.hypot(p[0]-CU,p[1]-CV));const o=[];for(let i=0;i<P.length;i++)if(Math.hypot(P[i][0]-CU,P[i][1]-CV)<m+230)o.push(i);return o;},b=cut(q.B),o=cut(q.O);
  for(let a=0;a<GNC;a++)for(let c=0;c<GNC;c++){const u=u0+a*GNS,v=vv0+c*GNS;let d=1e18,s=0;for(const i of b){const x=q.B[i][0]-u,y=q.B[i][1]-v,e=x*x+y*y;if(e<d){d=e;s=i;}}let e2=1e18,A=0,W=0;for(const i of o){const x=q.O[i][0]-u,y=q.O[i][1]-v,e=x*x+y*y,w=1/((e+900)*(e+900));if(e<e2)e2=e;A+=q.H[i]*w;W+=w;}
    const n=(a*GNC+c)*4;t[n]=Math.sqrt(d)*(gnIn(u,v,q.B)?-1:1);t[n+1]=Math.sqrt(e2)*(gnIn(u,v,q.O)?-1:1);t[n+2]=A/W;t[n+3]=s;}
  q.T.set(k,t);return t;}
const GNR=[0,0,0,0];
function gnAt(u,v){const x=(u-GNU0)/GNT,y=(v-GNV0)/GNT;if(!(x>=0&&y>=0&&x<18&&y<14.4))return null;const i=Math.floor(x),j=Math.floor(y),t=gnTile(i,j),a=(x-i)*(GNC-1),b=(y-j)*(GNC-1),m=Math.min(GNC-2,Math.floor(a)),n=Math.min(GNC-2,Math.floor(b)),f=a-m,g=b-n,p=(m*GNC+n)*4,r=p+GNC*4;for(let k=0;k<4;k++)GNR[k]=(t[p+k]*(1-g)+t[p+4+k]*g)*(1-f)+(t[r+k]*(1-g)+t[r+4+k]*g)*f;
  if(Math.abs(t[p+3]-t[r+7])>6)GNR[3]=t[p+3];return GNR;}
// 中央の道までの距離
function garMainD(u,v){let m=1e9;for(let a=Math.max(-1440,Math.floor(u/10)*10-60),e=Math.min(GNZ.END,u+60);a<e;a+=10){const p=garRoadV(a),q=garRoadV(a+10),y=q-p,t=clamp(((u-a)*10+(v-p)*y)/(100+y*y),0,1);m=Math.min(m,Math.hypot(u-a-10*t,v-p-y*t));}return m;}
// 街の床：奥へ上る坂を、約5mごとの低い段にする。中央の道と広場の近くは段のない坂
function gnTown(u,v){const f=gfAt(u,v),e=f[0],s=f[1];if(e>0)return TERDRAW?gfBase(s,u,v)-1.7*smooth01(e/7):gfTop(s,u,v);const t=gnTown0(u,v);if(e<-24)return t;
  // 段々畑のとなりの地面は、畑の坂の高さへなじませる（中央の道と広場はそのまま）
  let w=(1-smooth01(-e/24))*smooth01((garMainD(u,v)-9)/4);for(const q of GNZ.SQ)w*=smooth01((Math.hypot(u-q[0],v-q[1])-q[2]-1)/5);return t+(gfBase(s,u,v)-t)*w;}
// 崖のすその高さ：段々畑のわきでは畑の坂の高さ
function gnFoot0(u,v){const L=gnLv(u);if(u<-1240||u>140)return L;const s=v>0?1:0,w=(1-smooth01((u-60)/60))*smooth01((u+1230)/200)*smooth01(((v-gfEdge(s,u,0))*(s?1:-1)+20)/20);return w>0?L+(gfBase(s,u,v)-L)*w:L;}
function gnTown0(u,v){const L=gnLv(u);let k=smooth01((garMainD(u,v)-16)/20);if(k<=0)return L;for(const s of GNZ.SQ)k*=smooth01((Math.hypot(u-s[0],v-s[1])-s[2]-3)/20);if(u>700)k=0;if(k<=0)return L;
  const x=(L+5*fbm(u/110,v/75,811,2)+1.2*Math.sin(v/23+u/60))/5,i=Math.floor(x),f=x-i;return L+k*((i+smooth01((f-.7)/.3))-x+.35)*5*.9;}
// 講堂の船の奥の半分を、崖の岩がかぶさって埋める：船の真ん中より手前（u 860 あたり）から切り立ち、船の頂より高く上る。戻り値＝足す高さ（街の床から）
function gnShipRock(u,v){const S=GNZ.SH,b=Math.abs(v-S.v);if(u<790||b>330||u>1300)return 0;const w=14*fbm(v/38,u/60,851,3)+7*Math.sin(v/19),e=(b/S.b)**2,x=u-868+w+26*Math.min(1.6,e);return (225+40*fbm(v/70,u/70,853,2))*Math.pow(smooth01(x/58),.7)*(1-smooth01((b-190)/130));}
// 講堂の左右の岩が立つ、崖のくぼみ：中は0（街の床の高さ）、外は1（崖のまま）。崖は岩の背中とわきまで寄せ、岩が山肌から続いて見えるようにする（作者の指示 2026-12-25）
function gnBay(u,v){if(u<600||u>1300)return 1;const x=v-GNZ.SH.v,b=Math.abs(x),f=smooth01((u-600)/50),n=16*fbm(u/46,v/46,857,3),bk=smooth01((u-(b<190?900:846)+n-14*Math.sin(x/37))/125),sd=smooth01((b-(x<0?322:384)+n*1.3+12*Math.sin(u/29))/150);return 1-f*(1-bk)*(1-sd);}
function garGround(x,z,h){const l=garL(x,z),u=l[0],v=l[1];if(u<-880&&u>-1430){/* 街へ上る街道の坂を、どこも9度までにならす */const dv=v-garRoadV(u),/* 右の段々畑の下は、道のわきまで谷を広げて畑が見えるようにする */A=dv>0?32+230*smooth01((u+1290)/250):32,w=(1-smooth01((Math.abs(dv)-A)/150))*smooth01((u+1430)/50)*(1-smooth01((u+1010)/130));if(w>0)h+=(gnFoot0(u,v)-h)*w;}if(u<GNU0+30||u>1800||v<-1090||v>1190)return h;const q=gnAt(u,v);if(!q)return h;const d1=q[0],d2=q[1],s=q[3];const kk=smooth01((u+1010)/260);if(kk<=0)return h;
  const fe=gfAt(u,v)[0],fk=1-smooth01((-fe-4)/26);/* 段々畑の近くは、すそまで畑の高さをそのまま使う */
  if(d1<=0){const e=Math.max(smooth01((u+1010)/130),fk);return h+(gnTown(u,v)+gnShipRock(u,v)-h)*e;}
  // 尾根と谷ひだ：山脈の斜面と同じように、大きなうねりに細かい筋を重ねる
  const g=Math.sin(s*.33+1.7*Math.sin(s*.09))*.6+Math.sin(s*.79+2)*.4,gl=Math.abs(fbm(s*.16+fbm(u/90,v/90,823,2)*1.6,d1/230,827,4)),HO=q[2]+(1-3.2*Math.abs(fbm(u/250,v/250,841,3)))*62-30;// gl＝斜面を下る溝、HO＝頂の線の山と切れこみ
  if(d2<0){const t=d1/(d1-d2+1e-6),L=gnFoot0(u,v),bay=gnBay(u,v),H=L+((HO-L)*Math.pow(smooth01(t*1.25),.8)+(g*26-gl*95+14)*Math.sin(Math.min(1,t*1.1)*Math.PI)*Math.min(1,(HO-L)/160))*bay;return h+(Math.max(H,L+(d1*.25-1)*bay,L+gnShipRock(u,v))-h)*(d1<20&&u>-880?1:Math.max(kk,1-smooth01((-fe-8)/80)));}
  const w=(1-smooth01(d2/420))*kk;return w<=0?h:h+(HO+g*20*Math.exp(-d2/160)-gl*50*Math.exp(-d2/200)-h)*w;}
// ---- 川 ----
// 川の線：[u,v,岸の高さ]。岸の高さは、掘る前の地面を測って、下流へ必ず下がるようにならす
function gnRivers(){const q=gnInit();if(q.R||!MAP.rg||q.busy)return q.R;q.busy=1;const o=TERDRAW;TERDRAW=true;const G=(u,v)=>{const w=garW(u,0,v);return groundH(w[0],w[2]);};
  const C=GNZ.RV.map(P=>gnDens(gnCurve(P,8),7));q.R=C.map(P=>{const H=P.map(p=>G(p[0],p[1]));for(let i=1;i<H.length;i++)H[i]=Math.min(H[i],H[i-1]-.04);for(let t=0;t<3;t++)for(let i=1;i<H.length-1;i++)H[i]=(H[i-1]+H[i]*2+H[i+1])/4;return P.map((p,i)=>[p[0],p[1],H[i]]);});
  // 支流の終わりは本流の高さに合わせる
  for(const B of q.R.slice(1)){const e=B[B.length-1],m=q.R[0].reduce((a,b)=>Math.hypot(a[0]-e[0],a[1]-e[1])<Math.hypot(b[0]-e[0],b[1]-e[1])?a:b),D=m[2]-e[2];e[0]=m[0];e[1]=m[1];for(let i=0;i<B.length;i++)B[i][2]+=D*smooth01((i-(B.length-10))/9);}
  // 池：湧き水（左の支流の始まり）と、砂にしみこむ終わり
  q.P=[[q.R[2][0][0],q.R[2][0][1],13,q.R[2][0][2]],[q.R[0][q.R[0].length-1][0],q.R[0][q.R[0].length-1][1],19,q.R[0][q.R[0].length-1][2]]];
  q.C=new Map();q.R.forEach((P,b)=>{for(let i=0;i+1<P.length;i++){const a=P[i],c=P[i+1];for(let x=Math.floor((Math.min(a[0],c[0])-20)/20);x<=Math.floor((Math.max(a[0],c[0])+20)/20);x++)for(let y=Math.floor((Math.min(a[1],c[1])-20)/20);y<=Math.floor((Math.max(a[1],c[1])+20)/20);y++){const k=x*4096+y;let l=q.C.get(k);if(!l)q.C.set(k,l=[]);l.push([a,c,b,i]);}}});
  TERDRAW=o;q.busy=0;return q.R;}
// いちばん近い川：[距離, 岸の高さ, 川の番号, 何番目]（20mより遠ければ null）
function garRvAt(u,v){if(!gnRivers())return null;const L=GNQ.C.get(Math.floor(u/20)*4096+Math.floor(v/20));let r=null,m=20;if(L)for(const[a,c,b,i]of L){const x=c[0]-a[0],y=c[1]-a[1],t=clamp(((u-a[0])*x+(v-a[1])*y)/(x*x+y*y||1),0,1),d=Math.hypot(u-a[0]-x*t,v-a[1]-y*t);if(d<m){m=d;r=[d,a[2]+(c[2]-a[2])*t,b,i+t];}}
  return r;}
function garRiver(x,z,h){const l=garL(x,z),u=l[0],v=l[1];if(u<-1230||u>1240||v<-240||v>720||!GNQ||GNQ.busy)return h;const r=garRvAt(u,v);if(!GNQ.R)return h;
  {const f=gfAt(u,v);if(f[0]>0)return gnTown(u,v);}/* 段々畑の中は、道と川のならしより畑の高さを優先する */
  if(r){const br=smooth01((garMainD(u,v)-GNZ.RW-1.6)/1.4),b=r[1]+(h-r[1])*smooth01((r[0]-8.5)/9);h=h+((b-GNZ.DP*(1-smooth01((r[0]-GNZ.W-.6)/2.6)))-h)*br;}
  for(const p of GNQ.P){const d=Math.hypot(u-p[0],v-p[1]);if(d<p[2]+14)h=Math.min(h,p[3]-GNZ.DP*(1-smooth01((d-p[2]-.6)/2.6))+(d>p[2]+4?(d-p[2]-4)*.6:0));}
  return h;}
// ---- 道・家・橋の並び（初めて要るときに作る） ----
function* garPlanG(){const q=gnInit();if(q.PL)return q.PL;gnRivers();const R=rng(7711),rr=(a,b)=>a+(b-a)*R(),SD=(u,v)=>{const a=gnAt(u,v);return a?a[0]:99;},LN=[],MAIN=[];for(let u=-1010;u<=GNZ.END;u+=5)MAIN.push([u,garRoadV(u)]);
  // 枝の道：左右交互に少しずつずらし、横へ曲がりながら上る
  const side=(u0,sg,rise)=>{const vv0=garRoadV(u0),ph=R()*6,p=[[u0,vv0]];for(let x=7;x<620;x+=7){const u=u0+rise*(1-Math.cos(Math.min(x,420)/420*Math.PI))/2+9*Math.sin(x/48+ph)-9*Math.sin(ph),v=vv0+sg*x;if(SD(u,v)>-18)break;p.push([u,v]);}return p;};
  const US=[[-880,-790,-700,-590,-500,-410,-325,-240,-160,-75,5,85,165,245,325,405,485,565,645],[-850,-745,-650,-545,-455,-365,-280,-200,-115,-35,45,125,205,285,365,445,525,605,680]];
  for(const sg of[-1,1]){yield;const S=US[sg<0?0:1].map(u=>side(u,sg,rr(20,75))).filter(s=>s.length>6);for(const s of S)LN.push({p:s,w:4.8,n:'lane'});
    // 段をつなぐ小道（坂と階段）
    for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1],w=Math.abs(a[a.length-1][1]-a[0][1]);for(let k=0;k<Math.max(1,Math.floor(w/88));k++){const dv=50+k*88+rr(-16,16),f=s=>s.find(e=>Math.abs(e[1]-s[0][1])>=dv),x=f(a),y=f(b);if(x&&y&&Math.abs(x[1]-y[1])<70)LN.push({p:gnCurve([x,[(x[0]+y[0])/2,(x[1]+y[1])/2+rr(-12,12)],y],7),w:3.4,n:'path'});}}}
  // 川と交わる所：85m以上あけて橋をかけ、橋のない所の道は岸で終わる
  const X=[];LN.forEach((L,li)=>{L.cut=[];for(let i=0;i+1<L.p.length;i++){const a=L.p[i],b=L.p[i+1],e=q.C.get(Math.floor(a[0]/20)*4096+Math.floor(a[1]/20));if(e)for(const[c,d,bn]of e){const x1=b[0]-a[0],y1=b[1]-a[1],x2=d[0]-c[0],y2=d[1]-c[1],D=x1*y2-y1*x2;if(Math.abs(D)<1e-9)continue;const t=((c[0]-a[0])*y2-(c[1]-a[1])*x2)/D,w=((c[0]-a[0])*y1-(c[1]-a[1])*x1)/D;if(t>=0&&t<1&&w>=0&&w<1){const l=Math.hypot(x1,y1);X.push({u:a[0]+x1*t,v:a[1]+y1*t,a:Math.atan2(y1,x1),s:Math.abs(D)/l/Math.hypot(x2,y2),y:c[2]+(d[2]-c[2])*w,b:bn,li});}}}});
  const BR=[];for(const x of X.sort((a,b)=>b.s-a.s))if(x.s>.6&&LN[x.li].n==='lane'&&garMainD(x.u,x.v)>24&&BR.every(o=>Math.hypot(o.u-x.u,o.v-x.v)>85))BR.push(x);
  // 川の中と岸を通る所を切る。切れて短くなった道は消す
  const S=[];for(const L of LN){yield;let c=[];const end=()=>{let l=0;for(let i=1;i<c.length;i++)l+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]);if(l>16)S.push({p:c,w:L.w,n:L.n});c=[];};for(const p of gnDens(L.p,3)){const r=garRvAt(p[0],p[1]),pd=GNQ.P.some(o=>Math.hypot(p[0]-o[0],p[1]-o[1])<o[2]+6);if(r&&r[0]<7.4||pd||gnFoot(p[0],p[1],8)||gfIn(p[0],p[1],2.5))end();else c.push(p);}end();}
  // 家：道の両わきに、道を向けて並べる（通りの家ほど大きく高い）。残りの空き地にも小さな家
  const CL=new Map(),HC=new Map(),H=[],seg=(P,w)=>{for(const p of gnDens(P,3)){const k=Math.floor(p[0]/10)*4096+Math.floor(p[1]/10);let l=CL.get(k);if(!l)CL.set(k,l=[]);l.push(p[0],p[1],w);}};seg(MAIN,GNZ.RW);for(const s of S)seg(s.p,s.w/2);for(const P of q.R)seg(P,8.6);
  const free=(u,v,r)=>{for(let i=Math.floor((u-18)/10);i<=Math.floor((u+18)/10);i++)for(let j=Math.floor((v-18)/10);j<=Math.floor((v+18)/10);j++){const l=CL.get(i*4096+j);if(l)for(let k=0;k<l.length;k+=3)if((l[k]-u)**2+(l[k+1]-v)**2<(l[k+2]+r)**2)return false;}return true;};
  const put=(u,v,an,l,w,big)=>{const rad=Math.min(l,w)/2+.5,RR=Math.hypot(l,w)/2;if(SD(u,v)>-RR-3||u<-985)return;for(const c of GNZ.SQ)if(Math.hypot(u-c[0],v-c[1])<c[2]+RR*.8)return;if(gnFoot(u,v,12)||gfIn(u,v,RR+1.5))return;for(const p of q.P)if(Math.hypot(u-p[0],v-p[1])<p[2]+RR+3)return;if(!free(u,v,rad))return;
    const a=Math.floor(u/20),b=Math.floor(v/20),e=(l+w)/4;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=HC.get((a+i)*4096+b+j);if(L)for(const o of L)if(Math.hypot(o[0]-u,o[1]-v)<(o[2]+e)*.98)return;}
    const g=[u,v,an,w,l,0,R()];g[5]=big?2+Math.floor(g[6]*2.6):g[6]<.34?1:g[6]<.82?2:3;H.push(g);const k=a*4096+b;let L=HC.get(k);if(!L)HC.set(k,L=[]);L.push([u,v,e]);};
  for(const[P,off,big]of[[MAIN,GNZ.RW,1]].concat(S.map(s=>[s.p,s.w/2,0]))){yield;const D=gnDens(P,3);for(let i=0;i+1<D.length;i++){const a=D[i],b=D[i+1],an=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const sg of[-1,1])for(let row=0;row<3;row++){const l=rr(8,13.5)+big*3.5,w=rr(7.5,12)+big*2.5,o=off+w/2+1.4+row*13;put(a[0]-Math.sin(an)*o*sg,a[1]+Math.cos(an)*o*sg,an-sg*Math.PI/2+rr(-.09,.09),l,w,big&&!row);}}}
  for(let k=0;k<9000;k++){if(!(k&255))yield;put(rr(-985,880),rr(-420,440),Math.PI+rr(-.4,.4),rr(7,11),rr(7,11),0);}
  // 車両の橋：中央の道と川の交わる所
  const MB=[];for(const P of q.R)for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,d=garMainD(x,y);if(d<4&&!MB.some(m=>Math.hypot(m[0]-x,m[1]-y)<30)){const f=garRoadV(x+3)-garRoadV(x-3);MB.push([x,garRoadV(x),Math.atan2(f,6),a[2],Math.atan2(b[1]-a[1],b[0]-a[0])]);}}
  q.free=free;return q.PL={S,H,BR,MB,MAIN,R:q.R,P:q.P};}
// ---- 走れる所と止まる所 ----
// 岩や残骸を置かない所（街と、まわりの崖）
function garKeep(x,z,r){if(!GRN.c)return false;const l=garL(x,z);if(l[0]<-1080||l[0]>1700||Math.abs(l[1])>1000)return false;const q=gnAt(l[0],l[1]);return !!q&&(q[0]<r+10||q[1]<r+50&&l[0]>-1000);}
function garIn(x,z,m){if(!GRN.c)return false;const l=garL(x,z);if(l[0]<-1010||l[0]>1000||Math.abs(l[1])>460)return false;const q=gnAt(l[0],l[1]);return !!q&&q[0]<(m||0);}
// 0＝通れる、1＝家並み、2＝崖、3＝講堂の船、4＝段々畑
function garBlk(x,z,hw){if(!GRN.c)return 0;const l=garL(x,z),u=l[0],v=l[1];if(u<-985||u>1600||v<-900||v>900)return 0;const q=gnAt(u,v);if(!q)return 0;const d1=q[0],d2=q[1];if(d1>0)return d2<60&&(d1>(u<-800?26:3))?2:0;
  const m=Math.min(hw||0,7.5);if(garMainD(u,v)<=11.5-m)return 0;const s=GNZ.SQ.length-1;for(let i=0;i<=s;i++){const e=GNZ.SQ[i];if(Math.hypot(u-e[0],v-e[1])<e[2]-1-m)return 0;}return u>700&&gnFoot(u,v,14)?3:gfIn(u,v,3)?4:1;}
function garHit(x,z){return garBlk(x,z)>0;}
function garAt(x,z){return !!GRN.c&&garIn(x,z,0)&&garL(x,z)[0]>-960&&!garBlk(x,z,7.5);}
// 家並みの中に車両がいたら（前の旅のセーブなど）、中央の道の上へ出す
function garOut(){if(!GRN.c||typeof VEH==='undefined'||!garHit(VEH.x,VEH.z))return false;const u=clamp(garL(VEH.x,VEH.z)[0],-900,640),p=garW(u,0,garRoadV(u)),n=garW(u+8,0,garRoadV(u+8));VEH.x=p[0];VEH.z=p[2];VEH.h=Math.atan2(n[2]-p[2],n[0]-p[0]);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
// 地面の種類：街の中＝4、まわりの崖＝6（山脈と同じ岩）、それ以外＝0
function garSurf(x,z){const l=garL(x,z);if(l[0]<-1000||l[0]>1700||l[1]<-1080||l[1]>1180)return 0;const q=gnAt(l[0],l[1]);if(!q)return 0;if(q[0]<=0)return 4;return q[1]<120&&l[0]>-900+100*fbm(l[0]/60,l[1]/60,831,2)?6:0;}
// 街の土の色（ふちは崖の岩の色へなじませる。段の急な所は土の濃い色）
function garCol(x,z,base){const l=garL(x,z);{const k=gnStain(l[0],l[1]);if(k>0)base=lerp3(base,[206,112,72],k);}if(l[0]<-1000||l[0]>1000||Math.abs(l[1])>470)return base;const q=gnAt(l[0],l[1]);if(!q||q[0]>0)return base;const n=fbm(x/60,z/60,833,3),m=fbm(x/17,z/17,835,2);let c=lerp3([188,142,98],[212,170,122],clamp(.5+n*.9+m*.35,0,1));c=lerp3(c,[150,108,76],smooth01((q[0]+22+n*18)/22)*.7);{const f=gfAt(l[0],l[1])[0];if(f>-10)c=lerp3(c,[158,146,82],smooth01((f+10+m*8)/14)*.8);}{const k=gnStain(l[0],l[1]);if(k>0)c=lerp3(c,[206,120,78],k*.8);}return lerp3(base,c,smooth01((l[0]+1000)/140));}
