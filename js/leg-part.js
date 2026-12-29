'use strict';
/* ==== 脚の部分を1つずつ動かす・回す（作者の指示 2026-12-26「脚パーツのすべての部分を回転移動できるようにする」） ====
   ・部分：付け根・太もも・関節・すね・足先の節・つま先・節ごとの装甲・油圧の筒1本ずつ・車体とのつなぎ。どの脚の形でも、描いている部品の名前（LZM）から決まるので、新しい形は LZM に合わせれば何もしなくてよい
   ・データは脚ごとの CFG.legs.P[].pm＝{部分:{o:[前後,高さ,左右],r:[水平,前後,左右],u:1}}。o・r は、付け根側の部分が動いたあとの向きから見た値（付け根側を回しても、先の形が崩れない）。大きさは今までの pz
   ・ふつうは、動かした部分から先が付いてくる。u:1 は、その部分だけが動く
   ・足の裏は地面に着いたまま：回して足が浮く・めりこむ分は、脚が届く所まで曲げて合わせ（e）、残りはつま先を地面の高さに置き、つなぎの棒でつなぐ（ty と lzBars）。つま先そのものの上げ下げと向きは、作者が決めたとおりにする
   ・歩くとき：止まった姿で1回調べた動き（L）を、その部分の向きに合わせて掛けるので、歩いても部分と一緒に動く
   legs-late.js のあとに読む。選ぶ・小窓は leg-part-ui.js ==== */
const LEGP={rest:false,re:0,y0:null,st:null,R:null,vm:null,k:'',ram:-1,mem:new Map()};
const LPORD=['strut','hip','thigh','knee2','thigh2','knee','shin','ankle','end','toe','la0','la3','la1','la2'];
const lpHas=p=>!!(p&&p.pm&&Object.keys(p.pm).some(k=>p.pm[k]&&(p.pm[k].o||p.pm[k].r)));
// 部品の名前から部分へ
function lpKey(n){if(/^(foot|footC|footH|wheel|plate|twh|ubox2?|uarm|uyel|ubolt)$/.test(n))return'toe';if(n[0]==='l'&&n[1]==='a')return LQ2?'la3':n;if(n==='barrel'||n==='rod')return'ram'+LEGP.ram;
  let p=LZM[n];if(!p)return'';if(LQ2)p={thigh:'thigh2',knee:'knee2'}[p]||p;if(n==='j1'&&LZG&&LZG.lm)p='knee2';return p;}
// 付け根側のとなり
function lpPar(k){const lm=LZG&&LZG.lm,mj=!lm&&legMJ()!=null;return{thigh:'hip',knee:mj?'thigh2':'thigh',knee2:lm?'thigh2':'thigh',thigh2:lm?'knee':'knee2',shin:lm?'knee2':'knee',ankle:'shin',end:'ankle',toe:'end',la0:'thigh',la1:'shin',la2:'end',la3:'thigh2'}[k]||'';}
const lpLen=(M,i)=>Math.hypot(M[i],M[i+1],M[i+2])||1;
// 向きだけの行列（長さは sc にそろえる）と、その逆
const lpF=(X,sc)=>{const M=new Float32Array(X);for(const i of[0,4,8]){const l=lpLen(X,i)/sc;M[i]/=l;M[i+1]/=l;M[i+2]/=l;}return M;};
const lpInv=(F,sc)=>{const M=M4.id(),q=sc*sc;for(let i=0;i<3;i++)for(let j=0;j<3;j++)M[i*4+j]=F[j*4+i]/q;for(let i=0;i<3;i++)M[12+i]=-(M[i]*F[12]+M[4+i]*F[13]+M[8+i]*F[14]);return M;};
const lpRot=A=>{const M=A?lpF(A,1):M4.id();M[12]=M[13]=M[14]=0;return M;};
const lpAng=r=>fpM({r},[0,0,0])||M4.id();
const lpMul=(a,b)=>a?b?M4.mul(a,b):a:b;
function lpBegin(q){const pm=q.p&&q.p.pm||{};LEGP.ram=-1;if(LEGP.rest)return{rest:1,pm,C:{},D:{},E:{},L:{},Q:{},ty:0};const R=LEGP.R&&LEGP.R.get(q.x+','+q.z);return R?{pm,C:{},D:{},L:R.L,ty:R.ty,dy:R.dy,sh:R.sh}:null;}
// 歩幅いっぱいで脚が届かないとき、足首とつま先の間を、伸び縮みする軸でつなぐ
function lpShaft(a,b,sc,u){const M=LEGM&&LEGM.barrel,q=LQ,q2=LQ2;if(!M||!LZG)return;const d=v3.sub(b,a),l=Math.hypot(...d);if(l<1e-3)return;const x=d.map(v=>v/l),t=Math.abs(v3.dot(x,u))<.9?u:[LEGP.vm[0]/sc,LEGP.vm[1]/sc,LEGP.vm[2]/sc],z=norm(v3.cross(x,t)),y=v3.cross(z,x),w=LZG.w[2]*sc,e=w*.35,L=l+2*e;
  if(!M.lpr){let r=0;for(const p of LZP.get(M)||[])for(const f of p.faces||[])for(const v of f.v)r=Math.max(r,Math.hypot(v[1],v[2]));M.lpr=r||.1;}const k=w*.3/M.lpr;
  LQ=null;try{drawMesh(M,new Float32Array([x[0]*L,x[1]*L,x[2]*L,0,y[0]*k,y[1]*k,y[2]*k,0,z[0]*k,z[1]*k,z[2]*k,0,a[0]-x[0]*e,a[1]-x[1]*e,a[2]-x[2]*e,1]));if(CBREC&&CBREC.length)CBREC[CBREC.length-1].pt='toe';}finally{LQ=q;LQ2=q2;}}
function lpCum(st,k,X,m){if(k in st.C)return;const par=lpPar(k),sc=st.rest?1:lpLen(LEGP.vm,0);let A=null,RA=null;if(par){lpCum(st,par,X);A=st.D[par];if(st.rest)RA=st.E[par];}
  if(k==='toe'){// つま先：足首がずれた分だけ水平に付いていき、高さは地面、向きは水平のまま
    const P=[X[12],X[13],X[14]],d=A?v3.sub(lgPt(A,P),P):[0,0,0];if(st.rest){st.P0=P;st.dy=d[1];st.yr=RA?lgPt(RA,P)[1]:P[1];st.ty=LEGP.y0==null?0:LEGP.y0-P[1];A=A||st.ty?M4.tr(d[0],st.ty,d[2]):null;}
    else if(A||st.ty){const V=LEGP.vm,u=[V[4]/sc,V[5]/sc,V[6]/sc],dv=v3.dot(d,u),lf=clamp((LEGST.lf||0)*1.5,0,1)/* 上げている間は、足首に付いたまま */,pin=(st.ty+(bipT()?(LEGST.sh||0)-(st.sh||0):0))*sc,h=Math.max(pin*(1-lf)+(dv+(st.ty-st.dy)*sc)*lf,bipT()?pin-(LEGST.lm||0)*sc*.8:-1e9)-dv;A=M4.tr(d[0]+u[0]*h,d[1]+u[1]*h,d[2]+u[2]*h);if(!LZREC&&Math.abs(h-(st.ty-st.dy)*sc)>.03*sc)lpShaft(v3.add(P,d),lgPt(A,P),sc,u);}RA=null;}
  const T=st.pm[k],on=T&&(T.o||T.r);let C=A;
  if(st.rest){const Q=st.Q[k]=lpRot(A);let E=RA;if(on){const F=lpF(X,1),B=lpMul(A,F),pl=k[0]==='l'&&k[1]==='a'?[(m&&m.lzL||0)/2*lpLen(X,0),0,0]:k.startsWith('ram')?[lpLen(X,0)*.86,0,0]:[0,0,0],Qi=lpInv(Q,1),Rm=M4.mul(Q,M4.mul(lpAng(T.r||[0,0,0]),Qi)),o=m4dir(Q,T.o||[0,0,0]);
      const at=(b,w)=>{const p=lgPt(b,pl);return M4.mul(M4.tr(p[0]+w[0],p[1]+w[1],p[2]+w[2]),M4.mul(Rm,M4.tr(-p[0],-p[1],-p[2])));},V=at(B,o);C=lpMul(V,A);E=lpMul(at(lpMul(RA,F),[0,0,0]),RA);st.L[k]=M4.mul(lpInv(B,1),M4.mul(V,B));}
    st.E[k]=T&&T.u?RA:E;}
  else if(on&&st.L[k]){const F=lpF(X,sc);C=lpMul(A,M4.mul(F,M4.mul(st.L[k],lpInv(F,sc))));}
  st.C[k]=C;st.D[k]=T&&T.u?A:C;}
lzMove=function(n,X,m){if(n==='mount')LEGP.st=lpBegin(LQ);else if(n==='barrel')LEGP.ram++;const k=LEGP.k=lpKey(n),st=LEGP.st;if(!st||!k)return X;lpCum(st,k,X,m);const C=st.C[k];return C?M4.mul(C,X):X;};
// 油圧の筒の両端は、付いている部分と一緒に動く
lqP=function(k,p){const C=LEGP.st&&LEGP.st.C[k];return C?lgPt(C,p):p;};
{const _d=lzDts;lzDts=function(G,q){const R=!LEGP.rest&&LEGP.R&&LEGP.R.get(q.x+','+q.z);return _d.apply(this,arguments)-(LEGP.rest?LEGP.re:R?R.e:0);};}
/* 止まった姿で1本を調べる：L＝部分ごとの動き、Q＝付け根側が動いたあとの向き、e＝足を地面へ届かせる分、ks＝この脚にある部分 */
let lpDraw=null;
function lpRest(c0,q){const p=q.p||{},key=JSON.stringify([c0,q.x,q.z,q.s,q.a,q.t,p.pm,p.pz&&p.pz.toe,p.ls||p.la,FRONT,LZG?LZG.hip:0,LZG?LZG.drop:0,legClear()]);let R=LEGP.mem.get(key);if(R)return R;
  const S=Object.assign({},LEGST),g0=GGF,b0=VT.bob,r0=LZREC,l0=legGeom,sv=[LEGP.rest,LEGP.re,LEGP.y0,LEGP.st,LEGP.vm,LZG,LQ,LQ2,LEGP.ram,LEGP.k],off=(legCfg().wh||0)*.12*legClear(),mx=(LZG?LZG.len[0]+LZG.len[1]:4)*1.5;let st=null,fin=0;
  legGeom=function(){const G=l0.apply(this,arguments);G.pts=G.pts.filter(o=>o.x===q.x&&o.z===q.z);return G;};LEGP.rest=true;LEGP.re=0;LEGP.y0=null;LEGP.vm=M4.id();GGF=null;
  try{for(let i=0;i<8;i++){Object.assign(LEGST,{amp:0,off,ff:0,gd:{}});VT.bob=off;LZREC=[];lpDraw(LEGP.vm);st=LEGP.st;if(!st||!st.P0)break;if(LEGP.y0==null)LEGP.y0=st.P0[1];const er=st.yr-LEGP.y0,e=LEGP.y0-st.P0[1];if(fin)break;if(Math.abs(e-LEGP.re)>.01&&Math.abs(er)>=.004){LEGP.re=e;fin=1;continue;}/* 脚が届かない分は、届いた所までにする */if(Math.abs(er)<.004||i>=6)break;LEGP.re=clamp(LEGP.re+er,-mx,mx);}
    R=!st?{L:{},Q:{},ty:0,dy:0,sh:0,e:0,ks:[]}:{L:st.L,Q:st.Q,ty:st.ty||0,dy:st.dy||0,sh:LEGST.sh||0,e:LEGP.re,ks:Object.keys(st.C)};}
  finally{legGeom=l0;Object.assign(LEGST,S);GGF=g0;VT.bob=b0;LZREC=r0;[LEGP.rest,LEGP.re,LEGP.y0,LEGP.st,LEGP.vm,LZG,LQ,LQ2,LEGP.ram,LEGP.k]=sv;}
  if(LEGP.mem.size>200)LEGP.mem.clear();LEGP.mem.set(key,R);return R;}
const lpC0=c=>Object.assign({},c,{P:0});
{const _d=drawLegs;lpDraw=function(VM){return _d(VM);};drawLegs=function(VM){const G=legGeom(),M=G.pts.filter(q=>lpHas(q.p)),k=LEGP.R,v=LEGP.vm;LEGP.vm=VM;LEGP.st=null;LEGP.R=null;
  try{if(M.length){LZG=G;const c0=lpC0(G.c),R=new Map();for(const q of M)R.set(q.x+','+q.z,lpRest(c0,q));LEGP.R=R;}return _d.apply(this,arguments);}finally{LEGP.R=k;LEGP.vm=v;LEGP.st=null;}};}
