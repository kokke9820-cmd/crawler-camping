'use strict';
/* ==== 前まわりと足回り22種類の作り直し（作者の指示 2026-12-24「複雑でディティールの多い造形にブラッシュアップして」） ====
   バンパー6（長い傾斜・多面・反応装甲・トラック鼻・そり型・流線）／舳先3／側面の砲／泥よけ8／装甲床4（平板の形のとき）。
   名前・保存データ・大きさ・重さは前のまま。att-std.js の後、start.js の前に読む（起動の組み立てで使う）。道具は ends-kit.js・crane-kit.js・warm-std.js。 */
// 4つの角の板：面から t だけ厚みを出し、ふちを面取りしてボルトを打つ。ref＝内側の点
function qPl(E,q,ref,o){o=o||{};const d=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=v=>Math.hypot(v[0],v[1],v[2])||1e-6,u=v=>{const k=l(v);return v.map(x=>x/k);},a=d(q[0],q[2]),b=d(q[1],q[3]);let n=u([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);const c=[0,1,2].map(i=>(q[0][i]+q[1][i]+q[2][i]+q[3][i])/4),r=d(ref,c);if(n[0]*r[0]+n[1]*r[1]+n[2]*r[2]<0)n=n.map(x=>-x);
  const inn=(Q,m)=>Q.map((p,i)=>{const e=d(p,Q[(i+1)%4]),f=d(p,Q[(i+3)%4]),x=Math.min(m,l(e)*.4),y=Math.min(m,l(f)*.4),e1=u(e),f1=u(f);return[0,1,2].map(k=>p[k]+e1[k]*x+f1[k]*y);}),up=(Q,h)=>Q.map(p=>[0,1,2].map(k=>p[k]+n[k]*h));
  const m=o.m==null?.015:o.m,t=o.t||.03,B=inn(q,m),W=o.bv==null?Math.min(.014,t*.5):o.bv;E.rings([up(B,-.012),up(B,t-W),up(inn(B,W),t)],o.c||'#888');
  const at=(s,v,h)=>[0,1,2].map(k=>{const x=B[0][k]+(B[1][k]-B[0][k])*s,y=B[3][k]+(B[2][k]-B[3][k])*s;return x+(y-x)*v+n[k]*(t+(h||0));});
  if(o.r){const I=inn(B,o.e||o.r*3),st=o.st||.3;for(let i=0;i<4;i++){const p=I[i],e=d(p,I[(i+1)%4]),k=Math.max(1,Math.round(l(e)/st));if(l(e)<o.r*4)continue;for(let j=0;j<k;j++){const z=[0,1,2].map(x=>p[x]+e[x]*j/k+n[x]*t);E.tube([0,1,2].map(x=>z[x]-n[x]*.006),[0,1,2].map(x=>z[x]+n[x]*o.r*.75),o.r,o.bc||WMC.sl,6);}}}
  return{at,n,B};}
/* ---------------- バンパー ---------------- */
{const {X,G,G2,S,RB,AM,LT}=ENC,N=ENX.N,ss=[-1,1];
const wears=(F,x,y,z0,z1,n,seed,c)=>{const R=t9R(seed);for(let i=0;i<n;i++){const z=z0+(z1-z0)*R(),l=.03+R()*.09;F.panel(y-.006-R()*.012,y+.008,Math.max(z0,z-l),Math.min(z1,z+l),.003,c,.001,.01,x);}};
const shk=(F,y,w,k)=>{for(const s of w>.7?ss:[0])F.shackle(y,s*Math.min(w*.62,1.35),k);};
const horns=(K,w,b)=>{for(const s of w>.7?ss:[0]){const z=s*Math.min(w*.62,1.35);K.cbox(-.03,.42,z-.09,b,.53,z+.09,.02,G);K.prof([[.02,.43],[b*.7,.43],[.02,.3]],z-.012,z+.012,G,0,.003);}};
const pods=(K,b,y,w,n,r,c,m)=>{if(w<.55)return;for(const s of ss){const hw=r*1.25*n+.07,z=s*(w-(m||.16)-hw);K.cbox(b-.3,y-.14,z-hw,b+.02,y+r*2.7,z+hw,.03,c);K.sub(p=>[p[0]+b,p[1],p[2]]).pod(y+r*1.35,z,n,r,c,{s});K.path([[b-.28,y+r,z-s*hw*.4],[b-.4,y+r*.8,z-s*hw*.6],[b-.42,y-.04,z-s*hw*.7]],.014,X,6,3);}};

N.glacis2=(K,w,c)=>{K.prof([[-.02,1.55],[-.02,.5],[.9,.5,.05],[2.33,.95,.03],[2.43,1.09,.04],[.24,1.61,.03]],-w,w,c.M,.03,.04);const F=K.face(2.4,1.12,.26,1.612),B=K.face(.96,.522,2.3,.945),L=F.L;horns(K,w,1.0);
  // 上：2段に重ねた装甲。上の段は下の段へかぶさる
  F.cells(-w+.08,w-.08,1.15,(l,r,i)=>{F.panel(.2,L*.53,l+.015,r-.015,.035,i%2?c.M:c.L,.012,.05);F.bolts(.26,L*.53-.12,l+.075,r-.075,.035,.3,.016,G);});
  F.cells(-w+.14,w-.14,1.3,(l,r,i,n)=>{F.panel(L*.5,L-.1,l+.015,r-.015,.065,i%2?c.L:c.M,.018,.05);F.bolts(L*.5+.06,L-.16,l+.075,r-.075,.065,.32,.017,G);const P=F.sub(p=>[p[0]+.065,p[1],p[2]]);if(i===(n>>1)&&r-l>.7){P.hatch(L*.6,L*.6+.42,(l+r)/2-.27,(l+r)/2+.27,c.D);for(const q of[-.17,0,.17]){P.cbox(-.01,L*.6+.45,(l+r)/2+q-.06,.075,L*.6+.53,(l+r)/2+q+.06,.012,X);P.panel(L*.6+.462,L*.6+.468,(l+r)/2+q-.045,(l+r)/2+q+.045,.08,'#24414e',.002,.002);}}else P.handle(L*.72,(l+r)/2,.22,0,0,X);});
  // 波よけのV字の板・すそに巻いた引き綱・砲の留め具
  for(const s of ss)K.plate([[1.62,1.29,0],[1.62,1.45,0],[1.24,1.55,s*w*.86],[1.24,1.37,s*w*.86]],[.03,.012,0],c.D);K.cbox(1.6,1.26,-.05,1.68,1.47,.05,.012,G);
  // 引き綱：下の段の装甲の上に置き、両はしを環に、途中を留め具で押さえる
  {const D=Math.min(.16,w*.12);F.path([[.05,.4,-w*.9],[.05,.42,-w*.6],[.05,.42-D,-w*.25],[.05,.4-D,0],[.05,.42-D,w*.25],[.05,.42,w*.6],[.05,.4,w*.9]],.02,'#6a6e70',7,5);for(const s of ss){F.tube([.05,.4,s*w*.9-.035],[.05,.4,s*w*.9+.035],.052,G,12);F.cbox(.03,.34,s*w*.9-.02,.06,.46,s*w*.9+.02,.006,X);F.cbox(.03,.38,s*w*.6-.02,.082,.46,s*w*.6+.02,.006,X);}}
  // 刃先：区切った鋳物の爪と、下あごの板・滑り材
  K.cells(-w,w,.5,(l,r,i)=>{K.prof([[2.16,.86],[2.36,.93,.02],[2.55,1.05,.02],[2.36,1.12,.03],[2.18,1.16]],l+.012,r-.012,G2,.02,.018);for(const z of[l+.11,r-.11])K.up(1.115).nut(2.3,z,.02,.02,G);});
  B.cells(-w+.1,w-.1,1.1,(l,r,i)=>{B.panel(.12,B.L-.28,l+.02,r-.02,.03,i%2?c.D:c.M,.01,.05);B.bolts(.17,B.L-.33,l+.07,r-.07,.03,.4,.015,G);for(const z of[l+(r-l)*.3,l+(r-l)*.7]){B.panel(.2,B.L-.36,z-.045,z+.045,.06,G,.014,.03);}});shk(B,B.L*.62,w,1);
  pods(K,1.42,1.36,w,2,.085,c.M);
  for(const s of ss){const Z=K.side(s,w);Z.plate([[0,.6,.1],[0,.62,.95],[0,.96,2.05],[0,1.09,2.1],[0,1.5,.36],[0,1.5,.1]],[.028,0,0],c.D);for(const p of[[.68,.18],[.68,.9],[.98,1.95],[1.42,.35],[1.42,.18],[1.25,1.15],[.85,1.5]])Z.nut(p[0],p[1],.026,.018,G);Z.panel(.86,1.2,.3,.85,.055,c.L,.012,.05);Z.handle(1.03,.57,.22,.055);}
  wears(F,.035,.215,-w+.15,w-.15,Math.round(w*4),5,'#9c988a');};

N.facet=(K,w,c)=>{const O=L=>[[-.02,1.55],[-.02,.5],[.5,.5],[L,.86],[L+.06,1.24],[L*.42,1.64]],Zs=w>.9?[-1,-.7,-.27,.27,.7,1]:[-1,-.35,.35,1],Ls=w>.9?[.82,1.22,1.72,1.72,1.22,.82]:[.95,1.35,1.35,.95],R=Zs.map((z,i)=>[z*w,O(Ls[i])]);K.loftZ(R,c.E);horns(K,w,.6);
  for(let i=0;i<R.length-1;i++){const [za,A]=R[i],[zb,Bv]=R[i+1],n=Math.max(1,Math.round((zb-za)/1.25)),mid=i===(R.length-2)/2,at=(P,Q,k,t)=>[P[k][0]+(Q[k][0]-P[k][0])*t,P[k][1]+(Q[k][1]-P[k][1])*t,za+(zb-za)*t],ref=[.1,1,(za+zb)/2];
    for(let q=0;q<n;q++){const t0=q/n,t1=(q+1)/n,Q=(j,k)=>[at(A,Bv,j,t0),at(A,Bv,j,t1),at(A,Bv,k,t1),at(A,Bv,k,t0)];
      const T1=qPl(K,Q(4,5),ref,{t:.045,c:(i+q)%2?c.M:c.L,m:.016,r:.017,e:.06,st:.3,bc:G}),F1=qPl(K,Q(3,4),ref,{t:.05,c:(i+q)%2?c.L:c.M,m:.016,r:.016,e:.05,st:.28,bc:G});qPl(K,Q(2,3),ref,{t:.035,c:c.D,m:.02,r:.015,e:.05,st:.4,bc:G});
      // 上の面：追加の小さな増し板と、つり上げの環
      const m=[T1.at(.2,.38),T1.at(.8,.38),T1.at(.8,.82),T1.at(.2,.82)];qPl(K,m,ref,{t:.028,c:c.D,m:.0,r:.011,e:.04,st:.35,bc:G});const e0=T1.at(.42,.16,-.01),e1=T1.at(.42,.16,.06),e2=T1.at(.58,.16,.06),e3=T1.at(.58,.16,-.01);K.path([e0,e1,e2,e3],.013,X,6,3);
      if(!mid&&(w<=.9||i===1||i===3)&&n===1||(!mid&&q===0&&(i===1||i===3))){}
    }}
  // 正面の細いのぞき窓：ひさし付きの装甲の箱
  const xm=w>.9?1.72:1.35,H=K.sub(p=>[xm+.09+p[0]-(p[1]-1.05)*-.158,p[1],p[2]]),zm=w*(w>.9?.27:.35);{const h=Math.min(.42,zm*.7);H.panel(.94,1.15,-h,h,.06,c.D,.015,.03);H.panel(1.03,1.075,-h+.05,h-.05,.012,'#24414e',.003,.01,.058);H.prof([[.04,1.11],[.15,1.09],[.16,1.105],[.04,1.16]],-h,h,G,0,.004);for(const s of ss)H.nut(.98,s*(h-.05),.06,.014,G);}
  // 灯り：外側の斜めの面に、箱ごと正面へ向けて埋める
  if(w>.55)for(const s of ss){const z=s*w*(w>.9?.83:.72),b=w>.9?1.12:1.2;K.cbox(b-.45,.94,z-.15,b,1.19,z+.15,.025,c.D);K.sub(p=>[p[0]+b,p[1],p[2]]).pod(1.065,z,1,.09,c.M,{s});}
  const B=K.face(.55,.52,xm-.05,.84);shk(B,B.L*.45,Math.min(w,zm*1.55),1);
  for(const s of ss){const Z=K.side(s,w);Z.plate([[0,.6,.08],[0,.6,.42],[0,.86,.74],[0,1.2,.8],[0,1.5,.34],[0,1.5,.08]],[.03,0,0],c.D);for(const p of[[.68,.16],[.9,.68],[1.18,.72],[1.42,.3],[1.42,.16]])Z.nut(p[0],p[1],.028,.017,G);Z.panel(.8,1.1,.18,.5,.055,c.L,.012,.05);}};

N.era=(K,w,c)=>{K.prof([[-.02,1.55],[-.02,.5],[.55,.5,.05],[1.2,.8,.05],[1.28,.98,.05],[.1,1.6,.03]],-w,w,c.D,.03,.035);const F=K.face(1.25,1.02,.13,1.59),B=K.face(.6,.525,1.17,.785),L=F.L;horns(K,w,.6);
  // 受けの桟と、箱の形の反応装甲：1つずつ帯で留めた、少しずつ色の違うレンガ
  const R=t9R(77),rows=3,rh=(L-.16)/rows,brick=(P,y0,y1,l,r,k)=>{const h=.115,cc=shadeHex(mixHex(c.M,'#6a6650',.35),.9+R()*.2);P.panel(y0,y1,l,r,h,cc,.022,.03,.035);const zc=(l+r)/2,yc=(y0+y1)/2;P.panel(y0+.045,y1-.045,zc-.028,zc+.028,.016,shadeHex(cc,.75),.004,.01,h+.033);for(const y of[y0+.05,y1-.05])for(const z of[l+.05,r-.05])P.nut(y,z,h+.034,.0125,G);if(k%3===0)P.path([[h+.03,yc,l+.055],[h+.068,yc,l+.075],[h+.068,yc,zc-.06],[h+.03,yc,zc-.04]],.008,X,5,2);};
  for(let q=0;q<rows;q++){const y0=.08+q*rh;for(const y of[y0+.05,y0+rh-.06])F.panel(y-.016,y+.016,-w+.08,w-.08,.04,G,.004,.006);F.cells(-w+.09,w-.09,.43,(l,r,i)=>brick(F,y0+.012,y0+rh-.012,l+.01,r-.01,i+q));}
  for(const y of[B.L*.28,B.L*.72])B.panel(y-.016,y+.016,-w+.1,w-.1,.04,G,.004,.006);B.cells(-w+.1,w-.1,.52,(l,r,i,n)=>{const z=(l+r)/2,k=w>.7?Math.min(Math.abs(z-Math.min(w*.62,1.35)),Math.abs(z+Math.min(w*.62,1.35))):Math.abs(z);if(k>.26)brick(B,.07,B.L-.05,l+.012,r-.012,i);});shk(B,B.L*.5,w,1);
  // 刃先の山形鋼・配線の管・灯り
  K.prof([[1.12,.8],[1.24,.8,.02],[1.36,.93,.02],[1.3,1.03,.02],[1.14,1.05]],-w-.01,w+.01,G,.01,.012);K.cells(-w,w,.4,(l,r)=>K.sub(p=>[1.3+p[0]*.75-p[1]*0,.865+p[1],p[2]]).nut(0,(l+r)/2,.0,.018,S));
  K.path([[.09,1.62,-w+.12],[.07,1.66,-w*.5],[.07,1.65,0],[.07,1.66,w*.5],[.09,1.62,w-.12]],.017,X,6,4);K.cells(-w+.2,w-.2,.7,(l,r)=>K.cbox(.02,1.58,(l+r)/2-.03,.12,1.69,(l+r)/2+.03,.008,G));pods(K,.72,1.45,w,2,.08,c.M,.1);
  for(const s of ss){const Z=K.side(s,w);Z.plate([[0,.6,.08],[0,.6,.5],[0,.82,1.02],[0,.97,1.08],[0,1.45,.2],[0,1.45,.08]],[.022,0,0],c.D);for(const [a,b,l,r] of[[.66,.94,.12,.5],[.98,1.3,.12,.42],[.86,1.06,.54,.88]]){Z.panel(a,b,l,r,.09,shadeHex(mixHex(c.M,'#6a6650',.35),.92+(a*7%1)*.14),.02,.03,.018);for(const y of[a+.04,b-.04])for(const z of[l+.04,r-.04])Z.nut(y,z,.105,.012,G);}}};

N.truck=(K,w,c)=>{K.prof([[-.02,1.6],[-.02,.5],[.62,.5,.04],[.76,.7,.06],[.76,1.36,.08],[.6,1.6,.1]],-w,w,c.M,.03,.05);const F=K.face(.765,.72,.765,1.38),gw=Math.max(.2,Math.min(w-.62,1.9));
  // 真ん中の大きな吸気口：太い枠・縦の羽・裏の金網・真ん中の柱
  const f=F.sub(p=>[p[0],p[1],p[2]]);for(const s of ss){const a=s<0?-gw:.05,b=s<0?-.05:gw;f.grille(.1,.56,a+.02,b-.02,Math.max(4,Math.round((b-a)/.085)),G2,{v:1,fc:c.L,d:.06,m:2});}f.panel(.04,.64,-.05,.05,.075,c.D,.015,.02);f.rowZ(.6,-gw,gw,.07,.3,.013,G);
  // ボンネットの前の縁と、つまみ・ちょうつがい
  K.prof([[.5,1.52],[.8,1.38,.03],[.88,1.42,.03],[.86,1.5,.03],[.62,1.64,.04],[.5,1.64]],-w+.08,w-.08,c.L,.02,.02);const U=K.face(.86,1.5,.62,1.645);for(const s of w>.6?ss:[]){U.panel(.04,.2,s*w*.45-.03,s*w*.45+.03,.022,X,.006,.01);U.handle(.12,s*w*.45,.12,.02,1,X);}
  K.cells(-w+.2,w-.2,.5,(l,r)=>U.panel(.05,.21,l+.05,r-.05,.012,c.D,.004,.03));
  if(w>.7)for(const s of ss){const z=s*(w-.3);F.panel(.03,.63,z-.25,z+.25,.055,c.L,.018,.06);const P=F.sub(p=>[p[0]+.055,p[1],p[2]]);P.lampR(.42,z,.135,.075);P.lampR(.17,z-s*.09,.075,.05);P.lampQ(.11,.23,Math.min(z+s*.05,z+s*.19),Math.max(z+s*.05,z+s*.19),AM,{n:2,d:.03});P.bolts(.06,.6,z-.22,z+.22,0,.3,.011);for(const q of[-.07,0,.07])P.tube([.1,.29,z+q],[.1,.55,z+q],.007,X,5);for(const y of[.29,.55])P.path([[0,y,z-.13],[.1,y,z-.1],[.1,y,z+.1],[0,y,z+.13]],.008,X,5,2);}
  // 鋼のバンパー：角の折れた大きな箱、穴、滑り止めの上面、両はしだけ色あせた縞
  K.loftZ([-w-.08,-w+.34,w-.34,w+.08].map((z,i)=>{const d=i%3?0:-.16;return[z,[[.5,.38],[1.0+d,.38],[1.08+d,.46],[1.08+d,.68],[1.0+d,.76],[.5,.76]]];}),G);const B=K.face(1.08,.46,1.08,.68);B.cells(-w+.36,w-.36,.46,(l,r,i)=>{const z=(l+r)/2;if(i%2)B.panel(.05,.17,z-.13,z+.13,.004,'#101112',.001,.05);else for(const q of[-.09,.09])B.nut(.11,z+q,0,.022,S);});shk(B,.11,Math.min(w,w*.9),1.05);if(w>1.1)B.fairlead(.11,0,.2,.8);K.tread(.78,.98,.775,-w+.38,w-.38,G2);
  for(const s of ss){const q=K.wall(1.08,s*(w-.34),.92,s*(w+.08));q.stripe(.47,.67,-0+.03,q.L-.03,4,.0,.006);K.cbox(.4,.36,s*(w-.02),.9,.78,s*(w+.1),.05,RB);}
  // 前の守り：管の枠と踏み段、角の目印の竿
  const gz=Math.min(gw+.1,w-.12);K.path([[1.0,.74,-gz],[1.05,1.1,-gz],[1.0,1.44,-gz+.12],[1.0,1.46,0],[1.0,1.44,gz-.12],[1.05,1.1,gz],[1.0,.74,gz]],.034,X,9,5);for(const y of[1.0,1.22])K.tube([1.04,y,-gz],[1.04,y,gz],.022,X,7);K.cells(-gz,gz,.7,(l,r,i)=>{if(i)K.tube([1.02,.75,l],[1.01,1.46,l],.024,X,7);});for(const s of ss){K.tube([.7,1.44,s*gz*.7],[1.0,1.45,s*gz*.7],.02,X,6);K.tube([.86,.72,s*(w+.0)],[.94,1.5,s*(w+.03)],.011,'#cfc8b4',6);K.tube([.938,1.46,s*(w+.03)],[.943,1.53,s*(w+.03)],.021,'#8a4a40',9);}
  if(w>1)for(const s of ss){K.cbox(1.025,.98,s*gz*.45-.03,1.06,1.24,s*gz*.45+.03,.006,X);K.sub(p=>[p[0]+1.05,p[1],p[2]]).lampR(1.11,s*gz*.45,.095,.09,'#e8c070');}};

N.sled=(K,w,c)=>{const H=1.0,A=[[-.02,1.6],[-.02,.5]],un=[];for(let a=0;a<=90;a+=11.25){const r=a*Math.PI/180,p=[1.86*Math.sin(r),.5+H*.86*(1-Math.cos(r))];A.push(p);un.push(p);}A.push([1.92,1.5],[1.8,1.58],[.1,1.62]);K.prof(A,-w,w,c.M,0,.05);
  // 裏の反り：すり減った鋼の滑り板を、すじの骨と皿ねじで留める
  const run=(z,h,cc,o,i0)=>{const O=[],I=[];for(let i=i0||0;i<un.length;i++){const a=un[Math.max(0,i-1)],b=un[Math.min(un.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];O.push([un[i][0]+n[0]*o,un[i][1]+n[1]*o]);I.push([un[i][0]-n[0]*.02,un[i][1]-n[1]*.02]);}K.prof(O.concat(I.reverse()),z-h,z+h,cc,0,.008);return O;};
  K.cells(-w+.04,w-.04,.62,(l,r,i)=>{const z=(l+r)/2;run(z,(r-l)/2-.09,i%2?G2:'#74777a',.028,1);const O=run(l+.045,.028,c.D,.06,1);for(let k=2;k<un.length-1;k+=2){const a=un[k-1],b=un[k+1],q=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/q,-(b[0]-a[0])/q];for(const e of[l+.15,r-.15])K.tube([un[k][0]+n[0]*.02,un[k][1]+n[1]*.02,e],[un[k][0]+n[0]*.038,un[k][1]+n[1]*.038,e],.02,X,7);}});
  // 先の丸い縁・折り返し・つかまる輪
  K.tube([1.93,1.5,-w-.02],[1.93,1.5,w+.02],.062,G,12);for(const s of ss)K.tube([1.93,1.5,s*(w+.0)],[1.93,1.5,s*(w+.05)],.075,X,12);K.cells(-w+.1,w-.1,.95,(l,r)=>{const z=(l+r)/2;K.tube([1.93,1.5,z-.05],[1.93,1.5,z+.05],.072,X,12);});
  // 上：滑り止めの板・荷を縛る溝・工具箱・縄
  const F=K.face(1.78,1.585,.12,1.62);K.tread(1.12,1.72,1.615,-w+.14,w-.14,G2);F.cells(-w+.12,w-.12,1.0,(l,r,i)=>{F.panel(.72,F.L-.08,l+.02,r-.02,.03,i%2?c.L:c.M,.01,.05);F.bolts(.78,F.L-.14,l+.08,r-.08,.03,.35,.015,G);F.panel(1.02,1.09,l+.18,r-.18,.036,X,.003,.02);});
  shk(K.sub(p=>[p[0]+1.45,p[1]+.88,p[2]]),0,w,1.1);for(const s of w>.7?ss:[0]){const z=s*Math.min(w*.62,1.35);K.prof([[1.1,.86],[1.38,.82],[1.48,.78],[1.48,1.0],[1.2,1.0]],z-.1,z+.1,G,0,.01);}
  pods(K,1.1,1.63,w,2,.085,c.M,.12);
  for(const s of ss){const Z=K.side(s,w);Z.plate([[0,.6,.1],[0,.64,.75],[0,.98,1.4],[0,1.36,1.76],[0,1.5,1.76],[0,1.5,.1]],[.026,0,0],c.D);for(const p of[[.68,.18],[.72,.72],[1.0,1.3],[1.4,1.68],[1.42,.9],[1.42,.18]])Z.nut(p[0],p[1],.024,.018,G);Z.hatch(.8,1.32,.22,.72,c.L,{t:.045});for(let i=0;i<4;i++)Z.panel(1.02+i*.085,1.05+i*.085,.86+i*.06,1.3+i*.09,.034,X,.003,.01);}};

N.needle=(K,w,c)=>{const len=Math.min(4.6,Math.max(1.9,w*1.45)),sh=t=>.42+(len-.42)*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),1.9)),.8),O=t=>{const b=sh(t);return[[-.02,1.58],[-.02,.5],[b*.42,.5],[b*.8,.64],[b*.965,.8],[b,.93],[b*.955,1.07],[b*.72,1.3],[b*.38,1.52],[.08,1.62]];},n=Math.max(14,Math.round(w*7)&~1);
  K.loftZ([...Array(n+1)].map((_,i)=>{const t=Math.sin((-1+2*i/n)*Math.PI/2);return[t*w,O(t)];}),k=>k>=2&&k<=3?c.D:k===4||k===5?c.L:c.M);horns(K,w,.5);const on=(t,k,h)=>{const P=O(t),i=Math.min(P.length-2,Math.floor(k)),f=k-i,a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[(b[1]-a[1])/l,-(b[0]-a[0])/l];return[a[0]+(b[0]-a[0])*f+q[0]*(h||0),a[1]+(b[1]-a[1])*f+q[1]*(h||0),t*w];};
  // 継ぎ目の帯（骨に沿う）と鋲
  const band=(t,h,cc,k0,k1)=>{const L=[];for(let k=k0;k<=k1+.01;k+=.5)L.push(on(t,k,0));K.path(L,h,cc,6,1);};for(const t of[-.84,-.6,-.32,.32,.6,.84]){band(t,.016,c.D,3,8.9);for(let k=5.3;k<8.9;k+=.45)for(const d of[-.022,.022]){const p=on(t+d/Math.max(.5,w)*2,k,-.004),q=on(t+d/Math.max(.5,w)*2,k,.014);K.tube(p,q,.012,G,6);}}
  // 刃のような前の縁（鋼）と、先に根元から付けた探り棒
  {const L=[];for(let i=0;i<=28;i++){const t=-.97+1.94*i/28;L.push(on(t,5,.004));}K.path(L,.042,G2,8,1);for(let i=1;i<28;i+=2){const p=on(-.97+1.94*i/28,5.25,.0),q=on(-.97+1.94*i/28,5.25,.05);K.tube(p,q,.014,X,6);}}
  K.sub(p=>p).prof([[len-.35,.8],[len+.04,.86,.03],[len+.1,.93,.02],[len+.04,1.0,.03],[len-.35,1.1]],-.13,.13,G,.02,.03);K.tube([len+.05,.93,0],[len+.3,.93,0],.032,X,9);K.tube([len+.28,.93,0],[len+.66,.93,0],.017,S,8);K.tube([len+.62,.93,0],[len+.7,.93,0],.028,'#8a4a40',9);
  // 背びれ：肉抜きのある板と、付け根の補強
  {const a=len*.2,b=len*.62,ya=on(0,8.2)[1],yb=on(0,7)[1];K.prof([[a-.1,ya-.12],[b+.05,yb-.18],[b-.1,yb+.02],[a+.12,ya+.3,.05],[a-.04,ya+.31,.03]],-.022,.022,c.D,.02,.006);for(const s of ss)K.cbox(a,ya-.08,s*.02-.02,a+.14,ya+.1,s*.02+.02,.006,G);K.tube([a+.02,ya+.29,0],[a+.02,ya+.4,0],.012,X,6);}
  // えらの形の吸気口：片側に4つずつ
  for(const s of ss)for(let i=0;i<4;i++){const t=s*(.42+i*.055),L=[];for(let k=6.2;k<=7.55;k+=.27)L.push(on(t,k,.012));K.path(L,.02,X,5,1);const M=[];for(let k=6.15;k<=7.6;k+=.29)M.push(on(t-s*.018,k,.008));K.path(M,.013,c.L,5,1);}
  // 灯り：殻に埋めた涙形のふくらみ
  if(w>.55)for(const s of ss){const t=s*.72,p=on(t,5.9),z=t*w;K.hull([[p[0]-.55,p[1]-.04,p[1]+.1,.03],[p[0]-.3,p[1]-.12,p[1]+.17,.12],[p[0],p[1]-.13,p[1]+.17,.15],[p[0]+.06,p[1]-.12,p[1]+.16,.145]],c.M,16,.8,z);K.sub(q=>[q[0]+p[0]+.05,q[1],q[2]]).lampR(p[1]+.02,z,.1,.05);K.sub(q=>[q[0]+p[0]+.055,q[1],q[2]]).lampQ(p[1]-.11,p[1]-.085,z-.06,z+.06,AM,{d:.01,n:0});}
  const B=K.sub(p=>[p[0]+len*.6,p[1]+.62,p[2]]);if(w>.7)for(const s of ss){K.prof([[len*.3,.52],[len*.6,.5],[len*.6+.02,.74],[len*.4,.74]],s*w*.3-.08,s*w*.3+.08,G,0,.01);B.shackle(0,s*w*.3,.95);}
  const T9=t9R(9);for(let i=0;i<Math.round(w*5);i++){const t=-.8+1.6*T9(),k=5.3+T9()*.4,a=on(t,k,.002),b=on(t+.03+T9()*.03,k,.002);K.tube(a,b,.008,'#9c988a',4);}};
// 名簿にあって新しい形に替わっていなかった6つを、新しい形で描く
for(const k of['glacis2','facet','era','truck','sled','needle']){const old=NOSEX[k];NOSEX[k]=function(c){if(!c.wide)return NOSEX.slope(c);const n0=c.base.length;let ok=false;try{ok=enEnd('N',k,c);}catch(e){console.error(e);}if(!ok){c.base.length=n0;return old(c);}enGlass(c.base,n0);endsPost('N',c.base,n0);};}}
/* ---------------- 舳先 ---------------- */
prowPart=function(out,k,key,A,ya,yb,st,lenF){const g=A.g,nx=g.n[0];if(!nx)return;const [j0,j1]=prowRun(k,key,st),za=j0-W/2,zb=j1+1-W/2,xw=g.a[0],zA=Math.min(g.a[1],g.b[1]),zB=Math.max(g.a[1],g.b[1]),col=mixHex(CAB,'#4e4c3a',.2),lo=shadeHex(col,.8),hi=shadeHex(col,1.1),{st:ST,sd,sl,rb}=WMC;
  const E=ckOn(p=>out.push(p),p=>[xw+nx*p[0],p[1],p[2]],1),V=[],hw=(zb-za)/2,zc=(za+zb)/2;
  if(st==='prongs'){const q=hw/2;V.push([za+q,q,ya,yb,.35],[zb-q,q,ya,yb,.35]);}else if(st==='prow2'){const ym=ya+(yb-ya)*.5;V.push([zc,hw,ya,ym+.06,.45],[zc,hw,ym,yb,.3,.55]);}else V.push([zc,hw,ya,yb,.3]);
  const own=z=>z>=zA-1e-6&&(z<zB-1e-6||Math.abs(z-zb)<1e-6);
  V.forEach(([c,hh,y0,y1,tf,sc],vi)=>{const D=clamp(hh*1.15,.9,3.2)*lenF*(sc||1),e_=z=>Math.max(0,D*(1-Math.abs(z-c)/hh)),yT=e=>y1-(y1-y0)*(1-tf)*(e/D),yB=e=>y0+(y1-y0)*.18*(e/D),ht=y1-y0;
    const cuts=[zA,zB];for(const q of[c,c-hh,c+hh])if(q>zA+1e-6&&q<zB-1e-6)cuts.push(q);cuts.sort((a,b)=>a-b);
    for(let q=0;q+1<cuts.length;q++){const z0=cuts[q],z1=cuts[q+1],e0=e_(z0),e1=e_(z1);if(e0<.01&&e1<.01)continue;const ref=[-.3,(y0+y1)/2,(z0+z1)/2],P=(z,v)=>{const e=e_(z);return[e,yB(e)+(yT(e)-yB(e))*v,z];},Wt=z=>[0,y1,z],Wb=z=>[0,y0,z],f=[],T=E.T,rf=T(ref);
      // 芯
      f.push(polyFace([Wt(z0),Wt(z1),P(z1,1),P(z0,1)].map(T),lo,rf),polyFace([Wb(z0),Wb(z1),P(z1,0),P(z0,0)].map(T),lo,T([ref[0],y1+1,ref[2]])),polyFace([P(z0,0),P(z1,0),P(z1,1),P(z0,1)].map(T),lo,rf));for(const [z,o] of[[z0,1],[z1,-1]])if(e_(z)>.02)f.push(polyFace([Wb(z),P(z,0),P(z,1),Wt(z)].map(T),lo,T([ref[0],ref[1],z+o])));out.push(partOf(f));
      const big=ht>.75,vs=big?[0.03,.36,.68,.97]:[.04,.52,.96],zz=t=>z0+(z1-z0)*t;
      // 前の面：横に張った帯の装甲。段ごとに厚みを変えて重ねる
      for(let i=0;i<vs.length-1;i++){const Q=qPl(E,[P(z0,vs[i]),P(z1,vs[i]),P(z1,vs[i+1]),P(z0,vs[i+1])],ref,{t:.03+.014*((i+vi)%2),c:i%2?col:hi,m:.012,r:.0135,e:.045,st:.26});if(i===0&&!big||i===1&&big){/* 真ん中の段：放熱の切れ込み */for(let s=0;s<4;s++){const a=Q.at(.36+s*.07,.3,.002),b=Q.at(.36+s*.07,.7,.002);E.tube(a,b,.0085,WMC.ch,4);}}}
      // 上の面：台形の板と、縁の帯
      {const M=z=>{const a=Wt(z),b=P(z,1);return[0,1,2].map(i=>a[i]+(b[i]-a[i])*.52);};qPl(E,[Wt(z0),Wt(z1),M(z1),M(z0)],ref,{t:.028,c:hi,m:.012,r:.0135,e:.055,st:.3});const Q=qPl(E,[M(z0),M(z1),P(z1,1),P(z0,1)],ref,{t:.044,c:col,m:.012,r:.0135,e:.05,st:.3});for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=.24+i*.15,b=.3+j*.18,o=(i+j)%2?.05:-.05;E.tube(Q.at(a,b-Math.abs(o)*.6,.001),Q.at(a+o,b+Math.abs(o)*.6,.001),.0075,lo,4);}}
      // すその鋼の刃（すり減った色）
      {const a=P(z0,.02),b=P(z1,.02),n=[(z1>z0?1:-1)*1,0,0],k=Math.hypot(b[0]-a[0],b[2]-a[2]),u=[(b[0]-a[0])/k,0,(b[2]-a[2])/k],o=[Math.abs(u[2]),0,-u[0]*Math.sign(u[2]||1)];const at=(p,d,y)=>[p[0]+o[0]*d,p[1]+y,p[2]+o[2]*d];E.rings([a,b].map(p=>[at(p,-.02,.1),at(p,.055,.1),at(p,.085,.0),at(p,.06,-.045),at(p,-.02,-.03)]),ST);const m=Math.max(2,Math.round(k/.24));for(let i=0;i<m;i++){const t=(i+.5)/m,p=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t);E.tube(at(p,.05,.062),at(p,.082,.062),.017,sl,6);}}
      // 上の縁の溶接した丸棒
      wmTb(E,[P(z0,1),P(zz(.5),1),P(z1,1)].map(p=>[p[0]+.01,p[1]+.012,p[2]]),.021,ST,7);
    }
    // 先の柱：鋳物の衝角。3つの留め具とつり輪
    if(own(c)){const yb0=yB(D),yt0=yT(D),h=yt0-yb0,R=(y,k)=>[[D-.17*k,y,c-.1*k],[D+.0,y,c-.085*k],[D+.09*k,y,c-.03*k],[D+.09*k,y,c+.03*k],[D,y,c+.085*k],[D-.17*k,y,c+.1*k]];E.rings([R(yb0-.09,.8),R(yb0-.05,1.05),R(yb0+h*.2,1.15),R(yt0-h*.12,1.0),R(yt0+.05,.95),R(yt0+.075,.7)],'#5a5d5c');for(const t of big3(h))for(const s of[-1,1]){E.pl([[D-.2,yb0+h*t-.035],[D+.03,yb0+h*t-.035],[D+.03,yb0+h*t+.035],[D-.2,yb0+h*t+.035]],c+s*.105-.012,c+s*.105+.012,ST,.008,.003);E.tube([D-.06,yb0+h*t,c+s*.11],[D-.06,yb0+h*t,c+s*.135],.02,sl,6);}
      E.path([[D-.09,yt0+.06,c-.03],[D-.07,yt0+.15,c-.03],[D-.07,yt0+.15,c+.03],[D-.09,yt0+.06,c+.03]],.012,ST,6,3);
      // 背の稜線の補強と、小さな標識灯
      const ps=[0,.25,.5,.75,.92].map(t=>[D*t,yT(D*t)+.03,c]);wmTb(E,ps,.026,ST,8);for(const t of[.3,.65])E.cbox(D*t-.03,yT(D*t)-.0,c-.05,D*t+.03,yT(D*t)+.045,c+.05,.006,sd);}
    // 灯り：両はしの面に、守りの輪の付いた橙の灯り
    for(const s of[-1,1]){const z=c+s*hh*.74;if(!own(z)||vi&&st!=='prongs')continue;const e=e_(z),y=yB(e)+(yT(e)-yB(e))*.5;E.cbox(e-.12,y-.06,z-.075,e+.085,y+.06,z+.075,.012,ST);const L=E.at(e+.085,y,z);L.glow([0,0,0],[.02,0,0],.042,'#ffa040',12);wmTb(L,[...Array(12)].map((_,i)=>[.026,Math.sin(i*TAU/12)*.05,Math.cos(i*TAU/12)*.05]),.006,sl,4,1);wmTb(L,[[0,-.05,0],[.034,0,0],[0,.05,0]],.005,sl,4);}
    // 縁の後ろ：車体に留める山形の座
    if(vi===0)for(const s of[-1,1]){const z=c+s*hh*.45;if(!own(z))continue;E.cbox(-.004,y1-.004,z-.08,.05,y1+.08,z+.08,.008,ST);for(const q of[-.045,.045])E.tube([.045,y1+.045,z+q],[.062,y1+.045,z+q],.014,sl,6);E.pl([[.03,y1+.0],[.2,yT(.2)+.02],[.03,y1+.07]],z-.008,z+.008,ST,.004,.002);}
  });};
const big3=h=>h>.5?[.2,.5,.8]:[.3,.72];
/* ---------------- 側面の砲 ---------------- */
function spnGun(E,c,R,G){G=G||E;/* G＝回る側（横付けの武器のとき。js/side-gun.js） */const {st,sd,sl,ch,rb,ol2}=WMC,hi=shadeHex(c,1.1),lo=shadeHex(c,.82),dk=shadeHex(c,.66);
  // 取り付けの枠と、台形の箱
  E.panel(-.52,.52,-.43,.43,.05,st,.012,.06);E.bolts(-.47,.47,-.385,.385,.05,.16,.014,sl);
  const S=[[.03,-.42,.42,.36,.05],[.3,-.42,.44,.365,.06],[.47,-.35,.36,.33,.09],[.6,-.24,.24,.25,.09]],rg=([x,y0,y1,z,k])=>[[x,y0+k,-z],[x,y0,-z+k],[x,y0,z-k],[x,y0+k,z],[x,y1-k,z],[x,y1,z-k],[x,y1,-z+k],[x,y1-k,-z]];wmRg(E,S.map(rg),c);
  // 頬の装甲：前へ張り出す面に重ねた板
  for(const s of[-1,1]){E.side(s,.36).panel(-.3,.32,.07,.3,.03,hi,.01,.04);E.side(s,.36).bolts(-.26,.28,.11,.26,.03,.19,.012,sl);const q=qPl(E,[[.3,-.34,s*.36],[.47,-.28,s*.325],[.47,.29,s*.325],[.3,.36,s*.36]],[.3,0,0],{t:.026,c:hi,m:.012,r:.011,e:.03,st:.22});}
  // 球の砲座：止め輪・ボルト・布の覆いのひだ
  E.lathe([.56,0,0],'x',[[0,.245],[.06,.245],[.075,.225],[.075,.2]],st,22);for(let i=0;i<10;i++){const a=i*TAU/10;E.tube([.62,Math.sin(a)*.222,Math.cos(a)*.222],[.642,Math.sin(a)*.222,Math.cos(a)*.222],.0145,sl,6);}
  G.smooth(()=>G.lathe([.6,0,0],'x',[[0,.2],[.05,.192],[.1,.165],[.14,.125],[.155,.1]],lo,20));G.lathe([.72,0,0],'x',[[0,.125],[.02,.128],[.03,.11],[.05,.122],[.06,.105],[.08,.115],[.09,.1],[.11,.106],[.12,.09]],i=>i%2?'#4b4738':'#5a5544',16);
  // 砲身：太い座・駐退の筒2本・放熱の輪・排煙の膨らみ・口の制退器
  G.lathe([.82,0,0],'x',[[0,.088],[.2,.086],[.21,.098],[.25,.098],[.26,.07],[.36,.064]],i=>i===3?sl:sd,16);for(const s of[-1,1]){G.lathe([.66,.105,s*.055],'x',[[0,.032],[.3,.032],[.31,.037],[.34,.037],[.35,.018],[.42,.018]],i=>i>3?'#a9adaa':ol2,10);}G.cbox(1.03,.05,-.075,1.07,.14,.075,.008,st);
  G.lathe([1.16,0,0],'x',[[0,.058],[.28,.054],[.29,.074],[.3,.078],[.44,.076],[.46,.052],[.8,.046]],i=>i>1&&i<5?ol2:sd,16);for(let i=0;i<6;i++)G.lathe([1.2+i*.038,0,0],'x',[[0,.066],[.014,.066]],st,14);
  G.lathe([1.94,0,0],'x',[[0,.05],[.01,.074],[.05,.076],[.055,.056],[.085,.056],[.09,.08],[.13,.08],[.135,.058],[.165,.058],[.17,.084],[.26,.084],[.272,.07],[.272,.034],[.2,.032]],i=>i>11?'#111':i%5===2||i%5===3?sl:st,16);
  // 照準器・上ぶた・弾の箱と帯・空薬莢の口・電線・取っ手
  E.cbox(.28,.13,.2,.66,.24,.31,.014,st);E.lathe([.66,.185,.255],'x',[[0,.042],[.05,.044],[.055,.036],[.03,.034]],i=>i>1?'#24414e':sd,12);E.cbox(.6,.235,.195,.74,.248,.315,.003,st);E.tube([.655,.185,.255],[.7,.185,.255],.032,'#3d7c8e',10);
  {const U=E.up(.44);U.panel(.08,.36,-.17,.17,.022,hi,.006,.05);U.handle(.22,0,.14,.02,0,ch);for(const z of[-.13,.13])U.tube([.02,.085,z-.03],[.02,.085,z+.03],.014,st,7);U.bolts(.11,.33,-.14,.14,.022,.2,.009,sl);}
  E.cbox(.08,-.02,-.55,.34,.26,-.385,.016,ol2);E.cbox(.07,.24,-.56,.35,.275,-.38,.01,st);for(const x of[.14,.28])E.cbox(x-.015,.18,-.566,x+.015,.262,-.545,.003,sl);{const L=[[.24,.12,-.4],[.36,.2,-.36],[.46,.16,-.27],[.52,.08,-.19]];wmTb(E,wmCv(L,3),.03,'#8d7a48',6);const c1=wmCv(L,5);for(let i=1;i<c1.length;i+=1){const p=c1[i];E.tube([p[0],p[1]-.04,p[2]],[p[0],p[1]+.04,p[2]],.0085,'#a08a50',5);}}
  E.pl([[.1,-.4],[.34,-.4],[.3,-.5],[.14,-.5]],.12,.26,sd,.02,.006);E.cbox(.13,-.515,.13,.31,-.495,.25,.003,ch);wmTb(E,wmCv([[.05,.36,.34],[.2,.42,.38],[.34,.3,.36],[.4,.2,.3]],4),.0115,rb,6);
  // 下の受け：三角の腕2本と筋交い
  for(const s of[-1,1])E.pl([[.04,-.41],[.44,-.41],[.44,-.43],[.1,-.62],[.04,-.62]],s*.26-.012,s*.26+.012,st,.01,.003);E.cbox(.03,-.64,-.32,.052,-.5,.32,.006,st);for(const s of[-1,1])for(const q of[-.06,.06])E.tube([.05,-.58,s*.26+q],[.064,-.58,s*.26+q],.014,sl,6);E.tube([.3,-.45,-.27],[.3,-.45,.27],.014,st,7);
  E.lathe([.42,-.12,.352],'z',[[0,.03],[.02,.03],[.024,.015]],sl,9);wmCh(E,.0502,.4,.485,-.4,.4,5,31,'#a29c88',.01);}
{const _a=armorDesign;armorDesign=function(out,g,ya,yb,off,st,seed,opt){if(st!=='sponson')return _a.apply(this,arguments);const sz=(ARMV&&ARMV.sz)||1,yc=ya+Math.min((yb-ya)*.5,.95),[nx,,nz]=g.n,ax=g.b[0]-g.a[0],az=g.b[1]-g.a[1],l=Math.hypot(ax,az)||1,mx=(g.a[0]+g.b[0])/2,mz=(g.a[1]+g.b[1])/2;
  const E=ckOn(p=>out.push(p),p=>[mx+ax/l*p[2]*sz+nx*(off+p[0]*sz),yc+p[1]*sz,mz+az/l*p[2]*sz+nz*(off+p[0]*sz)],1);spnGun(E,mixHex(CAB,'#4e4c3a',.2),0);};}
/* ---------------- 泥よけ ---------------- */
// タイヤの半径を1とした座標：x＝前、y＝上（中心が0）、z＝外。hw＝タイヤの幅の半分、gp＝車体までのすき間
const FAX={};
function faArc(r,a0,a1,n,y){const A=[];for(let i=0;i<=n;i++){const t=(a0+(a1-a0)*i/n)*Math.PI/180;A.push([Math.cos(t)*r,Math.sin(t)*r+(y||0)]);}return A;}
// 折れ線（前から後ろへ）に沿う板。t＝内側への厚み、o＝外へのずれ
function faOff(A,o){return A.map((p,i)=>{const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],g=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[(v[1]-u[1])/l,-(v[0]-u[0])/l];},x=i?g(a,p):g(p,b),y=i<A.length-1?g(p,b):x,m=[x[0]+y[0],x[1]+y[1]],l=Math.hypot(...m)||1,k=o/Math.max(.6,(m[0]*x[0]+m[1]*x[1])/l);return[p[0]+m[0]/l*k,p[1]+m[1]/l*k];});}
function faSh(E,A,t,z0,z1,c,o,bv){E.prof(faOff(A,o||0).concat(faOff(A,(o||0)-t).reverse()),z0,z1,c,0,bv==null?.006:bv);}
const faAt=(A,s)=>{let D=0;const L=[];for(let i=0;i<A.length-1;i++){L.push(Math.hypot(A[i+1][0]-A[i][0],A[i+1][1]-A[i][1]));D+=L[i];}let d=s*D;for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const t=d/L[i],u=[(A[i+1][0]-A[i][0])/L[i],(A[i+1][1]-A[i][1])/L[i]];return{p:[A[i][0]+u[0]*d,A[i][1]+u[1]*d],n:[u[1],-u[0]],D};}d-=L[i];}};
// 沿ってボルトを打つ（z＝面の上の位置の並び）
function faBt(E,A,n,Z,h,r,a,b){a=a==null?.04:a;b=b==null?.96:b;for(let i=0;i<n;i++){const q=faAt(A,a+(b-a)*i/(n-1));for(const z of Z)E.tube([q.p[0]+q.n[0]*(h-.01),q.p[1]+q.n[1]*(h-.01),z],[q.p[0]+q.n[0]*(h+r*.8),q.p[1]+q.n[1]*(h+r*.8),z],r,WMC.sl,5);}}
// 車体から出る支え：板の裏の受けと、すき間を渡る腕2本・座金
function faStay(E,A,hw,gp,S){const {st,sd,sl}=WMC,zb=-hw-gp;for(const s of S||[.3,.7]){const q=faAt(A,s),x=q.p[0]-q.n[0]*.07,y=q.p[1]-q.n[1]*.07;faSh(E,[-.06,-.03,0,.03,.06].map(d=>faAt(A,s+d).p),.06,-hw+.02,hw*.72,sd,-.038,.004);E.tube([x,y,zb-.02],[x,y,-hw+.12],.036,st,9);E.tube([x*.92,y-.2,zb+.01],[x,y-.02,-hw+.1],.022,st,7);E.cbox(x-.08,y-.26,zb-.02,x+.08,y+.07,zb+.02,.012,sd);for(const d of[-.22,.03])for(const e of[-.045,.045])E.tube([x+e,y+d,zb+.015],[x+e,y+d,zb+.036],.0145,sl,6);}}
// 後ろの泥たれ：押さえの金具・ひだのゴム・重しの棒・鎖
function faFlap(E,p,hw,l){const {rb,st,sl}=WMC,x=p[0],y=p[1];E.cbox(x-.035,y-.07,-hw,x+.035,y+.05,hw,.008,st);for(const z of[-.7,-.25,.25,.7])E.tube([x-.03,y-.01,z*hw],[x-.052,y-.01,z*hw],.017,sl,6);E.prof([[x-.014,y],[x+.014,y],[x-.012,y-l*.5],[x-.05,y-l],[x-.075,y-l],[x-.04,y-l*.5]],-hw*.94,hw*.94,rb,0,.004);for(const z of[-.6,-.2,.2,.6])E.tube([x-.016,y-.08,z*hw],[x-.06,y-l+.08,z*hw],.012,'#2c2c2a',5);E.cbox(x-.09,y-l-.01,-hw*.96,x-.035,y-l+.05,hw*.96,.008,sl);wmCn(E,[[x-.05,y-l+.04,hw*.8],[x+.06,y-l*.45,hw*.86],[x+.06,y-.03,hw*.8]],.011);}
const faLamp=(E,x,y,z,r,c)=>{const S=E.side(1,z);S.lathe([0,y,x],'x',[[-.03,r*1.2],[.012,r*1.25],[.018,r]],WMC.st,12);S.glow([.012,y,x],[.026,y,x],r*.85,c||'#d8762e',12);};
FAX.facet=(E,hw,gp,c)=>{const A=[[1.06,.42],[1.0,.76],[.66,1.09],[-.66,1.09],[-1.0,.76],[-1.06,.42]],zo=hw+.1,{hi,lo,dk}=c;faSh(E,A,.04,-hw,zo,lo);faSh(E,A,.13,zo-.035,zo,c.c,.012);faSh(E,A,.03,-hw,-hw+.02,lo,.01);
  for(let i=0;i<5;i++){const a=A[i],b=A[i+1],F=E.face(a[0],a[1],b[0],b[1]),L=F.L,top=i===2;if(top){for(const s of[0,1]){const y0=.03+s*L/2,y1=(s+1)*L/2-(s?.03:.0);F.panel(y0+.008,y1-.008,-hw+.03,zo-.05,.032,s?hi:c.c,.01,.05);F.bolts(y0+.06,y1-.06,-hw+.085,zo-.105,.032,.24,.015);}F.panel(L*.12,L*.36,-hw*.35,hw*.5,.05,dk,.01,.03);F.handle(L*.24,hw*.08,.2,.05,0,WMC.ch);for(let q=0;q<5;q++)F.box(.03,L*(.62+q*.055),-hw*.5,.042,L*(.62+q*.055)+.022,hw*.6,WMC.ch);}
    else{F.panel(.03,L-.03,-hw+.03,zo-.05,.032,i%2?hi:c.c,.01,.045);F.bolts(.075,L-.075,-hw+.085,zo-.105,.032,.28,.015);}}
  // 横のふちに重ねた三角の増し板と、すその留め具
  const S=E.side(1,zo);for(const s of[-1,1]){S.plate([[0,.98,s*.62],[0,1.07,s*.64],[0,.78,s*.97],[0,.72,s*.9]],[.02,0,0],hi);S.nut(.98,s*.68,.02,.013);S.nut(.8,s*.9,.02,.013);S.cbox(-.03,.4,s*1.0-.05,.03,.5,s*1.0+.05,.008,WMC.st);S.nut(.45,s*1.0,.03,.018);}for(let i=0;i<7;i++)S.nut(1.035,-.5+i/6,.0,.012);faLamp(E,.86,.78,zo,.034);faStay(E,A,hw,gp);faFlap(E,[-1.04,.46],hw,.34);};
FAX.round=(E,hw,gp,c)=>{const A=faArc(1.13,8,176,14),zo=hw+.1,{hi,lo}=c;faSh(E,A,.03,-hw,zo,c.c,0,.005);
  // 丸めた縁・2本の盛り上がった筋・継ぎ目の帯と鋲
  for(const [z,r,cc] of[[zo,.032,hi],[-hw,.024,lo]])wmTb(E,faOff(A,-.004).map(p=>[p[0],p[1],z]),r,cc,6);for(const z of[-hw*.4,hw*.42])wmTb(E,A.slice(1,-1).map(p=>[p[0],p[1],z]),.024,hi,4);
  for(const s of[.25,.5,.75]){const B=[-.022,0,.022].map(d=>faAt(A,s+d).p);faSh(E,B,.03,-hw+.02,zo-.02,lo,.016,.004);faBt(E,B,2,[-.8,-.15,.2,.75].map(z=>z*hw),.016,.0115,.15,.85);}
  faSh(E,[0,.04,.08].map(d=>faAt(A,d).p),.045,-hw-.01,zo+.02,WMC.st,.018);{const q=faAt(A,.1);E.tube([q.p[0]+.02,q.p[1],-hw*.5],[q.p[0]+.055,q.p[1]+.01,-hw*.5],.045,WMC.st,10);E.tube([q.p[0]+.05,q.p[1]+.01,-hw*.5],[q.p[0]+.062,q.p[1]+.012,-hw*.5],.037,'#a8553a',10);}
  faLamp(E,.5,1.0,zo+.012,.036);faStay(E,A,hw,gp,[.22,.5,.78]);faFlap(E,[-1.11,.1],hw,.5);
  // 巻いた布を後ろの面に帯で留める
  {const q=faAt(A,.68),x=q.p[0]+q.n[0]*.075,y=q.p[1]+q.n[1]*.075;E.lathe([x,y,0],'z',[[-hw*.8,.05],[-hw*.78,.075],[hw*.74,.075],[hw*.76,.05]],WMC.cv||'#8a7a58',11);for(const z of[-hw*.45,hw*.4])E.lathe([x,y,z],'z',[[-.022,.082],[.022,.082]],'#4e4030',11);}};
FAX.boxy=(E,hw,gp,c)=>{const A=[[1.17,.42],[1.17,.98],[1.02,1.13],[-1.02,1.13],[-1.17,.98],[-1.17,.42]],zo=hw+.1,{hi,lo,dk}=c,{st,sl,ch}=WMC;faSh(E,A,.04,-hw,zo,c.c);faSh(E,A,.16,zo-.03,zo+.012,lo,.008);
  // 前と後ろの面：押し型と補強の柱。上：滑り止めの踏み面
  for(const s of[-1,1]){const F=E.sub(p=>[s*(1.17+p[0]),p[1],p[2]]);F.panel(.5,.92,-hw+.06,zo-.09,.02,hi,.008,.05);F.bolts(.46,.95,-hw+.03,zo-.055,.0,.27,.013);F.stripe(.44,.485,-hw+.05,zo-.05,9,.0,.008);}
  E.tread(.26,.98,1.15,-hw+.03,zo-.04,WMC.sd);
  // 工具箱：ふた・留め金・ちょうつがい・取っ手・押し型
  E.cbox(-.98,1.13,-hw+.06,.2,1.42,zo-.05,.022,c.c);E.cbox(-1.0,1.41,-hw+.045,.22,1.485,zo-.035,.018,hi);E.box(-.97,1.402,-hw+.065,.19,1.414,zo-.055,WMC.rb);const S=E.side(1,zo-.05);for(const z of[-.76,-.02]){S.cbox(-.004,1.33,z-.045,.014,1.41,z+.045,.004,st);S.cbox(.01,1.35,z-.025,.026,1.46,z+.025,.004,sl);S.tube([.025,1.455,z-.04],[.025,1.455,z+.04],.01,ch,6);}S.handle(1.3,-.39,.24,0,0,ch);S.panel(1.17,1.25,-.88,.1,.01,lo,.004,.02);
  for(const x of[-.75,-.35,.05]){E.cbox(x-.05,1.475,-hw+.12,x+.05,1.497,zo-.12,.004,lo);E.tube([x-.06,1.42,-hw+.05],[x+.06,1.42,-hw+.05],.017,st,7);}for(const x of[-1.0,.2])for(const z of[-hw+.065,zo-.055])E.cbox(x-.02,1.14,z-.02,x+.02,1.22,z+.02,.005,st);
  // 横：角の当て板・継ぎ目・乗るための足掛け穴
  const Z=E.side(1,zo+.012);for(const s of[-1,1]){Z.plate([[0,.98,s*1.16],[0,1.12,s*1.02],[0,1.12,s*.82],[0,.98,s*1.03]],[.016,0,0],st);Z.nut(1.06,s*.92,.016,.012);Z.nut(1.02,s*1.08,.016,.012);Z.nut(.5,s*1.09,0,.014);Z.nut(.75,s*1.09,0,.014);}for(let i=0;i<6;i++)Z.nut(1.05,-.62+i*.25,0,.012);faLamp(E,1.08,.62,zo+.012,.036);faStay(E,A,hw,gp,[.35,.65]);faFlap(E,[-1.15,.45],hw,.36);};
FAX.cage=(E,hw,gp,c)=>{const A=faArc(1.13,16,164,14),zo=hw+.08,{st,sd,sl,ch}=WMC,P=(s,h,z)=>{const q=faAt(A,s);return[q.p[0]+q.n[0]*h,q.p[1]+q.n[1]*h,z];};
  // 太い縦の輪4本と横の棒。交わる所に溶接のこぶ、両はしに受けの管
  const Z=[-hw,-hw*.36,hw*.34,zo];Z.forEach((z,i)=>wmTb(E,A.map(p=>[p[0],p[1],z]),i%3?.026:.036,i%3?st:c.c,8));for(let i=0;i<=10;i++){const s=i/10,q=P(s,.0,0);E.tube([q[0],q[1],-hw-.03],[q[0],q[1],zo+.03],i%5?.021:.034,i%5?st:c.c,7);if(i%5)for(const z of Z){const w=P(s,.012,z);E.lathe(w,'z',[[-.03,.02],[-.016,.034],[.016,.034],[.03,.02]],sd,6);}}
  // 間の細かい網と、内側のはねよけのゴム
  for(let i=0;i<20;i++){if(i%2===0)continue;const q=P(i/20,-.012,0);E.tube([q[0],q[1],-hw],[q[0],q[1],zo],.0095,'#6d706c',4);}for(let j=1;j<9;j++){const z=-hw+(zo+hw)*j/9;wmTb(E,A.map(p=>[p[0]*.985,p[1]*.985,z]),.0095,'#6d706c',4);}
  faSh(E,[.3,.4,.5,.6,.7].map(s=>faAt(A,s).p),.016,-hw+.05,zo-.06,WMC.rb,-.045,.003);for(const s of[.33,.5,.67])for(const z of[-hw*.7,hw*.7]){const a=P(s,-.05,z),b=P(s,.03,z);E.tube(a,b,.012,sl,6);}
  // 角の留め具と、下を結ぶ曲げた管・支え
  for(const s of[0,1]){const q=P(s,0,0),g=s?-1:1;for(const z of[-hw,zo]){E.cbox(q[0]-.05,q[1]-.05,z-.045,q[0]+.05,q[1]+.05,z+.045,.012,sd);E.tube([q[0],q[1],z+.04],[q[0],q[1],z+.062],.02,sl,6);}wmTb(E,wmCv([[q[0],q[1],zo],[q[0]+g*.02,q[1]-.1,zo-.02],[q[0]+g*.01,q[1]-.13,zo-.12],[q[0],q[1]-.13,-hw+.12],[q[0]+g*.02,q[1]-.1,-hw+.02],[q[0],q[1],-hw]],3),.022,c.c,7);}
  faStay(E,A,hw,gp,[.24,.76]);{const q=P(.2,.05,hw*.1);E.cbox(q[0]-.05,q[1]-.05,q[2]-.17,q[0]+.05,q[1]+.05,q[2]+.17,.014,st);E.glow([q[0]+.045,q[1],q[2]-.08],[q[0]+.062,q[1]+.004,q[2]-.08],.036,'#ffe6b0',10);E.glow([q[0]+.045,q[1],q[2]+.08],[q[0]+.062,q[1]+.004,q[2]+.08],.036,'#ffe6b0',10);}};
FAX.skirt=(E,hw,gp,c)=>{const A=faArc(1.12,8,172,16),zo=hw+.08,{hi,lo,dk}=c,{st,sl,ch}=WMC;faSh(E,A,.045,-hw,zo,lo);
  // 横の大きな装甲：丸い上の縁と、車輪の見える半円の切り欠き
  const I=faArc(.58,20,160,12,-.03),Q=A.concat(I.slice().reverse());E.prof(Q,zo,zo+.05,c.c,0,.012);const S=E.side(1,zo+.05);
  // 扇形に割った増し板5枚
  const wed=(a0,a1,r0,r1,t,cc)=>{const n=4,O=[],N=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;O.push([Math.cos(a)*r1,Math.sin(a)*r1]);N.push([Math.cos(a)*r0,Math.sin(a)*r0]);}E.prof(O.concat(N.reverse()),zo+.045,zo+.05+t,cc,0,.01);for(const a of[a0+3.5,a1-3.5])for(const r of[r0+.055,r1-.05])S.nut(Math.sin(a*Math.PI/180)*r,Math.cos(a*Math.PI/180)*r,t,.0165);};
  [[14,43],[46,74],[77,103],[106,134],[137,166]].forEach(([a,b],i)=>wed(a,b,.68,1.05,i%2?.05:.035,i%2?hi:c.c));wmTb(E,I.map(p=>[p[0],p[1],zo+.05]),.026,st,7);wmTb(E,A.map(p=>[p[0],p[1],zo+.045]),.024,st,7);
  // 放熱の切れ込み・点検の丸ぶた・取っ手・上のちょうつがい
  for(let i=0;i<5;i++)S.panel(.75+i*.045,.772+i*.045,-.11,.11,.054,ch,.002,.008);S.lathe([.035,.62,-.62],'x',[[0,.085],[.024,.085],[.03,.07]],st,14);S.nut(.62,-.62,.062,.022);S.handle(.6,.62,.16,.035,1,ch);
  for(const a of[42,90,138]){const x=Math.cos(a*Math.PI/180)*1.12,y=Math.sin(a*Math.PI/180)*1.12;E.cbox(x-.07,y-.03,zo-.06,x+.07,y+.03,zo+.06,.01,st);E.tube([x-.08,y+.02,zo+.02],[x+.08,y+.02,zo+.02],.022,sl,7);}
  faBt(E,A,9,[-hw+.06,hw*.6],.0,.014);wmCh(S,.052,.5,.66,-.95,.95,5,17,'#a8a490',.012);faStay(E,A,hw,gp,[.28,.72]);faFlap(E,[-1.08,.2],hw,.3);};
FAX.rally=(E,hw,gp,c)=>{const A=faArc(1.1,14,168,16),zo=hw+.12,{hi,lo,dk}=c,{st,sl,ch,rb}=WMC;faSh(E,A,.035,-hw,hw*.55,c.c);
  // 外へふくらむ張り出し：断面を持つ厚い縁
  {const sec=[[0,hw*.5],[.035,hw*.55],[.055,hw*.8],[.03,zo-.02],[-.06,zo],[-.15,zo-.015],[-.15,zo-.05],[-.05,zo-.06],[-.04,hw*.5]],R=A.map((p,i)=>{const q=faAt(A,i/(A.length-1));return sec.map(([h,z])=>[q.p[0]+q.n[0]*h,q.p[1]+q.n[1]*h,z]);});wmRg(E,R,hi);}
  // 張り出しを留める大きな鋲と座金・縁のゴム
  for(let i=0;i<9;i++){const q=faAt(A,.05+i*.1125),p=h=>[q.p[0]+q.n[0]*h,q.p[1]+q.n[1]*h,hw*.62];E.tube(p(.03),p(.05),.032,st,9);E.tube(p(.045),p(.066),.017,sl,6);}wmTb(E,A.map((p,i)=>{const q=faAt(A,i/(A.length-1));return[q.p[0]-q.n[0]*.15,q.p[1]-q.n[1]*.15,zo-.03];}),.02,rb,6);
  // 上の吸気の切れ込み
  for(let i=0;i<5;i++){const s=.56+i*.045,B=[0,.012,.024].map(d=>faAt(A,s+d).p);faSh(E,B,.02,-hw*.7,hw*.35,i%2?dk:ch,.012+i%2*.006,.003);}
  // 前の灯り：管の枠に載せた2つの丸い灯り
  {const q=faAt(A,.24),L=E.at(q.p[0]+.02,q.p[1]+.02,0);for(const z of[-hw*.45,hw*.35]){L.tube([-.03,-.03,z],[.02,.06,z],.018,st,7);L.lathe([-.06,.09,z],'x',[[0,.035],[.03,.075],[.08,.085],[.1,.09],[.115,.09],[.115,.078]],i=>i>2?sl:st,16);L.glow([.045,.09,z],[.055,.09,z],.076,'#ffe6b0',16);for(const e of[-.035,.035])L.tube([.063,.09-.07,z+e],[.063,.09+.07,z+e],.005,ch,4);}wmTb(L,wmCv([[-.02,0,-hw*.45],[-.06,.02,-hw*.05],[-.02,0,hw*.35]],4),.009,rb,5);}
  faLamp(E,.1,1.03,zo,.036);faStay(E,A,hw,gp,[.3,.72]);faFlap(E,[-1.06,.28],hw,.42);faBt(E,A,7,[-hw+.05],.0,.013);};
FAX.step=(E,hw,gp,c)=>{const n=7,A=faArc(1.08,20,160,n),zo=hw+.08,{hi,lo,dk}=c,{st,sl,ch}=WMC;faSh(E,A,.03,-hw,zo,dk,-.01);
  // うろこのように重なる7枚。1枚ずつ手前が浮き、次の板の下へ入る
  for(let i=0;i<n;i++){const k=i<n/2?0:1,a=A[i],b=A[i+1],mid=i===(n-1)/2,F=E.face(a[0],a[1],b[0],b[1]),L=F.L,up=mid?[.06,.06]:k?[.035,.085]:[.085,.035],z0=-hw+.0,z1=zo+.02;const sl0=[[0,-.03],[up[0]-.0,-.03],[up[1],L+.03],[0,L+.03]];F.prof(sl0,z0,z1,i%2?hi:c.c,0,.01);
    const at=(t)=>up[0]+(up[1]-up[0])*t;for(const t of[.25,.75])for(const z of[z0+.07,z1-.07])F.tube([at(t)-.01,L*t,z],[at(t)+.012,L*t,z],.0155,sl,6);const e=k?L-.012:.012;F.cbox(at(e/L)-.01,e-.022,z0+.12,at(e/L)+.014,e+.022,z1-.12,.004,lo);if(i===3){F.panel(L*.25,L*.75,-hw*.45,hw*.45,.015,dk,.004,.03,.058);F.handle(L*.5,0,.22,.07,0,ch);}
    // 横のちょうつがいの軸
    const S=E.side(1,z1);S.lathe([0,a[1]-.045,a[0]*.96],'x',[[-.02,.035],[.018,.035],[.024,.02]],st,10);S.nut(a[1]-.045,a[0]*.96,.022,.014);}
  {const a=A[n],S=E.side(1,zo+.02);S.lathe([0,a[1]-.045,a[0]*.96],'x',[[-.02,.035],[.018,.035],[.024,.02]],st,10);}
  wmTb(E,faOff(A,-.075).map(p=>[p[0],p[1],zo-.01]),.02,st,7);faLamp(E,.0,.98,zo-.0,.034);faStay(E,A,hw,gp,[.28,.72]);faFlap(E,[-1.0,.4],hw,.38);};
FAX.era=(E,hw,gp,c)=>{const n=8,A=faArc(1.08,20,160,n),zo=hw+.08,{hi,lo,dk}=c,{st,sl,ch}=WMC,R=t9R(41);faSh(E,A,.04,-hw,zo,lo);faSh(E,A,.1,zo-.025,zo+.01,c.c,.01);const m=Math.max(1,Math.round((zo+hw)/.36));
  for(let i=0;i<n;i++){const a=A[i],b=A[i+1],F=E.face(a[0],a[1],b[0],b[1]),L=F.L;for(const y of[.06,L-.06])F.panel(y-.014,y+.014,-hw+.02,zo-.04,.025,st,.003,.004);F.cells(-hw+.02,zo-.04,(zo+hw-.06)/m,(l,r,j)=>{if(i===5&&j===m-1){/* 1つ外れた跡：受けの台とボルトだけ */for(const y of[.09,L-.09])F.cbox(.02,y-.02,l+.05,.045,y+.02,r-.05,.004,st);return;}const cc=shadeHex(mixHex(c.c,'#6a6650',.3),.9+R()*.2);F.panel(.018,L-.018,l+.012,r-.012,.1,cc,.018,.025,.02);for(const y of[.06,L-.06])for(const z of[l+.05,r-.05])F.nut(y,z,.118,.0125);F.panel(L*.38,L*.62,l+.06,r-.06,.01,shadeHex(cc,.75),.003,.01,.118);});}
  // 箱をつなぐ配線と、端の押さえ
  wmTb(E,faOff(A,.01).slice(1,-1).map(p=>[p[0],p[1],-hw-.0]),.014,WMC.rb,5);for(const s of[0,n]){const p=A[s];E.cbox(p[0]-.06,p[1]-.05,-hw,p[0]+.06,p[1]+.04,zo,.01,st);}const S=E.side(1,zo+.01);for(let i=1;i<n;i++)S.nut(A[i][1]*.955,A[i][0]*.955,0,.0135);faLamp(E,.8,.62,zo+.0,.034);faStay(E,A,hw,gp,[.28,.72]);faFlap(E,[-1.0,.4],hw,.36);};
function faParts(P,k,R,w,gap,fx){const E=ckOn(p=>P.push(p),p=>[p[0]*R*fx,p[1]*R,p[2]*R],1);wmLite(E);const c=shadeHex(CAB,.92);FAX[k](E,w/2/R,Math.max(.1,gap)/R,{c,hi:shadeHex(c,1.12),lo:shadeHex(c,.84),dk:shadeHex(c,.66)});}
{const _f=faMesh;faMesh=function(k,R,w,gap){if(!FAX[k])return _f.apply(this,arguments);const key='S'+[k,R.toFixed(2),w.toFixed(2),gap.toFixed(2),FRONT,CAB].join();if(FAM[key])return FAM[key];const P=[];try{faParts(P,k,R,w,gap,FRONT);}catch(e){console.error(e);return _f.apply(this,arguments);}return FAM[key]=fillMesh(mkMesh(),P,{});};}
{const _g=gearIcon;gearIcon=function(g,k){if(g!=='FA'||!FAX[k])return _g.apply(this,arguments);const key='fa9_'+k;if(THUMB[key])return THUMB[key];try{const P=[];faParts(P,k,1,.7,.1,1);return THUMB[key]=thumbFromParts(P,0,.6,0);}catch(e){console.error(e);return null;}};}
/* ---------------- 装甲床（平板の形） ---------------- */
{const _p=afloorPart,near=(k,i,j)=>inB(i,j)&&AFD[k]&&AFD[k][j*L+i];
afloorPart=function(out,k,i,j,y,d,t,hOv){const st=AFKEYS[d-1]||'plate';if(st==='tread')return _p.apply(this,arguments);const h=hOv||AFH[t]||.25,x0=i-L/2,z0=j-W/2,R=rng(i*37+j*91+k*13),yt=y+h,{sl,sd,ch}=WMC;
  // 外に見える辺だけ細かく作る。n＝外向き、F＝その面（x＝外、y＝上、z＝横 -.5〜.5）
  let q0=0;if(AFD[k])for(const v of AFD[k])if(v)q0++;const LT=q0>24;
  const D=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!near(k,i+a,j+b)),E=ckOn(p=>out.push(p),p=>[x0+.5+p[0],y+p[1],z0+.5+p[2]],1),Fs=D.map(([a,b])=>E.sub(p=>[a*(.5+p[0])+b*p[2],p[1],b*(.5+p[0])+a*p[2]]));
  const core=(m,c,ht)=>{const e=(a,b)=>D.some(q=>q[0]===a&&q[1]===b)?m:0;E.box(-.5+e(-1,0),0,-.5+e(0,-1),.5-e(1,0),ht,.5-e(0,1),c);};
  if(st==='plate'){const c=mixHex(CAB,'#4e4c3a',.18),lo=shadeHex(c,.8),hi=shadeHex(c,1.1),n=clamp(Math.round(h/.5),1,4),H=h/n;core(.05,lo,h-.03);
    // 上：面取りの厚い板・沈めたボルト・つり上げの環か点検ふた
    const U=E.up(h-.035);U.panel(-.488,.488,-.488,.488,.035,(i+j)%2?c:hi,.012,.035);if(!LT)for(const a of[-.4,.4])for(const b of[-.4,.4])U.tube([.03,a,b],[.046,a,b],.022,sl,6);const m=(i*3+j*5+k)%4;if(m===0){U.panel(-.2,.2,-.2,.2,.014,lo,.004,.05,.033);U.handle(0,0,.16,.045,0,ch);for(const a of[-.15,.15])for(const b of[-.15,.15])U.tube([.045,a,b],[.055,a,b],.011,sl,6);}else if(m===2){U.path([[.03,-.0,-.045],[.075,0,-.04],[.075,0,.04],[.03,0,.045]],.013,ch,6,3);U.panel(-.05,.05,-.09,.09,.008,sd,.002,.02,.033);}else wmCh(U,.0355,-.42,.42,-.42,.42,3,i*7+j*3+1,shadeHex(c,1.3),.012);
    for(const F of Fs){for(let q=0;q<n;q++){const a=q*H+.012,b=(q+1)*H-(q===n-1?.03:.012);F.panel(a,b,-.49,.49,.05,q%2?c:hi,.014,.04,-.055);for(const e of[-.42,.42])for(const f of b-a>.3?[a+.06,b-.06]:[(a+b)/2])F.tube([-.008,f,e],[.01,f,e],.018,sl,6);}F.cbox(-.03,0,-.5,.028,.06,.5,.008,sd);if((i+j)%2)F.panel(h*.4,h*.4+.1,-.13,.13,.012,lo,.004,.03,-.006);
    }}
  else if(st==='block'){const n=clamp(Math.round(h/.42),1,5),H=h/n;core(.09,shadeHex(CAB,.5),h-.07);const col=()=>shadeHex(mixHex(CAB,'#5c5a48',.25),.92+R()*.16),U=E.up(h-.08);
    for(const a of[-.25,.25])for(const b of[-.25,.25]){const c=col();U.panel(a-.238,a+.238,b-.238,b+.238,.08+(R()-.5)*.014,c,.028,.045);U.panel(a-.09,a+.09,b-.09,b+.09,.006,shadeHex(c,.78),.002,.03,.083);if(!LT)for(const e of[-1,1])U.tube([.07,a+e*.165,b+e*.165],[.094,a+e*.165,b+e*.165],.019,sl,6);}
    // 横：積んだ箱（半分ずつずらす）と、押さえの帯
    for(const F of Fs){for(let q=0;q<n;q++){const S=(q+i+j)%2?[[-.49,-.01],[.01,.49]]:[[-.49,-.26],[-.24,.24],[.26,.49]];for(const [a,b] of S){const c=col();F.panel(q*H+.01,(q+1)*H-(q===n-1?.075:.01),a,b,.1,c,.024,.035,-.1);const m=(a+b)/2,yy=(q+.5)*H;if(b-a>.3){for(const e of[-1,1])F.tube([-.008,yy+e*H*.3,m+e*(b-a)*.36],[.012,yy+e*H*.3,m+e*(b-a)*.36],.016,sl,6);F.panel(yy-.03,yy+.03,m-.08,m+.08,.007,shadeHex(c,.75),.002,.02,-.004);}}}for(const e of[-.32,.32])F.panel(.0,h-.02,e-.02,e+.02,.01,sd,.003,.004,.0);}}
  else if(st==='sandbag'){const n=clamp(Math.round(h/.17),1,12),H=h/n;core(.1,shadeHex(mixHex(CAB,'#97885f',.7),.55),h-.06);const cl=()=>shadeHex(mixHex(mixHex(CAB,'#b09a6a',.55),['#a8946a','#97885f','#8a7f5e'][R()*3|0],.4),.9+R()*.2);
    // 袋：真ん中がふくらみ、両はしを絞った形。口の縫い目も付ける
    const bag=(F,y0,zc,l,dp,hh,ax,tie)=>{const c=cl(),sg=R()*.012,ring=(u,k)=>[...Array(LT?6:8)].map((_,q,A)=>{const a=(q+.5)*TAU/A.length,ca=Math.cos(a),sa=Math.sin(a),pw=v=>Math.sign(v)*Math.pow(Math.abs(v),.72);return[-dp/2+.02+pw(ca)*dp/2*k,y0+hh/2+pw(sa)*hh/2*Math.min(1,k*1.05)-sg*(1-u*u),zc+u*l/2];});F.rings(LT?[ring(-1,.6),ring(-.6,1.03),ring(.6,1.03),ring(1,.6)]:[ring(-1.02,.5),ring(-.86,.9),ring(-.35,1.05),ring(.35,1.04),ring(.86,.89),ring(1.02,.5)],c);if(tie)F.tube([.0-dp*.2,y0+hh*.55,zc+l*.47],[.0-dp*.2,y0+hh*.6,zc+l*.53],.02,shadeHex(c,.75),5);};
    for(const F of Fs)for(let q=0;q<n;q++){const o=(q+i+j)%2?.25:0,S=o?[[-.25,.49],[.25,.49]]:[[-.375,.24],[0,.49],[.375,.24]];for(const [m,l] of S)bag(F,q*H-.008,m,l,.25,H*1.16,0,q%3===0&&l>.3);}
    // 上：並べて置いた袋（外の辺では縁の袋の内側だけ）
    const U=E.sub(p=>[p[2],p[1],p[0]]);for(let r=0;r<4;r++){const a=-.375+r*.25;for(const [m,l] of r%2?[[-.25,.49],[.25,.49]]:[[-.375,.24],[0,.49],[.375,.24]])bag(U.sub(p=>[p[0]+a+.13,p[1],p[2]]),h-.125,m,l,.265,.15,1,0);}}
  else{const c=shadeHex(mixHex(CAB,'#8a8a84',.45),1.02),lo=shadeHex(c,.86),hi=shadeHex(c,1.07),n=clamp(Math.round(h/.3),1,7),H=h/n;core(.03,lo,h-.05);const U=E.up(h-.05);
    // 上：打ち継ぎで割れた4枚。角の欠けから鉄筋がのぞく
    const cx=(R()-.5)*.24,cz=(R()-.5)*.24,Q=[[-.492,cx-.008,-.492,cz-.01],[cx+.008,.492,-.492,cz+.03],[-.492,cx-.008,cz+.01,.492],[cx+.008,.492,cz+.05,.492]],mis=(i*5+j*3+k)%5;Q.forEach(([a,b,e,f],q)=>U.panel(a,b,e,f,.05-(q%2)*.004-(R()*.006),q%3?c:hi,.012,.008+R()*.02));
    if(mis<2){const s=mis?1:-1;U.panel(s*.32-.09,s*.32+.09,-.36,-.16,.005,shadeHex(c,.68),.001,.05,.047);for(const e of[-.3,-.22])U.tube([.053,s*.32-.1,e],[.053,s*.32+.1,e],.0095,'#6c6257',5);}else if(mis===2){for(const e of[-.06,.06])U.tube([.03,.25,e],[.085,.25,e],.013,ch,6);U.tube([.085,.25,-.07],[.085,.25,.07],.013,ch,6);}
    for(let q=0;q<3;q++){const a=[(R()-.5)*.8,(R()-.5)*.8],b=[a[0]+(R()-.5)*.3,a[1]+(R()-.5)*.3],m=[(a[0]+b[0])/2+.03,(a[1]+b[1])/2-.03];wmTb(U,[[.047,...a],[.047,...m],[.047,...b]],.0035,shadeHex(c,.74),3);}
    // 横：型枠の板の跡（段ごとに少しずれる）・締め穴・上の角の鋼の当て
    for(const F of Fs){for(let q=0;q<n;q++){const o=(R()-.5)*.012;F.panel(q*H+.005,(q+1)*H-.005,-.495,.495,.03,shadeHex(c,.9+R()*.14),.006,.012,-.035+o);if(q%2===0&&H>.1)for(const e of[-.25,.25])F.tube([-.02,(q+.5)*H,e],[.004,(q+.5)*H,e],.021,shadeHex(c,.5),8);}F.cbox(-.04,h-.036,-.5,.01,h+.004,.5,.005,'#6a6b66');for(const e of[-.33,.33])F.tube([.004,h-.018,e],[.018,h-.018,e],.011,sl,6);if((i+j)%3===0){const e=(R()-.5)*.5;F.panel(.03,.03+h*.2,e-.12,e+.12,.004,shadeHex(c,.66),.001,.05,.0);for(const g of[-.05,.05])F.tube([.004,.02,e+g],[.004,.04+h*.2,e+g],.0095,'#6c6257',5);}}}
};}
