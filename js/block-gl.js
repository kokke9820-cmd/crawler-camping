/* ==== 面の細かい質感（作者の指示 2026-12-22「ブロックに足す質感のテクスチャをよりブラッシュアップして」） ====
   面の f.mt（種類の番号＋面の横の向き。js/block-skin.js の bsMt が入れる）を頂点の aWrap.x に 20＋mt で渡し、描くときに塗装のはげ・さび・木目・溶接の波などを付ける。
   三角形は増えない。遠くでは細かい模様を消して、ちらつかないようにする。game.js の FS_VEH（車両だけの描き方）が使うので、game.js より前に読む。
   でこぼこの元（vn）は6回だけ取り、種類ごとに倍率を変えて使い回す。種類ごとに取ると、起動のときの準備が何倍も長くなる。
   番号：1 塗装した鋼板・2 地の金属・3 さびた鉄・4 木・5 ゴム・6 陶器・7 鋳物・8 SFの複合装甲・9 溶接の筋（横）・10 溶接の筋（縦）・11 穴あき板・12 縞鋼板・13 石・14 さびたトタン */
const GL_MTL=`
vec3 mtl(vec3 a,inout vec3 n,out float gs,vec3 dx,vec3 dy){
  float t=vTx.x-20.,id=floor(t+.001),th=(t-id)*3.30694;gs=0.;vec3 q=vLoc;
  vec3 ln=cross(dx,dy);float ll=length(ln);if(ll<1e-12)return a;ln/=ll;vec3 h=vec3(cos(th),0.,sin(th));h-=ln*dot(h,ln);float hl=length(h);if(hl<.05)return a;h/=hl;
  vec3 w=cross(ln,h);if(w.y+w.x*.01+w.z*.013<0.)w=-w;float u=dot(q,h),v=dot(q,w),s=dot(q,ln)*3.+id,px=max(length(dx),length(dy)),kf=1.-smoothstep(.004,.022,px),km=1.-smoothstep(.02,.1,px),vt=smoothstep(.3,.8,abs(w.y));
  // 種類ごとの、筋（A）と傷（B）の細かさ
  vec2 A=vec2(23.,1.1);vec4 B=vec4(2.,2.6,62.,-14.);
  if(id==2.)A=vec2(2.5,95.);else if(id==3.)A=vec2(13.,1.2);else if(id==4.){A=vec2(1.6,5.);B=vec4(2.2,0.,46.,0.);}else if(id==6.){A=vec2(31.);B=vec4(19.,0.,19.,0.);}else if(id==7.){A=vec2(67.);B=vec4(74.,-52.,74.,52.);}else if(id==8.){A=vec2(16.,.7);B=vec4(1.6,-2.4,70.,22.);}else if(id==13.){A=vec2(7.);B=vec4(8.,3.,8.,-3.);}
  vec3 p=vec3(u,v,s);float bg=vn(p*1.7),md=vn(p*vec3(8.,8.,1.)+9.),fn=mix(.5,vn(p*vec3(43.,43.,1.)+3.),kf),f2=vn(p*vec3(43.,43.,1.)+17.);
  float jt=id==4.?a.r*40.:0.,st=vn(vec3(u*A.x,v*A.y+(id<2.?bg*2.:0.),s+jt)),wv=id==4.?st*2.3:0.,sc=vn(vec3(u*B.x+v*B.y,v*B.z+u*B.w+wv,s+4.+jt));vec2 b=vec2(0.),ff=vec2(fn,f2)-.5;
  float lum=dot(a,vec3(.3,.59,.11));vec3 mt=vec3(.40,.39,.37),ru=mix(vec3(.23,.115,.065),vec3(.47,.25,.11),md*.7+fn*.3);
  if(id<1.5||(id>10.5&&id<12.5)||id>13.5){ // 塗装した面
    float tin=step(13.5,id);
    a*=1.+(bg-.5)*.26+(md-.5)*.15*km+(fn-.5)*.12;a*=1.-.17*smoothstep(.5,.8,st)*vt*km;
    if(id<10.5||tin>.5){float c0=md*.5+fn*.32+bg*.22-.045+tin*.13*smoothstep(.4,.75,bg),ri=smoothstep(.62,.68,c0),ch=smoothstep(.68,.71,c0);a=mix(a,ru*(.6+lum),ri*.75*km);a=mix(a,mix(mt,ru,tin*.85),ch*.8*km);
      a=mix(a,ru,tin*smoothstep(.5,.78,st*.6+bg*.45)*.7);}
    a=mix(a,mix(a*1.45,mt,.4),smoothstep(.83,.9,sc)*smoothstep(.45,.6,bg)*.6*kf);b+=ff*.10*kf;gs=.05;
    if(id>10.5&&id<11.5){ // 穴：千鳥の丸い穴。下のふちだけ明るい
      vec2 g=vec2(u/.1,v/.0866);g.x+=mod(floor(g.y),2.)*.5;vec2 f=(fract(g)-.5)*vec2(.1,.0866);float e=max(px,.0015),d=length(f),ho=1.-smoothstep(.027-e,.027+e,d),li=(1.-smoothstep(.033-e,.033+e,d))*(1.-ho);
      ho=mix(.26,ho,1.-smoothstep(.02,.05,px));a*=1.+li*(f.y<0.?.35:-.3)*km;a=mix(a,vec3(.035,.034,.03)*(1.+.9*(1.-smoothstep(-.02,0.,f.y))),ho*.95);}
    if(id>11.5&&id<12.5){ // 縞：向きが交互の、つぶの形の山
      vec2 g=vec2(u+v,v-u)/.115,c=floor(g),f=(fract(g)-.5)*.115;float od=step(.5,mod(c.x+c.y,2.));if(od>.5)f=f.yx;float e=max(px,.0012),in1=(1.-smoothstep(0.,e*1.5,abs(f.y)-.0125*(1.-f.x*f.x/.0022)))*step(abs(f.x),.047);
      float r=in1*(1.-smoothstep(.012,.05,px));vec2 dr=od>.5?vec2(1.):vec2(-1.,1.);b+=dr*clamp(f.y/.0125,-1.,1.)*.62*r;a*=1.-.13*(1.-r)*km;a=mix(a,mt*1.35,r*smoothstep(.45,.75,md+.25*(1.-abs(f.y)/.0125)*r)*.6);gs=.05+.22*r;}
  }else if(id<2.5){a*=1.+(bg-.5)*.3+(st-.5)*.3*kf+(md-.5)*.16*km;a=mix(a,ru*(.5+lum),smoothstep(.66,.8,md*.6+bg*.4)*.55*km);b.y+=(st-.5)*.2*kf;gs=.3;}
  else if(id<3.5){float k=smoothstep(.2,.62,bg*.55+md*.45);a=mix(a*.8,ru*(.75+lum*.9),.35+.6*k);a=mix(a,vec3(.60,.34,.15),smoothstep(.62,.8,fn*.5+md*.5)*.5*km);a*=1.-.35*smoothstep(.55,.85,st)*vt*km;
    a=mix(a,vec3(.12,.07,.05),(1.-smoothstep(.24,.36,fn*.6+md*.4))*.6*km);b=ff*.75*kf;}
  else if(id<4.5){float r2=.5+.5*sin((v+st*.09)*170.+a.r*90.);a*=.80+.26*sc*km+.16*r2*kf+.17*bg;
    vec2 kc=vec2(u*1.1+a.r*31.,v*4.7),kq=(fract(kc)-.5)/vec2(1.1,4.7);float kd=length(kq*vec2(1.,1.5)),kh=step(.72,h3(vec3(floor(kc),7.)));a*=1.-kh*.6*(1.-smoothstep(.012,.03,kd))*km;
    a*=1.-.6*(1.-smoothstep(.1,.17,sc))*kf;a=mix(a,vec3(.36,.33,.29),smoothstep(.45,.8,bg)*.34);a*=.86;b.y=(sc-.5)*.5*kf;}
  else if(id<5.5){a*=1.+(md-.5)*.3*km+(fn-.5)*.35;a=mix(a,vec3(.36,.31,.24),smoothstep(.42,.75,bg*.6+md*.4)*.34);b=ff*.22*kf;gs=.05;}
  else if(id<6.5){float c1=min(abs(sc-.5),abs(st-.5));a*=1.+(bg-.5)*.18+(md-.5)*.07;a*=1.-.22*(1.-smoothstep(.004,.016,c1))*smoothstep(.5,.7,bg)*kf;a=mix(a,vec3(.42,.34,.24),smoothstep(.6,.85,md*.5+bg*.5)*.35);gs=.5;}
  else if(id<7.5){float lp=st*.5+sc*.5;a*=1.+(bg-.5)*.24+(lp-.5)*.12*km+(fn-.5)*.14;a=mix(a,mt*1.05,smoothstep(.70,.78,md*.5+fn*.5)*.6*kf);b=(vec2(st,sc)-.5)*.2*kf+ff*.34*kf;gs=.06;}
  else if(id<8.5){a*=1.+(bg-.5)*.13+(fn-.5)*.05;a=mix(a,a*1.5+.05,smoothstep(.86,.92,sc)*smoothstep(.5,.7,bg)*.55*kf);a*=1.-.17*smoothstep(.55,.85,st)*vt*km;a=mix(a,a*.6,smoothstep(.76,.81,md*.55+fn*.45)*.6*km);gs=.24;}
  else if(id<10.5){float f=fract((id<9.5?u:v)/.021+(md-.5)*.5)-.5;a=mix(mt*(.75+.5*md),ru*1.2,smoothstep(.5,.75,bg)*.7);a*=1.-.4*smoothstep(.25,.5,abs(f))*kf;b=(id<9.5?vec2(1.,0.):vec2(0.,1.))*f*1.3*kf;gs=.32;}
  else{a*=1.+(bg-.5)*.4+(md-.5)*.45*km+(fn-.5)*.45;a*=1.-.35*(1.-smoothstep(0.,.03,abs(st-.5)))*kf;a=mix(a,vec3(.55,.47,.36),smoothstep(.5,.9,n.y)*.35);b=(vec2(md,sc)-.5)*.8*km+ff*.5*kf;}
  n=normalize(n+mat3(uModel)*(h*b.x+w*b.y));return max(a,vec3(0.));}
`;
// 傾きを測る dFdx は、分かれ道（if）の外で取って渡す。中で取ると、質感の無い面でも計算が省かれないおそれがある。
// 車両の描き方にだけ質感を入れる。石・街の家・履帯のつなぎはブロックを描かないので、元のまま（起動の準備を長くしない）
const mtlVeh=fs=>fs.replace('//@MTL_F',()=>GL_MTL).replace('//@MTL_C',()=>'vec3 mdx=dFdx(vLoc),mdy=dFdy(vLoc);if(vTx.x>20.5&&abs(vTx.y)<.01){float gm;a=mtl(a,n,gm,mdx,mdy);hg=max(hg,gm);sh=.56+.44*max(0.,dot(n,uLD));}');
