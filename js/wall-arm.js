'use strict';
/* ==== 装甲の作り直し（2026-12-22）：装甲板24種類（ARMSTYLES）と、壁に重ねる装甲13種類（WARM） ====
   ・名前・付く高さと厚さ・重さ・保存データ・窓の自動の開き方は今までと同じ。変わるのは形だけ
   ・側面の砲と舳先3種類は、ここでは描かず前の形のまま
   ・a.face＝表の面までの距離（窓はここに付く）、a.tilt＝傾いた面 [下のo,下のy,上のo,上のy]
   ・壁の形（WSHAPES）が曲がっている所では、WARM は前の形で描く（曲面に沿わせるため） */
const WLA={};
// 高さ y0〜y1 を、だいたい s ごとの段に分ける。窓 W=[u0,u1,y0,y1] を横切る継ぎ目は、窓の下か上へずらす
const wlRows=(y0,y1,s,W)=>{const n=Math.max(1,Math.round((y1-y0)/s)),R=[y0];for(let i=1;i<n;i++){let y=y0+(y1-y0)*i/n;if(W&&y>W[2]-.02&&y<W[3]+.02)y=y-W[2]<W[3]-y?W[2]-.02:W[3]+.02;if(y-R[R.length-1]>s*.35&&y1-y>s*.35)R.push(y);}R.push(y1);return R;};
const wlHit=(W,a,b,c,d)=>!!W&&b>W[0]&&a<W[1]&&d>W[2]&&c<W[3];
Object.assign(WLA,{
  // 増加装甲板：角を落とした厚い板を、鉄の桟の上にボルトで留める
  plate(K,a){const {ya,yb,W,R}=a,w=K.W,Y=wlRows(ya+.02,yb-.02,1.05,W);for(const u of[.05,w-.05])K.pan(u-.035,u+.035,ya,yb,0,.05,.68,{b:.006});
    for(let i=0;i<Y.length-1;i++){const p=Y[i]+.008,q=Y[i+1]-.008,h=q-p,t=.94+R()*.1;K.pan(.02,w-.02,p,q,.03,.1,t,{r:.055,b:.02});for(const u of[.085,w-.085])for(const y of h>.7?[p+.09,(p+q)/2,q-.09]:[p+.09,q-.09])K.hex(u,y,.1,.021);
      if(h>.5){const c=(p+q)/2,g=Math.min(.17,h*.2);if(!wlHit(W,.16,w-.16,p+.13,q-.13)){K.pan(.16,w-.16,p+.13,q-.13,.09,.112,t*1.05,{r:.04,b:.012});K.weld(.2,p+.115,w-.2,p+.115,.1,t*.86);if(R()<.5)K.grip(w/2,c-g,.18,.112,0,WLC.G,.045);}}}
    for(const u of[w*.3,w*.7])if(!wlHit(W,u-.05,u+.05,yb-.16,yb-.03))K.eye(u,yb-.12,.1);a.face=.112;},
  // 箱型装甲：前の角を大きく落とした箱。2段ごとに2つに割れる
  block(K,a){const {ya,yb,W,R}=a,w=K.W,Y=wlRows(ya+.02,yb-.02,.54,W);K.pan(.02,w-.02,ya+.03,yb-.03,0,.05,.62,{b:.004});
    for(let i=0;i<Y.length-1;i++){const p=Y[i]+.012,q=Y[i+1]-.012,o=wlHit(W,0,w,p,q),two=!o&&(i%2===1),d=o?.26:two?.225:.25;
      for(const [u,v] of two?[[.03,w/2-.008],[w/2+.008,w-.03]]:[[.03,w-.03]]){const t=.93+R()*.12,m=(u+v)/2;K.pan(u,v,p,q,.04,d,t,{r:.045,b:.045});if(o)continue;K.pan(u+.07,v-.07,q-.105,q-.09,d-.004,d+.004,.6,{b:0});for(const x of[u+.075,v-.075])for(const y of[p+.07,q-.06])K.hex(x,y,d,.017);
        for(const x of two?[m]:[m-.18,m+.18]){K.pan(x-.022,x+.022,q-.15,q-.05,d-.004,d+.02,WLC.G,{b:.005});}if(!two)K.grip(m,(p+q)/2-.05,.16,d,0,WLC.X,.035);}}
    for(const u of[w*.26,w*.74])K.pan(u-.02,u+.02,yb-.05,yb+.02,0,.24,WLC.G,{b:.005});a.face=.26;},
  // 傾斜装甲：三角の支えの上に、分割した厚い板を斜めに置く
  wedge(K,a){const {ya,yb,R}=a,w=K.W,b=ya+.03,t=yb-.02,D=.56,Q=K.tilt(D,b,.03,t+.03),l=Q.L;for(const u of[.09,w/2,w-.09])K.pr([[0,b+.04],[D-.03,b+.04],[.04,t-.06],[0,t-.06]],u-.018,u+.018,WLC.G);
    Q.pan(.02,w-.02,0,l,0,.05,.8,{b:.01});const n=Math.max(1,Math.round(l/.85));for(let i=0;i<n;i++){const p=.02+(l-.04)*i/n+.006,q=.02+(l-.04)*(i+1)/n-.006;Q.pan(.03,w-.03,p,q,.04,.1,.95+R()*.1,{r:.05,b:.018});for(const u of[.095,w/2,w-.095])for(const y of[p+.075,q-.075])if(u!==w/2||!a.any)Q.hex(u,y,.1,.02);}
    K.pan(.02,w-.02,b-.02,b+.05,0,D+.02,.7,{b:.012});K.pan(.03,w-.03,t-.02,t+.06,0,.11,1.06,{b:.012});for(const u of[w*.3,w*.7])K.eye(u,t+.02,.11);
    {const s=(D-.03)/l,c=(t+.03-b)/l;a.tilt=[D+c*.1,b+s*.1,.03+c*.1,t+.03+s*.1];}},
  // 格子装甲：斜めに寝かせた平たい鉄を、柱と三角の腕で壁から離して支える
  slat(K,a){const {ya,yb}=a,w=K.W,s=.38,p=ya+.12,q=yb-.1,h=q-p;for(const u of[.05,w/2,w-.05])K.pan(u-.02,u+.02,p,q,s-.05,s-.005,WLC.G,{b:.006});
    const n=Math.max(3,Math.round(h/.125));for(let i=0;i<=n;i++){const y=p+.03+(h-.06)*i/n;K.pr([[s-.022,y+.018],[s+.05,y-.02],[s+.054,y-.008],[s-.018,y+.03]],0,w,i%n?.86:1.02);}
    for(const u of[.05,w-.05])for(const y of h>.8?[p+.16,q-.12]:[(p+q)/2]){K.pan(u-.05,u+.05,y-.07,y+.07,0,.02,WLC.G,{r:.02,b:.004});K.riv([[u-.03,y-.045],[u+.03,y-.045],[u-.03,y+.045],[u+.03,y+.045]],.02,.012,WLC.S);K.tube([[u,y+.02,0],[u,y+.02,s-.03]],.017,WLC.G,5);if(h>.8)K.tube([[u,y-.05,.01],[u,y+.01,s*.72]],.012,WLC.G,5);}
    for(const u of[.05,w/2,w-.05])K.riv([[u,p+.09],[u,q-.09]],s-.005,.014,WLC.S);a.noWin=1;},
  // 穴あき板：縁を折り返した板に、千鳥の丸い穴
  grille(K,a){const {ya,yb,W}=a,w=K.W,s=.2,p=ya+.05,q=yb-.05;K.frame(.02,w-.02,p,q,.05,s-.03,s+.035,.82,{r:.05});K.pan(.06,w-.06,p+.04,q-.04,s-.01,s+.012,1,{b:.004});
    const F=[],st=.125,nr=Math.floor((q-p-.2)/st);for(let r=0;r<=nr;r++){const y=p+.1+(q-p-.2)*r/Math.max(1,nr);for(let u=r%2?.19:.125;u<w-.1;u+=.13){if(wlHit(W,u,u,y,y))continue;F.push(polyFace(wlCi(u,y,.038,6,.52).map(v=>K.M(v[0],v[1],s+.0145)),'#151513',K.M(u,y,0)));}}if(F.length){const P=partOf(F);P.nd=1;K.out.push(P);}
    for(const u of[.09,w-.09])for(const y of q-p>1.2?[p+.12,(p+q)/2,q-.12]:[p+.1,q-.1]){K.tube([[u,y,0],[u,y,s]],.026,WLC.G,6,{nc:1});K.hex(u,y,s+.012,.022);}K.pan(.1,w-.1,q-.012,q+.02,0,s,.75,{b:.006});a.face=s+.036;},
  // 爆発反応装甲：くさびの箱を金具で並べる。欠けた所は留め金が見える
  era(K,a){const {ya,yb,W,R}=a,w=K.W,p=ya+.03,q=yb-.03,n=Math.max(1,Math.round((q-p)/.3)),h=(q-p)/n,c=(w-.04)/3;K.pan(.015,w-.015,p,q,0,.035,.66,{b:.006});
    for(let r=0;r<n;r++){const y=p+r*h;for(let i=0;i<3;i++){const u=.02+i*c;if(R()<.05&&!W){K.hex(u+c*.3,y+h*.5,.035,.018);K.hex(u+c*.7,y+h*.5,.035,.018);continue;}const t=.9+R()*.2;K.pr([[.03,y+.012],[.115,y+.02],[.15,y+.04],[.125,y+h-.02],[.03,y+h-.012]],u+.008,u+c-.008,t);
        K.riv([[u+.05,y+.075,.146],[u+c-.05,y+.075,.146]],0,.015,WLC.S);K.pan(u+c/2-.035,u+c/2+.035,y+h-.05,y+h-.012,.11,.142,WLC.G,{b:.005});}}a.face=.15;},
  // 鋳造ブロック：角の丸いふくらんだ塊
  pillow(K,a){const {ya,yb,W,R}=a,w=K.W,Y=wlRows(ya+.03,yb-.03,.6,W);K.pan(.02,w-.02,ya+.02,yb-.02,0,.04,.66,{b:.004});
    for(let i=0;i<Y.length-1;i++){const p=Y[i]+.01,q=Y[i+1]-.01,t=.96+R()*.1,F=[[0,.02],[0,.1],[.022,.15],[.06,.185],[.12,.205]],L=F.map(([d,o])=>wlRR(.03+d,w-.03-d,p+d,q-d,Math.max(.03,.1-d*.4),3).map(v=>K.M(v[0],v[1],o))),f=[],h=shadeHex(K.B,t),rf=K.M(w/2,(p+q)/2,0);
      for(let k=0;k<L.length-1;k++)for(let j=0;j<L[k].length;j++){const e=(j+1)%L[k].length;f.push(polyFace([L[k][j],L[k][e],L[k+1][e],L[k+1][j]],h,rf));}f.push(polyFace(L[4],h,rf));const P=partOf(f);P.sm=1;K.out.push(P);
      if(wlHit(W,.1,w-.1,p,q))continue;for(const u of[.16,w-.16]){K.disc(u,(p+q)/2,.034,.16,.203,.8,8,{b:0});K.hex(u,(p+q)/2,.203,.02);}if(q-p>.4)K.tube(wlBend([[w/2-.05,q-.13,.19],[w/2-.05,q-.13,.25],[w/2+.05,q-.13,.25],[w/2+.05,q-.13,.19]],.03,2),.013,WLC.G,5);}
    a.face=.206;},
  // 鋲打ち装甲板：継ぎ目に当て板を重ね、丸い鋲をびっしり打つ
  bolted(K,a){const {ya,yb,W,R}=a,w=K.W,Y=wlRows(ya+.03,yb-.03,.75,W);K.pan(.02,w-.02,ya+.03,yb-.03,0,.06,.94,{b:.008});
    for(let i=0;i<Y.length-1;i++){const p=Y[i],q=Y[i+1],s=w*(i%2?.62:.36);if(!wlHit(W,s-.05,s+.05,p,q)){K.pan(s-.05,s+.05,p+.04,q-.04,.05,.08,1.04,{b:.008});K.row(s-.03,p+.09,s-.03,q-.09,.08,.13);K.row(s+.03,p+.09,s+.03,q-.09,.08,.13);}
      if(R()<.7&&q-p>.5){const u=i%2?.12:w-.38,y=p+(q-p)*.3;if(!wlHit(W,u-.03,u+.29,y-.03,y+.25)){K.pan(u,u+.26,y,y+.22,.05,.078,.88,{r:.04,b:.008});K.riv([[u+.035,y+.035],[u+.225,y+.035],[u+.035,y+.185],[u+.225,y+.185]],.078);}}}
    for(let i=0;i<Y.length;i++){const y=Y[i],e=i===0?.04:i===Y.length-1?-.04:0;K.pan(.015,w-.015,y+e-.045,y+e+.045,.05,.085,1.02,{b:.01});K.row(.06,y+e,w-.06,y+e,.085,.11,.015);}
    for(const u of[.045,w-.045])K.row(u,ya+.16,u,yb-.16,.06,.14);a.face=.086;},
  // 重ね板スカート：上のちょうつがいから下がる3枚の板。下はゴム
  skirtw(K,a){const {ya,yb,W,R}=a,w=K.W,c=w/3;K.tube([[0,yb-.075,.05],[w,yb-.075,.05]],.024,WLC.G,7);K.pan(0,w,yb-.045,yb-.015,0,.09,.7,{b:.008});
    for(let i=0;i<3;i++){const o=i%2?.075:.035,u=i*c+(i%2?-.012:.008),v=(i+1)*c+(i%2?.012:-.008),y=ya+.1+R()*.03,t=.93+R()*.14;K.pan(Math.max(0,u),Math.min(w,v),y,yb-.1,o-.02,o+.03,t,{r:.035,b:.01});K.pan(Math.max(.01,u+.012),Math.min(w-.01,v-.012),ya+.02,y+.05,o-.012,o+.012,WLC.RB,{b:.004});
      const m=(u+v)/2;for(const x of[m-.07,m+.07])K.pan(x-.022,x+.022,yb-.17,yb-.05,o+.02,o+.045,WLC.G,{b:.006});K.riv([[m-.07,yb-.14],[m+.07,yb-.14]],o+.045,.012,WLC.S);if(!wlHit(W,m-.03,m+.03,y+.12,yb-.26))K.pan(m-.022,m+.022,y+.12,yb-.26,o+.025,o+.05,t*.92,{b:.012});K.riv([[u+.045,y+.09],[v-.045,y+.09],[m,y+.06]],o+.03,.014,WLC.S);}
    a.face=.106;},
  // 空間装甲：縁を折った外板を、筋かいの入った腕で浮かせる
  spaced(K,a){const {ya,yb,W,R}=a,w=K.W,s=.25,p=ya+.04,q=yb-.04,h=q-p;for(const u of[.12,w-.12])for(const y of h>1.2?[p+.14,(p+q)/2,q-.14]:[p+.12,q-.12]){K.pan(u-.05,u+.05,y-.05,y+.05,0,.016,WLC.G,{b:.004});K.tube([[u,y,0],[u,y,s+.022]],.02,WLC.G,6,{nc:1});K.hex(u,y,s+.034,.022);K.pan(u-.045,u+.045,y-.045,y+.045,s+.02,s+.034,.82,{r:.02,b:.005});}
    if(h>.8)for(const u of[.12,w-.12])K.tube([[u,p+.18,.01],[u,(p+q)/2-.04,s]],.011,WLC.G,5,{nc:1});K.pan(.02,w-.02,p,q,s-.012,s+.022,.98,{r:.05,b:.008});K.frame(.02,w-.02,p,q,.03,s-.05,s+.032,1.06,{r:.05});
    if(h>1&&!wlHit(W,.1,w-.1,(p+q)/2+.1,(p+q)/2+.2))K.pr([[s+.018,p+h*.3-.05],[s+.05,p+h*.3-.02],[s+.05,p+h*.3+.02],[s+.018,p+h*.3+.05]],.06,w-.06,.9);a.face=s+.035;},
  // 波板装甲：本物の台形の波
  ribbed(K,a){const {ya,yb}=a,w=K.W,p=ya+.05,q=yb-.05,n=7,c=(w-.04)/n,F=[],h=[1,.94,1.05,.94].map(t=>hx(shadeHex(K.B,t)));for(let i=0;i<n;i++){const u=.02+i*c,S=[[u,.03],[u+c*.2,.03],[u+c*.38,.085],[u+c*.82,.085],[u+c,.03]];for(let k=0;k<4;k++)F.push(polyFace([K.M(S[k][0],p,S[k][1]),K.M(S[k+1][0],p,S[k+1][1]),K.M(S[k+1][0],q,S[k+1][1]),K.M(S[k][0],q,S[k][1])],h[k],K.M(u+c*.6,(p+q)/2,-1)));F.push(polyFace([K.M(S[1][0],q,.03),K.M(S[4][0],q,.03),K.M(S[3][0],q,.085),K.M(S[2][0],q,.085)],h[0],K.M(u,p,.05)));}
    K.out.push(partOf(F));for(const u of[.012,w-.012])K.pan(u-.012,u+.012,p,q,0,.07,.8,{b:.006});for(const y of q-p>1.2?[p,ya+(yb-ya)*.36,q]:[p,q]){K.pan(.01,w-.01,y-.035,y+.035,.0,.105,.74,{b:.01});K.row(.02+c*.6,y,w-.02-c*.4,y,.105,c,.014,WLC.S);}a.face=.106;},
  // 点検ハッチ付き：厚い板に、縁の付いたふた
  hatchp(K,a){const {ya,yb,W}=a,w=K.W,h=yb-ya,p=ya+Math.max(.12,h*.14),q=Math.min(yb-.12,p+.86,W?W[2]-.04:9e9);K.pan(.02,w-.02,ya+.03,yb-.03,0,.07,.97,{r:.05,b:.015});for(const u of[.075,w-.075])for(const y of[ya+.1,yb-.1])K.hex(u,y,.07,.02);
    if(q-p>.24){K.frame(.13,w-.13,p,q,.045,.06,.1,.84,{r:.07,n:2});K.pan(.185,w-.185,p+.055,q-.055,.06,.105,1.06,{r:.045,n:2,b:.014});K.pan(.27,w-.27,p+.15,q-.15,.1,.114,.98,{r:.03,b:.008});for(const y of[p+.17,q-.17])K.hinge(.165,y,.1,1,.055,.11);for(const y of[p+.14,q-.14]){K.disc(w-.235,y,.026,.1,.125,WLC.S,8);K.pan(w-.25,w-.15,y-.012,y+.012,.12,.137,WLC.G,{b:.004});}K.grip(w-.29,(p+q)/2,.2,.112,1,WLC.S);}
    if(yb-q>.5)K.weld(.06,q+.12,w-.06,q+.12,.07);a.face=.072;},
  // 工具ラック：掛け金の付いた横木に、本物の形の工具
  toolrack(K,a){const {ya,yb,h}=a,w=K.W,y=Math.min(yb-.42,ya+h*.55),z=Math.max(ya+.06,y-.52);K.B='#6a6a4a';for(const b of[y-.28,y+.2]){K.pan(.02,w-.02,b-.03,b+.03,0,.035,WLC.G,{b:.006});for(const u of[.05,w-.05])K.riv([[u,b]],.035,.014,WLC.S);}
    const cl=(u,b)=>{K.pan(u-.035,u+.035,b-.018,b+.018,.03,.1,WLC.X,{b:.006});};
    K.tube([[.11,z,.075],[.11,y+.3,.075]],.015,WLC.WD,6);K.tube([[.06,z,.075],[.16,z,.075]],.014,WLC.G,5);K.poly([[.045,y+.32],[.175,y+.32],[.165,y+.12],[.11,y+.05],[.055,y+.12]].map(([u,v])=>[u,2*y+.37-v+.05]),.06,.09,'#6f726c',{b:.012});
    K.tube([[.27,z+.04,.075],[.27,y+.36,.075]],.015,WLC.WD,6);K.poly([[.255,y+.4],[.255,y+.25],[.29,y+.28],[.37,y+.22],[.38,y+.33],[.37,y+.43],[.29,y+.37]].slice(1),.06,.092,'#8a3a28',{b:.01});
    K.tube([[.46,z+.02,.075],[.46,y+.34,.075]],.014,WLC.WD,6);K.pan(.39,.53,y+.3,y+.39,.045,.11,'#5c5f5a',{r:.02,b:.012});K.tube(wlBend([[.58,z+.02,.07],[.58,y+.3,.07],[.63,y+.38,.07]],.06,2),.012,WLC.S,6);
    for(const u of[.11,.27,.46,.58])for(const b of[y-.28,y+.2])cl(u,b);
    {const u=w-.22,b=y-.24;K.B='#56633a';K.pan(u-.13,u+.13,b,b+.36,.035,.17,1,{r:.05,n:2,b:.03});for(const s of[-1,1])K.tube([[u-.09*s,b+.05,.172],[u+.09*s,b+.29,.172]],.011,.85,4);K.tube(wlBend([[u-.08,b+.34,.1],[u-.08,b+.42,.1],[u+.06,b+.42,.1],[u+.06,b+.34,.1]],.03,2),.012,.9,5);K.pan(w-.37,w-.07,b+.15,b+.185,.03,.182,WLC.X,{b:.005});}
    {const u=w-.24,b=y+.17;K.lathe(u,.1,[[0,b],[.055,b],[.058,b+.26],[.03,b+.31],[.018,b+.31],[.018,b+.35],[0,b+.35]],WLC.RD,10);K.tube([[u,b+.34,.1],[u+.07,b+.36,.1]],.01,WLC.X,5);cl(u,b+.08);}a.face=.1;},
  // 金網かご：丸い管の枠・ひし形の金網・中に巻いた布と袋
  mesh(K,a){const {ya,yb,R}=a,w=K.W,p=ya+.05,q=yb-.05,D=.29;K.pan(.03,w-.03,p-.01,p+.02,0,D,WLC.G,{b:.006});for(const u of[.03,w-.03])K.tube(wlBend([[u,p,0],[u,p,D],[u,q,D],[u,q,0]],.05,2),.017,WLC.G,6);for(const y of[p,(p+q)/2,q])K.tube([[.03,y,D],[w-.03,y,D]],.015,WLC.G,6);
    const st=.15,H=q-p,A=.045,B=w-.045;for(const s of[1,-1])for(let c=A-H;c<B;c+=st){let x=[c,s>0?p:q],y=[c+H,s>0?q:p];if(x[0]<A)x=[A,x[1]+s*(A-x[0])];if(y[0]>B)y=[B,y[1]-s*(y[0]-B)];if(y[0]-x[0]>.02)K.tube([[x[0],x[1],D],[y[0],y[1],D]],.006,'#6a6c66',3,{nc:1});}
    let y=p+.03,k=0;const C=['#6a6a44','#7a5c3c','#4e5c4a'];while(y+.24<Math.min(q,p+1.25)){const r=.095+R()*.02;K.tube([[.09,y+r,.14],[w-.09,y+r,.14]],r,C[k++%3],9);for(const u of[w*.3,w*.7])K.tube([[u-.012,y+r,.14],[u+.012,y+r,.14]],r+.008,WLC.X,9,{nc:1});y+=r*2+.01;}a.face=D+.02;},
  // 外付けケース：受け台に、ふたと留め具の付いた箱2つを帯で締める
  cases(K,a){const {ya,yb,h,R}=a,w=K.W,s=h>1.5?ya+.4:ya+.04,c=Math.min(.95,yb-s-.12);K.B='#5a5c50';K.pan(.02,w-.02,s,s+.05,0,.44,WLC.G,{b:.01});K.pan(.02,w-.02,s+.04,s+.1,.42,.445,WLC.G,{b:.006});for(const u of[.1,w-.1])K.pr([[0,Math.max(ya,s-.3)],[.05,Math.max(ya,s-.3)],[.4,s],[0,s]],u-.015,u+.015,WLC.G);
    for(let i=0;i<2;i++){const u=.035+i*(w/2-.02);K.crate(u,u+w/2-.05,s+.05,s+.05+c*(i?1:.9),.03,.41,PAL[Math.floor(R()*PAL.length)]);}K.pan(.02,w-.02,s+c*.32,s+c*.32+.03,.0,.418,WLC.X,{b:.004});for(const u of[w*.27,w*.73])K.pan(u-.025,u+.025,s+c*.32-.012,s+c*.32+.042,.41,.43,WLC.S,{b:.005});},
  // 予備履帯：つながった履板（すべり止めの山・両はしのピン・真ん中の穴）
  spare(K,a){const {ya,yb}=a,w=K.W,t=yb-.08,n=Math.max(2,Math.floor((t-.1-ya)/.2));K.B='#5a564c';K.pan(.04,w-.04,t-.07,t,0,.1,WLC.G,{b:.01});for(const u of[.13,w-.13]){K.pan(u-.03,u+.03,t-.13,t+.01,0,.12,WLC.G,{b:.008});K.hex(u,t-.035,.12,.02);}
    for(let i=0;i<n;i++){const y=t-.175-i*.2,o=i%2?.03:.045,h=.085;K.pan(.14,w-.14,y-h,y+h,o,o+.06,'#5a564c',{sl:.012});for(const e of[-.045,.045])K.pr([[o+.055,y+e-.022],[o+.095,y+e-.008],[o+.095,y+e+.008],[o+.055,y+e+.022]],.18,w-.18,'#66625a');K.tube([[.085,y+h+.012,o+.03],[w-.085,y+h+.012,o+.03]],.017,'#3a3834',5);K.dot([w*.32,w*.5,w*.68].map(u=>[u,y]),o+.058,.022,WLC.X);}
    const y=t-.175-(n-1)*.2-.11;K.pan(.1,w-.1,y-.02,y+.02,0,.12,WLC.G,{b:.008});},
  // 灯火・センサー：機器の板・守りの付いた灯り・のぞき窓の箱・電線の管
  sensor(K,a){const {ya,yb,h}=a,w=K.W,p=ya+.08,q=yb-.08;K.pan(.05,w-.05,p,q,0,.045,.9,{r:.06,b:.012});for(const u of[.1,w-.1])for(const y of[p+.055,q-.055])K.hex(u,y,.045,.018);const y=Math.min(q-.2,ya+Math.max(.28,h*.76));
    K.pan(.13,.56,y-.075,y+.095,.04,.085,.78,{r:.03,b:.014});for(let i=0;i<3;i++)K.lamp(.2+i*.145,y+.01,.08,.045,'#5fe0e8',{n:7,d:.04,g:i===1?.35:.1});K.pan(.12,.57,y+.09,y+.11,.04,.15,.72,{b:.006});
    {const u=w-.24;K.disc(u,y,.075,.04,.075,WLC.G,8);K.disc(u,y,.055,.07,.16,WLC.AM,9,{em:1,glow:.35,b:.03});for(const t of[.4,1.97,3.54,5.11]){const c=Math.cos(t)*.07,s=Math.sin(t)*.07;K.tube(wlBend([[u+c,y+s,.07],[u+c*.9,y+s*.9,.18],[u,y,.19]],.03,1),.007,WLC.S,3);}}
    const b=ya+Math.max(.2,h*.36);if(b+.14<y-.1){K.pan(.2,.58,b-.13,b+.13,.04,.26,'#4a4c44',{r:.04,b:.03});K.pan(.28,.5,b-.05,b+.07,.25,.268,'#1b2a30',{r:.02,b:.004});K.pan(.31,.47,b-.02,b+.05,.262,.272,'#3fb8d8',{em:1,glow:.15,b:0});K.pan(.24,.54,b+.1,b+.125,.2,.33,WLC.G,{b:.006});K.lou(.25,.53,b-.115,b-.06,2,.255,.015,WLC.X);}
    K.tube(wlBend([[w-.14,p+.05,.07],[w-.14,q-.02,.07],[w-.14,q+.05,.0]],.04,2),.016,WLC.X,6);K.tube(wlBend([[.58,b,.1],[w-.14,b,.1],[w-.14,b+.16,.07]],.06,2),.012,WLC.X,5);for(const v of[.2,.5,.8])K.pan(w-.175,w-.105,p+(q-p)*v-.014,p+(q-p)*v+.014,.04,.09,WLC.S,{b:.004});},
  // 荷物棚（横長・縦長）：今までのセーブに付いている物
  caserack(K,a){const {ya,yb,h,R}=a,w=K.W,n=Math.max(1,Math.min(3,Math.floor((h-.1)/.55))),r=(h-.1)/n;for(const u of[.03,w-.03])for(const o of[.02,.48])K.pan(u-.018,u+.018,ya+.02,yb-.02,o-.018,o+.018,WLC.G,{b:.005});
    for(let i=0;i<n;i++){const y=ya+.05+i*r;K.pan(.02,w-.02,y,y+.04,0,.49,WLC.G,{b:.008});for(let j=0;j<2;j++){const u=.055+j*(w/2-.04);K.crate(u,u+w/2-.07,y+.04,y+r-.06,.03,.46,PAL[Math.floor(R()*PAL.length)]);}K.tube([[.03,y+r*.42,.49],[w-.03,y+r*.42,.49]],.011,WLC.S,5);}},
  jerry(K,a){const {ya,yb,h,R}=a,w=K.W;for(const u of[.03,w-.03])for(const o of[.02,.48])K.pan(u-.018,u+.018,ya+.02,yb-.02,o-.018,o+.018,WLC.G,{b:.005});K.pan(.02,w-.02,ya+.03,ya+.08,0,.5,WLC.G,{b:.008});const c=(w-.1)/3;for(let i=0;i<3;i++){const u=.05+i*c;K.crate(u+.01,u+c-.01,ya+.08,ya+.08+Math.min(h-.2,1.5),.03,.46,PAL[Math.floor(R()*PAL.length)]);}K.tube([[.03,ya+h*.45,.49],[w-.03,ya+h*.45,.49]],.014,WLC.S,6);},
  // 張り出し荷台：筋かいで支えた台・縁の手すり・波板のコンテナを積む
  overhang(K,a){const {ya,yb,R}=a,w=K.W,D=1,p=ya+.05;K.pan(0,w,p,p+.08,0,D,WLC.G,{b:.015});for(let i=0;i<5;i++)K.pan(0,w,p+.08,p+.092,.08+i*.18,.2+i*.18,'#5a5c56',{b:0});for(const u of[.06,w-.06]){K.tube([[u,Math.max(ya,p-.02),D-.06],[u,p-.02,D-.06]],.02,WLC.G,5);K.pr([[0,Math.max(ya-.5,p-.55)],[.05,Math.max(ya-.5,p-.55)],[D-.08,p-.04],[D-.08,p],[0,p]],u-.02,u+.02,WLC.G);}
    const n=Math.max(1,Math.min(3,Math.floor((yb-p-.1)/.5)));for(let i=0;i<n;i++){const y=p+.09+i*.5,q=y+.497;K.B=PAL[Math.floor(R()*PAL.length)];K.pan(.04,w-.04,y,q,.08,D-.1,.86,{b:.006});for(const u of[.045,w-.045])for(const o of[.1,D-.12])K.pan(u-.03,u+.03,y,q,o-.03,o+.03,1.05,{b:.008});for(const v of[y+.025,q-.025])K.pan(.04,w-.04,v-.025,v+.025,.08,D-.085,1.05,{b:.008});
      for(let j=0;j<6;j++){const u=.12+(w-.24)*(j+.5)/6;K.pan(u-.036,u+.036,y+.06,q-.06,D-.11,D-.085,.98,{b:.015});}for(const u of[.045,w-.045])for(const v of[y+.02,q-.02])K.pan(u-.035,u+.035,v-.02,v+.02,D-.1,D-.07,WLC.X,{b:.004});}
    K.tube(wlBend([[.03,p+.08,D-.03],[.03,p+.42,D-.03],[w-.03,p+.42,D-.03],[w-.03,p+.08,D-.03]],.06,3),.018,WLC.Y,6);K.tube([[.03,p+.25,D-.03],[w-.03,p+.25,D-.03]],.013,WLC.Y,5);},
  // 予備転輪：ゴムの厚み・皿のへこみ・抜き穴のある輪を、十字の押さえで留める
  sparewheel(K,a){const {ya,yb,h}=a,w=K.W,r=Math.min(.42,h*.3,w*.44),n=h>1.4?2:1;K.pan(.05,w-.05,ya+.1,Math.min(yb-.06,ya+.2+n*(r*2+.12)),0,.05,.72,{r:.06,b:.012});
    for(let i=0;i<n;i++){const y=ya+.15+r+i*(r*2+.12),u=w/2;if(y+r>yb)break;K.ring(wlCi(u,y,r,20),wlCi(u,y,r*.78,20),.04,.2,WLC.RB,{sm:1});K.ann(u,y,r*.79,r*.68,.04,.19,'#77735a',20,{ob:.1});K.disc(u,y,r*.7,.05,.13,'#625f49',20,{b:0});for(let k=0;k<6;k++){const t=(k+.5)/6*TAU;K.disc(u+Math.cos(t)*r*.5,y+Math.sin(t)*r*.5,r*.1,.12,.134,WLC.X,8,{b:0});}
      K.disc(u,y,r*.3,.12,.185,'#7d795e',14,{b:.03});for(let k=0;k<8;k++){const t=k/8*TAU;K.hex(u+Math.cos(t)*r*.22,y+Math.sin(t)*r*.22,.184,.014);}K.pan(u-r*.62,u+r*.62,y-.025,y+.025,.18,.215,WLC.G,{b:.008});K.pan(u-.025,u+.025,y-r*.62,y+r*.62,.18,.212,WLC.G,{b:.008});K.hex(u,y,.212,.034);}},
  ladder(K,a){const {ya,yb}=a,w=K.W,o=.15;for(const s of[-1,1]){const u=w/2+s*.2;K.tube(wlBend([[u,ya,o],[u,yb+.5,o],[u,yb+.6,o-.1]],.08,3),.02,WLC.S,7);for(const y of[ya+.3,yb-.2]){K.tube([[u,y,0],[u,y,o]],.014,WLC.G,5);K.pan(u-.04,u+.04,y-.04,y+.04,0,.014,WLC.G,{b:.004});}}for(let y=ya+.2;y<yb+.45;y+=.29)K.tube([[w/2-.2,y,o],[w/2+.2,y,o]],.015,WLC.S,6);},
  // 衝角（押し板）：くぼんだ押し板・縦の骨・下の刃・作業灯
  ram(K,a){const {ya,yb,R}=a,w=K.W,D=.5,p=ya+.06,q=yb-.06,h=q-p;K.pan(.02,w-.02,p,q,0,D-.12,.8,{b:.02});const C=[[D+.1,0],[D-.02,.16],[D-.07,.36],[D-.07,.6],[D-.02,.82],[D+.09,1]];for(let i=0;i<5;i++){const [o,t]=C[i],[e,v]=C[i+1],Q=K.tilt(o,p+h*t,e,p+h*v);Q.pan(.01,w-.01,0,Q.L,-.09,0,.95+.03*i,{b:0});if(i&&i<4)Q.row(.07,Q.L*.5,w-.07,Q.L*.5,0,.28,.017,WLC.S);}
    for(const u of[.05,w/2,w-.05])for(let i=0;i<5;i++){const [o,t]=C[i],[e,v]=C[i+1],Q=K.tilt(o,p+h*t,e,p+h*v);Q.pan(u-.03,u+.03,-.004,Q.L+.004,-.02,.028,.82,{b:.008});}
    K.pr([[D-.05,p-.06],[D+.2,p-.05],[D+.18,p-.01],[D+.06,p+.12],[D-.05,p+.12]],0,w,WLC.G);K.row(.08,p+.05,w-.08,p+.05,D+.115,.2,.02,WLC.S);K.pan(.0,w,q-.03,q+.04,D-.02,D+.12,1.08,{b:.015});for(const u of[.12,w-.12]){K.pan(u-.03,u+.03,q+.02,q+.07,D-.06,D+.02,WLC.G,{b:.006});K.lamp(u,q+.12,D-.02,.055,WLC.LT,{n:12});}}
});
// 傾いた大きな装甲3種類（裾広がり・上張り出し・くの字）：箱の上に、段に分けた厚い板を張る
function wlSlope(K,a,st,dep,bot){const {ya,yb,h}=a,w=K.W,D=dep,r=Math.min(.45,h*.25)*Math.min(1,D/.8+.2),ym=(ya+yb)/2,c=K.sub((u,y,o)=>[u,y,o]);
  const pr=st==='slopeDown'?[[0,ya],[D,yb-r],[D-.12,yb],[0,yb]]:st==='slopeBoth'?[[0,yb],[D,ym+.08],[D,ym-.08],[bot,ya]]:[[0,yb],[D,ya+r],[D-.12,ya],[bot,ya]];c.pr(pr,.008,w-.008,.8);
  const FS=st==='slopeDown'?[[pr[0],pr[1],0],[pr[1],pr[2],1]]:st==='slopeBoth'?[[pr[3],pr[2],0],[pr[1],pr[0],0]]:[[pr[1],pr[0],0],[pr[2],pr[1],1]];
  for(const [A,E,nose] of FS){const Q=K.tilt(A[0],A[1],E[0],E[1]),l=Q.L;if(l<.08)continue;const n=nose?1:Math.max(1,Math.round(l/.85));for(let i=0;i<n;i++){const p=l*i/n+.012,q=l*(i+1)/n-.012,two=!nose&&(i+(st==='slopeDown'?1:0))%2===0&&!a.any;
      for(const [u,v] of two?[[.012,w/2-.006],[w/2+.006,w-.012]]:[[.012,w-.012]]){Q.pan(u,v,p,q,-.01,.03,(nose?.9:.96)+a.R()*.09,{r:Math.min(.045,(q-p)*.2),b:.013});if(q-p>.2)for(const x of[u+.06,v-.06])for(const y of[p+.065,q-.065])Q.hex(x,y,.03,.018);}
      if(!two&&!nose&&!a.any&&q-p>.45){Q.pan(w/2-.2,w/2+.2,(p+q)/2-.13,(p+q)/2+.13,.02,.046,1.04,{r:.03,b:.01});Q.grip(w/2,(p+q)/2,.16,.046,0,WLC.G,.04);}}}
  if(st==='slope')for(const u of[w*.25,w*.75])K.pan(u-.05,u+.05,ya-.015,ya+.06,D-.14,D+.01,WLC.G,{b:.01});
  if(st==='slopeBoth'){K.pan(.0,w,ym-.085,ym+.085,D-.02,D+.05,.86,{b:.02});K.row(.07,ym,w-.07,ym,D+.05,.17,.018,WLC.S);}
  if(st==='slopeDown')for(const u of[w*.3,w*.7])K.eye(u,yb-.05,Math.max(0,D-.1));
  const F=st==='slopeBoth'?[pr[1],pr[0]]:st==='slope'?[pr[1],pr[0]]:[pr[0],pr[1]];return[F[0][0],F[0][1],F[1][0],F[1][1]];}
{const _a=armorDesign;armorDesign=function(out,g,ya,yb,off,st,seed,opt){const f=WLA[st],sl=isSlope(st);if(!f&&!sl)return _a.apply(this,arguments);
  const R=rng(seed||1),base=mixHex(CAB,'#4e4c3a',.15+R()*.25),TT=opt&&opt.T||1,wst=opt&&opt.wst,win=opt&&!wst&&opt.win,s=wst&&WSHAPE[wst],K=wlEdge(out,g,off,base,sl?1:TT),m=.1,y0=opt&&opt.y0;
  const W=s&&y0!=null?[(s.t?s.t[0]:.2)*K.W-m,(s.t?s.t[1]:.8)*K.W+m,y0+(s.y?s.y[0]:1.1)-m,y0+(s.y?s.y[1]:1.75)+m]:win?[.02,K.W-.02,(opt.yc||(ya+yb)/2)-.36,(opt.yc||(ya+yb)/2)+.36]:null,a={ya,yb,h:yb-ya,W,any:!!W,R,out,g,off,TT};
  if(sl){const o=opt||{depth:.86},t=wlSlope(K,a,st,o.depth,(o.bot==null?off:o.bot)-off),w=wst?AM_WMAP[wst]||4:o.win;if(w)armWindow(out,g,[off+t[0]+.03,t[1],off+t[2]+.03,t[3]],y0!=null&&wst?y0+1.4:o.yc||(ya+yb)/2,w);return;}
  f(K,a);if(a.noWin||!(wst||win)||a.face==null&&!a.tilt)return;const T=a.tilt&&[off+a.tilt[0]*TT,a.tilt[1],off+a.tilt[2]*TT,a.tilt[3]];
  if(wst){if(T)armWindow(out,g,T,y0+1.4,AM_WMAP[wst]||4);else armAutoWin(out,g,y0,wst,off+a.face*TT);}
  else if(ARMWIN_OK(st))armWindow(out,g,T||[off+a.face*TT,ya,off+a.face*TT,yb],opt.yc||(ya+yb)/2,win);};}

/* ---- 壁に重ねる装甲（1区切り＝高さ0.8m。いちばん数が多いので、軽く作る） ---- */
const WLW={
  plates(K,c,p,q){const w=K.W,m=(p+q)/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const u=.012+i*(w/2),v=u+w/2-.024,a=j?m+.008:p+.012,b=j?q-.012:m-.008;K.pan(u,v,a,b,0,.058,.94+((i*2+j+c.band)%4)*.035,{sl:.016});K.dot([[u+.055,a+.055],[v-.055,a+.055],[u+.055,b-.055],[v-.055,b-.055]],.058,.019);}},
  applique(K,c,p,q){const w=K.W,a=p+.04,b=q-.04;for(const u of[w*.25,w*.75])K.pan(u-.045,u+.045,a+.08,b-.08,0,.13,WLC.G,{sl:.001});for(let i=0;i<2;i++){const u=i*w/2+.006,v=u+w/2-.012;K.pan(u,v,a,b,.12,.215,.97+((i+c.band)%2)*.06,{r:.06,sl:.03});K.riv([[u+.095,a+.095],[v-.095,a+.095],[u+.095,b-.095],[v-.095,b-.095]],.215,.021,WLC.S);}K.pan(0,w,b-.012,b+.022,.0,.17,.78,{sl:.004});},
  slat(K,c,p,q){const w=K.W,s=.29,a=p+.02,b=q-.02;for(const u of[.04,w-.04]){K.pan(u-.022,u+.022,a,b,s-.045,s,WLC.G,{b:.005});for(const y of[a+.14,b-.12]){K.tube([[u,y,0],[u,y,s-.02]],.015,WLC.G,5,{nc:1});K.pan(u-.04,u+.04,y-.04,y+.04,0,.014,WLC.G,{b:.003});}}for(let k=0;k<6;k++){const y=a+.05+(b-a-.1)*k/5;K.pr([[s-.02,y+.016],[s+.045,y-.018],[s+.05,y-.006],[s-.015,y+.028]],0,w,.88+(k%3)*.06);}},
  corner(K,c,p,q){const w=K.W,a=p+.015,b=q-.015;K.B=WA_S;for(const s of[0,1]){const U=(x,y)=>s?[w-y,w-x]:[x,y];K.pan(...U(0,.2),a,b,0,.075,.82,{sl:.018});K.pan(...U(0,.075),a,b,.06,.12,.92,{sl:.018});K.riv([[U(.14,.14)[0],a+.11],[U(.14,.14)[0],b-.11]],.075,.02,WLC.S);K.poly(s?[[w-.2,b],[w-.34,b],[w-.2,b-.16]]:[[.2,b],[.2,b-.16],[.34,b]],0,.05,.8,{b:0});}K.pan(.2,w-.2,b-.095,b,0,.065,.86,{sl:.014});K.dot([.34,.5,.66].map(t=>[w*t,b-.048]),.065,.018);},
  era(K,c,p,q){const w=K.W,n=3,u0=.02,d=(w-.04)/n,h=(q-p-.04)/2;K.pan(.012,w-.012,p+.012,q-.012,0,.03,.62,{sl:.004});for(let i=0;i<n;i++)for(let j=0;j<2;j++){const u=u0+i*d,y=p+.02+j*h;K.pr([[.025,y+.01],[.1,y+.016],[.13,y+.04],[.108,y+h-.02],[.025,y+h-.01]],u+.007,u+d-.007,.92+((i*3+j+c.band)%4)*.05);K.pan(u+d/2-.04,u+d/2+.04,y+h-.055,y+h-.014,.09,.126,WLC.G,{sl:.005});K.dot([[u+.055,y+.085],[u+d-.055,y+.085]],.124,.018);}},
  skirt(K,c,p,q){const w=K.W,d=w/4;K.pan(0,w,q-.075,q-.005,0,.1,.76,{sl:.012});K.dot([0,1,2,3].map(k=>[(k+.5)*d,q-.04]),.1,.02);for(let k=0;k<4;k++){const r=k%2===1,u=k*d+(r?-.008:.008),v=u+d+(r?.016:-.016);K.pan(Math.max(0,u),Math.min(w,v),p-(r?.03:0),q-.085,.055,r?.082:.105,r?WLC.RB:.95+(k%3)*.05,{r:.03,sl:.01});K.pan(k*d+.04,k*d+d-.04,q-.16,q-.06,r?.078:.1,.12,WLC.G,{sl:.006});if(!r)K.dot([[u+.05,p+.07],[v-.05,p+.07]],.105,.016);}},
  spaced(K,c,p,q){const w=K.W,a=p+.02,b=q-.02,Q=K.tilt(.05,a,.2,b),V=K.tilt(.15,a-.02,.42,b+.02);Q.pan(.03,w-.03,0,Q.L,-.03,.01,.66,{sl:.006});for(const u of[.1,w-.1]){for(const f of[.22,.72])K.tube([[u,a+(b-a)*f,-.01],[u,a+(b-a)*f,.15+.27*f]],.018,WLC.G,4,{nc:1});}
    for(let i=0;i<2;i++){const u=.014+i*w/2,v=u+w/2-.028;V.pan(u,v,0,V.L,0,.045,.96+i*.05,{r:.05,sl:.016});V.riv([.2,.74].flatMap(t=>[[u+.08,V.L*t],[v-.08,V.L*t]]),.045,.02,WLC.S);}K.pan(.1,w-.1,b-.03,b+.005,0,.4,.72,{sl:.004});},
  scrap(K,c,p,q){const h=q-p,w=K.W,P=[[.015,.03,.46,.6,'#6a6848',.01],[.37,.28,.985,.95,'#5e6248',.03],[.06,.53,.5,.97,'#80806a',.05],[.6,.04,.96,.42,'#8a5a3a',.04],[.4,.06,.68,.36,'#7a7458',.06]];const f=c.band%2;P.forEach(([u,a,v,b,cl,o],k)=>{let x=u*w,y=v*w;if(f)[x,y]=[w-y,w-x];const s=(k%2?1:-1)*.014;K.B=cl;const A=[[x,p+a*h+s],[y,p+a*h-s],[y-.01,p+b*h-.02],[y-.05,p+b*h],[x+.012,p+b*h-s]];K.poly(A,0,o+.035,1,{b:.008});K.riv([[x+.045,p+a*h+.055],[y-.045,p+a*h+.05],[x+.05,p+b*h-.06],[y-.06,p+b*h-.06]],o+.035,.016,WLC.S);if(k>1)K.weld(x+.02,p+a*h+s-.004,y-.02,p+a*h-s-.004,o-.0,'#5a5248');});K.B='#6e6c4c';},
  hex(K,c,p,q){const w=K.W,a=p+.015,b=q-.015,n=3,H=(b-a)/n,R=H/1.5/1*.98,dx=w/3;K.pan(.008,w-.008,a,b,0,.03,.6,{b:.004});for(let r=0;r<n;r++)for(let i=0;i<=3;i++){const u=(i+(r%2?0:.5))*dx,y=a+H*(r+.5);if(u>w+.01)continue;const rx=dx*.5-.008,ry=H*.64;let A=[[0,-ry],[rx,-ry*.5],[rx,ry*.5],[0,ry],[-rx,ry*.5],[-rx,-ry*.5]].map(([x,z])=>[u+x,clamp(y+z,a,b)]);if(u<.01)A=A.filter(v=>v[0]>=u-.001);else if(u>w-.01)A=A.filter(v=>v[0]<=u+.001);if(A.length<3)continue;
      const k=.92+((r*5+i*3+c.band)%5)*.04;K.poly(A,.02,.1,k,{b:.024});if(A.length>=6){K.poly([[0,-ry],[rx,-ry*.5],[rx,ry*.5],[0,ry],[-rx,ry*.5],[-rx,-ry*.5]].map(([x,z])=>[u+x*.5,y+z*.45]),.09,.118,k*1.07,{b:.01});K.hex(u,y,.118,.017);}}},
  ledp(K,c,p,q){const w=K.W,a=p+.025,b=q-.025,m=(a+b)/2;K.B=WA_P;K.pan(.012,w-.012,a,m-.05,0,.085,.9,{r:.035,b:.02});K.pan(.012,w-.012,m+.05,b,0,.085,.98,{r:.035,b:.02});K.pan(.012,w-.012,m-.055,m+.055,0,.035,WLC.X,{b:0});K.pan(.05,w-.05,m-.02,m+.02,.03,.052,WA_LED,{em:1,glow:1.1,b:.006});for(const u of[.03,w/2,w-.03])K.pan(u-.018,u+.018,m-.05,m+.05,.02,.075,WLC.G,{b:.006});
    K.pan(w*.6,w*.9,b-.21,b-.06,.08,.09,WLC.X,{r:.015,b:0});K.lou(w*.61,w*.89,b-.2,b-.07,4,.088,.02,.86);K.pan(.09,.44,b-.2,b-.07,.08,.098,1.04,{r:.02,b:.008});K.pan(.09,w-.09,a+.07,a+.12,.08,.096,.82,{b:.006});for(const u of[.06,w-.06])for(const y of[a+.05,b-.05])K.hex(u,y,.085,.016);},
  sensor(K,c,p,q){const w=K.W,a=p+.05,b=q-.05,V=K.tilt(.2,a,.13,b);K.B=WA_P;for(const u of[.12,w-.12])for(const y of[a+.12,b-.12]){K.tube([[u,y,0],[u,y,.195-(y-a)/(b-a)*.07]],.028,WLC.G,6,{nc:1});K.pan(u-.05,u+.05,y-.05,y+.05,0,.018,WLC.G,{b:.004});}V.pan(.015,w-.015,0,V.L,-.02,.045,.96,{r:.06,b:.018});V.frame(.24,.66,.12,.46,.035,.03,.075,WLC.X,{r:.05});V.pan(.27,.63,.15,.43,.035,.052,'#20282a',{b:.004});
    V.lamp(.38,.29,.05,.07,'#54c8dc',{n:12,d:.04,g:.25});V.lamp(.54,.34,.05,.034,'#e04a34',{n:8,d:.03,g:.25});V.pan(.51,.57,.2,.25,.05,.062,WLC.S,{b:.004});V.lou(.74,.92,.14,.44,4,.045,.02,.84);for(const u of[.06,w-.06])for(const y of[.06,V.L-.06])V.hex(u,y,.045,.017);
    {const u=w*.78;K.pan(u-.045,u+.045,b-.06,b+.02,.08,.2,WLC.G,{b:.008});K.tube([[u,b,.14],[u,b+.19,.14]],.02,WLC.G,6);K.disc(u,b+.21,.028,.112,.17,'#ff4a3a',8,{em:1,glow:.6});}},
  chev(K,c,p,q){const w=K.W,a=p+.015,b=q-.015,m=a+(b-a)*.55,L=K.tilt(.03,a,.2,m),U=K.tilt(.2,m,.04,b);K.pan(.015,w-.015,a,b,0,.03,.64,{b:.004});for(const [Q,e] of[[L,0],[U,1]])for(let i=0;i<2;i++){const u=.014+i*w/2,v=u+w/2-.028,s=i?1:-1,l=Q.L-.014,A=e?[[u,.012],[v,.012],[v-(i?.07:0),l],[u+(i?0:.07),l]]:[[u+(i?0:.07),.0],[v-(i?.07:0),.0],[v,l],[u,l]];Q.poly(A,-.02,.04,(e?1.04:.92)+i*.04,{b:.014});for(const x of[u+.11,v-.11])Q.hex(x,Q.L*(e?.68:.32),.04,.018);}
    K.pr([[.19,m-.035],[.255,m-.012],[.255,m+.012],[.19,m+.035]],.01,w-.01,WLC.G);K.row(.1,m,w-.1,m,.255,.2,.014,WLC.S);for(const u of[.05,w-.05])K.pr([[0,a+.02],[.03,a+.02],[.19,m],[.04,b-.02],[0,b-.02]],u-.012,u+.012,.7);},
  fin(K,c,p,q){const w=K.W,a=p+.025,b=q-.025;K.B=WA_P;K.pan(.01,w-.01,a,b,0,.045,.72,{b:.005});for(let k=0;k<10;k++){const u=.06+(w-.12)*k/9;K.pv([[u-.017,.04],[u+.017,.04],[u+.007,.165],[u-.007,.165]],a+.04,b-.04,.94+(k%2)*.08);}for(const y of[a+.035,b-.035]){K.pan(.012,w-.012,y-.035,y+.035,0,.19,.86,{b:.018});K.row(.08,y,w-.08,y,.19,.21,.016,WLC.S);}K.tube([[.02,(a+b)/2,.135],[w-.02,(a+b)/2,.135]],.018,WLC.BR,6);for(const u of[.04,w-.04])K.pan(u-.03,u+.03,a+.05,b-.05,0,.17,.8,{b:.01});}};
for(const [id,f] of Object.entries(WLW)){const W=WARM[id],old=W.draw;W.draw=function(c){const {ya,yb}=c,d=t=>c.d(ya+(yb-ya)*t),A=d(.001),B=d(.999);if([.25,.5,.75].some(t=>Math.abs(d(t)-(A+(B-A)*t))>.004))return old.call(this,c);
  const g=c.g,L=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1])||1,ux=(g.b[0]-g.a[0])/L,uz=(g.b[1]-g.a[1])/L,[nx,,nz]=g.n;const at=y=>A+(B-A)*(y-ya)/(yb-ya);const K=wlKit(c.out,(u,y,o)=>{const e=WSO+at(y)+o;return[g.a[0]+ux*u+nx*e,y,g.a[1]+uz*u+nz*e];},'#6e6c4c');K.W=L;f(K,c,ya,yb);};}
{const _w=WAC;WAC=function(out,g){const c=_w.apply(this,arguments);c.g=g;return c;};}
