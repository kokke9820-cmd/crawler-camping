'use strict';
/* ================= 中心部（不可侵地域）の地形と川（作者の決定 2026-12-30） =================
   「3本の流れを別の線で渦を巻くように中心に流す。黒い砂漠の波や砂丘も同じうねりで」「いびつでランダムな渦に。中心に向かい河岸段丘のように削れていく地形に」
   「川は全て渡れる浅瀬。脚をとられる。汚染された水」「汚染は中心に向かうほど進み、最初は塩湖の色」
   ・川の線と水面の高さは js/center-data.js（CTD。描き込みの線から道具で作る）。始まりは塩湖の西の滝3本の池（js/kel-fall.js）
   ・地面 ctH（map.js の groundH から）：中心へ7段で下がる段丘、うねりにそった黒い砂丘、川岸の低い段。どの段も車両で越えられる坂にする
   ・水：深さ約0.5m。どこでも渡れるが、速さが半分以下になる（js/kel-wade.js の wdV）。色と害は、水面が低いほど（中心ほど）進む（ctPol）
   river.js のすぐ後、map.js より前に読む。使うのは MAP.rg（道の勾配）が決まってから */
const CTZ={R:7300,SR:[[4650,18],[3900,22],[3200,26],[2550,28],[1950,28],[1400,28],[880,24]],ST:[[75,7],[190,12],[330,15],[500,18],[690,20]],
  G:40,N:368,X0:18640,Z0:18640,CEL:128,NR:200,RAD:900,dep:.5,pond:480,isl:330,
  slow:.5/* 水の中の速さは、陸の半分より上げない */,vmax:45/* 川の中のいちばん速い速さ km/h（軽い車両） */,hv:.16/* 重さが10倍になるごとに、さらに落とす割合 */,safe:.25/* ここまでの汚れは体に害がない */,hurt:45/* いちばん汚れた水で、1時間に下がる体調 */,A:null,busy:0};
const ctHs=(i,j)=>{let n=Math.imul(i,374761393)^Math.imul(j,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
const ctN=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=ctHs(i,j),b=ctHs(i+1,j),c=ctHs(i,j+1),d=ctHs(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
const ctBase=r=>{const u=clamp(r/50,0,CTD.B.length-1.01),i=u|0;return(CTD.B[i]+(CTD.B[i+1]-CTD.B[i])*(u-i))/10;};
// 川の点・近い所を引く表・遠くまでの距離の表（40mおき）を、はじめて近づいたときに1回だけ作る
function ctInit(){if(CTZ.A)return true;if(CTZ.busy||!MAP.rg||typeof CTD==='undefined')return false;CTZ.busy=1;const C=new Map(),N=CTZ.N,G=CTZ.G;
  const A=CTD.A.map((d,k)=>{const P=[];let x=0,z=0,w=0,s=0;for(let i=0;i<d.length;i+=3){x+=d[i];z+=d[i+1];w+=d[i+2];const o=P[P.length-1];if(o)s+=Math.hypot(x-o.x,z-o.z);P.push({x,z,w:w/100,s,hw:24+16*ctN(x/420+15,z/420)});}
    const n=P.length;P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;p.sl=(a.w-b.w)/l;p.hw*=.55+.45*smooth01(p.s/260);});
    for(let i=0;i+1<n;i++){const a=P[i],b=P[i+1],m=CTZ.NR,c=CTZ.CEL;for(let u=Math.floor((Math.min(a.x,b.x)-m)/c);u<=Math.floor((Math.max(a.x,b.x)+m)/c);u++)for(let v=Math.floor((Math.min(a.z,b.z)-m)/c);v<=Math.floor((Math.max(a.z,b.z)+m)/c);v++){const q=u*4096+v;let L=C.get(q);if(!L)C.set(q,L=[]);L.push(k,i);}}
    // 40mおきの距離(m)と水面(×20)
    const D=new Uint16Array(N*N).fill(65535),H=new Int16Array(N*N),R=CTZ.RAD/G;for(let i=0;i<n;i+=2){const p=P[i],u=(p.x-CTZ.X0)/G,v=(p.z-CTZ.Z0)/G,h=Math.round(p.w*20);for(let j=Math.max(0,Math.ceil(v-R));j<=Math.min(N-1,v+R);j++)for(let q=Math.max(0,Math.ceil(u-R));q<=Math.min(N-1,u+R);q++){const e=Math.hypot(q-u,j-v)*G,c=j*N+q;if(e<D[c]){D[c]=e;H[c]=h;}}}
    P.D=D;P.H=H;P.sl0=P[0].w;return P;});CTZ.C=C;CTZ.top=Math.max(...A.map(P=>P[0].w));CTZ.A=A;CTZ.busy=0;return true;}
// いちばん近い川：[川, 岸までの距離（−は水の中）, 水面, 番号, 端数, 真ん中からの距離]。170m より遠ければ null
const CTQ=[0,0,0,0,0,0],CTL=[[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0]];
function ctNear(x,z){if(!CTZ.A&&!ctInit())return null;const L=CTZ.C.get(Math.floor(x/CTZ.CEL)*4096+Math.floor(z/CTZ.CEL));for(const q of CTL)q[5]=1e9;if(!L)return null;let bd=1e9,b=null;
  for(let i=0;i<L.length;i+=2){const P=CTZ.A[L[i]],a=P[L[i+1]],c=P[L[i+1]+1],u=c.x-a.x,v=c.z-a.z,t=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1),0,1),d=Math.hypot(x-a.x-u*t,z-a.z-v*t),q=CTL[L[i]];if(d<q[5]){q[0]=L[i];q[5]=d;q[3]=L[i+1];q[4]=t;q[1]=d-(a.hw+(c.hw-a.hw)*t);q[2]=a.w+(c.w-a.w)*t;}}
  for(const q of CTL)if(q[5]<CTZ.NR&&q[1]<bd){bd=q[1];b=q;}return b;}
const ctR=(x,z)=>Math.hypot(x-CRT.cx,z-CRT.cz);
const ctPondR=(x,z)=>CTZ.pond+(ctN(x/140+3,z/140)-.5)*150;
// 岸までの距離（川と真ん中の池。−は水の中）
function ctSD(x,z){const r=ctR(x,z);if(r>CTZ.R||!CTZ.A&&!ctInit())return 1e9;const q=ctNear(x,z);let d=q?q[1]:1e9;if(r<900)d=Math.min(d,Math.max(r-ctPondR(x,z),CTZ.isl-r));return d;}
const ctKeep=(x,z,m)=>ctSD(x,z)<m+10||ctR(x,z)<720;/* 真ん中の島には、岩や残骸を置かない */
// いる所の水面の高さ（水の外は null）
function ctW(x,z){const r=ctR(x,z);if(r>CTZ.R||!CTZ.A&&!ctInit())return null;if(r<ctPondR(x,z)&&r>CTZ.isl-75)return CTD.P-(r<CTZ.isl+90&&r<CTZ.isl+(ctN(x/90+8,z/90)-.5)*150?99:0);const q=ctNear(x,z);return q&&q[1]<0?q[2]:null;}
const ctDep=(x,z)=>{const w=ctW(x,z);return w==null?0:Math.max(0,w-groundH(x,z));};
// 汚れ（0＝塩湖と同じ〜1＝真ん中の池）。水面が低いほど進む
const ctPolW=w=>clamp(((CTZ.top||-368)-w)/((CTZ.top||-368)-CTD.P),0,1),ctPol=(x,z)=>{const w=ctW(x,z);return w==null?0:ctPolW(w);};
// ゆがんだ「中心からの遠さ」。段のふちも砂丘もこれにそうので、まん丸にならない
const ctRl=(x,z,r)=>r*(1+smooth01((r-250)/1200)*(ctN(x/2300+3,z/2300+8)-.5)*.42);
const ctRw=(x,z,r)=>r*(1+smooth01((r-250)/1200)*((ctN(x/2300+3,z/2300+8)-.5)*.42+(ctN(x/800+30,z/800)-.5)*.11+(ctN(x/260,z/260+60)-.5)*.025));
// 効きめ（0〜1）。ふちは不ぞろいに、大きな崖（塩湖の岸）と、アルコ・ヴェガのまわりでは消す
function ctK(x,z,r,h){if(r>CTZ.R)return 0;let k=1-smooth01((r+(ctN(x/900+7,z/900)-.5)*900-5850)/900);if(k<=0)return 0;k*=1-smooth01((h-ctBase(r)-22)/45);if(r>5000)for(const o of[ARC.s,VGA.s])if(o)k*=smooth01((Math.hypot(x-o.x,z-o.z)-1150)/700);return k;}
let CTX=NaN,CTY=NaN,CTI=NaN,CTO=0,CTKV=0;
function ctH(x,z,h){const r=ctR(x,z);if(r>CTZ.R||!CTZ.A&&!ctInit())return h;if(x===CTX&&z===CTY&&h===CTI)return CTO;const g=h,b=ctBase(r),q=ctRw(x,z,r),f=ctK(x,z,r,g),cm=1-smooth01((g-b-22)/45);let v=g;
  // 川：近くは線から、遠くは40mおきの表から
  const nr=ctNear(x,z),G=CTZ.G,N=CTZ.N,u=clamp((x-CTZ.X0)/G,0,N-1.01),w=clamp((z-CTZ.Z0)/G,0,N-1.01),gi=u|0,gj=w|0,fu=u-gi,fv=w-gj,c=gj*N+gi,n1=ctN(x/420+15,z/420),n2=ctN(x/130+15,z/130),wr=.2+1.5*Math.pow(ctN(x/300+44,z/300+9),2);let dm=1e9,cv=1e9,nd=1e9,nv=0;
  for(let a=0;a<3;a++){const A=CTZ.A[a],D=A.D,H=A.H,L=CTL[a];let d=1e9,W=0,hw=24+16*n1;if(D[c]<65535&&D[c+1]<65535&&D[c+N]<65535&&D[c+N+1]<65535){d=(D[c]*(1-fu)+D[c+1]*fu)*(1-fv)+(D[c+N]*(1-fu)+D[c+N+1]*fu)*fv;W=((H[c]*(1-fu)+H[c+1]*fu)*(1-fv)+(H[c+N]*(1-fu)+H[c+N+1]*fu)*fv)/20;}
    if(L[5]<CTZ.NR){const k=1-smooth01((L[5]-110)/55);hw=lerp(hw,L[5]-L[1],k);d=d>1e8?L[5]:lerp(d,L[5],k);W=W?lerp(W,L[2],k):L[2];}if(d>1e8)continue;dm=Math.min(dm,d);
    const e=d*(.62+.8*n1)+(n2-.5)*60*clamp((d-60)/150,0,1);let t=d<hw?-Math.min(CTZ.dep*(.75+.5*n2),(hw-d)*.16):.9*smooth01((d-hw)/14);if(d>hw+4)for(const[p,s]of CTZ.ST)t+=s*smooth01((e-p)/(22+70*wr)+.5)*smooth01((d-hw-4)/12);t+=Math.max(0,d-700)*.6;cv=Math.min(cv,W+t);if(d-hw<nd){nd=d-hw;nv=W+t;}}
  if(nd<75&&nv>cv)cv=lerp(nv,cv,smooth01((nd-12)/63));/* 2本の川が近い所：低い方の谷で、高い方の川底まで削らない（水面が浮いた） */
  if(f>0){const l=ctRl(x,z,r);let tp=b;{const wd=80+170*Math.pow(ctN(x/520+90,z/520),3);for(const[a,s]of CTZ.SR)tp-=s*(1-smooth01((q-a)/wd+.5));}tp=lerp(tp,g,smooth01((r-5300)/700));
    // 黒い砂丘：渦の筋にそった尾根。段のふちと川のそばでは低くする
    const an=Math.atan2(z-CRT.cz,x-CRT.cx)/(2*Math.PI),n=10*an+(l+(ctN(x/900+70,z/900)-.5)*420+(ctN(x/330+70,z/330)-.5)*70)/290,i=Math.floor(n),p=n-i,id=((i%10)+10)%10,sg=smooth01((ctN(x/900+id*23.7,z/900+5)-.25)/.4),cr=p<.62?smooth01(p/.62):1-smooth01((p-.62)/.38);let ne=1;for(const[a]of CTZ.SR)ne=Math.min(ne,smooth01((Math.abs(q-a)-40)/170));
    const m=31*an+(l+(ctN(x/420+7,z/420)-.5)*150)/80,mp=m-Math.floor(m),rp=mp<.65?smooth01(mp/.65):1-smooth01((mp-.65)/.35),cl=smooth01((dm-120)/420);
    v=lerp(g,tp+38*sg*(.15+.85*ne)*cl*smooth01((r-900)/1800)*cr+rp*3*(.3+.7*cl)*smooth01((r-400)/400)+ctN(x/50,z/50)*1.2,f);}
  if(cv<v)v=lerp(v,cv,dm<110?1:Math.max(cm,1-smooth01((dm-110)/60)));
  if(r<1100){const pr=ctPondR(x,z),P=CTD.P;if(r<pr)v=P-Math.min(CTZ.dep*(.8+.4*n2),(pr-r)*.12,Math.max(.1,r-CTZ.isl+75)*.1);/* 中の島 */else if(r<pr+170)v=lerp(Math.min(v,P+.9),v,smooth01((r-pr)/170));if(r<CTZ.isl+90){const q=CTZ.isl+(ctN(x/90+8,z/90)-.5)*150;if(r<q)v=P+Math.min(5,(q-r)*.1)+ctN(x/60,z/60)*1.5*smooth01((q-r)/60);}v+=hrtUp(x,z,r);}
  CTX=x;CTY=z;CTI=h;CTKV=f;return CTO=v;}
// 粗い地面は、水面より下に敷く（点が川の幅より粗いと、水がかくれる）
function ctLow(x,z,S,h){const r=ctR(x,z);if(r>CTZ.R||!CTZ.A)return h;if(S>100){for(const P of CTZ.A)for(let i=0;i<P.length;i+=2){const p=P[i];if(Math.abs(p.x-x)<S*1.5&&Math.abs(p.z-z)<S*1.5)h=Math.min(h,p.w-1.4);}}else{const q=ctNear(x,z);if(q)for(const L of CTL)if(L[5]<CTZ.NR&&L[1]<S*1.5)h=Math.min(h,L[2]-1.4-Math.min(30,S*.6*Math.max(0,CTZ.A[L[0]][L[3]].sl)));}if(r<ctPondR(x,z)+S*1.2&&r>CTZ.isl-S*.3&&!(S<90&&r<CTZ.isl))h=Math.min(h,CTD.P-1.4);return h;}
/* 地面の色：黒い砂。川のそばは少し明るい灰色、段の崖は赤茶と黒の地層 */
function ctCol(x,z,c,h,ny){const r=ctR(x,z);if(r>CTZ.R||!CTZ.A)return c;const k=ctK(x,z,r,Math.min(h,ctBase(r)));if(k<=0)return c;const q=ctNear(x,z),lw=q?1-smooth01((q[1]-10-ctN(x/38,z/38)*40)/70):0,dp=clamp((CTZ.top-h)/(CTZ.top-CTD.P),0,1),n=ctN(x/210,z/210)-.5,m=ctN(x/33,z/33)-.5;
  let b=lerp3([70,64,71],[86,76,77],dp).map(v=>v*(1+n*.28+m*.14));if(lw>0)b=lerp3(b,lerp3([138,132,124],[122,108,80],q?ctPolW(q[2]):0),lw*.6);
  if(q&&q[1]<5)b=lerp3(b,lerp3([84,94,90],[60,50,34],ctPolW(q[2])),1-smooth01((q[1]-1)/4));/* ぬれた岸 */
  let st=r<600?0:smooth01((.965-ny)/.05);if(st>0){const w=ctRw(x,z,r);let e=1e9;for(const[a]of CTZ.SR)e=Math.min(e,Math.abs(w-a));st*=Math.max(q?1-smooth01((q[1]-110)/60):0,1-smooth01((e-120)/90));}/* 地層は段の崖と川岸だけ。砂丘の急な面は黒い砂のまま */if(st>0){const y=h*.62+ctN(x/90,z/90)*5,L=Math.sin(y)+.6*Math.sin(y*.37+1);b=lerp3(b,L>.25?[150,116,98]:L>-.5?[100,78,72]:[58,50,55],st*.8);}
  return lerp3(c,b,smooth01(k*1.6));}
// 風紋・岩などの模様の割合 [砂, 岩, ひび, 塩, 効きめ]。黒い砂に橙の砂をかぶせない
// 中心部の岩と残骸：黒い砂をかぶった色にする（鉱石の岩は中身の色が分かるよう弱く）
function ctRock(o,F){const w=ctSoil(o.x,o.z);if(w<=0)return F;const k=w*(o.st==='junk'?.6:o.st==='vein'||o.st==='orec'?.45:.92);const T=(r,g,b)=>{const l=r*.3+g*.59+b*.11;return[lerp(r,l*.68,k),lerp(g,l*.65,k),lerp(b,l*.77,k)];};return F.map(f=>{const c=RKa(f.c),o={...f,c:T(c[0],c[1],c[2])};if(f.vn)o.vn=f.vn.map(v=>{const q=v.slice(),t=T(v[3],v[4],v[5]);q[3]=t[0];q[4]=t[1];q[5]=t[2];return q;});return o;});}
// 中心部の光の効きめ（車両のいる場所。段の外へ出ると、前からの暗さに戻る）
const ctGl=()=>typeof VEH==='undefined'?0:1-smooth01((ctR(VEH.x,VEH.z)-5500)/1300);
const ctSoil=(x,z)=>{const r=ctR(x,z);if(r>CTZ.R||!CTZ.A)return 0;return smooth01(ctK(x,z,r,ctBase(r))*1.6);};
/* ---------- 水面 ---------- vCol.z＝1.01＋汚れ（game.js の riverCol が、塩湖の色→緑の濁り→黒茶にする） */
const CTNW=26;
function ctWaterMesh(k,i0){const P=CTZ.A[k],i1=Math.min(P.length-1,i0+CTNW),T=[],OF=[-1,-.72,-.36,0,.36,.72,1],V=(i,o)=>{const p=P[i],w=p.hw+2.2,sl=Math.max(p.sl,.012),l=Math.hypot(sl,1),x=p.x-p.tz*o*w,z=p.z+p.tx*o*w,e=1-smooth01((ctPondR(x,z)-ctR(x,z)-10)/40);return[x,p.w-.5*(1-e),z,p.tx*sl/l,1/l,p.tz*sl/l,Math.max(.5,smooth01((Math.abs(o)-.5)/.5)),w/40,1.01+ctPolW(p.w),.49-.07*clamp((p.sl-.012)/.05,0,.8),p.s+100,.24+o*.08];};
  for(let i=i0;i<i1;i++)for(let j=0;j<6;j++){const a=V(i,OF[j]),c=V(i,OF[j+1]),d=V(i+1,OF[j+1]),e=V(i+1,OF[j]);T.push(a,d,c,a,e,d);}
  const m=P[(i0+i1)>>1];return{faces:[{n:[0,1,0],c:[90,130,130],s:1,fc:[m.x,m.w,m.z],rv:T,v:[]}],cx:m.x,cy:m.w,cz:m.z};}
// 真ん中の池：輪を描いてゆっくり回る
function ctPondMesh(){const T=[],n=72,m=6,V=(a,j)=>{const t=a/n*6.2832,c=Math.cos(t),s=Math.sin(t);let R=CTZ.pond;for(let q=0;q<4;q++)R=ctPondR(CRT.cx+c*R,CRT.cz+s*R);const r=lerp(CTZ.isl-80,R+3,j/m),e=Math.abs(j/m*2-1);return[CRT.cx+c*r,CTD.P,CRT.cz+s*r,-s*.012,1,c*.012,Math.max(.4,smooth01((e-.5)/.5)),1.6,2.01,.49,100+a/n*2400,.24+(j/m*2-1)*.08];};
  for(let a=0;a<n;a++)for(let j=0;j<m;j++){const p=V(a,j),c=V(a,j+1),d=V(a+1,j+1),e=V(a+1,j);T.push(p,d,c,p,e,d);}return{faces:[{n:[0,1,0],c:[90,130,130],s:1,fc:[CRT.cx,CTD.P,CRT.cz],rv:T,v:[]}],cx:CRT.cx,cy:CTD.P,cz:CRT.cz};}
function ctDraw(WL){const D=ctR(VEH.x,VEH.z);if(D>14000||!ctInit())return;const M=CTZ.M||(CTZ.M=new Map());let bud=4;const NW=[];for(let k=0;k<3;k++){const P=CTZ.A[k];for(let i=0;i<P.length-1;i+=CTNW){const p=P[Math.min(P.length-1,i+CTNW/2)],d=Math.hypot(p.x-VEH.x,p.z-VEH.z)-300,id=k*10000+i,m=M.get(id);if(d>11500){if(m&&d>12300){freeMesh(m);M.delete(id);}continue;}if(m)WL.push(m);else NW.push([d,k,i,id]);}}
  NW.sort((a,b)=>a[0]-b[0]);for(const[d,k,i,id]of NW){if(bud--<=0)break;const m=fillMesh(mkMesh(),[ctWaterMesh(k,i)],{});M.set(id,m);WL.push(m);}
  if(D<8000){if(!CTZ.PM)CTZ.PM=fillMesh(mkMesh(),[ctPondMesh()],{});WL.push(CTZ.PM);}else if(CTZ.PM&&D>9000){freeMesh(CTZ.PM);CTZ.PM=null;}}
// 地図に描く線 [x0,z0,x1,z1]
const ctLines=()=>!ctInit()?[]:CTZ.LN||(CTZ.LN=CTZ.A.map(P=>{const L=[];for(let i=0;i+1<P.length;i+=3){const a=P[i],b=P[Math.min(P.length-1,i+3)];L.push([a.x,a.z,b.x,b.z]);}return L;}));
