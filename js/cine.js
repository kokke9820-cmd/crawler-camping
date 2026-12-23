'use strict';
/* 映画の風景（作者の指示 2026-12-23「プロシージャルな砂のマテリアル、ボリューメトリックライティングで映画的に」）
   運転中の絵（風景・車両・土ぼこり）を1枚の別の絵に描き、最後に1度だけ仕上げて画面へ移す。ペン画と同じ入れ物を使うので、メモリは増えない。
   1) 空気：目から奥へ進みながら、影の絵を調べて、日の当たる砂ぼこりだけを光らせる（小さい絵で計算し、奥行きを見てなじませる）
   2) にじみ：明るい所だけを小さい絵に集めて、ぼかして重ねる
   3) 仕上げ：遠くの霞の逆光・日の円盤・色調・周辺の暗さ・細かい粒。空は後ろの絵のままなので、ここでは透ける色として重ねる
   砂の質感は地面のシェーダー（js/map.js の cnSand・cnLit）。見た目の値は js/tune.js の cn〜 */
const CINE={on:true,act:false,bad:false,w:0,h:0};
const LOOKS=[['cine','映画'],['pen','ペン画'],['plain','ふつう']];
let LOOK='cine';
// 風景の見せ方。前からの「ペン画」の切り替えは、このうちの1つになる
function lookSet(v,keep){if(!LOOKS.some(l=>l[0]===v))v='cine';LOOK=v;CINE.on=v==='cine';PEN.on=v==='pen';document.body.classList.toggle('cine',CINE.on);if(!keep)try{localStorage.setItem('crawlerLook',v);}catch(e){}}
{let v=null;try{v=localStorage.getItem('crawlerLook');}catch(e){}lookSet(v||'cine',true);}
// 運転中の画面の重なり：枠を薄くして、景色の色を通す（警告の札は読みやすいまま）
{const st=document.createElement('style');st.textContent=`
body.drv.cine #hudTop,body.drv.cine #hudCards .hc:not(.wr){background:rgba(26,18,11,.56);border-color:rgba(240,214,170,.22);box-shadow:none;text-shadow:0 1px 3px rgba(0,0,0,.75)}
body.drv.cine #hudTop{border-radius:16px;--dim:#e2d6c0}
body.drv.cine #minimap{opacity:.88;border-color:rgba(240,214,170,.28);border-radius:14px}`;document.head.appendChild(st);}
const lookName=()=>LOOKS.find(l=>l[0]===LOOK)[1];
const cineUse=()=>CINE.on&&TN.cnOn&&!CINE.bad&&DRIVE.on&&!THUMBING&&landOn()&&!landTC();
const CN_HEAD=`#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DShadow;
uniform vec2 uF,uNF;uniform vec3 uR,uU,uW,uEye,uSun;
float lin(float d){d=d*2.-1.;return 2.*uNF.x*uNF.y/((uNF.y+uNF.x)-d*(uNF.y-uNF.x));}
vec3 ray(vec2 v){vec2 n=v*2.-1.;return uW+uR*(n.x/uF.x)+uU*(n.y/uF.y);} // 奥行き1あたりの進み
float hg(float c,float g){float k=1.+g*g-2.*g*c;return(1.-g*g)/(k*sqrt(k));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
// 空気。o.rgb＝日の光を受けて光る量（単色の割合）と届く光、o.a＝向こうの見え方
const CN_VOL=CN_HEAD+`
uniform sampler2D uC,uD,uN1;uniform sampler2DShadow uS0,uS1,uS2;uniform mat4 uM0,uM1,uM2;uniform vec2 uRes;uniform vec4 uP,uVeh,uSp,uLp[6],uLd[6];uniform float uSt;uniform int uLn;out vec4 o;
bool inb(vec3 c){return c.x>.004&&c.y>.004&&c.x<.996&&c.y<.996&&c.z<1.&&c.z>0.;}
float sh(vec3 p){vec3 a=(uM0*vec4(p,1.)).xyz;float s=1.;if(inb(a))s=texture(uS0,a);else{a=(uM1*vec4(p,1.)).xyz;if(inb(a))s=mix(texture(uS1,a),1.,smoothstep(.4,.49,max(abs(a.x-.5),abs(a.y-.5))));}
 a=(uM2*vec4(p,1.)).xyz;if(inb(a))s=min(s,texture(uS2,a));return s;}
void main(){vec2 v=gl_FragCoord.xy/uRes;float z=lin(textureLod(uD,v,0.).r);vec3 r=ray(v);float l=length(r),D=min(z*l,1400.);vec3 d=r/l;
 float j=ign(gl_FragCoord.xy),T=1.,I=0.,A=0.,M=0.,pr=0.;int n=int(uSt);
 for(int i=0;i<24;i++){if(i>=n)break;float a=(float(i)+1.)/uSt,e=D*a*a*(.35+.65*a),st=e-pr,t=mix(pr,e,j);pr=e;vec3 p=uEye+d*t;
  float y=p.y-uVeh.w;vec2 q=vec2(p.x*uVeh.x-p.z*uVeh.y,p.x*uVeh.y+p.z*uVeh.x)+uSp.zw; // 世界に貼り付く位置
  float f=exp(-max(y,0.)/26.),m=textureLod(uN1,q/340.-uP.z*vec2(.8,.6)/340.+y*.0011,2.).r*.6+textureLod(uN1,q/110.-uP.z*vec2(.8,.6)*1.5/110.-y*.004,2.).g*.4;
  float k=uP.x*(f*(.25+1.9*smoothstep(.3,.72,m))+.10*exp(-max(y,0.)/160.));
  float al=1.-exp(-k*st),w=T*al;I+=w*sh(p);A+=w;M+=w*m;T*=1.-al;}
 // 車両のまわりに立つ砂ぼこり：近くだけを細かく進むので、車体や荷物の影が、空気の中の筋になって見える
 if(uP.y>0.){float E=min(D,72.),s=E/6.;for(int i=0;i<6;i++){vec3 p=uEye+d*(float(i)+j)*s;float y=max(p.y-uVeh.w,0.);vec2 q=vec2(p.x*uVeh.x-p.z*uVeh.y,p.x*uVeh.y+p.z*uVeh.x)+uSp.zw;
  float m=textureLod(uN1,q/46.-uP.z*vec2(.8,.6)/46.+y*.013,2.).r,al=uP.y*exp(-dot(p.xz,p.xz)/1300.-y/8.)*(.35+1.3*smoothstep(.3,.7,m))*s;al=1.-exp(-al);float w=al*(1.-A);I+=w*sh(p);A+=w;M+=w*m;}}
 // 稜線のかげから差す光：空の見えている所を、日の方へたどる
 float g=1.;if(uSp.x>-9.&&dot(d,uSun)>.25){g=0.;vec2 s=(uSp.xy-v)/12.;float w=1.,W=0.;for(int i=0;i<12;i++){vec2 q=v+s*(float(i)+j);float k=q.x<0.||q.x>1.||q.y<0.||q.y>1.?1.:1.-textureLod(uC,q,0.).a;g+=k*w;W+=w;w*=.93;}g=mix(1.,g/W,smoothstep(.25,.45,dot(d,uSun)));}
 // 夜の灯り：前照灯の光の筋（灯りの近くだけを、細かく進む）
 vec3 L=vec3(0.);for(int i=0;i<6;i++){if(i>=uLn)break;vec3 a=uLd[i].xyz,q=uLp[i].xyz-uEye;float b=dot(a,d),k2=max(1.-b*b,.02),U=clamp((b*dot(q,d)-dot(q,a))/k2,0.,34.),tc=dot(q+a*U,d),hw=(.5+U*.62)/max(sqrt(k2),.3),t0=max(tc-hw,0.),t1=min(tc+hw,z*l);if(t1<=t0)continue; // 光の軸にいちばん近い所の前後だけを調べる
  float st=(t1-t0)/10.;for(int k=0;k<10;k++){vec3 e=uEye+d*(t0+(float(k)+j)*st)-uLp[i].xyz;float r2=dot(e,e),r1=sqrt(r2)+.001;L[i<2?0:1]+=st*smoothstep(uLd[i].w,mix(uLd[i].w,1.,.7),dot(e,uLd[i].xyz)/r1)/(.12+r1*.30)*exp(-r1*.075)*uLp[i].w;}}
 o=vec4(sqrt(clamp(I,0.,1.)),sqrt(clamp(A,0.,1.)),uLn>0?sqrt(clamp((L.x+L.y)*.05,0.,1.)):g,A>.001?M/A:.5);}`;
// 小さい絵のざらつきを、奥行きの近い所だけでならす（4×4で、粒の模様がちょうど消える）
const CN_BLR=CN_HEAD+`
uniform sampler2D uC,uD;uniform vec2 uRes;out vec4 o;
void main(){vec2 p=gl_FragCoord.xy;float z=lin(textureLod(uD,p/uRes,0.).r);vec4 s=vec4(0.);float W=0.;
 for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=(clamp(p+vec2(x,y),vec2(.5),uRes-.5))/uRes;float w=1./(.02+abs(lin(textureLod(uD,q,0.).r)-z)/z);s+=textureLod(uC,q,0.)*w;W+=w;}o=s/W;}`;
// にじみ：明るい所を取り出しながら縮める → 広げながら足す
const CN_DWN=CN_HEAD+`
uniform sampler2D uC;uniform vec2 uRes;uniform vec4 uP;out vec4 o;
vec3 g(vec2 v){vec4 c=textureLod(uC,v,0.);if(uP.x<.5)return c.rgb;vec3 k=c.rgb*c.a;float l=max(k.r,max(k.g,k.b));return k*smoothstep(uP.y,uP.y+.3,l);}
void main(){vec2 v=gl_FragCoord.xy/uRes,e=1./uRes;o=vec4((g(v)*4.+g(v+e*vec2(.5,.5))+g(v+e*vec2(-.5,.5))+g(v+e*vec2(.5,-.5))+g(v+e*vec2(-.5,-.5)))/8.,1.);}`;
const CN_UPS=CN_HEAD+`
uniform sampler2D uC;uniform vec2 uRes;uniform vec4 uP;out vec4 o;
void main(){vec2 v=gl_FragCoord.xy/uRes,e=.5/uRes*2.;vec3 s=vec3(0.);s+=textureLod(uC,v+e*vec2(1.,0.),0.).rgb+textureLod(uC,v-e*vec2(1.,0.),0.).rgb+textureLod(uC,v+e*vec2(0.,1.),0.).rgb+textureLod(uC,v-e*vec2(0.,1.),0.).rgb;
 s+=2.*(textureLod(uC,v+e*.5,0.).rgb+textureLod(uC,v-e*.5,0.).rgb+textureLod(uC,v+e*vec2(.5,-.5),0.).rgb+textureLod(uC,v+e*vec2(-.5,.5),0.).rgb);o=vec4(s/12.,uP.x);}`;
const CN_FIN=CN_HEAD+`
uniform sampler2D uC,uD,uV,uB;uniform vec2 uRes,uVR;uniform vec3 uHz,uSC,uAm,uAir;uniform vec4 uG,uK,uL,uLp[6],uLd[6];uniform int uLn;uniform float uWk;out vec4 o;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 look(vec3 c){float l=lum(c);c=mix(vec3(l),c,uG.x*mix(1.,.86,smoothstep(.55,1.,l)));                    // 明るい所ほど色が抜ける（日に焼けた砂）
 c=mix(c,c*c*(3.-2.*c),uG.y);                                                                                // 明暗の差
 l=lum(c);c*=mix(vec3(.93,.98,1.06),vec3(1.035,1.,.925),smoothstep(.06,.62,l));vec3 h=max(c-.66,0.);return min(c,vec3(.66))+.27*(1.-exp(-h/.27));}                     // 影は少し冷たく、日なたは生成り色
void main(){vec2 v=gl_FragCoord.xy/uRes;vec4 C=textureLod(uC,v,0.);float z=lin(textureLod(uD,v,0.).r);vec3 r=ray(v);float rl=length(r);vec3 d=r/rl;float sky=1.-C.a;
 // 小さい絵を、奥行きの近い点を選んで広げる
 vec2 q=v*uVR-.5,f=fract(q);q=floor(q);vec4 V=vec4(0.);float W=0.;for(int i=0;i<4;i++){vec2 e=vec2(i&1,i>>1),u=(clamp(q+e,vec2(0.),uVR-1.)+.5)/uVR;float w=((e.x>.5?f.x:1.-f.x)*(e.y>.5?f.y:1.-f.y)+.01)/(.03+abs(lin(textureLod(uD,u,0.).r)-z)/z);V+=textureLod(uV,u,0.)*w;W+=w;}V/=W;
 float I=V.r*V.r,A=V.g*V.g,sf=uLn>0?1.:V.b;
 float c=dot(d,uSun),ph=hg(c,.68)*.16+.30,gl=hg(c,.86)*.035,el=max(d.y,0.); // 日に近い向きほど、ほこりが光る
 vec3 P=max(C.rgb-uHz*sky,0.);                                              // 描いた所だけの色（透ける分の地の色を引く）
 P=look(P/max(C.a,.004))*C.a;float B=C.a;
 // 前照灯が照らす所（灯りの足もとも、弱く照らす）
 vec3 lamp=vec3(1.,.76,.44);if(uLn>0&&C.a>.5&&z<90.){vec3 p=uEye+r*z;float s=0.;for(int i=0;i<6;i++){if(i>=uLn)break;vec3 e=p-uLp[i].xyz;float r2=dot(e,e),r1=sqrt(r2)+.001;s+=smoothstep(uLd[i].w,mix(uLd[i].w,1.,.8),dot(e,uLd[i].xyz)/r1)/(1.+r2*.012)*uLp[i].w;s+=.34*smoothstep(-.05,.7,dot(e,uLd[i].xyz)/r1)/(1.+r2*.10)*uLp[i].w;}s*=.75;P+=(mix(P,vec3(lum(P)),.75)*4.+.015)*lamp*min(s,1.6);}
 // 逆光のふちの光：日の側のとなりが遠くへ抜けている所（車体や岩のふち）だけ、細く光らせる
 if(C.a>.5&&z<70.&&c>.05){vec2 o2=vec2(dot(uSun,uR),dot(uSun,uU));o2=o2/max(length(o2),.01)*uG.w/uRes;float zn=lin(textureLod(uD,v+o2,0.).r);P+=uSC*.95*uL.x*smoothstep(.08,.35,(zn-z)/z)*smoothstep(.05,.8,c)*(1.-min(P,1.));}
 // 遠くの霞：日の側は明るく、反対側は少し沈む
 float D=z*rl,far=C.a>.5?1.-exp(-pow(D/uAir.x,uAir.y)):1.,wh=uL.x*min(gl*1.5+hg(c,.5)*.028,.75)*mix(.35,1.,sf);
 vec3 sun=uSC/max(max(uSC.r,uSC.g),max(uSC.b,.01)),hot=mix(sun,vec3(1.,.97,.9),.35)*uL.w;
 float a=far*wh*mix(1.,exp(-el*3.2),sky);P=P*(1.-a)+hot*a;B=B*(1.-a)+a;
 // 空：地平線の近くの、乾いた砂ぼこりの幕。遠い地面にも同じ幕をかけて、地平線の境目を溶かす
 // 地面をはう砂ぼこりの層：100〜150m先の丘の端までに厚くして、600m以上先の奥との段差を溶かす。遠い岩山は、高い所もうっすら霞ませる
 // 層は地面の近くにだけある：高い所から見下ろすとき（uEye.y＝車両の地面からの高さ）と、高い物の上の方では薄くする。向きだけで決めると、街の壁に水平の白い帯が出る。ずっと遠くと砂嵐では、空と合わせるため高さで変えない
 float hk=mix(28./(28.+max(uEye.y-8.,0.)),1.,uWk*.8),ht=C.a>.5?mix(exp(-max(uEye.y+d.y*D-6.,0.)/32.),1.,max(smoothstep(900.,3500.,D),uWk)):1.;hk*=ht;
 float lw=min(1.,uK.w*1.5),gv=(C.a>.5?smoothstep(mix(48.,8.,uWk),mix(135.,95.,uWk),D):uWk)*exp(-abs(d.y)*mix(11.,4.,uWk))*lw*hk,vl=(C.a>.5?smoothstep(mix(110.,6.,uWk),mix(1100.,85.,uWk),D):1.)*uK.w*exp(-abs(d.y)*mix(9.,5.,uWk))*hk;vl=max(vl,gv);if(C.a>.5)vl=max(vl,.55*lw*smoothstep(1500.,6000.,D));vec3 dust=mix(uHz,hot*.92,min(.6,wh*.8));P=P*(1.-vl)+dust*vl;B=B*(1.-vl)+vl;
 // 日の円盤：砂嵐のときは白い円だけが見える
 if(uL.y>.001&&dot(uSun,uW)>.05){float s=length(r-uSun/max(dot(uSun,uW),.05)),k=sky*uL.y*(smoothstep(.0175,.0095,s)+.80*exp(-s*24.)+.30*exp(-s*5.5));k=min(k,1.);P=P*(1.-k)+mix(hot,mix(sun,vec3(1.,.98,.93),.8)*max(uL.w,.97),smoothstep(.03,.012,s))*k;B=B*(1.-k)+k;}
 // 手前の空気
 vec3 li=uSC*I*ph*uL.z+uAm*A*mix(.72,.16+1.8*V.a,uWk);P=P*(1.-A*.9)+li;B=B*(1.-A*.9)+A*.9;
 // 砂嵐：手前の空気の厚みは空と地面で違うので、最後にもう一度なじませて水平線を消す
 float gw=gv*uWk*.85;P=mix(P,dust,gw);B=mix(B,1.,gw);
 if(uLn>0){float g=V.b*V.b;g=min(g*uK.z,1.);P+=lamp*g*.8*uL.z*(1.-min(P,1.));B=max(B,g*.8);}
 vec3 bl=textureLod(uB,v,0.).rgb*uK.x;P+=bl*(1.-min(P,1.));B=max(B,min(1.,lum(bl)));
 vec2 u=(v-.5)*vec2(1.,.82);float vg=1.-uK.y*smoothstep(.0,.72,dot(u,u)*1.35);P*=vg;B=1.-(1.-B)*vg;          // 周辺をゆるく暗く
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;B=clamp(B,0.,1.);
 vec3 k=P/max(B,.004);float mx=max(k.r,max(k.g,k.b));if(mx>1.)k=mix(k/mx,vec3(1.,.985,.95),min(.4,(mx-1.)*.35)); // 明るすぎる所は、色の割合を保って抑える（1色ずつ切れると、空に黄色い輪が出る）
 k+=n*(uG.z*(.6+.8*(1.-lum(k)))+1./255.);o=vec4(k,B);}`;
// 夜の灯り：前の2つと、向きのある灯り（投光器など）を4つまで。[場所と強さ]・[向きと広がり]
function cineLamps(){const A=new Float32Array(24),B=new Float32Array(24);let n=0;const on=VT.on,k=smooth01((NIGHT-.25)/.3);if(k<=0)return{n,A,B};VT.on=true;
  const put=(p,d,c,s)=>{if(n>5)return;const a=vtx(p),b=vtx(p.map((v,i)=>v+d[i])),q=norm(b.map((v,i)=>v-a[i]));A.set([...a,s*k],n*4);B.set([...q,c],n*4);n++;};
  for(const s of[-1,1])put([FRONT*(L/2+1.3),effClear()+.6,s*(W/2-.3)],[FRONT,-.075,s*.05],.84,1);
  for(const g of VS.lv)for(const L of[g.wf,g.nw])for(const p of L)if(p.beam&&n<6)put([p.cx,p.cy,p.cz],p.beam,.88,.55);for(const p of VS.base)if(p.beam&&n<6)put([p.cx,p.cy,p.cz],p.beam,.88,.55);
  VT.on=on;return{n,A,B};}
function cineProg(fs){const p=mkProg(PEN_VS,fs);return p;}
for(const f of[CN_VOL,CN_BLR,CN_DWN,CN_UPS,CN_FIN])glPre(PEN_VS,f,null,1); // 裏で準備しておく（運転を始めたときに固まらないように）
function cineTex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('fb');return{t,f,w,h};}
function cineSize(w,h){const N=CINE,dv=Math.max(2,Math.round(w/470));if(!penSize(w,h))throw new Error('fb');if(N.w===w&&N.h===h&&N.v0)return;
  for(const x of[N.v0,N.v1,...(N.b||[])])if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f);}
  const c=(a,k)=>Math.max(2,Math.ceil(a/k));gl.activeTexture(gl.TEXTURE4);N.v0=cineTex(c(w,dv),c(h,dv));N.v1=cineTex(c(w,dv),c(h,dv));N.b=[2,4,8,16].map(k=>cineTex(c(w,dv*k),c(h,dv*k)));gl.activeTexture(gl.TEXTURE0);N.w=w;N.h=h;}
// 描き始め：landBegin のあとに呼ぶ
function cineBegin(sky,fa){const N=CINE;N.act=false;if(!cineUse())return;
  try{if(!PEN.nz){PEN.nz=penNoise();PEN.vao=gl.createVertexArray();}if(!N.p)N.p={vol:cineProg(CN_VOL),blr:cineProg(CN_BLR),dwn:cineProg(CN_DWN),ups:cineProg(CN_UPS),fin:cineProg(CN_FIN)};cineSize(glc.width,glc.height);}
  catch(e){console.warn('cine',e);N.bad=true;toast('この端末では「映画」の見せ方が使えないので、「ふつう」で描きます');gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return;}
  N.act=true;N.fa=fa;gl.bindFramebuffer(gl.FRAMEBUFFER,PEN.fm);gl.viewport(0,0,N.w,N.h);gl.clearColor(HAZE[0]/255,HAZE[1]/255,HAZE[2]/255,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // 透ける物を重ねても、下の絵の濃さが減らないようにする（減ると、ガラスや土ぼこりの所だけ後ろの空が透ける）
  gl.blendFunc=(a,b)=>gl.blendFuncSeparate(a,b,b===gl.ONE?gl.ZERO:gl.ONE,b===gl.ONE?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}
function cineAbort(){if(CINE.act){CINE.act=false;delete gl.blendFunc;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}}
// 描き終わり：仕上げて画面へ移す
function cineEnd(sky){const N=CINE,P=PEN;if(!N.act)return;cineAbort();const w=N.w,h=N.h,q=LAND.q,f=2*focal/CH,B=(i,t)=>{gl.activeTexture(gl.TEXTURE4+i);gl.bindTexture(gl.TEXTURE_2D,t);};
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.fm);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.ft);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(P.vao);
  const S=LDC,k=LAND.shk,wk=WX.fk||0,st=WX.k,wd=WX.wd*(1-WX.ar),nt=WX.nt,go=(p,o,T)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);gl.viewport(0,0,o?o.w:w,o?o.h:h);const u=p.u;gl.useProgram(p.p);T.forEach(([n,t],i)=>{B(i,t);gl.uniform1i(u[n],4+i);});gl.uniform2f(u.uRes,o?o.w:w,o?o.h:h);
    if(u.uF)gl.uniform2f(u.uF,f/(CW/CH),f);if(u.uNF)gl.uniform2f(u.uNF,1,N.fa);if(u.uR){gl.uniform3fv(u.uR,RT);gl.uniform3fv(u.uU,UP);gl.uniform3fv(u.uW,FW);}if(u.uEye)gl.uniform3fv(u.uEye,eye);if(u.uSun)gl.uniform3fv(u.uSun,S);return u;},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  // 日の画面の中の場所（後ろ向きなら使わない）
  const sz=S[0]*FW[0]+S[1]*FW[1]+S[2]*FW[2],sx=sz>.12?[.5+.5*f/(CW/CH)*(S[0]*RT[0]+S[1]*RT[1]+S[2]*RT[2])/sz,.5+.5*f*(S[0]*UP[0]+S[1]*UP[1]+S[2]*UP[2])/sz]:[-99,0];
  const lp=cineLamps(),lamps=u=>{gl.uniform1i(u.uLn,lp.n);if(u['uLp[0]']){gl.uniform4fv(u['uLp[0]'],lp.A);gl.uniform4fv(u['uLd[0]'],lp.B);}};
  // 日が低いほど・速く走るほど、車両のまわりの砂ぼこりが濃い
  const near=TN.cnDust*TN.cnShft*(1-nt)*(1-st)*clamp(k*1.3,0,1)*(1-smooth01((S[1]-.12)/.5)*.8)*(.0095+.0125*clamp(Math.abs(VEH.v||0)*3.6/(3*DRIVE_TEST)/35,0,1));
  const lt=Math.min(1.1,(sky.light[0]+sky.light[1]+sky.light[2])/3);
  {const u=go(N.p.vol,N.v0,[['uD',P.td],['uC',P.tc]]);const X={uN1:8,uS0:11,uS1:12,uS2:13};for(const n in X)gl.uniform1i(u[n],X[n]);gl.uniformMatrix4fv(u.uM0,false,LAND.M[0]);gl.uniformMatrix4fv(u.uM1,false,LAND.M[1]);gl.uniformMatrix4fv(u.uM2,false,LAND.vm||MODEL_ID);
    gl.uniform4f(u.uP,.0009*TN.cnDust*(1+11*st+.4*WX.wm),near>.0002?near:0,ANIMT*3.2*TN.cnWind%34816,0);gl.uniform4f(u.uVeh,Math.cos(VEH.h),Math.sin(VEH.h),0,0);gl.uniform4f(u.uSp,sx[0],sx[1],VEH.x%37400,VEH.z%37400);gl.uniform1f(u.uSt,q>1?8:q?6:5);lamps(u);tri();}
  go(N.p.blr,N.v1,[['uC',N.v0.t],['uD',P.td]]);tri();
  const b=N.b,n=q>1?4:q?3:2;{let s=P.tc;for(let i=0;i<n;i++){const u=go(N.p.dwn,b[i],[['uC',s]]);gl.uniform4f(u.uP,i?0:1,.86-.42*nt,0,0);tri();s=b[i].t;}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.SRC_ALPHA);for(let i=n-1;i>0;i--){const u=go(N.p.ups,b[i-1],[['uC',b[i].t]]);gl.uniform4f(u.uP,.6,0,0,0);tri();}gl.disable(gl.BLEND);}
  {const u=go(N.p.fin,null,[['uC',P.tc],['uD',P.td],['uV',N.v1.t],['uB',b[0].t]]),sun=clamp(k*1.25-.1,0,1)*(1-.9*wd);
    gl.uniform2f(u.uVR,N.v1.w,N.v1.h);gl.uniform3fv(u.uHz,HAZE.map(v=>v/255));const sc=LAND.sc.map((v,i)=>v*sky.light[i]*(k*.9+.1));gl.uniform3fv(u.uSC,sc);gl.uniform3fv(u.uAm,HAZE.map(v=>v/255));gl.uniform3f(u.uAir,LAND.air[0]*.8,LAND.air[1],0);
    gl.uniform4f(u.uG,TN.cnSat*(1-.38*nt),TN.cnCon,TN.cnGrn*.035,Math.max(1,2.2*LITEH.k)/* ふちの光の幅：粗く描くときも、画面での太さを変えない */);gl.uniform4f(u.uK,TN.cnBlm*(.36+.19*nt),TN.cnVig,1.5+1.6*st,Math.min(.96,TN.cnDust*(.58*(1-wd)*(1-.25*nt)+.9*st)));
    gl.uniform4f(u.uL,TN.cnGlow*Math.max(sun,.8*st*(1-nt)),TN.cnGlow*Math.max(sun,st*(1-nt)*.9)*(1-wd),TN.cnShft,clamp(lt*1.15,.12,1.05));lamps(u);gl.uniform1f(u.uWk,clamp(Math.max(st,wk),0,1));tri();}
  gl.enable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);}
