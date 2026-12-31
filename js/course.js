'use strict';
/* ==== 試験場の地面（作者の指示 2026-12-28「走行試験は今より範囲を広くし…急な坂の上り下りも追加」「広い八角形の石壁の中のコロシアムのような砂漠」） ====
   800m四方の同じ場所を、TC.kind で2通りに使う：run＝走行コース、arena＝闘技場（形は js/arena.js）
   ・走行コースは3×3に分けた外周の8区画に、8種類の地面を並べて全部つなげる。まん中は空き地
   ・1周の道（TCP）は角の丸い四角。道の上は、どの車両も通れるように凹凸を小さくし、道をはずれると本来の荒さになる
   ・坂は上りも下りも同じ急さ。登れない車両は、自動運転のとき外側の平らな道へよける
   ・地面は50m四方の板に分け、近い板だけ細かく描く。800m全部を細かくすると、点が多すぎて iPad が落ちるため */
const TCZ={flat:{n:'平地',c:[0,0]},fine:{n:'起伏',c:[1,0]},slope:{n:'坂',s:'10〜30°',c:[2,0]},steep:{n:'急坂',s:'25〜45°',c:[2,1]},rock:{n:'岩場',c:[2,2]},big:{n:'大きな',s:'凸凹',c:[1,2]},sand:{n:'砂地',c:[0,2]},mud:{n:'泥地',c:[0,1]}};
const TCP={a:120,b:680,R:46,off:45,hw:15};
const TCG=TC.LEN/3,TCZA=[['flat','mud','sand'],['fine','','big'],['slope','steep','rock']];
const tcZone=(u,v)=>TC.crs?cuZone(u,v):TCZA[clamp(Math.floor(u/TCG),0,2)][clamp(Math.floor(v/TCG),0,2)]||'mid';
// 坂の並び：ax＝道の向き（0は横、1は縦）、a＝始まり、deg＝急さ、top＝高さ
const TCH=[[0,541,10,4],[0,598,20,5.4],[1,178,30,8],[1,290,25,8],[1,362,35,9],[1,430,45,9]].map(([ax,a,deg,top])=>{const run=top/Math.tan(deg*Math.PI/180),fl=8;return{ax,a,deg,top,run,fl,b:a+run*2+fl};});
const tcHill=(u,v)=>{let h=0;for(const q of TCH){const t=q.ax?v:u,w=Math.abs(q.ax?u-TCP.b:v-TCP.a);if(t<=q.a||t>=q.b||w>=TCP.hw+7)continue;h=Math.max(h,Math.min(1,(t-q.a)/q.run,(q.b-t)/q.run)*q.top*smooth01((TCP.hw+7-w)/7));}return h;};
// 1周の道からの離れ具合（m）
const tcRoad=(u,v)=>{if(TC.crs)return cuRoad(u,v);const m=(TCP.a+TCP.b)/2,k=(TCP.b-TCP.a)/2-TCP.R,x=Math.abs(u-m)-k,y=Math.abs(v-m)-k;return Math.abs(Math.hypot(Math.max(x,0),Math.max(y,0))+Math.min(Math.max(x,y),0)-TCP.R);};
// 大きな凸凹と岩場の、こぶの表（10mのますごとに分けて、近い物だけ数える）
const TCB=(()=>{const G=new Map(),R=rng(4242),K=(i,j)=>i+','+j,add=(z,n,f)=>{const[ci,cj]=TCZ[z].c;for(let q=0;q<n;q++){const o=f();o.x=ci*TCG+14+R()*(TCG-28);o.z=cj*TCG+14+R()*(TCG-28);if(z==='rock'&&tcRoad(o.x,o.z)<9)continue;for(let i=Math.floor((o.x-o.r)/10);i<=(o.x+o.r)/10;i++)for(let j=Math.floor((o.z-o.r)/10);j<=(o.z+o.r)/10;j++){const k=K(i,j);(G.get(k)||G.set(k,[]).get(k)).push(o);}}};
  add('big',330,()=>({r:2.5+R()*5,h:(R()<.25?-1:1)*(.6+R()*1.9)}));add('rock',620,()=>({r:1.2+R()*2.6,h:.2+R()*.7}));return G;})();
const tcBump=(u,v)=>{let h=0;for(const o of TCB.get(Math.floor(u/10)+','+Math.floor(v/10))||[]){const d=Math.hypot(u-o.x,v-o.z);if(d<o.r)h+=o.h*(.5+.5*Math.cos(d/o.r*Math.PI));}return h;};
// 試験場の中の高さ（u,v は試験場の角からの位置 m）
function tcH(u,v){if(TC.kind==='arena')return arenaH(u,v);if(TC.crs)return cuH(u,v);
  const k=tcZone(u,v),fu=u%TCG,fv=v%TCG,e=smooth01(Math.min(fu,fv,TCG-fu,TCG-fv)/12),base=fbm(u/38,v/38,79,2)*.5-.25;
  if(k==='fine')return base+e*(fbm(u/2.2,v/2.2,81,2)*.28+fbm(u/.9,v/.9,83,1)*.1);
  if(k==='slope'||k==='steep')return base*(1-e)+tcHill(u,v);
  if(k==='mud')return base+e*(fbm(u/6,v/6,85,2)*.25-.35);
  if(k==='sand')return base+e*(fbm(u/17,v/26,87,2)*2.2-1.1)*(.35+.65*smooth01((tcRoad(u,v)-6)/20));
  if(k==='rock'){const r=smooth01((tcRoad(u,v)-5)/7);return base+e*(tcBump(u,v)*r+fbm(u/1.6,v/1.6,91,2)*.24);}
  if(k==='big'){const r=smooth01((tcRoad(u,v)-7)/8);return base+e*(tcBump(u,v)*r+(1-r)*Math.sin(u*.45)*Math.sin(v*.3+u*.05)*.5);}
  return base;}
const tcSurf=(u,v)=>{if(TC.kind==='arena')return 1;const k=tcZone(u,v);return k==='mud'?MUDI:k==='sand'?1:k==='rock'?2:0;};
function tcIn(x,z){if(!TC.loc||!BUILDMODE&&TC.kind!=='deep')return false;const u=x-TC.loc.x0,v=z-TC.loc.z0;return u>=0&&v>=0&&u<=TC.LEN&&v<=TC.WID;}
function mudSink(){return TC.kind==='run'&&tcIn(VEH.x,VEH.z)&&tcZone(VEH.x-TC.loc.x0,VEH.z-TC.loc.z0)==='mud'?.55+.15*Math.sin(ANIMT/.7):0;}
// 場所：街・遺跡から離れた、まわりの高さのそろった平らな所
function tcLoc(){if(TC.loc)return TC.loc;const c0=MAPS/2,h=TC.LEN/2+TC.M;let best=null,bd=1e9;
  for(let r=0;r<12&&bd>14;r++)for(let a=0,n=Math.max(1,r*8);a<n;a++){const t=a/n*Math.PI*2,x=c0+Math.cos(t)*r*1400,z=c0+Math.sin(t)*r*1400;
    if(x<900||z<900||x>MAPS-900||z>MAPS-900||crtR(x,z)<CRT.zone+1900||crtR(x,z)>CRT.foot-1900)continue;if(MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+1100)||sitesNear(x,z,900).length)continue;
    const H=[];for(let i=-1;i<=1;i+=.5)for(let j=-1;j<=1;j+=.5)if(Math.max(Math.abs(i),Math.abs(j))===1)H.push(rawH(x+i*h,z+j*h));const d=Math.max(...H)-Math.min(...H);if(d<bd){bd=d;best={x0:x-TC.LEN/2,z0:z-TC.WID/2,hb:H.reduce((p,q)=>p+q,0)/H.length};}}
  TC.loc=best||{x0:c0-TC.LEN/2,z0:c0-TC.WID/2,hb:rawH(c0,c0)};TC.hb=TC.loc.hb;
  // 岩場の大きな岩（ぶつかる岩）。道のまわりはあける
  tcRocks();return TC.loc;}
function tcRocks(){if(TC.crs){TC.rk=TC.crs.K.map(o=>({u:o.u,v:o.v,x:TC.loc.x0+o.u,z:TC.loc.z0+o.v,r:o.r,h:o.r*(.75+o.s*.5),big:false,s:o.s,b:'rock',rot:o.rot}));return;}
  const R=rng(977),[ci,cj]=TCZ.rock.c;TC.rk=[];for(let q=0;q<90;q++){const u=ci*TCG+16+R()*(TCG-32),v=cj*TCG+16+R()*(TCG-32),r=1.6+R()*3.4,s=R(),rot=R()*6.28;if(tcRoad(u,v)<r+15||TC.rk.some(o=>Math.hypot(o.u-u,o.v-v)<o.r+r+7))continue;TC.rk.push({u,v,x:TC.loc.x0+u,z:TC.loc.z0+v,r,h:r*(.7+R()*.6),big:false,s,b:'rock',rot});}}
// 今のコースの名札（形を替えたら、地面の板と地図を作り直すため）と、走ってよい幅の半分
let tcKey=()=>TC.kind+(TC.crs?TC.crs.id+'/'+TC.crs.ver:''),tcHalf=()=>TC.crs?Math.max(6,TC.crs.w/2):13;
/* ---------- 描く ---------- */
const TCT={L:50,M:new Map(),k:''};
function tcCol(u,v,ny,h){let c;if(TC.kind==='arena')c=arenaCol(u,v);
  else if(u<0||v<0||u>TC.LEN||v>TC.WID)c=[176,138,98];
  else if(TC.crs)c=cuCol(u,v);
  else{const k=tcZone(u,v),d=tcRoad(u,v),n=vnoise(u*.35,v*.35,9);c=k==='mud'?[90+n*12,69,48]:k==='sand'?[204+n*10,168,116]:k==='rock'?[138+n*18,116,94]:k==='flat'?[182+n*8,148,108]:[174+n*10,138,99];
    if(d<4.6&&k!=='mud')c=c.map((q,i)=>q*.84+[150,122,92][i]*.16-8);if(d>4.4&&d<5.1&&k!=='mud')c=[214,204,180];
    if(k==='slope'||k==='steep')for(const q of TCH){const t=q.ax?v:u,w=Math.abs(q.ax?u-TCP.b:v-TCP.a);if(t<q.a-1||t>q.b+1||w>TCP.hw+3)continue;c=[150+n*12,144,134];if(Math.abs(t-q.a)<1.3||Math.abs(t-q.b)<1.3||Math.abs(t-q.a-q.run)<.8||Math.abs(t-q.b+q.run)<.8)c=q.deg>=35?[196,84,48]:[222,206,160];}
    }
  if(TC.kind!=='arena'&&u>=0&&v>=0&&u<=TC.LEN&&v<=TC.WID&&(u<1.6||v<1.6||u>TC.LEN-1.6||v>TC.WID-1.6))c=Math.floor((u+v)/3)%2?[214,176,60]:[44,42,38];
  const s=(.78+.22*ny)/255;return[c[0]*s,c[1]*s,c[2]*s];}
function tcTile(i,j,S){const L0=TC.loc,N=TCT.L/S,u0=i*TCT.L-TC.M,v0=j*TCT.L-TC.M,W1=N+3,H=new Float32Array(W1*W1);
  for(let b=0;b<W1;b++)for(let a=0;a<W1;a++)H[b*W1+a]=groundH(L0.x0+u0+(a-1)*S,L0.z0+v0+(b-1)*S)+.02;
  const at=(a,b)=>H[(b+1)*W1+a+1],V=[];for(let b=0;b<=N;b++)for(let a=0;a<=N;a++){const n=norm([-(at(a+1,b)-at(a-1,b))/(2*S),1,-(at(a,b+1)-at(a,b-1))/(2*S)]),u=u0+a*S,v=v0+b*S;V.push([L0.x0+u,at(a,b),L0.z0+v,...n,...tcCol(u,v,n[1]),0,0,0]);}
  const sk=S*.6+.3,T=new Float32Array((N*N*6+N*24)*STRIDE);let o=0;const p=(q,dy)=>{T.set(q,o);if(dy)T[o+1]-=dy;o+=STRIDE;},w=(a,b)=>V[b*(N+1)+a];
  for(let b=0;b<N;b++)for(let a=0;a<N;a++){p(w(a,b));p(w(a+1,b));p(w(a+1,b+1));p(w(a,b));p(w(a+1,b+1));p(w(a,b+1));}
  // ふち：となりの板と細かさが違っても、すき間から下が見えないように垂らす
  for(let a=0;a<N;a++)for(const[A,B]of[[w(a,0),w(a+1,0)],[w(a+1,N),w(a,N)],[w(0,a+1),w(0,a)],[w(N,a),w(N,a+1)]]){p(A);p(B);p(B,sk);p(A);p(B,sk);p(A,sk);}
  return T.subarray(0,o);}
function courseDraw(WM){if(!BUILDMODE||!TC.loc||!TC.on)return;const L0=TC.loc,cu=VEH.x-L0.x0,cv=VEH.z-L0.z0,n=(TC.LEN+TC.M*2)/TCT.L;
  if(TCT.k!==tcKey()){for(const t of TCT.M.values())freeMesh(t.m);TCT.M.clear();TCT.k=tcKey();}
  let jobs=[],ew=eyeWorld(),c=Math.cos(VEH.h),s=Math.sin(VEH.h),fx=c*FW[0]-s*FW[2],fz=s*FW[0]+c*FW[2];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i+.5)*TCT.L-TC.M,v=(j+.5)*TCT.L-TC.M,d=Math.hypot(u-cu,v-cv),id=i*64+j;let t=TCT.M.get(id);if(d>(TC.far||560)||TC.out&&TC.out(u,v)){if(t&&d>(TC.far||560)+60){freeMesh(t.m);TCT.M.delete(id);}continue;}
    const k=tcZone(u,v),rough=TC.kind==='run'&&(TC.crs||k==='fine'||k==='rock'||k==='big'||k==='steep'||k==='slope'),ln=LND.on&&TC.kind==='arena'/* 4つの戦場は、遠くも細かめに（岸や道の形がくずれるため） */,q=d<95?(rough?0:1):d<(t&&t.q<2?215:190)?(rough||ln?1:2):ln?2:3;if(!t||(t.q!==q&&!(t.q<q&&d<t.d+25)))jobs.push([(t?1e4:0)+d,i,j,q,id]);
    if(t){const x=L0.x0+u-ew[0],z=L0.z0+v-ew[1];if(x*fx+z*fz>-60)drawMesh(t.m,WM);}}
  jobs.sort((a,b)=>a[0]-b[0]);const t0=performance.now(),lim=TCT.M.size<30?400:5;
  for(const[d,i,j,q,id]of jobs){let t=TCT.M.get(id);const T=tcTile(i,j,[1.25,2.5,5,10][q]);if(!t)TCT.M.set(id,t={m:mkMesh()});gl.bindBuffer(gl.ARRAY_BUFFER,t.m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);t.m.tri.count=T.length/STRIDE;t.q=q;t.d=d%1e4;if(performance.now()-t0>lim)break;}}
/* ---------- 1周の道と自動運転 ---------- */
// 道を2mごとの点にする。lim＝この車両が登れる急さ。登れない坂は、外側の平らな道へよける
function tcPath(lim){if(TC.crs)return cuPath(lim);const{a,b,R,off}=TCP,P=[],leg=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/2);for(let i=0;i<n;i++)P.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]);},arc=(x,z,t0)=>{const n=Math.round(R*Math.PI/4);for(let i=0;i<n;i++){const t=t0+i/n*Math.PI/2;P.push([x+Math.cos(t)*R,z+Math.sin(t)*R]);}},H=Math.PI/2;
  leg(a+R,a,b-R,a);arc(b-R,a+R,-H);leg(b,a+R,b,b-R);arc(b-R,b-R,0);leg(b-R,b,a+R,b);arc(a+R,b-R,H);leg(a,b-R,a,a+R);arc(a+R,a+R,Math.PI);
  const N=P.length,O=new Float32Array(N);for(const q of TCH){if(q.deg<=lim)continue;P.forEach((p,i)=>{const t=q.ax?p[1]:p[0],w=Math.abs(q.ax?p[0]-b:p[1]-a);if(w<1&&t>q.a-6&&t<q.b+6)O[i]=1;});}
  const W1=22,Q=O.map((_,i)=>{let m=0;for(let d=-W1;d<=W1;d++)if(O[(i+d+N)%N])m=Math.max(m,1-Math.abs(d)/W1);return smooth01(m*1.25);});
  return P.map((p,i)=>{const q=P[(i+1)%N],r=P[(i-1+N)%N],l=Math.hypot(q[0]-r[0],q[1]-r[1])||1;return[p[0]+(q[1]-r[1])/l*off*Q[i],p[1]-(q[0]-r[0])/l*off*Q[i]];});}
const tcNear=(P,u,v,i0)=>{let b=0,bd=1e9;const n=P.length;for(let k=0;k<n;k++){const i=i0==null?k:(i0-8+k)%n;if(i0!=null&&k>70)break;const p=P[(i+n)%n],d=Math.hypot(p[0]-u,p[1]-v);if(d<bd){bd=d;b=(i+n)%n;}}return[b,bd];};
function tcAutoOn(on){TC.mv=on?'auto':null;TC.au=null;if(on){const m=mvState();TC.path=tcPath(Math.min(mobLimits().slope,m.climb(0,1))-1);}}
// 自動運転の操作：少し先の点へ鼻先を向ける。曲がり角とせまい所では速さを落とす
function tcAuto(){const P=TC.path,L0=TC.loc,n=P.length,u=VEH.x-L0.x0,v=VEH.z-L0.z0,A=TC.au||(TC.au={i:tcNear(P,u,v)[0],t:0,g:0,x:u,z:v});let[i,d]=tcNear(P,u,v,A.i);if(d>60)[i,d]=tcNear(P,u,v);A.i=i;
  const V=Math.abs(VEH.v),q=P[(i+Math.round((Math.max(9,L*.9)+V*.75)/2))%n],[fx,fz]=fwdW(),dx=q[0]-u,dz=q[1]-v,er=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz),w=P[(i+Math.round((14+V*2)/2))%n],e2=Math.abs(Math.atan2(fx*(w[1]-v)-fz*(w[0]-u),fx*(w[0]-u)+fz*(w[1]-v)));
  const slow=Math.max(Math.abs(er)*1.3,e2*.9),t=Math.abs(er)>1.9&&mvPivot()?0:clamp(1.15-slow,.3,1);return[t,clamp(er*CB_STEER*2,-1,1)];}
// 進めないまま8秒たったら、道の少し先へ移して続ける
function tcAutoStuck(dt){const A=TC.au;if(!A||TC.mv!=='auto')return;const u=VEH.x-TC.loc.x0,v=VEH.z-TC.loc.z0;if(Math.hypot(u-A.x,v-A.z)>5&&!(VEH.tip&&VEH.tip.over)){A.x=u;A.z=v;A.t=0;return;}A.t+=dt;if(A.t<8)return;const i=(A.i+20)%TC.path.length;tcPut(TC.path[i],TC.path[(i+3)%TC.path.length]);TC.au=null;toast('この車両では越えられない所だったので、道の少し先へ移しました');}
function tcPut(p,q){VEH.x=TC.loc.x0+p[0];VEH.z=TC.loc.z0+p[1];VEH.h=Math.atan2(q[1]-p[1],q[0]-p[0])+(FRONT>0?0:Math.PI);VEH.v=0;VEH.vs=0;VEH.om=0;VEH.pitch=VEH.roll=0;VEH.tip=null;VEH.stuck=null;VEH.rb=0;VEH.y=groundH(VEH.x,VEH.z);if(typeof recenterTerrain==='function')recenterTerrain();TER.dirty=true;}
// 選んだ地面の入口へ移る
function tcGo(k){const P=TC.path||(TC.path=tcPath(90)),n=P.length;if(TC.crs){tcPut(P[CUST-7],P[CUST]);TC.au=null;return;}let f=-1;for(let i=0;i<n;i++){const a=tcZone(...P[i]),b=tcZone(...P[(i+n-1)%n]);if(a===k&&b!==k){f=i;break;}}if(f<0)f=0;tcPut(P[(f+2)%n],P[(f+6)%n]);TC.au=null;}
// すぐ直す：車両の傷みと横倒しを、その場で元に戻す
function tcHeal(){CFG.dmg={z:{},c:{}};VEH.tip=null;VEH.stuck=null;try{save();}catch(e){}CB.ver=(CB.ver||0)+1;toast('車両が、すっかり直りました');}
function tcPanel(){if(typeof trUi==='function')trUi();}
// 試験の前の、車両のいた所と傷み。やめたら戻す（試験の間は、いる所を保存しない）
function tcKeep(){if(!TC.P)TC.P={x:VEH.x,z:VEH.z,h:VEH.h,y:VEH.y,tip:VEH.tip,dmg:JSON.stringify(CFG.dmg||null)};}
function tcBack(){const p=TC.P;if(!p)return;TC.P=null;Object.assign(VEH,{x:p.x,z:p.z,h:p.h,y:p.y,v:0,tip:p.tip,stuck:null});if(JSON.stringify(CFG.dmg||null)!==p.dmg){const d=JSON.parse(p.dmg);if(d)CFG.dmg=d;else delete CFG.dmg;CB.ver=(CB.ver||0)+1;try{save();}catch(e){}}}
{const _w=saveWorld;saveWorld=function(){if(TC.P)return;return _w.apply(this,arguments);};}
function tcStart(){if(!BUILDMODE)return;TC.kind='run';tcLoc();if(DRIVE.on){/* 大空洞から戻るときなど、試験の中での入れ替え。組み立てやタイトルへは戻さない */TC.on=false;TRUN.busy=true;try{stopDrive();}finally{TRUN.busy=false;}}tcKeep();TC.path=null;tcGo('flat');startDrive();TC.on=true;tcAutoOn(false);TER.dirty=true;tcPanel();}
function tcEnd(){tcBack();TC.on=false;TC.mv=null;tcPanel();const d=document.getElementById('dpad');if(d)d.style.display='';if(DRIVE.on)stopDrive();}
