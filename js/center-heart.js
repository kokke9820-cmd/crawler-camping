'use strict';
/* ================= 真ん中の池の島に立つ、黒い機械と生命の融合した巨大な構造物（作者の決定 2026-12-30） =================
   高さ約900m。青い光が、鼓動のようにゆっくり明滅する。形は作者が了承した下書きのまま
   ・形は道具（voxel-tools/center_design/heart/bake.mjs）で作り、img/center/heart.bin に置く。中心から13kmより近づいたら読む。近くの細かい形と、遠くの軽い形の2段
   ・肌のしわ・光る割れ目は、点ごとに計算して描く（形の点を増やさずに細かく見せる）
   ・管の根元は車両がぶつかる（hrtHit。map.js の hitRock から）。根元の地面は少し引っぱり上げる（hrtUp。center.js の ctH から）
   ・まわり1kmに、地面から生えてまた潜る配管（作者の指示 2026-12-30。hrtArcs。形は近づいたときに、地面の高さに合わせて作る）
   ・上の管の口から、黒い排煙を吐き続ける（同上。FS_HSM。煙の玉の場所は時計 ANIMT から決まるので、停止すると止まる）
   map.js より前、center.js のすぐ後に読む */
const HRT={S:168/* 形の1を何mにするか */,y:3,far:13000,near:1700,F:[0,163,15,111,241,11,140,181,11,282,199,36,173,72,8,178,32,7,198,-21,15,213,-48,9,220,-147,11,117,-130,17,152,-261,8,33,-139,10,7,-319,18,-3,-169,10,-141,-283,9,-190,-254,13,-178,-176,8,-285,-148,8,-324,-46,19,-213,21,8,-208,65,11,-139,79,19,-109,112,10,-112,170,11,-71,155,15,-10,274,12,117,265,3,23,50,3,50,39,3,157,124,3,320,99,3,191,50,3,75,-3,3,144,-17,3,275,-190,3,94,-53,3,89,-138,3,51,-139,3,104,-328,3,0,-143,3,-27,-109,3,-26,-48,3,-232,-323,3,-107,-132,3,-136,-75,3,-175,-49,3,-302,-59,3,-173,-8,3,-85,32,3,-43,15,3,-335,213,3,-101,99,3,-28,56,3,-19,135,3,0,297,3,23,133,3],st:0,L:[],T:7.5/* 鼓動1回の秒数 */,
  M:[0.55,5.0,0.35,0.97,-0.11,0.22,0.25,1.65,4.35,0.4,0.9,-0.4,0.2,0.22,-1.75,4.55,0.35,-0.86,-0.07,0.5,0.2,0.75,4.75,-1.2,0.79,-0.22,-0.57,0.2,1.75,4.0,-0.85,0.63,-0.55,-0.55,0.17,-1.5,5.05,-0.9,-1.0,0.08,0.0,0.18,-0.4,4.1,-1.95,-0.55,-0.55,-0.64,0.17]/* 煙を吐く、上の管の口：場所3・向き3・太さ */};
const hrtP=()=>[CRT.cx,CTD.P+HRT.y,CRT.cz];
// 鼓動：ドクン、ドクン、と2回ふくらんで、ゆっくり暗くなる（0〜1）
function hrtBeat(t){const u=((t/HRT.T)%1+1)%1,g=(c,w)=>Math.exp(-Math.pow((u-c)/w,2));return Math.min(1,g(.16,.075)+.7*g(.36,.11)+.25*g(.52,.16));}
function hrtUp(x,z,r){if(r>560)return 0;const X=x-CRT.cx,Z=z-CRT.cz,F=HRT.F;let u=0;for(let i=0;i<78;i+=3){const d=Math.hypot(X-F[i],Z-F[i+1]);if(d<150)u=Math.max(u,(26+F[i+2]*.5)*Math.exp(-Math.max(0,d-F[i+2]*.6)/26));}return u+34*Math.exp(-r*r/26000);}
function hrtHit(x,z,m){const X=x-CRT.cx,Z=z-CRT.cz;if(X*X+Z*Z>1210000)return 0;const F=HRT.F;if(X*X+Z*Z<360000)for(let i=0;i<F.length;i+=3){const a=X-F[i],b=Z-F[i+1],q=F[i+2]*1.15+m;if(a*a+b*b<q*q)return 1;}for(const a of hrtArcs()){if(Math.abs(x-a.x)>a.R||Math.abs(z-a.z)>a.R)continue;for(const q of a.H){const u=x-q[0],v=z-q[1],w=q[2]+m;if(u*u+v*v<w*w)return 1;}}return 0;}
// 地面を出入りする配管。心臓から外へ向かう筋ごとに、弧をいくつか、間をあけて並べる
function hrtArcs(){if(HRT.A)return HRT.A;if(!CTZ.A&&!ctInit())return[];const A=HRT.A=[],R=rng(4127),N=15;
  for(let k=0;k<N;k++){let an=k/N*6.283+(R()-.5)*.3,r=390+R()*110;const rad=k%5===2?19+R()*5:7+R()*8,cur=(R()-.5)*.0011,n0=A.length;
    for(let g=0;g<7&&r<985;g++){const ln=rad*(7+R()*7),a0=an+(R()-.5)*.1,r1=Math.min(1010,r+ln*(.55+R()*.4)),side=(R()-.5)*1.1*ln/r+cur*ln,a1=an+side,P=(a,q)=>[CRT.cx+Math.cos(a)*q,CRT.cz+Math.sin(a)*q],p=P(a0,r),q=P(a1,r1),L=Math.hypot(p[0]-q[0],p[1]-q[1]);
      if(L>rad*4){const yp=groundH(...p),yq=groundH(...q),hi=L*(.30+R()*.34)+rad,sw=(R()-.5)*L*.5,tx=(q[0]-p[0])/L,tz=(q[1]-p[1])/L,C=[];
        for(let i=0;i<=24;i++){const t=i/24,s=Math.sin(Math.PI*t),e=t+.055*Math.sin(2*Math.PI*t)*-1,b=Math.pow(Math.max(0,s),.72);C.push([p[0]+(q[0]-p[0])*e-tz*sw*s*s,lerp(yp,yq,t)-rad*2.2+(hi+rad*2.2)*b,p[1]+(q[1]-p[1])*e+tx*sw*s*s]);}
        const H=[];for(const c of C){const y=groundH(c[0],c[2]);if(c[1]-rad*1.3<y+13&&c[1]+rad>y)H.push([c[0],c[2],rad*1.2]);}
        A.push({x:(p[0]+q[0])/2,z:(p[1]+q[1])/2,R:L*.75+rad*3,C,rad,H,f:[[p[0],p[1]],[q[0],q[1]]]});}
      r=r1+rad*(3+R()*7);an=a1;}}
  return A;}
// 1本の弧の形（単位は心臓の形と同じ）。じゃばらと、ところどころの太い継ぎ手
function hrtArcMesh(a,V,I,lod){const O=hrtP(),S=HRT.S,C=a.C,sd=lod?7:a.rad>16?18:13,ds=[0];for(let i=1;i<C.length;i++)ds.push(ds[i-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1],C[i][2]-C[i-1][2]));const T=ds[C.length-1],at=s=>{let i=1;while(i<C.length-1&&ds[i]<s)i++;const t=clamp((s-ds[i-1])/(ds[i]-ds[i-1]),0,1),p=(k)=>C[clamp(k,0,C.length-1)],h=(e)=>{const a=p(i-2)[e],b=p(i-1)[e],c=p(i)[e],d=p(i+1)[e];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));};return[h(0),h(1),h(2)];};
  const pr=[],st=lod?T/14:a.rad*.62,n=Math.round(T/st);for(let e=0;e<n;e++){const s=e*st,big=(e*5+(a.rad*7|0))%9<1?1.42:e%4===3?1.24:1.12;if(lod)pr.push([s,1.12,1,.1]);else pr.push([s+st*.04,.97,.55,1],[s+st*.22,big,1,.45],[s+st*.74,big,1,.45],[s+st*.92,.97,.55,1]);}pr.push([T,1,1,1]);
  let X=null,pv=-1;for(let k=0;k<pr.length;k++){const[s,m,sh,ks]=pr[k],c=at(s),b=at(Math.min(T,s+1)),z=at(Math.max(0,s-1)),D=norm([b[0]-z[0],b[1]-z[1],b[2]-z[2]]);if(!X)X=norm([D[2],0,-D[0]]);{const q=X[0]*D[0]+X[1]*D[1]+X[2]*D[2];X=norm(X.map((v,i)=>v-D[i]*q));}const Y=[D[1]*X[2]-D[2]*X[1],D[2]*X[0]-D[0]*X[2],D[0]*X[1]-D[1]*X[0]],P=pr[Math.max(0,k-1)],Q=pr[Math.min(pr.length-1,k+1)],sl=clamp((Q[1]-P[1])*a.rad/Math.max(.01,Q[0]-P[0])*ks,-1.6,1.6),g=groundH(c[0],c[2]),o=V.length;
    for(let j=0;j<sd;j++){const u=j/sd*6.28318,cu=Math.cos(u),su=Math.sin(u),d=[0,1,2].map(i=>X[i]*cu+Y[i]*su),y=c[1]+d[1]*a.rad*m,nn=norm(d.map((v,i)=>v-D[i]*sl));V.push([(c[0]+d[0]*a.rad*m-O[0])/S,(y-O[1])/S,(c[2]+d[2]*a.rad*m-O[2])/S,nn,sh*(.35+.65*smooth01((y-g)/(a.rad*2.2)))*(.62+.38*smooth01(d[1]+.7))]);}
    if(pv>=0)for(let j=0;j<sd;j++){const e=(j+1)%sd;I.push(pv+j,pv+e,o+j,pv+e,o+e,o+j);}pv=o;}}
function*hrtArcG(){const A=hrtArcs();for(const lod of[1,0]){const V=[],I=[];for(const a of A){hrtArcMesh(a,V,I,lod);yield;}const B=new ArrayBuffer(V.length*20),F=new Float32Array(B),N=new Int8Array(B),U=new Uint8Array(B);
    for(let i=0;i<V.length;i++){const v=V[i];F[i*5]=v[0];F[i*5+1]=v[1];F[i*5+2]=v[2];for(let e=0;e<3;e++)N[i*20+12+e]=v[3][e]*127;U[i*20+15]=1;U[i*20+17]=v[4]*255;U[i*20+18]=128;}HRT.AL[lod]={V:B,I:new Uint32Array(I),n:I.length};yield;}}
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
// 黒い排煙：煙の玉を、口から上へ、ふくらみながら流す。aI＝[口の番号, ずれ0〜1, 乱数, 乱数]
const HSN=42;
const VS_HSM=`#version 300 es
in vec2 aQ;in vec4 aI;uniform mat4 uVP,uModel;uniform vec4 uO,uT;uniform vec4 uMp[7],uMd[7];uniform vec3 uX,uY;out vec2 v;out vec4 vS;out vec3 vW;
void main(){int k=int(aI.x+.5);float a=fract(uT.x/uT.y+aI.y),s=a*uT.y,r=uMp[k].w*uO.w;vec3 d=uMd[k].xyz,p=uO.xyz+uMp[k].xyz*uO.w-d*r*.6;
  float j=1.-exp(-s*.10);p+=d*j*(75.+45.*aI.z);p.y+=s*(12.5+3.5*aI.w);vec2 w=vec2(cos(uT.z),sin(uT.z));p.xz+=w*(s*1.2+s*s*.085);
  float R=r*(1.15+.2*aI.z)+s*(2.1+1.1*aI.z)+14.*j;float q=aI.z*6.28+s*.05;p+=vec3(cos(q),.4*sin(q*1.7),sin(q))*(R*.35+s*.8)*min(1.,s*.1);
  float ro=aI.w*6.28+s*(aI.z-.5)*.09,c=cos(ro),e=sin(ro);v=aQ;vS=vec4(a,aI.z*37.+aI.w*11.,c,e);vec4 m=uModel*vec4(p,1.);m.xyz+=(uX*aQ.x+uY*aQ.y)*R;vW=m.xyz;gl_Position=uVP*m;}`;
const FS_HSM=`#version 300 es
precision highp float;in vec2 v;in vec4 vS;in vec3 vW;uniform vec3 uEye,uHz,uAmb,uSC,uGp;uniform vec4 uAir;uniform float uB;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float airT(float d,float y){float t=1.-exp(-pow(d/uAir.x,uAir.y));return clamp(t*mix(1.,1.-uAir.z,clamp(y/700.,0.,1.)),0.,1.);}
float fb(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.29+n2(p*4.3+3.)*.16;}
void main(){float l=length(v);if(l>1.)discard;vec2 q=vec2(v.x*vS.z-v.y*vS.w,v.x*vS.w+v.y*vS.z)*1.5+vS.y;q.y-=vS.x*2.;float f=fb(q),f2=fb(q+vec2(vS.z*-.16+vS.w*.12,vS.w*.16+vS.z*.12)*1.5);
  float a=smoothstep(.0,.42,(1.-l)*1.15+(f-.5)*1.15-.12);a*=1.-smoothstep(.72,.98,l);a*=smoothstep(0.,.02,vS.x)*(1.-smoothstep(.62,1.,vS.x))*.93;if(a<.012)discard;
  vec3 N=vec3(v.x,v.y,sqrt(max(0.,1.-l*l)))+vec3(f2-f,f-f2,0.)*2.2;float hi=smoothstep(.15,1.25,dot(normalize(N),vec3(-.35,.82,.45))+(f-.5)*.9);  // もくもくの上の面だけ、少し明るい
  float d=distance(vW,uEye),g=length(vW-uGp);vec3 c=vec3(.006,.006,.008)+(uAmb*.10+uSC*.07+vec3(.045,.047,.056))*hi+vec3(.02,.09,.30)*uB*exp(-g/300.)*(1.-hi)*.3;
  c=pow(c*1.6,vec3(.8));o=vec4(mix(c,uHz,airT(d,vW.y-uEye.y)*.85),a);}`;
// にじむ光：カメラを向く大きな板に、青いにじみを足す
const VS_HGL=`#version 300 es
in vec2 aQ;uniform mat4 uVP;uniform vec4 uC;uniform vec3 uX,uY;out vec2 v;void main(){v=aQ;gl_Position=uVP*vec4(uC.xyz+(uX*aQ.x+uY*aQ.y)*uC.w,1.);}`;
const FS_HGL=`#version 300 es
precision highp float;in vec2 v;uniform float uA;out vec4 o;void main(){float r=length(v);if(r>1.)discard;float a=pow(1.-r,2.4)*uA;o=vec4(.10,.34,1.,min(.75,a*1.15));}`;
async function hrtLoad(){const r=await fetch('img/center/heart.bin?v=20261230zi');if(!r.ok)throw new Error(r.status);const B=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),H=new Uint32Array(B.buffer,0,1+4);let o=20;
  for(let l=0;l<2;l++){const n=H[1+l*2],m=H[2+l*2],V=new ArrayBuffer(n*20),F=new Float32Array(V),U=new Uint8Array(V),I=new Uint32Array(m);for(let e=0;e<3;e++){let p=0;for(let i=0;i<n;i++){p=(p+B[o+i]+(B[o+n+i]<<8))&65535;F[i*5+e]=p/65535*9-3;}o+=n*2;}for(let c=0;c<7;c++){for(let i=0;i<n;i++)U[i*20+12+c]=B[o+i];o+=n;}
    let p=0;for(let i=0;i<m;i++){p=(p+(B[o+i]|B[o+m+i]<<8|B[o+2*m+i]<<16|B[o+3*m+i]<<24))|0;I[i]=p;}o+=m*4;HRT.L.push({V,I,n:m});await new Promise(r=>setTimeout(r,0));}}
function hrtUpload(q){const a=HRT.P.a;q.va=gl.createVertexArray();q.vb=gl.createBuffer();q.ib=gl.createBuffer();gl.bindVertexArray(q.va);gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.bufferData(gl.ARRAY_BUFFER,q.V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,q.I,gl.STATIC_DRAW);
  for(const[k,s,t,z,f]of[['aPos',3,gl.FLOAT,false,0],['aNor',3,gl.BYTE,true,12],['aK',1,gl.UNSIGNED_BYTE,false,15],['aA',4,gl.UNSIGNED_BYTE,true,16]])if(a[k]>=0){gl.enableVertexAttribArray(a[k]);gl.vertexAttribPointer(a[k],s,t,z,20,f);}gl.bindVertexArray(null);q.V=q.I=null;}
function hrtProg(){if(HRT.P)return 1;if(!HRT.pre){HRT.pre=1;glPre(VS_HRT,FS_HRT);glPre(VS_HGL,FS_HGL);glPre(VS_HSM,FS_HSM);}for(const[v,f]of[[VS_HRT,FS_HRT],[VS_HGL,FS_HGL],[VS_HSM,FS_HSM]]){const p=GLPRE.get(v+f);if(p&&glWait(p))return 0;}HRT.P=mkProg(VS_HRT,FS_HRT);HRT.G=mkProg(VS_HGL,FS_HGL);const b=gl.createBuffer();HRT.gv=gl.createVertexArray();gl.bindVertexArray(HRT.gv);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(HRT.G.a.aQ);gl.vertexAttribPointer(HRT.G.a.aQ,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  const G=HRT.K=mkProg(VS_HSM,FS_HSM),R=rng(77),D=[];for(let i=0;i<HSN;i++)for(let k=0;k<7;k++)D.push(k,(i+k*.37+R()*.5)/HSN%1,R(),R());HRT.kv=gl.createVertexArray();gl.bindVertexArray(HRT.kv);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(G.a.aQ);gl.vertexAttribPointer(G.a.aQ,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);gl.enableVertexAttribArray(G.a.aI);gl.vertexAttribPointer(G.a.aI,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(G.a.aI,1);gl.bindVertexArray(null);
  gl.useProgram(G.p);const p=[],d=[];for(let k=0;k<49;k+=7){p.push(HRT.M[k],HRT.M[k+1],HRT.M[k+2],HRT.M[k+6]);d.push(HRT.M[k+3],HRT.M[k+4],HRT.M[k+5],0);}gl.uniform4fv(G.u['uMp[0]'],p);gl.uniform4fv(G.u['uMd[0]'],d);
  gl.useProgram(PM.p);return 1;}
function hrtDraw(WM){const D=ctR(VEH.x,VEH.z);if(D>HRT.far||HRT.bad)return;
  if(HRT.st<2){if(!HRT.st){HRT.st=1;hrtLoad().then(()=>{HRT.st=2;}).catch(e=>{console.warn('中心の形を読めませんでした',e);HRT.L=[];HRT.t=(HRT.t||0)+1;if(HRT.t>4)HRT.bad=1;else setTimeout(()=>{HRT.st=0;},8000);});}return;}
  let P;try{if(!hrtProg())return;P=HRT.P;}catch(e){console.warn('heart',e);HRT.bad=1;gl.useProgram(PM.p);return;}
  const q=HRT.L[D>HRT.near||LAND.q<1&&D>900?1:0];if(!q.va)hrtUpload(q);const C=hrtP(),b=hrtBeat(ANIMT),u=P.u,hz=HAZE.map(v=>v/255);ldUni(P,1);gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniformMatrix4fv(u.uModel,false,WM);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uHz,hz);gl.uniform4f(u.uO,...C,HRT.S);gl.uniform4f(u.uB,b,HRT.S,0,0);
  gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.bindVertexArray(q.va);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0);{/* まわりの配管：近づいたら少しずつ作る */if(D<4500&&!HRT.AL){HRT.AL=[];HRT.AJ=hrtArcG();}if(HRT.AJ){const t=performance.now();let r;do r=HRT.AJ.next();while(!r.done&&performance.now()-t<4);if(r.done)HRT.AJ=null;}const w=HRT.AL&&(HRT.AL[D>HRT.near||LAND.q<1&&D>1200?1:0]||HRT.AL[1]);if(w){if(!w.va){hrtUpload(w);ldUni(P,1);}gl.bindVertexArray(w.va);gl.drawElements(gl.TRIANGLES,w.n,gl.UNSIGNED_INT,0);PERF.cnt&&PERF.cnt(w.n/3);}}gl.disable(gl.CULL_FACE);PERF.cnt&&PERF.cnt(q.n/3);
  // にじみ
  const w=M4.pt?M4.pt(WM,[C[0],C[1]+3.1*HRT.S,C[2]]):[0,1,2].map(i=>WM[i]*C[0]+WM[4+i]*(C[1]+3.1*HRT.S)+WM[8+i]*C[2]+WM[12+i]),f=norm(w.map((v,i)=>eye[i]-v)),X=norm([f[2],0,-f[0]]),Y=[f[1]*X[2]-f[2]*X[1],f[2]*X[0]-f[0]*X[2],f[0]*X[1]-f[1]*X[0]],G=HRT.G,dd=Math.hypot(...w.map((v,i)=>eye[i]-v));
  gl.useProgram(G.p);gl.uniformMatrix4fv(G.u.uVP,false,VPm);gl.uniform4f(G.u.uC,w[0]+f[0]*Math.min(dd*.5,420),w[1]+f[1]*Math.min(dd*.5,420),w[2]+f[2]*Math.min(dd*.5,420),900);gl.uniform3fv(G.u.uX,X);gl.uniform3fv(G.u.uY,Y);gl.uniform1f(G.u.uA,(.14+.34*b)*clamp((dd-500)/900,0,1));
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(HRT.gv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(!HRT.ns)/* 地図の絵を写すときは、煙を出さない */{const K=HRT.K,k=K.u;ldUni(K,1);gl.uniformMatrix4fv(k.uVP,false,VPm);gl.uniformMatrix4fv(k.uModel,false,WM);gl.uniform4f(k.uO,...C,HRT.S);gl.uniform4f(k.uT,ANIMT+4000,92,.9,0);gl.uniform3fv(k.uX,X);gl.uniform3fv(k.uY,Y);gl.uniform3fv(k.uEye,eye);gl.uniform3fv(k.uHz,hz);gl.uniform3fv(k.uGp,w);gl.uniform1f(k.uB,b);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);/* 空は別の絵なので、濃さも足さないと空の前で消える */gl.depthMask(false);gl.bindVertexArray(HRT.kv);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,LAND.q<1?HSN*7>>1:HSN*7);}
  gl.bindVertexArray(null);gl.depthMask(true);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PM.p);}
