'use strict';
/* ==== 人の体（乗組員） ====
   2026-12-20 作者の指示「今の人間の体の構築からやり直しましょう。可能な限りリアルに、前後左右斜め横から含め破綻のない人体の素体」
   「女性と男性それぞれの体系のメリハリ、150〜200cmの身長差と太やせをスライダーで」。箱を積んだ体（game.js の crewParts）と入れ替えた。
   形は img/human/body.bin（男女×太さ3×身長3の形・骨70本・重み）。色と服の模様は js/human-gl.js（シェーダー）。服・髪・靴・持ち物のふくらみと形はここで作る。
   体の中の場所：左が +x、上が +y、前が +z。ゲームでは前が +x。骨で動かす計算は画面の部品（GPU）でする */
const HMVER='20261220a';
const HM={st:0,S:{},P:new Map()};
const hmSS=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
/* ---- 体の形 ---- */
class HmBody{
 constructor(m,buf){Object.assign(this,m);const M=this.M=m.n+m.nb*2;let o=0;this.sh={};for(const k of m.shapes){this.sh[k]=new Int16Array(buf,o,M*3);o+=M*6;}
  this.tA=new Uint16Array(buf,o,m.nt*3);o+=m.nt*6;this.tB=new Uint16Array(buf,o,m.ntB*3);o+=m.ntB*6;this.wi=new Uint8Array(buf,o,m.n*4);o+=m.n*4;this.ww=new Uint8Array(buf,o,m.n*4);o+=m.n*4;this.eye=new Uint8Array(buf,o,m.n);o+=m.n;this.arm=new Uint8Array(buf,o,m.n);
  this.bi={};m.bones.forEach((b,i)=>this.bi[b[0]]=i);this.ja=m.bones.map(b=>/^(upperarm|lowerarm|wrist|finger)/.test(b[0])?1:0);}
 // sex 'male'|'female'、cm 身長、w −1（やせ）〜＋1（太い）
 shape(sex,cm,w){const s=this.sh,S=1/this.S,M=this.M,a=Math.min(1,Math.abs(w)),e=w<0?'min':'max';const H=cm/100,mid=this.info[sex+'averagemid'],hi=H>mid?'max':'min',t=(H-mid)/(this.info[sex+'average'+hi]-mid);
  const A=s[`${sex}_average_mid`],B=s[`${sex}_${e}_mid`],C=s[`${sex}_average_${hi}`],D=s[`${sex}_${e}_${hi}`],P=new Float32Array(M*3),k0=(1-a)*(1-t)*S,k1=a*(1-t)*S,k2=(1-a)*t*S,k3=a*t*S;
  for(let i=0;i<P.length;i++)P[i]=A[i]*k0+B[i]*k1+C[i]*k2+D[i]*k3;
  let top=0;for(let i=0;i<this.n;i++)top=Math.max(top,P[i*3+1]);const G=(x,c,q)=>Math.exp(-(((x-c)/q)**2)),lean=1-.5*Math.max(0,w);
  for(let i=0;i<M;i++){const y=P[i*3+1]/top,x=P[i*3],r=i<this.n?this.arm[i]/255:this.ja[(i-this.n)%this.nb],sg=Math.sign(x);
   if(sex==='male'){const q=hmSS(.60,.76,y)*(1-hmSS(.83,.86,y));P[i*3]+=(x*q*.045-x*G(y,.60,.05)*.015)*(1-r)+r*sg*top*.0052;}
   else{P[i*3]+=x*(-.065*lean*G(y,.625,.045)+.035*G(y,.505,.05))*(1-r);P[i*3+2]-=(1-r)*Math.max(0,P[i*3+2])*.05*lean*G(y,.625,.045);}}
  let y0=1e9,y1=-1e9;for(let i=0;i<this.n;i++){const y=P[i*3+1];if(y<y0)y0=y;if(y>y1)y1=y;}const q=H/(y1-y0);for(let i=0;i<M;i++){P[i*3]*=q;P[i*3+1]=(P[i*3+1]-y0)*q;P[i*3+2]*=q;}return P;}
 J(P,b){const i=(this.n+this.bi[b])*3;return[P[i],P[i+1],P[i+2]];}
 // 骨ごとの動き（3×4を横に並べた数を out に）。rot＝hmPose の姿勢、mv＝全体の移動
 fk(P,rot,mv,out){const n=this.n,nb=this.nb,R=[],T=[],mul=(a,b)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o;};
  const E=a=>{const [x,y,z]=a.map(v=>v*Math.PI/180),cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);return[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx,cx*sz,cx*cz,-sx,-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx];};
  const AX=(a,g)=>{const t=g*Math.PI/180,c=Math.cos(t),s=Math.sin(t),k=1-c,[x,y,z]=a;return[c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k];};
  const AL=(a,d)=>{const c=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]],s=Math.hypot(...c),k=a[0]*d[0]+a[1]*d[1]+a[2]*d[2];return s<1e-6?[1,0,0,0,1,0,0,0,1]:AX(c.map(v=>v/s),Math.atan2(s,k)*180/Math.PI);};
  for(let b=0;b<nb;b++){const p=this.bones[b][1],h=(n+b)*3,hx=P[h],hy=P[h+1],hz=P[h+2];let r=rot[this.bones[b][0]];
   if(r&&r.to){const q=(n+this.bi[r.at])*3,v=[P[q]-hx,P[q+1]-hy,P[q+2]-hz],l=Math.hypot(...v),pr=R[p],d=v.map(c=>c/l),tl=Math.hypot(...r.to),to=r.to.map(c=>c/tl),pt=[0,1,2].map(i=>pr[i]*to[0]+pr[3+i]*to[1]+pr[6+i]*to[2]);r=mul(AX(pt,r.tw||0),AL(d,pt));}
   else if(r&&r.curl!=null){const k=r.m>0?'L':'R',w=(n+this.bi['wrist.'+k])*3,g=q=>[0,1,2].map(i=>P[(n+this.bi[q])*3+i]-P[w+i]),a=g('finger2-1.'+k),c=g('finger5-1.'+k),ax=a.map((v,i)=>c[i]-v),l=Math.hypot(...ax),c0=AX(ax.map(v=>v/l*r.m),r.curl);
     if(r.j===1&&!r.thumb&&r.i!==3){const D=q=>{const A=(n+this.bi[`finger${q}-1.${k}`])*3,B=(n+this.bi[`finger${q}-3.${k}`])*3,v=[0,1,2].map(i=>P[B+i]-P[A+i]),l=Math.hypot(...v);return v.map(x=>x/l);},u=D(r.i),w3=D(3),f=r.sp,t=u.map((x,i)=>x*(1-f)+w3[i]*f),tl=Math.hypot(...t);r=mul(c0,AL(u,t.map(x=>x/tl)));}else r=c0;}
   else if(r&&r.abs){const q=R[p];r=mul([q[0],q[3],q[6],q[1],q[4],q[7],q[2],q[5],q[8]],E(r.abs));}else r=r?E(r):[1,0,0,0,1,0,0,0,1];
   let x=hx,y=hy,z=hz;if(p>=0){const q=R[p],t=T[p];x=q[0]*hx+q[1]*hy+q[2]*hz+t[0];y=q[3]*hx+q[4]*hy+q[5]*hz+t[1];z=q[6]*hx+q[7]*hy+q[8]*hz+t[2];r=mul(q,r);}else if(mv){x+=mv[0];y+=mv[1];z+=mv[2];}
   R.push(r);T.push([x-r[0]*hx-r[1]*hy-r[2]*hz,y-r[3]*hx-r[4]*hy-r[5]*hz,z-r[6]*hx-r[7]*hy-r[8]*hz]);
   if(out){const o=b*12,t=T[b];out[o]=r[0];out[o+1]=r[1];out[o+2]=r[2];out[o+3]=t[0];out[o+4]=r[3];out[o+5]=r[4];out[o+6]=r[5];out[o+7]=t[1];out[o+8]=r[6];out[o+9]=r[7];out[o+10]=r[8];out[o+11]=t[2];}}
  return{R,T};}
 skin(F,V,bi,bw,L){const O=new Float32Array(L.length*3);L.forEach((i,j)=>{let x=0,y=0,z=0;for(let k=0;k<4;k++){const w=bw[i*4+k]/255;if(!w)continue;const q=F.R[bi[i*4+k]],t=F.T[bi[i*4+k]],X=V[i*3],Y=V[i*3+1],Z=V[i*3+2];x+=w*(q[0]*X+q[1]*Y+q[2]*Z+t[0]);y+=w*(q[3]*X+q[4]*Y+q[5]*Z+t[1]);z+=w*(q[6]*X+q[7]*Y+q[8]*Z+t[2]);}O[j*3]=x;O[j*3+1]=y;O[j*3+2]=z;});return O;}
}
const hmPt=(F,b,v)=>{const q=F.R[b],t=F.T[b];return[q[0]*v[0]+q[1]*v[1]+q[2]*v[2]+t[0],q[3]*v[0]+q[4]*v[1]+q[5]*v[2]+t[1],q[6]*v[0]+q[7]*v[1]+q[8]*v[2]+t[2]];};
/* ---- 姿勢。腕と脚は、ひじ・手首・ひざ・足首を向ける方向で決める ---- */
const hmLimb=(r,k,o)=>{const m=k==='L'?1:-1,f=v=>[v[0]*m,v[1],v[2]];if(o.ua)r['upperarm01.'+k]={to:f(o.ua),at:'lowerarm01.'+k,tw:(o.ut||0)*m};if(o.fa)r['lowerarm01.'+k]={to:f(o.fa),at:'wrist.'+k,tw:(o.ft||0)*m};
 if(o.wr)r['wrist.'+k]=[o.wr[0],o.wr[1]*m,o.wr[2]*m];if(o.sh)r['clavicle.'+k]=[0,0,o.sh*m];if(o.th)r['upperleg01.'+k]={to:f(o.th),at:'lowerleg01.'+k};if(o.sn)r['lowerleg01.'+k]={to:f(o.sn),at:'foot.'+k};if(o.fo!=null)r['foot.'+k]={abs:[o.fo,0,0]};
 if(o.cu)for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)if(i>1||j>1)r[`finger${i}-${j}.${k}`]={i,j,sp:.6,curl:o.cu*(i===1?.35:1+.12*(i-2)),m,thumb:i===1};};
// p＝{kind,ph,ab（腕を開く量）,th（前かがみ）,kl（脚をたたむ割合）,flat}
function hmPose(b,p){const r={},ab=p.ab||0,ph=p.ph||0,k=p.kind,LR=['L','R'],br=p.br||0;
 if(k==='walk'){const s=Math.sin(ph);for(const e of LR){const q=e==='L'?s:-s,c=e==='L'?Math.cos(ph):-Math.cos(ph),lift=Math.max(0,c),bk=.07+.25*Math.max(0,-q)+.62*lift;hmLimb(r,e,{sh:-3,cu:24,ua:[.12+ab*.55,-1,-.36*q],fa:[.04+ab*.75,-1,-.28*q+.34],th:[.02,-1,.36*q+.22*lift],sn:[0,-1,.36*q+.22*lift-bk],fo:q<0?22*-q*(1-lift)+8*lift:-12*q*lift});}r.spine03=[1.5,-5*s,0];r.neck01=[-7,3*s,0];r.head=[6,2*s,0];}
 else if(k==='climb'){const s=Math.sin(ph);for(const e of LR){const q=e==='L'?s:-s;hmLimb(r,e,{cu:52,sh:10,ua:[.22,.25+.45*q,.75],fa:[-.18,.8+.25*q,.45],th:[.12,-1,.62+.45*q],sn:[0,-1,-.5-.25*q],fo:0});}r.neck01=[-14,0,0];}
 else if(k==='work'){const s=Math.sin(ph*.7);for(const e of LR){const m=e==='L'?1:-1;hmLimb(r,e,{sh:-2,cu:30,ua:[.16+ab*.3,-1,.42+.06*s*m],fa:[-.16,-.12+.10*s*m,1],th:[.02,-1,.06],sn:[.012,-1,-.06],fo:0});}r.spine03=[5+1.2*s,0,0];r.neck01=[6,0,0];r.head=[8,0,0];}
 else if(k==='sit'){for(const e of LR)hmLimb(r,e,{sh:-2,cu:16,ua:[.14,-1,.26],fa:[-.10,-.40,1],th:[.12,p.ty==null?-.04:p.ty,1],sn:[.02,-1,p.sz||0],fo:0});r.neck01=[-4,0,0];r.head=[6,0,0];}
 else if(k==='lie'){for(const e of LR)hmLimb(r,e,{sh:-2,cu:20,ua:[.15+ab*.5,-1,.02],fa:[.0+ab*.6,-1,.16],th:[.04,-1,.02+(p.fold||0)],sn:[.02,-1,-(p.fold||0)]});}
 else{for(const e of LR)hmLimb(r,e,{sh:-3+br*.5,cu:16,ua:[.12+ab*.55,-1,-.06],fa:[.05+ab*.75,-1,.13],th:[0,-1,.055],sn:[.012,-1,-.055],fo:0});if(!p.flat){r.neck01=[-7,0,0];r.head=[6,p.hy||0,0];}if(br)r.spine02=[-br*.7,0,0];}
 if(p.th){const a=p.th;r.spine05=[a*.45,0,0];r.spine03=[a*.3,0,0];r.spine01=[a*.25,0,0];r.neck01=[-a*.3-7,0,0];r.head=[-a*.35+6,0,0];}
 if(p.kl&&p.kl<.99&&k!=='sit'){const c=Math.acos(Math.max(.3,p.kl)),s=Math.sin(ph)*(k==='walk'?.22:0);for(const e of LR){const q=e==='L'?s:-s;hmLimb(r,e,{th:[.10,-Math.cos(c),Math.sin(c)+q],sn:[.02,-Math.cos(c),-Math.sin(c)+q],fo:0});}}
 return r;}
/* ---- 体の中の場所の目盛り（立ち姿・平均の体で決める。服の模様と形の両方が使う） ---- */
function hmSet(sex){if(HM.S[sex])return HM.S[sex];const b=HM.b,H=sex==='male'?172:160,P=b.shape(sex,H,0),F=b.fk(P,hmPose(b,{kind:'stand',flat:1})),n=b.n,L=[...Array(n).keys()],Q=b.skin(F,P,b.wi,b.ww,L);let y0=1e9;for(let i=0;i<n;i++)y0=Math.min(y0,Q[i*3+1]);
 const jy=k=>hmPt(F,b.bi[k],b.J(P,k))[1]-y0;let top=0;for(let i=0;i<n;i++){Q[i*3+1]-=y0;top=Math.max(top,Q[i*3+1]);}
 const Y=[0,jy('foot.L'),jy('lowerleg01.L'),jy('upperleg01.L'),jy('spine03'),jy('upperarm01.L'),jy('neck01'),jy('head'),top],K=H/172,h=new Float32Array(n*4);
 const yn=y=>{let k=0;while(k<7&&y>Y[k+1])k++;return k+(y-Y[k])/(Y[k+1]-Y[k]);};
 const A=['upperarm01.L','lowerarm01.L','wrist.L','finger3-3.L'].map(k=>b.J(P,k));
 for(let i=0;i<n;i++){h[i*4]=Q[i*3]/K;h[i*4+1]=yn(Q[i*3+1]);h[i*4+2]=Q[i*3+2]/K;let s=0;const a=b.arm[i]/255;if(a>0){const p=[Math.abs(P[i*3]),P[i*3+1],P[i*3+2]];let best=9;for(let q=0;q<3;q++){const d=A[q].map((v,c)=>A[q+1][c]-v),l=d[0]**2+d[1]**2+d[2]**2;const t=((p[0]-A[q][0])*d[0]+(p[1]-A[q][1])*d[1]+(p[2]-A[q][2])*d[2])/l;const tc=Math.min(q===2?1.3:1,Math.max(0,t)),e=Math.hypot(...d.map((v,c)=>A[q][c]+v*tc-p[c]));if(e<best){best=e;s=q+tc;}}s*=Math.min(1,a*2);}h[i*4+3]=b.eye[i]?-2:s;}
 const ec=[1,-1].map(sg=>{const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<n;i++)if(b.eye[i]&&Q[i*3]*sg>0)for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],Q[i*3+c]);hi[c]=Math.max(hi[c],Q[i*3+c]);}return[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2,(hi[0]-lo[0])/2];});
 return HM.S[sex]={h,Y,K,Q,EL:ec[0],ER:ec[1],fx:Math.abs(hmPt(F,b.bi['foot.L'],b.J(P,'foot.L'))[0])};}
/* ---- 形を足す道具（どれも、点・色・骨の重みを1つの入れ物 G に入れる） ---- */
const hmCol=c=>typeof c==='string'?hx(c).map(v=>v/255):c;
function hmGeo(){return{v:[],n:[],c:[],h:[],bi:[],bw:[],t:[],em:[]};}
// bone：骨の番号か [[骨,割合]…]
const hmBW=(G,bone)=>{const a=Array.isArray(bone)?bone.slice(0,4):[[bone,1]];let r=255;for(let k=0;k<4;k++){const q=a[k];const w=q?(k===a.length-1?r:Math.min(r,Math.round(q[1]*255))):0;r-=w;G.bi.push(q?q[0]:0);G.bw.push(w);}};
function hmAdd(G,V,T,col,bone,o){o=o||{};const b0=G.v.length/3,N=V.map(()=>[0,0,0]);for(const t of T){const [a,b,c]=t.map(i=>V[i]),u=[0,1,2].map(k=>b[k]-a[k]),w=[0,1,2].map(k=>c[k]-a[k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const i of t)for(let k=0;k<3;k++)N[i][k]+=n[k];}
 V.forEach((p,i)=>{const n=o.n?o.n[i]:N[i],l=Math.hypot(...n)||1;G.v.push(...p);G.n.push(n[0]/l,n[1]/l,n[2]/l);const c=hmCol(typeof col==='function'?col(i,p):col);G.c.push(c[0],c[1],c[2]);if(o.hr){const q=o.hr(i,p);G.h.push(q[0],q[1],0,-6);}else G.h.push(0,0,0,-9);G.em.push(o.em||0);hmBW(G,typeof bone==='function'?bone(i,p):bone);});for(const t of T)G.t.push(b0+t[0],b0+t[1],b0+t[2]);}
// 角の丸い箱：c＝中心、s＝半分の大きさ、r＝丸み、f＝点を動かす関数
function hmBox(G,c,s,r,col,bone,f,o){const V=[],N=[],T=[],ax=[[0,1,2],[1,2,0],[2,0,1]],st=[-1,-.62,.62,1];r=Math.min(r,...s);for(const [a,b,e] of ax)for(const sg of[1,-1]){const b0=V.length;for(const i of st)for(const j of st){const p=[0,0,0];p[a]=s[a]*sg;p[b]=s[b]*i;p[e]=s[e]*j;const q=p.map((v,k)=>Math.max(-s[k]+r,Math.min(s[k]-r,v))),d=p.map((v,k)=>v-q[k]),l=Math.hypot(...d)||1,n=d.map(v=>v/l);let w=q.map((v,k)=>v+n[k]*r+c[k]),nn=n;if(f){const w2=f(w.map((v,k)=>v+n[k]*1e-3));w=f(w);nn=w2.map((v,k)=>v-w[k]);}V.push(w);N.push(nn);}
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){const A=b0+i*4+j,B=A+4,C=B+1,D=A+1;T.push(...(sg>0?[[A,B,C],[A,C,D]]:[[A,C,B],[A,D,C]]));}}hmAdd(G,V,T,col,bone,Object.assign({n:N},o||{}));}
// 管：P＝通る点、R＝太さ（点ごと）、m＝角の数
function hmTube(G,P,R,m,col,bone,o){const V=[],T=[];P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...d)||1,t=d.map(v=>v/l);const up=o&&o.up||(Math.abs(t[1])>.9?[1,0,0]:[0,1,0]);let x=[up[1]*t[2]-up[2]*t[1],up[2]*t[0]-up[0]*t[2],up[0]*t[1]-up[1]*t[0]];const xl=Math.hypot(...x)||1;x=x.map(v=>v/xl);const y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]];const r=Array.isArray(R[i])?R[i]:[R[i],R[i]];for(let j=0;j<m;j++){const g=j/m*Math.PI*2;V.push(p.map((v,k)=>v+x[k]*Math.cos(g)*r[0]+y[k]*Math.sin(g)*r[1]));}});
 for(let i=0;i+1<P.length;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;T.push([a,b,b+m],[a,b+m,a+m]);}for(const [s,e] of[[0,0],[(P.length-1)*m,1]]){const c=V.length;V.push(P[e?P.length-1:0].slice());for(let j=0;j<m;j++)T.push(e?[c,s+j,s+(j+1)%m]:[c,s+(j+1)%m,s+j]);}
 hmAdd(G,V,T,col,bone,o);}
// 面（横M点×縦N点）。ring＝横がぐるりとつながる。th＝厚み（裏も作る）
function hmSheet(G,gr,ring,col,bone,th,hr){const N=gr.length,M=gr[0].length,V=[],T=[];const nor=(i,j)=>{const a=gr[i][ring?(j+M-1)%M:Math.max(0,j-1)],b=gr[i][ring?(j+1)%M:Math.min(M-1,j+1)],c=gr[Math.max(0,i-1)][j],d=gr[Math.min(N-1,i+1)][j],u=[0,1,2].map(k=>b[k]-a[k]),v=[0,1,2].map(k=>d[k]-c[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(q=>q/l);};
 for(let i=0;i<N;i++)for(let j=0;j<M;j++)V.push(gr[i][j]);const o=V.length;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const n=nor(i,j);V.push(gr[i][j].map((v,k)=>v-n[k]*(th||.003)));}
 const mj=ring?M:M-1;for(let i=0;i<N-1;i++)for(let j=0;j<mj;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;T.push([a,b,d],[a,d,c],[o+a,o+d,o+b],[o+a,o+c,o+d]);}
 const ed=(a,b)=>T.push([a,o+b,b],[a,o+a,o+b]);for(let j=0;j<mj;j++){const a=j,b=(j+1)%M;ed(a,b);const c=(N-1)*M;ed(c+b,c+a);}if(!ring)for(let i=0;i<N-1;i++){ed((i+1)*M,i*M);ed(i*M+M-1,(i+1)*M+M-1);}
 hmAdd(G,V,T,(i)=>typeof col==='function'?col((i%o)/M|0,i%o%M):col,(i)=>typeof bone==='function'?bone((i%o)/M|0,i%o%M,V[i%o]):bone,hr?{hr:i=>hr((i%o)/M|0,i%o%M)}:null);}
/* ---- 顔の形（作者の指示 2026-12-20「顔のエディットも追加して」） ----
   L.face＝{名前:−100〜100}（無い物は0＝ふつう）。顔の中の場所（目の高さから・左右・前後）ごとに、なめらかに点を動かす。目玉はまぶたと一緒に動く。
   色の物（目の色・唇の色・しわ など）は js/human-gl.js へ渡す */
const HMF=[['輪郭',[['fw','顔の幅','細い','広い'],['fl','顔の長さ','短い','長い'],['ck','ほおの肉','こけた','ふっくら'],['cb','ほお骨','平ら','高い'],['jw','えらの張り','細い','張った'],['cw','あご先の幅','細い','広い'],['cl','あご先の長さ','短い','長い'],['cp','あごの前後','引いた','出た'],['fh','おでこ','平ら','丸い']]],
 ['目',[['es','目の大きさ','小さい','大きい'],['eo','まぶたの開き','細い','開いた'],['ed','目の間','近い','離れた'],['ey','目の高さ','低い','高い'],['et','目じり','たれ目','つり目'],['ez','彫りの深さ','浅い','深い'],['ec','目の色',['#5a3a24','#8a5a30','#b08a4a','#5f7a4a','#4a7f8a','#5a86b4','#8a949c','#26201c']]]],
 ['まゆ',[['bh','まゆの高さ','低い','高い'],['bt','まゆの太さ','細い','太い'],['ba','まゆの角度','下がり','上がり'],['bs','まゆの間','近い','離れた']]],
 ['鼻',[['nh','鼻の高さ','低い','高い'],['nw','小鼻の幅','細い','広い'],['nl','鼻の長さ','短い','長い'],['nb','鼻すじ','くぼむ','ふくらむ'],['nt','鼻先の向き','下向き','上向き']]],
 ['口',[['mw','口の幅','小さい','大きい'],['ml','唇の厚さ','薄い','厚い'],['mh','口の高さ','低い','高い'],['mc','口のはし','下がり','上がり'],['mp','口もとの前後','引いた','出た'],['lc','唇の色',['','#b4605a','#a83c40','#8a3446','#b87058','#6a3a36']]]],
 ['耳',[['rs','耳の大きさ','小さい','大きい'],['rt','耳の立ち方','ねた','立った']]],
 ['肌',[['wr','しわ',0],['fk','そばかす',0],['bl','ほおの赤み','うすい','赤い'],['sc','傷あと',['なし','左のほお','右のまゆ','あご']]]]];
const HMFK=HMF.flatMap(g=>g[1].map(e=>e[0])),HMFD={};HMF.forEach(g=>g[1].forEach(e=>HMFD[e[0]]=e));
const hmFv=L=>{const f=L.face||{};return HMFK.map(k=>f[k]|0);};
function hmFaceR(R,old){const f={};for(const k of HMFK){const t=HMFD[k][2];if(Array.isArray(t))f[k]=k==='ec'?[0,0,0,1,1,2,3,4,5,6,7][(R()*11)|0]:0;else if(t===0)f[k]=k==='wr'?(R()<.45?Math.round(R()*R()*95):0):(R()<.2?Math.round(R()*80):0);else f[k]=Math.round((R()+R()+R()-1.5)*62+(k==='mc'?14:0));if(!Array.isArray(t))f[k]=Math.round(f[k]/4)*4;}return f;}
// 点ごとの動かす量（m）。ax＝左右（いつも＋）・q＝目から上への高さ（男性の顔の目盛り）・z＝前後
function hmFaceD(f,ax,q,z,ex,ezc,isE){const ss=hmSS,v=k=>(f[k]|0)/100,g=(a,c,s)=>Math.exp(-(((a-c)/s)**2)),o=[0,0,0],fr=ss(-.045,.02,z);
 // 輪郭
 const low=ss(-.19,-.135,q),up=1-ss(.07,.12,q);o[0]+=v('fw')*.105*ax*ss(-.07,.0,z)*low*(1-.5*ss(.03,.11,q));
 o[1]+=v('fl')*.115*Math.max(-.135,Math.min(0,q))*ss(.0,.06,z)*low;
 {const w=g(ax,.050,.024)*g(q,-.062,.028)*g(z,.090,.045);o[0]+=v('ck')*.0085*w;o[2]+=v('ck')*.0035*w;}
 {const w=g(ax,.060,.020)*g(q,-.030,.018)*g(z,.095,.032);o[0]+=v('cb')*.0055*w;o[2]+=v('cb')*.0045*w;}
 {const w=g(q,-.092,.030)*g(z,.045,.040)*ss(.025,.052,ax)*low;o[0]+=v('jw')*.0105*w;}
 {const w=g(q,-.108,.022)*ss(.07,.12,z);o[0]+=v('cw')*.28*Math.min(ax,.032)*w;}
 {const w=g(ax,0,.036)*ss(-.078,-.112,q)*ss(.035,.10,z)*low;o[1]-=v('cl')*(v('cl')<0?.0080:.0105)*w;o[2]+=v('cp')*.0100*w;}
 o[2]+=v('fh')*.0085*g(ax,0,.050)*g(q,.078,.030)*ss(.04,.10,z);
 // 目（まぶたの内側はそろって動く）
 if(z>.05){const dx=ax-ex,dy=q,rr=Math.hypot(dx,dy*1.05),w=isE?1:(1-ss(.0205,.046,rr))*ss(.0,.0175,ax)*ss(.06,.085,z),k=v('es')*.17,bw=1-.65*ss(.009,.018,q);
  o[0]+=w*(dx*k+v('ed')*.0046);o[1]+=w*(dy*k*bw+v('ey')*.0060*(.5+.5*bw));o[2]+=w*(z-ezc)*k*(isE?1:.45)-v('ez')*w*.0036;if(!isE)o[1]+=w*bw*v('et')*.22*dx*(1-.4*ss(.018,.034,rr));
  if(!isE)o[2]+=v('ez')*.0034*g(q,.026,.012)*(1-ss(.045,.062,ax));}
 if(z>.085){// 鼻
  {const w=g(ax,0,.0135)*(ss(.014,-.012,q)*ss(-.058,-.046,q));o[2]+=v('nh')*w*(v('nh')>0?.0025+.0060*ss(0,-.034,q):.0030+.0070*ss(0,-.034,q));}
  {const w=g(q,-.043,.0125)*(1-ss(.026,.040,ax))*ss(.10,.135,z);o[0]+=v('nw')*(v('nw')<0?.23:.32)*Math.min(ax,.021)*w;}
  {const w=g(ax,0,.019)*g(q,-.041,.017)*ss(.11,.140,z);o[1]-=v('nl')*.0072*w;}
  o[2]+=v('nb')*.0042*g(ax,0,.0105)*g(q,-.013,.0115);
  {const w=g(ax,0,.0125)*g(q,-.036,.0125)*ss(.135,.160,z);o[1]+=v('nt')*.0062*w;o[2]+=v('nt')*.0008*w;}
  // 口
  const m=q+.0721,w=g(m,0,.0155)*(1-ss(.034,.052,ax));o[0]+=v('mw')*.22*Math.min(ax,.030)*w;o[1]+=v('mh')*.0048*g(m,0,.017)*(1-ss(.032,.050,ax));
  {const t=Math.max(-.011,Math.min(.011,m))*g(m,0,.0125)*(1-ss(.016,.031,ax));o[1]+=v('ml')*.50*t;o[2]+=v('ml')*.0026*g(Math.abs(m),.0055,.005)*(1-ss(.014,.029,ax));}
  o[1]+=v('mc')*.0038*g(ax,.0265,.0115)*g(m,0,.011);o[2]+=v('mp')*.0060*g(m,0,.018)*g(ax,0,.028);}
 // 耳
 if(ax>.064&&q>-.075&&q<.05&&z<.085){const w=ss(.0655,.077,ax)*ss(-.075,-.055,q)*(1-ss(.030,.048,q)),k=v('rs')*.23;o[1]+=w*(q+.012)*k;o[2]+=w*(z-.052)*k;o[0]+=w*(ax-.074)*k+w*v('rt')*(v('rt')>0?.34:.16)*Math.max(0,.062-z);}
 return o;}
function hmFaceV(L,b,S,V,nv,kS){const f=L.face;if(!f||!HMFK.some(k=>f[k]&&!Array.isArray(HMFD[k][2])&&HMFD[k][2]!==0))return;const h=S.h,Y=S.Y,fs=L.sex?.866:1,ey=S.EL[1],exx=Math.abs(S.EL[0]);
 for(let i=0;i<nv;i++){const y=h[i*4+1];if(y<5.9||h[i*4+3]>.03)continue;const k=Math.min(7,Math.floor(y)),py=Y[k]+(y-k)*(Y[k+1]-Y[k]),x=h[i*4],o=hmFaceD(f,Math.abs(x),(py-ey)/fs,h[i*4+2],exx,S.EL[2],h[i*4+3]<-1);V[i*3]+=(x<0?-1:1)*o[0]*kS;V[i*3+1]+=o[1]*kS*fs;V[i*3+2]+=o[2]*kS;}}
/* ---- 1人ぶんの形 ---- */
const hmK=(L,job,B)=>[L.sex,L.ht,L.wt,L.hair,L.hairStyle,L.top,L.topStyle,L.pants,L.hat,L.beard,L.eyes,L.boots,L.glove,L.acc,['mech','miner','crane','doc'].includes(job)?job:'',hmFv(L).join('_'),B?1:0].join();
function hmMake(L,job,lod){const b=HM.b,sex=L.sex?'female':'male',S=hmSet(sex),n=b.n,nv=lod?b.nB:n,tri=lod?b.tB:b.tA,h=S.h,P=b.shape(sex,L.ht,L.wt/100),V=P.slice(0,nv*3),ts=L.topStyle|0,hat=L.hat|0,hst=hat===2?3:L.hairStyle|0,brd=L.sex?0:L.beard|0,boot=L.boots|0,kS=L.ht/172;hmFaceV(L,b,S,V,nv,kS);const eo=((L.eyes===1?-.42:L.eyes===2?.22:0)+((L.face||{}).eo|0)/100*.30);
 const nb=HM.nbr||(HM.nbr={}),Nb=nb[lod]||(nb[lod]=(()=>{const a=Array.from({length:nv},()=>new Set());for(let i=0;i<tri.length;i+=3)for(let k=0;k<3;k++){a[tri[i+k]].add(tri[i+(k+1)%3]);a[tri[i+k]].add(tri[i+(k+2)%3]);}return a.map(s=>[...s]);})());
 const normals=()=>{const N=new Float32Array(nv*3);for(let k=0;k<tri.length;k+=3){const a=tri[k]*3,e=tri[k+1]*3,c=tri[k+2]*3,ux=V[e]-V[a],uy=V[e+1]-V[a+1],uz=V[e+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,e,c]){N[q]+=x;N[q+1]+=y;N[q+2]+=z;}}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;};
 const ss=hmSS,bt=[1.42,1.80,1.12][boot],sl=ts===3?.52:1.94,hem=[3.12,3.6,3.3,3.2,3.1][ts],My=S.Y,met=y=>{const k=Math.min(7,Math.max(0,Math.floor(y)));return My[k]+(y-k)*(My[k+1]-My[k]);};
 // 布のふくらみ（m）と、なめらかにする強さ
 const D=new Float32Array(nv),W=new Float32Array(nv),HL=new Float32Array(nv);
 for(let i=0;i<nv;i++){const x=Math.abs(h[i*4]),y=h[i*4+1],z=h[i*4+2],s=h[i*4+3];if(s<-1)continue;let d=0,w=0;const a=s>.03,py=met(y);
  if(!a){const pt=ss(bt-.1,bt+.12,y)*(1-ss(3.9,4,y));d=pt*(.013+.009*ss(2.5,3,y)*(1-ss(3.2,3.8,y))+.008*ss(2.2,1.75,y)*(1-ss(2.2,2.6,y))+.007*ss(1.9,1.5,y)*(boot===2?1.3:1)+.0025*Math.sin(y*34+x*40)*ss(2,1.4,y));w=pt*.95;
   if(y<bt){const q=1-ss(bt-.12,bt,y);d=Math.max(d,q*[.013,.020,.008][boot]);w=Math.max(w,q*.5);}
   const nl=My[6]-.004-.52*Math.max(z+.02,0)+1.3*Math.max(0,x-.058),u=ss(hem-.03,hem+.05,y)*(1-ss(-.004,.012,py-nl));const th=[.017,.015,.013,.010,.022][ts]+(ts===2&&x<.15?.009:0);if(u>0){d=d*(1-u)+u*Math.max(th+(ts===3?.004:.007)*ss(4.6,3.4,y),d+(ts===1?0:.006));w=Math.max(w,u*.8);}}
  else{const u=1-ss(sl-.03,sl+.04,s),cu=ts===3?.010:.0105+.004*Math.exp(-(((s-1.82)/.1)**2))+.002*Math.sin(s*26);d=u*(cu+[.004,.002,0,.002,.007][ts]*(1-ss(0,1.2,s)))*(L.sex?.72:1);w=u*.55*(1-ss(1.6,1.95,s));if(L.glove){const g=ss(1.78,1.84,s);d=Math.max(d,g*(s<2.02?.011:.0028));}}
  // 髪・帽子・ひげ
  if(y>6.3&&!a){const yh=My[7],ey=S.EL[1],fr=My[8]-.051,hl=py-(yh+.005+(fr-yh-.005)*ss(.046,.090,z))-.030*ss(.050,.072,x)*ss(.040,.052,z)*(1-ss(.058,.072,z));HL[i]=hl;const ear=x>.072&&Math.abs(z-.028)<.036&&py<ey+.016;const up=ss(yh+.05,My[8]-.01,py);
   if(!ear){const rise=ss(0,.028,hl),cp=hat===1||hat===4;let t=[.009+.013*up+.006*ss(.03,.09,z)*up,.013+.009*up,.007+.006*up,.0012,.012+.014*up,.016+.012*up][hst]*rise;if(hat===3)t*=.8;
    if(cp){const lim=yh+.062+(My[8]-.066-yh-.062)*ss(-.06,.09,z),k=ss(-.004,.006,py-lim);t=t*(1-k)+k*(hat===4?.017+.010*up+(py-lim<.036?.004:0):.013+.012*up);}d=Math.max(d,t);}
   if(brd===1){const j=ss(ey-.052,ey-.072,py)*ss(My[6]+.045,My[6]+.07,py+z*.25)*ss(0,.03,z)*(1-Math.exp(-((x/.026)**2)-(((py-(ey-.0735))/.011)**2)));d=Math.max(d,j*(.008+.012*ss(.05,.10,z)*ss(ey-.08,ey-.11,py)));}
   // 目の開き
   const E=h[i*4]>0?S.EL:S.ER,dy=py-E[1],r=Math.hypot(h[i*4]-E[0],dy);if(eo&&z>.07&&r<.026&&dy>-.004){const f=1-ss(.010,.026,r);V[i*3+1]+=dy*f*Math.max(-.6,eo)*kS;}}
  D[i]=d*(.6+.4*kS);W[i]=w;}
 // 服の下の体の細かい起伏をならす
 for(let it=0;it<(lod?4:11);it++){const Q=V.slice(),N=normals();for(let i=0;i<nv;i++)if(W[i]>0){const a=Nb[i];if(!a.length)continue;let d=0;for(let c=0;c<3;c++){let m=0;for(const j of a)m+=Q[j*3+c];d+=(m/a.length-Q[i*3+c])*N[i*3+c];}d*=W[i]*(it&1?-.42:.66);for(let c=0;c<3;c++)V[i*3+c]+=N[i*3+c]*d;}}
 {const N=normals();for(let i=0;i<nv;i++)if(D[i])for(let c=0;c<3;c++)V[i*3+c]+=N[i*3+c]*D[i];}
 const N=normals(),G=hmGeo();for(let i=0;i<nv;i++){G.v.push(V[i*3],V[i*3+1],V[i*3+2]);G.n.push(N[i*3],N[i*3+1],N[i*3+2]);G.c.push(.7,.6,.5);G.h.push(h[i*4],h[i*4+1],h[i*4+2],h[i*4+3]);G.em.push(0);for(let k=0;k<4;k++){G.bi.push(b.wi[i*4+k]);G.bw.push(b.ww[i*4+k]);}}
 for(let k=0;k<tri.length;k+=3){const a=tri[k],e=tri[k+1],c=tri[k+2];if(Math.max(h[a*4+1],h[e*4+1],h[c*4+1])<.72&&h[a*4+3]<.03)continue;G.t.push(a,e,c);}// 靴の中の足は描かない
 hmExtra(G,{b,L,job,lod,S,P,V,N,h,nv,kS,ts,hat,hst,HL,met,My,boot});
 return{G,P,V,nv,sex,S,lod,wt:L.wt,lift:[.022,.026,.024][boot]};}
// 高さ ys・角度（前が0、左が＋）ごとの、体の外側までの距離の表。f＝使う点
function hmRad(q,ys,M,cx,f){const R=ys.map(()=>new Float32Array(M)),{V,nv,h}=q,hw=ys.length>1?Math.abs(ys[1]-ys[0])*.6+.012:.02;for(let i=0;i<nv;i++){if(h[i*4+3]>.4||h[i*4+3]<-1||(f&&!f(i)))continue;const x=V[i*3]-cx[0],y=V[i*3+1],z=V[i*3+2]-cx[1],r=Math.hypot(x,z),j=Math.round(Math.atan2(x,z)/(2*Math.PI)*M+M)%M;for(let k=0;k<ys.length;k++)if(Math.abs(y-ys[k])<hw)for(const d of[-1,0,1]){const e=(j+d+M)%M;if(r>R[k][e])R[k][e]=r;}}
 for(const r of R){for(let it=0;it<M;it++){let z=0;for(let j=0;j<M;j++)if(!r[j]){const a=r[(j+1)%M],c=r[(j+M-1)%M];if(a||c)r[j]=a&&c?(a+c)/2:(a||c)*.98;else z=1;}if(!z)break;}const c=r.slice();for(let j=0;j<M;j++)r[j]=Math.max(c[j]*.97,(c[j]*2+c[(j+1)%M]+c[(j+M-1)%M])/4);}return R;}
/* 靴・えり・コートのすそ・髪・かぶり物・めがね・持ち物 */
function hmExtra(G,q){const {b,L,job,lod,S,P,V,N,h,nv,kS,ts,hat,hst,HL,met,My,boot}=q,B=k=>b.bi[k],J=k=>b.J(P,k),hd=B('head'),hairC=LOOKOPT.hair[L.hair],top=LOOKOPT.top[L.top],ss=hmSS,hj=J('head'),R=rng(L.hair*97+L.top*13+L.hairStyle*7+L.sex*3+5);
 let hT=0,pT=0;for(let i=0;i<nv;i++){hT=Math.max(hT,V[i*3+1]);pT=Math.max(pT,P[i*3+1]);}const hc=[0,hj[2]+.018*kS],isH=i=>h[i*4+1]>6.5,Zy=[0,...['foot.L','lowerleg01.L','upperleg01.L','spine03','upperarm01.L','neck01','head'].map(e=>J(e)[1]),pT];
 // 平均の体での高さ（m）を、この体での高さに
 const yA=y=>{let i=0;while(i<7&&y>My[i+1])i++;return Zy[i]+(y-My[i])/(My[i+1]-My[i])*(Zy[i+1]-Zy[i]);},eyY=yA(S.EL[1]),gy=eyY+((L.face||{}).ey|0)/100*.005*kS;let ez=0,ex=0,en=0;for(let i=0;i<nv;i++)if(h[i*4+3]<-1){ez=Math.max(ez,V[i*3+2]);if(V[i*3]>0){ex+=V[i*3];en++;}}ex/=en||1;
 const strand=()=>{const t=.74+.42*R();return hx(hairC).map(v=>Math.min(1,v/255*t));};
 /* 靴：足の形に沿って、かかとからつま先までの断面をつなぐ */
 {const bc=['#3a2c22','#2e3a2a','#d8d4cc'][boot],so=['#17140f','#1c231a','#f0ece4'][boot];for(const e of['L','R']){const sg=e==='L'?1:-1,fb=B('foot.'+e),f0=J('foot.'+e),i1=(b.n+b.nb+B('toe1-1.'+e))*3,tt=[P[i1],P[i1+1],P[i1+2]];let dx=(tt[0]-f0[0])+sg*.012,dz=tt[2]-f0[2];const l=Math.hypot(dx,dz);dx/=l;dz/=l;const A=[];for(let i=0;i<nv;i++)if(h[i*4]*sg>0&&h[i*4+1]<1.0&&h[i*4+3]<.03&&h[i*4+3]>-1){const x=P[i*3]-f0[0],z=P[i*3+2]-f0[2];A.push([x*dx+z*dz,x*dz-z*dx,P[i*3+1]]);}
   let a0=1e9,a1=-1e9;for(const p of A){a0=Math.min(a0,p[0]);a1=Math.max(a1,p[0]);}a0-=.010;a1+=.014;const K=lod?8:12,M=lod?10:16,st=[];for(let k=0;k<K;k++){const f=a0+(a1-a0)*k/(K-1);let lo=1e9,hi=-1e9,hh=0;for(const p of A)if(Math.abs(p[0]-f)<.032*kS+.01){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);hh=Math.max(hh,p[2]);}st.push([f,lo,hi,hh]);}
   for(let it=0;it<2;it++){const c=st.map(s=>s.slice());for(let k=1;k<K-1;k++)for(let m=1;m<4;m++)st[k][m]=(c[k-1][m]+2*c[k][m]+c[k+1][m])/4;}
   const pw=(v,e2)=>Math.sign(v)*Math.pow(Math.abs(v),e2),ring=(k,g,w)=>{const s=st[k],t=k/(K-1),end=Math.sqrt(Math.max(0,1-Math.pow(t<.16?(.16-t)/.16:t>.74?(t-.74)/.26:0,2.4)))*.88+.12,mid=(s[1]+s[2])/2,hw=((s[2]-s[1])/2+w)*end,hh=Math.min(s[3],f0[1]*1.18)*(t>.74?1-.34*((t-.74)/.26)**2:1)+.010;return[s[0],mid+hw*pw(Math.cos(g),.62),hh,pw(Math.max(0,Math.sin(g)),.60)];};
   const pt=(f,s,y)=>[f0[0]+f*dx+s*dz,y,f0[2]+f*dz-s*dx];
   const U=[];for(let k=0;k<K;k++){const r=[];for(let j=0;j<M;j++){const [f,s,hh,sn]=ring(k,Math.PI*(j/(M-1)),.007);r.push(pt(f,s,.006+sn*(hh-.006)));}U.push(r.reverse());}hmSheet(G,U,false,(i,j)=>{const t=i/(K-1),c=hx(bc).map(v=>v/255);return boot===0&&t>.80?c.map(v=>Math.min(1,v*1.35)):boot===2&&(j<3||j>M-4)&&t>.3&&t<.7?hx(top).map(v=>v/255):c;},fb,.003);
   // 底
   const ol=[];for(let k=0;k<K;k++)ol.push([ring(k,0,.011)[0],ring(k,0,.011)[1],ring(k,Math.PI,.011)[1]]);const loop=[...ol.map(o=>[o[0],o[1]]),...ol.slice().reverse().map(o=>[o[0],o[2]])],sh=boot===2?.030:.024,rowY=[.012,.010,-sh+.004,-sh],Vv=[],Tt=[],nL=loop.length;rowY.forEach((y,r)=>loop.forEach(p=>{const q2=r===0||r===3?.985:1;Vv.push(pt(p[0]*q2+(1-q2)*(a0+a1)/2,p[1]*q2,y));}));for(let r=0;r<3;r++)for(let i=0;i<nL;i++){const a=r*nL+i,c=r*nL+(i+1)%nL;Tt.push([a,c,c+nL],[a,c+nL,a+nL]);}for(let k=0;k<K-1;k++){const a=k,c=k+1,d=nL-2-k,e2=nL-1-k,z=3*nL;Tt.push([a,e2,d],[a,d,c],[z+a,z+d,z+e2],[z+a,z+c,z+d]);}
   {const c=[0,0,0];Vv.forEach(p=>p.forEach((v,k)=>c[k]+=v/Vv.length));const [p,u,w]=Tt[2*(nL+Math.floor(K/2))].map(i=>Vv[i]),nx=(u[1]-p[1])*(w[2]-p[2])-(u[2]-p[2])*(w[1]-p[1]),nz=(u[0]-p[0])*(w[1]-p[1])-(u[1]-p[1])*(w[0]-p[0]);if(nx*(p[0]-c[0])+nz*(p[2]-c[2])<0)Tt.forEach(t=>t.reverse());}
   hmAdd(G,Vv,Tt,so,fb);}}
 /* えり：服の上のはしをたどって、首のまわりに付ける */
 if(ts!==3){const M=lod?14:26,cx=[0,J('neck01')[2]-.004*kS],ed=[...Array(M)].map(()=>[0,0,0]);for(let i=0;i<nv;i++){const z=h[i*4+2],py=met(h[i*4+1]),nl=My[6]-.004-.52*Math.max(z+.02,0)+1.3*Math.max(0,Math.abs(h[i*4])-.058);if(h[i*4+3]>.03||h[i*4+3]<-1||Math.abs(py-nl)>.022)continue;const x=V[i*3],zz=V[i*3+2]-cx[1],j=Math.round(Math.atan2(x,zz)/(2*Math.PI)*M+M)%M,w=1.001-Math.abs(py-nl)/.022;for(const d of[-1,0,1]){const e=ed[(j+d+M)%M],q=w*(d?.35:1);e[0]+=Math.hypot(x,zz)*q;e[1]+=V[i*3+1]*q;e[2]+=q;}}
  for(let it=0;it<3;it++)ed.forEach((e,j)=>{if(!e[2]){const a=ed[(j+1)%M],c=ed[(j+M-1)%M];if(a[2]&&c[2])for(let k=0;k<3;k++)e[k]=a[k]+c[k];else{const o=a[2]?a:c;for(let k=0;k<3;k++)e[k]=o[k];}}});let E=ed.map(e=>[e[0]/(e[2]||1),e[1]/(e[2]||1)]);for(let it=0;it<2;it++)E=E.map((e,j)=>[0,1].map(k=>(E[(j+1)%M][k]+2*e[k]+E[(j+M-1)%M][k])/4));
  const hi=(ts===1?.034:ts===4?.050:.040)*kS,rows=[[.005,-.020,0],[.009,.004,.1],[.006,.62,.5],[.006,1,1],[.013,1.02,1.02],[.021,.60,.75],[.026,.12,.45]].slice(0,ts===1||lod?4:7),cs=ts===2?mixHex(top,'#ffffff',0.18):shadeHex(top,.86),op=.10;
  const gr=rows.map(([dr,up,t],i)=>[...Array(M+1)].map((_,j)=>{const a=op+(Math.PI*2-op*2)*j/M,jj=a/(Math.PI*2)*M,j0=Math.floor(jj)%M,f=jj-Math.floor(jj),e=[0,1].map(k=>E[j0][k]*(1-f)+E[(j0+1)%M][k]*f),fr=Math.max(0,Math.cos(a)),lean=-.006*t*kS+.010*t*fr*kS,r=e[0]+dr*kS+lean,y=e[1]+(up<.02?up:up*hi*(1-.25*fr**6));return[Math.sin(a)*r,y,cx[1]+Math.cos(a)*r];}));
  hmSheet(G,gr,false,(i,j)=>cs,[[B('neck01'),.5],[B('spine01'),.5]],.004);}
 /* 長コートのすそ */
 if(ts===4){const M=lod?14:26,rows=lod?5:8,ya=yA(met(3.35)),yb=yA(met(2.02)),cx=[0,J('upperleg01.L')[2]+.004],ys=[...Array(rows)].map((_,i)=>ya+(yb-ya)*i/(rows-1)),Rr=hmRad(q,ys,M,cx,i=>h[i*4+1]<4.2);for(let i=1;i<rows;i++)for(let j=0;j<M;j++)Rr[i][j]=Math.max(Rr[i][j],Rr[i-1][j]*.985);const op=.055;
   const gr=ys.map((y,i)=>{const t=i/(rows-1),r=[];for(let j=0;j<=M;j++){const a=op+(j/M)*(Math.PI*2-op*2),jj=a/(Math.PI*2)*M,j0=Math.floor(jj)%M,f=jj-Math.floor(jj),rr=Rr[i][j0]*(1-f)+Rr[i][(j0+1)%M]*f+(-.014+.024*ss(0,.28,t)+.034*t+Math.sin(a*7+1)*.006*t)*kS;r.push([Math.sin(a)*rr,y,cx[1]+Math.cos(a)*rr]);}return r;}).reverse();
   hmSheet(G,gr,false,(i,j)=>j===0||j===M?shadeHex(top,.7):i===0?shadeHex(top,.75):shadeHex(top,.92),(i,j,p)=>{const t=1-i/(rows-1),l=ss(-.07,.07,p[0]),w=.72*ss(.05,.8,t);return[[B('root'),1-w],[B('upperleg01.L'),w*l],[B('upperleg01.R'),w*(1-l)]];},.005);}
 /* 髪：毛束・たらした髪・結び髪 */
 const cap=hat===1||hat===4;
 const lock=(p,d0,g,len,w,k)=>{const m=lod?3:5,Pp=[],Rr=[];let c=p.slice(),d=d0.slice();for(let i=0;i<=k;i++){Pp.push(c.slice());Rr.push([w*(1-.9*(i/k)**1.6),w*.45*(1-.9*(i/k)**1.6)]);c=c.map((v,e)=>v+d[e]*len/k);d=d.map((v,e)=>v+g[e]);const l=Math.hypot(...d);d=d.map(v=>v/l);}{const u=R()*9;hmTube(G,Pp,Rr,m,strand(),hd,{hr:i=>[u+(i%m)/m*.10,(i/m|0)*.02]});}};
 if(hst!==3&&!cap){const nL=(hst===4?70:hst===0?(lod?84:190):(lod?36:64))>>(lod?1:0),pts=[];for(let i=0;i<nv;i++)if(HL[i]>(hst===4?.012:.004)&&isH(i)&&h[i*4+3]<.03&&h[i*4+3]>-1){const ax=Math.abs(h[i*4]),az=h[i*4+2],ay=met(h[i*4+1])-S.EL[1];if(!(ax>.055&&az>-.022&&az<.078&&ay<.045)&&!(hst!==4&&ay<-.02))pts.push(i);}
   for(let k=0;k<nL&&pts.length;k++){const i=pts[(R()*pts.length)|0],nn=[N[i*3],N[i*3+1],N[i*3+2]],pb=[0,1,2].map(e=>V[i*3+e]-nn[e]*.006*kS),fr=ss(.04,.09,h[i*4+2]),upn=nn[1];
    if(hst===4)lock(pb,[nn[0]*.8,nn[1]*.8+.55,nn[2]*.7-.1+fr*.35],[0,.04,-.02],(.045+.035*R())*kS*(.5+.6*Math.max(0,upn)),.013*kS,2);
    else{const fl=hst===0?[nn[0]*.22+(R()-.5)*.35,-.62+.25*upn,nn[2]*.12+fr*.45-(1-fr)*.15+(R()-.5)*.25]:[nn[0]*.5,-.7,nn[2]*.4+fr*.5],l=Math.hypot(...fl);lock(pb,fl.map(v=>v/l),[0,-.12,-fr*.15],(.030+.018*R())*kS,(lod?.011+.006*R():.0068+.0046*R())*kS,lod?2:4);}}}
 // たらした髪（前が0。a0〜a1 の角度の範囲に、yt から yb へ）
 const curtain=(a0,a1,yt,yb,M,n,off,tip,yc)=>{const Mr=24,K=14,y9=Math.min(yb,yc==null?yb:yc),ys=[...Array(K)].map((_,i)=>yt+(y9-yt)*i/(K-1)),Rr=hmRad(q,ys,Mr,hc,i=>h[i*4+1]>4.6);for(let i=1;i<K;i++)for(let j=0;j<Mr;j++){const pr=Rr[i-1][j];Rr[i][j]=Math.max(Math.min(Rr[i][j]||pr,pr*(Math.cos(j/Mr*Math.PI*2)<-.8?1.35:1.06)),pr*.90);}
   const rad=(y,a)=>{const v=Math.min(K-1.001,Math.max(0,(y-yt)/(y9-yt)*(K-1))),i=Math.floor(v),g=v-i,jj=((a/(Math.PI*2)*Mr)%Mr+Mr)%Mr,j0=Math.floor(jj),f=jj-j0,at=k=>Rr[k][j0]*(1-f)+Rr[k][(j0+1)%Mr]*f;return at(i)*(1-g)+at(i+1)*g;};
   const jag=[...Array(M+1)].map(()=>R()),gr=[...Array(n)].map((_,i)=>{const t=i/(n-1),r=[];for(let j=0;j<=M;j++){const a=a0+(a1-a0)*j/M,bk=ss(-.62,-.94,Math.cos(a)),ye=yc==null?yb:yb+(yc-yb)*bk,y=yt+(ye-yt)*t,en=Math.min(j,M-j),rr=rad(y,a)+off(t)*kS+(yc!=null?.020*kS*ss(yA(My[6])+.05,yA(My[6])-.01,y):0)-(en===0?.007:en===1?.002:0)*kS+(Math.sin(a*13+1)*.0028+Math.sin(a*31)*.0014)*(.3+t)*kS;r.push([hc[0]+Math.sin(a)*rr,y-(t>.8?(jag[j]-.3)*tip*kS*(t-.8)*5:0),hc[1]+Math.cos(a)*rr]);}return r;}).reverse();
   const cl=jag.map(v=>hx(hairC).map(c=>Math.min(1,c/255*(.78+.36*v))));hmSheet(G,gr,false,(i,j)=>cl[j].map(v=>v*(i===0?.88:1)),(i,j,p)=>{const t=ss(yA(My[7])-.02,yA(My[5]),p[1]);return[[hd,1-t*.8],[B('spine01'),t*.8]];},.006*kS,(i,j)=>[(a0+(a1-a0)*j/M)*.095,i/(n-1)*(yb-yt)]);};
 const jaw=eyY-.105*kS,cov=cap||hat===3;
 if(hst===1)curtain(.92,Math.PI*2-.92,eyY+(cov?.03:.085)*kS,yA(My[6])-.005,lod?14:34,lod?6:11,t=>-.006+.012*ss(0,.22,t)+.006*Math.sin(t*3.1),.035,yA(met(4.95)));
 else if(hst===5){curtain(.80,Math.PI*2-.80,eyY+(cov?.03:.085)*kS,jaw-.012*kS,lod?14:34,lod?5:8,t=>-.006+.014*ss(0,.25,t)+.012*t-.012*t*t*t,.012);if(!cov)curtain(-.80,.80,eyY+.073*kS,eyY+.017*kS,lod?8:14,4,t=>-.003+.012*ss(0,.4,t),.010);}
 else if(hst===2){const by=eyY+.045*kS;let bz=0;for(let i=0;i<nv;i++)if(isH(i)&&Math.abs(V[i*3+1]-by)<.03)bz=Math.min(bz,V[i*3+2]);hmTube(G,[[0,by+.006,bz+.012],[0,by+.002,bz-.018]],[.020*kS,.018*kS],10,shadeHex(top,.8),hd);
   const tail=(dx,dy,w,len,m,u)=>{const Pp=[],Rr=[],n=lod?6:9;for(let i=0;i<=n;i++){const t=i/n;Pp.push([dx*(1+.6*Math.sin(t*3)),by+dy-(.05*t+len*t*t)*kS,bz-.012*kS-.058*kS*Math.sin(Math.min(1,t*1.5)*1.9)-Math.abs(dx)*.2]);const e=w*kS*(t<.35?.72+.8*t:1)*Math.pow(1-t,.55)+.0006;Rr.push([e,e*.78]);}hmTube(G,Pp,Rr,m,strand(),hd,{up:[0,0,1],hr:i=>[u+(i%m)/m*.6,(i/m|0)*.03]});};
   tail(0,0,.027,.215,lod?6:12,3);if(!lod)for(const [x,y,w,l] of[[.011,.002,.013,.245],[-.012,-.002,.013,.200],[.004,-.006,.014,.265],[-.004,.005,.014,.235]])tail(x*kS,y*kS,w,l,6,x*300);}
 /* かぶり物 */
 if(hat){const ry=hat===2?eyY+.045*kS:eyY+.052*kS,Rr=hmRad(q,[ry,ry+.012],24,hc,isH)[0],rr=a=>{const jj=((a/(Math.PI*2)*24)%24+24)%24,j0=Math.floor(jj),f=jj-j0;return Rr[j0]*(1-f)+Rr[(j0+1)%24]*f;};
  if(hat===1){const M=lod?8:14,gr=[0,.5,1].map(t=>[...Array(M+1)].map((_,j)=>{const a=-1.02+2.04*j/M,e=Math.cos(a/1.02*Math.PI/2),r=rr(a)+.006+t*.072*kS*Math.pow(Math.max(0,e),.55);return[Math.sin(a)*r,ry+.016*kS-.016*t*e-.007*a*a*t-.006*t,hc[1]+Math.cos(a)*r];})).reverse();hmSheet(G,gr,false,shadeHex(top,.62),hd,.004);hmBox(G,[0,hT-.001,hc[1]],[.007,.004,.007],.003,shadeHex(top,.8),hd);}
  else if(hat===2){const M=lod?14:24,n=lod?5:8,y2=ry-.012*kS,H=hT+.028*kS-y2,gr=[];for(let i=0;i<=n;i++){const g=i/n*Math.PI/2;gr.push([...Array(M)].map((_,j)=>{const a=j/M*Math.PI*2,r=(rr(a)+.020*kS)*Math.pow(Math.max(0,Math.cos(g)),.55)+.0005,rib=Math.abs(Math.sin(a))<.12?.004:0;return[Math.sin(a)*r,y2+H*Math.sin(g)+rib,hc[1]+Math.cos(a)*r];}));}hmSheet(G,gr,true,'#e2b21e',hd,.004);
   const br=[1,0].map(t=>[...Array(M)].map((_,j)=>{const a=j/M*Math.PI*2,r=rr(a)+(.018+t*(.012+.034*Math.max(0,Math.cos(a))**2))*kS;return[Math.sin(a)*r,y2+.003-.008*t,hc[1]+Math.cos(a)*r];}));hmSheet(G,br,true,'#c89a14',hd,.005);
   hmBox(G,[0,ry+.040*kS,hc[1]+rr(0)+.018*kS],[.022*kS,.014*kS,.012*kS],.005,'#3a3a36',hd);hmBox(G,[0,ry+.040*kS,hc[1]+rr(0)+.030*kS],[.014*kS,.010*kS,.003],.002,'#fff2c0',hd,null,{em:1});}
  else if(hat===3){const M=lod?16:28,gr=[0,1].map(t=>[...Array(M)].map((_,j)=>{const a=j/M*Math.PI*2,r=rr(a)+.004;return[Math.sin(a)*r,ry+.004+t*.024*kS+.012*kS*Math.cos(a),hc[1]+Math.cos(a)*r];}));hmSheet(G,gr,true,'#3a2a20',hd,.004);for(const s of[-1,1]){const a=s*.36,r=rr(a)+.004,c=[Math.sin(a)*r,ry+.028*kS,hc[1]+Math.cos(a)*r],d=[Math.sin(a*.6),.10,Math.cos(a*.6)],at=t=>c.map((v,k)=>v+d[k]*t);hmTube(G,[at(-.006),at(.016*kS),at(.018*kS)],[[.031*kS,.025*kS],[.030*kS,.024*kS],[.027*kS,.021*kS]],lod?8:14,'#4a3a2c',hd);hmTube(G,[at(.015*kS),at(.0195*kS)],[[.025*kS,.0195*kS],[.023*kS,.018*kS]],lod?8:14,'#e0a030',hd);}}
  else if(hat===4){const q9=[-1,-.8,-.4,0,.4,.8,1];hmTube(G,q9.map(v=>[0,hT+(.012+.021*v)*kS,hc[1]-.004]),q9.map(v=>.022*kS*Math.sqrt(1-v*v)+.0005),lod?7:12,mixHex(top,'#ffffff',.18),hd);}}
 /* めがね */
 if((L.eyes|0)===3){const eyY=gy,z=Math.max(ez+.016*kS,ez+(.016+.004*Math.max(0,((L.face||{}).ez|0)/100))*kS),ew=.0195*kS,eh=.0150*kS,pw=v=>Math.sign(v)*Math.pow(Math.abs(v),.75);let hx1=0;for(let i=0;i<nv;i++)if(isH(i)&&Math.abs(V[i*3+1]-eyY)<.02&&Math.abs(V[i*3+2]-hj[2])<.03)hx1=Math.max(hx1,V[i*3]);
  for(const s of[-1,1]){const c=[s*ex,eyY-.002,z],m=lod?8:16,Pp=[];for(let i=0;i<=m;i++){const a=i/m*Math.PI*2;Pp.push([c[0]+pw(Math.cos(a))*ew,c[1]+pw(Math.sin(a))*eh,c[2]]);}hmTube(G,Pp,Pp.map(()=>.0014*kS),4,'#242424',hd,{up:[0,0,1]});hmTube(G,[[c[0]+s*ew,c[1]+.004,c[2]-.002],[s*(hx1+.002),c[1]+.006,hj[2]+.04*kS],[s*(hx1-.004),c[1]-.004,hj[2]-.002]],[.0016,.0016,.0014],4,'#242424',hd);}
  hmTube(G,[[-(ex-ew),eyY+.001,z],[ex-ew,eyY+.001,z]],[.0014,.0014],4,'#242424',hd,{up:[0,0,1]});}
 /* 持ち物 */
 const sp=B('spine01'),s2=B('spine02'),rt=B('root'),surf=(x,y,back)=>{let z=0;for(let i=0;i<nv;i++)if(h[i*4+3]<.2&&h[i*4+3]>-1&&Math.abs(V[i*3]-x)<.045&&Math.abs(V[i*3+1]-y)<.045)z=back?Math.min(z,V[i*3+2]):Math.max(z,V[i*3+2]);return z;},ac=L.acc|0,k=kS;
 if(ac===1){const M=lod?12:22,cy=J('neck01')[1]+.004*k,cx=[0,J('neck01')[2]-.006*k],Rr=hmRad(q,[cy,cy+.02],M,cx,i=>h[i*4+1]>5.6&&h[i*4+1]<7&&Math.abs(h[i*4])<.072)[0],sc=mixHex(LOOKOPT.top[(L.top+5)%LOOKOPT.top.length],'#b04a3a',0.3),m=lod?5:8;for(const [dy,dr,w] of[[0,.018,.026],[.034,.010,.022]]){const Pp=[];for(let j=0;j<=M;j++){const a=j/M*Math.PI*2,fr=Math.max(0,Math.cos(a)),r=Rr[j%M]+dr*k;Pp.push([Math.sin(a)*r,cy+(dy-.046*fr**1.4+.004*Math.sin(a*5))*k,cx[1]+Math.cos(a)*r]);}hmTube(G,Pp,Pp.map((_,j)=>[w*k*(1+.12*Math.sin(j*2.1)),w*.72*k]),m,i=>shadeHex(sc,.86+.1*(i%3)),[[B('neck01'),.45],[sp,.55]],{up:[0,1,0]});}
  const y1=J('neck01')[1]-.06*k,Pp=[0,1,2,3,4].map(i=>{const y=y1-i*.052*k;return[(.045+.006*i)*k,y,surf(.05*k,y)+.005];});hmTube(G,Pp,Pp.map(()=>[.034*k,.009*k]),6,i=>i>=24?shadeHex(sc,.7):sc,sp,{up:[1,0,0]});}
 else if(ac===2){const bp='#5a5a3a',y=(J('spine01')[1]+J('spine02')[1])/2+.01,z=Math.min(surf(0,y,1),surf(0,y+.1*k,1))-.004,bow=p=>[p[0],p[1],p[2]+.02*k*(p[0]/(.15*k))**2];hmBox(G,[0,y,z-.075*k],[.145*k,.185*k,.072*k],.035*k,bp,s2,bow);hmBox(G,[0,y+.15*k,z-.080*k],[.150*k,.060*k,.082*k],.030*k,shadeHex(bp,.84),s2,bow);hmBox(G,[0,y-.055*k,z-.158*k],[.095*k,.075*k,.026*k],.018*k,shadeHex(bp,1.1),s2,bow);for(const s of[-1,1]){hmBox(G,[s*.158*k,y-.07*k,z-.07*k],[.028*k,.085*k,.048*k],.02*k,shadeHex(bp,1.04),s2);hmBox(G,[s*.06*k,y+.02*k,z-.163*k],[.010*k,.135*k,.006*k],.003*k,'#3a3a2a',s2,bow);hmBox(G,[s*.06*k,y+.052*k,z-.170*k],[.013*k,.011*k,.004*k],.002*k,'#b8a878',s2,bow);}
  hmTube(G,[[-.19*k,y+.245*k,z-.075*k],[.19*k,y+.245*k,z-.075*k]],[.052*k,.052*k],lod?8:14,'#8a6a4a',s2);for(const s of[-1,1])hmTube(G,[[s*.10*k-.011,y+.245*k,z-.075*k],[s*.10*k+.011,y+.245*k,z-.075*k]],[.055*k,.055*k],lod?8:14,'#3a3a2a',s2);
  /* 肩ひも：肩の上から胸を通り、わきの下を回って背負い袋へ */
  const ys=[...Array(9)].map((_,i)=>J('upperarm01.L')[1]-(.03+.035*i)*k),cx=[0,J('spine02')[2]],M=28,Rr=hmRad(q,ys,M,cx,i=>h[i*4+3]<.06&&h[i*4+1]>3.6),rad=(y,a)=>{const v=Math.min(7.99,Math.max(0,(ys[0]-y)/(.035*k))),i=Math.floor(v),g=v-i,jj=((a/(Math.PI*2)*M)%M+M)%M,j0=Math.floor(jj),f=jj-j0,at=n=>Rr[n][j0]*(1-f)+Rr[n][(j0+1)%M]*f;return at(i)*(1-g)+at(i+1)*g;};
  for(const s of[-1,1]){const g=[0,1].map(t=>{const L9=[];for(let j=0;j<4;j++){const x=s*(.086+.036*t)*k;let ty=-9;for(let i=0;i<nv;i++)if(h[i*4+3]<.2&&h[i*4+1]<6.2&&Math.abs(V[i*3]-x)<.03)ty=Math.max(ty,V[i*3+1]);const zz=-.085*k+j/4*.15*k;L9.push([x,ty+.010-(zz>0?4.5:3)*zz*zz,zz]);}
    for(let j=0;j<8;j++){const u=j/7,a=s*(.62+.22*(t-.5)*(1-u)+1.75*Math.max(0,u-.35)**1.2/.6**1.2),y=ys[0]-(.015+.235*Math.min(1,u*1.25)+(t-.5)*-.034*ss(.35,.8,u))*k,r=rad(y,a)+.009;L9.push([Math.sin(a)*r,y,cx[1]+Math.cos(a)*r]);}return L9;});hmSheet(G,s>0?g.slice().reverse():g,false,'#3f3d2b',sp,.006);}}
 if(ac===3||['mech','miner','crane'].includes(job)){const full=ac===3,y=yA(met(3.62)),M=lod?14:24,cx=[0,J('spine05')[2]-.02],Rr=hmRad(q,[y-.02,y+.02],M,cx,i=>h[i*4+1]<4.6),at=(a,d)=>{const jj=((a/(Math.PI*2)*M)%M+M)%M,j0=Math.floor(jj),f=jj-j0,r=Rr[0][j0]*(1-f)+Rr[0][(j0+1)%M]*f+d;return[Math.sin(a)*r,y,cx[1]+Math.cos(a)*r];};
  hmSheet(G,[-1,1].map(t=>[...Array(M)].map((_,j)=>{const a=j/M*Math.PI*2,r=Math.max(Rr[0][j],Rr[1][j])+.005;return[Math.sin(a)*r,y+t*.020*k,cx[1]+Math.cos(a)*r];})),true,'#5a4028',rt,.004);hmBox(G,at(0,.010),[.024*k,.019*k,.005],.003,'#b8a060',rt);
  const pouch=(a,w,hh,c)=>{const p=at(a,.026*k),bo=[[rt,.75],[a>0?B('upperleg01.L'):B('upperleg01.R'),.25]],ro=v=>{const x=v[0]-p[0],z=v[2]-p[2],cs=Math.cos(a),sn=Math.sin(a);return[p[0]+x*cs+z*sn,v[1],p[2]-x*sn+z*cs];};hmBox(G,[p[0],p[1]-hh*.72,p[2]],[w,hh,.022*k],.010*k,c,bo,ro);hmBox(G,[p[0],p[1]-hh*.12,p[2]+.003],[w*1.04,hh*.42,.023*k],.009*k,shadeHex(c,.8),bo,ro);};
  if(full){pouch(1.25,.040*k,.058*k,'#7a5a3a');pouch(-1.25,.040*k,.058*k,'#7a5a3a');pouch(2.35,.030*k,.045*k,'#8a6a46');}else pouch(1.5,.034*k,.048*k,'#5a4a3a');
  const p=at(-2.2,.022*k),bo=[[rt,.8],[B('upperleg01.R'),.2]];hmTube(G,[[p[0],p[1]+.03,p[2]],[p[0],p[1]-.17*k,p[2]-.004]],[.0095*k,.0085*k],6,full?'#8a6a4a':'#b8b8b0',bo);hmBox(G,[p[0],p[1]+.036*k,p[2]],[.014*k,.014*k,.046*k],.005,'#6f7274',bo);}
 if(ac===4)for(const e of['L','R']){const s=e==='L'?1:-1,c=J('upperarm01.'+e);for(const [k2,r,dy,col] of[[1,.092,-.040,'#4a4a3c'],[0,.098,0,'#5a5a4a']]){const M=lod?8:14,n=lod?3:5,gr=[];for(let i=0;i<=n;i++){const g=.06+i/n*1.25;gr.push([...Array(M)].map((_,j)=>{const a=j/M*Math.PI*2,x=Math.sin(g)*Math.cos(a),z=Math.sin(g)*Math.sin(a),yy=Math.cos(g),ux=.62,uy=.785;return[c[0]+s*((x*uy+yy*ux)*r+.012+k2*.026)*k,c[1]+((yy*uy-x*ux)*r*.92+.004+dy)*k,c[2]+z*r*1.05*k];}));}hmSheet(G,s>0?gr:gr.slice().reverse(),true,col,[[B('shoulder01.'+e),.55],[B('upperarm01.'+e),.45]],.006);}}
 if(ac===5){const y=yA(met(5.0)),x=-.088*k,z=surf(x,y),ny=J('neck01')[1];hmBox(G,[x,y,z+.012*k],[.027*k,.046*k,.016*k],.006*k,'#2c2e2e',s2);hmBox(G,[x,y+.012*k,z+.029*k],[.018*k,.014*k,.002],.001,'#4a5450',s2);hmBox(G,[x+.010*k,y-.02*k,z+.0295*k],[.005*k,.005*k,.002],.001,'#60ff80',s2,null,{em:1});hmTube(G,[[x-.016*k,y+.04*k,z+.012*k],[x-.016*k,y+.20*k,z+.006*k]],[.0032*k,.0022*k],5,'#1a1a1a',s2);hmTube(G,[[x+.015*k,y+.04*k,z+.016*k],[x+.04*k,y+.08*k,surf(x+.04*k,y+.08*k)+.006],[x+.07*k,ny-.03,surf(x+.07*k,ny-.03)+.006]],[.0028*k,.0028*k,.0028*k],4,'#1a1a1a',s2);}
 if(job==='doc'){const y=yA(met(4.95)),x=.088*k,z=surf(x,y)+.004;hmBox(G,[x,y,z],[.026*k,.026*k,.004],.002,'#e8e4da',s2);hmBox(G,[x,y,z+.004],[.017*k,.006*k,.002],.001,'#c23a34',s2);hmBox(G,[x,y,z+.004],[.006*k,.017*k,.002],.001,'#c23a34',s2);}}
/* ---- 読みこみと、GPUで骨を動かす仕組み ---- */
function hmLoad(){if(HM.st)return;HM.st=1;fetch('img/human/body.bin?v='+HMVER).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>{HM.b=new HmBody(HMETA,b);HM.st=2;}).catch(e=>{console.warn('人の形を読めませんでした',e);HM.st=3;setTimeout(()=>{HM.st=0;},8000);});}
function hmProg(){if(HM.pr)return HM.pr;const vs=`#version 300 es
in vec3 aP,aN;in vec4 aI,aW;uniform vec4 uB[${HMETA.nb*3}];out vec3 oP;out vec3 oN;void main(){vec3 p=vec3(0.),n=vec3(0.);for(int k=0;k<4;k++){float w=aW[k];if(w<=0.)continue;int b=int(aI[k]+.5)*3;vec4 a=uB[b],c=uB[b+1],d=uB[b+2];p+=w*vec3(dot(a,vec4(aP,1.)),dot(c,vec4(aP,1.)),dot(d,vec4(aP,1.)));n+=w*vec3(dot(a.xyz,aN),dot(c.xyz,aN),dot(d.xyz,aN));}oP=vec3(p.z,p.y,-p.x);n=normalize(n);oN=vec3(n.z,n.y,-n.x);gl_Position=vec4(0.);}`,fs=`#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(0.);}`;
 const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));return q;},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));['aP','aN','aI','aW'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.transformFeedbackVaryings(p,['oP','oN'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 HM.tf=gl.createTransformFeedback();HM.ul={uHu:gl.getUniformLocation(PM.p,'uHu'),uHA:gl.getUniformLocation(PM.p,'uHA[0]'),uHY:gl.getUniformLocation(PM.p,'uHY[0]')};return HM.pr={p,u:gl.getUniformLocation(p,'uB[0]')};}
function hmFU(L){const f=L.face||{},v=k=>(f[k]|0)/100,c=h=>hx(h).map(q=>q/255),lc=HMFD.lc[2][f.lc|0];return[v('bl'),v('bs'),lc?.75:0,0,...c(HMFD.ec[2][f.ec|0]||'#5a3a24'),v('bh'),...c(lc||'#b4605a'),v('bt'),v('ba'),v('wr'),v('fk'),f.sc|0];}
function hmUpload(o,L){const G=o.G,n=o.nvAll=G.v.length/3;o.bufs=[];const b=s=>{const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,s,gl.STATIC_DRAW);o.bufs.push(q);return q;};
 const A=new Float32Array(n*6);for(let i=0;i<n;i++)for(let c=0;c<3;c++){A[i*6+c]=G.v[i*3+c];A[i*6+3+c]=G.n[i*3+c];}o.vs=gl.createVertexArray();gl.bindVertexArray(o.vs);b(A);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);b(new Uint8Array(G.bi));gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,0,0);b(new Uint8Array(G.bw));gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,0,0);
 o.vd=gl.createVertexArray();gl.bindVertexArray(o.vd);const at=(nm,s,f,o2)=>{const l=gl.getAttribLocation(PM.p,nm);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,f,o2);};o.out=b(new Float32Array(n*6));at('aPos',3,24,0);at('aNor',3,24,12);
 const C=new Float32Array(n*10);for(let i=0;i<n;i++){const j=i*10;C[j]=G.c[i*3];C[j+1]=G.c[i*3+1];C[j+2]=G.c[i*3+2];C[j+3]=G.em[i];for(let c=0;c<4;c++)C[j+6+c]=G.h[i*4+c];}b(C);at('aCol',3,40,0);at('aKind',1,40,12);at('aWrap',2,40,16);at('aHum',4,40,24);
 const ib=gl.createBuffer();o.bufs.push(ib);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(G.t),gl.STATIC_DRAW);o.cnt=G.t.length;gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 const c=h=>hx(h).map(v=>v/255),S=o.S,top=LOOKOPT.top[L.top],bt=[1.42,1.80,1.12][L.boots|0];o.U=new Float32Array([...c(LOOKOPT.skin[L.skin]),L.sex?1:0,...c(LOOKOPT.hair[L.hair]),(L.hat|0)===2?3:L.hairStyle,...c(top),L.topStyle,...c(LOOKOPT.pants[L.pants]),0,...c(['#3a2c22','#2e3a2a','#d8d4cc'][L.boots|0]),bt,...c('#3a3226'),L.glove?1:0,...S.EL,...S.ER,S.K,0,S.fx,0,L.hat|0,L.sex?0:L.beard|0,L.eyes|0,L.acc|0,...c(shadeHex(top,.8)),0,...c(mixHex(top,'#ffffff',.42)),0,...hmFU(L)]);o.Y=new Float32Array(S.Y);o.skin=L.skin;o.B=new Float32Array(HMETA.nb*12);o.G=null;}
function hmFree(o){if(!o.bufs)return;o.bufs.forEach(q=>gl.deleteBuffer(q));gl.deleteVertexArray(o.vs);gl.deleteVertexArray(o.vd);}
// 手が腰や太ももにめりこむ分だけ、腕を外へ開く量
function hmAb(o){const b=HM.b,L1=[],L2=[];for(let i=0;i<o.nv;i+=o.lod?1:2){const n=b.bones[b.wi[i*4]][0];if(/^(wrist|finger|lowerarm02)/.test(n)&&n.endsWith('L'))L1.push(i);else if(!b.arm[i]&&o.P[i*3]>0&&o.S.h[i*4+1]<4.6&&o.S.h[i*4+1]>1.9)L2.push(i);}let ab=0;
 for(let t=0;t<5;t++){const F=b.fk(o.P,hmPose(b,{kind:'stand',ab})),A=b.skin(F,o.V,b.wi,b.ww,L1),C=b.skin(F,o.V,b.wi,b.ww,L2),bin=new Map(),K=(y,z)=>Math.round(y*25)*1000+Math.round(z*25);for(let i=0;i<C.length;i+=3){const k=K(C[i+1],C[i+2]);for(const d of[0,1,-1,1000,-1000])if((bin.get(k+d)||-9)<C[i])bin.set(k+d,C[i]);}let need=0;for(let i=0;i<A.length;i+=3){const x=bin.get(K(A[i+1],A[i+2]));if(x!=null)need=Math.max(need,x+.002-A[i]);}if(need<.003)break;ab+=need*1.5+.004;}return ab;}
let HMBUD=0; // 1コマに作り直すのは1人まで（いっぺんに作ると引っかかる）
function hmGet(cr,lod,now){const L=lookOf(cr),k=hmK(L,cr.job,lod),id=cr.id+(now?'e':'');let o=HM.P.get(id);if(o&&o.k===k){if(o.skin!==L.skin){const c=hx(LOOKOPT.skin[L.skin]);for(let i=0;i<3;i++)o.U[i]=c[i]/255;o.skin=L.skin;}return o;}
 if(!now&&HMBUD>0)return o||null;HMBUD++;const n=hmMake(L,cr.job,lod);n.ab=hmAb(n);n.k=k;hmUpload(n,L);if(o)hmFree(o);HM.P.set(id,n);return n;}
/* 体の置き場所：座るときは おしりを座面に・足を床に、ほかは足の裏を床に */
function hmPlace(o,cr,p){const b=HM.b,P=o.P,J=k=>b.J(P,k),lift=o.lift;if(p.kind==='sit'){const hip=J('upperleg01.L'),kn=J('lowerleg01.L'),an=J('foot.L'),T=Math.hypot(kn[1]-hip[1],kn[2]-hip[2]),Sn=Math.hypot(an[1]-kn[1],an[2]-kn[2]),hy=.088+Math.max(0,o.wt)*.0003,need=hy+(p.seat||0)-an[1]-lift;
   let ty=-.04;if(Sn>need){const u=Math.min(.75,(Sn-need)/T);ty=u/Math.sqrt(1-u*u);}else if(need>Sn*1.02)ty=-Math.min(.35,(need-Sn)/T);p.ty=ty;p.sz=0;b.fk(P,hmPose(b,p),[0,hy-hip[1],-.02-hip[2]],o.B);return;}
 const F=b.fk(P,hmPose(b,p),null,o.B);let y=1e9;for(const e of['L','R']){const f=b.bi['foot.'+e],h=J('foot.'+e),i=(b.n+b.nb+b.bi['toe1-1.'+e])*3;y=Math.min(y,hmPt(F,f,[h[0],0,h[2]-.04])[1],hmPt(F,f,[P[i],0,P[i+2]-.015])[1]);}for(let i=0;i<b.nb;i++)o.B[i*12+7]+=lift-y;}
const HMLIE=new Float32Array([0,1,0,0, 1,0,0,0, 0,0,-1,0, 0,0,0,1]); // 頭（上）を +x へ、前を上へ
function hmDraw(cr,out){const lod=crew.length>8?1:0,o=hmGet(cr,lod);if(!o)return false;const L=lookOf(cr),[wx,wz]=g2w(cr.px,cr.pz),q=crewLow(cr),y0=FY+cr.wy+cr.py+(q.dy||0),b=HM.b,H=L.ht/100;let M,hy;
 if(cr.pose==='sleep'){let hxw=.45,hzw=0;if(cr.headW){const a=g2w(cr.headW[0],cr.headW[1]);hxw=a[0]-wx;hzw=a[1]-wz;}const ang=Math.atan2(-hzw,hxw),p={kind:'lie',ab:o.ab*.5,fold:Math.sqrt(Math.max(0,H-1.66)*1.35)*.72};const F=b.fk(o.P,hmPose(b,p),null,o.B);let zb=0;for(let i=0;i<o.nv;i+=3)if(o.S.h[i*4+1]>4&&o.S.h[i*4+1]<6)zb=Math.min(zb,o.V[i*3+2]);
   M=M4.mul(M4.mul(M4.tr(wx,y0+.015-zb,wz),axisRot([0,1,0],ang)),M4.mul(M4.tr(.86-H,0,0),HMLIE));hmQuilt(out,o,F,-zb,wx,y0,wz,ang,H);hy=.5;}
 else{const kind=cr.pose==='walk'?'walk':cr.pose==='climb'?'climb':cr.pose==='sit'?'sit':cr.pose==='work'?'work':'stand',t=ANIMT+(cr.id||0)*1.7,p={kind,ph:cr.phase||0,ab:o.ab,br:Math.sin(t*1.5),hy:kind==='stand'?10*Math.sin(t*.31)*Math.max(0,Math.sin(t*.17)):0,th:q.th||0,kl:q.kl,seat:cr.py||0};hmPlace(o,cr,p);
   M=M4.mul(M4.tr(wx,y0,wz),axisRot([0,1,0],Math.atan2(-cr.face[1],cr.face[0])));hy=kind==='sit'?H*.5+.12:H*(q.kl<1?q.kl*.5+.45*Math.cos((q.th||0)/57.3):1)+.08;}
 (out._hum||(out._hum=[])).push([o,M]);cr._head=[wx,y0+hy,wz];return true;}
// 眠るときの掛け布
function hmQuilt(out,o,F,zb,wx,y0,wz,ang,H){const n=16,m=20,x0=.86-H-.05,x1=.36;let g=o.q;
 if(!g){/* 寝た体の高さを調べて、その上に布をかぶせる */const A=HM.b.skin(F,o.V,HM.b.wi,HM.b.ww,[...Array(o.nv).keys()]),C=[...Array(m+1)].map(()=>new Float32Array(n+1));let w=.28;for(let i=0;i<A.length;i+=3)if(A[i+1]+.86-H<x1)w=Math.max(w,Math.min(.46,Math.abs(A[i])+.045));for(let i=0;i<A.length;i+=3){const u=(A[i+1]+.86-H-x0)/(x1-x0)*m,v=(A[i]/w+1)/2*n,y=A[i+2]+zb+.03;for(let a=Math.ceil(u-1);a<=u+1;a++)for(let c=Math.ceil(v-1);c<=v+1;c++)if(a>=0&&a<=m&&c>=0&&c<=n&&y>C[a][c])C[a][c]=y;}
  const dz=2*w/n,dx=(x1-x0)/m;for(let k=0;k<10;k++)for(let a=0;a<=m;a++)for(let c=0;c<=n;c++){let h=C[a][c];for(const [d,e,l] of[[1,0,dx*.55],[-1,0,dx*.55],[0,1,dz*.9],[0,-1,dz*.9]]){const q=C[a+d]&&C[a+d][c+e];if(q!=null)h=Math.max(h,q-l);}C[a][c]=h;}
  for(let k=0;k<2;k++){const Q=C.map(r=>r.slice());for(let a=0;a<=m;a++)for(let c=0;c<=n;c++){let h=0,t=0;for(let d=-1;d<=1;d++)for(let e=-1;e<=1;e++){const q=Q[a+d]&&Q[a+d][c+e];if(q!=null){h+=q;t++;}}C[a][c]=Math.max(Q[a][c]*.96,h/t);}}
  g=o.q=C.map((r,a)=>[...r].map((h,c)=>{const ed=c===0||c===n||a===0,x=x0+dx*a;return[x,ed?.012:h+.006*Math.sin(x*23+c*.9)*Math.sin(c*1.3+a*.4)+(a===m?.004:0),(-1+2*c/n)*w*(ed?1.02:1)];}));}
 const ca=Math.cos(ang),sa=Math.sin(ang),W=p=>[wx+p[0]*ca+p[2]*sa,y0+p[1],wz-p[0]*sa+p[2]*ca],c=hx('#8a9ab0'),f=[];for(let i=0;i<m;i++)for(let j=0;j<n;j++){const v=[g[i][j],g[i][j+1],g[i+1][j+1],g[i+1][j]].map(W),u=[0,1,2].map(k=>v[1][k]-v[0][k]),e=[0,1,2].map(k=>v[3][k]-v[0][k]),q=norm([u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]]),s=q[1]<0?-1:1;f.push({v:s<0?v.reverse():v,n:q.map(z=>z*s),c:i>=m-3?c.map(z=>Math.min(255,z*1.2)):c,s:1,fc:v[0],noInk:1});}
 out.push({cx:wx,cy:y0+.1,cz:wz,faces:f,sm:1});}
// 骨を動かして、描く点を作る（1コマに1回）
function hmSkinAll(L){const pr=hmProg();gl.useProgram(pr.p);gl.enable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,HM.tf);gl.bindBuffer(gl.ARRAY_BUFFER,null);for(const [o] of L){gl.uniform4fv(pr.u,o.B);gl.bindVertexArray(o.vs);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,o.out);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,o.nvAll);gl.endTransformFeedback();}gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.disable(gl.RASTERIZER_DISCARD);gl.bindVertexArray(null);gl.useProgram(PM.p);}
function hmDrawGL(L,model,opt){opt=opt||{};const u=PM.u,q=HM.ul;gl.useProgram(PM.p);gl.uniform1f(u.uAlpha,opt.alpha!=null?opt.alpha:GHOSTA);gl.uniform4fv(u.uTint,opt.tint||[0,0,0,0]);gl.uniform4fv(u.uPaint,[0,0,0,0]);gl.uniform1f(u.uPRef,0);gl.uniform1f(u.uDirt,0);gl.uniform1f(q.uHu,1);
 for(const [o,M] of L){gl.uniformMatrix4fv(u.uModel,false,M4.mul(model||MODEL_ID,M));gl.uniform4fv(q.uHA,o.U);gl.uniform1fv(q.uHY,o.Y);gl.bindVertexArray(o.vd);gl.drawElements(gl.TRIANGLES,o.cnt,gl.UNSIGNED_SHORT,0);if(PERF.on){PERF.calls++;PERF.tris+=o.cnt/3;if(PERF.main&&PERF.cat)PERF.byCat[PERF.cat]=(PERF.byCat[PERF.cat]||0)+o.cnt/3;}}
 gl.uniform1f(q.uHu,0);gl.bindVertexArray(null);}
{const _c=crewParts;crewParts=function(cr,out){const L=lookOf(cr);if(!gl||HM.st!==2){hmLoad();return _c.apply(this,arguments);}if(L.suit&&cr.pose!=='sleep'&&crewLow(cr).sp>=.8)return _c.apply(this,arguments);hmDraw(cr,out);};}
{const _d=dynMesh;dynMesh=function(name,parts){const m=_d.apply(this,arguments);m._hum=parts._hum||null;HMBUD=0;if(m._hum)hmSkinAll(m._hum);return m;};}
{const _m=drawMesh;drawMesh=function(m,model,opt){const r=_m.apply(this,arguments);if(m._hum)hmDrawGL(m._hum,model,opt);return r;};}
/* ---- 見た目の編集：男女・身長・体型 ---- */
const HMFEM=new Set(['ミナ','ユイ','アキ','ダリア','フェイ','ハナ','マオ','ニナ','オルガ','リン','サヤ','ヴェラ','ヨナ','ノア']);
{const O=Object.assign({},LOOKOPT);for(const k in O)delete LOOKOPT[k];LOOKOPT.sex=['男性','女性'];for(const k in O)if(k!=='build')LOOKOPT[k]=O[k];LOOKN.sex='性別';Object.defineProperty(LOOKOPT,'build',{value:O.build});/* 体つきは選ぶ欄には出さないが、おまかせで使う */}
// 今までの乗組員：名前・髪型・ひげから男女を、体つきから身長と体型を決める（いつでも変えられる）
const hmFill=(L,fem,R)=>{L.sex=fem?1:0;const b=L.build|0;L.ht=Math.max(150,Math.min(200,Math.round((fem?160:172)+(R()-.5)*14+[0,-9,10,2][b])));L.wt=Math.round(([0,-10,45,-55][b]+(R()-.5)*30)/2)*2;if(fem)L.beard=0;};
{const _r=randomLook;randomLook=function(seed){const L=_r.apply(this,arguments),R=rng(((seed|0)*31+7)%2147483647),fem=R()<.5;if(L.build==null)L.build=[0,0,1,2,3][(R()*5)|0];hmFill(L,fem,R);L.face=hmFaceR(R);if(fem&&(L.hairStyle===3||L.hairStyle===4)&&R()<.8)L.hairStyle=[1,2,5][(R()*3)|0];if(!fem&&(L.hairStyle===1||L.hairStyle===5)&&R()<.6)L.hairStyle=[0,4,2][(R()*3)|0];return L;};}
{const _l=lookOf;lookOf=function(cr){const nw=!cr.look,old=!nw&&cr.look.ht==null,L=_l.apply(this,arguments);if(nw||old||L.ht==null){const R=rng(((cr.id|0)*977+(cr.name||'').length*31+11)%2147483647),kn=HMFEM.has(cr.name)?1:NAMES.includes(cr.name)||['ゴウ','テツ'].includes(cr.name)?0:-1;hmFill(L,kn>=0?kn:L.beard?0:[1,2,5].includes(L.hairStyle)?1:0,R);for(const k in LOOKOPT)if(L[k]==null)L[k]=0;}if(!L.face)L.face=hmFaceR(rng(((cr.id|0)*613+(cr.name||'').length*97+29)%2147483647));return L;};}
/* 編集の絵：本当の体を描く。なぞると回る */
let HMYAW=.45;const HMV={w:0,h:0,rb:[]};
function hmShot(cr,cv){const W=cv.width,H=cv.height,o=hmGet(cr,0,1),b=HM.b,p={kind:'stand',ab:o.ab};hmPlace(o,cr,p);const L0=lookOf(cr);{const i=b.bi.head*12,q=b.J(o.P,'head'),B=o.B;cr._hs=B[i+4]*q[0]+B[i+5]*q[1]+B[i+6]*q[2]+B[i+7]+.035*L0.ht/172;}const fb0=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),cc=gl.getParameter(gl.COLOR_CLEAR_VALUE);
 if(HMV.w!==W||HMV.h!==H){for(const k of['f0','f1'])if(HMV[k])gl.deleteFramebuffer(HMV[k]);HMV.rb.splice(0).forEach(r=>gl.deleteRenderbuffer(r));const rb=(fm,ms)=>{const r=gl.createRenderbuffer();HMV.rb.push(r);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,fm,W,H);return r;},fb=ms=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb(gl.RGBA8,ms));if(ms)gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb(gl.DEPTH_COMPONENT24,ms));return f;};HMV.f0=fb(4);HMV.f1=fb(0);HMV.w=W;HMV.h=H;}
 hmSkinAll([[o]]);const u=PM.u,sv={};for(const k of['uVP','uLand','uFogOn','uLight','uEye','uClip','uLD','uNight'])if(u[k])sv[k]=gl.getUniform(PM.p,u[k]);
 const fc=HMTAB?1:0,hy=cr._hs||1.5,f=.26,d=(fc?.185*L0.ht/172:1.07)/Math.tan(f/2),e=[d,fc?hy+.02:1.12,0],asp=W/H,t=1/Math.tan(f/2),n=fc?.1:.5,z=d+4,fw=norm([-d,fc?0:1.0-e[1],0]),U=[fw[1],-fw[0],0];
 const V4=new Float32Array([0,U[0],-fw[0],0, 0,U[1],-fw[1],0, -1,0,0,0, 0,-(U[0]*e[0]+U[1]*e[1]),fw[0]*e[0]+fw[1]*e[1],1]),PR=new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(z+n)/(n-z),-1, 0,0,2*z*n/(n-z),0]);
 gl.bindFramebuffer(gl.FRAMEBUFFER,HMV.f0);gl.viewport(0,0,W,H);gl.clearColor(.30,.28,.25,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);const set=(k,...v)=>{if(u[k])gl['uniform'+v.length+'f'](u[k],...v);};gl.uniformMatrix4fv(u.uVP,false,M4.mul(PR,V4));set('uLight',1.12,1.1,1.06);set('uEye',...e);set('uLD',.62,.64,.45);set('uLand',0);set('uFogOn',0);set('uClip',0);set('uNight',0);
 hmDrawGL([[o,fc?M4.mul(axisRot([0,1,0],HMYAW),new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,-.045,0,0,1])):axisRot([0,1,0],HMYAW)]],MODEL_ID,{alpha:1});
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,HMV.f0);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,HMV.f1);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,HMV.f1);const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb0);gl.viewport(...vp);gl.clearColor(...cc);for(const k in sv){const v=sv[k];if(k==='uVP')gl.uniformMatrix4fv(u[k],false,v);else if(v.length===3)gl.uniform3fv(u[k],v);else if(v.length==null)gl.uniform1f(u[k],v);}
 const g=cv.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;g.putImageData(im,0,0);}
{const _p=lookPortrait;lookPortrait=function(cv,cr){const L=lookOf(cr);cv.style.alignSelf='flex-start';hmRows(cv,cr);if(L.suit&&!HMTAB)return _p.apply(this,arguments);if(!gl||HM.st!==2){hmLoad();_p.apply(this,arguments);const t=setInterval(()=>{if(!cv.isConnected)clearInterval(t);else if(HM.st===2){clearInterval(t);lookPortrait(cv,cr);}},250);return;}
  {const h=HMTAB?480:640;if(cv.width!==400||cv.height!==h){cv.style.width='200px';cv.style.height=h/2+'px';cv.width=400;cv.height=h;}}{const N=innerWidth<600,H=HMTAB?240:320,M=Math.max(150,innerHeight-70);cv.style.position='sticky';cv.style.objectFit='contain';cv.style.background='rgb(76,71,64)';cv.style.top=N?'-14px':'0';cv.style.width=N?'100%':'200px';cv.style.height=Math.min(H,N?(HMTAB?210:230):M)+'px';}cv.style.zIndex='2';cv.style.touchAction='pan-y';cv.style.cursor='grab';cv.title='なぞると回ります';hmShot(cr,cv);if(!cv._hm){cv._hm=1;let x=null;cv.onpointerdown=e=>{x=e.clientX;cv.setPointerCapture(e.pointerId);};cv.onpointermove=e=>{if(x==null)return;HMYAW+=(e.clientX-x)*.012;x=e.clientX;hmLater(cv,cr);};cv.onpointerup=cv.onpointercancel=()=>{x=null;};}};}
const hmLater=(cv,cr)=>{if(!cv._q)cv._q=requestAnimationFrame(()=>{cv._q=0;if(cv.isConnected&&HM.st===2&&(HMTAB||!lookOf(cr).suit))hmShot(cr,cv);});};
const hmWt=w=>w<-55?'やせ':w<-14?'細め':w<=14?'ふつう':w<=55?'太め':'太い';
let HMZ=null,HMTAB=0,HMG=0;{const _o=openLookEditor;openLookEditor=function(cr){const L=lookOf(cr);HMZ={ht:L.ht,wt:L.wt,face:Object.assign({},L.face)};HMTAB=0;HMYAW=.45;return _o.apply(this,arguments);};}
function hmRows(cv,cr){const L=lookOf(cr),b=document.querySelector('[data-lk="sex"]');if(!b||document.querySelector('[data-hm]'))return;document.querySelectorAll('#crewBox [data-lk]').forEach(e=>{e.parentElement.style.flexWrap='wrap';e.style.minWidth='34px';e.style.minHeight='40px';});const T={ht:v=>v+'cm',wt:hmWt},Z=HMZ||{ht:L.ht,wt:L.wt};
 const row=(k,n,a,z,st)=>`<div data-hm="${k}" style="display:flex;align-items:center;gap:6px;margin:5px 0;flex-wrap:wrap"><span style="width:5.2em;flex:none;color:var(--dim)">${n}</span><b style="width:3.6em;font-variant-numeric:tabular-nums">${T[k](L[k])}</b><input type="range" aria-label="${n}" min="${a}" max="${z}" step="${st}" value="${L[k]}" style="flex:1;min-width:${innerWidth<600?215:120}px;height:40px;accent-color:var(--ac)"><button style="min-height:40px">↺ 最初に</button></div>`;
 b.parentElement.insertAdjacentHTML('afterend',row('ht','身長',150,200,1)+row('wt','体型',-100,100,2));
 for(const k of['ht','wt']){const e=document.querySelector(`[data-hm="${k}"]`),i=e.querySelector('input'),up=()=>{L[k]=+i.value;e.querySelector('b').textContent=T[k](L[k]);hmLater(cv,cr);};i.oninput=up;e.querySelector('button').onclick=()=>{i.value=Z[k];up();};}
 hmFaceUi(cv,cr,b);}
/* 顔の編集：「体と服」「顔」を切り替え、顔は部分ごとに並べる */
function hmFaceUi(cv,cr,b){const L=lookOf(cr),col=b.parentElement.parentElement,rowOf=k=>{const e=document.querySelector(`[data-lk="${k}"]`);return e&&e.parentElement;},f=L.face||(L.face={}),F0=(HMZ&&HMZ.face)||{};
 const on='background:var(--ac);color:#2a1a08;font-weight:700;',tab=document.createElement('div');tab.dataset.hmt='1';tab.style.cssText='display:flex;gap:6px;margin-bottom:8px';tab.innerHTML=['体と服','顔'].map((n,i)=>`<button data-t="${i}" style="flex:1;min-height:40px;font-size:14px;${HMTAB===i?on:''}">${n}</button>`).join('');col.prepend(tab);
 const box=document.createElement('div');box.dataset.hmf='1';if(innerWidth>760)box.style.minHeight='520px';col.append(box);const FR=['skin','hair','hairStyle','beard','eyes'];
 const show=()=>{tab.querySelectorAll('button').forEach((e,i)=>e.style.cssText=`flex:1;min-height:40px;font-size:14px;${HMTAB===i?on:''}`);const keep=new Set(FR.map(rowOf));for(const e of col.children)if(e!==tab&&e!==box&&!e.querySelector('#lookName'))e.style.display=HMTAB&&!keep.has(e)?'none':e.dataset.hmt?'':'flex';if(HMTAB)for(const e of col.children)if(keep.has(e)&&HMG!==HMF.length)e.style.display='none';box.style.display=HMTAB?'':'none';};
 const nm=(t,v)=>t[2]===0?(v<4?'なし':v<35?'少し':v<70?'ふつう':'多い'):v===0?'ふつう':(Math.abs(v)<35?'少し':'')+(v<0?t[2]:t[3]);
 const fill=()=>{const G=HMF[HMG];box.innerHTML=`<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">${[...HMF.map(g=>g[0]),'髪・ひげ'].map((n,i)=>`<button data-g="${i}" style="min-height:40px;min-width:48px;font-size:14px;${HMG===i?on:''}">${n}</button>`).join('')}</div>`+(G?G[1].map(t=>{const [k,n,a]=t;
   if(Array.isArray(a))return`<div data-fk="${k}" style="display:flex;align-items:center;gap:6px;margin:6px 0;flex-wrap:wrap"><span style="width:6.6em;flex:none;color:var(--dim)">${n}</span>${a.map((c,i)=>c[0]==='#'?`<button data-c="${i}" aria-label="${n}${i+1}" style="width:40px;height:40px;padding:0;border-radius:8px;background:${c};${(f[k]|0)===i?'outline:2px solid var(--ac);outline-offset:1px':''}"></button>`:`<button data-c="${i}" style="min-height:40px;font-size:13px;${(f[k]|0)===i?on:''}">${c||'自然'}</button>`).join('')}</div>`;
   return`<div data-fk="${k}" style="display:flex;align-items:center;gap:6px;margin:5px 0;flex-wrap:wrap"><span style="width:6.6em;flex:none;color:var(--dim)">${n}</span><b style="width:6.4em;flex:none;font-size:13px">${nm(t,f[k]|0)}</b><input type="range" aria-label="${n}" min="${a===0?0:-100}" max="100" step="2" value="${f[k]|0}" style="flex:1;min-width:${innerWidth<600?215:120}px;height:40px;accent-color:var(--ac)"><button style="min-height:40px">↺ 最初に</button></div>`;}).join(''):'')+
   `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"><button data-a="rnd" style="min-height:40px">🎲 顔だけおまかせ</button><button data-a="zero" style="min-height:40px">ふつうの顔に</button><button data-a="back" style="min-height:40px">↺ 顔を全部最初に</button></div>`;
  box.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>{HMG=+e.dataset.g;fill();show();});
  box.querySelectorAll('[data-fk]').forEach(e=>{const k=e.dataset.fk,t=HMFD[k],i=e.querySelector('input');if(!i){e.querySelectorAll('[data-c]').forEach(c=>c.onclick=()=>{f[k]=+c.dataset.c;fill();hmLater(cv,cr);});return;}const up=()=>{f[k]=+i.value;if(Math.abs(f[k])<4&&t[2]!==0)f[k]=0;e.querySelector('b').textContent=nm(t,f[k]);hmLater(cv,cr);};i.oninput=up;e.querySelector('button').onclick=()=>{i.value=F0[k]|0;up();};});
  box.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{const a=e.dataset.a,n=a==='rnd'?hmFaceR(Math.random):a==='back'?F0:{};for(const k of HMFK)f[k]=n[k]|0;fill();hmLater(cv,cr);});};
 tab.querySelectorAll('button').forEach(e=>e.onclick=()=>{const t=+e.dataset.t;if(t===HMTAB)return;HMTAB=t;HMYAW=t?.35:.45;show();lookPortrait(cv,cr);});fill();show();}
hmLoad();
// いなくなった人の形を捨てる
afterLoad(()=>setInterval(()=>{if(!gl)return;const ids=new Set(crew.map(c=>String(c.id)));for(const [k,o] of HM.P){const s=String(k),e=s.endsWith('e');if(e?!document.querySelector('[data-hm]'):!ids.has(s)){hmFree(o);HM.P.delete(k);}}},5000));
