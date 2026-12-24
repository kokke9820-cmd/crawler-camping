// ================= タリアリのまわりの山と谷・大きなアーチの橋・白い建物（作者の絵2枚 2026-12-24） =================
// 作者の指示「オレンジ部分は麓くらいの低さの谷に、黄色い線に沿って山嶺の尾根が降りてくるようにして、より山のなかに作られた都市の景観を」「白い塔の根元や、周囲や街並みのなかに同じ材質の建築をいくつか散らして」
// 場所は街からの [山の方へ, 横へ]（talLoc と同じ）。絵の線を、絵のカメラの位置から地面へ写して決めた
const TLV={S:24,O0:-3500,O1:2600,T0:-5400,T1:4200,
  // 谷（オレンジの所）。p＝ふち、f＝[出口の底の高さ, 奥の底の高さ, 出口の o, 奥の o]
  V:[{p:[[-3300,-1500],[-2500,-2150],[-1500,-2950],[-900,-2800],[-560,-2430],[-420,-1633],[-470,-700],[-380,150],[-60,480],[150,833],[106,1250],[-213,1470],[-760,1470],[-1080,1190],[-1551,860],[-1892,730],[-2436,560],[-3300,420]],f:[612,690,-2900,-500]},
     {p:[[-1900,2990],[-1390,2700],[-1159,2580],[-863,2520],[-605,2410],[-324,2170],[-24,1990],[304,1930],[430,2080],[392,2456],[175,2867],[-195,3341],[-437,3424],[-717,3441],[-950,3300],[-1313,3240],[-1900,3420]],f:[622,730,-1700,100]}],
  // 尾根（黄色い線）。[山の方へ, 横へ, 高さ]
  R:[[[1000,-4450,1950],[400,-4480,1780],[-60,-4420,1610],[-430,-4130,1470],[-823,-3600,1300],[-1100,-3380,1150],[-1400,-3080,930],[-1720,-2860,660]],
     [[1700,-1950,1420],[1350,-1930,1560],[1000,-1950,1590],[420,-1900,1420],[-120,-1980,1290],[-560,-2200,1170],[-900,-2560,1040],[-1250,-2880,890]],
     [[1700,-1250,1420],[1400,-1200,1530],[1100,-1150,1510],[520,-1100,1380],[60,-1010,1270],[-230,-860,1180],[-340,-640,1075]],
     [[1500,790,1760],[1000,740,1560],[620,750,1420],[330,910,1340],[120,1180,1270],[-190,1530,1205],[-519,1800,1140],[-760,2060,1050],[-1000,2330,900]],
     [[1300,1900,1700],[760,1960,1500],[330,1790,1300],[-60,1760,1180],[-400,1850,1110]],
     [[900,3300,1570],[420,3320,1370],[-80,3560,1180],[-560,3680,1010],[-1050,3640,780]]],
  g:null};
function tlvSeg(o,t,a,b){const x=b[0]-a[0],y=b[1]-a[1],k=clamp(((o-a[0])*x+(t-a[1])*y)/(x*x+y*y||1),0,1);return[Math.hypot(o-a[0]-x*k,t-a[1]-y*k),k];}
function tlvSd(P,o,t){let d=1e9,c=false,u=0,l=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j],e=tlvSeg(o,t,a,b),w=Math.hypot(a[0]-b[0],a[1]-b[1]);if(e[0]<d){d=e[0];u=l+w*(1-e[1]);}l+=w;if((a[1]>t)!==(b[1]>t)&&o<(b[0]-a[0])*(t-a[1])/(b[1]-a[1])+a[0])c=!c;}return[c?-d:d,u];} // [ふちまでの遠さ（中は負）, ふちに沿った長さ]
// 尾根から谷へ下る岩のひだ（0〜1。1＝沢の底）。s＝尾根やふちに沿った長さ、d＝そこからの遠さ
function tlvRib(s,d,sd){const w=fbm(s/400,d/300,sd+3,2)*60,a=Math.abs(fbm((s+w)/150,d/1100,sd,2)),b=Math.abs(fbm((s+w)/62,d/700,sd+1,2));return clamp(1-a*3.2,0,1)*0.7+clamp(1-b*3.2,0,1)*0.3;}
// 24mごとの表：A＝尾根の高さ（これより低い所は持ち上げる）、B＝谷の高さ（これより高い所は削る）
// 全部を先に作ると起動が1秒ほど延びたので、384m四方ずつ、使う所だけその場で作る
function tlvInit(){TLV.g=null;if(!TAL.on||!TAL.B||!TAL.HP)return;const P=TAL.P,Q=[];for(let q=1;q<P.length;q++){const a=talLoc(P[q-1][0],P[q-1][1]),c=talLoc(P[q][0],P[q][1]);if(Math.hypot(c[0],c[1])>=TALB.RB-40)Q.push([a,c,TAL.HP[q]]);}
  TLV.no=Math.ceil((TLV.O1-TLV.O0)/TLV.S/16);TLV.nt=Math.ceil((TLV.T1-TLV.T0)/TLV.S/16);TLV.RD=Q;TLV.be=talLoc(TAL.B.bx,TAL.B.bz);TLV.ba=talLoc(TAL.B.ax,TAL.B.az);TLV.g=new Array(TLV.no*TLV.nt);}
function tlvCell(o,t,RD){const H=TAL.H1,n1=fbm(o/620,t/620,2601,3),gul=Math.abs(fbm(o/310,t/310,2603,3)),n2=fbm(o/120,t/120,2605,2),fade=smooth01((TLV.O1-o)/500)*smooth01((t-TLV.T0)/400)*smooth01((TLV.T1-t)/400);
  let a=-1e4;TLV.R.forEach((L,ri)=>{let cum=0;for(let q=1;q<L.length;q++){const A=L[q-1],B=L[q],sl=Math.hypot(B[0]-A[0],B[1]-A[1]);cum+=sl;const [d,f]=tlvSeg(o,t,A,B);if(d>1500)continue;const dd=Math.max(0,d+n1*50),y0=A[2]+(B[2]-A[2])*f-(dd*0.86+dd*dd/(dd+260)*0.12);if(y0+60<=a)continue;
    const u=cum-sl+sl*f,sg=(o-A[0])*(B[1]-A[1])-(t-A[1])*(B[0]-A[0])>0?1:0,y=y0+fbm(u/130,ri*7,2701,2)*46-tlvRib(u,d,2621+ri*8+sg*4)*smooth01(dd/150)*85-gul*Math.min(1,dd/200)*60+n2*14;if(y>a)a=y;}});
  a-=(1-fade)*2500;
  let b=1e4;for(const v of TLV.V){const [s,u]=tlvSd(v.p,o,t);if(s>800)continue;const e=smooth01((s+400)/260),x=Math.max(0,s+370+n1*110-(e?(gul*110+tlvRib(u,s,v.p.length*10+2801)*105)*e:0)),f=v.f,y=f[0]+(f[1]-f[0])*smooth01((o-f[2])/(f[3]-f[2]))+n2*7+x*0.2+1.15*x*x/(x+190);if(y<b)b=y;}
  if(b<1e4){const d=Math.hypot(o,t);if(d<1100){const r=TALB.RH+100+n1*60-tlvRib(Math.atan2(t,o)*520,d,2901)*55;b=Math.max(b,H+Math.min(60,(r+20-d)*1.45)+(d>r+20?n2*12:0));} // 街の棚と橋のたもとは残す（切り立った岩の崖になる）。平らな所は60m余らせる（少ないと、なめらかにつなぐ計算で地面が下がり、橋の先に段ができた）
    const e=Math.hypot(o-TLV.be[0],t-TLV.be[1]);b=Math.max(b,H+Math.min(60,(110+n1*40-e)*0.95)+(e>110?n2*10:0));if(Math.hypot(o-TLV.ba[0],t-TLV.ba[1])<90)b=Math.max(b,H+60);
    for(const q of RD){const d=tlvSeg(o,t,q[0],q[1])[0],h=q[2]+6-Math.max(0,d-45)*0.82;if(h>b)b=h;}} // 山道の下は、道から約40°の斜面で残す
  return[a,b];}
function tlvTile(i,j){const S=TLV.S,o0=TLV.O0+i*16*S,t0=TLV.T0+j*16*S,A=new Float32Array(289),B=new Float32Array(289),m=16*S,RD=TLV.RD.filter(q=>Math.max(q[0][0],q[1][0])>o0-480&&Math.min(q[0][0],q[1][0])<o0+m+480&&Math.max(q[0][1],q[1][1])>t0-480&&Math.min(q[0][1],q[1][1])<t0+m+480);
  for(let u=0;u<17;u++)for(let v=0;v<17;v++){const q=tlvCell(o0+u*S,t0+v*S,RD);A[u*17+v]=q[0];B[u*17+v]=q[1];}return TLV.g[i*TLV.nt+j]={A,B};}
// [尾根の高さ, 谷の高さ, 山の方へ, 横へ]（まわりの外は null）
function tlvAt(x,z){if(!TLV.g)return null;const l=talLoc(x,z),u=(l[0]-TLV.O0)/TLV.S,v=(l[1]-TLV.T0)/TLV.S,I=Math.floor(u/16),J=Math.floor(v/16);if(I<0||J<0||I>=TLV.no||J>=TLV.nt)return null;const g=TLV.g[I*TLV.nt+J]||tlvTile(I,J),p=u-I*16,q=v-J*16,i=Math.min(15,Math.floor(p)),j=Math.min(15,Math.floor(q)),a=p-i,b=q-j,k=i*17+j,f=D=>(D[k]*(1-a)+D[k+17]*a)*(1-b)+(D[k+1]*(1-a)+D[k+18]*a)*b;return[f(g.A),f(g.B),l[0],l[1]];}
const tlvMx=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.max(a,b)+h*h*k/4;};
function tlvH(x,z,h){const q=tlvAt(x,z);if(!q)return h;const t=q[3],o=q[2],nw=o>-60&&Math.abs(t)<520?smooth01((Math.abs(t)-(talFillW(Math.max(0,o))+30))/110):1; // 街の外の壁のきわは上げない
  if(q[0]>h-40&&nw>0){const e=smooth01((q[0]-h)/70),c=q[0]+(fbm(x/52,z/52,2615,3)*12-Math.abs(fbm(x/80,z/80,2617,2))*26)*e;h+=(tlvMx(h,c,36)-h)*nw;}
  if(q[1]<h+40){const e=smooth01((q[1]-740)/80)*smooth01((h-q[1]+30)/60),c=q[1]+(fbm(x/46,z/46,2611,3)*10-Math.abs(fbm(x/95,z/95,2613,2))*16)*e;h=-tlvMx(-h,-c,40);}return h;}
// 谷の底（車両が入れる所）
function tlvFloor(x,z){const q=tlvAt(x,z);return !!q&&q[1]<770;}

// 橋の真下とそのわき（谷の地面に、橋の上の道の色やわだちを描かない）
function tlvUnder(x,z){if(!TAL.on||!TAL.B)return false;const B=TAL.B,dx=x-B.ax,dz=z-B.az,t=dx*B.ux+dz*B.uz;return t>20&&t<B.L-15&&Math.abs(-dx*B.uz+dz*B.ux)<110;}
// ---- 大きなアーチの橋：約110mごとの高い橋脚。上に大きなアーチ、深い所は中ほどにもう1段 ----
function* talBridge(c,face,ghT){const B=TAL.B,L=B.L,bx=B.ax-c.x,bz=B.az-c.z,ux=B.ux,uz=B.uz,vx=-uz,vz=ux,HW=TALB.DW,DB=-6,P=(s,v,y)=>[bx+ux*s+vx*v,y,bz+uz*s+vz*v];
  const ST=hx('#bca68c'),DK=hx('#9a8670'),mu=(a,k)=>a.map(v=>clamp(v*k,0,255)),gm=(s,v)=>{const p=P(s,v,0);return ghT(p[0],p[2]);};
  const n=Math.round(L/110),SP=L/n;
  // 道・手すり壁・帯石
  for(let k=0;k<n*4;k++){yield;const a=L*k/(n*4),b=L*(k+1)/(n*4),m=(a+b)/2,ref=P(m,0,-30);face([P(a,-HW,.05),P(a,HW,.05),P(b,HW,.05),P(b,-HW,.05)],'#8c7660',ref);face([P(a,-HW,DB),P(b,-HW,DB),P(b,HW,DB),P(a,HW,DB)],mu(ST,.6),P(m,0,30));
    for(const g of[-1,1]){const v=g*HW,w=(q,y0,y1,col,rf)=>face([P(a,q,y0),P(b,q,y0),P(b,q,y1),P(a,q,y1)],col,rf),inn=P(m,0,-3);w(v,DB,1.4,ST,inn);w(v-g*.9,.05,1.4,mu(ST,.9),P(m,g*40,1));face([P(a,v,1.4),P(b,v,1.4),P(b,v-g*.9,1.4),P(a,v-g*.9,1.4)],mu(ST,1.06),ref);
      const o=v+g*1.1;w(o,-1.4,-.2,DK,inn);face([P(a,v,-.2),P(b,v,-.2),P(b,o,-.2),P(a,o,-.2)],mu(DK,1.1),ref);face([P(a,v,-1.4),P(b,v,-1.4),P(b,o,-1.4),P(a,o,-1.4)],mu(DK,.6),P(m,0,30));}}
  // 橋脚：下ほど太い。約60mごとに帯石
  const pw=y=>7.5+Math.max(0,-y)*.017,ph=y=>HW+Math.max(0,-y)*.022,GP=[];
  for(let k=0;k<=n;k++){const s=k*SP;let g=1e9;for(const a of[-1,0,1])for(const b of[-1,0,1])g=Math.min(g,gm(s+a*pw(-300),b*ph(-300)));GP.push(g);if(g>DB)continue;g-=4;
    for(let y=DB;y>g;y-=20){yield;const y0=Math.max(g,y-20),C=q=>[[s-pw(q),-ph(q)],[s+pw(q),-ph(q)],[s+pw(q),ph(q)],[s-pw(q),ph(q)]],a=C(y),b=C(y0),r=P(s,0,(y+y0)/2);for(let i=0;i<4;i++){const j=(i+1)%4;face([P(b[i][0],b[i][1],y0),P(b[j][0],b[j][1],y0),P(a[j][0],a[j][1],y),P(a[i][0],a[i][1],y)],mu(i%2?DK:ST,(i%2?.96:1)*(Math.round((DB-y)/20)%2?.97:1.02)),r);}
      if(Math.round((DB-y)/20)%3===2&&y0>g){const e=1.4,D=q=>[[s-pw(q)-e,-ph(q)-e],[s+pw(q)+e,-ph(q)-e],[s+pw(q)+e,ph(q)+e],[s-pw(q)-e,ph(q)+e]],d=D(y0);for(let i=0;i<4;i++){const j=(i+1)%4;face([P(d[i][0],d[i][1],y0),P(d[j][0],d[j][1],y0),P(d[j][0],d[j][1],y0+3),P(d[i][0],d[i][1],y0+3)],DK,r);}face(d.map(q=>P(q[0],q[1],y0+3)),mu(DK,1.12),P(s,0,y0-20));face(d.map(q=>P(q[0],q[1],y0)),mu(DK,.6),P(s,0,y0+20));}}}
  // アーチ：曲線に沿って石を並べた縁と、上の壁
  const arch=function*(s0,s1,top,cr,sl){const a=s0+pw(cr-30),b=s1-pw(cr-30),m=(a+b)/2,R=(b-a)/2,h=ph(cr)-(sl?1.5:0),N=20,rg=4.2,ry=sl?.62:1,q=(i,r)=>{const t=Math.PI*(1-i/N);return[m+Math.cos(t)*r,cr-R*ry+Math.sin(t)*r*ry];};
    for(let i=0;i<N;i++){yield;const p0=q(i,R),p1=q(i+1,R),q0=q(i,R+rg),q1=q(i+1,R+rg),cl=x=>clamp(x,s0,s1);
      for(const g of[-1,1]){const v=g*h,w=v+g*.7,rf=P(m,0,cr);face([P(p0[0],w,p0[1]),P(p1[0],w,p1[1]),P(q1[0],w,q1[1]),P(q0[0],w,q0[1])],i%2?mu(ST,1.1):mu(DK,1.02),rf);
        face([P(q0[0],v,q0[1]),P(q1[0],v,q1[1]),P(q1[0],w,q1[1]),P(q0[0],w,q0[1])],mu(ST,1.1),P(m,0,cr-R*ry));
        const e0=cl(p0[0]),e1=cl(p1[0]);if(p0[1]<top||p1[1]<top)face([P(e0,v,p0[1]),P(e1,v,p1[1]),P(e1,v,top),P(e0,v,top)],ST,rf);}
      face([P(p0[0],-h-.7,p0[1]),P(p0[0],h+.7,p0[1]),P(p1[0],h+.7,p1[1]),P(p1[0],-h-.7,p1[1])],mu(ST,.62),P((p0[0]+p1[0])/2+(p0[0]+p1[0]-2*m)*.5,0,p0[1]+40));}
    if(sl)face([P(a-8,-h,top),P(a-8,h,top),P(b+8,h,top),P(b+8,-h,top)],mu(ST,1.04),P(m,0,top-30));};
  for(let k=0;k<n;k++){const s=(k+.5)*SP,g=gm(s,0);if(GP[k]>DB&&GP[k+1]>DB)continue;(yield*arch(k*SP,(k+1)*SP,DB,DB-5));if(Math.max(g,gm(s-30,0),gm(s+30,0))<-250)(yield*arch(k*SP,(k+1)*SP,-172,-179,1));}
  // 谷のふち側の土台
  for(const g of[-1,1]){const lo=Math.min(gm(L,0),gm(L,g*(HW+3)),-1)-4,a=g*(HW-1),b=g*(HW+3),C=[[L-8,a],[L+8,a],[L+8,b],[L-8,b]],m=P(L,(a+b)/2,-3);for(let i=0;i<4;i++){const p=C[i],q=C[(i+1)%4];face([P(p[0],p[1],lo),P(q[0],q[1],lo),P(q[0],q[1],1.8),P(p[0],p[1],1.8)],i%2?DK:mu(DK,.88),m);}face(C.map(q=>P(q[0],q[1],1.8)),mu(DK,1.1),m);}}

// ---- 白い建物：てっぺんの塔と同じ白い材質（縦の筋・帯・細い窓）。[山の方へ, 横へ, 半幅, 半奥行, 高さ, 形, 向き]。形 r＝丸い塔・d＝丸屋根・b＝角の丸い板状・s＝斜めの頂・l＝低く広い
const TWB=[
  // 塔の根元：橋から見て右側に寄り添う、背の高いかたまり
  [6,34,13,11,128,'r',0],[-18,38,11,9,92,'s',.4],[30,30,11,13,104,'b',.2],[-34,18,9,9,62,'d',0],[22,58,12,10,74,'s',.7],[-8,66,13,10,56,'b',.5],[-34,50,9,9,44,'r',0],[48,46,10,10,58,'d',0],[-24,88,10,10,34,'l',.4],[-36,-22,10,9,54,'s',2.6],[8,-36,11,10,70,'b',1.7],[34,-24,9,9,86,'r',0],
  // 橋から見て左の斜面
  [-160,42,11,11,84,'r',0],[-172,66,12,8,52,'s',2.9],[-146,20,10,10,40,'d',0],[-205,84,16,11,20,'l',2.7],[-196,14,13,10,24,'l',3],[-110,86,10,9,66,'b',2.4],[-96,106,9,9,40,'d',0],
  // 塔の右の街並み
  [66,142,10,10,96,'r',0],[82,122,12,8,58,'s',1.2],[128,150,20,12,24,'l',1.1],[10,226,11,8,30,'b',1.4],[-6,206,8,8,42,'d',0],
  [128,226,10,10,78,'r',0],[146,208,11,9,60,'s',1],[196,218,9,9,46,'d',0],[322,196,10,10,86,'r',0],[342,176,12,9,62,'b',.9],[366,206,9,9,40,'l',.9],
  // 裏側と、山へ続く尾根の街
  [-70,-150,11,11,68,'r',0],[-92,-132,11,8,42,'s',3.6],[40,-190,12,9,54,'b',4.6],[210,-150,10,10,72,'d',0],[430,60,12,12,92,'r',0],[452,38,11,8,58,'s',.2],[560,-160,11,9,64,'b',4.8],[470,190,10,10,56,'d',0],[590,-20,13,11,78,'s',.1],[606,8,9,9,48,'r',0]];
function talWhiteAt(x,z,m){const c=TAL.c,[o,t]=talLoc(c.x+x,c.z+z);for(const b of TWB)if(Math.hypot(o-b[0],t-b[1])<Math.max(b[2],b[3])+m)return true;return false;}
function* talWhite(c,face,efc,ghT){const A=TAL.a0,ca=Math.cos(A),sa=Math.sin(A),W=['#f0f4f8','#dfe6ee'],BN='#c4ccd8',GL='#5a6470';let sd=71;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  for(const [o,t,ax,az,H,k,ro] of TWB){yield;const x=ca*o-sa*t,z=sa*o+ca*t,rot=A+ro,cr=Math.cos(rot),sr=Math.sin(rot),rd=k==='r'||k==='d',N=16,un=[];
    for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,p=rd?1:.42,e=v=>Math.sign(v)*Math.pow(Math.abs(v),p);un.push([e(Math.cos(a)),e(Math.sin(a))]);}
    const g=un.map(u=>{const a=u[0]*ax,b=u[1]*az;return ghT(x+a*cr-b*sr,z+a*sr+b*cr);}),lo=Math.min(...g)-3,hi=Math.max(...g),top=hi+H,tp=k==='r'?.3:k==='l'?.06:.16;
    const pt=(i,y,ex)=>{const u=un[(i+N)%N],f=1-tp*clamp((y-lo)/(top-lo),0,1),a=u[0]*(ax*f+(ex||0)),b=u[1]*(az*f+(ex||0));return[x+a*cr-b*sr,y,z+a*sr+b*cr];},cen=y=>[x,y,z];
    const cut=i=>k==='s'?top-(un[(i+N)%N][0]*.5+.5)*Math.min(H*.34,ax*2.2):top,ns=Math.max(1,Math.round(H/20)),bt=Math.min(...un.map((_,i)=>cut(i)));
    for(let q=0;q<ns;q++){yield;const y0=lo+(bt-lo)*q/ns,y1=lo+(bt-lo)*(q+1)/ns,m=(y0+y1)/2;for(let i=0;i<N;i++){face([pt(i,y0),pt(i+1,y0),pt(i+1,y1),pt(i,y1)],W[i%3===0?1:0],cen(m));
        face([pt(i,y1-1.2,.7),pt(i+1,y1-1.2,.7),pt(i+1,y1,.7),pt(i,y1,.7)],BN,cen(y1));face([pt(i,y1),pt(i+1,y1),pt(i+1,y1,.7),pt(i,y1,.7)],'#e8eef4',cen(y1-20));
        if(y0>hi-4&&R()<.42){const a=pt(i,m,.25),b=pt(i+1,m,.25),l=(s,y)=>[a[0]+(b[0]-a[0])*s,y,a[2]+(b[2]-a[2])*s];face([l(.4,m-2.6),l(.6,m-2.6),l(.6,m+2.6),l(.4,m+2.6)],GL,cen(m));}}}
    if(k==='s'){for(let i=0;i<N;i++){const a=cut(i),b=cut(i+1);if(a>bt+.05||b>bt+.05)face([pt(i,bt),pt(i+1,bt),pt(i+1,b),pt(i,a)],W[i%3===0?1:0],cen(bt));}face(un.map((_,i)=>pt(i,cut(i))),'#e8eef4',cen(lo));}
    else if(k==='d'){const r=Math.min(ax,az)*.9,D=(i,j)=>{const f=Math.cos(j/5*Math.PI/2),p=pt(i,top);return[x+(p[0]-x)*f,top+r*Math.sin(j/5*Math.PI/2),z+(p[2]-z)*f];};for(let j=0;j<5;j++)for(let i=0;i<N;i++)face(j<4?[D(i,j),D(i+1,j),D(i+1,j+1),D(i,j+1)]:[D(i,j),D(i+1,j),D(i,5)],j===1?BN:W[i%4===0?1:0],cen(top-6));}
    else{face(un.map((_,i)=>pt(i,top)),'#e8eef4',cen(lo));for(let i=0;i<N;i++){face([pt(i,top),pt(i+1,top),pt(i+1,top+1.6),pt(i,top+1.6)],W[0],cen(top));face([pt(i,top,-1),pt(i+1,top,-1),pt(i+1,top+1.6,-1),pt(i,top+1.6,-1)],W[1],(p=>[p[0]*2-x,top,p[2]*2-z])(pt(i,top)));face([pt(i,top+1.6),pt(i+1,top+1.6),pt(i+1,top+1.6,-1),pt(i,top+1.6,-1)],'#fafcff',cen(lo));}}
    if(H>60&&k!=='s'){const y=k==='d'?top+Math.min(ax,az)*.9-.5:top,h=H*.17,s=.45,Q=[[-s,-s],[s,-s],[s,s],[-s,s]];for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];face([[x+a[0],y,z+a[1]],[x+b[0],y,z+b[1]],[x+b[0],y+h,z+b[1]],[x+a[0],y+h,z+a[1]]],'#8a929c',[x,y+h/2,z]);}for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];efc([[x+a[0]*1.6,y+h,z+a[1]*1.6],[x+b[0]*1.6,y+h,z+b[1]*1.6],[x+b[0]*1.6,y+h+1.6,z+b[1]*1.6],[x+a[0]*1.6,y+h+1.6,z+a[1]*1.6]],'#ff5040',[x,y+h+.8,z]);}}}}

// ---- 洞窟の岩山の上の街（作者の指示 2026-12-24「空いてるこのスペースも高低ある建物で街を作る」） ----
// 岩山の上の面（洞窟の所は地面をくりぬいてあるので、地面ではなく岩の上に建てる）。形は map.js の洞窟の上の面と同じ
// 洞窟の岩の屋根がかぶさる所。ここは地面をくりぬいてあり、地面に建てると家が屋根の下に埋まって空き地に見える。丘の家は建てず、屋根の上に talRockTown が建てる
function talRockZone(s,l,hl){return s>-150&&s<16&&(talRockP(s,l)>hl-1||s>-TCV.DEEP-56&&Math.abs(l)<TCV.W+56);}
function talOnRock(x,z){const[s,l]=talCave(x,z);return Math.abs(l)<100&&talRockZone(s,l,talHillM(Math.hypot(x-TAL.c.x,z-TAL.c.z),x,z));}
function* talRockTown(c,KC,tac){const B=TAL.B,dx=B.ax-c.x,dz=B.az-c.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,F=TALB.RH+TCV.F,R=rng(5511),W=TCV.W;
  const G=(X,Z)=>{const [s,l]=talCave(X,Z);return c.h+Math.max(talHillM(Math.hypot(X-c.x,Z-c.z),X,Z)+2,talRockP(s,l));},fr=l=>6-.4*Math.max(0,Math.abs(l)-W-10);
  for(let s=0;s>-152;s-=10.5)for(let l=-94;l<=94;l+=10.5){yield;const S=s+(R()-.5)*4,Q=l+(R()-.5)*4,x=c.x+ux*(F+S)-uz*Q,z=c.z+uz*(F+S)+ux*Q,hl=talHillM(Math.hypot(x-c.x,z-c.z),x,z),e=R(),v=R();
    if(!talRockZone(S,Q,hl))continue; // ここから外は丘の家
    if(S>fr(Q)-14||Math.abs(Q)<W+8&&S>-17||Math.abs(Q)>talRockW(S)-7)continue;if(e<.04||talWhiteAt(x-c.x,z-c.z,7))continue;
    const an=Math.atan2(uz,ux)+Math.sign(Q)*Math.min(.5,Math.abs(Q)/160)+(R()-.5)*.35,back=clamp(-S/150,0,1);
    if(e<.13){hsSeat(c,'talt',x,z,an,6.5,6.5,15+R()*17,KC[Math.floor(R()*KC.length)],tac(),R(),{G});continue;}
    const n=v<.34?1+Math.floor(R()*2):v<.8?3+Math.floor(R()*2):5+Math.floor(R()*(2+back*2)),big=n>3; // 低い家・中くらい・高い家を混ぜる
    hsSeat(c,'tal',x,z,an,big?10+R()*4:8+R()*4,big?10+R()*4:8+R()*5,n*3.2+.4,KC[Math.floor(R()*KC.length)],tac(),R(),{G});}}
