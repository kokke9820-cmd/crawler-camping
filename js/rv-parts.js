/* ==== 箱形RVの部品：顔・裾・屋根のふち（もとは 2026-12-20 に実在の6輪RVのページから作った物。
   作者の指示 2026-12-24「その2種の車を作った時に使った新規のパーツ群をもっと今のゲームの作風に合うようにデザインを変えて」で、形を全部作り直した） ====
   方向は 決まり/STYLE.md の「継ぎはぎと後付け」「乾き・砂・錆・埃」：市販車のなめらかな面をやめ、拾った板をボルトと溶接で継ぎ、むき出しの機械・布・縄・燃料の缶を後付けする。
   部品の名前（rv_face・t＝'rv'）、長さ、タイヤの所を抜く仕組み、塗装、自由に動かすのは前と同じ。描く道具は ends-kit.js の enKit（x＝外へ、y＝高さ、z＝横） */
Object.assign(BONK,{rv_face:['鉄の箱の顔（守りの格子と放熱器）',1,2.65,10]});
Object.assign(BONSN,{rv_face:'鉄の箱の顔<small>バンパーなし</small>'});
BONSVG.rv_face='M2 30V4h24v4l-4 2 6 8v12z M20 20h8 M20 25h8';
const isRVF=k=>k==='rv_face';
/* ---- 継ぎはぎの道具（rv-truck.js も使う） ----
   車体の色の所は塗装が着く。RVC の色（錆・布・木・ほかの車から外した板）は塗り替えない印 rvf を付ける */
const RVC={RU:'#4c4843',RU2:'#58534c',OX:'#6c4a42',BL:'#4f6470',GN:'#5a644c',YE:'#a08645',CV:'#9c8c6a',CV2:'#7f7455',RP:'#b39c6c',WD:'#80633f',WD2:'#6a5136',IR:'#5c5b57',IR2:'#3b3a36',PL:'#8b887c',DK:'#1f1f1d',CU:'#8a6c50'};
{const _p=paintApply;paintApply=function(P,v,o){return _p(P&&P.some&&P.some(p=>p&&p.rvf)?P.filter(p=>!(p&&p.rvf)):P,v,o);};}
const rvFix=(K,f)=>{const P=K.P,n=P.length;f(K);for(let i=n;i<P.length;i++)P[i].rvf=1;};
const rvH=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
const rvAt=(K,x,y,z)=>K.sub(p=>[p[0]+(x||0),p[1]+(y||0),p[2]+(z||0)]);
// 塗りのはげ：小さく、下地の鉄が見えるだけ（作者の指示 2026-12-24「錆色を減らして。ありあわせ感が出すぎ」）
const rvChip=(F,y,z,s,q)=>rvFix(F,()=>{s*=.62;for(const [k,x,c] of[[1,.004,RVC.IR]]){const A=[];for(let i=0;i<7;i++){const t=i/7*TAU,r=s*k*(.55+.6*rvH(i+q,q*1.7+3));A.push([x,y+Math.sin(t)*r*.8,z+Math.cos(t)*r*1.25]);}F.P.push(partOf([polyFace(A.map(F.T),c,F.T([-.2,y,z]))]));}});
// ボルト留めの板。角のはげと雨だれは、ごく一部の板にだけ付ける。o.fix＝前は別の車の板の色だった所（今は車体の色の濃淡にそろえる。o.ac があるときだけ色を残す）
const rvPl=(K,y0,y1,z0,z1,x,t,c,o)=>{o=o||{};if(o.fix&&!o.ac){const e=enCol();c=c===RVC.PL||c===RVC.BL?e.L:c===RVC.OX||c===RVC.RU2?e.D:e.M;o=Object.assign({},o,{fix:0,w:0});}const F=rvAt(K,x),e=o.e||.045,H=y1-y0,V=z1-z0;if(H<.03||V<.03)return F;const d=()=>F.panel(y0,y1,z0,z1,t,c,Math.min(.01,t*.5),o.k==null?.025:o.k);if(o.fix)rvFix(F,d);else d();
  if(o.b!==0&&H>.12&&V>.12)F.bolts(y0+e,y1-e,z0+e,z1-e,t,o.st||.26,o.br||.015,RVC.IR);const S=rvAt(F,t),q=Math.abs(y0*3.1+z0*7.7+z1*1.3+x*5)+(o.q||0);
  if(o.w)rvFix(F,()=>F.weld([[.004,y0,z0],[.004,y1,z0],[.004,y1,z1],[.004,y0,z1],[.004,y0,z0]],RVC.IR));
  if(o.wear!==0&&H>.16&&V>.16){const m=Math.min(.09,H*.2,V*.2);for(const [i,yy,zz] of[[0,y0+m*.8,z0+m],[1,y1-m*.8,z1-m],[2,y0+m*.8,z1-m*1.4],[3,y1-m,z0+V*.4]])if(rvH(q,i)>.86)rvChip(S,yy,zz,m*(.55+.45*rvH(i,q)),q+i);
    rvFix(S,()=>{const n=Math.ceil(V/.5);for(let i=0;i<n;i++)if(rvH(q+4,i)>2)S.rust(y1-e-.015,z0+e+(V-2*e)*rvH(i+1,q),Math.min(H*.6,.1+.3*rvH(q,i+7)),.012+.012*rvH(i,q+9));});}
  return F;};
// 燃料の缶：×の筋・取っ手・口
const rvCan=(K,x,y,z,c,k)=>rvFix(K,()=>{k=k||1;const F=rvAt(K,x,y,z),w=.15*k,h=.42*k,d=.15*k;F.cbox(0,0,-w,d,h,w,.03*k,c);const a=shadeHex(c,.78);for(const s of[-1,1])F.tube([d+.002,.06*k,-w*.7*s],[d+.002,h-.08*k,w*.7*s],.012*k,a,5);F.path([[d*.5,h-.01,-w*.7],[d*.5,h+.05*k,-w*.55],[d*.5,h+.05*k,w*.2],[d*.5,h-.01,w*.35]],.013*k,a,6,2);F.tube([d*.5,h-.01,w*.68],[d*.5,h+.045*k,w*.68],.03*k,RVC.IR2,8);});
// 横に寝かせたたる・燃料の筒：筋・帯の金具・口
const rvDrum=(K,x,y,z0,z1,r,c,st)=>rvFix(K,()=>{const L=z1-z0;K.tube([x,y,z0],[x,y,z1],r,c,18);for(const q of[.02,.98])K.tube([x,y,z0+L*q-.018],[x,y,z0+L*q+.018],r*1.035,shadeHex(c,.8),18);for(const q of[.34,.66])K.tube([x,y,z0+L*q-.014],[x,y,z0+L*q+.014],r*1.03,shadeHex(c,.9),18);
  for(const q of st||[.18,.82]){const z=z0+L*q;K.tube([x,y,z-.028],[x,y,z+.028],r*1.055,RVC.IR2,18);K.cbox(x+r*.98,y-.05,z-.034,x+r*1.05+.03,y+.03,z+.034,.006,RVC.IR);}
  K.tube([x,y+r*.98,z0+L*.5],[x,y+r+.05,z0+L*.5],.045,RVC.IR2,10);for(const z of[z0-.012,z1+.012])K.tube([x,y+r*.45,z-.01],[x,y+r*.45,z+.01],.03,RVC.IR,8);});
// 巻いた布：少しうねる筒と、縄2〜4本
const rvRoll=(K,x,y,z0,z1,r,c)=>rvFix(K,()=>{const n=10,A=[];for(let i=0;i<=n;i++)A.push([x,y+Math.sin(i*2.1)*r*.05,z0+(z1-z0)*i/n]);K.loftW(A.map(K.T),t=>r*(1+.05*Math.sin(t*31)-.1*Math.pow(Math.abs(t*2-1),8)),c,12);for(const z of[z0-.004,z1+.004]){K.tube([x,y,z-.006],[x,y,z+.006],r*.66,shadeHex(c,.72),12);K.tube([x,y,z-.009],[x,y,z+.009],r*.3,shadeHex(c,.95),10);}
  const m=Math.max(2,Math.round((z1-z0)/.5));for(let i=0;i<m;i++){const z=z0+(z1-z0)*(i+.5)/m;for(const d of[-.018,.018])K.tube([x,y,z+d-.011],[x,y,z+d+.011],r*1.07,RVC.RP,12);K.tube([x+r*.75,y-r*.75,z],[x+r*.9,y-r*1.35,z+.02],.009,RVC.RP,5);}});
// 縄の束
const rvCoil=(K,x,y,z,r)=>rvFix(K,()=>{const A=[];for(let i=0;i<=44;i++){const t=i/11*TAU,q=r*(1+.07*Math.sin(i*1.9));A.push([x+.02+.03*(i/44)+.008*Math.sin(i*2.3),y+Math.sin(t)*q*1.15,z+Math.cos(t)*q]);}K.loftW(A.map(K.T),.019,RVC.RP,5);K.tube([x,y+r*1.1,z],[x+.09,y+r*1.12,z],.02,RVC.IR,7);K.tube([x+.04,y+r*1.15,z-.035],[x+.04,y+r*1.15,z+.035],.045,shadeHex(RVC.RP,.8),8);});
// 立てた高圧の瓶
const rvGas=(K,x,z,y0,y1,r,c)=>rvFix(K,()=>{K.tube([x,y0,z],[x,y1-r*.6,z],r,c,14);K.tube([x,y1-r*.65,z],[x,y1-r*.1,z],r*.8,c,14);K.tube([x,y1-r*.15,z],[x,y1+.02,z],r*.5,shadeHex(c,.8),12);K.tube([x,y1,z],[x,y1+.07,z],.02,RVC.CU,7);K.tube([x,y1+.05,z-.035],[x,y1+.05,z+.035],.014,RVC.CU,6);});
// 木の箱：すき間のある板・角の鉄
const rvCrate=(K,x0,x1,y0,y1,z0,z1)=>rvFix(K,()=>{K.cbox(x0,y0,z0,x1-.02,y1-.02,z1,.005,shadeHex(RVC.WD2,.7));const n=Math.max(2,Math.round((y1-y0)/.12)),F=rvAt(K,x1-.022),T=K.sub(p=>[p[1],y1-.022+p[0],p[2]]);for(let i=0;i<n;i++)F.panel(y0+(y1-y0)*i/n+.006,y0+(y1-y0)*(i+1)/n-.006,z0,z1,.022,shadeHex(i%2?RVC.WD:RVC.WD2,.9+.25*rvH(i,z0)),.005,.004);const m=Math.max(1,Math.round((x1-x0)/.14));for(let i=0;i<m;i++)T.panel(x0+(x1-x0)*i/m+.005,x0+(x1-x0)*(i+1)/m-.005,z0,z1,.022,shadeHex(i%2?RVC.WD2:RVC.WD,1.02),.005,.004);
  for(const z of[z0+.05,z1-.05])F.panel(y0,y1,z-.025,z+.025,.03,RVC.IR,.005,.004);F.handle((y0+y1)/2+.02,(z0+z1)/2,Math.min(.16,(z1-z0)*.4),.024);});
// 窓：溶接した鉄の枠・ガラス・（あれば）鉄の棒・ひび止めの帯
const rvWin=(K,y0,y1,z0,z1,o)=>{o=o||{};const f=o.f||.05,F=K,c=o.c;const fr=()=>{F.panel(y1,y1+f,z0-f,z1+f,.075,c||RVC.IR,.012,.01);F.panel(y0-f,y0,z0-f,z1+f,.085,c||RVC.IR,.012,.01);for(const [a,b] of[[z0-f,z0],[z1,z1+f]])F.panel(y0,y1,a,b,.07,c||RVC.IR,.012,.006);F.bolts(y0-f/2,y1+f/2,z0-f/2,z1+f/2,.072,.24,.013,RVC.PL);};if(c)fr();else rvFix(F,fr);rvAt(F,.004).win(y0+.012,y1-.012,z0+.012,z1-.012,{f:.012,k:.02});
  if(o.bar)rvFix(F,()=>{const n=Math.max(1,Math.round((z1-z0)/.2));for(let i=1;i<=n;i++){const z=z0+(z1-z0)*i/(n+1);F.tube([.1,y0-f*.8,z],[.1,y1+f*.8,z],.011,RVC.RU2,6);}for(const y of[.32,.7])F.tube([.112,y0+(y1-y0)*y,z0-f*.7],[.112,y0+(y1-y0)*y,z1+f*.7],.011,RVC.RU,6);});
  if(o.tape)rvFix(F,()=>{const a=[y0+.05,z0+(z1-z0)*.25],b=[y1-.12,z0+(z1-z0)*.62];for(const [p,q] of[[a,b],[[a[0]+.2,b[1]],[a[0]+.12,z1-.06]]]){const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),n=[-d[1]/l*.022,d[0]/l*.022],V=[[p[0]+n[0],p[1]+n[1]],[p[0]-n[0],p[1]-n[1]],[q[0]-n[0],q[1]-n[1]],[q[0]+n[0],q[1]+n[1]]].map(v=>F.T([.048,...v]));F.P.push(partOf([polyFace(V,RVC.CV,F.T([-.3,...p]))]));}});};
// 鉄の雨戸：斜めの羽板・蝶番・取っ手
const rvLouv=(K,y0,y1,z0,z1,x,c,n)=>{const F=rvAt(K,x);F.panel(y0,y1,z0,z1,.03,c,.008,.015);const m=n||Math.max(2,Math.round((y1-y0)/.09)),h=(y1-y0-.08)/m;for(let i=0;i<m;i++){const y=y0+.04+h*i;F.rings([z0+.05,z1-.05].map(z=>[[.028,y+h*.95,z],[.034,y+h*.98,z],[.075,y+h*.3,z],[.072,y+h*.2,z],[.028,y+h*.4,z]]),shadeHex(c,.86+.2*rvH(i,z0)));}rvFix(F,()=>{for(const z of[z0+.025,z1-.025])for(const y of[y0+.03,y1-.03])F.nut(y,z,.03,.013,RVC.PL);});rvChip(rvAt(F,.03),y0+.04,z1-.1,.05,z0*3+y0);};
// 溶接した鉄筋の踏み段
const rvStep=(K,x,y0,y1,z0,z1,n)=>rvFix(K,()=>{for(const z of[z0,z1])K.tube([x,y0,z],[x-.02,y1,z],.02,RVC.IR2,7);for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.02)/n;K.tube([x,y,z0-.02],[x,y,z1+.02],.02,RVC.RU2,7);K.cbox(x-.16,y-.012,z0,x+.0,y+.012,z1,.005,i%2?RVC.IR:RVC.WD);}});
// 太い鉄の梁（I形）：上下の板・奥まった腹・立てた補強・ボルト
const rvBeam=(K,y0,y1,z0,z1,x0,x1,c)=>{const d=x1-x0,t=Math.min(.05,(y1-y0)*.14);K.cbox(x0,y0,z0,x1,y0+t,z1,.01,c);K.cbox(x0,y1-t,z0,x1,y1,z1,.01,c);K.cbox(x0,y0+t*.5,z0+.01,x1-d*.42,y1-t*.5,z1-.01,.004,shadeHex(c,.78));const n=Math.max(2,Math.round((z1-z0)/.55));for(let i=0;i<=n;i++){const z=z0+.02+(z1-z0-.04)*i/n;K.cbox(x0+d*.3,y0+t,z-.014,x1-.02,y1-t,z+.014,.004,c);}const U=K.up(y1);rvFix(U,()=>U.rowZ(x1-.05,z0+.08,z1-.08,0,.3,.014,RVC.PL));};

function rvFace(out,x,z0,z1,cl){const L=bonLen(),w=Math.max(.6,(z1-z0)/2-.04),zc=(z0+z1)/2,yb=Math.max(cl-FY,-.95)+.02,R=RVC,K=enKit(out,p=>[x+p[0],FY+p[1],zc+p[2]]),c=enCol(),ss=[-1,1],N=L,m=Math.min(.2,w*.22);
  // 胴：角を大きく落とした鉄の箱。窓の所は奥へ下がり、額が前へ出る
  const O=[[-.3,2.62],[-.3,yb],[N-.16,yb],[N,yb+.22],[N,.7],[N-.08,.84],[N-.24,2.06],[N-.2,2.2],[N-.42,2.62]],I=O.map(([a,y])=>[a>0?a-.2:a,y]);K.loftZ([[-w,I],[-w+m,O],[w-m,O],[w,I]],k=>k===5?c.D:k===7||k===6?c.L:c.M);
  const W=w-m-.01,F=rvAt(K,N),U=K.face(N-.08,.84,N-.24,2.06),h=U.L;
  // 前窓：枠を溶接して割った窓。端の1枚は羽板の雨戸、1枚は鉄筋の格子
  U.panel(-.02,h+.02,-W-.02,W+.02,.035,c.D,.012,.03);{const V=rvAt(U,.03),n=Math.max(1,Math.round(W*2/.95));V.cells(-W,W,W*2/n,(l,r,i)=>{const a=l+.075,b=r-.075;rvWin(V,.12,h-.14,a,b,{bar:n>1&&(i===0||i===n-1),c:c.M});if(false){rvLouv(V,h*.42,h-.08,a-.03,b+.03,.085,c.L);rvFix(V,()=>{for(const z of[a+.08,b-.08])V.tube([.1,h-.07,z-.05],[.1,h-.07,z+.05],.022,R.IR,8);V.path([[.12,h*.42,b-.1],[.2,h*.35,b-.1],[.1,h*.22,b-.1]],.011,R.IR,5,3);});}
      if(i<n-1||n===1)rvAt(V,.06).wiper(.1,(l+r)/2+(i%2?.12:-.12),h*.5,i%2?-.5:.5);});}
  // 額：色の違う3枚の板を継いだひさしと、支えの棒
  {const n=Math.max(2,Math.round(w*2/1.1)),C=[c.L,c.L,c.L,c.L],vis=(a,b,cc)=>K.prof([[N-.5,2.5],[N-.26,2.2],[N+.2,2.02,.02],[N+.23,2.06,.02],[N-.16,2.3,.03],[N-.46,2.6]],a,b,cc,.02,.012);for(let i=0;i<n;i++){const a=-w-.03+(w*2+.06)*i/n,b=a+(w*2+.06)/n-.012,f=0;if(f)rvFix(K,()=>vis(a,b,C[i%4]));else vis(a,b,C[i%4]);const T=K.face(N+.22,2.07,N-.16,2.31);rvFix(T,()=>{T.rowZ(.06,a+.07,b-.07,0,.22,.014,f?R.IR:R.PL);});rvChip(T,.2,a+(b-a)*(.3+.4*rvH(i,2)),.07,i+2);}
    rvFix(K,()=>{for(const s of ss){K.tube([N-.1,1.66,s*(W+.05)],[N+.17,2.05,s*(W+.05)],.018,R.RU2,7);}K.weld([[N-.13,2.31,-w+.1],[N-.13,2.31,w-.1]],R.IR);});}
  // 屋根の前：縄でくくった布の巻き・大きさの違う灯り・警笛
  {const y=2.66,rx=N-.62;rvFix(K,()=>{for(const z of[-w*.78,-w*.1,w*.42,w*.86]){K.cbox(rx-.05,y-.05,z-.03,rx+.05,y+.06,z+.03,.008,R.IR2);}K.tube([rx,y+.07,-w*.86],[rx,y+.07,w*.92],.026,R.IR,8);});rvRoll(K,rx-.02,y+.22,-w*.82,w*.12,.135,R.CV);
    const G=rvAt(K,rx+.03);for(const [q,r] of w>1?[[.36,.115],[.58,.085]]:[[.45,.09]]){G.lampR(y+.22,w*q,r,.09);rvFix(G,()=>G.tube([-.03,y+.07,w*q],[-.03,y+.17,w*q],.018,R.IR2,6));}
    rvFix(K,()=>{const z=w*.82;K.tube([rx-.2,y+.14,z],[rx+.08,y+.14,z],.022,R.CU,8);K.tube([rx+.06,y+.14,z],[rx+.16,y+.14,z],.05,R.CU,12);K.tube([rx+.15,y+.14,z],[rx+.2,y+.14,z],.078,R.CU,14);K.cbox(rx-.22,y-.02,z-.03,rx-.14,y+.14,z+.03,.006,R.IR2);});}
  // 腹：左寄りにむき出しの放熱器、右は別の車から外した青い板
  const g=W*.98,sp=g*.3;rvFix(F,()=>{F.panel(-.02,.66,-g,sp-.04,.035,R.IR2,.012,.02);const a=-g+.1,b=sp-.14;F.panel(.06,.58,a,b,.042,'#121211',.002,.01);const n=Math.max(6,Math.round((b-a)/.055));for(let i=0;i<n;i++){const z=a+(b-a)*(i+.5)/n;F.panel(.08,.56,z-.008,z+.008,.06,R.IR,.003,.002);}for(const y of[.2,.34,.48])F.tube([.062,y,a],[.062,y,b],.012,R.IR2,6);F.bolts(.02,.62,-g+.045,sp-.085,.035,.22,.016,R.PL);
    // 守りの曲げ管（1本は曲がっている）
    const q=Math.max(2,Math.round((b-a)/.24));for(let i=0;i<=q;i++){const z=a+(b-a)*i/q,k=0;F.path([[.03,.0,z],[.17,.05,z+k*.4],[.18-k,.32,z+k],[.17,.58,z+k*.3],[.03,.64,z]],.02,i===1?R.RU2:R.IR,7,4);}F.tube([.185,.44,a-.05],[.185,.44,b+.05],.018,R.RU,7);});
  rvPl(F,.0,.36,sp,g,.0,.045,R.BL,{fix:1,w:1,q:2});rvPl(F,.34,.67,sp+.05,g,.02,.04,c.L,{q:5});if(g-sp>.5)rvFix(F,()=>{const S=rvAt(F,.045);S.stripe(.04,.12,sp+.08,g-.12,Math.max(3,Math.round((g-sp-.2)/.16)),0,.008);S.tube([0,.24,sp+.2],[.05,.24,sp+.2],.065,R.IR2,12);S.tube([.05,.24,sp+.2],[.075,.24,sp+.2],.05,R.RU2,10);});
  for(const s of ss){const S=K.wall(N,s*(w-m),N-.2,s*w);S.panel&&S.panel(.02,.66,.03,S.L-.03,.03,s>0?c.D:c.L,.01,.01);rvFix(S,()=>S.nut(.58,S.L/2,.03,.018,R.PL));}
  // 前照灯：左は箱に入れた2つ玉、右は大きな1つ玉。どちらも守りの格子つき
  {const y=-.28,zl=-w*.7,zr=w*.72,r=Math.min(.1,w*.1);const r2=Math.min(.17,w*.15);rvFix(F,()=>{F.panel(y-.22,y+.22,zl-.22,zl+.24,.05,R.IR2,.015,.04);F.bolts(y-.17,y+.17,zl-.17,zl+.19,.05,.3,.016,R.PL);});rvAt(F,.04).lampR(y,zl,r2,.12,0,R.IR);rvFix(F,()=>{for(const q of[-.5,.5])F.path([[.04,y-r2*1.2,zl+q*r2],[.24,y-r2*.8,zl+q*r2],[.24,y+r2*.8,zl+q*r2],[.04,y+r2*1.2,zl+q*r2]],.012,R.IR,6,3);F.tube([.225,y,zl-r2*1.1],[.225,y,zl+r2*1.1],.012,R.IR,6);});rvFix(F,()=>{F.panel(y-.22,y+.22,zr-.24,zr+.22,.05,R.IR2,.015,.04);F.bolts(y-.17,y+.17,zr-.19,zr+.17,.05,.3,.016,R.PL);});rvAt(F,.04).lampR(y,zr,r2,.12,0,R.IR);rvFix(F,()=>{for(const q of[-.5,.5])F.path([[.04,y-r2*1.2,zr+q*r2],[.24,y-r2*.8,zr+q*r2],[.24,y+r2*.8,zr+q*r2],[.04,y+r2*1.2,zr+q*r2]],.012,R.IR,6,3);F.tube([.225,y,zr-r2*1.1],[.225,y,zr+r2*1.1],.012,R.IR,6);
      // 灯りの線と、放熱器の太いゴム管
      F.path([[.03,y+.1,zr-.22],[.09,-.12,zr-.34],[.08,-.05,sp+.1],[.03,.02,sp+.04]],.014,R.DK,6,4);F.path([[.05,.1,-g*.2],[.16,-.1,-g*.16],[.15,-.3,-g*.05],[.03,-.42,g*.02]],.042,'#262522',9,5);for(const p of[[.06,.08,-g*.2],[.05,-.4,g*.015]])F.tube([p[0],p[1]-.025,p[2]],[p[0]+.02,p[1]+.02,p[2]],.052,R.PL,10);});
    rvPl(F,-.5,-.08,-w*.36,-w*.08,.0,.03,c.L,{q:8});rvPl(F,-.46,-.1,w*.08,w*.42,.0,.025,R.PL,{fix:1,q:3,w:1});}
  // バンパー：太いI形の梁を2本の腕で支える。巻き上げ機・鎖・けん引の環・縄・ゴムの当て物
  {const y0=-1.1,y1=-.56,xa=N+.04,xb=N+.36;for(const s of ss)rvFix(K,()=>{K.cbox(.02,y0+.1,s*w*.34-.08,xa+.05,y1+.08,s*w*.34+.08,.01,R.IR2);});rvBeam(K,y0,y1,-w*1.0,w*1.0,xa,xb,c.D);const B=rvAt(K,xb-.13),E=rvAt(K,xb-.02),ym=(y0+y1)/2,hw=Math.min(.27,w*.24);B.winch(ym,0,hw,.95);rvAt(K,xb+.02).fairlead(ym,0,hw*.9,.9);rvFix(E,()=>{E.path([[.05,ym,0],[.12,ym-.1,.03],[.13,ym-.26,.02]],.013,R.PL,6,3);rvAt(E,.1).hook(ym-.33,.02,.62,R.OX);});
    for(const s of ss){E.shackle(ym,s*w*.46,.8,R.IR);}
    rvPl(K,y0+.03,y1-.03,-w*.98,-w*.62,xb-.03,.045,c.L,{q:1});rvFix(E,()=>rvAt(E,.045).stripe(y0+.12,y0+.24,-w*.95,-w*.65,5,0,.006));
    rvFix(K,()=>{const n=4;for(let i=0;i<n;i++){const a=w*.62+w*.37*i/n;K.cbox(xb-.04,y0+.02,a+.008,xb+.1,y1-.02,a+w*.37/n-.008,.035,i%2?'#232320':'#1c1c1a');}K.tube([xb+.08,ym+.12,w*.6],[xb+.08,ym+.12,w*1.0],.014,R.RU2,6);
      K.chain([[xb+.03,y1-.02,-w*.56],[xb+.07,y1-.2,-w*.38],[xb+.07,y1-.21,-w*.32],[xb+.03,y1-.02,-w*.18]],1.1,R.IR);});rvCoil(K,xb+.02,ym-.02,w*.32,.13);
    // 梁の上の足場の板
    rvFix(K,()=>{for(let i=0;i<2;i++)K.cbox(N+.0+i*.15,y1,-w*.94,N+.14+i*.15,y1+.03,w*.94,.006,i?R.WD:R.WD2);});}
  // 横：継いだ板・三角の窓・踏み段・向きの違う鏡・吸い込みの管
  for(const s of ss){const S=K.side(s,w),e=N-.24,q=s>0?1:0;rvPl(S,yb+.32,.16,-.1,e,0,.03,q?c.D:c.L,{q:q+1});rvPl(S,.2,.8,-.1,e-.02,0,.035,q?R.GN:c.M,{fix:q,q:q+4});rvFix(S,()=>{S.handle(.62,.12,.2,.04,0,R.IR);S.weld([[.004,.82,-.12],[.004,.82,e-.04]],R.IR);});
    if(e>.35){const b=Math.max(.3,e-.12);rvWin(S,.98,1.78,-.06,b,{bar:q,f:.045,c:q?0:c.D});}rvPl(S,1.9,2.4,-.12,N-.5,0,.03,c.L,{q:q+7});
    rvStep(S,.1,yb-.42,yb+.36,.06,.5,3);
    // 鏡
    rvFix(K,()=>{const o=s*(w+.34),b=N-.3;K.path([[b-.12,2.12,s*(w-.06)],[b+.06,2.14,s*(w+.18)],[b+.1,2.0,o],[b+.1,1.24,o],[b+.02,1.1,s*(w+.16)],[b-.1,1.08,s*(w-.02)]],.02,R.IR,7,4);if(q){K.cbox(b+.07,1.36,o-.13,b+.14,1.92,o+.13,.03,R.IR2);rvAt(K,b+.066).sub(p=>[-p[0],p[1],p[2]]).panel(1.4,1.88,o-.1,o+.1,.006,'#8fb4c4',.002,.02);}else{K.tube([b+.07,1.7,o],[b+.13,1.7,o],.17,R.IR2,18);K.tube([b+.062,1.7,o],[b+.07,1.7,o],.145,'#8fb4c4',18);K.cbox(b+.07,1.24,o-.1,b+.13,1.44,o+.1,.02,R.GN);rvAt(K,b+.066).sub(p=>[-p[0],p[1],p[2]]).panel(1.27,1.41,o-.08,o+.08,.006,'#8fb4c4',.002,.01);}});
    if(q)rvFix(S,()=>{const z=N-.42;S.path([[.02,.3,z+.05],[.13,.42,z+.02],[.14,.7,z],[.12,1.5,z-.08],[.12,2.34,z-.2]],.055,R.IR,10,4);for(const [y,d] of[[.85,-.01],[1.45,-.075],[2.0,-.15]]){S.tube([.12,y-.02,z+d],[.12,y+.02,z+d],.068,R.RU,10);S.tube([-.01,y,z+d],[.1,y,z+d],.016,R.IR2,6);}S.tube([.12,2.3,z-.2],[.12,2.56,z-.2],.115,R.YE,14);S.tube([.12,2.56,z-.2],[.12,2.62,z-.2],.135,R.IR2,14);for(const y of[2.36,2.43,2.5])S.tube([.12,y-.01,z-.2],[.12,y+.01,z-.2],.121,R.IR2,14);});
    else rvCan(S,.03,-.4,N-.62,R.OX,.86);}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isRVF(b.k))return _b.apply(this,arguments);const n0=base.length,r=rvFace(base,x,z0,z1,cl),v=(CFG.endc||{}).B;enGlass(base,n0);for(const p of base.slice(n0))p.fpK='B';if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isRVF(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}

/* ---- 裾と車体の横で使う道具 ---- */
// 車体の横の面：x＝外へ、y＝高さ、z＝車体の前へ
const rvSideK=(out,s,zc,zf)=>enKit(out,p=>[p[2],p[1],zc+s*(zf+p[0])]);
// タイヤの上の泥よけ：継ぎ板を1枚ずつ少しずらしてボルトで留める。o.o0＝内の端、o.o1＝外の端
const rvFend=(K,a,A,c,o)=>{const n=o.n||5,t0=o.t0,t1=o.t1,r0=a.r,r1=a.r+.05,cs=o.cs||[1,.97,1.03];for(let i=0;i<n;i++){const ta=t0+(t1-t0)*i/n,tb=t0+(t1-t0)*(i+1)/n,off=0,R=[];let hid=false;const m=(ta+tb)/2,mx=a.x+Math.cos(m)*r1,my=a.y+Math.sin(m)*r1;A.forEach(b=>{if(b!==a&&Math.hypot(mx-b.x,my-b.y)<b.r+.02)hid=true;});if(hid||(o.lim&&!o.lim(mx,my)))continue;
    const cc=o.fx&&o.fx[i]?o.fx[i]:null,k=()=>{for(let q=0;q<=4;q++){const t=ta-.012+(tb-ta+.024)*q/4,C=Math.cos(t),S=Math.sin(t);R.push([[r0+off,o.o0],[r0+off,o.o1+off],[r0-.05,o.o1+off+.004],[r0-.05,o.o1+off+.022],[r1+off-.02,o.o1+off+.022],[r1+off,o.o1+off],[r1+off,o.o0]].map(([r,x])=>[x,a.y+S*r,a.x+C*r]));}K.rings(R,cc||shadeHex(CAB,cs[i%cs.length]*(o.k||.92)));};if(cc)rvFix(K,k);else k();
    rvFix(K,()=>{for(const t of[ta+.06,m,tb-.06])K.nut(a.y+Math.sin(t)*(r0-.012),a.x+Math.cos(t)*(r0-.012),o.o1+off+.022,.016,RVC.PL);for(const x of[o.o1-.06]){const t=ta+.05;K.tube([x,a.y+Math.sin(t)*(r1+off-.004),a.x+Math.cos(t)*(r1+off-.004)],[x,a.y+Math.sin(t)*(r1+off+.014),a.x+Math.cos(t)*(r1+off+.014)],.016,RVC.PL,6);}});if(rvH(i,a.x)>.9)rvChip(rvAt(K,o.o1+off+.022),a.y+Math.sin(m+.1)*(r0+.0),a.x+Math.cos(m+.1)*(r0+.0),.035,i+a.x);}};
// 泥よけの垂れ：ゴムの板と当て布
const rvFlap=(K,x,z,y0,y1,w)=>rvFix(K,()=>{K.cbox(x-w,y0,z-.02,x,y1,z+.02,.006,'#201f1d');K.cbox(x-w-.01,y1-.05,z-.03,x+.01,y1+.01,z+.03,.006,RVC.IR);const F=K.sub(p=>[p[2],p[1],z-.02-p[0]]);F.panel(y0+.1,y0+.28,x-w*.75,x-w*.3,.008,RVC.IR,.002,.01);F.bolts(y0+.12,y0+.26,x-w*.72,x-w*.33,.008,1,.01,RVC.PL);});
/* 裾の1区画。何を付けるかは場所ごとに変える：0 波板、1 蝶番の物入れ、2 むき出しの棚（燃料の筒と缶）、3 網で押さえた布の巻き、4 色の違う当て板 */
function rvBay(K,a,b,y0,y1,k,q){const R=RVC,c=enCol(),w=b-a,h=y1-y0;
  if(k===0){const n=Math.max(4,Math.round(w/.1)),A=[],F=rvAt(K,-.01);rvPl(K,y0,y1,a,b,-.02,.02,c.M,{b:0,wear:0});for(let i=0;i<n;i++){const z=a+.02+(w-.04)*i/n,e=(w-.04)/n;F.rings([y0+.03,y1-.03].map(y=>[[.008,y,z],[.045,y,z+e*.22],[.045,y,z+e*.52],[.008,y,z+e*.74]]),shadeHex(CAB,.95+.05*rvH(i,q)));}for(const y of[y0+.07,y1-.09])rvPl(K,y-.035,y+.035,a,b,.03,.018,c.D,{b:0,wear:0});rvFix(K,()=>{for(const y of[y0+.07,y1-.09])K.rowZ(y,a+.06,b-.06,.048,.24,.015,R.PL);const S=rvAt(K,.036);for(let i=0;i<n;i++)if(rvH(i+3,q)>2){const z=a+.02+(w-.04)*(i+.37)/n;S.rust(y1-.12,z,h*(.2+.5*rvH(q,i)),.018);}});rvChip(rvAt(K,.037),y0+.16,a+w*.7,.07,q+2);}
  else if(k===1){rvPl(K,y0,y1,a,b,-.02,.025,c.D,{wear:0,st:.35});rvPl(K,y0+.07,y1-.07,a+.07,b-.07,.0,.05,c.L,{b:0,q});const m=(a+b)/2;rvFix(K,()=>{const F=rvAt(K,.05);for(const z of[a+.07+w*.16,b-.07-w*.16]){F.panel(y1-.34,y1-.05,z-.028,z+.028,.014,R.IR,.004,.02);F.tube([.012,y1-.065,z-.05],[.012,y1-.065,z+.05],.022,R.IR2,8);for(const y of[y1-.3,y1-.2])F.nut(y,z,.014,.013,R.PL);}
      F.panel(y0+.13,y0+.27,m-.035,m+.035,.012,R.IR,.003,.01);F.cbox(.012,y0+.08,m-.04,.055,y0+.16,m+.04,.01,R.YE);F.path([[.034,y0+.15,m-.024],[.034,y0+.215,m-.02],[.034,y0+.215,m+.02],[.034,y0+.15,m+.024]],.009,R.PL,6,3);if(w>.75)F.handle(y0+h*.5,m,.2,.0,0,R.IR);});}
  else if(k===2){rvFix(K,()=>{K.panel(y0,y1,a,b,.01,'#191917',.002,.01,-.3);for(const y of[y0,y1-.05])K.cbox(-.3,y,a,.03,y+.05,b,.006,R.IR);for(const z of[a,b-.05])K.cbox(-.3,y0,z,.03,y1,z+.05,.006,R.IR);});const cans=w>1.0?2:0,e=cans?b-.08-cans*.33:b-.1,r=Math.min(.24,h*.33);rvDrum(K,-.1,y0+.07+r,a+.09,e-.03,r,[R.OX,R.GN,R.BL][Math.abs(q)%3]);for(let i=0;i<cans;i++)rvCan(K,-.12,y0+.05,e+.17+i*.33,i?R.GN:R.OX,Math.min(1,h/.62));
    rvFix(K,()=>{K.path([[-.05,y1-.05,a+.2],[.0,y0+r*2+.12,a+.24],[-.02,y0+r*2+.05,a+.3]],.018,R.DK,6,3);K.tube([.035,y0+h*.42,a],[.035,y0+h*.42,b],.016,R.RU2,7);});}
  else if(k===3){rvFix(K,()=>{K.panel(y0,y1,a,b,.02,shadeHex(R.WD2,.8),.004,.01,-.03);const n=Math.max(2,Math.round(h/.16));for(let i=0;i<n;i++)rvAt(K,-.012).panel(y0+h*i/n+.006,y0+h*(i+1)/n-.006,a+.01,b-.01,.022,shadeHex(i%2?R.WD:R.WD2,.92+.2*rvH(i,q)),.005,.004);K.cbox(-.02,y0-.01,a,.24,y0+.035,b,.008,R.IR);});
    const r=Math.min(.15,h*.22);rvRoll(K,.13,y0+.04+r,a+.05,b-.05,r,R.CV);rvRoll(K,.1,y0+.04+r*2.75,a+.12,b-.16,r*.82,R.GN);rvFix(K,()=>{const T=y1-.05,L=y0+.02,x=.29,P=[];for(let z=a+.04;z<=b-.03;z+=.15)K.path([[.02,T,z],[x*.72,T-h*.22,z],[x,y0+.04+r,z],[x*.8,L,z]],.0085,R.RP,4,2);for(const [y,d] of[[T-h*.12,.13],[T-h*.3,.235],[T-h*.5,.268],[y0+.04+r,x]])K.tube([d,y,a+.03],[d,y,b-.03],.0085,R.RP,4);for(let z=a+.08;z<b-.05;z+=.3)K.hook(T+.0,z,.32,R.IR);});}
  else{const m=a+w*.5,y=y0+h*.5;rvPl(K,y0,y1,a,m+.03,-.02,.03,c.M,{q});rvPl(K,y0,y+.03,m,b,-.01,.035,[R.BL,R.PL,R.OX][Math.abs(q+1)%3],{fix:1,q:q+1,w:1});rvPl(K,y,y1,m-.02,b,.0,.03,c.L,{q:q+2});}}

/* 裾：「車体を包む殻」の仲間（CFG.hsh の t＝'rv'）。タイヤを動かす・大きさを変えると、抜く所と泥よけも付いていく */
function rvSkirt(out,Rc,h){const [xa,x1,z0,z1]=Rc,x0=xa-.38,hw=(z1-z0)/2,zc=(z0+z1)/2,R=RVC,c=enCol(),yb=Math.max(.35,FY-1.3),yt=FY+.02,zf=hw+.16;
  let T=[];try{if(tireMode())T=tirePts().filter(q=>!q.under);}catch(e){}
  for(const s of[-1,1]){const K=rvSideK(out,s,zc,zf),M=(u,v,o)=>[u,v,zc+s*(zf+o)],A=T.filter(q=>q.s===s).map(q=>({x:q.x,y:q.R,r:q.R*1.17})).sort((a,b)=>a.x-b.x);
    const low=x=>{let y=yb;for(const a of A){const d=Math.abs(x-a.x);if(d<a.r)y=Math.max(y,a.y+Math.sqrt(a.r*a.r-d*d));}return Math.min(y,yt-.12);};
    // 奥の板：抜く線に沿わせる。表の継ぎ板のすき間から見える
    const xs=new Set([x0,x1]);for(const a of A){const e=Math.sqrt(Math.max(0,a.r*a.r-(yb-a.y)*(yb-a.y)));for(let q=0;q<=16;q++){const x=a.x-e*Math.cos(q/16*Math.PI);if(x>x0&&x<x1)xs.add(x);}}
    const X=[...xs].sort((a,b)=>a-b).filter((x,i,r)=>!i||x-r[i-1]>1e-4),fs=[],fi=[],bo=-.03;
    for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],m=(a+b)/2,la=Math.abs(low(a)-low(m))>.5?low(m):low(a),lb=Math.abs(low(b)-low(m))>.5?low(m):low(b);fs.push(polyFace([M(a,la,bo),M(b,lb,bo),M(b,yt,bo),M(a,yt,bo)],c.D,M(m,(la+yt)/2,-.5)));fi.push(polyFace([M(a,la,bo),M(b,lb,bo),M(b,lb,-.5),M(a,la,-.5)],W4.BK,M(m,(la+yt)/2+1,-.25)));}
    for(const [x,d] of[[x0,1],[x1,-1]])fs.push(polyFace([M(x,low(x),bo),M(x,yt,bo),M(x,yt,-.5),M(x,low(x),-.5)],c.D,M(x+d,(yb+yt)/2,-.2)));out.push(partOf(fs),partOf(fi));
    // 上の帯：長さと明るさの違う鉄板を継ぐ。継ぎ目に当て板
    {const n=Math.max(2,Math.round((x1-x0)/1.45));for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,f=0;rvPl(K,FY-.17,yt+.02,a+.006,b-.006,-.02,.05,f?R.OX:[c.M,c.L,c.D][(i+(s>0?1:0))%3],{fix:f,st:.3,q:i+s,e:.05});if(i)rvPl(K,FY-.15,yt,a-.06,a+.06,.03,.016,c.D,{e:.03,wear:0,st:.2});}K.tube([.02,yt+.03,x0+.03],[.02,yt+.03,x1-.03],.028,c.D,8);}
    A.forEach(a=>rvFend(K,a,A,0,{o0:-.36,o1:.1,n:6,t0:-.02,t1:Math.PI+.02,lim:(x,y)=>x<x1+.35&&x>x0-.1,fx:[]}));
    // タイヤの間
    const gaps=[],nar=[];let g=x0+.05;for(const a of A){const e=a.x-a.r-.16;if(e-g>.4)gaps.push([g,e]);else if(e-g>.14)nar.push([g,e]);g=Math.max(g,a.x+a.r+.16);}if(x1-.05-g>.4)gaps.push([g,x1-.05]);else if(x1-.05-g>.14)nar.push([g,x1-.05]);
    // せまいすき間とタイヤの肩：色の違う当て板
    for(const [a,b] of nar){rvPl(K,yb+.04,FY-.6,a,b,-.02,.03,c.L,{q:a+3,w:1});rvPl(K,FY-.62,FY-.2,a,b,-.01,.03,s>0?R.PL:R.OX,{fix:1,q:b,w:1});}
    A.forEach((a,i)=>{for(const d of[-1,1]){const u=a.x+d*a.r*.93,l=low(u)+.14,h=FY-.19;if(h-l<.18||A.some(b=>b!==a&&Math.abs(b.x-u)<b.r*1.05)||u<x0+.2||u>x1-.2)continue;rvPl(K,l+.06,h,u-(d>0?.06:.2),u+(d>0?.2:.06),-.02,.03,(i+(d>0?1:0))%2?c.L:c.M,{q:i*3+d,e:.04,st:.2});}});
    let id=s>0?1:3;
    const ORD=[1,2,0,3,4];for(const [a,b] of gaps){const n=Math.max(1,Math.round((b-a)/1.05)),w=(b-a)/n;for(let i=0;i<n;i++){rvBay(K,a+w*i+.015,a+w*(i+1)-.015,yb+.05,FY-.2,w<.6&&ORD[id%5]>1?0:ORD[id%5],id*3+(s>0?1:0));id++;}
      rvFix(K,()=>{K.tube([.03,yb,a-.05],[.03,yb,b+.05],.035,R.IR,9);for(let q=0;q<=n;q++){const z=a+w*q;K.cbox(-.03,yb-.03,z-.025,.045,yb+.09,z+.025,.006,R.IR2);}K.lampQ(FY-.12,FY-.05,b-.16,b-.04,W4.AM,{d:.06,n:1});});}
    if(A.length){const a=A[0];if(a.x-a.r-.14>x0)rvFlap(K,-.04,a.x-a.r-.08,yb-.36,yb+.24,.46);}}
  // 後ろ：太い梁、左右で違う尾灯、縞の当て板、けん引の金具、鎖、予備の缶
  {const K=enKit(out,p=>[x0-p[0],p[1],zc+p[2]]),w=hw+.15,y1=FY-.05;rvPl(K,yb+.38,y1,-w,-w*.3,-.08,.09,c.M,{q:3});rvPl(K,yb+.38,y1,-w*.31,w*.38,-.09,.09,c.D,{q:4});rvPl(K,yb+.38,y1,w*.37,w,-.08,.1,c.L,{q:9});rvBeam(K,yb,yb+.36,-w,w,-.06,.2,c.D);const E=rvAt(K,.19),F=rvAt(K,.09),ym=yb+.18;
    rvPl(K,yb+.03,yb+.33,-w*.98,-w*.55,.15,.05,c.L,{q:2});rvPl(K,yb+.03,yb+.33,w*.55,w*.98,.15,.05,R.PL,{fix:1,q:6});E.lampR(ym,-w*.84,.075,.06,'#e02818',R.CU);E.lampR(ym,-w*.68,.055,.05,W4.AM,R.CU);rvFix(E,()=>{E.lampQ(ym-.07,ym+.07,w*.66,w*.9,'#e02818',{d:.05,n:2});E.net(ym-.1,ym+.1,w*.62,w*.94,.08,R.IR,.08,.006);});E.shackle(ym,-w*.4,.7,R.IR);E.shackle(ym,w*.4,.7,R.IR);
    rvFix(K,()=>{F.stripe(yb+.44,yb+.56,-w*.28,w*.1,7,0,.008);K.cbox(-.1,yb-.12,-.1,.24,yb+.02,.1,.012,R.IR2);K.tube([.2,yb-.05,0],[.34,yb-.05,0],.045,R.IR,10);K.tube([.34,yb-.05,0],[.4,yb-.05,0],.07,R.IR,12);K.chain([[.2,yb+.04,-w*.38],[.26,yb-.14,-w*.22],[.26,yb-.15,-w*.14],[.2,yb-.03,-.02]],1,R.IR);});if(w>1.2)rvCan(F,.02,yb+.4,w*.24,R.GN,.9);rvCoil(F,.0,yb+.66,-w*.62,.13);}}
{const _h=hshBuild;hshBuild=function(out,Rc,h){return h&&h.t==='rv'?rvSkirt(out,Rc,h):_h.apply(this,arguments);};}
let RVSKT='';
function rvSkBtn(on){if(!RVSKT)try{const P=[];rvSkirt(P,[-3,3,-1.5,1.5],{t:'rv'});RVSKT=thumbFromParts(P,0,FY-0.4,0);}catch(e){console.error(e);}
  return `<button class="it" data-keep data-hs="rv"${on?' style="outline:2px solid var(--ac)"':''}><img src="${RVSKT}">鉄板の裾<small>横のタイヤの所を丸く抜く</small></button>`;}
// 屋根のふち：継いだ山形の鉄、雨どいの管、縄を掛ける金具、横に巻き上げた日よけ布。車内を見るときは屋根と一緒に消えるよう、上の階の入れ物に入れる（2階に部屋があるときは付けない）
function rvCornice(out,Rc){const [xa,x1,z0,z1]=Rc,hw=(z1-z0)/2,zc=(z0+z1)/2,xr=xa-.15,zf=hw+.16,R=RVC,c=enCol(),tp=FY+LH+.03;if(LV[1]&&LV[1].some(v=>v===1))return;
  const edge=(K,a,b,s0)=>{const n=Math.max(1,Math.round((b-a)/1.3));for(let i=0;i<n;i++){const l=a+(b-a)*i/n+.004,r=a+(b-a)*(i+1)/n-.004,f=0,cc=c.M,d=()=>K.rings([l,r].map(z=>[[-.42,tp+.01,z],[-.42,tp-.02,z],[-.03,tp-.03,z],[-.02,tp-.3,z],[.012,tp-.3,z],[.02,tp-.07,z],[-.08,tp+.02,z]]),cc);if(f)rvFix(K,d);else d();rvFix(K,()=>{K.rowZ(tp-.24,l+.09,r-.09,.012,.28,.015,R.PL);K.rowZ(tp-.12,l+.09,r-.09,.012,.56,.015,R.PL);});const S=rvAt(K,.014);rvChip(S,tp-.25,l+(r-l)*(.2+.6*rvH(i,s0)),.05,i+s0);if(i)rvPl(K,tp-.29,tp-.05,l-.05,l+.045,.012,.014,c.D,{wear:0,e:.03,st:.18});}};
  for(const s of[-1,1]){const K=rvSideK(out,s,zc,zf);edge(K,xr,x1+.2,s>0?0:2);rvFix(K,()=>{K.tube([.05,tp-.33,xr+.05],[.05,tp-.33,x1+.1],.026,R.IR,8);for(let u=xr+.2;u<x1;u+=1.15){K.cbox(-.01,tp-.36,u-.018,.06,tp-.29,u+.018,.004,R.IR2);}K.path([[.05,tp-.33,xr+.06],[.06,tp-.42,xr+.03],[.05,tp-.8,xr+.03],[.05,FY+.2,xr+.03]],.026,R.IR,8,3);for(const y of[FY+.6,FY+1.5])K.cbox(-.03,y-.02,xr-.01,.085,y+.02,xr+.07,.004,R.RU);
      for(let u=xr+.7;u<x1-.2;u+=1.3)K.path([[.02,tp-.08,u-.06],[.075,tp-.1,u-.05],[.075,tp-.1,u+.05],[.02,tp-.08,u+.06]],.012,R.PL,6,3);});}
  edge(enKit(out,p=>[xr-p[0],p[1],zc+p[2]]),-zf,zf,1);}
{const _h=horoParts;horoParts=function(k,out){_h.apply(this,arguments);if((k|0)===1&&CFG.hsh&&CFG.hsh.t==='rv')try{const R=hshRect();if(R){const n0=out.length;rvCornice(out,R);for(const p of out.slice(n0))p.fpK='S';const v=(CFG.endc||{}).B;if(v)paintApply(out.slice(n0),v);}}catch(e){console.error(e);}};}
