'use strict';
/* ================= ドゥルガルの警備：重装の二脚車両（2026-12-28） =================
   作者の指示 2026-12-28「街の役割は周辺の警戒とギルドの安全管理で、重装の二脚車両で警戒パトロールをしています」。
   このファイルは形と歩き方。見回り・戦い・護送の動きは babel-watch.js。
   形は車両の部品（crane-kit.js の ckOn）と同じ道具で組む。胴・足腰・太もも・すね・足・左右の武器の8つに分け、毎コマ関節で動かす（車両を丸ごと組み立てると重いため）。
   中の座標：x＝前、y＝上、z＝右。大きさは m。足首・ひざ・腰の場所は GDJ */
const GDJ={up:1.89,hip:[0,6.24,1.3],l0:1.9,a0:.09,l1:2.1,l2:2.9,ank:.62,wst:[0,6.64,0],arm:[.15,2.05,2.12],st:1.7}; // 鳥足（節が3つ。作者の指示 2026-12-28）。up 大腿部を足して高くなった分・腰・l0 大腿部の長さ・a0 大腿部の前への傾き・l1 太もも（後ろへ）・l2 すね（前へ）・足首の高さ・胴の回る所・武器の付け根（胴から）・歩幅の半分
const GDC={A:'#9c8b68',A2:'#84775b',A3:'#b3a37e',B:'#6c7160',R:'#7c5740',W:'#cfc3a4',K:'#1c1d1e',D:'#383a3a',G:'#4d5050',G2:'#666967',S:'#94958f',Y:'#b98f2c'};
const GDM={};
let GDTG='';/* 組んでいる所の名札（p.gt）。車両の部品に分けるとき（js/guard-parts.js）に使う */
let GDLITE=0;/* 遠くで描く軽い形を作る間だけ：ボルトなどの小さな物を省く */
function gdKit(L,T){return ckOn(p=>{if(GDLITE&&!p.em){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const f of p.faces)for(const v of f.v)for(let i=0;i<3;i++){a[i]=Math.min(a[i],v[i]);b[i]=Math.max(b[i],v[i]);}if(Math.max(b[0]-a[0],b[1]-a[1],b[2]-a[2])<.3)return;}if(!p.em&&!p.dirt)p.dirt=1;p.gt=GDTG;L.push(p);},T||(p=>p),1);}
/* 形は js/guard-form.js（gdBody・gdHip・gdThigh・gdShin・gdFoot・gdGunR・gdGunL） */
// 形は1コマに1つずつ作る（まとめて作ると一瞬止まる）。できるまで null。lite＝遠くの軽い形
const GDQ=[['hip',()=>gdHip()],['uR',()=>gdFemur(1)],['uL',()=>gdFemur(-1)],['tR',()=>gdThigh(1)],['sR',()=>gdShin(1)],['fR',()=>gdFoot(1)],['tL',()=>gdThigh(-1)],['sL',()=>gdShin(-1)],['fL',()=>gdFoot(-1)],['gR',()=>gdGunR()],['gL',()=>gdGunL().map(gdFlip)],['b',()=>gdBody()]];
function gdMesh(lite,all){const G=lite?(GDM.lite=GDM.lite||{}):(GDM.full=GDM.full||{});if(G.ok)return G;const t=performance.now();if(!all&&GDM.t===t)return null;for(const[k,f]of GDQ){if(G[k])continue;GDLITE=lite?1:0;ARLITE=!!lite;try{G[k]=fillMesh(mkMesh(),f(),{});}finally{GDLITE=0;ARLITE=false;}if(!all&&performance.now()-t>3)break;}if(GDQ.every(q=>G[q[0]]))G.ok=1;return G.ok?G:null;}
// 左右を返す（面の向きも）
function gdFlip(p){const m=v=>[v[0],v[1],-v[2]];return Object.assign({},p,{cz:-p.cz,faces:p.faces.map(f=>Object.assign({},f,{v:f.v.map(m),n:m(f.n),s:shadeOf(m(f.n)),fc:m(f.fc),pn:f.pn?f.pn.map(m):undefined}))});}
/* ---- 歩き ---- G＝{x,y,z,h, ph 歩きの周期0〜1, amp 歩いている度合い, ty 胴の向き（車体から）, el 武器の上下, rc 右の反動} */
const gdLeg=(G,s)=>{const J=GDJ,u=(G.ph+(s>0?0:.5))%1,A=G.amp,sw=u<.58?0:(u-.58)/.42,st=G.st||J.st,e=sw*sw*(3-2*sw),x=(u<.58?st*(1-2*u/.58):st*(-1+2*e))*A+.12*(1-A)*s,y=Math.sin(Math.PI*sw)*.72*A;return[x,y,sw];};
function gdPose(G){const J=GDJ,bob=(Math.cos(G.ph*Math.PI*4)*.09-.13)*G.amp-.1,sway=Math.sin(G.ph*Math.PI*2)*.14*G.amp,o={bob,sway,L:{}};
  for(const s of[1,-1]){const[x,fy,sw]=gdLeg(G,s),gy=(G.fy&&G.fy[s>0?0:1])||0,ax=x+.12,ay=J.ank+fy+gy,u=J.a0+G.amp*(.13*x/J.st+.3*Math.sin(Math.PI*sw))/* 大腿部は、足を出すときに前へ振れる */,hx=J.l0*Math.sin(u),hy=J.hip[1]+bob-J.l0*Math.cos(u),dx=ax-hx,dy=ay-hy,D=Math.min(J.l1+J.l2-.02,Math.hypot(dx,dy)),b=Math.atan2(dx,-dy)/* 下からの前への角 */,k1=Math.acos(clamp((J.l1*J.l1+D*D-J.l2*J.l2)/(2*J.l1*D),-1,1)),k2=Math.acos(clamp((J.l2*J.l2+D*D-J.l1*J.l1)/(2*J.l2*D),-1,1));
    o.L[s]={u,t:b-k1,s:b+k2,f:sw>0?-.35*Math.sin(Math.PI*Math.min(1,sw*1.35))*G.amp:0};}return o;}
function gdDraw(G,WM,o,lite){const J=GDJ,M=gdMesh(lite)||lite!==1&&gdMesh(1);if(!M)return;const P=gdPose(G),OM=M4.mul(WM,M4.mul(M4.tr(G.x,G.y,G.z),M4.mul(M4.ry(-G.h),M4.rz((G.lean||0))))),dr=(m,X)=>drawMesh(m,X,o),B=M4.mul(OM,M4.mul(M4.tr(0,P.bob+J.wst[1],P.sway),M4.rx(P.sway*.12)));
  dr(M.hip,B);const T=M4.mul(B,M4.mul(M4.ry(-(G.ty||0)),M4.rz((G.amp||0)*.02)));dr(M.b,T);
  for(const[k,s]of[['R',1],['L',-1]]){const l=P.L[s],U=M4.mul(OM,M4.mul(M4.tr(0,J.hip[1]+P.bob,s*J.hip[2]+P.sway*.6),M4.rz(l.u)));dr(M['u'+k],U);const H=M4.mul(U,M4.mul(M4.tr(0,-J.l0,0),M4.rz(l.t-l.u)));dr(M['t'+k],H);const S=M4.mul(H,M4.mul(M4.tr(0,-J.l1,0),M4.rz(l.s-l.t)));dr(M['s'+k],S);dr(M['f'+k],M4.mul(S,M4.mul(M4.tr(0,-J.l2,0),M4.rz(-l.s+l.f))));
    dr(M['g'+k],M4.mul(T,M4.mul(M4.tr(J.arm[0]-(s>0?(G.rc||0)*.3:0),J.arm[1],s*J.arm[2]-s*.12),M4.rz(G.el||0))));}}
