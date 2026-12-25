'use strict';
/* ================= クラーゾ：中央への渡し橋3本と、昇り降りする円盤の床（作者の指示 2026-12-25） =================
   「中央の採掘場への渡し橋を車両が通れる大きさ頑強さにし、中央には昇降式の巨大な円盤床にする」
   寸法と、走れる所の計算は klazo-plan.js の KCB・klzCB・klzDeck・klzCbHit。ここは形と、円盤の動き。
   ・kzCross：渡し橋・橋脚・冠の門のアーチ・円盤の案内の柱と滑車（動かない物。map.js の klzParts から呼ぶ）
   ・円盤：車両が乗って3秒止まると下り、底で少し待って上がる。車両が橋や円盤の近くに来ると上で待つ。遠くにいる間は、ゆっくり昇り降りし続ける */
const KZL={a:'#a8643e',b:'#8e5236',c:'#7a4630',st:'#d8c8a4',s2:'#c4ae86',ir:'#5a4c42',ye:'#d8a838',bk:'#3a322c',lt:'#ffe2a0',v:10,acc:2.4,wait:3,low:12};
const kzWh=()=>{const T=Math.PI*2,C=klzCB().slice().sort((a,b)=>a-b);return C.flatMap((a,i)=>{const b=i+1<C.length?C[i+1]:C[0]+T;return[a+(b-a)*.3,a+(b-a)*.7];});}; // 滑車のやぐらの向き（橋のあいだに2つずつ）
function* kzCross(c,T){const{face,efc,beam,cyl,gh,mul}=T,yield_=[],Y=KCB.Y,W=KCB.DW,FY=-KLZ.D+1;
  for(const a of klzCB()){const ca=Math.cos(a),sa=Math.sin(a),P=(r,l,y)=>[ca*r-sa*l,y,sa*r+ca*l],rp=klzTab(KLZ.RP,a),RE=rp+18,
      box=function*(r0,r1,l0,l1,y0,y1,col,top){const q=[[r0,l0],[r1,l0],[r1,l1],[r0,l1]],m=P((r0+r1)/2,(l0+l1)/2,(y0+y1)/2);for(let i=0;i<4;i++){yield;const u=q[i],v=q[(i+1)%4];face([P(u[0],u[1],y0),P(v[0],v[1],y0),P(v[0],v[1],y1),P(u[0],u[1],y1)],i%2?mul(col,.88):col,m);}face(q.map(p=>P(p[0],p[1],y1)),top||mul(col,1.05),m);face(q.map(p=>P(p[0],p[1],y0)),mul(col,.62),m);},
      sf=(r,l)=>{const x=ca*r-sa*l,z=sa*r+ca*l,d=Math.hypot(x,z),q=klzTab(KLZ.RP,Math.atan2(z,x));if(d<q+8)return Y;const g=gh(x,z)+.1;return Math.max(g,Y)*(1-smooth01((d-q-9)/9))+g*smooth01((d-q-9)/9);};
    // 路面：厚い鉄の板を敷きつめ、両わきに黄色い線
    const L=[-KCB.G,-W,-W+1.1,-W+1.5,-4.4,4.4,W-1.5,W-1.1,W,KCB.G],n=Math.round((RE-KCB.RQ)/6);
    for(let i=0;i<n;i++)for(let j=0;j<9;j++){const edge=j===0||j===8;const r=(k,l)=>{const s=KCB.RQ+.3+(RE-KCB.RQ-.3)*k/n;return k?s:Math.sqrt(s*s-l*l);},r0=KCB.RQ+(RE-KCB.RQ)*i/n;if(edge&&r0>199)continue;yield;
      const V=[[i,L[j]],[i+1,L[j]],[i+1,L[j+1]],[i,L[j+1]]].map(([k,l])=>{const q=Math.min(r(k,l),edge?205:1e9);return P(q,l,sf(q,l));});face(V,edge?'#cdb890':j===2||j===6?KZL.ye:mul('#9c8a74',.9+.16*((i*5+j*3)%4)/3),P(r0+3,0,-50));}
    for(let i=0;i<n;i+=1){const r=KCB.RQ+3+(RE-14-KCB.RQ-3)*i/n;yield;const dk=(r0,r1,l0,l1,col)=>face([P(r0,l0,Y+.09),P(r1,l0,Y+.09),P(r1,l1,Y+.09),P(r0,l1,Y+.09)],col,P(r0,l0,-50));dk(r,r+.45,-W+.05,W-.05,'#4e4238');if(i%3===0)dk(r+1.6,r+7.4,-.3,.3,'#e8dcc0');for(const g of[-1,1]){const r1=KCB.RQ+3+(RE-14-KCB.RQ-3)*(i+1)/n;dk(r+.45,r1,g*(W-1.5),g*(W-1),KZL.ye);if(i%2)dk(r+.45,r1,g*6.3-.14,g*6.3+.14,'#5e5044');}}
    // 路面の下の厚みと、両わきの太い縁
    for(let i=0;i<n;i++){const r0=205+(RE-205)*i/n,r1=205+(RE-205)*(i+1)/n;yield;face([P(r0,-W-.8,-.5),P(r1,-W-.8,-.5),P(r1,W+.8,-.5),P(r0,W+.8,-.5)],KZL.ir,P(r0,0,20));}
    for(const g of[-1,1]){yield*box(205,rp+7,g*(W-.1),g*(W+1.3),-1.4,Y+.02,KZL.b);
      // 手すり：厚い石と鉄の低い壁・柱・灯り
      yield*box(KCB.RQ+4,rp+8,g*W,g*(W+.9),Y,Y+1.15,KZL.st,'#ece0c4');const m=Math.round((rp-KCB.RQ)/9);for(let i=0;i<=m;i++){const r=KCB.RQ+4.4+(rp+7.2-KCB.RQ-4.4)*i/m;yield*box(r-.55,r+.55,g*(W-.15),g*(W+1.15),Y-.6,Y+1.75,KZL.s2);if(i%4===2&&!(r>188&&r<208)){yield*beam(P(r,g*(W+.5),Y+1.7),P(r,g*(W+.5),Y+7),.42,.42,KZL.ir);yield*beam(P(r,g*(W+.5),Y+6.9),P(r,g*(W-2.2),Y+7.2),.3,.3,KZL.ir);const q=[[-.5,-2.9],[.5,-2.9],[.5,-1.7],[-.5,-1.7]].map(([u,v])=>P(r+u,g*(W+v),Y+7.02));efc(q,KZL.lt,P(r,g*(W-2.2),Y+20));face(q.map(p=>[p[0],p[1]+.35,p[2]]),KZL.ir,P(r,g*W,0));}}}
    // 橋げた：両側の鉄のトラス。下の線は、支えの上で深く、あいだで浅い滑らかな弧
    const S=[204,300,430,rp+3],D=r=>{let i=0;while(i<2&&r>S[i+1])i++;const t=clamp((r-S[i])/(S[i+1]-S[i]),0,1),d0=i?22:15,d1=i===2?17:22;return d0+(d1-d0)*t-(i===1?12:9.5)*Math.sin(Math.PI*t);},N=Math.round((rp+3-204)/11),R=k=>204+(rp+3-204)*k/N,lo=(k,g)=>P(R(k),g*(W-.6),-1.2-D(R(k))),up=(k,g)=>P(R(k),g*(W-.6),-1.2);
    for(let k=0;k<=N;k++){for(const g of[-1,1]){if(k<N){for(let j=0;j<3;j++)yield*beam(lo(k+j/3,g),lo(k+(j+1)/3,g),1.5,1.5,KZL.a);yield*beam(up(k,g),up(k+1,g),1.3,1.3,KZL.a);yield*beam(k%2?up(k,g):lo(k,g),k%2?lo(k+1,g):up(k+1,g),.85,.85,KZL.b);}yield*beam(lo(k,g),up(k,g),.95,.95,KZL.b);const e=lo(k,g);yield*box(R(k)-1.1,R(k)+1.1,g*(W-.6)-1,g*(W-.6)+1,e[1]-1,e[1]+1,KZL.c);}
      yield*beam(lo(k,-1),lo(k,1),.8,.8,KZL.b);yield*beam(up(k,-1),up(k,1),1.1,1.1,KZL.b);yield*beam(lo(k,-1),up(k,1),.55,.55,KZL.c);yield*beam(lo(k,1),up(k,-1),.55,.55,KZL.c);if(k<N)yield*beam(lo(k,k%2?1:-1),lo(k+1,k%2?-1:1),.55,.55,KZL.c);}
    // 塔の側の支え：冠の下から斜めの太い腕
    for(const g of[-1,1]){yield*beam(P(236,g*(W-.6),-1.2-D(236)),P(163,g*(W-.6),-74),2.6,2.6,KZL.a);yield*beam(P(204,g*(W-.6),-16),P(163,g*(W-.6),-52),2,2,KZL.b);yield*box(150,166,g*(W-3.6),g*(W+2.4),-82,-46,KZL.s2);}
    yield*beam(P(171,-W+.6,-45),P(171,W-.6,-45),1.2,1.2,KZL.b);
    // 橋脚：鉄の骨組みの塔と、岩に食い込む石の土台
    for(const r of[300,430]){const top=-24.2,C=[[-1,-1],[1,-1],[1,1],[-1,1]],m=Math.round((top-gh(P(r,0,0)[0],P(r,0,0)[2]))/20),U=(v,f)=>9.5-5.5*f,V=(v,f)=>17-4.6*f,G=C.map(([u,v])=>{const p=P(r+u*9.5,v*17,0),q=[gh(p[0],p[2])];for(const[e,h]of C)q.push(gh(p[0]+e*4,p[2]+h*4));return[Math.min(...q),Math.max(...q)];}),Q=(i,u,v)=>{const f=i/m,g=G[C.findIndex(e=>e[0]===u&&e[1]===v)][1];return P(r+u*U(u,f),v*V(v,f),g+(top-g)*f);};
      C.forEach(([u,v],k)=>{const x=r+u*9.5,z=v*17,g=G[k];yield_.push([x-4.6,x+4.6,z-4.6,z+4.6,g[0]-4,g[1]+1.2,KZL.s2],[x-3.2,x+3.2,z-3.2,z+3.2,g[1]+1.2,g[1]+3.4,KZL.st]);});while(yield_.length)yield*box(...yield_.pop());
      for(let i=0;i<m;i++){for(const[u,v]of C)yield*beam(Q(i,u,v),Q(i+1,u,v),2.3,2.3,KZL.a);for(const s of[-1,1]){yield*beam(Q(i,s,-1),Q(i+1,s,1),.9,.9,KZL.b);yield*beam(Q(i,s,1),Q(i+1,s,-1),.9,.9,KZL.b);yield*beam(Q(i,-1,s),Q(i+1,1,s),.8,.8,KZL.b);yield*beam(Q(i,1,s),Q(i+1,-1,s),.8,.8,KZL.b);yield*beam(Q(i+1,s,-1),Q(i+1,s,1),1.2,1.2,KZL.b);yield*beam(Q(i+1,-1,s),Q(i+1,1,s),1.2,1.2,KZL.b);}}
      yield*box(r-5.4,r+5.4,-W-1,W+1,top-.4,top+1.6,KZL.c);}
    // 穴のふちの橋台（崖に食い込む石の壁）
    yield*box(rp-4,rp+9,-W-2.5,W+2.5,-34,-.55,KZL.st);for(const y of[-9,-18,-27])yield*box(rp-4.6,rp-3.8,-W-2.8,W+2.8,y,y+1,KZL.s2);
    for(const g of[-1,1]){yield*box(rp+4.4,rp+8.4,g*(W+.9),g*(W+4.6),-3,Y+7.5,KZL.st);yield*box(rp+3.9,rp+8.9,g*(W+.5),g*(W+5),Y+7.5,Y+8.4,KZL.s2);const p=P(rp+6.4,g*(W+2.75),0);yield*cyl(p[0],p[2],Y+8.4,Y+10.2,.9,10,KZL.lt,KZL.ir);}
    // 冠を抜ける所の、丸い門のアーチ
    {const w0=15.2,w1=18.6,h=12,q=(t,e,r)=>P(r,-Math.cos(t)*(w0+e),h+Math.sin(t)*(w0-1.5+e)),K=44;for(const g of[-1,1])yield*box(193,205.4,g*w0,g*w1,-5.5,h,'#e6dac0');
      for(let k=0;k<K;k++){const t=k/K*Math.PI,u=(k+1)/K*Math.PI,e=w1-w0,co=(k>>1)%2?'#efe2c4':'#d8c29a',m=q((t+u)/2,e/2,199);yield;face([q(t,0,193),q(u,0,193),q(u,0,205.4),q(t,0,205.4)],mul(co,.8),m);face([q(t,e,193),q(u,e,193),q(u,e,205.4),q(t,e,205.4)],co,m);for(const r of[193,205.4])face([q(t,0,r),q(u,0,r),q(u,e,r),q(t,e,r)],co,m);}
      for(const r of[192.7,205.7])yield*box(r-.5,r+.5,-1.5,1.5,h+w0-2,h+w1-.4,'#c87048');}}
  // 円盤の案内の柱（昇降の筒の壁に、底まで）
  for(let i=0;i<12;i++){const a=i/12*6.2832+.13,p=(r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];yield*beam(p(107.3,FY),p(107.3,-8),1.8,1.8,KZL.b);for(let y=FY+12;y<-12;y+=24)yield*beam(p(107,y),p(109.6,y),1.2,1.2,KZL.c);}
  // 滑車のやぐら6つ：冠の内側の段に立ち、円盤のふちを太い索で吊る
  for(const a of kzWh()){const ca=Math.cos(a),sa=Math.sin(a),P=(r,l,y)=>[ca*r-sa*l,y,sa*r+ca*l],H=31;
    for(const l of[-3,3]){yield*beam(P(113.4,l*1.6,5.6),P(107.5,l,H),1.4,1.4,KZL.a);yield*beam(P(124,l*1.6,6.6),P(107.5,l,H),1.4,1.4,KZL.a);yield*beam(P(118.6,l*1.5,7),P(111.2,l*1.22,18),.7,.7,KZL.b);yield*beam(P(111.2,l*1.25,16),P(116.6,l*1.32,16),.8,.8,KZL.b);}
    yield*beam(P(107.5,-3.6,H),P(107.5,3.6,H),1.2,1.2,KZL.ir);yield*beam(P(114,-4,16),P(114,4,16),.8,.8,KZL.b);
    for(const l of[-1.1,1.1]){const w=(t,r)=>P(107.5+Math.cos(t)*r,l,H+Math.sin(t)*r);for(let k=0;k<32;k++){const t=k/32*6.2832,u=(k+1)/32*6.2832;yield*beam(w(t,5),w(u,5),.6,.6,KZL.ye);if(k%4===0)yield*beam(w(t,.4),w(t,5),.4,.4,KZL.c);}}
    for(const l of[-1.1,1.1])yield*beam(P(112.5,l,H),P(121,l,8.4),.3,.3,KZL.bk);yield*cyl(ca*121,sa*121,6,9.6,2.4,14,KZL.c,KZL.ir);}}
// 円盤の形。まん中が 0、上の面が y=0
function kzDiscMesh(){const F=[],E=[],R0=KCB.RD,TK=6,C=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r],rs=[0,9,12,30,48,66,84,97,100.6,R0],N=96,hv=(i,j)=>{const v=Math.sin(i*12.9+j*78.2)*43758.5;return v-Math.floor(v);},mu=(h,k)=>hx(h).map(v=>clamp(v*k,0,255)),f=(v,col,ref)=>F.push(polyFace(v,col,ref));
  for(let j=0;j+1<rs.length;j++){const n=j<2?24:N;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,co=j===8?'#6a5a4c':j===7?(i%4<2?KZL.ye:KZL.bk):j===1?KZL.ye:'#94836e',V=[C(a,rs[j],0),C(b,rs[j],0),C(b,rs[j+1],0),C(a,rs[j+1],0)];f(j?V:V.slice(1),mu(co,j===7||j===1?1:.86+.24*hv(i>>(j<4?3:2),j)),[0,-50,0]);}}
  for(let k=0;k<24;k++){const a=k/24*TAU;for(const p of[beamPart(C(a,12,.02),C(a,97,.02),.5,'#5e5044')])F.push(...p.faces);}for(const r of[30,48,66,84])for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;f([C(a,r-.35,.05),C(b,r-.35,.05),C(b,r+.35,.05),C(a,r+.35,.05)],'#5e5044',[0,-50,0]);}
  // まん中の大きな矢じるしの輪と、車両を止める目印の四角
  for(let i=0;i<48;i++){const a=i/48*TAU,b=(i+1)/48*TAU;if(i%16<13)f([C(a,20,.06),C(b,20,.06),C(b,22.4,.06),C(a,22.4,.06)],'#e8dcc0',[0,-50,0]);}
  // ふちと裏側：太い放射の桁と、輪の桁
  for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;f([C(a,R0,0),C(b,R0,0),C(b,R0,-3),C(a,R0,-3)],i%8<4?KZL.ye:KZL.bk,[0,-1,0]);f([C(a,R0,-3),C(b,R0,-3),C(b,R0-5,-TK),C(a,R0-5,-TK)],'#5a4c40',[0,0,0]);f([C(a,0,-TK),C(b,R0-5,-TK),C(a,R0-5,-TK)],mu('#4a3e34',i%2?1:.9),[0,20,0]);}
  for(let k=0;k<12;k++){const a=k/12*TAU+.13;F.push(...beamPart(C(a,6,-TK-1.4),C(a,R0-6,-TK-.6),2.6,'#8e5236').faces);/* 案内の柱をつかむ腕 */F.push(...beamPart(C(a,R0-6,-4),C(a,R0+2.3,-4),2,'#7a4630').faces);const e=C(a,95.4,.1);E.push(polyFace([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[e[0]+u*.8,.12,e[2]+v*.8]),KZL.lt,[e[0],-9,e[2]]));}
  for(const r of[34,68,94])for(let i=0;i<36;i++)F.push(...beamPart(C(i/36*TAU,r,-TK-.9),C((i+1)/36*TAU,r,-TK-.9),1.8,'#7a4630').faces);
  for(const a of kzWh())for(const l of[-1.1,1.1]){const x=Math.cos(a)*102.5-Math.sin(a)*l,z=Math.sin(a)*102.5+Math.cos(a)*l;F.push(...boxPart(x-.7,-.5,z-.7,x+.7,1.1,z+.7,KZL.c).faces);}
  return[partOf(F),partOf(E,{em:1,glow:.35})];}
// 吊り索：長さ1の形を、円盤までの長さに伸ばす
const kzCabMesh=()=>kzWh().flatMap(a=>[-1.1,1.1].map(l=>{const x=Math.cos(a)*102.5-Math.sin(a)*l,z=Math.sin(a)*102.5+Math.cos(a)*l;return beamPart([x,0,z],[x,1,z],.34,KZL.bk);}));
/* ---- 動き ---- */
// 円盤の行き先：車両が乗って止まっていれば下、近くにいれば上、だれもいなければ行ったり来たり
function kzLiftStep(dt){const c=KLZ.c,Q=KLZ.LF||(KLZ.LF={v:0,t:0,go:1,seen:null});if(KLZ.ly==null)KLZ.ly=KCB.Y;const dx=VEH.x-c.x,dz=VEH.z-c.z,d=Math.hypot(dx,dz),top=KLZ.ly>KCB.Y-.02,bot=KLZ.ly<KCB.LO+.02,[hx_,hz_]=vehHalf(),dr=DRIVE.on&&!TOURMODE,on=KLZ.rd=!TOURMODE&&d<KCB.RD&&Math.abs(VEH.y-(c.h+KLZH+KLZ.ly))<(KLZ.rd?12:1.5),ex=d<1?0:Math.abs(Math.cos(VEH.h)*dx+Math.sin(VEH.h)*dz)/d*hx_+Math.abs(-Math.sin(VEH.h)*dx+Math.cos(VEH.h)*dz)/d*hz_,near=!TOURMODE&&d<klzTab(KLZ.RP,Math.atan2(dz,dx))+60,
    still=dr&&on&&d+ex<KCB.RD-1.5&&Math.abs(VEH.v)<.4&&!VEH.tip,wide=dr&&!on&&d-Math.max(hx_,hz_)<KCB.RD;
  if(!on&&!TOURMODE&&d<KCB.RD&&VEH.y>c.h+KLZH-6){KLZ.ly=KCB.Y;Q.v=0;Q.go=1;Q.t=0;KLZ.rd=true;return;} // 床が下にあるのに車両が穴の上にいる（保存から始めたときなど）：床を上に戻して受ける
  if(on&&!top&&Q.go<0&&(!dr||d+ex>KCB.RD-1))Q.go=1; // 運転をやめたとき・下り始めにふちへ動いたときは、上へ戻す
  if(on&&!dr){Q.t=0;Q.seen=[VEH.x,VEH.z];}
  else if(on){if(top){if(!still||wide){Q.t=0;if(Math.abs(VEH.v)>=.4)Q.seen=null;}else if(Q.seen&&Math.hypot(VEH.x-Q.seen[0],VEH.z-Q.seen[1])<3)Q.t=0;/* 上がってきたばかり：1度動くまで下りない */else if((Q.t+=dt)>=KZL.wait){Q.go=-1;Q.t=0;}}else if(bot&&Q.go<0){if((Q.t+=dt)>=KZL.low){Q.go=1;Q.t=0;Q.seen=[VEH.x,VEH.z];}}}
  else if(near){Q.go=1;Q.t=0;Q.seen=null;}
  else{Q.seen=null;if(top&&Q.go>0||bot&&Q.go<0){if((Q.t+=dt)>=(top?18:KZL.low)){Q.go=-Q.go;Q.t=0;}}}
  const y1=Q.go>0?KCB.Y:KCB.LO,L=y1-KLZ.ly;if(Math.abs(L)<1e-4){Q.v=0;return;}
  const vt=Math.sign(L)*Math.min(KZL.v,Math.sqrt(2*KZL.acc*Math.abs(L))+.12);Q.v+=clamp(vt-Q.v,-KZL.acc*dt*1.6,KZL.acc*dt*1.6);let s=Q.v*dt;if(Math.sign(s)===Math.sign(L)&&Math.abs(s)>=Math.abs(L)){s=L;Q.v=0;}KLZ.ly=clamp(KLZ.ly+s,KCB.LO,KCB.Y);if(on)VEH.y+=s;}
function kzLiftTick(){const c=KLZ.c,t=performance.now()/1000,q=Math.min(.1,Math.max(0,t-(KLZ.lt||t)));KLZ.lt=t;if(!c||!KLZ.RP||!KLZ.G||Math.hypot(VEH.x-c.x,VEH.z-c.z)>4000)return;let r=q*timeScale;const n=Math.min(40,Math.ceil(r/.05));for(let i=0;i<n;i++)kzLiftStep(r/n);}
{const _u=driveUpdate;driveUpdate=function(dt){kzLiftTick();return _u(dt);};}
function kzLiftDraw(WM){const c=KLZ.c;if(!c||BUILDMODE||!KLZ.RP||!KLZ.G||landTC()||!GM.city||!GM.city[(MAP.draws||MAP.cities).indexOf(c)])return;const e=eyeWorld(),far=Math.hypot(c.x-e[0],c.z-e[1]);if(far>(c.far||1500)+900)return;if(!KLZ.dm){KLZ.dm=kzDiscMesh().map(p=>fillMesh(mkMesh(),[p],{}));KLZ.cm=fillMesh(mkMesh(),kzCabMesh(),{});}
  const ly=KLZ.ly==null?KCB.Y:KLZ.ly,Y=c.h+KLZH,M=M4.mul(WM,M4.tr(c.x,Y+ly,c.z)),S=M4.id();S[5]=31-ly;S[12]=c.x;S[13]=Y+ly;S[14]=c.z;const k=klzDark(ly)*.72,tint=[14/255,12/255,12/255,k];gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,[(c.f0||420)-(WX.fk||0)*((c.f0||420)+1250),(c.f1||c.far*2.4)*(1-.93*(WX.fk||0))]);
  drawMesh(KLZ.dm[0],M,{tint,noLines:true});drawMesh(KLZ.dm[1],M,{noLines:true});drawMesh(KLZ.cm,M4.mul(WM,S),{tint:[14/255,12/255,12/255,k*.5],noLines:true});gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,fogD());}
{const _h=hsDraw;hsDraw=function(sky,WM){_h(sky,WM);kzLiftDraw(WM);};}
