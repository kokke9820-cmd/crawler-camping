'use strict';
/* ==== 漠族の特徴の武器と足（作者の指示 2026-12-29「それぞれの勢力の特徴の武器を追加します。死海の鋭く長い棘のバンパー、黒の手の骨のような連装砲、土蜘蛛の高く長い脚」） ====
   ・死海漠族の「長い棘のバンパー」はラムの1種類なので、js/ram.js（数字）と js/ram-art.js（形）の spine にある
   ・黒漠族の「骨の手の連装砲」（w_kbone）：人さし指と中指が2門の砲身、ほかの指は折り曲げた骨の手。登録は絵の砲塔（T8N）と同じ
   ・土蜘蛛漠族の「高く長い脚」（ua_tsuchi）：ひざが車体よりずっと高い、細いカニの脚。脚の仕組みは今までの多脚と同じ
   どの車両にも付けられる。ram.js の後・leg-cat.js と price.js の前に読む */
// 骨1本：両はしは2つのこぶに割れ、軸は細く、上に筋・下は平ら。A→B、r＝太さ。o＝{arc 反り, n, up, str:[締め金の位置], sd 種}。戻り値 X（骨に沿う座標）・S(t,a,h)＝表面の点
const KBK=[[0,.5],[.012,.92],[.045,1.26],[.095,1.36],[.15,1.17],[.23,.88],[.36,.72],[.52,.67],[.68,.74],[.8,.96],[.87,1.2],[.925,1.27],[.972,1.02],[1,.58]];
function kbBone(E,A,B,r,C,o){o=o||{};const L=Math.hypot(...[0,1,2].map(i=>B[i]-A[i])),X=rmAim(E,A,[0,1,2].map(i=>B[i]-A[i]),o.up),n=o.n||20,R=t9Rn((o.sd||1)*71+3),arc=o.arc||0,fl=o.fl==null?1:o.fl,
   kr=t=>{for(let i=1;i<KBK.length;i++)if(t<=KBK[i][0]){const [a,p]=KBK[i-1],[b,q]=KBK[i];const k=p+(q-p)*(t-a)/(b-a);return t<.012||t>.98?k:.95+(k-.95)*fl;}return .58;},
   m=(t,a)=>{const s=Math.sin(a),c=Math.abs(Math.cos(a)),e=clamp((kr(t)-.86)/.4,0,1);return kr(t)*(1+e*(.13*c-.2*Math.max(0,1-c/.42))+(1-e)*(.13*Math.pow(Math.max(0,s),5)-.1*Math.max(0,-s)));},
   S=(t,a,h)=>{const q=r*m(t,a)+(h||0);return[L*t,Math.sin(a)*q+arc*4*t*(1-t),Math.cos(a)*q];},ring=(t,k)=>[...Array(n)].map((_,i)=>S(t,i*TAU/n,k||0)),cut=(i,j,c)=>X.smooth(()=>X.rings(KBK.slice(i,j).map(([t])=>ring(t)),c));
  cut(0,5,C.hi);cut(4,10,C.c);cut(9,14,C.hi);
  // 割れ目：折れながら走る黒い筋と、欠け。栄養の穴
  for(let k=0;k<(o.cr==null?3:o.cr);k++){let t=.16+R()*.3,u=.3+R()*2.4;const P=[];for(let i=0;i<6;i++){P.push(S(t,u,.001));t+=.05+R()*.05;u+=(R()-.5)*.55;if(t>.86)break;}if(P.length>2)wmTb(X,P,(i,q)=>r*[.018,.05,.04,.045,.03,.01][i]*(i===q-1?.2:1),C.dk,4);}
  for(let k=0;k<3;k++){const t=.2+R()*.6,u=.2+R()*2.7,p=S(t,u,-.004),q=S(t,u,.0025);X.tube(p,q,r*(.05+R()*.05),'#2c241c',6);}
  // 締め金：骨をかこむ鋼の帯と、耳・ボルト
  for(const t of o.str||[]){const w=.026/Math.sqrt(L/.5)+.008,b=(d,h)=>ring(clamp(t+d,0,1),h);X.rings([b(-w,.002),b(-w,.014),b(w,.014),b(w,.002)],'#5d6265');for(const u of[1.57,-.4,3.54]){const p=S(t,u,.012),q=S(t,u,.034);X.tube(p,q,.017,'#9aa0a2',6);}}
  return{X,S,L};}
// 指の節の間：鋼の太鼓と、ピン・締め板
const kbJt=(E,P,r,w,Q)=>{E.lathe([P[0],P[1],P[2]-w],'z',[[0,r*.62],[w*.1,r*.86],[w*.5,r*.9],[w*.55,r*.7],[w*1.45,r*.7],[w*1.5,r*.9],[w*1.9,r*.86],[w*2,r*.62]],i=>i>2&&i<6?Q.dk:Q.c,16);for(const s of[1,-1]){E.tube([P[0],P[1],P[2]+s*w],[P[0],P[1],P[2]+s*(w+r*.18)],r*.42,'#9aa0a2',6);for(let i=0;i<5;i++){const a=i*1.257;E.tube([P[0]+Math.cos(a)*r*.66,P[1]+Math.sin(a)*r*.66,P[2]+s*w*.94],[P[0]+Math.cos(a)*r*.66,P[1]+Math.sin(a)*r*.66,P[2]+s*(w+r*.07)],r*.09,'#9aa0a2',6);}}};
// 指先の爪：根元の骨から、すじの入った黒い爪が反って出る
const kbNail=(E,P,r,C,Q)=>{const D=wmCv(P,4),n=D.length;E.smooth(()=>wmTb(E,D.slice(0,Math.ceil(n*.55)),(i)=>r*[1.0,1.24,1.2,1.0,.86,.78,.72,.68,.64][i],C.hi,14));E.smooth(()=>wmTb(E,D.slice(Math.floor(n*.42)),(i,m)=>r*.86*Math.pow(1-i/m,.62)+.003,i=>i%2?'#33302b':'#45413a',12));const q=D[Math.floor(n*.42)],w=D[Math.floor(n*.5)];wmTb(E,[q,w],()=>r*.93,'#6b7072',14);};
/* ---- 骨の手の連装砲（作り直し。作者の指示 2026-12-29「イラストから参照して作ったデザインを参照して武器を徹底的にブラッシュアップ」）。
   手本は絵の砲塔（ill-gun.js）：継ぎ板と鋲の多面の胴・すき間に詰まった機械・灯り・後ろの箱の山。その鉄の砲塔を、骨の手が上からつかむ。
   x＝砲の向き、y＝上、z＝横。人さし指と中指の付け根の関節が、砲の上げ下げの軸 ---- */
const KBI={c:'#4a4c4c',hi:'#676a69',lo:'#373a3b',dk:'#242628'},KBH={ax:[.5,1.0],f(R,E,C,S){const I=KBI,K=IAC;
  iaNeck(R,I,.52,.44);
  // 鉄の胴
  const A=iaHull(R,[[-1.3,iaO(1.0,.28,.9,.44,.62,.46,.5,.32)],[-1.02,iaO(1.09,.38,.94,.64,.56,.68,.42,.48)],[-.2,iaO(1.11,.42,.95,.74,.53,.78,.38,.56)],[.28,iaO(1.03,.4,.88,.66,.5,.7,.38,.5)],[.56,iaO(.9,.3,.78,.5,.54,.54,.44,.4)]],I.c);A.weld([1,2,3],I.c);A.riv(1,.15,I.hi);
  R.cbox(-1.0,.26,-.6,.3,.46,.6,.03,I.dk);
  for(const s of[1,-1]){iaMach(R.side(s,.6),.27,.45,-.98,.28,501+s,I,{t:.12,h:.1});iaBits(A.f(1,1,s),.05,A.f(1,1,s).H-.04,.08,A.f(1,1,s).L-.06,511+s,I,{g:.15,p:.8});iaBits(A.f(0,1,s),.03,.34,.03,.26,515+s,I,{g:.13,p:.9});
    // 前の頬：斜めの盾。奥に赤い目
    const P=iaCase(R,.24,.42,s>0?.5:-.86,.84,.86,s>0?.86:-.5,.09,I.c);iaDress(P,521+s,I,{g:.13,p:.7});const F=P.fr;F.panel(.52,.78,-.12,.12,.03,I.hi,.01,.04);iaBox4(F,.52,.78,-.12,.12,.028,.012,I.lo,.03);iaEyeQ(F.at(.03,0,0),.67,.73,-.08,.08,K.rd,{n:2});for(let i=0;i<3;i++)F.panel(.55+i*.032,.564+i*.032,-.08,.08,.034,K.K,.001,.002);
    // 発煙筒の束
    for(let i=0;i<3;i++){const x=-.02-i*.13,q=R.side(s,.74).at(0,.62,x);R.tube([x,.6,s*.76],[x+.05,.74,s*1.0],.045,K.G2,12);R.tube([x+.046,.728,s*.982],[x+.052,.745,s*1.006],.05,I.hi,12);R.tube([x+.052,.746,s*1.006],[x+.053,.748,s*1.01],.034,'#0b0c0d',10);}
    // 弾の帯：後ろの箱から砲尾へ
    const Z=wmCv([[-1.0,.78,s*.72],[-.72,.9,s*.8],[-.36,.86,s*.84],[-.1,.96,s*.78],[.14,1.04,s*.62]],6);for(let i=0;i<Z.length;i+=1){const p=Z[i];if(i%2===0||1){R.tube([p[0],p[1]-.07,p[2]],[p[0],p[1]+.045,p[2]],.021,'#8f7440',8);R.tube([p[0],p[1]+.045,p[2]],[p[0],p[1]+.09,p[2]],.013,'#6e4a34',6);}}wmTb(R,Z.map(p=>[p[0],p[1]-.02,p[2]+s*.018]),()=>.01,K.G,5);wmTb(R,Z.map(p=>[p[0],p[1]+.03,p[2]+s*.018]),()=>.008,K.G,5);}
  // 正面：砲の下の防盾。重ねた板・細いのぞき窓・牽引の輪
  {const F=A.fr();F.panel(.46,.74,-.42,.42,.05,I.lo,.012,.05);iaBox4(F,.46,.74,-.42,.42,.035,.014,I.hi,.05);F.panel(.5,.7,-.2,.2,.085,I.hi,.012,.04);iaBox4(F,.5,.7,-.2,.2,.028,.012,I.lo,.085);iaEyeQ(F.at(.085,0,0),.6,.65,-.13,.13,K.or,{n:3});for(let i=0;i<2;i++)F.panel(.53+i*.03,.543+i*.03,-.13,.13,.09,K.K,.001,.002);for(const s of[1,-1]){F.shackle(.52,s*.32,.8);iaBits(F.at(.05,0,0),.6,.73,s>0?.22:-.4,s>0?.4:-.22,561+s,I,{g:.1,p:1});}}
  // 後ろの棚：弾の箱・巻いた布・排気の管
  R.cbox(-1.62,.5,-.44,-1.24,.56,.44,.012,K.G);for(const z of[-.42,0,.42])R.pl([[-1.62,.52],[-1.24,.52],[-1.24,.36],[-1.3,.36]],z-.015,z+.015,I.lo,.02,.003);
  [[-.24,'#6e5a42',531],[.22,'#5c6656',535]].forEach(([z,c,sd])=>{const B=iaCase(R,-1.6,.57,z-.2,-1.28,.86,z+.2,.04,c);iaDress(B,sd,{c,hi:shadeHex(c,1.15),lo:shadeHex(c,.8),dk:shadeHex(c,.6)},{g:.13,p:.6});R.cbox(-1.615,.55,z-.03,-1.265,.875,z+.03,.004,K.K);B.bk.handle(.7,-z*0,.12,.005,0,K.G2);});
  for(const s of[1,-1]){R.path([[-1.05,.6,s*.66],[-1.3,.62,s*.72],[-1.46,.72,s*.7],[-1.5,.98,s*.66]],.05,'#5a4438',10,4);R.tube([-1.5,.9,s*.67],[-1.505,1.03,s*.655],.062,K.G,12);R.tube([-1.505,1.03,s*.655],[-1.506,1.034,s*.655],.045,'#0b0c0d',10);for(let i=0;i<4;i++)R.tube([-1.12-i*.055,.603+i*.003,s*(.676+i*.011)],[-1.135-i*.055,.604+i*.003,s*(.679+i*.011)],.06,K.G2,10);}
  /* 手首と腕の骨：鋼の台で砲塔に留め、2本の間を油圧でつなぐ。折れ口は鋼のふた */
  R.cbox(-1.2,1.02,-.34,-.72,1.12,.34,.03,I.lo);iaMach(R.back(-1.2),1.02,1.12,-.3,.3,541,I,{t:.1,h:.05});
  for(const [z,l,r,sd] of[[-.2,.78,.105,3],[.2,.66,.125,5]]){const B=kbBone(R,[-.98,1.2,z],[-.98-l,1.12,z*1.35],r,C,{arc:.03,sd,str:[.3,.62],cr:4});R.lathe([-.98-l-.03,1.115,z*1.36],'x',[[0,r*.7],[.02,r*.92],[.12,r*.98],[.14,r*.8]],K.G2,16);for(let i=0;i<6;i++){const a=i*1.047;R.tube([-.98-l-.04,1.115+Math.sin(a)*r*.62,z*1.36+Math.cos(a)*r*.62],[-.98-l-.02,1.115+Math.sin(a)*r*.62,z*1.36+Math.cos(a)*r*.62],.014,K.S,6);}}
  R.hyd([-1.62,1.08,0],[-1.02,1.16,0],.045,I.c);for(const s of[1,-1])R.path([[-1.66,1.1,s*.1],[-1.4,1.26,s*.08],[-1.1,1.28,s*.1],[-.8,1.34,s*.12]],.016,s>0?'#7a3a2c':K.K,7,5);
  R.pl([[-1.5,.86],[-1.38,.86],[-1.3,1.06],[-1.44,1.06]],-.3,.3,I.lo,.02,.01);
  // 手首の小さな骨8つ：2列。間を針金でしばる
  [[-.9,1.2,-.27,.11],[-.92,1.23,-.08,.12],[-.92,1.23,.11,.12],[-.88,1.2,.29,.11],[-.72,1.21,-.3,.105],[-.72,1.25,-.1,.115],[-.72,1.25,.1,.11],[-.7,1.2,.32,.12]].forEach(([x,y,z,r],i)=>{const q=t9Rn(i*19+4),n=12,w=[...Array(n)].map(()=>.86+q()*.26);R.smooth(()=>R.rings([[-1,.3],[-.82,.66],[-.4,.96],[.1,1.04],[.55,.9],[.88,.56],[1,.2]].map(([h,k])=>[...Array(n)].map((_,j)=>{const a=j*TAU/n+i;return[x+Math.cos(a)*r*k*w[j],y+h*r*.74,z+Math.sin(a)*r*k*w[j]];})),i%3===1?C.hi:C.c));});
  for(const x of[-.86,-.76])R.path([[x,1.12,-.4],[x,1.3,-.3],[x,1.345,0],[x,1.3,.32],[x,1.12,.42]],.011,'#83898b',6,4);
  // 手の甲の骨5本
  const M=[[[-.66,1.2,-.32],[.0,1.02,-.68],.088,.11],[[-.66,1.22,-.2],[.3,1.05,-.5],.098,.1],[[-.66,1.26,-.07],[.44,1.12,-.2],.11,.09],[[-.66,1.26,.1],[.44,1.12,.2],.112,.09],[[-.68,1.2,.32],[-.3,1.02,.72],.115,.05]];
  M.forEach(([a,b,r,arc],i)=>kbBone(R,a,b,r,C,{arc,sd:11+i,str:i===2||i===3?[.42]:i===1?[.6]:[],cr:4}));
  // 甲の上：腱の代わりの鋼の綱と、滑車・留め具
  for(const [z0,z1,c] of[[-.12,-.2,'#8a9092'],[.12,.2,'#8a9092'],[-.24,-.5,'#7a3a2c'],[.02,.0,K.K]]){const P=[[-.8,1.36,z0],[-.4,1.42,(z0*2+z1)/3],[.05,1.4,(z0+z1*2)/3],[.46,1.27,z1]];R.path(P,.013,c,6,5);for(const t of[1,2])R.cbox(P[t][0]-.03,P[t][1]-.05,P[t][2]-.022,P[t][0]+.03,P[t][1]+.018,P[t][2]+.022,.005,K.G2);}
  // 台をつかむ指：薬指・小指（右）、親指（左）。関節は鋼、指の腹に細い油圧、爪の先は台の輪へ
  const fin=(P,r,sd)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],k=r*(1-.12*i),d=norm([0,1,2].map(q=>b[q]-a[q]));kbJt(R,a,k*1.12,k*1.05,I);const a1=[0,1,2].map(q=>a[q]+d[q]*k*.8),b1=[0,1,2].map(q=>b[q]-d[q]*k*.8);if(i<P.length-2){kbBone(R,a1,b1,k,C,{fl:.62,sd:sd+i,up:[.5,.2,Math.sign(P[1][2])],cr:3,str:i?[]:[.5]});const n=[-.5*k,-.4*k,-Math.sign(a[2])*k*1.2];R.tube([0,1,2].map(q=>a[q]+n[q]),[0,1,2].map(q=>(a[q]+b[q])/2+n[q]),k*.26,K.G2,10);R.tube([0,1,2].map(q=>(a[q]+b[q])/2+n[q]),[0,1,2].map(q=>b[q]+n[q]),k*.15,K.S,8);}
      else kbNail(R,[a1,[0,1,2].map(q=>a[q]*.6+b[q]*.4+(q===2?Math.sign(a[2])*.05:q===0?.04:0)),[0,1,2].map(q=>a[q]*.25+b[q]*.75+(q===2?Math.sign(a[2])*.045:q===0?.03:0)),b],k*.95,C,I);}};
  fin([[.36,1.04,-.56],[.74,1.04,-.92],[.9,.58,-1.0],[.66,.16,-.8]],.1,21);fin([[.06,1.0,-.74],[.3,.96,-1.08],[.38,.54,-1.12],[.18,.16,-.88]],.086,27);fin([[-.25,1.0,.78],[.14,.92,1.08],[.5,.56,1.1],[.72,.18,.84]],.118,33);
  // 上の見張り：赤い照準鏡と、ふた・アンテナ
  R.cbox(-.36,1.1,.34,-.02,1.2,.62,.02,I.lo);iaScope(R,-.4,1.32,.47,.1,.5,'#4b4e4c',K.rd,{n:3});R.cbox(-.3,1.18,.4,-.12,1.26,.54,.015,K.G);iaEye(R.at(.02,0,0),1.24,.63,.035,K.or);wpLid(R,-.42,1.115,-.02,.24,.12,I.hi);for(const [x,z,h] of[[-1.1,.5,1.0],[-1.0,-.52,1.3]])wpAnt(R,x,1.0,z,h);
  /* 砲：鋼の砲身を、指の骨3つのさやがおおう。すき間に関節・冷やすひれ・綱が見える */
  E.lathe([.5,1.0,-.46],'z',[[0,.13],[.03,.19],[.2,.2],[.22,.15],[.7,.15],[.72,.2],[.89,.19],[.92,.13]],i=>i===3||i===4?I.dk:I.c,24);for(const s of[1,-1])for(let i=0;i<8;i++){const a=i*.785+.2;E.tube([.5+Math.cos(a)*.15,1+Math.sin(a)*.15,s*.44],[.5+Math.cos(a)*.15,1+Math.sin(a)*.15,s*.472],.017,K.S,6);}
  {const B=iaCase(E,.56,.8,-.12,.98,1.1,.12,.03,I.c);iaDress(B,551,I,{g:.11,p:.7});iaEyeQ(B.fr,1.0,1.06,-.07,.07,K.rd,{n:1});wpMg(E,.96,.9,0,.024,.62,{j:.5});}
  for(const s of[1,-1]){const z=s*.24,y=1.0;
    wpL(E,[.5,y,z],'x',[[0,.17,I.c],[.16,.175,I.c],[.18,.14,I.lo],[.24,.118,'#5b6063'],[1.2,.108,'#5b6063'],[1.78,.092,K.G2]],22);
    // 冷やすひれ（1つ目と2つ目の骨の間）と、関節
    for(let i=0;i<4;i++)E.lathe([1.245+i*.032,y,z],'x',[[0,.11],[.004,.155],[.016,.155],[.02,.11]],i%2?K.G2:I.hi,18);for(const x of[1.93]){for(let i=0;i<3;i++)E.lathe([x-.03+i*.032,y,z],'x',[[0,.1],[.004,.138],[.016,.138],[.02,.1]],i%2?K.G2:I.hi,18);}
    for(const x of[1.3,1.95]){for(const q of[1,-1])E.pl([[x-.12,y-.045],[x+.12,y-.045],[x+.15,y],[x+.12,y+.045],[x-.12,y+.045],[x-.15,y]],z+q*.165-.014,z+q*.165+.014,I.c,.03,.004);E.tube([x,y,z-.2],[x,y,z+.2],.034,K.S,6);}
    kbBone(E,[.68,y+.005,z],[1.25,y+.005,z],.172,C,{n:24,fl:.5,sd:41+s,str:[.3,.68],cr:6});kbBone(E,[1.38,y,z],[1.9,y,z],.15,C,{n:24,fl:.5,sd:45+s,str:[.5],cr:5});kbBone(E,[2.02,y,z],[2.38,y,z],.13,C,{n:24,fl:.5,sd:49+s,cr:4});
    // 砲口：穴の並ぶ制退器と、上にかぶさる黒い爪
    wpL(E,[2.32,y,z],'x',[[0,.09,K.G],[.05,.115,I.c],[.09,.13,I.hi],[.13,.13,I.c],[.135,.1,I.dk],[.18,.1,I.dk],[.185,.13,I.c],[.24,.13,I.c],[.245,.1,I.dk],[.29,.1,I.dk],[.295,.132,I.hi],[.36,.125,I.hi],[.375,.1,K.S]],22);wpBore(E,2.697,y,z,.12);for(const q of[1,-1])for(const x of[2.475,2.585])E.cbox(x-.018,y-.05,z+q*.1-.02,x+.018,y+.05,z+q*.1+.02,.003,'#0b0c0d');
    kbNail(E,[[2.3,y+.1,z],[2.45,y+.17,z],[2.64,y+.175,z],[2.86,y+.12,z]],.075,C,I);
    // 下の駐退の筒と、上の綱
    E.tube([.62,y-.23,z],[1.12,y-.23,z],.06,I.c,14);for(const x of[.66,.86,1.08])E.lathe([x,y-.23,z],'x',[[0,.06],[.004,.072],[.03,.072],[.034,.06]],I.hi,14);E.tube([1.12,y-.23,z],[1.3,y-.23,z],.036,K.S,12);E.pl([[1.22,y-.29],[1.36,y-.29],[1.38,y-.1],[1.24,y-.1]],z-.05,z+.05,I.lo,.02,.006);
    for(const q of[1,-1])E.path([[.62,y+.16,z+q*.1],[.95,y+.2,z+q*.12],[1.3,y+.2,z+q*.1],[1.62,y+.18,z+q*.1],[1.95,y+.16,z+q*.08],[2.1,y+.13,z+q*.07]],.01,q>0?'#8a9092':'#7a3a2c',6,4);}
  E.cbox(1.24,.96,-.14,1.36,1.04,.14,.012,I.lo);E.cbox(1.89,.965,-.14,1.99,1.035,.14,.012,I.lo);
}};
{const _p=paintApply;paintApply=function(P,v,o){return _p.call(this,P&&P.some(p=>p&&p.kb)?P.filter(p=>!p.kb):P,v,o);};}
{const k='w_kbone',n='骨の手の連装砲',fn='kb_hand',D=KBH,st={r:780,d:62,p:150,f:.34,v:800,s:.0045,k:'he'},wt=6.5;
 TURNFN[fn]=function(cx,cz,top,B,U,it){const S=wszOf(it),a=clamp(+(it&&it.el)||0,-30,60)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),[px,py]=D.ax,T=p=>[cx+p[0]*S,top+p[1]*S,cz-p[2]*S],n0=U.length,CB='#c9bfa4',C0={c:CB,hi:shadeHex(CB,1.07),lo:shadeHex(CB,.86),dk:'#4a3d2e'},b0=B.length;w4ring(cx,cz,top,B,S);for(let i=b0;i<B.length;i++)B[i].kb=1;
   D.f(ckOn(p=>{U.push(p);},T,S),ckOn(p=>{U.push(p);},p=>T([px+(p[0]-px)*c-(p[1]-py)*s,py+(p[0]-px)*s+(p[1]-py)*c,p[2]]),S),C0,S);
   // 塗装が着くのは骨だけ。砲尾・関節・台の鉄は元の色のまま
   const own=new Set(Object.values(C0).map(v=>polyFace([[0,0,0],[1,0,0],[0,1,0]],v,[0,0,-1]).c.join()));for(let i=n0;i<U.length;i++)if(U[i].faces.length&&!own.has(U[i].faces[0].c.join()))U[i].kb=1;
   iaWear(U,n0,iaSd(k),{q:Math.sqrt(S),k:.8});for(let i=n0;i<U.length;i++)if(U[i].wr)U[i].kb=1;};
 T8N[k]=[n,fn,st,wt];ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:2,d:2,col:'#7d8a5c',wt,pw:1,cf:0,wsz:1,t8:1,turn:{fn,anim:'turret'}};WSTAT[k]=st;ELEVOK.add(fn);EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
/* ---- 高く長い脚（3回目の作り直し。作者の指示 2026-12-29「土蜘蛛は脚も合わせてもっと機械的な造形にします」）。手本は作者の絵の歩く戦車 IMG_1189・1190：
   中身は、大きな軸の円盤でつないだ鉄のリンクの列・ころ・長い油圧。外側だけを、ひざの上から足首まで届く丸みのある1枚の鋳物の盾が覆う。
   とげは同じ物を並べず、盾の上にまばらに、大小を付けて打つ。足は爪でなく、鉄の履板をまわりに下げた厚い靴。
   節の座標：x＝節の先、y＝外（上）側、z＝車両の前後 ---- */
Object.assign(LEGT,{ua_tsuchi:{n:'高く長い脚',sm:'高いひざ・リンクの列と鋳物の盾',ang:[60,-128,-18],len:[2.7,5.2,.9],w:[1.0,.98,.8],col:'#80483c',foot:'pad',ua:'tsuchi',fh:.72}});
const TGI={c:'#4a545c',hi:'#7b868d',lo:'#343c43',dk:'#1b1f23'},tgE=P=>ckOn(p=>{P.push(p);},p=>p,1),tgC=c=>({c,hi:shadeHex(c,1.12),lo:shadeHex(c,.82),dk:shadeHex(c,.55),tp:'#b8ae98'});
// 殻（gdShell）の上の道具：x＝外へ、y＝ふちの向き、z＝軸の向き
const tgOn=(E,F,u,v)=>{const o=F(u,v,0),i=F(u,v,.1),d=(a,b)=>norm([0,1,2].map(k=>a[k]-b[k])),n=d(o,i),t=d(F(Math.min(1,u+.03),v,0),F(Math.max(0,u-.03),v,0)),b=norm(v3.cross(t,n));return E.sub(p=>[0,1,2].map(k=>o[k]+n[k]*p[0]+b[k]*p[1]+t[k]*p[2]));};
// とげ：低い口金と、太く短い円錐。先は少し曲がる
const tgPk=(X,l,r,k,c)=>{X.lathe([0,0,0],'x',[[-r*.6,r*1.5],[r*.2,r*1.45],[r*.45,r*1.15]],c||TGI.c,10);wmTb(X,[[r*.3,0,0],[l*.55,l*.02*(k||1),0],[l,l*.1*(k||1),0]],i=>r*[1.05,.62,.04][i],i=>i?'#c3b9a2':'#a2977f',9);};
// リンク：2つの軸の円をつなぐ厚い板（左右）と、軸の円盤
const tgLk=(E,a,b,ra,rb,z,t,c)=>{const g=Math.atan2(b[1]-a[1],b[0]-a[0]),A=[];for(let i=0;i<=8;i++){const q=g+Math.PI/2+Math.PI*i/8;A.push([a[0]+Math.cos(q)*ra,a[1]+Math.sin(q)*ra]);}for(let i=0;i<=8;i++){const q=g-Math.PI/2+Math.PI*i/8;A.push([b[0]+Math.cos(q)*rb,b[1]+Math.sin(q)*rb]);}for(const s of[1,-1])E.pl(A,s>0?z:-z-t,s>0?z+t:-z,c,t*.35,t*.3);};
const tgDs=(E,x,y,z,r,c,b)=>{for(const s of[1,-1]){const F=E.sub(p=>[x+p[2],y+p[1],s*(z+p[0])]);F.lathe([0,0,0],'x',[[-r*.2,r*.9],[r*.12,r*.9],[r*.2,r*.78],[r*.13,r*.62],[r*.13,r*.42],[r*.28,r*.34],[r*.3,r*.12]],i=>i<2?c:i<4?TGI.dk:TGI.hi,b?22:14);if(b)iaRiv(F,[...Array(b)].map((_,i)=>[Math.sin(i*TAU/b)*r*.72,Math.cos(i*TAU/b)*r*.72]),r*.18,r*.07,TGI.hi);}};
{const on=b=>b==='tsuchi',lt=f=>tfLite(f);
 const _s0=uaS0;uaS0=function(P,b,l,w,col,lv){if(!on(b))return _s0.apply(this,arguments);lt(()=>{const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   // 芯の箱と、両わきのリンク2本。間に機械
   E.cbox(.02*l,-w*.3,-w*.22,.98*l,w*.2,w*.22,w*.05,I.lo);for(const s of[1,-1])iaMach(E.side(s,w*.22),-w*.28,w*.16,l*.12,l*.88,701+s,I,{q:w,t:.2,h:.13});
   tgLk(E,[0,0],[l*.5,-w*.12],w*.4,w*.27,w*.27,w*.1,I.c);tgLk(E,[l*.5,-w*.12],[l,0],w*.25,w*.36,w*.36,w*.09,I.c);tgDs(E,l*.5,-w*.12,w*.46,w*.27,I.c,8);tgDs(E,0,0,w*.38,w*.36,I.c,10);
   for(const s of[1,-1]){E.hyd([.06*l,-w*.5,s*w*.2],[.9*l,-w*.36,s*w*.18],w*.085,I.c);E.path([[.02*l,-w*.2,s*w*.42],[.25*l,-w*.62,s*w*.4],[.7*l,-w*.56,s*w*.34],[.97*l,-w*.24,s*w*.42]],w*.04,s>0?'#20262b':'#6b5546',9,5);}
   for(const x of[.08,.9])E.tube([x*l,-w*(x<.5?.5:.36),-w*.34],[x*l,-w*(x<.5?.5:.36),w*.34],w*.07,I.hi,10);
   // 上の鋳物：付け根側の丸い殻と、先へ重なる殻
   const D=gdShell(P,'',[[.42*l,w*.46,w*.46],[.55*l,w*.55,w*.52],[.8*l,w*.52,w*.5],[.93*l,w*.36,w*.42]],-104,104,{c:C.c,k:0,k2:0,nu:7,nv:16,e:.74,wear:5,gu:.5}),F=gdShell(P,'',[[-.02*l,w*.4,w*.44],[.08*l,w*.6,w*.56],[.36*l,w*.64,w*.6],[.52*l,w*.55,w*.55]],-108,108,{c:C.c,k:0,k2:0,nu:7,nv:16,e:.74,wear:6,gu:.0});
   {const X=tgOn(E,F,.5,.5);tfLid(X,-w*.2,w*.2,-l*.1,l*.1,C,w*.05);tfHand(X.at(w*.05,0,0),0,0,w*.2,I.hi);}
   for(const v of[.17,.83]){const X=tgOn(E,F,.55,v);X.lathe([0,0,0],'x',[[0,w*.17],[w*.05,w*.17],[w*.07,w*.13],[w*.03,w*.1],[w*.03,0]],i=>i<2?C.hi:i<3?C.lo:I.dk,16);}
   for(const[H,u,v,k]of[[F,.3,.36,1],[F,.72,.66,.8],[D,.5,.42,.9],[D,.62,.74,.7]])tgPk(tgOn(E,H,u,v),w*.34*k,w*.075*k,u>.5?1:-1);
   tfWear(P,n0,721,col,.5,w*.9);});};
 const _j1=uaJ1;uaJ1=function(P,b,w0,w,col,lv){if(!on(b))return _j1.apply(this,arguments);lt(()=>{const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   // ひざ：太い軸。左右に、ボルトの並ぶ大きな円盤と、鋳物の輪
   E.lathe([0,0,-w*.5],'z',[[0,w*.34],[w*.1,w*.4],[w*.9,w*.4],[w,w*.34]],I.lo,22);for(let i=0;i<5;i++)E.lathe([0,0,-w*.3+i*w*.14],'z',[[0,w*.4],[w*.015,w*.45],[w*.055,w*.45],[w*.07,w*.4]],i%2?I.c:I.hi,20);
   for(const s of[1,-1]){const F=E.side(s,w*.46);F.lathe([0,0,0],'x',[[0,w*.5],[w*.08,w*.5],[w*.12,w*.43],[w*.08,w*.36]],i=>i<3?C.c:I.dk,26);F.lathe([w*.02,0,0],'x',[[0,w*.36],[w*.08,w*.34],[w*.1,w*.26],[w*.06,w*.22],[w*.06,w*.16],[w*.16,w*.13],[w*.18,w*.05]],i=>i<2?I.c:i<4?I.dk:I.hi,20);iaRiv(F,[...Array(12)].map((_,i)=>[Math.sin(i*.5236)*w*.465,Math.cos(i*.5236)*w*.465]),w*.08,w*.026,I.hi);}
   tfWear(P,n0,731,col,.35,w*.9);});};
 const _s1=uaS1;uaS1=function(P,b,l,w,col,lv,T,d){if(!on(b))return _s1.apply(this,arguments);lt(()=>{const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   // 芯の柱と機械。外の盾より細い
   const A=tfHull(E,[[.0,iaO(w*.22,w*.16,w*.1,w*.26,-w*.22,w*.26,-w*.34,w*.16)],[.3*l,iaO(w*.26,w*.17,w*.12,w*.28,-w*.24,w*.28,-w*.36,w*.17)],[.7*l,iaO(w*.2,w*.14,w*.1,w*.23,-w*.18,w*.23,-w*.28,w*.14)],[.98*l,iaO(w*.16,w*.12,w*.08,w*.2,-w*.12,w*.2,-w*.2,w*.12)]],I.lo);for(const s of[1,-1])for(const i of[0,1,2]){const F=A.f(i,1,s);iaMach(F,F.H*.05,F.H*.95,F.L*.03,F.L*.97,741+i*2+s,I,{q:w,t:.2,h:.1});}
   // リンクの列：軸の円盤が、内側へ下りていく
   const n=6,N=[...Array(n+1)].map((_,i)=>{const t=i/n;return[l*(.02+.93*t),-w*(.16+.16*Math.sin(Math.PI*t)),w*(.33-.13*t)];});for(let i=0;i<n;i++)tgLk(E,N[i],N[i+1],N[i][2]*.92,N[i+1][2]*.92,w*(i%2?.36:.28),w*.075,i%2?I.c:shadeHex(I.c,.88));for(let i=1;i<=n;i++)tgDs(E,N[i][0],N[i][1],w*.42,N[i][2]*.98,I.c,i<4?8:6);
   // 内側のころと受け：リンクの間ごとに1つ
   for(let i=0;i<n;i++){const x=(N[i][0]+N[i+1][0])/2,y=(N[i][1]+N[i+1][1])/2-w*.36*(1-.25*i/n),r=w*(.15-.045*i/n);E.pl([[x-r*1.1,y+w*.3],[x+r*1.1,y+w*.3],[x+r*.5,y-r*.3],[x-r*.5,y-r*.3]],-w*.16,w*.16,I.lo,.02,.01);E.lathe([x,y,-w*.27],'z',[[0,r*.8],[w*.03,r],[w*.51,r],[w*.54,r*.8]],I.c,14);tgDs(E,x,y,w*.27,r*.85,I.hi,0);}
   E.hyd([.05*l,-w*.62,0],[.55*l,-w*.62,0],w*.08,I.c);E.hyd([.52*l,-w*.56,0],[.95*l,-w*.32,0],w*.065,I.c);for(const s of[1,-1])E.path([[0,-w*.3,s*w*.34],[.16*l,-w*.7,s*w*.24],[.42*l,-w*.66,s*w*.22],[.7*l,-w*.56,s*w*.2],[.93*l,-w*.22,s*w*.26]],w*.036,s>0?'#20262b':'#6b5546',9,5);
   // 盾：3枚の鋳物を重ねる。足首の板が一番細く、上の板ほど段で幅広になり、ひざの板がいちばん張り出す（作者の指示 2026-12-29「赤い装甲を少し上方向に段で幅広にする」）
   const SO={c:C.c,k:0,k2:0,nv:18,e:.6,lip:w*.1,gu:0},F3=gdShell(P,'',[[.58*l,w*.4,w*.46,w*.02],[.69*l,w*.42,w*.48,0],[.8*l,w*.4,w*.47,-w*.02],[.91*l,w*.44,w*.52,-w*.04]],-112,112,{...SO,nu:7,wear:4}),F2=gdShell(P,'',[[.25*l,w*.54,w*.64,w*.0],[.38*l,w*.57,w*.7,w*.01],[.51*l,w*.55,w*.7,w*.01],[.64*l,w*.58,w*.75,0]],-112,112,{...SO,nu:8,wear:5}),F1=gdShell(P,'',[[-w*.8,w*.16,w*.3,w*.14],[-w*.42,w*.7,w*.8,w*.1],[.06*l,w*.8,w*.98,w*.04],[.18*l,w*.75,w*.98,w*.02],[.31*l,w*.76,w*1.04,0]],-112,112,{...SO,nu:11,wear:7}),
    F=(u,v,o)=>u<.4?F1(u/.4,v,o):u<.74?F2((u-.4)/.34,v,o):F3((u-.74)/.26,v,o);
   // 鋳物を割る継ぎ目：ひざの板・すねの長い板2枚・足元の板。間は細い溝
   for(const[u0,u1,h]of[[.27,.375,.045],[.44,.7,.045],[.785,.96,.045]])for(const[v0,v1]of[[.3,.7]]){const N=6,V=[];for(let i=0;i<=N;i++)V.push(v0+(v1-v0)*i/N);const Q=(u,v,o)=>F(u,v,-o),q=[],ref=F((u0+u1)/2,.5,.4),U=[u0,(u0*2+u1)/3,(u0+u1*2)/3,u1];for(let j=0;j<3;j++)for(let i=0;i<N;i++)q.push(polyFace([Q(U[j],V[i],w*h),Q(U[j+1],V[i],w*h),Q(U[j+1],V[i+1],w*h),Q(U[j],V[i+1],w*h)],C.hi,ref));const ed=(a,b,c,d)=>q.push(polyFace([a,b,c,d],C.lo,ref));for(let i=0;i<N;i++)for(const u of[u0,u1])ed(Q(u,V[i],0),Q(u,V[i+1],0),Q(u,V[i+1],w*h),Q(u,V[i],w*h));for(let j=0;j<3;j++)for(const v of[v0,v1])ed(Q(U[j],v,0),Q(U[j+1],v,0),Q(U[j+1],v,w*h),Q(U[j],v,w*h));P.push(partOf(q));
     for(const u of[u0+.012,u1-.012])for(const v of[v0+.03,.5,v1-.03]){const X=tgOn(E,F,u,v);X.lathe([w*h,0,0],'x',[[0,w*.045],[w*.02,w*.04],[w*.035,w*.015]],C.lo,8);}}
   // 盾の上：重ねた当て板・ふた・つり環・足元の厚い縁
   {const X=tgOn(E,F,.57,.5);for(let i=0;i<4;i++)X.panel(-w*.2,w*.2,-l*.045+i*l*.026,-l*.045+i*l*.026+l*.012,w*.06,I.dk,.002,.01);const Y=tgOn(E,F,.22,.5);tfLid(Y,-w*.2,w*.2,-l*.055,l*.055,C,w*.04);tfHand(Y.at(w*.04,0,0),0,0,w*.2,I.hi);for(const v of[.16,.84]){const Z=tgOn(E,F,.19,v);Z.lathe([0,0,0],'x',[[0,w*.2],[w*.05,w*.2],[w*.08,w*.15],[w*.03,w*.11],[w*.03,0]],i=>i<2?C.hi:i<3?C.lo:I.dk,18);const V=tgOn(E,F,.68,v);V.lathe([0,0,0],'x',[[0,w*.12],[w*.04,w*.12],[w*.02,w*.07],[w*.02,0]],i=>i<1?C.lo:I.dk,12);tfHand(tgOn(E,F,.5,v),0,0,w*.26,I.hi);}
    const L=tgOn(E,F,.5,.79);L.cbox(-.02,-w*.08,-w*.09,w*.09,w*.08,w*.09,.02,I.lo);iaEye(L.at(w*.09,0,0),0,0,w*.05,'#d9a04a',{c:I.c,d:w*.05});}
   // とげ：上に大きい物が3本、下へまばらに小さく
   for(const[u,v,k]of[[.075,.5,1.7],[.085,.29,1.25],[.09,.71,1.3],[.2,.34,.9],[.24,.68,1],[.35,.2,.95],[.35,.8,.95],[.47,.24,.8],[.52,.76,.8],[.67,.27,.75],[.69,.74,.75],[.8,.24,.65],[.86,.76,.65],[.95,.25,.55]])tgPk(tgOn(E,F,u,v),w*.36*k,w*.085*Math.sqrt(k),-1);
   tfWear(P,n0,781,col,.7,w*.9);});};
 const _j2=uaJ2;uaJ2=function(P,b,w,col){if(!on(b))return _j2.apply(this,arguments);const E=tgE(P);E.lathe([0,0,-w*.42],'z',[[0,w*.26],[w*.05,w*.34],[w*.79,w*.34],[w*.84,w*.26]],TGI.lo,18);tgDs(E,0,0,w*.44,w*.34,tgC(col).c,8);};
 const _s2=uaS2;uaS2=function(P,b,l,w,col){if(!on(b))return _s2.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   // 足首：段の付いた太い軸と、左右のリンク、短い油圧
   E.lathe([-.05*l,0,0],'x',[[0,w*.26],[l*.3,w*.26],[l*.32,w*.33],[l*.44,w*.33],[l*.46,w*.27],[l*.75,w*.27],[l*.78,w*.36],[l*1.05,w*.4]],i=>i===2||i>5?I.hi:I.c,20);tgLk(E,[0,0],[l*.82,0],w*.3,w*.2,w*.34,w*.08,I.c);tgDs(E,l*.82,0,w*.42,w*.2,I.c,0);for(const s of[1,-1])E.hyd([l*.02,s*w*.42,0],[l*.85,s*w*.42,0],w*.07,I.lo);tfWear(P,n0,797,col,.3,w);};
 // 足：角を落とした鋳物の靴。まわりに厚い履板を2段に下げる
 const _f=uaFoot;uaFoot=function(P,b,q,fh,col){if(!on(b))return _f.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI,R=(k,y,n)=>[...Array(n||16)].map((_,i)=>{const a=(i+.5)/(n||16)*TAU;return[Math.cos(a)*k*q,y*fh,Math.sin(a)*k*q];});
   E.rings([R(.7,-.97),R(.74,-.9),R(.72,-.45),R(.62,-.2),R(.44,.02),R(.4,.2),R(.32,.3)],C.c);E.lathe([0,-.12*fh,0],'y',[[0,.6*q],[.05*fh,.64*q],[.13*fh,.62*q],[.15*fh,.5*q]],I.c,20);
   for(let i=0;i<9;i++){const F=E.yaw(i*40),W=.2*q;for(const[y0,y1,x0,x1,k]of[[-.6,-.3,.66,.86,.92],[-1,-.62,.7,1.0,1]]){F.prof([[x0*q,y1*fh],[(x1-.1)*q,(y1-.02)*fh],[x1*q,(y1-.1)*fh],[x1*q,(y0+.05)*fh],[(x1-.05)*q,y0*fh],[x0*q,y0*fh]],-W*k,W*k,k<1?I.c:I.lo,.02*q,.035*q);F.cbox((x1-.04)*q,(y0+.1)*fh,-W*.55,(x1+.07)*q,(y1-.13)*fh,W*.55,.02*q,I.hi);}
     F.tube([.8*q,-.61*fh,-W*1.02],[.8*q,-.61*fh,W*1.02],.06*q,I.hi,8);if(i%3===0){F.prof([[.3*q,.12*fh],[.56*q,-.02*fh],[.8*q,-.22*fh],[.78*q,-.34*fh],[.4*q,-.2*fh]],-W*.7,W*.7,C.hi,.03*q,.03*q);F.tube([.62*q,-.1*fh,-W*.8],[.62*q,-.1*fh,W*.8],.06*q,I.hi,8);}}
   tfWear(P,n0,799,col,.4,q*.8);};
 // 車体の横に付ける受け：鋳物の台・回る輪・ボルト
 const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._ts)return M;const G=legGeom();if(!on(G.T.ua)&&G.T.ua!=='shio')return M;M._ts=1;if(G.under)return M;const f=G.f,o=-G.out,P=[],E=tgE(P),C=tgC(G.T.col),I=TGI;
   E.lathe([0,0,o+.0*f],'z',[[0,.74*f],[.11*f,.74*f],[.22*f,.66*f],[.22*f,.58*f],[.3*f,.56*f],[.42*f,.54*f],[.46*f,.44*f],[.7*f,.36*f]],i=>i<2?C.lo:i<4?I.dk:i<6?C.c:I.c,30);iaRiv(E.side(1,o+.12*f),[...Array(14)].map((_,i)=>[Math.sin(i*TAU/14)*.68*f,Math.cos(i*TAU/14)*.68*f]),.02,.04*f,I.hi);for(const a of[45,135,225,315]){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);E.tube([c*.5*f,s*.5*f,o+.1*f],[c*.36*f,s*.36*f,o+.6*f],.06*f,I.hi,9);}
   if(M.mount&&M.mount.tri)freeMesh(M.mount);M.mount=fillMesh(mkMesh(),P,{});const st=(n,g)=>{const q=[];g(tgE(q));if(M[n]&&M[n].tri)freeMesh(M[n]);M[n]=fillMesh(mkMesh(),q,{});};st('barrel',E=>E.lathe([0,0,0],'x',[[0,.07*f],[.05,.115*f],[.88,.115*f],[.9,.14*f],[1,.14*f]],i=>i>2?I.hi:I.c,14));st('rod',E=>E.tube([0,0,0],[1,0,0],.06*f,'#a9aaa2',10));return M;};}
