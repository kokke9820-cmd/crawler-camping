'use strict';
/* ==== 平地のダンゴムシ7種類（作者の指示と決定 2026-12-27。決まりは 決まり/旅と仕事と乗組員と音.md の「平地のダンゴムシ」） ====
   草食3種：子と親の大きな群れ。危なくなると丸まり、二節の脚で地面を押して転がって逃げる。追い続けると疲れて動けなくなり、生け捕りにできる
   捕食4種：丸まらない。体を起こして獲物や車両にかぶさり、毒針を刺して溶かす。人はねらわない
   ・形は背骨をまっすぐにした姿で img/wild/名札.bin に入っている。背骨の曲がりを毎コマ計算し、17個の節だけをGPUへ渡して皮を曲げる（丸まる・立つ・かぶさるを、同じ1つの形で描く）。脚28節は1本ずつの行列
   ・色の絵は「明るさ・まだら1・まだら2」の3つの数字。すむ土地の鉱物の色を、描くときに当てる
   ・狩り・残骸・札・試験場は js/hunt.js と js/wild.js の仕組みに乗る。中の座標：x＝前、y＝上、z＝右。u＝形の元の単位（体の長さが46） */
/* K の追加の値：bug 1・num [少,多]・ba 丸まったときの殻の厚さ(mm)・ti 追われて疲れきるまでの秒・lv_ 生け捕りの名札・lw 1頭の重さ(t)・eat 食べる相手・hold かぶさっている秒・sh 振り落とすのに要る走り */
const DGK={
 tsuchi:{n:'ツチダマ',meat:2,kara:.004,mnr:.004,hp:6,mm:16,ba:40,walk:.35,run:12.5,ti:34,num:[20,30],see:60,cap:120,md:'roll',live:'liveTsuchi',lw:.03},
 kana:{n:'カナマル',meat:20,kara:.12,mnr:.06,hp:60,mm:24,ba:62,walk:.6,run:11.1,ti:50,num:[10,15],see:75,cap:60,md:'roll',live:'liveKana',lw:.5},
 iwa:{n:'イワダマ',meat:220,kara:1,mnr:.6,hp:260,mm:45,ba:95,walk:.8,run:8.35,ti:75,num:[4,6],see:80,cap:18,md:'roll',live:'liveIwa',lw:6,far:750},
 mure:{n:'ムレツツミ',meat:10,kara:.1,hp:58,mm:12,walk:1.2,run:16.7,num:[4,7],see:90,cap:21,md:'atk',eat:['kana','tsuchi'],hold:6,sh:1.6,atk:{d:4,p:34,r:1.6,t:1}},
 hari:{n:'ハリダキ',meat:90,kara:.9,hp:230,mm:26,walk:1.2,run:12.5,num:[1,2],see:95,cap:6,md:'atk',eat:['iwa','kana'],hold:8,sh:2.4,atk:{d:11,p:70,r:2.4,t:1}},
 fuse:{n:'スナフセ',meat:150,kara:1.3,hp:300,mm:22,walk:1,run:19.45,slow:6.95,num:[1,1],see:26,cap:4,md:'amb',hide:.8,eat:['tsuchi','kana'],hold:8,sh:2.8,far:750,atk:{d:14,p:80,r:3.5,t:1}},
 machi:{n:'マチクイ',meat:1800,kara:7,hp:2600,mm:62,walk:1.8,run:9.75,num:[1,1],see:170,cap:1,md:'atk',eat:['iwa'],hold:11,sh:4.5,far:1500,lost:1300,atk:{d:36,p:150,r:7,t:1}}};
// 形の数字（voxel-tools\wild_life\dango\sp.js と同じ）：m 体の長さ(m)・w 半分の幅・h 背の高さ・R 丸まった半径・cl 腹の高さ・ll 脚の長さ
const DGS={tsuchi:[.8,11.6,20,10.5,1.3,.72],kana:[2,13.4,22,11.55,1.6,.85],iwa:[4.5,14.6,26,13.65,1.6,.8],mure:[2.6,11,12.4,6.51,2.6,1.15],hari:[5.6,12.6,18,9.45,2.6,1.12],fuse:[9.6,17.5,5.6,5.88,1.5,.95],machi:[22,15,22.4,11.76,2.4,1.05]};
for(const k in DGK){const K=DGK[k],[m,w,h,R,cl]=DGS[k],u=m/46;WLDK[k]=HUK[k]=Object.assign(K,{wl:1,bug:1,u,B:[23*u,w*1.08*u,(h+cl)*u],hl:Math.max(.35,23*u),hw:Math.max(.35,w*1.08*u),H:Math.max(.4,(h+cl)*u),cl:cl*u,low:1,cyc:7*u,w:1,rate:3,A:3.5*u,far:K.far||520});if(K.atk)K.zn={F:'顔',B:'尻',L:'左の殻',R:'右の殻',T:'背中',GL:'左の脚',GR:'右の脚'};}
/* ---- 鉱物の色：濃い所・地・ふち（色は作者が見た絵のまま） ---- */
const DGC=(a2,a,e,l2,l,b,t)=>({c:[a2,a,e].map(hx).flat().map(v=>v/255),l:[l2,l,b,t].map(hx).flat().map(v=>v/255)});
const DGM={fe:DGC('#5c2c22','#8e4a31','#c98a5c','#6d4433','#9a6a4c','#b39478','#2a1a16'),cu:DGC('#2c4a45','#4f7d6c','#a8c4a4','#4c6358','#7d8f78','#a9a88c','#22302c'),na:DGC('#a99a94','#d5cbc2','#f4efe8','#a08d86','#cbb9ae','#c9b3a6','#4d3d3a'),ag:DGC('#454c56','#77808a','#bcc3c9','#565b62','#868a8e','#9a948c','#23262a'),co:DGC('#1b1a1a','#34322f','#6d6860','#33302d','#544d46','#7d7264','#100f0f'),su:DGC('#7d6230','#b39448','#e0cd8c','#7a6540','#a68b58','#b8a582','#33281a')},
 DGP={mure:[DGC('#28221f','#4a4038','#8d7c62','#4a372c','#7a5a44','#a5836a','#14100e'),DGC('#7a3a22','#b0532e','#c98a5c','#4a372c','#7a5a44','#a5836a','#14100e')],hari:[DGC('#331c1b','#6b3a30','#b98a62','#54302a','#8a5440','#b39076','#120c0c'),DGC('#5c1f1c','#8a2f26','#b9604a','#54302a','#8a5440','#b39076','#120c0c')],fuse:[DGC('#6b5338','#a98c62','#d6bd8c','#6b5238','#9a7850','#b89a78','#1e1610')],machi:[DGC('#1e1f22','#3f4044','#8b8578','#35302e','#5c544e','#a08874','#0e0c0c'),DGC('#5a3018','#8a4a28','#b9764a','#35302e','#5c544e','#a08874','#0e0c0c'),DGC('#3c5048','#5d7a70','#93aca0','#35302e','#5c544e','#a08874','#0e0c0c')]};
const DGRES={fe:'iron',cu:'copper',ag:'silver',co:'coal',na:'shio'},DGDEF={tsuchi:['su','fe','na'],kana:['fe','cu','na'],iwa:['ag','co','su']};
// 近くの鉱脈3つまでの鉱物。塩湖に近ければ塩も入る。足りない分は、その種類がふだん食べる物
function dgMix(k,x,z){const B={iron:'fe',copper:'cu',silver:'ag',coal:'co'},L=[],add=q=>{if(q&&L.indexOf(q)<0)L.push(q);};
 if(typeof SKL!=='undefined'&&SKL.c&&Math.hypot(SKL.c.x-x,SKL.c.z-z)<4200)add('na');
 for(const s of sitesNear(x,z,3000).filter(s=>B[s.res]).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)))add(B[s.res]);
 L.length=Math.min(3,L.length);for(const q of DGDEF[k])if(L.length<3)add(q);return L;}
const dgCols=(O,H)=>{if(O.dc)return O.dc;const P=O.mx?O.mx.map(q=>DGM[q]):DGP[O.an],a=P[0],o=new Float32Array(39);for(let i=0;i<3;i++)o.set((P[i]||a).c,i*9);o.set(a.l,27);return O.dc=o;};
/* ---- 描き方 ---- */
const VS_DG=`#version 300 es
in vec3 aPos;in vec3 aQ;in vec3 aNor;in vec3 aCol;in vec2 aUv;in float aB;uniform vec4 uSp[17];uniform vec4 uLg[84];uniform vec4 uDg;uniform vec2 uRt;uniform mat4 uVP,uModel;uniform float uR,uSc,uTx;
out vec3 vWorld,vCol,vNor;out vec2 vUv;flat out float vMi;out vec3 vA,vB,vC;
void main(){int b=int(aB+.5);vMi=b>127?-1.:1.;b=b&127;vec3 P;mat3 N;
 if(b<2){vec3 p=mix(aPos,aQ,b==1?uDg.z:uDg.y)*uR;float t=(.5-p.x/uDg.x)*16.,i=clamp(floor(t),0.,15.),f=t-i,g=clamp(f,0.,1.),ln=uDg.x*uDg.w/16.;vec4 A=uSp[int(i)],B=uSp[int(i)+1];
  vec2 ta=-vec2(cos(A.z),sin(A.z))*ln,tb=-vec2(cos(B.z),sin(B.z))*ln;float g2=g*g,g3=g2*g,th=mix(A.z,B.z,g),c=cos(th),s=sin(th);
  vec2 o=A.xy*(2.*g3-3.*g2+1.)+ta*(g3-2.*g2+g)+B.xy*(3.*g2-2.*g3)+tb*(g3-g2)-vec2(c,s)*ln*(f-g);
  P=vec3(o.x-s*p.y,o.y+c*p.y,p.z);float q=max(.12,uDg.w+(B.z-A.z)*16.*p.y/uDg.x),y=mix(1.,uRt.x,uDg.y),z=mix(1.,uRt.y,uDg.y);N=mat3(vec3(c,s,0.)/q,vec3(-s,c,0.)/y,vec3(0.,0.,1./z));}
 else{int j=(b-2)*3;vec4 p=vec4(aPos*uR,1.),r0=uLg[j],r1=uLg[j+1],r2=uLg[j+2];P=vec3(dot(r0,p),dot(r1,p),dot(r2,p));N=transpose(mat3(r0.xyz,r1.xyz,r2.xyz));}
 vec4 w=uModel*vec4(P*uSc,1.);mat3 M=mat3(uModel)*N;vA=M[0];vB=M[1];vC=M[2];vNor=uTx>.5?vec3(0.,1.,0.):M*aNor;vCol=aCol;vUv=aUv;vWorld=w.xyz;gl_Position=uVP*w;}`;
const FS_DG=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vWorld,vCol,vNor;in vec2 vUv;in vec3 vA,vB,vC;flat in float vMi;
uniform vec3 uLight,uFog,uEye,uLD,uPa[13];uniform float uFogOn,uNight,uAlpha,uLand,uQ,uTx,uSat,uFlat,uDet;uniform vec4 uTint,uCa;uniform vec2 uFogD;uniform sampler2DArray uNT;
${GL_LAND.slice(0,GL_LAND.indexOf('// 上から見た高さの絵で'))}
out vec4 o;
vec3 rp(float l,int i){vec3 d=uPa[12],a=uPa[i],b=uPa[i+1],c=uPa[i+2];return l<.12?mix(vec3(.02),d,l/.12):l<.4?mix(d,a,(l-.12)/.28):l<.6?mix(a,b,(l-.4)/.2):l<.84?mix(b,c,(l-.6)/.24):c*(1.+(l-.84)*.6);}
vec3 lg(float l){return l<.12?mix(vec3(.02),uPa[12],l/.12):l<.4?mix(uPa[12],uPa[9],(l-.12)/.28):l<.58?mix(uPa[9],uPa[10],(l-.4)/.18):mix(uPa[10],uPa[11],min(1.4,(l-.58)/.1));}
void main(){if(uFlat>.5){o=vec4(uTint.rgb,uAlpha);return;}
 vec3 v=vCol,n;float gl=.25;
 if(uTx>.5){v=vec3(texture(uNT,vec3(vUv,4.)).r,texture(uNT,vec3(vUv,5.)).r,texture(uNT,vec3(vUv,6.)).r);vec3 t=vec3(texture(uNT,vec3(vUv,0.)).r,texture(uNT,vec3(vUv,1.)).r,texture(uNT,vec3(vUv,2.)).r)*2.-1.;gl=texture(uNT,vec3(vUv,3.)).r;
  if(uDet>0.){vec4 d=texture(uN1,vUv*uDet)-.5,e=texture(uN1,vUv*uDet*.31+.4)-.5;float k=1.-smoothstep(.8,.97,gl);t+=(d.rgb*.55+e.gra*.45)*k;v.x*=1.+(d.a*.4+e.r*.3)*k;}
  t=t.yzx;t.z*=vMi;n=normalize(vA*t.x+vB*t.y+vC*t.z);}
 else n=normalize(vNor);
 float w=smoothstep(.55,.95,min(v.y,v.z)),m1=smoothstep(.2,.8,v.y)*(1.-w),m2=smoothstep(.2,.8,v.z)*(1.-w);m1*=1.-m2;
 vec3 a=mix(mix(mix(rp(v.x,0),rp(v.x,3),m1),rp(v.x,6),m2),lg(v.x),w);
 gl*=mix(uCa.z,min(1.,uCa.z+.35),smoothstep(.88,.97,gl));
 {float l=(a.r+a.g+a.b)/3.,x=max(a.r,max(a.g,a.b)),m=x-min(a.r,min(a.g,a.b)),q=uSat*uCa.x/(1.+uCa.y*m);a=clamp((l+(a-l)*q)*uCa.w,0.,1.);}
 ${FS_WLD.slice(FS_WLD.indexOf('vec3 c,V=normalize(uEye-vWorld);'))}`;
let PDG=null;glPre(VS_DG,FS_DG,null,1);
function dgProg(){if(PDG)return PDG;const w=GLBGQ.findIndex(q=>q[1]===FS_DG);if(w>0)GLBGQ.unshift(GLBGQ.splice(w,1)[0]);const p=GLPRE.get(humVs(VS_DG,FS_DG)+FS_DG);if(!p||glWait(p))return null;PDG=mkProg(VS_DG,FS_DG);ldSmp(PDG);gl.uniform1i(PDG.u.uNT,1);gl.useProgram(PM.p);return PDG;}
function dgUse(){const P=PDG,sky=WILD.sky;if(WILD.fd!==sky){WILD.fd=sky;setCommon1(P,sky);gl.uniform3fv(P.u.uLight,sky.light);gl.uniform1f(P.u.uFogOn,CURFOG);if(LAND.M)ldUni(P,2);else gl.uniform1f(P.u.uLand,0);gl.uniform1f(P.u.uFlat,0);}gl.useProgram(P.p);return P.u;}
{const h=huDraw;huDraw=function(sky){WILD.fd=null;h(sky);};}
/* ---- 読む ---- 絵は2枚とも灰色の4つの升。1枚ずつ開いて1色ずつ送るので、記憶を多く使わない */
const DGVER=1;
function dgLoad(k){const D=WILD.D[k];if(D)return D===1?null:D;if(!dgProg())return null;WILD.D[k]=1;const g=(u,f)=>fetch(`img/wild/${k}${u}?v=${DGVER}`).then(r=>{if(!r.ok)throw 0;return r[f]();}),im=B=>createImageBitmap(B,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),cut=(M,c)=>{const n=M.width/2;return Promise.all([...Array(c)].map((_,i)=>createImageBitmap(M,(i&1)*n,(i>>1)*n,n,n))).then(L=>{M.close();return L;});};
 Promise.all([g('.bin','arrayBuffer'),g('_n.webp','blob').then(im).then(M=>cut(M,4)),g('_c.webp','blob').then(im).then(M=>cut(M,3))]).then(([B,n,c])=>{const h=new Uint32Array(B,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,h)));let o=4+h;const t=(T,c)=>{const a=new T(B,o,c);o+=(a.byteLength+3)&~3;return a;};
  H.near={p:t(Int16Array,H.nv*3),q:t(Int16Array,H.nv*3),u:t(Uint16Array,H.nv*2),b:t(Uint8Array,H.nv),f:t(Uint16Array,H.ni)};H.far={p:t(Int16Array,H.fv*3),q:t(Int16Array,H.fv*3),n:t(Int8Array,H.fv*3),c:t(Uint8Array,H.fv*3),b:t(Uint8Array,H.fv),f:t(Uint16Array,H.fi)};H.im=[...n,...c];H.Ju=H.J.map(L=>L.map(p=>p.map(v=>v/H.m)));WILD.D[k]=H;}).catch(()=>{setTimeout(()=>{delete WILD.D[k];},20000);});return null;}
function dgVAO(I,L){const v={vao:gl.createVertexArray(),b:[],n:I.length};gl.bindVertexArray(v.vao);const mk=(t,D)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,D,gl.STATIC_DRAW);v.b.push(b);};mk(gl.ELEMENT_ARRAY_BUFFER,I);for(const[k,n,D,ty,nz]of L){const a=PDG.a[k];if(a==null||a<0)continue;mk(gl.ARRAY_BUFFER,D);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,ty,nz,0,0);}gl.bindVertexArray(null);return v;}
function*dgMake(k,H){const G={near:null,far:null,tx:[]},f=H.far,q=H.near,S=gl.SHORT,U=gl.UNSIGNED_BYTE,ex=gl.getExtension('EXT_texture_filter_anisotropic'),lv=Math.log2(H.N)+1|0,T=gl.TEXTURE_2D_ARRAY,on=()=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T,G.tx[0]);},off=()=>{gl.bindTexture(T,null);gl.activeTexture(gl.TEXTURE0);};
 G.far=dgVAO(f.f,[['aPos',3,f.p,S,true],['aQ',3,f.q,S,true],['aNor',3,f.n,gl.BYTE,true],['aCol',3,f.c,U,true],['aB',1,f.b,U,false]]);yield;G.near=dgVAO(q.f,[['aPos',3,q.p,S,true],['aQ',3,q.q,S,true],['aUv',2,q.u,gl.UNSIGNED_SHORT,true],['aB',1,q.b,U,false]]);yield;
 G.tx=[gl.createTexture()];on();gl.texStorage3D(T,lv,gl.R8,H.N,H.N,7);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ex)gl.texParameteri(T,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);off();
 for(let i=0;i<7;i++){on();gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texSubImage3D(T,0,0,0,i,H.N,H.N,1,gl.RED,U,H.im[i]);H.im[i].close();off();yield 1;}H.im=null;on();gl.generateMipmap(T);off();yield 1;
 WILD.G[k]=G;return{k,b:k,G,set:{},use:performance.now()};}
{const l=wldLoad;wldLoad=function(k){return WLDK[k].bug?dgLoad(k):l(k);};const m=wldMake;wldMake=function(k,H){return WLDK[k].bug?dgMake(k,H):m(k,H);};}
/* ---- 姿勢 ----
   P：cu 丸まり0〜1・ro 転がりの角・re 体を起こす・wr 獲物を包む・la 車両にかぶさる（dr：hw 壁の高さ・wd 幅、u）・ph 足の運び・am 足の動き・dd 倒れた・nd 毒針。
   返す物：B＝GPUへ渡す数字（節17・脚28の行）。長さは m */
const DGB=new Float32Array(101*4),DGX=new Float32Array(33),DGY=new Float32Array(33),DGT=new Float32Array(33);
const dgS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
function dgPose(O,H,B){const P=O.ps,S=H.S,N=32,L=46,cu=P.cu,re=P.re,wr=P.wr,la=P.la,rk=Math.min(3.4,39/S.h)/* 背の高い種類は、反らしすぎると背の皮が裏返る */,w0=Math.max(0,1-cu-re-wr),q=1-.9*cu,c=Math.min(1,cu+wr*.35),TH=DGT,X=DGX,Y=DGY,m=H.m;TH[0]=0;
 for(let i=0;i<N;i++){const t=(i+.5)/N;TH[i+1]=TH[i]+(w0*.35+cu*6.2+wr*4.4+re*(t<.64?-rk*dgS(.04,.2,t)*dgS(.64,.44,t):.5)+(P.dd||0)*1.1)/N;}
 const mid=TH[16]*(1-re)+(TH[32]-.12)*re,D=la>0?dgDrape(P.dr):null;for(let i=0;i<=N;i++){TH[i]-=mid-P.ro;if(D)TH[i]+=(D.f((1-i/N)*L)-TH[i])*la;}
 let x=0,y=0,x0=1e9,x1=-1e9,g=1e9;for(let i=0;i<=N;i++){X[i]=x;Y[i]=y;if(x<x0)x0=x;if(x>x1)x1=x;if(i<N){const a=(TH[i]+TH[i+1])/2;x-=Math.cos(a)*L*q/N;y-=Math.sin(a)*L*q/N;}}
 const cl=S.cl*(1-(P.dd||0));for(let i=2;i<=N-2;i+=2){const co=Math.cos(TH[i]),t=i/N,u=t<.42?(.42-t)/.42:(t-.42)/.58,h=S.h*(S.puff?1-.42*Math.pow(u,2.3):1-.5*Math.pow(u,2.3));g=Math.min(g,Y[i]-co*cl,Y[i]+co*(h+(S.R-h)*c));}
 let ox=-(x0+x1)/2,oy=-g;if(la>0){ox+=(D.x-X[N]-ox)*la;oy+=(D.y-Y[N]-oy)*la;}for(let i=0;i<=N;i++){X[i]+=ox;Y[i]+=oy;}
 for(let i=0;i<17;i++){B[i*4]=X[i*2]*m;B[i*4+1]=Y[i*2]*m;B[i*4+2]=TH[i*2];}
 // 脚。b＝付け根・k＝ひざ・e＝先。地面を歩く形、体に付いてくる形、丸まって地面を押す形を混ぜる
 const at=t=>{const f=clamp(t,0,1)*N,i=Math.min(N-1,Math.floor(f)),k=f-i;return[X[i]+(X[i+1]-X[i])*k,Y[i]+(Y[i+1]-Y[i])*k,TH[i]+(TH[i+1]-TH[i])*k];},cx=X[16],cy=Y[16],w=S.w,R=S.R,ll=S.ll;
 for(let i=0;i<7;i++){const J=H.Ju[i],t=(23-J[0][0])/L,f=at(t),s=Math.sin(f[2]),co=Math.cos(f[2]),pt=(h,dt)=>{const F=dt?at(t+dt):f,S=dt?Math.sin(F[2]):s,C=dt?Math.cos(F[2]):co;return[F[0]-S*h,F[1]+C*h];},b0=pt(J[0][1]),wx=J[0][2]/.6;
  const low=f[1]-s*0-S.cl,gr=(1-cu)*(1-la)*(1-wr)*(co>.3?1-dgS(1.5,5,low):0),bd=Math.max(0,1-cu-gr),k_=pt(la>0?-.3:-3.4*ll,0),e_=pt(la>.5?-S.cl:wr>.5?-9*ll:-7.5*ll,re>.3?-.03:0),dn=dgS(-.2,.85,-co),ra=(r,da)=>[cx-Math.sin(f[2]+da)*r,cy+Math.cos(f[2]+da)*r];
  const kb=ra(R*(.42+.08*dn),.1),eb=ra(R*(.86+.17*dn+.06*dn*(P.am||0)*Math.sin(P.ro*2)),.32),bb=ra(R*.42,0),bz=J[0][2]+(w*.62-J[0][2])*cu;
  for(let v=0;v<2;v++){const sd=v?-1:1,a=((P.ph+i*.36+v*.5)%1+1)%1,u=a<.56?1-2*a/.56:-1+2*dgS(0,1,(a-.56)/.44),l=a<.56?0:Math.sin((a-.56)/.44*Math.PI),sw=u*3.5*(P.am||0),lf=l*2.6*ll*(P.am||0),dd=P.dd||0;
   const kg=[b0[0]+J[1][0]-J[0][0]+sw*.5,b0[1]+J[1][1]-J[0][1]+lf*.7-dd*1.2,J[1][2]+dd*1.5],eg=[b0[0]+J[2][0]-J[0][0]+sw,lf+.1,J[2][2]+dd*3.5];
   const b=[b0[0]+(bb[0]-b0[0])*cu,b0[1]+(bb[1]-b0[1])*cu,bz],kz=la>.5?wx*.95+2.4*ll:wx*(wr>.5?.92:.98)+(wr>.5?0:2.4*ll),ez=la>.5?wx+4.6*ll:wx*(wr>.5?.55:.8);
   const wv=re>.3?Math.sin(ANIMT*7+i*1.3+v*2)*.8*re:0;
   const k=[kg[0]*gr+k_[0]*bd+kb[0]*cu,kg[1]*gr+k_[1]*bd+kb[1]*cu,kg[2]*gr+kz*bd+(w*(1.12+.18*dn)+.6)*cu],e=[eg[0]*gr+(e_[0]+wv)*bd+eb[0]*cu,eg[1]*gr+e_[1]*bd+eb[1]*cu,eg[2]*gr+(ez+wv)*bd+w*(1.08+.34*dn)*cu];
   const ps=f[2]*(1-gr);dgSeg(B,17+(v*14+i*2)*3,J[0],J[1],b,k,sd,ps,m);dgSeg(B,20+(v*14+i*2)*3,J[1],J[2],k,e,sd,ps,m);}}
 return q;}
// 節1つ：元の a→b を、新しい A→C に重ねる行列（体の傾き ps を先に当て、残りはいちばん小さい回し方で合わせる）
function dgSeg(B,o,a,b,A,C,sd,ps,m){let dx=b[0]-a[0],dy=b[1]-a[1],dz=(b[2]-a[2])*sd,l0=Math.hypot(dx,dy,dz)||1;dx/=l0;dy/=l0;dz/=l0;let ex=C[0]-A[0],ey=C[1]-A[1],ez=(C[2]-A[2])*sd;const l1=Math.hypot(ex,ey,ez)||1;ex/=l1;ey/=l1;ez/=l1;
 const c=Math.cos(ps),s=Math.sin(ps),gx=c*dx-s*dy,gy=s*dx+c*dy,gz=dz,d=gx*ex+gy*ey+gz*ez,vx=gy*ez-gz*ey,vy=gz*ex-gx*ez,vz=gx*ey-gy*ex,k=1/Math.max(.05,1+d),
 r00=d+vx*vx*k,r01=vx*vy*k-vz,r02=vx*vz*k+vy,r10=vx*vy*k+vz,r11=d+vy*vy*k,r12=vy*vz*k-vx,r20=vx*vz*k-vy,r21=vy*vz*k+vx,r22=d+vz*vz*k,
 m00=r00*c+r01*s,m01=-r00*s+r01*c,m10=r10*c+r11*s,m11=-r10*s+r11*c,m20=r20*c+r21*s,m21=-r20*s+r21*c,st=l1/l0-1,ax=a[0],ay=a[1],az=a[2]*sd,f=(q,r0,r1,r2,t)=>{const p=(r0*dx+r1*dy+r2*dz)*st,u=r0+p*dx,v=r1+p*dy,w=r2+p*dz;B[q]=u;B[q+1]=v;B[q+2]=w;B[q+3]=(t-(u*ax+v*ay+w*az))*m;};
 o*=4;f(o,m00,m01,r02,A[0]);f(o+4,m10,m11,r12,A[1]);f(o+8,m20,m21,r22,A[2]*sd);}
// かぶさる形：尾から頭へ、壁をのぼり、屋根をわたり、向こう側へ下りる。体が長いときは、全体で弓なりに包む
function dgDrape(d){const L=46,hw=d.hw,wd=d.wd,H2=Math.PI/2;if(L>wd+hw*1.9){const a=clamp(Math.atan2(hw*2,wd)*1.15,1.1,2.1),r=L/(2*a);return{x:wd/2-Math.sin(a)*r,y:Math.max(1.5,hw+3-r*(1-Math.cos(a))),f:u=>a-2*a*u/L};}
 const up=Math.min(hw,L-wd>0?Math.max(hw*.6,(L-wd)/2):hw),y0=L<hw?Math.max(1,(hw-L)*.5):Math.max(1,hw-up);return{x:-3,y:y0,f:u=>H2*(1-dgS(up-7,up+7,u))-H2*dgS(up+wd-7,up+wd+7,u)};}
/* ---- 描く ---- */
function dgOne(O,WM){const St=WILD.st[O.an];if(!St||St===1||!PDG)return;const H=WILD.D[O.an];if(!H||H===1)return;const sc=O.sz,P=O.ps,dv=Math.hypot(O.x-VEH.x,O.z-VEH.z);
 // 遠い物は、姿勢の計算を2〜3コマに1回にする
 if(!O.bf||(O.bt=(O.bt||0)+1)>=(dv>220?3:dv>90?2:1)){O.bt=0;O.bf=O.bf||new Float32Array(404);O.bq=dgPose(O,H,O.bf);}
 const g=M4.mul(WM,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-O.h),M4.mul(M4.rz((O.pt||0)*(1-P.cu)*(1-P.la)),M4.rx(O.dead?O.side*.16*O.fall:0))))),M=M4.mul(g,M4.tr(0,-(O.dg||0)*O.H*1.25,0)),nr=wldNear(St,M,sc,O.K.u<.05?64:46),near=dv<90&&NIGHT<.7,bl=(23+(H.S.R-23)*P.cu)*H.m*sc,bw=H.S.w*1.15*H.m*sc;
 if(!(O.dg>.3)&&!(P.la>.5))for(const[r,a]of near?(NIGHT>.1?[[.8,.2*NIGHT]]:[]):[[1,.2],[.62,.24]])drawMesh(HU.sh||dgSh(),M4.mul(g,M4.mul(M4.tr(0,.03*sc+(r<1?.012:0),0),huSc(bl*r,1,bw*r))),{alpha:a,noLines:1});
 const u=dgUse(),G=St.G;gl.uniform4fv(u['uSp[0]'],O.bf,0,68);gl.uniform4fv(u['uLg[0]'],O.bf,68,336);gl.uniform4f(u.uDg,H.L,O.K.bug&&O.K.atk?Math.min(1,P.wr+P.la*.25):P.cu,P.nd,O.bq);gl.uniform2f(u.uRt,H.S.R/H.S.h,.93);gl.uniform1f(u.uR,H.R);gl.uniform1f(u.uSc,sc);gl.uniform1f(u.uSat,1.25);gl.uniform4fv(u.uCa,WLDCA);gl.uniform3fv(u['uPa[0]'],dgCols(O));gl.uniform1f(u.uAlpha,1);gl.uniform4f(u.uTint,0,0,0,0);
 const dr=(v,m)=>{gl.uniformMatrix4fv(u.uModel,false,m);gl.bindVertexArray(v.vao);gl.drawElements(gl.TRIANGLES,v.n,gl.UNSIGNED_SHORT,0);WILD.tri=(WILD.tri||0)+v.n/3;};
 gl.uniform1f(u.uTx,0);
 if(near&&!(O.dg>.1)&&!(P.la>.5)){const l=[0,4,8].map(c=>g[c]*LDC[0]+g[c+1]*LDC[1]+g[c+2]*LDC[2]),y=Math.max(.3,Math.abs(l[1]))*Math.sign(l[1]||1),q=M4.id();q[4]=-l[0]/y;q[5]=.02;q[6]=-l[2]/y;const Q=M4.mul(g,M4.mul(M4.tr(0,.05*sc,0),q));gl.uniform1f(u.uFlat,1);gl.uniform4f(u.uTint,.05,.035,.03,1);gl.uniform1f(u.uAlpha,.42*(1-NIGHT));gl.colorMask(false,false,false,false);dr(G.far,Q);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.depthFunc(gl.EQUAL);dr(G.far,Q);gl.depthFunc(gl.LEQUAL);gl.uniform1f(u.uFlat,0);gl.uniform4f(u.uTint,0,0,0,0);gl.uniform1f(u.uAlpha,1);}
 if(nr){gl.uniform1f(u.uTx,1);gl.uniform1f(u.uDet,LAND.n1&&LAND.M?H.N/512*7:0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,G.tx[0]);gl.activeTexture(gl.TEXTURE0);}
 gl.disable(gl.BLEND);dr(nr?G.near:G.far,M);gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
function dgSh(){const F=[],c=[14,11,9];for(let i=0;i<16;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;F.push(polyFace([[0,0,0],[Math.cos(a),0,Math.sin(a)],[Math.cos(b),0,Math.sin(b)]],c,[0,-1,0]));}return HU.sh=fillMesh(mkMesh(),[partOf(F)],{});}
{const h=huOne;huOne=function(O,WM){return O.K.bug?dgOne(O,WM):h(O,WM);};}
/* ---- 群れを出す ---- 出やすさ：山側から平地に多い（作者の決定）。スナフセは砂の多い所 */
{const pl=(q,w)=>/^[CDE]\d/.test(q)&&w.rock<.7?(q[0]==='E'?1.25:q[0]==='D'?1:.6):0;Object.assign(WLDH,{tsuchi:(q,x,z,w)=>pl(q,w)*(w.dune<.7?1.3:.6),kana:(q,x,z,w)=>w.dune<.6?pl(q,w)*1.1:0,iwa:(q,x,z,w)=>w.dune<.5?pl(q,w)*.6:0,mure:(q,x,z,w)=>w.dune<.6?pl(q,w)*.4:0,hari:(q,x,z,w)=>w.dune<.6?pl(q,w)*.3:0,fuse:(q,x,z,w)=>w.dune>.3&&roadFar(x,z)>120?pl(q,w)*.5:0,machi:(q,x,z,w)=>w.dune<.5?pl(q,w)*.04:0});}
const dgKid=O=>O.sz<.75;
function dgMk(k,x,z,sz){const O=huMake(k,x,z),K=O.K;O.sz=sz;O.hl=K.hl*sz;O.hw=K.hw*sz;O.H=K.H*sz;O.W=O.hw*2;O.L=O.hl*2;const f=Math.pow(sz,1.6);for(const z in O.zones){O.zones[z].hp*=f;O.zones[z].ar*=f;}
 Object.assign(O,{ps:{cu:0,ro:0,re:0,wr:0,la:0,ph:Math.random(),am:0,nd:0,dd:0},se:1,al:0,cd:1+Math.random(),fu:K.atk?0:1,dg:K.hide&&wldNt()<.6?K.hide:0});return O;}
{const w0=wldSpawn;wldSpawn=function(k,q,x,z,num){const K=WLDK[k];if(!K.bug)return w0.apply(this,arguments);const b=num||K.num,n=b[0]+((Math.random()*(b[1]-b[0]+1))|0),ad=K.atk?n:Math.max(2,Math.round(n*.38)),mx=K.atk?null:dgMix(k,x,z),g=K.B[0]*2.1+.5;HU.L=HU.L.filter(o=>o.K.gi);WILD.reg=q;const h=Math.random()*6.28,A=[];
  for(let i=0;i<n;i++)for(let t=0;t<8;t++){const kid=i>=ad,M=kid?A[(i-ad)%A.length]:null,a=Math.random()*6.28,d=M?g*(.8+Math.random()*.9):i?g*(.9+Math.sqrt(i)*(.9+Math.random()*.5)):0,u=(M?M.x:x)+Math.cos(a)*d,w=(M?M.z:z)+Math.sin(a)*d,s=kid?.32+Math.random()*.33:.9+Math.random()*.2;if(i&&(!TC.on&&!wldOk(K,u,w)||HU.L.some(o=>Math.hypot(o.x-u,o.z-w)<(o.sz+s)*K.B[0]*.8)))continue;
   const O=dgMk(k,u,w,s);O.h=h+cbRnd(-.6,.6);if(M)O.ma=M;else A.push(O);if(mx){/* 群れは同じ土地の鉱物を食べているが、まだらの出方は1頭ずつ少し違う */const m=mx.slice(),r=Math.random();if(r<.3)[m[1],m[2]]=[m[2],m[1]];else if(r<.45)m[2]=m[0];else if(r<.55)m[1]=m[0];O.mx=m;}HU.L.push(O);break;}
  WILD.reg=null;HU.k=k;DGE.t=8+Math.random()*25;DGE.on=!K.atk&&Math.random()<.45;huPick();return HU.L.filter(o=>!o.K.gi).length;};}
// 群れをねらう捕食者が、少したって現れることがある
const DGE={t:0,on:false};
function dgFoeCome(dt){if(!DGE.on||TC.on||!HU.L.length)return;const k=HU.k;if(!DGK[k]||DGK[k].atk){DGE.on=false;return;}if((DGE.t-=dt)>0)return;const p=DGE.k||(DGE.k={tsuchi:'mure',kana:'mure',iwa:'hari'}[k]);if(!wldReady(p))return;DGE.on=false;DGE.k=null;const T=HU.L.filter(O=>O.an===k&&!O.dead);if(T.length<3||JOBST.active.some(j=>j.tut))return;const M=T[0],K=WLDK[p],a0=Math.atan2(M.z-VEH.z,M.x-VEH.x);
 for(let i=0;i<8;i++){const a=a0+cbRnd(-1.3,1.3),x=M.x+Math.cos(a)*95,z=M.z+Math.sin(a)*95;if(!huOk(x,z))continue;const n=p==='mure'?3+(Math.random()*3|0):1;for(let j=0;j<n;j++){const O=dgMk(p,x+cbRnd(-6,6)*(j?1:0),z+cbRnd(-6,6)*(j?1:0),.9+Math.random()*.2);O.h=a+Math.PI;O.md='prey';HU.L.push(O);}toast(`${K.n}が、${WLDK[k].n}の群れをねらっています`);return;}}
/* ---- 1コマの動き ---- */
const dgDist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),dgTo=(v,w,s)=>v+clamp(w-v,-s,s);
const dgHp=O=>cbLife(O,O.dmg);
// 進む：行けない所をよけ、向きと速さを変え、ほかの個体と重ならないようにする
function dgGo(O,dt,tv,tr,ac){const K=O.K;if(tv>0&&!TC.on)for(const a of[0,.6,-.6,1.2,-1.2,2,-2,2.8]){const h=O.th+a*O.side,g=6+O.v*.9,x=O.x+Math.cos(h)*g,z=O.z+Math.sin(h)*g;if((wldOk(K,x,z)||O.mz&&!chkWater(x,z))&&Math.abs(groundH(x,z)-O.y)<g*.65){O.th=h;break;}if(a===2.8)tv*=.2;}
 O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-tr*dt,tr*dt));O.v=dgTo(O.v,tv,(tv>O.v?ac:ac*1.6)*dt);O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;
 const r0=O.hl+(K.u*DGS[O.an][3]*O.sz-O.hl)*O.ps.cu;for(const q of HU.L)if(q!==O&&!q.gone&&q.K.bug&&!(q.ps.la>0||q.ps.wr>.2||O.ps.wr>.2)){const u=O.x-q.x,w=O.z-q.z,e=Math.hypot(u,w)||.01,r=(Math.max(O.hw,r0*.7)+Math.max(q.hw,q.hl*.7*(1-q.ps.cu)))*.95;if(e<r){const m=Math.min(1,dt*5)*(q.dead?1:.5+.5*(q.sz>O.sz));O.x+=u/e*(r-e)*m;O.z+=w/e*(r-e)*m;}}}
function dgStep(O,dt){const K=O.K,P=O.ps,dx=O.x-VEH.x,dz=O.z-VEH.z,d=Math.hypot(dx,dz)||1,nt=wldNt(),tc=TC.on,calm=tc&&!CB.back,mv=Math.abs(VEH.v||0)>.5;O.t-=dt;let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;const hurt=s>O.last+.01&&!O.nr;O.nr=0;O.last=s;
 if(O.dead){O.fall=Math.min(1,O.fall+dt*1.4);O.v*=Math.max(0,1-dt*4);O.left-=dt*GAMESPEED()/60;for(const k of['re','la','wr'])P[k]=dgTo(P[k],0,dt*1.5);P.cu=dgTo(P.cu,.12,dt*.9);P.ro+=(Math.round(P.ro/6.2832)*6.2832-P.ro)*Math.min(1,dt*4);P.dd=O.fall*(1-P.cu);P.am=0;P.nd=0;O.pa=null;}
 else{if(hurt)for(const q of HU.L)if(q.K.bug&&!q.dead&&(q===O||q.an===O.an&&dgDist(q,O)<80)){if(q.K.atk){if(!calm&&q.md!=='flee'){q.md='hunt';q.st=26;}}else{q.al=9;q.tx=null;if(q===O)q.se-=.12;}}
  if(K.atk)dgPred(O,dt,d,nt,mv,calm);else dgHerb(O,dt,d,nt,mv,calm);}
 if(tc&&TC.loc){const L0=TC.loc;O.x=clamp(O.x,L0.x0+4,L0.x0+TC.LEN-4);O.z=clamp(O.z,L0.z0+4,L0.z0+TC.WID-4);}
 const latch=O.pa&&O.pa.car&&P.la>.3,rr=(23+(DGS[O.an][3]-23)*P.cu)*K.u*O.sz;
 if(!O.dead&&!latch&&!(O.dg>.3)&&d<60){const q=wldBox(O),m=rr*.92+.2;if(q.d<m){const n=q.d>.01?1:0,e=(m-q.d)*Math.min(1,dt*10);O.x+=dx/d*e*(n?1:2);O.z+=dz/d*e*(n?1:2);if(P.cu>.8&&VEH.v>O.v)O.v=Math.min(VEH.v*.9,24);/* 丸い体は、押されると転がる */}}
 oaPush(O);
 {const e=O.hl*.9,c=Math.cos(O.h),n=Math.sin(O.h),k=Math.min(1,dt*7);if(!latch){O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*12);O.pt+=(Math.atan((groundH(O.x+c*e,O.z+n*e)-groundH(O.x-c*e,O.z-n*e))/(2*e))-O.pt)*k;}}
 // 足の運びと転がり
 if(!O.dead){P.am=dgTo(P.am,O.v>.08&&P.cu<.5||P.cu>.5&&O.v>1?1:0,dt*4);P.ph=(P.ph+Math.min(O.v/(12.5*K.u*O.sz),K.u<.05?7:4.5)*dt)%1;if(P.cu>.75){P.ro-=O.v*dt/((DGS[O.an][3]+.7)*K.u*O.sz);}else if(P.ro){const w=Math.round(P.ro/6.2832)*6.2832;P.ro=dgTo(P.ro,w,dt*5);if(Math.abs(P.ro-w)<.001)P.ro=0;}}
 if(P.cu>.6&&O.v>4&&Math.random()<dt*7||O.v>7&&Math.random()<dt*5)CB.fx.push({x:O.x-Math.cos(O.h)*rr,y:O.y+.12,z:O.z-Math.sin(O.h)*rr,r:.22*Math.max(1,rr*.8),gr:1.1,col:[.74,.62,.46],a:.3,life:.8,max:.8,vy:.45});
 if(!O.dead&&!O.gone&&cbWreck(O,O.dmg)){O.dead=true;O.v*=.5;O.left=HUR.keep;O.q=(1-.5*clamp(O.boom/Math.max(1,O.all),0,1))*Math.pow(O.sz,3);dgMin(O);if(!O.by)cbLog(`${O.name}を倒しました`);if(tc){toast(`${O.name}を倒しました`);huPick();return;}
  if(!O.by){wldPop(O.reg,O.an,1);toast(`${O.name}を倒しました。そばで止まると、残骸から回収できます`);if(O.mz)dgMzWon();}huPick();}}
// 倒した草食から採れる、体の色と同じ鉱物（1番目の色が6割、まだらが2割ずつ）。塩はkg
function dgMin(O){if(!O.mx)return;const m={};O.mx.forEach((q,i)=>{const k=DGRES[q];if(k)m[k]=(m[k]||0)+O.K.mnr*Math.pow(O.sz,3)*(i?.2:.6)*(k==='shio'?100:1);});O.mn=Object.entries(m);}
/* 草食：食べる・歩く → 危ないと丸まる → 転がって逃げる（追われるほど疲れて遅くなる） → 疲れきると広がって動けない */
// 群れの真ん中と、そこまでの距離、ふだんの広がり
const DGCN={t:-1,m:{}};
function dgMid(O){if(DGCN.t!==ANIMT||!DGCN.m[O.an]){if(DGCN.t!==ANIMT)DGCN.m={};DGCN.t=ANIMT;let x=0,z=0,n=0;for(const q of HU.L)if(q.an===O.an&&!q.dead&&q.md!=='tire'){x+=q.x;z+=q.z;n++;}DGCN.m[O.an]=n?[x/n,z/n,n]:[O.x,O.z,1];}const M=DGCN.m[O.an];return[M[0],M[1],Math.hypot(M[0]-O.x,M[1]-O.z)||.01,O.K.B[0]*(3+Math.sqrt(M[2])*2.2)+3];}
function dgHerb(O,dt,d,nt,mv,calm){const K=O.K,P=O.ps;let T=null,td=1e9;if(O.hd){/* 包まれている */if(HU.L.indexOf(O.hd)<0||O.hd.dead||!O.hd.pa||O.hd.pa.T!==O)O.hd=null;else{O.v=0;P.cu=dgTo(P.cu,1,dt*2);dgArm(O);return;}}
 if(mv&&d<K.see*(1+.2*nt)){T=VEH;td=d;}for(const q of HU.L)if((q.K.bug?q.K.atk:q.hn&&WLDHN[q.an].eat.includes(O.an))&&!q.dead&&!(q.dg>.3)&&(q.md==='prey'||q.md==='hunt')){const e=dgDist(q,O)-q.hl;if(e<48&&e<td){T=q;td=e;}}
 if(!T&&O.sh&&MKG.A&&MKG.A.dep>-30){const e=Math.hypot(MKG.A.hx-O.x,MKG.A.hz-O.z);if(e<170){T={x:MKG.A.hx,z:MKG.A.hz};td=e;}}/* 殻のまわりの群れは、ベニオニが出ると逃げる */
 if(T){O.al=5;O.tx=T;}
 if(O.md==='tire'){P.cu=dgTo(P.cu,0,dt*.8);dgGo(O,dt,0,1,6);if(!T||td>K.see){O.se+=dt/40;if(O.se>.6){O.md='eat';O.t=4;}}dgArm(O);return;}
 if(O.al>0){O.al-=dt;const X=O.tx||VEH;if(O.md!=='roll'){O.md='roll';O.dl=Math.random()*.5;}if((O.dl-=dt)<0)P.cu=dgTo(P.cu,1,dt*2.2);
  const e=dgDist(X,O)||.01/* 包まれて同じ所にいたあとは0。0で割ると場所が壊れる */;if(e<K.see*1.5)O.se-=dt/(K.ti*(dgKid(O)?.7:1));if(O.se<=0){O.se=0;O.md='tire';if(!O.by&&performance.now()-(WILD.tt||0)>9000){WILD.tt=performance.now();toast(`${O.name}が疲れて動けなくなりました。そばで止まると、生け捕りにできます`);}return;}
  // 群れはだいたい同じ向きへ、少しずつ散って逃げる
  {const C=dgMid(O),n=clamp((e-6)/14,0,1),fx=(O.x-X.x)/e*(1-n)+(C[0]-X.x)/Math.max(1,Math.hypot(C[0]-X.x,C[1]-X.z))*n,fz=(O.z-X.z)/e*(1-n)+(C[1]-X.z)/Math.max(1,Math.hypot(C[0]-X.x,C[1]-X.z))*n,g=clamp((C[2]-C[3])/C[3],0,1.2)*n;O.th=Math.atan2(fz+(C[1]-O.z)/C[2]*g,fx+(C[0]-O.x)/C[2]*g)+Math.sin(ANIMT*.6+O.jt*40)*.3+(O.jt-1)*1.6;}dgGo(O,dt,P.cu>.9?K.run*O.jt*(.45+.55*Math.sqrt(O.se)):0,2.6,7);}
 else{if(P.cu>.05)dgGo(O,dt,0,1,5);if(O.v<.4)P.cu=dgTo(P.cu,0,dt*(P.ro?0:1.3));if(P.cu>.75&&O.v<.4){const w=Math.round(P.ro/6.2832)*6.2832;P.ro=dgTo(P.ro,w,dt*4);if(Math.abs(P.ro-w)<.001)P.ro=0;}
  O.se=Math.min(1,O.se+dt/60);if(O.md==='roll'){O.md='eat';O.t=3+Math.random()*4;}
  if(P.cu<.05){if(O.t<=0){O.md=O.md==='eat'?'walk':'eat';O.t=(O.md==='eat'?6+Math.random()*9:4+Math.random()*6)*(O.md==='eat'?1-.5*nt:1+nt);HU.dir=HU.dir==null?Math.random()*6.28:HU.dir+cbRnd(-.15,.15);O.th=HU.dir+cbRnd(-.5,.5);}
   let tv=O.md==='walk'?K.walk*(1+.6*nt):0;const M=O.ma;if(M&&!M.dead&&!M.gone){const e=dgDist(M,O);if(e>K.B[0]*4.5){O.th=Math.atan2(M.z-O.z,M.x-O.x);tv=K.walk*2.2;}}if(!M||M.gone||M.dead){const C=dgMid(O);if(C[2]>C[3]*1.3){O.th=Math.atan2(C[1]-O.z,C[0]-O.x);tv=K.walk*2.6;}}/* はぐれたら、群れへ戻る */if(O.sh){const g=shPull(O);if(g){O.th=g[0];tv=g[1];}}/* 脱皮殻に寄って食べる（js/mukade-calm.js） */dgGo(O,dt,tv,1.3,3);}}
 dgArm(O);}
// 丸まっている間は、殻が厚くなる（ふつうの機銃では通らない）
function dgArm(O){const b=O.ps.cu>.6;if(b===!!O.bm)return;O.bm=b;const m=(b?O.K.ba:O.K.mm)*(dgKid(O)?.6:1);for(const z in O.zones)O.zones[z].mm=O.zones[z].base=m;}
// 車両から見た場所（向き）を、世界の場所（向き）に直す
function dgOut(l,dir){const S=cbMeS(),o=cbToL(S,[S.x,S.y,S.z]),a=cbToL(S,[S.x+1,S.y,S.z]),b=cbToL(S,[S.x,S.y,S.z+1]),x=l[0]*(a[0]-o[0])+l[1]*(a[2]-o[2]),z=l[0]*(b[0]-o[0])+l[1]*(b[2]-o[2]);return dir?[x,z]:[S.x+x,S.z+z];}
/* かぶさる場所：車両の4つの面を体の幅ごとに区切り、空いているうちで一番近い所を選ぶ（同じ所に重ならないように）。1秒ごとに選び直す */
function dgSlot(O,q,dt){if(O.sl&&(O.slt-=dt)>0)return O.sl;O.slt=.8+Math.random()*.5;const w=O.hw*2.1,hl=q.hl,hw=q.hw,L=[],row=(h,f)=>{const n=Math.max(1,Math.floor(2*h/w));for(let i=0;i<n;i++)f((i+.5-n/2)*Math.min(w*1.05,2*h/n));};
 for(const e of[1,-1]){row(hl,x=>L.push([x,e*hw,0,-e]));if(O.hl<hl*2.5)row(hw,z=>L.push([e*hl,z,-e,0]));}
 let b=null,m=1e9;for(const c of L){let d=Math.hypot(c[0]-q.l[0],c[1]-q.l[2]);for(const o of HU.L)if(o!==O&&!o.dead&&o.sl&&(o.md==='hunt'))if(Math.hypot(o.sl.l[0]-c[0],o.sl.l[1]-c[1])<(O.hw+o.hw)*.95)d+=o.pa?40:12;if(d<m){m=d;b=c;}}
 const p={l:[b[0],b[1]],n:[b[2],b[3]]};p.z=wldZone({l:[b[0],0,b[1]],hl:hl*1.001,hw:hw*1.001,me:q.me});return O.sl=p;}
/* 捕食：歩く → ねらう（草食・車両） → 体を起こす → かぶさって毒針 → 離れる。人はねらわない */
function dgPred(O,dt,d,nt,mv,calm){const K=O.K,P=O.ps,A=K.atk,tc=TC.on,rest=k=>{for(const q of['re','la','wr','nd'])if(q!==k)P[q]=dgTo(P[q],0,dt*2.4);};if(O.fu>0)O.fu-=dt;O.cd-=dt;
 if(O.pa)return dgHug(O,dt,calm);
 if(!calm&&!(!tc&&twnMe())&&O.md!=='hunt'&&O.md!=='flee'&&(tc||mv&&d<(K.md==='amb'&&O.dg>.3?K.see:K.see*(1+.3*nt))&&(O.md!=='prey'||d<30))){O.md='hunt';O.st=24;}
 if(O.md==='hunt'&&(calm||!tc&&(twnMe()/* 街の中では武器が使えないので、追ってこない */||O.st<=0||d>K.see*2.4))){O.md='walk';O.t=8;O.fu=0;}
 if(O.md==='hunt'&&!tc&&!O.mz&&dgHp(O)<.25){O.md='flee';O.t=14;}
 if(K.hide){const w=O.md==='hunt'||O.md==='prey'||O.md==='flee'||nt>.6?0:K.hide,p=O.dg;O.dg=dgTo(O.dg,w,dt*(w?.25:2.2));if(p>.3&&O.dg<=.3){wldPuff(O,16,4);if(O.md==='hunt')toast(`${O.name}が砂の中から出てきました`);huPick();}}
 rest();let tv=0;O.th=O.th||O.h;/* 全速。スナフセは、近くから飛び出す3秒だけ速く、あとは遅い（作者の決定 2026-12-27）。砂にもぐるか、25秒たつと、また飛び出せる */
 let R=K.run;if(K.slow){const T=O.md==='prey'&&O.tg,e=O.md==='hunt'?d:T?dgDist(T,O):1e9;if(O.dg>.6)O.bu=0;else if(O.bu>0||e<45)O.bu=(O.bu||0)+dt;if(O.bu>28)O.bu=0;R=O.bu>0&&O.bu<=3?K.run:K.slow;}
 if(O.md==='flee'){O.th=Math.atan2(O.z-VEH.z,O.x-VEH.x);tv=R*.8;if(O.t<=0)O.md='walk';}
 else if(O.md==='hunt'){if(!tc)O.st-=dt;const q=wldBox(O),r=A.r+O.hl*.9;if(q.me){const p=dgSlot(O,q,dt),P1=dgOut(p.l),n=dgOut(p.n,1),bk=O.hl+A.r*.6,X=P1[0]-n[0]*bk,Z=P1[1]-n[1]*bk,e=Math.hypot(X-O.x,Z-O.z),nr=e<O.hl*.7+1.2;/* まず、かぶさる面の正面へ回りこむ */
   const side=(q.l[0]-p.l[0])*p.n[0]+(q.l[2]-p.l[1])*p.n[1]<0;O.th=nr?Math.atan2(VEH.z-O.z,VEH.x-O.x):shAround(O,X,Z);tv=nr?0:e>8?R*(1+.1*nt):Math.max(K.walk*2.5,Math.min(R,Math.abs(VEH.v)+3));
   if(O.cd<=0&&side&&(nr||q.d<r&&Math.hypot(P1[0]-O.x,P1[1]-O.z)<bk*1.7+1)){O.pa={car:1,s:0,t:0};}}}
 else{// 獲物をさがす
  if(O.md!=='prey'&&!(O.fu>0)&&(O.lk=(O.lk||0)-dt)<0){O.lk=1;let b=null,m=140;for(const q of HU.L)if(q.K.bug&&!q.dead&&!q.gone&&!q.hd&&K.eat.indexOf(q.an)>=0){const e=dgDist(q,O)*(q.md==='tire'?.5:1);if(e<m){m=e;b=q;}}if(b){O.md='prey';O.tg=b;}}
  if(O.md==='prey'){let T=O.tg;if(!T||T.dead||T.gone||T.hd||HU.L.indexOf(T)<0){T=O.tg=null;let m=140;for(const q of HU.L)if(q.K.bug&&!q.dead&&!q.gone&&!q.hd&&K.eat.indexOf(q.an)>=0&&dgDist(q,O)<m){m=dgDist(q,O);O.tg=q;}if(!O.tg){O.md='walk';O.t=6;}}
   else{const e=dgDist(T,O);O.th=shAround(O,T.x,T.z);tv=R;if(e<O.hl+T.hw+A.r*.6&&O.cd<=0){O.pa={T,s:0,t:0};T.hd=null;}}}
  else{if(O.t<=0){O.md=O.md==='walk'?'eat':'walk';O.t=5+Math.random()*7;O.th=O.h+cbRnd(-1,1);}tv=O.md==='walk'&&!(O.dg>.2)?K.walk*(1+.6*nt):0;if(O.mz)tv=O.md==='walk'?K.walk:0;}}
 dgGo(O,dt,tv,O.md==='hunt'||O.md==='prey'?3.2/Math.max(1,K.u*3.4):1.2,K.slow&&R===K.run?24:8);}
// かぶさる動き。s 0 起き上がる・1 倒れこむ・2 包んで刺す・3 離れる
function dgHug(O,dt,calm){const K=O.K,P=O.ps,A=K.atk,H=O.pa,T=H.T,q=wldBox(O),big=1+K.u*.9;H.t+=dt;O.v=0;const face=(x,z,k)=>{O.h=cbWrap(O.h+clamp(cbWrap(Math.atan2(z-O.z,x-O.x)-O.h),-k*dt,k*dt));};
 const end=()=>{H.s=3;H.t=0;if(T&&T.hd===O)T.hd=null;};
 if(H.car?calm||!q.me:!T||T.gone||HU.L.indexOf(T)<0){if(H.s!==3)end();}
 if(H.s===0){P.re=dgTo(P.re,1,dt*2.6/big);P.nd=dgTo(P.nd,1,dt*3);face(T?T.x:VEH.x,T?T.z:VEH.z,3);if(H.t>.55*big){H.s=1;H.t=0;H.x=O.x;H.z=O.z;H.h=O.h;
   if(H.car){// かぶさる面
    const p=O.sl||dgSlot(O,q,9),e=p.n[0]!==0;H.l=p.l;H.n=p.n;H.zn=p.z;const u=1/(K.u*O.sz);P.dr={hw:Math.max(4,q.me.H*.92*u),wd:(e?q.hl:q.hw)*2*u};bjSound(.6);}}
  return;}
 if(H.car&&(H.s===1||H.s===2)){// 車両といっしょに動く：車両から見た場所を、世界の場所に直す
  const S=cbMeS(),p=dgOut(H.l),n=dgOut(H.n,1),X=p[0],Z=p[1],h=Math.atan2(n[1],n[0]);
  if(H.s===1){const u=Math.min(1,H.t/(.3*big)),e=u*u*(3-2*u);if(dgDist(O,{x:X,z:Z})>O.hl*1.3+A.r*2.2+(1-u)*3){end();wldPuff(O,10,O.hw*2);O.cd=1.5;return;}P.la=e;P.re=1-e;O.x=H.x+(X-H.x)*e;O.z=H.z+(Z-H.z)*e;O.h=cbWrap(H.h+cbWrap(h-H.h)*e);if(u>=1){H.s=2;H.t=0;H.k=0;H.sh=0;wldDmg(O,q.me,H.zn,A.d*.8,A.p,'のしかかり');dmgBurst([X,S.y+q.me.H*.6,Z],1);bjSound(.9);wldSay(O);if(performance.now()-(WILD.th||0)>20000){WILD.th=performance.now();toast(`${O.name}が車両にかぶさりました。速く走って振り落とすか、撃ってください`);}}return;}
  O.x=X;O.z=Z;O.h=h;O.y+=(VEH.y-O.y)*Math.min(1,dt*12);O.pt*=1-Math.min(1,dt*6);P.la=1;P.re=0;P.nd=1;const v=Math.abs(VEH.v);VEH.v*=Math.max(0,1-dt*1.1*clamp(O.K.B[0]*O.K.B[1]*60/Math.max(12,STATS.weight||30),.03,.5));/* 重い体がのって、進みにくい */
  H.k+=dt;if(H.k>=1){H.k-=1;const sol=H.t>4;/* 4秒たつと、殻まで溶かす液になる */wldDmg(O,q.me,sol&&Math.random()<.5?'T':H.zn,A.d*(sol?.8:.55),sol?999:A.p,sol?'溶かす液':'毒針');for(let i=0;i<3;i++)CB.fx.push({x:X+cbRnd(-1,1)*O.hw,y:S.y+q.me.H*Math.random(),z:Z+cbRnd(-1,1)*O.hw,r:.2*big,gr:.9,col:[.72,.74,.4],a:.45,life:.9,max:.9,vy:.6});wldSay(O);}
  H.sh+=dt*Math.max(0,(v-5)/9)*(1+Math.min(1.5,Math.abs(cbWrap(VEH.h-(H.vh==null?VEH.h:H.vh)))/Math.max(dt,.001)*1.2));H.vh=VEH.h;
  if(H.sh>K.sh||H.t>K.hold||dgHp(O)<.2){const fell=H.sh>K.sh;end();O.cd=(fell?4:2.5)+Math.random()*2;H.x=O.x;H.z=O.z;H.h=O.h;if(fell)toast(`${O.name}を振り落としました`);}return;}
 if(!H.car&&(H.s===1||H.s===2)){if(H.s===1){const u=Math.min(1,H.t/(.35*big)),e=u*u*(3-2*u);O.x=H.x+(T.x-H.x)*e;O.z=H.z+(T.z-H.z)*e;P.re=1-e;P.wr=e;if(u>.5&&dgDist(T,{x:H.x,z:H.z})>O.hl*2.4+T.hl+4){end();O.cd=1.2;return;}if(u>=1){H.s=2;H.t=0;T.hd=O;T.v=0;bjSound(.4);}return;}
  P.wr=1;P.re=0;P.nd=1;O.x=T.x;O.z=T.z;T.hd=O;
  if(!T.dead){T.by=1;for(const z of['F','L','R','B','T']){T.dmg.z[z]=Math.min(T.zones[z].hp,(T.dmg.z[z]||0)+T.zones[z].hp*dt/11);}T.nr=1;if(d2v(O)<26&&Math.abs(VEH.v)>.5&&!TC.on){end();O.md='hunt';O.st=20;}}
  else{T.q=Math.max(0,T.q-dt*.05*Math.pow(T.sz,3));T.left=Math.max(T.left,1);if(Math.random()<dt*2)CB.fx.push({x:T.x+cbRnd(-1,1)*T.hw,y:T.y+.3,z:T.z+cbRnd(-1,1)*T.hw,r:.25,gr:.8,col:[.74,.75,.45],a:.4,life:1.2,max:1.2,vy:.5});if(T.q<=.02){T.gone=1;O.fu=90;O.md='eat';O.t=12;end();}/* 甲羅まで溶かして食べ尽くす */}
  return;}
 // 離れる
 for(const k of['re','la','wr','nd'])P[k]=dgTo(P[k],0,dt*2.6/big);if(H.car){const b=O.hl*1.25*dt*2.2/big;O.x-=Math.cos(O.h)*b;O.z-=Math.sin(O.h)*b;}if(P.la<=0&&P.wr<=0&&P.re<=0)O.pa=null;}
const d2v=O=>Math.hypot(O.x-VEH.x,O.z-VEH.z);
{const h=huStep;huStep=function(O,dt){return O.K.bug?dgStep(O,dt):h(O,dt);};const s=cbStep;cbStep=function(dt){dgFoeCome(dt);dgMz(dt);return s(dt);};}
/* ---- 生け捕り ---- 疲れて動けない草食のそばで止まると、札にボタンが出る。鉱石箱に積む（重さで数える） */
const dgCap=()=>{let b=null,m=Math.max(L,W)/2+14;for(const O of HU.L)if(O.K.live&&!O.dead&&!O.hd&&O.md==='tire'){const d=d2v(O);if(d<m){m=d;b=O;}}return b;},dgW=O=>O.K.lw*Math.pow(O.sz,3);
{const h0=siteHud;siteHud=function(){let h=h0();if(TC.on||!huWild()||!HU.L.length)return h;const O=dgCap();if(!O)return h;const w=dgW(O),r=capLeft(O.K.live)>=w,mv=Math.abs(VEH.v||0)>.5;return h+(h?'<br>':'')+`<b>${O.name}</b>が疲れて動けません<br><button data-dg="cap" ${mv||!r?'disabled':''} style="pointer-events:auto;min-height:40px;padding:4px 14px;margin:4px 4px 0 0">生け捕りにする（${huKg(w)}）</button>`+(!r?'<span style="color:var(--dim);font-size:13px">鉱石箱が足りません</span>':mv?'<span style="color:var(--dim);font-size:13px">止まると捕まえられます</span>':'');};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-dg]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();const O=dgCap();if(!O||Math.abs(VEH.v||0)>.5)return;const k=O.K.live,w=dgW(O);if(capLeft(k)<w)return;INV[k]=(INV[k]||0)+w;O.gone=1;wldPop(O.reg,O.an,1);saveInv();ecSave();huPick();toast(`${O.name}を生け捕りにしました（${huKg(w)}）。街で売れます`);},true);
/* ---- 街の近くのマチクイと、討伐の仕事 ---- ときどき1頭が街の近くに現れ、4日いて去る。街は壊れない（作者の決定）
   ECO.mz＝{c 街, x, z, d 現れた日, n 次に現れる日} */
const dgMzAt=()=>{const M=ECO&&ECO.mz;return M&&M.c?M:null;};
function dgMzNew(){const T=TOWNS().filter(c=>c.name!=='ガルナ'&&c.name!=='クラーゾ'&&!['ウリガリ','カンダラ','ビダラ'].includes(c.name)/* ウリガリは討伐の仕事を出さない（作者の決定 2026-12-29）。谷の2つの街は、谷に住む別の生物の仕事を足す予定 */),c=T[(Math.random()*T.length)|0];if(!c)return null;for(let i=0;i<40;i++){const a=Math.random()*6.28,r=c.r+330+Math.random()*420,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(huOk(x,z)&&!(wdDep(x,z)>.1))return{c:c.name,x:Math.round(x),z:Math.round(z),d:dayNow()};}return null;}
function dgMzTick(){const M=(ECO=ECO||{v:1}).mz=ECO.mz||{n:dayNow()+2+Math.random()*4},t=dayNow();if(M.n!=null&&M.n-t>12)M.n=t+4;/* 開き直して日付が戻ったとき */if(M.c){if(t<M.d)M.d=t;if(t-M.d>4){for(const j of JOBST.active.filter(j=>j.type==='hunt'&&!j.done)){JOBST.active=JOBST.active.filter(q=>q!==j);toast(`${M.c}の近くのマチクイは、去っていきました。討伐の依頼は取り消しです`);}HU.L=HU.L.filter(O=>!O.mz||O.dead);saveJobs();ECO.mz={n:t+3+Math.random()*5};ecSave();}}
 else if(t>=M.n){const N=dgMzNew();if(N){ECO.mz=N;ecSave();}else M.n=t+.2;}}
let dgMt=0;function dgMz(dt){if(BUILDMODE||TC.on||!huWild()||(dgMt-=dt)>0)return;dgMt=1.3;dgMzTick();const M=dgMzAt();if(!M||SITE.cur||HU.tc||JOBST.active.some(j=>j.tut)||HU.L.some(O=>O.mz))return;const d=Math.hypot(M.x-VEH.x,M.z-VEH.z);if(d>900||HU.L.some(O=>!O.K.gi&&d2v(O)<200)||!wldReady('machi'))return;HU.L=HU.L.filter(O=>O.K.gi);const O=dgMk('machi',M.x,M.z,1);O.mz=1;O.md='walk';HU.L.push(O);huPick();toast(`${M.c}の近くに、マチクイがいます（約${Math.round(d/50)*50}m）`);}
function dgMzWon(){const M=dgMzAt();if(!M)return;let n=0;for(const j of JOBST.active)if(j.type==='hunt'){j.done=1;n=1;}if(!n)addRep(M.c,9);toast(n?`マチクイを倒しました。${M.c}の警護ギルドへ報告しましょう`:`マチクイを倒しました。${M.c}の信用が上がりました`);ECO.mz={n:dayNow()+4+Math.random()*6};saveJobs();ecSave();}
JTYPE.hunt='討伐';
{const o0=offers;offers=function(c){const L=o0(c),M=dgMzAt(),k=M&&'mz:'+M.c+':'+Math.floor(M.d*100);if(M&&M.c===c.name&&!JOBST.taken[k]&&JOBST.tut!==1&&!JOBST.active.some(j=>j.type==='hunt'))L.unshift({type:'hunt',x:M.x,z:M.z,reward:Math.round(PX.job.hunt*guildMul('guard')/10)*10,key:k,from:c.name});return L;};
 const t0=jobTitle;jobTitle=function(j){return j.type==='hunt'?`${j.from}の近くに現れたマチクイを倒す`:t0(j);};}
for(const k of['mure','hari','fuse','machi'])WLDK[k].zn=WLDK[k].zn||{F:'顔',B:'尻',L:'左の殻',R:'右の殻',T:'背中',GL:'左の脚',GR:'右の脚'};
