'use strict';
/* ==== 土蜘蛛の脚と通じる腕 ==== 作者の指示 2026-12-29「土蜘蛛の脚と通じるデザインで腕パーツを作る、設置はこっちでやるので腕の項目に追加しておいて」
   ・節の形「鋳物の盾」（LSEG の tsuchi。腕だけ）：上腕と前腕は、脚（ua_tsuchi）の太ももとすねの形をそのまま使う（uaS0・uaS1）。脚の形を直すと、腕も一緒に変わる
   ・先端2つ：「鋳物の大バサミ」（tsclaw）と「鋳物の突き爪」（tsspike）。突き爪は、カニの脚の先のような1本の長い爪
   ・この先端を選ぶと、節の形も自動で「鋳物の盾」になる（ほかの先端に替えると、前の節の形へ戻る）。節の形は、ほかの先端とも組み合わせられる
   決まり：LSEG は脚の節の一覧にも使うので、tsuchi は一覧に出ない形で登録し、腕の画面にだけボタンを足す（脚の節には形が無いため）
   clan-plus.js のすぐ後に読む */
Object.defineProperty(LSEG,'tsuchi',{value:{n:'鋳物の盾',sm:'リンクの列と丸い盾'},enumerable:false});
const TSA={col:'#80483c',k:{tsclaw:1,tsspike:1},on:false,prev:null};
/* ---- 節・関節・肩 ---- */
{// 遠くから見る軽い形：小さい部品を省く
 const far=(P,n0,q)=>{if(!ARLITE)return;const K=P.splice(n0).filter(p=>{const a=[9e9,9e9,9e9],b=[-9e9,-9e9,-9e9];for(const f of p.faces)for(const v of f.v)for(let i=0;i<3;i++){a[i]=Math.min(a[i],v[i]);b[i]=Math.max(b[i],v[i]);}return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>q;});for(const p of K)P.push(p);};
 // どこから見ても写らない面を省く（表は js/clan-arm-vis.js の CAVIS。形を変えて面の数が合わなくなると、省かずに全部描く。作り直しは D:\Documents\voxel-tools\buggy_raid\t\avis.js）
 const vis=(P,n0,k)=>{const Q=P.slice(n0);let n=0,i=0;for(const p of Q)n+=p.faces.length;k+=(ARLITE?'_l:':':')+n;if(TSA.rec){TSA.rec(k,Q);return;}const t=typeof CAVIS!=='undefined'&&CAVIS[k];if(!t)return;const b=CAVIS[k].b||(CAVIS[k]={b:Uint8Array.from(atob(t),c=>c.charCodeAt(0))}).b;P.length=n0;for(const p of Q){p.faces=p.faces.filter(()=>{const q=b[i>>3]>>(i&7)&1;i++;return q;});if(p.faces.length)P.push(p);}};
 const _s=armSeg;armSeg=function(P0,st,len,w,f,col,lv,sz,i,cov){if(st!=='tsuchi')return _s.apply(this,arguments);/* 太さ1の腕で作ってから、腕の大きさに広げる（大きさが違っても細部の数が同じになり、見えない面の表が使える） */const P=[];len/=f;w/=f;lv=3;const n0=P.length,E=tgE(P),C=tgC(TSA.col),I=TGI;
   if(i){uaS1(P,'tsuchi',len,w,shadeHex(TSA.col,.98),lv);
     // 手首を受ける輪
     E.lathe([len-w*.36,0,0],'x',[[0,w*.2],[w*.03,w*.34],[w*.14,w*.36],[w*.17,w*.3],[w*.3,w*.3]],k=>k===1?I.hi:I.c,20);}
   else{uaS0(P,'tsuchi',len,w,TSA.col,lv);
     // 肩を上げる油圧2本の受け：殻の上の台と耳
     for(const s of[1,-1]){const x=len*.6,y=w*.62,z=s*w*.25,b=w*.12;tfLite(()=>{E.cbox(x-b*1.7,y-w*.2,z-b*1.1,x+b*1.7,y-b*.55,z+b*1.1,b*.2,C.lo);for(const g of[1,-1])E.pl([[x-b*1.2,y-b*.7],[x-b*.6,y+b*.6],[x+b*.6,y+b*.6],[x+b*1.2,y-b*.7]],z+g*w*.1-b*.2,z+g*w*.1+b*.2,I.c,b*.1,b*.06);E.tube([x,y,z-w*.15],[x,y,z+w*.15],b*.42,I.hi,10);E.lathe([x,y,z],'z',[[-w*.07,b*.5],[-w*.03,b*.75],[w*.03,b*.75],[w*.07,b*.5]],I.lo,12);});}}
   far(P,n0,w*.3);vis(P,n0,'s'+i);P0.push(...clawScale(P,f));};
 // 関節：どの向きに曲げてもすき間が開かない丸い芯と、脚のひざと同じ大きな円盤
 const _j=arJoint;arJoint=function(P,r,w,sz,acc,col){if(!TSA.on)return _j.apply(this,arguments);const n0=P.length,E=tgE(P),I=TGI,R=w*(acc?.47:.42);
   E.lathe([0,0,0],'z',[...Array(11)].map((_,i)=>{const t=-1+i/5;return[t*R,Math.max(.001,R*Math.sqrt(Math.max(0,1-t*t)))];}),i=>i===4||i===5?I.c:I.lo,22);
   if(acc)uaJ1(P,'tsuchi',w,w,TSA.col,3);else uaJ2(P,'tsuchi',w,TSA.col);far(P,n0,w*.3);};
 const _m=armMount;armMount=function(P,p,f,col){return _m.call(this,P,p,f,TSA.on?TSA.col:col);};
 const _n=armNeck;armNeck=function(P,nl,f,col,sz){return _n.call(this,P,nl,f,TSA.on?TSA.col:col,sz);};
 const _t=armTool2;armTool2=function(P,k,F,col,...a){return _t.call(this,P,k,F,TSA.on||TSA.k[k]?TSA.col:col,...a);};
 const _a=armMeshes;armMeshes=function(p){if(p.st!=='tsuchi')return _a.apply(this,arguments);TSA.on=true;try{const M=_a.apply(this,arguments);if(!M.ts){M.ts=1;
     // 装甲は、盾の外へ出る太さにする
     if(M.la){const a0=p.la||'',a1=p.la1==='none'?'':p.la1||a0;M.la=[a0?armLaMesh(a0,0,M.len[0],M.w[0]*1.22):null,a1?armLaMesh(a1,1,M.len[1],M.w[1]*1.7):null];}}return M;}finally{TSA.on=false;}};
 // 肘の油圧と、関節をまたぐ外の管は描かない（盾を突き抜けるため。油圧と管は節の内側にある）
 const _r=armRam;armRam=function(M,m0){if(M.ts&&m0===M.barrel)return;return _r.apply(this,arguments);};
 const _h=armHose;armHose=function(M){if(M.ts)return;return _h.apply(this,arguments);};
 /* ---- 先端 ---- x＝先へ、y＝上、z＝横。手首の輪は半径 .4。盾の殻は上、機械は内側、というのは脚と同じ */
 const ss=[1,-1],flip=(Q,x,y)=>gpMap(Q,v=>[v[0]+x,y-v[1],v[2]],n=>[n[0],-n[1],n[2]]),mv=(Q,x,y)=>gpMap(Q,v=>[v[0]+x,v[1]+y,v[2]],n=>n),
  SO=C=>({c:C.c,k:0,k2:0,nv:18,e:.66,lip:.05,gu:0}),
  wrist=(P,E,C)=>{const I=TGI;E.lathe([0,0,0],'x',[[0,.3],[.02,.36],[.1,.36],[.12,.31],[.16,.31],[.17,.42],[.21,.44],[.29,.44],[.32,.4],[.32,.3]],i=>i<3?I.hi:i<5?I.dk:i<8?C.c:I.lo,26);iaRiv(E.sub(p=>[.3+p[0],p[1],p[2]]),[...Array(10)].map((_,i)=>[Math.sin(i*TAU/10)*.38,Math.cos(i*TAU/10)*.38]),.05,.02,I.hi);},
  // 歯：建設機械の替え歯。口金と、欠けた形の刃
  tooth=(E,x,y,a,l,b)=>{const c=Math.cos(a),s=Math.sin(a),T=(u,v)=>[x+u*c-v*s,y+u*s+v*c];E.pl([T(-b*1.15,-.05),T(b*1.15,-.05),T(b*.95,l*.36),T(-b*.95,l*.36)],-.1,.1,TGI.c,.012,.01);E.pl([T(-b*.85,l*.3),T(b*.85,l*.3),T(b*.45,l*.82),T(b*.05,l),T(-b*.5,l*.76)],-.07,.07,'#aaa592',.02,.012);},
  // 1本の指：上に鋳物の盾、下に機械と替え歯。L＝長さ
  finger=(sd,C,A,B,T,o)=>{const P=[],E=tgE(P),I=TGI,n=A.length-1,L=A[n][0];tfLite(()=>{
    const H=tfHull(E,B,I.lo);for(const s of ss)for(let i=0;i<B.length-1;i++){const F=H.f(i,1,s);iaMach(F,F.H*.08,F.H*.92,F.L*.04,F.L*.96,sd+i*2+s,I,{q:.6,t:.22,h:.05});}
    const F=gdShell(P,'',A,-104,104,{...SO(C),nu:12,wear:6});for(const[x,y,a,l,b]of T)tooth(E,x,y,a,l,b);
    // 先の爪：鋼の厚い先
    {const e=A[n-1],g=A[n];E.rings([[e[0]-.12,e[1]*.62,e[2]*.62,e[3]-.02],[g[0],g[1]*1.0+.03,g[2]*.95+.03,g[3]-.02],[g[0]+.2,.07,.06,g[3]-.12],[g[0]+.3,.012,.012,g[3]-.2]].map(([x,a,b,c])=>[...Array(12)].map((_,i)=>{const t=i*TAU/12;return[x,c+Math.sin(t)*a,Math.cos(t)*b];})),i=>i?'#b9b3a0':'#8f8a7a');}
    // 盾の上：重ね板・丸い座・とげ・ホース
    const R=cpR(P.slice(),E,C,I,.003);R.plate('+y',L*.16,L*.44,-.15,.15,{gap:.025,h:.03,k:.04,rb:.014,st:.16,c:C.hi});R.plate('+y',L*.5,L*.74,-.11,.11,{h:.025,k:.03,rb:.012,st:.14,c:C.c});for(const s of ss)R.pipe('+y',[[L*.06,s*.2],[L*.3,s*.21],[L*.62,s*.16]],.018,{c:s>0?'#20262b':'#6b5546',st:.28});for(const m of R.miss)CPM.push(['腕'+sd,...m]);
    for(const[u,v,k]of o.pk)tgPk(tgOn(E,F,u,v),.2*k,.045*Math.sqrt(k),-1);
    tfWear(P,0,sd,TSA.col,.5,.55);});return P;};
 const C=tgC(TSA.col),I=TGI;
 Object.assign(arTip,{
  /* 大バサミ：丸い盾をかぶった太い手のひら。上の指が大きな円盤の軸で開き、下の指は手のひらと一体 */
  tsclaw(P){const E=tgE(P),n0=P.length,jp=[1.42,.2];tfLite(()=>{wrist(P,E,C);
    const H=tfHull(E,[[.28,iaO(.3,.16,.16,.3,-.18,.3,-.32,.16)],[.55,iaO(.42,.22,.2,.36,-.26,.36,-.44,.2)],[1.2,iaO(.4,.2,.18,.34,-.3,.34,-.46,.2)],[1.52,iaO(.12,.16,.02,.28,-.3,.28,-.42,.16)]],I.lo);for(const s of ss)for(const i of[0,1,2]){const F=H.f(i,1,s);iaMach(F,F.H*.06,F.H*.94,F.L*.04,F.L*.96,1201+i*2+s,I,{q:.8,t:.22,h:.07});}
    // 手のひらの盾：2枚の重ね
    const B=gdShell(P,'',[[.94,.42,.5,.04],[1.12,.5,.56,.04],[1.36,.44,.5,.02],[1.56,.24,.36,-.02]],-100,100,{...SO(C),nu:7,wear:4}),A=gdShell(P,'',[[.24,.3,.36,.04],[.36,.52,.54,.04],[.66,.62,.66,.04],[1.02,.6,.68,.04]],-112,112,{...SO(C),nu:9,wear:7});
    {const X=tgOn(E,A,.55,.5);tfLid(X,-.18,.18,-.16,.16,C,.03);tfHand(X.at(.03,0,0),0,0,.14,I.hi);}for(const v of[.18,.82])tgOn(E,A,.6,v).lathe([0,0,0],'x',[[0,.13],[.035,.13],[.05,.1],[.02,.07],[.02,0]],i=>i<2?C.hi:i<3?C.lo:I.dk,16);
    for(const[Q,u,v,k]of[[A,.42,.34,1.5],[A,.36,.68,1.1],[A,.84,.3,1],[A,.88,.7,1.3],[B,.55,.4,.9]])tgPk(tgOn(E,Q,u,v),.22*k,.05*Math.sqrt(k),-1);
    // 上の指の軸：左右の大きな円盤
    for(const s of ss)E.pl([[1.05,-.3],[1.5,-.22],[1.66,.1],[1.6,.34],[1.42,.42],[1.2,.36],[1.04,.1]],s>0?.36:-.44,s>0?.44:-.36,I.c,.04,.02);E.tube([jp[0],jp[1],-.46],[jp[0],jp[1],.46],.12,I.hi,14);tgDs(E,jp[0],jp[1],.44,.25,C.c,10);
    // 指を閉じる油圧：盾の両わき
    for(const s of ss){E.hyd([.5,-.2,s*.42],[1.24,-.2,s*.42],.06,I.c);E.path([[.3,.1,s*.34],[.5,-.02,s*.5],[.9,-.04,s*.52],[1.18,.02,s*.46]],.03,s>0?'#20262b':'#6b5546',9,5);}
    {const R=cpR(P.slice(n0),E,C,I,.003);for(const s of ss)R.plate('+y',.42,.9,...(s>0?[.24,.5]:[-.5,-.24]),{gap:s>0?.03:0,h:.03,k:.06,rb:.015,st:.2,c:C.c});R.bun('+y',[[.34,.06],[.44,.2],[1.0,.2],[1.14,.12]],.02,2,{cs:['#20262b','#6b5546'],st:.3});for(const m of R.miss)CPM.push(['手のひら',...m]);}
    tfWear(P,n0,1211,TSA.col,.6,.6);});
   // 下の指（上下を返す）
   for(const p of flip(finger(1221,C,[[0,.24,.3,.02],[.3,.32,.34,.02],[.75,.28,.29,.0],[1.15,.2,.2,-.06],[1.42,.11,.12,-.15]],[[-.1,iaO(.16,.14,.08,.22,-.08,.22,-.14,.14)],[.7,iaO(.14,.12,.06,.19,-.08,.19,-.13,.12)],[1.34,iaO(-.02,.05,-.08,.09,-.16,.09,-.2,.05)]],[[.34,-.12,Math.PI,.2,.09],[.62,-.11,Math.PI,.26,.1],[.9,-.12,Math.PI+.08,.2,.085],[1.14,-.15,Math.PI+.15,.16,.07]],{pk:[[.3,.34,1.1],[.34,.68,.9],[.62,.62,.8]]}),1.36,-.34))P.push(p);
   // 上の指
   const J=[];{const Q=finger(1241,C,[[-.3,.12,.24,.0],[-.12,.36,.36,.02],[.28,.42,.38,.03],[.85,.36,.32,.02],[1.35,.25,.22,-.06],[1.68,.13,.13,-.2]],[[-.12,iaO(.2,.16,.1,.25,-.08,.25,-.15,.16)],[.8,iaO(.18,.13,.08,.21,-.08,.21,-.14,.13)],[1.58,iaO(-.04,.05,-.1,.1,-.2,.1,-.25,.05)]],[[.42,-.12,Math.PI,.22,.1],[.74,-.12,Math.PI,.3,.11],[1.06,-.14,Math.PI+.1,.22,.09],[1.34,-.18,Math.PI+.2,.17,.075]],{pk:[[.34,.5,1.9],[.3,.27,1.1],[.36,.74,1.2],[.62,.36,1],[.74,.62,.8]]});for(const p of mv(Q,.1,.1))J.push(p);}
   return{tip:3.1,jaw:J,jp};},
  /* 突き爪：脚の先のような1本の長い爪。丸い盾を3段に重ね、先は鋼 */
  tsspike(P){const E=tgE(P),n0=P.length;tfLite(()=>{wrist(P,E,C);
    const H=tfHull(E,[[.28,iaO(.26,.16,.14,.28,-.18,.28,-.3,.16)],[.7,iaO(.34,.18,.16,.32,-.22,.32,-.38,.18)],[1.7,iaO(.24,.14,.1,.23,-.18,.23,-.3,.13)],[2.5,iaO(.06,.08,-.02,.13,-.16,.13,-.23,.07)]],I.lo);for(const s of ss)for(const i of[0,1,2]){const F=H.f(i,1,s);iaMach(F,F.H*.06,F.H*.94,F.L*.03,F.L*.97,1261+i*2+s,I,{q:.7,t:.22,h:.06});}
    // 先の鋼：前へ少し下がる長い爪
    E.rings([[2.2,.17,.15,-.05],[2.62,.17,.15,-.1],[3.05,.12,.1,-.2],[3.42,.055,.05,-.34],[3.66,.008,.008,-.48]].map(([x,a,b,c])=>[...Array(14)].map((_,i)=>{const t=i*TAU/14;return[x,c+Math.sin(t)*a,Math.cos(t)*b];})),i=>i?'#b9b3a0':'#8f8a7a');E.lathe([2.56,-.09,0],'x',[[0,.16],[.02,.2],[.09,.2],[.11,.165]],I.hi,20);
    const D=gdShell(P,'',[[1.72,.3,.32,.02],[1.95,.34,.35,.01],[2.3,.27,.28,-.03],[2.6,.2,.2,-.08]],-108,108,{...SO(C),nu:8,wear:4}),B=gdShell(P,'',[[.94,.42,.46,.05],[1.15,.48,.51,.05],[1.5,.43,.47,.04],[1.88,.4,.45,.03]],-110,110,{...SO(C),nu:8,wear:5}),A=gdShell(P,'',[[.22,.28,.36,.04],[.36,.52,.55,.05],[.66,.62,.66,.05],[1.06,.57,.65,.05]],-112,112,{...SO(C),nu:9,wear:7});
    {const X=tgOn(E,A,.58,.5);tfLid(X,-.16,.16,-.15,.15,C,.03);tfHand(X.at(.03,0,0),0,0,.13,I.hi);}for(const v of[.18,.82])tgOn(E,A,.58,v).lathe([0,0,0],'x',[[0,.13],[.035,.13],[.05,.1],[.02,.07],[.02,0]],i=>i<2?C.hi:i<3?C.lo:I.dk,16);{const X=tgOn(E,B,.62,.5);for(let i=0;i<4;i++)X.panel(-.12,.12,-.16+i*.09,-.12+i*.09,.03,I.dk,.002,.006);}
    for(const[Q,u,v,k]of[[A,.36,.5,2],[A,.44,.27,1.3],[A,.4,.72,1.2],[B,.4,.32,1.1],[B,.5,.7,.9],[D,.36,.5,.9],[D,.6,.3,.6]])tgPk(tgOn(E,Q,u,v),.22*k,.05*Math.sqrt(k),-1);
    // 突く力を出す油圧2本：爪の下
    for(const s of ss){E.hyd([.42,-.36,s*.17],[2.05,-.28,s*.1],.065,I.c);E.path([[.3,-.06,s*.34],[.6,-.3,s*.4],[1.2,-.28,s*.34],[1.8,-.2,s*.26]],.028,s>0?'#20262b':'#6b5546',9,5);}for(const x of[.48,1.2,2.0])E.cbox(x-.05,-.46,-.24,x+.05,-.22,.24,.02,I.c);
    {const R=cpR(P.slice(n0),E,C,I,.003);for(const s of ss){R.plate('+y',.42,.92,...(s>0?[.24,.5]:[-.5,-.24]),{gap:s>0?.03:0,h:.03,k:.06,rb:.015,st:.2,c:C.c});R.plate('+y',1.18,1.7,...(s>0?[.17,.35]:[-.35,-.17]),{gap:s>0?0:.03,h:.028,k:.05,rb:.014,st:.2,c:C.hi});}R.bun('+y',[[.98,.05],[1.3,.0],[1.84,.03],[2.1,.06]],.018,2,{cs:['#20262b','#6b5546'],st:.3});for(const m of R.miss)CPM.push(['突き爪',...m]);}
    tfWear(P,n0,1271,TSA.col,.6,.6);});return{tip:3.66};}});
 for(const k in TSA.k){const f=arTip[k];arTip[k]=function(P){const n=P.length,o=f.apply(this,arguments);far(P,n,.16);vis(P,n,k);if(o.jaw){far(o.jaw,0,.16);vis(o.jaw,0,k+'J');}return o;};}}
/* 先端の装甲をかぶせる所（手のひらだけ。指と爪は空ける） */
Object.assign(arPalm,{tsclaw:[[[.34,.04,.56,.56],[.66,.06,.64,.68],[1.0,.06,.62,.7]]],tsspike:[[[.34,.04,.54,.56],[.66,.06,.63,.67],[1.02,.06,.58,.66]]]});
/* ---- 名前（仮）・並び・強さ。値段は js/price.js の arm ---- */
Object.assign(ARMK,{tsclaw:{n:'鋳物の大バサミ',sm:'近接・はさむ'},tsspike:{n:'鋳物の突き爪',sm:'近接・突く'}});
{const o=Object.assign({},ARMK),ks=[];for(const k in o){if(TSA.k[k])continue;ks.push(k);if(k==='claw')ks.push('tsclaw','tsspike');}for(const k in o)delete ARMK[k];for(const k of ks)ARMK[k]=o[k];}
Object.assign(MLK,{tsclaw:{d:48,p:110,cd:.9},tsspike:{d:44,p:170,cd:1}});
/* ---- 腕の画面 ---- 節の形のボタンを、今ある節の形の最後に足す */
{const add=(h,re,b)=>{let i=-1,m;const r=new RegExp(re,'g');while(m=r.exec(h))i=m.index;if(i<0)return h;const j=h.indexOf('</button>',i)+9;return h.slice(0,j)+b+h.slice(j);},D=LSEG.tsuchi;
 const _e=EXTTABS['腕'];EXTTABS['腕']=function(){return add(_e.apply(this,arguments),'data-armst="',`<button class="it${ARMSEL.st==='tsuchi'?' on':''}" data-armst="tsuchi">${D.n}<small>${D.sm}</small></button>`);};
 const _h=selgHtml;selgHtml=function(){const h=_h.apply(this,arguments);if(!SELG||SELG.kind!=='arm')return h;const S=armSelP();return S?add(h,'data-sx="ast:',SB('ast:tsuchi','',D.n,null,S.P[S.k].st==='tsuchi')):h;};
 const _g=selgBind;selgBind=function(box){const r=_g.apply(this,arguments);if(!SELG||SELG.kind!=='arm')return r;for(const k in TSA.k){const b=box.querySelector(`[data-sx="ak:${k}"]`);if(b)b.onclick=e=>{e.stopPropagation();selgSet(p=>{p.k=k;p.st='tsuchi';},`先端を「${ARMK[k].n}」、節を「${D.n}」の形にしました`);};}return r;};
 const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);
   document.querySelectorAll('[data-armk]').forEach(b=>{const f=b.onclick,k=b.dataset.armk;if(f)b.onclick=function(){if(TSA.k[k]){if(ARMSEL.st!=='tsuchi'){TSA.prev=ARMSEL.st;ARMSEL.st='tsuchi';}}else if(TSA.prev!=null){ARMSEL.st=TSA.prev;TSA.prev=null;}return f.apply(this,arguments);};});
   document.querySelectorAll('[data-armcs]').forEach(b=>{const f=b.onclick;if(f)b.onclick=function(){if(TSA.prev!=null){ARMSEL.st=TSA.prev;TSA.prev=null;}return f.apply(this,arguments);};});
   document.querySelectorAll('[data-armst]').forEach(b=>{const f=b.onclick;if(f)b.onclick=function(){TSA.prev=null;return f.apply(this,arguments);};});return r;};
 const _v=vehUiReset;vehUiReset=function(){if(TSA.prev!=null){ARMSEL.st=TSA.prev;TSA.prev=null;}return _v.apply(this,arguments);};}
