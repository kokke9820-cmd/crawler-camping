'use strict';
/* ==== 人の髪・まゆ・まつ毛・ひげ（js/human.js の hmMake から呼ぶ） ====
   2026-12-20 作者の指示「クオリティが低い…　徹底的に講評して作り直して」。角ばったとげと板の髪をやめ、頭の皮ふから生える細い毛の束で作る。
   1つの束は細い帯で、塗り方（js/human-gl.js）が帯をさらに数本の毛に分ける。体の中の場所：左が +x、上が +y、前が +z */
const hvN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];},hvX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],hvD=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// 生えぎわからの高さ（m。＋＝髪の生える所）。塗り方の式と同じにする。x・z は平均の体の目盛り、py は平均の体での高さ
function hmHairL(S,fem,x,py,z){const ss=hmSS,Y=S.Y;x=Math.abs(x);const fr=Y[8]-(fem?.050:.052)+.012*ss(.02,.06,x);return py-(Y[7]+.005+(fr-Y[7]-.005)*ss(.030,.098,z))-.030*ss(.050,.072,x)*ss(.040,.052,z)*(1-ss(.058,.072,z));}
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
  if(hst===0){const u=ss(.25,.80,up);const f=tang([p[0]-whorl[0],(p[1]-whorl[1])*.6,p[2]-whorl[2]],n);d=f;d[0]+=(R()-.5)*.25+.20*fr;d[1]-=.30*(1-u);len=(.014+.036*u+.012*fr*u)*(.8+.35*R())*K;lift=.10*u+.04;lay=(.0015+.0075*u)*K;grav=.24;stop=p[2]>cen[2]+.05*K&&up>.2?browY+(.014+.016*R())*K:-9;cl=.52;}
  else if(hst===4){const u=Math.max(ss(.30,.78,up),.75*fr);d=[n[0]*.8*u+(R()-.5)*.3,n[1]*.7*u+.7*u-.8*(1-u),n[2]*.6*u-.25];len=(.018+.040*u)*(.75+.5*R())*K;lift=.9*u+.02;lay=.0012*K;grav=-.02*u+.22*(1-u);cl=.45+.47*u;}
  else if(hst===2){d=tang([tie[0]-p[0],tie[1]-p[1],tie[2]-p[2]],n);len=Math.hypot(tie[0]-p[0],tie[1]-p[1],tie[2]-p[2])*1.22;lift=.04;grav=0;k=fine?9:lod?3:5;lay=(.002+.004*R())*K;tid=1;cl=.35;}
  else{const bob=hst===5,f=bob&&p[2]>cen[2]+.026*K&&up>.2&&Math.abs(p[0])<.062*K&&!cap;bang=f?1:0;
   if(f){d=tang([p[0]*1.2,-.35*K,.5*K],n);len=.16*K;stop=browY-.004*K+.030*Math.max(0,Math.abs(p[0])/K-.030)*K*-1;lay=(.003+.007*up)*K;k=fine?8:lod?3:6;grav=.28;cl=.45;}
   else{const bk=1-ss(cen[2]-.030*K,cen[2]+.020*K,p[2]),w0=ss(.45,.95,up);d=tang([side*((bob?.080:.046)+.02*fr)*(1-bk)+bk*(p[0]-whorl[0])*(.35+.65*w0),-.050,(bob?.006*fr:-.020*fr-.006-.085*fr*(1-ss(0,.022*K,Math.abs(p[0]-part))))*(1-bk)+bk*Math.min(-.004,p[2]-whorl[2])*w0],n);len=(bob?.30:.56)*K;stop=bob?eyY-.112*K+.004*Math.sin(p[0]*90):yA(met(5.05))-.02*K*(1-Math.abs(p[0])/.08);lay=((bob?.003:.002)+(bob?.009:.0055)*ss(-.4,.95,up)+.003*R())*K;k=fine?(bob?11:14):lod?5:bob?8:9;grav=bob?.55:.95;curl=bob?1:0;cl=fine?.45:.22;}}
  const C=[p.map((v,i)=>v-n[i]*.0015)],NS=[n],sg=len/k;d=hvN([d[0]+n[0]*lift,d[1]+n[1]*lift,d[2]+n[2]*lift]);let c=p.slice(),done=0;
  for(let i=1;i<=k;i++){const t=i/k;if(!done){const o=c.slice();c=[c[0]+d[0]*sg,c[1]+d[1]*sg,c[2]+d[2]*sg];const of=lay*ss(0,.35,t);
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
 const D=[[5200,2300,2100,0,3000,2700],[560,1500,400,0,480,1250],[190,430,140,0,170,360]][fine?0:lod?2:1][hst],Wd=[[.0031,.0043,.0036,0,.0028,.0041],[.0068,.0078,.0075,0,.0062,.0070],[.013,.0150,.014,0,.012,.0135]][fine?0:lod?2:1][hst]*K,ng=Math.max(60,D/(hst===4?13:9)|0);
 const gs=[];for(let i=0;i<ng;i++)gs.push(grow(root()));
 const bone=hst===1||hst===5?p=>{const t=ss(yA(My[7])-.03*K,yA(My[6])-.03*K,p[1])*.75;return t>.01?[[hd,1-t],[sp,t]]:[[hd,1]];}:null;
 for(let i=0;i<D;i++){const r=root(),p=r.p,tb=hst===5&&p[2]>cen[2]+.026*K&&(p[1]-cen[1])/top>.2&&Math.abs(p[0])<.062*K&&!cap?1:0,sd=p[0]>=part?1:-1;let g=null,bd=1e9;for(const e of gs){const d=(e.p[0]-p[0])**2+(e.p[1]-p[1])**2+(e.p[2]-p[2])**2+((hst===1||hst===5)&&(e.side!==sd&&!tb&&p[2]>cen[2]-.01*K||e.bang!==tb)?9:0);if(d<bd){bd=d;g=e;}}
  const of=[p[0]-g.p[0],p[1]-g.p[1],p[2]-g.p[2]],jl=hst===5?.95+.05*R():hst===1?.82+.18*R():.72+.28*R(),wv=R()*6.28,wa=(hst===1?.0040:hst===5?.0016:.0012)*K,C=[],jx=(R()-.5)*.006*K,jz=(R()-.5)*.006*K;
  for(let j=0;j<=g.k;j++){const t=j/g.k,s=1-g.cl*t**.9,a=g.C[j],tt=t*t;const w=Math.sin(wv+t*7)*wa*t;const c=[a[0]+of[0]*s+jx*t+w,a[1]+of[1]*s*(hst===1||hst===5?1-.7*t:1),a[2]+of[2]*s+jz*t+w*.6];C.push(c);}
  if(hst!==2&&jl<.995){if(hst===5&&0);/* 長さをばらつかせる */const k=g.k;const O=C.map(c=>c.slice());for(let j=1;j<=k;j++){const t=j*jl,a=Math.min(k-1,Math.floor(t)),f=t-a;C[j]=[0,1,2].map(e=>O[a][e]*(1-f)+O[a+1][e]*f);}}
  let NN2=g.N;{/* 節の位置を束ごとにずらして、光の段が横にそろわないようにする */const O=C.map(c=>c.slice()),k=g.k,fz=R()-.5,at=(A,a)=>A[Math.max(0,Math.min(k,a))];NN2=g.N.slice();for(let j=1;j<k;j++){const t=j+fz,a=Math.floor(t),f=t-a,P=[at(O,a-1),at(O,a),at(O,a+1),at(O,a+2)];C[j]=[0,1,2].map(e=>.5*(2*P[1][e]+(P[2][e]-P[0][e])*f+(2*P[0][e]-5*P[1][e]+4*P[2][e]-P[3][e])*f*f+(3*P[1][e]-P[0][e]-3*P[2][e]+P[3][e])*f*f*f));NN2[j]=[0,1,2].map(e=>at(g.N,a)[e]*(1-f)+at(g.N,a+1)[e]*f);}}
  for(let e=0;e<3;e++)C[0][e]=p[e]-r.n[e]*.0012;
  const dp=R(),ed=.45+.55*r.m;hmRibbon(G,C,NN2,Wd*(.7+.6*R())*ed,i%2000,[.42+.25*dp,.80+.28*dp,.80+.4*R()],hd,{tw:(R()-.5)*(!fine&&(hst===1||hst===5)?.5:1.1),tip:hst===1||hst===5?(fine?.55:.85):hst===2?.55:.20,bone});}
 if(hst===2){/* 結んだ先の髪 */const n=(D*.55)|0,k=fine?12:lod?4:6,ln=(fem?.30:.20)*K;hmTube(G,[0,1,2,3,4,5,6,7,8].map(i=>{const a=i/8*Math.PI*2;return[tie[0]+Math.cos(a)*.0125*K,tie[1]+Math.sin(a)*.0125*K,tie[2]-.010*K];}),Array(9).fill(.0042*K),fine?8:5,shadeHex(LOOKOPT.top[L.top],.75),hd,{up:[0,0,1]});
  for(let i=0;i<n;i++){const a=R()*6.28,rr=Math.sqrt(R()),x0=Math.cos(a)*rr,y0=Math.sin(a)*rr,l=ln*(.72+.28*R()),C=[],Nn=[],wv=R()*6.28;for(let j=0;j<=k;j++){const t=j/k,w=(.0095+.024*ss(0,.30,t)-.013*ss(.55,1,t))*K,bk=.052*K*Math.sin(Math.min(1,t*1.9)*1.75),y=tie[1]-(.02*t+.98*t*t*.55+.45*t*ss(.15,.6,t))*l+.010*K*Math.sin(Math.min(1,t*3)*Math.PI);C.push([tie[0]+x0*w+Math.sin(wv+t*5)*.0022*K*t,y+y0*w*(1-t)*.9,tie[2]-.006*K-bk+(-y0*w*ss(.1,.5,t))]);Nn.push(hvN([x0,y0*(1-t)+.15,-.25-y0*t]));}
   const dp=.35+.65*rr;hmRibbon(G,C,Nn,Wd*(.8+.5*R()),i%2000,[.45*dp+.15,.7+.3*dp,.8+.4*R()],hd,{tw:(R()-.5)*1.1,tip:.45});}}}
/* 顔の前の面を、細かいます目の高さの表にする（まゆ・まつ毛・ひげを面に乗せるため） */
function hmFaceMap(q){const {kS}=q,X=q.X||q.V,H=q.XH||q.h,T=q.XT||q.tri,n=96,w=.16*kS,cs=w/n,x0=-w/2,y0=q.eyY-.105*kS,Z=new Float32Array(n*n).fill(-9),E=new Uint8Array(n*n);
 const put=(X0,Y0,C,n1,n2,Z,E)=>{for(let k=0;k<T.length;k+=3){const a=T[k]*3,e=T[k+1]*3,c=T[k+2]*3;if(X[a+2]<0||H[T[k]*4+1]<6.2||H[T[k]*4+3]>.03)continue;const ax=(X[a]-X0)/C,ay=(X[a+1]-Y0)/C,bx=(X[e]-X0)/C,by=(X[e+1]-Y0)/C,cx=(X[c]-X0)/C,cy=(X[c+1]-Y0)/C,D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(D<=1e-9)continue;const i0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),i1=Math.min(n1-1,Math.floor(Math.max(ax,bx,cx))),j0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),j1=Math.min(n2-1,Math.floor(Math.max(ay,by,cy))),ey=H[T[k]*4+3]<-1?1:0;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=((i-ax)*(cy-ay)-(cx-ax)*(j-ay))/D,v=((bx-ax)*(j-ay)-(i-ax)*(by-ay))/D;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;const z=X[a+2]*(1-u-v)+X[e+2]*u+X[c+2]*v,p=j*n1+i;if(z>Z[p]){Z[p]=z;E[p]=ey;}}}};
 put(x0,y0,cs,n,n,Z,E);const at=(x,y)=>{const u=Math.min(n-1.01,Math.max(0,(x-x0)/cs)),v=Math.min(n-1.01,Math.max(0,(y-y0)/cs)),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;return(Z[j*n+i]*(1-f)+Z[j*n+i+1]*f)*(1-g)+(Z[j*n+n+i]*(1-f)+Z[j*n+n+i+1]*f)*g;};
 const nor=(x,y)=>{const d=.0025*kS;return hvN([at(x-d,y)-at(x+d,y),at(x,y-d)-at(x,y+d),2*d]);};return{at,nor,put,cs};}
/* まゆ・まつ毛・ひげ */
function hmFaceHair(G,q){const {b,L,lod,fine,S,kS,eyY}=q;if(lod)return;const hd=b.bi.head,F=hmFaceMap(q),fem=!!L.sex,f=L.face||{},v=k=>(f[k]|0)/100,R=rng(777),ss=hmSS,X=q.X||q.V,H=q.XH||q.h,K=kS;
 const ec=[1,-1].map(sg=>{const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<H.length/4;i++)if(H[i*4+3]<-1.9&&X[i*3]*sg>0)for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],X[i*3+c]);hi[c]=Math.max(hi[c],X[i*3+c]);}return{c:lo.map((a,c)=>(a+hi[c])/2),r:(hi[0]-lo[0])/2};});
 /* 面の外や段差をまたぐ毛は生やさない */const strand=(x,y,d,len,w,lift,cv,sh,kd,k)=>{const C=[],Nn=[];let px=x,py=y;k=k||3;const zs=[];for(let i=0;i<=k;i++){const z=F.at(px,py);if(z<.005||i&&Math.abs(z-zs[i-1])>.012*K)return;zs.push(z);px+=d[0]*len/k;py+=d[1]*len/k-cv*len/k*i/k;}px=x;py=y;for(let i=0;i<=k;i++){const t=i/k,n=F.nor(px,py);C.push([px,py,F.at(px,py)+(-.0004+lift*Math.sin(t*2.2))*K]);Nn.push(n);px+=d[0]*len/k;py+=d[1]*len/k-cv*len/k*t;}hmRibbon(G,C,Nn,w,(R()*900)|0,sh,hd,{tip:.12,kd});};
 // まゆ
 ec.forEach((e,si)=>{const s=si?-1:1,bt=1+v('bt')*(v('bt')>0?.95:.55),n=Math.round((fine?(fem?380:540):70)*(.75+.35*bt)),w=(fine?.00042:.0013)*K;for(let i=0;i<n;i++){const t=Math.pow(R(),.92),xx=(-.0195+.042*t)*K,arch=.0145*K+.0062*K*Math.sin(Math.min(1,t)*2.35)+.0006*K*t+v('bh')*(v('bh')>0?.0062:.0030)*K+v('ba')*(t-.42)*.0105*K,hw=(fem?.0026:.0040)*K*bt*(1-.62*ss(.42,1,t))*(.55+.45*ss(0,.16,t)),u=(R()*2-1);const x=e.c[0]+s*(xx-v('bs')*.0045*K),y=e.c[1]+arch+u*hw;
    // 根元側は上へ、外側ほど横へ寝る。上の毛は下へ、下の毛は上へ集まる
    const a=(.95-.85*ss(0,.40,t)-.45*ss(.45,1,t))-u*.45*ss(.1,.5,t)+(R()-.5)*.35,ln=(fem?.0054:.0066)*K*(.6+.6*R())*(1-.25*t);strand(x,y,[Math.cos(a)*s,Math.sin(a)],ln,w,.0007,0,[.55+.4*R(),.75+.4*R(),.8+.4*R()],-7);}});
 // まつ毛：目の見えている所のふちを探して、その上に生やす
 ec.forEach((e,si)=>{const s=si?-1:1,nx=fine?72:36,ny=fine?56:28,ww=.040*K,cs=ww/nx,x0=e.c[0]-ww/2,y0=e.c[1]-ny*cs/2,Z=new Float32Array(nx*ny).fill(-9),E=new Uint8Array(nx*ny);F.put(x0,y0,cs,nx,ny,Z,E);const up=[],lo=[];for(let i=0;i<nx;i++){let a=-1,c=-1;for(let j=1;j<ny-1;j++)if(E[j*nx+i]){if(c<0)c=j;a=j;}if(a>0){up.push([x0+i*cs,y0+(a+.5)*cs,Math.max(Z[Math.min(ny-1,a+2)*nx+i],Z[a*nx+i])]);lo.push([x0+i*cs,y0+(c-.5)*cs,Math.max(Z[Math.max(0,c-2)*nx+i],Z[c*nx+i])]);}}
  if(up.length<6)return;for(const A of[up,lo])for(let it=0;it<3;it++){const O=A.map(p=>p.slice());for(let i=1;i<A.length-1;i++)for(let c=1;c<3;c++)A[i][c]=(O[i-1][c]+2*O[i][c]+O[i+1][c])/4;}
  const xa=up[0][0],xb=up[up.length-1][0],lash=(A,n,ln,dir,w)=>{for(let i=0;i<n;i++){let t=(i+R()*.8)/n;const u=Math.min(A.length-1.01,t*(A.length-1)),k=Math.floor(u),g=u-k,p=[0,1,2].map(c=>A[k][c]*(1-g)+A[k+1][c]*g),o=s>0?t:1-t,fan=(o-.40)*1.25*s+(R()-.5)*.22,l=ln*(.55+.75*ss(0,.35,o)*(1-.35*ss(.82,1,o)))*(.8+.35*R());if(o<.08)continue;const C=[],Nn=[],m=fine?4:2;let c=[p[0],p[1]+dir*.0002*K,p[2]+.0003*K],a=dir>0?-.28:-.50;for(let j=0;j<=m;j++){C.push(c.slice());const d=[fan*.8,Math.sin(a)*1,Math.cos(a)],dl=Math.hypot(...d);Nn.push([0,Math.cos(a),-Math.sin(a)]);c=c.map((q2,e2)=>q2+d[e2]/dl*l/m);a+=dir>0?1.35/m:.35/m;}hmRibbon(G,C,Nn,w,(R()*900)|0,[.3,.3,1],hd,{tip:.10,kd:-8,tw:.2});}};
  lash(up,fine?(fem?110:80):(fem?34:26),(fem?.0092:.0066)*K,1,(fine?.00042:.0011)*K);lash(lo,fine?(fem?54:40):14,(fem?.0046:.0036)*K,-1,(fine?.00028:.0008)*K);
  // まぶたのふち：うすい影の線
  {const C=up.map(p=>[p[0],p[1]+.0001*K,p[2]+.00025*K]);hmRibbon(G,C,C.map(()=>[0,-.2,1]),(fem?.0013:.0009)*K,3,[.35,.35,1],hd,{tip:1,kd:-8});}});
 // ひげ：あごと口のまわりの皮ふから生やす（横やあごの下にも続く）
 const brd=L.sex?0:L.beard|0;if(brd){const T=q.XT||q.tri,NN=q.XN||q.N,ey=S.EL[1],met=y=>{const k=Math.min(7,Math.max(0,Math.floor(y)));return S.Y[k]+(y-k)*(S.Y[k+1]-S.Y[k]);},nX=X.length/3,mk=new Float32Array(nX),mu=new Float32Array(nX);
  for(let i=0;i<nX;i++){const y=H[i*4+1];if(y<5.9||H[i*4+3]>.03||H[i*4+3]<-1)continue;const x=Math.abs(H[i*4]),z=H[i*4+2],py=met(y),u=py-ey;mu[i]=ss(-.0715,-.067,u+x*.16)*(1-ss(-.054,-.049,u+x*.10))*(1-ss(.027,.035,x))*ss(.07,.085,z);
   const lipf=ss(1.0,1.14,Math.hypot(x/.0285,(u+.0735)/.0118)),tl=-.014-.042*ss(.060,.104,z),bl=-.084-.50*(z-.045),jaw=(1-ss(tl-.010,tl+.004,u))*ss(bl-.008,bl+.010,u)*ss(.050,.060,z);mk[i]=brd===2?mu[i]:Math.max(jaw*lipf,mu[i]);}
  const cum=[],tr=[];let sum=0;for(let k=0;k<T.length;k+=3){const a=T[k],e=T[k+1],c=T[k+2],m=(mk[a]+mk[e]+mk[c])/3;if(m<=.02)continue;const u=[0,1,2].map(i=>X[e*3+i]-X[a*3+i]),v=[0,1,2].map(i=>X[c*3+i]-X[a*3+i]);sum+=Math.hypot(...hvX(u,v))*m;cum.push(sum);tr.push(k);}
  const n=tr.length?(brd===2?(fine?1500:260):(fine?6500:900)):0,w=(fine?.00070:.0024)*K,kk=fine?4:2;for(let i=0;i<n;i++){const t0=R()*sum;let lo=0,hi=cum.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cum[m]<t0)lo=m+1;else hi=m;}const k=tr[lo];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v;}const I=[T[k],T[k+1],T[k+2]],W=[1-u-v,u,v],mix=(A,st,c)=>A[I[0]*st+c]*W[0]+A[I[1]*st+c]*W[1]+A[I[2]*st+c]*W[2],p=[0,1,2].map(c=>mix(X,3,c)),nn=hvN([0,1,2].map(c=>mix(NN,3,c))),m1=mix(mu,1,0)>.4,dy=(p[1]-eyY)/K,ax=Math.abs(p[0])/K,ch=ss(-.080,-.108,dy)*(1-ss(.030,.060,ax));
   let d=m1?[Math.sign(p[0]||1)*(.30+ax*22),-.55,.12]:[p[0]/K*3+(R()-.5)*.25,-1,.35+(R()-.5)*.2];const dk=hvD(d,nn);d=hvN(d.map((a,c)=>a-nn[c]*Math.min(dk,dk*.9)+nn[c]*.20));const ln=(m1?.0088:.0078+.0125*ch)*K*(.6+.6*R()),C=[],Nn=[];let c=p.map((a,e)=>a-nn[e]*.0005);for(let j=0;j<=kk;j++){C.push(c.slice());Nn.push(nn);c=c.map((a,e)=>a+d[e]*ln/kk);d=hvN([d[0]*(1-.12*ch),d[1]-.16,d[2]]);}
   hmRibbon(G,C,Nn,w*(.8+.5*R()),(R()*900)|0,[.5+.3*R(),.8+.35*R(),.75+.5*R()],hd,{tip:.15,kd:-7,tw:(R()-.5)*.8});}}}
