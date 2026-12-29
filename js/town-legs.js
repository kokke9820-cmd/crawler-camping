'use strict';
/* ==== ヴァラの六脚戦車・チャルカムの二脚車両：脚と、見本の組み立て（作者の指示 2026-12-29） ====
   部品の表は js/town-walkers.js、形と道具は js/town-form.js。脚の仕組みは js/vehicle-late.js（uaS0・bipMeshes）で、形だけを足す。clan-gear.js・leg-cat.js の後に読む */
Object.assign(LEGT,{vl_tower:{n:'鋳物の盾の脚',sm:'すねを覆う長い盾・鉄の爪の足',ang:[38,-111,-17],len:[2.35,3.35,.3],w:[1.0,1.15,1.1],col:VLC.R,foot:'pad',ua:'vtower',fh:.5}});
{const T={n:'二足・丸い殻の脚',sm:'殻の太もも・細いすね・広い鉄の指',ang:[-80,-55,-35],mid:{l:1.9,b:85},len:[1.2,2.8,.1],w:[.9,.52,.78],col:CKH.W,foot:'claw',bip:'d',fh:.5,hr:1},O=Object.entries(LEGT);for(const[k]of O)delete LEGT[k];for(const[k,v]of O){LEGT[k]=v;if(k==='gd_guard')LEGT.ck_heron=T;}LEG2.add('ck_heron');}
const tlE=P=>ckOn(p=>{P.push(p);},p=>p,1);
/* ---- 厚い盾の脚（ヴァラ） ---- 作者の絵の歩く戦車（IMG_1350〜1352）から：黒い機械の腕、大きなひざの円盤、すねの外側を覆う長い鋳物の盾、内側にむき出しの軸受けの列、鉄の爪の足。
   節の座標：x＝節の先、y＝外（上）側、z＝車両の前後 */
{const on=b=>b==='vtower',mk=P=>arMk(P);
 const _s0=uaS0;uaS0=function(P,b,l,w,col,lv){if(!on(b))return _s0.apply(this,arguments);const n0=P.length,E=mk(P),C=TFC(col),I=TFI,A=tfHull(E,[[-.16*l,iaO(w*.26,w*.2,w*.16,w*.36,-w*.34,w*.38,-w*.46,w*.22)],[.12*l,iaO(w*.36,w*.22,w*.24,w*.42,-w*.4,w*.44,-w*.54,w*.26)],[.62*l,iaO(w*.32,w*.2,w*.2,w*.36,-w*.3,w*.38,-w*.42,w*.24)],[.98*l,iaO(w*.22,w*.16,w*.14,w*.26,-w*.18,w*.26,-w*.26,w*.16)]],I.c);
    for(const s of[1,-1]){const F=A.f(1,1,s);iaMach(F,F.H*.08,F.H*.94,F.L*.03,F.L*.97,701+s,I,{q:w,t:.2,h:.08});for(const x of[.12,.42,.7])E.lathe([l*x,-w*.4,s*w*.36-.07*w],'z',[[0,w*.1],[.02*w,w*.14],[.12*w,w*.14],[.14*w,w*.08]],I.hi,14);E.path([[-.1*l,-w*.36,s*w*.46],[.35*l,-w*.62,s*w*.4],[.85*l,-w*.36,s*w*.32]],w*.045,'#1a1c1d',8,5);}
    const T=tfHull(E,[[-.08*l,iaO(w*.5,w*.2,w*.42,w*.42,w*.12,w*.5,w*.04,w*.4)],[.2*l,iaO(w*.62,w*.24,w*.5,w*.52,w*.1,w*.6,w*.0,w*.46)],[.6*l,iaO(w*.52,w*.22,w*.42,w*.46,w*.08,w*.52,w*.0,w*.4)],[.8*l,iaO(w*.38,w*.16,w*.32,w*.34,w*.1,w*.4,w*.04,w*.32)]],C.c);T.weld([1,2],C.c);T.riv(w*.85,.15,C.hi,(i,k)=>k===3);{const F=T.f(1,-1);tfLid(F,F.H*.2,F.H*.8,F.L*.15,F.L*.85,C,.045);}
    E.hyd([-.05*l,-w*.5,0],[.9*l,-w*.3,0],w*.085,I.lo);tfWear(P,n0,701,col,.45,w*.8);};
 const _j1=uaJ1;uaJ1=function(P,b,w0,w,col,lv){if(!on(b))return _j1.apply(this,arguments);const E=mk(P),C=TFC(col),n0=P.length;arJoint(P,w*.34,w*.72,2,0,TFI.c);for(const s of[1,-1]){const F=E.side(s,w*.4);F.lathe([0,0,0],'x',[[0,w*.36],[w*.06,w*.36],[w*.09,w*.3],[w*.07,w*.24],[w*.07,w*.16],[w*.13,w*.13],[w*.15,w*.06]],i=>i<2?C.c:i<4?TFI.lo:TFI.hi,26);iaRiv(F,[...Array(12)].map((_,i)=>[Math.sin(i*.5236)*w*.315,Math.cos(i*.5236)*w*.315]),w*.065,w*.022,TFI.hi);}tfWear(P,n0,702,col,.35,w*.8);};
 const _s1=uaS1;uaS1=function(P,b,l,w,col,lv,T,d){if(!on(b))return _s1.apply(this,arguments);const n0=P.length;
    // 立てた道具：x＝外へ、y＝上へ（ひざが0、足首が −l）
    const E=mk(P).sub(p=>[-p[1],p[0],p[2]]),C=TFC(col),I=TFI,M=tfHull(E,[[-w*.32,iaO(w*.12,w*.14,-w*.05,w*.24,-l*.86,w*.2,-l*.97,w*.12)],[-w*.2,iaO(w*.2,w*.18,w*.02,w*.32,-l*.88,w*.28,-l*1.0,w*.16)],[w*.22,iaO(w*.2,w*.18,w*.02,w*.32,-l*.88,w*.28,-l*1.0,w*.16)]],I.c);
    for(const s of[1,-1]){const F=M.f(1,1,s);iaMach(F,F.H*.03,F.H*.97,F.L*.04,F.L*.96,711+s,I,{q:w,t:.19,h:.09});
      // 内側の軸受けの列：大きな円盤と、間をつなぐ板
      E.pl([[-w*.5,-w*.32],[-w*.3,-w*.32],[-w*.26,-l*.9],[-w*.42,-l*.9]],s*w*.2-(s<0?w*.07:0),s*w*.2+(s>0?w*.07:0),I.lo,.02,.01);for(let i=0;i<5;i++){const y=-w*.36-(l*.9-w*.36)*i/4.2,x=-w*(.41-.018*i),r=w*(.15-.012*i);E.lathe([x,y,s*w*.27],'z',[[0,r],[s*w*.05,r],[s*w*.07,r*.8],[s*w*.05,r*.68],[s*w*.05,r*.4],[s*w*.09,r*.3],[s*w*.1,r*.12]],k=>k<2?I.hi:k<4?I.dk:'#6f5c48',16);}}
    E.hyd([-w*.44,-w*.12,0],[-w*.4,-l*.86,0],w*.07,I.lo);for(const s of[1,-1])E.path([[-w*.34,-w*.1,s*w*.12],[-w*.58,-l*.36,s*w*.14],[-w*.36,-l*.74,s*w*.12]],w*.036,'#1a1c1d',8,5);
    // 盾：上はひざの上まで。真ん中の筋から左右へ斜めに落ちる厚い鋳物。下へ細くなる
    const O=k=>[[w*.8,w*.26],[w*.66,w*.5],[w*.2,w*.66],[-l*.3,w*.7],[-l*.66,w*.62],[-l*.9,w*.52],[-l*.99,w*.36]].map(([y,z])=>[-l*.2+(y+l*.2)*(k+(1-k)*.35),z*k]),S=tfHull(E,[[w*.06,O(.96)],[w*.26,O(1)],[w*.5,O(.92)],[w*.68,O(.6)],[w*.72,O(.34)]],C.c);S.riv(w*.85,.16,C.hi,(i,k)=>i===0||k===6);
    {const F=S.fr();F.panel(-l*.6,w*.2,-w*.2,w*.2,.035,C.hi,.012,.07);iaBox4(F,-l*.6,w*.2,-w*.2,w*.2,.055,.022,C.lo,.035);for(const y of[-l*.2,-l*.4])F.panel(y-.012,y+.012,-w*.2,w*.2,.038,C.dk,.001,.002);for(let i=0;i<3;i++)F.panel(-l*.53+i*.09,-l*.53+i*.09+.04,-w*.13,w*.13,.04,'#1a1c1b',.002,.004);}
    // 斜めの面に、丸頭の太い鋲。わきに箱と灯り
    for(const s of[1,-1]){const F=S.f(2,2,s),G=S.f(2,3,s);for(const Q of[F,G])for(const v of[.25,.75])Q.lathe([.0,Q.H*v,Q.L*.5],'x',[[0,.075*w],[.02,.075*w],[.045*w,.06*w],[.075*w,.03*w],[.08*w,0]],C.hi,12);
      const x=s*w*.72;E.cbox(w*.04,-l*.42,Math.min(x-w*.1,x+w*.1),w*.38,-l*.1,Math.max(x-w*.1,x+w*.1),.04,C.lo);const H=E.side(s,w*.82);iaEye(H,-l*.18,w*.21,w*.075,s>0?'#c98a3a':'#9fb2b6',{d:w*.05});iaEdge(Object.assign(H.at(0,-l*.42,w*.04),{H:l*.32,L:w*.34}),w*.8,.12,C.hi);H.at(0,0,0).panel(-l*.38,-l*.27,w*.1,w*.32,.02,C.dk,.004,.02);}
    for(const k of[1,2])for(const s of[1,-1]){const F=S.f(k,3,s),y=F.H*.62;F.panel(y,y+.16*w,.0,F.L,.03,'#b3a287',.004,.004);}{const F=S.fr();}
    // 盾の上のつり環
    E.path([[w*.3,w*.76,-w*.1],[w*.3,w*.92,-w*.1],[w*.3,w*.92,w*.1],[w*.3,w*.76,w*.1]],w*.032,I.hi,7,2);
    E.lathe([0,-l*1.0,0],'y',[[-w*.14,w*.2],[-w*.1,w*.33],[w*.02,w*.33],[w*.05,w*.26],[w*.16,w*.24]],i=>i===1||i===2?I.hi:I.lo,22);tfWear(P,n0,703,col,.5,w*.8);};
 const _j2=uaJ2;uaJ2=function(P,b,w,col){if(!on(b))return _j2.apply(this,arguments);arJoint(P,w*.2,w*.56,1,0,TFI.c);};
 const _s2=uaS2;uaS2=function(P,b,l,w,col){if(!on(b))return _s2.apply(this,arguments);mk(P).lathe([-.12*w,0,0],'x',[[0,.24*w],[.04*w,.28*w],[l*.6,.24*w],[l+.14*w,.32*w]],TFI.lo,20);};
 const _f=uaFoot;uaFoot=function(P,b,q,fh,col){if(!on(b))return _f.apply(this,arguments);const n0=P.length,E=mk(P),C=TFC(col),I=TFI;
   // 台：八角の鋳物。4本の太い爪を斜めに張る
   const R=(k,y)=>[...Array(8)].map((_,i)=>{const a=(i+.5)/8*TAU;return[Math.cos(a)*k*q,y*fh,Math.sin(a)*k*q];});E.rings([R(.5,-.96),R(.62,-.86),R(.62,-.5),R(.46,-.2),R(.36,.12),R(.3,.3)],C.c);E.lathe([0,0,0],'y',[[-.1*fh,.42*q],[.02*fh,.45*q],[.1*fh,.42*q]],I.hi,20);iaRiv(E.up(0),[...Array(8)].map((_,i)=>[Math.cos((i+.5)*.785)*q*.54,Math.sin((i+.5)*.785)*q*.54]),-.34*fh,.035*q,I.hi);
   for(let i=0;i<4;i++){const F=E.yaw(45+i*90),W=.2*q;F.prof([[.34*q,-.22*fh],[.62*q,-.18*fh],[.92*q,-.42*fh],[1.12*q,-.8*fh],[1.14*q,-1.0*fh],[.4*q,-1.0*fh]],-W,W,I.c,.04*q,.04*q);F.prof([[.5*q,-.14*fh],[.66*q,-.08*fh],[.9*q,-.3*fh],[1.0*q,-.52*fh],[.88*q,-.5*fh],[.6*q,-.3*fh]],-W*1.16,W*1.16,C.c,.03*q,.03*q);
     F.tube([.5*q,-.36*fh,-W*1.3],[.5*q,-.36*fh,W*1.3],.09*q,I.hi,12);for(const s of[-1,1])F.cbox(.96*q,-.96*fh,s*W*.55-.05*q,1.2*q,-.74*fh,s*W*.55+.05*q,.015,I.hi);F.tube([.3*q,.12*fh,0],[.72*q,-.2*fh,0],.055*q,I.hi,10);}
   tfWear(P,n0,704,col,.4,q*.8);};
 const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._vt)return M;const G=legGeom();if(!on(G.T.ua))return M;M._vt=1;if(G.under)return M;const f=G.f,o=-G.out,P=[],E=mk(P),C=TFC(G.T.col);
   // 付け根：車体に張り付く鋳物の台と、回る大きな輪
   E.cbox(-.62*f,-.56*f,o-.05*f,.62*f,.56*f,o+.14*f,.09*f,C.lo);E.lathe([0,0,o+.1*f],'z',[[0,.54*f],[.1*f,.54*f],[.12*f,.46*f],[.2*f,.46*f],[.22*f,.4*f],[.5*f,.34*f]],i=>i<2?C.c:i===3?TFI.hi:TFI.c,26);iaRiv(E.side(1,o+.2*f),[...Array(12)].map((_,i)=>[Math.sin(i*.5236)*.5*f,Math.cos(i*.5236)*.5*f]),0,.03*f,TFI.hi);iaRiv(E.side(1,o+.14*f),[[-.46,-.52],[-.46,.52],[.46,-.52],[.46,.52]].map(p=>p.map(v=>v*f)),0,.04*f,TFI.hi);
   if(M.mount&&M.mount.tri)freeMesh(M.mount);M.mount=fillMesh(mkMesh(),P,{});const st=(n,g)=>{const q=[];g(mk(q));if(M[n]&&M[n].tri)freeMesh(M[n]);M[n]=fillMesh(mkMesh(),q,{});};st('barrel',E=>E.lathe([0,0,0],'x',[[0,.07*f],[.05,.115*f],[.88,.115*f],[.9,.14*f],[1,.14*f]],i=>i>2?TFI.hi:TFI.c,14));st('rod',E=>E.tube([0,0,0],[1,0,0],.06*f,'#a9aaa2',10));return M;};}
/* ---- 殻の二脚（チャルカム） ---- 作者の絵の二脚（IMG_1190・1193）から：太ももは丸い殻、中の節は黒い機械、すねは前に殻を当てた細い柱、足は幅の広い鉄の指。
   節の座標：x＝節の先、y＝前、z＝外 */
{const _b=bipMeshes;bipMeshes=function(G){const M=_b(G),T=G.T;if(!T.hr||M.hr)return M;M.hr=1;const{len,w}=G,k=w[0]/T.w[0]*1.3,fh=G.fh/(G.toeS||1),W=TFC(T.col),C=TFC(CKH.H),I=TFI,set=(n,f)=>{const P=[];f(arMk(P),P);if(M[n]&&M[n].tri)freeMesh(M[n]);M[n]=fillMesh(mkMesh(),P,{});},sh=(P,S,a0,a1,o)=>gdShell(P,'',S.map(q=>[q[0],q[1]*k,q[2]*k,(q[3]||0)*k]),a0,a1,Object.assign({e:.8,k:.05*k,k2:26,nv:16,nu:8,wear:0},o)),
    disc=(E,r,d,c)=>{E.lathe([0,0,-d],'z',[[0,r*.7],[.05*k,r],[2*d-.05*k,r],[2*d,r*.7]],I.c,24);for(const s of[1,-1]){E.lathe([0,0,s*d*.97],'z',[[0,r*.9],[s*.06*k,r*.88],[s*.08*k,r*.72],[s*.05*k,r*.62],[s*.05*k,r*.4],[s*.12*k,r*.34],[s*.13*k,r*.14]],i=>i<2?c.c:i<4?I.lo:I.hi,24);iaRiv(E.side(s,d),[...Array(10)].map((_,i)=>[Math.sin(i*TAU/10)*r*.8,Math.cos(i*TAU/10)*r*.8]),.08*k,.026*k,I.hi);}};
   // 太もも：上下に重なる2枚の丸い殻と、外側の点検のふた
   set('s0',(E,P)=>{const l=len[0];E.cbox(-.1*l,-.3*k,-.26*k,1.0*l,.26*k,.26*k,.08*k,I.c);for(const s of[1,-1])iaMach(E.side(s,.26*k),-.26*k,.22*k,.0,.95*l,871+s,I,{q:k,t:.12,h:.08});
     sh(P,[[-.3*l,.42,.4],[-.05*l,.6,.52],[.35*l,.62,.54],[.68*l,.5,.46]],-118,118,{c:W.c});sh(P,[[.5*l,.6,.55],[.75*l,.62,.56],[1.0*l,.54,.5],[1.18*l,.36,.38]],-112,112,{c:C.c});
     for(const s of[1,-1]){const F=E.side(s,.52*k);F.panel(-.2*k,.26*k,.02*l,.42*l,.05*k,W.hi,.015*k,.07*k);iaBox4(F,-.2*k,.26*k,.02*l,.42*l,.06*k,.02*k,W.lo,.06*k);tfHand(F.at(.05*k,0,0),.04*k,.22*l,.16*k);}
     {const F=E.up(.6*k);F.panel(-.12*l,.42*l,-.27*k,.27*k,.09*k,W.c,.03*k,.09*k);iaBox4(F,-.12*l,.42*l,-.27*k,.27*k,.07*k,.024*k,W.hi,.09*k);for(let i=0;i<3;i++)F.panel((.0+i*.1)*l,(.045+i*.1)*l,-.14*k,.14*k,.097*k,I.dk,.002,.003);F.panel(.62*l,.98*l,-.24*k,.24*k,.07*k,C.hi,.025*k,.08*k);iaBox4(F,.62*l,.98*l,-.24*k,.24*k,.06*k,.022*k,C.c,.07*k);}
     for(const s of[1,-1]){const F=E.side(s,.54*k);F.panel(-.12*k,.16*k,.7*l,.98*l,.05*k,C.hi,.014*k,.05*k);iaBox4(F,-.12*k,.16*k,.7*l,.98*l,.05*k,.02*k,C.c,.05*k);}E.hyd([-.05*l,-.5*k,0],[.95*l,-.46*k,0],.075*k,I.lo);
     E.path([[-.1*l,-.36*k,.2*k],[.4*l,-.6*k,.2*k],[1.0*l,-.4*k,.16*k]],.05*k,I.dk,9,4);E.path([[-.1*l,-.36*k,-.16*k],[.45*l,-.54*k,-.18*k],[1.0*l,-.36*k,-.16*k]],.04*k,'#6b5546',9,4);tfWear(P,0,71,T.col,.4,k);});
   // 中の節：黒い機械の柱、前に厚い殻の守り、後ろに油圧2本
   set('sm',(E,P)=>{const l=G.lm,H=tfHull(E,[[-.05*l,iaO(.2*k,.14*k,.1*k,.24*k,-.16*k,.24*k,-.26*k,.14*k)],[.3*l,iaO(.24*k,.15*k,.14*k,.27*k,-.18*k,.27*k,-.3*k,.15*k)],[.8*l,iaO(.18*k,.12*k,.1*k,.21*k,-.12*k,.21*k,-.2*k,.12*k)],[1.03*l,iaO(.14*k,.1*k,.08*k,.18*k,-.1*k,.18*k,-.16*k,.1*k)]],I.c);
     for(const s of[1,-1]){for(const i of[0,1]){const F=H.f(i,1,s);iaMach(F,F.H*.08,F.H*.92,F.L*.06,F.L*.94,881+i*2+s,I,{q:k,t:.13,h:.07});}E.hyd([.02*l,-.34*k,s*.16*k],[.9*l,-.24*k,s*.12*k],.062*k,I.lo);}
     sh(P,[[.12*l,.36,.32],[.3*l,.43,.36],[.62*l,.38,.32],[.84*l,.27,.26]],-88,88,{c:W.c});{const F=E.up(.4*k);F.panel(.32*l,.58*l,-.12*k,.12*k,.05*k,C.c,.012*k,.05*k);for(let i=0;i<3;i++)F.panel((.37+i*.07)*l,(.4+i*.07)*l,-.085*k,.085*k,.057*k,I.dk,.002,.003);}tfWear(P,0,72,T.col,.4,k);});
   // すね：前に細長い殻、後ろは黒い柱と衝撃を受ける筒
   set('s1',(E,P)=>{const l=len[1];E.lathe([0,0,0],'x',[[-.02*l,.18*k],[.05*l,.22*k],[.4*l,.17*k],[.9*l,.13*k],[1.0*l,.16*k]],I.c,14);for(const x of[.2,.42,.62,.8])E.lathe([x*l,0,0],'x',[[0,.17*k],[.02*k,.205*k],[.1*k,.205*k],[.12*k,.17*k]],I.hi,14);
     sh(P,[[.03*l,.3,.28],[.1*l,.38,.33],[.36*l,.32,.28],[.52*l,.25,.23]],-105,105,{c:W.c,nu:10});sh(P,[[.46*l,.3,.27],[.56*l,.3,.27],[.78*l,.22,.21],[.9*l,.17,.18]],-100,100,{c:C.c,nu:10});
     {const F=E.up(.36*k);F.panel(.13*l,.33*l,-.1*k,.1*k,.035*k,W.hi,.01*k,.05*k);}for(const s of[1,-1]){E.pl([[.12*l,.05*k],[.34*l,.04*k],[.32*l,-.16*k],[.14*l,-.2*k]],s*.31*k-.025*k,s*.31*k+.025*k,C.c,.03*k,.01*k);iaRiv(E.side(s,.335*k),[[-.1,.16],[-.09,.3],[.0,.16],[.0,.31]].map(([y,x])=>[y*k,x*l]),0,.02*k,I.hi);}
     E.hyd([.08*l,-.3*k,0],[.84*l,-.2*k,0],.075*k,I.lo);for(const x of[.1,.82])E.cbox(x*l-.05*k,-.3*k,-.09*k,x*l+.05*k,-.08*k,.09*k,.015*k,I.hi);E.path([[.05*l,-.16*k,.16*k],[.4*l,-.3*k,.18*k],[.88*l,-.14*k,.1*k]],.03*k,I.dk,8,4);tfWear(P,0,73,T.col,.4,k);});
   set('s2',E=>{E.tube([-.05*k,0,0],[len[2],0,0],.15*k,I.c,14);});
   set('hip',E=>disc(E,.46*k,.5*k,C));set('jk',E=>disc(E,.4*k,.42*k,W));set('j1',E=>disc(E,.34*k,.34*k,C));set('j2',E=>disc(E,.23*k,.26*k,W));
   {const o=-(G.out+G.rl+.1);set('house',E=>E.lathe([0,0,0],'x',[[o,.4*k],[o+.06*k,.54*k],[o+.2*k,.54*k],[o+.24*k,.46*k],[-.5*k,.42*k],[-.44*k,.5*k],[-.34*k,.5*k],[-.3*k,.36*k]],i=>i<3?I.hi:i===5||i===6?C.c:I.c,24));}
   // 足：原点は足首、地面は y＝−fh。前へ広い指3本、後ろへ1本。指は節ごとの厚い板
   set('foot',(E,P)=>{const g=-fh,q=w[2]*1.15;E.lathe([0,g*.62,0],'y',[[0,.3*q],[-g*.12,.34*q],[-g*.42,.28*q],[-g*.7,.17*q]],i=>i<1?I.c:C.c,18);iaRiv(E.up(g*.5),[...Array(8)].map((_,i)=>[Math.cos(i*.785+.4)*.3*q,Math.sin(i*.785+.4)*.3*q]),0,.03*q,I.hi);
     const toe=(a,l,b,c)=>{const F=E.yaw(a),B=b*q;F.prof([[.1*q,g*.45],[.5*l*q,g*.52],[.62*l*q,g*.66],[.62*l*q,g*1.0],[.16*q,g*1.0]],-B*.8,B*.8,I.c,.03*q,.03*q);F.prof([[.2*q,g*.34],[.46*l*q,g*.4],[.58*l*q,g*.58],[.5*l*q,g*.74],[.2*q,g*.62]],-B,B,c,.035*q,.04*q);F.tube([.62*l*q,g*.74,-B*.95],[.62*l*q,g*.74,B*.95],-g*.2,I.hi,12);F.prof([[.6*l*q,g*.6],[.82*l*q,g*.68],[l*q,g*.92],[l*q,g*1.0],[.6*l*q,g*1.0]],-B*.86,B*.86,W.lo,.03*q,.04*q);for(const s of[-1,1])F.cbox(.9*l*q,g*1.0,s*B*.5-.05*q,1.06*l*q,g*.84,s*B*.5+.05*q,.01,I.hi);iaRiv(F.up(g*.38),[[.3*q,-B*.7],[.3*q,B*.7],[.44*l*q,-B*.7],[.44*l*q,B*.7]],0,.026*q,I.hi);F.tube([.06*q,g*.1,0],[.44*l*q,g*.5,0],.05*q,I.hi,9);};
     toe(0,1.75,.25,C.c);toe(-42,1.55,.21,C.c);toe(42,1.55,.21,C.c);toe(180,1.05,.21,C.c);tfWear(P,0,74,CKH.H,.4,q);});
   return M;};}
// 油圧の筒：標準の黄土色でなく、機械の鉄の色に合わせる
{const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._hr)return M;const G=legGeom();M._hr=1;if(!G.T.hr)return M;if(G.under){const P=[],E=arMk(P),f=G.f,d=G.drop;E.lathe([0,0,0],'y',[[.12*f,.5*f],[.0,.62*f],[-.12*f,.62*f],[-.15*f,.5*f],[-d*.7,.42*f],[-d,.3*f]],i=>i===1?TFI.hi:TFI.c,24);iaRiv(E.up(-.13*f),[...Array(10)].map((_,i)=>[Math.cos(i*.628)*.56*f,Math.sin(i*.628)*.56*f]),0,.03*f,TFI.dk);if(M.mount&&M.mount.tri)freeMesh(M.mount);M.mount=fillMesh(mkMesh(),P,{});}const f=G.f,mk=(n,g)=>{const P=[];g(tlE(P));if(M[n]&&M[n].tri)freeMesh(M[n]);M[n]=fillMesh(mkMesh(),P,{});};mk('barrel',E=>E.lathe([0,0,0],'x',[[0,.06*f],[.05,.1*f],[.88,.1*f],[.9,.125*f],[1,.125*f]],i=>i>2?TFI.hi:TFI.c,14));mk('rod',E=>E.tube([0,0,0],[1,0,0],.05*f,'#a9aaa2',10));return M;};}
// ここで取り替えた形にも、部分の名前（lz）を付ける。名前がないと、部分ごとの大きさ・動き・角度が効かず、脚を選んだときに止まる（2026-12-29 に、街の車両の脚で起きた）
{const tag=f=>function(){LZKEEP++;let M;try{M=f.apply(this,arguments);}finally{LZKEEP--;}if(M&&!M._lt){M._lt=1;for(const k in M)if(M[k]&&M[k].tri!=null&&!M[k].lz)M[k].lz=k;}return M;};buildLegMeshes=tag(buildLegMeshes);bipMeshes=tag(bipMeshes);}
/* ================= 見本の組み立て ================= */
const twPc=(a,b,c)=>({c:[a,b,c],p:'solid'});
// 貼った部品だけでは防護力にならないので、壁の裏に装甲板を入れる（ハルシャの軽車両と同じ）
const twWa=A=>{for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){const w=wpFace(0,i,j,d);if(w)SKIN[0].set(i+','+j+','+d,Object.assign({},SKIN[0].get(i+','+j+','+d),{wa:[0,1,2].map(()=>A.slice())}));}};
// ヴァラの六脚戦車
function twVala(){const c=twPc(VLC.R,'#b9a88a',TFI.c);svArt({L:7,W:4,col:VLC.R,rm:[[0,0,6,3,2]],nn:1,it:[['bridge4',5,0,1,{pc:c}],['gunner',3,1,1,{pc:c}],['bed',1,0,0,{pc:twPc('#8a6a5e','#b9a88a','#5a4a42')}],['repair',2,0,2],['kitchen',2,3,0],['generator',0,3,0],['lamp',4,3],['tank',3,2,0]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';CFG.marker=false;const B=[];for(const k of['vl_slope','vl_wall','vl_pipe'])for(const s of[1,-1])twSet(B,k,2,s);twSet(B,'vl_tow',2,1);for(const k of['vl_gate','vl_deck','vl_visor','vl_gun','vl_stack','vl_stair'])twSet(B,k,2,1);
  twWa(['plates','plates','scrap']);CFG.bk=B;CFG.legs={on:true,t:'vl_tower',sz:2,n:6,at:'side'};buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();}
// チャルカムの二脚車両
function twHeron(){const c=twPc(CKH.H,CKH.W,TFI.c);svArt({L:4,W:2,col:CKH.W,rm:[[0,0,3,1,2]],nn:1,it:[['bridge2',3,0,1,{pc:c}],['bed',0,0,0,{pc:twPc('#a89a7c',CKH.H,'#5a4a42')}],['lamp',2,1]].filter(q=>ITEMS[q[0]])});
  CFG['endT']={N:{off:1},R:{off:1}};CFG.nose='none';CFG.marker=false;const B=[];for(const k of['ck_hull','ck_net','ck_dome','ck_cab','ck_roof','ck_gun','ck_stern','ck_light','ck_spire'])twSet(B,k,1,1);for(const s of[1,-1]){twSet(B,'ck_side',1,s);twSet(B,s>0?'ck_load':'ck_fend',1,s);}
  twWa(['plates','scrap']);CFG.bk=B;CFG.legs={on:true,t:'ck_heron',sz:2,n:2,at:'under',ro:.75};buildTrack();FY=isUnder()?effClear()+.9:Math.max(effClear()+.9,TK.top+.12);rebuildOcc();}
SAMPLEV.vl_six.f=twVala;SAMPLEV.ck_two.f=twHeron;
