'use strict';
/* ==== 敵の生き物（作者の指示 2026-12-23「半機械生物のカニの造形の敵性生物をゲームに入れます」「新しいハサミパーツになったモデルで、ゲームに実装して」） ====
   形は車両と同じ部品（js/creature-data.js の CRD）。「⚔ 射撃の試験」の相手の仕組み（vehicle.js の CB・cbBuildOpp・cbStep・cbDraw）に乗せ、動きと攻撃だけをここで持つ。
   ・歩き：立つ・低く伏せる・8つの向きの歩きのコマを組み立てのときに記録し、コマの間はなめらかに混ぜて描く。カニなので、相手を向いたまま横にも歩く
   ・腕：毎コマ、姿勢（CRP）の間をなめらかに動かして描く（armDraw）。ハサミの先が車両に届いたときだけ当たる
   ・行動：見る → 威嚇 → 追う → 振り下ろす／挟む／突進 → 間合いを取り直す。前の傷みが進むとハサミで顔を守る
   ・ハサミは左右別々に壊れ、壊れた側では殴れない。脚が両方とも動けば走り、片方が壊れると動けない（車両と同じ cbSpeedMul）
   新しい生き物は CRK に1行、CRD に形を足す。中の座標：x＝前、y＝上、z＝右 */
const CRK={hamagani:{n:'機械の八脚',sm:'ハサミで殴る・横歩き・突進',img:CRI.hamagani,zn:{F:'顔',B:'尻',T:'甲羅',GL:'左の脚',GR:'右の脚'},
  hp:{F:340,L:260,R:260,B:240,T:420,GL:300,GR:300},mm:{F:40,L:32,R:32,B:22,T:46,GL:18,GR:18},gap:{F:20,L:12,R:12,B:8,T:22,GL:8,GR:8},claw:120, // 場所ごとの耐久・装甲（mm）・装甲のすき間（mm。ここなら小さな銃でも通る）・ハサミ1本の耐久
  fy:3.4,hl:4.6,hw:3.9,walk:4,run:17,dash:34,turn:1.7,see:75,reach:13,near:9.5,                        // 脚とみなす高さ・当たる箱の半分・速さ（m/s）・向きを変える速さ・気づく距離・ハサミが届く間合い
  slam:{d:46,p:85},pinch:{d:34,p:120},ram:{d:60,p:70}}};                                               // 攻撃：威力・貫く力（mm）
/* 腕の姿勢（右腕。左は鏡写し）。a 付け根の左右・t 付け根の上下・b ひじの左右・e ひじの上下・w 手首・cp cy cr ハサミの根元・jw 開き。書いていない値は組んだときの角度のまま */
const CRP={rest:{jw:12},
  feed1:{t:-22,b:70,e:-6,cp:10,jw:22},feed2:{t:-36,b:52,e:-14,cp:-22,jw:4},
  threat:{a:4,t:18,b:22,e:46,w:20,cy:58,cp:18,jw:30},
  windS:{a:-6,t:40,b:14,e:72,w:30,cy:70,cp:30,jw:28},hitS:{a:44,t:-8,b:24,e:4,w:0,cy:22,cp:-14,jw:10},
  windP:{a:-22,t:-6,b:6,e:12,w:0,cy:36,cp:0,jw:30},hitP:{a:44,t:-14,b:30,e:0,w:-4,cy:34,cp:-6,jw:0},
  crouch:{a:0,t:-6,b:60,e:20,w:0,cy:80,cp:0,jw:30},ram:{a:48,t:-10,b:28,e:4,w:0,cy:18,cp:-2,jw:24},
  guard:{a:30,t:4,b:64,e:22,w:6,cy:84,cp:6,jw:4},dead:{a:26,t:-46,b:40,e:14,w:-4,cy:46,cp:-6,cr:-50,jw:26},broken:{a:20,t:-52,b:34,e:0,w:4,cy:40,cp:2,cr:-40,jw:30}};
const CRPK=['a','t','b','e','w','cp','cy','cr','jw'];
let CRNOARM=false;
{const _d=drawArms;drawArms=function(VM){if(CRNOARM)return;return _d(VM);};}

/* ---- 組み立てのとき（cbBuildOpp の中。車両の大域の値が、この生き物になっている間）に、歩きのコマと腕を記録する ---- */
function crRec(k,R){const K=CRK[k],pVP=VPm,sTr=travel,sLS=Object.assign({},LEGST),sDr=driving,N=12,sets={walk:[]};if(!VPm)VPm=M4.id();if(!MODEL_ID)MODEL_ID=M4.id();
  const one=(ph,kf,kl,off)=>{travel=0;driving=kf!=null;Object.assign(LEGST,{ph,amp:kf==null?0:1,tr:0,trs:travelS,t:ANIMT,ot:performance.now()/1000,off:off==null?null:off,h:null,dir:1,rk:kf==null?null:[kf,kl],ff:0,gd:{},pv:null});
    const ops=[];CBREC=ops;CRNOARM=true;try{drawVehBody(CB.sky||skyAt(13),ANIMT,false);}finally{CBREC=null;CRNOARM=false;}return ops;};
  try{for(let d=0;d<8;d++){const a=d*Math.PI/4,F=[];for(let q=0;q<N;q++)F.push(one(q/N,Math.cos(a),Math.sin(a)));sets.walk.push(F);}
    sets.idle=[one(0)];sets.low=[one(0,null,null,-Math.max(1,legClear()-.95))];}
  finally{VPm=pVP;travel=sTr;driving=sDr;LEGST.rk=null;Object.assign(LEGST,sLS);}
  const n=sets.idle[0].length,ok=sets.walk.every(F=>F.every(o=>o.length===n))&&sets.low[0].length===n;if(!ok)console.warn('生き物のコマの数が合いません',k);
  if(ok){const B=new Set(GM.bk),I=sets.idle[0].map((o,i)=>B.has(o.m)&&o.m.tri.count?i:-1).filter(i=>i>=0);let M=null;try{M=I.length&&crTrim(I.map(i=>sets.idle[0][i].m));}catch(e){console.warn('見えない面を省けません',e);}
    if(M){const dr=new Set(I.slice(1)),fix=o=>{o[I[0]].m=M;return o.filter((x,i)=>!dr.has(i));};sets.walk=sets.walk.map(F=>F.map(fix));sets.idle=sets.idle.map(fix);sets.low=sets.low.map(fix);GM.bk.forEach(freeMesh);GM.bk=[];GM.crm=M;}}
  // 場所ごとの耐久・装甲とハサミを、生き物の値に置き換える
  for(const z of ZK){const Q=R.zones[z];Q.hp=K.hp[z]*(z==='F'?1:z[0]==='G'?DMX.leg/.8:DMX.side);Q.ar=Q.hp*DMX.ar;Q.mm=K.mm[z];Q.base=K.gap[z];Q.cov=.65;Q.slope=z==='T'||z==='F'?.6:.3;}
  R.comps=[];for(const [key,n_,s] of[['cL','左のハサミ',-1],['cR','右のハサミ',1]])R.comps.push({key,name:n_,kind:'claw',pos:[4.2,3.8,s*3],hp:K.claw,zone:'F'});
  Object.assign(R,{weaps:[],seats:0,maxR:0,FY:K.fy,hl:K.hl,hw:K.hw,spd:K.run});
  const G=legGeom(),SW=22*Math.PI/180*Math.max(1,G.reach+W*.25);
  return{k,K,N,sets,ok,cyF:Math.max(1,4*SW),cyS:Math.max(1,4*Math.min(SW,Math.max(.2,G.reach*.3))),body:sets.idle[0].findIndex(o=>o.m===GM.base),
    y:effClear()+(FY-effClear())*.78,arms:armCfg().P.map(p=>({p,q:armPose(p),M:armMeshes(p),s:p.j<0?-1:1})).filter(o=>o.q)};}
/* 甲羅などのブロックは380個で三角形が約31万ある。外から見えない面（ブロックの裏や中）を、出すときに一度だけ調べて捨てる。
   まわり30方向から、三角形の番号を色にして小さい画面へ描き、写った番号だけを残す（すぐ隣の番号も残して、細い面が欠けないようにする） */
let CRVP=null;
function crTrim(ms){const buf=ms.map(m=>{const A=new Float32Array(m.tri.count*STRIDE);gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.getBufferSubData(gl.ARRAY_BUFFER,0,A);return A;}),nT=buf.map(b=>b.length/STRIDE/3),tot=nT.reduce((a,b)=>a+b,0),Q=1024;
  if(!CRVP){const p=gl.createProgram(),sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o);};
    sh(gl.VERTEX_SHADER,'#version 300 es\nin vec3 aPos;uniform mat3 uR;uniform vec4 uC;uniform int uB;flat out int vI;void main(){vec3 q=uR*(aPos-uC.xyz)/uC.w;gl_Position=vec4(q.xy,q.z*.5,1.);vI=uB+gl_VertexID/3+1;}');
    sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;precision highp int;flat in int vI;out vec4 o;void main(){o=vec4(float(vI&255),float((vI>>8)&255),float((vI>>16)&255),255.)/255.;}');
    gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;CRVP={p,R:gl.getUniformLocation(p,'uR'),C:gl.getUniformLocation(p,'uC'),B:gl.getUniformLocation(p,'uB')};}
  const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const A of buf)for(let i=0;i<A.length;i+=STRIDE)for(let k=0;k<3;k++){const v=A[i+k];if(v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v;}
  const c=[0,1,2].map(k=>(b[k]+b[k+3])/2),r=Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])/2,F0=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),bl=gl.isEnabled(gl.BLEND),dt=gl.isEnabled(gl.DEPTH_TEST),cf=gl.isEnabled(gl.CULL_FACE),cc=gl.getParameter(gl.COLOR_CLEAR_VALUE);
  const fb=gl.createFramebuffer(),rb=[gl.createRenderbuffer(),gl.createRenderbuffer()];gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb[0]);gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,Q,Q);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb[0]);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb[1]);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,Q,Q);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb[1]);
  const seen=new Uint8Array(tot+2),px=new Uint32Array(Q*Q),p8=new Uint8Array(px.buffer),va=gl.createVertexArray();let good=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  if(good){gl.viewport(0,0,Q,Q);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.useProgram(CRVP.p);gl.uniform4f(CRVP.C,c[0],c[1],c[2],r);gl.bindVertexArray(va);gl.enableVertexAttribArray(0);
    const D=[[0,1.5]];for(const [e,n,o] of[[-.28,8,.2],[.12,9,0],[.5,7,.3],[.95,5,.1]])for(let i=0;i<n;i++)D.push([o+i/n*Math.PI*2,e]);
    for(const [y,e] of D){const f=[Math.cos(y)*Math.cos(e),Math.sin(e),Math.sin(y)*Math.cos(e)],x=[-Math.sin(y),0,Math.cos(y)],u=[f[1]*x[2]-f[2]*x[1],f[2]*x[0]-f[0]*x[2],f[0]*x[1]-f[1]*x[0]];
      gl.uniformMatrix3fv(CRVP.R,false,[x[0],u[0],-f[0],x[1],u[1],-f[1],x[2],u[2],-f[2]]);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let at=0;
      ms.forEach((m,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.vertexAttribPointer(0,3,gl.FLOAT,false,STRIDE*4,0);gl.uniform1i(CRVP.B,at);gl.drawArrays(gl.TRIANGLES,0,m.tri.count);at+=nT[i];});
      gl.readPixels(0,0,Q,Q,gl.RGBA,gl.UNSIGNED_BYTE,p8);let l=0;for(let i=0;i<px.length;i++){const v=px[i]&0xffffff;if(v!==l){l=v;if(v<=tot)seen[v]=1;}}}}
  gl.bindVertexArray(null);gl.deleteVertexArray(va);gl.bindFramebuffer(gl.FRAMEBUFFER,F0);gl.deleteFramebuffer(fb);rb.forEach(q=>gl.deleteRenderbuffer(q));gl.viewport(vp[0],vp[1],vp[2],vp[3]);gl.clearColor(cc[0],cc[1],cc[2],cc[3]);
  if(bl)gl.enable(gl.BLEND);if(cf)gl.enable(gl.CULL_FACE);if(!dt)gl.disable(gl.DEPTH_TEST);if(!good)return null;
  const out=new Float32Array(tot*3*STRIDE);let n=0,id=1;for(const A of buf)for(let i=0;i<A.length;i+=STRIDE*3,id++)if(seen[id]||seen[id-1]||seen[id+1]){out.set(A.subarray(i,i+STRIDE*3),n);n+=STRIDE*3;}
  if(n<out.length*.05)return null;const M=mkMesh();gl.bindBuffer(gl.ARRAY_BUFFER,M.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,out.slice(0,n),gl.STATIC_DRAW);M.tri.count=n/STRIDE;M.cut=[tot,n/STRIDE/3];return M;}
// 出したとき：動きの状態を初めに戻す
function crStart(O){Object.assign(O.cr,{st:'watch',t:0,ph:0,amp:0,th:0,low:0,lowT:0,vf:0,vs:0,om:0,px:0,pxT:0,side:Math.random()<.5?1:-1,turnT:2,cd:1.2,dashCd:5,guardCd:4,fd:0,seen:false,hitN:0,last:0,out:null,tip:[],
  P:O.cr.arms.map(()=>null),T:O.cr.arms.map(()=>['rest',4])});crBlend(O);}
const crBroke=(O,s)=>cbBroken(O.dmg,O.comps[s>0?1:0]);
const crLine=(V,D)=>`ハサミ：左 ${cbBroken(D,V.comps[0])?'壊れた':'動く'}・右 ${cbBroken(D,V.comps[1])?'壊れた':'動く'}`;

/* ---- 姿勢を混ぜる ---- */
function crBlend(O){const C=O.cr,S=C.sets;if(!C.ok){O.ops=S.idle[0];return;}
  const L_=[],A=C.amp,lw=C.low,add=(F,w)=>{if(w>.004)L_.push([F,w]);};add(S.low[0],lw);add(S.idle[0],(1-lw)*(1-A));
  if(A*(1-lw)>.004){const d=((C.th/(Math.PI/4))%8+8)%8,d0=Math.floor(d)%8,u=d-Math.floor(d),q=((C.ph%1)+1)%1*C.N,q0=Math.floor(q)%C.N,v=q-Math.floor(q),w=A*(1-lw);
    for(const [D_,a] of[[d0,1-u],[(d0+1)%8,u]])for(const [Q,b] of[[q0,1-v],[(q0+1)%C.N,v]])add(S.walk[D_][Q],w*a*b);}
  let t=0;for(const l of L_)t+=l[1];
  if(!C.out)C.out=S.idle[0].map(o=>Object.assign({},o,{M:new Float32Array(16)}));
  for(let i=0;i<C.out.length;i++){const M=C.out[i].M;M.fill(0);for(const [F,w] of L_){const m=F[i].M||MODEL_ID,k=w/t;for(let j=0;j<16;j++)M[j]+=m[j]*k;}}
  O.ops=C.out;}
/* ---- 腕を描く（cbDraw から） ---- */
function crArms(O,OM){const C=O.cr,B=C.out&&C.body>=0?C.out[C.body].M:MODEL_ID,VM=M4.mul(OM,B),dead=C.st==='dead';
  C.arms.forEach((o,n)=>{const X=C.P[n];if(!X)return;const p=Object.assign({},o.p,X);
    C.tip[n]=armDraw(VM,p,o.q,o.M,C.y,dead?0:ANIMT,X.jw);});}
// 殴っている間だけ：ハサミの先の世界での場所を、描かずに求める
function crTips(O){const r=CBREC;CBREC=[];try{crArms(O,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-O.h),M4.mul(M4.rz((O.pt||0)+O.cr.px),M4.rx(O.rl||0)))));}finally{CBREC=r;}}
// 腕の姿勢を、めざす姿勢へ寄せる（C.T[n]＝[姿勢の名前, 速さ]）
function crPose(O,dt){const C=O.cr;C.arms.forEach((o,n)=>{const [k0,sp]=C.T[n],k=C.st!=='dead'&&crBroke(O,o.s)?'broken':k0,G=CRP[k],b=o.p;
    const base=q=>q==='jw'?12:b[q],P=C.P[n]||(C.P[n]=Object.fromEntries(CRPK.map(q=>[q,base(q)]))),e=1-Math.exp(-dt*sp);
    for(const q of CRPK){let v=G[q]==null?base(q):G[q];if(q==='jw'&&(k==='threat'||k==='rest'))v+=k==='threat'?14*Math.sin(ANIMT*9+n*2):8*Math.sin(ANIMT*1.3+n*2);P[q]+=(v-P[q])*e;}});}

/* ---- 影：車両の影の絵（js/land.js の ldVehShadow）を、生き物が近いときだけ広げて、一緒に描く ---- */
function crShadow(){const O=CB.opp;if(!O||!O.cr||!DRIVE.on)return null;const l=cbToL(cbMeS(),[O.x,O.y,O.z]),d=Math.hypot(l[0],l[2]);if(d>90)return null;
  return{c:[l[0]/2,FY/2+1+l[1]/2,l[2]/2],q:d/2+9,k:[l[0]*4|0,l[2]*4|0,O.h*20|0,O.cr.ph*12|0,O.cr.st].join('/')};}
function crShadowDraw(sky){const O=CB.opp,OM=M4.mul(worldMatrix(),M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-O.h),M4.mul(M4.rz((O.pt||0)+O.cr.px),M4.rx(O.rl||0)))));useMain(sky.light,false);for(const op of O.ops)if(op.m)drawMesh(op.m,M4.mul(OM,op.M||MODEL_ID),{noLines:1});crArms(O,OM);}

/* ---- 1コマの動き（cbStep から。me＝自分の車両、MD＝その傷み、om＝動ける割合） ---- */
const crSet=(C,st,t)=>{C.st=st;C.t=t;};
const crAll=(C,k,sp)=>C.arms.forEach((o,n)=>{C.T[n]=[k,sp];});
// 自分の車両の箱までの距離（O の中心から）と、いちばん近い点
function crGap(O,me){const l=cbToL(cbMeS(),[O.x,O.y,O.z]),x=clamp(l[0],-me.hl,me.hl),z=clamp(l[2],-me.hw,me.hw),w=cbToW(cbMeS(),[x,0,z]);return{g:Math.hypot(l[0]-x,l[2]-z),w};}
function crSnd(k,v,r,lp){try{const N=SND.N;if(!N)return;const d=Math.hypot(CB.opp.x-VEH.x,CB.opp.z-VEH.z);sndFx(k,N.eng,v*clamp(1.2-d/120,.15,1),r,0,lp);}catch(e){}}
function crStrike(O,me,MD,n,A,name){const C=O.cr;crTips(O);const t=C.tip[n];if(!t)return false;const S=cbMeS(),l=cbToL(S,t),m=1.5;if(Math.abs(l[0])>me.hl+m||Math.abs(l[2])>me.hw+m||l[1]>me.H+1.2)return false;
  const pl=[clamp(l[0],-me.hl,me.hl),clamp(l[1],.3,me.H),clamp(l[2],-me.hw,me.hw)],o=cbToL(S,[O.x,O.y,O.z]),q=[Math.abs(o[0])/me.hl,0,Math.abs(o[2])/me.hw],ax=l[1]>me.H*.92?1:q[0]>q[2]?0:2,dl=[0,0,0];
  if(ax===1)dl[1]=-1;else{const s=Math.sign(o[ax])||1;pl[ax]=s*(ax?me.hw:me.hl);dl[ax]=-s;}
  const b=name==='突進'?dmSum(MD):0;cbResolve({w:{name},W:{k:'claw',d:A.d,p:A.p},mine:false,from:O,to:me},{pl,ax,dl,p:cbToW(S,pl),TS:S});if(name==='突進')dmBack(O,dmSum(MD)-b);/* 突進の返り */C.hitN++;
  VEH.v*=.45;/* 音は js/melee-fx.js */
  const P=cbToW(S,pl);if(!GF.on())for(let i=0;i<7;i++)CB.fx.push({x:P[0]+cbRnd(-.6,.6),y:P[1]+cbRnd(-.4,.6),z:P[2]+cbRnd(-.6,.6),r:.12,gr:.3,col:[1,.8,.4],a:1,life:.3,max:.3,vy:cbRnd(-1,3),add:1});return true;}
function crStep(O,dt,me,MD,om){const C=O.cr,K=C.K;if(dt<=0)return;C.t-=dt;C.cd-=dt;C.dashCd-=dt;C.guardCd-=dt;C.turnT-=dt;
  const {g,w}=crGap(O,me),dx=w[0]-O.x,dz=w[2]-O.z,hdW=Math.atan2(dz,dx),meOut=cbWreck(me,MD),act=CB.back&&!meOut;
  let tf=0,ts=0,hd=hdW,acc=22,tr=K.turn,low=0,px=0;const dead=cbWreck(O,O.dmg);
  if(dead&&C.st!=='dead'){crSet(C,'dead',1e9);crAll(C,'dead',2.2);crSnd('cannon',.8,.55,700);crSnd('hatch',1,.45);}
  if(C.turnT<=0){C.turnT=1.6+Math.random()*2.4;C.side=-C.side;}
  const aimed=Math.abs(cbWrap(hdW-O.h)),mvK=om;
  const hands=C.arms.map((o,n)=>n).filter(n=>!crBroke(O,C.arms[n].s));
  switch(C.st){
    case'dead':low=1;tr=0;px=-.05;acc=30;break;
    // 見る：えさを口へ運ぶしぐさ。ときどき横へ歩く
    case'watch':{const q=(ANIMT*.42)%2;C.arms.forEach((o,n)=>{const u=(q+n)%2;C.T[n]=[u<.55?'feed1':u<1.05?'feed2':'rest',5];});tr=.5;ts=Math.sin(ANIMT*.35)>.45?C.side*K.walk:0;
      if(act&&(g<K.see||O.hurtT>0)){crSet(C,'threat',C.seen?.7:1.9);C.seen=true;crSnd('hatch',.9,.5);}break;}
    // 威嚇：ハサミを広げて体を起こす
    case'threat':crAll(C,'threat',7);px=.13;ts=C.side*K.walk*.4;if(!act)crSet(C,'watch',0);else if(C.t<=0)crSet(C,'chase',0);break;
    // 追う：遠いときは体を斜めにして横へ走り、近づくと正面を向く
    case'chase':{C.arms.forEach((o,n)=>{C.T[n]=[g<24?'threat':'rest',5];});if(!act){crSet(C,'watch',0);break;}
      if(g>38){const off=C.side*(AR.on?.6:1.05)/* 戦闘試験では、もっとまっすぐ近づく */;hd=hdW+off;tf=Math.cos(off)*K.run;ts=-Math.sin(off)*K.run;}
      else{const k=clamp((g-K.near)/5,-1,1);tf=k*K.run*(k>0?.85:.45);ts=C.side*K.run*(g<16?.3:.45);}
      if(!hands.length){tf=g<30?-K.run*.6:0;ts=C.side*K.run*.5;C.arms.forEach((o,n)=>{C.T[n]=['guard',4];});break;}
      if(aimed<.5&&C.cd<=0){if(g<K.reach){C.n=hands.length>1?1-(C.n||0):hands[0];C.kd=Math.random()<.55?'S':'P';C.hit=false;crSet(C,'wind',.42);}
        else if(g>13&&g<30&&C.dashCd<=0&&mvK>.5){C.hits=[];crSet(C,'crouch',.6);crSnd('hatch',.7,.7);}}
      if(C.guardCd<=0&&cbZf(O,O.dmg,'F')<.5&&O.hurtT>0){C.guardCd=9;crSet(C,'guard',1.5);}break;}
    case'wind':crAll(C,'guard',5);C.T[C.n]=['wind'+C.kd,13];px=C.kd==='S'?.1:0;tf=clamp((g-8.5)*2,-6,9);if(C.t<=0){crSet(C,'hit',.26);crSnd('hatch',.5,1.3);}break;
    case'hit':C.T[C.n]=['hit'+C.kd,26];px=C.kd==='S'?-.1:-.03;tf=clamp((g-7.5)*3,0,14);
      if(!C.hit&&C.t<.17&&crStrike(O,me,MD,C.n,C.kd==='S'?K.slam:K.pinch,C.arms[C.n].s>0?'右のハサミ':'左のハサミ'))C.hit=true;
      if(C.t<=0){crSet(C,'rec',.4);C.cd=.5+Math.random()*.9;}break;
    case'rec':tf=g<K.near?-5:0;ts=C.side*5;if(C.t<=0)crSet(C,'chase',0);break;
    // 突進：伏せてから、ハサミを前にそろえて突っこむ
    case'crouch':crAll(C,'crouch',9);low=.45;px=-.03;if(C.t<=0){crSet(C,'dash',.85);C.dh=hdW;crSnd('cannon',.3,.8,500);}break;
    case'dash':crAll(C,'ram',14);low=.12;px=-.06;tf=K.dash;acc=90;tr=.7;for(const n of hands)if(!C.hits.includes(n)&&crStrike(O,me,MD,n,{d:K.ram.d/2,p:K.ram.p},'突進'))C.hits.push(n);
      if(C.hits.length)C.t=Math.min(C.t,.1);if(C.t<=0||g<8.2){C.dashCd=7+Math.random()*4;C.cd=.9;crSet(C,'rec',.7);}break;
    case'guard':crAll(C,'guard',10);low=.2;ts=C.side*K.run*.4;tf=-3;if(C.t<=0||!act)crSet(C,'chase',0);break;}
  O.zones.F.mm=K.mm.F+(C.st==='guard'?45:0);O.hurtT=Math.max(0,(O.hurtT||0)-dt);
  {let s=0;for(const z of ZK)s+=O.dmg.z&&O.dmg.z[z]||0;if(s>C.last+4){O.hurtT=1.2;C.px-=.05;}C.last=s;}
  // 動く
  if(C.st==='dead'){tf=ts=0;}const a=acc*dt;C.vf+=clamp(tf*mvK-C.vf,-a,a);C.vs+=clamp(ts*mvK-C.vs,-a,a);
  const dh=mvK>0?cbWrap(hd-O.h):0,w1=clamp(dh*5,-tr,tr)*mvK;C.om+=clamp(w1-C.om,-8*dt,8*dt);O.h=cbWrap(O.h+C.om*dt);
  const fx=Math.cos(O.h),fz=Math.sin(O.h);O.x+=(fx*C.vf-fz*C.vs)*dt;O.z+=(fz*C.vf+fx*C.vs)*dt;O.v=C.vf;
  if(TC.on&&TC.loc){const L0=TC.loc;O.x=clamp(O.x,L0.x0+8,L0.x0+TC.LEN-8);O.z=clamp(O.z,L0.z0+8,L0.z0+TC.WID-8);}
  {const q=crGap(O,me),mn=me&&me.rams&&rmLive(me,MD).length?4.5:7.2;/* ラムが届く所まで近づける */if(q.g<mn){const dx=O.x-q.w[0],dz=O.z-q.w[2],l=Math.hypot(dx,dz);if(l>.05){O.x+=dx/l*(mn-q.g);O.z+=dz/l*(mn-q.g);}else{O.x-=fx*mn;O.z-=fz*mn;}C.vf=Math.min(C.vf,0);}}
  O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*7);
  {const hl=4.5,hw=5.5,f=groundH(O.x+fx*hl,O.z+fz*hl),b=groundH(O.x-fx*hl,O.z-fz*hl),r=groundH(O.x-fz*hw,O.z+fx*hw),l=groundH(O.x+fz*hw,O.z-fx*hw),k=Math.min(1,dt*5);O.pt=(O.pt||0)+(Math.atan((f-b)/(2*hl))-(O.pt||0))*k;O.rl=(O.rl||0)+(-Math.atan((r-l)/(2*hw))-(O.rl||0))*k;}
  // 歩きのコマ・姿勢
  const sp=Math.hypot(C.vf,C.vs),tn=Math.abs(C.om)*4,mv=sp+tn;if(sp>.4){const th=Math.atan2(C.vs,C.vf);C.th+=cbWrap(th-C.th)*Math.min(1,dt*9);}
  const kl=Math.abs(Math.sin(C.th));C.ph+=mv*dt/(C.cyF*(1-kl)+C.cyS*kl);C.amp+=((mv>.35?1:0)-C.amp)*Math.min(1,dt*7);
  C.low+=(low-C.low)*Math.min(1,dt*(C.st==='dead'?2.2:7));C.px+=(px-C.px)*Math.min(1,dt*8);
  if(sp>7&&Math.random()<dt*sp*.7){const s=Math.random()<.5?-1:1,q=cbToW({x:O.x,y:O.y,z:O.z,h:O.h},[cbRnd(-5,4),0,s*cbRnd(6,9)]);CB.fx.push({x:q[0],y:groundH(q[0],q[2])+.3,z:q[2],r:.5,gr:1.6,col:[.74,.62,.46],a:.42,life:.9,max:.9,vy:.5});}
  crPose(O,dt);crBlend(O);}
