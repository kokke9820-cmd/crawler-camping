'use strict';
/* ==== 人の髪・まゆ・まつ毛・ひげ（js/human.js の hmMake から呼ぶ） ====
   2026-12-20 作者の指示「クオリティが低い…　徹底的に講評して作り直して」。角ばったとげと板の髪をやめ、頭の皮ふから生える細い毛の束で作る。
   1つの束は細い帯で、塗り方（js/human-gl.js）が帯をさらに数本の毛に分ける。体の中の場所：左が +x、上が +y、前が +z */
const hvN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];},hvX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],hvD=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// 生えぎわからの高さ（m。＋＝髪の生える所）。塗り方の式と同じにする。x・z は平均の体の目盛り、py は平均の体での高さ
function hmHairL(S,fem,x,py,z){const ss=hmSS,Y=S.Y;x=Math.abs(x);const fr=Y[8]-(fem?.050:.052)+.012*ss(.02,.06,x);return py-(Y[7]+.005+(fr-Y[7]-.005)*ss(.030,.098,z))-.030*ss(.050,.072,x)*ss(.040,.052,z)*(1-ss(.058,.072,z))-.0065*(1-Math.cos(Math.min(x,.05)*63))*ss(.05,.08,z)+.012*(1-ss(0,.05,x))*(1-ss(-.05,-.01,z));}
/* 束を1つ置く：C＝通る点、N＝外への向き（点ごと）、w＝はば、id＝番号、sh＝根元と先の明るさ */
function hmRibbon(G,C,N,w,id,sh,hd,o){const k=C.length-1,b0=G.v.length/3,tw=o&&o.tw||0,tp=o&&o.tip!=null?o.tip:.22,kd=o&&o.kd||-6,ct=Math.cos(tw),st=Math.sin(tw);for(let i=0;i<=k;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(k,i+1)],t=hvN([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),n=N[i];let s=hvX(t,n);if(Math.hypot(...s)<1e-5)s=hvX(t,[.3,.2,.9]);s=hvN(s);const m=hvX(s,t),e=[0,1,2].map(q=>s[q]*ct+m[q]*st),f=i/k,ww=w*(1-(1-tp)*f**1.6)*.5;
   for(const g of[-1,1]){G.v.push(C[i][0]+e[0]*g*ww,C[i][1]+e[1]*g*ww,C[i][2]+e[2]*g*ww);const q=hvN([m[0]+s[0]*g*.45,m[1]+s[1]*g*.45,m[2]+s[2]*g*.45]);G.n.push(q[0],q[1],q[2]);G.c.push(sh[2]==null?1:sh[2],0,0);G.h.push(id*2+.5+g*.49,f,sh[0]+(sh[1]-sh[0])*f,kd);G.em.push(0);if(o&&o.bone){hmBW(G,o.bone(C[i]));}else{G.bi.push(hd,0,0,0);G.bw.push(255,0,0,0);}}}
 for(let i=0;i<k;i++){const a=b0+i*2;G.t.push(a,a+1,a+3,a,a+3,a+2);}}
/* 頭のまわりの形：頭は真ん中からの向きごとの半径、首と肩は高さごとの半径 */
function hmSkull(q){const {V,nv,h,kS,hc,yA,My}=q;let y1=-9,z0=9,z1=-9;for(let i=0;i<nv;i++)if(h[i*4+1]>6.9&&h[i*4+3]<.03){y1=Math.max(y1,V[i*3+1]);z0=Math.min(z0,V[i*3+2]);}
 const c=[0,y1-.098*kS,z0+.098*kS],A=40,B=22,T=new Float32Array(A*B);const at=d=>{const r=Math.hypot(...d)||1,u=((Math.atan2(d[0],d[2])/(Math.PI*2)+1)%1)*A,v=Math.acos(Math.max(-1,Math.min(1,d[1]/r)))/Math.PI*(B-1);return[r,u,v];};
 for(let i=0;i<nv;i++){if(h[i*4+1]<6.5||h[i*4+3]>.03||h[i*4+3]<-1)continue;const [r,u,v]=at([V[i*3]-c[0],V[i*3+1]-c[1],V[i*3+2]-c[2]]),a=Math.round(u)%A,b=Math.round(v),rr=r>.135*kS?.135*kS:r;if(rr>T[b*A+a])T[b*A+a]=rr;}
 for(let it=0;it<A;it++){let z=0;for(let b=0;b<B;b++)for(let a=0;a<A;a++)if(!T[b*A+a]){let s=0,n=0;for(const [x,y] of[[1,0],[-1,0],[0,1],[0,-1]]){const bb=b+y;if(bb<0||bb>=B)continue;const t=T[bb*A+(a+x+A)%A];if(t>0){s+=t;n++;}}if(n)T[b*A+a]=-s/n;else z=1;}for(let i=0;i<T.length;i++)T[i]=Math.abs(T[i]);if(!z)break;}
 for(let a=1;a<A;a++)T[a]=T[0]=Math.max(T[0],T[a]);for(let a=0;a<A;a++)T[a]=T[0];
 const rad=d=>{const [,u,v]=at(d),a0=Math.floor(u)%A,b0=Math.min(B-2,Math.floor(v)),f=u-Math.floor(u),g=v-b0,X=(a,b)=>T[b*A+a%A];return(X(a0,b0)*(1-f)+X(a0+1,b0)*f)*(1-g)+(X(a0,b0+1)*(1-f)+X(a0+1,b0+1)*f)*g;};
 // 首・肩・胸
 const M=28,K=20,ya=c[1]-.04*kS,yb=yA(My[4]),ys=[...Array(K)].map((_,i)=>ya+(yb-ya)*i/(K-1)),R2=hmRad(q,ys,M,hc,i=>h[i*4+1]>3.6);for(let i=1;i<K;i++)for(let j=0;j<M;j++){const pr=R2[i-1][j];R2[i][j]=Math.min(R2[i][j]||pr,pr*1.28+.004);}
 const cyl=(y,x,z)=>{const v=Math.min(K-1.001,Math.max(0,(y-ya)/(yb-ya)*(K-1))),i=Math.floor(v),g=v-i,jj=((Math.atan2(x,z)/(Math.PI*2)*M)%M+M)%M,j0=Math.floor(jj),f=jj-j0,X=k=>R2[k][j0%M]*(1-f)+R2[k][(j0+1)%M]*f;return X(i)*(1-g)+X(i+1)*g;};
 const jy=c[1]-.035*kS;
 // 点を、頭と首から off だけ外へ出す。外への向きも返す
 const out=(p,off)=>{const d=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],w=hmSS(jy-.05*kS,jy+.01*kS,p[1]);let n=[0,0,0];if(w>0){const r=Math.hypot(...d),R=rad(d)+off;if(r<R)for(let i=0;i<3;i++)p[i]+=d[i]/r*(R-r)*w;for(let i=0;i<3;i++)n[i]+=d[i]/r*w;}if(w<1){const x=p[0]-hc[0],z=p[2]-hc[1],r=Math.hypot(x,z)||1e-4,R=cyl(p[1],x,z)+off;if(r<R){p[0]+=x/r*(R-r)*(1-w);p[2]+=z/r*(R-r)*(1-w);}n[0]+=x/r*(1-w);n[2]+=z/r*(1-w);}return hvN(n);};
 return{c,out,rad,y1,z0};}
function hmHair(G,q){const {b,L,lod,fine,S,V,N,h,nv,kS,hat,hst,hc,yA,eyY,My}=q,hd=b.bi.head,sp=b.bi.spine01,fem=!!L.sex,ss=hmSS,R=rng(L.hair*97+L.hairStyle*7+L.sex*3+5);if(hst===3)return;const cap=hat===1||hat===4,SK=hmSkull(q),cen=SK.c,K=kS;
 const X=q.X||V,NN=q.XN||N,H=q.XH||h,T=q.XT||q.tri,limY=cap?yA(S.Y[7]+.058):9;
 const met=y=>{const k=Math.min(7,Math.max(0,Math.floor(y)));return S.Y[k]+(y-k)*(S.Y[k+1]-S.Y[k]);};
 // 生える所の点ごとの割合
 const nX=X.length/3,mk=new Float32Array(nX);for(let i=0;i<nX;i++){const y=H[i*4+1];if(y<6.3||H[i*4+3]>.03||H[i*4+3]<-1)continue;const x=Math.abs(H[i*4]),z=H[i*4+2],py=met(y);const er=x>.0605?ss(1.0,1.18,Math.hypot((z-.046)/.026,(py-S.EL[1]+.018)/.033)):1;if(er<=0)continue;if(X[i*3+1]>limY-.012)continue;const hl=hmHairL(S,fem,x,py,z);mk[i]=ss(-.004,.007,hl)*er;}
 const cum=[],tr=[];let sum=0;for(let k=0;k<T.length;k+=3){const a=T[k],e=T[k+1],c=T[k+2],m=(mk[a]+mk[e]+mk[c])/3;if(m<=0)continue;const u=[0,1,2].map(i=>X[e*3+i]-X[a*3+i]),v=[0,1,2].map(i=>X[c*3+i]-X[a*3+i]),ar=Math.hypot(...hvX(u,v));sum+=ar*m;cum.push(sum);tr.push(k);}if(!tr.length)return;
 const root=()=>{const s=R()*sum;let lo=0,hi=cum.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cum[m]<s)lo=m+1;else hi=m;}const k=tr[lo];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v;}const w=1-u-v,I=[T[k],T[k+1],T[k+2]],P=[0,1,2].map(c=>X[I[0]*3+c]*w+X[I[1]*3+c]*u+X[I[2]*3+c]*v),Q=hvN([0,1,2].map(c=>NN[I[0]*3+c]*w+NN[I[1]*3+c]*u+NN[I[2]*3+c]*v));return{p:P,n:Q,m:mk[I[0]]*w+mk[I[1]]*u+mk[I[2]]*v};};
 const tang=(d,n)=>{const k=hvD(d,n);return hvN([d[0]-n[0]*k,d[1]-n[1]*k,d[2]-n[2]*k]);},whorl=[.012*K,SK.y1-.030*K,SK.z0+.034*K],part=(fem?-.016:.020)*K,browY=eyY+.026*K,top=SK.y1-cen[1];
 const tie=hst===2?[0,eyY+.060*K,SK.z0-.004*K]:null;
 // 束の手本を伸ばす
 const grow=r=>{const p=r.p,n=r.n,up=(p[1]-cen[1])/top,fr=ss(cen[2]+.015*K,cen[2]+.070*K,p[2]),sd=Math.abs(p[0])/(.075*K),side=p[0]>=part?1:-1;let d,len,lay=.002*K,lift=.2,grav=.10,stop=-9,k=fine?5:lod?2:3,curl=0,bang=0,cl=.55,tid=0;
  if(hst===0){const u=ss(.25,.80,up);const f=tang([p[0]-whorl[0],(p[1]-whorl[1])*.6,p[2]-whorl[2]],n);d=f;d[0]+=(R()-.5)*.25+.20*fr;d[1]-=.30*(1-u);len=(.046+.030*u+.008*fr*u)*(.8+.4*R())*K;lift=.10*u+.04;lay=(.0015+.0075*u)*K;grav=.24;stop=p[2]>cen[2]+.05*K&&up>.2?browY+(.014+.016*R())*K:-9;cl=.52;}
  else if(hst===4){const u=Math.max(ss(.30,.78,up),.75*fr);d=[n[0]*.8*u+(R()-.5)*.3,n[1]*.7*u+.7*u-.8*(1-u),n[2]*.6*u-.25];len=(.034+.034*u)*(.8+.45*R())*K;lift=.9*u+.02;lay=.0012*K;grav=-.02*u+.22*(1-u);cl=.45+.47*u;}
  else if(hst===2){d=tang([tie[0]-p[0],tie[1]-p[1],tie[2]-p[2]],n);len=Math.hypot(tie[0]-p[0],tie[1]-p[1],tie[2]-p[2])*1.22;lift=.04;grav=0;k=fine?9:lod?3:5;lay=(.002+.004*R())*K;tid=1;cl=.35;}
  else{const bob=hst===5,f=bob&&p[2]>cen[2]+.026*K&&up>.2&&Math.abs(p[0])<.062*K&&!cap;bang=f?1:0;
   if(f){d=tang([p[0]*1.2,-.35*K,.5*K],n);len=.16*K;stop=browY-.004*K+.030*Math.max(0,Math.abs(p[0])/K-.030)*K*-1;lay=(.003+.007*up)*K;k=fine?8:lod?3:6;grav=.28;cl=.45;}
   else{const bk=1-ss(cen[2]-.030*K,cen[2]+.020*K,p[2]),w0=ss(.45,.95,up);d=tang([side*((bob?.080:.046)+.02*fr)*(1-bk)+bk*(p[0]-whorl[0])*(.35+.65*w0),-.050,(bob?.006*fr:-.020*fr-.006-.085*fr*(1-ss(0,.022*K,Math.abs(p[0]-part))))*(1-bk)+bk*Math.min(-.004,p[2]-whorl[2])*w0],n);len=(bob?.30:.56)*K;stop=bob?eyY-.112*K+.004*Math.sin(p[0]*90):yA(met(5.05))-.02*K*(1-Math.abs(p[0])/.08);lay=((bob?.003:.002)+(bob?.009:.0055)*ss(-.4,.95,up)+.003*R())*K;k=fine?(bob?11:14):lod?(bob?6:8):bob?8:10;grav=bob?.55:.95;curl=bob?1:0;cl=fine?.45:.22;}}
  const C=[p.map((v,i)=>v-n[i]*.0015)],NS=[n],sg=len/k;d=hvN([d[0]+n[0]*lift,d[1]+n[1]*lift,d[2]+n[2]*lift]);let c=p.slice(),done=0;
  for(let i=1;i<=k;i++){const t=i/k;if(!done){const o=c.slice();c=[c[0]+d[0]*sg,c[1]+d[1]*sg,c[2]+d[2]*sg];const of=lay*ss(0,.35,t)+(hst===1?.024*K*ss(eyY-.13*K,eyY-.21*K,c[1]):0);
     if(tid){const g=[tie[0]-c[0],tie[1]-c[1],tie[2]-c[2]],gl=Math.hypot(...g);const nn=SK.out(c,of*(1-ss(.75,1,t)));d=hvN(tang(g,nn).map((v,e)=>v*(1-ss(.8,1,t))+g[e]/gl*ss(.8,1,t)));const w=ss(.72,1,t);for(let e=0;e<3;e++)c[e]+=(tie[e]+(e===0?(p[0]>0?1:-1)*.006*K*R():0)-c[e])*w;}
     else{const nn=SK.out(c,of);
      if(hst===1||hst===5&&!bang){/* 顔にはかからない */const fz=c[2]-(cen[2]+.030*K);if(fz>0&&c[1]<browY+.045*K){const m=((hst===1?.053:.062)+.010*ss(browY+.04*K,eyY,c[1]))*K*(1-.4*ss(eyY-.10*K,eyY-.16*K,c[1]));if(Math.abs(c[0])<m)c[0]=(p[0]>=part?1:-1)*m;}if(hst===1&&c[1]<eyY-.020*K){const tx=.066*K;if(Math.abs(c[0])>tx)c[0]+=(Math.sign(c[0])*tx-c[0])*.55;c[2]+=(p[2]>cen[2]+.012*K?.0075:-.0065)*K*ss(eyY-.085*K,eyY-.150*K,c[1]);}}
      d=hvN([c[0]-o[0],c[1]-o[1],c[2]-o[2]]);const k2=hvD(d,nn);if(k2<0)d=d.map((v,e)=>v-nn[e]*k2);d[1]-=grav*(1+(hst===5||hst===1?1.2*t:0));if(curl&&c[1]<eyY-.06*K){d[0]-=Math.sign(c[0])*.10;d[2]+=(cen[2]-c[2])*1.6;}d=hvN(d);}
     if(c[1]<stop){const f=Math.max(0,Math.min(1,(o[1]-stop)/(o[1]-c[1]||1)));c=o.map((v,e)=>v+(c[e]-v)*f);done=1;}}
   else{const pr=C[C.length-1];c=[pr[0],pr[1]-.0006,pr[2]];}
   C.push(c.slice());NS.push(SK.out(c.slice(),-9));if(done)break;}
  // 点の数をそろえる
  if(C.length<k+1){const O=C.slice(),ON=NS.slice(),m=O.length-1;C.length=NS.length=0;for(let i=0;i<=k;i++){const t=i/k*m,a=Math.min(m-1,Math.floor(t)),f=t-a;C.push([0,1,2].map(e=>O[a][e]*(1-f)+O[a+1][e]*f));NS.push(hvN([0,1,2].map(e=>ON[a][e]*(1-f)+ON[a+1][e]*f)));}}
  return{p,n,C,N:NS,k,cl,bang,side,up,tid};};
 // 毛先のとがった大きな束を、頭に沿って重ねる（2026-12-22 絵の顔に作り替え）。束どうしの境目は輪郭の線になる
 const NL=[104,90,84,0,84,84][hst]*(lod?.7:1)|0,Wd=[.034,.036,.034,0,.034,.038][hst]*K*(lod?1.2:1),M=lod?4:6,bone=hst===1||hst===5?p=>{const t=ss(yA(My[7])-.03*K,yA(My[6])-.03*K,p[1])*.75;return t>.01?[[hd,1-t],[sp,t]]:[[hd,1]];}:()=>hd;
 // 生える所を、なるべく等しい間でばらまく
 const pts=[];for(let i=0;i<NL;i++){let best=null,bd=-1;for(let j=0;j<14;j++){const r=root();let d=1e9;for(const p of pts)d=Math.min(d,(p.p[0]-r.p[0])**2+(p.p[1]-r.p[1])**2+(p.p[2]-r.p[2])**2);if(d>bd){bd=d;best=r;}}pts.push(best);}
 const lock=(C,NS,w,prof,tone,bn)=>{const k=C.length-1,V=[],Nn=[],T=[];for(let i=0;i<=k;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(k,i+1)],t=hvN([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),n=NS[i];let s=hvX(t,n);if(Math.hypot(...s)<1e-4)s=hvX(t,[.3,.2,.9]);s=hvN(s);const m=hvN(hvX(s,t)),ww=w*prof(i/k)*.5,th=ww*.42;for(let j=0;j<M;j++){const g=j/M*Math.PI*2,x=Math.cos(g)*ww,y=Math.sin(g)*th;V.push(C[i].map((v,c)=>v+s[c]*x+m[c]*(y+th*.35)));Nn.push(s.map((v,c)=>v*Math.cos(g)*.42+m[c]*Math.sin(g)));}}
  for(let i=0;i<k;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;T.push([a,b+M,b],[a,a+M,b+M]);}
  const b0=G.v.length/3;hmAdd(G,V,T,[tone,0,0],(i,p)=>bn(p),{n:Nn});for(let i=b0;i<G.v.length/3;i++){G.h[i*4+3]=-13;}};
 const tp=(r0,mx,e)=>t=>Math.max(.02,(r0+(1-r0)*ss(0,mx,t))*Math.pow(Math.max(0,1-Math.pow(t,e)),.8));
 for(const r of pts){const g=grow(r),L9=.85+.3*R(),C=g.C.map(c=>c.slice());for(let it=0;it<(lod?(hst===1||hst===5?3:1):4);it++){const O=C.map(c=>c.slice());for(let j=1;j<C.length-1;j++)for(let e=0;e<3;e++)C[j][e]=(O[j-1][e]+2*O[j][e]+O[j+1][e])/4;}const w=Wd*L9*(.62+.38*r.m);if(g.tid)lock(C,g.N,w,t=>(.15+.7*ss(0,.25,t))*(1-.55*t),.955+.045*R(),bone);else lock(C,g.N,w*(g.bang?.85:1),(hst===1||hst===5)&&!g.bang?tp(.34,.18,3.2):tp(.55,.35,hst===5?3.2:2.0),.955+.045*R(),bone);}
 if(hst===2){/* 結んだ先の髪 */const k=lod?5:10,ln=(fem?.30:.20)*K,ob=()=>hd;hmTube(G,[0,1,2,3,4,5,6,7,8].map(i=>{const a=i/8*Math.PI*2;return[tie[0]+Math.cos(a)*.0125*K,tie[1]+Math.sin(a)*.0125*K,tie[2]-.010*K];}),Array(9).fill(.0045*K),lod?5:8,shadeHex(LOOKOPT.top[L.top],.75),hd,{up:[0,0,1]});
  for(let i=0;i<8;i++){const a=i/8*6.28+.3,x0=i<7?Math.cos(a):0,y0=i<7?Math.sin(a):0,l=ln*(.74+.26*R()),C=[],Nn=[];for(let j=0;j<=k;j++){const t=j/k,wd=(.006+.020*ss(0,.30,t)-.012*ss(.55,1,t))*K,bk=.052*K*Math.sin(Math.min(1,t*1.9)*1.75),y=tie[1]-(.02*t+.98*t*t*.55+.45*t*ss(.15,.6,t))*l+.010*K*Math.sin(Math.min(1,t*3)*Math.PI);C.push([tie[0]+x0*wd,y+y0*wd*(1-t)*.9,tie[2]-.006*K-bk+(-y0*wd*ss(.1,.5,t))]);Nn.push(hvN([x0+.01,y0*(1-t)+.15,-.25-y0*t]));}lock(C,Nn,.034*K,tp(.45,.3,2.6),.955+.045*R(),ob);}}}
/* 顔の前の面を、細かいます目の高さの表にする（まゆ・まつ毛・ひげを面に乗せるため） */
function hmFaceMap(q){const {kS}=q,X=q.X||q.V,H=q.XH||q.h,T=q.XT||q.tri,n=96,w=.16*kS,cs=w/n,x0=-w/2,y0=q.eyY-.105*kS,Z=new Float32Array(n*n).fill(-9),E=new Uint8Array(n*n);
 const put=(X0,Y0,C,n1,n2,Z,E)=>{for(let k=0;k<T.length;k+=3){const a=T[k]*3,e=T[k+1]*3,c=T[k+2]*3;if(X[a+2]<0||H[T[k]*4+1]<6.2||H[T[k]*4+3]>.03)continue;const ax=(X[a]-X0)/C,ay=(X[a+1]-Y0)/C,bx=(X[e]-X0)/C,by=(X[e+1]-Y0)/C,cx=(X[c]-X0)/C,cy=(X[c+1]-Y0)/C,D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(D<=1e-9)continue;const i0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),i1=Math.min(n1-1,Math.floor(Math.max(ax,bx,cx))),j0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),j1=Math.min(n2-1,Math.floor(Math.max(ay,by,cy))),ey=H[T[k]*4+3]<-1?1:0;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=((i-ax)*(cy-ay)-(cx-ax)*(j-ay))/D,v=((bx-ax)*(j-ay)-(i-ax)*(by-ay))/D;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;const z=X[a+2]*(1-u-v)+X[e+2]*u+X[c+2]*v,p=j*n1+i;if(z>Z[p]){Z[p]=z;E[p]=ey;}}}};
 put(x0,y0,cs,n,n,Z,E);const at=(x,y)=>{const u=Math.min(n-1.01,Math.max(0,(x-x0)/cs)),v=Math.min(n-1.01,Math.max(0,(y-y0)/cs)),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;return(Z[j*n+i]*(1-f)+Z[j*n+i+1]*f)*(1-g)+(Z[j*n+n+i]*(1-f)+Z[j*n+n+i+1]*f)*g;};
 const nor=(x,y)=>{const d=.0025*kS;return hvN([at(x-d,y)-at(x+d,y),at(x,y-d)-at(x,y+d),2*d]);};return{at,nor,put,cs,Z,x0,y0,n};}
/* 絵の目とまゆ（2026-12-22 作者の指示「今の顔の作りをこのテイストで作り替えて」）。
   目は、まぶたの前になめらかな面を張り、その上に js/human-gl.js の humEye が描く。目玉とまぶたは肌の色で塗って隠す */
function hmEyes(G,q){const {b,L,lod,kS,eyY}=q,hd=b.bi.head,F=hmFaceMap(q),fem=!!L.sex,f=L.face||{},v=k=>(f[k]|0)/100,ss=hmSS,X=q.X||q.V,H=q.XH||q.h,K=kS,{Z,x0,y0,cs,n}=F;
 const ec=[1,-1].map(sg=>{const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<H.length/4;i++)if(H[i*4+3]<-1.9&&X[i*3]*sg>0)for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],X[i*3+c]);hi[c]=Math.max(hi[c],X[i*3+c]);}return lo.map((a,c)=>(a+hi[c])/2);});
 const ek=hmEk(L),op=Math.max(.34,Math.min(1.45,(fem?1:.88)*(L.eyes===1?.66:L.eyes===2?1.15:1)*(1+v('eo')*.42))),sc=.00224*K*(fem?.63:.58)*(1+v('es')*.26),tl=(fem?.05:.02)+v('et')*.20;
 const Q=Z.slice(),rx=.034*K*(1+Math.max(0,v('es'))*.3),ry=.022*K*(1+Math.max(0,v('es'))*.3),rad=(i,j,e)=>Math.hypot((x0+i*cs-e[0])/rx,(y0+j*cs-e[1])/ry);
 for(const e of ec){const cells=[];for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++)if(rad(i,j,e)<1)cells.push([j*n+i,rad(i,j,e)]);for(let it=0;it<160;it++)for(const [p] of cells)Q[p]+=((Q[p-1]+Q[p+1]+Q[p-n]+Q[p+n])/4-Q[p])*1.6;let A=0;for(const [p,r] of cells)if(r<.8)A=Math.max(A,(Z[p]+.0005*K-Q[p])/(1-r*r));A=Math.min(A,.011*K);for(const [p,r] of cells)Q[p]=Math.max(Q[p]+A*(1-r*r),r<.98?Z[p]+.0003*K:-9);}
 const at=(x,y)=>{const u=Math.min(n-1.01,Math.max(0,(x-x0)/cs)),w=Math.min(n-1.01,Math.max(0,(y-y0)/cs)),i=Math.floor(u),j=Math.floor(w),a=u-i,g=w-j;return(Q[j*n+i]*(1-a)+Q[j*n+i+1]*a)*(1-g)+(Q[j*n+n+i]*(1-a)+Q[j*n+n+i+1]*a)*g;};
 const cen=[0,eyY+.012*K,ec[0][2]-.075*K],nor=p=>hvN([p[0]-cen[0],p[1]-cen[1],p[2]-cen[2]]),put=(p,hh,c)=>{G.v.push(...p);G.n.push(...nor(p));G.c.push(c,0,0);G.h.push(...hh);G.em.push(0);G.bi.push(hd,0,0,0);G.bw.push(255,0,0,0);return G.v.length/3-1;};
 const quad=(a,b2,c,d,s)=>s>0?G.t.push(a,b2,c,a,c,d):G.t.push(a,c,b2,a,d,c);
 ec.forEach((e,si)=>{const s=si?-1:1,nx=lod?10:22,ny=lod?7:14,I=[],ct=Math.cos(tl),st=Math.sin(tl);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=-12+26.5*i/nx,w=-9+20*j/ny,dx=(u*ct-w*st)*sc,dy=(u*st+w*ct)*sc,x=e[0]+s*dx,y=e[1]+dy;I.push(put([x,y,at(x,y)+.0010*K],[u,w,op,-12],ek));}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;quad(I[a],I[a+1],I[a+nx+2],I[a+nx+1],s);}
  // まゆ：1枚の細い面。まゆ頭が太く、まゆ尻が細い
  const m=lod?6:14,bt=1+v('bt')*(v('bt')>0?.95:.55),J=[];for(let i=0;i<=m;i++){const t=i/m,xx=(-.0165+.0355*t)*K,ar=(.0132+.0056*Math.sin(t*2.35)+.0006*t+v('bh')*(v('bh')>0?.0062:.0030)+v('ba')*(t-.42)*.0105-v('ez')*.0026)*K,hw=(fem?.0015:.0024)*K*bt*(1-.80*ss(.35,1,t))*(.55+.45*ss(0,.10,t)),x=e[0]+s*(xx-v('bs')*.0045*K);for(const g of[-1,1]){const y=e[1]+ar+g*hw;J.push(put([x+s*g*(t<.05?.0012*K:0),y,at(x,y)+.0014*K],[0,0,0,-13],.52));}}
  for(let i=0;i<m;i++)quad(J[i*2],J[i*2+2],J[i*2+3],J[i*2+1],s);});}
