/* ================= ルーメのクレーターの中：太い管と、大きな丸屋根 =================
   作者の指示 2026-12-26「クレーター内部の太い配管などのディティールをブラッシュアップし、ドームも含めすべての建築をイラストから忠実になるよう」（絵 IMG_1235）
   ・管：曲がりはなめらかに。つなぎ目は低い帯をまばらに、曲がりと端に厚いつば。青みの灰色の鋼。下は影とすす、上は砂。支えは2本の脚と、管を受ける台
   ・丸屋根：縦の溝で分かれた18枚のふくらみ、波形に垂れたすそ、丸い窓の列（下ほど密）、てっぺんは低い輪が重なる。柱は太さも間もふぞろいで、管と細い柱が束になり、奥は暗い
   通り道の表は js/lume-plan.js の LCP。E＝{face,efc,ghT,obox,PB,L,Z,R}（map.js の lumParts から渡す） */
const lmH=c=>Array.isArray(c)?c:hx(c),lmM=(c,k)=>lmH(c).map(v=>clamp(v*k,0,255)),lmX=(a,b,t)=>lerp3(lmH(a),lmH(b),clamp(t,0,1)),lmN=v=>{const l=Math.hypot(...v)||1;return v.map(e=>e/l);};
// 点ごとの向きと色を持つ面を足す。N・C＝点ごとの向き・色、m＝素材（10 鋼・11 古びたコンクリート）
function lmF(E,V,ref,N,C,m){const f=wlm(m||0,()=>E.face(V,C?C[0]:'#888',ref));if(N)f.pn=N;if(C)f.pc=C.map(lmH);return f;}
const lmRd=(x,z)=>Math.min(lumRoadD(x,z),lumRampD(x,z));/* 道の表と坂。支えはこの外に立てる */
const LMP=['#aab5c8','#7f8aa0'];
/* 管。P＝点の列、r＝太さ、o：{c 色, n 角数, jn つなぎ目の間, fl0・fl1 端の厚いつばとふた, wk 上の点検の通路, sp 支えを立てる, nb 道の表に入れない} */
function* lmTube(E,P,r,o){o=o||{};const FL=-E.Z.D,n=P.length,N=o.n||(r>=11?18:r>4?12:7),T=[],S=[],U=[],D=[0];
  for(let k=0;k<n;k++)T.push(lmN([0,1,2].map(i=>P[Math.min(n-1,k+1)][i]-P[Math.max(0,k-1)][i])));
  for(let k=1;k<n;k++)D.push(D[k-1]+Math.hypot(...[0,1,2].map(i=>P[k][i]-P[k-1][i])));
  // 輪の向き：前の輪からねじれないように運ぶ
  {let s=lmN([T[0][2],0,-T[0][0]]);if(Math.hypot(T[0][0],T[0][2])<1e-3)s=[1,0,0];for(let k=0;k<n;k++){const t=T[k],d=s[0]*t[0]+s[1]*t[1]+s[2]*t[2];s=lmN(s.map((v,i)=>v-t[i]*d));S.push(s);U.push([s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]].map(v=>-v));}}
  if(!o.nb)for(let k=0;k+1<n;k++){const a=P[k],b=P[k+1],m=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/6)||1;for(let j=0;j<m;j++){const t=j/m,y=a[1]+(b[1]-a[1])*t,hl=Math.hypot(b[0]-a[0],b[2]-a[2])||1;if(y>FL-r)LUM.PP.push([a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,r,y-r-FL,(b[0]-a[0])/hl,(b[2]-a[2])/hl]);if(y-r<FL+5.2)LUM.PB.push(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,r);if(y-r<FL+12)E.PB.push(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,r);}}
  const c0=o.c||LMP[0],c1=o.c?lmM(o.c,.7):LMP[1],dir=(k,i)=>{const a=i/N*6.2832;return[0,1,2].map(e=>S[k][e]*Math.cos(a)+U[k][e]*Math.sin(a));},pt=(k,i,q,s)=>{const d=dir(k,i);return[0,1,2].map(e=>P[k][e]+d[e]*q+(s?T[k][e]*s:0));};
  const col=(p,d,k)=>{const up=d[1],w=fbm(p[0]/34,p[2]/34+p[1]/17,3131,2),ru=clamp((fbm(p[0]/19+3,p[2]/19+p[1]/9,3137,2)-.24)*2.4,0,.34);let q=lmX(c1,c0,.5+up*.42+w*.7);q=lmX(q,'#7b4b35',ru*(o.c?.4:1));q=lmX(q,'#3a3a40',clamp(-up*.55-.05,0,.5));return lmM(lmX(q,'#c2a57e',clamp((up-.8)*1.1,0,.14)),k||1);};
  const sf=(k0,q0,s0,k1,q1,s1,k)=>{for(let i=0;i<N;i++){const j=(i+1)%N,V=[pt(k0,i,q0,s0),pt(k0,j,q0,s0),pt(k1,j,q1,s1),pt(k1,i,q1,s1)],nn=[dir(k0,i),dir(k0,j),dir(k1,j),dir(k1,i)];lmF(E,V,P[k0].map((v,e)=>(v+P[k1][e])/2),nn,V.map((p,e)=>col(p,nn[e],k)),r>4?10:0);}};
  const lip=(k,q0,q1,s,g,c)=>{for(let i=0;i<N;i++){const j=(i+1)%N;E.face([pt(k,i,q0,s),pt(k,j,q0,s),pt(k,j,q1,s),pt(k,i,q1,s)],c||lmM(c1,.85),[0,1,2].map(e=>P[k][e]+T[k][e]*(s-g*4)));}};
  const cuff=(k,h,w,s)=>{const q=r+h,a=(s||0)-w/2,b=(s||0)+w/2;sf(k,q,a,k,q,b,.86);lip(k,r*.98,q,a,-1);lip(k,r*.98,q,b,1);};
  for(let k=0;k+1<n;k++){yield;if(D[k+1]-D[k]>.05)sf(k,r,0,k+1,r,0);}
  if(r>4){let nx=(o.jn||r*3.6)*.5;for(let k=1;k<n-1;k++){if(D[k]<nx)continue;yield;nx=D[k]+(o.jn||r*3.6);const big=Math.round(D[k]/(o.jn||r*3.6))%3===0;cuff(k,r*(big?.085:.035)+.12,r*(big?.26:.10)+.5);
    if(big&&r>=11){/* つばのボルトの頭 */for(let i=0;i<N;i+=2){const d=dir(k,i+.5),p=pt(k,i+.5,r*1.085+.1,0);E.box3(p,T[k],d,.55,.55,.5,lmM(c1,.55));}
      /* 点検のふた：横に付く四角い箱と取っ手の管 */if(E.R()<.6){const i=E.R()<.5?1:N/2-1,d=dir(k,i),p=pt(k,i,r,r*.7);E.box3(p,T[k],d,r*.34,r*.26,1.3,'#59616d');E.box3(pt(k,i,r+1.3,r*.7),T[k],d,r*.12,r*.18,.35,'#2e343b');}}}}
  if(o.cs)for(const d of[o.cs,o.cs+r*.55]){const k=D.findIndex(v=>v>=d);if(k>0)cuff(k,r*(d===o.cs?.20:.10)+.2,r*.30);}
  for(const[f,k,s]of[[o.fl0,0,-1],[o.fl1,n-1,1]])if(f){/* 厚いつばを2段と、くぼんだ暗いふた */cuff(k,r*.20,r*.34,s*r*.1);cuff(k,r*.12,r*.22,-s*r*.42);const q=s*r*.27;lip(k,r*.80,r*1.2,q,s,lmM(c1,.8));sf(k,r*.8,q,k,r*.8,q-s*r*.2,.4);E.face(Array.from({length:N},(_,i)=>pt(k,i,r*.8,q-s*r*.18)),f===2?'#4a525c':'#23272d',[0,1,2].map(e=>P[k][e]-T[k][e]*s*r));if(f===2)for(const[a,b]of[[.12,.7],[.7,.12]])E.box3(P[k].map((v,e)=>v+T[k][e]*(q-s*r*.18)),S[k],T[k].map(v=>v*s),r*a,r*b,r*.14,'#6d7683');}
  // 上の点検の通路と手すり
  if(o.wk)for(let k=0;k+1<n;k++){if(Math.abs(T[k][1])>.13||Math.abs(T[k+1][1])>.13)continue;yield;const W=r*.13,at=(k,w,h)=>[P[k][0]+S[k][0]*w,P[k][1]+r*1.1+h,P[k][2]+S[k][2]*w],m=[(P[k][0]+P[k+1][0])/2,P[k][1],(P[k][2]+P[k+1][2])/2];E.face([at(k,-W,0),at(k,W,0),at(k+1,W,0),at(k+1,-W,0)],'#77808b',m);for(const g of[-1,1]){E.face([at(k,W*g,-r*.13),at(k+1,W*g,-r*.13),at(k+1,W*g,0),at(k,W*g,0)],'#565f6b',m);E.face([at(k,W*g,1.05),at(k+1,W*g,1.05),at(k+1,W*g,1.2),at(k,W*g,1.2)],'#9a8a62',m);E.face([at(k,W*g,.55),at(k+1,W*g,.55),at(k+1,W*g,.64),at(k,W*g,.64)],'#6f6a5c',m);const p=at(k,W*g,-.1);yield*E.obox(p[0],p[2],0,.14,.14,p[1],p[1]+1.3,'#6f6a5c');}}
  // 支え：道の上には立てない。管にそって、道のない所までずらす
  if(o.sp!==0&&r>=8){let nx=r*2.2;for(let k=1;k<n-1;k++){if(D[k]<nx)continue;yield;let q=k;for(let j=0;j<n&&lmRd(P[q][0],P[q][2])<r*.9+5;j++)q=clamp(k+(j%2?-1:1)*((j>>1)+1),1,n-2);nx=D[k]+r*4.6;const p=P[q],g=E.ghT(p[0],p[2]);if(p[1]-r-g<3||p[1]-g>70||lmRd(p[0],p[2])<r*.9+4)continue;
    const an=Math.atan2(T[q][2],T[q][0]),ca=Math.cos(an),sa=Math.sin(an),yb=p[1]-r*.62,CO='#8f9298';for(const s of[-1,1]){const x=p[0]-sa*s*r*.62,z=p[2]+ca*s*r*.62;yield*E.obox(x,z,an,r*.42,r*.30,g-1,yb,CO);yield*E.obox(x,z,an,r*.62,r*.48,g-1,g+2.2,'#75787e');}
    yield*E.obox(p[0],p[2],an,r*.5,r*1.75,p[1]-r*1.12,p[1]-r*.72,'#7d8188');E.PB.push(p[0],p[2],r*.9);}}}
// 床へ潜る端：曲がって下り、丸い台の中へ入る
function lmDive(E,P,r){const n=P.length,a=P[n-2],b=P[n-1],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,ux=(b[0]-a[0])/l,uz=(b[2]-a[2])/l,B=r*1.5,g=E.ghT(b[0]+ux*B,b[2]+uz*B);for(let k=1;k<=7;k++){const t=k/7*Math.PI/2;P.push([b[0]+ux*Math.sin(t)*B,b[1]-(1-Math.cos(t))*B,b[2]+uz*Math.sin(t)*B]);}
  const q=P[P.length-1],x=q[0],z=q[2];if(q[1]>g-2)P.push([x+ux*.01,g-3,z+uz*.01]);const M=20,R0=r*1.55,ring=(q0,y0,q1,y1,c)=>{for(let i=0;i<M;i++){const w=t=>[Math.cos(t/M*6.2832),Math.sin(t/M*6.2832)],u=w(i),v=w(i+1);wlm(11,()=>E.face([[x+u[0]*q0,y0,z+u[1]*q0],[x+v[0]*q0,y0,z+v[1]*q0],[x+v[0]*q1,y1,z+v[1]*q1],[x+u[0]*q1,y1,z+u[1]*q1]],c,[x,g-20,z]));}};
  ring(R0,g-2,R0,g+1.6,'#8d8f92');ring(R0,g+1.6,r*1.22,g+1.7,'#a3a5a6');ring(r*1.22,g+1.7,r*1.2,g+3.6,'#7b7f86');ring(r*1.2,g+3.6,r*.95,g+3.7,'#5a6069');E.PB.push(x,z,R0);LUM.PB.push(x,z,R0);LUM.PP.push([x,z,R0,0,1,0]);return P;}
function* lmPipes(E){const FL=-E.Z.D;for(const q of LCP){let P=lhCurve(q.p,q.r>=14?6:5).map(p=>{const w=E.L(p[0],p[1]);return[w[0],FL+p[2],w[1]];});if(q.dv&2){P=lmDive(E,P.reverse(),q.r).reverse();}if(q.dv===1)P=lmDive(E,P,q.r);yield*lmTube(E,P,q.r,{wk:q.n==='C',fl0:q.dv===1?1:0,fl1:q.fl,cs:q.cs});}
  // 黄色い細い管（絵の橙の線）：通りの上を低くまたぐ
  for(const p of[[[60,96,20],[20,104,14],[-60,100,12],[-120,120,12],[-190,150,12]],[[70,-92,20],[20,-100,13],[-10,-150,13],[-30,-176,13]],[[62,20,20],[30,16,13],[-20,18,13],[-110,24,12],[-170,30,12]],[[84,170,18],[40,214,13],[20,250,13],[40,300,12]]]){const P=lhCurve(p,7).map(q=>{const w=E.L(q[0],q[1]);return[w[0],FL+q[2],w[1]];}),l=P[P.length-1];P.push([l[0]+.5,l[1]-1.5,l[2]+.5],[l[0]+.6,FL-1,l[2]+.6]);yield*lmTube(E,P,1.15,{c:'#c08f3a',sp:0});for(let k=4;k<P.length-2;k+=4){const g=E.ghT(P[k][0],P[k][2]);if(lumRoadD(P[k][0],P[k][2])<5.5)continue;yield*E.obox(P[k][0],P[k][2],0,.5,.5,g-1,P[k][1]-.8,'#5d646e');}}}
// ================= 丸屋根 =================
/* 傘の下側と胴は、絵 IMG_1235 を拡大して読み取った並びで作る（作者の指示 2026-12-27「ドームの傘の下側と胴の部分を、イラストから徹底的に詳細を観察して」）：
   ・すそ：丸く垂れた舌と、くり抜いたアーチの口が交互に並ぶ（22組）。口は二重の厚いふちどり。ところどころ口の代わりに、横すじの入った箱の板が垂れる
   ・口の上：扇形に並ぶ細い縦のすきまと肋。その上に、間かくのそろった丸い窓の列。上の段ほどまばらで小さい
   ・口の奥：ほとんど黒いくぼみ。二つ並んだ細長いアーチのふちだけが見える
   ・柱：口の両わきから、明るく細い柱が床まで下りる。上はらっぱのように広がってすそへつながり、中ほどは内へ反り、足もとで外へ開く。間には暗い青の管の束
   ・胴の下半分：柱の間に、暖かい灰色の建物と機械が、ふぞろいの高さで詰まる（横すじの板・窓・はしご）。柱から柱へ細い線が垂れる
   ・足もと：根のような控えと、崩れた箱 */
const LDL=22,LDP=[[.995,-16],[1.012,-6],[1.024,6],[1.012,22],[.966,40],[.885,57],[.765,73],[.61,86],[.45,94.5],[.30,99],[.27,99.6]];
function* lmDome(E){const Z=E.Z,[cx,cz]=E.L(Z.DU,0),DR=Z.DR,y0=-Z.D+Z.CH,FL=-Z.D,S=lhCurve(LDP.map(p=>[p[0],p[1]/100,0]),.05),R=E.R,sm=x=>x*x*(3-2*x),TP=6.28318531,PI2=TP/LDL,rr_=(a,b)=>a+(b-a)*R();
  const prof=h=>{h/=100;let k=0;while(k<S.length-2&&S[k+1][1]<h)k++;const t=clamp((h-S[k][1])/(S[k+1][1]-S[k][1]||1),0,1);return S[k][0]+(S[k+1][0]-S[k][0])*t;};
  // 舌とアーチの表
  const AR=Array.from({length:LDL},(_,i)=>({c:(i+.5+rr_(-.05,.05))*PI2,w:PI2*rr_(.29,.37),t:rr_(2,6.5),pn:R()<.2})),TG=Array.from({length:LDL},()=>rr_(9,14)); // TG[i]＝i番のアーチの手前の舌の長さ
  const hem=a=>{a=((a%TP)+TP)%TP;const i=Math.min(LDL-1,Math.floor(a/PI2)),A=AR[i],x=(a-A.c)/A.w,g=-(x<0?TG[i]:TG[(i+1)%LDL]);if(Math.abs(x)>=1){const e=x<0?A.c-A.w-i*PI2:(i+1)*PI2-A.c-A.w,d=e-(x<0?a-i*PI2:(i+1)*PI2-a);return g+2.2*(1-sm(clamp(d/e,0,1)));}const b=g+2.2;if(A.pn)return b-1.4*(1-x*x);return b+(A.t-b)*Math.pow(1-Math.pow(Math.abs(x),2.7),.5);};
  const lobe=a=>Math.pow(Math.abs(Math.sin(a*LDL/2)),.6),PT=(h,a)=>{const f=1-sm(clamp((h-20)/72,0,1)),r=DR*prof(h)*(1-.017*f*(1-lobe(a)));return[cx+Math.cos(a)*r,y0+h,cz+Math.sin(a)*r];};
  const nrm=(h,a)=>{const d=.004,A=PT(h,a-d),B=PT(h,a+d),C=PT(h-1,a),D=PT(Math.min(99.4,h+1),a),u=[0,1,2].map(i=>B[i]-A[i]),v=[0,1,2].map(i=>D[i]-C[i]);let n=lmN([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);if(n[0]*Math.cos(a)+n[1]*.8+n[2]*Math.sin(a)<0)n=n.map(v=>-v);return n;};
  const col=(h,a)=>{const l=lobe(a);let c=lmX('#8593bf','#aab7da',clamp(h/95,0,1)*.7+fbm(a*9,h/60,3151,2)*.7+.12);c=lmX(c,'#c3cbe2',clamp((fbm(a*6.5,h/260,3153,2)-.1)*2.6,0,.55));c=lmX(c,'#56628a',(1-l)*.5*(1-clamp(h/100,0,1)));c=lmX(c,'#5b6590',clamp((4-h)/20,0,.45));return lmX(c,'#6d5650',clamp((fbm(a*23,h/60,3157,2)-.27)*1.4,0,.16));};
  const shel=function*(AG,f0,f1){for(let i=0;i<AG.length;i++){const a=AG[i],b=i+1<AG.length?AG[i+1]:AG[0]+TP;if(b-a<1e-5)continue;yield;const h=[[f0(a),a],[f0(b),b],[f1(b),b],[f1(a),a]];lmF(E,h.map(q=>PT(...q)),[cx,y0-10,cz],h.map(q=>nrm(...q)),h.map(q=>col(...q)),10);}};
  const AG=[];AR.forEach((A,i)=>{AG.push(i*PI2);for(const x of A.pn?[-1,-.5,0,.5,1]:[-1,-.985,-.92,-.78,-.55,-.28,0,.28,.55,.78,.92,.985,1])AG.push(A.c+A.w*x);});
  const HB=26;for(let k=0;k<4;k++)yield*shel(AG,a=>hem(a)+(HB-hem(a))*k/4,a=>hem(a)+(HB-hem(a))*(k+1)/4);
  {const U=Array.from({length:LDL*6},(_,i)=>i*PI2/6),HS=[26,34,42,51,60,68.5,76,83,89,94,97.4,99.3];for(let k=0;k+1<HS.length;k++)yield*shel(U,()=>HS[k],()=>HS[k+1]);}
  const RD=(a,q,y)=>[cx+Math.cos(a)*DR*q,y,cz+Math.sin(a)*DR*q],AX=y=>[cx,y,cz];
  // すその二重のふちどりと、内がわへ折れる暗い裏の面（アーチの奥は筒のように続く）
  {const n=AG.length,H=AG.map(a=>PT(hem(a),a)),ED=(k)=>{const a=H[(k-1+n)%n],b=H[(k+1)%n],p=H[k],t=lmN([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),o=[Math.cos(AG[k]),0,Math.sin(AG[k])],s=lmN([t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]]);const u=s[1]<0||Math.abs(s[1])<.02&&0?s.map(v=>-v):s;return(w,q)=>[0,1,2].map(e=>p[e]+u[e]*w+o[e]*q);};
    const EE=AG.map((_,k)=>ED(k));for(let k=0;k<n;k++){yield;const j=(k+1)%n,A=EE[k],B=EE[j],m=H[k].map((v,e)=>(v+H[j][e])/2),in_=[m[0]+(cx-m[0])*.05,m[1],m[2]+(cz-m[2])*.05],q=(w0,o0,w1,o1,c,r)=>E.face([A(w0,o0),B(w0,o0),B(w1,o1),A(w1,o1)],c,r||in_);
      q(4.6,.1,4.3,1.0,'#9aa6cb');q(4.3,1.0,3.0,1.1,'#7f8bb0');q(3.0,1.1,2.8,.5,'#454d69');q(2.8,.5,2.2,.5,'#3a415a');q(2.2,.5,1.9,2.0,'#a3afd2');q(1.9,2.0,-.5,2.0,'#828eb4');q(-.5,2.0,-.7,-1.5,'#4a526d',[m[0],m[1]+30,m[2]]);
      const a=AG[k],b=k+1<n?AG[k+1]:AG[0]+TP,ha=hem(a),hb=hem(b),V=[A(-.7,-1.5),B(-.7,-1.5),RD(b,.862,y0+Math.max(hb+1,3)),RD(a,.862,y0+Math.max(ha+1,3))];lmF(E,V,[m[0],m[1]+40,m[2]],null,['#3d445a','#3d445a','#0c0e14','#0c0e14'],0);}}
  // 口の上の扇形：細い縦のすきまと肋、上をまとめる低い庇。垂れた箱の板
  const onS=(h,a,o)=>{const p=PT(h,a),n=nrm(h,a);return p.map((v,e)=>v+n[e]*o);},strip=(h0,a0,h1,a1,w0,w1,o,c,sd)=>{const V=(h,a,w,s,q)=>onS(h,a+s*w/DR,q);E.face([V(h0,a0,w0,-1,o),V(h0,a0,w0,1,o),V(h1,a1,w1,1,o),V(h1,a1,w1,-1,o)],c,[cx,y0+h0,cz]);if(sd)for(const s of[-1,1])E.face([V(h0,a0,w0,s,-.2),V(h0,a0,w0,s,o),V(h1,a1,w1,s,o),V(h1,a1,w1,s,-.2)],lmM(c,.62),onS((h0+h1)/2,(a0+a1)/2,0));};
  for(const A of AR){yield;const n=A.pn?6:7,tp=[];for(let i=0;i<n;i++){const x=(i-(n-1)/2)/((n-1)/2),a=A.c+A.w*x*.74,h0=(A.pn?-3:hem(a)+6.2),h1=Math.min(20.5,(A.pn?6.5:A.t+14.5)-4.5*x*x+rr_(-1.2,1.2)),b=A.c+A.w*x*.92;if(h1-h0<2)continue;strip(h0,a,h1,b,.95,.6,.14,'#1d2231');strip(h0-.3,a+1.75/DR,h1+.4,b+1.4/DR,.5,.4,.95,'#8f9cc4',1);tp.push([h1+1.3,b]);}
    for(let i=0;i+1<tp.length;i++){const[h,a]=tp[i],[g,b]=tp[i+1];E.face([onS(h,a,1.1),onS(g,b,1.1),onS(g+1.1,b,.2),onS(h+1.1,a,.2)],'#a6b2d5',[cx,y0,cz]);E.face([onS(h,a,.1),onS(g,b,.1),onS(g,b,1.1),onS(h,a,1.1)],'#3f4762',onS(h+5,a,.5));}
    if(A.pn){/* 垂れた箱の板 */const h0=hem(A.c)+.6,h1=h0+8.5,w=A.w*.72,c=(h,s,o)=>onS(h,A.c+w*s,o);for(let k=0;k<3;k++){const a=h0+k*2.9,b=a+2.2;for(let j=-2;j<2;j++)E.face([c(a,j/2,2.6),c(a,j/2+.5,2.6),c(b,j/2+.5,2.6),c(b,j/2,2.6)],k===1?'#6f7a9e':'#8c98be',[cx,y0,cz]);if(k<2)for(let j=-2;j<2;j++)E.face([c(b,j/2,1.6),c(b,j/2+.5,1.6),c(b+.7,j/2+.5,1.6),c(b+.7,j/2,1.6)],'#20253a',[cx,y0,cz]);}for(const s of[-1,1])E.face([c(h0,s,-.3),c(h0,s,2.6),c(h1,s,2.6),c(h1,s,-.3)],'#4b5472',c(h0+4,0,1));for(let j=-2;j<2;j++){E.face([c(h1,j/2,2.6),c(h1,j/2+.5,2.6),c(h1+1,j/2+.5,.1),c(h1+1,j/2,.1)],'#a9b4d6',c(h0,0,0));E.face([c(h0,j/2,2.6),c(h0,j/2+.5,2.6),c(h0,j/2+.5,-1),c(h0,j/2,-1)],'#363d54',c(h1,0,0));}}}
  // 丸い窓：台の輪と暗いガラス。ところどころ四角い点検口
  const port=(h,a,r,sq,lit)=>{const p=PT(h,a),n=nrm(h,a),t=lmN([-Math.sin(a),0,Math.cos(a)]),b=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]],m=sq?4:10,V=(q,o)=>Array.from({length:m},(_,i)=>{const w=(i+.5)/m*6.2832,x=Math.cos(w)*q*(sq||1),y=Math.sin(w)*q;return[0,1,2].map(e=>p[e]+t[e]*x+b[e]*y+n[e]*o);}),A=V(r*1.45,-.6),B=V(r*1.32,.9),C=V(r,.9),D=V(r,.25),e=p.map((v,i)=>v-n[i]*6);for(let i=0;i<m;i++){const j=(i+1)%m;E.face([A[i],A[j],B[j],B[i]],'#6b7694',e);E.face([B[i],B[j],C[j],C[i]],'#7e89a8',e);E.face([C[i],C[j],D[j],D[i]],'#3a4056',p.map((v,i)=>v+n[i]*9));}(lit?E.efc:E.face)(D,lit?'#d9a860':'#171b24',e);
    /* 窓の下の雨だれ */const w=r*.45,P=(s,d,o)=>onS(h-r*.9-d,a+s*w/DR,o);if(!sq&&h>24&&R()<.6){const l=5+R()*5;lmF(E,[P(-1,0,.22),P(1,0,.22),P(.4,l,.22),P(-.4,l,.22)],[cx,y0-10,cz],null,Array(4).fill(lmH('#565c78')),10);}};
  for(const[h,m,f,r]of[[27.5,57,.5,3.0],[45,29,.5,2.3],[60,18,.2,2.0]])for(let i=0;i<m;i++){yield;if(R()<.03)continue;port(h+(R()-.5)*1.4,(i+f+(R()-.5)*.12)/m*TP,r*(.9+.2*R()),0,R()<.05);}
  for(let i=0;i<26;i++){const a=(i+.12+R()*.3)/26*TP;port([70,75,66,88][i%4]+R()*3,a,1.6+R()*1.1,1.7+R(),0);}
  // 外板の縦の継ぎ目：とぎれとぎれの細い線
  for(let i=0;i<34;i++){const a=R()*TP,h=30+R()*42,l=5+R()*12;yield;strip(h,a,h+l,a,.16,.12,.12,'#4b5578');}
  // てっぺん：低い輪が重なる
  {const ty=y0+99,rg=(r0,h0,r1,h1,c,m)=>{for(let i=0;i<48;i++){const w=t=>[Math.cos(t/48*6.2832),Math.sin(t/48*6.2832)],u=w(i),v=w(i+1);wlm(10,()=>E.face([[cx+u[0]*r0,ty+h0,cz+u[1]*r0],[cx+v[0]*r0,ty+h0,cz+v[1]*r0],[cx+v[0]*r1,ty+h1,cz+v[1]*r1],[cx+u[0]*r1,ty+h1,cz+u[1]*r1]],m&&i%m===0?lmM(c,.6):c,h0===h1||r0!==r1?[cx,ty-60,cz]:r0>0?[cx,ty+(h0+h1)/2,cz]:[cx,ty-60,cz]));}};
    rg(58,-3,58,3.4,'#6f7a9c');rg(58,3.4,49,4,'#a4afce',6);rg(49,.8,42,.8,'#2b3040');rg(42,-1,42,4.6,'#6a7594');rg(42,4.6,33,5.4,'#98a4c6',4);rg(33,2,29,2,'#262b39');rg(29,0,29,6.4,'#6a7594');rg(29,6.4,12,7.4,'#a7b2d0',8);rg(12,3.8,.1,3.8,'#1f2430');
    for(let i=0;i<16;i++){const a=(i+.5)/16*6.2832,x=cx+Math.cos(a)*45.5,z=cz+Math.sin(a)*45.5;yield*E.obox(x,z,a,5,7,ty,ty+3.2+(i%3)*.9,'#7480a2','#98a3c2');}
    for(const[a,h]of[[.6,17],[2.9,11]]){const x=cx+Math.cos(a)*20,z=cz+Math.sin(a)*20;yield*E.obox(x,z,a,1.8,1.8,ty+6,ty+9.5,'#5c6580');yield*E.obox(x,z,a,.5,.5,ty+9,ty+h,'#4c546c');}}
  yield*lmDrum(E,{cx,cz,DR,y0,FL,AR,TG,hem,RD,AX,TP,PI2,rr_});}
/* 胴：柱・管の束・奥の壁・建物と機械・足もと。D＝丸屋根の寸法と、すそのアーチの表 */
function* lmDrum(E,D){const{cx,cz,DR,y0,FL,AR,TG,hem,RD,AX,TP,PI2,rr_}=D,R=E.R,CH=y0-FL,PP=LUM.PP.filter(p=>p[2]>3&&Math.abs(Math.hypot(p[0]-cx,p[1]-cz)-DR*.95)<60);
  // 太い管の通る所には、柱も建物も置かない（h＝その物の高さ）
  const blk=(a,q,r,h)=>{const x=cx+Math.cos(a)*DR*q,z=cz+Math.sin(a)*DR*q;return PP.some(p=>p[3]<h&&Math.hypot(p[0]-x,p[1]-z)<p[2]*1.06+r);};
  // 奥の壁：上ほど黒い
  const N=88;for(let i=0;i<N;i++){yield;const a=i/N*TP,b=(i+1)/N*TP;for(const[h0,h1,c0,c1]of[[-1,CH*.5,'#4a4a52','#2c2f3a'],[CH*.5,CH+10,'#2c2f3a','#0d0f15']])lmF(E,[RD(a,.862,FL+h0),RD(b,.862,FL+h0),RD(b,.862,FL+h1),RD(a,.862,FL+h1)],AX(FL+h0),null,[c0,c0,c1,c1],0);}
  // 奥の壁の縦の肋と、横の帯（柱のない所でも、奥が真っ黒にならないように）
  for(let i=0;i<150;i++){yield;const a=(i+rr_(.2,.8))/150*TP,w=rr_(.5,1.5)/DR,y1=FL+CH*rr_(.72,1),c=['#59617d','#454c66','#6b7088','#5c5a60'][i%4];E.face([RD(a-w,.868,FL),RD(a+w,.868,FL),RD(a+w,.868,y1),RD(a-w,.868,y1)],c,AX(FL+40));if(i%3===0)for(let k=0;k<3;k++){const y=FL+CH*rr_(.3,.9),v=rr_(2,5)/DR;E.face([RD(a-v,.872,y),RD(a+v,.872,y),RD(a+v,.872,y+2.4),RD(a-v,.872,y+2.4)],k?'#747a92':'#8b8078',AX(y));}}
  // 柱。t＝0 足もと〜1 すそ。cv＝1なら反る
  const colm=(a,r,m,n,q0,top,c,cv)=>{const F=t=>q0+(cv?-.02*Math.sin(Math.PI*t)+.042*Math.pow(1-t,4)+.03*Math.pow(t,6):0),W=t=>r*(1+(cv?1.1*Math.pow(1-t,7)+2.1*Math.pow(t,10):.5*Math.pow(t,8)));const g=E.ghT(cx+Math.cos(a)*DR*q0,cz+Math.sin(a)*DR*q0)-1,h=top-g,ts=n>6?[0,.05,.13,.3,.55,.76,.88,.95,1]:[0,.06,.5,.9,1];
    for(let j=0;j+1<ts.length;j++)for(let i=0;i<m;i++){const V=[],nn=[],C=[];for(const[e,k]of[[j,i],[j,i+1],[j+1,i+1],[j+1,i]]){const t=ts[e],w=k/m*TP,o=Math.cos(w),s=Math.sin(w),q=DR*F(t)+o*W(t);V.push([cx+Math.cos(a)*q-Math.sin(a)*s*W(t),g+h*t,cz+Math.sin(a)*q+Math.cos(a)*s*W(t)]);nn.push([Math.cos(a)*o-Math.sin(a)*s,0,Math.sin(a)*o+Math.cos(a)*s]);C.push(lmX(lmX(c,'#2d3246',clamp((-o+.15)*.6,0,.55)),t>.8?'#59638a':'#b3a18f',t>.8?(t-.8)*2.2:clamp(.22-t,0,.22)*2.2));}lmF(E,V,[cx+Math.cos(a)*DR*F((ts[j]+ts[j+1])/2),(V[0][1]+V[2][1])/2,cz+Math.sin(a)*DR*F((ts[j]+ts[j+1])/2)],nn,C,10);}};
  const CL=[];for(let i=0;i<LDL;i++){const A=AR[i];yield;
    for(const s of A.pn?[-1,0,1]:[-1,1]){const a=A.c+A.w*s*1.1,r=rr_(2.1,3.1);if(blk(a,.95,r+1,CH))continue;colm(a,r,8,8,.945+rr_(-.004,.004),y0+hem(a)+1.5,lmM('#cfd0de',rr_(.92,1.06)),1);CL.push(a);}
    // 口の奥の細い中柱と、わきに寄りそう細い柱
    for(const s of[-.42,.42,-1.3,1.3]){const a=A.c+A.w*(s+rr_(-.06,.06)),q=Math.abs(s)<1?.925:.958,r=rr_(1.1,1.7);if(blk(a,q,r+.6,CH))continue;colm(a,r,6,6,q,y0+hem(a)+(Math.abs(s)<1?2:1),lmM(Math.abs(s)<1?'#a9adc4':'#c2c4d6',rr_(.9,1.06)),1);}
    // 舌のうしろの、暗い青の管の束
    const a0=A.c+A.w*1.1,a1=i+1<LDL?AR[i+1].c-AR[i+1].w*1.1:TP+AR[0].c-AR[0].w*1.1,n=2+Math.floor(R()*3);for(let k=0;k<n;k++){const a=a0+(a1-a0)*(k+.5+rr_(-.25,.25))/n,r=rr_(.9,2.1),q=rr_(.905,.93);if(blk(a,q,r+1,CH))continue;colm(a,r,6,4,q,y0+hem(a)+3,['#4d5778','#6b7594','#39415a','#7e7a80'][k%4],0);}
    // 口の奥の、二つ並んだ細長いアーチのふち
    if(!A.pn)for(const s of[-1,1]){const c=A.c+A.w*.4*s,w=A.w*.33,top=y0+A.t-4,sp=top-9,L=[[-1,sp-26],[-1,sp],[-.86,sp+4.5],[-.5,sp+7.6],[0,top],[.5,sp+7.6],[.86,sp+4.5],[1,sp],[1,sp-26]];if(blk(c,.88,6,sp-FL))continue;for(let k=0;k+1<L.length;k++){const[p,u]=L[k],[e,v]=L[k+1],P=(x,y,q,o)=>RD(c+w*x*(o?1.16:1),q,y+(o?1.2:0));E.face([P(p,u,.885,0),P(e,v,.885,0),P(e,v,.885,1),P(p,u,.885,1)],'#7f86a0',AX((u+v)/2));E.face([P(p,u,.885,0),P(e,v,.885,0),P(e,v,.866,0),P(p,u,.866,0)],'#363c50',RD(c+w*(p+e)*.8,.875,(u+v)/2+(p*e<=0?6:0)));}}}
  // 太い管のあいだなど、柱が大きくあいた所を、細い柱で埋める
  for(let a=0;a<TP;a+=.022){if(CL.some(b=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.05))continue;const r=rr_(1.3,2.2);if(blk(a,.945,r+.8,CH))continue;yield;colm(a,r,7,7,.945,y0+hem(a)+1.5,lmM('#c6c8da',rr_(.92,1.06)),1);CL.push(a);}
  // 途切れとぎれの渡り廊下と、低い段
  for(const[f,q,h]of[[.5,.915,2.2],[.68,.905,1.6],[.33,.92,2.4]])for(let i=0;i<72;i++){const w=i/72*TP,v=(i+1)/72*TP,y=FL+CH*f;if(fbm(i*.35,f*9,3163,2)>.02||blk((w+v)/2,q,5,CH*f+3))continue;yield;wlm(11,()=>{E.face([RD(w,q,y),RD(v,q,y),RD(v,q,y+h),RD(w,q,y+h)],'#747c92',AX(y));E.face([RD(w,q,y+h),RD(v,q,y+h),RD(v,.862,y+h),RD(w,.862,y+h)],'#8d95a8',AX(y-30));E.face([RD(w,q,y),RD(v,q,y),RD(v,.862,y),RD(w,.862,y)],'#23262f',AX(y+30));});for(const e of[1.1,2])E.face([RD(w,q,y+h+e),RD(v,q,y+h+e),RD(v,q,y+h+e+.16),RD(w,q,y+h+e+.16)],'#8a8578',AX(y));}
  // 柱の間に詰まる建物と機械
  const WC=['#b5a69b','#a3978f','#c3b4a4','#8f8a90','#b09a8a','#7f8699'],M=96;for(let i=0;i<M;i++){yield;let h;const a=(i+rr_(.2,.8))/M*TP,w=rr_(6,12.5),q=rr_(.905,.94);h=rr_(20,42)+(R()<.3?14:0);const dp=DR*(q-.85),qc=q-dp/DR/2;if(blk(a,q,w*.5+1,h)){h=rr_(9,24);if(blk(a,q,w*.5+1,h+2))continue;}const x=cx+Math.cos(a)*DR*qc,z=cz+Math.sin(a)*DR*qc,g=E.ghT(x,z),c=lmM(WC[Math.floor(R()*WC.length)],rr_(1.05,1.3)),cd=lmM(c,.42),O=[Math.cos(a),Math.sin(a)],X=DR*q;
    const fr=(s0,s1,u0,u1,o,k,em)=>(em?E.efc:E.face)([[s0,u0],[s1,u0],[s1,u1],[s0,u1]].map(([s,y])=>[cx+O[0]*(X+o)-O[1]*s,g+y,cz+O[1]*(X+o)+O[0]*s]),k,[cx+O[0]*(X-6),g+(u0+u1)/2,cz+O[1]*(X-6)]);
    yield*E.obox(x,z,a,dp,w,g-1,g+h,c,lmM(c,1.12));const W=w/2,t=R();
    if(t<.34){/* 横すじの板 */const y1=h*rr_(.55,.92);fr(-W*.78,W*.78,3,y1+1,.12,lmM(c,.8));for(let y=4;y<y1;y+=rr_(2.2,3.4))fr(-W*.68,W*.68,y,y+1.05,.2,cd);}
    else if(t<.66){/* 窓の列 */const n=w>9?3:2;for(let y=4;y<h-3;y+=4.4)for(let k=0;k<n;k++){if(R()<.22)continue;const s=(k+.5)/n*w-W;fr(s-.95,s+.95,y,y+2.1,.12,R()<.09?'#e0b268':'#23262e',0);}for(let y=2.6;y<h;y+=8.8)fr(-W,W,y,y+.5,.3,lmM(c,1.15));}
    else if(t<.84){/* 縦の管とはしご */for(let k=0;k<3;k++){const s=-W+w*(k+.5)/3;fr(s-.7,s+.7,1,h*rr_(.7,1),.7,['#6b7490','#9b8b80','#565e78'][k]);fr(s+.7,s+1.2,1,h*.8,.1,'#2a2d36');}for(let y=5;y<h;y+=9)fr(-W,W,y,y+.9,.95,lmM(c,.7));}
    else{/* 大きな暗い口と、上の箱 */fr(-W*.6,W*.6,1,h*.34,.12,'#1a1c22');fr(-W*.75,W*.75,h*.36,h*.42,.8,lmM(c,1.15));fr(-W*.5,W*.3,h*.55,h*.8,.15,'#30343f');}
    // 上の段
    if(R()<.75){const w2=w*rr_(.35,.65),h2=rr_(4,12);yield*E.obox(x+O[0]*rr_(-1,1.5)-O[1]*rr_(-.18,.18)*w,z+O[1]*rr_(-1,1.5)+O[0]*rr_(-.18,.18)*w,a,dp*.7,w2,g+h-.5,g+h+h2,lmM(c,.88),lmM(c,1.05));if(R()<.4)yield*E.obox(x,z,a,.5,.5,g+h,g+h+h2+rr_(4,9),'#4c5164');}
    if(R()<.16)fr(-.45,.45,h*.6,h*.6+1,.35,'#e2b56c',1);}
  // 柱から柱へ垂れる細い線
  CL.sort((a,b)=>a-b);for(let i=0;i<CL.length;i++){if(R()<.35)continue;yield;const a=CL[i],b=CL[(i+1+(R()<.4?1:0))%CL.length]+0,d=((b-a)%TP+TP)%TP;if(d>.6)continue;const y=FL+CH*rr_(.42,.8),e=rr_(-7,7),s=rr_(2,5),n=6,f=t=>[a+d*t,y+e*t-s*4*t*(1-t)];if(blk(a+d/2,.95,4,y-FL))continue;for(let k=0;k<n;k++){const[u,p]=f(k/n),[v,q]=f((k+1)/n);E.face([RD(u,.932,p),RD(v,.932,q),RD(v,.932,q+.38),RD(u,.932,p+.38)],'#20232c',AX(p));}}
  // 足もと：根のような控えと、崩れた箱（丸屋根の輪の道の手前まで）
  for(const a of CL)if(R()<.7){yield;const w=rr_(1.1,2)/DR,h=rr_(7,16),q0=.955,q1=rr_(1.0,1.03);if(blk(a,q1,3,h))continue;const g=E.ghT(cx+Math.cos(a)*DR*q1,cz+Math.sin(a)*DR*q1)-.6,P=(s,q,y)=>RD(a+w*s,q,g+y),c=lmM('#b9aa9c',rr_(.85,1.05));E.face([P(-1,q1,0),P(1,q1,0),P(1,q1-.012,h*.3),P(-1,q1-.012,h*.3)],c,AX(g));E.face([P(-1,q1-.012,h*.3),P(1,q1-.012,h*.3),P(1,q0,h),P(-1,q0,h)],lmM(c,1.1),AX(g-20));for(const s of[-1,1])E.face([P(s,q1,0),P(s,q1-.012,h*.3),P(s,q0,h),P(s,q0,0)],lmM(c,.68),RD(a,.98,g+2));}
  for(let i=0;i<150;i++){const a=R()*TP,q=rr_(.93,1.012),s=rr_(2.2,6.5),h=(q<.965?rr_(4,13):rr_(1.5,5.5));if(blk(a,q,s*.7,h))continue;const x=cx+Math.cos(a)*DR*q,z=cz+Math.sin(a)*DR*q,g=E.ghT(x,z),c=lmM(['#c4b5a2','#a99c93','#d0c3ae','#8d8b93'][i%4],rr_(.85,1.05));yield*E.obox(x,z,a+rr_(-.5,.5),s*rr_(.7,1.2),s,g-1,g+h,c,lmM(c,1.1));}
  // 太い管が胴へ入る所の、厚い口金
  {const U=[];for(const p of PP){const d=Math.abs(Math.hypot(p[0]-cx,p[1]-cz)-DR*.985);if(p[2]<10)continue;const u=U.find(v=>Math.hypot(v[1][0]-p[0],v[1][1]-p[1])<45);if(!u)U.push([d,p]);else if(d<u[0]){u[0]=d;u[1]=p;}}for(const[d,p]of U){if(d>7)continue;const y=FL+p[3]+p[2],s=Math.cos(Math.atan2(p[1]-cz,p[0]-cx))*p[4]+Math.sin(Math.atan2(p[1]-cz,p[0]-cx))*p[5]>0?1:-1;yield*lmTube(E,[-7,-2,3,7].map(k=>[p[0]+p[4]*k*s,y,p[1]+p[5]*k*s]),p[2]*1.14,{sp:0,nb:1,fl1:1,c:'#8d97b0',jn:1e9});}}}
