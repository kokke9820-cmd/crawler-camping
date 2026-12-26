'use strict';
/* ==== マイクロバスの部品17種類の作り直し（作者の指示 2026-12-26「古いRVやバスのパーツを新しいものに置き換えて」） ====
   前の形（面が20〜480枚の、のっぺりした箱と平らな絵）を、bus-arr.js の3種類と同じ描き方（板の厚み・ゴムの縁・ボルト・格子・灯りの中身）にそろえた。
   部品の名前（v_…）・初めの大きさ・丸い角の半径・上の縁の下げ方は前と同じなので、前からの車両は、位置も色もそのままで新しい形になる。
   座標は x＝面の外へ、y＝上、z＝横（m。真ん中が0）。車体の色で塗れる所は BAC の印で描く。起動の組み立てで描くので start.js より前に読む */
const BSTC={RB:'#1a1b1c',BK:'#101112',DK:'#26282a',G:'#4b4f52',AL:'#9da2a4',CH:'#c4c9cb',RD:'#b8261a',AM:'#e58a1e',WH:'#e8ece8'};
// 角の丸い前の面。t＝横の位置（−1〜1 平ら、1〜2 丸い角、2〜3 横の面）。one＝右の角だけ丸い。at(t,y,e)＝面から e 浮いた点
function bsF(K,w,b,h,dr,o){o=o||{};const bk=o.bk==null?.12:o.bk,R0=o.R==null?.45:o.R,one=o.one,dep=o.dep||(y=>h-dr*(y/(b*2)+.5)),G=BAC;
  const at=(t,y,e)=>{e=e||0;const d=dep(y),r=Math.max(.01,Math.min(R0,d+bk-.01,w*.95)),s=Math.sign(t)||1,u=Math.abs(t),f=w-r;if(one&&t<=1)return[d+e,y,-w+(t+1)/2*(f+w)];
    if(u<=1)return[d+e,y,t*f];if(u<=2){const g=(u-1)*Math.PI/2;return[d-r+(r+e)*Math.cos(g),y,s*(f+(r+e)*Math.sin(g))];}return[(d-r)*(3-u)-bk*(u-2),y,s*(w+e)];};
  const L=one?-1:-3,ts=(a,c,n)=>{n=Math.max(n||0,Math.ceil((Math.min(c,1)-Math.max(a,-1))*3));const S=[a,c];for(const k of[-3,-2,-1,1,2,3])if(k>a&&k<c)S.push(k);for(const s of one?[1]:[-1,1])for(let k=1;k<8;k++){const v=s*(1+k/8);if(v>a&&v<c)S.push(v);}const p=Math.max(a,-1),q=Math.min(c,1);if(n&&q>p)for(let k=1;k<n;k++)S.push(p+(q-p)*k/n);return S.sort((x,y)=>x-y).filter((v,i,A)=>!i||v-A[i-1]>1e-5);};
  const F={at,L,ts,dep,
    // 面に沿う帯：断面 A＝[[高さ, 浮き],…]（下から上）。閉じた形になるよう、奥（bk）へつなぐ
    band(t0,t1,A,c,back,n){back=back==null?-.02:back;const S=ts(t0,t1,n);/* 縦に長い帯は、角の丸みに沿うよう細かく分ける（粗いと、上のガラスと入り混じる） */A=A.flatMap((p,i)=>{const q=A[i+1],m=q?Math.max(1,Math.ceil((q[0]-p[0])/.12)):1;return[...Array(m).keys()].map(k=>k?[p[0]+(q[0]-p[0])*k/m,p[1]+(q[1]-p[1])*k/m]:p);});const Q=[[A[0][0],back],...A,[A[A.length-1][0],back]];return K.rings(S.map(t=>Q.map(([y,e])=>at(t,y,e))),c);},
    // 平らな帯（面取り付き）
    strip(t0,t1,y0,y1,e,c,bv,n){bv=bv==null?Math.min(.008,e*.5,(y1-y0)*.3):bv;return F.band(t0,t1,[[y0,e-bv],[y0+bv,e],[y1-bv,e],[y1,e-bv]],c,-.02,n);},
    // 面に沿うガラスや光る板（薄い面）
    pane(t0,t1,f0,f1,e,c,n,em,m){const a=typeof f0==='function'?f0:()=>f0,d=typeof f1==='function'?f1:()=>f1,S=ts(t0,t1,n||0),f=[];m=m||1;for(let i=0;i<S.length-1;i++)for(let j=0;j<m;j++){const u=S[i],v=S[i+1],Y=(t,k)=>a(t)+(d(t)-a(t))*k/m,q=(u+v)/2;f.push(polyFace([at(u,Y(u,j),e),at(v,Y(v,j),e),at(v,Y(v,j+1),e),at(u,Y(u,j+1),e)],c,at(q,Y(q,j+.5),-.3)));}const p=partOf(f);if(em)p.em=1;K.P.push(p);return p;},
    // 面の上の道具：(t,y) を原点に、x＝外へ・y＝上へ・z＝横へ
    on(t,y){const p=at(t,y,0),q=at(t,y,.1),n=norm(v3.sub(q,p)),l=Math.hypot(n[0],n[2])||1,u=[-n[2]/l,0,n[0]/l],v=v3.cross(u,n);return K.sub(a=>[0,1,2].map(i=>p[i]+n[i]*a[0]+v[i]*a[1]+u[i]*a[2]));},
    line(t0,t1,y,e,r,c,n,k){K.loftW(ts(t0,t1,n||0).map(t=>at(t,typeof y==='function'?y(t):y,e)).map(K.T),r,c,k||6);},
    post(t,y0,y1,e,r,c){const n=5;K.loftW([...Array(n+1).keys()].map(i=>at(t,y0+(y1-y0)*i/n,e)).map(K.T),r,c,6);},
    // 窓の縁のゴム：四角の輪（角は丸い）
    seal(t0,t1,y0,y1,e,r,c){const q=.07,S=ts(t0+q,t1-q,0),A=[...S.map(t=>at(t,y0,e)),at(t1-q*.3,y0+q*.35,e),at(t1,y0+q,e),at(t1,(y0+y1)/2,e),at(t1,y1-q,e),at(t1-q*.3,y1-q*.35,e),...S.slice().reverse().map(t=>at(t,y1,e)),at(t0+q*.3,y1-q*.35,e),at(t0,y1-q,e),at(t0,(y0+y1)/2,e),at(t0,y0+q,e),at(t0+q*.3,y0+q*.35,e)];A.push(A[0],A[1]);K.loftW(A.map(K.T),r,c,6);},
    dt:(m,t)=>{const r=Math.max(.01,Math.min(R0,dep(0)+bk-.01,w*.95));return Math.abs(t||0)>1?m/(r*Math.PI/2):one?m/((2*w-r)/2):m/(w-r);}};
  // 塗れる本体：Y＝高さの列。上下のふたと奥の板も閉じる
  F.skin=(Y,c)=>{const S=ts(L,3,0),f=[],C=c||(()=>G.M);for(let j=0;j<Y.length-1;j++)for(let i=0;i<S.length-1;i++){const u=S[i],v=S[i+1],m=(u+v)/2,y=(Y[j]+Y[j+1])/2;f.push(polyFace([at(u,Y[j]),at(v,Y[j]),at(v,Y[j+1]),at(u,Y[j+1])],C(j),at(m,y,-.3)));}
    const z=one?[[-bk,0,-w]]:[];for(const [y,s] of[[Y[0],1],[Y[Y.length-1],-1]])f.push(polyFace(S.map(t=>at(t,y)).concat(z.map(p=>[p[0],y,p[2]])),s>0?G.D:G.L,[0,y+s*.2,0]));if(one)f.push(polyFace([at(-1,Y[0]),at(-1,Y[Y.length-1]),[-bk,Y[Y.length-1],-w],[-bk,Y[0],-w]],G.D,[0,0,0]));
    f.push(polyFace([[-bk,Y[0],-w],[-bk,Y[0],w],[-bk,Y[Y.length-1],w],[-bk,Y[Y.length-1],-w]],G.D,[0,0,0]));K.P.push(partOf(f));};
  return F;}
const bsLn=(a,b,n)=>[...Array(n+1).keys()].map(i=>a+(b-a)*i/n);
// ワイパー：軸・ばねの腕・ゴムの刃。p＝軸の横の位置、q＝刃の先の側
function bsWip(F,K,p,q,y,l,up){const P=(t,v,e)=>F.at(t,v,e),D=F.on(p,y);D.tube([0,0,0],[.03,0,0],.042,BSTC.G,12);D.tube([.03,0,0],[.062,0,0],.027,BSTC.BK,10);const m=(p+q)/2,T=A=>A.map(K.T);
  K.loftW(T([P(p,y,.055),P(p+(m-p)*.35,y+up*.45,.07),P(m,y+up*.8,.06)]),.0125,BSTC.BK,6);K.tube(P(p+(m-p)*.2,y+up*.24,.082),P(p+(m-p)*.62,y+up*.58,.078),.007,BSTC.G,6);
  const s=Math.sign(q-p),B=k=>[m+s*l*(k-.5),y+up*(.62+.36*k)];K.loftW(T(bsLn(0,1,8).map(k=>P(...B(k),.022))),.011,BSTC.RB,5);K.loftW(T([.08,.3,.5,.7,.92].map((k,i)=>P(...B(k),i%2?.043:.032))),.0065,BSTC.G,5);K.tube(P(...B(.5),.03),P(m,y+up*.8,.062),.012,BSTC.BK,6);}
// 名札の板（番号の代わりに、打ち出しの筋だけ）
function bsPlate(D,w,h){D.panel(-h,h,-w,w,.012,BSTC.G,.004,.01);D.panel(-h+.012,h-.012,-w+.012,w-.012,.018,'#c9c8b6',.003,.008);for(const z of[-.5,-.22,.1,.34,.56])D.panel(-h*.42,h*.42,z*w-w*.07,z*w+w*.07,.022,'#3b423c',.002,.003);for(const z of[-1,1])D.nut(h*.62,z*w*.82,.018,.008,BSTC.AL);}
const bsBolts=(F,y,t0,t1,n,e,r)=>{for(let i=0;i<=n;i++)F.on(t0+(t1-t0)*i/n,y).nut(0,0,e||0,r||.011,BSTC.G);};
const BSS={
  v_glass(K,w,b,h,dr){const F=bsF(K,w,b,h,dr),G=BAC,y0=-b+Math.min(.36,b*.5),y1=b-.1;F.skin(bsLn(-b,b,5));
    F.strip(-2.75,2.75,-b+.015,b-.02,.012,BSTC.BK,.004,3);F.pane(-1.95,1.95,y0,y1,.018,ENC.GL,10,0,Math.max(4,Math.ceil((y1-y0)/.12)));
    const sl=(p,k,c)=>F.pane(p,p+k+.16,t=>y0+.08+(y1-y0-.16)*clamp((t-p-k)/.16,0,1),t=>y0+.08+(y1-y0-.16)*clamp((t-p)/.16,0,1),.022,c||'#3b5868',6);sl(-.86,.15);sl(-.6,.04);sl(.22,.11);sl(.42,.03);
    // 上の濃い日よけの帯・ゴムの縁・光る細い縁
    F.pane(-1.93,1.93,y1-.13,y1-.01,.021,'#16222b',4);F.seal(-1.96,1.96,y0-.012,y1+.01,.024,.02,BSTC.RB);F.seal(-2.0,2.0,y0-.034,y1+.03,.016,.008,BSTC.AL);F.post(0,y0,y1,.022,.013,BSTC.RB);
    // 角の柱：外へ2本の筋と小窓
    for(const s of[-1,1]){const a=Math.min(s*2.12,s*2.6),c=Math.max(s*2.12,s*2.6);F.pane(a,c,y0+.04,y1-.05,.02,'#16222b',2,0,Math.max(4,Math.ceil((y1-y0)/.12)));F.seal(a,c,y0+.02,y1-.03,.02,.013,BSTC.RB);}
    // 下の受け：通気口の列・噴き出し口・取っ手
    const yb=(-b+.03+y0-.05)/2,k=(y0-.05+b-.03)*.3;for(const s of[-1,1]){const a=s>0?.12:-.74,c=a+.62;F.strip(a-.02,c+.02,yb-k-.015,yb+k+.015,.02,BSTC.DK,.005,2);for(let i=0;i<4;i++)F.line(a,c,yb-k+k*2*(i+.5)/4,.026,.009,BSTC.G,1,5);F.on(s*.92,yb).handle(0,0,.2,.012,0,BSTC.G);F.on(s*.44,y0-.03).tube([.0,0,0],[.035,.008,0],.012,BSTC.G,6);}
    bsBolts(F,-b+.045,-.95,.95,8,.012,.009);bsBolts(F,b-.05,-.95,.95,8,.012,.009);
    const up=Math.min(.62,(y1-y0)*.62);bsWip(F,K,-.1,-.86,y0-.075,.5,up);bsWip(F,K,.74,-.02,y0-.075,.5,up);},
  v_glassb(K,w,b,h,dr){const F=bsF(K,w,b,h,dr,{R:.36}),y0=-b+Math.min(.3,b*.42),y1=b-.2;F.skin(bsLn(-b,b,4));F.strip(-1.85,1.85,-b+.02,b-.08,.012,BSTC.BK,.004,3);F.pane(-1.5,1.5,y0,y1,.018,ENC.GL,8,0,Math.max(4,Math.ceil((y1-y0)/.12)));
    for(const [p,k] of[[-.78,.14],[-.55,.04],[.25,.09]])F.pane(p,p+k+.18,t=>y0+.08+(y1-y0-.16)*clamp((t-p-k)/.18,0,1),t=>y0+.08+(y1-y0-.16)*clamp((t-p)/.18,0,1),.021,'#3b5868',6);
    const n=Math.max(3,Math.round((y1-y0)/.09));for(let i=1;i<n;i++)F.line(-1.42,1.42,y0+(y1-y0)*i/n,.02,.0028,'#7a5038',2,4);for(const t of[-1.42,1.42])F.post(t,y0+.05,y1-.05,.02,.004,'#7a5038');
    F.seal(-1.52,1.52,y0-.01,y1+.01,.024,.019,BSTC.RB);F.seal(-1.57,1.57,y0-.034,y1+.032,.016,.008,BSTC.AL);
    {const D=F.on(0,b-.125);D.panel(-.045,.045,-.4,.4,.03,BSTC.DK,.008,.02);D.lampQ(-.02,.02,-.34,.34,ENC.RD,{d:.03,n:7});}
    for(const s of[-1,1]){const D=F.on(s*.86,b-.125);D.lampQ(-.022,.022,-.07,.07,ENC.RD,{d:.022,n:1});}
    bsWip(F,K,.08,.72,y0-.09,.46,Math.min(.5,(y1-y0)*.6));const D=F.on(-.5,y0-.13);D.panel(-.04,.04,-.2,.2,.02,BSTC.DK,.005,.015);D.handle(0,0,.26,.02,0,BSTC.G);bsBolts(F,-b+.05,-.95,.95,7,.012,.009);for(const s of[-.7,.7]){const H=F.on(s,b-.045);H.tube([.02,0,-.07],[.02,0,.07],.02,BSTC.G,8);H.panel(-.05,.0,-.04,.04,.026,BSTC.G,.004,.008);}},
  v_brow(K,w,b,h,dr){const F=bsF(K,w,b,h,dr),v0=-b*.42,v1=b*.36;F.skin(bsLn(-b,b,3));F.strip(-2.5,2.5,-b+.01,b-.05,.012,BSTC.BK,.004,4);
    for(const s of[-1,1]){const a=s>0?.12:-.8,c=a+.68;F.strip(a-.02,c+.02,v0-.02,v1+.02,.02,BSTC.DK,.005,2);const n=Math.max(3,Math.round((v1-v0)/.036));for(let i=0;i<n;i++){const y=v0+(v1-v0)*(i+.5)/n;F.band(a,c,[[y-.008,.022],[y-.012,.05],[y+.004,.046],[y+.012,.022]],BSTC.G,.01,2);}for(let i=0;i<=4;i++)F.post(a+(c-a)*i/4,v0-.005,v1+.005,.036,.008,BSTC.DK);for(const t of[a,c])for(const y of[v0,v1])F.on(t,y).nut(0,0,.024,.008,BSTC.AL);}
    // ひさし：前へ張り出す縁と、支えの板
    F.band(-2.35,2.35,[[b-.075,.02],[b-.07,.085],[b-.045,.095],[b-.03,.02]],BAC.D,-.02,6);F.line(-2.3,2.3,b-.072,.088,.007,BSTC.RB,4,5);for(const t of[-1.5,-.9,-.03,.03,.9,1.5]){const D=F.on(t,b-.09);D.rings([[-.008],[.008]].map(([z])=>[[.01,.02,z],[.075,.02,z],[.01,-.055,z]]),BSTC.G);}
    for(const s of[-1,1]){const D=F.on(s*1.5,(v0+v1)/2);D.panel(-.04,.04,-.075,.075,.03,BSTC.DK,.008,.02);D.lampQ(-.02,.02,-.05,.05,ENC.AM,{d:.03,n:2});}{const D=F.on(0,(v0+v1)/2);D.tube([.0,0,0],[.04,0,0],.034,BSTC.DK,14);D.glow([.038,0,0],[.046,0,0],.024,ENC.AM,12);}},
  v_panel(K,w,b,h,dr){const F=bsF(K,w,b,h,dr),G=BAC;F.skin(bsLn(-b,b,4),j=>j?G.M:G.D);
    // 折り目の筋・細い光る帯・板の継ぎ目
    F.band(-2.9,2.9,[[b*.3,.0],[b*.36,.022],[b*.52,.022],[b*.62,.0]],G.L,-.02,2);F.band(-2.95,2.95,[[-b+.03,.004],[-b+.045,.02],[-b+.095,.02],[-b+.11,.004]],G.D,-.02,2);F.line(-2.9,2.9,b*.44,.024,.007,BSTC.CH,2,6);F.line(-2.95,2.95,b-.018,.004,.008,BSTC.RB,2,5);
    for(const t of[-1.02,1.02])F.post(t,-b+.12,b*.28,.001,.006,BSTC.RB);
    const wide=w>.9;if(wide){const D=F.on(0,-b*.22),e=Math.min(.8,w*.45),q=b*.36;D.panel(-q-.012,q+.012,-e-.012,e+.012,.006,BSTC.RB,.002,.04);D.panel(-q,q,-e,e,.02,G.M,.009,.035);for(const z of[-.72,.72]){D.tube([.018,q+.006,z*e-.05],[.018,q+.006,z*e+.05],.014,BSTC.G,8);D.panel(q-.055,q-.004,z*e-.03,z*e+.03,.027,BSTC.G,.004,.008);}D.panel(-q+.03,-q+.09,-.13,.13,.012,BSTC.BK,.003,.02);D.handle(-q+.06,0,.2,.012,0,BSTC.AL);for(const z of[-.84,.84]){D.tube([.018,-q+.06,z*e],[.028,-q+.06,z*e],.022,BSTC.AL,12);D.tube([.026,-q+.06,z*e],[.031,-q+.06,z*e],.008,BSTC.BK,6);}}
    // 真ん中の印（丸い輪と、横の3本線）
    {const D=F.on(0,b*.44);D.tube([.0,0,0],[.036,0,0],.062,BSTC.CH,22);D.tube([.034,0,0],[.04,0,0],.05,BSTC.BK,20);for(const [y,l] of[[-.022,.026],[0,.038],[.022,.026]])D.tube([.041,y,-l],[.041,y,l],.006,BSTC.CH,5);}
    for(const s of[-1,1]){const D=F.on(s*2.5,-b*.1);D.panel(-.035,.035,-.09,.09,.014,BSTC.DK,.004,.02);D.lampQ(-.02,.02,-.06,.06,ENC.AM,{d:.014,n:2});}},
  v_grille(K,w,b,h,dr){const F=bsF(K,w,b,h,dr,{R:.01}),G=BAC,x=1-.05/w,v0=-b+.05,v1=b-.05;F.skin([-b,b]);const D=F.on(0,0),W=w-.05;D.panel(v0,v1,-W,W,.006,'#0b0c0d',.002,.02);
    for(let z=-W+.05;z<W-.02;z+=.075)D.tube([.01,v0,z],[.01,v1,z],.0045,BSTC.DK,4);for(let y=v0+.05;y<v1;y+=.075)D.tube([.013,y,-W],[.013,y,W],.0045,BSTC.DK,4);
    const n=Math.max(3,Math.round((v1-v0)/.062));for(let i=0;i<n;i++){const y=v0+(v1-v0)*(i+.5)/n;D.rings([-W+.01,0,W-.01].map(z=>[[.012,y+.012,z],[.05,y+.004,z],[.058,y-.006,z],[.05,y-.013,z],[.012,y-.004,z]]),i%2?BSTC.G:BSTC.AL);}
    for(const s of[-.66,-.33,.33,.66])D.panel(v0,v1,s*W-.012,s*W+.012,.05,BSTC.DK,.005,.004);
    // 太い縁と、真ん中の印の台
    const q=.026;D.panel(v1-q*.3,v1+q,-W-q,W+q,.066,BSTC.CH,.012,.02);D.panel(v0-q,v0+q*.3,-W-q,W+q,.066,G.L,.012,.02);for(const s of[-1,1])D.panel(v0,v1,s*W-q*.7,s*W+q*.7,.064,G.L,.012,.01);
    D.rings([[.05,1],[.078,1],[.084,.86]].map(([u,k])=>[[-1,-.55],[-.62,-1],[.62,-1],[1,-.55],[1,.55],[.62,1],[-.62,1],[-1,.55]].map(([a,c])=>[u,c*.075*k,a*.17*k])),BSTC.CH);D.rings([[.083,1],[.088,.94]].map(([u,k])=>[[-1,-.55],[-.62,-1],[.62,-1],[1,-.55],[1,.55],[.62,1],[-.62,1],[-1,.55]].map(([a,c])=>[u,c*.058*k,a*.148*k])),BSTC.BK);D.panel(-.012,.012,-.11,.11,.094,BSTC.CH,.003,.004);D.panel(-.04,.04,-.012,.012,.094,BSTC.CH,.003,.004);
    D.bolts(v0-.006,v1+.012,-W+.02,W-.02,.062,.5,.008,BSTC.G);},
  v_head(K,w,b,h,dr){const F=bsF(K,w,b,h,dr,{one:1}),G=BAC,v0=-b+.045,v1=b-.04,vm=(v0+v1)/2;F.skin([-b,b]);F.strip(-.95,1.9,v0,v1,.012,BSTC.DK,.004,3);
    // 反射する奥の皿と、丸い灯り2つ
    const r=Math.min((v1-v0)*.36,w*.32);for(const [t,k,g] of[[-.52,1,null],[.36,.86,null]]){const D=F.on(t,vm);D.panel(-r*k*1.28,r*k*1.28,-r*k*1.22,r*k*1.22,.02,BSTC.AL,.006,r*.35);D.lampR(0,0,r*k,.05,g,BSTC.CH);D.tube([.075,0,0],[.092,0,0],r*k*.34,BSTC.CH,14);D.glow([.09,0,0],[.098,0,0],r*k*.24,ENC.LT,12);}
    // 下の細い昼の灯りの列
    for(let i=0;i<9;i++){const t=-.86+i*.19;F.pane(t,t+.13,v0+.02,v0+.045,.03,ENC.LT,1,1);}F.strip(-.92,.92,v0+.012,v0+.052,.026,BSTC.G,.004,2);
    // 角の方向指示灯：縦の筋の入った橙
    F.strip(.98,1.84,v0+.02,v1-.02,.02,BSTC.CH,.005);F.pane(1.03,1.79,v0+.036,v1-.036,.026,ENC.AM,0,1);for(let i=1;i<8;i++)F.post(1.03+.76*i/8,v0+.036,v1-.036,.027,.0045,'#a8661a');F.pane(1.03,1.79,vm-.012,vm+.012,.03,BSTC.WH,0);
    // 透明な覆いの縁
    F.seal(-.94,1.88,v0,v1,.03,.013,BSTC.CH);F.seal(-.965,1.93,v0-.018,v1+.018,.006,.009,BSTC.RB);for(const [t,y] of[[-.9,v1-.02],[-.9,v0+.075],[.94,v1-.02]])F.on(t,y).nut(0,0,.014,.009,BSTC.AL);},
  v_bump(K,w,b,h){const G=BAC,B=b*2,dep=y=>{const s=y/B+.5;return h-.2*Math.pow(1-clamp(s/.75,0,1),2)-.05*clamp((s-.86)/.14,0,1);},F=bsF(K,w,b,h,0,{dep}),v=s=>-b+B*s;F.skin(bsLn(0,1,9).map(v),j=>j<1?G.D:G.M);
    // 上の踏み面の黒いゴム・真ん中の折り目・下の黒い空気口
    F.band(-2.6,2.6,[[v(.84),.0],[v(.85),.03],[v(.93),.03],[v(.94),.0]],BSTC.RB,-.02,4);for(let i=0;i<3;i++)F.line(-2.5,2.5,v(.865+i*.025),.032,.004,BSTC.G,3,4);F.line(-2.92,2.92,v(.8),.002,.006,BSTC.RB,2,5);F.line(-2.92,2.92,v(.2),.002,.006,BSTC.RB,2,5);
    F.strip(-.66,.66,v(.44),v(.76),.012,BSTC.BK,.004,3);for(let i=0;i<5;i++){const y=v(.47+i*.06);F.band(-.63,.63,[[y-.004,.012],[y-.008,.045],[y+.006,.04],[y+.012,.012]],BSTC.G,.004,2);}for(let i=0;i<=6;i++)F.post(-.63+i*.21,v(.45),v(.75),.03,.008,BSTC.DK);F.seal(-.67,.67,v(.43),v(.77),.016,.014,G.L);
    bsPlate(F.on(0,v(.31)),.24,.055);
    // 補助灯のくぼみ：角の丸い枠・丸い灯り・守りの棒
    for(const s of[-1,1]){const t=s*1.08,D=F.on(t,v(.58)),r=B*.115;D.panel(-r*1.5,r*1.5,-r*2.2,r*2.2,.018,G.D,.008,r*.7);D.panel(-r*1.32,r*1.32,-r*2.02,r*2.02,.022,BSTC.BK,.004,r*.6);const E=D.sub(p=>[p[0]+.016,p[1],p[2]-s*r*.62]);E.lampR(0,0,r,.045,null,BSTC.CH);const Q=D.sub(p=>[p[0]+.016,p[1],p[2]+s*r*1.28]);Q.lampQ(-r*.72,r*.72,-r*.34,r*.34,ENC.AM,{d:.024,n:0});for(const z of[-r*2,r*2])for(const y of[-r*1.1,r*1.1])D.nut(y,z,.02,.008,BSTC.AL);
      // 牽引の輪のふた・角の反射板・横の守りのゴム
      const H=F.on(s*.8,v(.31));H.tube([0,0,0],[.012,0,0],.05,G.D,18);H.tube([.01,0,0],[.014,0,0],.04,G.L,18);H.tube([.012,0,-.03],[.017,0,.03],.006,BSTC.BK,5);
      F.strip(Math.min(s*2.12,s*2.62),Math.max(s*2.12,s*2.62),v(.55),v(.66),.016,BSTC.DK,.005);F.pane(Math.min(s*2.17,s*2.57),Math.max(s*2.17,s*2.57),v(.57),v(.64),.019,ENC.AM,0,1);
      F.band(Math.min(s*1.55,s*2.95),Math.max(s*1.55,s*2.95),[[v(.33),0],[v(.35),.022],[v(.43),.022],[v(.45),0]],BSTC.RB);bsBolts(F,v(.12),s*.3,s*1.5,4,0,.011);}
    F.band(-2.2,2.2,[[v(.02),.0],[v(.03),.02],[v(.09),.02],[v(.1),0]],BSTC.DK,-.02,3);},
  v_bumpr(K,w,b,h){const G=BAC,B=b*2,dep=y=>{const s=y/B+.5;return h-.14*Math.pow(1-clamp(s/.7,0,1),2)-.04*clamp((s-.86)/.14,0,1);},F=bsF(K,w,b,h,0,{dep,R:.36}),v=s=>-b+B*s;F.skin(bsLn(0,1,9).map(v),j=>j<1?G.D:G.M);
    F.band(-1.6,1.6,[[v(.82),0],[v(.83),.034],[v(.93),.034],[v(.94),0]],BSTC.RB,-.02,4);for(let i=0;i<16;i++){const t=-.94+i*1.88/15,D=F.on(t,v(.88));D.panel(-B*.035,B*.035,-.035,.035,.039,BSTC.G,.003,.01);}
    F.line(-2.92,2.92,v(.76),.002,.006,BSTC.RB,2,5);F.line(-2.92,2.92,v(.24),.002,.006,BSTC.RB,2,5);bsPlate(F.on(0,v(.56)),.26,.07);{const D=F.on(0,v(.73));for(const z of[-.17,.17]){D.panel(-.014,.014,-.03+z,.03+z,.03,BSTC.DK,.006,.008);}}
    for(const t of[-.86,-.42,.42,.86]){const D=F.on(t,v(.5));D.tube([0,0,0],[.008,0,0],.03,G.D,16);D.tube([.006,0,0],[.014,0,0],.021,BSTC.BK,14);}
    for(const s of[-1,1]){const a=Math.min(s*1.12,s*1.5),c=Math.max(s*1.12,s*1.5);F.strip(a,c,v(.44),v(.62),.018,BSTC.DK,.005);F.pane(a+.04,c-.04,v(.47),v(.59),.022,ENC.RD,0,1);for(let i=1;i<5;i++)F.post(a+.04+(c-a-.08)*i/5,v(.47),v(.59),.022,.004,'#7a1a12');const H=F.on(s*.62,v(.34));H.tube([0,0,0],[.012,0,0],.044,G.D,18);H.tube([.01,0,0],[.014,0,0],.034,G.L,18);bsBolts(F,v(.13),s*.2,s*.9,3,0,.011);F.band(Math.min(s*1.7,s*2.95),Math.max(s*1.7,s*2.95),[[v(.33),0],[v(.35),.02],[v(.44),.02],[v(.46),0]],BSTC.RB);}
    F.band(-1.7,1.7,[[v(.02),0],[v(.03),.02],[v(.1),.02],[v(.11),0]],BSTC.DK,-.02,3);},
  v_tail(K,w,b,h){const F=bsF(K,w,b,h,0,{one:1,R:.3}),v=s=>-b+b*2*s,G=BAC;F.skin([-b,b]);F.strip(-.93,1.94,v(.07),v(.94),.022,BSTC.DK,.007);F.seal(-.95,1.97,v(.06),v(.95),.012,.012,BSTC.RB);
    const cell=(a,c,y0,y1,g,n)=>{F.strip(a,c,y0,y1,.034,'#5b5f60',.006,1);F.pane(a+.03,c-.03,y0+.012,y1-.012,.038,g,1,1);const m=n||4;for(let i=1;i<m;i++)F.line(a+.03,c-.03,y0+.012+(y1-y0-.024)*i/m,.0385,.0035,shadeHex(g,.62),1,4);};
    cell(-.86,1.86,v(.13),v(.46),ENC.RD,5);cell(-.86,.44,v(.5),v(.68),BSTC.WH,3);cell(.5,1.86,v(.5),v(.68),ENC.AM,3);cell(-.86,1.86,v(.72),v(.9),'#a81f16',3);
    for(const t of[-.3,.4]){const D=F.on(t,v(.295)),r=Math.min(b*.24,.07);D.tube([.03,0,0],[.045,0,0],r,'#5b5f60',18);D.glow([.043,0,0],[.05,0,0],r*.82,'#ff5a3c',16);D.tube([.049,0,0],[.053,0,0],r*.3,'#c02c1c',10);}for(const [t,y] of[[-.9,.1],[-.9,.91],[1.88,.1],[1.88,.91]])F.on(t,v(y)).nut(0,0,.022,.008,BSTC.AL);},
  v_gate(K,w,b,h){const G=BAC,F=bsF(K,w,b,h,0,{R:.01});F.skin([-b,b]);const D=F.on(0,0),W=w-.05,V=b-.035;D.panel(-V-.012,V+.012,-W-.012,W+.012,.004,BSTC.RB,.001,.03);D.panel(-V,V,-W,W,.024,G.M,.01,.03);
    // 打ち出しの枠（左右に1つずつ）と、真ん中の取っ手のくぼみ
    for(const s of[-1,1]){const a=Math.min(s*.34,s*(W-.08)),c=Math.max(s*.34,s*(W-.08));if(c-a>.15){D.panel(-V+.06,V-.06,a,c,.036,G.L,.012,.04);D.panel(-V+.09,V-.09,a+.03,c-.03,.0385,G.M,.002,.03);for(let i=0;i<3;i++)D.panel(-V+.14+(V*2-.28)*i/2-.008,-V+.14+(V*2-.28)*i/2+.008,a+.08,c-.08,.046,G.L,.005,.006);}
      const z=s*(W-.16);D.panel(V-.02,V+.03,z-.06,z+.06,.04,BSTC.G,.006,.012);D.tube([.04,V+.018,z-.075],[.04,V+.018,z+.075],.018,BSTC.G,10);D.nut(V-.002,z-.035,.04,.009,BSTC.AL);D.nut(V-.002,z+.035,.04,.009,BSTC.AL);D.tube([.022,-V+.05,z],[.034,-V+.05,z],.026,'#7a1a12',12);D.glow([.033,-V+.05,z],[.037,-V+.05,z],.02,ENC.RD,12);}
    D.panel(-.085,.085,-.26,.26,.03,G.D,.008,.05);D.panel(-.065,.065,-.24,.24,.032,BSTC.BK,.003,.04);D.cbox(.03,-.005,-.19,.07,.035,.19,.012,BSTC.AL);for(const z of[-.17,.17])D.cbox(.01,-.01,z-.018,.045,.03,z+.018,.005,BSTC.G);D.tube([.03,-.115,0],[.044,-.115,0],.024,BSTC.AL,14);D.tube([.042,-.115,0],[.047,-.115,0],.012,BSTC.BK,8);
    D.bolts(-V+.025,V-.025,-W+.025,W-.025,.024,.42,.007,BSTC.G);},
  v_skirt(K,w,b,h){const G=BAC,F=rvAt(K,h);K.loftZ([-w,w].map(z=>[z,[[0,b],[0,-b],[h-.1,-b],[h-.025,-b+.08],[h,-b+.16],[h,b-.02],[h-.02,b]]]),k=>k===2||k===3?G.D:G.M);bsSk(F,-w,w,b);
    // 荷物入れの扉：厚い縁・下の取っ手・ちょうつがい
    const y0=-b+.22,y1=b*.1-.07;if(w>.4&&y1-y0>.18){const n=Math.max(1,Math.round((w*2-.1)/1.05)),s=(w*2-.1)/n;for(let i=0;i<n;i++){const a=-w+.05+s*i+.025,c=a+s-.05,m=(a+c)/2;F.panel(y0-.012,y1+.012,a-.012,c+.012,.004,BSTC.RB,.001,.035);F.panel(y0,y1,a,c,.02,G.M,.008,.03);if(i%2){F.grille(y0+.09,y1-.06,m-.24,m+.24,5,G.D,{d:.03,f:.02,m:1});}else{F.panel(y0+.1,y1-.05,a+.07,c-.07,.03,G.L,.01,.03);F.panel(y0+.125,y1-.075,a+.095,c-.095,.032,G.M,.002,.02);}
        F.panel(y0+.025,y0+.075,m-.1,m+.1,.024,BSTC.BK,.003,.015);F.cbox(.02,y0+.045,m-.085,.042,y0+.062,m+.085,.006,BSTC.AL);for(const z of[a+.08,c-.08]){F.tube([.018,y1+.004,z-.045],[.018,y1+.004,z+.045],.013,BSTC.G,8);F.tube([.018,y0+.05,z],[.027,y0+.05,z],.016,BSTC.AL,10);}}}
    F.rowZ(-b+.18,-w+.06,w-.06,0,.45,.009,BSTC.G);},
  v_arch(K,w,b,h){const G=BAC,r=Math.min(w-.12,b*2-.28),cy=-b+.1,n=22,P=[[-r,-b]].concat(bsLn(0,1,n).map(k=>{const t=Math.PI*(1-k);return[Math.cos(t)*r,Math.max(-b,cy+Math.sin(t)*r)];}),[[r,-b]]);baArch(K,w,b,h,P);const F=rvAt(K,h);
    // 泥よけの縁：外へ張り出す丸い耳と、黒いゴム
    const A=bsLn(0,1,n).map(k=>{const t=Math.PI*k;return[Math.cos(t),Math.sin(t)];}),ring=S=>K.rings(A.map(([c,s])=>S.map(([q,x])=>[x,cy+s*q,c*q])),S.c||G.L);ring([[r-.006,h-.08],[r-.006,h+.045],[r+.03,h+.055],[r+.075,h+.035],[r+.1,h-.01]]);const E=[[r-.012,h-.02],[r-.012,h+.05],[r+.012,h+.066],[r+.022,h+.05],[r+.012,h-.02]];E.c=BSTC.RB;ring(E);for(let i=0;i<9;i++){const t=Math.PI*(i+.5)/9;K.tube([h+.03,cy+Math.sin(t)*(r+.05),Math.cos(t)*(r+.05)],[h+.055,cy+Math.sin(t)*(r+.05),Math.cos(t)*(r+.05)],.011,BSTC.G,6);}
    const y=b*.2,q=y+.04-cy,e=q<r+.1?Math.sqrt((r+.1)**2-q*q)+.02:.05;for(const s of[-1,1])if(w-e>.05)bsSk(F,s>0?e:-w,s>0?w:-e,b);
    for(const s of[-1,1])if(w-r>.12){F.rowZ(-b+.18,s*(r+.13),s*(w-.03),0,.3,.009,BSTC.G);}},
  v_roof(K,w,b,h){bsRoof(K,w,b,h,0);},v_roofe(K,w,b,h){bsRoof(K,w,b,h,1);},
  v_tri(K,w,b,h){const Q=e=>[[b-e,-w+e*1.6],[b*.45+e*.3,-w+e*1.6],[-b+e,w*.1+e*.2],[-b+e,w-e],[b-e,w-e]],R=(L,c)=>K.rings(L.map(([x,e])=>Q(e).map(([y,z])=>[x,y,z])),c),G=BAC;R([[-.01,0],[h*.7,0],[h,.016]],G.M);R([[h*.5,.03],[h+.012,.034],[h+.018,.044]],BSTC.RB);R([[h*.5,.062],[h+.012,.064]],BSTC.AL);K.rings([[h*.5,.075],[h+.015,.077]].map(([x,e])=>Q(e).map(([y,z])=>[x,y,z])),ENC.GL);
    const x=h+.017,p=(v,c)=>K.plate(v.map(([y,z])=>[x,y,z]),[.003,0,0],c);p([[b-.14,-w*.35],[b-.14,-w*.12],[-b+.16,w*.48],[-b+.16,w*.25]],'#3b5868');p([[b-.14,w*.02],[b-.14,w*.1],[-b+.16,w*.7],[-b+.16,w*.62]],'#3b5868');
    // 引き違いの桟・つまみ・縁のねじ
    K.tube([h+.02,b-.075,w*.18],[h+.02,-b+.09,w*.18],.011,BSTC.RB,6);K.cbox(h+.01,-.03,w*.18+.02,h+.036,.03,w*.18+.045,.004,BSTC.G);const S=Q(.03);S.forEach((a,i)=>{const c=S[(i+1)%S.length],l=Math.hypot(a[0]-c[0],a[1]-c[1]),n=Math.max(1,Math.round(l/.26));for(let k=0;k<n;k++){const u=(k+.5)/n;K.nut(a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,h+.016,.007,BSTC.G);}});},
  v_mir(K,w,b,h){const x0=h*.44,G=BAC,hd=(y0,y1,c,g)=>{const r=Math.min(.06,(y1-y0)*.25),m=[(x0+h)/2,(y0+y1)/2],A=(z,k)=>enRnd([[x0,y0],[h,y0],[h,y1],[x0,y1]],r,4,1).map(([x,y])=>[m[0]+(x-m[0])*k,m[1]+(y-m[1])*k,z]);K.rings([A(-w+.012,.93),A(-w,.97),A(-w+.02,1),A(w*.05,1),A(w*.6,.92),A(w*.92,.74),A(w,.55)],c);K.rings([A(-w-.003,.9),A(-w+.01,.92)],BSTC.BK);K.rings([A(-w-.007,.86),A(-w,.88)],'#a8bcc4');K.plate([[m[0]-.03,m[1]-(y1-y0)*.3,-w-.0085],[m[0]+.005,m[1]-(y1-y0)*.3,-w-.0085],[m[0]+.05,m[1]+(y1-y0)*.3,-w-.0085],[m[0]+.015,m[1]+(y1-y0)*.3,-w-.0085]],[0,0,-.001],'#cfdce0');if(g){K.tube([h-.006,m[1]+(y1-y0)*.12,w*.1],[h+.006,m[1]+(y1-y0)*.12,w*.1],.028,BSTC.DK,12);K.glow([h+.004,m[1]+(y1-y0)*.12,w*.1],[h+.01,m[1]+(y1-y0)*.12,w*.1],.021,ENC.AM,12);}};
    hd(-b*.26,b,G.M,1);hd(-b,-b*.4,BSTC.DK,0);
    // 曲げ管の腕2本と、壁の台
    for(const [y,ty] of[[b*.55,b*.55],[-b*.46,-b*.36]]){K.panel(y-.055,y+.055,-Math.min(.06,w*.6),Math.min(.06,w*.6),.024,BSTC.DK,.008,.02);for(const s of[-1,1]){K.nut(y+s*.036,.03,.024,.009,BSTC.AL);K.nut(y+s*.036,-.03,.024,.009,BSTC.AL);}K.path([[.01,y,0],[x0*.5,y+.01,0],[x0+.05,ty,0]],.021,BSTC.BK,9,4);K.tube([.024,y,0],[.06,y,0],.031,BSTC.G,12);K.tube([x0-.03,ty,0],[x0+.02,ty,0],.03,BSTC.G,12);}K.tube([x0+.05,-b*.42,0],[x0+.05,-b*.2,0],.024,BSTC.BK,10);},
  v_sig(K,w,b,h){const G=BAC,q=Math.min(w,b)*.4;K.panel(-b,b,-w,w,h*.4,BSTC.RB,.004,q);K.panel(-b+.01,b-.01,-w+.01,w-.01,h*.62,BSTC.CH,.006,q*.9);const p=K.panel(-b+.022,b-.022,-w+.022,w-.022,h,ENC.AM,.01,q*.7);cyGlow(p);const n=Math.max(3,Math.round(w*2/.03));for(let i=1;i<n;i++){const z=-w+.03+(w*2-.06)*i/n;K.tube([h,-b+.034,z],[h,b-.034,z],.0035,'#b06a16',4);}for(const s of[-1,1])K.tube([h*.5,0,s*(w-.017)],[h*.62+.006,0,s*(w-.017)],.008,BSTC.G,6);}};
// 裾と泥よけに共通の、黒いゴムの帯（真ん中に光る筋）と、上の雨どめの折り目
function bsSk(F,z0,z1,b){const y=b*.2,G=BAC;F.panel(y-.045,y+.045,z0,z1,.014,BSTC.G,.004,.003);F.panel(y-.036,y+.036,z0,z1,.028,BSTC.RB,.008,.003);F.tube([.027,y,z0],[.027,y,z1],.007,BSTC.AL,6);const n=Math.max(1,Math.round((z1-z0)/.5));for(let i=0;i<n;i++)F.nut(y+.022,z0+(z1-z0)*(i+.5)/n,.027,.007,BSTC.G);F.panel(b-.05,b-.02,z0,z1,.012,G.L,.005,.003);for(const z of[z0,z1])F.panel(-b+.17,y-.05,z-(z===z1?.006:0),z+(z===z1?0:.006),.0015,BSTC.RB,.0005,.001);}
// 肩の丸い屋根：雨どい・横の筋・鋲・換気のふた（end＝前の端を丸く下げる）
function bsRoof(K,w,b,h,end){const G=BAC,R=baTop(K),sec=k=>{const P=[[b,-.4]];for(let i=0;i<=16;i++){const g=Math.PI*i/16,c=Math.cos(g),s=Math.sin(g);P.push([Math.sign(c)*Math.pow(Math.abs(c),.5)*b,h*Math.pow(s,.5)*k]);}P.push([-b,-.4]);return P;};baRoof(R,w,b,h,sec,end,k=>k<0?G.D:G.M);const x1=end?w-.72:w,L=x1+w;
  // 板の継ぎ目：低い当て板と鋲
  const n=Math.max(1,Math.round(L/1.15)),S=sec(1).slice(1,-1);for(let i=0;i<=n;i++){const x=-w+.035+(L-.07)*i/n;R.rings([x-.03,x-.022,x+.022,x+.03].map((u,j)=>S.map(([z,y])=>[u,y+(j%3?.01:-.004),z*(j%3?1.002:1)])),G.L);for(const z of[-.78,-.52,-.26,0,.26,.52,.78]){const y=h*Math.pow(Math.sqrt(Math.max(0,1-Math.pow(Math.abs(z),4))),.5);R.tube([x,y,z*b],[x,y+.018,z*b],.009,BSTC.G,6);}}
  // 縦の打ち出しの筋（補強）
  for(let i=0;i<n;i++){const a=-w+.035+(L-.07)*i/n+.1,c=-w+.035+(L-.07)*(i+1)/n-.1;if(c-a>.2)for(const z of[-.6,-.42,.42,.6]){const y=h*Math.pow(Math.sqrt(1-Math.pow(Math.abs(z),4)),.5);R.rings([[a,.2],[a+.05,1],[c-.05,1],[c,.2]].map(([x,k])=>[[-.045,-.006],[-.026,.013*k],[.026,.013*k],[.045,-.006]].map(([d,e])=>[x,y+e,z*b+d])),G.L);}}
  // 雨どいと、その下の細い灯り
  for(const s of[-1,1]){R.rings([-w,x1].map(x=>[[-.075,b-.01],[-.085,b+.03],[-.04,b+.045],[-.028,b+.03],[-.055,b+.02],[-.03,b-.01]].map(([y,z])=>[x,y,s*z])),G.D);R.cbox(-w,-.39,s>0?b-.004:-b-.012,x1,-.34,s>0?b+.012:-b+.004,.004,BSTC.RB);const m=Math.max(1,Math.round(L/1.6));for(let i=0;i<m;i++){const x=-w+L*(i+.5)/m;R.cbox(x-.05,-.2,s>0?b-.004:-b-.018,x+.05,-.165,s>0?b+.018:-b+.004,.005,BSTC.DK);cyGlow(R.cbox(x-.036,-.195,s>0?b+.014:-b-.024,x+.036,-.17,s>0?b+.024:-b-.014,.003,ENC.AM));}}
  // 換気のふた：低い台・丸い角のふた・持ち上げの金具
  if(!end&&w>.9)for(const x of w>1.7?[-w*.5,w*.5]:[0]){R.cbox(x-.36,h-.02,-.3,x+.36,h+.03,.3,.02,G.D);R.cbox(x-.33,h+.03,-.27,x+.33,h+.07,.27,.03,G.L);R.cbox(x-.24,h+.066,-.18,x+.24,h+.08,.18,.012,G.M);for(const z of[-.2,.2]){R.cbox(x-.39,h+.0,z-.035,x-.3,h+.055,z+.035,.006,BSTC.G);R.tube([x-.36,h+.05,z-.05],[x-.36,h+.05,z+.05],.013,BSTC.AL,8);}}
  if(end){const y=h*.9;for(const s of[-1,1])R.tube([w-.62,y-.05,s*b*.5],[w-.62,y+.05,s*b*.5],.03,BSTC.DK,10);}}
for(const [k,f] of Object.entries(BSS))BKT[k].M=D=>baBlkM(D,(K,w,b,h)=>f(K,w,b,h,D.dr||0));
