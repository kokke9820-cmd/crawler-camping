/* ================= 輪の壁の町の形（絵 IMG_1271） =================
   絵から拾った物：すき間なく並ぶ白い箱の家（暗い縦長のアーチのくぼみ・屋上の小部屋・所々の赤）、縦のひだの厚い土の城壁と草の通路、
   高い土手の円い畑と段の塚、壁囲いの段の菜園、壁の足元の茂み、外へ放射状に落ちる赤い土の雨の溝。
   場所・城壁の線・水は js/ring-plan.js。円い畑 [p,q,半径,塚の有無] */
const PICF=[[112,-46,76,1],[-222,34,76,1],[6,214,70,1],[158,196,52,0],[-128,262,38,0],[-20,322,44,0]];
const RNG={p:-206,q:160,a:0.16,l:74,w:42};/* 段の菜園 */
const rngIn=(p,q,m)=>{const c=Math.cos(RNG.a),s=Math.sin(RNG.a),u=p-RNG.p,v=q-RNG.q;return Math.abs(c*u+s*v)<RNG.l/2+m&&Math.abs(-s*u+c*v)<RNG.w/2+m;};
/* 区画：家並みの向きは区画ごとに変える [p,q,向き] */
const RND=[[-70,-215,.05],[70,-200,-.2],[-190,-140,.55],[180,-160,-.6],[-60,-80,.12],[250,20,1.35],[-110,60,-.15],[60,80,.3],[220,110,1.0],[-90,165,.35],[90,300,-.55],[200,290,-.75],[-215,235,.9],[-90,345,.7],[20,410,.1],[110,395,-.45],[-280,130,1.4]];
const rnLoop=o=>Array.from({length:73},(_,i)=>{const a=-Math.PI/2+i/72*6.2832,r=rntRE(a)-o;return[Math.cos(a)*r,Math.sin(a)*r];});
PIC.rings={mat:8,r:470,dist:350,far:2300,rE:rntRE,pad:1,W:{n:40,h:11,th:9,bu:0.8,gr:0.5,lean:3.8,gate:13,gh:9.8,cl:['#7a8a44','#b8683c'],col:['#c9a67c','#b8946a','#d2b48a','#ad8a60'],top:'#8f9a52'},
  fld(H,p,q){for(const[x,y,r]of PICF){const d=Math.hypot(p-x,q-y);if(d<r*0.98){const a=Math.atan2(q-y,p-x),n=fbm(p/26,q/26,871,2),k=Math.floor(d/(r/9))%2;return[lerp3(k?[176,190,88]:[154,176,76],[206,196,112],clamp(0.3+n+0.18*Math.sin(a*2+x),0,0.85)),0.92];}}
    if(rngIn(p,q,0))return[[120,142,66],.9];
    if(Math.hypot(p,q)<rntRE(Math.atan2(q,p))-10){const n=fbm(p/15,q/15,881,2);return n>.02?[[112,132,62],.75*smooth01((n-.02)/.14)]:null;}/* 家のすき間の草 */
    // 水路の外：赤い土と、放射状の雨の溝
    const d=Math.hypot(p,q),a=Math.atan2(q,p),e=d-rntRE(a)-RNTG*2-2*rntHW(a);if(e>-2&&e<150&&d<640){const g=Math.abs(Math.sin(a*38+.9*Math.sin(a*7)+e*.012)),w=rntWd(p,q),o=rntRoad(w[0],w[1]),k=o?smooth01((o[0]-9)/14):1;return[lerp3([126,54,34],[204,108,60],clamp(g*1.15+.35*fbm(p/9,q/9,873,2),0,1)),.92*k*smooth01((e+2)/10)*(1-smooth01((e-60)/90))];}
    return null;},
  plan(H,R){const rE=rntRE,ST=(w,k,...q)=>H.ST.push({q,w,k});
    ST(9,'stone',[0,-H.dist+1],[0,-300],[0,-262],[-10,-200],[-8,-150],[-2,-90],[-10,-30],[8,60],[-2,122]);
    ST(30,'stone',[-24,-152],[8,-152]);/* 広場 */
    ST(5,'earth',...rnLoop(18));/* 壁の内がわを一周する道 */
    ST(6,'earth',[-2,122],[62,134],[92,176],[95,232],[78,292],[44,352],[22,400]);ST(20,'stone',[14,404],[30,404]);/* 北の新しい街区の広場 */
    ST(5,'earth',[22,400],[-30,392],[-92,350],[-136,318]);ST(5,'earth',[44,352],[110,352],[170,318]);
    ST(5,'earth',[-10,-30],[-70,-22],[-124,-18]);ST(5,'earth',[8,60],[70,66],[150,66],[214,40],[300,20]);ST(5,'earth',[-20,-155],[-96,-140],[-170,-110],[-262,-94]);ST(5,'earth',[8,-155],[90,-150],[170,-134],[250,-110]);ST(5,'earth',[-2,122],[-80,126],[-150,140]);
    if(typeof RNT!=='undefined')H.ST.push({q:RNT.RD.slice().reverse().map(p=>rntL(p[0],p[1])).concat([[0,-H.dist+1]]),w:10,k:'earth',out:1});
    const fr=(p,q,m)=>!rngIn(p,q,m*.85+2)&&PICF.every(([x,y,r])=>Math.hypot(p-x,q-y)>r*1.04+7+m*.85),inn=(p,q,m)=>Math.hypot(p,q)<rE(Math.atan2(q,p))-15-m*.8&&fr(p,q,m);
    picSpire(H,R,{n:4,R:260,gap:130,h:[15,21],r:3.2,in:(p,q,m)=>inn(p,q,m)&&Math.hypot(p,q-60)>16});
    RND.forEach((D,i)=>picFill(H,R,{cx:D[0],cz:D[1],R:190,an:D[2],wv:0.9,lane:2.9,cw:8.2,dep:8.4,st:['rin'],den:0.965,in:(p,q,m)=>{const d=Math.hypot(p-D[0],q-D[1]);if(d>190||!inn(p,q,m)||!picFree(H,p,q,m))return false;return RND.every((E,j)=>j===i||d+m*1.45<Math.hypot(p-E[0],q-E[1]));},hh:(p,q,r)=>r<0.12?1:r<0.52?2:r<0.88?3:4}));
    picWallCol(H,rE,PIC.rings.W);for(const[x,y,r]of PICF){const n=Math.round(r*0.6);for(let i=0;i<n;i++)picCol(H,x+Math.cos(i/n*6.2832)*r*1.07,y+Math.sin(i/n*6.2832)*r*1.07,r*0.1+1);}
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){const c=Math.cos(RNG.a),s=Math.sin(RNG.a),u=i*RNG.l/7,v=j*RNG.w/3.4;picCol(H,RNG.p+c*u-s*v,RNG.q+s*u+c*v,7);}picCol(H,-8,-152,3.4);picCol(H,22,404,3);},
  wall:['#fff8e8','#f8eedb','#fffaf0','#f0e2c8','#fbf2e0','#ead9ba'],acc:['#b5482f','#cdbf9f','#8a9a5a','#d8c8a4','#c9a878'],
  *parts(H,T){const W=PIC.rings.W,rE=rntRE,{R,rr,gh,pick,f,Q,mul,box,bar,cyl}=T;
    {const n=620,g=W.gate/2+5.5,L=[],e=g/rE(-Math.PI/2);for(let i=0;i<=n;i++){const a=-Math.PI/2+e+(6.2832-2*e)*i/n,r=rE(a)-W.th/2-2+.8*Math.sin(i*.21+1.3*Math.sin(i*.05));L.push([Math.cos(a)*r,Math.sin(a)*r]);}picEarth(T,L,W.h,W.th-3,{step:0,rib:1,lean:2.6,er:2.5,col:[hx('#eccb9c'),hx('#8fa250')],grass:[82,116,44],sd:3});picGate(H,T,rE(-Math.PI/2),W);yield;picDress(H,T,rE,{...W,h:W.h},0.1);}yield;
    picSpires(H,T,['#efe4cf','#e2d3b4','#cdb08a']);
    for(const[x,y,r]of PICF){picDisc(H,T,x,y,r*0.97,r*0.97,PIC.rings.fld,{in:x===6||r===76?.3:.1,soil:'#c2a868',pal:['#a9bf58','#bccb68','#98b24c','#c6cf78','#b2c25c']});yield;}
    for(const[x,y,r,hub]of PICF){picRing(H,T,x,y,r,{h:r>60?8:6.5,col:'#cfa277',top:'#c2a572',grass:[96,122,52],rail:0,rib:1,res:2.1});if(hub)rnHub(H,T,x,y,r);yield;}
    rnGarden(H,T);rnSquare(H,T);yield;
    // 茂み：城壁の内がわの足元に続く帯・家のすき間・円い畑の土手の外
    const GB=new Map(),gk=(p,q)=>Math.floor(p/16)*4096+Math.floor(q/16);for(const b of H.B)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=gk(b[0]+i*16,b[1]+j*16),l=GB.get(k);l?l.push(b):GB.set(k,[b]);}
    const put=(k,p,q,s)=>{if((GB.get(gk(p,q))||[]).some(b=>Math.abs(b[0]-p)<b[4]*.5+.8&&Math.abs(b[1]-q)<b[4]*.5+.8)||H.ST.some(S=>picSeg(S.q,p,q)<S.w/2+.4))return;const m=picW(H,p,q);hsTree(H,k,m[0],m[1],s,R());};
    for(let i=0;i<900;i++){if(i%60===0)yield;const a=rr(0,6.2832),r=rE(a)-W.th-rr(3.4,6.5);if(Math.abs(Math.cos(a)*r)<12&&a>3.2)continue;if(fbm(a*5,1.3,877,2)<-.2)continue;put(pick([4,4,4,0]),Math.cos(a)*r,Math.sin(a)*r,rr(.8,1.35));}
    for(let i=0;i<5200;i++){if(i%200===0)yield;const a=R()*6.2832,r=Math.sqrt(R())*rE(a)*.94,p=Math.cos(a)*r,q=Math.sin(a)*r;if(rngIn(p,q,3)||PICF.some(([x,y,z])=>Math.hypot(p-x,q-y)<z*1.05+9))continue;put(pick([4,4,4,4,4,0,2]),p,q,rr(.55,1.05));}
    for(const[x,y,r]of PICF)for(let i=0;i<r*.7;i++){const a=rr(0,6.28),d=r*1.04+rr(9,11.5);put(4,x+Math.cos(a)*d,y+Math.sin(a)*d,rr(.8,1.2));}
    // 水ぎわの草むらと、なつめやし
    for(let i=0;i<560;i++){if(i%60===0)yield;const a=rr(0,6.2832);if(Math.abs(Math.sin((a+Math.PI/2)/2))<.05||fbm(a*7,4.1,879,2)<-.1)continue;const r=rE(a)+rr(4.5,9.5),z=R(),m=picW(H,Math.cos(a)*r,Math.sin(a)*r);hsTree(H,z<.62?6:z<.93?4:2,m[0],m[1],z<.93?rr(.8,1.5):rr(.8,1.1),R());}
    // 坂道の道しるべの石
    for(let i=0;i+1<RNT.RD.length;i++){const A=rntL(...RNT.RD[i]),B=rntL(...RNT.RD[i+1]),l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.round(l/38);for(let k=0;k<n;k++){const t=(k+.5)/n,s=k%2?1:-1,x=A[0]+(B[0]-A[0])*t-(B[1]-A[1])/l*7.5*s,y=A[1]+(B[1]-A[1])*t+(B[0]-A[0])/l*7.5*s,g=gh(x,y);picFrus(T,x,y,k,1,.9,.7,.6,g-1,g+1.7,hx('#cdb795'));box(x,y,k,.95,.85,g+1.7,g+1.95,'#efe4cf');}}}};
/* 段の付いた塚：岩を積んだ円い段に、アーチのくぼみと小さな部屋 */
function rnHub(H,T,p,q,r){const{f,Q,gh,rr,R,mul}=T,g=gh(p,q),n=18,C=['#b98058','#a9724c','#c48e64'].map(hx),J=Array.from({length:n},()=>rr(.9,1.1)),S=[[.235,-2,2.4],[.185,2.2,5],[.125,4.8,7.6],[.07,7.4,9.8]];
  S.forEach(([k,y0,y1],l)=>{const P=(i,y,e)=>{const a=i/n*6.2832+l*.2,d=r*k*J[((i%n)+n+l*5)%n]*(1-.02*(y-y0))+(e||0);return Q(p+Math.cos(a)*d,q+Math.sin(a)*d,g+y);},rf=Q(p,q,g+(y0+y1)/2);
    for(let i=0;i<n;i++){const c=mul(C[(i+l)%3],rr(.9,1.08)),v=lerp(y0,y1,.62);f([P(i,y0,.5),P(i+1,y0,.5),P(i+1,v),P(i,v)],mul(c,.88),rf);f([P(i,v,.25),P(i+1,v,.25),P(i+1,y1,.25),P(i,y1,.25)],c,rf);f([P(i,v),P(i+1,v),P(i+1,v,.25),P(i,v,.25)],mul(c,.6),Q(p,q,g+y1+9));f([P(i,y1,.25),P(i+1,y1,.25),Q(p,q,g+y1+.1)],mul('#cfa27a',rr(.92,1.05)),Q(p,q,g-60));
      if((i+l)%2===0){const y=Math.max(0,y0)+.35,h=Math.min(1.9,v-y0),m=(t,yy)=>{const a=P(i,yy,.62),b=P(i+1,yy,.62);return a.map((x,j)=>x+(b[j]-x)*t);},w=Math.min(.24,.55/(r*k*.35));WLM=0;f([m(.5-w,y),m(.5+w,y),m(.5+w,y+h*.7),m(.5,y+h),m(.5-w,y+h*.7)],'#2a1e18',rf);WLM=8;}}});
  for(let i=0;i<11;i++){const a=i/11*6.2832+rr(-.2,.2),d=r*rr(.25,.31);picFrus(T,p+Math.cos(a)*d,q+Math.sin(a)*d,a,rr(2.4,4.4),rr(2,3.6),2,1.8,g-1,g+rr(.9,2.6),mul(C[i%3],rr(.85,1.05)));}}
/* 壁で囲んだ段の菜園 */
function rnGarden(H,T){const{Q,gh,rr,mul,box,f,R}=T,G=RNG,c=Math.cos(G.a),s=Math.sin(G.a),at=(u,v)=>[G.p+c*u-s*v,G.q+s*u+c*v],g=gh(G.p,G.q),L=G.l/2,W=G.w/2,P=[],ed=(a,b)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/4.6);for(let i=0;i<n;i++)P.push(at(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n));};
  ed([-L,-W],[L,-W]);ed([L,-W],[L,W]);ed([L,W],[-L,W]);ed([-L,W],[-L,-W]);picEarth(T,P,5.4,1.4,{step:0,closed:1,lean:1.6,er:.7,out:1,col:[hx('#c9a67c'),hx('#a9ad62')],grass:[112,136,62],sd:9});
  const GR=['#7f9c44','#94ac52','#668a3c','#a8b860'];for(let i=0;i<4;i++)for(let j=0;j<3;j++){const y=g+.5+j*1.15+(i%2)*.5,u=-L+10+i*(G.l-20)/3,v=-W+8.6+j*(G.w-17.2)/2,q=at(u,v),l=(G.l-20)/3-2.2,w=(G.w-17.2)/2-1.6;box(q[0],q[1],G.a,l,w,g-2,y,'#c2a077',hx('#8a6a48'));for(let k=0;k<5;k++){const e=at(u,v+(k-2)*w/5.4);if((i*3+j)%7===5)continue;box(e[0],e[1],G.a,l-1.4,w/9,y-.1,y+rr(.45,.9),mul(GR[(i+j*2)%4],rr(.9,1.1)));}}
  for(const e of[-1,1]){const q=at(e*(L-4.2),-W+5),b=gh(...q);box(q[0],q[1],G.a,4.4,4,b-1,b+4.2,'#eadfc8');box(q[0],q[1],G.a,4.9,4.5,b+4.2,b+4.6,'#f4ecdc');}}
/* 広場：井戸・日よけの市・北の街区の水場 */
function rnSquare(H,T){const{Q,gh,rr,pick,box,bar,cyl,tarp}=T,O=H.dist,t=(p,q,a,b,h,c)=>tarp([[-p-a,q+O-b],[-p+a,q+O-b],[-p+a,q+O+b],[-p-a,q+O+b]],h,c);
  for(const[p,q,r]of[[-8,-152,2.6],[22,404,2.2]]){const g=gh(p,q);cyl(p,q,r+.9,r+.8,g-1,g+.35,16,'#cdbb9c',.01);cyl(p,q,r,r*.96,g+.3,g+1.15,16,'#e6dac2');cyl(p,q,r*.82,r*.82,g+1.1,g+1.17,16,'#3f7f86',.01);for(const s of[-1,1])box(p+s*(r-.2),q,0,.5,.5,g+1,g+3.6,'#d8c6a4');bar(Q(p-r,q,g+3.6),Q(p+r,q,g+3.6),.3,'#6e5236');box(p,q,0,.9,.9,g+2.6,g+3.1,'#7d6040');}
  const C=['#b5482f','#e8dcc0','#c9a050','#7f9460','#d8cbb0'];[[-28,-162],[-20,-141],[4,-141],[13,-162],[-37,-150],[-14,-164]].forEach(([p,q],i)=>{t(p,q,2.7,2,2.7,C[i%5]);const g=gh(p,q);box(p,q+.6,0,4,1.1,g-.3,g+.95,'#8a6a48');for(let k=0;k<4;k++)box(p-1.5+k,q+.6,k,.55,.5,g+.95,g+1.25+.2*(k%2),['#c8763c','#8aa04c','#d8b860','#a84a34'][(i+k)%4]);});}
/* 門の前の石の橋：3つのアーチ */
function rntBridgeMesh(o){const K=rkKit(4777),R=(K.sync=true,K.R),H=o.H,D=[],st=['#cbb491','#bda37d','#d6c3a2','#b39a76'];for(let i=0;i+1<o.D.length;i++)for(let k=0;k<4;k++){const a=o.D[i],b=o.D[i+1];D.push([0,1,2,3,4,5].map(m=>a[m]+(b[m]-a[m])*k/4));}D.push(o.D[o.D.length-1]);const n=D.length-1;
  const P=(q,v,y)=>{const p=D[q];return[p[0]-p[4]*v,y,p[1]+p[3]*v];},N=3,e0=5,sp=(o.L-e0*2)/N,sof=q=>{const l=D[q][5]-e0;if(l<=0||l>=sp*N)return o.w-5;const t=(l%sp)/sp*2-1,k=Math.abs(t)*sp/2;if(k>sp/2-1.3)return o.w-5;return Math.min(D[q][2]-1.1,o.w+.1+Math.sqrt(Math.max(0,1-Math.pow(k/(sp/2-1.3),2)))*(D[q][2]-1.25-o.w));};
  for(let q=0;q<n;q++){const u=[D[q][0],-9e3,D[q][1]],s0=sof(q),s1=sof(q+1);
    for(let j=0;j<6;j++){const a=-H+j*H/3,b=a+H/3,y=D[q][2]+.03,z=D[q+1][2]+.03;K.face([P(q,a,y),P(q+1,a,z),P(q+1,b,z),P(q,b,y)],RKmul(st[(q+j*2)%4],.9+R()*.12),u);}
    for(const s of[-1,1]){const V=H+.5,rf=P(q,0,D[q][2]-1),m0=(s0+D[q][2])/2,m1=(s1+D[q+1][2])/2;K.face([P(q,s*V,s0),P(q+1,s*V,s1),P(q+1,s*V,m1),P(q,s*V,m0)],RKmul(st[(q*3)%4],.82+R()*.1),rf);K.face([P(q,s*V,m0),P(q+1,s*V,m1),P(q+1,s*V,D[q+1][2]+.05),P(q,s*V,D[q][2]+.05)],RKmul(st[(q*3+1)%4],.9+R()*.1),rf);
      const w=(a,b,h0,h1,c)=>{for(const[x,k]of[[a,-1],[b,1]])K.face([P(q,s*x,D[q][2]+h0),P(q+1,s*x,D[q+1][2]+h0),P(q+1,s*x,D[q+1][2]+h1),P(q,s*x,D[q][2]+h1)],c,P(q,s*(x-k*9),D[q][2]));K.face([P(q,s*a,D[q][2]+h1),P(q+1,s*a,D[q+1][2]+h1),P(q+1,s*b,D[q+1][2]+h1),P(q,s*b,D[q][2]+h1)],RKmul(c,1.1),u);};w(H-.1,H+.5,0,1.15,RKmul(st[(q+1)%4],.96+R()*.08));w(H-.22,H+.64,1.15,1.4,'#e6d9bf');}
    if(s0>o.w-4||s1>o.w-4)K.face([P(q,-H-.5,s0),P(q+1,-H-.5,s1),P(q+1,H+.5,s1),P(q,H+.5,s0)],RKmul(st[1],.6),[D[q][0],9e3,D[q][1]]);}
  const ax=q=>{const p=D[q];return[[p[3],0,p[4]],[0,1,0],[-p[4],0,p[3]]];};for(const q of[0,n])for(const s of[-1,1]){K.box(P(q,s*(H+.3),D[q][2]+.5),...ax(q),1.1,2.2,1.1,'#d2bd98','#e8dcc4');K.box(P(q,s*(H+.3),D[q][2]+2.85),...ax(q),1.35,.18,1.35,'#efe4cf');}
  for(let k=1;k<N;k++){const L=e0+sp*k;let q=0;while(q<n&&D[q][5]<L)q++;for(const s of[-1,1])K.box(P(q,s*(H+.9),o.w-1.6),...ax(q),1.5,3.4,1.3,'#b39a76','#cbb491');}
  for(const j of K.jobs)j();return[partOf(K.F)];}
