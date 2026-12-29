/* ================= 街の壁の素材（2026-12-23） =================
   作者の指示「ヴァラ全体の造形を今のトンネル部分くらいの精度とディティールにして」「絵から作った都市を全て講評してブラッシュアップして」。
   講評で一番の弱点は、大きな壁が縦にぼやけた無地の面で、石や板の大きさが分からないこと。形で石を1つずつ作ると重いので、面の模様と凹凸として描く。
   使い方：wlm(素材の番号, ()=>{…}) の中で作った面に、その素材が付く（polyFace が f.pm に番号を書く）。
     1 大きな切石　2 小さな乱積みの石　3 土壁（はげた所に日干しれんが）　4 岩の層と縦の割れ目　5 鉄の外板　6 青い小さな外板　7 赤いれんが　8 突き固めた土（層と雨の溝）
     9 ハルシャの船の外板（板割りが船の軸にそう）　10 同じ船の、板割りのない鋼（shipMat。軸の場所は uShC〜uShB。js/harsha-ship.js）
     11.2 同じ肌の、はがれが少なく、下地が灰色の物（ルーメの排熱部・門・底の街）
     11 遺跡の古びた肌（検問所の大門。ruinMat。もとの色を残して汚しと欠けを重ねる）
     13 ヴェガの外板　14 ヴェガのまわりの白い残骸（vegaMat。日なたの色をあらかじめ付けた面だけ。軸の場所は uVgC〜uVgU。js/vega-ship.js の vgaUni）
     4.45 谷をまたぐ自然の岩の橋。のみの跡はなく、崖と同じ縦の流れ筋（js/dangai-rock.js）
     4.3 崖の岩を切り出してならした面（谷底の2つの街の家と石の構造物）
   曲がった壁（塔・丸い城壁）は、面ごとに模様がずれないよう、WLU に点ごとの「壁にそった長さ」を入れてから面を作る（f.pu）。
   描くのは js/game.js の landCol（点の印 vTx＝[壁にそった長さ, 0.34＋0.02×番号。9・10・11だけ0.3465・0.353・0.357。0.5を超える印は「動く部品」の印で、形がずれるので使わない]） */
let WLM=0,WLU=null,WLN=null;/* WLN＝点ごとの向き（丸い筒をなめらかに見せる。f.pn） */
const wlm=(m,fn)=>{const o=WLM;WLM=m;try{return fn();}finally{WLM=o;}};
// 面の点ごとの「壁にそった長さ」。大きい数だと模様が荒れるので、512m ごとに戻す
function wlU(f){let U=f.pu;if(!U){const n=f.n,l=Math.hypot(n[0],n[2]);if(l<1e-4)return f.v.map(()=>0);const x=-n[2]/l,z=n[0]/l;U=f.v.map(p=>p[0]*x+p[2]*z);}const o=Math.floor(Math.min(...U)/512)*512;return o?U.map(u=>u-o):U;}
const GL_WALL=`
float wh2(vec2 p){p=fract(p*vec2(.1031,.1137)+.317);p+=dot(p,p.yx+23.19);return fract((p.x+p.y)*p.x*17.13);}
// 石・れんが・板の並び。h＝高さ、w＝幅、j＝目地の太さ、ir＝形のばらつき。返す＝[目地の濃さ, 石ごとの数, ふちからの遠さ, 欠けの数]、g＝面のふちの傾き
vec4 wlBlk(vec2 p,float h,float w,float j,float ir,vec4 F,vec4 M,float px,out vec2 g){
  p+=(vec2(F.r,F.a)-.5)*.16*ir*h;p.y+=(M.g-.5)*ir*h*.7;float r=floor(p.y/h),hr=wh2(vec2(r,7.));float W=w*(.78+.5*hr);float x=p.x/W+hr*7.3+.5*mod(r,2.),c=floor(x),h2=wh2(vec2(c,r));
  vec2 f=vec2(x-c,p.y/h-r);float s=(h2-.5)*.5*ir;/* 石の幅のばらつき */vec2 q=vec2(min(f.x,1.-f.x)*W,min(f.y,1.-f.y)*h);float e=min(q.x,q.y),aa=max(px*1.2,.012);
  float J=1.-smoothstep(j,j+aa+.03*ir,e);g=q.x<q.y?vec2(f.x<.5?-1.:1.,0.):vec2(0.,f.y<.5?-1.:1.);g*=1.-smoothstep(j,j+.10+.05*h,e);return vec4(J,h2,e,wh2(vec2(c+31.,r-11.)));}
// 外板：大きなますを、ますごとに違う割り方（1枚・縦に2〜3枚・横に2枚）で分ける。返す物は wlBlk と同じ
vec4 wlPan(vec2 p,float h,float w,float px,out vec2 g){vec2 u=vec2(p.x/w,p.y/h);float r=floor(u.y);u.x+=wh2(vec2(r,5.))*.37;vec2 c=floor(u),f=u-c;float a=wh2(c),nx=a<.26?1.:a<.50?2.:a<.68?3.:a<.86?1.:2.,ny=a<.26?1.:a<.68?1.:a<.86?2.:3.;vec2 n=vec2(nx,ny),k=floor(f*n),t=f*n-k,z=vec2(w,h)/n;
  vec2 q=min(t,1.-t)*z;float e=min(q.x,q.y),aa=max(px*1.2,.010);vec2 id=c*7.+k;g=q.x<q.y?vec2(t.x<.5?-1.:1.,0.):vec2(0.,t.y<.5?-1.:1.);g*=1.-smoothstep(.02,.12,e);return vec4(1.-smoothstep(.022,.022+aa,e),wh2(id+3.),e,wh2(id+41.));}
vec3 wallMat(vec3 a,int m,vec3 nl,float d,out vec3 dn){dn=vec3(0.);float up=nl.y,L=max(length(nl.xz),.001),fl=step(.8,abs(up));vec2 e=vec2(-nl.z,nl.x)/L,wx=vLoc.xz-uOrg;
  vec2 q=mix(vec2(vTx.x,vLoc.y),wx,fl),dx=dFdx(q),dy=dFdy(q);float px=max(length(dx),length(dy));
  vec4 M=texture(uN1,q/37.),F=texture(uN1,q/7.1),G=vec4(.5);float kf=1.-smoothstep(14.,60.,d);if(kf>0.)G=textureGrad(uN1,q/1.63,dx/1.63,dy/1.63);G=mix(vec4(.5),G,kf);
  float st=texture(uN2,vec2(q.x/17.,vLoc.y/80.)).a,s2=texture(uN2,vec2(q.x/5.3+.3,vLoc.y/36.)).a,lum=dot(a,vec3(.333)),wl=1.-fl;vec2 g=vec2(0.);vec4 b=vec4(0.,.5,1.,.5);float k,rl=1.;
  vec3 dst=vec3(.76,.61,.44)*(.35+.9*lum);
  if(m==1||m==2||m==7){float h=m==1?1.25:m==2?.62:.46,w=m==1?2.5:m==2?1.05:1.25,ir=m==1?.35:m==2?1.25:.3,mf=m==2?(vTx.y-.34)*50.-2.:0.,sf=step(.2,mf),sg=step(.05,mf);/* 2.1：石の大きさはそのままで、目地だけ細く浅く（壁の町の城壁と塔） *//* 番号の端数（2.3）：家の壁。石を小さく、目地を細く浅くする（城壁と同じ大きさだと、家では石が大きすぎた 2026-12-27） */if(m==1&&(vTx.y-.34)*50.>1.15){h=.52;w=1.05;}/* 1.3：ドゥルガルの家。塔と同じ切石を、家の大きさに合わせて小さく積む */h=mix(h,.34,sf);w=mix(w,.66,sf);k=1.-smoothstep(h*.10,h*.42,px);rl=.45;
    if(fl>.5){h*=1.4;w=h*1.35;}
    if(k>0.){b=wlBlk(q,h,w,m==1?(h<.9?.013:.035):m==2?mix(mix(.05,.026,sg),.014,sf):.022,ir,F,M,px,g);
      float tn=(b.y-.5)*(m==2?mix(.46,.34,sf):.30);a*=1.+tn*k;a=mix(a,a*vec3(1.10,.96,.80),step(.62,b.w)*.55*k);a=mix(a,a*vec3(.86,.93,1.02),step(b.w,.16)*.6*k);
      float ms=step(.965,b.w)*step(M.r,.56)*wl;a=mix(a,a*.60*(1.+.8*(G.r-.5)),ms*k);g*=1.-2.2*ms; // 抜け落ちた石
      float wr=smoothstep(.10,.0,b.z-.05)*smoothstep(.46,.66,F.b+.35*(G.g-.5));a=mix(a,a*1.28,wr*k*.6); // 角の白くすれた所
      a*=1.-(.30+.46*smoothstep(.35,.62,M.b*.6+F.g*.4))*(1.-.42*sg)*b.x*k;} // 目地は、深い所と、砂や漆喰で埋まった所がある
    if(m!=7){vec4 P9=texture(uN2,q/67.+.31);float pz=P9.a*.62+M.b*.28+F.g*.14,pl=smoothstep(.60,.66,pz)*wl;a=mix(a,mix(vec3(lum),a,.8)*(1.16+.3*(F.r-.5)),pl*.8);g*=1.-.8*pl;}
    // 目地が見えない遠さ：石の列の帯だけ残す
    {float H=h*4.,k2=(1.-k)*(1.-smoothstep(H*.12,H*.5,px));if(k2>0.)a*=1.+k2*((wh2(vec2(floor(q.y/H),3.))-.5)*.12-.12*(1.-smoothstep(.0,.16,fract(q.y/H))));}}
  else if(m==3){float cr=texture(uN2,q/9.+.13).r,c2=G.r>0.&&kf>0.?textureGrad(uN2,q/2.9+.4,dx/2.9,dy/2.9).r:.5,z=M.g*.62+F.b*.38+(G.b-.5)*.10,wo=((vTx.y-.34)/.02-3.)*.22,op=smoothstep(.555+wo,.58+wo,z)*wl;/* 番号の端数（3.3 など）で、はげる広さを減らす */k=1.-smoothstep(.05,.2,px);
    a*=1.+(F.g-.5)*.26+(M.a-.5)*.22;float hb=1.-.7*smoothstep(.080,.0940,wo);/* 端数が .43 より大きい街（検問所）は、ひびもうすく */a*=1.-.5*hb*(1.-op)*(1.-smoothstep(.012,.045,cr))*(1.-smoothstep(60.,240.,d));a*=1.-.35*hb*kf*(1.-op)*(1.-smoothstep(.015,.05,c2))*smoothstep(.4,.55,M.r);
    vec3 br=a*vec3(.86,.70,.56);if(k>0.&&op>0.){b=wlBlk(q,.26,.52,.02,.5,F,M,px,g);br*=(1.+(b.y-.5)*.5*k)*(1.-.5*b.x*k);g*=op;}a=mix(a,br,op*.85);float ed=smoothstep(.535+wo,.555+wo,z)*(1.-smoothstep(.555+wo,.575+wo,z))*wl;a*=1.+.22*ed;dn.y-=ed*.3;rl=wo>.02?.55:.85;}
  else if(m==4){/* 番号の端数（4.3）：谷底の街の、崖の岩を切り出してならした面。割れ目を細くまばらに、層を弱くし、のみの跡を付ける（2026-12-28） */float hw=step(.2,(vTx.y-.34)*50.-4.),rk=step(.38,(vTx.y-.34)*50.-4.),w=q.y+mix(3.4,.7,hw)*(M.r-.5)+mix(1.3,.3,hw)*(F.g-.5),s=texture(uN2,vec2(w/19.,q.x/210.)).a,t=fract(w/2.7+.3*M.a),v=texture(uN2,q/vec2(15.,41.)+.21).r;k=1.-smoothstep(.3,1.3,px);
    a*=1.+((s-.5)*.44+(F.r-.5)*.40*k)*(1.-.62*hw)+(G.g-.5)*.26;float ld=smoothstep(.0,.10,t)*(1.-smoothstep(.80,1.,t));a*=mix(1.,.74+.34*ld,k*wl*(1.-.6*hw)*(1.-.85*rk));g.y=(t>.78?.9:t<.10?-.5:0.)*k*wl*(1.-.88*hw)*(1.-rk);a*=1.-mix(.62,.20,hw)*wl*(1.-smoothstep(mix(.02,.006,hw),mix(.085,.034,hw),v))*(1.-smoothstep(200.,900.,d));a*=1.+rk*wl*((st-.5)*.24);if(hw>.5&&rk<.5){float kc=(1.-smoothstep(.04,.16,px))*wl;vec2 c=vec2(q.x/.62+.5*mod(floor(q.y/.95),2.),q.y/.95+.35*(F.g-.5));a*=1.+kc*((wh2(floor(c))-.5)*.13-.12*(1.-smoothstep(.0,.10,fract(c.y))));}a=mix(a,dst,smoothstep(.62,.86,t)*.22*k*wl);dn+=vec3(F.r-.5,0.,F.b-.5)*mix(.9,.25,hw)*k;}
  else if(m==5||m==6){float h=m==5?8.6:11.,w=m==5?10.5:9.;float sm=m==6?step(.2,(vTx.y-.34)*50.-6.):0.;/* 6.4：青い巨塔の遺跡。外板は形で作ってあるので、板割りと鋲と錆をごく弱くする */k=(1.-smoothstep(h*.05,h*.26,px))*(1.-.78*sm);
    if(k>0.){b=wlPan(q,h,w,px,g);a*=1.+(b.y-.5)*(m==5?.40:.26)*k;float bp=step(.86,b.w);a=mix(a,m==5?mix(vec3(.42,.29,.20),vec3(.40,.42,.43),step(.9,b.w))*(.5+lum*1.2):a*mix(vec3(.72,.80,.92),vec3(1.22,1.10,.98),step(.9,b.w)),bp*k*.75);
      // 鋲：板のふちに沿って並ぶ
      float kr=(1.-smoothstep(.02,.07,px))*wl*(1.-sm);if(kr>0.){float on=smoothstep(.10,.13,b.z)*(1.-smoothstep(.22,.25,b.z));vec2 rv=fract(q/.34)-.5;float r0=length(rv);a*=1.+kr*on*((1.-smoothstep(.16,.24,r0))*.34-(1.-smoothstep(.24,.38,r0))*.22);}
      float gone=step(.978,b.w)*wl;a=mix(a,vec3(.075,.065,.06)*(1.+F.g),gone*k*.9);a*=1.-(m==5?.55:.40)*b.x*k*(.45+.8*smoothstep(.35,.65,M.g));a*=1.+.20*k*(smoothstep(.03,.05,b.z)-smoothstep(.06,.10,b.z));}
    float ru=smoothstep(.50,.72,s2*.55+M.b*.45+.10*b.x)*wl;a=mix(a,vec3(.40,.21,.11)*(.55+lum*1.1),ru*(m==5?.46:.24-.12*sm)*(.7+.6*(F.r-.5)));float ch=smoothstep(.60,.66,F.b*.7+G.r*.3);a=mix(a,a*1.35+.03,ch*.35*wl);rl=.7-.5*sm;a*=1.+.16*sm;}
  else if(m==8&&(vTx.y-.34)*50.<7.58){ // 土（番号 7.52。迷路の街の壁と塔）：うず模様を出さず、雨の溝を1枚だけ読む軽い描き方（下の土のままだと、塔が重なる所で1割重い）
    float g1=texture(uN1,vec2(q.x/31.+(M.b-.5)*.12,q.y/83.)).r,gl=smoothstep(.40,.66,g1);rl=.12;k=1.-smoothstep(.2,1.,px);a*=mix(1.,.86+.20*gl,wl);a*=1.+(M.g-.5)*.22;a*=1.+(F.r-.5)*.16+(G.g-.5)*.18;dn+=vec3(F.r-.5,0.,F.b-.5)*.7+vec3(G.r-.5,0.,G.b-.5)*.7;}
  else{ // 土：うねった厚い層と、上から下へ枝分かれしながら細る雨の溝。まっすぐな縦じまにしない
    vec3 a0=a;/* 番号の端数（7.6 など）で、むらを弱くする */float w=q.y+2.6*(M.r-.5)+.9*(F.g-.5),ly=texture(uN2,vec2(w/23.,q.x/260.)).a,t=fract(w/2.9+.25*M.a);vec2 u=vec2(q.x+3.2*(texture(uN1,q/29.).b-.5)*2.+1.1*(F.r-.5)*2.,q.y);float g1=texture(uN1,vec2(u.x/31.,u.y/83.)).r,g2=texture(uN1,vec2(u.x/11.+.4,u.y/29.)).b;rl=.12;k=1.-smoothstep(.2,1.,px);
    float gl=smoothstep(.40,.62,g1*.62+g2*.38);a*=1.+(ly-.5)*.34*wl;a*=1.-.20*k*wl*smoothstep(.4,.62,M.b)*(1.-smoothstep(.02,.12,min(t,1.-t)));a*=mix(1.,.72+.42*gl,wl*.8);a*=1.+(M.g-.5)*.34;a*=1.+(F.r-.5)*.36+(G.g-.5)*.40;a=mix(a,dst,smoothstep(.55,.75,gl*.5+F.a*.5)*.25*wl);dn+=vec3(F.r-.5,0.,F.b-.5)*.7+vec3(G.r-.5,0.,G.b-.5)*.7+vec3(e.x,0.,e.y)*(g2-.5)*.9*wl;a=mix(a,a0*.97,clamp((8.-(vTx.y-.34)*50.)*1.5,0.,.62));}
  // 雨だれ・大きなむら・上の面の砂
  a*=1.+(M.a-.5)*.30+(F.a-.5)*.16;a*=mix(1.,(.80+.36*st)*(.90+.2*s2),wl*rl);a=mix(a,dst,clamp(smoothstep(.45,.95,up)*(.30+.55*smoothstep(.35,.7,M.r)),0.,1.)*.75);
  vec3 T=fl>.5?vec3(1.,0.,0.):vec3(e.x,0.,e.y),B=fl>.5?vec3(0.,0.,1.):vec3(0.,1.,0.);float kb=1.-smoothstep(30.,140.,d);
  dn+=(T*g.x+B*g.y)*.75*kb+(T*(G.r-.5)+B*(G.a-.5))*.55+(T*(F.r-.5)+B*(F.b-.5))*.34*(1.-smoothstep(60.,260.,d));return max(a,vec3(0.));}
// 11：遺跡の古びた肌（検問所の大門。作者の指示 2026-12-26「門の全体に汚しと欠け、遺跡の雰囲気」）。もとの色を残し、雨だれ・すす・錆・はがれ・ひび・砂を重ねる
vec3 ruinMat(vec3 a,vec3 nl,float d,out vec3 dn){float up=nl.y,wl=1.-smoothstep(.45,.85,abs(up)),lum=dot(a,vec3(.333));vec3 w=abs(nl);
  vec2 q=w.y>.7?vLoc.xz-uOrg:w.x>w.z?vLoc.zy-vec2(uOrg.y,0.):vLoc.xy-vec2(uOrg.x,0.),h=vec2(dot(vLoc.xz-uOrg,vec2(.63,.77)),vLoc.y);vec2 dx=dFdx(q),dy=dFdy(q);
  /* 暗い奥の機械は、むらと錆だけ */if(lum<.15){vec4 M=texture(uN1,q/31.);float r=smoothstep(.50,.64,M.g*.6+M.b*.4);dn=vec3(M.r-.5,0.,M.b-.5)*.3;a*=.72+.6*M.a;return mix(a,vec3(.30,.16,.09)*(.35+1.3*lum),r*.55*(.4+.6*wl));}/* 絵を読む回数が重さになる。遠くで見えない細かい絵は読まない */vec4 M=texture(uN1,q/47.),F=vec4(.5),G=vec4(.5);if(d<450.)F=textureGrad(uN1,q/11.9,dx/11.9,dy/11.9);if(d<80.)G=textureGrad(uN1,q/2.7+.2,dx/2.7,dy/2.7);float kn=1.-smoothstep(200.,450.,d),kg=1.-smoothstep(25.,80.,d),lt=smoothstep(.10,.42,lum),mi=step(vTx.y,.3569);
  float s1=texture(uN2,h/vec2(17.,150.)).a,s2=mix(s1,F.a,.35);vec4 B=vec4(M.b,s1,M.a,M.r);
  // 色あせのむらと、上から流れた雨だれ・すす
  a*=1.+(B.g-.5)*.46+(M.a-.5)*.40+(F.g-.5)*.26*kn+(G.g-.5)*.22*kg;a=mix(a,a*vec3(1.06,.90,.70),smoothstep(.42,.66,B.b*.6+M.r*.4)*.75*lt*(1.-.7*mi));
  float so=smoothstep(.46,.72,s1*.50+s2*.34+M.b*.22);a=mix(a,a*vec3(.40,.35,.31),so*wl*mix(.80,.62,mi));if(mi>.5)a=mix(a,vec3(dot(a,vec3(.333)))*vec3(1.01,1.,.97),.45);a*=mix(1.,.80+.40*s2,wl*.8);
  // 錆の流れ
  float ru=smoothstep(.54,.70,s2*.46+M.g*.34+B.r*.24);a=mix(a,vec3(.38,.19,.10)*(.40+1.05*lum),ru*(.40+.6*F.r)*(.4+.6*wl)*mix(.78,.30,mi));
  // はがれ：外側の殻が欠け、下の暗い地が出る。ふちは白く、上のふちに影
  float z=M.g*.46+F.b*.36+B.a*.16+(G.b-.5)*.12*kg,t=.585-.035*lt+.078*mi,cp=smoothstep(t,t+.016,z)*wl,rm=smoothstep(t-.022,t-.004,z)*(1.-cp)*wl;
  vec3 un=mix(vec3(.23,.17,.13),vec3(.33,.27,.21),F.a)*(.55+.75*lum)*(1.+(G.r-.5)*.7*kg);un=mix(un,vec3(.21,.20,.19)*(.5+.8*lum),mi*.8);un*=1.-.30*smoothstep(.40,.5,abs(fract(q.y/1.9)-.5))*kg;a=mix(a,un,cp*.90);a=mix(a,a*1.42+.02,rm*.55*lt);
  // ひび
  if(d<200.){float c1=textureGrad(uN2,q/37.+.13,dx/37.,dy/37.).r;a*=1.-.60*(1.-smoothstep(.010,.042,c1))*wl*(1.-smoothstep(90.,200.,d));}
  a*=mix(1.,.62+.25*M.g,smoothstep(.0,-.8,up));a=mix(a,vec3(.74,.57,.39)*(.42+.75*lum+.2*F.g),smoothstep(.55,.95,up)*(.45+.45*smoothstep(.4,.62,M.r*.6+F.a*.4))); // 上の面に積もった砂
  vec3 T=normalize(cross(abs(up)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),nl)),Q=cross(nl,T);dn=(T*(M.r-.5)+Q*(M.b-.5))*.34+(T*(F.r-.5)+Q*(F.b-.5))*(.42+.7*cp)*kn+(T*(G.r-.5)+Q*(G.b-.5))*.5*kg-Q*rm*.5*kn;return max(a,vec3(0.));}
// 検問所の土の塔と壁（12番）：8番の土と同じ見え方を、絵を読む回数を減らして描く（画面いっぱいの塔が重くならないように）
vec3 clayMat(vec3 a,vec3 nl,float d,out vec3 dn){float up=nl.y,L=max(length(nl.xz),.001),wl=1.-step(.8,abs(up)),lum=dot(a,vec3(.333));vec2 q=mix(vLoc.xz-uOrg,vec2(vTx.x,vLoc.y),wl),dx=dFdx(q),dy=dFdy(q);
  vec4 M=texture(uN1,q/37.),F=vec4(.5),G=vec4(.5);if(d<300.)F=mix(vec4(.5),textureGrad(uN1,q/7.1,dx/7.1,dy/7.1),1.-smoothstep(140.,300.,d));if(d<60.)G=mix(vec4(.5),textureGrad(uN1,q/1.63,dx/1.63,dy/1.63),1.-smoothstep(14.,60.,d));
  float g1=texture(uN1,vec2(q.x+6.*(M.b-.5),q.y*.36)/27.).r,gl=smoothstep(.38,.62,g1);a*=mix(1.,.72+.42*gl,wl*.8);a*=1.+(M.g-.5)*.40+(M.a-.5)*.34+(F.r-.5)*.40+(G.g-.5)*.40;a=mix(a,vec3(.76,.61,.44)*(.35+.9*lum),smoothstep(.55,.75,gl*.5+F.a*.5)*.25*wl+smoothstep(.45,.95,up)*.42);
  dn=vec3(F.r-.5,0.,F.b-.5)*.7+vec3(G.r-.5,0.,G.b-.5)*.7+vec3(-nl.z,0.,nl.x)/L*(g1-.5)*.9*wl;return max(a,vec3(0.));}
uniform vec3 uVgC,uVgA,uVgU; // ヴェガの船の軸：埋まった端・向き・上
// 13：ヴェガの外板。板の継ぎ目・短い刻み目・錆だれを、船の軸にそって描く（色には日の当たり方が入っている）。14：まわりの白い残骸
float vgTick(vec2 q,vec2 c,float w,float on,float px){vec2 u=q/c,i=floor(u),f=(u-i-.5)*c;float h=wh2(i),h2=wh2(i+17.),l=c.y*(.16+.26*h2);f-=(vec2(h2,wh2(i+41.))-.5)*c*vec2(.7,.35);vec2 e=vec2(abs(f.x)-w,abs(f.y)-l);return step(on,h)*(1.-smoothstep(-px*.5,px*.7+.05,max(e.x,e.y)))*min(1.,2.4*w/max(px,.01));}
vec3 vegaMat(vec3 a,int m,vec3 nl,float d,out vec3 dn){dn=vec3(0.);if(m==14&&d>420.){vec4 M=texture(uN1,vLoc.xz/53.+vLoc.y/31.);return a*(1.+(M.g-.5)*.4)*mix(vec3(1.),vec3(.80,.77,.74),smoothstep(.45,.7,M.b)*step(abs(nl.y),.7));} // 遠くの白い残骸は、むらだけ
  float up=nl.y,wl=1.-smoothstep(.5,.9,abs(up)),lum=dot(a,vec3(.333));vec3 w=abs(nl);vec2 h=vec2(dot(vLoc.xz-uOrg,vec2(.63,.77)),vLoc.y);
  vec2 t=w.y>.7?vLoc.xz-uOrg:w.x>w.z?vLoc.zy-vec2(uOrg.y,0.):vLoc.xy-vec2(uOrg.x,0.);vec2 tx=dFdx(t),ty=dFdy(t);float px=max(length(dFdx(vLoc)),length(dFdy(vLoc)));float kn=1.-smoothstep(90.,380.,d),kg=1.-smoothstep(20.,90.,d);
  vec4 M=texture(uN1,t/53.),F=vec4(.5),G=vec4(.5);if(d<380.)F=textureGrad(uN1,t/9.7,tx/9.7,ty/9.7);if(d<90.)G=textureGrad(uN1,t/2.3+.2,tx/2.3,ty/2.3);
  if(m==14){ // 白い残骸：打ち継ぎの筋、欠け、ひび、下からの土
    float s1=texture(uN2,h/vec2(13.,90.)).a;a*=1.+(M.g-.5)*.34+(F.g-.5)*.30*kn+(G.g-.5)*.26*kg;a=mix(a,a*vec3(.62,.57,.52),smoothstep(.50,.72,s1*.6+M.b*.4)*wl*.7);
    float y=vLoc.y/1.4,l=abs(fract(y)-.5)*1.4;a*=1.-.34*wl*(1.-smoothstep(.03,.03+max(px,.03),l))*(1.-smoothstep(.15,.5,px));
    if(d<300.){float c=texture(uN2,t/19.+.13).r;a*=1.-.55*(1.-smoothstep(.012,.012+max(px*.05,.022),c))*(1.-smoothstep(120.,300.,d));}float z=F.b*.6+M.g*.4+(G.b-.5)*.16*kg;a=mix(a,a*vec3(.55,.50,.46),smoothstep(.60,.66,z)*wl*.42);
    dn=vec3(F.r-.5,0.,F.b-.5)*.5*kn+vec3(G.r-.5,0.,G.b-.5)*.6*kg;return a;}
  vec3 p=vLoc-uVgC;float s=dot(p,uVgA);vec3 r=p-uVgA*s;float th=atan(dot(r,uVgU),dot(r,cross(uVgA,uVgU)));vec2 q=vec2(s,th*118.);bool lo=vTx.x>.5;
  // 大きな板（1枚ごとに色が違う）と、中の小さな板。遠くでは線を画面の1点より細くしない
  vec2 g1,g2=vec2(0.);float wv=(M.r-.5)*5.;vec4 b1=wlPan(q+vec2(0.,wv*.4),lo?26.:41.,lo?14.:97.,0.,g1),b2=vec4(0.,.5,9.,.5);if(px<1.5)b2=wlPan(q+vec2(9.,4.),12.,31.,0.,g2);float k2=1.-smoothstep(.35,1.5,px),kl=.35+.65*smoothstep(.40,.62,M.b*.6+M.g*.4);
  a*=1.+(b1.y-.5)*.13+(b2.y-.5)*.10*k2;a=mix(a,a*vec3(1.12,.95,.80),step(.80,b1.w)*.4);a=mix(a,a*vec3(.84,.80,.88),step(b1.w,.16)*.4);a=mix(a,a*vec3(.66,.62,.63),step(.95,b2.w)*.6*k2);
  // むら・すす・上から下への錆だれ
  float s1=texture(uN2,h/vec2(23.,170.)).a,s2=texture(uN2,h/vec2(6.1,47.)+.3).a;a*=1.+(M.a-.5)*.44+(F.g-.5)*.30*kn+(G.g-.5)*.24*kg;a=mix(a,a*vec3(.50,.44,.46),smoothstep(.52,.74,s1*.55+M.b*.45)*.62);a=mix(a,vec3(.62,.30,.15)*(.35+1.25*lum),smoothstep(.55,.72,s2*.5+M.g*.5)*.42);
  // 継ぎ目：暗い線と、上のふちの明るいすれ
  float l1=(1.-smoothstep(.26,.26+max(px*.9,.10),b1.z))*min(1.,.9/max(px,.01)),l2=(1.-smoothstep(.09,.09+max(px*.9,.06),b2.z))*k2*min(1.,.5/max(px,.01));float ew=smoothstep(.35,.7,b1.z)*(1.-smoothstep(.9,1.7+1.5*F.r,b1.z));a=mix(a,a*vec3(1.55,1.36,1.18)+.015,ew*.45*smoothstep(.40,.60,M.r*.6+F.a*.4)*min(1.,1.4/max(px,.01)));a*=1.-.62*l1*kl-.40*l2*(1.-l1)*kl;
  // 短い刻み目（絵の、船体いちめんの細かい線）
  float cl=smoothstep(.36,.58,M.g*.5+M.a*.5),k=0.;if(px<3.5)k=vgTick(q,vec2(7.3,12.),.37,lo?.62:mix(.56,.22,cl),px);if(px<2.2)k=max(k,.8*vgTick(q+vec2(2.,7.),vec2(17.,23.),.5,.55,px));if(px<3.)k=max(k,vgTick(q+3.7,vec2(4.1,6.3),.24,mix(.80,.42,cl),px)*(1.-smoothstep(1.1,3.,px)));if(px<1.6)k=max(k,.9*vgTick(q.yx+vec2(11.,5.),vec2(9.1,17.),.28,.72,px));a*=1.-.70*k;
  float kr=1.-smoothstep(.08,.28,px);if(kr>0.){float o=smoothstep(.45,.55,b2.z)*(1.-smoothstep(1.0,1.15,b2.z));vec2 v=fract(q/.95)-.5;float e=length(v);a*=1.+kr*o*((1.-smoothstep(.14,.20,e))*.42-(1.-smoothstep(.20,.33,e))*.30);}
  float ch=smoothstep(.62,.66,F.b*.62+G.r*.2+M.r*.2);a=mix(a,a*vec3(1.5,1.28,1.1),ch*.4*kn);
  vec3 T=uVgA,B=normalize(cross(nl,uVgA)+1e-4);dn=(T*g1.x+B*g1.y)*l1*.5+(T*g2.x+B*g2.y)*l2*.35+vec3(F.r-.5,0.,F.b-.5)*.55*kn+vec3(G.r-.5,0.,G.b-.5)*.6*kg;return max(a,vec3(0.));}
uniform vec3 uShC,uShA,uShD,uShB; // ハルシャの船の軸：C・A＝曲がる前の点と向き、D・B＝曲がった後
vec3 shipMat(vec3 a,int m,vec3 nl,float d,out vec3 dn){dn=vec3(0.);float up=nl.y,wl=1.-smoothstep(.5,.9,abs(up)),lum=dot(a,vec3(.333));vec3 w=abs(nl);
  vec2 q;if(m==9){float s=dot(vLoc-uShC,uShA);s=mix(s,270.+dot(vLoc-uShD,uShB),smoothstep(0.,270.,s));q=vec2(s,(vTx.x-256.)*1.6);}else q=w.y>.7?vLoc.xz-uOrg:w.x>w.z?vLoc.zy-vec2(uOrg.y,0.):vLoc.xy-vec2(uOrg.x,0.);
  vec2 dx=dFdx(q),dy=dFdy(q);float px=max(length(dx),length(dy));vec2 tq=q;if(m==9&&q.x>700.)tq=w.y>.6?vLoc.xz-uOrg:w.x>w.z?vLoc.zy-vec2(uOrg.y,0.):vLoc.xy-vec2(uOrg.x,0.);/* 頭の先：軸にそう目盛りは1点に集まってすじになるので、平らに写す */vec4 M=texture(uN1,tq/67.),B=texture(uN1,tq/231.+.37),F=texture(uN1,tq/11.3),G=texture(uN1,tq/2.9+.2);float kn=1.-smoothstep(120.,520.,d),kg=1.-smoothstep(25.,110.,d);vec2 h=vec2(dot(vLoc.xz-uOrg,vec2(.63,.77)),vLoc.y); // だれの横の場所は、面の向きで変えない（丸い筒が木目に見えるため）
  float hw=m==9?1.-.68*smoothstep(150.,340.,q.x):1.;float s1=texture(uN2,(m==9?vec2(q.x,h.y):h)/vec2(37.,190.)).a,s2=texture(uN2,(m==9?vec2(q.x,h.y):h)/vec2(9.7,71.)+.3).a;vec2 g=vec2(0.);
  if(m==9){vec2 g1,g2;vec4 b1=wlPan(q,41.,63.,px,g1),b2=wlPan(q+vec2(13.,5.),17.,25.,px,g2);float k1=1.-smoothstep(3.,12.,px),k2=1.-smoothstep(.8,3.2,px);float hd=smoothstep(150.,340.,q.x);k1*=1.-.72*max(hd,.7);k2*=1.-.80*max(hd,.8); // 頭（q.x＝船の軸 810m から先）は板割りを消し、筆でぬったようなむらにする（作者のイラスト）
    // 板ごとの色の違い：濃い青・褪せた青・灰青
    a*=1.+((b1.y-.5)*.24*k1+(b2.y-.5)*.10*k2);a=mix(a,a*vec3(.62,.76,.94),step(.78,b1.w)*.62*k1);a=mix(a,vec3(lum)*vec3(.80,1.02,1.26),step(b1.w,.13)*.4*k1);a=mix(a,a*vec3(.72,.82,.94),step(.92,b2.w)*.5*k2);a=mix(a,vec3(lum)*vec3(1.02,1.14,1.26),step(b2.w,.045)*.4*k2);
    float l1=1.-smoothstep(.22,.22+max(px,.12),b1.z),l2=1.-smoothstep(.08,.08+max(px,.08),b2.z);a*=1.-.52*l1*k1*(.5+.8*M.g)-.40*l2*k2*smoothstep(.42,.62,M.g*.6+wh2(floor(b2.yw*37.))*.4);
    // ふちの白いすれと、その下へ流れる錆
    float e1=smoothstep(.3,.6,b1.z)*(1.-smoothstep(.9,1.5+2.*F.r,b1.z)),e2=smoothstep(.1,.25,b2.z)*(1.-smoothstep(.4,.8,b2.z));a=mix(a,vec3(.72,.80,.88)*(.55+.6*lum),clamp(e1*smoothstep(.46,.60,M.b*.6+F.a*.4)*k1*.62+e2*smoothstep(.52,.64,M.r*.5+F.g*.5)*k2*.42,0.,.7));
    float kr=(1.-smoothstep(.10,.32,px));if(kr>0.){float on=smoothstep(.55,.65,b2.z)*(1.-smoothstep(1.35,1.5,b2.z));vec2 rv=fract(q/1.25)-.5;float r0=length(rv);a*=1.+kr*on*((1.-smoothstep(.13,.20,r0))*.40-(1.-smoothstep(.20,.33,r0))*.26);}
    g=g1*l1*k1+g2*.5*k2*step(b2.z,.6);
    // 白い飛沫のような剥げ
    float ch=smoothstep(.62,.68,F.b*.62+G.r*.2+M.r*.2);a=mix(a,vec3(.70,.78,.86)*(.5+.7*lum),ch*.5*kn);
    vec4 P1=texture(uN1,tq/vec2(290.,190.)+.13),P2=texture(uN1,tq/vec2(170.,96.)+.61);float w1=smoothstep(.50,.64,P1.r*.6+P2.g*.4),w2=smoothstep(.52,.66,P1.b*.55+P2.a*.45);a=mix(a,vec3(lum)*vec3(.92,1.14,1.42),w1*.50*hd);a=mix(a,vec3(lum)*vec3(1.10,.86,.70),w2*.40*hd);a=mix(a,a*vec3(.52,.68,.92),smoothstep(.48,.62,P1.g*.6+P2.b*.4)*.70*hd);a*=1.+.16*smoothstep(610.,730.,q.x);}
  // 大きな褪せ・雨だれ・錆・すす
  a*=1.+(m==9?(B.g-.5)*.62+(M.a-.5)*.30:(B.g-.5)*.30+(F.a-.5)*.34)+(F.g-.5)*.24*kn*hw+(G.g-.5)*.22*kg;a*=mix(1.,.66+.62*s1,wl*hw*(m==9?.75:.12));a*=mix(1.,.80+.40*s2,wl*.7*kn*hw);
  float ru=smoothstep(.56,.76,s2*.42+M.b*.38+B.r*.24)*(m==9?.40:.26);a=mix(a,vec3(.34,.20,.13)*(.45+1.1*lum),ru*(.55+.7*F.r)*(.35+.65*wl));
  if(m==9)a=mix(a,vec3(lum)*vec3(.50,.62,.98),smoothstep(.25,-.65,up)*.55);a*=mix(1.,.72+.2*M.g,smoothstep(.05,-.75,up)); // 腹の側の、すすと影
  a=mix(a,vec3(.76,.62,.45)*(.45+.75*lum+.2*F.g),smoothstep(.62,.97,up)*smoothstep(.42,.62,M.r*.6+F.a*.4)*(m==9?.24:.3)); // 背に積もった砂
  float kb=1.-smoothstep(60.,420.,d);vec3 T=normalize(cross(abs(nl.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),nl)),Q=cross(nl,T);if(m==9){T=uShA;Q=normalize(cross(nl,T));}
  if(m==9){float he=smoothstep(470.,570.,q.x);dn+=((T*(M.r-.5)+Q*(M.b-.5))*.55+(T*(F.r-.5)+Q*(F.b-.5))*.5*kn)*he;a*=1.-.22*smoothstep(.5,.72,F.g*.5+M.g*.5)*he;} // 頭の鋼板の、でこぼこした打ち傷
  dn+=(T*g.x+Q*g.y)*.55*kb+(T*(M.r-.5)+Q*(M.b-.5))*.34+(T*(F.r-.5)+Q*(F.b-.5))*.42*kn*hw+(T*(G.r-.5)+Q*(G.b-.5))*.4*kg;return max(a,vec3(0.));}
`;
