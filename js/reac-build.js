'use strict';
/* ==== ルーメで核融合炉を建造する画面 ==== 作者の決定 2026-12-30「炉の部品は集めてルーメで完全な形に建造できます。」。配置案1「組み上がっていく炉を見る」を作者が選択（決まり/UI_RULES.md の決定の記録）
   ・遺跡の部品（INV.reacP、js/ruin-reac.js）を少しずつ預ける。預けた量は ECO.rcb（t）。そろってお金を払うと、超小型核融合炉（INV.reacS）が1基、積荷に入る
   ・要る量とお金は js/price.js の PX.reac（仮の数）
   ・真ん中の炉は、車両に載せる物と同じ形を、台・容器・発電の胴・放熱の板の4つに分けた物。まだの所はうすく見せる */
const RCB={el:null,M:null,f:null,at:null,an:0,done:0,ask:0,towns:['ルーメ']},rcbN=4;
const rcbHas=()=>ECO&&ECO.rcb||0,rcbT=v=>(Math.round(v*10)/10)+'t',rcbStep=v=>Math.min(rcbN,Math.floor(v/PX.reac.t*rcbN+1e-6));
function rcbMesh(){if(RCB.M)return RCB.M;const D=ENGINES.reactorS,G=[[],[],[],[]],l=D.w/2-.08,w=D.d/2-.05;let k=0;EGX.reactorS(ckOn(p=>{G[k].push(p);return 0;},p=>p,1),{l,w,H:D.h,fine:1,mk:i=>k=i},D);return RCB.M=G.map(P=>fillMesh(mkMesh(),P,{}));}
/* ---- 炉の絵 ---- 作者のイラストに合わせた、この画面だけの描き方：影・やわらかい2段の明るさ・ふちの光・黒い線。絵に写して見せ、閉じたら入れ物を捨てる
   1 影の図 → 2 色と、向き・奥行き → 3 線とすき間の暗がりを足す。まだの部品は、うすい下書きの線で重ねる */
const RCBS={V:`#version 300 es
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aKind;uniform mat4 V,P,M,S;out vec3 n,c,w;out float k;out vec4 s;out float z;
void main(){vec4 a=M*vec4(aPos,1.);w=a.xyz;n=mat3(M)*aNor;c=aCol;k=aKind;s=S*a;vec4 v=V*a;z=-v.z;gl_Position=P*v;}`,
F:`#version 300 es
precision highp float;in vec3 n,c,w;in float k;in vec4 s;in float z;uniform mat4 V;uniform vec3 E,L;uniform vec2 Z;uniform highp sampler2D T;layout(location=0)out vec4 o;layout(location=1)out vec4 g;
float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,k>>1&1,k>>2);a+=hs(i+o)*mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y)*mix(1.-f.z,f.z,o.z);}return a;}
void main(){vec3 N=normalize(n),I=normalize(E-w);if(dot(N,I)<0.)N=-N;vec3 q=s.xyz*.5+.5;float h=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)h+=q.z-.004>texture(T,q.xy+vec2(i,j)*.0011).r?0.:1.;h/=9.;
 float d=dot(N,L),b=smoothstep(-.02,.22,d)*h,b2=smoothstep(.45,.8,d)*h,up=N.y*.5+.5;vec3 A=c*c;float m1=ns(w*9.),m2=ns(vec3(w.x*46.,w.y*11.,w.z*46.)),m3=ns(w*70.);A*=.80+.34*m1;A*=1.-.30*smoothstep(.60,.86,m2)*(1.-abs(N.y));A=mix(A,A*vec3(.74,.64,.56),smoothstep(.55,1.,m1*m3*1.4)*.6);A*=mix(.72,1.,smoothstep(.04,.2,w.y));
 vec3 C=A*(mix(vec3(.16,.18,.24),vec3(.34,.38,.46),up)+b*vec3(.66,.63,.57)+b2*vec3(.34,.31,.26));
 vec3 H=normalize(L+I);C+=(.07+A*.5)*pow(max(dot(N,H),0.),34.)*h*.9;float r=pow(1.-max(dot(N,I),0.),3.);C+=r*vec3(.20,.16,.13)*(.25+.75*max(N.x*.75+N.y*.35,0.));
 if(k>.9&&k<1.1)C=A*1.6+.12*pow(max(dot(N,I),0.),2.);
 o=vec4(sqrt(clamp(C,0.,1.)),1.);vec3 v=normalize(mat3(V)*N);float t=clamp((z-Z.x)/(Z.y-Z.x),0.,1.)*65535.;g=vec4(v.xy*.5+.5,floor(t/256.)/255.,mod(t,256.)/255.);}`,
Q:`#version 300 es
void main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0.,1.);}`,
I:`#version 300 es
precision highp float;uniform highp sampler2D C,G;uniform vec2 R;uniform float K,U;uniform vec2 Z;out vec4 o;ivec2 m;
float D(vec4 g){return Z.x+(Z.y-Z.x)*(floor(g.z*255.+.5)*256.+floor(g.w*255.+.5))/65535.;}vec4 T(ivec2 p){return texelFetch(G,clamp(p,ivec2(0),m-1),0);}
vec3 nn(vec4 g){vec2 v=g.xy*2.-1.;return vec3(v,sqrt(max(0.,1.-dot(v,v))));}
float ink(ivec2 p,int r){vec4 g=T(p);float z=D(g),e=0.;vec3 n=nn(g);vec4 a=T(p+ivec2(r,0)),b=T(p-ivec2(r,0)),c=T(p+ivec2(0,r)),d=T(p-ivec2(0,r));float s=(abs(D(a)+D(b)-2.*z)+abs(D(c)+D(d)-2.*z))/z;e=smoothstep(.0035,.011,s);
 float q=(1.-dot(nn(a),nn(b)))+(1.-dot(nn(c),nn(d)));return max(e,smoothstep(.35,1.0,q)*.72);}
void main(){m=textureSize(G,0);vec2 u=gl_FragCoord.xy/R*vec2(m);vec4 c=vec4(0.);float e=0.,ao=0.;int r=int(max(1.,K));for(int i=0;i<4;i++){ivec2 p=ivec2(u+(vec2(i%2,i/2)-.5)*vec2(m)/R*.5);c+=texelFetch(C,clamp(p,ivec2(0),m-1),0);e+=ink(p,r);}c/=4.;e/=4.;
 ivec2 p=ivec2(u);float z=D(T(p));if(z<Z.y*.99)for(int i=0;i<16;i++){float a=float(i)*2.4,l=(float(i)+1.)*K*2.1;float h=z-D(T(p+ivec2(vec2(cos(a),sin(a))*l)));ao+=smoothstep(.003,.02,h)*(1.-smoothstep(.06,.16,h));}ao/=16.;
 if(U>.5){float a=c.a*.10+e*.5;o=vec4(vec3(.86,.80,.68)*a,a);return;}
 vec3 q=c.rgb/max(c.a,.001)*(1.-ao*.66);{int j=r*2;vec4 g=T(p);float zc=D(g);vec4 a=T(p+ivec2(j,0)),b=T(p-ivec2(j,0)),d=T(p+ivec2(0,j)),f=T(p-ivec2(0,j));float v=0.;if(max(max(abs(D(a)-zc),abs(D(b)-zc)),max(abs(D(d)-zc),abs(D(f)-zc)))<.05)v=(nn(a).x-nn(b).x)+(nn(d).y-nn(f).y);q+=smoothstep(.45,1.3,v)*vec3(.20,.18,.15)*(.4+q);}float a=max(c.a,e*.0);q=mix(q,vec3(.055,.06,.075),e*.86*step(.01,c.a));o=vec4(q*a,a);}`};
function rcbGL(){if(RCB.G)return RCB.G;const mk=(v,f)=>{const p=glLink(v,f,VLOC);glLinked(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return{p,u};};return RCB.G={a:mk(RCBS.V,RCBS.F),b:mk(RCBS.Q,RCBS.I),va:gl.createVertexArray()};}
function rcbBuf(w,h){const V=RCB.f;if(V&&V.w===w&&V.h===h)return V;rcbFree();const k=Math.min(1.6,2000/Math.max(w,h)),W=Math.round(w*k),H=Math.round(h*k),N={w,h,W,H,k,t:[],b:[]},tex=(i,f,t,W,H)=>{const x=gl.createTexture();N.t.push(x);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,W,H,0,f,t,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x;},
  fb=(C,D)=>{const f=gl.createFramebuffer();N.b.push(f);gl.bindFramebuffer(gl.FRAMEBUFFER,f);C.forEach((c,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,c,0));gl.drawBuffers(C.length?C.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE]);if(D)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,D,0);return f;},cl=[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],dp=[gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT];
 N.s=tex(...dp,1024,1024);N.fs=fb([],N.s);N.c=tex(...cl,W,H);N.g=tex(...cl,W,H);N.d=tex(...dp,W,H);N.fg=fb([N.c,N.g],N.d);N.o=tex(...cl,w,h);N.fo=fb([N.o]);return RCB.f=N;}
function rcbFree(){const V=RCB.f;if(!V)return;V.t.forEach(t=>gl.deleteTexture(t));V.b.forEach(b=>gl.deleteFramebuffer(b));RCB.f=null;}
function rcbShot(cv,n,drop,view){const w=cv.width,h=cv.height,M=rcbMesh(),G=rcbGL(),fb0=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),cc=gl.getParameter(gl.COLOR_CLEAR_VALUE),df=gl.getParameter(gl.DEPTH_FUNC),bl=gl.isEnabled(gl.BLEND),cu=gl.isEnabled(gl.CULL_FACE),at=gl.getParameter(gl.ACTIVE_TEXTURE),tx=[0,1].map(i=>{gl.activeTexture(gl.TEXTURE0+i);return gl.getParameter(gl.TEXTURE_BINDING_2D);}),bf=[gl.BLEND_SRC_RGB,gl.BLEND_DST_RGB,gl.BLEND_SRC_ALPHA,gl.BLEND_DST_ALPHA].map(q=>gl.getParameter(q));
 const V=rcbBuf(w,h),O=Object.assign({yaw:.42,p:.36,f:.14,y:.335,s:1.2,x:.0},view),t=1/Math.tan(O.f/2),d=Math.max(.66,O.s/(w/h))*t,c=Math.cos(O.p),s=Math.sin(O.p),e=[O.x,O.y+d*s,d*c],zn=d-1.35,zf=d+1.35;
 const VW=new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, -e[0],-(e[1]*c-e[2]*s),-(e[1]*s+e[2]*c),1]),PR=new Float32Array([t/(w/h),0,0,0, 0,t,0,0, 0,0,(zf+zn)/(zn-zf),-1, 0,0,2*zf*zn/(zn-zf),0]),R=M4.ry(-O.yaw);
 const L=norm([-.42,.82,.5]),X=norm([L[2],0,-L[0]]),Y=[L[1]*X[2]-L[2]*X[1],L[2]*X[0]-L[0]*X[2],L[0]*X[1]-L[1]*X[0]],r=1.15,SM=new Float32Array([X[0]/r,Y[0]/r,-L[0]/2,0, X[1]/r,Y[1]/r,-L[1]/2,0, X[2]/r,Y[2]/r,-L[2]/2,0, 0,-.3*Y[1]/r,.3*L[1]/2,1]);
 const u=G.a.u,go=(i,y)=>{gl.uniformMatrix4fv(u.M,false,y?M4.mul(M4.tr(0,y,0),R):R);gl.bindVertexArray(M[i].tri.vao);gl.drawArrays(gl.TRIANGLES,0,M[i].tri.count);},ys=i=>i===n-1?drop||0:0;
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.useProgram(G.a.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.uniform1i(u.T,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,V.fs);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(u.V,false,SM);gl.uniformMatrix4fv(u.P,false,MODEL_ID);for(let i=0;i<n;i++)go(i,ys(i));
 gl.bindTexture(gl.TEXTURE_2D,V.s);gl.uniformMatrix4fv(u.V,false,VW);gl.uniformMatrix4fv(u.P,false,PR);gl.uniformMatrix4fv(u.S,false,SM);gl.uniform3fv(u.E,e);gl.uniform3fv(u.L,L);gl.uniform2f(u.Z,zn,zf);
 const post=k=>{gl.bindFramebuffer(gl.FRAMEBUFFER,V.fo);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const q=G.b.u;gl.useProgram(G.b.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,V.g);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,V.c);gl.uniform1i(q.C,0);gl.uniform1i(q.G,1);gl.uniform2f(q.R,w,h);gl.uniform1f(q.K,Math.max(1,Math.round(h*V.k/620)));gl.uniform1f(q.U,k);gl.uniform2f(q.Z,zn,zf);gl.bindVertexArray(G.va);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);};
 const pass=(I,J)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,V.fg);gl.viewport(0,0,V.W,V.H);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[.5,.5,1,1]);gl.clearBufferfv(gl.DEPTH,0,[1]);gl.useProgram(G.a.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,V.s);
  if(J.length){gl.colorMask(false,false,false,false);for(const i of J)go(i,ys(i));gl.colorMask(true,true,true,true);}for(const i of I)go(i,ys(i));};
 gl.bindFramebuffer(gl.FRAMEBUFFER,V.fo);gl.clearColor(.137,.122,.114,1);gl.clear(gl.COLOR_BUFFER_BIT);const all=[0,1,2,3],on=all.slice(0,n),no=all.slice(n);if(n){pass(on,[]);post(0);}if(no.length){pass(no,on);post(1);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,V.fo);const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
 gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb0);gl.viewport(...vp);gl.clearColor(...cc);gl.depthFunc(df);gl.blendFuncSeparate(...bf);if(bl)gl.enable(gl.BLEND);if(cu)gl.enable(gl.CULL_FACE);tx.forEach((q,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,q);});gl.activeTexture(at);gl.useProgram(PM.p);
 for(let i=3;i<px.length;i+=4)px[i]=255;const g=cv.getContext('2d'),im=g.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(im,0,0);
 // 灯りのにじみ：赤い灯りと、左の小さな灯り
 g.save();g.globalCompositeOperation='lighter';for(const[p,r,c,k]of[[[-.655,.38,.19],.13,'255,70,50',1],[[-.878,.135,.1],.13,'255,226,170',0]]){if(n<=k||drop&&k===n-1)continue;const a=M4.mul(PR,M4.mul(VW,R)),q=[0,1,3].map(i=>a[i]*p[0]+a[4+i]*p[1]+a[8+i]*p[2]+a[12+i]),x=(q[0]/q[2]*.5+.5)*w,y=(.5-q[1]/q[2]*.5)*h,z=r*t/q[2]*h/2,f=g.createRadialGradient(x,y,0,x,y,z);f.addColorStop(0,`rgba(${c},.42)`);f.addColorStop(.25,`rgba(${c},.15)`);f.addColorStop(1,`rgba(${c},0)`);g.fillStyle=f;g.fillRect(x-z,y-z,z*2,z*2);}g.restore();}
function rcbPic(drop){const cv=RCB.el.querySelector('canvas'),b=cv.parentElement.getBoundingClientRect(),q=Math.min(1.5,devicePixelRatio||1),w=Math.round(b.width*q),h=Math.round(b.height*q);if(w<20||h<20||!gl)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}rcbShot(cv,RCB.done?rcbN:rcbStep(rcbHas()),drop||0);}
/* ---- 画面 ---- */
function rcbCss(){const s=document.createElement('style');s.textContent=`
#rcbw{position:fixed;inset:0;z-index:56;display:none;background:#231f1d;color:#f4ead6;font-size:16px;line-height:1.5}
#rcbw .bd{height:100%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(120px,1fr) auto auto;box-sizing:border-box}
#rcbw .hd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:10px 20px;background:#2c241d;border-bottom:3px solid #14100c}#rcbw .hd b{font-size:20px}#rcbw .hd span b{color:#ffe08a;font-size:18px}
#rcbw .pi{position:relative;min-height:0;overflow:hidden}#rcbw canvas{position:absolute;inset:0;width:100%;height:100%}
#rcbw .mi{padding:4px 20px 12px;text-align:center}#rcbw .ba{display:grid;grid-template-columns:repeat(${rcbN},1fr);gap:8px;max-width:520px;margin:0 auto 8px}#rcbw .ba i{height:16px;background:linear-gradient(90deg,#f0a83c var(--v),#1c1712 var(--v));border:2px solid #14100c}
#rcbw .mi b{font-size:19px}#rcbw .tx{min-height:50px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap}#rcbw .wh{min-height:24px;color:#e0cfb2}
#rcbw .fo{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);gap:12px;padding:12px 20px max(14px,env(safe-area-inset-bottom));background:#2c241d;border-top:3px solid #14100c}
#rcbw button{font-family:inherit;color:inherit;margin:0;border-radius:0;touch-action:manipulation;min-height:52px;padding:6px 16px;border:3px solid #14100c;background:#4a3f34;font-size:17px;font-weight:700;line-height:1.3}#rcbw button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
#rcbw button.go{background:#f0a83c;color:#1c1712}#rcbw button:disabled{background:repeating-linear-gradient(135deg,#352d25 0 6px,#2c241d 6px 12px);color:#b3a68f}#rcbw button small{display:block;font-size:13px;font-weight:400}#rcbw .bk{min-height:44px;font-size:15px;padding:4px 14px;margin-left:12px;font-weight:400}
@media(max-width:560px){#rcbw .hd{padding:10px 12px;white-space:nowrap;font-size:14px}#rcbw .hd b,#rcbw .hd span b{font-size:15px}#rcbw .fo{grid-template-columns:1fr 1fr;padding:10px 12px}#rcbw .fo .bu{grid-column:1/3;grid-row:1}}`;document.head.appendChild(s);}
function rcbDraw(drop){const E=RCB.el,$=q=>E.querySelector(q),P=PX.reac,h=RCB.done?P.t:rcbHas(),mine=INV.reacP||0,left=P.t-h,full=left<1e-6,room=capLeft('reacS')>=1,one=P.t/rcbN,no=!full?'':CR<P.cr?'お金が足りません':!room?`鉱石箱・ホッパーに、${ENGINES.reactorS.wt}tの空きが要ります`:'';
 $('.hd').innerHTML=`<b>${CITYUI.city.name}　核融合炉の建造</b><span>所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr</span>`;
 $('.ba').innerHTML=Array.from({length:rcbN},(_,i)=>`<i style="--v:${Math.round(clamp(h/one-i,0,1)*100)}%"></i>`).join('');
 $('.tx').innerHTML=RCB.done?'<b>超小型核融合炉ができました</b>':`<b>部品 ${rcbT(h)} ／ ${rcbT(P.t)}</b>${full?'':`　あと${Math.ceil(left/RUR.part-1e-6)}か所分`}${h>.001?'<button class="bk">引き取る</button>':''}`;
 $('.wh').textContent=RCB.done?'積荷に入れました。工房の「エンジン」で車両に載せるか、街の「交易」で売れます':no||(full?'部品がそろいました':mine>.001?`積んでいる部品 ${rcbT(mine)}`:'部品は、炉の跡がある遺跡で見つかります');
 const a=$('.pu'),b=$('.bu');a.disabled=!(mine>.001)||full&&!RCB.done;a.className='pu'+(a.disabled?'':' go');a.innerHTML='部品を預ける';
 b.disabled=RCB.done||!full||!!no;b.className='bu'+(b.disabled?'':' go');b.innerHTML=RCB.ask&&!b.disabled?`もう一度押すと建造<small>${P.cr.toLocaleString()} Cr 払います</small>`:`建造する<small>${P.cr.toLocaleString()} Cr</small>`;
 const k=$('.bk');if(k)k.onclick=rcbBack;rcbPic(drop);}
function rcbPut(){const P=PX.reac;if(RCB.done)RCB.done=0;const h=rcbHas(),n=Math.min(INV.reacP||0,P.t-h);if(!(n>1e-6))return;const s=rcbStep(h);INV.reacP-=n;if(INV.reacP<.001)delete INV.reacP;ECO.rcb=h+n;RCB.ask=0;saveInv();ecSave();
 if(rcbStep(ECO.rcb)>s){clearTimeout(RCB.an);const t0=performance.now(),f=()=>{const p=(performance.now()-t0)/450;if(RCB.el.style.display==='none')return;if(p<1){rcbPic(.5*(1-p)*(1-p));RCB.an=setTimeout(f,30);}else rcbPic();};rcbDraw(.5);RCB.an=setTimeout(f,30);}else rcbDraw();}
// 預けた部品を、積める分だけ引き取る
function rcbBack(){const n=Math.min(rcbHas(),Math.max(0,capLeft('reacP')));if(!(n>1e-6)){toast('鉱石箱・ホッパーに空きがありません');return;}clearTimeout(RCB.an);INV.reacP=(INV.reacP||0)+n;ECO.rcb-=n;if(ECO.rcb<.001)delete ECO.rcb;RCB.ask=0;saveInv();ecSave();rcbDraw();}
function rcbMake(){const P=PX.reac;if(RCB.done||rcbHas()<P.t-1e-6||CR<P.cr||capLeft('reacS')<1)return;if(!RCB.ask){RCB.ask=1;rcbDraw();return;}clearTimeout(RCB.an);RCB.ask=0;CR-=P.cr;delete ECO.rcb;INV.reacS=(INV.reacS||0)+1;RCB.done=1;saveCr();saveInv();ecSave();rcbDraw();}
function rcbOpen(){if(!RCB.el){rcbCss();const e=RCB.el=document.createElement('div');e.id='rcbw';e.innerHTML='<div class="bd"><div class="hd"></div><div class="pi"><canvas role="img" aria-label="組み立て中の核融合炉"></canvas></div><div class="mi"><div class="ba"></div><div class="tx"></div><div class="wh"></div></div><div class="fo"><button class="cl">◀ 戻る</button><button class="pu"></button><button class="bu"></button></div></div>';document.body.appendChild(e);
  e.querySelector('.cl').onclick=rcbClose;e.querySelector('.pu').onclick=rcbPut;e.querySelector('.bu').onclick=rcbMake;addEventListener('resize',()=>{if(RCB.el.style.display==='block')rcbPic();});}
 RCB.done=RCB.ask=0;RCB.el.style.display='block';rcbDraw();}
function rcbClose(){clearTimeout(RCB.an);RCB.el.style.display='none';RCB.done=RCB.ask=0;if(gl)rcbFree();renderCity();}
/* ---- 街の画面に入口を足す ---- */
{const _r=renderCity;renderCity=function(){const r=_r.apply(this,arguments);if(CITYUI.page!=='top'||BUILDMODE||!RCB.towns.includes(CITYUI.city.name))return r;const m=document.querySelector('#cyBody .cmenu');if(!m||m.querySelector('[data-rcb]'))return r;const b=document.createElement('button');b.dataset.rcb=1;b.innerHTML='<svg width="18" height="18" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path d="M1 26H31V29H1ZM3 12Q3 9 6 9H7V5H12V9H13Q16 9 16 12V25H3ZM17 13H23V25H17ZM24 8H25.5V25H24ZM27 8H28.5V25H27ZM30 8H31.5V25H30Z"/></svg> 核融合炉の建造<small>遺跡の部品から炉を作る</small>';b.onclick=rcbOpen;m.appendChild(b);return r;};}
