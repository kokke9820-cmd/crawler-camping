'use strict';
/* ==== バギーの部品（作者の指示 2026-12-25「車体で決まるのはフレームで、それ以外のフロント部分やサイドのパーツ、付属品は全て個別にパーツとして採用して」） ====
   車台「バギー」（js/buggy.js）が決めるのは管のフレームだけ。鼻・守り・灯り・横の板・屋根・羽根・荷物などは、全部ここの部品（大型ブロック CFG.bk）で、
   どの車両にも1つずつ貼れる。大きさ・向き・色・左右対称・撤去は大型ブロックの仕組みのまま。
   ・部品は BGP に [分類, 名前, [横,縦,厚み], 面, 描き方, 設定]。面 f＝前向き／r＝後ろ向き／s＝横向き／t＝上に載せる。どれも、車両の中と同じ向き（x＝前、y＝上、z＝横。m）で描く
   ・設定 fx＝大きさを変えると全体が伸び縮みする小物（無ければ、伸ばすと細部の数が増える）、dc＝塗らないときの色（無ければ車体の色）、sk＝フレームの面に沿う部品（型や幅を変えたとき、大きさも合わせる）
   ・B.q は、フレームの傾いた面に合わせるための形の数字（手で貼ったときは無くてよい）
   ・型ごとのひとそろいは bgKitSet。見本と、作り直す前に保存したバギー（CFG.bgv が無い）は、組み立てのときにこれで個別の部品に置きかえる
   起動の組み立てで使うので start.js より前、buggy.js のすぐ後に読む */
const bgSh=(c,k)=>/^#0101/.test(c)?bgc_(parseInt(c.slice(5),16)/100*k):shadeHex(c,k);
// 塗れる面の印：車体（部品）の色 × k
function bgc_(k){return'#0101'+('0'+clamp(Math.round(k*100),5,250).toString(16)).slice(-2);}
const BGG=['バギーの前','バギーの横','バギーの屋根と窓','バギーの後ろ','バギーの荷物と小物','バギーの正面の顔'],BGIR='#3a3d40';
const BGLC={f:p=>[p[0],p[1],p[2]],r:p=>[-p[0],p[1],p[2]],s:p=>[p[2],p[1],p[0]],t:p=>[p[1],-p[2],p[0]]};
function bgBlkM(D,V){const [,,def,o,f,O]=V,S=O&&O.fx?{a:def[0],b:def[1],h:def[2]}:D,P=[],B=bgKit(P),F=[],m=BGLC[o],{a,b,h}=S,U=p=>{const q=m(p);return[q[2]/a+.5,q[1]/b+.5,(q[0]+.02)/h];};f({B,K:B.K,G:bgGoods(B),a,b,h,q:D.q||[],P,t:clamp(.86+Math.max(a,b)*.12,.9,1.3)});
  P.forEach((p,pi)=>{for(const q of p.faces||[]){const c=q.c,g={q:q.v.map(U),r:U(q.fc.map((v,i)=>v-q.n[i]*.03))};if(c[0]===1&&c[1]===1&&c[2]>4)g.k=c[2]/100;else{g.c=c;g.fx=1;if(p.em||q.em)g.ek=1;}if(p.sm)g.sm=1;g.pi=pi;F.push(g);}});return F;}
const bgp=(x,y,z)=>[x,y,z],bg0=(q,i,v)=>q[i]==null?v:q[i];
/* ---- 横の板：q＝[下の後ろ, 下の前, 上の後ろ, 上の前]（縦の割合 0〜1）, 明るさ ---- */
function bgPan(E,o){const {B,K,a,b,q}=E,L_=[bg0(q,0,0),bg0(q,1,0)],U=[bg0(q,2,1),bg0(q,3,1)],k=(o.k||1)*bg0(q,4,1),c=bgc_(k),y=(x,v)=>{const u=x/a+.5;return(lerp(lerp(L_[0],L_[1],u),lerp(U[0],U[1],u),v)-.5)*b;},p=(x,v,e)=>[x,y(x,v),.018+(e||0)],x0=-a/2+.007,x1=a/2-.007,g=.008;
  const at=(x,yy,e)=>[x,yy,.018+(e||0)];
  // 下地の細い桟：手で貼ったときも、面から浮かない
  B.nt(()=>{for(const x of[x0+.03,x1-.03])K.box(x-.012,y(x,.06),-.02,x+.012,y(x,.94),.02,BGC.P2);});
  const Q=[at(x0,y(x0,0)+g),at(x1,y(x1,0)+g),at(x1,y(x1,1)-g),at(x0,y(x0,1)-g)];
  if(o.cloth){const N=Math.max(4,Math.round(a/.13)),r0=[],r1=[];for(let i=0;i<=N;i++){const x=lerp(x0+.02,x1-.02,i/N),w=-.012*Math.sin(i/N*Math.PI);r0.push(p(x,.03,w));r1.push(p(x,.97,w*.4));}for(let i=0;i<N;i++)K.plate([r0[i],r0[i+1],r1[i+1],r1[i]],[0,0,.004],bgc_(k*(.94+.1*(i&1))));B.nt(()=>{for(let i=0;i<=N;i++){const x=lerp(x0+.04,x1-.04,i/N);for(const [v,e] of[[.03,-1],[.97,1]]){const t=y(x,v);K.tube(at(x,t-e*.03,.005),at(x+.012,t+e*.03,.002),.0045,'#c8b890',5);}}});return{p,at,y,x0,x1};}
  B.pl(Q,[0,0,.007],c,o.bolt||.2);
  if(!o.raw)B.nt(()=>{const R=i=>{const v=Math.sin((i+a*37+b*91+k*13)*127.1)*43758.5;return v-Math.floor(v);};for(let i=0;i<4;i++){const r=R(i),u=R(i+9),x=lerp(x0+.04,x1-.04,r),lo=i<3,yy=lo?y(x,0)+g+.002:y(x,1)-g-.002,w=Math.min(.018+u*.04,a*.12),h=(lo?1:-1)*(.008+u*.018);K.plate([[x-w,yy],[x+w*.8,yy],[x+w*.3,yy+h],[x-w*.2,yy+h*.6],[x-w*.6,yy+h*.9]].map(v=>at(v[0],v[1],.0075)),[0,0,.0012],i&1?'#9b988c':'#6d4a38');}});
  return{p,at,y,x0,x1,k};}
const bgBead=(E,H,n,k0)=>{for(let i=0;i<n;i++){const v=(i+1)/(n+1),A=lerp(H.x0,H.x1,.12),D=lerp(H.x0,H.x1,.88),ya=H.y(A,v),yb=H.y(D,v);E.K.plate([H.at(A,ya-.012,.006),H.at(D,yb-.012,.006),H.at(D,yb+.012,.006),H.at(A,ya+.012,.006)],[0,0,.006],bgc_((k0||1.06)*H.k));}};
/* ---- 正面の顔（作者の指示 2026-12-25「正面の顔のところも一つのパーツに」）：鼻の板・格子・灯り・取り入れ口・鼻の横の板を1つにまとめた部品 ----
   貼る面（x＝0）が鼻の付け根、x＝h-.06 が格子の面。a＝付け根の幅、b＝付け根の高さ、h＝前への長さ。
   q＝[先の幅の割合, 先の上の下がり, 先の下の上がり（b に対する割合）, 灯りの半径, 付け根の下の上がり, 1＝横の板を付けない]。バギーに貼るとフレームに合わせて決まる（bgFaceB）
   設定：hd 鼻の板・gr 格子・lp 灯り（post 柄付き／in 埋め込み／row 列／quad 四つ目／eye 一つ目／slit 細い灯り）・sd 横の板2枚 */
const BGFC={
  fc_race:['丸い鼻と柄付きの灯り',{hd:'nose',gr:'grh',lp:'post',lr:.085,scp:1,sd:['p_pl','p_pl']}],
  fc_beak:['くちばしの鼻と細い灯り',{hd:'nose',gr:'beak',lp:'slit',lr:.05,scp:1,sd:['p_lou','p_pl']}],
  fc_rowh:['板の鼻と灯りの列',{hd:'hood',gr:'grh',lp:'row',lr:.075,sd:['p_lou','p_pl']}],
  fc_trail:['四角い鼻と縦の格子',{hd:'hood',gr:'grv',lp:'in',lr:.085,sd:['p_lou','p_pl']}],
  fc_tub:['桶形の丸目',{hd:'nose',gr:'grh',lp:'post',lr:.1,sd:['p_pl','p_pl']}],
  fc_quad:['四つ目の鼻',{hd:'hood',gr:'grv',lp:'quad',lr:.07,scp:1,sd:['p_pl','p_pl']}],
  fc_eye:['一つ目の鼻',{hd:'nose',gr:'ring',lp:'eye',lr:.16,sd:['p_lou','p_pl']}],
  fc_row:['むき出しの灯りの列',{lp:'row',lr:.075}],
  fc_tank:['むき出しの樽と丸い灯り',{lp:'post',lr:.085,tank:1,batt:1}],
  fc_open:['むき出しの電池と丸い灯り',{lp:'post',lr:.085,batt:1}]};
for(const [k,[n,o]] of Object.entries(BGAF))BGFC[k]=[n,Object.assign({hd:'art',lr:.085},o)]; // 絵からの顔（js/buggy-art.js）
const bgFace=O=>({B,K,a,b,h,q,P,t})=>{const xg=h-.06,w0=a/2,w1=w0*bg0(q,0,.62),y0=b/2,y1=y0-b*bg0(q,1,.28),l0=-b/2+b*bg0(q,4,0),l1=-b/2+b*bg0(q,2,.12),R=bg0(q,3,O.lr),k=x=>clamp(x/xg,0,1),W_=x=>lerp(w0,w1,k(x)),Yt=x=>lerp(y0,y1,k(x)),Yb=x=>lerp(l0,l1,k(x)),yf=y1-.026;
  // ほかの部品の形を、場所 o・向き X/Y/Z で置く（伸び縮みする小物は、標準の形を縮めて置く）
  const sub=(n,o,A,X,Y,Z,Q,mt)=>{const V=BGP[n],D=V[2],fx=V[5]&&V[5].fx,S=fx?D:A,k_=fx?A.map((v,i)=>v/D[i]):[1,1,1],s=V[3]==='f'?[k_[2],k_[1],k_[0]]:V[3]==='t'?[k_[0],k_[2],k_[1]]:k_,E=[X,Y,Z],N=[],C=bgKit(N);V[4]({B:C,K:C.K,G:bgGoods(C),a:S[0],b:S[1],h:S[2],q:Q||[],P:N,t});
    const m=(p,z)=>[0,1,2].map(i=>(z?0:o[i])+E[0][i]*p[0]*s[0]+E[1][i]*p[1]*s[1]+E[2][i]*p[2]*s[2]),det=v3.dot(v3.cross(X,Y),Z)<0;for(const p of N)P.push(Object.assign({},p,{faces:(p.faces||[]).map(g=>{const v=g.v.map(u=>m(u));if(det)v.reverse();const c=g.c;return Object.assign({},g,mt&&c[0]===1&&c[1]===1&&c[2]>4?{c:mt.map(x=>Math.min(255,x*c[2]/100))}:null,{v,fc:m(g.fc),n:norm(m(g.n,1))});})}));};
  const I=[1,0,0],J=[0,1,0],Z=[0,0,1],sl=(n,p0,p1,wd,hh,Q)=>{const u=[p1[0]-p0[0],p1[1]-p0[1],0],l=Math.hypot(...u),X=u.map(v=>v/l);sub(n,[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,0],[l,wd,hh],X,[-X[1],X[0],0],Z,Q);};
  // 骨：どの車両に貼っても、板と灯りがこの管につながる（バギーでは車台の管と重なる）
  for(const s of[1,-1]){B.t([[-.02,Yt(0)-.03,s*w0],[xg,yf-.004,s*w1]],.02);B.t([[-.02,l0+.02,s*w0],[xg,l1+.0,s*w1]],.018);B.t([[xg,l1,s*w1],[xg,yf,s*w1]],.018);}
  B.t([[xg,yf-.004,-w1],[xg,yf-.004,w1]],.02);B.t([[xg,l1,-w1],[xg,l1,w1]],.018);
  if(O.fn){O.fn({B,K,a,b,h,q,P,t},{xg,w0,w1,W:W_,Yt,Yb,l1,yf});return;}
  if(O.hd){sl(O.hd,[.01,y0],[xg-.02,Yt(xg-.02)],w0*2-.02,O.hd==='hood'?.07:.1,[W_(xg-.02)/w0]);
    if(O.scp){const u=xg*.2,g=x=>Yt(x)+.045;sl('scp',[u-.14,g(u-.14)],[u+.12,g(u+.12)],Math.min(.26,W_(u+.26)*1.5),.1);}
    if(!bg0(q,5,0))for(const s of[1,-1])[[0,.55],[.55,1]].forEach(([u,v],i)=>{const xa=.014+(xg-.028)*u,xb=.014+(xg-.028)*v,F=[Yb(xa),Yb(xb),Yt(xa)-.03,Yt(xb)-.03],m=Math.min(...F),M=Math.max(...F),za=W_(xa)+.018,zb=W_(xb)+.018,l=Math.hypot(xb-xa,zb-za),X=[(xb-xa)/l,0,s*(zb-za)/l];sub(O.sd[i],[(xa+xb)/2,(m+M)/2,s*(za+zb)/2],[l,M-m,.05],X,J,[-X[2]*s,0,X[0]*s],[...F.map(y=>(y-m)/(M-m)),i?.96:.92]);});}
  else if(O.batt)sub('batt',[xg*(O.tank?.8:.42),Yb(xg*(O.tank?.8:.42))+.03,0],BGP.batt[2],I,J,Z);
  if(!O.hd&&(O.batt||O.tank))for(const e of[-.09,.09]){const x=xg*(O.tank?.8:.42)+e;B.t([[x,Yb(x)+.012,-W_(x)],[x,Yb(x)+.012,W_(x)]],.016,BGC.P2);}
  if(O.tank){const x=xg*.45,r=Math.min(.18,.09+a*.06);for(const e of[-.1,.1])B.t([[x+e,Yt(x+e)-.03,-W_(x+e)],[x+e,Yt(x+e)-.03,W_(x+e)]],.016,BGC.P2);sub('tank',[x,Yt(x)-.012,0],[.34,Math.max(.4,W_(x)*2-.1),r*2+.07],I,J,Z,[W_(x)],[167,170,166]);}
  const gh=yf-l1,gm=(yf+l1)/2;
  if(O.gr==='grh'||O.gr==='grv')sub(O.gr,[xg,gm,0],[w1*2-.03,gh,.045],I,J,Z);
  if(O.gr==='beak'){const x=xg+.19,m=l1+gh*.42,w=w1*.86;K.plate([[xg,yf,-w1],[xg,yf,w1],[x,m+.02,w],[x,m+.02,-w]],[.004,.007,0],bgc_(1.03));K.plate([[xg,l1,w1],[xg,l1,-w1],[x,m-.02,-w],[x,m-.02,w]],[.004,-.007,0],bgc_(.72));for(const s of[1,-1])K.plate([[xg,l1,s*w1],[x,m-.02,s*w],[x,m+.02,s*w],[xg,yf,s*w1]],[0,0,s*.006],bgc_(.86));B.t([[x,m,-w],[x,m,w]],.024,BGC.P2);}
  if(O.gr==='ring'){const r=Math.min(gh*.5,w1*.8,O.lr*1.25);K.plate([[xg-.012,l1,-w1],[xg-.012,l1,w1],[xg-.012,yf,w1],[xg-.012,yf,-w1]],[.014,0,0],bgc_(.8));B.lamp(xg+.09,gm,0,r*.9);B.nt(()=>{K.tube([xg-.01,gm,0],[xg+.03,gm,0],r*.7,BGC.P2,16);for(const s of[1,-1])for(let i=0;i<4;i++){const y=gm+(i-1.5)*gh*.17,z=r*1.2;if(w1-.03-z>.03)K.box(xg,y-.012,s>0?z:-w1+.03,xg+.012,y+.012,s>0?w1-.03:-z,'#151412');}});for(const s of[1,-1])B.t([[xg,gm+s*r*1.02,-r*.7],[xg+.13,gm+s*r*.42,-r*.6],[xg+.13,gm+s*r*.42,r*.6],[xg,gm+s*r*1.02,r*.7]],.011,BGC.P2,.04);}
  if(O.lp==='post')for(const s of[1,-1])sub('lpost',[xg+.03,yf+.004,s*w1*.66],[.16,.22*R/.1,.26*R/.1].map((v,i)=>i?v:.16*Math.max(.8,R/.1)),I,J,Z);
  if(O.lp==='in')for(const s of[1,-1]){const r=Math.min(R,gh*.42);sub('lamp',[xg+.02,gm,s*w1*.68],[r*2.2,r*2.2,.13],I,J,Z);}
  if(O.lp==='row')sub('lrow',[xg,yf,0],[.18,Math.max(.44,w1*2),.09+R*2],I,J,Z);
  if(O.lp==='quad'){const r=Math.min(R,gh*.23,w1*.2);for(const s of[1,-1])for(const e of[1,-1])sub('lamp',[xg+.02,gm+e*r*1.12,s*(w1-r*1.25)],[r*2.1,r*2.1,.12],I,J,Z);}
  if(O.lp==='slit'){const x0=xg+.05,m=l1+gh*.42,y=lerp(yf,m+.02,.05/.19)+.006;B.nt(()=>{for(const s of[1,-1])for(let i=0;i<3;i++){const z=s*w1*(.4+i*.2);K.cbox(x0-.02,y-.03,z-w1*.085,x0+.05,y+.022,z+w1*.085,.006,BGC.K);K.glow([x0+.05,y-.004,z],[x0+.058,y-.004,z],Math.min(.024,w1*.075),BGC.GL,14);}});}};
/* ---- 前へ開いた空気の取り入れ口 ---- */
const bgScp=({B,K,a,b,h})=>{const w=b/2,x0=-a/2,x1=a/2;K.rings([[[x0,-.02,-w*.92],[x0,-.02,w*.92],[x0,h*.5,w*.77],[x0,h*.5,-w*.77]],[[x1,-.03,-w],[x1,-.03,w],[x1,h*.94,w*.88],[x1,h*.94,-w*.88]]],bgc_(.8));B.nt(()=>{K.plate([[x1,h*.1,-w*.8],[x1,h*.1,w*.8],[x1,h*.82,w*.76],[x1,h*.82,-w*.76]],[.003,0,0],'#151412');for(const z of[-w*.3,w*.3])K.box(x1,h*.1,z-.004,x1+.008,h*.84,z+.004,BGC.AL);});};
/* ---- 羽根：q＝柱の足もとの場所 [前x,前y,前z, 後ろx,後ろy,後ろz] ---- */
const bgWing=hi=>({B,K,a,b,h,q,t})=>{const w=b/2,D=a-.06,y=h-.31,R=.019*t,f=(k,z,o)=>[D/2-D*k,y+.05*k+.16*k*k+(o||0),z];
  const S=z=>[f(0,z,.004),f(.3,z,.022),f(.65,z,.016),f(1,z,.0),f(1,z,-.012),f(.65,z,-.006),f(.3,z,-.006),f(0,z,-.012)];K.rings([S(-w+.01),S(0),S(w-.01)],bgc_(1));for(const s of[1,-1])B.pl([[D*.62,y-.07,s*w],[-D*.66,y+.03,s*w],[-D*.7,y+.31,s*w],[-D*.1,y+.25,s*w],[D*.6,y+.06,s*w]],[0,0,-s*.008],bgc_(.8),.16);
  B.nt(()=>{const e=f(1.02,0);K.plate([[e[0],e[1],-w+.01],[e[0],e[1],w-.01],[e[0]-.02,e[1]+.06,w-.01],[e[0]-.02,e[1]+.06,-w+.01]],[-.005,0,0],BGC.K);for(const s of[1,-1])K.plate([f(.1,s*w*.42,.02),f(.9,s*w*.42,.022),f(.9,s*w*.62,.022),f(.1,s*w*.62,.02)],[0,.004,0],BGC.CR);});
  const F_=[bg0(q,0,D*.3),bg0(q,1,0),bg0(q,2,w*.6)],R_=[bg0(q,3,-D*.36),bg0(q,4,0),bg0(q,5,w*.6)];for(const s of[1,-1]){const u=f(.25,s*w*.6,-.008),v=f(.85,s*w*.6,-.008),A=[F_[0],F_[1],s*F_[2]],C=[R_[0],R_[1],s*R_[2]];B.t([A,u],R*1.1);B.t([C,v],R);if(hi)B.t([A,v],R*.66,BGC.P2);B.nt(()=>{for(const e of[A,C])K.cbox(e[0]-.035,e[1]-.02,e[2]-.03,e[0]+.035,e[1]+.02,e[2]+.03,.006,BGC.P2);});}};
/* ---- 平らな泥よけ・車体と一体の泥よけ：q＝[内側の縁の割合, 向き（1＝前の車輪・−1＝後ろ）, 後ろの端の付け根z, 前の端の付け根z, 後ろの下y, 前の下y] ---- */
const bgFen=body=>({B,K,a,b,h,q,t})=>{const dir=bg0(q,1,1),A=(body?[[-1.32,.86],[-1.12,1.5],[-.66,1.98],[-.2,2.08],[.4,2.06],[.86,1.8],[1.2,1.3]]:[[-.98,1.7],[-.68,1.97],[.55,1.97],[.92,1.74]]),sp=body?2.52:1.9,off=body?-.06:-.03,R=a/sp,mx=body?2.08:1.97,pt=A.map(([u,v])=>[dir*(u-off)*R,b/2+(v-mx)*R]).sort((m,n)=>m[0]-n[0]),zq=bg0(q,0,.22)*h,bz=x=>lerp(bg0(q,2,-.015),bg0(q,3,-.015),x/a+.5),by=x=>lerp(bg0(q,4,-b/2),bg0(q,5,-b/2),x/a+.5),k=body?1:.96;
  for(let i=0;i<pt.length-1;i++){const [u0,vp]=pt[i],[u1,vq]=pt[i+1],l=Math.hypot(u1-u0,vq-vp),n=[-(vq-vp)/l*.009,(u1-u0)/l*.009,0],h0=body?bz(u0):zq,h1=body?bz(u1):zq;B.pl([[u0,vp,h0],[u1,vq,h1],[u1,vq,h],[u0,vp,h]],n,bgc_(k),body?0:.2);K.plate([[u0,vp,h],[u1,vq,h],[u1,vq-.045,h+.004],[u0,vp-.045,h+.004]],[0,0,.007],bgc_(.84));
    if(body){const w0=Math.min(vp-.01,by(u0)),w1=Math.min(vq-.01,by(u1));K.plate([[u0,w0,bz(u0)],[u1,w1,bz(u1)],[u1,vq,bz(u1)],[u0,vp,bz(u0)]],[0,0,.006],bgc_(.74));}}
  if(!body){const [ua,va]=pt[1],[ub,vb]=pt[2];for(const [u,v] of[[lerp(ua,ub,.15),va],[lerp(ua,ub,.85),vb]])B.t([[u*.9,by(u),bz(u)],[u,v-.012,zq+.03],[u,v-.012,h-.03]],.019*t,BGC.P2,.05);}
  B.nt(()=>{const [u,v]=pt[0],y=v-.03;K.plate([[u,y,zq+.02],[u,y,h],[u-.03,y-.2,h],[u-.03,y-.2,zq+.02]],[-.006,0,0],'#232220');});};
/* ---- 灯りの列：柱で立てた管に、丸い灯りを並べる（b＝横の幅） ---- */
const bgLrow=({B,K,a,b,h,t})=>{const r=Math.min((h-.07)/2,.12,b/4),n=Math.max(2,Math.round(b/(r*3.1))),y=h-r-.005,yb=y-r-.02,z=b/2-r-.01,e=b/2-.02;B.t([[-a*.3,-.02,-e],[-.02,yb,-e],[-.02,yb,e],[-a*.3,-.02,e]],.018*t,bgc_(1),.03);for(let i=0;i<n;i++){const zz=lerp(-z,z,i/(n-1));B.lamp(a/2-.03,y,zz,r*(n>2&&i%(n-1)?.88:1));B.nt(()=>K.cbox(-.035,yb-.01,zz-.02,a/2-.05,y-r*.5,zz+.02,.005,BGC.K));}};
const BGP={
  // ---- 前 ----
  nose:[0,'丸い鼻の板',[.9,.8,.1],'t',({B,K,a,b,h,q})=>{const e=bg0(q,0,.45),ri=h-.03,V=[0,.5,1],pt=(k,v)=>{const w=lerp(b/2,b/2*e,k)-.004;return[lerp(-a/2,a/2,k),.008+ri*(1-k*.5)*(1-v*v),v*w];};for(const s of[1,-1])for(let i=0;i<2;i++)for(let j=0;j<2;j++){const k0=i*.5,k1=k0+.5,g=.005;B.pl([pt(k0+g,V[j]*s),pt(k1-g,V[j]*s),pt(k1-g,V[j+1]*s),pt(k0+g,V[j+1]*s)],[0,.007,0],bgc_([1,.95,1.04,.92][(i*2+j+(s>0?0:1))%4]),j?.2:0);}
    B.nt(()=>{const at=(k,v)=>{const u=pt(k,v);return[u[0],u[1]+.008,u[2]];};for(const s of[1,-1])K.plate([at(.04,s*.18),at(.96,s*.18),at(.96,s*.4),at(.04,s*.3)],[0,.0025,0],BGC.CR);for(const k of[.06,.94])K.box(lerp(-a/2,a/2,k)-.012,-.02,-lerp(b/2,b/2*e,k)+.02,lerp(-a/2,a/2,k)+.012,.006,lerp(b/2,b/2*e,k)-.02,BGC.P2);const c=at(.52,0);K.tube([c[0],c[1]-.03,0],[c[0],c[1]+.02,0],.045,BGC.AL2,14);K.tube([c[0],c[1]+.02,0],[c[0],c[1]+.028,0],.027,BGC.G,12);});},{sk:1}],
  hood:[0,'羽板のある平らな鼻の板',[.9,1,.07],'t',({B,K,a,b,h,q})=>{const e=bg0(q,0,.6),V=[0,.86,1],pt=(k,v)=>{const w=lerp(b/2,b/2*e,k)-.004;return[lerp(-a/2,a/2,k),.008+(v<.99?.03*(1-k*.5):0),v*w];};for(const s of[1,-1])for(let i=0;i<2;i++)for(let j=0;j<2;j++){const k0=i*.5,k1=k0+.5,g=.005;B.pl([pt(k0+g,V[j]*s),pt(k1-g,V[j]*s),pt(k1-g,V[j+1]*s),pt(k0+g,V[j+1]*s)],[0,.007,0],bgc_([1,.95,1.03,.92][(i*2+j+(s>0?0:1))%4]),j?.2:0);}
    B.nt(()=>{const at=(k,v)=>{const u=pt(k,v);return[u[0],u[1]+.01,u[2]];};for(const k of[.06,.94])K.box(lerp(-a/2,a/2,k)-.012,-.02,-lerp(b/2,b/2*e,k)+.02,lerp(-a/2,a/2,k)+.012,.006,lerp(b/2,b/2*e,k)-.02,BGC.P2);const n=Math.max(3,Math.round(a*5.6));for(const s of[1,-1])for(let i=0;i<n;i++){const k=.16+i*.4/n,u=at(k,s*.2),v=at(k,s*.62);K.plate([[u[0]-.03,u[1]+.001,u[2]],[v[0]-.03,v[1]+.001,v[2]],[v[0]-.036,v[1]+.018,v[2]],[u[0]-.036,u[1]+.018,u[2]]],[-.003,0,0],'#191816');}
      for(const s of[1,-1]){const c=at(.9,s*.7);K.cbox(c[0]-.05,c[1]-.014,c[2]-.018,c[0]+.03,c[1]+.016,c[2]+.018,.005,BGC.AL2);}});const n=Math.max(3,Math.round(a*5.6));for(const s of[1,-1])for(let i=0;i<n;i++){const k=.16+i*.4/n,u=pt(k,s*.2),v=pt(k,s*.62);K.plate([[u[0],u[1]+.01,u[2]],[v[0],v[1]+.01,v[2]],[v[0]-.03,v[1]+.032,v[2]],[u[0]-.03,u[1]+.032,u[2]]],[0,.004,0],bgc_(.78));}},{sk:1}],
  scp:[0,'上に開いた空気の取り入れ口',[.28,.28,.1],'t',bgScp],
  grh:[0,'横の格子',[.5,.3,.05],'f',({B,K,a,b,h,q})=>{const w=a/2;K.plate([[-.01,-b/2,-w],[-.01,-b/2,w],[-.01,b/2,w],[-.01,b/2,-w]],[.014,0,0],bgc_(.8));B.nt(()=>{const v=w*.8,u=b*.36;K.plate([[.004,-u,-v],[.004,-u,v],[.004,u,v],[.004,u,-v]],[.004,0,0],'#151412');const n=Math.max(3,Math.round(b/.07));for(let i=0;i<n;i++){const y=lerp(-u+.02,u-.02,i/(n-1));K.box(.004,y-.006,-v,h-.02,y+.006,v,BGC.G);}for(const z of[-v,0,v])K.box(.004,-u,z-.006,h-.026,u,z+.006,BGC.G);});},{sk:1}],
  grv:[0,'縦の格子',[.7,.4,.05],'f',({B,K,a,b,h})=>{const w=a/2;K.plate([[-.01,-b/2,-w],[-.01,-b/2,w],[-.01,b/2,w],[-.01,b/2,-w]],[.014,0,0],bgc_(.8));B.nt(()=>{const v=w*.72,u=b*.37;K.plate([[.004,-u,-v],[.004,-u,v],[.004,u,v],[.004,u,-v]],[.004,0,0],'#151412');const n=Math.max(4,Math.round(v*2/.08));for(let i=0;i<n;i++){const z=lerp(-v*.95,v*.95,i/(n-1));K.cbox(.004,-u-.01,z-.011,h-.02,u+.01,z+.011,.004,BGC.G);}for(const s of[1,-1])for(const y of[1,-1])K.tube([.002,y*b*.42,s*w*.88],[.012,y*b*.42,s*w*.88],.01,BGC.AL2,6);});},{sk:1}],
  lamp:[0,'丸い灯り',[.18,.18,.14],'f',({B,K,a,b,h})=>{const r=Math.min(a,b)/2.16;K.cbox(-.02,-.03,-.03,.05,.03,.03,.008,bgc_(1));K.cbox(-.02,-.05,-.05,.006,.05,.05,.004,bgc_(.8));B.lamp(h-.035,0,0,r,.9);},{fx:1,dc:BGIR}],
  lpost:[0,'柄付きの丸い灯り',[.16,.22,.26],'t',({B,K,h})=>{B.t([[-.05,-.02,0],[-.05,.1,0],[-.02,h-.11,0]],.017,bgc_(1),.03);K.cbox(-.085,-.02,-.04,-.015,.012,.04,.005,bgc_(.8));B.nt(()=>K.cbox(-.05,h-.135,-.022,.02,h-.085,.022,.006,BGC.K));B.lamp(.05,h-.11,0,.1);},{fx:1,dc:BGIR}],
  lrow:[0,'丸い灯りの列',[.18,.9,.28],'t',bgLrow,{dc:BGIR}],
  bar:[0,'横長の守り',[1.3,.3,.3],'f',({B,K,a,b,h,q,t})=>{const w=a/2,nz=bg0(q,0,.5)*w,x=h-.06,y=-.01,R1=.027*t,R2=.019*t;for(const s of[1,-1]){B.t([[-.02,-b/2,s*nz*.8],[x,y-.02,s*nz*.8]],R2*1.2);B.t([[-.02,b/2,s*nz*.7],[x,y+.02,s*nz*.7]],R2);B.t([[-.01,-b/2,s*nz],[x-.03,y,s*w*.86]],R2*.8,BGC.P2);}
    const S=(z,k)=>[[x-.012-k*.05,y-.05*(1-k*.4),z],[x+.022-k*.05,y-.055*(1-k*.4),z],[x+.034-k*.05,y,z],[x+.022-k*.05,y+.055*(1-k*.4),z],[x-.012-k*.05,y+.05*(1-k*.4),z]];K.rings([S(-w,1),S(-w*.8,0),S(w*.8,0),S(w,1)],bgc_(1));B.nt(()=>{for(const s of[1,-1])for(const f of[.3,.62])K.tube([x+.03,y,s*w*f],[x+.04,y,s*w*f],.018,BGC.K,8);});K.plate([[x+.027,y-.036,-w*.24],[x+.027,y-.036,w*.24],[x+.031,y+.036,w*.24],[x+.031,y+.036,-w*.24]],[.004,0,0],bgc_(.72));},{sk:1,dc:'#8d9190'}],
  hoop:[0,'細い管の輪',[.7,.3,.24],'f',({B,K,a,b,h,t})=>{const w=a/2,x=h-.05,R1=.027*t,R2=.02*t,y0=-b/2,y1=b/2;B.t([[-.02,y0,-w],[x,y0+.05,-w*.9],[x,y0+.05,w*.9],[-.02,y0,w]],R1,bgc_(1),.12);B.t([[-.03,y1,-w],[x-.06,y1+.04,-w*.8],[x-.06,y1+.04,w*.8],[-.03,y1,w]],R2,bgc_(1),.12);for(const z of[-w*.5,w*.5])B.t([[x,y0+.05,z],[x-.06,y1+.04,z]],R2*.85,bgc_(1.25));},{sk:1,dc:BGIR}],
  bull:[0,'太い管の枠',[1.2,.6,.34],'f',({B,K,a,b,h,q,t})=>{const w=a/2-.04,nz=bg0(q,0,.85)*w,x=h-.08,y0=-b/2+.05,y1=b/2,R1=.034*t,R2=.021*t,M=lerp(y0,y1,.5);B.t([[-.02,-b/2+.02,-nz*.85],[x,y0,-w],[x+.02,y1,-w*.8],[x+.02,y1,w*.8],[x,y0,w],[-.02,-b/2+.02,nz*.85]],R1,bgc_(1),.12);B.t([[x,y0,-w+.03],[x,y0,w-.03]],R1,bgc_(1));B.t([[x+.01,M,-w*.9],[x+.01,M,w*.9]],R2,bgc_(1.25));for(const z of[-w*.36,w*.36])B.t([[x,y0,z],[x+.02,y1,z]],R2,bgc_(1.25));B.lr([[-.03,y1-.18,nz*.6],[x+.015,lerp(y0,y1,.72),w*.86]],R2,bgc_(1));for(const s of[1,-1])B.ring([x+.045,y0-.03,s*w*.62],'z',.04,.013,BGC.OR);},{sk:1,dc:BGIR}],
  winch:[0,'巻き上げ機',[.46,.2,.26],'f',({B,K,h})=>{const y=0;for(const s of[1,-1])K.cbox(.06,y-.07,s*.165-.035,.2,y+.06,s*.165+.035,.01,bgc_(1));B.nt(()=>{K.tube([.13,y,-.14],[.13,y,.14],.05,'#8a7a5a',14);for(let i=0;i<7;i++)K.tube([.13,y,-.12+i*.036],[.13,y,-.1+i*.036],.056,'#a08a5c',14);});K.cbox(-.02,y-.09,-.22,h-.03,y-.066,.22,.005,bgc_(.8));B.t([[.18,y-.03,.02],[h-.03,y-.05,.02]],.012,'#a08a5c');B.ring([h-.03,y-.09,.02],'z',.03,.009,BGC.OR);},{fx:1,dc:'#55595b'}],
  skid:[0,'前の底を守る板',[.6,.1,.22],'f',({B,K,a,b,h})=>{const w=a/2;K.plate([[-.05,-b*.3,-w],[-.05,-b*.3,w],[h-.05,b*.3,w*.94],[h-.05,b*.3,-w*.94]],[.003,-.01,0],bgc_(1));B.nt(()=>{const n=Math.max(2,Math.round(a/.18));for(let i=0;i<n;i++){const z=lerp(-w*.8,w*.8,i/(n-1));K.tube([.02,-b*.13,z],[.021,-b*.13-.014,z],.012,BGC.G,8);K.tube([h-.08,b*.21,z],[h-.079,b*.21-.014,z],.012,BGC.G,8);}for(const s of[1,-1])K.cbox(-.04,-b*.24,s*w*.7-.015,.03,b*.5,s*w*.7+.015,.004,BGC.P2);});},{sk:1,dc:'#8d9190'}],
  tank:[0,'磨いた燃料の樽',[.34,.8,.36],'t',({B,K,b,h,q})=>{const r=(h-.07)/2,z=b/2,y=r+.03,n=B.P.length;K.loftW([[0,y,-z],[0,y,-z+.03],[0,y,-z+.06],[0,y,z-.06],[0,y,z-.03],[0,y,z]],t=>r*(t<.05||t>.95?.55:t<.25||t>.75?.9:1),bgc_(1),18);B.P[n].sm=1;B.nt(()=>{for(const s of[1,-1]){K.tube([0,y,s*z*.6-.014],[0,y,s*z*.6+.014],r*1.03,'#4d3a28',18);K.cbox(-.05,-.02,s*z*.6-.018,.05,y-r*.7,s*z*.6+.018,.006,BGC.P2);}K.tube([0,y+r*.9,z*.2],[0,y+r+.035,z*.2],.032,BGC.G,12);K.tube([0,-.004,-bg0(q,0,z*.72)],[0,-.004,bg0(q,0,z*.72)],.02,BGC.P2,8);});},{dc:'#a7aaa6'}],
  batt:[0,'電池の箱',[.24,.22,.22],'t',({B,K})=>{K.cbox(-.11,-.015,-.1,.11,.17,.1,.012,bgc_(1));B.nt(()=>{K.cbox(-.085,.17,-.075,.085,.183,.075,.004,BGC.OR);for(const s of[1,-1])K.tube([0,.183,s*.045],[0,.2,s*.045],.012,BGC.AL2,8);K.box(-.118,.08,-.106,.118,.1,.106,BGC.AL);});},{fx:1,dc:'#2c2e30'}],
  // ---- 横 ----
  p_pl:[1,'平らな横板',[.9,.4,.05],'s',E=>{bgPan(E,{});},{sk:1}],
  p_lou:[1,'羽板のある横板',[.7,.4,.06],'s',E=>{const H=bgPan(E,{}),{K,B,a}=E,n=Math.max(3,Math.round(a*7));for(let i=0;i<n;i++){const x=lerp(H.x0,H.x1,lerp(.22,.78,i/(n-1))),yl=H.y(x,.25),yh=H.y(x,.75);K.plate([H.at(x-.016,yl,.007),H.at(x+.014,yl,.02),H.at(x+.014,yh,.02),H.at(x-.016,yh,.007)],[0,0,.004],bgc_(.8*H.k));B.nt(()=>K.plate([H.at(x+.014,yl+.006,.006),H.at(x+.022,yl+.006,.006),H.at(x+.022,yh-.006,.006),H.at(x+.014,yh-.006,.006)],[0,0,.004],'#191816'));}},{sk:1}],
  p_num:[1,'番号の横板',[.8,.4,.05],'s',E=>{const H=bgPan(E,{}),{K,B,a,b}=E;B.nt(()=>{const h=Math.min(.24,b*.62),w=Math.min(a*.34,h*.95),y=H.y(0,.5)-h/2,m=v=>H.at(v[0],v[1],.008);K.plate([[-w,y],[w,y+.01],[w-.02,y+h],[-w+.02,y+h]].map(m),[0,0,.003],BGC.CR);const n=10+(L*17+W*31+parseInt((CFG.col||'#888888').slice(1,3),16))%89,g=h*.42;[Math.floor(n/10),n%10].forEach((v,i)=>bgDigit(K,v,(x,yy)=>H.at(x,yy,.0115),i?.018:-.018-g,y+h*.15,g,h*.7,'#26241f'));});},{sk:1}],
  p_bead:[1,'打ち出しの筋の横板',[1,.5,.05],'s',E=>{const H=bgPan(E,{});bgBead(E,H,Math.max(1,Math.round(E.b/.22)));},{sk:1}],
  p_door:[1,'扉の板',[.74,.5,.07],'s',E=>{const H=bgPan(E,{}),{K,B}=E;bgBead(E,H,1);const x1=H.x1,x0=H.x0;B.nt(()=>{for(const f of[.26,.8]){const y=H.y(x1,f);K.cbox(x1-.05,y-.02,.022,x1+.006,y+.02,.042,.004,BGC.P2);}const x=x0+.1,y=H.y(x,.8);K.cbox(x-.05,y-.014,.038,x+.05,y+.014,.052,.005,BGC.AL2);for(const e of[-.045,.045])K.tube([x+e,y,.02],[x+e,y,.044],.008,BGC.K,6);const w=.05;for(let i=0;i<5;i++){const u=lerp(x0+.05,Math.min(x1-.12,x0+.55),i/5);if(u+w+.03>x1)break;K.plate([H.at(u,H.y(u,.05),.008),H.at(u+w,H.y(u+w,.05),.008),H.at(u+w+.03,H.y(u+w,.05)+.06,.008),H.at(u+.03,H.y(u,.05)+.06,.008)],[0,0,.002],i%2?'#26241f':'#c09030');}});},{sk:1}],
  p_pat:[1,'継ぎはぎの横板',[.9,.5,.06],'s',E=>{const H=bgPan(E,{}),{K,B,a,b}=E,R=i=>{const v=Math.sin(i*127.1+a*53+b*71)*43758.5;return v-Math.floor(v);};bgBead(E,H,1);const n=Math.max(2,Math.round(a*2.4));for(let i=0;i<n;i++){const w=Math.min(a*.2,.09+.06*R(i)),v=Math.min(b*.24,.06+.05*R(i+5)),x=clamp(lerp(H.x0,H.x1,(i+.3+.4*R(i+8))/n),H.x0+w+.02,H.x1-w-.02),y=H.y(x,.3+.4*R(i+11)),c=[bgc_(.74),'#7a4a34','#7d7c74',bgc_(1.12)][(i+Math.floor(R(3)*4))%4];K.plate([[x-w,y-v],[x+w*.9,y-v*1.1],[x+w,y+v*.9],[x-w*.95,y+v]].map(q=>H.at(q[0],q[1],.012)),[0,0,.006],c);B.nt(()=>{for(const [p,q] of[[-.85,-.8],[.78,-.85],[.84,.7],[-.8,.8]])K.tube(H.at(x+w*p,y+v*q,.017),H.at(x+w*p,y+v*q,.024),.008,BGC.AL2,6);});}},{sk:1}],
  p_cl:[1,'ひもで締めた布張り',[.9,.45,.05],'s',E=>{bgPan(E,{cloth:1});},{sk:1,dc:'#8a7c5a'}],
  p_sill:[1,'下の縁の鉄板',[1,.12,.04],'s',E=>{bgPan(E,{raw:1,bolt:.16});},{sk:1,dc:'#55595b'}],
  p_net:[1,'籠の横の網',[.6,.8,.05],'s',({B,K,a,b,h,q})=>{const e=.0,y=(x,v)=>{const u=x/a+.5;return(lerp(lerp(bg0(q,0,0),bg0(q,1,0),u),lerp(bg0(q,2,1),bg0(q,3,1),u),v)-.5)*b;},x0=-a/2+.01,x1=a/2-.01,A=[[x0,y(x0,0)+.01,e],[x1,y(x1,0)+.01,e],[x1,y(x1,1)-.01,e],[x0,y(x0,1)-.01,e]],nu=Math.max(3,Math.round(a/.11)),nv=Math.max(3,Math.round(b/.13)),P=(u,v)=>[0,1,2].map(k=>lerp(lerp(A[0][k],A[1][k],u),lerp(A[3][k],A[2][k],u),v));for(let i=0;i<=nu;i++)K.tube(P(i/nu,0),P(i/nu,1),i%nu?.008:.012,bgc_(1),5);for(let i=0;i<=nv;i++)K.tube(P(0,i/nv),P(1,i/nv),i%nv?.008:.012,bgc_(1),5);B.nt(()=>{for(const [u,v] of[[0,0],[1,0],[1,1],[0,1]]){const c=P(u,v);K.cbox(c[0]-.02,c[1]-.02,-.02,c[0]+.02,c[1]+.02,.02,.005,BGC.AL2);}});},{sk:1,dc:'#2a2b2a'}],
  pod:[1,'横の空気の取り入れ口',[1,.38,.24],'s',({B,K,a,b,h,q})=>{const zr=bg0(q,0,-.02),x0=-a/2,x1=a/2,y=-b/2,z=h-.03,iz=x=>lerp(zr,-.02,clamp((x-x0)/(a*.5),0,1));K.rings([[x0,.55,.7],[lerp(x0,x1,.35),1,1],[x1-.012,.94,1]].map(([x,u,v])=>[[x,y,iz(x)],[x,y,z*v-.05],[x,y+.05,z*v],[x,y+b*u-.06,z*v-.02],[x,y+b*u,z*v-.08],[x,y+b*u,iz(x)]]),bgc_(.92));
    B.nt(()=>{const h1=b*.94,e=x1-.012;K.plate([[e,y+.02,.01],[e,y+.02,z-.05],[e,y+h1-.05,z-.045],[e,y+h1-.025,.01]],[.004,0,0],'#151412');for(let i=0;i<4;i++){const v=y+.05+i*(h1-.1)/3;K.box(e+.003,v-.005,.01,x1,v+.005,z-.03,BGC.AL);}for(let i=0;i<3;i++){const x=lerp(x0,x1,.42+i*.2);K.tube([x,y+b*.93,.05],[x,y+b+.008,.05],.012,BGC.AL2,8);}});},{sk:1}],
  nerf:[1,'横の守り管と踏み板',[1.2,.12,.26],'s',({B,K,a,h,t})=>{const x0=-a/2+.02,x1=a/2-.02,z=h-.05,R1=.03*t,R2=.02*t;B.t([[x0,.01,-.02],[x0+.12,0,z],[x1-.12,0,z],[x1,.01,-.02]],R1,bgc_(1),.1);for(const e of[.33,.67])B.t([[lerp(x0,x1,e),.01,-.02],[lerp(x0,x1,e),0,z]],R2,bgc_(1.25));B.nt(()=>{const u=lerp(x0,x1,.3),v=lerp(x0,x1,.7),n=Math.max(3,Math.round((v-u)/.1));K.plate([[u,.022,.02],[v,.022,.02],[v,.022,z-.01],[u,.022,z-.01]],[0,.008,0],BGC.G);for(let i=0;i<n;i++)K.box(lerp(u,v,(i+.5)/n)-.012,.028,.04,lerp(u,v,(i+.5)/n)+.012,.037,z-.03,BGC.AL);});},{sk:1,dc:BGIR}],
  pipe:[1,'横を通る排気管',[1.4,.2,.18],'s',({B,K,a,b,h,q})=>{const zr=bg0(q,0,-.02),x0=-a/2+.1,x1=a/2-.02,z=.075,y=0,n=B.P.length,P=B.P;B.nt(()=>K.loftW(bgBend([[x1,y+.03,-.06],[x1-.03,y+.02,z],[lerp(x0,x1,.75),y,z],[lerp(x0,x1,.7),y,z]],.06),.03,'#7a5a44',12));K.loftW([[lerp(x0,x1,.72),y,z],[lerp(x0,x1,.69),y,z],[lerp(x0,x1,.12),y,z],[lerp(x0,x1,.09),y,z]],t=>t<.1||t>.9?.045:.068,bgc_(1),16);B.nt(()=>{K.loftW([[lerp(x0,x1,.1),y,z],[x0,y+.01,z],[x0-.08,y+.03,z+.01]],.036,'#5d5148',12);for(let i=n;i<P.length;i++)P[i].sm=1;const m=Math.max(4,Math.round(a*5));for(let i=0;i<m;i++){const x=lerp(x0,x1,.2+i*.46/m);K.cbox(x-.012,y-.028,z+.058,x+.012,y+.028,z+.074,.004,BGC.G);}for(const e of[.2,.62]){const x=lerp(x0,x1,e);K.cbox(x-.016,y-.012,lerp(zr,-.02,e)-.01,x+.016,y+.012,z,.004,BGC.P2);}});},{dc:'#8d9190'}],
  f_flat:[1,'平らな板の泥よけ',[.95,.75,.5],'s',bgFen(0),{}],
  f_body:[1,'車体と一体の泥よけ',[1.2,.7,.5],'s',bgFen(1),{}],
  f_cyc:[1,'車輪に沿う丸い泥よけ',[1,.62,.5],'s',({B,K,a,b,h,q,t})=>{const R=a/1.98,N=11,cy=b/2-R,z0=bg0(q,0,.22)*h,dir=bg0(q,1,1),A=i=>dir*lerp(-1.35,.7,i/N),pt=(u,r,z)=>[Math.sin(u)*r-dir*-.14*R,cy+Math.cos(u)*r-.01,z];for(let i=0;i<N;i++){const u=A(i),v=A(i+1),m=(u+v)/2;K.plate([pt(u,R,z0),pt(v,R,z0),pt(v,R,h),pt(u,R,h)],[Math.sin(m)*-.008,Math.cos(m)*-.008,0],bgc_(i%3===2?.92:1));for(const e of[z0,h])K.plate([pt(u,R,e),pt(v,R,e),pt(v,R-.03,e),pt(u,R-.03,e)],[0,0,e===h?.006:-.006],bgc_(.8));}
    for(const u of[-.75,-.05,.5]){const c=pt(u*dir,R+.012,(z0+h)/2),i=pt(u*dir,R+.012,z0-.01);B.t([pt(u*dir,R+.012,h-.05),c,i,[i[0]*.3,bg0(q,2,-b/2+.04),-.02]],.014*t,BGC.P2,.05);}}],
  // ---- 屋根と窓 ----
  r_plate:[2,'屋根の板',[1,.9,.05],'t',({B,K,a,b})=>{const w=b/2,N=Math.max(1,Math.round(a/.55));for(let i=0;i<N;i++)for(const s of[1,-1]){const u=lerp(-a/2,a/2,i/N)+.004,v=lerp(-a/2,a/2,(i+1)/N)-.004;B.pl([[u,.022,0],[v,.022,0],[v,.004,s*w],[u,.004,s*w]],[0,.007,0],bgc_([1,.94,.97,1.03][(i*2+(s>0?0:1))%4]),.2);}B.nt(()=>{for(const e of[.12,.88])K.box(lerp(-a/2,a/2,e)-.012,-.02,-w+.04,lerp(-a/2,a/2,e)+.012,.008,w-.04,BGC.P2);});},{sk:1}],
  r_net:[2,'屋根の網',[1,.9,.05],'t',({B,K,a,b,t})=>{const x=a/2-.01,z=b/2-.02,nu=Math.max(3,Math.round(a/.11)),nv=Math.max(3,Math.round(b/.11));for(let i=0;i<=nu;i++){const u=lerp(-x,x,i/nu);K.tube([u,0,-z],[u,0,z],i%nu?.007:.012,bgc_(1),5);}for(let i=0;i<=nv;i++){const v=lerp(-z,z,i/nv);K.tube([-x,0,v],[x,0,v],i%nv?.007:.012,bgc_(1),5);}B.nt(()=>{for(const s of[1,-1])for(const e of[1,-1])K.cbox(e*x-.02,-.02,s*z-.02,e*x+.02,.014,s*z+.02,.005,BGC.AL2);});},{sk:1,dc:'#2a2b2a'}],
  r_cloth:[2,'管に掛けた布の屋根',[1.05,.95,.08],'t',({B,K,a,b,t})=>{const N=6,M=6,hr=b/2-.012,S=[],R1=.027*t;for(let i=0;i<=N;i++)S.push([...Array(M+1).keys()].map(j=>{const u=i/N,v=j/M*2-1;return[lerp(-a/2,a/2,u),R1+.012-.028*(1-v*v)*Math.sin(u*Math.PI)-(Math.abs(v)===1?.03:0),v*hr];}));for(let i=0;i<N;i++)for(let j=0;j<M;j++)K.plate([S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]],[0,.006,0],bgc_(.94+.08*((i+j)&1)));
    B.lr([[-a/2+.03,0,hr-.03],[a/2-.03,0,hr-.03]],.018*t);B.nt(()=>{for(const s of[1,-1])for(let i=0;i<=N;i++){const x=lerp(-a/2+.07,a/2-.07,i/N);K.tube([x,.004,s*(hr+.005)],[x+.02,-.02,s*(hr-.035)],.005,'#c8b890',5);}for(const e of[.33,.66]){const x=lerp(-a/2,a/2,e);K.box(x-.012,-.012,-hr+.03,x+.012,-.004,hr-.03,BGC.P2);}});},{sk:1,dc:'#7c7050'}],
  r_rack:[2,'低い柵の荷台',[1,.9,.2],'t',({B,K,a,b,h,q,t})=>{const x=a/2-.02,z=b/2-.02,y=.07,R=.019*t,y1=h-.03;const loop=Y=>B.t([[-x,Y,-z],[x,Y,-z],[x,Y,z],[-x,Y,z],[-x,Y,-z]],R,bgc_(1),.05);loop(y);loop(y1);const n=Math.max(2,Math.round(a/.6));for(let i=0;i<=n;i++){const u=lerp(-x,x,i/n),k=i/n*2,l=k<=1?lerp(bg0(q,0,.02),bg0(q,1,.02),k):lerp(bg0(q,1,.02),bg0(q,2,.02),k-1),zz=k<=1?lerp(bg0(q,3,z),bg0(q,4,z),k):lerp(bg0(q,4,z),bg0(q,5,z),k-1);for(const s of[1,-1])B.t([[u,-l,s*zz],[u,y,s*z],[u,y1,s*z]],R*.9,bgc_(1.25),.02);}for(const s of[1,-1])B.t([[-x,y-R*.6,s*z*.5],[x,y-R*.6,s*z*.5]],R*.8,BGC.P2);
    B.nt(()=>{const m=Math.max(4,Math.round(a/.13));for(let i=0;i<=m;i++){const u=lerp(-x+.04,x-.04,i/m);K.box(u-.05,y-.004,-z,u+.05,y+.01,z,i%2?'#7a6040':'#86694a');}});},{sk:1,dc:BGIR}],
  w_glass:[2,'ガラスの風よけ',[1,.5,.05],'f',({B,K,a,b,q})=>{const w=a/2,k=bg0(q,0,.92),e=(u,v)=>[0,(v-.5)*b,lerp(-w,w,u)*lerp(1,k,v)],st=(u0,vj,u1,vk,c,o)=>K.plate([e(u0,vj),e(u1,vj),e(u1,vk),e(u0,vk)].map(v=>[v[0]+(o||0),v[1],v[2]]),[.006,0,0],c);B.nt(()=>{for(const [u,v] of[[0,.5],[.5,1]])st(u+.012,.03,v-.012,.96,'#33484c');for(const u of[.12,.2,.62,.67])K.plate([e(u,.06),e(u+.05,.06),e(u+.17,.92),e(u+.12,.92)].map(v=>[v[0]+.007,v[1],v[2]]),[.002,0,0],'#5d7a7c');});for(const [u0,vj,u1,vk] of[[0,0,1,.045],[0,.945,1,1],[.488,0,.512,1],[0,0,.018,1],[.982,0,1,1]]){st(u0,vj,u1,vk,bgc_(1),.004);st(u0,vj,u1,vk,bgc_(1),-.012);}B.nt(()=>{for(const s of[.03,.97])for(const v of[.03,.97]){const c=e(s,v);K.cbox(-.02,c[1]-.018,c[2]-.018,.02,c[1]+.018,c[2]+.018,.005,BGC.AL2);}});},{sk:1,dc:'#2a2c2e'}],
  w_net:[2,'金網の風よけ',[1,.6,.05],'f',({B,K,a,b,q})=>{const w=a/2,k=bg0(q,0,.9),e=(u,v)=>[0,(v-.5)*b,lerp(-w,w,u)*lerp(1,k,v)],nu=Math.max(4,Math.round(a/.1)),nv=Math.max(4,Math.round(b/.1));for(let i=0;i<=nu;i++)K.tube(e(i/nu,.0),e(i/nu,1),i%nu?.0055:.011,bgc_(1),5);for(let i=0;i<=nv;i++)K.tube(e(0,i/nv),e(1,i/nv),i%nv?.0055:.011,bgc_(1),5);B.nt(()=>{for(const u of[0,1])for(const v of[0,1]){const c=e(u,v);K.cbox(-.02,c[1]-.018,c[2]-.018,.018,c[1]+.018,c[2]+.018,.005,BGC.AL2);}});},{sk:1,dc:'#2a2b2a'}],
  // ---- 後ろ ----
  t_cowl:[3,'羽板のある後ろの覆い',[.6,.9,.1],'t',({B,K,a,b,q})=>{const e=bg0(q,0,1),w=x=>b/2*lerp(e,1,x/a+.5),x0=-a/2+.004,x1=a/2-.004;for(const s of[1,-1])B.pl([[x1,.01,s*w(x1)],[x0,.01,s*w(x0)],[x0,.055,0],[x1,.055,0]],[0,.008,0],bgc_(s>0?1:.96),.25);const n=Math.max(2,Math.round(a/.11));for(let i=0;i<n;i++){const x=lerp(x1-.1,x0+.06,i/(n-1)),v=w(x)*.4;K.plate([[x,.045,-v],[x,.045,v],[x-.05,.073,v],[x-.05,.073,-v]],[0,.005,0],bgc_(.74));B.nt(()=>K.box(x-.05,.04,-v,x-.044,.07,v,'#191816'));}B.nt(()=>{for(const x of[x0+.05,x1-.05])K.box(x-.012,-.02,-w(x)+.02,x+.012,.016,w(x)-.02,BGC.P2);});},{sk:1}],
  t_spare:[3,'予備のタイヤ',[.8,.8,.4],'t',({B,K,P,a,h})=>{const R=a/2,w=h-.1,F=v=>[v[0],v[2]+w/2+.03,-v[1]];let hh=typeof HUBN!=='undefined'&&HUBN.dish?1:0,Q;if(hh){HUBCUR='dish';HUBRR=R*(HUBF.mud||.5);}try{Q=(hh?hubTire:tireParts)('mud',R,w);}finally{if(hh){HUBCUR=null;HUBRR=0;}}for(const o of Q){for(const f of o.faces){f.v=f.v.map(F);f.n=F(f.n);f.n[1]-=w/2+.03;if(f.fc)f.fc=F(f.fc);}P.push(o);}
    for(const x of[-R*.55,0,R*.55])B.t([[x,-.005,-R*.86],[x,-.005,R*.86]],.019,bgc_(1));B.nt(()=>{K.tube([0,-.02,0],[0,w+.05,0],.03,BGC.AL2,8);for(const e of[-.12,.12])K.loftW([[-R*1.02,-.005,e],[-R*1.02,w+.035,e],[R*1.02,w+.035,e],[R*1.02,-.005,e]],.012,'#4d3a28',6);});},{dc:BGIR,mm:1}],
  t_wlo:[3,'低い羽根',[.5,1,.5],'t',bgWing(0)],
  t_whi:[3,'高い羽根',[.5,1.4,.6],'t',bgWing(1)],
  t_rad:[3,'放熱器と扇',[.8,.46,.12],'r',({B,K,a,b,h,q})=>{const w=a/2-.02,v=b/2-.02,bx=(u0,u1,y0,y1,z0,z1,c)=>K.box(-u1,y0,z0,-u0,y1,z1,c);B.nt(()=>bx(0,.07,-v,v,-w,w,BGC.K));bx(-.01,.08,-v-.02,-v+.02,-w-.02,w+.02,bgc_(1));bx(-.01,.08,v-.02,v+.02,-w-.02,w+.02,bgc_(1));for(const s of[1,-1])bx(-.01,.08,-v,v,s*w-.02,s*w+.02,bgc_(1));const n=a<.62?1:Math.round(a/.42);B.nt(()=>{const R=Math.min(v*.88,w/n*.9);for(let j=0;j<n;j++){const N=n<2?0:lerp(-w+w/n,w-w/n,j/(n-1)),A=[];for(let i=0;i<=20;i++){const t=i/20*6.28319;A.push([-.085,Math.cos(t)*R,N+Math.sin(t)*R]);}K.loftW(A,.014,BGC.P2,6);for(let i=0;i<6;i++){const t=i/6*6.28319,e=(r,d)=>[-.08,Math.cos(t+d)*r,N+Math.sin(t+d)*r];K.plate([e(.03,0),e(R*.94,-.18),e(R*.94,.22)],[-.004,0,0],BGC.G);}K.tube([-.07,0,N],[-.105,0,N],.035,BGC.G,10);}
      for(const s of[1,-1])for(const [y,X,Y] of[[v-.02,bg0(q,0,.02),bg0(q,1,v-.02)],[-v,bg0(q,2,.02),bg0(q,3,-v)]])K.tube([-.03,y,s*(w-.03)],[X,Y,s*(w-.03)],.012,BGC.P2,6);});},{dc:'#a7aaa6'}],
  t_lamp:[3,'後ろの灯り',[.17,.1,.08],'r',({B,K})=>{K.cbox(-.05,-.045,-.075,.02,.045,.075,.01,bgc_(1));B.nt(()=>{K.glow([-.048,0,-.03],[-.06,0,-.03],.032,'#ff5030',12);K.glow([-.048,0,.036],[-.06,0,.036],.026,'#ffa040',12);});},{fx:1,dc:'#232527'}],
  t_tow:[3,'牽く輪',[.12,.1,.2],'r',({B,K})=>{K.cbox(-.06,-.035,-.05,.02,.035,.05,.008,bgc_(1));B.ring([-.1,0,0],'y',.045,.012,BGC.OR);},{fx:1,dc:'#55595b'}],
  t_shelf:[3,'缶を載せる棚',[.8,.06,.3],'r',({B,K,a,h,t})=>{const w=a/2-.02,x=-(h-.04);B.t([[.02,0,-w],[x,0,-w],[x,0,w],[.02,0,w]],.019*t,bgc_(1),.03);B.nt(()=>K.box(x,.01,-w,.0,.026,w,BGC.G));B.t([[x,.05,-w],[x,.05,w]],.012*t,bgc_(1.25));B.nt(()=>{for(const s of[1,-1])K.box(x-.006,0,s*w-.006,x+.006,.05,s*w+.006,BGC.P2);});},{sk:1,dc:BGIR}],
  t_int:[3,'吸気の筒',[.18,.2,.36],'t',({B,K,h})=>{B.nt(()=>{K.tube([0,-.02,0],[0,h-.15,0],.03,BGC.G,12);K.tube([0,-.02,0],[0,.02,0],.05,BGC.P2,12);});const n=B.P.length;K.loftW([[0,h-.165,0],[0,h-.135,0],[0,h-.05,0],[0,h-.035,0]],t=>t<.1?.035:t>.9?.075:.085,bgc_(1),18);B.P[n].sm=1;B.nt(()=>K.tube([0,h-.035,0],[0,h-.02,0],.078,BGC.AL2,18));},{dc:'#b8602c'}],
  // ---- 荷物と小物 ----
  c_can:[4,'燃料の缶',[.26,.16,.42],'t',({G})=>G.can(0,-.005,0,1,bgc_(1)),{fx:1,dc:'#5c6144'}],
  c_box:[4,'荷箱',[.42,.5,.26],'t',({G,a,b,h})=>G.box(-a/2+.01,-.005,-b/2+.02,a/2-.01,h-.025,b/2-.02,bgc_(1)),{dc:'#5c6144'}],
  c_roll:[4,'巻いた布',[.26,.8,.26],'t',({G,b,h})=>{const r=(h-.03)/2;G.roll(0,r*1.05,-b/2+.012,b/2-.012,r,bgc_(1));},{dc:'#8a7c5a'}],
  c_bag:[4,'横に下げた袋',[.42,.32,.16],'s',({G,K,B,a,b,h})=>{G.bag(-a/2+.01,-b/2+.01,0,1,a/2-.01,b/2-.01,h-.045,bgc_(1));B.nt(()=>{for(const e of[-.28,.28])K.cbox(a*e-.014,b/2-.05,-.02,a*e+.014,b/2-.01,.03,.004,'#3a2c20');});},{dc:'#8a7c5a'}],
  c_rope:[4,'巻いた綱',[.26,.32,.1],'s',({B,K,G})=>{G.rope(0,-.01,.0,1,.12,bgc_(1));B.nt(()=>K.cbox(-.022,.08,-.02,.022,.13,.05,.005,'#4d3a28'));},{fx:1,dc:'#b09a6a'}],
  c_shov:[4,'ショベル',[.95,.18,.07],'s',({B,K,G})=>{G.shovel(-.46,.45,0,.03,1,bgc_(1));B.nt(()=>{for(const x of[-.16,.28])K.cbox(x-.014,-.024,-.02,x+.014,.024,.046,.004,'#3a2c20');});},{fx:1,dc:'#8a6a44'}],
  c_lad:[4,'砂から出る板',[1.1,.22,.06],'s',({G,K,B,a,b})=>{G.ladder(-a/2,a/2,-b/2,b/2,.016,1,bgc_(1));B.nt(()=>{for(const e of[-.32,.32])K.cbox(a*e-.016,-b/2+.01,-.02,a*e+.016,b/2-.01,.02,.004,BGC.P2);});},{dc:'#8d8a72'}],
  c_mir:[4,'小さな鏡',[.1,.14,.22],'s',({B,K})=>{B.t([[-.02,-.03,-.015],[.01,-.01,.12]],.009);K.cbox(-.01,-.05,.065,.025,.06,.175,.012,bgc_(1));B.nt(()=>K.box(-.016,-.04,.075,-.008,.05,.165,'#8fa0a4'));},{fx:1,dc:'#1d1e20'}],
  c_flag:[4,'長い竿の旗',[.4,.1,1.38],'t',({B,K,h})=>{const y=h-.03;B.t([[.14,-.02,0],[.1,y*.5,.005],[-.02,y,0]],.007,BGC.K,.4);K.plate([[-.02,y,0],[.03,y-.2,.003],[-.19,y-.13,0]],[0,0,.004],bgc_(1));B.nt(()=>K.cbox(.115,-.02,-.02,.165,.03,.02,.006,BGC.P2));},{fx:1,dc:'#b8602c'}],
  c_ant:[4,'長い線のアンテナ',[.42,.08,.96],'t',({B,K,h})=>{B.t([[.19,-.02,0],[.06,h*.5,-.01],[-.18,h-.04,-.02]],.006,BGC.K,.4);K.tube([.19,-.02,0],[.18,.06,0],.018,bgc_(1),8);K.tube([-.18,h-.04,-.02],[-.19,h-.03,-.02],.012,bgc_(1),6);},{fx:1,dc:'#1d1e20'}]};
const bgIs=s=>/^bg_/.test(s||'');
Object.assign(BGP,BGAP);for(const [k,[n,O]] of Object.entries(BGFC))BGP[k]=[5,n,[.95,.5,.9],'f',bgFace(O),{sk:1,fc:O.hd?2:1}]; // fc：1＝むき出し・2＝板付き
for(const g of [BGG[5],...BGG.slice(0,5)])BKGROUPS.push(g);
// 見た目だけの部品（積める量・燃料・電気は増えない）。一覧と小窓に「飾り」と出す。働きのある物は、今までの積荷・燃料・設備にある
const BGDK=['fc_tank','tank','batt','t_shelf','c_can','c_box','c_roll','c_bag','c_rope','c_shov','c_lad','t_rail','t_tub','t_boat','t_pods','t_tower','t_snk','r_pod','r_long','x_box','x_cyl','x_door','k_scp','k_dish','k_bot','h_side','h_fore','h_back','r_dome'];
// 部品の重さ（標準の大きさのとき。kg）。バギーは車台が軽いので、付けた分がそのまま重さになる（js/vehicle.js の calcStats）
const BGKG={...Object.fromEntries(Object.entries(BGAF).map(([k,v])=>[k,v[1].kg])),...Object.fromEntries(Object.entries(BGAP).map(([k,v])=>[k,v[5].kg])),fc_race:22,fc_beak:21,fc_rowh:24,fc_trail:25,fc_tub:21,fc_quad:27,fc_eye:22,fc_row:11,fc_tank:45,fc_open:29,nose:5,hood:6,scp:1.5,grh:2,grv:3,lamp:1.2,lpost:1.5,lrow:5,bar:9,hoop:6,bull:22,winch:28,skid:5,tank:16,batt:20,p_pl:6,p_lou:5,p_num:5,p_bead:8,p_door:14,p_pat:8,p_cl:2.5,p_sill:3,p_net:1,pod:6,nerf:14,pipe:10,f_flat:7,f_body:9,f_cyc:6,
  r_plate:11,r_net:2,r_cloth:2.5,r_rack:9,w_glass:12,w_net:3,t_cowl:7,t_spare:30,t_wlo:8,t_whi:12,t_rad:12,t_lamp:.6,t_tow:2,t_shelf:5,t_int:2,c_can:5,c_box:8,c_roll:4,c_bag:5,c_rope:4,c_shov:2,c_lad:8,c_mir:1,c_flag:1,c_ant:1};
// 付けた部品の重さ（t）。板は広さ、小物はかさに合わせて変わる。ほかの大型ブロックは、ふつうの車両で増える分と同じくらい（1㎥で 0.058t）
function bgBkT(){let w=0;for(const B of Array.isArray(CFG.bk)?CFG.bk:[]){const k=bgIs(B.s)&&B.s.slice(3),a=Math.abs(B.a||0),b=Math.abs(B.b||0),h=Math.abs(B.h||0);if(k&&BGKG[k]){const V=BGP[k],D=V[2];w+=BGKG[k]/1000*(V[5]&&V[5].fx?a*b*h/(D[0]*D[1]*D[2]):a*b/(D[0]*D[1]));}else w+=a*b*h*.058;}return w;}
for(const [k,V] of Object.entries(BGP)){const s='bg_'+k;BKT[s]={g:BGG[V[0]],n:V[1],def:V[2],dr:0,bg:V[3],sk:V[5]&&V[5].sk,fc:V[5]&&V[5].fc,fw:V[5]&&V[5].fw,rf:V[5]&&V[5].rf,ry:V[5]&&V[5].ry,hu:V[5]&&V[5].hu,dc:V[5]&&V[5].dc,dk:BGDK.includes(k),M:D=>bgBlkM(D,V)};BKNOK.add(s);}
// 塗らないときの色・管のなめらかさ
// 管に届く足の向き先は、塗る面と金具の面の両方が通るここで決める
{const _f=bkFaces;bkFaces=function(B,...r){const T=BKT[B.s];if(T&&T.rf){const q=bgLive(B,T);if(q)B=Object.assign({},B,{q});}return _f.call(this,B,...r);};}
{const _p=bkPart;bkPart=function(B,k){const T=BKT[B.s];if(!T||!T.bg)return _p.apply(this,arguments);if(!B.c&&T.dc)B=Object.assign({},B,{c:T.dc});const p=_p.call(this,B,k);if(p.faces.some(f=>f.sm)){p.sm=1;for(const f of p.faces)if(!f.sm)f.hd=1;}return p;};}
// 絵：載せる部品は上から、横や前の部品は正面から
{const _i=bkIcon;bkIcon=function(k){const T=BKT[k];if(!T||!T.bg||BKICON[k]!==undefined)return _i(k);const [a,b,h]=T.def,up=T.bg==='t',side=T.bg==='s',B={s:k,o:[L/2,-FY,W/2],n:up?[0,1,0]:side?[0,0,1]:[T.bg==='r'?-1:1,0,0],t:up||side?[1,0,0]:[0,0,T.bg==='r'?1:-1],a,b,h,f:false};let u=null;try{const p=bkPart(B,0);delete p.bk;u=thumbFromParts([p],0,0,0);}catch(e){console.warn(e);}return BKICON[k]=u;};}
// 籠は開いているので、フレームの中へ入った所も切り取らない。屋根より上の部品は、中を見るときに屋根と一緒に隠す
{const _c=bkClipPart;bkClipPart=function(p){if(bgOn()&&p.bk!=null&&CFG.bk[p.bk]&&bgIs(CFG.bk[p.bk].s))return;return _c.apply(this,arguments);};}
{const _b=blocksAll;blocksAll=function(){const r=_b.apply(this,arguments);if(bgOn()&&Array.isArray(CFG.bk))for(const p of VS_BK){const B=p.bk!=null&&CFG.bk[p.bk];if(B&&p.lvk===0&&B.n[1]>.5&&B.o[1]>bgHt()-.14){p.lvk=1;p.sd=0;}}return r;};}

// 正面の顔を、今のフレームの鼻にぴったり合わせた1つ
function bgFaceB(k,nos){const d=bgDim(),S=bgShape(d),{xA,xn}=d,ny=x=>bgWy(d,x)+S.R1*.9,T0=ny(xA),T1=ny(xn),l0=bgLy(d,xA)+S.R1*.6,l1=bgLy(d,xn)+S.R2,m=Math.min(l0,l1),b=T0-m,ty=CFG.bgb||'',w=bgHf(d,xA)+.004;
  return{s:'bg_'+k,o:[xA*FRONT+L/2,(T0+m)/2-FY,W/2].map(r3),n:[FRONT,0,0],t:[0,0,-1],a:r3(w*2),b:r3(b),h:r3(xn-xA+.06),f:FRONT<0,q:[(bgHf(d,xn)+.004)/w,(T0-T1)/b,(l1-m)/b,Math.max(BGFC[k][1].lr*(ty==='big'?1.15:1),.05),(l0-m)/b,nos?1:0].map(r3)};}
// 車輪に合わせる泥よけ（fw：1＝1つの車輪、2＝前後の車輪をつなぐ）。s＝左右、x＝近い車輪を選ぶ場所。車輪が無ければ null
function bgWheelB(k,s,x){const fw=BKT['bg_'+k].fw,d=bgDim(),mid=(d.xc0+d.xc1)/2,W_=(tireMode()?tirePts():[]).filter(Q=>!Q.under&&!Q.mnt&&Q.s===s).map(Q=>({x:Q.x*FRONT,R:Q.R,z:s*Q.zc,w:Q.w/2+.02})),cl=u=>clamp(u,d.xr,d.xn),hf=u=>bgHf(d,cl(u)),wy=u=>bgWy(d,cl(u));if(!W_.length)return null;
  const mk=(cx,oy,z0,a,b,h,q)=>{const B={s:'bg_'+k,o:[cx*FRONT+L/2,oy-FY,W/2+s*z0].map(r3),n:[0,0,s],t:[FRONT,0,0],a:r3(a),b:r3(b),h:r3(h),f:s*FRONT<0,q:[...q,a,b,h].map(r3)};return B;};
  if(fw===1){const w=W_.reduce((p,q)=>Math.abs(q.x-x)<Math.abs(p.x-x)?q:p),z0=hf(w.x),lo=Math.min(wy(w.x),w.R*1.5)-.1,hi=w.R*2+.34,oy=(lo+hi)/2;return mk(w.x,oy,z0,w.R*2.7,hi-lo,w.z+w.w-z0+.02,[w.R,0,w.R-oy,w.z-z0,w.w,w.x>mid?1:-1,0,wy(w.x)-.02-oy]);}
  const F=W_.reduce((p,q)=>q.x>p.x?q:p),R=W_.reduce((p,q)=>q.x<p.x?q:p);if(F.x-R.x<F.R+R.R+.5)return null;const m=(F.x+R.x)/2,z0=hf(m),lo=bgLy(d,m)-.06,hi=Math.max(F.R,R.R)*2+.34,oy=(lo+hi)/2;
  return mk(m,oy,z0,F.x-R.x+(F.R+R.R)*1.2,hi-lo,Math.max(F.z+F.w,R.z+R.w)-z0+.02,[F.x-m,F.R-oy,F.R,F.z-z0,F.w,R.x-m,R.R-oy,R.R,R.z-z0,R.w,bgLy(d,m)+.06-oy,.13,hf(F.x)-z0,hf(R.x)-z0,wy(F.x)-.02-oy,wy(R.x)-.02-oy]);}
// 車体をおおう殻（hu）：フレームにぴったり合わせた置き方。s＝左右（胴の横だけ）
function bgHullB(k,s){if(!bgOn())return null;const hu=BKT['bg_'+k].hu,d=bgDim(),S=bgShape(d),{xc0,xA,xr,hb}=d,mk=(o,n,a,b,h,q,f)=>({s:'bg_'+k,o:[o[0]*FRONT+L/2,o[1]-FY,W/2+o[2]].map(r3),n,t:[FRONT,0,0],a:r3(a),b:r3(b),h:r3(h),f,q:[...q,a,b,h].map(r3)});
  const wA=bgWy(d,xA),yt=S.roofOn?d.top:d.fy+d.T.wA+.42;
  if(hu==='s'){const m=(xc0+xA)/2,lo=bgLy(d,m),hi=bgWy(d,m),oy=(lo+hi)/2;return mk([m,oy,s*hb],[0,0,s],xA-xc0+.12,hi-lo+.1,.34,[bgLy(d,xc0)-oy,bgLy(d,xA)-oy,bgWy(d,xc0)-oy,wA-oy,yt-oy,(S.roofOn?S.hr:hb-.1)-hb],s*FRONT<0);}
  if(hu==='w'){const xT=S.roofOn?S.xF:xA-.3,cx=(xA+xT)/2;return mk([cx,wA,0],[0,1,0],xA-xT+.45,hb*2+.18,yt-wA+.15,[xA-cx,xT-cx,yt-wA,hb,S.roofOn?S.hr:hb-.12],FRONT<0);}
  const a=S.xR-.03,b=xr+.02,X=[0,1/3,2/3,1].map(t=>lerp(a,b,t)),cx=(a+b)/2,P=X.map(x=>S.stay(x)),y0=bgWy(d,cx);if(a-b<.35)return null;return mk([cx,y0,0],[0,1,0],a-b+.1,d.hb*2+.24,Math.max(...P.map(p=>p[1]))-y0+.25,[...X.map(x=>x-cx),...P.map(p=>p[1]-y0),...X.map(x=>bgWy(d,x)-y0),...X.map((x,i)=>Math.max(P[i][2],bgHf(d,x)))],FRONT<0);}
const bgHuOf=B=>B&&(BKT[B.s]||{}).hu,bgHuB=B=>bgHullB(B.s.slice(3),B.n[2]<-.5?-1:1),bgHuOn=B=>{const Z=bgHuB(B);return!!Z&&v3.dot(Z.n,norm(B.n))>.9&&Math.hypot(...Z.o.map((v,i)=>v-B.o[i]))<.04;};
// 殻の上に貼る部品は、下の管まで引き込まない（殻に埋まって見えなくなるため）
function bgOnHull(B){if(!bgOn()||B.s==='bg_r_dome')return false;const d=bgDim(),S=bgShape(d),x=(B.o[0]-L/2)*FRONT,y=B.o[1]+FY,z=B.o[2]-W/2;return(CFG.bk||[]).some(H=>{if(H===B)return false;const hu=bgHuOf(H),X=(H.o[0]-L/2)*FRONT,i=Math.abs(x-X)<H.a/2+.05;if(!i)return false;if(hu==='s')return z*(H.o[2]-W/2)>0&&Math.abs(z)>d.hb+.07&&B.n[2]*z>0;if(hu==='r')return B.n[1]>.4&&x<S.xR&&y>S.stay(Math.max(x,d.xr))[1]+.07;if(hu==='w')return y>d.top+.09||x>S.xF&&y>bgWy(d,Math.min(x,d.xA))+.1;return H.s==='bg_r_dome'&&y>d.top+.12;});}
const bgWhOf=B=>B&&(BKT[B.s]||{}).fw,bgWhB=B=>bgWheelB(B.s.slice(3),B.n[2]>0?1:-1,(B.o[0]-L/2)*FRONT),bgWhOn=B=>{const Z=Math.abs(B.n[2])>.9&&bgWheelB(B.s.slice(3),B.n[2]>0?1:-1,(B.o[0]-L/2)*FRONT);return!!Z&&Math.hypot(...Z.o.map((v,i)=>v-B.o[i]))<.04;};
/* ---- 足が車台の管まで届く部品（設定 rf：1＝後ろに載せる細い物・2＝後ろに載せる幅の広い物・3＝屋根・4＝鼻の前・5＝横） ----
   bgLive：今の置き場所から、足や受けが届く管の場所を部品の中の向きで返す（描くたびに決めるので、動かしても型を変えても管に届く）。傾けた物・管から遠い物は null（自分の幅の足だけ）
   bgRfB：貼ったときと型を変えたときに、真ん中・管の上・鼻の幅へそろえた置き方 */
const bgLK=()=>{if(!bgOn())return'';const d=bgDim();return[d.xr,d.xc0,d.xA,d.xn,d.hb,d.nz,d.rz,d.top,d.fy,d.cl,CFG.bgb].join();};
const bgRail=(d,S,u)=>{if(u>=S.xR){if(!S.roofOn)return null;const x=Math.min(u,S.xF);return[x,d.top,S.hr-.02];}return S.stay(Math.max(u,d.xr));};
function bgLive(B,T){if(!bgOn()||!B.o||Math.abs(B.t[1])>.02)return null;const d=bgDim(),S=bgShape(d),x=(B.o[0]-L/2)*FRONT,y=B.o[1]+FY,z=B.o[2]-W/2,R=v=>+v.toFixed(3);
  if(T.rf<4){if(B.n[1]<.99||Math.abs(B.t[0])<.99||Math.abs(z)>.03||x>S.xF+.1)return null;const D=B.t[0]*FRONT>0?1:-1,o=[];for(const s of[1,-1]){const r=bgRail(d,S,x+D*s*B.a*.34);if(!r||Math.abs(r[1]-y)>.95)return null;o.push(R((r[0]-x)*D),R(r[1]-y),R(r[2]));}return o;}
  if(T.rf===4){if(B.n[0]*FRONT<.99||Math.abs(z)>.03||Math.abs(x-d.xn)>.08)return null;const a=bgLy(d,d.xn)-y,b=bgWy(d,d.xn)-y;return Math.max(Math.abs(a),Math.abs(b))>.8?null:[R(a),R(b),R(d.nz)];}
  if(Math.abs(B.n[2])<.98)return null;const u=clamp(x,d.xr,d.xn),l=bgLy(d,u),w=bgWy(d,u);if(y>l-.08&&y<w+.08)return[R(l-y),R(w-y)];if(y>=w+.08&&y<d.top&&x>S.xR&&x<S.xF)return[R(w-y),R(d.top-y)];return null;}
function bgRfB(B){const T=BKT[B.s];if(!T||!T.rf||T.rf>4||!bgOn())return null;const d=bgDim(),S=bgShape(d),Z=Object.assign({},B),x=(B.o[0]-L/2)*FRONT,z=B.o[2]-W/2,put=(u,v)=>{Z.o=[u*FRONT+L/2,v-FY,W/2].map(r3);return Z;};
  if(T.rf===4){if(B.n[0]*FRONT<.6||Math.abs(x-d.xn)>.35)return null;const l=bgLy(d,d.xn),w=bgWy(d,d.xn);Z.n=[FRONT,0,0];Z.t=[0,0,-1];Z.a=r3(d.nz*2+.26);return put(d.xn,lerp(l,w,T.ry));}
  if(B.n[1]<.9||Math.abs(z)>.4||Math.abs(B.t[0])<.9)return null;const D=T.def;
  if(T.rf===3){if(!S.roofOn||x<S.xR-.05||x>S.xF+.1||B.o[1]+FY<d.top-.2)return null;if(B.b===D[1])Z.b=r3(Math.min(B.s==='bg_r_hoop'?9:D[1],S.hr*2+.1));if(B.s==='bg_r_dome'){if(B.b===D[1])Z.b=r3(clamp(S.hr*2+.16,.8,2.1));if(B.a===D[0])Z.a=r3(clamp(S.xF-S.xR+.2,.8,2.3));}const h=Math.min(Z.a,S.xF-S.xR)/2-.0,p=S.xR+h,q=S.xF-h;return put(p<q?clamp(x,p,q):(S.xR+S.xF)/2,d.top+.025);}
  if(x>S.xR+.1)return null;const u=clamp(x,d.xr-.05,S.xR),r=bgRail(d,S,u);if(!r)return null;
  if(T.rf===1){if(B.b===D[1])Z.b=r3(clamp(r[2]*2-.04,.44,D[1]));return put(u,r[1]+.03);}const e=bgRail(d,S,Math.min(S.xR-.02,u+B.a*.32));return put(u,Math.min(e[1],r[1]+.24)+.05);}
const bgRfOn=B=>{const Z=bgRfB(B);return!!Z&&Math.hypot(...Z.o.map((v,i)=>v-B.o[i]))<.04;};
const bgFcOf=B=>B&&(BKT[B.s]||{}).fc,bgFcOn=B=>{const Z=bgFaceB(B.s.slice(3));return Math.hypot(...Z.o.map((v,i)=>v-B.o[i]))<.04;};
// 顔を貼ったとき：前の顔や、同じ所にある鼻・格子・灯り・鼻の横の板を外す（重ならないように）。外した数を返す
const BGFR=/^bg_(nose|hood|scp|grh|grv|lamp|lpost|lrow|tank|batt)$/;
function bgFaceSwap(B){if(bgOn()&&bgWhOf(B)&&bgWhOn(B)){ // 泥よけ：同じ車輪にある前の泥よけを外す（左右とも置くときは反対側も）
    const S=BKS.mir?[1,-1]:[B.n[2]>0?1:-1],out=CFG.bk.filter(O=>O!==B&&/^bg_f_/.test(O.s)&&Math.abs(O.n[2])>.7&&S.includes(O.n[2]>0?1:-1)&&(bgWhOf(B)>1||bgWhOf(O)>1||Math.abs(O.o[0]-B.o[0])<.45)),ids=new Set(out.map(O=>O.id));if(!out.length)return 0;CFG.bk=CFG.bk.filter(O=>!out.includes(O));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!ids.has(s.id));return out.length;}
  if(!bgOn()||!bgFcOf(B)||!bgFcOn(B))return 0;const d=bgDim(),full=bgFcOf(B)>1,out=CFG.bk.filter(O=>{if(O===B||!bgIs(O.s))return false;const u=(O.o[0]-L/2)*FRONT;return bgFcOf(O)?bgFcOn(O):u>d.xA-.02&&u<d.xn+.15&&O.o[1]+FY<bgWy(d,d.xA)+.3&&(BGFR.test(O.s)||full&&/^bg_p_/.test(O.s));});
  if(!out.length)return 0;const ids=new Set(out.map(O=>O.id));CFG.bk=CFG.bk.filter(O=>!out.includes(O));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!ids.has(s.id));return out.length;}

/* ================= 型ごとの部品のひとそろい ================= */
// 今の車台（型・大きさ・タイヤ）に合わせた部品の並び。O＝選び（bgPick と同じ名前）
function bgKitSet(O){const d=bgDim(),{T,xc0,xc1,xA,xn,xr,hb,nz,rz,top}=d,ty=CFG.bgb&&BGT0[CFG.bgb]?CFG.bgb:'race',S=bgShape(d),{hr,xF,xR,R1,R2,roofOn,yE,stay,ps}=S,out=[],fy=FY,wy=x=>bgWy(d,x),ly=x=>bgLy(d,x),hf=x=>bgHf(d,x),V3=v3,off=.018*T.r;
  const put=(k,o,n,t,a,b,h,e)=>{const D=BGP[k][2],B={s:'bg_'+k,o:o.slice(),n:norm(n),t:norm(t),a:a==null?D[0]:a,b:b==null?D[1]:b,h:h==null?D[2]:h,f:false};if(e&&e.q)B.q=e.q.map(r3);if(e&&e.c)B.c=e.c;if(FRONT<0){B.o[0]*=-1;B.n[0]*=-1;B.t[0]*=-1;B.f=!B.f;}B.o=[B.o[0]+L/2,B.o[1]-fy,B.o[2]+W/2].map(r3);B.n=B.n.map(v=>r3(v)+0);B.t=B.t.map(v=>r3(v)+0);for(const q of['a','b','h'])B[q]=Math.max(.02,r3(B[q]));out.push(B);return B;};
  const sd=(s,B)=>{if(s<0){B.o[2]=r3(W-B.o[2]);B.n[2]*=-1;B.t[2]*=-1;B.f=!B.f;}return B;},col=(x,s)=>{const c=bgCol(x,s);return c===CFG.col?undefined:c;};
  const fr=(k,x,y,z,a,b,h,e)=>put(k,[x,y,z],[1,0,0],[0,0,-1],a,b,h,e),rr=(k,x,y,z,a,b,h,e)=>put(k,[x,y,z],[-1,0,0],[0,0,1],a,b,h,e),up=(k,x,y,z,a,b,h,e)=>put(k,[x,y,z],[0,1,0],[1,0,0],a,b,h,e),both=f=>{for(const s of[1,-1])f(s);};
  // 傾いた上の面：前後の2点の間に載せる
  const slope=(k,p0,p1,b,h,e)=>{const t=[p1[0]-p0[0],p1[1]-p0[1],0],l=Math.hypot(...t);return put(k,[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,0],[-t[1],t[0],0],t,l,b,h,e);};
  // 横の板：x0〜x1、下の割合 l、上の割合 u（数か [後ろ,前]）
  const Y=(x,v)=>lerp(ly(x)+R1*.6,wy(x)-R1*.6,v),pan=(s,k,x0,x1,l,u,e)=>{const A=v=>Array.isArray(v)?v:[v,v],[l0,l1]=A(l),[u0,u1]=A(u),c=[Y(x0,l0),Y(x1,l1),Y(x0,u0),Y(x1,u1)],m=Math.min(...c),M=Math.max(...c),t=[x1-x0,0,hf(x1)-hf(x0)],a=Math.hypot(t[0],t[2]),b=M-m;return sd(s,put(k,[(x0+x1)/2,(m+M)/2,(hf(x0)+hf(x1))/2],[-t[2],0,t[0]],t,a,b,off+.03,Object.assign({q:[...c.map(v=>(v-m)/b),e&&e.k||1],c:col((x0+x1)/2,s)},e&&e.c?{c:e.c}:{})));};
  const pk=O('bgp'),nk=O('bgn'),tk=O('bgt'),bare=pk==='bare',flat=ty==='trail'||ty==='big',P=k=>pk==='patch'&&k!=='p_num'?'p_pat':k;
  // ---- 横の板
  both(s=>{const a=xc0+R1,b=xA-R1,m=lerp(a,b,.5);
    if(pk==='cloth'){const c='#8d8262';pan(s,'p_cl',a,b,0,1,{c});if(nk==='open'||nk==='tank')pan(s,'p_cl',xA+R1,xn-R1,0,1,{c});pan(s,'p_cl',lerp(xr,xc0,.45),xc0-R1,0,1,{c});}
    else if(!bare){pan(s,'p_sill',a,b,0,.2,{c:BGC.G});
      if(ty==='race'){pan(s,P('p_lou'),a,m-.05,.2,1,{k:.95});pan(s,'p_num',m-.05,b,.2,1);}
      else if(ty==='tub')pan(s,P('p_bead'),a,b,.2,1);
      else{const dr=Math.max(a+.12,b-.74);if(dr-a>.2)pan(s,P('p_bead'),a,dr,.2,1,{k:.96});pan(s,'p_door',dr-a>.2?dr:a,b,.2,1);}
      const b2=xc0-R1,a2=lerp(xr,xc0,tk==='cowl'?.05:.42);if(b2-a2>.2)pan(s,P('p_lou'),a2,b2,0,tk==='cowl'?1:[.5,1],{k:.98});}
    if(roofOn&&ty!=='sand'){const x1=Math.min(xR+.55,xF-.02),x0=xR+.04,y0=wy(xR)+.03,y1=top-.03,z0=hb-.01,z1=hr;sd(s,put('p_net',[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[0,z0-z1,y1-y0],[1,0,0],x1-x0,Math.hypot(y1-y0,z1-z0),.05));}});
  // ---- 正面の顔（鼻・格子・灯りで1つ）
  out.push(bgFaceB(nk==='lights'?bare?'fc_row':'fc_rowh':nk==='tank'?'fc_tank':nk==='open'||bare?'fc_open':flat?'fc_trail':ty==='tub'?'fc_tub':'fc_race'));
  // ---- 前の守り
  const fk=O('bgf'),ym=(ly(xn)+wy(xn))/2,yb=wy(xn)-ly(xn);
  if(fk==='bar'){const w=Math.max(nz+.25,hb*.95);fr('bar',xn,ym,0,w*2,yb,.3,{q:[nz/w]});}
  else if(fk==='hoop')fr('hoop',xn,ym,0,nz*2,yb,.24,O('bgp')==='bare'?{c:CFG.col}:null);
  else if(fk==='bull'){const w=nz+.14;fr('bull',xn,ym+.08,0,w*2,yb+.16,.34,{q:[nz/(w-.04)]});fr('winch',xn,ly(xn)+.135,0);}
  if(fk!=='bar')fr('skid',xn,ly(xn)-.0,0,nz*1.7,.06,.22);
  // ---- 前の窓
  const wk=O('bgx');if(wk!=='no'){const g=wk==='net',h=roofOn?top:fy+T.wA+.42,xT=roofOn?xF:xA-.3,zb=hb-(g?.012:.05),zt=roofOn?hr-(g?.03:.07):hb-(g?.12:.15),p0=[xA-.02,wy(xA)+.03],p1=[xT,h-.01],v=[p1[0]-p0[0],p1[1]-p0[1]];put(g?'w_net':'w_glass',[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,0],[v[1],-v[0],0],[0,0,-1],zb*2,Math.hypot(...v),.05,{q:[zt/zb]});}
  // ---- 後ろ
  const yR=ps[0][1];
  if(tk==='cowl')for(const [u,v] of[[.03,.5],[.51,.98]]){const a=stay(lerp(xR,xr,u)),b=stay(lerp(xR,xr,v));slope('t_cowl',[b[0],b[1]+R1-.01],[a[0],a[1]+R1-.01],a[2]*2,.1,{q:[b[2]/a[2]]});}
  const load=[]; // 荷台：[床の高さ, 後ろx, 前x, 半幅]
  if(tk==='rack'){const y=Math.max(yE+.06,fy+T.wr+.3),xa=xR-.1,xb=xr-.1,z=rz-.02,xs=[xb,(xa+xb)/2,xa];up('r_rack',xs[1],y-.07,0,xa-xb+.04,z*2+.04,.23,{q:[...xs.map(x=>y-.07-wy(x)),...xs.map(x=>Math.min(z,hf(x)))]});load.push([y+.01,xb,xa,z]);}
  if(tk==='spare'){const n=O('bgg')==='many'||W>2?2:1,q=tirePts()[0],hz=stay(lerp(xR,xr,.5))[2],R=Math.min(q?Math.min(.52,q.R):.45,n>1?(hz+.12)/2+.1:9),w=Math.min(.3,q?q.w:.3),x=lerp(xR,xr,.5),A=stay(x+.05),C=stay(x-.05),t=[A[0]-C[0],A[1]-C[1],0],c=stay(x);for(let i=0;i<n;i++)put('t_spare',[c[0],c[1]+.0,n>1?(i?1:-1)*(R+.02):0],[-t[1],t[0],0],t,R*2,R*2,w+.1);}
  const gk=O('bgw');if(gk!=='no'){const hi=gk==='high',x=lerp(xR,xr,hi?.5:.86),y=hi?top+.2:Math.max(yE+.3,lerp(yE,top,.55)),w=hi?Math.max(hb*.98,.42):rz+.12,z=Math.min(w*.6,hr*.62),c=stay(lerp(xR,xr,.62)),y0=hi?top:yE,F=hi?[xR-x,0,z]:[xr+.02-x,0,Math.min(z,rz)],R=hi?[c[0]-x,c[1]-y0,Math.min(z,c[2])]:[xr-.12-x,0,Math.min(z,rz)];up(hi?'t_whi':'t_wlo',x,y0,0,.5,w*2,y-y0+.31,{q:[...F,...R]});}
  if(tk==='cage'){const w=Math.min(.42,hr-.14),yr=Math.min(top-.52,fy+.84),n=[-.94,-.34,0],v=[-.34,.94,0],o=[xR-.09-.21*.34,yr+.21*.94,0],lc=(X,Yy)=>{const e=[X-o[0],Yy-o[1],0];return[-V3.dot(e,n),V3.dot(e,v)];};put('t_rad',o,n,[0,0,1],w*2+.04,.46,.12,{q:[...lc(xR,Math.min(yR,top)-.02),...lc(xR,wy(xR))]});
    for(const e of engList()){const [fw,fd]=engFp(e),ex=(e.i+fw/2-L/2)*FRONT,ez=(e.j+fd/2-W/2),h=bgEng(e);if(!h||!ENGINES[e.t].cyl)continue;const yt=h.yt+.02,z1=Math.min(fd/2-.16,rz-.05),H=Math.min(stay(clamp(ex,xr,xR))[1]-.05,yt+.36)-yt,n=Math.min(z1,.26);if(H<.2)continue;for(const s of W>1?[1,-1]:[1])up('t_int',ex+fw/2+.02,yt,ez+(W>1?s*n*.8:0),.18,.2,H+.02);}}
  both(s=>rr('t_lamp',xr-.12,yE,s*rz*.72));rr('t_tow',xr-.1,ly(xr)+.09,0);
  // ---- 屋根
  const rk=O('bgr'),xf=ty==='tub'?xA-.3:xF,yf=ty==='tub'?fy+T.wA+.42:top,roof=(k,e,b,h,o)=>slope(k,[xR-e,top+(o||0)],[xf+e,yf+(o||0)],b,h);
  if(rk==='net')roof('r_net',0,hr*2-.04,.05);else if(rk==='cloth')roof('r_cloth',.05,hr*2+.05,.08);
  else if(rk==='plate'||rk==='lamp'||rk==='rack')roof('r_plate',.05,hr*2-.02,.05,R1-.0);
  if(rk==='plate'||rk==='lamp'){const x=lerp(xR,xf,.32);up('scp',x,lerp(top,yf,.32)+R1+.018,0,.24,.26,.075);}
  if(rk==='rack'){up('r_rack',(xR+xf)/2,top+R1,0,xf-xR+.02,hr*2-.02,.2);const y=top+R1+.08,a=xR-.02,b=xf-.02,z=hr-.05,D=b-a;if(z>.3){const l=Math.min(.42,D*.4);up('c_box',a+.05+l/2,y,-z*.53,l,z*.86,.26,{c:'#5c6144'});up('c_roll',a+.05+l/2,y,z*.52,.25,z*.86,.25,{c:'#8a7c5a'});up('c_roll',b-.17,y,0,.21,z*2-.08,.21,{c:'#7a4a34'});if(D>.85){const m=Math.min(.3,D-.85);if(m>.1)up('c_box',b-.31-m/2,y,0,m,z*2-.12,.2,{c:'#4a5660'});}}else up('c_roll',(a+b)/2,y,0,.21,z*2-.04,.21);}
  if(rk==='lamp'||rk==='rack'&&ty==='big')up('lrow',xf+.04,yf+(ty==='tub'?0:R1*.4),0,.18,hr*2-.12,.23);
  // ---- 車体の横
  const sk=O('bgs'),xa=xc0+.02,xb=xA-.06;both(s=>{
    if(sk==='pods'){const a=xr+.35<xc0-.45?xc0-.45:xr+.2,b=lerp(xa,xb,.45),h=Math.max(.24,T.wa*.62),z0=hb+.02*T.r;sd(s,put('pod',[(a+b)/2,ly(xc0)+.02+h/2,z0],[0,0,1],[1,0,0],b-a,h,.24,{q:[hf(a)-z0-.03],c:col(xc0,s)}));}
    if(sk==='nerf')sd(s,put('nerf',[(xa+xb)/2,ly(xc0)+.03,hb],[0,0,1],[1,0,0],xb-xa+.04,.12,.24+.02*T.r));
    if(sk==='bags'){const n=Math.max(1,Math.round((xb-xa)/.46));for(let i=0;i<n;i++){const u=lerp(xa,xb,i/n)+.02,v=lerp(xa,xb,(i+1)/n)-.02,m=(u+v)/2,h=.3+.04*((i+(s>0?0:1))&1);sd(s,put('c_bag',[m,wy(m)-h/2,hb+.026*T.r],[0,0,1],[1,0,0],v-u,h,.17,{c:BGCV[(i*2+(s>0?0:1))%3]}));}}
    if(sk==='pipe'){const a=xr-.05,b=xb;sd(s,put('pipe',[(a+b)/2,ly(xc0)+.12,hb+.02*T.r],[0,0,1],[1,0,0],b-a,.2,.18,{q:[hf(xr)-hb-.05]}));}});
  // ---- 積んだ道具
  const gg=O('bgg'),many=gg==='many';if(gg!=='no'){const sl=(k,x,y,s,a,b,h,e)=>{const z=hf(x),dz=(hf(x+.05)-hf(x-.05))/.1;return sd(s,put(k,[x,y,z+(e&&e.o||0)],[-dz,0,1],[1,0,dz],a,b,h,e));};
    const x=lerp(xr,xc0,.7);sl('c_rope',x,wy(x)-.03,1,null,null,null,{o:R1*.6});{const q=Math.min(xc0+.42,xr+.5);if(xc0-xr>.7)sl('c_shov',Math.min(q,xc0-.47),wy(Math.min(q,xc0-.47))+.0,-1,null,null,null,{o:R1*.7});}
    if(many&&sk!=='bags'&&!bare&&pk!=='cloth'&&ty!=='tub'){const m=(xc0+xA)/2;sd(-1,put('c_lad',[m,lerp(Y(m,.2),Y(m,1),.36)+.1,hb+off+.012],[0,0,1],[1,0,0],xA-xc0-.12,.2,.06));}
    if(ty==='sand')up('c_roll',xR-.13,wy(xR-.13)+R1*.4,0,.18,hf(xR-.13)*2+.04,.18,{c:BGCV[0]});
    if(ty==='tub')up('c_roll',xr-.06,yE+R1*.5,0,.19,rz*1.7,.19,{c:BGCV[1]});
    if(many&&tk!=='rack'){const y=ly(xr)+.1;rr('t_shelf',xr-.1,y,0,rz*1.9+.04,.06,.3);const n=Math.max(1,Math.floor(rz*1.8/.34));for(let i=0;i<n;i++){const z=lerp(-rz*.9+.16,rz*.9-.16,n<2?.5:i/(n-1));up('c_can',xr-.24,y+.026,z,null,null,null,{c:BGCV[[1,2,1,3][i%4]]});}}}
  // 荷台の荷物：1列ごとに種類・長さ・色を変える
  for(const [y,xb_,xa_,z] of load){const rnd=i=>{const v=Math.sin(i*127.1+L*3.7+W*9.1)*43758.5;return v-Math.floor(v);};let x=xa_-.05,i=0;while(x-.26>xb_&&i<9){const v=rnd(i*5+3),a=-z+.05,b=z-.05,m=lerp(a,b,.3+.4*rnd(i*3+1)),w=v<.3?.3:v<.62?.4:.26;if(x-w<xb_)break;const cx=x-w/2,c=j=>({c:BGCV[(i+j)%4]});
      if(v<.3){up('c_can',cx,y,a+.09,null,null,null,c(1));if(b-a>.9)up('c_can',cx,y,a+.28,null,null,null,c(2));const r0=a+(b-a>.9?.4:.2);if(b-r0>.2)up('c_roll',cx,y,(r0+b)/2,.26,b-r0,.26,c(0));}
      else if(v<.62){const h=.2+.12*rnd(i+9);if(b-a>.9){up('c_box',cx,y,(a+m-.03)/2,w-.03,m-.03-a,h+.02,c(0));up('c_roll',cx,y,(m+.03+b)/2,.26,b-m-.03,.26,c(2));}else up('c_box',cx,y,0,w-.03,b-a,h+.02,c(0));}
      else{const e=lerp(m,b,.4);up('c_roll',cx,y,(a+e)/2,.25,e-a,.25,c(0));if(b-e>.2)up('c_can',cx,y,b-.09,null,null,null,c(3));}
      x-=w+.03;i++;}}
  // ---- 鏡・旗・長い線
  both(s=>{const k=.3,z=roofOn?lerp(hb,hr,k):hb-.09,x=roofOn?lerp(xA,xF,k):xA-.17,y=roofOn?lerp(wy(xA),top,k):fy+T.wA+.2;sd(s,put('c_mir',[x+.02,y+.03,z],[0,0,1],[1,0,0]));});
  const yk=roofOn?top:yR;if(ty==='sand'||bare)up('c_flag',xR-.14,yk,-hr+.05);else if(ty!=='tub'&&W>1)up('c_ant',xR-.19,yk,-hr+.07);
  // ---- 泥よけ
  const mk=O('bgm');if(mk!=='no')for(const Q of(tireMode()?tirePts():[])){if(Q.under||Q.mnt)continue;const x=Q.x*FRONT,s=Q.s,R=Q.R,front=x>(xc0+xc1)/2,zo=s*Q.zc+Q.w/2+.03,dir=front?1:-1,z0=hf(clamp(x,xr,xn))-.01,H=zo-z0,zq=Math.max(.03,s*Q.zc-Q.w/2-.03-z0)/H,cl=u=>clamp(u,xr,xn);
    if(mk==='cycle'){const a=R*1.1*1.98;sd(s,put('f_cyc',[x,R*2.1+.1-R*.62,z0],[0,0,1],[1,0,0],a,R*1.24,H,{q:[zq,dir,wy(cl(x))-(R*2.1+.1-R*.62)],c:col(x,s)}));continue;}
    const body=mk==='body',sp=body?2.52:1.9,o=body?-.06:-.03,a=R*sp,yt=(body?2.08*R+.12:1.97*R+.2),cx=x+dir*o*R,e0=cl(cx-a/2),e1=cl(cx+a/2),yb0=body?Math.min(yt-.1,wy(e0)-.05):wy(e0),yb1=body?Math.min(yt-.1,wy(e1)-.05):wy(e1),lo=Math.min(yb0,yb1,yt-.3),b=yt-lo,oy=(yt+lo)/2,m0=body?cl(cx-a/2):cl(cx-a*.25),m1=body?cl(cx+a/2):cl(cx+a*.25),
      li=(f)=>{const u=f(m0),v=f(m1);if(body)return[u,v];const k0=.25,g=(v-u)/.5;return[u-g*k0,v+g*k0];},zz=li(u=>hf(u)-z0-.015),yy=body?[yb0-oy,yb1-oy]:li(u=>wy(u)-oy);sd(s,put(body?'f_body':'f_flat',[cx,oy,z0],[0,0,1],[1,0,0],a,b,H,{q:[zq,dir,...zz,...yy],c:col(x,s)}));}
  return out;}
// 前の版のバギー（部品が車台と一体だったデータ）と見本を、個別の部品に置きかえる。組み立ての初めに1度だけ（js/buggy.js の bgParts から呼ぶ）
function bgToParts(){if(CFG.bgv>=2)return;const O=bgPick,K=bgKitSet(O),bare=O('bgp')==='bare';if(bare!==(CFG.bgb==='sand'))CFG.bgc=bare?'body':'iron';CFG.bk=K.concat(Array.isArray(CFG.bk)?CFG.bk:[]);for(const k of Object.keys(BGO))if(k!=='bgd'&&k!=='bgh')delete CFG[k];CFG.bgv=2;bkIds();}
// ひとそろい付ける（今付いているバギーの部品と入れ替え）・全部外す
const bgStrip=()=>{const n=(CFG.bk||[]).length,ids=new Set((CFG.bk||[]).filter(B=>bgIs(B.s)).map(B=>B.id));CFG.bk=(CFG.bk||[]).filter(B=>!bgIs(B.s));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!ids.has(s.id));return n-CFG.bk.length;};
// 今までのバンパー（N）・後部（R）を選んだとき：フレームの端より外にある部品を外す（重ならないように）。外した数を返す
function bgSwap(K){const d=bgDim(),out=(CFG.bk||[]).filter(B=>{if(!bgIs(B.s))return false;const u=(B.o[0]-L/2)*FRONT;return K==='N'?u>d.xn-.03:u<d.xr+.0;}),ids=new Set(out.map(B=>B.id));if(!out.length)return 0;
  CFG.bk=CFG.bk.filter(B=>!out.includes(B));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!ids.has(s.id));return out.length;}
function bgFit(){bgStrip();CFG.bk=bgKitSet(k=>bgT().o[k]||'std').concat(CFG.bk);bkIds();}
/* 型・細かい幅・高さを変えたとき、付いている部品も新しいフレームの面へ動かす（消さない） */
function bgRefit(f){const FC=(CFG.bk||[]).filter(B=>bgFcOf(B)&&bgFcOn(B)),FW=(CFG.bk||[]).filter(B=>bgWhOf(B)&&bgWhOn(B)),HUL=(CFG.bk||[]).filter(B=>bgHuOf(B)&&bgHuOn(B)),FR=(CFG.bk||[]).filter(B=>(BKT[B.s]||{}).rf&&bgRfOn(B)),d0=bgDim(),s0=bgShape(d0);f();const d1=bgDim(),s1=bgShape(d1);if(!Array.isArray(CFG.bk))return;
  const X=(x)=>{const a=[d0.xr,d0.xc0,d0.xA,d0.xn],b=[d1.xr,d1.xc0,d1.xA,d1.xn];if(x<=a[0])return x+b[0]-a[0];if(x>=a[3])return x+b[3]-a[3];for(let i=0;i<3;i++)if(x<=a[i+1])return lerp(b[i],b[i+1],(x-a[i])/(a[i+1]-a[i]));},cl=(d,x)=>clamp(x,d.xr,d.xn);
  const mp=p=>{const x=p[0],x1=X(x),u=cl(d0,x),v=cl(d1,x1),l0=bgLy(d0,u),w0=bgWy(d0,u),l1=bgLy(d1,v),w1=bgWy(d1,v),y=p[1];let k=0,y1;if(y<=l0)y1=y+l1-l0;else if(y<=w0)y1=lerp(l1,w1,(y-l0)/(w0-l0));else{const t0=x<d0.xc0?Math.max(w0+.1,s0.stay(cl(d0,x))[1]):d0.top,t1=x<d0.xc0?Math.max(w1+.1,s1.stay(cl(d1,x1))[1]):d1.top;k=clamp((y-w0)/(t0-w0),0,1);y1=y<=t0?lerp(w1,t1,k):y+t1-t0;}
    const h0=lerp(bgHf(d0,u),s0.hr,x>d0.xA||x<d0.xc0?0:k),h1=lerp(bgHf(d1,v),s1.hr,x>d0.xA||x<d0.xc0?0:k),z=Math.abs(p[2]);return[x1,y1,Math.sign(p[2])*(z<=h0?z*h1/h0:z+h1-h0)];};
  const G=p=>[(p[0]-L/2)*FRONT,p[1]+FY,p[2]-W/2],I=p=>[p[0]*FRONT+L/2,p[1]-FY,p[2]+W/2].map(r3),M=p=>I(mp(G(p)));
  for(const B of CFG.bk){if(!bgIs(B.s))continue;const T=BKT[B.s];if(!T)continue;if(FW.includes(B)){const Z=bgWhB(B);if(Z){delete B._0;for(const k of['o','n','t','a','b','h','f','q'])B[k]=Z[k];continue;}}if(HUL.includes(B)){const Z=bgHuB(B);if(Z){delete B._0;for(const k of['o','n','t','a','b','h','f','q'])B[k]=Z[k];continue;}}if(FC.includes(B)){const Z=bgFaceB(B.s.slice(3),B.q&&B.q[5]);delete B._0;for(const k of['o','n','t','a','b','h','f','q'])B[k]=Z[k];continue;}const n=norm(B.n),t=norm(B.t),v=v3.cross(n,t),o=B.o.slice();B.o=M(o);delete B._0;if(FR.includes(B)){const Z=bgRfB(T.rf===1||T.rf===3?Object.assign({},B,B.s==='bg_r_dome'?{a:T.def[0],b:T.def[1]}:{b:Math.min(B.b,T.def[1])>=B.b?T.def[1]:B.b}):B);if(Z){for(const k of['o','n','t','a','b'])B[k]=Z[k];continue;}}if(!T.sk)continue;const e=(q,l)=>v3.sub(M(v3.add(o,v3.mul(q,l/2))),M(v3.add(o,v3.mul(q,-l/2)))),ta=e(t,B.a),vb=e(v,B.b),la=Math.hypot(...ta),lb=Math.hypot(...vb);if(la<.04||lb<.02)continue;const t2=v3.mul(ta,1/la),n2=norm(v3.cross(t2,vb));if(!isFinite(n2[0])||v3.dot(n2,n)<.3)continue;B.t=t2.map(r3);B.n=n2.map(r3);B.a=r3(la);B.b=r3(lb);}}
/* 管と管の間の、何も無い所をタップしたとき：貼る場所を、いちばん近い管や板の上までずらす（部品を宙に浮かせない） */
{let of=null,Q=[];const pts=()=>{if(of===VS.base)return Q;of=VS.base;Q=[];for(const p of VS.base)if(!p._hpx)for(const f of p.faces||[])for(let i=0;i<f.v.length;i++){const a=f.v[i],b=f.v[(i+1)%f.v.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.04));for(let k=0;k<n;k++)Q.push([0,1,2].map(j=>a[j]+(b[j]-a[j])*k/n));}return Q;};
  // 部品の付け根（貼る面に近い所）の点
  const foot=B=>{const n=norm(B.n),o=[B.o[0]-L/2,B.o[1]+FY,B.o[2]-W/2],A=[],S=new Set();for(const f of bkFaces(B,'#888888'))for(let i=0;i<f.v.length;i++){const a=f.v[i],b=f.v[(i+1)%f.v.length],m=Math.min(12,Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.08)));for(let k=0;k<m;k++){const q=[0,1,2].map(j=>a[j]+(b[j]-a[j])*k/m);if(v3.dot(v3.sub(q,o),n)>.025)continue;const c=q.map(v=>Math.round(v/.03)).join();if(!S.has(c)){S.add(c);A.push(q);}}}return A;};
  // 目盛りへそろえる仕組み（後のファイル）の、そのあとに寄せる
  const inst=()=>{const _m=bkMake;bkMake=function(){const B=_m.apply(this,arguments);if(!bgOn()||!bgIs(B.s)||!BKT[B.s])return B;if(bgFcOf(B)){if(B.n[0]*FRONT>.5||B.n[1]>.5){const c=B.c;for(const k of Object.keys(B))delete B[k];Object.assign(B,bgFaceB(BKS.s.slice(3)));if(c)B.c=c;bk0(B);}return B;}if(bgWhOf(B)&&Math.abs(B.n[2])>.5){const c=B.c,Z=bgWheelB(BKS.s.slice(3),B.n[2]>0?1:-1,(B.o[0]-L/2)*FRONT);if(Z){for(const k of Object.keys(B))delete B[k];Object.assign(B,Z);if(c)B.c=c;bk0(B);return B;}}if(bgHuOf(B)){const c=B.c,Z=bgHuB(B);if(Z&&v3.dot(Z.n,norm(B.n))>.3){for(const k of Object.keys(B))delete B[k];Object.assign(B,Z);if(c)B.c=c;bk0(B);return B;}}if(bgOnHull(B))return B;if(BKT[B.s].rf){const Z=bgRfB(B);if(Z){delete B._0;for(const k of['o','n','t','a','b'])B[k]=Z[k];bk0(B);return B;}}const F=foot(B);if(!F.length)return B;const lo=[0,1,2].map(i=>Math.min(...F.map(p=>p[i]))-.7),hi=[0,1,2].map(i=>Math.max(...F.map(p=>p[i]))+.7);let D=.49,s=null;
    for(const p of pts()){if(p[0]<lo[0]||p[0]>hi[0]||p[1]<lo[1]||p[1]>hi[1]||p[2]<lo[2]||p[2]>hi[2])continue;for(const q of F){const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2],e=x*x+y*y+z*z;if(e<D){D=e;s=[x,y,z];}}}
    if(!s||D<.0004)return B;B.o=B.o.map((c,i)=>r3(c+s[i]));if(B._0)B._0.o=B.o.slice();return B;};};afterLoad(()=>setTimeout(()=>{inst();
    // 起動の組み立てのときは、予備のタイヤの車輪の形（vehicle-late.js）がまだ無いので、読み終わってから描き直す
    if((CFG.bk||[]).some(B=>B.s==='bg_t_spare')){BKMC.clear();changed(true);}},0));}
