'use strict';
/* ==== 乗組員の服（js/human.js の hmMake から呼ぶ） ====
   2026-12-22 作者の指示「全体について、プロでも納得の出来になるまで」。体に色を塗るのをやめ、体の面から布を切り出して、
   体の上に重ねて着せる。布には厚みがあり、すそ・袖口・そでぐりは、体の網の目ではなく決めた線でまっすぐ切れる。
   布の種類の番号（色は js/human-gl.js の humWear）：1 ズボン・2 上着・3 ベストの下のシャツ・4 靴の筒・5 手袋 */
/* 1枚の布の形：f＝布の中なら＋（m）、d＝体からの浮き、w＝体の起伏をならす強さ、hang＝胸や尻から布が垂れる傾き（0＝体に沿う） */
function hmLayer(q,o){const {P,nv,h,nrm,Nb,lod,kS,b}=q,X=P.slice(0,nv*3),ss=hmSS,{f,d,w}=o;for(const u of o.under||[])for(let i=0;i<nv;i++)if(u.f[i]>-.02)for(let c=0;c<3;c++)X[i*3+c]=u.X[i*3+c];/* 下に着た布の上から重ねる（別々に作ると、下の布が突き抜けてギザギザに見える） */
 if(o.hang){/* 高さと向きごとに、上と下から布を張る */const K=lod?22:40,M=lod?24:40,y0=o.hy[0],y1=o.hy[1],dy=(y1-y0)/(K-1),ys=[...Array(K)].map((_,i)=>y0+dy*i),cx=[0,b.J(P,'spine03')[2]+.02*kS],R=hmRad({V:X,nv,h},ys,M,cx,i=>f[i]>-.12&&h[i*4+3]<.02),R0=R.map(r=>r.slice()),g=o.hang;
  for(let i=K-2;i>=0;i--)for(let j=0;j<M;j++)R[i][j]=Math.max(R[i][j],R[i+1][j]-dy*g);for(let i=1;i<K;i++)for(let j=0;j<M;j++)R[i][j]=Math.max(R[i][j],R[i-1][j]-dy*g*1.5);
  for(let it=0;it<2;it++)for(const r of R){const c=r.slice();for(let j=M/2-5;j<=M/2+5;j++)for(const e of[1,2,3])r[j]=Math.max(r[j],(c[j-e]+c[j+e])/2);}/* 背すじのくぼみには布を渡す（くぼみに影が落ちて、しみに見えないように） */
  for(let it=0;it<3;it++){const C=R.map(r=>r.slice());for(let i=0;i<K;i++)for(let j=0;j<M;j++){const a=C[Math.max(0,i-1)],c=C[Math.min(K-1,i+1)],e=C[i];R[i][j]=(e[j]*2+a[j]+c[j]+e[(j+1)%M]+e[(j+M-1)%M])/6;}}
  for(let i=0;i<nv;i++){const y=X[i*3+1];if(f[i]<-.12||h[i*4+3]>.02||h[i*4+3]<-1||y<y0||y>y1)continue;const x=X[i*3]-cx[0],z=X[i*3+2]-cx[1],r=Math.hypot(x,z)||1e-4,v=Math.min(K-1.001,(y-y0)/dy),a=v|0,t=v-a,u=((Math.atan2(x,z)/(Math.PI*2)*M)%M+M)%M,j=u|0,k=u-j,at=(Q,e)=>Q[e][j%M]*(1-k)+Q[e][(j+1)%M]*k,g0=at(R0,a)*(1-t)+at(R0,a+1)*t,g1=at(R,a)*(1-t)+at(R,a+1)*t,e=Math.max(0,g1-Math.max(g0,r))*ss(y1,y1-.05*kS,y);X[i*3]+=x/r*e;X[i*3+2]+=z/r*e;}}
 for(let it=0;it<(lod?4:12);it++){const Q=X.slice(),N=nrm(X);for(let i=0;i<nv;i++)if(w[i]>0){const a=Nb[i];if(!a.length)continue;let e=0;for(let c=0;c<3;c++){let m=0;for(const j of a)m+=Q[j*3+c];e+=(m/a.length-Q[i*3+c])*N[i*3+c];}e*=w[i]*(it&1?(e>0?-.12:-.42):.66);for(let c=0;c<3;c++)X[i*3+c]+=N[i*3+c]*e;}}
 {const N=nrm(X);for(let i=0;i<nv;i++)if(d[i])for(let c=0;c<3;c++)X[i*3+c]+=N[i*3+c]*d[i];}
 for(const u of o.under||[]){/* それでも下の布より内側に来た点は、下の布の外へ出す */const g=o.gap||.004;for(let i=0;i<nv;i++)if(u.f[i]>-.02&&f[i]>-.12){let e=0;for(let c=0;c<3;c++)e+=(X[i*3+c]-u.X[i*3+c])*u.N[i*3+c];if(e<g)for(let c=0;c<3;c++)X[i*3+c]+=u.N[i*3+c]*(g-e);}}return{X,f,N:nrm(X)};}
/* 布の骨の重み。上着のすそは、もも の動きをなめらかに受けて、線がギザギザにならないようにする（lay.lg＝左右のももの割合） */
function hmWt4(q,lay,i){const {b}=q,m=new Map(),g=lay.lg,a=g?g[0][i]:0,c=g?g[1][i]:0;let o=0;for(let k=0;k<4;k++){const w=b.ww[i*4+k]/255,e=b.wi[i*4+k];if(!w||g&&q.isLg[e])continue;m.set(e,(m.get(e)||0)+w);o+=w;}if(g){if(!o){m.set(b.bi.root,1);o=1;}for(const [e,w] of m)m.set(e,w/o*(1-a-c));if(a>.004)m.set(b.bi['upperleg01.L'],a);if(c>.004)m.set(b.bi['upperleg01.R'],c);}return m;}
function hmLegW(q,lay){const {b,nv,Nb,lod}=q;if(!q.isLg)q.isLg=b.bones.map(z=>/^(upperleg|lowerleg|foot|toe)/.test(z[0]));lay.lg=['L','R'].map(e=>{let A=new Float32Array(nv);for(let i=0;i<nv;i++)for(let k=0;k<4;k++){const z=b.wi[i*4+k];if(q.isLg[z]&&b.bones[z][0].endsWith(e))A[i]+=b.ww[i*4+k]/255;}for(let it=0;it<(lod?8:26);it++){const B=A.slice();for(let i=0;i<nv;i++){const a=Nb[i];if(!a.length||lay.f[i]<-.25)continue;let s=0;for(const j of a)s+=B[j];A[i]=(B[i]+s/a.length)/2;}}return A.map(v=>v*.85);});}
/* 布を f＝0 の線で切って、厚みを付けて G に入れる。th＝厚み */
function hmShell(G,q,lay,code,th){const {tri,h:h0,b,ang,P}=q,h=q.hw,My2=y=>{const k=Math.max(0,Math.min(7,y|0));return q.S.Y[k]+(y-k)*(q.S.Y[k+1]-q.S.Y[k]);},{X,f,N}=lay,b0=G.v.length/3,mp=new Map(),edge=[],T=[];let n=0;
 const put=(p,nr,hh,W,uv,B)=>{G.v.push(...p);G.n.push(...nr);G.c.push(code/20,0,(B?2:0)+My2(hh[1])/2.2);G.h.push(...hh);G.em.push(0);while(G.uv.length<(G.v.length/3-1)*2)G.uv.push(0,0);G.uv.push(...uv);let r=255;const Z=[...W].sort((a,c)=>c[1]-a[1]).slice(0,4),s=Z.reduce((t,z)=>t+z[1],0)||1;for(let k=0;k<4;k++){const z=Z[k],w=z?(k===Math.min(3,Z.length-1)?r:Math.min(r,Math.round(z[1]/s*255))):0;r-=w;G.bi.push(z?z[0]:0);G.bw.push(w);}return b0+n++;};
 const wt=i=>hmWt4(q,lay,i);
 const vt=p=>{let v=mp.get(p.k);if(v)return v;const l=(A,m)=>[...Array(m)].map((_,c)=>p.w.reduce((t,[i,w])=>t+A[i*m+c]*w,0)),W=new Map();for(const [i,w] of p.w)for(const [e,z] of wt(i))W.set(e,(W.get(e)||0)+z*w);let u=0,y=0;for(const [i,w] of p.w){const a=ang(i);u+=a[0]*w;y+=a[1]*w;}const nr=hvN(l(N,3)),q0=l(X,3),hh=l(h,4);v=[put(q0,nr,hh,W,[u,y],0),-1];if(p.r)v[1]=put(q0.map((x,c)=>x-nr[c]*th),nr.map(x=>-x),hh,W,[u,y],1);mp.set(p.k,v);return v;};
 /* 三角ごとに、線の内側だけを残す。線が2本（帯の上と下）あるときは順に切る */
 const FS=lay.f2?[f,lay.f2]:[f];for(let k=0;k<tri.length;k+=3){const a=[tri[k],tri[k+1],tri[k+2]];let Q=a.map((i,r)=>({k:'v'+i,w:[[i,1]],e:[i,a[(r+1)%3]]}));
  FS.forEach((g,gi)=>{if(!Q.length)return;const val=p=>p.w.reduce((t,[i,w])=>t+g[i]*w,0),V=Q.map(val);if(V.every(v=>v>0))return;if(V.every(v=>v<=0)){Q=[];return;}const R=[];Q.forEach((p,r)=>{const o=Q[(r+1)%Q.length],v0=V[r],v1=V[(r+1)%Q.length];if(v0>0)R.push(p);if((v0>0)!==(v1>0)){let c;if(p.e){let [i,j]=p.e;if(i>j)[i,j]=[j,i];const t=g[i]/(g[i]-g[j]);c={k:'c'+gi+'_'+i+'_'+j,w:[[i,1-t],[j,t]],r:1};}else{const t=v0/(v0-v1),m=new Map();for(const [i,w] of p.w)m.set(i,(m.get(i)||0)+w*(1-t));for(const [i,w] of o.w)m.set(i,(m.get(i)||0)+w*t);c={k:'t'+gi+'_'+k+'_'+r,w:[...m],r:1};}c.e=v0>0?null:p.e;R.push(c);}});Q=R;});
  if(Q.length<3)continue;const I=Q.map(vt);for(let r=1;r+1<Q.length;r++)T.push(I[0][0],I[r][0],I[r+1][0]);Q.forEach((p,r)=>{const o=(r+1)%Q.length;if(!p.e&&p.r&&Q[o].r)edge.push([I[r],I[o]]);});}
 for(const [u,v] of edge)T.push(u[0],u[1],v[1],u[0],v[1],v[0]);for(const t of T)G.t.push(t);return n;}
/* 布の上に縫い付ける物（ポケット・前立て・当て布）：向き dir から見た面に当てて、t だけ浮かせる。
   c＝中心、U・W＝横と縦の向き（縁までの長さ込み）、col＝色 */
function hmPatch(G,q,lay,c,dir,U,W,t,col,o){o=o||{};const {tri,b,lod}=q,{X,N}=lay,lu=Math.hypot(...U),lw=Math.hypot(...W),u=hvN(U),w=hvN(W),C=[],eps=.03;
 for(let k=0;k<tri.length;k+=3){const a=[tri[k],tri[k+1],tri[k+2]];if(lay.f[a[0]]<-.05)continue;const nr=[0,1,2].map(e=>N[a[0]*3+e]+N[a[1]*3+e]+N[a[2]*3+e]);if(hvD(nr,dir)<.15)continue;const s=a.map(i=>{const p=[X[i*3]-c[0],X[i*3+1]-c[1],X[i*3+2]-c[2]];return[hvD(p,u),hvD(p,w),hvD(p,dir)];});if(Math.min(s[0][0],s[1][0],s[2][0])>lu+eps||Math.max(s[0][0],s[1][0],s[2][0])<-lu-eps||Math.min(s[0][1],s[1][1],s[2][1])>lw+eps||Math.max(s[0][1],s[1][1],s[2][1])<-lw-eps||Math.max(s[0][2],s[1][2],s[2][2])<-(o.dep||.12))continue;C.push([a,s]);}
 const hit=(x,y)=>{let B=null;for(const [a,s] of C){const [p,e,r]=s,d=(e[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(e[1]-p[1]);if(Math.abs(d)<1e-12)continue;const l1=((x-p[0])*(r[1]-p[1])-(r[0]-p[0])*(y-p[1]))/d,l2=((e[0]-p[0])*(y-p[1])-(x-p[0])*(e[1]-p[1]))/d;if(l1<-1e-4||l2<-1e-4||l1+l2>1.0001)continue;const z=p[2]*(1-l1-l2)+e[2]*l1+r[2]*l2;if(!B||z>B.z)B={z,a,l:[1-l1-l2,l1,l2]};}return B;};
 const nu=o.nu||(lod?2:q.fine?5:3),nw=o.nw||(lod?2:q.fine?5:3),xs=[-1,-1,...[...Array(nu-1)].map((_,i)=>-1+2*(i+1)/nu),1,1],ys=[-1,-1,...[...Array(nw-1)].map((_,i)=>-1+2*(i+1)/nw),1,1],R=xs.length,V=[],T=[],BW=[];let last=null;
 for(let j=0;j<ys.length;j++)for(let i=0;i<R;i++){let a=xs[i]*lu,e=ys[j]*lw;const cr=o.r||.006;if(Math.abs(xs[i])===1&&Math.abs(ys[j])===1){a-=Math.sign(a)*cr*.3;e-=Math.sign(e)*cr*.3;}if(o.sh){const z=o.sh(a/lu,e/lw);a=z[0]*lu;e=z[1]*lw;}const B=hit(a,e)||last;if(!B)return null;last=B;const ed=i===0||j===0||i===R-1||j===ys.length-1,nr=hvN([0,1,2].map(k=>B.a.reduce((s,v,m)=>s+N[v*3+k]*B.l[m],0))),z=B.z,hh=ed?-.004:t*(o.puff?1+o.puff*(1-xs[i]**2)*(1-ys[j]**2):1);V.push([0,1,2].map(k=>c[k]+u[k]*a+w[k]*e+dir[k]*z+nr[k]*hh));const m=new Map();B.a.forEach((v,k)=>{for(const [e,w] of hmWt4(q,lay,v)){const y=w*B.l[k];if(y>.002)m.set(e,(m.get(e)||0)+y);}});const L=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),s=L.reduce((x,y)=>x+y[1],0);BW.push(L.map(y=>[y[0],y[1]/s]));}
 const s0=hvD(hvX(u,w),dir)>0;for(let j=0;j+1<ys.length;j++)for(let i=0;i+1<R;i++){const a=j*R+i,e=a+1,d=a+R,g=d+1;T.push(...(s0?[[a,e,g],[a,g,d]]:[[a,g,e],[a,d,g]]));}
 hmSolid(G,V,T,col,i=>BW[i]);return V;}
/* 平らに塗る物（服の色と同じ陰の付け方。印は −4.5） */
function hmSolid(G,V,T,col,bone){const a=G.v.length/3;hmAdd(G,V,T,col,bone);hmSolidF(G,a);}
function hmSolidF(G,a){for(let i=a;i<G.v.length/3;i++)G.h[i*4+3]=-4.5;while(G.uv.length<G.v.length/3*2)G.uv.push(0);}
const hmTint=(h,k)=>{const c=hx(h),l=c[0]*.3+c[1]*.59+c[2]*.11,g=c.map(v=>(v*.80+l*.20)*.86*(k||1));return'#'+g.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');};
function hmWear(G,q){const {b,L,P,h,nv,kS,lod,S,met,boot,ts}=q,My=S.Y,ss=hmSS,fem=!!L.sex,J=k=>b.J(P,k),wt=(L.wt|0)/100,FL=k=>new Float32Array(nv).fill(k||0);
 const AX=['L','R'].map(e=>{const s=J('upperarm01.'+e),l=J('lowerarm01.'+e),w=J('wrist.'+e),d1=hvN(l.map((v,k)=>v-s[k])),d2=hvN(w.map((v,k)=>v-l[k]));return{s,l,w,d1,d2,l1:Math.hypot(...l.map((v,k)=>v-s[k])),l2:Math.hypot(...w.map((v,k)=>v-l[k]))};});
 // 腕の軸に沿った長さで切る：u＝肩（0）→ひじ（1）→手首（2）。体の側の点は切らない
 const armF=(i,u,rr)=>{const s=h[i*4+3],x=P[i*3],a=AX[x>0?0:1],lo=u>1;if(s>.35&&(lo?s<.9:s>1.1))return(u-s)*.27;const o=lo?a.l:a.s,d=lo?a.d2:a.d1,p=[x-o[0],P[i*3+1]-o[1],P[i*3+2]-o[2]],t=hvD(p,d),r=Math.hypot(...p.map((v,k)=>v-d[k]*t)),c=(u-(lo?1:0))*(lo?a.l2:a.l1)-t;return s>.35?c:Math.max(c,lo?1:r-((rr||.088)+.03*Math.max(0,wt))*kS);};
 const nl=i=>{const x=Math.abs(h[i*4]),z=h[i*4+2];return My[6]-.004-.52*Math.max(z+.02,0)+6*x*x-met(h[i*4+1]);},eye=i=>h[i*4+3]<-1,arm=i=>h[i*4+3]>.03,PY=(i,y,X)=>(X||P)[i*3+1]-q.yA(met(y));q.nl=nl;/* 高さの目盛りを、体の高さからまっすぐに付け直す（縫い目やしわの線が波打たないように） */q.hw=h.slice();{const Yb=[...Array(9)].map((_,i)=>q.yA(My[i]));for(let i=0;i<nv;i++)if(!arm(i)&&h[i*4+3]>-1&&h[i*4+1]<8){let k=0;while(k<7&&P[i*3+1]>Yb[k+1])k++;q.hw[i*4+1]=Math.min(7.99,k+(P[i*3+1]-Yb[k])/(Yb[k+1]-Yb[k]));}}/* すそは高さ（m）でまっすぐ切る */
 const hem=[3.02,3.62,3.22,3.10,3.30][ts],bt=[1.42,1.80,1.12][boot],sl=ts===3?.60:1.93,yA=q.yA,lays=[];
 const mk=(fn,dn,wn,o)=>{const f=FL(-1),d=FL(),w=FL();for(let i=0;i<nv;i++){if(eye(i))continue;f[i]=fn(i);if(f[i]>-.12){/* 切る線の外側の点も同じだけ浮かせる（浮かせないと、すそが下の布にもぐってギザギザになる） */d[i]=dn(i)*(.6+.4*kS);w[i]=wn(i);}}const l=hmLayer(q,Object.assign({f,d,w},o||{}));for(let i=0;i<nv;i++)if(f[i]>-.3)f[i]=fn(i,l.X);/* 切る高さは、着たあとの布の高さで決め直す（すそが水平になる） */lays.push(l);return l;};
 // ズボン
 const PT=mk((i,X)=>arm(i)?-1:Math.min(PY(i,bt-.10,X),-PY(i,3.98,X)),i=>{const y=h[i*4+1];return(.009+.010*ss(2.5,3,y)*(1-ss(3.2,3.7,y))+.008*ss(2.4,1.75,y)*(1-ss(2.2,2.7,y))+[.013,0,.012][boot]*Math.exp(-(((y-(bt+.18))/.14)**2)))*(boot===0?.25+.75*ss(bt-.02,bt+.12,y):1)/* 編み上げ靴では、すそを靴の口に入れて上をふくらませる */;},i=>.95,{hang:.62,hy:[yA(met(2.75)),yA(met(4.0))]});
 // 靴の筒・手袋
 const BT=mk((i,X)=>arm(i)?-1:Math.min(-PY(i,boot===2?1.34:bt,X),(h[i*4+1]-.62)*.09),i=>[.013,.017,.003][boot]/* 運動靴はくつ下（肌がのぞかないように） */,i=>.6,boot===1?{under:[PT],gap:.007}:{});/* ゴム長はズボンの上からはく */
 // 上の服
 const topF=(u,hm)=>(i,X)=>Math.min(arm(i)?1:PY(i,hm,X),arm(i)?1:nl(i),armF(i,u)),D0=[.017,.015,.008,.012,.019][ts];
 const TP=mk(topF(sl,hem),i=>{const s=h[i*4+3],y=h[i*4+1];if(s>.03)return ts===3?.011:(.0095+[.005,.003,.001,0,.006][ts]*(1-ss(.9,1.5,s))+.0045*Math.exp(-(((s-1.0)/.28)**2))+.006*Math.exp(-(((s-1.62)/.15)**2)))*(fem?.80:1);return D0+(ts===1?.003:.006)*ss(4.6,3.5,y);},i=>{const s=h[i*4+3];return s>.03?.6*(1-ss(1.65,1.95,s)):.85;},{under:ts===1?[]:[PT],hang:[.24,.34,.4,.42,.24][ts],hy:[yA(met(3.0)),yA(met(5.05))]});
 const GV=L.glove?mk(i=>arm(i)?-armF(i,1.80):-1,i=>h[i*4+3]<2.02?.0125:.0032,i=>h[i*4+3]<2?.5:0,{under:[TP],gap:.008}):null;/* 手袋の口は袖口の外へ出す（同じ太さだと、布どうしが食い込んでギザギザになる） */
 // ベスト：下のシャツの上に重ねる
 let VS=null;if(ts===2){VS=mk((i,X)=>Math.min(arm(i)?1:PY(i,3.12,X),arm(i)?1:nl(i)-.004,armF(i,-.13,.070)),i=>.015-.007*ss(.05,0,armF(i,-.13,.070)),i=>.85,{under:[TP],hang:.22,hy:[yA(met(3.0)),yA(met(5.05))]});}
 for(const l of[TP,VS])if(l&&!(ts===1))hmLegW(q,l);const OUT=VS||TP;q.OUT=OUT;q.V=new Float32Array(nv*3);for(let i=0;i<nv;i++){let s=P;for(const l of[BT,PT,TP,GV,VS])if(l&&l.f[i]>0)s=l.X;for(let c=0;c<3;c++)q.V[i*3+c]=s[i*3+c];}
 // 布の下にすっかり隠れる肌は描かない
 q.hid=i=>{for(const l of lays)if(l.f[i]>.016)return true;return false;};
 const c1=ts===1,top=LOOKOPT.top[L.top];
 q.wear=()=>{hmShell(G,q,PT,c1?2:1,.010);if(BT)hmShell(G,q,BT,4,.006);if(GV)hmShell(G,q,GV,5,.006);hmShell(G,q,TP,ts===2?3:2,.011);if(VS)hmShell(G,q,VS,2,.014);
  const k=kS,F=[0,0,1],RD=(a,e)=>{const m=Math.max(Math.abs(a),Math.abs(e)),l=Math.hypot(a,e)||1;return[a/l*m,e/l*m];},tc=hmTint(top),dk=hmTint(top,.74),lt=hmTint(mixHex(top,'#ffffff',.35)),mt='#8f9298',pc=c1?tc:hmTint(LOOKOPT.pants[L.pants]),pd=c1?dk:shadeHex(pc,.80),Y=y=>yA(met(y)),zf=.30,pkt=(l,x,y,w,hh,o)=>{o=o||{};const D=o.d||F,U=o.U||[w*k,0,0],c=[x*k,y,o.z!=null?o.z:0];hmPatch(G,q,l,c,D,U,[0,hh*k,0],.0045,o.c||tc,{puff:.9,dep:o.dep});if(o.flap!==0)hmPatch(G,q,l,[c[0],y+hh*k*.72,c[2]],D,U.map(v=>v*1.07),[0,hh*k*.30,0],.0095,o.fc||dk,{nw:2,dep:o.dep,sh:(a,e)=>[a,e<0?e*(1-.28*Math.abs(a)):e]});if(o.btn)hmPatch(G,q,l,[c[0],y+hh*k*.56,c[2]],D,U.map(v=>v/Math.hypot(...U)*.0050*k),[0,.0050*k,0],.0125,mt,{nu:2,nw:2,dep:o.dep,r:.0001,sh:RD});};
  /* ボタンは丸く（四角の網のふちを円に寄せる） */const Yh=Y(hem),Yn=J('neck01')[1]-.045*k;
  if(ts!==3){/* 前立て */const y0=c1?Y(3.15):Yh+.004*k,y1=Yn,w=ts===0||ts===4?.021:.012,cy=(y0+y1)/2;hmPatch(G,q,OUT,[0,cy,0],F,[w*k,0,0],[0,(y1-y0)/2,0],.0055,ts===0||ts===4?tc:dk,{nu:2,nw:lod?6:16});
   if(ts===0||ts===4)for(let i=ts===4?2:0/* コートは帯より下のボタンを付けない（すその合わせ目からのぞくため） */;i<5;i++)hmPatch(G,q,OUT,[0,y0+(y1-y0)*(.08+.21*i),0],F,[.0062*k,0,0],[0,.0062*k,0],.0085,mt,{nu:2,nw:2,r:.0001,sh:RD});
   else{hmPatch(G,q,OUT,[0,cy,0],F,[.0036*k,0,0],[0,(y1-y0)/2,0],.0080,mt,{nu:2,nw:lod?6:16});hmPatch(G,q,OUT,[0,y1-.030*k,0],F,[.0045*k,0,0],[0,.014*k,0],.0125,mt,{nu:2,nw:2});}}
  if(ts===0||ts===4){for(const s of[-1,1])pkt(TP,s*.082,Y(4.60),.038,.044,{btn:1});if(ts===0)for(const s of[-1,1])pkt(TP,s*.094,Y(3.52),.046,.048,{btn:1});}
  if(c1){pkt(TP,-.080,Y(4.62),.036,.042,{btn:1});hmPatch(G,q,TP,[.080*k,Y(4.70),0],F,[.034*k,0,0],[0,.013*k,0],.0045,lt,{nw:2});}
  if(ts===2){for(const s of[-1,1]){pkt(VS,s*.082,Y(4.62),.038,.040,{btn:1});pkt(VS,s*.088,Y(3.82),.046,.052,{btn:1});}}
  if(ts===3){hmPatch(G,q,TP,[-.058*k,Y(4.72),0],F,[.030*k,0,0],[0,.032*k,0],.0030,tc,{});}
  // すその帯・袖口の帯
  const band=(l,f0,w,th,code)=>{const f=FL(-1);for(let i=0;i<nv;i++)f[i]=f0(i);const X=l.X.slice();for(let i=0;i<nv;i++)if(f[i]>-.12)for(let c=0;c<3;c++)X[i*3+c]+=l.N[i*3+c]*th;hmShell(G,q,{X,f:l.f,f2:f,N:l.N,lg:l.lg},code,th+.012);};
  const tcode=ts===2?3:2;if(BT&&boot===1)band(BT,i=>arm(i)?-1:PY(i,bt-.075,BT.X),0,.0055,4);/* ゴム長の口の縁 */if(ts===0||ts===2)band(OUT,i=>arm(i)?-1:-PY(i,ts===2?3.24:3.20,OUT.X),0,.0045,6);if(ts!==3)band(TP,i=>arm(i)?-armF(i,1.76):-1,0,.004,ts===2?8:6);if(ts===3)band(TP,i=>arm(i)?-armF(i,.55):-1,0,.0022,6);
  // ひじの当て布
  if(ts!==3&&ts!==2)for(const [e,a] of[['L',AX[0]],['R',AX[1]]]){const m=e==='L'?1:-1,d=hvN([m*.30,.30,-.9]),ax=hvN(a.d1.map((v,i)=>v+a.d2[i])),w=hvN(ax.map((v,i)=>v-d[i]*hvD(ax,d))),u=hvX(w,d);hmPatch(G,q,TP,a.l,d,u.map(v=>v*.026*k),w.map(v=>v*.050*k),.0035,dk,{});}
  // ズボン：ひざの当て布と、ももの横のポケット
  for(const e of['L','R']){const m=e==='L'?1:-1,kn=J('lowerleg01.'+e),hp=J('upperleg01.'+e),mid=hp.map((v,i)=>v*.42+kn[i]*.58);{const an=J('foot.'+e),ld=hvN(hp.map((v,i)=>v-an[i])),fd=hvN(F.map((v,i)=>v-ld[i]*ld[2]));hmPatch(G,q,PT,[kn[0],kn[1]+.012*k,kn[2]],fd,hvX(ld,fd).map(v=>v*.034*k),ld.map(v=>v*.066*k),.0045,pd,{nw:lod?3:7});}
   const d=hvN([m,0,.25]);pkt(PT,mid[0]/k,mid[1],.05,.062,{d,U:hvN(hvX([0,1,0],d)).map(v=>v*.048*k),c:pc,fc:pd,z:mid[2],btn:1});}
 };
 return q;}
/* しわの絵：左から 袖・脚・胴、下の段が前、上の段が後ろ。場所は欄ごとの 0〜1（横は内側→外側、胴は右→左。縦は下が先）。
   st＝太い元 a から細い先 b へ、c を通って曲がるしわ。w＝太さ（m に近い目盛り）。線は上のふちに付く */
function hmFoldTex(){const S=1024,cv=document.createElement('canvas');cv.width=2*S;cv.height=S;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2*S,S);const rr=rng(71);g.globalCompositeOperation='lighten';
 const cell=(x0,y0,w,h,L)=>{cel1(x0,y0,w,h,L);/* 2組目：位置・長さ・太さをずらし、いくつか抜く */cel1(x0+S,y0,w,h,L.filter((_,i)=>i%4!==1).map(q=>{const r=q.slice(),j=(rr()-.5)*.13,e=.65+rr()*.75;for(const i of[1,3,5])r[i]+=j;r[3]+=(rr()-.5)*.05;r[4]=r[0]+(r[4]-r[0])*e;r[2]=r[0]+(r[2]-r[0])*e;r[6]*=.7+rr()*.55;return r;}));},cel1=(x0,y0,w,h,L)=>{g.save();g.beginPath();g.rect(x0+1,y0+1,w-2,h-2);g.clip();for(const [ax,ay,cx,cy,bx,by,wd,k] of L){const P=[],n=20;for(let i=0;i<=n;i++){const t=i/n,q=(a,c,b)=>a*(1-t)**2+2*c*t*(1-t)+b*t*t;P.push([x0+q(ax,cx,bx)*w,y0+q(ay,cy,by)*h,wd*w*(1-t)**.8*Math.min(1,.35+t*5)]);}
   const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;let o=[-dy/l,dx/l];if(o[1]<0)o=[-o[0],-o[1]];return o;}),poly=(f0,f1,c)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>{const d=f0(p,i);g[i?'lineTo':'moveTo'](p[0]+N[i][0]*d,p[1]+N[i][1]*d);});for(let i=n;i>=0;i--){const d=f1(P[i],i);g.lineTo(P[i][0]+N[i][0]*d,P[i][1]+N[i][1]*d);}g.closePath();g.fill();};
   poly(p=>0,p=>-p[2],'#f00');if(k!==0)poly((p,i)=>1.1*Math.sin(Math.PI*Math.min(1,.12+i/n*.88))+.2,(p,i)=>-1.1*Math.sin(Math.PI*Math.min(1,.12+i/n*.88))-.2,'#0f0');}g.restore();};
 // 縦は s・yn の目盛り。袖 0〜2、脚 1〜3
 const Y=(L,a,b)=>L.map(q=>{const r=q.slice();for(const i of[1,3,5])r[i]=(r[i]-a)/(b-a);return r;});
 cell(0,0,256,512,Y([[.06,.16,.30,.22,.52,.36,.13],[.02,.92,.30,.98,.66,.84,.15],[.04,1.06,.35,1.13,.78,1.10,.14],[0,1.24,.22,1.30,.46,1.27,.10],[.98,.80,.80,.86,.62,.80,.08],[.98,1.52,.66,1.60,.34,1.58,.12],[.02,1.64,.30,1.71,.60,1.68,.12],[.98,1.36,.82,1.42,.62,1.40,.07],[0,.40,.14,.50,.22,.64,.08,0]],0,2));
 cell(0,512,256,512,Y([[.04,.20,.26,.28,.44,.44,.13],[.98,.80,.76,.78,.56,.70,.10],[.03,1.20,.26,1.26,.50,1.24,.11],[.98,1.46,.72,1.54,.42,1.52,.12],[.02,1.58,.32,1.66,.62,1.64,.12],[.97,1.70,.80,1.74,.62,1.72,.07]],0,2));
 cell(256,0,256,512,Y([[.02,2.86,.26,2.72,.50,2.70,.12],[.02,2.62,.22,2.54,.40,2.55,.09],[.98,2.22,.74,2.20,.60,2.13,.08],[.03,1.72,.36,1.64,.70,1.66,.13],[.98,1.60,.66,1.50,.34,1.53,.13],[.02,1.52,.26,1.46,.50,1.47,.10],[.98,1.42,.74,1.36,.50,1.38,.09],[.02,2.10,.10,2.02,.16,1.92,.08,0]],1,3));
 cell(256,512,256,512,Y([[.03,2.84,.30,2.66,.62,2.68,.13],[.03,2.04,.40,1.96,.86,2.06,.14],[.97,1.94,.60,1.88,.20,1.93,.12],[.05,2.14,.30,2.20,.56,2.22,.08],[.02,1.64,.40,1.56,.76,1.60,.13],[.98,1.50,.60,1.42,.26,1.46,.13],[.02,1.38,.24,1.34,.44,1.36,.08]],1,3));
 // 胴：横 −0.2〜0.2m。左右で少し変えて、手で描いたようにする
 const both=(L,L2)=>L.concat(L.map((q,i)=>{const r=q.slice(),j=(L2||[])[i]||0;for(const k of[0,2,4])r[k]=1-r[k];for(const k of[1,3,5])r[k]+=j;return r;}));
 cell(512,0,512,512,both([[.86,.77,.76,.74,.68,.66,.040],[.90,.70,.82,.66,.76,.60,.030],[.84,.44,.72,.38,.60,.39,.042],[.86,.35,.74,.31,.62,.33,.034],[.82,.27,.72,.24,.63,.26,.026]],[.0,.012,-.014,.010,-.008]).concat([[.84,.56,.80,.50,.72,.46,.022,0]]));
 cell(512,512,512,512,both([[.88,.78,.76,.76,.67,.68,.042],[.86,.66,.78,.61,.70,.60,.026],[.52,.41,.62,.43,.76,.47,.040],[.86,.38,.74,.33,.60,.34,.038],[.80,.27,.72,.25,.62,.27,.024]],[.0,-.012,.010,-.012,.010]));
 return cv;}
