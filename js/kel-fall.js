'use strict';
/* ================= 塩湖の西の崖の大きな滝（2026-12-30） =================
   作者の指示「塩湖の西にある崖から落水する大きな滝を造る」と赤い線3本。線にそって湖の水が岸を切って流れ（幅およそ150m）、崖のふちから下の平地まで約300m落ちて、滝つぼの池に入る。
   ・水路は湖の一部（kelSD にふくめる）。水面・底の深さ・水の中の走り・遠くの湖の色は、湖と同じ仕組みがそのまま効く
   ・崖は滝の所でえぐれた谷（kflH）。谷の口は下の平地へ平らにつながり、車両で滝の前まで行ける
   ・落ち口のまわりの岩は専用の形（kflRock）。地面の網はその下へ沈める（kflSink）
   uv＝崖のふち・途中・湖の中のはし（ケルの座標）、b＝ふちを湖の側へ寄せる長さ、L＝池の長さ、sd＝形の種 */
const KFL={hw:72,FL:-296,PL:-297.3,k:.32/* 流れの模様の細かさ：大きな滝なので、川の約3倍の大きさの筋にする */,on:0,Q:[
  {uv:[[6155,2114],[5759,2051],[5222,1951]],b:25,L:430,sd:11},
  {uv:[[6590,1690],[6236,1602],[5810,1485]],b:80,L:390,sd:23},
  {uv:[[7209,947],[6838,776],[6300,571]],b:160,L:350,sd:37}]};
const kflNo=(a,s,k)=>fbm(a,s*7.31+k,2531,2);
function kflInit(){KFL.on=0;if(!SKL.c||SKL.W==null)return;for(const q of KFL.Q){const w=q.uv.map(p=>{const a=kelW(p[0],0,p[1]);return[a[0],a[2]];}),l=Math.hypot(w[0][0]-w[1][0],w[0][1]-w[1][1]);q.d=[(w[0][0]-w[1][0])/l,(w[0][1]-w[1][1])/l];q.a=[w[0][0]-q.d[0]*q.b,w[0][1]-q.d[1]*q.b];
    q.P=[w[2],w[1],[q.a[0]+q.d[0]*140,q.a[1]+q.d[1]*140]];q.x=q.a[0];q.z=q.a[1];q.m=null;}KFL.on=1;}
// 滝ごとの座標：s＝ふちから崖の外の向き、o＝横
const kflL=(q,x,z)=>{const u=x-q.x,v=z-q.z;return[u*q.d[0]+v*q.d[1],v*q.d[0]-u*q.d[1]];},kflW=(q,s,o)=>[q.x+q.d[0]*s-q.d[1]*o,q.z+q.d[1]*s+q.d[0]*o];
// 落ち口の線：真ん中が湖の側へ深くえぐれた馬てい形
const kflLip=(q,o)=>{const t=Math.min(1,Math.abs(o)/KFL.hw);return -62*(1-t*t)+kflNo(o/26,q.sd,1)*13*(1-t*.5)+kflNo(o/8,q.sd,2)*4;};
// 水路までの距離（中はマイナス）。水は落ち口で終わる
function kflCh(x,z){if(!KFL.on)return 1e9;let r=1e9;for(const q of KFL.Q){const u=x-q.x,v=z-q.z;if(u*u+v*v>2.2e6)continue;let d=1e9,L=0,at=0;const P=q.P;for(let i=0;i<2;i++){const a=P[i],b=P[i+1],e=b[0]-a[0],f=b[1]-a[1],l=Math.hypot(e,f),t=clamp(((x-a[0])*e+(z-a[1])*f)/(l*l),0,1),g=Math.hypot(x-a[0]-e*t,z-a[1]-f*t);if(g<d){d=g;at=L+l*t;}L+=l;}
    if(d>320)continue;const[s,o]=kflL(q,x,z),w=KFL.hw+45*(1-smooth01(at/420))+kflNo(at/70+(o<0?9:0),q.sd,3)*22*smooth01((-s-90)/160);r=Math.min(r,Math.max(d-w,s-kflLip(q,o)));}return r;}
// 谷のふちから中への距離と、[滝, s, o, 崖の幅]
const KFG=[0,0,0,null];
function kflG(x,z){KFG[3]=null;if(!KFL.on)return -1e9;for(const q of KFL.Q){const u=x-q.x,v=z-q.z;if(u*u+v*v>1.9e6)continue;const[s,o]=kflL(q,x,z);if(s<-110||s>1350||Math.abs(o)>330)continue;
    const w=KFL.hw+14+62*smooth01((s-20)/330)+80*smooth01((s-260)/520)+kflNo(s/60+(o<0?40:0),q.sd,4)*26*smooth01((s-20)/120),a=w-Math.abs(o),b=s-kflLip(q,o),R=46;
    const g=a<R&&b<R?R-Math.hypot(R-a,R-b):Math.min(a,b);KFG[0]=s;KFG[1]=o;KFG[2]=(32+80*smooth01((s-60)/420))*(1+kflNo(x/70,z/70,5)*.35);KFG[3]=q;return g;}return -1e9;}
// 崖の段：切り立った面と、せまい棚
const KFP=[[0,0],[.1,.27],[.27,.31],[.4,.61],[.6,.655],[.76,.93],[1,1]];
const kflPr=t=>{if(t<=0)return 0;if(t>=1)return 1;let i=0;while(KFP[i+1][0]<t)i++;const a=KFP[i],b=KFP[i+1];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);};
const kflTop=o=>SKL.W+lerp(-1,2,smooth01((Math.abs(o)-KFL.hw+7)/12));
const kflWall=(g,ww,o,q,x,z)=>{const W=SKL.W,T=kflTop(o),n=kflNo(x/38,z/38,6)*.16;return T-kflPr(g/ww+(g>0?n*smooth01(g/8)*(1-smooth01(g/ww*1.6-.7)):0))*(T-W-KFL.FL);};
// 滝つぼの池：横のずれ・半分の幅・岸からの距離
const kflPo=(q,s)=>26*Math.sin(s/105+q.sd)*smooth01((s-70)/140),kflPw=(q,s)=>{const t=clamp((s-90)/(q.L-90),0,1);return(88-64*smooth01(t*1.05)+kflNo(s/45,q.sd,7)*14)*Math.sqrt(clamp((q.L-s)/46,0,1));};
const kflPd=(q,s,o)=>s>q.L+60||s<-70?1e9:Math.max(Math.abs(o-kflPo(q,s))-kflPw(q,s),s-q.L);
// 地面の高さ：水路の両岸の低い土手、えぐれた谷、池の底
function kflH(x,z,h){if(!KFL.on)return h;const W=SKL.W;const g=kflG(x,z),q=KFG[3];if(!q){const c=kflCh(x,z);return c>0&&c<70?Math.max(h,Math.min(W+1.6,W+.2+c*.12)-smooth01((c-28)/42)*9):h;}
  const s=KFG[0],o=KFG[1],ww=KFG[2];if(g<=0){const c=kflCh(x,z);return c>0&&c<70?Math.max(h,Math.min(W+1.6,W+.2+c*.12)-smooth01((c-28)/42)*9):h;}
  h=Math.min(h,kflWall(g,ww,o,q,x,z)+(g>ww?fbm(x/34,z/34,2533,2)*1.6*smooth01((g-ww)/20):0));if(g>ww*.9){const p=kflPd(q,s,o);if(p<16)h=Math.min(h,W+KFL.PL+Math.max(-8,p*.13));}return h;}
// 岩の形の下へ、地面の網を沈める（粗い網ほど深く）
function kflSink(x,z,h,S){if(!KFL.on)return h;const g=kflG(x,z),q=KFG[3];if(!q||KFG[0]>205)return h;const k=4+(S>4?Math.min(86,S*.9)*(1-smooth01((KFG[0]-140)/70)):0),ww=KFG[2];if(g+k<=0||g>ww+2)return h;return Math.min(h,kflWall(g+k,ww,KFG[1],q,x,z)-1);}
// 地面の色：池のふちの白い塩
function kflSoil(x,z){if(!KFL.on)return null;const g=kflG(x,z),q=KFG[3];if(!q||g<KFG[2])return null;const p=kflPd(q,KFG[0],KFG[1]);if(p>75)return null;const b=1-smooth01((p-12-fbm(x/26,z/26,2535,3)*46)/22);return b>0?[[240,236,224],0,.95,0,.8,b]:null;}
// 湖の形の粗い地面を敷かない所（谷にふたをしてしまう）。崖の斜面も同じ（粗い面が、斜面から白い板になって出る）
const kflLid=(u,v)=>{if(!KFL.on)return false;for(const a of[-25,25])for(const b of[-25,25]){const w=kelW(u+a,0,v+b);if(kflG(w[0],w[2])>-20||rvGy(w[0],w[2])<SKL.W-9)return true;}return false;};
// 鉱脈などの場所が水路や谷に重なるとき、いちばん近い空いた所へ寄せる
function kflPush(x,z,r){if(!KFL.on)return[x,z];const ok=(u,v)=>kflCh(u,v)>r+25&&kflG(u,v)<-r-25;if(ok(x,z))return[x,z];for(let d=20;d<900;d+=20)for(let i=0;i<16;i++){const u=x+Math.cos(i*.3927)*d,v=z+Math.sin(i*.3927)*d;if(ok(u,v)&&kelSDw(u,v)>r+15&&Math.abs(kelGround(u,v,rawH(u,v))-SKL.W)<16)return[Math.round(u),Math.round(v)];}return[x,z];}
// 岩や設備を置かない範囲
function kflKeep(x,z,m){if(!KFL.on)return false;return kflCh(x,z)<m+12||kflG(x,z)>-m-8;}
// 車両が入れない所：落ち口のすぐ手前と、深い滝つぼ
function kflIn(x,z){if(!KFL.on)return null;for(const q of KFL.Q){const[s,o]=kflL(q,x,z);if(s<-120||s>q.L||Math.abs(o)>130)continue;const e=s-kflLip(q,o);if(e>-18&&e<6&&Math.abs(o)<KFL.hw+3)return'滝の落ち口（流れが速くて進めません）';if(kflG(x,z)>KFG[2]*.9&&kflPd(q,s,o)<-7)return'滝つぼ（深くて入れません）';}return null;}
const kflHit=(x,z)=>{const r=kflIn(x,z);return r&&!kflIn(VEH.x,VEH.z)?r:null;};
/* ---------- 形 ---------- */
// 落ち口のまわりの岩：ふちの線にそった縦の列を、上の地面から谷の底まで下ろす
function kflRock(q){const C=[],T=[],W=SKL.W,hw=KFL.hw,rc=['#b48a64','#c89c70','#a47e5a','#c09468','#ae8662','#cfaa82'].map(RKa);
  // ふち（g＝0）の点を、滝の前の1点から放射状に探す
  const c0=[95,0],N=132;for(let j=0;j<=N;j++){const an=(.30+(1.4*j/N))*Math.PI,dx=Math.cos(an),dz=Math.sin(an);/* s の向きに cos */let lo=20,hi=330;for(let k=0;k<330;k+=6){const w=kflW(q,c0[0]+dx*k,c0[1]+dz*k);if(kflG(w[0],w[1])<=0){hi=k;lo=k-6;break;}}for(let k=0;k<9;k++){const m=(lo+hi)/2,w=kflW(q,c0[0]+dx*m,c0[1]+dz*m);if(kflG(w[0],w[1])>0)lo=m;else hi=m;}C.push([dx,dz,lo]);}
  const at=(c,e)=>kflW(q,c0[0]+c[0]*(c[2]-e),c0[1]+c[1]*(c[2]-e)),G=[],M=44;
  for(let j=0;j<=N;j++){const c=C[j],col=[],edge=Math.min(1,j/7,(N-j)/7);
    for(const e of[-110,-80,-54,-34,-22,-12,-5,-1]){const w=at(c,e);col.push([w[0],rvGy(w[0],w[1])+(e>-6?.25:.1),w[1],0]);}
    // 高さで等分した壁の点。その高さの崖の面の所まで奥へ
    const Y=[],E=Math.min(c[2]-4,190);for(let e=0;e<=E;e+=1.5){const w=at(c,e);Y.push(rvGy(w[0],w[1]));}const y0=Y[0],y1=Math.min(...Y);let i=0;
    for(let k=1;k<=M;k++){const y=y0+(y1-y0)*k/M;while(i<Y.length-1&&Y[i]>y)i++;const p=i?(Y[i-1]-y)/Math.max(.01,Y[i-1]-Y[i]):0,e=(i-1+clamp(p,0,1))*1.5,w0=at(c,Math.max(0,e)),ly=y/7.5+kflNo(w0[0]/90,w0[1]/90,8)*1.6,li=Math.floor(ly),b=kflNo(li*3.7,q.sd,9)*3.4+kflNo(w0[0]/14,w0[1]/14+li*1.9,10)*5+kflNo(w0[0]/5,w0[1]/5+li*5.3,12)*.9-(ly-li<.16?1.5:0),w=at(c,Math.max(0,e)+b*edge*(k<M?1:0)+.6);col.push([w[0],y-(k===M?1.5:0),w[1],1,li]);}
    {const w=at(c,Math.min(c[2]-2,(i+1)*1.5+9));col.push([w[0],y1-3,w[1],1,0]);}G.push(col);}
  const n=G.length,m=G[0].length,wet=(x,z,y)=>{const[s,o]=kflL(q,x,z);return(1-smooth01((Math.abs(o)-hw+4)/26))*(1-smooth01((s-60)/40))+.5*(1-smooth01((y-W-KFL.PL-4)/34));};
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=G[Math.max(0,j-1)][i],b=G[Math.min(n-1,j+1)][i],c=G[j][Math.max(0,i-1)],d=G[j][Math.min(m-1,i+1)],u=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...N)||1;G[j][i].n=N.map(p=>p/l);}
  const tri=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...N);if(l<1e-4)return;N=N.map(p=>p/l);
    const fl=!(a[3]||b[3]||c[3]);for(const p of[a,b,c]){let k;if(!p[3]||N[1]>.8&&p[1]>W-6)k=ldCol(p[0],p[2],surfAt(p[0],p[2]),p[1],.95,4);else{const r=lerp3(rc[((p[4]*7+q.sd)%6+6)%6],[176,136,100],.35+.3*kflNo(p[0]/40,p[2]/40,13)),w=clamp(wet(p[0],p[2],p[1]),0,1),e=kflNo(p[0]/9,p[1]/60,14);k=lerp3(r,[232,226,212],smooth01((e-.16)/.2)*.55*(1-w*.5)/* 塩の白いすじ */).map(v=>v/255*(1-.42*w)*(N[1]<-.05?.75:1));}
      const f=fl?.2:.45,g=p.n[0]*N[0]+p.n[1]*N[1]+p.n[2]*N[2]<0?-1:1,Q=[0,1,2].map(i=>N[i]*f+p.n[i]*g*(1-f)),ql=Math.hypot(...Q)||1;T.push([p[0],p[1],p[2],Q[0]/ql,Q[1]/ql,Q[2]/ql,k[0],k[1],k[2],fl?.36:.25,0,fl?.2:0]);}};
  for(let j=0;j+1<n;j++)for(let i=0;i+1<m;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];if((i+j)&1){tri(a,b,d);tri(d,b,c);}else{tri(a,b,c);tri(a,c,d);}}
  return[{faces:[{n:[0,1,0],c:[150,120,90],s:1,fc:[q.x,W-150,q.z],rv:T,v:[]}],cx:q.x,cy:W-150,cz:q.z}];}
// 深さの割合から、崖の面の位置（0〜1）を逆に求める
const kflIv=y=>{let i=0;while(i<KFP.length-2&&KFP[i+1][1]<y)i++;const a=KFP[i],b=KFP[i+1];return a[0]+(b[0]-a[0])*clamp((y-a[1])/(b[1]-a[1]),0,1);};
// 水：湖からの流れ・落ちる水・滝つぼの池
function kflWater(q){const T=[],W=SKL.W,hw=KFL.hw,N=26,G=[],PY=W+KFL.PL,o2=q.d;
  const strip=(G,N)=>{for(let j=0;j<N;j++)for(let k=0;k+1<G[j].length;k++){const a=G[j][k],c=G[j+1][k],d=G[j+1][k+1],e=G[j][k+1];T.push(a,d,c,a,e,d);}};
  for(let j=0;j<=N;j++){const u=j/N*2-1,o=u*(hw+1),lp=kflLip(q,o),c=[],ad=(s,o,y,rp,lk)=>{const w=kflW(q,s,o);c.push([w[0],y,w[1],rp,lk]);};
    for(const e of[-330,-270,-215,-165,-120,-82,-52,-30,-14,-4])ad(lp+e+(-lp)*smooth01((-e-60)/200),o*(1+.12*smooth01((-e-60)/200)),W+.14-.5*smooth01((e+30)/30),.1+.75*smooth01((e+90)/80),-1+smooth01((e+250)/200));
    {const w=kflW(q,lp+6,o);kflG(w[0],w[1]);}const ww=KFG[2]*1.06;let le=1;const R=40;for(let k=0;k<=R;k++){const y=W-.7+(PY-.6-W+.7)*Math.pow(k/R,1.0);const t=k/R,e=Math.max(le,kflIv(t)*ww*(1-.1*t)+1.4+2.6*smooth01(t*5)+kflNo(o/7,y/60,15)*5*smooth01(t*4));le=e;const pin=1-.10*smooth01(t*3)+kflNo(y/40,q.sd+u*2,16)*.05;ad(lp+e,o*pin,y,1,-.72*smooth01(t*6)/* 落ちる水は白っぽく */);}
    G.push(c);}
  const L0=100;for(const c of G){c.l=[L0];for(let k=1;k<c.length;k++)c.l.push(c.l[k-1]+Math.hypot(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1],c[k][2]-c[k-1][2]));}
  const V=(c,u,k)=>{const p=c[k],a=c[Math.max(0,k-1)],e=c[Math.min(c.length-1,k+1)],ds=Math.max(.2,Math.hypot(e[0]-a[0],e[2]-a[2])),sl=clamp((a[1]-e[1])/ds,.02,6),l=Math.hypot(sl,1);return[p[0],p[1],p[2],o2[0]*sl/l,1/l,o2[1]*sl/l,smooth01((Math.abs(u)-.6)/.4),hw/40*KFL.k,p[4],.49-.07*p[3],L0+(c.l[k]-L0)*KFL.k,.24+u*.08];};
  strip(G.map((c,j)=>c.map((_,k)=>V(c,j/N*2-1,k))),N);
  const S=[],K=12;for(let s=-64;s<=q.L;s+=s<120?9:14)S.push(s);S.push(q.L);const H=[];for(let j=0;j<=K;j++){const u=j/K*2-1;H.push(S.map(s=>{const w=Math.max(.5,kflPw(q,s)+2.5),p=kflW(q,s,kflPo(q,s)+u*w),f=1-smooth01((s-5)/150);return[p[0],PY+.05,p[1],o2[0]*.05,.9987,o2[1]*.05,smooth01((Math.abs(u)-.5)/.5)*(1-f),w/40,-.35*(1-f),.49-.07*f*.9,600+s,.24+u*.08];}));}strip(H,K);
  return[{faces:[{n:[0,1,0],c:[90,130,130],s:1,fc:[q.x,W-150,q.z],rv:T,v:[]}],cx:q.x,cy:W-150,cz:q.z}];}
// 描く。形は近づいたとき、1コマに1つずつ作る
function kflDraw(WM,WL){if(!KFL.on)return;let job=1;for(const q of KFL.Q){const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d>11000){if(q.m&&d>13000){freeMesh(q.m[0]);freeMesh(q.m[1]);q.m=null;}continue;}if(!q.m){if(!job)continue;job=0;q.m=[fillMesh(mkMesh(),kflRock(q),{}),fillMesh(mkMesh(),kflWater(q),{})];LAND.dirty=1;}drawMesh(q.m[0],WM);WL.push(q.m[1]);}}
// 滝つぼから立ちのぼる水煙（js/kel-wade.js から呼ぶ）
function kflMist(sky,WM){if(!KFL.on)return;const t=performance.now()/1e3,F=[],k=clamp(typeof sky.light==='number'?sky.light:.9,.18,1);for(const q of KFL.Q){const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d>5200||!q.m)continue;const n=d>2500?16:34;for(let i=0;i<n;i++){const h=t/(9+i%5)+i*.618,p=h%1,c=Math.floor(h),r=a=>((Math.sin((i*17.3+c*7.7+a+q.sd)*12.9898)*43758.5)%1+1)%1,o=(r(1)*2-1)*62,s=kflLip(q,o)+30+r(2)*34+p*46,w=kflW(q,s,o);F.push({x:w[0],y:SKL.W+KFL.PL+4+p*(30+r(3)*58),z:w[1],r:13+p*34,col:[.90*k,.94*k,.95*k],a:.32*Math.sin(Math.PI*Math.min(1,p*1.02)),life:1,max:1});}}if(F.length)cbSprites(WM,[],F);}
