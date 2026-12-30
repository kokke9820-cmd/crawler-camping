'use strict';
/* ==== 横付けの武器（作者の指示 2026-12-30「側面の砲パーツを武装タブに移して、同じように平たい底面を持つ横付けに向いた砲や機関銃を十種、ミサイルを十種追加して」） ====
   ここは仕組みと登録。形は side-gun-a.js（砲と機関銃）・side-gun-b.js（ミサイル）。clan-arm.js の後・price.js と shelf-cat.js の前に読む。
   ・ほかの武器と同じ ITEMS・WSTAT・EDGET('wpn_…')・TURNFN で登録するので、選ぶ・動かす・回す・大中小・左右対称・塗装・射撃・値段・傷みは今までの仕組みがそのまま効く
   ・違うのは付き方だけ。壁に付けると、平たい背中（x=0）が壁にぴったり付き、砲は「面に沿った上向き」の軸で左右に振れる（ほかの武器は、面から突き出す向きの軸で回る）
   ・屋根や甲板に置くと、背中の板を受ける台に載った低い砲塔になり、全体が回る
   形の座標：x＝壁から外へ、y＝上、z＝車両の前へ。原点は背中の板の真ん中。大きさ小の m で書き、中・大は S 倍
   D＝{ax:[x,y] 砲を振る軸と上げ下げの軸, L 軸から砲口まで, ht 壁からの高さ, yb 下の端, r0 休みの向き（外向きから前へ何度）, f(B,R,E,C,S)}
     B＝動かない側（壁の板・張り出し）、R＝左右に振れる側、E＝R のうち上げ下げもする側。後ろ側は、軸から ax[0] より長くすると、振ったとき壁に刺さる */
const SGD={},SGK=[]; // 名前→形、棚に並べる順
const sgSt=(r,d,p,f,v,s,k)=>k?{r,d,p,f,v,s,k}:{r,d,p,f,v,s};
function sgAdd(k,n,st,wt,D){const fn=k;SGD[k]=D;SGK.push(k);
  TURNFN[fn]=function(cx,cz,top,B,U,it){const S=wszOf(it),W=it&&it.wall||(it&&it.id===-9?{m:1,r0:D.th==null?35:D.th,pic:1}:null),el=clamp(+(it&&it.el)||0,-30,60)*Math.PI/180,ce=Math.cos(el),se=Math.sin(el),[px,py]=D.ax,nb=B.length,nu=U.length,C=iaCol(),
      tilt=p=>[px+(p[0]-px)*ce-(p[1]-py)*se,py+(p[0]-px)*se+(p[1]-py)*ce,p[2]];
    if(W){const r=W.r0*Math.PI/180,cr=Math.cos(r),sr=Math.sin(r),m=W.m,TB=W.pic?p=>[cx+p[0]*S,top+p[1]*S,cz-p[2]*S]:p=>[cx+p[1]*S,top+p[0]*S,cz+m*p[2]*S],TN=p=>[cx+p[0]*S,top+p[1]*S,cz-m*p[2]*S],yw=p=>[px+(p[0]-px)*cr-p[2]*sr,p[1],(p[0]-px)*sr+p[2]*cr],TU=p=>TN(yw(p));
      D.f(ckOn(p=>{B.push(p);},TB,S),ckOn(p=>{U.push(p);},TU,S),ckOn(p=>{U.push(p);},p=>TU(tilt(p)),S),C,S);
      iaWear(B,nb,iaSd(k),{q:Math.sqrt(S),up:W.pic?[0,1,0]:[1,0,0]});iaWear(U,nu,iaSd(k)+3,{q:Math.sqrt(S)});return;}
    // 屋根・甲板：背中の板を立てて受ける台。全体が回る
    const h=.24,xc=D.xc==null?.3:D.xc,T=p=>[cx+(p[0]-xc)*S,top+(p[1]-D.yb+h)*S,cz-p[2]*S],G=ckOn(p=>{U.push(p);},p=>[cx+p[0]*S,top+p[1]*S,cz-p[2]*S],S);w4ring(cx,cz,top,B,S*.56);
    sgCradle(G,C,-xc,h,D);const F=ckOn(p=>{U.push(p);},T,S);D.f(F,F,ckOn(p=>{U.push(p);},p=>T(tilt(p)),S),C,S);iaWear(U,nu,iaSd(k),{q:Math.sqrt(S)});};
  ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:1,d:1,col:'#7d8a5c',wt,pw:1,cf:0,wsz:1,turn:{fn,anim:'turret',side:D.r0||0}};WSTAT[k]=st;ELEVOK.add(fn);
  EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'rws']||EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
// 甲板に置くときの受け台：回る円盤・背中を支える三角の板
function sgCradle(G,C,x0,h,D){const K=IAC,w=.3;wpL(G,[0,0,0],'y',[[-.01,.33,K.G],[.055,.33,K.G],[.06,.36,K.G],[.1,.4,C.dk],[h-.05,.4,C.lo],[h-.02,.37,C.lo]],26);for(let i=0;i<12;i++){const a=i*.5236;G.tube([Math.cos(a)*.34,h-.03,Math.sin(a)*.34],[Math.cos(a)*.34,h-.004,Math.sin(a)*.34],.018,K.S,6);}
  G.cbox(x0-.02,h-.07,-w,.36,h+.005,w,.015,C.dk);G.cbox(x0-.05,h-.05,-w-.04,x0+.0,h+.34,w+.04,.012,C.lo);
  // 台の板：滑り止めの細い筋・縁の鋲・当て板・吊り輪（作者の「細部を」の指示。前は無地だった）
  {const U=G.at(0,h+.005,0);for(let i=0;i<7;i++){const x=x0+.09+i*(.3-x0)/7.5;for(const s of[1,-1])U.cbox(x-.009,-.004,s*w*.5-w*.36,x+.009,.007,s*w*.5+w*.36,.003,C.lo);}
   for(const s of[1,-1]){U.cbox(x0+.04,-.004,s*(w-.03)-.018,.34,.012,s*(w-.03)+.018,.004,K.G2);for(let i=0;i<6;i++){const x=x0+.08+i*(.24-x0)/5;U.tube([x,.008,s*(w-.03)],[x,.02,s*(w-.03)],.011,K.S,6);}
    for(const x of[x0+.12,.24])G.path([[x-.035,h-.04,s*(w-.005)],[x-.03,h-.045,s*(w+.03)],[x+.03,h-.045,s*(w+.03)],[x+.035,h-.04,s*(w-.005)]],.009,K.G,5,3);}
   U.cbox(.325,-.05,-.2,.372,.004,.2,.006,K.G2);for(const z of[-.15,-.05,.05,.15])U.tube([.37,-.024,z],[.382,-.024,z],.012,K.S,6);}for(const s of[-1,1]){G.pl([[x0-.24,h-.05],[x0-.03,h-.05],[x0-.03,h+.3],[x0-.07,h+.3]],s*w*.8-.018,s*w*.8+.018,C.c,.03,.006);G.cbox(x0-.26,h-.08,s*w*.8-.05,x0-.02,h-.04,s*w*.8+.05,.008,K.G);}
  {const F=G.back(x0-.05);iaRiv(F,[[h+.02,-w],[h+.02,w],[h+.29,-w],[h+.29,w],[h+.02,0],[h+.29,0]],0,.016,K.S);F.panel(h+.06,h+.25,-.12,.12,.02,K.G2,.006,.02);F.hose([[.02,h+.1,.05],[.1,h+.02,.1],[.1,h-.08,.02],[.0,h-.1,-.05]],.018);}}
/* ---- 付けた後の計算（js/vehicle.js の wpnBuild・cbAnalyze から呼ばれる） ---- */
// 回る側は「y が上」の座標で作ってある。軸を砲の所へ移し、面の座標へ直す行列を付ける
function sgRot(e,k,F,c){const D=SGD[k];if(!D)return;const Q=M4.id();Q[0]=0;Q[1]=1;Q[4]=1;Q[5]=0;Q[10]=-1;e.pivot=[c[0]+D.ax[0]*F.sz,c[1],c[2]];e.xf=M4.mul(M4.tr(c[0],c[1],c[2]),M4.mul(Q,M4.tr(-c[0],-c[1],-c[2])));}
// 撃つ所・届く長さ・休みの向き
function sgInfo(I,F){const D=SGD[I.k];if(!D)return;I.reach=D.L*F.sz;if(!F.wall)return;const r=F.wall.r0*Math.PI/180*F.wall.m,[x,y]=D.ax;I.ht=D.ht*F.sz;I.pos=[0,1,2].map(i=>F.Q[i]+F.N[i]*x*F.sz+F.f[i]*(D.my==null?y:D.my)*F.sz);I.fw=[0,1,2].map(i=>F.N[i]*Math.cos(r)+F.Z[i]*Math.sin(r));}
function sgAim(w,I){const N=I.N,Z=I.Z,r=Math.atan2(v3.dot(I.fw,Z),v3.dot(I.fw,N)),c=Math.cos(r),s=Math.sin(r);w.side=1;w.r0=r;w.fwd=I.fw;w.zax=N.map((v,i)=>v*s-Z[i]*c);const l=Math.hypot(I.fw[0],I.fw[2]);if(l>.2)w.base=[I.fw[0]/l,0,I.fw[2]/l];}

/* ==== 形の道具 ==== */
const sgV=E=>E.sub(p=>[p[0],p[2],p[1]]); // 上から見た輪郭 [x,z] を、高さ y へ押し出すとき
const sgSlab=(E,P,y0,y1,c,r,bv)=>sgV(E).prof(P,y0,y1,c,r==null?.03:r,bv==null?.012:bv);
// 板の上（up=1）か下（-1）のふちに沿う鋲
function sgRim(E,P,y,up,st,m,r,c){const I=enIn(P.map(p=>[p[0],p[1]]),m),A=[],n=I.length;for(let i=0;i<n;i++){const a=I[i],b=I[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(l/st));for(let j=0;j<k;j++)A.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}iaRiv(up>0?E.up(y):E.sub(p=>[p[1],y-p[0],p[2]]),A.filter(p=>p[0]>.03),0,r,c);}
// 壁に平行な板：輪郭 [z,y] を x0〜x1 へ
const sgPX=(E,P,x0,x1,c,r,bv)=>E.sub(p=>[p[2],p[1],p[0]]).prof(P,x0,x1,c,r==null?.02:r,bv==null?.008:bv);
// 輪郭のふちに並ぶ点（内へ m、間隔 st）
function sgEdgePt(P,m,st){const I=enIn(P.map(p=>[p[0],p[1]]),m),A=[],n=I.length;for(let i=0;i<n;i++){const a=I[i],b=I[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(l/st));for(let j=0;j<k;j++)A.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}return A;}
/* 壁に付く板。o.k＝輪郭（0 角を落とした四角／1 八角／2 上下に耳／3 下すぼまり／4 上が山）。2枚重ね・ふちのボルト・継ぎ当て・筋の板・すき間の溶接 */
function sgBack(E,C,y0,y1,z0,z1,o){o=o||{};const K=IAC,t=.04,h=y1-y0,w=z1-z0,k=o.k||0,q=Math.min(.09,h*.14,w*.14),sd=iaSd(y0+'|'+z1+'|'+k),R=t9Rn(sd),
    P=k===1?[[z0,y0+h*.26],[z0+w*.24,y0],[z1-w*.24,y0],[z1,y0+h*.26],[z1,y1-h*.26],[z1-w*.24,y1],[z0+w*.24,y1],[z0,y1-h*.26]]
     :k===2?[[z0+w*.12,y0+h*.12],[z0+w*.3,y0+h*.12],[z0+w*.34,y0],[z1-w*.34,y0],[z1-w*.3,y0+h*.12],[z1-w*.12,y0+h*.12],[z1,y0+h*.24],[z1,y1-h*.24],[z1-w*.12,y1-h*.12],[z1-w*.3,y1-h*.12],[z1-w*.34,y1],[z0+w*.34,y1],[z0+w*.3,y1-h*.12],[z0+w*.12,y1-h*.12],[z0,y1-h*.24],[z0,y0+h*.24]]
     :k===3?[[z0+w*.22,y0],[z1-w*.22,y0],[z1,y0+h*.42],[z1,y1-q],[z1-q,y1],[z0+q,y1],[z0,y1-q],[z0,y0+h*.42]]
     :k===4?[[z0+q,y0],[z1-q,y0],[z1,y0+q],[z1,y1-h*.4],[z1-w*.24,y1],[z0+w*.24,y1],[z0,y1-h*.4],[z0,y0+q]]
     :[[z0+q,y0],[z1-q,y0],[z1,y0+q],[z1,y1-q],[z1-q,y1],[z0+q,y1],[z0,y1-q],[z0,y0+q]];
  sgPX(E,P,0,t,o.c||C.dk,.015,.01);sgPX(E,enIn(P,.066),.03,t+.02,C.lo,.015,.007);
  sgEdgePt(P,.033,.15).forEach(([z,y])=>{E.tube([t-.004,y,z],[t+.006,y,z],.02,K.G2,10);E.tube([t,y,z],[t+.019,y,z],.013,K.S,6);});
  const x=t+.02,F=E.at(x,0,0),Y0=y0+.1,Y1=y1-.1,Z0=z0+.1,Z1=z1-.1,W=Z1-Z0,H=Y1-Y0;
  // 四隅の継ぎ当て（色ちがいの板）と、斜めの筋
  const cs=['#5f6664','#7a5a46','#8a8068',C.hi,C.c];for(const [a,b] of[[0,0],[1,1],[0,1],[1,0]]){if(R()<.22)continue;const l=W*(.2+R()*.14),m=H*(.16+R()*.14),za=b?Z1-l:Z0,ya=a?Y1-m:Y0,kz=k===1||k===3&&!a||k===4&&a?.05:0;const z2=b?za-kz:za+kz;F.panel(ya,ya+m,z2,z2+l,.012,cs[Math.floor(R()*5)],.003,.02);iaBox4(F,ya,ya+m,z2,z2+l,.022,.0095,K.S,.012);}
  for(const z of[Z0+W*.38,Z0+W*.62]){F.panel(Y0+.01,Y1-.01,z-.016,z+.016,.022,C.c,.004,.004);iaRiv(F,[0,1,2,3].map(i=>[Y0+.05+(H-.1)*i/3,z]),.022,.009,C.hi);}
  iaDash(F,Y0,Y1,Z0,Z1,30,sd,1,shadeHex(C.lo,.7));iaWeld(E,sgEdgePt(P,.062,.3).map(([z,y])=>[t+.004,y,z]).concat([[t+.004,...(a=>[a[1],a[0]])(sgEdgePt(P,.062,.3)[0])]]),shadeHex(C.lo,1.25));}
// 横に立てる当て板：輪郭 [x,y] を z へ。ふちの鋲・色ちがいの継ぎ・のぞき穴・傷・裏の支え
function sgPlate(E,C,P,z,s,sd,o){o=o||{};const K=IAC,t=o.t||.026,R=t9Rn(sd*31+7);E.pl(P,z-t/2,z+t/2,C.c,.03,.006);const F=E.side(s,s*z+t/2),A=sgEdgePt(P,.034,o.st||.12);iaRiv(F,A.map(([x,y])=>[y,x]),0,.0125,C.hi);const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),w=x1-x0,h=y1-y0,m=[(x0+x1)/2,(y0+y1)/2];
  F.panel(m[1]-h*.26,m[1]+h*.04,m[0]-w*.28,m[0]+w*.06,.016,o.c2||['#5f6664','#7a5a46','#8a8068'][sd%3],.004,.02);iaBox4(F,m[1]-h*.26,m[1]+h*.04,m[0]-w*.28,m[0]+w*.06,.024,.01,K.S,.016);F.panel(m[1]+h*.12,m[1]+h*.25,m[0]-w*.1,m[0]+w*.26,.02,C.hi,.005,.012);F.panel(m[1]+h*.17,m[1]+h*.2,m[0]-w*.05,m[0]+w*.21,.024,K.K,.001,.002);iaDash(F,y0+.05,y1-.05,x0+.05,x1-.05,22,sd,1,shadeHex(C.c,.7));
  if(w>.3)F.handle(m[1]-h*.1,m[0]+w*.2,h*.22,0,1,K.G2);}
// 縦の円筒の覆い：板の継ぎ目・鋲の列・のぞき穴
function sgCan(R,C,x,r,y0,y1,o){o=o||{};const n=o.n||12,h=y1-y0;R.lathe([x,y0,0],'y',[[0,r*.98],[.012,r],[h-.012,r],[h,r*.98]],C.c,36);for(const y of[y0+.045,y1-.045])R.lathe([x,y-.022,0],'y',[[0,r],[.004,r+.012],[.04,r+.012],[.044,r]],C.lo,36);
  for(const [ya,yb,g] of o.belt||[]){const m=20,A0=(g||40)*Math.PI/180,Q=a=>[x+Math.cos(a),Math.sin(a)],f=(rr,y)=>[...Array(m+1)].map((_,i)=>{const a=A0+(TAU-2*A0)*i/m;return[x+Math.cos(a)*rr,y,Math.sin(a)*rr];});for(let i=0;i<m;i++){const a=A0+(TAU-2*A0)*i/m,b=A0+(TAU-2*A0)*(i+1)/m,p=(rr,q,y)=>[x+Math.cos(q)*rr,y,Math.sin(q)*rr];R.rings([[p(r-.01,a,ya),p(r+.028,a,ya+.012),p(r+.028,a,yb-.012),p(r-.01,a,yb)],[p(r-.01,b,ya),p(r+.028,b,ya+.012),p(r+.028,b,yb-.012),p(r-.01,b,yb)]],i%5===2?C.hi:C.c);if(i%2)R.tube([x+Math.cos(a)*(r+.02),(ya+yb)/2,Math.sin(a)*(r+.02)],[x+Math.cos(a)*(r+.042),(ya+yb)/2,Math.sin(a)*(r+.042)],.014,IAC.S,6);}}
  for(let i=0;i<n;i++){const F=R.yaw(i*360/n+(o.a||0),x,0).at(r,0,0),a=((i*360/n+(o.a||0)+540)%360)-180;if(Math.abs(a)<(o.gap==null?24:o.gap))continue;iaRiv(F,[[y0+.045,0],[y1-.045,0]],.012,.0125,C.hi);if(i%2){F.panel(y0+.07,y1-.07,-.028,.028,.012,i%4===1?C.hi:C.lo,.003,.008);const k=Math.max(2,Math.round((h-.18)/.11));iaRiv(F,[...Array(k+1)].map((_,j)=>[y0+.09+(h-.18)*j/k,0]),.012,.0105,C.hi);}
    if(o.slit&&i%o.slit===0){F.panel(o.sy-.035,o.sy+.035,-.075,.075,.022,C.hi,.006,.012);F.panel(o.sy-.009,o.sy+.009,-.052,.052,.026,IAC.K,.001,.003);iaRiv(F,[[o.sy,-.064],[o.sy,.064]],.022,.008,C.lo);}}}
// 砲口の近くの輪・締め金・段の付いた砲身。S＝[[x,r,色],…]
const sgBar=(E,y,z,A,n)=>wpL(E,[0,y,z],'x',A,n||18);
// 口の穴
const sgHole=(E,x,y,z,r)=>{E.tube([x-.012,y,z],[x+.002,y,z],r,'#070809',14);};
// 薬莢の山・弾の列：立てた弾を並べる
function sgRnd(E,x,y,z,r,l,c){wpL(E,[x,y,z],'y',[[0,r*1.08,WPC.BR],[l*.04,r*1.08,WPC.BR],[l*.05,r,WPC.BR],[l*.56,r*.97,WPC.BR],[l*.62,r*.8,WPC.CU],[l*.7,r*.8,c||'#5b6157'],[l*.86,r*.58,c||'#5b6157'],[l,r*.14]],12);}
// ミサイル1本：x0＝尾、L＝長さ、r＝太さ。o＝{c 胴, n 先の色, fin 羽の長さ, w 前の小さな羽, eye 目の色, r0 羽の角度}
function sgMis(E,x0,y,z,r,L,o){o=o||{};const c=o.c||'#a39c84',n=o.n||'#7b4236',K=IAC,X=t=>L*t,A=[[0,r*.62,K.K],[X(.02),r*.86,K.G],[X(.05),r*.88,K.G],[X(.06),r,c],[X(.2),r,c],[X(.202),r*1.05,K.G2],[X(.222),r*1.05,K.G2],[X(.224),r,c],[X(.5),r,c],[X(.502),r*1.04,shadeHex(c,.8)],[X(.53),r*1.04,shadeHex(c,.8)],[X(.532),r,c],[X(.66),r,c]];
  if(o.eye)A.push([X(.662),r*1.05,K.G],[X(.69),r*1.05,K.G],[X(.72),r*.98,n],[X(.86),r*.92,n],[X(.93),r*.78,K.G],[X(.95),r*.74,K.G]);else A.push([X(.662),r*1.05,K.G],[X(.685),r*1.05,K.G],[X(.7),r*.99,n],[X(.8),r*.9,n],[X(.89),r*.66,n],[X(.95),r*.4,n],[X(.98),r*.2,K.G2],[X(1),r*.12]);
  wpL(E,[x0,y,z],'x',A,18);sgHole(E.back(0),-x0+.006,y,z,r*.5);if(o.eye){E.smooth(()=>wpL(E,[x0,y,z],'x',[[X(.94),r*.7,'#26363c'],[X(.97),r*.6,'#31464e'],[X(.992),r*.36,'#3d5861'],[X(1),r*.05]],16));}
  const F=(q,a,b,h,t)=>{for(let i=0;i<4;i++){const g=(o.r0==null?.785:o.r0)+i*1.5708,cg=Math.cos(g),sg=Math.sin(g),T=E.sub(p=>[p[0],y+p[1]*sg-p[2]*cg,z+p[1]*cg+p[2]*sg]);T.pl([[x0+X(a),r*.9],[x0+X(b),r*.9],[x0+X(b)-h*.45,r+h],[x0+X(a)-h*.1,r+h]],-t,t,q,.004,.002);}};
  const fh=o.fin==null?r*.8:o.fin;if(fh)F(o.fc||K.G2,.02,.02+.17,fh,.006+r*.03);if(o.w)F(o.fc||K.G2,.56,.65,o.w,.005+r*.025);
  if(L>r*7){const T=E.sub(p=>[p[0],y+p[1],z+p[2]]).side(1,r*.99);T.panel(-r*.26,r*.26,x0+X(.3),x0+X(.42),.008,shadeHex(c,.86),.002,.006);iaRiv(T,[[-r*.16,x0+X(.31)],[r*.16,x0+X(.31)],[-r*.16,x0+X(.41)],[r*.16,x0+X(.41)]],.008,.006+r*.02,K.S);}}
// 発射筒：口の輪・筒・締め輪・後ろのふた。中に先の見えるミサイル。o.cap＝ふたを閉じた色
function sgPipe(E,x0,x1,y,z,r,c,o){o=o||{};const K=IAC,L=x1-x0,i0=r*.84;wpL(E,[x0,y,z],'x',[[0,r*.7,K.G],[.02,r*1.0,K.G],[.05,r*1.06,K.G2],[.075,r*1.06,K.G2],[.08,r,c],[L-.075,r,c],[L-.07,r*1.09,shadeHex(c,.8)],[L-.004,r*1.09,shadeHex(c,.8)],[L,r*1.03,K.G2],[L,i0,K.G2],[L-Math.min(.22,L*.4),i0*.98,'#141516'],[L-Math.min(.22,L*.4)-.003,.001]],20);
  for(const t of o.b||[.35,.68]){wpL(E,[x0+L*t-.018,y,z],'x',[[0,r*1.0,K.G2],[.004,r*1.05,K.G2],[.032,r*1.05,K.G2],[.036,r]],20);E.cbox(x0+L*t-.024,y+r*.98,z-.02,x0+L*t+.024,y+r*1.05+.024,z+.02,.004,K.G);E.tube([x0+L*t,y+r*1.05+.008,z-.034],[x0+L*t,y+r*1.05+.008,z+.034],.008,K.S,6);}
  if(o.cap){const F=E.at(x1,0,0);wpL(F,[-.004,y,z],'x',[[0,r*1.0,o.cap],[.018,r*.96,o.cap],[.03,r*.72,shadeHex(o.cap,1.12)],[.036,r*.3]],18);for(let i=0;i<4;i++){const a=i*1.571+.785;F.tube([.0,y+Math.sin(a)*r*.86,z+Math.cos(a)*r*.86],[.03,y+Math.sin(a)*r*.86,z+Math.cos(a)*r*.86],.008,K.S,6);}}
  else if(o.m!==0)sgNose(E,x1-(o.d==null?.05:o.d),y,z,r*.72,o.mc,o.eye);sgHole(E.back(x0),-.002,y,z,r*.5);}
// 筒の中に見える、ミサイルの先だけ
function sgNose(E,x,y,z,r,c,eye){c=c||'#7b4236';const l=r*1.9;E.smooth(()=>wpL(E,[x-l,y,z],'x',eye?[[-.05,r,'#a39c84'],[l*.3,r,'#a39c84'],[l*.34,r*1.02,IAC.G],[l*.5,r*.98,c],[l*.8,r*.82,'#26363c'],[l*.94,r*.5,'#3d5861'],[l,r*.06]]:[[-.05,r,'#a39c84'],[l*.24,r,'#a39c84'],[l*.28,r*1.02,IAC.G],[l*.36,r*.98,c],[l*.62,r*.76,c],[l*.84,r*.42,c],[l*.95,r*.18,IAC.G2],[l,r*.06]],14));}
// 軸の受け：壁の板から出る上下2枚の腕と、縦のピン。w＝腕の幅、y0・y1＝腕の高さ
function sgYoke(B,C,x,ys,w,t,o){o=o||{};const K=IAC;for(const y of ys){sgSlab(B,[[.02,-w*1.35],[x*.5,-w*1.05],[x+w*.5,-w*.8],[x+w*.95,-w*.35],[x+w*.95,w*.35],[x+w*.5,w*.8],[x*.5,w*1.05],[.02,w*1.35]],y-t/2,y+t/2,C.c,.03,.008);wpL(B,[x,y-t/2-.014,0],'y',[[0,w*.52,K.G2],[.01,w*.58,K.G2],[t+.018,w*.58,K.G2],[t+.028,w*.5,K.S],[t+.042,w*.34,K.S],[t+.046,w*.3]],16);for(let i=0;i<6;i++){const a=i*1.047;for(const s of[1,-1])B.tube([x+Math.cos(a)*w*.76,y+s*t*.5-s*.004,Math.sin(a)*w*.76],[x+Math.cos(a)*w*.76,y+s*(t*.5+.012),Math.sin(a)*w*.76],.0115,K.S,6);}}
  // 腕を支える三角の板
  if(o.g!==0){const y=Math.min(...ys)-t/2;for(const s of[-1,1])B.pl([[.03,y+.004],[x*.86,y+.004],[x*.8,y-.03],[.12,y-(o.gh||.2)],[.03,y-(o.gh||.2)]],s*w*.72-.014,s*w*.72+.014,C.lo,.012,.004);if(o.g!==0)for(const s of[-1,1]){const h=o.gh||.2,F=B.side(s,w*.72+.014),r=Math.min(.03,h*.2);wpL(F,[0,y-h*.36,x*.3],'x',[[0,r*1.3,C.hi],[.006,r*1.25,C.hi],[.007,r,K.K]],14);iaRiv(F,[[y-.022,.08],[y-.022,x*.45],[y-.022,x*.72],[y-h*.8,.07]],0,.011,C.hi);}
  for(const q of ys){const A=[];for(let i=0;i<5;i++)for(const s of[-1,1])A.push([.09+i*(x-w-.05)/4.6,s*(w*1.3-(w*.3)*i/5-.035)]);iaRiv(B.up(q+t/2),A,0,.012,C.hi);iaDash(B.up(q+t/2),.08,x-w*.6,-w*.8,w*.8,10,iaSd(x+'|'+q),1,shadeHex(C.c,.7));}
  // 腕の中を通る油の管
  if(ys.length===1)B.path([[.07,ys[0]+t/2+.012,-w*.5],[x*.4,ys[0]+t/2+.03,-w*.62],[x*.75,ys[0]+t/2+.014,-w*.56]],.012,K.K,6,4);}}
// 張り出しの壁1枚：上から見た線 a→b（[x,z]）を y0〜y1 に立て、外側に板の継ぎ目と鋲。i＝内側の点
function sgSide(E,C,a,b,y0,y1,t,sd,o){o=o||{};const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),i=o.i||[0,0];let n=[-dz/l,dx/l];if(n[0]*(i[0]-a[0])+n[1]*(i[1]-a[1])<0)n=[-n[0],-n[1]];sgSlab(E,[a,b,[b[0]+n[0]*t,b[1]+n[1]*t],[a[0]+n[0]*t,a[1]+n[1]*t]],y0,y1,C.lo,0,.006);
  const F=iaFacet(E,[a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y0,b[1]],[a[0],y0,a[1]],[i[0],(y0+y1)/2,i[1]]);if(o.np)iaEdge(F,.8,.13,C.hi);else iaPlates(F,.8,.12,C.hi,C.c,sd);if(o.b!==0)iaBits(F.at(.012,0,0),.07,F.H-.07,.06,F.L-.06,sd+1,C,{g:.13,p:o.p==null?.5:o.p});return F;}
// 弾の箱：ふた・留め金・取っ手・帯の口
function sgAmmo(E,x0,y0,z0,x1,y1,z1,c){const K=IAC;E.cbox(x0,y0,z0,x1,y1,z1,.012,c);E.cbox(x0-.008,y1-.012,z0-.008,x1+.008,y1+.016,z1+.008,.006,shadeHex(c,.82));for(const s of[-1,1]){const F=E.side(s,s>0?z1:-z0);F.panel(y0+.03,y1-.04,x0+.025,x1-.025,.008,shadeHex(c,1.1),.003,.012);for(const x of[x0+(x1-x0)*.25,x0+(x1-x0)*.75])F.panel(y1-.05,y1+.012,x-.012,x+.012,.014,K.G2,.003,.004);}const A=E.at(x1,0,0);A.panel(y0+.03,y1-.04,z0+.02,z1-.02,.008,shadeHex(c,1.1),.003,.012);A.handle((y0+y1)/2,(z0+z1)/2,Math.min(.1,(z1-z0)*.6),.008,0,K.G2);}
// 手回しの輪
function sgWheel(E,x,y,z,r,s){const P=[...Array(17)].map((_,i)=>[x+Math.cos(i*.3927)*r,y+Math.sin(i*.3927)*r,z]);wmTb(E,P,()=>.011,IAC.G2,6);for(let i=0;i<3;i++){const a=i*2.094+.4;E.tube([x,y,z],[x+Math.cos(a)*r,y+Math.sin(a)*r,z],.008,IAC.G2,6);}E.tube([x,y,z-s*.06],[x,y,z+s*.012],.018,IAC.S,10);E.tube([x+r*.9,y,z],[x+r*.9,y,z+s*.05],.011,'#6b4c34',8);}
// 棚に並べる：側面の砲（今までの形のまま。砲が振れるようになる）
sgAdd('sg_spon','側面の砲',sgSt(450,30,70,.4,550,.007,'he'),1.6,{ax:[.58,0],L:1.62,ht:1.1,yb:-.64,r0:50,xc:.3,f(B,R,E,C){spnGun(B,C.c,null,E);}});
