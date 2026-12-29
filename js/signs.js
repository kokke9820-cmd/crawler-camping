/* 標識と警告（作者の指示 2026-12-20「街の近くには標識を立ててください」「崖になるところ、進めないところは警告を出すようにしてください」）
   ・標識：街ごとの道の出入り口に立つ、くず鉄の板の看板。表（街へ向かう人に見える面）に街の名前、裏（街を出る人に見える面）に行き先と距離。道が分かれる所にも立つ
   ・崖の札：街道やわだちの近くの崖のふちに立つ、黄と黒の縞の札
   ・警告：進む先（道の上なら道にそって）を少しずつ調べ、崖・急な坂・湖・壁などがあれば、画面の上のカードに名前と距離と、あいている側を出す
   どの形も、近づいたときに作る */
const SGN={L:null,SAFE:null};
// その場所がふさがっていないか（車両を離れた道の上に置いたつもりで調べる）
function sgFree(x,z){if(HSH&&HSH.c&&hshIn(x,z,-60))return false;/* ハルシャの開いた門の通路と街の中には、標識も崖の札も立てない */if(SKP.c&&skpUsed(...skpL(x,z),7))return false;/* 南の検問所の街路・壁・停車場の上には立てない */const a=VEH.x,b=VEH.z;if(!SGN.SAFE){const r=MAP.roads[0],s=r[r.length>>1];SGN.SAFE=[s[0],s[1]];}[VEH.x,VEH.z]=SGN.SAFE;let h;try{h=hitRock(x,z,0);}finally{VEH.x=a;VEH.z=b;}return !h;}
const SGCOL={oasis:['#24505a','#2f6470','#e0a13c'],trade:['#6a3426','#7c4030','#e6c474'],village:['#3f4a30','#4e5a3a','#e8dcb8']};
// 立てる場所：道ごとに、両はしの街から外へたどって決める
function sgList(){if(SGN.L)return SGN.L;const L=[];SGN.L=L;const ends=MAP.cities.map(()=>[]);
  MAP.roads.forEach((r,ri)=>{if(!MAP.links[ri])return;const[a,b]=MAP.links[ri],P=r.map(s=>[s[0],s[1]]);P.push([r[r.length-1][2],r[r.length-1][3]]);const A=MAP.cities[a],d0=Math.hypot(P[0][0]-A.x,P[0][1]-A.z),d1=Math.hypot(P[P.length-1][0]-A.x,P[P.length-1][1]-A.z);if(d1<d0)P.reverse();
    ends[a].push({P,to:b});ends[b].push({P:P.slice().reverse(),to:a});});
  const at=(E,d)=>{const P=E.P;let l=0;for(let i=1;i<P.length;i++){const q=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(l+q>=d){const t=(d-l)/(q||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t,Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])];}l+=q;}return null;};
  const len=E=>E.P.reduce((s,p,i)=>i?s+Math.hypot(p[0]-E.P[i-1][0],p[1]-E.P[i-1][1]):0,0);
  // 道のわきの、平らであいている所。左側（街へ向かう人から見て）を先に
  const put=(E,d,o)=>{const DD=[0,30,-30,60,-60];for(let q=95;q<2700;q+=45)DD.push(q);for(const dd of DD){const p=at(E,d+dd);if(!p)continue;roadDist(p[0],p[1]);const of=RDK?19:18,gy=groundH(p[0],p[1]);for(const s of[1,-1])for(const e of[0,5,10]){const x=p[0]-Math.sin(p[2])*(of+e)*s,z=p[1]+Math.cos(p[2])*(of+e)*s;if(roadDist(x,z)<of-1||trailDist(x,z)<11)continue;{const l=valL(x,z);if(Math.hypot(l[0],l[1])<1520&&(valInWall(x,z,-60)||valRoadD(l[0],l[1])<44))continue;}/* ヴァラの門から中へ曲がる道に、大きな車両が当たらないように *//* 柱は、どの道からも離す（大きな車両が当たらないように） */if([-5.1,5.1].some(q=>roadDist(x-Math.sin(p[2])*q,z+Math.cos(p[2])*q)<(q*s<0?of-5.6:of)))continue;const g=groundH(x,z);let mx=0;for(const[a,b]of[[5,0],[-5,0],[0,5],[0,-5]])mx=Math.max(mx,Math.abs(groundH(x+a,z+b)-g));if(mx>1.9||Math.abs(g-gy)>3.5||!sgFree(x,z)||!sgFree(x+Math.cos(p[2])*9,z+Math.sin(p[2])*9))continue;o.in+=dd;for(const q of o.D)q.d-=dd;L.push(Object.assign(o,{x,z,y:g,a:p[2],d:d+dd,s}));return true;}}return false;};
  MAP.cities.forEach((c,ci)=>{const G=[];for(const E of ends[ci]){E.len=len(E);let q=0;for(let d=0;d<Math.min(E.len*.5,3500);d+=20){const p=at(E,d);if(p&&cityDoor(p[0],p[1])===c)q=d;}E.q=q||Math.max(0,c.r-Math.hypot(E.P[0][0]-c.x,E.P[0][1]-c.z))+60;const p=at(E,E.q+230);if(!p)continue;E.p=p;const g=G.find(g=>Math.hypot(g[0].p[0]-p[0],g[0].p[1]-p[1])<70);if(g)g.push(E);else G.push([E]);}
    for(const g of G){const D=g.map(E=>({to:E.to,d:E.len-230-E.q})).sort((a,b)=>a.d-b.d);const o={c:ci,in:230,D};put(g[0],g[0].q+230,o);
      // 道が分かれる所：それぞれの道に、行き先の標識
      if(g.length>1)for(const E of g){let sp=0;for(const F of g){if(F===E)continue;for(let d=E.q+230;d<Math.min(E.len,9000);d+=30){const p=at(E,d);if(!F.P.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<34)){sp=Math.max(sp,d);break;}}}if(sp>E.q+500)put(E,sp+45,{c:ci,in:sp+45-E.q,D:[{to:E.to,d:E.len-sp-45}],fork:1});}}});
  // 近すぎる物は1つに
  for(let i=L.length-1;i>=0;i--)if(L.some((o,j)=>j<i&&Math.hypot(o.x-L[i].x,o.z-L[i].z)<45))L.splice(i,1);
  return L;}
function sgDist(d){return d>=1000?(d/1000).toFixed(d>=9950?0:1)+'km':Math.round(d/10)*10+'m';}
// 文字を、四角の集まりにする（文字も本物の面なので、影や夜の暗さがそのまま付く）。w・h＝板の広さ(m)、rows＝[文字,高さm,真ん中のy,色,寄せ]
function sgText(w,h,rows,out,SGK,st){SGK=SGK||36;const c=document.createElement('canvas'),W=c.width=Math.round(w*SGK),H=c.height=Math.round(h*SGK),g=c.getContext('2d',{willReadFrequently:true});g.textBaseline='middle';
  for(const[t,s,y,col,al]of rows){g.clearRect(0,0,W,H);g.fillStyle='#fff';let f=s*SGK;g.font=`900 ${f}px "Hiragino Sans","Yu Gothic UI","Meiryo","Noto Sans JP",sans-serif`;const mw=g.measureText(t).width,lim=W*(al==='left'&&w>5?.68:.93);if(mw>lim){f*=lim/mw;g.font=`900 ${f}px "Hiragino Sans","Yu Gothic UI","Meiryo","Noto Sans JP",sans-serif`;}
    g.textAlign=al||'center';g.strokeStyle='#fff';g.lineWidth=f*(st==null?.045:st);g.lineJoin='round';const tx=al==='left'?W*.045:al==='right'?W*.955:W/2;if(st!==0)g.strokeText(t,tx,(h/2-y)*SGK);g.fillText(t,tx,(h/2-y)*SGK);const D=g.getImageData(0,0,W,H).data,on=(x,y)=>D[(y*W+x)*4+3]>120,U=new Uint8Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(U[y*W+x]||!on(x,y))continue;let x1=x;while(x1<W&&on(x1,y)&&!U[y*W+x1])x1++;let y1=y+1;for(;y1<H;y1++){let ok=1;for(let q=x;q<x1;q++)if(!on(q,y1)||U[y1*W+q]){ok=0;break;}if(!ok)break;}for(let b=y;b<y1;b++)U.fill(1,b*W+x,b*W+x1);out([x/SGK-w/2,h/2-y1/SGK,x1/SGK-w/2,h/2-y/SGK],col);x=x1-1;}}}
// 看板の形（世界の座標）
function sgBuild(o){const K=rkKit(o.c*31+Math.round(o.x)),R=(K.sync=true,K.R),c=MAP.cities[o.c],C=SGCOL[c.kind]||SGCOL.village,n=Math.min(3,o.D.length),w=9.6,h=o.fork?3.5:Math.max(4.1,1.2+n*1.25),y0=o.y+4.6,yc=y0+h/2,N=[Math.cos(o.a),0,Math.sin(o.a)],T=[-N[2],0,N[0]],UP=[0,1,0];
  const P=(t,y,n)=>[o.x+T[0]*t+N[0]*n,yc+y,o.z+T[2]*t+N[2]*n],rust='#6b4636',iron='#4a4440';
  // 柱（地面の下まで）・根元の石積み・後ろの筋かい
  for(const s of[-1,1]){const t=s*(w/2+.3),b=P(t,0,0),gy=groundH(b[0],b[2]);K.tube([[b[0],gy-2.5,b[2]],[b[0],yc+h/2+.75+R()*.5,b[2]]],.2,10,1,RKmix(rust,iron,R()));
    for(let i=0;i<9;i++){const a=i/9*6.283+R()*.4,d=.55+R()*.45;const x=b[0]+Math.cos(a)*d,z=b[2]+Math.sin(a)*d;K.chunk([x,groundH(x,z)+.08,z],.42+R()*.2,.75,RKmul('#8c735a',.8+R()*.4));}
    for(const q of[-1,1]){const e=P(t,0,q*2.3);K.tube([[e[0],groundH(e[0],e[2])-.8,e[2]],P(t,-h/2+.5,q*.12)],.085,7,1,iron);}}
  // 板：幅のちがうくず鉄の板を重ねる
  let y=-h/2;const m=Math.max(3,Math.round(h/1.15));for(let i=0;i<m;i++){const hh=h/m,e=.12+R()*.5,k=RKmul(RKmix(C[0],C[1],R()),.9+R()*.2);K.box(P((R()-.5)*.3,y+hh/2,0),T,UP,N,w/2+e*.5-.1,hh/2-.025,.09,k);y+=hh;}
  // 縁の管・横の骨・留めのボルト
  for(const s of[-1,1]){K.bar(P(-w/2-.1,s*h/2,0),P(w/2+.1,s*h/2,0),.26,.16,iron);K.bar(P(s*(w/2+.02),-h/2,0),P(s*(w/2+.02),h/2,0),.26,.16,iron);}
  for(const q of[-1,1])for(let i=0;i<=6;i++)for(const s of[-1,1])K.box(P(-w/2+.35+i*(w-.7)/6,s*(h/2-.28),q*.12),T,UP,N,.075,.075,.05,'#a08a74');
  // 差し色の帯、さびのたれ
  for(const q of[-1,1]){K.box(P(0,-h/2+.52,q*.105),T,UP,N,w/2-.4,.07,.012,C[2]);for(let i=0;i<6;i++){const l=.3+R()*.9;K.box(P(-w/2+.6+R()*(w-1.2),h/2-.35-l/2,q*.1),T,UP,N,.03+R()*.05,l/2,.006,RKmul('#7a4a30',.7+R()*.3));}}
  // 上の灯り：曲がった腕と笠
  const EM=[];for(const q of[-1,1]){K.tube([P(0,h/2,q*.05),P(0,h/2+.75,q*.35),P(0,h/2+.8,q*1.15)],.05,6,5,iron);const l=P(0,h/2+.62,q*1.2);K.box(l,T,UP,N,.5,.07,.26,'#3c3632');const A=K.L;K.L=EM;K.box([l[0],l[1]-.13,l[2]],T,UP,N,.36,.07,.17,'#ffd9a0');K.L=A;}
  // 上の小さな旗
  {const p=P(w/2+.3,h/2+.4,0),q=P(w/2+.3,h/2+2.5,0);K.tube([p,q],.045,6,1,iron);for(const s of[0,1])K.box(P(w/2+.92,h/2+2.05-s*.0,0),T,UP,N,.6,.34,.015,C[2]);}
  // 文字。q＝1が表（街の外の側から読む面）
  const TX=[],txt=(q,rows)=>sgText(w,h,rows,(b,col)=>{const r=q>0?-1:1,e=q*.17,v=[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(a=>P(a[0]*r,a[1],e));TX.push(polyFace(v,RKa(col),P(0,0,-q*5)));});
  const cr='#f4e8cc',ye='#ffd27a';
  txt(1,o.fork?[[c.name,1.5,.45,cr],['この先 '+sgDist(o.in),.8,-.82,ye]]:[[c.name,1.75,h/2-1.45,cr],[c.desc.length<9?c.desc+'　この先 '+sgDist(o.in):'この先 '+sgDist(o.in),.8,-h/2+1.15,ye]]);
  {const rw=[];for(let i=0;i<n;i++){const yy=n===1?.2:h/2-.95-i*((h-1.5)/n),q=o.D[i];rw.push(['↑'+MAP.cities[q.to].name,1.02,yy,cr,'left'],[sgDist(q.d),.82,yy,ye,'right']);}txt(-1,rw.map((r,i)=>i%2?r:[r[0],n===1?1.2:r[1],r[2],r[3],r[4]]));}
  for(const j of K.jobs)j();return[partOf(K.F),partOf(TX,{em:1}),partOf(EM,{em:1,glow:.5})];}
// ---- 崖の札 ----
const CLP={M:new Map(),q:[],k:'',mesh:null};
// 道の区間（約150mごと）を1つ見て、近くに落ちる崖があれば、ふちの手前に札を立てる
function clFind(S){const[x0,z0,x1,z1]=S,h=Math.atan2(z1-z0,x1-x0),out=[],gy=groundH(x0,z0);for(const s of[1,-1]){let pg=gy;for(let d=24;d<=330;d+=14){const x=x0-Math.sin(h)*d*s,z=z0+Math.cos(h)*d*s,g=groundH(x,z);if(pg-g>9){/* ふちを細かく探す */let e=d-14;while(e<d&&Math.abs(groundH(x0-Math.sin(h)*(e+3)*s,z0+Math.cos(h)*(e+3)*s)-groundH(x0-Math.sin(h)*e*s,z0+Math.cos(h)*e*s))<1.5)e+=2;e-=7;const px=x0-Math.sin(h)*e*s,pz=z0+Math.cos(h)*e*s;if(e>16&&roadDist(px,pz)>13&&trailDist(px,pz)>9&&pg-groundH(x0-Math.sin(h)*(d+30)*s,z0+Math.cos(h)*(d+30)*s)>18&&sgFree(px,pz))out.push({x:px,z:pz,y:groundH(px,pz),a:Math.atan2(z0-pz,x0-px)});break;}if(Math.abs(g-pg)>14)break;pg=g;}}return out;}
function clPost(){const K=rkKit(77),T=(K.sync=true,[0,0,1]),X0=[0,0,1],N=[1,0,0],UP=[0,1,0],yl='#f0b420',bk='#1d1a18';for(const s of[-1,1])K.tube([[0,-3,s*2.1],[0,4.5,s*2.1]],.1,8,1,'#6b4636');K.box([0,3.3,0],T,UP,N,1.95,1.15,.06,yl);
  for(const q of[-1,1]){const e=q*.075;const F=(v,c)=>K.face(v.map(p=>[e,p[1]+3.3,p[0]]),c,[-q,3.3,0]);
    // 上と下に黒と黄の縞
    for(const y of[-1.05,.75])for(let i=0;i<7;i++){const a=-1.9+i*.55;F([[a,y],[a+.27,y],[a+.5,y+.3],[a+.23,y+.3]],bk);}}
  const TX=[];for(const q of[-1,1])sgText(3.4,1.6,[['⚠',1.35,.02,'#1a1613','left'],['崖',1.5,0,'#1a1613','right']],(b,col)=>{const r=q>0?-1:1;TX.push(polyFace([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(a=>[q*.08,a[1]+3.3,a[0]*r]),RKa(col),[-q*5,3.3,0]));},44,.012);
  K.box([0,4.62,0],T,UP,N,2.3,.06,.07,'#4a4440');for(const j of K.jobs)j();return[partOf(K.F),partOf(TX)];}
function clNear(){const k=Math.floor(VEH.x/150)+','+Math.floor(VEH.z/150);if(k!==CLP.k){CLP.k=k;CLP.q=[];const R=1100,add=(S,id)=>{if(!CLP.M.has(id)&&Math.hypot(S[0]-VEH.x,S[1]-VEH.z)<R)CLP.q.push([S,id]);};MAP.roads.forEach((r,i)=>{for(let q=2;q<r.length;q+=6)add(r[q],i+'r'+q);});TRL.forEach((r,i)=>{for(let q=2;q<r.length;q+=4)add(r[q],i+'t'+q);});if(CLP.M.size>4000){for(const[i,v]of CLP.M)if(!v.length)CLP.M.delete(i);}}
  for(let n=LAND.first?20:1;n>0&&CLP.q.length;n--){const[S,id]=CLP.q.shift();const A=clFind(S).filter(p=>{for(const v of CLP.M.values())for(const o of v)if(Math.hypot(o.x-p.x,o.z-p.z)<240)return false;return true;});CLP.M.set(id,A);if(A.length)LAND.dirty=1;}}
// ---- 描く ----
function signsNear(r){return sgList().filter(o=>Math.hypot(o.x-VEH.x,o.z-VEH.z)<r);}
function signsDraw(WM){if(!TN.sgnOn)return;let bud=1;for(const o of sgList()){const d=Math.hypot(o.x-VEH.x,o.z-VEH.z);if(d>1600){if(o.m){freeMesh(o.m);o.m=null;}continue;}if(d<1300&&!o.m&&bud){bud=0;o.m=fillMesh(mkMesh(),sgBuild(o),{});LAND.dirty=1;}if(o.m&&d<1300)drawMesh(o.m,WM);}
  clNear();if(!CLP.mesh)CLP.mesh=fillMesh(mkMesh(),clPost(),{});for(const v of CLP.M.values())for(const p of v)if(Math.hypot(p.x-VEH.x,p.z-VEH.z)<700){if(!p.X)p.X=M4.mul(M4.tr(p.x,p.y,p.z),M4.ry(-p.a));drawMesh(CLP.mesh,M4.mul(WM,p.X));}}
function signsCast(dr,R){if(!TN.sgnOn||!SGN.L)return;for(const o of SGN.L)if(o.m&&Math.hypot(o.x-VEH.x,o.z-VEH.z)<R)dr(o.m);if(CLP.mesh)for(const v of CLP.M.values())for(const p of v)if(p.X&&Math.hypot(p.x-VEH.x,p.z-VEH.z)<Math.min(R,600))dr(CLP.mesh,p.X);}
// 標識の柱には当たる
function signHit(x,z,hx,hz,h){if(!TN.sgnOn)return false;const c=Math.cos(h),s=Math.sin(h);for(const o of sgList()){if(Math.abs(o.x-x)>40||Math.abs(o.z-z)>40)continue;for(const q of[-1,1]){const px=o.x-Math.sin(o.a)*5.1*q-x,pz=o.z+Math.cos(o.a)*5.1*q-z,lx=c*px+s*pz,lz=-s*px+c*pz;if(Math.abs(lx)<hx+.35&&Math.abs(lz)<hz+.35)return true;}}return false;}

/* ---------- 進む先の警告 ---------- */
const WRN={st:null,w:null,miss:0,h0:null,k:0,t:0,html:''};
// 道（わだち）にそって進む向きに直す
function wrRoad(p){const vr=valRoadTo(p.x,p.z,p.h);if(vr!==null){if(!vr)return false;p.h+=vr.df;p.x+=(vr.x-p.x)*.35;p.z+=(vr.z-p.z)*.35;return true;}/* ヴァラの城壁の中は、街道の線ではなく、本当に走れる道にそう */const on=(d,w)=>d<w;let d=roadDist(p.x,p.z),kd='r';if(d>(RDK?13:10)){d=trailDist(p.x,p.z);kd='t';if(d>9)return false;}
  const f=kd==='r'?roadDist:trailDist,sd=()=>kd==='r'?RDS:TRS1,g=(x,z)=>{const q=f(x,z);return q*sd();},e=1.5,c0=g(p.x,p.z),gx=(g(p.x+e,p.z)-c0)/e,gz=(g(p.x,p.z+e)-c0)/e,l=Math.hypot(gx,gz);if(l<.6||l>1.5)return false;let a=Math.atan2(-gx,gz);if(Math.cos(a-p.h)<0)a+=Math.PI;const df=Math.atan2(Math.sin(a-p.h),Math.cos(a-p.h));if(Math.abs(df)>.62)return false;
  p.h+=df;p.x-=gx/l*c0*.35;p.z-=gz/l*c0*.35;return true;}
// 1か所を調べる。ふさがっていれば [名前, 小さい物か]
function wrAt(x,z,h,px,pz){if(valAtHole(px,pz)||spcAt(px,pz))return['',0];/* 街に入れる穴の中は行き先なので、警告しない */const r=hitRock(x,z,h);if(r){if(/「入る」|の門（/.test(r))return['',0];const n=r.split('（')[0];return[n==='山稜の急な斜面'?'山の急な斜面':n,/^(岩|残骸|残骸や岩|標識)$/.test(r)?1:0];}
  const g0=groundH(px,pz),g1=groundH(x,z),l=Math.hypot(x-px,z-pz)||1,dr=Math.atan((g1-g0)/l)*57.3,lm=mobLimits();
  // 崖かどうかは、その先の約45mの高さの差で決める（細かい段ごとに名前が変わらないように）
  const ry=()=>{let a=1e9,b=-1e9;for(let q=0;q<=45;q+=9){const g=groundH(x+Math.cos(h)*q,z+Math.sin(h)*q)-g0;a=Math.min(a,g);b=Math.max(b,g);}return bowlCliff(x,z,0)?(-a>b?-1:1):-a>22&&-a>b?-1:b>24?1:0;};
  if(dr<-Math.min(lm.slope+12,42))return[ry()<0||g0-g1>14?'崖（落ちます）':'急な下り坂',0];
  const h0=VEH.h;VEH.h=h;let b;try{b=mobBlock(x,z,FRONT);}finally{VEH.h=h0;}if(!b||b.k==='over')return null;const c=ry();return c?[c<0?'崖（落ちます）':'崖',0]:b.k==='slope'?['急な坂',0]:['大きな段差',1];}
// 動く向き：1＝前、-1＝後ろ、2＝右へ横歩き、-2＝左へ横歩き
const wrDir=d=>VEH.h+(d===1||d===-1?d*FRONT>0?0:Math.PI:Math.PI/2*Math.sign(d)*FRONT);
function wrStart(dir,v){const hd=wrDir(dir),R=clamp(v*Math.max(TN.wrnT,2.4*(timeScale||1)),55,900);return{ph:0,x:VEH.x,z:VEH.z,h:hd,k:Math.abs(dir)<2&&Math.abs(WRN.k)>.0012?WRN.k*dir:0,turn:0,s:0,R,dir,v,x0:VEH.x,z0:VEH.z,on:0,hl:Math.abs(dir)>1?W/2:Math.max(L,W)/2};}
function wrStep(S){if(S.ph===0){const px=S.x,pz=S.z,q=clamp(7+(S.s-60)/14,7,S.on?9:18);/* 近くは細かく、遠くは粗く（時間を速めても手前の崖をとばさない） */S.x+=Math.cos(S.h)*q;S.z+=Math.sin(S.h)*q;S.s+=q;const rd=wrRoad(S);if(rd){S.on=1;S.k=0;}else if(S.k&&Math.abs(S.turn)<1.5){S.h+=S.k*q;S.turn+=S.k*q;}
    const b=wrAt(S.x,S.z,S.h,px,pz);if(b){const d=Math.max(0,S.s-S.hl);if(!b[0]||b[1]&&d>S.v*2.6+12)return b[0]?(S.s>=S.R?{w:null}:null):{w:null};if(S.on&&d>S.v*3.2+20)return S.s>=S.R?{w:null}:null;S.hit={n:b[0],d,small:b[1]};S.ph=1;S.pi=0;S.ok=[];/* 前にあいていた側から先に調べる */S.A=[.38,-.38,.75,-.75,1.15,-1.15,1.57,-1.57];if(WRN.w&&WRN.w.side)S.A.sort((a,b)=>(a*WRN.w.side<0)-(b*WRN.w.side<0)||Math.abs(a)-Math.abs(b));return null;}return S.s>=S.R?{w:null}:null;}
  // あいている側：今の所から、向きを変えて同じくらい先まで行けるか
  const A=S.A;if(!S.p){if(S.pi>=A.length||S.ok.length)return{w:S.hit,side:S.ok[0]};S.p={h:wrDir(S.dir)+A[S.pi],x:VEH.x,z:VEH.z,s:0};S.p.sd=A[S.pi];}
  const p=S.p,q=Math.max(9,(S.hit.d+50)/12),px=p.x,pz=p.z;p.x+=Math.cos(p.h)*q;p.z+=Math.sin(p.h)*q;p.s+=q;const b=wrAt(p.x,p.z,p.h,px,pz);if(b){S.p=null;S.pi++;}else if(p.s>S.hit.d+50){S.ok.push(p.sd);S.p=null;}return null;}
function warnTick(){if(!TN.wrnOn||TC.on||(typeof landTC==='function'&&landTC())||VEH.tip){WRN.html='';WRN.st=WRN.w=null;return;}
  const[t,s]=driveInput(),vs=VEH.vs||0,sw=Math.abs(vs)>Math.abs(VEH.v),v=sw?Math.abs(vs):Math.abs(VEH.v);// 曲がり具合（進んだ長さあたりの向きの変わり）
  if(WRN.h0!=null){const ds=Math.hypot(VEH.x-WRN.px,VEH.z-WRN.pz),dh=Math.atan2(Math.sin(VEH.h-WRN.h0),Math.cos(VEH.h-WRN.h0));if(ds>.05)WRN.k+=((s?clamp(dh/ds,-.03,.03):0)-WRN.k)*.15;}WRN.h0=VEH.h;WRN.px=VEH.x;WRN.pz=VEH.z;
  if(v<(sw?.15:.6)&&!t){WRN.st=null;if(WRN.w&&performance.now()-WRN.t>1800)WRN.w=null;wrHtml();return;}
  const dir=sw?Math.sign(vs)*2:v>.6?Math.sign(VEH.v):Math.sign(t);if(WRN.st&&WRN.st.dir!==dir)WRN.st=null;const t0=performance.now();
  for(let i=0;i<8;i++){if(!WRN.st)WRN.st=wrStart(dir,Math.max(v,4));const r=wrStep(WRN.st);if(r){const S=WRN.st;WRN.st=null;if(r.w){const gone=Math.hypot(VEH.x-S.x0,VEH.z-S.z0);const o=WRN.w,d=r.w.d-gone,od=o?o.d-Math.hypot(VEH.x-o.x,VEH.z-o.z):1e9,same=o&&Math.abs(od-d)<60;WRN.w={n:same&&/^(崖|急な|大きな)/.test(o.n)&&/^(急な|大きな)/.test(r.w.n)?o.n:r.w.n,d,side:r.side==null&&same&&o.side&&t0-(o.st||0)<2500?o.side:r.side,st:r.side==null&&same?o.st:t0,x:VEH.x,z:VEH.z,v:S.v,back:dir===-1,sw};WRN.miss=0;WRN.t=t0;}else if(++WRN.miss>2)WRN.w=null;break;}if(performance.now()-t0>1.6)break;}
  wrHtml();}
function wrHtml(){const w=WRN.w;if(!w){WRN.html='';return;}const d=Math.max(0,w.d-Math.hypot(VEH.x-w.x,VEH.z-w.z)),red=d<Math.max(45,w.v*2.4);
  // 右・左は、画面で見た向き（後ろへ下がっているときは出さない）
  const sd=w.sw?'横へ動く先です。止まってください':w.back?'後ろを見て止まってください':w.side==null?'この先は通れません。引き返してください':`${w.side>0?'右':'左'}があいています`;
  WRN.html=`<div class="hc wr${red?' red':''}"><b>⚠ ${w.sw?'横に':w.back?'後ろに':'この先'} ${w.n}</b>　約${d<15?'10':Math.round(d/10)*10}m<br><span>${sd}</span></div>`;}
