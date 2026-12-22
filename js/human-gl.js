'use strict';
/* 人の体（js/human.js）：形の表と、服・顔・髪を描く計算。game.js のシェーダーに入れるので、game.js の前に読む。
   体の形は MakeHuman の公開データ（CC0）から作った。作る道具は D:\Documents\voxel-tools\human */
const HMETA={"n":8806,"nB":2306,"nb":70,"nt":17600,"ntB":4600,"nq":4464,"S":8000,"bones":[["root",-1],["spine05",0],["spine04",1],["spine03",2],["spine02",3],["spine01",4],["clavicle.L",5],["clavicle.R",5],["shoulder01.L",6],["upperarm01.L",8],["upperarm02.L",9],["lowerarm01.L",10],["lowerarm02.L",11],["wrist.L",12],["finger1-1.L",13],["shoulder01.R",7],["upperarm01.R",15],["upperarm02.R",16],["lowerarm01.R",17],["lowerarm02.R",18],["wrist.R",19],["finger1-1.R",20],["finger1-2.L",14],["finger1-2.R",21],["finger1-3.L",22],["finger1-3.R",23],["finger2-1.L",13],["finger2-1.R",20],["finger2-2.L",26],["finger2-2.R",27],["finger2-3.L",28],["finger2-3.R",29],["finger3-1.L",13],["finger3-1.R",20],["finger3-2.L",32],["finger3-2.R",33],["finger3-3.L",34],["finger3-3.R",35],["finger4-1.L",13],["finger4-1.R",20],["finger4-2.L",38],["finger4-2.R",39],["finger4-3.L",40],["finger4-3.R",41],["finger5-1.L",13],["finger5-1.R",20],["finger5-2.L",44],["finger5-2.R",45],["finger5-3.L",46],["finger5-3.R",47],["pelvis.L",0],["upperleg01.L",50],["upperleg02.L",51],["lowerleg01.L",52],["lowerleg02.L",53],["foot.L",54],["pelvis.R",0],["upperleg01.R",56],["upperleg02.R",57],["lowerleg01.R",58],["lowerleg02.R",59],["foot.R",60],["neck01",5],["neck02",62],["neck03",63],["head",64],["toe1-1.L",55],["toe1-1.R",61],["toe2-1.L",55],["toe2-1.R",61]],"shapes":["female_min_min","female_min_max","female_min_mid","female_average_min","female_average_max","female_average_mid","female_max_min","female_max_max","female_max_mid","male_min_min","male_min_max","male_min_mid","male_average_min","male_average_max","male_average_mid","male_max_min","male_max_max","male_max_mid"],"info":{"femaleminmin":1.1936,"femaleminmax":2.2831,"femaleminmid":1.5605,"femaleaveragemin":1.1925,"femaleaveragemax":2.2818,"femaleaveragemid":1.5594,"femalemaxmin":1.1925,"femalemaxmax":2.2818,"femalemaxmid":1.5594,"maleminmin":1.3316,"maleminmax":2.4212,"maleminmid":1.6981,"maleaveragemin":1.3316,"maleaveragemax":2.4212,"maleaveragemid":1.6981,"malemaxmin":1.3316,"malemaxmax":2.4212,"malemaxmid":1.6981}};
const GL_HUMAN=`
// 人の体（js/human.js）の色と服の模様。h＝体の中の場所（左右・高さの目盛り・前後・腕の目盛り）
in vec4 vHum;uniform float uHu;uniform sampler2D uSkin;uniform vec4 uHA[18];uniform float uHY[9];
float hS(float a,float b,float x){return smoothstep(a,b,x);}
float hE(float d){float a=fwidth(d)+1e-5;return smoothstep(-a,a,d);}
float hL(float d,float w){float a=fwidth(d)+1e-5;return (1.-smoothstep(w,w+a,abs(d)))*clamp(w*2.2/a,.25,1.);}
float hBox(vec2 p,vec2 b){vec2 q=abs(p)-b;return max(q.x,q.y);}
// 絵の目（js/human-hair.js の hmEyes が顔の面に合わせた板。h.x＝目がしらから目じりへ・h.y＝上（1＝約2.2mm）・h.z＝開き具合）
vec3 humFlat(vec3 c,vec3 n){float nl=max(-.25,dot(n,uLand>1.5?uSun:uLD)),sb=.56+.44*max(0.,dot(n,uLD));return uLand>.5?c:c*(.80+.26*nl)/sb;}
// 目の形の表（js/human.js の HMEYE と同じ順）：幅・上まぶたの高さ・山の位置・丸み／下まぶたの高さ・山の位置・丸み・目じりの上がり／ひとみの横・縦・上下・上の線の太さ／二重の線（0＝なし）・目じりのはね・下の線・1＝目の下の線 2＝まつ毛
const vec4 EYT[48]=vec4[48](
  vec4(1.000,3.200,0.450,0.550),vec4(4.000,0.550,0.800,0.900),vec4(3.700,4.200,0.000,1.000),vec4(1.300,1.000,0.350,0.000),
  vec4(1.220,2.100,0.550,0.650),vec4(2.700,0.500,0.850,1.800),vec4(3.100,3.500,0.100,1.000),vec4(1.000,1.400,0.300,0.000),
  vec4(1.020,3.300,0.400,0.550),vec4(3.900,0.620,0.700,-2.400),vec4(3.700,4.200,0.000,1.000),vec4(1.300,0.600,0.400,0.000),
  vec4(1.000,3.300,0.620,0.600),vec4(3.600,0.420,0.800,3.200),vec4(3.400,4.300,0.000,1.200),vec4(1.200,1.600,0.350,0.000),
  vec4(0.840,4.700,0.480,0.450),vec4(4.600,0.500,0.550,0.300),vec4(3.700,4.200,0.000,1.000),vec4(1.200,0.400,0.400,0.000),
  vec4(1.020,2.300,0.500,0.500),vec4(3.100,0.550,0.800,1.200),vec4(3.500,3.900,-0.200,1.500),vec4(0.000,0.800,0.250,0.000),
  vec4(1.000,1.000,0.550,0.300),vec4(4.000,0.500,0.700,-0.200),vec4(3.700,4.200,-0.600,1.500),vec4(2.100,0.600,0.350,1.000),
  vec4(0.980,3.000,0.450,0.500),vec4(4.200,0.500,0.700,0.900),vec4(2.400,2.700,1.000,1.000),vec4(1.100,0.800,0.400,0.000),
  vec4(1.060,2.300,0.740,0.850),vec4(3.000,0.620,0.900,2.000),vec4(3.100,3.500,0.300,1.600),vec4(0.800,1.400,0.400,0.000),
  vec4(1.050,1.500,0.500,0.800),vec4(-0.900,0.500,0.800,0.200),vec4(3.000,3.000,0.000,0.900),vec4(0.000,0.500,0.000,0.000),
  vec4(0.980,3.800,0.460,0.500),vec4(4.200,0.540,0.750,1.000),vec4(3.800,4.500,0.000,1.500),vec4(1.600,1.300,0.350,2.000),
  vec4(0.980,2.500,0.420,0.700),vec4(3.200,0.600,0.750,-0.400),vec4(3.100,3.500,0.000,1.000),vec4(2.400,0.400,0.500,1.000));
/* 縁のぼかしの幅は、線ごとの向きで決める（横から見て左右に縮んでも、まぶたの線がぼやけない） */
float eA(float d,float px){return clamp(.5+d/min(px,length(vec2(dFdx(d),dFdy(d)))+1e-4),0.,1.);}
vec3 humEye(vec4 h,vec3 n){int ek=int(vCol.r+.5)*4;vec4 A=EYT[ek],B=EYT[ek+1],C=EYT[ek+2],D=EYT[ek+3];
  if(!gl_FrontFacing)discard;{vec3 gn=normalize(cross(dFdx(vWorld),dFdy(vWorld)));if(abs(dot(gn,normalize(uEye-vWorld)))<.10)discard;}
  vec2 e=h.xy;float op=h.z,fem=uHA[0].w,t=(e.x/A.x+8.8)/18.5,tc=clamp(t,0.,1.),ba=.5+B.w*(min(t,1.)-.5),s=4.*tc*(1.-tc),px=fwidth(e.x)+fwidth(e.y)*.5+1e-4;
  float qu=pow(tc,log(.5)/log(A.z)),ql=pow(tc,log(.5)/log(B.y)),yU=ba+A.y*op*pow(max(0.,4.*qu*(1.-qu)),A.w),yL=ba-B.x*(B.x<0.?1.:op)*pow(max(0.,4.*ql*(1.-ql)),B.z);vec3 sk=uHA[0].rgb,c=sk,DK=vec3(.055,.045,.11);float a=0.;
  #define EA(d) eA((d),px)
  if(uHA[3].w>.5){/* 眠っている目：閉じたまぶたの線 */float yc=ba-1.1-2.1*pow(s,.7),l=EA(mix(.35,mix(.62,.85,fem),hS(.0,.5,t))-abs(e.y-yc))*step(.0,t)*step(t,1.04);if(l<.02)discard;return humFlat(mix(sk,DK,l),n);}
  float w=EA(min(min(yU-e.y,e.y-yL),min(t,1.-t)*18.5*A.x));
  vec3 eye=vec3(.97,.955,.975);eye*=1.-vec3(.20,.21,.13)*EA(e.y-yU+.8*op+.3);
  {vec2 ir2=C.xy*vec2(1.,mix(.86,1.05,clamp(op,0.,1.3))),d=e-vec2(-.1,.5+(A.y-B.x)*.5*op+C.z);float r=length(d/ir2),pr=C.x,q=C.x/3.95;vec3 k=uHA[13].rgb;k=mix(k,k/max(max(k.r,k.g),max(k.b,.35))*.85,.45);
   vec3 ir=mix(k*.42,k*1.25+.06,hS(2.2*q,-3.4*q,d.y));ir=mix(ir,k*.30,EA((r-.80)*pr));ir=mix(ir,vec3(.06,.03,.08),EA((1.-length((d-vec2(0.,.2))/(vec2(1.45,1.9)*q)))*1.5));
   ir=mix(ir,vec3(1.),EA((1.-length((d-vec2(1.35,1.35)*q)/(vec2(.85,.95)*max(q,.8))))*.9));eye=mix(eye,ir,EA((1.-r)*pr));}
  c=mix(c,eye,w);a=max(a,w);
  float te=1.+.06*D.y,ti=hS(-.05,.30,t)*(1.-hS(1.,te+.03,t)),th=C.w*mix(1.35,1.65,fem)*mix(.30,1.,ti)*step(-.05,t)*(1.-hS(1.,te+.03,t)),yx=t>1.?ba+(t-1.)*(B.w*2.+mix(3.,9.,fem)*D.y):t<0.?ba+t*6.:yU,
   up=EA(min(e.y-yx+.28,yx+th-e.y))*step(-.05,t)*step(t,te+.03);c=mix(c,DK,up);a=max(a,up);
  if(D.w>1.5&&t>.62&&t<1.08){/* まつ毛 */float lk=(t-.62)/.145,f=fract(lk),m=EA((1.-(e.y-yx-th*.6)/(1.3+.5*floor(lk)))*.55-abs(f-.35-.22*(e.y-yx)*.4)*2.6)*step(yx,e.y)*step(floor(lk),2.5);c=mix(c,DK,m);a=max(a,m);}
  float lw=mix(.12,.40,hS(.05,.6,t))*(1.-.5*hS(.85,1.02,t))*D.z*2.9,lo=EA(lw-abs(e.y-yL+.1))*step(0.03,t)*step(t,1.01)*step(.01,D.z);c=mix(c,DK,lo);a=max(a,lo);
  float fo=clamp(.5+(.20-abs(e.y-yx-th-.95*D.x-.3*op))/px,0.,1.)*hS(.08,.25,t)*hS(1.02,.85,t)*.62*step(.01,D.x);c=mix(c,mix(sk*.30,DK,.4),fo);a=max(a,fo);
  if(abs(D.w-1.)<.5){float bg=clamp(.5+(.18-abs(e.y-yL+1.9+.5*s))/px,0.,1.)*hS(.10,.35,t)*hS(.86,.60,t)*.55;c=mix(c,mix(sk*.35,DK,.3),bg);a=max(a,bg);}
  if(a<.02)discard;return humFlat(mix(sk,c,1.),n);}
/* 頭と首（js/human-hair.js の hmHeadGeo）。線は「顔の中の場所」で描くので、スライダーで形を変えても付いてくる。
   h.x＝左右・(h.y-10)/10＝目からの高さ・h.z＝前後（m）、vTx.x＝正面からの角度、vCol.b＝1 頭・0 首、vCol.g＝下を向いた度合い */
float hdHL(float a){const vec2 T[15]=vec2[15](vec2(0.,.062),vec2(22.,.065),vec2(38.,.060),vec2(50.,.046),vec2(58.,.028),vec2(64.,.006),vec2(70.,-.012),vec2(80.,-.012),vec2(86.,.008),vec2(94.,.018),vec2(106.,.012),vec2(114.,-.006),vec2(122.,-.028),vec2(140.,-.040),vec2(180.,-.042));
  for(int i=0;i<14;i++)if(a<=T[i+1].x){vec2 A=T[i],B=T[i+1];float h=B.x-A.x,t=(a-A.x)/h,m0=i>0?(B.y-T[max(i-1,0)].y)/(B.x-T[max(i-1,0)].x)*h:0.,m1=i<13?(T[min(i+2,14)].y-A.y)/(T[min(i+2,14)].x-A.x)*h:0.,u=t*t,w=u*t;return (2.*w-3.*u+1.)*A.y+(w-2.*u+t)*m0+(3.*u-2.*w)*B.y+(w-u)*m1;}return -.042;}
float hSg(vec2 p,vec2 a,vec2 b,float w0,float w1){vec2 v=p-a,d=b-a;float t=clamp(dot(v,d)/dot(d,d),0.,1.),r=length(v-d*t),aa=fwidth(r)*.8+1e-6;return clamp(.5+(mix(w0,w1,t)-r)/aa,0.,1.);}
vec3 humHead(vec4 h,vec3 n){vec3 p=vec3(h.x,(h.y-10.)*.1,h.z),skin=uHA[0].rgb,hair=uHA[1].rgb,c=skin,ink=mix(skin*.20,vec3(.055,.045,.11),.65);float x=abs(p.x),fem=uHA[0].w,dn=0.;int hst=int(uHA[1].w+.5),brd=int(uHA[9].y+.5);
  if(h.w<-1.5)return humFlat(skin,n);// 耳
  if(vCol.b<.5){float d=p.y-(-.120-.34*(p.z+.030));dn=clamp(.5+d/(fwidth(d)+1e-6),0.,1.);return humFlat(c*mix(vec3(1.),vec3(.53,.44,.55),dn),n);}
  {float d=vCol.g-.62;dn=clamp(.5+d/(fwidth(d)+1e-5),0.,1.)*step(p.y,mix(-.078,-.046,hS(.016,.034,x)));}
  float an=(vTx.x-.05)/.9*180.,fr=step(-.045,p.z);vec2 u=vec2(x,p.y),w=vec2(x*.80,p.y*1.15);
  // ほおの赤み
  {float rd=hS(.024,.003,length((u-vec2(.047,-.030))*vec2(.95,1.55)))*fr*clamp((fem>.5?.24:.05)+uHA[12].x*.8,0.,1.);c=mix(c,c*vec3(1.03,.72,.71),rd);}
  if(p.z>-.03){
    // 口：とぎれた短い線
    float mw=mix(.0135,.0108,fem)*(1.+.42*uHA[16].x),my=-.0612+.0050*uHA[16].z,t=p.x/mw,yc=my+(uHA[16].w*.0042+.0004)*(t*t-.35),aa=fwidth(p.y)+1e-6,lt=.0030*(1.+.55*uHA[16].y);
    {float up=lt*.75*(1.-t*t)*(1.-.35*exp(-t*t*30.)),lo=lt*1.25*(1.-t*t);c=mix(c,uHA[14].rgb*(.55+.45*skin),clamp(.5+min(yc+up-p.y,p.y-yc+lo)/aa,0.,1.)*step(abs(t),1.)*uHA[12].z);}
    {float gp=mix(hS(.10,.03,abs(t+.30)),0.,step(.01,uHA[12].z)),th=.00085*(1.-.55*hS(.45,1.,abs(t)))*(1.-gp);c=mix(c,ink,clamp(.5+(th-abs(p.y-yc))/aa,0.,1.)*step(abs(t),1.)*step(.0001,th));}
    {float yl=my-lt*1.25-.0036,th=.00060*(1.-t*t/.12);c=mix(c,skin*.46,clamp(.5+(th-abs(p.y-yl))/aa,0.,1.)*step(abs(t),.34)*.7);}
    // 鼻：短い線2本
    {float k=1.+.60*uHA[17].x,up=max(0.,uHA[17].y),br=uHA[17].z;c=mix(c,ink,hSg(u,vec2(.0022*k,-.0368),vec2(.0066*k,-.0345),.0007+.0002*up,.0004));
      if(uHA[17].x>.15)c=mix(c,ink,hSg(u,vec2(.0082*k,-.0350),vec2(.0088*k,-.0290),.0005,.0002)*hS(.15,.5,uHA[17].x)*.8);// 広い小鼻
      if(br>.2){float q=hS(.2,1.3,br);c=mix(c,skin*.50,hSg(p.xy,vec2(.0062,-.002-.006*(1.-q)),vec2(.0058,-.0260),.0002,.0003+.0005*q)*(.35+.5*q));}}// 鼻すじ
    // こけたほお・深い目のくぼみ：陰の形
    {float ho=hS(.50,1.3,uHA[12].w);if(ho>.0){float q=(p.y+.045)/.025,d=.0062*ho*(1.-q*q)-abs(x-.0515-(p.y+.045)*.38);c=mix(c,c*vec3(.92,.86,.88),hS(-.0008,.0032,d));}
     float dz=hS(.2,1.2,uHA[17].w);if(dz>0.){float d=.0050*dz-length((u-vec2(.0165,.0085))*vec2(.62,1.));c=mix(c,c*vec3(.88,.81,.85),hS(0.,.0030,d));}}
    // しわ
    float wr=uHA[15].y;if(wr>.04){float g=hSg(u,vec2(.0165,-.034),vec2(.0235,-.054),.0004,.0007);if(wr>.55)g=max(g,hSg(vec2(x,p.y+x*x*3.),vec2(0.,.044),vec2(.026,.044),.0006,.0003));if(wr>.75)g=max(g,hSg(vec2(x,p.y+x*x*3.),vec2(0.,.053),vec2(.020,.053),.0006,.0003));c=mix(c,skin*.42,g*hS(.04,.5,wr)*.85);
      float ag=0.;if(wr>.3){ag=hSg(u,vec2(.020,-.0135),vec2(.040,-.0165),.0002,.0005);ag=max(ag,hSg(u,vec2(.0560,-.004),vec2(.0650,-.010),.0005,.0002));ag=max(ag,hSg(u,vec2(.0565,.001),vec2(.0665,.002),.0005,.0002));}if(wr>.5){ag=max(ag,hSg(u,vec2(.0215,-.066),vec2(.0245,-.080),.0003,.0006));ag=max(ag,hSg(u,vec2(.0030,.020),vec2(.0038,.030),.0005,.0002));}c=mix(c,skin*.46,ag*hS(.3,.7,wr)*.85);}
    // そばかす・傷あと
    float fk=uHA[15].z;if(fk>.01){float ar=max(hS(.036,.012,length((u-vec2(.044,-.026))*vec2(.8,1.)))*.9,hS(.016,.005,abs(p.y+.018))*hS(.016,.006,x)*.8),sp=0.;for(int i=0;i<2;i++){vec2 g=mat2(.82,.57,-.57,.82)*p.xy*(i==0?250.:380.)+float(i)*7.3,ci=floor(g),r2=fract(sin(vec2(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3))))*43758.5),cp=.22+.56*r2;float rr=.14+.20*fract(r2.x*7.7+r2.y);sp=max(sp,hS(rr+.10,rr-.08,length(g-ci-cp))*step(.5,fract(r2.x*3.3+r2.y*5.1))*(.5+.5*r2.y));}c=mix(c,c*vec3(.72,.54,.43),sp*ar*fk*.85);}
    int sc=int(uHA[15].w+.5);if(sc>0){vec2 a=sc==1?vec2(.036,-.022):sc==2?vec2(-.047,.036):vec2(-.013,-.074),b=sc==1?vec2(.060,-.052):sc==2?vec2(-.036,.012):vec2(-.003,-.090);c=mix(c,skin*vec3(.93,.62,.60),hSg(p.xy,a,b,.0010,.0016));}
  }
  // ひげ：1＝あごまで・2＝口ひげ
  if(brd>0){float mu=min(.0058*(1.-pow(x/.029,2.2))*(1.-.38*exp(-x*x*90000.))-abs(p.y+.0488+x*x*9.)+.0006*sin(x*1500.)*step(p.y,-.050),9.),b=mu;if(brd==1){float tl=mix(-.018,-.050,hS(-.055,.006,p.z)),jw=min(tl-p.y,(length(vec2(x/.0215,(p.y+.0610)/.0098))-1.)*.0098);b=max(mu,min(jw,p.z+.056+(p.y+.022)*.80));}c=mix(c,hair*.70,clamp(.5+b/(fwidth(b)+1e-6),0.,1.)*fr);}
  // 髪の生えぎわから上
  {float hl=p.y-hdHL(an),k=clamp(.5+hl/(fwidth(hl)+1e-6),0.,1.);c=mix(c,hst==3?mix(skin,hair,.74):hair*.80,k);}
  return humFlat(c*mix(vec3(1.),vec3(.66,.56,.68),dn),n);}
vec3 humA(inout vec3 n,inout float gl,out float plain){vec4 h=vHum;plain=step(h.w,-5.);
  if(h.w<-12.5){plain=0.;gl=0.;return humFlat(uHA[1].rgb*vCol.r+vCol.g,n)*(gl_FrontFacing?1.:.72);}// 髪とまゆ：平らな塗り
  if(h.w<-11.5){plain=0.;gl=0.;return humEye(h,n);}
  if(h.w<-9.5){// 絵のキャラクター（js/human-chara.js）：−10＝絵の色と線・−11＝輪郭の線（ふくらませた形の裏側だけ描く）
    plain=0.;gl=0.;float nl=max(-.25,dot(n,uLand>1.5?uSun:uLD)),sb=.56+.44*max(0.,dot(n,uLD));if(h.w<-10.5){if(gl_FrontFacing)discard;return vec3(.045,.045,.12)/sb;}
    vec2 tu=vec2(vTx.x,(vTx.y-.02)*2.5);vec3 c=vTx.x>.0002?textureGrad(uSkin,tu,dFdx(tu)*.6,dFdy(tu)*.6).rgb:vCol;return uLand>.5?c:c*(gl_FrontFacing?.80+.26*nl:.62)/sb;}
  if(h.w<-5.5&&h.w>-8.5){// 髪（-6）・まゆとひげ（-7）・まつ毛（-8）：帯を数本の毛に分け、毛の向きに沿ったつやを付ける
    plain=0.;gl=0.;float id=floor(h.x*.5),s=h.x-id*2.;vec3 hc=uHA[1].rgb;if(h.w<-7.5)return hc*.16+.012;
    float Ln=h.w<-6.5?1.:5.,fw=fwidth(h.x)*Ln,ln=floor(s*Ln),lf=abs(fract(s*Ln)-.5)*2.,r=fract(sin(id*12.9898+ln*78.233)*43758.5453),r2=fract(sin(id*39.346+ln*11.135)*24634.6345);
    if(Ln>2.&&fw<1.1){float e=.55+.45*r;float wd=1.15-smoothstep(e-.45,e,h.y)*1.05;wd=mix(wd,1.2,hS(.30,.65,fw));if(lf>wd)discard;if(h.y>mix(e,1.,hS(.4,.8,fw)))discard;}
    vec3 dx=dFdx(vWorld),dy=dFdy(vWorld);float ux=dFdx(h.x),uy=dFdy(h.x),vx=dFdx(h.y),vy=dFdy(h.y),D=ux*vy-uy*vx;vec3 T=abs(D)>1e-14?(dy*ux-dx*uy)/D:vec3(0.,1.,0.);T=normalize(T+1e-9);
    float m=.80+.40*mix(.5,r,clamp(1.6-fw,0.,1.));float sh=h.z;vec3 V=normalize(uEye-vWorld),Lg=uLand>1.5?uSun:uLD;
    vec3 nf=n;float nl=clamp(dot(nf,Lg)*.6+.4,0.,1.);vec3 c=hc*mix(1.25,1.,smoothstep(0.,.5,dot(hc,vec3(.33))))*m*vCol.r*sh;
    vec3 H=normalize(V+normalize(Lg+vec3(0.,.5,0.)));float th=dot(normalize(T+nf*(r2-.5)*.22+nf*-.06),H),s1=pow(max(0.,1.-th*th),48.);float t2=dot(normalize(T+nf*(r-.5)*.8+nf*.16),H),s2=pow(max(0.,1.-t2*t2),14.);float fc=clamp(dot(nf,Lg)*1.4+.35,0.,1.);
    if(h.w<-6.5){return c*vec3(1.16,1.06,.98);}
    vec3 lt=c*(.42+.80*nl)+(vec3(.10,.095,.09)*s1*(.5+r)+hc*.34*s2*(.4+r2))*fc*sh;
    if(uLand<.5)lt/=.56+.44*max(0.,dot(n,uLD));return lt;}
  if(h.y>8.2){plain=0.;gl=0.;return humHead(h,n);}
  float yn=clamp(h.y,0.,7.999);int yi=int(yn);float K=uHA[8].x;vec3 p=vec3(h.x*K,mix(uHY[yi],uHY[yi+1],yn-float(yi)),h.z*K);if(h.y>=8.)p.y=uHY[8]+(h.y-8.)*(uHY[8]-uHY[7]);
  float fem=uHA[0].w,x=abs(p.x),s=h.w,arm=step(.03,s);vec3 skin=uHA[0].rgb,hair=uHA[1].rgb,top=uHA[2].rgb,pan=uHA[3].rgb,boot=uHA[4].rgb,glv=uHA[5].rgb;
  int ts=int(uHA[2].w+.5),hst=int(uHA[1].w+.5),hat=int(uHA[9].x+.5),brd=int(uHA[9].y+.5),eyk=int(uHA[9].z+.5),acc=int(uHA[9].w+.5);
  vec3 c=skin;float lipG=0.,po3=vn(p*900.);gl=.0;float hh=0.,f1=.5,f2=.5;
  // ---- 肌 ----
  float yh=uHY[7],ey=uHA[6].y,hd=hS(uHY[6]+.02,uHY[6]+.05,p.y)*(1.-arm);
  // ---- 服 ----
  float fold=vn(vec3(p.x*16.+p.y*9.,p.y*11.-p.x*5.,p.z*16.))*.6+vn(vec3(p.x*30.,p.y*24.+p.z*10.,p.z*30.)+9.)*.28;float wv=1.;vec3 cloth=vec3(0.);float k=0.,bump=0.;
  float bt=uHA[4].w; // 靴の上の端
  { // ズボン（つなぎは上と同じ色）
    float pk=step(s,.03)*hE(yn-bt)*hE(3.95-yn);vec3 pc=ts==1?top*.93:pan;float leg=step(yn,3.);
    float sd=hL(p.z-.005,.0007)*step(.05,x);pc*=1.-.35*sd*leg;
    vec2 cq=vec2(p.z-.0,yn-2.52);float cb=hBox(cq,vec2(.062,.17)),cp=step(.12,x)*step(cb,0.);pc*=mix(1.,.94,cp);pc*=1.-.5*step(.12,x)*max(hL(cb,.0011),cp*hL(yn-2.62,.004));bump+=hS(.11,.135,x)*hS(.004,-.004,cb)*.006;
    float kb=hBox(vec2(x-.105,yn-2.02),vec2(.052,.17)),kp=step(.02,p.z)*step(kb,0.);pc*=mix(1.,.86,kp);pc*=1.-.45*step(.02,p.z)*hL(kb,.0011);bump+=hS(.0,.04,p.z)*hS(.004,-.004,kb)*.004;
    pc*=1.-.5*step(0.,p.z)*step(2.9,yn)*hL(p.x,.0009);pc*=1.-.4*hL(yn-bt-.06,.004);
    float ank=hS(1.75,1.25,yn),kn=hS(.35,0.,abs(yn-2.));bump+=fold*(.010+.006*ank+.004*kn)+ank*sin(p.y*150.+fold*9.)*.0012;
    cloth=mix(cloth,pc*wv,pk);k=max(k,pk);}
  { // 上の服
    float nl=uHY[6]+.004-.52*max(p.z+.02,0.)+1.3*max(0.,x-.058)+(ts==3?0.:.048*hS(.02,-.03,p.z));float hem=ts==0?3.12:ts==1?3.6:ts==2?3.3:ts==3?3.2:3.1;float sl=ts==3?.52:1.94;
    float tk=mix(hE(yn-hem)*hE(nl-p.y),hE(sl-s),arm);vec3 tc=top,dk=top*.78,lt=mix(top,vec3(1.),.2);
    if(ts==2){float ve=min(.137-x+(5.2-yn)*.03+max(0.,4.90-yn)*.8*hS(.045,.005,s),(.10-s)*.12),vs=hE(ve)*hE(abs(p.x)-.012*step(0.,p.z)-max(0.,(yn-4.9))*.045*step(0.,p.z));tc=mix(uHA[11].rgb,top,vs);tc*=1.-.5*hL(ve-.005,.0009);bump+=vs*.006;}
    float fr=step(.0,p.z)*(1.-arm);
    // 前の合わせ・ファスナー・胸のポケット
    if(ts==0||ts==4){tc*=1.-.5*fr*hL(abs(p.x)-.017,.0008);float bn=fr*step(abs(p.x),.016);tc*=mix(1.,1.06,bn);vec2 bq=vec2(p.x,fract((p.y-.02)*9.)/9.-.055);float bd=hS(.0062,.0052,length(bq));tc=mix(tc,vec3(.16,.14,.12),bd*fr);bump+=bn*.003;}
    if(ts==1){tc=mix(tc,vec3(.75,.75,.72),fr*hS(.0045,.0035,abs(p.x))*(.6+.4*step(.5,fract(p.y*220.))));tc*=1.-.45*fr*hL(abs(p.x)-.013,.0008);float rb=hE(.018-abs(p.y-mix(uHY[4],uHY[5],.42)))*(1.-arm)+arm*hE(.10-abs(s-.62));tc=mix(tc,vec3(.86,.85,.62),rb);}
    if(ts==0||ts==1||ts==4||ts==2){float py=mix(uHY[4],uHY[5],.60);vec2 pq=vec2(x-.074,p.y-py);float pb=hBox(pq,vec2(.036,.044)),w=fr*(ts==2?step(.02,x):1.);tc*=1.-.5*w*max(hL(pb,.0010),step(pb,0.)*hL(pq.y-.022,.0010));tc*=1.-.08*w*step(pb,0.);bump+=w*hS(.003,-.003,pb)*.004;
      float py2=mix(uHY[3],uHY[4],.62);vec2 p2=vec2(x-.084,p.y-py2);float pb2=hBox(p2,vec2(.042,.052));if(ts!=1&&ts!=2){tc*=1.-.5*fr*max(hL(pb2,.0010),step(pb2,0.)*hL(p2.y-.030,.0010));bump+=fr*hS(.003,-.003,pb2)*.004;}}
    if(ts==3){vec2 lq=vec2(p.x,p.y-mix(uHY[4],uHY[5],.66));float lo=hBox(lq,vec2(.055,.030));tc=mix(tc,lt,fr*step(lo,0.)*(1.-step(hBox(lq,vec2(.049,.024)),0.)));tc=mix(tc,lt,fr*step(abs(lq.y-lq.x*.35),.006)*step(lo,-.006));tc=mix(tc,dk,hE(.012-(nl-p.y))*(1.-arm));}
    // 肩・わき・そでの縫い目、すそとそで口
    if(ts!=2)tc*=1.-.4*hL(s-.10,.006)*arm;tc*=1.-.35*arm*hL(sl-s-.07,.008);tc*=1.-.35*(1.-arm)*hL(yn-hem-.07,.006);if(ts!=3)tc=mix(tc,tc*.84,arm*hE(s-(sl-.13)));
    if(ts!=3&&ts!=2){float ep=hBox(vec2(s-1.02,p.z),vec2(.16,.03));tc=mix(tc,tc*.86,arm*step(ep,0.));}
    if(acc==2){float st=step(abs(x-.098),.020)*(1.-arm)*step(mix(uHY[4],uHY[5],.1),p.y)*step(0.,p.z);tc=mix(tc,vec3(.25,.24,.17),st);bump+=st*.005;}
    float el=hS(.4,0.,abs(s-1.))*arm,ws=hS(.45,0.,abs(yn-3.9))*(1.-arm);bump+=fold*(.010+.007*el+.004*ws)*(1.-.4*fem*(1.-hS(.0,.3,s)));
    float tk2=tk;cloth=mix(cloth,tc*wv,tk2);k=max(k,tk2);}
  // 手袋・靴
  if(uHA[5].w>.5){float gk=hE(s-1.80);cloth=mix(cloth,glv*(.9+.2*f2)*(1.-.4*hL(s-1.86,.01)),gk);k=max(k,gk);bump+=gk*fold*.004;}
  if(bt>.1){float bk=step(s,.03)*hE(bt-yn);vec3 bc=boot*(.9+.2*f2);bc*=1.-.4*hL(bt-yn-.05,.006);if(bt>1.3&&bt<1.6){float lc=step(.012,p.z-.0)*step(abs(x-uHA[8].z),.020);bc=mix(bc,vec3(.50,.43,.32),lc*step(.62,fract(p.y*55.)));}cloth=mix(cloth,bc,bk);k=max(k,bk);gl=mix(gl,.10,bk);bump*=1.-.6*bk;}
  c=mix(c,cloth,k);gl=mix(gl,min(gl,.02+.08*step(yn,bt)*step(s,.03)),k);hh+=bump*k;
  hh*=.45;
  // 細かい凹凸を面の向きに
  vec3 dx=dFdx(vWorld),dy=dFdy(vWorld),r1=cross(dy,n),r2=cross(n,dx);float de=dot(dx,r1);float hx=dFdx(hh),hy=dFdy(hh);float lm=length(dx)+length(dy);hx=clamp(hx,-lm,lm);hy=clamp(hy,-lm,lm);vec3 g=sign(de)*(hx*r1+hy*r2);
  vec3 n2=normalize(abs(de)*n-g);if(k>.01&&plain<.5&&abs(de)>1e-12)n=n2;
  vec3 V=normalize(uEye-vWorld);
  // 絵の塗り：平らな色に、下を向いた面だけ陰を付ける
  gl=0.;c*=mix(vec3(1.),mix(vec3(.66,.58,.70),vec3(.78,.74,.82),k),hS(-.42,-.50,n.y)*(1.-arm*hS(.55,.35,s))*(1.-(1.-arm)*hS(.10,.07,x)*hS(2.6,2.8,yn)*hS(3.6,3.4,yn)));/* わきの下と股は、折れ目の向きで黒いしみになるので付けない */
  return humFlat(c,n);}
`;