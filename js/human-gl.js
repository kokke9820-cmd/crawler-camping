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
vec3 humA(inout vec3 n,inout float gl,out float plain){vec4 h=vHum;plain=step(h.w,-5.);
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
  vec3 c=skin;float lipG=0.,po3=vn(p*900.);gl=.05;float hh=0.,f1=vn(p*60.),f2=vn(p*21.+4.);c*=.95+.09*(f1*.6+f2*.4);
  // ---- 肌 ----
  // 毛穴ときめ：軸に沿った格子が見えないよう、斜めに回した向きで重ねる。遠くでは消す
  {vec3 pr=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*p,ps2=mat3(.60,0.,-.80,.64,.60,.48,.48,-.80,.36)*p;float px=length(dFdx(p))+length(dFdy(p)),fa=hS(.0012,.0003,px);float po=.5*(vn(pr*1700.)+vn(ps2*1300.+5.)),po2=.5*(vn(pr*640.+7.)+vn(ps2*480.+2.)),am=fem>.5?.62:1.;
    c*=1.+fa*am*(.10*(po-.5)+.09*(po2-.5));hh-=fa*am*(hS(.50,.80,po)*.00008+hS(.48,.75,po2)*.00009);c=mix(c,c*vec3(1.04,.94,.915),hS(.45,.80,.5*(vn(pr*95.+3.)+vn(ps2*60.)))*.30*am);}
  float yh=uHY[7],ey=uHA[6].y,hd=hS(uHY[6]+.02,uHY[6]+.05,p.y)*(1.-arm);
  c=mix(c,c*vec3(1.05,.86,.80),hS(2.1,2.9,s)*.6);
  if(p.y>uHY[6]+.005&&s<.03){vec4 E=p.x>0.?uHA[6]:uHA[7];
    if(fem<.5&&brd==0){float sb=hS(ey-.030,ey-.058,p.y-x*.12)*hS(uHY[6]+.025,uHY[6]+.055,p.y)*hS(-.01,.03,p.z);c=mix(c,c*mix(vec3(.80,.82,.86),vec3(.62),hS(.60,.78,vn(mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*p*2100.))),sb*.55);}
    float red=hS(.032,.0,length(p.xy-vec2(sign(p.x)*.042,ey-.038)))*.3+hS(.018,.0,length(p.xy-vec2(0.,ey-.045)))*.35;red*=step(.05,p.z)*(1.+uHA[12].x*(uHA[12].x>0.?2.2:1.));c=mix(c,c*vec3(1.08,.82,.76),red);
    // 肌の細かいむら・しわ（img/human/skin.jpg：左上＝若い肌のむら、右上・左下＝年を重ねた男女のしわ、右下＝赤み）
    if(vTx.x>.69){vec2 sq=vec2((vTx.x*2048.-1410.)/624.,((1.-(vTx.y-.02)*2.5)*2048.-749.)/620.);if(all(greaterThan(sq,vec2(.004)))&&all(lessThan(sq,vec2(.996)))){vec2 sx=dFdx(sq)*.5,sy=dFdy(sq)*.5;vec2 so=sq*.5;
      float fd=hS(uHY[6]+.012,uHY[6]+.04,p.y)*hS(.004,-.016,p.y-mix(uHY[7]+.005,mix(uHY[8]-.052,uHY[8]-.050,fem),hS(.030,.098,p.z))-.030*hS(.050,.072,x)*hS(.040,.052,p.z)*(1.-hS(.058,.072,p.z))),wr=uHA[15].y,a=textureGrad(uSkin,so,sx,sy).r-.5,b=textureGrad(uSkin,so+(fem>.5?vec2(0.,.5):vec2(.5,0.)),sx,sy).r-.5,r=textureGrad(uSkin,so+.5,sx,sy).r-.5,bs=textureLod(uSkin,so+(fem>.5?vec2(0.,.5):vec2(.5,0.)),1.6).r-.5;a=clamp(a,-.16,.16);b=clamp(b,-.34,.14);r=clamp(r,-.15,.28);
      c*=1.+fd*a*(fem>.5?.55:.85);hh+=fd*a*.0007;c*=mix(vec3(1.),vec3(1.06,.80,.74),clamp(r*1.5,0.,1.)*fd);
      c*=1.+fd*wr*(b*.75+bs*.6)*vec3(1.1,1.25,1.3);hh+=fd*wr*clamp(bs,-.25,.1)*.0040;c=mix(c,c*vec3(.97,.94,.91),wr*.7*f1);}}
    if(p.z>.06){vec2 tu=vec2(vTx.x,(vTx.y-.02)*2.5);float lt=abs(tu.y-.4832)/.0188,l3=lt*lt*lt,lu=.8937+.0011*exp(-lt*lt*60.)+.0150*l3,ll=.9241-.0128*l3,lw=.0009+.0006*vn(p*900.),lip=hS(lu-lw,lu+lw,tu.x)*hS(ll+lw*1.4,ll-lw*1.4,tu.x)*step(.45,tu.y)*step(tu.y,.516)*hS(1.06,.97,lt),inn=lip*hS(.0046,.0026,abs(tu.x-.9097));
      c=mix(c,mix(skin*(fem>.5?vec3(.90,.62,.60):vec3(.90,.765,.725)),uHA[14].rgb*(.55+.45*skin),uHA[12].z),lip*.85);c*=1.-lip*.09*vn(vec3(tu.y*2600.,tu.x*260.,1.));c=mix(c,skin*vec3(.30,.11,.10),inn*.85);lipG=lip*(1.-inn);hh+=lip*(vn(vec3(tu.y*4200.,tu.x*400.,3.))-.5)*.00012;
      vec2 q=vec2((p.x-E.x)*sign(p.x),p.y-E.y);q.x-=uHA[12].y*.0045;float t=(q.x+.020)/.046,by=.0152+uHA[13].w*(uHA[13].w>0.?.0062:.0030)+uHA[15].x*(t-.42)*.0105+.0062*sin(clamp(t,0.,1.)*2.35)-.0020*t,bw=(fem>.5?.0026:.0042)*(1.+uHA[14].w*(uHA[14].w>0.?.95:.6))*(1.-.75*hS(.45,1.,t))*hS(-.02,.12,t);
      float br=hS(bw+.0012,bw-.0008,abs(q.y-by))*hS(-.03,.12,t)*step(t,1.04)*(.75+.4*vn(vec3(q.x*900.+q.y*900.,q.y*260.,1.)));c=mix(c,mix(hair*.55,skin*.42,.35),0.);
      float ld=length(q/vec2(.0165,.0066*(eyk==1?.6:eyk==2?1.25:1.)));c*=1.-.20*hS(1.5,1.0,ld)*hS(-.2,.4,q.y/.0066);
      // しわ・そばかす・傷あと
      float fs=fem>.5?.866:1.;vec2 u=vec2(x,(p.y-ey)/fs);
      float fk=uHA[15].z;if(fk>.01){float ar=max(hS(.030,.010,length((u-vec2(.040,-.030))*vec2(.8,1.)))*.9,hS(.016,.005,abs(u.y+.018))*hS(.016,.006,u.x)*.8);float sp=0.;for(int i=0;i<2;i++){float aa=atan(p.x,p.z-.02)*.105;vec2 g=mat2(.82,.57,-.57,.82)*vec2(aa,p.y)*(i==0?270.:410.)+float(i)*7.3,ci=floor(g),r2=fract(sin(vec2(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3))))*43758.5),cp=.22+.56*r2;float rr=.14+.20*fract(r2.x*7.7+r2.y);sp=max(sp,hS(rr+.10,rr-.08,length(g-ci-cp))*step(.5,fract(r2.x*3.3+r2.y*5.1))*(.5+.5*r2.y));}c=mix(c,c*vec3(.72,.54,.43),sp*ar*fk*.85);}
      int sc=int(uHA[15].w+.5);if(sc>0){vec2 a=sc==1?vec2(.030,-.026):sc==2?vec2(-.040,.034):vec2(-.016,-.092),b2=sc==1?vec2(.058,-.066):sc==2?vec2(-.030,.010):vec2(-.004,-.112),v=vec2(p.x,u.y),ba=b2-a;float tt=clamp(dot(v-a,ba)/dot(ba,ba),0.,1.),dd=length(v-a-ba*tt)+(vn(p*160.)-.5)*.0012,wd=.0017*(1.-abs(tt-.5)*1.5);float s1=hS(wd+.0009,wd-.0003,dd);c=mix(c,skin*vec3(1.02,.80,.78),s1*.7);c*=1.-.12*hS(.0012,.0,abs(dd-wd-.0009))*step(dd,.005);hh-=s1*.0005;}}
    // ひげ
    if(brd>0){float u=p.y-ey,mu=hS(-.0715,-.067,u+x*.16)*hS(-.049,-.054,u+x*.10)*hS(.035,.027,x)*step(.06,p.z),tl=-.014-.042*hS(.060,.104,p.z),bl=-.084-.50*(p.z-.045),jaw=hS(tl+.006,tl-.016,u)*hS(bl-.010,bl+.016,u)*hS(.046,.064,p.z)*hS(.98,1.14,length(vec2(x/.0285,(u+.0735)/.0118)));float b=brd==1?max(jaw,mu):mu;c=mix(c,mix(skin*.72,hair*.6,.6)*(.85+.3*f1),b*.62);}
    // 髪：生えぎわから上
    {float front=mix(uHY[8]-.052,uHY[8]-.050,fem);float hl=p.y-mix(yh+.005,front,hS(.030,.098,p.z))-.030*hS(.050,.072,x)*hS(.040,.052,p.z)*(1.-hS(.058,.072,p.z));
      float lf=vn(vec3(p.x*520.,p.y*40.,p.z*90.)),hs=hS(-.007,.012,hl+(vn(p*700.)-.5)*.010)*step(yh-.02,p.y);hs*=mix(1.,hS(.92,1.12,length(vec2((p.z-.046)/.026,(p.y-ey+.018)/.033))),step(.0605,x));
      if(hst==3&&hat!=2){c=mix(c,mix(c,hair,.55)*(.8+.3*vn(p*600.)),hs*.75);}
      else{float h2=hS(-.006,.016,hl+(vn(p*850.)-.5)*.012)*step(yh-.02,p.y);c=mix(c,mix(skin*.7,hair*.55,.82)*(.8+.4*lf),h2*mix(1.,hS(.92,1.12,length(vec2((p.z-.046)/.026,(p.y-ey+.018)/.033))),step(.0605,x))*.95);gl*=1.-hs;}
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
  // 入浴中：服を消して、巻いたタオルだけにする（女性は胸から、男性は腰から）
  if(uHA[3].w>.5){float tp=fem>.5?4.74:3.72,tw=step(s,.03)*hE(yn-2.45)*hE(tp-yn),e=min(tp-yn,yn-2.45);vec3 tc=pan*(.93+.10*vn(p*520.));tc*=mix(1.,.74,hE(e-.10)*hE(.17-e));tc*=1.-.45*hL(p.x-.055-(tp-yn)*.018,.0011)*step(0.,p.z);cloth=tc;k=tw;bump=tw*(fold*.008+vn(p*300.)*.0008);}
  // 手袋・靴
  if(uHA[5].w>.5){float gk=hE(s-1.80);cloth=mix(cloth,glv*(.9+.2*f2)*(1.-.4*hL(s-1.86,.01)),gk);k=max(k,gk);bump+=gk*fold*.004;}
  if(bt>.1){float bk=step(s,.03)*hE(bt-yn);vec3 bc=boot*(.9+.2*f2);bc*=1.-.4*hL(bt-yn-.05,.006);if(bt>1.3&&bt<1.6){float lc=step(.012,p.z-.0)*step(abs(x-uHA[8].z),.020);bc=mix(bc,vec3(.50,.43,.32),lc*step(.62,fract(p.y*55.)));}cloth=mix(cloth,bc,bk);k=max(k,bk);gl=mix(gl,.10,bk);bump*=1.-.6*bk;}
  c=mix(c,cloth,k);gl=mix(gl,min(gl,.02+.08*step(yn,bt)*step(s,.03)),k);hh+=bump*k;
  // 細かい凹凸を面の向きに
  vec3 dx=dFdx(vWorld),dy=dFdy(vWorld),r1=cross(dy,n),r2=cross(n,dx);float de=dot(dx,r1);float hx=dFdx(hh),hy=dFdy(hh);float lm=length(dx)+length(dy);hx=clamp(hx,-lm,lm);hy=clamp(hy,-lm,lm);vec3 g=sign(de)*(hx*r1+hy*r2);
  vec3 n2=normalize(abs(de)*n-g);if(plain<.5&&abs(de)>1e-12)n=n2;
  vec3 V=normalize(uEye-vWorld);
  if(h.w<-1.5&&h.w>-4.){// 目（-2）：丸い玉の面の向き、奥まったひとみ、白目の赤み、まぶたの陰、ぬれた光
    vec4 E=p.x>0.?uHA[6]:uHA[7];float sd=p.x>0.?1.:-1.;vec3 q=(p-E.xyz)/E.w;vec2 ic=vec2(-.02*sd,-.02);
    // 目の中の左右・上下・前の向きを、画面の向きに直す
    vec3 ax=normalize(cross(dFdy(vWorld),n)),ay;{vec3 dx2=dFdx(vWorld),dy2=dFdy(vWorld);vec3 qx=dFdx(q),qy=dFdy(q);float D=qx.x*qy.y-qx.y*qy.x;if(abs(D)>1e-12){ax=(dx2*qy.y-dy2*qx.y)/D;ay=(dy2*qx.x-dx2*qy.x)/D;ax=normalize(ax);ay=normalize(ay);}else ay=cross(n,ax);}
    float d0=length(q.xy-ic);vec2 vo=vec2(dot(V,ax),dot(V,ay));vec2 iq=q.xy-ic-vo*.13*hS(.46,.2,d0);float d=length(iq),an=atan(iq.y,iq.x);
    float fb=vn(vec3(an*9.,d*3.,2.))*.5+vn(vec3(an*23.,d*5.,7.))*.35+vn(vec3(an*50.,d*9.,1.))*.15;
    vec3 ic0=uHA[13].rgb;ic0*=mix(1.,.55,hS(.35,.75,dot(ic0,vec3(.33))));vec3 ir=ic0*mix(.55,1.65,fb)*mix(.75,1.25,hS(.2,.36,d));ir=mix(ir,ic0*vec3(1.5,1.15,.7),hS(.30,.20,d)*.45);ir*=1.-.75*hS(.35,.45,d);ir*=.75+.55*hS(.3,-.35,iq.y); // 下側は光が抜けて明るい
    ir=mix(vec3(.012),ir,hS(.150,.185,d));
    float vein=hS(.62,.72,vn(vec3(q.x*9.,q.y*26.+q.x*6.,3.)))*hS(.5,.95,abs(q.x));vec3 sc=vec3(.80,.765,.735);sc=mix(sc,vec3(.74,.56,.50),hS(.50,1.02,abs(q.x))*.55+vein*.22);sc=mix(sc,vec3(.80,.50,.44),hS(-.55,-1.,q.x*sd)*.8);
    c=mix(ir,sc,hS(.42,.475,d0));
    float up=uHA[8].w;c*=mix(1.,.36,hS(.10,.50,q.y))*mix(1.,.80,hS(-.25,-.5,q.y))*mix(1.,.72,hS(.62,1.0,abs(q.x)));
    vec3 cn=normalize(n+(ax*(q.x-ic.x)+ay*(q.y-ic.y))*.35*hS(.5,.3,d0)),H1=normalize(V+normalize(uLD+vec3(0.,.35,0.))),H2=normalize(V+normalize(vec3(-uLD.z,.35,uLD.x)));
    float s1=pow(max(0.,dot(cn,H1)),420.)*1.3+pow(max(0.,dot(cn,H2)),160.)*.10;c+=s1*hS(.45,.25,q.y);gl=0.;return c*1.06;}
  if(h.w>-1.5&&uLand<.5&&k<.5){// 肌の光：やわらかく回りこみ、陰のふちは赤みを帯びる。ふちは少し明るい
    float nl=dot(n,uLD),s0=.56+.44*max(0.,nl);vec3 wr=clamp((vec3(nl)+vec3(.40,.30,.26))/vec3(1.40,1.30,1.26),0.,1.);vec3 li=vec3(.40,.365,.35)+vec3(.57,.585,.60)*wr*wr*(1.5-.5*wr)+.07*n.y;
    float fr=pow(1.-max(0.,dot(n,V)),3.5);li+=vec3(.16,.13,.11)*fr*(.35+.65*wr.x);
    float cv=vTx.y>.001?vCol.r:.5;li*=mix(vec3(1.),vec3(.40,.27,.24),hS(.47,.12,cv));vec3 H=normalize(V+uLD);float nh=max(0.,dot(n,H));c*=li/s0;c+=lipG*pow(nh,34.)*.16/s0;c+=vec3(.95,1.,1.06)*(pow(nh,14.)*.035+pow(nh,46.)*.045)*(.5+.6*f1+.4*po3)/s0;gl*=.6;}
  return c;}
`;
