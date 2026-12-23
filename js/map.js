'use strict';
/* マップ・地形（荒野・クレーター・地形・目印・資源と遺跡・霧と空・天気）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
/* ==== WEAP-END ==== */
/* ================= 荒野 ================= */
const WORLD={rocks:[],pebbles:[],mesas:[],stars:[]};
(function buildWorld(){
  const R=rng(7);const span=140;
  for(let k=0;k<70;k++){
    const side=R()<0.5?-1:1;const z=side*(9+R()*55);const x=-span/2+R()*span;const s=0.3+Math.pow(R(),2.2)*3.2;
    const col=lerp3(hx('#8a6a4c'),hx('#b08a64'),R());
    const parts=[boxPart(x-s,0,z-s*0.8,x+s,s*1.1,z+s*0.8,col)];
    if(s>1)parts.push(boxPart(x-s*0.6,s*1.1,z-s*0.5,x+s*0.5,s*1.6,z+s*0.4,lerp3(col,[200,170,130],0.2)));
    WORLD.rocks.push({x,parts,span});
  }
  for(let k=0;k<110;k++){const x=-span/2+R()*span,z=(R()*2-1)*45;if(Math.abs(z)<W/2+2.5&&R()<0.7)continue;const s=0.4+R()*1.8;
    WORLD.pebbles.push({x,z,s,c:R()<0.5?'rgba(120,85,55,0.22)':'rgba(240,210,170,0.18)',span});}
  for(let k=0;k<14;k++){const a=k/14*Math.PI*2+R()*0.3,d=150+R()*60;const x=Math.cos(a)*d,z=Math.sin(a)*d;const w=12+R()*25,h=8+R()*22;
    WORLD.mesas.push(boxPart(x-w,0,z-w*0.7,x+w,h,z+w*0.7,'#a0705a',{top:'#b88a6a'}));
    WORLD.mesas.push(boxPart(x-w*0.6,h,z-w*0.4,x+w*0.5,h+h*0.35,z+w*0.4,'#9a6a54',{top:'#b08066'}));}
  for(let k=0;k<160;k++){const az=R()*Math.PI*2,el=0.05+R()*1.4;WORLD.stars.push([Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az),0.4+R()*0.6]);}
})();
let dust=[];


/* ================= 広い荒野（運転して移動するマップ） ================= */
// 1枚のマップ（MAPS×MAPS m）。高さ・地面の種類・道・岩や崖・都市と遺跡
// クレーターの世界（作者が選択 2026-12-16）：直径約50km。まわりは越えられない山稜（谷が5か所）、中心は物語が進むと入れる不可侵地域
const MAPS=52000,MAPV=5; // 4：ガルナを山脈の中腹へ移し、山稜のふもとの計算を直した。5：すり鉢型の段（2026-12-18）
var GRN={c:null}; // ガルナの街（下の garInit）
var LUM={c:null},LMZ={RF:520,RI:468,RP:620,D:-10,LIP:110,OUT:950,DU:250,DR:195,CH:85,DH:100}; // ルーメ（下の lumInit）
var TRS={s:null,W:null}; // 巨大輸送船の残骸（下の trsFrame）
var ARC={s:null,W:null},ARZ={R:620,H:150,P:46,B:830,N:3},ARHOLE=-1; // 滅びた未来都市アルコ（下の arcFrame）。R＝塔の腕の基準の半径、H＝大穴の半径、P＝渦の筋の間、B＝黒い渦の半径、N＝1周で内へ入る筋の数
var VGA={s:null,W:null},VGZ={L:980,R:105,SN:0.515,CS:0.857,LEG:[60,235]}; // 墜落した宇宙船〈ヴェガ〉（下の vgaFrame）
var SKP={c:null},SKZ={U:760,GV:355,T:[[-1150,42,300],[-895,74,560],[-600,82,640],[-280,88,700],[60,92,745],[700,128,790]],H:[780,1130,380,235]}; // 南の検問所（下の skpInit）。T＝塔[v・太さ・高さ]、H＝右の丘
var SKL={c:null},SLZ={LU:2900,LV:100,CU:5252,IU:285,IV:560, // 塩湖のケルと沈んだ塔の都市セレス（下の kelInit）
  // 湖へ突き出た陸（[u0,v0,u1,v1,太さ0,太さ1]）：ケルの半島・砂州・岬・小島・入り江の腕、セレスの向こう岸の砂州
  P:[[120,-250,560,-300,250,130],[130,-640,690,-560,85,50],[60,-1060,860,-1010,300,170],[180,235,420,250,95,48],[455,545,590,590,62,70],
    [110,-750,330,-800,120,80],[190,880,560,960,60,20],[230,1270,690,1340,70,22],[330,1660,820,1800,90,25],[60,60,190,90,150,90],
    [6900,-1500,5950,-1010,270,14],[6800,-2100,5450,-1650,330,14],[7000,-700,6250,-640,200,12],[6950,1500,5900,1080,280,14],[6600,2200,5150,1750,330,14],[7000,620,6330,560,170,12]],
  M:[[690,-565,62,30],[330,250,92,17],[560,-1000,160,16]], // 小さな丘（u,v,半径,高さ）
  R:[[0,0],[-190,-120],[-430,-330],[-560,-620],[-600,-1000],[-520,-1500],[-330,-2000],[60,-2500],[900,-3000],[2100,-3350],[3300,-3650]]}; // 南の検問所への道
var DRN={c:null},DRZ={MD:160,HO:536,CA0:546,CA1:572,RD0:585,RD1:625,RT0:645,RT1:640,RO:705,RH:30}; // ドレン交易所（下の drnInit）
var KLZ={c:null},KCL=['#f2e6d0','#ead8bc','#f6ecdc','#e2d0b2','#ecd6b8','#f4e0c4','#dcc8aa','#efe0c8','#e6d4bc','#f0d8c0'],KAC=['#3a6a9a','#b84a3a','#d0a040','#5a8a5a']; // クラーゾの大穴と輪の町（下の klzInit）
var CHL={c:null},CHD={u:-640,v:-250,r:236,h:120,hill:90},CL2=['#f6dccb','#f2e6d6','#fae8da','#eed4c2','#f8f0e4','#e8c6b2','#f4e2ce','#f6d8cc','#ecdcc4','#fbf2ea'],AC2=['#c84a3a','#3a7aa8','#e0a830','#5a9a50']; // チャルカムの街と湖（下の chkFrame・chkInit）
const CRT={cx:26000,cz:26000,foot:22000,rim:25000,zone:5000,vals:[],gouge:315*Math.PI/180};
// ガルナへの道：古代の兵器がえぐった切り通し（作者が選択 2026-12-16）。底は山の中腹（高さ約200m）まで上る
const angD=(a,b)=>{let d=Math.abs(a-b)%(Math.PI*2);return d>Math.PI?Math.PI*2-d:d;}; // 向きの差（0〜180°）
// 切り通しの幅：入り口からは細い道（底の幅 約240m）、奥のガルナの所で広がる（約800m）
const gougeK=(a,r)=>{const w=r<23300?120:120+Math.min(1,(r-23300)/600)*280;return smooth01((w+180-angD(a,CRT.gouge)*r)/180);};
const crtR=(x,z)=>Math.hypot(x-CRT.cx,z-CRT.cz);
// 山稜のふもと（谷のある向きでは奥へ入りこむ）
// 5つの谷はなくした（作者の指示 2026-12-22「山脈の谷を無くす」）。vals に向きを入れれば、また谷ができる
function ridgeFoot0(a){let f=CRT.foot;for(const v of CRT.vals){const d=angD(a,v)*CRT.foot;if(d<420)f+=1800*smooth01(1-d/420);}return f;} // 谷だけ
function ridgeFoot(x,z){const a=Math.atan2(z-CRT.cz,x-CRT.cx);return ridgeFoot0(a)+2700*gougeK(a,Math.hypot(x-CRT.cx,z-CRT.cz));}
// 中心の不可侵地域に入れるか（物語の第一部を終えるか、試験モード）
const zoneOpen=()=>(typeof TESTMODE!=='undefined'&&TESTMODE)||(typeof JOBST!=='undefined'&&typeof STORY!=='undefined'&&JOBST.story.ch>=STORY.length);
const MAP={cities:[],ruins:[],roads:[],grid:null,rockCells:new Map()};
// 格子の角の値を覚えておく（同じ所のまわりを続けて調べることが多いので、速くなる。値は前と同じ）
const VNK=new Float64Array(65536),VNX=new Int32Array(16384).fill(-2e9),VNZ=new Int32Array(16384),VNS=new Float64Array(16384);
function vnh(a,b,s){const n=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return n-Math.floor(n);}
function vnoise(x,z,seed){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,q=(Math.imul(seed|0,7919)+Math.imul(xi,101)+Math.imul(zi,1009))&16383,w=q<<2;
  if(VNX[q]!==xi||VNZ[q]!==zi||VNS[q]!==seed){VNX[q]=xi;VNZ[q]=zi;VNS[q]=seed;VNK[w]=vnh(xi,zi,seed);VNK[w+1]=vnh(xi+1,zi,seed);VNK[w+2]=vnh(xi,zi+1,seed);VNK[w+3]=vnh(xi+1,zi+1,seed);}
  const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf),a=VNK[w],b=VNK[w+1],c=VNK[w+2],d=VNK[w+3];return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1;}
function fbm(x,z,seed,oct){let s=0,a=1,f=1,n=0;for(let k=0;k<oct;k++){s+=vnoise(x*f,z*f,seed+k*13)*a;n+=a;a*=0.5;f*=2.03;}return s/n;}
const smooth01=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
// 道からの距離（近い道の区間だけ見る）
// RDS＝最後に調べた所の、道の右か左か（＋と−）。まわり9区画の道の区間は、区画ごとにまとめて覚えておく
// RDK＝その道の大きさ（1＝踏み固めた大きな街道・0＝小さな道）、RDA＝道にそった長さ
let RDG=null,RDC=null,RDX=NaN,RDZ=NaN,RDB=1e9,RDS=1,RDK=0,RDA=0;
function roadDist(x,z){const g=MAP.grid;if(!g)return 1e9;if(x===RDX&&z===RDZ&&g===RDG)return RDB;if(g!==RDG){RDG=g;RDC=new Map();}
  const cx=Math.floor(x/100),cz=Math.floor(z/100),k=cx*65536+cz;let L=RDC.get(k);
  if(L===undefined){L=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const l=g.get((cx+dx)+','+(cz+dz));if(l)for(const s of l)if(!L.includes(s))L.push(s);}if(!L.length)L=null;if(RDC.size>60000)RDC.clear();RDC.set(k,L);}
  let best=1e9;if(L)for(const s of L){const ax=s[0],az=s[1],vx=s[2]-ax,vz=s[3]-az,t=clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz||1),0,1),px=x-ax-vx*t,pz=z-az-vz*t,d=Math.hypot(px,pz);if(d<best){best=d;RDS=vx*pz-vz*px<0?-1:1;RDK=s[9]||0;RDA=(s[10]||0)+t*(s[11]||0);}}
  RDX=x;RDZ=z;RDB=best;return best;}
// わだちの残る道（街道ではない、通りやすい所。崖を越えられる坂や大きな遺跡へ向かう。js/trail-data.js）からの距離
let TRG=null,TRC=null,TRX=NaN,TRZ=NaN,TRB=1e9,TRS1=1;
const TRL=[];
function trailInit(){TRG=new Map();TRC=new Map();TRX=NaN;TRL.length=0;if(typeof TRAILS==='undefined')return;for(const P of TRAILS){const L=[];for(let i=0;i+3<P.length;i+=2)L.push([P[i],P[i+1],P[i+2],P[i+3]]);TRL.push(L);for(const s of L)for(let gx=Math.floor(Math.min(s[0],s[2])/100);gx<=Math.floor(Math.max(s[0],s[2])/100);gx++)for(let gz=Math.floor(Math.min(s[1],s[3])/100);gz<=Math.floor(Math.max(s[1],s[3])/100);gz++){const k=gx*65536+gz;let l=TRG.get(k);if(!l)TRG.set(k,l=[]);l.push(s);}}}
function trailDist(x,z){if(!TRG)trailInit();if(x===TRX&&z===TRZ)return TRB;const cx=Math.floor(x/100),cz=Math.floor(z/100),k=cx*65536+cz;let L=TRC.get(k);
  if(L===undefined){L=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=TRG.get((cx+a)*65536+cz+b);if(l)for(const s of l)if(!L.includes(s))L.push(s);}if(!L.length)L=null;if(TRC.size>60000)TRC.clear();TRC.set(k,L);}
  let best=1e9;if(L)for(const s of L){const vx=s[2]-s[0],vz=s[3]-s[1],t=clamp(((x-s[0])*vx+(z-s[1])*vz)/(vx*vx+vz*vz||1),0,1),px=x-s[0]-vx*t,pz=z-s[1]-vz*t,d=Math.hypot(px,pz);if(d<best){best=d;TRS1=vx*pz-vz*px<0?-1:1;}}
  TRX=x;TRZ=z;return TRB=best;}
// 中の段（D）と外の台地（E）を平らにする効きめ（0〜1）。作者の指示 2026-12-22「DとEのどちらも比較的平坦にして、なだらかで広い砂丘や荒れた平地を多くして通行を容易にする」
let FLX=NaN,FLZ=NaN,FLK=0;
function flatK(x,z){if(x===FLX&&z===FLZ)return FLK;if(typeof BOWL==='undefined'||!BOWL.ready)return 0;FLX=x;FLZ=z;const r=crtR(x,z);if(r<9000)return FLK=0;
  return FLK=smooth01((r-bowlR(BOWL.S[1],Math.atan2(z-CRT.cz,x-CRT.cx))-120)/700)*smooth01((CRT.foot+150-r)/500);}
function noiseH(x,z){const f=flatK(x,z);return fbm(x/260,z/260,3,4)*9*(1-0.8*f)+fbm(x/70,z/70,11,3)*2.2*(1-0.72*f)+Math.max(0,fbm(x/900,z/900,29,2))*16*(1-0.5*f)+fbm(x/3000,z/3000,37,2)*14+bioH(x,z);}
// 荒野の地形の種類（作者が選択 2026-12-16）：砂丘・赤い岩場・ひび割れた荒地・塩の原。数kmの広さでゆっくり入れ替わる
const BIOT={dune:0.2,rock:0.22,crack:0.2,salt:0.12};
let BIOC=[NaN,NaN,null,NaN,NaN,null];
function bioW(x,z){const C=BIOC;if(x===C[0]&&z===C[1])return C[2];if(x===C[3]&&z===C[4])return C[5];const w=bioW0(x,z);C[3]=C[0];C[4]=C[1];C[5]=C[2];C[0]=x;C[1]=z;C[2]=w;return w;}
function bioW0(x,z){const w={dune:0,rock:0,crack:0,salt:0};if(typeof CRT==='undefined')return w;const r=Math.hypot(x-CRT.cx,z-CRT.cz);if(r<CRT.zone+150||r>CRT.foot+200)return w;
  const sm=(v,t)=>smooth01((v-t)/0.07),a=Math.atan2(z-CRT.cz,x-CRT.cx);
  // 塩の原：ケルとセレスのまわり（南東）に広がる
  w.salt=sm(Math.cos(a-0.87)*0.55+fbm(x/1400,z/1400,211,2)*0.55-Math.abs(r-10500)/8000,BIOT.salt);
  const o=1-w.salt,f=flatK(x,z);w.dune=sm(fbm(x/3800,z/3800,223,2),BIOT.dune-0.17*f)*o; // D と E では砂丘と荒れた平地を広く、赤い岩場を狭く
  w.rock=sm(fbm(x/3000,z/3000,227,2),BIOT.rock+0.2*f)*o*(1-w.dune);
  w.crack=sm(fbm(x/2600,z/2600,229,2),BIOT.crack-0.22*f)*o*(1-w.dune)*(1-w.rock);
  if(MG){const m=mgW(x,z);if(m>0){const d=mgA(2,x,z),ne=x-CRT.cx>Math.abs(z-CRT.cz)*0.35&&z<CRT.cz-(x-CRT.cx)*0.34,q=1-m*(1-(1-d)*(ne?0.6:1));w.rock*=q;w.crack=w.crack*(1-m)+m*(1-d)*Math.max(w.crack,w.dune*0.8);w.salt*=1-m*d;w.dune=w.dune*(1-m)+m*d;const k=smooth01(mgA(4,x,z)*2.2);if(k>0){w.dune*=1-k;w.crack*=1-k;w.salt*=1-k;w.rock+=(1-w.rock)*k;}}} // 火星の形の所：砂丘の所は砂、ほかはひび割れた荒地を多く
  const e=Math.max(0,Math.min(1,(CRT.foot-r)/400));for(const k in w)w[k]*=e;return w;}
function bioMain(x,z){const w=bioW(x,z);let b='',m=0.5;for(const k in w)if(w[k]>m){m=w[k];b=k;}return b;}
// 砂丘の尾根（0〜1）。風の向きにそろった、片側がなだらかで片側が急な砂の山
function duneRidge(x,z){const c=0.8,s=0.6,u=x*c+z*s;let p=u/160+fbm(x/520,z/520,233,2)*2.2;p-=Math.floor(p);const Y=p=>{p-=Math.floor(p);return p<0.78?Math.pow(p/0.78,1.4):Math.pow((1-p)/0.22,0.9);},y=Y(p-0.028)*0.25+Y(p)*0.5+Y(p+0.028)*0.25;let q=u/41+fbm(x/170,z/170,243,2)*1.5;q-=Math.floor(q);q=q<0.74?q/0.74:(1-q)/0.26; // 尾根はとがらせ、間に小さな砂丘を重ねる（2026-12-19）
  return y*(0.74+0.36*fbm(x/600,z/600,235,2))+q*0.085*(1-y*0.6);}
// なだらかで広い砂丘（D と E）。間が約600m、高さ約27mで、どちらの側もゆるい（いちばん急な所で約11°）
function duneSoft(x,z){const u=x*0.8+z*0.6;let p=u/600+fbm(x/1500,z/1500,233,2)*1.5;p-=Math.floor(p);const y=p<0.6?p/0.6:(1-p)/0.4;return y*y*(3-2*y)*(0.72+0.5*fbm(x/1100,z/1100,235,2));}
// 大きな地形（作者が選択 2026-12-16）：丘と谷、段々の崖、涸れ川。塩の原とひび割れた荒地では平らにならす
function riverK(x,z){const v=Math.abs(fbm(x/2400,z/2400,261,3)+fbm(x/260,z/260,263,2)*0.05);return smooth01(1-v/0.028);}
function reliefH(x,z){let h=fbm(x/760,z/760,251,3)*26;const e=fbm(x/1800,z/1800,253,2)*4+4,f=e-Math.floor(e);h+=(Math.floor(e)+smooth01((f-0.9)/0.1))*9-36;return h;}
function bioH(x,z){const w=bioW(x,z);if(typeof CRT==='undefined')return 0;const rc=Math.hypot(x-CRT.cx,z-CRT.cz),ek=clamp((CRT.foot-rc)/600,0,1)*clamp((rc-CRT.zone)/400,0,1);
  const f=flatK(x,z),n1=1-0.72*f,n2=1-0.8*f,n3=1-0.5*f; // n1〜n3 は noiseH と同じ弱め方
  let h=ek?ek*((f<1?reliefH(x,z)*(1-f):0)+(f?fbm(x/1700,z/1700,251,2)*13*f:0))*(1-w.salt*0.9)*(1-w.crack*0.5)-ek*riverK(x,z)*7*(1-0.7*f):0;
  if(w.dune)h+=w.dune*((f<1?duneRidge(x,z)*19*(1-f):0)+(f?duneSoft(x,z)*27*f:0));
  if(w.rock)h+=w.rock*(Math.abs(fbm(x/160,z/160,239,2))*7+Math.max(0,fbm(x/520,z/520,241,2))*14)*(1-0.7*f);
  if(w.crack)h-=w.crack*(fbm(x/70,z/70,11,3)*2.2*n1+fbm(x/260,z/260,3,4)*6*n2);
  if(w.salt)h-=w.salt*0.92*(fbm(x/70,z/70,11,3)*2.2*n1+fbm(x/260,z/260,3,4)*9*n2+Math.max(0,fbm(x/900,z/900,29,2))*14*n3);
  return h;}
// ひび割れ・塩の模様：大きさ s の多角形の縁からの近さ（0＝縁）
function cellEdge(x,z,sz){const gx=Math.floor(x/sz),gz=Math.floor(z/sz);let d1=1e9,d2=1e9;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const cx=gx+i,cz=gz+j;let n=Math.sin(cx*127.1+cz*311.7)*43758.5453;n-=Math.floor(n);let m=Math.sin(cx*269.5+cz*183.3)*43758.5453;m-=Math.floor(m);
    const d=Math.hypot(x-(cx+0.15+n*0.7)*sz,z-(cz+0.15+m*0.7)*sz);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
  return d2-d1;}
// すり鉢型の段（作者が選択 2026-12-18。全体で1000m以上の差）：外側の高原（約＋600m）から、3段の大きな崖で中心の底（約−400m）へ下がる。
// 段は資源の珍しさの境目（16.5・12.5・8.5km）のあたりで、うねる。崖は登れず、道の通る所と崩れた斜面（自然の坂）だけ坂になる
const BOWL={k:280/22000,b0:-420,S:[{R:8500,D:230,seed:401},{R:12500,D:250,seed:411},{R:16500,D:280,seed:421,soft:3600}],N:720,W:140,RAMP:2400,ready:false};
const bowlG=r=>BOWL.b0+BOWL.k*r; // 段を除いたゆるい上り（中心ほど低い）
function bowlInit(){const N=BOWL.N,R=rng(1218);
  // 街と大きな遺跡の上には崖を通さない（街のまわりは平地。作者の指示 2026-12-18：ハルシャ・ドレンは平地）
  const keep=MAP.cities.filter(c=>c.name!=='塩湖のケル'&&c.name!=='ガルナ'&&c.name!=='タリアリ').map(c=>({x:c.x,z:c.z,m:c.name==='南の検問所'?2450:c.r+1200,edge:-1}));
  if(CHL.c){const p=chkW(CHL.LU,0,CHL.LV);keep.push({x:p[0],z:p[2],m:3700,edge:-1});} // チャルカムの湖にも崖を通さない
  for(const [km,deg,r] of[[7,330,430],[7,160,400],[9,230,340]]){const a=deg*Math.PI/180;keep.push({x:CRT.cx+Math.cos(a)*km*1000,z:CRT.cz+Math.sin(a)*km*1000,m:r+550,edge:-1});}
  BOWL.S.forEach((s,si)=>{s.r=new Float32Array(N);
    for(let i=0;i<N;i++){const a=i/N*Math.PI*2;s.r[i]=s.R+fbm(Math.cos(a)*2.2,Math.sin(a)*2.2,s.seed,3)*1300+fbm(Math.cos(a)*14,Math.sin(a)*14,s.seed+5,2)*220;}
    for(const c of keep){const rc=crtR(c.x,c.z),ac=Math.atan2(c.z-CRT.cz,c.x-CRT.cx),i0=Math.round(((ac/(Math.PI*2))%1+1)%1*N)%N,E=c.edge===si,side=E||s.r[i0]<rc?-1:1,tgt=rc+side*c.m;
      if(!E&&Math.abs(s.r[i0]-rc)>c.m+2500)continue;
      for(let i=0;i<N;i++){const a=i/N*Math.PI*2,da=angD(a,ac)*rc,wg=smooth01(1-da/(c.m+1800));if(wg<=0)continue;const cur=s.r[i];
        s.r[i]=cur+((E?tgt:side<0?Math.min(cur,tgt):Math.max(cur,tgt))-cur)*wg;}}
    s.pass=[];const np=5+Math.floor(R()*3);for(let q=0;q<np;q++)s.pass.push((q+R()*0.7)/np*Math.PI*2);}); // 崩れた斜面（自然の坂）
  kelBowl(BOWL.S);BOWL.ready=true;FLX=NaN;BIOC=[NaN,NaN,null,NaN,NaN,null];talInit();}
function bowlR(s,a){const N=BOWL.N,f=((a/(Math.PI*2))%1+1)%1*N,i=Math.floor(f)%N,t=f-Math.floor(f);return s.r[i]+(s.r[(i+1)%N]-s.r[i])*t;}
// 道までの遠さ（350mまで正しい。roadDist は近くのマスしか調べないので、道のわきの坂に四角い段ができていた）
let RFG=null;
function roadFar(x,z){if(!RFG||RFG.g!==MAP.grid){const c=50,n=Math.ceil(MAPS/c),D=new Float32Array(n*n).fill(400),R=7;for(const rd of MAP.roads)for(const s of rd){const vx=s[2]-s[0],vz=s[3]-s[1],q=vx*vx+vz*vz||1;for(let j=Math.max(0,Math.floor(Math.min(s[1],s[3])/c)-R);j<=Math.min(n-1,Math.floor(Math.max(s[1],s[3])/c)+R);j++)for(let i=Math.max(0,Math.floor(Math.min(s[0],s[2])/c)-R);i<=Math.min(n-1,Math.floor(Math.max(s[0],s[2])/c)+R);i++){const X=(i+0.5)*c,Z=(j+0.5)*c,t=clamp(((X-s[0])*vx+(Z-s[1])*vz)/q,0,1),d=Math.hypot(X-s[0]-vx*t,Z-s[1]-vz*t);if(d<D[j*n+i])D[j*n+i]=d;}}RFG={g:MAP.grid,n,D};}
  const n=RFG.n,u=x/50-0.5,v=z/50-0.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=n-1||j>=n-1)return 400;const a=u-i,b=v-j,D=RFG.D,k=j*n+i;return(D[k]*(1-a)+D[k+1]*a)*(1-b)+(D[k+n]*(1-a)+D[k+n+1]*a)*b;}
// 段の崖の強さ（0〜1。坂の所は0に近い）
// soft＝崖にせず、その幅（m）のゆるい斜面にする（作者の指示 2026-12-22「DとEの間の断崖を無くして、自由に行き来できるように」。平均 約4.5°）
function bowlStep(x,z,r,a,s){const d=r-bowlR(s,a);if(s.soft)return[smooth01(d/s.soft+0.5),1,d];if(d>1600)return[1,0,d];if(d<-1600)return[0,0,d];
  let ramp=0;for(const p of s.pass){const da=angD(a,p)*r;if(da<700)ramp=Math.max(ramp,smooth01(1-(da-180)/500));}
  if(Math.abs(d)<1400&&MAP.grid){const rd=roadFar(x,z);if(rd<260)ramp=Math.max(ramp,smooth01(1-(rd-70)/190));}
  const w=BOWL.W+(BOWL.RAMP-BOWL.W)*ramp,dj=d+(fbm(x/110,z/110,431,3)*80+fbm(x/30,z/30,433,2)*12)*(1-ramp); // 崖の線は岩らしくぎざぎざに
  return[smooth01((dj+w/2)/w),ramp,d];}
function bowlH(x,z,r,a){let h=bowlG(r);if(!BOWL.ready)return h;for(const s of BOWL.S){const t=bowlStep(x,z,r,a,s)[0];h+=s.D*t;}return h;}
function mgCliff(x,z){const r=crtR(x,z),a=Math.atan2(z-CRT.cz,x-CRT.cx);for(const s of BOWL.S){if(s.soft)continue;if(Math.abs(r-bowlR(s,a))<560)return bowlStep(x,z,r,a,s)[1]<0.5&&Math.hypot(rawH(x+7,z)-rawH(x-7,z),rawH(x,z+7)-rawH(x,z-7))/14>0.7;}return false;}
// 崖のそば（m 以内）か。坂の所は崖に数えない
function bowlCliff(x,z,m){if(!BOWL.ready)return false;const mg=!m&&MG&&mgW(x,z)>0.5; // 火星の形の崖は線からのずれが大きいので、本当の急さで決める
  if(mg)return mgCliff(x,z);const r=crtR(x,z),a=Math.atan2(z-CRT.cz,x-CRT.cx);for(const s of BOWL.S){const d=r-bowlR(s,a);if(Math.abs(d)<m+120&&bowlStep(x,z,r,a,s)[1]<0.5)return true;}return false;}
const bowlTop=()=>bowlG(0)+BOWL.S.reduce((v,s)=>v+s.D,0); // 外側の高原（段をすべて上った後）の高さの土台
// クレーターの形の高さ：底はすり鉢型、ふもとから外は山稜（約1500m）。切り通しの底は中腹まで上る
// タリアリは山稜の中腹（作者の指示 2026-12-18「タリアリの位置を山岳の中腹にして、今の不自然な台地は消す」）
// 山の斜面を削った棚の上の街。ふもとの入り口から、山の斜面を横切って上る山道（約3.5km）で行く
const TAL={on:false,c:null,P:[],H0:0,H1:0,W:18,F:85};
function talInit(){const t=MAP.cities.find(c=>c.name==='タリアリ');TAL.on=false;if(!t||!t.path)return;TAL.c=t;TAL.P=t.path;
  TAL.H1=liftH0(t.x,t.z);TAL.H0=liftH0(t.path[0][0],t.path[0][1]);let cum=0;TAL.cum=[0];for(let i=1;i<TAL.P.length;i++){cum+=Math.hypot(TAL.P[i][0]-TAL.P[i-1][0],TAL.P[i][1]-TAL.P[i-1][1]);TAL.cum.push(cum);}TAL.len=cum;TAL.on=true;TAL.a0=Math.atan2(t.z-CRT.cz,t.x-CRT.cx);t.far=2600;t.edge=1;t.fa=4200;
  const at=r=>{for(let i=TAL.P.length-1;i>0;i--){const a=TAL.P[i-1],b=TAL.P[i],da=Math.hypot(a[0]-t.x,a[1]-t.z),db=Math.hypot(b[0]-t.x,b[1]-t.z);if(da>=r&&db<=r){const k=(r-db)/((da-db)||1);return[b[0]+(a[0]-b[0])*k,b[1]+(a[1]-b[1])*k];}}return TAL.P[0];};
  const A=at(TALB.RH+30),Bp=at(TALB.RB-10),L=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]);TAL.B={ax:A[0],az:A[1],bx:Bp[0],bz:Bp[1],L,ux:(Bp[0]-A[0])/L,uz:(Bp[1]-A[1])/L};talPathInit();}
// 山道の高さ：道にそって山の形を測り、いちばん急な所でも約4.4°までにならす。道の近くだけ調べられるよう、100mのマスに分けておく
function talPathInit(){const P=TAL.P,n=P.length,c=TAL.c;const base=P.map(([x,z])=>{const b=liftH0(x,z);return b+(TAL.H1-b)*talBasinW(x,z);});let H=base.slice();
  const m=P.findIndex(p=>Math.hypot(p[0]-c.x,p[1]-c.z)<TALB.RB+20);for(let i=m;i<n;i++)H[i]=TAL.H1;const fix=i=>i===0||i>=m;
  for(let t=0;t<40;t++){const Q=H.slice();for(let i=1;i<m;i++)H[i]=(Q[i-1]+2*Q[i]+Q[i+1])/4;}
  const len=TAL.cum[m]-TAL.cum[0],G=Math.max(Math.tan(4.4*Math.PI/180),(TAL.H1-H[0])/len*1.12);
  for(let t=0;t<4000;t++){let e=0;for(let i=1;i<=m;i++){const l=(TAL.cum[i]-TAL.cum[i-1])*G,q=H[i]-H[i-1],o=Math.abs(q)-l;if(o>0.01){e=Math.max(e,o);const g=Math.sign(q)*o,a=fix(i-1)?0:1,b=fix(i)?0:1;if(a+b){H[i-1]+=g*a/(a+b);H[i]-=g*b/(a+b);}}}if(e<0.05)break;}
  TAL.HP=H;TAL.g=new Map();const R=TAL.W+TAL.F;for(let i=1;i<=m;i++){const a=P[i-1],b=P[i];for(let gx=Math.floor((Math.min(a[0],b[0])-R)/100);gx<=Math.floor((Math.max(a[0],b[0])+R)/100);gx++)for(let gz=Math.floor((Math.min(a[1],b[1])-R)/100);gz<=Math.floor((Math.max(a[1],b[1])+R)/100);gz++){const k=gx*65536+gz;let l=TAL.g.get(k);if(!l)TAL.g.set(k,l=[]);l.push(i);}}}
// 近い山道の [重み, 高さ]。折り返しでは、両側の道の高さを近さで混ぜる
function talPathH(x,z){const L=TAL.g&&TAL.g.get(Math.floor(x/100)*65536+Math.floor(z/100));if(!L)return[0,0];const c=TAL.c,P=TAL.P;if(Math.hypot(x-c.x,z-c.z)<TALB.RB-30)return[0,0]; // 谷の中は橋（道はない）
  let bl=1e9,a=0,b=0;for(const i of L){const ax=P[i-1][0],az=P[i-1][1],vx=P[i][0]-ax,vz=P[i][1]-az,t=clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz||1),0,1),lat=Math.hypot(x-ax-vx*t,z-az-vz*t);if(lat>TAL.W+TAL.F)continue;if(lat<bl)bl=lat;const w=1/Math.pow(lat*lat+20,2);a+=w*(TAL.HP[i-1]+(TAL.HP[i]-TAL.HP[i-1])*t);b+=w;}
  return b?[smooth01(1-(bl-TAL.W)/TAL.F),a/b]:[0,0];}
// 山道と街の棚：[重み(0〜1), その所の高さ]
function talK(x,z){if(!TAL.on)return[0,0];const c=TAL.c,d=Math.hypot(x-c.x,z-c.z);if(d>4700)return[0,0];
  const w=smooth01(1-(d-c.r-60)/160),q=talPathH(x,z);return q[0]>w?q:[w,TAL.H1];}
// タリアリの街（作者の絵 IMG_1225 2026-12-18「高地に近く高い標高で、平地側の周囲は浅く広い谷になり、長い橋が架けられています」）
//   山の中腹の高い所。街は家がぎっしり積み重なった丘で、てっぺんに白い細い塔。平地側のまわりは浅く広い谷（山の中腹にかかった谷）で、山道の終わりから谷の上を長い橋で街の前へ渡る。
var TALB={RH:330,HM:215,RB:1800,DV:70,DW:13,SK:1500},TERDRAW=false;
function talLoc(x,z){const c=TAL.c,a=TAL.a0,dx=x-c.x,dz=z-c.z;return[dx*Math.cos(a)+dz*Math.sin(a),-dx*Math.sin(a)+dz*Math.cos(a)];} // [山の方へ, 横へ]
function talAw(o,d){return smooth01((-o/(d||1)+0.45)/0.6);} // 平地側ほど1（山の側は0）
function talBasinW(x,z){if(!TAL.on||!TAL.c||!TAL.a0&&TAL.a0!==0)return 0;const c=TAL.c,d=Math.hypot(x-c.x,z-c.z);if(d>TALB.RB+TALB.SK)return 0;const o=talLoc(x,z)[0];return talAw(o,d)*(d<TALB.RB?1:1-smooth01((d-TALB.RB)/TALB.SK));}
function talHillM(d,x,z){const q=d/TALB.RH;if(q>=1)return 0;const c0=1-Math.pow(q,1.35),k=c0*9,n=Math.floor(k),f=k-n;return TALB.HM*(n+smooth01((f-0.5)/0.5))/9+fbm(x/40,z/40,1901,2)*5*c0;} // 段々の丘
// 街と山稜の間を埋める街の尾根（作者の指示 2026-12-18「街と山稜の間も街と壁で埋めて」）。丘のてっぺんから山の側へ、段々の尾根が山稜の斜面までつながる
var TFL={OE:950,W0:330,W1:390};
function talFillW(o){return TFL.W0+(TFL.W1-TFL.W0)*clamp(o/TFL.OE,0,1);}
function talFillM(x,z){if(!TAL.on||!TAL.c)return 0;const [o,t]=talLoc(x,z);if(o<=0||o>TFL.OE)return 0;const w=talFillW(o),q=Math.abs(t)/w;if(q>=1)return 0;
  const c0=(1-Math.pow(q,1.35))*(1+o*0.00012),k=c0*9,n=Math.floor(k),f=k-n;return (TALB.HM*(n+smooth01((f-0.5)/0.5))/9+o*0.03*c0+fbm(x/40,z/40,1901,2)*5*c0)*(o>TFL.OE-60?1-smooth01((o-TFL.OE+60)/60):1);}
// 橋の終わりの洞窟の入り口（作者の指示 2026-12-18「橋の終わりの街への入り口を奥深い洞窟にする」）。s＝口から外へ（中は負）、l＝横
var TCV={W:22,SP:17,DEEP:72,F:14};
function talRockW(s_){return 86+fbm(s_/30,1,1941,2)*9;}
function talRockP(s_,l){const w=talRockW(s_),q=Math.abs(l)/w;if(q>=1)return-99;return (58+fbm(s_/25,l/25,1943,3)*12)*Math.pow(1-q*q,0.75)+fbm(s_/7,l/7,1945,2)*3;} // 洞窟の岩山の高さ（口からの前後 s・横 l）
function talCave(x,z){const c=TAL.c,B=TAL.B;if(!B)return[1e9,1e9];const dx=B.ax-c.x,dz=B.az-c.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,mx=c.x+ux*(TALB.RH+TCV.F),mz=c.z+uz*(TALB.RH+TCV.F),px=x-mx,pz=z-mz;return[px*ux+pz*uz,-px*uz+pz*ux];}
function talGround(x,z,h){const c=TAL.c;if(!TAL.on||!c||!c.h)return h;const d=Math.hypot(x-c.x,z-c.z);if(d>4700)return h;
  const w=talBasinW(x,z);if(w>0){const q=clamp((d-TALB.RH-50)/(TALB.RB-TALB.RH-50),0,1),sn=Math.sin(Math.PI*q),t=c.h-TALB.DV*Math.pow(sn,0.9)+fbm(x/180,z/180,1903,3)*14*sn;h+=(t-h)*w;if(d>TALB.RB)h+=(fbm(x/420,z/420,1965,3)*46-Math.abs(fbm(x/230,z/230,1967,2))*26)*4*w*(1-w);/* 谷の外の斜面の尾根と沢 */}
  if(d<TALB.RH)h=Math.max(h,c.h+talHillM(d,x,z));
  {const fm=talFillM(x,z);if(fm>0)h=Math.max(h,c.h+fm);}
  if(TAL.B&&d<TALB.RH+40){const [cs,cl]=talCave(x,z);if(cs<4&&cs>-TCV.DEEP-45&&Math.abs(cl)<TCV.W+(cs>-2?8:45))h=Math.min(h,c.h-1);} // 洞窟の中（地面をくりぬく。上は岩の屋根でふさぐ）
  const [rw,rh]=talRoad(x,z);if(rw>0)h+=(rh-h)*rw;return h;}
function talRoad(x,z){return TAL.on?talPathH(x,z):[0,0];}
// 橋の上（車両の高さだけ。地面の絵には入れない）
function talDeck(x,z){if(!TAL.on||!TAL.B)return-1e9;const B=TAL.B,dx=x-B.ax,dz=z-B.az,t=(dx*B.ux+dz*B.uz),lat=Math.abs(-dx*B.uz+dz*B.ux);if(t<-2||t>B.L+2||lat>TALB.DW)return-1e9;return TAL.c.h;}
function talHill(x,z){if(!TAL.on||!TAL.c)return false;return Math.hypot(x-TAL.c.x,z-TAL.c.z)<TALB.RH+5||talFillM(x,z)>2||talWallHit(x,z);}
function talWallHit(x,z){if(!TAL.on||!TAL.c)return false;const [o,t]=talLoc(x,z);if(o<-30||o>TFL.OE)return false;return Math.abs(Math.abs(t)-(talFillW(Math.max(0,o))+14))<8;} // 街の外の壁
function talNear(x,z){return TAL.on&&TAL.c&&Math.hypot(x-TAL.c.x,z-TAL.c.z)<TALB.RB+TALB.SK+100;}
function talPass(x,z){return talK(x,z)[0]>=0.5||talBasinW(x,z)>0.5||talRoad(x,z)[0]>=0.5;} // 山稜の斜面でも通れる所（山道・谷・街の棚）
function talOut(){if(!TAL.on||!TAL.B||typeof VEH==='undefined'||!talHill(VEH.x,VEH.z))return false;const B=TAL.B;VEH.x=B.ax+B.ux*25;VEH.z=B.az+B.uz*25;VEH.h=Math.atan2(TAL.c.z-VEH.z,TAL.c.x-VEH.x);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function liftH(x,z){const b=liftH0(x,z);if(!TAL.on)return b;const [w,h]=talK(x,z);return w>0?b+(h-b)*w:b;}
// ガルナへの道すじ（作者が描いた線 2026-12-18「入り口までの道を線で描いたような有機的なルートに、低い崖を足す」）
// u＝ガルナからの切り通しの向きの距離（奥が＋）、v＝横。点を滑らかにつないで10mごとの表にする
const GRDP=[[-2950,0],[-2700,25],[-2450,-30],[-2200,20],[-1950,-35],[-1700,10],[-1450,55],[-1250,85],[-1110,60],[-1050,0],[-1000,-60],[-950,-75],[-880,-50],[-800,-22],[-720,35],[-650,95],[-560,100],[-450,65],[-380,30],[-300,-20],[-200,-40],[-100,-10],[0,0]];
const GRDT=(()=>{const P=GRDP,T=[];for(let u=-2950;u<=0;u+=10){let i=0;while(i<P.length-2&&P[i+1][0]<u)i++;const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],t=(u-p1[0])/(p2[0]-p1[0]);
  T.push(0.5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t*t+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t*t*t));}return T;})();
function garRoadV(u){const x=(clamp(u,-2950,0)+2950)/10,i=Math.min(GRDT.length-2,Math.floor(x)),f=x-i;return GRDT[i]*(1-f)+GRDT[i+1]*f;}
// 道の両側の低い崖：道から30〜55m（うねって変わる）離れると約8〜18m上がり、さらに外にもう1段
function garBench(x,z){const dx=x-CRT.cx,dz=z-CRT.cz,ca=Math.cos(CRT.gouge),sa=Math.sin(CRT.gouge),u=dx*ca+dz*sa-24100;if(u<-2850||u>-400)return 0;const v=-dx*sa+dz*ca;
  const fade=smooth01((u+2850)/250)*smooth01((-400-u)/180),d=Math.abs(v-garRoadV(u)),sd=v>garRoadV(u)?1:-1;
  const D1=34+16*fbm(u/120,sd*3,701,2)+8*Math.sin(u/57+sd),H1=17+8*fbm(u/160,sd*5,703,2),D2=D1+40+20*fbm(u/150,sd*7,707,2),H2=12+7*fbm(u/140,sd*9,709,2);
  return fade*(H1*smooth01((d-D1)/4)+H2*smooth01((d-D2)/4));}
function liftH0(x,z){const r=crtR(x,z),a=Math.atan2(z-CRT.cz,x-CRT.cx);if(r<CRT.foot*0.9)return bowlH(x,z,r,a);
  const f=ridgeFoot0(a),P=bowlTop()+BOWL.k*f,wall=rr=>{const t=clamp((rr-f)/2600,0,1.6);const h=P+Math.pow(t,1.35)*1000*(0.8+fbm(x/700,z/700,91,3)*0.35)+t*fbm(x/90,z/90,93,2)*24,o=smooth01((rr-24700)/1000);return o>0?h+(P+420-(rr-26000)*0.03+fbm(x/1400,z/1400,99,4)*170-h)*o:h;}; // 尾根の外側（地図の外）は、縁の裏の斜面として低く下る（2026-12-22。前は外ほど高いままで、尾根の線が見えなかった）
  const base=r<f?bowlH(x,z,r,a):wall(r),g=gougeK(a,r);if(g<=0)return base;
  // 切り通しの底：まわりの山の半分ほどの高さで上り、ガルナの所（中腹）で平らになる
  const floor=P+(wall(Math.min(r,24300))-P)*0.55+garBench(x,z);return base+(Math.min(base,floor)-base)*g;}
// 火星の形の表がある所（js/mars.js）は表の高さを使い、ふちでは今までの計算と混ぜる
function rawH(x,z){const w=MG?mgW(x,z):0;if(w>0){let m=mgH(x,z);if(m===m){m=mgRock(x,z,m);return w>=1?m:m*w+rawH0(x,z)*(1-w);}}return rawH0(x,z);}
function rawH0(x,z){let n=noiseH(x,z);if(TAL.on){const w=talK(x,z)[0];if(w>0)n*=1-0.8*w;}return n+liftH(x,z);} // タリアリの山道と棚は細かい凸凹を弱める
// 道の勾配：道にそって地面の高さを測り、なだらかにして（最大約9°）、道の両側を切り通しと土手でなじませる（2026-12-19。前は40mごとに段ができて、道の途中でつかえた）
// 道の区間 s に s[4]・s[5]＝両はしの高さ、s[6]・s[7]＝効きめ（街が自分で道を作る所では0）、s[8]＝道の番号
function roadGradeInit(){MAP.rg=false;const G=Math.tan(9*Math.PI/180);MAP.roads.forEach((rd,ri)=>{if(!rd.length)return;
    const P=[[rd[0][0],rd[0][1]]];for(const s of rd)P.push([s[2],s[3]]);const n=P.length,D=[0];for(let i=1;i<n;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    const base=P.map(p=>groundH(p[0],p[1])),own=P.map(([x,z])=>(KLZ.c&&klzNear(x,z))||talNear(x,z)||lumNear(x,z)||kelNear(x,z)||skpNear(x,z)||MAP.cities.some(c=>c!==GRN.c&&Math.hypot(x-c.x,z-c.z)<(c===HSH.c&&HSH.rE?HSH.rE(Math.atan2(z-c.z,x-c.x)):c.r)+30)?0:1);
    const W=own.slice();for(let i=0;i<n;i++)if(own[i])for(let k=1;k<=5;k++)if(own[i-k]===0||own[i+k]===0){W[i]=(k-1)/5;break;}
    let H=base.slice();for(let t=0;t<3;t++){const Q=H.slice();for(let i=0;i<n;i++){if(!W[i])continue;let a=0,b=0;for(let k=-3;k<=3;k++){const q=Q[clamp(i+k,0,n-1)],w=4-Math.abs(k);a+=q*w;b+=w;}H[i]=a/b;}}
    for(let t=0;t<60;t++){let m=0;for(let i=1;i<n;i++){const l=(D[i]-D[i-1])*G,e=H[i]-H[i-1],o=Math.abs(e)-l;if(o>0.01){m=Math.max(m,o);const g=Math.sign(e)*o,a=W[i-1]?1:0,b=W[i]?1:0;if(a+b){H[i-1]+=g*a/(a+b);H[i]-=g*b/(a+b);}}}if(m<0.05)break;}
    rd.forEach((s,i)=>{s[4]=H[i];s[5]=H[i+1];s[6]=W[i];s[7]=W[i+1];s[8]=ri;});});MAP.rg=true;}
const RGB=[];
function roadGrade(x,z,h){if(roadDist(x,z)>62)return h;const L=RDC.get(Math.floor(x/100)*65536+Math.floor(z/100));if(!L)return h;RGB.length=0;
  for(const s of L){const vx=s[2]-s[0],vz=s[3]-s[1],t=clamp(((x-s[0])*vx+(z-s[1])*vz)/(vx*vx+vz*vz||1),0,1),d=Math.hypot(x-s[0]-vx*t,z-s[1]-vz*t);if(d>62)continue;const q=RGB[s[8]];if(!q)RGB[s[8]]=[d,s,t];else if(d<q[0]){q[0]=d;q[1]=s;q[2]=t;}}
  let a=0,b=0,m=0;for(const q of RGB){if(!q)continue;const s=q[1],w=1/(1+q[0]*q[0]*0.04),e=(s[6]+(s[7]-s[6])*q[2])*smooth01((62-q[0])/50);a+=w*(s[4]+(s[5]-s[4])*q[2]);b+=w;if(e>m)m=e;}
  return b?h+(a/b-h)*m:h;}
// 地面の高さ（都市と道の近くはならす）
function groundH(x,z){let h=rawH(x,z);
  for(const c of MAP.cities){if(TAL.on&&c===TAL.c)continue;const d=Math.hypot(x-c.x,z-c.z),cr=(HSH&&c===HSH.c&&HSH.rE)?HSH.rE(Math.atan2(z-c.z,x-c.x)):c.r,bw=c===GRN.c&&d<cr+700?200+500*gougeK(Math.atan2(z-CRT.cz,x-CRT.cx),Math.hypot(x-CRT.cx,z-CRT.cz)):200;if(d<cr+bw){const k=smooth01(1-(d-cr)/bw);h+=(c.h-h)*k;}} // ガルナは切り通しの底だけ、街へゆるく上る（道が急にならないよう）
  if(VAL&&VAL.c&&VAL.FP)h=valGround(x,z,h); // ヴァラの街の土台のまわり
  if(KLZ.c)h=klzGround(x,z,h); // クラーゾの大穴と輪の町
  if(DRN.c)h=drnGround(x,z,h);
  if(LUM.c)h=lumGround(x,z,h); // ルーメの大穴 // ドレン交易所の土塁と塔の遺跡の土台
  if(TAL.on)h=talGround(x,z,h); // タリアリの丘と浅く広い谷
  if(CHL.c)h=chkGround(x,z,h); // チャルカムの湖・丸屋根の丘・向こう岸の台地
  if(SKL.c)h=kelGround(x,z,h); // 塩湖とケルの赤い尾根、セレスの島
  if(SKP.c)h=skpGround(x,z,h); // 南の検問所の砂の尾根・防壁のすそ・右の丘
  if(TRS.s)h=trsGround(x,z,h); // 輸送船のまわりの黒い土の尾根
  if(ARC.s)h=arcGround(x,z,h); // アルコの渦と大穴
  if(VGA.s)h=vgaGround(x,z,h); // ヴェガのまわりの焦土と砂の丘
  if(MAP.mkg)h=rkPad(x,z,h); // 大きな残骸と埋もれた街の足元（ruins.js）
  if(HAM.L.length)h=hamPad(x,z,h); // 街道の集落の足元（js/hamlets.js）
  h=siteH(x,z,h);
  if(HSH.c)h-=hshDrop(x,z);if(MAP.rg)h=roadGrade(x,z,h); /* 道の勾配 */ // ハルシャのまわりの砂は壁のすそで低い
  if(TAL.on&&!TERDRAW){const dk=talDeck(x,z);if(dk>h)h=dk;} // タリアリの橋の上
  return h;}
// 地面の種類：0=固い地面、1=砂地、2=岩場、3=道、4=街路
const SURF=[{name:'固い地面',spd:1.0,col:[176,138,98]},{name:'砂地',spd:0.7,col:[214,180,128]},{name:'岩場',spd:0.6,col:[138,110,86]},{name:'道',spd:1.35,col:[118,94,72]},{name:'街の中',spd:1.1,col:[150,128,104]},
  {name:'不可侵地域',spd:0.8,col:[74,58,84]},{name:'山稜の岩肌',spd:0.5,col:[112,88,70]}];
function cityOf(x,z){for(const c of MAP.cities)if(Math.hypot(x-c.x,z-c.z)<c.r)return c;return null;}
var SURF_TRAIL;
// 山稜の岩肌の始まり（ふもとの線からのずれm）。まっすぐな境目にならないよう、谷の出口では奥へ、尾根の先では手前へうねらせる（2026-12-22）
function rimEdge(x,z){return 110+fbm(x/520,z/520,1221,3)*330+fbm(x/90,z/90,1223,2)*60;}
function surfAt(x,z){if(roadDist(x,z)<(RDK?8:5))return 3;{const q=cityOf(x,z);if(q&&q!==SKL.c&&q!==SKP.c)return 4;}if(SURF_TRAIL&&!TERDRAW&&trailDist(x,z)<4.5)return SURF_TRAIL;const cr=crtR(x,z);if(cr<CRT.zone+(fbm(x/120,z/120,97,2)*40))return 5;if(cr>21700){const f=ridgeFoot(x,z);if(cr>f+(MG?rimEdge(x,z):60))return 6;}const ss=siteSurf(x,z);if(ss>=0)return ss;
  {const mw=MG?mgW(x,z):0;if(mw>0.5?mgA(1,x,z)>0.5&&cr<ridgeFoot(x,z):cr>CRT.zone+400&&cr<CRT.foot-600&&riverK(x,z)>0.55)return SURF_RIVER;}
  const bm=bioMain(x,z);if(bm)return bm==='dune'&&flatK(x,z)>0.5?SURF_DSOFT:SURF_BIO[bm];
  const a=fbm(x/180,z/180,41,3),b=fbm(x/140,z/140,57,3);if(b>0.28)return 2;if(a<-0.18)return 1;return 0;}
(function buildMap(){const R=rng(2024);
  // 街10か所（中心からの距離km・向き°・種類）。並びは今までの5つが先（番号で呼んでいる所がある）
  const C=[['ハルシャ','起点の町',19,135,'oasis'],['ドレン交易所','交易の拠点',13,175,'trade'],['塩湖のケル','塩湖の集落',12,40,'village'],['鉄塔市ヴァラ','高い鉄塔の街',18,15,'oasis'],['南の検問所','街道の関所',15,90,'trade'],
    ['チャルカム','湖のオアシス都市',17,255,'oasis'],['ガルナ','山脈の中腹の交易所',24.1,315,'trade'],['タリアリ','風の高台の集落',20,200,'village'],['クラーゾ','崖の町',11,290,'village'],['ルーメ','中心を見張る集落',10,120,'village']];
  for(const [name,desc,km,deg,kind] of C){const a=deg*Math.PI/180;MAP.cities.push({name,desc,kind,x:Math.round(CRT.cx+Math.cos(a)*km*1000),z:Math.round(CRT.cz+Math.sin(a)*km*1000),r:name==='ガルナ'?380:kind==='oasis'?650:kind==='trade'?550:400,h:0});}
  {const ch=MAP.cities[5];ch.r=1000;chkFrame(ch);}{const k=MAP.cities.find(q=>q.name==='クラーゾ');k.r=860;}{const l=MAP.cities.find(q=>q.name==='ルーメ');l.r=740;} // ルーメは大穴のまわり（作者の絵 2026-12-18） // クラーゾは大穴のまわりの輪の町（作者の絵 2026-12-18） // チャルカムはハルシャより大きく、外側に大きな湖（作者の指示 2026-12-18）
  {const s=MAP.cities[4];s.r=520;skpFrame(s);}{const k=MAP.cities[2];k.r=620;kelFrame(k);} // ケルは塩湖の岸。湖の中にセレス（作者の絵 2026-12-18）
  {const g=MAP.cities[6];g.via=[Math.round(CRT.cx+Math.cos(CRT.gouge)*21200),Math.round(CRT.cz+Math.sin(CRT.gouge)*21200)];} // ガルナへの道は切り通しの入り口を通る
  {const g=MAP.cities[6],A=[Math.cos(CRT.gouge),Math.sin(CRT.gouge)],B=[-Math.sin(CRT.gouge),Math.cos(CRT.gouge)],u0=21200-Math.hypot(g.x-CRT.cx,g.z-CRT.cz),P=[];
    // 切り通しの中の道は、作者が描いた線のようにうねって上る（garRoadV。両側は低い崖 garBench）
    for(let u=u0+30;u<=-20;u+=30){const v=garRoadV(u)*Math.min(1,(u-u0)/200);P.push([Math.round(g.x+u*A[0]+v*B[0]),Math.round(g.z+u*A[1]+v*B[1])]);}
    P.push([g.x,g.z]);g.viaPath=P;}
  {const t=MAP.cities[7],a0=200*Math.PI/180,f0=ridgeFoot0(a0),rT=f0+1500;t.x=Math.round(CRT.cx+Math.cos(a0)*rT);t.z=Math.round(CRT.cz+Math.sin(a0)*rT);t.desc='山の中腹の集落';
    // 山道：ふもとの入り口から斜面を横切り、少しずつ上る（ふもとから離れる量を、山の高さに合わせて増やす）
    const n=28,ag=a0+0.17;t.path=[];for(let k=0;k<=n;k++){const u=k/n,a=ag+(a0-ag)*u,fr=ridgeFoot0(a);t.path.push([CRT.cx+Math.cos(a)*(fr-250+(rT-fr+250)*Math.pow(u,1.25)),CRT.cz+Math.sin(a)*(fr-250+(rT-fr+250)*Math.pow(u,1.25))]);}
    // つづら折り（作者の指示 2026-12-22「斜度を低くしてつづら折りで有機的な道に」）：ふもとから橋の手前まで、[街からの距離, 街から見た向き°] の点をなめらかにつなぐ。橋から先は前のまま
    {const A=[[3950,-39],[3640,-34.5],[3420,-28],[3270,-21],[3160,-14],[3080,-8.5],[2970,-6],[2880,-10],[2850,-17],[2800,-24],[2765,-31],[2700,-37],[2600,-40.4],[2490,-39.5],[2440,-34],[2420,-27.5],[2370,-21],[2330,-14.5],[2250,-10.5],[2150,-12],[2110,-18],[2100,-24.5],[2045,-31],[2000,-36.3],[1940,-39.9],[1850,-40.6]];
      const i0=t.path.findIndex(p=>Math.hypot(p[0]-t.x,p[1]-t.z)<1800),Q=[t.path[0]];for(const [d,g] of A)Q.push([t.x+Math.cos(g*Math.PI/180)*d,t.z+Math.sin(g*Math.PI/180)*d]);Q.push(t.path[i0],t.path[i0+1]);
      const N=[];for(let i=0;i+2<Q.length;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[i+1],d=Q[i+2],m=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/28));for(let k=0;k<m;k++){const u=k/m;N.push([0,1].map(e=>0.5*(2*b[e]+(c[e]-a[e])*u+(2*a[e]-5*b[e]+4*c[e]-d[e])*u*u+(3*b[e]-3*c[e]+d[e]-a[e])*u*u*u)));}}
      const W=N.map((p,i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(N.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=Math.min(1,i/12,(N.length-1-i)/12)*(fbm(i/7,3.3,1961,2)*46);return[p[0]-(b[1]-a[1])/l*e,p[1]+(b[0]-a[0])/l*e];}); /* 手で引いたような小さなうねり */t.path=W.concat(t.path.slice(i0));}
    t.via=[Math.round(t.path[0][0]),Math.round(t.path[0][1])];t.viaPath=t.path.slice(1);} // タリアリへの道は山道の入り口を通る
  // 道：都市どうしをゆるく曲がった線でつなぐ（町の中心から）
  const links=[[0,1],[1,7],[0,4],[4,2],[2,3],[3,6],[6,5],[5,7],[5,8],[8,6],[1,9],[9,4],[0,7]];MAP.links=links;
  for(const [a,b] of links){let A=MAP.cities[a],B=MAP.cities[b];if(A.via)[A,B]=[B,A];const T=B.via||[B.x,B.z];const pts=[[A.x,A.z]];const n=24,dx=T[0]-A.x,dz=T[1]-A.z,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
    const bend=(R()-0.5)*len*0.22,w2=(R()-0.5)*len*0.06,w3=(R()-0.5)*len*0.015;for(let k=1;k<n;k++){const t=k/n;const off=Math.sin(t*Math.PI)*bend+Math.sin(t*Math.PI*3)*w2+Math.sin(t*Math.PI*11)*w3;pts.push([A.x+dx*t+nx*off,A.z+dz*t+nz*off]);}pts.push(T);if(B.viaPath)for(const q of B.viaPath)pts.push(q);else if(B.via)for(let k=1;k<=12;k++){const t=k/12;pts.push([T[0]+(B.x-T[0])*t,T[1]+(B.z-T[1])*t]);}
    const road=[];for(let k=0;k+1<pts.length;k++){const p=pts[k],q=pts[k+1];const m=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/30);for(let s=0;s<m;s++){const t0=s/m,t1=(s+1)/m;road.push([p[0]+(q[0]-p[0])*t0,p[1]+(q[1]-p[1])*t0,p[0]+(q[0]-p[0])*t1,p[1]+(q[1]-p[1])*t1]);}}
    MAP.roads.push(road);}
  // クラーゾの道は家並みの輪の外で終わる（車両は輪の外で止まって「入る」）
  {const k=MAP.cities.find(q=>q.name==='クラーゾ');for(let i=0;i<MAP.roads.length;i++)MAP.roads[i]=MAP.roads[i].filter(s=>Math.hypot((s[0]+s[2])/2-k.x,(s[1]+s[3])/2-k.z)>905);}
  // ルーメの道は大穴のふちで終わる
  {const l=MAP.cities.find(q=>q.name==='ルーメ');for(let i=0;i<MAP.roads.length;i++)MAP.roads[i]=MAP.roads[i].filter(s=>Math.hypot((s[0]+s[2])/2-l.x,(s[1]+s[3])/2-l.z)>700);}
  // 湖に入った道は岸の外へ出す
  kelRoads();skpRoads();
  MAP.roadPush=0;for(const road of MAP.roads)for(const q of road){for(const o of[0,2]){let p=chkPush(q[o],q[o+1],70);p=kelPush(p[0],p[1],60);if(p[0]!==q[o]||p[1]!==q[o+1]){q[o]=p[0];q[o+1]=p[1];MAP.roadPush++;}}}
  // 街を回る街道と村の道（js/road-data.js）
  if(typeof ROADX!=='undefined')for(const[,b,p]of ROADX){const r=[];for(let i=0;i+3<p.length;i+=2)r.push([p[i],p[i+1],p[i+2],p[i+3]]);r.big=b;MAP.roads.push(r);}
  // 2本の道が重なる所は1本分だけ入れる（向きが逆の道が重なると、わだちの左右が入れ替わって模様が乱れる）
  // 道の大きさ：街と街を結ぶ太い街道（1）と、山や穴の町へ行く小さな道（0）。s[10]・s[11]＝道にそった長さ
  MAP.roads.forEach((rd,i)=>{const big=[1,1,1,1,1,0,0,1,0,0,0,0,0][i]??rd.big;let a=0;for(const s of rd){const l=Math.hypot(s[2]-s[0],s[3]-s[1]);s[9]=big&&Math.hypot((s[0]+s[2])/2-CRT.cx,(s[1]+s[3])/2-CRT.cz)<21600?1:0;s[10]=a;s[11]=l;a+=l;}});
  MAP.grid=new Map();const RK=new Set(),rk=(a,b)=>Math.round(a/2)+','+Math.round(b/2);for(const road of MAP.roads)for(const s of road){const ka=rk(s[0],s[1]),kb=rk(s[2],s[3]);if(RK.has(ka+'/'+kb)||RK.has(kb+'/'+ka))continue;RK.add(ka+'/'+kb);const x0=Math.floor(Math.min(s[0],s[2])/100),x1=Math.floor(Math.max(s[0],s[2])/100),z0=Math.floor(Math.min(s[1],s[3])/100),z1=Math.floor(Math.max(s[1],s[3])/100);
    for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){const k=gx+','+gz;if(!MAP.grid.has(k))MAP.grid.set(k,[]);MAP.grid.get(k).push(s);}}
  bowlInit();for(const c of MAP.cities)c.h=rawH(c.x,c.z);hshInit();valInit();garInit();chkInit();klzInit();drnInit();lumInit();kelInit();skpInit(); // 段の崖は道と街を見て作るので、道のあとで高さを決める
})();
// 岩と崖：250mのマスごとに決まった並びで作る（通れない）
const RCELL=250;
function rocksIn(cx,cz){const key=cx+','+cz;let r=MAP.rockCells.get(key);if(r)return r;r=[];
  if(cx>=0&&cz>=0&&cx*RCELL<MAPS&&cz*RCELL<MAPS){const R=rng((cx*7919+cz*104729)%2147483646+1);
    // 地形の種類で岩の数と形を変える（赤い岩場は多く、砂丘・塩の原は少ない）
    const cb=bioMain(cx*RCELL+RCELL/2,cz*RCELL+RCELL/2);const nm={rock:2.2,dune:0.35,salt:0.9,crack:0.6}[cb]||1;
    const n=Math.floor((R()*4.2+(fbm(cx/6,cz/6,71,2)>0.2?3:0))*nm+(cb==='rock'?2:0));
    for(let q=0;q<n;q++){const x=cx*RCELL+R()*RCELL,z=cz*RCELL+R()*RCELL;const b=bioMain(x,z);const big=R()<(b==='rock'?0.2:b==='salt'||b==='dune'?0.04:0.12);let rr=big?18+R()*30:2.5+Math.pow(R(),1.6)*9;
      let st=b==='rock'?(big?'mesa':R()<0.4?'hoodoo':'boulder'):b==='dune'?'buried':b==='salt'?(R()<0.75?'saltm':'boulder'):b==='crack'?(R()<0.6?'slab':'boulder'):'boulder';
      if(st==='hoodoo')rr=Math.max(3,rr*0.8);
      if(roadDist(x,z)<rr+28||trailDist(x,z)<rr+16)continue;if(MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+rr+60))continue;if(lakeSDw(x,z)<rr+25||skpKeep(x,z,rr)||vgaKeep(x,z,rr-60)||arcKeep(x,z,rr)||trsKeep(x,z,rr))continue;{const q=rkAt(x,z);if(q&&q[1]<q[0].ext+rr+12)continue;}if(sitesNear(x,z,rr+10).length)continue;
      if(r.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+rr+6))continue;
      const h=big?14+R()*26:rr*(0.8+R()*0.9);r.push({x,z,r:rr,h:st==='hoodoo'?h*1.9+4:st==='saltm'?h*0.35:st==='slab'?h*0.4:st==='buried'?h*0.55:h,big,s:R(),st,b,rot:R()*6.28});}
    // 小さなかけら（ruins.js の RKJ）
    {const Q=rng((cx*3571+cz*9341)%2147483646+7);for(let q=0;q<3;q++){const x=cx*RCELL+Q()*RCELL,z=cz*RCELL+Q()*RCELL,rr=3+Q()*3.5,s=Q(),rot=Q()*6.28;if(Q()<0.72)continue;if(roadDist(x,z)<rr+28||trailDist(x,z)<rr+16||MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+rr+60)||lakeSDw(x,z)<rr+25||skpKeep(x,z,rr)||vgaKeep(x,z,rr-60)||arcKeep(x,z,rr)||trsKeep(x,z,rr)||sitesNear(x,z,rr+10).length||r.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+rr+6))continue;const k=rkAt(x,z);if(k&&k[1]<k[0].ext+rr+12)continue;r.push({x,z,r:rr,h:rr,big:false,s,st:'junk',rot});}}
    // 鉱脈の岩肌：鉱脈のまわりに、中身の色の岩が顔を出す
    for(const v of sitesNear(cx*RCELL+RCELL/2,cz*RCELL+RCELL/2,RCELL)){if(v.kind!=='vein'||Math.floor(v.x/RCELL)!==cx||Math.floor(v.z/RCELL)!==cz)continue;
      const k=4+Math.floor(R()*4);for(let q=0;q<k;q++){const a=R()*6.28,d=(stMineP(v)||v).r*(1.12+R()*0.3),rr=2+R()*3.5,x=v.x+Math.cos(a)*d,z=v.z+Math.sin(a)*d;
        if(roadDist(x,z)<rr+28||trailDist(x,z)<rr+16)continue;if(r.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+rr+3))continue;r.push({x,z,r:rr,h:rr*(1.1+R()*0.9),big:false,s:R(),st:'vein',res:v.res,rot:R()*6.28});}}}
  // 崖や急な斜面に顔を出す鉱石の岩（見た目だけ。作者の指示 2026-12-22「鉱石はランダムに既存の岩や崖にも出現するように」）
  if(cx>=0&&cz>=0&&cx*RCELL<MAPS&&cz*RCELL<MAPS){const Q=rng((cx*5023+cz*6367)%2147483646+19);let n=0;for(let q=0;q<8&&n<2;q++){const x=cx*RCELL+Q()*RCELL,z=cz*RCELL+Q()*RCELL,s=Q(),rr=2.8+Q()*4,t=Q(),e=5;if(crtR(x,z)>24200)continue;const a=rawH(x+e,z)-rawH(x-e,z),b=rawH(x,z+e)-rawH(x,z-e),g=Math.hypot(a,b)/(2*e);if(g<0.62||g>1.7)continue;
    if(roadDist(x,z)<rr+28||trailDist(x,z)<rr+16||MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+rr+60)||lakeSDw(x,z)<rr+25||skpKeep(x,z,rr)||vgaKeep(x,z,rr-60)||arcKeep(x,z,rr)||trsKeep(x,z,rr)||sitesNear(x,z,rr+10).length||r.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+rr+4))continue;const k=rkAt(x,z);if(k&&k[1]<k[0].ext+rr+12)continue;n++;r.push({x,z,r:rr,h:rr*(0.9+Q()*0.7),big:false,s,st:'orec',b:bioMain(x,z),rot:Q()*6.28,ore:t<0.5?'iron':t<0.88?'copper':'silver',dn:Math.atan2(-b,-a)});}}
  // D と E は岩を約5分の1に（大岩は置かない。作者の指示 2026-12-22「障害物を減らして、バイクやタイヤで通行しやすく」）
  r=r.filter(o=>{if(stMineWay(o.x,o.z,o.r)||hamAt(o.x,o.z,215+o.r)||chkField(o.x,o.z))return false;/* 集落と畑の中は岩を置かない *//* 採掘場の入口の前は空ける */if(o.st!=='vein'&&flatK(o.x,o.z)>0.4&&(o.big||o.r>9||o.s>0.24))return false;if(o.r<5||o.st==='vein'||o.st==='orec')return true;const e=o.r,t=TERDRAW;TERDRAW=true;let a=1e9,b=-1e9;for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const g=groundH(o.x+i*e,o.z+j*e);a=Math.min(a,g);b=Math.max(b,g);}TERDRAW=t;return b-a<e*(o.big?0.62:1.1);}); // 急な崖に刺さる大岩は置かない
  MAP.rockCells.set(key,r);return r;}
function rocksNear(x,z,rad){const out=[];const a=Math.floor((x-rad)/RCELL),b=Math.floor((x+rad)/RCELL),c=Math.floor((z-rad)/RCELL),d=Math.floor((z+rad)/RCELL);
  for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)for(const o of rocksIn(i,j))if(Math.abs(o.x-x)<rad+o.r&&Math.abs(o.z-z)<rad+o.r)out.push(o);
  if(HAM.L.length)hamHit(x,z,rad,out);if(MAP.marks||MAP.cities.length)for(const m of marksAll())if(Math.hypot(m.x-x,m.z-z)<rad+m.ext+20)for(const q of m.cols)if(Math.abs(q[0]-x)<rad+q[2]&&Math.abs(q[1]-z)<rad+q[2])out.push({x:q[0],z:q[1],r:q[2],big:true,mark:1,m:m.t&&m.t.n});
  return out;}
// 岩（車両のまわり）
// 岩の色（地形の種類ごと）と、鉱脈の色
const ROCKPAL={'':[[138,106,76],[176,138,100]],rock:[[150,82,56],[196,124,82]],dune:[[168,132,92],[196,160,112]],salt:[[226,222,212],[244,242,236]],crack:[[140,128,112],[172,158,136]],dark:[[82,76,72],[110,100,92]],
  iron:[[132,62,40],[196,104,62]],copper:[[58,120,104],[112,192,160]],silver:[[150,154,162],[222,228,236]]};
function rockParts(x0,z0,rad){return rkRocks(x0,z0,rad);} // 形は ruins.js
// 遠くの目印（作者が選択 2026-12-16）：巨大な台地・岩山の尖塔・塔の遺跡・墜落船・岩のアーチ。霧の先は背景に影で描き、近づくと本物になる
const MARKFOG=[40,6500];
// 目印の場所は決まった表（js/place-data.js の MARK0）。D と E では通りやすいよう約半分に減らした（2026-12-22）。足元の高さは今の地形から測る
function marksAll(){if(MAP.marks)return MAP.marks;const M=[];
  for(const [k,tt,sc,x,z,r,h,ext,th,s] of MARK0){if(!tt&&MG&&mgW(x,z)>0.5&&(k==='butte'||k==='spire'&&x>31000&&z<21500))continue; /* 火星の形の所の岩山は、地面そのものの隆起で作る */const t=tt?RKT[k]:null,b=bioMain(x,z);let gy=1e9;
    if(t){let a=0;for(let i=0;i<13;i++){const q=i*2.4,d=i?ext*(i%3===0?1:i%3===1?0.7:0.4):0;a+=groundH(x+Math.cos(q)*d,z+Math.sin(q)*d)/13;}M.push({k,t,sc,x,z,r,h,ext,th,s,b,gy:a});continue;}
    for(const [u,v] of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])gy=Math.min(gy,groundH(x+u*ext*0.8,z+v*ext*0.8));M.push({k,x,z,r,h,ext,th,s,b,gy:gy-3});}
  for(const o of M){o.cols=[];const c=Math.cos(o.th),sn=Math.sin(o.th);
    if(o.t)o.cols=rkCols(o);
    else if(o.k==='arch')for(const g of[-1,1])o.cols.push([o.x+c*g*o.r,o.z+sn*g*o.r,o.r*0.34]);
    else o.cols.push([o.x,o.z,o.k==='butte'?o.r*1.42:o.r*1.75]);}
  MAP.marks=M;rkGrid();return M;}
function markCol(o){if(o.t)return RKD[o.k]?[RKD[o.k].a,RKD[o.k].a]:[[110,96,84],[130,112,96]];const p=ROCKPAL[o.b==='salt'?'dark':o.b||'']||ROCKPAL[''];return o.b===''||!o.b?[[164,104,70],[196,134,90]]:p;}
// 目印の形を、高さの段（半径・下の高さ・上の高さ）の並びにする（丸い物）
// 段：[下の半径, 下の高さ, 上の高さ, ずれx, ずれz, 上の半径（無ければ下と同じ）]
function markTiers(o){const r=o.r,h=o.h,T=[],R=rng(Math.floor(o.x*7+o.z));
  if(o.k==='butte'){T.push([r*1.6,0,h*0.3,0,0,r*1.04]); // 崩れた岩のすそ野
    const n=5+Math.floor(R()*3);let y=h*0.3,rr=r*1.04;for(let i=0;i<n;i++){const y1=i===n-1?h:y+(h-y)/(n-i)*(0.7+R()*0.6),r1=rr*(0.95+R()*0.05);T.push([rr,y,y1,(R()-0.5)*r*0.06,(R()-0.5)*r*0.06,r1]);y=y1;rr=r1*(0.97+R()*0.03);}
    if(R()<0.6)T.push([r*(0.25+R()*0.2),h,h*(1.08+R()*0.12),(R()-0.5)*r*0.8,(R()-0.5)*r*0.5,r*0.15]);}
  else if(o.k==='spire'){T.push([r*2.2,0,h*0.16,0,0,r*1.05]);let y=h*0.16;for(let i=0;i<6;i++){const a=i*1.9+o.s*6,y1=y+(h-y)/(6-i)*(0.8+R()*0.4),r0=r*(1.05-i*0.12),r1=r*(1-i*0.13)*(i===5?0.6:0.95);T.push([r0,y,i===5?h:y1,Math.cos(a)*r*0.08*i/3,Math.sin(a)*r*0.08*i/3,r1]);y=y1;}}
  return T;}
function frustY(cx,cz,r0,r1,y0,y1,n,col,opt){const f=[],ref=[cx,(y0+y1)/2,cz],top=[];
  for(let i=0;i<n;i++){const a0=i/n*Math.PI*2+Math.PI/n,a1=(i+1)/n*Math.PI*2+Math.PI/n,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    f.push(polyFace([[cx+c0*r0,y0,cz+s0*r0],[cx+c1*r0,y0,cz+s1*r0],[cx+c1*r1,y1,cz+s1*r1],[cx+c0*r1,y1,cz+s0*r1]],col,ref));top.push([cx+c0*r1,y1,cz+s0*r1]);}
  f.push(polyFace(top,(opt&&opt.top)||col,ref));return partOf(f,opt);}
function markParts(x0,z0,rad){const P=[];for(const o of marksAll())if(!o.t&&Math.hypot(o.x-x0,o.z-z0)<=rad+o.ext)P.push(o._p||(o._p=partOf(rkMark(o))));else if(o._p)o._p=null;return P;} // 形は ruins.js
// 霧の先の目印を背景に影で描く（形は本物と同じ段の並び）
function markPolys(o,rx,rz){const P=[],c=Math.cos(o.th),sn=Math.sin(o.th);
  if(o.t)return rkPolys(o,rx,rz);
  if(o.k==='arch'){for(const g of[-1,1]){const px=o.x+c*g*o.r,pz=o.z+sn*g*o.r,w=o.r*0.36;P.push([[px-rx*w,pz-rz*w,-20],[px-rx*w,pz-rz*w,o.h],[px+rx*w,pz+rz*w,o.h],[px+rx*w,pz+rz*w,-20]]);}
    const a=[o.x-c*o.r*1.05,o.z-sn*o.r*1.05],b=[o.x+c*o.r*1.05,o.z+sn*o.r*1.05],t=o.r*0.15;P.push([[a[0],a[1],o.h*0.9-t],[a[0],a[1],o.h*0.9+t],[b[0],b[1],o.h*0.9+t],[b[0],b[1],o.h*0.9-t]]);return P;}
  const T=markTiers(o),L=[],Rr=[];for(const t of T){const cx=o.x+(t[3]||0),cz=o.z+(t[4]||0),t1=t[5]==null?t[0]:t[5];L.push([cx-rx*t[0],cz-rz*t[0],t[1]],[cx-rx*t1,cz-rz*t1,t[2]]);Rr.unshift([cx+rx*t[0],cz+rz*t[0],t[1]],[cx+rx*t1,cz+rz*t1,t[2]]);}
  L[0][2]=-20;Rr[Rr.length-1][2]=-20;P.push(L.concat(Rr));
  // 段ごとの帯（地層）と、日の当たる側の明るい半分
  T.forEach((t,i)=>{const cx=o.x+(t[3]||0),cz=o.z+(t[4]||0),t1=t[5]==null?t[0]:t[5];const q=[[cx-rx*t[0],cz-rz*t[0],t[1]],[cx-rx*t1,cz-rz*t1,t[2]],[cx+rx*t1,cz+rz*t1,t[2]],[cx+rx*t[0],cz+rz*t[0],t[1]]];q.k=i===0?0.04:i%2?0.1:-0.06;P.push(q);
    const hq=[[cx-rx*t[0],cz-rz*t[0],t[1]],[cx-rx*t1,cz-rz*t1,t[2]],[cx-rx*t1*0.25,cz-rz*t1*0.25,t[2]],[cx-rx*t[0]*0.25,cz-rz*t[0]*0.25,t[1]]];hq.k=0.1;P.push(hq);});
  return P;}
// 都市：城壁と門、碁盤の目の街路に建物、中央の鉄塔
function cityParts(c){if(c.ham)return hamParts(c);if(c.vega)return vgaParts();if(c.arco)return arcParts();if(c.trs)return trsParts();if(HSH.c===c)return harshaParts(c);if(typeof VAL!=='undefined'&&VAL&&VAL.c===c)return valaParts(c);if(GRN.c===c)return garaParts(c);if(CHL.c===c)return chalParts(c);if(TAL.on&&TAL.c===c)return talParts(c);if(DRN.c===c)return drnParts(c);if(LUM.c===c)return lumParts(c);if(SKL.c===c)return kelParts(c);if(SKP.c===c)return skpParts(c);if(KLZ.c===c)return klzParts(c);const parts=[];const R=rng(Math.floor(c.x*3+c.z));const y=c.h;const wallC='#8a7a64';const n=96;
  for(let k=0;k<n;k++){if(k%12===0)continue;const a0=k/n*Math.PI*2,a1=(k+1)/n*Math.PI*2;const r=c.r;const p0=[c.x+Math.cos(a0)*r,c.z+Math.sin(a0)*r],p1=[c.x+Math.cos(a1)*r,c.z+Math.sin(a1)*r];
    parts.push(beamPart([p0[0],y+4,p0[1]],[p1[0],y+4,p1[1]],8,wallC));}
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+0.2;const x=c.x+Math.cos(a)*c.r,z=c.z+Math.sin(a)*c.r;parts.push(boxPart(x-6,y,z-6,x+6,y+22,z+6,'#7a6a56',{top:'#8a7a64'}));parts.push(boxPart(x-1.2,y+22,z-1.2,x+1.2,y+24.5,z+1.2,'#ffcf70',{em:1,glow:1}));}
  const BL=48,ST=14;const cols=['#a08a6c','#8c7a64','#b49a78','#7a705e','#9a8468','#6e6456'];
  for(let gx=-c.r;gx<c.r;gx+=BL)for(let gz=-c.r;gz<c.r;gz+=BL){const bx=c.x+gx+ST/2,bz=c.z+gz+ST/2,bw=BL-ST;const d=Math.hypot(gx+BL/2,gz+BL/2);if(d>c.r-30||d<60)continue;
    if(R()<0.12)continue;const nb=d<c.r*0.45?1:R()<0.5?2:4;const tall=d<c.r*0.45?1.8:1;
    const lots=nb===1?[[0,0,bw,bw]]:nb===2?[[0,0,bw/2-3,bw],[bw/2+3,0,bw,bw]]:[[0,0,bw/2-3,bw/2-3],[bw/2+3,0,bw,bw/2-3],[0,bw/2+3,bw/2-3,bw],[bw/2+3,bw/2+3,bw,bw]];
    for(const [a0,b0,a1,b1] of lots){const h=(5+R()*16)*tall*(d<c.r*0.3?1.6:1);const col=cols[Math.floor(R()*cols.length)];const x0=bx+a0,x1=bx+a1,z0=bz+b0,z1=bz+b1;
      parts.push(boxPart(x0,y,z0,x1,y+h,z1,col,{top:shadeHex(col,1.1)}));
      if(h>8)for(let f=0;f<Math.min(5,Math.floor(h/4));f++){const yy=y+2+f*4;parts.push(boxPart(x1+0.02,yy,z0+(z1-z0)*0.2,x1+0.08,yy+1.4,z0+(z1-z0)*0.8,'#ffd890',{em:1,glow:0.2}));}}}
  parts.push(boxPart(c.x-4,y,c.z-4,c.x+4,y+90,c.z+4,'#5a5a50'));parts.push(boxPart(c.x-9,y+90,c.z-9,c.x+9,y+93,c.z+9,'#6a6a5c'));parts.push(boxPart(c.x-1.5,y+93,c.z-1.5,c.x+1.5,y+96,c.z+1.5,'#ff5030',{em:1,glow:1}));
  return parts;}
// 道の轍（線）
function roadLineParts(){const lp=partOf([]);const segs=[];for(const road of MAP.roads)for(const s of road){for(const off of[-2.2,2.2]){const len=Math.hypot(s[2]-s[0],s[3]-s[1])||1,nx=-(s[3]-s[1])/len,nz=(s[2]-s[0])/len;
      const ax=s[0]+nx*off,az=s[1]+nz*off,bx=s[2]+nx*off,bz=s[3]+nz*off;segs.push([[ax,groundH(ax,az)+0.08,az],[bx,groundH(bx,bz)+0.08,bz]]);}}
  addLines(lp,null,[0,0,0],segs,'rgba(90,70,50,0.55)',1.4);return[lp];}
// 地形のメッシュ（車両のまわり）：中心 (cx,cz) から半径 RAD、間隔 STEP
const TER={cx:null,cz:null,STEP:6,RAD:450};
function buildTerrainArrays(cx,cz){const S=TER.STEP,N=Math.round(TER.RAD*2/S),x0=cx-N*S/2,z0=cz-N*S/2;const H=new Float32Array((N+1)*(N+1)),Ty=new Uint8Array((N+1)*(N+1));
  TERDRAW=true;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=x0+i*S,z=z0+j*S;H[j*(N+1)+i]=groundH(x,z);Ty[j*(N+1)+i]=surfAt(x,z);}TERDRAW=false;TER.H={H,x0,z0,S,N};
  const T=new Float32Array(N*N*6*STRIDE);let o=0;
  const AC=new Map(),ARN=SURF_BIO&&ARC.s?ARHOLE-4:999;
  const put=(i,j,nx,ny,nz)=>{const q=j*(N+1)+i,x=x0+i*S,z=z0+j*S;const t=Ty[q];let base=SURF[t].col;if(t>=ARN&&t<=ARHOLE){base=AC.get(q);if(!base){const l=arcL(x,z);base=arcCol(l[0],l[1]);AC.set(q,base);}}else if(TRS.s&&(t===TRSURF||t===TRSURF+1)){base=AC.get(q);if(!base){const l=trsL(x,z);base=trsCol(l[0],l[1]);AC.set(q,base);}}else if(TAL.c&&t!==3){const tk=1-smooth01((Math.hypot(x-TAL.c.x,z-TAL.c.z)-1900)/700);if(tk>0)base=lerp3(base,[206,152,100],tk*0.9);}if(MAP.mkg){const sl=rkSoil(x,z);if(sl)base=lerp3(base,sl[0],sl[1]);}let v=0.93+vnoise(x*0.31,z*0.31,5)*0.07;
    if(t===SURF_BIO.crack){const e=cellEdge(x,z,64);v*=e<7?0.66+e/7*0.3:0.96+vnoise(x/40,z/40,301)*0.05;}
    else if(t===SURF_BIO.salt){const e=cellEdge(x,z,30);v*=e<4?1.04:0.86+vnoise(x/25,z/25,303)*0.04;}
    else if(t===SURF_DSOFT)v*=0.9+duneSoft(x,z)*0.12+clamp((nx*0.8+nz*0.6)*2.2,-0.18,0.18);
    else if(t===SURF_BIO.dune)v*=0.86+duneRidge(x,z)*0.2+clamp((nx*0.8+nz*0.6)*2.2,-0.18,0.18);
    else if(t===SURF_BIO.rock){const bd=Math.sin(H[q]*0.9)*0.5+0.5;v*=0.9+bd*0.16;}
    else if(t===SURF_RIVER){v*=0.9+vnoise(x/3,z/3,307)*0.08+vnoise(x/30,z/90,309)*0.08;}
    if(!(t>=ARN&&t<=ARHOLE)&&t!==TRSURF&&ny<0.86&&(t!==SURF_BIO.salt||ny<0.7)){const k=clamp((0.86-ny)/0.25,0,1);base=lerp3(base,[128,100,78],k*0.6);v*=1-k*0.12;}if(!(t>=ARN&&t<=ARHOLE)&&t!==TRSURF&&ny<0.6){const bd=Math.sin(H[q]*0.32+vnoise(x/50,z/50,311)*2.4)*0.5+0.5,k2=clamp((0.6-ny)/0.3,0,1);base=lerp3(base,bd>0.6?[150,96,70]:[112,84,66],k2*0.7);v*=0.82+bd*0.26;}/* 段の崖の地層の帯 */const out=(x<0||z<0||x>MAPS||z>MAPS)?0.7:1;
    T[o++]=x;T[o++]=H[q];T[o++]=z;T[o++]=nx;T[o++]=ny;T[o++]=nz;T[o++]=base[0]/255*v*out;T[o++]=base[1]/255*v*out;T[o++]=base[2]/255*v*out;T[o++]=0;T[o++]=0;T[o++]=0;};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h00=H[j*(N+1)+i],h10=H[j*(N+1)+i+1],h01=H[(j+1)*(N+1)+i],h11=H[(j+1)*(N+1)+i+1];
    let n1=[-(h10-h00)/S,1,-(h11-h10)/S],l=Math.hypot(...n1);n1=n1.map(v=>v/l);let n2=[-(h11-h01)/S,1,-(h01-h00)/S];l=Math.hypot(...n2);n2=n2.map(v=>v/l);
    put(i,j,...n1);put(i+1,j,...n1);put(i+1,j+1,...n1);put(i,j,...n2);put(i+1,j+1,...n2);put(i,j+1,...n2);}
  return T;}
/* ================= 地形の裏側を見せない（作者の指示 2026-12-19） ================= */
// 街の粗い地面（本当の地面のすぐ下に敷いた大きな面）に印を付ける。印の付いた面は、細かい地面を描いている近くでは描かない（js/game.js の VS_MAIN の uHole）
// 街の形を作る間は地面の高さを覚えておく（同じ所を2度調べないので、待ち時間が延びない）
function cityGround(c){const g0=groundH,M=new Map();groundH=(x,z)=>{const k=(TERDRAW?35184372088832:0)+Math.round(x*64)*4194304+Math.round(z*64);let v=M.get(k);if(v===undefined){v=g0(x,z);M.set(k,v);}return v;};
  try{if(VAL.c===c)c.STO=null;const P0=cityParts(c);stRun(c,P0);roadTrim(c);const P=markGround(P0);gsTab(c.name,gsFlat(P),(x,z)=>{const o=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=o;return h;});trimGround(P,c);return P;}finally{groundH=g0;}}
// 街の粗い地面のうち、崖をまたいで本当の地面より上に飛び出す面は描かない（そこは本物の遠い地面が見える）
function trimGround(P,c){const TM=c?(c.TRM=c.TRM||[]):[];/* 外した面。この近くでは遠い地面を沈めない（js/land.js の ldTownMask） */if(GST.off||typeof landOn!=='function'||!landOn())return 0;let n=0;
  // 壁や土手から離れた砂は、本当の遠い地面にまかせる（粗い面が上にかぶさると、街道が約450m先で消えて見えるため。2026-12-23）
  const ap=c&&(c===HSH.c?(x,z)=>Math.hypot(x-c.x,z-c.z)-HSH.rE(Math.atan2(z-c.z,x-c.x))-110:c===DRN.c?(x,z)=>Math.hypot(x-c.x,z-c.z)-c.r*1.3:c===SKP.c?(x,z)=>{const l=skpL(x,z);return skpTown(l[0],l[1])<0.02&&skpWallD(l[0],l[1])>330&&Math.hypot(l[0]-SKZ.H[0],l[1]-SKZ.H[1])>SKZ.H[2]*1.25?1:-1;}:null);
  if(ap)for(const p of P)if(!p.em)p.faces=p.faces.filter(f=>{if(!f.gd)return true;for(const q of f.v)if(ap(q[0],q[2])<0||Math.abs(groundH(q[0],q[2])-q[1])>6)return true;n++;TM.push(f.v);return false;});
const o=TERDRAW;TERDRAW=true;const S=[[0.34,0.33],[0.5,0.45],[0.5,0.05],[0.05,0.5]];
  for(const p of P){if(p.em||p.air)continue;const K=p.faces.filter(f=>{if(f.nl)return false;const v=f.v;let L=0;for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];L=Math.max(L,Math.hypot(a[0]-b[0],a[2]-b[2]));}let y0=1e9,y1=-1e9;for(const q of v){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}const lw=CHL.W!=null&&y0<CHL.W-0.6&&y1>CHL.W-0.05&&y1-y0>0.8;/* 水面そのもの（平らな面）は外さない */if(L<(lw?18:34)||!lw&&y1-y0<Math.max(16,L*0.22)||f.air)return true;/* 平らな面は調べない（重いため） */
      if(lw&&f.n[1]>0.6){let x=0,z=0;for(const q of v){x+=q[0]/v.length;z+=q[2]/v.length;}if(groundH(x,z)<CHL.W-0.5){n++;TM.push(v);return false;}}
      for(const q of v){const d=groundH(q[0],q[2])-q[1];if(!(d>(lw?-4:0.2)&&d<32))return true;}
      if(lw){n++;TM.push(v);return false;} /* 湖の水ぎわをまたぐ粗い砂の面は、水の上に白い角が出るので外す */
      for(let t=1;t+1<v.length;t++)for(const[u,w]of S){const a=v[0],b=v[t],d=v[t+1],x=a[0]+(b[0]-a[0])*u+(d[0]-a[0])*w,z=a[2]+(b[2]-a[2])*u+(d[2]-a[2])*w,y=a[1]+(b[1]-a[1])*u+(d[1]-a[1])*w;const g=groundH(x,z);if(y>g+2.5){n++;TM.push(v);return false;}}
      return true;});if(K.length!==p.faces.length)p.faces=K;}
  TERDRAW=o;return n;}
function markGround(P){const G=(x,z)=>groundH(x,z);const o=TERDRAW;TERDRAW=true;for(const p of P)if(!p.em)for(const f of p.faces){const v=f.v;let A=0;for(let i=1;i+1<v.length;i++)A+=(v[i][0]-v[0][0])*(v[i+1][2]-v[0][2])-(v[i][2]-v[0][2])*(v[i+1][0]-v[0][0]);if(Math.abs(A)<30)continue; /* 家や壁は小さいので調べない */let ok=true;for(const q of v){const d=G(q[0],q[2])-q[1];if(!(d>0.3&&d<9)){ok=false;break;}}if(ok)f.gd=1;}TERDRAW=o;return P;}
function eyeWorld(){const c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[VEH.x+c*eye[0]-s*eye[2],VEH.z+s*eye[0]+c*eye[2]];}
// カメラがもぐってはいけない高さ（ガルナの街の土の段と、チャルカムの丸屋根の山も入れる）
function terAt(t,x,z){const a=(x-t.x0)/t.S,b=(z-t.z0)/t.S,i=Math.floor(a),j=Math.floor(b);if(!(i>=0&&j>=0&&i<t.N&&j<t.N))return groundH(x,z);const q=j*(t.N+1)+i,u=a-i,v=b-j;return(t.H[q]*(1-u)+t.H[q+1]*u)*(1-v)+(t.H[q+t.N+1]*(1-u)+t.H[q+t.N+2]*u)*v;}
function terTop(x,z){const t=TER.H;if(t&&!(typeof TC!=='undefined'&&TC.on))return Math.max(terAt(t,x,z),terAt(t,x+2,z)-1,terAt(t,x-2,z)-1,terAt(t,x,z+2)-1,terAt(t,x,z-2)-1);return groundH(x,z);} // 描いている細かい地面の高さ（まわり2mの高い所に合わせ、急な崖には少し離れる）
// 家並みの中では屋根より上
function camHouse(x,z){const rk=rkHouse(x,z);if(rk>0)return rk+3;if(GRN.c&&garHit(x,z))return 20;if(chkHit(x,z)||kelHit(x,z)||lumBlkHit(x,z)||valSlumHit(x,z)||drnIn(x,z,-3)||klzIn(x,z,-5)||skpHit(x,z)===1)return 13;return 0;}
function camGround(x,z){let g=terTop(x,z);if(TAL.on){const d=talDeck(x,z);if(d>-1e8&&VEH.y>d-4)g=Math.max(g,d);}if(GRN.c){const l=garL(x,z);if(Math.abs(l[0])<1500&&Math.abs(l[1])<900)g=Math.max(g,garTH(l[0],l[1]));}
  if(CHL.c){const l=chkL(x,z),e=Math.hypot((l[0]-CHD.u)/0.82,(l[1]-CHD.v)/1.5)/CHD.r;if(e<1.84){const w=chkW(CHD.u,0,CHD.v),y=groundH(w[0],w[2])+27;g=Math.max(g,e<1?y+CHD.h:y+(g-y)*Math.pow(clamp((e-1.05)/0.79,0,1),0.7));}}
  return g+camHouse(x,z);}
// 車両とカメラの間に地面があるときは、見えるようになるまでカメラを上げる。上げきれない急な崖では手前へ寄せる
let CAMUP=0,CAMK=1,CAMF=0;
function camClear(){const c=Math.cos(VEH.h),s=Math.sin(VEH.h),N=8,tx=cam.tx,ty=cam.ty,tz=cam.tz,ex=eye[0],ez=eye[2],ey=eye[1],D=Math.hypot(ex-tx,ez-tz);
  const g=[];for(let i=1;i<=N;i++){const t=i/N,x=tx+(ex-tx)*t,z=tz+(ez-tz)*t;g.push(camGround(VEH.x+c*x-s*z,VEH.z+s*x+c*z)-VEH.y+1.5);}
  let need=ey;for(let i=1;i<N;i++)if(i/N*D>L*0.6)need=Math.max(need,ty+(g[i]-ty)*N/(i+1));need=Math.max(need,g[N-1]);
  const top=ty+Math.max(ey-ty,D*1.4);let k=1;if(need>top)for(let i=N;i>=3;i--){k=i/N;let ok=true;for(let j=1;j<=i;j++)if(j/N*D>L*0.6&&ty+(top-ty)*j/i<g[j-1]){ok=false;break;}if(ok&&top>=g[i-1])break;}
  const up=Math.max(Math.min(need,top)-ey,CAMF),now=THUMBING;CAMUP+=now?up-CAMUP:clamp((up-CAMUP)*(up>CAMUP?0.15:0.06),-1.5,1.5);CAMK+=(k-CAMK)*(now?1:k<CAMK?0.25:0.06);
  // カメラの所が崖や家の中になるときは、上へ飛ばさず、外に出るまで手前へ寄せる（戻るときはゆっくり）
  const at=t=>{const x=tx+(ex-tx)*t,z=tz+(ez-tz)*t;return camGround(VEH.x+c*x-s*z,VEH.z+s*x+c*z)-VEH.y+1.2;},y=ey+Math.max(0,CAMUP);
  CAMF=0;if(at(CAMK)>y+1.5){CAMF=at(CAMK)-ey;for(let t=CAMK-0.02;t>0.3;t-=0.02)if(at(t)<=y+1.5){CAMK=t;CAMF=0;break;}}
  if(CAMK<0.999){eye[0]=tx+(ex-tx)*CAMK;eye[2]=tz+(ez-tz)*CAMK;}
  eye[1]=Math.max(y,Math.min(at(CAMK),y+1.5));}
/* ================= 資源の採れる場所と遺跡 ================= */
// 資源：珍しさ 0=普通 1=やや珍しい 2=珍しい 3=とても珍しい
const RES={
  iron:{name:'鉄',tier:0,unit:'t',col:'#b0563a'},copper:{name:'銅',tier:0,unit:'t',col:'#3fae94'},water:{name:'地下水',tier:0,unit:'kL',liquid:1,col:'#5aa0c8'},
  silver:{name:'銀',tier:1,unit:'t',col:'#dfe4ea'},oil:{name:'原油',tier:1,unit:'kL',liquid:1,col:'#3a302a'},
  alloy:{name:'合金素材',tier:2,unit:'t',col:'#7a8cb8'},elec:{name:'電子部品',tier:2,unit:'t',parts:1,col:'#5fe0a0'},
  rare:{name:'レアメタル',tier:3,unit:'t',col:'#b070ff'},rad:{name:'放射性物質',tier:3,unit:'t',rad:1,col:'#9affea'}};
// 値段（Cr／1tか1kL）と、都市ごとの倍率（null は持ち込み禁止）
const PRICE={water:4,iron:10,copper:14,oil:25,silver:40,alloy:90,elec:120,rare:300,rad:400};
const CITYMUL={'ハルシャ':{water:1.2},'ドレン交易所':{all:0.9},'塩湖のケル':{water:0.5,iron:1.3,copper:1.3,silver:1.3,alloy:1.3,rare:1.3,elec:1.3},
  '鉄塔市ヴァラ':{iron:0.7,copper:0.7,elec:1.4,rare:1.4},'南の検問所':{oil:1.5,rad:null},
  'チャルカム':{water:0.6,iron:1.25,alloy:1.3},'ガルナ':{elec:1.2,alloy:1.15},'タリアリ':{copper:1.35,iron:1.2,water:0.8},'クラーゾ':{iron:0.65,copper:0.65,water:1.6},'ルーメ':{rare:1.35,rad:1.3,alloy:1.2,water:1.3}};
function priceAt(city,k){const m=CITYMUL[city]||{};if(k in m&&m[k]===null)return null;return Math.round(PRICE[k]*(k in m?m[k]:(m.all||1)));}
function invValue(city){let v=0;for(const [k,a] of Object.entries(INV)){if(k==='food'||k==='fuel')continue;const p=priceAt(city,k);if(p)v+=p*a;}return Math.round(v);}
const TIERN=['普通','やや珍しい','珍しい','とても珍しい'];
const gradeOf=q=>q>=0.9?'S':q>=0.75?'A':q>=0.6?'B':'C';
// 都市から遠いほど珍しい物が出る（この距離より遠いと、その段階まで出る）
// クレーターでは、中心に近いほど珍しい物が出る（中心からこの距離より近いと、その段階まで出る）
const TIERD=[0,16500,12500,9000];
const dCity=(x,z)=>Math.min(...MAP.cities.map(c=>Math.hypot(x-c.x,z-c.z)-c.r+550));
const tierAt=(x,z)=>{const d=crtR(x,z);return d<TIERD[3]?3:d<TIERD[2]?2:d<TIERD[1]?1:0;};
MAP.sites=[];MAP.sgrid=new Map();const SGC=500;
function sitesNear(x,z,rad){const out=[];const a=Math.floor((x-rad)/SGC),b=Math.floor((x+rad)/SGC),c=Math.floor((z-rad)/SGC),d=Math.floor((z+rad)/SGC);const seen=new Set();
  for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const l=MAP.sgrid.get(i*4096+j);if(l)for(const s of l)if(!seen.has(s)){seen.add(s);if(Math.hypot(s.x-x,s.z-z)<rad+s.r+(s.reach||0))out.push(s);}}return out;}
const NOS=[];function sitesAt(x,z){return MAP.sgrid.get(Math.floor(x/SGC)*4096+Math.floor(z/SGC))||NOS;}
(function buildSites(){const R=rng(777);const S=MAP.sites;let id=0;
  const put=s=>{if(CHL.c){const p=chkPush(s.x,s.z,s.r+90);s.x=p[0];s.z=p[1];}if(SKL.c&&!s.lake){const p=kelPush(s.x,s.z,s.r+90);s.x=p[0];s.z=p[1];}if(TRS.s&&s!==TRS.s&&trsKeep(s.x,s.z,s.r+20)){const l=trsL(s.x,s.z),d=Math.hypot(l[0],l[1])||1,k=(800+s.r)/d,w=trsW(l[0]*k,0,l[1]*k);s.x=w[0];s.z=w[2];}if(ARC.s&&s!==ARC.s&&arcKeep(s.x,s.z,s.r+20)){const l=arcL(s.x,s.z),d=Math.hypot(l[0],l[1])||1,k=(980+s.r)/d,w=arcW(l[0]*k,0,l[1]*k);s.x=w[0];s.z=w[2];}if(VGA.s&&s!==VGA.s&&vgaKeep(s.x,s.z,s.r+20)){const l=vgaL(s.x,s.z),d=Math.hypot(l[0],l[1])||1,k=(930+s.r)/d,w=vgaW(l[0]*k,0,l[1]*k);s.x=w[0];s.z=w[2];}if(SKP.c&&skpKeep(s.x,s.z,s.r+60)){const l=skpL(s.x,s.z),w=skpW(l[0]>-200?Math.max(l[0],1380+s.r):Math.min(l[0],-980-s.r),0,l[1]);s.x=w[0];s.z=w[2];for(let q=0;q<6&&roadDist(s.x,s.z)<s.r+30;q++){s.x+=SKP.B[0]*60;s.z+=SKP.B[1]*60;}}reg(s);};
  const reg=s=>{s.id=id++;s.reach=s.kind==='ruin'?260:s.kind==='crater'?s.r*0.4:60;S.push(s);
    const m=s.r+s.reach,a=Math.floor((s.x-m)/SGC),b=Math.floor((s.x+m)/SGC),c=Math.floor((s.z-m)/SGC),d=Math.floor((s.z+m)/SGC);
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const k=i*4096+j;if(!MAP.sgrid.has(k))MAP.sgrid.set(k,[]);MAP.sgrid.get(k).push(s);}};
  const amt=(tier,mul)=>Math.round(([[300,600],[150,320],[80,180],[30,80]][tier].reduce((a,b)=>a+(b-a)*R()))*(mul||1));
  // 大きな遺跡：滅びた未来都市と、墜落した巨大な宇宙船（都市から遠い所）
  for(const [name,sub,r,km,deg] of[['滅びた未来都市アルコ','city',430,7,330],['沈んだ塔の都市セレス','ceres',560,8,60],['墜落した宇宙船〈ヴェガ〉','ship',400,7,160],['巨大輸送船の残骸','ship',340,9,230]]){
    const a=deg*Math.PI/180,p=[CRT.cx+Math.cos(a)*km*1000,CRT.cz+Math.sin(a)*km*1000];const s={kind:'ruin',sub:sub==='ceres'?'city':sub,lake:sub==='ceres',own:name.includes('ヴェガ')||name.includes('アルコ')||name.includes('輸送船'),name,x:p[0],z:p[1],r,h:rawH(p[0],p[1]),ang:R()*Math.PI*2,tier:2,q:0.5+R()*0.5,
      yields:sub!=='ship'?{elec:0.45,alloy:0.3,copper:0.25}:{elec:0.4,alloy:0.3,rare:0.18,rad:0.12}};s.amt=amt(2,5);put(s);MAP.ruins.push(s);if(s.own)(s.name.includes('ヴェガ')?vgaFrame:s.name.includes('アルコ')?arcFrame:trsFrame)(s);}
  // ほかの資源の場所・小さな残骸は、決まった表（js/place-data.js）から置く。前は地形を見てその場で決めていたので、地形を変えると全部の場所が動き、見つけた場所の記録とずれた（2026-12-22）
  for(const [kind,res,sub,x,z,r,tier,q,amt_,name,ang,y] of SITE0){const s={kind,x,z,r,tier,q,amt:amt_,name};if(res)s.res=res;if(sub)s.sub=sub;if(ang!=null)s.ang=ang;if(y)s.yields={elec:0.65,alloy:0.35};if(stIsPump(s))s.name='地下水をくむポンプの井戸';reg(s);}
})();
// ---- 地形への影響（クレーターのくぼみと縁、盆地、低地、遺跡のならし） ----
// 中の段と外の台地のクレーターは、浅くふちをなだらかにする（バイクやタイヤで上り下りできるように。作者の指示 2026-12-22）
function siteFlat(s){if(s.fk!=null)return s.fk;const f=flatK(s.x,s.z);if(BOWL.ready)s.fk=f;return f;}
function siteH(x,z,h){for(const s of sitesAt(x,z)){const d=Math.hypot(x-s.x,z-s.z);
    if(s.lake||s.own)continue;if(s.kind==='crater'){const t=d/s.r;if(t<1.7){const f=siteFlat(s),D=Math.min(s.r*0.13,15)*(1-0.42*f);h+=-D*Math.max(0,1-t*t)+D*(0.5-0.2*f)*Math.exp(-(((t-1)/(0.18+0.12*f))**2))+(t<0.18?D*0.35*(1-t/0.18):0);}}
    else if(s.kind==='basin'){if(d<s.r*1.3){h-=2.2*smooth01(1-d/(s.r*1.3));h=stPoolH(s,x,z,h);}}
    else if(s.kind==='vein')h=stMineH(s,x,z,h);
    else if(s.kind==='spring'){if(d<s.r*1.4&&!stIsPump(s)){h-=1.8*smooth01(1-d/(s.r*1.4));h=stPoolH(s,x,z,h);}}
    else if(s.kind==='ruin'){if(d<s.r+180)h+=(s.h-h)*smooth01(1-(d-s.r)/180)*0.85;}
    else if(s.kind==='wreck'){if(d<s.r*1.3)h-=1.4*smooth01(1-d/(s.r*1.3));}}
  return h;}
// 地面の色（地面の種類として足す）
SURF.push({name:'鉄さびの岩くず',spd:0.9,col:[172,124,90]},{name:'青緑の岩くず',spd:0.9,col:[152,136,108]},{name:'銀色に光る岩くず',spd:0.9,col:[170,170,166]},
  {name:'隕鉄のクレーター',spd:0.8,col:[112,96,86]},{name:'金属質のクレーター',spd:0.8,col:[100,106,124]},{name:'紫の結晶のクレーター',spd:0.8,col:[110,88,122]},{name:'汚染されたクレーター',spd:0.8,col:[104,128,112]},
  {name:'油の染みた地面',spd:0.75,col:[104,84,66]},{name:'湿った地面',spd:0.85,col:[132,112,88]},{name:'廃墟の瓦礫',spd:0.8,col:[136,132,124]},{name:'焦げた地面',spd:0.9,col:[98,86,76]},
  {name:'涸れ川',spd:0.9,col:[156,138,114]},{name:'砂丘',spd:0.7,col:[214,174,120]},{name:'赤い岩場',spd:0.6,col:[160,98,66]},{name:'ひび割れた荒地',spd:1.05,col:[188,166,134]},{name:'塩の原',spd:1.1,col:[246,244,238]});
// 地面の種類は名前で引く（前は番号を直接書いていて、地面の種類を足したときにずれていた）
const SI=n=>SURF.findIndex(o=>o.name===n);
const SURF_RES={iron:SI('鉄さびの岩くず'),copper:SI('青緑の岩くず'),silver:SI('銀色に光る岩くず')},SURF_CR={iron:SI('隕鉄のクレーター'),alloy:SI('金属質のクレーター'),rare:SI('紫の結晶のクレーター'),rad:SI('汚染されたクレーター')};
const SURF_SITE={basin:SI('油の染みた地面'),spring:SI('湿った地面'),ruin:SI('廃墟の瓦礫'),wreck:SI('焦げた地面')};
const SURF_RIVER=SI('涸れ川');SURF_TRAIL=SURF.push({name:'わだちの残る道',spd:1.15,col:[176,138,98]})-1;const SURF_DSOFT=SURF.push({name:'なだらかな砂丘',spd:0.95,col:[214,174,120],mv:1})-1,SURF_BIO={dune:SI('砂丘'),rock:SI('赤い岩場'),crack:SI('ひび割れた荒地'),salt:SI('塩の原')};
function siteSurf(x,z){const ms=stMineSurf(x,z);if(ms>=0)return ms;const ks=kelSurf(x,z);if(ks>=0)return ks;const gs=vgaSurf(x,z);if(gs>=0)return gs;const as=arcSurf(x,z);if(as>=0)return as;const ts=trsSurf(x,z);if(ts>=0)return ts;const ps=skpSurf(x,z);if(ps>=0)return ps;for(const s of sitesAt(x,z)){const d=Math.hypot(x-s.x,z-s.z);const w=1+0.18*vnoise(x/14,z/14,91),w2=0.62+0.75*fbm(x/19,z/19,4071,3)*2;
    if(s.kind==='vein'&&d<(s.mp||s).r*0.68*w2)return SURF_RES[s.res];
    if(s.kind==='crater'&&d<s.r*0.92*w)return SURF_CR[s.res];
    if(s.kind==='basin'){if(d<s.r&&stU(stSeep(s),x,z)<2.2)return SURF_SITE.basin;continue;}if(s.kind==='spring'){if(!stIsPump(s)&&d<s.r&&stU(stSeep(s),x,z)<2)return SURF_SITE.spring;continue;}
    if(s.kind==='ruin'&&d<s.r*w)return SURF_SITE.ruin;if(s.kind==='wreck'&&d<s.r*0.8*w2)return SURF_SITE.wreck;}
  return -1;}
// ---- 並べ方（見た目と、ぶつかる所を同じにするため一度だけ決める） ----
function siteLay(s){if(s.lay)return s.lay;const R=rng(s.id*7919+13);const L={obs:[],R};if(s.own){L.obs=s===ARC.s?arcObs():s===TRS.s?trsObs():vgaObs();return s.lay=L;}if(s.lake)return s.lay=L; // セレスは湖の形と一緒に描く（kelParts）

  if(s.kind==='vein')stMineLay(s,L,R); // 採掘場（js/mine.js）
  else if(s.kind==='crater'){L.rim=[];const n=14+((s.r/8)|0);for(let q=0;q<n;q++){const a=q/n*6.28+R()*0.3,d=s.r*(0.95+R()*0.15),r=1.5+R()*(s.r/22);L.rim.push({x:s.x+Math.cos(a)*d,z:s.z+Math.sin(a)*d,r,h:r*(0.8+R())});if(r>4)L.obs.push({x:L.rim[q].x,z:L.rim[q].z,r:r*0.9});}
    L.core={r:Math.max(5,s.r*0.09),h:Math.max(5,s.r*0.08)};L.obs.push({x:s.x,z:s.z,r:L.core.r,big:1});}
  else if(s.kind==='basin'){L.jacks=[];const nj=1+((R()*2)|0);for(let q=0;q<nj;q++){const a=R()*6.28,d=s.r*(0.55+R()*0.3);L.jacks.push({x:s.x+Math.cos(a)*d,z:s.z+Math.sin(a)*d,ang:R()*6.28});L.obs.push({x:L.jacks[q].x,z:L.jacks[q].z,r:5});}
    L.tanks=[];for(let q=0;q<30&&L.tanks.length<2;q++){const J=L.jacks[0],a=J.ang+1.2+q*0.7,d=13+(q%3)*4+L.tanks.length*2,x=J.x+Math.cos(a)*d,z=J.z+Math.sin(a)*d;if(sitePools(s).some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]*1.4+3.5)||stVents(s).some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+3)||L.obs.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+4.5))continue;L.tanks.push({x,z,ang:a});L.obs.push({x,z,r:3.2});}}
  else if(s.kind==='spring'){if(stIsPump(s)){const k=Math.floor(stHash(s,2)*3),an=R()*6.28,c=Math.cos(an),n=Math.sin(an);L.pump={k,x:s.x,z:s.z,ang:an};for(const[e,g,r]of[[[0,0,2.6]],[[0,0,2.3],[5.6,1.4,2.6]],[[0,0,3.2],[-6.2,0.8,2.4],[4.8,-3.2,2]]][k])L.obs.push({x:s.x+e*c-g*n,z:s.z+e*n+g*c,r,m:'ポンプの井戸'});}}
  else if(s.kind==='wreck'){const c=Math.cos(s.ang),n=Math.sin(s.ang),k=s.r/19;for(const q of rkWreck(s).c)L.obs.push({x:s.x+(q[0]*c-q[1]*n)*k,z:s.z+(q[0]*n+q[1]*c)*k,r:q[2]*k});}
  else if(s.kind==='ruin'&&s.sub==='city'){L.tw=[];const n=46;for(let q=0;q<n*3&&L.tw.length<n;q++){const a=R()*6.28,d=60+Math.sqrt(R())*(s.r-80),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d,w=14+R()*26;
      if(L.tw.some(o=>Math.hypot(o.x-x,o.z-z)<(o.w+w)*0.6+8))continue;const hgt=(30+R()*140)*(1-d/s.r*0.5);L.tw.push({x,z,w,d2:w*(0.7+R()*0.5),h:hgt,kind:R()<0.2?'skel':R()<0.25?'lean':'tower',lean:R()*6.28,brk:R()});L.obs.push({x,z,r:w*0.62});}
    L.rail=[];const nr=22;for(let q=0;q<nr;q++){const a=q/nr*6.28+s.ang;L.rail.push([s.x+Math.cos(a)*s.r*0.82,s.z+Math.sin(a)*s.r*0.82,R()<0.22]);L.obs.push({x:L.rail[q][0],z:L.rail[q][1],r:3});}}
  else if(s.kind==='ruin'&&s.sub==='ship'){const len=s.r*1.6,wd=s.r*0.2;L.len=len;L.wd=wd;const c=Math.cos(s.ang),sn=Math.sin(s.ang);
    for(let t=-len/2;t<=len/2;t+=wd*0.5){const f=1-Math.max(0,(t-len*0.2)/(len*0.32));L.obs.push({x:s.x+c*t,z:s.z-sn*t,r:Math.max(6,wd*0.5*f)});}}
  return s.lay=L;}
function obstNear(x,z,rad){const out=[];for(const s of sitesNear(x,z,rad))for(const o of siteLay(s).obs)if(Math.abs(o.x-x)<rad+o.r&&Math.abs(o.z-z)<rad+o.r)out.push(o);return out;}
// ---- 見た目 ----
// 油だまり・泉の水の場所 [x,z,半径]（地面の色と形の両方で使う）
function sitePools(s){return s.pools||(s.pools=stPools(s));} // js/sites.js
// 資源の場所の形。重い形は、走っていて止まらないよう少しずつ作れるように途中で区切る（siteG。game.js が1コマに約6ミリ秒ずつ進める）
function siteParts(s){const g=siteG(s);let r;do r=g.next();while(!r.done);return r.value;}
function* siteG(s){if(s.lake||s.own)return[];const P=[],L=siteLay(s),R=rng(s.id*31+5),gy=(x,z)=>groundH(x,z),gl=(x,z,r)=>{let m=gy(x,z);for(let i=0;i<6;i++)m=Math.min(m,gy(x+Math.cos(i*1.047)*r,z+Math.sin(i*1.047)*r));return m;}; /* gl＝足元でいちばん低い地面（坂で下側が浮かない） */const C=RES[s.res]?RES[s.res].col:'#888';
  const B=(x0,y0,z0,x1,y1,z1,col,o)=>{const p=boxPart(x0,y0,z0,x1,y1,z1,col,o);P.push(p);return p;};
  const PY=(x,z,r,y0,y1,n,col,o)=>{const p=prismY(x,z,r,y0,y1,n,col,o);P.push(p);return p;};
  const BM=(a,b,w,col)=>{const p=beamPart(a,b,w,col);P.push(p);return p;};
  const rgb=c=>Array.isArray(c)?c:hx(c),RK=[]; // RK＝岩の面（最後に1つの部品にまとめる）
  // 自然な岩：ゆがんだ輪の積み重ね。層の出入りと割れ目、veins＝中身の色の筋（岩の面の色として塗るので浮かない）
  const rock=(x,z,r,h,c0,o)=>{o=o||{};const y=gl(x,z,r),q=R()*97,a0=rgb(c0),a1=rgb(o.c1||mixHex(typeof c0==='string'?c0:'#8a7a68','#f0e0c8',0.28)),n=o.n||(r>5?34:r>2.2?16:8),M=r>5?20:r>2.2?9:3,lx=(R()-0.5)*r*0.5,lz=(R()-0.5)*r*0.5,sp=o.sp||0.5,pf=[];
    for(let j=0;j<=M;j++){const t=j/M,ly=rkn(t*8+q,3,87)-0.5;pf.push([r*(1.12-sp*Math.pow(t,1.7)+ly*(r>2.2?0.22:0.1)-(j===M?0.16:0)),j?h*t:-r*0.45-1,lx*t*t,lz*t*t]);}
    rkRad(RK,x,y,z,n,pf,(a,j)=>1+(rkn(Math.cos(a)*1.7+q,Math.sin(a)*1.7+j/M*2,83)*2-1)*0.3+(rkn(Math.cos(a)*5+q,Math.sin(a)*5+j/M*4.5,89)-0.5)*0.2,(j,i,a)=>{const t=j/M,sd=Math.sin((h*t+Math.cos(a+q)*r*0.8)*(2.6/Math.max(2,Math.min(h,9)))+q),g=0.82+0.22*rkn(j*0.7+q,i*0.9,93)+0.1*t;let c=lerp3(a0,a1,clamp(rkn(j*0.8+q,1,91)*1.2-0.1+t*0.2,0,1));if(o.vc){const w=rkn(Math.cos(a)*2.2+j*0.55+q,Math.sin(a)*2.2+q,95),e=Math.abs(w-0.5);c=lerp3(c,rgb(o.vc),(o.vk||0.85)*(e<0.035?1:e<0.075?0.55:0)+0.1);}return c.map(v=>clamp(v*g,0,255));},{jit:h*(r>5?0.035:0.09),tw:1,cap:h*0.03});return y;};
  const chunk=(x,z,s0,col,top,em)=>{if(!em){rock(x,z,s0,s0*(0.8+R()*0.8),col,{c1:top||null});return null;}const y=gl(x,z,s0),F2=[],q=R()*9;rkRad(F2,x,y,z,6,[[s0,-s0*0.5],[s0*1.1,s0*0.3],[s0*0.6,s0*0.9]],(a,j)=>1+(rkn(Math.cos(a)*2+q,Math.sin(a)*2+j,83)-0.5)*0.6,()=>rgb(col),{jit:s0*0.2});const p=partOf(F2,{em:1,glow:em});P.push(p);return p;};
  // 結晶：根元から先へ少し太り、とがった先
  const crystal=(x,y,z,w,len,ta,tl,col,gw)=>{const F2=[],ox=Math.cos(ta)*len*tl,oz=Math.sin(ta)*len*tl,c=rgb(col),q=R()*6;rkRad(F2,x,y,z,6,[[w*0.8,-1.2,-ox*0.1,-oz*0.1],[w,len*0.12,ox*0.12,oz*0.12],[w*0.92,len*0.76,ox*0.76,oz*0.76],[w*0.06,len,ox,oz]],()=>1,(j,i)=>lerp3(c,i%3===1?[255,255,255]:[24,18,44],i%3===1?0.08+0.16*j:(i%3?0.34:0.2)*(1.5-0.35*j)),{flat:1});const p=partOf(F2,{em:1,glow:gw});P.push(p);};
  const WTR=[],PL=[]; // WTR＝しみ出しの皮、PL＝低い植物（どちらも最後に足す）
  if(s.kind==='vein')yield* stMineParts(s,P,L,R,RK);
  else if(s.kind==='crater'){const cy=gy(s.x,s.z);
    for(const o of L.rim)stRock(RK,o.x,gl(o.x,o.z,o.r),o.z,o.r,o.h,R()*50,'#6e5a4c','#a08c78');
    for(let q=0;q<60;q++){const a=R()*6.28,d=s.r*(1.1+R()*0.9);const x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;chunk(x,z,0.4+R()*1.4,'#6e5e52');}
    const K=L.core,sf=s.r/60;const coreC=s.res==='iron'?'#4a3a32':s.res==='alloy'?'#4a5060':'#3a3440';const OR={iron:['#a4583a','#d89a6c'],alloy:['#a8bcd8','#ffffff'],rare:['#9a62d8','#e0c0ff'],rad:['#5ab8a0','#c8fff0']}[s.res],BC={iron:['#5a463c','#94725c'],alloy:['#5a606e','#9ca4b4'],rare:['#463e50','#7c7088'],rad:['#40484a','#748480']}[s.res];stRock(RK,s.x,gl(s.x,s.z,K.r),s.z,K.r,K.h*1.3,R()*50,BC[0],BC[1],{seams:6,ore:OR[0],ore2:OR[1],host:mixHex(BC[0],'#141010',0.5)});
    if(s.res==='iron'||s.res==='alloy'){const mc=s.res==='iron'?'#6a4a3a':'#8a9ab8';for(let q=0;q<55;q++){const a=R()*6.28,d=K.r+R()*s.r*0.6;const e=(0.5+R()*R()*3)*sf,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;stRock(RK,x,gl(x,z,e),z,e,e*(0.8+R()*0.8),R()*50,BC[0],BC[1],{seams:e>1.1?2:0,ore:OR[0],ore2:OR[1]});}
      }
    else{const cc=s.res==='rare'?'#b070ff':'#9affea',gl=s.res==='rad'?1:0.7;const nc=14+((s.r/6)|0);
      for(let q=0;q<nc;q++){const a=R()*6.28,d=K.r+R()*s.r*0.5;const x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d,y=gy(x,z)-0.5;const n=3+((R()*5)|0);rock(x,z,(1.3+n*0.22)*Math.sqrt(sf)*1.3,(0.9+R()*0.9)*sf+0.6,coreC,{c1:mixHex(coreC,cc,0.35),vc:cc,vk:0.5,n:13});
        for(let k=0;k<n;k++){const ta=R()*6.28,tl=0.15+R()*0.45,len=(3+R()*9)*sf;const tip=[x+Math.cos(ta)*len*tl,y+len,z+Math.sin(ta)*len*tl];const w=(0.7+R()*1.3)*Math.sqrt(sf);
          const w2=w*(0.45+R()*0.35),o2=Math.sqrt(sf)*0.9*R();crystal(x+Math.cos(ta)*o2,y+0.4,z+Math.sin(ta)*o2,w2,len*(0.6+R()*0.5),ta,tl,cc,gl*0.6);}}
      if(s.res==='rad')for(let q=0;q<8;q++){const a=q/8*6.28,d=s.r*1.05;const x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d,y=gy(x,z);B(x-0.12,y,z-0.12,x+0.12,y+3,z+0.12,'#3a3a34');B(x-0.6,y+2.3,z-0.05,x+0.6,y+3,z+0.05,'#e8c020');}}}
  else if(s.kind==='basin'){
    yield* stSkin(WTR,s);{const q=stSeep(s);/* 油の染みた割れ石：湧き口のふちに多い */for(let i=0;i<70;i++){const v=q.V[i%Math.max(1,q.V.length)],p=R()<0.6&&v?v:[s.x,s.z,s.r*0.5],a=R()*6.28,d=p[2]*(0.75+R()*0.6)*(p===v?1:Math.sqrt(R())),e=0.16+Math.pow(R(),2.2)*0.85,x=p[0]+Math.cos(a)*d,z=p[1]+Math.sin(a)*d,u=stU(q,x,z);if(u<1.05||L.obs.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+e))continue;const k=smooth01((u-1.2)/1.6);stRock(RK,x,gl(x,z,e),z,e,e*(0.6+R()*0.5),R()*50,lerp3(hx('#2c241f'),hx('#8a6c50'),k),lerp3(hx('#54463a'),hx('#b0906c'),k));}}
    for(const J of L.jacks)stPut(P,s,stJack,J.x,J.z,J.ang);for(const T of L.tanks)stPut(P,s,stTank,T.x,T.z,T.ang);
    // 機械からタンクへの管（地面をはう。台の上に乗せる）
    for(const T of L.tanks){const J=L.jacks[0],n=9,K=rkKit(s.id+3);K.sync=true;const pt=t=>{const x=J.x+(T.x-J.x)*(0.36+0.42*t),z=J.z+(T.z-J.z)*(0.36+0.42*t);return[x,gy(x,z)+0.55,z];};for(let i=0;i<n;i++)K.bar(pt(i/n),pt((i+1)/n),0.24,0.24,'#7a5644');for(let i=0;i<=n;i+=3){const p=pt(i/n);K.bar([p[0],p[1]-1.2,p[2]],[p[0],p[1],p[2]],0.2,0.2,'#4a4038');}P.push(partOf(K.F));}}
  else if(s.kind==='spring'){if(L.pump){const W=L.pump;stPut(P,s,STPM[W.k][0],W.x,W.z,W.ang);}
    else{const q=stSeep(s),ob=[];yield* stSkin(WTR,s); // 水がにじみ出る岩：高い側の弧に、割れた低い岩が切れ切れに並ぶ
      q.src.forEach(([x0,z0],i)=>{for(let e=0;e<3;e++){const r=e?0.35+R()*0.9:1.1+R()*1.5,a=q.out+(R()-0.5)*1.6,d=(e?R()*2.6:r*0.75),x=x0+Math.cos(a)*d,z=z0+Math.sin(a)*d;if(ob.some(o=>Math.hypot(o[0]-x,o[1]-z)<(o[2]+r)*0.55))continue;ob.push([x,z,r]);const G=[],yb=gl(x,z,r*0.7)-r*0.22,hh=r*(0.6+R()*0.55),q0=R()*50;if(r>0.8)for(const f of cragOut({x,z,r:r*1.15,h:hh*1.15,s:rkn(x,z,4195),dn:a},yb,k=>k>0?lerp3([146,124,98],[214,190,154],k):lerp3([146,124,98],[62,50,40],-k),1)){/* 地面から斜めに出た地層：水の側が高く割れ、反対側は土に入る。上もでこぼこに（平らだと切り株に見える） */const tv=v=>{const e=v[1]-yb;if(e<=0)return v;const u=((v[0]-x)*Math.cos(a)+(v[2]-z)*Math.sin(a))/r;return[v[0]-Math.cos(a)*e*0.22,yb+e*(1.12-0.95*smooth01((u+0.7)/1.7))*(0.72+0.56*rkn(v[0]*1.5/r+q0,v[2]*1.5/r,4199)),v[2]-Math.sin(a)*e*0.22];};for(let i=2;i<f.v.length;i++)G.push(polyFace([f.v[0],f.v[i-1],f.v[i]].map(tv),f.c,[x,yb,z]));}else stRock(G,x,yb,z,r,hh,q0,'#6b5a48','#b39a7a');
        // にじみ出る水：割れ目から下がぬれて黒ずみ、根元はこけの色
        for(const f of G){const a=Math.atan2(f.fc[2]-z,f.fc[0]-x),t=(f.fc[1]-yb)/hh,w=rkn(Math.cos(a)*2.6+q0,Math.sin(a)*2.6,4191),k=Math.max(smooth01((0.17+0.5*rkn(Math.cos(a)*4+q0,Math.sin(a)*4+t*2,4193)-t)*4),f.n[1]<0.6&&w>0.52?smooth01((w-0.52)*9)*smooth01((0.95-t)*5):0);if(k>0.45)f.wk=0.36+0.13*(0.35+0.4*k);if(k>0.02)f.c=RKmul(lerp3(f.c,t<0.25&&w>0.45?[66,62,42]:[66,54,42],k*0.85),1);RK.push(f);}}});
      for(let i=0;i<46;i++){const x=lerp(q.b[0],q.b[2],R()),z=lerp(q.b[1],q.b[3],R()),u=stU(q,x,z),e=0.12+Math.pow(R(),2.4)*0.6;if(u<0.9||u>4&&R()<0.7)continue;ob.push([x,z,e]);stRock(RK,x,gl(x,z,e),z,e,e*(0.5+R()*0.5),R()*50,u<1.7?'#5a4c3e':'#8a745a',u<1.7?'#7e6c58':'#b8a080');}
      stPlants(PL,s,q,gy,R,ob);}}
  else if(s.kind==='wreck')wreckParts(s,P,R,B,PY,BM,chunk,gy);
  else if(s.kind==='ruin'&&s.sub==='city')cityRuinParts(s,L,P,R,B,PY,BM,chunk,gy);
  else if(s.kind==='ruin'&&s.sub==='ship')shipParts(s,L,P,R,B,PY,BM,chunk,gy);
  yield;if(RK.length)P.push(partOf(gsAuto(RK,0.5,0.85,50)));yield;if(s.kind!=='vein')gsSmall(gsFlat(P),gy); // 採掘場は面が多いので、置くときに地面へ合わせてある。ほかは 浮いた物を寄せ、坂の下側は地面まで伸ばす
  if(PL.length)P.push(partOf(PL));if(WTR.length)P.push(partOf(WTR));
  return P;}
function wreckParts(s,P,R,B,PY,BM,chunk,gy){P.push(partOf(rkPlace(rkWreck(s).F,s.x,gy(s.x,s.z),s.z,s.ang,s.r/19,1)));}
function cityRuinParts(s,L,P,R,B,PY,BM,chunk,gy){const W=['#c8ccc4','#b0b8b4','#d8dad2','#a8acaa'],G='#3a5462',Cy='#5ff0ff';
  for(const t of L.tw){const y=gy(t.x,t.z)-1,col=W[(R()*W.length)|0],hw=t.w/2,hd=t.d2/2;
    if(t.kind==='lean'){const tip=[t.x+Math.cos(t.lean)*t.h*0.35,y+t.h*0.9,t.z+Math.sin(t.lean)*t.h*0.35];BM([t.x,y,t.z],tip,t.w*0.8,col);BM([t.x,y+t.h*0.2,t.z],[tip[0]*0.6+t.x*0.4,tip[1]*0.6+y*0.4,tip[2]*0.6+t.z*0.4],t.w*0.84,G);continue;}
    if(t.kind==='skel'){const n=Math.max(2,Math.round(t.h/8));for(const [a,b] of[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]])BM([t.x+a,y,t.z+b],[t.x+a,y+t.h*(0.6+R()*0.4),t.z+b],1.4,'#8a8e8c');
      for(let k=1;k<n;k++){const yy=y+k*8;if(yy>y+t.h*0.7)break;BM([t.x-hw,yy,t.z-hd],[t.x+hw,yy,t.z-hd],1,'#9a9e9c');BM([t.x-hw,yy,t.z+hd],[t.x+hw,yy,t.z+hd],1,'#9a9e9c');if(R()<0.6)B(t.x-hw,yy-0.4,t.z-hd,t.x+hw,yy+0.4,t.z+hd,'#b8bcb8');}continue;}
    const h1=t.h*(0.55+t.brk*0.35);B(t.x-hw,y,t.z-hd,t.x+hw,y+h1,t.z+hd,col,{top:shadeHex(col,1.05)});
    for(let yy=y+4;yy<y+h1-2;yy+=6)B(t.x-hw-0.15,yy,t.z-hd-0.15,t.x+hw+0.15,yy+2.4,t.z+hd+0.15,G);
    if(R()<0.4)for(let yy=y+6;yy<y+h1-2;yy+=12)B(t.x+hw+0.2,yy,t.z-hd*0.6,t.x+hw+0.3,yy+0.5,t.z+hd*0.6,Cy,{em:1,glow:0.8});
    let yy=y+h1;for(let k=0;k<3;k++){const sx=hw*(0.3+R()*0.6),sz=hd*(0.3+R()*0.6),ox=(R()*2-1)*(hw-sx),oz=(R()*2-1)*(hd-sz),hh=t.h*0.08*(1+R());B(t.x+ox-sx,yy,t.z+oz-sz,t.x+ox+sx,yy+hh,t.z+oz+sz,col);yy+=hh*0.6;}
    for(let k=0;k<4;k++){const a=R()*6.28,d=hw+2+R()*8;chunk(t.x+Math.cos(a)*d,t.z+Math.sin(a)*d,1+R()*2.5,R()<0.5?col:'#8a8a86');}}
  // 高架の軌道（途中で落ちている）
  const yR=s.h+24;for(let q=0;q<L.rail.length;q++){const [x,z,brk]=L.rail[q],[x2,z2]=L.rail[(q+1)%L.rail.length];const y=gy(x,z);BM([x,y,z],[x,yR,z],5,'#b8bcb6');B(x-5,yR,z-5,x+5,yR+2,z+5,'#9a9e9a');
    if(!brk){BM([x,yR+2.5,z],[x2,yR+2.5,z2],4.5,'#d0d4ce');BM([x,yR+4.6,z],[x2,yR+4.6,z2],1.0,Cy).em=true;}else{const m=[(x+x2)/2,gy((x+x2)/2,(z+z2)/2)+2,(z+z2)/2];BM([x,yR+2.5,z],m,4.5,'#c0c4be');}}
  // 中央の割れた丸屋根
  const cy=gy(s.x,s.z);for(let q=0;q<14;q++){if(q%5===3)continue;const a=q/14*6.28;let prev=null;for(let k=0;k<=6;k++){const t=k/6*Math.PI/2,r=58*Math.cos(t),hh=48*Math.sin(t);const p=[s.x+Math.cos(a)*r,cy+hh,s.z+Math.sin(a)*r];if(prev&&!(q%4===1&&k>3))BM(prev,p,2.2,'#d8dcd6');prev=p;}}
  for(let k=1;k<4;k++){const t=k/4*Math.PI/2,r=58*Math.cos(t),hh=48*Math.sin(t);let prev=null;for(let q=0;q<=14;q++){const a=q/14*6.28;const p=[s.x+Math.cos(a)*r,cy+hh,s.z+Math.sin(a)*r];if(prev&&q%5!==4)BM(prev,p,1.4,'#c8ccc6');prev=p;}}
  PY(s.x,s.z,10,cy,cy+6,10,'#8a9094');PY(s.x,s.z,5,cy+6,cy+9,10,Cy,{em:1,glow:0.7});
  for(let q=0;q<90;q++){const a=R()*6.28,d=R()*s.r;chunk(s.x+Math.cos(a)*d,s.z+Math.sin(a)*d,1+R()*3,R()<0.5?'#b0b4ae':'#8a8a86');}}
function shipParts(s,L,P,R,B,PY,BM,chunk,gy){const x=s.x,z=s.z,y0=gy(x,z)-L.wd*0.3,len=L.len,wd=L.wd,p0=P.length;const HC='#8a9098',HD='#6a7078',OR='#c8642a',Cy='#9affea';
  // 船体：後ろが太く、前へ細くなる。中央付近で折れて肋骨が見える
  const seg=wd*0.5;for(let t=-len/2;t<len/2;t+=seg){const f=1-Math.max(0,(t-len*0.15)/(len*0.4));const hw=wd/2*Math.max(0.35,f),hh=wd*0.62*Math.max(0.4,f);const tm=t+seg/2;
    if(Math.abs(tm-len*0.05)<seg*1.2){for(let k=0;k<3;k++){const xx=x+t+k*seg/3;for(let q=0;q<=8;q++){const a=q/8*Math.PI;BM([xx,y0,z-hw],[xx,y0+Math.sin(a)*hh,z-hw+(1-Math.cos(a))*hw],1.2,'#5a5e64');}BM([xx,y0,z-hw],[xx,y0,z+hw],1.5,'#4a4e54');}continue;}
    const tilt=t>len*0.05?(t-len*0.05)*0.04:0;B(x+t,y0+tilt,z-hw,x+t+seg+0.3,y0+hh+tilt,z+hw,HC,{top:'#9aa0a8'});
    B(x+t,y0+hh*0.55+tilt,z-hw-0.3,x+t+seg+0.3,y0+hh*0.62+tilt,z+hw+0.3,OR);
    for(let k=0;k<3;k++){const yy=y0+hh*(0.2+k*0.25)+tilt;B(x+t+0.5,yy,z-hw-0.15,x+t+seg-0.5,yy+0.4,z-hw,'#5a6068');}
    if(R()<0.35)B(x+t+2,y0+hh*0.7+tilt,z-hw-0.2,x+t+seg*0.6,y0+hh*0.9+tilt,z-hw,'#3a3430');}
  // 炉心（青白く光る）
  {const cx=x+len*0.05;PY(cx,z,wd*0.18,y0,y0+wd*0.4,12,'#3a4248');PY(cx,z,wd*0.12,y0+wd*0.4,y0+wd*0.55,12,Cy,{em:1,glow:1});for(let q=0;q<6;q++){const a=q/6*6.28;BM([cx+Math.cos(a)*wd*0.2,y0,z+Math.sin(a)*wd*0.2],[cx+Math.cos(a)*wd*0.13,y0+wd*0.5,z+Math.sin(a)*wd*0.13],1.2,'#4a5258');}}
  // 艦橋とアンテナ
  {const bx=x-len*0.2,hh=wd*0.62;B(bx-wd*0.4,y0+hh,z-wd*0.2,bx+wd*0.3,y0+hh+wd*0.35,z+wd*0.2,HD,{top:HC});B(bx+wd*0.3,y0+hh+wd*0.2,z-wd*0.18,bx+wd*0.32,y0+hh+wd*0.3,z+wd*0.18,'#2c4654',{win:true});
    BM([bx,y0+hh+wd*0.35,z],[bx-3,y0+hh+wd*0.9,z+4],0.8,'#5a5e64');BM([bx-wd*0.2,y0+hh+wd*0.35,z+3],[bx-wd*0.2,y0+hh+wd*0.7,z+3],0.5,'#5a5e64');B(bx-3.4,y0+hh+wd*0.9,z+3.6,bx-2.6,y0+hh+wd*0.95,z+4.4,'#ff5030',{em:1,glow:0.6});}
  // 機関部と3つの噴射口
  {const ex=x-len/2;B(ex-wd*0.25,y0,z-wd*0.55,ex+2,y0+wd*0.7,z+wd*0.55,HD);for(const [dz,dy] of[[-wd*0.28,wd*0.25],[wd*0.28,wd*0.25],[0,wd*0.5]]){const q=P.length;
      P.push(prismZ(ex-wd*0.25,y0+dy,wd*0.2,z+dz-wd*0.35,z+dz,14,'#4a4e54','#1a1a1c'),prismZ(ex-wd*0.25,y0+dy,wd*0.24,z+dz-wd*0.4,z+dz-wd*0.34,14,'#3a3e44'),prismZ(ex-wd*0.25,y0+dy,wd*0.12,z+dz-wd*0.41,z+dz-wd*0.38,12,'#2a6a7a'));
      rotParts(P,ex-wd*0.25,z+dz,Math.PI/2,q);}}
  // 剥がれた外板と、引きずった跡の土
  for(let q=0;q<26;q++){const t=(R()-0.5)*len*1.3,o=(R()<0.5?-1:1)*(wd*0.6+R()*wd*1.2);const px=x+t,pz=z+o,py=gy(px,pz);const w=3+R()*7;const p=B(px-w,py,pz-w*0.6,px+w,py+0.6,pz+w*0.6,R()<0.7?HC:OR);rotParts([p],px,pz,R()*6.28);}
  for(let q=0;q<50;q++){const t=len/2+R()*len*0.6,o=(R()*2-1)*wd*0.7;chunk(x+t,z+o,1.5+R()*3,'#8a7058');}
  rotParts(P,x,z,s.ang,p0);}
// ---- 見つけた場所・残っている量（保存） ----
const SITEST={};
function loadSites(){try{const d=JSON.parse(localStorage.getItem('crawlerSites')||'null');if(d&&d.v===MAPV)Object.assign(SITEST,d.s);}catch(e){}}
function saveSites(){try{localStorage.setItem('crawlerSites',JSON.stringify({v:MAPV,s:SITEST}));}catch(e){}}
function siteSt(s){let o=SITEST[s.id];if(!o)o=SITEST[s.id]={rem:s.amt,f:0,k:0,day:0};const day=gameMin/1440;if(o.rem<s.amt&&day>o.day)o.rem=Math.min(s.amt,o.rem+(day-o.day)*0.05*s.amt);o.day=day;return o;}
loadSites();
/* ---- 1コマ ---- */
/* 天気（作者の希望 2026-12-16：砂嵐を試しに）と空気遠近法の霧 */
const WX={mode:0,storm:false,k:0,fk:0,tk:0,tf:0,wa:0.6,M:{},P:[],gust:0,wm:0,wd:0,ash:0,fl:0,nt:0,B:[],A:[],next:0}; // mode：0＝自動（場所と時刻）、1＝晴れ、2＝砂嵐。k＝砂の色と筋、fk＝霧の濃さ、wm＝山側、wd＝中心の暗さ、ash＝灰の嵐、fl＝雷の光
function fogD(){if(!DRIVE.on)return[35,170];const k=WX.fk;return[40+(3-40)*k,300+(62-300)*k];}
function fogEnd(){const d=fogD();return d[0]+d[1];}
function wxName(){return WX.ash>0.35?'灰の嵐と雷':WX.wd>0.3?'黒い空と雷':WX.wm>0.5?'赤い空':WX.k>0.3?'砂嵐':'青空';}
let wxLabel=()=>{}; // 天気のボタンの絵（js/cam-ui.js が入れ替える）
// 場所と時刻で変わる天候（作者の指示 2026-12-19）：山側の端は赤い空で落ち着き、中原は砂嵐でときどき青空、中心は黒い空と雷と灰の嵐
function wxZone(x,z){const d=crtR(x,z);return{wm:smooth01((d-16800)/3600),wd:1-smooth01((d-7700)/3500),ash:1-smooth01((d-4600)/3600)};}
// 中原の砂嵐の強さ（0＝青空、1＝強い砂嵐）。ゲームの時刻で決まる
function wxSand(h){const n=fbm(h/4.2,11.5,3001,2);return{s:smooth01((n+0.2)/0.22),g:smooth01((n-0.2)/0.16)};}
function wxOff(){return !DRIVE.on||(typeof TC!=='undefined'&&TC.on);}
function wxTick(dt){const off=wxOff(),Z=off?{wm:0,wd:0,ash:0}:wxZone(VEH.x,VEH.z);const go=(k,g,s)=>{WX[k]+=clamp(g-WX[k],-dt/s,dt/s);};
  WX.wm=Z.wm;WX.wd=Z.wd;const m=WX.mode;go('ash',m===0?Z.ash:0,3);
  const w=(1-Z.wm)*(1-Z.wd),S=m===0&&!off?wxSand(gameMin/60):{s:0,g:0};
  go('k',m===2?1:w*(S.s*0.62+S.g*0.38),3);go('fk',m===2?1:Math.max(w*(S.s*0.3+S.g*0.32),WX.ash*0.42),3);WX.gust+=dt;wxWork(5);if(DRIVE.on)wxLabel();}
// 場所の空の色（昼の値と夜の値を、今の明るさで混ぜる）
function wxSky(sky){WX.nt=NIGHT;if(wxOff()){WX.fl=0;return wxDust(sky);}
  const n=1-NIGHT,dq=WX.dq=smooth01((sky.light[2]-0.62)/0.26),{wm,wd}=WX,mx=(a,b)=>lerp3(a,b,n),mid=(1-wm)*(1-wd);let o=Object.assign({},sky);
  const to=(k,T,H,G)=>{if(k<=0)return;o.top=lerp3(o.top,T,k);o.hor=lerp3(o.hor,H,k);o.gnd=lerp3(o.gnd,G,k);};
  to(0.92*mid*dq,tnC('skyT'),tnC('skyH'),[196,164,124]);
  // 中原の夜は冷たい青（言葉帳。決まり/STYLE.md）。山側・中心・夕方・砂嵐には効かない
  const nq=mid*(1-WX.k)*smooth01((NIGHT-0.4)/0.4);if(nq>0){to(nq,tnC('nitT'),tnC('nitH'),[34,42,56]);o.light=lerp3(o.light,[0.25,0.36,0.6],nq);}
  to(Math.min(1,TN.redK*wm),mx([24,6,12],tnC('redT')),mx([62,18,24],tnC('redH')),mx([48,22,24],[168,92,66]));o.light=o.light.map((v,i)=>v*(1-wm*[0,0.12,0.2][i]));
  if(mid*dq>0.01){o.hz=tnC('skyF');o.hzk=0.85*mid*dq*(1-WX.k);}
  if(wm>0.01){const h=mx([44,22,22],[196,118,80]);o.hz=o.hz?lerp3(o.hz,h,wm):h;o.hzk=Math.max(o.hzk||0,0.85*wm);} // 地面の遠くは土ぼこりの色
  o=wxDust(o);
  to(wd,mx([3,3,5],tnC('drkT')),mx([11,10,13],tnC('drkH')),mx([13,12,14],[54,47,42]));o.light=o.light.map((v,i)=>v*(1-wd*[0.6,0.56,0.46][i]*(0.3+0.7*n)));
  // アルコ：燃える地平線の光（作者の絵。空は黒いまま、地平線の近くと地面だけ橙に照らす）
  const ar=WX.ar=arcNear();if(ar>0){o.top=lerp3(o.top,[4,3,3],ar);o.hor=lerp3(o.hor,[15,8,5],ar);const g=mx([60,36,26],[206,132,76]);o.hz=o.hz?lerp3(o.hz,g,ar):g;o.hzk=Math.max(o.hzk||0,0.92*ar);o.light=lerp3(o.light,mx([0.42,0.38,0.41],[0.95,0.88,0.82]),ar);}
  {const fl=Math.hypot(FW[0],FW[2])||1,ch=Math.cos(VEH.h),sh=Math.sin(VEH.h),ex=CRT.cx-VEH.x,ez=CRT.cz-VEH.z,d=Math.hypot(ex,ez)||1,co=((ch*FW[0]-sh*FW[2])*ex+(sh*FW[0]+ch*FW[2])*ez)/fl/d;
    const lk=smooth01((co-0.15)/0.75)*(1-wd)*(0.5+0.5*(1-smooth01((d-13000)/12000)))*(1-0.45*WX.k);if(lk>0.01){const q=lerp3(mx([14,13,20],[74,67,72]),mx([20,12,16],[96,58,54]),wm);const b=o.hz?lerp3(lerp3(o.hor,o.gnd,0.12),o.hz,o.hzk):lerp3(o.hor,o.gnd,0.12);o.hz=lerp3(b,q,lk*0.8);o.hzk=1;o.light=o.light.map((v,i)=>v*(1-lk*[0.2,0.17,0.13][i]));}}
  wxBolts();const f=WX.fl*(0.25+0.75*wd);if(f>0.01){o.hor=o.hor.map((v,i)=>Math.min(255,v+f*[34,40,50][i]));o.top=o.top.map((v,i)=>Math.min(255,v+f*[16,19,26][i]));o.light=o.light.map(v=>v+f*0.2);}
  NIGHT=Math.max(NIGHT*(1-0.35*ar),0.5*wd*(1-0.7*ar));WX.hor=o.hor;return o;}
function wxDust(sky){if(!(DRIVE.on&&WX.k>0.001))return sky;const k=WX.k,lt=Math.min(1,0.3+(1-NIGHT)*0.8),sc=tnC('sndC').map(v=>v*lt);
  const o=Object.assign({},sky,{top:lerp3(sky.top,sc.map(v=>v*0.88),k*0.92),hor:lerp3(sky.hor,sc,k),gnd:lerp3(sky.gnd,sc,k*0.75),light:sky.light.map(v=>v*(1-0.3*k))});NIGHT=Math.max(NIGHT,0.18*k);return o;}
// ---- 雷：世界の場所に落ちる。まぶしすぎないよう、光る間は1.5秒より短くしない ----
function wxBolts(){const now=ANIMT;WX.B=WX.B.filter(b=>now-b.t<b.len);
  if(TN.bltOn&&WX.mode===0&&now>WX.next&&!document.hidden){const R=Math.random,d=crtR(VEH.x,VEH.z),n=R()<0.35?2:1;for(let q=0;q<n;q++){const a=R()*6.283;let x,z;
      if(R()<WX.wd){const e=1500+R()*6500;x=VEH.x+Math.cos(a)*e;z=VEH.z+Math.sin(a)*e;}else{const e=Math.sqrt(R())*8500;x=CRT.cx+Math.cos(a)*e;z=CRT.cz+Math.sin(a)*e;}
      // 折れ線（[横,高さの割合]）と枝
      const H=1900+R()*1100,W=700+R()*1100,L=[],mk=(x0,y0,y1,s,w,dp)=>{const P=[[x0,y0]],m=Math.max(4,Math.round((y0-y1)*62));let X=x0,v=s;for(let i=1;i<=m;i++){v=s+(R()-0.5)*3.2+(R()<0.12?(R()-0.5)*9:0);s=s*0.9+(R()-0.5)*0.35;X+=v*(y0-y1)/m;const y=y0+(y1-y0)*i/m;P.push([X,y]);if(dp<2&&R()<(dp?0.05:0.09))mk(X,y,Math.max(0.02,y-(0.08+R()*0.3)),s+(R()<0.5?-1:1)*(0.6+R()*1.3),w*0.5,dp+1);}L.push({P,w});};
      mk(0,1,0,(R()-0.5)*0.4,1,0);const inn=R()<0.5;WX.B.push({x,z,H,W,L:inn?[]:L,Y:inn?2600+R()*5200:0,t:now+q*0.12,len:(inn?0.8:0.6)+R()*0.6,s:R()*9});}
    WX.next=now+(1.6+R()*(WX.wd>0.5?3.2:4.5))*TN.bltT;}
  let f=0;for(const b of WX.B){b.k=wxFl(b,now);const e=Math.hypot(b.x-VEH.x,b.z-VEH.z);f=Math.max(f,b.k*clamp(1.15-e/16000,0.1,1));}WX.fl=f*TN.bltB;}
function wxFl(b,now){const q=(now-b.t)/b.len;if(q<0||q>1)return 0;return Math.pow(1-q,1.4)*(0.72+0.28*Math.cos(q*15+b.s))*smooth01(q/0.06);}
// ---- 中心の大嵐：直径約45km・高さ約13kmの渦巻く雲を立体のまま計算する（作者の写真が手本 2026-12-19） ----
// 1) 雲のもこもこの元（立体の模様）を1回だけ作る　2) ぐるり一周の絵を少しずつ計算し直し、前の絵から溶けるように入れ替える　3) 毎コマは、絵に色と稲妻の光を付けるだけ
const STG={gl:null,bad:false,W:3072,H:576,TW:24,fn:null,wt:0,busy:false,x:0,n:0,t0:0,at:null,cur:-1,prev:-1,back:0,fade:0};
const STG_V=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
const STG_N=`#version 300 es
precision highp float;uniform float uZ;uniform vec2 uS;out vec4 o;
vec3 h3(vec3 p,float m){p=mod(p,m);p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float wor(vec3 p,float m){p*=m;vec3 i=floor(p),f=fract(p);float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c),q=g+h3(i+g,m)-f;d=min(d,dot(q,q));}return 1.-clamp(sqrt(d),0.,1.);}
float gr(vec3 p,float m){p*=m;vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-u,u,g);s+=w.x*w.y*w.z*dot(h3(i+g,m)*2.-1.,f-g);}return s;}
void main(){vec3 p=vec3(gl_FragCoord.xy/uS,uZ);float g=0.,a=1.,n=0.,m=4.;for(int k=0;k<4;k++){g+=gr(p,m)*a;n+=a;a*=.55;m*=2.;}g=clamp(g/n*1.5+.5,0.,1.);
 float w1=wor(p,4.)*.6+wor(p,8.)*.27+wor(p,16.)*.13,w2=wor(p,8.)*.6+wor(p,16.)*.27+wor(p,32.)*.13;o=vec4(clamp(mix(g,w1,.5)*1.15-.06,0.,1.),w1,w2,g);}`;
const STG_P=`#version 300 es
precision highp float;precision highp sampler3D;uniform sampler3D uN;uniform vec3 uC;uniform vec2 uS;uniform float uT;layout(location=0) out vec4 A;layout(location=1) out vec4 B;
float sm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
// 場所 P（km、中心が原点）の雲の濃さ。中心は低い雲底から高くそびえ、外へ行くほど雲底が上がって薄い屋根になる
float dens(vec3 P,float lod,out float core){float r=length(P.xz);core=1.-sm(5.,19.,r);if(r>25.)return 0.;
 float an=2.6*exp(-r/8.)+uT*.6/(4.+r),cs=cos(an),sn=sin(an);vec3 Q=vec3(cs*P.x-sn*P.z,P.y,sn*P.x+cs*P.z);
 vec4 L=texture(uN,vec3(Q.x,Q.y*.6+uT*.2,Q.z)*.027);float rr=r+(L.a-.5)*11.+(L.g-.5)*5.,ou=sm(5.,19.,rr);
 float ba=mix(1.15,5.6,ou*ou)+(L.g-.5)*1.5,tp=mix(13.5,8.8,ou)+(L.a-.5)*3.,h=(P.y-ba)/(tp-ba);if(h<=0.||h>=1.)return 0.;
 float pr=sm(0.,.1,h)*(1.-sm(.55,1.,h)),cv=mix(.88,.56,ou)*(1.-sm(10.5,19.5,rr)*.97)*pr;if(cv<.02)return 0.;
 vec4 N=texture(uN,vec3(Q.x,Q.y*1.15-uT*.25,Q.z)*.085+L.rga*.12);float d=(N.r-(1.-cv))/max(cv,.05)*1.35;if(d<=0.)return 0.;
 if(lod<.5){vec4 M=texture(uN,vec3(Q.x,Q.y*1.1,Q.z)*.36+N.gba*.1);float er=mix(1.-M.b,M.b,sm(0.,.3,h))*.75;d=(d-er*(1.-d))/(1.-er*.55);if(lod<-.5){float M2=texture(uN,Q*1.13).b;d-=(1.-M2)*.34*(1.-d*.8);}}
 return clamp(d,0.,1.)*mix(1.,.5,ou);}
void main(){vec2 uv=gl_FragCoord.xy/uS;float az=uv.x*6.2831853,el=uv.y*uv.y*1.5;vec3 D=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
 float T=1.,ls=0.,la=0.,dp=0.,co=0.,dt=0.,un=0.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 // 雲のある円筒（半径25km、高さ0〜14km）の中だけ進む
 float b=dot(uC.xz,D.xz),a=max(1e-5,dot(D.xz,D.xz)),c=dot(uC.xz,uC.xz)-625.,di=b*b-a*c;
 if(di>0.){float s=sqrt(di),t0=max(.05,(-b-s)/a),t1=min((-b+s)/a,(14.-uC.y)/max(D.y,1e-4));t1=min(t1,52.);
  if(t1>t0){vec3 S=normalize(vec3(uC.x*.04+.35,.95,uC.z*.04-.45));float t=t0+j*(t0+2.)*.03;bool inn=false;int emp=0;
   for(int i=0;i<260;i++){if(t>t1||T<.01)break;float big=min((t+2.)*.04,.5);vec3 P=uC+D*t;float cr,d=dens(P,t<18.?-1.:0.,cr);
    // 雲に入ったら少し戻って、細かく進む（輪郭がくっきりする）
    if(d>0.){emp=0;if(!inn){inn=true;t=max(t0,t-big*.75);continue;}}else if(inn&&++emp>4)inn=false;
    float st=inn?big*.26:big;
    float r=length(P.xz),hz=.013*(1.-sm(6.,21.,r))*(1.-sm(4.,12.,P.y)),rn=0.;if(P.y<1.9&&r<13.){float g=texture(uN,vec3(P.x*.06,P.y*.012,P.z*.06)).a;rn=.17*sm(.5,.7,g)*(1.-sm(8.,13.,r))*(1.-sm(.5,1.9,P.y));}
    float ex=d*7.+hz+rn;if(ex>.0005){float al=1.-exp(-ex*st),w=T*al,sh=0.,ug=0.,z;if(d>.004){sh+=dens(P+S*.22,0.,z)*.8;sh+=dens(P+S*.7,0.,z)*1.6;sh+=dens(P+S*1.6,1.,z)*2.6;sh+=dens(P+S*3.4,1.,z)*4.;ug=exp(-(dens(P-vec3(0.,.3,0.),0.,z)*1.6+dens(P-vec3(D.x*.5,.9,D.z*.5),1.,z)*2.2));}else sh=3.*cr;
     float hh=clamp((P.y-1.)/9.,0.,1.),f=d*7./(d*7.+hz+rn+1e-4),pw=1.-.55*exp(-d*9.);ls+=w*(exp(-sh*1.5)*.82+exp(-sh*.35)*.18)*pw*f;la+=w*mix(.16,1.,hh)*mix(1.,.3+.7*exp(-sh*.6),f);dp+=w*t;co+=w*cr;dt+=w*mix(.16+.1*cr,exp(-d*3.)*(.25+.75*exp(-sh*.5)),f);un+=w*(f*ug+(1.-f)*cr*.8*sm(-2.,1.6,P.y));T*=1.-al;}
    t+=st;}}}
 float al=1.-T,k=1./max(al,.002);A=vec4(sqrt(clamp(vec2(ls,la)*k,0.,1.)),al,sqrt(clamp(dt*k,0.,1.)));B=vec4(clamp(dp*k/52.,0.,1.),co*k,sqrt(clamp(un*k,0.,1.)),1.);}`;
const STG_C=`#version 300 es
precision highp float;precision highp sampler3D;uniform sampler2D uA0,uB0,uA1,uB1;uniform sampler3D uN;uniform float uMix,uFd,uTm,uNi,uWd,uWm,uDu,uF;uniform vec2 uS;uniform vec3 uFw,uR,uU,uHz;uniform vec2 uCd;uniform vec4 uL[4];uniform vec2 uLk[4];uniform vec4 uTg;out vec4 o;
void main(){vec2 p=gl_FragCoord.xy-uS*.5;vec3 D=normalize(uFw*uF+uR*p.x+uU*p.y);float az=atan(D.z,D.x),e=max(0.,asin(clamp(D.y,-1.,1.))),v=sqrt(e/1.5);vec2 uv=vec2(az/6.2831853,min(v,.998));
 // 細かいちぎれ雲：絵の読み出す場所を少し揺らして、拡大してもぼけすぎないようにする
 vec4 w=texture(uN,vec3(D.xz/(e+.22)*.9,uTm*.004));uv+=(w.gb-.5)*vec2(.0026,.013)*smoothstep(.03,.12,e);
 vec4 A=vec4(0.),B=vec4(0.);for(int i=0;i<5;i++){vec2 q=uv+(i==0?vec2(0.):vec2(i<3?float(i*2-3):0.,i>2?float(i*2-7):0.)*vec2(1.1/3072.,1.1/576.));float k=i==0?.36:.16;A+=k*mix(textureLod(uA0,q,0.),textureLod(uA1,q,0.),uMix);B+=k*mix(textureLod(uB0,q,0.),textureLod(uB1,q,0.),uMix);}float ls=A.r*A.r,la=A.g*A.g,al=A.b*uFd,dt=A.a*A.a,dp=B.r*52.,co=B.g,un=B.b*B.b,lb=exp(-e*e*24.)*co;un=mix(un,.5,lb*.85);dt=mix(dt,.42,lb*.75);
 // 昼は青みのある灰色、夜は青と紫、山側では夕焼けの色がうつる
 float rd=uWm*(1.-co*.75);vec3 sun=mix(vec3(.66,.71,.80),vec3(.98,.40,.24),rd*.9),am=mix(vec3(.20,.225,.275),vec3(.27,.10,.11),rd*.75);sun=mix(sun,vec3(.15,.21,.46),uNi);am=mix(am,vec3(.055,.06,.135),uNi);sun=mix(sun,vec3(.62,.50,.36),uDu*.6);am=mix(am,vec3(.30,.23,.165),uDu*.6);
 float dk=mix(1.,.2,co*co)*(1.-.55*uWd);vec3 c=(sun*ls*1.55+am*(la*.8+.04))*dk+am*un*(.34+.3*co)*(.35+.65*dk)+vec3(.008,.009,.014);
 // 雲の下のすき間に残る、地平線の明かり
 float gp=smoothstep(.40,.66,texture(uN,vec3(D.x*.21+.3,.37,D.z*.21)).a),lo=exp(-e*9.);float gl0=lo*gp*(.35+.65*smoothstep(0.,.5,dt+un*.4))*uTg.w;c+=mix(vec3(.95,.50,.19),vec3(.34,.15,.15),uNi)*gl0*mix(1.05,.8,co)*(1.-.45*uWd)*(1.-.45*uDu);c+=vec3(.05,.045,.05)*lo*(1.-uNi*.6);
 float hz=1.-exp(-dp/mix(46.,17.,uDu));hz*=mix(1.,.35,co);c=mix(c*uTg.x,uHz,hz*.75);
 // 稲妻が雲の内側を照らす光（薄い所ほど明るく透ける）
 float rs=smoothstep(.25,.75,texture(uN,vec3(az/6.2831853*9.+e*.35,e*.25,.31)).a*.6+texture(uN,vec3(az/6.2831853*31.+e*1.1,e*.3,.77)).a*.4),lw=exp(-e*e*70.)*co;vec3 g=vec3(0.);for(int i=0;i<4;i++){float k=uLk[i].x;if(k<.004)continue;vec3 F=uL[i].xyz;float an=acos(clamp(dot(D,F),-1.,1.)),s=uL[i].w,q=an/s*(1.+(w.a-.5)*.9+(.45-un)*.5);float gl=exp(-q*q*1.6)*.95+.20/(1.+q*q*2.2)*exp(-q*.5);
  vec3 lc=mix(vec3(1.,.66,.56),vec3(.70,.66,1.),smoothstep(.015,.2,e+uLk[i].y*.1));float m=smoothstep(.02+.10*uWd,.62+.12*uWd,dt*.75+un*.45);g+=lc*gl*k*(m*.95+.03+lw*.22)+lc*k*lw*(.25+.75*rs)*.34*exp(-pow(length(normalize(D.xz)-normalize(F.xz)+1e-5)/.22,2.))+vec3(1.,.95,1.)*exp(-q*q*8.)*k*(.04+m*m*.7);}
 g*=1./(1.+max(g.b,g.r)*.55);c*=mix(1.,.45+1.15*rs,lw);g*=mix(1.,.55+.9*rs,lw)*uTg.y;c+=g*(.12+.88*al);float ag=clamp(max(max(g.r,g.g),g.b)*.5,0.,1.);al=max(al,ag*uFd);
 c=1.-exp(-c*1.5);c=mix(c,c*c*(3.-2.*c),.45);
 float cd=dot(normalize(D.xz+vec2(1e-5)),uCd)*cos(e),vl=smoothstep(-.35,.95,cd+(w.a-.5)*.16);vl=mix(vl*vl*(3.-2.*vl)*.82,1.,uWd)*uFd*(1.-.5*uDu)*uTg.z;vec3 vc=mix(mix(vec3(.17,.19,.24),vec3(.20,.085,.085),uWm*.8),vec3(.012,.013,.022),max(uNi*.85,vl*.55));vc=mix(vc,uHz*.62,exp(-e*9.)*.75*(1.-uWd));c=(c*al+vc*(1.-al)*vl)/max(al+(1.-al)*vl,.002);al=al+(1.-al)*vl;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;o=vec4(clamp(c,0.,1.)*al,al);}`;
function vsInit(){if(STG.gl||STG.bad)return!!STG.gl;if(STG.wait)return vsReady();try{const cv=document.createElement('canvas');const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!g)throw 0;
    cv.addEventListener('webglcontextlost',()=>{STG.gl=null;STG.bad=true;});const sh=(ty,s)=>{const q=g.createShader(ty);g.shaderSource(q,s);g.compileShader(q);return q;},pg=f=>{const q=g.createProgram();g.attachShader(q,sh(g.VERTEX_SHADER,STG_V));g.attachShader(q,sh(g.FRAGMENT_SHADER,f));g.linkProgram(q);return{q,u:{}};};STG.px=g.getExtension('KHR_parallel_shader_compile');
    STG.cv=cv;STG.gN=pg(STG_N);STG.gP=pg(STG_P);STG.gC=pg(STG_C);g.bindVertexArray(g.createVertexArray());
    const S=96;STG.n3=g.createTexture();g.bindTexture(g.TEXTURE_3D,STG.n3);g.texStorage3D(g.TEXTURE_3D,1,g.RGBA8,S,S,S);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.REPEAT],[g.TEXTURE_WRAP_R,g.REPEAT]])g.texParameteri(g.TEXTURE_3D,k,v);STG.S=S;STG.z=0;STG.fb=g.createFramebuffer();
    STG.P=[0,1,2].map(()=>{const T=[0,1].map(()=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,STG.W,STG.H);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return x;}),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);T.forEach((x,i)=>g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,x,0));g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);return{T,f};});STG.wait=g;}
  catch(e){STG.bad=true;console.warn('嵐の雲を描けません',e);}return!!STG.gl;}
// 描く手順の準備は裏で進むので、終わるまで待つ（画面を止めない）
function vsReady(){const g=STG.wait,A=[STG.gN,STG.gP,STG.gC];try{if(STG.px&&A.some(p=>!g.getProgramParameter(p.q,STG.px.COMPLETION_STATUS_KHR)))return false;
    for(const{q,u}of A){if(!g.getProgramParameter(q,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(q)||g.getError());for(let i=0,n=g.getProgramParameter(q,g.ACTIVE_UNIFORMS);i<n;i++){const nm=g.getActiveUniform(q,i).name;u[nm.replace('[0]','')]=g.getUniformLocation(q,nm);}}STG.gl=g;}
  catch(e){STG.bad=true;console.warn('嵐の雲を描けません',e);}return!!STG.gl;}
// 毎コマ少しだけ計算を進める（n：進める量）
function vsStep(n){if(!vsInit())return;const g=STG.gl,now=ANIMT;
  if(STG.fn){const q=g.clientWaitSync(STG.fn,0,0);if(q===g.TIMEOUT_EXPIRED){STG.wt++;if(STG.wt<90)return;}g.deleteSync(STG.fn);STG.fn=null;STG.TW=STG.wt>1?Math.max(8,STG.TW>>1):STG.wt===0?Math.min(48,STG.TW+4):STG.TW;}
  g.disable(g.BLEND);
  if(STG.z<STG.S){g.useProgram(STG.gN.q);g.bindFramebuffer(g.FRAMEBUFFER,STG.fb);g.viewport(0,0,STG.S,STG.S);g.uniform2f(STG.gN.u.uS,STG.S,STG.S);for(let k=0;k<4*n&&STG.z<STG.S;k++){g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,STG.n3,0,STG.z);g.uniform1f(STG.gN.u.uZ,(STG.z+0.5)/STG.S);g.drawArrays(g.TRIANGLES,0,3);STG.z++;}return;}
  const X=(VEH.x-CRT.cx)/1000,Z=(VEH.z-CRT.cz)/1000;
  if(!STG.busy){const mv=STG.at?Math.hypot(X-STG.at[0],Z-STG.at[1]):1e9;if(STG.cur>=0&&STG.fade<1)return;if(mv<0.2&&now-STG.t0<24)return;STG.busy=true;STG.x=0;STG.jump=mv>2.5;STG.at=[X,Z];STG.t0=now;STG.back=[0,1,2].find(i=>i!==STG.cur&&i!==STG.prev);}
  const{q,u}=STG.gP;g.useProgram(q);g.bindFramebuffer(g.FRAMEBUFFER,STG.P[STG.back].f);g.viewport(0,0,STG.W,STG.H);g.enable(g.SCISSOR_TEST);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_3D,STG.n3);g.uniform1i(u.uN,0);g.uniform3f(u.uC,STG.at[0],clamp((groundH(VEH.x,VEH.z)+450)/1000*0.55,0.02,0.9),STG.at[1]);g.uniform2f(u.uS,STG.W,STG.H);g.uniform1f(u.uT,STG.t0/60);
  for(let k=0;k<n*(STG.cur<0||STG.jump?3:1)&&STG.x<STG.W;k++){g.scissor(STG.x,0,STG.TW,STG.H);g.drawArrays(g.TRIANGLES,0,3);STG.x+=STG.TW;}g.disable(g.SCISSOR_TEST);STG.fn=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);STG.wt=0;g.flush();
  if(STG.x>=STG.W){STG.busy=false;const first=STG.cur<0;STG.prev=first?STG.back:STG.cur;STG.cur=STG.back;STG.fade=0;if(first)STG.n=0;}}
function vsDraw(c,o){if(!STG.gl||STG.cur<0||STG.x<0)return;const g=STG.gl,k=Math.min(0.5,620/CW),w=Math.round(CW*k),h=Math.round(CH*k),hb=Math.min(CH,o.hy+4);if(hb<2)return;const cv=STG.cv;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const now=performance.now()/1000,dt=Math.min(0.1,now-(STG.last||now));STG.last=now;STG.fade=Math.min(1,STG.fade+dt/(STG.jump?0.6:4));STG.n=Math.min(1,STG.n+dt/2.5);
  const{q,u}=STG.gC;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.useProgram(q);const ch=Math.cos(VEH.h),sh=Math.sin(VEH.h),R=v=>[ch*v[0]-sh*v[2],v[1],sh*v[0]+ch*v[2]],P=STG.P[STG.prev].T,C=STG.P[STG.cur].T;
  [[P[0],'uA0'],[P[1],'uB0'],[C[0],'uA1'],[C[1],'uB1']].forEach(([x,nm],i)=>{g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(u[nm],1+i);});g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_3D,STG.n3);g.uniform1i(u.uN,0);
  g.uniform1f(u.uMix,smooth01(STG.fade));g.uniform1f(u.uFd,STG.n);g.uniform1f(u.uTm,ANIMT);g.uniform1f(u.uNi,WX.nt);g.uniform1f(u.uWd,WX.wd);g.uniform1f(u.uWm,WX.wm);g.uniform1f(u.uDu,WX.k);g.uniform1f(u.uF,focal*k);g.uniform4f(u.uTg,TN.stgB,TN.bltB,TN.stgV,TN.stgG);g.uniform2f(u.uS,w,h);g.uniform3fv(u.uFw,R(FW));g.uniform3fv(u.uR,R(RT));g.uniform3fv(u.uU,R(UP));g.uniform3fv(u.uHz,HAZE.map(v=>v/255));{const a=CRT.cx-o.wx,b=CRT.cz-o.wz,l=Math.hypot(a,b)||1;g.uniform2f(u.uCd,a/l,b/l);}
  const L=new Float32Array(16),K=new Float32Array(8);WX.B.slice(0,4).forEach((b,i)=>{const dx=b.x-o.wx,dz=b.z-o.wz,dy=(b.Y||b.H)-(VEH.y||0)-330,l=Math.hypot(dx,dy,dz)||1;L.set([dx/l,dy/l,dz/l,clamp((b.Y?3400:2500)/l,0.05,0.4)],i*4);K[i*2]=(b.k||0)*(b.Y?1:0.85)*(1-WX.k*0.45);K[i*2+1]=0;});g.uniform4fv(u.uL,L);g.uniform2fv(u.uLk,K);
  g.drawArrays(g.TRIANGLES,0,3);c.save();c.beginPath();c.rect(0,0,CW,hb);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(cv,0,0,w,h,0,0,CW,CH);c.restore();}
// 雲の絵は、画面が止まらないよう毎コマ少しずつ作る（できるまでは描かず、できたら約2秒でうっすら現れる）
function wxMake(key,W,H,row){let o=WX.M[key];if(!o){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');o=WX.M[key]={cv,c,im:c.createImageData(W,H),W,H,row,y:0,t:0};}return o.y>=H?o:null;}
function wxWork(ms){const a=performance.now(),w=WX.ar>0&&!arcFire()?'F':!wxStreak()?'S':!wxCirrus()?'C':null;if(w){const o=WX.M[w];while(o.y<o.H){o.row(o.im.data,o.W,o.H,o.y++);if(performance.now()-a>ms)break;}if(o.y>=o.H){o.c.putImageData(o.im,0,0);o.im=null;o.t=performance.now();}}else if(!wxOff())vsStep(1);}
function wxStreak(){return wxMake('S',1024,256,(D,W,H,y)=>{for(let x=0;x<W;x++){const a=x/W*6.28318,e=1-y/H,R=1/(e*1.6+0.16),cx=Math.cos(a),cz=Math.sin(a),s=fbm(cx*2.2+R*0.7,cz*2.2+R*3.1,3031,4)+fbm(cx*5,cz*5+R*7,3033,3)*0.45,k=smooth01((s-0.02)/0.4),i=(y*W+x)*4,q=lerp3([255,176,112],[120,30,34],clamp(e*1.6+s*0.4,0,1));D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255*k*0.75*smooth01(e/0.06)*(1-smooth01((e-0.72)/0.28));}});} // 山側の空の、静かな筋雲
function wxCirrus(){return wxMake('C',1536,320,(D,W,H,y)=>{for(let x=0;x<W;x++){const a=x/W*6.28318,e=1-y/H,R=1/(e*1.5+0.14),cx=Math.cos(a)*R,cz=Math.sin(a)*R,w=fbm(cx*0.8,cz*0.8,3061,3),s=fbm(cx*1.1+cz*0.5+w,cz*2.6-cx*0.9+w,3063,5)+w*0.55,f=fbm(cx*7+cz*3,cz*16-cx*5,3067,3),k=smooth01((s-0.06+f*0.16)/0.42),i=(y*W+x)*4,q=lerp3([238,226,208],[250,251,255],clamp(e*2.2+s*0.5,0,1));D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255*k*0.82*smooth01(e/0.1)*(1-smooth01((e-0.75)/0.25));}});}
function wxBand(c,fx,fz,rx,rz,hy,E,al,tex,dir,tint){if(!tex)return;al*=clamp((performance.now()-tex.t)/2000,0,1);const C=tex.cv,S=dir?1.7:5,K=8,top=CH/2-focal*Math.tan(clamp(cam.pitch+E,-1.4,1.4)),yb=hy+2;if(yb-top<2||yb<0||al<0.01)return;
  const TW=C.width,TH=C.height,y0=Math.max(0,top),y1=Math.min(CH,yb),bw=Math.ceil(CW/S),bh=Math.max(1,Math.ceil((y1-y0)/S)),MH=Math.ceil(CH/S)+2,B=WX.cv||(WX.cv=document.createElement('canvas'));if(B.width!==bw)B.width=bw;if(B.height!==MH)B.height=MH;const b=B.getContext('2d');b.globalCompositeOperation='source-over';b.globalAlpha=1;b.clearRect(0,0,bw,bh);
  const v0=(y0-top)/(yb-top)*TH,vh=Math.max(1,(y1-y0)/(yb-top)*TH),drift=ANIMT*1.1/2048,U=X=>{const q=(X*S-CW/2)/focal,a=Math.atan2(fz+rz*q,fx+rx*q);return dir?0.5+Math.atan2(Math.sin(a-dir[0]),Math.cos(a-dir[0]))/dir[1]*0.5:a/6.28318+drift;};
  // 8点ずつの短冊で貼る（端の位置がつながるので、継ぎ目は出ない）
  let any=false,u0=U(0);for(let X=0;X<bw;X+=K){const u1=U(X+K);let a=u0,w=u1-u0;u0=u1;if(dir){if(w<=0||w>0.5||a<0||a+w>1)continue;}else{w-=Math.floor(w);a-=Math.floor(a);}any=true;
    if(a+w<=1)b.drawImage(C,a*TW,v0,w*TW,vh,X,0,K,bh);else{const k=Math.round((1-a)/w*K);if(k>0)b.drawImage(C,a*TW,v0,(1-a)*TW,vh,X,0,k,bh);if(k<K)b.drawImage(C,0,v0,(a+w-1)*TW,vh,X+k,0,K-k,bh);}}
  if(!any)return;if(tint&&(1-WX.dq)>0.02){b.globalAlpha=0.75*(1-WX.dq);b.globalCompositeOperation='source-atop';b.fillStyle=rgb(tint);b.fillRect(0,0,bw,bh);}if(WX.nt>0.05){b.globalAlpha=0.55*WX.nt;b.globalCompositeOperation='source-atop';b.fillStyle='#05050a';b.fillRect(0,0,bw,bh);}
  c.globalAlpha=Math.min(1,al);c.drawImage(B,0,0,bw,bh,0,y0,bw*S,y1-y0);c.globalAlpha=1;}
function wxStorm(c,pass,o){const{fx,fz,rx,rz,yAt,hy}=o,dst=WX.k*0.55;
  if(pass===0&&WX.wm>0.02)wxBand(c,fx,fz,rx,rz,hy,0.9,WX.wm*0.9*TN.cldK,wxStreak()); // 山側の筋雲
  if(pass===0){const k=(1-WX.wm)*(1-WX.wd)*(1-WX.k);if(k>0.02)wxBand(c,fx,fz,rx,rz,hy,0.95,k*(1-0.9*WX.nt)*TN.cldK,wxCirrus(),null,lerp3(WX.hor||HAZE,[255,236,214],0.4));} // 中原の青空の、白い筋雲
  if(pass===0)vsDraw(c,o);
  if(pass===0&&WX.ar>0.02)wxBand(c,fx,fz,rx,rz,hy,0.5,WX.ar,arcFire(),[Math.atan2(ARC.A[1],ARC.A[0]),1.75]); // アルコの燃える地平線
  if(pass===0)return;
  // 雷
  for(const b of WX.B){if(!(b.k>0.02)||!b.L.length)continue;const dx=b.x-o.wx,dz=b.z-o.wz,lz=dx*fx+dz*fz,lx=dx*rx+dz*rz;if(lz<300)continue;const e=Math.hypot(dx,dz),gy=crtR(b.x,b.z)<9000?-330:groundH(b.x,b.z),al=Math.min(1,b.k*(1-dst)*clamp(1.2-e/34000,0.35,1)*TN.bltB),px=(q,w)=>[CW/2+focal*(lx+q*b.W)/lz,yAt(gy+w*b.H,lz)];
    const s=px(0,1),R=focal*2600/lz;if(s[0]<-R||s[0]>CW+R)continue;
    c.save();c.globalCompositeOperation='lighter';{const g=c.createRadialGradient(s[0],s[1],0,s[0],s[1],R);g.addColorStop(0,`rgba(190,170,200,${0.16*al})`);g.addColorStop(0.4,`rgba(120,100,130,${0.06*al})`);g.addColorStop(1,'rgba(80,70,80,0)');c.fillStyle=g;c.fillRect(s[0]-R,s[1]-R,R*2,R*2);}
    c.lineJoin='round';c.lineCap='round';const th=clamp(focal*17/lz,0.9,2.8);for(const[wf,col]of[[5.5,`rgba(150,130,170,${0.16*al})`],[2.4,`rgba(230,205,160,${0.4*al})`],[1,`rgba(255,250,236,${al})`]])for(const l of b.L){{const y1=px(0,1)[1],y2=px(0,0.62)[1],g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,col.replace(/[\d.]+\)$/,'0)'));g.addColorStop(1,col);c.strokeStyle=g;}c.lineWidth=th*wf*l.w;c.beginPath();l.P.forEach((q,i)=>{const p=px(q[0],q[1]);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);});c.stroke();}
    c.restore();}}
// ---- 灰の嵐：灰色の幕と、風に飛ぶ灰 ----
function drawAsh(){const k=WX.ash;if(!DRIVE.on||k<0.02)return;const c=ctx,lt=0.45+0.55*(1-WX.nt),b=(v,a)=>`rgba(${Math.round(v*lt)},${Math.round(v*0.96*lt)},${Math.round(v*0.95*lt)},${a})`;c.fillStyle=b(66,0.24*k);c.fillRect(0,0,CW,CH);
  const ch=Math.cos(VEH.h),sh=Math.sin(VEH.h),wx=Math.cos(WX.wa+1.2),wz=Math.sin(WX.wa+1.2),vx=ch*wx+sh*wz,vz=-sh*wx+ch*wz;let sx=vx*RT[0]+vz*RT[2];if(Math.abs(sx)<0.3)sx=sx<0?-0.3:0.3;
  const G=WX.G||(WX.G=[46,118].map(v=>{const cv=document.createElement('canvas');cv.width=cv.height=96;const x=cv.getContext('2d'),g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,`rgba(${v},${v},${v},1)`);g.addColorStop(0.5,`rgba(${v},${v},${v},0.45)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(0,0,96,96);return cv;}));
  for(let q=0;q<3;q++){const ph=WX.gust*(0.06+q*0.025)*Math.sign(sx)+q*0.41,x=((ph%1)+1)%1*CW*1.7-CW*0.35,y=CH*(0.3+0.22*q+0.1*Math.sin(WX.gust*0.25+q*2)),R=Math.max(CW,CH)*(0.3+q*0.1);c.globalAlpha=0.3*k*(q%2?1:lt);c.drawImage(G[q%2?0:1],x-R,y-R,R*2,R*2);}c.globalAlpha=1;
  const N=Math.round(TN.ashN*k),P=WX.A;while(P.length<N)P.push({x:Math.random(),y:Math.random(),r:0.6+Math.random()*Math.random()*3,v:0.35+Math.random()*0.9,p:Math.random()*6.3,d:Math.random()<0.35});P.length=Math.min(P.length,N);
  // 灰は4種類にまとめて一度に描く
  const L=[[],[],[],[]];const mv=timeScale?1:0;for(const p of P){p.p+=0.07*p.v*mv;p.x+=(sx*0.5*p.v+Math.sin(p.p)*0.05)/60*mv;p.y+=(0.16*p.v+Math.cos(p.p*0.8)*0.07)/60*mv;if(p.x>1.03)p.x-=1.06;if(p.x<-0.03)p.x+=1.06;if(p.y>1.03)p.y-=1.06;L[(p.d?2:0)+(p.r>1.5?1:0)].push(p);}
  c.lineCap='butt';L.forEach((l,i)=>{if(!l.length)return;c.strokeStyle=i>1?`rgba(22,20,22,${0.6*k})`:b(196,0.5*k);c.lineWidth=i%2?2.8:1.6;c.beginPath();for(const p of l){const X=p.x*CW,Y=p.y*CH,w=p.r*(1.2+p.v)*(0.35+0.65*Math.abs(Math.cos(p.p)));c.moveTo(X-Math.cos(p.p*0.5)*w,Y-Math.sin(p.p*0.5)*w);c.lineTo(X+Math.cos(p.p*0.5)*w,Y+Math.sin(p.p*0.5)*w);}c.stroke();});}
function drawStorm(){drawAsh();const k=WX.k;if(!DRIVE.on||k<0.01)return;const c=ctx;
  const lt=Math.min(1,0.3+(1-NIGHT)*0.8),col=tnC('sndC').map(v=>Math.round(v*lt));const cs=`${col[0]},${col[1]},${col[2]}`;
  c.fillStyle=`rgba(${cs},${Math.min(1,0.16*TN.sndA*k)})`;c.fillRect(0,0,CW,CH);
  // 風の向き（画面の左右）：世界の風を車体の向きに直し、カメラの右向きに映す
  const ch=Math.cos(VEH.h),sh=Math.sin(VEH.h),wx=Math.cos(WX.wa),wz=Math.sin(WX.wa),vx=ch*wx+sh*wz,vz=-sh*wx+ch*wz;let sx=vx*RT[0]+vz*RT[2];if(Math.abs(sx)<0.35)sx=sx<0?-0.35:0.35;
  // 大きなうねり
  for(let q=0;q<3;q++){const ph=WX.gust*(0.08+q*0.03)*Math.sign(sx)+q*0.37,x=((ph%1)+1)%1*CW*1.6-CW*0.3,y=CH*(0.35+0.2*Math.sin(WX.gust*0.3+q*2));
    const r=Math.max(CW,CH)*(0.35+q*0.1),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${cs},${Math.min(1,0.22*TN.sndA*k)})`);g.addColorStop(1,`rgba(${cs},0)`);c.fillStyle=g;c.fillRect(0,0,CW,CH);}
  // 砂の筋
  const N=Math.round(TN.sndN*k),P=WX.P;while(P.length<N)P.push({x:Math.random(),y:Math.random(),l:0.5+Math.random(),v:0.6+Math.random()*0.9,a:0.12+Math.random()*0.3});P.length=Math.min(P.length,N);
  const dt=timeScale?1/60:0,sp=sx*TN.sndV,soft=cineUse();c.lineWidth=1.4;if(soft&&!WX.S){const s=WX.S=document.createElement('canvas');s.width=128;s.height=8;const x=s.getContext('2d');for(let i=0;i<8;i++){const g=x.createLinearGradient(0,0,128,0),a=Math.pow(Math.sin((i+.5)/8*Math.PI),2);g.addColorStop(0,'rgba(255,226,184,0)');g.addColorStop(.72,`rgba(255,226,184,${a})`);g.addColorStop(1,'rgba(255,226,184,0)');x.fillStyle=g;x.fillRect(0,i,128,1);}}const lc=col.map(v=>Math.min(255,Math.round(v*1.18+40))).join(','),dc=col.map(v=>Math.round(v*0.62)).join(',');
  for(const p of P){p.x+=sp*p.v*dt;p.y+=0.12*p.v*dt;if(p.x>1.05)p.x-=1.1;if(p.x<-0.05)p.x+=1.1;if(p.y>1.02)p.y-=1.04;
    // 映画の風景：両端の消える、太さの違う砂の流れ。手前ほど太く長く薄い（細い線のままだと、画面の傷に見える）
    if(soft){const n=p.l*p.l,w=(50+190*n)*(.6+.5*p.v);c.globalAlpha=p.a*k*(.35+.65*(1-NIGHT))*(p.l>1.25?.17:.26);c.save();c.translate(p.x*CW,p.y*CH);c.scale(Math.sign(sp),1);c.rotate(.11);c.drawImage(WX.S,-w,-n,w,1.6+5*n);c.restore();c.globalAlpha=1;continue;}
    const X=p.x*CW,Y=p.y*CH,len=(18+30*p.l)*Math.sign(sp);c.strokeStyle=`rgba(${p.l>1.25?dc:lc},${p.a*k})`;c.beginPath();c.moveTo(X,Y);c.lineTo(X-len,Y-len*0.11);c.stroke();}
}
function drawBackground(sky){
  const c=bctx;c.setTransform(DPR,0,0,DPR,0,0);if(BAYH.on())return BAYH.back(c);/* 工房の部屋（js/bay.js） */
  const hy=CH/2-focal*Math.tan(cam.pitch);
  const g1=c.createLinearGradient(0,hy-CH*0.9,0,hy);g1.addColorStop(0,rgb(sky.top));if(DRIVE.on){const tc=typeof TC!=='undefined'&&TC.on;g1.addColorStop(tc?0.55:0.72,rgb(sky.hor));g1.addColorStop(0.9,rgb(tc?HAZE:lerp3(sky.hor,HAZE,0.55*(1-0.6*(WX.ar||0)))));g1.addColorStop(1,rgb(HAZE));}else g1.addColorStop(1,rgb(sky.hor));
  c.fillStyle=g1;c.fillRect(0,0,CW,Math.max(0,hy));
  // 運転中は霧の先を描かないので、地平線より下は霧の色で埋める
  if(DRIVE.on){c.fillStyle=rgb(HAZE);c.fillRect(0,Math.max(0,hy),CW,CH-Math.max(0,hy));}
  if(NIGHT>0.2&&!(DRIVE.on&&(WX.k>0.3||WX.wd>0.3||WX.nt<=0.2))){c.fillStyle='#fff';for(const s of WORLD.stars){const q=camPt(eye[0]+s[0]*500,eye[1]+s[1]*500,eye[2]+s[2]*500);if(q[2]<1)continue;const p=proj(q);if(p[1]>hy)continue;c.globalAlpha=s[3]*(NIGHT-0.2);c.fillRect(p[0],p[1],1.4,1.4);}c.globalAlpha=1;}
  if(DRIVE.on&&!(typeof TC!=='undefined'&&TC.on))drawCraterSky(c,sky);
  const g2=c.createLinearGradient(0,hy,0,CH);g2.addColorStop(0,rgb(lerp3(sky.hor,sky.gnd,0.35)));g2.addColorStop(0.25,rgb(sky.gnd));g2.addColorStop(1,rgb(lerp3(sky.gnd,[0,0,0],0.12)));
  if(!DRIVE.on){c.fillStyle=g2;c.fillRect(0,Math.max(0,hy),CW,CH-Math.max(0,hy));}
  const wrap=(x,span)=>{let v=(x-travel)%span;if(v<-span/2)v+=span;if(v>span/2)v-=span;return v};
  if(DRIVE.on)return;
  for(const p of WORLD.pebbles){const x=wrap(p.x,p.span);const a=projPt([x-p.s,0,p.z-p.s*0.4]),b=projPt([x+p.s,0,p.z-p.s*0.4]),d=projPt([x+p.s,0,p.z+p.s*0.4]),e=projPt([x-p.s,0,p.z+p.s*0.4]);
    if(!a||!b||!d||!e)continue;c.fillStyle=p.c;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.fill();}
  c.fillStyle='rgba(70,50,35,0.18)';
  for(const R of TK.rows){const z0=R.zc-(R.tw||CFG.tw)/2,z1=R.zc+(R.tw||CFG.tw)/2;const F=FRONT;const pts=[[-F*(L/2+1),0.01,z0],[-F*(L/2+60),0.01,z0],[-F*(L/2+60),0.01,z1],[-F*(L/2+1),0.01,z1]].map(p=>camPt(p[0],p[1],p[2]));
    const C=clipNear(pts);if(C.length>2){c.beginPath();C.forEach((q,i)=>{const r=proj(q);i?c.lineTo(r[0],r[1]):c.moveTo(r[0],r[1])});c.fill();}}
}
// 運転中の遠景：クレーターを囲む山稜の影と、中心の不可侵地域の霧の柱（霧の先なので背景に描く）
function drawCraterSky(c,sky){ // 運転中のカメラは車両を原点にした向きなので、世界の位置・向きに直す
  const [wx,wz]=toWorld(eye[0],eye[2]),ex=wx-CRT.cx,ez=wz-CRT.cz,ey=eye[1]+(VEH.y||0);const fl=Math.hypot(FW[0],FW[2])||1,lx0=FW[0]/fl,lz0=FW[2]/fl,ch=Math.cos(VEH.h),sh=Math.sin(VEH.h);
  const fx=ch*lx0-sh*lz0,fz=sh*lx0+ch*lz0,rx=-fz,rz=fx;
  const lt=(sky.light[0]+sky.light[1]+sky.light[2])/3,wk=WX.fk||0;const yAt=(H,d)=>CH/2-focal*Math.tan(clamp(cam.pitch+Math.atan2(H-ey,Math.max(1,d)),-1.45,1.45));
  const far3d=typeof LAND!=='undefined'&&landOn(); // 遠くの地面と街の影は js/land.js が奥行きのある絵で描く
  const WXO={ex,ez,wx,wz,fx,fz,rx,rz,yAt,hy:CH/2-focal*Math.tan(cam.pitch)};wxStorm(c,0,WXO); // 中心の黒い空
  if(!far3d)garPeaks(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk); /* 運転中は絵で見せる（js/far.js） */
  // 山稜（遠い尾根と手前の尾根の2重）
  const BT=bowlTop()+BOWL.k*CRT.foot;if(!far3d)for(const [Rc,Hb,Hn,col,mix] of[[24800,BT+950,320,[104,82,66],0.55],[23300,BT+380,160,[124,96,74],0.32]]){c.fillStyle='';c.beginPath();c.moveTo(-4,CH);let first=true;
    for(let X=-4;X<=CW+4;X+=4){let dx=fx+rx*(X-CW/2)/focal,dz=fz+rz*(X-CW/2)/focal;const l=Math.hypot(dx,dz);dx/=l;dz/=l;
      const b=ex*dx+ez*dz,cc=ex*ex+ez*ez-Rc*Rc;const t=-b+Math.sqrt(Math.max(0,b*b-cc));const hx_=ex+dx*t,hz_=ez+dz*t,a=Math.atan2(hz_,hx_);
      let vdip=0;for(const v of CRT.vals.concat([CRT.gouge])){const q=angD(a,v);if(q<0.03)vdip=Math.max(vdip,1-q/0.03);}
      const H=Hb+Hn*(fbm(Math.cos(a)*40,Math.sin(a)*40,95,4)*0.5+0.5)+(fbm(Math.cos(a)*400,Math.sin(a)*400,96,2))*18-vdip*(Hb-BT)*0.8;
      const y=yAt(H,t*Math.hypot(1,(X-CW/2)/focal)/Math.hypot(1,(X-CW/2)/focal));c.lineTo(X,y);}
    c.lineTo(CW+4,CH);c.closePath();const m=clamp(mix+wk*0.6,0,0.95);c.fillStyle=rgb(lerp3(col.map(v=>v*Math.max(0.25,lt)),HAZE,m));c.fill();penEdge(c,1-m);}
  // すり鉢の段の崖の影（自分より外側の段。外の段から描く）。崖の面には地層の帯
  if(!far3d){const r0=Math.hypot(ex,ez);
    for(let si=BOWL.S.length-1;si>=0;si--){const st=BOWL.S[si],cum=BOWL.S.slice(0,si+1).reduce((v,q)=>v+q.D,0);if(st.soft||bowlR(st,Math.atan2(ez,ex))<r0+300)continue;
      const P=[];for(let X=-4;X<=CW+4;X+=4){let dx=fx+rx*(X-CW/2)/focal,dz=fz+rz*(X-CW/2)/focal;const l=Math.hypot(dx,dz);dx/=l;dz/=l;
        let Rc=st.R,t=0,a=0;for(let it=0;it<2;it++){const b=ex*dx+ez*dz,cc=ex*ex+ez*ez-Rc*Rc;t=-b+Math.sqrt(Math.max(0,b*b-cc));a=Math.atan2(ez+dz*t,ex+dx*t);Rc=bowlR(st,a);}
        const H=bowlG(Rc)+cum+fbm(Math.cos(a)*60,Math.sin(a)*60,437,3)*22+fbm(Math.cos(a)*400,Math.sin(a)*400,439,2)*8;P.push([X,t,H,a]);}
      const r1=bowlR(st,Math.atan2(ez,ex)),m=clamp(0.2+(r1-r0)/9000+wk*0.6,0,0.95),L=Math.max(0.25,lt),fill=(col,f0,f1)=>{c.beginPath();
        if(f1==null){c.moveTo(-4,CH);for(const p of P)c.lineTo(p[0],yAt(p[2]-st.D*f0,p[1]));c.lineTo(CW+4,CH);}
        else{P.forEach((p,i)=>{const y=yAt(p[2]-st.D*(f0+0.04*Math.sin(p[3]*90)),p[1]);i?c.lineTo(p[0],y):c.moveTo(p[0],y);});for(let i=P.length-1;i>=0;i--)c.lineTo(P[i][0],yAt(P[i][2]-st.D*(f1+0.04*Math.sin(P[i][3]*90)),P[i][1]));}
        c.closePath();c.fillStyle=rgb(lerp3(col.map(v=>v*L),HAZE,m));c.fill();if(f1==null)penEdge(c,1-m);};
      fill([146,108,80],0);fill([166,122,88],0.0,0.12);fill([120,90,70],0.3,0.4);fill([132,98,74],0.55,0.63);fill([112,86,68],0.78,0.86);}}
  // ハルシャの宇宙船の影（霧の先でも見える）
  if(!far3d)hshSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);
  if(!far3d){valSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);chkSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);klzSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);drnSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);lumSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);talSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);kelSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);skpSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);vgaSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);arcSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);trsSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk);}
  // 遠くの目印の影（霧の先。遠い物から描く）
  const fe=fogEnd()-25,MF=MARKFOG[1]*(1-0.9*wk),L=[];
  if(!far3d)for(const o of marksAll()){const dx=o.x-wx,dz=o.z-wz,d=Math.hypot(dx,dz);if(d<800||d>MF)continue;const lz=dx*fx+dz*fz;if(lz<40)continue;L.push([d,o]);}
  L.sort((a,b)=>b[0]-a[0]);
  wxStorm(c,1,WXO); // 中心の嵐の幕と雷
  if(far3d){const h=WXO.hy,b=focal*0.11,g=c.createLinearGradient(0,h-b,0,h),q=HAZE.map(v=>Math.round(v)).join();g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(0.55,`rgba(${q},0.45)`);g.addColorStop(1,`rgba(${q},1)`);c.fillStyle=g;c.fillRect(0,h-b,CW,b+1);} // 嵐の下は、地平線の近くで霞になじませる
  for(const [d,o] of L)markSky(c,o,d,wx,wz,fx,fz,rx,rz,yAt,lt,wk);}
function markSky(c,o,d,wx,wz,fx,fz,rx,rz,yAt,lt,wk){const MF=MARKFOG[1]*(1-0.9*wk);const t=Math.min(0.88,clamp((d-150+wk*1400)/(MF*1.35),0,1)*0.88);const [c0,c1]=markCol(o);const base=lerp3(c0,c1,o.s).map(v=>v*Math.max(0.3,lt)*0.72);c.fillStyle=rgb(lerp3(base,HAZE,t));
    const bc=rgb(lerp3(base,HAZE,t));for(const poly of markPolys(o,rx,rz)){c.fillStyle=poly.k?rgb(lerp3(lerp3(base,poly.k>0?[255,236,210]:[0,0,0],Math.abs(poly.k)),HAZE,t)):bc;c.beginPath();let ok=true;poly.forEach((q,i)=>{const ddx=q[0]-wx,ddz=q[1]-wz,qz=Math.max(20,ddx*fx+ddz*fz),qx=ddx*rx+ddz*rz;const X=CW/2+focal*qx/qz,Y=yAt(o.gy+q[2],qz);if(!isFinite(X)||!isFinite(Y))ok=false;i?c.lineTo(X,Y):c.moveTo(X,Y);});if(ok){c.closePath();c.fill();penEdge(c,(1-t)*(poly.k?.5:1));}}}
function hshSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(HSH.c){const hc=HSH.c,dd=Math.hypot(hc.x-wx,hc.z-wz);if(dd>hc.r+(hc.far||1500)-30&&dd<30000){ // 本物の形を描く所では影を描かない
    const pr=(p)=>{const ddx=p[0]-wx,ddz=p[2]-wz,qz=ddx*fx+ddz*fz;if(qz<20)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(p[1],qz)];};
    const m=clamp(0.12+(dd-500)/12000+wk*0.6,0,0.9),L=Math.max(0.25,lt),col=k=>rgb(lerp3([140,180,214].map(v=>v*L*k),HAZE,m)),RR=HSH.R,N=32;
    const quad=(A,B,C,D,cc)=>{const q=[pr(A),pr(B),pr(C),pr(D)];if(q.some(v=>!v))return;c.fillStyle=cc;c.beginPath();q.forEach((v,j)=>j?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill();};
    for(let i=0;i<N;i++){const s0=i/N*HSH.L,s1=(i+1)/N*HSH.L,r0=hshRad(s0),r1=Math.max(4,hshRad(s1)),cc=col(i%3===0?0.8:1);
      quad(hshW(s0,r0,0),hshW(s1,r1,0),hshW(s1,-r1,0),hshW(s0,-r0,0),cc);quad(hshW(s0,0,r0),hshW(s1,0,r1),hshW(s1,0,-r1),hshW(s0,0,-r0),cc);
      quad(hshW(s0,r0*0.7,r0*0.7),hshW(s1,r1*0.7,r1*0.7),hshW(s1,-r1*0.7,-r1*0.7),hshW(s0,-r0*0.7,-r0*0.7),cc);quad(hshW(s0,r0*0.7,-r0*0.7),hshW(s1,r1*0.7,-r1*0.7),hshW(s1,-r1*0.7,r1*0.7),hshW(s0,-r0*0.7,r0*0.7),cc);}
    const top=[pr(hshW(HSH.L*0.05,hshRad(HSH.L*0.05),0)),pr(hshW(HSH.L*0.85,hshRad(HSH.L*0.85),0))];if(top[0]&&top[1]){c.strokeStyle=col(1.25);c.lineWidth=Math.max(1,focal*RR*0.15/dd);c.beginPath();c.moveTo(top[0][0],top[0][1]);c.lineTo(top[1][0],top[1][1]);c.stroke();}}}}
function cityAt(x,z){const h=HSH&&HSH.c;if(typeof DRN!=='undefined'&&DRN.c&&drnIn(x,z,60))return DRN.c;if(h&&HSH.gates&&hshGate(x,z))return h;if(valAtHole(x,z))return VAL.c;if(lumAtGate(x,z))return LUM.c;if(chkAtTun(x,z))return CHL.c;/* 3つの街は、門・穴・地下道の口でだけ入れる（js/city-gates.js。作者の指示 2026-12-23） */return MAP.cities.find(c=>c!==VAL.c&&c!==LUM.c&&c!==CHL.c&&Math.hypot(x-c.x,z-c.z)<c.r+(c.name==='クラーゾ'?65:20))||null;}
// ハルシャの門の前（車両は街の中へ入らない。門の前で止まって「入る」を押すと街の画面になる。作者の指示 2026-12-18）
function hshGate(x,z){const c=HSH.c;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz),a=Math.atan2(dz,dx),re=HSH.rE?HSH.rE(a):c.r;if(d<re+20||d>re+220)return null;for(const g of HSH.gates)if(Math.cos(a-g)>0&&Math.abs(Math.sin(a-g))*d<70)return g;return null;}
// 車両が街の中（壁の内側）にいたら、門の前へ出す（前のセーブ・地図で飛んだとき）
// 山稜の中（無くした谷など）に車両がいたら、ふもとへ出す（前の旅のセーブで閉じこめられないように。2026-12-22）
function ridgeOut(){if(typeof VEH==='undefined')return;const r=crtR(VEH.x,VEH.z),f=ridgeFoot(VEH.x,VEH.z);if(r<f+330||talPass(VEH.x,VEH.z))return;const k=(f-250)/r;VEH.x=CRT.cx+(VEH.x-CRT.cx)*k;VEH.z=CRT.cz+(VEH.z-CRT.cz)*k;VEH.v=0;VEH.tip=null;VEH.stuck=null;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')recenterTerrain();}
function hshOut(){ridgeOut();valOut();garOut();chkOut();klzOut();talOut();drnOut();lumOut();kelOut();skpOut();arcOut();trsOut();rkOut();const c=HSH&&HSH.c;if(!c||!HSH.gates||!HSH.gates.length||typeof VEH==='undefined')return false;if(!hshIn(VEH.x,VEH.z,-40))return false;
  let g=HSH.gates[0],bd=9;for(const q of HSH.gates){const a=Math.atan2(VEH.z-c.z,VEH.x-c.x),e=Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)));if(e<bd){bd=e;g=q;}}
  VEH.x=c.x+Math.cos(g)*(HSH.rE(g)+95);VEH.z=c.z+Math.sin(g)*(HSH.rE(g)+95);VEH.h=g+Math.PI;VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
afterLoad(()=>{hshOut();setInterval(()=>{try{if(!(typeof TC!=='undefined'&&TC.loc))hshOut();}catch(e){}},1500);});
function nearestPlace(){let best=null,bd=1e9;for(const p of MAP.cities.concat(MAP.ruins.filter(u=>siteSt(u).f))){const d=Math.hypot(p.x-VEH.x,p.z-VEH.z);if(d<bd){bd=d;best=p;}}return[best,bd];}
function hitRock(x,z,h){const c=Math.cos(h),s=Math.sin(h);const [hx_,hz_]=vehHalf();
  if(x<10||z<10||x>MAPS-10||z>MAPS-10)return'マップの端';
  {const cr=crtR(x,z),c0=crtR(VEH.x,VEH.z);if(cr>ridgeFoot(x,z)+260&&cr>c0+0.01&&!talPass(x,z))return'山稜の急な斜面';if(cr<CRT.zone&&cr<c0-0.01&&!zoneOpen())return'不可侵地域の境界（物語を進めると入れます）';}
  if(hshHit(x,z,Math.max(hx_,hz_))&&!hshHit(VEH.x,VEH.z,0))return'宇宙船の残骸';if(hshWall(x,z)&&!hshWall(VEH.x,VEH.z))return hshGate(x,z+0)!==null||hshGateAt(x,z)?'ハルシャの門（止まって「入る」を押すと街に入れます）':'街の壁';
  if(valWallHit(x,z,hz_)&&!valWallHit(VEH.x,VEH.z,hz_))return'ヴァラの城壁や家並み（門から入り、道の先の赤いピラミッドの穴の中で止まると街に入れます）';
  if(garHit(x,z)&&!garHit(VEH.x,VEH.z))return'ガルナの家並み（止まって「入る」を押すと街に入れます）';
  if(klzIn(x,z,-5)&&!klzIn(VEH.x,VEH.z,-5))return'クラーゾの家並み（止まって「入る」を押すと街に入れます）';
  if(lumWallHit(x,z,hz_)&&!lumWallHit(VEH.x,VEH.z,hz_))return'ルーメの壁（街道の門の所で止まって「入る」を押すと街に入れます）';
  if(lumBlkHit(x,z)&&!lumBlkHit(VEH.x,VEH.z))return'ルーメの建物（道を通ってください）';
  if(drnIn(x,z,-3)&&!drnIn(VEH.x,VEH.z,-3))return'ドレンの家並み（環状の道で止まって「入る」を押すと街に入れます）';
  if(drnRampHit(x,z)&&!drnRampHit(VEH.x,VEH.z))return'ドレンの盛り土の斜面（道の所の坂を通ってください）';
  if(TAL.on){const a=talDeck(x,z),b=talDeck(VEH.x,VEH.z);if(b>-1e8&&a<-1e8&&groundH(x,z)<VEH.y-3)return'タリアリの橋の端';if(a>-1e8&&b<-1e8&&VEH.y<a-4)return'タリアリの橋の下（橋脚があって通れません）';if(talHill(x,z)&&!talHill(VEH.x,VEH.z))return'タリアリの家並み（止まって「入る」を押すと街に入れます）';}
  if(chkWater(x,z)&&!chkWater(VEH.x,VEH.z))return'チャルカムの湖（水の中へは入れません）';
  if(kelWater(x,z)&&!kelWater(VEH.x,VEH.z))return kelL(x,z)[0]>4300?'塩湖（水の中へは入れません。セレスへは、向こう岸から白いくいの並ぶ浅瀬を渡れます）':'塩湖（水の中へは入れません）';
  if(kelHit(x,z)&&!kelHit(VEH.x,VEH.z))return'ケルの家並み（道を通ってください）';
  if(cerHit(x,z)&&!cerHit(VEH.x,VEH.z))return'セレスの廃墟（がれきで通れません）';
  {const s=skpHit(x,z);if(s&&!skpHit(VEH.x,VEH.z))return s===2?'昔の防壁（道の所の大門を通ってください）':'検問所の家並み（道を通ってください）';}
  if(chkTunHit(x,z,hz_)>0&&!(chkTunHit(VEH.x,VEH.z,hz_)>0))return'地下道の壁（口の中で止まって「入る」を押すと街に入れます）';
  if(chkHit(x,z)&&!chkHit(VEH.x,VEH.z))return'チャルカムの家並み（道を通ってください）';
  if(valSlumHit(x,z)&&!valSlumHit(VEH.x,VEH.z))return'ヴァラのスラム（家が建てこんでいて通れません。道を通ってください）';
  if(signHit(x,z,hx_,hz_,h)&&!signHit(VEH.x,VEH.z,hx_,hz_,VEH.h))return'標識';
  for(const o of rocksNear(x,z,hx_+hz_+60)){const dx=o.x-x,dz=o.z-z;if(Math.abs(dx)>o.r+hx_+hz_||Math.abs(dz)>o.r+hx_+hz_)continue;
    const lx=c*dx+s*dz,lz=-s*dx+c*dz;const qx=clamp(lx,-hx_,hx_),qz=clamp(lz,-hz_,hz_);if(Math.hypot(lx-qx,lz-qz)<o.r*0.92)return o.m||(o.big?'崖':o.st==='junk'?'残骸':'岩');}
  for(const o of obstNear(x,z,hx_+hz_+10)){const dx=o.x-x,dz=o.z-z;const lx=c*dx+s*dz,lz=-s*dx+c*dz;const qx=clamp(lx,-hx_,hx_),qz=clamp(lz,-hz_,hz_);if(Math.hypot(lx-qx,lz-qz)<o.r)return o.m||(o.big?'岩肌':'残骸や岩');}
  return null;}
function recenterTerrain(){TER.STEP=timeScale>=20?16:timeScale>=10?12:timeScale>=3?8:6;TER.RAD=timeScale>=20?850:timeScale>=10?650:450;TER.cx=Math.round(VEH.x/16)*16;TER.cz=Math.round(VEH.z/16)*16;TER.dirty=true;}
// 小さい地図の町の名前：右・左・上・下のうち、枠からはみ出さず、ほかの名前や印に重ならない所へ書く。
// 小さく出ているとき（スマホ）は字を読める大きさにして、置き場所のない名前は省く（車両に近い町から順に置く）
function miniNames(g,S,k,w){const f=S/w,sm=w<150,h=(sm?11:10.5)*f,D=p=>Math.hypot(p.x-VEH.x,p.z-VEH.z),L=[...MAP.cities].sort((a,b)=>D(a)-D(b)),B=[...MAP.cities.map(p=>[p.x*k-4,p.z*k-4,p.x*k+4,p.z*k+4]),[VEH.x*k-7,VEH.z*k-7,VEH.x*k+7,VEH.z*k+7]];g.font=`600 ${h}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.lineJoin='round';
  for(const p of L){const x=p.x*k,y=p.z*k,t=g.measureText(p.name).width,cx=clamp(x-t/2,3,S-3-t);let b=null;
    for(const[X,Y]of[[x+6,y-h/2],[x-6-t,y-h/2],[cx,y-5-h],[cx,y+5],[x+5,y-h-1],[x+5,y+2],[x-5-t,y-h-1],[x-5-t,y+2]]){const r=[X,Y,X+t,Y+h];let o=(Math.max(0,3-r[0])+Math.max(0,r[2]-S+3)+Math.max(0,3-r[1])+Math.max(0,r[3]-S+3))*h*4;for(const q of B)o+=Math.max(0,Math.min(r[2],q[2])-Math.max(r[0],q[0]))*Math.max(0,Math.min(r[3],q[3])-Math.max(r[1],q[1]));if(!b||o<b.o-.5)b={o,r};}
    if(sm&&b.o>6)continue;B.push(b.r);g.lineWidth=2.4*f;g.strokeStyle='rgba(30,22,16,.85)';g.strokeText(p.name,b.r[0],b.r[1]+h*.86);g.fillStyle='#f1e6d4';g.fillText(p.name,b.r[0],b.r[1]+h*.86);}}
function drawMinimap(){const c=document.getElementById('minimap');if(!c)return;const w=c.offsetWidth||180,S=180,k=S/MAPS,R0=Math.round(w*Math.min(3,window.devicePixelRatio||1)),g=c.getContext('2d');if(c.width!==R0)c.width=c.height=R0;g.setTransform(R0/S,0,0,R0/S,0,0);g.clearRect(0,0,S,S);g.fillStyle='rgba(30,24,20,0.85)';g.fillRect(0,0,S,S);
  g.fillStyle='rgba(74,58,44,0.95)';g.beginPath();g.arc(CRT.cx*k,CRT.cz*k,CRT.rim*k,0,7);g.fill();g.fillStyle='rgba(60,46,34,0.95)';g.beginPath();for(let q=0;q<=180;q++){const a=q/180*Math.PI*2,x=CRT.cx+Math.cos(a)*CRT.foot,z=CRT.cz+Math.sin(a)*CRT.foot,f=ridgeFoot(x,z);const px=(CRT.cx+Math.cos(a)*f)*k,pz=(CRT.cz+Math.sin(a)*f)*k;if(!q)g.moveTo(px,pz);else g.lineTo(px,pz);}g.fill();
  g.fillStyle=zoneOpen()?'rgba(110,80,140,0.6)':'rgba(70,40,90,0.85)';g.beginPath();g.arc(CRT.cx*k,CRT.cz*k,CRT.zone*k,0,7);g.fill();g.strokeStyle='rgba(200,150,255,0.7)';g.setLineDash([3,3]);g.lineWidth=1;g.stroke();g.setLineDash([]);
  g.strokeStyle='rgba(230,200,150,0.55)';g.lineWidth=1.5;for(const road of MAP.roads){g.beginPath();road.forEach((s,i)=>{if(!i)g.moveTo(s[0]*k,s[1]*k);g.lineTo(s[2]*k,s[3]*k);});g.stroke();}
  for(const s of MAP.sites){const st=SITEST[s.id];if(!st||!st.f)continue;if(s.kind==='ruin'){g.fillStyle='#c8c0b0';g.fillRect(s.x*k-4,s.z*k-4,8,8);g.fillStyle='#3a342c';g.fillRect(s.x*k-2,s.z*k-2,4,4);}
    else{const c=s.kind==='wreck'?'#9aa0a8':RES[s.res].col;g.fillStyle=c;g.beginPath();g.arc(s.x*k,s.z*k,s.kind==='crater'?3:2.2,0,7);g.fill();if(st.rem<1){g.strokeStyle='#000';g.lineWidth=1;g.stroke();}}}
  for(const p of MAP.cities){g.fillStyle='#f0a24a';g.fillRect(p.x*k-4,p.z*k-4,8,8);}miniNames(g,S,k,w);
  g.setLineDash([3,3]);g.strokeStyle='rgba(255,230,140,.8)';g.lineWidth=1;for(const s of MAP.sites){const st=SITEST[s.id];if(st&&st.rum&&!st.f){const R=rng(s.id+3);g.beginPath();g.arc((s.x+(R()-0.5)*600)*k,(s.z+(R()-0.5)*600)*k,5,0,7);g.stroke();}}g.setLineDash([]);
  for(const j of JOBST.active){if(j.to){const c=cityByName(j.to);g.strokeStyle='#7aff8a';g.lineWidth=1.5;g.beginPath();g.arc(c.x*k,c.z*k,7,0,7);g.stroke();}if(j.type==='survey'&&!j.done){const s=MAP.sites[j.site];g.strokeStyle='#ffe08a';g.lineWidth=1.5;g.beginPath();g.arc(s.x*k,s.z*k,5,0,7);g.stroke();g.beginPath();g.moveTo(s.x*k-3,s.z*k);g.lineTo(s.x*k+3,s.z*k);g.moveTo(s.x*k,s.z*k-3);g.lineTo(s.x*k,s.z*k+3);g.stroke();}}
  const [fx,fz]=fwdW();const x=VEH.x*k,z=VEH.z*k;g.fillStyle='#7aff8a';g.beginPath();g.moveTo(x+fx*8,z+fz*8);g.lineTo(x-fx*5-fz*4,z-fz*5+fx*4);g.lineTo(x-fx*5+fz*4,z-fz*5-fx*4);g.fill();}
function radarRange(){let r=0;for(const o of items){if(o.t==='radar')r=Math.max(r,900);else if(o.t==='mast'||o.t==='shipmast'||o.t==='bridgetower')r=Math.max(r,500);}return r;}
function siteTick(hours,dt){jobTick();RADAR.t-=dt;if(RADAR.t<=0){RADAR.t=1;RADAR.r=radarRange();const se=jobE('scout');RADAR.r=RADAR.r?RADAR.r*(1+0.35*se):250*se;}
  let cur=null,cd=1e9;
  for(const s of sitesNear(VEH.x,VEH.z,1600)){const d=Math.hypot(s.x-VEH.x,s.z-VEH.z);const see=(s.kind==='ruin'?s.r+1500:s.kind==='wreck'?300:s.r+420)*(1+0.3*jobE('look'));
    if(d<see||d<s.r+RADAR.r){const st=siteSt(s);if(!st.f){st.f=1;toast(`見つけました：${s.name}`);}if(RADAR.r&&d<s.r+RADAR.r)st.k=1;}
    const inR=s.kind==='wreck'?s.r+12:s.r;if(d<inR&&d<cd){cur=s;cd=d;}}
  SITE.cur=cur;SITE.msg='';SITE.rate=0;
  if(cur){const st=siteSt(cur);const dep=cur.kind!=='ruin'&&cur.kind!=='wreck';const S=STATS.cargo;
    const drillOn=S.drills&&DEP.g.drill.v>0.99,armOn=S.arms&&DEP.arms;
    if((dep&&!S.drills&&!S.arms)||(!dep&&!S.drills&&!S.cranes&&!S.arms))SITE.msg=dep?'掘るには掘削ドリル塔か建設機械の腕が要ります':'発掘するにはクレーン・ドリル・建設機械の腕のどれかが要ります';
    else if(dep&&!drillOn&&!armOn)SITE.msg=DEP.g.drill.on?'ドリルを展開中…':S.drills?'「⚙ 機能」でドリルか腕を動かすと掘れます':'「⚙ 機能」で腕を動かすと掘れます';
    else if(dep&&!drillOn&&RES[cur.res].liquid)SITE.msg=RES[cur.res].name+'は腕では掘れません（掘削ドリル塔が要ります）';
    else if(!dep&&!DEP.dig&&!(S.drills&&DEP.g.drill.v>0.99))SITE.msg='「⚙ 機能」で発掘を始めると掘り出せます';
    else if(st.rem<0.05)SITE.msg='掘り尽くしました（毎日少しずつ戻ります）';
    else{const outF=DEP.g.outrig.v>0.99?Math.min(1,S.outr/(2*Math.max(1,S.drills))):0;const rate=dep?((drillOn?S.drills*6*(0.5+0.5*outF)*(RES[cur.res].liquid?1.5:1):0)+(armOn&&!RES[cur.res].liquid?S.armMine:0))*(1+0.25*jobE('miner')):(S.cranes*1.2+S.drills*0.8+S.armDig)*(1+0.3*jobE('crane'));const ys=dep?{[cur.res]:1}:cur.yields;let got=0,full=false;
      const JU=jobUse();const cap={rad:S.radCap-JU.rad-invSum(r=>r.rad),solid:S.bulk-invSum(r=>!r.liquid&&!r.parts&&!r.rad&&!r.food&&!r.fuelres),parts:S.small*1.5-JU.small-invSum(r=>r.parts),liquid:S.liquid+waterExtra()-JU.liquid-invSum(r=>r.liquid)};
      for(const [k,f] of Object.entries(ys)){const r=RES[k],ty=r.liquid?'liquid':r.parts?'parts':r.rad?'rad':'solid';if(ty==='rad'&&S.radCap<=0){if(!dep)continue;SITE.noRad=1;}let a=Math.min(rate*f*hours,st.rem-got,Math.max(0,cap[ty]));if(a<rate*f*hours*0.999)full=full||cap[ty]<=0.001;
        if(a>0){INV[k]=(INV[k]||0)+a;cap[ty]-=a;got+=a;}}
      st.rem=Math.max(0,st.rem-got);if(!dep&&got>0)storyDig(cur,got);SITE.rate=rate;SITE.msg=got>0?`採掘中：毎時${Math.round(rate*10)/10}${dep?RES[cur.res].unit:'t'}`:(dep&&cur.res==='rad'&&S.radCap<=0)?'放射性物質は遮蔽コンテナが無いと積めません（「積荷」のタブ）':full?'積む場所がいっぱいです（鉱石箱・ホッパー・液体タンク・小口の荷台を増やしましょう）':'';}}
  SITE.saveT+=dt;if(SITE.saveT>4){SITE.saveT=0;saveSites();saveInv();}}
function siteHud(){const s=SITE.cur;if(!s)return'';const st=siteSt(s);const u=RES[s.res]?RES[s.res].unit:'t';const what=s.yields?Object.keys(s.yields).map(k=>RES[k].name).join('・'):RES[s.res].name;
  return`<br><span style="font-size:12px;color:#9fe0c0">${s.name}（${what}・${TIERN[s.tier]}）${st.k?`　残り${Math.round(st.rem)}${u}`:'　量はレーダーで調べられます'}</span><br><span style="font-size:12px;color:var(--dim)">${s.yields?'':'売値の目安 '+PRICE[s.res]+'Cr/'+u}</span>${SITE.msg?`<br><span style="font-size:12px;color:#f0c060">${SITE.msg}</span>`:''}`;}
// 大きな地図（作者の希望 2026-12-18「高度が見えるマップ・通行可能ルート」「マップのオンオフ」「ファストトラベルがオンの時はクリックで飛べる」）
// 小さな地図の上の「🗺 地図」か小さな地図を押すと開く。高さの色・等高線・通れない所・道と自然の坂・見つけた場所を表示／非表示で選べる
const BIGMAP={G:256,H:null,B:null,img:null,busy:false,o:{col:1,cont:1,block:1,road:1,site:1},ft:false,open:false};
try{const s=JSON.parse(localStorage.getItem('crawlerBigMap')||'{}');if(s.o)Object.assign(BIGMAP.o,s.o);BIGMAP.ft=!!s.ft;}catch(e){}
function bmSave(){try{localStorage.setItem('crawlerBigMap',JSON.stringify({o:BIGMAP.o,ft:BIGMAP.ft}));}catch(e){}}
// 通れない所：1＝山稜の急な斜面・2＝崖・3＝不可侵地域（閉じているとき）
function bmBlock(x,z){const r=crtR(x,z);if(r>ridgeFoot(x,z)+260&&!talPass(x,z))return 1;if(bowlCliff(x,z,0))return 2;if(chkWater(x,z)||kelWater(x,z))return 4; // 4＝湖

if(r<CRT.zone&&!zoneOpen())return 3;return 0;}
const BMCOL=[[-450,[70,60,140]],[-200,[90,130,170]],[0,[110,170,120]],[250,[190,200,110]],[550,[225,190,110]],[800,[200,140,80]],[1100,[160,100,70]],[1350,[190,170,160]],[1600,[250,250,250]]];
function bmCol(v){for(let i=1;i<BMCOL.length;i++){const [a,ca]=BMCOL[i-1],[b,cb]=BMCOL[i];if(v<=b){const t=clamp((v-a)/(b-a),0,1);return ca.map((c,k)=>c+(cb[k]-c)*t);}}return BMCOL[BMCOL.length-1][1];}
// 高さを少しずつ調べる（重いので、開いたときに1回だけ。iPadでも止まらないよう小分けにする）
function bmBuild(done){if(BIGMAP.H){done();return;}if(BIGMAP.busy)return;BIGMAP.busy=true;const G=BIGMAP.G,c=MAPS/G,H=new Float32Array(G*G),B=new Uint8Array(G*G);let j=0;
  const step=()=>{const t0=performance.now();while(j<G&&performance.now()-t0<30){for(let i=0;i<G;i++){const x=(i+0.5)*c,z=(j+0.5)*c,r=crtR(x,z);H[j*G+i]=r<25600?rawH(x,z):1600;B[j*G+i]=r<25600?bmBlock(x,z):1;}j++;}
    const p=document.getElementById('bmMsg');if(p)p.textContent=`地図を作っています… ${Math.round(j/G*100)}%`;
    if(j<G)setTimeout(step,0);else{BIGMAP.H=H;BIGMAP.B=B;BIGMAP.busy=false;BIGMAP.img=null;done();}};step();}
// 地面の絵（高さの色と陰・等高線・通れない所）を作っておく
function bmImage(){const o=BIGMAP.o,key=[o.col,o.cont,o.block,zoneOpen()?1:0].join();if(BIGMAP.img&&BIGMAP.img.key===key)return BIGMAP.img;
  const G=BIGMAP.G,S=2,cv=document.createElement('canvas');cv.width=cv.height=G*S;const g=cv.getContext('2d'),im=g.createImageData(G*S,G*S),D=im.data,H=BIGMAP.H,B=BIGMAP.B,c=MAPS/G;
  const h=(i,j)=>H[clamp(j,0,G-1)*G+clamp(i,0,G-1)];
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const v=h(i,j),r=Math.hypot((i+0.5)*c-CRT.cx,(j+0.5)*c-CRT.cz);let col;
    if(r>25600)col=[60,54,50];else{const dx=(h(i+1,j)-h(i-1,j))/(2*c),dz=(h(i,j+1)-h(i,j-1))/(2*c),nx=-dx*2.5,nz=-dz*2.5,l=Math.hypot(nx,1,nz),sh=clamp((nx*-0.6+0.7+nz*-0.4)/l/0.7,0.45,1.2);
      col=(o.col?bmCol(v):[200,186,160]).map(q=>Math.min(255,q*sh));}
    const b=B[j*G+i];
    for(let a=0;a<S;a++)for(let q=0;q<S;q++){const X=i*S+a,Y=j*S+q,p=(Y*G*S+X)*4;let cc=col;
      if(o.block&&r<=25600){if(b===2)cc=((X+Y)%4<2)?[160,30,30]:[95,20,20];else if(b===1)cc=((X-Y)%6===0)?[40,36,34]:col.map(q=>q*0.55+31);else if(b===4)cc=[74,140,160];else if(b===3)cc=((X+Y)%6===0)?[200,150,255]:col;}
      D[p]=cc[0];D[p+1]=cc[1];D[p+2]=cc[2];D[p+3]=255;}}
  g.putImageData(im,0,0);
  if(o.cont){for(let j=0;j<G-1;j++)for(let i=0;i<G-1;i++){const v=h(i,j);if(Math.hypot((i+0.5)*c-CRT.cx,(j+0.5)*c-CRT.cz)>25300)continue;for(const [ni,nj] of[[i+1,j],[i,j+1]]){const w=h(ni,nj),a=Math.min(v,w),b2=Math.max(v,w);
    for(let L=(Math.floor(a/100)+1)*100;L<=b2;L+=100){const big=L%500===0;g.fillStyle=big?'rgba(40,30,24,.9)':'rgba(70,56,46,.55)';const x=i*S+S/2+(ni!==i?S/2:0),y=j*S+S/2+(nj!==j?S/2:0);g.fillRect(x-(big?1:0.5),y-(big?1:0.5),big?2:1,big?2:1);}}}}
  cv.key=key;BIGMAP.img=cv;return cv;}
function bmDraw(){const cv=document.getElementById('bmCanvas');if(!cv||!BIGMAP.H)return;const g=cv.getContext('2d'),S=cv.width,k=S/MAPS,o=BIGMAP.o;g.clearRect(0,0,S,S);
  g.imageSmoothingEnabled=true;g.drawImage(bmImage(),0,0,S,S);
  if(o.road){g.lineCap='round';g.setLineDash([2.5,3.5]);for(const[w,cl]of[[3.4,'rgba(30,24,20,.75)'],[1.5,'#ffe2a0']]){g.strokeStyle=cl;g.lineWidth=w;for(const L of TRL){g.beginPath();L.forEach((s,i)=>{if(!i)g.moveTo(s[0]*k,s[1]*k);g.lineTo(s[2]*k,s[3]*k);});g.stroke();}}g.setLineDash([]);g.lineJoin='round';for(const [w,cl] of[[6,'#1e1814'],[2.6,'#fffae6']]){g.strokeStyle=cl;g.lineWidth=w;for(const road of MAP.roads){g.beginPath();road.forEach((s,i)=>{if(!i)g.moveTo(s[0]*k,s[1]*k);g.lineTo(s[2]*k,s[3]*k);});g.stroke();}}
    for(const s of BOWL.S)for(const p of s.pass){const R=bowlR(s,p),x=(CRT.cx+Math.cos(p)*R)*k,z=(CRT.cz+Math.sin(p)*R)*k,ux=Math.cos(p)*S*0.016,uz=Math.sin(p)*S*0.016;
      for(const [w,cl] of[[6,'#145a1e'],[2.6,'#78f078']]){g.strokeStyle=cl;g.lineWidth=w;g.beginPath();g.moveTo(x-ux,z-uz);g.lineTo(x+ux,z+uz);g.stroke();}}}
  if(o.site){for(const s of MAP.sites){const st=SITEST[s.id];if(!st||!st.f)continue;if(s.kind==='ruin'){g.fillStyle='#96e6dc';g.strokeStyle='#28203a';g.lineWidth=2;g.fillRect(s.x*k-5,s.z*k-5,10,10);g.strokeRect(s.x*k-5,s.z*k-5,10,10);}
    else{g.fillStyle=s.kind==='wreck'?'#9aa0a8':RES[s.res].col;g.beginPath();g.arc(s.x*k,s.z*k,3,0,7);g.fill();}}
    for(const j of JOBST.active){if(j.to){const c=cityByName(j.to);g.strokeStyle='#7aff8a';g.lineWidth=2.5;g.beginPath();g.arc(c.x*k,c.z*k,12,0,7);g.stroke();}}}
  const fs=Math.max(11,Math.round(S/62));g.font=`bold ${fs}px sans-serif`;g.lineJoin='round';
  for(const p of MAP.cities){const x=p.x*k,z=p.z*k;g.fillStyle='#f07828';g.strokeStyle='#1e140a';g.lineWidth=2;g.beginPath();g.arc(x,z,fs*0.45,0,7);g.fill();g.stroke();
    const t=`${p.name} ${Math.round(p.h)}m`;g.lineWidth=4;g.strokeStyle='rgba(250,245,235,.95)';g.strokeText(t,x+fs*0.7,z+fs*0.35);g.fillStyle='#1e140c';g.fillText(t,x+fs*0.7,z+fs*0.35);}
  for(const p of HAM.L){const x=p.x*k,z=p.z*k;g.fillStyle='#e0c088';g.strokeStyle='#1e140a';g.lineWidth=2;g.beginPath();g.arc(x,z,fs*0.3,0,7);g.fill();g.stroke();g.lineWidth=3;g.strokeStyle='rgba(250,245,235,.9)';g.font=`bold ${Math.max(12,Math.round(fs*0.8))}px sans-serif`;g.strokeText('集落',x+fs*0.5,z+fs*0.3);g.fillStyle='#3a2a1a';g.fillText('集落',x+fs*0.5,z+fs*0.3);}g.font=`bold ${fs}px sans-serif`;
  const [fx,fz]=fwdW(),x=VEH.x*k,z=VEH.z*k,a=fs*0.9;g.fillStyle='#7aff8a';g.strokeStyle='#0a280e';g.lineWidth=2;g.beginPath();g.moveTo(x+fx*a,z+fz*a);g.lineTo(x-fx*a*0.6-fz*a*0.5,z-fz*a*0.6+fx*a*0.5);g.lineTo(x-fx*a*0.6+fz*a*0.5,z-fz*a*0.6-fx*a*0.5);g.closePath();g.fill();g.stroke();
  if(BIGMAP.pick){const [px,pz]=BIGMAP.pick;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(px*k,pz*k,8,0,7);g.stroke();}}
function bmUi(){const ft=BIGMAP.ft,o=BIGMAP.o,b=(k,n)=>`<button data-o="${k}" class="${o[k]?'on':''}">${o[k]?'☑':'☐'} ${n}</button>`;
  document.getElementById('bmBar').innerHTML=`<b>🗺 地図</b>${b('col','高さの色')}${b('cont','等高線')}${b('block','通れない所')}${b('road','道と坂')}${b('site','見つけた場所')}
    <button id="bmFt" class="${ft?'on':''}">✈ ファストトラベル：${ft?'オン':'オフ'}</button><button id="bmClose">✕ 閉じる</button>`;}
function bmInfo(x,z){const b=bmBlock(x,z),h=Math.round(rawH(x,z)),c=cityAt(x,z);return `${c?c.name+'　':''}高さ ${h}m　${['通れる','山稜の急な斜面（通れない）','崖（通れない）','不可侵地域（物語を進めると入れる）','湖（通れない）'][b]}`;}
function bmOpen(){let w=document.getElementById('bigMap');
  if(!w){w=document.createElement('div');w.id='bigMap';w.innerHTML=`<div id="bmBar"></div><div id="bmWrap"><canvas id="bmCanvas"></canvas><div id="bmMsg"></div></div>
      <div id="bmLeg"><span><i style="background:linear-gradient(90deg,${BMCOL.map(q=>`rgb(${q[1].join()})`).join()})"></i>−400m〜1500m</span><span><i class="rd"></i>道（崖を横切る所はゆるい坂）</span><span><i class="ps"></i>自然の坂</span><span><i class="cl"></i>崖（通れない）</span><span><i class="rg"></i>山稜の急な斜面（通れない）</span></div><div id="bmInfo"></div>`;
    document.body.appendChild(w);const st=document.createElement('style');st.textContent=`#bigMap{position:fixed;inset:0;z-index:60;background:rgba(20,16,12,.88);display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px;box-sizing:border-box;color:#f1e6d4;font-size:14px}
#bmBar{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center}#bmBar b{margin-right:6px}#bmBar button{background:#3a2e24;color:#f1e6d4;border:1px solid #6a5440;border-radius:7px;padding:6px 9px;font-size:14px}#bmBar button.on{background:#f0a24a;color:#201810;border-color:#f0a24a}
#bmWrap{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}#bmCanvas{touch-action:none;border-radius:8px;max-width:100%;max-height:100%}#bmMsg{position:absolute;font-size:16px}
#bmLeg{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:13px}#bmLeg i{display:inline-block;width:34px;height:10px;margin-right:5px;vertical-align:middle;border-radius:2px}#bmLeg i.rd{background:#fffae6;outline:2px solid #1e1814}#bmLeg i.ps{background:#78f078;outline:2px solid #145a1e}#bmLeg i.cl{background:repeating-linear-gradient(45deg,#a01e1e 0 3px,#5f1414 3px 6px)}#bmLeg i.rg{background:repeating-linear-gradient(-45deg,#28241f 0 1px,#6e665e 1px 6px)}
#bmInfo{min-height:18px;font-size:14px;color:#ffe0a0}#bmMapBtn{position:fixed;right:10px;bottom:196px;z-index:5;background:#3a2e24;color:#f1e6d4;border:1px solid #6a5440;border-radius:7px;padding:5px 10px;font-size:14px}`;document.head.appendChild(st);
    w.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='bmClose'){bmClose();return;}
      if(t.id==='bmFt'){BIGMAP.ft=!BIGMAP.ft;bmSave();bmUi();toast(BIGMAP.ft?'ファストトラベル：オン（地図を押すと、そこへ飛びます）':'ファストトラベル：オフ');return;}
      if(t.dataset.o){BIGMAP.o[t.dataset.o]^=1;bmSave();bmUi();bmDraw();}});
    const cv=w.querySelector('#bmCanvas');cv.addEventListener('pointerdown',e=>{if(!BIGMAP.H)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*MAPS,z=(e.clientY-r.top)/r.height*MAPS;BIGMAP.pick=[x,z];
      const inf=document.getElementById('bmInfo');if(BIGMAP.ft)bmTravel(x,z,inf);else{inf.textContent=bmInfo(x,z);bmDraw();}});}
  w.style.display='flex';BIGMAP.open=true;BIGMAP.pick=null;bmUi();document.getElementById('bmInfo').textContent=BIGMAP.ft?'地図を押すと、そこへ飛びます':'地図を押すと、その場所の高さと通れるかが出ます';
  const cv=document.getElementById('bmCanvas'),wr=document.getElementById('bmWrap').getBoundingClientRect(),S=Math.max(240,Math.floor(Math.min(wr.width,wr.height)));const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=cv.height=Math.round(S*dpr);cv.style.width=cv.style.height=S+'px';
  bmBuild(()=>{const m=document.getElementById('bmMsg');if(m)m.textContent='';bmDraw();});}
function bmClose(){const w=document.getElementById('bigMap');if(w)w.style.display='none';BIGMAP.open=false;}
// 押した所へ飛ぶ（通れない所には飛ばない）。お金・燃料・時間は使わない
function bmTravel(x,z,inf){const b=bmBlock(x,z);if(b||x<20||z<20||x>MAPS-20||z>MAPS-20){inf.textContent='そこへは飛べません：'+bmInfo(x,z);BIGMAP.pick=[x,z];bmDraw();return;}
  VEH.x=x;VEH.z=z;VEH.v=0;VEH.y=groundH(x,z);hshOut();recenterTerrain();const c=cityAt(VEH.x,VEH.z);toast(`${c?c.name:'高さ '+Math.round(VEH.y)+'m の所'}へ飛びました`);bmClose();}
afterLoad(()=>{const mm=document.getElementById('minimap');if(!mm)return;const b=document.createElement('button');b.id='bmMapBtn';b.textContent='🗺 地図';b.style.cssText='position:fixed;right:10px;bottom:196px;z-index:5;background:#3a2e24;color:#f1e6d4;border:1px solid #6a5440;border-radius:7px;padding:5px 10px;font-size:14px';b.onclick=bmOpen;mm.parentNode.appendChild(b);
  mm.style.cursor='pointer';mm.addEventListener('click',bmOpen);
  setInterval(()=>{const mr=mm.getBoundingClientRect();b.style.display=getComputedStyle(mm).display==='none'||mr.width<10?'none':'';if(mr.width>=10){b.style.right=(innerWidth-mr.left+6)+'px';b.style.bottom=(innerHeight-mr.top-32)+'px';}if(BIGMAP.open&&BIGMAP.H)bmDraw();},500);});
// ===== ハルシャ（作者の絵 2026-12-18「平地にある大地を壁で覆って、内部に密な街。巨大な宇宙船の残骸が街に残され、それを囲む。高い建物は少ないが、見晴らしの塔や宇宙船の残骸に造られた足場が周囲を警戒する」）
// 街は壁で囲んだ一段高い大地の上（まわりの砂は壁のすそで約16m低い。門は坂で上る）。斜めに横たわる赤さびの宇宙船は、低い端が壁の外の砂に埋まり、壁を押しつぶして街の上へ伸びる
var HSH=HSH||{L:1150,R:125,T:31*Math.PI/180,PL:96,c:null}; // buildMap が先に作る（hshInit）
function hshInit(){if(!HSH)HSH={L:1150,R:125,T:31*Math.PI/180,PL:96,c:null};HSH.PL=96;HSH.K=1.5;HSH.R=125*HSH.K;HSH.T=16*Math.PI/180;HSH.L=1000*HSH.K;/* 作者の指示：上の膨らみの長さを半分に */HSH.D0=600;/* 作者の指示：船を1.5倍にして少し寝かせ、街に食い込ませる *//* 街の土台は外の砂より約96m高い（作者の指示：壁を2倍、土台もその分高く） */const c=MAP.cities.find(q=>q.name==='ハルシャ');if(!c)return;c.far=2300;
  // 道が街を出る向き（門と、船を置かない向き）
  const ga=[];for(const road of MAP.roads)for(const s of road){const d0=Math.hypot(s[0]-c.x,s[1]-c.z),d1=Math.hypot(s[2]-c.x,s[3]-c.z);if((d0-c.r)*(d1-c.r)<=0){ga.push(Math.atan2((s[1]+s[3])/2-c.z,(s[0]+s[2])/2-c.x));}}
  {const m=[];for(const g of ga){const k=m.find(q=>Math.abs(Math.atan2(Math.sin(q.a-g),Math.cos(q.a-g)))<0.25);if(k){k.s+=g-k.a>Math.PI?g-2*Math.PI:g-k.a<-Math.PI?g+2*Math.PI:g;k.n++;k.a=k.s/k.n;}else m.push({a:g,s:g,n:1});}ga.length=0;for(const q of m)ga.push(q.a);} // 近い門は1つにまとめる
  HSH.gates=ga;const ad=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));let best=0,bv=-1;for(let k=0;k<72;k++){const a=k/72*Math.PI*2;const v=Math.min(...ga.map(g=>ad(a,g)),9);if(v>bv){bv=v;best=a;}}
  HSH.c=c;HSH.th=best;hshEll(c,best);const ux=-Math.cos(best),uz=-Math.sin(best),ct=Math.cos(HSH.T),st=Math.sin(HSH.T);HSH.u=[ux,uz];
  hshProf();const D0=HSH.D0,ox=c.x+Math.cos(best)*(c.r+D0),oz=c.z+Math.sin(best)*(c.r+D0);let gh=rawH(ox,oz);gh+=(c.h-gh)*smooth01(1-D0/200);HSH.O=[ox,gh-hshDrop(ox,oz)-HSH.R*HSH.K0*0.25,oz]; // 地点の表はまだ無いので groundH は使えない
  HSH.e1=[ct*ux,st,ct*uz];HSH.e2=[-st*ux,ct,-st*uz];HSH.e3=[-uz,0,ux];
  // 船が壁を押しつぶしている所（壁を描かない向き）
  const gap=[];for(let k=0;k<1440;k++){const a=k/1440*Math.PI*2,re=HSH.rE(a),x=c.x+Math.cos(a)*re,z=c.z+Math.sin(a)*re;if(hshOver(x,z,14,c.h+33))gap.push(a);}HSH.gap=gap;}
// 楕円の街（作者の指示 2026-12-18「街と城壁を宇宙船まで伸ばす。楕円形の街にする」）：船の向きへ長い楕円。反対側と横は今までの広さ（c.r）のまま、船の側は c.r+420m まで伸びる。HSH.rE(a)＝街の中心から角度 a の向きの壁までの距離
function hshEll(c,best){const near=c.r,far=c.r+420,A=(near+far)/2,off=(far-near)/2,Bm=c.r*1.035,vx=Math.cos(best),vz=Math.sin(best),N=1440,T=new Float32Array(N+1);
  for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a),dv=dx*vx+dz*vz,dw=-dx*vz+dz*vx;const qa=dv*dv/(A*A)+dw*dw/(Bm*Bm),qb=-2*off*dv/(A*A),qc=off*off/(A*A)-1;T[k]=(-qb+Math.sqrt(qb*qb-4*qa*qc))/(2*qa);}
  let mx=0,per=0;for(let k=0;k<N;k++){mx=Math.max(mx,T[k]);per+=T[k]*Math.PI*2/N;}HSH.RM=mx;HSH.PER=per;HSH.ET=T;
  HSH.rE=a=>{let f=(a/(Math.PI*2))%1;if(f<0)f+=1;const x=f*N,i=Math.floor(x),t=x-i;return T[i]+(T[Math.min(N,i+1)]-T[i])*t;};}
function hshIn(x,z,m){const c=HSH.c;const d=Math.hypot(x-c.x,z-c.z);return d<HSH.rE(Math.atan2(z-c.z,x-c.x))-(m||0);} // 壁の内側か（m＝壁から内へのゆとり）
// 船の形（作者の絵に合わせる 2026-12-18「くびれや傾きをイラスト通りに」）：低い側は細い筒（太さ0.62）、真ん中にくびれ、上はふくらんだ太い胴、肩の輪、丸い先。くびれから上は約15°起き上がる
function hshProf(){const K=HSH.K||1,L=HSH.L/K;HSH.K0=0.62;
  HSH.PROF=[[-240,0.62],[118,0.62],[124,0.665],[146,0.665],[152,0.62],[328,0.62],[334,0.665],[356,0.665],[362,0.62],[492,0.62],[516,0.565],[600,0.545],[607,0.6],[622,0.72],[641,0.83],[665,0.9],[695,0.94],[L-300,0.96],[L-294,1.01],[L-268,1.01],[L-262,0.95],[L-200,0.93],[L-192,0.89],[L-150,0.84],[L-110,0.7],[L-72,0.5],[L-40,0.3],[L-16,0.13],[L,0.01]].map(p=>[p[0]*K,p[0]>L-150?(0.545+0.295*0.45)*p[1]/0.84:p[0]>=600?0.545+(p[1]-0.545)*0.45:p[1]]); /* 先の150mは先端で閉じる（前は太さ約110mの口が開いたままで、先のアンテナが宙に浮いていた） */ /* 作者の指示：膨らみを減らし、先端を尖らせる */
  HSH.B={x0:540*K,x1:720*K,dT:9*Math.PI/180};const B=HSH.B,tb=[];let cx=B.x0,cy=0;for(let x=B.x0;x<=L+120;x+=2){tb.push([cx,cy]);const th=hshBendA(x+1);cx+=2*Math.cos(th);cy+=2*Math.sin(th);}B.tb=tb;}
function hshBendA(x){const B=HSH.B;return B?B.dT*smooth01((x-B.x0)/(B.x1-B.x0)):0;}
function hshRad(x){const P=HSH.PROF;if(!P)return HSH.R;for(let i=0;i+1<P.length;i++)if(x<=P[i+1][0]){const t=(x-P[i][0])/(P[i+1][0]-P[i][0]);return HSH.R*(P[i][1]+(P[i+1][1]-P[i][1])*Math.max(0,t));}return 0;}
function hshW(x,y,z){const O=HSH.O,a=HSH.e1,b=HSH.e2,d=HSH.e3,B=HSH.B;let X=x,Y=y;
  if(B&&B.tb&&x>B.x0){const f=(x-B.x0)/2,i=Math.min(B.tb.length-2,Math.floor(f)),t=f-i,p=B.tb[i],q=B.tb[i+1],th=hshBendA(x),cx=p[0]+(q[0]-p[0])*t,cy=p[1]+(q[1]-p[1])*t;X=cx-Math.sin(th)*y;Y=cy+Math.cos(th)*y;}
  return[O[0]+a[0]*X+b[0]*Y+d[0]*z,O[1]+a[1]*X+b[1]*Y+d[1]*z,O[2]+a[2]*X+b[2]*Y+d[2]*z];}
// 船の下の面の高さ（水平に s m 進んだ所）
function hshBottom(s){return HSH.O[1]+s*Math.tan(HSH.T)-HSH.R*(HSH.K0||1)/Math.cos(HSH.T);}
// 船の真下で、下の面が高さ yy より低いか（m＝横の余裕）
function hshOver(x,z,m,yy){const dx=x-HSH.O[0],dz=z-HSH.O[2],s=dx*HSH.u[0]+dz*HSH.u[1],lat=Math.abs(-dx*HSH.u[1]+dz*HSH.u[0]);
  const r0=HSH.R*(HSH.K0||1);if(s<-r0-m||s>HSH.B.x0*Math.cos(HSH.T))return false;const half=s<0?Math.sqrt(Math.max(0,r0*r0-s*s)):r0;if(lat>half+m)return false;return hshBottom(Math.max(0,s))<yy;}
// 船に当たるか（下の面が地面から6m以内の所）
function hshHit(x,z,m){if(!HSH.c)return false;return hshOver(x,z,m,groundH(x,z)+6);}
// 壁のまわりの砂を下げる（街は一段高い大地の上。門の前は坂）
function hshDrop(x,z){const c=HSH.c;if(!c||!HSH.gates)return 0;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz),re=HSH.rE?HSH.rE(Math.atan2(dz,dx)):c.r;if(d<re||d>re+940)return 0;const t=d-re,fade=1-smooth01((t-50)/880);let D=HSH.PL*smooth01(t/8)*fade;
  const a=Math.atan2(dz,dx);
  {let dr=0.5+0.5*Math.sin(a*37+Math.sin(a*11)*2.2);const D0=D;for(const g of HSH.gates)dr*=smooth01((Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))*d-64)/80);/* 門の前には砂を積もらせない */D-=HSH.PL*0.22*dr*(1-smooth01(t/60))*smooth01(t/10);D=Math.max(D,Math.min(D0,3));} // 壁のすその吹きだまり
  if(HSH.O){const ox=x-HSH.O[0],oz=z-HSH.O[2],sx=ox*HSH.u[0]+oz*HSH.u[1],lat=Math.abs(-ox*HSH.u[1]+oz*HSH.u[0]),Rr=HSH.R*(HSH.K0||1);
    if(sx>-Rr*2.2&&sx<380){const k=smooth01(1-Math.abs(lat-Rr*0.9)/85)*smooth01((380-sx)/200)*smooth01((sx+Rr*2.2)/70);const n=smooth01(1-lat/(Rr*1.3))*smooth01((sx+Rr*2.2)/90)*smooth01(-sx/30+1);D-=Math.max(38*k,30*n);}} // 地面は霧の手前までしか描かないので、高くしすぎない // 船の脇に積もった砂
  return D;}
// 壁に当たるか（門と、船が壁を押しつぶした所は通れる）
function hshWall(x,z){const c=HSH.c;if(!c)return false;return hshIn(x,z,-40);} // 壁の内側へは入れない（門は閉じている）
function hshGateAt(x,z){const c=HSH.c;if(!c||!HSH.gates)return false;const a=Math.atan2(z-c.z,x-c.x);return HSH.gates.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))*HSH.rE(g)<72);}
function harshaParts(c){const P=[],R=rng(7711),y=c.h,PL=HSH.PL,RE=a=>HSH.rE(a),RM=HSH.RM;
  const F=(v,col,ref,o)=>{P.push(partOf([polyFace(v,col,ref)],o));};
  const B=(x0,y0,z0,x1,y1,z1,col,o)=>{const p=boxPart(x0,y0,z0,x1,y1,z1,col,o);P.push(p);return p;};
  const BM=(a,b,w,col)=>{P.push(beamPart(a,b,w,col));};
  const mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1)),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const ad=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  // ================= 遠くの地面（地面は車両の近くしか描かないので、街のまわりの砂と街の床を街の形として描く。本物の地面より少し下） =================
  {const f=[],CS=25,R1=RM+960,GC=new Map(),gh=(a,b)=>{const k=a*100003+b;let v=GC.get(k);if(v===undefined){v=groundH(c.x+a,c.z+b)-3.5;GC.set(k,v);}return v;};
    const nearShip=(a,b)=>{if(!HSH.O)return false;const ox=c.x+a-HSH.O[0],oz=c.z+b-HSH.O[2],sx=ox*HSH.u[0]+oz*HSH.u[1],lat=Math.abs(-ox*HSH.u[1]+oz*HSH.u[0]);return sx>-260*(HSH.K||1)&&sx<480*(HSH.K||1)&&lat<HSH.R+170;};
    const cells=[];for(let gx=-R1;gx<R1;gx+=CS)for(let gz=-R1;gz<R1;gz+=CS){const dm=Math.hypot(gx+CS/2,gz+CS/2),rq=RE(Math.atan2(gz+CS/2,gx+CS/2));if(dm<rq+10||dm>rq+960)continue;
      if(nearShip(gx+CS/2,gz+CS/2)){const h=CS/3;for(let a2=0;a2<3;a2++)for(let b2=0;b2<3;b2++)cells.push([gx+a2*h,gz+b2*h,h]);}else cells.push([gx,gz,CS]);} // 船のそばは細かく（砂に埋まった所をなめらかに）
    for(const[gx,gz,CS]of cells){
      const P4=[[gx,gz],[gx+CS,gz],[gx+CS,gz+CS],[gx,gz+CS]].map(([a,b])=>[c.x+a,gh(a,b),c.z+b]);const sl=Math.abs(P4[0][1]-P4[2][1])+Math.abs(P4[1][1]-P4[3][1]);
      const sc=SURF[surfAt(c.x+gx+CS/2,c.z+gz+CS/2)]||SURF[1];const n=1.1+0.1*fbm((c.x+gx)/90,(c.z+gz)/90,31,2)-Math.min(0.05,sl*0.0025);f.push(polyFace(P4,sc.col.map(v=>clamp(v*n,0,255)),[c.x+gx+CS/2,P4[0][1]-500,c.z+gz+CS/2]));}
    P.push(partOf(f));
    const fl=[];for(let i=0;i<180;i++){const a=i/180*Math.PI*2,r=RE(a)-2;fl.push([c.x+Math.cos(a)*r,y-0.3,c.z+Math.sin(a)*r]);}P.push(partOf([polyFace(fl,'#b49a76',[c.x,y-500,c.z])]));}
  // ================= 船（ローカル：x＝船の軸、角度 a は真上が0、横が±90°） =================
  const L=HSH.L,RR=HSH.R,N=40,K=HSH.K||1;
  const PROF=HSH.PROF;
  const rad=x=>hshRad(x);
  const S=(x,a,off)=>{const r=rad(x)+(off||0);return hshW(x,Math.cos(a)*r,Math.sin(a)*r);};
  const AX=x=>hshW(x,0,0);
  const gradC=(x,a)=>{const t=x/L;let col=mix('#5c86b8','#74a6e0',smooth01(t*2.4));col=mix(col,'#8cc0f4',smooth01((t-0.38)*2.2)); /* 作者の指示：薄い青 */const sh=0.74+0.34*(0.5+0.5*Math.cos(a-0.35));return mul(col,sh);};
  // 胴の板（帯ごと・角度ごとに色むら。壊れた所は板をはがして骨組みを見せる）
  const xs=[];for(let i=0;i<PROF.length;i++){xs.push(PROF[i][0]);}for(let x=HSH.B.x0;x<HSH.B.x1;x+=12)xs.push(x); // 曲がる所は細かく
  {let x=-230*K;while(x<L-240*K){x+=(22+R()*26)*K;xs.push(Math.min(x,L-235*K));}}
  xs.sort((p,q)=>p-q);const XS=xs.filter((v,i)=>i===0||v-xs[i-1]>1);
  const BR0=508*K,BR1=612*K; // くびれの壊れた所（絵の、骨組みが見える所）
  const brk=(x,a)=>x>BR0&&x<BR1&&ad(a,-0.55)<0.75+0.25*Math.sin(x*0.13);
  {const pr=new Map();const plateC=(i,j)=>{const k=i*97+j;if(!pr.has(k))pr.set(k,0.86+R()*0.26);return pr.get(k);};
    for(let i=0;i+1<XS.length;i++){const x0=XS[i],x1=XS[i+1],f=[],ref=AX((x0+x1)/2),ib=Math.floor(i/1);
      for(let j=0;j<N;j++){const a0=j/N*Math.PI*2-Math.PI,a1=(j+1)/N*Math.PI*2-Math.PI,am=(a0+a1)/2;if(brk((x0+x1)/2,am))continue;
        const col=mul(gradC((x0+x1)/2,am),plateC(ib,Math.floor(j/3)));
        const v=rad(x1)<0.01?[S(x0,a0),S(x1,a0),S(x0,a1)]:[S(x0,a0),S(x1,a0),S(x1,a1),S(x0,a1)];f.push(polyFace(v,col,ref));}
      P.push(partOf(f));
      // 継ぎ目の帯（暗い帯と、明るいふち）
      if(x0>60&&x0<L-40&&R()<0.75){const g=[],h=[];for(let j=0;j<N;j++){const a0=j/N*Math.PI*2-Math.PI,a1=(j+1)/N*Math.PI*2-Math.PI;if(brk(x0,(a0+a1)/2))continue;
          g.push(polyFace([S(x0-1.4,a0,0.9),S(x0+1.4,a0,0.9),S(x0+1.4,a1,0.9),S(x0-1.4,a1,0.9)],mul(gradC(x0,(a0+a1)/2),0.55),AX(x0)));
          if(j%2===0)h.push(polyFace([S(x0+1.4,a0,1.0),S(x0+2.2,a0,1.0),S(x0+2.2,a1,1.0),S(x0+1.4,a1,1.0)],mul(gradC(x0,(a0+a1)/2),1.25),AX(x0)));}
        P.push(partOf(g));P.push(partOf(h));}}}
  // 壊れた所の中：暗い内側の筒と、あばら骨・縦の梁
  {const f=[],IN=-RR*0.14,da=Math.PI*2/N,hl=(i,am)=>i>=0&&i+1<XS.length&&brk((XS[i]+XS[i+1])/2,am);for(let i=0;i+1<XS.length;i++)for(let j=0;j<N;j++){const a0=j*da-Math.PI,a1=a0+da,am=a0+da/2,x0=XS[i],x1=XS[i+1],xm=(x0+x1)/2;if(!hl(i,am))continue;f.push(polyFace([S(x0,a0,IN),S(x1,a0,IN),S(x1,a1,IN),S(x0,a1,IN)],'#2a1c1a',hshW(xm,0,0)));
      // 穴のふち：外板から奥の筒までの壁（中の骨組みが宙に浮かない）
      for(const[o,u0,v0,u1,v1]of[[hl(i-1,am),x0,a0,x0,a1],[hl(i+1,am),x1,a0,x1,a1],[brk(xm,am-da),x0,a0,x1,a0],[brk(xm,am+da),x0,a1,x1,a1]])if(!o)f.push(polyFace([S(u0,v0,0),S(u1,v1,0),S(u1,v1,IN),S(u0,v0,IN)],'#3a2a28',S(u0+u1-xm,v0+v1-am,IN/2)));}P.push(partOf(f));
    for(let x=BR0+4;x<BR1;x+=8){let prev=null;for(let a=-1.4;a<=0.4;a+=0.1){const k=brk(x,a),p=S(x,a,-1);if(prev&&(k||prev.k))BM(prev,p,1.6,'#4a3028');prev=p;p.k=k;}}
    for(let a=-1.3;a<=0.3;a+=0.16){let prev=null;for(let x=BR0;x<=BR1;x+=8){const k=brk(x,a),p=S(x,a,k?-3:-1);if(prev&&(k||prev.k))BM(prev,p,1.1,'#2a323c');prev=p;p.k=k;}}
    for(let k=0;k<16;k++){const x=BR0+R()*(BR1-BR0),a=-1.2+R()*1.3;if(!brk(x,a))continue;BM(S(x,a,-1),S(x+(R()-0.5)*14,a+(R()-0.5)*0.2,4+R()*6),0.9,'#6a3a2c');}} // めくれた板
  // 丸窓（ふち＋ガラス）
  const OCT=(x,a,sz,off,col,n)=>{n=n||8;const r=rad(x),v=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;v.push(S(x+Math.cos(t)*sz,a+Math.sin(t)*sz/r,off));}return polyFace(v,col,AX(x));};
  const port=(x,a,sz,f)=>{if(brk(x,a))return;f.push(OCT(x,a,sz*1.45,1.0,mul(gradC(x,a),1.3)));f.push(OCT(x,a,sz,1.3,R()<0.12?'#e8b860':'#20181c'));};
  {const f=[];
    for(const side of[1,-1])for(const row of[0.95,1.35,1.75]){let x=60+R()*30;while(x<L-60){const a=side*(row+(R()-0.5)*0.08);if(rad(x)>RR*0.45)port(x,a,1.6+R()*1.2,f);x+=7+R()*(R()<0.2?40:14);}}
    for(let k=0;k<50;k++){const x=40+R()*(L-80),a=(R()-0.5)*Math.PI*1.4;if(rad(x)>RR*0.45)port(x,a,1.2+R()*2.4,f);}
    P.push(partOf(f));}
  // 盛り上がった板（暗いふち＋明るい板）・四角い窓の列・格子の通気口
  {const f=[];const panel=(x0,x1,a0,a1,off,col)=>{const n=Math.max(1,Math.ceil((a1-a0)/0.16));for(let i=0;i<n;i++){const b0=a0+(a1-a0)*i/n,b1=a0+(a1-a0)*(i+1)/n;f.push(polyFace([S(x0,b0,off),S(x1,b0,off),S(x1,b1,off),S(x0,b1,off)],col,AX((x0+x1)/2)));}};
    for(let k=0;k<70;k++){const x0=60+R()*(L-170),w=12+R()*36,a0=(R()-0.5)*Math.PI*1.5,da=0.18+R()*0.4;if(brk(x0+w/2,a0+da/2)||brk(x0,a0)||brk(x0+w,a0+da))continue;
      panel(x0-0.8,x0+w+0.8,a0-0.012,a0+da+0.012,1.1,mul(gradC(x0,a0),0.62));panel(x0,x0+w,a0,a0+da,1.5,mul(gradC(x0,a0),0.9+R()*0.3));
      if(R()<0.35){const n=Math.floor(w/5);for(let i=0;i<n;i++){const xx=x0+2.5+i*5;panel(xx,xx+2.2,a0+da*0.3,a0+da*0.7,1.8,'#2a2024');}}}
    for(let k=0;k<26;k++){const x=L-400+R()*300,a=(R()<0.5?1:-1)*(0.3+R()*1.1);for(let i=0;i<6;i++)panel(x+i*2.2,x+i*2.2+1.1,a,a+0.22,1.6,'#2a323c');}
    // 窓の帯（高い端の近く）
    for(const side of[1,-1]){let x=L-330*K;while(x<L-120*K){panel(x,x+3.2,side*0.55,side*0.55+side*0.12,1.4,'#1c2228');x+=6+R()*4;}}
    for(let i=0;i<f.length;i++)if(f[i].v.some(p=>!p))f.splice(i--,1);P.push(partOf(f));}
  // 角の丸い大きな板の明るいふち（絵の白い線）
  {const f=[];const outline=(x0,x1,a0,a1,rr,off,w,col)=>{const r=rad((x0+x1)/2),cr=Math.min(rr,(x1-x0)/2-0.5,(a1-a0)*r/2-0.5);if(cr<1)return;const pts=[];
      const cs=[[x1-cr,a1*r-cr,0],[x0+cr,a1*r-cr,Math.PI/2],[x0+cr,a0*r+cr,Math.PI],[x1-cr,a0*r+cr,Math.PI*1.5]];
      for(const [cx,cv,t0] of cs)for(let i=0;i<=3;i++){const t=t0+i/3*Math.PI/2;pts.push([cx+Math.cos(t)*cr,cv+Math.sin(t)*cr,Math.cos(t),Math.sin(t)]);}
      for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];f.push(polyFace([S(p[0],p[1]/r,off),S(q[0],q[1]/r,off),S(q[0]-q[2]*w,(q[1]-q[3]*w)/r,off),S(p[0]-p[2]*w,(p[1]-p[3]*w)/r,off)],col,AX(p[0])));}};
    const lite=(x,a)=>mix(gradC(x,a),'#e4f0fa',0.72);
    for(let k=0;k<120;k++){const x0=-60+R()*(L-200),w=28+R()*70,a0=(R()-0.5)*Math.PI*1.7,da=(20+R()*48)/RR;if(brk(x0,a0)||brk(x0+w,a0+da)||brk(x0+w/2,a0+da/2))continue;
      outline(x0,x0+w,a0,a0+da,5+R()*9,1.25,1.8,lite(x0,a0+da/2));if(R()<0.3)outline(x0+3,x0+w-3,a0+3/RR,a0+da-3/RR,2,1.3,0.6,mul(gradC(x0,a0),0.55));}
    P.push(partOf(f));}
  // 丸い大きなハッチ（十字の印）
  for(let k=0;k<9;k++){const x=120*K+R()*(L-320*K),a=(R()<0.5?1:-1)*(0.4+R()*1.0),sz=6+R()*4;if(brk(x,a))continue;const f=[OCT(x,a,sz*1.25,1.2,'#26303a',16),OCT(x,a,sz,1.6,mul(gradC(x,a),1.15),16)];
    const r=rad(x),ar=sz/r;f.push(polyFace([S(x-sz*0.85,a-0.07*ar*6,1.9),S(x+sz*0.85,a-0.07*ar*6,1.9),S(x+sz*0.85,a+0.07*ar*6,1.9),S(x-sz*0.85,a+0.07*ar*6,1.9)],'#26303a',AX(x)));
    f.push(polyFace([S(x-sz*0.12,a-ar*0.85,1.9),S(x+sz*0.12,a-ar*0.85,1.9),S(x+sz*0.12,a+ar*0.85,1.9),S(x-sz*0.12,a+ar*0.85,1.9)],'#26303a',AX(x)));P.push(partOf(f));}
  // 高い端：とげ・小さな砲身・アンテナ
  for(let k=0;k<22;k++){const x=L-90+R()*80,a=R()*Math.PI*2-Math.PI;if(Math.cos(a)<-0.3)continue;const p0=S(x,a,-1),p1=S(x+8+R()*20,a+(R()-0.5)*0.2,12+R()*26);BM(p0,p1,1.4+R()*1.8,'#2a3440');}
  BM(AX(L-2),AX(L+36),2.4,'#2a3440');BM(S(L-150,-0.2,0),S(L-120,-0.25,70),3.2,'#34404c');BM(S(L-160,0.9,0),S(L-150,1.05,48),2.4,'#34404c');
  for(let k=0;k<18;k++){const x=180+R()*(L-460),a=(R()-0.5)*1.3;if(brk(x,a))continue;BM(S(x,a,0),S(x+10+R()*14,a+(R()-0.5)*0.1,6+R()*10),1.2+R(),'#262c34');B(...(()=>{const p=S(x,a,1);return[p[0]-2,p[1]-1,p[2]-2,p[0]+2,p[1]+2,p[2]+2];})(),'#4a3a34');}
  // 横の推進器2本（上の横。丸い先の白っぽい筒）
  const POD=(x0,len,a,d0,r,col)=>{const dist=rad(x0+len/2)+d0,cy=Math.cos(a)*dist,cz=Math.sin(a)*dist,ref=hshW(x0+len/2,cy,cz),f=[];const n=18,pp=(x,rr,t)=>hshW(x,cy+Math.cos(t)*rr,cz+Math.sin(t)*rr);
    const pr=[[0,0.55],[3,0.85],[8,1],[len-10,1],[len-4,0.82],[len,0.35]];for(let i=0;i+1<pr.length;i++)for(let j=0;j<n;j++){const t0=j/n*Math.PI*2,t1=(j+1)/n*Math.PI*2;const k=0.85+0.15*Math.cos(t0);
      f.push(polyFace([pp(x0+pr[i][0],r*pr[i][1],t0),pp(x0+pr[i+1][0],r*pr[i+1][1],t0),pp(x0+pr[i+1][0],r*pr[i+1][1],t1),pp(x0+pr[i][0],r*pr[i][1],t1)],mul(col,k*(i%2?1:0.94)),ref));}
    const cap=[];for(let j=0;j<n;j++){const t=j/n*Math.PI*2;cap.push(pp(x0,r*0.55,t));}f.push(polyFace(cap,'#2a2224',ref));P.push(partOf(f));
    for(const q of[len*0.3,len*0.7]){const p0=S(x0+q,a,-2),p1=hshW(x0+q,Math.cos(a)*(dist-r*0.8),Math.sin(a)*(dist-r*0.8));BM(p0,p1,r*0.5,'#5a4a42');}};
  POD(L-372*K,150*K,-0.74,28*K,26*K,'#d6cab6');POD(L-356*K,132*K,-1.14,24*K,22*K,'#c8bca8');POD(L-300*K,70*K,1.05,14*K,11*K,'#c2b6a2'); // 絵の、高い端の左上に重なる白い2本
  // 片側の長い砲身・竿の列（絵の左に突き出た棒）
  for(let k=0;k<7;k++){const x=(640+k*28+R()*10)*K,a=-1.38+(R()-0.5)*0.18,ln=40+R()*45;const p0=S(x,a,-2),p1=S(x+6+R()*10,a-0.12,ln);BM(p0,p1,1.6+R()*1.6,'#2a323c');const q=S(x,a,1.5);B(q[0]-3,q[1]-3,q[2]-3,q[0]+3,q[1]+3,q[2]+3,'#4e342c');
    if(R()<0.5){const m=p1;B(m[0]-1.6,m[1]-1.6,m[2]-1.6,m[0]+1.6,m[1]+1.6,m[2]+1.6,'#2e1e1c');}}
  // 肩の輪のとげ（丸い先の手前をぐるりと）と、横へ突き出た大きな角
  for(let k=0;k<26;k++){const a=k/26*Math.PI*2-Math.PI;if(Math.cos(a)<-0.45)continue;const x=L-232+(R()-0.5)*6;BM(S(x,a,0),S(x+4,a,10+R()*14),1.4+R()*1.2,'#26303a');}
  {const a=1.35,p0=S(L-178,a,-2),p1=S(L-150,a+0.05,34),p2=S(L-126,a+0.08,64);BM(p0,p1,7,'#34404c');BM(p1,p2,3.6,'#34404c');BM(S(L-118,-0.9,-1),S(L-98,-0.95,36),3,'#34404c');}
  // 船が砂に埋まった所：船の腹に砂が寄りかかって積もる（作者の指示「接地面を地面に埋まっているように」）
  {const e3=HSH.e3,sk=[],Q=(x,t,sg)=>{const r=rad(x);return hshW(x,r*Math.cos(t),sg*r*Math.sin(t));},gf=p=>groundH(p[0],p[2]);
    const sand=(p,k)=>{const sc=SURF[surfAt(p[0],p[2])]||SURF[1];return sc.col.map(v=>clamp(v*k*1.18,0,255));};
    for(const sg of[-1,1]){let prev=null;
      for(let x=-120*K;x<=420*K;x+=4){const ft=t=>{const q=Q(x,t,sg);return q[1]-gf(q);};{const q=Q(x,Math.PI/2,sg);if(hshIn(q[0],q[2],-90)){prev=null;continue;}} if(!(ft(0)>0.5&&ft(Math.PI)<0)){prev=null;continue;}
        let a=0,b=Math.PI;for(let i=0;i<18;i++){const m=(a+b)/2;if(ft(m)>0)a=m;else b=m;}
        const tc=(a+b)/2,r=rad(x),up=Math.min(0.6,13/Math.max(r,1)),nz=clamp(0.5+0.35*Math.sin(x*0.07+sg*1.7)*Math.cos(x*0.023)+0.18*Math.sin(x*0.11+sg),0,1),
          H=Q(x,Math.max(0.05,tc-up*(0.6+0.8*nz)),sg),C=Q(x,tc,sg),o=[sg*e3[0],0,sg*e3[2]],w=22+26*nz,
          nrm=[H[0]-hshW(x,0,0)[0],0,H[2]-hshW(x,0,0)[2]],nl=Math.hypot(nrm[0],nrm[2])||1,od=[nrm[0]/nl,0,nrm[2]/nl],dd=[(od[0]+o[0])/2,0,(od[2]+o[2])/2];
        H[0]+=od[0]*0.8;H[2]+=od[2]*0.8;
        const M1=[C[0]+dd[0]*w*0.3,0,C[2]+dd[2]*w*0.3];M1[1]=gf(M1)+(H[1]-C[1])*0.55+1.2;
        const M2=[C[0]+dd[0]*w*0.65,0,C[2]+dd[2]*w*0.65];M2[1]=gf(M2)+(H[1]-C[1])*0.18+0.6;
        const E=[C[0]+dd[0]*w,0,C[2]+dd[2]*w];E[1]=gf(E)-0.6;
        const row=[H,M1,M2,E];
        if(prev){for(let i=0;i<3;i++){const ref=[(row[i][0]+row[i+1][0])/2,(row[i][1]+row[i+1][1])/2-300,(row[i][2]+row[i+1][2])/2];
          sk.push(polyFace([prev[i],row[i],row[i+1],prev[i+1]],sand(row[i],[0.97,1.02,1.0][i]+0.03*Math.sin(x*0.3)),ref));}}
        prev=row;
        if(R()<0.16){const g=row[1],b2=4+R()*7,f=[];const yaw=R()*6.28,tl=0.5+R()*0.6,cx=Math.cos(yaw),cz=Math.sin(yaw); // 半分埋まった船のかけら
          const pt=(u,v,h)=>[g[0]+cx*u-cz*v,g[1]-1.5+h+u*tl*0.6,g[2]+cz*u+cx*v];
          f.push(polyFace([pt(-b2,-0.4,0),pt(b2,-0.4,0),pt(b2,-0.4,b2*0.7),pt(-b2,-0.4,b2*0.5)],R()<0.5?'#6e5450':'#5a4a46',[g[0],g[1]-200,g[2]]));
          f.push(polyFace([pt(-b2,0.4,0),pt(b2,0.4,0),pt(b2,0.4,b2*0.7),pt(-b2,0.4,b2*0.5)],'#4a3c38',[g[0],g[1]-200,g[2]]));sk.push(...f);}
      }}
    P.push(partOf(sk));}
  // 壊れた所の下：船の下にしがみつく暗い小屋と柱（絵の、船の下の黒いかたまり）
  for(let k=0;k<150;k++){const x=BR0-80+R()*(BR1-BR0+260),lat=(R()-0.5)*RR*1.5,A0=AX(x);const bx=A0[0]-HSH.u[1]*lat,bz=A0[2]+HSH.u[0]*lat;
    const gy=hshIn(bx,bz,6)?y:groundH(bx,bz),rr=rad(x);if(Math.abs(lat)>rr*0.95)continue;const top=A0[1]-Math.sqrt(rr*rr-lat*lat)/Math.cos(HSH.T+hshBendA(x));if(top-gy<6)continue;
    const w=3+R()*7,h=Math.min(top-gy,(4+R()*10)+(R()<0.55?(top-gy)*(0.35+R()*0.6):0)),cc=['#3a2e28','#2e2420','#4a3a30','#5a4434'][k%4];B(bx-w,gy,bz-w,bx+w,gy+h,bz+w,cc,{top:shadeHex(cc,0.8)});if(top-gy-h>3&&R()<0.7)BM([bx,gy+h,bz],[bx+(R()-0.5)*4,top,bz+(R()-0.5)*4],0.7+R()*0.6,'#2a2220');
    if(R()<0.12)B(bx-0.4,gy+h,bz-0.4,bx+0.4,gy+h+0.8,bz+0.4,'#ffcf70',{em:1,glow:0.5});}
  // ===== 大きな管（作者の指示「大きなパイプやパネルを造形」）=====
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
  const TUBE=(pts,r,col,n)=>{n=n||14;const f=[],rings=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);let u=Math.abs(t[1])<0.9?[0,1,0]:[1,0,0];
      let v1=norm(cross(t,u)),v2=cross(t,v1);const rr=Array.isArray(r)?r[i]:r,ring=[];for(let j=0;j<n;j++){const q=j/n*Math.PI*2;ring.push([pts[i][0]+(v1[0]*Math.cos(q)+v2[0]*Math.sin(q))*rr,pts[i][1]+(v1[1]*Math.cos(q)+v2[1]*Math.sin(q))*rr,pts[i][2]+(v1[2]*Math.cos(q)+v2[2]*Math.sin(q))*rr]);}rings.push(ring);}
    for(let i=0;i+1<rings.length;i++){const ref=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2,(pts[i][2]+pts[i+1][2])/2];for(let j=0;j<n;j++){const k=(j+1)%n;f.push(polyFace([rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]],mul(col,0.86+0.2*Math.cos(j/n*Math.PI*2-0.6)),ref));}}
    P.push(partOf(f));};
  const ring=(p,q,r,col)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,h=[d[0]/l*2.2,d[1]/l*2.2,d[2]/l*2.2];TUBE([[p[0]-h[0],p[1]-h[1],p[2]-h[2]],[p[0]+h[0],p[1]+h[1],p[2]+h[2]]],r,col,14);}; // 継ぎ手のつば
  const pipeAlong=(pts,r,col,fl)=>{TUBE(pts,r,col);for(let i=fl;i<pts.length-1;i+=fl)ring(pts[i],pts[i+1],r*1.32,mul(col,0.72));};
  // 1) 上の胴の横から曲がって街へ下りる太い管（絵の、右の白っぽい曲がった管）2本
  for(const[x0,a,r,cl,dx]of[[612*K,1.25,15*K,'#b6aea2',40*K],[648*K,1.5,10*K,'#9c948a',26*K]]){const p0=S(x0,a,-6),nrm=(()=>{const q=S(x0,a,10);return[q[0]-p0[0],q[1]-p0[1],q[2]-p0[2]];})(),nl=Math.hypot(...nrm),o=[nrm[0]/nl,nrm[1]/nl,nrm[2]/nl];
    const pts=[];for(let q=0;q<=12;q++){const t=q/12,ang=t*Math.PI/2,ex=Math.sin(ang)*dx,dn=(1-Math.cos(ang))*dx;pts.push([p0[0]+o[0]*(8+ex),p0[1]+o[1]*(8+ex)-dn,p0[2]+o[2]*(8+ex)]);}
    const e=pts[pts.length-1];const gy=hshIn(e[0],e[2],6)?y:groundH(e[0],e[2]);for(let h=e[1]-14;h>gy+2;h-=14)pts.push([e[0],h,e[2]]);pts.push([e[0],gy,e[2]]);
    pipeAlong(pts,r,cl,3);B(e[0]-r*1.8,gy,e[2]-r*1.8,e[0]+r*1.8,gy+r*1.1,e[2]+r*1.8,'#5a4a3e'); // 下の台
    ring(S(x0,a,-4),S(x0,a,8),r*1.5,'#5a4a42');}
  // 2) 低い胴の背を走る管の束（台で支える）と、くびれを渡る太いダクト
  for(let[a,r,cl]of[[-0.34,4.2,'#6a7c90'],[-0.2,3.2,'#5c6e82'],[-0.06,5.2,'#7a8ea2'],[0.12,2.6,'#506274']]){r*=K;const pts=[];for(let x=-10*K;x<=500*K;x+=20)pts.push(S(x,a,r+5));pipeAlong(pts,r,cl,4);
    for(let x=10*K;x<=490*K;x+=40){const q0=S(x,a,0),q1=S(x,a,r+5);B(Math.min(q0[0],q1[0])-1.6,Math.min(q0[1],q1[1]),Math.min(q0[2],q1[2])-1.6,Math.max(q0[0],q1[0])+1.6,Math.max(q0[1],q1[1]),Math.max(q0[2],q1[2])+1.6,'#2e3844');}}
  for(let[a,r,cl,bu]of[[-0.95,7,'#56687c',26],[-0.55,9,'#66788c',34],[0.35,6,'#4e6072',22],[0.9,8,'#5e7286',30],[1.45,6.5,'#56687a',24]]){r*=K;const pts=[];for(let q=0;q<=14;q++){const t=q/14,x=(470+t*170)*K;pts.push(S(x,a,r+2+Math.sin(t*Math.PI)*bu*K));}pipeAlong(pts,r,cl,3);
    ring(pts[0],pts[1],r*1.4,'#2e3844');ring(pts[13],pts[14],r*1.4,'#2e3844');}
  // 3) 盛り上がった大きな装甲板（角の丸い板に厚みと斜めのふち。上の胴は大きく、低い胴は細長く）
  {const f=[],lite=(x,a)=>mix(gradC(x,a),'#e4f0fa',0.7);
    const plate=(x0,x1,a0,a1,cr,h,col)=>{const r=rad((x0+x1)/2);if(r<20)return;const w=(a1-a0)*r;cr=Math.min(cr,(x1-x0)/2-0.5,w/2-0.5);if(cr<1)return;const bv=Math.min(h*0.9,2.2);
      const ins=(b,c2)=>{const dd=Math.min((b-a0)*r,(a1-b)*r);if(dd>=c2)return 0;return c2-Math.sqrt(Math.max(0,c2*c2-(c2-dd)*(c2-dd)));};
      const n=Math.max(3,Math.ceil((a1-a0)/0.07)),bs=[];for(let i=0;i<=n;i++)bs.push(a0+(a1-a0)*i/n);
      const T=(x,b,o)=>S(x,b,o),a0i=a0+bv/r,a1i=a1-bv/r,top=[],base=[];
      for(let i=0;i<n;i++){const b0=a0i+(a1i-a0i)*i/n,b1=a0i+(a1i-a0i)*(i+1)/n,k0=ins(b0+(a0-a0i)*0,cr-bv)+bv,k1=ins(b1,cr-bv)+bv;
        f.push(polyFace([T(x0+k0,b0,h),T(x1-k0,b0,h),T(x1-k1,b1,h),T(x0+k1,b1,h)],mul(col,0.98+0.06*Math.sin(i)),AX((x0+x1)/2)));}
      // 斜めのふち（4辺を回る）
      const out=[],inn=[];const cs=[[x1-cr,a1,0],[x0+cr,a1,1],[x0+cr,a0,2],[x1-cr,a0,3]];
      const corner=(k,cx,cb,cc)=>{for(let i=0;i<=3;i++){const t=(k*Math.PI/2)+i/3*Math.PI/2,ux=Math.cos(t),uv=Math.sin(t);out.push([cx+ux*cr,cb+(uv*cr)/r,0]);inn.push([cx+ux*(cr-bv),cb+(uv*(cr-bv))/r,0]);}};
      corner(0,x1-cr,a1-cr/r);corner(1,x0+cr,a1-cr/r);corner(2,x0+cr,a0+cr/r);corner(3,x1-cr,a0+cr/r);
      for(let i=0;i<out.length;i++){const j=(i+1)%out.length;f.push(polyFace([T(out[i][0],out[i][1],0.2),T(out[j][0],out[j][1],0.2),T(inn[j][0],inn[j][1],h),T(inn[i][0],inn[i][1],h)],mul(col,0.74),AX(out[i][0])));}
      // 明るいふちの線（絵の白い線）と、ふちのボルト
      for(let i=0;i<inn.length;i++){const j=(i+1)%inn.length,p=inn[i],q=inn[j],m=0.9;const pi=[p[0]+(((x0+x1)/2)-p[0])*0.06,p[1]+(((a0+a1)/2)-p[1])*0.06],qi=[q[0]+(((x0+x1)/2)-q[0])*0.06,q[1]+(((a0+a1)/2)-q[1])*0.06];
        f.push(polyFace([T(p[0],p[1],h+0.15),T(q[0],q[1],h+0.15),T(qi[0],qi[1],h+0.15),T(pi[0],pi[1],h+0.15)],lite(p[0],p[1]),AX(p[0])));}
      };
    // 上の胴：大きな板を帯ごとに並べる
    for(let x=632*K;x<L-170*K;){const w=(34+R()*30)*K;let a=-Math.PI+R()*0.3;while(a<Math.PI-0.2){const da=(30+R()*42)/rad(x+w/2);if(!brk(x+w/2,a+da/2)&&R()<0.8)plate(x+2.5,x+w-2.5,a+0.035,a+da-0.035,5+R()*7,2.2+R()*2.2,mul(gradC(x+w/2,a+da/2),0.95+R()*0.12));a+=da;}x+=w;}
    // 低い胴：細長い板
    for(let x=-20*K;x<480*K;){const w=(40+R()*40)*K;let a=-Math.PI+R()*0.4;while(a<Math.PI-0.3){const da=(22+R()*24)/rad(x+w/2);if(R()<0.62&&ad(a+da/2,0)>0.38)plate(x+2,x+w-2,a+0.04,a+da-0.04,4+R()*4,1.6+R()*1.4,mul(gradC(x+w/2,a+da/2),0.92+R()*0.14));a+=da;}x+=w;}
    P.push(partOf(f));}
  // ================= 船にかけた足場（見張り） =================
  for(let i=0;i<6;i++){const s=(330+i*70)*K,xa=s/Math.cos(HSH.T),A0=AX(xa),ra=rad(xa);for(const sd of[1,-1]){if(R()<0.55)continue;const lat=(ra*0.92+8)*sd;const bx=A0[0]-HSH.u[1]*lat,bz=A0[2]+HSH.u[0]*lat;if(!hshIn(bx,bz,20))continue;const gy=y,top=A0[1]-ra*0.42;if(top-gy<15||top-gy>220)continue;
      const w=5,ex=HSH.u[0]*w,ez=HSH.u[1]*w,lx=-HSH.u[1]*w*sd,lz=HSH.u[0]*w*sd;const cs=[[bx-ex,bz-ez],[bx+ex,bz+ez],[bx+ex+lx,bz+ez+lz],[bx-ex+lx,bz-ez+lz]];
      for(const q of cs)BM([q[0],gy,q[1]],[q[0],top,q[1]],0.8,'#5e4e40');
      for(let h=gy+10;h<top;h+=10){for(let k=0;k<4;k++){const a=cs[k],b=cs[(k+1)%4];BM([a[0],h,a[1]],[b[0],h,b[1]],0.45,'#7a6a58');BM([a[0],h-10,a[1]],[b[0],h,b[1]],0.3,'#7a6a58');}
        if(((h-gy)/10)%3===0)F([[cs[0][0],h,cs[0][1]],[cs[1][0],h,cs[1][1]],[cs[2][0],h,cs[2][1]],[cs[3][0],h,cs[3][1]]],'#8a7a62',[bx,h-1,bz]);}
      B(bx-1.5,top,bz-1.5,bx+1.5,top+2.5,bz+1.5,'#ffcf70',{em:1,glow:0.6});}}
  // ================= 土を固めた厚い壁（外は砂より約16m高い。アーチのくぼみと付け柱） =================
  const WN=Math.round(HSH.PER/40),WT=y+14,WB=y-PL-3,ri=a=>RE(a)-8; // 外の砂から約110m（作者の指示：前の約2倍）
  let sDR=0,sWT=WT;const rOut=(h,a)=>RE(a)+sDR+34-30*Math.pow(clamp((h-WB)/(sWT-WB),0,1),0.8); // 外の面はすそが大きく広がる
  const WP=(a,h,dr)=>{const r=rOut(h,a)+(dr||0);return[c.x+Math.cos(a)*r,h,c.z+Math.sin(a)*r];};
  const WC=['#c9ab7c','#c19f72','#cfb286','#bd9b6c'],ctr=[c.x,y-PL,c.z];
  const gapAt=a=>HSH.gap.some(g=>ad(g,a)<0.012),gateAt=a=>HSH.gates.some(g=>ad(a,g)*RE(g)<64);
  // 区切りごとに大きさ・高さ・出っぱりが違い、ずれて重なる壁（作者の指示 2026-12-18「城壁にイラストのような大きさの変化、ズレ、重複などを再現する」）
  const SEG=[];{const RS=rng(9137);let a=0;const A2=Math.PI*2;while(a<A2-1e-4){const len=45+RS()*130,da=Math.min(A2-a,len/RE(a));const big=RS()<0.22;SEG.push({a0:a,a1:a+da,dr:(RS()-0.3)*30+(big?14:0),dh:(RS()-0.35)*24+(big?20:0),ex:(6+RS()*14)/RE(a),k:SEG.length});a+=da;}}
  for(const sg of SEG){sDR=sg.dr;sWT=WT+sg.dh;const n=Math.max(1,Math.round((sg.a1-sg.a0+2*sg.ex)*RE(sg.a0)/40)),A0=sg.a0-sg.ex,dA0=(sg.a1-sg.a0+2*sg.ex)/n;
  for(let q=0;q<n;q++){const k=sg.k*7+q;let a0=A0+q*dA0,a1=a0+dA0,am=(a0+a1)/2;if(gateAt(am))continue;/* 門と塔の前へはみ出さないように、門の所で切る */for(const g of HSH.gates){const e=84/RE(g),d=Math.atan2(Math.sin(am-g),Math.cos(am-g)),h=(a1-a0)/2;if(d>=0&&d-h<e)a0+=e-(d-h);else if(d<0&&d+h>-e)a1-=d+h+e;}if(a1-a0<3/RE(am))continue;am=(a0+a1)/2;const col=WC[(sg.k+(q%2))%4],f=[];const dA=(a1-a0);
    const pw=5/RE(am); // 付け柱の幅
    f.push(polyFace([WP(a0,sWT),WP(a1,sWT),WP(a1,WB),WP(a0,WB)],col,ctr)); // 外の面
    f.push(polyFace([[c.x+Math.cos(a0)*ri(a0),sWT,c.z+Math.sin(a0)*ri(a0)],[c.x+Math.cos(a1)*ri(a1),sWT,c.z+Math.sin(a1)*ri(a1)],WP(a1,sWT),WP(a0,sWT)],'#d8be92',[c.x,sWT-20,c.z])); // 上の通路
    f.push(polyFace([[c.x+Math.cos(a0)*ri(a0),y-1,c.z+Math.sin(a0)*ri(a0)],[c.x+Math.cos(a1)*ri(a1),y-1,c.z+Math.sin(a1)*ri(a1)],[c.x+Math.cos(a1)*ri(a1),sWT,c.z+Math.sin(a1)*ri(a1)],[c.x+Math.cos(a0)*ri(a0),sWT,c.z+Math.sin(a0)*ri(a0)]],'#a98b62',[c.x+Math.cos(am)*(RE(am)+60),y,c.z+Math.sin(am)*(RE(am)+60)])); // 内の面
    // 丸い上（外のふちを丸める）
    {const P2=(a,dr,h)=>{const r=rOut(sWT,a)+dr;return[c.x+Math.cos(a)*r,h,c.z+Math.sin(a)*r];},r0=0;const prof=[[0,0],[-0.9,1.7],[-2.7,2.9],[-5.1,3.5],[-7.5,3.5]];
      for(let i=0;i+1<prof.length;i++)f.push(polyFace([P2(a0,r0+prof[i][0],sWT+prof[i][1]),P2(a1,r0+prof[i][0],sWT+prof[i][1]),P2(a1,r0+prof[i+1][0],sWT+prof[i+1][1]),P2(a0,r0+prof[i+1][0],sWT+prof[i+1][1])],mul(col,1.02+i*0.05),[c.x,WB,c.z]));}
    // 付け柱（区切りの両はし。外へ2.4m出る）
    for(const b of[a0,a1-pw]){const b1=b+pw,o=4,top=sWT-1.8;f.push(polyFace([WP(b,top,o),WP(b1,top,o),WP(b1,WB,o),WP(b,WB,o)],mul(col,1.05),ctr));
      f.push(polyFace([WP(b,top,0),WP(b,top,o),WP(b,WB,o),WP(b,WB,0)],mul(col,0.82),[c.x+Math.cos(b+pw/2)*rOut(y,b+pw/2),y,c.z+Math.sin(b+pw/2)*rOut(y,b+pw/2)]));
      f.push(polyFace([WP(b1,top,0),WP(b1,top,o),WP(b1,WB,o),WP(b1,WB,0)],mul(col,0.82),[c.x+Math.cos(b+pw/2)*rOut(y,b+pw/2),y,c.z+Math.sin(b+pw/2)*rOut(y,b+pw/2)]));
      f.push(polyFace([WP(b,top,0),WP(b1,top,0),WP(b1,top,o),WP(b,top,o)],mul(col,1.15),[c.x,WB,c.z]));}
    // アーチのくぼみ（暗い奥と、明るいふち）
    {const n0=a0+pw*1.5,n1=a1-pw*1.5,sp=sWT-(sWT-WB)*0.32,hb=WB+2,arch=[];const nm=(n0+n1)/2,hw=(n1-n0)/2,hR=hw*RE(nm);
      arch.push([n0,hb]);arch.push([n1,hb]);for(let i=0;i<=8;i++){const t=i/8*Math.PI;arch.push([nm+Math.cos(t)*hw,sp+Math.sin(t)*Math.min(hR,(sWT-sp)*0.85)]);}
      const rim=arch.map(([b,h])=>[nm+(b-nm)*1.12,h<sp?h-0.5:sp+(h-sp)*1.1]);
      f.push(polyFace(rim.map(([b,h])=>WP(b,h,0.15)),mul(col,1.18),ctr));f.push(polyFace(arch.map(([b,h])=>WP(b,h,0.3)),mul(col,0.52),ctr));
      if(R()<0.1){const dw=hw*0.2;f.push(polyFace([WP(nm-dw,hb,0.45),WP(nm+dw,hb,0.45),WP(nm+dw,hb+9,0.45),WP(nm-dw,hb+9,0.45)],'#2a1e18',ctr));f.push(polyFace([WP(nm-dw*0.8,hb,0.55),WP(nm+dw*0.8,hb,0.55),WP(nm+dw*0.8,hb+7.5,0.55),WP(nm-dw*0.8,hb+7.5,0.55)],'#4a3426',ctr));}
      if(R()<0.35){const wy=sp-9;f.push(polyFace([WP(nm-hw*0.12,wy,0.45),WP(nm+hw*0.12,wy,0.45),WP(nm+hw*0.12,wy+2.2,0.45),WP(nm-hw*0.12,wy+2.2,0.45)],'#2a1e18',ctr));}}
    P.push(partOf(f));
    if(k%9===0){const p=WP(am,sWT+2.2,-0.6);B(p[0]-0.7,p[1],p[2]-0.7,p[0]+0.7,p[1]+2.4,p[2]+0.7,'#ffcf70',{em:1,glow:0.5});}}
    // 区切りの両はしの小口（ずれと重なりが見える）
    {const f=[],col=mul(WC[sg.k%4],0.86);for(const e of[sg.a0-sg.ex,sg.a1+sg.ex]){if(gateAt(e))continue;f.push(polyFace([WP(e,sWT),WP(e,WB),[c.x+Math.cos(e)*ri(e),WB,c.z+Math.sin(e)*ri(e)],[c.x+Math.cos(e)*ri(e),sWT,c.z+Math.sin(e)*ri(e)]],col,[c.x+Math.cos((sg.a0+sg.a1)/2)*RE(e),WB,c.z+Math.sin((sg.a0+sg.a1)/2)*RE(e)]));}if(f.length)P.push(partOf(f));}}
  sDR=0;sWT=WT;
  // 船の所も壁は途切れず、船の腹へそのままつながる（作者の指示「壁を高くして、船体と直接繋がるように」）
  // 門（砂の高さの大きな扉。閉じていて、車両は入らない。両側の塔）
  for(const g of HSH.gates){const rg=RE(g),hw=62/rg,gb=Math.max(WB,groundH(c.x+Math.cos(g)*(rg+60),c.z+Math.sin(g)*(rg+60))-1),gt=WT+4,ro=rg+16,GP=(a,h,dr)=>[c.x+Math.cos(a)*(ro+(dr||0)),h,c.z+Math.sin(a)*(ro+(dr||0))],gc='#c4a476',f=[];
    f.push(polyFace([GP(g-hw,gt),GP(g+hw,gt),GP(g+hw,gb),GP(g-hw,gb)],gc,ctr)); // 門の建物の前
    f.push(polyFace([[c.x+Math.cos(g-hw)*ri(g-hw),gt,c.z+Math.sin(g-hw)*ri(g-hw)],[c.x+Math.cos(g+hw)*ri(g+hw),gt,c.z+Math.sin(g+hw)*ri(g+hw)],GP(g+hw,gt),GP(g-hw,gt)],'#d8be92',[c.x,gt-20,c.z]));
    for(const e of[g-hw,g+hw])f.push(polyFace([GP(e,gt),[c.x+Math.cos(e)*ri(e),gt,c.z+Math.sin(e)*ri(e)],[c.x+Math.cos(e)*ri(e),gb,c.z+Math.sin(e)*ri(e)],GP(e,gb)],shadeHex(gc,0.8),[c.x+Math.cos(g)*ro,gb,c.z+Math.sin(g)*ro]));
    const dw=26/rg,dh=gb+3+80,arch=[];arch.push([g-dw,gb+3],[g+dw,gb+3]);for(let q=0;q<=8;q++){const t=q/8*Math.PI;arch.push([g+Math.cos(t)*dw,gb+3+62+Math.sin(t)*18]);}
    f.push(polyFace(arch.map(([a,h])=>GP(g+(a-g)*1.25,h<gb+4?h-0.3:gb+3+(h-gb-3)*1.12,0.3)),shadeHex(gc,1.15),ctr)); // 明るいふち
    f.push(polyFace(arch.map(([a,h])=>GP(a,h,0.6)),'#3e2c20',ctr)); // 扉
    for(let q=1;q<6;q++){const a=g-dw+2*dw*q/6;f.push(polyFace([GP(a-0.25/rg,gb+3,0.9),GP(a+0.25/rg,gb+3,0.9),GP(a+0.25/rg,dh-6,0.9),GP(a-0.25/rg,dh-6,0.9)],'#2a1e16',ctr));}
    for(const hh of[gb+12,gb+28,gb+44,gb+60])f.push(polyFace([GP(g-dw,hh,0.95),GP(g+dw,hh,0.95),GP(g+dw,hh+1.4,0.95),GP(g-dw,hh+1.4,0.95)],'#5a5048',ctr));
    for(let q=0;q<5;q++){const a=g-hw*0.8+q*hw*0.4;f.push(polyFace([GP(a-1.2/rg,gt-8,0.4),GP(a+1.2/rg,gt-8,0.4),GP(a+1.2/rg,gt-5,0.4),GP(a-1.2/rg,gt-5,0.4)],'#2a1e18',ctr));}
    P.push(partOf(f));
    for(const sd of[-1,1]){const a=g+sd*(hw+14/rg),x=c.x+Math.cos(a)*(ro+2),z=c.z+Math.sin(a)*(ro+2);
      P.push(prismY(x,z,27,gb,gt+20,8,'#bf9e70',{top:'#d6ba8c'}));P.push(prismY(x,z,29.5,gt+20,gt+25,8,'#8a6a4a'));P.push(prismY(x,z,14,gt+25,gt+39,8,'#c8a878',{top:'#7a5a40'}));
      for(let h=gb+12;h<gt+18;h+=15)P.push(prismY(x,z,27.5,h,h+2.2,8,'#9a7c58'));
      B(x-1.6,gt+39,z-1.6,x+1.6,gt+49,z+1.6,'#4a4440');B(x-2.2,gt+49,z-2.2,x+2.2,gt+52,z+2.2,'#ff5030',{em:1,glow:1});}
    const lp=GP(g,dh+3,1.2);B(lp[0]-2.4,lp[1],lp[2]-2.4,lp[0]+2.4,lp[1]+4,lp[2]+2.4,'#ffd890',{em:1,glow:0.9});}
  hshWallDeco({P,c,y,SEG,WP:(a,h,dr)=>{const t=clamp((h-WB)/(sWT-WB),0,1);return WP(a,h,(dr||0)+30*(Math.pow(t,0.8)-t));}/* 外の面は上と下を結ぶ平らな1枚なので、反りの分だけ外へ出す（出さないと飾りが中ほどで約2m埋もれる） */,RE,WB,WT,gates:HSH.gates,gapAt,mul:(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255)),gh:groundH,sand:'#d2ab7c',use:sg=>{sDR=sg.dr;return sWT=WT+sg.dh;},tube:(p,q,r,n,col)=>{const o=[],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,u=[d[2]/Math.hypot(d[0],d[2],1e-6),0,-d[0]/Math.hypot(d[0],d[2],1e-6)],w=[(d[1]*u[2]-d[2]*u[1])/l,(d[2]*u[0]-d[0]*u[2])/l,(d[0]*u[1]-d[1]*u[0])/l],V=(b,a)=>[0,1,2].map(e=>b[e]+(u[e]*Math.cos(a)+w[e]*Math.sin(a))*r);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;o.push(polyFace([V(p,a),V(q,a),V(q,b),V(p,b)],shadeHex(col,0.86+0.18*Math.cos(a)),[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]));}return o;}});sDR=0;sWT=WT;/* 壁と門の作り込み（js/harsha-wall.js） */
  // ================= 見張りの塔（骨組み） =================
  const TW=[];for(let k=0;k<8;k++){const a=HSH.th+0.5+k/8*Math.PI*1.75+(R()-0.5)*0.2,d=RE(a)*(0.5+R()*0.35);TW.push([c.x+Math.cos(a)*d,c.z+Math.sin(a)*d,45+R()*40]);}
  for(const [tx,tz,th] of TW){const w=6;const cs=[[tx-w,tz-w],[tx+w,tz-w],[tx+w,tz+w],[tx-w,tz+w]];for(const q of cs)BM([q[0],y,q[1]],[q[0]+(tx-q[0])*0.25,y+th,q[1]+(tz-q[1])*0.25],1,'#5a5048');
    for(let h=8;h<th;h+=8){const s0=1-0.25*(h-8)/th,s1=1-0.25*h/th;for(let k=0;k<4;k++){const a=cs[k],b=cs[(k+1)%4];const A=(q,s)=>[tx+(q[0]-tx)*s,q[1],tz+(q[1]-tz)*s];const pa=A([a[0],a[1]],s1),pb=A([b[0],b[1]],s1),qa=A([a[0],a[1]],s0);
      BM([pa[0],y+h,pa[2]],[pb[0],y+h,pb[2]],0.5,'#6a6056');BM([qa[0],y+h-8,qa[2]],[pb[0],y+h,pb[2]],0.35,'#6a6056');}}
    const w2=w*0.75+2;B(tx-w2,y+th,tz-w2,tx+w2,y+th+1,tz+w2,'#7a6a56');B(tx-4,y+th+1,tz-4,tx+4,y+th+5.5,tz+4,'#9a8a70',{top:'#6a5a48'});B(tx-4.6,y+th+5.5,tz-4.6,tx+4.6,y+th+6.3,tz+4.6,'#5a4a3a');
    for(const s of[-1,1]){B(tx+s*4.02-0.1,y+th+2.5,tz-2.8,tx+s*4.02+0.1,y+th+4.3,tz+2.8,'#2a2420');}B(tx+4.12,y+th+2.8,tz-1.5,tx+4.25,y+th+4,tz+1.5,'#ffd890',{em:1,glow:0.3});
    for(let k=0;k<4;k++){const a=cs[k],b=cs[(k+1)%4];const s=(w2)/w;BM([tx+(a[0]-tx)*s,y+th+2,tz+(a[1]-tz)*s],[tx+(b[0]-tx)*s,y+th+2,tz+(b[1]-tz)*s],0.25,'#5a5048');}
    B(tx-0.6,y+th+6.3,tz-0.6,tx+0.6,y+th+14,tz+0.6,'#4a4440');B(tx-1.1,y+th+14,tz-1.1,tx+1.1,y+th+15.6,tz+1.1,'#ff5030',{em:1,glow:1});}
  // ================= 低く密な家（土色の箱を積んだ家・窓・扉・ひさし・丸屋根・屋上の緑と水槽） =================
  const HC=['#d6b88c','#c9a87c','#dcc098','#c4996c','#d4a880','#b8946c','#dab490','#c8927a','#d0ac86','#b08a68','#e0c49c','#c09c7c','#c88c74','#b8a084'];
  const AW=['#b8523a','#3f7f86','#c88a3a','#7a8a4a','#9a4a5a','#d8c8a0'];const WIN='#2e241e';
  const G=11,ring1=c.r*0.42,ring2=c.r*0.72;
  hsBegin(c);
  let spires=0;
  for(let gx=-RM;gx<RM;gx+=G)for(let gz=-RM;gz<RM;gz+=G){
    const x=c.x+gx+(R()-0.5)*3,z=c.z+gz+(R()-0.5)*3,a=Math.atan2(z-c.z,x-c.x),re=RE(a),d0=Math.hypot(x-c.x,z-c.z);if(d0>re-16)continue;const d=d0*c.r/re; // d＝楕円を丸に直した距離
    if((Math.abs(d-ring1)<5||Math.abs(d-ring2)<5)&&Math.sin(a*7)>-0.6)continue; // 環状の通り
    if(TW.some(t=>Math.hypot(t[0]-x,t[1]-z)<11))continue;if(R()<0.05)continue;
    const near=1-d/c.r;let h=3.4+R()*R()*6+(R()<0.4?3.1:0)+near*R()*5;
    if(hshOver(x,z,6,y+h+4)){if(hshOver(x,z,-2,y+60))continue;h=Math.min(h,3.4);if(hshOver(x,z,6,y+h+3))continue;} // 船の下は低い小屋だけ
    const w0=(G-1.4)*(0.6+R()*0.4),w1=(G-1.4)*(0.6+R()*0.4),col=HC[Math.floor(R()*HC.length)],tc=shadeHex(col,1.1),turn=Math.floor(R()*4),top=y,tx0=x-w0/2,tx1=x+w0/2,tz0=z-w1/2,tz1=z+w1/2;
    if(!(R()<0.006&&spires<20)){hsAdd(c,'harsha',x,y,z,turn*Math.PI/2+(R()-0.5)*0.12,turn%2?w1:w0,turn%2?w0:w1,h,y-4,col,AW[Math.floor(R()*AW.length)],R());continue;}
    // 細い塔（ときどき）
    {spires++;const sh=14+R()*14,s=1.4+R();const cx=(tx0+tx1)/2,cz=(tz0+tz1)/2;P.push(boxPart(cx-s,top,cz-s,cx+s,top+sh,cz+s,col,{top:tc}));P.push(prismY(cx,cz,s*1.5,top+sh,top+sh+1,8,shadeHex(col,0.85)));
      const g=[];for(let i=0;i<8;i++)for(const[k0,h0,k1,h1]of[[1,0,0.7,0.7],[0.7,0.7,0,1]]){const a0=i/8*6.2832,a1=(i+1)/8*6.2832,p=(a,k,e)=>[cx+Math.cos(a)*s*1.4*k,top+sh+1+s*2.2*e,cz+Math.sin(a)*s*1.4*k];g.push(polyFace(k1?[p(a0,k0,h0),p(a1,k0,h0),p(a1,k1,h1),p(a0,k1,h1)]:[p(a0,k0,h0),p(a1,k0,h0),p(a0,0,h1)],'#d8ccb0',[cx,top+sh,cz]));}P.push(partOf(g));for(let i=0;i<4;i++){const yy=top+sh-3;P.push(boxPart(cx-0.3+(i===0?s:i===1?-s:0),yy,cz-0.3+(i===2?s:i===3?-s:0),cx+0.3+(i===0?s:i===1?-s:0),yy+1.6,cz+0.3+(i===2?s:i===3?-s:0),'#2e241e'));}}}
  // ================= 船のそばの細い尖塔（絵のように船の脇に並ぶ） =================
  for(let k=0;k<40;k++){const sx=120+R()*620,sd=R()<0.5?1:-1,lat=sd*(RR+12+R()*110);const x=HSH.O[0]+HSH.u[0]*sx-HSH.u[1]*lat,z=HSH.O[2]+HSH.u[1]*sx+HSH.u[0]*lat;if(!hshIn(x,z,25))continue;
    const h=12+R()*R()*30,r=1.2+R()*1.6;if(hshOver(x,z,r+3,y+h+6))continue;const col=HC[Math.floor(R()*HC.length)],g=[];
    P.push(prismY(x,z,r*1.8,y,y+6,6,col,{top:shadeHex(col,1.1)}));P.push(prismY(x,z,r,y+6,y+h,6,col,{top:shadeHex(col,1.1)}));P.push(prismY(x,z,r*1.35,y+h*0.72,y+h*0.72+0.8,6,shadeHex(col,0.8)));
    for(let i=0;i<6;i++){const a0=i/6*Math.PI*2,a1=(i+1)/6*Math.PI*2;g.push(polyFace([[x+Math.cos(a0)*r,y+h,z+Math.sin(a0)*r],[x+Math.cos(a1)*r,y+h,z+Math.sin(a1)*r],[x,y+h+r*3.2,z]],shadeHex(col,0.9),[x,y+h-1,z]));}
    g.push(polyFace([[x+r+0.05,y+h-4,z-0.4],[x+r+0.05,y+h-4,z+0.4],[x+r+0.05,y+h-2.4,z+0.4],[x+r+0.05,y+h-2.4,z-0.4]],'#2e241e',[x,y+h-3,z]));P.push(partOf(g));}
  // ================= 壁の外のバラック（砂の上） =================
  for(let k=0;k<520;k++){const side=R()<0.6,a=side?HSH.th+(R()-0.5)*2.4:R()*Math.PI*2,d=RE(a)+40+R()*R()*(side?900:380);if(gateAt(a)&&d<RE(a)+260)continue;if(HSH.gates.some(g=>Math.cos(a-g)>0&&Math.abs(Math.sin(a-g))*d<26))continue;
    const x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(hshOver(x,z,8,1e9))continue;const w=4+R()*3.5,l=4.5+R()*4,col=R()<0.5?'#9a8a72':HC[Math.floor(R()*HC.length)];
    hsSeat(c,'harsha_o',x,z,a+(R()-0.5)*1.4+Math.floor(R()*4)*Math.PI/2,w,l,3.4,col,AW[Math.floor(R()*AW.length)],R());}
  hsEnd(c);
  {const Q=[];for(const p of P){let v=0;for(const f of p.faces)v+=f.v.length;if(v<60000){Q.push(p);continue;}let cur=[],n=0;for(const f of p.faces){if(n+f.v.length>60000){Q.push(partOf(cur));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur));}return Q;}} // 1つの形は6万点まで（それより多いと描けない）
// ================= 鉄塔市ヴァラ（作者が送った絵 2026-12-18「サイズ感をハルシャ同等にして、造形も超精細に」） =================
// 巨大な遺跡（赤い段々のピラミッド）を蝕むように、段々の街が山のように積み重なる。左に白っぽいピラミッド、奥に尖った峰、白い塔、煙突と黒煙、すそのスラムと洞穴。
// 形は街の向き（x＝右、z＝手前、y＝街の高さから）で作ってから、世界の向きに回す。手前はクレーターの中心の方。
var VAL=VAL||{c:null};
function valInit(){if(!VAL)VAL={c:null};const c=MAP.cities.find(q=>q.name==='鉄塔市ヴァラ');VAL.c=c;if(!c)return;c.far=2300;c.edge=1;
  const a=Math.atan2(CRT.cz-c.z,CRT.cx-c.x);VAL.A=[Math.sin(a),-Math.cos(a)];VAL.B=[Math.cos(a),Math.sin(a)];
  const R=rng(5531),H=[];for(let k=0;k<6;k++)H.push([R()*6.283,0.02+R()*0.03,2+k*1.7]);
  VAL.FP=new Float32Array(721);for(let i=0;i<=720;i++){const t=i/720*Math.PI*2;let r=1/Math.hypot(Math.cos(t)/820,Math.sin(t)/720);for(const[p,am,f]of H)r*=1+am*Math.sin(t*f+p);VAL.FP[i]=r;}
  // 段々の街の段（下から。上の段ほど奥へずれる）
  // 段々の山（絵：家が急な山のように積み重なる。段は低く細かく、家が段の壁を隠す）
  VAL.LV=[];{let yy=0;const NL=30,SH=[];for(let q=0;q<4;q++)SH.push([R()*6.283,0.015+R()*0.025,Math.round(2+q*1.7+R())]);/* 波の数は整数（一周してつながり、valLv の計算と描く形が合うように） */for(let k=0;k<NL;k++){yy+=k===0?18:16+R()*4;const hh=SH.map(h=>[h[0]+(R()-0.5)*0.3,h[1],h[2]]);for(let q=0;q<2;q++)hh.push([R()*6.283,0.006+R()*0.008,Math.round(5+q*3+R()*2)]);VAL.LV.push({y:yy,cx:-40-k*2.5,cz:-k*7,R:690*(1-k/(NL+2.2)),H:hh});}}
  const top=VAL.LV[VAL.LV.length-1];
  // ピラミッド：右の赤い遺跡（上が平らで煙突が立つ。赤いのは正面だけ）・左の白っぽい台・奥の段々・街のてっぺんの小さな段々
  VAL.PY=[{x:380,z:90,s:360,h:560,rot:0.0,n:80,tr:0.8,kind:'red'},{x:-560,z:240,s:300,h:300,rot:-0.1,n:70,tr:0.84,kind:'pale'},{x:-300,z:-260,s:165,h:470,rot:0.22,n:40,tr:0.86,kind:'peak'},
    {x:top.cx+10,z:top.cz+5,s:58,h:80,rot:0.05,n:12,tr:0.86,kind:'top',y0:top.y}];
  VAL.TW={x:-215,z:-120,H:860};
  // 煙突 [x,z,太さ,てっぺんの高さ]（太い物は赤い遺跡の平らな上に）
  VAL.CH=[[340,70,13,740],[410,120,11,700],[360,20,9,790],[310,140,8,650],[435,40,7,680],[170,-60,9,660],[120,-120,6,620],[-690,-40,3,250],[-662,-80,2.4,215],[700,-60,3,300],[675,0,2.4,255],[-420,-20,2,330]];
  // 細い柱の塔（山のあちこちに立つ薄赤の柱）[x,z,太さ,高さ]
  VAL.PL=[];for(let i=0;i<16;i++){const a=R()*6.283,r=60+R()*330,x=-60+Math.cos(a)*r*1.1,z=-60+Math.sin(a)*r*0.8;VAL.PL.push([x,z,4+R()*5,40+R()*110]);}
  // 黒煙のかたまり [x,y,z,半径,濃さ]
  VAL.SM=[];{const src=[0,1,2,3,4,5];for(const i of src){const ch=VAL.CH[i];for(let j=0;j<9;j++){const t=j/9;VAL.SM.push([ch[0]+t*t*70+(R()-0.5)*8,ch[3]+8+t*150,ch[1]-t*20+(R()-0.5)*8,ch[2]*0.9+t*40,R()*0.5]);}}
    for(let i=0;i<190;i++){const t=Math.pow(R(),0.7),ch=VAL.CH[src[i%6]],sp=(40+t*260)*(0.4+R()*0.6);VAL.SM.push([ch[0]+40+t*820+(R()-0.5)*sp,ch[3]+140+t*500+(R()-0.4)*sp*0.8,ch[1]-60-t*320+(R()-0.5)*sp,40+t*190*(0.6+R()*0.5),R()]);}}
}
function valL(x,z){const c=VAL.c,dx=x-c.x,dz=z-c.z;return[dx*VAL.A[0]+dz*VAL.A[1],dx*VAL.B[0]+dz*VAL.B[1]];}
function valW(x,y,z){const c=VAL.c;return[c.x+x*VAL.A[0]+z*VAL.B[0],y,c.z+x*VAL.A[1]+z*VAL.B[1]];}
function valFP(t){t=((t%(2*Math.PI))+2*Math.PI)%(2*Math.PI);const f=t/(2*Math.PI)*720,i=Math.min(719,Math.floor(f)),u=f-i;return VAL.FP[i]*(1-u)+VAL.FP[i+1]*u;}
// 街の土台（高さは一定）の下の地面を同じ高さにし、外へ約320mかけて元の地面へ戻す。前は手前で地面が最大27m低く、すその小屋が宙に浮き、土台のふちが崖のように切れて見えた（2026-12-23）
function valGround(x,z,h){const c=VAL.c,l=valL(x,z),d=Math.hypot(l[0],l[1]);if(d>1240)return h;const fp=valFP(Math.atan2(l[1],l[0])),k=1-smooth01((d-fp-12)/320);return k>0?h+(c.h-h)*k:h;}
function valIn(x,z,m){if(typeof VAL==='undefined'||!VAL||!VAL.c||!VAL.FP)return false;const l=valL(x,z);return Math.hypot(l[0],l[1])<valFP(Math.atan2(l[1],l[0]))-(m||0);}
// ふもとのスラム（作者の指示 2026-12-18「街の周囲全体に街の二倍ほどの大きさで広げる。道には置かない」）：街のすそから外へ、街の広さと同じだけ（中心から街の約2倍まで）。道のまわり VSLR m はあける
var VSLR=30;
function valSlumOut(t){return valFP(t)*(1.95+0.1*Math.sin(t*5+1.3)+0.06*Math.sin(t*11+0.4));}
function valSlumIn(x,z){if(typeof VAL==='undefined'||!VAL||!VAL.c||!VAL.FP)return false;const l=valL(x,z),d=Math.hypot(l[0],l[1]),t=Math.atan2(l[1],l[0]);return d>=valFP(t)-5&&d<valSlumOut(t);}
function valSlumHit(x,z){if(!valSlumIn(x,z)||roadDist(x,z)<VSLR)return false;const l=valL(x,z);return Math.hypot(l[0],l[1])>(valRing(),valRingR(Math.atan2(l[1],l[0])))+20&&!VAL.WR.GT.some(g=>{const q=valGateL(g,l[0],l[1]);return Math.abs(q[0])<60&&Math.abs(q[1])<VWL.HW;});}
// 車両が街の中にいたら（前のセーブ・地図で飛んだとき）、すその外へ出す
function valOut(){if(!valOk()||typeof VEH==='undefined')return false;if(!valWallHit(VEH.x,VEH.z,0)&&!valSlumHit(VEH.x,VEH.z))return false;
  // 赤いピラミッドの穴の中（街に入れる所）へ。穴の奥を向く
  const H=valRing().H,w=valW(H[0],0,H[1]-46);VEH.x=w[0];VEH.z=w[2];VEH.h=Math.atan2(-VAL.B[1],-VAL.B[0]);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
// 何段目の上か（-1＝段の外。すそのスラム）
function valLv(x,z){const L=VAL.LV;let k=-1;for(let i=0;i<L.length;i++){const v=L[i],dx=(x-v.cx)/1.08,dz=(z-v.cz)/0.95,t=Math.atan2(dz,dx);let r=v.R;for(const[p,am,f]of v.H)r*=1+am*Math.sin(t*f+p);if(Math.hypot(dx,dz)<r)k=i;else break;}return k;}
function valPyH(P,x,z){const ca=Math.cos(P.rot),sa=Math.sin(P.rot),dx=x-P.x,dz=z-P.z,u=dx*ca+dz*sa,v=-dx*sa+dz*ca,m=Math.max(Math.abs(u),Math.abs(v));if(m>=P.s)return -1;
  return (P.y0||0)+Math.min(Math.floor((1-m/P.s)*P.n),Math.floor(P.n*P.tr))*P.h/P.n;}
function valSurf(x,z){const k=valLv(x,z);let y=k>=0?VAL.LV[k].y:0;for(const P of VAL.PY)y=Math.max(y,valPyH(P,x,z));return y;}
function valaParts(c){const R=rng(9901),Y=c.h,F=[],EMF=[];
  const mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1)),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const box=(x0,y0,z0,x1,y1,z1,col,top)=>{for(const f of boxPart(x0,y0,z0,x1,y1,z1,col,top?{top}:undefined).faces)F.push(f);};
  const obox=(x,z,w,d,an,y0,y1,col,top)=>{const ca=Math.cos(an),sa=Math.sin(an),q=(u,v)=>[x+u*ca-v*sa,z+u*sa+v*ca];
    const c4=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)],ref=[x,(y0+y1)/2,z];
    for(let i=0;i<4;i++){const a=c4[i],b=c4[(i+1)%4];face([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],col,ref);}
    face(c4.map(p=>[p[0],y1,p[1]]),top||col,[x,y0-1,z]);return c4;};
  const cyl=(x,z,r0,r1,y0,y1,n,col,top,em)=>{const ref=[x,(y0+y1)/2,z],fn=em?efc:face;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;
      fn([[x+Math.cos(a0)*r0,y0,z+Math.sin(a0)*r0],[x+Math.cos(a1)*r0,y0,z+Math.sin(a1)*r0],[x+Math.cos(a1)*r1,y1,z+Math.sin(a1)*r1],[x+Math.cos(a0)*r1,y1,z+Math.sin(a0)*r1]],typeof col==='function'?col(i):col,ref);}
    if(top){const t=[];for(let i=0;i<n;i++){const a=i/n*6.2832;t.push([x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1]);}fn(t,top,[x,y1-5,z]);}};
  const ball=(x,y,z,r,col,half,sq,n)=>{n=n||8;const m=half?3:5,b0=half?0:-Math.PI/2,ref=[x,y,z];sq=sq||1;
    const p=(a,b)=>[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r*sq,z+Math.sin(a)*Math.cos(b)*r];
    for(let j=0;j<m;j++){const ba=b0+(Math.PI/2-b0)*j/m,bb=b0+(Math.PI/2-b0)*(j+1)/m,cc=typeof col==='function'?col(ba,j):col;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;
      if(j===m-1)face([p(a0,ba),p(a1,ba),[x,y+r*sq,z]],cc,ref);else face([p(a0,ba),p(a1,ba),p(a1,bb),p(a0,bb)],cc,ref);}}};
  // 窓（外から見える面だけ。ときどき灯り）と扉
  const DARK='#33201a';
  const wins=(c4,y0,y1,x,z,dens,door)=>{const ra=Math.atan2(z,x),ox=Math.cos(ra),oz=Math.sin(ra);let best=-9,bi=0;
    for(let i=0;i<4;i++){const a=c4[i],b=c4[(i+1)%4],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let nx=mx-x,nz=mz-z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;const dp=nx*ox+nz*oz;if(dp>best){best=dp;bi=i;}if(dp<-0.2)continue;
      const ex=b[0]-a[0],ez=b[1]-a[1],L=Math.hypot(ex,ez),ux=ex/L,uz=ez/L,rows=Math.min(5,Math.floor((y1-y0-1.2)/3.4)),cols=Math.min(4,Math.floor(L/3.4));
      for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){if(R()>dens)continue;const s=(q+0.5)/cols*L,yb=y0+1.4+r*3.4,cx=a[0]+ux*s+nx*0.12,cz=a[1]+uz*s+nz*0.12,hw=0.5+R()*0.25,hh=1.2+R()*0.5;
        const pts=[[cx-ux*hw,yb,cz-uz*hw],[cx+ux*hw,yb,cz+uz*hw],[cx+ux*hw,yb+hh,cz+uz*hw],[cx-ux*hw,yb+hh,cz-uz*hw]];
        if(R()<0.06)efc(pts,R()<0.5?'#ffc870':'#ffa850',[x,yb,z]);else face(pts,DARK,[x,yb,z]);}}
    if(door){const a=c4[bi],b=c4[(bi+1)%4],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ex=b[0]-a[0],ez=b[1]-a[1],L=Math.hypot(ex,ez),ux=ex/L,uz=ez/L;let nx=mx-x,nz=mz-z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
      const cx=mx+nx*0.14+ux*(R()-0.5)*L*0.4,cz=mz+nz*0.14+uz*(R()-0.5)*L*0.4;face([[cx-ux*0.8,y0,cz-uz*0.8],[cx+ux*0.8,y0,cz+uz*0.8],[cx+ux*0.8,y0+2.4,cz+uz*0.8],[cx-ux*0.8,y0+2.4,cz-uz*0.8]],'#24160f',[x,y0,z]);}};
  // ================= 遠くの砂と街の床（本当の遠い地面を描く今の仕組みでは出さない。道の上にかぶり、板に見えたため。2026-12-23） =================
  if(typeof landOn==='function'&&landOn()){for(let i=0;i<240;i++)R();/* 家の並びを変えないよう、乱数は同じだけ進める */}else{const CS=25,M=new Map(),G=(i,j)=>{const k=i*4099+j;let v=M.get(k);if(v===undefined){const w=valW(i*CS,0,j*CS);v=groundH(w[0],w[2])-3.5-Y;M.set(k,v);}return v;};
    for(let i=-72;i<72;i++)for(let j=-72;j<72;j++){const x=(i+0.5)*CS,z=(j+0.5)*CS,d=Math.hypot(x,z),fp=valFP(Math.atan2(z,x));if(d<fp-40||d>fp+950)continue;
      const P4=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[a*CS,G(a,b),b*CS]),w=valW(x,0,z),sc=SURF[surfAt(w[0],w[2])]||SURF[1],nn=1.08+0.1*fbm(w[0]/90,w[2]/90,31,2);
      face(P4,sc.col.map(v=>clamp(v*nn,0,255)),[x,P4[0][1]-500,z]);}
    const n=240,fl=[];for(let i=0;i<n;i++){const t=i/n*6.2832,r=valFP(t)-6;fl.push([Math.cos(t)*r,0.05,Math.sin(t)*r]);}face(fl,'#c4a27e',[0,-500,0]);
    // すその吹きだまり（スラムの外側へ砂がなだらかに下がる）
    for(let i=0;i<n;i++){const t0=i/n*6.2832,t1=(i+1)/n*6.2832,r0=valFP(t0),r1=valFP(t1),hb=0.55+0.3*Math.sin(t0*7)+0.2*Math.sin(t0*13),hb1=0.55+0.3*Math.sin(t1*7)+0.2*Math.sin(t1*13);/* 高い砂の壁にしない（すその小屋が埋まり、ふちが切り立って見えた） */
      const P0=[Math.cos(t0)*(r0-6),0.05,Math.sin(t0)*(r0-6)],P1=[Math.cos(t1)*(r1-6),0.05,Math.sin(t1)*(r1-6)],Q0=[Math.cos(t0)*(r0+8),hb,Math.sin(t0)*(r0+8)],Q1=[Math.cos(t1)*(r1+8),hb1,Math.sin(t1)*(r1+8)],
        S0=[Math.cos(t0)*(r0+70),-3.6,Math.sin(t0)*(r0+70)],S1=[Math.cos(t1)*(r1+70),-3.6,Math.sin(t1)*(r1+70)];
      face([P0,P1,Q1,Q0],'#caa880',[0,-200,0]);face([Q0,Q1,S1,S0],mul('#d0ae86',0.96+R()*0.06),[0,-200,0]);}}
  const CAVE=[[206,94,98,2],[30,54,70,1]];
  // ================= 段々の街（土を固めた段の壁と、段の上の平ら） =================
  const LV=VAL.LV,NL=LV.length,WALLC=['#e0907c','#d4826e','#e89c86','#cc7a68','#eca690','#d88c78'];
  const rr=(v,t)=>{let r=v.R;for(const[p,am,f]of v.H)r*=1+am*Math.sin(t*f+p);return r;};
  const rp=(v,t,d)=>{const r=rr(v,t)+(d||0)/1.0;return[v.cx+Math.cos(t)*r*1.08,v.cz+Math.sin(t)*r*0.95];};
  const inPy=(x,z,y)=>{for(const P of VAL.PY){const h=valPyH(P,x,z);if(h>y-1.5&&h>=0)return true;}return false;};
  const KO=[];const occ=(x,z,r)=>{for(const q of KO)if(Math.hypot(x-q[0],z-q[1])<q[2]+r)return true;return false;};
  for(let k=0;k<NL;k++){const v=LV[k],y0=k?LV[k-1].y:0,y1=v.y,M=k<8?130:k<18?90:56,nv=LV[k+1],hW=y1-y0;
    for(let i=0;i<M;i++){const t0=i/M*6.2832,t1=(i+1)/M*6.2832,a=rp(v,t0),b=rp(v,t1),a0=rp(v,t0,3.5),b0=rp(v,t1,3.5),fN=F.length,eN=EMF.length;
      const col=mul(WALLC[(i*7+k*3)%6],0.9+R()*0.16),ref=[v.cx,y0,v.cz];
      face([[a0[0],y0,a0[1]],[b0[0],y0,b0[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],col,ref);
      const ta=nv?rp(nv,t0,3.5):[v.cx,v.cz],tb=nv?rp(nv,t1,3.5):[v.cx,v.cz];face([[a[0],y1,a[1]],[b[0],y1,b[1]],[tb[0],y1,tb[1]],[ta[0],y1,ta[1]]],mul('#b88676',0.93+R()*0.12),[v.cx,y1-50,v.cz]);
      // 壁の上の笠石と、中ほどの目地の帯
      const W=(s,yy,o)=>{const f=(yy-y0)/hW,bx=a0[0]+(b0[0]-a0[0])*s,bz=a0[1]+(b0[1]-a0[1])*s,tx=a[0]+(b[0]-a[0])*s,tz=a[1]+(b[1]-a[1])*s,px=bx+(tx-bx)*f,pz=bz+(tz-bz)*f,nx=px-v.cx,nz=pz-v.cz,nl=Math.hypot(nx,nz)||1;return[px+nx/nl*o,yy,pz+nz/nl*o];};
      face([W(0,y1-1.3,0.7),W(1,y1-1.3,0.7),W(1,y1+0.5,0.7),W(0,y1+0.5,0.7)],mul(col,1.16),ref);
      if(hW>14)face([W(0,y0+hW*0.42,0.35),W(1,y0+hW*0.42,0.35),W(1,y0+hW*0.42+0.9,0.35),W(0,y0+hW*0.42+0.9,0.35)],mul(col,0.8),ref);
      // 洞穴の口・窓・扉・控え壁
      const rnd=R();
      if(rnd<0.075){const w=0.25+R()*0.45,hh=hW*(0.32+R()*0.3),s0=0.5-w/2,pts=[];for(let q=0;q<=8;q++){const ang=q/8*Math.PI;pts.push(W(0.5-Math.cos(ang)*w/2,y0+hh*0.62+Math.sin(ang)*hh*0.38,0.45));}pts.unshift(W(s0+w,y0,0.45));pts.push(W(s0,y0,0.45));
        face(pts,'#1e120d',ref);if(R()<0.3)efc([W(0.5-w*0.12,y0,0.5),W(0.5+w*0.12,y0,0.5),W(0.5+w*0.12,y0+hh*0.25,0.5),W(0.5-w*0.12,y0+hh*0.25,0.5)],'#ff9a48',ref);}
      else if(rnd<0.2){const n2=1+Math.floor(R()*3);for(let q=0;q<n2;q++){const s=0.2+R()*0.6,yy=y0+2+R()*(hW-5);face([W(s-0.03,yy,0.4),W(s+0.03,yy,0.4),W(s+0.03,yy+1.8,0.4),W(s-0.03,yy+1.8,0.4)],R()<0.08?'#ffc070':DARK,ref);}}
      else if(rnd<0.27)face([W(0.45,y0,0.4),W(0.55,y0,0.4),W(0.55,y0+3,0.4),W(0.45,y0+3,0.4)],'#24160f',ref);
      if(R()<0.16){const m=W(0.5,y0,0),nx=m[0]-v.cx,nz=m[2]-v.cz,an=Math.atan2(nz,nx);obox(m[0]+Math.cos(an)*1.5,m[2]+Math.sin(an)*1.5,4.5,3.5,an+Math.PI/2,y0,y1-1.5,mul(col,0.95),mul(col,1.12));}
      if(valInCave(a0,CAVE)||valInCave(b0,CAVE)||valInCave(ta,CAVE)||valInCave(tb,CAVE)||[a0,b0,ta,tb].every(p=>valPyH(VAL.PY[0],p[0],p[1])>y1+8)){F.length=fN;EMF.length=eN;}/* トンネルの中と、赤い遺跡の中に埋まる段は作らない */}
    // 壁沿いの階段（下の段から上の段へ、壁に沿って上る）
    if(k>0){const nf=R()<0.6?1:0;for(let q=0;q<nf;q++){const tc=0.15*Math.PI+R()*0.7*Math.PI+(R()<0.25?Math.PI:0),dir=R()<0.5?1:-1,ns=Math.ceil(hW/1.15),rise=hW/ns,run=1.5;
      const rad=rr(v,tc)*1.0,dt=run/rad,mid=rp(v,tc+dir*dt*ns/2,8);KO.push([mid[0],mid[1],ns*run/2+6]);
      for(let j=0;j<ns;j++){const t=tc+dir*dt*j,p=rp(v,t,6.2),p2=rp(v,t+dir*dt,6.2),an=Math.atan2(p2[1]-p[1],p2[0]-p[0]);
        obox(p[0],p[1],run+0.1,4.6,an,y0,y0+(j+1)*rise,'#b88070','#d8aa94');const po=rp(v,t,9);obox(po[0],po[1],run+0.1,0.6,an,y0,y0+(j+1)*rise+1.1,'#a87262');}}}}
  const VHL=[];hsBegin(c);const VY=Math.atan2(VAL.A[1],VAL.A[0]),VAC=['#5a3a30','#7a4a38','#3f4a50','#8a5a3a','#4a3a34'],vh=(x,z,an,d,w,h,y0,col,sd,raw)=>{if(raw){/* 溝の中の家：床の高さは呼ぶ側が決める */VHL.push([x,z,an,d,w,h,y0]);const p=valW(x,0,z);hsAdd(c,'vala',p[0],Y+y0,p[2],an+VY,d,w,h,Y+y0-1.5,col,VAC[Math.floor(sd*VAC.length)],sd);return;}/* 段のふちからはみ出す家は、奥行きを縮めて内へ寄せ、それでも出る家は下の段から建てる */const C=Math.cos(an),S=Math.sin(an),sf=(u,v)=>valSurf(x+u*C-v*S,z+u*S+v*C);for(let q=0;q<6&&d>5&&Math.min(sf(d/2,-w*0.4),sf(d/2,w*0.4))<y0-1;q++){const e=d*0.14;d-=e;x-=C*e/2;z-=S*e/2;}let lo=y0;for(const a of[-1,1])for(const b of[-1,1])lo=Math.min(lo,sf(a*d/2,b*w/2));if(lo<y0-2){h=Math.min(h+y0-lo,34);y0=lo;}lo=y0;for(const a of[-0.72,0.72])for(const b of[-0.72,0.72])lo=Math.min(lo,sf(a*d,b*w));VHL.push([x,z,an,d,w,h,y0]);const p=valW(x,0,z);hsAdd(c,'vala',p[0],Y+y0,p[2],an+VY,d,w,h,Y+lo-(lo<y0-1?1.5:5),col,VAC[Math.floor(sd*VAC.length)],sd);};
  // 段の壁に張りついた家（壁を隠して、家が積み重なって見えるように）
  {const PAL2=['#f0a28e','#e48e7a','#f6b6a2','#d4806c','#eea08a','#de8c78','#f8c4b0','#f2ae98'];for(let k=0;k<NL;k++){const v=LV[k],y0=k?LV[k-1].y:0,hW=v.y-y0,M=k<8?80:k<18?56:34;
    for(let i=0;i<M;i++){if(R()<0.12)continue;const t=(i+0.5)/M*6.2832,p0=rp(v,t-0.5/M*6.2832,3.5),p1=rp(v,t+0.5/M*6.2832,3.5),L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),an=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
      const w=Math.min(L*(0.55+R()*0.4),26),d=6+R()*7,m=rp(v,t,3.5+d/2-1),nn=Math.atan2(m[1]-v.cz,m[0]-v.cx);const x=m[0]+Math.cos(nn)*(R()*3),z=m[1]+Math.sin(nn)*(R()*3);
      if(inPy(x,z,y0)||occ(x,z,w/2)||valLv(x,z)!==k-1)continue;const hh=hW*(0.45+R()*0.7),col=mul(PAL2[Math.floor(R()*PAL2.length)],0.9+R()*0.15);
      vh(x,z,nn,d,w,hh,y0,col,R());}}
    // 段の上をすき間なく埋める家：壁ぎわの列と、段のふちの列（高さをばらばらにして、段の線を見せない）
    for(let k=0;k<NL;k++){const v=LV[k],y0=k?LV[k-1].y:0,hW=v.y-y0,n=Math.max(14,Math.round(v.R*6.4/12.5));for(const[o,pr]of[[8.5,0.93],[16.5,0.6]])for(let i=0;i<n;i++){if(R()>pr)continue;const t=(i+(o>9?0.5:0)+(R()-0.5)*0.3)/n*6.2832,j=R()*1.6,w=8+R()*6;let d=8+R()*4,m=rp(v,t,o+j);if(valLv(m[0],m[1])!==k-1&&o<9){m=rp(v,t,4.6);d=6.5;if(valLv(m[0],m[1])!==k-1){m=rp(v,t,2.6);d=5.5;}}/* 段の幅がせまい裏側では、壁に寄せて浅い家にする */const x=m[0],z=m[1];if(inPy(x,z,y0)||occ(x,z,w/2)||(valLv(x,z)!==k-1&&o>9))continue;const u=R(),hh=o>9?3.4+R()*5.5:hW*(u<0.2?1.25+R()*0.35:0.5+R()*0.6);vh(x,z,Math.atan2(z-v.cz,x-v.cx)+(R()-0.5)*0.25,d,w,hh,y0,mul(PAL2[Math.floor(R()*PAL2.length)],0.84+R()*0.22),R());}}}
  // ================= ピラミッド（段々。赤い大きな遺跡には長い階段と洞穴） =================
  // トンネルの口：[横の真ん中・幅・高さ・面]。作者の指示 2026-12-23「黒い部分はトンネル内側として捉えて、大きな開口部に」
  const pyr=(P)=>{const ca=Math.cos(P.rot),sa=Math.sin(P.rot),y00=P.y0||0,Wp=(u,y,v)=>[P.x+u*ca-v*sa,y00+y,P.z+u*sa+v*ca],n=P.n,top=Math.floor(n*P.tr),dh=P.h/n;
    const GV=P.GV=valGouge(P,P.kind==='red'?CAVE:[],rng(6133+Math.round(P.s))),base={red:['#b8968e','#c4a098','#ec3430','#c8988e'],pale:['#e4c8a4','#dcbc98','#f0d8b6','#f4e0c2'],peak:['#c07868','#cc8474','#dc9482','#d08a78'],top:['#b45c50','#c06a5c','#cc6e5e','#c46858']}[P.kind];
    for(let k=0;k<top;k++){const s0=P.s*(1-k/n),s1=P.s*(1-(k+1)/n),y0=k*dh,y1=(k+1)*dh,band=(k%7===0)?(P.kind==='pale'?0.94:0.82):1;
      const C=[[-1,-1],[1,-1],[1,1],[-1,1]];
      for(let i=0;i<4;i++){const nseg=Math.max(1,Math.round(2*s0/(P.kind==='pale'?18:k<top*0.6?17:45)));let FS=Array.from({length:nseg+1},(_,g)=>g/nseg);
        /* トンネルの口の所は、壁も段の上も作らない（ほんとうに開いた穴にする） */const cut=P.kind==='red'?CAVE.filter(q=>q[3]===i).map(q=>{const w=valCaveW(q,(y0+y1)/2),t=u=>i===2?0.5-u/(2*s0):0.5-u/(2*s0);return w>1?[t(q[0]+w),t(q[0]-w)]:null;}).filter(Boolean):[];/* えぐれた溝（valGouge）も同じく開けておく */for(const q of GV)if(q.fi===(i+0)&&k>=q.k0&&k<q.k1){const e=q.at(k),f=t=>0.5+t/(2*s0);const a=[f(e[0]),f(e[1])].sort((x,y)=>x-y);cut.push(a);}if(cut.length)FS=FS.concat(...cut).sort((a,b)=>a-b);
        for(let g=0;g+1<FS.length;g++){const f0=FS[g],f1=FS[g+1],A=C[i],B=C[(i+1)%4];if(f1-f0<1e-6||cut.some(q=>(f0+f1)/2>q[0]&&(f0+f1)/2<q[1]))continue;
        const e=(f,s)=>[(A[0]+(B[0]-A[0])*f)*s,(A[1]+(B[1]-A[1])*f)*s];const p0=e(f0,s0),p1=e(f1,s0),q0=e(f0,s1),q1=e(f1,s1);
        let col=mul(base[i],band*(0.9+R()*0.16));if(P.kind==='pale'){const gr=Math.sin((f0+g)*17.3+i*5)*0.5+0.5;col=mul(col,0.86+0.16*gr);}if(P.kind==='red'&&i===2&&R()<0.1)col=mul('#d86a58',0.95+R()*0.1);
        face([Wp(p0[0],y0,p0[1]),Wp(p1[0],y0,p1[1]),Wp(p1[0],y1,p1[1]),Wp(p0[0],y1,p0[1])],col,Wp(0,y0,0));
        face([Wp(p0[0],y1,p0[1]),Wp(p1[0],y1,p1[1]),Wp(q1[0],y1,q1[1]),Wp(q0[0],y1,q0[1])],mul(col,1.14),Wp(0,y1-50,0));}}}
    const st=P.s*(1-top/n);face([Wp(-st,top*dh,-st),Wp(st,top*dh,-st),Wp(st,top*dh,st),Wp(-st,top*dh,st)],mul(base[2],1.1),Wp(0,top*dh-50,0));
    return{Wp,top,dh,ca,sa};};
  const PYR=VAL.PY.map(P=>pyr(P));
  // 壁の作り込みは js/town-walls.js
  VAL.PY.forEach((P,i)=>valWall(P,PYR[i],{R:rng(7717+i*31),face,efc,mul,vh,cave:P.kind==='red'?CAVE:[]}));
  {const P=VAL.PY[0],G=PYR[0],n=P.n,dh=G.dh;
    // 長い階段（3本。段ごとに3つの小さな段と、両側の手すり壁）
    for(const[u0,w,kTop]of[[-150,20,G.top],[-20,16,G.top-6],[120,22,G.top]]){for(let k=0;k<kTop;k++){const s0=P.s*(1-k/n),s1=P.s*(1-(k+1)/n),dv=s0-s1,y0=(P.y0||0)+k*dh;
      for(let j=0;j<3;j++){const vmin=s1-0.6,vmax=s0-j*dv/3+0.5,yh=y0+(j+1)*dh/3+0.25,cc=G.Wp(u0,0,(vmin+vmax)/2);obox(cc[0],cc[2],w,vmax-vmin,P.rot,y0-0.5,yh,'#c8403a','#f2786a');}
      for(const sd of[-1,1]){const cc=G.Wp(u0+sd*(w/2+0.8),0,(s0+s1)/2);obox(cc[0],cc[2],1.6,dv+0.9,P.rot,y0-0.5,y0+dh+1.8,'#6e1e1a','#9a3a32');}}}
    // トンネル（js/town-walls.js の valTunnel）
    CAVE.forEach((q,i)=>valTunnel(P,G,{R:rng(4177+i*53),face,efc,mul,mix},q));
    // 右の崩れた所のがれき
    for(let q=0;q<70;q++){const k=Math.floor(R()*n*0.5),s1=P.s*(1-(k+1)/n),v=(R()*2-1)*s1,cc=G.Wp(s1+R()*6,0,v),sz=2+R()*7;obox(cc[0],cc[2],sz,sz*(0.6+R()*0.6),R()*3,(k+1)*dh-1,(k+1)*dh+sz*0.6,mul('#b07264',0.85+R()*0.2));}}
  // ================= 家（段の上はぎっしり、すそはスラム） =================
  const PAL=['#f0a28e','#e48e7a','#f6b6a2','#d4806c','#eea08a','#de8c78','#f8c4b0','#c87462','#f2ae98','#d88a76'],SPAL=['#d0907c','#c4826e','#dca08a','#b8786a','#e0a892','#c88c78','#d89a86'];
  const TW=VAL.TW;KO.push([TW.x,TW.z,48]);for(const ch of VAL.CH)KO.push([ch[0],ch[1],ch[2]+5]);for(const p of VAL.PL)KO.push([p[0],p[1],p[2]+4]);
  for(let gx=-850;gx<850;gx+=10)for(let gz=-750;gz<750;gz+=10){const x=gx+(R()-0.5)*5,z=gz+(R()-0.5)*5,d=Math.hypot(x,z),ra=Math.atan2(z,x),fp=valFP(ra);if(d>fp-10)continue;
    const k=valLv(x,z);
    if(k<0)continue; // すそは下の lotRows で並べる
    const y0=LV[k].y,big=k>=5&&R()<0.1,w=big?9+R()*7:8+R()*(k>8?13:11),dd=big?9+R()*6:8+R()*9,an=ra+(R()-0.5)*0.5;
    let ok=true;const ca=Math.cos(an),sa=Math.sin(an);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const px=x+(u*(w/2+1.5))*ca-(v*(dd/2+1.5))*sa,pz=z+(u*(w/2+1.5))*sa+(v*(dd/2+1.5))*ca;if(valLv(px,pz)!==k||inPy(px,pz,y0)){ok=false;break;}}
    if(!ok||inPy(x,z,y0)||occ(x,z,Math.max(w,dd)/2)||R()<0.04)continue;
    const st=big?6+Math.floor(R()*6):2+Math.floor(R()*4),hh=st*3.4+R()*1.4,col=mul(PAL[Math.floor(R()*PAL.length)],0.92+R()*0.14);
    vh(x,z,an,w,dd,hh,y0,col,R());}
  // 段の上の家どうしを、渡り廊下・橋・ダクト・配管でつなぐ（js/town-walls.js）
  valLink(VHL,{R:rng(5309),face,efc,mul,cave:CAVE});
  // すそのスラム：段の壁に沿った通り（手前に広い通り）
  {const rows=[];for(let r=150;r<880;r+=22)rows.push([r,r*6.2832]);const fr=(x,z,q)=>{const d=Math.hypot(x,z);return d<valFP(Math.atan2(z,x))-9&&valLv(x,z)<0&&!(Math.abs(x+6)<12+q&&z>150)&&!inPy(x,z,1)&&!occ(x,z,q);},G=()=>Y;
    const L=lotRows({c,w:(x,z)=>{const p=valW(x,0,z);return[p[0],p[2]];},G,R,rows,map:(s,t,t0)=>{const x=Math.cos(s/t0)*t,z=Math.sin(s/t0)*t;return[x+12*fbm(x/90,z/90,71,2),z+12*fbm(x/90+7,z/90,73,2)];},lane:5,dep:[4.4,7],wid:[4.6,8],back:5.5,cross:40,alley:4.5,att:0.6,keep:(x,z)=>lotClump(x,z,60,75)<0.74,ok:(x,z,q)=>fr(x,z,q)&&!valClear(x,z)&&valLv(x+q,z)<0&&valLv(x-q,z)<0&&valLv(x,z+q)<0&&valLv(x,z-q)<0});
    for(const[x,z,an,d,w,r]of L.H){const p=valW(x,0,z);hsAdd(c,'slum',p[0],Y,p[2],an+VY,d,w,2.6+r*3.4,Y-5,mul(SPAL[Math.floor(R()*SPAL.length)],0.92+R()*0.14),VAC[Math.floor(R()*VAC.length)],R());}
    for(const p of L.P){const q=valW(p[0],0,p[1]);ydPut(c,ydRole('slum',p),q[0],q[2],p[2]+VY,p[4],'#c4826e',VAC[Math.floor(p[5]*77)%VAC.length],p[5],{G});}}
  // ================= 白い塔（縦の筋とラッパのように開いた先） =================
  // ================= ふもとのスラム（街のまわり全体に、街の約2倍の広さまで。道はあける） =================
  {const GH=(x,z)=>{const w=valW(x,0,z);return groundH(w[0],w[2])-3.5-Y;},CL=['#c89a86','#b88874','#d4a892','#a87a68','#c08e7a','#9c8070','#b49484','#8e7464'],RF=['#8c867a','#7a6e62','#a0907c','#6e665c','#b08a74','#94582e','#5e6670'];
    // 街を囲む輪の通りに沿って、小屋・庭・塀をかたまりで並べる（js/town-lots.js の lotRows）
    let nh=0;const rows=[];for(let r=260;r<1800;r+=25)rows.push([r,r*6.2832]);const wp=(x,z)=>[x+26*fbm(x/150,z/150,79,2),z+26*fbm(x/150+9,z/150,81,2)],sl=(x,z)=>{const d=Math.hypot(x,z),t=Math.atan2(z,x),fp=valFP(t),so=valSlumOut(t);return d<fp+9||d>so?-1:(d-fp)/(so-fp);};
    const L=lotRows({c,w:(x,z)=>{const p=valW(x,0,z);return[p[0],p[2]];},R,rows,map:(s,t,t0)=>wp(Math.cos(s/t0)*t,Math.sin(s/t0)*t),lane:5.5,dep:[4.4,7],wid:[4.6,8],back:7,cross:46,alley:5,att:0.5,keep:(x,z)=>{const u=sl(x,z);return u>=0&&0.53*(1-Math.pow(u,3))>lotClump(x,z,75,83);},ok:(x,z)=>{if(valClear(x,z))return false;const w=valW(x,0,z);return roadDist(w[0],w[2])>=VSLR;}});
    for(const[x,z,an,d,w,r]of L.H){const w0=valW(x,0,z),u=sl(x,z);nh++;hsSeat(c,'slum',w0[0],w0[2],an+VY,d,w,2.6+r*(u<0.35?4.5:2.2),mul(CL[Math.floor(R()*CL.length)],0.9+R()*0.16),RF[Math.floor(R()*RF.length)],R(),{dp:7,fr:1});}
    for(const p of L.P){const w0=valW(p[0],0,p[1]);if(sl(p[0],p[1])<0)continue;if(p[3]==='yard'&&p[5]>0.95){hsTree(c,R()<0.5?5:4,w0[0],w0[2],0.8+R()*0.5,R(),{dp:6});continue;}ydPut(c,ydRole('slum',p),w0[0],w0[2],p[2]+VY,p[4],CL[Math.floor(p[5]*77)%CL.length],RF[Math.floor(p[5]*91)%RF.length],p[5]);}
    hsEnd(c);    VAL.slum=nh;}
  VAL.wn=valWallParts({R:rng(20261224),face,efc});
  const TWF0=F.length;{const H=TW.H,NS=24,prof=y=>{const t=y/H;return t<0.78?38-7*t:32.5+13*Math.pow((t-0.78)/0.22,1.6);},YS=[];for(let y=0;y<0.78*H;y+=30)YS.push(y);for(let y=0.78*H;y<=H+0.1;y+=H*0.022)YS.push(y);
    for(let j=0;j+1<YS.length;j++){const ya=YS[j],yb=YS[j+1],ra=prof(ya),rb=prof(yb);for(let i=0;i<NS;i++){const a0=i/NS*6.2832,a1=(i+1)/NS*6.2832,fa=i%2?0.94:1,fb=(i+1)%2?0.94:1;
      face([[TW.x+Math.cos(a0)*ra*fa,ya,TW.z+Math.sin(a0)*ra*fa],[TW.x+Math.cos(a1)*ra*fb,ya,TW.z+Math.sin(a1)*ra*fb],[TW.x+Math.cos(a1)*rb*fb,yb,TW.z+Math.sin(a1)*rb*fb],[TW.x+Math.cos(a0)*rb*fa,yb,TW.z+Math.sin(a0)*rb*fa]],i%2?'#d8d0c4':'#f2ede4',[TW.x,(ya+yb)/2,TW.z]);}}
    cyl(TW.x,TW.z,45.6,46.2,H-1.5,H+0.6,NS,'#e6dfd4','#e6dfd4');const dk=[];for(let i=0;i<NS;i++){const a=i/NS*6.2832;dk.push([TW.x+Math.cos(a)*42,H-5,TW.z+Math.sin(a)*42]);}face(dk,'#3a3430',[TW.x,H-50,TW.z]);
    for(const yb of[0.42,0.62]){const y=yb*H,r=prof(y);cyl(TW.x,TW.z,r*1.22,r*1.22,y,y+2.2,NS,'#cfc6b8','#ded6ca');cyl(TW.x,TW.z,r*1.2,r*1.2,y+2.2,y+3.4,NS,'#8a8278');}
    for(let q=0;q<120;q++){const y=240+R()*(H*0.95-240),a=R()*6.2832,r=prof(y)+0.25,ux=-Math.sin(a),uz=Math.cos(a),cx=TW.x+Math.cos(a)*r,cz=TW.z+Math.sin(a)*r;
      const pts=[[cx-ux*0.7,y,cz-uz*0.7],[cx+ux*0.7,y,cz+uz*0.7],[cx+ux*0.7,y+2,cz+uz*0.7],[cx-ux*0.7,y+2,cz-uz*0.7]];if(R()<0.1)efc(pts,'#ffd080',[TW.x,y,TW.z]);else face(pts,'#4a4440',[TW.x,y,TW.z]);}}
  const TWF=F.splice(TWF0);
  // ================= 細い柱の塔（薄赤。上に輪と小さな屋根） =================
  for(const[x,z,r,hh]of VAL.PL){const yb=valSurf(x,z)-2,yt=yb+hh;cyl(x,z,r,r*0.92,yb,yt,10,i=>i%2?'#d89684':'#e4a694');cyl(x,z,r*1.25,r*1.25,yt,yt+2.5,10,'#c4806e','#cc8a78');cyl(x,z,r*0.7,r*0.5,yt+2.5,yt+6,10,'#b87464','#b87464');
    for(let y=yb+18;y<yt-6;y+=22)cyl(x,z,r*1.06,r*1.06,y,y+1.2,10,'#c4806e');for(let q=0;q<4;q++){const y=yb+10+R()*(hh-16),a=R()*6.283;face([[x+Math.cos(a)*r*1.01-Math.sin(a)*0.5,y,z+Math.sin(a)*r*1.01+Math.cos(a)*0.5],[x+Math.cos(a)*r*1.01+Math.sin(a)*0.5,y,z+Math.sin(a)*r*1.01-Math.cos(a)*0.5],[x+Math.cos(a)*r*1.01+Math.sin(a)*0.5,y+1.8,z+Math.sin(a)*r*1.01-Math.cos(a)*0.5],[x+Math.cos(a)*r*1.01-Math.sin(a)*0.5,y+1.8,z+Math.sin(a)*r*1.01+Math.cos(a)*0.5]],DARK,[x,y,z]);}}
  // ================= 煙突（帯・すす・てっぺんの火）と、細い鉄の柱 =================
  for(const[x,z,r,yt]of VAL.CH){const yb=valSurf(x,z)-3;if(r<4){cyl(x,z,r,r*0.7,yb,yt,6,'#6a5a50');for(let y=yb+30;y<yt-5;y+=36)box(x-r*3,y,z-0.3,x+r*3,y+0.8,z+0.3,'#5a4a40');efc([[x-0.8,yt,z-0.8],[x+0.8,yt,z-0.8],[x+0.8,yt+1.6,z-0.8],[x-0.8,yt+1.6,z-0.8]],'#ff5040',[x,yt,z+5]);continue;}
    const C=i=>i%3===0?'#a8645a':'#b87264';cyl(x,z,r,r*0.86,yb,yt-18,14,C);cyl(x,z,r*0.86,r*0.86,yt-18,yt,14,'#3a2e2a');cyl(x,z,r*0.98,r*0.98,yt,yt+1.6,14,'#2a201c','#140c0a');
    for(let y=yb+24;y<yt-20;y+=26){const rk=r*(1-(y-yb)/(yt-yb)*0.14);cyl(x,z,rk*1.06,rk*1.06,y,y+1.8,14,'#8a4e44','#9a5a4e');}
    if(r>=8){const y=yb+(yt-yb)*0.58,rk=r*0.92;cyl(x,z,rk*1.45,rk*1.45,y,y+1.2,14,'#6a5048','#7a6058');for(let i=0;i<14;i++){const a=i/14*6.2832;box(x+Math.cos(a)*rk*1.42-0.12,y+1.2,z+Math.sin(a)*rk*1.42-0.12,x+Math.cos(a)*rk*1.42+0.12,y+2.4,z+Math.sin(a)*rk*1.42+0.12,'#4a3a32');}
      box(x-0.6,yb,z+r*0.95,x+0.6,yt-18,z+r*1.02+0.5,'#4a3a32');}
    const em=[];for(let i=0;i<14;i++){const a=i/14*6.2832;em.push([x+Math.cos(a)*r*0.8,yt-0.8,z+Math.sin(a)*r*0.8]);}efc(em,'#ff7030',[x,yt-20,z]);}
  // ================= 黒煙（煙突から右上へ流れる大きなかたまり。ところどころ火の粉） =================
  const SMF0=F.length;for(const[x,y,z,r,e]of VAL.SM){const hy=clamp((y-500)/700,0,1),base=mix(mix('#57524f','#8a847f',e*0.8),'#9a928c',hy*0.4);ball(x,y,z,r,(b,j)=>mix(base,mix('#c8c2bc','#f2eee8',hy),0.15+Math.max(0,Math.sin(b))*0.7+(j===4?0.1:0)),false,0.8,9);}const SMF=F.splice(SMF0),SPK0=EMF.length;for(const q of SMF)q.air=1; /* air＝宙にあるのが正しい物（煙・火の粉・浮いた輪）。js/seat.js の検査から外す */
  for(let q=0;q<90;q++){const s=VAL.SM[Math.floor(R()*VAL.SM.length)],x=s[0]+(R()-0.5)*s[3]*1.6,y=s[1]-s[3]*0.5+(R()-0.5)*s[3],z=s[2]+(R()-0.5)*s[3]*1.6+s[3]*0.9,sz=0.8+R()*1.6;efc([[x-sz,y,z],[x+sz,y,z],[x+sz,y+sz*2,z],[x-sz,y+sz*2,z]],R()<0.5?'#ffb050':'#ff8030',[x,y,z-10]);}
  for(let i=SPK0;i<EMF.length;i++)EMF[i].air=1;
  // ================= 世界の向きに回して、形に分ける =================
  const A=VAL.A,B=VAL.B,T=f=>{f.v=f.v.map(p=>valW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=valW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  F.forEach(T);EMF.forEach(T);TWF.forEach(T);SMF.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(EMF,{em:1,glow:0.35});chunk(TWF,{em:1});chunk(SMF,{em:1});VAL.tris=F.concat(EMF,TWF,SMF).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 霧の先のヴァラの影（ピラミッド・段々の山・塔・煙突・黒煙）
function valSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(typeof VAL==='undefined'||!VAL||!VAL.c||!VAL.LV)return;const vc=VAL.c,dd=Math.hypot(vc.x-wx,vc.z-wz);if(dd<=vc.r+(vc.far||1500)-30||dd>30000)return;
  const pr=(x,y,z)=>{const p=valW(x,y+vc.h,z),ddx=p[0]-wx,ddz=p[2]-wz,qz=ddx*fx+ddz*fz;if(qz<20)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(p[1],qz),qz];};
  const m=clamp(0.12+(dd-500)/12000+wk*0.6,0,0.9),L=Math.max(0.25,lt),cl=(r,g,b,mm)=>rgb(lerp3([r*L,g*L,b*L],HAZE,mm===undefined?m:mm));
  const poly=(pts,cc)=>{const q=[];for(const p of pts){const v=pr(p[0],p[1],p[2]);if(!v)return;q.push(v);}c.fillStyle=cc;c.beginPath();q.forEach((v,j)=>j?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill();};
  const pyS=(P,cc)=>{const ca=Math.cos(P.rot),sa=Math.sin(P.rot),y0=P.y0||0,st=P.s*(1-P.tr),T=[P.x,y0+P.h*P.tr,P.z];const C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[P.x+(u*ca-v*sa)*P.s,y0,P.z+(u*sa+v*ca)*P.s]);for(let i=0;i<4;i++)poly([C[i],C[(i+1)%4],T],cc);};
  pyS(VAL.PY[2],cl(200,110,96));pyS(VAL.PY[1],cl(226,204,176));
  for(const k of[0,5,10,15,20,25,29]){const v=VAL.LV[k],N=36,P=[];for(let i=0;i<N;i++){const t=i/N*6.2832;let r=v.R;for(const[p,am,f]of v.H)r*=1+am*Math.sin(t*f+p);P.push([v.cx+Math.cos(t)*r*1.08,v.cz+Math.sin(t)*r*0.95]);}
    const cc=cl(196-k*2,140-k*2,124-k*2);for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N];poly([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],v.y,b[1]],[a[0],v.y,a[1]]],cc);}poly(P.map(p=>[p[0],v.y,p[1]]),cc);}
  pyS(VAL.PY[0],cl(190,66,56));pyS(VAL.PY[3],cl(196,104,90));
  const pole=(x,z,r,y0,y1,cc)=>{const a=pr(x,y0,z),b=pr(x,y1,z);if(!a||!b)return;const w=Math.max(0.6,focal*r/a[2]);c.fillStyle=cc;c.fillRect(a[0]-w,b[1],w*2,a[1]-b[1]);};
  pole(VAL.TW.x,VAL.TW.z,34,0,VAL.TW.H,cl(236,230,220));{const a=pr(VAL.TW.x,VAL.TW.H,VAL.TW.z);if(a){const w=focal*46/a[2];c.fillStyle=cl(236,230,220);c.fillRect(a[0]-w,a[1],w*2,Math.max(1,w*0.8));}}
  for(const[x,z,r,yt]of VAL.CH)pole(x,z,r,valSurf(x,z),yt,cl(170,100,88));
  const ms=m*0.75;for(const[x,y,z,r,e]of VAL.SM){const a=pr(x,y,z);if(!a)continue;const rad=focal*r/a[2];if(rad<0.6)continue;c.fillStyle=cl(110+e*40,106+e*38,102+e*36,ms);c.beginPath();c.ellipse(a[0],a[1],rad,rad*0.8,0,0,6.2832);c.fill();}}
// 屋上の空いた所（下の段と上の段がずれていればその隙間、なければ端）
function sxF(a0,a1,b0,b1){const l=b0-a0,r=a1-b1;if(l>=r&&l>1.5)return[a0+0.3,Math.max(1,l-0.6)];if(r>1.5)return[b1+0.3,Math.max(1,r-0.6)];return[a0+0.3,Math.max(1,(a1-a0)*0.4)];}
// ================= ガルナの街（作者が送った絵 2026-12-18「街のイラストを再現。地形は今のものをいかす」） =================
// 古代の兵器がえぐった切り通しの谷（今の地形のまま）の底と段に、白い箱の家がぎっしり。奥の割れ目へ上り、右の斜面の棚にも家。両側は縦の筋の崖、奥に雪の峰
function garL(x,z){const c=GRN.c,dx=x-c.x,dz=z-c.z;return[dx*GRN.A[0]+dz*GRN.A[1],dx*GRN.B[0]+dz*GRN.B[1]];} // u＝谷の奥へ、v＝横
function garW(u,y,v){const c=GRN.c;return[c.x+u*GRN.A[0]+v*GRN.B[0],y,c.z+u*GRN.A[1]+v*GRN.B[1]];}
function garGH(u,v){const p=garW(u,0,v);return groundH(p[0],p[2]);}
function garInit(){const c=MAP.cities.find(q=>q.name==='ガルナ');GRN.c=c;GRN.HS=null;GRN.occ=null;if(!c)return;c.far=2300;c.edge=1;
  GRN.A=[Math.cos(CRT.gouge),Math.sin(CRT.gouge)];GRN.B=[-Math.sin(CRT.gouge),Math.cos(CRT.gouge)];}
// 街の中の高さの差と家の集まり（作者の指示 2026-12-18「家の集積をまばらな所と密な所で偏りを」「街の中の高さの格差をもっと大きく」）
// 絵のように、家の塊ごとに土の段の上に乗せる（手前は低く、左の棚・右の岩棚・奥の割れ目ほど高い）。塊の間は家のない土の斜面
var GBLOB=[[-120,-190,175,200,0,1],[-70,230,150,150,10,0.9],[150,-330,230,175,58,1],[330,40,210,190,30,0.95],[520,385,170,110,100,0.8],[690,-50,180,150,72,1],[960,0,270,135,135,1],[1210,30,150,110,195,0.9],[560,-480,115,90,125,0.7],[250,330,110,90,52,0.6]];
var GLG={U0:-560,V0:-760,S:10,NU:200,NV:153,L:null,D:null};
function garLiftInit(){if(GLG.L)return;const g=GLG,L=new Float32Array(g.NU*g.NV),D=new Float32Array(g.NU*g.NV);
  for(let i=0;i<g.NU;i++)for(let j=0;j<g.NV;j++){const u=g.U0+i*g.S,v=g.V0+j*g.S,w=garW(u,0,v),n1=fbm(u/70,v/70,541,3)*0.16,n2=fbm(u/160,v/160,547,2);let lf=0,dn=0;
    for(const[bu,bv,ru,rv,h,dd]of GBLOB){const e=Math.hypot((u-bu)/ru,(v-bv)/rv)+n1;if(e<1.15)dn=Math.max(dn,dd*smooth01((1.08-e)/0.35));if(e<1)lf=Math.max(lf,h*(0.5*smooth01((1-e)/0.1)+0.5*smooth01((1-e)/0.7)));}
    // 奥の割れ目は上るほど高く（u 600 から先）
    if(u>600&&Math.abs(v)<260)lf=Math.max(lf,(u-600)*0.24*smooth01((260-Math.abs(v))/90));
    const rd=roadDist(w[0],w[2]);lf*=smooth01((rd-16)/28);L[i*g.NV+j]=lf;D[i*g.NV+j]=Math.max(0.04,dn*(0.9+n2*0.35));}
  g.L=L;g.D=D;}
function garGrid(A,u,v){const g=GLG,x=(u-g.U0)/g.S,y=(v-g.V0)/g.S;if(x<0||y<0||x>=g.NU-1||y>=g.NV-1)return A===GLG.D?0.05:0;const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,k=i*g.NV+j;
  return(A[k]*(1-fx)+A[k+g.NV]*fx)*(1-fy)+(A[k+1]*(1-fx)+A[k+g.NV+1]*fx)*fy;}
function garLift(u,v){garLiftInit();return garGrid(GLG.L,u,v);}
function garTH(u,v){return garGH(u,v)+garLift(u,v);} // 街の形の高さ（土の段を足した高さ）
// 家の並び（地面の高さが要るので、初めて要るときに作る）
function garHouses(){if(GRN.HS||!GRN.c)return;const c=GRN.c;garLiftInit();
  const R=rng(7717),HS=[],occ=new Set(),CL=['#f4d8a6','#eccf9c','#f8e4bc','#e4c48e','#f2d6a2','#fae8c4','#dcba84'],AC=['#c83a2e','#e0a828','#6a9a48','#3a6aa8','#d8742a','#d0607a','#4a8a9a'];
  for(let u=-230;u<1250;u+=8.5)for(let v=-640;v<640;v+=8.5){const uu=u+(R()-0.5)*4,vv=v+(R()-0.5)*4,w=garW(uu,0,vv),r=crtR(w[0],w[2]),gk=gougeK(Math.atan2(w[2]-CRT.cz,w[0]-CRT.cx),r);
    const r1=R(),r2=R();if(gk<0.04)continue;
    if(roadDist(w[0],w[2])<25)continue;
    const h0=groundH(w[0],w[2]),rel=h0-c.h;if(rel>360)continue;
    const sl=Math.hypot(garTH(uu+5,vv)-garTH(uu-5,vv),garTH(uu,vv+5)-garTH(uu,vv-5))/10;
    const pk=sl<0.3?0.95:sl<0.7?0.75:sl<1.2&&rel<230?0.45:sl<1.8&&rel<150?0.22:0;const dn=garGrid(GLG.D,uu,vv);
    if(r1>pk*dn*1.35)continue;
    // 段々（絵：家は土の段の上に積み重なって奥へ上る。段の前のふちは土のまま）
    const lift=0;
    const big=dn>0.6&&R()<0.06,ww=big?9+r2*7:4.5+r2*6,dd=big?8+R()*6:4.5+R()*5,an=(R()-0.5)*0.3,st=big?3+Math.floor(R()*4):1+Math.floor(R()*(1.4+dn*2.4));
    const ca=Math.cos(an),sa=Math.sin(an),cor=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]].map(([a,b])=>[uu+a*ca-b*sa,vv+a*sa+b*ca]);
    let lo=1e9,hi=-1e9;for(const[a,b]of cor){const g=garTH(a,b);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>42)continue;
    const y0=lo-1.5-c.h,y1=hi-c.h+lift+st*3.1+0.4;
    HS.push([uu,vv,dd,ww,an,y0,y1,CL[Math.floor(R()*CL.length)],R()<0.2?AC[Math.floor(R()*AC.length)]:null,R()<0.025?8+R()*16:0,R(),lift?lo-c.h+lift:0]);
    for(const[a,b]of cor.concat([[uu,vv]]))occ.add(Math.floor(a/8)+','+Math.floor(b/8));}
  // 土の段の上も車両では上れない
  for(let u=GLG.U0;u<GLG.U0+GLG.NU*GLG.S;u+=8)for(let v=GLG.V0;v<GLG.V0+GLG.NV*GLG.S;v+=8)if(garLift(u+4,v+4)>3)occ.add(Math.floor((u+4)/8)+','+Math.floor((v+4)/8));
  GRN.HS=HS;GRN.occ=occ;}
function garHit(x,z){if(!GRN.c)return false;const l0=garL(x,z);if(l0[0]<-700||l0[0]>1700||Math.abs(l0[1])>900)return false;garHouses();const l=garL(x,z);return GRN.occ.has(Math.floor(l[0]/8)+','+Math.floor(l[1]/8));}
function garOut(){if(!GRN.c||typeof VEH==='undefined')return false;if(!garHit(VEH.x,VEH.z))return false;
  const p=garW(-320,0,0);VEH.x=p[0];VEH.z=p[2];VEH.h=Math.atan2(GRN.c.z-VEH.z,GRN.c.x-VEH.x);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function garaParts(c){garHouses();const R=rng(4401),Y=c.h,F=[],EMF=[];
  const mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1)),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  // ================= 谷の地形（今の地形の高さのまま。崖には縦の筋、高い所は雪） =================
  {const S=15,U0=-1300,V0=-1500,NU=201,NV=201,HG=new Float32Array(NU*NV),P=[],LF=new Float32Array(NU*NV); /* 土の段のない所（nl）は、本物の地面（land.js）が細かく描くので、trimGround で外す */
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)LF[i*NV+j]=garLift(U0+i*S,V0+j*S);
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)HG[i*NV+j]=garTH(U0+i*S,V0+j*S)-Y-2.5;
    const hg=(i,j)=>HG[clamp(i,0,NU-1)*NV+clamp(j,0,NV-1)];
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const u=U0+i*S,v=V0+j*S,h=hg(i,j),gu=(hg(i+1,j)-hg(i-1,j))/(2*S),gv=(hg(i,j+1)-hg(i,j-1))/(2*S),sl=Math.hypot(gu,gv);
      let du=0,dv=0,rb=0;let rl=0;for(const[a2,b2]of[[3,0],[-3,0],[0,3],[0,-3]])rl=Math.max(rl,Math.abs(hg(i+a2,j+b2)-h)); // 低い崖（道の両側）には縦の筋の張り出しを付けない
      if(sl>0.6&&rl>1e9){const s=Math.abs(gv)>Math.abs(gu)?u:v,k=Math.min(1,(sl-0.6)/0.6)*Math.min(1,(rl-45)/40);rb=Math.pow(0.5+0.5*Math.sin(s/19+fbm(s/80,h/120,61,2)*4),2)*k;const amp=rb*18;du=-gu/sl*amp;dv=-gv/sl*amp;}
      P.push([u+du,h+(R()-0.5)*2-Math.min(8,sl*5),v+dv,sl,rb]);} // 斜面ほど少し下げて、近くの本物の地面から突き出さないように
    const pp=(i,j)=>P[i*NV+j];
    const col=(a,b,cc)=>{const sl=(a[3]+b[3]+cc[3])/3,rb=(a[4]+b[4]+cc[4])/3,y=(a[1]+b[1]+cc[1])/3;
      let k=sl<0.35?mix('#c68c60','#d09868',R()):sl<0.7?mix('#c4825a','#b8744e',R()):mix('#8a4c32','#e8aa7a',rb*0.85+R()*0.15);
      if(sl>0.5&&R()<0.07)k=mul(k,0.62);
      if(y>420)k=mix(k,'#ece6ee',clamp((y-420)/90,0,1)*(sl>1.4?0.55:1));
      return mul(k,0.95+R()*0.1);};
    for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const a=pp(i,j),b=pp(i+1,j),d=pp(i+1,j+1),e=pp(i,j+1);
      if(Math.hypot(a[0],a[2]*0.8)>1700)continue;const nl=!(LF[i*NV+j]+LF[(i+1)*NV+j]+LF[(i+1)*NV+j+1]+LF[i*NV+j+1]>0.4),n0=F.length;
      face([[a[0],a[1],a[2]],[e[0],e[1],e[2]],[d[0],d[1],d[2]]],col(a,e,d),[a[0],a[1]-50,a[2]]);face([[a[0],a[1],a[2]],[d[0],d[1],d[2]],[b[0],b[1],b[2]]],col(a,d,b),[a[0],a[1]-50,a[2]]);if(nl)for(let q=n0;q<F.length;q++)F[q].nl=1;}}
  // ================= 白い箱の家（平らな屋根と低い手すり壁、暗い窓、ところどころ色の扉・布・細い塔） =================
  hsBegin(c);const GY=Math.atan2(GRN.A[1],GRN.A[0]),GAC=['#a83428','#c88a2c','#3a6a86','#7a3a2a','#5a7a44'];
  for(const[u,v,d,w,an,y0,y1,cc,acc,sp,rr]of GRN.HS){const ca=Math.cos(an),sa=Math.sin(an),q=(a,b)=>[u+a*ca-b*sa,v+a*sa+b*ca],ref=[u,(y0+y1)/2,v],p0=garW(u,0,v),cor=[[-d/2,-w/2],[d/2,-w/2],[d/2,w/2],[-d/2,w/2]].map(([a,b])=>{const e=q(a,b);return garTH(e[0],e[1]);}),lo=Math.min(...cor),hi=Math.max(...cor);if(hi-lo>15)continue; /* 崖のふちにぶら下がる家は置かない */
    // 谷の出口の方を向く（ところどころ横向き）
    const tn=rr>0.8?(rr>0.9?1:-1)*Math.PI/2:0;hsAdd(c,'gar',p0[0],hsSink(lo,hi,Y+y1-hi),p0[2],GY+an+Math.PI+tn,tn?w:d,tn?d:w,Y+y1-hi,lo-5,mul(cc,0.94+rr*0.1),acc||GAC[Math.floor(rr*997)%GAC.length],rr);
    // 細い塔（白い柱に小さな丸屋根）
    if(sp&&rr>0.35){const e=q(d*0.25,-w*0.25),p=garW(e[0],0,e[1]);hsAdd(c,'gart',p[0],hi,p[2],rr*6,4,4,Y+y1-hi+sp*0.8,lo-5,'#f6eee0',GAC[0],rr);}}
  hsEnd(c);
  // ================= 世界の向きに回して、形に分ける =================
  const A=GRN.A,B=GRN.B,T=f=>{f.v=f.v.map(p=>garW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=garW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  F.forEach(T);EMF.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(EMF,{em:1,glow:0.35});GRN.tris=F.concat(EMF).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 谷の奥の雪の峰（世界の外の背景。山稜の影より先に描く）
function garPeaks(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(typeof GRN==='undefined'||!GRN||!GRN.c)return;const g=GRN.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd>16000)return;
  const pr=(u,y,v)=>{const p=garW(u,y,v),ddx=p[0]-wx,ddz=p[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(p[1],qz)];};
  const m=clamp(0.42+dd/30000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m));
  const PK=[[3600,-900,2700,1400],[4400,300,3100,1700],[3900,1500,2500,1300],[5200,-2200,2600,1500],[5000,2600,2400,1400]];
  for(const[u,v,h,w]of PK){const T=pr(u,h,v),Lb=pr(u-w*0.3,600,v-w),Rb=pr(u-w*0.3,600,v+w);if(!T||!Lb||!Rb)continue;
    {const gr=c.createLinearGradient(0,T[1],0,(Lb[1]+Rb[1])/2),b=cl(176,166,184),q=b.replace('rgb(','rgba(');gr.addColorStop(0,b);gr.addColorStop(0.3,b);gr.addColorStop(0.92,q.replace(')',',0)'));c.fillStyle=gr;} /* すそは霧に溶かす（下の辺がまっすぐ宙に浮いて見えた。2026-12-22） */c.beginPath();c.moveTo(Lb[0],Lb[1]);c.lineTo(T[0],T[1]);c.lineTo(Rb[0],Rb[1]);c.closePath();c.fill();
    const s1=pr(u-w*0.12,h-(h-600)*0.38,v-w*0.4),s2=pr(u-w*0.12,h-(h-600)*0.45,v+w*0.4),s3=pr(u-w*0.2,h-(h-600)*0.3,v+w*0.05);
    if(s1&&s2&&s3){c.fillStyle=cl(236,234,244);c.beginPath();c.moveTo(s1[0],s1[1]);c.lineTo(T[0],T[1]);c.lineTo(s2[0],s2[1]);c.lineTo(s3[0],s3[1]);c.closePath();c.fill();}}}
// ================= チャルカムの街（作者が送った絵 2026-12-18「サイズはハルシャより大きく、湖はさらにその数倍で有機的な形」） =================
// 大きな青緑の湖の岸に、桃色・薄茶の家がぎっしりの平地の街。岸には桟橋がくしの歯のように並ぶ。街の奥の丘に青灰色の大きな丸屋根（鋲の帯、上に細い塔）と、角のように反った砂色の尖塔。内陸のふちに畑。湖の向こうに上の平らな台地
// u＝湖の方（クレーターの外向き）、v＝横
function chkL(x,z){const c=CHL.c,dx=x-c.x,dz=z-c.z;return[dx*CHL.A[0]+dz*CHL.A[1],dx*CHL.B[0]+dz*CHL.B[1]];}
function chkW(u,y,v){const c=CHL.c;return[c.x+u*CHL.A[0]+v*CHL.B[0],y,c.z+u*CHL.A[1]+v*CHL.B[1]];}
// 湖の岸の形：だ円に波を重ね、街の側に入り江。角度ごとの中心からの距離を表にする
function chkFrame(c){CHL.c=c;CHL.HS=null;CHL.occ=null;const a=255*Math.PI/180;CHL.A=[Math.cos(a),Math.sin(a)];CHL.B=[-Math.sin(a),Math.cos(a)];
  const N=720,LR=new Float32Array(N);CHL.LU=2300;CHL.LV=-100;
  for(let i=0;i<N;i++){const t=i/N*Math.PI*2,ca=Math.cos(t),sa=Math.sin(t);let r=1/Math.hypot(ca/2000,sa/3000);
    r*=1+0.085*Math.sin(2*t+1.3)+0.07*Math.sin(3*t+0.4)+0.05*Math.sin(5*t+2.2)+0.035*Math.sin(7*t+1.1)+0.022*Math.sin(13*t+0.7)+0.012*Math.sin(23*t+2.9)+fbm(ca*3,sa*3,881,3)*0.08;
    const bay=(p,w,s)=>{const d=Math.abs(Math.atan2(Math.sin(t-p),Math.cos(t-p)));return s*Math.exp(-(d/w)*(d/w));};
    r+=bay(0.9,0.25,-260)+bay(-1.25,0.18,300)+bay(2.2,0.2,260)+bay(-2.4,0.22,-220); // 街の側の入り江と岬、向こう岸の出入り
    LR[i]=r;}
  CHL.LR=LR;}
function chkRad(t){const N=720,f=((t/(Math.PI*2))%1+1)%1*N,i=Math.floor(f)%N,k=f-Math.floor(f);return CHL.LR[i]+(CHL.LR[(i+1)%N]-CHL.LR[i])*k;}
function chkSD0(u,v){const du=u-CHL.LU,dv=v-CHL.LV;return Math.hypot(du,dv)-chkRad(Math.atan2(dv,du));}
// 湖へ突き出た半島（街の先。絵のように街が湖へ張り出す）：中はマイナス
function chkPen(u,v){const ax=250,az=-150,bx=1450,bz=-520,dx=bx-ax,dz=bz-az,t=clamp(((u-ax)*dx+(v-az)*dz)/(dx*dx+dz*dz),0,1),px=ax+dx*t,pz=az+dz*t;
  return Math.hypot(u-px,v-pz)-(430-230*t+fbm(u/150,v/150,893,3)*90-30);}
function chkSD(u,v){const s=chkSD0(u,v);if(s>=0)return s;return Math.max(s,-chkPen(u,v));} // 岸からの距離（湖の中はマイナス）
function chkSDw(x,z){if(!CHL.c)return 1e9;const dx=x-CHL.c.x,dz=z-CHL.c.z;if(dx*dx+dz*dz>5.3e7)return 1e9;const l=chkL(x,z);return chkSD(l[0],l[1]);}
// 岸の外へ出す（道・資源の場所が湖に入らないように）
function chkPush(x,z,m){const s=chkSDw(x,z);if(s>=m)return[x,z];const l=chkL(x,z),du=l[0]-CHL.LU,dv=l[1]-CHL.LV,d=Math.hypot(du,dv)||1,t=Math.atan2(dv,du),r=chkRad(t)+m,w=chkW(CHL.LU+du/d*r,0,CHL.LV+dv/d*r);return[w[0],w[2]];}
// 丸屋根の丘と、湖の向こうの台地
function chkInit(){const c=CHL.c;if(!c)return;c.far=3000;c.fa=7200;CHL.W=c.h-5;}
function chkGround(x,z,h){const c=CHL.c;if(!c||CHL.W==null)return h;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>5.3e7)return h;const l=chkL(x,z),u=l[0],v=l[1],W=CHL.W;
  // 湖の向こうの台地（上が平ら、まわりは崖とすそ野）
  let MS=-1e9;
  {const du=(u-4520)/380,dv=(v+100)/2300,n=fbm(u/260,v/260,883,3)*0.12,q=Math.pow(Math.pow(Math.abs(du),4)+Math.pow(Math.abs(dv),4),0.25)+n;
    if(q<1.6){const top=W+190+fbm(u/500,v/500,887,2)*10;MS=q<0.86?top:q<1.0?top-(top-W-50)*smooth01((q-0.86)/0.14):W+50-50*smooth01((q-1.0)/0.6);h=Math.max(h,MS);}}
  const sd=chkSD(u,v);
  if(sd<0)h=W+1.2-Math.min(36,2.7*smooth01(-sd/30)+(-sd)*0.035);else if(sd<170){const k=smooth01(1-sd/170);h+=(W+1.2+3.2*smooth01(sd/12)-h)*k;}
  if(sd>-25)h=Math.max(h,MS); // 台地は湖のすぐ向こうに崖で立つ
  // 丸屋根の丘
  {const d=Math.hypot(u-CHD.u,v-CHD.v),sk=smooth01(sd/220);if(d<720)h+=CHD.hill*smooth01((720-d)/460);if(d<1600)h+=38*sk*Math.pow(smooth01((1600-d)/1400),1.2);} // 街は岸から丸屋根の山へゆるく上る
  return chkCut(u,v,h);}
// 街の広がり（だ円。1を超えると外）
function chkE(u,v){return Math.min(Math.hypot((u+80)/980,v/1380)+fbm(u/240,v/240,889,2)*0.07,1+chkPen(u,v)/300);}
function chkAve(u,v){const ax=CHD.u+150,az=CHD.v,bx=1400,bz=-500,dx=bx-ax,dz=bz-az,t=clamp(((u-ax)*dx+(v-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(u-ax-dx*t,v-az-dz*t);} // 丸屋根から半島の先への大通り
function chkHouses(){if(CHL.HS||!CHL.c)return;const c=CHL.c,R=rng(9091),HS=[],occ=new Set(),TR=[],FD=[],PI=[];
  const CL=CL2,AC=['#c84a3a','#3a7aa8','#e0a830','#5a9a50','#d07040','#8a5aa0'];
  // 通りに面した家並みと、塀で囲んだ裏の庭（js/town-lots.js）。通りは9m、横道は62mごと
  const G=lotGrid([-1080,1120,-1440,1440],1.5708,40,34,210,911),okC=(u,v,q)=>{if(chkE(u,v)>1||Math.hypot(u,v)<95||chkSD(u,v)<44+q||chkAve(u,v)<15+q*0.5)return false;{const t=chkTunL(u,v);if(t[0]>150&&t[0]<620&&Math.abs(t[1])<(t[0]<520?46:27)+q*0.5)return false;}if(Math.hypot((u-CHD.u)/0.82,(v-CHD.v)/1.5)<CHD.r*1.95)return false;const w=chkW(u,0,v);return roadDist(w[0],w[2])>=27+q*0.3;};
  const nearC=(u,v)=>{const sd=chkSD(u,v),dD=Math.hypot((u-CHD.u)/0.82,(v-CHD.v)/1.5);return Math.max(smooth01((260-sd)/220),smooth01((60-Math.abs(v))/60)*(u>0?1:0),smooth01((560-dD)/320));};
  const L=lotRows({c:CHL.c,w:(x,z)=>{const p=chkW(x,0,z);return[p[0],p[2]];},R,rows:G.rows,map:G.map,lane:9,dep:[6.5,12],wid:[6.5,12.5],back:10,cross:66,alley:9,att:0.6,ok:okC,keep:(u,v)=>{const e=chkE(u,v);return fbm(u/90,v/90,901,2)<0.7&&1.08-0.75*smooth01((e-0.66)/0.34)>lotClump(u,v,64,905);}});
  for(const[uu,vv,an,dd,ww,r3]of L.H){const near=nearC(uu,vv),sd=chkSD(uu,vv),big=dd>9&&ww>9&&r3<0.2,st=big?3+Math.floor(R()*3):1+Math.floor(R()*(1.6+near*2.6));
    const ca=Math.cos(an),sa=Math.sin(an),cor=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]].map(([a,b])=>[uu+a*ca-b*sa,vv+a*sa+b*ca]);
    let lo=1e9,hi=-1e9;for(const[a,b]of cor){const q=chkW(a,0,b),g=groundH(q[0],q[2]);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>3.4)continue; // 急な坂には建てない（高い土台がむき出しになる）
    HS.push([uu,vv,dd,ww,an,lo-1.5-c.h,hi-c.h+st*3.2+0.3,CL[Math.floor(R()*CL.length)],R()<0.16?AC[Math.floor(R()*AC.length)]:null,R(),R()<0.12,sd<420]);
    for(const[a,b]of[[-.42,-.42],[.42,-.42],[.42,.42],[-.42,.42],[0,0]].map(([a,b])=>[uu+a*dd*ca-b*ww*sa,vv+a*dd*sa+b*ww*ca]))occ.add(Math.floor(a/8)+','+Math.floor(b/8));}
  CHL.YP=L.P.filter(p=>{const q=chkW(p[0],0,p[1]),h=groundH(q[0],q[2]);return Math.hypot(groundH(q[0]+4,q[2])-h,groundH(q[0],q[2]+4)-h)<1.6;});
  // 丸屋根の丘も車両では上れない（土の山のすそまで。前は山の中へもぐれた）
  for(let u=CHD.u-400;u<CHD.u+400;u+=8)for(let v=CHD.v-728;v<CHD.v+728;v+=8)if(Math.hypot((u-CHD.u)/0.82,(v-CHD.v)/1.5)<CHD.r*1.8)occ.add(Math.floor(u/8)+','+Math.floor(v/8));
  // 岸の桟橋（街の岸にびっしり。岸の向きに直角）
  {const grad=(u,v)=>[(chkSD(u+2,v)-chkSD(u-2,v))/4,(chkSD(u,v+2)-chkSD(u,v-2))/4];
    for(let k=0;k<9000&&PI.length<460;k++){let u=-1100+R()*2700,v=-1600+R()*3200;if(chkE(u,v)>1.1)continue;let sd=chkSD(u,v);if(Math.abs(sd)>240)continue;
      for(let it=0;it<7;it++){const g=grad(u,v),gl=Math.hypot(g[0],g[1])||1;u-=g[0]/gl*sd;v-=g[1]/gl*sd;sd=chkSD(u,v);}
      if(Math.abs(sd)>3||chkE(u,v)>1.06)continue;if(PI.some(q=>Math.abs(q[0]-u)<15&&Math.abs(q[1]-v)<15))continue;const g=grad(u,v);
      PI.push([u,v,Math.atan2(-g[1],-g[0]),18+Math.pow(R(),1.6)*95,3+R()*3,R()]);}}
  // 岸の外の土の盛り上がり（洞穴の口）
  CHL.MD=[];for(let k=0;k<3000&&CHL.MD.length<36;k++){const t=R()*Math.PI*2,r=chkRad(t)+40+R()*120,u=CHL.LU+Math.cos(t)*r,v=CHL.LV+Math.sin(t)*r;if(chkE(u,v)<1.2||chkSD(u,v)<30)continue;const w=chkW(u,0,v);if(Math.abs(groundH(w[0],w[2])-CHL.W)>20)continue;if(roadDist(w[0],w[2])<40)continue;if(CHL.MD.some(q=>Math.hypot(q[0]-u,q[1]-v)<120))continue;if(CHFD.some(f=>Math.hypot(f[0]-u,f[1]-v)<Math.max(f[2],f[3])*0.6+58))continue;CHL.MD.push([u,v,t+Math.PI,26+R()*30,9+R()*16,R()]);}
  // 内陸のふちの畑・岸の畑：場所は js/field-data.js の表が正しい（地面の色と作物が必ず重なるように、ここでは決めない）
  for(const f of CHFD)if(!f[5])FD.push(f);
  // 岸の木（オアシスの緑）
  for(let k=0;k<2600;k++){const t=R()*Math.PI*2,r=chkRad(t)+30+Math.pow(R(),1.6)*260,u=CHL.LU+Math.cos(t)*r,v=CHL.LV+Math.sin(t)*r;if(chkE(u,v)<1.02)continue;const w=chkW(u,0,v);if(roadDist(w[0],w[2])<24||chkField(w[0],w[2]))continue;TR.push([u,v,3+R()*5,R()]);}
  // 湖のまわりの田畑（岸に沿って向きをそろえた区画が帯になって並ぶ）と森（塊になった木立）
  const low=(u,v)=>{const w=chkW(u,0,v);const h=groundH(w[0],w[2]),hx=groundH(w[0]+8,w[2]),hz=groundH(w[0],w[2]+8);return h-CHL.W<110&&Math.hypot(hx-h,hz-h)<3&&roadDist(w[0],w[2])>26;},FD2=CHFD.filter(f=>f[5]);
  CHL.FD2=FD2;
  const FC=[];for(let k=0;k<6000&&FC.length<70;k++){const t=R()*Math.PI*2,r=chkRad(t)+60+Math.pow(R(),1.1)*950,u=CHL.LU+Math.cos(t)*r,v=CHL.LV+Math.sin(t)*r;if(fbm(u/260,v/260,907,2)<0.18)continue;if(chkE(u,v)<1.1||!low(u,v))continue;if(FC.some(q=>Math.hypot(q[0]-u,q[1]-v)<170))continue;FC.push([u,v,70+R()*110]);}
  for(let k=0;k<60000&&TR.length<11000;k++){const f=FC[Math.floor(R()*FC.length)];if(!f)break;const a=R()*Math.PI*2,rr=f[2]*Math.sqrt(R())*(1+0.3*Math.sin(a*3+f[0])),u=f[0]+Math.cos(a)*rr,v=f[1]+Math.sin(a)*rr;
    if(TR.length%4&&Math.abs(rr)>f[2]*0.9)continue;if(chkE(u,v)<1.05||chkSD(u,v)<28)continue;if(!low(u,v))continue;if(FD2.some(f=>Math.hypot(f[0]-u,f[1]-v)<Math.max(f[2],f[3])*0.55)||chkCan(u,v))continue;TR.push([u,v,5+R()*7,R()*0.6]);}
  CHL.HS=HS;CHL.occ=occ;CHL.PI=PI;CHL.FD=FD;CHL.TR=TR;}
// 畑の色（0〜255）。rr＝種類：緑・黄金色・耕した土
function chkFCol(rr){return rr<0.55?lerp3([94,142,62],[134,170,78],rr/0.55):rr<0.8?lerp3([156,166,82],[190,172,92],(rr-0.55)/0.25):lerp3([122,102,72],[138,120,82],(rr-0.8)/0.2);}
// この場所が畑なら [色,濃さ]（地面に塗る。js/land.js の ldCol）
// 地面に塗る筋（白い流れの跡・踏み跡・ひび）。板を地面に重ねると坂で浮くので、地面の色そのものを変える。戻り値＝[色,濃さ,幅の半分]
let GPG=null;function gpAt(x,z){if(!GPG||GPG.m!==MAP){if(!SKP.c||SKP.W==null||!LUM.c)return null;gpMake();}{const w=stStain(x,z);if(w)return w;}const L=GPG.g.get(Math.floor(x/48)*8192+Math.floor(z/48));if(!L)return null;let b=null,bs=0;
  for(const s of L){const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1),w=(s[4]+(s[5]-s[4])*t)*(0.8+0.5*fbm(x/9,z/9,2719,2)),d=Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t),k=s[7]*(1-smooth01((d-w*0.55)/(w*0.75+0.6)));if(k>bs){bs=k;b=s;}}return b&&bs>0.02?[b[6],bs*(0.8+0.35*fbm(x/4,z/4,2721,2)),b[4],b[7]]:null;}
function gpMake(){const g=new Map();GPG={m:MAP,g};const seg=(a,b,w0,w1,c,k)=>{const r=Math.max(w0,w1)*1.6+2;for(let i=Math.floor((Math.min(a[0],b[0])-r)/48);i<=Math.floor((Math.max(a[0],b[0])+r)/48);i++)for(let j=Math.floor((Math.min(a[1],b[1])-r)/48);j<=Math.floor((Math.max(a[1],b[1])+r)/48);j++){const q=i*8192+j;(g.get(q)||g.set(q,[]).get(q)).push([a[0],a[1],b[0],b[1],w0,w1,c,k]);}};
  const path=(P,w,c,k)=>{const S=kelSpl(P,6);for(let i=0;i+1<S.length;i++)seg(S[i],S[i+1],w*(0.75+0.45*Math.abs(Math.sin(i*0.7))),w*(0.75+0.45*Math.abs(Math.sin((i+1)*0.7))),c,k);};
  const R=rng(2717),W=p=>{const w=skpW(p[0],0,p[1]);return[w[0],w[2]];};
  path([[40,-420],[-60,-560],[-150,-640],[-190,-760],[-290,-860],[-330,-980],[-450,-1080]].map(W),9,hx('#fbf1da'),0.85);path([[-190,-760],[-140,-880],[-170,-1020]].map(W),5,hx('#fbf1da'),0.8);
  for(let k=0;k<130;k++){let u=-420+R()*820,v=-1350+R()*2000;if(skpTown(u,v)>0.5||skpWallD(u,v)<260)continue;const P=[];let b=1.45+(R()-0.5)*0.5;for(let q=0;q<5;q++){P.push(W([u,v]));b+=(R()-0.5)*0.5;u+=Math.cos(b)*34;v+=Math.sin(b)*34;}path(P,2.6+R()*0.9,R()<0.7?hx('#a8793e'):hx('#fff0d2'),0.6);}
  const c=LUM.c;for(let i=0;i<150;i++){let a=R()*6.2832,rr=LMZ.RP+40+R()*800,x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr,d=R()*6.2832;const n=5+Math.floor(R()*12),P=[[x,z]];for(let k=0;k<n;k++){d+=(R()-0.5)*0.8;x+=Math.cos(d)*18;z+=Math.sin(d)*18;if(lumD(x-c.x,z-c.z)<LMZ.RP+30||lumBlk(x,z))break;P.push([x,z]);}if(P.length>2)path(P,2.6+R()*0.6,hx('#5e432e'),0.6);}}
let CHFG=null;// いちばん近い水路 [水路, 距離, 進む向きの右左]（32m より遠ければ null）
let CHCG=null;function chkCan(u,v){if(!CHCG){CHCG=new Map();for(const c of CHCN)for(let i=0;i+1<c.p.length;i++){const a=c.p[i],b=c.p[i+1];for(let x=Math.floor((Math.min(a[0],b[0])-20)/64);x<=Math.floor((Math.max(a[0],b[0])+20)/64);x++)for(let y=Math.floor((Math.min(a[1],b[1])-20)/64);y<=Math.floor((Math.max(a[1],b[1])+20)/64);y++){const k=x*1000+y;(CHCG.get(k)||CHCG.set(k,[]).get(k)).push([c,a[0],a[1],b[0]-a[0],b[1]-a[1]]);}}}
  const L=CHCG.get(Math.floor(u/64)*1000+Math.floor(v/64));if(!L)return null;let m=null,d=20;for(const s of L){const t=clamp(((u-s[1])*s[3]+(v-s[2])*s[4])/(s[3]*s[3]+s[4]*s[4]||1),0,1),e=Math.hypot(u-s[1]-s[3]*t,v-s[2]-s[4]*t)-(s[0].b?0:0.01);if(e<d){d=e;m=s;}}return m&&[m[0],d,(u-m[1])*-m[4]+(v-m[2])*m[3]];}
function chkField(x,z){{const h=hamField(x,z);if(h)return h;}if(!CHL.c)return null;const l=chkL(x,z);if(l[0]<-5600||l[0]>5600||l[1]<-5600||l[1]>5600)return null;if(!CHFG){CHFG=new Map();for(const f of CHFD){const r=Math.hypot(f[2],f[3])/2+6;for(let i=Math.floor((f[0]-r)/64);i<=Math.floor((f[0]+r)/64);i++)for(let j=Math.floor((f[1]-r)/64);j<=Math.floor((f[1]+r)/64);j++){const k=i*1000+j;(CHFG.get(k)||CHFG.set(k,[]).get(k)).push(f);}}}
  const L=CHFG.get(Math.floor(l[0]/64)*1000+Math.floor(l[1]/64)),D=chkCan(l[0],l[1]);/* 水路の土手と、わきの農道 */if(D&&D[1]<D[0].w/2+7.4){const h=D[0].w/2,k=D[1]<h+1.6?0:D[2]<0&&D[0].b?1:0;return[k?[186,160,118]:[128,132,82],0.85*(1-smooth01((D[1]-h-5.8)/1.6)),1];}if(!L)return null;let bf=null,be=-6;for(const f of L){const a=f[5],dx=l[0]-f[0],dz=l[1]-f[1],e=Math.min(f[2]/2-Math.abs(Math.cos(a)*dx+Math.sin(a)*dz),f[3]/2-Math.abs(-Math.sin(a)*dx+Math.cos(a)*dz));if(e>be){be=e;bf=f;}}for(const f of bf?[bf]:[]){const a=f[5],dx=l[0]-f[0],dz=l[1]-f[1],p=Math.cos(a)*dx+Math.sin(a)*dz,q=-Math.sin(a)*dx+Math.cos(a)*dz,e=Math.min(f[2]/2-Math.abs(p),f[3]/2-Math.abs(q));if(e<-6)continue;const c=lerp3([112,128,62],chkFCol(f[4]),clamp((e+2)/4,0,1)),r=1+0.05*Math.sin(Math.floor(q/8)*2.4+f[4]*40);return[[c[0]*r,c[1]*r,c[2]*r],0.92*smooth01((e+6)/7),1];}/* ふちは あぜの草へなじませる */return null;}
function chkHit(x,z){if(!CHL.c)return false;const l=chkL(x,z);if(Math.abs(l[0])>1300||Math.abs(l[1])>1600)return false;if(chkTunHit(x,z,0)<0)return false;chkHouses();return CHL.occ.has(Math.floor(l[0]/8)+','+Math.floor(l[1]/8));}
function chkWater(x,z){return chkSDw(x,z)<-6;}
function chkOut(){if(!CHL.c||typeof VEH==='undefined')return false;if(!chkHit(VEH.x,VEH.z)&&!chkWater(VEH.x,VEH.z)&&!(chkTunHit(VEH.x,VEH.z,0)>0))return false;
  // 地下道の口（街に入れる所）へ。奥を向く
  const s=CTN.SP+14,p=chkW(CTN.u+CTN.ux*s,0,CTN.v+CTN.uz*s),q=chkW(CTN.u,0,CTN.v);VEH.x=p[0];VEH.z=p[2];VEH.h=Math.atan2(q[2]-p[2],q[0]-p[0]);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
// 湖から畑へ引く水路（2026-12-23）：取水口、岸の高まりを越える揚水の管と水ため、幹の水路、枝ごとの水門、街道の下をくぐる口、板の橋、土手の木
function chkCanals({face,mul,mix,gh,R,c}){const ox=(u,v,an,dd,ww,y0,y1,col,top)=>{const ca=Math.cos(an),sa=Math.sin(an),P=(a,b,y)=>[u+a*ca-b*sa,y,v+a*sa+b*ca],ref=[u,y0-6,v],C=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];face([P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0],b[1],y1),P(a[0],a[1],y1)],mul(col,i%2?0.84:1),[u,(y0+y1)/2,v]);}face(C.map(([a,b])=>P(a,b,y1)),top||mul(col,1.08),ref);};
  const rod=(a,b,r,col,n)=>{const d=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),s=norm(Math.abs(d[1])>0.9?[1,0,0]:[d[2],0,-d[0]]),t=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],q=(p,i)=>{const e=i/n*6.2832;return p.map((v,k)=>v+(s[k]*Math.cos(e)+t[k]*Math.sin(e))*r);};for(let i=0;i<n;i++)face([q(a,i),q(a,i+1),q(b,i+1),q(b,i)],mul(col,0.8+0.25*Math.abs(Math.sin(i/n*3.1416+0.4))),m);};
  const WT='#4d8f96',ST='#b9a88a',ER='#a98c5e',GR='#7f8a4c',WD='#6e5438',RS='#8a4a32';
  const rdD=(u,v)=>{const w=chkW(u,0,v);return Math.min(roadDist(w[0],w[2]),trailDist(w[0],w[2]));};
  for(const K of CHCN){let P=K.p;if(K.b){const a=P[0],b=P[1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);P=[[a[0]+(b[0]-a[0])/l*5,a[1]+(b[1]-a[1])/l*5],...P.slice(1)];}/* 曲がりの所を残して、まっすぐな点は間引く（軽くするため） */P=P.filter((p,i)=>{if(!i||i===P.length-1)return true;const l=P.last||P[0],q=P[i+1],d=Math.hypot(p[0]-l[0],p[1]-l[1]);if(d<12&&Math.hypot(q[0]-l[0],q[1]-l[1])<22)return false;P.last=p;return true;});{const o=[];for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/14));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}o.push(P[P.length-1]);P=o;}
    const N=P.length,D=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];}),hw=K.w/2,big=!K.b,T=big?[[-hw-3,-1.6],[-hw-1.7,1],[-hw-0.5,1.05],[-hw,0.45],[hw,0.45],[hw+0.5,1.05],[hw+1.7,1],[hw+3,-1.6]]:[[-hw-1.7,-1.2],[-hw-0.6,0.64],[-hw,0.3],[hw,0.3],[hw+0.6,0.64],[hw+1.7,-1.2]];
    const g0=P.map((p,i)=>Math.max(gh(p[0],p[1]),gh(p[0]-D[i][1]*hw,p[1]+D[i][0]*hw),gh(p[0]+D[i][1]*hw,p[1]-D[i][0]*hw))),Y=g0.map((_,i)=>{let s=0,n=0;for(let k=-1;k<=1;k++){const v=g0[i+k];if(v!==undefined){s+=v;n++;}}return Math.max(s/n,g0[i]-0.15);});
    const WL=CHL.W-c.h;let i0=0;
    if(big){/* 岸の高まりをいちばん高い所まで越える */let m=0;for(let i=0;i<N*0.5;i++)if(g0[i]>g0[m])m=i;if(g0[m]-WL>5)i0=m;
      const a=P[0],d=D[0],an=Math.atan2(d[1],d[0]);
      if(i0){/* 揚水所：湖に張り出した石の台と、ポンプの小屋、斜面を上る2本の管、上の水ため */const q=(s,o)=>[a[0]+d[0]*s-d[1]*o,a[1]+d[1]*s+d[0]*o],b=q(4,0);ox(b[0],b[1],an,22,17,WL-7,WL+2.6,ST);ox(b[0]-d[0]*12,b[1]-d[1]*12,an,3,9,WL-7,WL+1.2,mul(ST,0.8));const h=q(6,-1);ox(h[0],h[1],an,9,8,WL+2.6,WL+8,'#cdb48c');ox(h[0],h[1],an,10.4,9.4,WL+8,WL+8.5,RS);for(const o of[-2.2,2.2]){const w=q(1.4,o-1);ox(w[0],w[1],an,0.3,1.5,WL+4.4,WL+6.4,'#2e3438');}const s=q(9,6);rod([s[0],WL+2,s[1]],[s[0],WL+14,s[1]],0.55,'#6a5a4c',8);
        for(const o of[-2.6,-1]){const w=q(-9,o*1.6);rod([w[0],WL-3,w[1]],[w[0],WL+4,w[1]],0.7,'#7b8084',8);const e=q(1.6,o*1.6);rod([w[0],WL+4,w[1]],[e[0],WL+4,e[1]],0.7,'#7b8084',8);}
        for(const o of[-1.3,1.3]){let pv=null;for(let i=1;i<=i0;i++){const p=P[i],n=D[i],v=[p[0]-n[1]*o,Math.max(g0[i],WL+2.6)+1.5,p[1]+n[0]*o];if(pv)rod(pv,v,0.75,i%5===2?RS:'#8b8f90',10);pv=v;}}
        for(let i=1;i<i0;i++)ox(P[i][0],P[i][1],Math.atan2(D[i][1],D[i][0]),1,5,g0[i]-2,g0[i]+1,'#a39a8a');
        {const p=P[i0],y=g0[i0],n=20,rr=10,A=(k,r2,h)=>[p[0]+Math.cos(k/n*6.2832)*r2,y+h,p[1]+Math.sin(k/n*6.2832)*r2];for(let k=0;k<n;k++){const cc=mul(ST,0.92+0.1*(k%2));face([A(k,rr+0.8,-4),A(k+1,rr+0.8,-4),A(k+1,rr+0.5,3),A(k,rr+0.5,3)],cc,[p[0],y,p[1]]);face([A(k,rr+0.5,3),A(k+1,rr+0.5,3),A(k+1,rr-0.6,3),A(k,rr-0.6,3)],mul(ST,1.1),[p[0],y-20,p[1]]);face([A(k,rr-0.6,3),A(k+1,rr-0.6,3),A(k+1,rr-0.6,1.8),A(k,rr-0.6,1.8)],mul(ST,0.7),A(k+0.5,rr+4,2));face([[p[0],y+2,p[1]],A(k,rr-0.6,2),A(k+1,rr-0.6,2)],WT,[p[0],y-20,p[1]]);}}i0+=1;}
      else{/* 水門：石の柱2本と、赤い鉄の板、巻き上げの輪 */const p=P[1],n=D[1],y=Y[1],an2=Math.atan2(n[1],n[0]);for(const e of[-1,1])ox(p[0]-n[1]*e*(hw+1),p[1]+n[0]*e*(hw+1),an2,2.2,1.8,y-4,y+4.6,ST);ox(p[0],p[1],an2,1.6,hw*2+3.8,y+4.6,y+5.4,mul(ST,0.9));ox(p[0],p[1],an2,0.35,hw*2+0.4,y+1.2,y+3.6,RS);rod([p[0],y+3.4,p[1]],[p[0],y+6.6,p[1]],0.14,'#5a5048',6);ox(p[0],p[1],an2,1.5,1.5,y+6.5,y+6.7,RS);}}
    const cut=P.map(p=>rdD(p[0],p[1])<(big?13:11)),V=(i,k)=>{const p=P[i],n=D[i],[o,h]=T[k];return[p[0]-n[1]*o,Y[i]+h,p[1]+n[0]*o];};
    for(let i=i0;i+1<N;i++){const A=P[i],B=P[i+1];if(cut[i]||cut[i+1]){/* 街道の下をくぐる：石の口 */if(cut[i+1]!==cut[i]){const p=cut[i]?B:A,n=D[i],an=Math.atan2(n[1],n[0]),y=Y[i];ox(p[0],p[1],an,1.6,hw*2+7,y-3,y+1.9,mul(ST,0.94));for(const e of[-1,1]){const s=cut[i]?1:-1;ox(p[0]+n[0]*s*1.8-n[1]*e*(hw+2.2),p[1]+n[1]*s*1.8+n[0]*e*(hw+2.2),an,3,1,y-3,y+1.5,ST);}ox(p[0]+n[0]*(cut[i]?1:-1)*0.85,p[1]+n[1]*(cut[i]?1:-1)*0.85,an,0.1,hw*2,y-0.5,y+1.1,'#1c1a18');}continue;}
      const k9=0.93+0.12*R(),up=[(A[0]+B[0])/2,Y[i]-40,(A[1]+B[1])/2],CO=big?[mix(ER,GR,0.35+0.5*R()),mix(ER,GR,0.2*R()),mul(ST,0.8),WT,mul(ST,0.8),mix(ER,GR,0.2*R()),mix(ER,GR,0.35+0.5*R())]:[mix(ER,GR,0.4+0.5*R()),mix(ER,'#c8b088',0.3),WT,mix(ER,'#c8b088',0.3),mix(ER,GR,0.4+0.5*R())];
      for(let k=0;k<CO.length;k++)face([V(i,k),V(i,k+1),V(i+1,k+1),V(i+1,k)],mul(CO[k],CO[k]===WT?0.96+0.08*R():k9),up);
      if(big&&i>i0+1){const s=i%2?1:-1,p=[A[0]-D[i][1]*s*(hw+3.9),A[1]+D[i][0]*s*(hw+3.9)],q=chkCan(p[0],p[1]);if(q&&!q[0].b&&rdD(p[0],p[1])>20&&chkSD(p[0],p[1])>14&&R()<0.8){const w=chkW(p[0],0,p[1]);hsTree(c,R()<0.7?2:4,w[0],w[2],0.9+R()*0.5,R(),{dp:5});}}
      if(!big&&i%6===3){/* 板の橋 */const n=D[i],an=Math.atan2(n[1],n[0]);ox(A[0],A[1],an,2.6,hw*2+2.2,Y[i]+0.66,Y[i]+0.84,WD);}}
    // 行き止まりの端は土手でふさぐ
    {const p=P[N-1],n=D[N-1],an=Math.atan2(n[1],n[0]);ox(p[0],p[1],an,1.4,hw*2+(big?3.4:1.8),Y[N-1]-2,Y[N-1]+(big?1.05:0.66),ER);}
    if(!big){/* 枝の口の水門 */const p=P[1],n=D[1],y=Y[1],an=Math.atan2(n[1],n[0]);for(const e of[-1,1])ox(p[0]-n[1]*e*(hw+0.35),p[1]+n[0]*e*(hw+0.35),an,0.5,0.5,y-1,y+2.5,WD);ox(p[0],p[1],an,0.4,hw*2+1.6,y+2.3,y+2.6,WD);ox(p[0],p[1],an,0.16,hw*2+0.2,y+0.4,y+1.5,RS);rod([p[0],y+1.4,p[1]],[p[0],y+3.1,p[1]],0.07,'#5a5048',5);}}}
function chalParts(c){chkHouses();const R=rng(5501),Y=c.h,W=CHL.W-Y,F=[],EMF=[];
  const mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1)),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const gh=(u,v)=>{const q=chkW(u,0,v);return groundH(q[0],q[2])-Y;};
  // ================= まわりの地面（岸の白い砂、緑のふち、街の床、湖の向こうの台地） =================
  {const S=50,U0=-2400,V0=-4400,NU=165,NV=177,HG=new Float32Array(NU*NV),SD=new Float32Array(NU*NV);
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const u=U0+i*S,v=V0+j*S;SD[i*NV+j]=chkSD(u,v);HG[i*NV+j]=SD[i*NV+j]<0?Math.max(gh(u,v)-2.5,W-3):gh(u,v)-2.5;}
    // くぼんだ斜面では、50mの平らな面が本当の地面の上に板のように浮くので、浮く分だけ角を下げる（2026-12-23）
    {const D=new Float32Array(NU*NV);for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const k=i*NV+j,a=HG[k],b=HG[k+NV],d=HG[k+NV+1],e=HG[k+1];if(Math.max(a,b,d,e)-Math.min(a,b,d,e)<6||Math.min(SD[k],SD[k+NV],SD[k+NV+1],SD[k+1])<0)continue;const u=U0+i*S,v=V0+j*S;if(SD[k]>90&&chkE(u+S/2,v+S/2)>1.4)continue;let m=0;for(const[p,q]of[[.5,.5],[.5,0],[0,.5],[1,.5],[.5,1],[.25,.25],[.75,.75]]){const y=q<=p?a+(b-a)*p+(d-b)*q:a+(e-a)*q+(d-e)*p;m=Math.max(m,y-gh(u+p*S,v+q*S)+1);}if(m>0)for(const t of[k,k+NV,k+NV+1,k+1])D[t]=Math.max(D[t],m);}for(let t=0;t<D.length;t++)HG[t]-=Math.min(D[t],14);}
    const at=(A,i,j)=>A[clamp(i,0,NU-1)*NV+clamp(j,0,NV-1)];
    for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const u=U0+i*S,v=V0+j*S;if(Math.hypot((u-1500)/4300,v/4600)>1)continue;
      const s4=[at(SD,i,j),at(SD,i+1,j),at(SD,i+1,j+1),at(SD,i,j+1)];if(Math.max(...s4)<-20)continue;/* 地下道の切り通しの所も、粗い面をかぶせない */const tq=chkTunL(u+S/2,v+S/2),tn=tq[0]>CTN.SE-75&&tq[0]<CTN.S0+40&&Math.abs(tq[1])<76;if(tn||Math.min(...s4)>90&&chkE(u+S/2,v+S/2)>1.3){(c.TRM=c.TRM||[]).push([[u,v],[u+S,v],[u+S,v+S],[u,v+S]].map(q=>{const w=chkW(q[0],0,q[1]);return[w[0],0,w[2]];}));continue;}/* 街と岸から離れた所は、本当の遠い地面にまかせる（街道と畑の色が遠くでも見え、すき間の暗い四角も出ない。2026-12-23） */
      const P=[[u,at(HG,i,j),v],[u+S,at(HG,i+1,j),v],[u+S,at(HG,i+1,j+1),v+S],[u,at(HG,i,j+1),v+S]];
      const sl=Math.max(Math.abs(P[1][1]-P[0][1]),Math.abs(P[3][1]-P[0][1]),Math.abs(P[2][1]-P[1][1]))/S,sd=(s4[0]+s4[2])/2,y=(P[0][1]+P[2][1])/2,e=chkE(u+S/2,v+S/2);
      let k=sl>0.5?mix('#c08a5e','#d8a878',((y/14)%1+1)%1>0.5?0.9:0.15):mix('#d6bc94','#e2c8a0',R());
      if(sl>0.5&&y>W+60&&((y/9)%1+1)%1<0.25)k=mul(k,0.84);
      if(sl<0.5&&y>W+150)k=mix('#d2ae84','#dcb890',R());
      if(e<1)k=mix('#e2d0b4','#d8c4a6',R());if(e<1&&fbm((u+S/2)/90,(v+S/2)/90,901,2)>0.7)k=mix('#78a850','#94bc60',R());if(e<1.02&&((sd>=30&&sd<46)||chkAve(u+S/2,v+S/2)<16))k=mix('#eee4d2','#e6dac6',R());
      if(sd<26)k=mix('#eee4cc','#f4ecd8',R());else if(sd<260&&e>=1)k=mix(k,mix('#7a9a5a','#8aa866',R()),0.75*smooth01((260-sd)/140));
      {const w=chkW(u+S/2,0,v+S/2),f=chkField(w[0],w[2]);if(f)k=lerp3(Array.isArray(k)?k:hx(k),lerp3(f[0],[116,140,66],0.6),f[1]*0.8);/* 粗い面では平均の緑へ寄せる（1区画が大きな暗い三角に広がるため） */}
      k=mul(k,0.96+R()*0.08);face([P[0],P[3],P[2]],k,[u,y-50,v]);face([P[0],P[2],P[1]],k,[u,y-50,v]);}}
  // ================= 湖（岸は明るい青緑、深い所ほど濃い） =================
  {const N=360,ring=(f,dy)=>{const out=[];for(let i=0;i<N;i++){const t=i/N*Math.PI*2,r=chkRad(t)*f;out.push([CHL.LU+Math.cos(t)*r,W+dy,CHL.LV+Math.sin(t)*r]);}return out;};
    const RS=[[1,'#cfe6dc'],[0.995,'#5cb8ac'],[0.96,'#3a9e9c'],[0.86,'#2c8890'],[0.7,'#22707e'],[0.5,'#1c5e70'],[0.25,'#195468']];let prev=ring(1.006,0.06);
    for(let q=0;q<RS.length;q++){const cur=ring(RS[q][0],0.05),col=RS[q][1];for(let i=0;i<N;i++){const a=prev[i],b=prev[(i+1)%N],d=cur[(i+1)%N],e=cur[i];face([a,b,d,e],col,[a[0],W-40,a[2]]);}prev=cur;}
    const ctr=[CHL.LU,W+0.05,CHL.LV];for(let i=0;i<N;i++)face([prev[i],prev[(i+1)%N],ctr],'#185064',[ctr[0],W-40,ctr[2]]);}
  // ================= 桟橋と小舟 =================
  for(const[su,sv,t,len,wd,rr]of CHL.PI){const ca=Math.cos(t),sa=Math.sin(t),nx=-sa,nz=ca,y=W+1.6,b0=[su-ca*12,sv-sa*12],b1=[su+ca*len,sv+sa*len],ref=[su,y-20,sv],col=mix('#a88a6a','#c8b090',rr);
    const Q=(a,b,hw,y0,y1,cc)=>{const p=[[a[0]+nx*hw,a[1]+nz*hw],[b[0]+nx*hw,b[1]+nz*hw],[b[0]-nx*hw,b[1]-nz*hw],[a[0]-nx*hw,a[1]-nz*hw]];face(p.map(q=>[q[0],y1,q[1]]),cc,[a[0],y0-20,a[1]]);
      for(let k=0;k<4;k++){const A=p[k],B=p[(k+1)%4];face([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],mul(cc,0.8),[(a[0]+b[0])/2,y0,(a[1]+b[1])/2]);}};
    Q(b0,b1,wd/2,W-0.5,y,col);if(rr<0.5){const e=[b1[0]+nx*wd*0.5,b1[1]+nz*wd*0.5];Q([b1[0]-ca*wd*2,b1[1]-sa*wd*2],[e[0]+nx*wd*2,e[1]+nz*wd*2],wd*0.5,W-0.5,y,col);}
    const nb=Math.floor(len/22);for(let k=0;k<nb;k++){if(R()<0.4)continue;const s=12+k*22+R()*8,sd2=(R()<0.5?1:-1)*(wd/2+2.2),p=[su+ca*s+nx*sd2,sv+sa*s+nz*sd2],L2=6+R()*8,hc=R()<0.6?'#f2eee4':AC2[Math.floor(R()*AC2.length)];
      Q([p[0]-ca*L2/2,p[1]-sa*L2/2],[p[0]+ca*L2/2,p[1]+sa*L2/2],1.3+R()*0.6,W-0.3,W+1.1,hc);if(R()<0.4)Q([p[0]-ca*1.5,p[1]-sa*1.5],[p[0]+ca*1.5,p[1]+sa*1.5],0.8,W+1.1,W+2.6,'#e8e0d0');}}
  // ================= 畑と岸の木 =================
  // 畑の色は地面そのものに塗る（chkField。板を重ねると浮くため、板は作らない）
  // 桃色・白・薄茶が混ざる（日かげでも灰色に見えないよう、少し赤みを足す）
  const chw=(cc,r)=>{const k=hx(cc),t=[[1.06,0.9,0.78],[1.08,0.84,0.74],[1.05,0.96,0.84],[0.98,0.83,0.66]][Math.floor(r*997)%4],e=0.95+r*0.08;return k.map((v,i)=>Math.min(255,v*t[i]*e));};
  hsBegin(c);for(const[u,v,s,rr]of CHL.TR){const p=chkW(u,0,v),e=(rr*577.3)%1,nr=chkSD(u,v)<170,k=nr?(e<0.5?2:e<0.68?3:e<0.9?4:0):(e<0.46?0:e<0.62?1:e<0.8?3:e<0.97?4:5);hsTree(c,k,p[0],p[2],k===4?0.8+s*0.12:0.55+s*0.11,(rr*313.7+s)%1,{dp:5});}
  // 畑の作物の列（近くだけ立体。遠くは畝の色）
  for(const[L0,ax]of[[CHL.FD,0],[CHL.FD2,1]])for(const f of L0){const[u,v,L,Wd,rr]=f,a=ax?f[5]:0;if(rr>0.8)continue;const ca=Math.cos(a),sa=Math.sin(a),S=12.4,nx=Math.floor((L-1)/S),nz=Math.floor((Wd-1)/S),kc=rr<0.4?0:rr<0.55?2:1,yw=a+Math.atan2(CHL.A[1],CHL.A[0]),cy=Math.cos(yw),sy=Math.sin(yw),hs=3;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i-(nx-1)/2)*S,z=(j-(nz-1)/2)*S,p=chkW(u+ca*x-sa*z,0,v+sa*x+ca*z),sd=((rr*71+i*0.37+j*0.71)%1);
      hsCrop(c,p[0],p[2],yw,hs,kc,sd);}}
  chkCanals({face,mul,mix,gh,R,c});
  // ================= 岸の外の土の盛り上がり（洞穴の口が湖を向く） =================
  for(const[u,v,t,rr,hh,q]of CHL.MD){const y0=gh(u,v)-4,N=36,M=10,c0=hx('#b98f66'),c1=hx('#dcbd92'),ref=[u,y0-20,v],W=a=>1+0.18*Math.sin(a*3+q*9)+0.05*Math.sin(a*7+q*31),pt=(i,j)=>{const a=i/N*6.2832,p=j/M*1.5708,w=W(a),rb=1-0.07*Math.pow(Math.abs(Math.sin(a*8+q*5+Math.sin(p*5)*0.5)),3)*Math.sin(p*2),k=j>=10?0:Math.pow(Math.max(0,Math.cos(p)),0.8)*rr*w*rb;return[u+Math.cos(a)*k,y0+(hh+1)*Math.sin(p)*(1+0.1*Math.cos(a*2)*Math.cos(p))*rb,v+Math.sin(a)*k];};
    const H=Array.from({length:N},(_,i)=>Array.from({length:M+1},(_,j)=>pt(i,j))),at=(i,j)=>H[(i+N)%N][clamp(j,0,M)],vn=(i,j)=>{const a=at(i-1,j),b=at(i+1,j),d=at(i,j-1),e=at(i,j+1),n=j===M?[0,1,0]:norm([(b[1]-a[1])*(e[2]-d[2])-(b[2]-a[2])*(e[1]-d[1]),(b[2]-a[2])*(e[0]-d[0])-(b[0]-a[0])*(e[2]-d[2]),(b[0]-a[0])*(e[1]-d[1])-(b[1]-a[1])*(e[0]-d[0])]),p=at(i,j),s=n[0]*(p[0]-u)+n[1]*(p[1]-y0+1)+n[2]*(p[2]-v)<0?-1:1,f=fbm(p[0]/7+q*40,p[1]/2.2+p[2]/14,2731,2),c=lerp3(c0,c1,clamp(0.3+f*1.6+j/M*0.45,0,1));return[n[0]*s,n[1]*s,n[2]*s,c[0]/255,c[1]/255,c[2]/255];};
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q4=j===M-1?[[i,j],[i+1,j],[i,M]]:[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];face(q4.map(e=>at(e[0],e[1])),c1,ref);const f=F[F.length-1];f.vn=f.v.map(p=>{const e=q4.find(e=>at(e[0],e[1])===p);return e?vn(e[0],e[1]):null;});if(f.vn.some(e=>!e))delete f.vn;}
    // 洞穴の口：土から突き出た石積みのアーチと、奥へ続く暗い通路
    const ca=Math.cos(t),sa=Math.sin(t),aw=rr*0.26,ah=hh*0.5,d0=rr*W(t)*1.02,d1=rr*W(t)*0.5,fy=gh(u+ca*d0,v+sa*d0),AP=(g,kw,kh,d)=>{const x=-Math.cos(g)*aw*kw;return[u+ca*d-sa*x,fy+(g<0||g>Math.PI?-5:Math.sin(g)*ah*kh),v+sa*d+ca*x];},K=14,G=[-0.001,...Array.from({length:K+1},(_,i)=>i/K*Math.PI),Math.PI+0.001],mid=[u+ca*(d0+d1)/2,fy+ah*0.4,v+sa*(d0+d1)/2],sc=hx('#c9ab80');
    for(let i=0;i+1<G.length;i++){const a=G[i],b=G[i+1],e=0.88+0.16*((i*7)%3)/2;face([AP(a,1,1,d0),AP(b,1,1,d0),AP(b,1.34,1.28,d0),AP(a,1.34,1.28,d0)],mul(sc,e*1.08),[u,fy,v]);face([AP(a,1.34,1.28,d0),AP(b,1.34,1.28,d0),AP(b,1.34,1.28,d1),AP(a,1.34,1.28,d1)],mul(sc,e*0.94),mid);face([AP(a,1,1,d0),AP(b,1,1,d0),AP(b,1,1,d0-aw*1.3),AP(a,1,1,d0-aw*1.3)],mul('#6e5640',e*0.8),[u+ca*d0,fy+ah*3,v+sa*d0]);}
    face([AP(0,1,1,d0-aw*1.3),...Array.from({length:K-1},(_,i)=>AP((i+1)/K*Math.PI,1,1,d0-aw*1.3)),AP(Math.PI,1,1,d0-aw*1.3)],'#1c1510',[u,fy,v]);}
  // ================= 家（桃色・薄茶の箱、平らな屋根、ときどき赤い屋根・色の布、湖に向いた暗い窓） =================
  {const CY=Math.atan2(CHL.A[1],CHL.A[0]),CAC=['#b8503e','#2f7f8c','#e0a030','#5a8a50','#c87850','#e8e0d0','#4a6a9a'];
  for(const p of CHL.YP){const q=chkW(p[0],0,p[1]);if(p[3]==='yard'&&p[5]>0.72){hsTree(c,p[5]>0.9?2:p[5]>0.8?3:0,q[0],q[2],0.7+R()*0.4,R());continue;}ydPut(c,ydRole('chk',p),q[0],q[2],CY+p[2],p[4],CL2[Math.floor(p[5]*77)%CL2.length],CAC[Math.floor(p[5]*91)%CAC.length],p[5]);}
  for(const[u,v,d,w,an,y0,y1,cc,acc,rr]of CHL.HS){const p=chkW(u,0,v),e=(rr*431.7)%1,tn=0;hsSeat(c,'chal',p[0],p[2],CY+an+tn*Math.PI/2,tn%2?w:d,tn%2?d:w,Math.max(3.4,y1-y0-2.5),chw(cc,rr),acc||CAC[Math.floor(rr*CAC.length)],rr,{fr:1});}
  // 街の外の畑の家（わら屋根の農家と納屋）
  {let n=0;for(const K of CHCN){if(!K.b)continue;const q=K.p.length-1,e=K.p[q],b=K.p[q-1],l=Math.hypot(e[0]-b[0],e[1]-b[1])||1,dx=(e[0]-b[0])/l,dz=(e[1]-b[1])/l,an=Math.atan2(dz,dx);for(const sd of[-1,1]){n++;const r=(n*0.6180339)%1;if(r>0.8)continue;let o=0;for(const[s,t]of[[9,9],[16,11],[20,24],[-9,15],[-30,15]]){const uu=e[0]+dx*s-dz*sd*t,vv=e[1]+dz*s+dx*sd*t,p=chkW(uu,0,vv);if(roadDist(p[0],p[2])<26||trailDist(p[0],p[2])<24||chkSD(uu,vv)<25||chkE(uu,vv)<1.03)continue;const D=chkCan(uu,vv);if(D&&D[1]<9)continue;if(CHFD.some(g=>{const x=uu-g[0],y=vv-g[1],c1=Math.cos(g[5]),s1=Math.sin(g[5]);return Math.abs(x*c1+y*s1)<g[2]/2+5&&Math.abs(-x*s1+y*c1)<g[3]/2+5;}))continue;const h0=groundH(p[0],p[2]);if(Math.abs(groundH(p[0]+6,p[2])-h0)>1.6||Math.abs(groundH(p[0],p[2]+6)-h0)>1.6)continue;o=p;break;}if(!o)continue;
    hsSeat(c,'chal_o',o[0],o[2],CY+an+Math.PI,6+r*2.4,7+r*2.4,3.4,['#e8d0b0','#d8b890','#f0e0c8'][n%3],CAC[n%CAC.length],r);hsTree(c,r<0.5?0:3,o[0]+8*Math.cos(n),o[2]+9*Math.sin(n),0.9+r*0.4,r,{dp:4});}}}}
  chkTunParts({R:rng(20261225),face:(v,col,ref)=>{const f=polyFace(v,col,ref);F.push(f);return f;},efc,c});
  // ================= 丸屋根（青灰色、鋲の帯と継ぎ目）と上の細い塔、角のような尖塔 =================
  {const cu=CHD.u,cv=CHD.v,yb=gh(cu,cv)+22,RU=CHD.r*0.82,RV=CHD.r*1.5,H=CHD.h,NA=64,NB=14,P=(a,b)=>{const t=a/NA*Math.PI*2,p=b/NB*Math.PI/2,k=Math.cos(p)*(1+0.012*Math.sin(t*7));return[cu+Math.cos(t)*RU*k,yb+16+H*Math.sin(p),cv+Math.sin(t)*RV*k];};
    const ref=[cu,yb-60,cv],E=(t,f)=>[cu+Math.cos(t)*RU*f,cv+Math.sin(t)*RV*f];
    // 土の山（丸屋根のすそから山へ溶け込む）と、すそに食い込む家。高さは、地下道を掘る前の地面に合わせる
    const gU=(u,v)=>{CTN.off=true;const g=gh(u,v);CTN.off=false;return g;};
    for(let a=0;a<NA;a++){const t0=a/NA*6.2832,t1=(a+1)/NA*6.2832;
      const FS=[1.0,1.05,1.16,1.34,1.58,1.84],YS=(t,f,q)=>{if(q===0)return yb+16;if(q===1)return yb+5;const p=E(t,f),g=gU(p[0],p[1])-1.5,k=(q-1)/(FS.length-2);return yb+5+(g-yb-5)*Math.pow(k,0.7);};
      for(let q=0;q<FS.length-1;q++){const f0=FS[q],f1=FS[q+1],A=E(t0,f0),B=E(t1,f0),C=E(t1,f1),D=E(t0,f1);
        face([[D[0],YS(t0,f1,q+1),D[1]],[C[0],YS(t1,f1,q+1),C[1]],[B[0],YS(t1,f0,q),B[1]],[A[0],YS(t0,f0,q),A[1]]],q===0?'#5a5046':mul(mix('#d2a878','#b88c60',((a*7+q*3)%5)/5),0.82+0.06*q),ref);}
      for(let n=0;n<7;n++){const f=1.1+R()*0.7,t=t0+R()*0.098,p=E(t,f),g0=gU(p[0],p[1])-1.5,y=yb+5+(g0-yb-5)*Math.pow(clamp((f-1.05)/0.79,0,1),0.7)-0.5,w=5+R()*7,d=5+R()*7,hh=4+R()*9,c_=CL2[Math.floor(R()*CL2.length)];
        {const W0=chkW(p[0],0,p[1]);hsAdd(c,'chal',W0[0],Y+y+2,W0[2],Math.atan2(CHL.A[1],CHL.A[0])+Math.atan2(p[1]-cv,p[0]-cu),d,w,Math.max(3.4,hh),Y+y-16,chw(c_,R()),['#b8503e','#2f7f8c','#e0a030','#5a8a50'][n%4],R());}}}
    hsEnd(c);
    for(let a=0;a<NA;a++)for(let b=0;b<NB;b++){const A=P(a,b),B=P(a+1,b),C=P(a+1,b+1),D=P(a,b+1),band=b%3===1,seam=a%8===0;
      let k=mix('#7a96a6','#a4bcc8',R()*0.5+b/NB*0.5);if(band)k=mul(k,0.76);if(seam)k=mul(k,0.82);if(R()<0.06)k=mul(k,0.68);
      face(b===NB-1?[A,B,C]:[A,B,C,D],k,ref);}
    // 鋲の帯
    for(let b=1;b<NB;b+=3)for(let a=0;a<NA*2;a++){const t=a/(NA*2)*Math.PI*2,p=(b+0.5)/NB*Math.PI/2,k=Math.cos(p)+0.004,x=cu+Math.cos(t)*RU*k,z=cv+Math.sin(t)*RV*k,y=yb+16+H*Math.sin(p);
      face([[x-1.3,y,z],[x,y+1.7,z],[x+1.3,y,z],[x,y-1.7,z]],'#4e5c66',[cu,y,cv]);}
    const tube=(x,z,y0,y1,r0,r1,c0,c1)=>{const n=8;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;face([[x+Math.cos(a0)*r0,y0,z+Math.sin(a0)*r0],[x+Math.cos(a1)*r0,y0,z+Math.sin(a1)*r0],[x+Math.cos(a1)*r1,y1,z+Math.sin(a1)*r1],[x+Math.cos(a0)*r1,y1,z+Math.sin(a0)*r1]],i%2?c0:mul(c0,0.86),[x,(y0+y1)/2,z]);}
      if(c1)face(Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r1,y1,z+Math.sin(i/n*6.2832)*r1]),c1,[x,y1-5,z]);};
    // 上の塔は2つの塊（片側に4本、反対側に3本と小さな1本）
    const domeY=(du,dv)=>{const k=Math.min(1,Math.hypot(du/RU,dv/RV));return yb+16+H*Math.sqrt(Math.max(0,1-k*k));};
    for(const[su,sv,h,r]of[[-0.15,-0.42,135,8],[0.05,-0.36,165,9],[0.2,-0.46,120,7],[-0.02,-0.52,95,6],[0.05,0.5,150,10],[-0.2,0.58,120,8],[0.22,0.62,105,7],[0.0,0.72,70,9]]){
      const x=cu+su*RU,z=cv+sv*RV,y0=domeY(su*RU,sv*RV)-5;tube(x,z,y0,y0+h,r,r*0.7,'#b8b4ac','#2e2824');tube(x,z,y0+h*0.62,y0+h*0.67,r*1.3,r*1.25,'#6a645c',null);tube(x,z,y0,y0+h*0.18,r*1.5,r*1.1,'#8a847a',null);}
    // 針の尖塔：まっすぐな細い針で、根元は火山のすそのように反って広がる
    const spire=(bu,bv,H2,R0,col)=>{const NR=40,NS=28,pts=[];for(let i=0;i<=NR;i++){const s=i/NR,r=R0*Math.pow(1-s,3.2)+3.2*(1-s*0.5);pts.push([bu,yb-30+H2*s,bv,r]);}
      for(let i=0;i<NR;i++){const a=pts[i],b=pts[i+1];for(let k=0;k<NS;k++){const t0=k/NS*6.2832,t1=(k+1)/NS*6.2832;let cc=mix(col,'#e8d8bc',i/NR*0.7);if(k%4===0)cc=mul(cc,0.84);
        face([[a[0]+Math.cos(t0)*a[3],a[1],a[2]+Math.sin(t0)*a[3]],[a[0]+Math.cos(t1)*a[3],a[1],a[2]+Math.sin(t1)*a[3]],[b[0]+Math.cos(t1)*b[3],b[1],b[2]+Math.sin(t1)*b[3]],[b[0]+Math.cos(t0)*b[3],b[1],b[2]+Math.sin(t0)*b[3]]],cc,[a[0],a[1],a[2]]);}}
      {const a=pts[0],E=t=>{let q=1.3;for(const f of[1.1,1.3,1.6,2]){q=f;if(gh(bu+Math.cos(t)*a[3]*f,bv+Math.sin(t)*a[3]*f)>a[1]-(f-1)*a[3]*0.9)break;}const x=bu+Math.cos(t)*a[3]*q,z=bv+Math.sin(t)*a[3]*q;return[x,gh(x,z)-4,z];};
        for(let k=0;k<NS;k++){const t0=k/NS*6.2832,t1=(k+1)/NS*6.2832;face([E(t0),E(t1),[bu+Math.cos(t1)*a[3],a[1],bv+Math.sin(t1)*a[3]],[bu+Math.cos(t0)*a[3],a[1],bv+Math.sin(t0)*a[3]]],mul(mix(col,'#e8d8bc',0),k%4===0?0.84:1),[bu,a[1]-60,bv]);}} // すそを地面までつなぐ（浮いて見えないように）
      const tp=pts[NR];tube(tp[0],tp[2],tp[1]-6,tp[1]+55,2.6,1.4,'#dfe6ea',null);tube(tp[0],tp[2],tp[1]-40,tp[1]-30,5,4.5,'#8a8278',null);};
    spire(cu+30,cv-RV-55,430,170,'#cfae86');spire(cu+20,cv+RV+40,230,120,'#c8a67e');}
  // ================= 世界の向きに回して、形に分ける =================
  const A=CHL.A,B=CHL.B,T=f=>{f.v=f.v.map(p=>chkW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=chkW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  F.forEach(T);EMF.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(EMF,{em:1,glow:0.35});CHL.tris=F.concat(EMF).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 遠くからの影（丸屋根と尖塔。霧の先、約30kmまで）
function chkSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(!CHL.c||CHL.W==null)return;const g=CHL.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+(g.far||1500)-30||dd>30000)return;
  const pr=(u,y,v)=>{const p=chkW(u,y,v),ddx=p[0]-wx,ddz=p[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(p[1],qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m));
  const yb=g.h+CHD.hill,cu=CHD.u,cv=CHD.v;c.fillStyle=cl(140,156,168);c.beginPath();for(let i=0;i<=24;i++){const t=i/24*Math.PI,p=pr(cu,yb+14+CHD.h*Math.sin(t),cv+Math.cos(t)*CHD.r*1.5);if(!p)return;i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.closePath();c.fill();
  const tri=(u,v,h,w,col)=>{const a=pr(u,yb-10,v-w),b=pr(u,yb-10,v+w),t=pr(u,yb+h,v);if(!a||!b||!t)return;c.fillStyle=col;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(t[0],t[1]);c.lineTo(b[0],b[1]);c.closePath();c.fill();};
  tri(cu+30,cv-CHD.r*1.5-55,470,60,cl(200,176,140));tri(cu+20,cv+CHD.r*1.5+40,260,45,cl(196,170,136));
  for(const[a,d,h]of[[0.2,0.35,110],[2.5,0.4,95],[5.0,0.2,120],[4.1,0.55,80]])tri(cu+Math.cos(a)*CHD.r*d,cv+Math.sin(a)*CHD.r*d,CHD.h+14+h,9,cl(150,146,138));}
// ================= クラーゾ（大きな古い坑道が崩れてできた大穴と、まわりを輪に囲む町。作者の絵 2026-12-18） =================
// 穴のふち（RP）と家並みの外のふち（RO）は角度ごとの表。高さは c.h からの差
function klzInit(){const c=MAP.cities.find(q=>q.name==='クラーゾ');KLZ.c=c;KLZ.HS=null;if(!c)return;c.far=2300;c.edge=1;
  const N=720,RO=new Float32Array(N),RP=new Float32Array(N);
  for(let i=0;i<N;i++){const t=i/N*Math.PI*2,ca=Math.cos(t),sa=Math.sin(t);
    RO[i]=800+22*Math.sin(3*t+1.1)+14*Math.sin(5*t+0.3)+fbm(ca*2.5+5,sa*2.5,1601,3)*50;
    RP[i]=560+18*Math.sin(4*t+2)+fbm(ca*4+5,sa*4,1603,3)*60+fbm(ca*12+5,sa*12,1605,2)*18;}
  KLZ.RO=RO;KLZ.RP=RP;KLZ.D=260;
  KLZ.G=[];for(const rd of MAP.roads)for(const s of rd)for(const o of[0,2])if(Math.hypot(s[o]-c.x,s[o+1]-c.z)<960){const a=Math.atan2(s[o+1]-c.z,s[o]-c.x);if(!KLZ.G.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<0.12))KLZ.G.push(a);}} // 道が終わる所（門と門の前の広場）
function klzTab(T,t){const N=720,f=((t/(Math.PI*2))%1+1)%1*N,i=Math.floor(f)%N,k=f-Math.floor(f);return T[i]+(T[(i+1)%N]-T[i])*k;}
function klzProf(d,t,x,z){const p=klzProf0(d,t,x,z),rp=klzTab(KLZ.RP,t);if(d<=rp||!KLZ.G)return p;const ga=1-smooth01((klzGate(t,d)-70)/40);return ga>0?p*(1-ga*smooth01((d-rp)/70)):p;} // 門から穴のふちまでは丘をなくして平らにつなぐ（作者の指示 2026-12-18「道の先の丘をなくして、街と平滑につなげて」）
function klzProf0(d,t,x,z){const rp=klzTab(KLZ.RP,t),ro=klzTab(KLZ.RO,t),ri=ro-150,RF=rp*0.6,D=KLZ.D;
  if(d<RF)return -D+2*Math.floor(d/45); // 穴の底（浅い輪の段）
  if(d<rp){const s=clamp((d-RF)/(rp-RF)+fbm(t*60,d/25,1611,2)*0.035,0,1),k=s*3,n=Math.min(2,Math.floor(k)),f=k-n,g=(n+smooth01((f-0.22)/0.78))/3;return -D+16+(D-13)*g;} // 崖の壁（3段の棚）
  if(d<ri)return 3+13*smooth01((d-rp)/70)+Math.max(0,fbm(x/60,z/60,1615,3))*14; // 穴と家並みの間の土の起伏
  return 16+8*Math.sin(Math.PI*clamp((d-ri)/(ro-ri),0,1));} // 家並みの土手
// 街は少し高い台の上（作者の指示 2026-12-18「街の周囲に少し高くなっていく傾斜」）。外へ約1.1kmかけて下りる。道の所だけ谷間（「入り口部分だけ谷間にして入りやすく」）
var KLZH=55,KLZW=1100;
function klzGate(t,d){let m=1e9;for(const g of KLZ.G)m=Math.min(m,Math.abs(Math.atan2(Math.sin(t-g),Math.cos(t-g)))*d);return m;} // いちばん近い門からの横のへだたり（m）
function klzNear(x,z){const c=KLZ.c;if(!c||!KLZ.RO)return false;const dx=x-c.x,dz=z-c.z;return dx*dx+dz*dz<Math.pow(800+KLZW+120,2);}
function klzGround(x,z,h){const c=KLZ.c;if(!c||!KLZ.RO)return h;const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>Math.pow(870+KLZW+80,2))return h;const d=Math.sqrt(d2),t=Math.atan2(dz,dx),ro=klzTab(KLZ.RO,t);
  if(d<ro){let p=c.h+KLZH+klzProf(d,t,dx,dz);return p;} // 門の下の通り道は広場と同じ高さ
  const u=clamp((d-ro)/KLZW,0,1),top=c.h+KLZH+16,surf=h+(top-h)*(1-smooth01(u));
  // 土手のすその砂の尾根（放射状の筋）
  const bh=(30+fbm(Math.cos(t)*6+3,Math.sin(t)*6,1617,3)*16)*(0.45+1.1*Math.max(0,fbm(x/90,z/90,1623,3)+0.35)),bump=d<ro+50?smooth01((d-ro+5)/55):1-smooth01((d-ro-50)/300);
  const b=bh*bump*(1+0.22*Math.sin(t*90+fbm(Math.cos(t)*3,Math.sin(t)*3,1619,2)*4));
  // 谷間：道に沿って（門の近くは門の向きに）、谷の底は外の地面から広場までゆるく上る
  const rd=roadDist(x,z),gd=klzGate(t,d),w=Math.min(rd,gd+(d>ro+260?1e9:0)),vg=1-smooth01((w-48)/70),floor=h+(c.h+KLZH-h)*(1-u);
  const side=vg>0&&vg<1?Math.sin(Math.PI*vg)*6*(1-u):0; // 谷の肩の小さな盛り上がり
  return surf+b*(1-vg)+side+(floor-surf)*vg;}
function klzIn(x,z,m){const c=KLZ.c;if(!c||!KLZ.RO)return false;const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>1e6)return false;return Math.sqrt(d2)<klzTab(KLZ.RO,Math.atan2(dz,dx))+(m||0);}
function klzOut(){const c=KLZ.c;if(!c||typeof VEH==='undefined'||!klzIn(VEH.x,VEH.z,-5))return false;const t=Math.atan2(VEH.z-c.z,VEH.x-c.x),r=klzTab(KLZ.RO,t)+45;
  VEH.x=c.x+Math.cos(t)*r;VEH.z=c.z+Math.sin(t)*r;VEH.h=Math.atan2(c.z-VEH.z,c.x-VEH.x);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
// 家（輪の土手の上にぎっしり、穴のふちと間の土にはまばら）
function klzHouses(){if(KLZ.HS||!KLZ.c)return;const c=KLZ.c,R=rng(7703),HS=[];
  for(let x=-880;x<880;x+=11)for(let z=-880;z<880;z+=11){const xx=x+(R()-0.5)*5,zz=z+(R()-0.5)*5,r1=R(),r2=R(),r3=R(),d=Math.hypot(xx,zz);if(d<400)continue;
    const t=Math.atan2(zz,xx),ro=klzTab(KLZ.RO,t),rp=klzTab(KLZ.RP,t),ri=ro-150;if(d>ro-5)continue;if(klzGate(t,d)<84+(d<ro-125?20:0))continue; // 門の所
    let p;if(d>=ri)p=fbm(xx/80,zz/80,1621,2)>0.55?0.25:0.95;else if(d<rp+8)continue;else if(d<rp+40)p=0.6;else p=0.15+0.6*smooth01((d-(ri-50))/50);
    if(r1>p)continue;
    const mid=d>=ri?Math.sin(Math.PI*(d-ri)/(ro-ri)):0.2,big=r3<0.05,ww=big?13+r2*7:6+r2*5,dd=big?11+R()*7:6+R()*5,an=t+(R()-0.5)*0.25,st=big?3+Math.floor(R()*3):1+Math.floor(R()*(2+mid*3.5));
    const ca=Math.cos(an),sa=Math.sin(an),cor=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]].map(([a,b])=>[xx+a*ca-b*sa,zz+a*sa+b*ca]);
    let lo=1e9,hi=-1e9;for(const[a,b]of cor){const g=groundH(c.x+a,c.z+b);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>12)continue;
    const top=R()<0.45?[(R()-0.5)*dd*0.4,(R()-0.5)*ww*0.4,dd*(0.4+R()*0.3),ww*(0.4+R()*0.3),2.8+R()*3.5]:null;
    HS.push([xx,zz,dd,ww,an,lo-2-c.h-KLZH,hi-c.h-KLZH+st*3.1+0.3,KCL[Math.floor(R()*KCL.length)],R()<0.13?KAC[Math.floor(R()*KAC.length)]:null,R(),R()<0.15?1:R()<0.16?2:0,top]);}
  KLZ.HS=HS;}
function klzParts(c){klzHouses();const R=rng(7801),Y=c.h+KLZH,F=[],EMF=[],D=KLZ.D;
  const mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1)),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const gh=(x,z)=>groundH(c.x+x,c.z+z)-Y;
  // 箱の梁（A から B へ、幅 w・高さ h）
  const beam=(A,B,w,h,col)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)||1,ux=dx/L,uy=dy/L,uz=dz/L;let sx=-uz,sz=ux,sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;const ty=[uy*sz*0-0,0,0];
    const vx=-(uy*sz),vy=uz*sx-ux*sz,vz=uy*sx;const P=(p,a,b)=>[p[0]+sx*a*w/2+vx*b*h/2,p[1]+vy*b*h/2,p[2]+sz*a*w/2+vz*b*h/2];
    const S=[[1,1],[1,-1],[-1,-1],[-1,1]];for(let i=0;i<4;i++){const a=S[i],b=S[(i+1)%4];face([P(A,a[0],a[1]),P(B,a[0],a[1]),P(B,b[0],b[1]),P(A,b[0],b[1])],i%2?mul(col,0.85):col,[(A[0]+B[0])/2,(A[1]+B[1])/2-10,(A[2]+B[2])/2]);}};
  const cyl=(x,z,y0,y1,r,n,col,cap,ref)=>{const rf=ref||[x,(y0+y1)/2,z];for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;face([[x+Math.cos(a0)*r,y0,z+Math.sin(a0)*r],[x+Math.cos(a1)*r,y0,z+Math.sin(a1)*r],[x+Math.cos(a1)*r,y1,z+Math.sin(a1)*r],[x+Math.cos(a0)*r,y1,z+Math.sin(a0)*r]],i%3===0?mul(col,0.9):col,rf);}
    if(cap){const pts=[];for(let i=0;i<n;i++){const a=-i/n*6.2832;pts.push([x+Math.cos(a)*r,y1,z+Math.sin(a)*r]);}face(pts,cap===true?mul(col,0.92):cap,[x,y1-5,z]);}};
  const ring=(r0,r1,y0,y1,n,col,ref)=>{for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;face([[Math.cos(a0)*r0,y0,Math.sin(a0)*r0],[Math.cos(a1)*r0,y0,Math.sin(a1)*r0],[Math.cos(a1)*r1,y1,Math.sin(a1)*r1],[Math.cos(a0)*r1,y1,Math.sin(a0)*r1]],typeof col==='function'?col(i):col,ref||[Math.cos(a0)*(r0+r1)/2,Math.min(y0,y1)-5,Math.sin(a0)*(r0+r1)/2]);}};
  // ================= 地面（穴の底・崖の壁と棚・間の土・家並みの土手・まわりの砂の尾根） =================
  {const NA=360,FR=[];for(let k=0;k<=8;k++)FR.push(['f',k/8]);for(let k=1;k<=30;k++)FR.push(['w',k/30]);for(let k=1;k<=8;k++)FR.push(['i',k/8]);for(let k=1;k<=6;k++)FR.push(['b',k/6]);for(let k=1;k<=40;k++)FR.push(['o',k/40]);
    const rad=(t,q)=>{const rp=klzTab(KLZ.RP,t),ro=klzTab(KLZ.RO,t),ri=ro-150,RF=rp*0.6;return q[0]==='f'?RF*q[1]:q[0]==='w'?RF+(rp-RF)*q[1]:q[0]==='i'?rp+(ri-rp)*q[1]:q[0]==='b'?ri+(ro-ri)*q[1]:ro+(KLZW+60)*q[1];};
    const V=[];for(let i=0;i<=NA;i++){const t=i/NA*6.2832,col=[];for(const q of FR){const r=rad(t,q),x=Math.cos(t)*r,z=Math.sin(t)*r;col.push([x,gh(x,z)-(q[0]==='o'?2.5+4*Math.min(1,q[1]*6):2.5),z,q[0]]);}V.push(col);}
    for(let i=0;i<NA;i++)for(let j=0;j<FR.length-1;j++){const A=V[i][j],B=V[i+1][j],C=V[i+1][j+1],E=V[i][j+1],kind=FR[j+1][0],y=(A[1]+C[1])/2,sl=Math.abs(C[1]-B[1])/(Math.hypot(C[0]-B[0],C[2]-B[2])||1),rr=R();
      let k;if(kind==='f'){k=mix('#5a4c40','#6a5a4a',rr*0.6+(j%2)*0.3);if(j===4||j===6)k=mix('#7a6a58','#86745e',rr);}
      else if(kind==='w'){const band=((y/13)%1+1)%1,deep=clamp((y+D)/D,0,1);k=sl>0.6?mix(mix('#7a4630','#c0703e',deep),mix('#8a5236','#d88c56',deep),band>0.55?0.9:0.2):mix('#a86e48','#d8a070',deep);if(sl>0.6&&(i%7===0||i%11===3))k=mul(k,0.82);}
      else if(kind==='i')k=mix('#c8804e','#dc9a62',rr);else if(kind==='b')k=mix('#b88e68','#c89c74',rr);else{k=mix('#d89a64','#e4ac74',rr);if(sl>0.12)k=mul(k,0.9);}
      k=mul(k,0.95+R()*0.08);face([A,E,C].map(p=>p.slice(0,3)),k,[A[0],y-40,A[2]]);face([A,C,B].map(p=>p.slice(0,3)),k,[A[0],y-40,A[2]]);}}
  // ================= 真ん中の塔（タンクの束・管・足場の輪）と、上の冠の輪 =================
  const FY=-D+1,C0=-24,C1=34,R2=128,R1=90;
  cyl(0,0,FY,C0,52,24,'#6a5a4c');
  for(let i=0;i<78;i++){const ri=i%3,a=i/26*6.2832+ri*0.12+R()*0.1,rr=[62,95,128][ri]+R()*14,x=Math.cos(a)*rr,z=Math.sin(a)*rr,r=13+R()*11,y0=FY+R()*25,y1=(rr>R2-10?C0+R()*40:C0-4-R()*40),col=['#a87e58','#b88c64','#8e6a4c','#c49a70','#9a7a5e','#b07a50','#8a7060','#c8a07a'][Math.floor(R()*8)];
    cyl(x,z,y0,y1,r,14,col,false);for(let s=0;s<4;s++){const yb=y0+(y1-y0)*(0.15+s*0.25);cyl(x,z,yb,yb+2.2,r+0.8,14,mul(col,0.72),false);}
    for(let s=0;s<3;s++){const r0=r*Math.cos(s*0.5),r1=r*Math.cos((s+1)*0.5),ya=y1+r*0.45*Math.sin(s*0.5),yb2=y1+r*0.45*Math.sin((s+1)*0.5);for(let q=0;q<14;q++){const a0=q/14*6.2832,a1=(q+1)/14*6.2832;face([[x+Math.cos(a0)*r0,ya,z+Math.sin(a0)*r0],[x+Math.cos(a1)*r0,ya,z+Math.sin(a1)*r0],[x+Math.cos(a1)*r1,yb2,z+Math.sin(a1)*r1],[x+Math.cos(a0)*r1,yb2,z+Math.sin(a0)*r1]],mul(col,1.05),[x,y1,z]);}}}
  for(let i=0;i<40;i++){const a=R()*6.2832,rr=55+R()*100;cyl(Math.cos(a)*rr,Math.sin(a)*rr,FY,C0,1.6+R()*1.6,6,'#5a4a3e',false);}
  for(const yy of[FY+45,FY+105,FY+165]){ring(48,178,yy,yy,64,'#7a6a5a');ring(178,178,yy-3,yy,64,'#5e5044');ring(178,178,yy,yy+3.5,64,'#4a4038');for(let i=0;i<32;i++){const a=i/32*6.2832;beam([Math.cos(a)*176,yy-30,Math.sin(a)*176],[Math.cos(a)*176,yy,Math.sin(a)*176],1.4,1.4,'#5e5044');}}
  for(let i=0;i<18;i++){const a=R()*6.2832,rr=150+R()*25,r=9+R()*7,x=Math.cos(a)*rr,z=Math.sin(a)*rr,yy=[FY+45,FY+105,FY+165][Math.floor(R()*3)],col=['#a87e58','#8e6a4c','#c49a70'][Math.floor(R()*3)];cyl(x,z,yy,yy+12+R()*14,r,12,col,true);} // 足場の輪の上の低いタンク
  // 冠の輪（中が空洞、上に足場と小屋）
  ring(R2,R2,C0,C1,96,i=>mul(mix('#c8804c','#b87040',(i*7%5)/5),1));for(let q=0;q<5;q++){const yy=C0+8+q*12;ring(R2+0.6,R2+0.6,yy,yy+2.5,96,'#8a5634');}
  ring(R1,R2,C1,C1,96,i=>mix('#d49a66','#c88a58',(i*3%4)/4));ring(R2,R1,C0,C0,96,'#4a3a2e');ring(R1,R1,C1,C0-6,96,'#3a2c24');
  ring(0,R1,C0-6,C0-6,48,'#2a2018');for(let i=0;i<12;i++){const a=i/12*6.2832;beam([Math.cos(a)*30,C0-3,Math.sin(a)*30],[Math.cos(a)*R1,C0-3,Math.sin(a)*R1],3,3,'#5a4636');}
  cyl(0,0,C0-6,C0+6,30,16,'#5a4636',true);
  for(let i=0;i<72;i++){const a=i/72*6.2832,x=Math.cos(a)*(R2-3),z=Math.sin(a)*(R2-3);beam([x,C1,z],[x,C1+12,z],1.2,1.2,'#5e4a3a');}
  for(const yy of[C1+6,C1+12])for(let i=0;i<72;i++){const a0=i/72*6.2832,a1=(i+1)/72*6.2832;beam([Math.cos(a0)*(R2-3),yy,Math.sin(a0)*(R2-3)],[Math.cos(a1)*(R2-3),yy,Math.sin(a1)*(R2-3)],0.8,0.8,'#6a5444');}
  for(let i=0;i<30;i++){const a=R()*6.2832,r=R1+8+R()*(R2-R1-16),x=Math.cos(a)*r,z=Math.sin(a)*r,w=5+R()*6,h=3+R()*5,col=KCL[Math.floor(R()*KCL.length)];const q=[[x-w/2,z-w/2],[x+w/2,z-w/2],[x+w/2,z+w/2],[x-w/2,z+w/2]];for(let k=0;k<4;k++){const A=q[k],B=q[(k+1)%4];face([[A[0],C1,A[1]],[B[0],C1,B[1]],[B[0],C1+h,B[1]],[A[0],C1+h,A[1]]],mul(col,k%2?0.9:1),[x,C1,z]);}face(q.map(p=>[p[0],C1+h,p[1]]),mul(col,0.92),[x,C1,z]);}
  // ================= 梁（冠から穴のふちへ渡す長い桁と、底へ下りる脚） =================
  for(let i=0;i<9;i++){const a=i/9*6.2832+0.3+R()*0.2,rp=klzTab(KLZ.RP,a),A=[Math.cos(a)*R2,C0+18,Math.sin(a)*R2],Lx=Math.cos(a)*(rp+40),Lz=Math.sin(a)*(rp+40),B=[Lx,gh(Lx,Lz)+2,Lz];
    beam(A,B,4,4,'#9a8a78');const A2=[A[0],A[1]-9,A[2]],B2=[B[0],B[1]-7,B[2]];beam(A2,B2,2.4,2.4,'#7a6c5e');
    const n=Math.floor(Math.hypot(B[0]-A[0],B[2]-A[2])/22);for(let s=0;s<n;s++){const f0=s/n,f1=(s+1)/n,P=(X,Y,f)=>[X[0]+(Y[0]-X[0])*f,X[1]+(Y[1]-X[1])*f,X[2]+(Y[2]-X[2])*f];beam(P(A,B,f0),P(A2,B2,f1),1.2,1.2,'#6a5c50');beam(P(A,B,f0),P(A2,B2,f0),1.2,1.2,'#6a5c50');}
    if(i%2===0){const b=[Math.cos(a)*(R2+10),C0,Math.sin(a)*(R2+10)],fr=klzTab(KLZ.RP,a)*0.55,e=[Math.cos(a)*fr,FY+2,Math.sin(a)*fr];beam(b,e,3,3,'#7a6c5e');}}
  for(let i=0;i<8;i++){const a=i/8*6.2832+0.15,x=Math.cos(a)*(R2+12),z=Math.sin(a)*(R2+12);beam([x,FY,z],[x,C1+30+R()*25,z],2,2,'#8a7a6a');}
  // 底の不思議な磁場（うす紫の光の輪）と底の小屋・機械
  {const N=96;let y=FY;for(const[r0,r1]of[[196,204],[232,236]])for(let i=0;i<N;i++){y=-D+2*Math.floor(r0/45)-1.6;if(r0>200&&i%3===0)continue;const a0=i/N*6.2832,a1=(i+1)/N*6.2832;efc([[Math.cos(a0)*r0,y,Math.sin(a0)*r0],[Math.cos(a1)*r0,y,Math.sin(a1)*r0],[Math.cos(a1)*r1,y,Math.sin(a1)*r1],[Math.cos(a0)*r1,y,Math.sin(a0)*r1]],'#a888f0',[0,y-5,0]);}
    for(let i=0;i<40;i++){const a=R()*6.2832,r=185+R()*60,x=Math.cos(a)*r,z=Math.sin(a)*r,h=3+R()*7,w=1+R()*1.5;y=gh(x,z)-2.5;efc([[x-w,y,z],[x+w,y,z],[x,y+h,z]],'#c0a8ff',[x,y-5,z]);efc([[x,y,z-w],[x,y,z+w],[x,y+h,z]],'#c0a8ff',[x,y-5,z]);}} // 底の不思議な磁場：うす紫の光の輪と、地面から突き出た光る結晶
  for(let i=0;i<70;i++){const a=R()*6.2832,r=150+R()*130,x=Math.cos(a)*r,z=Math.sin(a)*r,y=gh(x,z),w=4+R()*7,d=4+R()*7,h=2.5+R()*5,col=mix('#6a5a4a','#8a7a66',R());const q=[[x-d/2,z-w/2],[x+d/2,z-w/2],[x+d/2,z+w/2],[x-d/2,z+w/2]];for(let k=0;k<4;k++){const A=q[k],B=q[(k+1)%4];face([[A[0],y-1,A[1]],[B[0],y-1,B[1]],[B[0],y+h,B[1]],[A[0],y+h,A[1]]],mul(col,k%2?0.88:1),[x,y,z]);}face(q.map(p=>[p[0],y+h,p[1]]),mul(col,0.9),[x,y,z]);}
  // ================= 家（白っぽい箱、平らな屋根、ときどき屋上の緑・赤い屋根・2段目の小屋、暗い窓） =================
  hsBegin(c);{const KA=['#b8603a','#4f7a86','#c8a04a','#7a8a4a','#8a5a48'];
  for(const[u,v,d,w,an,y0,y1,cc,acc,rr]of KLZ.HS){const e=(rr*613.1)%1,tn=e<0.45?0:e<0.75?2:e<0.88?1:3;hsSeat(c,'klz',c.x+u,c.z+v,an+tn*Math.PI/2,tn%2?w:d,tn%2?d:w,Math.max(3.4,y1-y0-2.6),hx(cc).map((v,i)=>Math.min(255,v*(0.96+rr*0.1)*[1.06,0.98,0.84][i])),acc||KA[Math.floor(rr*KA.length)],rr);}}
  hsEnd(c);
  // ================= 門（谷の両側の地面から地面へ低く広く渡るアーチ。鉄のパイプを組んだ骨組み。作者の指示 2026-12-18「こんな感じのカーブにして、鉄のパイプや金属の構造で作って」。飾りや塔はなし） =================
  {const pipe=(A,B,r,col,n)=>{n=n||6;const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)||1,u=[dx/L,dy/L,dz/L],h=Math.abs(u[1])<0.9?[0,1,0]:[1,0,0];
      let a=[u[1]*h[2]-u[2]*h[1],u[2]*h[0]-u[0]*h[2],u[0]*h[1]-u[1]*h[0]];const al=Math.hypot(...a);a=a.map(v=>v/al);const b=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]];
      const ref=[(A[0]+B[0])/2,(A[1]+B[1])/2-8,(A[2]+B[2])/2];for(let i=0;i<n;i++){const t0=i/n*6.2832,t1=(i+1)/n*6.2832,o=t=>[a[0]*Math.cos(t)*r+b[0]*Math.sin(t)*r,a[1]*Math.cos(t)*r+b[1]*Math.sin(t)*r,a[2]*Math.cos(t)*r+b[2]*Math.sin(t)*r],o0=o(t0),o1=o(t1);
        face([[A[0]+o0[0],A[1]+o0[1],A[2]+o0[2]],[A[0]+o1[0],A[1]+o1[1],A[2]+o1[2]],[B[0]+o1[0],B[1]+o1[1],B[2]+o1[2]],[B[0]+o0[0],B[1]+o0[1],B[2]+o0[2]]],i%2?col:mul(col,0.86),ref);}};
    for(const g of KLZ.G){const ca=Math.cos(g),sa=Math.sin(g),d0=klzTab(KLZ.RO,g)+10,P=(s,r,y)=>[ca*(d0-r)-sa*s,y,sa*(d0-r)+ca*s];
      const S=112,PK=60,pL=P(-S,0,0),pR=P(S,0,0),gL=gh(pL[0],pL[2]),gR=gh(pR[0],pR[2]),H=PK-(gL+gR)/2;
      const Y=sv=>H*(1-(sv/S)*(sv/S))+gL+(gR-gL)*(sv+S)/(2*S)-3,N=40,DP=8,HW=5,RU='#6e5444',RD='#5a4436';
      const node=(k)=>{const sv=-S+2*S*k/N,e=0.5,dy=(Y(sv+e)-Y(sv-e))/(2*e),nl=Math.hypot(dy,1),ns=-dy/nl,ny=1/nl;return[[-HW,0],[HW,0],[-HW,-DP],[HW,-DP]].map(([r,o])=>P(sv+ns*o,r,Y(sv)+ny*o));};
      const ND=[];for(let k=0;k<=N;k++)ND.push(node(k));
      for(let k=0;k<N;k++){const A=ND[k],B=ND[k+1];for(let q=0;q<4;q++)pipe(A[q],B[q],q<2?1.3:1.0,q<2?RU:RD,8); // 4本の弦
        pipe(A[0],A[1],0.55,RD);pipe(A[2],A[3],0.55,RD);pipe(A[0],A[2],0.55,RD);pipe(A[1],A[3],0.55,RD); // 輪
        const z=k%2;pipe(A[z?0:2],B[z?2:0],0.5,RU);pipe(A[z?1:3],B[z?3:1],0.5,RU);pipe(A[z?0:1],B[z?1:0],0.45,RD);pipe(A[z?2:3],B[z?3:2],0.45,RD);} // 斜めの筋かい
      for(const k of[0,N]){const A=ND[k],cx=(A[0][0]+A[3][0])/2,cz=(A[0][2]+A[3][2])/2,cy=Math.min(A[0][1],A[2][1]),sv=k?S:-S,fy=gh(cx,cz);
        const q=[P(sv-9,-9,0),P(sv+9,-9,0),P(sv+9,9,0),P(sv-9,9,0)];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];face([[a[0],fy-6,a[2]],[b[0],fy-6,b[2]],[b[0],fy+3,b[2]],[a[0],fy+3,a[2]]],'#8a7a6a',[cx,fy-10,cz]);}face(q.map(p=>[p[0],fy+3,p[2]]),'#9a8a78',[cx,fy-10,cz]); // 足もとの土台
        for(let qq=0;qq<4;qq++)pipe([A[qq][0],fy+2,A[qq][2]],A[qq],1.2,RD,8);}}}
  // 家並みの上の細い竿とアンテナ
  for(let i=0;i<60;i++){const h=KLZ.HS[Math.floor(R()*KLZ.HS.length)];if(!h)break;const x=h[0],z=h[1],y=h[6],H=22+R()*50;beam([x,y,z],[x,y+H,z],0.9,0.9,'#6a5a4c');beam([x-3,y+H-4,z],[x+3,y+H-4,z],0.5,0.5,'#6a5a4c');if(R()<0.4)efc([[x-0.8,y+H,z],[x+0.8,y+H,z],[x+0.8,y+H+1.6,z],[x-0.8,y+H+1.6,z]],'#ff6040',[x,y+H-5,z]);}
  // ================= 世界の位置へ動かして、形に分ける =================
  const T=f=>{f.v=f.v.map(p=>[p[0]+c.x,p[1]+Y,p[2]+c.z]);f.fc=[f.fc[0]+c.x,f.fc[1]+Y,f.fc[2]+c.z];};
  F.forEach(T);EMF.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(EMF,{em:1,glow:0.35});KLZ.tris=F.concat(EMF).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 遠くからの影（家並みの輪と冠の輪。霧の先、約30kmまで）
function klzSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(!KLZ.c||!KLZ.RO)return;const g=KLZ.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+(g.far||1500)-30||dd>30000)return;
  const pr=(x,y,z)=>{const ddx=g.x+x-wx,ddz=g.z+z-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(g.h+KLZH+y,qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m));
  const N=48;c.fillStyle=cl(226,214,196);for(let i=0;i<N;i++){const t0=i/N*6.2832,t1=(i+1)/N*6.2832,r0=klzTab(KLZ.RO,t0)-60,r1=klzTab(KLZ.RO,t1)-60,a=pr(Math.cos(t0)*r0,0,Math.sin(t0)*r0),b=pr(Math.cos(t1)*r1,0,Math.sin(t1)*r1),e=pr(Math.cos(t1)*r1,34,Math.sin(t1)*r1),f=pr(Math.cos(t0)*r0,34,Math.sin(t0)*r0);if(!a||!b||!e||!f)continue;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(f[0],f[1]);c.closePath();c.fill();}
  c.fillStyle=cl(184,120,76);c.beginPath();let ok=1;for(let i=0;i<=24;i++){const t=i/24*Math.PI,p=pr(0,36+20*Math.sin(t),Math.cos(t)*165);if(!p){ok=0;break;}i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}if(ok){c.closePath();c.fill();}}
// ================= ドレン交易所の形（作者の絵 IMG_1231 2026-12-18「イラストを完璧に再現して」）：平地の丸い街。真ん中に古い塔の遺跡（いちばん高い尖塔と、まわりのぎざぎざの塔の群れ）、色とりどりの箱の家がぎっしり、外まわりに水路と緑、環状の道、土を盛った土塁の輪。道の所だけ土塁が切れて門になる =================
function drnInit(){const c=MAP.cities.find(q=>q.name==='ドレン交易所');DRN.c=c;if(!c)return;c.r=DRZ.RD0+15;c.far=2600;c.edge=1;c.fa=4600;
  DRN.G=[];for(const rd of MAP.roads)for(const s of rd)for(const o of[0,2])if(Math.hypot(s[o]-c.x,s[o+1]-c.z)<DRZ.RO+60){const a=Math.atan2(s[o+1]-c.z,s[o]-c.x);if(!DRN.G.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<0.2))DRN.G.push(a);}}
function drnGateD(t,d){let m=1e9;for(const g of DRN.G)m=Math.min(m,Math.abs(Math.atan2(Math.sin(t-g),Math.cos(t-g)))*d);return m;} // いちばん近い門からの横のへだたり（m）
// 街の形を少しいびつにする（作者の指示 2026-12-18「街の領域をすこしいびつにする」）：向きごとに半径が約0.88〜1.12倍に変わる
function drnK(t){return 1+0.07*Math.sin(2*t+0.8)+0.04*Math.sin(3*t+2.1)+0.025*Math.sin(5*t+0.4);}
function drnD(dx,dz){return Math.hypot(dx,dz)/drnK(Math.atan2(dz,dx));} // いびつな形に合わせた中心からの距離
function drnNear(x,z){const c=DRN.c;return !!c&&Math.hypot(x-c.x,z-c.z)<DRZ.RO+320;}
// 盛り土の高さ（作者の指示 2026-12-18「街全体を盛り土に合わせて持ち上げ、周囲の盛り土をイラスト通りに」）：街の床・水路・環状の道は盛り土の上（RH）。外は斜面で平地へ下り、門の所だけ長いゆるい坂
function drnLift(d,gd){const Z=DRZ;if(d<=Z.RT1)return Z.RH;const ex=170*(1-smooth01((gd-22)/45)),ro=Z.RO+ex;if(d>=ro)return 0;const t=(d-Z.RT1)/(ro-Z.RT1);return Z.RH*(1-(ex>20?t:smooth01(t)));}
function drnProf(x,z){const c=DRN.c,dx=x-c.x,dz=z-c.z,d=drnD(dx,dz),t=Math.atan2(dz,dx),Z=DRZ,gd=drnGateD(t,d);let p=drnLift(d,gd);
  if(d<Z.MD+40)p+=16*Math.pow(1-smooth01((d-30)/(Z.MD+10)),0.8); // 塔の遺跡の土台
  if(d>Z.CA0-4&&d<Z.CA1+4&&gd>16)p-=7*smooth01((d-Z.CA0+4)/5)*smooth01((Z.CA1+4-d)/5); // 水路の掘り
  if(d>Z.RO-10&&d<Z.RO+260&&gd>60){const n=fbm(dx/60,dz/60,2141,3);p+=Math.max(0,n)*30*smooth01((d-Z.RO+10)/30)*smooth01((Z.RO+260-d)/120);} // 盛り土のすその、ごつごつした土の起伏
  return p;}
function drnGround(x,z,h){const c=DRN.c;if(!c)return h;const d=Math.hypot(x-c.x,z-c.z);if(d>2900)return h;const dw=drnD(x-c.x,z-c.z);
  if(dw>DRZ.RO+260&&roadDist(x,z)>40){const n=Math.abs(fbm((x-c.x)/260,(z-c.z)/260,2131,3)),k=smooth01((dw-DRZ.RO-260)/200)*smooth01((2600-dw)/400);h-=14*k*smooth01(1-n/0.06);} // まわりの荒れ谷（浅い涸れ谷の筋。道は避ける）
  if(dw>DRZ.RO+480)return h;
  const fl=dw<DRZ.RO+180?1:1-smooth01((dw-DRZ.RO-180)/300);h+=(c.h-h)*fl;return h+drnProf(x,z);}
function drnIn(x,z,m){const c=DRN.c;return !!c&&drnD(x-c.x,z-c.z)<DRZ.RD0+(m||0);}
function drnRampHit(x,z){const c=DRN.c;if(!c)return false;const dx=x-c.x,dz=z-c.z,d=drnD(dx,dz);if(d<DRZ.RT1+4||d>DRZ.RO||roadDist(x,z)<24)return false;return drnGateD(Math.atan2(dz,dx),d)>50;} // 盛り土の斜面（門の坂のほかは上れない）
function drnOut(){const c=DRN.c;if(!c||typeof VEH==='undefined'||!drnIn(VEH.x,VEH.z,-3))return false;const t0=Math.atan2(VEH.z-c.z,VEH.x-c.x);let g=t0,bd=9;for(const q of DRN.G){const e=Math.abs(Math.atan2(Math.sin(t0-q),Math.cos(t0-q)));if(e<bd){bd=e;g=q;}}
  const r=(DRZ.RD0+DRZ.RD1)/2*drnK(g);VEH.x=c.x+Math.cos(g)*r;VEH.z=c.z+Math.sin(g)*r;VEH.h=g+Math.PI/2;VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function drnParts(c){const R=rng(2201),Y=c.h,F=[],EMF=[],Z=DRZ;
  const mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255)),mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const ghT=(x,z)=>{const o=TERDRAW;TERDRAW=true;const g=groundH(c.x+x,c.z+z)-Y;TERDRAW=o;return g;};
  const obox=(x,z,an,dd,ww,y0,y1,col,top)=>{const ca=Math.cos(an),sa=Math.sin(an),P=(a,b,y)=>[x+a*ca-b*sa,y,z+a*sa+b*ca],ref=[x,y0-6,z];
    const C=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];face([P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0],b[1],y1),P(a[0],a[1],y1)],i%2?mul(col,0.84):col,ref);}
    face(C.map(([a,b])=>P(a,b,y1)).reverse(),top||mul(col,1.06),ref);return P;};
  const gateD=(x,z)=>drnGateD(Math.atan2(z,x),drnD(x,z)),K=drnK;
  // ---- 家（色とりどりの箱。平らな屋根、ときどき手すり壁・屋上の小屋・木）。門からの大通りと、輪の通りはあける ----
  const HC=['#eaa060','#e08850','#f0b070','#b8c878','#a0b860','#d0dc98','#e8a8a0','#d898a0','#c8b0c8','#98b8d8','#a8c8e0','#f0d080','#f4dc98','#e8d0a8','#d8c0a0','#f0c8a0','#e8b888','#c8a888'],WIN='#4a3a30';
  hsBegin(c);const DAC=['#c8503a','#3f86a0','#e0a838','#6a9a4a','#b86a8a','#e8e0d0'];let nh=0;for(let x=-Z.HO*1.15;x<Z.HO*1.15;x+=11)for(let z=-Z.HO*1.15;z<Z.HO*1.15;z+=11){const xx=x+(R()-0.5)*4,zz=z+(R()-0.5)*4,d=drnD(xx,zz);if(d>Z.HO-4||d<Z.MD+12)continue;
    const gd=gateD(xx,zz);if(gd<10)continue;if(Math.abs(d-330)<5||Math.abs(d-230)<4)continue;if(R()<0.05)continue;
    if(R()<0.07){const e=R();hsTree(c,e<0.45?0:e<0.7?3:e<0.85?1:4,c.x+xx,c.z+zz,0.75+R()*0.6,R());continue;}
    const an=Math.atan2(zz,xx)+(R()<0.5?0:Math.PI/2)+(R()-0.5)*0.12,big=R()<0.07,dd=big?14+R()*6:8+R()*3.5,ww=big?12+R()*7:8+R()*3.5,ca=Math.cos(an),sa=Math.sin(an);
    let lo=1e9,hi=-1e9;for(const[a,b]of[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]]){const g=ghT(xx+a*ca-b*sa,zz+a*sa+b*ca);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>10)continue;
    const st=big?2+Math.floor(R()*2):1+Math.floor(R()*(d<300?2.8:2.2)),top=hi+st*3.1+0.4,col=hx(HC[Math.floor(R()*HC.length)]).map(v=>clamp(v*(0.92+R()*0.12),0,255));
    hsSeat(c,'dren',c.x+xx,c.z+zz,an+(R()<0.5?Math.PI:0),dd,ww,st*3.1+0.4,col,DAC[Math.floor(R()*DAC.length)],R());nh++;}
  // ---- 水路と緑（家並みの外まわり。門の所は橋） ----
  {const N=360,WC=hx('#5a96c0'),WD=hx('#3e7aa8');for(let i=0;i<N;i++){const a0=i/N*6.2832,a1=(i+1)/N*6.2832,am=(a0+a1)/2;if(drnGateD(am,Z.CA0)<18)continue;const y=ghT(Math.cos(am)*(Z.CA0-8)*K(am),Math.sin(am)*(Z.CA0-8)*K(am))-5,P=(a,r)=>[Math.cos(a)*r*K(a),y,Math.sin(a)*r*K(a)];
      // 水面：岸の近くは浅い緑、真ん中は深い青緑。細かく分けて、ゆっくり色が変わる
      {const M=5,wc=(a,t)=>{const s=1-Math.abs(t*2-1),f=fbm(Math.cos(a)*38+t*2.3,Math.sin(a)*38,2741,2)*0.35+0.5;return lerp3([104,138,112],[38,92,104],clamp(s*1.15-0.1+(f-0.5)*0.7,0,1)).map(v=>v/255);};for(let k=0;k<M;k++){const t0=k/M,t1=(k+1)/M,r0=lerp(Z.CA0,Z.CA1,t0),r1=lerp(Z.CA0,Z.CA1,t1),q=[[a0,r0,t0],[a1,r0,t0],[a1,r1,t1],[a0,r1,t1]];F.push(polyFace(q.map(e=>P(e[0],e[1])),[60,110,110],[Math.cos(am)*r0*K(am),y-9,Math.sin(am)*r0*K(am)]));const f=F[F.length-1];f.dc=0;f.vn=f.v.map(p=>{const e=q.find(e=>{const w=P(e[0],e[1]);return w[0]===p[0]&&w[2]===p[2];})||q[0];return[0,1,0,...wc(e[0],e[2])];});}}
      for(const[r,s]of[[Z.CA0,1],[Z.CA1,-1]]){const B=(a,d,h)=>{const k=K(a)*(r+s*d);return[Math.cos(a)*k,y+h,Math.sin(a)*k];},rf=[Math.cos(am)*(r-s*8)*K(am),y-2,Math.sin(am)*(r-s*8)*K(am)],up=[rf[0],y-30,rf[2]];
        // 石積みの岸：内へ傾いた壁を横長の石の段に分け、上に笠石。下の段は水あかで黒ずむ
        const RW=[[-0.2,-1.2],[0.5,0.9],[0.2,2.3],[-0.1,3.7],[-0.5,5.1]];for(let k=0;k<4;k++)for(let e=0;e<2;e++){const b0=a0+(a1-a0)*clamp(e/2+(k%2)*0.22*(e?1:0),0,1),b1=a0+(a1-a0)*(e?1:0.5+(k%2)*0.22),v=0.86+0.22*rkn(i*2+e,k*3+r,2743);face([B(b0,RW[k][0]*-1,RW[k][1]),B(b1,RW[k][0]*-1,RW[k][1]),B(b1,RW[k+1][0]*-1,RW[k+1][1]),B(b0,RW[k+1][0]*-1,RW[k+1][1])],mul(k===0?'#6f7458':k===1?'#a39674':'#c2b08c',v),rf);}
        face([B(a0,1.1,4.9),B(a1,1.1,4.9),B(a1,1.1,5.7),B(a0,1.1,5.7)],'#b9a884',rf);face([B(a0,1.1,5.7),B(a1,1.1,5.7),B(a1,-1.6,5.7),B(a0,-1.6,5.7)],mul('#d6c7a4',0.94+0.1*(i%3)/2),up);face([B(a0,-1.6,5.7),B(a1,-1.6,5.7),B(a1,-1.6,4.2),B(a0,-1.6,4.2)],'#a89874',[Math.cos(am)*(r+s*8)*K(am),y+4,Math.sin(am)*(r+s*8)*K(am)]);
        if(i%24===(s>0?6:17))for(let k=0;k<6;k++){/* 水ぎわへ下りる石段 */const q=B(am,1.1+k*0.75,0);obox(q[0],q[2],am,0.85,5,y-1.4,y+5.4-k*0.95,k%2?'#cbbb98':'#bfae8a');}}}
    // 人の渡る小さな石のアーチ橋（門と門の間に8つ）
    for(let i=0;i<8;i++){const a=(i+0.5)/8*6.2832+0.13;if(drnGateD(a,Z.CA0)<60)continue;const ca=Math.cos(a),sa=Math.sin(a),g=ghT(ca*(Z.CA0-8)*K(a),sa*(Z.CA0-8)*K(a)),n=12,L=Z.CA1-Z.CA0+7,at=(t,o,h)=>{const r=(Z.CA0-3.5+t*L)*K(a);return[ca*r-sa*o,g+h,sa*r+ca*o];},hh=t=>0.3+3.2*Math.sin(t*3.1416),ar=t=>{const q=clamp((t*L-4)/(L-8),0,1);return q<=0||q>=1?-5:-4.5+6*Math.sin(q*3.1416);};
      for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,c_=at((t0+t1)/2,0,-9);face([at(t0,-2.2,hh(t0)),at(t1,-2.2,hh(t1)),at(t1,2.2,hh(t1)),at(t0,2.2,hh(t0))],k%2?'#cdbd98':'#c2b18c',c_);for(const o of[-1,1]){const rf=at((t0+t1)/2,0,0);face([at(t0,o*2.6,ar(t0)),at(t1,o*2.6,ar(t1)),at(t1,o*2.6,hh(t1)+1.1),at(t0,o*2.6,hh(t0)+1.1)],k%2?'#b3a27c':'#a89772',rf);face([at(t0,o*2.2,hh(t0)+1.1),at(t1,o*2.2,hh(t1)+1.1),at(t1,o*2.2,hh(t1)),at(t0,o*2.2,hh(t0))],'#a09070',at((t0+t1)/2,o*9,hh(t0)));face([at(t0,o*2.2,hh(t0)+1.1),at(t1,o*2.2,hh(t1)+1.1),at(t1,o*2.6,hh(t1)+1.1),at(t0,o*2.6,hh(t0)+1.1)],'#dccfac',c_);}face([at(t0,-2.6,ar(t0)),at(t1,-2.6,ar(t1)),at(t1,2.6,ar(t1)),at(t0,2.6,ar(t0))],'#857656',at((t0+t1)/2,0,20));}}
    const tents=[];for(let i=0;i<620;i++){const a=R()*6.2832,r=Z.HO+R()*(Z.RD0-Z.HO-2);if(r>Z.CA0-2&&r<Z.CA1+2)continue;if(drnGateD(a,r)<14)continue;const x=Math.cos(a)*r*K(a),z=Math.sin(a)*r*K(a),g=ghT(x,z);
      const e=R();if(e<0.3)hsTree(c,e<0.12?2:e<0.22?0:3,c.x+x,c.z+z,0.7+R()*0.6,R());else if(e<0.55)hsTree(c,4,c.x+x,c.z+z,0.8+R()*0.8,R());else if(e<0.9)hsSeat(c,'tree',c.x+x,c.z+z,a+Math.PI/2,1.5+R(),1.5+R(),1+R()*0.6,'#ffffff','#ffffff',R(),{dp:3,fix:7+8*(i%2)});else hsTree(c,6,c.x+x,c.z+z,1.2+R(),R());}
    // 盛り土の外の平地：隊商の天幕と日よけの市（坂の道の両わき）
    for(const gA of DRN.G)for(let i=0;i<34;i++){const r=(Z.RD1+285+R()*230),sd=i%2?1:-1,of=34+R()*120,x=Math.cos(gA)*r*K(gA)-Math.sin(gA)*sd*of,z=Math.sin(gA)*r*K(gA)+Math.cos(gA)*sd*of,X=c.x+x,ZZ=c.z+z;if(roadDist(X,ZZ)<28)continue;const g=ghT(x,z);if(Math.abs(ghT(x+5,z)-g)>1.6||Math.abs(ghT(x,z+5)-g)>1.6)continue;if(tents.some(t=>Math.hypot(t[0]-X,t[1]-ZZ)<15))continue;tents.push([X,ZZ]);hsSeat(c,'dren_o',X,ZZ,gA-sd*Math.PI/2+(R()-0.5)*0.6,5+R()*2.5,5.5+R()*2.5,3.4,'#e0d0b0',DAC[Math.floor(R()*DAC.length)],R());}
    hsEnd(c);} // 木と畑
  // ---- 門の所の水路の橋 ----
  for(const gA of DRN.G){const ca=Math.cos(gA)*K(gA),sa=Math.sin(gA)*K(gA),y=ghT(ca*Z.CA0,sa*Z.CA0);obox(ca*(Z.CA0+Z.CA1)/2,sa*(Z.CA0+Z.CA1)/2,gA,Z.CA1-Z.CA0+6,30,y-1,y+0.6,'#b8a888');obox(ca*(Z.CA0+Z.CA1)/2,sa*(Z.CA0+Z.CA1)/2,gA,Z.CA1-Z.CA0+5,40,y-11,y+0.3,'#a3957a');/* 橋の台：水路の端の土をかくす */
    for(const sd of[-1,1])obox(ca*(Z.CA0+Z.CA1)/2-sa*sd*15,sa*(Z.CA0+Z.CA1)/2+ca*sd*15,gA,Z.CA1-Z.CA0+6,0.8,y+0.6,y+1.8,'#a89878');}
  // ---- 古い塔の遺跡（灰色の石。ぎざぎざに欠けた尖塔の群れ） ----
  const TW1=hx('#a8a8a2'),TW2=hx('#8a8a86'),TW3=hx('#c4c2ba');
  // 四角い塔（作者の指示 2026-12-18「塔を尖塔ではなく立方体にし低くします」）：段々に細くなる箱を重ね、上は崩れてぎざぎざ。窓の列と暗い裂け目、横の帯
  const cube=(x,z,w,d,H,an,seed,top)=>{const RG=rng(seed),g=ghT(x,z)-4,ca=Math.cos(an),sa=Math.sin(an),ST=H>90?3:H>45?2:1;let y=g,ww=w,dd=d,ox=0,oz=0;
    for(let k=0;k<ST;k++){const h=(k===ST-1?H-(y-g):H*(k?0.3:0.45))*(k===ST-1?1:0.95+RG()*0.1),y1=y+h,P=(a,b,yy)=>[x+ox+a*ca-b*sa,yy,z+oz+a*sa+b*ca],C=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]],ref=[x+ox,y-10,z+oz];
      const last=k===ST-1,NJ=6,J=[];for(let q=0;q<4;q++)for(let m=0;m<NJ;m++)J.push(last?-RG()*Math.min(18,h*0.35)*(RG()<0.6?1:0.2):0); // 崩れた上のふち
      for(let q=0;q<4;q++){const A=C[q],B=C[(q+1)%4],col=mix(q%2?TW2:TW1,TW3,RG()*0.25);
        for(let m=0;m<NJ;m++){const t0=m/NJ,t1=(m+1)/NJ,a=[A[0]+(B[0]-A[0])*t0,A[1]+(B[1]-A[1])*t0],b=[A[0]+(B[0]-A[0])*t1,A[1]+(B[1]-A[1])*t1],j0=J[q*NJ+m],j1=J[(q*NJ+m+1)%(4*NJ)];
          face([P(a[0],a[1],y),P(b[0],b[1],y),P(b[0],b[1],y1+j1),P(a[0],a[1],y1+j0)],col,ref);
          if(RG()<0.75){const nx=(B[1]-A[1]),nz=-(B[0]-A[0]),nl=Math.hypot(nx,nz),ex=nx/nl*0.2,ez=nz/nl*0.2,cxp=(a[0]+b[0])/2+ex,czp=(a[1]+b[1])/2+ez,hw=Math.min(1.6,Math.hypot(b[0]-a[0],b[1]-a[1])*0.25);
            for(let yy=y+4;yy<y1+Math.min(j0,j1)-4;yy+=6){if(RG()<0.3)continue;const ux=(b[0]-a[0])/Math.hypot(b[0]-a[0],b[1]-a[1]),uz=(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1]);face([P(cxp-ux*hw,czp-uz*hw,yy),P(cxp+ux*hw,czp+uz*hw,yy),P(cxp+ux*hw,czp+uz*hw,yy+2.6),P(cxp-ux*hw,czp-uz*hw,yy+2.6)],'#3e3c36',ref);}}} // 窓の列
        if(RG()<0.4){const t=0.2+RG()*0.6,a=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],nx=(B[1]-A[1]),nz=-(B[0]-A[0]),nl=Math.hypot(nx,nz),u=[(B[0]-A[0])/Math.hypot(B[0]-A[0],B[1]-A[1]),(B[1]-A[1])/Math.hypot(B[0]-A[0],B[1]-A[1])],o=0.3,yy=y+h*(0.2+RG()*0.4);
          face([P(a[0]+nx/nl*o-u[0]*1.5,a[1]+nz/nl*o-u[1]*1.5,yy),P(a[0]+nx/nl*o+u[0]*1.5,a[1]+nz/nl*o+u[1]*1.5,yy),P(a[0]+nx/nl*o+u[0]*0.6,a[1]+nz/nl*o+u[1]*0.6,yy+h*0.4),P(a[0]+nx/nl*o-u[0]*0.4,a[1]+nz/nl*o-u[1]*0.4,yy+h*0.4)],'#4a463e',ref);} // 縦の裂け目
        if(!last){face([P(A[0]*1.04,A[1]*1.04,y1-1.6),P(B[0]*1.04,B[1]*1.04,y1-1.6),P(B[0]*1.04,B[1]*1.04,y1),P(A[0]*1.04,A[1]*1.04,y1)],TW3,ref);}} // 段の帯
      // 上の面（崩れたふちの内側は低い平ら）
      const yt=y1+Math.min(...J)-1;face(C.map(([a,b])=>P(a*0.995,b*0.995,last?yt:y1)).reverse(),TW2,[x+ox,y1-20,z+oz]);
      if(!last){y=y1;ww*=0.62+RG()*0.12;dd*=0.62+RG()*0.12;ox+=(RG()-0.5)*w*0.1;oz+=(RG()-0.5)*d*0.1;}else return[x+ox,yt,z+oz];}};
  // まわりの低い四角い塔の群れ
  for(let i=0;i<34;i++){const a=i/34*6.2832+(R()-0.5)*0.14,rr=72+R()*(Z.MD+5-72),x=Math.cos(a)*rr,z=Math.sin(a)*rr,H=(1.1-rr/Z.MD*0.55)*(32+R()*46),w=12+R()*14;cube(x,z,w,w*(0.7+R()*0.6),H,a+(R()-0.5)*0.3,2300+i);}
  for(let i=0;i<12;i++){const a=R()*6.2832,rr=34+R()*36,x=Math.cos(a)*rr,z=Math.sin(a)*rr,w=14+R()*10;cube(x,z,w,w*(0.8+R()*0.4),70+R()*45,a,2400+i);}
  const top1=cube(0,0,40,36,170,0.2,2501),top2=cube(46,-14,24,22,120,0.4,2502);cube(-34,18,22,26,95,-0.1,2503);cube(16,36,20,18,85,0.7,2504);
  // 先の細いアンテナ
  {const[x,y,z]=top1,H=50,w=1.2;for(let k=0;k<4;k++){const a=k*Math.PI/2,b=a+Math.PI/2;face([[x+Math.cos(a)*w,y,z+Math.sin(a)*w],[x+Math.cos(b)*w,y,z+Math.sin(b)*w],[x+Math.cos(b)*w*0.3,y+H,z+Math.sin(b)*w*0.3],[x+Math.cos(a)*w*0.3,y+H,z+Math.sin(a)*w*0.3]],'#8a867a',[x,y+H/2,z]);}
    efc([[x-1,y+H,z],[x+1,y+H,z],[x+1,y+H+2,z],[x-1,y+H+2,z]],'#ff5030',[x,y+H-5,z]);}
  // ---- 地面（霧の先でも土塁と道の輪が見えるよう、街の形として描く） ----
  {const RS=[0,40,80,120,160,200,260,320,380,440,500,536,542,546,550,568,572,576,585,600,620,640,652,664,676,690,705,720,740,760,790,820,860,900,940,1000,1060,1160,1300,1460,1640],NA=240,col=(r,a)=>{const n=fbm(Math.cos(a)*r/90,Math.sin(a)*r/90,2111,2);
      if(r<Z.MD)return mix('#b8a890','#a89a84',0.5+n);if(r<Z.HO)return hx('#c0a888');if(r<Z.RD0)return mix('#a0a868','#c0b080',0.5+n);if(r<Z.RD1)return mix('#dcccb0','#d0c0a4',0.5+n);if(r<=Z.RT1)return mix('#ddd0b4','#d0c2a4',0.5+n);if(r<=Z.RO+180&&drnGateD(a,r)<70)return mix('#d8c4a0','#ccb48c',0.5+n);if(r<=Z.RO)return mix('#bcae98','#a89a84',0.5+n);if(r<=Z.RO+260)return mix('#c8925c','#b07c4c',0.5+n*1.4);
      if(roadDist(c.x+Math.cos(a)*r*K(a),c.z+Math.sin(a)*r*K(a))<13)return hx('#dccaa8');return mix('#dca66c','#c8905a',0.5+n*1.3);};
    for(let j=0;j<RS.length-1;j++){const r0=RS[j],r1=RS[j+1];for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,P=(a,r)=>{const x=Math.cos(a)*r*K(a),z=Math.sin(a)*r*K(a);return[x,ghT(x,z)-(r>Z.RO?1.6:0.8),z];},p=[P(a0,r0),P(a1,r0),P(a1,r1),P(a0,r1)];
      if(r0===0){face([p[0],p[2],p[3]],col(r1/2,a0),[p[2][0],p[2][1]-30,p[2][2]]);continue;}face(p,col((r0+r1)/2,(a0+a1)/2),[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2-30,(p[0][2]+p[2][2])/2]);}}}
  // ================= 世界の位置へ動かして、形に分ける =================
  const T=f=>{f.v=f.v.map(p=>[p[0]+c.x,p[1]+Y,p[2]+c.z]);f.fc=[f.fc[0]+c.x,f.fc[1]+Y,f.fc[2]+c.z];};
  F.forEach(T);EMF.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(EMF,{em:1,glow:0.25});DRN.tris=F.concat(EMF).reduce((s,f)=>s+f.v.length-2,0);DRN.nh=nh;return Q;}
// 遠くからの影（真ん中の尖塔と塔の群れ。霧の先、約30kmまで）
function drnSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(!DRN.c)return;const g=DRN.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+(g.far||1500)-30||dd>30000)return;
  const pr=(x,y,z)=>{const ddx=g.x+x-wx,ddz=g.z+z-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(g.h+y,qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m));
  const sx=rx,sz=rz,poly=(pts,col)=>{const P=pts.map(([s,y])=>pr(sx*s,y,sz*s));if(P.some(p=>!p))return;c.fillStyle=col;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();};
  poly([[-700,0],[700,0],[640,30],[-640,30]],cl(196,176,150)); // 盛り土の上の家並み
  poly([[-160,0],[-160,60],[-120,60],[-120,95],[-80,95],[-80,80],[-50,80],[-50,140],[-20,140],[-20,210],[0,210],[0,260],[4,260],[4,210],[20,210],[20,180],[40,180],[40,150],[70,150],[70,120],[110,120],[110,70],[160,70],[160,0]].map(([s_,y])=>[s_,y+30]).concat([[160,0],[-160,0]]),cl(170,168,160));}
// ================= ルーメの形（作者の絵 IMG_1235 2026-12-18）：クレーターの大穴の底に、灯りのともる白っぽい街。奥（中心の側）に柱で支えた大きな金属の丸屋根、穴の底をはう太い管。穴の外（手前）に灰色の四角い建物の区画 =================
function lumK(t){return 1+0.05*Math.sin(3*t+1)+0.03*Math.sin(5*t+2)+0.02*Math.sin(7*t+0.5);}
function lumD(dx,dz){return Math.hypot(dx,dz)/lumK(Math.atan2(dz,dx));} // いびつな穴の形に合わせた中心からの距離
function lumInit(){const c=MAP.cities.find(q=>q.name==='ルーメ');LUM.c=c;if(!c)return;c.far=2400;c.edge=1;c.fa=4800;
  LUM.e=Math.atan2(CRT.cz-c.z,CRT.cx-c.x); // 中心の向き（丸屋根はこちら側）
  LUM.G=[];for(const rd of MAP.roads)for(const s of rd)for(const o of[0,2])if(Math.hypot(s[o]-c.x,s[o+1]-c.z)<LMZ.RP+400){const a=Math.atan2(s[o+1]-c.z,s[o]-c.x);if(!LUM.G.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<0.25))LUM.G.push(a);}}
function lumNear(x,z){const c=LUM.c;return !!c&&Math.hypot(x-c.x,z-c.z)<LMZ.RP+LMZ.OUT+150;}
function lumProf(d){const Z=LMZ;if(d<Z.RF)return -Z.D;if(d<Z.RP){const t=(d-Z.RF)/(Z.RP-Z.RF);return -Z.D+(Z.D+Z.LIP)*Math.pow(smooth01(t),0.85);}if(d<Z.RP+Z.OUT){const t=(d-Z.RP)/Z.OUT,cr=d<Z.RP+40?1-0.06*Math.pow(1-(d-Z.RP)/40,2):1;return Z.LIP*Math.pow(1-t,2.4)*(1+1.2*t)*cr;}return 0;} // 外のクレーターの土手（作者の指示 2026-12-18）
function lumGround(x,z,h){const c=LUM.c;if(!c)return h;const dx=x-c.x,dz=z-c.z;const RX=LMZ.RP+LMZ.OUT+150;if(Math.abs(dx)>RX||Math.abs(dz)>RX)return h;const d=lumD(dx,dz);if(d>RX)return h;
  const fl=d<LMZ.RP+500?1:1-smooth01((d-LMZ.RP-500)/(LMZ.OUT-350));h+=(c.h-h)*fl;let p=lumProf(d);
  if(d>LMZ.RF-10&&d<LMZ.RP-10){const t=Math.atan2(dz,dx);p+=fbm(t*40,d/30,2201,2)*6*Math.sin(Math.PI*(d-LMZ.RF+10)/(LMZ.RP-LMZ.RF));} // 穴の壁のでこぼこ
  if(d>LMZ.RP&&d<LMZ.RP+LMZ.OUT){const t=Math.atan2(dz,dx),u=(d-LMZ.RP)/LMZ.OUT;p+=(fbm(t*26,u*3,2207,2)*10+fbm(t*70,u*6,2209,2)*4)*Math.sin(Math.PI*Math.min(1,u*1.3))*(1-u)*(1-0.9*smooth01((d-LMZ.RP-120)/90));}/* 壁から離れた所はなだらかにする。遠くから見たとき、粗い地面が外の道の上にかぶさって途切れて見えたため */ // 放射状の土の筋
  h+=p;if(d>LMZ.RP-45&&d<LMZ.RP+75){const k=lumCut(dx,dz);if(k)h=lerp(h,c.h+k[0],k[1]);}if(d>LMZ.RP-60&&d<LMZ.RP+330){const k=lumFlat(dx,dz);if(k)h=lerp(h,c.h+k[0],k[1]);}return h;}
// 穴のふちの盛り上がりを切り通して、街道を坂の上へつなぐ（盛り上がりのままだと、道が土の壁で止まって見えた。2026-12-23）。[高さ, 効き]
function lumCut(x,z){if(!LUM.CUT){if(LUM.cutBusy||typeof MAP==='undefined'||!MAP.roads||!MAP.roads.length)return null;LUM.cutBusy=true;const L=lumRamp(),o=TERDRAW;TERDRAW=true;const C=[];for(const q of L){const A=q.A.slice(0,4),h0=groundH(LUM.c.x+A[0][0],LUM.c.z+A[0][1])-LUM.c.h,h1=q.P[0][1];let l=0;const S=[];for(let i=0;i<3;i++){const n=Math.hypot(A[i+1][0]-A[i][0],A[i+1][1]-A[i][1])||1e-6;S.push([A[i],A[i+1],l,n]);l+=n;}C.push({S,h0,h1,l});}TERDRAW=o;LUM.CUT=C;LUM.cutBusy=false;}
  let b=1e9,y=0;for(const q of LUM.CUT)for(const[a,e,l,n]of q.S){const ux=(e[0]-a[0])/n,uz=(e[1]-a[1])/n,t=clamp((x-a[0])*ux+(z-a[1])*uz,0,n),d=Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t);if(d<b){b=d;y=q.h0+(q.h1-q.h0)*smooth01((l+t)/q.l);}}
  return b<20?[y,1-smooth01((b-7.5)/12.5)]:null;}
function lumIn(x,z,m){const c=LUM.c;return !!c&&lumD(x-c.x,z-c.z)<LMZ.RP+(m||0);}
// 手前の灰色の区画（中心と反対の側）。格子の区画ごとに建物、道の上は空ける
function lumBlk(x,z){const c=LUM.c;if(!c)return null;const dx=x-c.x,dz=z-c.z,ea=LUM.e+Math.PI,ca=Math.cos(ea),sa=Math.sin(ea),u=dx*ca+dz*sa,v=-dx*sa+dz*ca;
  const d=lumD(dx,dz);if(d<LMZ.RP+122||u<0||u>LMZ.RP*1.05+330+40*Math.sin(v/70))return null;if(d<LMZ.RP+300){const t=Math.abs(Math.atan2(Math.sin(Math.atan2(dz,dx)-LUM.e),Math.cos(Math.atan2(dz,dx)-LUM.e)));if(Math.abs(t-2.6)<0.1)return null;} // 土に潜る管の上は空ける
  if(Math.abs(v)>440+40*Math.sin(u/90))return null;
  const S=26,i=Math.floor(u/S),j=Math.floor(v/S),fu=u-i*S,fv=v-j*S;if(fu<9||fv<9)return null; // 通り
  const hsh=Math.sin(i*127.1+j*311.7)*43758.5453,r=hsh-Math.floor(hsh);if(r<0.12)return null;
  return{i,j,r,u0:i*S+9,v0:j*S+9,w:S-9,ca,sa};}
function lumBlkHit(x,z){const b=lumBlk(x,z);return !!b&&roadDist(x,z)>18;}
// 街の道の決まり：8つの大通り、丸屋根のまわりの道、広場の輪、ふちの環状道路、区ごとの格子（46×40m）。いちばん近い道の真ん中までの距離
function lumRoadD(x,z){const Z=LMZ,e=LUM.e,r=Math.hypot(x,z),t=Math.atan2(z,x)-e,q=Math.PI/4,sc=Math.floor(t/q),a=t-(sc+0.5)*q,u=r*Math.cos(a),v=r*Math.sin(a),m=(p,o,s)=>{const k=((p-o)/s%1+1)%1*s;return Math.min(k,s-k);};
  return Math.min(Math.abs(r-34),Math.abs(lumD(x,z)-Z.RI)*0.95,Math.abs(Math.hypot(x-Math.cos(e)*Z.DU,z-Math.sin(e)*Z.DU)-Z.DR*1.04-9),r*Math.sin(q/2-Math.abs(a)),r>60?m(u,0,46):99,r>60?m(v,20,40):99);}
// 穴のふちの街道から環状道路へ下りる坂（2026-12-23）。露天掘りの運搬路のように、壁ぞいに斜めに下りる。
// [{P:[x,y,z,外向きx,z]…坂の真ん中, A:ふちの上の道, B:底の道}]。座標は街の中心から、高さは街の高さから
function lumRamp(){const c=LUM.c,Z=LMZ;if(!c||typeof MAP==='undefined')return[];if(LUM.RMP)return LUM.RMP;const o0=TERDRAW;TERDRAW=true;const g=(x,z)=>groundH(c.x+x,c.z+z)-c.h,at=(a,d)=>{const r=d*lumK(a);return[Math.cos(a)*r,Math.sin(a)*r];},O=[];
  for(const rd of MAP.roads){for(const q of[[rd[0][0],rd[0][1]],[rd[rd.length-1][2],rd[rd.length-1][3]]]){const x=q[0]-c.x,z=q[1]-c.z,d=lumD(x,z);if(d>Z.RP+260||d<Z.RP-60)continue;const a0=Math.atan2(z,x),rl=Math.atan2(Math.sin(a0-LUM.e),Math.cos(a0-LUM.e)),sg=rl>0?-1:1,S=0.07,D=Math.min(1.2,Math.abs(rl)-0.66-S*2),N=Math.round(D*Z.RP/5),R=[],y0=Z.LIP-3,y1=-Z.D+0.3;
    for(let i=0;i<=N;i++){const a=a0+sg*(S+D*i/N),y=y0+(y1-y0)*i/N;let e=Z.RF-8;for(;e<Z.RP;e+=0.5){const w=at(a,e+4.5);if(g(w[0],w[1])>=y)break;}R.push([a,e,y]);}
    const P=R.map((q,i)=>{let s=0,n=0;for(let k=-5;k<=5;k++){const w=R[clamp(i+k,0,N)];s+=w[1];n++;}const w=at(q[0],s/n-1.5);return[w[0],q[2],w[1],Math.cos(q[0]),Math.sin(q[0])];});
    const p0=P[0],p1=P[N],pa=P[3],pb=P[N-3],el=(a,b,k)=>[a[0]+(a[0]-b[0])*k,a[2]+(a[2]-b[2])*k];
    O.push({P,A:[[x,z],at(a0+sg*0.004,Z.RP+42),el(p0,pa,1.1),[p0[0],p0[2]],[P[1][0],P[1][2]]],B:[[pb[0]*0+P[N-1][0],P[N-1][2]],[p1[0],p1[2]],el(p1,pb,1.4),at(a0+sg*(S+D+0.085),Z.RI)]});break;}}
  TERDRAW=o0;return LUM.RMP=O;}
function lumOut(){const c=LUM.c;if(!c||typeof VEH==='undefined')return false;if(!lumWallHit(VEH.x,VEH.z,0)&&!lumBlkHit(VEH.x,VEH.z))return false;
  const L=lumGates();if(!L.length)return false;let g=L[0],bd=1e9;for(const q of L){const e=Math.hypot(VEH.x-c.x-q.x,VEH.z-c.z-q.z);if(e<bd){bd=e;g=q;}}
  VEH.x=c.x+g.x+g.ux*82;VEH.z=c.z+g.z+g.uz*82;VEH.h=Math.atan2(-g.uz,-g.ux);VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function lumParts(c){const R=rng(3101),Y=c.h,F=[],EMF=[],Z=LMZ,K=lumK;
  const mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255)),mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const ghT=(x,z)=>{const o=TERDRAW;TERDRAW=true;const g=groundH(c.x+x,c.z+z)-Y;TERDRAW=o;return g;};
  const obox=(x,z,an,dd,ww,y0,y1,col,top)=>{const ca=Math.cos(an),sa=Math.sin(an),P=(a,b,y)=>[x+a*ca-b*sa,y,z+a*sa+b*ca],ref=[x,y0-6,z];
    const C=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];face([P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0],b[1],y1),P(a[0],a[1],y1)],i%2?mul(col,0.86):col,ref);}
    face(C.map(([a,b])=>P(a,b,y1)).reverse(),top||mul(col,1.05),ref);return P;};
  const e=LUM.e,ex=Math.cos(e),ez=Math.sin(e),L=(u,v)=>[u*ex-v*ez,u*ez+v*ex]; // u＝中心の向き、v＝横
  const FL=-Z.D,DC=L(Z.DU,0),DR=Z.DR;
  // ---- 管（太い金属の管。つなぎ目の輪と、ところどころの支え） ----
  const PB=[];LUM.PB=[]; // PB＝管の通る所（家を建てない）、LUM.PB＝管が低くて道が通れない所
  const tube=(pts,r,col)=>{for(let k=0;k+1<pts.length;k++){const a=pts[k],b=pts[k+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/6)||1;for(let j=0;j<n;j++){const t=j/n,y=a[1]+(b[1]-a[1])*t;if(y-r<FL+5.2)LUM.PB.push(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,r);if(y-r<FL+12)PB.push(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,r);}}col=Array.isArray(col)?col:hx(col);const N=20,fr=[];for(let k=0;k<pts.length;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)];let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const tl=Math.hypot(...t)||1;t=t.map(q=>q/tl);let s=[t[2],0,-t[0]];const sl=Math.hypot(...s);s=sl<1e-3?[1,0,0]:s.map(q=>q/sl);const up=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];fr.push([pts[k],s,up]);}
    const ring=(k,rr)=>{const[p,s,u]=fr[k];const o=[];for(let i=0;i<N;i++){const a=i/N*6.2832;o.push([p[0]+(s[0]*Math.cos(a)+u[0]*Math.sin(a))*rr,p[1]+(s[1]*Math.cos(a)+u[1]*Math.sin(a))*rr,p[2]+(s[2]*Math.cos(a)+u[2]*Math.sin(a))*rr]);}return o;};
    // 面をなめらかに見せる（となりの面とならした向きを点ごとに渡す。下側ほど暗く、ところどころさび）
    const sf=(A,B,k0,k1,dk)=>{for(let i=0;i<N;i++){const i1=(i+1)%N,q=[[A[i],k0],[A[i1],k0],[B[i1],k1],[B[i],k1]];face(q.map(e=>e[0]),mul(col,dk),pts[k0]);const f=F[F.length-1];f.vn=q.map(([p,k])=>{const o=fr[k][0],d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l),rs=clamp((fbm(p[0]/26,p[2]/26+p[1]/13,3131,2)-0.12)*2.2,0,0.6),g=dk*(0.86+0.16*u[1]),C=lerp3(col.map(v=>v*g),hx('#8a5f46').map(v=>v*g),rs);return[...u,...C.map(v=>clamp(v/255,0,1))];});}};
    for(let k=0;k+1<pts.length;k++){const A=ring(k,r),B=ring(k+1,r),cc=pts[k],p=pts[k],q=pts[k+1],dd=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],dl=Math.hypot(...dd)||1;if(dl<0.5){for(let i=0;i<N;i++){const i1=(i+1)%N;face([A[i],A[i1],B[i1],B[i]],col,cc);}continue;}sf(A,B,k,k+1,1);
      if(k%2===0){const o=2.6/dl,A2=ring(k,r*1.09),B2=A2.map(v=>v.map((e,j)=>e+dd[j]*o)),B1=A.map(v=>v.map((e,j)=>e+dd[j]*o));sf(A2,B2,k,k,0.8);for(let i=0;i<N;i++){const i1=(i+1)%N;face([A[i],A[i1],A2[i1],A2[i]],mul(col,0.62),q);face([B1[i],B1[i1],B2[i1],B2[i]],mul(col,0.62),p);}} // つなぎ目のつば
      // 上の点検の通路と手すり（平らな所だけ）
      if(r>=15&&Math.abs(dd[1])/dl<0.12){const s=fr[k][1],s1=fr[k+1][1],W=r*0.2,y=r*1.1,at=(P,S,w,h)=>[P[0]+S[0]*w,P[1]+h,P[2]+S[2]*w];
        face([at(p,s,-W,y),at(p,s,W,y),at(q,s1,W,y),at(q,s1,-W,y)],'#5c6470',[p[0],p[1],p[2]]);for(const e of[-1,1]){face([at(p,s,W*e,r*0.95),at(q,s1,W*e,r*0.95),at(q,s1,W*e,y),at(p,s,W*e,y)],'#4c535e',[(p[0]+q[0])/2,p[1]+r,(p[2]+q[2])/2]);
          for(const h of[0.75,1.4])face([at(p,s,W*e,y+h),at(q,s1,W*e,y+h),at(q,s1,W*e,y+h+0.14),at(p,s,W*e,y+h+0.14)],'#c8a04a',[(p[0]+q[0])/2,p[1]+r,(p[2]+q[2])/2]);
          const n=Math.max(1,Math.round(dl/6));for(let j=0;j<n;j++){const t=j/n,P=[p[0]+dd[0]*t,p[1]+dd[1]*t,p[2]+dd[2]*t],z=at(P,s,W*e,0);obox(z[0],z[2],0,0.16,0.16,P[1]+y-0.1,P[1]+y+1.5,'#8a7a50');}}}
      if(k%6===3){let p=pts[k];/* 支えは道の上に立てない。管にそって、道のない所までずらす */for(let j=0;j<40&&lumRoadD(p[0],p[2])<r*0.57+5.5;j++){const t=k+(j%2?-1:1)*(j+1)*0.12,i=clamp(Math.floor(t),0,pts.length-2);p=pts[i].map((v,e)=>v+(pts[i+1][e]-v)*(t-i));}const g=ghT(p[0],p[2]);if(p[1]-r-g>3&&lumRoadD(p[0],p[2])>=r*0.57+4){obox(p[0],p[2],0,r*0.8,r*0.8,g,p[1]-r*0.6,mul(col,0.7));}}}}; // 支え
  const arc=(r0,a0,a1,y,n)=>{const o=[];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n,rr=r0*K(e+a),x=Math.cos(e+a)*rr,z=Math.sin(e+a)*rr;o.push([x,y,z]);}return o;};
  const PC=hx('#a8b0bc');
  // 管の先：切れたままにせず、曲がって地面へ潜らせ、地面の所に台の輪を置く
  const dive=(pts,r)=>{const n=pts.length,a=pts[n-2],b=pts[n-1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,RB=r*1.7;for(let k=1;k<=6;k++){const t=k/6*Math.PI/2;pts.push([b[0]+ux*Math.sin(t)*RB,b[1]-(1-Math.cos(t))*RB,b[2]+uz*Math.sin(t)*RB]);}
    const q=pts[pts.length-1],x=q[0],z=q[2],g=ghT(x,z);pts.push([x+ux*0.01,Math.min(q[1]-1,g-4),z+uz*0.01]);for(let k=0;k<3;k++)obox(x,z,Math.atan2(uz,ux)+k*Math.PI/6,r*2.9,r*2.9,g-2,g+3+k*0.05,mul(PC,0.62));return pts;};
  const rp=(a,rr)=>[Math.cos(e+a)*rr*K(e+a),Math.sin(e+a)*rr*K(e+a)];
  for(const sd of[1,-1]){
    // 壁ぞいの大きな輪の管：丸屋根の横から手前へ回り、最後は穴の壁を上って外へ出る
    const p1=arc(Z.RF-26,sd*0.55,sd*2.55,FL+25,40);{const a=sd*2.55,R1=Z.RP+15,R2=Z.RP+262;for(let k=1;k<=12;k++){const t=k/12,rr=(Z.RF-22)+(R1-(Z.RF-22))*t,q=rp(a+sd*0.04*t,rr),g=ghT(q[0],q[1]);p1.push([q[0],Math.max(FL+25+(Z.D+Z.LIP-7)*smooth01(t),g+14),q[1]]);}
      // ふちを越えたら外の斜面に沿って下り、土の中へ潜る（作者の指示 2026-12-18「街の外へ続く配管を土に潜らせる」）
      for(let k=1;k<=10;k++){const t=k/10,rr=R1+(R2-R1)*t,q=rp(a+sd*(0.04+0.02*t),rr),g=ghT(q[0],q[1]);p1.push([q[0],t<=0.42?g+14-12*Math.pow(t/0.42,1.5):g+2-Math.min(1,(t-0.42)/0.16)*34,q[1]]);}
      // 潜る所：管を抱えるコンクリートの口と、盛った土
      {const tE=0.42,rr=R1+(R2-R1)*tE,q=rp(a+sd*(0.04+0.02*tE),rr),g=ghT(q[0],q[1]),q2=rp(a+sd*(0.04+0.02*(tE+0.05)),rr+(R2-R1)*0.05),an=Math.atan2(q2[1]-q[1],q2[0]-q[0]);
        obox(q[0],q[1],an,8,50,g-2,g+21,'#8e8a82',mul(hx('#8e8a82'),0.85));obox(q[0]-Math.cos(an)*1,q[1]-Math.sin(an)*1,an,10,54,g+21,g+23.5,'#7a766e');obox(q[0]-Math.cos(an)*4.5,q[1]-Math.sin(an)*4.5,an,1.5,40,g+2,g+19,'#6e6a62');
        for(let k=0;k<16;k++){const dd=6+k*3.6,x=q[0]+Math.cos(an)*dd,z=q[1]+Math.sin(an)*dd,gg=ghT(x,z),hh=Math.max(0.4,19*Math.pow(1-k/16,1.6));obox(x,z,an,4,44-k*1.2,gg-3,gg+hh,mix('#b8946a','#a88660',k/16),mix('#c49e72','#b08c62',k/16));}}}
    // 壁を抜ける所の、管を抱える口
    for(const rr of[Z.RP-8,Z.RP+84]){const q=rp(sd*2.55+sd*0.044,rr),g=ghT(q[0],q[1]),an=Math.atan2(q[1],q[0]);obox(q[0],q[1],an,14,50,g-8,g+33,'#a2a8b0','#b4bac2');obox(q[0],q[1],an,16,54,g+33,g+36,'#8c929b');}
    tube(dive(p1.reverse(),17).reverse(),17,PC);
    // 内側の管：丸屋根の前から町の中へ曲がって入る
    const p2=arc(Z.RF-80,sd*0.75,sd*1.9,FL+19,24);{const last=p2[p2.length-1];const pv=p2[p2.length-2],tx=last[0]-pv[0],tz=last[2]-pv[2],tl=Math.hypot(tx,tz)||1,mx=last[0]+tx/tl*130,mz=last[2]+tz/tl*130,ex3=last[0]*0.5+tx/tl*90,ez3=last[2]*0.5+tz/tl*90;for(let k=1;k<=14;k++){const t=k/14,i=1-t;p2.push([last[0]*i*i+2*mx*i*t+ex3*t*t,FL+19,last[2]*i*i+2*mz*i*t+ez3*t*t]);}}tube(dive(dive(p2,12).reverse(),12).reverse(),12,mul(PC,0.95));}
  // 丸屋根の前から手前へのびる太い管と、十字のつなぎ
  {const A=L(Z.DU-DR*0.6,0),J=L(-40,-60),B=L(-300,-120),C1=L(-80,170),C2=L(-200,-320);const seg=(p,q,n,y)=>{const o=[];for(let k=0;k<=n;k++){const t=k/n;o.push([p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t]);}return o;};
    tube(seg(A,J,14,FL+27),20,PC);tube(dive(seg(J,B,14,FL+24),16),16,PC);tube(dive(seg(J,C1,12,FL+19),12),12,PC);tube(dive(seg(J,C2,16,FL+18),11),11,PC);
    {const s=[];for(let k=0;k<=10;k++){const a=k/10*6.2832;s.push([J[0]+Math.cos(a)*34,FL+27,J[1]+Math.sin(a)*34]);}tube(s,14,mul(PC,0.9));} // 十字のつなぎの輪
    tube(dive(seg(L(Z.DU-DR*0.5,140),L(-120,260),14,FL+17),10),10,PC);tube(dive(seg(L(Z.DU-DR*0.5,-150),L(60,-300),10,FL+17),10),10,PC);}
  // ---- 丸屋根（柱の輪の上に乗った金属の丸屋根。継ぎ目と丸い窓） ----
  {const[cx,cz]=DC,y0=FL+Z.CH,H=Z.DH,NL=14,NA=48,DM=hx('#8a94a8'),DL2=hx('#a4aec0');
    const PT=(k,a,ex2)=>{const ph=k/NL*Math.PI/2*0.96,rr=DR*Math.pow(Math.cos(ph),0.7)*(ex2||1),yy=y0+H*Math.sin(ph);return[cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr];};
    for(let k=0;k<NL;k++)for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,v=[PT(k,a0),PT(k,a1),PT(k+1,a1),PT(k+1,a0)];face(v,mix(DM,DL2,(i%2?0.2:0.5)+k/NL*0.4),[cx,y0,cz]);
      if(false){const m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],a=m(v[0],v[1],0.35),b=m(v[0],v[1],0.65),cc=m(v[3],v[2],0.65),d=m(v[3],v[2],0.35),o=(p)=>{const dx=p[0]-cx,dy=p[1]-y0,dz=p[2]-cz,l=Math.hypot(dx,dy,dz);return[p[0]+dx/l*0.4,p[1]+dy/l*0.4,p[2]+dz/l*0.4];};
        const q=[a,b,cc,d].map(p=>m(p,[(a[0]+cc[0])/2,(a[1]+cc[1])/2,(a[2]+cc[2])/2],0.3)).map(o);face(q,'#2a3040',[cx,y0,cz]);}}
    const TOP=PT(NL,0);{const ty=TOP[1],tr=DR*Math.pow(Math.cos(Math.PI/2*0.96),0.7);for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832;face([[cx,ty+2,cz],[cx+Math.cos(a1)*tr,ty,cz+Math.sin(a1)*tr],[cx+Math.cos(a0)*tr,ty,cz+Math.sin(a0)*tr]],DL2,[cx,y0,cz]);}
      for(const[r0,r1,yy]of[[DR*0.16,DR*0.2,ty-6]])for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832;face([[cx+Math.cos(a0)*r0,yy+4,cz+Math.sin(a0)*r0],[cx+Math.cos(a1)*r0,yy+4,cz+Math.sin(a1)*r0],[cx+Math.cos(a1)*r1,yy,cz+Math.sin(a1)*r1],[cx+Math.cos(a0)*r1,yy,cz+Math.sin(a0)*r1]],'#6a7488',[cx,y0,cz]);}}
    // 軒のふち（外へ張り出して下へ）
    for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,P=(a,rr,yy)=>[cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr];face([P(a0,DR,y0),P(a1,DR,y0),P(a1,DR*1.04,y0-7),P(a0,DR*1.04,y0-7)],'#7a8498',[cx,y0+20,cz]);face([P(a0,DR*1.04,y0-7),P(a1,DR*1.04,y0-7),P(a1,DR*0.9,y0-7),P(a0,DR*0.9,y0-7)],'#4a5262',[cx,y0+20,cz]);}
    // 柱の輪と、奥の暗い胴（柱の間に灯り）
    const NC=40;for(let i=0;i<NC;i++){const a=i/NC*6.2832,x=cx+Math.cos(a)*DR*0.93,z=cz+Math.sin(a)*DR*0.93,g=ghT(x,z);obox(x,z,a,11,11,g-1,y0-6,'#9aa2b0');obox(x,z,a,15,15,y0-14,y0-6,'#8a92a0');obox(x,z,a,15,15,g-1,g+8,'#8a92a0');}
    for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,P=(a,yy)=>[cx+Math.cos(a)*DR*0.8,yy,cz+Math.sin(a)*DR*0.8];face([P(a0,FL-1),P(a1,FL-1),P(a1,y0-6),P(a0,y0-6)],'#3a3e4a',[cx,y0,cz]);if(i%2===0)efc([P(a0,FL+4),P(a1,FL+4),P(a1,FL+4+(y0-FL)*0.45),P(a0,FL+4+(y0-FL)*0.45)].map(p=>[cx+(p[0]-cx)*1.01,p[1],cz+(p[2]-cz)*1.01]),'#ffe0a0',[cx,y0,cz]);}}
  // ================= 細部（作者の指示 2026-12-18「全て講評してディティール再現して。空はやらずに」） =================
  {const[cx,cz]=DC,y0=FL+Z.CH,H=Z.DH,NL=14,NA=48,PT=(k,a)=>{const ph=k/NL*Math.PI/2*0.96,rr=DR*Math.pow(Math.cos(ph),0.7),yy=y0+H*Math.sin(ph);return[cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr];};
    // 丸屋根の丸い窓（段ごとに並ぶ。軒の近くは密に）
    const oct=(p,nrm,tg,rad,col,em)=>{const bt=[nrm[1]*tg[2]-nrm[2]*tg[1],nrm[2]*tg[0]-nrm[0]*tg[2],nrm[0]*tg[1]-nrm[1]*tg[0]],v=[];for(let q=0;q<8;q++){const a=q/8*6.2832;v.push([p[0]+(tg[0]*Math.cos(a)+bt[0]*Math.sin(a))*rad+nrm[0]*0.5,p[1]+(tg[1]*Math.cos(a)+bt[1]*Math.sin(a))*rad+nrm[1]*0.5,p[2]+(tg[2]*Math.cos(a)+bt[2]*Math.sin(a))*rad+nrm[2]*0.5]);}(em?efc:face)(v,col,[p[0]-nrm[0]*5,p[1]-nrm[1]*5,p[2]-nrm[2]*5]);};
    for(const[k,step,rad]of[[0.5,1,3.4],[2.5,2,3.6],[4.5,2,3.4],[6.5,3,3.2],[8.5,4,3],[10.5,6,2.6]])for(let i=0;i<NA;i+=step){const a=(i+0.5+(k%2?0.5:0))/NA*6.2832,p=PT(k,a),p2=PT(k+0.3,a),dx=p[0]-cx,dy=p[1]-y0+H*0.4,dz=p[2]-cz,l=Math.hypot(dx,dy,dz),nrm=[dx/l,dy/l,dz/l],tg=[-Math.sin(a),0,Math.cos(a)];oct(p,nrm,tg,rad,(i*7+k*3)%11===0?'#ffd890':'#232936',(i*7+k*3)%11===0);}
    // てっぺんの丸いふた（一段高い輪と、ふたの継ぎ目）
    {const ty=PT(NL,0)[1],r0=DR*0.26;for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,P=(a,rr,yy)=>[cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr];face([P(a0,r0,ty-10),P(a1,r0,ty-10),P(a1,r0,ty+3),P(a0,r0,ty+3)],'#7a8498',[cx,ty-20,cz]);face([[cx,ty+6,cz],P(a1,r0,ty+3),P(a0,r0,ty+3)],i%4?'#9aa4b8':'#6a7488',[cx,ty-20,cz]);}
      for(let i=0;i<16;i++){const a=i/16*6.2832;oct([cx+Math.cos(a)*r0,ty-3.5,cz+Math.sin(a)*r0],[Math.cos(a),0,Math.sin(a)],[-Math.sin(a),0,Math.cos(a)],2,'#232936');}}
    // 軒の下のアーチ（柱と柱の間）と、柱を2本ずつに
    const NC=40;for(let i=0;i<NC;i++){const a0=(i+0.12)/NC*6.2832,a1=(i+0.88)/NC*6.2832,rr=DR*0.97,P=(a,yy)=>[cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr],v=[P(a0,y0-7)];for(let q=0;q<=8;q++){const t=q/8,a=a0+(a1-a0)*t;v.push(P(a,y0-7-16*Math.pow(Math.abs(2*t-1),2.5)));}v.push(P(a1,y0-7));face(v,'#7e889c',[cx,y0,cz]);
      const a=(i+0.5)/NC*6.2832+0.035,x=cx+Math.cos(a)*DR*0.93,z=cz+Math.sin(a)*DR*0.93,g=ghT(x,z);obox(x,z,a,6,6,g-1,y0-14,'#8890a0');}
    // 高い柱の輪をつなぐ帯（低い柱なら1段）と、帯の上の灯り
    for(const fr of Z.CH>150?[0.3,0.55,0.8]:[0.5]){const yb=FL+Z.CH*fr;for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,P=(a,rr,yy)=>[cx+Math.cos(a)*rr,yy,cz+Math.sin(a)*rr];face([P(a0,DR*0.965,yb),P(a1,DR*0.965,yb),P(a1,DR*0.965,yb+6),P(a0,DR*0.965,yb+6)],'#7e889c',[cx,yb,cz]);face([P(a0,DR*0.965,yb+6),P(a1,DR*0.965,yb+6),P(a1,DR*0.9,yb+6),P(a0,DR*0.9,yb+6)],'#9aa4b8',[cx,yb-20,cz]);if(i%3===0)efc([P(a0+0.02,DR*0.97,yb+1.5),P(a1-0.02,DR*0.97,yb+1.5),P(a1-0.02,DR*0.97,yb+3.5),P(a0+0.02,DR*0.97,yb+3.5)],'#ffd890',[cx,yb,cz]);}}
    // 暗い胴の縦の板
    for(let i=0;i<NA*2;i++){if(i%3)continue;const a=i/(NA*2)*6.2832,P=(yy,o)=>[cx+Math.cos(a+o)*DR*0.805,yy,cz+Math.sin(a+o)*DR*0.805];face([P(FL,-0.006),P(FL,0.006),P(y0-8,0.006),P(y0-8,-0.006)],'#4e5462',[cx,y0,cz]);}}
  // 管の束：左のたこ足のつなぎ（大きな輪のタンクから管が何本も出る）と、弁の輪、細い管
  {const seg=(p,q,n,y0_,y1_)=>{const o=[];for(let k=0;k<=n;k++){const t=k/n;o.push([p[0]+(q[0]-p[0])*t,y0_+(y1_-y0_)*t,p[1]+(q[1]-p[1])*t]);}return o;},O=L(-170,-250),Oy=FL+22;
    {const N=24;for(let i=0;i<N;i++){const a0=i/N*6.2832,a1=(i+1)/N*6.2832,P=(a,rr,yy)=>[O[0]+Math.cos(a)*rr,yy,O[1]+Math.sin(a)*rr];face([P(a0,30,FL),P(a1,30,FL),P(a1,30,Oy+16),P(a0,30,Oy+16)],mul(PC,i%2?0.85:0.95),[O[0],Oy,O[1]]);face([[O[0],Oy+24,O[1]],P(a1,30,Oy+16),P(a0,30,Oy+16)],mul(PC,1.05),[O[0],Oy-10,O[1]]);}LUM.PB.push(O[0],O[1],31);
      const s=[];for(let k=0;k<=14;k++){const a=k/14*6.2832;s.push([O[0]+Math.cos(a)*42,Oy,O[1]+Math.sin(a)*42]);}tube(s,10,mul(PC,0.9));}
    for(const[u,v,r]of[[Z.DU-DR*0.7,-DR*0.55,15],[-380,-330,12],[-330,-120,11],[-60,-420,10],[60,-240,9]]){const q=L(u,v),dx=q[0]-O[0],dz=q[1]-O[1],l=Math.hypot(dx,dz),st=[O[0]+dx/l*40,O[1]+dz/l*40];{const sg=seg(st,q,Math.max(6,Math.round(l/22)),Oy,FL+r+7);tube(u>Z.DU-DR?sg:dive(sg,r),r,PC);}}
    // 弁の輪（管の上に立つ小さな輪）
    for(let i=0;i<26;i++){const a=R()*6.2832,rr=120+R()*300;let x=Math.cos(a)*rr*K(a),z=Math.sin(a)*rr*K(a);for(let j=0;j<20&&lumRoadD(x,z)<8;j++){x+=Math.cos(a*7)*2.5;z+=Math.sin(a*7)*2.5;}if(Math.hypot(x-DC[0],z-DC[1])<DR+10)continue;const g=ghT(x,z),s=[];for(let k=0;k<=8;k++){const b=k/8*6.2832;s.push([x+Math.cos(b)*2.6,g+9+Math.sin(b)*2.6,z]);}obox(x,z,0,3.4,2.6,g-1,g+1,'#8e8a82');obox(x,z,0,1.2,1.2,g,g+9,'#6a7280');obox(x,z,0,1.8,1.8,g+5.2,g+6,'#565e6c');obox(x,z+0.1,0,1,1.4,g+8.5,g+9.5,'#3e4654');for(let k=0;k<4;k++){const b=k*Math.PI/4+0.4,cx=Math.cos(b)*2.6,cy=Math.sin(b)*2.6;for(const e of[-1,1])face([[x-cx-cy*0.08,g+9-cy+cx*0.08,z+e*0.2],[x-cx+cy*0.08,g+9-cy-cx*0.08,z+e*0.2],[x+cx+cy*0.08,g+9+cy-cx*0.08,z+e*0.2],[x+cx-cy*0.08,g+9+cy+cx*0.08,z+e*0.2]],'#8a4a3a',[x,g+9,z-e]);}PB.push(x,z,4);tube(s,0.45,'#8a4a3a');}
    // 壁ぞいの細い管（太い輪の管と並ぶ）
    for(const sd of[1,-1]){const p=arc(Z.RF-6,sd*0.5,sd*2.5,FL+6,40);tube(p,4,mul(PC,0.85));}}
  LUM.wn=lumWallParts({R:rng(20261223),face:(v,col,ref)=>{const f=polyFace(v,col,ref);F.push(f);return f;},efc,ghT,K});
  // 壁ぞいの坂：舗装の道、外がわの擁壁と控え壁、低い手すり壁、内がわの石積み、灯り
  for(const{P}of lumRamp()){const W=4.2,at=(i,o,h)=>[P[i][0]+P[i][3]*o,P[i][1]+h,P[i][2]+P[i][4]*o],CN='#a9a498';
    for(let i=0;i+1<P.length;i++){const q=(o0,h0,o1,h1,col,ref)=>face([at(i,o0,h0),at(i,o1,h1),at(i+1,o1,h1),at(i+1,o0,h0)],col,ref||at(i,0,-50)),k=0.93+R()*0.12;
      q(-W,0.2,-0.13,0.2,mul('#5f5d5c',k));q(-0.13,0.2,0.13,0.2,i%3<2?'#cfc6a8':'#5a595a');q(0.13,0.2,W,0.2,mul('#5b5a5c',k*(R()<0.12?1.18:1)));q(-W+0.35,0.215,-W+0.5,0.215,'#cbc3b2');q(W-0.5,0.215,W-0.35,0.215,'#cbc3b2');
      const a=at(i,-W,0),b=at(i+1,-W,0),lo=p=>Math.min(p[1]-1,ghT(p[0]-P[i][3]*1.5,p[2]-P[i][4]*1.5)-1.5),A=[a[0]-P[i][3]*1.5,lo(a),a[2]-P[i][4]*1.5],B=[b[0]-P[i+1][3]*1.5,lo(b),b[2]-P[i+1][4]*1.5],ref=at(i,6,-8);
      face([[a[0]-P[i][3]*0.5,a[1]+0.1,a[2]-P[i][4]*0.5],[b[0]-P[i+1][3]*0.5,b[1]+0.1,b[2]-P[i+1][4]*0.5],B,A],mul(CN,0.82+0.1*(i%2)+R()*0.06),ref);
      for(const[o0,h0,o1,h1,m]of[[-W-0.5,0.1,-W-0.5,1.15,0.95],[-W-0.5,1.15,-W,1.15,1.1]])q(o0,h0,o1,h1,mul(CN,m),h0===h1?at(i,0,-50):at(i,0,0.6));face([at(i,-W,0.2),at(i,-W,1.15),at(i+1,-W,1.15),at(i+1,-W,0.2)],mul(CN,0.86),at(i,-W-3,0.6));
      if(i%4===0&&a[1]-A[1]>3){const an=Math.atan2(P[i][4],P[i][3]);obox(A[0]+P[i][3]*0.6,A[2]+P[i][4]*0.6,an,2.6,1.1,A[1]-1,a[1]-1.2,mul(CN,0.74));}
      q(W,0.1,W+0.9,3.4,mul(CN,0.66+0.08*(i%2)),at(i,W+8,1));q(W+0.9,3.4,W+3,3.5,mul(CN,0.8));
      if(i%9===4){const l=at(i,-W-0.25,0),an=Math.atan2(P[i][4],P[i][3]);obox(l[0],l[2],an,0.2,0.2,l[1]+1,l[1]+6,'#4c453e');obox(l[0]+P[i][3]*0.8,l[2]+P[i][4]*0.8,an,1.8,0.3,l[1]+5.8,l[1]+6,'#4c453e');efc([[-0.2,-0.3],[0.2,-0.3],[0.2,0.3],[-0.2,0.3]].map(([u,v])=>[l[0]+P[i][3]*(1.3+u)-P[i][4]*v,l[1]+5.78,l[2]+P[i][4]*(1.3+u)+P[i][3]*v]),'#ffce80',[l[0],l[1]+12,l[2]]);}}}
  // 家は、管を全部通したあとに、管のない所へ建てる
  // ---- 穴の底の街（白っぽい箱、灯りのともる窓、通り） ----
  hsBegin(c);const LAC=['#4a7a9a','#d8a83a','#8a9098','#b8603a'],HC=['#ece6d8','#e2dccc','#f4f0e4','#d8d2c4','#e8e0cc','#f0e8d8'];let nh=0;
  // 並べ方は js/town-lots.js（区画ごとに中庭・兵舎・観測所などを組む）
  {const L=lumPlan({R,e,RF:Z.RF,near:(x,z)=>lumD(x,z)<Z.RF+20,free:(x,z,r)=>{for(let k=0;k<PB.length;k+=3)if(Math.hypot(PB[k]-x,PB[k+1]-z)<PB[k+2]+r*0.85+1)return false;return lumD(x,z)<Z.RF-10-r*0.4&&Math.hypot(x-DC[0],z-DC[1])>DR*1.04+r&&Math.max(...[[r,0],[-r,0],[0,r],[0,-r]].map(([a,b])=>Math.abs(ghT(x+a,z+b)-ghT(x,z))))<1.1;}});
    for(const[x,z,an,k,r]of L.H){const sp=HSDEF.lum[k];hsSeat(c,'lum',c.x+x,c.z+z,an,sp[0]*(0.94+0.12*r),sp[1]*(0.94+0.12*(r*7%1)),sp[2]*HSH3+0.3,hx(HC[Math.floor(R()*HC.length)]),LAC[Math.floor(R()*LAC.length)],r,{fix:k});nh++;}
    // 区画のまわりの舗装の道：板石を並べる（床が平らな所だけ）
    for(const[x,z,ax]of L.ST){const ca=Math.cos(ax),sa=Math.sin(ax),q=(u,v)=>[x+u*ca-v*sa,z+u*sa+v*ca];for(const[u0,u1,v0,v1,n,al]of[[-23,23,17.2,22.8,8,0],[20.2,25.8,-20,17,7,1]])for(let k=0;k<n;k++){const a=al?[u0,v0+(v1-v0)*k/n+0.15]:[u0+(u1-u0)*k/n+0.15,v0],b=al?[u1,v0+(v1-v0)*(k+1)/n-0.15]:[u0+(u1-u0)*(k+1)/n-0.15,v1],C=[q(a[0],a[1]),q(b[0],a[1]),q(b[0],b[1]),q(a[0],b[1])],G=C.map(p=>ghT(p[0],p[1]));if(Math.max(...G)-Math.min(...G)>0.5||C.some(p=>lumD(p[0],p[1])>Z.RF-12))continue;const y=Math.max(...G)+0.12;face(C.map(p=>[p[0],y,p[1]]),mul('#b4aa98',0.9+R()*0.16),[x,y-50,z]);}}
    for(const[x,z,an,nm,l,r]of L.P)ydPut(c,nm,c.x+x,c.z+z,an,l,'#e2dccc',LAC[Math.floor(r*LAC.length)],r);}
  // ---- 穴の外の灰色の区画（中心と反対の側）。平らな屋根、暗い窓と灯り ----
  {const ea=LUM.e+Math.PI,ca=Math.cos(ea),sa=Math.sin(ea),GC=['#8c9098','#7e828a','#9a9ea6','#868a90'];
    for(let i=0;i<46;i++)for(let j=-28;j<=28;j++){const S=26,u=i*S+17.5,v=j*S+17.5,x=u*ca-v*sa,z=u*sa+v*ca,b=lumBlk(c.x+x,c.z+z);if(!b||roadDist(c.x+x,c.z+z)<=18)continue;
      const g=ghT(x,z),nB=b.r<0.5?1:2;for(let q=0;q<nB;q++){const w=nB===1?16:8,off=nB===1?0:(q?4.6:-4.6),cx=x-sa*off,cz=z+ca*off;hsSeat(c,'lum_o',c.x+cx,c.z+cz,ea+(b.r*37%1<0.5?Math.PI:0),14,w,3.4+Math.floor(b.r*2.4)*3.1+q*2,GC[Math.floor(b.r*GC.length*3)%GC.length],LAC[Math.floor(b.r*91)%LAC.length],(b.r*17.3+q*0.4)%1);}
      face([[x-ca*11+sa*11,g+0.25,z-sa*11-ca*11],[x+ca*11+sa*11,g+0.25,z+sa*11-ca*11],[x+ca*11-sa*11,g+0.25,z+sa*11+ca*11],[x-ca*11-sa*11,g+0.25,z-sa*11+ca*11]].map(p=>[p[0],ghT(p[0],p[2])+0.18,p[2]]),'#8a8478',[x,g-10,z]);}}hsEnd(c); // 区画の舗装
  // 底の街の灯りの通り（丸屋根から放射状にのびる明るい筋）
  for(let n=0;n<8;n++){const a=e+n*Math.PI/4,ca=Math.cos(a),sa=Math.sin(a);for(let r=40;r<Z.RF-20;r+=10){const x0=ca*r*K(a),z0=sa*r*K(a),x1=ca*(r+10)*K(a),z1=sa*(r+10)*K(a);if(Math.hypot(x0-DC[0],z0-DC[1])<DR*1.02)continue;const y0_=ghT(x0,z0)+0.4,y1_=ghT(x1,z1)+0.4;if((r/10)%2<1){const sd=(r/10)%4<2?1:-1,lx=x0-sa*4.9*sd,lz=z0+ca*4.9*sd/* 車道（幅8m）の外、歩道の上 */,g0=ghT(lx,lz);obox(lx,lz,a,0.3,0.3,g0-1,g0+5,'#5a6068');obox(lx+sa*0.5*sd,lz-ca*0.5*sd,a,0.5,1.3,g0+5,g0+5.25,'#5a6068');const L=[[-0.2,-0.45],[0.2,-0.45],[0.2,0.45],[-0.2,0.45]].map(q=>[lx+sa*0.6*sd+ca*q[0]-sa*q[1],g0+4.98,lz-ca*0.6*sd+sa*q[0]+ca*q[1]]);efc(L,'#ffcf70',[lx,g0+9,lz]);}}}
  // 壁のすその崩れた岩
  for(let i=0;i<360;i++){const a=R()*6.2832,rr=(Z.RF-4+R()*36)*K(a),x=Math.cos(a)*rr,z=Math.sin(a)*rr,g=ghT(x,z),w=3+R()*8,h=2+R()*6;obox(x,z,R()*3,w,w*(0.6+R()*0.6),g-1,g+h,mix('#6a4c38','#8a6a4c',R()));}
  // 外の地面のひびは、地面そのものに塗る（gpAt）
  // ---- 地面（穴の底・壁・ふち。霧の先でも見えるよう街の形として描く） ----
  {const RS=[0,60,120,180,240,300,360,420,470,500,520,530,540,550,560,570,580,590,600,610,620,640,650,690,740,800,880,980,1100,1240,1400,1560,1720,1900,2150,2450,2800],NA=240,col=(r,a)=>{const n=fbm(Math.cos(a)*r/80,Math.sin(a)*r/80,2211,2);
      if(r<Z.RF)return mix('#c8bea8','#b8ae98',0.5+n);if(r<Z.RP){const t=(r-Z.RF)/(Z.RP-Z.RF),i2=Math.round(a/6.2832*240),st=(i2%3===0?0.7:i2%5===0?0.4:0)+n*0.3;return mix(mix('#5e4432','#9a7452',t),'#3e2c22',st);}if(r<Z.RP+30)return mix('#c8a478','#d8b488',0.5+n);
      if(r<Z.RP+Z.OUT){const u=(r-Z.RP)/Z.OUT,i2=Math.round(a/6.2832*240),st=(i2%7===0||i2%11===3)?0.35*(1-u):0;return mix(mix(mix('#c49e72','#b8946a',u),'#a88660',0.5+n*1.3),'#8a6a4c',st);}
      return mix('#b8946a','#a88660',0.5+n*0.5);};
    for(let j=0;j<RS.length-1;j++){const r0=RS[j],r1=RS[j+1];for(let i=0;i<NA;i++){const a0=i/NA*6.2832,a1=(i+1)/NA*6.2832,P=(a,r)=>{const x=Math.cos(a)*r*K(a),z=Math.sin(a)*r*K(a);return[x,ghT(x,z)-0.8-Math.max(0,r-Z.RP-20)*0.012,z];},p=[P(a0,r0),P(a1,r0),P(a1,r1),P(a0,r1)];
      if(r0===0){face([p[0],p[2],p[3]],col(r1/2,a0),[p[2][0],p[2][1]-30,p[2][2]]);continue;}face(p,col((r0+r1)/2,(a0+a1)/2),[(p[0][0]+p[2][0])/2,Math.min(p[0][1],p[2][1])-30,(p[0][2]+p[2][2])/2]);}}}
  // ================= 世界の位置へ動かして、形に分ける =================
  const T=f=>{f.v=f.v.map(p=>[p[0]+c.x,p[1]+Y,p[2]+c.z]);f.fc=[f.fc[0]+c.x,f.fc[1]+Y,f.fc[2]+c.z];};
  F.forEach(T);EMF.forEach(T);const Q=[],chunk=(L2,o)=>{let cur=[],n=0;for(const f of L2){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(EMF,{em:1,glow:0.3});LUM.tris=F.concat(EMF).reduce((s,f)=>s+f.v.length-2,0);LUM.nh=nh;return Q;}
// 遠くからの影（穴のふちと丸屋根。霧の先、約30kmまで）
function lumSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(!LUM.c)return;const g=LUM.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+(g.far||1500)-30||dd>30000)return;
  const pr=(x,y,z)=>{const ddx=g.x+x-wx,ddz=g.z+z-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(g.h+y,qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L2=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L2,gg*L2,b*L2],HAZE,m));
  const ex=Math.cos(LUM.e),ez=Math.sin(LUM.e),cx=ex*LMZ.DU,cz=ez*LMZ.DU,sx=rx,sz=rz; // 画面の横の向き
  const P=[];for(let i=0;i<=20;i++){const t=i/20*Math.PI,p=pr(cx+sx*Math.cos(t)*LMZ.DR,-LMZ.D+LMZ.CH+LMZ.DH*Math.sin(t),cz+sz*Math.cos(t)*LMZ.DR);if(!p)return;P.push(p);}
  c.fillStyle=cl(150,158,176);c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
  {const yb=LMZ.LIP*0.9,yt=-LMZ.D+LMZ.CH,Q=[pr(cx+sx*LMZ.DR*0.93,yb,cz+sz*LMZ.DR*0.93),pr(cx-sx*LMZ.DR*0.93,yb,cz-sz*LMZ.DR*0.93),pr(cx-sx*LMZ.DR*0.93,yt,cz-sz*LMZ.DR*0.93),pr(cx+sx*LMZ.DR*0.93,yt,cz+sz*LMZ.DR*0.93)];if(yt>yb&&Q.every(q=>q)){c.fillStyle=cl(110,116,130);c.beginPath();Q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();}}
  // 丸屋根の手前の土手（クレーターの盛り上がり）。これがないと丸屋根が宙に浮いて見える
  {const RO=LMZ.RP+LMZ.OUT,B=[];for(let i=-24;i<=24;i++){const d=Math.abs(i)/24*RO,y=d<LMZ.RP?LMZ.LIP*(0.94-0.03*Math.sin(i*1.7)):lumProf(d)+Math.sin(i*2.3)*2,p=pr(sx*i/24*RO,y,sz*i/24*RO);if(!p)return;B.push(p);}
    const q0=pr(sx*RO,-2,sz*RO),q1=pr(-sx*RO,-2,-sz*RO);if(q0&&q1){const yT=Math.min(...B.map(p=>p[1])),yB=B[0][1]+2,col=cl(186,148,108),gr=c.createLinearGradient(0,yT,0,Math.max(yT+1,yB));gr.addColorStop(0,col);gr.addColorStop(0.35,col);gr.addColorStop(1,col.replace('rgb(','rgba(').replace(')',',0)'));c.fillStyle=gr;c.beginPath();B.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineTo(q0[0],q0[1]);c.lineTo(q1[0],q1[1]);c.closePath();c.fill();}}}
// ================= タリアリの形（作者の絵 IMG_1225 2026-12-18）：家が積み重なった段々の丘・てっぺんの白い細い塔・ふもとの低い家の列・谷に架かる長い橋 =================
function talParts(c){const R=rng(9101),Y=c.h,F=[],EMF=[],RH=TALB.RH,HM=TALB.HM;
  const mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{F.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const ghT=(x,z)=>{const o=TERDRAW;TERDRAW=true;const g=groundH(c.x+x,c.z+z)-Y;TERDRAW=o;return g;};
  // 向きのある箱（中心 x,z、向き an、前後 dd・横 ww、高さ y0〜y1）
  const obox=(x,z,an,dd,ww,y0,y1,col,top)=>{const ca=Math.cos(an),sa=Math.sin(an),P=(a,b,y)=>[x+a*ca-b*sa,y,z+a*sa+b*ca],ref=[x,y0-6,z];
    const C=[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];face([P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0],b[1],y1),P(a[0],a[1],y1)],i%2?mul(col,0.84):col,ref);}
    face(C.map(([a,b])=>P(a,b,y1)).reverse(),top||mul(col,1.08),ref);return P;};
  const KC=['#f0c690','#f8d8a8','#e8b07c','#fce4bc','#f0b88c','#ffe6c4','#dca070','#f4c49c','#ecd0a8','#fcbc90','#e0c09c','#f6d0a0'];
  hsBegin(c);const TAC=['#8a4a30','#4a7a80','#b8862e','#7a5a3a','#a85a3a'],tac=()=>TAC[Math.floor(R()*TAC.length)];
  // ---- 丘の家（段々の斜面にぎっしり。上ほど小さく密に、外を向いた面に暗い窓） ----
  let nh=0;for(let x=-RH;x<RH;x+=11)for(let z=-RH;z<RH;z+=11){const xx=x+(R()-0.5)*5,zz=z+(R()-0.5)*5,d=Math.hypot(xx,zz);if(d>RH-6||d<20)continue;if(R()<0.06)continue;{const [cs,cl]=talCave(c.x+xx,c.z+zz);if(cs>-150&&cs<16&&talRockP(cs,cl)>talHillM(d,c.x+xx,c.z+zz)-1)continue;} // 洞窟と岩の張り出しの所{const aw=talAw(talLoc(c.x+xx,c.z+zz)[0],d),rb=RH*(0.8+0.08*Math.sin(Math.atan2(zz,xx)*5)+fbm(xx/50,zz/50,1921,2)*0.12);if(aw>0.4&&d>rb)continue;} // 平地側のすそは赤い岩肌を見せる
    const an=Math.atan2(zz,xx)+(R()-0.5)*0.3,big=R()<0.08,dd=big?15+R()*7:8+R()*5,ww=big?14+R()*8:8+R()*6,ca=Math.cos(an),sa=Math.sin(an);
    let lo=1e9,hi=-1e9;for(const[a,b]of[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]]){const g=ghT(xx+a*ca-b*sa,zz+a*sa+b*ca);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>22)continue;
    const st=big?2+Math.floor(R()*3):1+Math.floor(R()*2.6),top=hi+st*3.2+0.4,col=KC[Math.floor(R()*KC.length)];
    hsSeat(c,'tal',c.x+xx,c.z+zz,an,dd,ww,st*3.2+0.4,col,tac(),R());nh++;}
  // 丘の上の塔の家（四角い小さな塔）
  for(let i=0;i<26;i++){const a=R()*6.2832,d=40+R()*(RH*0.55),x=Math.cos(a)*d,z=Math.sin(a)*d,g=ghT(x,z);hsSeat(c,'talt',c.x+x,c.z+z,a,6.5,6.5,16+R()*14,KC[Math.floor(R()*KC.length)],tac(),R());}
  // ---- ふもとの低い家の列（平地側。橋の通り道はあける） ----
  const B=TAL.B,bx=B.ax-c.x,bz=B.az-c.z;
  const foot=[];for(let i=0;i<900;i++){const a=R()*6.2832,d=RH+8+Math.pow(R(),1.6)*150,x=Math.cos(a)*d,z=Math.sin(a)*d,o=talLoc(c.x+x,c.z+z)[0];if(talAw(o,d)<0.5)continue;
    const lx=x-bx,lz=z-bz,t=lx*B.ux+lz*B.uz,lat=Math.abs(-lx*B.uz+lz*B.ux);if(lat<45&&t>-80)continue;
    const g=ghT(x,z);if(Math.abs(g)>25)continue;const an=a+(R()-0.5)*0.4,dd=6+R()*8,ww=7+R()*6,e=R();if(foot.some(t=>Math.hypot(t[0]-x,t[1]-z)<(t[2]+ww)*0.5+2))continue;foot.push([x,z,ww]);if(e<0.12){hsTree(c,e<0.05?1:e<0.09?3:4,c.x+x,c.z+z,0.8+R()*0.5,R());continue;}hsSeat(c,d>RH+75?'tal_o':'tal',c.x+x,c.z+z,an,d>RH+75?6:dd,d>RH+75?7:ww,3.4+R()*3.4,KC[Math.floor(R()*KC.length)],tac(),R());}
  // ---- 山の側の尾根の街（丘から山稜までを段々の家で埋める）と外の壁 ----
  {const a0=TAL.a0,ca0=Math.cos(a0),sa0=Math.sin(a0),L2W=(o,t)=>[ca0*o-sa0*t,sa0*o+ca0*t];
    for(let o=6;o<TFL.OE-20;o+=11)for(let t=-TFL.W1;t<=TFL.W1;t+=11){const oo=o+(R()-0.5)*5,tt=t+(R()-0.5)*5,[x,z]=L2W(oo,tt),d=Math.hypot(x,z);if(d<RH-6)continue;if(R()<0.07)continue;
      const fm=talFillM(c.x+x,c.z+z);if(fm<3)continue;const g0=ghT(x,z);if(g0>fm+6)continue; // 山の斜面の中
      const an=a0+(tt<0?-1:1)*Math.PI/2+(R()-0.5)*0.35,big=R()<0.08,dd=big?15+R()*7:8+R()*5,ww=big?14+R()*8:8+R()*6,ca=Math.cos(an),sa=Math.sin(an);
      let lo=1e9,hi=-1e9;for(const[p,q]of[[-dd/2,-ww/2],[dd/2,-ww/2],[dd/2,ww/2],[-dd/2,ww/2]]){const g=ghT(x+p*ca-q*sa,z+p*sa+q*ca);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>22)continue;
      const st=big?2+Math.floor(R()*3):1+Math.floor(R()*2.6),top=hi+st*3.2+0.4,col=KC[Math.floor(R()*KC.length)];hsSeat(c,'tal',c.x+x,c.z+z,an,dd,ww,st*3.2+0.4,col,tac(),R());nh++;}
    for(let i=0;i<24;i++){const o=40+R()*(TFL.OE-200),t=(R()*2-1)*talFillW(o)*0.4,[x,z]=L2W(o,t),g=ghT(x,z);hsSeat(c,'talt',c.x+x,c.z+z,a0+R(),6.5,6.5,16+R()*14,KC[Math.floor(R()*KC.length)],tac(),R());}hsEnd(c); // 尾根の塔の家
    // 外の壁（土を固めた壁。上に胸壁、ところどころ四角い塔と灯り）
    const WC=hx('#c48a5c'),WD=hx('#a8704a');for(const sg of[-1,1]){let prev=null,ok=true;const STW=14;for(let o=-30;o<=TFL.OE;o+=STW){const w=talFillW(Math.max(0,o))+14,[x,z]=L2W(o,sg*w),g=ghT(x,z)-1;
      if(g>talFillM(c.x+L2W(o,0)[0],c.z+L2W(o,0)[1])+30){break;} // 山の斜面に届いたら終わり
      const cur=[x,z,g];if(prev){const[px,pz,pg]=prev,dx=x-px,dz=z-pz,ll=Math.hypot(dx,dz),nx=-dz/ll*sg,nz=dx/ll*sg,H=16,T=2.8,y0a=pg-3,y0b=g-3,ya=pg+H,yb=g+H;
        const q=(X,Z,Y)=>[X,Y,Z],oa=[px+nx*T,pz+nz*T],ob=[x+nx*T,z+nz*T],ia=[px-nx*T,pz-nz*T],ib=[x-nx*T,z-nz*T];
        face([q(oa[0],oa[1],y0a),q(ob[0],ob[1],y0b),q(ob[0],ob[1],yb),q(oa[0],oa[1],ya)],WC,[px-nx*20,ya-8,pz-nz*20]);
        face([q(ia[0],ia[1],y0a),q(ib[0],ib[1],y0b),q(ib[0],ib[1],yb),q(ia[0],ia[1],ya)],WD,[px+nx*20,ya-8,pz+nz*20]);
        face([q(oa[0],oa[1],ya),q(ob[0],ob[1],yb),q(ib[0],ib[1],yb),q(ia[0],ia[1],ya)],mul(WC,0.92),[(px+x)/2,(ya+yb)/2-20,(pz+z)/2]);
        for(let m=0;m<3;m++){if(m===1)continue;const u0=m/3,u1=(m+0.6)/3,P0=[px+dx*u0+nx*T,pz+dz*u0+nz*T],P1=[px+dx*u1+nx*T,pz+dz*u1+nz*T],y=ya+(yb-ya)*u0;
          obox((P0[0]+P1[0])/2-nx*0.6,(P0[1]+P1[1])/2-nz*0.6,Math.atan2(dz,dx),ll*0.2,1.4,y,y+2.2,WC);} // 胸壁
        face([q(oa[0],oa[1],ya-3.5),q(ob[0],ob[1],yb-3.5),q(ob[0],ob[1],yb-3),q(oa[0],oa[1],ya-3)],WD,[px-nx*20,ya-8,pz-nz*20]);} // 目地の帯
      if(Math.round((o+30)/STW)%7===0){const an=Math.atan2(cur[1],cur[0]);obox(x,z,a0,10,10,g-3,g+27,mul(WC,1.04));obox(x,z,a0,11,11,g+27,g+29,WD);efc([[x+0.5,g+22,z],[x+0.5,g+24,z],[x+0.5,g+24,z+1.5],[x+0.5,g+22,z+1.5]],'#ffb060',[x-10,g+23,z]);}
      prev=cur;}}}
  // ---- てっぺんの白い細い塔（縦の筋・帯・細い窓・先のアンテナ） ----
  const tw0=F.length;{const g=ghT(0,0),y0=Math.max(HM-12,g-4),H=360,N=20,rB=21,rT=13,W='#f0f4f8',r=y=>rB+(rT-rB)*clamp((y-y0)/H,0,1),ref=[0,y0+H/2,0];
    const NS=16;for(let k=0;k<NS;k++){const a=y0+H*k/NS,b=y0+H*(k+1)/NS;for(let i=0;i<N;i++){const t0=i/N*6.2832,t1=(i+1)/N*6.2832;face([[Math.cos(t0)*r(a),a,Math.sin(t0)*r(a)],[Math.cos(t1)*r(a),a,Math.sin(t1)*r(a)],[Math.cos(t1)*r(b),b,Math.sin(t1)*r(b)],[Math.cos(t0)*r(b),b,Math.sin(t0)*r(b)]],i%3===0?'#dfe6ee':W,[Math.cos(t0)*(r(a)-20),a+(b-a)/2,Math.sin(t0)*(r(a)-20)]);}
      const rr=r(b)+0.8;for(let i=0;i<N;i++){const t0=i/N*6.2832,t1=(i+1)/N*6.2832;face([[Math.cos(t0)*rr,b-1.4,Math.sin(t0)*rr],[Math.cos(t1)*rr,b-1.4,Math.sin(t1)*rr],[Math.cos(t1)*rr,b,Math.sin(t1)*rr],[Math.cos(t0)*rr,b,Math.sin(t0)*rr]],'#c4ccd8',[Math.cos(t0)*(rr-20),b,Math.sin(t0)*(rr-20)]);} // 帯
      for(let i=0;i<N;i+=2){if(R()<0.4)continue;const t=i/N*6.2832+0.15,rr2=r(a)+0.3,ym=a+H/NS*0.35;face([[Math.cos(t)*rr2,ym,Math.sin(t)*rr2],[Math.cos(t+0.07)*rr2,ym,Math.sin(t+0.07)*rr2],[Math.cos(t+0.07)*rr2,ym+5,Math.sin(t+0.07)*rr2],[Math.cos(t)*rr2,ym+5,Math.sin(t)*rr2]],'#5a6470',[Math.cos(t)*(rr2-20),ym,Math.sin(t)*(rr2-20)]);}} // 細い窓
    const yt=y0+H;{const pts=[];for(let i=0;i<N;i++){const a=-i/N*6.2832;pts.push([Math.cos(a)*(rT+1.5),yt+3,Math.sin(a)*(rT+1.5)]);}for(let i=0;i<N;i++){const t0=i/N*6.2832,t1=(i+1)/N*6.2832;face([[Math.cos(t0)*rT,yt,Math.sin(t0)*rT],[Math.cos(t1)*rT,yt,Math.sin(t1)*rT],[Math.cos(t1)*(rT+1.5),yt+3,Math.sin(t1)*(rT+1.5)],[Math.cos(t0)*(rT+1.5),yt+3,Math.sin(t0)*(rT+1.5)]],'#d8dee8',ref);}face(pts,'#e8eef4',[0,yt-10,0]);}
    for(const[ox,oz,h]of[[3,0,44],[-3,2,30],[0,-3,24]]){const P=[[ox-0.6,0,oz-0.6],[ox+0.6,0,oz-0.6],[ox+0.6,0,oz+0.6],[ox-0.6,0,oz+0.6]];for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];face([[a[0],yt+3,a[2]],[b[0],yt+3,b[2]],[b[0],yt+3+h,b[2]],[a[0],yt+3+h,a[2]]],'#8a929c',[ox,yt,oz]);}efc([[ox-1,yt+3+h,oz],[ox+1,yt+3+h,oz],[ox+1,yt+5+h,oz],[ox-1,yt+5+h,oz]],'#ff5040',[ox,yt,oz]);}}
  const TW=F.splice(tw0,F.length-tw0);
  // ---- 谷に架かる長い橋（低いアーチが並ぶ石の高架。上は道・両側に手すり壁） ----
  {const L=B.L,ux=B.ux,uz=B.uz,vx=-uz,vz=ux,HW=TALB.DW,ST='#bca68c',DK='#9a8670',SP=26,PW=6,DB=-4.5,P=(s,v,y)=>[bx+ux*s+vx*v,y,bz+uz*s+vz*v];
    const n=Math.ceil(L/SP);
    for(let k=0;k<n;k++){const s0=k*SP,s1=Math.min(L,(k+1)*SP),ref=P((s0+s1)/2,0,-30);
      face([P(s0,-HW,0.05),P(s0,HW,0.05),P(s1,HW,0.05),P(s1,-HW,0.05)],'#8c7660',ref); // 道
      for(const sg of[-1,1]){const v=sg*HW;face(sg<0?[P(s0,v,DB),P(s1,v,DB),P(s1,v,1.4),P(s0,v,1.4)]:[P(s1,v,DB),P(s0,v,DB),P(s0,v,1.4),P(s1,v,1.4)],ST,[P((s0+s1)/2,-sg*40,0)[0],-10,P((s0+s1)/2,-sg*40,0)[2]]); // 外の面と手すり壁
        face([P(s0,v-sg*0.9,0.05),P(s1,v-sg*0.9,0.05),P(s1,v-sg*0.9,1.4),P(s0,v-sg*0.9,1.4)],mul(ST,0.9),ref);face([P(s0,v,1.4),P(s1,v,1.4),P(s1,v-sg*0.9,1.4),P(s0,v-sg*0.9,1.4)],mul(ST,1.06),ref);
        face([P(s0,v+sg*0.4,DB+0.2),P(s1,v+sg*0.4,DB+0.2),P(s1,v+sg*0.4,DB+1.2),P(s0,v+sg*0.4,DB+1.2)],DK,ref);} // 帯石
      face([P(s0,-HW,DB),P(s1,-HW,DB),P(s1,HW,DB),P(s0,HW,DB)],mul(ST,0.6),ref);} // 道の下の面
    // 橋脚とアーチ
    for(let k=0;k<=n;k++){const s=Math.min(L,k*SP),g=Math.min(ghT(...[P(s,0,0)].map(p=>[p[0],p[2]])[0]),ghT(...[P(s,-HW,0)].map(p=>[p[0],p[2]])[0]),ghT(...[P(s,HW,0)].map(p=>[p[0],p[2]])[0]))-3;if(g>DB-1)continue;
      const C=[[s-PW/2,-HW],[s+PW/2,-HW],[s+PW/2,HW],[s-PW/2,HW]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];face([P(a[0],a[1],g),P(b[0],b[1],g),P(b[0],b[1],DB),P(a[0],a[1],DB)],i%2?ST:mul(ST,0.86),P(s,0,g-10));}
      if(k<n){const sa=s+PW/2,sb=Math.min(L,(k+1)*SP)-PW/2,hs=(sb-sa)/2,cr=DB-2.5,spr=cr-hs,gm=ghT(...[P((sa+sb)/2,0,0)].map(p=>[p[0],p[2]])[0]);if(gm>spr+2){ // 低い所は壁でふさぐ
          for(const v of[-HW,HW])face(v<0?[P(sa,v,gm-3),P(sb,v,gm-3),P(sb,v,DB),P(sa,v,DB)]:[P(sb,v,gm-3),P(sa,v,gm-3),P(sa,v,DB),P(sb,v,DB)],ST,P((sa+sb)/2,-Math.sign(v)*40,-10));continue;}
        const NA=8;for(let j=0;j<NA;j++){const a0=Math.PI-j/NA*Math.PI,a1=Math.PI-(j+1)/NA*Math.PI,s0=(sa+sb)/2+Math.cos(a0)*hs,s1=(sa+sb)/2+Math.cos(a1)*hs,y0=spr+Math.sin(a0)*hs,y1=spr+Math.sin(a1)*hs;
          for(const v of[-HW,HW])face(v<0?[P(s0,v,y0),P(s1,v,y1),P(s1,v,DB),P(s0,v,DB)]:[P(s1,v,y1),P(s0,v,y0),P(s0,v,DB),P(s1,v,DB)],j%2?ST:mul(ST,0.97),P((s0+s1)/2,-Math.sign(v)*40,-10));
          face([P(s0,-HW,y0),P(s0,HW,y0),P(s1,HW,y1),P(s1,-HW,y1)],mul(ST,0.55),P((s0+s1)/2,0,y0-10));}
        for(const v of[-HW,HW])face(v<0?[P(sa,v,g),P(sa,v,g),P(sa,v,spr),P(sa,v,spr)]:[P(sa,v,g),P(sa,v,g),P(sa,v,spr),P(sa,v,spr)],ST,P(sa,0,g));}}
    // 橋の谷のふち側の土台（街の側は洞窟の前の広場へそのまま続く。作者の指示で四角い台は消した）
    for(const sg of[-1,1]){const s=L,g=ghT(...[P(s,0,0)].map(p=>[p[0],p[2]])[0]),va=sg*(HW-1),vb=sg*(HW+3),C=[[s-8,Math.min(va,vb)],[s+8,Math.min(va,vb)],[s+8,Math.max(va,vb)],[s-8,Math.max(va,vb)]],m=P(s,(va+vb)/2,-20); // 道の両わきだけ（道の上には段を置かない）
      for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];face([P(a[0],a[1],Math.min(g,-1)-4),P(b[0],b[1],Math.min(g,-1)-4),P(b[0],b[1],1.8),P(a[0],a[1],1.8)],i%2?DK:mul(DK,0.88),m);}face(C.map(([a,b])=>P(a,b,1.8)).reverse(),mul(DK,1.1),m);}}
  const TNL=[];
  // ---- 橋の終わりの洞窟（岩の張り出しに大きなアーチの口。中は奥へ長く続き、奥ほど暗い。壁に灯り） ----
  {const W=TCV.W,SPR=TCV.SP,DEEP=TCV.DEEP,dx=B.ax-c.x,dz=B.az-c.z,LL=Math.hypot(dx,dz),ux=dx/LL,uz=dz/LL,M=[ux*(RH+TCV.F),uz*(RH+TCV.F)],P=(s_,l,y)=>[M[0]+ux*s_-uz*l,y,M[1]+uz*s_+ux*l];
    const ROCK=hx('#b06a40'),RK2=hx('#7c4628'),DARK=hx('#020101'),jit=(a,b)=>fbm(a/9,b/9,1931,2)*5;
    const arch=l=>{const q=Math.abs(l);return q>=W?SPR:SPR+Math.sqrt(W*W-q*q);}; // 口の形（立ち上がり＋半円）
    const S0=6,S1=-150,hw=talRockW,hillAt=(s_,l)=>{const p=P(s_,l,0);return talHillM(Math.hypot(p[0],p[2]),c.x+p[0],c.z+p[2]);};
    const prof=talRockP;
    const Ht=(s_,l)=>Math.max(hillAt(s_,l)+2,prof(s_,l));
    const fr=l=>S0-0.4*Math.max(0,Math.abs(l)-(W+10))+jit(l,7)*(Math.abs(l)>W+6?1.2:0); // 正面は口のまわりが前、両わきは丘へ回りこむ
    const HTOP=hx('#c89a6a');
    // 正面（アーチの穴あき。縦4段の地層と割れ目）
    const NL=40,LW=hw(S0);for(let k=0;k<NL;k++){const l0=-LW+2*LW*k/NL,l1=-LW+2*LW*(k+1)/NL,f0=fr(l0),f1=fr(l1),t0=Ht(f0,l0),t1=Ht(f1,l1);if(t0<1&&t1<1)continue;
      const inA=Math.abs(l0)<W&&Math.abs(l1)<W,b0=inA?arch(l0):-3,b1=inA?arch(l1):-3;
      for(let q=0;q<4;q++){const y0a=b0+(t0-b0)*q/4,y1a=b0+(t0-b0)*(q+1)/4,y0b=b1+(t1-b1)*q/4,y1b=b1+(t1-b1)*(q+1)/4,sb=(q+1)*1.2,o0=jit(l0,q*3+1)*0.7,o1=jit(l1,q*3+1)*0.7,cq=lerp3(ROCK,RK2,clamp(0.5+fbm(l0/10,q*1.7,1939,2)*1.6,0,1));
        face([P(f0+o0-q*1.2,l0,y0a),P(f1+o1-q*1.2,l1,y0b),P(f1+o1-sb,l1,y1b),P(f0+o0-sb,l0,y1a)],cq,P(S0-60,(l0+l1)/2,(y0a+y1a)/2));
        if(q>0&&R()<0.35)face([P(f0+o0-q*1.2+0.3,l0,y0a-0.6),P(f1+o1-q*1.2+0.3,l1,y0b-0.6),P(f1+o1-q*1.2+0.3,l1,y0b+0.6),P(f0+o0-q*1.2+0.3,l0,y0a+0.6)],mul(RK2,0.55),P(S0-60,l0,y0a));}}
    // 上の面（丘の斜面へなだらかにつながる。岩肌から丘の土の色へ）
    const NK=16;for(let k=0;k<NL;k++){const l0=-LW+2*LW*k/NL,l1=-LW+2*LW*(k+1)/NL;for(let m=0;m<NK;m++){const pt=(l,mm)=>{const f=fr(l)-4.8,s_=f+(S1-f)*mm/NK,w=hw(s_),ll=l*w/LW;return[s_,ll,Ht(s_,ll)];};
      const A=pt(l0,m),Bq=pt(l1,m),Cq=pt(l1,m+1),D=pt(l0,m+1),ex=(A[2]-hillAt(A[0],A[1]))+(Cq[2]-hillAt(Cq[0],Cq[1]));if(ex<1)continue;
      const col=lerp3(HTOP,lerp3(ROCK,RK2,clamp(0.5+fbm(A[0]/14,A[1]/14,1947,2),0,1)),clamp(ex/30,0,1));face([P(A[0],A[1],A[2]),P(Bq[0],Bq[1],Bq[2]),P(Cq[0],Cq[1],Cq[2]),P(D[0],D[1],D[2])],col,P((A[0]+Cq[0])/2,(A[1]+Cq[1])/2,-60));}}
    // 岩の上の家（岩の上に街が乗る）
    for(let i=0;i<420;i++){const l=(R()*2-1)*LW*0.92,f=fr(l)-12,s_=f+(S1+10-f)*R(),w=hw(s_),ll=l*w/LW;if(prof(s_,ll)-hillAt(s_,ll)<1.5)continue;if(Math.abs(ll)<W+8&&s_>S0-22)continue;const g=Ht(s_,ll),p=P(s_,ll,0),an=Math.atan2(uz,ux)+(R()-0.5)*0.3,st=1+Math.floor(R()*2.5),top=g+st*3.2+0.4,col=KC[Math.floor(R()*KC.length)],dd=7+R()*5,ww=7+R()*6;
      const Q=obox(p[0],p[2],an,dd,ww,g-4,top,col);for(let k=0;k<2;k++){if(R()<0.3)continue;const b=-ww/2+(k+0.5)*ww/2,y=g+1.1;face([Q(dd/2+0.15,b-0.9,y),Q(dd/2+0.15,b+0.9,y),Q(dd/2+0.15,b+0.9,y+1.7),Q(dd/2+0.15,b-0.9,y+1.7)],'#4a3426',[p[0],y-6,p[2]]);}}
    // ふもとの落ちた岩
    for(let i=0;i<26;i++){const l=(R()*2-1)*LW*0.9;if(Math.abs(l)<W+6)continue;const s_=fr(l)+2+R()*10,p=P(s_,l,0),r=2+R()*5;obox(p[0],p[2],R()*3,r*1.6,r*1.3,-2,r*(0.8+R()*0.6),lerp3(RK2,ROCK,R()));}
    // 口のまわりの岩の縁（ごつごつした出っぱり）
    for(let k=0;k<14;k++){const a0=Math.PI*k/14,a1=Math.PI*(k+1)/14,r0=W+2,r1=W+7+R()*5;const p0=[Math.cos(a0)*r0,SPR+Math.sin(a0)*r0],p1=[Math.cos(a1)*r0,SPR+Math.sin(a1)*r0],q1=[Math.cos(a1)*r1,SPR+Math.sin(a1)*r1],q0=[Math.cos(a0)*r1,SPR+Math.sin(a0)*r1],o=S0+3+R()*3;
      face([P(o,p0[0],p0[1]),P(o,p1[0],p1[1]),P(o,q1[0],q1[1]),P(o,q0[0],q0[1])],lerp3(RK2,ROCK,R()),P(S0-30,0,SPR));face([P(S0,p0[0],p0[1]),P(o,p0[0],p0[1]),P(o,p1[0],p1[1]),P(S0,p1[0],p1[1])],mul(RK2,0.7),P(S0,0,SPR));}
    for(const sg of[-1,1])for(let k=0;k<3;k++){const l=sg*(W+4+k*3),h=SPR*(0.9-k*0.25);face([P(S0+2+k*2,l-3,-1),P(S0+2+k*2,l+3,-1),P(S0+2+k*2,l+3,h),P(S0+2+k*2,l-3,h)],RK2,P(S0-30,l,h/2));}
    // トンネル（奥へ長く。奥ほど暗い。壁の灯り）
    const tn0=F.length,NA=10,STP=6,nseg=Math.ceil((DEEP+S0)/STP);
    for(let k=0;k<nseg;k++){const a=S0-k*STP,b=Math.max(-DEEP,a-STP),dk=Math.pow(clamp(k/(nseg*0.8),0,1),0.6),wall=lerp3(hx('#3a2416'),hx('#000000'),dk),ref=y=>P((a+b)/2,0,y);
      for(let j=0;j<NA;j++){const a0=Math.PI-j/NA*Math.PI,a1=Math.PI-(j+1)/NA*Math.PI,p0=[Math.cos(a0)*W,SPR+Math.sin(a0)*W],p1=[Math.cos(a1)*W,SPR+Math.sin(a1)*W];const am=(a0+a1)/2;face([P(a,p0[0],p0[1]),P(a,p1[0],p1[1]),P(b,p1[0],p1[1]),P(b,p0[0],p0[1])],j%2?wall:mul(wall,0.92),P((a+b)/2,Math.cos(am)*(W+30),SPR+Math.sin(am)*(W+30)));}
      for(const sg of[-1,1])face([P(a,sg*W,0),P(b,sg*W,0),P(b,sg*W,SPR),P(a,sg*W,SPR)],mul(wall,0.95),P((a+b)/2,sg*(W+30),SPR/2));
      face([P(a,-W,0.1),P(a,W,0.1),P(b,W,0.1),P(b,-W,0.1)],lerp3(hx('#3a2a1e'),hx('#020101'),dk),ref(-30));
      if(k%3===0&&k<nseg-2)for(const sg of[-1,1])efc([P(a-4,sg*(W-0.3),6),P(a-6,sg*(W-0.3),6),P(a-6,sg*(W-0.3),8),P(a-4,sg*(W-0.3),8)],'#ffb060',P(a-5,sg*(W+30),7));
      if(k%4===1){const ra=W+0.01;for(let j=0;j<NA;j++){const a0=Math.PI-j/NA*Math.PI,a1=Math.PI-(j+1)/NA*Math.PI;face([P(a,Math.cos(a0)*(W-0.4),SPR+Math.sin(a0)*(W-0.4)),P(a,Math.cos(a1)*(W-0.4),SPR+Math.sin(a1)*(W-0.4)),P(a-1.5,Math.cos(a1)*(W-0.4),SPR+Math.sin(a1)*(W-0.4)),P(a-1.5,Math.cos(a0)*(W-0.4),SPR+Math.sin(a0)*(W-0.4))],mul(wall,0.7),P(a+20,0,SPR));}}} // 支えの輪
    {const E=-DEEP,ro=P(E-30,0,SPR);face([P(E,-W,0),P(E,W,0),P(E,W,SPR),P(E,-W,SPR)],DARK,ro);for(let j=0;j<NA;j++){const a0=Math.PI*j/NA,a1=Math.PI*(j+1)/NA;face([P(E,0,SPR),P(E,Math.cos(a0)*W,SPR+Math.sin(a0)*W),P(E,Math.cos(a1)*W,SPR+Math.sin(a1)*W)],DARK,ro);}} // いちばん奥
    TNL.push(...F.splice(tn0,F.length-tn0));}
  // ---- 地面（霧の先でも谷と丘が見えるよう、本物の地面より少し下に描く） ----
  {const S=30,RM=2100,NN=Math.ceil(RM/S),G=[];for(let j=-NN;j<=NN;j++){const row=[];for(let i=-NN;i<=NN;i++){const x=i*S,z=j*S;row.push(Math.hypot(x,z)<RM+S*1.5?ghT(x,z)-2.5:null);}G.push(row);}
    const SAND=hx('#d2aa78'),RED=hx('#b86c44'),ROCK=hx('#a08268'),PALE=hx('#e4c8a0');
    for(let j=-NN;j<NN;j++)for(let i=-NN;i<NN;i++){const a=G[j+NN][i+NN],b=G[j+NN][i+NN+1],e=G[j+NN+1][i+NN+1],f=G[j+NN+1][i+NN];if(a==null||b==null||e==null||f==null)continue;const x=i*S,z=j*S,cx=x+S/2,cz=z+S/2,d=Math.hypot(cx,cz);if(d>RM)continue;
      const sl=Math.max(Math.abs(b-a),Math.abs(f-a),Math.abs(e-b),Math.abs(e-f))/S,n=fbm(cx/90,cz/90,1911,2);let col=lerp3(SAND,PALE,clamp(0.5+n,0,1)*0.5);
      if(d<RH+30)col=lerp3(col,RED,0.75);else if(d<RH+160)col=lerp3(col,RED,0.45*(1-(d-RH-30)/130));col=lerp3(col,ROCK,smooth01((sl-0.35)/0.5));
      const v=[[x,a,z],[x+S,b,z],[x+S,e,z+S],[x,f,z+S]];face([v[0],v[3],v[2],v[1]],col,[cx,Math.min(a,b,e,f)-20,cz]);}}
  // ---- 世界の位置へ ----
  const T=f=>{f.v=f.v.map(p=>[p[0]+c.x,p[1]+Y,p[2]+c.z]);f.fc=[f.fc[0]+c.x,f.fc[1]+Y,f.fc[2]+c.z];};
  F.forEach(T);EMF.forEach(T);TW.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  TNL.forEach(T);chunk(F.concat(TNL));chunk(TW,{em:1,glow:0.05});chunk(EMF,{em:1,glow:0.5});TAL.tris=F.concat(EMF,TW,TNL).reduce((s,f)=>s+f.v.length-2,0);TAL.nh=nh;return Q;}
// 霧の先の影（丘と白い塔）
function talSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(!TAL.on||!TAL.c)return;const g=TAL.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+(g.far||1500)-30||dd>30000)return;
  const pr=(x,y,z)=>{const ddx=g.x+x-wx,ddz=g.z+z-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(g.h+y,qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m));
  const sx=-fz,sz=fx;c.fillStyle=cl(196,150,104);c.beginPath();let ok=1;for(let i=0;i<=16;i++){const u=i/16*2-1,p=pr(sx*u*TALB.RH,TALB.HM*Math.pow(1-Math.abs(u),1.05),sz*u*TALB.RH);if(!p){ok=0;break;}i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}if(ok){c.closePath();c.fill();}
  const a=pr(-sx*14,TALB.HM-10,-sz*14),b=pr(sx*14,TALB.HM-10,sz*14),e=pr(sx*8,TALB.HM+310,sz*8),f=pr(-sx*8,TALB.HM+310,-sz*8);if(a&&b&&e&&f){c.fillStyle=cl(240,244,248);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(f[0],f[1]);c.closePath();c.fill();}}
// ================= 塩湖のケルと、沈んだ塔の都市セレス（作者の絵 IMG_1230・IMG_1229 2026-12-18）：大きな塩湖。ケルは岸、セレスは湖の中の島。
//   塔から湖へ沈んでいく白い壁の先が、白い残骸の列になって湖を横切り、ケルの岸まで続く =================
// 座標：u＝ケルから湖（セレス）の向き、v＝岸に沿った横（ケルの絵の奥の向き）。セレスは u＝SLZ.CU, v＝0
function kelL(x,z){const c=SKL.c,dx=x-c.x,dz=z-c.z;return[dx*SKL.A[0]+dz*SKL.A[1],dx*SKL.B[0]+dz*SKL.B[1]];}
function kelW(u,y,v){const c=SKL.c;return[c.x+u*SKL.A[0]+v*SKL.B[0],y,c.z+u*SKL.A[1]+v*SKL.B[1]];}
function kelFrame(c){SKL.c=c;SKL.HS=null;const a=60*Math.PI/180,sx=CRT.cx+Math.cos(a)*8000-c.x,sz=CRT.cz+Math.sin(a)*8000-c.z,L=Math.hypot(sx,sz);SLZ.CU=L;SKL.A=[sx/L,sz/L];SKL.B=[-sz/L,sx/L];
  const K=[[0,3850],[25,3600],[55,3050],[90,2750],[120,2800],[150,2900],[172,2720],[180,2690],[190,2720],[210,2950],[240,2750],[270,2500],[300,2750],[335,3500],[360,3850]],N=720,LR=new Float32Array(N);
  for(let i=0;i<N;i++){const d=i/2;let k=0;while(K[k+1][0]<d)k++;const s=smooth01((d-K[k][0])/(K[k+1][0]-K[k][0])),t=d*Math.PI/180,near=1-smooth01((Math.abs(d-180)-6)/20);
    LR[i]=K[k][1]+(K[k+1][1]-K[k][1])*s+(fbm(Math.cos(t)*5,Math.sin(t)*5,2401,3)*330+fbm(Math.cos(t)*22,Math.sin(t)*22,2403,2)*120)*(1-near*0.75);}
  SKL.LR=LR;}
function kelRad(t){const N=720,f=((t/(Math.PI*2))%1+1)%1*N,i=Math.floor(f)%N,k=f-Math.floor(f);return SKL.LR[i]+(SKL.LR[(i+1)%N]-SKL.LR[i])*k;}
function kelPenD(u,v){let m=1e9;for(const p of SLZ.P){const dx=p[2]-p[0],dz=p[3]-p[1],t=clamp(((u-p[0])*dx+(v-p[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(u-p[0]-dx*t,v-p[1]-dz*t)-(p[4]+(p[5]-p[4])*t);if(d<m)m=d;}
  if(m<160)m+=fbm(u/85,v/85,2411,3)*34+fbm(u/24,v/24,2413,2)*7;return m;}
function kelIsl(u,v){const du=(u-SLZ.CU)/SLZ.IU,dv=v/SLZ.IV,d=Math.hypot(du,dv);if(d>1.6)return (d-1)*SLZ.IU;return (d-1+fbm(u/45,v/45,2421,2)*0.13+fbm(u/140,v/140,2423,2)*0.1)*SLZ.IU;} // セレスの島（中はマイナス）
function kelSD(u,v){const du=u-SLZ.LU,dv=v-SLZ.LV,s=Math.hypot(du,dv)-kelRad(Math.atan2(dv,du));if(s>=0)return s;return Math.max(s,-kelPenD(u,v),-kelIsl(u,v));} // 岸からの距離（湖の中はマイナス）
function kelSDw(x,z){if(!SKL.c)return 1e9;const l=kelL(x,z),du=l[0]-SLZ.LU,dv=l[1]-SLZ.LV;if(du*du+dv*dv>4.2e7)return 1e9;return kelSD(l[0],l[1]);}
function lakeSDw(x,z){return Math.min(chkSDw(x,z),kelSDw(x,z));}
function kelPush(x,z,m){const s=kelSDw(x,z);if(s>=m)return[x,z];const l=kelL(x,z),du=l[0]-SLZ.LU,dv=l[1]-SLZ.LV,d=Math.hypot(du,dv)||1,t=Math.atan2(dv,du);let r=kelRad(t)+m;for(let k=0;k<20&&kelSD(SLZ.LU+du/d*r,SLZ.LV+dv/d*r)<m*0.8;k++)r+=40;const w=kelW(SLZ.LU+du/d*r,0,SLZ.LV+dv/d*r);return[w[0],w[2]];}
// 段の崖は湖とケルを避けて通す：内側の段は湖の内側へ、次の段は湖の外側へ
function kelBowl(S){if(!SKL.c)return;const N=BOWL.N,lo=new Float32Array(N).fill(1e9),hi=new Float32Array(N).fill(-1e9);
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;if(Math.abs(a-0.85)>1.1&&Math.abs(a-0.85-Math.PI*2)>1.1)continue;for(let r=5200;r<14500;r+=90){const x=CRT.cx+Math.cos(a)*r,z=CRT.cz+Math.sin(a)*r;if(kelSDw(x,z)<300||Math.hypot(x-SKL.c.x,z-SKL.c.z)<2700){lo[i]=Math.min(lo[i],r);hi[i]=Math.max(hi[i],r);}}}
  const w=Math.PI*2/N;for(const s of[1,-1])for(let k=0;k<N*2;k++){const i=((s*k)%N+N)%N,j=((i-s)%N+N)%N;if(lo[j]<1e8)lo[i]=Math.min(lo[i],lo[j]+lo[j]*w*0.9);if(hi[j]>0)hi[i]=Math.max(hi[i],hi[j]-hi[j]*w*0.9);}
  for(let i=0;i<N;i++){S[0].r[i]=Math.min(S[0].r[i],Math.max(5750,lo[i]-420));S[1].r[i]=Math.max(S[1].r[i],hi[i]+450);}}
// ケルの道：南の検問所への道は、赤い尾根の谷間を抜けて湖の外をまわる
function kelRoads(){const c=SKL.c;for(let i=0;i<MAP.roads.length;i++){const rd=MAP.roads[i];const e0=Math.hypot(rd[0][0]-c.x,rd[0][1]-c.z)<30,q=rd[rd.length-1],e1=Math.hypot(q[2]-c.x,q[3]-c.z)<30;if(!e0&&!e1)continue;
    const far=e0?q.slice(2):rd[0].slice(0,2),l=kelL(far[0],far[1]);if(l[1]>0)continue; // ヴァラへの道はそのまま
    const keep=rd.filter(s=>{const a=kelL(s[0],s[1]),b=kelL(s[2],s[3]);return Math.hypot(a[0],a[1])>5400&&Math.hypot(b[0],b[1])>5400;}),P=SLZ.R,pts=[];
    for(let k=0;k<P.length-1;k++){const p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)];for(let s=0;s<16;s++){const t=s/16,f=n=>0.5*(2*p1[n]+(p2[n]-p0[n])*t+(2*p0[n]-5*p1[n]+4*p2[n]-p3[n])*t*t+(3*p1[n]-p0[n]-3*p2[n]+p3[n])*t*t*t),w=kelW(f(0),0,f(1));pts.push([w[0],w[2]]);}}
    {const w=kelW(P[P.length-1][0],0,P[P.length-1][1]);pts.push([w[0],w[2]]);}
    const j=e0?(keep[0]?keep[0].slice(0,2):far):(keep.length?keep[keep.length-1].slice(2):far),a=pts[pts.length-1],n=Math.ceil(Math.hypot(j[0]-a[0],j[1]-a[1])/60);for(let k=1;k<=n;k++)pts.push([a[0]+(j[0]-a[0])*k/n,a[1]+(j[1]-a[1])*k/n]);
    const seg=[];for(let k=0;k+1<pts.length;k++)seg.push([pts[k][0],pts[k][1],pts[k+1][0],pts[k+1][1]]);
    MAP.roads[i]=e0?seg.concat(keep):keep.concat(seg.reverse().map(s=>[s[2],s[3],s[0],s[1]]));}}
// 描く・霧を薄くする範囲：湖のどこにいても、ケル・湖・セレスをまとめて描く
function kelFd(x,z){return Math.min(Math.hypot(x-SKL.c.x,z-SKL.c.z)-SKL.c.r,kelSDw(x,z));}
function kelInit(){const c=SKL.c;if(!c)return;SKL.W=c.h-16;c.h=SKL.W+7;c.far=2600;c.fa=9500;c.fd=kelFd;}
function kelNear(x,z){if(!SKL.c)return false;return Math.hypot(x-SKL.c.x,z-SKL.c.z)<2100||kelSDw(x,z)<900;}
// 浅瀬：セレスの島の裏から向こう岸まで、車両で渡れる浅い所
function kelFordV(u){const a=SLZ.CU+120,b=SLZ.LU+kelRad(0)+60,t=clamp((u-a)/(b-a),0,1);return 60*Math.sin(t*5.2)+25*Math.sin(t*13);}
function kelFord(u,v){return u<SLZ.CU+120||u>SLZ.LU+kelRad(0)+60?1e9:Math.abs(v-kelFordV(u));}
// ケルの手前と右の赤い尾根（水にえぐられた筋が、手前と右へ落ちる）
function kelRidge(u,v){let h=0;
  if(v<-380&&v>-1750&&u>-1500){const crest=-600-330*smooth01((u-60)/330)+40*Math.sin(u/170)+fbm(u/210,3,2431,2)*90,t=v>crest?1-smooth01((v-crest)/(170+60*smooth01((u-60)/330))):1-0.86*Math.pow(clamp((crest-v)/1050,0,1),0.8),e=smooth01((u+1500)/500),q=(u+(crest-v)*0.16*(u/600)+fbm(u/210,v/260,2433,2)*95)/165,g=Math.pow(1-Math.abs(Math.sin(q*Math.PI)),1.6),q2=(u+fbm(u/60,v/60,2435,2)*40)/47,g2=Math.pow(1-Math.abs(Math.sin(q2*Math.PI)),2);
    const dn=smooth01((crest-v+40)/260);h=96*t*e*(1+fbm(u/230,v/300,2437,2)*0.35)*(1-dn*(0.7*g+0.07*g2))*smooth01((v+1750)/350);}
  if(u<-380&&v>-900&&v<2300){const k=smooth01((-430-u-0.16*v)/420)*smooth01((v+900)/500)*smooth01((2300-v)/700),q=(v+fbm(u/170,v/170,2439,3)*110)/150,g=Math.pow(1-Math.abs(Math.sin(q*Math.PI)),1.5);const far=1-0.5*smooth01((-u-1100)/600);
    h=Math.max(h,74*k*far*(1+fbm(u/260,v/260,2441,2)*0.4)*(1-0.55*g));}
  return h;}
function kelGround(x,z,h){const c=SKL.c;if(!c||SKL.W==null)return h;const l=kelL(x,z),u=l[0],v=l[1],du=u-SLZ.LU,dv=v-SLZ.LV,dk=Math.hypot(u,v);if(du*du+dv*dv>4.2e7&&dk>3000)return h;const W=SKL.W,sd=kelSD(u,v);
  if(sd<0){let y=W-0.4-Math.min(26,3*smooth01(-sd/40)+(-sd)*0.03);if(u>SLZ.CU){const f=kelFord(u,v);if(f<70)y=Math.max(y,W-0.5-12*smooth01((f-22)/48));}return y;}
  let k=1-smooth01((sd-160)/900);k=Math.max(k,1-smooth01((dk-1900)/900));
  if(k>0){let t=W+0.2+1.7*smooth01(sd/16)+Math.min(sd,700)*0.012+fbm(x/60,z/60,2443,2)*1.1*smooth01(sd/60);
    if(dk<3000)t+=26*smooth01((-u+60)/620)*smooth01(sd/200);
    h+=(t-h)*k;
    if(Math.abs(u)<1600&&v>-1800&&v<2300){const rd=roadDist(x,z),r=kelRidge(u,v);if(r>0)h+=r*smooth01(sd/26)*(0.04+0.96*smooth01((rd-18)/120));
      for(const m of SLZ.M){const d=Math.hypot(u-m[0],v-m[1]);if(d<m[2])h+=m[3]*Math.pow(1-d/m[2],1.1)*(1+0.25*Math.sin(Math.atan2(v-m[1],u-m[0])*7))*smooth01(sd/10);}}} // 半島の先の小さな丘
  return h;}
// 地面の種類（見た目の色と走りやすさ）。湖と岸とケルのまわりだけ
function kelSurf(x,z){if(!SKL.c||SKL.W==null)return -1;const l=kelL(x,z),u=l[0],v=l[1],dk=Math.hypot(u,v),sd=kelSDw(x,z);if(sd>600&&dk>1900)return -1;if(kelIsl(u,v)<0)return SI('廃墟の瓦礫');if(sd<90)return 1;if(Math.abs(u)<1600&&v>-1800&&v<2300&&kelRidge(u,v)>12)return SURF_BIO.rock;return 0;}
// ---- ケルの家並み ----
const KELA=[[[-40,-470],[30,-420],[95,-350],[130,-250],[110,-130],[60,-20],[40,120],[45,300],[20,520],[-20,760],[-60,1040]],[[130,-250],[230,-215],[340,-250],[470,-270]],[[0,0],[-130,-60],[-260,-160]],[[60,-20],[130,30],[190,140],[230,230]]]; // 街の中の大通り
function kelAve(u,v){let m=1e9;for(const L of KELA)for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz),0,1);m=Math.min(m,Math.hypot(u-a[0]-dx*t,v-a[1]-dz*t));}return Math.min(m,Math.abs(Math.hypot(u-165,v+325)-52));}
function kelTown(u,v){ // 街の中の濃さ（0＝外）
  if(Math.hypot(u-522,v-567)<130)return 0; // 白い台の小島
  const uR=-455+(v+430)*0.27+fbm(v/90,5,2451,2)*55;let e=0;if(v>-455&&v<1120&&u>uR)e=Math.min(smooth01((u-uR)/70),smooth01((v+455)/60),smooth01((1120-v)/330));
  {const d=Math.hypot((u-345)/215,(v+285)/128);if(d<1)e=Math.max(e,smooth01((1-d)/0.2));}return e;}
function kelHouses(){if(SKL.HS||!SKL.c)return;const R=rng(6101),HS=[],occ=new Set();const CL=['#fff8e6','#fbeed2','#fffcf4','#f6e4c2','#eed8b0','#fdf2dc','#f4e6ca'];
  const add=(u,v,d,w,an,hh,cc)=>{const ca=Math.cos(an),sa=Math.sin(an),cor=[[-d/2,-w/2],[d/2,-w/2],[d/2,w/2],[-d/2,w/2]].map(([a,b])=>[u+a*ca-b*sa,v+a*sa+b*ca]);let lo=1e9,hi=-1e9;for(const[a,b]of cor){const q=kelW(a,0,b),g=groundH(q[0],q[2]);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>9)return;
    HS.push([u,v,d,w,an,lo-SKL.c.h-1.5,hi-SKL.c.h+hh,cc,R(),R()]);for(let a=-d/2;a<=d/2;a+=4)for(let b=-w/2;b<=w/2;b+=4)occ.add(Math.floor((u+a*ca-b*sa)/6)+','+Math.floor((v+a*sa+b*ca)/6));};
  for(let v=-450;v<1120;v+=15.5)for(let u=-470;u<600;u+=15.5){const uu=u+(R()-0.5)*4,vv=v+(R()-0.5)*4,r=R(),r2=R(),r3=R(),e=kelTown(uu,vv);if(e<=0||r>0.2+0.78*e)continue;const sd=kelSD(uu,vv);if(sd<32)continue;if(Math.hypot(uu,vv)<40||kelAve(uu,vv)<13||Math.hypot(uu-522,vv-567)<120)continue;
    if(((uu+v*0.12+900)%92)<8||((vv+900)%78)<8)continue;if(fbm(uu/70,vv/70,2453,2)>0.5)continue;const w=kelW(uu,0,vv);if(roadDist(w[0],w[2])<25)continue;
    const big=r3<(vv<-120?0.34:0.12);add(uu,vv,big?15+r2*5:9.5+r2*5,big?14+R()*6:9+R()*5.5,(uu>200?0.35:0.12)+(R()-0.5)*0.1,big?10+R()*8:4+Math.floor(R()*2.7)*3.2+R(),CL[Math.floor(R()*CL.length)]);}
  // 岸のずっと先の小さな集落（白い家の点々）
  for(let k=0;k<900;k++){const t=(118+R()*22)*Math.PI/180,r=kelRad(t)+50+Math.pow(R(),1.5)*330,u=SLZ.LU+Math.cos(t)*r,v=SLZ.LV+Math.sin(t)*r;if(fbm(u/120,v/120,2455,2)<-0.05)continue;const w=kelW(u,0,v);if(roadDist(w[0],w[2])<27||occ.has(Math.floor(u/6)+','+Math.floor(v/6)))continue;add(u,v,9+R()*6,8+R()*6,R()*0.3,4+R()*5,CL[Math.floor(R()*3)]);}
  SKL.HS=HS;SKL.occ=occ;}
// ---- 塩田：岸に沿って並ぶ四角い囲い（作者の指示 2026-12-19）。見た目だけで、車両はそのまま通れる ----
function kelPans(){if(SKL.PN||!SKL.c)return SKL.PN||[];kelHouses();const R=rng(6407),PN=[],used=new Set(),c=SKL.c,ST=(MAP.sites||[]).filter(s=>kelSDw(s.x,s.z)<700).map(s=>[...kelL(s.x,s.z),(s.r||40)+28]);SKL.PU=used;
  const near=(u,v)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(SKL.occ.has(Math.floor(u/6)+a+','+(Math.floor(v/6)+b)))return true;return false;};
  const block=(u0,v0,an,nc,nr,cs,rs,wet)=>{const ca=Math.cos(an),sa=Math.sin(an),at=(a,b)=>[u0+a*ca-b*sa,v0+a*sa+b*ca],B=[],keys=[],tone=R();
    for(let j=0;j<nr;j++)for(let i=0;i<nc;i++){const r1=R(),r2=R(),r3=R();if((i===0||i===nc-1||j===nr-1)&&r3<0.16)continue;const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>at(a*cs,b*rs)),m=at((i+0.5)*cs,(j+0.5)*rs);let ok=true,lo=1e9,hi=-1e9,ls=1e9,hs=-1e9;
      for(const[u,v]of[...q,m]){const sd=kelSD(u,v);ls=Math.min(ls,sd);hs=Math.max(hs,sd);if(Math.hypot(u,v)<70||kelIsl(u,v)<220||Math.hypot(u-522,v-567)<190||kelFord(u,v)<60||Math.hypot(u-SLZ.LU-kelRad(0),v-kelFordV(1e5))<110||kelRidge(u,v)>4||near(u,v)||ST.some(s=>Math.hypot(u-s[0],v-s[1])<s[2])||(Math.hypot(u,v)<1300&&kelAve(u,v)<18)){ok=false;break;}
        const w=kelW(u,0,v);if(roadDist(w[0],w[2])<20){ok=false;break;}const g=sd<0?SKL.W:groundH(w[0],w[2]);lo=Math.min(lo,g);hi=Math.max(hi,g);}
      if(!ok||hi-lo>2.8)continue;if(!wet)for(const[a,b]of[[0.5,0],[1,0.5],[0.5,1],[0,0.5],[0.25,0.25],[0.75,0.25],[0.75,0.75],[0.25,0.75]]){const p=at((i+a)*cs,(j+b)*rs),w=kelW(p[0],0,p[1]);hi=Math.max(hi,groundH(w[0],w[2]));}if(wet?(hs>-9||ls<-95):ls<15)continue;
      const ks=[];let cl=false;for(let a=0.15;a<1;a+=0.23)for(let b=0.15;b<1;b+=0.23){const p=at((i+a)*cs,(j+b)*rs),k=Math.floor(p[0]/7)+','+Math.floor(p[1]/7);ks.push(k);if(used.has(k))cl=true;}if(cl)continue;keys.push(...ks);
      B.push({q,m,an,y:(wet?SKL.W+0.4:hi+0.6)-c.h,wet,k:clamp(j/Math.max(1,nr-1)*0.62+r1*0.5-0.06,0,1),r:r2,tone,cs,rs});}
    if(B.length<4)return;for(const k of keys)used.add(k);PN.push(...B);};
  // 街の手前の砂州と、半島の両わき
  block(160,-690,0.14,17,5,27,20,0);block(150,-520,-0.1,9,3,26,18,1);
  // 湖の岸をひとまわり。ケルの近くほど多い
  for(let t=0;t<Math.PI*2;){const r=kelRad(t),u=SLZ.LU+Math.cos(t)*r,v=SLZ.LV+Math.sin(t)*r,dk=Math.hypot(u,v),e=0.02,r2=kelRad(t+e),an=Math.atan2(SLZ.LV+Math.sin(t+e)*r2-v,SLZ.LU+Math.cos(t+e)*r2-u)+Math.PI,cs=24+R()*8,rs=17+R()*7,nc=5+Math.floor(R()*5),len=nc*cs,kn=clamp(1.3-dk/5200,0.5,1);
    // an の向きへ進むと岸づたいに戻り、その左が陸の側
    const nr=3+Math.floor((4+R()*7)*kn),of=20+R()*10,nx=-Math.sin(an),nz=Math.cos(an),w0=R(),w1=R(),w2=R();
    const px=u-Math.cos(an)*len/2,pz=v-Math.sin(an)*len/2;
    if(w0<0.45+0.6*kn)block(px+nx*of,pz+nz*of,an,nc,nr,cs,rs,0);if(dk<3600&&R()<0.6){const o=of+nr*rs+16+R()*12,n=3+Math.floor(R()*4);block(px+nx*o+Math.cos(an)*(R()-0.5)*40,pz+nz*o+Math.sin(an)*(R()-0.5)*40,an,nc-1,n,cs,rs,0);}
    if(w1<0.35+0.45*kn&&dk>1250){const n=2+Math.floor(w2*2.5);block(px-nx*(14+n*rs),pz-nz*(14+n*rs),an,nc,n,cs,rs,1);}
    t+=(len+14+R()*60*(1.2-kn))/r;}
  return SKL.PN=PN;}
function kelHit(x,z){if(!SKL.c||SKL.W==null)return false;const l=kelL(x,z);if(l[0]<-520||l[0]>1900||l[1]<-480||l[1]>3200)return false;kelHouses();return SKL.occ.has(Math.floor(l[0]/6)+','+Math.floor(l[1]/6));}
function kelWater(x,z){if(!SKL.c||SKL.W==null||kelSDw(x,z)>-5)return false;const l=kelL(x,z);return !(l[0]>SLZ.CU&&kelFord(l[0],l[1])<24);}
// セレスの島の中：裏の浅瀬からの道と、塔の裏の広場のほかは廃墟で通れない
function kelLane(u,v){const q=u-SLZ.CU;return q>60&&((q>120&&kelFord(u,v)<17)||Math.hypot(q-150,v-6)<46);}
function cerHit(x,z){if(!SKL.c||SKL.W==null)return false;const l=kelL(x,z);if(Math.abs(l[0]-SLZ.CU)>SLZ.IU*1.5||Math.abs(l[1])>SLZ.IV*1.5)return false;return kelIsl(l[0],l[1])<-6&&!kelLane(l[0],l[1]);}
function kelOut(){if(!SKL.c||SKL.W==null||typeof VEH==='undefined')return false;if(!kelWater(VEH.x,VEH.z)&&!kelHit(VEH.x,VEH.z)&&!cerHit(VEH.x,VEH.z))return false;
  const l=kelL(VEH.x,VEH.z),cer=Math.hypot(l[0]-SLZ.CU,l[1])<1300,p=cer?kelW(SLZ.CU+150,0,6):[SKL.c.x,0,SKL.c.z];VEH.x=p[0];VEH.z=p[2];VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
// 塔から湖へ沈んでいく白い壁（[セレスからケルの向きの距離, 横 v, 上の高さ, 半分の幅]）と、その先の残骸の列
const CERS=[[24,27,285,50],[33,23,240,54],[46,14,190,58],[70,5,126,62],[105,-4,82,60],[150,-11,52,57],[205,-14,34,54],[270,-12,23,51],[340,-4,16,48],[410,12,11,46],[480,36,7.2,44],[545,66,4,42],[605,100,1.2,39],[665,139,-1.6,36]];
const KELWR=[[665,139],[760,203],[980,330],[1350,500],[1900,690],[2600,820],[3300,850],[3900,800],[4350,710],[4600,640],[4700,598]]; // 同じ向きの取り方（ケルの小島まで）
function kelSpl(P,n){const o=[];for(let k=0;k<P.length-1;k++){const p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)];for(let s=0;s<n;s++){const t=s/n;o.push(p1.map((_,i)=>0.5*(2*p1[i]+(p2[i]-p0[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t*t+(3*p1[i]-p0[i]-3*p2[i]+p3[i])*t*t*t)));}}o.push(P[P.length-1].slice());return o;}
function kelParts(c){kelHouses();const R=rng(6203),Y=c.h,W=SKL.W-Y,CU=SLZ.CU,F=[],EMF=[],WH=[];let LS=F;
  const hxa=a=>Array.isArray(a)?a:hx(a),mix=(a,b,t)=>lerp3(hxa(a),hxa(b),clamp(t,0,1)),mul=(a,k)=>hxa(a).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{LS.push(polyFace(v,col,ref));},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const gh=(u,v)=>{const q=kelW(u,0,v);return groundH(q[0],q[2])-Y;};
  const obox=(u,v,an,d,w,y0,y1,col,top,lean)=>{const ca=Math.cos(an),sa=Math.sin(an),lx=lean?lean[0]:0,lz=lean?lean[1]:0,ts=lean?lean[2]:1,ref=[u+lx/2,(y0+y1)/2,v+lz/2],C=[[-d/2,-w/2],[d/2,-w/2],[d/2,w/2],[-d/2,w/2]],B=C.map(([a,b])=>[u+a*ca-b*sa,y0,v+a*sa+b*ca]),T=C.map(([a,b])=>[u+lx+(a*ca-b*sa)*ts,y1,v+lz+(a*sa+b*ca)*ts]);
    for(let i=0;i<4;i++){const j=(i+1)%4;face([B[i],B[j],T[j],T[i]],i%2?mul(col,0.84):col,ref);}face(T,top||mul(col,1.05),ref);};
  // 傾いた梁（a から b へ、太さ w×h）
  const beam=(a,b,w,h,col)=>{const dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1,nx=-dz/L*w/2,nz=dx/L*w/2,q=(p,s,y)=>[p[0]+nx*s,p[1]+y,p[2]+nz*s],ref=[(a[0]+b[0])/2,(a[1]+b[1])/2+h/2,(a[2]+b[2])/2];
    face([q(a,1,h),q(b,1,h),q(b,-1,h),q(a,-1,h)],mul(col,1.04),ref);for(const s of[1,-1])face([q(a,s,0),q(b,s,0),q(b,s,h),q(a,s,h)],mul(col,s>0?0.9:0.76),ref);face([q(a,1,0),q(a,-1,0),q(a,-1,h),q(a,1,h)],mul(col,0.8),ref);face([q(b,1,0),q(b,-1,0),q(b,-1,h),q(b,1,h)],mul(col,0.8),ref);};
  // ================= 湖と陸（岸の線で切り分けるので、遠くでもちらつかない） =================
  const teal=(u,v,sd)=>{const k=smooth01((u-1500)/2900),d=Math.sqrt(clamp(-sd/420,0,1)),n=fbm(u/420,v/420,2461,2)*0.5+0.5;let a=mix(mix('#6fb9ae','#4f9f9e',d),mix('#5f8cc4','#37609f',d),k);a=mul(a,0.95+n*0.1);if(sd>-10)a=mix(a,mix('#cfeadb','#b4d0e2',k),0.62);else if(sd>-34)a=mix(a,mix('#a8d8cc','#8fb6d8',k),0.4);return a;};
  const landC=(u,v,sd,y,sl)=>{const r=clamp(0.5+fbm(u/38,v/38,2467,2)*0.9+(R()-0.5)*0.12,0,1),dk=Math.hypot(u,v);if(kelIsl(u,v)<4)return mix('#d8bc98','#c8a684',r);if(sd<14&&sl<0.38)return mix('#f4ecd8','#eadfc4',r);
    const far=smooth01((u-3300)/1600);let k=mix(mix('#d9b282','#cda272',r),mix('#ecd9b0','#e0c898',r),Math.max(far,sd<80?0.6:0));
    if(dk<2600){const e=kelTown(u,v);if(e>0.3)k=mix('#dcc8a4','#d2bc96',r);const rg=kelRidge(u,v);
      if(rg>5){const n=fbm(u/120,v/120,2463,2);let q=mix(mix('#c48a5c','#b0704c',r),mix('#c0604a','#a8503e',r),clamp(n*1.4+0.25,0,1));k=mix('#cfa070',q,smooth01((rg-5)/22));k=mul(k,1.06-0.3*smooth01((sl-0.25)/0.7));if(sl>0.6&&((y/7+fbm(u/50,v/50,2469,2))%1+1)%1<0.3)k=mul(k,0.86);}
      if(e>0.2&&fbm(u/70,v/70,2453,2)>0.5)k=mix('#9aac5e','#b2b86a',r);else if(sd>40&&Math.hypot(u-165,v+325)<46)k=mix('#8fa658','#a6b464',r);
      else if(rg<8&&sd>30&&sd<260&&v>-460&&Math.hypot(u-522,v-567)>130&&fbm(u/90,v/90,2465,2)>0.28)k=mix('#a9ae68','#c0ae70',r);}
    return mul(k,0.96+R()*0.07);};
  const clip=(P,sg)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a[2]*sg>=0,ib=b[2]*sg>=0;if(ia)o.push(a.slice());if(ia!==ib){const t=a[2]/(a[2]-b[2]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0]);}}return o;};
  const grid=(U0,U1,V0,V1,S,land,skip)=>{const NU=Math.round((U1-U0)/S)+1,NV=Math.round((V1-V0)/S)+1,SD=new Float32Array(NU*NV),HG=new Float32Array(NU*NV).fill(NaN);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)SD[i*NV+j]=kelSD(U0+i*S,V0+j*S);
    const hy=(i,j)=>{const q=i*NV+j;if(isNaN(HG[q]))HG[q]=gh(U0+i*S,V0+j*S)-(SD[q]<60?0.8:2.2);return HG[q];};
    for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const u=U0+i*S,v=V0+j*S,um=u+S/2,vm=v+S/2;if(skip&&skip(um,vm))continue;const s4=[SD[i*NV+j],SD[(i+1)*NV+j],SD[(i+1)*NV+j+1],SD[i*NV+j+1]],mx=Math.max(...s4),mn=Math.min(...s4),sd=(s4[0]+s4[1]+s4[2]+s4[3])/4,Q=[[u,v,s4[0]],[u+S,v,s4[1]],[u+S,v+S,s4[2]],[u,v+S,s4[3]]];
      if(mn<0){for(const[hi,lo]of[[0,-10],[-10,-34],[-34,-1e9]]){if(mn>=hi||mx<=lo)continue;let P=Q;if(mx>hi)P=clip(P.map(p=>[p[0],p[1],p[2]-hi]),-1).map(p=>[p[0],p[1],p[2]+hi]);if(mn<lo)P=clip(P.map(p=>[p[0],p[1],p[2]-lo]),1);if(P.length>2)face(P.map(p=>[p[0],W,p[1]]),teal(um,vm,hi===0?-5:hi===-10?-20:Math.min(sd,-35)),[um,W-60,vm]);}} // 岸に沿った浅い帯
      if(mx>0&&land(um,vm,mn)){const Yv=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>hy(a,b)),yAt=p=>{const a=(p[0]-u)/S,b=(p[1]-v)/S;return Math.max(W-0.05,Yv[0]*(1-a)*(1-b)+Yv[1]*a*(1-b)+Yv[2]*a*b+Yv[3]*(1-a)*b);};
        const sl=Math.max(Math.abs(Yv[1]-Yv[0]),Math.abs(Yv[3]-Yv[0]),Math.abs(Yv[2]-Yv[1]),Math.abs(Yv[2]-Yv[3]))/S,col=landC(um,vm,sd,Yv[0],sl);
        if(mn>=0){const p=Q.map((q,n)=>[q[0],Yv[n],q[1]]),rf=[um,-900,vm];face([p[0],p[1],p[2]],col,rf);face([p[0],p[2],p[3]],mul(col,0.985),rf);}
        else{const P=clip(Q,1);if(P.length>2){const y0=P.map(p=>p[2]===0?W:yAt(p)),ce=[0,0,0];P.forEach((p,n)=>{ce[0]+=p[0]/P.length;ce[1]+=y0[n]/P.length;ce[2]+=p[1]/P.length;});for(let n=0;n<P.length;n++){const m=(n+1)%P.length,a=P[n],b=P[m];if(Math.hypot(a[0]-b[0],a[1]-b[1])>0.01)face([[a[0],y0[n],a[1]],[b[0],y0[m],b[1]],ce],col,[um,-900,vm]);}}}}}};
  const inK=(u,v)=>u>-1500&&u<1000&&v>-1800&&v<1500;
  grid(-1500,1000,-1800,-300,15,()=>true);grid(-1500,1000,-300,1500,25,()=>true);
  const inC=(u,v)=>u>4500&&u<6100&&v>-1100&&v<1100;grid(4500,6100,-1100,1100,20,()=>true);
  grid(-2000,7900,-3300,3400,50,(u,v,mn)=>mn<600||Math.hypot(u,v)<2900,(u,v)=>inK(u,v)||inC(u,v));
  // 沈んだ白い物の、水の下の影（薄い色の板を水面のすぐ上に。先ほど水の色に消える）
  const under=(P,f)=>{for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,k=f(i/(P.length-1));if(k[1]<=0.02)continue;const u=CU-(a[0]+b[0])/2,v=(a[1]+b[1])/2;
      face([[CU-a[0]-nx*k[0],W+0.35,a[1]+nz*k[0]],[CU-b[0]-nx*k[0],W+0.35,b[1]+nz*k[0]],[CU-b[0]+nx*k[0],W+0.35,b[1]-nz*k[0]],[CU-a[0]+nx*k[0],W+0.35,a[1]-nz*k[0]]],mix(teal(u,v,-400),'#e8e6d8',k[1]),[u,W-60,v]);}};
  const ST=['#f2e9d2','#e8dcc0','#f8f1df'];
  // ================= 塩田（四角い囲い） =================
  {const R2=rng(6409),PC=[[0,'#5fa79f'],[0.22,'#86c1b4'],[0.42,'#b5d8cc'],[0.58,'#dcc3b4'],[0.72,'#d79c8c'],[0.86,'#eadfd2'],[1.01,'#fffaf0']],pc=k=>{for(let i=1;i<PC.length;i++)if(k<PC[i][0])return mix(PC[i-1][1],PC[i][1],(k-PC[i-1][0])/(PC[i][0]-PC[i-1][0]));return hxa('#fffaf0');};
    LS=WH;for(const p of kelPans()){const y=p.y,w=1.5+p.r*0.7,hh=p.wet?1.5:1.1,rf=[p.m[0],y-60,p.m[1]],col=pc(p.k);face(p.q.map(a=>[a[0],y,a[1]]),mul(col,0.97+p.r*0.05),rf);
      const bk=p.wet?mix('#d9c8a4','#c8b48e',p.r):mix('#e2cda4','#cfb488',p.r);
      for(let i=0;i<4;i++){const a=p.q[i],b=p.q[(i+1)%4],I=s=>[s[0]+(p.m[0]-s[0])*w/(p.cs*0.5),s[1]+(p.m[1]-s[1])*w/(p.rs*0.5)],A=I(a),B=I(b),yt=y+hh;
        face([[a[0],yt,a[1]],[b[0],yt,b[1]],[B[0],yt,B[1]],[A[0],yt,A[1]]],bk,rf);face([[A[0],yt,A[1]],[B[0],yt,B[1]],[B[0],y,B[1]],[A[0],y,A[1]]],mul(bk,0.74),[(a[0]+b[0])/2,y,(a[1]+b[1])/2]);face([[a[0],yt,a[1]],[b[0],yt,b[1]],[b[0],y-2.6,b[1]],[a[0],y-2.6,a[1]]],mul(bk,0.8),[p.m[0],y,p.m[1]]);}
      // 白く乾いた囲いには、かき集めた塩の山
      if(p.k>0.74){const n=2+Math.floor(R2()*4);for(let i=0;i<n;i++){const f=(i+0.5)/n-0.5,s=1.6+R2()*1.5,h=1.5+R2()*1.5,u=p.m[0]+Math.cos(p.an)*f*p.cs*0.75,v=p.m[1]+Math.sin(p.an)*f*p.cs*0.75,N=5;for(let k=0;k<N;k++){const a0=k/N*6.2832,a1=(k+1)/N*6.2832;face([[u+Math.cos(a0)*s,y,v+Math.sin(a0)*s],[u+Math.cos(a1)*s,y,v+Math.sin(a1)*s],[u,y+h,v]],mul('#fffdf6',k<2?0.82:0.98),[u,y,v]);}}}
      // ところどころに塩を入れる小屋
      else if(!p.wet&&p.r>0.965){obox(p.m[0],p.m[1],p.an,7,5,y-1,y+4,'#efe3c8','#b0664c');}}
    LS=F;}
  // ================= 塔から沈んでいく白い壁 → 残骸の列 → ケル =================
  LS=WH;
  {const P=kelSpl(CERS,5),n=P.length;let prev=null;const sec=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,p=P[i],w=p[3],m=s=>[CU-(p[0]+nx*s),p[1]+nz*s];return{l:m(w),r:m(-w),li:m(w-3.5),ri:m(-(w-3.5)),c:m(0),y:W+p[2],yb:W-4};};
    const v3=(q,y)=>[q[0],y,q[1]];
    for(let i=0;i<n;i++){const s=sec(i);if(prev){const a=prev,b=s;a.y=Math.max(a.y,W+0.35);b.y=Math.max(b.y,W+0.35);const ref=[a.c[0],Math.min(a.y,b.y)-70,a.c[1]],q=P[i][2],wet=clamp(q/9,0,1),col=mix(teal(a.c[0],a.c[1],-300),mix('#f2ead2','#e9dec2',(i%3)/2),clamp(0.5-0.28*(i-(n-9))/8,0.22,0.5)+0.5*wet);
        face([v3(a.l,a.y),v3(b.l,b.y),v3(b.r,b.y),v3(a.r,a.y)],i%5===0?mul(col,0.93):col,ref);
        if(a.y>W+0.5)for(const[e,f]of[['l',0.8],['r',0.66]])face([v3(a[e],a.yb),v3(b[e],b.yb),v3(b[e],b.y),v3(a[e],a.y)],mul('#dccba6',f*(0.97+R()*0.06)),[a.c[0],a.y-20,a.c[1]]);
        // 壁のふち（細い縁石）と、片側の歯のような欠け
        if(q>2&&q<240){for(const[e,g]of[['l','li'],['r','ri']]){const hh=e==='l'&&i%2?5+R()*5:2.2;face([v3(a[e],a.y+hh),v3(b[e],b.y+hh),v3(b[g],b.y+hh),v3(a[g],a.y+hh)],'#f2ead6',ref);face([v3(a[g],a.y),v3(b[g],b.y),v3(b[g],b.y+hh),v3(a[g],a.y+hh)],'#c9b690',[a[e][0],a.y,a[e][1]]);face([v3(a[e],a.y),v3(b[e],b.y),v3(b[e],b.y+hh),v3(a[e],a.y+hh)],'#d4c29c',[a.c[0],a.y,a.c[1]]);if(e==='l'&&R()<0.7)obox(a[g][0],a[g][1],R(),2.5+R()*3,3+R()*5,a.y-6,a.y+3+R()*7,'#8a5a48','#b08468');}}
        if(q>0.5&&i%4===0){const t=0.2+R()*0.6,pu=a.l[0]+(a.r[0]-a.l[0])*t,pv=a.l[1]+(a.r[1]-a.l[1])*t;obox(pu,pv,R(),5+R()*8,1.2,a.y-1,a.y+0.8,'#b09a7c');}}
      prev=s;}}
  const WR=kelSpl(KELWR,26);{under(WR,t=>[36-26*smooth01(t/0.09),0.2*(1-smooth01(t/0.085))]);
    const len=[0];for(let i=1;i<WR.length;i++)len.push(len[i-1]+Math.hypot(WR[i][0]-WR[i-1][0],WR[i][1]-WR[i-1][1]));const LT=len[len.length-1],at=s=>{let i=1;while(i<len.length-1&&len[i]<s)i++;const t=(s-len[i-1])/(len[i]-len[i-1]||1),a=WR[i-1],b=WR[i];return[CU-(a[0]+(b[0]-a[0])*t),a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],-(b[0]-a[0]))];};
    for(let s=70;s<LT-10;){const t=s/LT,wd=30-23*smooth01(t/0.4),gap=s<420?R()<0.72:fbm(s/210,7,2471,2)<-0.2,L=gap?20+R()*40:26+R()*46;const a=at(s),b=at(Math.min(LT,s+L)),nx=-Math.sin(a[2]),nz=Math.cos(a[2]);
      if(!gap){const oy=(1-smooth01(t/0.06))*-1.2,h0=W-1+oy+R()*1.2,h1=W-1+oy+R()*1.2,hh=2.2+R()*2.6+3*(1-smooth01(t/0.3))*R(),off=(R()-0.5)*wd*0.6,o3=off*0.3+(R()-0.5)*wd*0.7;
        beam([a[0]+nx*off,h0,a[1]+nz*off],[b[0]+nx*o3,h1-(R()<0.35?2.2:0),b[1]+nz*o3],wd*(0.22+R()*0.42),hh,ST[Math.floor(R()*3)]);
        if(R()<0.75){const o2=wd*(0.5+R()*0.35)*(R()<0.5?-1:1),s2=at(s+L*0.2),s3=at(Math.min(LT,s+L*(0.7+R()*0.5)));beam([s2[0]+nx*o2,W-0.8,s2[1]+nz*o2],[s3[0]+nx*o2*(0.6+R()*0.6),W-0.8+R(),s3[1]+nz*o2],2.2+R()*2.5,2+R()*2.5,ST[Math.floor(R()*3)]);}
        const np=1+Math.floor(R()*3);for(let k=0;k<np;k++){const p=at(Math.min(LT,s+R()*L)),o=(R()-0.5)*wd;obox(p[0]+nx*o,p[1]+nz*o,R()*3,2+R()*2.5,2+R()*2.5,W-1,W+5+R()*R()*18,mix('#f0e6cc','#d8c4a0',R()),null,[(R()-0.5)*4,(R()-0.5)*4,0.7]);}
        if(R()<0.22){const p=at(s+L*0.5),o=(R()-0.5)*wd*2.4;for(let k=0;k<6;k++)obox(p[0]+nx*o+(R()-0.5)*16,p[1]+nz*o+(R()-0.5)*16,R()*3,3+R()*7,3+R()*6,W-1,W+0.8+R()*2.6,mix('#e8dabc','#cdb892',R()));}}
      else for(let k=0;k<3;k++)if(R()<0.6){const p=at(s+L*R()),o=(R()-0.5)*wd*1.6;obox(p[0]+nx*o,p[1]+nz*o,R()*3,2+R()*5,2+R()*2,W-1,W+1+R()*R()*8,'#e6d8ba');}
      s+=L+(gap?0:2+R()*9);}}
  // ================= セレス：傾いた塔 =================
  {const H=660,N=33,LV=78,LU=30,hv=t=>78*(1-t)+29*t+30*Math.pow(1-t,5),hu=t=>56*(1-t)+24*t+16*Math.pow(1-t,4),ctr=t=>[CU+LU*t,LV*Math.pow(t,1.12)],y0=W-4;
    const ring=t=>{const[cu,cv]=ctr(t),a=hu(t),b=hv(t),ch=Math.min(a,b)*0.22;return[[-a,-b+ch],[-a,b-ch],[-a+ch,b],[a-ch,b],[a,b-ch],[a,-b+ch],[a-ch,-b],[-a+ch,-b]].map(([p,q])=>[cu+p,y0+H*t,cv+q]);};
    for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,A=ring(t0),B=ring(t1),ref=ctr((t0+t1)/2),rf=[ref[0],y0+H*(t0+t1)/2,ref[1]];
      for(let k=0;k<8;k++){const j=(k+1)%8;let cc=k===0?mix('#f2ead0','#e9dfc2',i%2):k<3?'#cdbd98':k===7?'#e4d8b8':'#b8a884';if(i%6===0)cc=mul(cc,0.86);else if(R()<0.12)cc=mul(cc,0.94);
        const n=k===0||k===4?5:1;for(let m=0;m<n;m++){const L=(a,b,f)=>a.map((q,z)=>q+(b[z]-q)*f);face([L(A[k],A[j],m/n),L(A[k],A[j],(m+1)/n),L(B[k],B[j],(m+1)/n),L(B[k],B[j],m/n)],mul(cc,n>1?0.975+R()*0.04:1),rf);}}
      // 横の継ぎ目の出っぱりと、縦の列の小さな窓・さびた欠け
      if(i%6===0&&i>6){const g=ctr(t0);obox(g[0],g[1],0,hu(t0)*2+3,hv(t0)*2+3,y0+H*t0-1.6,y0+H*t0+1.6,'#c8b68e');}
      const fr=A[0][0]-0.6;if(i>12){for(let m=0;m<3;m++){const v=ref[1]+(m-1)*hv(t0)*0.5,y=y0+H*(t0+0.3/N);if(R()<0.75)face([[fr,y,v-1.6],[fr,y,v+1.6],[fr,y+6,v+1.6],[fr,y+6,v-1.6]],'#5a4436',[CU+60,y,v]);}
        if(R()<0.5){const v=ref[1]+(R()-0.5)*hv(t0)*1.5,y=y0+H*(t0+R()*0.5/N),w=2+R()*5,h=3+R()*9;face([[fr,y,v-w],[fr,y+1,v+w],[fr,y+h,v+w*0.7],[fr,y+h*0.8,v-w*0.8]],mix('#b08a68','#8a5a44',R()),[CU+60,y,v]);}}
      if(i>3){for(const e of[1,-1])if(R()<0.8)obox(ref[0]-hu(t0)*0.8,ref[1]+e*(hv(t0)+0.5),0,3+R()*4,3+R()*5,y0+H*t0,y0+H*t0+6+R()*9,e>0?'#8a6450':'#cdb892');}} // ふちの欠け
    {const T=ring(1),g=ctr(1);face(T,'#cbbb98',[g[0],y0+H-60,g[1]]);for(let k=0;k<26;k++){const a=k/26*6.2832,u=g[0]+clamp(Math.cos(a)*1.5,-1,1)*(hu(1)-3),v=g[1]+clamp(Math.sin(a)*1.5,-1,1)*(hv(1)-3);if(R()<0.8)obox(u,v,0,6,6,y0+H-2,y0+H+2+R()*9,'#e6dabc');}
      for(let k=0;k<3;k++)obox(g[0]+(R()-0.5)*18,g[1]+(R()-0.5)*26,0,1.2,1.2,y0+H,y0+H+14+R()*18,'#8a7a64');}
    // 右の控えの板（暗いすき間をはさんで立つ）と、左の三角の控え
    {const wb=34,HB=370,q=(t,s)=>{const g=ctr(t*HB/H),b=hv(t*HB/H);return g[1]+b+(1-t)*34+4+(s>0?wb*(1-t*0.55)+14*(1-t):0);},M=14;for(let i=0;i<M;i++){const t0=i/M,t1=(i+1)/M,y=t=>y0+HB*t,u0=CU-44+26*t0,u1=CU-44+26*t1,d=50,rf=[CU,y(t0)+10,(q(t0,0)+q(t0,1))/2],cc=mix('#c2b48c','#aa9c78',R());
        face([[u0,y(t0),q(t0,0)],[u0,y(t0),q(t0,1)],[u1,y(t1),q(t1,1)],[u1,y(t1),q(t1,0)]],i%4===0?mul(cc,0.85):cc,rf);face([[u0,y(t0),q(t0,1)],[u0+d,y(t0),q(t0,1)],[u1+d,y(t1),q(t1,1)],[u1,y(t1),q(t1,1)]],mul(cc,0.72),rf);face([[u0,y(t0),q(t0,0)],[u0+d,y(t0),q(t0,0)],[u1+d,y(t1),q(t1,0)],[u1,y(t1),q(t1,0)]],'#4a3c30',rf);face([[u0+d,y(t0),q(t0,0)],[u0+d,y(t0),q(t0,1)],[u1+d,y(t1),q(t1,1)],[u1+d,y(t1),q(t1,0)]],mul(cc,0.6),rf);
        if(i%2)beam([u0+8,y(t0),q(t0,0)-12],[u0+8,y(t0)+2,q(t0,0)+3],3,3,'#6a5240');
        const gA=ctr(t0*HB/H),gB=ctr(t1*HB/H);face([[CU-8,y(t0),gA[1]+hv(t0*HB/H)-3],[CU-8,y(t0),q(t0,0)+2],[CU-8,y(t1),q(t1,0)+2],[CU-8,y(t1),gB[1]+hv(t1*HB/H)-3]],'#3a2e26',[CU+80,y(t0),q(t0,0)]);}
      const yt=y0+HB,g=q(1,0),g2=q(1,1);face([[CU-18,yt,g],[CU-18,yt,g2],[CU+32,yt,g2],[CU+32,yt,g]],'#b8a880',[CU,yt-60,g]);}
    {const M=10,HB=300,f=t=>{const h=t*HB/H,g=ctr(h);return[g[1]-hv(h)+3,g[1]-hv(h)-44*Math.pow(1-t,1.3)];};for(let i=0;i<M;i++){const t0=i/M,t1=(i+1)/M,a=f(t0),b=f(t1),y=t=>y0+HB*t,rf=[CU-12,y(t0)+8,(a[0]+a[1])/2+2],cc=mix('#e2d6b4','#d2c29c',R());for(const u of[CU-34,CU+10])face([[u,y(t0),a[0]],[u,y(t0),a[1]],[u,y(t1),b[1]],[u,y(t1),b[0]]],cc,rf);face([[CU-34,y(t0),a[1]],[CU+10,y(t0),a[1]],[CU+10,y(t1),b[1]],[CU-34,y(t1),b[1]]],mul(cc,0.9),rf);}}}
  // ================= セレス：迷路のような廃墟の島 =================
  const RC=['#e8cdb0','#dfbb9a','#ecd8bf','#d2a685','#e2c0a0'];
  const onStrip=(u,v)=>{const q=CU-u;if(q<6||q>700)return false;for(let i=1;i<CERS.length;i++)if(q<=CERS[i][0]){const a=CERS[i-1],b=CERS[i],t=(q-a[0])/(b[0]-a[0]);return Math.abs(v-a[1]-(b[1]-a[1])*t)<a[3]+6;}return false;};
  for(let u=CU-430;u<CU+430;u+=10.5)for(let v=-820;v<820;v+=10.5){const uu=u+(R()-0.5)*4,vv=v+(R()-0.5)*4,sd=-kelIsl(uu,vv),r=R(),r2=R();if(sd<-3||r>0.9)continue;if(kelLane(uu,vv)||onStrip(uu,vv))continue;const q=uu-CU;if(Math.abs(q)<66&&vv>-125&&vv<165)continue;
      if(q>120&&kelFord(uu,vv)<22)continue;
      const cen=1-Math.hypot(q/SLZ.IU,vv/SLZ.IV),y0=Math.max(W-2,gh(uu,vv)-1.5),tall=6+R()*9+cen*9*R(),col=mul(RC[Math.floor(R()*5)],0.92+R()*0.12);
      if(r2<0.34)obox(uu,vv,0,2.2+R()*1.4,9+R()*16,y0,y0+tall,col,mul(col,1.08));else if(r2<0.68)obox(uu,vv,0,9+R()*16,2.2+R()*1.4,y0,y0+tall,col,mul(col,1.08));
      else if(r2<0.93)obox(uu,vv,0,5+R()*5,5+R()*5,y0,y0+tall*0.8,col,mix('#a06a54','#86503f',R()));
      else obox(uu,vv,0,3+R()*2,3+R()*2,y0,y0+18+R()*R()*52,mul(col,1.04),null,[(R()-0.5)*3,(R()-0.5)*3,0.5]);}
  // ================= 水から出た格子の梁と柱 =================
  LS=WH;
  const post=(u,v,h,w)=>obox(u,v,0,w,w,W-1,W+h,mix('#f4ead2','#e0cca8',R()),null,[(R()-0.5)*h*0.12,(R()-0.5)*h*0.12,0.75]);
  const bar=(u,v,du,dv)=>{const L=Math.hypot(du,dv),n=Math.max(1,Math.round(L/34));for(let k=0;k<n;k++){if(R()<0.13)continue;const a=k/n,b=(k+1)/n,y=W+0.6+R()*1.1;beam([u+du*a,y,v+dv*a],[u+du*b,y+(R()-0.5)*0.9,v+dv*b],2.6+R()*1.6,2.4+R()*1.8,ST[Math.floor(R()*3)]);}
      for(let k=0;k<=n;k++)if(R()<0.72)post(u+du*k/n,v+dv*k/n,6+R()*R()*22,2.6+R()*1.8);};
  const lat=(q,v,nu,nv,su,sv)=>{const u=CU-q;for(let i=0;i<nu;i++)if(R()<0.85){const a=Math.floor(R()*nv*0.35),b=nv-Math.floor(R()*nv*0.35);bar(u-i*su,v+a*sv,0,(b-a)*sv);}for(let j=0;j<=nv;j++)if(R()<0.6){const a=Math.floor(R()*nu*0.5),b=Math.max(a+1,nu-Math.floor(R()*nu*0.5));bar(u-a*su,v+j*sv,-(b-a)*su,0);}};
  for(const[q,v,a,b,s,t]of[[300,-330,3,6,44,52],[330,120,3,7,48,48],[520,-560,3,8,46,50],[560,-240,2,7,50,46],[560,190,2,7,44,55],[640,430,4,4,50,42],[420,560,3,5,46,50],[760,160,2,5,48,44],[180,-760,4,4,52,46],[120,640,4,5,48,40],[-40,-800,3,5,60,48],[-120,650,3,5,60,46],[-330,-420,2,6,50,50],[-340,220,2,6,50,46],[300,820,3,4,50,52],[700,-420,2,4,50,52]])lat(q,v,a,b,s,t);
  for(let k=0;k<95;k++){const a=R()*6.2832,d=1.25+Math.pow(R(),1.4)*1.5,u=CU+Math.cos(a)*SLZ.IU*d*1.35,v=Math.sin(a)*SLZ.IV*d;if(kelSD(u,v)>-25||kelFord(u,v)<30)continue;post(u,v,8+R()*R()*30,3+R()*3);if(R()<0.35)bar(u,v,R()<0.5?18+R()*30:0,18+R()*30);if(R()<0.5)obox(u+6*(R()-0.5),v+6*(R()-0.5),R(),7,5,W-1,W+1.6,'#d8c6a4');}
  // 浅瀬（明るい水の色）と、目印のくい
  {const b=SLZ.LU+kelRad(0)+40,P=[];for(let u=CU+SLZ.IU*0.7;u<b;u+=24)P.push(u);for(let i=0;i+1<P.length;i++){const a=P[i],d=P[i+1],m=(a+d)/2;if(kelSD(m,kelFordV(m))>-4)continue;face([[a,W+0.3,kelFordV(a)-24],[d,W+0.3,kelFordV(d)-24],[d,W+0.3,kelFordV(d)+24],[a,W+0.3,kelFordV(a)+24]],mix('#9cc4d4','#8ab6cc',R()),[a,W-60,kelFordV(a)]);
      if(i%2===0)for(const s of[-1,1])obox(a,kelFordV(a)+s*31,0,1.6,1.6,W-2,W+6.5,'#e8dcc0','#b8503e');}}
  // ================= ケル：桟橋・小島・防波堤 =================
  const arm=(P,w,h,pk)=>{const S=kelSpl(P,8);for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1];beam([a[0],W-1,a[1]],[b[0],W-1,b[1]],w*(0.85+R()*0.3),h+1+R()*0.5,mix('#f0e8d4','#dccfb2',R()));if(R()<pk){const s=R()<0.5?-1:1;obox(a[0]+(R()-0.5)*w,a[1]+s*w*0.4,R(),2+R()*4,2+R()*4,W,W+h+2+R()*R()*9,mix('#f0e8d4','#d4c2a0',R()));}}};
  arm([[585,-190],[680,-165],[780,-120],[880,-60],[985,-20]],9,3.4,0.75);arm([[880,-60],[850,-10],[800,10]],6,2.6,0.5);arm([[790,-115],[830,-165]],6,2.6,0.4);
  for(const[u,v]of[[985,-20],[900,-52],[730,-146]])obox(u,v,0.3,15,13,W-1,W+6,'#efe6d0');
  arm([[225,470],[330,505],[430,530]],7,2.6,0.4);arm([[240,330],[350,400],[420,470],[460,505]],4.5,2,0.35);arm([[560,540],[700,470],[720,380],[660,330]],5,2,0.5);arm([[600,600],[520,690],[380,700],[240,640]],5,2,0.45);arm([[470,620],[440,720],[500,790]],4.5,2,0.4);
  arm([[200,800],[330,790],[470,735],[560,750]],8,2.8,0.5);arm([[560,960],[690,930],[740,850],[700,780]],8,2.8,0.55);arm([[560,960],[700,1010],[790,1080]],8,3,0.6);arm([[690,1340],[820,1320],[900,1380]],8,2.8,0.5);arm([[250,1120],[420,1130],[560,1190]],7,2.6,0.4);arm([[820,1800],[960,1820],[1080,1900]],7,2.6,0.5);
  // 小島の上の白い台と残骸
  for(let k=0;k<34;k++){const a=R()*6.28,d=Math.sqrt(R())*62,u=525+Math.cos(a)*d*1.2,v=567+Math.sin(a)*d;if(kelSD(u,v)<6)continue;obox(u,v,R()*0.4,5+R()*10,4+R()*8,gh(u,v)-1,gh(u,v)+1.5+R()*R()*9,mix('#f2ead6','#dccbaa',R()));}
  LS=F;
  // 小舟
  for(let k=0;k<900;k++){const u=100+R()*1000,v=-420+R()*1900,sd=kelSD(u,v);if(sd>-9||sd<-60||R()<0.7||kelPans().some(p=>p.wet&&Math.hypot(u-p.m[0],v-p.m[1])<24))continue;const a=R()*6.28,L=6+R()*7;obox(u,v,a,L,2.4,W-0.3,W+1.2,R()<0.6?'#f2ece0':['#b8503e','#3a7aa8','#d8a040'][Math.floor(R()*3)],'#8a6a4a');if(R()<0.4)obox(u,v,a,0.3,0.3,W,W+7,'#6a5440');}
  // 大通り（街の中の明るい道）と、まるい交差路・まん中の広場
  {const road=(P,hw)=>{const S=kelSpl(P,8);for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L*hw,nz=dx/L*hw,y=p=>Math.max(gh(p[0],p[1]),gh(p[0]+nx,p[1]+nz),gh(p[0]-nx,p[1]-nz))+0.25;face([[a[0]+nx,y(a),a[1]+nz],[b[0]+nx,y(b),b[1]+nz],[b[0]-nx,y(b),b[1]-nz],[a[0]-nx,y(a),a[1]-nz]],mix('#f2e8d2','#e8dcc2',R()),[a[0],-900,a[1]]);}};
    for(const L of KELA)road(L,6);const C=[];for(let k=0;k<=12;k++)C.push([165+Math.cos(k/12*6.2832)*52,-325+Math.sin(k/12*6.2832)*52]);road(C,5);
    const n=26,y=gh(0,0)+0.3;face(Array.from({length:n},(_,i)=>[Math.cos(i/n*6.2832)*36,y,Math.sin(i/n*6.2832)*36]),'#e6dabe',[0,-900,0]);}
  // ---- 高い細い塔（四角い石の塔。先へ細く、段の帯） ----
  LS=WH;  {const tu=560,tv=-205,y=gh(tu,tv)-2;obox(tu,tv,0.2,34,34,y,y+7,'#dccbaa');obox(tu,tv,0.2,26,26,y+7,y+15,'#e8dabc');let yy=y+15,w=17;for(let k=0;k<9;k++){const h=12.5,w1=w*0.9;obox(tu,tv,0.2,w,w,yy,yy+h,k%2?'#f0e4c8':'#e6d8ba',null,[0,0,w1/w]);if(k%2===0)obox(tu,tv,0.2,w1+1.6,w1+1.6,yy+h-1,yy+h+0.6,'#cbb892');
      for(const s of[-1,1])obox(tu-Math.cos(0.2)*w*0.49,tv+s*w*0.18,0.2,0.6,1.3,yy+4,yy+8,'#4a3a30');yy+=h;w=w1;}obox(tu,tv,0.2,w,w,yy,yy+16,'#f4ead2',null,[0,0,0.12]);}
  // ---- 家（白・クリーム色の四角い家。屋上の囲い・小屋、四方に暗い窓） ----
  hsBegin(c);{const KY=Math.atan2(SKL.A[1],SKL.A[0]),KA=['#3f86a8','#4fa0a0','#c8503e','#d8b24c','#6a86a0'];
  for(const[u,v,d,w,an,y0,y1,cc,r1,r2]of SKL.HS){const p=kelW(u,0,v),e=(r2*517.3)%1,tn=e<0.6?0:e<0.75?1:e<0.9?3:2;hsSeat(c,'kel',p[0],p[2],KY+an+tn*Math.PI/2,tn%2?w:d,tn%2?d:w,Math.max(3.4,y1-y0-2.2),cc,KA[Math.floor(r1*KA.length)],r2);}}
  LS=F;
  // ---- 街の緑（低い木と茂み） ----
  for(let k=0;k<5200;k++){const u=-560+R()*1200,v=-480+R()*1700;const g=fbm(u/70,v/70,2453,2),sd=kelSD(u,v);if(sd<18)continue;const tw=kelTown(u,v),inG=(g>0.5&&tw>0.2)||Math.hypot(u-165,v+325)<42;if(!inG&&!(R()<0.06&&tw>0.05))continue;if(SKL.occ.has(Math.floor(u/6)+','+Math.floor(v/6))||kelAve(u,v)<9)continue;const w2=kelW(u,0,v);if(roadDist(w2[0],w2[2])<22)continue;
    const e=R(),k=inG?(e<0.24?2:e<0.36?3:e<0.46?1:e<0.9?4:6):(e<0.3?4:6);hsTree(c,k,w2[0],w2[2],k===4||k===6?0.8+R()*0.8:0.6+R()*0.5,R());}
  hsEnd(c);
  // ================= 世界の向きに回して、形に分ける =================
  const A=SKL.A,B=SKL.B,T=f=>{f.v=f.v.map(p=>kelW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=kelW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  F.forEach(T);EMF.forEach(T);WH.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(F);chunk(WH,{sun:1});chunk(EMF,{em:1,glow:0.3});SKL.tris=F.concat(EMF,WH).reduce((s,f)=>s+f.v.length-2,0);SKL.nh=SKL.HS.length;return Q;}
// 霧の先の影（セレスの傾いた塔と控え・廃墟の島、ケルの細い塔。約30kmまで）
function kelSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(!SKL.c||SKL.W==null)return;const g=SKL.c;if(kelFd(wx,wz)<=(g.far||0)-30)return;
  const pr=(u,y,v)=>{const p=kelW(u,0,v),ddx=p[0]-wx,ddz=p[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(SKL.W+y,qz)];};
  const draw=(P,col)=>{const q=P.map(p=>pr(p[0],p[1],p[2]));if(q.some(p=>!p))return;c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();};
  const o=kelW(SLZ.CU,0,0),dd=Math.hypot(o[0]-wx,o[2]-wz),m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m));if(dd>30000)return;
  const su=rx*SKL.A[0]+rz*SKL.A[1],sv=rx*SKL.B[0]+rz*SKL.B[1],dv=Math.abs(sv),hb=95*dv+65*(1-dv),ht=30*dv+24*(1-dv),CU=SLZ.CU,P=(w,y,u,v)=>[CU+u+su*w,y,v+sv*w]; // 画面の横の向きに幅を取る
  if(dv>0.3)draw([[CU,-5,95],[CU,-5,190],[CU+17,366,126],[CU+17,366,104]],cl(150,138,110)); // 右の控え
  draw([P(-hb-18,-5,0,0),P(hb+6,-5,0,0),P(ht,656,30,78),P(-ht,656,30,78)],cl(226,216,190));
  {const w=SLZ.IV*dv+SLZ.IU*(1-dv),B=[];for(let i=-14;i<=14;i++)B.push(P(w*i/14*0.95,10+7*Math.sin(i*2.7)+5*Math.sin(i*5.1),0,0));draw([P(-w,-5,0,0),...B,P(w,-5,0,0)],cl(206,176,148));}
  draw([[560-su*9,5,-205-sv*9],[560,140,-205],[560+su*9,5,-205+sv*9]],cl(226,214,188));}

// ================= 南の検問所：昔の防壁の塔の列と機械の大門（作者の絵 IMG_1236 2026-12-19） =================
// 街の中の座標：原点は街の真ん中の広場。u＝防壁と大門の方（クレーターの中心の方）、v＝防壁に沿って（絵の右が＋）
function skpL(x,z){const c=SKP.c,dx=x-c.x,dz=z-c.z;return[dx*SKP.A[0]+dz*SKP.A[1],dx*SKP.B[0]+dz*SKP.B[1]];}
function skpW(u,y,v){const c=SKP.c;return[c.x+u*SKP.A[0]+v*SKP.B[0],y,c.z+u*SKP.A[1]+v*SKP.B[1]];}
function skpFrame(c){SKP.c=c;SKP.HS=null;const L=Math.hypot(CRT.cx-c.x,CRT.cz-c.z),a=(CRT.cx-c.x)/L,b=(CRT.cz-c.z)/L;SKP.A=[a,b];SKP.B=[-b,a];}
// 塔の半径（i＝塔の番号、t＝高さの割合、a＝向き。u の向きが0）。すそは大きく広がり、てっぺんは丸い
function skpR(i,t,a){const T=SKZ.T[i],s=T[1],k=1-t;let g=1;if(i===5)g=1-0.62*Math.max(0,-Math.sin(a));else if(i===4)g=1-0.6*Math.max(0,Math.sin(a));
  let r=0.74+0.62*k+2.0*Math.pow(k,8)*g;
  if(k>0.45){const n=fbm(Math.cos(a)*2.6+i*7,Math.sin(a)*2.6,2611,2),q=1-Math.abs(Math.sin(a*4.5+i*1.7+n*2.4));r+=Math.pow(k,4.5)*(q*0.75-0.1)*g;}
  if(t>0.77){const e=smooth01((t-0.77)/0.03);r+=e*(0.0+0.085*Math.pow(Math.abs(Math.cos(a*6+i)),0.6))-(t>0.87?0.03:0);}
  if(t>0.945)r*=Math.sqrt(Math.max(0.05,1-Math.pow((t-0.945)/0.055,2.6)*0.8));
  return s*(r+fbm(Math.cos(a)*3+i*5,t*9+Math.sin(a)*3,2613,2)*0.07);}
function skpRoads(){const c=SKP.c;if(!c)return;const G=SKZ.GV;
  for(let i=0;i<MAP.roads.length;i++){const rd=MAP.roads[i];if(!rd.length)continue;const q=rd[rd.length-1],e0=Math.hypot(rd[0][0]-c.x,rd[0][1]-c.z)<30,e1=Math.hypot(q[2]-c.x,q[3]-c.z)<30;if(!e0&&!e1)continue;
    const keep=rd.filter(s=>Math.hypot(s[0]-c.x,s[1]-c.z)>2500&&Math.hypot(s[2]-c.x,s[3]-c.z)>2500);if(!keep.length)continue;const j=e0?keep[0].slice(0,2):keep[keep.length-1].slice(2),l=skpL(j[0],j[1]);
    // 中心の側（ケル・ルーメ）へは大門をくぐり、ハルシャへは防壁の前を通る
    const P=l[0]>700?(l[1]>0?[[0,0],[190,120],[400,300],[560,G],[760,G],[960,G],[1180,G+60],[1430,620],[1560,1150],l]:[[0,0],[190,120],[400,300],[560,G],[760,G],[960,G],[1230,G-60],[1480,-150],[1640,-900],l]):[[0,0],[-70,-230],[-60,-560],[-210,-1000],[-300,-1600],l];
    const pts=[];for(let k=0;k<P.length-1;k++){const p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)];for(let s=0;s<12;s++){const t=s/12,f=n=>0.5*(2*p1[n]+(p2[n]-p0[n])*t+(2*p0[n]-5*p1[n]+4*p2[n]-p3[n])*t*t+(3*p1[n]-p0[n]-3*p2[n]+p3[n])*t*t*t),w=skpW(f(0),0,f(1));pts.push([w[0],w[2]]);}}pts.push(j);
    const seg=[];for(let k=0;k+1<pts.length;k++)seg.push([pts[k][0],pts[k][1],pts[k+1][0],pts[k+1][1]]);
    MAP.roads[i]=e0?seg.concat(keep):keep.concat(seg.reverse().map(s=>[s[2],s[3],s[0],s[1]]));}}
function skpInit(){const c=SKP.c;if(!c)return;SKP.W=c.h;c.far=2600;c.fa=6500;}
function skpNear(x,z){if(!SKP.c)return false;const l=skpL(x,z);return Math.abs(l[0]-100)<1800&&Math.abs(l[1]+50)<2280;}
// 岩・目印・資源の場所を置かない所（街・防壁・右の丘）
function skpKeep(x,z,m){if(!SKP.c)return false;const l=skpL(x,z);return l[0]>-900-m&&l[0]<1300+m&&l[1]>-1700-m&&l[1]<1650+m;}
function skpWallD(u,v){const a=SKZ.T[0][0],b=SKZ.T[5][0];return Math.hypot(u-SKZ.U,v<a?v-a:v>b?v-b:0);}
function skpGround(x,z,h){const c=SKP.c;if(!c||SKP.W==null)return h;const l=skpL(x,z),u=l[0],v=l[1];if(Math.abs(u)>2400||Math.abs(v)>2700)return h;
  const d=Math.max(Math.abs(u-100)/1500,Math.abs(v+50)/1900),k=1-smooth01((d-0.8)/0.4);if(k<=0)return h;
  const rd=roadDist(x,z),rk=smooth01((rd-16)/110),W=SKP.W;let t=W+fbm(x/90,z/90,2621,2)*2.4*smooth01((Math.hypot(u,v)-60)/200);
  // 手前の砂の尾根：丸い背が手前から街のふちへ扇のように伸び、間に細い溝
  const f=smooth01((-330-u)/420)*(1-smooth01((-1150-u)/500));if(f>0){const an=Math.atan2(v-120,-(u-250)),q=an*7.6+fbm(u/260,v/260,2623,2)*1.9,g=Math.pow(Math.abs(Math.cos(q*Math.PI/2)),0.75),g2=Math.abs(Math.sin(q*2.7+fbm(u/70,v/70,2625,2)*2));t+=f*rk*(64*g*(0.8+0.35*fbm(u/330,v/330,2627,2))+10*g2*g)*(0.4+0.6*smooth01((v+900)/900));}
  // 防壁のすそ：赤い土の盛り上がりと、左へ続く低い赤い丘
  const lane=0.02+0.98*smooth01((Math.abs(v-SKZ.GV)-58)/90),dw=skpWallD(u,v);if(dw<620){const s=Math.pow(1-Math.abs(Math.sin(v/62+fbm(u/120,v/120,2629,2)*2)),1.3);t+=(34+22*s)*Math.pow(1-dw/620,2)*lane*rk;}
  {const e=smooth01((-980-v)/500)*smooth01((2300+v)/500)*(1-smooth01(Math.abs(u-780)/620));if(e>0)t+=e*rk*(46+50*fbm(u/210,v/210,2631,3)+22*Math.abs(Math.sin(v/75+u/190)));}
  // 右の丘（上に古い機械の建物）
  {const H=SKZ.H,du=u-H[0],dv=v-H[1],r=Math.hypot(du,dv),a=Math.atan2(dv,du),n=H[2]*(1+0.14*Math.sin(a*3+1)+0.08*Math.sin(a*7));if(r<n){const q=clamp((n-r)/(n-105),0,1),gl=Math.abs(Math.sin(a*8+fbm(u/90,v/90,2633,2)*2));t+=H[3]*(Math.pow(q,1.35)-0.11*gl*Math.sin(q*Math.PI));}}
  return h+(t-h)*k;}
function skpSurf(x,z){if(!SKP.c||SKP.W==null)return -1;const l=skpL(x,z),u=l[0],v=l[1];if(Math.abs(u)>1400||v<-2000||v>1700)return -1;if(skpWallD(u,v)<330&&Math.abs(v-SKZ.GV)>70)return SURF_BIO.rock;const H=SKZ.H;if(Math.hypot(u-H[0],v-H[1])<H[2])return SURF_BIO.rock;return u<-330?1:0;}
// 街の濃さ（0＝外）：防壁の前に横長に広がる
function skpTown(u,v){const a=Math.hypot((u-150)/330,(v+60)/560),b=Math.hypot((u-120)/430,(v+260)/1000)+fbm(u/130,v/130,2641,2)*0.5;return Math.max(1-smooth01((a-0.45)/0.6),0.5*(1-smooth01((b-0.55)/0.6)));}
function skpHouses(){if(SKP.HS||!SKP.c)return;const R=rng(6601),HS=[],occ=new Set(),CL=['#fffaf0','#f8f2e4','#fffdf8','#efe4cc','#e4d4b6','#f6ecd8'];
  // 通りに面した家と裏庭（js/town-lots.js）。通りは8m＝車両も通れる幅。塀のある庭は車両では入れない
  const G=lotGrid([-330,600,-1250,760],1.42,33,30,170,2645),ok=(u,v)=>{if(Math.hypot(u,v)<48||skpFoot(u,v)||skpWallD(u,v)<230||skpGate(u,v,30))return false;const w=skpW(u,0,v);return roadDist(w[0],w[2])>=26;};
  const L=lotRows({c:SKP.c,w:(x,z)=>{const p=skpW(x,0,z);return[p[0],p[2]];},shut:1,R,rows:G.rows,map:G.map,lane:8.5,dep:[5,9],wid:[5,9.5],back:9,cross:62,alley:8,att:0.62,ok,keep:(u,v)=>{const e=skpTown(u,v);return e>0.03&&e*1.02>lotClump(u,v,52,2643)*0.95;}});
  const mark=(u,v,an,d,w)=>{const ca=Math.cos(an),sa=Math.sin(an);for(let a=-d/2;a<=d/2+0.1;a+=Math.max(1,Math.min(3,d/2)))for(let b=-w/2;b<=w/2+0.1;b+=Math.max(1,Math.min(3,w/2)))occ.add(Math.floor((u+a*ca-b*sa)/6)+','+Math.floor((v+a*sa+b*ca)/6));};
  for(const[u,v,an,d,w,r4]of L.H){const e=skpTown(u,v),q=skpW(u,0,v),hi=r4<0.035&&e>0.5,hh=hi?16+R()*20:3.2+Math.floor(r4*2.6)*2.9+R(),g=groundH(q[0],q[2])-SKP.c.h;HS.push([u,v,hi?Math.min(d,7):d,hi?Math.min(w,7):w,an,g-2.5,g+hh,CL[Math.floor(R()*CL.length)],R(),e]);mark(u,v,an,d-1,w-1);}
  SKP.YP=L.P;
  SKP.HS=HS;SKP.occ=occ;}
function skpFoot(u,v){const T=SKZ.T;for(let i=0;i<6;i++){const du=u-SKZ.U,dv=v-T[i][0],r=Math.hypot(du,dv);if(r<T[i][1]*3.8&&r<skpR(i,0,Math.atan2(dv,du))+6)return true;}return false;}
// 大門の柱の所（道の通る真ん中はあける）
function skpGate(u,v,m){return Math.abs(u-SKZ.U+10)<120+m&&v>180&&v<530&&Math.abs(v-SKZ.GV)>40;}
function skpHit(x,z){if(!SKP.c||SKP.W==null)return 0;const l=skpL(x,z),u=l[0],v=l[1];if(u<-400||u>1100||v<-1500||v>1200)return 0;
  if(Math.abs(u-SKZ.U)<420){if(skpGate(u,v,0))return 2;const T=SKZ.T;for(let i=0;i<6;i++){const du=u-SKZ.U,dv=v-T[i][0],r=Math.hypot(du,dv);if(r<T[i][1]*3.7&&Math.abs(v-SKZ.GV)>40&&r<skpR(i,0.025,Math.atan2(dv,du)))return 2;}if(v>T[0][0]&&v<T[4][0]&&Math.abs(u-SKZ.U)<60)return 2;}
  skpHouses();return SKP.occ.has(Math.floor(u/6)+','+Math.floor(v/6))?1:0;}
function skpOut(){if(!SKP.c||SKP.W==null||typeof VEH==='undefined'||!skpHit(VEH.x,VEH.z))return false;VEH.x=SKP.c.x;VEH.z=SKP.c.z;VEH.v=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function skpParts(c){skpHouses();const R=rng(6603),Y=c.h,Z=SKZ,U0=Z.U,F=[],GR=[],WH=[];let LS=GR;
  const hxa=a=>Array.isArray(a)?a:hx(a),mix=(a,b,t)=>lerp3(hxa(a),hxa(b),clamp(t,0,1)),mul=(a,k)=>hxa(a).map(v=>clamp(v*k,0,255)),pick=A=>A[Math.floor(R()*A.length)];
  const face=(v,col,ref)=>{LS.push(polyFace(v,col,ref));};
  const gh=(u,v)=>{const q=skpW(u,0,v);return groundH(q[0],q[2])-Y;};
  const obox=(u,v,an,d,w,y0,y1,col,top,ts)=>{const ca=Math.cos(an),sa=Math.sin(an),ref=[u,(y0+y1)/2,v],C=[[-d/2,-w/2],[d/2,-w/2],[d/2,w/2],[-d/2,w/2]],k=ts||1,B=C.map(([a,b])=>[u+a*ca-b*sa,y0,v+a*sa+b*ca]),T=C.map(([a,b])=>[u+(a*ca-b*sa)*k,y1,v+(a*sa+b*ca)*k]);
    for(let i=0;i<4;i++){const j=(i+1)%4;face([B[i],B[j],T[j],T[i]],col,ref);}face(T,top||mul(col,1.04),ref);};
  // ================= 地面 =================
  const landC=(u,v,y,sl)=>{const r=clamp(0.5+fbm(u/45,v/45,2651,2)*0.9+(R()-0.5)*0.14,0,1),dw=skpWallD(u,v),H=Z.H,dh=Math.hypot(u-H[0],v-H[1]);let k=mix('#eccb86','#dfae66',r);if(u<-350)k=mix(k,mix('#eec684','#d89c5c',r),0.6);
    const n=fbm(u/170,v/170,2653,2);let red=Math.max(1-smooth01((dw-210)/300),1-smooth01((dh-H[2]*0.75)/120),smooth01((-1000-v)/350)*smooth01((u-250)/250));if(red>0)k=mix(k,mix('#b96e4c','#a45a46',r),red*0.85);if(u<-600)k=mix(k,'#c98758',clamp(n*1.2,0,0.5));
    const e=skpTown(u,v);if(e>0.3)k=mix(k,'#f0dfb8',0.5);{const w=skpW(u,0,v),g=gpAt(w[0],w[2]);if(g&&g[2]>4)k=mix(k,g[0],g[1]);}if((red>0.3&&red<0.9)&&fbm(u/38,v/38,2655,2)>0.4&&sl<0.6)k=mix(k,mix('#98a062','#b0ab6a',r),0.75);
    if(dh<H[2]&&dw>260){k=mix(k,'#d08a66',0.55);if(fbm(u/34,v/34,2657,2)>0.22)k=mix(k,'#8f9a5a',0.7);return mul(k,1.16+R()*0.06);}
    return mul(k,(1.04-0.34*smooth01((sl-0.22)/0.7))*(0.97+R()*0.06));};
  const grid=(U0_,U1,V0,V1,S,skip)=>{const NU=Math.round((U1-U0_)/S)+1,NV=Math.round((V1-V0)/S)+1,HG=new Float32Array(NU*NV);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)HG[i*NV+j]=gh(U0_+i*S,V0+j*S)-1.6;
    for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){const u=U0_+i*S,v=V0+j*S;if(skip&&skip(u+S/2,v+S/2))continue;const a=HG[i*NV+j],b=HG[(i+1)*NV+j],d=HG[(i+1)*NV+j+1],e=HG[i*NV+j+1],sl=Math.max(Math.abs(b-a),Math.abs(e-a),Math.abs(d-b),Math.abs(d-e))/S,col=landC(u+S/2,v+S/2,a,sl),rf=[u,-900,v];face([[u,a,v],[u+S,b,v],[u+S,d,v+S]],col,rf);face([[u,a,v],[u+S,d,v+S],[u,e,v+S]],mul(col,0.985),rf);}};
  const inA=(u,v)=>u>-1200&&u<1200&&v>-1600&&v<1600;grid(-1200,1200,-1600,1600,16);grid(-2100,2400,-3000,3000,60,inA);
  // ================= 塔 =================
  LS=F;const yB=-14,ring=(i,t,N)=>{const T=Z.T[i],o=[];for(let k=0;k<N;k++){const a=k/N*6.2832,r=skpR(i,t,a);o.push([U0+Math.cos(a)*r,yB+(T[2]-yB)*t,T[0]+Math.sin(a)*r]);}return o;};
  const tcol=(i,t,a)=>{const n=fbm(Math.cos(a)*4+i*3,t*14,2661,2),s=fbm(Math.sin(a)*3+i*9,t*3,2663,2);let k=mix('#a9634a','#8c4a3c',0.5+n*0.9);k=mix(k,'#c08258',clamp(s*1.3,0,0.45));{const b=fbm(t*46,i*11+Math.cos(a)*0.8,2665,2);if(b>0.12)k=mix(k,'#6a382e',clamp((b-0.12)*1.7,0,0.4));}k=mix(k,'#8d7a80',clamp(-Math.sin(a)*0.75-0.1,0,0.55)*(i<4?1:0.35)*(0.6+0.4*t));if(t>0.72)k=mix(k,i===5?'#cfa676':'#b08a72',0.35);if(t<0.1)k=mix('#d3a064',k,t/0.1);return k;};
  const gcol=(i,a)=>{const q=ring1(i,0.03,a),w=skpW(q[0],0,q[2]);return typeof ldCol==='function'?ldCol(w[0],w[2],surfAt(w[0],w[2]),0,1).map(v=>clamp(v*255,0,255)):hx('#d3a064');},ring1=(i,t,a)=>{const T=Z.T[i],r=skpR(i,t,a);return[U0+Math.cos(a)*r,yB+(T[2]-yB)*t,T[0]+Math.sin(a)*r];};
  for(let i=0;i<6;i++){const T=Z.T[i],N=i===0?36:i===5?84:68,M=i===0?32:54,H=T[2],GC=Array.from({length:N},(_,k)=>gcol(i,k/N*6.2832)),vc=(t,k)=>{const a=k/N*6.2832,c=t<0.1?tcol(i,0.1,a):tcol(i,t,a);return lerp3(GC[k],Array.isArray(c)?c:hx(c),smooth01((t-0.035)/0.16));},vv=(t,k)=>{const a=k/N*6.2832,e=0.05,d=0.006,p=ring1(i,t,a-e),q=ring1(i,t,a+e),b=ring1(i,Math.max(0,t-d),a),u=ring1(i,Math.min(1,t+d),a),x=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],y=[u[0]-b[0],u[1]-b[1],u[2]-b[2]];let n=[y[1]*x[2]-y[2]*x[1],y[2]*x[0]-y[0]*x[2],y[0]*x[1]-y[1]*x[0]];if(n[0]*Math.cos(a)+n[2]*Math.sin(a)<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1,sh=1+0.1*(fbm(k*0.9+i*31,t*60,2667,2)),c=vc(t,k);return[n[0]/l,n[1]/l,n[2]/l,clamp(c[0]*sh/255,0,1),clamp(c[1]*sh/255,0,1),clamp(c[2]*sh/255,0,1)];};let A=ring(i,0,N),tp=0,VA=A.map((_,k)=>vv(0,k));
    for(let m=1;m<=M;m++){const t=m<M*0.3?0.3*Math.pow(m/M/0.3,1.7):m<M-9?m/M:1-Math.pow((M-m)/9,1.6)*9/M,B=ring(i,t,N),VB=B.map((_,k)=>vv(t,k)),rf=[U0,yB+(H-yB)*(t+tp)/2,T[0]];for(let k=0;k<N;k++){const j=(k+1)%N,a=(k+0.5)/N*6.2832;face([A[k],A[j],B[j],B[k]],mul(tcol(i,(t+tp)/2,a),0.965+R()*0.07),rf);const f=F[F.length-1],m4=[[A[k],VA[k]],[A[j],VA[j]],[B[j],VB[j]],[B[k],VB[k]]];f.vn=f.v.map(p=>(m4.find(e=>e[0]===p||e[0][0]===p[0]&&e[0][1]===p[1]&&e[0][2]===p[2])||m4[0])[1]);}A=B;VA=VB;tp=t;}
    face(A,'#b98a68',[U0,0,T[0]]);
    const pt=(a,t,o)=>{const r=skpR(i,t,a)+o;return[U0+Math.cos(a)*r,yB+(H-yB)*t,T[0]+Math.sin(a)*r];};
    // 横の三日月のような刻み目（土の塔の肌）
    const n=i===0?110:430;for(let q=0;q<n;q++){const t=0.13+R()*0.8,a=R()*6.2832,w=(9+R()*30)/(T[1]*1.15),dt=(1.3+R()*1.8)/H,sg=(2+R()*3)/H,c0=mul(tcol(i,t,a),0.42+R()*0.16),P=[-1,0,1].map(s=>[pt(a+s*w/2,t-(s?0:sg),1.2),pt(a+s*w/2,t+(s?dt*0.2:dt),1.2)]);for(let s=0;s<2;s++)face([P[s][0],P[s+1][0],P[s+1][1],P[s][1]],c0,[U0,yB+(H-yB)*t,T[0]]);
      if(R()<0.35){const b=pt(a,t+dt*1.4,0.5);obox(b[0],b[2],a,5,w*T[1]*0.8,b[1],b[1]+1.8,mul(tcol(i,t,a),1.12));}}
    // 正面の青い丸い窓
    for(let q=0;q<(i===0?1:5);q++){const t=0.4+R()*0.42,a=Math.PI+(R()-0.5)*1.5,rr=2.6+R()*3,w=rr/(T[1]*1.1);for(const[f,o,cc]of[[1.45,1.3,'#6e4a40'],[1,1.9,q%2?'#4f6c8c':'#33414e']]){const P=[];for(let k=0;k<8;k++){const b=k/8*6.2832;P.push(pt(a+Math.cos(b)*w*f,t+Math.sin(b)*rr*1.5*f/H,o));}face(P,cc,[U0,yB+(H-yB)*t,T[0]]);}}
    // 頭の縦の切れ窓と、てっぺんの小さな突起
    for(let k=0;k<(i===0?6:18);k++){const a=(k+0.5)/18*6.2832+R()*0.1,t=0.76+R()*0.08,w=0.028+R()*0.02,h=(12+R()*24)/H;face([pt(a-w,t,1.4),pt(a+w,t,1.4),pt(a+w,t+h,1.6),pt(a-w,t+h,1.6)],'#4e342c',[U0,yB+(H-yB)*t,T[0]]);}
    if(i)for(let k=0;k<9;k++){const a=R()*6.28,r=T[1]*R()*0.55;obox(U0+Math.cos(a)*r,T[0]+Math.sin(a)*r,a,5+R()*9,5+R()*9,H-12,H-2+R()*7,'#b4957c');}if(i>2)for(let k=0;k<2;k++)obox(U0+(R()-0.5)*40,T[0]+(R()-0.5)*40,0,0.8,0.8,H-6,H+16+R()*16,'#4a4038');
  }
  // ================= 塔と塔の間の壁：横の棚の段と、下の丸い抜け穴 =================
  const web=(i,yb,hole)=>{const A=Z.T[i],B=Z.T[i+1],N=7,M=58,S=1.0,va=A[0],vb=B[0],vm=(va+A[1]+vb-B[1])/2,hA=A[2]*0.76,hB=B[2]*0.74,sag=hole?0.07*Math.min(A[2],B[2]):50,top=s=>hA+(hB-hA)*s-sag*4*s*(1-s)*(1.15-0.15*Math.cos(s*6.28)),yc=0.28*Math.min(A[2],B[2])+12,hb=66*Math.min(1,A[2]/520),ha=37*Math.min(1,A[1]/80);
    const P=(sd,f,k,e)=>{const s0=sd<0?0:1;const y0=yb+(top(0.5)-yb)*f,w=hole&&Math.abs(y0-yc)<hb?ha*Math.sqrt(1-Math.pow((y0-yc)/hb,2)):0,ed=vm+sd*w,v=(sd<0?va:vb)+(ed-(sd<0?va:vb))*k/N,s=(v-va)/(vb-va),y=yb+(top(s)-yb)*f;
      const z=smooth01((f-0.54)/0.05)*(1-smooth01((f-0.94)/0.05)),rb=Math.pow(Math.abs(Math.cos(y/37*Math.PI)),2.2),cv=1-Math.pow(Math.abs(s-0.5)*2,2)*0.2,th=((hole?17+13*smooth01((f-0.54)/0.05)+40*Math.pow(1-f,5):30)+z*(30*rb-15))*cv*(f>0.985?0.55:1);return[U0+e*th,y,v,z,rb];};
    for(const e of[-1,1])for(const sd of[-1,1])for(let m=0;m<M;m++)for(let k=0;k<N;k++){const f0=m/M,f1=(m+1)/M,q=[P(sd,f0,k,e),P(sd,f0,k+1,e),P(sd,f1,k+1,e),P(sd,f1,k,e)],g=q[0];let cc=mix('#b4694c','#99533f',R()*0.6);if(g[3]>0.5)cc=mix('#43291f',mix('#c07c58','#a9644a',R()*0.6),smooth01((g[4]-0.12)/0.35));face(q.map(p=>p.slice(0,3)),cc,[U0,(g[1]+q[2][1])/2,(g[2]+q[2][2])/2]);}
    for(let m=0;m<M;m++)for(const sd of[-1,1]){const f0=m/M,f1=(m+1)/M,a=P(sd,f0,N,-1),b=P(sd,f1,N,-1),d=P(sd,f1,N,1),g=P(sd,f0,N,1);if(Math.abs(a[2]-vm)+Math.abs(b[2]-vm)>0.2)face([a,b,d,g].map(p=>p.slice(0,3)),'#5e382c',[U0,yc,vm+sd*90]);}
    for(const sd of[-1,1])for(let k=0;k<N;k++)face([P(sd,1,k,-1),P(sd,1,k+1,-1),P(sd,1,k+1,1),P(sd,1,k,1)].map(p=>p.slice(0,3)),'#c8875f',[U0,0,vm]);
    // 下の抜け穴に渡した梁
    if(hole&&i>0)obox(U0-70,vm,0.1,4,70,yc-hb*0.7,yc-hb*0.7+4,'#d8c8a4');};
  for(let i=0;i<4;i++)web(i,-14,true);web(4,425,false);
  // ================= 機械の大門 =================
  const ibox=(u,v,an,d,w,y0,y1,col,top,ts)=>{obox(u,v,an,d*0.8,w+1.5,y0-0.9,y1+0.9,'#2c2320',null,ts);obox(u,v,an,d,w,y0,y1,col,top,ts);};
  const MC=['#d6c8a2','#c4b48a','#ab9d7c','#8f846f','#ddd0ac','#b89f70','#7d8488'],DK=['#4a3f38','#3a312c','#5a4c42','#2e2825'],RD=['#b83a2c','#a03028','#cc5238'];
  const pillar=(u,v,w,h,y0)=>{obox(u,v,0,w*0.8,w*0.8,y0,h,'#b3a484');let y=y0;while(y<h-6){const q=R(),dy=16+R()*52,k=0.9+R()*0.3;if(q<0.74){for(const s of[-1,1])for(const e of[-1,1])if(R()<0.9)ibox(u+e*w*0.36,v+s*w*0.28,0,w*(0.24+R()*0.2),w*(0.26+R()*0.16),y,Math.min(h,y+dy),pick(MC));}else obox(u,v,0,w*k,w*k,y,Math.min(h,y+5+R()*7),pick(MC));
      if(R()<0.4)obox(u-w*0.55,v+(R()-0.5)*w*0.7,0,3,4+R()*5,y+2,y+7+R()*8,pick(R()<0.6?RD:DK));if(R()<0.5)obox(u-w*0.52,v+(R()-0.5)*w*0.6,0,2,2+R()*2,y,y+dy*0.8,pick(DK));y+=dy*(0.55+R()*0.4);}
    for(let k=0;k<4;k++){const y1=y0+R()*h*0.5;obox(u-w*0.6+R()*w*1.2,v+(R()<0.5?-1:1)*w*0.58,0,1.8,1.8,y1,y1+60+R()*h*0.4,R()<0.4?pick(RD):pick(MC));}};
  const bb=-8,HG=418; // 門の高さ
  for(const u of[U0-92,U0+58]){pillar(u,222,40,HG,bb);pillar(u,300,30,HG,bb);pillar(u,414,32,HG,bb);pillar(u,486,42,HG,bb);}
  for(const v of[262,450])obox(U0-10,v,0,30,74,bb,HG,'#2a2320');for(const v of[178,532])obox(U0-8,v,0,60,62,bb,HG+20,'#332a25');
  for(const[v,sg]of[[205,1],[512,-1]])for(let k=0;k<110;k++){const y=bb+R()*(HG-20);obox(U0-115+R()*190,v+sg*R()*10,0,6+R()*22,8+R()*16,y,y+8+R()*50,pick(R()<0.45?DK:R()<0.25?RD:MC));}
  // 暗い奥の板に並ぶ細い管・棚・赤い箱
  for(const v of[262,450])for(const e of[-1,1])for(let k=0;k<90;k++){const y=bb+R()*(HG-30),a=R();obox(U0-10+e*(16+R()*16),v+(R()-0.5)*66,0,4+R()*8,a<0.5?2+R()*3:8+R()*16,y,y+(a<0.5?30+R()*90:3+R()*9),pick(R()<0.5?DK:R()<0.3?RD:MC));}
  // 通り道の両側に渡る足場
  for(let y=60;y<HG-20;y+=44+R()*16)for(const v of[262,450]){obox(U0-84,v,0,10,60,y,y+4,pick(MC));for(let k=0;k<5;k++)obox(U0-88,v-28+k*14,0,1,1,y+4,y+9,'#3a312c');}
  // 上の梁と、その上に積み重なる機械
  obox(U0-14,355,0,196,330,HG-6,HG+30,'#5d5348');
  for(let k=0;k<9;k++){const v=186+k*41;obox(U0-82,v,0,46,42,HG+10,HG+46+Math.max(0,v-380)*0.72,'#54463b');} // 積み重なった機械の芯（箱が浮かないように）
  for(let k=0;k<900;k++){const fr=R()<0.78,v=176+R()*370,w=4+R()*R()*17,y=HG-20+Math.floor(Math.pow(R(),1.25)*(64+Math.max(0,v-380)*0.75)/13)*13,h=R()<0.25?3+R()*3:9+R()*20,u=fr?U0-112-R()*10+(y-HG>40?(y-HG-40)*0.35:0):U0+86+R()*8;ibox(u,v,0,8+R()*12,h<7?w*2.4:w,y,y+h,pick(R()<0.09?RD:R()<0.17?DK:MC));}
  for(let k=0;k<70;k++){const v=200+R()*325,y=HG-24;obox(U0-118+R()*10,v,0,2.5,2.5,y-R()*R()*70,y+6,pick(DK));}
  for(let k=0;k<11;k++){const v=215+k*29;obox(U0-112,v,0,14,11,HG+26,HG+50+R()*24,'#4a3f38','#d9cca8');}
  // 大きな塔の上の半分をおおう機械の殻（縦長の箱とカプセル・赤い円）
  {const T=Z.T[5],H=T[2];for(let k=0;k<1300;k++){const hd=k>820,a=hd?R()*6.2832:2.15+R()*3.35,sd=hd?0:smooth01((a-3.3)/1.0),lo=hd?0.8:0.74-0.17*sd-0.05*Math.sin(a*5),t=lo+Math.pow(R(),0.9)*(0.965-lo),r=skpR(5,t,a),y=yB+(H-yB)*t,h=16+R()*46,w=8+R()*15,d=6+R()*10,cc=mix(pick(['#d8c69c','#ccb07c','#be9662','#a89a82','#c8905e','#8f948f','#dccda6']),'#b47a50',R()*0.35);
      const u=U0+Math.cos(a)*r,v=T[0]+Math.sin(a)*r;ibox(u,v,a,d,w,y-h/2,y+h/2,cc);obox(u,v,a,d*0.9,w*0.8,y+h/2,y+h/2+w*0.32,mul(cc,1.05),null,0.55);
      const fu=U0+Math.cos(a)*(r+d/2+0.5),fv=T[0]+Math.sin(a)*(r+d/2+0.5);if(R()<0.55)obox(fu,fv,a,1,w*(0.16+R()*0.2),y-h*0.35,y+h*(0.05+R()*0.3),pick(['#3c322c','#57606a','#4a3a30']));}
    for(let k=0;k<15;k++){const a=3.0+R()*2.1,t=0.58+R()*0.22,r=skpR(5,t,a)+13,y=yB+(H-yB)*t,s=6+R()*9;for(const[f,o,cc]of[[1,0,'#d8c8a0'],[0.72,1.2,k%3?'#b4302a':'#4a5a68'],[0.3,2.2,'#e8d8b0']]){const P=[];for(let q=0;q<10;q++){const b=q/10*6.2832,ds=Math.cos(b)*s*f;P.push([U0+Math.cos(a)*(r+o)-Math.sin(a)*ds,y+Math.sin(b)*s*f,T[0]+Math.sin(a)*(r+o)+Math.cos(a)*ds]);}face(P,cc,[U0,y,T[0]]);}}
    for(let k=0;k<60;k++){const a=3.6+R()*1.5,t=0.5+R()*0.2,r=skpR(5,t,a)+3,y=yB+(H-yB)*t;obox(U0+Math.cos(a)*r,T[0]+Math.sin(a)*r,a,7,2+R()*3,y-8-R()*12,y+14,pick(R()<0.3?RD:MC));}}
  // 門の足元の崩れた台と、白い卵形の部屋
  for(const[u,v,s]of[[U0-150,188,15],[U0-128,505,12],[U0-165,520,9]]){const g=gh(u,v);for(let k=0;k<3;k++)obox(u,v,0.3,s*(1.5-k*0.2),s*(1.5-k*0.2),g-3+k*s*0.7,g-3+(k+1)*s*0.7,mix('#e8dcc0','#c8b48e',k/3),null,0.86);}
  for(let k=0;k<130;k++){const v=180+R()*350,u=U0-125-R()*70;if(Math.abs(v-Z.GV)<48)continue;const g=gh(u,v);obox(u,v,R()*3,4+R()*11,4+R()*11,g-2,g+3+R()*R()*22,pick(R()<0.3?DK:MC));}
  // ================= 右の丘の上の古い機械の建物 =================
  {const H=Z.H,y0=gh(H[0],H[1])-4,BC=['#a8935e','#7b776a','#565552','#b8a168','#8e7a50','#4a545e'];let y=y0;const TR=[[104,18],[92,26],[84,24],[72,30],[62,26],[52,28],[41,24],[28,20]];
    TR.forEach(([r,h],q)=>{const N=26,P=s=>Array.from({length:N},(_,k)=>[H[0]+Math.cos(k/N*6.2832)*s,H[1]+Math.sin(k/N*6.2832)*s]),A=P(r),B=P(r*0.95);for(let k=0;k<N;k++){const j=(k+1)%N;face([[A[k][0],y,A[k][1]],[A[j][0],y,A[j][1]],[B[j][0],y+h,B[j][1]],[B[k][0],y+h,B[k][1]]],mul(BC[q%2?1:2],0.75+R()*0.1),[H[0],y,H[1]]);}face(B.map(p=>[p[0],y+h,p[1]]),'#9c9070',[H[0],y,H[1]]);
      const n=Math.round(r*0.55);for(let k=0;k<n;k++){const a=k/n*6.2832;obox(H[0]+Math.cos(a)*r,H[1]+Math.sin(a)*r,a,5,r*0.07+3,y+1,y+h*(0.7+R()*0.35),pick(BC));if(k%2)obox(H[0]+Math.cos(a+0.06)*(r+3),H[1]+Math.sin(a+0.06)*(r+3),a,1,2.2,y+h*0.25,y+h*0.7,R()<0.2?'#e8b860':'#2e2c2a');}y+=h;});
    obox(H[0],H[1],0,22,22,y,y+12,'#b8a674',null,0.5);for(let k=0;k<16;k++){const a=R()*6.28,r=R()<0.4?R()*30:70+R()*45,yy=r<40?y:y0;obox(H[0]+Math.cos(a)*r,H[1]+Math.sin(a)*r,0,1.8,1.8,yy,yy+(r<40?22:60)+R()*70,'#4c4640');}
    for(let k=0;k<26;k++){const a=k/26*6.2832+R()*0.2,r=112+R()*16,u=H[0]+Math.cos(a)*r,v=H[1]+Math.sin(a)*r,g=gh(u,v);obox(u,v,a,10+R()*12,10+R()*12,g-6,g+10+R()*26,pick(BC));}}
  // ================= 街：白い小さな家がぎっしり =================
  const camp=[];hsBegin(c);{const SY=Math.atan2(SKP.A[1],SKP.A[0]),SA=['#b84a34','#3f7f8a','#c89a3a','#7a8a50','#8a5a40'];
  for(const[u,v,d,w,an,y0,y1,cc,r2,e]of SKP.HS){const p=skpW(u,0,v),t=(r2*719.3)%1,tn=0,hi_=y1-y0>14,tall=hi_&&(r2*313.1)%1<0.3;if(hi_&&!tall){hsSeat(c,'skp',p[0],p[2],SY+an,d,w,3.4+((r2*97)%1<0.5?3.1:0),cc,SA[Math.floor(r2*SA.length)],r2,{fr:1});continue;}if(tall)hsSeat(c,'talt',p[0],p[2],SY+an,d,w,y1-y0-2.5,cc,SA[Math.floor(r2*SA.length)],r2,{fr:1});else hsSeat(c,'skp',p[0],p[2],SY+an+tn*Math.PI/2,tn%2?w:d,tn%2?d:w,Math.max(3.4,y1-y0-2.5),cc,SA[Math.floor(r2*SA.length)],r2,{fr:1});}
  for(const p of SKP.YP){const q=skpW(p[0],0,p[1]);if(p[3]==='yard'&&p[5]>0.9){hsTree(c,p[5]>0.95?2:4,q[0],q[2],0.7+R()*0.4,R());continue;}ydPut(c,ydRole('skp',p),q[0],q[2],SY+p[2],p[4],'#efe4cc',SA[Math.floor(p[5]*77)%SA.length],p[5]);}
  // 街の外がわの兵の天幕と隊商の宿営地
  for(let k=0;k<900;k++){const u=-620+R()*900,v=-900+R()*1800,tw=skpTown(u,v);if(tw>0.3||tw<0.02||skpWallD(u,v)<220)continue;const p=skpW(u,0,v);if(roadDist(p[0],p[2])<28||SKP.occ.has(Math.floor(u/6)+','+Math.floor(v/6)))continue;if(Math.abs(gh(u+5,v)-gh(u,v))>1.8||Math.abs(gh(u,v+5)-gh(u,v))>1.8||camp.some(t=>Math.hypot(t[0]-u,t[1]-v)<15))continue;camp.push([u,v]);if(camp.length>150)break;hsSeat(c,'skp_o',p[0],p[2],SY+0.2*Math.round(R()*3)+Math.floor(R()*4)*Math.PI/2,5+R()*2.5,6+R()*2.5,3.4,'#d8c49a',SA[Math.floor(R()*SA.length)],R());}}
  hsEnd(c);LS=WH;
  // 白い流れの跡と細い筋は、地面そのものに塗る（gpAt。板を重ねると浮くため）
  LS=F;
  // ---- 手前の砂の尾根に立つ古い石の柱と見張り小屋、岩 ----
  for(let k=0;k<20;k++){const u=-900+R()*900,v=-1300+R()*2300,w=skpW(u,0,v);if(roadDist(w[0],w[2])<24||skpTown(u,v)>0.35)continue;const g=gh(u,v),s=3+R()*4,h=9+R()*R()*28;obox(u,v,R(),s,s,g-3,g+h,mix('#d8c49a','#a8927a',R()),null,0.7);if(R()<0.5)obox(u+s,v+s,R(),s*1.2,s,g-2,g+h*0.4,'#c8b48c');}
  for(let k=0;k<360;k++){const u=-1100+R()*1500,v=-1500+R()*2900,w=skpW(u,0,v),s=1.2+R()*R()*5;if(roadDist(w[0],w[2])<14+s||SKP.occ.has(Math.floor(u/6)+','+Math.floor(v/6)))continue;const g=gh(u,v);obox(u,v,R()*3,s*1.6,s*1.3,g-1,g+s,mix('#c88e5c','#a8654a',R()),null,0.6);}
  // ================= 世界の向きに回して、形に分ける =================
  const A=SKP.A,B=SKP.B,T=f=>{f.v=f.v.map(p=>skpW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=skpW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  {const D=[-0.72,0.42,0.55];for(const f of F){const n=f.n,s=n[0]*D[0]+n[1]*D[1]+n[2]*D[2];f.c=f.c.map((v,i)=>clamp(v*(0.66+0.42*Math.max(0,s)+0.1*s)*(s<0.1?[0.96,0.98,1.1][i]:1),0,255));}}
  F.forEach(T);WH.forEach(T);GR.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(GR);chunk(F,{sun:1});chunk(WH,{sun:1});SKP.tris=F.concat(WH,GR).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 霧の先の影（塔の列・大門・丘の建物。約30kmまで）
function skpSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){const g=SKP.c;if(!g||SKP.W==null)return;const o=skpW(SKZ.U,0,-150),dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+(g.far||0)-30||dd>30000)return;
  const pr=p=>{const q=skpW(p[0],0,p[2]),ddx=q[0]-wx,ddz=q[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(SKP.W+p[1],qz)];};
  const draw=(P,col)=>{const q=P.map(pr);if(q.some(p=>!p))return;c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m)),su=rx*SKP.A[0]+rz*SKP.A[1],sv=rx*SKP.B[0]+rz*SKP.B[1],T=SKZ.T,U=SKZ.U;
  for(let i=0;i<4;i++){const a=T[i],b=T[i+1];draw([[U,90,a[0]],[U,a[2]*0.72,a[0]],[U,Math.min(a[2],b[2])*0.62,(a[0]+b[0])/2],[U,b[2]*0.7,b[0]],[U,90,b[0]]],cl(158,92,68));}
  draw([[U,418,T[4][0]],[U,450,T[4][0]],[U,480,T[5][0]],[U,418,T[5][0]]],cl(150,132,104));for(const v of[255,455])draw([[U,-5,v-34],[U,430,v-34],[U,430,v+34],[U,-5,v+34]],cl(96,82,70));
  for(const t of T){const s=t[1],H=t[2],P=(w,y)=>[U+su*w*s,y,t[0]+sv*w*s],E=[[2.3,-8],[1.7,H*0.08],[1.38,H*0.22],[1.2,H*0.45],[1.1,H*0.72],[1.12,H*0.88],[0.8,H*0.97],[0.35,H]];draw([...E.map(([w,y])=>P(-w,y)),...E.slice().reverse().map(([w,y])=>P(w,y))],cl(172,108,82));const ct=v=>v*0.82;/* 日の当たる側と陰の側、すその溝、横の筋 */draw([...E.map(([w,y])=>P(w*0.3,y)),...E.slice().reverse().map(([w,y])=>P(w,y))],cl(ct(160),ct(98),ct(76)));for(const q of[-0.72,-0.38,0.05,0.52]){const a=q,b=q+0.09;draw([P(a*2.3,-8),P(a*1.38,H*0.22),P(a*1.12,H*0.8),P(b*1.12,H*0.8),P(b*1.38,H*0.22),P(b*2.3,-8)],cl(124,74,58));}for(const y of[0.3,0.43,0.55,0.66,0.77,0.88]){const w=y<0.45?1.2:1.1;draw([P(-w,H*y),P(w,H*y),P(w,H*(y+0.014)),P(-w,H*(y+0.014))],cl(138,84,64));}}
  {const h=SKZ.H,P=(w,y)=>[h[0]+su*w,y,h[1]+sv*w];draw([P(-330,-5),P(-100,h[3]),P(100,h[3]),P(330,-5)],cl(160,104,78));draw([P(-100,h[3]),P(-60,h[3]+110),P(-25,h[3]+195),P(25,h[3]+195),P(60,h[3]+110),P(100,h[3])],cl(128,118,94));}}

// ================= 墜落した宇宙船〈ヴェガ〉：地面に座礁し、内側から青い光がもれる船（作者の絵 IMG_1237 2026-12-19） =================
// 遺跡の中の座標：原点は遺跡の真ん中（船の手前の空き地）。u＝クレーターの中心の方（船は奥）、v＝絵の右が＋、y＝地面から
SURF.push({name:'焼けた黒土',spd:0.85,col:[106,74,56]});
const VGSURF=SURF.length-1;SURF.push({name:'青く照らされた地面',spd:0.85,col:[62,78,118]},{name:'炉の青い光の中',spd:0.8,col:[44,112,196]},{name:'黄土の砂丘',spd:0.7,col:[152,112,70]});
function vgaFrame(s){const L=Math.hypot(CRT.cx-s.x,CRT.cz-s.z),a=(CRT.cx-s.x)/L,b=(CRT.cz-s.z)/L;VGA.A=[a,b];VGA.B=[-b,a];VGA.s=s;VGA.W=s.h;
  VGA.c={name:s.name,x:s.x,z:s.z,h:s.h,r:500,far:2600,fa:5200,vega:1,own:1};MAP.draws=(MAP.draws||MAP.cities).concat([VGA.c]);}
function vgaL(x,z){const dx=x-VGA.s.x,dz=z-VGA.s.z;return[dx*VGA.A[0]+dz*VGA.A[1],dx*VGA.B[0]+dz*VGA.B[1]];}
function vgaW(u,y,v){return[VGA.s.x+u*VGA.A[0]+v*VGA.B[0],y,VGA.s.z+u*VGA.A[1]+v*VGA.B[1]];}
function vgaKeep(x,z,m){return !!VGA.s&&Math.hypot(x-VGA.s.x,z-VGA.s.z)<900+m;}
// 船の軸と太さ（s＝0が地面に埋まった端、1が空を向いた先）。a＝まわりの角度（0が手前、90°が上）
const VGR=[[0,0.5],[0.06,0.72],[0.15,0.87],[0.3,0.98],[0.45,1],[0.65,0.95],[0.8,0.8],[0.91,0.6],[0.96,0.45],[0.985,0.3],[1,0.08]];
function vgaR(s){let k=0;while(k<VGR.length-2&&VGR[k+1][0]<s)k++;const a=VGR[k],b=VGR[k+1];return VGZ.R*(a[1]+(b[1]-a[1])*clamp((s-a[0])/(b[0]-a[0]),0,1));}
function vgaC(s){return[150+s*110,-52+s*VGZ.L*VGZ.SN,-370+s*VGZ.L*VGZ.CS];}
function vgaP(s,a,k,dn){const c=vgaC(s),r=vgaR(s)*(k==null?1:k),n=Math.sin(a)*r+(dn||0);return[c[0]-Math.cos(a)*r,c[1]+n*VGZ.CS,c[2]-n*VGZ.SN];}
// 裂け目の上のふちと下のふち（角度）。地面の近くは大きく口を開ける
function vgaE(s,up){const j=fbm(s*34,up?3:9,2711,2)*0.2+fbm(s*90,up?5:11,2713,2)*0.07,m=Math.exp(-Math.pow((s-0.2)/0.075,2));const w=smooth01((s-0.3)/0.12)*(1-smooth01((s-0.9)/0.08));return up?-0.14+j*1.25+m*0.6-0.08*s:-0.42+j-m*0.6-w*0.13-0.07*Math.sin(s*9);}
function vgaObs(){const O=[];for(let s=0;s<0.45;s+=0.025){const c=vgaC(s),r=vgaR(s),q=c[1]-16;if(q>0&&q>r*0.86)continue;const h=q>0?Math.sqrt(Math.max(0,r*r-q*q/0.75)):r,w=vgaW(c[0],0,c[2]);if(h>6)O.push({x:w[0],z:w[2],r:h});}
  for(const[u,v,r]of[[225,-285,42],[...VGZ.LEG,9],[40,120,15],[70,215,15],[-40,70,13],[-25,-330,13],[130,330,15]]){const w=vgaW(u,0,v);O.push({x:w[0],z:w[2],r});}
  vgaRuins();for(const b of VGA.RB)if(b[6]>3.5){const w=vgaW(b[0],0,b[1]);O.push({x:w[0],z:w[2],r:Math.max(b[2],b[3])*0.5});}
  for(const b of VGA.SL)for(let t=0;t<=1;t+=0.2){const w=vgaW(b[0]+(b[3]-b[0])*t,0,b[2]+(b[5]-b[2])*t);O.push({x:w[0],z:w[2],r:b[6]*0.5+2});}return O;}
function vgaGround(x,z,h){if(VGA.W==null)return h;const l=vgaL(x,z),u=l[0],v=l[1],d=Math.hypot(u,v);if(d>1300)return h;const k=1-smooth01((d-850)/450);let t=VGA.W+fbm(x/110,z/110,2721,2)*3.2*smooth01((d-40)/160);
  // 手前の砂の丘
  const f=smooth01((-330-u)/160)*(1-smooth01((-900-u)/250)),n=fbm(u/190,v/230,2723,3);t+=f*(Math.max(0,n+0.12)*52*(0.35+0.65*smooth01((Math.abs(v+40)-170)/120)));
  // 船が突っこんだ所の土の盛り上がり
  const a=Math.hypot((u-150)/130,(v+345)/115);t+=30*Math.exp(-a*a)*(0.8+0.5*fbm(u/30,v/30,2725,2));
  const b=Math.abs(v+160)<260?Math.exp(-Math.pow((u-62)/34,2))*(1-smooth01((Math.abs(v+190)-110)/110)):0;t+=b*9*(0.7+fbm(u/18,v/18,2727,2));
  t+=smooth01((u-420)/300)*9*fbm(u/160,v/60,2729,2);return h+(t-h)*k;}
function vgaSurf(x,z){if(VGA.W==null)return -1;const l=vgaL(x,z),w=Math.exp(-Math.pow(Math.hypot((l[0]-72)/58,(l[1]+185)/112),2))+fbm(x/12,z/12,2781,2)*0.12;if(w>0.62)return VGSURF+2;if(w>0.3)return VGSURF+1;return Math.hypot(l[0],l[1])+fbm(x/90,z/90,2731,2)*160<1650?(l[0]<-380&&fbm(l[0]/120,l[1]/120,2733,2)>0.1?VGSURF+3:VGSURF):-1;}
// 手前の白い街の跡（低い壁と土台の格子）。大きい物だけ車両が当たる
function vgaRuins(){if(VGA.RB)return;const R=rng(7703),B=[];
  for(let i=-15;i<=15;i++)for(let j=-20;j<=20;j++){const u=-560+i*14+(R()-0.5)*4,v=-50+j*15+(R()-0.5)*4,e=1-Math.hypot((u+560)/215,(v+50)/300)+fbm(u/60,v/60,2741,2)*0.5,r=R(),r2=R(),r3=R();if(e<0.04||r>0.08+e*1.15)continue;const c=Math.max(0,1-Math.hypot(u+455,v+60)/95);
    if(r2<0.45)B.push([u,v,6+r3*10,1.5,0,0,0.7+r3*r*3+c*5]);if(r2>0.25)B.push([u+6,v,1.5,6+r3*11,0,0,0.6+r3*r*3+c*5]);if(r3<0.4+c*0.5)B.push([u+(R()-0.5)*5,v+(R()-0.5)*5,3+R()*8,3+R()*8,0.35*(R()-0.5),1,0.8+R()*R()*4+c*(4+R()*15)]);}
  VGA.RB=B;
  // 大きな白い板と柱 [u0,y0,v0,u1,y1,v1,幅,厚み]
  VGA.SL=[[-400,-2,250,-372,64,470,22,17],[-395,4,200,-400,-2,262,14,9],[-372,64,470,-352,70,560,24,20],[-385,-3,188,-386,46,181,13,11],[-640,-3,-250,-618,62,-284,13,12],[-640,-3,-236,-624,56,-262,11,10],[-420,16,-330,-400,7,-250,13,11],[-415,6,-470,-400,17,-370,13,10],[-660,0,170,-600,8,260,12,8]];}
function vgaParts(){const R=rng(7707),Y=VGA.W,Z=VGZ,GR=[],F=[],EM=[];let LS=GR;
  const hxa=a=>Array.isArray(a)?a:hx(a),mix=(a,b,t)=>lerp3(hxa(a),hxa(b),clamp(t,0,1)),mul=(a,k)=>hxa(a).map(v=>clamp(v*k,0,255)),pick=A=>A[Math.floor(R()*A.length)],lp=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),sub=(a,b)=>a.map((q,i)=>q-b[i]),add=(a,b,k)=>a.map((q,i)=>q+b[i]*(k==null?1:k)),crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const face=(v,col,ref)=>{LS.push(polyFace(v,col,ref));},gh=(u,v)=>{const q=vgaW(u,0,v);return groundH(q[0],q[2])-Y;};
  const box=(c,X,Yy,Z_,a,b,d,col,top)=>{const P=(i,j,k)=>add(add(add(c,X,a*i),Yy,b*j),Z_,d*k);const q=(v,cc)=>face(v,cc||col,c);q([P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1)]);q([P(-1,-1,-1),P(-1,1,-1),P(-1,1,1),P(-1,-1,1)]);q([P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1)],top);q([P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1)]);q([P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)]);q([P(-1,-1,-1),P(1,-1,-1),P(1,1,-1),P(-1,1,-1)]);};
  const bar=(p,q,w,h,col,top)=>{const D=sub(q,p),L=Math.hypot(...D)||1,X=D.map(v=>v/L),up=Math.abs(X[1])>0.93?[1,0,0]:[0,1,0],S=norm(crs(X,up)),N=norm(crs(S,X));box(lp(p,q,0.5),X,N,S,L/2,h/2,w/2,col,top);};
  const ub=(u,v,an,d,w,y0,y1,col,top)=>box([u,(y0+y1)/2,v],[Math.cos(an),0,Math.sin(an)],[0,1,0],[-Math.sin(an),0,Math.cos(an)],d/2,(y1-y0)/2,w/2,col,top);
  const tube=(p,q,r0,r1,n,m,cf)=>{const D=norm(sub(q,p)),S=norm(crs(D,Math.abs(D[1])>0.9?[1,0,0]:[0,1,0])),N=crs(S,D),rg=t=>{const c=lp(p,q,t),r=r0+(r1-r0)*t;return Array.from({length:n},(_,k)=>add(add(c,S,Math.cos(k/n*6.2832)*r),N,Math.sin(k/n*6.2832)*r));};let A=rg(0);for(let i=0;i<m;i++){const B=rg((i+1)/m),rf=lp(p,q,(i+0.5)/m);for(let k=0;k<n;k++){const j=(k+1)%n;face([A[k],A[j],B[j],B[k]],cf(i/m),rf);}A=B;}face(A,cf(1),p);};
  const GL=vgaC(0.2),glow=(u,y,v)=>Math.exp(-Math.pow(Math.hypot((u-66)/64,(y-5)/55,(v+185)/112),2));
  // ================= 地面：黒い焦土と茶の筋、手前の砂の丘 =================
  const landC=(u,v,sl)=>{const r=clamp(0.5+fbm(u/50,v/110,2751,3)*1.1+(R()-0.5)*0.12,0,1),bk=smooth01((u+120+fbm(v/160,u/90,2753,2)*260)/330);let k=mix(mix('#7c5138','#5c3c2e',r),mix('#3e322f','#2d2625',r),bk);if(fbm(u/34,v/260,2755,2)>0.3)k=mix(k,'#95643f',0.55*(1-bk*0.6));const f=smooth01((-320-u)/120),hh=fbm(u/190,v/230,2723,3);if(f>0)k=mix(k,mix('#b88d55','#93633d',r),f*clamp(0.35+hh*1.6,0,1));
    const d=Math.hypot(u,v)+fbm(u/90,v/90,2731,2)*160;if(d>1450)k=mix(k,'#c6a27a',smooth01((d-1450)/500));return mul(k,(1.04-0.3*smooth01((sl-0.15)/0.6))*(0.96+R()*0.08));};
  const grid=(M,S,skip)=>{const N=Math.round(2*M/S)+1,H=new Float32Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<N;j++)H[i*N+j]=gh(-M+i*S,-M+j*S)-1.6;
    for(let i=0;i<N-1;i++)for(let j=0;j<N-1;j++){const u=-M+i*S,v=-M+j*S;if(skip&&Math.abs(u+S/2)<skip&&Math.abs(v+S/2)<skip)continue;const a=H[i*N+j],b=H[(i+1)*N+j],d=H[(i+1)*N+j+1],e=H[i*N+j+1],sl=Math.max(Math.abs(b-a),Math.abs(e-a),Math.abs(d-b))/S,col=landC(u+S/2,v+S/2,sl),rf=[u,-900,v],w=glow(u+S/2,a,v+S/2);
      if(w>0.05){LS=EM;const c2=mix(mul(col,0.82),R()<0.3?'#2d8df0':'#1a58b4',Math.min(0.8,(w-0.05)*1.2));face([[u,a,v],[u+S,b,v],[u+S,d,v+S]],c2,rf);face([[u,a,v],[u+S,d,v+S],[u,e,v+S]],mul(c2,0.9),rf);LS=GR;continue;}
      face([[u,a,v],[u+S,b,v],[u+S,d,v+S]],col,rf);face([[u,a,v],[u+S,d,v+S],[u,e,v+S]],mul(col,0.97),rf);}};
  grid(900,15,0);grid(2100,60,900);
  LS=F;
  // ================= 船の外板 =================
  const hc=(s,a,lo)=>{const n=fbm(s*13+(lo?40:0),a*2.2,2761,3),st=fbm(s*70,a*1.5,2763,2);let k=mix('#8a5140','#64392f',0.5+n*0.9);k=mix(k,'#a96f4a',clamp(n*1.1,0,0.45));if(st>0.15)k=mix(k,'#4b2c28',clamp((st-0.15)*1.6,0,0.5));k=mix(k,'#5b4652',clamp(Math.cos(a-2.3)*0.55,0,0.5));if(lo)k=mix(k,'#5a3c34',0.45);k=mix(k,'#4a332c',smooth01((0.1-s)/0.1)*0.6);return k;};
  const blueT=(k,p)=>{const w=glow(p[0],p[1],p[2]);return w>0.04?mix(k,'#2f7fd8',Math.min(0.62,w*0.75)):k;};
  const shell=(lo)=>{const M=96,N=lo?40:52,s1=lo?0.925:1,pt=(s,q)=>{const a0=lo?-2.75:vgaE(s,true),a1=lo?vgaE(s,false):3.53,a=a0+(a1-a0)*q,rb=lo?0.945+0.035*Math.sin(s*150)+0.05*fbm(s*22,a*4,2765,2):1+0.012*(Math.abs(Math.sin(s*38))>0.96?1:0);return[vgaP(s,a,rb,lo?-13:0),a];};
    const RW=[];for(let i=0;i<=M;i++){const s=s1*i/M,r=[];for(let k=0;k<=N;k++)r.push(pt(s,k/N));RW.push(r);}
    for(let i=0;i<M;i++){const s=s1*(i+0.5)/M,c=vgaC(s);for(let k=0;k<N;k++){const A=RW[i][k],B=RW[i+1][k],a=(A[1]+B[1])/2,pl=0.96+0.07*vnoise(Math.floor(i/6)*3.7,Math.floor((a+4)*3.2+(Math.floor(i/6)%2)*0.5)*5.1,lo?2767:2769),sm=i%6===0||Math.floor((a+4)*3.2)!==Math.floor((a+4.06)*3.2)?0.86:1;face([A[0],B[0],RW[i+1][k+1][0],RW[i][k+1][0]],blueT(mul(hc(s,a,lo),pl*sm*(0.97+R()*0.06)),A[0]),c);}
      // 裂けたふちの厚み
      const e=lo?N:0,p=RW[i][e],q=RW[i+1][e],ins=(s_,a_)=>vgaP(s_,a_,0.86,lo?-13:0),s0=s1*i/M,s2=s1*(i+1)/M,hot=s0>0.1&&s0<0.47;LS=hot?EM:F;face([p[0],q[0],ins(s2,q[1]),ins(s0,p[1])],hot?mix('#1b5fca','#6fd0ff',(0.5+fbm(s0*60,e,2779,2))*(1-smooth01((s0-0.3)/0.17))):'#150d0c',add(c,[0,lo?-400:400,0]));LS=F;}
  };shell(false);shell(true);
  // 中の暗い芯と、青く光る炉
  const FLM=[[0,'#0a2f86'],[0.25,'#0d50c8'],[0.45,'#1c86f2'],[0.62,'#45bcff'],[0.78,'#a5ecff'],[1,'#f2feff']],flame=v=>{v=clamp(v,0,1);let k=0;while(k<FLM.length-2&&FLM[k+1][0]<v)k++;return mix(FLM[k][1],FLM[k+1][1],(v-FLM[k][0])/(FLM[k+1][0]-FLM[k][0]));};
  {const M=230,N=46,a0=-1.5,a1=0.75,pt=(s,k)=>{const a=a0+(a1-a0)*k/N;return vgaP(s,a,0.76+0.09*fbm(s*60,a*7,2771,2)*(s<0.45?1.5:1),-5);};
    for(let i=0;i<M;i++)for(let k=0;k<N;k++){const s0=0.03+0.95*i/M,s2=0.03+0.95*(i+1)/M,s=(s0+s2)/2,a=a0+(a1-a0)*(k+0.5)/N,h=smooth01((s-0.07)/0.05)*(1-smooth01((s-0.34)/0.14));if(s>0.5&&(i%2||k%2))continue;const st=s>0.5?2:1;
      const wp=fbm(s*26,a*2.4,2775,3),v=0.34+fbm(s*30+wp*3,a*5+wp*4,2773,3)*0.95+0.32*Math.exp(-Math.pow((a+0.35)/0.45,2))-0.25*smooth01((a-0.15)/0.5)+Math.pow(Math.max(0,1-Math.abs(fbm(s*40+wp*4,a*6,2777,2))*7),2)*0.35;if(h>0.03)LS=EM;face([pt(s0,k),pt(s0+st*0.95/M,k),pt(s0+st*0.95/M,k+st),pt(s0,k+st)],h>0.03?mix('#15100f',flame(v*(0.45+0.55*h)),Math.pow(h,0.7)):mix('#1c1413','#352522',R()),vgaC(s));LS=F;}}
  // 光の結晶と炎
  LS=EM;for(let k=0;k<260;k++){const s=0.1+Math.pow(R(),1.3)*0.36,e0=vgaE(s,false),e1=vgaE(s,true),q0=R(),a=e0+(e1-e0)*q0*0.86,b=1-smooth01((s-0.24)/0.22),p=vgaP(s,a,0.78+R()*0.06,-5),L=(5+R()*R()*26)*(0.35+b)*(1.15-q0*0.6),D=norm([-0.6-R()*0.5,-0.1-R()*0.5+(q0<0.4?R()*0.7:0),(R()-0.75)*1.5]),w=1+R()*3.2*(0.4+b),t=add(p,D,L),sd=norm(crs(D,[0.4,1,0.2])),cc=pick(['#a5ecff','#49c2ff','#2a9bfa','#1c86f5','#0f5fd8','#0b48b4']);const gy=gh(t[0],t[2]);if(t[1]<gy)t[1]=gy+1;face([add(p,sd,w),t,add(p,sd,-w)],cc,add(p,[30,0,0]));face([add(p,[0,1,0],w),t,add(p,[0,1,0],-w)],mul(cc,0.85),add(p,[30,0,0]));}
  // 地面へこぼれた光のかけら
  for(let k=0;k<170;k++){const v=-175+(R()+R()-1)*150,u=70-R()*R()*85,s=0.8+R()*R()*5,g=gh(u,v);ub(u,v,R()*3,s*1.4,s,g-1,g+s*(0.6+R()),pick(['#2a8df5','#124fb4','#5fd2ff','#17396e','#17396e']));}LS=F;
  // 裂け目に詰まった機械
  for(let k=0;k<560;k++){const s=0.36+R()*0.6,e0=vgaE(s,false),e1=vgaE(s,true),a=e0+(e1-e0)*R(),p=vgaP(s,a,0.76+R()*0.09,-5),L=3+R()*13;box(p,[0,Z.SN,Z.CS],[0,Z.CS,-Z.SN],[1,0,0],L,1+R()*2.6,3+R()*4,mix('#1d1514','#5a3e32',R()*R()));}
  // 丸い大窓・小窓・点検口・外板の切れ目
  const disc=(s,a,r,lift,n,col,lo)=>{const P=[],ds=r/Z.L,da=r/vgaR(s);for(let k=0;k<n;k++){const b=k/n*6.2832;P.push(vgaP(s+Math.cos(b)*ds,a+Math.sin(b)*da,(lo?0.99:1)+lift/vgaR(s),lo?-13:0));}face(P,blueT(hxa(col),P[0]),vgaC(s));};
  for(const[s,a,r]of[[0.3,0.62,13],[0.5,0.78,14.5],[0.655,0.86,12.5],[0.79,0.95,9],[0.4,0.14,6],[0.575,0.3,5.5]]){disc(s,a,r*1.18,0.9,20,'#3a2420');disc(s,a,r,1.8,20,'#a86e4e');disc(s,a,r*0.74,2.5,18,'#4a2d27');disc(s,a,r*0.5,3.2,16,'#8a5a44');disc(s,a,r*0.3,3.9,12,'#1c1312');}
  for(let k=0;k<95;k++){const s=0.16+R()*0.8,a=k%3?vgaE(s,true)+0.1+R()*0.42:R()*2.1,r=1.6+R()*R()*3.6;disc(s,a,r*1.35,0.8,9,'#4b2d26');disc(s,a,r*0.85,1.5,8,'#150f0f');}
  for(let k=0;k<2300;k++){const s=0.03+R()*0.94,a=-0.05+R()*2.7,lg=R()<0.82,ds=(lg?0.5+R()*0.6:3+R()*12)/Z.L,da=(lg?2+R()*7:0.5+R()*0.5)/vgaR(s);if(a<vgaE(s,true)+da+0.03)continue;face([vgaP(s-ds,a-da,1.008),vgaP(s+ds,a-da,1.008),vgaP(s+ds,a+da,1.008),vgaP(s-ds,a+da,1.008)],mul(hc(s,a),0.45+R()*0.18),vgaC(s));}
  for(let k=0;k<420;k++){const s=0.1+R()*0.8,a=-2.4+R()*(vgaE(s,false)+2.3),ds=(1+R()*9)/Z.L,da=(1.5+R()*5)/vgaR(s),c=mul(hc(s,a,true),R()<0.5?0.5:1.3);face([vgaP(s-ds,a-da,1.02,-13),vgaP(s+ds,a-da,1.02,-13),vgaP(s+ds,a+da,1.02,-13),vgaP(s-ds,a+da,1.02,-13)],c,vgaC(s));}
  // 少し浮いた外板（角に小さな影）
  for(let k=0;k<56;k++){const s=0.1+R()*0.84,a=vgaE(s,true)+0.45+R()*2.0,ds=(8+R()*16)/Z.L,da=(6+R()*12)/vgaR(s),q=(m,l)=>[vgaP(s-ds*m,a-da*m,1+l),vgaP(s+ds*m,a-da*m,1+l),vgaP(s+ds*m,a+da*m,1+l),vgaP(s-ds*m,a+da*m,1+l)];face(q(1.06,0.006),'#3c2520',vgaC(s));face(q(1,0.013),mul(hc(s,a),0.98+R()*0.14),vgaC(s));}
  // 下の腹の先：ずれて重なった厚い板
  for(let k=0;k<46;k++){const s=0.62+R()*0.31,a=-2.1+R()*1.75,p=vgaP(s,a,0.98+R()*0.05,-13),n=norm(sub(p,vgaC(s)));box(p,[0,Z.SN,Z.CS],n,norm(crs([0,Z.SN,Z.CS],n)),16+R()*26,2.5+R()*3.5,7+R()*13,mul(hc(s,a,true),0.8+R()*0.45));}
  for(let k=0;k<60;k++){const s=0.4+R()*0.25,a=-1.9+R()*0.9,p=vgaP(s,a,0.99,-13);box(p,[0,Z.SN,Z.CS],[0,Z.CS,-Z.SN],[1,0,0],4+R()*10,3+R()*7,3+R()*7,mix('#241b19','#5c4034',R()));}
  // 背中のこぶ（積もった残骸）と細いアンテナ
  for(const[s0,w,h]of[[0.4,0.055,26],[0.54,0.035,15],[0.75,0.055,22],[0.27,0.035,13]])for(let k=0;k<150;k++){const t=(R()+R()-1),s=s0+t*w,a=1.55+R()*1.1,g=(1-Math.abs(t))*h,p=vgaP(s,a,1,R()*g);box(p,norm([R()-0.5,0.4,1]),norm([0.2,1,-0.4]),norm([1,0,R()-0.5]),3+R()*8,2+R()*4,3+R()*7,mix('#4a3029','#80543f',R()));}
  for(let k=0;k<26;k++){const s=0.2+R()*0.76,a=1.6+R()*0.7,p=vgaP(s,a,0.99),h=9+R()*20;bar(p,add(p,norm([0,1,-0.12+R()*0.3]),h),1.3,1.3,'#33262a');}
  for(const[ds,h]of[[0.955,62],[0.94,46],[0.968,34]]){const p=vgaP(ds,1.6,0.95),q=add(p,norm([0,0.9,0.42]),h);bar(p,q,1.8,1.8,'#4a3834');for(let k=1;k<4;k++){const m=lp(p,q,k/4+0.1);bar(add(m,[0,0,-5]),add(m,[0,2,5]),0.9,0.9,k===2?'#a33a34':'#4a3834');}}
  // ================= 左に突き立った折れた塔 =================
  {const p=[228,-14,-268],q=[238,262,-352],D=norm(sub(q,p)),Sv=norm(crs([1,0,0],D)),Su=[1,0,0],L=Math.hypot(...sub(q,p));const c=t=>lp(p,q,t),wv=t=>31-13*t,wu=t=>20-8*t;
    for(let k=0;k<80;k++){const t=(k+0.5)/80,e=k%2?0.84:k%10===0?1.07:1-R()*0.05,o=k%2?0:(R()-0.5)*1.4;box(add(c(t),Sv,o),Su,D,Sv,wu(t)*e,L/160*(k%2?1.1:0.8),wv(t)*e,mix(k%2?'#3a2520':k%10===0?'#a56a4b':'#8a5540','#5e3a30',R()*0.7));
      if(k%2)for(let z=0;z<9;z++){if(R()<0.2)continue;const l=(z-4)/4.4*wv(t)*0.84,lit=R()<0.06;box(add(add(c(t),Sv,l),Su,-wu(t)*0.9),Su,D,Sv,wu(t)*0.08,L/160*0.9,0.7+R()*0.5,lit?'#c9a06c':'#7a4c3a');}} // 階ごとの床の張り出しと、間の柱
    for(const sv of[-1,1])for(const su of[-1,1])bar(add(add(p,Sv,sv*wv(0)*0.96),Su,su*wu(0)*0.96),add(add(q,Sv,sv*wv(1)*0.96),Su,su*wu(1)*0.96),3,3,'#6e4636'); // 四すみの太い柱
    for(const sv of[-1,0,1])bar(add(add(p,Sv,sv*wv(0)*0.8),Su,-wu(0)*1.04),add(add(q,Sv,sv*wv(1)*0.8),Su,-wu(1)*1.04),3.2,4,'#a5694a');
    for(let k=0;k<110;k++){const t=R(),s=R()*2-1;box(add(add(c(t),Su,-wu(t)-1),Sv,s*wv(t)*0.85),Sv,D,Su,2+R()*5,1.5+R()*4,1.5,pick(['#2c1d1a','#b57a54','#3c2722','#c08a5e']));}
    for(let k=0;k<16;k++){const t=0.1+R()*0.88,s=R()<0.5?-1:1,m=add(c(t),Sv,s*wv(t));bar(m,add(add(m,Sv,s*(8+R()*18)),[0,1,0],R()*8),1.1,1.1,'#3a2a28');}
    box(add(q,D,8),Su,D,Sv,9,10,12,'#7a4a38');box(add(q,D,22),Su,D,Sv,5,8,6,'#5c3a30');tube(add(q,D,28),add(q,D,104),2.8,0.7,6,9,t=>t>0.35&&Math.floor(t*9)%2?'#b8463c':'#b9a394');}
  // ================= 右の腹から出た脚（先に赤と白の帯） =================
  {const p=vgaP(0.5,-1.15,0.95,-13),g=gh(Z.LEG[0],Z.LEG[1]),q=[Z.LEG[0],g-1,Z.LEG[1]];tube(p,q,10,5.5,12,16,t=>t>0.66?(Math.floor(t*16)%2?'#b03a36':'#cfc2b4'):Math.floor(t*16)%4===0?'#3c2a27':'#7a5647');const d=norm(sub(q,p));tube(add(p,d,-4),add(p,d,13),19,16,14,3,t=>'#4a322b');tube(add(p,d,13),add(p,d,20),13,12,12,1,t=>'#8a6250');for(let k=0;k<14;k++){const a=R()*6.28,u=Z.LEG[0]+Math.cos(a)*(6+R()*8),v=Z.LEG[1]+Math.sin(a)*(6+R()*8),s=2+R()*4;ub(u,v,R()*3,s*1.6,s*1.3,gh(u,v)-1,gh(u,v)+s,mix('#4a3630','#7a5a48',R()));}}
  // ================= まわりに散ったがれき =================
  const rub=(u,v,s)=>{const g=gh(u,v),X=norm([R()-0.5,(R()-0.5)*0.7,R()-0.5]),Nn=norm(crs(X,[R()-0.5,0.1,1]));box([u,g+s*0.15,v],X,Nn,norm(crs(X,Nn)),s*(0.6+R()*1.3),s*(0.12+R()*0.45),s*(0.35+R()*0.6),R()<0.22?mix('#8d8a88','#6c6a6c',R()):mix('#33282a','#7a5240',R()));};
  for(let k=0;k<520;k++){const t=R(),v=-470+t*560,u=(t<0.25?120:55)-(R()+R())*55-(R()<0.15?R()*120:0);if(Math.hypot(u,v)<34)continue;rub(u,v,0.8+R()*R()*4.2);}
  for(let k=0;k<240;k++){const a=R()*6.28,d=60+R()*R()*560;rub(150+Math.cos(a)*d*0.8,20+Math.sin(a)*d,0.8+R()*R()*4);}
  for(const[cu,cv,n]of[[40,120,26],[70,215,22],[-40,70,20],[-25,-330,14],[130,330,20],[-90,-120,8]])for(let k=0;k<n;k++){const u=cu+(R()+R()-1)*17,v=cv+(R()+R()-1)*19;if(Math.hypot(u,v)<34)continue;const s=2.5+R()*5,g=gh(u,v);ub(u,v,R()*3,s*1.7,s*1.2,g-1.5,g+s*(0.5+R()*1.1),pick(['#8f8d8f','#716c6c','#5a4038','#9a7a62','#3a2d2c']));}
  // 奥の黒い平原に、遠い残骸
  for(const[cu,cv]of[[520,430],[430,-420],[760,640],[600,160],[820,-150]]){const g=gh(cu,cv);for(let k=0;k<16;k++){const v=cv+(R()+R()-1)*70,u=cu+(R()-0.5)*20;ub(u,v,R()*0.4,6+R()*8,8+R()*22,g-2,g+2+R()*6,mix('#4a3a38','#8a6a58',R()));}bar([cu,g,cv],[cu+4,g+34+R()*12,cv-8],4,5,'#7a5f52');}
  // ================= 手前：白い街の跡、大きな板と柱 =================
  vgaRuins();const WC=()=>mix('#e2dccf','#8d8984',R()*0.95);
  for(const b of VGA.RB){const g=gh(b[0],b[1]);ub(b[0],b[1],b[4]+0.06,b[2],b[3],g-2,g+b[6],mul(WC(),b[5]?1:0.93),mul(WC(),1.06));if(b[5]&&b[6]>3&&R()<0.8)for(let k=0;k<2;k++)ub(b[0]-b[2]*0.5-0.2,b[1]+(R()-0.5)*b[3]*0.7,0.06,0.5,1.2,g+b[6]*0.3,g+b[6]*0.8,'#4a4644');}
  for(let k=0;k<70;k++){const a=R()*6.28,u0=-560+Math.cos(a)*170*R(),v0=-40+Math.sin(a)*250*R(),al=R()<0.5,L=50+R()*130;let P=null;for(let t=0;t<=L;t+=12){const u=u0+(al?t:t*0.06),v=v0+(al?-t*0.06:t);if(R()<0.12){P=null;continue;}const p=[u,gh(u,v)+0.5,v];if(P)bar(P,p,1.1+R()*0.8,1.4,WC());P=p;}}
  for(const b of VGA.SL){const g0=gh(b[0],b[2]),g1=gh(b[3],b[5]),p=[b[0],b[1]+g0,b[2]],q=[b[3],b[4]+g1*(b[4]>20?0:1)+(b[4]>20?g0:0),b[5]],n=Math.max(3,Math.round(Math.hypot(...sub(q,p))/13));
    for(let k=0;k<n;k++){const A=lp(p,q,k/n),B=lp(p,q,(k+1.02)/n),c0=mix('#e6dfd0','#b5aea2',R()*0.7);bar(A,B,b[6]*(0.97+R()*0.05),b[7]*(0.9+R()*0.16),c0);for(let z=0;z<4;z++){const h0=(R()-0.5)*b[7]*0.75,x0=R()*0.5;bar(add(lp(A,B,x0),[0,h0,0]),add(lp(A,B,x0+0.2+R()*0.5),[0,h0,0]),b[6]*1.03,0.6+R()*1.6,pick(['#5f5a55','#8f8980','#f4efe4','#4a4644']));}if(R()<0.5)bar(add(lp(A,B,0.5),[0,b[7]*0.5,0]),add(lp(A,B,0.8),[0,b[7]*0.5+2+R()*3,0]),b[6]*0.3,2,WC());}
    if(b[4]>40&&Math.abs(b[5]-b[2])>60)for(let k=1;k<=6;k++){const m=lp(p,q,k/6.4),gg=gh(m[0],m[2]);if(m[1]-gg>9)for(const s of[-1,1])ub(m[0]+s*b[6]*0.32,m[2],0,4.5,5,gg-2,m[1],mul(WC(),0.72));}}
  {const b=VGA.SL[2];for(let k=0;k<5;k++){const t=k/4,v=b[2]+(b[5]-b[2])*t,u=b[0]+(b[3]-b[0])*t,g=gh(u,v);for(const s of[-1,1])ub(u+s*8,v,0,5,5.5,g-2,g+66,mul(WC(),0.7));}}
  for(let k=0;k<260;k++){const u=-340-R()*480,v=-560+R()*1150,s=0.8+R()*R()*3.6,g=gh(u,v);ub(u,v,R()*3,s*1.5,s*1.2,g-1,g+s*0.8,R()<0.55?WC():mix('#6a4632','#a87a4c',R()));}
  // ================= 陰影を付けて世界の向きへ =================
  {const D=norm([-0.5,0.8,0.22]);for(const f of F){const n=f.n,s=n[0]*D[0]+n[1]*D[1]+n[2]*D[2];f.c=f.c.map((v,i)=>clamp(v*(0.5+0.72*Math.max(0,s)+0.12*Math.min(0,s))*(s<0.2?[0.95,0.97,1.12][i]:1),0,255));}}
  const A=VGA.A,B=VGA.B,T=f=>{f.v=f.v.map(p=>vgaW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=vgaW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  GR.forEach(T);F.forEach(T);EM.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(GR);chunk(F,{sun:1});chunk(EM,{em:1,glow:0.35});VGA.tris=GR.concat(F,EM).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 霧の先の影：斜めに突き立った船と、すその青い光（約30kmまで）
function vgaSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(VGA.W==null)return;const g=VGA.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+g.far-30||dd>30000)return;
  const pr=p=>{const q=vgaW(p[0],0,p[2]),ddx=q[0]-wx,ddz=q[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(VGA.W+p[1],qz)];},poly=(q,col)=>{if(q.some(p=>!p))return;c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m)),S=[];for(let i=0;i<=18;i++){const s=0.05+0.95*i/18,o=vgaC(s),p=pr(o),q=pr([o[0],o[1]+100,o[2]]);if(!p||!q)return;S.push([p[0],p[1],vgaR(s)*Math.abs(q[1]-p[1])/100]);}
  poly([pr([228,-5,-300]),pr([238,262,-372]),pr([240,360,-384]),pr([238,262,-334]),pr([228,-5,-236])],cl(104,66,52));
  const a=S[0],b=S[S.length-1];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const nl=Math.hypot(nx,ny)||1;if(nl>2){nx/=nl;ny/=nl;poly([...S.map(p=>[p[0]+nx*p[2],p[1]+ny*p[2]]),...S.slice().reverse().map(p=>[p[0]-nx*p[2],p[1]-ny*p[2]])],cl(112,68,54));}
  const o=pr([70,12,-175]);if(o){const r=Math.max(2,focal*95/dd),gd=c.createRadialGradient(o[0],o[1],0,o[0],o[1],r*1.8);gd.addColorStop(0,`rgba(120,220,255,${0.95*(1-m*0.6)})`);gd.addColorStop(0.35,`rgba(40,140,255,${0.6*(1-m*0.6)})`);gd.addColorStop(1,'rgba(30,110,240,0)');c.fillStyle=gd;c.fillRect(o[0]-r*1.8,o[1]-r*1.8,r*3.6,r*3.6);}}

// ================= 滅びた未来都市アルコ：大穴へ吸いこまれる黒い渦と、渦に沿って並ぶ崩れた塔（作者の絵 IMG_1244 2026-12-19） =================
// 遺跡の中の座標：原点は大穴の真ん中。u＝クレーターの中心の方（奥）、v＝絵の右が＋、y＝遺跡の地面から
SURF.push({name:'黒い渦の谷',spd:0.8,col:[50,49,56]},{name:'黒い渦の背',spd:0.85,col:[96,98,108]},{name:'渦に焼かれた砂',spd:0.85,col:[190,130,92]},{name:'光る砂の筋',spd:0.85,col:[222,168,112]},{name:'アルコの大穴',spd:0.4,col:[14,13,16]});
const ARSURF=SURF.length-5;ARHOLE=SURF.length-1;
function arcFrame(s){const L=Math.hypot(CRT.cx-s.x,CRT.cz-s.z),a=(CRT.cx-s.x)/L,b=(CRT.cz-s.z)/L;ARC.A=[a,b];ARC.B=[-b,a];ARC.s=s;ARC.W=s.h;
  ARC.c={name:s.name,x:s.x,z:s.z,h:s.h,r:800,far:2600,fa:6500,arco:1,own:1,f0:2300,f1:17000};MAP.draws=(MAP.draws||MAP.cities).concat([ARC.c]);}
function arcL(x,z){const dx=x-ARC.s.x,dz=z-ARC.s.z;return[dx*ARC.A[0]+dz*ARC.A[1],dx*ARC.B[0]+dz*ARC.B[1]];}
function arcW(u,y,v){return[ARC.s.x+u*ARC.A[0]+v*ARC.B[0],y,ARC.s.z+u*ARC.A[1]+v*ARC.B[1]];}
function arcKeep(x,z,m){return !!ARC.s&&Math.hypot(x-ARC.s.x,z-ARC.s.z)<950+m;}
// 渦のゆがみ（向きごと）と、渦の筋の位置（0〜1。筋は1周で1本ずつ内へ入る）
function arcK(a){return 1+0.05*Math.sin(2*a+0.6)+0.018*Math.sin(3*a+2)+0.008*Math.sin(7*a);}
// ゆらぎ（arcWp）で、筋の太さと間をまちまちにする（同じ幅の波板に見えないように）
function arcWp(d,a){const c=Math.cos(a),s=Math.sin(a);return 0.75*fbm(c*1.6+d/210,s*1.6-d/260,2831,2)*smooth01((d-ARZ.H)/70);}
function arcPh(d,a){const p=d/ARZ.P+ARZ.N*a/6.28318+arcWp(d,a);return p-Math.floor(p);}
// 高さ（d＝ゆがみを直した中心からの距離）：すりばちの底に大穴、上に渦の筋
function arcProf(d,a){let h=0;if(d<ARZ.R)h-=64*Math.pow(1-Math.max(0,d-ARZ.H)/(ARZ.R-ARZ.H),1.35);if(d<ARZ.H){/* 渦の段が巻きながら落ちこむ、すり鉢。まん中は底の見えないたて穴 */const q=ARZ.H-d,x=(ARZ.H-d)*1.15/ARZ.P-ARZ.N*a/6.28318,w=x-Math.floor(x);h-=Math.min(230,q*q/(q+16)*1.05/* ふちは丸めて落とす */+Math.max(0,q-92)*3)-Math.min(1,q/14)*Math.min(1,d/40)*17*(w-smooth01(w/0.55));}
  const p=arcPh(d,a),w=p<0.62?Math.sin(p/0.62*Math.PI/2):Math.cos((p-0.62)/0.38*Math.PI/2),am=d<ARZ.H?0:smooth01((d-ARZ.H)/40)*(1-smooth01((d-ARZ.B)/280))*2.5;return h+(w*w-0.5)*am*(0.72+0.36*vnoise(Math.cos(a)*2.6+d/90+9,Math.sin(a)*2.6+d/140,2801));}
function arcGround(x,z,h){if(ARC.W==null)return h;const l=arcL(x,z),d0=Math.hypot(l[0],l[1]);if(d0>1500)return h;const a=Math.atan2(l[0],l[1]),d=d0/arcK(a),k=1-smooth01((d0-950)/480);
  return h+(ARC.W+arcProf(d,a)+fbm(x/120,z/120,2803,2)*3*smooth01((d-ARZ.R)/200)-h)*k;}
// 黒い渦のふち（手前と右へ少し広い）と、地面の色（近くの地面と遠くの形で同じ色を使う）
function arcRim(u,v,d0){const c=v/(d0||1),s=u/(d0||1);return ARZ.B*(1+0.05*Math.max(0,-s)+0.1*Math.max(0,c))+fbm(c*3+d0/90,s*3-d0/120,2805,2)*100;}
function arcCol(u,v){const d0=Math.hypot(u,v),a=Math.atan2(u,v),d=d0/arcK(a),p=arcPh(d,a);if(d<ARZ.H-2){const q=(ARZ.H-d)/ARZ.H,w=arcPh(d*1.15,a),l=(0.25+0.75*Math.exp(-Math.pow((w-0.5)/0.16,2)))*(1-smooth01(q/0.3));return[3+38*l,3+39*l,5+45*l];}
  const H=hx,m=(x,y,k)=>lerp3(Array.isArray(x)?x:H(x),Array.isArray(y)?y:H(y),clamp(k,0,1)),n=fbm(u/55,v/55,2811,3),n2=fbm(u/14,v/14,2823,2),top=smooth01((p-0.06)/0.3)*(1-smooth01((p-0.68)/0.27)),rim=d-arcRim(u,v,d0);
  let k=m(m('#26272e','#1a1a1f',0.5+n2),m('#4d515d','#33353e',0.5+n+n2*0.6),top);k=m(k,'#8a909d',Math.exp(-Math.pow((p-0.57)/0.085,2))*(0.3+n*1.3));k=k.map(e=>e*(0.9+0.24*vnoise(a*d/11,d/30,2839)));{const w=fbm(u/38,v/38,2833,2)*0.5,e=p*3+w-Math.floor(p*3+w);k=m(k,'#1d1d22',0.7*Math.exp(-Math.pow((e-0.5)/0.14,2))*smooth01((fbm(Math.cos(a)*5+d/70,Math.sin(a)*5,2837,2)+0.15)/0.2));}
  const gl=fbm(Math.cos(a)*2.4+d/190,Math.sin(a)*2.4,2813,2);k=m(k,'#c07a48',0.75*Math.exp(-Math.pow((p-0.74)/0.055,2))*smooth01(((d<ARZ.H+62?gl+0.35:gl)-0.04)/0.16)*(0.75+n));if(top>0.5)k=m(k,'#56706c',0.22*smooth01((fbm(u/26,v/26,2815,2)-0.2)/0.2));
  if(rim>-150){const q=smooth01((d-ARZ.B-60)/260);let s=m(m('#9c6448','#885441',0.5+n2),m('#eaa56c','#d0875c',0.5+n),top);if(p>0.58&&p<0.74)s=m(s,'#f3c684',0.55+n*0.6);s=m(s,m(m('#eeac76','#d58c62',0.5+n),'#ffd08e',clamp(fbm(u/110+v/300,v/500,2819,2)*1.6,0,0.6)),q);{const w=fbm(Math.cos(a)*2.2+d/130,Math.sin(a)*2.2-d/170,2843,3);s=m(s,w>0?'#a96148':'#f7d9ae',smooth01((Math.abs(w)-0.05)/0.3)*0.7);}/* 筆でなでたような、赤茶と淡い砂の流れ */s=m(s,'#d8976a',0.75*(1-top)*smooth01((rim-10)/130));/* 外へ行くほど、溝も砂の色に */k=m(k,s,smooth01((rim+60+(top-0.5)*90)/170));}
  return k;}
// しまの色の絵：渦の範囲（中心から1.3km）の地面の色を、1枚の絵に細かく描いて貼る。近くの細かい地面と、遠くの粗い形の両方に同じ絵を貼るので、
// 境目の線もぎざぎざも出ない（地面の点ごとの色だと、点の間隔で細い線がぎざぎざになり、2つの形の境目がまっすぐ見えた。2026-12-23）
const ARX={M:1300,g:null,t:null,ok:0};
function*arcTexGen(){const N=LAND.q>1?2048:1024,M=ARX.M,S=10,G=M*2/S+2,A=ARC.A,B=ARC.B,R=rng(8219),Z=ARZ,TP=6.28318,F=[];for(let k=0;k<8;k++)F.push(new Float32Array(G*G));
  // 大きなむらは10mの網で先に調べておき、1点ずつの絵では、ならして使う
  for(let j=0;j<G;j++){for(let i=0;i<G;i++){const x=i*S-M,z=j*S-M,u=x*A[0]+z*A[1],v=x*B[0]+z*B[1],q=j*G+i,d0=Math.hypot(u,v),a=Math.atan2(u,v),d=d0/arcK(a),c=Math.cos(a),s=Math.sin(a);F[0][q]=arcWp(d,a);F[1][q]=d-arcRim(u,v,d0);F[2][q]=fbm(u/55,v/55,2811,3);F[3][q]=fbm(c*2.4+d/190,s*2.4,2813,2);F[4][q]=fbm(c*2.2+d/130,s*2.2-d/170,2843,3);F[5][q]=fbm(u/30,v/30,2815,2);F[6][q]=fbm(u/110+v/300,v/500,2819,2);F[7][q]=fbm(c*5+d/70,s*5,2837,2);}yield;}
  const mk=(w,h)=>{const T=new Float32Array(w*h).map(()=>R());return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=i&w-1,b=i+1&w-1,c=(j&h-1)*w,e=(j+1&h-1)*w;return(T[c+a]*(1-f)+T[c+b]*f)*(1-g)+(T[e+a]*(1-f)+T[e+b]*f)*g;};};
  const st=mk(64,256),ha=mk(16,2048),wn=mk(256,256),D=new Uint8Array(N*N*4),KT=new Float32Array(2050),o=[0,0,0],H=hx,C={a:H('#2a2d36'),b:H('#575e6d'),hi:H('#949cac'),sh:H('#141419'),or:H('#bd8559'),ink:H('#0a0a0d'),s0:H('#c58760'),s1:H('#efb67e'),sr:H('#a96148'),sp:H('#f7d9ae'),sy:H('#ffd08e'),ss:H('#80645e'),si:H('#38231f')},ss=smooth01,mx=(q,k)=>{o[0]+=(q[0]-o[0])*k;o[1]+=(q[1]-o[1])*k;o[2]+=(q[2]-o[2])*k;};for(let i=0;i<2050;i++)KT[i]=arcK(-Math.PI+i/2048*TP);
  const f=new Float32Array(8);for(let j=0;j<N;j++){const z=(j+0.5)/N*2*M-M;for(let i=0;i<N;i++){const x=(i+0.5)/N*2*M-M,u=x*A[0]+z*A[1],v=x*B[0]+z*B[1],d0=Math.hypot(u,v),e=(j*N+i)*4;if(d0>M){D[e+3]=0;continue;}
      const a=Math.atan2(u,v),kt=(a+Math.PI)/TP*2048,ki=kt|0,d=d0/(KT[ki]+(KT[ki+1]-KT[ki])*(kt-ki)),gx=(x+M)/S,gz=(z+M)/S,gi=gx|0,gj=gz|0,fx=gx-gi,fz=gz-gj,q=gj*G+gi;for(let k=0;k<8;k++){const T=F[k],p=T[q]+(T[q+1]-T[q])*fx,r=T[q+G]+(T[q+G+1]-T[q+G])*fx;f[k]=p+(r-p)*fz;}
      if(d<Z.H-2){const y=(Z.H-d)/Z.H,P=d*1.15/Z.P+Z.N*a/TP,xx=(Z.H-d)*1.15/Z.P-Z.N*a/TP+(wn(u/9,v/9)-0.5)*0.16,w=xx-Math.floor(xx),l=(w>0.5?0.55+0.6*ss((w-0.5)/0.45):0.14+0.3*w)*(0.55+0.9*st(P*21.3333,a/TP*256))*Math.pow(1-ss(y/0.56),1.7);o[0]=3+80*l;o[1]=3+84*l;o[2]=5+97*l;if(w>0.86||w<0.03)mx(C.or,(f[3]>-0.05?0.6:0.1)*(1-ss(y/0.2)));if(w>0.03&&w<0.1)mx(C.ink,0.8);}
      else{const P=d/Z.P+Z.N*a/TP+f[0],p0=P-Math.floor(P),w1=wn(u/9,v/9),w2=wn(u/3.1+40,v/3.1),p=p0+(w1-0.5)*0.12+(w2-0.5)*0.06,al=a/TP*256,s1=st(P*21.3333,al),s2=st(P*42.6667+9,al*2),hs=ha(P*5.33333,a/TP*(d>420?4096:2048)),t=ss(p0/0.6),sd=p>0.63?1-ss((p-0.63)/0.4):p<0.1&&p0<0.2?0.12*(1-p/0.1):0;
        const ln=(c,w)=>{const y=Math.abs(p-c)/w;return y<1?1-y*y:0;},L1=ln(0.635,0.034)*ss((wn(u/34,v/34)-0.22)/0.15),L2=ln(0.3+f[5]*0.2,0.024)*ss((f[7]+0.05)/0.12),L3=ln(0.47+f[5]*0.12,0.02)*ss((-f[7]-0.02)/0.12),ht=(p>0.68&&p<0.93||p>0.08&&p<0.27)&&hs>0.7?(hs-0.7)*2.4*ss((wn(u/21+7,v/21)-0.35)/0.2):0;
        const rk=ss((f[1]+60+(t-0.5)*90)/170);let r0=0,r1=0,r2=0;
        if(rk<1){o[0]=C.a[0];o[1]=C.a[1];o[2]=C.a[2];mx(C.b,clamp(t*(0.75+f[2]*1.1),0,1));mx(C.hi,Math.exp(-Math.pow((p-0.56)/0.07,2))*clamp(0.38+f[2]*1.3,0,0.8));mx(C.sh,0.86*sd);const y=(0.8+0.4*s1)*(0.9+0.2*s2);o[0]*=y;o[1]*=y;o[2]*=y;
          mx(C.or,clamp(Math.exp(-Math.pow((p-0.6)/0.03,2))*0.95+Math.exp(-Math.pow((p-0.57)/0.07,2))*0.06*ss((w2-0.4)/0.3),0,1)*ss(((d<Z.H+62?f[3]+0.3:f[3])-0.03)/0.14)*(0.45+0.8*s1));mx(C.ink,clamp(L1*0.9+L2*0.36+L3*0.32+ht*0.55,0,0.94));r0=o[0];r1=o[1];r2=o[2];}
        if(rk>0){const q2=ss((d-Z.B-60)/260),w=f[4],fd=1-0.8*ss((d-Z.B-70)/240);o[0]=C.s0[0];o[1]=C.s0[1];o[2]=C.s0[2];mx(C.s1,clamp(0.35+t*0.55+f[2]*0.6,0,1));mx(C.sy,q2*clamp(f[6]*1.6,0,0.6));mx(w>0?C.sr:C.sp,ss((Math.abs(w)-0.05)/0.3)*0.7);mx(C.sp,Math.exp(-Math.pow((p-0.56)/0.07,2))*0.45*fd);mx(C.ss,0.62*sd*fd);const y=(0.92+0.16*s1)*(0.96+0.08*s2);o[0]*=y;o[1]*=y;o[2]*=y;mx(C.si,clamp(L1*0.85+L2*0.6+L3*0.5+ht*0.55,0,0.9)*fd);
          if(rk<1){o[0]=r0+(o[0]-r0)*rk;o[1]=r1+(o[1]-r1)*rk;o[2]=r2+(o[2]-r2)*rk;}}}
      D[e]=Math.min(255,o[0]);D[e+1]=Math.min(255,o[1]);D[e+2]=Math.min(255,o[2]);D[e+3]=255*(1-ss((d0-1090)/170));}if(j&1)yield;}
  const T=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(gl.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ex.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.activeTexture(gl.TEXTURE0);ARX.t=T;ARX.ok=1;}
// 近づいたら（7km）少しずつ描き始め、離れたら（12km）捨てる
function arcTexWork(ms){if(!ARC.s||!ARC.A||ARC.W==null||ARX.bad)return;const d=Math.hypot(ARC.s.x-VEH.x,ARC.s.z-VEH.z);if(ARX.ok){if(d>12000){gl.deleteTexture(ARX.t);ARX.t=null;ARX.ok=0;ARX.g=null;}return;}if(d>7000)return;try{if(!ARX.g)ARX.g=arcTexGen();const t0=performance.now();while(performance.now()-t0<ms)if(ARX.g.next().done)break;}catch(e){ARX.bad=1;console.warn('arcTex',e);}}
function arcTexBind(){if(!ARX.t)return;gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,ARX.t);gl.activeTexture(gl.TEXTURE0);}
function arcTexUni(u){if(!u.uArc)return;const on=ARX.ok&&!landTC();gl.uniform4f(u.uArc,on?ARC.s.x-Math.round(VEH.x/1024)*1024:0,on?ARC.s.z-Math.round(VEH.z/1024)*1024:0,ARX.M*2,on?1:0);}
function arcSurf(x,z){if(ARC.W==null)return -1;const l=arcL(x,z),d0=Math.hypot(l[0],l[1]);if(d0>1700)return -1;const a=Math.atan2(l[0],l[1]),d=d0/arcK(a),p=arcPh(d,a);if(d<ARZ.H-4)return ARHOLE;
  if(d<arcRim(l[0],l[1],d0)-30)return ARSURF+(p>0.3&&p<0.75?1:0);return ARSURF+(p>0.35&&p<0.6&&fbm(x/70,z/70,2807,2)>-0.1?3:2);}
// 渦の腕（角度θ：0＝右、90＝奥。半径は ARZ.R の倍）と高さ
const ARCARM=[{P:[[162,0.4,30],[130,0.43,78],[95,0.46,108],[60,0.5,116],[25,0.53,98],[-10,0.54,64],[-45,0.52,40],[-80,0.5,24],[-104,0.5,10]],W:32,n:3},
  {P:[[19,1.27,150],[8,1.22,128],[-6,1.17,110],[-22,1.14,90],[-42,1.12,66],[-62,1.11,46],[-84,1.1,32],[-102,1.08,22],[-114,1.06,12]],W:32,n:3},
  {P:[[152,1.0,22],[135,0.99,30],[118,0.95,34],[100,0.92,30],[80,0.92,30],[62,0.95,24],[50,1.0,14]],W:34,n:2}];
function arcPt(M,t){const P=M.P,f=clamp(t,0,0.9999)*(P.length-1),i=Math.floor(f),q=f-i,g=k=>{const a=P[Math.max(0,i-1)][k],b=P[i][k],c=P[i+1][k],d=P[Math.min(P.length-1,i+2)][k];return 0.5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q);},th=g(0)*Math.PI/180,r=g(1)*ARZ.R;return[Math.sin(th)*r,Math.cos(th)*r,Math.max(8,g(2))];}
// 塔の並び（見た目と当たりを同じにするため一度だけ決める）[u,v,奥行き,幅,高さ,向き,傾き,列の内側なら1]
function arcTowers(){if(ARC.T)return ARC.T;const R=rng(8101),T=[];ARC.O=[];
  for(const M of ARCARM){let L=0,p=arcPt(M,0);for(let k=1;k<=60;k++){const q=arcPt(M,k/60);L+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q;}const n=Math.round(L/14.5);
    for(let k=0;k<=n;k++){const t=k/n,c=arcPt(M,t),e=arcPt(M,Math.min(1,t+0.01)),b=arcPt(M,Math.max(0,t-0.01)),an=Math.atan2(e[1]-b[1],e[0]-b[0]),nx=-Math.sin(an),nz=Math.cos(an);
      for(let j=0;j<M.n;j++){if(R()<0.1)continue;const o=((j+0.5)/M.n-0.5)*M.W+(R()-0.5)*9,r=R(),hh=c[2]*(0.34+0.62*clamp(vnoise(k*0.33,j*0.6,2851+M.W)*0.75+0.5,0,1)+0.3*r*r+(R()<0.09?0.6+R()*0.9:0))*(1-0.3*Math.abs(o)/M.W);const wa=[9,14,20][Math.floor(R()*2.99)]+R()*4,wb=[9,14,21][Math.floor(R()*2.99)]+R()*5;T.push([c[0]+nx*o,c[1]+nz*o,wa,wb,Math.min(hh,Math.min(wa,wb)*8.5)/* 細いのに高すぎる塔は作らない */,an+(R()-0.5)*0.5,0.05+R()*0.1,M.n>2&&j===1?1:0]);}
    }for(let k=0,m=Math.round(L/19);k<=m;k++){const c=arcPt(M,k/m);ARC.O.push([c[0],c[1],M.W*0.55]);}}
  // 奥に残った背の高い板のような塔と、右の塔の群れ [v,u（どちらも ARZ.R の倍）,幅,高さ]
  for(const[v,u,w,h]of[[-0.31,0.9,46,132],[-0.16,0.93,74,160],[-0.03,0.96,34,166],[0.13,0.95,42,138],[0.22,0.93,40,120],[0.31,0.97,30,142],[0.385,0.94,42,118],[0.55,0.97,84,246],[0.75,0.95,82,214],[1.14,0.43,40,104],[1.22,0.47,26,82],[1.29,0.44,40,150],[1.39,0.46,44,196],[1.46,0.42,24,86],[1.34,0.37,30,70]]){T.push([u*ARZ.R,v*ARZ.R,24+R()*12,w,h,(R()-0.5)*0.16,0.02+R()*0.03]);for(let k=-1;k<=1;k++)ARC.O.push([u*ARZ.R,v*ARZ.R+k*w*0.33,Math.max(14,w*0.28)]);}
  // 砂に残った一つだけの塔
  ARC.L=T.length;for(let k=0;k<70;k++){const a=R()*6.283,d=900+R()*1100,u=Math.sin(a)*d,v=Math.cos(a)*d,h=14+R()*R()*50;if(u<-820&&Math.abs(v)<320)continue;T.push([u,v,8+R()*8,9+R()*12,h,R()*3,0.02+R()*0.06]);ARC.O.push([u,v,9]);}
  ARC.L=T.length-ARC.L;return ARC.T=T;}
function arcObs(){arcTowers();const O=ARC.O.map(o=>{const w=arcW(o[0],0,o[1]);return{x:w[0],z:w[2],r:o[2],m:'アルコの崩れた塔'};});O.push({x:ARC.s.x,z:ARC.s.z,r:ARZ.H+6,m:'アルコの大穴（吸いこまれると戻れません）'});return O;}
// 大穴の中にいたら、手前のふちの外へ出す（前のセーブ・地図で飛んだとき）
function arcOut(){if(!ARC.s||typeof VEH==='undefined'||Math.hypot(VEH.x-ARC.s.x,VEH.z-ARC.s.z)>ARZ.H+4)return false;const w=arcW(-ARZ.H-85,0,-60);VEH.x=w[0];VEH.z=w[2];VEH.v=0;VEH.y=groundH(w[0],w[2]);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function arcParts(){const R=rng(8103),Y=ARC.W,Z=ARZ,GR=[],F=[];let LS=GR;
  const hxa=a=>Array.isArray(a)?a:hx(a),mix=(a,b,t)=>lerp3(hxa(a),hxa(b),clamp(t,0,1)),mul=(a,k)=>hxa(a).map(v=>clamp(v*k,0,255)),pick=A=>A[Math.floor(R()*A.length)],add=(a,b,k)=>a.map((q,i)=>q+b[i]*(k==null?1:k)),crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const face=(v,col,ref)=>{LS.push(polyFace(v,col,ref));},gh=(u,v)=>{const q=arcW(u,0,v);return groundH(q[0],q[2])-Y;};
  const box=(c,X,Yy,Z_,a,b,d,col,top)=>{const P=(i,j,k)=>add(add(add(c,X,a*i),Yy,b*j),Z_,d*k);const q=(v,cc)=>face(v,cc||col,c);q([P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1)]);q([P(-1,-1,-1),P(-1,1,-1),P(-1,1,1),P(-1,-1,1)]);q([P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1)],top);q([P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)]);q([P(-1,-1,-1),P(1,-1,-1),P(1,1,-1),P(-1,1,-1)]);};
  // ================= 地面：渦の筋に沿った網 =================
  const landC=(u,v)=>mul(arcCol(u,v),0.97+R()*0.06);
  const SG=176,PH=[0,0.13,0.3,0.44,0.57,0.74,0.88],ST=PH.length,pos=(i,j)=>{/* しま1本に7点。明るい背（0.57）と橙の線（0.74）の所に必ず点を置く */const f=Math.floor(i/ST),a=-Math.PI+j/SG*6.28318,d=Math.max(0,(f+PH[i-f*ST]-Z.N*a/6.28318)*Z.P);return[d,a];},NJ=Math.ceil((1640/Z.P+Z.N/2+0.1)*ST),i0=Math.floor(40/Z.P*ST-ST*Z.N/2);
  const VX=[];for(let i=i0;i<=NJ;i++){/* 塔の外の砂も、しま模様に沿った網で敷く。42m間隔の四角い網だと、しまがぼけて、近くの細かい地面との境目がまっすぐな線に見えた（2026-12-23） */const r=[];for(let j=0;j<=SG;j++){let[d,a]=pos(i,j);{const D=d;for(let e=0;e<5;e++)d=Math.max(0,D-arcWp(d,a)*Z.P);}const q=d*arcK(a),u=Math.sin(a)*q,v=Math.cos(a)*q;r.push([u,gh(u,v)-1.6-(d>Z.H&&arcPh(d,a)<0.2&&d<Z.R?1.6:0),v,d,a]);}VX.push(r);}
  for(let i=0;i<VX.length-1;i++)for(let j=0;j<SG;j++){const A=VX[i][j],B=VX[i+1][j],C=VX[i+1][j+1],D=VX[i][j+1],dm=(A[3]+B[3]+C[3]+D[3])/4,am=(A[4]+D[4])/2;if(dm<1)continue;const u=(A[0]+C[0])/2,v=(A[2]+C[2])/2;
    const c=dm<Z.H+3?mix('#040405','#3a383d',Math.pow(clamp((dm-Z.H+40)/43,0,1),2)*(0.6+0.8*Math.abs(Math.sin(dm*0.4+am)))):landC(u,v),rf=[u,-9000,v];face([A,B,C].map(p=>p.slice(0,3)),c,rf);face([A,C,D].map(p=>p.slice(0,3)),c,rf);}
  {const P=[],q=VX[0];for(let j=0;j<SG;j+=4)P.push([q[j][0]*1.1,q[j][1]-2,q[j][2]*1.1]);for(let j=0;j<P.length;j++){const a=P[j],b=P[(j+1)%P.length];face([a,b,[0,-330,0]],'#030304',[0,-9000,0]);}}
  {const S=42,M=2700,R0=1500;for(let u=-M;u<M;u+=S)for(let v=-M;v<M;v+=S){const d=Math.hypot(u+S/2,v+S/2);if(d<R0||d>M)continue;const h=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const a=u+i*S,b=v+j*S;return[a,gh(a,b)-(Math.hypot(a,b)<R0+180?6:1.8),b];}),c=mul(arcCol(u+S/2,v+S/2),0.97+R()*0.05);face([h[0],h[1],h[2]],c,[u,-9000,v]);face([h[0],h[2],h[3]],mul(c,0.98),[u,-9000,v]);}}
  LS=F;
  // 塔・がれき・土手・奥の渦・宙に浮いた輪（js/arco.js）
  arcBody(F,gh,R);
  // ================= 陰影（奥の地平線の光を受ける）と世界の向き =================
  {const D=norm([-0.25,0.8,-0.5]);for(const f of F){if(f.sd)continue;/* 砂の吹きだまりは、まわりの砂と同じ色のまま */const n=f.n,s=n[0]*D[0]+n[1]*D[1]+n[2]*D[2],bk=0;const lt=(c,n,k)=>{const s=Math.max(0,n[0]*D[0]+n[1]*D[1]+n[2]*D[2]),b=clamp(n[0]*0.95+Math.abs(n[2])*0.42-0.12,0,1);/* 奥の地平線の側と、横を向いた面にも光を当て、手前の面は暗く落とす */return c.map((v,i)=>clamp(v*k*(0.55+0.66*s)*(1+0.5*b)+[74,40,15][i]*b,0,255));};if(f.vn){f.vn=f.vn.map(e=>[e[0],e[1],e[2],...lt(e.slice(3,6),e,255).map(v=>v/255)]);continue;}f.c=lt(f.c,n,1);}}
  const A=ARC.A,B=ARC.B,T=f=>{f.v=f.v.map(p=>arcW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=arcW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  GR.forEach(T);F.forEach(T);const Q=[],chunk=(L,o)=>{const put=c=>{const p=partOf(c,o);if(o&&o.wl)p.wl=1;/* 塔の壁の模様を描く印（js/game.js の arcWall） */Q.push(p);};let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){put(cur);cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)put(cur);};
  for(const S of[GR,F]){/* 面を120mの区画ごとに並べる（js/game.js の meshRg が、見える区画だけを手前から描けるように） */const K=new Map();for(const f of S){let x=0,z=0;for(const q of f.v){x+=q[0];z+=q[2];}const n=f.v.length,k=Math.floor(x/n/120+500)*1000+Math.floor(z/n/120+500);let a=K.get(k);if(!a)K.set(k,a=[]);a.push(f);}S.length=0;for(const k of[...K.keys()].sort((a,b)=>a-b))for(const f of K.get(k))S.push(f);}
  chunk(GR);chunk(F,{sun:1,wl:1});ARC.tris=GR.concat(F).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 霧の先の影：背の高い塔の列と、宙に浮いた輪（約30kmまで）
// アルコの近さ（0〜1）。燃える地平線の光と空に使う
function arcNear(){return ARC.s&&DRIVE.on?1-smooth01((Math.hypot(VEH.x-ARC.s.x,VEH.z-ARC.s.z)-2000)/1900):0;}
// 燃える地平線の絵：白く輝く帯と、右上へ吹き流れる炎の筋、もとの煙（1行ずつ作り、できてから使う）
function arcFire(){return wxMake('F',3840,448,(D,W,H,y)=>{const e=Math.max(0,1-(y+0.5)/H-0.075),A=new Float32Array(W),L=arcFire.L||(arcFire.L=(()=>{const R=rng(8117),o=[];for(let k=0;k<58;k++)o.push({x:(k+R()*0.9)/58,h:0.22+R()*R()*0.75,s:0.035+R()*0.075,p:1.25+R()*0.9,w:0.0008+R()*R()*0.0042,b:0.2+R()*0.8,q:R()*99});return o;})());
  for(const l of L){if(e>l.h)continue;const t=e/l.h,cx=(l.x+l.s*l.h*2.2*Math.pow(t,l.p)+0.0025*vnoise(t*5,l.q,3301))*W,w=(l.w*(1-t*0.55)*1+0.0008)*W,b=(0.35+l.b)*Math.pow(1-t,0.8)*clamp(0.72+0.75*fbm(t*9,l.q,3303,3),0.15,1.2),r=Math.ceil(w*6);for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(W-1,cx+r);x++){const d=(x-cx)/w*(1+0.28*vnoise(x/W*420-e*40,e*30+l.q,3307)),q=d<0?Math.exp(-d*d*0.9):Math.exp(-d*d*0.12)*0.55+Math.exp(-d*d*0.9)*0.45;/* 筋の右側へ、薄い煙がたなびく */A[x]=Math.max(A[x],b*q)+b*q*0.25;}}
  for(let x=0;x<W;x++){const s=fbm(x/W*27,e*9+x/W*6.4,3305,4),sm=clamp((0.62+s*1.9)*Math.exp(-e/0.2),0,1),gl=Math.min(1,1.5*Math.exp(-Math.pow(e/0.09,1.6))),v=clamp(A[x]+sm*0.55,0,1.2),i=(y*W+x)*4,f=Math.min(1,Math.min(x,W-1-x)/(W*0.16)),c=v<0.35?lerp3([70,34,16],[190,104,40],v/0.35):lerp3([190,104,40],[255,214,122],Math.min(1,(v-0.35)/0.55)),q=lerp3(c,[255,240,200],clamp(gl*1.25+Math.max(0,A[x]-0.75),0,1));D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255*clamp(v*1.15+gl*1.2,0,1)*smooth01(f);}});}
function arcSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(ARC.W==null)return;const g=ARC.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+g.far-30||dd>30000)return;
  const pr=p=>{const q=arcW(p[0],0,p[2]),ddx=q[0]-wx,ddz=q[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(ARC.W+p[1],qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m)),su=rx*ARC.A[0]+rz*ARC.A[1],sv=rx*ARC.B[0]+rz*ARC.B[1];
  // 手前の平原（塔が宙に浮いて見えないように）と、黒い渦の帯
  const band=(w,y0,y1,col)=>{c.fillStyle=col;c.beginPath();let n=0;for(let k=-12;k<=12;k++){const v=k/12*w,p=pr([su*v,y0*(1-Math.pow(k/12,4))+y1*Math.pow(k/12,4),sv*v]);if(p){n++?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}}for(const k of[1,-1]){const p=pr([su*w*k,y1,sv*w*k]);if(p)c.lineTo(p[0],p[1]);}c.fill();};
  {const q=1-smooth01((dd-4200)/2600);if(q>0.02){c.save();c.globalAlpha=q;band(9000,6,-420,cl(196,146,104));c.restore();}}band(720,9,-26,cl(74,66,66));
  c.fillStyle=cl(62,58,62);for(const t of arcTowers()){if(t[4]<48)continue;const w=t[3]*0.5*Math.abs(sv)+t[2]*0.5*Math.abs(su),a=pr([t[0]-su*w,-6,t[1]-sv*w]),b=pr([t[0]+su*w,t[4],t[1]+sv*w]);if(!a||!b)continue;c.fillRect(Math.min(a[0],b[0]),b[1],Math.max(1,Math.abs(b[0]-a[0])),Math.max(1,a[1]-b[1]));}
  c.strokeStyle=cl(70,62,64);c.lineWidth=Math.max(1,focal*15/dd);c.beginPath();let on=0;for(let k=0;k<=90;k++){const t=k/90,a=-1.9+t*6.283*3,r=570-280*t,p=pr([2150+Math.sin(a)*r,44+Math.pow(t,1.3)*162,1230+Math.cos(a)*r]);if(!p){on=0;continue;}on?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);on=1;}c.stroke();
  c.lineWidth=Math.max(1,focal*7/dd);c.beginPath();on=0;for(let k=0;k<=40;k++){const a=k/40*6.283,p=pr([2170+Math.sin(a)*240,268,1240+Math.cos(a)*265]);if(!p){on=0;continue;}on?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);on=1;}c.stroke();}

// ================= 巨大輸送船の残骸：二つ又の船首、崩れた塔、漠族の小屋の群れ、黒い土の尾根の輪（作者の絵 IMG_1257 2026-12-19） =================
// 遺跡の中の座標：u＝クレーターの中心の方（奥）、v＝絵の右が＋、y＝遺跡の地面から。船の座標：a＝船尾から船首（右手前）へ、c＝手前の横へ
SURF.push({name:'黒い土',spd:0.8,col:[72,68,68]},{name:'輸送船のまわりの荒れ地',spd:0.85,col:[128,108,92]});
const TRSURF=SURF.length-2;
function trsFrame(s){const L=Math.hypot(CRT.cx-s.x,CRT.cz-s.z),a=(CRT.cx-s.x)/L,b=(CRT.cz-s.z)/L;TRS.A=[a,b];TRS.B=[-b,a];TRS.s=s;TRS.W=s.h;
  TRS.c={name:s.name,x:s.x,z:s.z,h:s.h,r:600,far:2600,fa:5600,trs:1,own:1,f0:900,f1:10000};MAP.draws=(MAP.draws||MAP.cities).concat([TRS.c]);}
function trsL(x,z){const dx=x-TRS.s.x,dz=z-TRS.s.z;return[dx*TRS.A[0]+dz*TRS.A[1],dx*TRS.B[0]+dz*TRS.B[1]];}
function trsW(u,y,v){return[TRS.s.x+u*TRS.A[0]+v*TRS.B[0],y,TRS.s.z+u*TRS.A[1]+v*TRS.B[1]];}
function trsKeep(x,z,m){return !!TRS.s&&Math.hypot(x-TRS.s.x,z-TRS.s.z)<760+m;}
const trsAC=(a,c)=>[-0.27*a-0.963*c,0.963*a-0.27*c-30]; // 船の座標 → [u,v]
// ---- 黒い土の尾根：船を囲む輪と、外のくぼみの輪 ----
const TRPIT=[[-455,-250,74,26],[-560,-150,52,18],[-400,-440,96,34],[-560,-390,66,22],[-250,-600,72,24],[-480,270,92,36],[-590,170,50,18],[-420,450,84,30],[-250,610,70,24],[-610,330,56,20]];
const trsLane=(u,v)=>u<0?1-smooth01((Math.abs(v-25)-62-Math.max(0,-u-380)*0.5)/55):0;
function trsProf(u,v){const ru=u>0?285:350,rv=v>0?570:505,q=Math.hypot(u/ru,v/rv),d=Math.hypot(u,v),a=Math.atan2(v,-u),ca=Math.cos(a),sa=Math.sin(a);if(d<1)return 0;
  const R0=d/q,nz=fbm(ca*2.2+7,sa*2.2,2901,3),s=(q-1-nz*0.16)*R0,jag=0.55+0.75*vnoise(ca*5+20,sa*5,2903)+0.35*fbm(ca*14,sa*14,2905,2);
  const cr=(s,wi,wo)=>Math.pow(Math.max(0,1-(s<0?-s/wi:s/wo)),1.7);
  let h=cr(s,78,130)*64*jag*(1-trsLane(u,v))*(1-0.95*Math.exp(-Math.pow((a+1.75)/0.13,2)));
  for(const p of TRPIT){const du=u-p[0],dv=v-p[1],e=Math.hypot(du,dv);if(e>p[2]*2.4)continue;const b=Math.atan2(dv,du),n=0.5+0.8*vnoise(Math.cos(b)*2+p[0],Math.sin(b)*2,2907),k=cr(e-p[2]*(0.9+0.25*vnoise(Math.cos(b)*1.5,Math.sin(b)*1.5+p[1],2909)),p[2]*0.75,p[2]*0.9)*p[3]*1.35*n*(1-trsLane(u,v));h=Math.max(h,k)+Math.min(h,k)*0.25;}
  return h+fbm(u/38,v/38,2911,3)*3.2*smooth01((d-150)/150);}
function trsE(u,v){return Math.hypot(u*(u>0?2:1.15),v);}
function trsGround(x,z,h){if(TRS.W==null)return h;const l=trsL(x,z),e=trsE(l[0],l[1]);if(e>1000)return h;return h+(TRS.W+trsProf(l[0],l[1])-h)*(1-smooth01((e-730)/260));}
// まわりの元の地面の色（境目をなじませる）
function trsNat(u,v){const w=trsW(u,0,v),W=TRS.W;TRS.W=null;const t=surfAt(w[0],w[2]);TRS.W=W;return SURF[t].col;}
function trsCol(u,v){const H=hx,m=(x,y,k)=>lerp3(Array.isArray(x)?x:H(x),Array.isArray(y)?y:H(y),clamp(k,0,1)),e=trsE(u,v),n=fbm(u/46,v/46,2913,3),n2=fbm(u/9,v/15,2915,2),h=trsProf(u,v);
  let k=m(m('#37332f','#4c4744',0.5+n),m('#6a6564','#918b88',0.4+n2),smooth01((h-4)/30)*0.95);k=m(k,'#1d1b1b',clamp(n2*1.5-0.25,0,0.6));
  const st=fbm(u/34,v/260,2917,3);const o=m(m('#57504c','#75685d',0.5+n),'#b3895f',clamp(st*2.2,0,0.85));const z=smooth01((e-760+n*120)/190);return m(k,z>0?m(o,trsNat(u,v),z):o,smooth01((e-690+n*150)/230));}
function trsSurf(x,z){if(TRS.W==null)return -1;const l=trsL(x,z),e=trsE(l[0],l[1])+fbm(x/60,z/60,2919,2)*150;return e<730?TRSURF:e<960?TRSURF+1:-1;}
// ---- 船体：並んだ断面 [a,c,中心の高さ,半分の幅,半分の高さ] をなめらかにつなぐ ----
const TRH=[{id:0,n:64,P:[[-392,6,6,14,8],[-335,4,20,72,38],[-230,12,36,106,62],[-100,30,44,114,78],[20,50,46,104,82],[120,72,44,92,78],[220,92,38,72,66],[312,106,30,42,42],[372,112,26,7,8]]},
  {id:1,n:54,P:[[-250,-22,28,60,42],[-120,-55,42,90,68],[20,-86,46,88,76],[140,-112,44,76,70],[260,-130,40,56,55],[372,-142,34,33,35],[446,-148,30,6,8]]},
  {id:2,n:20,P:[[-420,62,6,10,6],[-345,66,17,38,20],[-250,78,20,44,24],[-165,92,16,20,15]]},
  {id:3,n:22,P:[[-400,-48,6,12,7],[-320,-46,20,46,30],[-230,-50,26,52,34],[-150,-58,24,24,22]]}];
function trsSec(L,t){const P=L.P,f=clamp(t,0,0.99999)*(P.length-1),i=Math.floor(f),q=f-i,g=k=>{const a=P[Math.max(0,i-1)][k],b=P[i][k],c=P[i+1][k],d=P[Math.min(P.length-1,i+2)][k];return 0.5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q);};return[g(0),g(1),g(2),Math.max(2,g(3)),Math.max(2,g(4))];}
// 塔の太さ [高さ,船の向きの半分,横の半分,中心のずれ]
const TRT=[[70,128,100,4],[112,104,84,3],[140,78,66,0],[185,64,55,-4],[240,56,48,-7],[300,50,44,-9],[360,44,38,-12],[402,33,30,-16]];
const TRTC=[-52,14];
function trsTw(y){const P=TRT;let i=0;while(i<P.length-2&&P[i+1][0]<y)i++;const q=clamp((y-P[i][0])/(P[i+1][0]-P[i][0]),0,1);return[1,2,3].map(k=>P[i][k]+(P[i+1][k]-P[i][k])*q);}
// ---- 漠族の小屋（見た目と当たりを同じにするため一度だけ決める）[u,v,高さ,幅,向き,底の高さ] ----
function trsHuts(){if(TRS.H)return TRS.H;const R=rng(8301),H=[];TRS.O=[];
  const edge=a=>{const L=TRH[0];let lo=0,hi=1;for(let k=0;k<14;k++){const m=(lo+hi)/2;trsSec(L,m)[0]<a?lo=m:hi=m;}const s=trsSec(L,lo);return s[1]+s[3]*0.86;},wd=a=>78*Math.exp(-Math.pow((a-20)/230,2))+16;
  for(let k=0;k<2500;k++){const a=-345+R()*690,w=wd(a),q=R()*R()*1.15,c=edge(a)-10+q*w,p=trsAC(a,c),up=(1-Math.min(1,q))*30*Math.exp(-Math.pow((a+60)/210,2));H.push([p[0],p[1],2.2+R()*3.6+up*(0.35+R()*0.75),1.6+R()*3,R()*3.14,0]);}
  for(let a=-340;a<=350;a+=26){const w=wd(a),p=trsAC(a,edge(a)-8+w*0.42);TRS.O.push([p[0],p[1],w*0.5+6,1]);}
  // 手前の大きなたまり場
  for(let k=0;k<420;k++){const a=R()*6.283,d=Math.pow(R(),0.7)*44;H.push([-470+Math.sin(a)*d*0.8,12+Math.cos(a)*d*1.15,2+R()*3.5+Math.pow(1-d/44,1.6)*34*R(),1.4+R()*2.4,R()*3.14,0]);}TRS.O.push([-470,12,42,1]);
  // 小さなたまり場：列になった天幕
  let n=0;for(let k=0;k<900&&n<30;k++){const u=-620+R()*860,v=-620+R()*1260,h=trsProf(u,v),q=Math.hypot(u/(u>0?285:350),v/(v>0?570:505));if(h>7||TRS.O.some(o=>Math.hypot(o[0]-u,o[1]-v)<o[2]+34))continue;if(trsHull(u,v,30))continue;if(trsLane(u,v)>0.05&&Math.abs(v-25)<48||Math.hypot(u+300,v-25)<70)continue;n++;
    const an=R()*3.14,rows=2+Math.floor(R()*3),len=12+R()*13;for(let r=0;r<rows;r++)for(let x=-len;x<len;x+=3+R()*2.5){if(R()<0.2)continue;const y=(r-(rows-1)/2)*5.5+R()*1.5;H.push([u+Math.cos(an)*x-Math.sin(an)*y,v+Math.sin(an)*x+Math.cos(an)*y,1.6+R()*2.4,1+R()*1.6,an,0]);}TRS.O.push([u,v,len*0.8+3,1]);}
  return TRS.H=H;}
function trsHull(u,v,m){for(const L of TRH)for(let k=0;k<=16;k++){const s=trsSec(L,k/16),p=trsAC(s[0],s[1]);if(Math.hypot(p[0]-u,p[1]-v)<s[3]*0.95+m)return true;}return false;}
function trsObs(){trsHuts();const O=[];for(const L of TRH)for(let k=0;k<=L.n/3;k++){const s=trsSec(L,k/(L.n/3)),p=trsAC(s[0],s[1]);O.push([p[0],p[1],s[3]*0.96,0]);}
  return O.concat(TRS.O).map(o=>{const w=trsW(o[0],0,o[1]);return{x:w[0],z:w[2],r:o[2],m:o[3]?'漠族の小屋':'輸送船の残骸'};});}
// 船の中にいたら、手前の広場へ出す（前のセーブ・地図で飛んだとき）
function trsOut(){if(!TRS.s||typeof VEH==='undefined')return false;const l=trsL(VEH.x,VEH.z);if(Math.hypot(l[0],l[1])>560||!trsObs.L&&!(trsObs.L=trsObs()))return false;if(!trsObs.L.some(o=>Math.hypot(o.x-VEH.x,o.z-VEH.z)<o.r-4))return false;
  const w=trsW(-300,0,25);VEH.x=w[0];VEH.z=w[2];VEH.v=0;VEH.y=groundH(w[0],w[2]);if(typeof recenterTerrain==='function')try{recenterTerrain();}catch(e){}return true;}
function trsParts(){const R=rng(8303),Y=TRS.W,GR=[],F=[],EM=[];let LS=GR;
  const hxa=a=>Array.isArray(a)?a:hx(a),mix=(a,b,t)=>lerp3(hxa(a),hxa(b),clamp(t,0,1)),mul=(a,k)=>hxa(a).map(v=>clamp(v*k,0,255)),pick=A=>A[Math.floor(R()*A.length)],add=(a,b,k)=>a.map((q,i)=>q+b[i]*(k==null?1:k)),sub=(a,b)=>a.map((q,i)=>q-b[i]),crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const face=(v,col,ref)=>{LS.push(polyFace(v,col,ref));},gh=(u,v)=>{const q=trsW(u,0,v);return groundH(q[0],q[2])-Y;},S3=(a,c,y)=>{const p=trsAC(a,c);return[p[0],y,p[1]];};
  const box=(c,X,Yy,Z_,a,b,d,col,top)=>{const P=(i,j,k)=>add(add(add(c,X,a*i),Yy,b*j),Z_,d*k);const q=(v,cc)=>face(v,cc||col,c);q([P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1)]);q([P(-1,-1,-1),P(-1,1,-1),P(-1,1,1),P(-1,-1,1)]);q([P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1)],top);q([P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)]);q([P(-1,-1,-1),P(1,-1,-1),P(1,1,-1),P(-1,1,-1)]);};
  const frame=N=>{const n=norm(N),x=norm(Math.abs(n[1])>0.9?crs(n,[0,0,1]):crs([0,1,0],n));return[x,n,crs(x,n)];};
  // 回した形（軸にそって [位置,半径]）
  const lathe=(o,ax,P,n,cf,gap)=>{const[X,N,Z]=frame(ax),pt=(p,k)=>{const a=k/n*6.28318;return add(add(add(o,N,p[0]),X,Math.cos(a)*p[1]),Z,Math.sin(a)*p[1]);};for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const g=gap||0;face([pt(P[i],k+g),pt(P[i+1],k+g),pt(P[i+1],k+1-g),pt(P[i],k+1-g)],cf(i,k),add(o,N,(P[i][0]+P[i+1][0])/2-(P[i+1][1]-P[i][1])*0.2));}};
  // ================= 地面 =================
  {const grid=(u0,u1,v0,v1,S,ok,dy)=>{const c={},g=(a,b)=>{const k=a+','+b;return c[k]||(c[k]=[a,gh(a,b)-dy(a,b),b]);};for(let u=u0;u<u1;u+=S)for(let v=v0;v<v1;v+=S){if(!ok(u+S/2,v+S/2))continue;const A=g(u,v),B=g(u+S,v),C=g(u+S,v+S),D=g(u,v+S),sl=Math.max(Math.abs(A[1]-C[1]),Math.abs(B[1]-D[1]))/(S*1.4);let k=trsCol(u+S/2,v+S/2);if(trsE(u,v)>760&&sl>0.6)k=mix(k,Math.sin((A[1]+C[1])*0.16)>0.2?'#9a664a':'#70503f',clamp((sl-0.6)*2,0,0.85));k=mul(k,0.96+R()*0.07);const rf=[u,-9000,v];face([A,B,C],k,rf);face([A,C,D],k,rf);}};
    grid(-690,420,-760,770,10,()=>true,()=>2);grid(-2400,2100,-2400,2400,40,(u,v)=>(u<-690||u>400||v<-760||v>750)&&Math.hypot(u,v)<2400,(a,b)=>a>=-700&&a<=430&&b>=-770&&b<=780?7:2.4);}
  LS=F;
  const CR=()=>mix(pick(['#d3bf8d','#c2ae7c','#b5a679','#dccb9e','#a99c74','#c9ab6e']),'#8b9176',R()<0.22?0.6:R()*0.16),DK=()=>pick(['#151312','#1f1b1a','#2c2624','#37302c','#4a4039','#231d1c']),RD=()=>pick(['#8e2a26','#a83a33','#6d211f']),JK=()=>R()<0.045?RD():R()<0.2?pick(['#8d7b55','#b09a68','#6f6450']):DK();
  // 船体の面：t＝前後、th＝断面の角度（0＝手前の横、90°＝上）
  const sp=(L,t,th,o)=>{const s=trsSec(L,t),c=Math.cos(th),y=Math.sin(th),e=q=>Math.sign(q)*Math.pow(Math.abs(q),0.84);return S3(s[0],s[1]+e(c)*(s[3]+o),s[2]+e(y)*(s[4]+o));},ctr=(L,t)=>{const s=trsSec(L,t);return S3(s[0],s[1],s[2]);};
  const sf=(L,t,th)=>{const p=sp(L,t,th,0),x=norm(sub(sp(L,t+0.004,th,0),sp(L,t-0.004,th,0))),z=norm(sub(sp(L,t,th+0.03,0),sp(L,t,th-0.03,0)));let n=crs(x,z);if(n[0]*(p[0]-ctr(L,t)[0])+n[1]*(p[1]-ctr(L,t)[1])+n[2]*(p[2]-ctr(L,t)[2])<0)n=n.map(q=>-q);return[p,x,norm(n),z];};
  const D2=0.01745,OP=[[0,178,52,44,24],[0,-120,66,62,17],[0,-262,34,40,15],[0,62,104,34,15],[1,60,70,40,14],[1,-110,60,50,20]];
  const hole=(L,a,th)=>{const d=th/D2,n=fbm(a/13,d/9,2931+L.id,2);if(L.id===0&&a>-318&&a<128&&d<14+n*20)return 1;if(L.id===2&&d<6+n*22)return 1;for(const o of OP)if(o[0]===L.id&&Math.hypot((a-o[1])/o[3],(d-o[2])/o[4])<1+n*0.5)return 1;return 0;};
  // 赤い印（枠と記号）
  const mark=(f,w,h)=>{const[p,x,n,z]=f,o=add(p,n,2.2),c=RD(),th=0.45,b=(dx,dz,a,d)=>box(add(add(o,x,dx),z,dz),x,n,z,a,0.25,d,c);b(0,h,w,th);b(0,-h,w,th);b(w,0,th,h);b(-w,0,th,h);for(let k=0;k<3;k++)R()<0.5?b(0,(R()-0.5)*h*1.3,w*0.6,th):b((R()-0.5)*w*1.2,0,th,h*0.65);};
  const plates=(n,M,wrap)=>{const G=Array.from({length:n*M},()=>null);for(let i=0;i<n;i++)for(let k=0;k<M;k++){if(G[i*M+k])continue;const q=R(),w=q<0.3?1:q<0.72?2:q<0.93?3:5,h=R()<0.5?1:R()<0.75?2:3,P={i,k,w,h,c:CR(),o:R()<0.14?1.6+R()*1.8:R()*0.9};for(let x=i;x<Math.min(n,i+w);x++)for(let y=k;y<Math.min(M,k+h);y++){if(G[x*M+y]){if(y===k)break;continue;}G[x*M+y]=P;}}return(i,k)=>i<0||k<0||i>=n||k>=M?null:G[i*M+k];};
  for(const L of TRH){const n=L.n,M=40,t0=-32*D2,t1=212*D2,PG=plates(n,M);
    for(let i=0;i<n;i++)for(let k=0;k<M;k++){const a0=i/n,a1=(i+1)/n,h0=t0+(t1-t0)*k/M,h1=t0+(t1-t0)*(k+1)/M,tm=(a0+a1)/2,hm=(h0+h1)/2,p=sp(L,tm,hm,0);if(p[1]<-5)continue;const s=trsSec(L,tm),c=ctr(L,tm),op=hole(L,s[0],hm);
      face([sp(L,a0,h0,op?-9:-1.1),sp(L,a1,h0,op?-9:-1.1),sp(L,a1,h1,op?-9:-1.1),sp(L,a0,h1,op?-9:-1.1)],op?pick(['#0e0c0c','#161212','#1d1715']):'#1b1715',c);
      if(op){const f=sf(L,tm,hm),q=s[3]/n*6;for(let z=0;z<4;z++){const l=1+R()*R()*7,w=0.6+R()*1.6;const o=add(add(add(f[0],f[1],(R()-0.5)*12),f[3],(R()-0.5)*9),f[2],-7+R()*8);R()<0.5?box(o,f[1],f[2],f[3],l,w,w,JK()):box(o,f[3],f[2],f[1],l,w,w,JK());}continue;}
      // 外板：ずれて重なる板と黒いすき間
      const Pt=PG(i,k),of=Pt.o,g=0.045,b0=a0+(a1-a0)*(PG(i-1,k)===Pt?0:g),b1=a1-(a1-a0)*(PG(i+1,k)===Pt?0:g),j0=h0+(h1-h0)*(PG(i,k-1)===Pt?0:g*1.3),j1=h1-(h1-h0)*(PG(i,k+1)===Pt?0:g*1.3);{let col=Pt.c;const st=fbm(p[2]/26,p[0]/26+p[1]/12,2937,3),s2=fbm(p[2]/7+p[0]/7,p[1]/30,2938,2);col=mix(col,'#7a6646',clamp(st*1.6,0,0.6));col=mix(col,'#8f7a52',clamp(s2*0.9,0,0.4));col=mix(col,'#5a4c3a',clamp((18-p[1])/30,0,0.55));col=mul(col,0.95+R()*0.06);face([sp(L,b0,j0,of),sp(L,b1,j0,of),sp(L,b1,j1,of),sp(L,b0,j1,of)],col,c);}
      // 細い継ぎ目・すり傷・さびのたれ
      {const f=sf(L,tm,hm),lq=(x,z,w,h,c2)=>{const o=add(add(add(f[0],f[1],x),f[3],z),f[2],of+0.22),P=(i,j)=>add(add(o,f[1],w*i),f[3],h*j);face([P(-1,-1),P(1,-1),P(1,1),P(-1,1)],c2,c);};const m=1+Math.floor(R()*3);for(let z=0;z<m;z++){const x=(R()-0.5)*8,y=(R()-0.5)*5,q=R();q<0.35?lq(x,y,1+R()*2.6,0.11,'#2b241e'):q<0.62?lq(x,y,0.11,0.8+R()*1.8,'#2b241e'):q<0.85?lq(x,y,0.16+R()*0.4,1+R()*2,mix('#7d5a36','#5f4a34',R())):lq(x,y,0.6+R()*1.3,0.5+R()*0.9,mul(CR(),0.8+R()*0.35));}}
      const r=R();if(r<0.42){const f=sf(L,tm,hm),o=add(add(add(f[0],f[1],(R()-0.5)*6),f[3],(R()-0.5)*4),f[2],of+0.3);if(r<0.17){const w=1+R()*2.6,h=0.5+R()*1.6;box(o,f[1],f[2],f[3],w,0.35,h,'#12100f');if(R()<0.5)box(add(o,f[2],0.2),f[1],f[2],f[3],w*1.25,0.25,0.3,'#e0d2a8');}else if(r<0.33)box(o,f[1],f[2],f[3],0.6+R()*3.4,0.5+R()*1.1,0.5+R()*1.4,mix(CR(),'#3a322a',R()*0.6));else if(r<0.385)box(o,f[1],f[2],f[3],4+R()*4,0.3,0.28,'#1a1614');else lathe(o,f[2],[[0,1.6+R()*2],[0.9,1.3+R()*1.4],[0.9,0.1]],8,(i)=>i?'#171312':CR());}
      if(R()<0.017&&L.id<2&&hm>20*D2&&hm<150*D2)mark(sf(L,tm,hm),3.5+R()*4,3+R()*2.6);}
    // 外板のふちの輪（縦の筋）と、背骨に並ぶ突起
    for(let i=2;i<n-1;i+=L.id<2?8+Math.floor(R()*7):9){const t=i/n;for(let k=0;k<M;k++){const h0=t0+(t1-t0)*k/M,h1=t0+(t1-t0)*(k+1)/M,s=trsSec(L,t),hm=(h0+h1)/2;if(hole(L,s[0],hm)||sp(L,t,hm,0)[1]<-4)continue;const e=0.0022;face([sp(L,t-e,h0,2.4),sp(L,t+e,h0,2.4),sp(L,t+e,h1,2.4),sp(L,t-e,h1,2.4)],mix('#cdbb8a','#8d7b55',R()),ctr(L,t));face([sp(L,t+e,h0,2.4),sp(L,t+e,h0,-1),sp(L,t+e,h1,-1),sp(L,t+e,h1,2.4)],'#3a3027',sp(L,t,hm,0));face([sp(L,t-e,h0,2.4),sp(L,t-e,h0,-1),sp(L,t-e,h1,-1),sp(L,t-e,h1,2.4)],'#3a3027',sp(L,t,hm,0));}}
    for(let i=0;i<n*1.5;i++){const t=0.05+R()*0.9,th=(60+R()*60)*D2,s=trsSec(L,t);if(hole(L,s[0],th))continue;const f=sf(L,t,th),h=2+R()*R()*11;box(add(f[0],f[2],h/2),f[1],f[2],f[3],0.5+R()*1.6,h/2,0.5+R()*1.4,R()<0.3?DK():CR());if(R()<0.22)box(add(f[0],[0,1,0],h+6),[1,0,0],[0,1,0],[0,0,1],0.18,7,0.18,'#2a2422');}}
  // 裂け目のまわりの大きな円い機械（手前の船首）と丸いふくらみ
  const pod=(p,ax,r,l)=>{lathe(p,ax,[[-l,r*0.35],[-l*0.8,r*0.75],[-l*0.35,r],[l*0.35,r],[l*0.8,r*0.75],[l,r*0.35],[l*1.04,0.1]],14,()=>mul(CR(),1.02),0.03);for(const e of[-0.36,0.34])lathe(add(p,norm(ax),e*l),ax,[[-0.7,r*1.05],[0.7,r*1.05]],14,()=>'#3c332a');for(let k=0;k<7;k++){const a=R()*6.28,[X,N,Z]=frame(ax),d=add(X.map(q=>q*Math.cos(a)),Z,Math.sin(a));box(add(add(p,d,r*1.0),N,(R()-0.5)*l*0.7),N,d,crs(N,d),1+R()*2.4,0.5,0.7+R()*1.6,R()<0.25?RD():'#171312');}};
  const near=(L,a)=>{let lo=0,hi=1;for(let k=0;k<14;k++){const m=(lo+hi)/2;trsSec(L,m)[0]<a?lo=m:hi=m;}return lo;},on=(id,a,d,o)=>{const L=TRH[id],f=sf(L,near(L,a),d*D2);return{p:add(f[0],f[2],o||0),x:f[1],n:f[2],z:f[3]};};
  {const q=on(0,186,50,-6);lathe(q.p,q.n,[[0,22],[6,22],[6,18.5],[9,18.5],[9,14],[13,14],[14,10],[17,9],[17,4.5],[15,4.5],[15,0.1]],20,(i)=>i%2?mul('#8e7c55',0.9+R()*0.2):i===8||i===9?'#100e0d':CR(),0.02);for(let k=0;k<14;k++){const a=k/14*6.283,d=add(q.x.map(v=>v*Math.cos(a)),q.z,Math.sin(a));box(add(add(q.p,d,20),q.n,8),d,q.n,crs(d,q.n),1.2,2.5,0.8,R()<0.4?RD():'#26201d');}}
  {const ax=(a,c)=>{const p=trsAC(a,c),o=trsAC(0,0);return norm([p[0]-o[0],0.12,p[1]-o[1]]);};
    let q=on(0,-300,84,11);pod(q.p,ax(1,0.2),15,21);q=on(0,150,74,9);pod(q.p,ax(0.4,1),12,15);q=on(0,62,74,12);pod(q.p,ax(1,0.3),12,20);q=on(0,-18,66,7);pod(q.p,ax(1,-0.3),11,15);q=on(1,170,100,5);pod(q.p,ax(1,0),8,16);q=on(1,-60,104,6);pod(q.p,ax(1,0.5),10,14);}
  // 塔の手前の大きな丸屋根と、先に玉の付いた柱
  {const o=S3(72,-16,104);lathe(o,[0,1,0],[[-34,64],[-20,58],[-8,47],[-5,44]],26,()=>CR(),0.025);lathe(o,[0,1,0],[[-5,41],[7,40],[18,35],[27,26],[32,14],[34,0.1]],22,()=>mul(CR(),1.05),0.025);lathe(o,[0,1,0],[[-36,62],[-6,44],[-5,42],[8,38],[26,24],[32,1]],20,()=>'#191513');for(const e of[[-5,46],[-21,60]])lathe(add(o,[0,e[0],0]),[0,1,0],[[-1.4,e[1]],[1.4,e[1]]],26,()=>R()<0.3?'#2a2320':'#93815a');
    for(let k=0;k<30;k++){const a=R()*6.283,r=43+R()*18,y=-6-(r-43)*1.2;box(add(o,[Math.sin(a)*r,y+1.5,Math.cos(a)*r]),[Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)],1+R()*3,1+R()*3,1+R()*1.4,JK());}
    const m=add(o,add([0,30,0],trsAC(-22,-4).concat(0).slice(0,1).concat(0,0),0));const b=S3(54,-20,128);lathe(b,[-0.02,1,0.06],[[0,7],[14,4.6],[34,3.6],[46,4.2]],12,(i,k)=>k%3?CR():'#5e5140',0.03);for(let y=8;y<44;y+=6)lathe(add(b,[0,y,y*0.06]),[0,1,0],[[-0.5,5.4],[0.5,5.4]],10,()=>'#2d2622');pod(add(b,[0,52,3]),[0.1,0.25,1],9,10);
    for(const[a,c,d]of[[96,30,70],[108,2,80],[40,44,66]]){const p=S3(a,c,d+14);mark([p,[0,0,1],norm([-0.75,0.62,0]),norm([0.62,0.75,0])],6,4.5);}}
  // 船首の間へ流れる、折り重なったひだ
  for(let w=0;w<7;w++){const P=[];for(let k=0;k<=16;k++){const t=k/16,a=60+w*15+t*(120-w*5),c=-38+w*7+t*t*(38-w*3)-10*t,y=112-w*3-Math.pow(t,2.2)*(88-w*4);P.push(S3(a,c,y));}for(let k=0;k<16;k++){const p=P[k],q=P[k+1],x=norm(sub(q,p)),z=norm(crs(x,[0,1,0])),n=crs(z,x),l=Math.hypot(...sub(q,p));box(p.map((v,i)=>(v+q[i])/2),x,n[1]<0?n.map(v=>-v):n,z,l*0.47,4.5,4.2,mul(CR(),0.98),null);if(k%2===0)box(add(p.map((v,i)=>(v+q[i])/2),n[1]<0?n.map(v=>-v):n,4.8),x,n,z,l*0.2,0.5,1.5,'#1c1715');}}
  // 船首の先の砲身・けん引の柱
  for(const[id,a]of[[0,371],[1,445]]){const L=TRH[id],p=ctr(L,0.995),q=ctr(L,0.95),d=norm(sub(p,q));lathe(add(p,d,-8),d,[[0,8.5],[9,7.5],[10,4],[16,3.4],[16.5,1.6],[38,1.1],[38,0.1]],12,(i)=>i%2?'#8c7a53':CR(),0.02);}
  {const p=on(1,395,60,0).p;box(add(p,[0,9,16]),norm([0.1,0.45,1]),norm([0,1,-0.45]),[1,0,0],22,0.5,0.5,'#b9a878');}
  // ================= 塔：左は外板、右は割れて中の床が見える =================
  {const tp=(y,f,o)=>{const[wa,wc,of]=trsTw(y),e=q=>Math.sign(q)*Math.pow(Math.abs(q),0.72),dr=fbm(Math.cos(f)*1.5+3,y/40,2941,2)*9;return S3(TRTC[0]+of+e(Math.cos(f))*(wa+o+dr),TRTC[1]+e(Math.sin(f))*(wc+o+dr),y);},tc=y=>S3(TRTC[0]+trsTw(y)[2],TRTC[1],y);
    const N=44,y0=78,dy=5.6,NR=Math.round((402-y0)/dy),top=f=>388+fbm(Math.cos(f)*3,Math.sin(f)*3,2943,2)*46-(Math.cos(f)>0.2?10:0);
    const cl=(y,d)=>{const n=fbm(y/17,d/24,2945,2)*38;if(y>296&&y<366)return d>-40+n*0.4&&d<60+n?1:d>96+n||d<-70?1:(y>316&&y<322||y>344&&y<349?0:1);if(y<128)return d>70+n||d<-60+n?1:y<104?1:0;return d>64+n*0.7&&d<300+n*0.5?1:0;};const TG=plates(N,NR);
    for(let i=0;i<NR;i++)for(let k=0;k<N;k++){const ya=y0+i*dy,yb=ya+dy,f0=k/N*6.28318,f1=(k+1)/N*6.28318,fm=(f0+f1)/2;let d=fm/D2;if(d>270)d-=360;const c=tc((ya+yb)/2);if(yb>top(fm))continue;const C=cl((ya+yb)/2,d);
      const bo=C?-1.2:-15;face([tp(ya,f0,bo),tp(ya,f1,bo),tp(yb,f1,bo),tp(yb,f0,bo)],C?'#1a1614':pick(['#0f0d0d','#171312','#211a18']),c);
      const p=tp((ya+yb)/2,fm,0),nn=norm(sub(p,c)),N0=norm([nn[0],0.02,nn[2]]),X=norm(crs([0,1,0],N0)),UP=[0,1,0];
      if(C){const of=R()<0.16?2+R()*2.5:R()*1.1,g=0.045,dv=f1-f0,Pt=TG(k,i),l=TG(k-1,i)===Pt,rr=TG(k+1,i)===Pt,dn=TG(k,i-1)===Pt,uu=TG(k,i+1)===Pt;{const h0=f0+dv*(l?0:g),h1=f1-dv*(rr?0:g),ya2=ya+(dn?0:0.3),yb2=yb-(uu?0:0.3),o2=Pt.o;let col=mix(Pt.c,'#6d5c43',clamp(fbm(d/18,ya/50,2947,3)*1.6,0,0.55));face([tp(ya2,h0,o2),tp(ya2,h1,o2),tp(yb2,h1,o2),tp(yb2,h0,o2)],mul(col,0.95+R()*0.07),c);}
        const r=R(),o=add(add(add(p,X,(R()-0.5)*4),UP,(R()-0.5)*3),N0,of+0.4);if(r<0.2)box(o,X,UP,N0,0.5+R()*2,0.6+R()*1.9,0.35,'#13100f');else if(r<0.36)box(o,X,UP,N0,0.5+R()*2.6,0.4+R()*1.6,0.6+R()*1.6,mix(CR(),'#443a2e',R()*0.6));else if(r<0.42)box(o,X,UP,N0,0.3,2+R()*6,0.4,'#1d1816');else if(r<0.437)mark([o,X,N0,UP],3+R()*2,2.6+R()*2);}
      else for(let z=0;z<5;z++){const o=add(add(add(p,X,(R()-0.5)*8),UP,(R()-0.5)*5),N0,-14+R()*14),l=0.8+R()*R()*7,w=0.4+R()*1.1,q=R();q<0.4?box(o,X,UP,N0,l,w,w,JK()):q<0.7?box(o,X,UP,N0,w,l*0.8,w,JK()):box(o,X,UP,N0,w,w,l,JK());}}
    // 割れた側に重なる床と手すり（上から見て扇形）
    for(const[yy,n,o,f0,f1]of[[246,6,13,-62,86],[280,2,8,-60,80],[324,1,10,-66,84],[352,2,9,-70,96],[200,4,4,-50,74],[170,3,1,-46,70],[140,3,-2,-40,66],[372,3,2,-60,80]])for(let z=0;z<n;z++){const y=yy-z*6.6,K=18,oo=o-z*1.4+R()*2;for(let k=0;k<K;k++){if(R()<0.09)continue;const a=(f0+(f1-f0)*k/K)*D2,b=(f0+(f1-f0)*(k+1)/K)*D2,c=tc(y),P=(f,e,h)=>{const p=tp(y,f,e);return[p[0],y+h,p[2]];},co=R()<0.25?'#5a4c3b':mix(CR(),'#6a5b45',0.3);face([P(a,oo,0),P(b,oo,0),P(b,-13,0),P(a,-13,0)],mix(co,'#3a3029',0.4),[c[0],-900,c[2]]);face([P(a,oo,-1.5),P(b,oo,-1.5),P(b,oo,0),P(a,oo,0)],co,c);face([P(a,oo,-1.5),P(b,oo,-1.5),P(b,-13,-1.5),P(a,-13,-1.5)],'#141110',[c[0],9000,c[2]]);
        if(R()<0.6)face([P(a,oo,1.6),P(b,oo,1.6),P(b,oo,2),P(a,oo,2)],'#2a2320',c);if(R()<0.5){const p=P(a,oo,1);box(p,[1,0,0],[0,1,0],[0,0,1],0.2,1.2,0.2,'#2a2320');}if(R()<0.12){const p=P((a+b)/2,oo,0),q=norm(sub(p,c));box(add(p,[q[0],0,q[2]],5),[q[0],0,q[2]],[0,1,0],norm(crs(q,[0,1,0])),6,0.25,0.25,'#2a2320');}}}
    // てっぺん：欠けた柱、横倒しの大きな筒、細い棒
    const t=tc(398);for(let k=0;k<70;k++){const a=R()*6.283,r=Math.sqrt(R())*30,h=3+R()*R()*26*(Math.cos(a)<0?1.2:0.8),p=add(t,[...trsAC(Math.cos(a)*r,Math.sin(a)*r),0]);const q=trsAC(Math.cos(a)*r,Math.sin(a)*r),q0=trsAC(0,0);box([t[0]+q[0]-q0[0],384+h/2,t[2]+q[1]-q0[1]],[1,0,0],[0,1,0],[0,0,1],1.2+R()*4,h/2+8,1.2+R()*4,R()<0.45?CR():JK());}
    {const q0=trsAC(0,0),w=(a,c)=>{const q=trsAC(a,c);return[q[0]-q0[0],q[1]-q0[1]];},p=w(16,6);pod([t[0]+p[0],421,t[2]+p[1]],[...w(1,0.25).slice(0,1),0.06,w(1,0.25)[1]],11,19);for(const[a,c,h]of[[-18,0,448],[-14,8,436],[10,-6,444],[22,4,446],[2,10,430]]){const z=w(a,c);box([t[0]+z[0],(h+395)/2,t[2]+z[1]],[1,0,0],[0,1,0],[0,0,1],0.4,(h-395)/2,0.4,'#2a2320');}box([t[0]+w(-18,0)[0],449,t[2]+w(-18,0)[1]],[1,0,0],[0,1,0],[0,0,1],1,1,1,RD());}
    // 左のふちの丸いふくらみと、四方へ突き出す細い棒
    for(const[y,d,r]of[[330,172,7],[312,158,9],[246,168,8],[222,150,7],[190,176,10],[160,140,9],[300,36,7],[132,118,10]]){const f=d*D2,p=tp(y,f,r*0.35),n=norm(sub(p,tc(y)));pod(p,[n[0],0.1,n[2]],r,r*0.9);}
    for(let k=0;k<46;k++){const f=R()*6.283,y=120+R()*262,p=tp(y,f,0),n=norm(sub(p,tc(y))),l=4+R()*9;box(add(p,n,l),n,[0,1,0],norm(crs(n,[0,1,0])),l,0.22,0.22,'#241e1b');}
    // 丸い舷窓
    for(const[y,d,r]of[[336,70,6.5],[328,112,4],[268,120,4.5],[206,104,5]]){const f=d*D2,p=tp(y,f,2.2),n=norm(sub(p,tc(y)));lathe(p,[n[0],0,n[2]],[[0,r],[1.6,r],[1.6,r*0.66],[0.6,r*0.6],[0.6,0.1]],14,(i)=>i>2?'#0f0d0c':i===1?'#8f7d56':CR());}
    // 塔のすそ：船体へ流れ落ちる段と柱
    for(let k=0;k<150;k++){const f=R()*6.283,e=R()*34,y=110-e*0.55,p=tp(90,f,e),h=5+R()*18*(1-e/40);box([p[0],y+h/2-9,p[2]],norm([Math.cos(f),0,Math.sin(f)]),[0,1,0],norm([-Math.sin(f),0,Math.cos(f)]),2+R()*5,h/2+6,2+R()*4,R()<0.5?CR():JK(),R()<0.4?CR():null);}}
  // ================= 漠族の小屋の群れ =================
  const HC=['#1c1816','#26201d','#332a25','#41352c','#15120f','#2d2522'],HT=['#a07a48','#7f6240','#c29a5d','#5d4a37','#8c7452','#3a302a'];
  for(const h of trsHuts()){const[u,v,hh,w,an]=h,g=gh(u,v),X=[Math.cos(an),0,Math.sin(an)],Z=[-Math.sin(an),0,Math.cos(an)],r=R();
    if(hh<4&&r<0.4){const a=[u,g+hh,v],P=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[u+(X[0]*i+Z[0]*j)*w,g-0.6,v+(X[2]*i+Z[2]*j)*w]),c=pick(HT);for(let k=0;k<4;k++)face([P[k],P[(k+1)%4],a],mul(c,0.8+R()*0.3),[u,g-5,v]);continue;}
    box([u,g+hh/2-0.6,v],X,[0,1,0],Z,w*(0.7+R()*0.5),hh/2+0.6,w*(0.6+R()*0.5),pick(HC),pick(HT));
    if(hh>5)for(let k=0;k<hh/4;k++)box([u+(R()-0.5)*w*1.4,g+2+R()*(hh-2),v+(R()-0.5)*w*1.4],X,[0,1,0],Z,w*(0.5+R()*0.7),0.4+R()*0.9,w*(0.5+R()*0.7),R()<0.05?RD():R()<0.4?pick(HT):pick(HC),pick(HT));
    if(R()<0.16)box([u,g+hh+2,v],[1,0,0],[0,1,0],[0,0,1],0.16,2.6+R()*2,0.16,'#1a1614');if(R()<0.05){const y=g+hh+4;face([[u,y,v],[u,y+1.4,v],[u-0.4,y+0.9,v+2.8],[u-0.4,y-0.2,v+2.6]],RD(),[u+50,y,v]);}
    if(R()<0.13){LS=EM;box([u-X[0]*0-(w+0.3)*0.7,g+1+R()*Math.max(1,hh-2),v],[1,0,0],[0,1,0],[0,0,1],0.35,0.5,0.6,pick(['#ffb35a','#ff7a3a','#ffd48a','#ff4a36']));LS=F;}}
  // まわりに落ちた外板と部品
  for(let k=0;k<620;k++){const a=R()*6.283,d=110+R()*440,u=Math.sin(a)*d*0.62-30,v=Math.cos(a)*d;if(trsProf(u,v)>12||u<-240&&trsLane(u,v)>0.2)continue;const s=0.6+R()*R()*4,X=norm([R()-0.5,(R()-0.5)*0.6,R()-0.5]),N=norm(crs(X,[R()-0.5,0.1,1]));box([u,gh(u,v)+s*0.15,v],X,N,crs(X,N),s*(0.6+R()),s*(0.15+R()*0.4),s*(0.4+R()*0.6),R()<0.35?mul(CR(),0.8):DK());}
  // 塔と船体の灯り
  LS=EM;for(let k=0;k<60;k++){const L=TRH[k%2],t=0.1+R()*0.8,f=sf(L,t,(10+R()*110)*D2);box(add(f[0],f[2],1.6),f[1],f[2],f[3],0.7,0.3,0.5,pick(['#ff5a40','#ffb35a','#ff3a30']));}LS=F;
  // ================= 陰影と世界の向き =================
  {const D=norm([-0.5,0.78,0.2]);for(const f of F){const n=f.n,s=n[0]*D[0]+n[1]*D[1]+n[2]*D[2];f.c=f.c.map(v=>clamp(v*(0.5+0.62*Math.max(0,s)+0.12*Math.max(0,n[1])),0,255));}}
  const A=TRS.A,B=TRS.B,T=f=>{f.v=f.v.map(p=>trsW(p[0],p[1]+Y,p[2]));const n=f.n;f.n=[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]];if(f.vn)f.vn=f.vn.map(e=>[e[0]*A[0]+e[2]*B[0],e[1],e[0]*A[1]+e[2]*B[1],e[3],e[4],e[5]]);f.s=shadeOf(f.n);f.fc=trsW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  GR.forEach(T);F.forEach(T);EM.forEach(T);const Q=[],chunk=(L,o)=>{let cur=[],n=0;for(const f of L){if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  chunk(GR);chunk(F,{sun:1});chunk(EM,{em:1,glow:0.35});TRS.tris=GR.concat(F,EM).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// 霧の先の影：船体と塔（約30kmまで）
function trsSky(c,wx,wz,fx,fz,rx,rz,yAt,lt,wk){if(TRS.W==null)return;const g=TRS.c,dd=Math.hypot(g.x-wx,g.z-wz);if(dd<=g.r+g.far-30||dd>30000)return;
  const pr=p=>{const q=trsW(p[0],0,p[2]),ddx=q[0]-wx,ddz=q[2]-wz,qz=ddx*fx+ddz*fz;if(qz<200)return null;return[CW/2+focal*(ddx*rx+ddz*rz)/qz,yAt(TRS.W+p[1],qz)];};
  const m=clamp(0.2+dd/26000+wk*0.6,0,0.92),L=Math.max(0.3,lt),cl=(r,gg,b)=>rgb(lerp3([r*L,gg*L,b*L],HAZE,m)),su=rx*TRS.A[0]+rz*TRS.A[1],sv=rx*TRS.B[0]+rz*TRS.B[1];
  const poly=(P,col)=>{c.fillStyle=col;c.beginPath();let n=0;for(const p of P){const q=pr(p);if(!q)return;n++?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);}c.fill();};
  const at=(a,cc,y)=>{const p=trsAC(a,cc);return[p[0],y,p[1]];};
  for(const L of[TRH[1],TRH[0]]){const U=[],D=[];for(let k=0;k<=18;k++){const s=trsSec(L,k/18);U.push(at(s[0],s[1],s[2]+s[4]));D.unshift(at(s[0],s[1],-14));}poly(U.concat(D),cl(L.id?150:170,L.id?134:152,L.id?100:112));}
  {const U=[],D=[],o=trsAC(TRTC[0],TRTC[1]);for(const[y,wa,wc]of TRT){const w=wa*0.9;U.push([o[0]-su*w,y,o[1]-sv*w]);D.unshift([o[0]+su*w,y*(y>390?0.97:1),o[1]+sv*w]);}poly(U.concat(D),cl(158,140,104));}
  {const P=[];for(let k=0;k<=30;k++){const w=(k/30*2-1)*620;P.push([su*w,-4+(8+38*vnoise(k*1.7,3,2951))*Math.pow(Math.sin(Math.PI*k/30),0.6),sv*w]);}P.push([su*600,-9,sv*600],[-su*600,-9,-sv*600]);poly(P,cl(84,78,76));}}

/* ================= ペン画と水彩の風景（作者の希望 2026-12-19「この画像のような効果をゲーム中も風景に」） =================
   運転中の風景（地面・岩・目印・街・遺跡）だけを別の絵に描き、輪郭線・影の斜線・絵の具のにじみ・紙のざらつきを重ねてから画面へ移す。
   車両はそのあとに今までどおり描くので、見た目は変わらない。切り替えは「≡」→「🖋 ペン画の風景」（端末に覚える：crawlerPen）。
   輪郭線は奥行きの変わり目から出す（奥行きの逆数は平らな面の上では一直線に変わるので、折れ目と段差だけが残る）。 */
const PEN={on:false,bad:false,w:0,h:0,act:false};
// オン・オフは「≡」→「🎬 風景の見せ方」で選ぶ（js/cine.js の lookSet）
const PEN_VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const PEN_FS=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D uC,uD,uN;uniform vec2 uRes,uF,uNF,uVeh,uRot;uniform vec3 uR,uU,uW,uEye,uLD,uHaze,uLight;uniform float uS,uN0;uniform vec4 uPn[4],uVp; // 調整できる値（js/tune.js）。uVp＝車両に掛ける倍率（線・線の多さ・にじみ・斜線。風景は全部1）
out vec4 o;
float W(vec2 q){float d=texture(uD,q/uRes).r*2.-1.;return((uNF.y+uNF.x)-d*(uNF.y-uNF.x))/(2.*uNF.x*uNF.y);}
vec3 ray(vec2 q){vec2 n=q/uRes*2.-1.;return uW+uR*(n.x/uF.x)+uU*(n.y/uF.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec4 tx(vec2 p){return texture(uN,p);}
vec3 Cc=vec3(0.);
#ifdef VEH
// 車両だけの絵は、描いた所の濃さが掛かった色で入っている。何もない所は、真ん中の色で代わりをする
vec4 px(vec2 p){vec4 t=texture(uC,p);t.rgb/=max(t.a,.004);return t;}
vec3 cx(vec2 p){vec4 t=px(p);return t.a<.5?Cc:t.rgb;}
#else
vec4 px(vec2 p){return texture(uC,p);}
vec3 cx(vec2 p){return texture(uC,p).rgb;}
#endif
void main(){
  vec2 q=gl_FragCoord.xy;vec4 pn=tx(q/(uS*256.)),pb=tx(q/(uS*1500.)+.37);
  vec2 wob=(tx(q/(uS*420.)).rg-.5)*uPn[2].w*uS;vec2 e=clamp(floor(q+wob)+.5,vec2(4.5),uRes-4.5);    // 手で引いた線のゆれ（奥行きは画素の真ん中で読む）
  float ang=uS/(uF.y*uRes.y*.5),g=max(1.,floor(uS*(.7+.8*pb.b)*uPn[0].y+.5));
  vec4 C=px(q/uRes);Cc=C.rgb;float w0=W(q),z=1./w0;
  // 輪郭線
  float a=W(e),l=W(e-vec2(g,0)),r=W(e+vec2(g,0)),d=W(e-vec2(0,g)),u=W(e+vec2(0,g));
  float k=g/uS*ang,mx=max(max(a,max(l,r)),max(d,u));
  float lp=max(abs(l+r-2.*a),abs(u+d-2.*a))/(mx*k),gr=max(abs(l-r),abs(u-d))/(2.*mx*k);
  float zl=1./mx;
#ifdef VEH
  if(z>uNF.y*.9){w0=mx;z=zl;} // ふちの点は、となりの車両の奥行きで前後を決める
#endif
  float ed=smoothstep(.42,1.15,lp*uPn[0].z*uVp.y/(1.+gr*.8));
  vec3 cl=cx((e-vec2(g,0))/uRes),cr=cx((e+vec2(g,0))/uRes),cd=cx((e-vec2(0,g))/uRes),cu=cx((e+vec2(0,g))/uRes);
  float bl=max(.06,lum(uLight)*.5),ce=max(abs(lum(cl)-lum(cr)),abs(lum(cu)-lum(cd)))/(bl+lum(cl+cr+cd+cu)*.25);
  ed=max(ed,smoothstep(.16,.42,ce*uPn[0].z*uVp.y)*.75);
  vec3 cm=(cl+cr+cd+cu)*.25;float fg=max(smoothstep(.03,.2,distance(cm,uHaze)),1.-smoothstep(50.,160.,zl));
  ed*=fg*mix(1.,.6,smoothstep(80.,2200.,zl))*(.62+.5*pb.g);
#ifdef VEH
  // 手すり・アンテナなど細い物は、線で太らせない（まわり8点のうち、同じ奥行きの点の数で太さを見る）
  float th=0.;for(int i=0;i<8;i++){float an=float(i)*.7854+.3;vec2 rp=e+floor(vec2(cos(an),sin(an))*4.5*uS+.5);th+=step(abs(W(rp)-mx),mx*.035);}
  ed*=mix(.22,1.,smoothstep(1.5,3.6,th));
  #define PV mix(1.,uPn[2].x,.45)
  #define PY uPn[2].z*.5
#else
  #define PV uPn[2].x
  #define PY uPn[2].z
#endif
  // にじみと紙
  float sky=1.-C.a;vec3 c=C.rgb;
  if(C.a>.01){
    vec3 rd=ray(q),P=uEye+rd*z;vec2 h=vec2(P.x*uRot.x-P.z*uRot.y,P.x*uRot.y+P.z*uRot.x)+uVeh;vec3 X=vec3(h.x,P.y+uN0,h.y); // 世界に貼り付く位置（走っても模様が流れない）
    float px=z*ang;
    // 面の向き（まわりの奥行きの近い方から）
    float nb=ceil(uS*2.),wl=W(q-vec2(nb,0)),wr=W(q+vec2(nb,0)),wd=W(q-vec2(0,nb)),wu=W(q+vec2(0,nb));
    vec3 dx=abs(wl-w0)<abs(wr-w0)?rd*z-ray(q-vec2(nb,0))/wl:ray(q+vec2(nb,0))/wr-rd*z;
    vec3 dy=abs(wd-w0)<abs(wu-w0)?rd*z-ray(q-vec2(0,nb))/wd:ray(q+vec2(0,nb))/wu-rd*z;
    vec3 n=normalize(cross(dx,dy));if(dot(n,rd)>0.)n=-n;float nl=dot(n,uLD);
    float lv=log2(max(px,1e-4)),li=floor(lv),lf=smoothstep(0.,1.,lv-li),p0=exp2(li);
    // 絵の具の濃淡：遠さに合わせて模様の大きさを2倍ずつ変え、間はなじませる
    vec2 sv=vec2(X.x+X.y*.63,X.z+X.y*.47);
    vec4 m0=tx(sv/(p0*170.)),m1=tx(sv/(p0*340.)),M=mix(m0,m1,lf);vec4 b0=tx(sv/(p0*900.)+.2),b1=tx(sv/(p0*1800.)+.2),B=mix(b0,b1,lf);
    float L0=lum(c);
    vec3 av=(cx((q+vec2(3.2,1.)*uS)/uRes)+cx((q+vec2(-1.,3.2)*uS)/uRes)+cx((q-vec2(3.2,1.)*uS)/uRes)+cx((q-vec2(-1.,3.2)*uS)/uRes))*.25;
    c+=clamp((c-av)*.55,-.12,.12);                                        // 絵の具のふちが濃くなる
    float gy=lum(c);c=max(vec3(0.),mix(vec3(gy),c,uPn[1].w));
    float lt=max(.12,lum(uLight)),s=clamp(gy/lt,0.,1.4);
    float st=(floor(s*6.+(B.r-.5)*1.1)+.5+smoothstep(.35,.65,fract(s*6.+(B.r-.5)*1.1))-.5)/6.;c*=mix(1.,clamp(st/max(s,.02),.8,1.3),uPn[2].y); // 塗りの段
    c*=1.+((B.g-.45)+(M.r-.5))*uPn[1].y*uVp.z;
#ifdef VEH
    // 大きな色むら：明るくにじむ所と濃くたまる所。暖かい色と冷たい色へ少しふれる
    vec4 V0=tx(sv/7.3+.13),V1=tx(sv/2.6+.61);float vw=(V0.r-.46)*1.1+(V1.g-.45)*.55,vt=V0.b-.5;
    c*=1.+vw*.5*uVp.z;c*=1.+vec3(.16,.0,-.16)*vt*uVp.z;
    c=mix(c,c*.72,smoothstep(.035,.0,abs(vw-.10))*.30*min(1.,uVp.z)*smoothstep(.02,.006,px)); // 乾いたにじみのふちの線
#endif
    c=lt*pow(max(c/lt,0.),vec3(PV));float wp=smoothstep(.52,.78,B.b+(M.r-.5)*.2);c=mix(c,vec3(1.,.965,.9)*lt*1.02,PY+.05*wp);c*=1.+.07*wp; // 明るくして、紙の白が透ける
    float em=smoothstep(1.2,1.6,L0/lt);c=mix(c,C.rgb,em);                  // 灯りのともる窓などは明るいまま
    // 影の斜線
    float hz=(1.-smoothstep(150.,800.,z))*(1.-smoothstep(.72,.9,n.y)),t1=smoothstep(.34,.12,nl),t2=smoothstep(.02,-.25,nl),hk=0.;
    vec3 hd=normalize(vec3(.62,.55,.56)),h2=normalize(vec3(-.6,.5,.62));float wv=(B.r-.5)*5.+(M.g-.5)*2.6;
    for(int i=0;i<2;i++){float pe=p0*(i==0?7.:14.),al=i==0?1.-lf:lf;
      float y1=abs(fract(dot(X,hd)/pe+wv*.16)-.5)*pe/px,y2=abs(fract(dot(X,h2)/pe+wv*.16)-.5)*pe/px;
      hk+=al*max(t1*(1.-smoothstep(.35,1.15,y1)),t2*(1.-smoothstep(.3,1.05,y2)));}
    hk*=(1.-em)*hz*fg*smoothstep(.36,.62,M.r*.6+B.g*.4+.04);
    vec3 ink=mix(uPn[3].rgb,vec3(.25,.19,.21),smoothstep(60.,1200.,z))*mix(.35,1.,min(1.,lt));
    c=mix(c,min(c*.62,c*.4+ink*.5),hk*uPn[0].w*uVp.w);
    // 地面の短いペンの線：模様の等高線を、ところどころだけ残す
    float gl=smoothstep(.55,.85,n.y)*(1.-smoothstep(90.,420.,z))*smoothstep(.53,.60,M.b*.45+B.r*.55),gk=0.;
    for(int i=0;i<2;i++){float sc=p0*(i==0?1.:2.),al=i==0?1.-lf:lf;vec2 gq=sv*vec2(.3,1.)/(sc*1500.);float v=textureLod(uN,gq,2.5).r*7.+float(i)*.37;vec2 gv=vec2(textureLod(uN,gq+vec2(.01,0),2.5).r*7.+float(i)*.37-v,textureLod(uN,gq+vec2(0,.01),2.5).r*7.+float(i)*.37-v)/.01*vec2(.3,1.)/(sc*1500.);gk+=al*(1.-smoothstep(.45,1.25,abs(fract(v)-.5)/max(length(gv)*px,1e-5)))*smoothstep(0.,.004,length(gv)*px);}
    
#ifndef VEH
    ed=max(ed,gk*gl*uPn[1].x);
#endif

    c=mix(c,ink,min(1.,ed*uPn[0].x*uVp.x));
  }else{c=vec3(.16,.12,.12)*max(.3,lum(uLight));}
  float gp=(pn.a-.5);c*=1.+gp*uPn[1].z;                                         // 紙のざらつき
  // 空（うしろの絵）には、にじみと紙だけを薄く重ねる。山と空の境目の線も出す
  float sn=(pb.r-.42)*.5+gp*.3;vec3 sc=sn>0.?vec3(1.,.97,.91)*max(.1,lum(uLight)):vec3(.30,.24,.32)*max(.2,lum(uLight));float sa=min(.16,abs(sn)*(sn>0.?.6:.32));
  if(ed>.01&&sky>.5){sc=mix(sc,uPn[3].rgb,ed);sa=max(sa,min(1.,ed*uPn[0].x*uVp.x*.94));}
#ifdef VEH
  sc=uPn[3].rgb*max(.5,min(1.,lum(uLight)+.2));sa=min(1.,ed*uPn[0].x*uVp.x*.94); // 外がわは、ふちどりの線だけ
#endif
  float A=C.a+sa*sky;o=vec4((c*C.a+sc*sa*sky)/max(A,.001),A);
  float zz=1./w0;gl_FragDepth=
#ifdef VEH
  A<.004
#else
  C.a<.01
#endif
  ?1.:clamp(((uNF.y+uNF.x)/(uNF.y-uNF.x)-2.*uNF.y*uNF.x/((uNF.y-uNF.x)*zz))*.5+.5,0.,1.);
}`;
function penNoise(){const N=256,D=new Uint8Array(N*N*4);let sd=77;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
  const lay=(ch,oc)=>{const F=new Float32Array(N*N);let tot=0;for(const[n,a]of oc){const G=new Float32Array(n*n).map(()=>R());tot+=a;const s=n/N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x*s,Y=y*s,i=X|0,j=Y|0;let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const i1=(i+1)%n,j1=(j+1)%n;F[y*N+x]+=a*((G[j*n+i]*(1-u)+G[j*n+i1]*u)*(1-v)+(G[j1*n+i]*(1-u)+G[j1*n+i1]*u)*v);}}
    let m=1e9,M=-1e9;for(const q of F){m=Math.min(m,q);M=Math.max(M,q);}for(let i=0;i<N*N;i++)D[i*4+ch]=255*(F[i]-m)/(M-m);};
  lay(0,[[8,1],[16,.6],[32,.4],[64,.25]]);lay(1,[[8,1],[32,.5],[64,.3]]);lay(2,[[16,1],[32,.6],[128,.3]]);lay(3,[[64,.5],[128,1],[256,.8]]);
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);return t;}
function penSize(w,h){const P=PEN,S=Math.min(typeof LITEH!=='undefined'&&LITEH.aa||4,gl.getParameter(gl.MAX_SAMPLES));if(P.w===w&&P.h===h&&P.s===S&&P.fm)return true;P.s=S;
  for(const t of[P.tc,P.td])if(t)gl.deleteTexture(t);for(const b of[P.rc,P.rd])if(b)gl.deleteRenderbuffer(b);for(const f of[P.fm,P.ft])if(f)gl.deleteFramebuffer(f);
  const tex=(i,f,t,m)=>{const q=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,q);gl.texStorage2D(gl.TEXTURE_2D,1,i,w,h);/* 描く先の絵は大きさ固定の置き場に（js/land.js の ldDepth と同じ理由） */for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,m);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return q;};
  P.tc=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);P.td=tex(gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);
  P.ft=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,P.ft);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,P.tc,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,P.td,0);
  let ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  const rb=(f,at)=>{const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,b);return b;};
  P.fm=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,P.fm);P.rc=rb(gl.RGBA8,gl.COLOR_ATTACHMENT0);P.rd=rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
  ok=ok&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);P.w=w;P.h=h;return ok;}
// 風景を描く前に呼ぶ。手前の限りを0.1mから1mへ広げて奥行きを細かくし、別の絵へ描き始める
function penBegin(sky,fa,V){const P=PEN;P.act=false;if(!P.on||!TN.penOn||P.bad||!DRIVE.on||THUMBING)return;
  try{if(!P.nz){P.nz=penNoise();P.vao=gl.createVertexArray();}if(!P.pg)P.pg=mkProg(PEN_VS,PEN_FS);if(!penSize(glc.width,glc.height))throw new Error('fb');}
  catch(e){console.warn('pen',e);P.bad=true;gl.bindFramebuffer(gl.FRAMEBUFFER,null);toast('この端末ではペン画の風景を使えません');return;}
  P.act=true;P.fa=fa;P.vp=VPm;const f=2*focal/CH,n=1;P.f=[f/(CW/CH),f];
  VPm=M4.mul(new Float32Array([P.f[0],0,0,0,0,f,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]),V);
  gl.bindFramebuffer(gl.FRAMEBUFFER,P.fm);gl.clearColor(HAZE[0]/255,HAZE[1]/255,HAZE[2]/255,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);setMainCommon(sky);}
// 風景を描いたあとに呼ぶ。線と絵の具を重ねて画面へ移し、奥行きも移す（車両が正しく前後に重なる）
function penEnd(sky){const P=PEN;if(!P.act)return;P.act=false;const w=P.w,h=P.h;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.fm);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.ft);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const u=P.pg.u;gl.useProgram(P.pg.p);[['uC',P.tc],['uD',P.td],['uN',P.nz]].forEach(([k,t],i)=>{gl.activeTexture(gl.TEXTURE4+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[k],4+i);});
  gl.uniform2f(u.uRes,w,h);gl.uniform2fv(u.uF,P.f);gl.uniform2f(u.uNF,1,P.fa);gl.uniform2f(u.uVeh,VEH.x%8192,VEH.z%8192);gl.uniform2f(u.uRot,Math.cos(VEH.h),Math.sin(VEH.h));gl.uniform1f(u.uN0,VEH.y);
  gl.uniform3fv(u.uR,RT);gl.uniform3fv(u.uU,UP);gl.uniform3fv(u.uW,FW);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uLD,LDC);gl.uniform3fv(u.uHaze,HAZE.map(v=>v/255));gl.uniform3fv(u.uLight,sky.light);gl.uniform1f(u.uS,Math.max(1,h/900));gl.uniform4f(u.uVp,1,1,1,1);
  gl.disable(gl.BLEND);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthFunc(gl.ALWAYS);gl.bindVertexArray(P.vao);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
  gl.enable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.depthFunc(gl.LEQUAL);gl.activeTexture(gl.TEXTURE0);VPm=P.vp;setMainCommon(sky);}
/* 車両の水彩（作者の指示 2026-12-20「車両への水彩エフェクトをオンオフできるように」）：運転中の車両だけを別の絵に描き、風景と同じ線・にじみ・紙を重ねてから、奥行きを比べて画面へ移す。
   切り替えは「≡」→「🎨 車両の水彩」（端末に覚える：crawlerPenVeh）。模様は車両に貼り付くので、走っても車体の上を流れない。煙・火花・弾は、効果を付けずにあとから描く */
PEN.veh=false;try{PEN.veh=localStorage.getItem('crawlerPenVeh')==='1';}catch(e){}
function penVehBegin(fa){const P=PEN;P.va=false;P.q=[];if(!P.veh||CINE.act||P.bad||!DRIVE.on||THUMBING)return;
  try{if(!P.nz){P.nz=penNoise();P.vao=gl.createVertexArray();}if(!P.pv){const[a,...b]=PEN_FS.split('\n');P.pv=mkProg(PEN_VS,a+'\n#define VEH\n'+b.join('\n'));}if(!penSize(glc.width,glc.height))throw new Error('fb');}
  catch(e){console.warn('penV',e);P.bad=true;gl.bindFramebuffer(gl.FRAMEBUFFER,null);toast('この端末では水彩の効果を使えません');return;}
  P.va=true;P.vfa=fa;gl.bindFramebuffer(gl.FRAMEBUFFER,P.fm);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}
// 車両を別の絵に描いている間は、煙などを後回しにする
function penHold(f){if(!PEN.va)return false;PEN.q.push(f);return true;}
function penVehEnd(sky){const P=PEN;if(!P.va)return;P.va=false;const w=P.w,h=P.h,f=2*focal/CH;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.fm);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.ft);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const u=P.pv.u;gl.useProgram(P.pv.p);[['uC',P.tc],['uD',P.td],['uN',P.nz]].forEach(([k,t],i)=>{gl.activeTexture(gl.TEXTURE4+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[k],4+i);});
  gl.uniform2f(u.uRes,w,h);gl.uniform2f(u.uF,f/(CW/CH),f);gl.uniform2f(u.uNF,1,P.vfa);gl.uniform2f(u.uVeh,0,0);gl.uniform2f(u.uRot,1,0);gl.uniform1f(u.uN0,0);
  gl.uniform3fv(u.uR,RT);gl.uniform3fv(u.uU,UP);gl.uniform3fv(u.uW,FW);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uLD,LDC);gl.uniform3fv(u.uHaze,HAZE.map(v=>v/255));gl.uniform3fv(u.uLight,sky.light);gl.uniform1f(u.uS,Math.max(1,h/900));
  gl.uniform4f(u.uVp,TN.vpL,TN.vpD,TN.vpB,TN.vpH);
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(P.vao);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.POLYGON_OFFSET_FILL);gl.activeTexture(gl.TEXTURE0);setMainCommon(sky);const q=P.q;P.q=[];for(const g of q)g();}
function penVehToggle(v){PEN.veh=v==null?!PEN.veh:!!v;try{localStorage.setItem('crawlerPenVeh',PEN.veh?'1':'0');}catch(e){}return PEN.veh;}
// 霧の先の影（山稜・段の崖・目印）のふちにも細いペンの線を引く
function penEdge(c,k){if(!PEN.on||!TN.penOn||PEN.bad)return;c.strokeStyle=`rgba(58,38,36,${(Math.min(1,k*1.2)*.6*Math.min(1.6,TN.penL/.85)).toFixed(2)})`;c.lineWidth=1.1;c.lineJoin='round';c.stroke();}
// 地形と描写（作者の指示 2026-12-19）：地面・岩・街・車両のシェーダーで使う、日の光・影・すき間の暗さ・遠くの霞・地面の模様。値を渡すのは js/land.js
let LDC=LD; // 今の日の向き（車両を原点にした向き）
const GL_LAND=`
uniform highp sampler2DShadow uS0,uS1,uS2;uniform highp sampler2D uTop;uniform sampler2D uN1,uN2,uN3;
uniform mat4 uM0,uM1,uM2,uMT;uniform vec4 uShK,uAir,uTopK;uniform vec3 uSun,uAmb,uSC;uniform vec2 uVB;uniform sampler2D uArT;uniform vec4 uArc;
uniform float uCv;uniform vec4 uCn; // 映画の風景（js/cine.js）：x＝砂の質感の強さ（0なら前のまま）、y＝風で進んだ長さ、z＝はう砂の濃さ、w＝きらめき
uniform vec4 uTn[10]; // 調整できる値（js/tune.js の tnArr）
vec3 grade(vec3 c){c*=uTn[0].w;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uTn[0].y);return max(vec3(0.),(c-.45)*uTn[0].z+.45);}
float pcf(highp sampler2DShadow s,vec3 c,float t){vec2 j=vec2(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453),fract(sin(dot(gl_FragCoord.xy,vec2(39.346,11.135)))*24634.6345))-.5;j*=uCn.x>.01?0.:.8;t*=uTn[7].x;
  return .25*(texture(s,c+vec3((vec2(-.7,-.3)+j)*t,0.))+texture(s,c+vec3((vec2(.3,-.7)+j)*t,0.))+texture(s,c+vec3((vec2(.7,.3)+j)*t,0.))+texture(s,c+vec3((vec2(-.3,.7)+j)*t,0.)));}
// 映画の風景では読む場所をばらまかない（上の j＝0）。ばらまくと、影のふちが砂粒のように崩れて見える。2つの読み方を並べて選ぶと、いつも両方が計算されて重くなるので、1つの式で済ませる
bool inb(vec3 c){return c.x>.004&&c.y>.004&&c.x<.996&&c.y<.996&&c.z<1.&&c.z>0.;}
// 影：p＝車両を原点にした位置、n＝面の向き。近く・遠く・車両の3枚の絵から
float landSh(vec3 p,vec3 n){if(uShK.x<.01)return 1.;float s=1.;
  vec3 a=(uM0*vec4(p+n*uShK.y,1.)).xyz,b=(uM1*vec4(p+n*uShK.z,1.)).xyz;float e=max(abs(a.x-.5),abs(a.y-.5));
  if(inb(a)&&e<.49){s=pcf(uS0,a,1.6/2048.);if(e>.42&&inb(b))s=mix(s,pcf(uS1,b,1.2/2048.),smoothstep(.42,.49,e));}
  else if(inb(b))s=mix(pcf(uS1,b,1.2/2048.),1.,smoothstep(.4,.49,max(abs(b.x-.5),abs(b.y-.5))));
  vec3 v=(uM2*vec4(p+n*.12,1.)).xyz;if(inb(v))s=min(s,pcf(uS2,v,1.5/1024.));
  return mix(1.,s,uShK.x);}
// 上から見た高さの絵で、まわりより低い所（壁のきわ・岩の間）を暗くする
float landAO(vec3 p,vec3 n,float d){if(uQ<1.5||uTopK.x<.5||d>240.)return 1.;vec3 q=(uMT*vec4(p+n*.4,1.)).xyz;if(q.x<.03||q.y<.03||q.x>.97||q.y>.97)return 1.;
  float o=0.,r0=fract(sin(dot(gl_FragCoord.xy,vec2(26.65,91.17)))*9631.23)*6.283;
  for(int i=0;i<10;i++){float f=float(i),r=i<5?2.2+f*.35:6.5+(f-5.)*1.6,t=r0+f*2.4;float h=(q.z-textureLod(uTop,q.xy+vec2(cos(t),sin(t))*r*uTopK.y,0.).r)*uTopK.z;o+=clamp(h/r*.85-.12,0.,1.)*(i<5?1.:.8);}
  return mix(1.,1.-clamp(o/9.,0.,1.)*uTn[0].x,1.-smoothstep(170.,240.,d));}
// 明るすぎる所を、白飛びさせずに淡くなじませる
vec3 tone(vec3 c){float l=dot(c,vec3(.3,.59,.11)),k=l<.5?l:.5+(1.-exp(-(l-.5)/.42))*.42;c*=k/max(l,1e-4);return mix(vec3(k),c,mix(.94,.74,smoothstep(.45,.9,k)));}
float airT(float d,float y){float t=1.-exp(-pow(d/uAir.x,uAir.y));return clamp(t*mix(1.,1.-uAir.z,clamp(y/700.,0.,1.)),0.,1.);}
// 映画の風景の砂（js/cine.js）：風紋を式で作る。1周期の形は、風上がゆるく風下が急な波。画面の1点より細かくなる遠さでは消えるので、ちらつかない
vec2 cnWv(float f,float s){float w=fwidth(f);f=fract(f);float a=smoothstep(0.,s,f),b=1.-smoothstep(s,1.,f);return vec2(a*b,(f<s?1./s*sin(3.14159*f/s):-1./(1.-s)*sin(3.14159*(1.-f)/(1.-s))))*(1.-smoothstep(.18,.5,w));} // x＝高さ、y＝傾き
// k＝砂の割合、st＝斜面の急さ。A・B・C＝大中小の模様。返り値はきらめきの強さ
float cnSand(vec2 p,inout vec3 a,inout vec2 g,vec4 A,vec4 B,vec4 C,float k,float st,float d){
  const vec2 w=vec2(.8,.6);float u=dot(p,w),v=dot(p,vec2(-w.y,w.x)),fl=1.-smoothstep(.10,.26,st);
  vec4 M=textureLod(uN1,p/430.,5.2),M2=textureLod(uN1,p/52.+.3,4.4); // 波の曲がり。なめらかな模様だけを使う（細かい模様で曲げると、木目に見えた）
  float a0=u+(M.r-.5)*26.+(M.a-.5)*10.,a1=a0+(M2.r-.5)*1.8; // 大きい波と小さい波は同じ曲がり方（別々に曲げると、交差して格子に見えた）
  vec2 r3=cnWv(a0/17.,.68),r2=cnWv(a1/2.3+v*.012,.66),r1=cnWv((a1+(M2.a-.5)*1.3)/.46+v*.03,.62);
  float p2=smoothstep(.30,.55,M.g*.6+B.a*.4),p1=1.-smoothstep(.36,.62,M.b*.55+B.r*.45);
  float s=k*min(uCn.x,1.)*fl;g+=w*max(uCn.x,1.)*(r3.y*.022+r2.y*.058*(.12+.88*p2)*(.45+1.1*M2.g)+r1.y*.075*(.2+.8*p1))*s;
  float h=r3.x*.35+r2.x*.4*p2+r1.x*.35*p1;
  vec3 pale=mix(a,vec3(.84,.655,.445),.62)*(.93+.14*A.a),deep=mix(a,vec3(.64,.425,.265),.6);
  a=mix(a,mix(deep,pale,clamp(.30+h*.45*max(uCn.x,1.)+(A.r-.5)*.9+(B.b-.5)*.35,0.,1.)),s*.92);
  a*=1.+(texture(uN1,p*.61).b-.5)*.20*s*(1.-smoothstep(8.,45.,d));                                    // 砂粒のむら
  // 風で地面をはう砂の筋（2枚の模様を違う速さで流す）
  if(uCn.z<.02)return s;
  float t=uCn.y,x=texture(uN1,vec2((u-t)/64.,v/7.)).r*.6+texture(uN1,vec2((u-t*1.6)/38.,v/4.3+.4)).a*.4,sv=smoothstep(.52,.80,x)*smoothstep(.40,.66,texture(uN1,vec2((u-t*.7)/420.,v/300.)).r)*(1.-smoothstep(140.,520.,d));
  a=mix(a,vec3(.97,.84,.66),sv*uCn.z*.5*k);g*=1.-sv*.35*uCn.z*k;return s*(1.-sv*.18*min(uCn.z,1.));} // 筋の所で輝きを消しすぎると、逆光のとき風紋と直角の暗い線が並び、格子に見える
// 砂粒のきらめき：世界に固定した小さな升目ごとに、日を返す向きが違う粒を1つ置く。升目は遠いほど大きくする
float cnGlt(vec2 p,vec3 V,vec3 N,float d){float px=max(length(dFdx(p)),length(dFdy(p))),l=max(-5.,ceil(log2(max(px*2.2,1e-4)))),c=exp2(l);vec2 i=floor(p/c),f=fract(p/c)-.5;
  vec3 h=fract(sin(vec3(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3)),dot(i,vec2(113.5,271.9)))+l*7.)*43758.5453);vec3 n=normalize(N+(h-.5)*1.5);
  float s=pow(max(dot(reflect(-V,n),uSun),0.),90.);return s*step(.72,h.x)*(1.-smoothstep(.05,.2,length(f+(h.yz-.5)*.3)))*(1.-smoothstep(12.,45.,d))*smoothstep(0.,.8,dot(-V,uSun));}
float cnG=0.;vec2 cnP=vec2(0.);
// 地面の模様：p＝世界の水平位置、y＝高さ、N＝世界の向き（書きかえる）、a＝色、m＝砂・岩・ひび・塩、rd＝道の真ん中からの横のずれと距離
// わだち1組（左右2本）：x＝横の位置、c＝組の真ん中。x＝溝の濃さ、y＝溝のふちの傾き、z＝押し出されて盛り上がった土
vec3 rut(float x,float c,float w){float q=x-c,u=abs(q)-1.5,v=abs(u);return vec3(1.-smoothstep(w*.55,w,v),sign(u)*sign(q)*smoothstep(w*.4,w*.75,v)*(1.-smoothstep(w*.8,w*1.2,v)),smoothstep(w*.9,w*1.15,v)*(1.-smoothstep(w*1.3,w*1.9,v)));}
// rd＝街道の真ん中からの横のずれと距離、re＝道の大きさ・道にそった長さ・わだちの道の横のずれと距離、S＝地面の点の間隔
vec3 landGround(vec2 p,float y,inout vec3 N,vec3 a,vec4 m,vec2 rd,vec4 re,float S,float d){
  vec2 ap=(p-uArc.xy)/uArc.z+.5;vec4 ac=texture(uArT,ap);float am=0.;if(uArc.w>.5&&ap.x>0.&&ap.y>0.&&ap.x<1.&&ap.y<1.){am=ac.a;a=mix(a,ac.rgb,ac.a);m=mix(m,vec4(.3,.2,0.,0.),ac.a);} // アルコの渦の絵
  vec2 px=dFdx(p),py=dFdy(p);float dt=px.x*py.y-px.y*py.x;dt=abs(dt)<1e-9?1e-9:dt;vec2 rx=(dFdx(rd.x)*vec2(py.y,-py.x)+dFdy(rd.x)*vec2(-px.y,px.x))/dt,tx=(dFdx(re.z)*vec2(py.y,-py.x)+dFdy(re.z)*vec2(-px.y,px.x))/dt;vec2 qx=vec2(length(rx),length(tx));rx/=max(1.,qx.x);tx/=max(1.,qx.y);
  const vec2 w=vec2(.8,.6);vec2 q=vec2(dot(p,w),dot(p,vec2(-w.y,w.x)));
  vec4 A=texture(uN1,p*(3./1024.)),B=texture(uN1,p/256.),C=texture(uN1,p/32.);float mac=A.r*.55+B.g*.45,st=1.-N.y;cnG=0.;if(uCn.x>.01)m.x=mix(m.x,max(m.x,.45+.55*smoothstep(.34,.60,B.a*.5+A.r*.5)),(1.-m.y*.75)*(1.-m.z*.7)*(1.-m.w)*(1.-am)*(1.-smoothstep(-.01,.05,a.g-a.r))*min(1.,uCn.x)); /* 映画の風景では、固い地面にも砂がうっすらかぶる。緑の土（畑と水辺の草）にはかぶせない */float hard=clamp(1.-m.x-m.w*.7,0.,1.);
  vec2 g=vec2(0.);float f0=1.-smoothstep(25.,140.,d),f1=1.-smoothstep(120.,700.,d),f2=1.-smoothstep(900.,5000.,d);
  a*=1.+(.40*mac-.20)*uTn[2].w;a=mix(a,a*vec3(1.08,.97,.84),smoothstep(.35,.75,B.r)*.7*max(smoothstep(.05,.16,max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b))),smoothstep(.45,.6,dot(a,vec3(.333))))); /* 暗い灰色の土は黄ばませない（アルコの黒い渦が、近くだけ橙に見えた） */
  // 砂の風紋（大中小）
  float rm=m.x*(.35+.65*smoothstep(.3,.62,B.a))*(1.-smoothstep(.10,.30,st))*uTn[1].x*(1.-.85*min(1.,uCn.x));
  vec2 rg=(texture(uN3,q/25.6+.31).rg*2.-1.)*.30*f1;if(uQ>.5&&uCn.x<.5){rg+=(texture(uN3,q/6.4).rg*2.-1.)*.34*f0+(texture(uN3,q/204.8+.13).rg*2.-1.)*.30*f2;a*=1.+rm*((texture(uN2,q/6.4).b-.35)*.16*f0+(texture(uN2,q/204.8+.13).b-.35)*.22);}
  g+=(w*rg.x+vec2(-w.y,w.x)*rg.y)*rm;a*=1.+rm*(texture(uN2,q/25.6+.31).b-.35)*.20*f1;
  if(uCn.x>.01){cnG=cnSand(p,a,g,A,B,C,m.x*(1.-am),st,d);cnP=p;}
  // 小石とざらつき
  float pm=(hard*(.45+.55*smoothstep(.4,.7,B.b+A.g*.3))+m.x*.10)*uTn[1].y*(1.-.75*m.x*min(1.,uCn.x)),s0=texture(uN2,p/8.).g,s1=texture(uN2,p/32.+.4).g;
  g+=(texture(uN3,p/8.).ba*2.-1.)*1.25*f0*pm+(texture(uN3,p/32.+.4).ba*2.-1.)*1.5*f1*pm;float k0=smoothstep(.16,.3,s0)*f0*pm,k1=smoothstep(.2,.36,s1)*f1*pm;
  vec3 sc=mix(vec3(.44,.35,.28),vec3(.70,.60,.49),C.r);{float dk=dot(a,vec3(.333));sc=mix(vec3(dot(sc,vec3(.333)))*.42,sc,smoothstep(.2,.4,dk));} /* 黒い土の上の小石は黒っぽく（アルコ） */a=mix(a,mix(a,sc,.72)*(.74+.5*C.g),max(k0,k1)*.85);
  a*=1.-.10*pm*(1.-k1)*smoothstep(.55,.8,C.b)*f1;a*=.94+.12*C.b;
  // ひび割れ（約3mと約20mの多角形）
  float ck=max(m.z,hard*.22*smoothstep(.5,.66,A.a))*uTn[1].z;if(ck>.02){float c0=texture(uN2,p/32.).r,c1=texture(uN2,p/256.+.17).r;vec2 e=vec2(1./512.,0.);
    float l0=(1.-smoothstep(.02,.13,c0))*(1.-smoothstep(40.,230.,d)),l1=(1.-smoothstep(.01,.03+.02*B.a,c1))*(1.-smoothstep(500.,2600.,d))*mix(.4,1.,smoothstep(20.,120.,d));
    g-=(vec2(texture(uN2,p/32.+e.xy).r,texture(uN2,p/32.+e.yx).r)-c0)*(1.-smoothstep(.1,.35,c0))*5.*ck*f0;
    a*=1.-ck*(l0*.5+l1*.5);a=mix(a,a*1.14,ck*smoothstep(.1,.5,c0)*.5);}
  // 塩：白い縁の多角形と、湿った色むら
  if(m.w>.02){float c0=texture(uN2,p/64.+.3).r,c1=texture(uN2,p/16.).r,rim=(1.-smoothstep(.02,.16,c0))*f2+(1.-smoothstep(.02,.2,c1))*.5*f1;
    a=mix(a,mix(vec3(.70,.69,.68),vec3(.93,.90,.85),smoothstep(.3,.7,mac+(B.b-.5)*.3)),m.w*.85);a=mix(a,vec3(1.,.985,.95),m.w*min(1.,rim*uTn[1].w)*.8);a=mix(a,a*vec3(.72,.80,.86),m.w*smoothstep(.60,.75,A.g)*.8);}
  // 急な斜面：地層の帯と、流れ落ちた縦の筋
  float sk=smoothstep(.10,.30,st)*(1.-m.x*.75*(1.-smoothstep(.3,.45,st)));if(sk>.01){float wx=smoothstep(.35,.65,abs(N.x)/(abs(N.x)+abs(N.z)+1e-4));
    float u=mix(texture(uN2,vec2(p.x/64.,y/150.)).a,texture(uN2,vec2(p.y/64.,y/150.)).a,wx),u2=mix(texture(uN2,vec2(p.x/16.,y/50.)).a,texture(uN2,vec2(p.y/16.,y/50.)).a,wx);
    {float fu=smoothstep(400.,2200.,d);u=mix(u,mix(texture(uN2,vec2(p.x/610.+y/1900.,y/1400.)).a,texture(uN2,vec2(p.y/610.+y/1900.,y/1400.)).a,wx),fu);u=mix(u,.5,fu*(1.-.75*smoothstep(.42,.62,texture(uN1,p/2300.+y/5200.).g)));u2=mix(u2,.5,smoothstep(150.,900.,d));} // 遠くの広い崖では、筋を所どころだけにする（一面に出るとカーテンに見えた。2026-12-22）
    float fs=smoothstep(1500.,7000.,d),b0=texture(uN1,vec2(y/170.+(B.r-.5)*.09+(A.r-.5)*.3,.31)).g,b1=mix(texture(uN1,vec2(y/46.+(B.g-.5)*.10+(A.g-.5)*.4,.77)).g,.5,fs),ly=mix(b0*.55+b1*.45,.5,fs*.6);
    vec3 rk=mix(mix(uTn[4].rgb,uTn[5].rgb,smoothstep(.32,.5,ly)),uTn[6].rgb,smoothstep(.58,.72,ly));rk*=.72+.75*u*(.55+.45*u2);{float dk=smoothstep(.17,.36,dot(a,vec3(.333)));rk=mix(vec3(dot(rk,vec3(.333)))*.13,rk,dk);} /* 黒い土の所の急な面は、岩も黒く（アルコの大穴の壁が茶色いがけになっていた） */
    a=mix(a,mix(rk,a*1.1*(.7+.6*u),.35),min(1.,sk*.85*uTn[2].x));g+=vec2(1.-wx,wx)*((u-.5)*1.1+(u2-.5)*.6*f1)*sk;}
  // 道：踏み固めた帯・何組ものわだち・両わきに寄った砂利。遠くでも帯が見える
  float fr=1.-smoothstep(160.,620.,d),ft=1.-smoothstep(25.,95.,d),q1=1.-smoothstep(1.25,1.7,qx.x),q2=1.-smoothstep(1.25,1.7,qx.y),jg=(C.r-.5)*1.7+(B.b-.5)*2.2,LQ=max(0.,log2(max(length(px),length(py))*1.15)); // くり返しの中は textureLod だけにする（texture だと、道のない所でも全部計算されて重い）
  if(re.w<9.+S*.72){float x=re.z,lt=abs(x)+jg*1.5,bd=(1.-smoothstep(2.5,6.2,lt))*uTn[5].w,k=0.,e=0.,b=0.;cnG*=1.-bd*.8;
    if(fr>.01)for(int i=0;i<4;i++){float f=float(i),c=(f-1.5)*2.3+(textureLod(uN1,p/(310.+f*70.)+f*.37,4.5).g-.5)*13.,s=smoothstep(.30,.52,textureLod(uN1,p/(190.+f*40.)+f*.21,LQ).b);vec3 r=rut(x,c,.5)*s;k=max(k,r.x);e+=r.y;b=max(b,r.z);}
    k*=fr*q2*uTn[5].w;a=mix(a,mix(a,vec3(.60,.47,.34)*mix(vec3(.62,.80,1.12)*clamp(dot(a,vec3(.333))*2.,.2,1.),vec3(1.),1.-am+am*smoothstep(.06,.18,max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b)))),.5),bd*.62);a*=1.-k*.34*uTn[2].y;a*=1.+b*fr*.10*bd;g=mix(g,g*.55,bd*.8);g+=tx*e*.5*fr*q2*uTn[5].w;}
  float hw=mix(4.4,8.2,re.x);
  if(rd.y<hw+4.5+S*.72){float x=rd.x,lt=abs(x)+jg*mix(.8,1.1,re.x),bd=(1.-smoothstep(hw-1.5,hw+.7,lt)),sh=smoothstep(hw-1.3,hw+.5,lt)*(1.-smoothstep(hw+.8,hw+3.4,lt)),k=0.,e=0.,b=0.,tr=0.;cnG*=1.-bd;
    float gr=(1.-re.x)*(1.-smoothstep(.35,1.0,abs(x+(textureLod(uN1,p/300.,4.5).g-.5)*2.2)+(C.g-.5)*.8)); // 小さな道は、真ん中に踏まれない土と小石が残る
    if(fr>.01)for(int i=0;i<6;i++){float f=float(i);if(f>1.5&&re.x<.5)break;float c=re.x>.5?(f<2.?f*8.6-4.3:(f-3.5)*2.5)+(textureLod(uN1,p/(360.+f*60.)+f*.31,4.5).g-.5)*(f<2.?3.2:9.):(textureLod(uN1,p/300.+f*.43,4.5).g-.5)*(f<.5?2.2:6.),s=f<(re.x>.5?2.:1.)?1.:.85*smoothstep(.34,.54,textureLod(uN1,p/(170.+f*36.)+f*.27,LQ).b);
      vec3 r=rut(x,c,.52)*s;k=max(k,r.x);e+=r.y;b=max(b,r.z);tr=max(tr,r.x*smoothstep(.35,.65,abs(fract((re.y+abs(abs(x-c)-1.5)*.7)/.62+f*.3)*2.-1.)));}
    vec3 pk=mix(vec3(.60,.475,.35),vec3(.755,.645,.515),re.x)*(.93+.11*C.b+.08*(B.g-.5))*(1.-.10*smoothstep(hw*.45,hw,abs(x)));float kb=bd*(1.-gr*.8)*mix(.62,.86,re.x)*uTn[4].w;
    a=mix(a,pk,min(1.,kb));g=mix(g,g*mix(.5,.22,re.x),bd*(1.-gr));
    a*=1.-sh*.25*uTn[4].w;a=mix(a,mix(a,sc,.6)*(.8+.4*C.g),sh*smoothstep(.45,.62,C.b+k0*.5)*f1*.7);
    fr*=q1;float kk=k*fr*bd*uTn[2].y;a*=1.-kk*mix(.36,.27,re.x);a*=1.+b*fr*bd*.11;a*=1.-tr*ft*q1*bd*.22*uTn[2].y;g+=rx*e*.62*fr*bd*uTn[2].y;}
  g*=uTn[2].z;N=normalize(vec3(N.x-g.x*N.y,N.y,N.z-g.y*N.y));return a*uTn[3].rgb;}
// 日の光と、空からのやわらかい光で照らす。n＝面の向き（影を調べる）、nv＝模様で傾けた向き
vec3 landLit(vec3 a,vec3 n,vec3 nv,vec3 p,float d,float ao){float nl=max(0.,dot(nv,uSun)),s=nl>.001?landSh(p,n):0.;vec3 sky=mix(uAmb*vec3(1.22,1.02,.84),uAmb,nv.y*.5+.5);float bk=max(0.,-dot(nv.xz,uSun.xz))*.22;vec3 c=a*uLight*(sky*ao*(1.02+.16*nv.y+bk*1.6)+uSC*nl*s);
  c*=1.-.24*min(1.,uCn.x)*smoothstep(.35,.95,dot(c,vec3(.3,.59,.11))); // 真昼の砂が白く飛んで、形が消えないように
  if(cnG>.01){vec3 V=normalize(uEye-p);float nv1=max(dot(nv,V),0.),fw=max(dot(-V,uSun),0.); // 砂：低い日の逆光で、尾根と波の先が明るく透ける。粒のきらめき
    c+=a*uLight*uSC*s*cnG*(pow(1.-nv1,4.)*(.10+.55*fw*fw*fw)+.10*(1.-nl)*smoothstep(0.,.25,nl));if(uCn.w>.01&&s>.05&&d<46.)c+=uSC*uLight*cnGlt(cnP,V,nv,d)*s*cnG*uCn.w;}
  return tone(c);} // 下を向く面には、地面からのあたたかい照り返し
`;
hamInit(); // 街道の集落（js/hamlets.js）
marksAll(); // 大きな残骸と街の足元の地面を、最初の地面を描く前に決めておく（ruins.js）
roadGradeInit(); // 道の勾配（上の marksAll のあと）
