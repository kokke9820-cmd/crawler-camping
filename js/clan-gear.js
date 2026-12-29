'use strict';
/* ==== 漠族の特徴の武器と足（作者の指示 2026-12-29「それぞれの勢力の特徴の武器を追加します。死海の鋭く長い棘のバンパー、黒の手の骨のような連装砲、土蜘蛛の高く長い脚」） ====
   ・死海漠族の「長い棘のバンパー」はラムの1種類なので、js/ram.js（数字）と js/ram-art.js（形）の spine にある
   ・黒漠族の「骨の手の連装砲」（w_kbone）：人さし指と中指が2門の砲身、ほかの指は折り曲げた骨の手。登録は絵の砲塔（T8N）と同じ
   ・土蜘蛛漠族の「高く長い脚」（ua_tsuchi）：ひざが車体よりずっと高い、細いカニの脚。脚の仕組みは今までの多脚と同じ
   どの車両にも付けられる。ram.js の後・leg-cat.js と price.js の前に読む */
// 骨1本：両はしがふくらみ、真ん中が細い。P＝通る点、r＝太さ
function kbBone(E,P,r,c,o){o=o||{};const D=wmCv(P,4),K=[[0,.72],[.05,1.16],[.12,1.3],[.2,1.08],[.36,.78],[.62,.74],[.8,1.0],[.88,1.24],[.95,1.18],[1,.74]];wmTb(E,K.map(([t])=>rmMid(D,t)),i=>r*K[i][1]*(1+((o.e||1)-1)*K[i][0]),c,o.n||12);return D;}
/* ---- 骨の手の連装砲。x＝砲の向き、y＝上、z＝横 ---- */
const KBH={ax:[-.1,.8],f(R,E,C,S){const J='#232426',Q='#3a3d40',St='#7d8385';
  // 台：回る輪・首・左右の支え
  wpL(R,[0,0,0],'y',[[.1,.6,Q],[.16,.6,Q],[.17,.52,J],[.3,.46,J],[.31,.54,C.c],[.38,.54,C.c]],28);for(let i=0;i<10;i++){const F=R.yaw(i*36).at(.5,0,0);F.cbox(-.04,.16,-.03,.06,.32,.03,.01,C.lo);}
  for(const s of[1,-1]){R.pl([[-.42,.34],[.24,.34],[.12,.72],[.02,.92],[-.22,.92],[-.34,.72]],s*.5-.05,s*.5+.05,C.lo,.05,.012);R.lathe([-.1,.8,s*.55-.03],'z',[[0,.15],[.02,.17],[.05,.17],[.07,.12]],St,18);for(const [x,y] of[[-.3,.42],[.12,.42]])R.tube([x,y,s*.55],[x,y,s*.575],.022,St,6);}
  // 手のひら：黒い砲尾の箱を、手の甲の骨5本がおおう
  E.cbox(-.62,.6,-.42,.26,.98,.42,.09,J);for(const s of[1,-1]){E.cbox(-.78,.66,s*.22-.13,-.6,.92,s*.22+.13,.04,Q);E.tube([-.8,.79,s*.22],[-.77,.79,s*.22],.08,St,14);for(let i=0;i<4;i++)E.cbox(-.5+i*.17,.7,s*.42-.012,-.41+i*.17,.88,s*.42+.012,.006,Q);}
  // 手首の小さな骨：丸い塊を2列
  [[-.6,-.34,.115],[-.62,-.12,.125],[-.62,.11,.12],[-.58,.33,.13],[-.44,-.3,.1],[-.45,.0,.115],[-.43,.27,.105]].forEach(([x,z,r],i)=>{const n=7;E.rings([[-1,.3],[-.72,.78],[0,1],[.7,.8],[1,.34]].map(([h,k])=>[...Array(n)].map((_,q)=>{const a=q*TAU/n+i;return[x+Math.cos(a)*r*k*1.05,1.0+h*r*.72,z+Math.sin(a)*r*k];})),[C.c,C.hi,C.lo][i%3]);});
  // 腕の骨2本：後ろへ短く折れて、折れ口が見える
  for(const [z,l,r] of[[-.17,.36,.088],[.19,.3,.075]]){wmTb(E,[[-.6,1.0,z],[-.7,1.0,z*1.04],[-.78,.99,z*1.08],[-.66-l*.8,.97,z*1.12],[-.62-l,.96,z*1.14]],i=>r*[1.2,1.25,.9,.82,.9][i],C.c,12);E.lathe([-.62-l-.012,.96,z*1.14],'x',[[0,r*.62],[.02,r*.62]],'#5a3a30',10);}
  // 手の甲の骨：手首から指の付け根へ
  const kn=[[.2,.9,-.56],[.3,.97,-.25],[.3,.97,.25],[.12,.9,.56]];[[-.36,-.3],[-.36,-.1],[-.36,.1],[-.34,.29]].forEach(([x,z],i)=>kbBone(E,[[x,1.02,z],[(x+kn[i][0])/2,1.08,(z+kn[i][2])/2],kn[i]],i%3?.085:.07,i%2?C.c:C.hi));
  // 砲身＝2本の指：鋼の芯の上に、節の骨が3つ。骨のすき間に関節の輪が見える
  for(const s of[1,-1]){const z=s*.25,y=.8;E.lathe([.2,y,z],'x',[[0,.17],[.14,.17],[.15,.12],[1.9,.095]],k=>k<2?Q:J,18);
    for(const [a,b,r] of[[.36,1.02,.158],[1.07,1.6,.138],[1.65,2.06,.122]]){const l=b-a,K=[[0,.8],[.05,1.1],[.13,1.22],[.24,1.06],[.4,.84],[.62,.82],[.8,1.04],[.9,1.2],[.97,1.1],[1,.82]];E.smooth(()=>E.rings(K.map(([t,k])=>[...Array(18)].map((_,q)=>{const u=q*TAU/18,e=1+.16*Math.max(0,Math.sin(u))*(k>1?1:.2);return[a+l*t,y+Math.sin(u)*r*k*e,z+Math.cos(u)*r*k*1.06];})),C.c));
      // 骨の裂け目と、上の筋
      wmTb(E,[[a+l*.3,y+r*.83,z+r*.2],[a+l*.45,y+r*.86,z+r*.05],[a+l*.58,y+r*.83,z+r*.16]],()=>.007,C.dk,4);wmTb(E,[[a+l*.34,y+r*.3,z+s*r*.84],[a+l*.52,y+r*.14,z+s*r*.88],[a+l*.66,y+r*.24,z+s*r*.84]],()=>.006,C.dk,4);}
    // 節の間の関節：締め輪とピン
    for(const x of[1.045,1.625]){E.lathe([x-.035,y,z],'x',[[0,.12],[.01,.142],[.06,.142],[.07,.12]],St,16);E.tube([x,y,z-.17],[x,y,z+.17],.03,St,8);}
    // 指先：骨の爪のような制退器と、砲口
    E.lathe([2.04,y,z],'x',[[0,.11],[.03,.13],[.09,.132],[.1,.108],[.14,.108],[.15,.13],[.24,.118],[.27,.1]],k=>k===3||k===4?J:C.hi,18);wpBore(E,2.31,y,z,.072);for(const q of[1,-1])E.cbox(2.14,y-.03,z+q*.1-.012,2.18,y+.03,z+q*.1+.012,.004,J);
    // 砲身の下の受け：反動を止める筒
    E.tube([.18,y-.2,z],[.86,y-.2,z],.05,Q,12);E.tube([.86,y-.2,z],[1.0,y-.2,z],.03,St,10);E.cbox(.9,y-.24,z-.05,.97,y-.08,z+.05,.012,Q);}
  E.cbox(.88,.76,-.14,.98,.84,.14,.015,Q);
  // ほかの指：右は小指と薬指、左は親指。下へ折り曲げて台をつかむ
  const fin=(P,r,cl)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=i===P.length-2;if(!L)kbBone(E,[a,b],r*(1-.13*i),i%2?C.hi:C.c,{n:10});else wmTb(E,[0,.1,.3,.6,.85,1].map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]),k=>r*[.8,1.05,.8,.6,.36,.03][k],cl||C.hi,10);E.tube([a[0],a[1],a[2]-r*1.05],[a[0],a[1],a[2]+r*1.05],r*.62,J,10);}};
  fin([[.24,.88,-.58],[.68,.86,-.66],[.86,.56,-.68],[.7,.3,-.66]],.078);fin([[-.02,.84,-.64],[.32,.76,-.8],[.44,.48,-.82],[.3,.26,-.78]],.064);
  kbBone(E,[[-.42,.98,.34],[-.18,.93,.6]],.085,C.hi);fin([[-.16,.92,.62],[.3,.98,.78],[.72,1.14,.72],[.92,1.24,.6]],.088);
  // 手の甲の上：装甲の小さな板と、装てん口のふた
  E.cbox(-.22,.98,-.1,.1,1.0,.1,.008,Q);wpLid(E,-.06,1.0,0,.09,.3,Q);
}};
{const _p=paintApply;paintApply=function(P,v,o){return _p.call(this,P&&P.some(p=>p&&p.kb)?P.filter(p=>!p.kb):P,v,o);};}
{const k='w_kbone',n='骨の手の連装砲',fn='kb_hand',D=KBH,st={r:780,d:62,p:150,f:.34,v:800,s:.0045,k:'he'},wt=6.5;
 TURNFN[fn]=function(cx,cz,top,B,U,it){const S=wszOf(it),a=clamp(+(it&&it.el)||0,-30,60)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),[px,py]=D.ax,T=p=>[cx+p[0]*S,top+p[1]*S,cz-p[2]*S],n0=U.length,C0=iaCol(),b0=B.length;w4ring(cx,cz,top,B,S);for(let i=b0;i<B.length;i++)B[i].kb=1;
   D.f(ckOn(p=>{U.push(p);},T,S),ckOn(p=>{U.push(p);},p=>T([px+(p[0]-px)*c-(p[1]-py)*s,py+(p[0]-px)*s+(p[1]-py)*c,p[2]]),S),C0,S);
   // 塗装が着くのは骨だけ。砲尾・関節・台の鉄は元の色のまま
   const own=new Set(Object.values(C0).map(v=>polyFace([[0,0,0],[1,0,0],[0,1,0]],v,[0,0,-1]).c.join()));for(let i=n0;i<U.length;i++)if(U[i].faces.length&&!own.has(U[i].faces[0].c.join()))U[i].kb=1;
   iaWear(U,n0,iaSd(k),{q:Math.sqrt(S),k:.35});};
 T8N[k]=[n,fn,st,wt];ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:2,d:2,col:'#7d8a5c',wt,pw:1,cf:0,wsz:1,t8:1,turn:{fn,anim:'turret'}};WSTAT[k]=st;ELEVOK.add(fn);EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
/* ---- 高く長い脚：ひざが高く上がり、細いすねが遠くへ下りて、先は爪1本で立つ。節の座標：x＝節の先、y＝外（上）側、z＝車両の前後 ---- */
Object.assign(LEGT,{ua_tsuchi:{n:'高く長い脚',sm:'高いひざ・細いカニの脚',ang:[60,-128,-18],len:[2.7,5.2,.9],w:[.58,.44,.36],col:'#9c2519',foot:'pad',ua:'tsuchi',fh:.62}});
const TGJ='#34130f',tgE=P=>ckOn(p=>{P.push(p);},p=>p,1),tgC=c=>({c,hi:shadeHex(c,1.14),lo:shadeHex(c,.8),dk:shadeHex(c,.55),tp:mixHex(c,'#f0d9a8',.72)});
// 甲羅の節：断面は上がとがった卵形。S＝[[x, 太さ, 外へのずれ],…]
const tgSeg=(E,S,c,n)=>{n=n||14;return E.rings(S.map(([x,r,o])=>[...Array(n)].map((_,i)=>{const a=i*TAU/n,k=1+.24*Math.pow(Math.max(0,Math.sin(a)),3);return[x,(o||0)+Math.sin(a)*r*k*1.08,Math.cos(a)*r*.84];})),c);};
// とげ：面から生える反った針。先は薄い色
const tgTh=(E,p,d,l,r,C)=>{const q=[0,1,2].map(i=>p[i]+d[i]*l*.55),e=[p[0]+d[0]*l+l*.3,p[1]+d[1]*l,p[2]+d[2]*l];wmTb(E,[p,q,e],i=>r*[1,.6,.05][i],i=>i?C.tp:C.lo,6);};
// 甲羅の細かいぶつぶつ
const tgBump=(E,x0,x1,R,n,sd,C)=>{const r=t9Rn(sd);for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),a=.2+r()*2.74,h=R(x),s=h*(.05+r()*.06),m=[x,Math.sin(a)*h*1.1,Math.cos(a)*h*.86];E.tube(m,[m[0],m[1]+Math.sin(a)*s*.8,m[2]+Math.cos(a)*s*.8],s,i%3?C.hi:C.tp,5);}};
{const on=b=>b==='tsuchi';
 const _s0=uaS0;uaS0=function(P,b,l,w,col,lv){if(!on(b))return _s0.apply(this,arguments);const E=tgE(P),C=tgC(col);
   // 根元の短い節と、膜の関節
   tgSeg(E,[[-.16*w,.3*w],[.0,.44*w],[.3*w,.5*w],[.52*w,.42*w]],C.lo);tgSeg(E,[[.44*w,.33*w],[.66*w,.33*w]],TGJ,12);
   // 長い節：真ん中がふくらみ、先のふちが厚い
   const R=x=>{const t=clamp((x-.6*w)/(l-.6*w),0,1);return w*(.36+.17*Math.sin(Math.PI*Math.min(1,t*1.15+.02)));};tgSeg(E,[.6*w,.72*w,l*.38,l*.55,l*.74,l*.9].map((x,i)=>[x,i?R(x):w*.3]),C.c);tgSeg(E,[[l*.88,w*.36],[l*.91,w*.45],[l*.965,w*.45],[l*.985,w*.36]],C.hi);
   for(const s of[1,-1]){wmTb(E,[.3,.5,.7,.86].map(t=>[l*t,R(l*t)*.5,s*R(l*t)*.8]),i=>w*[.02,.05,.05,.02][i],C.tp,5);
     for(let i=0;i<4;i++){const x=l*(.34+i*.15);tgTh(E,[x,-R(x)*.7,s*R(x)*.45],[.1,-.86,s*.5],w*(.2+.05*(i%2)),w*.055,C);}}
   for(let i=0;i<6;i++){const x=l*(.3+i*.118);tgTh(E,[x,R(x)*1.12,(i%2?-1:1)*w*.05],[.25,.96,(i%2?-1:1)*.14],w*(.34+.16*((i*3)%4)/3),w*.085,C);}
   tgBump(E,l*.28,l*.86,R,16+lv*4,41,C);};
 const _j1=uaJ1;uaJ1=function(P,b,w0,w,col,lv){if(!on(b))return _j1.apply(this,arguments);const E=tgE(P),C=tgC(col);
   // ひざ：暗い膜の玉を、左右の丸い甲羅と、上のとがった殻がはさむ
   E.lathe([0,0,-w*.44],'z',[[0,w*.2],[w*.08,w*.36],[w*.3,w*.42],[w*.58,w*.42],[w*.8,w*.36],[w*.88,w*.2]],TGJ,18);for(const s of[1,-1]){const F=E.side(s,w*.4);F.lathe([0,0,0],'x',[[0,w*.36],[w*.06,w*.34],[w*.12,w*.24],[w*.15,w*.1]],k=>k<2?C.c:C.hi,18);}
   for(const [y,z,h] of[[.34,0,.62],[.3,.2,.4],[.3,-.2,.4]])tgTh(E,[-.05*w,y*w,z*w],[.12,.95,z],h*w,w*.12,C);};
 const _s1=uaS1;uaS1=function(P,b,l,w,col,lv,T,d){if(!on(b))return _s1.apply(this,arguments);const E=tgE(P),C=tgC(col);
   const k=l*.3,R=x=>x<k?w*(.42+.08*Math.sin(Math.PI*clamp(x/k,0,1))):w*(.4-.17*clamp((x-k)/(l-k),0,1));
   // ひざ下の短い節（手根節）と、長い節
   tgSeg(E,[[.12*w,w*.3],[.22*w,w*.42],[k*.5,w*.48],[k*.86,w*.44],[k*.93,w*.5],[k*.985,w*.42]],C.hi);tgSeg(E,[[k*.95,w*.32],[k*1.05,w*.32]],TGJ,12);
   tgSeg(E,[[k*1.02,w*.33],[k*1.08,w*.42],[l*.5,R(l*.5),w*.05],[l*.7,R(l*.7),w*.06],[l*.88,R(l*.88),w*.02],[l*.94,w*.33],[l*.985,w*.3]],C.c);
   for(const s of[1,-1]){wmTb(E,[.36,.52,.7,.88].map(t=>[l*t,R(l*t)*.45,s*R(l*t)*.82]),i=>w*[.02,.045,.04,.02][i],C.tp,5);for(let i=0;i<7;i++){const x=l*(.38+i*.082);tgTh(E,[x,-R(x)*.8,s*R(x)*.35],[.2,-.9,s*.38],w*(.18+.04*(i%2)),w*.045,C);}}
   for(let i=0;i<3;i++){const x=k*(.3+i*.25);tgTh(E,[x,w*.5,0],[.2,.97,0],w*(.34+.1*(i%2)),w*.08,C);}
   for(let i=0;i<8;i++){const x=l*(.36+i*.072);tgTh(E,[x,R(x)*1.14+w*.04,(i%2?-1:1)*w*.04],[.3,.94,(i%2?-1:1)*.16],w*(.24+.14*((i*5)%3)/2),w*.065,C);}
   tgBump(E,k*1.1,l*.9,R,20+lv*4,43,C);};
 const _j2=uaJ2;uaJ2=function(P,b,w,col){if(!on(b))return _j2.apply(this,arguments);const E=tgE(P);E.lathe([0,0,-w*.34],'z',[[0,w*.16],[w*.1,w*.32],[w*.34,w*.36],[w*.58,w*.32],[w*.68,w*.16]],TGJ,14);};
 const _s2=uaS2;uaS2=function(P,b,l,w,col){if(!on(b))return _s2.apply(this,arguments);const E=tgE(P),C=tgC(col);tgSeg(E,[[.06*l,w*.28],[.16*l,w*.42],[.5*l,w*.38],[1.0*l,w*.3],[1.06*l,w*.2]],C.lo);for(const s of[1,-1])for(let i=0;i<2;i++)tgTh(E,[l*(.3+i*.36),0,s*w*.3],[.35,-.2,s*.9],w*.24,w*.06,C);tgTh(E,[l*.4,w*.42,0],[.3,.95,0],w*.34,w*.08,C);};
 // 足：地面へ刺さる爪1本と、支えの小さな爪2本。上は節の先を包む
 const _f=uaFoot;uaFoot=function(P,b,q,fh,col){if(!on(b))return _f.apply(this,arguments);const E=tgE(P),C=tgC(col);wmTb(E,[[0,fh*.24,0],[0,fh*.05,0],[q*.03,-fh*.3,0],[q*.05,-fh*.66,0],[q*.02,-fh,0]],i=>q*[.26,.33,.25,.14,.035][i],i=>[C.lo,C.c,C.hi,C.tp][i],12);
   for(const [x,z] of[[.5,.36],[.5,-.36],[-.62,0]])wmTb(E,[[x*q*.2,-fh*.16,z*q*.2],[x*q*.72,-fh*.42,z*q*.72],[x*q,-fh*.98,z*q]],i=>q*[.13,.1,.02][i],i=>i?C.tp:C.lo,8);};
 // 車体の横に付ける受け：青い軸の代わりに、根元の甲羅
 const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._ts)return M;const G=legGeom();if(!on(G.T.ua))return M;M._ts=1;if(G.under)return M;const f=G.f,o=-G.out,P=[],K=T8K(0,0,0,P,1,0,0,0),C=tgC(G.T.col),D=K.fc([0,0,o+.2*f],[1,0,0],[0,1,0],[0,0,1]);
   D.poly(D.ci(0,0,.66*f,10),-.26*f,.03*f,C.lo,null,.92);D.poly(D.ci(0,0,.5*f,16),.03*f,.16*f,C.c,null,.84);for(let q=0;q<8;q++)D.bolt(Math.cos(q*.785+.2)*.57*f,Math.sin(q*.785+.2)*.57*f,.03*f,.04*f);K.cy([0,0,o+.3*f],[0,0,.24*f],.27*f,TGJ,16);
   if(M.mount&&M.mount.tri)freeMesh(M.mount);M.mount=fillMesh(mkMesh(),P,{});return M;};}

