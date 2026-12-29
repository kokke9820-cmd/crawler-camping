/* ================= 迷路の街の門（2026-12-29） =================
   作者の指示「門を含め新しく作る塔や城壁を、弐瓶勉風とナウシカ風にしつつ今の無骨さを残したデザインにする」。
   高さの違う2つのふくらんだ塊が、通り口の両わきに根を張り、その間に、重なる厚い殻のひさしが渡る。通り口は幅20m・高さ21mのまま（移動要塞も通れる）。
   のこぎり形の手すり・鉄格子・灯り・のぼりは使わない。左右は同じ形にしない（顔や城に見えるため） */
function* mzGate(H,T){const{f,Q,gh,rr,R,mul}=T,c=MZC.col,G=-Math.PI/2,r=mzRW(G),W=MZ.GW,GH=MZ.GH,g=Math.min(gh(0,-r),gh(-14,-r),gh(14,-r)),qc=-r;
  // 両わきの塊
  const mass=(s,w,h,K,sd)=>{const px=s*(W+w),a=s>0?Math.PI:0,n=30,sh=(e,y)=>.09*(Math.pow(Math.abs(Math.cos((e-a)*5)),.55)-.62)*smooth01((h*.8-y)/14)+.05*picGul(e*w*1.3+y*.05,sd),
      // 通り口の側は、まっすぐな面で切る（車両の幅をせばめない）
      L=wlm(MZK,()=>ftLoft(T,px,qc,g,K,{a,n,st:3.4,sh:(e,y)=>{const rad=ftSpl(K,y,1),d=1+sh(e,y),x=Math.cos(e)*rad*d+ftSpl(K,y,2),lim=w-1.2,ix=-s*x;return ix>lim&&y<GH+6?d*lim/Math.max(.1,ix)*(1)-0-1:d-1;},col:c.concat(MZE[0])}));return{L,px,a,h};};
  const A=mass(-1,14.5,66,[[-5,19],[4,16.6],[16,14.4],[30,13.4],[40,15,.2],[49,16.8,.8,-.6],[57,14.4,.9,-.4],[63,9.6,.8],[66,5.4,.8]],3);yield;
  const B=mass(1,13,49,[[-5,17],[4,15],[15,13],[25,12.6],[33,14.6,-.3],[40,14.6,-.8,-.4],[45.6,10.6,-.9],[49,6,-.9]],7);yield;
  const shell=(M,y0,y1,m,fl,gap)=>{for(let j=0;j<m;j++){const y=y0+(y1-y0)*j/m;mzV.shell(T,M.L,y,y+(y1-y0)/m+2.4,fl-.12*j,{a:M.a,n:30,w:j%2?4.5:3.5,ph:j*1.2+M.h,sc:1.5,gap:gap.includes(j)?3:0});}};
  wlm(MZK,()=>{shell(A,28,63,8,2.1,[1,5]);shell(B,24,46,5,1.9,[2]);});yield;
  // 根のひれ（通り口の側には出さない）
  wlm(MZK,()=>{for(const[M,s,E,h]of[[A,-1,[-1.05,-.35,.4,1.15,2.1,-2.1],66],[B,1,[-1.15,-.4,.45,1.2,2.2,-2.2],49]])E.forEach((e,j)=>{const an=(s>0?0:Math.PI)+e,k=[1,1.2,.85,1.1,.9,1][j],u=[4,8,5,2,11,3][j];const K=M.L,rd=y=>K.rad(y);mzV.fin(T,K,g,an,[[-4,8,rd(0)+6.5*k,4],[h*.08,8,rd(h*.08)+4.6*k,3.7],[h*.25,8,rd(h*.25)+2.6*k,3.3],[h*.5,8,rd(h*.5)+2.4*k,3],[h*.7,8,rd(h*.7)+3.6*k,2.6],[h*.86,6,rd(h*.86)+4*k,2.2],[h+u*.4,4,rd(h*.9)+2.4*k,1.6],[h+u,rd(h)+1,rd(h)+2.4,.7]],c[j%4]);});});yield;
  // ひさし：断面（前へのふくらみ・高さ）を横へ伸ばした、重なる殻
  const brow=(q0,dir,y0,y1,bl,x0,x1,col,dr)=>{const nx=12,PR=[[0,0],[.1,.55],[.28,.9],[.52,1],[.78,.8],[1,.3]],G=PR.map(([t,b])=>Array.from({length:nx+1},(_,i)=>{const x=x0+(x1-x0)*i/nx,k=2*(x-x0)/(x1-x0)-1,cv=1-.3*k*k;return[x,q0+dir*bl*b*cv,g+y0+(y1-y0)*t+dr*k*k+.5*Math.sin(x*.7+y0)*(t<.2?1:0)];}));picSkin(T,G,{m:MZK,ref:(k,i)=>[G[k][i][0],q0-dir*8,G[k][i][2]],col:k=>mul(col,.86+.05*k)});for(let i=0;i<nx;i++)f([Q(...G[0][i]),Q(...G[0][i+1]),Q(G[0][i+1][0],q0-dir*9,G[0][i+1][2]+.4),Q(G[0][i][0],q0-dir*9,G[0][i][2]+.4)],mul(c[3],.55),Q(0,q0,g+y0+40));};
  for(const[dir,q0]of[[-1,qc-9],[1,qc+7]]){const m=dir<0?5:4;for(let j=m-1;j>=0;j--){const y=GH+j*4.4;brow(q0-dir*j*.9,dir,y,y+6.6,(dir<0?[6.4,5.6,5.2,4.4,3.4]:[4,3.8,3.2,2.6])[j],-W-5,W+5,c[(j*2+1)%4],-1.1-.25*j);}}yield;
  // 上のおおい：2つの塊の間の背（低くふくらむ屋根）と、背びれ
  {const y0=GH+17,N=10,M=8,G=Array.from({length:M+1},(_,k)=>Array.from({length:N+1},(_,i)=>{const x=-W-6+(2*W+12)*i/N,t=k/M*2-1;return[x,qc-1+t*13,g+y0+(1-t*t)*6.5-.02*x*x+.6*Math.sin(i*1.7+k)];}));picSkin(T,G,{m:MZK,ref:()=>[0,qc,g+y0-20],col:(k,i)=>mul(MZE[0],.9+.05*((i+k)%3))});wlm(MZK,()=>{for(const[x,u]of[[-5.4,7],[.8,10.5],[6,5]]){const V=(a,b)=>[x,qc-1+a,g+y0+b];for(const e of[-1,1]){const w=1.1*e;f([V(-12,-2),V(-9,u*.5+4),V(-2,u+6),V(4,u*.8+5),V(11,0)].map(v=>Q(v[0]+w*.7,v[1],v[2])),c[1],Q(x-e*4,qc,g+y0+3));}const P=[[-12,-2],[-9,u*.5+4],[-2,u+6],[4,u*.8+5],[11,0]];for(let k=0;k<4;k++)f([-1,1].map(e=>Q(x+e*.77,qc-1+P[k][0],g+y0+P[k][1])).concat([1,-1].map(e=>Q(x+e*.77,qc-1+P[k+1][0],g+y0+P[k+1][1]))),mul(c[0],1.08),Q(x,qc-1,g+y0-9));}});}yield;
  // 通り口の中：段になってせばまる四角い枠・天井のあばら
  const box=T.box;wlm(MZK,()=>{for(let k=0;k<6;k++){const q=qc-11+k*4.2,e=[0,.9,1.5,1.5,.9,0][k];for(const s of[-1,1]){box(s*(W+2.2+(1.5-e)*.4),q,0,3.6,2.9,g-4,g+GH+1.5,mul(c[k%4],.86));picFrus(T,s*(W+.9),q,0,2.2,2.3,1.4,1.9,g-4,g+GH*.42,mul(c[(k+1)%4],.92));}box(0,q,0,2*W+6,2.7,g+GH-.2-e*.5,g+GH+3.4,mul(c[(k+2)%4],.72));}});
  // 引き上げた厚い扉の板（3枚ずれて重なる）と、わきの太い管
  wlm(5,()=>{for(let k=0;k<3;k++)box(rr(-.3,.3),qc-1.6+k*1.3,0,2*W-.6-k*1.6,1.1,g+GH-2.8+k*.9,g+GH+2,mul(MZC.rust[k],.85));});
  mzSwap(()=>{for(const[s,y0,y1,q,d]of[[-1,24,37,qc-15.4,1.5],[1,8,30,qc-14.4,1.2],[-1,12,30,qc+15,1.6]])wlm(5,()=>ftPipe(T,[[s*(W+15),q+4*(q<qc?1:-1),g+y0-2],[s*(W+11),q-1.4*(q<qc?1:-1),g+y0],[s*(W+6),q-2.4*(q<qc?1:-1),g+y0+(y1-y0)*.4],[s*(W+3),q-2*(q<qc?1:-1),g+y1-2],[s*(W-2),q+3*(q<qc?1:-1),g+y1]],[0,.4,.9],d,{n:9,ring:1}));
    // 口と切れこみ：左右で数も大きさも変える
    // ひさし（通り口の上と、その両わき）・外壁の付け根・前を通る管の所には開けない
    const PI=[[-1,24,37,qc-15.4,1.5],[1,8,30,qc-14.4,1.2],[-1,12,30,qc+15,1.6]];for(const M of[A,B])M.L.no=(e,y)=>{const p=M.L.at(e,y),r=M.L.rad(y),C=M.L.C(y),ox=C[0]+Math.cos(e)*(r+1.5);if(Math.abs(ox)<W+7&&y>GH-4&&y<GH+27||Math.abs(p[0])<W+4.5)return true;if(Math.abs(C[1]+Math.sin(e)*r-qc)<MZ.TH/2+8&&Math.abs(p[0])>W+9&&y<MZ.WH+8||p[1]>qc&&Math.abs(Math.abs(p[0])-37)<9&&y<30)return true;return PI.some(([s,y0,y1,q,d])=>{if(s*p[0]<0||(q<qc)!==(p[1]<qc))return false;const X=[W-2,W+3,W+6,W+11,W+15],Y=[y1,y1-2,y0+(y1-y0)*.4,y0,y0-2],x=Math.abs(p[0]);for(let i=0;i<4;i++)if(x>=X[i]-1.5&&x<=X[i+1]+1.5&&y>Math.min(Y[i],Y[i+1])-d-1.6&&y<Math.max(Y[i],Y[i+1])+d+1.6)return true;return false;});};
    wlm(MZK,()=>{for(const[M,e,y,s]of[[A,1.5,40.5,1.5],[A,1.9,34,1]]/* 目に見えないように、片側だけに小さく */)mzV.port(T,M.L,M.a+(M===A?-1:1)*-e,y,s,{d:2.6+s*.25,t:e});for(const[M,e,y,h]of[[A,-1.3,10,9],[A,-1.62,12,10],[A,-1.95,9,8],[B,1.3,9,8],[B,1.66,11,6],[A,1.4,10,9],[B,-1.5,10,8]])mzV.slot(T,M.L,M.a+e,y,1,h);});});}
/* 街ぜんたい */
PIC.maze={mat:MZK,NT:MZNT,r:400,dist:470,far:2800,rE:mzRE,net:()=>mzNet(),
  // 街の中の地面：踏み固めた、壁と同じ土の色（まわりの赤い地面のままだと、道と家が浮いて見えた）。石も置かない
  fld(H,p,q){const e=mzRE(Math.atan2(q,p))-7-Math.hypot(p,q),n=fbm(p/38,q/38,873,3);return e<-16?null:[lerp3([168,136,98],[194,166,124],clamp(.5+n,0,1)),.86*smooth01((e+16)/14)];},ns:(p,q)=>Math.hypot(p,q)<mzRE(Math.atan2(q,p))+6||Math.abs(p)<9&&q<0&&q>-500,
  // 奥の側は、壁の上に近い高さの台地が外につづく（絵のとおり、くぼ地の街）
  g(H,p,q,h){const d=Math.hypot(p,q),a=Math.atan2(q,p),e=d-mzRE(a),k=smooth01((Math.sin(a)+.8)/.35);return h+35*k*smooth01((e+9)/13)*smooth01((190-e)/170);},
  // 近くでは、先に奥行きだけを描く（js/game.js の depthFirst）。塔と塀が何重にも重なり、隠れる所まで塗ると約2割重かった
  plan(H,R){mzPlan(H,R);H.dpf=picW(H,0,0);H.hid=()=>mzHid(H);},wall:['#c9c0b0','#bdb09c','#d3cab8','#c4a888','#b89a7c','#c0b096'],acc:['#c4683c','#b4523c','#5f7a8a','#c39a50','#7d8468','#a86a58'],
  *parts(H,T){yield*mzOuter(H,T);yield*mzInner(H,T);yield*mzTowers(H,T);yield*mzSwapG(mzGate(H,T));yield*mzSwapG(mzSpires(H,T));yield*mzYard(H,T);}};
// 塔の道具（js/fort-spire.js）は FTC の色を読むので、少しずつ作る間だけ、この街の色に替える
/* 外から見たとき、城壁に隠れて見えない区画を描かないための見きわめ（2026-12-29。門の前で車両に乗ると、見えない家と塀まで描いて約12%重かった）。
   目が壁の外の低い所にあるときだけ効く。区画の箱の四すみの上の端へ目から線を引き、4本とも壁の一番低いふち（26m）より下を通れば隠れている。門の口から見える所は、必ず描く。 */
const MZRT=new Float32Array(1440);/* 壁までの長さの表（毎コマ何千回も引くので） */
function mzHid(H){if(!MZRT[0])for(let i=0;i<1440;i++)MZRT[i]=mzRE((i+.5)/1440*6.28318531);const RI=(p,q)=>MZRT[Math.floor((Math.atan2(q,p)+6.28318531)*229.183118)%1440];
  const ew=eyeWorld(),ey=eye[1]+VEH.y,E=picL(H,ew[0],ew[1]),rO=mzRE(Math.atan2(E[1],E[0]));if(Math.hypot(E[0],E[1])<rO+4)return null;
  if(!H.hidY){const t=TERDRAW;TERDRAW=true;const g=Array.from({length:360},(_,i)=>{const a=i/360*6.28318531,r=mzRW(a)-20,w=picW(H,Math.cos(a)*r,Math.sin(a)*r);return groundH(w[0],w[1]);});TERDRAW=t;H.hidY=g.map((_,i)=>Math.min(g[(i+358)%360],g[(i+359)%360],g[i],g[(i+1)%360],g[(i+2)%360])+26);}
  if(ey>Math.max(...H.hidY)+30)return null;
  return(x0,z0,x1,z1,y1)=>{let lo=1e9,hi=-1e9,ft=false;for(let i=0;i<4;i++){const C=picL(H,i&1?x1:x0,i&2?z1:z0);if(C[0]*C[0]+C[1]*C[1]>(RI(C[0],C[1])-14)**2)return false;let a=0,b=1,p=0,q=0;for(let k=0;k<9;k++){const m=(a+b)/2;p=E[0]+(C[0]-E[0])*m;q=E[1]+(C[1]-E[1])*m;if(p*p+q*q>(RI(p,q)-7)**2)a=m;else b=m;}
    const an=Math.atan2(q,p);if(ey+(y1-ey)*b>H.hidY[Math.floor((an+6.28318531)/6.28318531*360)%360])return false;if(q<0){ft=true;if(Math.abs(p)<15)return false;}lo=Math.min(lo,p);hi=Math.max(hi,p);}return !(ft&&lo<0&&hi>0);};}
function* mzSwapG(g){for(;;){const r=mzSwap(()=>g.next());if(r.done)return;yield;}}
function* mzYard(H,T){const{rr}=T,CL=['#a34f3a','#4d7a80','#bd9448','#cdbf9f'];yield*H.fdG();let n=0;for(const[p,q,an,d,wd,r]of H.FD){if(n++%6===0)yield;const w=picW(H,p,q),e=picW(H,p+Math.cos(an),q+Math.sin(an));hsCrop(H,w[0],w[1],Math.atan2(e[1]-w[1],e[0]-w[0]),d/4,3,r,wd/4);}for(const[p,q,a,b]of H.YD){yield;const w=picW(H,p,q);if(a<.4)hsTree(H,a<.12?2:a<.2?3:4,w[0],w[1],a<.2?rr(.6,.85):rr(.7,1.1),b);else ydPut(H,['jars','bags','bench','shade','junk','line','jars'][Math.floor(b*7)],w[0],w[1],b*6.28,b*7>=5&&b*7<6?3:0,'#a08a68',CL[Math.floor(a*97)%4],b);}}
