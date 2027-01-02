/* 地形と描写（作者の指示 2026-12-19「今の地形や描写のクオリティアップをして、イラストに遜色ないものに」）
   ・地面を4つの輪で描く：近くは細かく、遠くは粗く、クレーターの端まで本物の形で続く（前は約450mより先がべた塗りだった）
   ・地面の模様は画素ごとに描く：砂の風紋・小石・ひび割れ・塩の縁・崖の地層・道の轍
   ・日の光は世界の向きで決まり、時刻で動く。地形・岩・街・残骸・車両の影が落ち、すき間や谷は暗くなる
   ・霧の先の街や残骸は、遠くの地面の上に立つ絵の板として描く（手前の丘に隠れる）
   js/game.js のあとに読む。描くのは運転中だけ（歩行試験の試験場では、近くの地面だけ） */
const LAND={G:[],bad:false,dirty:0,ms:5,M:null,shk:0,amb:[0.4,0.43,0.52],sc:[1.2,1.05,0.8],air:[9500,1,0,0],sun:[0.5,0.8,0.3]};
const LDR=[{S:4,R:448,Q:16},{S:24,R:1536,Q:8},{S:96,R:6144,Q:8},{S:384,R:29952,Q:0},{S:192,R:29952,Q:0}],LVS=20,LBS=10,LDM=3; // LVS＝点1つの数（場所3・向き3・色3・種類4・道2・街1・道の大きさなど4）
const landOn=()=>!LAND.bad&&DRIVE.on&&!THUMBING;
const landTC=()=>typeof TC!=='undefined'&&!!TC.on;
/* ---------- 地面の点を調べる ---------- */
function ldRing(i){const c=LDR[i],g={i,S:c.S,R:c.R,Q:c.Q};ldAlloc(g);return g;}
function ldAlloc(g){const N=g.N=Math.round(g.R*2/g.S),M=g.M=N+1+LDM*2,n=M*M;Object.assign(g,{KX:new Int32Array(n).fill(-1e9),KZ:new Int32Array(n).fill(-1e9),st:new Uint8Array(n),fl:new Uint8Array(n),H:new Float32Array(n),T:new Uint8Array(n),B:new Float32Array(n*LBS),V:new Float32Array(n*LVS),pend:null,cx:null,cz:null,live:null});
  if(g.ibo){gl.deleteBuffer(g.ibo);g.ibo=null;}g.I=null;g.n=0;}
const ldIx=(g,i,j)=>{const M=g.M;let a=i%M,b=j%M;if(a<0)a+=M;if(b<0)b+=M;return b*M+a;};
function ldSample(g,i,j,q){const x=i*g.S,z=j*g.S;const tc=LAND.tc&&typeof TC!=='undefined';if(tc)TC.low=!!TC.loc;TERDRAW=true;let h=groundH(x,z),t=surfAt(x,z);TERDRAW=false;if(tc)TC.low=false;if(g.i){const ls=lakeSDw(x,z);if(ls<-4){const W=chkSDw(x,z)<-4?CHL.W:SKL.W;h=ls<-14?W-9:Math.max(h,W-9);t=255;}}else if(!tc&&lakeSDw(x,z)<-4){const W=chkSDw(x,z)<-4?CHL.W:SKL.W;if(h<W-.2){t=255;h=Math.max(h,W-9);}}/* 湖の面ができるまでの間、足もとの底が砂地に見えないように */ /* 湖の面（街の形）より必ず下に敷く。同じ高さだと、ふちがぎざぎざに入り乱れる */if(g.i&&g.S<200)h=ctLow(x,z,g.S,dtLow(x,z,g.S,rvLow(x,z,g.S,h)-drnLow(x,z)));else if(!g.i)h=dtSink(x,z,rvSink(x,z,h));if(KFL.on&&!tc)h=kflSink(x,z,h,g.S);if(LUM.c)h-=lumSink(x,z);g.H[q]=h;g.T[q]=t;g.KX[q]=i;g.KZ[q]=j;g.st[q]=2;
  const w=bioW(x,z),b=q*LBS,bio=t===SURF_RIVER||t===SURF_DSOFT||t===SURF_BIO.dune||t===SURF_BIO.rock||t===SURF_BIO.crack||t===SURF_BIO.salt;let s=t===1?0.8:w.dune,r=t===2?0.9:t===6?1:w.rock,c=w.crack,a=w.salt;
  if(t>6&&!bio){s*=0.5;a*=0.3;c*=0.4;}if(t===0&&!s)s=0.25;if(t===SURF_RIVER)s=Math.max(s,0.6);if(t===255){s=c=a=0;r=.95;}if(c>0.02)for(const e of MAP.cities){const r=Math.hypot(x-e.x,z-e.z);if(r<e.r*1.5){c*=0.22+0.78*smooth01((r-e.r*1.05)/(e.r*0.45));break;}}
  {const e=kpSoil(x,z,t);if(e){const k=e[5];s=lerp(s,e[1],k);r=lerp(r,e[2],k);c=lerp(c,e[3],k);a=lerp(a,e[4],k);}}/* ケルのまわりは、種類の境をなめらかに混ぜる（js/kel-plan.js） */
  {const w=rvDamp(x,z);if(w){s*=1-.85*w;c*=1-.9*w;r=Math.max(r*(1-.3*w),.35*w);}}/* 川のほとりは、風紋とひび割れを出さない */
  if(CHL.c&&(s>0.05||c>0.05||r>0.05)&&chkField(x,z)){c*=0.15;s*=0.12;r*=0.3;}/* 畑は砂の色と風紋を重ねない（砂に染まって、畑の緑が消えて見えたため） */{const w=chzStain(x,z);if(w){const k=1-w[1]*0.95;s*=k;c*=k*0.4;r=r*k+0.95*w[1];}}{const w=ctSoil(x,z);if(w){s=lerp(s,.34,w);c*=1-w;a*=1-w;r=lerp(r,.62,w);}}/* 中心部の黒い砂 */if(lumStain(x,z)){s=0;c*=.2;a=0;r=.95;}/* ルーメの穴の壁と底も同じ（橙の砂が、壁の前と街の床にまだらに見えた） */{const w=drnStain(x,z);if(w){s*=1-w;c*=1-w;a*=1-w;r=lerp(r,.95,w);}}/* ドレンの白い土塁と台の上も同じ（砂の色がかぶさって白く見えなかったため） *//* チャルカムの街の中は踏み固めた、石まじりの土。r（石）を上げると、映画の風景でかぶさる砂がのらない */g.B[b]=s;g.B[b+1]=r;g.B[b+2]=c;g.B[b+3]=a;const d=tlvUnder(x,z)?100:Math.min(100,roadDist(x,z));g.B[b+4]=d*RDS;g.B[b+5]=d;g.B[b+6]=d<100?RDK:0;g.B[b+7]=RDA;const e=Math.min(100,trailDist(x,z));g.B[b+8]=e*TRS1;g.B[b+9]=e;}
// 地面の色（場所の種類・遺跡の土・急な斜面の岩）
function ldCol(x,z,t,h,ny,S){if(t===255){const d=clamp(-lakeSDw(x,z)/500,0,1);return lerp3([0.40,0.60,0.58],[0.13,0.33,0.42],d);}let base=SURF[t].col;const own=ARC.s&&t>=ARHOLE-4&&t<=ARHOLE,trs=TRS.s&&(t===TRSURF||t===TRSURF+1);
  if(own){const l=arcL(x,z);base=arcCol(l[0],l[1]);}
  else if(trs){const l=trsL(x,z);base=trsCol(l[0],l[1]);}
  else{if(t===3)base=SURF[0].col;if(t===0||t===3)base=lerp3(base,[214,172,112],0.35);if(t===SURF_DSOFT||t===SURF_BIO.dune||t===1)base=[226,184,118];
    if(MG&&S<=24||MG&&t===SURF_DSOFT){const m=mgW(x,z)*mgA(2,x,z);if(m>0.02&&t!==4){const q=(mgA(3,x,z)-0.5)*2,k=smooth01(Math.abs(q)*1.3)*m;base=lerp3(base,q>0?[244,210,150]:[164,112,76],k*(q>0?0.65:0.8)*(t===3?0.5:1));}} // 砂丘の高い所は明るい砂、間の低い所は赤茶の固い地面（形が見えるように。作者が選択 2026-12-22）
    if(MG&&t===SURF_RIVER&&S<=24&&mgW(x,z)>0.5){const b=smooth01((fbm(x/46,z/46,1211,3)-0.02)/0.16);base=lerp3([134,98,78],[204,178,146],b*0.75);} // 川の跡の底：暗い川砂と、明るい砂利の州
    // 山稜：下のすそ野は崩れて積もった明るい土、急な所と尾根は暗い岩。高い所へ少しずつ変わる（2026-12-22）
    if(MG&&t===6){const cr=crtR(x,z),n=fbm(x/260,z/260,1225,3),k=smooth01((cr-22150)/1300+n*0.55+(0.93-ny)*2.2);base=lerp3([192,150,106],lerp3([146,112,86],[116,90,74],smooth01((h-1150)/450+n*0.5)),k);}
    // 街の中の土の色は、ふちへ向かってまわりの砂へなじませる（丸い境目を見せない）
    if(t===4){const q=cityOf(x,z);if(q)base=lerp3([191,150,102],base,smooth01((q.r-Math.hypot(x-q.x,z-q.z))/(q.r*0.45)+fbm(x/130,z/130,917,3)*0.7));}
    // 検問所：防壁のまわりの赤い土と、街の砂を、まっすぐな境目なしに混ぜる
    if(SKP.c&&SKP.W!=null&&t!==3){const l=skpL(x,z),u=l[0],v=l[1];if(Math.abs(u)<1400&&v>-2000&&v<1700){const n=fbm(x/150,z/150,919,3),dw=skpWallD(u,v),H=SKZ.H,dh=Math.hypot(u-H[0],v-H[1]),k=Math.max(1-smooth01((dw-190+n*190)/330),1-smooth01((dh-H[2]*0.75+n*60)/130)),e=Math.min(1400-Math.abs(u),v+2000,1700-v),q=lerp3(lerp3([199,158,108],[214,180,128],smooth01((-u-180+n*260)/420)),[186,116,80],k*0.8);base=lerp3(base,q,smooth01(e/260));}}
    if(TAL.c){const tk=1-smooth01((Math.hypot(x-TAL.c.x,z-TAL.c.z)-1900)/700);if(tk>0)base=lerp3(base,[206,152,100],tk*0.9);}}
  // チャルカムの湖のまわり：岸に近いほど草の緑が混ざる
  if(CHL.c&&Math.hypot(x-CHL.c.x,z-CHL.c.z)<6200){const sd=lakeSDw(x,z);if(sd>0&&sd<900){const k=(1-sd/900)*clamp(0.55+fbm(x/90,z/90,913,3)*1.5,0,1);base=lerp3(base,[134,146,78],k*0.75);}}
  {const e=kpSoil(x,z,t);if(e)base=lerp3(base,e[0],e[5]);}
  if(t!==3)base=rvTint(x,z,base); // 川のほとり（js/river.js）
  base=ctCol(x,z,base,h,ny); // 中心部の黒い砂（js/center.js）
  if(GRN.c)base=garCol(x,z,base);if(KLZ.c)base=klzCol(x,z,base);if(DRN.c)base=drnCol(x,z,base); // クラーゾの穴の暗い底と、赤い土
  {const f=chkField(x,z)||(S>24?null:gpAt(x,z)); /* 泉や広場の色は、粗い輪（96m以上）では使わない（1点が大きな帯に広がるため） */if(f)return(S>24&&f[2]?lerp3(base,lerp3(f[0],[116,140,66],0.6),f[1]*0.8)/* チャルカムの畑は大きくまとまっているので、遠くは平均の緑で見せる */:lerp3(base,f[0],Math.min(1,f[1])*(S>24?0.28:1))).map(c=>c/255);}
  if(MAP.mkg){const sl=rkSoil(x,z);if(sl)base=lerp3(base,sl[0],sl[1]);}
  let v=1+fbm(x/420,z/420,331,2)*0.09;
  if(!own&&!trs&&!ctSoil(x,z)&&t!==SURF_DSOFT&&t!==SURF_BIO.dune&&ny<0.9&&(t!==SURF_BIO.salt||ny<0.75)){const k=clamp((0.9-ny)/0.24,0,1);base=lerp3(base,[158,112,78],k*0.75);}
  if(KLZ.c)base=klzInk(x,z,base);
  if(x<0||z<0||x>MAPS||z>MAPS)v*=0.75;return[base[0]/255*v,base[1]/255*v,base[2]/255*v];}
const LDC8=[[LDM,0],[-LDM,0],[0,LDM],[0,-LDM],[2,2],[-2,2],[2,-2],[-2,-2]];
function ldFinal(g,i,j,q){const S=g.S,h=g.H[q],x=i*S,z=j*S,o=q*LVS,V=g.V,at=(a,b)=>{const p=ldIx(g,a,b);return g.st[p]>=1&&g.KX[p]===a&&g.KZ[p]===b?g.H[p]:h;};
  let nx=-(at(i+1,j)-at(i-1,j))/(2*S),nz=-(at(i,j+1)-at(i,j-1))/(2*S);const l=Math.hypot(nx,1,nz);nx/=l;nz/=l;const ny=1/l;
  let cv=0;for(const e of LDC8)cv+=at(i+e[0],j+e[1])-h;cv/=8*S*LDM; // ＋は谷、−は尾根
  const C=ldCol(x,z,g.T[q],h,ny,S),k=clamp(1-cv*(g.i?1.5:1.9),0.62,1.2);
  V[o]=x;V[o+1]=h;V[o+2]=z;V[o+3]=nx;V[o+4]=ny;V[o+5]=nz;V[o+6]=C[0]*k;V[o+7]=C[1]*k;V[o+8]=C[2]*k;for(let e=0;e<6;e++)V[o+9+e]=g.B[q*LBS+e];V[o+15]=ldTown(x,z);for(let e=0;e<4;e++)V[o+16+e]=g.B[q*LBS+6+e];}
// 街や遺跡の形に入っている地面の所では、遠い地面を下へ沈める（街ごとの番号＋1。0＝なし）
const LTM=new Map();
function ldTown(x,z){for(const[n,m]of LTM){const i=Math.floor((x-m.x)/m.s),j=Math.floor((z-m.z)/m.s);if(i>=0&&j>=0&&i<m.n&&j<m.n&&m.a[j*m.n+i])return n+1;}return 0;}
// 街の粗い地面を、となりの面とならしてなめらかに見せる
function* ldSmooth(parts,arc){const M=new Map(),key=q=>Math.round(q[0]*4)*8388608+Math.round(q[2]*4),G=[];for(const p of parts)for(const f of p.faces){yield;if(f.gd&&!f.vn){const v=f.v;let a=0,b=0,c=0;for(let i=1;i+1<v.length;i++){const u=[v[i][0]-v[0][0],v[i][1]-v[0][1],v[i][2]-v[0][2]],w=[v[i+1][0]-v[0][0],v[i+1][1]-v[0][1],v[i+1][2]-v[0][2]];a+=u[1]*w[2]-u[2]*w[1];b+=u[2]*w[0]-u[0]*w[2];c+=u[0]*w[1]-u[1]*w[0];}if(b<0){a=-a;b=-b;c=-c;}const A=Math.hypot(a,b,c)||1;G.push(f);for(const q of v){const k=key(q);let m=M.get(k);if(!m)M.set(k,m=[0,0,0,0,0,0,0]);m[0]+=a;m[1]+=b;m[2]+=c;m[3]+=f.c[0]*A;m[4]+=f.c[1]*A;m[5]+=f.c[2]*A;m[6]+=A;}}}
  for(const m of M.values()){yield;const l=Math.hypot(m[0],m[1],m[2])||1;m[0]/=l;m[1]/=l;m[2]/=l;const s=255*m[6];m[3]/=s;m[4]/=s;m[5]/=s;}
  // 色は、まわりの地面の色へ寄せる（近くの細かい地面との境目が目立たないように）
  const D=new Set();for(const f of G){yield;for(const q of f.v){yield;const k=key(q);if(D.has(k))continue;D.add(k);const m=M.get(k);if(SKL.c&&SKL.W!=null)m[7]=kelBeachW(q[0],q[2]);/* 塩の浜の濃さ */if(arc===2||m[7]){/* ガルナ：崖と山脈の色がひと続きに見えるよう、細かい地面と同じ決め方の色 */const o=TERDRAW;TERDRAW=true;const c=ldCol(q[0],q[2],surfAt(q[0],q[2]),q[1],m[1],4);TERDRAW=o;m[3]=c[0];m[4]=c[1];m[5]=c[2];continue;}if(arc){/* アルコは、近くの細かい地面と同じ決め方の色をそのまま使う（しま模様を、ならしてぼかさない） */const l=arcL(q[0],q[2]);if(Math.hypot(l[0],l[1])>ARZ.H+4){const o=TERDRAW;TERDRAW=true;const c=ldCol(q[0],q[2],surfAt(q[0],q[2]),q[1],m[1],4);TERDRAW=o;m[3]=c[0];m[4]=c[1];m[5]=c[2];continue;}}for(const i of[1,2]){const g=LAND.G[i],a=Math.round(q[0]/g.S),b=Math.round(q[2]/g.S),e=ldIx(g,a,b);if(!g.live||g.KX[e]!==a||g.KZ[e]!==b||!g.st[e])continue;if(g.T[e]!==4&&g.T[e]!==255)for(let c=0;c<3;c++)m[3+c]=lerp(m[3+c],g.V[e*LVS+6+c]||m[3+c],0.65);break;}}}
  for(const f of G){yield;f.vn=f.v.map(q=>M.get(key(q)));}}
function* ldTownMask(n,c,parts){(yield*ldSmooth(parts,c===GRN.c?2:!!ARC.s&&Math.hypot(c.x-ARC.s.x,c.z-ARC.s.z)<5));let R=0;for(const p of parts)for(const f of p.faces){yield;if(f.gd)for(const q of f.v)R=Math.max(R,Math.abs(q[0]-c.x),Math.abs(q[2]-c.z));}if(!R)return;const s=40,N=Math.ceil(R*2/s)+2,x0=c.x-N*s/2,z0=c.z-N*s/2,A=new Uint8Array(N*N);
  for(const p of parts)for(const f of p.faces){yield;if(!f.gd)continue;const v=f.v;for(let t=1;t+1<v.length;t++){const a=v[0],b=v[t],d=v[t+1],m=Math.max(1,Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[2]-a[2]),Math.hypot(d[0]-a[0],d[2]-a[2]))/(s*0.45)));
    for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const u=i/m,w=j/m,x=a[0]+(b[0]-a[0])*u+(d[0]-a[0])*w,z=a[2]+(b[2]-a[2])*u+(d[2]-a[2])*w,X=Math.floor((x-x0)/s),Z=Math.floor((z-z0)/s);if(X>=0&&Z>=0&&X<N&&Z<N)A[Z*N+X]=1;}}}
  // 面を外した所のまわり約200mは沈めない（遠い地面の点は96mおきなので、沈んだ点に引っぱられて暗い穴が開くため。2026-12-23）
  const NS=new Uint8Array(N*N);for(const v of c.TRM||[]){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of v){yield;a0=Math.min(a0,q[0]);a1=Math.max(a1,q[0]);b0=Math.min(b0,q[2]);b1=Math.max(b1,q[2]);}for(let j=Math.max(0,Math.floor((b0-z0)/s)-5);j<=Math.min(N-1,Math.floor((b1-z0)/s)+5);j++)for(let i=Math.max(0,Math.floor((a0-x0)/s)-5);i<=Math.min(N-1,Math.floor((a1-x0)/s)+5);i++)NS[j*N+i]=1;}c.TRM=null;
  const B=new Uint8Array(N*N);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){yield;let ok=1-NS[j*N+i];for(let a=-3;a<=3&&ok;a++)for(let b=-3;b<=3;b++)if(!(j+a>=0&&j+a<N&&i+b>=0&&i+b<N&&A[(j+a)*N+i+b]))/* 粗い面のふちから120m以上内側だけ沈める */{ok=0;break;}B[j*N+i]=ok;}
  return{x:x0,z:z0,s,n:N,a:B};}
// 街の下の遠い地面を沈める（m＝ldTownMask の結果、null なら元に戻す）。街の形が見える瞬間に呼ぶ（先に沈めると、街が出るまで穴が見える）
function ldTownSet(n,m){if(m)LTM.set(n,m);else if(!LTM.delete(n))return;for(const g of LAND.G){if(!g.live)continue;for(let q=0;q<g.st.length;q++)if(g.st[q]===3)g.V[q*LVS+15]=ldTown(g.KX[q]*g.S,g.KZ[q]*g.S);if(g.i===4)g.up=1;else if(!g.pend&&g.live[0]===g.cx*g.S&&g.live[1]===g.cz*g.S)ldUpload(g);}}
/* ---------- 輪の中心を動かし、足りない点を少しずつ調べる ---------- */
function ldRecenter(g){let ci,cj;if(!g.Q){ci=Math.round(CRT.cx/g.S);cj=Math.round(CRT.cz/g.S);}else{const q=g.Q*g.S;ci=Math.round(VEH.x/q)*g.Q;cj=Math.round(VEH.z/q)*g.Q;}
  if(g.cx===ci&&g.cz===cj)return;if(g.cx!=null&&g.Q&&Math.max(Math.abs(VEH.x-g.cx*g.S),Math.abs(VEH.z-g.cz*g.S))<g.Q*g.S*0.8)return;
  if(g.mk>0&&g.P)ldMark(g,g.P.slice(g.mk));/* 印付けの途中で動いたら、残りを先に済ませる */g.mk=0;g.cx=ci;g.cz=cj;const h=g.N/2+LDM,P=[];for(let j=cj-h;j<=cj+h;j++)for(let i=ci-h;i<=ci+h;i++){const q=ldIx(g,i,j);if(g.KX[q]!==i||g.KZ[q]!==j||g.st[q]<2)P.push(i,j);}
  const vi=VEH.x/g.S,vj=VEH.z/g.S,n=P.length/2,O=new Float64Array(n);for(let k=0;k<n;k++)O[k]=Math.round(Math.max(Math.abs(P[k*2]-vi),Math.abs(P[k*2+1]-vj)))*1e6+k;O.sort();g.P=P;g.pend=O;g.k=0;g.F=null;}
// まだ調べていない点を、1つ外の輪の面からならした高さで埋める。外の輪とぴったりつながるので、境目に段ができない
// 点の置き場所は使い回しなので、埋めずに描くと、輪の反対側（数百m〜数km先）の古い高さが残っていて、高い壁になる（2026-12-22）
function ldOuter(g,i,j){let o=LAND.G[g.i+1];if(!o||g.i>2||!o.KX)return null;if(g.i===2&&LAND.q>1&&LAND.G[4].live)o=LAND.G[4];const x=i*g.S/o.S,z=j*g.S/o.S,a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;let h=0,s=-1,m=-1;for(let e=0;e<4;e++){const p=a+(e&1),r=b+(e>>1),q=ldIx(o,p,r);if(o.KX[q]!==p||o.KZ[q]!==r||o.st[q]<1)return null;const w=(e&1?u:1-u)*(e>>1?v:1-v);h+=o.H[q]*w;if(w>m){m=w;s=q;}}return[h,o,s];}
// 調べた点との境目では、本物の高さと外の輪の面の差（D）を引きつぎ、ゆるい坂で0にもどす。差をそのまま残すと、そこが切り立った壁になる
function ldFill(g){const h=g.N/2+LDM,M=g.M,n=M*M,i0=g.cx-h,j0=g.cz-h,O=new Array(n),D=new Float32Array(n),A=new Float32Array(n).fill(1e9),Q=new Int32Array(n);let any=0;
  for(let b=0;b<M;b++)for(let a=0;a<M;a++){const i=i0+a,j=j0+b,q=ldIx(g,i,j),k=b*M+a,ok=g.KX[q]===i&&g.KZ[q]===j&&(g.st[q]>=2||g.st[q]===1&&!g.fl[q]);Q[k]=q;if(ok){const r=ldOuter(g,i,j);A[k]=0;D[k]=r?g.H[q]-r[0]:0;continue;}const r=ldOuter(g,i,j);if(!r){ldSample(g,i,j,q);g.fl[q]=0;A[k]=0;continue;}O[k]=r;any=1;}
  if(!any)return;const t=(k,p,w)=>{if(A[p]+w<A[k]){A[k]=A[p]+w;D[k]=D[p];}};
  for(let b=0;b<M;b++)for(let a=0;a<M;a++){const k=b*M+a;if(a)t(k,k-1,1);if(b){t(k,k-M,1);if(a)t(k,k-M-1,1.414);if(a<M-1)t(k,k-M+1,1.414);}}
  for(let b=M-1;b>=0;b--)for(let a=M-1;a>=0;a--){const k=b*M+a;if(a<M-1)t(k,k+1,1);if(b<M-1){t(k,k+M,1);if(a<M-1)t(k,k+M+1,1.414);if(a)t(k,k+M-1,1.414);}}
  const E=new Float32Array(n);for(let k=0;k<n;k++)E[k]=A[k]>1e8?0:D[k]*(1-smooth01(A[k]*g.S/Math.max(g.S*8,Math.abs(D[k])*4)));
  for(let e=0;e<3;e++)for(const s of[1,M])for(let b=1;b<M-1;b++)for(let a=1;a<M-1;a++){const k=b*M+a;if(O[k])E[k]=(E[k-s]+E[k]*2+E[k+s])/4;}
  for(let k=0;k<n;k++){const r=O[k];if(!r)continue;const q=Q[k],o=r[1],s=r[2];g.H[q]=r[0]+E[k];g.T[q]=o.T[s];for(let e=0;e<LBS;e++)g.B[q*LBS+e]=o.B[s*LBS+e];g.B[q*LBS+4]=g.B[q*LBS+5]=g.B[q*LBS+8]=g.B[q*LBS+9]=100;g.KX[q]=i0+k%M;g.KZ[q]=j0+(k/M|0);g.st[q]=1;g.fl[q]=1;}}
// 粗く先に埋める（初めて・遠くへ飛んだとき）：3つおきに調べ、間はならした値を入れる
function ldCoarse(g){const h=g.N/2+LDM,K=3,i0=g.cx-h,j0=g.cz-h,n=Math.ceil((g.M-1)/K),H=new Float32Array((n+1)*(n+1)),Q=new Int32Array((n+1)*(n+1));
  for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const i=i0+Math.min(g.M-1,a*K),j=j0+Math.min(g.M-1,b*K),q=ldIx(g,i,j);if(g.KX[q]!==i||g.KZ[q]!==j||g.st[q]<2)ldSample(g,i,j,q);g.fl[q]=0;H[b*(n+1)+a]=g.H[q];Q[b*(n+1)+a]=q;}
  for(let b=0;b<g.M;b++)for(let a=0;a<g.M;a++){const i=i0+a,j=j0+b,q=ldIx(g,i,j);if(g.KX[q]===i&&g.KZ[q]===j&&g.st[q]>=2)continue;const A=Math.min(n-1,Math.floor(a/K)),B=Math.min(n-1,Math.floor(b/K)),u=Math.min(1,(a-A*K)/K),v=Math.min(1,(b-B*K)/K),p=B*(n+1)+A,s=Q[p+(u>0.5?1:0)+(v>0.5?n+1:0)];
    g.H[q]=(H[p]*(1-u)+H[p+1]*u)*(1-v)+(H[p+n+1]*(1-u)+H[p+n+2]*u)*v;g.T[q]=g.T[s];for(let e=0;e<4;e++)g.B[q*LBS+e]=g.B[s*LBS+e];g.B[q*LBS+4]=g.B[q*LBS+5]=g.B[q*LBS+8]=g.B[q*LBS+9]=100;g.KX[q]=i;g.KZ[q]=j;g.st[q]=1;g.fl[q]=0;}
  ldFinish(g,true);}
function ldTodo(g){const h=g.N/2,F=[];for(let j=g.cz-h;j<=g.cz+h;j++)for(let i=g.cx-h;i<=g.cx+h;i++)if(g.st[ldIx(g,i,j)]!==3)F.push(i,j);return F;}
function ldFinish(g,all){const h=g.N/2;for(let j=g.cz-h;j<=g.cz+h;j++)for(let i=g.cx-h;i<=g.cx+h;i++){const q=ldIx(g,i,j);if(all||g.st[q]!==3){ldFinal(g,i,j,q);if(g.st[q]===2&&!all)g.st[q]=3;}}ldUpload(g);}
function ldUpload(g,re){/* 外の輪が変わったら、内の輪のふちも合わせ直す（次のコマから1つずつ。re＝合わせ直しなので、さらに内へは伝えない） */if(!re&&g.i&&!LAND.tc){const q=LAND.G[g.i===4?2:g.i-1];if(q.live)q.re=1;}g.re=0;const N=g.N,n=N+1,M=g.M,h=N/2,T=new Float32Array(n*n*LVS),i0=g.cx-h,a=((i0%M)+M)%M,r=Math.min(n,M-a);
  for(let j=0;j<n;j++){const b=ldIx(g,i0,g.cz-h+j);T.set(g.V.subarray(b*LVS,(b+r)*LVS),j*n*LVS);if(r<n){const c=ldIx(g,i0+r,g.cz-h+j);T.set(g.V.subarray(c*LVS,(c+n-r)*LVS),(j*n+r)*LVS);}}
  // 輪のふちは、外の輪の面の高さへ少しずつ寄せる。がけの所では、点の間隔の違いで100m近い段ができ、走ると切り立った壁が出たり消えたりして見えた
  if(g.i<3&&!LAND.tc){const og=LAND.G[g.i+1],vd=Math.min(N/2-Math.abs(VEH.x/g.S-g.cx),N/2-Math.abs(VEH.z/g.S-g.cz)),w=g.prov||og.prov||og.pend?Math.round(clamp(vd-60/g.S,16,N*0.32)):g.i?14:16;/* 外の輪がまだ仮のときは、車両の近くを残して広くゆるく寄せる（狭いと、そこががけになる） */for(let j=0;j<n;j++)for(let i=0;i<n;i++){const e=Math.min(i,j,N-i,N-j);if(e>=w){if(j>=w&&j<=N-w&&i===w)i=N-w;continue;}const r=ldOuter(g,i0+i,g.cz-h+j);if(r){const o=(j*n+i)*LVS+1;T[o]=lerp(r[0],T[o],smooth01(e/w));}}}
  if(!g.vbo){g.vbo=gl.createBuffer();g.vao=gl.createVertexArray();}
  if(!re||!g.ibo){/* ふちの合わせ直しだけなら、三角の並びは前のまま使う */const I=g.I||(g.I=new Uint32Array(N*N*6));let o=0;const B=g.i===4?24:N,K=g.bk=[];for(let bj=0;bj<N;bj+=B)for(let bi=0;bi<N;bi+=B){const o0=o;let y0=1e9,y1=-1e9;for(let j=bj;j<Math.min(N,bj+B);j++)for(let i=bi;i<Math.min(N,bi+B);i++){const p=j*n+i,y=T[p*LVS+1];if(y<y0)y0=y;if(y>y1)y1=y;if(Math.abs(y-T[(p+n+1)*LVS+1])>Math.abs(T[(p+1)*LVS+1]-T[(p+n)*LVS+1])){/* 高さの差が小さい方の対角線で分ける（尾根がぎざぎざにならない） */I[o++]=p;I[o++]=p+n;I[o++]=p+1;I[o++]=p+1;I[o++]=p+n;I[o++]=p+n+1;}else{I[o++]=p;I[o++]=p+n+1;I[o++]=p+1;I[o++]=p;I[o++]=p+n;I[o++]=p+n+1;}}K.push([o0,o-o0,T[(bj*n+bi)*LVS]+B*g.S/2,(y0+y1)/2,T[(bj*n+bi)*LVS+2]+B*g.S/2,Math.hypot(B*g.S*0.75,(y1-y0)/2+g.S)]);}
    gl.bindVertexArray(g.vao);const nw=!g.ibo;if(nw)g.ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);g.n=I.length;
    gl.bindBuffer(gl.ARRAY_BUFFER,g.vbo);if(nw)for(const[nm,s,f]of[['aPos',3,0],['aNor',3,3],['aCol',3,6],['aMat',4,9],['aRd',2,13],['aSk',1,15],['aRe',4,16]]){const l=LAND.PT.a[nm];if(l==null||l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,LVS*4,f*4);}gl.bindVertexArray(null);}
  gl.bindBuffer(gl.ARRAY_BUFFER,g.vbo);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);g.live=[g.cx*g.S,g.cz*g.S,g.R];if(g.i<2&&!re)LAND.dirty=1;
  if(g.i===0){const H=new Float32Array(n*n);for(let k=0;k<n*n;k++)H[k]=T[k*LVS+1];TER.H={H,x0:i0*g.S,z0:(g.cz-h)*g.S,S:g.S,N};}}
// 新しく調べた点のとなりは、向きと色も作り直す
function ldMark(g,P,part){for(let k=0;k<P.length;k+=2)for(let a=-LDM;a<=LDM;a++)for(let b=-LDM;b<=LDM;b++){const i=P[k]+a,j=P[k+1]+b,q=ldIx(g,i,j);if(g.st[q]===3&&g.KX[q]===i&&g.KZ[q]===j)g.st[q]=2;}if(!part)g.P=null;}
function landWork(){const fast=timeScale>=10?2:timeScale>=3?1:0,tc=landTC();
  {const k=tc?TC.kind+(TC.loc?TC.loc.x0:'')+(TC.dk||'')/* 戦闘試験の戦場（js/arena-land.js）。場所を替えたら地面を作り直す */:'';if(LAND.tk!==k){LAND.tk=k;LAND.tc=null;}}if(LAND.tc!==tc){LAND.tc=tc;LAND.first=true;for(const g of LAND.G)ldAlloc(g);}
  if((LAND.fast||0)!==fast){LAND.fast=fast;const g=LAND.G[0];g.S=[4,8,12][fast];g.R=fast===2?648:448;ldAlloc(g);}
  const G=tc?[LAND.G[0]]:LAND.q>1?LAND.G:LAND.G.slice(0,4); /* 5つ目（遠くの山の線を細かくする輪）は、力のある端末だけ。ひまなときに少しずつ調べ、そろったら4つ目と入れ替わる */
  if(LAND.G[4].up&&!G.some(q=>q.pend)){LAND.G[4].up=0;ldUpload(LAND.G[4]);}
  for(let e=G.length-1;e>=0;e--){/* 外の輪から先に用意する（内の輪は、外の輪の面で仮に埋めるため） */const g=G[e];if(g.i===4){if(g.live||!G.some(q=>q.i<4&&q.pend))ldRecenter(g);continue;}ldRecenter(g);if(!g.live||Math.max(Math.abs(g.live[0]-VEH.x),Math.abs(g.live[1]-VEH.z))>g.R*0.75&&g.Q){g.prov=performance.now();ldCoarse(g);}}
  if(!tc){const q=G.find(q=>q.re&&q.live&&!q.pend&&q.i<3);if(q)ldUpload(q,1);}
  const t0=performance.now();let lim=LAND.ms;/* いちばん外の輪、次に車両から遅れている輪、次に近い輪の順。近い輪ばかり調べると、速く走ったとき外の輪が置いていかれる */const ur=g=>g.i===4?-1:g.i===3?9:!g.live?0:(e=>e>0.5?e:0)(Math.max(Math.abs(g.live[0]-VEH.x),Math.abs(g.live[1]-VEH.z))/g.R);for(const g of G.filter(g=>g.pend).sort((a,b)=>ur(b)-ur(a)||a.i-b.i)){if(ur(g)>0.5&&g.i<3)lim=LAND.ms*1.6;const P=g.P,O=g.pend;if(g.prov)lim=LAND.ms*2;while(g.k<O.length&&performance.now()-t0<lim)for(let e=0;e<16&&g.k<O.length;e++){const p=(O[g.k++]%1e6)*2,i=P[p],j=P[p+1];ldSample(g,i,j,ldIx(g,i,j));}
    if(g.k>=O.length){if(!g.F){/* 印付けと拾い出しも、少しずつ進める（1度にすると、iPad で0.2秒ほど止まる） */while(g.P&&g.mk<P.length&&performance.now()-t0<lim){ldMark(g,P.slice(g.mk,g.mk+256),1);g.mk+=256;}if(g.P&&g.mk<P.length)break;if(g.P){g.P=null;g.mk=0;g.tj=-g.N/2;g.tf=[];}const h=g.N/2;while(g.tj<=h&&performance.now()-t0<lim){const j=g.cz+g.tj++;for(let i=g.cx-h;i<=g.cx+h;i++)if(g.st[ldIx(g,i,j)]!==3)g.tf.push(i,j);}if(g.tj<=h)break;g.F=g.tf;g.tf=null;g.fk=0;}const F=g.F;while(g.fk<F.length&&performance.now()-t0<lim)for(let e=0;e<24&&g.fk<F.length;e++,g.fk+=2){const i=F[g.fk],j=F[g.fk+1],q=ldIx(g,i,j);ldFinal(g,i,j,q);g.st[q]=3;}if(g.fk>=F.length){g.pend=g.F=null;g.prov=0;ldUpload(g);if(g.i===3)for(const q of LAND.G)if(q.i<3&&q.live)q.re=1;}}else if(g.prov&&performance.now()-g.prov>1200){g.prov=performance.now();ldFill(g);ldFinish(g,true);}break;}}
/* ---------- 模様の絵（つなぎ目なし） ---------- */
function ldTex(){const N=512,n2=N*N;let sd=4711;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  const nz=oc=>{const F=new Float32Array(n2);for(const[n,a]of oc){const G=new Float32Array(n*n).map(()=>R());for(let y=0;y<N;y++){const Y=y*n/N,j=Y|0;let v=Y-j;v=v*v*(3-2*v);const j1=(j+1)%n;for(let x=0;x<N;x++){const X=x*n/N,i=X|0;let u=X-i;u=u*u*(3-2*u);const i1=(i+1)%n;F[y*N+x]+=a*((G[j*n+i]*(1-u)+G[j*n+i1]*u)*(1-v)+(G[j1*n+i]*(1-u)+G[j1*n+i1]*u)*v);}}}let m=1e9,M=-1e9;for(const q of F){if(q<m)m=q;if(q>M)M=q;}for(let i=0;i<n2;i++)F[i]=(F[i]-m)/(M-m);return F;};
  const a0=nz([[6,1],[12,.6],[24,.4],[48,.25],[96,.15]]),a1=nz([[10,1],[20,.7],[40,.5],[80,.35],[160,.25]]),a2=nz([[40,1],[80,.8],[160,.7],[256,.5]]),a3=nz([[5,1],[9,.8],[19,.5],[37,.35]]);
  const wr=(x,y)=>(((y|0)%N+N)%N)*N+((x|0)%N+N)%N;
  // ひび：多角形の縁からの近さ（縁はぎざぎざ）
  const CN=12,cr=new Float32Array(n2),px=[],pz=[],C=N/CN;for(let i=0;i<CN*CN;i++){px.push((i%CN+0.1+R()*0.8)*C);pz.push(((i/CN|0)+0.1+R()*0.8)*C);}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=y*N+x,X=x+(a2[q]-0.5)*13+(a1[q]-0.5)*16,Y=y+(a2[wr(x+77,y+201)]-0.5)*13+(a1[wr(x+310,y+99)]-0.5)*16,gi=Math.floor(X/C),gj=Math.floor(Y/C);let d1=1e9,d2=1e9;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const I=gi+i,J=gj+j,w=((J%CN+CN)%CN)*CN+(I%CN+CN)%CN,d=Math.hypot(px[w]+Math.floor(I/CN)*N-X,pz[w]+Math.floor(J/CN)*N-Y);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}cr[q]=Math.min(1,(d2-d1)/C*1.5);}
  // 小石：大小の丸い山
  const pb=new Float32Array(n2);for(let k=0;k<900;k++){const r=1.6+Math.pow(R(),4)*13,x=R()*N,y=R()*N;if(a3[wr(x,y)]<0.36+R()*0.3)continue;const m=5+(R()*3|0),t=R()*6.3,h=0.3+0.7*r/15,w=Math.ceil(r*1.5),E=[],tx=(R()-0.5)*0.5,ty=(R()-0.5)*0.5;for(let i=0;i<m;i++){const a=t+(i+(R()-0.5)*0.6)/m*6.283;E.push([Math.cos(a),Math.sin(a),0.72+R()*0.4]);}
    for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){const q=wr(x+i,y+j),u=i/r,v=j/r;let d=9;for(const e of E)d=Math.min(d,e[2]-u*e[0]-v*e[1]);d+=(a2[q]-0.5)*0.16;if(d>0)pb[q]=Math.max(pb[q],h*Math.min(1,d*2.4)*(0.82+tx*u+ty*v));}}
  // 風紋：風上はゆるく風下は急な波。ところどころで枝分かれする
  const rp=new Float32Array(n2);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=y*N+x;let p=x/N*16+(a3[q]-0.5)*2.1+(a0[wr(x+260,y+130)]-0.5)*0.5;p-=Math.floor(p);const s=p<0.7?Math.pow(p/0.7,1.3):1-Math.pow((p-0.7)/0.3,0.8);rp[q]=s*(0.45+0.55*clamp((a1[q]-0.25)*2.2,0,1));}
  // 崖を流れ落ちた縦の筋
  const sk=new Float32Array(n2),G=[16,32,64,128].map(n=>new Float32Array(n).map(()=>R()));for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,t=0;G.forEach((g,k)=>{const n=g.length,X=((x+(a3[y*N+x]-0.5)*(60>>k)+N)%N)*n/N,i=X|0;let u=X-i;u=u*u*(3-2*u);const A=1/(1+k*0.5);s+=A*(g[i%n]*(1-u)+g[(i+1)%n]*u);t+=A;});sk[y*N+x]=clamp((s/t-0.5)*1.9+0.5+(a2[y*N+x]-0.5)*0.3,0,1);}
  const mk=F=>{const D=new Uint8Array(n2*4);for(let i=0;i<n2;i++)for(let c=0;c<4;c++)D[i*4+c]=clamp(F[c][i],0,1)*255;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(gl.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ex.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t;};
  const gr=(F,k)=>{const X=new Float32Array(n2),Y=new Float32Array(n2);for(let y=0;y<N;y++)for(let x=0;x<N;x++){X[y*N+x]=0.5+(F[wr(x+1,y)]-F[wr(x-1+N,y)])*k;Y[y*N+x]=0.5+(F[wr(x,y+1)]-F[wr(x,y-1+N)])*k;}return[X,Y];};
  const ri=gr(rp,2.2),gi=gr(pb.map((v,i)=>v+a2[i]*0.28),1.6);gl.activeTexture(gl.TEXTURE8);LAND.n1=mk([a0,a1,a2,a3]);LAND.n2=mk([cr,pb,rp,sk]);LAND.n3=mk([ri[0],ri[1],gi[0],gi[1]]);LAND.wt=rvTex();/* 川の水の模様（js/river.js） */gl.activeTexture(gl.TEXTURE0);}
/* ---------- 地面のシェーダー（共通の部分 GL_LAND は js/game.js の FS_MAIN の前） ---------- */
const VS_LAND=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec3 aCol;in vec4 aMat;in vec2 aRd;in float aSk;in vec4 aRe;
uniform mat4 uVP,uModel;uniform vec2 uOrg;uniform vec4 uIn;uniform float uSink;uniform float uTw[32];
out vec2 vG;out float vY;out vec3 vN;out vec3 vC;out vec4 vM;out vec2 vR;out vec3 vW;out vec4 vE;flat out float vS;
void main(){vE=aRe;vS=uIn.w;vec3 p=aPos;vec2 e=abs(p.xz-uIn.xy);
  p.y-=uSink*clamp((uIn.z-max(e.x,e.y))/uIn.w-1.,0.,1.); // 内側の細かい輪と重なる所は、少し下げる（輪のふちでは段ができないよう0。平らな所で四角い線が見えた）
  if(aSk>.5&&uTw[int(aSk+.5)]>.5)p.y-=26.;              // 街の地面の下
  vG=aPos.xz-uOrg;vY=aPos.y;vN=aNor;vC=aCol;vM=aMat;vR=aRd;vec4 w=uModel*vec4(p,1.);vW=w.xyz;gl_Position=uVP*w;}`;
const FS_LAND=`#version 300 es
precision highp float;
in vec2 vG;in float vY;in vec3 vN;in vec3 vC;in vec4 vM;in vec2 vR;in vec3 vW;in vec4 vE;flat in float vS;
uniform vec3 uLight,uEye,uHz,uEW;uniform vec4 uHoleR,uCtr;uniform mat4 uModel;uniform vec2 uOrg;uniform float uQ;
${GL_LAND}
out vec4 o;
void main(){vec2 h=abs(vG+uOrg-uHoleR.xy);if(max(h.x,h.y)<uHoleR.z)discard;
  float d=distance(vW,uEye);vec3 n0=normalize(vN),n=n0;cnK=(1.-smoothstep(7000.,7400.,distance(vG+uOrg,uCtr.xy)))*(1.-smoothstep(.40,.56,dot(vC,vec3(.333))));vec3 a=landGround(vG,vY,n,vC,vM,vR,vE,vS,d);mat3 R=mat3(uModel);
  float ao=landAO(vW,R*n0,d);{vec2 b=max(abs(vW.xz)-uVB,0.);ao*=mix(.42,1.,smoothstep(0.,3.2,length(b)));}
  vec3 c=landLit(a,R*n0,normalize(R*n),vW,d,ao);
  float al=1.;if(uCtr.w>.01){vec2 e=uCtr.xy-uEW.xz,f=vG+uOrg-uEW.xz;float l=length(f);f/=l;float s=dot(e,f);if(s>0.&&s<l){float q=abs(e.x*f.y-e.y*f.x);al=1.-uCtr.w*(1.-smoothstep(3000.,uCtr.z,q))*smoothstep(0.,4000.,l-s);}} // 中心の嵐の向こう側は隠れる
  c=mix(grade(c),uHz,airT(d,vY-uEW.y));${TOURMODE?'c=mix(c,uHz,smoothstep(25000.,27600.,distance(vG+uOrg,uCtr.xy)));':''/* 地面の四角い端を、丸く霞ませて見せない（マップ観光だけ） */}o=vec4(c,al);}`;
// 足元の石・小岩・枯れ草（車両のまわり約150m。形は8つを使い回し、場所は世界に固定）
const VS_DEB=`#version 300 es
in vec3 aPos;in vec3 aNor;in float aT;in vec4 iA;in vec4 iB;uniform mat4 uVP,uModel;uniform vec2 uCen;uniform vec4 uFl;
out vec3 vCol;out vec3 vWorld;out float vKind;out vec3 vNor;out vec3 vLoc;out float vHole;out vec2 vTx;
void main(){vTx=vec2(0.);float c=cos(iB.w),s=sin(iB.w);vec3 q=vec3(c*aPos.x+s*aPos.z,aPos.y,-s*aPos.x+c*aPos.z)*iA.w*(1.-smoothstep(.8,1.,distance(iA.xz,uCen)/150.));vec3 p=iA.xyz+q;if(uFl.w>.5)p=vec3(p.x-uFl.x*max(0.,q.y),iA.y+.05+iA.w*.05,p.z-uFl.z*max(0.,q.y));
  vLoc=p;vHole=0.;vKind=0.;vCol=iB.rgb*aT;vNor=mat3(uModel)*vec3(c*aNor.x+s*aNor.z,aNor.y,-s*aNor.x+c*aNor.z);vec4 w=uModel*vec4(p,1.);vWorld=w.xyz;gl_Position=uVP*w;}`;
const DEB={R:150,C:5,Q:40,S:[],k:''};
function debInit(){DEB.P=mkProg(VS_DEB,FS_LOB);gl.useProgram(DEB.P.p);for(const k in LDU)if(DEB.P.u[k])gl.uniform1i(DEB.P.u[k],LDU[k]);const R=rng(8123),a=DEB.P.a;
  const rock=(fl,n,m)=>{const T=[],V=[],P=[];for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const t=j/m*Math.PI,b=i/n*6.283+(j&1)*0.3,e=1+(R()-0.5)*0.5;V.push([Math.sin(t)*Math.cos(b)*e,(Math.cos(t)*fl*(0.9+R()*0.2))+fl*0.35,Math.sin(t)*Math.sin(b)*e*(0.7)]);}
    const tri=(A,B,C)=>{const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let q=norm([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);if(!isFinite(q[0]))return;if(q[0]*A[0]+q[1]*(A[1]-fl*0.35)+q[2]*A[2]<0)q=q.map(x=>-x);const c=0.88+R()*0.24;for(const p of[A,B,C])T.push(...p,...q,c*clamp(0.62+p[1]/fl*0.8,0.5,1.08));};
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*n+i,q=j*n+(i+1)%n;tri(V[p],V[p+n],V[q]);tri(V[q],V[p+n],V[q+n]);}return T;};
  const grass=()=>{const T=[];for(let i=0;i<16;i++){const b=R()*6.283,r=R()*0.25,x=Math.cos(b)*r,z=Math.sin(b)*r,h=0.5+R()*0.7,lx=Math.cos(b)*(0.2+R()*0.5),lz=Math.sin(b)*(0.2+R()*0.5),wx=-Math.sin(b)*0.035,wz=Math.cos(b)*0.035,c=0.8+R()*0.4;for(const[p,k]of[[[x-wx,0,z-wz],0.5],[[x+wx,0,z+wz],0.5],[[x+lx,h,z+lz],1.1]])T.push(...p,0,1,0,c*k);}return T;};
  for(const g of[rock(0.6,7,4),rock(0.8,6,4),rock(0.45,8,4),rock(0.28,6,3),rock(0.9,7,4),grass(),grass()]){const o={n:g.length/7,vao:gl.createVertexArray(),ib:gl.createBuffer(),c:0},vb=gl.createBuffer();gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.STATIC_DRAW);for(const[k,s,f]of[['aPos',3,0],['aNor',3,3],['aT',1,6]]){gl.enableVertexAttribArray(a[k]);gl.vertexAttribPointer(a[k],s,gl.FLOAT,false,28,f*4);}
    gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);for(const[k,f]of[['iA',0],['iB',4]]){gl.enableVertexAttribArray(a[k]);gl.vertexAttribPointer(a[k],4,gl.FLOAT,false,32,f*4);gl.vertexAttribDivisor(a[k],1);}gl.bindVertexArray(null);DEB.S.push(o);}}
function debFill(){const g=LAND.G[0],Q=DEB.Q,k=Math.round(VEH.x/Q)+','+Math.round(VEH.z/Q)+','+g.live.join()+(g.prov?1:0);if(k===DEB.k)return;DEB.k=k;const C=DEB.C,R=DEB.R+Q*0.75,out=DEB.S.map(()=>[]),cx=Math.round(VEH.x/Q)*Q,cz=Math.round(VEH.z/Q)*Q;
  for(let j=Math.floor((cz-R)/C);j<=(cz+R)/C;j++)for(let i=Math.floor((cx-R)/C);i<=(cx+R)/C;i++){let n=Math.sin(i*127.1+j*311.7)*43758.5453;const r1=n-Math.floor(n);n=Math.sin(i*269.5+j*183.3)*43758.5453;const r2=n-Math.floor(n);n=Math.sin(i*419.2+j*71.9)*43758.5453;const r3=n-Math.floor(n),x=(i+r1)*C,z=(j+r2)*C;if(Math.hypot(x-cx,z-cz)>R)continue;
    const q=ldIx(g,Math.round(x/g.S),Math.round(z/g.S));if(!g.st[q]||g.KX[q]!==Math.round(x/g.S)||g.KZ[q]!==Math.round(z/g.S)||g.T[q]===4||g.B[q*LBS+5]<(g.B[q*LBS+6]>.5?8.6:4.8)||g.B[q*LBS+9]<3)continue;const b=q*LBS,dk=ARC.s&&g.T[q]>=ARHOLE-4&&g.T[q]<=ARHOLE&&g.V[q*LVS+6]<0.42||ctSoil(x,z)>.5?1:0,/* アルコの黒い土：石も黒く、草はなし */du=g.B[b],ro=g.B[b+1],cr=g.B[b+2],sa=g.B[b+3],cl=vnoise(x/26,z/26,8131)*0.5+0.5;
    const pr=clamp(0.34+ro*0.35+cr*0.1-du*0.42-sa*0.28,0.03,0.8)*(0.25+1.5*cl*cl)+(g.B[b+5]<(g.B[b+6]>.5?13:8)?0.22:0);/* 道の両わきには、よけられた石が並ぶ */if(r3>pr)continue;{const H=hamAt(x,z,40);if(H&&H.pic&&H.pic.ns){const l=picL(H,x,z);if(H.pic.ns(l[0],l[1]))continue;}}/* 迷路の街の中と門の前の道には石を置かない */{const w=gpAt(x,z);if(w&&w[3]>0.9&&w[1]>0.45)continue;}/* 水・油の中には石を置かない */const s=r3/pr,h=terAt(TER.H,x,z);if(!(h>-1e6))continue;const hx=terAt(TER.H,x+1,z),hz=terAt(TER.H,x,z+1),sl=hx>-1e6&&hz>-1e6?Math.hypot(hx-h,hz-h):0;const o=q*LVS,V=g.V,gc=[V[o+6],V[o+7],V[o+8]],dry=1-ro-sa-du*0.6;
    const gr=!dk&&s>0.8&&dry>0.3&&cl>0.45&&sa<0.15&&bspSD(x,z)>1/* 大きな泉の中には生やさない */&&rvSal(x,z)<0.1/* 塩湖には草を生やさない */&&!sitesAt(x,z).some(q=>stIsPump(q)&&Math.hypot(q.x-x,q.z-z)<20)/* ポンプの井戸のそばには草も置かない */,t=gr?5+(r1*2|0):(s*97|0)%5,sz=gr?0.7+r2*0.9:0.14+Math.pow((s*31.7)%1,6)*1.25*(1-smooth01((sl-0.4)/0.4))/* 急な斜面の大きな石は、浮いて見えるので置かない */+r1*0.16,m=gr?[0.62,0.52,0.30].map(v=>v*(0.8+r1*0.4)):gc.map((v,e)=>lerp(v,dk?[0.23,0.24,0.28][e]:[0.66,0.54,0.44][e],dk?0.6:0.35)*(0.86+r2*0.4));out[t].push(x,h-(gr?0.03+Math.min(0.12,sl*0.1):sz*(0.2+Math.min(0.6,sl*0.8))),z,sz,m[0],m[1],m[2],r1*6.28);}
  out.forEach((a,i)=>{const o=DEB.S[i];o.c=a.length/8;gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);});}
function debDraw(sky,WM){if(!TN.debOn||DEB.bad||landTC()||(WX.fk||0)>0.9)return;if(!DEB.P){if(!glBgK(VS_DEB,FS_LOB))return;try{debInit();}catch(e){console.warn('deb',e);DEB.bad=true;return;}}debFill();const P=DEB.P,u=P.u;ldUni(P,1);gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniformMatrix4fv(u.uModel,false,WM);gl.uniform3fv(u.uLight,sky.light);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uFog,HAZE.map(v=>v/255));gl.uniform1f(u.uAlpha,1);gl.uniform4fv(u.uTint,[0,0,0,0]);const e=eyeWorld();gl.uniform2f(u.uCen,e[0]*0.4+VEH.x*0.6,e[1]*0.4+VEH.z*0.6);
  const S=LAND.sun,draw=()=>{for(const o of DEB.S)if(o.c){gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.c);}};gl.uniform4f(u.uFl,0,0,0,0);draw();
  if(LAND.shk>0.1&&LAND.q>0){/* 石の影：日の反対へ平たくのばして重ねる */gl.uniform4f(u.uFl,S[0]/S[1],0,S[2]/S[1],1);gl.uniform4f(u.uTint,LAND.amb[0]*0.3,LAND.amb[1]*0.2,LAND.amb[2]*0.14,1);gl.uniform1f(u.uAlpha,0.42*LAND.shk);gl.depthMask(false);draw();gl.depthMask(true);}gl.bindVertexArray(null);gl.useProgram(PM.p);}
const VS_SHD=`#version 300 es
in vec3 aPos;in float aKind;uniform mat4 uVP,uModel;uniform vec3 uC;uniform vec4 uHole;
void main(){vec3 p=aPos;if(aKind<-.5){vec2 h=abs(p.xz-uHole.xy);p.y-=30.*smoothstep(0.,60.,uHole.z-max(h.x,h.y));}vec4 w=uModel*vec4(p,1.);gl_Position=uVP*vec4(w.xyz-uC,1.);}`;
const FS_SHD=`#version 300 es
precision mediump float;void main(){}`;
const VS_BIL=`#version 300 es
in vec3 aPos;in vec2 aUV;uniform mat4 uVP;out vec2 vU;void main(){vU=aUV;gl_Position=uVP*vec4(aPos,1.);}`;
const FS_BIL=`#version 300 es
precision mediump float;in vec2 vU;uniform sampler2D uT;out vec4 o;void main(){vec4 c=texture(uT,vU);if(c.a<.01)discard;o=vec4(c.rgb/c.a,c.a);}`;
function ldProg(vs,fs,loc){const p=glLink(vs,fs,loc);glLinked(p);
  const u={},a={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k);}for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i<n;i++){const k=gl.getActiveAttrib(p,i).name;a[k]=gl.getAttribLocation(p,k);}tnReg(p,u);return{p,u,a};}
const LDU={uN1:8,uN2:9,uN3:10,uS0:11,uS1:12,uS2:13,uTop:14,uArT:15};
function ldDepth(N,cmp){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,N,N);/* 大きさ固定の置き場（texStorage2D）にする。texImage2D だと、描き直した次に読むとき、PC（GTX 1050）で1コマが約10ms延びた（2026-12-23） */const f=cmp?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(cmp){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);}
  const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!ok)throw new Error('depth fb');return{t,b,N};}
function ldBind(){const s=LAND.s||[],T=[LAND.n1,LAND.n2,LAND.n3,s[0]&&s[0].t,s[1]&&s[1].t,s[2]&&s[2].t,LAND.top&&LAND.top.t];T.forEach((t,i)=>{if(t){gl.activeTexture(gl.TEXTURE8+i);gl.bindTexture(gl.TEXTURE_2D,t);}});gl.activeTexture(gl.TEXTURE0);arcTexBind();}
// 1度だけ用意する（js/title.js が、start.js の前に glInit の次に呼ぶ）。絵の置き場所の番号は、工房の描画のためにもここで必ず決める
glPre(VS_LAND,FS_LAND);
function ldSmp(P){if(!P)return;gl.useProgram(P.p);for(const k in LDU)if(P.u[k])gl.uniform1i(P.u[k],LDU[k]);}
function ldInit(){if(!gl)return;gl.activeTexture(gl.TEXTURE11);
  try{LAND.PT=ldProg(VS_LAND,FS_LAND);LAND.PD=ldProg(VS_SHD,FS_SHD,{aPos:PM.a.aPos,aKind:PM.a.aKind});LAND.PB=ldProg(VS_BIL,FS_BIL);LAND.s=[ldDepth(2048,1),ldDepth(2048,1),ldDepth(1024,1)];LAND.s0=ldDepth(4,1);LAND.top=ldDepth(1024,0);ldTex();LAND.G=LDR.map((_,i)=>ldRing(i));}
  catch(e){console.warn('land',e);LAND.bad=true;}
  for(const P of[PM,PN,LAND.PT])ldSmp(P);ldBind();gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
/* ---------- 日の光 ---------- */
// 世界での日（夜は月）の向き。朝夕は低く、影が長い
function ldSun(h){const v=ldSun0(h);if(!TN.sunAz&&!TN.sunEl)return v;const e=clamp(Math.asin(v[1])+TN.sunEl*Math.PI/180,0.1,1.5),a=Math.atan2(v[2],v[0])+TN.sunAz*Math.PI/180;return[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)];}
function ldSun0(h){const day=h>5.5&&h<18.5,t=day?(h-5.5)/13:((h+24-18.5)%24)/11,e=(day?17+37*Math.sin(Math.PI*t):42)*Math.PI/180,a=(day?-0.5+t*3.6:0.6+t*2)+0.35;return[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)];}
const ldRot=v=>{const c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]];}; // 世界の向き→車両を原点にした向き
function ldLight(){ldLight0();const s=tnC('sunC'),a=tnC('ambC');LAND.sc=LAND.sc.map((v,i)=>v*TN.sunK*s[i]/255);LAND.amb=LAND.amb.map((v,i)=>v*TN.ambK*a[i]/255);LAND.shk=TN.shOn?Math.min(1,LAND.shk*TN.shK):0;}
function ldLight0(){if(landTC()){LAND.shk=clamp(1-NIGHT,0,1);LAND.amb=lerp3([0.70,0.69,0.70],[0.36,0.40,0.52],LAND.shk);LAND.sc=lerp3([0.46,0.44,0.42],[1.22,1.06,0.80],LAND.shk);LAND.air=[TC.kind==="arena"?560:420,1.6,0.28,0];LAND.sun=LAND.sunF||ldSun(visHour());LDC=ldRot(LAND.sun);return;}
  const n=NIGHT,wk=WX.fk||0,st=clamp(1-wk*1.15,0,1)*(1-(0.75-0.4*ctGl())*(WX.wd||0)*(1-(WX.ar||0))),k=st*clamp(1-n*0.7,0,1),red=WX.wm||0;LAND.shk=clamp(k*1.1,0,1);
  const A=lerp3([0.70,0.69,0.70],[0.45,0.48,0.58],k);LAND.amb=lerp3(A,[A[0]*1.05,A[1]*0.94,A[2]*0.98],red);LAND.sc=lerp3([0.46,0.44,0.42],[1.12,1.00,0.80],k);
  LAND.air=[Math.max(60,TN.airD*Math.exp(-wk*4.7)*(1-0.35*(WX.wd||0)*(1-(WX.ar||0)))*(1+(WX.ar||0))),lerp(TN.airP,1.5,clamp(wk*2,0,1)),TN.airY*(1-clamp(wk*1.6,0,1)),0];LAND.sun=LAND.sunF||ldSun(visHour());LDC=ldRot(LAND.sun);}
const ldM=(a,b)=>{const o=new Float64Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
// 光の側から見た行列：C＝中心、Q＝半分の広さ、D＝奥行きの半分
function ldView(L3,Q,D,C,N){const r=Math.abs(L3[1])>0.99?[1,0,0]:norm([L3[2],0,-L3[0]]),u=[L3[1]*r[2]-L3[2]*r[1],L3[2]*r[0]-L3[0]*r[2],L3[0]*r[1]-L3[1]*r[0]],tx=Q*2/N,sn=v=>{const d=v[0]*C[0]+v[1]*C[1]+v[2]*C[2];return d-Math.round(d/tx)*tx;},a=sn(r),b=sn(u);
  return{C:C.map((q,i)=>q-r[i]*a-u[i]*b),m:new Float64Array([r[0]/Q,u[0]/Q,-L3[0]/D,0,r[1]/Q,u[1]/Q,-L3[1]/D,0,r[2]/Q,u[2]/Q,-L3[2]/D,0,0,0,0,1])};}
const LDB=new Float64Array([.5,0,0,0,0,.5,0,0,0,0,.5,0,.5,.5,.5,1]);
// 車両を原点にした位置から、影の絵の中の位置へ
function ldSM(v){const c=Math.cos(VEH.h),s=Math.sin(VEH.h),C=v.C;return new Float32Array(ldM(LDB,ldM(v.m,new Float64Array([c,0,s,0,0,1,0,0,-s,0,c,0,VEH.x-C[0],VEH.y-C[1],VEH.z-C[2],1]))));}
/* ---------- 影を描く ---------- */
function ldCast(v,tgt,cas){const P=LAND.PD,u=P.u,top=cas==='top',g0=LAND.G[0].live;gl.bindFramebuffer(gl.FRAMEBUFFER,tgt.b);gl.viewport(0,0,tgt.N,tgt.N);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.p);gl.uniformMatrix4fv(u.uVP,false,new Float32Array(v.m));gl.uniform4f(u.uHole,g0[0],g0[1],g0[2]-4,0);gl.uniformMatrix4fv(u.uModel,false,MODEL_ID);
  gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(top?0:1.6,top?0:3);gl.vertexAttrib1f(PM.a.aKind,0);const pl=LAND.PT.a.aPos;
  for(const g of LAND.G){if(!g.live||g.i>(cas===1?1:0)||landTC()&&g.i)continue;gl.uniform3f(u.uC,v.C[0],v.C[1]+(g.i?(GRN.c&&Math.abs(GRN.c.x-VEH.x)+Math.abs(GRN.c.z-VEH.z)<2600?20:8):0)/* 粗い地面は少し下げて影を落とす。ガルナの崖は急なので深く（浅いと崖にまだらな影が出た） */,v.C[2]);if(!g.sv){g.sv=gl.createVertexArray();gl.bindVertexArray(g.sv);gl.bindBuffer(gl.ARRAY_BUFFER,g.vbo);gl.enableVertexAttribArray(PM.a.aPos);gl.vertexAttribPointer(PM.a.aPos,3,gl.FLOAT,false,LVS*4,0);}gl.bindVertexArray(g.sv);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ibo);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0);}
  gl.uniform3fv(u.uC,v.C);const R=cas===1?1500:330,dr=(m,X)=>{if(!m||!m.tri.count)return;gl.uniformMatrix4fv(u.uModel,false,X||MODEL_ID);gl.bindVertexArray(m.tri.vao);if(m.rg&&!X)m.rs=rgDraw(m,v.m,v.C,1);else triGo(m.tri);};
  if(landTC()){dr(GM.rocks);dr(GM.marks);if(AR.on)dr(AR.mesh,arWM());}else{for(const c of RCM.values())if(c.d<R)dr(c.m);}if(!landTC()) for(const o of marksAll())if(o._m&&Math.hypot(o.x-VEH.x,o.z-VEH.z)<R+o.ext+200)dr(o._m);
  if(!landTC()){for(const o of marksAll())if(o.t&&Math.hypot(o.x-VEH.x,o.z-VEH.z)<R+o.ext){const m=RKM.get(o.k);if(!m||m.st!==3)continue;const S=M4.id();S[0]=S[5]=S[10]=o.sc;const X=M4.mul(M4.mul(M4.tr(o.x,o.gy,o.z),M4.ry(-o.th)),S);for(const g of m.ms)dr(g,X);}
    (MAP.draws||MAP.cities).forEach((c,n)=>{const m=GM.city&&GM.city[n];if(m&&Math.hypot(c.x-VEH.x,c.z-VEH.z)<c.r*1.6+R){dr(m);if(m.dt&&cas!==1&&!c.vega)dr(m.dt);}});
    if(GM.site)for(const[id,m]of GM.site){const s=MAP.sites[id];if(Math.hypot(s.x-VEH.x,s.z-VEH.z)<s.r+R)dr(m);}hsShadow(v,cas,R);gl.useProgram(P.p);/* 家の影は別の描き方を使うので戻す（戻さないと、標識の影が出ない） */signsCast(dr,R);rvCast(dr,R);}
  gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.polygonOffset(1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
// 車両の影：車両を原点にした向きのまま描く。向きや日の角度が変わったときだけ描き直す
function ldVehShadow(sky,t){const now=performance.now(),cr=typeof crShadow==='function'?crShadow():null/* 近くの敵の生き物の影も同じ絵に入れる（js/creature.js） */,k=[...LDC.map(v=>Math.round(v*60)),L,W,NLV,Math.round(VEH.pitch*30),Math.round(VEH.roll*30),cr?cr.k:0].join();if(LAND.vk&&(k===LAND.vk&&now-LAND.vt<1500||now-LAND.vt<Math.max(cr?55:120,LITEH.ms>40?LITEH.ms*2.6:0)))return;/* 重い端末では、車の影を3コマに1回だけ描き直す */LAND.vk=k;LAND.vt=now;
  const Q0=Math.max(L*0.75+3,W+3,12)+5,Q=cr?Math.max(Q0,cr.q+Q0*.5):Q0,v=ldView(LDC,Q,Q*3,cr?cr.c:[0,FY+2,0],1024),T=LAND.s[2],vp=VPm,pc=PERF.cat,pn=PERF.main,C=v.C,X=ldM(v.m,new Float64Array([1,0,0,0,0,1,0,0,0,0,1,0,-C[0],-C[1],-C[2],1]));LAND.vm=new Float32Array(ldM(LDB,X));VPm=new Float32Array(X);
  gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,LAND.s0.t);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,T.b);gl.viewport(0,0,T.N,T.N);gl.clear(gl.DEPTH_BUFFER_BIT);gl.polygonOffset(1.5,3);LAND.inV=true;for(const P of[PH,PU,PM,PN])if(P){gl.useProgram(P.p);gl.uniform1f(P.u.uLand,0);gl.uniform1f(P.u.uShd,1);}
  try{setMainCommon(sky);drawVehBody(sky,t,false);if(cr)crShadowDraw(sky);}catch(e){console.warn('vsh',e);}LAND.inV=false;for(const P of[PH,PU,PM,PN])if(P){gl.useProgram(P.p);gl.uniform1f(P.u.uShd,0);}gl.polygonOffset(1,1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);VPm=vp;PERF.cat=pc;PERF.main=pn;}
function ldShadows(){const now=performance.now(),s=LAND.sun,C=LAND.casc||(LAND.casc=[{},{},{}]);if(LAND.dirty){LAND.dirty=0;LAND.dn=(LAND.dn||0)+1;}
  const nd=(i,Q,D,mv,an)=>{const c=C[i],m=c.v?Math.hypot(VEH.x-c.x,VEH.z-c.z):1e9;if(c.v&&m<mv&&Math.abs(VEH.y-c.y)<60&&c.d===LAND.dn&&(i===2||c.s[0]*s[0]+c.s[1]*s[1]+c.s[2]*s[2]>Math.cos(an)))return false;if(c.v&&m<mv*2&&now-c.t<200)return false;
    Object.assign(c,{v:ldView(i===2?[0,1,0]:s,Q,D,[VEH.x,VEH.y,VEH.z],i===2?1024:2048),x:VEH.x,z:VEH.z,y:VEH.y,s,d:LAND.dn,t:now,Q,D});return true;};
  if(nd(0,230,900,45,0.009))ldCast(C[0].v,LAND.s[0],0);else if(nd(2,230,900,45,9))ldCast(C[2].v,LAND.top,'top');else if(nd(1,1500,3600,260,0.02))ldCast(C[1].v,LAND.s[1],1);}
/* ---------- 遠くの街・残骸・岩山の絵の板 ---------- */
const DPR0=()=>glc.width/CW||1;
const BIL={N:2048,NH:2560,S:new Map(),free:[]};
function bilInit(){BIL.cv=[512,256,1024].map(w=>{const c=document.createElement('canvas');c.width=w;c.height=w/2;return c;});BIL.t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,BIL.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,BIL.N,BIL.NH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
  BIL.free.push([0,2048,1024,512],[1024,2048,1024,512]); /* 近い街2つは大きい絵 */
  for(let j=0;j<8;j++)for(let i=0;i<4;i++)if(j<4)BIL.free.push([i*512,j*256,512,256]);else for(const[a,b]of[[0,0],[256,0],[0,128],[256,128]])BIL.free.push([i*512+a,j*256+b,256,128]);
  BIL.vao=gl.createVertexArray();BIL.b=gl.createBuffer();gl.bindVertexArray(BIL.vao);gl.bindBuffer(gl.ARRAY_BUFFER,BIL.b);const a=LAND.PB.a;gl.enableVertexAttribArray(a.aPos);gl.vertexAttribPointer(a.aPos,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(a.aUV);gl.vertexAttribPointer(a.aUV,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);}
// 板にする物の一覧：k＝名前、x・z・y＝場所と地面の高さ、W＝半分の幅、H0・H1＝下と上、f＝描く関数、o＝目印
function bilList(){if(BIL.L)return BIL.L;const L=[],add=(c,w,H0,H1,f)=>{if(c)L.push({k:c.name,x:c.x,z:c.z,y:c.h,W:w,H0,H1,big:1,f});},T=n=>MAP.cities.find(c=>c.name===n);
  add(T('ハルシャ'),1700,-160,690,hshSky);add(VAL&&VAL.c,2700,-60,1290,valSky);add(CHL.c,1500,-60,690,chkSky);add(KLZ.c,1100,-90,460,klzSky);add(DRN.c,900,-60,500,drnSky);add(LUM.c,1500,-60,690,lumSky);add(TAL.c,900,-330,570,talSky);
  if(SKL.c&&SKL.W!=null){const p=kelW(SLZ.CU,0,0);add({name:'セレスの塔',x:p[0],z:p[2],h:SKL.W},1600,-60,740,kelSky);}add(SKP.c,1700,-60,790,skpSky);add(VGA.c,1100,-60,650,vgaSky);add(ARC.c,1000,-60,440,arcSky);add(TRS.c,900,-40,410,trsSky);
  for(const o of marksAll()){const H=o.t?Math.max(...RKD[o.k].s.map(s=>Math.max(...s)))*o.sc:o.h*1.12,w=Math.max(o.ext*1.35+12,H+30);L.push({k:'m'+Math.round(o.x)+'_'+Math.round(o.z),x:o.x,z:o.z,y:o.gy,W:w,H0:-26,H1:H+8,o,big:w>170});}
  return BIL.L=farSet(L);}
function bilDraw(sky){if(!BIL.t)bilInit();const[ex,ez]=toWorld(eye[0],eye[2]),ey=eye[1]+VEH.y,wk=WX.fk||0,lt=(sky.light[0]+sky.light[1]+sky.light[2])/3,now=performance.now(),use=new Set(),hk=HAZE.map(v=>Math.round(v/10)).join()+'/'+Math.round(lt*14);let bud=4;const L=[],Q=[];
  for(const b of bilList()){const d=Math.hypot(b.x-ex,b.z-ez);if(d>(b.o?14000*Math.exp(-wk*3.5):28000*Math.exp(-wk*4))||b.o&&markNear(b.o)||b.id&&farNear(b))continue;L.push([d,b]);use.add(b.k);}L.sort((p,q)=>p[0]-q[0]);
  for(const[k,s]of BIL.S)if(!use.has(k)&&now-s.u>3000){BIL.free.push(s.c);BIL.S.delete(k);}
  for(const[d,b]of L){const fx=(b.x-ex)/d,fz=(b.z-ez)/d;let s=BIL.S.get(b.k);const want=!b.big?256:b.id&&2*b.W/d*focal*DPR0()>620?1024:512;if(s&&s.c[2]!==want&&(want===1024?BIL.free.some(c=>c[2]===1024):s.c[2]===1024&&2*b.W/d*focal*DPR0()<520)){BIL.free.push(s.c);BIL.S.delete(b.k);s=null;}
    if(!s){let i=-1;for(const w of[want,512,256])if(i<0)i=BIL.free.findIndex(c=>c[2]===w);if(i<0)continue;s={c:BIL.free.splice(i,1)[0],d:0};BIL.S.set(b.k,s);}s.u=now;const[cx,cy,cw,ch]=s.c,pk=b.id&&FAR.ok?farPick(b,ex,ez):null,pq=pk?farImg(pk.k).ok===1:false,al=b.id?Math.round(farStorm(b,ex,ez)*16)/16:1,hb=hk+(pk?pk.k+pk.v+pq+al:'');s.al=al;if(!al)continue;
    if((!s.d||now-s.t>(s.fade?60:400)&&(Math.abs(d/s.d-1)>0.05||fx*s.fx+fz*s.fz<0.9995||s.hk!==hb||s.fade))&&bud>(s.d?0:-8)){bud--;const cv=BIL.cv[cw===1024?2:cw===512?0:1],c=cv.getContext('2d'),sc=Math.min(cw*d/(2*b.W),ch*d/(b.H1-b.H0)),y0=(b.y+b.H1-ey)/d,K=sc/focal;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cw,ch);c.save();c.setTransform(K,0,0,K,cw/2-CW/2*K,y0*sc-CH/2*K);const yAt=(H,q)=>CH/2-focal*(H-ey)/Math.max(1,q);
      try{if(pq&&farPaint(c,b,s,pk,d,cw,ch,sc/d,ex,ez,now));else if(b.o)markSky(c,b.o,d,ex,ez,fx,fz,-fz,fx,yAt,lt,wk);else b.f(c,ex,ez,fx,fz,-fz,fx,yAt,lt,wk);}catch(e){if(!BIL.er){BIL.er=1;console.warn('bil',b.k,e);}}c.restore();
      gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,BIL.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,cx,cy,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.activeTexture(gl.TEXTURE0);
      Object.assign(s,{d,fx,fz,hk:hb,t:now,w:cw/2/sc,top:y0,bot:y0-ch/sc,ey});}
    if(!s.d)continue;const N=BIL.N,NH=BIL.NH,sk=b.off&&s.p?Math.max(0.35,(d-b.off)/d):1,w=s.w*s.d,Y1=s.ey+s.top*s.d,Y0=s.ey+s.bot*s.d,v=(a,y,u,t)=>{const p=ldRot([ex+(b.x-s.fz*a-ex)*sk-VEH.x,ey+(y-ey)*sk-VEH.y,ez+(b.z+s.fx*a-ez)*sk-VEH.z]);return[p[0],p[1],p[2],u,t];},u0=(cx+.5)/N,u1=(cx+cw-.5)/N,v0=(cy+.5)/NH,v1=(cy+ch-.5)/NH,a=v(-w,Y1,u0,v0),q=v(-w,Y0,u0,v1),e=v(w,Y0,u1,v1),f=v(w,Y1,u1,v0);Q.push([].concat(a,q,e,a,e,f));}
  if(!Q.length)return;Q.reverse();const P=LAND.PB,F=new Float32Array(Q.length*30);Q.forEach((q,i)=>F.set(q,i*30));gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uVP,false,VPm);gl.uniform1i(P.u.uT,15);gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,BIL.t);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(BIL.vao);gl.bindBuffer(gl.ARRAY_BUFFER,BIL.b);gl.bufferData(gl.ARRAY_BUFFER,F,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,F.length/5);gl.bindVertexArray(null);}
// 岩山・尖塔・アーチは約5.5km、残骸と街は約2.6kmまで本物の形で描く。形は1コマに1つずつ作り、遠くなったら捨てる
const MKR=5500,RKR=2600;
function markNear(o){const d=Math.hypot(o.x-VEH.x,o.z-VEH.z);if(o.t){const m=RKM.get(o.k);return d<=RKR&&m&&m.st===3;}return d<=MKR&&!!o._m;}
// 岩は250mの区画ごとに形を作る（近い区画は細かく、遠い区画は粗く、約1.3kmまで）
const RCM=new Map();let RCJ=null; // RCJ＝いま作っている途中の区画
function rocksDraw(WM){const R=1300,ci=Math.floor(VEH.x/RCELL),cj=Math.floor(VEH.z/RCELL),n=Math.ceil(R/RCELL),L=[];for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){const d=Math.hypot(Math.max(0,Math.abs((i+.5)*RCELL-VEH.x)-RCELL/2),Math.max(0,Math.abs((j+.5)*RCELL-VEH.z)-RCELL/2));if(d<R)L.push([d,i,j]);}L.sort((a,b)=>a[0]-b[0]);
  let bud=LAND.first?12:1;for(const[d,i,j]of L){const k=i+','+j;let c=RCM.get(k);const lod=d<170||c&&c.lod&&d<300?1:0;if((!c||c.lod!==lod)&&bud>0){if(RCJ&&(RCJ.k!==k||RCJ.lod!==lod)&&L.some(q=>q[1]+','+q[2]===RCJ.k)&&performance.now()-RCJ.t<900)continue;if(!RCJ||RCJ.k!==k||RCJ.lod!==lod)RCJ={k,lod,O:rocksIn(i,j).filter(o=>!o.mark),P:[],t:performance.now()};
    /* 岩の形は細かいので、1コマに数個ずつ作る（まとめて作ると、走っていて一瞬止まる） */const J=RCJ,t0=performance.now(),all=LAND.first;while(J.P.length<J.O.length&&(all||performance.now()-t0<4)){const o=J.O[J.P.length],y=gsRockY(o,lod);J.P.push(partOf(ctRock(o,o.st==='junk'?rkJunk(o,y):rkStone(o,y,lod))));}J.t=performance.now();if(!all&&(J.P.length<J.O.length||J.t-t0>4)){bud=0;if(c){c.d=d;drawMesh(c.m,WM);}continue;}RCJ=null;const P=J.P,m=c?c.m:mkMesh();fillMesh(m,P,{});RCM.set(k,c={m,lod});if(P.length){bud--;if(d<600)LAND.dirty=1;}}if(c){c.d=d;drawMesh(c.m,WM);}}
  LAND.first=false;for(const[k,c]of RCM){const[i,j]=k.split(',');if(Math.max(Math.abs(i-ci),Math.abs(j-cj))>n+1){freeMesh(c.m);RCM.delete(k);}}}
function marksDraw(WM){let bud=1;const L=[];for(const o of marksAll()){if(o.t)continue;const d=Math.hypot(o.x-VEH.x,o.z-VEH.z);if(d<MKR)L.push([d,o]);else if(o._m&&d>MKR+600){freeMesh(o._m);o._m=null;}}
  L.sort((a,b)=>a[0]-b[0]);for(const[d,o]of L){if(!o._m&&bud){bud=0;o._m=fillMesh(mkMesh(),[partOf(rkMark(o))],{});LAND.dirty=1;}if(o._m)drawMesh(o._m,WM);}}
/* ---------- 毎コマ ---------- */
// 風景のシェーダーに共通の値を渡す（地面・街や岩・車両）。land＝1なら風景、0なら車両（影だけ受ける）
function ldUni(P,land){const u=P.u;gl.useProgram(P.p);if(u.uLand)gl.uniform1f(u.uLand,land);if(!LAND.M)return;gl.uniformMatrix4fv(u.uM0,false,LAND.M[0]);gl.uniformMatrix4fv(u.uM1,false,LAND.M[1]);gl.uniformMatrix4fv(u.uMT,false,LAND.M[2]);if(u.uM2)gl.uniformMatrix4fv(u.uM2,false,LAND.vm||MODEL_ID);
  gl.uniform4f(u.uShK,LAND.inV?0:LAND.shk,0.35,2.6,0);gl.uniform3fv(u.uSun,LDC);gl.uniform3fv(u.uAmb,LAND.amb);gl.uniform3fv(u.uSC,LAND.sc);gl.uniform4fv(u.uAir,LAND.air);const c=LAND.casc[2];gl.uniform4f(u.uTopK,1,0.5/c.Q,c.D*2,0);if(u.uVB)gl.uniform2f(u.uVB,L/2,W/2);
  if(u.uQ)gl.uniform1f(u.uQ,LAND.q);if(u.uCv)gl.uniform1f(u.uCv,cineUse()?TN.cnVeh:0);if(u.uCn){const c=cineUse();gl.uniform4f(u.uCn,c?TN.cnSand*(1+.9*smooth01((LDC[1]-.3)/.45)):0/* 日が高いと陰影が消えるので、昼は風紋を深くする */,ANIMT*5.5*TN.cnWind%8192,c?TN.cnRun*clamp(.55+WX.k*.8,0,1.2)*(1-.6*WX.nt):0,c&&LAND.q>0?TN.cnGlt*LAND.shk*1.6:0);}arcTexUni(u);
  if(u.uOrg){const ew=eyeWorld();gl.uniform2f(u.uOrg,Math.round(VEH.x/1024)*1024,Math.round(VEH.z/1024)*1024);if(u.uEW)gl.uniform3f(u.uEW,ew[0],eye[1]+VEH.y,ew[1]);}}
// 風景を描く前：地面・影の用意
function landBegin(sky,t){if(!landOn()){if(LAND.M||!LAND.z0){LAND.z0=1;LAND.M=null;LDC=LD;for(const P of[PH,PU,PM,PN])if(P){gl.useProgram(P.p);gl.uniform1f(P.u.uLand,0);}}return false;}ldLight();landWork();arcTexWork(LAND.first?400:LAND.ms*0.6);ldShadows();while(!LAND.casc.every(c=>c.v))ldShadows();LAND.M=LAND.casc.map(c=>ldSM(c.v));ldVehShadow(sky,t);ldBind();gl.viewport(0,0,glc.width,glc.height);ldUni(PN,2);PM=PG;ldUni(PM,1);return true;}
// 風景を描き終わったら、車両の描き方に戻す
function landDone(){if(PH)ldUni(PH,2);if(PU)ldUni(PU,2);PM=PV;ldUni(PM,2);}
// 細かさの自動調整：運転中のコマ数が足りない端末では、すき間の暗さ・細かい模様から順に減らす（2＝全部、1、0）
LAND.q=2;function landAuto(dt){if(LAND.q>TN.qTop)LAND.q=TN.qTop;if(!TN.autoQ||!landOn()||document.hidden){LAND.qn=0;return;}const ms=dt*1000;if(ms>200)return;LAND.qa=(LAND.qa==null?16:LAND.qa)*0.97+ms*0.03;LAND.qn=(LAND.qn||0)+1;if(LAND.qn<150)return;if(LAND.qa>27&&LAND.q>0){LAND.q--;LAND.qn=0;LAND.qa=16;}}
function cityShown(c){return !(c.fd?c.fd(VEH.x,VEH.z)>c.far:Math.hypot(c.x-VEH.x,c.z-VEH.z)>c.r+(c.far||1400));}
// 5つ目の輪は、画面に入る区画だけを描く（続いている区画はまとめて1回で）
function ldBlocks(g){const M=VPm;let a=-1,e=0,n=0;const go=()=>{if(a>=0){gl.drawElements(gl.TRIANGLES,e-a,gl.UNSIGNED_INT,a*4);n+=e-a;a=-1;}},k=Math.hypot(M[0]+M[3],M[4]+M[7],M[8]+M[11]);
  for(const[o,c,x,y,z,r]of g.bk){const p=ldRot([x-VEH.x,y-VEH.y,z-VEH.z]),cw=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15],cx=M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12];
    if(cw<-r||cx<-cw-r*k||cx>cw+r*k||Math.max(Math.abs(x-VEH.x),Math.abs(z-VEH.z))<2900)continue;if(a>=0&&o===e)e=o+c;else{go();a=o;e=o+c;}}go();PERF.cnt&&PERF.cnt(n/3);}
function landTerrain(sky,WM){const P=LAND.PT,u=P.u;ldUni(P,1);gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniformMatrix4fv(u.uModel,false,WM);gl.uniform3fv(u.uLight,sky.light);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uHz,HAZE.map(v=>v/255));
  gl.uniform4f(u.uCtr,CRT.cx,CRT.cz,11500,landTC()||!(STG.cur>=0)?0:1);const tw=new Float32Array(32),T0=new Float32Array(32);(MAP.draws||MAP.cities).forEach((c,n)=>{if(LTM.has(n)&&cityShown(c))tw[n+1]=1;});
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);let inr=null;
  const f4=LAND.q>1&&LAND.G[4].live&&!landTC();for(const g of LAND.G){if(!g.live||landTC()&&g.i||g.i===(f4?3:4))continue;const S=g.S;gl.uniform4f(u.uHoleR,inr?inr[0]:0,inr?inr[1]:0,inr?inr[2]-S*1.2:-1,0);gl.uniform4f(u.uIn,inr?inr[0]:0,inr?inr[1]:0,inr?inr[2]:-1e6,S);gl.uniform1fv(u.uTw,g.i?tw:T0);gl.uniform1f(u.uSink,g.i?S*0.06+0.4:0);gl.polygonOffset(g.i>1?2:1,g.i>1?8:g.i?2:1);gl.bindVertexArray(g.vao);if(g.i===4)ldBlocks(g);else{gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0);PERF.cnt&&PERF.cnt(g.n/3);}inr=g.live;}
  gl.polygonOffset(1,1);gl.bindVertexArray(null);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PM.p);}
