/* ================= 塩湖のケルの北の水田（作者の赤い線 2026-12-27） =================
   「赤い線で盛り土を繋げて、新しい盛り土から内側の範囲内を水田と道で埋める」
   街の北東の角の盛り土から、川をはさんで、外の土手の北の端（北の半島）まで、もう1本の盛り土で囲み、その内側の陸を水田と農道で埋める。
   座標は kelL の [u, v]。kel-plan.js の次、map.js より前に読む。道の網の組み立ては lume-plan.js の lhNet、盛り土と切り通しの形は kel-town.js を共に使う。
   KFZ：E1 川の東の盛り土／E2 川の西の盛り土（川の所は口を開けて水を通す）／D 荒野の道の通る道（2か所の切り通しと浅瀬を抜ける）／R 農道（[幅, 点の並び]）／RV 川の線／V 家のかたまりの場所 */
const KFZ={E1:[[475,2752],[560,2768],[634,2786],[686,2836],[695,2905],[676,2966]],
  FB:[[-62,1135],[-52,1235],[12,1384],[40,1530],[66,1670],[128,1950],[184,2070],[262,2138],[388,2312],[440,2450],[464,2602],[500,2690],[560,2768],[634,2786],[686,2836],[695,2905],[676,2966]],/* 水田の東のふち。前はここに盛り土があった。いまは東の村と、じかに接する（作者の指示 2026-12-30） */
  E2:[[737,3040],[822,3114],[950,3190],[1092,3240],[1250,3275],[1392,3292],[1500,3284],[1615,3215],[1702,3085],[1727,2950],[1703,2780],[1656,2645],[1637,2575],[1633,2545]],
  D:[[637,2906],[678,2913],[728,2925],[758,2932],[797,2942],[837,2956],[878,2971],[919,2988],[1005,3028],[1095,3074],[1186,3120],[1256,3150],[1340,3165],[1420,3172],[1492,3205],[1545,3275],[1599,3353]],
  R:[[10,[[11,1228],[28,1290],[72,1345],[98,1400],[98,1460],[84,1530],[98,1668],[160,1938],[214,2048],[290,2112],[418,2296],[472,2440],[496,2592],[550,2680],[655,2742],[716,2828],[728,2925]]],
    [10,[[125,1288],[75,1290],[28,1290]]],[10,[[215,1536],[140,1532],[84,1530]]],[10,[[330,1660],[270,1650],[200,1652],[98,1668]]],
    [8,[[744,2094],[620,2040],[520,2005],[330,1960],[160,1938]]],[8,[[818,2300],[760,2310],[660,2298],[560,2290],[418,2296]]],
    [8,[[170,1534],[232,1650],[300,1760],[330,1960],[430,2140],[560,2290],[625,2400],[668,2500],[696,2560],[708,2630],[733,2690],[745,2739]]],
    [8,[[655,2742],[745,2739],[810,2735],[866,2690],[884,2610],[888,2540],[896,2462],[850,2390],[760,2310]]],
    [6,[[478,2468],[580,2482],[668,2500],[780,2508],[892,2508]]],[6,[[312,2142],[430,2140],[560,2160],[640,2172]]],[6,[[620,2040],[640,2172],[660,2298]]],
    [8,[[866,2966],[882,3066],[965,3157],[1098,3207],[1250,3240],[1340,3238],[1400,3215],[1420,3172]]],
    [10,[[1600,2535],[1602,2595],[1624,2660],[1670,2790],[1694,2950],[1670,3070],[1590,3180],[1492,3205]]],
    [8,[[905,2982],[925,2885],[960,2760],[984,2690],[992,2610],[1002,2560],[1050,2535],[1142,2532],[1280,2524],[1400,2545],[1500,2580],[1602,2595]]],
    [8,[[968,2732],[1030,2682],[1115,2672],[1200,2696],[1302,2722],[1412,2740],[1560,2762],[1668,2782]]],[8,[[925,2885],[1060,2900],[1215,2912],[1440,2930],[1694,2945]]],
    [8,[[1140,2500],[1142,2532],[1175,2630],[1200,2700],[1215,2912],[1240,3030],[1256,3150],[1250,3240]]],[8,[[1399,2515],[1400,2545],[1412,2740],[1440,2930],[1440,3050],[1420,3172]]],
    [6,[[1240,3030],[1440,3050],[1678,3056]]],[8,[[40,1530],[62,1530],[84,1530]]],[8,[[128,1937],[145,1938],[160,1938]]],[8,[[380,2297],[400,2296],[418,2296]]]],
  // 塩田の道から陸へ上がる短い道（塩田の道の網の中で角を組む）：[点の並び]
  ST:[[[796,2106],[770,2100],[744,2094]],[[868,2262],[845,2284],[818,2300]],[[1137,2404],[1139,2450],[1140,2500]],[[1396,2455],[1398,2485],[1399,2515]]],
  RV:[[677,3288],[650,3221],[636,3151],[647,3080],[687,3023],[742,2978],[801,2937],[845,2880],[873,2814],[900,2747],[925,2680],[934,2609],[938,2537],[958,2468],[997,2408],[1040,2360]],
  X:[[211,1769,58],[60,1400,22],[588,2580,56],[1302,2621,58],[1111,2789,60],[1588,2634,22]], // 湧き水・残骸・鉱脈：そのまま残す所 [u,v,半径]
  V:[[720,2380,190],[800,2640,110],[1090,2620,110],[1500,2660,130]],sp:.75,rz:.62};
const KFN={W:p=>p,pal:{a:'#b79a6c',b:'#c8ae80',walk:'#8f8a50',curb:'#a8925e',rise:'#8a7448',skirt:'#7f7443',plain:1}};
// 塩田の道・街の道へそのまま続く農道（始めの点が継ぎ目）。ほかの、はしが別の農道に突き当たる線は3mのばして、確実に交差させる
const KFR=[0,1,2,3,4,5,12,16,17,19,20,21],kfExt=(p,a)=>{const x=(q,r)=>{const l=Math.hypot(q[0]-r[0],q[1]-r[1])||1;return[q[0]+(q[0]-r[0])/l*3,q[1]+(q[1]-r[1])/l*3];},n=p.length;return[...(a?[]:[x(p[0],p[1])]),...p,x(p[n-1],p[n-2])];};
/* 高さの表の田の分：C 農道までの距離、F 囲いの中か。kpGrid から呼ぶ */
function kfGrid(st,K){const n=K.NU*K.NV,C=new Float32Array(n).fill(99),F=new Uint8Array(n),Z=KFZ;K.E1=kelSpl(Z.E1,6);K.E2=kelSpl(Z.E2,6);K.RD=[[10,kelSpl(Z.D,6)],...Z.R.map((r,i)=>[r[0],kfExt(kelSpl(r[1],6),KFR.includes(i))])];
  for(const[w,p]of K.RD)st(C,p,26,(10-w)/2);st(C,[[-2,1140],[2,1180],[11,1228]],26);/* 街の北の切り通しから農道までの、街の道 */st(K.B,K.E1,30);st(K.B,K.E2,30);
  const P=[...kelSpl(Z.FB,6),...K.E2,[1600,2470],[1000,2340],[856,2150],[905,1830],[700,1690],[780,1400],[620,1240],[420,1206],[190,1194],[168,1182],[0,1180]];
  for(let j=0;j<K.NV;j++){const v=K.V0+j*K.G,X=[];if(v<1130)continue;for(let i=0,k=P.length-1;i<P.length;k=i++)if((P[i][1]>v)!==(P[k][1]>v))X.push((P[k][0]-P[i][0])*(v-P[i][1])/(P[k][1]-P[i][1])+P[i][0]);X.sort((a,b)=>a-b);for(let q=0;q+1<X.length;q+=2)for(let i=Math.max(0,Math.ceil((X[q]-K.U0)/K.G));i<=Math.min(K.NU-1,Math.floor((X[q+1]-K.U0)/K.G));i++)F[i*K.NV+j]=1;}
  K.C=C;K.F=F;}
const kfIn=(u,v)=>{const K=kpGrid(),i=Math.round((u-K.U0)/K.G),j=Math.round((v-K.V0)/K.G);return i>=0&&j>=0&&i<K.NU&&j<K.NV&&K.F[i*K.NV+j]===1;};
const kfRD=(u,v)=>{kpGrid();return kpAt(KPL.C,u,v);},kfRV=(u,v)=>u>560&&u<1200&&v>2250?kpDP(KFZ.RV,u,v)[0]:999,kfX=(u,v)=>{let m=999;for(const q of KFZ.X)m=Math.min(m,Math.hypot(u-q[0],v-q[1])-q[2]);return m;};
// 田の面の高さ（水面から）：岸と川から離れるほど、ゆるく上がる
const kfBase=(u,v,sd)=>1.9+.014*Math.min(330,sd,Math.max(0,kfRV(u,v)-14));
// 地面：囲いの中をならす。田は泥の分だけ低く、農道は田より少し高い。盛り土の線の前後20mで、外の地面へつなぐ
function kfGround(u,v,sd,h,W){if(u<-90||v<1130||u>1770||sd<-20)return h;const rd=kfRD(u,v);const K=KPL,e=Math.min(12,kpED(u,v),kpBF(u,v)),F0=u>K.U0&&v<K.V0+K.G*(K.NV-2)?kpAt(K.F,u,v):0,cd=kpCD(u,v),rm=Math.min(rd,cd);let f=smooth01(.5+(F0*2-1)*e/24);if(rd<24&&f<1)for(const g of K.GT)if(g.v>2000)f=Math.max(f,(1-smooth01((Math.hypot(u-g.u,v-g.v)-16)/75))*(1-smooth01((rd-9)/14)));/* 切り通しの外は、道にそってゆるく下りる */if(!f)return h;const rw=1-smooth01((rm-7)/7),s0=smooth01((sd-4)/12);h+=(Math.max(h,W+KPZ.ch)-h)*rw*f;/* 岸ぎわの道は、塩田の道の高さから50mかけてゆるく上げる。急だと、道の板の間から砂がのぞく */f*=(s0+(smooth01((sd+20)/50)-s0)*rw)*smooth01((kfX(u,v)+14)/14);if(!f)return h;
  const y=kfBase(u,v,Math.max(0,sd))-KFZ.sp+1.3*(1-smooth01((rm-6.8)/5.5));
  return h+(W+y-h)*f;}
KFN.src=add=>{const K=kpGrid();K.RD.forEach(([w,p],i)=>add(w,p,{main:1,rad:w>9?1:0,ramp:i===0?2:KFR.includes(i-1)?1:0}));};
const kfNet=()=>lhUse(KFN,lhNet);
/* 田の1枚1枚：道で囲まれた区画ごとに、40×30mのます目を敷き、道・岸・川・残す所にかかる分は切り落とす。[{q 角の並び, m 真ん中, y 高さ, k 種類(0 水・1 苗・2 稲・3 実った稲・4 土・5 家の庭), r, an}] */
function* kfCellsG(){if(KPL.FC)return KPL.FC;const K=kpGrid(),G=8,U0=-40,V0=1190,NU=222,NV=268,C=new Int16Array(NU*NV),O=[],R=rng(6733),PU=40,PV=30;
  const f=(u,v)=>Math.min(kfRD(u,v)-10.6,kelSD(u,v)-13,kfRV(u,v)-28,kfX(u,v),kpED(u,v)-24,kpCD(u,v)-12,kbOver(u,v,5)?-9:99);
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){if(j%64===0)yield;const u=U0+i*G,v=V0+j*G;if(kfIn(u,v)&&kfRD(u,v)>5.8&&f(u,v)>-5)C[i*NV+j]=-1;}
  let id=0;const Z=[null];for(let q=0;q<C.length;q++){if(C[q]!==-1)continue;id++;const z={c:[]},st=[q];C[q]=id;while(st.length){const c=st.pop(),i=Math.floor(c/NV),j=c%NV;z.c.push([U0+i*G,V0+j*G]);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,e=x*NV+y;if(x>=0&&y>=0&&x<NU&&y<NV&&C[e]===-1){C[e]=id;st.push(e);}}}Z.push(z);yield;}
  const cid=(u,v)=>{const i=Math.round((u-U0)/G),j=Math.round((v-V0)/G);for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<NU&&y<NV&&C[x*NV+y]>0)return C[x*NV+y];}return 0;};
  for(let n=1;n<=id;n++){const z=Z[n];if(z.c.length<36)continue;/* 1〜2枚だけ離れた田は作らない */const cu=z.c.reduce((s,p)=>s+p[0],0)/z.c.length,cv=z.c.reduce((s,p)=>s+p[1],0)/z.c.length;let bd=1e9,an=0;for(const[,p]of K.RD){const e=kpDP(p,cu,cv);if(e[0]<bd){bd=e[0];const i=clamp(Math.floor(e[1]),4,p.length-6),a=p[i-4],b=p[i+5];an=Math.atan2(b[1]-a[1],b[0]-a[0]);}}
    const c=Math.cos(an),s=Math.sin(an),W=(x,y)=>[cu+x*c-y*s,cv+x*s+y*c];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of z.c){const x=(p[0]-cu)*c+(p[1]-cv)*s,y=-(p[0]-cu)*s+(p[1]-cv)*c;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    const nx=Math.max(1,Math.round((x1-x0)/PU)),ny=Math.max(1,Math.round((y1-y0)/PV)),dx=(x1-x0+8)/nx,dy=(y1-y0+8)/ny,tn=R();
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){yield;/* ふちを5mごとに割り、外へ出た点を真ん中の側へ寄せる */const q=[],cr=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];for(let k=0;k<4;k++){const a=cr[k],b=cr[(k+1)%4],m=6;for(let t=0;t<m;t++)q.push(W(x0-4+(a[0]+(b[0]-a[0])*t/m)*dx,y0-4+(a[1]+(b[1]-a[1])*t/m)*dy));}
      const in1=p=>f(p[0],p[1])>0&&cid(p[0],p[1])===n;let m=[0,0],mc=0;for(let a=.1;a<1;a+=.2)for(let b=.1;b<1;b+=.2){const p=W(x0-4+(i+a)*dx,y0-4+(j+b)*dy);if(in1(p)){m[0]+=p[0];m[1]+=p[1];mc++;}}if(mc<5)continue;m=[m[0]/mc,m[1]/mc];if(!in1(m))continue;
      let P=q.map(p=>{if(in1(p))return p;let a=0,b=1;for(let k=0;k<12;k++){const t=(a+b)/2;in1([m[0]+(p[0]-m[0])*t,m[1]+(p[1]-m[1])*t])?a=t:b=t;}return[m[0]+(p[0]-m[0])*a,m[1]+(p[1]-m[1])*a];});
      for(let go=1;go;){go=0;for(let k=0;k<P.length&&P.length>4;k++){const a=P[(k+P.length-1)%P.length],b=P[k],e=P[(k+1)%P.length],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1;if(Math.abs((e[0]-a[0])*(b[1]-a[1])-(e[1]-a[1])*(b[0]-a[0]))/l<.7){P.splice(k,1);go=1;break;}}}
      let A=0;for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];}if(Math.abs(A)/2<170||m[0]>1560&&m[1]<2700&&kelSD(m[0],m[1])<45&&kpCD(m[0],m[1])<45)continue;/* 後ろは、岸の道の湖側に1枚だけ残る田 */
      const r=R(),g=clamp(.5+fbm(m[0]/170,m[1]/170,2503,2)*.8+(r-.5)*.95,0,1);let k=g<.24?0:g<.42?1:g<.76?2:g<.93?3:4;const rd=kfRD(m[0],m[1]);if(rd<34&&KFZ.V.some(e=>Math.hypot(m[0]-e[0],m[1]-e[1])<e[2])&&R()<.62)k=5;
      O.push({q:P,m,y:kfBase(m[0],m[1],kelSD(m[0],m[1])),k,r,an,id:n,A:Math.abs(A)/2});}}
  KPL.fz=id;return KPL.FC=O;}
// 家の庭：前の集落の家を、道ぞいの区画にまとめて建て直す
function* kfHousesG(R,add){for(const c of yield*kfCellsG()){if(c.k!==5)continue;const L=[],ca=Math.cos(c.an),sa=Math.sin(c.an);for(let t=0;t<26&&L.length<6;t++){yield;const a=(R()-.5)*34,b=(R()-.5)*26,u=c.m[0]+a*ca-b*sa,v=c.m[1]+a*sa+b*ca,[kt,d,w,h]=kelPick(R,0);if(L.some(q=>Math.hypot(q[0]-u,q[1]-v)<(q[2]+Math.max(d,w))*.62+1.2)||kpRect(u,v,c.an,d+2,w+2,(x,y)=>!kpIn(c.q,x,y)))continue;if(yield*add(u,v,d,w,c.an,h,KHC[Math.floor(R()*4)],kt))L.push([u,v,Math.max(d,w)]);}}}
// 荒野のわだちの道を、囲いの中では通る道（KFZ.D）に合わせる。街の座標が決まる前に読まれるので、ケルの場所はここに書いておく
function kfTrail(P){const X=35193,Z=33713,a=-.98877,b=.14943,L=(x,z)=>[(x-X)*a-(z-Z)*b,(x-X)*b+(z-Z)*a],O=[];let hit=0;for(let i=0;i+1<P.length;i+=2){const[u,v]=L(P[i],P[i+1]);if(u>600&&u<1610&&Math.abs(v-3080)<290&&P.length>300){if(!hit){hit=1;const up=i>1&&L(P[i-2],P[i-1])[0]<600,D=up?KFZ.D:[...KFZ.D].reverse();for(const q of D)O.push(X+q[0]*a+q[1]*b,Z-q[0]*b+q[1]*a);}continue;}O.push(P[i],P[i+1]);}return hit?O:P;}
/* ================= 水田の形 =================
   kelTownG（js/kel-town.js）から呼ぶ。t は同じ道具。広い面は air（浮き止めの相手にしない）、細かい物は near（近くだけ描く） */
function* kfParts(t,c){const{R,W,face,mix,mul,obox,gh,set,near,air,wet}=t,K=kpGrid(),dn=p=>[p[0],-900,p[1]],GR='#75883f',ER='#9a7f56',CY=Math.atan2(SKL.A[1],SKL.A[0]),FP=KPL.FP=[],/* 稲と木は、家を並べる段（map.js の hsBegin のあと）で立てる */FC=yield*kfCellsG();
  const wf=(v,col,ref)=>{wet(1);face(v,col,ref);wet(0);};
  set(1);air(2);/* 2＝鉱脈のまわりや道の下の面を外す仕組みにも、残させる */
  // 鉱脈の作業場の物（ずり山・機械・岩）が立つ所は、田にしないで土の置き場にする
  {const OB=[];for(const e of MAP.sites||[]){const l=kelL(e.x,e.z);if(l[0]>-100&&l[0]<1780&&l[1]>1150&&l[1]<3420)for(const o of siteLay(e).obs||[]){const m=kelL(o.x,o.z);OB.push([m[0],m[1],o.r||2]);}}for(const p of FC){yield;if(p.k!==5&&OB.some(o=>Math.hypot(o[0]-p.m[0],o[1]-p.m[1])<40&&(kpIn(p.q,o[0],o[1])||p.q.some(q=>Math.hypot(q[0]-o[0],q[1]-o[1])<o[2]))))p.k=5;}}
  for(const p of FC){yield;const q=p.q,n=q.length,m=p.m,y0=W+p.y,y1=y0+.36,rf=[m[0],y0-60,m[1]],yard=p.k===5;
    // 畔：外のふち（道と土の高さへ下りる斜面）・上の面・内がわ
    const nm=[];for(let i=0;i<n;i++){const a=q[(i+n-1)%n],b=q[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let x=-(b[1]-a[1])/l,y=(b[0]-a[0])/l;if(x*(m[0]-q[i][0])+y*(m[1]-q[i][1])<0){x=-x;y=-y;}nm.push([x,y]);}
    const O=q.map((a,i)=>[a[0]+nm[i][0]*.1,a[1]+nm[i][1]*.1]),I=q.map((a,i)=>[a[0]+nm[i][0]*1.15,a[1]+nm[i][1]*1.15]),bk=mix(ER,GR,.45+p.r*.45),top=yard?mix('#c2a878','#cfb98a',p.r):mix(GR,'#9aa75c',p.r);
    const col=yard?mix('#c4aa7c','#d2bd92',p.r):p.k===0?mix('#4f878e','#74a6a8',p.r):p.k===1?mix('#5d8c7e','#7aa07e',p.r):p.k===2?mix('#5f9444','#79a94e',p.r):p.k===3?mix('#c4a44c','#d2b45e',p.r):mix('#6b5238','#7c6244',p.r);
    (p.k<2?wf:face)(I.map(a=>[a[0],yard?y1:y0,a[1]]),col,rf);
    for(let i=0;i<n;i++){const j=(i+1)%n,a=O[i],b=O[j],A=I[i],B=I[j],e=-1.0;face([[a[0],y1,a[1]],[b[0],y1,b[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],top,rf);
      face([[a[0],y1,a[1]],[b[0],y1,b[1]],[b[0]+nm[j][0]*e,y1-1.5,b[1]+nm[j][1]*e],[a[0]+nm[i][0]*e,y1-1.5,a[1]+nm[i][1]*e]],bk,[m[0],y0-3,m[1]]);
      if(!yard){near(1);face([[A[0],y1,A[1]],[B[0],y1,B[1]],[B[0],y0,B[1]],[A[0],y0,A[1]]],mul(bk,.8),[(a[0]+b[0])/2,y0,(a[1]+b[1])/2]);near(0);}}
    const ca=Math.cos(p.an),sa=Math.sin(p.an),at=(a,b)=>[m[0]+a*ca-b*sa,m[1]+a*sa+b*ca],inn=(a,b)=>kpIn(I,...at(a,b));
    // 植えたばかりの苗の列・すき起こした土のうね
    if(p.k===1||p.k===4){near(1);const g=p.k===1?2.6:3.4;for(let b=-20;b<=20;b+=g){let s=null;for(let a=-30;a<=30;a+=3){const k=inn(a,b)&&a<30;if(k&&s===null)s=a;if(!k&&s!==null){if(a-3-s>5){const A=at(s,b-.4),B=at(a-3,b-.4),C=at(a-3,b+.4),D=at(s,b+.4);face([A,B,C,D].map(v=>[v[0],y0+.06,v[1]]),p.k===1?'#5f8f46':mix('#5a4430','#86694a',R()),dn(m));}s=null;}}}near(0);}
    // 稲：近くだけ立体（チャルカムの水田と同じ束）
    if(p.k===2||p.k===3)for(const a of[-12.4,0,12.4])for(const b of[-6.2,6.2]){if(![[-5,-5],[5,-5],[5,5],[-5,5]].every(e=>inn(a+e[0],b+e[1])))continue;const v=at(a,b),w=kelW(v[0],0,v[1]);FP.push(()=>hsAdd(c,'tree',w[0],c.h+y0,w[2],CY+p.an,2.8,2.8,1,c.h+y0-.3,'#ffffff',-(2048*4096+2048),(p.r*71+a*.37+b*.71+99)%1,7+8*(p.k===2?0:1)));}
    // 刈り取った稲の山・田の水口
    if(p.k===3&&p.r<.5){near(1);for(let i=0;i<3;i++){const v=at(-9+i*9,(R()-.5)*8);if(!kpIn(I,...v))continue;const s=1.1,N=6;for(let k=0;k<N;k++){const a0=k/N*6.2832,a1=(k+1)/N*6.2832;face([[v[0]+Math.cos(a0)*s,y0,v[1]+Math.sin(a0)*s],[v[0]+Math.cos(a1)*s,y0,v[1]+Math.sin(a1)*s],[v[0],y0+2.3,v[1]]],mul('#d8bc6c',.86+.05*k),[v[0],y0,v[1]]);}}near(0);}}
  // ---- 水路：広い農道のかたわらを流れる、石で縁どった細い水路。川と湧き水の水を田へ配る ----
  for(const[w,P0]of K.RD.slice(1)){if(w<8)continue;const P=stSample(P0,5,1),o0=w/2+2.7,o1=o0+1.7,nr=P.map((_,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l];}),
      L=P.map((p,i)=>{const at=o=>[p[0]+nr[i][0]*o,p[1]+nr[i][1]*o],c=at((o0+o1)/2);return{at,y:W+kfBase(p[0],p[1],kelSD(p[0],p[1]))+.42,ok:kfRD(c[0],c[1])>(o0+o1)/2+(10-w)/2-.45&&kelSD(...c)>24&&kpCD(...c)>10&&kpED(...c)>22&&kfRV(...c)>19&&kfX(...c)>0&&kfIn(...c)&&!kbOver(...c,1)};});
    for(let i=0,k=0;i<=P.length;i++)if(i===P.length||!L[i].ok){if(i-k<5)for(let e=k;e<i;e++)L[e].ok=false;k=i+1;}/* 20mより短い切れはしは作らない */
    for(let i=0;i+1<P.length;i++){yield;const a=L[i],b=L[i+1];if(!a.ok||!b.ok)continue;const f=(o,h)=>{const p=a.at(o);return[p[0],a.y+h,p[1]];},g=(o,h)=>{const p=b.at(o);return[p[0],b.y+h,p[1]];},s=(o,h,q,k,cl,rf,F=face)=>F([f(o,h),g(o,h),g(q,k),f(q,k)],cl,rf),d=dn(P[i]);
      s(o0,-.05,o1,-.05,'#5fa0a6',d,wf);const st=mul('#b9ab8c',.92+.12*R());s(o0-.4,.2,o0,.2,st,d);s(o1,.2,o1+.4,.2,st,d);s(o1+.4,.2,o1+.7,-1.9,mul(st,.8),f(o0,-.5));near(1);s(o0,.2,o0,-.05,mul(st,.7),f(o1,0));s(o1,.2,o1,-.05,mul(st,.7),f(o0,0));near(0);
      if(i%9===4){/* 水門 */near(1);const p=a.at((o0+o1)/2),an=Math.atan2(nr[i][1],nr[i][0]);obox(p[0],p[1],an,1.7,.22,a.y-.6,a.y+.9,'#8a4f36');for(const e of[-1.05,1.05]){const q=a.at((o0+o1)/2+e);obox(q[0],q[1],an,.32,.4,a.y-.8,a.y+1.7,'#8a7a5c');}near(0);}}}
  air(0);set(0);
  // ---- 農道 ----
  kfNet();yield*kpUseG(KFN,()=>lhDraw((v,col,ref)=>{/* 橋の下になる所は作らない */let a=0,b=0;for(const p of v){a+=p[0];b+=p[2];}if(!kbOver(a/v.length,b/v.length,1))face(v,col,ref);},gh,R,0,0));
  // ---- 川岸の石積み（盛り土が川で切れる所）----
  for(const[E,k]of[[K.E1,K.E1.length-1],[K.E2,0]]){const p=E[k],q=E[k?k-4:4],l=Math.hypot(p[0]-q[0],p[1]-q[1]),x=(p[0]-q[0])/l,z=(p[1]-q[1])/l,an=Math.atan2(z,x);for(const s of[-1,1]){const u=p[0]-x*3-z*s*5,v=p[1]-z*3+x*s*5,y=gh(u,v);obox(u,v,an,4.4,4.4,y-3,y+3.6,'#dccca6','#efe4c6');obox(u,v,an,5.1,5.1,y+2.2,y+2.9,'#c6b388');}}
  // ---- 道ばたの木 ----
  for(const[w,P0]of K.RD.slice(1)){const P=stSample(P0,26,1);for(let i=1;i+1<P.length;i++){yield;if(R()<.62)continue;const a=P[i-1],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=-(w/2+3.4),u=P[i][0]-(b[1]-a[1])/l*o,v=P[i][1]+(b[0]-a[0])/l*o;if(kfRD(u,v)<w/2+(10-w)/2+3||kpCD(u,v)<11||kpED(u,v)<24||kfRV(u,v)<22||kbOver(u,v,7))continue;const e=kelW(u,0,v);const k=R()<.6?0:1,sz=.7+R()*.4,sd=R();FP.push(()=>hsTree(c,k,e[0],e[2],sz,sd,{dp:3}));}}}
