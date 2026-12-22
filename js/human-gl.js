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
  vec4(1.220,2.100,0.550,0.650),vec4(2.700,0.500,0.850,1.800),vec4(3.100,3.500,0.100,0.820),vec4(1.000,1.400,0.300,0.000),
  vec4(1.020,3.300,0.400,0.550),vec4(3.900,0.620,0.700,-2.400),vec4(3.700,4.200,0.000,0.950),vec4(1.300,0.600,0.400,0.000),
  vec4(1.000,3.300,0.620,0.600),vec4(3.600,0.420,0.800,3.200),vec4(3.400,4.300,0.000,1.120),vec4(1.200,1.600,0.350,0.000),
  vec4(0.840,4.700,0.480,0.450),vec4(4.600,0.500,0.550,0.300),vec4(3.700,4.200,0.000,0.880),vec4(1.200,0.400,0.400,0.000),
  vec4(1.020,2.300,0.500,0.500),vec4(3.100,0.550,0.800,1.200),vec4(3.500,3.900,-0.200,1.280),vec4(0.000,0.800,0.250,0.000),
  vec4(1.000,1.000,0.550,0.300),vec4(4.000,0.500,0.700,-0.200),vec4(3.700,4.200,-0.600,1.200),vec4(2.100,0.600,0.350,1.000),
  vec4(0.980,3.000,0.450,0.500),vec4(4.200,0.500,0.700,0.900),vec4(2.400,2.700,1.000,0.950),vec4(1.100,0.800,0.400,0.000),
  vec4(1.060,2.300,0.740,0.850),vec4(3.000,0.620,0.900,2.000),vec4(3.100,3.500,0.300,1.400),vec4(0.800,1.400,0.400,0.000),
  vec4(1.050,1.500,0.500,0.800),vec4(-0.900,0.500,0.800,0.200),vec4(3.000,3.000,0.000,0.850),vec4(0.000,0.000,0.000,0.000),
  vec4(0.980,3.800,0.460,0.500),vec4(4.200,0.540,0.750,1.000),vec4(3.800,4.500,0.000,1.220),vec4(2.300,1.300,0.350,2.000),
  vec4(0.980,2.500,0.420,0.700),vec4(3.200,0.600,0.750,-0.400),vec4(3.100,3.500,0.000,0.850),vec4(2.400,0.400,0.500,1.000));
/* 縁のぼかしの幅は、線ごとの向きで決める（横から見て左右に縮んでも、まぶたの線がぼやけない） */
float eA(float d,float px){return clamp(.5+d/min(px,length(vec2(dFdx(d),dFdy(d)))+1e-4),0.,1.);}
// 上まぶたのふち（t＝目がしら0〜目じり1）と、その先のはねまで一続きの線
float eYU(float t,vec4 A,vec4 B,float op){float q=pow(clamp(t,0.,1.),log(.5)/log(A.z));return .5+B.w*(min(t,1.)-.5)+A.y*op*pow(max(0.,4.*q*(1.-q)),A.w);}
float eYX(float t,vec4 A,vec4 B,float op,float te,float ye){if(t<=.80)return eYU(t,A,B,op);float y0=eYU(.80,A,B,op),l=te-.80,q=min((t-.80)/l,1.),m0=(y0-eYU(.78,A,B,op))/.02*l,u=q*q,w=u*q,y=(2.*w-3.*u+1.)*y0+(w-2.*u+q)*m0+(3.*u-2.*w)*ye+(w-u)*(ye-y0)*.35;return t<1.?max(y,eYU(t,A,B,op)):y;}
float eSg(vec2 p,vec2 a,vec2 b,float w0,float w1,float px){vec2 v=p-a,d=b-a;float t=clamp(dot(v,d)/dot(d,d),0.,1.);return clamp(.5+(mix(w0,w1,t)-length(v-d*t))/px,0.,1.);}
vec3 humEye(vec4 h,vec3 n){int ek=int(vCol.r+.5)*4;vec4 A=EYT[ek],B=EYT[ek+1],C=EYT[ek+2],D=EYT[ek+3];
  if(!gl_FrontFacing)discard;{vec3 gn=normalize(cross(dFdx(vWorld),dFdy(vWorld)));if(abs(dot(gn,normalize(uEye-vWorld)))<.10)discard;}
  vec2 e=h.xy;float op=h.z*(1.-1.5*min(uHA[3].w,.5)),/* まばたきの途中・疲れた目：半分とじる */fem=uHA[0].w,t=(e.x/A.x+8.8)/18.5,tc=clamp(t,0.,1.),ba=.5+B.w*(min(t,1.)-.5),s=4.*tc*(1.-tc),px=fwidth(e.x)+fwidth(e.y)*.5+1e-4;
  float qu=pow(tc,log(.5)/log(A.z)),ql=pow(tc,log(.5)/log(B.y)),yU=ba+A.y*op*pow(max(0.,4.*qu*(1.-qu)),A.w),yL=ba-B.x*(B.x<0.?1.:op)*pow(max(0.,4.*ql*(1.-ql)),B.z);vec3 sk=uHA[0].rgb,c=sk,DK=vec3(.055,.045,.11);float a=0.;
  #define EA(d) eA((d),px)
  if(uHA[3].w>.5){/* 眠っている目：閉じたまぶたの線 */float yc=ba-1.1-2.1*pow(s,.7),l=EA(mix(.35,mix(.62,.85,fem),hS(.0,.5,t))-abs(e.y-yc))*step(.0,t)*step(t,1.04);if(l<.02)discard;return humFlat(mix(sk,DK,l),n);}
  float w=EA(min(min(yU-e.y,e.y-yL),min(t,1.-t)*18.5*A.x))*step(.01,D.z);/* 糸目は、ひとみを描かない */
  vec3 eye=vec3(.97,.955,.975);eye*=1.-vec3(.20,.21,.13)*EA(e.y-yU+.8*op+.3);
  {vec2 ir2=C.xy*vec2(1.,mix(.86,1.05,clamp(op,0.,1.3))),d=e-vec2(-.1,.5+(A.y-B.x)*.5*op+C.z);float r=length(d/ir2),pr=C.x,q=C.x/3.95;vec3 k=uHA[13].rgb;k=mix(k,k/max(max(k.r,k.g),max(k.b,.35))*.85,.45);
   vec3 ir=mix(k*.42,k*1.25+.06,hS(2.2*q,-3.4*q,d.y));ir=mix(ir,k*.30,EA((r-.80)*pr));ir=mix(ir,vec3(.06,.03,.08),EA((1.-length((d-vec2(0.,.2))/(vec2(1.45,1.9)*q)))*1.5));
   ir=mix(ir,vec3(1.),EA((1.-length((d-vec2(1.35,1.35)*q)/(vec2(.85,.95)*max(q,.8))))*.9));eye=mix(eye,ir,EA((1.-r)*pr));}
  c=mix(c,eye,w);a=max(a,w);
  /* 上の線：目がしらは細く、目じりの手前でいちばん太く、はねの先で消える（先が角のように残らない） */
  float te=1.+.07*D.y,ye=.5+.5*B.w+B.w*.08+mix(.30,.85,fem)*D.y,th=C.w*mix(1.20,1.45,fem)*mix(.10,1.,hS(0.,.62,t))*(1.-hS(.76,te,t)),yx=eYX(max(t,0.),A,B,op,te,ye),
   yb=t<1.?min(yx,yU):mix(ba,yx,clamp((t-1.)/(te-1.),0.,1.)),up=EA(min(e.y-yb+.26*hS(0.,.12,t)*(1.-hS(.90,te,t)),yx+th-e.y))*step(.004,t)*step(t,te);c=mix(c,DK,up);a=max(a,up);
  float lw=mix(.12,.40,hS(.05,.6,t))*(1.-.5*hS(.85,1.02,t))*D.z*2.9,lo=EA(lw-abs(e.y-yL+.1))*step(0.03,t)*step(t,1.01)*step(.01,D.z);c=mix(c,DK,lo);a=max(a,lo);
  float fo=clamp(.5+(.20-abs(e.y-yx-th-.95*D.x-.3*op))/px,0.,1.)*hS(.10,.32,t)*hS(.93,.70,t)*.62*step(.01,D.x);c=mix(c,mix(sk*.30,DK,.4),fo);a=max(a,fo);
  if(abs(D.w-1.)<.5){float bg=clamp(.5+(.18-abs(e.y-yL+1.9+.5*s))/px,0.,1.)*hS(.10,.35,t)*hS(.86,.60,t)*.55;c=mix(c,mix(sk*.35,DK,.3),bg);a=max(a,bg);}
  if(D.w>1.5)for(int i=0;i<3;i++){/* まつ毛：根元が太く先のとがった3本を、目じりへ向けて長くする */float k=float(i),tk=.66+.125*k,yk=eYX(tk,A,B,op,te,ye)+C.w*mix(1.20,1.45,fem)*(1.-hS(.76,te,tk))*.55;vec2 p0=vec2((tk*18.5-8.8)*A.x,yk),pm=p0+vec2(.75+.50*k,.85-.10*k),p1=pm+vec2(.45+.45*k,1.15-.10*k);float m=max(eSg(e,p0,pm,.46,.27,px),eSg(e,pm,p1,.27,.02,px));c=mix(c,DK,m);a=max(a,m);}
  if(a<.02)discard;/* 前髪や帽子の影を、目にも肌と同じように落とす */float sd=vCol.g-.5;sd=.82*clamp(.5+sd/(fwidth(sd)+1e-5),0.,1.);return humFlat(c*mix(vec3(1.),vec3(.66,.56,.68),sd),n);}
/* 頭と首（js/human-hair.js の hmHeadGeo）。線は「顔の中の場所」で描くので、スライダーで形を変えても付いてくる。
   h.x＝左右・(h.y-10)/10＝目からの高さ・h.z＝前後（m）、vTx.x＝正面からの角度、vCol.b＝1 頭・0 首、vCol.g＝下を向いた度合い */
float hdHL(float a){const vec2 T[15]=vec2[15](vec2(0.,.062),vec2(22.,.065),vec2(38.,.060),vec2(50.,.046),vec2(58.,.028),vec2(64.,.006),vec2(70.,-.012),vec2(80.,-.012),vec2(86.,.008),vec2(94.,.018),vec2(106.,.012),vec2(114.,-.006),vec2(122.,-.028),vec2(140.,-.040),vec2(180.,-.042));
  for(int i=0;i<14;i++)if(a<=T[i+1].x){vec2 A=T[i],B=T[i+1];float h=B.x-A.x,t=(a-A.x)/h,m0=i>0?(B.y-T[max(i-1,0)].y)/(B.x-T[max(i-1,0)].x)*h:0.,m1=i<13?(T[min(i+2,14)].y-A.y)/(T[min(i+2,14)].x-A.x)*h:0.,u=t*t,w=u*t;return (2.*w-3.*u+1.)*A.y+(w-2.*u+t)*m0+(3.*u-2.*w)*B.y+(w-u)*m1;}return -.042;}
float hSg(vec2 p,vec2 a,vec2 b,float w0,float w1){vec2 v=p-a,d=b-a;float t=clamp(dot(v,d)/dot(d,d),0.,1.),r=length(v-d*t),aa=fwidth(r)*.8+1e-6;return clamp(.5+(mix(w0,w1,t)-r)/aa,0.,1.);}
// まゆとひげの色：金髪などの明るい色は赤みへ寄せる（濃い肌の上で緑に見えないように）。灰色や白はそのまま
vec3 hWm(vec3 c){return c*mix(vec3(1.),vec3(1.06,.86,.68),hS(.15,.40,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))));}
vec3 humHead(vec4 h,vec3 n){vec3 p=vec3(h.x,(h.y-10.)*.1,h.z),skin=uHA[0].rgb,hair=uHA[1].rgb,c=skin,ink=mix(skin*.20,vec3(.055,.045,.11),.65);float x=abs(p.x),fem=uHA[0].w,dn=0.;int hst=int(uHA[1].w+.5),brd=int(uHA[9].y+.5);
  if(h.w<-1.5)return humFlat(skin,n);// 耳
  if(vCol.b<.5){float ff=hS(-.125,-.075,p.z),d=p.y-(-.120-.34*(p.z+.030)-ff*(.016*exp(-pow((p.x+.012)*26.,2.))-.30*(p.x+.012)-.006));dn=clamp(.5+d/(fwidth(d)+1e-6),0.,1.);/* あごの影：あごの丸みのとおりに下へふくらみ、光の反対側へ流れる（水平に切ると首輪に見える） */return humFlat(c*mix(vec3(1.),vec3(.64,.54,.66),dn),n);}
  {float d=vCol.g-.62+.10*exp(-x*x*14000.);/* あご先に細いとがりを残さない */dn=clamp(.5+d/(fwidth(d)+1e-5),0.,1.)*step(p.y,mix(-.078,-.046,hS(.016,.034,x)));}
  {float d=vCol.r-.5;dn=max(dn,.82*clamp(.5+d/(fwidth(d)+1e-5),0.,1.));}// 前髪と帽子の影
  float an=(vTx.x-.05)/.9*180.,fr=step(-.045,p.z);vec2 u=vec2(x,p.y),w=vec2(x*.80,p.y*1.15);
  // ほおの赤み
  {float rd=hS(.024,.003,length((u-vec2(.047,-.030))*vec2(.95,1.55)))*fr*clamp((fem>.5?.24:.05)+uHA[12].x*.8,0.,1.);c=mix(c,c*vec3(1.03,.79,.77),rd);}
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
    {float ho=hS(.70,1.5,uHA[12].w)*mix(1.,.45,fem);if(ho>.0){float q=(p.y+.045)/.025,d=.0062*ho*(1.-q*q)-abs(x-.0515-(p.y+.045)*.38);c=mix(c,c*vec3(.92,.86,.88),hS(-.0008,.0032,d));}
     float dz=hS(.2,1.2,uHA[17].w);if(dz>0.){float d=.0050*dz-length((u-vec2(.0165,.0085))*vec2(.62,1.));c=mix(c,c*vec3(.88,.81,.85),hS(0.,.0030,d));}}
    // 太った人：あごの肉づきと、ほおのふくらみ
    {float ft=uHA[10].w;if(ft>.05){float k=hS(.05,.7,ft),y1=-.0905+x*x*20.;c=mix(c,skin*.46,clamp(.5+(.00075*(1.-x*x/.00036)-abs(p.y-y1))/aa,0.,1.)*step(x,.019)*k*.85);c=mix(c,skin*.46,hSg(u,vec2(.0185,-.036),vec2(.0290,-.0585),.0003,.0008)*k*.8);}}
    // しわ
    float wr=uHA[15].y;if(wr>.04){float g=hSg(u,vec2(.0165,-.034),vec2(.0235,-.054),.0004,.0007);if(wr>.55)g=max(g,hSg(vec2(x,p.y+x*x*3.),vec2(0.,.044),vec2(.026,.044),.0006,.0003));if(wr>.75)g=max(g,hSg(vec2(x,p.y+x*x*3.),vec2(0.,.053),vec2(.020,.053),.0006,.0003));c=mix(c,skin*.42,g*hS(.04,.5,wr)*.85);
      float ag=0.;if(wr>.3){ag=hSg(u,vec2(.020,-.0135),vec2(.040,-.0165),.0002,.0005);ag=max(ag,hSg(u,vec2(.0560,-.004),vec2(.0650,-.010),.0005,.0002));ag=max(ag,hSg(u,vec2(.0565,.001),vec2(.0665,.002),.0005,.0002));}if(wr>.5){ag=max(ag,hSg(u,vec2(.0215,-.066),vec2(.0245,-.080),.0003,.0006));ag=max(ag,hSg(u,vec2(.0030,.020),vec2(.0038,.030),.0005,.0002));}c=mix(c,skin*.46,ag*hS(.3,.7,wr)*.85);}
    // そばかす・傷あと
    float fk=uHA[15].z;if(fk>.01){float ar=max(hS(.036,.012,length((u-vec2(.044,-.026))*vec2(.8,1.)))*.9,hS(.016,.005,abs(p.y+.018))*hS(.016,.006,x)*.8),sp=0.;for(int i=0;i<2;i++){vec2 g=mat2(.82,.57,-.57,.82)*p.xy*(i==0?250.:380.)+float(i)*7.3,ci=floor(g),r2=fract(sin(vec2(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3))))*43758.5),cp=.22+.56*r2;float rr=.14+.20*fract(r2.x*7.7+r2.y);sp=max(sp,hS(rr+.10,rr-.08,length(g-ci-cp))*step(.5,fract(r2.x*3.3+r2.y*5.1))*(.5+.5*r2.y));}c=mix(c,c*vec3(.72,.54,.43),sp*ar*fk*.85);}
    int sc=int(uHA[15].w+.5);if(sc>0){vec2 a=sc==1?vec2(.036,-.022):sc==2?vec2(-.047,.036):vec2(-.013,-.074),b=sc==1?vec2(.060,-.052):sc==2?vec2(-.036,.012):vec2(-.003,-.090);c=mix(c,skin*vec3(.93,.62,.60),hSg(p.xy,a,b,.0010,.0016));}
  }
  // ひげ：1＝あごまで・2＝口ひげ
  if(brd>0){float mu=min(.0058*(1.-pow(x/.029,2.2))*(1.-.38*exp(-x*x*90000.))-abs(p.y+.0488+x*x*9.)+.0006*sin(x*1500.)*step(p.y,-.050),9.),b=mu;if(brd==1){float jg=abs(fract((p.z*1.3+x)*150.)-.5)*.0052+abs(fract((p.z-x)*61.)-.5)*.0040,tl=mix(-.018,-.050,hS(-.055,.006,p.z))-jg/* 毛先のそろわない、ギザギザのふち */,jw=min(tl-p.y,(length(vec2(x/.0190,(p.y+.0625)/.0080))-1.)*.0080-.0016*abs(fract(p.x*260.)-.5));b=max(mu,min(jw,p.z+.056+(p.y+.022)*.80));}c=mix(c,hWm(hair)*.70,clamp(.5+b/(fwidth(b)+1e-6),0.,1.)*fr);}
  // 髪の生えぎわから上
  {float hl=p.y-hdHL(an),k=clamp(.5+hl/(fwidth(hl)+1e-6),0.,1.);c=mix(c,hst==3?mix(skin,hair,.74):hair*.80,k);}
  return humFlat(c*mix(vec3(1.),vec3(.66,.56,.68),dn),n);}
// 布の色：鮮やかすぎる色を少し落ち着かせる（受付のリタの上着と並べても浮かないように）
vec3 hCl(vec3 c){return mix(vec3(dot(c,vec3(.30,.59,.11))),c,.80)*.86;}
// 布の陰：光の来ない側を、境目のはっきりした暗い色にする
vec3 hTone(vec3 c,vec3 n){float d=dot(n,normalize(vec3(uLD.x,uLD.y+.25,uLD.z)));return c*mix(vec3(.70,.66,.80),vec3(1.),hS(-.10,-.02,d));}
/* しわの絵（js/human-wear.js の hmFoldTex が起動のときに1度だけ描く）：r＝陰・g＝線。c＝欄の左下・z＝欄の大きさ・u＝欄の中の場所（0〜1）。
   1本ずつ計算で描くより軽く、線がなめらかになる */
/* 絵は左右に2組あり、人ごとに組と位置・強さを変える（uHA[11].w＝人の番号 0〜1）。全員に同じしわが並ばないように */
vec2 hFt(vec2 c,vec2 z,vec2 u){float sd=uHA[11].w;c.x=c.x*.5+step(.5,sd)*.5;z.x*=.5;float r=fract(sd*7.3),r2=fract(sd*17.9);u.y+=.028*(r-.5)*sin(u.y*6.28)+.020*(r2-.5)*sin(u.x*5.+sd*9.)*step(.05,u.y);vec2 q=clamp(u,.006,.994)*z;return textureGrad(uSkin,c+q,dFdx(u)*z*.8,dFdy(u)*z*.8).rg;}
/* 服（形は js/human-wear.js）。gm＝布の番号、A＝向き（0 前〜1 後ろ）、O＝外側が＋ */
vec3 humWear(int gm,vec4 h,vec3 p,float yn,vec3 n){int ts=int(uHA[2].w+.5);float s=h.w,arm=step(.03,s),x=abs(p.x),A=clamp((vTx.x-.05)/.9,0.,1.),O=(vTx.y-.02)/.4*2.-1.,sg=O<0.?-1.:1.,fs=0.,fi=0.,ln=0.;
  vec3 top=hCl(uHA[2].rgb),c=gm==1?hCl(uHA[3].rgb):gm==2?top:gm==3?hCl(uHA[11].rgb):gm==4?uHA[4].rgb:gm==5?uHA[5].rgb:gm==8?hCl(uHA[11].rgb)*.80:top*.76;
  p.y=min(vCol.b,1.)*2.2;if(vCol.b>1.)return c*vec3(.42,.38,.50);// 布の切り口と裏
  float bk=step(.5,A),ho=asin(clamp(O,-1.,1.))/3.1416+.5;vec2 fo=arm>.5?hFt(vec2(0.,bk*.5),vec2(.25,.5),vec2(ho,s*.5)):yn<2.95?hFt(vec2(.25,bk*.5),vec2(.25,.5),vec2(ho,(yn-1.)*.5)):hFt(vec2(.5,bk*.5),vec2(.5,.5),vec2(p.x*2.5+.5,(p.y-uHY[3]+.10)/(uHY[6]-uHY[3]+.12)));{float am=.72+.38*fract(uHA[11].w*29.7);fs=fo.x*am;fi=fo.y*am;}if(gm==4||gm==5){fs=0.;fi=0.;}/* 革とゴムには布のしわを出さない */
  if(gm==1||gm==2&&yn<3.6&&arm<.5&&ts==1){// ズボン
    if(yn<2.95)ln=max(ln,hL(A-.52,.0032)*step(0.,O));
    if(yn>2.4){vec2 w=vec2(x,p.y-uHY[3]);if(A<.5)ln=max(ln,max(hL(p.x,.0009)*step(-.045,w.y),hL(p.x-.018,.0008)*step(-.02,w.y)));
      else{ln=max(ln,hL(p.x,.0009)*step(-.04,w.y));vec2 bq=vec2(x-.075,w.y-.055);float bb=hBox(bq,vec2(.040,.044-.010*(1.-abs(bq.x)/.040)));ln=max(ln,max(hL(bb,.0009),step(bb,0.)*hL(bq.y-.026,.0008)));}}}
  else if(gm==4){if(uHA[4].w>1.3&&uHA[4].w<1.6){float q=A*sg;c=mix(c,c*1.25,step(A,.24));float u=A/.20*sg,v=fract(p.y*34.)*2.-1.,d=min(abs(u-v),abs(u+v)),fw=fwidth(d)+1e-4,on=step(abs(u),1.12)*step(yn,1.40)*step(.60,yn);c=mix(c,c*.30,on*hS(.34+fw,.34-fw,d)*.8);c=mix(c,vec3(.62,.53,.36),on*hS(.20+fw,.20-fw,d));/* 編み上げのひも */ln=max(ln,hL(A-.24,.006));}ln=max(ln,hL(yn-uHA[4].w+.07,.004));}
  else if(gm==5){ln=max(ln,hL(s-1.88,.010));}
  else if(arm>.5){// 袖
    if(ts==3&&gm==2){fs*=step(s,.5);fi*=step(s,.5);}
    if(gm!=3)ln=max(ln,hL(s-.10,.0045)*step(-.55,O));if(gm==6||gm==8)ln=max(ln,hL(s-1.80,.004)*step(1.5,s));
    if(ts==1&&gm==2)c=mix(c,vec3(.80,.79,.60),hE(.085-abs(s-.55)));}
  else{// 胴
    vec2 w=vec2(x,p.y-uHY[5]);float H=uHY[5]-uHY[4];
    if(A<.5){
      if(ts!=3)ln=max(ln,hL(w.y-.004-x*.06,.0009)*step(.03,x)*step(x,.128));}
    else{
      if(ts!=3){float yk=w.y+.020;ln=max(ln,hL(yk,.0010));ln=max(ln,hL(x,.0008)*step(yk,0.)*step(1.,float(ts==0||ts==4)));}}
    ln=max(ln,hL(A-.50,.0030)*step(yn,4.7));
    if(ts==1&&gm==2){float rb=hE(.020-abs(w.y+H*.60));c=mix(c,vec3(.80,.79,.60),rb);}
    if(ts==3&&gm==2){float hm=3.10;ln=max(ln,hL(yn-hm-.07,.004));}
    if(gm==6){float r=abs(fract(atan(p.x,p.z+.01)*11.)-.5);if(ts==0)ln=max(ln,.55*(1.-hS(.05,.12,r)));}}
  if(arm>.5||gm==1||gm==2&&yn<2.95){float e=hS(1.,.93,abs(O));fi*=e;fs*=e;}// 真横は向きの計算が急に変わるので、しわを消す
  c=hTone(c,n)*mix(vec3(1.),vec3(.74,.70,.84),fs);return mix(c,mix(c*.32,vec3(.055,.045,.11),.55),clamp(max(fi*.85,ln*.70),0.,1.));}
vec3 humA(inout vec3 n,inout float gl,out float plain){vec4 h=vHum;plain=step(h.w,-5.);
  if(h.w<-12.5){plain=0.;gl=0.;vec3 c=(vCol.r<.6?hWm(uHA[1].rgb):uHA[1].rgb)*vCol.r/* まゆは、金髪が濃い肌の上で緑に見えないように少し赤みへ */+vCol.g;// 髪とまゆ：平らな塗り。髪は毛の流れに沿って、影・つやの輪・細い筋を付ける
    if(h.z>.5){float q=h.x+.55*sin(h.y*4.+h.z*2.3),id=floor(h.z+.5),nr=clamp(1.7-fwidth(q)*1.4,0.,1.),l=floor(q),f=abs(fract(q)-.5)*2.,r=fract(sin(l*12.9898+id*78.233)*43758.5453),r2=fract(sin(l*39.346+id*11.135)*24634.6345);vec3 V=normalize(uEye-vWorld);
      float tri=(1.-f)*nr,d=dot(n,normalize(vec3(uLD.x,uLD.y+.25,uLD.z)))+(r-.5)*.30*tri-.10*h.y;c*=mix(vec3(.68,.62,.76),vec3(1.),hS(-.01,.03,d));
      float e=n.y-.50-.30*V.y+.035*sin(q*.42+id*1.9)+.02*sin(q*1.1+id),wd=.035+.085*r2*tri;c=mix(c,c*1.28+vec3(.060,.055,.060),hS(wd,wd*.7,abs(e))*hS(.20,.34,dot(n,V))*.85);
      float fw=fwidth(q)*2.+1e-4;c*=1.-.34*step(r2,.40)*hS(.06+fw,.02,f)*min(1.,.11/fw)*hS(.04,.20,h.y);}// 細い筋（遠いほど薄くして、点々に見えないように）
    return humFlat(c,n)*(gl_FrontFacing?1.:.72);}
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
  if(h.w<-4.){plain=0.;gl=0.;return humFlat(hTone(vCol,n),n)*(gl_FrontFacing?1.:.6);}// 布に縫い付けた物
  float yn=clamp(h.y,0.,7.999);int yi=int(yn);float K=uHA[8].x;vec3 p=vec3(h.x*K,mix(uHY[yi],uHY[yi+1],yn-float(yi)),h.z*K);
  plain=0.;gl=0.;int gm=int(vCol.r*20.+.5);if(gm==10)return humFlat(uHA[0].rgb*mix(vec3(1.),vec3(.66,.58,.70),hS(-.42,-.50,n.y)*step(h.w,1.7)*.0),n);// 肌
  return humFlat(humWear(gm,h,p,yn,n),n);}
`;