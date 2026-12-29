'use strict';
/* ==== 漠族3つの正面（作者の指示 2026-12-29「今の正面のパーツを、それぞれ同じデザインセンスでアレンジしてください。」） ====
   もとの正面の骨組みを残し、それぞれの武器（clan-gear.js・ram-art.js の spine）と同じ造形にする。
   ・a_skull（黒漠族。もとは「くさびの長い鼻」）：継ぎ板と鋲の鉄のくさびを骸骨の顔にし、両わきから骨の手がつかむ
   ・a_kani（土蜘蛛漠族。もとは「大窓の箱形トラック」）：カニの甲羅のひさし・柄の先の目・格子の前で合わさる大あご
   ・fc_salt（死海漠族。もとは「丸い鼻と柄付きの灯り」）：バギーの鼻を塩の結晶がのみこむ
   ふつうの正面とバギーの正面は front-swap.js が互いに付けられる形にするので、どちらにも出る。
   名前の登録だけを起動の前にする。描く道具（ill-kit.js・ram-art.js・clan-gear.js）は後のファイルにあり、車両の組み立て（全部読み終わってから1回）で初めて呼ぶ。
   buggy-form.js の後、buggy-form2.js の前に読む */
const cfE=K=>ckOn(p=>{K.P.push(p);},K.T,1),cfP=c=>({c,hi:shadeHex(c,1.16),lo:shadeHex(c,.8),dk:shadeHex(c,.52),tp:mixHex(c,'#e8d2a4',.68)}),cfB={c:'#c9bfa4',hi:'#d7ccaf',lo:'#ada489',dk:'#4a3d2e'};
// f の中で描いた部品に印を付ける（kb＝塗装しない）
const cfKeep=(P,f)=>{const n=P.length;f();for(let i=n;i<P.length;i++)P[i].kb=1;};
const cfMul=(p,q,t)=>[0,1,2].map(i=>p[i]+(q[i]-p[i])*t);

/* ---- 黒漠族：骸骨のくさび。x＝壁から外へ、y＝床0〜天井2.4、z＝横、w＝幅の半分 ---- */
ENX.C.a_skull=(K,w,c)=>{const P=K.P,n0=P.length,E=cfE(K),C=cfP(c.M),I=KBI,A=IAC,q=clamp(w/1.9,.36,1.1),ss=[1,-1];
  const H=iaHull(E,[[-.02,iaO(2.4,w*.86,2.2,w*.97,.12,w*.97,0,w*.92)],[.3,iaO(2.14,w*.82,1.94,w*.96,.1,w*.97,0,w*.92)],[.95,iaO(1.32,w*.78,1.14,w*.96,.12,w*.97,0,w*.9)],[1.4,iaO(1.03,w*.72,.86,w*.92,.16,w*.93,.02,w*.84)],[1.84,iaO(.46,w*.6,.4,w*.76,.34,w*.77,.28,w*.7)]],C.c);
  H.weld([1,2,3],C.lo);H.riv(1.2,.16,C.hi,(i,k)=>k===3||(k===-1&&i!==2));
  // 横：下のすき間に機械、排気の管
  for(const s of ss){iaMach(E.side(s,w*.965),.1,.42,.12,1.3,901+s,I,{t:.16,h:.09});const F=E.side(s,w*.97);iaFrm(F,.1,.42,.12,1.3,.045,.05,C.lo);iaRow(F,.08,.1,.08,1.32,.14,.013,C.hi,.05);iaRow(F,.44,.1,.44,1.32,.14,.013,C.hi,.05);}
  // 目：前へ張り出した鉄のまぶたの奥に、つり上がった窓
  const U=E.face(.95,1.32,.3,2.14),h=U.L,X=(f,A2,x0,x1,cc,bv)=>f.sub(p=>[p[2],p[1],p[0]]).prof(A2,x0,x1,cc,0,bv==null?.01:bv);
  U.panel(.03,h-.02,-w*.8,w*.8,.02,I.dk,.004,.05);
  for(const s of ss){const O=[[s*w*.1,.3],[s*w*.2,.2],[s*w*.7,.24],[s*w*.8,.42],[s*w*.78,.86],[s*w*.62,.9],[s*w*.14,.58]],G=enIn(O,.045);
    X(U,enIn(O,-.07),.0,.075,C.lo,.02);X(U,O,.06,.08,A.K,.004);X(U,G,.07,.092,ENC.GL,.004);
    const zz=t=>s*w*(.14+.62*t);for(const t of[.32,.62,.9])U.tube([.1,.2,zz(t)],[.1,.56+.34*t,zz(t)],.014,I.c,8);
    X(U,[[s*w*.3,.32],[s*w*.35,.32],[s*w*.44,.62],[s*w*.4,.6]],.09,.095,'#5f8798',0);
    iaRiv(U,enIn(O,-.035).flatMap((p,i,L)=>{const b=L[(i+1)%L.length],m=Math.max(1,Math.round(Math.hypot(b[0]-p[0],b[1]-p[1])/.13));return[...Array(m)].map((_,j)=>[p[1]+(b[1]-p[1])*j/m,p[0]+(b[0]-p[0])*j/m]);}),.075,.013,C.hi);
    // まぶた：真ん中で低く、外で高い厚い板を2枚重ねる
    const B=(a,b,d,x1,cc)=>{const V=[[s*w*a,.62-d],[s*w*b,.98-d],[s*w*b,1.12-d*.4],[s*w*a,.86-d*.4]];X(U,V,.05,x1,cc,.025);iaRiv(U,[...Array(Math.max(3,Math.round(w*5)))].map((_,i,L)=>{const t=(i+.5)/L.length;return[.79-d*.6+(1.05-.79)*t,s*w*(a+(b-a)*t)];}),x1,.016,C.hi);};B(.03,.84,0,.17,C.c);B(.08,.5,-.05,.225,C.hi);
    // 目の奥の赤い灯り
    iaEye(U.at(.085,0,0),.33,s*w*.2,.05*q+.012,A.rd,{c:I.lo,ring:1});}
  // 眉間の板と、鼻の穴（二つに割れた空気の取り入れ口）
  U.panel(.02,.7,-w*.07,w*.07,.13,C.c,.03,.03);iaRow(U,.1,0,.62,0,.13,.016,C.hi,.13);
  const B=E.face(1.4,1.035,.95,1.325),nq=Math.min(.2,w*.24);for(const s of ss){const N=[[s*.018,.05],[s*nq,.03],[s*nq*.86,.2],[s*.03,B.L*.86]];X(B,enIn(N,-.035),0,.075,C.lo,.015);X(B,N,.06,.08,'#0b0c0d',.003);for(let i=0;i<3;i++)B.tube([.085,.07+i*.06,s*.03],[.085,.06+i*.06,s*nq*.85],.008,I.c,5);}
  for(const s of ss){const z0=nq+.08,z1=w*.68;if(z1-z0>.15){const T=B.at(0,0,0);iaBits(T,.05,B.L-.05,s>0?z0:-z1,s>0?z1:-z0,921+s,C,{g:.16,p:.75});}}
  // 口：上の歯だけ（下あごは無い）。奥は機械と火の色
  const F=E.face(1.84,.46,1.4,1.03),mw=w*.46,ty=.5;F.panel(.02,ty+.06,-mw-.05,mw+.05,.03,C.lo,.012,.04);iaMach(F.at(.03,0,0),.04,ty-.04,-mw,mw,931,I,{t:.11,h:.03});for(const s of ss)iaEyeQ(F.at(.055,0,0),.07,.12,s>0?mw*.25:-mw*.7,s>0?mw*.7:-mw*.25,A.or,{n:3});
  X(F,[[-mw-.09,ty],[mw+.09,ty],[mw*.8,ty+.17],[-mw*.8,ty+.17]],.0,.15,C.c,.03);iaRow(F,ty+.055,-mw*.94,ty+.055,mw*.94,.12,.015,C.hi,.15);
  cfKeep(P,()=>{const R=t9Rn(77),m=Math.max(4,Math.round(mw*2/.19)&~1),d=mw*2/m;for(let i=0;i<m;i++){const z=-mw+d*(i+.5),e=Math.abs(i+.5-m/2)/(m/2),l=(.37+.09*(e>.35&&e<.62?1.6:0)-.06*e)*(.9+R()*.18),a=d*.43*(.92+R()*.14),g=(y,k,x)=>[[x-.05,y,z-a*k*.8],[x+.02,y,z-a*k],[x+.055*k,y,z-a*k*.5],[x+.055*k,y,z+a*k*.5],[x+.02,y,z+a*k],[x-.05,y,z+a*k*.8]];if(i===Math.floor(m*.72)){F.tube([.05,ty-.02,z],[.1,ty-.06,z],a*.6,cfB.lo,8);continue;}
      E.smooth(()=>F.rings([g(ty+.03,.8,.1),g(ty-.04,1.02,.11),g(ty-l*.5,.96,.105),g(ty-l*.85,.72,.095),g(ty-l,.3,.085)],i%3===1?cfB.lo:cfB.c));if(R()<.4)wmTb(F,[[.168,ty-.05,z],[.166,ty-l*.35,z+a*.12],[.15,ty-l*.6,z-a*.05]],()=>.0035,cfB.dk,4);F.panel(ty-.02,ty+.05,z-a*.8,z+a*.8,.165,'#5d6265',.006,.01);}});
  // 頬の灯りと、鼻先の下の牽引の輪
  for(const s of ss){const z=s*w*.55,G=F.at(0,0,0);G.panel(.03,.25,z-.13*q-.02,z+.13*q+.02,.07,C.lo,.02,.03);iaEye(G.at(.07,0,0),.14,z,.07*q+.012,'#e8dcae',{c:I.lo,ring:1});}
  /* 骨の手：手首の骨と鋼の留め具は横の面、指が縁をこえてボンネットをつかむ */
  cfKeep(P,()=>{for(const s of ss){const M=iaMir(E,s),W=w*.97,r=.1*q,Jo=(a,k)=>kbJt(M,a,k*1.12,k*1.02,I);
    // 腕の付け根：鋼の受け皿と、2本の腕の骨
    const S=M.side(1,W);S.panel(.98,1.46,.0,.3,.06,I.lo,.02,.05);iaBox4(S,.98,1.46,.0,.3,.04,.018,I.hi,.06);for(const [y,sd] of[[1.32,3],[1.1,5]])kbBone(M,[.02,y,W+.1],[.42,y-.02,W+.12],r*.95,cfB,{sd:sd+s,cr:3,str:[.45]});
    // 手首の小骨
    [[.5,1.33],[.5,1.2],[.5,1.07],[.6,1.27],[.6,1.12]].forEach(([x,y],i)=>{const t=t9Rn(i*17+3),n=10,v=[...Array(n)].map(()=>.86+t()*.26),k=r*.85;M.smooth(()=>M.rings([[-1,.3],[-.7,.75],[0,1.04],[.7,.75],[1,.2]].map(([u,e])=>[...Array(n)].map((_,j)=>{const a=j*TAU/n;return[x+Math.cos(a)*k*e*v[j],y+Math.sin(a)*k*e*v[j],W+.11+u*k*.8];})),i%2?cfB.hi:cfB.c));});
    M.path([[.45,1.42,W+.02],[.47,1.36,W+.17],[.47,1.2,W+.21],[.47,1.04,W+.17],[.45,.98,W+.02]],.012,'#83898b',6,4);
    // 指4本：付け根の関節→縁の上→先の爪は面に食いこむ。面の高さ sy(x)
    const sy=x=>x<.95?1.32+(.95-x)*1.26:x<1.4?1.32-(x-.95)*.644:1.03-(x-1.4)*1.295;
    [[.92,.8,1.33,.98,.6],[1.18,1.0,1.2,1.1,.5],[1.44,1.22,1.05,1.04,.5],[1.66,1.44,.9,.86,.6]].forEach(([x,x0,y0,k,e],i)=>{const rr=r*k*.92,a=[.66,y0+.02-i*.03,W+.12],b=[x0,sy(x0)-.12,W+.14],c1=[x*.55+x0*.45,sy(x)+.2*q+.06,W*.88],d=[x,sy(x)+.21*q,W*(.5+(.88-.5)*.42)],t=[x+.02,sy(x)+.0,W*e*.86];
      kbBone(M,a,b,rr,cfB,{arc:.03,sd:51+i+s,str:i%2?[.5]:[],cr:4});Jo(b,rr);kbBone(M,cfMul(b,c1,.1),c1,rr*.98,cfB,{fl:.6,sd:61+i+s,cr:3});Jo(c1,rr*.94);kbBone(M,cfMul(c1,d,.12),d,rr*.86,cfB,{fl:.6,sd:71+i+s,cr:3,str:i===1?[.5]:[]});Jo(d,rr*.82);
      kbNail(M,[cfMul(d,t,.1),[...cfMul(d,t,.42)].map((v,j)=>v+(j===1?.05*q:0)),[...cfMul(d,t,.75)].map((v,j)=>v+(j===1?.03*q:0)),t],rr*.8,cfB,I);
      // 指の背の綱
      M.path([[a[0],a[1]+rr*1.2,a[2]+rr*.6],[b[0],b[1]+rr*.9,b[2]+rr*1.1],[c1[0],c1[1]+rr*1.25,c1[2]],[d[0],d[1]+rr*1.15,d[2]]],.009,i%2?'#7a3a2c':'#8a9092',5,4);});
    // 親指：下から前へ回りこむ
    {const rr=r*1.02,a=[.66,1.0,W+.12],b=[1.02,.66,W+.15],d=[1.46,.5,W*.97+.1],t=[1.86,.4,W*.68];kbBone(M,a,b,rr,cfB,{sd:81+s,cr:3,str:[.5]});Jo(b,rr);kbBone(M,cfMul(b,d,.12),d,rr*.95,cfB,{fl:.6,sd:83+s,cr:3});Jo(d,rr*.9);kbNail(M,[cfMul(d,t,.1),[1.66,.5,W*.94],[1.82,.46,W*.82],t],rr*.88,cfB,I);}}});
  iaWear(P,n0,941,{q:1,k:.8});};

/* ---- 土蜘蛛漠族：カニの顔の箱形トラック ---- */
ENX.C.a_kani=(K,w,c)=>{const P=K.P,n0=P.length,ss=[1,-1];ENX.C.a_truck(K,w,c);
  const E=cfE(K),C=tgC('#8c2a1c'),D=cfP(c.M),I=TGI,A=IAC,q=clamp(w/1.9,.4,1.1);
  // ひさし：カニの甲羅。2枚重ねで、前の縁は厚くて色が薄く、とげが並ぶ
  const rim=(t,k)=>{const a=Math.abs(t);return(.98-.36*Math.pow(a,2.6))*k;},shell=(k,y,th,zs)=>{const f=(t,o)=>{const a=Math.abs(t),e=1-Math.pow(a,2.2)*.42,x=rim(t,k);return[[-.02,y],[x*.8,y-.1-.05*a],[x-o,y-.13-.06*a],[x,y-.085-.06*a],[x*.95,y+th*.52*e-.05*a],[x*.66,y+th*.92*e],[.05,y+th*e]];};
    K.bowl(t=>f(t,.02),zs,14,i=>i<0?C.lo:i===2?C.tp:i<2?C.dk:i===5?C.lo:C.c);return t=>{const p=f(t,0);return[p,t*zs];};};
  const S1=shell(1.06,2.31,.36,w*1.05),S2=shell(.8,2.56,.3,w*.74);
  for(const [S,m,l,r] of[[S1,Math.max(5,Math.round(w*4.4)|1),.27,.042],[S2,Math.max(3,Math.round(w*2.6)|1),.2,.036]])for(let i=0;i<m;i++){const t=-.95+1.9*i/(m-1),[p,z]=S(t),b=i===0||i===m-1;tgTh(E,[p[3][0]-.03,p[3][1]+.012,z],[1,.32,t*(b?1.1:.5)],l*q*(b?1.7:i%2?.72:1.1),r*q*(b?1.35:1),C);}
  // 甲羅のこぶと、溝に並ぶ鋲・大きな板
  for(const [S,m] of[[S1,Math.max(6,Math.round(w*9))],[S2,Math.max(4,Math.round(w*6))]])for(let i=0;i<m;i++){const t=-.92+1.84*i/(m-1),[p,z]=S(t);E.tube([p[4][0]-.03,p[4][1]-.012,z],[p[4][0]-.02,p[4][1]+.02,z],.016,C.tp,6);}
  {const R=t9Rn(37),m=Math.max(3,Math.round(w*3.4));for(let i=0;i<m;i++){const t=-.8+1.6*(i+.5)/m,[p,z]=S2(t),x=p[5],r=(.05+R()*.03)*q;E.lathe([x[0]-.04,x[1]-.02,z],'y',[[0,r*1.5],[.03,r*1.35],[.055,r*.8]],i%2?C.hi:C.lo,10);}}
  // 柄の先の目：高い所から見る灯り
  for(const s of ss){const M=iaMir(E,s),z=w*.6,b=[.52,2.68,z],e=[.86,2.9,z+.12*q];M.lathe([b[0],b[1]-.05,b[2]],'y',[[0,.12*q],[.05,.12*q],[.07,.08*q],[.1,.075*q]],I.lo,14);wmTb(M,wmCv([[b[0],b[1],z],[b[0]+.02,b[1]+.15,z+.04],[e[0]-.12,e[1]-.02,e[2]],[e[0],e[1],e[2]]],4),(i,m)=>(.085-.014*i/m)*q,i=>i%3===2?C.tp:C.c,10);M.path([[b[0]-.06,b[1],z-.05],[b[0]-.05,b[1]+.2,z],[e[0]-.12,e[1]+.05,e[2]-.03]],.012,A.K,6,4);
    M.lathe([e[0]-.05,e[1],e[2]],'x',[[0,.08*q],[.03,.14*q],[.15,.155*q],[.17,.145*q]],i=>i<2?C.c:C.tp,18);iaEye(M.at(e[0]+.09,0,0),e[1],e[2],.105*q,s>0?A.am:A.rd,{c:I.lo,ring:1});for(let k=0;k<2;k++)M.rings([[-.08+k*.08,.15],[.06+k*.09,.185-k*.012],[.09+k*.09,.175-k*.012]].map(([x,r])=>{const A=[];for(const d of[0,.022])for(let j=0;j<=8;j++){const a=.25+2.64*(d?8-j:j)/8,h=(r-d)*q;A.push([e[0]+x,e[1]+Math.sin(a)*h,e[2]+Math.cos(a)*h]);}return A;}),k?C.hi:C.c);}
  // 口：もとの格子の下を開けて、機械と火の色をのぞかせる
  const mw=Math.min(w*.46,.95),G=E.at(1.04,0,0);G.panel(.1,.74,-mw-.05,mw+.05,.03,I.lo,.01,.05);iaMach(G.at(.03,0,0),.13,.71,-mw,mw,951,I,{t:.17,h:.1});iaFrm(G,.13,.71,-mw,mw,.05,.09,D.lo);iaRow(G,.735,-mw,.735,mw,.13,.014,D.hi,.09);
  // 大あご：左右から合わさる2節の甲羅の腕と、鋼のかぎ爪。油圧で開け閉めする形（動かない）
  for(const s of ss){const M=iaMir(E,s),a=[1.1,1.12,mw*.98+.05],b=[1.36,.62,mw*1.2+.04],e=[1.46,.06,mw*.74],k=.225*q+.02;
    M.cbox(.98,.98,a[2]-.17*q,1.14,1.28,a[2]+.15*q,.03,I.lo);M.lathe([a[0]+.03,a[1],a[2]-.17*q],'z',[[0,.08*q],[.02,.13*q],[.32*q,.13*q],[.34*q,.08*q]],I.c,16);M.tube([a[0]+.03,a[1],a[2]-.21*q],[a[0]+.03,a[1],a[2]+.21*q],.04*q,A.S,6);
    const seg=(p,r,k0,k1,n,sd)=>{const l=iaV.l(iaV.s(r,p)),X=rmAim(M,p,iaV.s(r,p),[1,.25,.2]);X.cbox(-.02,-k0*.35,-k0*.4,l*.96,k0*.3,k0*.4,.02,I.c);for(let i=0;i<n;i++){const u=i/n,v=(i+1.12)/n,g=t=>k0+(k1-k0)*t;tgSh(X,l*u,l*Math.min(1.02,v),g(u),g(Math.min(1,v)),C,sd+i*5,.42*q,{lo:-.1});tgTh(X,[l*(u+.45/n),g(u)*1.0,0],[.4,1,0],.26*q,.042*q,C);for(const u2 of[1,-1])tgTh(X,[l*(u+.5/n),g(u)*.55,u2*g(u)*.7],[.4,.5,u2],.17*q,.032*q,C);}return X;};
    seg(a,b,k*.95,k*1.05,2,961+s);seg(b,e,k*1.02,k*.72,2,971+s);M.lathe([b[0]-.0,b[1],b[2]-k*.95],'z',[[0,k*.4],[.02,k*.62],[k*1.9-.02,k*.62],[k*1.9,k*.4]],I.c,16);M.tube([b[0],b[1],b[2]-k*1.1],[b[0],b[1],b[2]+k*1.1],k*.24,A.S,6);
    // かぎ爪：先は内と前へ
    const cl=(o,l,r)=>wmTb(M,wmCv(o,5),(i,m)=>r*Math.pow(1-i/m,.7)+.003,i=>i<4?C.tp:'#b9b6aa',10);cl([[e[0]-.02,e[1]+.05,e[2]+.04],[e[0]+.05,e[1]-.06,e[2]-.1*q],[e[0]+.13,e[1]-.03,e[2]-.34*q],[e[0]+.2,e[1]+.1,e[2]-.5*q]],0,.085*q);cl([[e[0]+.02,e[1]+.12,e[2]+.02],[e[0]+.12,e[1]+.12,e[2]-.12*q],[e[0]+.2,e[1]+.24,e[2]-.3*q]],0,.06*q);
    M.hyd([1.08,.86,a[2]-.2*q],[b[0]-.03,b[1]-.2,b[2]-.24*q],.035*q,I.hi);M.path([[1.06,.9,a[2]-.1*q],[1.24,.86,a[2]-.16*q],[1.3,.62,b[2]-.16*q],[1.36,.34,b[2]-.3*q]],.015,s>0?'#8a4a2a':A.K,7,5);
    // 頬：角をおおう甲羅。上から下へ重なる
    const Y=rmAim(M,[.9,1.2,w*.96],[.04,-1,0],[.55,0,.8]);[[.0,.42],[.34,.76],[.68,1.1]].forEach(([u,v],i)=>{tgSh(Y,u,v,(.2-.02*i)*q+.03,(.21-.03*i)*q+.03,C,981+i*3+s,.6*q,{lo:-.3});tgTh(Y,[u+.2,(.22-.02*i)*q+.03,0],[.35,1,0],(.32-.05*i)*q,.045*q,C);});}
  // つぎはぎ：色のちがう鉄板を顔に重ねて留める（左右でちがう）
  {const pt=(y0,y1,z0,z1,cc,t,x)=>{if(z1-z0<.12)return;const F=E.at(x,0,0);F.panel(y0,y1,z0,z1,t,cc,.012,.025);const n=Math.max(1,Math.round((z1-z0)/.16)),m=Math.max(1,Math.round((y1-y0)/.16)),B=[];for(let i=0;i<=n;i++)for(const y of[y0+.035,y1-.035])B.push([y,z0+.035+(z1-z0-.07)*i/n]);for(let i=1;i<m;i++)for(const z of[z0+.035,z1-.035])B.push([y0+.035+(y1-y0-.07)*i/m,z]);iaRiv(F,B,t,.013,I.hi);if(z1-z0>.3)iaBits(F.at(t,0,0),y0+.07,y1-.07,z0+.07,z1-.07,Math.round(z0*100)+500,cfP(cc),{g:.17,p:.7});},o=mw*1.2+.24*q+.1,e=w*.93;
    pt(.62,1.04,-e,-o,'#6b7a5a',.07,1.07);pt(.82,1.12,-e+.12,-(o+e)/2,'#94482c',.095,1.07);pt(.7,1.08,o+.05,e-.05,'#7d6a48',.07,1.07);pt(.03,.2,-w*.72,-w*.3,'#5d6a74',.06,1.04);pt(.03,.24,w*.12,w*.55,'#94482c',.06,1.04);}
  iaWear(P,n0,991,{q:1,k:.8});};
CABFS.a_skull='骨の手の骸骨';CABFS.a_kani='カニの甲羅の顔';CABFIC.a_skull=CABFIC.a_kani='▱';

/* ---- 死海漠族：塩の結晶にのまれたバギーの鼻。座標は車両の中（x 前・y 地面から・z 横） ---- */
// 結晶1本：六角で、途中に成長の段。太い根元ほど濁り、先は白い
function cfCry(E,p,d,l,r,sd,C){const R=t9Rn(sd*53+7),X=rmAim(E,p,d),n=6,a0=R()*6,k=[...Array(n)].map(()=>.76+R()*.44),bd=(R()-.5)*r*.8,g=(x,e,o)=>[...Array(n)].map((_,i)=>{const a=a0+i*TAU/n;return[x,Math.cos(a)*r*e*k[i]+(o||0),Math.sin(a)*r*e*k[i]];}),s=.34+R()*.12,t=.62+R()*.1;
  X.rings([g(-.1,.9),g(l*.05,1.1),g(l*s,.95,bd*.3)],C[0]);X.rings([g(l*s-.002,.85,bd*.3),g(l*t,.6,bd*.6)],C[1]);X.rings([g(l*t-.002,.53,bd*.6),g(l,.01,bd)],C[2]);return X;}
const CFSALT=['#b9b4a6','#d2cec2','#ece9df'];
// 地の色が車体の色で変わる面を見つけ、塗れる面にする（色を2通りで描いて比べる）
function cfTint(P,f){const g=c=>{const A=[];f(A,c);return A;},A=g('#808080'),B=g('#a08060'),lm=c=>c[0]*.3+c[1]*.59+c[2]*.11;A.forEach((p,i)=>{const b=B[i];if(!p.em&&b)p.faces.forEach((f,j)=>{const h=b.faces[j];if(h&&Array.isArray(f.c)&&Math.abs(f.c[0]-h.c[0])+Math.abs(f.c[1]-h.c[1])+Math.abs(f.c[2]-h.c[2])>6)f.c=[1,1,Math.round(clamp(lm(f.c)/128,.2,1.6)*100)];});P.push(p);});}
BGFM.fc_salt=[5,'塩の結晶の鼻',D=>[D.xA-.05,D.xn+.42,lerp(D.cl,D.wn,.1),D.wA+.34,D.hb+.16],Z=>{const D=Z.D,xA=D.xA,xn=D.xn,l=xn-xA,y0=D.wn-Math.max(.17,(D.wn-D.cl)*.5),T=D.wA+.045,N=D.wn+.05,b0=y0-.06,hb=D.hb+.012,nz=D.nz+.05,q=clamp(l,.6,1.5),A=IAC,I=RMC;
  cfTint(Z.P,(P,col)=>{const E=ckOn(p=>{P.push(p);},p=>p,1),C=cfP(col),m=t=>[xA+l*t,lerp(hb,nz,t),lerp(T,N,t)+.05*Math.sin(Math.PI*t),lerp(b0,y0,t)],st=(t,k)=>{const [x,z,y,b]=m(t);return[x,iaO(y,z*.6*k,y-.075,z*k,b+.05,z*k,b,z*.8*k)];};
    // 鉄の鼻：板を継いで鋲で留める
    const H=iaHull(E,[st(0,1),st(.36,1),st(.72,1.03),st(1,1.1),[xn+.07,iaO(N-.04,nz*.55,N-.08,nz*.85,y0+.06,nz*.85,y0+.02,nz*.7)]],C.c);H.weld([1,2],C.lo);H.riv(.62,.1,C.hi,(i,k)=>k===3||i===3);
    for(const s of[1,-1]){const F=H.f(0,1,s);iaBits(F,.03,F.H-.03,.05,F.L-.05,811+s,C,{q:.6,g:.2,p:.6});}
    // 締め帯：鼻をまたぐ鋼の帯と、耳・ボルト
    for(const t of[.3,.8]){const [x,z,y,b]=m(t),R=(d,h)=>{const u=st(t,1)[1].map(([v,w],i)=>[x+d,v+(i<1?h:i<2?h*.6:-h*.2),w+(i?h:h*.4)]);return u.concat(u.slice().reverse().map(p=>[p[0],p[1],-p[2]]));};E.rings([R(-.028,.0),R(-.028,.016),R(.028,.016),R(.028,.0)],I.st);for(const s of[1,-1])rmBo(E,[x,y-.05,s*(z*.86)],[0,.7,s*.7],.014);}
    // 空気取りの格子
    {const F=H.f(1,-1,1),c=F.L*.55,h=F.H/2;F.panel(h-.11,h+.11,c-.1,c+.1,.045,C.lo,.012,.03);for(let i=0;i<4;i++)F.panel(h-.085,h+.085,c-.075+i*.045,c-.055+i*.045,.05,A.K,.002,.003);iaBox4(F,h-.11,h+.11,c-.1,c+.1,.014,.008,I.sl,.045);}
    // 灯り：右は大きなひとつ目、左は結晶に半分のまれた小さな灯り
    {const [x,z,y]=m(.86),e=[x+.0,y+.075,.3*nz+.05];E.cbox(e[0]-.07,y-.03,e[2]-.03,e[0]-.01,e[1],e[2]+.03,.008,I.sd);iaScope(E,e[0]-.12,e[1]+.045,e[2],.088,.25,C.lo,'#ff5a3a',{n:3});for(const k of[1,-1])E.tube([e[0]-.05,e[1]+.04,e[2]+k*.09],[x-.12,y-.01,e[2]+k*.12],.012,I.st,7);const s=[x-.02,y+.045,-nz*.95];E.lathe([s[0]-.06,s[1],s[2]],'x',[[0,.04],[.03,.072],[.1,.078]],I.sd,16);iaEye(E.at(s[0]+.035,0,0),s[1],s[2],.05,'#e8dcae',{c:C.lo,ring:1});}
    // 先の面：のぞく機械と牽引の輪
    iaMach(E.at(xn+.07,0,0),y0+.07,N-.1,-nz*.7,nz*.7,821,{c:'#5b5f60',hi:'#8b9091',lo:'#3b3e3f',dk:'#1d1f20'},{t:.09,h:.04});
    // 鎖：帯から先の結晶へ
    E.chain([[m(.3)[0],m(.3)[2]+.0,-hb*.55],[m(.55)[0],m(.55)[2]+.02,-hb*.2],[m(.8)[0],m(.8)[2]+.02,nz*.4]],.55,'#6a5a4c');
    iaWear(P,0,831,{q:.55,k:.9});
    /* 結晶：左の肩からひとかたまりに生え、鼻をまたいで右の横へ小さく広がる。左右はそろえない。運転席の前は低くする */
    const R=t9Rn(29),n0=P.length,put=(t,u,d,L,r,sd)=>{const [x,z,y,b]=m(t),a=Math.abs(u),s=Math.sign(u)||1,p=a<=1?[x,y-.02-.05*a*a,z*u*.9]:[x,lerp(y-.08,b,a-1),s*z*.97];cfCry(E,p,d,L*q*(sd<20?1.5:1.2),r*q*(sd<20?1.35:1.2),sd,CFSALT);};
    // 芯のかたまり
    [[.5,-.9,[.25,.75,-.8],.3,.075],[.62,-.72,[.5,.9,-.4],.34,.07],[.4,-1.15,[.1,.35,-1],.26,.066],[.7,-.95,[.8,.55,-.7],.42,.066],[.84,-.6,[1,.62,-.3],.36,.055],[.56,-.5,[.35,1,-.1],.2,.055],[.3,-.86,[-.2,.8,-.6],.2,.05],[.78,-1.2,[.75,.1,-.9],.34,.055],[.93,-.2,[1,.42,.05],.3,.048],[.96,.95,[.9,.5,.7],.34,.05],[.62,-.3,[.5,1,-.15],.24,.06],[.44,-.62,[.0,1,-.45],.28,.065],[.72,1.1,[.55,.35,1],.22,.045],[.5,1.2,[.2,.25,1],.17,.042],[.97,1.15,[1,-.05,.8],.24,.042],[.16,-1.2,[-.35,.3,-1],.2,.045]].forEach(([t,u,d,L,r],i)=>put(t,u,d,L,r,i+3));
    // まわりの小さな結晶と、吹いた塩の殻
    for(let i=0;i<46;i++){const g=R(),t=.2+g*.78,u=-1.45+Math.pow(R(),1.7)*2.7;if(u>.1&&u<.75&&t>.6)continue;put(t,u,[(R()-.2)*.8,Math.abs(u)>1?(R()-.3)*.6:.9,u*(.4+R()*.6)],.045+R()*.09,.018+R()*.022,60+i);}
    for(let i=n0;i<P.length;i++){P[i].kb=1;P[i].nt=1;}});},{kg:34,fc:2}];
