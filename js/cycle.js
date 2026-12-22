'use strict';
/* ==== 二輪車・トライク（作者の指示 2026-12-21「幅1マスから車体を」「二輪車、トライクも」。設計は「設計_小型車と二輪_案.md」。作者が 1A・2A・3A・4A を選択） ====
   専用の車種ではなく、部品の組み合わせで作る：
   ・車輪の付け方：タイヤ（CFG.tires.P）の m＝'fork'（前フォーク）・'arm'（後ろの腕）。車体の前後のすぐ外（i＝-1 か L）に付き、車輪を両側からはさむ。c＝1 なら幅が偶数の車体の真ん中（マスの境）
   ・またがる席 saddle（1人）・saddle2（2人）：むき出しの運転席
   ・骨組みの車体 CFG.frm＝1：車台の箱の代わりにパイプの骨組み。このときだけエンジンが外から見える（作者が4Aを選択）
   ・小さいエンジン cy1・cy2・cyE
   種類は選ばず、車輪の並びから見分ける（cyKind）。走りの数字は js/drive.js の MVG の two・three。
   起動の組み立てで使うので start.js より前に読む。vehicle-late.js より後の物は、呼ばれたときに使う */
const cyFrame=()=>CFG.frm===1;
// 'two'＝車輪が1列、'three'＝前か後ろの片方だけ1輪、''＝それ以外。前からの車両は、新しい付け方の車輪が付くか幅が1〜2マスのときだけ
let CYK=null;
function cyKind(){if(!tireMode()||tireCfg().t==='tritrk')return'';const P0=CFG.tires;if(CYK&&CYK.P===P0&&CYK.n===(P0.P||[]).length&&CYK.k===L+'x'+W&&CYK.st===STATS)return CYK.v;
  let v='';const T=tirePts();if(T.length>1&&(W<3||T.some(q=>q.mnt))){const sp=A=>Math.max(...A.map(q=>q.zc))-Math.min(...A.map(q=>q.zc)),x0=Math.min(...T.map(q=>q.x)),x1=Math.max(...T.map(q=>q.x)),R=Math.max(...T.map(q=>q.R));
    if(x1-x0>R){const a=T.filter(q=>q.x-x0<R),b=T.filter(q=>x1-q.x<R);if(sp(T)<.3)v='two';else if(a.length+b.length===T.length&&(sp(a)<.3)!==(sp(b)<.3))v='three';}}
  CYK={P:P0,n:(P0.P||[]).length,k:L+'x'+W,st:STATS,v};return v;}
// 車輪の付け方ごとの場所。x は車体の端からの位置（骨組みなら車輪を端に食いこませ、箱の車体なら当たらない所まで離す）
function cyPt(p){const D=p.i>=L?1:p.i<0?-1:p.i+.5>=L/2?1:-1,R=p.d/2,end=L/2+(cyFrame()?R*.62:.25+R+.07),out=p.i>=L?p.i-L:p.i<0?-1-p.i:-1;
  const bd=out>=0&&p.m&&cyBd();return{x:bd?ybPx(bd,p):out>=0?D*(end+out+(p.o||0)):p.i+.5-L/2,zc:p.j+.5+(p.c?.5:0)-W/2,s:1,R,w:p.w,under:false,edge:0,mnt:p.m,D,p};}
const cyOk=p=>!!(p&&p.m)&&p.i>=-1&&p.i<=L&&p.j>=0&&p.j<W;
const cyFork=()=>tireMode()&&tirePts().find(q=>q.mnt==='fork'&&q.D===FRONT);
const cyHead=q=>{const d=q.D===FRONT&&cyBd();return d?[FRONT*(L/2-d.hb),FY+.5]:cyHead0(q);};
const cyHead0=q=>[q.x-q.D*q.R*.75,FY+(cyFrame()?.5:.3)];           // フォークの付け根（回る軸）の x と高さ
// 車体の底の高さ
let CYLO=0; // 1＝走りの計算の間（車体の形で高くなった分を数えない）
const cyClr=q=>cyBd()&&!CYLO?cyBd().fy0-.35+(q.R-YBR)*.7:cyFrame()?q.R*.72:q.R*.95;

/* ---- 車輪の付け根を描く（drawTires から。S＝ハンドルの切れ角も入れた行列） ---- */
let CYST=0;
const cySteer=()=>DRIVE.on&&!CBREC?clamp((VEH.om||0)*1.1,-.55,.55)*(VEH.v<-.2?-1:1)*(cyBd()||cyMixed()?.5:1):0;
function cyMat(VM,q){if(q.mnt!=='fork')return VM;const a=cySteer()*(q.D===FRONT?1:-1);if(Math.abs(a)<1e-4)return VM;const h=cyHead(q)[0];return M4.mul(VM,M4.mul(M4.tr(h,0,q.zc),M4.mul(M4.ry(-a),M4.tr(-h,0,-q.zc))));}
function cyMount(VM,S,U,q,Y){const {x,zc:z,R,w,D}=q,g=w/2+.06+R*.05,t=Math.max(.05,R*.12),sl=cySlotOn(),bd=cyBd(),fr0=q.mnt==='fork'&&q.D===FRONT,mx=cyMixed(),own=mx?(fr0?['face','ffen','fork','bar'].some(k=>cyDef(cySrc(k))):!fr0&&q.mnt==='arm'&&!!cyDef(cySrc('arm'))):!!bd;
  // 動かした部品は、区切りごとの行列（js/cycle-move.js）で描く
  let G=S;const S0=S,to=a=>{G=sl&&(fr0||q.mnt==='arm')?cySk(S0,a):S0;return G;},B=(m,a,b,h,v)=>tBeam(G,m,a,b,h,v);
  if(own&&(fr0||q.mnt==='arm')||mx&&fr0)ybMount(bd,VM,S,q,Y);if(own&&!mx)return;to(q.mnt==='fork'?'fork':'arm');const st=k=>!mx||cySrc(k)==='std',fk=q.mnt==='fork'?!fr0||st('fork'):st('arm');
  // 箱の車体：車体の前後の面から、付け根まで張り出す金具
  if(!cyFrame()){const e=D*(L/2+.25);if(q.mnt==='fork'){const [hx,hy]=cyHead(q);for(const s of[-1,1]){tBeam(VM,U.box,[e-D*.1,FY-.1,z+s*.2],[hx,hy-.04,z+s*.05],.09,.09);tBeam(VM,U.iron,[e-D*.1,FY-.45,z+s*.2],[hx,hy-.18,z+s*.05],.07,.07);}}}
  if(fk)B(U.cyl,[x,Y,z-g-.05],[x,Y,z+g+.05],t*1.1);if(fk)for(const s of[-1,1]){B(U.iron,[x,Y,z+s*(g-.03)],[x,Y,z+s*(g+.09)],t*1.9);B(U.rod,[x,Y,z+s*(g+.09)],[x,Y,z+s*(g+.12)],t*1.1);}
  if(q.mnt==='fork'){const [hx,hy]=cyHead(q),ux=(hx-x),uy=hy-Y,P=(k,s,o)=>[x+ux*k+(o||0)*D,Y+uy*k,z+s*g];
    if(fk)for(const s of[-1,1]){B(U.oil,P(0,s),P(.5,s),t*1.5);B(U.rod,P(.42,s),P(1.1,s),t*.95);B(U.iron,P(.47,s),P(.53,s),t*1.9);B(U.iron,P(0,s,.02),P(.12,s,.02),t*1.9);}
    if(fk)for(const k of[.72,1.02])B(U.box,[x+ux*k,Y+uy*k,z-g-.05],[x+ux*k,Y+uy*k,z+g+.05],t*1.9,t*1.1); // 三つまたの板
    B(U.cyl,[hx-ux*.3*0,hy-.22,z],[hx,hy+.1,z],t*1.5);
    // 前照灯：丸い胴・銀の縁・レンズ
    if(!fr0||st('face'))cyFront(to('face'),q,hx,hy,Y);if(sl)for(const a of['fork','bar'])cyForkDet(to(a),q,hx,hy,Y,a);else cyForkDet(S,q,hx,hy,Y);to('bar');
    if(D===FRONT&&st('bar')){// ハンドル：柱・左右へ広がって手前へ下がる棒・握り・計器・鏡
      const dx=cyBarDx(q),B=(m,a,b,h,v)=>{const T=p=>{const u=cyBarT([(p[0]-hx)*D,0,0],dx)[0];return[hx+u*D,p[1],p[2]];};tBeam(G,m,T(a),T(b),h,v);},bx=hx-D*.06,by=hy+.3;for(const s of[-1,1]){B(U.rod,[hx,hy-.01,z+s*.07],[bx,by,z+s*.1],.035);B(U.rod,[bx,by,z+s*.1],[bx-D*.07,by+.05,z+s*.27],.035);B(U.rod,[bx-D*.07,by+.05,z+s*.27],[bx-D*.2,by+.02,z+s*.4],.035);B(U.oil,[bx-D*.17,by+.028,z+s*.375],[bx-D*.27,by,z+s*.47],.05);
        B(U.rod,[bx-D*.1,by+.04,z+s*.3],[bx-D*.06,by-.03,z+s*.43],.016);if(CFG.cyfr!=='cowl'){B(U.rod,[bx-D*.09,by+.05,z+s*.31],[bx-D*.06,by+.22,z+s*.38],.014);}}
      B(U.rod,[bx,by,z-.11],[bx,by,z+.11],.035);B(U.oil,[bx+D*.02,by-.05,z],[bx-D*.04,by+.03,z],.13);B(U.rod,[bx-D*.035,by+.025,z],[bx-D*.045,by+.037,z],.12);}
    // 泥よけ：車輪の上を覆う板
    if((!fr0||st('ffen'))&&(CFG.cyfr!=='plate'||fr0&&!st('face')))cyFender(to('ffen'),U,q,Y,-.5,.75);
    if(sl)for(const a of['fork','bar','face'])cyAccFork(to(a),U,q,Y,hx,hy,g,t,a);else cyAccFork(S,U,q,Y,hx,hy,g,t);}
  else{const px=mx&&bd?ybPv(q)[0]:D*(L/2+(cyFrame()?-.1:.2)),py=mx&&bd?ybPv(q)[1]:effClear()+(cyFrame()?.12:.1);
    if(fk)for(const s of[-1,1]){B(U.iron,[px,py,z+s*g*.8],[x,Y,z+s*g],t*1.5,t*1.9);const tx=px+(x-px)*.25,ty=FY+.12,ax=px+(x-px)*.82,ay=py+(Y-py)*.82+.04,mx=tx+(ax-tx)*.5,my=ty+(ay-ty)*.5;
      B(U.oil,[tx,ty,z+s*g*.95],[mx,my,z+s*g*.97],t*1.3);B(U.rod,[mx,my,z+s*g*.97],[ax,ay,z+s*g],t*.7);B(U.spring,[tx,ty,z+s*g*.95],[ax,ay,z+s*g],t*2);}
    if(fk)B(U.cyl,[px,py,z-g-.04],[px,py,z+g+.04],t*1.9);
    // 鎖と覆い（右側）
    const c=g*.8-.02;if(fk)B(U.oil,[px,py+.06,z+c],[x,Y+R*.16,z+c],.03,.05);if(fk)B(U.oil,[px,py-.05,z+c],[x,Y-R*.16,z+c],.03,.05);if(fk)B(U.iron,[x,Y,z+c-.015],[x,Y,z+c+.015],R*.36);
    if(st('tail'))cyFender(to('tail'),U,q,Y,-.3,1.15);if(fk){if(sl)for(const a of['arm','tail'])cyArmDet(to(a),q,Y,a);else cyArmDet(S,q,Y);}}}
// 車輪の上の泥よけ（角度 a0〜a1。0＝真上、＋＝車体の外側）と支え
const CYF=new Map();
function cyFender(S,U,q,Y,a0,a1){const {R,w,D}=q,kf=q.mnt+[R,w,D,HULL].join();let m=CYF.get(kf);if(!m){if(CYF.size>40)CYF.clear();const P=[],r=R*1.12+.02,h=w/2+.035,n=18,pt=(a,e,z)=>[Math.sin(a)*(r+e)*D,Math.cos(a)*(r+e),z],T2=u=>{const g=Math.min(1,.55+Math.min(u,1-u)*3.2);return[-1,-.94,-.78,-.5,-.18,.18,.5,.78,.94,1].map(v=>[v*h*g,.035-.09*Math.pow(Math.abs(v),2.6)]);};
    for(let k=0;k<n;k++){const u0=k/n,u1=(k+1)/n,a=a0+(a1-a0)*u0,b=a0+(a1-a0)*u1,A=T2(u0),B=T2(u1),c=[0,0,0],f=[];for(let i=0;i<A.length-1;i++){f.push(polyFace([pt(a,A[i][1],A[i][0]),pt(b,B[i][1],B[i][0]),pt(b,B[i+1][1],B[i+1][0]),pt(a,A[i+1][1],A[i+1][0])],HULL,c));}P.push(partOf(f));
      P.push(partOf(A.slice(0,-1).map((_,i)=>polyFace([pt(a,A[i][1]-.008,A[i][0]),pt(b,B[i][1]-.008,B[i][0]),pt(b,B[i+1][1]-.008,B[i+1][0]),pt(a,A[i+1][1]-.008,A[i+1][0])],'#2a2a28',pt((a+b)/2,3,0)))));for(const s of[0,A.length-1])P.push(cyTube(pt(a,A[s][1],A[s][0]),pt(b,B[s][1],B[s][0]),.009,shadeHex(HULL,.8),6));P.push(cyTube(pt(a,.034,0),pt(b,.034,0),.008,shadeHex(HULL,.82),5));}
    for(const u of[0,1]){const a=a0+(a1-a0)*u,A=T2(u);for(let i=0;i<A.length-1;i++)P.push(cyTube(pt(a,A[i][1],A[i][0]),pt(a,A[i+1][1],A[i+1][0]),.009,shadeHex(HULL,.8),6));}
    for(const s of[-1,1])for(const a of[a0*.6,a1*.75])P.push(cyTube(pt(a,-.03,s*(h-.03)),pt(a,-.03,s*(h+.012)),.016,'#c4c8ca',6));
    if(q.mnt==='arm'){const e=pt(a1-.12,.05,0);P.push(boxPart(e[0]-.03,e[1]-.05,-.07,e[0]+.05,e[1]+.05,.07,'#d03a28',{em:1,glow:.25}));}
    m=Object.assign(fillMesh(mkMesh(),P,{}),{P});CYF.set(kf,m);}
  const pc=q.p&&q.p.ac;drawMesh(m,M4.mul(S,M4.tr(q.x,Y,q.zc)),pc?{paint:pv(pc)}:undefined);
  for(const s of[-1,1])for(const a of[a0*.6,a1*.75])tBeam(S,U.rod,[q.x,Y,q.zc+s*(w/2+.05)],[q.x+Math.sin(a)*R*1.1*D,Y+Math.cos(a)*R*1.1,q.zc+s*(w/2+.035)],.018);}

/* ---- 骨組みの車体 ---- */
// p→q の管
function cyTube(p,q,r,col,n){n=n||8;const d=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=norm(Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0]),w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],f=[],at=(o,a)=>[0,1,2].map(i=>o[i]+(u[i]*Math.cos(a)+w[i]*Math.sin(a))*r),m=[0,1,2].map(i=>(p[i]+q[i])/2);
  for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832;f.push(polyFace([at(p,a),at(q,a),at(q,b),at(p,b)],col,m));}for(const o of[p,q])f.push(polyFace([...Array(n).keys()].map(k=>at(o,k/n*6.2832)),col,m));return partOf(f);}
// 骨組みの色：「外壁・車台」で側面を塗ってあればその色
function cyCol(){let c=null;SKIN[0].forEach((v,key)=>{if(v&&v.col){const A=armGeo(0,key);if(A&&A.hull)c=v.col;}});let r=HULL;if(c)withCol(c,()=>{r=HULL;});return r;}
// 横の車輪：上下の腕・ばね・車軸・泥よけ
function cySide(VM,U,q,Y){const {x,zc:z,s,R,w}=q,za=s*Math.max(.2,W/2-.26),zi=z-s*(w/2+.02),t=Math.max(.045,R*.1),cl=effClear(),B=(m,a,b,h,v)=>tBeam(VM,m,a,b,h,v);
  B(U.cyl,[x,Y,zi-s*.1],[x,Y,z+s*(w/2+.03)],t*1.6);B(U.iron,[x,Y,zi-s*.1],[x,Y,zi],R*.5);B(U.iron,[x,Y,z+s*(w/2+.02)],[x,Y,z+s*(w/2+.05)],t*2.2);
  for(const k of[-1,1]){const xa=x+k*.24;B(U.cyl,[xa-.07,cl+.06,za],[xa+.07,cl+.06,za],t*1.5);B(U.cyl,[xa-.07,FY-.06,za],[xa+.07,FY-.06,za],t*1.4);B(U.iron,[xa,cl+.06,za],[x+k*.05,Y-R*.16,zi-s*.05],t);B(U.iron,[xa,FY-.06,za],[x+k*.04,Y+R*.18,zi-s*.05],t*.85);}
  const a=[x,FY+.16,za],b=[x,Y-R*.06,zi-s*.1],m=a.map((v,i)=>v+(b[i]-v)*.5);B(U.iron,[x,FY-.05,za],[x,FY+.2,za],t*1.5);B(U.oil,a,m,t*1.2);B(U.rod,m,b,t*.7);B(U.spring,a,a.map((v,i)=>v+(b[i]-v)*.82),t*1.9);
  if(!GEARC.FA[(q.p||{}).fa])cyFender(VM,U,Object.assign({D:1,mnt:'side'},q,{mnt:'side',D:1}),Y,-.95,.95);}
function cyFrameParts(base,cl){const n0=base.length,r=cyFrameParts0(base,cl);if(cySlotOn()&&cyCan()){const P=base.slice(n0);for(const p of P)p.sl=p.sl||'frame';cyFxParts(P);}return r;}
function cyFrameParts0(base,cl){const hm=(i,j)=>i>=0&&j>=0&&i<L&&j<W&&HMASK[j*L+(FRONT<0?L-1-i:i)]===1,c1=cyCol(),c2=shadeHex(c1,.78),T=(p,q,r,c)=>base.push(cyTube(p,q,r,c||c1)),yT=FY-.05,yB=cl+.05,sad=new Set(),pil=new Set();
  for(const o of items)if((o.lv||0)===0&&/^(saddle|pillion)/.test(o.t))for(const [i,j] of tilesOf(o)){const k=(FRONT<0?L-1-i:i)+','+j;sad.add(k);if(o.t==='pillion')pil.add(k);}
  // 絵からの尾か箱（js/cycle-illust.js）を付けた二輪は、荷のない所のすのこを外して骨組みを見せる
  const open=cyKind()==='two'&&['tail','box'].some(k=>!!CYNP[cySrc(k)]),load=new Set();if(open)for(const o of items)if((o.lv||0)===0)for(const [i,j] of tilesOf(o))load.add((FRONT<0?L-1-i:i)+','+j);
  const M=(tirePts()||[]).filter(q=>q.mnt),bd=cyBd(),dk=(i,j)=>hm(i,j)&&!sad.has(i+','+j)&&!(bd&&ybCell(FRONT<0?L-1-i:i)),fk=bd?[]:M.filter(q=>q.mnt==='fork');
  // 席の下：背骨の太い管・エンジンを抱える左右2本の揺りかご・前後の立ち上がり（エンジンがよく見えるよう、横は空ける）
  for(const k of sad){const [i,j]=k.split(',').map(Number);if(!hm(i,j)||bd&&ybCell(FRONT<0?L-1-i:i))continue;const x0=i-L/2,x1=x0+1,zc=j+.5-W/2,f=!sad.has((i+1)+','+j),r=!sad.has((i-1)+','+j),a=x0+(r?.06:0),b=x1-(f?.16:0);
    T([x0,FY+.19,zc],[x1,FY+.2,zc],.045);for(const s of[-1,1]){const z=zc+s*.19;T([a,yB,z],[b,yB,z],.03);if(f){T([b,yB,z],[x1-.01,FY+.17,zc+s*.06],.032);if(dk(i+1,j)){T([b,yB,z],[x1+.18,yB,zc+s*.25],.03);T([x1-.03,FY+.17,zc+s*.06],[x1+.1,yT,zc+s*.25],.028,c2);}}if(r){T([a,yB,z],[x0+.12,FY+.19,zc+s*.06],.03);const k=dk(i-1,j);T([x0-(k?.1:.02),yT,zc+s*(k?.25:.22)],[x0+.36,FY+.2,zc+s*.08],.028,c2);if(k)T([a,yB,z],[x0-.18,yB,zc+s*.25],.03);}}
    cyFrameDet(base,x0,zc,yB,!pil.has(k));
    for(const x of[a,b])T([x,yB,zc-.19],[x,yB,zc+.19],.028,c2);if(r)T([x0,yT,zc-.25],[x0,yT,zc+.25],.026,c2);else for(const s of[-1,1])T([x0,yB,zc+s*.19],[x0,FY+.19,zc+s*.03],.028,c2);}
  // 前後に続く床のマスごとに、左右2本ずつの上下の管と、つなぎの管
  for(let j=0;j<W;j++){let i=0;while(i<L){if(!dk(i,j)){i++;continue;}let e=i;while(e+1<L&&dk(e+1,j))e++;const x0=i-L/2+.06,x1=e+1-L/2-.06,zc=j+.5-W/2;
      for(const s of[-1,1]){if(dk(i,j+s)&&s>0)continue;const z=zc+s*(dk(i,j+s)?.5:.25);T([x0,yT,z],[x1,yT,z],.035);T([x0+.12,yB,z*1],[x1-.12,yB,z],.03);T([x0,yT,z],[x0+.12,yB,z],.03);T([x1,yT,z],[x1-.12,yB,z],.03);
        for(let x=x0+.5;x<x1-.4;x+=.9)T([x,yT,z],[x+.22,yB,z],.022,c2);}
      for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.max(1,Math.round(e+1-i)))T([x,yT,zc-(dk(i,j-1)?.5:.25)],[x,yT,zc+(dk(i,j+1)?.5:.25)],.028,c2);
      for(const x of[x0+.12,x1-.12])T([x,yB,zc-(dk(i,j-1)?.5:.25)],[x,yB,zc+(dk(i,j+1)?.5:.25)],.028,c2);
      // 席のない所は、すのこの床
      for(let a=i;a<=e;a++)if(!sad.has(a+','+j)&&!(open&&!load.has(a+','+j))){const z0=j-W/2+(hm(a,j-1)?.02:.18),z1=j+1-W/2-(hm(a,j+1)?.02:.18);for(let k=0;k<4;k++){const z=z0+(z1-z0)*(k+.08)/4;base.push(boxPart(a-L/2+.04,FY-.03,z,a+1-L/2-.04,FY,z+(z1-z0)/4*.84,'#5c564a',{top:'#746c5a'}));}}
      i=e+1;}}
  // フォークの付け根までの太い管（上・下・斜めの板）
  for(const q of fk){const D=q.D*(FRONT<0?-1:1),[hx0,hy]=cyHead(q),hx=hx0*(FRONT<0?-1:1),z=q.zc,e=D*(L/2);T([hx,hy+.06,z],[hx,hy-.24,z],.06);for(const s of[-1,1]){T([hx,hy-.02,z],[e-D*.3,sad.size?FY+.2:yT,z+s*.1],.04);T([hx,hy-.2,z],[e-D*.2,yB,z+s*.22],.034);}
    base.push(partOf([polyFace([[hx,hy-.02,z-.02],[hx,hy-.2,z-.02],[hx-D*.2,hy-.16,z-.02]],c2,[hx-D*.07,hy-.12,z]),polyFace([[hx,hy-.02,z+.02],[hx,hy-.2,z+.02],[hx-D*.2,hy-.16,z+.02]],c2,[hx-D*.07,hy-.12,z])]));}
  // スタンド（停まっているとき見える物は cyStand。ここは付け根だけ）
  if(cyKind()==='two'&&!bd)base.push(boxPart(-.06,yB-.06,-.31,.06,yB+.02,-.23,'#3a3a36'));}
// 停まっている二輪のスタンド（車輪を自由に動かしても、車体に付いたまま）
{const _d=drawTires;drawTires=function(VM){_d.apply(this,arguments);cyStand(VM,tireUnit());};}
function cyStand(VM,U){if(cyKind()!=='two'||!CYM.plain&&DRIVE.on&&(speedNow>.1||VEH.tip))return;if(cySlotOn())VM=cySk(VM,'peg');{const k=cySrc('peg');if(cyDef(k)){ybStand(k,VM);return;}}const sh=!!CYFRM[cyBase()],y=sh?FY-.52:effClear(),z=sh?.1:W/2*.55,x=sh?FRONT*(L/2-.5):0;tBeam(VM,U.rod,[x,y+.04,-z],[x-.1*FRONT,.03,-z-.3],.045);tBeam(VM,U.iron,[x-.17*FRONT,.02,-z-.3],[x-.03*FRONT,.02,-z-.3],.1,.03);}

/* ---- またがる席 ---- a＝左右、b＝前から後ろ */
const cyBarsHere=it=>{const q=cyFork();if(!q||!it)return false;const p=g2w(...l2g(it,.5,0));return Math.abs(p[1]-q.zc)<.3&&Math.abs(p[0]-FRONT*L/2)<.3;}; // フォークにハンドルが付く席か
function cySaddle(two){return function(B,P,C,M,Q){const S='#b8bcbe',X='#232426';
  // タンク・席・荷物は cyRideParts（js/cycle-parts.js の形）。ここは箱の車体に置いたときの土台だけ
  if(!cyFrame())Q([[.1,0],[.08,.22],[.96,.27],[.9,0]],.34,.66,shadeHex(HULL,.82));if(!cyFrame()&&two)Q([[1,0],[1,.27],[1.86,.36],[1.8,0]],.34,.66,shadeHex(HULL,.82));
  // フォークのハンドルに手が届かないときは、席にハンドルを付ける
  if(!cyBarsHere(typeof CURIT!=='undefined'?CURIT:null)){M(.5,.1,.04,.5,.62,.1,.05,X);M(.5,.62,.1,.5,.8,.12,.04,S);for(const s of[-1,1]){M(.5,.8,.12,.5+s*.26,.85,.14,.035,S);M(.5+s*.26,.85,.14,.5+s*.4,.82,.28,.035,S);M(.5+s*.38,.825,.26,.5+s*.45,.8,.36,.05,X);}P(.5,.1,.06,.8,.85,14,X);}};}
// またがる席・後ろの席の形：b＝前から後ろ、y＝床から、z＝左右
function cyRideParts(it,out){const base=lvY(it.lv||0),at=o=>v=>{const w=g2w(...l2g(it,.5+v[2],v[0]+o));return[w[0],base+v[1],w[1]];},P=[],K=cyKit(P,at(0)),k=cyOpt('cyst'),two=it.t==='saddle2',back=two||cyPilBehind(it);
  if(it.t==='pillion'){cyPillion(K,k);cyLuggage(K,true);}
  else if((cyBd()||cyMixed())&&cyFrontSad(it)){ybMain(it,at(0),P,back);if(two){const K2=cyKit(P,at(1));cyPillion(K2,k);cyLuggage(K2,true);}}
  else{cyTank(K,cyOpt('cytk'));if(!cyBarsHere(it))cyBarDet(cyKit(P,v=>at(0)([-v[0],v[1],v[2]])));if(cyAc('tbag'))cyTankBag(K,cyOpt('cytk'));cySeat(K,k,back);if(two){const K2=cyKit(P,at(1));cyPillion(K2,k);cyLuggage(K2,true);}else if(!back){cyTailLamp(K,k);cyLuggage(K,false);}}
  for(const p of P){p.item=it.id;out.push(p);}}
const CYSD={saddle:{name:'またがる席（1人）',w:1,d:1,slots:[[.5,.68,.36,'sit']],wt:.08},saddle2:{name:'またがる席（2人）',w:1,d:2,slots:[[.5,.68,.36,'sit'],[.5,1.24,.44,'sit']],wt:.13}};
for(const [k,d] of Object.entries(CYSD))ITEMS[k]={name:d.name,cat:'屋外',tab:'正面操縦席',w:d.w,d:d.d,col:'#4c382c',wt:d.wt,pw:0,cf:0,station:'運転',ride:1,tiers:1,use:{on:true,slots:d.slots},build:cySaddle(k==='saddle2')};
// 車体の色が変わるので、作り置き（furn-detail.js）は使わない。塗るのはタンクと板だけで、革・金具・ゴムは塗らない（p.nt）
for(const k in CYSD)FDOFF.add(k);
{const _b=buildItemParts;buildItemParts=function(it,out){if(!ITEMS[it.t]||!ITEMS[it.t].ride)return _b.apply(this,arguments);const n=out.length,pc=it.pc;let r;it.pc=null;try{r=_b.apply(this,arguments);}finally{if(pc)it.pc=pc;else delete it.pc;}cyRideParts(it,out);{const A=[HULL,shadeHex(HULL,.82)].map(c=>hx(c).join());for(let q=n;q<out.length;q++){const f=out[q].faces&&out[q].faces[0];if(f&&!out[q].cb&&!A.includes([].concat(f.c).join()))out[q].nt=1;}}if(pc)paintApply(out.slice(n),pc);return r;};}
// むき出しの席は、前がよく見える。操縦室が別にあるときは、見える方を使う
{const _c=calcBridgeWin;calcBridgeWin=function(){_c.apply(this,arguments);const o=items.find(o=>ITEMS[o.t]&&ITEMS[o.t].ride&&!ITEMS[o.t].pil);if(!o||items.some(q=>ITEMS[q.t].cockpit)&&VIS.v>=.8)return;const p=l2g(o,.5,.5),q=l2g(o,.5,-.5),fx=Math.round(q[0]-p[0]),side=!fx;if(fx)FRONT=fx;VIS={v:side?.55:1,front:FRONT,why:side?'またがる席が横を向いています':'',side,aid:0};};}

/* ---- 小さいエンジン ---- */
Object.assign(ENGINES,{cy1:{name:'単気筒エンジン',w:1,d:1,hp:45,low:.9,up:1.5,gen:1,fuel:'fuel',use:.003,idle:.0005,tank:.15,wt:.12,price:250,h:.55,kind:'cy',cyl:1,col:'#8a8a84',desc:'二輪とトライク向け。軽くて燃料をほとんど使わない'},
  cy2:{name:'V型2気筒エンジン',w:1,d:1,hp:95,low:1.15,up:1.25,gen:1,fuel:'fuel',use:.006,idle:.0008,tank:.2,wt:.24,price:500,h:.6,kind:'cy',cyl:2,col:'#6a6c70',desc:'二輪とトライク向けの力持ち。坂に強い'},
  cyE:{name:'小型モーター',w:1,d:1,hp:50,low:1.4,up:1.8,gen:-1,fuel:'none',use:0,idle:0,tank:0,wt:.2,price:700,h:.5,kind:'cy',cyl:0,col:'#c87a3a',desc:'燃料が要らない。代わりに電力を1使う'}});
for(const k of['cy1','cy2','cyE'])PAINT['eng_'+k]={name:ENGINES[k].name,col:ENGINES[k].col,v:1,floor:1,track:'eng',eng:k};
function cySkid(P,x,z,F,yb,Y){const S='#b8bcbe',T=(a,b,r,c,n)=>P.push(cyTube([x+a[0]*F,Y(a[1]),z+a[2]],[x+b[0]*F,Y(b[1]),z+b[2]],r,c,n||10));
  if(cyAc('skid')){// エンジンの下の板：底を覆う板と、前の斜めの板、穴、左右の留め金で骨組みへ
    const G='#7e817c',yb2=yb-.035,xf=x+.3*F,xs=x+.42*F,ys=Y(.45),f=[],face=(q4,c,ref)=>f.push(polyFace(q4,c,ref));
    for(const s2 of[-1,1]){face([[x-.3*F,yb2,z+s2*.17],[xf,yb2,z+s2*.17],[xf,yb2+.03,z+s2*.17],[x-.3*F,yb2+.03,z+s2*.17]],G,[x,yb2,z]);}
    face([[x-.3*F,yb2,z-.17],[xf,yb2,z-.17],[xf,yb2,z+.17],[x-.3*F,yb2,z+.17]],shadeHex(G,.8),[x,yb2+1,z]);face([[x-.3*F,yb2+.03,z-.17],[xf,yb2+.03,z-.17],[xf,yb2+.03,z+.17],[x-.3*F,yb2+.03,z+.17]],G,[x,yb2-1,z]);
    face([[xf,yb2,z-.17],[xs,ys,z-.15],[xs,ys,z+.15],[xf,yb2,z+.17]],G,[x,yb2+.2,z]);face([[xf,yb2+.03,z-.17],[xf,yb2+.03,z+.17],[xs-.02*F,ys,z+.15],[xs-.02*F,ys,z-.15]],shadeHex(G,.7),[x+2*F,yb2,z]);
    P.push(partOf(f));for(const u of[.25,.5,.75])for(const zz of[-.07,.07])P.push(boxPart(xf+(xs-xf)*u-.02,yb2+(ys-yb2)*u-.012+.004,z+zz-.025,xf+(xs-xf)*u+.02,yb2+(ys-yb2)*u+.012+.004,z+zz+.025,'#1c1c1a'));
    for(const s2 of[-1,1]){T([.4,.45,s2*.15],[.38,.95,s2*.12],.016,S,6);T([-.28,-.06,s2*.16],[-.3,.3,s2*.16],.016,S,6);}}}
// 形：クランクの丸い箱・冷却のひだの筒・点火の線・排気管と消音器・空気清浄器
// 絵の骨格に今までのエンジンを積むときは、骨格の真ん中へ寄せて大きくする
function cyEngine(e,P1){if(!cySlotOn()||!cyCan())return cyEngine0(e,P1);const Q=[];cyEngine0(e,Q);for(const p of Q)if(!p.ac)p.sl=p.sl||'eng';cyFxParts(Q);P1.push(...Q);}
function cyEngine0(e,P1){if(!(cyBd()&&cyMixed()&&ybCell(e.i)))return cyEngineAt(e,P1);const Q=[],x=e.i+.5-L/2,z=e.j+.5-W/2,x1=FRONT*(L/2-.27),y=effClear();cyEngineAt(e,Q);for(const p of Q)P1.push(p.ac?p:Object.assign(ybTurn(p,v=>[x1+(v[0]-x)*1.22,y+(v[1]-y)*1.04,z+(v[2]-z)*1.18]),p.sl?{sl:p.sl}:{}));}
function cyEngineAt(e,P1){const hr=cyCan()&&ybCell(e.i)&&(cyBd()||cyMixed()),eo=!hr||cyMixed()&&cySrc('eng')==='std',xo=!hr||cyMixed()&&cySrc('exh')==='std';if(!eo&&!xo&&!(cyMixed()&&(cyAc('crash')||cyAc('skid'))))return;const P=eo?P1:[];const d=ENGINES[e.t],fr=cyFrame(),cl=effClear(),yt=fr?FY+(items.some(o=>/^(saddle|pillion)/.test(o.t)&&!(o.lv||0)&&tilesOf(o).some(t=>t[0]===e.i&&t[1]===e.j))?.2:-.04):cl-.01,yb=fr?Math.max(.14,cl-.1):Math.max(.14,yt-d.h),H=yt-yb,x=e.i+.5-L/2,z=e.j+.5-W/2,Y=v=>yb+H*v,F=e.r?-1:1,col=d.col,hi=shadeHex(col,1.15),lo=shadeHex(col,.7),S='#b8bcbe',T=(a,b,r,c,n)=>P.push(cyTube([x+a[0]*F,Y(a[1]),z+a[2]],[x+b[0]*F,Y(b[1]),z+b[2]],r,c,n||10)),D=(a,y,r,w,c)=>T([a,y,-w],[a,y,w],r,c,18),Q=[],K=cyKit(P,v=>[x+v[0]*F,Y(v[1]),z+v[2]]);cyEngDet(K,d,H);if(cyAc('crash')){const i=P1.length;cyCrash(cyKit(P1,K.T));for(let k=i;k<P1.length;k++)P1[k].ac=1;}
  if(!d.cyl){D(0,.45,H*.4,.15,col);D(0,.45,H*.34,.18,lo);D(0,.45,H*.14,.21,S);for(let k=-5;k<=5;k++)T([0,.45,k*.025-.005],[0,.45,k*.025+.005],H*.43,hi,18);P.push(boxPart(x-.34,Y(.2),z-.13,x-.16,Y(.95),z+.13,'#3a4a5a'));T([-.1,.9,.05],[-.24,.95,.05],.018,'#e0a020');T([-.1,.9,-.05],[-.24,.95,-.05],.018,'#c03030');return;}
  D(.04,.3,H*.27,.13,col);D(-.16,.33,H*.2,.12,lo);for(const s of[-1,1]){T([.04,.3,s*.13],[.04,.3,s*.165],H*.21,hi,18);T([.04,.3,s*.165],[.04,.3,s*.18],H*.09,S,14);T([-.16,.33,s*.12],[-.16,.33,s*.15],H*.13,hi,16);}
  for(const a of d.cyl>1?[.42,-.42]:[.12]){const u=[Math.sin(a),Math.cos(a)],p=(t,o)=>[.02+u[0]*t*H,.36+u[1]*t,o||0];for(let k=0;k<7;k++)T(p(.1+k*.055),p(.125+k*.055),.1,k%2?hi:col,14);T(p(.1),p(.48),.075,lo,12);T(p(.47),p(.57),.085,hi,12);T(p(.55),p(.6),.06,S,10);T(p(.5,.06),p(.6,.12),.014,'#b03a2a',6);Q.push(p(.42,.09));}
  if(xo){const i=P1.length;cyExhaust(cyKit(P1,K.T),Q,cyOpt('cyex'));for(let k=i;k<P1.length;k++)P1[k].sl='exh';}
  if(cyAc('skid')){const i=P1.length;cySkid(P1,x,z,F,yb,Y);for(let k=i;k<P1.length;k++)P1[k].ac=1;}
  T([-.1,.72,-.07],[-.1,.72,-.16],.065,S,14);T([-.1,.72,-.16],[-.1,.72,-.175],.045,lo,12);P.push(boxPart(x-.28,yb,z-.1,x+.26,Y(.07),z+.1,'#2a2a28'));}
{const _e=engineFaces;engineFaces=function(out){const E=engList(),A=E.filter(e=>ENGINES[e.t].kind==='cy');if(!A.length)return _e(out);const keep=CFG.engines;CFG.engines=E.filter(e=>!A.includes(e));try{if(CFG.engines.length)_e(out);}finally{CFG.engines=keep;}for(const e of A){const P=[];cyEngine(e,P);for(const p of P)out.push(...p.faces);}};}

/* ---- 走り：傾きと倒れ方（作者が1Aを選択：ふだんは自動で釣り合い、限界を超えると倒れる） ---- */
// 地面ごとの、曲がるときに倒れずにいられる傾き（度）：道・固い地面・岩場・砂・泥
const CYG=[48,43,32,24,17],CYSIDE=[34,32,28,24,20];
{const _l=mobLimits;mobLimits=function(){const q=cyBd()?tirePts().find(t=>t.mnt==='arm'):null,y=FY;let r;try{if(q){CYLO=1;FY=Math.min(y,effClear()+.35);}r=_l();}finally{FY=y;CYLO=0;}if(cyKind()==='two')r.tip=CYSIDE[1];return r;};} // 車体6種類・短い骨格は見た目だけ：高くなった分で、登れる坂を変えない
// 1コマの傾き。side＝横の坂（rad）。返す値＝車体の傾き（曲がる内側へ）
function cyLean(side){const c=mvSurf(surfAt(VEH.x,VEH.z)).c,v=VEH.v*FRONT/MVW/3.6*1.1,a=Math.atan(v*(VEH.om||0)/9.8*TN.cyL),lim=(TN.cyG*CYG[c])*Math.PI/180;VEH.cy={side,a,lim,c};return clamp(a,-lim*1.08,lim*1.08)+side*.12;}
function cyFall(s,why){VEH.tip={s:s||1,ax:'r'};VEH.v=0;mobHurt(s>0?'L':'R',12);toast(`二輪が倒れました（${why}）。「起こす」で起こせます`);}
{const _t=mobTipCheck;mobTipCheck=function(){if(cyKind()!=='two')return _t();const q=VEH.cy,now=performance.now();if(VEH.tip||!DRIVE.on||!q||now<(MOBT.grace||0)){CYOV=0;return;}const D=180/Math.PI,sd=Math.abs(q.side)*D,sl=CYSIDE[q.c];
  if(Math.abs(VEH.pitch)*D>MOB.tire.slope+26){cyFall(1,'前後の坂が急すぎました');return;}if(sd>sl){cyFall(Math.sign(q.side),'横向きの坂が急すぎました');return;}
  const ov=Math.abs(q.a)/q.lim;CYOV=clamp(CYOV+(ov>1?(ov-1)*3+.6:-2)*CYDT,0,1);if(CYOV>=.5){CYOV=0;cyFall(Math.sign(q.a),'この地面では、曲がり方が急すぎました');return;}
  if((ov>.93||sd>sl*.8)&&now-(MOBT.warn||0)>3000){MOBT.warn=now;toast(ov>.93?'すべりそうです。速さを落とすか、曲がるのをゆるめてください':'横向きの坂が急です。倒れる危険があります');}};}
let CYOV=0,CYDT=.016;
{const _d=driveStep;driveStep=function(dt){CYDT=dt;return _d.apply(this,arguments);};}
// 速いまま段差にぶつかると倒れる
{const _s=mobStuck;mobStuck=function(b,spd,dir){_s.apply(this,arguments);if(b.k==='step'&&cyKind()==='two'&&!VEH.tip&&spd>MVW*18)cyFall(VEH.om<0?-1:1,'速いまま段差にぶつかりました');};}

/* ---- 編集：付ける・外す・骨組み ---- */
function cySet(m){const c=tireCfg(),fr=m==='fork',side=fr?FRONT:-FRONT,i=side>0?L:-1;let P=c.P?c.P.map(p=>Object.assign({},p)):tireMode()?tireStdCells():[];const old=P.findIndex(p=>p.m&&p.i===i);
  if(old>=0&&P[old].m===m){P.splice(old,1);CFG.tires={on:true,t:c.t,P,lift:c.lift,hb:c.hb};return`${fr?'前フォーク':'後ろの腕'}を外しました`;}if(old>=0)P.splice(old,1);
  // 同じ側の端に並ぶ、今までのタイヤは外す（1輪に替える）
  const end=p=>!p.m&&(side>0?p.i>=L/2:p.i<L/2)&&Math.abs(p.i+.5-(side>0?L:0))<Math.max(1.6,L*.35);P=P.filter(p=>!end(p));const d=tireSelD()>1.3?.95:tireSelD(),w=+(d*(fr?.2:.26)).toFixed(2),p={i,j:Math.ceil(W/2)-1,d,w,m};if(W%2===0)p.c=1;P.push(p);
  CFG.tires={on:true,t:tireMode()?c.t:'military',P,lift:c.lift,hb:c.hb};CFG.legs=null;return`${fr?'前フォーク':'後ろの腕'}を付けました（もう一度押すと外れます）`;}
function cyFrm(v){if(v==='1')CFG.frm=1;else if(v==='box')CFG.frm='box';else delete CFG.frm;return v==='1'?'車台をパイプの骨組みにしました。エンジンが外から見えます':v==='box'?'車台を箱にしました':'車台をフレームにしました';}
{const _o=EXTTABS['置き場所'];EXTTABS['置き場所']=function(){let h=_o.apply(this,arguments);if(legMode()||!tireMode())return h;const T=tireCfg().P||[],has=m=>T.some(p=>p.m===m),B=(m,ic,n,s)=>`<button class="it${has(m)?' on':''}" data-keep="1" data-cym="${m}"><svg width="46" height="34" viewBox="0 0 46 34" fill="none" stroke="#b8b09a" stroke-width="3" stroke-linecap="round">${ic}</svg>${n}<small>${s}</small></button>`,k=cyKind();
  return SEP('二輪・トライクの車輪')+B('fork','<circle cx="30" cy="23" r="9" stroke="#5a564c" stroke-width="5"/><path d="M30 23L20 5M14 3l9 3M20 11L4 14"/>','前フォーク',has('fork')?'外す':'前の真ん中に1輪')+B('arm','<circle cx="14" cy="22" r="9" stroke="#5a564c" stroke-width="5"/><path d="M14 22L38 18M17 20L32 6M30 4H44"/>','後ろの腕',has('arm')?'外す':'後ろの真ん中に1輪')+(k?`<div style="padding:4px 8px;font-size:13px;line-height:1.5">いまは <b style="color:var(--ac)">${k==='two'?'二輪':'トライク'}</b></div>`:'')+h;};}
{const _o=EXTTABS['形'];EXTTABS['形']=function(){const cur=CFG.frm===1?'1':CFG.frm?'box':'0',B=(v,n,s)=>`<button class="it${cur===v?' on':''}" data-keep="1" data-cyf="${v}"><svg width="46" height="34" viewBox="0 0 46 34">${v==='0'?'<path d="M3 8H43M3 26H43M4 8V26M17 8V26M30 8V26M42 8V26" stroke="#b8b09a" stroke-width="3.4"/><path d="M4 26L17 8M17 8L30 26M30 26L42 8" stroke="#8a846e" stroke-width="2"/>':v==='1'?'<path d="M4 9H42L36 26H10Z M10 26L17 9L24 26L31 9L36 26" fill="none" stroke="#b8b09a" stroke-width="2.6" stroke-linejoin="round"/>':'<path d="M3 10H43V25H3Z" fill="#7a7458" stroke="#222" stroke-width="1.5"/>'}</svg>${n}<small>${s}</small></button>`;return SEP('車台の作り')+B('0','フレームの車台','標準・大きいほど筋交いが増える')+B('1','骨組みの車台','細いパイプ・エンジンが見える')+B('box','箱の車台','板で囲った形')+_o.apply(this,arguments);};}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);const go=(f,b)=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const m=f();changed(true);buildPalette();toast(m);};
  document.querySelectorAll('[data-cym]').forEach(b=>b.onclick=()=>go(()=>cySet(b.dataset.cym)));document.querySelectorAll('[data-cyf]').forEach(b=>b.onclick=()=>go(()=>cyFrm(b.dataset.cyf)));};}
// 車体の長さ・幅を変えたら、前後の端と真ん中に付け直す
{const _r=resizeHull;resizeHull=function(nL,nW,di,dj,f){const P=CFG.tires&&Array.isArray(CFG.tires.P)?CFG.tires.P.filter(p=>p&&p.m):[],S=P.map(p=>[p.i>=L?1:p.i<0?-1:0,p.j===Math.ceil(W/2)-1]),r=_r.apply(this,arguments);P.forEach((p,n)=>{const [e,m]=S[n];if(e>0)p.i=L;else if(e<0)p.i=-1;else p.i=clamp(p.i,0,L-1);if(m){p.j=Math.ceil(W/2)-1;if(W%2===0)p.c=1;else delete p.c;}else p.j=clamp(p.j,0,W-1);});return r;};}

/* ---- 乗る人（作者が3Aを選択：席の数だけ出発し、残りは街で待つ） ---- */
// むき出しの車両：またがる席があり、部屋も操縦室もない
const cySeats=()=>{const r=[];for(const pl of[0,1])for(const o of items){const d=ITEMS[o.t];if(d&&d.ride&&!d.pil===!pl)d.use.slots.forEach((s,n)=>r.push([o,n]));}for(const o of items){const u=ITEMS[o.t]&&ITEMS[o.t].use;if(u&&u.kind==='sit'&&u.on)u.slots.forEach((s,n)=>r.push([o,n]));}return r;};
const cyOpen=()=>items.some(o=>ITEMS[o.t]&&ITEMS[o.t].ride)&&!items.some(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit)&&!LV.some(a=>a.some(v=>v===1));
const cyCity=()=>{const c=cityAt(VEH.x,VEH.z);return c?c.name:'';};
// 待っている人を戻す：同じ街に着いて停まったとき（自由に作る画面では、運転をやめたとき）
function cyBack(){const S=JOBST.stay;if(!S||!S.length||DRIVE.on)return;const at=cyCity(),B=S.filter(q=>BUILDMODE||q.at===''||q.at===at);if(!B.length)return;JOBST.stay=S.filter(q=>!B.includes(q));for(const q of B){const c=Object.assign({},q.c);if(crew.some(x=>x.id===c.id))c.id=crew.reduce((a,x)=>Math.max(a,x.id),-1)+1;crew.push(crewMotion(c,crew.length));}crewSave();saveJobs();rescueCrew();redecideAll();calcStats();renderSide();if(!BUILDMODE)toast(`${B.map(q=>q.c.name).join('・')}が合流しました`);}
function cyLeave(){if(!cyOpen())return;const n=cySeats().length;if(crew.length<=n)return;const at=BUILDMODE?'':cyCity(),o=crew.slice().sort((a,b)=>(b.hero?2:0)+(b.job==='driver'?1:0)-(a.hero?2:0)-(a.job==='driver'?1:0)),out=o.slice(Math.max(1,n));if(!BUILDMODE&&!at)return;
  // 先に「待っている人」へ入れて保存してから、車両の乗組員から外す（途中で画面が閉じても、いなくならないように）
  JOBST.stay=(JOBST.stay||[]).concat(out.map(c=>({at,c:{id:c.id,name:c.name,col:c.col,look:c.look,hero:c.hero||undefined,job:c.job,best:c.best,xp:c.xp,pay:c.pay,owed:c.owed,health:c.health,mood:c.mood}})));saveJobs();for(const c of out){release(c);crew.splice(crew.indexOf(c),1);}crewSave();calcStats();renderSide();toast(BUILDMODE?`席は${n}人分なので、${out.length}人は降りて待っています`:`席は${n}人分です。${out.map(c=>c.name).join('・')}は${at}で待っています（戻ると合流します）`);}
{const _s=startDrive;startDrive=function(){if(!DRIVE.on)cyLeave();const r=_s.apply(this,arguments);if(cyOpen()&&DRIVE.on)cySit();return r;};const _e=stopDrive;stopDrive=function(){const on=DRIVE.on,r=_e.apply(this,arguments);if(on){if(cyOpen())redecideAll();cyBack();}return r;};}
afterLoad(()=>{setInterval(()=>{if(JOBST.stay&&JOBST.stay.length&&!DRIVE.on)try{cyBack();}catch(e){console.error(e);}},1500);});
// 乗組員の画面に、待っている人を出す
{const _r=renderCrewP;renderCrewP=function(){const r=_r.apply(this,arguments),S=JOBST.stay||[],b=document.querySelector('#crewBox h3');if(S.length&&b){const d=document.createElement('div');d.style.cssText='margin:4px 0 8px;font-size:13px;color:var(--dim)';d.textContent='街で待っている人：'+S.map(q=>q.c.name+(q.at?'（'+q.at+'）':'')).join('・');b.after(d);}return r;};}
// 走っている間は、全員が席に座ったまま
function cySit(){const S=cySeats();crew.forEach((c,k)=>{const q=S[k];if(!q)return;const [o,n]=q,u=ITEMS[o.t].use.slots[n],id=o.id+':'+n;if(c.res!==id){release(c);c.res=id;reserved.set(id,c.id);}c.path=[];c.final=null;c.after=null;c.headW=null;[c.px,c.pz]=l2g(o,u[0],u[1]);c.wy=(o.lv||0)*LH;c.py=u[2];c.pose='sit';c.label=k?'乗車中':'運転中';c.timer=.5;const a=l2g(o,.5,.5),b=l2g(o,.5,.4),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;c.face=[(b[0]-a[0])/l,(b[1]-a[1])/l];});}
{const _u=updateCrew;updateCrew=function(dt){if(DRIVE.on&&cyOpen()){cySit();return;}return _u.apply(this,arguments);};}
// 手と足の場所（座る所から見た、横・高さ・前）。js/human-sit.js の hmSeat から呼ぶ
function cyRideAt(cr,s){if(!s||!s.ok)return s;const [id,n]=cr.res.split(':').map(Number),o=items.find(q=>q.id===id);if(!o||!ITEMS[o.t].ride)return s;const mv=cyFxOn()&&cyFrontSad(o)&&!n&&!ITEMS[o.t].pil,sh=[0,0,0],pt=(M,p)=>M?[0,1,2].map(i=>M[i]*p[0]+M[4+i]*p[1]+M[8+i]*p[2]+M[12+i]):p;
  if(mv){const M=cyFxM('seat');if(M){const [x,z]=g2w(cr.px,cr.pz),p=[x+s.ox,FY+cr.wy+s.h0,z+s.oz],q=pt(M,p);for(let i=0;i<3;i++)sh[i]=q[i]-p[i];s=Object.assign({},s,{ox:s.ox+sh[0],h0:s.h0+sh[1],oz:s.oz+sh[2]});}}
  const [x0,z0]=g2w(cr.px,cr.pz),sx=x0+s.ox,sz=z0+s.oz,y0=FY+cr.wy+s.h0,{dx,dz}=s,loc=(x,y,z,m)=>[((x-sx)*dz-(z-sz)*dx)*m,y-y0,(x-sx)*dx+(z-sz)*dz];
  const fr=cyFrame(),fy=fr?effClear()+.13:FY,w=fr?.36:.3,ahead=n||ITEMS[o.t].pil?.28:fr?.23:.3;s.ride={foot:[1,-1].map(()=>[w,fy-y0,ahead])};if(mv){const T=cyFxT('peg'),e=T&&T.o||[0,0,0];for(const f of s.ride.foot){f[1]+=e[1];f[2]+=(e[0]-sh[0])*dx+(e[2]-sh[2])*dz;}}
  if(!n&&!ITEMS[o.t].pil){const q=cyBarsHere(o)?cyFork():null;s.ride.grip=[1,-1].map(m=>{if(q){const D=q.D,[hx,hy]=cyHead(q),a=cySteer(),bb=cyDef(cySrc('bar')),gx=-D*(cyBd()||bb?.34-cyHb():.28),gz=-.42*m*Math.sign(dx||1),c=Math.cos(a),S=Math.sin(a),h=pt(mv?cyFxM('bar'):null,[hx+gx,hy+(bb&&bb.gy||.315),q.zc+gz]),ux=h[0]-hx,uz=h[2]-q.zc;return loc(hx+ux*c-uz*S,h[1],q.zc+ux*S+uz*c,m);}
    const p=g2w(...l2g(o,.5+m*.415,.31)),h=pt(mv?cyFxM('bar'):null,[p[0],FY+cr.wy+.81,p[1]]);return loc(h[0],h[1],h[2],m);});for(const g of s.ride.grip)g[0]=Math.abs(g[0]);{const bb=cyDef(cySrc('bar'));if(q)s.ride.lean=bb&&bb.le||0;}}
  return s;}

/* ---- 見本の車両（車庫の「見本の車両」から。js/vehicle.js の SAMPLEV） ---- */
const CYSMP={moto:{L:2,o:{cywh:'wire',cyex:'up',cyst:'flat'},col:'#8e3b2c',T:[[2,0,.82,.17,'fork'],[-1,0,.78,.22,'arm']],s:['saddle',1],e:['cy1',1]},
  moto2:{L:3,o:{cywh:'cast',cyex:'twin'},col:'#33393d',T:[[3,0,.9,.19,'fork'],[-1,0,.86,.27,'arm']],s:['saddle',2],p:1,e:['cy2',2],f:'cowl'},
  trike:{L:4,o:{cytk:'can'},col:'#8c7a34',T:[[4,0,.95,.22,'fork'],[0,-1,.95,.32],[0,1,.95,.32]],s:['saddle',3],e:['cy2',3],b:[0]},
  trikeR:{L:3,o:{cytk:'tear',cywh:'solid'},col:'#3c6478',T:[[-1,0,.95,.34,'arm'],[2,-1,.86,.25],[2,1,.86,.25]],s:['saddle',1],e:['cyE',1]}};
for(const [k,d] of Object.entries(CYBD))CYSMP['bd_'+k]={L:2,o:{cybd:k},col:d.col,T:[[2,0,1,.25,'fork'],[-1,0,1,.28,'arm']],s:['saddle',1],e:['cy2',1]};
function cySample(k){const S=CYSMP[k];SIZES.C={name:'自由',L:S.L,W:1,base:0};setSize('C',false);svReset();newLevels();items=[];Object.assign(CFG,{frm:1,col:S.col,cabf:null,nose:'none',rear:'flat',railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},
    tires:{on:true,t:'military',P:S.T.map(([i,j,d,w,m])=>m?{i,j,d,w,m}:{i,j,d,w})},engines:[{t:S.e[0],i:S.e[1],j:0,r:0}]});
  const add=(t,i)=>items.push({id:nextId++,t,i,j:0,r:1,lv:0});add(...S.s);if(S.p!=null)add('pillion',S.p);if(S.f)CFG.cyfr=S.f;Object.assign(CFG,S.o||{});for(const i of S.b||[])add('crates',i);rebuildOcc();}
// またがる席は「前後」→「正面操縦席」に並べる
{const _o=EXTTABS['正面操縦席'];EXTTABS['正面操縦席']=function(){return SEP('またがる席（むき出しの運転席）')+['saddle','pillion'].map(k=>itemBtn(k,ITEMS[k])).join('')+ybBtns()+cyAcBtns()+_o.apply(this,arguments);};}
// またがる席は、選んだときに車両の前を向ける
{const _p=pickTool;pickTool=function(k){if(ITEMS[k]&&ITEMS[k].ride&&tool!==k)rotNext=FRONT<0?3:1;return _p.apply(this,arguments);};}

/* ---- 二輪の前の形（作者の指示 2026-12-22「バイクのフロントのデザインを三種追加」）。前フォークに付き、ハンドルと一緒に回る。CFG.cyfr ---- */
const CYFR={scram:'丸目と小さな風よけ',cowl:'風よけのカウル',beak:'くちばしと二つ目',plate:'灯りの覆い（競技車）',...CYFR3},CYFM=new Map();
// 断面（x・下の高さ・上の高さ・半分の幅）をつないだ丸みのある殻。zc＝横のずれ
function cyShell(P,S,col,zc,n,e){n=n||12;zc=zc||0;e=e||.55;const pw=v=>Math.sign(v)*Math.pow(Math.abs(v),e),R=S.map(([x,yb,yt,hw])=>{const yc=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let k=0;k<n;k++){const a=k/n*6.2832;r.push([x,yc+ry*pw(Math.sin(a)),zc+hw*pw(Math.cos(a))]);}return r;}),C=S.map(s=>[s[0],(s[1]+s[2])/2,zc]),f=[];
  for(let i=0;i<R.length-1;i++){const m=[(C[i][0]+C[i+1][0])/2,(C[i][1]+C[i+1][1])/2,zc];for(let k=0;k<n;k++)f.push(polyFace([R[i][k],R[i][(k+1)%n],R[i+1][(k+1)%n],R[i+1][k]],col,m));}
  f.push(polyFace(R[0],col,[C[0][0]+1,C[0][1],zc]));const E=R.length-1;f.push(polyFace(R[E],col,[C[E][0]-1,C[E][1],zc]));P.push(partOf(f));}
const cyGlow=p=>{for(const f of p.faces)f.em=1;p.em=1;return p;};
// 前後に厚みのある板（下の辺 a0・a1、上の辺 b0・b1。どれも [x,y]、幅 ±hw）
function cyPlate(P,a,b,hw,th,col){const L=(p,z,d)=>[p[0]-d,p[1],z],f=[],m=[(a[0]+b[0])/2-th/2,(a[1]+b[1])/2,0],q=[[a,-hw],[a,hw],[b,hw],[b,-hw]];
  f.push(polyFace(q.map(([p,z])=>L(p,z,0)),col,m),polyFace(q.map(([p,z])=>L(p,z,th)),col,m));for(let k=0;k<4;k++){const [p1,z1]=q[k],[p2,z2]=q[(k+1)%4];f.push(polyFace([L(p1,z1,0),L(p2,z2,0),L(p2,z2,th),L(p1,z1,th)],col,m));}P.push(partOf(f));}
function cyFrontParts(k,col,R,wx,wy,g){g=g||.19;const leg=y=>wx*(y/wy),bridge=(y,h)=>{const lx=leg(y);P.push(boxPart(lx-.04,y-h,-g-.035,lx+.045,y,g+.035,'#2a2b2d'));for(const s of[-1,1])P.push(lgCyl('z',lx,y-h/2,s*(g+.035),.022,0,s*.012,8,'#b8bcbe'));};const P=[],X='#1e1f21',X2='#34363a',GL='#86a9b4',S='#b8bcbe',L='#fff2c4',AM='#f0a030',ft=wy+R*1.15+.06,sh=shadeHex(col,.8),hi=shadeHex(col,1.12);
  // 風よけ：左右の帯の板（下・中・上の3段で少し曲がる）。縁は黒い細い管、ねじの頭
  const glass=(pts)=>{const f=[];for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]];for(const s of[-1,1])for(const r of[[a[0]-.3,a[1],0],[a[0]+.3,a[1],0]])f.push(polyFace([[a[0]+.022,a[1],0],[a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]],[b[0]+.022,b[1],0]],GL,r));}P.push(partOf(f));
    for(let i=0;i<pts.length-1;i++)for(const s of[-1,1])P.push(cyTube([pts[i][0],pts[i][1],s*pts[i][2]],[pts[i+1][0],pts[i+1][1],s*pts[i+1][2]],.01,X,5));const t=pts[pts.length-1];P.push(cyTube([t[0],t[1],-t[2]],[t[0]+.022,t[1]+.004,0],.01,X,5),cyTube([t[0]+.022,t[1]+.004,0],[t[0],t[1],t[2]],.01,X,5));
    const b=pts[0];for(const s of[-1,1])P.push(lgCyl('x',b[0]+.004,b[1]+.03,s*b[2]*.75,.012,0,.014,8,S));};
  // 厚みのある両面の板（輪郭 O＝[[x,y,z]…]、外へ d）
  const plate=(O,d,c,ref)=>{const f=[],B=O.map(p=>[p[0]-d,p[1],p[2]]);f.push(polyFace(O,c,ref),polyFace(B.slice().reverse(),c,[2*O[0][0]-ref[0],ref[1],ref[2]]));for(let i=0;i<O.length;i++){const j=(i+1)%O.length;f.push(polyFace([O[i],O[j],B[j],B[i]],c,[O[0][0]-d/2,O.reduce((a,p)=>a+p[1],0)/O.length,0]));}P.push(partOf(f));};
  const quad2=(q,c)=>{const m=q.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4,a[2]+p[2]/4],[0,0,0]),n=polyFace(q,c).n;P.push(partOf([polyFace(q,c,[m[0]-n[0],m[1]-n[1],m[2]-n[2]]),polyFace(q.slice().reverse(),c,[m[0]+n[0],m[1]+n[1],m[2]+n[2]])]));};
  if(k==='cowl'){// スポーツの半分の覆い
    cyShell(P,[[-.08,-.42,.06,.2],[.04,-.43,.13,.235],[.17,-.39,.12,.215],[.28,-.33,.07,.15],[.35,-.28,.03,.07],[.385,-.25,.005,.018]],col,0,16,.75);
    // 内側の黒い裏板と計器2つ・真ん中の表示
    cyShell(P,[[-.095,-.33,.04,.17],[-.082,-.34,.1,.2]],X,0,16,.8);
    for(const s of[-1,1]){P.push(lgCyl('x',-.098,.03,s*.07,.05,-.02,0,16,X2),lgCyl('x',-.1,.03,s*.07,.04,-.004,0,16,'#e8e4d8'),cyTube([-.102,.03,s*.07],[-.102,.06,s*.07+.02],.004,'#c83020',4));}
    P.push(cyGlow(partOf([polyFace([[-.099,-.04,-.03],[-.099,-.04,.03],[-.099,-.01,.03],[-.099,-.01,-.03]],'#7ad0a0',[0,-.03,0])])));
    // 目の灯り：黒い縁の筒が鼻から少し出て、つり目のレンズ
    // つり目の灯り：鼻の斜めの面に沿う黒い縁と、細長いレンズ（外ほど上がる）
    const ey=(t,y)=>{const a=[.335,.105],b=[.378,.025],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return[x,y,z];};
    for(const s of[-1,1]){const E=(t,y,o)=>{const p=ey(t,y);return[p[0]+o*.84,p[1],s*(p[2]+o*.54)];};
      {const c=[[-.08,-.16],[1.08,-.19],[1.08,-.105],[-.08,-.035]],a=c.map(p=>E(p[0],p[1],.012)),b=c.map(p=>E(p[0],p[1],-.07));quad2(a,X);for(let i=0;i<4;i++)quad2([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],X);}
      P.push(cyGlow(partOf([polyFace([E(0,-.135,.02),E(1,-.17,.02),E(1,-.125,.02),E(0,-.06,.02)],L,[.2,-.1,0])])));
      // 横の方向指示器（橙）と鏡
      P.push(cyTube([.12,.02,s*.215],[.17,.02,s*.245],.016,X,6),cyGlow(lgCyl('z',.17,.02,s*.245,.017,0,s*.025,8,AM)));
      P.push(cyTube([.06,.04,s*.15],[.03,.26,s*.31],.012,X,6));cyShell(P,[[.02,.22,.3,.0],[.035,.22,.3,.065],[.045,.23,.29,.0]],X,s*.32,10,.8);
      // 横の黒い切れ込みと継ぎ目の線
      quad2([[.04,-.27,s*.232],[.17,-.23,s*.214],[.155,-.17,s*.218],[.03,-.2,s*.236]],X);P.push(cyTube([.3,-.18,s*.14],[.08,-.35,s*.215],.006,sh,4));}
    // 鼻の下の吸気口
    cyShell(P,[[.2,-.41,-.3,.1],[.32,-.335,-.25,.07]],X,0,12,.8);
    glass([[.215,.085,.165],[.13,.27,.155],[.05,.39,.12]]);}
  else if(k==='beak'){// 冒険用
    cyShell(P,[[-.06,-.24,.13,.13],[.1,-.235,.14,.145],[.2,-.2,.12,.13],[.255,-.15,.07,.1]],sh,0,16,.8);
    cyShell(P,[[.236,-.175,.085,.105],[.272,-.16,.065,.09]],X,0,16,.8); // 黒い面
    for(const s of[-1,1]){{const y=s>0?.015:-.085;P.push(lgCyl('x',.268,y,0,.05,0,.012,16,S),cyGlow(lgCyl('x',.272,y,0,.04,0,.012,16,L)));}
      // 手の覆い：輪の管と前の盾
      if(!cyAc('hguard')){P.push(cyTube([-.13,.35,s*.27],[-.09,.35,s*.36],.012,X,6),cyTube([-.09,.35,s*.36],[-.15,.33,s*.48],.012,X,6),cyTube([-.15,.33,s*.48],[-.24,.31,s*.45],.012,X,6));quad2([[-.1,.29,s*.31],[-.09,.39,s*.34],[-.14,.38,s*.49],[-.16,.29,s*.49]],X);}
      // 風よけの支え
      P.push(cyTube([.17,0,s*.15],[.12,.26,s*.135],.012,S,6));
      // 横の小さい通気の切れ込み
      for(const y of[-.1,-.06])quad2([[.04,y,s*.168],[.14,y+.01,s*.166],[.14,y+.022,s*.166],[.04,y+.012,s*.168]],X);}
    for(const s of[-1,1])P.push(cyGlow(partOf([polyFace([[.276,-.14,s*.045],[.276,-.14,s*.075],[.276,.04,s*.075],[.276,.04,s*.045]],L,[.1,-.05,s*.06])]))); // 両わきの細い灯り
    // くちばし：灯りの下から車輪の前の上まで、幅広く始まって先が少し下がる
    cyShell(P,[[.0,ft-.09,ft+.02,.15],[.2,ft-.07,ft+.0,.14],[wx+R*.45,ft-.07,ft-.025,.1],[wx+R*.82,ft-.11,ft-.085,.03]],col,0,14,.8);
    for(let i=0;i<3;i++){const x=.14+i*.07;quad2([[x,ft+.003-i*.009,-.06],[x+.04,ft-.002-i*.009,-.06],[x+.04,ft-.002-i*.009,.06],[x,ft+.003-i*.009,.06]].map(p=>[p[0],p[1]+.004,p[2]]),X);}
    bridge(ft-.085,.05);
    glass([[.17,.12,.15],[.11,.32,.145],[.06,.5,.125]]);}
  else if(k==='plate'){// 競技用（エンデューロ）：盾の形の覆い・黒い枠に縦に2つの灯り・上のひさし・高い泥よけ・フォークの覆い（数字の印は付けない：作者の指示 2026-12-22）
    const fx=y=>.15-(y+.18)/.44*.09,O=[[-.18,-.09],[-.07,-.17],[.19,-.18],[.26,-.14],[.28,-.08],[.28,.08],[.26,.14],[.19,.18],[-.07,.17],[-.18,.09]].map(([y,z])=>[fx(y),y,z]);
    plate(O,.025,col,[-.2,0,0]);
    // 黒い枠の中に、上下2つの四角い灯り（銀の縁）
    plate([[-.06,-.105],[-.06,.105],[.2,.11],[.2,-.11]].map(([y,z])=>[fx(y)+.02,y,z]),.02,X,[-.2,.07,0]);
    for(const [y0,y1] of[[.095,.185],[-.04,.07]]){plate([[y0-.008,-.088],[y0-.008,.088],[y1+.008,.088],[y1+.008,-.088]].map(([y,z])=>[fx(y)+.028,y,z]),.008,S,[-.2,(y0+y1)/2,0]);
      P.push(cyGlow(partOf([polyFace([[y0,-.078],[y0,.078],[y1,.078],[y1,-.078]].map(([y,z])=>[fx(y)+.034,y,z]),L,[-.2,(y0+y1)/2,0])])));
      for(const z of[-.04,0,.04])P.push(partOf([polyFace([[y0,z-.003],[y0,z+.003],[y1,z+.003],[y1,z-.003]].map(([y,zz])=>[fx(y)+.036,y,zz]),'#d8d0b0',[-.2,(y0+y1)/2,0])]));}
    // 上のひさし（黒い小さな風よけ）と、覆いのふちの継ぎ目
    quad2([[fx(.22)+.02,.22,-.1],[fx(.22)+.02,.22,.1],[fx(.3)-.02,.33,.085],[fx(.3)-.02,.33,-.085]],'#2e3a40');
    for(const s of[-1,1])P.push(cyTube([fx(-.12)+.01,-.12,s*.13],[fx(.15)+.01,.15,s*.155],.006,sh,4));
    // 覆いをフォークにしっかり留める：上下の帯と金具（脚の位置まで）
    for(const y of[.015,-.19]){const lx=leg(y);P.push(boxPart(lx-.03,y-.025,-g-.03,lx+.03,y+.025,g+.03,X2));for(const s of[-1,1])P.push(cyTube([lx+.02,y,s*.12],[fx(y)-.02,y,s*.12],.018,X,6));}
    for(const s of[-1,1]){// フォークの下の覆い（脚に沿う）
      const A=t=>[wx-wx*t,wy-wy*t],a=A(.08),b=A(.44),z0=s*(g+.03),z1=s*(g+.05),e=[[a[0]+.05,a[1]],[b[0]+.045,b[1]],[b[0]-.03,b[1]],[a[0]-.04,a[1]]];quad2(e.map(p=>[p[0],p[1],z1]),X2);for(let i=0;i<4;i++){const p=e[i],r=e[(i+1)%4];quad2([[...p,z1],[...r,z1],[...r,z0],[...p,z0]],X2);}for(const k of[.14,.38]){const c=A(k);P.push(lgCyl('z',c[0],c[1],s*(g+.02),.012,0,s*.036,8,S));}}
    // 高い泥よけ：三つまたの下から車輪の前へ、先が少し下がる。脚の間の台にボルトで留める
    cyShell(P,[[-.04,ft-.035,ft-.005,.075],[wx-.05,ft-.005,ft+.025,.092],[wx+R*.45,ft,ft+.025,.088],[wx+R*.72,ft-.045,ft-.022,.07]],col,0,14,.8);
    bridge(ft-.03,.045);
    for(let i=0;i<3;i++){const x=wx-.02+i*.05;quad2([[x,ft+.03,-.04],[x+.025,ft+.03,-.04],[x+.025,ft+.03,.04],[x,ft+.03,.04]],X);}}
  else if(k==='scram'){// スクランブラー：丸い前照灯（耳の金具で脚に留める）・小さな風よけ
    const lx=.2,ly=-.02,r=.115;
    P.push(lgCyl('x',lx-.12,ly,0,r*.92,0,.1,18,X),lgCyl('x',lx-.02,ly,0,r,0,.05,20,X),lgCyl('x',lx+.03,ly,0,r+.012,0,.022,22,S),cyGlow(lgCyl('x',lx+.045,ly,0,r*.9,0,.008,22,L)),lgCyl('x',lx+.05,ly+r*.35,0,r*.22,0,.006,10,'#fffbe8'));
    for(const s of[-1,1]){const lg=leg(ly);P.push(cyTube([lx-.07,ly,s*r*.9],[lg,ly+.01,s*(g-.01)],.02,X,8),lgCyl('z',lg,ly+.01,s*(g+.01),.03,0,s*.02,10,S),lgCyl('z',lx-.07,ly,s*r*.92,.025,0,s*.02,10,S));}
    // 小さな風よけ：前照灯の上に2本の支えで立つ
    plate([[lx+.035,ly+r+.025,-.1],[lx+.035,ly+r+.025,.1],[lx-.015,ly+r+.15,.085],[lx-.015,ly+r+.15,-.085]],.008,'#3a4a50',[lx-.3,ly+r+.08,0]);
    for(const s of[-1,1])P.push(cyTube([lx-.04,ly+r*.6,s*.06],[lx+.02,ly+r+.06,s*.07],.008,S,5));}
  return P;}
function cyFaceParts(q,hx,hy,Y){const D=q.D,g=q.w/2+.06+q.R*.05,fk=CYFR[CFG.cyfr]?CFG.cyfr:'',a=[fk,cyCol(),q.R,(q.x-hx)*D,Y-hy,g];return!fk||CYFR3[fk]?cyFront3(...a):cyFrontParts(...a);}
function cyFront(S,q,hx,hy,Y){const D=q.D,col=cyCol(),wx=(q.x-hx)*D,wy=Y-hy,g=q.w/2+.06+q.R*.05,fk=CYFR[CFG.cyfr]?CFG.cyfr:'',key=[fk,col,q.R.toFixed(2),wx.toFixed(2),wy.toFixed(2),g.toFixed(3),cyAc('hguard')].join();let m=CYFM.get(key);if(!m){if(CYFM.size>30)CYFM.clear();{const P=cyFaceParts(q,hx,hy,Y);m=Object.assign(fillMesh(mkMesh(),P,{}),{P});}CYFM.set(key,m);}
  drawMesh(m,M4.mul(S,M4.mul(M4.tr(hx,hy,q.zc),D<0?M4.ry(Math.PI):M4.id())));}

/* ---- 1本だけの車輪（前フォーク・後ろの腕・真ん中の車輪）は左右対称に描く（作者の指示 2026-12-22）。右側の形の外の面を左へ鏡に映す ---- */
const CYSM=new Map();
function cySymm(P){const out=[];for(const p of P){const F=[];for(const f of p.faces){const z=f.fc[2];if(z<-1e-3)continue;F.push(f);if(z>1e-3){const n=[f.n[0],f.n[1],-f.n[2]];F.push(Object.assign({},f,{v:f.v.map(a=>[a[0],a[1],-a[2]]).reverse(),n,s:shadeOf(n),fc:[f.fc[0],f.fc[1],-z]}));}}if(F.length)out.push(Object.assign({},p,{faces:F,cz:0}));}return out;}
const cyWk=q=>q&&cyCan()?cySrc(q.x*FRONT>0?'whf':'whr'):cyOpt('cywh')||'std';
function cySymMesh(t,R,w,q){const wk=cyWk(q);if(t!=='tritrk'&&cyDef(wk))return ybWheel(CYBD[wk]||CYNP[wk],t,R,w);const cw=cyWheel(t,R,w,CYWK.includes(wk)?wk:'');if(cw)return cw;const b=tireMesh(t,R,w);if(b.tri)return b;const hb=(CFG.tires||{}).hb||'',hub=typeof HUBN!=='undefined'&&HUBN[hb]&&t!=='steel',k=t+':'+(hub?hb:'')+':'+R.toFixed(2)+':'+w.toFixed(2);let m=CYSM.get(k);if(m)return m;
  let P;if(hub){HUBCUR=hb;HUBRR=R*(HUBF[t]||.5);try{P=hubTire(t,R,w);}finally{HUBCUR=null;HUBRR=0;}}else P=tireParts(t,R,w);if(CYSM.size>40)CYSM.clear();m={wheel:fillMesh(mkMesh(),cyDiscs(cySymm(P),R,w/2),{}),fender:b.fender};m.wheel.nc=cyRub();CYSM.set(k,m);return m;}
const cySymQ=q=>!!q.mnt||!!cyBd()||Math.abs(q.zc)<.05||cyFrame()&&cyWk(q)!=='std';

/* ---- 後ろの席（同乗者）：またがる席のうしろに別に置く（作者の指示 2026-12-22「追加座席を別パーツにする」）。2人の席（saddle2）は前のセーブのために残し、部品の列からは外す ---- */
ITEMS.pillion={name:'後ろの席（同乗者）',cat:'屋外',tab:'正面操縦席',w:1,d:1,col:'#4c382c',wt:.05,pw:0,cf:0,ride:1,pil:1,tiers:1,use:{on:true,slots:[[.5,.3,.44,'sit']]},
  build(B,P,C,M,Q){if(!cyFrame())Q([[0,0],[0,.27],[.86,.36],[.8,0]],.34,.66,shadeHex(HULL,.82));}};
// 前の席の尾灯は、すぐうしろに後ろの席があれば付けない
function cyPilBehind(it){if(!it||it.i==null)return false;const [gx,gz]=l2g(it,.5,1.5),i=Math.floor(gx),j=Math.floor(gz);return items.some(o=>ITEMS[o.t]&&ITEMS[o.t].pil&&(o.lv||0)===(it.lv||0)&&tilesOf(o).some(t=>t[0]===i&&t[1]===j));}
// 部品の列（「前後」→「正面操縦席」の席のあと）とボタン
function cyFaceBtns(src){const cur=src==='std'?CYFR[CFG.cyfr]?CFG.cyfr:'':null,I={'':'<circle cx="30" cy="16" r="7"/><path d="M8 28H40"/>',cowl:'<path d="M10 30Q12 12 34 10L42 18Q36 30 10 30Z"/><path d="M22 12L18 3"/>',beak:'<path d="M14 22V8L22 3M14 22L44 28L16 30Z"/><circle cx="20" cy="15" r="2.5"/><circle cx="26" cy="15" r="2.5"/>',rally:'<path d="M12 30L16 4H26L36 20L32 30Z"/><circle cx="25" cy="18" r="2.5"/><circle cx="25" cy="25" r="2.5"/>',twin:'<circle cx="15" cy="18" r="8"/><circle cx="32" cy="18" r="8"/>',slit:'<path d="M8 26Q10 8 26 8L42 16L34 28Z"/><path d="M20 17L38 16"/>',plate:'<path d="M14 4H32L30 26H16Z"/><rect x="18" y="9" width="10" height="12"/><path d="M28 28L44 26"/>',scram:'<circle cx="26" cy="20" r="8"/><path d="M22 10L28 2M14 20H18"/>'};
  return['',...Object.keys(CYFR)].map(k=>cyBtn(`data-cysl="face:std.${k}"`,cur===k,YBSV(I[k]),k?CYFR[k]:'丸い前照灯','今までの二輪')).join('');}

/* ---- 二輪の小物（作者の指示 2026-12-22「ここらへんからパーツを拾って」。オフロードバイク・スクランブラーの写真から）：フォークのゴムの覆い・手の覆い・前照灯の格子・エンジンの下の板・上へ上がる排気管。いくつでも付けられる。データは CFG.cyac（名前の一覧）。見た目だけ ---- */
const CYAC={gaiter:'フォークのゴムの覆い',hguard:'手の覆い（ハンドガード）',lguard:'前照灯の格子',skid:'エンジンの下の板',...CYAC2};
const cyAc=k=>Array.isArray(CFG.cyac)&&CFG.cyac.includes(k);
const CYAM=new Map();
function cyAccFork(S,U,q,Y,hx,hy,g,t,only){const {x,zc:z,D}=q,ux=hx-x,uy=hy-Y,P=(k,s)=>[x+ux*k,Y+uy*k,z+s*g];
  // フォークのゴムの覆い：脚の上の太い所から上の三つまたまで、蛇腹の輪
  if((!only||only==='fork')&&cyAc('gaiter')&&cySrc('fork')==='std')for(const s of[-1,1])for(let i=0;i<9;i++){const k=.5+i*.024;tBeam(S,U.oil,P(k,s),P(k+.014,s),t*(i%2?1.25:1.6));tBeam(S,U.oil,P(k+.012,s),P(k+.026,s),t*1.2);}
  const lamp=cySrc('face')!=='std'?null:!CFG.cyfr||!CYFR[CFG.cyfr]?{x:t+.05+.147,r:.125}:CFG.cyfr==='scram'?{x:.25,r:.115}:null,hg=(!only||only==='bar')&&cyAc('hguard')&&D===FRONT,lg=(!only||only==='face')&&cyAc('lguard')&&lamp;if(!hg&&!lg)return;
  const dx=cyBarDx(q),key=[hg,lg&&lamp.x.toFixed(3),cyCol(),dx.toFixed(3)].join();let m=CYAM.get(key);
  if(!m){if(CYAM.size>20)CYAM.clear();const A=[],col=cyCol(),X='#1e1f21',Sv='#b8bcbe';
    if(hg)for(const s of[-1,1]){// 手の覆い：握りの前を包む殻と、内の留め金から先の端までの管
      const bx=-.06-dx,by=.3,p0=[bx-.07,by+.05,s*.27],p1=[bx-.21,by+.02,s*.41],a=[bx+.02,by+.03,s*.28],b=[bx-.06,by+.02,s*.5],e=[bx-.24,by+.01,s*.5];
      A.push(cyTube(p0,a,.014,Sv,6),cyTube(a,b,.014,Sv,6),cyTube(b,e,.014,Sv,6),cyTube(e,p1,.014,Sv,6));
      const pts=[[bx+.02,by-.005,s*.3],[bx-.015,by-.02,s*.47],[bx-.08,by-.015,s*.515],[bx-.08,by+.065,s*.515],[bx-.015,by+.085,s*.47],[bx+.02,by+.07,s*.3]];
      const quad=(q4,c)=>{const n=polyFace(q4,c).n,m=q4.reduce((r,p)=>[r[0]+p[0]/4,r[1]+p[1]/4,r[2]+p[2]/4],[0,0,0]);A.push(partOf([polyFace(q4,c,[m[0]-n[0],m[1]-n[1],m[2]-n[2]]),polyFace(q4.slice().reverse(),c,[m[0]+n[0],m[1]+n[1],m[2]+n[2]])]));};
      quad([pts[0],pts[1],pts[4],pts[5]],col);quad([pts[1],pts[2],pts[3],pts[4]],col);quad([pts[2],[bx-.17,by-.005,s*.505],[bx-.17,by+.035,s*.505],pts[3]],shadeHex(col,.85));
      A.push(lgCyl('z',bx+.02,by+.03,s*.28,.02,0,s*.02,8,Sv));}
    if(lg){// 前照灯の格子：輪と十字の帯と細い線、上下の留め金
      const gx=lamp.x+.03,r=lamp.r+.015;
      for(let i=0;i<20;i++){const a=i/20*6.2832,b2=(i+1)/20*6.2832;A.push(cyTube([gx+.01,-.02+Math.sin(a)*r,Math.cos(a)*r],[gx+.01,-.02+Math.sin(b2)*r,Math.cos(b2)*r],.012,X,5));}
      for(const d of[[1,1],[1,-1]])A.push(cyTube([gx+.018,-.02-r*.7*d[0],-r*.7*d[1]],[gx+.018,-.02+r*.7*d[0],r*.7*d[1]],.011,X,5));
      for(const o of[-.5,0,.5]){const h=Math.sqrt(1-o*o)*r*.96;A.push(cyTube([gx+.016,-.02+o*r,-h],[gx+.016,-.02+o*r,h],.004,X,4));}
      for(const sg of[-1,1])A.push(cyTube([gx+.005,-.02+sg*r,0],[gx-.06,-.02+sg*r*.9,0],.01,X,5));}
    {const P=A.filter(Boolean);m=Object.assign(fillMesh(mkMesh(),P,{}),{P});}CYAM.set(key,m);}
  drawMesh(m,M4.mul(S,M4.mul(M4.tr(hx,hy,z),D<0?M4.ry(Math.PI):M4.id())));}
// 「前後」→「正面操縦席」の前の形のあと：小物のボタン（押すたびに付ける・外す）
function cyAcBtns(){const I={gaiter:'<path d="M20 4V30M28 4V30"/><path d="M16 12H32M16 16H32M16 20H32"/>',hguard:'<path d="M8 22H30"/><path d="M26 22Q40 22 38 8Q30 6 26 14"/>',lguard:'<circle cx="23" cy="17" r="11"/><path d="M15 9L31 25M31 9L15 25"/>',skid:'<path d="M6 12H34L42 4M6 12V18H36L44 8"/>'};
  return SEP('二輪の小物（いくつでも。押すと付ける・外す）')+Object.keys(CYAC).map(k=>`<button class="it${cyAc(k)?' on':''}" data-keep="1" data-cyac="${k}">${I[k]?`<svg width="46" height="34" viewBox="0 0 46 34" fill="none" stroke="#b8b09a" stroke-width="2.6" stroke-linejoin="round">${I[k]}</svg>`:`<img src="${cyIcon('ac',k)}">`}${CYAC[k]}<small>${cyAc(k)?'付いている':'二輪の小物'}</small></button>`).join('');}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);document.querySelectorAll('[data-cyac]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const k=b.dataset.cyac,a=Array.isArray(CFG.cyac)?CFG.cyac.slice():[],on=a.includes(k);CFG.cyac=on?a.filter(v=>v!==k):[...a,k];if(!CFG.cyac.length)delete CFG.cyac;changed(true);buildPalette();toast(CYAC[k]+(on?'を外しました':'を付けました')+(k==='lguard'&&CYFR[CFG.cyfr]&&CFG.cyfr!=='scram'?'（丸い前照灯の形のときに見えます）':''));});};}
