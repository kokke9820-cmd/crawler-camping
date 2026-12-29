'use strict';
/* ================= 塩湖のケル：東へ広げた村（作者の赤い線 2026-12-30） =================
   「ケルの村を右の岩場の麓まで広げる。盛土をその外側に合わせる」。kel-plan.js・kel-field.js の後、map.js の前に読む。座標は kelL の [u, v]。
   KEZ：L 水田と村の境の道／PL 小さな広場 [u,v,半径]／X 残す所 [u,v,半径]（合金素材のクレーターと、骨の塔の残り）／LK 農道へつながる所 [境の点, 村の側の点]／BX 新しい村の範囲（u がこれより小さい所と、v が KEZ.V0 より大きい所） */
const KEZ={UX:-335,V0:1130,
  L:[[8,1153],[-30,1144],[-70,1160],[-76,1235],[-10,1384],[18,1530],[46,1674],[108,1956],[164,2084],[244,2156],[369,2330],[420,2456],[444,2560],[440,2640],[424,2712]],
  PL:[[-610,1322,30],[-250,1905,28],[-600,590,26]],X:[[-310,820,62],[-270,2056,34]],
  LK:[[[40,1530],[8,1530]],[[128,1937],[95,1937]],[[380,2297],[340,2299]]]};
// 盛り土の外へどれだけ出ているか（m。中は 0）。岩場の丘を、盛り土の外から立ち上げるために使う
function keOut(u,v){if(u>560||v<-420||v>2990||u<-1800)return 1e3;let T=KEZ.O;const G=20,U0=-1800,V0=-440,NU=122,NV=174;
  if(!T){kpGrid();T=new Float32Array(NU*NV);const E=KPL.ES;for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=U0+i*G,b=V0+j*G,d=kpDP(E,a,b)[0];T[i*NV+j]=kpIn(KPL.TP,a,b)?-d:d;}KEZ.O=T;}
  const x=(u-U0)/G,y=(v-V0)/G,i=clamp(Math.floor(x),0,NU-2),j=clamp(Math.floor(y),0,NV-2),a=clamp(x-i,0,1),b=clamp(y-j,0,1),q=i*NV+j;return(T[q]*(1-a)+T[q+NV]*a)*(1-b)+(T[q+1]*(1-a)+T[q+NV+1]*a)*b;}
// 丘の高さの倍率：村の中は 0、盛り土の外の 25〜210m で元の高さになる。山からの門（v＝-285）のまわりは前のまま
const keRk=(u,v)=>v<-330?1:Math.max(smooth01((keOut(u,v)-24)/185),1-smooth01((v+330)/150));
const keX=(u,v)=>{let m=999;for(const q of KEZ.X)m=Math.min(m,Math.hypot(u-q[0],v-q[1])-q[2]);return m;};
const kePl=(u,v)=>{let m=999;for(const q of KEZ.PL)m=Math.min(m,Math.hypot(u-q[0],v-q[1])-q[2]);return m;};
const keLu=v=>{const L=KEZ.LS||(KEZ.LS=kelSpl(KEZ.L.slice(3,-2),6));if(v<=L[0][1])return L[0][0];for(let i=0;i+1<L.length;i++)if(L[i+1][1]>=v)return L[i][0]+(L[i+1][0]-L[i][0])*(v-L[i][1])/(L[i+1][1]-L[i][1]||1);return L[L.length-1][0];};
/* 道の網（KNT.src から呼ぶ）。縦の道は、水田との境の道と同じ間隔で並べ、南では前からの街の道へ続ける。横の道は、前からの横の道の続き */
function keNet(add,cut,nu){const D=87,lane=(k,v)=>{const t=smooth01((v-1120)/110);return-88*(1-t)+keLu(v)*t-D*k;};
  add(8,kelSpl(KEZ.L,6),{main:1});for(const[a,b]of KEZ.LK)add(8,[a,b],{main:1,ramp:1});
  for(const[u,v,r]of KEZ.PL){const o=[];for(let i=0;i<=30;i++)o.push([u+Math.cos(i/30*6.28318531)*(r+4),v+Math.sin(i/30*6.28318531)*(r+4)]);add(8,o,{main:1});}
  for(let k=1;k<=11;k++){const p=[];for(let v=k<3?1070:-150;v<2760;v+=4)p.push([lane(k,v),v]);cut(k===3||k===6?8:6,p,k===3||k===6?{main:1,ke:1}:{ke:1});}
  for(const v of[-75,20,115,205,395,480,650,822,906,1172,1266,1354,1442,1530,1611,1693,1774,1856,1937,2027,2117,2207,2297,2385,2473,2561,2645]){const p=[],m=v===1530||v===1937||v===2297;for(let u=-1010;u<(v>1130?470:-345);u+=4){const q=v+(u-(v>1130?keLu(v):nu(v)))*-.07;if(v>1130&&u>keLu(q)+3)break;p.push([u,q]);}cut(m?8:6,p,m?{main:1,h:1,ke:1}:{h:1,ke:1});}}

const keIn=(u,v)=>u<KEZ.UX||v>KEZ.V0;
/* 広場3つの石畳と井戸、家のあいだの菜園（低い土の壁で囲み、畝を並べる）。kelTownG から呼ぶ */
// 菜園の場所。置いた所は街の升目の表に書きこむので、1度だけ決めて使い回す（作り直すたびに決めると、2回目は自分の印をよけて、並びが変わる）
function* keGardG(){if(KPL.KG)return KPL.KG;const R=rng(7331),O=[];
  for(let v=-160;v<2720;v+=13)for(let u=-960;u<440;u+=13){const r=R(),x=u+(R()-.5)*8,y=v+(R()-.5)*8,d=8+R()*7,w=7+R()*6,e=(R()-.5)*.1;if(r<.25||!keIn(x,y)||O.length>1500)continue;yield;if(!kpIn(KPL.TP,x,y)||kpED(x,y)<24)continue;const an=(y>1130?Math.atan2(1,(keLu(y+20)-keLu(y-20))/40)-Math.PI/2:0)+e;
    if(kpRect(x,y,an,d+1.6,w+1.6,(a,b)=>kpM(a,b)||kpBF(a,b)<7||kpED(a,b)<21||keX(a,b)<2||kePl(a,b)<1||kelRidge(a,b)>5||!kpIn(KPL.TP,a,b)))continue;kpPut(x,y,an,d,w);O.push([x,y,an,d,w]);}
  return KPL.KG=O;}
function* keParts(t){const{R,W,face,mix,mul,obox,gh,set,near,air}=t,dn=p=>[p[0],-900,p[1]],PV=['#dccfac','#cfc09b','#e7dcbd'];
  for(const[cu,cv,r]of KEZ.PL){const y0=gh(cu,cv),at=(q,a)=>{const u=cu+Math.cos(a)*q,v=cv+Math.sin(a)*q;return[u,gh(u,v)+.12,v];},RR=[3.6,8,13,18,23,r-.4];
    for(let k=0;k+1<RR.length;k++){yield;const n=Math.round(RR[k+1]*1.2);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;face([at(RR[k],a),at(RR[k],b),at(RR[k+1],b),at(RR[k+1],a)],k===2?mul('#b99f78',.96+.08*R()):mul(PV[Math.floor(R()*3)],.95+.08*R()),dn([cu,cv]));}}
    const ci=(q,h)=>Array.from({length:14},(_,i)=>[cu+Math.cos(i/14*6.2832)*q,y0+h,cv+Math.sin(i/14*6.2832)*q]),band=(a,b,c,o)=>{for(let i=0;i<14;i++){const j=(i+1)%14;face([a[i],a[j],b[j],b[i]],mul(c,.94+.1*(i%2)),o||[cu,y0+.3,cv]);}};
    band(ci(4.4,-.5),ci(4.4,.4),'#cbb98f');band(ci(4.4,.4),ci(3.3,.4),'#ded0ab',dn([cu,cv]));band(ci(3.3,.4),ci(3.3,1.3),'#e2dac8');band(ci(3.3,1.3),ci(2.7,1.3),'#f0e9da',dn([cu,cv]));face(ci(2.7,.9),'#4f8f92',dn([cu,cv]));band(ci(2.7,1.3),ci(2.7,.8),'#9a8a68',[cu,y0+30,cv]);
    // 四方の低い石のこしかけ
    near(1);for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,q=r-6,u=cu+Math.cos(a)*q,v=cv+Math.sin(a)*q,y=gh(u,v);obox(u,v,a,.8,2.6,y-.3,y+.55,'#d9cdb0','#e8dfc8');}near(0);}
  set(1);air(1);const cr=['#6f8648','#7d9152','#5f7a48','#94945a','#87734c'];let n=0;
  for(const[x,y,an,d,w]of yield*keGardG()){yield;n++;
    const c=Math.cos(an),s=Math.sin(an),P=(a,b,h)=>{const p=x+a*c-b*s,q=y+a*s+b*c;return[p,gh(p,q)+h,q];},A=d/2,B=w/2,g=cr[Math.floor(R()*5)],rf=dn([x,y]);
    const m=Math.max(2,Math.round(w/1.9));for(let i=0;i<m;i++){const b0=-B+w*i/m,b1=b0+w/m,bm=(b0+b1)/2,co=mul(g,.86+.24*R());face([P(-A,b0,.16),P(A,b0,.16),P(A,bm,.55),P(-A,bm,.55)],co,rf);face([P(-A,bm,.55),P(A,bm,.55),P(A,b1,.16),P(-A,b1,.16)],mul(co,.88),rf);}
    const wl=(a0,b0,a1,b1)=>{const l=Math.hypot(a1-a0,b1-b0),nx=-(b1-b0)/l*.22,nz=(a1-a0)/l*.22,q=(a,b,k,h)=>P(a+nx*k,b+nz*k,h),K='#cbb58c';for(const k of[-1,1])face([q(a0,b0,k,-.5),q(a1,b1,k,-.5),q(a1,b1,k,.95),q(a0,b0,k,.95)],mul(K,k>0?1:.86),P((a0+a1)/2,(b0+b1)/2,.2));face([q(a0,b0,-1,.95),q(a1,b1,-1,.95),q(a1,b1,1,.95),q(a0,b0,1,.95)],'#e2d3ae',rf);};
    wl(-A,-B,A,-B);wl(A,-B,A,B);wl(A,B,-A,B);wl(-A,B,-A,-B);}
  KEZ.ng=n;air(0);set(0);}
