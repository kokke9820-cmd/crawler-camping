'use strict';
/* ================= ガルナの講堂：宇宙船の残骸（作者が描いた絵 2026-12-25「講堂の宇宙船のデザインをこれにして」） =================
   真ん中＝青緑の平たい丸屋根の胴。板の継ぎ目・ふしのある太い隆起・何重もの輪の穴・奥まった暗いくぼみの中のとびら。
   左右＝赤い、生き物のような大きなかたまり。左は太い角と細い角、右はこぶと低い肩。手前に岩のとげと、ふしのある盛り上がり。
   座標：X＝船の真ん中（GNZ.SH.v）から右へ、h＝とびらの前の地面からの高さ、u＝谷の奥へ。
   gnPx が、絵（横1216）の上の位置を X・h に直す。形の数字は絵から読み取った物なので、直すときは絵と見比べる。
   かたまりは「面までの距離」の式で形を作り、網の目にする（gnNet）。garna-town.js の garaParts から呼ぶ */
const GSC={H:['#8fcfc0','#7fc4ba','#a6d8c6','#9accc8','#b4dcc8'],Y:['#d8cf96','#e2c884','#c8d4a0'],D:'#33292c',RB:'#7fa89e',RU:['#d8643c','#e07a48','#c4543a','#e49a62'],LO:['#a89aa0','#9c8e98','#b4a8a4','#93a09c'],DR:'#dc7c3c',FR:'#6a3a2a',LT:'#ffd890',PU:'#6a5464',RED:'#cf4c34'};
const gnPx=(x,y)=>[(x-632)/1.45,(527-y)/1.5];
// ---- 胴の面：f＝横の位置（−π/2 が左の端）、t＝横の軸のまわりの角度（0が正面、π/2が頂）、o＝外へのずれ。GSLE より下は、ひさしの下へ引っこむ
const GSLE=.2,GSOV=2.02;// GSOV＝胴の丸み（2＝だ円。大きいほど角ばる）
function gnHull(f,t,o,Y){const S=GNZ.SH,p=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e),C=p(Math.max(0,Math.cos(f)),2/GSOV),a=S.a*C*p(Math.cos(t),2/GSOV),b=S.b*p(Math.sin(f),2/GSOV),y=S.h*C*p(Math.sin(t),.9),nx=a/(S.a*S.a),nz=b/(S.b*S.b),ny=y/(S.h*S.h),l=Math.hypot(nx,ny,nz)||1;if(t<GSLE)o-=4+15*Math.pow((GSLE-t)/.6,1.3);return[S.u-a-nx/l*o,S.y-Y+y+ny/l*o,S.v+b+nz/l*o];}
// 正面から見た位置 (X,h) → 胴の [f,t]
function gnHullAt(X,h,FY,Y){const S=GNZ.SH,s=clamp(X/S.b,-.97,.97),f=Math.asin(Math.sign(s)*Math.pow(Math.abs(s),GSOV/2)),C=Math.pow(Math.cos(f),2/GSOV),q=clamp((h+FY+Y-S.y)/(S.h*C),-.98,.98);return[f,Math.asin(Math.sign(q)*Math.pow(Math.abs(q),1/.9))];}
// とびらのくぼみと、左の暗いくぼみの形 [X,h]
const GSB=[[[-50,-6],[-51,30],[-47,46],[-38,56],[-24,60],[-11,56],[-2,46],[3,30],[4,-6]],[[-106,-6],[-108,34],[-102,50],[-84,56],[-68,53],[-60,44],[-58,30],[-57,-6]]];
// 胴の穴 [絵の x,y,半径(絵)]
const GSH=[[597,282,23],[433,298,15],[768,290,17],[820,355,20],[441,355,11],[490,362,12],[470,340,8],[464,365,8],[540,390,11],[402,397,9],[765,458,21],[840,437,10],[795,437,8],[643,430,6],[643,446,6],[643,461,5],[564,262,7],[624,262,7],[593,313,8],[590,430,0],[700,392,6],[655,375,6],[708,325,5],[507,300,5],[850,310,8],[386,284,7]];
// ---- かたまり。棒 [X,h,u,太さ, X,h,u,太さ, つなぎのやわらかさ, ふしの間隔]
const GSM={
 L:{b:[-372,-134,-14,246,690,960],s:3.5,k:0,P:[
  [-245,-8,838,102,-214,108,836,54,0],[-300,-8,800,52,-262,70,815,38,20],[-190,-8,790,44,-186,70,800,34,20],
  [-214,96,826,44,-205,150,820,30,16],[-205,150,820,30,-202,222,814,16,6],
  [-258,96,822,26,-265,142,816,13,16],[-265,142,816,13,-268,182,812,7,4],[-268,182,812,7,-259,220,810,1.4,3],
  [-178,88,806,26,-158,122,790,14,16],[-158,122,790,14,-151,148,786,8,4],[-151,148,786,8,-156,178,785,1.2,3]],
  H:[[320,325,21],[262,428,17],[235,457,12],[310,428,25],[330,495,17],[325,280,6],[288,390,6],[262,390,8],[262,494,9],[218,440,9],[205,470,6],[262,310,6],[375,470,6]]},
 R:{b:[142,412,-14,184,700,962],s:3.5,k:0,P:[
  [238,-8,842,106,226,96,838,52,0],[340,-8,816,62,314,40,822,48,26],[228,112,806,36,234,120,812,34,22],[372,-8,800,34,366,18,806,26,16],[190,-8,790,46,192,60,800,36,22],
  [198,100,816,30,195,150,812,15,16],[195,150,812,15,195,161,811,12.5,3],
  [276,100,816,22,273,134,812,11,16],[273,134,812,11,262,152,808,5.5,5],[262,152,808,5.5,248,156,804,1.4,3],
  [222,44,744,15,240,34,731,15,6,7.5],[240,34,731,15,256,6,726,14,3,7.5],[312,8,742,15,318,8,744,13,6]],
  H:[[963,333,28],[895,372,22],[945,392,14],[990,402,15],[1020,392,13],[1070,440,20],[1148,488,19],[905,452,17],[950,445,11],[917,495,14],[1012,345,7],[868,496,8],[1115,470,6],[930,508,5],[941,511,5]]},
 S:{b:[-168,-88,-10,92,694,790],s:2.4,k:1,P:[[-130,-8,742,23,-129,34,746,14,0],[-129,34,746,14,-129,62,748,4.5,4],[-110,-8,740,22,-112,34,746,9,9],[-155,-8,736,15,-156,18,740,8,7],[-156,18,740,8,-157,34,741,2,3]],H:[]},
 T:{b:[-258,-186,-10,54,690,752],s:2.4,k:1,P:[[-236,-8,728,16,-235,22,734,8,0],[-235,22,734,8,-233,44,737,1.6,3],[-206,-8,726,13,-204,26,734,2,6]],H:[]},
 M:{b:[34,110,-8,50,698,790],s:2,k:2,P:[[71,-6,742,31,71,18,746,23,0,6],[71,18,746,23,71,38,754,7,3,6]],H:[]}};
function gnBar(p,x,h,u){const a=p[4]-p[0],b=p[5]-p[1],c=p[6]-p[2],q=a*a+b*b+c*c,t=clamp(((x-p[0])*a+(h-p[1])*b+(u-p[2])*c)/q,0,1);let r=p[3]+(p[7]-p[3])*t;if(p[9])r+=3*Math.sqrt(Math.abs(Math.sin(t*Math.sqrt(q)/p[9]*Math.PI)))-1.8;return Math.hypot(x-p[0]-a*t,h-p[1]-b*t,u-p[2]-c*t)-r;}
// かたまりの面までの距離（−は中）。C＝くりぬく穴
function gnMass(M,x,h,u,C){let d=1e9;for(const p of M.P){const e=gnBar(p,x,h,u);if(d>1e8){d=e;continue;}const k=p[8]||1,w=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-w*w*k*.25;}
  if(Math.abs(d)<14&&M.k!==2){const s=M.k?.35:1;/* 流れ落ちたような縦のひだと、細かい凸凹 */d+=s*(3.4*fbm((x+u*.7)/19,h/85,871,3)+2.2*fbm((x-u*.6)/42,h/40,873,2));}
  if(C)for(const c of C){if(c.r<5.2)continue;/* 小さな穴は、くぼませず黒い面を置く */const a=x-c.p[0],b=h-c.p[1],e=u-c.p[2];if(a*a+b*b+e*e>5*c.r*c.r)continue;const q=a*c.n[0]+b*c.n[1]+e*c.n[2],R=Math.sqrt(Math.max(0,a*a+b*b+e*e-q*q)),z=Math.max(R-c.r*.98,-q-c.r*1.05);d=Math.max(d,-z);}
  return d;}
// かたまりの足もと。家・道・岩を置かない所（plan から呼ぶ）
function gnFoot(u,v,m){const S=GNZ.SH,x=v-S.v;if(u<650)return false;if(((u-S.u)/(S.a+m))**2+(x/(S.b+m))**2<1)return true;for(const k in GSM)for(const p of GSM[k].P)if(p[1]<0&&Math.hypot(u-p[2],x-p[0])<p[3]+m)return true;return false;}
function* gnShip(c,T){const{Y,face,efc,beam,box,gh,mix,mul}=T,S=GNZ.SH,R=rng(9203),rr=(a,b)=>a+(b-a)*R(),pk=A=>A[Math.floor(R()*A.length)],C=[S.u,S.y-Y,S.v],FY=gh(744,14),P=(f,t,o)=>gnHull(f,t,o,Y),W=(x,h,u)=>[u,FY+h,S.v+x];
  const nz3=v=>{const l=Math.hypot(...v)||1;return v.map(e=>e/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // なめらかな面：v＝点、n＝点ごとの向き、col＝点ごとの色
  const sface=(v,n,cs)=>{const m=[0,1,2].map(k=>v.reduce((s,p)=>s+p[k],0)/v.length),a=[0,1,2].map(k=>n.reduce((s,p)=>s+p[k],0)),f=face(v.slice(),cs[0],m.map((e,k)=>e-a[k]*4));f.vn=f.v.map(p=>{const i=Math.max(0,v.findIndex(q=>q===p||q[0]===p[0]&&q[1]===p[1]&&q[2]===p[2]));return n[i].concat(cs[i].map(e=>e/255));});return f;};
  // 何重もの輪の穴：p＝場所、n＝向き、r＝半径。真ん中の暗い所を少し片側へ寄せる
  const pit=(p,n,r,tone)=>{const N=r>13?28:r>7?20:12,a=nz3(cr(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),b=cr(n,a),sh=rr(.05,.2)*(R()<.5?-1:1),lift=tone.lift||0,
      K=r>5?[[1.24,-.34],[1.14,.09],[1.0,.12],[.97,-.1],[.8,-.13],[.78,-.32],[.62,-.35],[.6,-.55],[.44,-.58],[.42,-.8],[.26,-.83],[.24,-1.02],[0,-1.02]]:[[1.35,-.35],[1.18,.24],[.95,.24],[.88,.07],[0,.07]],
      G=r>5?[tone.o,tone.r,mul(tone.r,.7),tone.i,mul(tone.i,.55),mul(tone.i,.82),mul(tone.i,.4),mul(tone.i,.6),'#3c2a2a','#4e3634','#221818','#160f10']:[tone.o,tone.r,'#3c2a2a','#1c1414'];
    const at=(k,i)=>{const w=i/N*6.2832,q=K[k][0]*r,e=Math.max(0,1-K[k][0])*sh*r*1.4,d=K[k][1]*r+lift,x=Math.cos(w)*q+e,y=Math.sin(w)*q-Math.abs(e)*.4;return[0,1,2].map(m=>p[m]+a[m]*x+b[m]*y+n[m]*d);};
    for(let k=0;k+1<K.length;k++)for(let i=0;i<N;i++){const v=[at(k,i),at(k,i+1),at(k+1,i+1),at(k+1,i)],m=[0,1,2].map(j=>(v[0][j]+v[1][j]+v[2][j]+v[3][j])/4),out=k===0,ref=[0,1,2].map(j=>out?p[j]-n[j]*r:m[j]*2-(p[j]+n[j]*r*3));if(K[k+1][0]===0)v.pop();face(v,mul(G[k],.93+.14*((i*7+k*3)%5)/4),ref).ek=.07;}};
  // ================= 真ん中の胴 =================
  const PT=GSH.filter(q=>q[2]).map(([x,y,r])=>{const[X,h]=gnPx(x,y),[f,t]=gnHullAt(X,h*.95,FY,Y),p=P(f,t,0),n=nz3([0,1,2].map(k=>P(f,t,1)[k]-p[k]));return{f,t,p,n,r:r/1.45,x};});
  const inPit=q=>PT.some(c=>{const a=q[0]-c.p[0],b=q[1]-c.p[1],e=q[2]-c.p[2],d=a*a+b*b+e*e;if(d>2*c.r*c.r)return false;const k=a*c.n[0]+b*c.n[1]+e*c.n[2];return d-k*k<c.r*c.r*1.02;}),inCut=(q,f,t)=>Math.cos(t)>.3&&GSB.some(B=>gnIn(q[2]-S.v,q[1]-FY,B)),gone=(f,t)=>{const p=P(f,t,0);return inPit(p)||inCut(p,f,t);};
  const NF=84,NT=50,F0=-1.5,F1=1.5,T0=-.7,T1=1.8,DF=(F1-F0)/NF,DT=(T1-T0)/NT,fa=i=>F0+DF*i,TL=Math.round((GSLE-T0)/DT),ta=j=>j===TL?GSLE:T0+DT*j,bd=(f,t)=>{const p=P(f,t,0);return p[1]<gh(p[0],p[2])-7;};
  // 色：上は青緑、右と下のふちは黄みと赤、ひさしの下は紫がかった灰色
  const hue=(f,t)=>{const x=f/1.5,k=fbm(f*1.9+3,t*1.7,881,2),k2=fbm(f*3.1,t*2.4+7,883,2),q=R();
    if(t<GSLE){let c=mix('#c0b2ba','#a4bab2',.5+k*1.6);c=mix(c,'#c88468',smooth01((x+.02)/.5)*clamp(.35+k2*1.6,0,.8));c=mix(c,'#7c6474',x<.02?.45:.12);return q<.05?mix(c,pk(GSC.RU),.6):c;}
    if(x>.42&&Math.abs(t-(1.02-(x-.42)*.75))<.045)return GSC.RED;if(Math.abs(t-.8)<.03&&x>-.08&&x<.4)return'#d4785a';
    let c=mix('#74d6c4','#b6ecd8',.5+k*1.5);c=mix(c,'#c0d6e8',smooth01((-x-.12)/.4)*.55+smooth01((t-1.1)/.4)*.3);c=mix(c,'#e0d290',smooth01((x+.08)/.5)*clamp(.38+k*1.5,0,.7)*(1-smooth01((t-1.05)/.4)*.6));c=mix(c,'#de8a62',smooth01((k2-.17)/.22)*.6+smooth01((x-.5)/.25)*.35*(1-smooth01((t-.9)/.3)));return q<.05?mix(c,pk(GSC.RU),.55):q<.1?mix(c,pk(GSC.Y),.5):c;};
  const done=new Uint8Array(NF*NT),st=new Uint8Array(NF*NT);// st：0＝ふつう、1＝穴やくぼみにかかる（細かく分ける）
  for(let j=0;j<NT;j++)for(let i=0;i<NF;i++){if(!(i&15))yield;let g=0;for(let a=0;a<3&&!g;a++)for(let b=0;b<3&&!g;b++)if(gone(fa(i)+DF*a/2,ta(j)+DT*b/2))g=1;st[j*NF+i]=g;}
  const ok=(i,j)=>i<NF&&j<NT&&!done[j*NF+i]&&!st[j*NF+i];
  const plate=(f0,f1,t0,t1,o,col,w,h)=>{for(let k=0;k<w;k++){const a=f0+(f1-f0)*k/w,b=f0+(f1-f0)*(k+1)/w;for(let q=0;q<h;q++){const y0=t0+(t1-t0)*q/h,y1=t0+(t1-t0)*(q+1)/h;face([P(a,y0,o),P(b,y0,o),P(b,y1,o),P(a,y1,o)],col,C).ek=.07;}}};
  for(let j=0;j<NT;j++)for(let i=0;i<NF;i++){if(!(i&7))yield;const f=fa(i+.5),t=(ta(j)+ta(j+1))/2;if(bd(f,ta(j+1)))continue;const s=st[j*NF+i],e=1e-6,lo=ta(j)+(j===TL?e:0),hi=ta(j+1)-(j+1===TL?e:0);
    if(s){/* 穴のふちは細かく分けて、丸くぬく */const col=hue(f,t),n=6;for(let a=0;a<n;a++)for(let b=0;b<n;b++){const x=fa(i)+DF*(a+.5)/n,y=lo+(hi-lo)*(b+.5)/n;if(!gone(x,y))plate(fa(i)+DF*a/n,fa(i)+DF*(a+1)/n,lo+(hi-lo)*b/n,lo+(hi-lo)*(b+1)/n,.03,col,1,1);}continue;}
    plate(fa(i),fa(i+1),lo,hi,-.6,GSC.D,1,1);if(done[j*NF+i])continue;
    let w=1,h=1;const mw=1+Math.floor(R()*3),mh=R()<.18?3:R()<.45?2:1;while(w<mw&&ok(i+w,j))w++;for(let b=1;b<mh&&j+b!==TL;b++){let g=1;for(let k=0;k<w;k++)if(!ok(i+k,j+b))g=0;if(!g)break;h++;}for(let a=0;a<w;a++)for(let b=0;b<h;b++)done[(j+b)*NF+i+a]=1;
    const o=R()<.14?.7:R()<.3?-.2:.05,col=mul(hue(f,t),.94+R()*.1),f0=fa(i)+.028*DF,f1=fa(i+w)-.028*DF,t0=lo+.028*DT,t1=ta(j+h)-.028*DT;plate(f0,f1,t0,t1,o,col,w,h);
    // 小さなふた・細い溝・窓・四角い口
    if(t<1.4&&R()<.62){const m=1+Math.floor(R()*2);for(let z=0;z<m;z++){const k=R(),fm=f0+(f1-f0)*rr(.06,.55),fw=DF*rr(.25,.75),tm=t0+(t1-t0)*rr(.1,.55),tw=DT*rr(.25,.6),V=(o2,s2)=>{const a=fw*(1-s2)/2,b=tw*(1-s2)/2;return[P(fm+a,tm+b,o+o2),P(fm+fw-a,tm+b,o+o2),P(fm+fw-a,tm+tw-b,o+o2),P(fm+a,tm+tw-b,o+o2)];},mm=P(fm+fw/2,tm+tw/2,0);
      if(k<.42){/* 溝 */const L=R()<.5;const v=L?[P(fm,tm,o+.12),P(fm+fw*1.3,tm,o+.12),P(fm+fw*1.3,tm+DT*.07,o+.12),P(fm,tm+DT*.07,o+.12)]:[P(fm,tm,o+.12),P(fm+DF*.06,tm,o+.12),P(fm+DF*.06,tm+tw*1.3,o+.12),P(fm,tm+tw*1.3,o+.12)];face(v,GSC.D,C);}
      else{const cc=k<.6?mul(col,1.1):k<.72?pk(GSC.RU):mul(col,.78),up=V(.7,1),dn=V(0,1);for(let q=0;q<4;q++)face([up[q],up[(q+1)%4],dn[(q+1)%4],dn[q]],mul(cc,.7),mm);face(up,cc,C);if(k>.6)face(V(.8,.62),GSC.D,C);if(k>.94)efc(V(.9,.4),GSC.LT,C);}}}}
  // ひさし：赤いふちの帯と、下の面
  for(let i=0;i<NF;i++){yield;const a=fa(i),b=fa(i+1),e=1e-6;if(bd(a,GSLE+.05)&&bd(b,GSLE+.05)||gone((a+b)/2,GSLE))continue;const red=(a+b)/2>-.1,cc=red?mul(GSC.RED,.95+R()*.12):mix(GSC.PU,'#c89a92',.6);
    face([P(a,GSLE+.001,.2),P(b,GSLE+.001,.2),P(b,GSLE+.001,1.7),P(a,GSLE+.001,1.7)].map((p,k)=>k<2?p:[p[0],p[1]-1.8,p[2]]),mul(cc,.6),P((a+b)/2,GSLE+.3,0));face([P(a,GSLE+.001,1.7),P(b,GSLE+.001,1.7),P(b,GSLE+.03,1.7),P(a,GSLE+.03,1.7)].map((p,k)=>k<2?[p[0],p[1]-1.8,p[2]]:p),cc,C);face([P(a,GSLE+.03,1.7),P(b,GSLE+.03,1.7),P(b,GSLE+.045,0),P(a,GSLE+.045,0)],mul(cc,1.12),C);
    const lo=k=>{const p=P(k,GSLE+.001,.2);return p;};face([lo(a),lo(b),P(b,GSLE-.002,0),P(a,GSLE-.002,0)],mul(GSC.PU,.55),P((a+b)/2,GSLE+.3,0));}
  for(const c of PT)pit(c.p,c.n,c.r,c.x===768?{o:'#9ac0a8',r:'#5c4a40',i:'#a89c7c'}:c.t<GSLE?{o:'#a08c94',r:'#e8dcd0',i:'#a08a92'}:c.x===597?{o:'#d89a68',r:'#e4a878',i:'#c89474'}:c.x>800?{o:'#d8643c',r:'#f2d6b8',i:'#c8a898'}:{o:'#94b8ae',r:'#e8d0b8',i:'#a89a9c'});
  // 管：点の並び A（[点,太さ]）にそった、ふしのある太い隆起。nm＝外の向き
  const tube=function*(A,col,rib,seg){const N=seg||14,Q=[];for(let i=0;i<A.length;i++){const p=A[i][0],a=A[Math.max(0,i-1)][0],b=A[Math.min(A.length-1,i+1)][0],d=nz3([0,1,2].map(k=>b[k]-a[k])),s=nz3(cr(d,Math.abs(d[1])>.95?[1,0,0]:[0,1,0])),w=cr(d,s);Q.push(Array.from({length:N},(_,k)=>{const g=k/N*6.2832,n=[0,1,2].map(m=>s[m]*Math.cos(g)+w[m]*Math.sin(g));return[[0,1,2].map(m=>p[m]+n[m]*A[i][1]),n];}));}
    for(let i=0;i+1<Q.length;i++){yield;for(let k=0;k<N;k++){const q=[Q[i][k],Q[i][(k+1)%N],Q[i+1][(k+1)%N],Q[i+1][k]],k0=rib&&i%rib===0?.62:rib&&i%rib===1?1.06:1;sface(q.map(e=>e[0]),q.map(e=>e[1]),[k0,k0,1,1].map((z,m)=>mul(typeof col==='function'?col(m<2?i:i+1,A.length):col,z)));}}};
  // 胴の上の太い隆起3本（上ほど胴から起き上がる）
  for(const[x0,x1,y0,y1,r,up,cc]of[[553,533,206,358,7.6,9,'#a8d4c8'],[646,662,232,360,10,0,'#c8c49a'],[512,508,222,262,3,8,'#b8d4cc']]){const A=[],n=52;for(let i=0;i<=n;i++){const e=i/n,[X,h]=gnPx(x0+(x1-x0)*e,y0+(y1-y0)*e),[f,t]=gnHullAt(X,h*.93,FY,Y),b=Math.sin(Math.min(1,(i+.6)/5)*1.5708)*Math.sqrt(Math.max(.02,1-Math.pow(e,7))),p=P(f,t,r*.25+up*Math.pow(1-e,3));A.push([p,r*b*(.8+.2*Math.sin(e*3.1))*(i%3?1:.93)]);}yield*tube(A,(i,m)=>mix(cc,'#e09058',smooth01((i/m-.55)/.45)*.55),3);}
  // 頂の小さな筒
  {const[X,h]=gnPx(652,214),[f,t]=gnHullAt(X,h*.93,FY,Y),p=P(f,t,0);T.cyl(p[0],p[2],p[1]-4,p[1]+6,5,4.4,12,'#b0c4b8','#5a4a48');T.cyl(p[0],p[2],p[1]+4,p[1]+5.4,5.6,5.6,12,'#8a9c94',true);}
  // ================= とびらのくぼみ =================
  const WU=776,DX=14-S.v,DW=16.5,DH=44,hu=(X,h)=>{const[f,t]=gnHullAt(X,h,FY,Y);return P(f,t,0)[0];};
  GSB.forEach((B,bi)=>{const E=[];for(let i=0;i+1<B.length;i++){const a=B[i],b=B[i+1],n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/3));for(let k=0;k<n;k++)E.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}E.push(B[B.length-1]);const cx=(B[0][0]+B[B.length-1][0])/2,K=5,bu=bi?764:WU+1.5,
      at=(i,k)=>{const e=k/K,q=E[i],u=hu(q[0],q[1])+(bu-hu(q[0],q[1]))*e,s=1-.12*e-(i%3===0?.05:0)*(k>0?1:0);return W(cx+(q[0]-cx)*s,q[1]*(q[1]>0?s:1),u);};
    for(let i=0;i+1<E.length;i++)for(let k=0;k<K;k++)face([at(i,k),at(i+1,k),at(i+1,k+1),at(i,k+1)],mul(mix(GSC.PU,'#2a2028',k/K*.85),i%3?1:.72),(q=>q.map((e,m)=>e*2-W(cx,18,q[0])[m]))(at(i,k)));
    // 奥の壁
    for(let x=B[0][0]-4;x<B[B.length-1][0]+4;x+=6)for(let y=-4;y<62;y+=8)face([W(x+.1,y+.1,bu),W(x+5.9,y+.1,bu),W(x+5.9,y+7.9,bu),W(x+.1,y+7.9,bu)],mul('#4a3a44',.7+R()*.4),W(x,y,bu+90));
    // とけたような、ふちの太い巻き
    B.rim=E.map(([x,y],i)=>[W(x,y,hu(x,y)-.3),(bi?2.6:2.9)+1.1*Math.sin(i*.9+bi)+.8*R()]);});
  for(const B of GSB){yield*tube(B.rim,mix(GSC.PU,'#a07888',.55),0,8);delete B.rim;}
  // くぼみの上の、赤みのある大きなひさしの巻き（絵の 450〜545, 400〜420）
  {const A=[];for(let i=0;i<=26;i++){const e=i/26,[X,h]=gnPx(448+112*e,412+6*Math.sin(e*3.1)),[f,t]=gnHullAt(X,h*.95,FY,Y);A.push([P(f,Math.min(t,GSLE-.01),4),6.4*Math.sqrt(Math.max(.03,1-(2*e-1)**4))+.6*Math.sin(i*1.9)]);}yield*tube(A,(i,m)=>mix('#c88078','#a88ca0',i/m),0,12);}
  // くぼみの中の垂れ下がる柱と、柱の上の灯り
  for(let k=0;k<6;k++){const x=-100+k*7.4,h=48-Math.abs(k-2.5)*2;yield*tube([[W(x,h+8,762),4],[W(x,h-2,762),2.8],[W(x,h-14-R()*6,762),.5]],'#5c4a58',0,7);}
  {const p=W(-65,47,hu(-65,47)-3.4);for(let i=0;i<6;i++)for(let j=0;j<4;j++){const V=(a,b)=>[p[0]-Math.sin(b/4*3.1416)*Math.cos(a/6*6.2832)*1.5,p[1]+Math.cos(b/4*3.1416)*1.5,p[2]+Math.sin(b/4*3.1416)*Math.sin(a/6*6.2832)*1.5];const v=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)];if(j===0)v.shift();else if(j===3)v.splice(2,1);efc(v,'#fff2d8',p);}}
  // 両開きのとびら：右を少し開けて、中の明かりが見える
  box(WU+.5,S.v+DX-DW-1.6,0,5,3.2,FY-2,FY+DH+3,GSC.FR);box(WU+.5,S.v+DX+DW+1.6,0,5,3.2,FY-2,FY+DH+3,GSC.FR);box(WU+.5,S.v+DX,0,5,DW*2,FY+DH,FY+DH+3,GSC.FR);
  for(const[g,op]of[[-1,0],[1,.16]]){yield;const ca=Math.cos(op),sa=Math.sin(op),Q=(s,y,o)=>[WU-1-o*ca-(DW-s)*sa,FY+y,S.v+DX+g*(DW-(DW-s)*ca)],m=Q(DW/2,20,-6),q=(a,b,y0,y1,o,cc)=>{const f=[Q(a,y0,o),Q(b,y0,o),Q(b,y1,o),Q(a,y1,o)];face(f,cc,m);for(let i=0;i<4;i++){const e=f[i],h=f[(i+1)%4],d=p=>[p[0]+o,p[1],p[2]];face([e,h,d(h),d(e)],mul(cc,.7),Q((a+b)/2,(y0+y1)/2,0));}};
    q(0,DW,.8,DH,.3,'#4a2c22');for(let a=0;a<3;a++)for(let b=0;b<5;b++){const x=.4+a*(DW-.4)/3,y=1.4+b*(DH-1.6)/5;q(x+.25,x+(DW-.4)/3-.25,y+.25,y+(DH-1.6)/5-.25,.75,mul(mix(GSC.DR,pk(GSC.RU),R()*.4),.92+R()*.14));if(R()<.5)q(x+1.4,x+3.6,y+3,y+3.7,1,GSC.FR);}
    for(const x of[.2,DW*.35,DW*.68,DW-.9])q(x,x+.7,1,DH-.2,1.3,mul(GSC.FR,1.1));for(const y of[13,30])q(.2,DW-.3,y,y+1.2,1.5,GSC.FR);q(1.6,2.5,18,24,2.2,'#e0b03a');}
  efc([[WU+1.2,FY+1.2,S.v+DX-.5],[WU+1.2,FY+1.2,S.v+DX+DW],[WU+1.2,FY+DH,S.v+DX+DW],[WU+1.2,FY+DH,S.v+DX-.5]],'#ffc878',[900,FY+10,S.v]);
  // とびらの前の広い石段
  for(let k=0;k<3;k++){const u0=731+k*3.4,hw=26-k*2.4;box((u0+WU)/2,S.v+DX,0,WU-u0,hw*2,FY-3,FY+.35+k*.35,k%2?'#cdbb9c':'#c2ad8c','#d8c8aa');}
  // ================= 左右の赤いかたまりと、手前のとげ =================
  for(const key in GSM){const M=GSM[key],[x0,x1,h0,h1,u0,u1]=M.b,s=M.s,nx=Math.ceil((x1-x0)/s)+1,nh=Math.ceil((h1-h0)/s)+1,nu=Math.ceil((u1-u0)/s)+1;
    // 穴の場所：絵で見える所へ、正面から面まで進んで決める
    const CV=[];for(const[px,py,r]of M.H){yield;let[X,h]=gnPx(px,py),u=u0,d=9;h*=.97;for(let i=0;i<90&&d>.2&&u<u1;i++){d=gnMass(M,X,h,u);u+=Math.max(.15,d*.7);}if(d>.5)continue;const g=(a,b,c,w)=>gnMass(M,X+a*w,h+b*w,u+c*w),w=Math.max(3,r*.6),n=nz3([g(1,0,0,w)-g(-1,0,0,w),g(0,1,0,w)-g(0,-1,0,w),g(0,0,1,w)-g(0,0,-1,w)]);CV.push({p:[X,h,u],n,r:r/1.45});}
    const D=new Float32Array(nx*nh*nu),id=(i,j,k)=>(k*nh+j)*nx+i;for(let k=0;k<nu;k++)for(let j=0;j<nh;j++){yield;for(let i=0;i<nx;i++)D[id(i,j,k)]=gnMass(M,x0+i*s,h0+j*s,u0+k*s,CV);}
    const VI=new Map(),vert=(i,j,k)=>{const q=id(i,j,k);let r=VI.get(q);if(r)return r;let n=0,x=0,h=0,u=0;const v=(a,b,c)=>D[id(i+a,j+b,k+c)];for(const[a,b]of[[[0,0,0],[1,0,0]],[[0,1,0],[1,1,0]],[[0,0,1],[1,0,1]],[[0,1,1],[1,1,1]],[[0,0,0],[0,1,0]],[[1,0,0],[1,1,0]],[[0,0,1],[0,1,1]],[[1,0,1],[1,1,1]],[[0,0,0],[0,0,1]],[[1,0,0],[1,0,1]],[[0,1,0],[0,1,1]],[[1,1,0],[1,1,1]]]){const p=v(...a),e=v(...b);if(p<0===e<0)continue;const t=p/(p-e);n++;x+=a[0]+(b[0]-a[0])*t;h+=a[1]+(b[1]-a[1])*t;u+=a[2]+(b[2]-a[2])*t;}
      x=x0+(i+x/n)*s;h=h0+(j+h/n)*s;u=u0+(k+u/n)*s;const e=1.6,d0=gnMass(M,x,h,u),N=nz3([gnMass(M,x+e,h,u)-d0,gnMass(M,x,h+e,u)-d0,gnMass(M,x,h,u+e)-d0]);
      // 色：朱と肌色の縦の流れ。くぼんだ所と足もとは紫がかった茶、先とふちは明るく
      const a=fbm((x+u*.5)/30,h/110,891,3),b=fbm(x/14,h/16+u/20,893,2),tip=h/(h1||1);let c=mix('#d4562e','#e79a68',.5+a*1.25);c=mix(c,'#a66a58',clamp(.55-h/70,0,.45)+clamp(-b*.8,0,.3));if(M.k)c=mix(c,'#e8a070',.35);c=mix(c,'#f4d2ac',smooth01((tip-.72)/.28)*.6+clamp(N[1]*.45-.1,0,.35));if(key==='R'&&x<205)c=mix(c,'#d8b088',.25);c=mul(c,1+b*.22);
      VI.set(q,r=[W(x,h,u),[N[2],N[1],N[0]],c,x,h,u]);return r;};
    const S0=new Set();
    for(let k=1;k+1<nu;k++)for(let j=1;j+1<nh;j++){yield;for(let i=1;i+1<nx;i++){const a=D[id(i,j,k)]<0;for(let m=0;m<3;m++){const b=D[id(i+(m===0),j+(m===1),k+(m===2))]<0;if(a===b)continue;const q=m===0?[[0,0],[-1,0],[-1,-1],[0,-1]].map(([y,z])=>vert(i,j+y,k+z)):m===1?[[0,0],[-1,0],[-1,-1],[0,-1]].map(([y,z])=>vert(i+y,j,k+z)):[[0,0],[-1,0],[-1,-1],[0,-1]].map(([y,z])=>vert(i+y,j+z,k));
      if(q.every(p=>p[0][1]<gh2(p[0][0],p[0][2])-3))continue;/* 胴の中に入る所は作らない */if(q.every(p=>{const e=(p[0][0]-S.u)/(S.a-26),f=(p[0][2]-S.v)/(S.b-26),g=(p[0][1]+Y-S.y)/(S.h-26);return e*e+f*f+g*g<1;}))continue;sface(q.map(p=>p[0]),q.map(p=>p[1]),q.map(p=>p[2]));if(R()<.03&&q[0][1][0]<.25)S0.add(q[0]);}}}
    for(const c of CV)pit(W(...c.p),[c.n[2],c.n[1],c.n[0]],c.r,{o:'#d08a68',r:'#f2dcc6',i:R()<.5?'#b8a09a':'#c08a70',lift:.2});
    // 面にそった、短い溝としわ（絵の描き込みの線）
    for(const q of S0){if(CV.some(c=>Math.hypot(q[3]-c.p[0],q[4]-c.p[1],q[5]-c.p[2])<c.r*1.35))continue;const n=q[1],a=nz3(cr(n,[0,1,0])),b=cr(n,a),g=rr(-.22,.22)+(R()<.35?1.57:0),d=[0,1,2].map(k=>a[k]*Math.cos(g)+b[k]*Math.sin(g)),e=cr(n,d),L=rr(1.6,5.5),w=rr(.16,.42);let pr=null;for(let i=0;i<=3;i++){const t=i/3-.5,x=q[3]+d[2]*L*t*2,h=q[4]+d[1]*L*t*2,u=q[5]+d[0]*L*t*2,D0=gnMass(M,x,h,u),p=W(x-n[2]*(D0-.22),h-n[1]*(D0-.22),u-n[0]*(D0-.22)),z=w*(1-Math.abs(t)*1.6),v=[p.map((c,k)=>c+e[k]*z),p.map((c,k)=>c-e[k]*z)];if(pr)face([pr[0],v[0],v[1],pr[1]],'#4a2620',p.map((c,k)=>c-n[k]*5)).ek=.07;pr=v;}}}
  function gh2(u,v){const k=Math.round(u/6)*4096+Math.round(v/6);let h=GSGH.get(k);if(h===undefined)GSGH.set(k,h=gh(Math.round(u/6)*6,Math.round(v/6)*6));return h;}
  // ================= 足もとの石と、旗 =================
  for(let i=0;i<300;i++){yield;const x=rr(-345,400),v=S.v+x;let u=716;while(u<900&&!gnFoot(u,v,3))u+=2;if(u>890||Math.abs(x-DX)<32||(garRvAt(u,v)||[99])[0]<11)continue;u-=R()*R()*12;const y=gh(u,v);if(R()<.35)T.cyl(u,v,y-1,y+rr(1.5,4.5),rr(.7,1.5),rr(.4,1),7,pk(['#d8b088','#c89a72','#b88464']),true);else gnRock(T,u,y,v,rr(.8,2.8),R,pk(['#c08a64','#b07a58','#cc9c74']));}
  for(let i=0;i<150;i++){const f=rr(-1.4,1.4),t=rr(1.2,2.4),p=P(f,t,0),y=gh(p[0],p[2]);if(p[0]>S.u-30&&Math.abs(y-p[1])<9){yield;gnRock(T,p[0],Math.max(y,p[1])-.6,p[2],rr(1.5,5),R,'#a0765a');}}
  for(const g of[-1,1]){const X=DX+g*30,h=66,a=W(X,h,hu(X,h)-1.6),s=GNZ.SQ[3],u=s[0]+2,v=s[1]+g*34;gnFlags(T,a,[u,gh(u,v)+23,v],6);}}
const GSGH=new Map();
