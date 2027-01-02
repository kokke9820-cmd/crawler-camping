'use strict';
/* ==== 足回りごとの動きの強化（作者の指示 2027-01-01「各足回りごとのアニメーションをより強化したい」） ====
   ・全部：加速で沈む・ブレーキで前がつんのめる・曲がると傾く・段差や着地で沈んで戻る。ばね1つの計算なので軽い。傾く向きと強さは足回りで変える（GAK）
   ・履帯：転輪が1つずつ跳ね、上側の履板がたるんで波打つ。その場で回ると土を横へ押す
   ・タイヤ・二輪：車輪が1本ずつ跳ねる。急な発進で空転し、急ブレーキですべる。車輪の後ろへ土をはね上げる
   ・多脚：脚を少しずつずらして運び、すばやく上げて踏み下ろす。着いた足ごとに土ぼこりと足音、車体が少し沈む
   ・二脚：かかとから着いてつま先で蹴る。腰を寄せてひねる。走ると前へ傾く（足の形は js/vehicle-late.js の drawBiped）
   ・相手の車両も同じ（RCX.opp から。足回りの場所は、組み立てたときに gaInfo で控える）
   見た目だけで、速さ・命中・倒れやすさは変えない。土ぼこりは js/gun-fx.js の粒を使うので、毎コマの計算は増えない。数字は全部仮 */
// a 加速で前が上がる角度（加速 1G あたりの度）・c 曲がるときの傾き（同じ。正＝外へ）・m いちばん大きい角度（度）・w ばねの速さ・z おさまりやすさ・n 速さで前へ傾く角度（度）
const GAK={track:{a:3.6,c:2,m:3.2,w:6.5,z:.24},tire:{a:4.2,c:4,m:4,w:8,z:.26},two:{a:6.5,c:0,m:6,w:8,z:.34},leg:{a:1.6,c:-1.6,m:2.2,w:6,z:.38},bip:{a:-4,c:-3.5,m:5,w:5.5,z:.42,n:4},wleg:{a:3,c:-3,m:3.5,w:6.5,z:.32}};
const gaNew=()=>({p:0,r:0,y:0,vp:0,vr:0,vy:0,v:0,a:0,om:0,s:0,sv:0,e:{},ph:null,t:null});
let GAS=gaNew();
const gaKind=()=>legMode()?(wlOn()?'wleg':bipT()?(bipWalk()?'bip':'track'):'leg'):tireMode()?(cyKind()==='two'?'two':mvTri()?'track':'tire'):'track';
// 今の車両の足回りの場所と大きさ。T＝地面に触れる所 [x,z,幅,半径,後ろか]、F＝足 [x,z,踏み出しのずれ]
gaInfo=()=>{try{const k=gaKind(),I={k,L,W,f:FRONT,T:[],F:[],n:0,wt:STATS.weight||10,tr:bodyTrav(),sk:suspK()};
  if(legMode()){const G=legGeom(),P=lwFeet(),b=bipT();G.pts.forEach((q,i)=>I.F.push([P[i][0],P[i][1],gaPh(G,q)]));I.n=I.F.length||1;I.st=b?.3*(G.len[0]+G.len[1]+(G.lm||0)):22*Math.PI/180*Math.max(1,G.reach+W*.25);I.du=b?.6:.5;
    I.S=clamp(.46*Math.pow(I.wt/I.n,.42)*(b?.9:1),.45,2.3);if(k==='wleg'||k==='track')for(const p of P)I.T.push([p[0],p[1],.5*I.S+.2,.5*I.S,1]);}
  else if(tireMode()){const P=tirePts(),X=P.map(q=>q.x*FRONT),lo=Math.min(...X),hi=Math.max(...X);P.forEach((q,i)=>I.T.push([q.x,q.zc,q.w,q.R,hi-lo<.5||X[i]<(lo+hi)/2+.05?1:0]));}
  else for(const R of TK.rows)for(const U of R.units){const a=Math.min(U.idl.x,U.wheels[0].x),b=Math.max(U.spr.x,U.wheels[U.wheels.length-1].x),e=FRONT>0?a:b,q=FRONT>0?b:a;I.T.push([e,R.zc,R.tw||CFG.tw,U.rw,1]);I.T.push([q,R.zc,R.tw||CFG.tw,U.rw,0]);}
  return I;}catch(e){return null;}};
let GAI=null,GAIK=null;
const gaMine=()=>{if(GAI&&GAIK===STATS&&GAI.k===gaKind()&&performance.now()-GAI.t<2000)return GAI;GAIK=STATS;GAI=gaInfo();if(GAI)GAI.t=performance.now();return GAI;};
// 地面：土ぼこりの多さと色。0 道・1 固い地面・2 岩・3 砂・4 泥
const GAD=[.22,.8,.45,1.35,.5];
function gaGnd(x,z){const i=surfAt(x,z),s=SURF[i]||SURF[0];return{d:GAD[mvSurf(i).c]||.6,c:s.col?s.col.map((v,j)=>(v/255*.62+[.8,.64,.44][j]*.38)*(mvSurf(i).c===4?.6:1)):[.8,.64,.44]};}
/* ---- 1コマ ---- S 揺れの持ち物・I 足回りの場所・P {x,y,z,h,v 前への速さ(m/秒),om 曲がる速さ,ph 足の運び,amp 歩いている割合,me} */
function gaStep(S,I,P,dt){const K=GAK[I.k],D=Math.PI/180,v=P.v,kmh=Math.abs(v)/MVW,g=9.8*3/* 世界の速さは時速の3倍で動いている */,e=Math.min(1,dt*9);
  const a0=clamp((v-S.v)/dt,-90,90);S.v=v;S.a+=(a0-S.a)*e;S.om+=(P.om-S.om)*e;S.s=(S.s+Math.min(Math.abs(v),15)*dt)%1e4;
  const M=K.m*D,sf=(x,m)=>m*Math.tanh(x/Math.max(1e-4,m)),lp=Math.min(M,Math.atan(I.tr.dn*1.5/(I.L/2))),lr=Math.min(M,Math.atan(I.tr.dn*1.5/Math.max(.8,I.W/2))),ro=Math.min(1,kmh/22)*(.5+.5*P.gd);
  // 地面のうねり：目に見えない小さなでこぼこを、ばねで受ける
  const q=S.s,hy=(Math.sin(q*.83)+.6*Math.sin(q*1.97+1)+.4*Math.sin(q*3.31))*.02*ro*I.sk,hp=(Math.cos(q*.71+2)+.5*Math.cos(q*1.63))*.0055*ro*I.sk,hr=(Math.sin(q*.57+4)+.5*Math.sin(q*1.41))*.006*ro*I.sk;
  const leg=I.k==='leg'||I.k==='bip',n=leg?.3:1,tp=I.f*sf(S.a/g*K.a*D,lp)-(K.n?I.f*K.n*D*clamp(kmh/70,0,1)*clamp(v,-1,1):0)+hp*n,tr=-I.f*sf(v*S.om/g*K.c*D,lr)+(I.k==='two'?0:hr*n),ty=hy*n-(leg?0:Math.min(.5*I.tr.dn,Math.abs(S.a)/g*.03));
  // 地面が急に持ち上がる・落ちた所から着地する：車体は勢いのまま残って、沈む
  if(S.gy!=null){const vy=clamp((P.y-S.gy)/dt,-40,40);if(S.gv!=null){const j=vy-S.gv;if(Math.abs(j)>.25)S.vy-=clamp(j*.3,-3.2,3.2);}S.gv=vy;}S.gy=P.y;
  for(let t=dt;t>1e-6;t-=.012){const s=Math.min(t,.012),w=K.w*(I.sk>1?.85:I.sk<1?1.25:1),z=2*K.z*w;S.vp+=(w*w*(tp-S.p)-z*S.vp)*s;S.vr+=(w*w*(tr-S.r)-z*S.vr)*s;S.vy+=(w*w*1.5*(ty-S.y)-z*1.3*S.vy)*s;S.p+=S.vp*s;S.r+=S.vr*s;S.y+=S.vy*s;}
  const cl=(k,u,m)=>{if(S[k]>m||S[k]<-m){S[k]=clamp(S[k],-m,m);S[u]*=-.2;}};cl('p','vp',lp*1.5);cl('r','vr',lr*1.5);cl('y','vy',Math.min(.5,I.tr.dn*.75));
  // 空転とすべり（タイヤと履帯）
  {let t=0;if(!leg&&I.k!=='wleg'){const f=S.a*Math.sign(v||1);if(f>6&&kmh<45)t=clamp(f*.16,0,6)*(1-kmh/45);else if(f<-22&&kmh>6)t=-Math.min(Math.abs(v)*.55,9);}S.sv+=(t-S.sv)*Math.min(1,dt*(t?10:6));if(Math.abs(S.sv)<.02)S.sv=0;}
  gaFeet(S,I,P,dt,kmh);if(TN.dstK>0&&(kmh>1.5||Math.abs(S.om)>.12||Math.abs(S.sv)>.4))gaSpray(S,I,P,dt,kmh);}
const gaW=(P,x,z)=>{const c=Math.cos(P.h),s=Math.sin(P.h);return[P.x+c*x-s*z,P.z+s*x+c*z];};
// 足が着いた・離れた
function gaFeet(S,I,P,dt,kmh){if(!(I.k==='leg'||I.k==='bip')||P.ph==null)return;const o=S.ph;S.ph=P.ph;if(o==null||P.amp<.45||P.air)return;const d=P.ph-o;if(d<=0||d>.6)return;const cad=d/dt,n=I.n,b=I.k==='bip',rb=b?P.rb||0:0,du=b&&P.du||I.du;let snd=0;
  for(const f of I.F){const on=Math.floor(P.ph+f[2])>Math.floor(o+f[2]),off=Math.floor(P.ph+f[2]-du)>Math.floor(o+f[2]-du);if(!on&&!off)continue;
    const dir=Math.sign(P.v||1)*I.f*Math.min(1,kmh*.5),[x,z]=gaW(P,f[0]+dir*I.st*(on?.9+(BRK.fr-.9)*rb:-.9-(BRK.bk*.8-.9)*rb),f[1]),wd=wdAt(x,z)>.05,y=groundH(x,z)+(wd?wdAt(x,z):0);
    if(on){const k=I.S/Math.max(1,Math.sqrt(cad));S.vy-=(b?.75:.9/Math.sqrt(n))*k*Math.min(1,I.tr.dn*3);if(!b)S.vr+=Math.sign(f[1])*.07*k/Math.sqrt(n);else S.vp-=I.f*.05*k;snd=Math.max(snd,1);}
    if(!(TN.dstK>0))continue;const G=wd?{d:1,c:[.86,.92,.95]}:gaGnd(x,z),u=gaW({x:0,z:0,h:P.h},-dir,0),bg=b?1.35:1.1,iv=[Math.cos(P.h)*P.v*I.f*.55,Math.sin(P.h)*P.v*I.f*.55];
    GF.at([x,y+.05,z],0,(t,p,gy,VK)=>{const X=GFX.T,rr=X.rr,s=I.S*bg*Math.min(1.5,VK),few=Math.max(.3,1/(1+cad*.3));gy=p[1]-.05;
      if(on){const a0=rr(0,6.28),m=(b?9:6)*few*G.d*TN.dstK+1;X.rep(m,(i,c)=>{const a=a0+i/c*6.283+rr(-.3,.3),h=Math.cos(a),q=Math.sin(a);GFX.add({tl:X.pf(),p:[p[0]+h*.35*s,gy+.08*s,p[2]+q*.35*s],v:[h*rr(1.6,3.6)*s+iv[0],rr(.4,1.5)*s,q*rr(1.6,3.6)*s+iv[1]],t,dr:3,g:wd?3:-.12,s:.24*s*TN.dstR,e:rr(.8,1.5)*s*TN.dstR,l:wd?rr(.4,.8):rr(1,2.1),c:G.c,a:(wd?.75:.72)*Math.min(1,.5+G.d*.5),gy,rv:rr(-.7,.7),fi:.05});});
        X.chunk(t,[p[0],gy+.06,p[2]],[0,1,0],(b?7:4)*few,1,1.5*Math.sqrt(s),4.6*Math.sqrt(s),.018*s,.055*s,{l:rr(.5,.9),c:wd?[.85,.9,.93]:G.c.map(v=>v*.62)});
        if(s>.9)GFX.add({m:2,tl:14,p:[p[0],gy+.05,p[2]],v:[0,1,0],t,s:.35*s,e:2.3*s,l:.28,c:G.c,a:.3*G.d,gp:1.6});}
      else{if(rb>.15&&G.d>.3){/* 走り：蹴った足が、土を後ろへ強くはね飛ばす */const q=rb*(.7+.3*Math.min(1,kmh/60)+.5*(P.kp||0))*Math.min(1.2,G.d);
        X.rep(14*q*TN.dstK+1,()=>{const e=rr(.5,1),z=rr(-.45,.45),w=rr(3,8.5)*Math.sqrt(s)*e;GFX.add({tl:X.pf(),p:[p[0]+rr(-.25,.25)*s,gy+.1*s,p[2]+rr(-.25,.25)*s],v:[(u[0]-u[1]*z)*w+iv[0]*1.6,rr(.7,3.2)*Math.sqrt(s),(u[1]+u[0]*z)*w+iv[1]*1.6]/* 車両の勢いを引きつぐ。そうしないと一瞬で画面の後ろへ流れて見えない */,t,dr:1.6,g:wd?3:.5,s:.3*s*TN.dstR,e:rr(1.1,2.2)*s*TN.dstR,l:wd?rr(.4,.8):rr(1,2),c:G.c,a:.8*Math.min(1,.5+G.d*.5),gy,rv:rr(-.9,.9),fi:.04});});
        X.chunk(t,[p[0],gy+.1,p[2]],X.nrm([u[0],.75,u[1]]),12*q,.45,4,11*Math.sqrt(s),.02*s,.07*s,{l:rr(.6,1.1),c:wd?[.85,.9,.93]:G.c.map(v=>v*.6)});}
       X.chunk(t,[p[0],gy+.08,p[2]],X.nrm([u[0]*.8,.9,u[1]*.8]),(b?6:2)*few*Math.min(1.2,G.d)+.5,.5,2.2,3+Math.min(7,kmh*.12),.015*s,.045*s,{l:rr(.45,.8),c:wd?[.85,.9,.93]:G.c.map(v=>v*.66)});}});}
  if(snd&&P.me)gaSound(I);}
// 踏ん張って止まる足が、前へ押し出す土
let GASK=0;function gaSkid(I,dt,sv){GASK+=dt*40*GFX.q;if(GASK<1)return;const m=Math.min(3,Math.floor(GASK));GASK%=1;const P={x:VEH.x,z:VEH.z,h:VEH.h},G=gaGnd(VEH.x,VEH.z),c=Math.cos(P.h)*I.f*sv,s=Math.sin(P.h)*I.f*sv,v=Math.abs(VEH.v);
  for(const f of I.F){const[x,z]=gaW(P,f[0]+I.f*sv*I.st*.9,f[1]),y=groundH(x,z);GF.at([x,y+.05,z],0,(t,p,gy,VK)=>{const X=GFX.T,rr=X.rr,w=I.S*1.3*Math.min(1.5,VK);for(let i=0;i<m;i++){const q=rr(-.6,.6),e=rr(2,6);GFX.add({tl:X.pf(),p:[p[0]+rr(-.3,.3)*w,gy+.1*w,p[2]+rr(-.3,.3)*w],v:[c*(e+v*.5)-s*q*e,rr(.8,3),s*(e+v*.5)+c*q*e],t,dr:2,g:.3,s:.3*w*TN.dstR,e:rr(1.2,2.4)*w*TN.dstR,l:rr(.9,1.8),c:G.c,a:.75,gy,rv:rr(-.8,.8),fi:.04});}
    X.chunk(t,[p[0],gy+.1,p[2]],X.nrm([c,.7,s]),3*m,.5,3,9*Math.sqrt(w),.02*w,.06*w,{l:rr(.5,.9),c:G.c.map(v=>v*.6)});});}}
let GAT=0;function gaSound(I){try{const N=SND.N,now=performance.now();if(now-GAT<130||!SND.on||!N||N.ac.state!=='running'||!N.B.step)return;GAT=now;const sf=surfAt(VEH.x,VEH.z);sndHit(N.B.step,N.eng,(mvSurf(sf).c>=3?.3:.45)*(.85+Math.random()*.3)*(I.k==='bip'?1.25:1),clamp(1.15-.05*Math.log2(1+I.wt/10),.6,1.1)*(I.k==='bip'?.85:1)*(.95+Math.random()*.1));}catch(e){}}
// 走っている間の土ぼこりと、はね上げる土
function gaSpray(S,I,P,dt,kmh){const T=I.T;if(!T.length||P.air)return;if(wdAt(P.x,P.z)>.05)return;const tu=I.k==='track'?Math.max(0,Math.abs(S.om)-.12)*I.L*.5:0,sl=Math.abs(S.sv);
  const nr=T.reduce((n,t)=>n+(t[4]?1:0),0)||1,E=GF.eye(),far=Math.hypot(P.x-E[0],P.z-E[2]);if(far>320)return;
  const tot=Math.min(95,10+kmh*1.15+sl*9+tu*12)*TN.dstK*(P.me?1:.6)/* 1秒の数。1台の全部で */,iv=P.v*I.f;/* 世界は時速の3倍で流れるので、土ぼこりも車両の勢いを引きついで、しばらく後ろについて来る形にする */
  for(let i=0;i<T.length;i++){const q=T[i],rear=q[4],k=rear?1:tu>.3?.8:I.k==='tire'?.22:0;if(!k)continue;const r=tot*k/nr;S.e[i]=(S.e[i]||Math.random())+r*dt;if(S.e[i]<1)continue;
    const n=Math.min(4,Math.floor(S.e[i]));S.e[i]-=n;const fw=Math.sign(P.v||1),x0=q[0]-I.f*fw*(rear?q[3]*.55:0),[x,z]=gaW(P,x0,q[1]),G=gaGnd(x,z),c=Math.cos(P.h),s=Math.sin(P.h),bx=-c*I.f*fw,bz=-s*I.f*fw,y=groundH(x,z),side=Math.sign(S.om)*Math.sign(x0||1)*tu;
    GF.at([x,y,z],0,(t,p,gy,VK)=>{const X=GFX.T,rr=X.rr,w=Math.min(1.6,VK)*clamp(.45+q[3]*.75+(I.k==='track'?q[2]*.45:0),.5,2),tr=I.k==='track',up=Math.min(6.5,1.4+kmh*.05+sl*.7),bk=Math.min(13,1+kmh*.11+sl*1.6);gy=p[1];
      for(let j=0;j<n;j++){if(Math.random()>GFX.q*1.15)continue;const zz=rr(-.5,.5)*q[2],px=p[0]-s*zz,pz=p[2]+c*zz,sx=s*side*rr(.4,1.3),sz=-c*side*rr(.4,1.3);
        const q0=rr(.62,.86);if(Math.random()<G.d)GFX.add({tl:X.pf(),p:[px,gy+.12*w,pz],v:[bx*bk*rr(.2,.6)+sx+c*iv*q0,rr(.3,1)*Math.min(3,.6+up*.38),bz*bk*rr(.2,.6)+sz+s*iv*q0],t,dr:1.25,g:-.07,s:(tr?.42:.3)*w*TN.dstR,e:rr(1.3,2.4)*w*TN.dstR*(1+Math.min(.9,kmh/130)),l:rr(1,2.1),c:G.c.map(v=>v*1.06),a:TN.dstA*rr(1.3,2),gy,rv:rr(-.6,.6),fi:.08});
        // 土のかたまり：車輪・履板が後ろへ投げる
        if(Math.random()<(tr?.9:.75)*Math.min(1,.3+G.d*.7)*Math.min(1,.25+kmh/35+sl*.5))X.rep(2/Math.max(.3,GFX.q),()=>GFX.add({k:3,tl:11+(Math.random()<.5?0:1),p:[px,gy+.1+(tr&&Math.random()<.3?q[3]*1.3:0),pz],v:[c*iv*.93+bx*bk*rr(.35,.9)+sx+rr(-.8,.8),up*rr(.35,1),s*iv*.93+bz*bk*rr(.35,.9)+sz+rr(-.8,.8)],t,dr:.25,g:9.8,s:rr(.02,tr?.08:.06)*w,rv:rr(-14,14),l:rr(.45,.95),c:G.c.map(v=>v*rr(.45,.7)),fi:.01}));}});}
}
/* ---- 自分の車両 ---- */
gaTick=()=>{if(!DRIVE.on){LEGST.rb=LEGST.kp=LEGST.sk=LEGST.go=0;LEGST.ft=null;LEGST.du=.6;}if(!DRIVE.on||CBREC||THUMBING||CB.building)return;const S=GAS,now=ANIMT,d=S.t==null?0:now-S.t;S.t=now;if(!(d>1e-4))return;if(d>.6){S.gy=S.gv=null;S.v=VEH.v;return;}
  const I=gaMine();if(!I)return;if(VEH.tip){GAS=gaNew();return;}const dt=Math.min(d,.06);LEGST.run=(LEGST.run||0)+(clamp(Math.abs(VEH.v)/MVW/75,0,1)-(LEGST.run||0))*Math.min(1,dt*3);
  const air=typeof BJ!=='undefined'&&BJ.air||FA.on;
  {const j=air||BJ.w>0,b=I.k==='bip'&&!j,f=x=>Math.min(1,dt*(j?14:x));/* 二脚の走り。跳ぶ間は js/biped-jump.js の姿にまかせる */LEGST.rb+=((b?brGo(VEH.v):0)-LEGST.rb)*f(3);LEGST.kp+=((b?clamp(S.a*Math.sign(VEH.v||1)/45,0,1):0)-LEGST.kp)*f(5);
    const sv=Math.sign(VEH.v||1),av=Math.abs(VEH.v);/* 発進：止まった所から動き出すとき、腰を沈めて溜めてから踏み切る */if(av<.4)LEGST.gw=(LEGST.gw||0)+dt;else{if(LEGST.gw>.15&&b)LEGST.go=.001;LEGST.gw=0;}if(LEGST.go>0&&(LEGST.go+=dt/.55)>=1||!b)LEGST.go=0;
    /* 停止：強く減速する間は、両足を前へ突っ張る */const k=b&&av>2&&S.a*sv<-45?1:0;LEGST.sk=(LEGST.sk||0)+(k-(LEGST.sk||0))*f(k?16:5);if(k&&TN.dstK>0&&gaGnd(VEH.x,VEH.z).d>.2)gaSkid(I,dt,sv);}
  if(AR.on)return;/* 試験場では、自分の車両も相手と同じ形で描く */
  try{gaStep(S,I,{x:VEH.x,y:VEH.y,z:VEH.z,h:VEH.h,v:VEH.v,om:VEH.om||0,ph:I.k==='leg'||I.k==='bip'?LEGST.ph:null,amp:LEGST.amp||0,rb:LEGST.rb,du:LEGST.du,kp:LEGST.kp,me:1,air,gd:gaGnd(VEH.x,VEH.z).d},dt);}catch(e){if(!GAE){GAE=1;console.warn('足回りの動き',e);}}
  gaSl+=S.sv*dt*FRONT*(Math.sign(VEH.v)||1);};
let GAE=0;
{const _r=rcTilt;rcTilt=()=>{const r=_r();return DRIVE.on&&!CBREC&&!VEH.tip?[r[0]+GAS.p,r[1]+GAS.r]:r;};}
{const _b=gaBob;gaBob=t=>CBREC?0:DRIVE.on?(VEH.tip?0:GAS.y):_b(t);}
{const _s=startDrive;startDrive=function(){if(!DRIVE.on){GAS=gaNew();GAI=null;}return _s.apply(this,arguments);};}
{const _v=vehUiReset;vehUiReset=function(){GAS=gaNew();GAI=null;gaSl=0;return _v.apply(this,arguments);};}
/* ---- 相手の車両 ---- 速さは、動いた分から測る（動かす仕組みがいくつもあるため） */
{const _o=RCX.opp;RCX.opp=O=>{const r=_o(O),I=O.ga;if(!I||O.an||O.cr)return r;const S=O._ga||(O._ga=gaNew()),d=S.t==null?0:ANIMT-S.t;
  if(d>1e-4||S.t==null){S.t=ANIMT;const c=Math.cos(O.h),s=Math.sin(O.h);if(S.x!=null&&d<.5&&d>0){const dt=Math.min(d,.06),mx=O.x-S.x,mz=O.z-S.z,v=(mx*c+mz*s)/d*I.f,om=Math.atan2(Math.sin(O.h-S.h),Math.cos(O.h-S.h))/d;
      if(Math.hypot(mx,mz)<12)try{S.mv=(S.mv||0)+(v-(S.mv||0))*Math.min(1,dt*12);gaStep(S,I,{x:O.x,y:O.y,z:O.z,h:O.h,v:S.mv,om:clamp(om,-4,4),ph:O.lg&&(I.k==='leg'||I.k==='bip')?O.ph:null,amp:O.still>.3?0:1,rb:O.rs?O.rb:0,du:O.rs?O.du:0,gd:gaGnd(O.x,O.z).d},dt);}catch(e){if(!GAE){GAE=1;console.warn('足回りの動き',e);}}}
    S.x=O.x;S.z=O.z;S.h=O.h;}
  return[r[0]+S.p,r[1]+S.r,S.y];};}
/* ---- 車輪・履帯の細かい動き ---- O がなければ自分の車両 */
const gaOf=O=>O?O._ga:GAS;
gaJit=(O,x,z,R)=>{const S=gaOf(O);if(!S||CBREC||!O&&!DRIVE.on)return 0;const v=Math.abs(S.v)/MVW;if(v<1)return 0;const q=S.s;return R*.075*Math.min(1,v/26)*Math.pow(.5+.25*Math.sin(q*2.3+x*3.1+z*5)+.25*Math.sin(q*4.1+x*1.7-z*2.3),2);};
{const _t=trkWheelOff;trkWheelOff=function(U,z,tw,kk,prev){const b=_t(U,z,tw,kk,prev&&prev._b||prev),O=kk?GAO:null,S=gaOf(O);if(!GGF||!S||Math.abs(S.v)<.5)return b;const o=prev&&prev._b&&prev._b===b?prev:new Array(b.length);o._b=b;for(let i=0;i<b.length;i++)o[i]=b[i]+gaJit(O,U.wheels[i].x,z,U.wheels[i].r)*1.3;return o;};}
// 履帯の上側：輪と輪の間でたるみ、走ると波打つ。加速すると張り、ゆるめるとたるむ
gaSag=(U,q,z,O)=>{const y=q[1],x=q[0];if(y<U.wheels[0].y+U.wheels[0].r*.9||x<=U.idl.x||x>=U.spr.x||Math.abs(q[3])>.6)return;const S=gaOf(O);if(!S||!O&&!DRIVE.on)return;
  let P=U._sp;if(!P){P=U._sp=[U.idl.x,...U.rollers.map(r=>r.x),U.spr.x].sort((a,b)=>a-b);}let k=0;while(k<P.length-2&&x>P[k+1])k++;const a=P[k],l=P[k+1]-a||1,f=(x-a)/l,v=Math.min(1,Math.abs(S.v)/MVW/28),te=clamp(S.a/40*Math.sign(S.v||1),-1,1),
    A=Math.min(.14,l*.03)*(1-.45*te),B=Math.min(.085,l*.02)*v*(1-.3*te),w=S.s*2.6,e=Math.sin(Math.PI*f),ph=k*1.9+z;
  const d=-A*e+B*(Math.sin(2*Math.PI*f-w*1.3+ph)*.7*e+Math.sin(Math.PI*f)*Math.sin(w*2.1+ph)*.8),sl=(-A*Math.PI*Math.cos(Math.PI*f)+B*(1.4*Math.PI*Math.cos(2*Math.PI*f-w*1.3+ph)*e+.8*Math.PI*Math.cos(Math.PI*f)*Math.sin(w*2.1+ph)))/l;
  q[1]+=d;q[3]+=sl*q[2];const n=Math.hypot(q[2],q[3])||1;q[2]/=n;q[3]/=n;};
let GAO=null;{const _d=cbDraw;cbDraw=function(){GAO=CB.opp;try{return _d.apply(this,arguments);}finally{GAO=null;}};}
/* ---- 脚 ---- 4本以上は、後ろの脚から前の脚へ少しずつ遅らせる（全部がそろって動くと、作り物に見えるため） */
{const _p=gaPh;gaPh=(G,q)=>{const a=_p(G,q);if(G.pts.length<4)return a;if(G._gx==null){const X=G.pts.map(p=>p.x);G._gx=Math.min(...X);G._gw=Math.max(...X)-G._gx||1;}return a+(G.pts.length>=6?.13:.07)*((q.x-G._gx)/G._gw-.5)*FRONT;};}
// 前からの丸い砂ぼこりと、時間で鳴らす足音の代わりをしているか
gaDust=snd=>snd?DRIVE.on&&!AR.on&&gaKind()!=='wleg'&&!VEH.tip:DRIVE.on&&GF.on();
