'use strict';
/* ==== ヴァラの六脚戦車・チャルカムの二脚車両：脚と、見本の組み立て（作者の指示 2026-12-29） ====
   部品と道具は js/town-walkers.js。脚の仕組みは js/vehicle-late.js（uaS0・bipMeshes）で、形だけを足す。clan-gear.js・leg-cat.js の後に読む
   ・「石塔の脚」vl_tower：城壁に並ぶ赤い三角の塔が、そのまま足になる。下へ太く、足は敷石の台
   ・「水鳥の脚」ck_heron：浅瀬や水田を歩く長い脚。灯台の白と輪、水かきのある広い足で沈まない */
Object.assign(LEGT,{vl_tower:{n:'石塔の脚',sm:'赤い三角の塔・敷石の足',ang:[24,-111,-3],len:[2.0,3.0,.3],w:[1.0,1.15,1.1],col:VLC.R,foot:'pad',ua:'vtower',fh:.5}});
{const T={n:'二足・水鳥の脚',sm:'細く長い白い脚・水かきの足',ang:[-80,-55,-35],mid:{l:1.9,b:85},len:[1.2,2.8,.1],w:[.9,.52,.78],col:CKH.W,foot:'claw',bip:'d',fh:.5,hr:1},O=Object.entries(LEGT);for(const[k]of O)delete LEGT[k];for(const[k,v]of O){LEGT[k]=v;if(k==='gd_guard')LEGT.ck_heron=T;}LEG2.add('ck_heron');}
const tlE=P=>ckOn(p=>{P.push(p);},p=>p,1),tlC=c=>({M:c,L:shadeHex(c,1.12),D:shadeHex(c,.66),cr:VLC.CR,cr2:VLC.CR2});
/* ---- 石塔の脚 ---- 節の座標：x＝節の先、y＝外（上）側、z＝車両の前後 */
{const on=b=>b==='vtower',
  // 節に沿う切頭のピラミッド：x0〜x1、断面の半分 [y,z]。前後左右の4面に切石と帯
  pyr=(E,x0,x1,a,b,C,o)=>vlPyr(E.sub(p=>[p[1],p[0],p[2]]),[0,0],a,b,x0,x1,C,o);
 const _s0=uaS0;uaS0=function(P,b,l,w,col,lv){if(!on(b))return _s0.apply(this,arguments);const E=tlE(P),C=tlC(col);
   // 根元の鉄の軸と、上がせり上がった梁。上と横に淡い石の帯
   E.lathe([-.1*w,0,0],'x',[[0,.3*w],[.05*w,.4*w],[.32*w,.4*w],[.36*w,.3*w]],i=>i===1?VLC.CR2:VLC.IR,20);
   const R=[[.16*l,.3,.27],[.3*l,.42,.36],[.7*l,.4,.36],[.92*l,.3,.3]];E.rings(R.map(([x,y,z])=>enRnd([[-y*w*.8,-z*w],[-y*w*.8,z*w],[y*w,z*w*.8],[y*w,-z*w*.8]],.06*w,2,1).map(([u,v])=>[x,u,v])),C.M);
   for(const x of[.3*l,.5*l,.7*l])E.rings([-.035,.035].map(d=>[[-.35*w,-.375*w],[-.35*w,.375*w],[.44*w,.31*w],[.44*w,-.31*w]].map(([u,v])=>[x+d*w,u,v])),x===.5*l?C.cr2:C.cr);
   for(const s of[1,-1]){E.tube([.2*l,-.36*w,s*.2*w],[.62*l,-.44*w,s*.2*w],.085*w,VLC.IR,12);E.tube([.6*l,-.44*w,s*.2*w],[.95*l,-.46*w,s*.2*w],.05*w,'#a5a29a',10);for(let i=0;i<4;i++)E.tube([(.36+i*.09)*l,.0,s*.33*w],[(.36+i*.09)*l,.0,s*.37*w],.035*w,VLC.GD,8);}};
 const _j1=uaJ1;uaJ1=function(P,b,w0,w,col,lv){if(!on(b))return _j1.apply(this,arguments);const E=tlE(P),C=tlC(col);
   E.lathe([0,0,-.5*w],'z',[[0,.2*w],[.03*w,.34*w],[.1*w,.4*w],[.9*w,.4*w],[.97*w,.34*w],[1*w,.2*w]],i=>i===2?'#5d5654':VLC.IR,24);for(const z of[-.3,-.1,.1,.3])E.tube([0,0,(z-.03)*w],[0,0,(z+.03)*w],.425*w,VLC.CR2,24);for(const s of[1,-1]){E.lathe([0,0,s*.5*w],'z',[[0,.2*w],[s*.07*w,.17*w]],VLC.DR,14);for(let i=0;i<8;i++){const a=i/8*TAU;E.tube([Math.cos(a)*.29*w,Math.sin(a)*.29*w,s*.47*w],[Math.cos(a)*.29*w,Math.sin(a)*.29*w,s*.52*w],.03*w,VLC.IR,6);}}};
 const _s1=uaS1;uaS1=function(P,b,l,w,col,lv,T,d){if(!on(b))return _s1.apply(this,arguments);const E=tlE(P),C=tlC(col),x0=-.62*w,x1=l*.97,k=w/1.15;
   // 塔：頂はひざの上、下へ太い。x1 が地面側
   const F=E.sub(p=>[x1-p[1],p[0],p[2]]);vlPyr(F,[0,0],[.62*w,.66*w],[.27*w,.36*w],0,x1-x0,C,{k:.74*k,q:61+0,band:[.38,.72],f:{0:{win:[[.5,.56,.1,.22],[.5,.2,.1,.2]]},2:{win:[[.5,.56,.1,.22]]},1:{win:[[.5,.56,.1,.2]],pat:[[.45,.2,.42,.34]]},3:{win:[[.5,.56,.1,.2]],pat:[[.55,.24,.42,.34]]}}});
   F.cbox(-.32*w,x1-x0-.02,-.41*w,.32*w,x1-x0+.06*w,.41*w,.02,C.cr);F.rings([[0,.27,.35],[.16,.17,.25]].map(([y,a,b])=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[u*w,x1-x0+(.06+y)*w,v*w])),VLC.IR);F.lathe([0,x1-x0+.2*w,0],'y',[[0,.1*w],[.05*w,.1*w],[.08*w,.03*w]],VLC.GD,10);};
 const _j2=uaJ2;uaJ2=function(P,b,w,col){if(!on(b))return _j2.apply(this,arguments);const E=tlE(P);E.lathe([0,0,-w*.36],'z',[[0,w*.12],[w*.08,w*.24],[w*.64,w*.24],[w*.72,w*.12]],VLC.IR,16);};
 const _s2=uaS2;uaS2=function(P,b,l,w,col){if(!on(b))return _s2.apply(this,arguments);const E=tlE(P);E.lathe([-.1*w,0,0],'x',[[0,.4*w],[.12*w,.42*w],[.16*w,.34*w],[l+.12*w,.38*w]],i=>i<2?VLC.CR2:VLC.IR,20);};
 const _f=uaFoot;uaFoot=function(P,b,q,fh,col){if(!on(b))return _f.apply(this,arguments);const E=tlE(P),C=tlC(col);
   // 敷石の台を3段。角を落とし、縁に小さな切石。底は黒いすべり止め
   [[-1,-.78,.86,VLC.IR],[-.8,-.34,.82,C.M],[-.38,.02,.66,VLC.CR2],[.0,.3,.5,VLC.IR]].forEach(([a,c,r,cc],n)=>{const s=q*r;E.rings([[a,1],[c-.05,n===1?.93:.97],[c,n===1?.88:.92]].map(([y,k])=>[[1,.62],[.62,1],[-.62,1],[-1,.62],[-1,-.62],[-.62,-1],[.62,-1],[1,-.62]].map(([x,z])=>[x*s*k,y*fh,z*s*k])),cc);});
   for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,c=Math.cos(a),s=Math.sin(a);E.rings([-.78,-.36].map(y=>[[-.13,.66],[.13,.66],[.13,.71],[-.13,.71]].map(([u,v])=>[(c*v-s*u)*q,y*fh,(s*v+c*u)*q])),VLC.CR);E.tube([c*q*.5,-.0*fh,s*q*.5],[c*q*.5,.1*fh,s*q*.5],q*.05,VLC.GD,8);}
   for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);for(const u of[-.3,.3])E.rings([-.76,-.4].map(y=>[[u-.09,.74],[u+.09,.74],[u+.09,.8],[u-.09,.8]].map(([m,v])=>[(c*v-s*m)*q,y*fh,(s*v+c*m)*q])),VLC.CR2);}};
 const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._vt)return M;const G=legGeom();if(!on(G.T.ua))return M;M._vt=1;if(G.under)return M;const f=G.f,o=-G.out,P=[],E=tlE(P),C=tlC(G.T.col);
   E.cbox(-.6*f,-.55*f,o-.05*f,.6*f,.55*f,o+.12*f,.06*f,C.D);E.lathe([0,0,o+.1*f],'z',[[0,.52*f],[.1*f,.52*f],[.14*f,.44*f],[.22*f,.4*f],[.5*f,.34*f]],i=>i<2?C.cr:VLC.IR,24);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;E.tube([Math.cos(a)*.47*f,Math.sin(a)*.47*f,o+.18*f],[Math.cos(a)*.47*f,Math.sin(a)*.47*f,o+.24*f],.035*f,VLC.GD,6);}
   if(M.mount&&M.mount.tri)freeMesh(M.mount);M.mount=fillMesh(mkMesh(),P,{});return M;};}
/* ---- 水鳥の脚 ---- 節の座標：x＝節の先、y＝前、z＝外 */
{const _b=bipMeshes;bipMeshes=function(G){const M=_b(G),T=G.T;if(!T.hr||M.hr)return M;M.hr=1;const {len,w}=G,k=w[0]/T.w[0]*1.16,W=T.col,fh=G.fh/(G.toeS||1),set=(n,f)=>{const P=[];f(tlE(P));if(M[n]&&M[n].tri)freeMesh(M[n]);M[n]=fillMesh(mkMesh(),P,{});},H=CKH.H,HD=shadeHex(CKH.H,.68),IR=VLC.IR,WD=shadeHex(W,.8),
    disc=(E,r,d,c)=>{E.lathe([0,0,-d],'z',[[0,r*.62],[.05*k,r],[2*d-.05*k,r],[2*d,r*.62]],IR,22);for(const s of[1,-1]){E.lathe([0,0,s*d*.96],'z',[[0,r*.8],[s*.05*k,r*.74],[s*.07*k,r*.42],[s*.12*k,r*.36],[s*.13*k,r*.1]],i=>i<2?c:i<4?CKH.OR:W,20);for(let i=0;i<6;i++){const a=i/6*TAU;E.tube([Math.cos(a)*r*.6,Math.sin(a)*r*.6,s*d],[Math.cos(a)*r*.6,Math.sin(a)*r*.6,s*(d+.09*k)],.028*k,IR,6);}}};
   // 太もも：船板を重ねた、羽のような丸い殻
   set('s0',E=>{const l=len[0];E.rings([[-.12,.22,.2],[.1,.42,.32],[.42,.5,.36],[.78,.42,.32],[1.02,.24,.22]].map(([x,a,b])=>[...Array(18)].map((_,i)=>{const t=i/18*TAU;return[x*l,Math.cos(t)*a*k-.04*k,Math.sin(t)*b*k];})),H);
     for(let j=0;j<4;j++){const x=(.04+j*.23)*l,a=[.4,.5,.51,.45][j]*k,b=[.31,.37,.375,.34][j]*k,n=13;E.rings([[x,1.0],[x+.05*l,1.09],[x+.3*l,1.05-.05*j]].map(([X,q],m)=>[...Array(n+1)].map((_,i)=>{const t=-1.9+3.8*i/n;return[X+(m===2?.05*l*Math.cos(i*Math.PI):0),Math.cos(t)*a*q-.03*k,Math.sin(t)*b*q];}).concat([...Array(n+1)].map((_,i)=>{const t=1.9-3.8*i/n;return[X,Math.cos(t)*a*(q-.08)-.03*k,Math.sin(t)*b*(q-.08)];}))),j%2?CKH.W:shadeHex(H,1.08));}});
   // 中の節：細い2本の骨と油圧、前に波板の守り
   set('sm',E=>{const l=G.lm;for(const s of[1,-1])E.path([[0,.03*k,s*.17*k],[l*.5,.1*k,s*.15*k],[l,.0,s*.14*k]],.085*k,W,10,4);E.tube([l*.12,-.2*k,0],[l*.55,-.17*k,0],.075*k,IR,12);E.tube([l*.5,-.17*k,0],[l*.93,-.1*k,0],.042*k,'#b4b6b2',10);for(const x of[.25,.5,.75])E.cbox(l*x-.04*k,-.02*k,-.2*k,l*x+.04*k,.14*k,.2*k,.015,CKH.RF);
     const n=16;for(let i=0;i<n;i++){const x0=l*(.2+.6*i/n),x1=l*(.2+.6*(i+1)/n),q=i%2?.31:.27;E.rings([x0,x1].map(x=>[...Array(9)].map((_,j)=>{const t=-1.1+2.2*j/8;return[x,Math.cos(t)*q*k,Math.sin(t)*.27*k];}).concat([...Array(9)].map((_,j)=>{const t=1.1-2.2*j/8;return[x,Math.cos(t)*(q-.05)*k,Math.sin(t)*.24*k];}))),i%8<4?CKH.OR:shadeHex(CKH.OR,1.1));}});
   // すね：灯台のような白い細い筒。輪と、だいだいの帯、点検のはしご
   set('s1',E=>{const l=len[1],R=x=>(.25-.11*Math.sin(Math.min(1,x*1.15)*Math.PI/2))*k;E.lathe([0,0,0],'x',[[.02*l,.2*k],[.06*l,R(.06)*1.25],[.13*l,R(.13)*1.2],[.15*l,R(.15)],[.5*l,R(.5)],[.86*l,R(.86)],[.88*l,R(.88)*1.25],[.97*l,R(.97)*1.3],[1.0*l,.12*k]],i=>i<2||i>5?H:W,16);for(const [x,q,c] of[[.24,.09,CKH.OR],[.4,.03,CKH.RF],[.5,.09,CKH.OR],[.62,.03,CKH.RF],[.74,.09,CKH.OR]])E.tube([x*l,0,0],[x*l+q*k*1.6,0,0],R(x)*1.13,c,16);
     E.tube([.1*l,-.27*k,0],[.5*l,-.23*k,0],.05*k,IR,10);E.tube([.48*l,-.23*k,0],[.92*l,-.17*k,0],.028*k,'#b4b6b2',8);});
   set('s2',E=>{E.tube([-.05*k,0,0],[len[2],0,0],.14*k,IR,12);});
   set('hip',E=>disc(E,.42*k,.36*k,W));set('jk',E=>disc(E,.33*k,.27*k,H));set('j1',E=>disc(E,.32*k,.26*k,W));set('j2',E=>disc(E,.22*k,.2*k,H));
   {const o=-(G.out+G.rl+.1);set('house',E=>E.lathe([0,0,0],'x',[[o,.3*k],[o+.06*k,.42*k],[-.5*k,.4*k],[-.42*k,.46*k],[-.34*k,.4*k],[-.3*k,.3*k]],i=>i===2||i===3?CKH.OR:H,20));}
   // 足：前へ3本・後ろへ1本の長い指と、その間の水かき。原点は足首、地面は y＝−fh
   set('foot',E=>{const g=-fh,q=w[2]*1.02,tip=[-.62,0,.62].map((a,i)=>[Math.cos(a)*q*(i===1?1.95:1.75),Math.sin(a)*q*1.85]),hu=[.05*q,g*.18,0];E.lathe([0,g*.55,0],'y',[[0,.2*q],[-g*.35,.26*q],[-g*.6,.18*q]],H,14);
     const toe=(x,z,c)=>{wmTb(E,[hu,[x*.35,g*.42,z*.35],[x*.7,g*.74,z*.7],[x*.94,g*.84,z*.94]],i=>q*[.17,.13,.11,.1][i],c,9);wmTb(E,[[x*.9,g*.82,z*.9],[x*1.03,g*.84,z*1.03],[x*1.12,g*.98,z*1.12]],i=>q*[.1,.085,.02][i],CKH.OR,7);for(const t of[.36,.68]){E.lathe([x*t,g*(t<.5?.44:.73),z*t-.0],'y',[[-.1*q,.04*q],[-.05*q,.15*q],[.05*q,.15*q],[.1*q,.04*q]],IR,10);}};tip.forEach(([x,z])=>toe(x,z,W));toe(-q*.85,0,W);
     // 水かき：骨と骨の間に張った布。先はくぼむ
     for(let i=0;i<2;i++){const a=tip[i],b=tip[i+1],N=6,F=[],at=(u,v,d)=>{const e=v*(.9-.22*Math.sin(u*Math.PI)),x=(a[0]+(b[0]-a[0])*u)*e,z=(a[1]+(b[1]-a[1])*u)*e;return[x,g*(.3+.56*Math.min(1,v*1.05))+.06*q*Math.sin(u*Math.PI)*v*.6+d,z];};for(let m=0;m<4;m++)for(let j=0;j<N;j++)for(const [d,c,r] of[[.012,shadeHex(CKH.H,j%2?.98:1.05),-9],[-.02,HD,9]]){const v=[at(j/N,m/4,d),at((j+1)/N,m/4,d),at((j+1)/N,(m+1)/4,d),at(j/N,(m+1)/4,d)];for(const t of[[0,1,2],[0,2,3]]){const p=t.map(i=>v[i]);if(m===0&&t[1]===1)continue;F.push(polyFace(p,c,[p[0][0],r,p[0][2]]));}}E.P.push(partOf(F));E.path([...Array(7)].map((_,j)=>at(j/6,1,.0)),.022*q,CKH.OR,5,1);}});
   return M;};}
// 油圧の筒：標準の黄土色でなく、船の色に合わせる
{const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._hr)return M;const G=legGeom();M._hr=1;if(!G.T.hr)return M;const f=G.f,mk=(n,g)=>{const P=[];g(tlE(P));if(M[n]&&M[n].tri)freeMesh(M[n]);M[n]=fillMesh(mkMesh(),P,{});};mk('barrel',E=>E.lathe([0,0,0],'x',[[0,.06*f],[.05,.1*f],[.88,.1*f],[.9,.125*f],[1,.125*f]],i=>i>2?CKH.OR:VLC.IR,14));mk('rod',E=>E.tube([0,0,0],[1,0,0],.05*f,'#b4b6b2',10));return M;};}
/* ================= 見本の組み立て ================= */
const twPc=(a,b,c)=>({c:[a,b,c],p:'solid'}),
 twF=(B,c0)=>(s,o,n,t,a,b,h,c,f)=>B.push({s,o:o.map(r3),n,t,a,b,h,f:!!f,c:c||BKT[s].dc||c0,id:B.length+1}),
 TWD={fr:[[1,0,0],[0,0,-1]],bk:[[-1,0,0],[0,0,1]],up:[[0,1,0],[1,0,0]]};
// 貼った部品だけでは防護力にならないので、壁の裏に装甲板を入れる（ハルシャの軽車両と同じ）
const twWa=A=>{for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){const w=wpFace(0,i,j,d);if(w)SKIN[0].set(i+','+j+','+d,Object.assign({},SKIN[0].get(i+','+j+','+d),{wa:[0,1,2].map(()=>A.slice())}));}};
// ヴァラの六脚戦車：赤いピラミッドを2段に重ねた胴、1段目の正面に鉄扉、頂に帯の大砲
function twVala(){const c=twPc(VLC.R,VLC.CR,VLC.IR);svArt({L:8,W:4,col:VLC.R,rm:[[0,0,7,3,2]],nn:1,it:[['bridge4',6,0,1,{pc:c}],['gunner',4,1,1,{pc:c}],['bed',1,0,0,{pc:twPc('#a5564a',VLC.CR,'#5a4a42')}],['repair',3,0,2],['stove',3,3,0],['generator',1,3,0],['lamp',5,3],['tank',4,2,0]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';
  const B=[],F=twF(B),{fr,bk,up}=TWD,h=roomH(0,3,0),D=.88;
  // 1段目：床から屋根までの斜面。角でぴったり合う（斜面の幅＝車体＋張り出し2つ分）
  const y=h/2-.02,b=h+.12,sl=(D+.22),wd=D*2+.44;F('vl_slope',[8.1,y,2],...fr,4.2+wd,b,sl);F('vl_slope',[-.1,y,2],...bk,4.2+wd,b,sl);for(const s of[1,-1])F('vl_slope',[4,y,s>0?4.1:-.1],[0,0,s],[1,0,0],8.2+wd,b,sl,null,s<0);
  F('vl_gate',[8.5,.56,2],...fr,2.1,1.45,1.0);F('vl_visor',[8.3,h-.36,2],...fr,3.5,.66,.62);F('vl_stair',[-.2,.85,2],...bk,1.9,2.0,1.4);
  // 裾の城壁：斜面の下の端とそろえ、角まで続ける
  for(const s of[1,-1])for(const x of[.6,4,7.4])F('vl_wall',[x,-.44,s>0?4.9:-.9],[0,0,s],[1,0,0],3.39,.95,.3,null,s<0);for(const [x,n] of[[8.9,fr],[-.9,bk]])F('vl_wall',[x,-.44,2],...n,5.78,.95,.3);
  // 屋根：2段目、砲塔、煙突、後ろの隅の塔2つ（前に置くと、横へ向けた大砲に当たる）、管
  F('vl_deck',[4.6,h+.1,2],...up,5.0,3.7,.6);F('vl_gun',[6.35,h+.68,2],...up,6.0,2.4,1.55);F('vl_stack',[1.0,h+.1,2],...up,1.5,.85,1.9);
  for(const z of[.3,3.7])F('vl_tow',[.3,h+.1,z],...up,.8,.8,1.3);
  for(const s of[1,-1])F('vl_pipe',[1.5,y+.02,s>0?4.3:-.3],[0,0,s],[1,0,0],.62,b+.1,1.2,null,s<0);
  twWa(['plates','plates','scrap']);CFG.bk=B;CFG.legs={on:true,t:'vl_tower',sz:2,n:6,at:'side'};buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();}
// チャルカムの二脚車両：小舟の船体に、丸屋根の運転台と波板の船室。水鳥の脚で浅瀬を歩く
function twHeron(){const c=twPc(CKH.H,CKH.W,CKH.OR);svArt({L:5,W:2,col:CKH.W,rm:[[0,0,4,1,2]],nn:1,it:[['bridge2',4,0,1,{pc:c}],['bed',0,0,0,{pc:twPc(CKH.SD,CKH.H,CKH.OR)}],['lamp',2,1]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';
  const B=[],F=twF(B),{fr,bk,up}=TWD,h=roomH(0,2,0);
  F('ck_hull',[2.75,-1.56,1],...up,8.2,3.7,2.2);F('ck_cab',[5.08,h/2+.02,1],...fr,2.5,h+.12,.7,CKH.W);F('ck_dome',[4.0,h+.08,1],...up,2.4,2.4,1.0,CKH.W);
  for(const s of[1,-1]){F('ck_side',[1.3,h/2+.02,s>0?2.22:-.22],[0,0,s],[1,0,0],2.86,h+.04,.55,CKH.W,s<0);F('ck_side',[3.95,h/2+.02,s>0?2.22:-.22],[0,0,s],[1,0,0],2.4,h+.04,.42,CKH.W,s<0);}F('ck_side',[-.22,h/2+.02,1],...bk,2.46,h+.04,.4,CKH.W);
  F('ck_roof',[1.3,h+.04,1],...up,3.2,2.85,.8,CKH.OR);F('ck_gun',[6.05,.0,1],...up,1.6,.85,1.0);F('ck_load',[-.82,.0,1],...up,.8,2.3,.85);F('ck_stern',[-1.24,.0,1],...bk,2.7,1.2,.45);
  F('ck_light',[-.78,.0,-.12],...up,.6,.6,2.2,CKH.W);F('ck_spire',[1.9,h+.7,1.0],...up,.62,.62,2.7,CKH.SD);
  for(const s of[1,-1]){F('ck_net',[3.45,-.1,s>0?2.72:-.72],[0,0,s],[1,0,0],1.5,.85,.3,CKH.OR,s<0);F('ck_fend',[1.05,-.16,s>0?2.74:-.74],[0,0,s],[1,0,0],2.7,.85,.28,CKH.OR,s<0);}
  twWa(['plates','scrap']);CFG.bk=B;CFG.legs={on:true,t:'ck_heron',sz:2,n:2,at:'under'};buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();}
SAMPLEV.vl_six.f=twVala;SAMPLEV.ck_two.f=twHeron;
