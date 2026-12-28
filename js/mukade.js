'use strict';
/* ==== 巨大ムカデ2種類：ベニオニ（山脈の上層）とヨイオニ（中心部）（作者の指示と決定 2026-12-28） ====
   ・全長600mを超える。狩る相手ではなく、倒れない。撃つと少しひるむが、怒って速くなる
   ・ベニオニは山の斜面を登ってくる車両を、ヨイオニは不可侵地域のふちへ近づく車両を襲う。前ぶれ（地ひびき）→地面から出る→追う→離れるとあきらめ、地面へもぐる
   ・形は img/wild/mk_名札.bin。胴の節3つ（ベニオニは前の3節も）を何度も使い、頭の通った道から毎コマ作る背骨の節点に沿って、GPUで曲げる。置いた足は地面の上ですべらない
   ・近い節だけ細かい形で描く（MKQ）。全部で約20万三角まで
   中の座標：s＝頭の付け根から尾へ向かう長さ(m)。形の x＝横・y＝背の向き・z＝s の向き */
const MKD={
 beni:{n:'ベニオニ',W:24.07,H0:26.5,p:12.034,ns:48,K:t=>t<.16?lerp(.66,1,mkS(-.02,.15,t)):t<.55?1:lerp(1,.36,mkS(.55,1.04,t)),fl:null,lat:44,run:15,sat:.86,br:1,tl:5,step:22,fr:3},
 yoi:{n:'ヨイオニ',W:21,H0:22.89,p:12.8625,ns:41,K:t=>t<.14?lerp(.70,1,mkS(-.02,.13,t)):t<.64?1:lerp(1,.5,Math.pow(mkS(.64,1.03,t),1.15)),fl:s=>mkS(41*12.8625-78.75,41*12.8625-3.15,s),lat:21,run:16.5,sat:.92,br:1.45,tl:9,step:20,fr:0}};
const mkS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
// 決まった値：warn 前ぶれの秒・bite 頭を振りおろす威力と貫く力・tread 体がぶつかる威力・flin ひるむまでに要る傷み・far 出る距離・rest 次に出るまでの秒
const MKV={warn:13,bite:[62,130],tread:[13,60],flin:420,far:240,rest:80,reach:27,up:36,trail:3,near:[75,5],mid:[230,13]};
const MKG={D:{},A:null,w:null,rest:0,sk:0,snd:0};
for(const k in MKD){const D=MKD[k],K={n:D.n,mk:1,wl:1,gi:1,md:'gd',see:0,A:3,walk:8,run:D.run,num:[1,1],cap:1,rate:0,hp:1e7,mm:70,meat:0,kara:0,rare:0,hl:20,hw:D.W*.8,H:D.W*1.5,cl:2,low:1,cyc:12,w:0,B:[20,D.W,D.W*1.5],lost:1e9,far:1e4,zn:{F:'顔',B:'首の後ろ',L:'左の殻',R:'右の殻',T:'背中の殻',GL:'左の脚',GR:'右の脚'}};
 // 荒野の群れや試験の一覧には出さない（数え上げに入らない形で足す）
 for(const T of[WLDK,HUK,WLDH,WLDP])Object.defineProperty(T,k,{value:T===WLDH?()=>0:T===WLDP?WLDP.oobasami:K,enumerable:false});}
/* ---- 描き方 ---- */
const VS_MK=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aE;layout(location=4)in vec3 aM;
uniform mat4 uVP;uniform vec4 uNP[12],uNT[12],uNU[12];uniform vec4 uA;uniform float uR,uMr,uMo,uTm;uniform vec4 uLg[2];uniform int uNn;
out vec3 vWorld,vNor,vLoc;out vec4 vCol;out float vGl;
void main(){vec3 p=aP*uR+aM*uMr*uMo;vLoc=vec3(p.xy,p.z+uA.x);vGl=max(aN.w,0.);
 int sd=int(aE.y*255.+.5);if(sd>0){vec4 g=uLg[sd-1];float t=aE.x,sg=sd==1?1.:-1.;p.z+=g.x*t;p.y+=g.y*t*t*.5+g.y*t*.5+max(g.z,0.)*sin(t*2.4)*.35;p.x+=sg*(g.w*t+max(g.z,0.)*sin(t*3.14)*.22);}
 if(aE.z>0.){float a=uTm*.9+p.z*.045;p+=aE.z*vec3(sin(a+sign(p.x)*1.1)*5.,cos(a*.77+p.x*.02)*3.6,sin(a*.6)*2.);}
 float q=(p.z+uA.x-uA.y)/uA.z;int i=clamp(int(floor(q)),0,uNn-2);float t=q-float(i);
 vec4 a=uNP[i],b=uNP[i+1];vec3 T0=uNT[i].xyz*uA.z,T1=uNT[i+1].xyz*uA.z,c,T,U;float kx,ky;
 if(t<0.){c=a.xyz+T0*t;T=T0;U=uNU[i].xyz;kx=a.w;ky=uNT[i].w;}
 else if(t>1.){c=b.xyz+T1*(t-1.);T=T1;U=uNU[i+1].xyz;kx=b.w;ky=uNT[i+1].w;}
 else{float u=t*t,v=u*t;c=(2.*v-3.*u+1.)*a.xyz+(v-2.*u+t)*T0+(3.*u-2.*v)*b.xyz+(v-u)*T1;T=mix(T0,T1,t);U=mix(uNU[i].xyz,uNU[i+1].xyz,t);kx=mix(a.w,b.w,t);ky=mix(uNT[i].w,uNT[i+1].w,t);}
 T=normalize(T);U=normalize(U-T*dot(U,T));vec3 S=cross(U,T);vWorld=c+S*p.x*kx+U*p.y*ky;vNor=S*aN.x+U*aN.y+T*aN.z;vCol=aC;gl_Position=uVP*vec4(vWorld,1.);}`;
const FS_MK=`#version 300 es
precision highp float;in vec3 vWorld,vNor,vLoc;in vec4 vCol;in float vGl;
uniform vec3 uLight,uFog,uEye,uLD;uniform float uFogOn,uNight,uLand,uQ,uSat,uDet,uBr;uniform vec2 uFogD;
${GL_LAND.slice(0,GL_LAND.indexOf('// 映画の風景の砂'))}
out vec4 o;
void main(){vec3 V=normalize(uEye-vWorld),n=normalize(vNor),a=vCol.rgb;float ao=vCol.a,gl=vGl*.55,d=distance(vWorld,uEye);if(dot(n,V)<0.)n=-n;
 // 肌のしわと粒：形の上の場所から、面の向きに合う平らな絵を選んで重ねる。離れると消える
 if(uDet>.5){vec3 g=abs(cross(dFdx(vLoc),dFdy(vLoc)));vec2 p=g.y>g.x&&g.y>g.z?vLoc.xz:g.x>g.z?vLoc.yz:vLoc.xy;float k=1.-smoothstep(60.,260.,d),k2=1.-smoothstep(18.,80.,d);
  vec4 A=texture(uN1,p*vec2(.021,.055)),B=texture(uN1,p*.13+.3),C=texture(uN1,p*.61+.7);vec3 t=vec3((A.rg-.5)*.5*k+(B.gb-.5)*.62*k+(C.rg-.5)*.6*k2,0.);
  n=normalize(n+vec3(t.x,t.y*.6,t.y)-n*dot(n,vec3(t.x,t.y*.6,t.y)));a*=1.+((A.b-.5)*.5+(B.a-.5)*.42)*k+(C.b-.5)*.36*k2;gl*=.6+.8*B.r;}
 float l=(a.r+a.g+a.b)/3.;a=clamp(l+(a-l)*uSat,0.,1.);a*=mix(vec3(.34,.27,.27),vec3(1.),smoothstep(.02,.85,ao));
 // 背に積もった砂
 a=mix(a,vec3(.66,.52,.38)*(.5+.5*ao),.20*smoothstep(.55,.95,n.y)*ao);
 vec3 c;
 if(uLand>1.5){float nl=max(0.,dot(n,uSun)),s=nl>.001?landSh(vWorld,n):0.,dn=.5-.5*n.y,sd=dot(n.xz,normalize(uSun.xz+vec2(1e-4)));
  vec3 am=uAmb*mix(vec3(.80,.80,.84),vec3(1.10,1.07,1.02),clamp(.5+.42*sd+.38*n.y,0.,1.))*uBr+uSC*vec3(.62,.40,.23)*.28*dn;
  vec3 h=normalize(V+uSun);float sp=pow(max(dot(n,h),0.),mix(10.,80.,gl))*gl*s,fr=pow(1.-max(dot(n,V),0.),4.);
  c=(a*(am*mix(.35,1.,ao)+uSC*.86*nl*s)+uSC*sp*.4*ao+uAmb*fr*gl*.3*ao)*uLight*uTn[7].y;c=mix(c,uFog,airT(d,vWorld.y));}
 else{float nl=max(0.,dot(n,uLD));c=a*(.5+.55*nl)*uLight;if(uFogOn>1.5)c=mix(c,uFog,clamp((d-uFogD.x)/max(1.,uFogD.y),0.,1.));}
 o=vec4(c,1.);}`;
let PMK=null;
function mkGo(){if(PMK)return PMK;if(!MKG.pre){MKG.pre=1;glPre(VS_MK,FS_MK);}const p=GLPRE.get(humVs(VS_MK,FS_MK)+FS_MK);if(p&&glWait(p))return null;PMK=mkProg(VS_MK,FS_MK);ldSmp(PMK);gl.useProgram(PM.p);return PMK;}
function mkLoad(k){const D=MKG.D[k];if(D)return D.ok?D:null;const d=MKG.D[k]={};fetch(`img/wild/mk_${k}.bin?v=1`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>{d.b=b;}).catch(()=>{delete MKG.D[k];});return null;}
function mkUp(d){// 読めた形をGPUへ
 const b=d.b,n=new Uint32Array(b,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const al=v=>v+3&~3;d.P={};for(const k in H.parts)d.P[k]=H.parts[k].map(([nv,ni,R,mr])=>{const p=0,a=al(nv*6),c=a+nv*4,e=c+nv*4,m=e+nv*4,z=mr?al(m+nv*6):m,va=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(b,o,z),gl.STATIC_DRAW);
  const at=(i,s,t,f)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,t,true,0,f);};at(0,3,gl.SHORT,p);at(1,4,gl.BYTE,a);at(2,4,gl.UNSIGNED_BYTE,c);at(3,4,gl.UNSIGNED_BYTE,e);if(mr)at(4,3,gl.SHORT,m);o+=z;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(b,o,ni),gl.STATIC_DRAW);o+=al(ni*2);gl.bindVertexArray(null);return{va,vb,ib,n:ni,R,mr};});d.b=null;d.ok=1;}
function mkReady(k){mkGo();const D=MKG.D[k];if(D&&D.b)mkUp(D);return mkLoad(k)&&PMK?MKG.D[k]:null;}
function mkFree(k){const D=MKG.D[k];if(!D||!D.ok)return;for(const n in D.P)for(const g of D.P[n]){gl.deleteBuffer(g.vb);gl.deleteBuffer(g.ib);gl.deleteVertexArray(g.va);}delete MKG.D[k];}
/* ---- 道と背骨 ---- 頭の付け根が通った所を MKV.trail おきに覚える。dep＝地面からの深さ */
function mkPt(O,x,z,h,dep){const l=MKD[O.an].lat,c=Math.cos(h),s=Math.sin(h);return{x,z,y:groundH(x,z),a:groundH(x-s*l,z+c*l),b:groundH(x+s*l,z-c*l),dep};}
function mkAt(O,s){const L=O.tr,q=Math.max(0,(s+O.fr)/MKV.trail),i=Math.min(L.length-2,q|0),t=Math.min(1,q-i),a=L[L.length-1-i],b=L[L.length-2-i],m=k=>a[k]+(b[k]-a[k])*t;return[m('x'),m('y'),m('z'),m('dep'),m('a'),m('b')];}
// 節点：i＝-1〜。場所・尾へ向かう向き・背の向き
function mkSpine(O){const D=MKD[O.an],p=D.p,L=D.ns*p,N=D.ns+D.tl+1,G=[];for(let i=0;i<=N;i++){const s=i*p,A=mkAt(O,Math.max(0,s-p)),B=mkAt(O,s),C=mkAt(O,s+p),y=(A[1]+B[1]*2+C[1])/4,u=O.up*Math.pow(Math.max(0,1-s/105),2),tl=O.an==='yoi'?Math.pow(Math.max(0,(s-L+30)/125),1.7)*17*(1+.12*Math.sin(ANIMT*.6)):0;G.push({x:B[0],z:B[2],g:y,dep:B[3],up:u+tl,rl:clamp((B[4]-B[5])/(2*D.lat),-.5,.5),k:D.K(s/L),s});}
 for(let i=0;i<=N;i++){const a=G[Math.max(0,i-1)],b=G[Math.min(N,i+1)],q=G[i],f=v=>v.g+v.dep+v.up,T=norm([b.x-a.x,f(b)-f(a),b.z-a.z]);q.T=T;let S=norm([T[2],0,-T[0]]);/* S＝U×T */S=norm([S[0],q.rl*(1-Math.min(1,q.up/8)),S[2]]);let U=[T[1]*S[2]-T[2]*S[1],T[2]*S[0]-T[0]*S[2],T[0]*S[1]-T[1]*S[0]];U=norm(U);if(U[1]<0)U=U.map(v=>-v);q.U=U;q.S=S;}
 for(let i=0;i<=N;i++){const q=G[i],h=D.H0*Math.min(1,q.k)+Math.sin(q.s*.035-ANIMT*1.3)*.5;q.p=[q.x+q.U[0]*h,q.g+q.dep+q.up+q.U[1]*h,q.z+q.U[2]*h];}return O.G=G;}
/* ---- 描く ---- */
function mkPaint(O,WM,sh){const R=mkReady(O.an);if(!R||!O.G)return;if(!HU.sh)dgSh();const D=MKD[O.an],p=D.p,G=O.G,N=G.length-1,L=D.ns*p,sky=WILD.sky,P=PMK,u=P.u;
 // 影
 if(!sh)for(let i=1;i<D.ns;i+=2){const q=G[i];if(q.dep<-12)continue;const M=M4.id(),w=D.W*1.25*q.k,l=p*1.5,y=q.g+.5,f=norm([q.T[0],0,q.T[2]]),S=q.S,n=norm([S[1]*f[2]-S[2]*f[1],S[2]*f[0]-S[0]*f[2],S[0]*f[1]-S[1]*f[0]]);const v=n[1]<0?n.map(e=>-e):n;M[0]=S[0]*w;M[1]=S[1]*w;M[2]=S[2]*w;M[4]=v[0];M[5]=v[1];M[6]=v[2];const e=norm(q.T);M[8]=e[0]*l;M[9]=(q.up>1?0:e[1])*l;M[10]=e[2]*l;M[12]=q.x;M[13]=y;M[14]=q.z;drawMesh(HU.sh,M4.mul(WM,M),{alpha:(MKG.shd?.16:.34)/(1+q.up*.05),noLines:1});}
 gl.useProgram(P.p);setCommon1(P,sky);gl.uniform3fv(u.uLight,sky.light);gl.uniform1f(u.uFogOn,CURFOG);if(LAND.M)ldUni(P,2);else gl.uniform1f(u.uLand,0);
 gl.uniform1f(u.uSat,D.sat);gl.uniform1f(u.uBr,D.br);/* 中心部は暗いので、形が見えるだけ明るくする */gl.uniform1f(u.uDet,LAND.n1&&LAND.M?1:0);gl.uniform1f(u.uTm,ANIMT);gl.vertexAttrib3f(4,0,0,0);
 const V=G.map(q=>({p:ldRot([q.p[0]-VEH.x,q.p[1]-VEH.y,q.p[2]-VEH.z]),T:ldRot(q.T),U:ldRot(q.U),k:q.k,s:q.s})),A=new Float32Array(48),B=new Float32Array(48),C=new Float32Array(48),M=VPm;
 const put=(i0,n,one)=>{for(let j=0;j<n;j++){const q=V[Math.min(N,i0+j)],f=!one&&D.fl?D.fl(q.s):0;A.set(q.p,j*4);A[j*4+3]=one?1:q.k*(1+.42*f);B.set(q.T,j*4);B[j*4+3]=one?1:q.k*(1-.46*f);C.set(q.U,j*4);}gl.uniform4fv(u['uNP[0]'],A);gl.uniform4fv(u['uNT[0]'],B);gl.uniform4fv(u['uNU[0]'],C);gl.uniform1i(u.uNn,n);};
 const see=(c,r)=>{const w=M[3]*c[0]+M[7]*c[1]+M[11]*c[2]+M[15],x=M[0]*c[0]+M[4]*c[1]+M[8]*c[2]+M[12],k=Math.hypot(M[0]+M[3],M[4]+M[7],M[8]+M[11]);return w>-r&&Math.abs(x)<w+r*k;};
 const dr=g=>{gl.uniform1f(u.uR,g.R);gl.uniform1f(u.uMr,g.mr||0);gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);MKG.tri+=g.n/3;PERF.cnt&&PERF.cnt(g.n/3);};
 MKG.tri=0;gl.disable(gl.BLEND);const lo=sh||LAND.q<1||LITEH.ms>34,Z=new Float32Array(8),ds=c=>Math.hypot(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]);
 const Q=[];for(let i=0;i<D.ns;i++){const c=V[i].p;if(G[i].dep<-62||!see(c,70))continue;Q.push([ds(c),i]);}Q.sort((a,b)=>a[0]-b[0]);
 Q.forEach(([d,i],j)=>{const q=sh?2:d<MKV.near[0]&&j<MKV.near[1]&&!lo?0:d<MKV.mid[0]&&j<MKV.mid[1]?1:2,i0=Math.max(0,i-1);put(i0,4);gl.uniform4f(u.uA,i*p,i0*p,p,0);O.lg&&O.lg[i]?Z.set(O.lg[i]):Z.fill(0);gl.uniform4fv(u['uLg[0]'],Z);dr(R.P[(i<D.fr?'f':'s')+i%3][q]);});
 gl.uniform4fv(u['uLg[0]'],Z.fill(0));
 {const d=ds(V[0].p)-25;if(G[0].dep>-62&&see(V[0].p,95)){put(0,2,1);gl.uniform4f(u.uA,0,0,p,0);gl.uniform1f(u.uMo,O.mo);dr(R.P.h[sh?2:d<115&&!lo?0:d<330?1:2]);gl.uniform1f(u.uMo,0);}}
 {const c=V[D.ns].p,d=ds(c)-30;if(G[D.ns].dep>-62&&see(c,110)){put(D.ns,D.tl+1,1);gl.uniform4f(u.uA,L,L,p,0);dr(R.P.t[sh?2:d<90&&!lo?0:d<300?1:2]);}}
 gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
/* ---- 影 ---- 車両の影の絵（js/land.js の ldVehShadow）を、近い節のあたりまで広げて、一緒に描く。いちばん粗い形で描くので軽い */
{const c0=crShadow,d0=crShadowDraw;crShadow=function(){const O=MKG.A;MKG.shd=0;if(!O||!O.G||!DRIVE.on||LAND.q<1)return c0();let b=null,m=190;for(const q of O.G){if(q.dep<-30)continue;const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d<m){m=d;b=q;}}if(!b)return c0();MKG.shd=1;const l=ldRot([b.x-VEH.x,b.g-VEH.y,b.z-VEH.z]);return{c:l.map(v=>v*.62),q:105,k:'mk'+(O.way*2|0)+'/'+(O.up*2|0)+'/'+(ANIMT*8|0)};};
 crShadowDraw=function(sky){if(MKG.shd&&MKG.A){const s=WILD.sky;WILD.sky=sky;mkPaint(MKG.A,worldMatrix(),1);WILD.sky=s;}else d0(sky);};}
/* ---- 脚 ---- 足を置いている間は体の進みと同じだけ後ろへずれるので、地面の上ではすべらない */
function mkLegs(O){const D=MKD[O.an],st=D.step,du=.68;if(!O.lg)O.lg=Array.from({length:D.ns},()=>new Float32Array(8));for(let i=0;i<D.ns;i++){const q=mkG0(O,i),c=O.lg[i];for(let e=0;e<2;e++){const f=(((O.way/st-i*.17+e*.5)%1)+1)%1,on=f<du,w=on?0:Math.sin((f-du)/(1-du)*Math.PI),z=(on?-.5+f/du:.5-(f-du)/(1-du))*st*du*O.wk,hang=Math.min(1,q.up/14),gy=q.gs?q.gs[e]:0;c[e*4]=z*(1-hang)/1+hang*Math.sin(ANIMT*3+i*1.3+e*2)*2.2;c[e*4+1]=(1-hang)*(gy+w*5*O.wk)-hang*Math.min(3,q.up);c[e*4+2]=w*5*O.wk*(1-hang)+hang*2;c[e*4+3]=-hang*3;}}}
// 節の横の地面が、体の傾きから外れている分（足だけ上げ下げする）
function mkG0(O,i){const q=O.G[i];if(!q.gs){const D=MKD[O.an],A=mkAt(O,(i+.5)*D.p),e=v=>clamp(v,-9,9),y=q.rl*D.lat;q.gs=[e(A[4]-A[1]-y),e(A[5]-A[1]+y)];}return q;}
/* ---- 出る範囲 ---- 0＝外、1＝前ぶれ、2＝襲う */
const mkRoad=(x,z)=>Math.min(roadDist(x,z),trailDist(x,z))<70; // 昔からの道の上では襲われない（配送の道が危険な所に触れているため）
function mkZone(k,x,z){const r=crtR(x,z);let v=0;if(k==='yoi')v=r<5500?2:r<5850?1:0;else if(r>CRT.foot-200){const f=ridgeFoot(x,z);v=talPass(x,z)?0:r>f+60?2:r>f-60?1:0;}return v&&mkRoad(x,z)?0:v;}
const mkOut=(k,x,z)=>{const r=crtR(x,z);return k==='yoi'?r>6350:r<ridgeFoot(x,z)-420;};
const mkSafe=()=>TC.on||SITE.cur||HU.tc||JOBST.active.some(j=>j.tut)||MAP.cities.some(c=>Math.hypot(VEH.x-c.x,VEH.z-c.z)<c.r+500)||BA.L.some(b=>Math.hypot(VEH.x-b.x,VEH.z-b.z)<900)||GRN.c&&garIn(VEH.x,VEH.z,400);
const mkShake=k=>{MKG.sk=Math.max(MKG.sk,k);};
function mkSnd(v,r){try{const N=SND.N;if(SND.on&&N&&N.ac.state==='running'&&N.B.step)sndHit(N.B.step,N.eng,v,r);}catch(e){}}
function mkDust(x,z,n,r,q=1){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=r*(.35+.75*Math.random()),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,l=1.6+Math.random()*1.6;CB.fx.push({x:X,y:groundH(X,Z)+1,z:Z,r:2.5*q,gr:5*q,col:[.68,.55,.41],a:.5,life:l,max:l,vy:2.4*q});}}
/* ---- 出す ---- */
function mkSpawn(k){const o=k==='yoi'?-1:1,a0=Math.atan2((VEH.z-CRT.cz)*o,(VEH.x-CRT.cx)*o)+cbRnd(-.45,.45),D=MKD[k],E=[VEH.x+Math.cos(a0)*MKV.far,VEH.z+Math.sin(a0)*MKV.far],h=Math.atan2(VEH.z-E[1],VEH.x-E[0]),O=huMake(k,E[0],E[1]);
 O.h=h;O.st='rise';O.t=0;O.up=0;O.mo=0;O.wk=0;O.way=0;O.v=D.run*1.5;O.gap=3;O.rage=0;O.fl=0;O.hp=1e7;O.fr=0;O.hx=E[0];O.hz=E[1];O.dep=-75;O.E=E;O.tr=[];O.hit=0;
 const len=(D.ns+D.tl+3)*D.p,c=Math.cos(h),s=Math.sin(h),y0=groundH(...E);for(let d=len;d>=0;d-=MKV.trail){const x=E[0]-c*d,z=E[1]-s*d,y=Math.min(y0,groundH(x,z));O.tr.push({x,z,y,a:y,b:y,dep:-75-Math.min(30,d*.4)});}
 MKG.A=O;HU.L.push(O);mkSync(O);mkSpine(O);return O;}
function mkSync(O){const D=MKD[O.an];O.x=O.hx+Math.cos(O.h)*14;O.z=O.hz+Math.sin(O.h)*14;O.y=groundH(O.hx,O.hz)+Math.max(-60,O.dep)+O.up*.9+D.H0*D.K(0)-D.W*.75;O.pt=O.rl=0;O.dg=O.dep<-14?1:0;}
/* ---- 1コマ ---- */
function mkStep(O,dt){const D=MKD[O.an];O.t+=dt;const dx=VEH.x-O.hx,dz=VEH.z-O.hz,d=Math.hypot(dx,dz)||1,br=cbWrap(Math.atan2(dz,dx)-O.h),me=cbMe(),spd=D.run*(1+.13*O.rage);let tv=spd,tr=0,up=O.st==='leave'?0:3,mo=.12+.1*Math.sin(ANIMT*1.7),dep=0;
 // 撃たれた分：倒れない。たまるとひるみ、怒って少し速くなる
 {let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;if(s>0){O.dmg.z={};O.dmg.c={};O.fl+=s;if(O.fl>MKV.flin&&/hunt|wind|away/.test(O.st)){O.fl=0;O.st='flin';O.t=0;mkShake(.8);mkSnd(1,.42);if(O.rage<3){O.rage++;toast(O.rage===1?`${O.name}がひるみました。でも、怒って速くなります。倒せる相手ではありません`:`${O.name}がひるみ、さらに怒っています`);}}}O.fl=Math.max(0,O.fl-dt*8);}
 if(O.st==='rise'){dep=0;tr=br;up=O.t<3.5?14:3;mo=.6;tv=D.run*1.5;if(O.t>7){O.st='hunt';O.t=0;}}
 else if(O.st==='hunt'){tr=br;O.gap-=dt;if(d<120)tv*=.8;if(d<130&&Math.abs(br)>1.5||d<36){O.st='away';O.t=0;}
  else if(O.gap<0&&d<84&&d>=36&&Math.abs(br)<.55&&me){O.st='wind';O.t=0;mkSnd(1,.5);}}
 else if(O.st==='away'){tr=0;if(O.t>9||d>165||Math.abs(br)<.5&&d>60){O.st='hunt';O.t=0;}}
 else if(O.st==='wind'){tr=br;tv*=.25;up=MKV.up;mo=1;if(O.t>1.7){O.st='bite';O.t=0;const f=fwdW(),k=clamp((VEH.v||0)*.5,-16,16);O.aim=[VEH.x+f[0]*k,VEH.z+f[1]*k];O.v0=clamp((Math.hypot(O.aim[0]-O.hx,O.aim[1]-O.hz)-MKV.reach)/.5,0,110);O.done=0;}}
 else if(O.st==='bite'){tr=cbWrap(Math.atan2(O.aim[1]-O.hz,O.aim[0]-O.hx)-O.h);tv=O.v=O.t<.5?O.v0:4;up=0;mo=O.t<.42?1:0;if(O.t>.5&&!O.done){O.done=1;mkBite(O,me);}if(O.t>2){O.st=Math.random()<.5?'away':'hunt';O.t=0;O.gap=(4.2+Math.random()*2.5)/(1+.15*O.rage);}}
 else if(O.st==='flin'){tv=0;up=22;mo=.8+.2*Math.sin(O.t*14);if(O.t>2.2){O.st='hunt';O.t=0;O.gap=Math.max(O.gap,1.5);}}
 else if(O.st==='leave'){tr=Math.abs(br)<2.2&&O.dep>-20?-Math.sign(br||1):0;dep=O.t<4?0:-105;tv=D.run*(O.dep<-30?2.2:1.35);mo=0;}
 if(O.st!=='leave'&&(mkOut(O.an,VEH.x,VEH.z)&&!O.test||mkSafe()&&!O.test||O.t0>240)){O.st='leave';O.t=0;toast(`${O.name}は追うのをやめて、地面の中へもどっていきます`);}
 O.t0=(O.t0||0)+dt;
 if(O.st!=='bite')O.v+=clamp(tv-O.v,-26*dt,9*dt);const tm=(O.st==='bite'?.9:O.st==='wind'?.7:Math.max(.12,O.v/62))*dt;O.h=cbWrap(O.h+clamp(tr,-tm,tm));O.up+=(up-O.up)*Math.min(1,dt*(O.st==='bite'?9:1.9));O.mo+=(mo-O.mo)*Math.min(1,dt*(O.st==='bite'?14:3.2));O.wk+=((O.v>1?1:0)-O.wk)*Math.min(1,dt*3);O.dep+=clamp(dep-O.dep,-O.v*.55*dt,O.v*.75*dt);
 // 進む
 let go=O.v*dt;O.way+=go;while(go>0){const m=Math.min(go,MKV.trail-O.fr);O.hx+=Math.cos(O.h)*m;O.hz+=Math.sin(O.h)*m;O.fr+=m;go-=m;if(O.fr>=MKV.trail-1e-6){O.fr=0;O.tr.push(mkPt(O,O.hx,O.hz,O.h,O.dep));const mx=(D.ns+D.tl+4)*D.p/MKV.trail|0;if(O.tr.length>mx+40)O.tr.splice(0,O.tr.length-mx);}}
 if(O.st==='leave'&&O.G.every(q=>q.dep<-55)||O.t0>330){mkEnd(90);return;}
 mkSync(O);mkSpine(O);mkLegs(O);
 // 地面を破っている所の砂けむり
 for(let i=0;i<O.G.length-1;i++){const a=O.G[i].dep,b=O.G[i+1].dep;if((a+22)*(b+22)<0&&Math.random()<dt*9)mkDust(O.G[i].x,O.G[i].z,5,26,1.3);}
 if(O.st==='rise'&&O.t<3)mkShake(.9);
 // 足音と土ぼこり
 if(O.v>3){const n=Math.floor(O.way/D.step*3);if(n!==O.sn_){O.sn_=n;let m=1e9;for(const q of O.G)if(q.dep>-20)m=Math.min(m,Math.hypot(q.x-VEH.x,q.z-VEH.z));if(m<260){mkSnd(.9*(1-m/300),.4+Math.random()*.08);mkShake(.35*(1-m/260));}const i=Math.random()*D.ns|0,q=O.G[i];if(q.dep>-10&&q.up<4)mkDust(q.x+q.S[0]*D.lat*(n%2?1:-1)*q.k,q.z+q.S[2]*D.lat*(n%2?1:-1)*q.k,2,5,.8);}}
 mkBody(O,me,dt);}
// 振りおろした頭が当たる
function mkBite(O,me){const x=O.hx+Math.cos(O.h)*MKV.reach,z=O.hz+Math.sin(O.h)*MKV.reach;mkShake(1.6);mkSnd(1,.36);mkDust(x,z,16,14,1.5);if(!me)return;const l=cbToL(cbMeS(),[x,VEH.y,z]),e=Math.hypot(Math.max(0,Math.abs(l[0])-me.hl),Math.max(0,Math.abs(l[2])-me.hw));if(e>8)return;
 O.hit++;const Z=e<2?'T':wldZone({l,hl:me.hl,hw:me.hw,me});wldDmg(O,me,Z,MKV.bite[0],MKV.bite[1],'大あご');wldDmg(O,me,'T',MKV.bite[0]*.4,MKV.bite[1],'大あご');VEH.v*=.35;for(let i=0;i<4;i++)dmgBurst([VEH.x+cbRnd(-2,2),VEH.y+me.H*(.4+.5*Math.random()),VEH.z+cbRnd(-2,2)],1);wldSayMk(O);}
const wldSayMk=O=>{if(performance.now()-(MKG.say||0)>9000){MKG.say=performance.now();toast(`${O.name}に襲われています。倒せる相手ではありません。${O.an==='beni'?'山を下りて':'中心から離れて'}ください`);}};
// 胴にぶつかる：車両を外へ押し出し、走っている体に触れると傷む
function mkBody(O,me,dt){if(!me)return;O.tk=Math.max(0,(O.tk||0)-dt);let b=null,m=1e9;for(let i=0;i<O.G.length;i++){const q=O.G[i];if(q.dep<-16||q.up>12)continue;const d=Math.hypot(q.x-VEH.x,q.z-VEH.z)-MKD[O.an].W*1.12*Math.min(1,q.k);if(d<m){m=d;b=q;}}
 const r=Math.min(me.hl,me.hw)+(me.hl-me.hw)*.4;if(!b||m>=r)return;const sx=b.S[0],sz=b.S[2],l=Math.hypot(sx,sz)||1,sg=(VEH.x-b.x)*sx+(VEH.z-b.z)*sz>=0?1:-1,g=Math.min(r-m,14*dt),X=VEH.x+sx/l*sg*g,Z=VEH.z+sz/l*sg*g;if(Math.abs(groundH(X,Z)-groundH(VEH.x,VEH.z))<g*1.6&&!chkWater(X,Z)){VEH.x=X;VEH.z=Z;}VEH.v*=Math.max(0,1-dt*1.5);
 if(O.v>4&&O.tk<=0){O.tk=.9;const p=cbToL(cbMeS(),[b.x,VEH.y,b.z]);wldDmg(O,me,wldZone({l:p,hl:me.hl,hw:me.hw,me}),MKV.tread[0],MKV.tread[1],'脚');mkShake(.7);mkSnd(.8,.55);wldSayMk(O);}}
function mkEnd(t){const O=MKG.A;MKG.A=null;MKG.w=null;MKG.rest=t;if(O){HU.L=HU.L.filter(q=>q!==O);if(CB.opp===O)huPick();MKG.fk=[O.an,performance.now()];}}
/* ---- 前ぶれ ---- */
function mkTick(dt){MKG.sk=Math.max(0,MKG.sk-dt*1.5);MKG.rest-=dt;if(MKG.A){if(!huWild()){mkEnd(20);return;}if(HU.L.indexOf(MKG.A)<0)HU.L.push(MKG.A);return;}
 if(MKG.fk&&performance.now()-MKG.fk[1]>6e4){mkFree(MKG.fk[0]);MKG.fk=null;}
 if(!huWild()||HU.tc||dt<=0){MKG.w=null;return;}const T=MKG.w;
 if(!T){if((MKG.ck=(MKG.ck||0)-dt)>0)return;MKG.ck=.5;const r=crtR(VEH.x,VEH.z);if(r>6800&&r<CRT.foot-900)return;const k=r<9000?'yoi':'beni';if(r<6800||r>CRT.foot-500&&r>ridgeFoot(VEH.x,VEH.z)-400)mkReady(k);/* 近くまで来たら、形を先に読んでおく */if(MKG.rest>0||!mkZone(k,VEH.x,VEH.z)||mkSafe())return;MKG.w={k,t:0,n:0};return;}
 const z=mkZone(T.k,VEH.x,VEH.z);if(!z||mkSafe()){if((T.out=(T.out||0)+dt)>3){if(T.n)toast('地ひびきが、遠ざかっていきました');MKG.w=null;MKG.rest=8;}return;}T.out=0;T.t+=dt*(z===2?1:.35);
 const u=T.t/MKV.warn;if((T.s=(T.s||0)-dt)<0){T.s=2.4-1.5*Math.min(1,u);mkSnd(.35+.5*u,.34);mkShake(.25+.7*u);const a=Math.random()*6.283,r=25+Math.random()*50;mkDust(VEH.x+Math.cos(a)*r,VEH.z+Math.sin(a)*r,3,8,.7);}
 if(T.n===0){T.n=1;toast('足もとの深くから、地ひびきが伝わってきます');}
 else if(T.n===1&&u>.45){T.n=2;toast(`地ひびきが強くなりました。大きな何かが近づいています。${T.k==='beni'?'山を下りる':'中心から離れる'}と、おさまりそうです`);}
 else if(u>=1&&z===2&&mkReady(T.k)){const O=mkSpawn(T.k);MKG.w=null;mkSnd(1,.3);mkShake(2);toast(`⚠ ${O.name}が地面を破って出てきました。倒せる相手ではありません。逃げてください`);}}
/* ---- ほかの仕組みにつなぐ ---- */
// カメラが体の中に入るときは、外に出るまで車両へ寄せる
function mkCam(){const O=MKG.A;if(!DRIVE.on||!O||!O.G)return;const D=MKD[O.an],t=[cam.tx,cam.ty,cam.tz],e=eye,B=[];for(const q of O.G){if(q.dep<-40)continue;const p=ldRot([q.p[0]-VEH.x,q.p[1]-VEH.y,q.p[2]-VEH.z]);if(Math.hypot(p[0]-t[0],p[2]-t[2])<cam.dist+40)B.push([p,D.W*1.12*q.k]);}
 let k=1;const at=k=>e.map((v,i)=>t[i]+(v-t[i])*k),bad=k=>{const p=at(k);return B.some(([c,r])=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])<r+2);};while(k>.14&&bad(k))k-=.06;MKG.ck2=(MKG.ck2??1)+(k-(MKG.ck2??1))*(k<(MKG.ck2??1)?.5:.06);if(MKG.ck2<.995)eye=at(MKG.ck2);}
{const h=huStep;huStep=function(O,dt){return O.K.mk?(dt>0&&O===MKG.A?mkStep(O,dt):0):h(O,dt);};const o=huOne;huOne=function(O,WM){return O.K.mk?mkPaint(O,WM):o(O,WM);};
 const s=cbStep;cbStep=function(dt){mkTick(dt);return s(dt);};
 const e=stopDrive;stopDrive=function(){if(MKG.A||MKG.w)mkEnd(20);return e.apply(this,arguments);};
 const c=setupCam;setupCam=function(){c();mkCam();if(DRIVE.on&&MKG.sk>.02&&(MKG.A||MKG.w)){const k=Math.min(1.6,MKG.sk)*.14,t=ANIMT*31;eye=[eye[0]+Math.sin(t*1.3)*k,eye[1]+Math.sin(t*1.7+1)*k,eye[2]+Math.sin(t*1.1+2)*k];}};}
// ためす：いる場所ですぐに出す（test＝範囲の外でも追い続ける）
function mkTest(k){if(!mkReady(k))return false;if(MKG.A)mkEnd(0);const O=mkSpawn(k);O.test=1;return true;}
