'use strict';
/* ================= ガルナの講堂：半分崖に埋まった宇宙船の残骸（作者の指示 2026-12-25） =================
   「一番奥に、半分崖に埋まった宇宙船の残骸を再利用した講堂」「膨らんだ横長で見えていて、壊れた腹の部分を改修してとびらにする」
   胴は横に広い、ふくらんだ形（GNZ.SH：真ん中 u・v・標高、奥行き a・幅 b・高さ h の半分）。細い板の継ぎ目と縦の輪の骨。
   前の腹に破れた大きな穴があり、奥まった所を石と鉄板でふさいで、大きな両開きのとびらを付けてある。
   garna-town.js の garaParts から呼ぶ（座標は [u, 街の中心からの高さ, v]） */
const GSC={H:['#9db4be','#96aeb9','#a6bcc5','#8fa8b4','#9ab2bc'],D:'#26313a',RB:'#5d7684',RU:['#a5643e','#8c5236','#b87c4c','#7c5a48'],DR:'#c67a38',FR:'#5a4638',LT:'#ffd890'};
// 胴の面：f＝横の位置（−π/2 が左の端、+π/2 が右の端）、t＝横の軸のまわりの角度（0が街の側の正面、π/2が頂）、o＝面から外へのずれ
// 縦の輪の骨が横に並ぶ、横長の船の胴になる（真ん中から放射に割ると、丸屋根の建物に見えた）
function gnHull(f,t,o,Y){const S=GNZ.SH,p=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e),C=p(Math.max(0,Math.cos(f)),2/2.35),a=S.a*C*p(Math.cos(t),2/2.35),b=S.b*p(Math.sin(f),2/2.35),y=S.h*C*p(Math.sin(t),.9),nx=a/(S.a*S.a),nz=b/(S.b*S.b),ny=y/(S.h*S.h),l=Math.hypot(nx,ny,nz)||1;return[S.u-a-nx/l*o,S.y-Y+y+ny/l*o,S.v+b+nz/l*o];}
// 破れた穴の形（正面から見た [v, 地面からの高さ]）
const GSB=[[-41,-4],[-46,18],[-39,31],[-44,43],[-31,50],[-27,60],[-12,56],[-3,66],[9,58],[20,67],[27,55],[40,51],[38,38],[47,27],[41,12],[45,-4]];
function* gnShip(c,T){const{Y,face,efc,beam,box,cyl,gh,mix,mul}=T,S=GNZ.SH,R=rng(9203),rr=(a,b)=>a+(b-a)*R(),pk=A=>A[Math.floor(R()*A.length)],C=[S.u,S.y-Y,S.v],FY=gh(744,S.v),P=(f,t,o)=>gnHull(f,t,o,Y);
  const NF=78,NT=46,F0=-1.5,F1=1.5,T0=-.8,T1=1.75,fa=i=>F0+(F1-F0)*i/NF,ta=j=>T0+(T1-T0)*j/NT,hole=(v,y,m)=>gnIn(v,y,GSB.map(p=>[p[0]*(1+m/45),p[1]*(1+m/50)])),bd=(f,t)=>{const p=P(f,t,0);return p[1]<gh(p[0],p[2])-9;},cut=(f,t)=>{const p=P(f,t,0);return Math.cos(t)>.3&&hole(p[2]-S.v,p[1]-FY,0);};
  // 継ぎ目の奥の暗い面と、少し浮いた外板。外板は 1〜3枚分をまとめて、大きさをそろえない
  const done=new Uint8Array(NF*NT),ok=(i,j)=>i<NF&&j<NT&&!done[j*NF+i]&&!cut(fa(i+.5),ta(j+.5));
  for(let j=0;j<NT;j++)for(let i=0;i<NF;i++){if(!(i&15))yield;const f=fa(i+.5),t=ta(j+.5);if(bd(f,t)&&bd(fa(i),ta(j+1)))continue;if(!cut(f,t))face([P(fa(i),ta(j),-.55),P(fa(i+1),ta(j),-.55),P(fa(i+1),ta(j+1),-.55),P(fa(i),ta(j+1),-.55)],GSC.D,C);if(!ok(i,j))continue;
    let w=1,h=1;const rib=i%11===3;if(!rib){const mw=2+Math.floor(R()*4),mh=R()<.22?2:1;while(w<mw&&(i+w)%11!==3&&ok(i+w,j))w++;if(mh===2){let g=1;for(let k=0;k<w;k++)if(!ok(i+k,j+1))g=0;if(g)h=2;}}for(let a=0;a<w;a++)for(let b=0;b<h;b++)done[(j+b)*NF+i+a]=1;
    const e=.028,o=rib?1.5:R()<.12?.35:R()<.3?-.12:.05,wear=R(),low=clamp((P(f,t,0)[1]-FY)/70,0,1);let col=rib?GSC.RB:wear<.045?mix(pk(GSC.RU),pk(GSC.H),.35):mul(pk(GSC.H),.96+R()*.07);col=mix(col,'#b08a6a',(1-low)*.35+(t>1.1?.3:0));
    const f0=fa(i)+e*(F1-F0)/NF,f1=fa(i+w)-e*(F1-F0)/NF,t0=ta(j)+(rib?0:e)*(T1-T0)/NT*1.2,t1=ta(j+h)-(rib?0:e)*(T1-T0)/NT*1.2;
    for(let k=0;k<w;k++){const a=f0+(f1-f0)*k/w,b=f0+(f1-f0)*(k+1)/w;for(let q=0;q<h;q++){const y0=t0+(t1-t0)*q/h,y1=t0+(t1-t0)*(q+1)/h;face([P(a,y0,o),P(b,y0,o),P(b,y1,o),P(a,y1,o)],col,C).ek=.07;if(rib)for(const[x,z]of[[a,-1],[b,1]])face([P(x,y0,o),P(x,y1,o),P(x,y1,-.5),P(x,y0,-.5)],mul(col,.7),P((a+b)/2,(y0+y1)/2,0));}}
    // 小さな重ね板・通気の口・窓
    if(!rib&&t<1.3&&w>1&&R()<.42){const m=rr(.2,.45),fm=f0+(f1-f0)*rr(.1,.5),fw=(f1-f0)*m,tm=t0+(t1-t0)*rr(.12,.4),tw=(t1-t0)*rr(.3,.5),k=R(),V=o=>[P(fm,tm,o),P(fm+fw,tm,o),P(fm+fw,tm+tw,o),P(fm,tm+tw,o)],up=V(o+.5),dn=V(o),mm=P(fm+fw/2,tm+tw/2,0);const cc=k<.3?pk(GSC.RU):mul(col,k<.6?1.12:.82);face(up,cc,C);for(let q=0;q<4;q++)face([up[q],up[(q+1)%4],dn[(q+1)%4],dn[q]],mul(cc,.72),mm);if(k>.8)for(let q=0;q<3;q++){const z=tm+tw*(.18+q*.28);face([P(fm+fw*.1,z,o+.55),P(fm+fw*.9,z,o+.55),P(fm+fw*.9,z+tw*.12,o+.55),P(fm+fw*.1,z+tw*.12,o+.55)],GSC.D,C);}}
    else if(!rib&&low<.75&&low>.12&&R()<.3){const n=w*2;for(let k=0;k<n;k++){const a=f0+(f1-f0)*(k+.25)/n,b=f0+(f1-f0)*(k+.7)/n,z=t0+(t1-t0)*.4,z1=t0+(t1-t0)*.68,Q=o=>[P(a,z,o),P(b,z,o),P(b,z1,o),P(a,z1,o)];face(Q(o+.12),GSC.D,C);if(R()<.55)efc(Q(o+.2),GSC.LT,C);}}}
  // 横の太い帯2本（胴のふくらみにそって回る）
  for(const t of[.36,.86])for(let i=0;i<NF;i++){const f=fa(i),g=fa(i+1),w=.016;if(bd(f,t)||cut(f,t)||cut(g,t))continue;yield;face([P(f,t-w,1.1),P(g,t-w,1.1),P(g,t+w,1.1),P(f,t+w,1.1)],GSC.RB,C);for(const s of[-1,1])face([P(f,t+s*w,1.1),P(g,t+s*w,1.1),P(g,t+s*w,-.2),P(f,t+s*w,-.2)],mul(GSC.RB,s>0?1.1:.65),P(f,t,.5));}
  // ---- 破れた腹 ----
  const gHU=v=>y=>{/* 横 v・高さ y での胴の面の u */const C2=Math.pow(Math.max(0,1-Math.pow(clamp(Math.abs(v)/S.b,0,1),2.35)),1/2.35),q=clamp((y+Y-S.y)/(S.h*C2||1),-1,1),t=Math.asin(Math.sign(q)*Math.pow(Math.abs(q),1/.9));return S.u-S.a*C2*Math.pow(Math.cos(t),2/2.35);},E=GSB.map(([v,y])=>[gHU(v)(FY+y),FY+y,S.v+v]),WU=756;
  // めくれた外板と、破れ目の折れた骨
  for(let i=0;i+1<E.length;i++){const a=E[i],b=E[i+1],n=Math.max(1,Math.round(Math.hypot(b[1]-a[1],b[2]-a[2])/4)),cy=FY+28;for(let k=0;k<n;k++){yield;const q=t=>[0,1,2].map(m=>a[m]+(b[m]-a[m])*t),p=q(k/n),r=q((k+1)/n),m=q((k+.5)/n),dz=m[2]-S.v,dy=m[1]-cy,l=Math.hypot(dz,dy)||1,L=rr(2.5,8),bend=rr(1,5),tip=[m[0]-bend,m[1]-dy/l*L*rr(.2,1),m[2]-dz/l*L*rr(.2,1)],o=rr(2,6),cc=mix(pk(GSC.H),pk(GSC.RU),R()*.7),bk=s=>[s[0]-.7,s[1]+(s[1]-cy)/l*o,s[2]+(s[2]-S.v)/l*o];
      const f=[bk(p),bk(r),r,tip,p];face(f,cc,[800,m[1],m[2]]);face(f.map(s=>[s[0]+.5,s[1],s[2]]),mul(cc,.4),[600,m[1],m[2]]);
      if(k%2===0)beam([m[0]+2.5,m[1],m[2]],[WU+1,m[1]+dy/l*3,m[2]+dz/l*3],1.1,1.1,GSC.RB);if(R()<.4)beam([m[0]+.2,m[1]+dy/l*.4,m[2]+dz/l*.4],[m[0]+rr(-1,4),m[1]-dy/l*rr(4,10),m[2]-dz/l*rr(4,10)],.55,.55,pk(GSC.RU));}}
  // 奥の壁：下は石積み、上はありあわせの鉄板を張り合わせてふさぐ
  const DW=26,DH=43,wall=(vv0,v1,y0,y1,u,col)=>{face([[u,FY+y0,S.v+vv0],[u,FY+y0,S.v+v1],[u,FY+y1,S.v+v1],[u,FY+y1,S.v+vv0]],col,[900,FY+y0,S.v+vv0]);};
  wall(-74,74,-6,88,WU+1.2,GSC.D);
  for(let y=0;y<82;){yield;const h=rr(3.4,6);for(let v=-70;v<70;){const w=rr(4,10),a=v,b=Math.min(70,v+w);v=b;if(b>-DW-3&&a<DW+3&&y<DH+4){const parts=a<-DW-3?[a,-DW-3]:b>DW+3?[DW+3,b]:null;if(!parts||parts[1]-parts[0]<.3)continue;const u=WU-rr(0,.6);wall(parts[0]+.12,parts[1]-.12,y+.1,y+h-.1,u,y<13?mul('#cbb798',rr(.84,1.04)):mix(pk(GSC.H),pk(GSC.RU),R()));continue;}const u=WU-rr(0,.8),cc=y<13?mul('#cbb798',rr(.84,1.04)):R()<.45?mul(pk(GSC.RU),rr(.85,1.1)):mix(pk(GSC.H),'#c0a080',R()*.6);wall(a+.12,b-.12,y+.1,y+h-.1,u,cc);}y+=h;}
  for(let v=-64;v<=64;v+=12.8)if(Math.abs(v)>DW+4)beam([WU-1.4,FY-2,S.v+v],[WU-1.4,FY+80,S.v+v],1.2,1.5,GSC.RB);for(const y of[DH+7,DH+18])beam([WU-1.5,FY+y,S.v-66],[WU-1.5,FY+y,S.v+66],1.3,1.6,GSC.RB);
  // とびらの枠：太い鉄と石の門、上はゆるい弓形
  const AR=v=>DH-9+9*Math.sqrt(Math.max(0,1-(v/DW)**2)),gU1=WU-5.5;
  for(const g of[-1,1]){box(WU-2.8,S.v+g*(DW+2.6),0,7,5.2,FY-2,FY+DH-9,'#d9c7a6');for(let k=0;k<5;k++)box(WU-2.9,S.v+g*(DW+2.6),0,7.6,5.7,FY+2+k*7.2,FY+2.9+k*7.2,'#a04634');cyl(WU-9.5,S.v+g*(DW+5),FY-1,FY+7,1.3,1.1,8,'#d9c7a6',true);cyl(WU-9.5,S.v+g*(DW+5),FY+7,FY+8.2,2,2.2,8,'#5a4638','#2a201a');const f=[];for(let i=0;i<8;i++){const a=i/8*6.2832;f.push([WU-9.5+Math.cos(a)*1.5,FY+8.1,S.v+g*(DW+5)+Math.sin(a)*1.5]);}for(let i=0;i<8;i++)efc([f[i],f[(i+1)%8],[WU-9.5,FY+11.4,S.v+g*(DW+5)]],'#ffb050',[WU-9.5,FY+8,S.v+g*(DW+5)]);}
  for(let i=0;i<20;i++){const a=-DW-5+(2*DW+10)*i/20,b=-DW-5+(2*DW+10)*(i+1)/20,y=v=>AR(clamp(v,-DW,DW)),V=(v,d,u)=>[u,FY+y(v)+d,S.v+v],k=i%2?'#d9c7a6':'#cbb692',m=[WU-2,FY+y((a+b)/2)+3,S.v+(a+b)/2];face([V(a,0,gU1),V(b,0,gU1),V(b,6,gU1),V(a,6,gU1)],k,m);face([V(a,6,gU1),V(b,6,gU1),V(b,6,WU+.5),V(a,6,WU+.5)],mul(k,1.08),m);face([V(a,0,gU1),V(b,0,gU1),V(b,0,WU+.5),V(a,0,WU+.5)],mul(k,.6),m);yield;}
  // 両開きのとびら：右を少し開けて、中の明かりが見える
  const leaf=function*(g,op){const ca=Math.cos(op),sa=Math.sin(op),Q=(s,y,o)=>[WU-1.2-o*ca-(DW-s)*sa,FY+y,S.v+g*(s*1-(1-ca)*(s-DW)*1*1)],top=s=>AR(s)-.3,N=8,m=Q(DW/2,20,-6);
    for(let i=0;i<N;i++){const a=DW*i/N,b=DW*(i+1)/N;let y=1.4,j=0;while(y<Math.min(top(a),top(b))){yield;const h=j%3===2?2.2:6.4,y1=j%3===2?y+h:y+h,ya=Math.min(y1,top(a)),yb=Math.min(y1,top(b)),st=j%3===2,o=st?1.1:.5+((i*7+j*3)%4)*.1,cc=st?GSC.FR:mul(mix(GSC.DR,pk(GSC.RU),R()*.5),.9+R()*.18);face([Q(a+(st?0:.12),y+(st?0:.12),o),Q(b-(st?0:.12),y+(st?0:.12),o),Q(b-(st?0:.12),yb-(st?0:.1),o),Q(a+(st?0:.12),ya-(st?0:.1),o)],cc,m);if(st){face([Q(a,yb,o),Q(b,yb,o),Q(b,yb,0),Q(a,yb,0)],mul(cc,1.15),Q(a,y,0));face([Q(a,y,o),Q(b,y,o),Q(b,y,0),Q(a,y,0)],mul(cc,.6),Q(a,y1,0));for(const s of[.3,.7]){const e=a+(b-a)*s;face([Q(e-.35,y+.7,o+.35),Q(e+.35,y+.7,o+.35),Q(e+.35,y+1.4,o+.35),Q(e-.35,y+1.4,o+.35)],'#d8a050',m);}}y=y1;j++;}face([Q(a,1,.35),Q(b,1,.35),Q(b,top(b),.35),Q(a,top(a),.35)],'#3a2c24',m);}
    for(const s of[.5,DW*.5,DW-.7])beam(Q(s,1.2,.9),Q(s,top(s)-.4,.9),1.1,.9,GSC.FR);beam(Q(1,3,1),Q(DW-1,16,1),1,.7,GSC.FR);beam(Q(1,28,1),Q(DW-1,17,1),1,.7,GSC.FR);
    /* 取っ手の大きな輪 */for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832;beam(Q(4+Math.cos(a)*2,16+Math.sin(a)*2,1.9),Q(4+Math.cos(b)*2,16+Math.sin(b)*2,1.9),.5,.5,'#e0b03a');}};
  yield*leaf(-1,0);yield*leaf(1,.2);
  efc([[WU-.2,FY+1.4,S.v-1],[WU-.2,FY+1.4,S.v+DW],[WU-.2,FY+AR(DW*.75),S.v+DW*.75],[WU-.2,FY+AR(0),S.v-1]],'#ffc878',[900,FY+10,S.v]);
  // とびらの前の広い石段（車両の広場の奥。車両は止まる）
  for(let k=0;k<4;k++){const u0=730+k*3.2,hw=44-k*3;box((u0+WU)/2,S.v,0,WU-u0,hw*2,FY-3,FY+.35+k*.35,k%2?'#cdbb9c':'#c2ad8c','#d8c8aa');}
  // 胴を支える斜めの柱と、左右の足場・はしご
  for(const g of[-1,1])for(const[v,y]of[[62,34],[86,40],[112,42]]){yield;const u=gHU(g*v)(FY+y),u2=u-13;beam([u2,gh(u2,S.v+g*v)-1.5,S.v+g*v],[u+1,FY+y,S.v+g*v],2.1,2.1,pk(GSC.RU));box(u2,S.v+g*v,0,5,5,gh(u2,S.v+g*v)-2.5,gh(u2,S.v+g*v)+1.8,'#c2ad8c');}
  for(const g of[-1,1]){const y=FY+31;for(let k=0;k<7;k++){const vv0=g*(54+k*8),v1=g*(62+k*8),a=gHU(vv0)(y),b=gHU(v1)(y),D=4.2;yield;const V=(u,v,h)=>[u,y+h,S.v+v];face([V(a+.6,vv0,0),V(b+.6,v1,0),V(b-D,v1,0),V(a-D,vv0,0)],GZC.WD,[a,y-20,S.v+vv0]);face([V(a+.6,vv0,-.35),V(b+.6,v1,-.35),V(b-D,v1,-.35),V(a-D,vv0,-.35)],mul(GZC.WD,.6),[a,y+20,S.v+vv0]);beam(V(a-D,vv0,-.18),V(b-D,v1,-.18),.35,.5,GSC.FR);beam(V(a-D,vv0,1.2),V(b-D,v1,1.2),.18,.18,GSC.FR);beam(V(a-D,vv0,-.2),V(a-D,vv0,1.3),.2,.2,GSC.FR);beam(V(a-D+.3,vv0,-.2),[gHU(vv0)(y-6)+.6,y-6,S.v+vv0],.5,.5,GSC.FR);}}
  // 頂の折れた柱と、街へ張る五色の旗
  {const t=P(-.45,1.15,0),q=P(.5,1.05,0);for(const[p,h,k]of[[t,34,.12],[q,22,-.2]]){beam([p[0]+1,p[1]-3,p[2]],[p[0]-h*k,p[1]+h,p[2]+h*k*.6],1.6,1.6,GSC.RB);for(let i=1;i<4;i++){const e=i/4.4,z=[p[0]-h*k*e,p[1]+h*e,p[2]+h*k*.6*e];beam([z[0],z[1],z[2]-6+i],[z[0],z[1],z[2]+6-i],.6,.6,GSC.RB);}}
    for(const g of[-1,1]){const a=P(g*.62,.5,.6),s=GNZ.SQ[3],u=s[0]+2,v=s[1]+g*34;gnFlags(T,a,[u,gh(u,v)+23,v],6);const b=P(g*.2,.72,.6);gnFlags(T,b,[u,gh(u,v)+23,v],7);}}
  // 崖から崩れて胴にのった岩
  for(let i=0;i<260;i++){const f=rr(-1.45,1.45),t=rr(-.3,1.7),p=P(f,t,0),y=gh(p[0],p[2]);if(Math.abs(y-p[1])<9&&!(Math.abs(p[2]-S.v)<64&&p[0]<S.u-60)){yield;gnRock(T,p[0],Math.max(y,p[1])-.6,p[2],rr(1.5,5),R,'#a0765a');}}}
