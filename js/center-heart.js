'use strict';
/* ================= 真ん中の池の島に立つ、黒い機械と生命の融合した巨大な構造物（作者の決定 2026-12-30） =================
   高さ約900m。青い光が、鼓動のようにゆっくり明滅する。形は作者が了承した下書きのまま
   ・形は道具（voxel-tools/center_design/heart/bake.mjs）で作り、img/center/heart.bin に置く。中心から13kmより近づいたら読む。近くの細かい形と、遠くの軽い形の2段
   ・肌のしわ・光る割れ目は、点ごとに計算して描く（形の点を増やさずに細かく見せる）
   ・管の根元は車両がぶつかる（hrtHit。map.js の hitRock から）。根元の地面は少し引っぱり上げる（hrtUp。center.js の ctH から）
   map.js より前、center.js のすぐ後に読む */
const HRT={S:168/* 形の1を何mにするか */,y:3,far:13000,near:1700,F:[0,163,15,111,241,11,140,181,11,282,199,36,173,72,8,178,32,7,198,-21,15,213,-48,9,220,-147,11,117,-130,17,152,-261,8,33,-139,10,7,-319,18,-3,-169,10,-141,-283,9,-190,-254,13,-178,-176,8,-285,-148,8,-324,-46,19,-213,21,8,-208,65,11,-139,79,19,-109,112,10,-112,170,11,-71,155,15,-10,274,12,117,265,3,23,50,3,50,39,3,157,124,3,320,99,3,191,50,3,75,-3,3,144,-17,3,275,-190,3,94,-53,3,89,-138,3,51,-139,3,104,-328,3,0,-143,3,-27,-109,3,-26,-48,3,-232,-323,3,-107,-132,3,-136,-75,3,-175,-49,3,-302,-59,3,-173,-8,3,-85,32,3,-43,15,3,-335,213,3,-101,99,3,-28,56,3,-19,135,3,0,297,3,23,133,3],st:0,L:[],T:7.5/* 鼓動1回の秒数 */};
const hrtP=()=>[CRT.cx,CTD.P+HRT.y,CRT.cz];
// 鼓動：ドクン、ドクン、と2回ふくらんで、ゆっくり暗くなる（0〜1）
function hrtBeat(t){const u=((t/HRT.T)%1+1)%1,g=(c,w)=>Math.exp(-Math.pow((u-c)/w,2));return Math.min(1,g(.16,.075)+.7*g(.36,.11)+.25*g(.52,.16));}
function hrtUp(x,z,r){if(r>560)return 0;const X=x-CRT.cx,Z=z-CRT.cz,F=HRT.F;let u=0;for(let i=0;i<78;i+=3){const d=Math.hypot(X-F[i],Z-F[i+1]);if(d<150)u=Math.max(u,(26+F[i+2]*.5)*Math.exp(-Math.max(0,d-F[i+2]*.6)/26));}return u+34*Math.exp(-r*r/26000);}
function hrtHit(x,z,m){const X=x-CRT.cx,Z=z-CRT.cz;if(X*X+Z*Z>360000)return 0;const F=HRT.F;for(let i=0;i<F.length;i+=3){const a=X-F[i],b=Z-F[i+1],q=F[i+2]*1.15+m;if(a*a+b*b<q*q)return 1;}return 0;}
const VS_HRT=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec4 aA;in float aK;uniform mat4 uVP,uModel;uniform vec4 uO;out vec3 vP,vN,vW;out vec4 vA;out float vK;
void main(){vP=aPos;vN=aNor;vA=aA;vK=aK;vec4 w=uModel*vec4(uO.xyz+aPos*uO.w,1.);vW=w.xyz;gl_Position=uVP*w;}`;
const FS_HRT=`#version 300 es
precision highp float;in vec3 vP,vN,vW;in vec4 vA;in float vK;uniform mat4 uModel;uniform vec3 uEye,uHz,uSun,uAmb,uSC;uniform vec4 uAir,uB;out vec4 o;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// 値と傾き（xが値、yzwが傾き）。画面の点の差から傾きを出すと、近くで四角くざらついた
vec4 nd(vec3 x){vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),d=h3(i+vec3(1,1,0)),e=h3(i+vec3(0,0,1)),g=h3(i+vec3(1,0,1)),k=h3(i+vec3(0,1,1)),l=h3(i+vec3(1,1,1));
  float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+k,k6=a-b-e+g,k7=-a+b+c-d+e-g-k+l;return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
float airT(float d,float y){float t=1.-exp(-pow(d/uAir.x,uAir.y));return clamp(t*mix(1.,1.-uAir.z,clamp(y/700.,0.,1.)),0.,1.);}
void main(){float d=distance(vW,uEye),px=d*.0011/uB.y;vec3 n=normalize(vN),p=vP;float g=0.,h=0.,V=.5;vec3 gd0=vec3(0.);vec3 al;float sp;
  float k1=1.-smoothstep(.012,.04,px),k2=1.-smoothstep(.004,.012,px),k3=1.-smoothstep(.0012,.004,px); // 遠くでは細かい模様を消す（ちらつき止め）
  if(vK<.5){vec3 q=p+.25*vec3(ns(p*3.),ns(p*3.+7.),ns(p*3.+13.));vec4 w=nd(q*vec3(7.,4.,7.));float f=.5+(w.x-.5)*.6;gd0=w.yzw*vec3(7.,4.,7.)*.055;if(k1>0.){w=nd(q*15.);f+=(w.x-.5)*.45*k1;gd0+=w.yzw*15.*.055*k1;}if(k2>0.){w=nd(q*vec3(46.,20.,46.));f+=(w.x-.5)*.4*k2;gd0+=w.yzw*vec3(46.,20.,46.)*.026*k2;}if(k3>0.){w=nd(q*130.);f+=(w.x-.5)*.3*k3;gd0+=w.yzw*130.*.0075*k3;}
    float v1=abs(ns(q*2.6)-.5),v2=abs(ns(q*4.7+9.)-.5),vn=smoothstep(.055,0.,v1)+.6*smoothstep(.05,0.,v2);V=f;h=vn*.018;
    float web=smoothstep(0.,.13,abs(ns(q*4.2+3.)-.5))*smoothstep(0.,.09,abs(ns(q*8.5+3.)-.5));float G=smoothstep(.04,.5,vA.x);g=G*(.22+.95*vA.x)*(.14+.86*web);h-=.02*G*(1.-web);
    float up=smoothstep(2.6,3.5,p.y+.5*ns(p*1.6))*(1.-smoothstep(3.9,4.5,p.y)),e=abs(ns(q*2.3+21.)-.5),cr=smoothstep(.045,.006,e)*up;g=max(g,cr*(.35+.9*ns(p*2.2)));h-=.025*cr;
    float c2=smoothstep(.022,0.,abs(ns(q*4.6+41.)-.5))*smoothstep(.45,.7,ns(p*1.1+3.));g=max(g,c2*.42*(1.-smoothstep(4.,4.6,p.y)));
    al=mix(vec3(.024,.022,.024),vec3(.105,.092,.086),smoothstep(.2,1.,V));sp=.35*(.3+ns(p*8.));}
  else if(vK<1.5){float a=ns(p*6.),b=k2>0.?ns(p*38.):.5;V=.35+.5*a+.3*(b-.5);h=b*.004*k2;al=mix(vec3(.022,.022,.026),mix(vec3(.13,.12,.115),vec3(.17,.12,.065),smoothstep(.6,.75,ns(p*2.+5.))),V*V)*(.6+.8*a);sp=.6*(.3+a);}
  else{float r=vA.x;g=r>0.?.2+1.6*r*r:0.;al=vec3(.01);sp=.1;}
  if(vK<1.5){vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,n),r2=cross(n,dx);float D=dot(dx,r1);vec3 gr=sign(D)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(n-gr/max(abs(D),1e-9)*.8-(gd0-n*dot(gd0,n)));}
  float ao=vA.y;vec3 N=normalize(mat3(uModel)*n),E=normalize(uEye-vW);if(dot(N,E)<-.25)N=-N;
  float nl=max(dot(N,uSun),0.),fr=pow(1.-max(dot(N,E),0.),4.),be=.30+.70*uB.x;
  vec3 c=al*(uAmb*(.75+.45*N.y)*ao*2.2+uSC*nl*mix(.35,1.,ao)*1.5+vec3(.24,.29,.38)*ao*(.6+.4*N.y));
  c+=sp*(uSC*pow(max(dot(N,normalize(uSun+E)),0.),34.)*.35*ao+fr*ao*vec3(.07,.11,.17));
  vec3 gp=vec3(.35,3.1,.45)-p;float gd=length(gp);c+=al*vec3(.12,.5,1.5)*(max(dot(n,gp/gd),0.)*.7+.3)*ao*2.4*be/(1.+gd*gd*1.1); // 光る所からの照り返し
  vec3 gc=mix(vec3(.02,.13,.95),vec3(.42,.80,1.2),smoothstep(.4,1.15,g*(.75+.5*uB.x)));c=mix(c,c*.3,min(g,1.)*.7)+gc*g*2.3*be*(.55+.45*ao);
  float a=airT(d,vW.y-uEye.y);c=c*1.7;c=c/(1.+c*.4);c=mix(pow(c,vec3(.80)),uHz,a)+gc*g*be*a*.35;o=vec4(c,1.);}`;
// にじむ光：カメラを向く大きな板に、青いにじみを足す
const VS_HGL=`#version 300 es
in vec2 aQ;uniform mat4 uVP;uniform vec4 uC;uniform vec3 uX,uY;out vec2 v;void main(){v=aQ;gl_Position=uVP*vec4(uC.xyz+(uX*aQ.x+uY*aQ.y)*uC.w,1.);}`;
const FS_HGL=`#version 300 es
precision highp float;in vec2 v;uniform float uA;out vec4 o;void main(){float r=length(v);if(r>1.)discard;float a=pow(1.-r,2.4)*uA;o=vec4(vec3(.05,.24,.85)*a,1.);}`;
async function hrtLoad(){const r=await fetch('img/center/heart.bin?v=20261230zi');if(!r.ok)throw new Error(r.status);const B=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),H=new Uint32Array(B.buffer,0,1+4);let o=20;
  for(let l=0;l<2;l++){const n=H[1+l*2],m=H[2+l*2],V=new ArrayBuffer(n*20),F=new Float32Array(V),U=new Uint8Array(V),I=new Uint32Array(m);for(let e=0;e<3;e++){let p=0;for(let i=0;i<n;i++){p=(p+B[o+i]+(B[o+n+i]<<8))&65535;F[i*5+e]=p/65535*9-3;}o+=n*2;}for(let c=0;c<7;c++){for(let i=0;i<n;i++)U[i*20+12+c]=B[o+i];o+=n;}
    let p=0;for(let i=0;i<m;i++){p=(p+(B[o+i]|B[o+m+i]<<8|B[o+2*m+i]<<16|B[o+3*m+i]<<24))|0;I[i]=p;}o+=m*4;HRT.L.push({V,I,n:m});await new Promise(r=>setTimeout(r,0));}}
function hrtUpload(q){const a=HRT.P.a;q.va=gl.createVertexArray();q.vb=gl.createBuffer();q.ib=gl.createBuffer();gl.bindVertexArray(q.va);gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.bufferData(gl.ARRAY_BUFFER,q.V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,q.I,gl.STATIC_DRAW);
  for(const[k,s,t,z,f]of[['aPos',3,gl.FLOAT,false,0],['aNor',3,gl.BYTE,true,12],['aK',1,gl.UNSIGNED_BYTE,false,15],['aA',4,gl.UNSIGNED_BYTE,true,16]])if(a[k]>=0){gl.enableVertexAttribArray(a[k]);gl.vertexAttribPointer(a[k],s,t,z,20,f);}gl.bindVertexArray(null);q.V=q.I=null;}
function hrtProg(){if(HRT.P)return 1;if(!HRT.pre){HRT.pre=1;glPre(VS_HRT,FS_HRT);glPre(VS_HGL,FS_HGL);}for(const[v,f]of[[VS_HRT,FS_HRT],[VS_HGL,FS_HGL]]){const p=GLPRE.get(v+f);if(p&&glWait(p))return 0;}HRT.P=mkProg(VS_HRT,FS_HRT);HRT.G=mkProg(VS_HGL,FS_HGL);const b=gl.createBuffer();HRT.gv=gl.createVertexArray();gl.bindVertexArray(HRT.gv);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(HRT.G.a.aQ);gl.vertexAttribPointer(HRT.G.a.aQ,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);gl.useProgram(PM.p);return 1;}
function hrtDraw(WM){const D=ctR(VEH.x,VEH.z);if(D>HRT.far||HRT.bad)return;
  if(HRT.st<2){if(!HRT.st){HRT.st=1;hrtLoad().then(()=>{HRT.st=2;}).catch(e=>{console.warn('中心の形を読めませんでした',e);HRT.L=[];HRT.t=(HRT.t||0)+1;if(HRT.t>4)HRT.bad=1;else setTimeout(()=>{HRT.st=0;},8000);});}return;}
  let P;try{if(!hrtProg())return;P=HRT.P;}catch(e){console.warn('heart',e);HRT.bad=1;gl.useProgram(PM.p);return;}
  const q=HRT.L[D>HRT.near||LAND.q<2&&D>900?1:0];if(!q.va)hrtUpload(q);const C=hrtP(),b=hrtBeat(ANIMT),u=P.u,hz=HAZE.map(v=>v/255);ldUni(P,1);gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniformMatrix4fv(u.uModel,false,WM);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uHz,hz);gl.uniform4f(u.uO,...C,HRT.S);gl.uniform4f(u.uB,b,HRT.S,0,0);
  gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.bindVertexArray(q.va);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0);gl.disable(gl.CULL_FACE);PERF.cnt&&PERF.cnt(q.n/3);
  // にじみ
  const w=M4.pt?M4.pt(WM,[C[0],C[1]+3.1*HRT.S,C[2]]):[0,1,2].map(i=>WM[i]*C[0]+WM[4+i]*(C[1]+3.1*HRT.S)+WM[8+i]*C[2]+WM[12+i]),f=norm(w.map((v,i)=>eye[i]-v)),X=norm([f[2],0,-f[0]]),Y=[f[1]*X[2]-f[2]*X[1],f[2]*X[0]-f[0]*X[2],f[0]*X[1]-f[1]*X[0]],G=HRT.G,dd=Math.hypot(...w.map((v,i)=>eye[i]-v));
  gl.useProgram(G.p);gl.uniformMatrix4fv(G.u.uVP,false,VPm);gl.uniform4f(G.u.uC,w[0]+f[0]*Math.min(dd*.5,420),w[1]+f[1]*Math.min(dd*.5,420),w[2]+f[2]*Math.min(dd*.5,420),900);gl.uniform3fv(G.u.uX,X);gl.uniform3fv(G.u.uY,Y);gl.uniform1f(G.u.uA,(.20+.42*b)*clamp((dd-500)/900,0,1));
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.depthMask(false);gl.bindVertexArray(HRT.gv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);gl.depthMask(true);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PM.p);}
