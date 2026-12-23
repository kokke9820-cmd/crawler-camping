/* ================= 大きな残骸の部品（2026-12-23。継ぎ目のある太い管・じゃばらの管・柵4種類・枯れ株） =================
   ruins.js の rkKit が作る道具箱 K に足す。元の絵：IMG_1258（杭の柵）・1259（じゃばらの管）・1262（輪の継ぎ目のある太い管と石積み）。 */
function rkKit2(K){const{R,face,bar,pick,rr}=K,P2=Math.PI*2;
  // 曲線にそった輪の土台：t の所の [中心,横,縦,進む向き]。長さも返す
  const path=pts=>{let L=0,p=null;const Q=[];for(let i=0;i<=60;i++){const q=rkSpl(pts,i/60);if(p)L+=Math.hypot(...RKsub(q,p));p=q;}let S=null;for(let i=0;i<=160;i++){const t=i/160,D=norm(RKsub(rkSpl(pts,Math.min(1,t+0.01)),rkSpl(pts,Math.max(0,t-0.01))));if(!S)S=norm(RKcrs(D,Math.abs(D[1])>0.95?[1,0,0]:[0,1,0]));S=norm(RKadd(S,D,-(S[0]*D[0]+S[1]*D[1]+S[2]*D[2])));Q.push([S,RKcrs(S,D),D]);}
    return{L,at:t=>rkSpl(pts,t),fr:t=>Q[Math.round(clamp(t,0,1)*160)]};};
  const ringF=(W,n)=>(t,r,e)=>{const p=W.at(clamp(t,0,1)),f=W.fr(t),q=e?RKadd(p,f[2],e):p;return Array.from({length:n},(_,k)=>{const a=k/n*P2;return RKadd(RKadd(q,f[0],Math.cos(a)*r),f[1],Math.sin(a)*r);});};
  const band=(A,B,cf,ref)=>{for(let k=0,n=A.length;k<n;k++){const j=(k+1)%n;face([A[k],A[j],B[j],B[k]],cf(k),ref);}};
  // ちぎれた口：厚みのあるふち、暗い中、ぎざぎざの板、垂れた線
  const mouth=(W,ring,t,s,r,n,c)=>{const p=W.at(t),f=W.fr(t),A=ring(t,r),B=ring(t,r*0.84),D=ring(t,r*0.8,-s*r*1.3),o=RKadd(p,f[2],s*r*2);
    for(let k=0;k<n;k++){const j=(k+1)%n;face([A[k],A[j],B[j],B[k]],RKmul(c,1.12),RKadd(p,f[2],-s*9));face([B[k],B[j],D[j],D[k]],RKmul(c,k%3?0.36:0.28),RKadd(RKadd(p,RKsub(B[k],p),4),RKsub(B[j],p),4));if(R()<0.6)face([A[k],A[j],RKadd(RKadd(A[k],RKsub(A[j],A[k]),R()),f[2],s*r*rr(0.1,0.45))],RKmul(c,rr(0.7,1)),RKadd(p,f[2],-s));}
    face(D,'#0f0c0b',RKadd(p,f[2],-s*r*9));
    for(let i=0;i<4;i++){const a=R()*P2,q=RKadd(RKadd(p,f[0],Math.cos(a)*r*0.6),f[1],Math.sin(a)*r*0.6),m=RKadd(RKadd(q,f[2],s*r*rr(0.3,0.9)),[0,-rr(0,r*0.5),0]);bar(RKadd(q,f[2],-s*r*0.6),m,r*0.09,r*0.09,pick(['#2b2320','#4a3a30','#6a4a3a']));}};
  // 継ぎ目のある太い管：鋼板の筒を輪でつないだ形。seg＝1本の長さ、cf(t,k)＝色、gone＝はがれる割合
  K.duct=(pts,rf,n,o)=>K.later(()=>{o=o||{};const W=path(pts),r=typeof rf==='function'?rf:()=>rf,cc=typeof o.c==='function'?o.c:()=>RKa(o.c||'#8f8a80'),ring=ringF(W,n),N=Math.max(2,Math.round(W.L/(o.seg||8))),w=0.55/W.L,sub=o.sub||2,gone=o.gone==null?0.013:o.gone;
    for(let j=0;j<N;j++){const t0=j/N,t1=(j+1)/N,tn=rr(0.86,1.1),sag=1-rr(0,0.035),pk=Math.floor(R()*n);let A=ring(t0+w,r(t0)*sag);
      for(let i=1;i<=sub;i++){const t=t0+w+(t1-t0-2*w)*i/sub,tm=t-(t1-t0)/sub/2,B=ring(t,r(t)*sag),ref=W.at(tm);
        for(let k=0;k<n;k++){const q=(k+1)%n,c=RKmul(cc(tm,k/n),tn*(0.93+0.14*(((k+pk)>>1)*7%5)/5)*((k+pk)%4===0?0.9:1));
          if(R()<gone){const g=v=>RKadd(v,RKsub(ref,v),0.16),a=g(A[k]),b=g(A[q]),d=g(B[q]),e=g(B[k]);face([a,b,d,e],'#15110f',ref);for(const[u,v,x,y]of[[A[k],A[q],b,a],[B[k],B[q],d,e],[A[k],B[k],e,a],[A[q],B[q],d,b]])face([u,v,x,y],RKmul(c,0.62),RKadd(ref,RKsub(RKadd(u,RKsub(x,u),0.5),ref),1.6));if(R()<0.6)bar(a,d,0.35,0.35,'#4a3c34');continue;}
          face([A[k],A[q],B[q],B[k]],c,ref);
          // 絵にある短い横の傷：つぎ目の近くと、板の途中
          if(r(tm)>3.5&&R()<(o.nick==null?0.34:o.nick)){const u=rr(0.08,0.8),l=rr(0.05,0.16),va0=rr(0.05,0.5),v1=va0+rr(0.25,0.45),m=(x,y)=>{const a=RKadd(A[k],RKsub(B[k],A[k]),x),b=RKadd(A[q],RKsub(B[q],A[q]),x),z=RKadd(a,RKsub(b,a),y);return RKadd(z,norm(RKsub(z,W.at(tm))),0.12);};face([m(u,va0),m(u,v1),m(u+l*0.5,v1),m(u+l*0.5,va0)],RKmul(c,0.42),ref);}
          // つぎ当ての板
          if(r(tm)>5&&R()<0.045){const v=[A[k],A[q],B[q],B[k]],m=[0,1,2].map(z=>(v[0][z]+v[1][z]+v[2][z]+v[3][z])/4),up=norm(RKsub(m,ref));face(v.map(z=>RKadd(RKadd(m,RKsub(z,m),0.8),up,0.4)),RKmul(R()<0.4?RKmix(c,'#8a4a34',0.6):c,rr(1.05,1.25)),ref);}}
        A=B;}
      // つなぎの輪：細い暗いすき間と、張り出したつば（前後の面つき）
      if(j<N-1||o.last){const q=r(t1),big=j%4===3,e=(big?1.05:0.5),h=big?1.1:1.055,p=W.at(t1),L0=ring(t1,q*0.97,-e-0.3),L1=ring(t1,q*h,-e),L2=ring(t1,q*h,e),L3=ring(t1,q*0.97,e+0.3),cl=k=>RKmul(cc(t1,k/n),0.8);
        band(L0,L1,k=>RKmul(cl(k),0.62),p);band(L1,L2,k=>RKmul(cl(k),(k%2?0.95:1.12)*tn),p);band(L2,L3,k=>RKmul(cl(k),0.62),p);}}
    if(!o.closed0)mouth(W,ring,w,-1,r(0),n,cc(0,0));if(!o.closed1)mouth(W,ring,1-w,1,r(1),n,cc(1,0));});
  // じゃばらの管：山と谷が細かく並ぶ、曲がる管。根元に締め輪、先はちぎれて口があく
  K.hose=(pts,rf,n,o)=>K.later(()=>{o=o||{};const W=path(pts),r=typeof rf==='function'?rf:()=>rf,c=RKa(o.c||'#94554a'),ring=ringF(W,n),pt=o.pitch||Math.max(1.1,r(0.4)*0.42),N=Math.max(3,Math.round(W.L/pt)),sd=R()*99,cc=(t,k)=>{const q=fbm(t*7+sd,k/n*4,31,2);let v=RKmix(c,'#665a50',clamp(0.35+q*1.2,0,0.85));if(q>0.22)v=RKmix(v,'#8e4c3a',0.45);return RKmul(v,0.9);};
    let A=ring(0,r(0)*0.9);face(A,'#17110f',RKadd(W.at(0),W.fr(0)[2],9));const flat=new Set();for(let i=0;i<N/9;i++)flat.add(2+Math.floor(R()*(N-3)));
    for(let j=0;j<N;j++){const t0=j/N,t1=(j+1)/N,a=t0+(t1-t0)*0.3,b=t0+(t1-t0)*0.7,q=r(t0)*(flat.has(j)?0.93:1.06),p=W.at((t0+t1)/2),C=ring(a,q),D=ring(b,q),E=ring(t1,r(t1)*0.86);
      band(A,C,k=>RKmul(cc(t0,k),0.66),p);band(C,D,k=>RKmul(cc(t0,k),0.98+0.12*((k*5+j*3)%4)/4),p);band(D,E,k=>RKmul(cc(t0,k),0.72),p);A=E;}
    // 締め輪（根元と途中）
    for(const t of(o.clamp0===0?[]:[0.02]).concat(W.L>26?[0.5]:[])){const q=r(t)*1.2,e=r(t)*0.24,p=W.at(t),X=[ring(t,r(t)*0.9,-e),ring(t,q,-e),ring(t,q,e),ring(t,r(t)*0.9,e)];for(let i=0;i<3;i++)band(X[i],X[i+1],k=>RKmul('#6d665c',i===1?(k%3?1:0.75):0.6),p);}
    mouth(W,ring,1,1,r(1)*0.96,n,RKmul(c,0.8));});
  // 管の受け口：p＝外板の面、D＝外向き、r＝管の太さ、o.in＝船の中へ入れる長さ。厚い台の板・じょうご形の根元・筒・締め輪・ボルト・控え板
  K.socket=(p,D,r,o)=>K.later(()=>{o=o||{};D=norm(D);const n=16,c=RKa(o.c||'#7c3a35'),W=path([RKadd(p,D,-(o.in||6)),RKadd(p,D,r*1.6)]),L=(o.in||6)+r*1.6,at=e=>((o.in||6)+e)/L,ring=ringF(W,n),dk=RKmul(c,0.6),G=(e,q)=>ring(at(e),q),mid=e=>RKadd(p,D,e);
    const S=[[-(o.in||6),r*1.5],[0.0,r*1.5],[0.02,r*1.78],[r*0.16,r*1.78],[r*0.18,r*1.5],[r*0.62,r*1.2],[r*0.98,r*1.2],[r*1,r*1.36],[r*1.24,r*1.36],[r*1.26,r*1.17]];
    let A=G(S[0][0],S[0][1]);for(let i=1;i<S.length;i++){const B=G(S[i][0],S[i][1]),fl=S[i][1]!==S[i-1][1]&&S[i][0]-S[i-1][0]<0.1,t=S[i][0];band(A,B,k=>RKmul(i===8?RKmix(c,'#8d8478',0.55):c,(fl?0.8:1)*(0.92+0.16*((k*7+i*5)%5)/5)),fl?RKadd(p,D,S[i][1]>S[i-1][1]?t+9:t-9):mid(t-0.3));A=B;}
    band(A,G(r*1.1,r*0.9),()=>dk,mid(-9)); // 管とのすき間の暗いふち
    const f=W.fr(1),P=(e,a,q)=>RKadd(RKadd(RKadd(p,D,e),f[0],Math.cos(a)*q),f[1],Math.sin(a)*q);
    for(let k=0;k<12;k++){const a=(k+0.5)/12*P2;bar(P(r*0.14,a,r*1.64),P(r*0.27,a,r*1.64),r*0.14,r*0.14,'#a89a86');}
    for(let k=0;k<8;k++){const a=k/8*P2,X=norm(RKcrs(D,P(0,a,1).map((v,i)=>v-p[i]))),v=[P(r*0.17,a,r*1.7),P(r*0.17,a,r*1.3),P(r*0.95,a,r*1.18),P(r*0.95,a,r*1.3)],w=r*0.05;for(const g of[-1,1])face(v.map(z=>RKadd(z,X,g*w)),RKmul(c,1.1),RKadd(v[0],X,-g*9));face([RKadd(v[0],X,w),RKadd(v[0],X,-w),RKadd(v[3],X,-w),RKadd(v[3],X,w)],RKmul(c,1.25),p);}
    for(let k=0;k<3;k++){const a=(k+0.3)/3*P2;bar(P(r*1.02,a,r*1.42),P(r*1.22,a,r*1.42),r*0.3,r*0.16,'#6d665c');}});
  // 折れた枯れ株（先のとがった、ゆがんだ柱）
  K.stump=(x,z,r,h,c)=>{const n=5,a0=R()*P2,lx=rr(-0.3,0.3)*h,lz=rr(-0.3,0.3)*h,B=[],T=[];for(let i=0;i<n;i++){const a=a0+i/n*P2,q=r*rr(0.8,1.25);B.push([x+Math.cos(a)*q*1.35,-0.6,z+Math.sin(a)*q*1.35]);T.push([x+lx+Math.cos(a)*q*0.7,h*rr(0.6,1.1),z+lz+Math.sin(a)*q*0.7]);}const ref=[x+lx/2,h*0.4,z+lz/2];for(let i=0;i<n;i++){const j=(i+1)%n;face([B[i],B[j],T[j],T[i]],RKmul(c,rr(0.8,1.1)),ref);}const m=[x+lx,h*0.55,z+lz];for(let i=0;i<n;i+=1)face([T[i],T[(i+1)%n],m],RKmul(c,0.55),[x+lx,-99,z+lz]);};
  /* 柵4種類（st）：stake＝先をとがらせた杭を縄で結ぶ／scrap＝船の外板を立てかけた塀／rib＝曲がった骨組みを並べた柵／rope＝柱とたるんだ綱。
     人が集めて立てた物なので、高さ・傾き・抜けをそろえない */
  const f0=K.fence;
  K.fence=(pts,h,o)=>{o=o||{};const st=o.st||'stake';let l=0;for(let i=0;i<60;i++){const a=rkSpl(pts,i/60),b=rkSpl(pts,(i+1)/60);l+=Math.hypot(a[0]-b[0],a[1]-b[1]);}
    const at=d=>{const t=clamp(d/l,0,1),p=rkSpl(pts,t),a=rkSpl(pts,Math.max(0,t-0.008)),b=rkSpl(pts,Math.min(1,t+0.008)),m=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0],p[1],(b[0]-a[0])/m,(b[1]-a[1])/m];},cols=o.cols||['#a8966c','#8f7c56','#b7a57c','#75654a'],sm=h<3.2,k=o.k||1;
    // 杭1本：とがった先、根元は土の中。u＝列の向きの傾き、v＝前後の傾き
    const post=(p,w,hh,u,v,c,tip)=>{const X=[p[2],0,p[3]],Z=[-p[3],0,p[2]],Y=(a,b,y)=>[p[0]+X[0]*a+Z[0]*b+X[0]*u*y+Z[0]*v*y,y,p[1]+X[2]*a+Z[2]*b+X[2]*u*y+Z[2]*v*y],q=w/2,b=tip?hh-Math.min(hh*0.3,w*1.6):hh,B=[Y(-q,-q,-3),Y(q,-q,-3),Y(q,q,-3),Y(-q,q,-3)],T=[Y(-q*0.85,-q*0.85,b),Y(q*0.85,-q*0.85,b),Y(q*0.85,q*0.85,b),Y(-q*0.85,q*0.85,b)],rf=Y(0,0,b/2);
      for(let i=0;i<4;i++){const j=(i+1)%4;face([B[i],B[j],T[j],T[i]],RKmul(c,[1,0.86,0.96,0.82][i]),rf);if(tip)face([T[i],T[j],Y(rr(-q,q)*0.4,0,hh)],RKmul(c,1.22),rf);}if(!tip)face(T,RKmul(c,1.2),rf);return Y(0,0,b*0.62);};
    const gaps=[];if(!sm)for(let d=rr(20,60);d<l;d+=rr(34,90))gaps.push([d,rr(2,7)]);const gap=d=>gaps.some(g=>Math.abs(d-g[0])<g[1]);
    if(st==='stake'){const g=o.gap||rr(0.85,1.15);let pv=null;for(let d=0;d<l;d+=g*rr(0.75,1.5)){const p=at(d),fall=gap(d);p[0]+=-p[3]*rr(-0.35,0.35);p[1]+=p[2]*rr(-0.35,0.35);const c=RKmul(pick(cols),rr(0.75,1.12));
        if(fall){if(R()<0.35)bar([p[0],0.35,p[1]],[p[0]-p[3]*h*rr(0.5,1)+rr(-1,1),0.5,p[1]+p[2]*h*rr(0.5,1)+rr(-1,1)],0.6,0.55,c);pv=null;continue;}
        const m=post(p,g*rr(0.45,0.8),h*rr(0.55,1)*(R()<0.09?1.45:1),rr(-0.09,0.09),rr(-0.1,0.1),c,R()<0.8);if(pv&&R()<0.92)bar(pv,m,sm?0.16:0.3,sm?0.16:0.34,'#5a4a34');pv=m;}}
    else if(st==='scrap'){let d=0;while(d<l){const w=rr(3,8)*(sm?0.4:1),p=at(d+w/2),q=at(d),hh=h*rr(0.7,1.25);if(!gap(d)){const v=rr(-0.16,0.16),c=RKmul(pick(o.plate||['#8a433c','#6f3a34','#7a7568','#5d6a60','#93806a']),rr(0.8,1.1)),Z=[-p[3],p[2]],X=[p[2],p[3]],Y=(a,y,e)=>[p[0]+X[0]*a+Z[0]*(v*y+e),y,p[1]+X[1]*a+Z[1]*(v*y+e)],s=w*0.54,sk=rr(-0.6,0.6),V=[[-s,-2],[s,-2],[s+sk,hh*rr(0.8,1.05)],[s*rr(0.1,0.5),hh*rr(0.95,1.12)],[-s+sk,hh*rr(0.75,1)]],F0=V.map(z=>Y(z[0],z[1],0.18)),F1=V.map(z=>Y(z[0],z[1],-0.18)),m=Y(0,hh/2,0);
          face(F0,c,m);face(F1,RKmul(c,0.8),m);for(let i=1;i<5;i++){const j=(i+1)%5;face([F0[i],F0[j],F1[j],F1[i]],RKmul(c,1.25),m);}
          // 板の折り目・穴・支えの棒
          for(const e of[0.18+0.08,-0.26])for(const y of[0.28,0.66])if(R()<0.8)face([Y(-s*0.92,hh*y,e),Y(s*0.92,hh*y,e),Y(s*0.92,hh*y+0.28,e),Y(-s*0.92,hh*y+0.28,e)],RKmul(c,0.5),m);
          if(R()<0.3){const a=rr(-s*0.5,s*0.3),y=hh*rr(0.35,0.6);for(const e of[0.27,-0.27])face([Y(a,y,e),Y(a+1.1,y,e),Y(a+1.1,y+1,e),Y(a,y+1,e)],'#1a1412',m);}
          bar(Y(-s*0.8,hh*0.75,-0.3),[p[0]-Z[0]*hh*0.55,-0.4,p[1]-Z[1]*hh*0.55],0.4,0.4,'#4a3a30');}
        post(q,sm?0.35:0.7,h*rr(0.9,1.35),rr(-0.05,0.05),0,'#5a4c3e',false);d+=w;}}
    else if(st==='rib'){const g=(o.gap||3.4);for(let d=0;d<l;d+=g*rr(0.8,1.25)){if(gap(d))continue;const p=at(d),hh=h*rr(0.8,1.4),Z=[-p[3],p[2]],c=RKmul(pick(o.cols||['#8a8272','#9a8f78','#6f675a']),rr(0.85,1.1)),q=u=>{const a=u*1.9;return[p[0]+Z[0]*Math.sin(a)*hh*0.42+p[2]*u*rr(-0.1,0.1),hh*(u<1?Math.sin(Math.min(1.57,a*0.86)):1)-(u===0?2:0),p[1]+Z[1]*Math.sin(a)*hh*0.42];};let a=q(0);for(let i=1;i<=5;i++){const b=q(i/5),w=1.15-i*0.16;bar(a,b,w*0.8,w,RKmul(c,i%2?1:0.92));a=b;}}
      let a=null;for(let d=0;d<l;d+=g*1.6){const p=at(d),b=[p[0]-p[3]*h*0.36,h*0.55+rr(-0.3,0.3),p[1]+p[2]*h*0.36];if(a&&!gap(d))bar(a,b,0.35,0.35,'#5d5346');a=b;}}
    else{const g=o.gap||9;let pv=null;for(let d=0;d<=l;d+=g*rr(0.85,1.15)){const p=at(d),m=post(p,0.75,h*rr(0.85,1.2),rr(-0.12,0.12),rr(-0.12,0.12),RKmul(pick(cols),rr(0.7,1)),false);for(let i=0;i<4;i++){const a=R()*P2;K.chunk([p[0]+Math.cos(a)*0.9,0.3,p[1]+Math.sin(a)*0.9],rr(0.5,0.9),0.7,'#6f675c');}
        if(pv&&!gap(d))for(const y of[1.35,0.75]){let a=[pv[0],pv[1]*y,pv[2]];for(let i=1;i<=4;i++){const t=i/4,b=[pv[0]+(m[0]-pv[0])*t,(pv[1]+(m[1]-pv[1])*t)*y-Math.sin(t*3.14)*h*0.16,pv[2]+(m[2]-pv[2])*t];bar(a,b,0.2,0.2,'#6b5a42');a=b;if(i<4&&R()<0.35)face([b,[b[0]+p[2]*0.8,b[1],b[2]+p[3]*0.8],[b[0]+p[2]*0.4,b[1]-1.4,b[2]+p[3]*0.4]],pick(['#a5463c','#c2a45e','#7f8a86']),[b[0]-p[3],b[1],b[2]+p[2]]);}}pv=m;}}
    if(!o.nocol){const m=Math.ceil(l/11);for(let i=0;i<=m;i++){const p=rkSpl(pts,i/m);K.cols.push([p[0],p[1],5,h]);}}if(o.berm!==0)K.berm(pts,h*0.45,h*2.4,o.b0||'#2f2a28',o.b1||'#46403a',{smooth:1});};
  return K;}
