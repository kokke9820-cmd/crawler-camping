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
/* ---- 高く長い脚（作り直し。作者の指示 2026-12-29。手本は絵の脚「大きな盾の脚」「とげの脚」）：ひざが高く上がり、細いすねが遠くへ下りて、鋼の爪で立つ。
   中は鉄の骨組みと詰まった機械・油圧。外側をカニの甲羅の形の装甲が、エビの腹のように重なっておおう。とげは口金でとめる。
   節の座標：x＝節の先、y＝外（上）側、z＝車両の前後 ---- */
Object.assign(LEGT,{ua_tsuchi:{n:'高く長い脚',sm:'高いひざ・細いカニの脚',ang:[60,-128,-18],len:[2.7,5.2,.9],w:[.8,.62,.5],col:'#8c2a1c',foot:'pad',ua:'tsuchi',fh:.72}});
const TGI={c:'#4c5052',hi:'#7d8486',lo:'#383b3d',dk:'#1d1f20'},tgE=P=>ckOn(p=>{P.push(p);},p=>p,1),tgC=c=>({c,hi:shadeHex(c,1.14),lo:shadeHex(c,.78),dk:shadeHex(c,.52),tp:mixHex(c,'#e8d2a4',.68)});
// 甲羅の1節：x0→x1、根元の大きさ k0・先の大きさ k1（m）。先のふちは厚く、色が薄い。次の節の上にかぶさる
const tgSh=(E,x0,x1,k0,k1,C,sd,q,o)=>{o=o||{};const d=x1-x0,lo=o.lo==null?-.3:o.lo,P=k=>iaO(k*1.14,k*.07,k*.84,k*.44,k*.34,k*.76,lo*k,k*.78,(lo-.12)*k,k*.64),S=iaHull(E,[[x0,P(k0*.86)],[x0+d*.14,P(k0)],[x0+d*.52,P((k0+k1)/2*1.05)],[x1-d*.1,P(k1)]],C.c);
  for(let k=-1;k<4;k++)for(const s of k<0?[1]:[1,-1]){const F=S.f(1,k,s);if(k<2)iaPlates(F,q*1.3,.25*q,C.hi,C.c,sd+k*3+s);const G=S.f(2,k,s);if(k>=0&&k<2)iaRow(G,G.H*.5,G.L*.12,G.H*.5,G.L*.88,.16*q,.018*q,C.hi,0);if(k===1)iaBits(F,.03*q,F.H-.03*q,.05*q,F.L-.05*q,sd*3+k+s,C,{q,g:.24,p:.45,ds:.4});}
  // ふち：厚い縁金と、欠けた歯のような切れこみ
  const R=(x,k)=>P(k).map(([y,z])=>[x,y,z]).concat(P(k).reverse().map(([y,z])=>[x,y,-z]));E.rings([R(x1-d*.12,k1*.98),R(x1-d*.1,k1*1.08),R(x1-d*.015,k1*1.1),R(x1,k1*1.0)],C.tp);return S;};
// とげ：六角の口金とボルト、反った甲の針、鋼の先
const tgTh=(E,p,d,l,r,C)=>{const D=norm(d),X=rmAim(E,p,D,Math.abs(D[0])>.9?[0,1,0]:[1,0,0]);X.lathe([0,0,0],'x',[[-r*.5,r*1.5],[r*.35,r*1.5],[r*.6,r*1.12],[r*.8,r*1.1]],i=>i<2?TGI.lo:TGI.hi,6);wmTb(X,[[r*.5,0,0],[l*.36,l*.02,0],[l*.68,l*.08,0]],i=>r*[.98,.78,.46][i],i=>i?C.tp:C.hi,6);wmTb(X,[[l*.64,l*.07,0],[l*.7,l*.085,0],[l,l*.2,0]],i=>r*[.56,.5,.03][i],'#b9b6aa',6);};
{const on=b=>b==='tsuchi';
 const _s0=uaS0;uaS0=function(P,b,l,w,col,lv){if(!on(b))return _s0.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI,K=IAC;
   // 鉄の骨組み：両わきに機械が詰まり、下に油圧と管
   const A=iaHull(E,[[-.14*w,iaO(w*.26,w*.16,w*.16,w*.3,-w*.3,w*.32,-w*.42,w*.2)],[.12*l,iaO(w*.36,w*.2,w*.24,w*.36,-w*.36,w*.38,-w*.5,w*.24)],[.66*l,iaO(w*.34,w*.18,w*.22,w*.32,-w*.3,w*.34,-w*.42,w*.2)],[l*.97,iaO(w*.24,w*.14,w*.16,w*.25,-w*.2,w*.26,-w*.3,w*.16)]],I.c);A.weld([1,2]);A.riv(w*.8,.3*w,I.hi,(i,k)=>k===1||k<0||k===2,{np:1});
   for(const s of[1,-1]){iaMach(E.side(s,w*.37),-w*.36,w*.1,l*.1,l*.66,701+s,{c:I.c,hi:I.hi,lo:I.lo,dk:I.dk},{q:w,t:.27,h:.13});iaMach(E.side(s,w*.3),-w*.24,w*.1,l*.68,l*.93,703+s,I,{q:w,t:.24,h:.12});
     E.path([[-.08*l,-w*.1,s*w*.4],[.16*l,-w*.5,s*w*.44],[.5*l,-w*.56,s*w*.36],[.9*l,-w*.3,s*w*.32]],w*.04,s>0?'#8a4a2a':K.K,8,5);E.path([[-.04*l,-w*.24,s*w*.36],[.2*l,-w*.62,s*w*.32],[.55*l,-w*.62,s*w*.26],[.92*l,-w*.34,s*w*.22]],w*.03,K.K,7,5);
     iaEye(E.side(s,w*.56),w*.02,l*.115,w*.075,s>0?K.am:K.rd,{c:I.lo});E.cbox(l*.115-w*.1,-w*.08,s>0?w*.3:-w*.57,l*.115+w*.1,w*.12,s>0?w*.57:-w*.3,w*.03,I.lo);}
   E.hyd([.02*l,-w*.62,0],[.88*l,-w*.42,0],w*.1,I.hi);for(const x of[.03,.87])for(const s of[1,-1])E.pl([[l*x-w*.12,-w*.3],[l*x+w*.12,-w*.3],[l*x+w*.09,-w*.7+(x>.5?w*.18:0)],[l*x-w*.09,-w*.7+(x>.5?w*.18:0)]],s*w*.13-w*.025,s*w*.13+w*.025,I.lo,w*.04,.004);
   // 甲羅4節：先の節から描き、根元の節が上にかぶさる
   const X=[[-.02,.27,.62,.8],[.25,.5,.8,.86],[.48,.73,.8,.7],[.71,.95,.62,.46]];X.forEach(([a,c,k0,k1],i)=>{tgSh(E,l*a,l*c,w*k0*(i?1:.92),w*k1,C,711+i*7,w,{lo:-.12});
     tgTh(E,[l*(a+(c-a)*.62),w*(k0+k1)/2*1.02,0],[.42,1,0],w*[.55,.8,.95,.7][i],w*.085,C);for(const s of[1,-1]){tgTh(E,[l*(a+(c-a)*.45),w*(k0+k1)/2*.66,s*w*(k0+k1)/2*.62],[.34,.8,s*.62],w*[.34,.42,.4,.34][i],w*.055,C);tgTh(E,[l*(a+(c-a)*.6),w*.06,s*w*(k0+k1)/2*.8],[.4,.05,s],w*[.3,.36,.34,.28][i],w*.045,C);}});
   iaWear(P,n0,721,{q:w*1.2,k:.6});};
 const _j1=uaJ1;uaJ1=function(P,b,w0,w,col,lv){if(!on(b))return _j1.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   // ひざ：太い軸と、左右の歯車のような円盤。上はとがった兜の甲羅
   E.lathe([0,0,-w*.56],'z',[[0,w*.3],[w*.04,w*.5],[w*.16,w*.54],[w*.18,w*.42],[w*.94,w*.42],[w*.96,w*.54],[w*1.08,w*.5],[w*1.12,w*.3]],i=>i>2&&i<5?I.dk:I.c,26);for(let i=0;i<5;i++)E.lathe([0,0,-w*.3+i*w*.14],'z',[[0,w*.42],[w*.01,w*.47],[w*.05,w*.47],[w*.06,w*.42]],i%2?I.lo:I.hi,20);
   for(const s of[1,-1]){const F=E.side(s,w*.56);F.lathe([0,0,0],'x',[[0,w*.36],[w*.05,w*.36],[w*.07,w*.24],[w*.12,w*.22],[w*.13,w*.12],[w*.17,w*.1]],i=>i<2?C.c:i<4?I.hi:'#b9b6aa',20);iaRiv(F,[...Array(12)].map((_,i)=>[Math.sin(i*.5236)*w*.43,Math.cos(i*.5236)*w*.43]),0,w*.032,'#aab0b0');iaRiv(F,[...Array(6)].map((_,i)=>[Math.sin(i*1.047)*w*.3,Math.cos(i*1.047)*w*.3]),w*.05,w*.026,C.tp);}
   const H=iaHull(E,[[-w*.62,iaO(w*.5,w*.12,w*.4,w*.32,w*.26,w*.42,w*.2,w*.34)],[-w*.3,iaO(w*.86,w*.14,w*.7,w*.42,w*.36,w*.54,w*.26,w*.44)],[w*.16,iaO(w*.88,w*.12,w*.7,w*.42,w*.32,w*.54,w*.22,w*.44)],[w*.6,iaO(w*.56,w*.08,w*.42,w*.3,w*.16,w*.4,w*.1,w*.3)]],C.c);H.weld([1,2],C.lo);H.riv(w*1.3,.2*w,C.hi);
   tgTh(E,[-w*.04,w*.84,0],[.1,1,0],w*1.35,w*.15,C);for(const s of[1,-1]){tgTh(E,[w*.02,w*.66,s*w*.38],[.12,1,s*.5],w*.8,w*.095,C);tgTh(E,[w*.32,w*.52,s*w*.32],[.8,.8,s*.4],w*.5,w*.07,C);}iaWear(P,n0,731,{q:w*1.2,k:.6});};
 const _s1=uaS1;uaS1=function(P,b,l,w,col,lv,T,d){if(!on(b))return _s1.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI,K=IAC,W=t=>w*(1.06-.7*Math.pow(t,.8));
   // 骨組み：先へ細くなる鉄の桁。両わきに機械、下に長い油圧2段
   const sec=(t,k)=>{const g=W(t)*k;return[l*t,iaO(g*.4,g*.2,g*.26,g*.36,-g*.3,g*.38,-g*.44,g*.22)];},A=iaHull(E,[sec(.0,.7),sec(.07,1),sec(.36,1),sec(.68,1),sec(.97,.95)],I.c);A.weld([1,2,3]);A.riv(w*.8,.3*w,I.hi,(i,k)=>k===1||k<0||k===2,{np:1});
   for(const s of[1,-1]){[[.07,.35],[.37,.66],[.69,.93]].forEach(([a,c],i)=>{const g=W((a+c)/2);iaMach(E.side(s,W(a)*.37),-g*.28,g*.12,l*a,l*c,741+i*2+s,I,{q:w,t:.26,h:.12});});
     E.path([[.02*l,-w*.36,s*w*.34],[.2*l,-w*.52,s*w*.3],[.5*l,-w*.46,s*w*.26],[.8*l,-w*.36,s*w*.2],[.96*l,-w*.2,s*w*.2]],w*.034,s>0?K.K:'#8a4a2a',7,5);}
   E.hyd([.07*l,-w*.58,0],[.46*l,-w*.46,0],w*.095,I.hi);E.hyd([.52*l,-w*.44,0],[.92*l,-w*.32,0],w*.07,I.hi);for(const [x,y] of[[.07,.58],[.46,.46],[.52,.44],[.92,.32]])for(const s of[1,-1])E.pl([[l*x-w*.1,-w*.2],[l*x+w*.1,-w*.2],[l*x+w*.07,-w*(y+.09)],[l*x-w*.07,-w*(y+.09)]],s*w*.11-w*.02,s*w*.11+w*.02,I.lo,w*.03,.003);
   // ひざ下の太い節（手根節）と、すねの甲羅5節
   tgSh(E,l*.05,l*.2,w*.8,w*.84,C,751,w,{lo:-.2});for(const s of[1,-1]){tgTh(E,[l*.13,w*.5,s*w*.5],[.4,.8,s*.6],w*.5,w*.07,C);tgTh(E,[l*.15,-w*.02,s*w*.66],[.5,-.1,s],w*.4,w*.055,C);}tgTh(E,[l*.14,w*.84,0],[.45,1,0],w*.85,w*.1,C);
   const n=5;for(let i=0;i<n;i++){const a=.2+i*.146,c=a+.156,k0=W(a)*.78,k1=W(c)*.8;tgSh(E,l*a,l*c,k0,k1,C,761+i*7,w,{lo:-.1});tgTh(E,[l*(a+.09),(k0+k1)/2*1.03,0],[.55,1,0],w*(.7-.07*i),w*(.08-.006*i),C);
     for(const s of[1,-1]){const m=(k0+k1)/2;tgTh(E,[l*(a+.05),m*.66,s*m*.6],[.5,.8,s*.6],w*(.36-.03*i),w*.048,C);tgTh(E,[l*(a+.1),m*.1,s*m*.8],[.6,-.1,s],w*(.32-.03*i),w*.04,C);}}
   for(const s of[1,-1]){const g=E.side(s,w*.5);E.cbox(l*.225-w*.1,-w*.16,s>0?w*.3:-w*.52,l*.225+w*.1,w*.04,s>0?w*.52:-w*.3,w*.03,I.lo);iaEye(E.side(s,w*.52),-w*.06,l*.225,w*.06,K.am,{c:I.lo});}
   iaWear(P,n0,781,{q:w*1.2,k:.6,up:[-1,0,0]});};
 const _j2=uaJ2;uaJ2=function(P,b,w,col){if(!on(b))return _j2.apply(this,arguments);const E=tgE(P),C=tgC(col),I=TGI;E.lathe([0,0,-w*.5],'z',[[0,w*.24],[w*.04,w*.4],[w*.16,w*.42],[w*.18,w*.32],[w*.82,w*.32],[w*.84,w*.42],[w*.96,w*.4],[w,w*.24]],i=>i>2&&i<5?I.dk:C.lo,20);for(const s of[1,-1]){const F=E.side(s,w*.5);F.nut(0,0,0,w*.15,'#aab0b0');iaRiv(F,[...Array(8)].map((_,i)=>[Math.sin(i*.785)*w*.31,Math.cos(i*.785)*w*.31]),0,w*.03,'#aab0b0');}};
 const _s2=uaS2;uaS2=function(P,b,l,w,col){if(!on(b))return _s2.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   // 足首：太いばねと軸を、甲羅の輪がかこむ
   E.lathe([-.05*l,0,0],'x',[[0,w*.22],[l*1.1,w*.22]],I.hi,14);{const Q=[];for(let i=0;i<=40;i++){const a=i*.78;Q.push([l*(.1+.74*i/40),Math.sin(a)*w*.31,Math.cos(a)*w*.31]);}wmTb(E,Q,()=>w*.045,'#a9762c',5);}
   tgSh(E,-l*.02,l*.42,w*.56,w*.62,C,791,w,{lo:-.3});E.lathe([l*.78,0,0],'x',[[0,w*.3],[l*.04,w*.46],[l*.2,w*.5],[l*.26,w*.4]],i=>i===1?C.c:C.tp,16);for(const s of[1,-1]){E.tube([l*.05,-w*.3,s*w*.26],[l*.86,-w*.3,s*w*.26],w*.05,I.c,8);tgTh(E,[l*.26,w*.1,s*w*.48],[.5,.1,s],w*.4,w*.06,C);}tgTh(E,[l*.24,w*.6,0],[.5,1,0],w*.6,w*.085,C);iaWear(P,n0,797,{q:w*1.2,k:.6,up:[-1,0,0]});};
 // 足：甲羅の首輪から、鋼の長い爪が1本、まわりに踏んばる爪が4本
 const _f=uaFoot;uaFoot=function(P,b,q,fh,col){if(!on(b))return _f.apply(this,arguments);const n0=P.length,E=tgE(P),C=tgC(col),I=TGI;
   E.lathe([0,-fh*.34,0],'y',[[0,q*.3],[fh*.06,q*.5],[fh*.2,q*.56],[fh*.34,q*.5],[fh*.44,q*.36],[fh*.6,q*.3]],i=>i===2?C.hi:i<4?C.c:I.lo,10);iaRiv(E.sub(p=>[p[2],p[1],p[0]]),[],0,.01,C.hi);for(let i=0;i<8;i++){const a=i*.785;E.tube([Math.cos(a)*q*.5,-fh*.12,Math.sin(a)*q*.5],[Math.cos(a)*q*.6,-fh*.12,Math.sin(a)*q*.6],q*.045,'#aab0b0',6);}
   const cl=(A,r)=>{const D=wmCv(A,4),n=D.length;wmTb(E,D,i=>r*[1,1.14,1.1][Math.min(i,2)]*Math.pow(1-i/(n-1),.55)+.004,i=>i<n*.34?C.c:i<n*.5?C.tp:i%2?'#8b8f8d':'#a5a8a3',10);const m=D[Math.round(n*.42)],k=D[Math.round(n*.42)+1];wmTb(E,[m,k],()=>r*.92,I.lo,10);};
   cl([[0,-fh*.1,0],[q*.03,-fh*.45,0],[q*.05,-fh*.78,0],[0,-fh,0]],q*.32);for(let i=0;i<4;i++){const a=.785+i*1.571,c=Math.cos(a)*q,s=Math.sin(a)*q;cl([[c*.32,-fh*.12,s*.32],[c*.8,-fh*.2,s*.8],[c*1.12,-fh*.55,s*1.12],[c*1.16,-fh*.99,s*1.16]],q*.17);E.tube([c*.2,-fh*.5,s*.2],[c*.86,-fh*.3,s*.86],q*.05,I.hi,8);}iaWear(P,n0,799,{q:q*.9});};
 // 車体の横に付ける受け：青い軸の代わりに、根元の甲羅
 const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._ts)return M;const G=legGeom();if(!on(G.T.ua))return M;M._ts=1;if(G.under)return M;const f=G.f,o=-G.out,P=[],K=T8K(0,0,0,P,1,0,0,0),C=tgC(G.T.col),D=K.fc([0,0,o+.2*f],[1,0,0],[0,1,0],[0,0,1]);
   D.poly(D.ci(0,0,.66*f,10),-.26*f,.03*f,C.lo,null,.92);D.poly(D.ci(0,0,.5*f,16),.03*f,.16*f,C.c,null,.84);for(let q=0;q<8;q++)D.bolt(Math.cos(q*.785+.2)*.57*f,Math.sin(q*.785+.2)*.57*f,.03*f,.04*f);K.cy([0,0,o+.3*f],[0,0,.24*f],.27*f,TGI.dk,16);
   if(M.mount&&M.mount.tri)freeMesh(M.mount);M.mount=fillMesh(mkMesh(),P,{});return M;};}

