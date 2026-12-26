/* ================= 南の検問所：昔の防壁の塔と機械の大門（作者の指示 2026-12-26「門のデザインを徹底的にイラストに寄せて」） =================
   イラスト（IMG_1236）を測って拾った形。u＝奥（クレーターの中心の側）、v＝絵の右、y＝地面から
   ・大門：開口の高さ約360m。クリーム色の細く長い丸柱3本（左・真ん中・右）。柱は2段で、間（165〜207m）に太い胴の輪と棚、柱の頭と段の足に赤い灯。
     左と真ん中の柱の間は、深くて暗い広間。その右端が車両の通る道で、奥の空が細長く見える。真ん中と右の柱の間は、赤い枠と管の並ぶ機械の壁。
     上は棚を重ねた軒、その上に四角いくぼみ・丸い肩の家・アーチの窓が、右へ行くほど高く並び、右の塔へ登っていく。
   ・土の塔：細長い。すそだけが木の根のように広がる。頭は輪の段から上が縦の丸い柱の束で、はしごのような細い窓。青い丸窓と、三日月の刻み目が縦に1列。
   ・塔の間：下へたるんだ丸い棚を5〜6段重ね、棚の下は暗く、縦のひだ。下にしずく形の抜け穴。
   ・右の塔：上の半分を、頭の丸い殻（クリーム・黄土・橙・灰・緑・青）が、うろこのように何段も重なっておおう。赤い灯の3つ組、渦の丸窓。 */
function* skpGateG(F,K){const{gh,mix,mul,obox}=K,R=rng(6605),RC=rng(6611),Z=SKZ,U0=Z.U,TAU=Math.PI*2,rr=(a,b)=>a+(b-a)*R(),pick=A=>A[Math.floor(R()*A.length)],h3=c=>Array.isArray(c)?c:hx(c);
  const CR=['#e6dabb','#d9caa6','#cdbd98','#e2d2ab'],DK=['#3b3c42','#2d2c30','#4b4f57','#333238','#5c636c'],RD=['#b4342a','#9c2c26','#c8473a'],AM='#e8a23c',BLK='#1d1b1c';
  const face=(v,col,ref)=>{const f=polyFace(v,h3(col),ref);F.push(f);return f;};
  let WM=0,WU=null;const setWM=(m,u)=>{WM=m;WU=u||null;};/* 土の素材の番号（js/wall-gl.js）と、面の点ごとの「壁にそった長さ」 */
  const smf=(v,ns,cs,ref)=>{const f=face(v,cs[0],ref);if(WM){f.wm=WM;if(WU)f.wu=WU;}f.vn=v.map((p,i)=>{const n=ns[i],l=Math.hypot(...n)||1,c=cs[i]||cs[0];return[n[0]/l,n[1]/l,n[2]/l,clamp(c[0]/255,0,1),clamp(c[1]/255,0,1),clamp(c[2]/255,0,1)];});return f;};
  // ---- 面に部品を貼るための向き：x＝横、y＝高さ、o＝手前へ ----
  const UF=U0-100,UB=U0+86,FR=[{p:(x,y,o)=>[UF-o,y,x],n:(a,b,c)=>[-c,b,a]},{p:(x,y,o)=>[UB+o,y,x],n:(a,b,c)=>[c,b,a]}];
  const wallV=(v,s)=>({p:(x,y,o)=>[x,y,v+s*o],n:(a,b,c)=>[a,b,s*c]}),wallU=(u,s)=>({p:(x,y,o)=>[u+s*o,y,x],n:(a,b,c)=>[s*c,b,a]});
  const around=(cu,cv,a,r)=>{const c=Math.cos(a),s=Math.sin(a);return{p:(x,y,o)=>[cu+c*(r+o)-s*x,y,cv+s*(r+o)+c*x],n:(p,q,o)=>[c*o-s*p,q,s*o+c*p]};};
  // 箱（裏は描かない）
  const bx=(f,x0,x1,y0,y1,o0,o1,col,top)=>{const c=h3(col),ce=f.p((x0+x1)/2,(y0+y1)/2,(o0+o1)/2),q=(a,b,d)=>f.p(a,b,d);face([q(x0,y0,o1),q(x1,y0,o1),q(x1,y1,o1),q(x0,y1,o1)],c,ce);face([q(x0,y0,o0),q(x0,y0,o1),q(x0,y1,o1),q(x0,y1,o0)],mul(c,.9),ce);face([q(x1,y0,o0),q(x1,y0,o1),q(x1,y1,o1),q(x1,y1,o0)],mul(c,.9),ce);face([q(x0,y1,o0),q(x1,y1,o0),q(x1,y1,o1),q(x0,y1,o1)],top||mul(c,1.08),ce);face([q(x0,y0,o0),q(x1,y0,o0),q(x1,y0,o1),q(x0,y0,o1)],mul(c,.55),ce);};
  const qd=(f,x0,x1,y0,y1,o,col)=>face([f.p(x0,y0,o),f.p(x1,y0,o),f.p(x1,y1,o),f.p(x0,y1,o)],col,f.p((x0+x1)/2,(y0+y1)/2,o-20));
  // 上の丸い板（sq＝角を少し丸めただけ）
  const outl=(x,y,w,h,sq)=>{const r=w/2,P=[[x-r,y],[x+r,y]];if(sq){const e=Math.min(w,h)*.14;P.push([x+r,y+h-e],[x+r-e,y+h],[x-r+e,y+h],[x-r,y+h-e]);}else{const k=Math.min(1,h/r*.6);for(let i=0;i<=6;i++){const a=i/6*Math.PI;P.push([x+Math.cos(a)*r,y+h-r*k+Math.sin(a)*r*k]);}}return P;};
  const plate=(f,x,y,w,h,o,col,sq)=>face(outl(x,y,w,h,sq).map(p=>f.p(p[0],p[1],o)),col,f.p(x,y+h/2,o-20));
  const slab=(f,x,y,w,h,o0,o1,col,sq)=>{const P=outl(x,y,w,h,sq),ce=f.p(x,y+h/2,(o0+o1)/2),c=h3(col);plate(f,x,y,w,h,o1,c,sq);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];face([f.p(a[0],a[1],o0),f.p(b[0],b[1],o0),f.p(b[0],b[1],o1),f.p(a[0],a[1],o1)],mul(c,i===0?.55:.86),ce);}};
  // 窓：ふち・暗い奥・はしごの横棒・ガラス
  const win=(f,x,y,w,h,o,q)=>{q=q||{};const b=q.b||Math.max(.7,w*.14);slab(f,x,y-b*.6,w+2*b,h+b*1.6,o-3,o+b,q.c||CR[1],q.sq);plate(f,x,y,w,h,o+b+.12,q.g||BLK,q.sq);if(q.glass)plate(f,x+w*.12,y+h*.06,w*.55,h*.8,o+b+.24,q.glass,q.sq);if(q.lad)for(let k=1;k<q.lad;k++)qd(f,x-w*.42,x+w*.42,y+h*k/q.lad*.9-.35,y+h*k/q.lad*.9+.35,o+b+.3,q.lc||mul(h3(q.c||CR[1]),.8));};
  // 頭の丸い殻（半分の丸柱＋丸い頭）
  const cap=(f,x,y,w,h,d,col,q)=>{q=q||{};const c=h3(col),n=q.n||6,rx=w/2,hd=Math.min(h*.6,rx*(q.dome||.95)),yb=y+h-hd,s0=q.sink||4,ro=[[y,1,0,.8],[y+Math.min(6,(yb-y)*.4),1,0,1],[yb,1,0,1],[yb+hd*.5,.866,.5,1.05],[yb+hd*.87,.5,.87,1.12],[yb+hd,.02,1,1.15]],J=w<9.5?[0,2,3,5]:[0,1,2,3,4,5],pt=(i,r)=>{const t=i/n*Math.PI;return f.p(x+Math.cos(t)*rx*r[1],r[0],i===0||i===n?-s0:Math.sin(t)*d*r[1]);},nn=(i,r)=>{const t=i/n*Math.PI,k=Math.sqrt(1-r[2]*r[2]);return f.n(Math.cos(t)*k,r[2],Math.max(.12,Math.sin(t))*k);},cc=(i,r)=>mul(c,r[3]*(i===0||i===n?.62:1)),rf=f.p(x,y+h*.5,-d*2-s0);
    if(!q.no)plate(f,x,y-.5,w+Math.max(1.2,w*.1),h+Math.max(.7,w*.05),.25-(q.back||0),'#3a2f2a');
    for(let e=0;e+1<J.length;e++)for(let i=0;i<n;i++){const j=J[e],j1=J[e+1];smf([pt(i,ro[j]),pt(i+1,ro[j]),pt(i+1,ro[j1]),pt(i,ro[j1])],[nn(i,ro[j]),nn(i+1,ro[j]),nn(i+1,ro[j1]),nn(i,ro[j1])],[cc(i,ro[j]),cc(i+1,ro[j]),cc(i+1,ro[j1]),cc(i,ro[j1])],rf).bk=1;}
    {const P=[];for(let i=0;i<=n;i++)P.push(pt(i,ro[0]));face(P,mul(c,.5),f.p(x,y+30,0));}};
  // 面に付く輪・丸い灯。pr＝[半径, 手前, 色]
  const ringf=(f,x,y,pr,n,sy)=>{sy=sy||1;const ce=f.p(x,y,-30),at=(r,o,i)=>{const a=i/n*TAU;return f.p(x+Math.cos(a)*r,y+Math.sin(a)*r*sy,o);};for(let j=0;j+1<pr.length;j++)for(let i=0;i<n;i++){const a=pr[j],b=pr[j+1];face(b[0]<.01?[at(a[0],a[1],i),at(a[0],a[1],i+1),f.p(x,y,b[1])]:[at(a[0],a[1],i),at(a[0],a[1],i+1),at(b[0],b[1],i+1),at(b[0],b[1],i)],b[2]||a[2],b[0]>a[0]?f.p(x,y,b[1]+40):ce);}};
  const lens=(f,x,y,r,o,c)=>ringf(f,x,y,[[r*1.45,o-2,'#8f8878'],[r*1.35,o+r*.5,'#a59c88'],[r*1.08,o+r*.5,'#cfc3a2'],[r*.98,o+r*.1,'#2a2224'],[r*.6,o+r*.35,c||'#c02e28'],[0,o+r*.55,'#e8604c']],12);
  // 縦の丸柱（なめらか）。pr＝[高さ, 半径, 明るさ]
  const tube=function*(cu,cv,pr,n,col,q){q=q||{};const c=h3(col),P=(i,p)=>{const a=i/n*TAU;return[cu+Math.cos(a)*p[1],p[0],cv+Math.sin(a)*p[1]];};for(let j=0;j+1<pr.length;j++){const a=pr[j],b=pr[j+1],dy=b[0]-a[0],dr=a[1]-b[1];for(let i=0;i<n;i++){yield;const N=k=>{const t=k/n*TAU;return[Math.cos(t)*dy,dr,Math.sin(t)*dy];},e=i+1,ca=mul(c,a[2]||1),cb=mul(c,b[2]||1);smf([P(i,a),P(e,a),P(e,b),P(i,b)],[N(i),N(e),N(e),N(i)],[ca,ca,cb,cb],[cu,(a[0]+b[0])/2-dr*3,cv]).bk=1;}}
    if(!q.open){const p=pr[pr.length-1];face(Array.from({length:n},(_,i)=>P(i,p)),mul(c,1.06),[cu,p[0]-9,cv]);}};
  const beam=(a,b,w,col)=>{const d=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...d)||1,e=Math.abs(d[1])/l>.9?[1,0,0]:[0,1,0],s=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],sl=Math.hypot(...s),x=s.map(v=>v/sl*w/2),t=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],tl=Math.hypot(...t)||1,z=t.map(v=>v/tl*w/2),q=(p,i,j)=>[0,1,2].map(k=>p[k]+x[k]*i+z[k]*j),ce=[0,1,2].map(k=>(a[k]+b[k])/2),C=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const m=C[i],o=C[(i+1)%4];face([q(a,...m),q(a,...o),q(b,...o),q(b,...m)],col,ce);}for(const p of[a,b])face(C.map(m=>q(p,...m)),col,ce);};
  // ---- 機械の壁：縦の列に割って、管の束・箱・よろい戸・赤い芯・灯の窓を、棚で区切って並べる ----
  const mach=function*(f,x0,x1,y0,y1,q){q=q||{};const lg=q.lg||46,D=q.d||1;qd(f,x0,x1,y0,y1,0,'#242226');
    for(let y=y0;y<y1-4;){const Y1=Math.min(y1,y+lg*rr(.85,1.15));bx(f,x0,x1,Y1-2.6,Y1,-1,6.5*D,pick(DK.slice(2)));for(let x=x0;x<x1;x+=4.2)if(x+.6<x1)qd(f,x,x+1.3,Y1-2.2,Y1-.5,6.6*D,'#8b8574');
      for(let x=x0+.6;x<x1-2;){const w=Math.min(x1-x-.3,rr(5,10)),r=R(),b=y+.2,t=Y1-2.6;yield;
        if(r<.46){const n=w>7?3:2,s=w/n;for(let k=0;k<n;k++){const cx=x+(k+.5)*s,rd=s*.42,c=h3(R()<(q.red||.16)*.75?pick(RD):R()<.08?CR[2]:pick(DK)),o=rr(1.5,4)*D,A=[0,1,2,3].map(i=>{const a=i/3*Math.PI;return[cx+Math.cos(a)*rd,o+Math.sin(a)*rd,Math.cos(a),Math.sin(a)];});for(let i=0;i<3;i++)smf([f.p(A[i][0],b,A[i][1]),f.p(A[i+1][0],b,A[i+1][1]),f.p(A[i+1][0],t,A[i+1][1]),f.p(A[i][0],t,A[i][1])],[f.n(A[i][2],0,A[i][3]),f.n(A[i+1][2],0,A[i+1][3]),f.n(A[i+1][2],0,A[i+1][3]),f.n(A[i][2],0,A[i][3])],[mul(c,.8),mul(c,.8),c,c],f.p(cx,(b+t)/2,-9));for(const g of[.22,.7])if(R()<.3){const m=b+(t-b)*(g+R()*.1);bx(f,cx-rd*1.25,cx+rd*1.25,m,m+1.1,0,o+rd*1.25,mul(c,1.25));}}}
        else if(r<.8){let v=b;while(v<t-3){const h=Math.min(t-v,rr(7,20)),e=rr(2,5.5)*D,c=R()<.1?pick(CR):R()<.06?pick(RD):pick(DK);bx(f,x+.2,x+w-.2,v,v+h-.6,0,e,c);if(R()<.6)for(let k=0;k<3;k++)qd(f,x+w*.18,x+w*.82,v+h*(.2+k*.2),v+h*(.2+k*.2)+h*.07,e+.1,'#19181a');else if(R()<.35){qd(f,x+w*.25,x+w*.75,v+h*.2,v+h*.7,e+.1,R()<.5?AM:pick(RD));qd(f,x+w*.25,x+w*.75,v+h*.43,v+h*.49,e+.2,BLK);}else qd(f,x+w*.2,x+w*.8,v+h*.15,v+h*.75,e+.1,'#232126');v+=h;}}
        else if(r<.9){const c=pick(RD),h=(t-b)*rr(.6,.95);for(const s of[0,1])bx(f,x+s*(w-1.5),x+s*(w-1.5)+1.5,b,b+h,0,4*D,c);bx(f,x,x+w,b+h-2,b+h,0,4.6*D,c);qd(f,x+w*.3,x+w*.7,b+2,b+h-4,1.2,'#555b64');}
        else{for(let v=b+2;v<t-2;v+=rr(4,7))bx(f,x,x+w,v,v+1.8,0,rr(2,5)*D,pick(DK));bx(f,x+w*.3,x+w*.3+1,b,t,0,5.5*D,pick(DK));}
        x+=w+.5;}
      y=Y1;}};
  // ================= 土の塔 =================
  const yB=-14,rp=(i,t,a)=>{const T=Z.T[i],r=skpR(i,t,a)+skpRough(i,t,a);return[U0+Math.cos(a)*r,yB+(T[2]-yB)*t,T[0]+Math.sin(a)*r];};
  const tcol=(i,t,a)=>{const n=fbm(Math.cos(a)*4+i*3,t*14,2661,2),s=fbm(Math.sin(a)*3+i*9,t*3,2663,2);let k=mix('#bd705a','#985142',.5+n*.9);k=mix(k,'#d3925f',clamp(s*1.4+.1,0,.55));const b=fbm(t*46,i*11+Math.cos(a)*.8,2665,2);if(b>.14)k=mix(k,'#7c4434',clamp((b-.14)*1.5,0,.32));/* 白っぽい縦の流れの跡 */const w=fbm(Math.cos(a)*9+i*5,Math.sin(a)*9+t*1.2,2669,2);if(w>.3)k=mix(k,'#e0b79a',clamp((w-.3)*2.2,0,.45));k=mix(k,'#8f7780',clamp(-Math.sin(a)*.7-.15,0,.5)*(i<4?1:.3)*(.6+.4*t));if(i===5)k=mix(k,'#cf8f5c',.35+.25*smooth01((t-.4)/.3));return k;};
  const gcol=(i,a)=>{const q=rp(i,.03,a),w=skpW(q[0],0,q[2]);return typeof ldCol==='function'?ldCol(w[0],w[2],surfAt(w[0],w[2]),0,1).map(v=>clamp(v*255,0,255)):hx('#d3a064');};
  const HT=.775; // 頭の段の高さ（割合）
  for(let i=0;i<6;i++){yield;const T=Z.T[i],H=T[2],N=i===0?40:i===5?96:80,M=i===0?36:i===5?100:88,GC=Array.from({length:N},(_,k)=>gcol(i,k/N*TAU)),Y=t=>yB+(H-yB)*t,tE=i===5?.93:HT+.01;
    const vv=(t,k)=>{const a=k/N*TAU,e=.05,d=.006,p=rp(i,t,a-e),q=rp(i,t,a+e),b=rp(i,Math.max(0,t-d),a),u=rp(i,t+d,a),x=[0,1,2].map(j=>q[j]-p[j]),y=[0,1,2].map(j=>u[j]-b[j]);let n=[y[1]*x[2]-y[2]*x[1],y[2]*x[0]-y[0]*x[2],y[0]*x[1]-y[1]*x[0]];if(n[0]*Math.cos(a)+n[2]*Math.sin(a)<0)n=n.map(v=>-v);const c=lerp3(GC[k],h3(tcol(i,Math.max(.1,t),a)),smooth01((t-.03)/.14));/* くぼみは暗く、出ばりは明るく（上下の点の平均とくらべる） */const cv=(Math.hypot(b[0]-U0,b[2]-T[0])+Math.hypot(rp(i,t+d,a)[0]-U0,rp(i,t+d,a)[2]-T[0]))/2-Math.hypot(rp(i,t,a)[0]-U0,rp(i,t,a)[2]-T[0]);return[n,mul(c,(1+.1*fbm(k*.9+i*31,t*60,2667,2))*clamp(1-cv*.22,.72,1.16)*(.94+.12*Math.sin(Y(t)*.42+3*fbm(Math.cos(a)*3+i,Math.sin(a)*3,2671,2)))) ];};
    let A=[],VA=[],tp=0;const RW=[];for(let k=0;k<N;k++){A.push(rp(i,0,k/N*TAU));VA.push(vv(0,k));}RW.push([0,A]);
    for(let m=1;m<=M;m++){const t=tE*(m<M*.35?.4*Math.pow(m/M/.35,1.6)*.75:.3+.7*(m-M*.35)/(M*.65)),B=[],VB=[];for(let k=0;k<N;k++){yield;B.push(rp(i,t,k/N*TAU));VB.push(vv(t,k));}const rf=[U0,Y((t+tp)/2),T[0]];for(let k=0;k<N;k++){const j=(k+1)%N;yield;{const w=TAU/N*T[1]*1.15;setWM(8,[k*w,(k+1)*w,(k+1)*w,k*w]);}smf([A[k],A[j],B[j],B[k]],[VA[k][0],VA[j][0],VB[j][0],VB[k][0]],[VA[k][1],VA[j][1],VB[j][1],VB[k][1]],rf);}A=B;VA=VB;tp=t;RW.push([t,B]);}
    setWM(0);
    // 塔の面の上の点（面の三角の上に正しく乗せる。式の丸みに置くと、粗い面から浮く）
    const on=(a,t,o)=>{let j=1;while(j<RW.length-1&&RW[j][0]<t)j++;const p=RW[j-1],q=RW[j],y=clamp((t-p[0])/(q[0]-p[0]),0,1),e=((a/TAU%1)+1)%1*N,k=Math.floor(e)%N,x=e-Math.floor(e),k2=(k+1)%N,P=p[1][k],Q=p[1][k2],S=q[1][k2],V=q[1][k];const m=[0,1,2].map(i=>x>=y?P[i]+(Q[i]-P[i])*x+(S[i]-Q[i])*y:P[i]+(S[i]-V[i])*x+(V[i]-P[i])*y);return[m[0]+Math.cos(a)*o,m[1],m[2]+Math.sin(a)*o];};
    const at=(a,t)=>around(U0,T[0],a,skpR(i,t,a)+skpRough(i,t,a));
    const nB=F.length;// 肌の細い筆の跡（短い横の刻み）
    for(let q=0,n=i===0?70:i===5?480:330;q<n;q++){yield;const t=.05+Math.pow(R(),1.2)*(tE-.08),a=R()*TAU,rw=skpR(i,t,a),g=(x,y,o)=>on(a+x/rw,(y-yB)/(H-yB),o),Y0=Y(t),c=mul(tcol(i,t,a),rr(.58,.76)),sl=Math.sin(a*5+t*11)*.45,m=1+Math.floor(R()*R()*5);/* 平行な短い線の組（絵の、線の重なり） */for(let e=0;e<m;e++){const w=rr(5,13),x=(e-m/2)*rr(-3,3),y=Y0+e*rr(3.2,5),h=rr(.7,1.3);const b=[-sl/2,sl*.1-h*.4/w,sl/2];for(let z=0;z<2;z++){const P=z?[g(x+w*.1,y+w*b[1],.35),g(x+w/2,y+w*b[2],.3),g(x+w*.1,y+w*b[1]+h,.35)]:[g(x-w/2,y+w*b[0],.3),g(x+w*.1,y+w*b[1],.35),g(x+w*.1,y+w*b[1]+h,.35)];face(P,c,[U0,y,T[0]]);}}}
    if(i)for(let q=nB;q<F.length;q++)F[q].nr=1;
    // 三日月の刻み目の縦の列と、その上の青い丸窓（絵の、塔の正面に縦に並ぶ物）
    if(i){const ac=i===5?Math.PI-.32:Math.PI+.12;for(let k=0;k<8;k++){const t=(i===5?.13:.3)+k*.032,ak=ac+(k%2?.03:-.02),rk=skpR(i,t,ak),f={p:(x,y,o)=>on(ak+x/rk,(y-yB)/(H-yB),o)},w=(23-k*1.6)*T[1]/70,y=Y(t),dn=4.2-k*.2,P=[-1,-.5,0,.5,1];yield;for(let j=0;j<4;j++){const g=x=>-dn*(1-x*x),th=x=>.5+(4-k*.3)*(1-x*x)*.7,a=P[j],b=P[j+1],o=x=>.45-Math.abs(x)*.1;face([f.p(a*w/2,y+g(a),o(a)),f.p(b*w/2,y+g(b),o(b)),f.p(b*w/2,y+g(b)+th(b),o(b)),f.p(a*w/2,y+g(a)+th(a),o(a))],'#57302a',f.p(0,y,-60));face([f.p(a*w/2,y+g(a)-1.5,.2),f.p(b*w/2,y+g(b)-1.5,.2),f.p(b*w/2,y+g(b),o(b)+.4),f.p(a*w/2,y+g(a),o(a)+.4)],'#d99c74',f.p(0,y,-60));}}
      if(i<5)for(const[t,da,s,v]of[[.585,-.05,1,1.9],[.64,.04,1.15,1.05],[.675,.24,.9,.9],[.725,.12,1,1]]){const f=at(ac+da,t),r=5.4*s*T[1]/70,c=tcol(i,t,ac);ringf(f,0,Y(t),[[r*1.7,-1,c],[r*1.45,2.2,mul(c,1.12)],[r*1.1,2.4,mul(c,1.18)],[r,.6,'#46302c'],[r*.55,.9,'#4f79ad'],[0,1.3,'#9dc0dc']],12,v);}}
    {const n0=F.length;yield*skpClay({F,i,T,H,Y,tE,on,at,tcol,face,smf,win,bx,qd,beam,mul,mix,R:RC,rr:(a,b)=>a+(b-a)*RC(),pick:A=>A[Math.floor(RC()*A.length)],yB,setWM});for(let q=n0;q<F.length;q++)F[q].nr=1;}
    if(i===5)continue;
    // ---- 頭：輪の段・縦の丸い柱の束・はしごの細い窓・丸い頭 ----
    const r0=skpR(i,HT-.02,0)*.985,y0=Y(HT),hh=H-y0,cA=h3(tcol(i,.7,Math.PI)),cH=mix(cA,'#a98a84',.42);yield*tube(U0,T[0],[[y0-5,r0*.99,.8],[y0-2,r0*1.025,1.03],[y0+3,r0*1.03,1.1],[y0+6,r0*.97,.9]],36,mix(cA,'#dba682',.4));yield*tube(U0,T[0],[[y0+4,r0*.9,.6],[H-hh*.1,r0*.86,.8],[H-1,r0*.5,1]],28,mul(cH,.75));
    const n=i===0?9:15;for(let k=0;k<n;k++){yield;const a=(k+.5)/n*TAU,f=around(U0,T[0],a,r0*.93),w=TAU*r0*.95/n*1.04,h=hh*(.86+.09*((k*7)%3)/2),c=mix(mix(cH,pick(['#a2817c','#c58a68','#b47a64','#9d8a8c']),.5),'#d8a07c',R()*.3),d=r0*.075;cap(f,0,y0+3,w,h,d,c,{n:5,dome:1.5,sink:3,no:1});
      if(i===0)continue;if(k%3!==1)win(f,0,y0+hh*rr(.18,.28),w*.3,hh*rr(.26,.36),d-.4,{c:mul(c,1.12),b:.8,lad:7});else{win(f,0,y0+hh*.5,w*.26,w*.4,d-.4,{c:mul(c,1.15),b:.9,glass:'#6f8fae'});qd(f,-w*.12,w*.12,y0+hh*.12,y0+hh*.34,d+.25,'#4c2f29');}
      if(R()<.6)bx(f,-w*.5,w*.5,y0+hh*.63,y0+hh*.63+1.6,0,d*1.12,mul(c,1.1));}
    for(let k=0;k<(i===0?5:9);k++){yield;const a=(k+.3)/(i===0?5:9)*TAU,f=around(U0,T[0],a,r0*.62);cap(f,0,H-hh*.3,TAU*r0*.7/(i===0?5:9)*1.05,hh*(.35+.03*(k%3)),r0*.2,mix(cH,k%3?'#a58a88':'#8e95a0',.45),{n:5,dome:1.1,no:1});}yield*tube(U0,T[0],[[H-hh*.2,r0*.62,1],[H+hh*.05,r0*.5,1.1],[H+hh*.09,r0*.3,1.15],[H+hh*.11,r0*.1,1.2]],14,cH);
    if(i>2)for(const[x,z,h]of[[4,-9,26],[-6,5,17]])beam([U0+x,H-2,T[0]+z],[U0+x,H+h,T[0]+z],1.1,'#4a4038');}
  // ================= 塔の間の棚と抜け穴 =================
  const web=function*(i,yb,hole,sh){const A=Z.T[i],B=Z.T[i+1],va=A[0],vb=B[0],vm=(va+A[1]*1.05+vb-B[1]*1.05)/2,hA=A[2]*.77,hB=B[2]*(i===4?.70:.70),sag=.075*Math.min(A[2],B[2])*(hole?1:.8),top=s=>hA+(hB-hA)*s-sag*4*s*(1-s),bot=yb+(hole?.54*(Math.min(hA,hB)-sag-yb):0),NV=16,cl=(k)=>mix('#b86f50','#a05a43',k),rx=Math.min(1,A[1]/60)*37,hy=hole?bot*.66:0,hb=hole?bot*.56:0,thk=s=>(hole?26:30)*(1-.25*(1-Math.pow(Math.abs(2*s-1),2)));
    for(const e of[-1,1]){const P=(s,y,o)=>[U0+e*(thk(s)+o),y,va+(vb-va)*s];
      // 棚：丸い唇（下へたるむ）と、奥の暗いくぼみ、縦のひだ
      const Y=(j,s)=>bot+(top(s)-bot)*(j/sh);for(let j=1;j<=sh;j++){const lh=(top(.5)-bot)/sh*.36;for(let k=0;k<NV;k++){yield;const s0=k/NV,s1=(k+1)/NV,L=[[-16,-1.02],[-2,-1],[4.5,-.72],[6.5,-.2],[4,.22],[-6,.4]],c=mul(cl(.5+.5*Math.sin(j*2+k)),1.08);for(let m=0;m<5;m++){const a=L[m],b=L[m+1],nn=(x,y)=>[e*x,y,0],na=m<1?nn(-.1,-1):m===1?nn(.5,-.85):m===2?nn(1,-.1):nn(.7,.7),nb=m<1?nn(.3,-1):m===1?nn(1,-.3):m===2?nn(.8,.6):nn(.2,1),ca=mul(c,m===0?.4:m===1?.72:1),cb=mul(c,m===0?.6:m===1?.95:1.08);smf([P(s0,Y(j,s0)+a[1]*lh,a[0]),P(s1,Y(j,s1)+a[1]*lh,a[0]),P(s1,Y(j,s1)+b[1]*lh,b[0]),P(s0,Y(j,s0)+b[1]*lh,b[0])],[na,na,nb,nb],[ca,ca,cb,cb],[U0+e*(thk(s0)-4),Y(j,s0)-lh*.3,va+(vb-va)*(s0+s1)/2]);}
            /* 奥の壁 */face([P(s0,Y(j-1,s0),-14),P(s1,Y(j-1,s1),-14),P(s1,Y(j,s1)-lh*.8,-15),P(s0,Y(j,s0)-lh*.8,-15)],'#4a2b24',[U0,Y(j,s0),va]);}
        const nr=Math.round((vb-va)/8);for(let k=0;k<nr;k++){yield;const s=(k+.5)/nr;if(Math.abs(va+(vb-va)*s-vm)>(vb-va)/2-A[1]*.55)continue;const y0=Y(j-1,s)+lh*.25,y1=Y(j,s)-lh*.95,w=1.1/(vb-va);if(y1-y0<3)continue;const a=[P(s-w,y0,-3),P(s+w,y0,-3),P(s+w,y1,-9),P(s-w,y1,-9)],b=[P(s-w,y0,-15),P(s+w,y0,-15),P(s+w,y1,-15),P(s-w,y1,-15)],ce=P(s,(y0+y1)/2,-12);face(a,'#8a5140',ce);face([a[0],a[3],b[3],b[0]],'#6a3c31',ce);face([a[1],a[2],b[2],b[1]],'#6a3c31',ce);}}
      if(!hole){face([P(0,yb,-14),P(1,yb,-14),P(1,yb,4),P(0,yb,4)],'#3a2621',[U0,yb+50,vm]);continue;}
      // 下の壁：しずく形の抜け穴のふちを丸める
      const NA=36,rg=(q,k)=>{/* k=0 穴のふち → 1 外の四角 */const a=q/NA*TAU,sx=Math.cos(a),sy=Math.sin(a),tw=1-.32*Math.max(0,sy),ix=sx*rx*tw,iy=sy*hb/2,hw=(vb-va)/2,cx=(va+vb)/2-vm,ux=sx>0?hw+cx:hw-cx,uy=sy>0?bot-hy:hy-yb,tt=Math.min(ux/Math.max(.001,Math.abs(sx)),uy/Math.max(.001,Math.abs(sy))),ox=sx*tt,oy=sy*tt;return[ix+(ox-ix)*k,iy+(oy-iy)*k];},KS=[0,.05,.14,.3,.6,1],OS=[-26,-10,0,4,2,0];
      for(let q=0;q<NA;q++)for(let m=0;m<5;m++){yield;const pt=(a,b)=>{const p=rg(a,KS[b]),v=vm+p[0],s=clamp((v-va)/(vb-va),0,1),fl=30*Math.pow(clamp(1-(hy+p[1]-yb)/120,0,1),2);return[U0+e*Math.max(0,thk(s)+OS[b]+fl*(b?1:0)),hy+p[1],v];},nn=(a,b)=>{const t=a/NA*TAU,k=[1,.7,.25,0,0,0][b];return[e*(1-k),-Math.sin(t)*k,-Math.cos(t)*k];},cc=(a,b)=>mul(cl(.5+.4*Math.sin(a*1.7)),[.42,.6,.95,1.05,1,.92][b]);const Q=[[q,m],[q+1,m],[q+1,m+1],[q,m+1]];smf(Q.map(z=>pt(...z)),Q.map(z=>nn(...z)),Q.map(z=>cc(...z)),m<2?[U0-e*200,hy+rg(q,.5)[1]*3,vm+rg(q,.5)[0]*3]:[U0-e*60,hy,vm]);}}
    // 上のふち（棚のいちばん上をつなぐ背）
    for(let k=0;k<NV;k++){const s0=k/NV,s1=(k+1)/NV,q=(s,e)=>[U0+e*(thk(s)-6),top(s)+(top(.5)-bot)/sh*.36*.4,va+(vb-va)*s];face([q(s0,-1),q(s1,-1),q(s1,1),q(s0,1)],'#c98a66',[U0,0,vm]);}
    /* 抜け穴に渡していた白い板は外した（作者の指示 2026-12-26「縦の空洞の白い部分を消す」） */};
  setWM(8);yield*web(0,-14,true,4);for(let i=1;i<4;i++)yield*web(i,-14,true,5);yield*web(4,432,false,2);setWM(0);
  yield*skpGateM({F,U0,UF,UB,FR,wallV,wallU,around,bx,qd,plate,slab,win,cap,ringf,lens,tube,beam,mach,face,smf,gh,mix,mul,R,rr,pick,CR,DK,RD,AM,BLK,h3,obox,rp,yB,tcol,smf,setWM});
  {const K2={F,U0,UF,UB,FR,wallV,wallU,around,bx,qd,tube,beam,face,smf,gh,mix,mul,h3,rp,yB,tcol};yield*skpRuinG(K2);}
  for(const f of F)f.wm=f.wm===8?12:f.wm||11;/* 門・塔の頭・棚の奥・殻・丘の建物の、土でない面は11番の古びた肌。土の面は12番（8番の土を、日なたの色を付けた面に描く印。js/wall-gl.js） */
  yield*skpWallG({F,bx,qd,win,cap,tube,beam,face,smf,around,gh,mix,mul,obox,h3,setWM});}
// ================= 機械の大門と、右の塔の殻、丘の上の建物 =================
function* skpGateM(K){const{F,U0,UF,UB,FR,wallV,wallU,around,bx,qd,plate,slab,win,cap,ringf,lens,tube,beam,mach,face,gh,mix,mul,R,rr,pick,CR,DK,RD,AM,BLK,h3,obox,yB,tcol,smf,setWM}=K,Z=SKZ,TAU=Math.PI*2,LK={bx,mul,h3,face},RL=rng(6637),B0=-8,Y1=165,Y2=207,YC=352,L0=313,L1=397,HX=236,HD=78;
  // ---- 本体のかたまり（暗い芯） ----
  const solid=(u0,u1,vL,v1,y0,y1,c,bot)=>{const f={p:(x,y,o)=>[u1-o,y,x]};bx(f,vL,v1,y0,y1,0,u1-u0,c);face([[u1,y0,vL],[u1,y0,v1],[u1,y1,v1],[u1,y1,vL]],c,[u0,y0,(vL+v1)/2]);};
  solid(UF+2,UB-2,150,HX-1,B0,YC,'#2b292d');solid(UF+HD+1,UB-HD-1,HX-1,L0-1,B0,YC,'#2b292d');solid(UF+24,UB-24,L1+1,580,B0,YC,'#2b292d');solid(UF+4,UB-4,150,585,YC,380,'#4a4640');
  // 広間と道の壁の機械（奥ほど暗く沈める）
  const n0=F.length;
  for(const s of[0,1]){const u0=s?UB-HD:UF,u1=s?UB:UF+HD;yield*mach(wallV(HX,1),u0+4,u1,B0,YC-6,{red:.2});yield*mach(wallU(s?UB-HD:UF+HD,s?1:-1),HX,L0,B0,YC-6,{red:.22,d:1.3});}
  yield*mach(wallV(L0,1),UF+HD,UB-HD,B0,YC-6,{d:.55});yield*mach(wallV(L1,-1),UF+6,UB-6,B0,YC-6,{d:.45});
  // 天井：暗い格子の梁と、たれた管
  for(let u=UF+4;u<UB-6;u+=16){yield;bx(wallU(u,1),HX,L1,YC-9,YC+1,0,4,'#38353a');}for(let v=HX+10;v<L1;v+=17)bx(wallV(v,1),UF+2,UB-2,YC-6,YC+1,0,3,'#322f34');
  for(let k=0;k<46;k++){yield;const u=rr(UF+4,UB-4),v=rr(HX+4,L1-4),h=rr(4,24)*(R()<.3?1.6:1);beam([u,YC,v],[u,YC-h,v],rr(1,2.6),pick(R()<.15?RD:DK));}
  for(let i=n0;i<F.length;i++){const f=F[i];f.c=f.c.map(v=>v*.66);if(f.vn)f.vn=f.vn.map(e=>[e[0],e[1],e[2],e[3]*.66,e[4]*.66,e[5]*.66]);}
  // 道の上のアーチと渡り橋（絵の、細長い空の上に見える橋）
  for(const u of[UF+HD+6,UB-HD-6]){const n=14,ys=x=>300+34*Math.sqrt(Math.max(0,1-Math.pow((x-355)/42,2)));for(let i=0;i<n;i++){const a=L0+(L1-L0)*i/n,b=L0+(L1-L0)*(i+1)/n;for(const e of[-5,5])face([[u+e,ys(a),a],[u+e,ys(b),b],[u+e,YC,b],[u+e,YC,a]],'#4b4a4e',[u-e,YC,a]);face([[u-5,ys(a),a],[u+5,ys(a),a],[u+5,ys(b),b],[u-5,ys(b),b]],'#7b756a',[u,400,355]);}}
  {const f=wallU(U0-7,-1);bx(f,L0-2,L1+2,292,296,-7,7,'#5f625f');for(const o of[-6.5,6.5]){bx(f,L0,L1,301,302,o-.4,o+.4,'#8b8574');for(let v=L0+4;v<L1;v+=9)bx(f,v,v+1,296,301,o-.4,o+.4,'#8b8574');}bx(f,L0-1,L0+34,238,241,-3,3,'#4b4a4e');bx(f,L1-20,L1+1,243,246,-3,3,'#4b4a4e');}
  // ---- 柱 ----
  const column=function*(f,x,r,kd){const c=f.p(x,0,3),cu=c[0],cv=c[2],C=kd===2?'#e4d9bd':'#e8dab6',A=(a)=>around(cu,cv,a,r),front=Math.atan2(f.n(0,0,1)[2],f.n(0,0,1)[0]);
    bx(f,x-r*2,x+r*2,B0,11,-8,r+10,'#d8c8a2');bx(f,x-r*1.6,x+r*1.6,11,20,-8,r+6.5,'#e3d5b0');yield*tube(cu,cv,[[20,r*1.35,.85],[25,r*1.3,1],[28,r*1.02,1]],18,C,{open:1});
    for(const[a,b,s]of[[28,Y1-6,0],[Y2+3,YC-22,1]]){const pr=[];for(let y=a;y<b-8;){const h=Math.min(b-y,rr(24,40));pr.push([y,r,.9],[y+2,r,1],[y+h-1.4,r,1.03],[y+h-1.2,r*.95,.6],[y+h-.2,r*.95,.6]);y+=h;}pr.push([b,r,1]);yield*tube(cu,cv,pr,18,C,{open:1});
      for(let k=0;k<13;k++){const g=A(front+rr(-1.5,1.5)),y=rr(a+4,b-22);if(k%3===0)bx(g,-1.5,1.5,y,y+rr(8,18),-1,.8,pick(['#cbbb94','#b7ab8c','#8d949a']));else qd(g,-.45,.45,y,y+rr(4,15),.15,'#4a4038');}
      for(const e of[-1,1]){const g=A(front+e*1.5);bx(g,-1.2,1.2,a,b,0,3.4,e*(s?1:-1)>0?pick(RD):'#6b7078');for(let y=a+12;y<b;y+=22)bx(g,-2,2,y,y+1.6,-1,4.2,'#8b8574');}
      yield*tube(cu,cv,[[b-1,r,.9],[b+3,r*1.3,1.05],[b+6,r*1.35,1.05]],18,C);}
    // 柱に取り付いた箱・細い管・渡し板（絵の、でこぼこした柱）
    for(let k=0;k<30;k++){yield;const g=A(front+rr(-1.6,1.6)),up=k%2,y=up?rr(Y2+26,YC-40):rr(30,Y1-24),w=rr(2,5.5),h=rr(4,15),o=rr(1.2,4.4);if(k%5===0){bx(g,-.8,.8,y-rr(4,16),y+h+10,-1,2.6,pick(['#8f846f','#77808a','#b4342a']));for(const e of[0,1])bx(g,-1.5,1.5,y+e*h,y+e*h+1.4,-1,3.2,'#6b655a');}else{slab(g,0,y,w,h,-1,o,pick(k%7===3?DK:['#d9caa6','#cbbb94','#b9ad90','#e2d2ab','#a3a39c']),k%3);if(k%3===1)plate(g,0,y+h*.25,w*.5,h*.45,o+.15,k%4?'#2a282b':pick(RD),1);}}
    // 段の間の太い胴：棚・赤い窓・小さな柱
    for(const y of[Y1,Y2-4])bx(f,x-r*1.95,x+r*1.95,y,y+4,-10,r+9,y===Y1?'#a59c86':'#cfc09a');yield*tube(cu,cv,[[Y1+4,r*1.42,.8],[Y1+8,r*1.42,1],[Y2-8,r*1.42,1.05],[Y2-4,r*1.55,.95]],16,CR[1],{open:1});
    {const g=around(cu,cv,front,r*1.42);win(g,0,Y1+9,r*.72,20,.2,{c:'#efe3c4',b:1.8,g:'#7d1f1c',glass:'#d8402f'});for(const e of[-1,1])for(const q of[.62,1.05]){const h=around(cu,cv,front+e*q,r*1.42);cap(h,0,Y1+6,r*.36,26,1.7,pick(CR),{n:4,no:1});}}
    {const g=around(cu,cv,front,r);lens(g,0,Y2+13,r*.42,.4);if(kd===1)win(g,0,Y1-20,r*.5,9,.2,{c:'#cfae6a',g:AM,sq:1});}
    // 頭：受け皿と赤い灯
    bx(f,x-r*1.6,x+r*1.6,YC-16,YC-2,-10,r+6,'#b5aa8e');bx(f,x-r*1.9,x+r*1.9,YC-4,YC+1,-10,r+9,'#ddcfab');if(kd===2)lens(f,x,YC-9,r*.72,r+6.4);else{slab(f,x,YC-14.5,r*1.35,11,r+5,r+8,'#5b5550',1);plate(f,x,YC-13,r*.95,8,r+8.2,'#d8382e',1);plate(f,x-r*.12,YC-11,r*.4,3.6,r+8.4,'#f07a62',1);}};
  // ---- 正面（と裏の正面）----
  for(const f of FR){yield*column(f,221,9.5,1);yield*column(f,415,9.5,2);yield*column(f,492,11,3);
    // 左の端：塔の肌にくい込む細い機械の列
    yield*mach(f,150,209,B0+10,YC,{red:.24,lg:40});for(const x of[221,415,492])for(const e of[-1,1])cap(f,x+e*17,YC-34,8,36,9,pick(CR),{n:4,sink:8});for(const[x,w,y,h]of[[199,9,214,120],[166,10,120,70],[176,8,30,82],[186,9,232,64]])cap(f,x,y,w,h,8,pick(CR),{sink:2});
    // 真ん中と右の柱の間、右の柱と塔の間：奥まった機械の壁と赤い枠
    {const g={p:(x,y,o)=>f.p(x,y,o-22),n:f.n};yield*mach(g,L1,585,B0,YC,{red:.26,d:1.5});
      for(const[a,b]of[[428,478],[507,560]]){const m=(a+b)/2,w=(b-a);for(const[y0,y1]of[[4,Y1-10],[Y2+6,YC-26]]){const t=y0+(y1-y0)*(y0<50?.82:.6);for(const e of[-1,1]){bx(g,m+e*w*.26-1.8,m+e*w*.26+1.8,y0,t,0,15,pick(RD));bx(g,m+e*w*.26-3,m+e*w*.26+3,t-9,t-4,0,17,'#7d2420');}bx(g,m-w*.3,m+w*.3,t,t+4,0,16,'#c2453a');slab(g,m,y0,w*.3,t-y0-8,3,9,'#5f6771');plate(g,m,y0+4,w*.17,t-y0-18,9.2,'#23222a');plate(g,m-w*.02,y0+6,w*.07,t-y0-26,9.4,'#a9b4be');for(const e of[-1,1])cap(g,m+e*w*.41,y0,5.5,(y1-y0)*.9,7,e>0?CR[2]:'#77808a',{n:4});}
        // 間の帯：手すりのある渡り廊下と赤い灯の窓
        bx(g,a-6,b+6,Y1,Y1+4,0,25,'#a59c86');skpLedge(LK,g,a-6,b+6,Y2-4,Y2,0,24,'#cfc09a',RL);bx(g,a-6,b+6,Y1+4,Y2-4,0,14,'#57544f');for(let k=0;k<4;k++){const x=a+(k+.5)*w/4;if(k%2)win(g,x,Y1+10,6,18,14,{c:CR[1],g:'#7d1f1c',glass:'#d8402f'});else{cap(g,x,Y1+4,9,30,6+14,pick(CR),{n:5,sink:0,no:1});}}for(let x=a-5;x<b+5;x+=3)bx(g,x,x+.7,Y1+4,Y1+9,24,24.7,'#8b8574');bx(g,a-6,b+6,Y1+9,Y1+10,23.8,25,'#cfc09a');}}
    // 広間の奥の壁の棚（絵の、暗い中に見える段）と、軒下のクリーム色の太い管
    {const g=wallU(f===FR[0]?UF+HD:UB-HD,f===FR[0]?-1:1);for(const[y,d]of[[60,12],[Y1-4,20],[Y2-2,16],[262,11]]){bx(g,HX,L0,y,y+3.4,0,d,'#6b6c6c');for(let x=HX+3;x<L0;x+=7)bx(g,x,x+.8,y+3.4,y+8,d-1.2,d-.4,'#8b8574');bx(g,HX,L0,y+8,y+8.8,d-1.4,d-.2,'#a59c86');}for(const[x,y]of[[262,Y1+6],[280,Y1+6],[258,266]])win(g,x,y,8,13,6,{c:'#5f6771',g:AM,sq:1});win(g,292,18,14,26,8,{c:'#8c2a25',g:'#2a2f3a',sq:1,b:2.6});win(g,270,70,11,20,7,{c:'#77808a',g:'#1d1b1c'});}
    for(const[a,b,y]of[[252,322,338],[262,300,331]]){bx(f,a,b,y,y+7,-14,-6,'#d9caa6');for(let x=a;x<b;x+=11)bx(f,x,x+2,y-1,y+8,-15,-5,'#8f846f');}
    // ---- 軒：棚を重ね、小さな箱と管を規則正しく並べる ----
    for(const[y0,y1,o,c]of[[YC,YC+5,14,'#b9ad90'],[YC+5,YC+12,8,'#4a4640'],[YC+12,YC+16,17,'#d6c8a4'],[YC+16,YC+23,10,'#6a645a'],[YC+23,YC+28,15,'#e0d2ae']])(o>13?skpLedge(LK,f,150,585,y0,y1,-4,o,c,RL):bx(f,150,585,y0,y1,-4,o,c));
    for(let x=158,k=0;x<576;k++){yield;const w=rr(9,30),y=pick([YC+1,YC+12,YC+23]),o=rr(17,24);if([221,415,492].every(q=>Math.abs(x+w/2-q)>w/2+12)&&k%2)bx(f,x,x+w,y,y+rr(4,9),6,o,pick(['#cdbd98','#b9ad90','#8f846f','#a3a39c']));x+=w+rr(2,10);}
    for(let x=154,k=0;x<582;x+=6.2,k++){yield;bx(f,x,x+3.6,YC+5.6,YC+11.4,8,11,k%7===3?pick(RD):k%3?'#8b8574':'#2a282b');cap(f,x+2,YC+16,4.6,7,3.4+10,k%5===2?'#77808a':pick(CR),{n:4,sink:0,no:1});if(k%4===0)bx(f,x,x+1.6,YC-7,YC+1,8,12,'#5a554d');}
    // ---- 上の階：左は低い壁と四角いくぼみ ----
    const Y=380;bx(f,150,345,Y,421,-60,2,'#cbb58c');skpLedge(LK,f,150,345,421,425,-60,6,'#dccba4',RL);
    for(let x=212,k=0;x<340;x+=8.5,k++){yield;cap(f,x,Y,8.4,rr(8,13),7,k%4===1?'#c98a74':pick(CR),{n:4,sink:0,no:1});}
    yield*tube(...(p=>[p[0],p[2]])(f.p(192,0,4)),[[Y,11,.9],[Y+50,11,1],[Y+52,13,1.05],[Y+57,13,1.05],[Y+58,8,1],[Y+72,8,1],[Y+76,3,1.1]],14,CR[0]);bx(f,176,206,Y+76,Y+82,-6,12,'#a9a08a');bx(f,183,199,Y+82,Y+98,-4,9,'#d9caa6');beam(f.p(188,Y+98,2),f.p(188,Y+132,2),2.4,'#5f6771');beam(f.p(177,Y+90,2),f.p(207,Y+90,2),1.6,'#5f6771');win(around(...(p=>[p[0],p[2]])(f.p(192,0,4)),f===FR[0]?Math.PI:0,11),0,Y+14,5,28,.1,{c:CR[0],g:'#3a434e'});
    win(f,230,Y+15,17,17,2.5,{c:'#d8c7a0',b:3.4,sq:1});for(let k=0;k<3;k++)bx(f,222.5,237.5,Y+18+k*4.5,Y+19.4+k*4.5,5,7,'#6b655a');
    slab(f,278,Y+9,58,31,1,8,'#ddcca4',1);plate(f,278,Y+14,46,22,8.2,BLK,1);for(const[a,b,c,d,k]of[[258,263,14,34,'#7b756a'],[268,276,14,24,'#b4342a'],[276,284,14,20,'#c8473a'],[284,297,14,28,'#5f6771'],[288,294,28,31,'#c8473a'],[262,298,34,36,'#8b8574']])bx(f,a,b,Y+c,Y+d,2,9.5,k);
    win(f,322,Y+16,13,18,2.5,{c:'#d8c7a0',b:2.6,glass:'#8d3a30'});
    // 右：丸い肩の家が、塔へ向かって高くなる
    bx(f,340,585,Y,446,-60,-1,'#bfa87f');bx(f,432,590,446,484,-60,-3,'#c39a6c');
    for(const[x,w,h,d,c]of[[352,15,58,8,'#d2a878'],[374,42,82,17,'#d9c9a4'],[400,11,70,9,'#a3a39c'],[411,10,63,8,'#d9caa6'],[423,14,78,11,'#cdbd98'],[437,10,68,8,'#8d989f'],[467,50,104,19,'#d4c29b'],[499,14,92,11,'#a3a39c'],[512,13,84,10,'#dcbf90'],[530,22,112,13,'#d9a873'],[552,18,98,11,'#e0cda2'],[571,18,120,12,'#cc9a66']]){cap(f,x,Y,w,h,d,c,{n:8,sink:2});for(let k=0;k<3;k++){const y=Y+h*rr(.05,.5),q=x+rr(-.07,.07)*w;qd(f,q-.35,q+.35,y,y+rr(5,h*.2),d+.12,'#8a7756');}}
    for(const[x,w,h,d,c]of[[346,12,26,14,'#cdbd98'],[402,13,34,15,'#b9ad90'],[416,10,48,14,'#e2d2ab'],[431,12,30,17,'#c98a5e'],[442,8,44,14,'#d9caa6'],[503,12,56,17,'#cdbd98'],[518,12,38,18,'#e6dabb'],[540,13,60,18,'#a3a39c'],[553,12,34,18,'#d9caa6'],[567,13,74,17,'#dcbf90']]){cap(f,x,Y,w,h,d,c,{n:6,sink:2});if(h>32){win(f,x,Y+h*.3,w*.34,h*.32,d-.4,{c:mul(h3(c),1.12),b:.9,lad:h>50?6:0});}else for(let k=0;k<4;k++)qd(f,x-w*.24,x+w*.24,Y+h*(.2+k*.13),Y+h*(.25+k*.13),d*.99,'#4a4038');}
    win(f,374,Y+14,15,40,16.2,{c:'#efe5cb',b:3.2,glass:'#3f4650'});bx(f,361,387,Y+4,Y+11,10,21,'#d9caa6');for(let x=362;x<387;x+=4)qd(f,x,x+1.6,Y+5,Y+10,21.1,'#4a4038');for(const e of[-1,1])cap(f,374+e*15,Y,7,46,20,'#efe5cb',{n:4,no:1,sink:0});
    win(f,467,Y+10,22,56,18,{c:'#ece0c2',b:4,g:'#17161a'});for(const[x,c]of[[460,'#8d989f'],[467,'#c9d2d6'],[474,'#8d989f']])bx(f,x-1.4,x+1.4,Y+10,Y+40+(x===467?14:4),20,23.2,c);bx(f,452,482,Y+40,Y+42.5,20,24,'#d9caa6');slab(f,467,Y+76,16,13,16,21,'#d9caa6');plate(f,467,Y+78,8,8,21.2,'#3a322c');for(const e of[-1,1])cap(f,467+e*20,Y,8,64,21,'#d9caa6',{n:4,no:1,sink:0});
    bx(f,446,488,Y,Y+7,8,25,'#cdbd98');for(let x=448;x<488;x+=3.6)qd(f,x,x+1.4,Y+1,Y+6,25.1,'#4a4038');lens(f,530,Y+72,5,12.6,'#b4632c');win(f,530,Y+20,8,26,12.4,{c:'#e8c08c',b:1.8,lad:6});win(f,552,Y+50,7,22,10.4,{c:'#efe0bc',b:1.6,glass:'#5c86a8'});
    // さらに上：黄土のアーチと、その中のクリーム色の丸い筒
    cap(f,486,470,62,54,9,'#d59a5c',{n:8,sink:4});win(f,478,474,16,24,8.6,{c:'#e0ac6c',b:3,g:'#2a2220'});for(const[x,h]of[[492,24],[501,19]])cap(f,x,474,8,h,13,CR[0],{n:5,sink:0});cap(f,452,466,14,34,8,'#7c9a94',{n:5});
    // 軒と上の階の、はみ出した箱・縦の管・汚れの流れた跡・細い竿（絵の、込み入った感じ）
    for(let k=0;k<64;k++){yield;const x=rr(156,582);if([221,415,492].some(q=>Math.abs(x-q)<27))continue;const w=rr(4,13),y=pick([YC-9,YC-4,YC+3,YC+13,YC+22]),h=rr(6,17),o=rr(13,22);if(k%3===0)bx(f,x-w/2,x+w/2,y,y+h,4,o,pick(k%6?CR:DK));else if(k%3===1){bx(f,x-.9,x+.9,YC-rr(8,40),YC+rr(8,46),12,o-1,k%5===0?pick(RD):pick(['#77808a','#8f846f','#4b4f57']));}else{slab(f,x,y,w,h,8,o-2,pick(['#a59c86','#8f846f','#cdbd98','#77808a']),1);plate(f,x,y+h*.2,w*.55,h*.5,o-1.8,k%4?'#2a282b':pick(RD),1);}}
    for(let k=0;k<70;k++){yield;const x=rr(215,580),y=Y+rr(0,x<340?34:78),h=rr(5,17),o=x<340?2.3:19.5;if(x>340)continue;qd(f,x-.35,x+.35,y,y+h,o,'#8a7756');}
    for(let k=0;k<11;k++){const x=rr(345,580),y0=Y+(x>440?100:70),o=rr(-30,-8);beam(f.p(x,y0-34,o),f.p(x,y0+rr(8,34),o),rr(.9,1.7),pick(['#4a4038','#8f846f']));}
    for(const[x,y,w,h]of[[360,446,14,16],[384,446,18,11],[404,446,9,24],[424,446,13,13],[446,484,12,14],[524,484,16,22],[548,484,12,34],[568,484,16,20]]){cap(f,x,y-3,w,h+3,10,pick(CR),{n:5,sink:14,no:1});if(h>12)win(f,x,y+3,w*.3,h*.4,9.7,{c:'#e2d2ab',b:.8});}
    // 屋根の上の小さな機械
    for(let k=0;k<26;k++){yield;const x=rr(215,336),o=rr(-50,-6),h=rr(3,11);if(k%3)bx(f,x-3,x+3,425,425+h,o-3,o+3,pick(k%5?CR:DK));else yield*tube(...(p=>[p[0],p[2]])(f.p(x,0,o)),[[425,2.6,.9],[425+h,2.6,1],[425+h+1.5,1,1.1]],8,pick(CR));}}
  // 門の両わきを包む土の盛り上がり（絵の、塔の土が門のふちへかぶさり、足元で砂の土手になる形）
  {const clay=function*(cu,cv,pr,ti,sd){const n=20,c0=h3(tcol(ti,.45,Math.PI)),rd=(k,p)=>{const a=k/n*TAU,w=1+.3*fbm(Math.cos(a)*1.7+sd,Math.sin(a)*1.7+p[0]/60,2671,2)+.1*Math.sin(a*5+p[0]/38+sd);return[cu+Math.cos(a)*p[1]*w*(p[2]||1),p[0],cv+Math.sin(a)*p[1]*w];};let A=null,pA=null;for(const p of pr){const B=[];for(let k=0;k<n;k++)B.push(rd(k,p));if(A)for(let k=0;k<n;k++){yield;const j=(k+1)%n,q=[A[k],A[j],B[j],B[k]],dy=p[0]-pA[0],dr=pA[1]-p[1],N=e=>{const a=e/n*TAU;return[Math.cos(a)*dy,dr,Math.sin(a)*dy];},cc=(e,z)=>mul(mix(c0,'#d8a268',clamp(1-z[0]/34,0,.8)),1+.16*fbm(e*.8+sd,z[0]/16,2673,2));smf(q,[N(k),N(j),N(j),N(k)],[cc(k,pA),cc(j,pA),cc(j,p),cc(k,p)],[cu,(pA[0]+p[0])/2-Math.abs(dr)*3,cv]).bk=1;}A=B;pA=p;}};
    const L=[[-14,50,1.5],[4,38,1.35],[24,28,1.2],[60,21],[120,17],[190,15],[260,14],[330,14],[392,13],[430,9],[446,3]],Q=[[-14,58,1.5],[4,44,1.35],[24,32,1.2],[60,25],[120,21],[190,17],[260,15],[330,14],[392,13],[450,11],[500,8],[520,3]];
    setWM(8);for(const u of[UF+4,UB-4]){yield*clay(u,152,L,4,u);yield*clay(u,578,Q,5,u+3);}setWM(0);}
  // 門の足元：崩れた石の台、白い卵形の部屋、アーチの小屋
  {const eg=(u,v,s)=>function*(){const g=gh(u,v);yield*tube(u,v,[[g-6,s*1.5,.8],[g+s*.5,s*1.35,.9],[g+s*.55,s*.95,.9],[g+s*1.6,s*1.05,1],[g+s*2.4,s*.92,1.04],[g+s*3,s*.6,1.08],[g+s*3.25,s*.15,1.12]],16,'#ece0c4');for(let k=0;k<9;k++){const f=around(u,v,Math.PI-1.3+k*.33,s*1.0);bx(f,-s*.05,s*.05,g+s*.6,g+s*2.3,-1,s*.09,'#cbb994');}};yield*eg(UF-52,168,13)();yield*eg(UF-34,556,9)();}
  {const f=FR[0];for(const[x,w,h,o]of[[300,18,30,16],[282,12,20,24]]){cap(f,x,B0,w,h+8,o,'#dfd0aa',{n:6,sink:10});win(f,x,0,w*.4,h*.55,o*.98,{c:'#efe3c4',g:'#3a434e'});}for(const[x0,x1,h,o]of[[402,432,13,30],[404,424,20,22],[440,470,10,26],[206,236,12,28],[212,228,18,20],[472,515,15,30]])bx(f,x0,x1,B0,h,0,o,pick(CR));}
  for(let k=0;k<210;k++){yield;const v=rr(160,570),u=UF-rr(16,66);if(Math.abs(v-Z.GV)<46)continue;const g=gh(u,v),s=rr(2,8);obox(u,v,R()*3,s*1.3,s,g-2,g+s*rr(.4,1.2),pick(R()<.2?DK:CR),null,.8);}
  // ================= 右の塔の殻：うろこのように重なる、頭の丸い筒 =================
  {const T=Z.T[5],H=T[2],PC=['#ddcfae','#cfb58c','#d8a878','#c9966a','#d99b60','#d8ae62','#b3aca0','#9ca285','#a2adb0','#c6957e','#e6dabb','#c4ab88','#d6c39c','#c99f78'],Yt=t=>yB+(H-yB)*t;
    const TR=[[.585,68,.0,2],[.645,74,.5,1],[.70,72,.2,0],[.755,74,.7,0],[.81,70,.35,0],[.862,66,.1,0],[.91,58,.6,0]];
    for(let j=0;j<TR.length;j++){const[t0,h0,off,md]=TR[j],n=20-(j>4?2:0),r=skpR(5,Math.min(.92,t0),0);for(let k=0;k<n;k++){yield;const a=(k+off)/n*TAU+Math.PI,da=Math.atan2(Math.sin(a-Math.PI),Math.cos(a-Math.PI));/* 下の段は、門の側だけが低くまで続く（絵の、左下へ下がる殻のふち） */if(md===2&&(da<.25||da>1.5))continue;if(md===1&&da<-.35&&da>-1.9)continue;
        const rt=skpR(5,Math.min(.925,t0+.03),a)*(j===6?.9:1),f=around(U0,T[0],a,rt),w=TAU*rt/n*(k%3===1?rr(.62,.8):rr(1,1.3)),h=h0*(k%3===1?rr(1.2,1.75):rr(.9,1.35)),y=Yt(t0)+rr(-9,6),d=rr(8,17),c=mix(PC[(k*5+j*3+Math.floor(R()*3))%PC.length],'#bd9068',.4);cap(f,0,y,w,h,d,c,{n:7,sink:7,dome:rr(.7,1.05),back:1});
        const q=R(),lc=mul(c,1.13);if(q<.26)win(f,rr(-.1,.1)*w,y+h*.3,w*.24,h*.36,d-.8,{c:lc,b:1.3,lad:7,g:'#3a2c26'});else if(q<.44)win(f,rr(-.12,.12)*w,y+h*.25,w*.24,h*.3,d-.8,{c:lc,b:1.3,glass:'#4a6c96'});else if(q<.6){cap(f,0,y+h*.05,w*.58,h*.7,d+4,mix(c,pick(PC),.55),{n:5,sink:0});qd(f,-w*.05,w*.05,y+h*.2,y+h*.5,d+4.3,'#43342c');}else if(q<.75){for(const e of[-1,1])qd(f,e*w*.16-1.1,e*w*.16+1.1,y+h*.48,y+h*.6,d*.93,'#3a2c26');bx(f,-w*.42,w*.42,y+h*.36,y+h*.36+1.8,0,d+1,lc);}else if(q<.86){for(let e=0;e<8;e++)qd(f,w*.12,w*.32,y+h*(.15+e*.07),y+h*(.18+e*.07),d*.93,'#4a382e');}
        /* 殻のすき間の細い管 */if(R()<.55){const g=around(U0,T[0],a+Math.PI/n,rt);cap(g,0,y-4,w*.17,h*rr(.5,.9),d*.8,pick(['#8f8878','#e6dabb','#6b7078','#c9966a']),{n:4,no:1});}}}
    // 頂：丸い頭の輪と、竿
    {const r=skpR(5,.92,0);yield*tube(U0,T[0],[[Yt(.9),r*.93,.8],[Yt(.985),r*.8,.9],[H+3,r*.45,1],[H+8,r*.12,1.05]],24,'#c49a74');for(const[n,rk,y,h,wk]of[[13,.72,.93,64,1.05],[8,.42,.955,54,1.05]])for(let k=0;k<n;k++){yield;const f=around(U0,T[0],k/n*TAU+rk,r*rk);cap(f,0,Yt(y)+rr(-4,3),TAU*r*rk/n*wk,h,r*.17,mix(PC[(k*5+n)%PC.length],'#d8b58c',.4),{n:6,dome:.9,sink:5});if(k%3===0)win(f,0,Yt(y)+h*.35,5,h*.22,r*.165,{c:'#e6dabb',b:1});}for(const[x,z,h]of[[-40,-34,46],[-20,-64,34],[14,20,28]])beam([U0+x,H-6,T[0]+z],[U0+x,H+h,T[0]+z],1.5,'#3f3833');}
    const at=(a,t)=>around(U0,T[0],a,skpR(5,t,a));
    // 赤い灯の3つ組（左の下）、細長い赤い輪、渦の丸窓、白い箱
    {const f=at(Math.PI+.42,.68),y=Yt(.68);slab(f,2,y-17,44,40,-8,17,'#b9ac90',1);for(const[x,q]of[[-9,9],[-9,-7],[13,-6]])lens(f,x,y+q,6.6,17.2);}
    {const f=at(Math.PI-.34,.695),y=Yt(.695);ringf(f,0,y,[[11,8,'#c9966a'],[10,17,'#e0b48a'],[7,17.4,'#8e2622'],[5,15,'#c8332c'],[0,15.6,'#5a1c1a']],14,1.7);}
    {const f=at(Math.PI-.5,.6),y=Yt(.6),q=tw=>mul(h3('#c98a5e'),tw);ringf(f,0,y,[[29,-3,q(.8)],[26,6,q(1)],[22,7.5,q(1.15)],[20.5,5,'#6d8292'],[15,4,'#9db4c2'],[13.4,6.4,q(.9)],[9.6,6.6,q(1.1)],[8.6,3.6,'#5d7080'],[4.4,3.8,'#b9785a'],[0,4.6,'#d99a72']],22);bx(f,-1,24,y-1.8,y+1.8,4,7,q(1.05));for(let k=0;k<4;k++)beam(f.p(20+k*3,y+24+k*4,2),f.p(46+k*3,y+6+k*5,2),2,k%2?'#8f9aa0':'#d9caa6');}
    {const f=at(Math.PI+.02,.615),y=Yt(.615);slab(f,0,y,18,25,-18,12,'#e6dabb',1);ringf(f,1,y+14,[[5.4,12.2,'#8f8878'],[4.4,13.4,'#d9caa6'],[3,13.2,'#3a322c'],[0,13.4,'#6b7078']],10);bx(f,-20,-9,y+4,y+18,-18,8,'#8da0aa');}}
  // ================= 右の丘の上の古い機械の建物：蜂の巣のような丸い段 =================
  {const H=Z.H,y0=gh(H[0],H[1])-5,BC=['#b79a5c','#7f827c','#5a5f66','#c4a666','#94815a','#66747e','#d0b77e'];let y=y0;
    for(const[r,h,n]of[[106,15,30],[88,16,26]]){yield*tube(H[0],H[1],[[y-8,r,.7],[y+h,r*.97,1]],30,'#8a7c5c');for(let k=0;k<n;k++){yield;const f=around(H[0],H[1],k/n*TAU,r*.98);if(k%4===1)win(f,0,y+3,5,h*.5,.5,{c:pick(BC),g:'#23262c'});else cap(f,0,y,TAU*r/n*.8,h*rr(.9,1.7),5,pick(BC),{n:4,no:1});}y+=h;}
    for(const[r,h,n]of[[64,30,18],[62,30,18],[57,28,16],[48,26,14],[36,22,11]]){yield*tube(H[0],H[1],[[y,r,.6],[y+h-4,r*.97,.7],[y+h-3,r*1.06,1.1],[y+h,r*1.05,1.1]],28,'#6f6a5a');for(let k=0;k<n;k++){yield;const f=around(H[0],H[1],(k+(y%2))/n*TAU,r*.97);cap(f,0,y+1,TAU*r/n*.78,h*.84,6,BC[(k*3+n)%7],{n:5,dome:.8,no:1});win(f,0,y+h*.22,TAU*r/n*.24,h*.38,5.4,{c:'#d8c48e',b:.9,g:k%4===2?'#e8b860':'#23262c'});}y+=h;}
    yield*tube(H[0],H[1],[[y,34,.9],[y+10,28,1],[y+18,16,1.05],[y+22,5,1.1]],20,'#a08e62');for(let k=0;k<8;k++){const a=k/8*TAU,x=H[0]+Math.cos(a)*22,z=H[1]+Math.sin(a)*22;beam([x,y+8,z],[x,y+24+(k%3)*12,z],1.6,'#4c4640');}
    for(let k=0;k<22;k++){yield;const a=k/22*TAU+R()*.2,r=112+R()*18,u=H[0]+Math.cos(a)*r,v=H[1]+Math.sin(a)*r,g=gh(u,v),s=rr(5,9),h=rr(10,34);yield*tube(u,v,[[g-6,s,.8],[g+h,s*.95,1],[g+h+s*.5,s*.4,1.1]],10,pick(BC));if(k%2)beam([u,g+h,v],[u,g+h+rr(26,70),v],1.5,'#4c4640');}}}
