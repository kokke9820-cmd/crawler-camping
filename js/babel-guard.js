'use strict';
/* ================= ドゥルガルの警備：二脚車両（2026-12-28） =================
   作者の指示 2026-12-28「街の役割は周辺の警戒とギルドの安全管理で、重装の二脚車両で警戒パトロールをしています」。
   このファイルは形と歩き方。見回り・戦い・護送の動きは babel-watch.js。
   姿は作者の機体「ドゥルガル二脚哨戒戦車」（作者の指示 2026-12-28「これをドゥルガルの二脚戦車にします」）。車両を丸ごと組み立てると一瞬止まるので、前もって書き出した形（img/guard/body.bin・light.bin）を読み、胴・左右の武器・脚の4つの節・油圧の筒に分けて、毎コマ関節で動かす。
   ・2つ目は作者の機体「ドゥルガル軽二脚遊撃戦車」（作者の指示 2026-12-28）。護衛に、哨戒戦車と一緒に付く。関節の数字は GWL、書き出しは K=l
   ・機体を変えたら、D:\Documents\voxel-tools\guard_vis の body.mjs で書き出し直し、出てきた数字を GWJ・GWL に入れる
   ・脚は右だけを持ち、左は鏡写し。塗装の模様は、書き出すときに点の色に写してある
   中の座標：x＝前、y＝上、z＝右。大きさは m。原点は左右の脚の付け根の真ん中の下。
   GDJ・GDC・gdKit は、車両の部品（js/guard-form.js・guard-parts.js・guard-legs.js）が使う寸法と色と道具 */
const GDJ={up:1.89,hip:[0,6.24,1.3],l0:1.9,a0:.09,l1:2.1,l2:2.9,ank:.62,wst:[0,6.64,0],arm:[.15,2.05,2.12],st:1.7}; // 鳥足（節が3つ。作者の指示 2026-12-28）。up 大腿部を足して高くなった分・腰・l0 大腿部の長さ・a0 大腿部の前への傾き・l1 太もも（後ろへ）・l2 すね（前へ）・足首の高さ・胴の回る所・武器の付け根（胴から）・歩幅の半分
const GDC={A:'#9c8b68',A2:'#84775b',A3:'#b3a37e',B:'#6c7160',R:'#7c5740',W:'#cfc3a4',K:'#1c1d1e',D:'#383a3a',G:'#4d5050',G2:'#666967',S:'#94958f',Y:'#b98f2c'};
// 見回りの二脚の関節（body.mjs が出した数字）：hip 付け根・l0〜l2 節の長さ・a0 大腿部の前への傾き・ank 足首の高さ・ax 足首の前への出・gR/gL 武器の回る所・arc 武器を左右に振れる角度・ram 油圧の筒の両端［節の中の場所］・eye 見る高さ
const GWJ={f:'body',B:['b','gR','gL'],hip:[0,6.363,2.13],l0:1.9,a0:.087,l1:2.1,l2:2.9,ank:.745,ax:.22,wst:[0,6.64,0],gR:[1.15,7.613,2.24],gL:[1.15,7.553,-2.24],arc:.45,st:1.7,sm:2.5,lift:.72,eye:7.6,zs:[0,0,0],/* 武器：[形, 撃つ物（vehicle-late.js の WSTAT）, 付け根からの長さ, 初めの向き] */guns:[['gR','w_twin',3.8,0],['gL','gatling',2.63,0]],ram:[['U',[-.558,-.798,-.27],'T',[-.379,-1.512,-.247]],['T',[.33,-.42,-.297],'S',[.413,-.87,-.462]]]};
// 軽二脚遊撃戦車：zs＝膝・すね・足首の横へのずれ・C 爪の腕の付け根。砲塔は2つとも一回りする
const GWL={f:'light',B:['b','gT','gB'],hip:[0,3.253,1.337],l0:1.706,a0:-.217,l1:1.04,l2:1.997,ank:.392,ax:-.041,wst:[0,3.6,0],zs:[.143,-.206,.409],gT:[.85,4.963,0],gB:[-2.482,4.356,0],C:[.9,2.43,.9],arc:Math.PI,st:1.1,sm:1.5,lift:.5,eye:4.9,guns:[['gT','turret2',2.43,0],['gB','w_t9pods',1.14,Math.PI]],
  ram:[['U',[-.396,-.741,-.234],'T',[.301,-.792,.073]],['T',[-.29,-.252,.182],'S',[.359,-.673,-.238]]]};
const GDM={body:{},light:{}};
let GDTG='';/* 組んでいる所の名札（p.gt）。車両の部品に分けるとき（js/guard-parts.js）に使う */
let GDLITE=0;/* 遠くで描く軽い形を作る間だけ：ボルトなどの小さな物を省く */
function gdKit(L,T){return ckOn(p=>{if(GDLITE&&!p.em){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const f of p.faces)for(const v of f.v)for(let i=0;i<3;i++){a[i]=Math.min(a[i],v[i]);b[i]=Math.max(b[i],v[i]);}if(Math.max(b[0]-a[0],b[1]-a[1],b[2]-a[2])<.3)return;}if(!p.em&&!p.dirt)p.dirt=1;p.gt=GDTG;L.push(p);},T||(p=>p),1);}
// 左右を返す（面の向きも）
function gdFlip(p){const m=v=>[v[0],v[1],-v[2]];return Object.assign({},p,{cz:-p.cz,faces:p.faces.map(f=>Object.assign({},f,{v:f.v.map(m),n:m(f.n),s:shadeOf(m(f.n)),fc:m(f.fc),pn:f.pn?f.pn.map(m):undefined}))});}
/* ---- 形を読む ---- D＝GDM[機体の f]。D.st：1 読みこみ中・2 使える・3 失敗（8秒後にもう一度）。[近くの細かい形, 遠くの軽い形] を1コマに1つずつ作る（まとめて作ると一瞬止まる） */
async function gdLoad(D,f){const r=await fetch(`img/guard/${f}.bin?v=20261228ze`);if(!r.ok)throw new Error(r.status);const B=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n0=new Uint32Array(B,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n0)));let o=4+n0;const tk=(T,n)=>{const a=new T(B,o,n);o+=Math.ceil(a.byteLength/4)*4;return a;};
  D.Q=H.seg.map(([l,k,nv,ni])=>({l,k,nv,ni,P:tk(Int16Array,nv*3),I:tk(Int32Array,ni),N:tk(Int8Array,nv*3),C:tk(Uint8Array,nv*4)}));D.at=H.at;D.L=[{},{}];D.st=2;}
function gdMake(D,{l,k,nv,ni,P,I,N,C}){const V=new Float32Array(nv*STRIDE),T=new Float32Array(ni*STRIDE);for(let q=0;q<3;q++)for(let i=0,p=0;i<nv;i++){p=(p+P[q*nv+i])<<16>>16;V[i*STRIDE+q]=p/1000;V[i*STRIDE+3+q]=N[q*nv+i]/127;}
  for(let q=0;q<4;q++)for(let i=0,p=0;i<nv;i++){p=(p+C[q*nv+i])&255;if(q<3)V[i*STRIDE+6+q]=p/255;else V.set(D.at[p],i*STRIDE+9);}for(let i=0,p=0;i<ni;i++){p+=I[i];T.set(V.subarray(p*STRIDE,p*STRIDE+STRIDE),i*STRIDE);}
  const m=mkMesh();gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);m.tri.count=ni;m.pr=0;D.L[l][k]=m;}
let GDMF=0;
function gdMesh(lite,J){J=J||GWJ;const D=GDM[J.f];if(D.st!==2){if(!D.st||D.st===3&&Date.now()-D.t>8000){D.st=1;gdLoad(D,J.f).catch(e=>{console.warn('二脚の形を読めませんでした',e);D.st=3;D.t=Date.now();});}return null;}
  const l=lite?1:0;if(D['ok'+l])return D.L[l];const t=performance.now();if(!(t-GDMF<5)){const i=D.Q.findIndex(q=>q.l===l);if(i>=0){gdMake(D,D.Q.splice(i,1)[0]);GDMF=t;}if(!D.Q.some(q=>q.l===l))D['ok'+l]=1;}return D['ok'+l]?D.L[l]:null;}
/* ---- 歩き ---- G＝{J 機体（GWJ か GWL）, x,y,z,h, ph 歩きの周期0〜1, amp 歩いている度合い, kf・kl 進む向き（体から見た前・右の割合）, run 走っている度合い, ty 武器の左右の向き（哨戒戦車。車体から。±arc まで）, yw 砲塔2つの向き（遊撃戦車）, el 武器の上下, rc 右の反動, cl 左右の爪の振り上げ} */
// 着いた足は地面に固定する。着いている割合 G.du は、速さと歩幅から js/babel-watch.js の gwFeet が決める（作者の指示 2027-01-02。決まりは js/vehicle.js の BRK）
const gdDu=G=>G.du||.58;
const gdLeg=(G,s)=>{const J=G.J,u=(G.ph+(s>0?0:.5))%1,A=G.amp,r=G.run||0,D=gdDu(G),sw=u<D?0:(u-D)/(1-D),st=G.st||J.st,e=sw*sw*(3-2*sw),f=st*(1-.15*r),b=st*(1+.15*r),x=(u<D?f-(f+b)*u/D:-b+(f+b)*e)*A,y=Math.sin(Math.PI*sw)*J.lift*(1+.5*r)*A;return[x*(G.kf==null?1:G.kf)+.12*(1-A)*s,y,sw,x*(G.kl||0)];};
function gdPose(G){const J=G.J,q=J.hip[1]/6.363,run=G.run||0,bob=((Math.cos(G.ph*Math.PI*4)*.09*(1-run)-.13*(1-run))*G.amp-.1)*q+G.amp*brBob(G.ph,gdDu(G),G.cf||1,J.hip[1],run,.3*run),sway=Math.sin(G.ph*Math.PI*2)*.14*G.amp*q,o={bob,sway,L:{}};
  for(const s of[1,-1]){const[x,fy,sw,zz]=gdLeg(G,s),gy=(G.fy&&G.fy[s>0?0:1])||0,ax=x+J.ax,ay=J.ank+fy+gy,lo=Math.abs(J.l1-J.l2)+.08;let u=J.a0+G.amp*(.13*x/J.st+.3*Math.sin(Math.PI*sw))/* 大腿部は、足を出すときに前へ振れる */,hx,hy,dx,dy,D;
    for(let n=0;n<9;n++){hx=J.l0*Math.sin(u);hy=J.hip[1]+bob-J.l0*Math.cos(u);dx=ax-hx;dy=ay-hy;D=Math.hypot(dx,dy);if(D>=lo)break;u-=.12;/* 足が高いときは、膝を後ろ上へ逃がす */}
    D=clamp(D,lo,J.l1+J.l2-.02);const b=Math.atan2(dx,-dy)/* 下からの前への角 */,k1=Math.acos(clamp((J.l1*J.l1+D*D-J.l2*J.l2)/(2*J.l1*D),-1,1)),k2=Math.acos(clamp((J.l2*J.l2+D*D-J.l1*J.l1)/(2*J.l2*D),-1,1));
    o.L[s]={u,t:b-k1,s:b+k2,f:sw>0?-.35*Math.sin(Math.PI*Math.min(1,sw*1.35))*G.amp:0,r:Math.atan2(zz,J.hip[1])/* 横へ歩くときの脚の開き */};}return o;}
// 武器 i の向き（体から見た右への角。初めの向きから）
const gdYaw=(G,i)=>G.J.arc<3?clamp(G.ty||0,-G.J.arc,G.J.arc):(G.yw&&G.yw[i])||0;
function gdDraw(G,WM,o,lite){const J=G.J,M=gdMesh(lite,J)||gdMesh(!lite,J);if(!M)return;const P=gdPose(G),OM=M4.mul(WM,M4.mul(M4.tr(G.x,G.y,G.z),M4.mul(M4.ry(-G.h),M4.rz(G.lean||0)))),dr=(m,X)=>drawMesh(m,X,o),B=M4.mul(OM,M4.mul(M4.tr(0,P.bob+J.wst[1],P.sway),M4.mul(M4.rx(P.sway*.12),M4.rz((G.amp||0)*.02))));
  dr(M.b,B);J.guns.forEach(([k,,,d],i)=>{const g=J[k],c=i?0:(G.rc||0)*.3;dr(M[k],M4.mul(B,M4.mul(M4.tr(g[0]-c,g[1]-J.wst[1],g[2]),M4.mul(M4.ry(-gdYaw(G,i)),J.arc<3?M4.rz(G.el||0):M4.id()))));});
  // 付け根は胴と一緒に動く（胴に付いた受けから離れない）
  for(const s of[1,-1]){const l=P.L[s],X={},m=s<0?M4.mul(OM,M4.mz()):OM;X.U=M4.mul(m,M4.mul(M4.tr(J.hip[0],J.hip[1]+P.bob,J.hip[2]+s*P.sway),M4.mul(M4.rx(-l.r*s),M4.rz(l.u))));X.T=M4.mul(X.U,M4.mul(M4.tr(0,-J.l0,J.zs[0]),M4.rz(l.t-l.u)));X.S=M4.mul(X.T,M4.mul(M4.tr(0,-J.l1,J.zs[1]),M4.rz(l.s-l.t)));X.F=M4.mul(X.S,M4.mul(M4.tr(0,-J.l2,J.zs[2]),M4.rz(-l.s+l.f)));
    for(const k of['U','T','S','F'])dr(M[k],X[k]);if(M.C){const c=J.C;dr(M.C,M4.mul(m,M4.mul(M4.tr(c[0],c[1]+P.bob,c[2]+s*P.sway),M4.rz((G.cl&&G.cl[s>0?0:1])||0))));}if(!lite)for(const[a,p,b,q]of J.ram)lgRam({barrel:M.RB,rod:M.RR},lgPt(X[a],p),lgPt(X[b],q));}}
