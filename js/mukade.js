'use strict';
/* ==== 巨大ムカデ2種類：ベニオニ（山脈の上層）とヨイオニ（中心部）（作者の指示と決定 2026-12-28） ====
   ・全長600mを超える。狩る相手ではなく、倒れない。撃つと少しひるむが、怒って速くなる
   ・ベニオニは山の斜面を登ってくる車両を、ヨイオニは不可侵地域のふちへ近づく車両を襲う。前ぶれ（地ひびき）→地面から出る→追う→離れるとあきらめ、地面へもぐる
   ・形は img/wild/mk_名札.bin。胴の節3つ（ベニオニは前の3節も）を何度も使い、頭の通った道から毎コマ作る背骨の節点に沿って、GPUで曲げる。置いた足は地面の上ですべらない
   ・近い節だけ細かい形で描く（MKQ）。全部で約20万三角まで
   ・襲い方（作者の指示 2026-12-28）：先に甲殻を擦る「ギギギギ」が響き、引き返さないと襲う。顎で掴んで持ち上げて落とす・胴で巻いて押し潰し、上から噛む。撃ってひるませると放す
   中の座標：s＝頭の付け根から尾へ向かう長さ(m)。形の x＝横・y＝背の向き・z＝s の向き */
const MKD={
 beni:{n:'ベニオニ',W:24.07,H0:26.5,p:12.034,ns:48,K:t=>t<.16?lerp(.66,1,mkS(-.02,.15,t)):t<.55?1:lerp(1,.36,mkS(.55,1.04,t)),fl:null,lat:44,run:15,sat:.86,br:1,tl:5,step:22,fr:3},
 yoi:{n:'ヨイオニ',W:21,H0:22.89,p:12.8625,ns:41,K:t=>t<.14?lerp(.70,1,mkS(-.02,.13,t)):t<.64?1:lerp(1,.5,Math.pow(mkS(.64,1.03,t),1.15)),fl:s=>mkS(41*12.8625-78.75,41*12.8625-3.15,s),lat:21,run:16.5,sat:.92,br:1.45,tl:9,step:20,fr:0}};
const mkS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
// 決まった値：warn 前ぶれの秒・bite 頭を振りおろす威力と貫く力・tread 体がぶつかる威力・flin ひるむまでに要る傷み・far 出る距離・rest 次に出るまでの秒
const MKV={warn:13,bite:[260,320],tread:[44,190],flin:420,far:240,rest:80,reach:27,hold:150,lift:26,maxL:14,crush:[44,280],chew:[170,320],up:36,trail:3,near:[75,5],mid:[230,13]};
const MKG={D:{},A:null,w:null,hold:null,rest:0,sk:0,snd:0};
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
/* 出てくる前に、見えない三角を1回だけ描いておく。描き方の用意は、初めて描いた瞬間に端末がするので、出現の瞬間に画面が止まる（作者の報告 2026-12-30） */
function mkWarm(sh){for(const k in MKG.D){const D=MKG.D[k];if(D.ok&&PMK&&!((D.wm||0)&(sh?2:1))){D.wm=(D.wm||0)|(sh?2:1);mkWarm1(D);}}}
{const d=drawVehBody;drawVehBody=function(sky,t,main){const r=d.apply(this,arguments);if(DRIVE.on&&(main||LAND.inV))mkWarm(main?0:1);return r;};}
function mkWarm1(D){const u=PMK.u;gl.useProgram(PMK.p);try{if(LAND.M)ldUni(PMK,2);}catch(e){}gl.uniform4fv(u['uNP[0]'],new Float32Array(48));gl.uniform1i(u.uNn,2);gl.vertexAttrib3f(4,0,0,0);gl.disable(gl.BLEND);for(const k in D.P)for(const g of D.P[k]){gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,3,gl.UNSIGNED_SHORT,0);}gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
function mkReady(k){mkGo();const D=MKG.D[k];if(D&&D.b)mkUp(D);return mkLoad(k)&&PMK?MKG.D[k]:null;}
function mkFree(k){const D=MKG.D[k];if(!D||!D.ok)return;for(const n in D.P)for(const g of D.P[n]){gl.deleteBuffer(g.vb);gl.deleteBuffer(g.ib);gl.deleteVertexArray(g.va);}delete MKG.D[k];}
/* ---- 道と背骨 ---- 頭の付け根が通った所を MKV.trail おきに覚える。dep＝地面からの深さ */
function mkPt(O,x,z,h,dep){const l=MKD[O.an].lat,c=Math.cos(h),s=Math.sin(h);return{x,z,y:groundH(x,z),a:groundH(x-s*l,z+c*l),b:groundH(x+s*l,z-c*l),dep};}
function mkAt(O,s){const L=O.tr,q=Math.max(0,(s+O.fr)/MKV.trail),i=Math.min(L.length-2,q|0),t=Math.min(1,q-i),a=L[L.length-1-i],b=L[L.length-2-i],m=k=>a[k]+(b[k]-a[k])*t;return[m('x'),m('y'),m('z'),m('dep'),m('a'),m('b')];}
// 節点：i＝-1〜。場所・尾へ向かう向き・背の向き
function mkSpine(O){const D=MKD[O.an],p=D.p,L=D.ns*p,N=D.ns+D.tl+1,G=[];for(let i=0;i<=N;i++){const s=i*p,A=mkAt(O,Math.max(0,s-p)),B=mkAt(O,s),C=mkAt(O,s+p),y=(A[1]+B[1]*2+C[1])/4,u=O.up*Math.pow(Math.max(0,1-s/105),2),tl=O.an==='yoi'?Math.pow(Math.max(0,(s-L+30)/125),1.7)*17*(1+.12*Math.sin(ANIMT*.6)):0;G.push({x:B[0],z:B[2],g:y,dep:B[3],up:u+tl,rl:clamp((B[4]-B[5])/(2*D.lat),-.5,.5),k:D.K(s/L),s});}
 for(let i=0;i<=N;i++){const a=G[Math.max(0,i-1)],b=G[Math.min(N,i+1)],q=G[i],f=v=>v.g+v.dep+v.up,T=norm([b.x-a.x,f(b)-f(a),b.z-a.z]);q.T=T;let S=norm([T[2],0,-T[0]]);/* S＝U×T */S=norm([S[0],q.rl*(1-Math.min(1,q.up/8)),S[2]]);let U=[T[1]*S[2]-T[2]*S[1],T[2]*S[0]-T[0]*S[2],T[0]*S[1]-T[1]*S[0]];U=norm(U);if(U[1]<0)U=U.map(v=>-v);q.U=U;q.S=S;}
 for(let i=0;i<=N;i++){const q=G[i],h=D.H0*Math.min(1,q.k)+Math.sin(q.s*.035-ANIMT*1.3)*.5;q.p=[q.x+q.U[0]*h,q.g+q.dep+q.up+q.U[1]*h,q.z+q.U[2]*h];}
 if(O.nod){const q=G[0],c=Math.cos(O.nod),n=Math.sin(O.nod),T=q.T,U=q.U;q.T=T.map((v,i)=>v*c+U[i]*n);q.U=U.map((v,i)=>v*c-T[i]*n);}return O.G=G;}
// 顎の先の世界の場所。a 前・b 上・c 横
const mkJaw=(O,o)=>{const q=O.G[0];return q.p.map((v,i)=>v-q.T[i]*o[0]+q.U[i]*o[1]+q.S[i]*o[2]);};
const mkInv=(O,p)=>{const q=O.G[0],d=p.map((v,i)=>v-q.p[i]),f=A=>d[0]*A[0]+d[1]*A[1]+d[2]*A[2];return[-f(q.T),f(q.U),f(q.S)];};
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
{const c0=crShadow,d0=crShadowDraw;crShadow=function(){const O=MKG.A;MKG.shd=0;if(!O||!O.G||!DRIVE.on||LAND.q<1)return c0();let b=null,m=190;for(const q of O.G){if(q.dep<-30)continue;const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d<m){m=d;b=q;}}if(!b)return c0();MKG.shd=1;const l=ldRot([b.x-VEH.x,b.g-VEH.y,b.z-VEH.z]);return{c:l.map(v=>v*.62),q:105,k:'mk'+(ANIMT*(LITEH.ms>20?3:8)|0)/* 影は車両も一緒に描き直すので、重い端末では回数を減らす */};};
 crShadowDraw=function(sky){if(MKG.shd&&MKG.A){const s=WILD.sky;WILD.sky=sky;mkPaint(MKG.A,worldMatrix(),1);WILD.sky=s;}else d0(sky);};}
/* ---- 脚 ---- 足を置いている間は体の進みと同じだけ後ろへずれるので、地面の上ではすべらない */
function mkLegs(O){const D=MKD[O.an],st=D.step,du=.68;if(!O.lg)O.lg=Array.from({length:D.ns},()=>new Float32Array(8));for(let i=0;i<D.ns;i++){const q=mkG0(O,i),c=O.lg[i],n=O.G[i+1],kv=((n.T[0]-q.T[0])*q.S[0]+(n.T[2]-q.T[2])*q.S[2])/D.p;/* 曲がりの強さ。内側の脚はたたむ */for(let e=0;e<2;e++){const f=(((O.way/st-i*.17+e*.5)%1)+1)%1,on=f<du,w=on?0:Math.sin((f-du)/(1-du)*Math.PI),z=(on?-.5+f/du:.5-(f-du)/(1-du))*st*du*O.wk,hang=Math.min(1,Math.max(q.up,q.dep*.6)/14),fd=Math.max(0,D.lat+8-1/Math.max(1e-4,e?-kv:kv)),gy=q.gs?q.gs[e]:0;c[e*4]=z*(1-hang)/1+hang*Math.sin(ANIMT*3+i*1.3+e*2)*2.2;c[e*4+1]=(1-hang)*(gy+w*5*O.wk)-hang*Math.min(3,q.up);c[e*4+2]=w*5*O.wk*(1-hang)+hang*2;c[e*4+3]=-hang*3-Math.min(D.lat*.62,fd);}}}
// 節の横の地面が、体の傾きから外れている分（足だけ上げ下げする）
function mkG0(O,i){const q=O.G[i];if(!q.gs){const D=MKD[O.an],A=mkAt(O,(i+.5)*D.p),e=v=>clamp(v,-9,9),y=q.rl*D.lat;q.gs=[e(A[4]-A[1]-y),e(A[5]-A[1]+y)];}return q;}
/* ---- 出る範囲 ---- 0＝外、1＝前ぶれ、2＝襲う */
const mkRoad=(x,z)=>Math.min(roadDist(x,z),trailDist(x,z))<70; // 昔からの道の上では襲われない（配送の道が危険な所に触れているため）
function mkZone(k,x,z){const r=crtR(x,z);let v=0;if(k==='yoi')v=r<5500?2:r<5850?1:0;else if(r>CRT.foot-200){const u=mtU(x,z);/* 山の最上部だけ（作者の指示 2026-12-30） */v=u>MTN.top?2:u>MTN.warn?1:0;}return v&&mkRoad(x,z)?0:v;}
const mkOut=(k,x,z)=>{const r=crtR(x,z);return k==='yoi'?r>6350:mtU(x,z)<MTN.off;};
const mkSafe=()=>TC.on||SITE.cur||HU.tc||JOBST.active.some(j=>j.tut)||MAP.cities.some(c=>Math.hypot(VEH.x-c.x,VEH.z-c.z)<c.r+500)||BA.L.some(b=>Math.hypot(VEH.x-b.x,VEH.z-b.z)<900)||GRN.c&&garIn(VEH.x,VEH.z,400);
const mkShake=k=>{MKG.sk=Math.max(MKG.sk,k);};
function mkSnd(v,r){try{const N=SND.N;if(SND.on&&N&&N.ac.state==='running'&&N.B.step)sndHit(N.B.step,N.eng,v,r);}catch(e){}}
function mkDust(x,z,n,r,q=1){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=r*(.35+.75*Math.random()),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,l=1.6+Math.random()*1.6;CB.fx.push({x:X,y:groundH(X,Z)+1,z:Z,r:2.5*q,gr:5*q,col:[.68,.55,.41],a:.5,life:l,max:l,vy:2.4*q});}}
/* ---- 出す ---- */
/* at＝[場所,向き] 闘技場では、勢力の側から出す */
function mkSpawn(k,at){const o=k==='yoi'?-1:1,a0=Math.atan2((VEH.z-CRT.cz)*o,(VEH.x-CRT.cx)*o)+cbRnd(-.45,.45),D=MKD[k],E=at?at[0]:[VEH.x+Math.cos(a0)*MKV.far,VEH.z+Math.sin(a0)*MKV.far],h=at?at[1]:Math.atan2(VEH.z-E[1],VEH.x-E[0]),O=huMake(k,E[0],E[1]);
 O.h=h;O.st='rise';O.t=0;O.up=0;O.mo=0;O.wk=0;O.way=0;O.v=D.run*1.5;O.gap=1.5;O.rage=0;O.fl=0;O.hp=1e7;O.fr=0;O.hx=E[0];O.hz=E[1];O.dep=-75;O.E=E;O.tr=[];O.hit=0;
 const len=(D.ns+D.tl+3)*D.p,c=Math.cos(h),s=Math.sin(h),y0=groundH(...E);for(let d=len;d>=0;d-=MKV.trail){const x=E[0]-c*d,z=E[1]-s*d,y=Math.min(y0,groundH(x,z));O.tr.push({x,z,y,a:y,b:y,dep:-75-Math.min(30,d*.4)});}
 MKG.A=O;HU.L.push(O);mkSync(O);mkSpine(O);return O;}
function mkSync(O){const D=MKD[O.an];O.x=O.hx+Math.cos(O.h)*14;O.z=O.hz+Math.sin(O.h)*14;O.y=groundH(O.hx,O.hz)+Math.max(-60,O.dep)+O.up*.9+D.H0*D.K(0)-D.W*.75;O.pt=O.rl=0;O.dg=O.dep<-14?1:0;}
/* ---- 中心への道をふさぐ（ヨイオニ。作者の案 2026-12-30「速度を上げて、車両にぶつかって道を防ぐ」） ----
   中心へ向かう車両だけを、車両より速く追い、前へ回り込む。振り切られて霧の向こうになったら、車両の前の地面から、体で弧を描いて出る。外へ引き返す車両は、深追いしない */
const MKB={min:18,in:1800,R:190,far:320,ac:70,top:240,gap:3.5};
const mkIn=()=>{const f=fwdW(),x=CRT.cx-VEH.x,z=CRT.cz-VEH.z;return(VEH.v||0)*(f[0]*x+f[1]*z)/(Math.hypot(x,z)||1);}; // 中心へ近づく速さ(m/s)
const mkFst=O=>!AR.on&&!TC.on&&!O.calm,mkBar=O=>O.an==='yoi'&&mkFst(O),mkGoIn=O=>mkBar(O)&&mkIn()>MKB.min&&crtR(VEH.x,VEH.z)>MKB.in;
/* 追う速さ。ヨイオニは中心へ、ベニオニは山の上へ向かうか横へ走る車両より少し速い。引き返す・山を下りる車両には追いつけない */
function mkSpd(O,D){if(!mkFst(O))return D.run;const v=Math.abs(VEH.v||0);return(O.an==='yoi'?mkIn():-mkIn())<-.35*v?clamp(v*.7,D.run,60):clamp(v*1.15+10,D.run*1.6,MKB.top);}
// 体の全部が、霧で見えない所か地面の中にあるか
const mkGone=O=>!O.G||O.G.every(q=>q.dep<-30||Math.hypot(q.x-VEH.x,q.z-VEH.z)>MKB.far);
// 車両の行く手に、車両を抱えこむ向きの弧で並べる
function mkWallUp(O){const D=MKD[O.an],f=fwdW(),g=Math.sign(VEH.v||1),v=Math.abs(VEH.v||0),e=clamp(v*1.9+70,120,460)-MKB.R,R=MKB.R,X=VEH.x+f[0]*g*e,Z=VEH.z+f[1]*g*e,len=(D.ns+D.tl+3)*D.p,s=Math.random()<.5?1:-1,a0=Math.atan2(f[1]*g,f[0]*g)+s*len/2/R;O.tr=[];
 for(let d=Math.ceil(len/MKV.trail)*MKV.trail;d>=0;d-=MKV.trail){const a=a0-s*d/R,h=cbWrap(a+s*Math.PI/2);O.tr.push(mkPt(O,X+Math.cos(a)*R,Z+Math.sin(a)*R,h,-75));if(!d){O.hx=X+Math.cos(a)*R;O.hz=Z+Math.sin(a)*R;O.h=h;}}
 Object.assign(O,{st:'wall',t:0,v:0,dep:-75,up:0,fr:0,nod:0,wn:(O.wn||0)+1});mkSync(O);mkSpine(O);mkLegs(O);mkSnd(1,.3);mkShake(1.6);mkRasp(O.an,.9,1.15);if(O.wn===1||O.wn%4===0)toast(`${O.name}が、行く手をふさいでいます。中心から離れると、追うのをやめます`);}
/* ---- 1コマ ---- */
// ひるむまでの量。闘技場では、撃ってくる相手の数だけ増やす（何台もで撃つと、ひるんでばかりで何もできない）
const mkFlin=O=>(MKG.hold?MKV.hold:MKV.flin)*(AR.on?Math.max(1,arAll().filter(q=>q!==O&&q.T===O&&!q.dead).length*.9):1);
function mkStep(O,dt){const D=MKD[O.an];O.t+=dt;O.gap-=dt;const dx=VEH.x-O.hx,dz=VEH.z-O.hz,d=Math.hypot(dx,dz)||1,br=cbWrap(Math.atan2(dz,dx)-O.h),me=cbMe();let spd=Math.min(MKB.top,mkSpd(O,D)*(1+.13*O.rage));O.wg=(O.wg||0)-dt;const bf=O.an==='beni'&&mkFst(O),dn=bf&&mkIn()>.35*Math.abs(VEH.v||0);/* ベニオニは道をふさがないので、離れた分だけ足を速めて追いつき、走る車両の先をねらって噛む。山を下りる車両には急がない */if(bf&&!dn)spd+=clamp((d-130)*.14,0,60);let tv=spd,tr=0,up=O.st==='leave'?0:3,mo=.12+.1*Math.sin(ANIMT*1.7),dep=0,nod=0,tm0=0;
 // 撃たれた分：倒れない。たまるとひるみ、怒って少し速くなる
 {let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;if(s>0){O.dmg.z={};O.dmg.c={};O.fl+=s;if(O.fl>mkFlin(O)&&/hunt|wind|away|lift|coil|crush/.test(O.st)){O.fl=0;if(MKG.hold)mkDrop(O,0);mkRasp(O.an,.8,1.2);O.st='flin';O.t=0;mkShake(.8);mkSnd(1,.42);if(O.rage<3){O.rage++;toast(O.rage===1?`${O.name}がひるみました。でも、怒って速くなります。倒せる相手ではありません`:`${O.name}がひるみ、さらに怒っています`);}}}O.fl=Math.max(0,O.fl-dt*8);}
 if(/hunt|away|cut/.test(O.st)&&me&&!MKG.hold&&!FA.on&&O.wg<0&&mkGoIn(O)){if(mkGone(O)){mkWallUp(O);return;}if(O.st!=='cut'&&d<260&&O.gap<0&&Math.random()<dt*1.5){O.st='cut';O.t=0;const f=fwdW();O.cs=(O.hz-VEH.z)*f[0]-(O.hx-VEH.x)*f[1]>=0?1:-1;}}
 if(O.st==='rise'){dep=0;tr=br;up=O.t<3.5?14:3;mo=.6;tv=bf&&O.t>2.5?spd:D.run*1.5;if(O.t>(bf?4:7)){O.st=O.calm?'greet':'hunt';O.t=0;}}
 // 地面から弧の形で出て、道をふさぐ
 else if(O.st==='wall'){const k=mkS(0,1.4,O.t);O.dep=dep=-75*(1-k);for(const a of O.tr)a.dep=O.dep;tv=0;up=O.t<1?0:24;mo=.8+.2*Math.sin(O.t*13);tr=0;if(O.t<1.5){mkShake(1);if(Math.random()<dt*30){const q=O.G[Math.random()*D.ns|0];mkDust(q.x,q.z,4,22,1.4);}}if(O.t>5||O.t>1.6&&mkGone(O)){O.st='hunt';O.t=0;O.gap=.4;O.wg=mkGone(O)?.2:MKB.gap;}}
 // 横を追いこし、前を横切る。長い体が、そのまま道をふさぐ
 else if(O.st==='cut'){const f=fwdW(),a=-dx*f[0]-dz*f[1],b=(-dz*f[0]+dx*f[1])*O.cs,w=a<95?[150,48]:[60,-150];tv=Math.min(MKB.top,Math.abs(VEH.v||0)*(a<95?1.5:1.1)+25);tr=cbWrap(Math.atan2(dz+f[1]*w[0]+f[0]*O.cs*w[1],dx+f[0]*w[0]-f[1]*O.cs*w[1])-O.h);if(a>40&&b<-70||O.t>9||!me||!mkGoIn(O)){O.st='hunt';O.t=0;O.gap=.6;O.wg=2;}}
 else if(O.st==='greet')[tv,tr,up,mo,nod]=mkGreet(O,dt,d,br,D.run);
 else if(O.st==='hunt'){tr=br;if(d<120)tv=bf&&!dn?Math.max(tv*.8,Math.abs(VEH.v||0)*1.06+6):tv*.8;/* 間合いに入ったら、離れる前に振りおろす */if(O.gap<0&&(!O.nx||O.t>6)&&me&&d<98&&d>6&&Math.abs(br)<(d<30?1:AR.on?.8:.6)){O.st='wind';O.last='bite';O.nx=0;O.t=0;mkSnd(1,.5);}
  else if(d<(AR.on?70:130)&&Math.abs(br)>1.5||d<(AR.on?24:36)){O.st='away';O.t=0;}
  else if(me&&(O.nx==='coil'||O.gap<0&&!O.nx&&O.last!=='coil'&&(AR.on||Math.abs(VEH.v||0)<20*MVW)&&Math.random()<dt*1.6)&&(!AR.on||mkWall(VEH.x,VEH.z)>38)&&d<125&&d>(AR.on?30:50)&&Math.abs(br)<(AR.on?1.4:.9)){O.st=O.last='coil';O.t=0;O.nx=0;O.C=[VEH.x,VEH.z];O.Rf=D.W*D.K(.2)*.98+Math.max(me.hl*.9,me.hw)+(AR.on?15:8);O.R1=O.Rf*1.2+4;O.sg=br>0?1:-1;O.sw=0;O.ph=null;mkRasp(O.an,.7,1.1);}}
 else if(O.st==='away'){tr=0;if(O.t>(AR.on?4:7)||d>(AR.on?80:165)||Math.abs(br)<(AR.on?.9:.5)&&d>(AR.on?40:60)){O.st='hunt';O.t=0;}}
 else if(O.st==='wind'){tr=br;tv*=Math.abs(VEH.v||0)>8&&d>45?.85:.25;up=MKV.up;mo=1;/* 走っている相手には、間合いに入るところで早めに振りおろす。後ろへ抜けられたら、やめて追い直す */const fw=fwdW(),nd=Math.hypot(dx+fw[0]*(VEH.v||0)*.5,dz+fw[1]*(VEH.v||0)*.5);if(Math.abs(br)>1.4){O.st='hunt';O.t=0;O.gap=.6;}else if(O.t>1.7||O.t>.6&&nd<MKV.reach+22&&Math.abs(br)<.5&&Math.abs(VEH.v||0)>8){O.st='bite';O.t=0;const f=fwdW(),q=bf&&!dn?120:24,k=clamp((VEH.v||0)*.5,-q,q);O.aim=[VEH.x+f[0]*k,VEH.z+f[1]*k];O.v0=clamp((Math.hypot(O.aim[0]-O.hx,O.aim[1]-O.hz)-(O.re=clamp(d,12,MKV.reach)))/.5,0,bf&&!dn?380:150);O.done=0;}}
 else if(O.st==='bite'){tr=cbWrap(Math.atan2(O.aim[1]-O.hz,O.aim[0]-O.hx)-O.h);tv=O.v=O.t<.5?O.v0:4;up=0;mo=O.t<.42?1:0;if(O.t>.5&&!O.done){O.done=1;mkBite(O,me);}if(O.t>2){if(!O.nx&&(AR.on||Math.abs(VEH.v||0)<20*MVW)&&Math.random()<.35)O.nx='coil';/* 次は巻きつく */O.st=Math.random()<.5?'away':'hunt';O.t=0;O.gap=(2+Math.random()*1.8)/(1+.15*O.rage);}}
 // 掴んで持ち上げる → 振る → 落とす
 else if(O.st==='lift'){tv=0;up=O.t<.35?0:MKV.lift;nod=.42+(O.t>1.5?.16*Math.sin(O.t*9):0);mo=.28+.12*Math.sin(O.t*11);if(!MKG.hold){O.st='away';O.t=0;}else{if((O.ch=(O.ch||0)-dt)<0){O.ch=.9;if(me)wldDmg(O,me,Math.random()<.5?'L':'R',MKV.chew[0]*.4,MKV.chew[1],'顎');mkSnd(.7,.6);mkShake(.6);}if(O.t>3.6){mkDrop(O,1);O.st='away';O.t=0;O.gap=6;}}}
 // 胴で巻く：まわりを回って輪を作る。輪が閉じる前に外へ走れば抜けられる
 else if(O.st==='coil'){if(AR.on){/* 闘技場の車両は動き続けるので、輪の中心を寄せていく */const u=VEH.x-O.C[0],w=VEH.z-O.C[1],m=Math.hypot(u,w)||1,k=Math.min(m,9*dt)/m;O.C[0]+=u*k;O.C[1]+=w*k;for(let i=0;i<20&&mkWall(...O.C)<58;i++){/* 輪が壁にめり込まないように、中心は壁から離す */const m=mkMid(...O.C);O.C[0]+=(m[0]-O.C[0])*.03;O.C[1]+=(m[1]-O.C[1])*.03;}}const f=Math.atan2(O.hz-O.C[1],O.hx-O.C[0]),R=Math.hypot(O.hx-O.C[0],O.hz-O.C[1]);if(O.ph!=null&&R<O.R1*1.4)O.sw+=cbWrap(f-O.ph)*O.sg;O.ph=f;tr=cbWrap(f+O.sg*(Math.PI/2+clamp((R-O.R1)/26,-1,1)*1.2)-O.h);tm0=1.5;tv=Math.min(44,spd*1.9);up=4;mo=.3;
  if(Math.hypot(VEH.x-O.C[0],VEH.z-O.C[1])>O.R1*(AR.on?1.25:.8)||O.t>(AR.on?11:16)||!me){/* 巻きそこねたら、すぐに大あごでねらい直す */O.st='hunt';O.t=0;O.nx=0;O.gap=.8;}
  else if(O.sw>(AR.on?5.6:4.9)){O.st='crush';O.t=0;if(AR.on){/* 中心を寄せながら回ったので、できた輪の実際のまん中と大きさを測り直す */const Q=O.tr.filter(a=>a.c),n=Q.length;if(n>8){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const a of Q){x0=Math.min(x0,a.x);x1=Math.max(x1,a.x);z0=Math.min(z0,a.z);z1=Math.max(z1,a.z);}O.C=[(x0+x1)/2,(z0+z1)/2];O.R1=Math.max(O.Rf,(x1-x0+z1-z0)/4);}}O.nc=0;O.ch=0;mkHold(O,'crush');toast(`${O.name}の胴に巻き取られました。撃ってひるませると、ゆるみます`);}}
 // 締める → 上から噛む
 else if(O.st==='crush'){tr=br;tm0=1.6;up=O.t<3?32:O.nc%2?20:32;nod=O.t<2.2?.35:O.nc%2?1.12:.3;mo=O.nc%2?.1:1;tv=O.t>.8&&d>D.W*1.5?16:0;
  if(O.t<1.6){const k=1-(1-O.Rf/O.R1)*dt/1.6,q=O.C;for(const a of O.tr)if(a.c){a.x=q[0]+(a.x-q[0])*k;a.z=q[1]+(a.z-q[1])*k;a.y=groundH(a.x,a.z);}O.hx=q[0]+(O.hx-q[0])*k;O.hz=q[1]+(O.hz-q[1])*k;}
  if(!MKG.hold||!me){O.st='away';O.t=0;}else{if(O.t>.9&&(O.ch-=dt)<0){O.ch=.55;O.cs=!O.cs;wldDmg(O,me,O.cs?'L':'R',MKV.crush[0],MKV.crush[1],'胴');mkSnd(.5,.75);mkShake(.5);dmgBurst([VEH.x+cbRnd(-2,2),VEH.y+me.H*.5,VEH.z+cbRnd(-2,2)],1);}
   const n=O.t<3?0:Math.floor((O.t-3)/.75)+1;if(n!==O.nc){O.nc=n;if(n%2){wldDmg(O,me,'T',MKV.chew[0],MKV.chew[1],'大あご');mkShake(1.3);mkSnd(1,.4);for(let i=0;i<3;i++)dmgBurst([VEH.x+cbRnd(-2,2),VEH.y+me.H,VEH.z+cbRnd(-2,2)],1);wldSayMk(O);}}
   if(O.t>6){mkDrop(O,0);mkPush(O);O.st='away';O.t=0;O.gap=8;}}}
 else if(O.st==='flin'){tv=0;up=22;mo=.8+.2*Math.sin(O.t*14);if(O.t>2.2){O.st='hunt';O.t=0;O.gap=Math.max(O.gap,1.5);}}
 else if(O.st==='leave'){tr=Math.abs(br)<2.2&&O.dep>-20?-Math.sign(br||1):0;dep=O.t<4?0:-105;tv=D.run*(O.dep<-30?2.2:1.35);mo=0;}
 if(!AR.on&&!MKG.hold&&!/leave|greet/.test(O.st)&&(mkOut(O.an,VEH.x,VEH.z)&&!O.test||mkSafe()&&!O.test||O.t0>240)){O.st='leave';O.t=0;toast(`${O.name}は追うのをやめて、地面の中へもどっていきます`);}
 O.t0=(O.t0||0)+dt;
 if(/hunt|away|coil|wind/.test(O.st)&&O.G){const x=O.hx+Math.cos(O.h)*24,z=O.hz+Math.sin(O.h)*24;let m=1e9;for(const q of O.G)if(q.s>130&&q.dep>-20&&q.dep<14)m=Math.min(m,Math.hypot(q.x-x,q.z-z)/q.k);if(m<D.W*2.1)dep=D.W*1.55;}/* 自分の体をまたぐ */
 // 車両が大破したら、それ以上は襲わない
 if(O.st==='away'&&me&&CFG.dmg&&cbWreck(me,cbD(CFG.dmg))&&!O.test){O.st='leave';O.t=0;toast(`${O.name}は動かなくなった車両から離れ、地面の中へもどっていきます`);}
 // 闘技場では、壁の手前で中へ向きを変える
 if(AR.on&&!/coil|crush|lift|bite/.test(O.st)&&mkWall(O.hx+Math.cos(O.h)*46,O.hz+Math.sin(O.h)*46)<36){const m=mkMid(O.hx,O.hz);tr=cbWrap(Math.atan2(m[1]-O.hz,m[0]-O.hx)-O.h);}
 if(O.st!=='bite')O.v+=clamp(tv-O.v,-(mkFst(O)?MKB.ac:26)*dt,(mkFst(O)?MKB.ac:9)*dt);const tm=(tm0?tm0:O.st==='bite'?.9:O.st==='wind'?(AR.on?1.5:.9):Math.max(.12,O.v/62)*(AR.on?1.9:1)/* 闘技場は狭いので、小回りにする */)*dt;O.h=cbWrap(O.h+clamp(tr,-tm,tm));O.nod=(O.nod||0)+(nod-(O.nod||0))*Math.min(1,dt*(O.st==='crush'&&O.nc?7:3));O.up+=(up-O.up)*Math.min(1,dt*(O.st==='bite'?9:1.9));O.mo+=(mo-O.mo)*Math.min(1,dt*(O.st==='bite'?14:3.2));O.wk+=((O.v>1?1:0)-O.wk)*Math.min(1,dt*3);O.dep+=clamp(dep-O.dep,-O.v*.55*dt,O.v*(dep>0?1.1:.75)*dt);
 // 進む
 let go=O.v*dt;O.way+=go;while(go>0){const m=Math.min(go,MKV.trail-O.fr);O.hx+=Math.cos(O.h)*m;O.hz+=Math.sin(O.h)*m;O.fr+=m;go-=m;if(O.fr>=MKV.trail-1e-6){O.fr=0;O.tr.push(mkPt(O,O.hx,O.hz,O.h,O.dep));if(O.st==='coil'&&O.sw>0)O.tr[O.tr.length-1].c=1;else if(O.st==='away'&&O.t<.1)for(const a of O.tr)a.c=0;const mx=(D.ns+D.tl+4)*D.p/MKV.trail|0;if(O.tr.length>mx+40)O.tr.splice(0,O.tr.length-mx);}}
 if(O.st==='leave'&&(O.G.every(q=>q.dep<-55)||O.t>90)){mkEnd(mkBar(O)&&mkZone(O.an,VEH.x,VEH.z)===2?15:90);return;}
 mkSync(O);mkSpine(O);mkLegs(O);
 // 地面を破っている所の砂けむり
 for(let i=0;i<O.G.length-1;i++){const a=O.G[i].dep,b=O.G[i+1].dep;if((a+22)*(b+22)<0&&Math.random()<dt*9)mkDust(O.G[i].x,O.G[i].z,5,26,1.3);}
 if(O.st==='rise'&&O.t<3)mkShake(.9);
 // 足音と土ぼこり
 if(O.v>3){const n=Math.floor(O.way/D.step*3);if(n!==O.sn_&&!(performance.now()-(O.sq||0)<110)){O.sn_=n;O.sq=performance.now();let m=1e9;for(const q of O.G)if(q.dep>-20)m=Math.min(m,Math.hypot(q.x-VEH.x,q.z-VEH.z));if(m<260){mkSnd(.9*(1-m/300),.4+Math.random()*.08);mkShake(.35*(1-m/260));}const i=Math.random()*D.ns|0,q=O.G[i];if(q.dep>-10&&q.up<4)mkDust(q.x+q.S[0]*D.lat*(n%2?1:-1)*q.k,q.z+q.S[2]*D.lat*(n%2?1:-1)*q.k,2,5,.8);}}
 if(!AR.on)mkBody(O,me,dt,O.calm);}
// 振りおろした頭が当たる
// ベニオニに噛まれた・落とされた車両は、山の下へすべり落ちる
const mkPush=O=>{if(O&&O.an==='beni'&&mkFst(O)&&!MKG.hold&&mtOn(VEH.x,VEH.z)){mtFall(30,1);toast('ベニオニに、山から突き落とされました');return true;}return false;};
function mkBite(O,me){const R=O.re||MKV.reach/* 近い相手には、手前へ振りおろす */,x=O.hx+Math.cos(O.h)*R,z=O.hz+Math.sin(O.h)*R;mkShake(1.6);mkSnd(1,.36);mkDust(x,z,16,14,1.5);if(!me)return;const l=cbToL(cbMeS(),[x,VEH.y,z]),e=Math.hypot(Math.max(0,Math.abs(l[0])-me.hl),Math.max(0,Math.abs(l[2])-me.hw));if(e>8)return;
 O.hit++;const Z=e<2?'T':wldZone({l,hl:me.hl,hw:me.hw,me});wldDmg(O,me,Z,MKV.bite[0],MKV.bite[1],'大あご');wldDmg(O,me,'T',MKV.bite[0]*.4,MKV.bite[1],'大あご');VEH.v*=.35;for(let i=0;i<4;i++)dmgBurst([VEH.x+cbRnd(-2,2),VEH.y+me.H*(.4+.5*Math.random()),VEH.z+cbRnd(-2,2)],1);wldSayMk(O);
 if(me.hl<=MKV.maxL&&e<4&&(O.nx==='lift'||!O.nx&&Math.random()<.65)&&!FA.on){O.nx=0;O.last='lift';O.st='lift';O.t=0;O.ch=.7;mkHold(O,'lift');toast(`${O.name}の顎に掴まれました。撃ってひるませると、放します`);}else if(!FA.on)mkPush(O);}
/* ---- 捕まえる・放す ---- hold：m＝lift 顎・crush 胴 */
function mkHold(O,m){if(!AR.on){bjReset();FA.on=true;FA.free=0;}if(m==='lift')VEH.tip=null;MKG.hold={m,t:0,T:AR.on?O.T:null,o:mkInv(O,[VEH.x,VEH.y,VEH.z]),p:VEH.pitch,r:VEH.roll,y:VEH.y,x:VEH.x,z:VEH.z};VEH.v=0;VEH.om=0;}
function mkDrop(O,fling){const H=MKG.hold;MKG.hold=null;if(!H)return;if(H.T){/* 闘技場 */const T=H.T,c=Math.cos(O?O.h:0),s=Math.sin(O?O.h:0);T.mkF=H.m==='lift'?{vx:fling?c*9-s*7:0,vy:fling?3:0,vz:fling?s*9+c*7:0,wp:-T.pt*.9,wr:-T.rl*.9}:null;return;}FA.on=false;Object.assign(VEH,{_vp:VEH.pitch,_vr:VEH.roll,_sp:VEH.pitch,_sr:VEH.roll,v:0,om:0});MOBT.grace=performance.now()+1500;if(H.m!=='lift'||!O)return;const c=Math.cos(O.h),s=Math.sin(O.h);Object.assign(FA,{on:true,y:VEH.y,vx:fling?c*9-s*7:0,vy:fling?3:0,vz:fling?s*9+c*7:0,wp:-VEH.pitch*.9,wr:-VEH.roll*.9,t:0,still:0,free:1});FA.n++;if(O.an==='beni'&&mkFst(O)&&mtOn(VEH.x,VEH.z)){/* 山の下の方へ投げ落とす */const d=mtInner();FA.vx=d[0]*34;FA.vz=d[1]*34;FA.mt=2;FA.my=VEH.y;toast('ベニオニに、山から突き落とされました');}}
const mkJ={beni:[21,-16,0],yoi:[33,-12,0]}; // 顎でくわえる場所（頭の付け根から。前・上・横）
function mkCarry(dt){const H=MKG.hold,O=MKG.A,me=cbMe();H.t+=dt;VEH.v=0;VEH.om=0;VEH.vs=0;
 if(H.m==='lift'){const k=mkS(0,.5,H.t),J=mkJ[O.an],o=H.o.map((v,i)=>lerp(v,J[i]-(i===1&&me?me.H*.5:0),k)),p=mkJaw(O,o);VEH.x=p[0];VEH.z=p[2];VEH.y=Math.max(p[1],groundH(p[0],p[2]));const w=mkS(.3,1.4,H.t);VEH.roll=H.r*(1-w)+w*(.16+.13*Math.sin(H.t*7.3));VEH.pitch=H.p*(1-w)+w*(-.12+.12*Math.sin(H.t*5.1+1));}
 else{const w=mkS(.8,1.6,H.t);if(H.T&&O.Rf){/* 闘技場：締めながら、胴の輪のまん中へ寄せる */const G=O.G.slice(4,5+Math.ceil(6.3*O.Rf/MKD[O.an].p)),X=G.map(q=>q.x),Z=G.map(q=>q.z),k=Math.min(1,dt*2.5);H.x+=((Math.min(...X)+Math.max(...X))/2-H.x)*k;H.z+=((Math.min(...Z)+Math.max(...Z))/2-H.z)*k;H.y=groundH(H.x,H.z);}VEH.x=H.x;VEH.z=H.z;VEH.y=H.y+w*.35*Math.abs(Math.sin(H.t*5));VEH.roll=H.r+w*.07*Math.sin(H.t*8.1);VEH.pitch=H.p+w*.045*Math.sin(H.t*6.3+1);}
 speedNow=0;driving=false;}
const wldSayMk=O=>{if(performance.now()-(MKG.say||0)>9000){MKG.say=performance.now();toast(`${O.name}に襲われています。倒せる相手ではありません。${O.an==='beni'?'山を下りて':'中心から離れて'}ください`);}};
// 胴にぶつかる：車両を外へ押し出し、走っている体に触れると傷む
function mkBody(O,me,dt,soft){
 // 飛び越えようとしても、背より低ければ体に当たって落ちる
 if(!AR.on&&me&&FA.on&&!MKG.hold&&FA.vx!=null)for(const q of O.G){const x=VEH.x-q.x,z=VEH.z-q.z,l=Math.hypot(x,z)||1;if(q.dep>-16&&l<MKD[O.an].W*1.12*Math.min(1,q.k)+me.hw&&VEH.y<q.p[1]+MKD[O.an].H0*.55&&FA.vx*x+FA.vz*z<0){const k=(FA.vx*x+FA.vz*z)/l*1.3;FA.vx-=x/l*k;FA.vz-=z/l*k;break;}}if(!me||(AR.on?MKG.hold&&MKG.hold.T===me||me.mkF:MKG.hold||FA.on))return;const K=AR.on?me:O;/* ぶつかってから次までの間 */K.tk=Math.max(0,(K.tk||0)-dt);let b=null,m=1e9;for(let i=0;i<O.G.length;i++){const q=O.G[i];if(q.dep<-16||q.dep>12||q.up>12)continue;const d=Math.hypot(q.x-VEH.x,q.z-VEH.z)-MKD[O.an].W*1.12*Math.min(1,q.k);if(d<m){m=d;b=q;}}
 const r=Math.min(me.hl,me.hw)+(me.hl-me.hw)*.4,hit=()=>{K.tk=.9;const p=cbToL(cbMeS(),[b.x,VEH.y,b.z]);wldDmg(O,me,wldZone({l:p,hl:me.hl,hw:me.hw,me}),MKV.tread[0],MKV.tread[1],'脚');mkShake(.7);mkSnd(.8,.55);wldSayMk(O);};if(!b)return;/* 体に触れなくても、脚の届く所を通ると刺される */if(m>=r){if(m<r+Math.max(7,(MKD[O.an].lat-MKD[O.an].W)*.6)&&O.v>4&&K.tk<=0&&!soft)hit();return;}const sx=b.S[0],sz=b.S[2],l=Math.hypot(sx,sz)||1,sg=(VEH.x-b.x)*sx+(VEH.z-b.z)*sz>=0?1:-1,fw=fwdW(),vn=(VEH.v||0)*(fw[0]*sx+fw[1]*sz)/l*sg,wall=!AR.on&&vn<-6/* 走ってぶつかった：止まって、はね返る */,g=Math.min(r-m,(wall?14-vn*1.1:14)*dt),X=VEH.x+sx/l*sg*g,Z=VEH.z+sz/l*sg*g;if(Math.abs(groundH(X,Z)-groundH(VEH.x,VEH.z))<g*1.6&&(AR.on||!chkWater(X,Z))){VEH.x=X;VEH.z=Z;}VEH.v*=wall?-.22:Math.max(0,1-dt*1.5);if(wall&&!soft&&vn<-25){const p=cbToL(cbMeS(),[b.x,VEH.y,b.z]);wldDmg(O,me,wldZone({l:p,hl:me.hl,hw:me.hw,me}),MKV.tread[0]*clamp(-vn/180,.1,.5)/* 道をふさぐのが役目なので、1回の衝突では大破させない */,MKV.tread[1],'胴');K.tk=Math.max(K.tk,.9);mkShake(1.2);mkSnd(1,.45);wldSayMk(O);dmgBurst([(VEH.x+b.x)/2,VEH.y+me.H*.5,(VEH.z+b.z)/2],1);}
 if(O.v>4&&K.tk<=0&&!soft)hit();}
function mkEnd(t){const O=MKG.A;if(MKG.hold){mkDrop(null);VEH.y=groundH(VEH.x,VEH.z);VEH.pitch=VEH.roll=0;}MKG.A=null;MKG.w=null;MKG.rest=t;if(O){HU.L=HU.L.filter(q=>q!==O);if(CB.opp===O)huPick();MKG.fk=[O.an,performance.now()];}}
/* ---- 甲殻を擦る音「ギギギギ」 ---- 止まっては滑る殻のきざみ（1秒に十数回）が、腹に響く低い殻と、きしんで歌う高い殻を同時に鳴らす。高い方は、わざと少し合わない3つの音を重ねる */
const MKRS={beni:{lo:[41,63,97,146,221],hi:[587,831,1187,2093],rt:15,sd:31},yoi:{lo:[36,54,81,129,197],hi:[739,1108,1481,2637],rt:19,sd:77}},MKRB={};
function mkRaspMake(k){const Q=MKRS[k];return sndArr(4.6,(d,n)=>{const R=rng(Q.sd),T=3.5;let t=.03,i=0;const env=t=>Math.min(1,t/.5)*Math.min(1,Math.max(0,(T-t)/.7));
  while(t<T){const e=env(t)*(.72+.28*R()),st=i%6===5?1.35:1;for(let j=0;j<Q.lo.length;j++)sndRing(d,n,t,Q.lo[j]*(.98+R()*.04),e*st*[.8,1,.9,.62,.4][j],.05);for(let j=0;j<3;j++)sndRing(d,n,t+R()*.004,1900*(1+j*.63)*(.9+R()*.2),e*.5/(1+j*.6),.007);sndHiss(d,n,t,e*.8,.012,R,.6);
   t+=1/(Q.rt*(.75+.55*Math.sin(t/T*3.1))*(.93+R()*.14));i++;}
  // きしむ高音：きざみに合わせて強弱がつき、ゆっくり上がって下がる
  const P=[0,0,0,0];let ph=0;for(let i=0;i<T*SNDR;i++){const t=i/SNDR,u=t/T,e=env(t),g=1+.09*Math.sin(u*3.1)+.012*Math.sin(t*37);ph+=Q.rt*(.75+.55*Math.sin(u*3.1))/SNDR;const am=Math.pow(1-ph%1,1.6)*(.55+.45*Math.sin(t*2.1+1));let v=0;for(let j=0;j<4;j++){P[j]+=6.28318*Q.hi[j]*g*(1+.004*Math.sin(t*(5+j*1.7)))/SNDR;v+=Math.tanh(1.8*Math.sin(P[j]))*[.17,.15,.12,.05][j];}d[i]+=v*am*e*1.5;}
  // 谷に返るこだま
  for(const[s,a]of[[.23,.34],[.41,.24],[.67,.15]]){const o=Math.round(s*SNDR);for(let i=n-1;i>=o;i--)d[i]+=d[i-o]*a;}});}
// 作るのに0.2秒ほどかかるので、画面が引っかからないよう裏（Worker）で先に作る
function mkRaspPre(k){if(MKRB[k])return;MKRB[k]=1;const here=()=>{MKRB[k]=mkRaspMake(k);};try{const u=URL.createObjectURL(new Blob(['const SNDR='+SNDR+',MKRS='+JSON.stringify(MKRS)+';'+[rng,sndArr,sndRing,sndHiss,mkRaspMake].map(f=>f.toString()).join(';')+';postMessage(mkRaspMake('+JSON.stringify(k)+'))'],{type:'text/javascript'})),w=new Worker(u),end=()=>{w.terminate();URL.revokeObjectURL(u);};w.onmessage=e=>{end();MKRB[k]=e.data;};w.onerror=()=>{end();here();};}catch(e){here();}}
function mkRasp(k,v,r){try{const N=SND.N;if(!SND.on||!N||N.ac.state!=='running')return false;let B=MKRB[k];if(!(B instanceof AudioBuffer)){if(!(B instanceof Float32Array)){mkRaspPre(k);return false;}B=MKRB[k]=sndBuf(N.ac,B);}/* 弱いときは遠くの音のように、高い所をけずる */const s=N.ac.createBufferSource(),f=N.ac.createBiquadFilter(),g=N.ac.createGain();s.buffer=B;s.playbackRate.value=r||1;f.type='lowpass';f.frequency.value=900+7500*v*v;g.gain.value=v*1.1;s.connect(f);f.connect(g);g.connect(N.env);s.start();return true;}catch(e){return false;}}
/* ---- 前ぶれ ---- */
function mkTick(dt){MKG.sk=Math.max(0,MKG.sk-dt*1.5);MKG.rest-=dt;if(MKG.A){if(!huWild()){mkEnd(20);return;}if(HU.L.indexOf(MKG.A)<0)HU.L.push(MKG.A);return;}
 if(MKG.fk&&performance.now()-MKG.fk[1]>6e4){mkFree(MKG.fk[0]);MKG.fk=null;}
 if(!huWild()||HU.tc||dt<=0){MKG.w=null;return;}const T=MKG.w;
 if(!T){if((MKG.ck=(MKG.ck||0)-dt)>0)return;MKG.ck=.5;const r=crtR(VEH.x,VEH.z);if(r>6800&&r<CRT.foot-900)return;const k=r<9000?'yoi':'beni';if(r<6800||r>CRT.foot&&mtU(VEH.x,VEH.z)>.45){mkReady(k);mkRaspPre(k);}/* 近くまで来たら、形と音を先に用意しておく */if(MKG.rest>0||mkOk(k)/* 鎮めた種類は、もう出てこない（js/mukade-calm.js） */||!mkZone(k,VEH.x,VEH.z)||mkSafe())return;MKG.w={k,t:0,n:0};return;}
 if(T.sig){/* 信号に応えて、静かに出てくる */if(mkReady(T.k)){const O=mkSpawn(T.k);O.calm=1;MKG.w=null;mkSnd(.8,.3);mkShake(1.2);}return;}
 const z=mkZone(T.k,VEH.x,VEH.z);if(!z||mkSafe()){if((T.out=(T.out||0)+dt)>3){if(T.n)toast('甲殻を擦る音が、遠ざかっていきました');MKG.w=null;MKG.rest=8;}return;}T.out=0;T.t+=dt*(z===2?1:T.k==='beni'?.6:.35)*clamp(1+(T.k==='yoi'?mkIn():-mkIn())/25,1,3);/* 中心へ・山の上へ急ぐ車両には、早く気づく */
 const u=T.t/MKV.warn;if((T.s=(T.s||0)-dt)<0){T.s=2.4-1.5*Math.min(1,u);if(u>.35){mkSnd(.35+.5*u,.34);mkShake(.25+.7*u);}const a=Math.random()*6.283,r=25+Math.random()*50;mkDust(VEH.x+Math.cos(a)*r,VEH.z+Math.sin(a)*r,3,8,.7);}
 if((T.r=(T.r||0)-dt)<0){T.r=mkRasp(T.k,Math.min(1,.42+.6*u),.94+.1*u)?4.3-.6*Math.min(1,u):.3;}
 if(T.n===0){T.n=1;if(!mkMem().s){mkMem().s=1;saveJobs();}toast('ギギギギギギ……　甲殻を擦り合わせるような音が、響いてきます');}
 else if(T.n===1&&u>.45){T.n=2;toast(`音が近くなり、足もとが揺れはじめました。大きな何かが近づいています。${T.k==='beni'?'山を下りる':'中心から離れる'}と、おさまりそうです`);}
 else if(u>=1&&z===2&&mkReady(T.k)){const O=mkSpawn(T.k);MKG.w=null;mkSnd(1,.3);mkShake(2);if(mkGoIn(O))mkWallUp(O);toast(`⚠ ${O.name}が地面を破って出てきました。倒せる相手ではありません。逃げてください`);}}
/* ---- ほかの仕組みにつなぐ ---- */
// カメラが体の中に入るときは、外に出るまで車両へ寄せる
// 巻かれている間は上から、掴まれている間は顔の前から見せる（胴に隠れて、何が起きているか分からないため）
function mkCam(){const O=MKG.A;if(!DRIVE.on||!O||!O.G){MKG.cv=MKG.cj=0;return;}mkCamIn(O);
 const now=performance.now(),dt=Math.min(.1,(now-(MKG.ct||now))/1000);MKG.ct=now;const H=MKG.hold,m=H&&H.m==='lift'||O.st==='away'&&FA.on?'lift':H||O.st==='coil'&&O.sw>.8?'coil':O.st==='greet'?'greet':'';if(m)MKG.cm=m;if(AR.on&&(!H||AR.see!==H.T)){MKG.cv=0;return;}/* 闘技場で全体を見ている間は、視点を動かさない */MKG.cv=clamp((MKG.cv||0)+(m?dt*1.3:-dt*.9),0,1);if(!MKG.cv)return;
 if(MKG.cm==='greet'){/* 信号に応える間は、車両の後ろから、下げる頭を見せる */const k=mkS(0,1,MKG.cv),q=O.G[0],p=ldRot([q.p[0]-VEH.x,q.p[1]-VEH.y,q.p[2]-VEH.z]),m=Math.hypot(p[0],p[2])||1,b=Math.max(46,L*2.4),g=[-p[0]/m*b-p[2]/m*b*.3,Math.max(9,((cbMe()||{H:5}).H)*1.9),-p[2]/m*b+p[0]/m*b*.3],e=eye,f=norm(FW),v=norm([p[0]*.8-g[0],p[1]*.72-g[1],p[2]*.8-g[2]]);eye=e.map((a,i)=>a+(g[i]-a)*k);const w=norm(f.map((a,i)=>a+(v[i]-a)*k));mkAim(eye.map((a,i)=>a+w[i]*50));return;}
 const t=[cam.tx,cam.ty,cam.tz],k=mkS(0,1,MKG.cv);let g;
 if(MKG.cm==='lift'){const c=Math.cos(O.h+.62),s=Math.sin(O.h+.62),d=Math.max(58,cam.dist*.8),x=VEH.x+c*d,z=VEH.z+s*d,y=Math.max(groundH(x,z)+4,VEH.y-6);g=ldRot([x-VEH.x,y-VEH.y,z-VEH.z]);}
 else{let a=Math.atan2(eye[2]-t[2],eye[0]-t[0]);const d=Math.max(AR.on?175:120,cam.dist);/* 噛む間は、顔の向かい側へ回りこむ */if(H||MKG.cj){const f=ldRot([Math.cos(O.h),0,Math.sin(O.h)]),b=Math.atan2(f[2],f[0]);MKG.cj=clamp((MKG.cj||0)+(H?dt*.7:-dt),0,1);a+=cbWrap(b-a)*mkS(0,1,MKG.cj);}const o=.2-.15*(MKG.cj||0);g=[t[0]+Math.cos(a)*d*o,t[1]+d*.92,t[2]+Math.sin(a)*d*o];}
 eye=eye.map((v,i)=>v+(g[i]-v)*k);mkAim(t);}
function mkAim(t){FW=norm(t.map((v,i)=>v-eye[i]));RT=norm([-FW[2],0,FW[0]]);UP=[RT[1]*FW[2]-RT[2]*FW[1],RT[2]*FW[0]-RT[0]*FW[2],RT[0]*FW[1]-RT[1]*FW[0]];}
function mkCamIn(O){const D=MKD[O.an],t=[cam.tx,cam.ty,cam.tz],e=eye,B=[];for(const q of O.G){if(q.dep<-40)continue;const p=ldRot([q.p[0]-VEH.x,q.p[1]-VEH.y,q.p[2]-VEH.z]);if(Math.hypot(p[0]-t[0],p[2]-t[2])<cam.dist+40)B.push([p,D.W*1.12*q.k]);}
 let k=1;const at=k=>e.map((v,i)=>t[i]+(v-t[i])*k),bad=k=>{const p=at(k);return B.some(([c,r])=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])<r+2);};
 if(AR.on){/* 闘技場では、寄せずに上へ回して、体の上から見る */const v=e.map((q,i)=>q-t[i]),m=Math.hypot(...v)||1,h=Math.hypot(v[0],v[2])||1e-6,a0=Math.asin(clamp(v[1]/m,-1,1)),up=a=>[t[0]+v[0]/h*Math.cos(a)*m,t[1]+Math.sin(a)*m,t[2]+v[2]/h*Math.cos(a)*m],R=(p,c,r)=>{/* 目から相手までの間に体があるか */const d=t.map((q,i)=>q-p[i]),w=c.map((q,i)=>q-p[i]),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],s=clamp((w[0]*d[0]+w[1]*d[1]+w[2]*d[2])/l,0,.93);return Math.hypot(...w.map((q,i)=>q-d[i]*s))<r+1;};let a=a0;while(a<1.45&&B.some(([c,r])=>R(up(a),c,r)))a+=.07;if(a>=1.45)a=Math.max(a0,1.3);MKG.ca=(MKG.ca||0)+(a-a0-(MKG.ca||0))*.07;if(MKG.ca>.01){eye=up(Math.min(1.5,a0+MKG.ca));mkAim(t);}return;}
 while(k>.14&&bad(k))k-=.06;MKG.ck2=(MKG.ck2??1)+(k-(MKG.ck2??1))*(k<(MKG.ck2??1)?.5:.06);if(MKG.ck2<.995)eye=at(MKG.ck2);}
{const h=huStep;huStep=function(O,dt){return O.K.mk?(dt>0&&O===MKG.A?mkStep(O,dt):0):h(O,dt);};const o=huOne;huOne=function(O,WM){return O.K.mk?mkPaint(O,WM):o(O,WM);};
 const s=cbStep;cbStep=function(dt){mkTick(dt);return s(dt);};
 // 捕まっている間は、車両は自分では動けない
 const v=faStep;faStep=function(dt){return MKG.hold&&MKG.A?mkCarry(dt):v(dt);};/* driveStep ごと差し替えると、戦いの時間（cbStep）まで止まる。宙に出る動き（FA）として扱う */
 const e=stopDrive;stopDrive=function(){if(MKG.A||MKG.w)mkEnd(20);return e.apply(this,arguments);};
 const c=setupCam;setupCam=function(){c();mkCam();if(DRIVE.on&&MKG.sk>.02&&(MKG.A||MKG.w)){const k=Math.min(1.6,MKG.sk)*.14,t=ANIMT*31;eye=[eye[0]+Math.sin(t*1.3)*k,eye[1]+Math.sin(t*1.7+1)*k,eye[2]+Math.sin(t*1.1+2)*k];}};}
// ためす：いる場所ですぐに出す（test＝範囲の外でも追い続ける）
function mkTest(k){if(!mkReady(k))return false;if(MKG.A)mkEnd(0);const O=mkSpawn(k);O.test=1;return true;}
/* ---- 闘技場（js/arena.js） ---- 倒れないので、ひるませて放させるだけ。1回に1頭まで */
const mkWall=(x,z)=>ARE.R-arOct(x-TC.loc.x0-ARE.c,z-TC.loc.z0-ARE.c)[0], // 壁までの距離
  mkMid=(x,z)=>{const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c,m=arMid(x-X,z-Z);return[X+m[0],Z+m[1]];};
function mkArSpawn(k,side,p){const w=side===2?1:-1,O=mkSpawn(k,p?[[TC.loc.x0+ARE.c+p[0],TC.loc.z0+ARE.c+p[1]],Math.atan2(-p[1],-p[0])]:ARF.tall?[[TC.loc.x0+ARE.c+(side?0:-50),TC.loc.z0+ARE.c-w*(ARF.H-12)],w*Math.PI/2]:[[TC.loc.x0+ARE.c+w*(ARE.R-12),TC.loc.z0+ARE.c+(side?0:-50)],w>0?Math.PI:0]);O.test=1;mkRaspPre(k);return O;}
function mkArStep(O,A,dt){const H=MKG.hold;if(H&&A.indexOf(H.T)<0)MKG.hold=null;const T=MKG.hold?MKG.hold.T:O.T;if((O.rs=(O.rs??.2)-dt)<0)O.rs=mkRasp(O.an,.75,1)?14:.4;arAs(T||null,O,()=>mkStep(O,dt));
 for(const q of A)if(q!==O&&!q.dead&&!(q.dg>.5)&&Math.abs(q.y-groundH(q.x,q.z))<4)arAs(q,O,()=>mkBody(O,q,dt,O.side&&q.side===O.side||q.car&&!arLive(q)));}
// 捕まっている・落ちている間。true のあいだは、自分では動けない
function mkArHeld(U,dt){const H=MKG.hold;if(H&&H.T===U){let y,p,r;arAs(U,MKG.A,()=>{mkCarry(dt);y=VEH.y;p=VEH.pitch;r=VEH.roll;});VEH.pitch=VEH.roll=0;U.y=y;U.pt=p;U.rl=r;U.v=0;return true;}
 const F=U.mkF;if(!F)return false;F.vy-=BJK.g*dt;U.x+=F.vx*dt;U.z+=F.vz*dt;U.y+=F.vy*dt;U.pt+=F.wp*dt;U.rl+=F.wr*dt;U.v=0;const g=groundH(U.x,U.z);if(U.y>g)return true;U.y=g;U.mkF=null;
 const f=Math.min(1,FAK.lk*Math.pow(Math.max(0,F.vy*F.vy/(2*BJK.g)-FAK.free),FAK.le)),D=U.dmg.z;for(const[z,k]of[['GL',1],['GR',1],['B',.5]])cbHurt(U,U.dmg,z,U.zones[z].hp*f*k);mkDust(U.x,U.z,10,5);bjSound(1);return true;}
