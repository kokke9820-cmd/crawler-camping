'use strict';
/* 人の体（js/human.js）：形の表と、服・顔・髪を描く計算。game.js のシェーダーに入れるので、game.js の前に読む。
   体の形は MakeHuman の公開データ（CC0）から作った。作る道具は D:\Documents\voxel-tools\human */
const HMETA={"n":6531,"nB":2323,"nb":70,"nt":13000,"ntB":4600,"S":8000,"bones":[["root",-1],["spine05",0],["spine04",1],["spine03",2],["spine02",3],["spine01",4],["clavicle.L",5],["clavicle.R",5],["shoulder01.L",6],["upperarm01.L",8],["upperarm02.L",9],["lowerarm01.L",10],["lowerarm02.L",11],["wrist.L",12],["finger1-1.L",13],["shoulder01.R",7],["upperarm01.R",15],["upperarm02.R",16],["lowerarm01.R",17],["lowerarm02.R",18],["wrist.R",19],["finger1-1.R",20],["finger1-2.L",14],["finger1-2.R",21],["finger1-3.L",22],["finger1-3.R",23],["finger2-1.L",13],["finger2-1.R",20],["finger2-2.L",26],["finger2-2.R",27],["finger2-3.L",28],["finger2-3.R",29],["finger3-1.L",13],["finger3-1.R",20],["finger3-2.L",32],["finger3-2.R",33],["finger3-3.L",34],["finger3-3.R",35],["finger4-1.L",13],["finger4-1.R",20],["finger4-2.L",38],["finger4-2.R",39],["finger4-3.L",40],["finger4-3.R",41],["finger5-1.L",13],["finger5-1.R",20],["finger5-2.L",44],["finger5-2.R",45],["finger5-3.L",46],["finger5-3.R",47],["pelvis.L",0],["upperleg01.L",50],["upperleg02.L",51],["lowerleg01.L",52],["lowerleg02.L",53],["foot.L",54],["pelvis.R",0],["upperleg01.R",56],["upperleg02.R",57],["lowerleg01.R",58],["lowerleg02.R",59],["foot.R",60],["neck01",5],["neck02",62],["neck03",63],["head",64],["toe1-1.L",55],["toe1-1.R",61],["toe2-1.L",55],["toe2-1.R",61]],"shapes":["female_min_min","female_min_max","female_min_mid","female_average_min","female_average_max","female_average_mid","female_max_min","female_max_max","female_max_mid","male_min_min","male_min_max","male_min_mid","male_average_min","male_average_max","male_average_mid","male_max_min","male_max_max","male_max_mid"],"info":{"femaleminmin":1.1936,"femaleminmax":2.2831,"femaleminmid":1.5605,"femaleaveragemin":1.1925,"femaleaveragemax":2.2818,"femaleaveragemid":1.5594,"femalemaxmin":1.1925,"femalemaxmax":2.2818,"femalemaxmid":1.5594,"maleminmin":1.3316,"maleminmax":2.4212,"maleminmid":1.6981,"maleaveragemin":1.3316,"maleaveragemax":2.4212,"maleaveragemid":1.6981,"malemaxmin":1.3316,"malemaxmax":2.4212,"malemaxmid":1.6981}};
const GL_HUMAN=`
// 人の体（js/human.js）の色と服の模様。h＝体の中の場所（左右・高さの目盛り・前後・腕の目盛り）
in vec4 vHum;uniform float uHu;uniform vec4 uHA[16];uniform float uHY[9];
float hS(float a,float b,float x){return smoothstep(a,b,x);}
float hE(float d){float a=fwidth(d)+1e-5;return smoothstep(-a,a,d);}
float hL(float d,float w){float a=fwidth(d)+1e-5;return (1.-smoothstep(w,w+a,abs(d)))*clamp(w*2.2/a,.25,1.);}
float hBox(vec2 p,vec2 b){vec2 q=abs(p)-b;return max(q.x,q.y);}
vec3 humA(inout vec3 n,inout float gl,out float plain){vec4 h=vHum;plain=step(h.w,-5.);
  if(h.w<-5.&&h.w>-7.5){plain=0.;gl=.10;float q=vn(vec3(h.x*520.,h.y*14.,1.))*.6+vn(vec3(h.x*210.,h.y*6.,5.))*.4;return vCol*(.62+.62*q);}
  float yn=clamp(h.y,0.,7.999);int yi=int(yn);float K=uHA[8].x;vec3 p=vec3(h.x*K,mix(uHY[yi],uHY[yi+1],yn-float(yi)),h.z*K);if(h.y>=8.)p.y=uHY[8]+(h.y-8.)*(uHY[8]-uHY[7]);
  float fem=uHA[0].w,x=abs(p.x),s=h.w,arm=step(.03,s);vec3 skin=uHA[0].rgb,hair=uHA[1].rgb,top=uHA[2].rgb,pan=uHA[3].rgb,boot=uHA[4].rgb,glv=uHA[5].rgb;
  int ts=int(uHA[2].w+.5),hst=int(uHA[1].w+.5),hat=int(uHA[9].x+.5),brd=int(uHA[9].y+.5),eyk=int(uHA[9].z+.5),acc=int(uHA[9].w+.5);
  vec3 c=skin;gl=.05;float hh=0.,f1=vn(p*60.),f2=vn(p*21.+4.);c*=.95+.09*(f1*.6+f2*.4);
  // ---- 肌 ----
  float yh=uHY[7],ey=uHA[6].y,hd=hS(uHY[6]+.02,uHY[6]+.05,p.y)*(1.-arm);
  c=mix(c,c*vec3(1.05,.86,.80),hS(2.1,2.9,s)*.6);
  if(p.y>uHY[6]+.03&&s<.03){vec4 E=p.x>0.?uHA[6]:uHA[7];
    float red=hS(.032,.0,length(p.xy-vec2(sign(p.x)*.042,ey-.038)))*.3+hS(.018,.0,length(p.xy-vec2(0.,ey-.045)))*.35;red*=step(.05,p.z)*(1.+uHA[12].x*(uHA[12].x>0.?2.2:1.));c=mix(c,c*vec3(1.08,.82,.76),red);
    if(p.z>.06){float my=ey-(fem>.5?.0624:.0721),hw=fem>.5?.0235:.0265,ux=x/hw,up=(1.-ux*ux)*.0062*(1.+.35*hS(.35,.12,ux)-.22*hS(.14,0.,ux)),lo=(1.-ux*ux)*.0088,dl=min(p.y-(my-lo),(my+up)-p.y),lip=hS(-.0012,.0022,dl)*step(ux,1.);
      c=mix(c,mix(skin*(fem>.5?vec3(.90,.62,.60):vec3(.88,.70,.66)),uHA[14].rgb*(.55+.45*skin),uHA[12].z),lip*.85);c*=1.-.55*lip*hL(p.y-my,.0007);gl=mix(gl,.16,lip);
      vec2 q=vec2((p.x-E.x)*sign(p.x),p.y-E.y);q.x-=uHA[12].y*.0045;float t=(q.x+.020)/.046,by=.0152+uHA[13].w*(uHA[13].w>0.?.0062:.0030)+uHA[15].x*(t-.42)*.0105+.0062*sin(clamp(t,0.,1.)*2.35)-.0020*t,bw=(fem>.5?.0026:.0042)*(1.+uHA[14].w*(uHA[14].w>0.?.95:.6))*(1.-.75*hS(.45,1.,t))*hS(-.02,.12,t);
      float br=hS(bw+.0012,bw-.0008,abs(q.y-by))*hS(-.03,.12,t)*step(t,1.04)*(.75+.4*vn(vec3(q.x*900.+q.y*900.,q.y*260.,1.)));c=mix(c,mix(hair*.55,skin*.42,.35),clamp(br,0.,1.)*.88);
      float ld=length(q/vec2(.0165,.0066*(eyk==1?.6:eyk==2?1.25:1.)));c=mix(c,vec3(.2,.13,.1),hS(1.2,1.02,ld)*hS(0.,.4,q.y/.0066)*.7);
      // しわ・そばかす・傷あと
      float fs=fem>.5?.866:1.;vec2 u=vec2(x,(p.y-ey)/fs);float wr=uHA[15].y;if(wr>.01){float w=0.,cw=0.,nz=(vn(p*70.)-.5)*.0030;for(int i=0;i<3;i++){float yy=.052+float(i)*.0115+nz+u.x*u.x*-1.6;w=max(w,hS(.0016,.0002,abs(u.y-yy))*hS(.046,.028,u.x)*.75);}
        w=max(w,hS(.0013,.0002,abs(u.x-.0065-.15*(u.y-.018)))*hS(.013,.007,abs(u.y-.020))*.7);
        float nd=-.034-u.y,nf=u.x-(.0225+nd*.52-nd*nd*4.6);w=max(w,hS(.0038,.0,abs(nf+nz*.6))*hS(.0,.008,nd)*hS(.046,.026,nd)*.55);
        vec2 k=vec2(u.x-.0425,u.y+.001);float an=atan(k.y,k.x);cw=.55*(hS(.20,.0,abs(fract(an*2.2+.5)-.5))*hS(1.,.75,abs(an))*hS(.0075,.0105,length(k))*hS(.0215,.0125,length(k)));
        w=max(w,hS(.0024,.0002,abs(length(vec2((u.x-.030)*.8,u.y+.002))-.0160))*hS(-.004,-.010,u.y)*hS(.020,.012,abs(u.x-.030))*.7);
        c*=1.-.42*wr*max(w,cw*.6);hh-=wr*w*.0016;c=mix(c,c*vec3(.97,.95,.93),wr*.6*f1);}
      float fk=uHA[15].z;if(fk>.01){float ar=max(hS(.030,.010,length((u-vec2(.040,-.030))*vec2(.8,1.)))*.9,hS(.016,.005,abs(u.y+.018))*hS(.016,.006,u.x)*.8);float sp=0.;for(int i=0;i<2;i++){float aa=atan(p.x,p.z-.02)*.105;vec2 g=mat2(.82,.57,-.57,.82)*vec2(aa,p.y)*(i==0?270.:410.)+float(i)*7.3,ci=floor(g),r2=fract(sin(vec2(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3))))*43758.5),cp=.22+.56*r2;float rr=.14+.20*fract(r2.x*7.7+r2.y);sp=max(sp,hS(rr+.10,rr-.08,length(g-ci-cp))*step(.5,fract(r2.x*3.3+r2.y*5.1))*(.5+.5*r2.y));}c=mix(c,c*vec3(.72,.54,.43),sp*ar*fk*.85);}
      int sc=int(uHA[15].w+.5);if(sc>0){vec2 a=sc==1?vec2(.030,-.026):sc==2?vec2(-.040,.034):vec2(-.016,-.092),b2=sc==1?vec2(.058,-.066):sc==2?vec2(-.030,.010):vec2(-.004,-.112),v=vec2(p.x,u.y),ba=b2-a;float tt=clamp(dot(v-a,ba)/dot(ba,ba),0.,1.),dd=length(v-a-ba*tt)+(vn(p*160.)-.5)*.0012,wd=.0017*(1.-abs(tt-.5)*1.5);float s1=hS(wd+.0009,wd-.0003,dd);c=mix(c,skin*vec3(1.02,.80,.78),s1*.7);c*=1.-.12*hS(.0012,.0,abs(dd-wd-.0009))*step(dd,.005);hh-=s1*.0005;}}
    // ひげ
    if(brd>0&&p.z>-.01){float jaw=hS(ey-.052,ey-.066,p.y)*hS(uHY[6]+.052,uHY[6]+.066,p.y+p.z*.25)*hS(-.01,.02,p.z);float side=hS(.045,.058,x)*hS(ey-.012,ey-.05,p.y)*hS(.0,.02,p.z)*step(x,.075);float mu=hS(.0,.003,p.y-(ey-.070))*hS(.0,.004,(ey-.052)-p.y-x*.10)*hS(.036,.030,x)*step(.07,p.z);float lipf=1.-hS(1.15,.95,length(vec2(x/.028,(p.y-(ey-.0735))/.0115)));
      float b=brd==1?max(max(jaw*lipf,side),mu):mu;b=clamp(b*(.8+.35*vn(p*vec3(500.,140.,300.))),0.,1.);c=mix(c,hair*(.72+.4*vn(p*vec3(420.,60.,420.))),b);hh+=b*vn(p*vec3(420.,60.,420.))*.0008;}
    // 髪：生えぎわから上
    {float front=mix(uHY[8]-.052,uHY[8]-.050,fem);float hl=p.y-mix(yh+.005,front,hS(.046,.090,p.z))-.030*hS(.050,.072,x)*hS(.040,.052,p.z)*(1.-hS(.058,.072,p.z));
      float lf=vn(vec3(p.x*520.,p.y*40.,p.z*90.)),hs=hS(-.003,.006,hl+(vn(p*280.)-.5)*.007)*step(yh-.02,p.y);hs*=1.-step(.074,x)*step(abs(p.z-.028),.034)*step(p.y,ey+.014);
      if(hst==3&&hat!=2){c=mix(c,mix(c,hair,.55)*(.8+.3*vn(p*600.)),hs*.75);}
      else{vec3 hc=hair*(.66+.5*lf)*(.85+.25*vn(p*vec3(90.,9.,30.)));c=mix(c,hc,hs);hh+=hs*lf*.0016;gl=mix(gl,.10,hs);}
      // 帽子・ニット帽（形は human.js でふくらませる）
      if(hat==1||hat==4){float lim=mix(yh+.062,uHY[8]-.066,hS(-.06,.09,p.z)),k=hE(p.y-lim);vec3 kc=uHA[10].rgb;
        if(hat==4){float rb=sin(atan(p.x,p.z-.02)*46.);kc*=.9+.14*rb;hh+=k*rb*.0011;float bd=1.-hE(p.y-lim-.036);kc*=mix(1.,1.18,bd);kc*=1.-.5*hL(p.y-lim-.036,.0012);}
        else{float sm=min(abs(p.x),min(abs(p.x*.5+(p.z-.02)*.866),abs(p.x*.5-(p.z-.02)*.866)));kc*=1.-.35*hL(sm,.0008);kc*=1.-.3*hL(p.y-lim-.012,.0007);}
        c=mix(c,kc,k);gl=mix(gl,.02,k);}}}
  // ---- 服 ----
  float fold=vn(vec3(p.x*16.+p.y*9.,p.y*11.-p.x*5.,p.z*16.))*.6+vn(vec3(p.x*30.,p.y*24.+p.z*10.,p.z*30.)+9.)*.28;float wv=.96+.05*vn(p*420.);vec3 cloth=vec3(0.);float k=0.,bump=0.;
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
  // 細かい凹凸を面の向きに
  vec3 dx=dFdx(vWorld),dy=dFdy(vWorld),r1=cross(dy,n),r2=cross(n,dx);float de=dot(dx,r1);float hx=dFdx(hh),hy=dFdy(hh);float lm=length(dx)+length(dy);hx=clamp(hx,-lm,lm);hy=clamp(hy,-lm,lm);vec3 g=sign(de)*(hx*r1+hy*r2);
  vec3 n2=normalize(abs(de)*n-g);if(plain<.5&&abs(de)>1e-12)n=n2;
  if(h.w<-1.5&&h.w>-4.){// 目（-2）
    vec4 E=p.x>0.?uHA[6]:uHA[7];vec3 q=(p-E.xyz)/E.w;float d=length(q.xy-vec2(p.x>0.?-.02:.02,-.02));vec3 ir=uHA[13].rgb*mix(.62,1.22,hS(.16,.4,d));c=mix(ir,vec3(.86,.84,.81),hE(d-.44));c=mix(vec3(.05),c,hE(d-.19));c*=mix(.5,1.,hS(.39,.46,d)+1.-hS(.34,.41,d));c*=mix(1.,.72,hS(.05,.45,q.y));c=mix(c,vec3(1.),hS(.11,.07,length(q.xy-vec2(.14,.16))));gl=.3;}
  return c;}
`;
