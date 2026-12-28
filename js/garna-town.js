'use strict';
/* ================= ガルナの街を組み立てる（作者の指示 2026-12-25） =================
   map.js の cityParts から garaParts を呼ぶ。場所の計算は js/garna-plan.js、講堂の船は js/garna-ship.js。
   座標は [u, 高さ−街の中心の高さ, v]。最後にまとめて世界の向きへ回す */
const GZC={W:['#f4ead4','#efe0c2','#fbf3e0','#e8d6b4','#f6e4c4','#ecdcc4','#f8ecd0'],A:['#a83428','#a83428','#c88a2c','#3a6a86','#7a3a2a','#5a7a44'],ST:'#a8927a',S2:'#8f7a64',S3:'#c0aa8e',WD:'#6e4c30',FL:['#3f6fae','#f2efe6','#c23c30','#4a8a4a','#e0b03a']};
function* garaParts(c){const Y=c.h,F=[],EMF=[],PL=yield*garPlanG();
  const mix=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1)),mul=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
  const face=(v,col,ref)=>{const f=polyFace(v,col,ref);if(T.air)f.air=1;/* 浮き止めの表に入れない物（段々畑） */F.push(f);return f;},efc=(v,col,ref)=>{EMF.push(polyFace(v,col,ref));};
  const gh=(u,v)=>{const o=TERDRAW;TERDRAW=true;const w=garW(u,0,v),h=groundH(w[0],w[2])-Y;TERDRAW=o;return h;};
  // 棒：A から B へ、幅 w・高さ h
  const beam=(A,B,w,h,col)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)||1,ux=dx/L,uy=dy/L,uz=dz/L;let sx=-uz,sz=ux,sl=Math.hypot(sx,sz);if(sl<1e-6){sx=1;sz=0;sl=1;}sx/=sl;sz/=sl;const vx=-(uy*sz),vy=uz*sx-ux*sz,vz=uy*sx,P=(p,a,b)=>[p[0]+sx*a*w/2+vx*b*h/2,p[1]+vy*b*h/2,p[2]+sz*a*w/2+vz*b*h/2],S=[[1,1],[1,-1],[-1,-1],[-1,1]],m=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];for(let i=0;i<4;i++){const a=S[i],b=S[(i+1)%4];face([P(A,a[0],a[1]),P(B,a[0],a[1]),P(B,b[0],b[1]),P(A,b[0],b[1])],i%2?mul(col,.86):col,m);}for(const q of[A,B])face(S.map(s=>P(q,s[0],s[1])),mul(col,.9),m);};
  // 箱：真ん中 (u,v)、向き a、奥行き d・幅 w、y0〜y1
  const box=(u,v,a,d,w,y0,y1,col,top)=>{const ca=Math.cos(a),sa=Math.sin(a),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+i*d/2*ca-j*w/2*sa,v+i*d/2*sa+j*w/2*ca]),m=[u,(y0+y1)/2,v];for(let i=0;i<4;i++){const e=q[i],f=q[(i+1)%4];face([[e[0],y0,e[1]],[f[0],y0,f[1]],[f[0],y1,f[1]],[e[0],y1,e[1]]],i%2?mul(col,.88):col,m);}face(q.map(e=>[e[0],y1,e[1]]),top||mul(col,1.06),m);};
  const cyl=(u,v,y0,y1,r0,r1,n,col,cap)=>{const m=[u,(y0+y1)/2,v],P=(i,r,y)=>[u+Math.cos(i/n*6.2832)*r,y,v+Math.sin(i/n*6.2832)*r];for(let i=0;i<n;i++)face([P(i,r0,y0),P(i+1,r0,y0),P(i+1,r1,y1),P(i,r1,y1)],i%3?col:mul(col,.92),m);if(cap)face(Array.from({length:n},(_,i)=>P(i,r1,y1)),cap===true?mul(col,1.05):cap,[u,y1-5,v]);};
  const T={Y,face,efc,beam,box,cyl,gh,mix,mul,R:rng(4401)};
  // ================= 坂の街とまわりの崖の、遠くから見える粗い地面（近くは js/land.js の細かい地面が描く） =================
  {const S=14,U0=-1078,V0=-932,NU=192,NV=141,P=new Array(NU*NV);
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){if(!(j&31))yield;const u=U0+i*S,v=V0+j*S,q=gnAt(u,v);if(!q||q[1]>250||u<-1070)continue;const rv=garRvAt(u,v),pd=GNQ.P.some(o=>Math.hypot(u-o[0],v-o[1])<o[2]+16);P[i*NV+j]=[u,gh(u,v),v,rv&&rv[0]<17||pd?3.2-Math.max(0,rv?(6.6-rv[0])*.42:0):0];}
    const at=(i,j)=>P[clamp(i,0,NU-1)*NV+clamp(j,0,NV-1)];
    const D=new Float32Array(NU*NV);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const p=at(i,j);if(!p)continue;const a=at(i+1,j)||p,b=at(i-1,j)||p,e=at(i,j+1)||p,f=at(i,j-1)||p,sl=Math.hypot(a[1]-b[1],e[1]-f[1])/(2*S);D[i*NV+j]=p[1]-1.6-Math.min(2.4,sl*2.4)-Math.max(0,p[3]);}
    for(let i=0;i<NU-1;i++)for(let j=0;j<NV-1;j++){if(!(j&31))yield;const k=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>{const p=at(a,b);return p&&[p[0],D[a*NV+b],p[2]];});if(k.some(p=>!p))continue;const e=Math.abs(k[0][1]-k[2][1])<Math.abs(k[1][1]-k[3][1])?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];for(const t of e){const v=t.map(n=>k[n]);const f=face(v,'#c68c60',[v[0][0],v[0][1]-900,v[0][2]]);f.air=f.gd=1;/* gd＝いつも地面として色をつなぐ（急な崖で外れた面が黒いしみに見えた）。air＝急な崖でも trimGround に外させない（外すと暗い穴が見えた） */}}}
  // ================= 家 =================
  hsBegin(c);const GY=Math.atan2(GRN.A[1],GRN.A[0]),pk=(A,r)=>A[Math.floor(r*A.length)%A.length];let n=0;
  for(const[u,v,an,d,w,s,r]of PL.H){if(n++%8===0)yield;const p=garW(u,0,v);hsSeat(c,'gar',p[0],p[2],GY+an,d,w,s*HSH3+.3,mul(pk(GZC.W,r*7.3%1),.95+r*.08),pk(GZC.A,r*31.7%1),r,{dp:4});}
  T.air=1;yield*gnFields(c,T);T.air=0;yield*gnRiverParts(PL,T);yield*gnBridges(PL,T);yield*gnSquares(c,PL,T);yield*gnDress(c,PL,T);yield*gnShip(c,T);
  hsEnd(c);
  // ================= 世界の向きに回して、形に分ける =================
  const A=GRN.A,B=GRN.B,rot=n=>[n[0]*A[0]+n[2]*B[0],n[1],n[0]*A[1]+n[2]*B[1]],W=f=>{f.v=f.v.map(p=>garW(p[0],p[1]+Y,p[2]));f.n=rot(f.n);if(f.vn)f.vn=f.vn.map(e=>rot(e).concat(e.slice(3)));f.s=shadeOf(f.n);f.fc=garW(f.fc[0],f.fc[1]+Y,f.fc[2]);};
  yield*gEach1(F,W);yield*gEach1(EMF,W);const Q=[],chunk=function*(L,o){let cur=[],n=0;for(const f of L){yield;if(n+f.v.length>60000){Q.push(partOf(cur,o));cur=[];n=0;}cur.push(f);n+=f.v.length;}if(cur.length)Q.push(partOf(cur,o));};
  yield*chunk(F);yield*chunk(EMF,{em:1,glow:.35});GRN.tris=F.concat(EMF).reduce((s,f)=>s+f.v.length-2,0);return Q;}
// ---- 川：水面・低い石積みの岸・小さな段の滝・崖を落ちる滝・池 ----
function* gnRiverParts(PL,T){const{Y,face,gh,mix,mul}=T,R=rng(9091),W=GNZ.W,WC=['#43939b','#4797a0','#408f98'],FM='#e6f4f4';
  for(let b=0;b<PL.R.length;b++){const P=PL.R[b],N=P.length,nr=i=>{const a=P[Math.max(0,i-1)],c=P[Math.min(N-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[-(c[1]-a[1])/l,(c[0]-a[0])/l];},NR=P.map((_,i)=>nr(i));
    const at=(i,o,y)=>[P[i][0]+NR[i][0]*o,P[i][2]-Y+y,P[i][1]+NR[i][1]*o],near=(i,m)=>b>0&&PL.R[0].some(q=>Math.hypot(q[0]-P[i][0],q[1]-P[i][1])<m),pond=(i,m)=>PL.P.some(p=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1])<p[2]+m);
    let wt=null;for(let i=0;i+1<N;i++){yield;const dy=P[i][2]-P[i+1][2],l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),sl=dy/l,cl=(q=>q&&q[0]>-2)(gnAt(P[i][0],P[i][1])),ref=[P[i][0],P[i][2]-Y-60,P[i][1]];if(l<.3)continue;
      const y0=-1.15,wd=cl?W+.6:W+.35;
      if(sl>.42){// 崖を落ちる滝：白い筋の束と、わきの水の筋
        const wd=(cl?W+.6:W+.35)*(b?1:1.35);/* 本流の滝は、遠くからも見えるように太い */for(let k=0;k<5;k++){const a=-wd+k*wd*2/5,e=a+wd*2/5,o=(b?.25:.7)+((k*7+i)%3)*.22;face([at(i,a,y0+o),at(i,e,y0+o),at(i+1,e,y0+o),at(i+1,a,y0+o)],k%2?FM:mix('#9fd0d6',FM,.45+R()*.45),ref);}
      }else{// ふだんの流れ：3本の帯で、真ん中が明るい。急な所ほど白い
        const w=clamp((sl-.1)/.3,0,1);for(let k=0;k<3;k++){const a=[-wd,-wd*.45,wd*.45][k],e=[-wd*.45,wd*.45,wd][k];face([at(i,a,y0),at(i,e,y0),at(i+1,e,y0),at(i+1,a,y0)],mix(WC[(i+k)%3],FM,w*.55+(k===1?.05+.05*Math.sin(i*.7):0)),ref);}
        if(i%13===3&&!cl){/* 石の段と白い泡 */face([at(i,-wd,y0+.12),at(i,wd,y0+.12),at(i+1,wd,y0+.06),at(i+1,-wd,y0+.06)].map((p,j)=>j<2?p:[P[i][0]+(p[0]-P[i][0])*1,p[1],p[2]]),mix(WC[1],FM,.38),ref);for(let k=0;k<4;k++){const o=-wd+1+k*(wd*2-2)/3;T.box(at(i,o,0)[0],at(i,o,0)[2],R()*3,1.1,1.4,at(i,o,y0-1.4)[1],at(i,o,y0+.22+R()*.2)[1],GZC.S2);}}}
      // 岸の石積み（橋と池と合流の所は切る）
      const onM=(j,o)=>{const p=at(j,o,0);return garMainD(p[0],p[2])<GNZ.RW+2;};if(near(i,W+3)||pond(i,-1)&&pond(i+1,-1))continue;if(cl){for(const g of[-1,1])if(R()<.8){const p=at(i,g*(wd+1.3+R()*1.6),0),s=1.6+R()*2.6;gnRock(T,p[0],p[1]-1,p[2],s,R,'#a0765a');}continue;}
      for(const g of[-1,1]){if(onM(i,g*(W+1))||onM(i+1,g*(W+1)))continue;/* 道にかかる側だけ切る（斜めに交わると、石積みが道の上へ出た） */const lx=onM(i,g*(W+4.2))||onM(i+1,g*(W+4.2)),I=g*(W+.3),O=g*(W+1.15),X=g*(lx?W+1.6:W+4.2),k=.92+.1*((i*3+(g>0?1:0))%4)/3,tp=mul(GZC.S3,k),ob=j=>{const q=at(j,X,0),h=gh(q[0],q[2]);return[q[0],Math.min(h+.05,q[1]+.6),q[2]];};
        face([at(i,I,y0-1.6),at(i+1,I,y0-1.6),at(i+1,I,.42),at(i,I,.42)],mul(GZC.ST,k*(i%2?.86:.78)),at(i,g*(W+3),0));face([at(i,I,.42),at(i+1,I,.42),at(i+1,O,.42),at(i,O,.42)],tp,ref);
        face([at(i,O,.42),at(i+1,O,.42),at(i+1,O,.05),at(i,O,.05)],mul(tp,.8),at(i,0,0));face([at(i,O,.06),at(i+1,O,.06),ob(i+1),ob(i)],mix('#b08e66','#9c9a5c',.25+.5*R()),ref);const a=ob(i),e=ob(i+1);face([a,e,[e[0],e[1]-3.5,e[2]],[a[0],a[1]-3.5,a[2]]],'#a07c58',at(i,0,0));}}}
  // 池
  PL.P.forEach(([u,v,r,y],k)=>{const y1=y-Y,n=36,e=i=>r*(1+.07*Math.sin(i/n*6.2832*3+k)+.05*Math.sin(i/n*6.2832*5)),P=(i,f,h)=>[u+Math.cos(i/n*6.2832)*e(i)*f,h,v+Math.sin(i/n*6.2832)*e(i)*f];for(let i=0;i<n;i++){const open=garRvAt(...[P(i+.5,1.05,0)].map(p=>[p[0],p[2]])[0]);face([P(i,0,y1-1.12),P(i,.55,y1-1.12),P(i+1,.55,y1-1.12)],'#2f7f8c',[u,-900,v]);face([P(i,.55,y1-1.12),P(i,1.02,y1-1.12),P(i+1,1.02,y1-1.12),P(i+1,.55,y1-1.12)],k?mix('#57a2a0','#c8b48c',.25):'#4a9ca2',[u,-900,v]);
      if(open&&open[0]<W+1.5)continue;if(!k||i%3){const s=mul(GZC.S3,.86+.2*R());face([P(i,1,y1-2.6),P(i+1,1,y1-2.6),P(i+1,1,y1+.5),P(i,1,y1+.5)],mul(s,.8),[u+Math.cos(i/n*6.2832)*r*3,y1,v+Math.sin(i/n*6.2832)*r*3]);face([P(i,1,y1+.5),P(i+1,1,y1+.5),P(i+1,1.12,y1+.5),P(i,1.12,y1+.5)],s,[u,-900,v]);face([P(i,1.12,y1+.5),P(i+1,1.12,y1+.5),P(i+1,1.12,y1-1),P(i,1.12,y1-1)],mul(s,.84),[u,y1,v]);}}});}
// ごつごつした岩
function gnRock(T,u,y,v,s,R,col){const n=6,A=[],B=[];for(let i=0;i<n;i++){const a=i/n*6.2832+R()*.5,r=s*(.75+R()*.45);A.push([u+Math.cos(a)*r,y-s*.7,v+Math.sin(a)*r]);B.push([u+Math.cos(a+.2)*r*.72,y+s*(.35+R()*.35),v+Math.sin(a+.2)*r*.72]);}const t=[u,y+s*(.75+R()*.3),v],m=[u,y-s*.2,v];for(let i=0;i<n;i++){const j=(i+1)%n,k=T.mul(col,.82+R()*.3);T.face([A[i],A[j],B[j],B[i]],k,m);T.face([B[i],B[j],t],T.mul(k,1.06),m);}}
// ---- 橋：歩く人の石のアーチ橋と、中央の道の車両の橋 ----
function* gnBridges(PL,T){const{Y,face,box,beam,gh,mul}=T;
  /* 橋の長さは、川を斜めに渡る分だけ長くする。両はしは地面の高さに着け、水ぎわの石積みより上を渡る（作者の指示 2026-12-28「水が橋に重なったり、橋がしっかり地面と接続されていないもの」） */
  for(const b of PL.BR){yield;const hw=2.3,ca=Math.cos(b.a),sa=Math.sin(b.a),Q=(s,o,y)=>[b.u+ca*s-sa*o,y,b.v+sa*s+ca*o],G=(s,o)=>{const p=Q(s,o,0);return gh(p[0],p[2]);},y0=b.y-Y+.1,sn=Math.max(.55,b.s),W=(GNZ.W+.7+hw*Math.sqrt(1-sn*sn))/sn,M=W+1,
      top=y0+.55,gm=s=>Math.max(G(s,-hw),G(s,0),G(s,hw))+.07,E=[-1,1].map(g=>{let l=M+2;while(l<M+11&&gm(g*l)<top-.42*(l-M))l+=.5;return[g*l,gm(g*l)];}),hA=Math.max(top,E[0][1]),hB=Math.max(top,E[1][1]),
      H=s=>s<-M?E[0][1]+(hA-E[0][1])*(s-E[0][0])/(-M-E[0][0]):s>M?E[1][1]+(hB-E[1][1])*(E[1][0]-s)/(E[1][0]-M):hA+(hB-hA)*(s+M)/(2*M)+1.05*(1-(s/M)**2),lo=s=>Math.abs(s)>=W-.01?Math.min(y0-3,G(s,-hw)-1.2,G(s,hw)-1.2):y0-.75+1.35*Math.sqrt(Math.max(0,1-(s/W)**2)),SS=[E[0][0],(E[0][0]-M)/2,-M,-W];for(let k=1;k<12;k++)SS.push(-W+2*W*k/12);SS.push(W,M,(E[1][0]+M)/2,E[1][0]);
    for(let i=0;i+1<SS.length;i++){const s0=SS[i],s1=SS[i+1],m=(s0+s1)/2,in0=Math.abs(m)<W,l0=in0?(Math.abs(s0)>=W-.01?y0-.75:lo(s0)):lo(m),l1=in0?(Math.abs(s1)>=W-.01?y0-.75:lo(s1)):lo(m),d=[Q(m,0,-900)[0],-900,Q(m,0,0)[2]];face([Q(s0,-hw,H(s0)),Q(s1,-hw,H(s1)),Q(s1,hw,H(s1)),Q(s0,hw,H(s0))],mul(GZC.S3,i%2?1.02:.94),d);
      for(const g of[-1,1]){const c=[b.u,H(m),b.v];face([Q(s0,g*(hw+.4),Math.min(l0,H(s0)-.4)),Q(s1,g*(hw+.4),Math.min(l1,H(s1)-.4)),Q(s1,g*(hw+.4),H(s1)+.85),Q(s0,g*(hw+.4),H(s0)+.85)],mul(GZC.W[1],i%2?.9:.84),c);face([Q(s0,g*hw,H(s0)),Q(s1,g*hw,H(s1)),Q(s1,g*hw,H(s1)+.85),Q(s0,g*hw,H(s0)+.85)],mul(GZC.W[1],.8),Q(m,g*9,H(m)));face([Q(s0,g*hw,H(s0)+.85),Q(s1,g*hw,H(s1)+.85),Q(s1,g*(hw+.4),H(s1)+.85),Q(s0,g*(hw+.4),H(s0)+.85)],'#a04634',d);}
      if(in0)face([Q(s0,-hw-.4,l0),Q(s1,-hw-.4,l1),Q(s1,hw+.4,l1),Q(s0,hw+.4,l0)],mul(GZC.S2,.7),[b.u,H(m)+20,b.v]);}
    /* アーチの両わきの台（水の中から立つ） */for(const g of[-1,1])face([Q(g*W,-hw-.4,y0-3),Q(g*W,hw+.4,y0-3),Q(g*W,hw+.4,y0-.7),Q(g*W,-hw-.4,y0-.7)],mul(GZC.S2,.8),Q(g*(W+5),0,y0-1));
    for(const[s,y]of E){const g=Math.sign(s),e=s+g*2.6,c=[Q(s,-hw-.4,y),Q(s,hw+.4,y),Q(e,hw+.7,G(e,hw+.7)+.05),Q(e,-hw-.7,G(e,-hw-.7)+.05)];/* 入口の踏み石：四すみを、その場の地面に着ける */face(c,mul(GZC.S3,.9),Q(s,0,-900));for(let k=0;k<4;k++){const a=c[k],o=c[(k+1)%4];face([a,o,[o[0],o[1]-2.4,o[2]],[a[0],a[1]-2.4,a[2]]],mul(GZC.S2,.86),Q(s+g*1.3,0,y));}
      for(const g2 of[-1,1]){const p=Q(s,g2*(hw+.2),0);box(p[0],p[2],b.a,.9,.9,Math.min(y,G(s,g2*(hw+.2)))-2,y+1.5,'#f2e8d2');box(p[0],p[2],b.a,1.15,1.15,y+1.5,y+1.75,'#a04634');}}}
  // 車両の橋：道の幅のまま渡り、両わきに厚い石の欄干。川は下のアーチをくぐる
  for(const[u,v,a,yb,ra]of PL.MB){yield;const hw=GNZ.RW+1.2,ca=Math.cos(a),sa=Math.sin(a),Q=(s,o,y)=>[u+ca*s-sa*o,y,v+sa*s+ca*o],G=s=>{const p=Q(s,0,0);return gh(p[0],p[2]);},W0=5.6/Math.max(.5,Math.abs(Math.sin(ra-a)));
    /* 川は道を斜めにくぐるので、左右の欄干は、それぞれの側で川が出る所（sk）を真ん中にする。アーチの高さは、坂の道にそわせる */
    for(const g of[-1,1]){const sk=g*hw/Math.tan(ra-a),A=sk-W0-3.5,B=sk+W0+3.5,N=22,ar=s=>G(s)-1.8+1.5*Math.sqrt(Math.max(0,1-((s-sk)/W0)**2)),SS=Array.from({length:N+1},(_,i)=>A+(B-A)*i/N),O=g*(hw+1),I=g*hw,J=g*(GNZ.RW-1),t=s=>G(s)+1.25;
      for(let i=0;i<N;i++){const s0=SS[i],s1=SS[i+1],m=(s0+s1)/2,k=i%2?1:.92,op=Math.abs(m-sk)<W0,lo=s=>op?ar(s):G(s)-4.6;
        face([Q(s0,O,lo(s0)),Q(s1,O,lo(s1)),Q(s1,O,t(s1)),Q(s0,O,t(s0))],mul(GZC.ST,k),Q(m,0,t(m)));face([Q(s0,I,G(s0)-1.2),Q(s1,I,G(s1)-1.2),Q(s1,I,t(s1)),Q(s0,I,t(s0))],mul(GZC.ST,k*.9),Q(m,g*30,t(m)));face([Q(s0,I-g*.12,t(s0)),Q(s1,I-g*.12,t(s1)),Q(s1,O+g*.12,t(s1)),Q(s0,O+g*.12,t(s0))],mul(GZC.S3,k),[u,-900,v]);
        /* 路面を欄干まで広げる（道のふちの地面が沈み、欄干が離れて見えた） */face([Q(s0,J,G(s0)+.13),Q(s1,J,G(s1)+.13),Q(s1,I+g*.1,G(s1)+.13),Q(s0,I+g*.1,G(s0)+.13)],mul(GZC.S3,i%2?.96:.9),Q(m,0,-900));
        if(op){/* アーチの奥の暗がりと、アーチの厚み */face([Q(s0,I+g*.1,G(s0)-4.6),Q(s1,I+g*.1,G(s1)-4.6),Q(s1,I+g*.1,ar(s1)+.1),Q(s0,I+g*.1,ar(s0)+.1)],'#1e1814',Q(m,0,G(m)-2));face([Q(s0,I,ar(s0)),Q(s1,I,ar(s1)),Q(s1,O,ar(s1)),Q(s0,O,ar(s0))],mul(GZC.S2,.7),Q(m,g*(hw+.5),G(m)+30));}}
      for(const s of[A,sk-W0*.42,sk+W0*.42,B]){const p=Q(s,g*(hw+.5),0),y=G(s),e=s===A||s===B;box(p[0],p[2],a,1.9,1.9,e?y-4.6:y-.25,y+2.2,'#e8dcc2');box(p[0],p[2],a,2.3,2.3,y+2.2,y+2.55,'#a04634');T.cyl(p[0],p[2],y+2.55,y+3.5,.75,.2,8,'#e0b03a',true);}}}}
// ---- 広場：石畳の輪・市の屋台・旗の柱・水場・祈りの塔 ----
function* gnSquares(c,PL,T){const{Y,face,box,beam,cyl,gh,mix,mul}=T,R=rng(3307),GY=Math.atan2(GRN.A[1],GRN.A[0]);
  const onRoad=(u,v,m)=>garMainD(u,v)<GNZ.RW+m,flag=(u,v,h,a)=>{const y=gh(u,v);beam([u,y-.6,v],[u,y+h,v],.26,.26,GZC.WD);T.cyl(u,v,y+h,y+h+.5,.3,.05,6,'#e0b03a');};
  for(let q=0;q<GNZ.SQ.length;q++){const[cu,cv,r]=GNZ.SQ[q],n=72,RG=[0,.18,.42,.46,.72,.76,.97,1.03],P=(i,f,h)=>{const u=cu+Math.cos(i/n*6.2832)*r*f,v=cv+Math.sin(i/n*6.2832)*r*f;return[u,gh(u,v)+h,v];},pave=['#cdbb9c','#bfa988','#d8c8aa','#c4b090'];
    const V=RG.map(f=>Array.from({length:n+1},(_,i)=>P(i,f,.16)));for(let k=0;k+1<RG.length;k++){yield;for(let i=0;i<n;i++){const edge=k===2||k===4||k===6,col=edge?(k===6?'#a88e70':'#a65642'):mul(pave[(i*3+k*5)%4],.94+R()*.1);const a=V[k][i],b=V[k][i+1],d=V[k+1][i+1],e=V[k+1][i];face(k?[a,b,d,e]:[a,d,e],col,[cu,-900,cv]);if(k===6)face([e,d,[d[0],d[1]-1.8,d[2]],[e[0],e[1]-1.8,e[2]]],'#94795c',[cu,e[1],cv]);}}
    // ふちの柱と五色の旗の綱
    const m=q===3?16:12,pts=[];for(let i=0;i<m;i++){const a=(i+.5)/m*6.2832,u=cu+Math.cos(a)*(r-1.6),v=cv+Math.sin(a)*(r-1.6);if(onRoad(u,v,2)||q===3&&u>cu+26&&Math.abs(v-cv)<30){pts.push(null);continue;}flag(u,v,8.5);pts.push([u,gh(u,v)+8.3,v]);}
    for(let i=0;i<m;i++){const a=pts[i],b=pts[(i+1)%m];if(a&&b)gnFlags(T,a,b,1.6);}
    if(q===1){// 市：屋台の輪と、真ん中の祈りの塔
      gnTower(T,cu+20,cv+22,22);let k=0;for(const[f,mm]of[[.6,26],[.82,36]])for(let i=0;i<mm;i++){const a=i/mm*6.2832,u=cu+Math.cos(a)*r*f,v=cv+Math.sin(a)*r*f;if(onRoad(u,v,3.4)||Math.hypot(u-cu-20,v-cv-22)<8||R()<.12)continue;const j=(k++*5)%6,D=HSDEF.hss[j],w=garW(u,0,v),y=gh(u,v)+Y+.2;hsAdd(c,'hss',w[0],y,w[2],GY+a+(f<.7?0:Math.PI)+R()*.1,D[0],D[1],D[2]*HSH3+.3,y-.6,'#ffffff',GZC.A[j%GZC.A.length],R(),j);}}
    if(q===2){// 水場：八角の石の水ため3つ（中央の道の両わき）と、腰かけの石
      for(const[a,b,s]of[[-4,-25,8],[14,25,6.5],[-18,24,4.6]]){const u=cu+a,v=cv+b;if(onRoad(u,v,s+1))continue;const y=gh(u,v);cyl(u,v,y-1,y+1.15,s,s,8,'#d8cbb0');for(let i=0;i<8;i++){const e=(j,f,h)=>[u+Math.cos(j/8*6.2832)*s*f,y+h,v+Math.sin(j/8*6.2832)*s*f];face([e(i,.86,1.15),e(i+1,.86,1.15),e(i+1,1.05,1.15),e(i,1.05,1.15)],'#e6dabf',[u,-900,v]);face([e(i,.86,1.15),e(i+1,.86,1.15),e(i+1,.86,.3),e(i,.86,.3)],'#a8987c',[u+Math.cos((i+.5)/8*6.28)*99,y,v+Math.sin((i+.5)/8*6.28)*99]);face([[u,y+.82,v],e(i,.87,.82),e(i+1,.87,.82)],'#4a9ca2',[u,-900,v]);}cyl(u,v,y,y+2.6,.9,.6,8,'#d8cbb0',true);cyl(u,v,y+2.1,y+2.6,.6,1.7,8,'#c8b898');cyl(u,v,y+2.6,y+3,1.7,1.9,8,'#e6dabf','#5aaab0');}}
    if(q===0){gnTower(T,cu-6,cv-26,17);gnTower(T,cu+8,cv+26,17);}
    if(q===3){for(const g of[-1,1]){gnTower(T,cu+2,cv+g*34,24);}}}}
// 祈りの塔（白い段々の台・丸い胴・金の先）
function gnTower(T,u,v,h){const y=T.gh(u,v),W='#f6eee0',E='#a04634';T.box(u,v,0,7,7,y-1.5,y+1.2,'#d8c8aa');T.box(u,v,0,5.6,5.6,y+1.2,y+2.4,W);T.box(u,v,0,4.4,4.4,y+2.4,y+3.4,E);T.cyl(u,v,y+3.4,y+h*.42,2.1,2.5,12,W,true);T.cyl(u,v,y+h*.42,y+h*.52,2.5,1.1,12,W);T.box(u,v,0,1.9,1.9,y+h*.51,y+h*.6,W);for(let i=0;i<9;i++)T.cyl(u,v,y+h*(.6+i*.034),y+h*(.6+i*.034)+h*.024,1.25-i*.11,1.15-i*.11,10,i%2?'#c88a2c':'#e0b03a',true);T.cyl(u,v,y+h*.6,y+h,.32,.06,6,'#e0b03a');}
// 五色の旗の綱：A から B へ、sag だけたるむ
function gnFlags(T,A,B,sag){const l=Math.hypot(B[0]-A[0],B[2]-A[2]),n=Math.max(4,Math.round(l/1.5)),P=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-sag*4*t*(1-t),A[2]+(B[2]-A[2])*t],nx=-(B[2]-A[2])/l,nz=(B[0]-A[0])/l;for(let i=0;i<n;i++){const a=P(i/n),b=P((i+1)/n);T.beam(a,b,.07,.07,'#7a6450');const c=P((i+.12)/n),d=P((i+.88)/n),k=.25*Math.sin(i*1.7);T.face([c,d,[d[0]+nx*k,d[1]-.85,d[2]+nz*k],[c[0]+nx*k,c[1]-.85,c[2]+nz*k]],GZC.FL[i%5],[a[0]+nx*50,a[1],a[2]+nz*50]);}}
// ---- 飾り：中央の道をまたぐ旗、入り口の門柱、川べりと広場の木、土どめの石積み ----
function* gnDress(c,PL,T){const{Y,face,box,beam,gh,mul}=T,R=rng(6101),free=GNQ.free;
  // 中央の道をまたぐ旗：両わきの柱から
  for(let u=-860;u<600;u+=58){yield;if(GNZ.SQ.some(s=>Math.abs(u-s[0])<s[2]+14)||PL.MB.some(b=>Math.abs(b[0]-u)<20))continue;const e=(garRoadV(u+4)-garRoadV(u-4))/8,l=Math.hypot(1,e),nx=-e/l,nz=1/l,o=GNZ.RW+.9,P=[-1,1].map(g=>{const a=u+nx*o*g,b=garRoadV(u)+nz*o*g,y=gh(a,b);beam([a,y-.8,b],[a,y+15,b],.34,.34,GZC.WD);T.cyl(a,b,y+15,y+15.7,.36,.05,6,'#e0b03a');return[a,y+14.6,b];});gnFlags(T,P[0],P[1],1.5);}
  // 入り口の門柱：白い石の太い柱2本
  {const u=-905,e=(garRoadV(u+4)-garRoadV(u-4))/8,l=Math.hypot(1,e),nx=-e/l,nz=1/l,an=Math.atan2(e,1),P=[];for(const g of[-1,1]){const a=u+nx*13*g,b=garRoadV(u)+nz*13*g,y=gh(a,b);box(a,b,an,6.4,6.4,y-2,y+2,'#cdbb9c');box(a,b,an,5,5,y+2,y+13,'#f2e8d2');box(a,b,an,5.5,5.5,y+7,y+7.8,'#a04634');box(a,b,an,6.2,6.2,y+13,y+13.8,'#a04634');box(a,b,an,4.4,4.4,y+13.8,y+15.4,'#f2e8d2');T.cyl(a,b,y+15.4,y+18,1.7,.2,10,'#e0b03a');{const q=[a-nx*g*2.7,y+14.6,b-nz*g*2.7];beam([a-nx*g*1.9,y+14.6,b-nz*g*1.9],q,.4,.4,GZC.WD);P.push(q);}}gnFlags(T,P[0],P[1],1.4);}
  // 木：川べり・池・広場のまわり
  const tr=(k,u,v,s)=>{const w=garW(u,0,v);hsTree(c,k,w[0],w[2],s,R());};let L=0;for(const P of PL.R)for(let i=0;i<P.length-1;i+=2){yield;const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=gnAt(a[0],a[1]);if(!q||q[0]>-8)continue;for(const g of[-1,1]){const o=g*(9.6+R()*2.5),u=a[0]-(b[1]-a[1])/l*o,v=a[1]+(b[0]-a[0])/l*o;if(R()<.62&&!PL.H.some(h=>Math.abs(h[0]-u)<9&&Math.abs(h[1]-v)<9)&&garMainD(u,v)>12)tr([0,1,4,0,3][Math.floor(R()*5)],u,v,.7+R()*.45);}}
  for(const p of PL.P)for(let i=0;i<14;i++){const a=i/14*6.2832+R()*.3,d=p[2]*1.25+3+R()*5,u=p[0]+Math.cos(a)*d,v=p[1]+Math.sin(a)*d;if(R()<.75&&!(garRvAt(u,v)||[99])[0]<8&&garMainD(u,v)>13)tr([0,4,6,2,4][Math.floor(R()*5)],u,v,.7+R()*.5);}
  for(const s of GNZ.SQ)for(let i=0;i<9;i++){const a=(i+.2)/9*6.2832,u=s[0]+Math.cos(a)*(s[2]+3.4),v=s[1]+Math.sin(a)*(s[2]+3.4);if(u<s[0]+30&&garMainD(u,v)>13&&free(u,v,1.5)&&!PL.H.some(h=>Math.abs(h[0]-u)<8&&Math.abs(h[1]-v)<8))tr([1,1,0][i%3],u,v,.8+R()*.3);}
  // 崖のすその岩くず
  for(let i=0;i<GNQ.B.length;i+=1){if(!(i&15))yield;const b=GNQ.B[i];if(b[0]<-960||R()<.45)continue;const u=b[0]+(R()-.5)*14,v=b[1]+(R()-.5)*14,q=gnAt(u,v);if(!q||q[0]<-9||garMainD(u,v)<22||(garRvAt(u,v)||[99])[0]<10||gnFoot(u,v,10))continue;const s=1.2+R()*R()*5;gnRock(T,u,gh(u,v),v,s,R,'#a87a5a');}}
