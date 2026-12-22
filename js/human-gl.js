'use strict';
/* 人の体（js/human.js）：形の表と、服・顔・髪を描く計算。game.js のシェーダーに入れるので、game.js の前に読む。
   体の形は MakeHuman の公開データ（CC0）から作った。作る道具は D:\Documents\voxel-tools\human */
const HMETA={"n":8806,"nB":2306,"nb":70,"nt":17600,"ntB":4600,"nq":4464,"S":8000,"bones":[["root",-1],["spine05",0],["spine04",1],["spine03",2],["spine02",3],["spine01",4],["clavicle.L",5],["clavicle.R",5],["shoulder01.L",6],["upperarm01.L",8],["upperarm02.L",9],["lowerarm01.L",10],["lowerarm02.L",11],["wrist.L",12],["finger1-1.L",13],["shoulder01.R",7],["upperarm01.R",15],["upperarm02.R",16],["lowerarm01.R",17],["lowerarm02.R",18],["wrist.R",19],["finger1-1.R",20],["finger1-2.L",14],["finger1-2.R",21],["finger1-3.L",22],["finger1-3.R",23],["finger2-1.L",13],["finger2-1.R",20],["finger2-2.L",26],["finger2-2.R",27],["finger2-3.L",28],["finger2-3.R",29],["finger3-1.L",13],["finger3-1.R",20],["finger3-2.L",32],["finger3-2.R",33],["finger3-3.L",34],["finger3-3.R",35],["finger4-1.L",13],["finger4-1.R",20],["finger4-2.L",38],["finger4-2.R",39],["finger4-3.L",40],["finger4-3.R",41],["finger5-1.L",13],["finger5-1.R",20],["finger5-2.L",44],["finger5-2.R",45],["finger5-3.L",46],["finger5-3.R",47],["pelvis.L",0],["upperleg01.L",50],["upperleg02.L",51],["lowerleg01.L",52],["lowerleg02.L",53],["foot.L",54],["pelvis.R",0],["upperleg01.R",56],["upperleg02.R",57],["lowerleg01.R",58],["lowerleg02.R",59],["foot.R",60],["neck01",5],["neck02",62],["neck03",63],["head",64],["toe1-1.L",55],["toe1-1.R",61],["toe2-1.L",55],["toe2-1.R",61]],"shapes":["female_min_min","female_min_max","female_min_mid","female_average_min","female_average_max","female_average_mid","female_max_min","female_max_max","female_max_mid","male_min_min","male_min_max","male_min_mid","male_average_min","male_average_max","male_average_mid","male_max_min","male_max_max","male_max_mid"],"info":{"femaleminmin":1.1936,"femaleminmax":2.2831,"femaleminmid":1.5605,"femaleaveragemin":1.1925,"femaleaveragemax":2.2818,"femaleaveragemid":1.5594,"femalemaxmin":1.1925,"femalemaxmax":2.2818,"femalemaxmid":1.5594,"maleminmin":1.3316,"maleminmax":2.4212,"maleminmid":1.6981,"maleaveragemin":1.3316,"maleaveragemax":2.4212,"maleaveragemid":1.6981,"malemaxmin":1.3316,"malemaxmax":2.4212,"malemaxmid":1.6981}};
const GL_HUMAN=`
// 人の体（js/human.js）の色と服の模様。h＝体の中の場所（左右・高さの目盛り・前後・腕の目盛り）
in vec4 vHum;uniform float uHu;uniform sampler2D uSkin;uniform vec4 uHA[16];uniform float uHY[9];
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
vec3 humEye(vec4 h,vec3 n){int ek=int(vCol.r+.5)*4;vec4 A=EYT[ek],B=EYT[ek+1],C=EYT[ek+2],D=EYT[ek+3];
  if(!gl_FrontFacing)discard;{vec3 gn=normalize(cross(dFdx(vWorld),dFdy(vWorld)));if(abs(dot(gn,normalize(uEye-vWorld)))<.24)discard;}
  vec2 e=h.xy;float op=h.z,fem=uHA[0].w,t=(e.x/A.x+8.8)/18.5,tc=clamp(t,0.,1.),ba=.5+B.w*(min(t,1.)-.5),s=4.*tc*(1.-tc),px=fwidth(e.x)+fwidth(e.y)*.5+1e-4;
  float qu=pow(tc,log(.5)/log(A.z)),ql=pow(tc,log(.5)/log(B.y)),yU=ba+A.y*op*pow(max(0.,4.*qu*(1.-qu)),A.w),yL=ba-B.x*(B.x<0.?1.:op)*pow(max(0.,4.*ql*(1.-ql)),B.z);vec3 sk=uHA[0].rgb,c=sk,DK=vec3(.055,.045,.11);float a=0.;
  #define EA(d) clamp(.5+(d)/px,0.,1.)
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
  float fo=EA(.20-abs(e.y-yx-th-.95*D.x-.3*op))*hS(.08,.25,t)*hS(1.02,.85,t)*.62*step(.01,D.x);c=mix(c,mix(sk*.30,DK,.4),fo);a=max(a,fo);
  if(abs(D.w-1.)<.5){float bg=EA(.18-abs(e.y-yL+1.9+.5*s))*hS(.10,.35,t)*hS(.86,.60,t)*.55;c=mix(c,mix(sk*.35,DK,.3),bg);a=max(a,bg);}
  if(a<.02)discard;return humFlat(mix(sk,c,1.),n);}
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
  float yn=clamp(h.y,0.,7.999);int yi=int(yn);float K=uHA[8].x;vec3 p=vec3(h.x*K,mix(uHY[yi],uHY[yi+1],yn-float(yi)),h.z*K);if(h.y>=8.)p.y=uHY[8]+(h.y-8.)*(uHY[8]-uHY[7]);
  float fem=uHA[0].w,x=abs(p.x),s=h.w,arm=step(.03,s);vec3 skin=uHA[0].rgb,hair=uHA[1].rgb,top=uHA[2].rgb,pan=uHA[3].rgb,boot=uHA[4].rgb,glv=uHA[5].rgb;
  int ts=int(uHA[2].w+.5),hst=int(uHA[1].w+.5),hat=int(uHA[9].x+.5),brd=int(uHA[9].y+.5),eyk=int(uHA[9].z+.5),acc=int(uHA[9].w+.5);
  vec3 c=skin;float lipG=0.,po3=vn(p*900.);gl=.0;float hh=0.,f1=.5,f2=.5;
  // ---- 肌 ----
  float yh=uHY[7],ey=uHA[6].y,hd=hS(uHY[6]+.02,uHY[6]+.05,p.y)*(1.-arm);
  if(p.y>uHY[6]+.005&&s<.03){float fs=fem>.5?.866:1.;vec2 u=vec2(x,(p.y-ey)/fs);vec3 ink=mix(skin*.22,vec3(.055,.045,.11),.6);
    // ほおの赤み
    {float rd=hS(.021,.003,length((u-vec2(.044,-.036))*vec2(.95,1.45)))*step(.05,p.z)*clamp((fem>.5?.20:.06)+uHA[12].x*.8,0.,1.);c=mix(c,c*vec3(1.04,.74,.72),rd);}
    if(p.z>.05){
      // 口：線1本。唇の色を選んだときだけ、唇を塗る
      vec2 tu=vec2(vTx.x,(vTx.y-.02)*2.5);float lt=abs(tu.y-.4832)/.0188,l3=lt*lt*lt,lu=.8937+.0011*exp(-lt*lt*60.)+.0150*l3,ll=.9241-.0128*l3,on=step(.45,tu.y)*step(tu.y,.516)*step(u.y,-.045),pw=fwidth(tu.x)+1e-6,
        lip=clamp(.5+min(tu.x-lu,ll-tu.x)/pw,0.,1.)*on*step(lt,1.);c=mix(c,uHA[14].rgb*(.55+.45*skin),lip*uHA[12].z);
      float mw=.0018*(1.-.75*hS(.20,.62,lt)),ml=clamp(.5+(mw-abs(tu.x-.9097))/pw,0.,1.)*on*step(lt,mix(.50,.86,uHA[12].z));c=mix(c,ink,ml);
      float ls=clamp(.5+(.0006-abs(tu.x-.9290))/pw,0.,1.)*on*hS(.26,.18,lt)*.45;c=mix(c,skin*.45,ls);
      // 鼻：小さな線2本
      {vec2 a=vec2(.0108,-.0438),ba=vec2(.0048,-.0492)-a,v=u-a;float tt=clamp(dot(v,ba)/dot(ba,ba),0.,1.),d=length(v-ba*tt),aa=fwidth(d)+1e-6;c=mix(c,ink,clamp(.5+(.00095*(1.-.5*tt)-d)/aa,0.,1.)*step(.09,p.z));}
      // しわ：線で描く
      float wr=uHA[15].y;if(wr>.04){float d=9.;vec2 a=vec2(.0205,-.043),q=vec2(.0325,-.071)-a,v=u-a;float tt=clamp(dot(v,q)/dot(q,q),0.,1.);d=length(v-q*tt+vec2(.003,0.)*sin(tt*3.14));
        d=min(d,wr>.55?length(vec2(max(0.,x-.026),u.y-.054-.004*cos(x*60.))):9.);d=min(d,wr>.75?length(vec2(max(0.,x-.020),u.y-.065-.004*cos(x*60.))):9.);
        float aa=fwidth(d)+1e-6;c=mix(c,skin*.40,clamp(.5+(.0008-d)/aa,0.,1.)*hS(.04,.5,wr)*.85);}
      // しわ・そばかす・傷あと
      float fk=uHA[15].z;if(fk>.01){float ar=max(hS(.030,.010,length((u-vec2(.040,-.030))*vec2(.8,1.)))*.9,hS(.016,.005,abs(u.y+.018))*hS(.016,.006,u.x)*.8);float sp=0.;for(int i=0;i<2;i++){float aa=atan(p.x,p.z-.02)*.105;vec2 g=mat2(.82,.57,-.57,.82)*vec2(aa,p.y)*(i==0?270.:410.)+float(i)*7.3,ci=floor(g),r2=fract(sin(vec2(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3))))*43758.5),cp=.22+.56*r2;float rr=.14+.20*fract(r2.x*7.7+r2.y);sp=max(sp,hS(rr+.10,rr-.08,length(g-ci-cp))*step(.5,fract(r2.x*3.3+r2.y*5.1))*(.5+.5*r2.y));}c=mix(c,c*vec3(.72,.54,.43),sp*ar*fk*.85);}
      int sc=int(uHA[15].w+.5);if(sc>0){vec2 a=sc==1?vec2(.030,-.026):sc==2?vec2(-.040,.034):vec2(-.016,-.092),b2=sc==1?vec2(.058,-.066):sc==2?vec2(-.030,.010):vec2(-.004,-.112),v=vec2(p.x,u.y),ba=b2-a;float tt=clamp(dot(v-a,ba)/dot(ba,ba),0.,1.),dd=length(v-a-ba*tt)+(vn(p*160.)-.5)*.0012,wd=.0017*(1.-abs(tt-.5)*1.5);float s1=hS(wd+.0009,wd-.0003,dd);c=mix(c,skin*vec3(1.02,.80,.78),s1*.7);c*=1.-.12*hS(.0012,.0,abs(dd-wd-.0009))*step(dd,.005);hh-=s1*.0005;}}
    // ひげ
    if(brd>0){float u=p.y-ey,mu=hS(-.0004,.0004,.0068*(1.-pow(x/.034,2.2))-abs(u+.0595+x*x*7.))*step(.06,p.z),tl=-.014-.042*hS(.060,.104,p.z),bl=-.084-.50*(p.z-.045),jaw=hS(tl+.006,tl-.016,u)*hS(bl-.010,bl+.016,u)*hS(.046,.064,p.z)*hS(.98,1.14,length(vec2(x/.0285,(u+.0735)/.0118)));float b=brd==1?max(jaw,mu):mu;c=mix(c,mix(skin*.72,hair*.6,.6)*(.85+.3*f1),0.);c=mix(c,hair*.62,hS(.42,.58,b));}
    // 髪：生えぎわから上
    {float front=mix(uHY[8]-.052,uHY[8]-.050,fem);float hl=p.y-mix(yh+.005,front,hS(.030,.098,p.z))-.030*hS(.050,.072,x)*hS(.040,.052,p.z)*(1.-hS(.058,.072,p.z))-.0065*(1.-cos(min(x,.05)*63.))*hS(.05,.08,p.z)+.012*(1.-hS(0.,.05,x))*(1.-hS(-.05,-.01,p.z));
      float lf=vn(vec3(p.x*520.,p.y*40.,p.z*90.)),hs=hS(-.001,.0004,hl)*step(yh-.03,p.y);hs*=mix(1.,hS(.985,1.015,length(vec2((p.z-.046)/.026,(p.y-ey+.018)/.033))),step(.0605,x));
      if(hst==3&&hat!=2){c=mix(c,mix(c,hair,.72),hs);}
      else{c=mix(c,hair*.86,hs);float hw=fwidth(hl)+1e-6;c=mix(c,vec3(.05,.045,.11),clamp(.5+(.0011-abs(hl))/hw,0.,1.)*step(yh-.02,p.y)*hS(.88,1.,length(vec2((p.z-.046)/.026,(p.y-ey+.018)/.033))+step(x,.0605)));gl*=1.-hs;}
      // 帽子・ニット帽（形は human.js でふくらませる）
      if(hat==1||hat==4){float lim=mix(yh+.062,uHY[8]-.066,hS(-.06,.09,p.z)),k=hE(p.y-lim);vec3 kc=uHA[10].rgb;
        if(hat==4){float rb=sin(atan(p.x,p.z-.02)*46.);kc*=.9+.14*rb;hh+=k*rb*.0011;float bd=1.-hE(p.y-lim-.036);kc*=mix(1.,1.18,bd);kc*=1.-.5*hL(p.y-lim-.036,.0012);}
        else{float sm=min(abs(p.x),min(abs(p.x*.5+(p.z-.02)*.866),abs(p.x*.5-(p.z-.02)*.866)));kc*=1.-.35*hL(sm,.0008);kc*=1.-.3*hL(p.y-lim-.012,.0007);}
        c=mix(c,kc,k);gl=mix(gl,.02,k);}}}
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
    float nl=uHY[6]+.004-.52*max(p.z+.02,0.)+1.3*max(0.,x-.058);float hem=ts==0?3.12:ts==1?3.6:ts==2?3.3:ts==3?3.2:3.1;float sl=ts==3?.52:1.94;
    float tk=mix(hE(yn-hem)*hE(nl-p.y),hE(sl-s),arm);vec3 tc=top,dk=top*.78,lt=mix(top,vec3(1.),.2);
    if(ts==2){float vs=(1.-arm)*step(s,.03)*hE(.137-x+(5.2-yn)*.03)*hE(abs(p.x)-.012*step(0.,p.z)-max(0.,(yn-4.9))*.045*step(0.,p.z));tc=mix(uHA[11].rgb,top,vs);tc*=1.-.5*hL(.137-x+(5.2-yn)*.03-.006,.0009)*(1.-arm);bump+=vs*.006;}
    float fr=step(.0,p.z)*(1.-arm);
    // 前の合わせ・ファスナー・胸のポケット
    if(ts==0||ts==4){tc*=1.-.5*fr*hL(abs(p.x)-.017,.0008);float bn=fr*step(abs(p.x),.016);tc*=mix(1.,1.06,bn);vec2 bq=vec2(p.x,fract((p.y-.02)*9.)/9.-.055);float bd=hS(.0062,.0052,length(bq));tc=mix(tc,vec3(.16,.14,.12),bd*fr);bump+=bn*.003;}
    if(ts==1){tc=mix(tc,vec3(.75,.75,.72),fr*hS(.0045,.0035,abs(p.x))*(.6+.4*step(.5,fract(p.y*220.))));tc*=1.-.45*fr*hL(abs(p.x)-.013,.0008);float rb=hE(.018-abs(p.y-mix(uHY[4],uHY[5],.42)))*(1.-arm)+arm*hE(.10-abs(s-.62));tc=mix(tc,vec3(.86,.85,.62),rb);}
    if(ts==0||ts==1||ts==4||ts==2){float py=mix(uHY[4],uHY[5],.60);vec2 pq=vec2(x-.074,p.y-py);float pb=hBox(pq,vec2(.036,.044)),w=fr*(ts==2?step(.02,x):1.);tc*=1.-.5*w*max(hL(pb,.0010),step(pb,0.)*hL(pq.y-.022,.0010));tc*=1.-.08*w*step(pb,0.);bump+=w*hS(.003,-.003,pb)*.004;
      float py2=mix(uHY[3],uHY[4],.62);vec2 p2=vec2(x-.084,p.y-py2);float pb2=hBox(p2,vec2(.042,.052));if(ts!=1&&ts!=2){tc*=1.-.5*fr*max(hL(pb2,.0010),step(pb2,0.)*hL(p2.y-.030,.0010));bump+=fr*hS(.003,-.003,pb2)*.004;}}
    if(ts==3){vec2 lq=vec2(p.x,p.y-mix(uHY[4],uHY[5],.66));float lo=hBox(lq,vec2(.055,.030));tc=mix(tc,lt,fr*step(lo,0.)*(1.-step(hBox(lq,vec2(.049,.024)),0.)));tc=mix(tc,lt,fr*step(abs(lq.y-lq.x*.35),.006)*step(lo,-.006));tc=mix(tc,dk,hE(.012-(nl-p.y))*(1.-arm));}
    // 肩・わき・そでの縫い目、すそとそで口
    tc*=1.-.4*hL(s-.10,.006)*arm;tc*=1.-.35*arm*hL(sl-s-.07,.008);tc*=1.-.35*(1.-arm)*hL(yn-hem-.07,.006);if(ts!=3)tc=mix(tc,tc*.84,arm*hE(s-(sl-.13)));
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
  if(h.w<-1.5)c=skin;gl=0.;{float hd2=hS(6.3,6.4,h.y)*(1.-arm),u=(p.y-ey)/(fem>.5?.866:1.),uj=-.121+.46*clamp(.092-p.z,0.,.09),dn=hS(-.42,-.50,n.y)*(1.-hd2);
    dn=max(dn,(1.-arm)*step(5.6,h.y)*step(h.y,7.2)*max(hS(.46,.54,vCol.b),hS(.03,.06,vCol.b)*hS(.034,.032,u-uj))*hS(-.0004,.0004,p.y-(uHY[6]+.014+.22*max(0.,p.z-.02)+2.0*max(0.,.030-p.z))));
    /* あご：下を向いた度合い（vCol.g。js/human.js でならした値）のさかいで、陰をくっきり分けて線を引く */
    float hz=step(6.2,h.y)*(1.-arm)*step(vCol.b,.55),fw=fwidth(vCol.g)+1e-5,jd=vCol.g-.50,jt=mix(.008,.044,hS(.044,.064,p.z)),nj=hz*hS(-.034,-.024,u-uj)*hS(jt+.004,jt-.004,u-uj)*step(dFdx(vCol.g)*dFdx(h.y)+dFdy(vCol.g)*dFdy(h.y),0.)*step(fw,.12);
    dn=mix(dn,max(clamp(.5+jd/fw,0.,1.)*hS(jt+.004,jt,u-uj)*step(.036,p.z),dn*step(u,uj+.034)*hS(.02,.05,vCol.b)),hz);
    c*=mix(vec3(1.),vec3(.66,.58,.70),dn*(1.-k));
    c=mix(c,mix(skin*.22,vec3(.055,.045,.11),.6),clamp(.5+.9*hS(.008,.050,p.z)-abs(jd/fw),0.,1.)*nj*hS(.036,.044,p.z)*(1.-k));
    c*=mix(vec3(1.),vec3(.78,.74,.82),hS(-.42,-.50,n.y)*k);}
  return humFlat(c,n);}
`;