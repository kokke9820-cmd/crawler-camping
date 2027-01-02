'use strict';
/* ==== 砲の発射と着弾の見せ方（作者の指示 2026-12-31「砲撃のエフェクトを強化したい。リアルかつ重すぎないものに」「入れて」） ====
   重くしない作り：粒は生まれたときに1回だけ画像の部品へ送り、動き・大きさ・冷め方・消え方は時刻から計算する。
   毎コマの計算は無く、煙も火も火花も1回の描画でまとめて描く。絵の元（1枚）は、運転を始めたときに画像の部品で作る。
   呼ぶ所は js/vehicle.js の GF（cbFireShot・cbShotStep・cbResolve）。用意できない機械では GF が何もせず、前の丸い粒で見せる。
   見本と元の置き場所：D:\Documents\voxel-tools\gun_fx */
const GFX=(()=>{let gl,P,AT,VAO,BUF,head=0,used=0,Q=1;const N=2800,F=24,D=new Float32Array(N*F),END=new Float32Array(N),R=Math.random,rr=(a,b)=>a+R()*(b-a);
 const NOI=`float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
 const FA=`#version 300 es
 precision highp float;in vec2 uv;out vec4 o;${NOI}
 float H(vec2 p,float s){p+=.34*(vec2(fb(p*2.1+s*7.),fb(p*2.1+s*7.+40.))-.5);p+=.13*(vec2(fb(p*6.5+s*3.),fb(p*6.5+s*3.+20.))-.5);float h=0.;for(int i=0;i<22;i++){float k=float(i)+s*31.;float a=h1(vec2(k,1.7))*6.283,r=.58*sqrt(h1(vec2(k,9.1)));vec2 c=r*vec2(cos(a),sin(a));float q=mix(.16,.4,h1(vec2(k,5.3)))*(1.15-r*.6),d=q*q-dot(p-c,p-c);if(d>0.)h=max(h,sqrt(d)+.28*(1.-r)*h1(vec2(k,3.3)));}
  return h+.3*(fb(p*5.+s*3.)-.5)*smoothstep(0.,.25,h)+.1*(fb(p*15.+s)-.5)*smoothstep(0.,.3,h);}
 void main(){vec2 g=uv*4.,c=floor(g),p=(fract(g)*2.-1.)*1.04;float id=c.x+c.y*4.,L=length(p),edge=1.-smoothstep(.8,.99,L);
  if(id<8.){float s=id+1.,h=H(p,s),e=.03;vec2 dn=vec2(H(p+vec2(e,0),s)-h,H(p+vec2(0,e),s)-h)/e;vec3 n=normalize(vec3(-dn*.3+p*.75,1.));float a=smoothstep(.0,.72,h)*(.62+.6*fb(p*3.+s*11.));if(id>5.)a*=smoothstep(.3,.62,fb(p*3.2+s*9.));o=vec4(a*edge,n.xy*.5+.5,clamp(fb(p*4.5+s*5.)*1.5-.2,0.,1.));return;}
  if(id<10.){float x=p.x*.5+.5,w=(.16+.62*pow(x,.6))*(1.-smoothstep(.5,1.,x)*.75),n=fb(vec2(x*5.-id*3.,p.y*4.5+id*9.)),y=abs(p.y+(n-.5)*.55*x)/max(w,.02);float a=(1.-smoothstep(.1,1.,y))*smoothstep(1.,.35,x+(n-.5)*.7)*smoothstep(0.,.03,x);a*=.65+.7*n;o=vec4(clamp(a,0.,1.)*edge2(p),0.,0.,1.);return;}
  if(id<11.){float a=atan(p.y,p.x),k=0.;for(int i=0;i<9;i++){float b=h1(vec2(float(i),4.))*6.283,w=mix(.09,.22,h1(vec2(float(i),7.))),l=mix(.45,.98,h1(vec2(float(i),2.)));float d=abs(mod(a-b+3.1416,6.2832)-3.1416);k=max(k,(1.-smoothstep(0.,w,d))*(1.-smoothstep(l*.25,l,L)));}k=max(k,1.-smoothstep(.05,.5,L));o=vec4(k*(.45+.45*fb(p*6.))*edge,0.,0.,1.);return;}
  if(id<13.){float r=.5+.36*(vn(vec2(atan(p.y,p.x)*1.4+id*5.,id))-.3),a=1.-smoothstep(r-.03,r,L);float f=fb(p*2.5+id*3.);o=vec4(a,clamp(vec2(p.x+f-.5,p.y+.5-f)*.5+.5,0.,1.),f);return;}
  if(id<14.){float a=atan(p.y,p.x),n=fb(vec2(a*3.,1.)+p*1.5),r=vn(vec2(a*7.,3.));float k=(1.-smoothstep(.12,.42+.5*r*n+.15*n,L));o=vec4(clamp(k*(.5+n),0.,1.)*edge,0.,0.,n);return;}
  if(id<15.){float n=fb(p*5.);o=vec4(smoothstep(.55,.86,L)*(1.-smoothstep(.86,.98,L))*(.4+n),.5,.5,n);return;}
  float q=max(0.,1.-L);o=vec4(q*q*q*.75+q*q*.25,0.,0.,1.);}`.replace('void main(){vec2 g','float edge2(vec2 p){return (1.-smoothstep(.85,1.,abs(p.y)))*(1.-smoothstep(.93,1.,p.x));}\nvoid main(){vec2 g');
 const VS=`#version 300 es
 in vec2 c;in vec4 i0,i1,i2,i3,i4,i5;uniform mat4 uVP;uniform vec3 uE,uR,uU,uWind;uniform float uT,uFar;
 out vec2 vK,vUV;out vec4 vC;flat out vec4 vP;flat out vec2 vRo;out float vH;
 void main(){float t=uT-i0.w,life=i2.z;vK=c;vRo=vec2(1,0);vH=1.;if(t<0.||t>=life){gl_Position=vec4(2.,2.,2.,1.);return;}
  float u=t/life,m=mod(i5.x,10.),kd=floor(i5.x/10.),k=i1.w,ek=exp(-k*t),e=k>.01?(1.-ek)/k:t,s=mix(i2.x,i2.y,1.-pow(1.-u,i5.z)),g=i2.w;
  vec3 p=i0.xyz,v=vec3(0);if(m<1.5){v=i1.xyz*ek+uWind*(1.-ek);v.y-=g*e;p+=i1.xyz*e+uWind*(t-e);p.y-=g*(k>.01?(t-e)/k:.5*t*t);
   if((kd>1.5&&kd<3.5||kd>8.5)&&p.y<i5.w+s*.4){p.y=i5.w+s*.4;v.y=0.;}}
  vec3 w;float ro=i4.y+i4.z*(1.-exp(-1.5*t))/1.5;
  if(m<.5){vRo=vec2(cos(ro),sin(ro));float fl=kd>8.5?cos(ro*1.7+i4.y*3.):1.;vH=kd>8.5?fl:1.;vec2 e=vec2(c.x,c.y*(kd>8.5?max(.1,abs(fl)):1.)),q=vec2(e.x*vRo.x-e.y*vRo.y,e.x*vRo.y+e.y*vRo.x)*s;w=p+uR*q.x+uU*q.y;}
  else if(m<1.5){float l=length(v);vec3 a=l>.01?v/l:vec3(0,1,0),b=cross(a,uE-p);b/=max(length(b),1e-4);w=p-a*(c.x*.5+.5)*(s+l*i4.w)+b*c.y*s;}
  else if(m<2.5){vec3 n=normalize(i1.xyz),a=normalize(abs(n.y)>.9?cross(n,vec3(0,0,1)):cross(vec3(0,1,0),n)),b=cross(n,a);w=p+(a*(c.x*cos(ro)-c.y*sin(ro))+b*(c.x*sin(ro)+c.y*cos(ro)))*s;}
  else{vec3 a=normalize(i1.xyz),b=cross(a,uE-p);b/=max(length(b),1e-4);w=p+a*(c.x*.5+.5)*s*i4.w+b*c.y*s;}
  float al=i3.a*smoothstep(0.,1.,min(1.,u/max(.001,fract(i5.y)))) ;
  vC=vec4(i3.rgb,al);float hc=floor(i5.y);vP=vec4(kd,u,(i4.x-floor(i4.x))*10.*exp(-hc*.1*t),fract(i4.y*.731));
  float id=floor(i4.x);vUV=(vec2(mod(id,4.),floor(id/4.))+(c*.98*.5+.5))*.25;vH=kd<.5?clamp((w.y-i5.w)/(s*.55),0.,1.):vH;
  // 目のすぐ前の煙は薄くする（画面いっぱいの塗りを防ぐ）
  vC.a*=m>1.5?1.:clamp((distance(p,uE)-s*.7)/(s*1.2+.5),0.,1.);vC.a*=exp(-pow(distance(p,uE)/uFar,2.));gl_Position=uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
 precision highp float;in vec2 vK,vUV;in vec4 vC;flat in vec4 vP;flat in vec2 vRo;in float vH;uniform sampler2D uA;uniform vec3 uSV,uSun,uAmb;out vec4 o;
 vec3 bb(float T){return vec3(1.18*(1.-exp(-T*3.)),pow(1.-exp(-max(T-.07,0.)*1.95),1.3)*1.02,pow(1.-exp(-max(T-.2,0.)*1.6),1.6)*1.0);}
 void main(){float k=vP.x,u=vP.y,fo=1.-u;if(k<.5){vec4 x=texture(uA,vUV);float er=u*.5,a=smoothstep(er,er+.75,x.r)*vC.a*min(1.,fo*2.2)*vH;if(a<.004)discard;
   vec2 q=x.gb*2.-1.;q=vec2(q.x*vRo.x-q.y*vRo.y,q.x*vRo.y+q.y*vRo.x);vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));float l=clamp(dot(n,uSV)*.6+.42,0.,1.)*(.72+.45*x.a);
   vec3 c=vC.rgb*(uAmb*(.8+.35*n.y)+uSun*l);float T=vP.z*(.25+1.05*x.a*(.4+.6*x.r)),em=smoothstep(.12,.5,T);c=mix(c,bb(T),em);a*=mix(1.,1.15,em);a=min(a,1.);o=vec4(c*a,a*(1.-.22*em));return;}
  if(k<1.5){float r=texture(uA,vUV).r*vC.a*fo;vec3 c=mix(vC.rgb,vec3(1.,.98,.93),smoothstep(.3,.8,r));o=vec4(c*r*1.3,r*.12);return;}
  if(k<2.5){float x=vK.x*.5+.5,y=1.-abs(vK.y),r=y*y*(1.-x)*smoothstep(0.,.08,x+.02)*vC.a*min(1.,fo*1.8);o=vec4(mix(vC.rgb*vec3(1.,.55+.45*fo,.35+.65*fo),vec3(1.,.95,.8),r*y*.7)*r*1.6,r*.2);return;}
  if(k<3.5){vec4 x=texture(uA,vUV);float a=smoothstep(.3,.7,x.r)*vC.a*min(1.,fo*4.);if(a<.02)discard;vec2 q=x.gb*2.-1.;q=vec2(q.x*vRo.x-q.y*vRo.y,q.x*vRo.y+q.y*vRo.x);float l=clamp(dot(vec3(q,.6),uSV)*.9+.25,0.,1.);vec3 c=vC.rgb*(uAmb+uSun*l)*(.6+.8*x.a);float T=vP.z;c=mix(c,bb(T),smoothstep(.15,.5,T));o=vec4(c*a,a);return;}
  if(k<4.5){vec4 x=texture(uA,vUV);float a=x.r*vC.a*min(1.,fo*3.);o=vec4(vC.rgb*uAmb*a,a);return;}
  if(k<5.5){vec4 x=texture(uA,vUV);float T=vP.z*(.25+.9*x.r);float a=smoothstep(.1,.5,x.r)*smoothstep(.1,.35,T)*vC.a;o=vec4(bb(T)*a,a*.3);return;}
  if(k>8.5){/* はがれた鉄板：角の欠けた四角。回って見える向きで明るさが変わる */vec2 q=vK,z=fract(vec2(vP.w*7.31,vP.w*3.77));if(abs(q.x)>.96||abs(q.y)>.55+.35*z.x||q.x+q.y*.8>.85+.5*z.y||q.x-q.y>1.05+.5*z.x||-q.x+q.y*1.3>1.3)discard;float n=texture(uA,(q*.45+.5)*.25+vec2(.25*floor(z.x*4.),0.)).a,g=step(.86,abs(q.x))*.35;vec2 rv=abs(fract(q*3.)-.5);float l=.35+.65*abs(vH)*(vH>0.?1.:.45);vec3 c=vC.rgb*(uAmb+uSun*l)*(.7+.6*n+g)*(length(rv)<.12?1.35:1.);float T=vP.z*(.5+n);c=mix(c,bb(T),smoothstep(.15,.5,T));float a=vC.a*min(1.,fo*5.);o=vec4(c*a,a);return;}
  if(k>7.5){float y=1.-abs(vK.y),r=y*y*vC.a*min(1.,fo*2.)*smoothstep(1.,.985,abs(vK.x));o=vec4(vC.rgb*r*1.4,r*.1);return;}
  float d=length(vK);if(d>1.)discard;float a=vC.a*fo*(1.-smoothstep(.35,1.,d));o=vec4(vC.rgb*a,k<6.5?0.:a);}`;
 const L=['i0','i1','i2','i3','i4','i5'];
 function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q);}return{p,u};}
 function init(g){gl=g;gl.activeTexture(gl.TEXTURE14);const A=prog(`#version 300 es
 out vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,FA),S=1024;
  AT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,AT);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,S,S);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,AT,0);
  gl.viewport(0,0,S,S);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);gl.useProgram(A.p);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteProgram(A.p);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,4);
  P=prog(VS,FS);VAO=gl.createVertexArray();gl.bindVertexArray(VAO);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let a=gl.getAttribLocation(P.p,'c');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  BUF=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,BUF);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);P.l=L.map(n=>gl.getAttribLocation(P.p,n));P.l.forEach(l=>{gl.enableVertexAttribArray(l);gl.vertexAttribDivisor(l,1);});gl.bindVertexArray(null);}
 let d0=-1,d1=0,BV=null;/* 走っている車両から出た粒に足す勢い [x,z] */
 /* 粒を1つ足す。k＝種類（0煙と火 1光 2火花 3破片 4焦げ 5赤熱 6・7今のゲームの丸） m＝向き方（0正面 1進む向きに伸ばす 2面に貼る 3筒先から伸ばす） */
 function add(o){const z=o.k||Q>=1?1:1/Math.sqrt(Q);/* 数を減らした分、煙の粒を大きくする */const i=head,b=i*F,p=o.p,c=o.c||[1,1,1];let v=o.v||[0,0,0];if(BV&&!(o.m>1))v=[v[0]+BV[0],v[1],v[2]+BV[1]];D.set([p[0],p[1],p[2],o.t,v[0],v[1],v[2],o.dr||0,o.s*z,(o.e==null?o.s:o.e)*z,o.l,o.g||0,c[0],c[1],c[2],o.a==null?1:o.a,(o.tl||0)+Math.min(.999,(o.h||0)*.1),o.r==null?R()*6.283:o.r,o.rv||0,o.st||0,(o.m||0)+10*(o.k||0),Math.floor((o.co||0)*10)+Math.min(.99,o.fi==null?.02:o.fi),o.gp||2.2,o.gy==null?-1e4:o.gy],b);END[i]=o.t+o.l;
  if(d0<0)d0=i;d1++;head=(head+1)%N;if(used<N)used++;}
 function up(){if(d1){gl.bindBuffer(gl.ARRAY_BUFFER,BUF);const n=Math.min(d1,N),a=Math.min(n,N-d0);gl.bufferSubData(gl.ARRAY_BUFFER,d0*F*4,D,d0*F,a*F);if(n>a)gl.bufferSubData(gl.ARRAY_BUFFER,0,D,0,(n-a)*F);d0=-1;d1=0;}}
 let live=0;
 function draw(V){up();let i=(head-used+N)%N;while(used&&END[i]<=V.t){i=(i+1)%N;used--;}live=0;for(let j=0;j<used;j++)if(END[(i+j)%N]>V.t)live++;if(!used)return;
  gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.uVP,false,V.vp);gl.uniform3fv(u.uE,V.e);gl.uniform3fv(u.uR,V.r);gl.uniform3fv(u.uU,V.u);gl.uniform3fv(u.uWind,V.wind);gl.uniform1f(u.uT,V.t);gl.uniform1f(u.uFar,V.far);gl.uniform3fv(u.uSV,V.sv);gl.uniform3fv(u.uSun,V.sun);gl.uniform3fv(u.uAmb,V.amb);gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,AT);gl.uniform1i(u.uA,14);gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(VAO);gl.bindBuffer(gl.ARRAY_BUFFER,BUF);
  for(const[s,n]of[[i,Math.min(used,N-i)],[0,used-Math.min(used,N-i)]])if(n>0){P.l.forEach((l,j)=>gl.vertexAttribPointer(l,4,gl.FLOAT,false,F*4,s*F*4+j*16));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);}
  gl.depthMask(true);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);}
 function clear(){used=0;}
 // 1コマだけ出す物（飛んでいる弾）を足す前に覚え、描いたあとに取り消す
 let mk=null;function mark(){mk=[head,used];}function pop(){if(!mk)return;let n=(head-mk[0]+N)%N;head=mk[0];used=Math.max(0,used-n);mk=null;}
 // ---- 道具 ----
 const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix3=(...q)=>[0,1,2].map(i=>q.reduce((s,[v,k])=>s+v[i]*k,0)),cone=(d,w)=>nrm([d[0]+rr(-w,w),d[1]+rr(-w,w),d[2]+rr(-w,w)]);
 const mul=(v,k)=>v.map(x=>x*k),plus=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),UP=[0,1,0],rep=(n,f)=>{n=Math.max(1,Math.round(n*Q));for(let i=0;i<n;i++)f(i,n);},pf=()=>Math.floor(R()*6),wsp=()=>6+Math.floor(R()*2);
 const SAND=[.8,.64,.44],DIRT=[.45,.34,.23],GREY=[.6,.56,.5],FIRE=[1,.68,.36],BLUE=[.38,.68,1];
 const glow=(t,p,s,l,c,a=1)=>add({k:1,tl:15,p,t,s,e:s*1.15,l,c,a,fi:.01});
 const gglow=(t,p,gy,s,l,c,a=.7)=>{const h=p[1]-gy;if(h<s)add({k:1,m:2,tl:15,p:[p[0],gy+.05,p[2]],v:UP,t,s,l,c,a:a*(1-h/s),fi:.01});};
 const jet=(t,p,d,w,st,l,c,a=1)=>add({k:1,m:3,tl:8+(R()<.5?0:1),p,v:d,t,s:w*.7,e:w,st,l,c,a,fi:.01});
 const spark=(t,p,d,n,w,v0,v1,o={})=>rep(n,()=>add(Object.assign({k:2,m:1,p,v:mul(cone(d,w),rr(v0,v1)),t,dr:2.2,g:9.8,s:.022,st:.022,l:rr(.2,.7),c:[1,.72,.32],fi:.01},o)));
 const chunk=(t,p,d,n,w,v0,v1,s0,s1,o={})=>rep(n,()=>add(Object.assign({k:3,tl:11+(R()<.5?0:1),p,v:mul(cone(d,w),rr(v0,v1)),t,dr:.35,g:9.8,s:rr(s0,s1),rv:rr(-14,14),l:rr(1.2,2.4),c:[.2,.18,.16],fi:.01},o)));
 // 放電：a から b までの折れ線。w＝曲がる幅。青い光と白い芯の2本を重ねる
 const arc=(t,a,b,w,l,S,k=1)=>{const n=6,e=plus(b,a,-1);let p=a;for(let i=1;i<=n;i++){const f=i/n,q=i<n?plus(plus(a,e,f),cone([0,0,0],1),w*Math.sin(f*3.14)*rr(.5,1.1)):b,v=plus(q,p,-1),L=Math.hypot(...v)||.01;for(const[s,c,al]of[[.1*S,[.36,.6,1],.55],[.024*S,[.9,.95,1],1.5]])add({k:8,m:3,p,v,t,s,st:L*1.04/s,l,c,a:al*k,fi:.01});p=q;}};
 // 地面をはう砂ぼこりの輪
 const ring=(t,p,gy,S,n,o={})=>{const a0=R()*6;rep(n,(i,m)=>{const a=a0+i/m*6.283+rr(-.2,.2),c=Math.cos(a),s=Math.sin(a);add(Object.assign({tl:pf(),p:[p[0]+c*S*.5,gy+.12*S,p[2]+s*S*.5],v:[c*rr(5,9)*S,rr(.3,1.2),s*rr(5,9)*S],t,dr:3.2,g:-.12,s:.35*S,e:rr(1.3,2.2)*S,l:rr(2.2,4),c:SAND,a:.7,gy,rv:rr(-.6,.6),fi:.06},o));});add({m:2,tl:14,p:[p[0],gy+.06,p[2]],v:UP,t,s:.6*S,e:5*S,l:.32,c:SAND,a:.35,gp:1.6});};
 /* ---- 実体弾（大砲・機関砲・機関銃・迫撃砲）の強い見せ方 ---- 作者の指示 2027-01-01「レール砲以外の砲塔で実体弾を撃ち出すエフェクトを強化する。また、命中した時の演出も派手にする」 */
 // 空気を押しのける輪。n の向きを軸に広がる
 const shock=(t,p,n,S,l=.16,a=.55,c=[1,.93,.82])=>{add({m:2,tl:14,p,v:n,t,s:.3*S,e:2.6*S,l,c,a:a*.5,gp:2.2});};
 // 火の玉：明るい橙から黒い煙へ冷める
 const fire=(t,p,d,n,w,v0,v1,S,o={})=>rep(n,()=>add(Object.assign({tl:pf(),p:plus(p,cone([0,0,0],1),.12*S),v:mul(cone(d,w),rr(v0,v1)*S),t:t+rr(0,.03),dr:5,g:-1.4,s:.34*S,e:rr(1,1.7)*S,l:rr(.8,1.5),c:[.17,.15,.14],a:1,h:2.4,co:4.6,rv:rr(-2,2)},o)));
 // 燃えながら飛ぶかけら。通る道を先に計算して、煙を置いておく（毎コマの計算をしないため）
 const streak=(t,p,d,n,w,v0,v1,S,gy,o={})=>rep(n,()=>{const v=mul(cone(d,w),rr(v0,v1)),k=.5,g=9.8,L=rr(.8,1.5),at=x=>{const e=(1-Math.exp(-k*x))/k;return[p[0]+v[0]*e,p[1]+v[1]*e-g*(x-e)/k,p[2]+v[2]*e];};
   add({k:2,m:1,p,v,t,dr:k,g,s:.05*S,st:.022,l:L,c:[1,.66,.26],a:1.5,fi:.01});add({k:1,m:1,tl:15,p,v,t,dr:k,g,s:.2*S,st:.01,l:L*.8,c:[1,.55,.2],a:.8,fi:.01});
   const m=Math.max(3,Math.round(8*Math.min(1,Q*1.3)));for(let i=1;i<=m;i++){const x=L*.85*i/m,q=at(x);if(q[1]<gy)break;add(Object.assign({tl:pf(),p:q,v:mul(v,.05),t:t+x,dr:2,g:-.25,s:.1*S,e:rr(.32,.55)*S,l:rr(.8,1.5)*(1.2-.5*i/m),c:[.34,.31,.28],a:.62*(1-.5*i/m),h:1.3,co:11,gy,rv:rr(-1,1)},o));}});
 // 舞う火の粉
 const ember=(t,p,n,S)=>rep(n,()=>add({k:2,m:1,p:plus(p,cone([0,0,0],1),.5*S),v:plus(mul(cone([0,0,0],1),rr(1,5)*S),UP,rr(1,4)),t:t+rr(0,.15),dr:1.6,g:rr(.5,2.5),s:rr(.018,.032)*S,st:.03,l:rr(1,2.2),c:[1,.55,.18],a:1.3,fi:.01}));
 // 撃った風で、砲の前の地面から左右へ砂が走る
 const wash=(t,p,d,S,gy,n)=>{const h=p[1]-gy,k=clamp(1.2-h/(6*S),0,1);if(k<.08)return;const f=nrm([d[0],0,d[2]]),sd=[-f[2],0,f[0]];rep(n*k,()=>{const x=rr(.6,6)*S,q=R()<.5?-1:1;add({tl:pf(),p:[p[0]+f[0]*x,gy+.12*S,p[2]+f[2]*x],v:plus(mul(sd,q*rr(3,9)*S),plus(mul(f,rr(1,5)*S),UP,rr(.4,1.8))),t:t+.02+x*.006,dr:2.8,g:-.1,s:.35*S,e:rr(1.2,2.2)*S,l:rr(1.8,3.6),c:SAND,a:.62*k,gy,rv:rr(-.7,.7),fi:.05});});};
 const XM={
  he(t,p,d,S,gy){glow(t,plus(p,d,1.5*S),4.6*S,.13,[1,.58,.22],.8);glow(t+.05,plus(p,d,2*S),3*S,.24,[1,.42,.12],.55);jet(t,p,d,.62*S,7.5,.07,[1,.84,.55]);jet(t+.02,plus(p,d,.6*S),d,1.7*S,3.1,.15,[1,.44,.12],.95);
   fire(t,plus(p,d,.9*S),d,12,.3,10,42,S,{gy,dr:7.5});shock(t,plus(p,d,.5*S),d,1.25*S,.2);shock(t+.025,plus(p,d,2.2*S),d,.8*S,.16,.4);spark(t,p,d,30,.34,26,95,{l:.6,s:.03*S,st:.02,dr:2.4});spark(t,p,d,12,.8,6,22,{l:.9,s:.02*S,dr:1});ember(t+.05,plus(p,d,2*S),10,S);wash(t,p,d,S,gy,16);},
  ac(t,p,d,S,gy){glow(t,plus(p,d,.9*S),2.9*S,.07,[1,.6,.24],.7);jet(t,p,d,.34*S,7.5,.05,[1,.84,.55]);jet(t+.012,plus(p,d,.3*S),d,.8*S,3,.075,[1,.46,.14],.9);for(const q of[-1,1])jet(t,p,nrm(plus(d,mul(nrm(crs(d,UP)),q),.9)),.28*S,2.6,.05,FIRE,.8);
   fire(t,plus(p,d,.4*S),d,3,.25,8,26,.6*S,{gy,dr:8,l:.5});shock(t,plus(p,d,.3*S),d,.55*S,.1,.4);spark(t,p,d,8,.25,24,70,{l:.3,s:.022,st:.02});},
  mg(t,p,d,S){const f=rr(.8,1.3);glow(t,plus(p,d,.35*S),1.5*S*f,.04,[1,.6,.25],.6);jet(t,p,d,.2*S*f,rr(5,8),.035,[1,.82,.5]);if(R()<.5)for(const q of[-1,1])jet(t,p,nrm(plus(d,mul(nrm(crs(d,UP)),q),.8)),.16*S,2.2,.03,FIRE,.7);spark(t,p,d,2,.2,20,55,{l:.2,s:.014});},
  mortar(t,p,d,S,gy){glow(t,plus(p,d,1.2*S),3.4*S,.12,[1,.56,.22],.8);jet(t,p,d,.5*S,6,.09,[1,.82,.5]);jet(t+.02,p,d,1.1*S,3,.14,[1,.44,.12],.9);fire(t,plus(p,d,.5*S),d,8,.22,8,28,.85*S,{gy,dr:6.5});shock(t,plus(p,d,.4*S),d,S,.18);spark(t,p,d,20,.3,14,48,{l:.7,s:.026*S});ember(t+.05,plus(p,d,1.5*S),8,S);ring(t+.02,p,gy,1.2*S,10,{a:.5});}};
 // 命中。g＝地面
 const XH={
  he(t,p,n,S,gy,g){const u=nrm(plus(n,UP,g?0:.35));glow(t,plus(p,n,.6*S),5.6*S,.16,[1,.6,.22],.9);glow(t+.06,plus(p,n,.9*S),3.6*S,.42,[1,.4,.1],.6);gglow(t,p,gy,6*S,.3,[1,.5,.16],.45);add({k:1,tl:13,p:plus(p,n,.3*S),t,s:1.2*S,e:3.4*S,l:.1,c:[1,.86,.6],a:1,gp:2,fi:.01});
   fire(t,plus(p,n,.3*S),u,18,.85,4,17,1.15*S,{gy});fire(t+.07,plus(p,n,.9*S),UP,9,.5,2,8,1.3*S,{gy,dr:3.4,l:rr(1.4,2.2),h:2.1,co:3});shock(t,plus(p,n,.25*S),n,1.9*S,.2,.6);
   streak(t,plus(p,n,.2*S),u,9,.85,11*Math.sqrt(S),27*Math.sqrt(S),S,gy);spark(t,plus(p,n,.1),n,46,1,14,62,{l:1,s:.036*S,st:.024,dr:1.6});ember(t+.08,plus(p,n,.8*S),26,S);},
  ac(t,p,n,S,gy,g){glow(t,plus(p,n,.3*S),2.7*S,.11,[1,.6,.24],.8);add({k:1,tl:13,p:plus(p,n,.12*S),t,s:.5*S,e:1.5*S,l:.07,c:[1,.86,.6],gp:2,fi:.01});fire(t,plus(p,n,.15*S),n,5,.7,3,12,.62*S,{gy,l:.8});shock(t,plus(p,n,.12*S),n,.75*S,.13,.45);
   spark(t,plus(p,n,.05),n,20,.95,12,48,{l:.7,s:.028,st:.024});if(R()<.5)streak(t,plus(p,n,.1),nrm(plus(n,UP,.4)),1.4,.8,9,20,.6*S,gy);ember(t,plus(p,n,.3*S),4,.7*S);},
  mg(t,p,n,S,gy){glow(t,plus(p,n,.1),1.1*S,.055,[1,.66,.28],.8);add({k:1,tl:13,p:plus(p,n,.05),t,s:.2*S,e:.6*S,l:.05,c:[1,.9,.66],fi:.01});spark(t,plus(p,n,.03),n,11,.95,12,42,{l:.55,s:.026,st:.026});fire(t,plus(p,n,.1*S),n,1.4,.5,3,8,.3*S,{gy,l:.45});},
  mortar(t,p,n,S,gy,g){XH.he(t,p,UP,1.05*S,gy,g);ring(t+.03,p,gy,2*S,10,{a:.5});}};
 // 実体弾が通った所に残る、細い煙と空気の筋
 const wake=(t,p,d,k,S)=>{const b=k!=='ac',L=(b?4.2:5)*rr(.8,1.3);/* 進む向きに伸ばした煙を重ねて、切れ目のない筋にする */add({k:4,m:1,tl:pf(),p,v:mul(cone(d,.015),.02),t,dr:0,g:0,s:(b?.13:.06)*S,e:(b?.5:.2)*S,st:L/.02,l:b?rr(.8,1.4):rr(.3,.55),c:b?[2.5,2.1,1.6]:[2.7,2.3,1.8],a:b?.34:.2});};
 // ---- 発射。t時刻 p砲口 d向き S大きさ gy地面の高さ ----
 const MZ={
  he(t,p,d,S,gy){const sd=nrm(crs(d,UP)),up=nrm(crs(sd,d));glow(t,plus(p,d,.6*S),2.6*S,.1,[1,.66,.3],.85);gglow(t,p,gy,5.5*S,.11,[1,.6,.25],.6);
   jet(t,p,d,.8*S,4.2,.075,FIRE);jet(t+.015,plus(p,d,.3*S),d,1.25*S,2.6,.11,[1,.5,.16],.9);add({k:1,tl:10,p:plus(p,d,.25*S),t,s:.9*S,e:1.3*S,l:.06,c:[1,.75,.4],fi:.01});
   for(const q of[-1,1]){const e=nrm(mix3([sd,q],[d,-.22]));jet(t,plus(p,d,-.12*S),e,.5*S,3,.08,FIRE,.95);rep(3,()=>add({tl:pf(),p:plus(p,d,-.12*S),v:mul(cone(e,.25),rr(6,17)*S),t,dr:5.5,g:-.3,s:.18*S,e:rr(.9,1.5)*S,l:rr(1.6,3),c:GREY,a:.8,h:1.1,co:9,gy,rv:rr(-1,1)}));}
   rep(9,()=>add({tl:pf(),p:plus(p,d,rr(0,.5)*S),v:mul(cone(d,.22),rr(8,36)*S),t:t+rr(0,.02),dr:8.5,g:-.8,s:.32*S,e:rr(1,1.6)*S,l:rr(.9,1.7),c:[.44,.39,.34],a:1,h:1.6,co:7.5,gy,rv:rr(-2,2)}));
   rep(16,i=>add({tl:pf(),p:plus(p,d,rr(.1,1)*S),v:mul(cone(d,.34),rr(2,21)*S),t:t+.02,dr:4.6,g:-.35,s:.42*S,e:rr(1.4,2.4)*S,l:rr(2.6,5),c:[.7,.65,.58],a:.8,h:.6,co:12,gy,rv:rr(-.8,.8),fi:.05}));
   spark(t,p,d,14,.28,22,70,{l:.35,s:.018*S,dr:3});ring(t+.02,plus(p,d,.8*S),gy,S*Math.max(.25,1-(p[1]-gy)/(6*S)),11);
   rep(6,i=>add({tl:wsp(),p,v:[d[0]*.6,rr(.3,.7),d[2]*.6],t:t+.25+i*.17,dr:1,g:-.5,s:.1*S,e:rr(.45,.85)*S,l:rr(1.4,2.6),c:[.76,.74,.7],a:.7,gy,fi:.15}));},
  ac(t,p,d,S,gy){glow(t,plus(p,d,.3*S),1.7*S,.06,[1,.68,.32],.75);gglow(t,p,gy,3.4*S,.06,[1,.6,.25],.4);jet(t,p,d,.42*S,4.6,.05,FIRE);add({k:1,tl:10,p:plus(p,d,.15*S),t,s:.6*S,l:.045,c:[1,.75,.4],fi:.01});
   rep(4,()=>add({tl:pf(),p:plus(p,d,.1*S),v:mul(cone(d,.24),rr(2,17)*S),t,dr:7,g:-.4,s:.13*S,e:rr(.5,1)*S,l:rr(1,2.2),c:GREY,a:.75,h:1.2,co:14,gy,rv:rr(-2,2)}));spark(t,p,d,4,.2,20,50,{l:.22,s:.014});if(R()<.7)ring(t,p,gy,.5*S,3,{a:.2});},
  mg(t,p,d,S,gy){const f=rr(.7,1.25);glow(t,plus(p,d,.12*S),.95*S*f,.035,[1,.7,.34],.7);gglow(t,p,gy,2*S,.035,[1,.6,.25],.3);jet(t,p,d,.24*S*f,rr(3,5.4),.032,FIRE);add({k:1,tl:10,p:plus(p,d,.08*S),t,s:.34*S*f,l:.03,c:[1,.78,.42],fi:.01});
   add({tl:pf(),p:plus(p,d,.1*S),v:mul(cone(d,.2),rr(3,11)*S),t,dr:6,g:-.5,s:.07*S,e:rr(.35,.65)*S,l:rr(.8,1.6),c:[.72,.69,.64],a:.5,gy,rv:rr(-2,2)});},
  mortar(t,p,d,S,gy){glow(t,plus(p,d,.3*S),1.9*S,.08,[1,.62,.28],.8);gglow(t,p,gy,3.6*S,.09,[1,.6,.25],.5);jet(t,p,d,.6*S,2.8,.075,FIRE);
   rep(6,()=>add({tl:pf(),p,v:mul(cone(d,.2),rr(6,20)*S),t,dr:6.5,g:-.6,s:.22*S,e:rr(.8,1.2)*S,l:rr(.6,1.1),c:[.5,.46,.4],a:.75,h:1.2,co:9,gy,rv:rr(-1.5,1.5)}));
   rep(9,()=>add({tl:pf(),p:plus(p,d,.2*S),v:mul(cone(d,.28),rr(2,12)*S),t:t+.02,dr:3.4,g:-.3,s:.32*S,e:rr(1.1,1.9)*S,l:rr(2.8,5),c:[.74,.7,.64],a:.8,gy,rv:rr(-.7,.7),fi:.05}));
   spark(t,p,d,8,.3,10,30,{l:.4});ring(t,p,gy,.8*S,10);rep(5,i=>add({tl:wsp(),p,v:mul(d,.8),t:t+.2+i*.2,dr:1,g:-.5,s:.12*S,e:.6*S,l:1.5,c:[.75,.73,.7],a:.32,gy,fi:.15}));},
  missile(t,p,d,S,gy,back){const b=mul(d,-1),q=back||p;glow(t,q,2.3*S,.16,[1,.62,.28],.8);gglow(t,q,gy,4.5*S,.16,[1,.6,.25],.5);jet(t,q,b,.7*S,3.6,.16,FIRE);jet(t+.05,q,b,.55*S,3.2,.18,[1,.55,.2],.9);
   rep(9,()=>add({tl:pf(),p:q,v:mul(cone(b,.2),rr(9,30)*S),t:t+rr(0,.12),dr:4.6,g:-.4,s:.28*S,e:rr(1.3,2.1)*S,l:rr(2.4,4.4),c:[.8,.77,.72],a:.9,h:1.2,co:11,gy,rv:rr(-1,1)}));
   rep(6,()=>add({tl:pf(),p,v:mul(cone(d,.3),rr(2,9)*S),t:t+rr(0,.1),dr:3.4,g:-.4,s:.25*S,e:rr(.9,1.6)*S,l:rr(2,3.6),c:[.82,.79,.74],a:.8,gy,rv:rr(-1,1)}));spark(t,q,b,12,.35,12,40,{l:.45});ring(t+.04,plus(q,b,.8*S),gy,.9*S,10);},
  rail(t,p,d,S,gy){const sd=nrm(crs(d,UP)),up=nrm(crs(sd,d));// 溶けた金属の火と、弾を包んでいた覆いの破片。火薬の砲より前へ細長い
   glow(t,plus(p,d,.5*S),2.7*S,.1,[1,.8,.55],.95);glow(t,p,1.2*S,.06,[.85,.93,1],1);gglow(t,p,gy,4*S,.12,[1,.66,.34],.45);jet(t,p,d,.4*S,5.5,.05,[1,.95,.85]);jet(t+.012,p,d,.75*S,4,.11,[1,.62,.26]);jet(t+.03,plus(p,d,.5*S),d,1.15*S,2.6,.15,[1,.46,.16],.85);
   for(let i=0;i<3;i++)arc(t+i*.025,plus(p,d,-rr(.1,1.6)*S),plus(p,plus(mul(d,rr(.2,1)),cone(d,.8),.6),S),.3*S,.05,S);
   for(let i=0;i<4;i++){const a=i*1.571+.6,e=nrm(plus(d,plus(mul(sd,Math.cos(a)),up,Math.sin(a)),.16));add({k:3,m:1,tl:15,p:plus(p,d,.6*S),v:mul(e,rr(48,70)),t,dr:1.6,g:9.8,s:.055*S,st:.007,l:rr(.7,1.2),c:[.34,.33,.33],h:.7,co:2,fi:.01});}
   rep(4,i=>add({m:2,tl:14,p:plus(p,d,.55*S*(i+1)),v:d,t:t+i*.008,s:.16*S,e:(1.35-.18*i)*S,l:.34,c:[.86,.84,.8],a:.4,gp:3}));
   rep(9,()=>add({tl:pf(),p:plus(p,d,rr(0,.8)*S),v:mul(cone(d,.2),rr(8,34)*S),t,dr:7,g:-.7,s:.24*S,e:rr(.9,1.5)*S,l:rr(1,1.9),c:[.5,.47,.44],a:.9,h:1.7,co:6.5,gy,rv:rr(-2,2)}));
   rep(9,()=>add({tl:pf(),p:plus(p,d,rr(.1,1)*S),v:mul(cone(d,.4),rr(2,14)*S),t:t+.03,dr:4.2,g:-.4,s:.3*S,e:rr(1.1,1.9)*S,l:rr(2,3.8),c:[.74,.72,.69],a:.62,gy,rv:rr(-.8,.8),fi:.05}));
   spark(t,p,d,34,.3,24,95,{l:.55,s:.024*S,st:.02,dr:2.4});spark(t,p,d,12,.9,6,20,{l:.8,s:.018,dr:1});ring(t,plus(p,d,S),gy,1.1*S*Math.max(.3,1-(p[1]-gy)/(7*S)),12);},
  laser(t,p,d,S,gy,ln=.34){glow(t,p,.9*S,ln,BLUE,.8);glow(t,p,.3*S,ln,[.9,.96,1],1);gglow(t,p,gy,2.6*S,ln,BLUE,.35);rep(5,()=>add({tl:wsp(),p:plus(p,sideR(d),.2*S),v:[rr(-.4,.4),rr(.3,.8),rr(-.4,.4)],t:t+rr(.1,.45),dr:1,g:-.4,s:.06*S,e:rr(.3,.5)*S,l:rr(.7,1.3),c:[.85,.88,.9],a:.22,gy,fi:.2}));}};
 const sideR=d=>{const s=nrm(crs(d,UP));return R()<.5?s:mul(s,-1);};
 // ---- 着弾。n＝当たった面の向き d＝弾の向き w＝'arm'装甲 'ric'はじかれ 'gnd'地面 ----
 const refl=(d,n)=>{const k=2*(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]);return nrm(d.map((x,i)=>x-k*n[i]));};
 function dirt(t,p,S,gy){ // 地面：土の柱と、横へ広がる砂ぼこり
  rep(9,()=>{const v=cone(UP,.32);add({tl:pf(),p:plus(p,v,.2*S),v:mul(v,rr(7,19)*Math.sqrt(S)),t:t+rr(0,.03),dr:1.5,g:7,s:.3*S,e:rr(1.1,1.9)*S,l:rr(1.5,2.6),c:DIRT,a:1,gy,rv:rr(-1.5,1.5)});});
  rep(8,()=>add({tl:pf(),p:plus(p,UP,.2*S),v:[rr(-3,3)*S,rr(1,5)*S,rr(-3,3)*S],t:t+.04,dr:2.2,g:-.1,s:.5*S,e:rr(1.7,2.8)*S,l:rr(3,5.5),c:SAND,a:.75,gy,rv:rr(-.6,.6),fi:.06}));
  chunk(t,plus(p,UP,.1),UP,16,.55,6*Math.sqrt(S),17*Math.sqrt(S),.03*S+.01,.11*S+.01,{c:[.36,.27,.18],gy,dr:.5});ring(t,p,gy,1.1*S,12);add({k:4,m:2,tl:13,p:[p[0],gy+.04,p[2]],v:UP,t,s:1.8*S,l:7,c:[.24,.18,.13],a:.6});}
 function boom(t,p,n,S,gy,W){ // 火の玉と黒い煙
  glow(t,plus(p,n,.4*S),3.6*S,.13,[1,.68,.32],.95);gglow(t,p,gy,7*S,.16,[1,.6,.25],.6);add({k:1,tl:10,p:plus(p,n,.2*S),t,s:1.3*S,e:2*S,l:.07,c:[1,.8,.5],fi:.01});
  rep(14,()=>add({tl:pf(),p:plus(p,n,rr(.1,.4)*S),v:mul(cone(n,.75),rr(3,15)*S),t:t+rr(0,.03),dr:5.5,g:-1.6,s:.4*S,e:rr(1.2,2)*S,l:rr(1,2),c:[.2,.18,.16],a:1,h:1.8,co:3.6,gy,rv:rr(-2,2)}));
  rep(14,i=>add({tl:pf(),p:plus(p,n,rr(.2,.8)*S),v:plus(mul(cone(n,.8),rr(1.5,6)*S),UP,rr(.5,3)),t:t+.06+i*.02,dr:2.6,g:-1.5,s:.5*S,e:rr(1.6,2.8)*S,l:rr(3,5.5),c:W||[.25,.23,.21],a:.85,h:.55,co:4,gy,rv:rr(-.8,.8),fi:.07}));}
 let NS=0;/* 1＝焦げを貼らない（動く車両には、ゲームの傷みの跡が付く） */const scar=(t,p,n,S,T=1.2)=>{if(NS)return;add({k:4,m:2,tl:13,p:plus(p,n,.05),v:n,t,s:S,l:7,c:[.09,.08,.075],a:.85});add({k:5,m:2,tl:13,p:plus(p,n,.07),v:n,t,s:S*.42,l:3,h:T,co:.9});};
 const HT={
  he(t,p,n,d,S,gy,w){if(w==='gnd'){boom(t,p,UP,.8*S,gy,[.36,.3,.24]);dirt(t,p,1.25*S,gy);return;}if(w==='ric'){RIC(t,p,n,d,S,gy);return;}
   scar(t,p,n,.8*S);boom(t,p,n,S,gy);spark(t,plus(p,n,.1),n,42,.95,8,38,{l:.8,s:.026,dr:1.6});spark(t,plus(p,n,.1),n,12,1.2,3,12,{l:1.3,s:.02,dr:.8});chunk(t,plus(p,n,.15),n,12,.9,5,15,.03*S,.1*S,{gy,h:.8,co:1.2});ring(t+.04,p,gy,1.2*S,11,{a:.34});},
  mortar(t,p,n,d,S,gy,w){if(w==='gnd'){boom(t,p,UP,.9*S,gy,[.36,.3,.24]);dirt(t,p,1.6*S,gy);return;}scar(t,p,n,.9*S);boom(t,p,UP,1.15*S,gy);spark(t,plus(p,UP,.1),UP,40,1.3,7,30,{l:.8,s:.026,dr:1.6});chunk(t,plus(p,UP,.15),UP,14,1.2,5,15,.03*S,.1*S,{gy,h:.8,co:1.2});ring(t+.04,p,gy,1.7*S,14);},
  missile(t,p,n,d,S,gy,w){const g=w==='gnd';if(!g)scar(t,p,n,1.1*S,1.4);boom(t,p,g?UP:n,1.35*S,gy);boom(t+.09,plus(p,g?UP:n,.9*S),UP,.8*S,gy);if(g)dirt(t,p,1.4*S,gy);else ring(t+.04,p,gy,1.6*S,14);spark(t,plus(p,n,.15),g?UP:n,46,1.1,9,42,{l:.9,s:.028,dr:1.5});chunk(t,plus(p,n,.2),g?UP:n,16,1,6,18,.04*S,.12*S,{gy,h:.9,co:1.1});},
  ac(t,p,n,d,S,gy,w){if(w==='gnd'){dirt(t,p,.42*S,gy);glow(t,p,.8*S,.06,FIRE,.7);return;}if(w==='ric'){RIC(t,p,n,d,.6*S,gy);return;}
   glow(t,plus(p,n,.15),1.5*S,.09,[1,.7,.34],.9);add({k:1,tl:10,p:plus(p,n,.1),t,s:.6*S,e:.85*S,l:.055,c:[1,.8,.5],fi:.01});scar(t,p,n,.3*S,1.1);
   rep(4,()=>add({tl:pf(),p:plus(p,n,.1),v:mul(cone(n,.6),rr(2,8)*S),t,dr:4.5,g:-.6,s:.16*S,e:rr(.55,1)*S,l:rr(1.2,2.6),c:[.38,.35,.32],a:.9,h:1.4,co:7,gy,rv:rr(-1.5,1.5)}));spark(t,plus(p,n,.05),n,16,.9,7,32,{l:.6,s:.02});chunk(t,plus(p,n,.1),n,4,.9,4,11,.02,.045,{gy,h:.9,co:1.2});},
  mg(t,p,n,d,S,gy,w){if(w==='gnd'){rep(4,()=>{const v=cone(UP,.2);add({tl:pf(),p,v:mul(v,rr(3,7)),t,dr:3,g:4,s:.07,e:rr(.3,.5),l:rr(.5,1),c:SAND,a:.65,gy});});chunk(t,plus(p,UP,.05),UP,3,.5,3,7,.012,.03,{c:[.4,.3,.2],gy});return;}
   const v=w==='ric'?refl(d,n):n;glow(t,plus(p,n,.06),.55*S,.05,[1,.75,.4],.9);spark(t,plus(p,n,.03),v,w==='ric'?9:7,w==='ric'?.3:.9,8,w==='ric'?45:26,{l:.4,s:.014});scar(t,p,n,.11*S,.9);add({tl:pf(),p:plus(p,n,.05),v:mul(cone(n,.5),rr(1,3)),t,dr:4,g:-.3,s:.05,e:rr(.25,.45)*S,l:rr(.7,1.4),c:[.62,.58,.53],a:.7,gy});},
  rail(t,p,n,d,S,gy,w){if(w==='gnd'){dirt(t,p,.9*S,gy);glow(t,p,2.2*S,.09,[1,.8,.5],.9);spark(t,p,nrm(plus(UP,d,.6)),26,.6,12,42,{l:.8,s:.026});return;}if(w==='ric'){RIC(t,p,n,d,S,gy);return;}
   // 火薬の爆発はない。白い光と、手前へ噴き返す溶けた金属
   glow(t,plus(p,n,.3),3.2*S,.1,[1,.88,.68],1);glow(t,plus(p,n,.2),1.2*S,.26,[1,.74,.4],.9);gglow(t,p,gy,3.6*S,.12,[1,.66,.34],.35);jet(t,p,n,.55*S,5.5,.11,[1,.8,.5]);jet(t+.03,p,nrm(plus(n,UP,.3)),.4*S,6,.15,[1,.5,.2],.9);scar(t,p,n,.5*S,1.9);
   add({m:2,tl:14,p:plus(p,n,.15),v:n,t,s:.3*S,e:3.2*S,l:.22,c:[.95,.9,.82],a:.5,gp:3});spark(t,plus(p,n,.1),n,78,.75,14,64,{l:1,s:.036,dr:1.5,c:[1,.78,.42]});spark(t,plus(p,n,.1),n,16,1.2,3,12,{l:1.5,s:.022,dr:.7});chunk(t,plus(p,n,.15),n,11,.7,6,18,.03,.085,{gy,h:1.3,co:.9});
   for(let i=0;i<3;i++)arc(t+.03+i*.07,p,plus(p,plus(mul(n,.4),cone(n,1.2)),S),.35*S,.05,S,.8);
   rep(11,()=>add({tl:pf(),p:plus(p,n,.2),v:mul(cone(n,.55),rr(2,16)*S),t,dr:4.4,g:-.8,s:.28*S,e:rr(1.1,1.9)*S,l:rr(1.6,3.6),c:[.46,.44,.43],a:.9,h:1.7,co:6,gy,rv:rr(-1,1)}));},
  // 突き抜けて、反対の面から出る。p＝出た所
  railo(t,p,d,S,gy){t+=.02;glow(t,plus(p,d,.3),2.4*S,.1,[1,.76,.44],.95);jet(t,p,d,.42*S,8,.1,[1,.86,.6]);jet(t+.02,p,d,.8*S,3.6,.16,[1,.48,.18],.9);spark(t,plus(p,d,.1),d,56,.42,18,72,{l:.9,s:.034,dr:1.5});chunk(t,plus(p,d,.15),d,14,.45,9,28,.03,.1,{gy,h:1.2,co:1});
   rep(9,()=>add({tl:pf(),p:plus(p,d,.2),v:mul(cone(d,.35),rr(4,22)*S),t,dr:4.6,g:-.7,s:.26*S,e:rr(1,1.8)*S,l:rr(1.4,3),c:[.4,.38,.36],a:.9,h:1.5,co:6,gy,rv:rr(-1,1)}));},
  laser(t,p,n,d,S,gy,w,ln=.34){glow(t,plus(p,n,.08),1.1*S,ln,[.6,.82,1],.8);glow(t,plus(p,n,.06),.4*S,ln+.05,[1,.96,.86],1);if(w==='gnd'){spark(t,p,UP,14,.6,3,10,{l:.8,s:.016});rep(6,()=>add({tl:wsp(),p,v:mul(cone(UP,.3),rr(.6,2)),t:t+rr(0,ln),dr:1.5,g:-.8,s:.1,e:rr(.5,.9),l:rr(1,2),c:[.62,.56,.48],a:.45,gy}));add({k:5,m:2,tl:13,p:[p[0],gy+.05,p[2]],v:UP,t,s:.35,l:3,h:1.5,co:1});return;}
   scar(t,p,n,.42*S,1.9);rep(26,()=>add({k:2,m:1,p:plus(p,n,.05),v:mul(cone(plus(n,UP,.2),.8),rr(2,11)),t:t+rr(0,ln),dr:.9,g:9.8,s:.018,st:.03,l:rr(.4,1.1),c:[1,.76,.4],fi:.01,gy}));
   rep(7,()=>add({tl:wsp(),p:plus(p,n,.08),v:plus(mul(cone(n,.4),rr(.5,2)),UP,.6),t:t+rr(.03,ln+.3),dr:1.6,g:-1,s:.09*S,e:rr(.55,1)*S,l:rr(1.6,3.2),c:[.6,.6,.6],a:.75,gy,rv:rr(-1,1)}));}};
 function RIC(t,p,n,d,S,gy,bl){const r=refl(d,n);glow(t,plus(p,n,.15),1.6*S,.08,bl?BLUE:[1,.8,.45],.9);add({k:1,tl:10,p:plus(p,n,.1),t,s:.7*S,l:.055,c:[1,.86,.6],fi:.01});spark(t,plus(p,n,.06),r,34,.22,18,66,{l:.75,s:.024,dr:1.5});spark(t,plus(p,n,.06),n,10,1,5,18,{l:.5});
  add({k:2,m:1,p:plus(p,n,.1),v:mul(cone(r,.06),150),t,dr:.2,g:9.8,s:.07*S,st:.02,l:.6,c:[1,.7,.35],a:1.2});rep(3,()=>add({tl:pf(),p:plus(p,n,.1),v:mul(cone(r,.3),rr(2,9)*S),t,dr:4.5,g:-.4,s:.14*S,e:rr(.5,.8)*S,l:rr(.6,1.1),c:GREY,a:.42,gy,rv:rr(-1,1)}));scar(t,p,n,.28*S,.9);}
 for(const k in XM){const a=MZ[k],b=HT[k];MZ[k]=(t,p,d,S,gy,x)=>{a(t,p,d,S,gy,x);XM[k](t,p,d,S,gy);};
  HT[k]=(t,p,n,d,S,gy,w,x)=>{b(t,p,n,d,S,gy,w,x);const g=w==='gnd';if(w==='ric'){if(k!=='mg'){const r=refl(d,n),z=k==='ac'?.6*S:S;shock(t,plus(p,n,.15*S),n,1.1*z,.15,.5);glow(t,plus(p,n,.3*S),3*z,.1,[1,.72,.36],.7);spark(t,plus(p,n,.06),r,26,.35,24,85,{l:.8,s:.032*z,st:.024});}return;}
   if(g&&k==='mg'){glow(t,plus(p,UP,.1),.7*S,.05,[1,.7,.32],.6);spark(t,plus(p,UP,.05),UP,4,.7,6,20,{l:.4,s:.018});rep(3,()=>add({tl:pf(),p,v:mul(cone(UP,.14),rr(5,10)),t,dr:2.6,g:5,s:.1*S,e:rr(.4,.7)*S,l:rr(.7,1.2),c:SAND,a:.8,gy}));return;}const z=S*{he:1.3,ac:1.65,mg:1.7,mortar:1.15}[k]*(g?.75:1);XH[k](t,g?p:plus(p,n,.12*z),g?UP:n,z,gy,g);};}
 /* レールの弾・レーザーの光の筋。a から b まで */
 function beam(t,a,b,kind,S,ln=.34,gy=null){const e=b.map((x,i)=>x-a[i]),l=Math.hypot(...e),d=mul(e,1/l);
  if(kind==='laser'){beamQ(t,a,d,l,.16*S,ln,BLUE,.75);beamQ(t,a,d,l,.05*S,ln,[.9,.97,1],1.3);}else{
   // 赤く焼けた弾体。本当の速さだと数コマで着くので、近い相手でも見えるように .05 秒はかけて飛ばす
   const T=Math.max(.05,l/2500),v=mul(d,l/T),q={v,t,dr:0,g:0,l:T,fi:.01};add({k:2,m:1,p:a,...q,s:.13*S,st:Math.min(.016,8*T/l),c:[1,.74,.4],a:1.7});add({k:2,m:1,p:a,...q,s:.05*S,st:Math.min(.006,3.5*T/l),c:[1,.97,.9],a:2});add({k:1,tl:15,p:a,...q,s:1.1*S,c:[1,.7,.38],a:.95});
   // 裂かれた空気：すぐ消える細い筋と、広がる輪。下の地面からは砂が舞う
   const m=Math.min(l,120);rep(34,i=>{const x=Math.pow(R(),1.3)*m;add({tl:wsp(),p:plus(plus(a,d,x),cone(d,1),.08),v:mul(cone(d,1),rr(.4,1.6)),t:t+T*x/l,dr:2.5,g:-.1,s:.06*S,e:rr(.3,.6)*S,l:rr(.35,.9),c:[.86,.85,.83],a:.32});});
   for(let x=3*S,i=0;x<m&&i<7;i++,x*=1.7)add({m:2,tl:14,p:plus(a,d,x),v:d,t:t+T*x/l,s:.1*S,e:rr(.8,1.2)*S,l:.3,c:[.9,.89,.87],a:.3,gp:2.5});
   if(gy!=null)rep(12,()=>{const x=rr(2,m),p=plus(a,d,x);if(p[1]-gy<5)add({tl:pf(),p:[p[0]+rr(-.6,.6),gy+.1,p[2]+rr(-.6,.6)],v:[rr(-2,2),rr(1,3.5),rr(-2,2)],t:t+T*x/l,dr:2.6,g:.4,s:.3*S,e:rr(1,1.9)*S,l:rr(1,2.2),c:SAND,a:.5*(1-(p[1]-gy)/5),gy,rv:rr(-1,1),fi:.05});});}}
 const beamQ=(t,a,d,l,w,lf,c,al)=>{add({k:8,m:3,p:a,v:d,t,s:w,st:l/w,l:lf,c,a:al,fi:.01});};
 return{T:{add,rep,spark,chunk,glow,gglow,ring,cone,mul,plus,crs,nrm,rr,pf,arc,jet,SAND,shock,fire,streak,ember}/* 近接（js/melee-fx.js）と壊れる演出（js/break-fx.js）が使う道具 */,init,mark,pop,wake,add,draw,clear,MZ,HT,beam,SAND,set ns(v){NS=v;},set bv(v){BV=v;},get N(){return N;},get n(){return used;},set q(v){Q=v;},get q(){return Q;},get live(){return live;},at:()=>AT};})();
/* ---------- ゲームとのつなぎ ---------- */
{let ok=0,T=0,last=0,ld=0;/* 生まれる時刻は、次に描く時刻の少し前にする（コマ数が少なくても、撃った瞬間の光が見えるように） */const B=()=>T+ld*.8;let O=[0,0,0];let VK=1;const N=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},K=k=>ok>0&&!!GFX.MZ[k];
 // 弾の威力から、見せる大きさを決める
 const SZ={he:[60,1,.4],ac:[12,1,.3],mg:[5,1,.35],mortar:[50,.8,.4],missile:[80,.9,.4],rail:[70,1,.4],laser:[10,1,.35]},sz=(W,h)=>{const q=SZ[W.k];return clamp(q[1]*Math.pow(W.d/q[0],q[2]),.55,2)*(/he|mortar|missile|rail/.test(W.k)?h?1.6:1.35:W.k==='laser'?1:1.25)*VK;};/* h＝着弾。ふだんの視点（20〜50m 離れる）で見える大きさにする */
 // 炎・爆風・煙の控えめさ（作者の指示 2027-01-02「砲撃の爆風エフェクトが大きすぎるので控えめにして」）。[発射, 着弾] の倍率。弾の筋は sz のまま。遠くで大きくして見せるのも far 倍まで
 const CUT=GF.cut={he:[.65,.55],mortar:[.65,.55],missile:[.7,.55],ac:[.8,.7],mg:[.9,.85],rail:[.8,.7],laser:[1,1],far:1.5},zb=(W,h)=>sz(W,h)*CUT[W.k][h?1:0]*Math.min(1,CUT.far/VK);
 // 粒の位置は、近くの基準からの差で持つ（遠い土地でも細かく動く）。粒が1つもないときに、基準と時計を戻す
 const base=p=>{if(!GFX.n){O=[Math.round(p[0]),Math.round(p[1]),Math.round(p[2])];T=0;}},L=p=>[p[0]-O[0],p[1]-O[1],p[2]-O[2]];
 let E=[0,0,0];/* 目の場所（荒野の座標） */const far=p=>Math.hypot(p[0]-E[0],p[1]-E[1],p[2]-E[2]);
 // 遠いほど、粒が多いほど、出す数を減らす。false＝遠すぎて見えないので出さない
 const set=(p,ns)=>{base(p);const d=far(p);if(d>1500)return false;const u=GFX.live/1500;GFX.q=clamp(80/Math.max(d,1),.25,1)*clamp(1.25-u*1.15,.25,1);VK=clamp(Math.pow(d/35,.65),1,2.4);/* 遠くは、少ない粒を大きく出して見せる */GFX.ns=ns;return true;};
 const gy=p=>groundH(p[0],p[2])-O[1];
 GF.on=()=>ok>0;GF.clear=()=>{RL=[];if(ok>0)GFX.clear();};
 GF.muz=(W,p,d)=>{if(!K(W.k))return false;if(!set(p,0))return true;if(W.k==='mg'&&GFX.q<.4&&Math.random()<.5)return true;const S=zb(W),q=L(p);GFX.MZ[W.k](B(),q,d,S,gy(p),W.k==='laser'?.2:q.map((v,i)=>v-d[i]*1.5*S));return true;};
 GF.beam=(W,a,b)=>{if(!K(W.k))return false;if(set(a,0))GFX.beam(B(),L(a),L(b),W.k,sz(W),.2,gy(a));return true;};
 GF.trail=(s,dt)=>{if(!K('missile'))return false;const v=Math.hypot(s.vx,s.vy,s.vz)||1,p=[s.x,s.y,s.z];if(!set(p,0))return true;const d=[s.vx/v,s.vy/v,s.vz/v],S=sz(s.W),st=1.5/GFX.q,q=L(p),r=()=>(Math.random()-.5)*1.4;s.gt=(s.gt||0)+v*dt;for(let n=0;s.gt>st&&n<12;n++){s.gt-=st;const b=s.gt+.7;GFX.add({tl:Math.floor(Math.random()*6),p:q.map((x,j)=>x-d[j]*b),v:d.map(x=>-x*6+r()),t:B(),dr:3,g:-.1,s:.13*S*1.1,e:(.6+.35*Math.random())*S,l:1.4+Math.random(),c:[.82,.79,.74],a:.5,h:1.2,co:16,gy:gy(p),rv:r()});}return true;};
 // 相手に当たった。当たった箱は履帯まで含む大きめの箱なので、車体の箱まで進めてから出す
 const face=(h,V)=>{let p=h.p,d=null,n=null;
  if(h.pl&&h.dl&&h.TS){let q=h.pl.slice(),ax=h.ax;const e=h.dl;if(V&&V.L&&V.W&&q[1]>V.cl){const lo=[-V.L/2,V.cl,-V.W/2],hi=[V.L/2,V.H,V.W/2];let a=0,b=4,x=-1,o=1;for(let i=0;i<3&&o;i++){if(Math.abs(e[i])<1e-6){if(q[i]<lo[i]||q[i]>hi[i])o=0;continue;}let u=(lo[i]-q[i])/e[i],v=(hi[i]-q[i])/e[i];if(u>v)[u,v]=[v,u];if(u>a){a=u;x=i;}b=Math.min(b,v);if(a>b)o=0;}if(o){q=q.map((v,i)=>v+e[i]*a);if(x>=0)ax=x;}}
   const m=[0,0,0];m[ax]=e[ax]>0?-1:1;q=q.map((v,i)=>v+m[i]*.12);const c=cbToW(h.TS,q),w=v=>N(cbToW(h.TS,q.map((x,i)=>x+v[i])).map((x,i)=>x-c[i]));p=c;n=w(m);d=w(e);}return[p,n,d];};
 GF.hit=(s,h,ric)=>{const k=s.W.k;if(!K(k))return false;if(!set(h.p,1))return true;let[p,n,d]=face(h,s.to);if(!n){d=N([s.vx||0,s.vy||-.01,s.vz||0]);n=d.map(v=>-v);}
  GFX.HT[k](B(),L(p),n,d,zb(s.W,1),gy(p),ric&&!/laser|mortar|missile/.test(k)?'ric':'arm',.2);if(h.out&&!ric){const q=h.out.p;GFX.HT.railo(B(),L(q),d,zb(s.W,1),gy(q));}return true;};
 // 近接（js/melee-fx.js）：f(時刻, 場所, 面の向き, 地面の高さ, 遠さの倍率)。at は面のない所
 GF.eye=()=>E;GF.dt=()=>ld;/* いちばん新しいコマで進んだ秒 */GF.at=(p,ns,f)=>{if(ok<=0)return false;if(set(p,ns))f(B(),L(p),gy(p),VK);return true;};
 GF.mel=(h,V,f)=>{if(ok<=0)return false;if(set(h.p,1)){const[p,n]=face(h,V);f(B(),L(p),n||[0,1,0],gy(p),VK);}return true;};
 // 地面に当たった
 GF.gnd=(s,p)=>{const k=s.W.k;if(!K(k))return false;if(set(p,0)){const y=Math.max(groundH(p[0],p[2]),p[1]-.6);GFX.HT[k](B(),L([p[0],y+.05,p[2]]),[0,1,0],N([s.vx,s.vy,s.vz]),zb(s.W,1),y-O[1],'gnd',.2);}return true;};
 // 岩や壁に当たった
 GF.wall=(s,p)=>{const k=s.W.k;if(!K(k))return false;if(set(p,1)){const d=N([s.vx,s.vy,s.vz]);GFX.HT[k](B(),L(p),d.map(v=>-v),d,zb(s.W,1),gy(p),'arm',.2);}return true;};
 // 飛んでいる弾：毎コマの位置に置き、描いたあとに取り消す
 /* 実体弾の軌跡（作者の指示 2027-01-02「光過ぎて光弾のようになっている。もっと実際のリアルな射撃武器の光跡のように」）。n＝何発に1発が曳光弾か l＝筋の長さm r＝筋の太さm a＝明るさ b＝黒い弾体の長さm（0＝見えない） */
 const TRC=GF.trc={mg:{n:4,l:7,r:.05,a:1.3,b:0},ac:{n:2,l:8,r:.07,a:1.4,b:0},he:{n:1,l:3.6,r:.13,a:1.3,b:3}};
 const fly=s=>{const k=s.W.k;if(!GFX.MZ[k]||k==='rail')return;const v=Math.hypot(s.vx,s.vy,s.vz)||1,d=[s.vx/v,s.vy/v,s.vz/v],w=[s.x,s.y,s.z],D=far(w);if(D>2500)return;base(w);const p=L(w),S=sz(s.W),t=T-.05,A=o=>GFX.add(Object.assign({p,t,l:1,fi:.01},o)),z=Math.max(1,D/55);/* 遠くでも筋が消えない太さ */
  if(k==='mortar'){A({k:3,tl:11,s:.13*z,c:[.16,.15,.14],h:1,co:0});}
  else if(k==='missile'){A({k:3,m:1,tl:15,p:p.map((x,i)=>x+d[i]*.5),v:d.map(x=>x*.02),s:.17*S,st:60,c:[.7,.66,.6]});A({k:1,m:3,tl:8,p:p.map((x,i)=>x-d[i]*.3),v:d.map(x=>-x),s:.34*S,st:3.6,c:[1,.62,.25]});A({k:1,tl:15,p:p.map((x,i)=>x-d[i]*.6),s:.9*S,c:[1,.6,.25],a:.8});}
  else{const o=s.o0||(s.o0=w),go=Math.hypot(w[0]-o[0],w[1]-o[1],w[2]-o[2]),W=s.w||s,q=TRC[k];
   // 曳光弾は何発かに1発だけ。武器ごとに数える
   if(s.tr==null){W._tc=(W._tc==null?Math.floor(Math.random()*q.n):W._tc+1)%q.n;s.tr=W._tc===0;}
   const vv=d.map(x=>x*.02),line=(at,l,r,c,a)=>A({k:2,m:1,p:p.map((x,i)=>x-d[i]*at),v:vv,s:r,st:l*50,c,a}),zz=Math.pow(z,.8),r=q.r*Math.sqrt(S)*zz;
   if(q.b)A({k:3,m:1,tl:15,p:p.map((x,i)=>x+d[i]*q.b*.5),v:vv,s:q.r*1.5*S*zz,st:q.b*50,c:[.17,.15,.13],a:.9});// 砲弾の黒い弾体
   if(s.tr){const l=Math.min(q.l,go);A({k:4,m:1,tl:15,p:p.map((x,i)=>x+d[i]*l*.35),v:vv,s:r*2.6,st:l*1.35*50,c:[1.5,1.12,.8],a:.75});/* 明るい砂の上でも筋が見えるように、下に砂より暗い色を敷く */line(0,l,r,[.86,.68,.5],q.a*.7);line(0,l*.45,r*.5,[1,.9,.76],q.a*.6);}// 弾の底で燃える火（赤みを落とした、くすんだ淡い色）と、目に残る細い筋
   else A({k:4,m:1,tl:5,v:vv,s:r*1.1,st:Math.min(q.l*.6,go)*50,c:[2,1.8,1.5],a:.4});}};// 光らない弾：空気のゆらぎだけが一瞬見える
 /* 撃ったあとのレール砲：赤く焼けたレール・はい回る放電・こぼれる火花・煙。砲と一緒に動くので、放電と赤い光は1コマごとに置き直す（mark と pop の間）。火花と煙は、生まれたら置いていく */
 let RL=[];const RLT=4.2;GF.rail=(V,w,yaw)=>{if(ok<=0)return;RL=RL.filter(r=>r.w!==w);RL.push({V,w,yaw,t:T,e:0,s:w._rs||1});if(RL.length>24)RL.shift();};
 const rlS=V=>V.x!=null?{x:V.x,y:V.y,z:V.z,h:V.h}:cbMeS(),rlP=r=>{const w=r.w,y=r.yaw[w.key]||0,d=w.nrm?w.fwd.map((v,i)=>v*Math.cos(y)-w.zax[i]*Math.sin(y)):rotVec(w.base,y),S=rlS(r.V),o=w._rs;w._rs=r.s;const X=railAx(w,d);w._rs=o;if(X)return X.map(p=>cbToW(S,p));const at=k=>cbToW(S,w.pos.map((v,i)=>v+(i===1&&!w.nrm?0:d[i])*w.reach*k));return[at(.3),at(1)];};
 function rlEmit(){RL=RL.filter(r=>T-r.t<RLT&&T>=r.t-.2&&!r.V.gone);for(const r of RL){const[a,b]=rlP(r),D=far(b);r.D=D;r.a=a;r.b=b;if(D>450)continue;const X=GFX.T,u=T-r.t,k=clamp(70/Math.max(D,1),.2,1),z=clamp(Math.pow(D/35,.5),1,2),sk=Math.min(2.2,Math.sqrt(r.w.sk||1));r.z=z*sk;base(b);const p=L(a),q=L(b),g=gy(b),at=()=>{const f=Math.pow(Math.random(),.6);return p.map((v,i)=>v+(q[i]-v)*f+X.rr(-1,1)*(r.w.rm?Math.min(1,r.w.rm.h):.15*sk));};
   r.e+=ld*k*120*Math.exp(-u/.9);for(let n=0;r.e>=1&&n<12;n++){r.e--;const bl=Math.random()<.3;GFX.add({k:2,m:1,p:at(),v:X.mul(X.cone([0,.5,0],1.1),X.rr(1.5,6.5)),t:B(),dr:.8,g:9.8,s:(bl?.03:.036)*r.z,st:.04,l:X.rr(.35,1),c:bl?[.62,.82,1]:[1,.66,.26],a:1.3,fi:.01});}
   r.m=(r.m||0)+ld*k*9*Math.exp(-u/2);for(let n=0;r.m>=1&&n<3;n++){r.m--;GFX.add({tl:6+Math.floor(Math.random()*2),p:at(),v:[X.rr(-.2,.2),X.rr(.5,1.1),X.rr(-.2,.2)],t:B(),dr:1,g:-.5,s:.1*r.z,e:X.rr(.5,.9)*r.z,l:X.rr(1.2,2.4),c:[.8,.79,.77],a:.42,gy:g,fi:.2});}}}
 function rlDraw(){for(const r of RL){if(!r.a||r.D>450)continue;base(r.b);const X=GFX.T,u=T-r.t,t=T-.05,z=r.z,h=Math.exp(-u/1.5)*Math.min(1,(RLT-u)/.8),eL=L(E),o=X.nrm(X.plus(eL,L(r.b),-1)),hh=clamp(r.w.rm?r.w.rm.h:.2*z,.12,1.2),a=X.plus(L(r.a),o,hh+.15),b=X.plus(L(r.b),o,hh+.15),v=X.plus(b,a,-1),l=Math.hypot(...v)||1,c=[1,.24+.42*h,.05+.3*h*h];
   for(const[w,k]of[[.5,.6],[.16,1]])GFX.add({k:8,m:3,p:a,v,t,s:w*z,st:l/(w*z),l:1,c,a:h*k,fi:.01});GFX.add({k:1,tl:15,p:b,t,s:1*z,l:1,c,a:h*.9,fi:.01});
   if(u<3){const f=Math.floor(u*26);if(r.f!==f){r.f=f;r.A=[];const n=u<.3?5:Math.random()<Math.exp(-u/1.6)*1.3?1+Math.floor(Math.random()*4.5*Math.exp(-u/1.1)):0;/* ときどき途切れて、バチバチと光る */for(let i=0;i<n;i++){const x=Math.random(),y=clamp(x+X.rr(-.35,.35),0,1.06);r.A.push([x,y,X.cone([0,0,0],1),X.cone([0,0,0],1),Math.random()*1e4]);}}
    for(const[x,y,m,n]of r.A){const p=X.plus(X.plus(a,v,x),m,hh*.9),q=X.plus(X.plus(a,v,y),n,hh+.75*z);X.arc(t,p,q,.42*z,1,1.35*z);GFX.add({k:1,tl:15,p,t,s:1*z,l:1,c:[.5,.72,1],a:.75,fi:.01});}}}}
 function start(){ok=-1;const f=gl.getParameter(gl.FRAMEBUFFER_BINDING),v=gl.getParameter(gl.VIEWPORT);try{GFX.init(gl);ok=1;}catch(e){console.warn('砲の見せ方を用意できません',e);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(v[0],v[1],v[2],v[3]);gl.enable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);}
 GF.draw=sky=>{const now=performance.now()/1e3,ar=typeof AR!=='undefined'&&AR.on;ld=clamp(now-last,0,.1)*(ar?AR.pause||AR.st!=='fight'?0:AR.sp:Math.max(0,timeScale));T+=ld;last=now;
  if(!DRIVE.on||THUMBING||CBREC||CB.building)return;if(!ok)start();if(ok<0)return;
  const S=CB.shots.concat(typeof GWT!=='undefined'?GWT.S:[],typeof FWGN!=='undefined'?FWGN.S:[]);
  // 基準からの差のまま、描く位置へ直す行列
  {const c=worldMatrix(),g=[0,1,2].map(i=>eye[i]-c[12+i]);E=[0,1,2].map(j=>c[j*4]*g[0]+c[j*4+1]*g[1]+c[j*4+2]*g[2]);}
  if(RL.length)rlEmit();if(!GFX.n&&!S.length&&!RL.length)return;for(const s of S){const k=s.W.k;if(!/^(he|ac|mortar)$/.test(k))continue;const p=[s.x,s.y,s.z],o=s._wk;s._wk=p;if(!o)continue;/* 前のコマの所から、決めた間をあけて煙を置く */const l=Math.hypot(p[0]-o[0],p[1]-o[1],p[2]-o[2]),D=far(p);if(l<.01||D>350)continue;set(p,0);const st=(k==='ac'?2.6:1.8)/GFX.q,d=[0,1,2].map(i=>(p[i]-o[i])/l),z=sz(s.W);s._wd=(s._wd||0)+l;for(let n=0;s._wd>st&&n<20;n++){s._wd-=st;GFX.wake(B(),L(p.map((v,i)=>v-d[i]*(s._wd+1))),d,k,z);}}
  GFX.mark();for(const s of S)fly(s);if(RL.length)rlDraw();
  const M=M4.mul(M4.tr(0,-VEH.y,0),M4.mul(M4.ry(VEH.h),M4.tr(O[0]-VEH.x,O[1],O[2]-VEH.z))),R=v=>[0,1,2].map(j=>M[j*4]*v[0]+M[j*4+1]*v[1]+M[j*4+2]*v[2]),dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lt=sky.light,ln=landOn();
  GFX.draw({vp:M4.mul(VPm,M),e:R([eye[0]-M[12],eye[1]-M[13],eye[2]-M[14]]),r:R(RT),u:R(UP),wind:[.5,0,-.9],t:T,far:lerp(6000,110,clamp(WX.fk||0,0,1)),sv:[dt(LDC,RT),dt(LDC,UP),-dt(LDC,FW)],sun:lt.map((v,i)=>v*(ln?LAND.sc[i]:.8)),amb:lt.map((v,i)=>v*(ln?LAND.amb[i]:.5))});GFX.pop();};}
