/* ==== 箱形RVの顔（作者が選んだ6輪オフロードRVのページから 2026-12-20「このHPの車両を設計で再現してみて」） ====
   「前後」→「ボンネット」の1つ。車台の幅いっぱい、床の下から1階の屋根までを覆う、運転席の箱形の前面。付けている間はバンパーを描かない。
   長さ・大きさ・塗装・自由に動かすのは、ほかのボンネットと同じ。見た目だけ。データは CFG.bon の k＝rv_face */
Object.assign(BONK,{rv_face:['箱形RVの顔（大きな前窓と台形の格子）',1,2.65,10]});
Object.assign(BONSN,{rv_face:'箱形RVの顔<small>バンパーなし</small>'});
BONSVG.rv_face='M2 30V2h18l8 12v16z';
const isRVF=k=>k==='rv_face';
function rvFace(out,x,z0,z1,cl){const b=bonOf(),L=bonLen(),hw=Math.max(0.6,(z1-z0)/2-0.04),zc=(z0+z1)/2,{CH,GY,DK,BK,AM,RD}=W4,c0=CAB,col=shadeHex(c0,1),hi=shadeHex(c0,1.12),lo=shadeHex(c0,0.8);
  const yt=FY+LH,yb=Math.max(cl,FY-0.95)+0.02,yw0=FY+0.82,yw1=FY+2.2,R=0.3,GLS='#2b414b';
  // 横から見た線（高さ→前へ出る量）と、上へ行くほど細る幅
  const PR=[[yb,L-0.03],[FY-0.3,L],[FY+0.7,L-0.02],[yw0,L-0.05],[yw1,L-0.34],[yw1+0.14,L-0.42],[yt-0.14,L-0.56],[yt-0.03,L-0.74],[yt,L-0.96]];
  const px=y=>{let i=0;while(i<PR.length-2&&y>PR[i+1][0])i++;const A=PR[i],B=PR[i+1];return A[1]+(B[1]-A[1])*clamp((y-A[0])/(B[0]-A[0]),0,1);};
  const wy=y=>hw-0.1*clamp((y-yw0)/(yt-yw0),0,1),X=(u,y)=>{const w=wy(y),a=Math.abs(u),e=Math.max(0,a-(w-R));return px(y)-0.1*(u/w)*(u/w)-(R-Math.sqrt(Math.max(0,R*R-Math.min(R,e)*Math.min(R,e))));};
  const V=(u,y,o)=>[x+X(u,y)+(o||0),y,zc+u],F=pkit(V,out);
  // 胴：高さごとの輪をつなぐ
  {const ys=PR.map(p=>p[0]),ring=y=>{const w=wy(y),P=[[-0.3,-hw]];for(let q=0;q<=22;q++){const t=q/22*2-1,u=w*Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.5));P.push([Math.max(0,X(u,y)),u]);}P.push([-0.3,hw]);return P.map(([a,u])=>[x+a,y,zc+u]);};
    const Q=[];for(let i=0;i<ys.length-1;i++){const n=Math.max(1,Math.round((ys[i+1]-ys[i])/0.35));for(let q=0;q<n;q++)Q.push(ys[i]+(ys[i+1]-ys[i])*q/n);}Q.push(yt);const S=Q.map(ring),fs=[];
    for(let i=0;i<S.length-1;i++)for(let j=0;j<S[i].length-1;j++)fs.push(polyFace([S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j]],col,[x-0.6,(Q[i]+Q[i+1])/2-(i>S.length-4?0.4:0),zc+S[i][j][2]*0.3]));
    fs.push(polyFace(S[S.length-1],col,[x,yt-1,zc]),polyFace(S[0],DK,[x,yb+1,zc]));out.push(partOf(fs));}
  // 面に沿って曲がる板：u の列ごとに [下,上] を決める
  const patch=(u0,u1,n,f,o,cc,op,nv)=>{const fs=[];nv=nv||1;for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,d=u0+(u1-u0)*(i+1)/n,A=f(a),D=f(d);for(let k=0;k<nv;k++){const g=(E,t)=>E[0]+(E[1]-E[0])*t;
      const q=[V(a,g(A,k/nv),o),V(d,g(D,k/nv),o),V(d,g(D,(k+1)/nv),o),V(a,g(A,(k+1)/nv),o)];if(A[1]-A[0]<1e-3&&D[1]-D[0]<1e-3)continue;fs.push(polyFace(q,cc,[x-2,(A[0]+A[1])/2,zc+a*0.5]));}}const p=partOf(fs,op);if(op&&op.glow!=null)p.glow=op.glow;out.push(p);};
  const rr=(u0,u1,v0,v1,r)=>u=>{const e=Math.max(0,r-Math.min(u-u0,u1-u)),d=r-Math.sqrt(Math.max(0,r*r-Math.min(r,e)*Math.min(r,e)));return[v0+d,v1-d];};
  // 前窓：黒いゴムの縁・ガラス・空の映りこみ・内側の暗い帯
  const wg=wy(yw1)-0.13;patch(-wg-0.07,wg+0.07,30,rr(-wg-0.07,wg+0.07,yw0+0.02,yw1+0.06,0.2),0.012,BK,null,4);patch(-wg,wg,30,rr(-wg,wg,yw0+0.08,yw1,0.15),0.022,GLS,{win:true},4);
  patch(-wg+0.04,wg-0.04,24,rr(-wg+0.04,wg-0.04,yw1-0.2,yw1-0.02,0.08),0.026,'#16242a');
  for(const [a,w] of[[-wg*0.62,0.3],[-wg*0.3,0.1],[wg*0.5,0.22]])patch(a,a+w+0.35,6,u=>{const t=clamp((u-a)/(w+0.35),0,1),y0=yw0+0.16,y1=yw1-0.26;return[y0+(y1-y0)*Math.max(0,(t-w/(w+0.35))/(1-w/(w+0.35))),y0+(y1-y0)*Math.min(1,t/(0.35/(w+0.35)))];},0.027,'#3f5a64',{win:true},2);
  // ワイパー2本
  for(const [a,e] of[[-0.15*hw,-0.62*hw],[0.72*hw,0.2*hw]]){const y=yw0+0.1;F.pan(a-0.06,a+0.06,y-0.07,y+0.03,0.02,0.01,0.07,BK);F.tube([[a,y,0.06],[(a+e)/2,y+0.16,0.07]],0.018,6,BK);F.tube([[(a+e)/2+0.42*hw*0.5,y+0.1,0.05],[(a+e)/2-0.42*hw*0.5,y+0.24,0.05]],0.016,6,BK);}
  // ひさしの継ぎ目・屋根の車幅灯・上の継ぎ目
  F.box(-hw*0.86,hw*0.86,yw1+0.1,yw1+0.115,0,0.006,lo);for(const u of[-0.72,0,0.72])F.pan(u*hw-0.08,u*hw+0.08,yt-0.16,yt-0.09,0.02,0,0.05,AM,{em:1,glow:0.5});
  // 台形の格子：黒い枠のくぼみ・横の羽板・丸い印
  const g0=FY+0.06,g1=FY+0.66,tw=v=>hw*(0.5+0.2*clamp((v-g0)/(g1-g0)*1.6,0,1)),gz=(d)=>[[-tw(g0)+d,g0+d*0.8],[tw(g0)-d,g0+d*0.8],[hw*0.7-d,g0+(g1-g0)*0.62],[hw*0.7-d,g1-d*0.8],[-hw*0.7+d,g1-d*0.8],[-hw*0.7+d,g0+(g1-g0)*0.62]];
  F.ring(gz(-0.07),gz(0),0,0.05,lo);F.poly(gz(0),0.002,0.01,'#0c0d0e');for(let q=0;q<6;q++){const v=g0+0.07+q*(g1-g0-0.1)/6,w=tw(v+0.02)-0.04;F.poly([[-w,v],[w,v],[w,v+0.055],[-w,v+0.055]],0.01,0.055,'#26292b');F.box(-w,w,v+0.045,v+0.056,0.05,0.062,'#4a4e50');}
  F.ring(F.ci(0,g0+0.2,0.17,24),F.ci(0,g0+0.2,0.125,24),0.05,0.1,CH);F.poly(F.ci(0,g0+0.2,0.13,24),0.05,0.075,'#34383a');F.poly([[-0.03,g0+0.1],[0.03,g0+0.1],[0.07,g0+0.27],[0,g0+0.3],[-0.07,g0+0.27]],0.075,0.095,CH);
  // 格子の上の段と、両わきの継ぎ目
  F.box(-hw*0.82,hw*0.82,g1+0.1,g1+0.115,0,0.008,lo);for(const s of[-1,1]){F.box(s*hw*0.8,s*(hw*0.8+0.014),FY-0.02,yw0,0,0.006,lo);F.bar([s*hw*0.8,FY-0.02,0.004],[s*hw*0.56,FY-0.2,0.004],0.014,lo);}
  // 前照灯：外へ上がるくさび形の灯具。白い丸い灯り2つと外の角の橙
  for(const s of[-1,1]){const U=(a,v)=>[s*a*hw,v],P=[U(0.6,FY-0.47),U(0.86,FY-0.5),U(0.95,FY-0.3),U(0.95,FY+0.02),U(0.72,FY-0.08),U(0.6,FY-0.2)];F.poly(P,-0.02,0.035,BK,null,1.07);F.poly(P,0.03,0.055,'#c6ccd0',null,0.96);
    F.lamp(s*hw*0.69,FY-0.29,0.055,0.095,{rim:'#8a9094',g:0.5});F.lamp(s*hw*0.815,FY-0.2,0.055,0.085,{rim:'#8a9094',g:0.5});F.poly([U(0.77,FY-0.46),U(0.86,FY-0.46),U(0.93,FY-0.31),U(0.8,FY-0.32)],0.05,0.075,'#f08418',{em:1,glow:0.35});
    F.box(s*hw*0.6,s*hw*0.93,FY-0.005+0.06,FY+0.075,0,0.012,lo);}
  // 下の口
  F.poly([[-hw*0.52,FY-0.4],[hw*0.52,FY-0.4],[hw*0.45,FY-0.2],[-hw*0.45,FY-0.2]],0,0.012,'#0e0f10');for(let q=0;q<2;q++)F.box(-hw*0.47,hw*0.47,FY-0.36+q*0.07,FY-0.335+q*0.07,0.01,0.03,GY);for(let q=0;q<4;q++)F.bolt(hw*(-0.3+q*0.2),FY-0.1,0,0.025,'#2a2c2e');
  // 鉄の前バンパー：角を落とした箱。ウインチ・赤いけん引金具・丸い穴あきの灯り
  {const y0=FY-1.12,y1=FY-0.53,xf=L+0.34,pl=(a,e)=>[[0.1,-hw*0.99],[xf-0.26,-hw*0.99],[xf,-hw*0.7],[xf,hw*0.7],[xf-0.26,hw*0.99],[0.1,hw*0.99]].map(([p,u])=>[x+p-(p>0.2?a:0),e,zc+u]),
      A=pl(0.07,y0),M1=pl(0,y0+0.09),M2=pl(0,y1-0.05),T=pl(0.05,y1),fs=[],C=[x+0.3,(y0+y1)/2,zc];for(const [p,q] of[[A,M1],[M1,M2],[M2,T]])for(let i=0;i<5;i++)fs.push(polyFace([p[i],p[i+1],q[i+1],q[i]],'#232628',C));fs.push(polyFace(T,'#33373a',C),polyFace(A,'#17191a',C));out.push(partOf(fs));
    const B=pkit((u,v,o)=>[x+xf-Math.max(0,Math.abs(u)-hw*0.7)/(hw*0.29)*0.26+o,v,zc+u],out),ym=(y0+y1)/2;
    B.pan(-0.36,0.36,ym-0.13,ym+0.1,0.04,0,0.012,'#0c0d0e');B.tube([[-0.28,ym,0.0],[0.28,ym,0.0]],0.085,12,'#5a5e62');for(let q=0;q<7;q++)B.tube([[-0.24+q*0.075,ym,0],[-0.2+q*0.075,ym,0]],0.092,12,'#8a8e90');
    B.pan(-0.24,0.24,ym-0.06,ym+0.04,0.04,0.09,0.13,CH);B.pan(-0.17,0.17,ym-0.03,ym+0.01,0.018,0.13,0.135,BK);B.tube([[0.02,ym-0.01,0.13],[0.14,ym-0.04,0.2],[0.26,ym-0.02,0.17]],0.026,8,'#d8dcde');
    for(const s of[-1,1]){const u=s*hw*0.36;B.pan(u-0.13,u+0.13,ym-0.13,ym+0.13,0.03,0,0.03,'#c01c18');B.bolts(u-0.09,ym+0.09,u+0.09,ym+0.09,0.03,2,0.02);B.bolts(u-0.09,ym-0.09,u+0.09,ym-0.09,0.03,2,0.02);B.ring(B.ci(u,ym,0.085,16),B.ci(u,ym,0.045,16),0.03,0.13,'#e03028');
      const w=s*hw*0.56;B.ring(B.ci(w,ym,0.15,20),B.ci(w,ym,0.125,20),0,0.02,GY);for(let q=0;q<5;q++){const v=ym-0.09+q*0.045,h=Math.sqrt(0.0135-Math.min(0.0134,(v-ym)*(v-ym)));B.box(w-h,w+h,v-0.011,v+0.011,0,0.006,'#050505');}
      for(let q=0;q<4;q++)B.box(s*hw*0.77,s*hw*0.93,y0+0.14+q*0.08,y0+0.175+q*0.08,0,0.006,'#050505');B.bolts(s*hw*0.08,y1-0.08,s*hw*0.66,y1-0.08,0,6,0.016);}
    for(const s of[-1,1])out.push(boxPart(x+0.02,y0+0.1,zc+s*hw*0.3-0.09,x+0.3,y1+0.1,zc+s*hw*0.3+0.09,DK));}
  // 横：運転席の扉の前の部分（窓・継ぎ目・取っ手）と、下の踏み段、張り出した2段の鏡
  for(const s of[-1,1]){const K=pkit((u,v,o)=>[x+u,v,zc+s*(hw-0.1*clamp((v-yw0)/(yt-yw0),0,1)*clamp(u/L,0,1)+o)],out),xe=v=>px(v)-R-0.02;
    K.poly([[-0.14,FY+0.95],[xe(yw0)-0.02,FY+0.95],[xe(yw1)-0.02,FY+1.97],[-0.14,FY+1.97]],0.002,0.014,BK);K.poly([[-0.1,FY+1.0],[xe(yw0)-0.08,FY+1.0],[xe(yw1)-0.08,FY+1.92],[-0.1,FY+1.92]],0.014,0.02,GLS,{win:true});
    K.bar([xe(yw0)+0.03,FY-0.2,0.004],[xe(yw0)+0.03,yw0,0.004],0.014,lo);K.box(0,xe(FY)+0.04,FY-0.2,FY-0.185,0,0.008,lo);K.pan(0.12,0.4,FY-0.06,FY+0.0,0.02,0,0.03,'#d8dcdc');K.pan(0.14,0.26,FY-0.045,FY-0.015,0.01,0.03,0.04,AM,{em:1,glow:0.4});
    K.box(0.05,xe(FY-0.5)+0.1,yb+0.02,yb+0.2,0,0.02,'#17191a');for(const [y,d] of[[FY-1.16,0.0],[FY-1.42,-0.06]]){K.box(0.02,0.56,y,y+0.04,-0.3,d,'#3a3e40');for(let q=0;q<5;q++)K.box(0.05+q*0.1,0.1+q*0.1,y+0.04,y+0.052,-0.28,d-0.02,'#70767a');}for(const u of[0.05,0.52])K.box(u-0.02,u+0.02,FY-1.42,FY-0.9,-0.16,-0.1,DK);
    // 鏡：屋根の角と窓の下から出た腕に、大小2つの黒い箱
    const m=L-0.34,o=0.4,ya=yw1+0.12,yl=yw0+0.12;K.tube([[m-0.1,ya,0],[m+0.1,ya+0.03,o*0.6],[m+0.14,ya-0.04,o],[m+0.14,yl+0.1,o],[m+0.04,yl-0.06,o*0.5],[m-0.02,yl-0.1,0]],0.026,8,BK);
    const box=(v0,v1)=>{const P=(y)=>[[m+0.04,s>0?o-0.17:o-0.17],[m+0.26,o-0.14],[m+0.26,o+0.14],[m+0.04,o+0.17]].map(([u,q])=>K.M(u,y,q)),A=P(v0),Z=P(v1),c=K.M(m+0.15,(v0+v1)/2,o),fs=[];for(let i=0;i<4;i++)fs.push(polyFace([A[i],A[(i+1)%4],Z[(i+1)%4],Z[i]],'#1e2123',c));fs.push(polyFace(A,'#141617',c),polyFace(Z,'#2c3033',c));out.push(partOf(fs));
      out.push(partOf([polyFace([K.M(m+0.034,v0+0.04,o-0.14),K.M(m+0.034,v0+0.04,o+0.14),K.M(m+0.034,v1-0.04,o+0.14),K.M(m+0.034,v1-0.04,o-0.14)],'#9fb4bc',K.M(m+0.3,(v0+v1)/2,o))]));};box(yw1-0.62,yw1-0.02);box(yw1-0.95,yw1-0.67);}
  // 右前の角の上の、足元を見る丸い鏡
  {const u=hw*0.78;F.tube([[u,yw1+0.2,0],[u-0.04,yw1+0.22,0.3],[u-0.1,yw1+0.1,0.4]],0.022,7,BK);F.poly(F.ci(u-0.12,yw1+0.06,0.13,16),0.36,0.44,'#1e2123',null,0.7);}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isRVF(b.k))return _b.apply(this,arguments);const n0=base.length,r=rvFace(base,x,z0,z1,cl),v=(CFG.endc||{}).B;for(const p of base.slice(n0))p.fpK='B';if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isRVF(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}

/* 箱形RVの裾：「車体を包む殻」の仲間（CFG.hsh の t＝'rv'）。車体の横の下を平らな板で覆い、横のタイヤの所だけ丸く抜いて縁を付ける。
   タイヤの間は物入れの扉、後ろは尾灯の付いた帯。タイヤを動かす・大きさを変えると、抜く所も付いていく */
function rvSkirt(out,Rc,h){const [xa,x1,z0,z1]=Rc,x0=xa-0.38,hw=(z1-z0)/2,zc=(z0+z1)/2,{CH,GY,DK,BK,AM}=W4,col=shadeHex(CAB,1),lo=shadeHex(CAB,0.78),hi=shadeHex(CAB,1.1),yb=Math.max(0.35,FY-1.36),yt=FY+0.02,zf=hw+0.16;
  let T=[];try{if(tireMode())T=tirePts().filter(q=>!q.under);}catch(e){}
  for(const s of[-1,1]){const K=pkit((u,v,o)=>[u,v,zc+s*(zf+o)],out),A=T.filter(q=>q.s===s).map(q=>({x:q.x,y:q.R,r:q.R*1.17})).sort((a,b)=>a.x-b.x);
    const low=x=>{let y=yb;for(const a of A){const d=Math.abs(x-a.x);if(d<a.r)y=Math.max(y,a.y+Math.sqrt(a.r*a.r-d*d));}return Math.min(y,yt-0.12);};
    // 板：細い縦の列に分けて、抜く線に沿わせる
    const xs=new Set([x0,x1]);for(let x=x0;x<x1;x+=0.5)xs.add(x);for(const a of A){const e=Math.sqrt(Math.max(0,a.r*a.r-(yb-a.y)*(yb-a.y)));for(let q=0;q<=20;q++){const x=a.x-e*Math.cos(q/20*Math.PI);if(x>x0&&x<x1)xs.add(x);}}
    const X=[...xs].sort((a,b)=>a-b).filter((x,i,r)=>!i||x-r[i-1]>1e-4),fs=[],fi=[];
    for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],m=(a+b)/2,la=Math.abs(low(a)-low(m))>0.5?low(m):low(a),lb=Math.abs(low(b)-low(m))>0.5?low(m):low(b);const rf=K.M(m,(la+yt)/2,-0.5);
      fs.push(polyFace([K.M(a,la,0),K.M(b,lb,0),K.M(b,yt,0),K.M(a,yt,0)],col,rf));fs.push(polyFace([K.M(a,yt,0),K.M(b,yt,0),K.M(b,yt,-0.14),K.M(a,yt,-0.14)],hi,K.M(m,yt-1,0)));fi.push(polyFace([K.M(a,la,0),K.M(b,lb,0),K.M(b,lb,-0.5),K.M(a,la,-0.5)],BK,K.M(m,(la+yt)/2+1,-0.25)));}
    for(const [x,d] of[[x0,1],[x1,-1]])fs.push(polyFace([K.M(x,low(x),0),K.M(x,yt,0),K.M(x,yt,-0.5),K.M(x,low(x),-0.5)],col,K.M(x+d,(yb+yt)/2,-0.2)));out.push(partOf(fs),partOf(fi));
    // 縁：抜いた線に沿う、外へ張り出した丸い帯（となり合うタイヤでは重なる所で止める）
    A.forEach((a,i)=>{const P=[];for(let q=0;q<=36;q++){const t=(-4+188*q/36)*Math.PI/180,x=a.x+Math.cos(t)*a.r,y=a.y+Math.sin(t)*a.r;let hid=false;A.forEach((b,j)=>{if(j!==i&&Math.hypot(x-b.x,y-b.y)<b.r-0.01)hid=true;});if(y<yb-0.04||x<x0-0.05||x>x1+0.4)hid=true;P.push(hid?null:[Math.cos(t),Math.sin(t)]);}
      const R=p=>[[a.r,0],[a.r,0.1],[a.r+0.05,0.125],[a.r+0.13,0.1],[a.r+0.17,0]].map(([r,o])=>K.M(a.x+p[0]*r,a.y+p[1]*r,o)),g=[];for(let q=0;q<P.length-1;q++){if(!P[q]||!P[q+1])continue;const S=R(P[q]),Z=R(P[q+1]),c=K.M(a.x+(P[q][0]+P[q+1][0])/2*(a.r+0.08),a.y+(P[q][1]+P[q+1][1])/2*(a.r+0.08),0);for(let k=0;k<4;k++)g.push(polyFace([S[k],S[k+1],Z[k+1],Z[k]],k===0?lo:hi,c));}
      if(g.length)out.push(partOf(g));});
    // 板のすき間ごとに、物入れの扉（継ぎ目・留め金・ちょうつがい）と橙の灯り
    const gaps=[];let c=x0+0.06;for(const a of A){const e=a.x-a.r-0.2;if(e-c>0.45)gaps.push([c,e]);c=Math.max(c,a.x+a.r+0.2);}if(x1-0.06-c>0.45)gaps.push([c,x1-0.06]);
    const ln=(u0,u1,v0,v1)=>K.box(u0,u1,v0,v1,0,0.004,lo);
    for(const [a,b] of gaps){const n=Math.max(1,Math.round((b-a)/1.15)),w=(b-a)/n,v0=yb+0.07,v1=yt-0.34;ln(a,b,v1+0.06,v1+0.072);for(let q=0;q<n;q++){const u0=a+w*q+0.03,u1=a+w*(q+1)-0.03;K.ring(K.rr(u0,u1,v0,v1,0.04),K.rr(u0+0.014,u1-0.014,v0+0.014,v1-0.014,0.03),0,0.004,lo);
        const m=(u0+u1)/2;K.pan(m-0.075,m+0.075,v0+0.16,v0+0.33,0.02,0,0.014,CH);K.pan(m-0.045,m+0.045,v0+0.19,v0+0.28,0.015,0.014,0.018,DK);K.bar([m,v0+0.2,0.02],[m,v0+0.28,0.03],0.018,CH);for(const u of[u0+0.12,u1-0.12])K.box(u-0.05,u+0.05,v1-0.02,v1+0.02,0,0.02,lo);}
      K.pan(b-0.17,b-0.03,yt-0.24,yt-0.17,0.02,0,0.03,AM,{em:1,glow:0.35});}
    // 泥よけの垂れ：いちばん後ろのタイヤの後ろ
    if(A.length){const a=A[0];if(a.x-a.r-0.14>x0)out.push(boxPart(a.x-a.r-0.1,yb-0.32,zc+s*(zf-0.5),a.x-a.r-0.06,yb+0.2,zc+s*(zf-0.06),BK));}
    // 運転席の扉の線と取っ手
    if(x1-x0>4){const u=x1-1.0;K.box(u,u+0.014,FY-0.3,FY+2.2,0.0,0.012,lo);K.box(u,x1,FY+2.2,FY+2.214,0.0,0.012,lo);K.pan(u+0.1,u+0.34,FY+0.62,FY+0.72,0.03,0,0.02,BK);K.box(u+0.12,u+0.32,FY+0.66,FY+0.69,0.02,0.045,GY);}}
  // 後ろ：尾灯と反射板の付いた帯、番号の札、けん引の金具
  {const B=pkit((u,v,o)=>[x0-o,v,zc+u],out),y1=FY-0.05,w=hw+0.15,PN=(a,b,...r)=>B.pan(Math.min(a,b),Math.max(a,b),...r);B.poly([[-w,yb+0.12],[w,yb+0.12],[w,y1],[-w,y1]],-0.14,0.0,col);B.pan(-w,w,yb+0.02,yb+0.42,0.05,0,0.12,lo);B.box(-w+0.04,w-0.04,yb+0.4,yb+0.43,0.02,0.125,hi);
    for(const s of[-1,1]){PN(s*w*0.9,s*w*0.56,yb+0.12,yb+0.31,0.03,0.12,0.14,'#1a1c1e');PN(s*w*0.88,s*w*0.7,yb+0.145,yb+0.285,0.02,0.14,0.16,'#e02818',{em:1,glow:0.45});PN(s*w*0.69,s*w*0.63,yb+0.145,yb+0.285,0.015,0.14,0.16,'#f08418',{em:1,glow:0.35});PN(s*w*0.62,s*w*0.57,yb+0.145,yb+0.285,0.015,0.14,0.16,'#e8ecec',{em:1,glow:0.3});}
    B.pan(-w*0.28,w*0.02,yb+0.46,yb+0.64,0.02,0,0.02,'#dfe3e4');B.box(-w*0.24,-w*0.02,yb+0.53,yb+0.57,0.02,0.024,'#3a4a5a');B.box(-0.09,0.09,yb-0.1,yb+0.06,-0.1,0.2,DK);B.ring(B.ci(0,yb-0.02,0.07,12),B.ci(0,yb-0.02,0.035,12),0.2,0.26,GY);}}
{const _h=hshBuild;hshBuild=function(out,Rc,h){return h&&h.t==='rv'?rvSkirt(out,Rc,h):_h.apply(this,arguments);};}
let RVSKT='';
function rvSkBtn(on){if(!RVSKT)try{const P=[];rvSkirt(P,[-3,3,-1.5,1.5],{t:'rv'});RVSKT=thumbFromParts(P,0,FY-0.4,0);}catch(e){console.error(e);}
  return `<button class="it" data-keep data-hs="rv"${on?' style="outline:2px solid var(--ac)"':''}><img src="${RVSKT}">箱形RVの裾<small>横のタイヤの所を丸く抜く</small></button>`;}
// 屋根のふち：横と後ろの角を丸くつなぐ。車内を見るときは屋根と一緒に消えるよう、上の階の入れ物に入れる（2階に部屋があるときは付けない）
function rvCornice(out,Rc){const [xa,x1,z0,z1]=Rc,hw=(z1-z0)/2,zc=(z0+z1)/2,xr=xa-0.15,zf=hw+0.16,hi=shadeHex(CAB,1.1),tp=FY+LH+0.03,q=[[0.01,-0.3],[0.012,-0.17],[-0.02,-0.08],[-0.09,-0.02],[-0.19,0],[-0.42,0.004]];
  if(LV[1]&&LV[1].some(v=>v===1))return;
  const strip=(P,n)=>{const g=[];for(let k=0;k<q.length-1;k++)g.push(polyFace([P(0,q[k]),P(n,q[k]),P(n,q[k+1]),P(0,q[k+1])],hi,P(n/2,[-0.6,-0.6])));out.push(partOf(g));};
  for(const s of[-1,1])strip((t,[o,y])=>[t?x1+0.2:xr-o,tp+y,zc+s*(zf+o)],1);strip((t,[o,y])=>[xr-o,tp+y,zc+(t?1:-1)*(zf+o)],1);}
{const _h=horoParts;horoParts=function(k,out){_h.apply(this,arguments);if((k|0)===1&&CFG.hsh&&CFG.hsh.t==='rv')try{const R=hshRect();if(R){const n0=out.length;rvCornice(out,R);for(const p of out.slice(n0))p.fpK='S';const v=(CFG.endc||{}).B;if(v)paintApply(out.slice(n0),v);}}catch(e){console.error(e);}};}
