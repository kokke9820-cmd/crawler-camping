'use strict';
/* ==== 継ぎ板・縄・たる・木箱などを描く道具（rv-parts.js から分けた。2026-12-25） ====
   js/rv-parts.js・rv-truck.js と、バスのアレンジ（js/bus-arr.js）が使う。バスの部品は起動の組み立てで描くので、start.js より前・ends-kit.js のすぐ後に読む */
/* ---- 継ぎはぎの道具（rv-truck.js も使う） ----
   車体の色の所は塗装が着く。RVC の色（錆・布・木・ほかの車から外した板）は塗り替えない印 rvf を付ける */
const RVC={RU:'#4c4843',RU2:'#58534c',OX:'#6c4a42',BL:'#4f6470',GN:'#5a644c',YE:'#a08645',CV:'#9c8c6a',CV2:'#7f7455',RP:'#b39c6c',WD:'#80633f',WD2:'#6a5136',IR:'#5c5b57',IR2:'#3b3a36',PL:'#8b887c',DK:'#1f1f1d',CU:'#8a6c50'};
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
