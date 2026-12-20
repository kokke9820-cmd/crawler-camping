/* ==== 箱形の居住トラックの外側（作者の指示 2026-12-20「続いてこの車両を作ってください。同じくエンブレムは無くして」） ====
   ・トラックの運転台の顔（「前後」→「ボンネット」。CFG.bon の k＝'tk_face'）。社名・紋章・文字は付けない
   ・トラックの車体（「車体を包む殻」。CFG.hsh の t＝'tk'）：後ろを居住の箱、前を運転台に見せる。下は骨組みと燃料・空気の入れ物
   ・昇降台（「後部」。CFG.rear＝'tk_lift'）：縞鋼板の荷台を畳んで背負う。見た目だけ。前面と車体は js/rv-parts.js と同じ仕組み */
Object.assign(BONK,{tk_face:['トラックの運転台の顔',1,2.65,10]});Object.assign(BONSN,{tk_face:'トラックの運転台<small>バンパーなし</small>'});BONSVG.tk_face='M2 30V4h22l6 10v16z M18 18h11 M18 22h11';
const isTKF=k=>k==='tk_face';
function tkFace(out,x,z0,z1,cl){const L=bonLen(),hw=Math.max(0.6,(z1-z0)/2-0.04),zc=(z0+z1)/2,{CH,GY,DK,BK,AM,RD}=W4,c0=CAB,col=shadeHex(c0,1),hi=shadeHex(c0,1.14),lo=shadeHex(c0,0.78),PL='#1b1d1f',SV='#8d9398',GLS='#26383f';
  const yt=FY+LH,yb=Math.max(cl,FY-1.0)+0.02,yw0=FY+0.98,yw1=FY+2.12,R=0.24;
  const PR=[[yb,L-0.12],[FY-0.45,L-0.02],[FY+0.1,L],[FY+0.62,L-0.03],[yw0,L-0.07],[yw1,L-0.27],[yt-0.2,L-0.36],[yt-0.04,L-0.5],[yt,L-0.7]];
  const px=y=>{let i=0;while(i<PR.length-2&&y>PR[i+1][0])i++;const A=PR[i],B=PR[i+1];return A[1]+(B[1]-A[1])*clamp((y-A[0])/(B[0]-A[0]),0,1);};
  const wy=y=>hw-0.07*clamp((y-yw0)/(yt-yw0),0,1),X=(u,y)=>{const w=wy(y),a=Math.abs(u),e=Math.max(0,a-(w-R));return px(y)-0.09*(u/w)*(u/w)-(R-Math.sqrt(Math.max(0,R*R-Math.min(R,e)*Math.min(R,e))));};
  const V=(u,y,o)=>[x+X(u,y)+(o||0),y,zc+u],F=pkit(V,out);
  {const ys=PR.map(p=>p[0]),ring=y=>{const w=wy(y),P=[[-0.3,-hw]];for(let q=0;q<=22;q++){const t=q/22*2-1,u=w*Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.5));P.push([Math.max(0,X(u,y)),u]);}P.push([-0.3,hw]);return P.map(([a,u])=>[x+a,y,zc+u]);};
    const Q=[];for(let i=0;i<ys.length-1;i++){const n=Math.max(1,Math.round((ys[i+1]-ys[i])/0.35));for(let q=0;q<n;q++)Q.push(ys[i]+(ys[i+1]-ys[i])*q/n);}Q.push(yt);const S=Q.map(ring),fs=[];
    for(let i=0;i<S.length-1;i++)for(let j=0;j<S[i].length-1;j++)fs.push(polyFace([S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j]],col,[x-0.6,(Q[i]+Q[i+1])/2-(i>S.length-4?0.4:0),zc+(S[i][j][2]-zc)*0.3]));
    fs.push(polyFace(S[S.length-1],col,[x,yt-1,zc]),polyFace(S[0],DK,[x,yb+1,zc]));out.push(partOf(fs));}
  const patch=(u0,u1,n,f,o,cc,op,nv)=>{const fs=[];nv=nv||1;for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,d=u0+(u1-u0)*(i+1)/n,A=f(a),D=f(d);for(let k=0;k<nv;k++){const g=(E,t)=>E[0]+(E[1]-E[0])*t;
      const q=[V(a,g(A,k/nv),o),V(d,g(D,k/nv),o),V(d,g(D,(k+1)/nv),o),V(a,g(A,(k+1)/nv),o)];if(A[1]-A[0]<1e-3&&D[1]-D[0]<1e-3)continue;fs.push(polyFace(q,cc,[x-2,(A[0]+A[1])/2,zc+a*0.5]));}}const p=partOf(fs,op);if(op&&op.glow!=null)p.glow=op.glow;out.push(p);};
  const rr=(u0,u1,v0,v1,r)=>u=>{const e=Math.max(0,r-Math.min(u-u0,u1-u)),d=r-Math.sqrt(Math.max(0,r*r-Math.min(r,e)*Math.min(r,e)));return[v0+d,v1-d];};
  // 前窓と、その下の黒い帯（丸い穴の並ぶ板）、ワイパー
  const wg=wy(yw1)-0.12;patch(-wg-0.07,wg+0.07,30,rr(-wg-0.07,wg+0.07,yw0-0.2,yw1+0.06,0.14),0.012,BK,null,5);patch(-wg,wg,30,rr(-wg,wg,yw0+0.04,yw1,0.12),0.022,GLS,{win:true},4);
  for(const [a,w] of[[-wg*0.7,0.26],[-wg*0.42,0.08],[wg*0.42,0.2]])patch(a,a+w+0.3,6,u=>{const t=clamp((u-a)/(w+0.3),0,1),y0=yw0+0.12,y1=yw1-0.3;return[y0+(y1-y0)*Math.max(0,(t-w/(w+0.3))/(1-w/(w+0.3))),y0+(y1-y0)*Math.min(1,t/(0.3/(w+0.3)))];},0.027,'#3a535c',{win:true},2);
  patch(-wg-0.02,wg+0.02,30,()=>[yw0-0.19,yw0-0.01],0.035,PL,null,1);{const n=Math.round(wg*9);for(let q=0;q<n;q++){const u=((q+0.5)/n*2-1)*wg*0.94;F.ring(F.ci(u,yw0-0.1,0.042,12),F.ci(u,yw0-0.1,0.028,12),0.035,0.045,'#34383b');F.poly(F.ci(u,yw0-0.1,0.028,10),0.035,0.037,'#060707');}}
  for(const [a,e] of[[-0.2*hw,-0.7*hw],[0.62*hw,0.1*hw]]){const y=yw0+0.03;F.pan(a-0.06,a+0.06,y-0.07,y+0.03,0.02,0.03,0.08,BK);F.tube([[a,y,0.07],[(a+e)/2,y+0.12,0.07]],0.018,6,BK);F.tube([[(a+e)/2+0.22*hw,y+0.07,0.05],[(a+e)/2-0.24*hw,y+0.17,0.05]],0.016,6,BK);}
  // 上：黒い日よけの板、埋めた作業灯、車幅灯、回転灯
  {const o0=0.02,S=[],n=14,y0=yw1-0.06,y1=yw1+0.2;for(let q=0;q<=n;q++){const u=(q/n*2-1)*wy(yw1)*0.97;S.push(u);}const fs=[];for(let q=0;q<n;q++){const a=S[q],d=S[q+1],rf=[x+px(yw1)-0.6,yw1,zc+(a+d)/2],P=u=>[V(u,y1,o0),V(u,y1-0.06,0.3),V(u,y0,0.34),V(u,y0+0.03,0.28),V(u,y1-0.1,0.02)],A=P(a),D=P(d);for(let k=0;k<4;k++)fs.push(polyFace([A[k],A[k+1],D[k+1],D[k]],k===3?'#101213':PL,k>1?V((a+d)/2,yw1+0.3,0.5):rf));if(!q)fs.push(polyFace(A,PL,V(0,yw1,0.1)));if(q===n-1)fs.push(polyFace(D,PL,V(0,yw1,0.1)));}out.push(partOf(fs));
    for(const u of[-0.55,-0.3,0.3,0.55])F.pan(u*hw-0.09,u*hw+0.09,yw1-0.005,yw1+0.07,0.02,0.28,0.35,'#f4f2e4',{em:1,glow:0.35});}
  for(const u of[-0.8,-0.27,0.27,0.8])F.pan(u*hw-0.05,u*hw+0.05,yt-0.14,yt-0.08,0.02,0,0.05,AM,{em:1,glow:0.5});
  // 屋根の上の管：横の太い棒・支え・丸い補助灯4つ・両はしの橙の回転灯
  {const bx=x+L-0.62,by=yt+0.2,w=hw*0.86,q=(a,b,r,c)=>out.push(wcyl(a,b,r,8,c));q([bx,by,zc-w],[bx,by,zc+w],0.035,BK);for(const u of[-0.8,-0.3,0.3,0.8])out.push(boxPart(bx-0.1,yt-0.05,zc+u*w-0.03,bx+0.03,by,zc+u*w+0.03,BK));
    const H=pkit((u,v,o)=>[bx+0.02+o,v,zc+u],out);for(const u of[-0.55,-0.19,0.19,0.55])H.lamp(u*w,by+0.13,0.04,0.11,{rim:'#2a2d30',g:0.4});for(const s of[-1,1]){out.push(prismY(bx,zc+s*w*0.96,0.07,by,by+0.06,12,BK),prismY(bx,zc+s*w*0.96,0.06,by+0.06,by+0.19,12,'#f08a18',{em:1,glow:0.4}));}q([bx-0.05,by,zc+w*0.38],[bx-0.2,by+0.65,zc+w*0.4],0.008,BK);}
  // 塗った広い面の継ぎ目
  F.box(-hw*0.9,hw*0.9,FY+0.7,FY+0.712,0,0.006,lo);for(const s of[-1,1])F.bar([s*hw*0.87,FY+0.7,0.004],[s*hw*0.9,FY-0.3,0.004],0.012,lo);
  // 格子：下へ細る大きな口に、歯のような太い塊を3段ならべる（真ん中に印は付けない）
  const g0=FY-0.34,g1=FY+0.6,tw=v=>hw*(0.6+0.22*clamp((v-g0)/(g1-g0),0,1)),gp=d=>[[-tw(g0)+d,g0+d],[tw(g0)-d,g0+d],[tw(g1)-d,g1-d],[-tw(g1)+d,g1-d]];
  F.ring(gp(-0.06),gp(0),0,0.07,lo);F.poly(gp(0),0.004,0.012,'#08090a');for(let r=0;r<3;r++){const v=g0+0.1+r*0.285,h=0.2,w=tw(v+h/2)-0.05,n=Math.max(4,Math.round(w*2/0.27)),s=w*2/n;F.poly([[-w,v-0.035],[w,v-0.035],[w,v-0.01],[-w,v-0.01]],0.01,0.06,'#2a2d30');
    for(let q=0;q<n;q++){const u=-w+s*(q+0.5),a=s*0.4;F.poly([[u-a,v+0.02],[u+a,v+0.02],[u+a*0.86,v+h],[u-a*0.86,v+h]],0.01,0.1,SV,null,0.8);F.poly([[u-a*0.6,v+0.05],[u+a*0.6,v+0.05],[u+a*0.52,v+h*0.55],[u-a*0.52,v+h*0.55]],0.1,0.104,'#3a3e42');}F.poly([[-w,v+h+0.005],[w,v+h+0.005],[w,v+h+0.03],[-w,v+h+0.03]],0.02,0.12,col);}
  // 鉄の太いバンパー：角を落とし、両はしに縦長の灯り、真ん中にウインチ、下に銀色の板
  {const y0=FY-1.16,y1=FY-0.42,xf=L+0.26,pl=(a,e)=>[[0.02,-hw*1.0],[xf-0.34,-hw*1.0],[xf-0.06,-hw*0.8],[xf,-hw*0.6],[xf,hw*0.6],[xf-0.06,hw*0.8],[xf-0.34,hw*1.0],[0.02,hw*1.0]].map(([p,u])=>[x+p-(p>0.2?a:0),e,zc+u]),A=pl(0.14,y0),M1=pl(0.02,y0+0.16),M2=pl(0,y1-0.07),T=pl(0.06,y1),fs=[],C=[x+0.3,(y0+y1)/2,zc];
    for(const [p,q,c] of[[A,M1,PL],[M1,M2,'#24272a'],[M2,T,lo]])for(let i=0;i<7;i++)fs.push(polyFace([p[i],p[i+1],q[i+1],q[i]],c,C));fs.push(polyFace(T,'#2c3033',C),polyFace(A,'#101213',C));out.push(partOf(fs));
    const bo=u=>{const a=Math.abs(u)/hw;return a<0.6?0:a<0.8?-(a-0.6)*0.3:-0.06-(a-0.8)*1.4;},B=pkit((u,v,o)=>[x+xf+bo(u)+o,v,zc+u],out),ym=(y0+y1)/2+0.04;
    for(const s of[-1,1]){const U=(a,v)=>[s*a*hw,v];B.poly([U(0.63,ym-0.19),U(0.97,ym-0.22),U(0.97,ym+0.24),U(0.66,ym+0.2)],0.0,0.03,'#0c0d0e');B.poly([U(0.66,ym+0.11),U(0.96,ym+0.15),U(0.96,ym+0.2),U(0.67,ym+0.165)],0.03,0.05,'#f4f8ff',{em:1,glow:0.5});B.poly([U(0.92,ym-0.18),U(0.96,ym-0.18),U(0.96,ym+0.15),U(0.92,ym+0.145)],0.03,0.05,'#f4f8ff',{em:1,glow:0.5});
      B.lamp(s*hw*0.73,ym-0.02,0.03,0.085,{rim:'#7a8084',g:0.5});B.lamp(s*hw*0.855,ym-0.02,0.03,0.07,{rim:'#7a8084',g:0.5});B.poly([U(0.66,ym-0.17),U(0.9,ym-0.19),U(0.9,ym-0.145),U(0.665,ym-0.125)],0.03,0.045,AM,{em:1,glow:0.3});
      const t=s*hw*0.43;B.pan(t-0.11,t+0.11,ym-0.17,ym+0.06,0.03,0,0.04,'#3a3e42');B.ring(B.ci(t,ym-0.06,0.08,14),B.ci(t,ym-0.06,0.045,14),0.04,0.13,RD);B.bolts(t-0.08,ym+0.035,t+0.08,ym+0.035,0.04,2,0.016);B.box(s*hw*0.16,s*hw*0.56,y1-0.16,y1-0.135,0,0.02,'#0c0d0e');B.pan(t-0.16,t+0.16,y0+0.02,y0+0.08,0.02,-0.1,0.0,GY);}
    B.pan(-0.34,0.34,ym-0.15,ym+0.07,0.04,0,0.014,'#0a0b0c');B.tube([[-0.27,ym-0.04,0.0],[0.27,ym-0.04,0.0]],0.075,12,'#5a5e62');for(let q=0;q<7;q++)B.tube([[-0.24+q*0.07,ym-0.04,0],[-0.2+q*0.07,ym-0.04,0]],0.082,12,'#8a8e90');B.pan(-0.2,0.2,ym-0.09,ym+0.01,0.03,0.07,0.11,SV);B.pan(-0.14,0.14,ym-0.06,ym-0.02,0.015,0.11,0.115,BK);B.tube([[0.0,ym-0.04,0.11],[0.1,ym-0.07,0.17],[0.22,ym-0.05,0.14]],0.022,8,'#d8dcde');
    B.poly([[-hw*0.6,y0+0.005],[hw*0.6,y0+0.005],[hw*0.56,y0+0.15],[-hw*0.56,y0+0.15]],-0.1,0.015,SV);for(let q=0;q<9;q++)B.poly(B.ci((q-4)*hw*0.125,y0+0.075,0.026,10),0.015,0.018,'#1a1c1e');B.bolts(-hw*0.56,y1-0.1,hw*0.56,y1-0.1,0,8,0.016);
    for(const s of[-1,1])out.push(boxPart(x-0.1,y0+0.12,zc+s*hw*0.3-0.1,x+0.3,y1+0.1,zc+s*hw*0.3+0.1,DK));}
  // 横：扉の前の部分の窓・継ぎ目・風よけ、2段の踏み台、大きな鏡
  for(const s of[-1,1]){const K=pkit((u,v,o)=>[x+u,v,zc+s*(hw-0.07*clamp((v-yw0)/(yt-yw0),0,1)*clamp(u/L,0,1)+o)],out),xe=v=>px(v)-R-0.05;
    K.poly([[-0.14,FY+0.95],[xe(yw0)-0.04,FY+1.04],[xe(yw1)-0.04,FY+1.97],[-0.14,FY+1.97]],0.002,0.014,BK);K.poly([[-0.1,FY+1.0],[xe(yw0)-0.1,FY+1.09],[xe(yw1)-0.1,FY+1.92],[-0.1,FY+1.92]],0.014,0.02,GLS,{win:true});
    K.bar([xe(yw0)+0.0,FY-0.3,0.004],[xe(yw0)+0.0,yw0,0.004],0.014,lo);K.box(0,xe(FY)+0.02,FY-0.12,FY-0.105,0,0.008,lo);K.pan(0.08,0.4,FY+0.1,FY+0.17,0.02,0,0.03,lo);K.pan(xe(FY)-0.02,xe(FY)+0.06,FY-0.05,FY+0.03,0.02,0,0.04,AM,{em:1,glow:0.4});
    for(const [y,d] of[[FY-0.72,0.03],[FY-1.04,0.05],[FY-1.36,0.06]]){K.box(-0.02,0.58,y,y+0.045,-0.34,d,'#34383b');for(let q=0;q<6;q++)K.box(0.02+q*0.09,0.07+q*0.09,y+0.045,y+0.056,-0.3,d-0.02,'#777d82');}for(const u of[0,0.56])K.box(u-0.025,u+0.025,FY-1.36,FY-0.45,-0.3,0.02,BK);K.box(-0.02,0.58,FY-0.62,FY-0.45,-0.3,0.02,BK);
    const m=L-0.3,o=0.34,ya=yw1+0.06,yl=yw0+0.1;K.tube([[m-0.14,ya,0],[m+0.02,ya+0.02,o]],0.03,8,BK);K.tube([[m-0.14,yl,0],[m+0.02,yl-0.02,o]],0.03,8,BK);
    const box=(v0,v1,c)=>{const P=y=>[[m-0.02,o-0.15],[m+0.16,o-0.11],[m+0.2,o],[m+0.16,o+0.13],[m-0.02,o+0.17]].map(([u,q])=>K.M(u,y,q)),A=P(v0),Z=P(v1),cc=K.M(m+0.08,(v0+v1)/2,o),fs=[];for(let i=0;i<5;i++)fs.push(polyFace([A[i],A[(i+1)%5],Z[(i+1)%5],Z[i]],c,cc));fs.push(polyFace(A,'#141617',cc),polyFace(Z,hi,cc));out.push(partOf(fs));
      out.push(partOf([polyFace([K.M(m-0.026,v0+0.04,o-0.12),K.M(m-0.026,v0+0.04,o+0.14),K.M(m-0.026,v1-0.04,o+0.14),K.M(m-0.026,v1-0.04,o-0.12)],'#9fb4bc',K.M(m+0.3,(v0+v1)/2,o))]));};box(yw0+0.42,yw1+0.1,col);box(yw0+0.0,yw0+0.38,PL);}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isTKF(b.k))return _b.apply(this,arguments);const n0=base.length,r=tkFace(base,x,z0,z1,cl),v=(CFG.endc||{}).B;for(const p of base.slice(n0))p.fpK='B';if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isTKF(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}

/* トラックの車体：前の n マス（CFG.hsh.n。2〜4、最初は3）を運転台、残りを居住の箱に見せる */
const tkN=h=>clamp((h&&h.n)||3,2,4);
const tkWheels=()=>{try{if(tireMode())return tirePts().filter(q=>!q.under);}catch(e){}return[];};
function tkShell(out,Rc,h){const [xa,x1,z0,z1]=Rc,hw=(z1-z0)/2,zc=(z0+z1)/2,n=tkN(h),xb=Math.max(xa+1.5,x1-n),x0=xa-0.2,{CH,GY,DK,BK,AM}=W4,col=shadeHex(CAB,1),lo=shadeHex(CAB,0.76),hi=shadeHex(CAB,1.14),tp=FY+LH,PL='#1c1e20',FR='#2a2d30',zf=hw+0.21,T=tkWheels();
  for(const s of[-1,1]){const K=pkit((u,v,o)=>[u,v,zc+s*(hw+0.14+o)],out),A=T.filter(q=>q.s===s).map(q=>({x:q.x,y:q.R,r:q.R*1.14,w:q.w,zc:q.zc})).sort((a,b)=>a.x-b.x);
    // 箱の下の桁（角の枠と上の桁は tkFrame）
    K.box(x0,xb+0.02,FY-0.14,FY+0.03,-0.2,0.07,lo);K.box(x0,xb+0.02,FY+0.03,FY+0.045,0,0.074,hi);
    // 箱の面：荷物の扉の線と留め金、電気の差しこみ口、排気の口
    const ln=(u0,u1,v0,v1)=>{K.ring(K.rr(u0,u1,v0,v1,0.05),K.rr(u0+0.018,u1-0.018,v0+0.018,v1-0.018,0.04),0,0.012,lo);K.pan(u1-0.17,u1-0.07,(v0+v1)/2-0.06,(v0+v1)/2+0.06,0.02,0.0,0.022,CH);K.pan(u1-0.145,u1-0.095,(v0+v1)/2-0.035,(v0+v1)/2+0.035,0.012,0.022,0.028,DK);for(const v of[v0+0.12,v1-0.12])K.box(u0-0.03,u0+0.03,v-0.04,v+0.04,0,0.026,lo);};
    ln(x0+0.2,x0+1.75,FY+0.1,FY+0.86);if(xb-x0>6&&s<0)ln(xb-3.2,xb-2.1,FY+0.1,FY+0.7);K.pan(xb-0.55,xb-0.33,FY+0.14,FY+0.36,0.03,0,0.035,PL);K.pan(xb-0.52,xb-0.36,FY+0.17,FY+0.33,0.03,0.035,0.042,GY);
    // 運転台：扉の線・取っ手・下の面（前のタイヤの所を丸く抜く）・張り出した縁
    const xc=xb+0.36,yb=FY-0.62,fw=A.filter(a=>a.x>xb-0.4),low=x=>{let y=yb;for(const a of fw){const d=Math.abs(x-a.x);if(d<a.r)y=Math.max(y,a.y+Math.sqrt(a.r*a.r-d*d));}return Math.min(y,FY-0.02);};
    {const xs=new Set([xc,x1+0.2]);for(let u=xc;u<x1+0.2;u+=0.4)xs.add(u);for(const a of fw)for(let q=0;q<=20;q++){const u=a.x-a.r*Math.cos(q/20*Math.PI);if(u>xc&&u<x1+0.2)xs.add(u);}const XX=[...xs].sort((a,b)=>a-b).filter((v,i,r)=>!i||v-r[i-1]>1e-4),fs=[],fi=[];
      for(let i=0;i<XX.length-1;i++){const a=XX[i],b=XX[i+1],m=(a+b)/2;let la=low(a),lb=low(b);if(Math.abs(la-low(m))>0.4)la=low(m);if(Math.abs(lb-low(m))>0.4)lb=low(m);fs.push(polyFace([K.M(a,la,0.02),K.M(b,lb,0.02),K.M(b,FY+0.05,0.02),K.M(a,FY+0.05,0.02)],col,K.M(m,FY-0.3,-1)));fi.push(polyFace([K.M(a,la,0.02),K.M(b,lb,0.02),K.M(b,lb,-0.5),K.M(a,la,-0.5)],BK,K.M(m,FY+1,-0.2)));}out.push(partOf(fs),partOf(fi));}
    for(const u of[x1-1.62,x1-0.02+0])K.box(u,u+0.014,FY-0.1,FY+0.45,0.0,0.014,lo);K.pan(x1-1.5,x1-1.18,FY+0.58,FY+0.7,0.04,0,0.016,BK);K.box(x1-1.47,x1-1.21,FY+0.625,FY+0.66,0.016,0.045,'#3a3e42');K.box(xc,x1+0.1,FY+0.28,FY+0.3,0,0.012,hi);K.ring(K.rr(xc+0.12,x1-1.74,FY+0.12,FY+0.8,0.05),K.rr(xc+0.135,x1-1.755,FY+0.135,FY+0.785,0.04),0,0.012,lo);
    // タイヤの上の覆い：前は車体の色の太い縁、後ろは黒い丸い泥よけ
    for(const a of A){const ft=a.x>xb-0.4,c=ft?hi:PL,r0=a.r,r1=a.r+(ft?0.16:0.05),o1=ft?0.14:0.08,o0=ft?0.0:-a.w-0.12,g=[],N=24,t0=ft?-6:8,t1=ft?186:172;const R=t=>[[r0,o0],[r0,o1],[r0+(r1-r0)*0.5,o1+0.02],[r1,o1-0.04],[r1,o0]].map(([r,o])=>K.M(a.x+Math.cos(t)*r,a.y+Math.sin(t)*r,o));
      for(let q=0;q<N;q++){const p=(t0+(t1-t0)*q/N)*Math.PI/180,w=(t0+(t1-t0)*(q+1)/N)*Math.PI/180,S=R(p),Z=R(w),m=(p+w)/2,cc=K.M(a.x+Math.cos(m)*(r0+r1)/2,a.y+Math.sin(m)*(r0+r1)/2,(o0+o1)/2);for(let k=0;k<5;k++)g.push(polyFace([S[k],S[(k+1)%5],Z[(k+1)%5],Z[k]],k===4||k===0?BK:c,cc));if(!q)g.push(polyFace(S,c,K.M(a.x,a.y+a.r,o0)));if(q===N-1)g.push(polyFace(Z,c,K.M(a.x,a.y+a.r,o0)));}out.push(partOf(g));
      if(!ft){for(const d of[-0.7,0.7]){const t=Math.PI/2+d;K.tube([[a.x+Math.cos(t)*r1,a.y+Math.sin(t)*r1,-0.2],[a.x+Math.cos(t)*r1,FY-0.1,-0.5]],0.03,8,FR);}}
      K.box(a.x-a.r-0.05,a.x-a.r-0.01,a.y-0.62,a.y+0.3,-a.w-0.05,0.0,BK);}
    // 車軸の間：右は大きな燃料の箱と空気の筒、左は留め金の付いた物入れ3つ
    const rw=A.filter(a=>a.x<=xb-0.4).pop(),u0=(rw?rw.x+rw.r:x0)+0.25,u1=(fw.length?fw[0].x-fw[0].r:xb)-0.25,ht=FY-0.22,hb=Math.max(0.62,FY-1.22);
    const bx=(a,b,v0,v1,d,c,r)=>{K.poly(K.rr(a,b,v0,v1,r||0.06),-d,0.0,c);K.poly(K.rr(a+0.012,b-0.012,v0+0.012,v1-0.012,r||0.05),0,0.012,shadeHex(c,1.14),null,0.985);};
    if(u1-u0>1.2){const w=u1-u0;if(s>0){const e=u0+w*0.56;bx(u0,e,hb,ht,0.72,'#26292c',0.16);for(const t of[0.14,0.5,0.86]){const u=u0+(e-u0)*t;K.box(u-0.035,u+0.035,hb-0.01,ht+0.06,0.012,0.028,GY);}K.poly(K.ci(u0+(e-u0)*0.32,ht-0.16,0.075,16),0.012,0.06,DK);K.poly(K.ci(u0+(e-u0)*0.32,ht-0.16,0.05,14),0.06,0.07,GY);
          for(const [v,o] of[[hb+0.17,-0.2],[hb+0.17,-0.56]]){K.tube([[e+0.12,v,o],[e+w*0.27,v,o]],0.15,16,'#3c4044');for(const u of[e+0.2,e+w*0.27-0.08])K.tube([[u,v,o],[u+0.04,v,o]],0.157,16,GY);}bx(e+0.1,e+w*0.27,hb+0.4,ht,0.6,'#303336');K.box(e+0.2,e+0.3,ht-0.22,ht-0.1,0.012,0.03,CH);
          K.tube([[u1-0.16,hb+0.1,-0.16],[u1-0.16,ht-0.05,-0.16]],0.13,16,'#4a4e52');for(let v=hb+0.2;v<ht-0.1;v+=0.1)K.tube([[u1-0.16,v,-0.16],[u1-0.16,v+0.03,-0.16]],0.136,16,'#2a2d30');}
      else{const q=3,d=w*0.62/q;for(let i=0;i<q;i++){const a=u0+i*d,b=a+d-0.05;bx(a,b,hb+0.08,ht,0.66,'#1f2123',0.04);K.pan((a+b)/2-0.06,(a+b)/2+0.06,ht-0.28,ht-0.14,0.02,0.012,0.028,CH);K.pan((a+b)/2-0.03,(a+b)/2+0.03,ht-0.25,ht-0.17,0.012,0.028,0.034,DK);for(const u of[a+0.12,b-0.12])K.box(u-0.05,u+0.05,hb+0.07,hb+0.12,0.012,0.024,GY);}
        const a=u0+w*0.66;bx(a,u1,hb,ht,0.7,'#2a2d30',0.1);for(let v=hb+0.14;v<ht-0.1;v+=0.09)K.box(a+0.1,u1-0.1,v,v+0.04,0.012,0.024,'#141617');}
      for(const u of[u0-0.02,u1+0.02])K.pan(u-0.05,u+0.05,ht-0.1,ht-0.02,0.015,-0.02,0.03,AM,{em:1,glow:0.35});K.box(u0,u1,ht+0.02,FY-0.14,-0.6,-0.12,FR);}
    // 後ろのタイヤの後ろ：黒い箱
    if(rw&&rw.x-rw.r-0.2-x0>0.45){bx(x0+0.06,rw.x-rw.r-0.16,hb+0.16,ht+0.04,0.8,'#1f2123',0.04);K.pan(x0+0.16,x0+0.27,ht-0.14,ht-0.03,0.015,0.012,0.03,AM,{em:1,glow:0.35});}}
  // 骨組み：前後に通る2本の梁、横の梁、ばね
  for(const s of[-1,1]){const z=zc+s*0.5;out.push(boxPart(x0+0.05,FY-0.62,z-0.07,x1+0.1,FY-0.2,z+0.07,FR));for(const a of T.filter(q=>q.s===s)){for(let q=0;q<4;q++)out.push(boxPart(a.x-0.75+q*0.12,a.R+0.2+q*0.035,z+s*0.12-0.06,a.x+0.75-q*0.12,a.R+0.23+q*0.035,z+s*0.12+0.06,'#4a4e52'));for(const d of[-0.72,0.72])out.push(boxPart(a.x+d-0.05,a.R+0.18,z+s*0.12-0.07,a.x+d+0.05,FY-0.3,z+s*0.12+0.07,FR));}}
  for(let x=x0+0.4;x<x1;x+=1.2)out.push(boxPart(x-0.06,FY-0.56,zc-0.5,x+0.06,FY-0.28,zc+0.5,FR));out.push(boxPart(xa,FY-0.2,zc-hw+0.05,x1,FY-0.13,zc+hw-0.05,'#17191b'));
  // 後ろ：角の枠・上下の桁・尾灯の付いた黒い桁・けん引の金具
  {const B=pkit((u,v,o)=>[x0+0.06-o,v,zc+u],out),w=zf;B.box(-w,w,FY-0.14,FY+0.03,-0.1,0.02,lo);for(const s of[-1,1]){const a=s*w*0.96,b=s*w*0.56;B.pan(Math.min(a,b),Math.max(a,b),FY-0.6,FY-0.3,0.03,-0.3,0.02,PL);const r=(p,q,c,g)=>B.pan(Math.min(s*w*p,s*w*q),Math.max(s*w*p,s*w*q),FY-0.54,FY-0.36,0.02,0.02,0.045,c,{em:1,glow:g});r(0.94,0.8,'#e02818',0.45);r(0.79,0.72,'#f08418',0.35);r(0.71,0.6,'#e8ecec',0.25);}
    B.box(-w*0.9,w*0.9,FY-0.3,FY-0.2,-0.2,0.0,FR);B.box(-0.12,0.12,FY-0.74,FY-0.4,-0.3,0.1,DK);B.ring(B.ci(0,FY-0.6,0.08,14),B.ci(0,FY-0.6,0.04,14),0.1,0.17,GY);B.pan(-w*0.4,-w*0.12,FY-0.52,FY-0.36,0.02,-0.02,0.0,'#dfe3e4');}}
// 箱の角の枠・上の桁・運転台との間の黒い蛇腹・扉の上の線。車内を見るときは屋根と一緒に消えるよう、上の階の入れ物に入れる
function tkFrame(out,Rc,h,up){const [xa,x1,z0,z1]=Rc,hw=(z1-z0)/2,zc=(z0+z1)/2,xb=Math.max(xa+1.5,x1-tkN(h)),x0=xa-0.2,lo=shadeHex(CAB,0.76),hi=shadeHex(CAB,1.14),col=shadeHex(CAB,1),tp=FY+LH,t1=tp+(up?-0.02:0.22),w=hw+0.21;
  for(const s of[-1,1]){const K=pkit((u,v,o)=>[u,v,zc+s*(hw+0.14+o)],out);K.box(x0,x0+0.11,FY+0.03,t1,-0.3,0.07,hi);K.box(xb-0.1,xb+0.02,FY+0.03,t1,-0.1,0.07,hi);K.box(x0+0.11,xb-0.1,tp-0.28,t1,-0.2,0.07,col);K.box(x0+0.11,xb-0.1,tp-0.295,tp-0.28,0,0.06,lo);
    for(let q=0;q<4;q++)K.box(xb+0.02+q*0.085,xb+0.09+q*0.085,FY-0.1,tp-0.06,-0.06,q%2?0.004:0.028,q%2?'#0c0d0e':'#202224');for(let y=FY+0.35;y<tp;y+=0.5)for(const u of[x0+0.055,xb-0.04])K.bolt(u,y,0.07,0.018,lo);
    for(const u of[x1-1.62,x1-0.02])K.box(u,u+0.014,FY+0.45,FY+2.2,0.0,0.014,lo);K.box(x1-1.62,x1,FY+2.2,FY+2.214,0,0.014,lo);}
  const B=pkit((u,v,o)=>[x0+0.06-o,v,zc+u],out);B.box(-w,w,tp-0.28,t1,-0.2,0.02,col);for(const s of[-1,1])B.box(s*(w-0.11),s*w,FY+0.03,tp,-0.2,0.02,hi);}
// 箱の屋根：ふちの高い枠、太陽電池の板、明かり取り、空調。運転台の屋根のふち。車内を見るときは屋根と一緒に消える
function tkRoof(out,Rc,h){const [xa,x1,z0,z1]=Rc,hw=(z1-z0)/2,zc=(z0+z1)/2,xb=Math.max(xa+1.5,x1-tkN(h)),x0=xa-0.2,tp=FY+LH,hi=shadeHex(CAB,1.14),col=shadeHex(CAB,1),w=hw+0.21,up=!!(LV[1]&&LV[1].some(v=>v));tkFrame(out,Rc,h,up);if(up)return;
  const Q=pkit((u,v,o)=>[u,tp+o,zc+v],out);for(const s of[-1,1])Q.box(x0+0.1,xb-0.08,s*(w-0.12),s*w,-0.02,0.22,hi);Q.box(xb-0.1,xb+0.02,-w,w,-0.02,0.22,hi);Q.box(x0,x0+0.12,-w,w,-0.02,0.22,hi);
  const W2=w-0.2,ln=xb-x0-0.4,n=Math.max(1,Math.floor(ln*0.55/1.15));for(let q=0;q<n;q++)for(const s of[-1,1]){const a=x0+0.25+q*1.15,b=a+1.08,v0=s>0?0.06:-W2,v1=s>0?W2:-0.06;Q.box(a,b,v0,v1,0.03,0.09,'#9a9ea2');Q.box(a+0.03,b-0.03,v0+0.03,v1-0.03,0.09,0.096,'#16233a');for(let t=1;t<4;t++)Q.box(a+0.03+t*0.255-0.004,a+0.03+t*0.255+0.004,v0+0.03,v1-0.03,0.096,0.098,'#5a6a80');for(let t=1;t<5;t++){const v=v0+(v1-v0)*t/5;Q.box(a+0.03,b-0.03,v-0.004,v+0.004,0.096,0.098,'#5a6a80');}}
  const xs=x0+0.35+n*1.15;if(xb-xs>1.6){Q.pan(xs+0.05,xs+0.85,-0.42,0.42,0.06,0,0.16,'#e0e0da');Q.pan(xs+0.13,xs+0.77,-0.34,0.34,0.05,0.16,0.19,'#3a5560',{win:true});Q.pan(xs+1.05,Math.min(xb-0.25,xs+2.0),-0.5,0.5,0.1,0,0.26,'#d4d4ce',null,0.94);for(let q=0;q<5;q++)Q.box(xs+1.15,Math.min(xb-0.35,xs+1.9),-0.36+q*0.16,-0.3+q*0.16,0.26,0.268,'#6a6e70');}
  // 運転台の屋根：横の丸いふちと、箱の前の黒い風よけ
  const q=[[0.0,-0.34],[0.004,-0.2],[-0.03,-0.1],[-0.1,-0.03],[-0.2,0.015],[-0.45,0.03]],g=[];for(const s of[-1,1])for(let k=0;k<q.length-1;k++){const P=(u,[o,y])=>[u,tp+0.015+y,zc+s*(hw+0.16+o)];g.push(polyFace([P(xb+0.34,q[k]),P(x1+0.3,q[k]),P(x1+0.3,q[k+1]),P(xb+0.34,q[k+1])],hi,P(x1-1,[-0.6,-0.6])));}out.push(partOf(g));
  const R=pkit((u,v,o)=>[xb+0.4+o,tp+v,zc+u],out);R.poly([[-hw*0.8,0.0],[hw*0.8,0.0],[hw*0.62,0.34],[-hw*0.62,0.34]],0,0.42,'#1c1e20',null,0.72);for(let k=0;k<3;k++)R.box(-hw*0.46,hw*0.46,0.07+k*0.07,0.1+k*0.07,0.4,0.43,'#3a3e42');}
{const _h=hshBuild;hshBuild=function(out,Rc,h){return h&&h.t==='tk'?tkShell(out,Rc,h):_h.apply(this,arguments);};}
{const _h=horoParts;horoParts=function(k,out){_h.apply(this,arguments);if((k|0)===1&&CFG.hsh&&CFG.hsh.t==='tk')try{const R=hshRect();if(R){const n0=out.length;tkRoof(out,R,CFG.hsh);for(const p of out.slice(n0))p.fpK='S';const v=(CFG.endc||{}).B;if(v)paintApply(out.slice(n0),v);}}catch(e){console.error(e);}};}
let TKSKT='';
function tkSkBtn(on){if(!TKSKT)try{const P=[];tkShell(P,[-4,4,-1.5,1.5],{t:'tk',n:3});TKSKT=thumbFromParts(P,0,FY+0.6,0);}catch(e){console.error(e);}
  let h=`<button class="it" data-keep data-hs="tk"${on?' style="outline:2px solid var(--ac)"':''}><img src="${TKSKT}">トラックの車体<small>運転台と居住の箱</small></button>`;
  if(on)h+=SEP('運転台の長さ')+[2,3,4].map(n=>`<button class="it${tkN(CFG.hsh)===n?' on':''}" data-keep data-tkn="${n}"><b style="font-size:15px">${n}マス</b>${n===3?'<small>最初</small>':''}</button>`).join('');return h;}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-tkn]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();CFG.hsh=Object.assign(HSH0(),CFG.hsh||{},{n:+b.dataset.tkn});changed(true);buildPalette();toast(`運転台に見せる所を${b.dataset.tkn}マスにしました（見た目だけ）`);});};}

/* 後部：縞鋼板の荷台を畳んで背負う昇降台（二輪車や荷物を載せて上げ下げする台） */
REARS.tk_lift='昇降台（縞鋼板）';REARIC.tk_lift='▤';
REARX.tk_lift=function(o){const {base,x,z0,z1,cl,zc}=o,hw=Math.min(1.9,(z1-z0)/2-0.1),{CH,GY,DK,BK}=W4,A='#24272a',AL='#b4b9bc',B=pkit((u,v,d)=>[x-0.02-d,v,zc+u],base),y0=FY-0.55,y1=FY+2.35;
  // 縦の柱2本と斜めの支え、車体へ留める板
  for(const s of[-1,1]){const u=s*hw*0.42;B.box(u-0.06,u+0.06,y0-0.4,y1,0.12,0.24,A);for(const v of[FY-0.3,FY+0.95,FY+2.1]){B.box(u-0.11,u+0.11,v-0.09,v+0.09,-0.1,0.13,'#34383b');for(const a of[-0.08,0.08])B.bolt(u+a,v+0.06,0.13,0.018);}
    B.box(u-0.028,u+0.028,y0+0.1,FY+0.75,0.24,0.31,AL);B.bar([u+s*0.16,y0-0.1,0.16],[s*hw*0.8,FY-0.42,0.04],0.07,A);
    // 吊り索と滑車
    B.poly(B.ci(u,y1-0.06,0.1,16),0.24,0.3,'#d0a020');B.poly(B.ci(u,y1-0.06,0.05,12),0.3,0.32,DK);B.bar([u+s*0.07,y1-0.08,0.28],[u+s*0.07,FY+1.5,0.28],0.016,CH);}
  B.box(-hw*0.5,hw*0.5,y1-0.02,y1+0.07,0.1,0.26,A);B.box(-hw*0.92,hw*0.92,FY+1.72,FY+1.84,0.24,0.34,A);for(const s of[-1,1])B.pan(s*hw*0.86-0.05,s*hw*0.86+0.05,FY+1.75,FY+1.81,0.01,0.34,0.36,'#e02818',{em:1,glow:0.3});
  // 巻き上げ機
  B.pan(-0.24,0.24,FY+1.98,FY+2.2,0.04,0.12,0.36,'#3a3e42');B.tube([[-0.15,FY+2.09,0.36],[0.15,FY+2.09,0.36]],0.08,12,GY);B.poly(B.ci(0.2,FY+2.09,0.09,14),0.3,0.4,'#d0a020');
  // 畳んだ荷台：黒い枠に縞鋼板6枚
  const v0=FY+0.62,v1=FY+1.56,vm=(v0+v1)/2,w=hw*0.96;B.box(-w,w,v0,v1,0.3,0.34,BK);for(const [a,b] of[[-w,-w*0.36],[-w*0.34,w*0.34],[w*0.36,w]])for(const [p,q] of[[v0+0.04,vm-0.03],[vm+0.03,v1-0.04]]){B.box(a+0.04,b-0.04,p,q,0.34,0.356,AL);const n=Math.round((b-a-0.1)/0.13),m=Math.round((q-p)/0.11);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=a+0.08+(i+0.5)*(b-a-0.16)/n,v=p+(j+0.5)*(q-p)/m,d=(i+j)%2?1:-1;B.bar([u-0.026,v-0.026*d,0.357],[u+0.026,v+0.026*d,0.357],0.013,'#e0e4e6');}}
  for(const v of[v0,vm,v1])B.box(-w-0.02,w+0.02,v-0.03,v+0.03,0.33,0.385,A);for(const a of[-w,-w*0.35,w*0.35,w])B.box(a-0.03,a+0.03,v0,v1,0.33,0.385,A);for(const a of[-w*0.7,0,w*0.7])B.tube([[a-0.07,vm,0.39],[a+0.07,vm,0.39]],0.026,10,GY);
  // 下の当て棒と、赤い索の金具
  for(const s of[-1,1])B.bar([s*hw*0.42,y0-0.25,0.2],[s*hw*0.42,y0-0.42,0.48],0.09,A);B.tube([[-hw*0.95,y0-0.42,0.5],[hw*0.95,y0-0.42,0.5]],0.07,14,BK);for(const s of[-1,1]){B.ring(B.ci(s*hw*0.2,y0-0.02,0.08,14),B.ci(s*hw*0.2,y0-0.02,0.04,14),0.24,0.32,'#d02818');}};
{const _bp=buildPalette;let th='';buildPalette=function(){_bp.apply(this,arguments);const b=document.querySelector('[data-rear="tk_lift"]');if(!b||b.querySelector('img'))return;if(!th)try{const P=[boxPart(0,FY-0.2,-1.9,0.3,FY+2.5,1.9,CAB)];REARX.tk_lift({base:P,x:0,z0:-2,z1:2,cl:FY-0.9,zc:0});for(const p of P)for(const f of p.faces){f.v=f.v.map(v=>[-v[0],v[1]-FY-1,-v[2]]);f.n=[-f.n[0],f.n[1],-f.n[2]];f.s=shadeOf(f.n);if(f.fc)f.fc=[-f.fc[0],f.fc[1]-FY-1,-f.fc[2]];}for(const p of P){p.cx=-p.cx;p.cy-=FY+1;p.cz=-p.cz;}th=thumbFromParts(P,0,0,0);}catch(e){console.error(e);}const ic=b.querySelector('div');if(th&&ic)ic.outerHTML=`<img src="${th}">`;};}
