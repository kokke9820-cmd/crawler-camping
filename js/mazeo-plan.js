/* ================= 迷路の街の外壁と耕地の配置の表（2026-12-29） =================
   作者の指示「赤点の周囲の高地に移ります」「今の門の外側に、いびつな楕円形の外壁を作ります。外壁は高地の崖に沿って下まで伸ばします」「外壁の中は今より低く大きい住宅をまばらに、広い耕地を作って、街道から外壁の門、今の門までを自然につなげて脇道を整備して」。
   座標は、今の街（js/maze-plan.js）と同じ [p,q]。真ん中 0,0 が街の真ん中、門は q のマイナスの側（西南西）、p のプラスは南。
   外壁の線・地面の高さ・道・家・畑・当たりは、全部この表から作る（別々に決めると、壁と崖、道と門がずれる） */
const MZX=46330,MZZ=25230,MZA=-1.8152;/* 街の真ん中と、門の向き（門から奥へは東北東） */
/* 外壁の表の真ん中 O は、街の真ん中から門の側へ430m。外壁・畑の形は O を 0,0 とする座標（街の座標の q に430を足した物）で作る */
const MZOC=[MZX+Math.sin(MZA)*430,MZZ-Math.cos(MZA)*430];
const MZO={O:[0,-430],GQ:-1330,H:null,N:null,TOP:640,LOW:624,TH:12,WH:30,GW:12,GH:23,
  // 外壁の線（外の面）。北は高地の崖のふち、南は小さな岩山の肩をたどる
  L:[[0,-1330],[225,-1268],[430,-1090],[562,-860],[622,-620],[604,-400],[530,-160],[472,50],[436,225],[262,402],[0,474],[-268,402],[-436,214],[-474,0],[-452,-160],[-428,-400],[-420,-650],[-398,-900],[-322,-1125],[-178,-1290]]};
const mzoRT=(()=>{const P=MZO.L,n=P.length,Q=[];for(let k=0;k<n;k++){const a=P[(k+n-1)%n],b=P[k],c=P[(k+1)%n],d=P[(k+2)%n];for(let s=0;s<40;s++){const t=s/40;Q.push([0,1].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t)));}}
  const N=1440,T=new Float32Array(N),A=Q.map(q=>[Math.atan2(q[1]-MZO.O[1],q[0]-MZO.O[0]),Math.hypot(q[0]-MZO.O[0],q[1]-MZO.O[1])]).sort((x,y)=>x[0]-y[0]);let j=0;for(let i=0;i<N;i++){const a=-Math.PI+(i+.5)/N*6.28318531;while(j<A.length&&A[j][0]<a)j++;const u=A[(j+A.length-1)%A.length],v=A[j%A.length];let da=v[0]-u[0],dx=a-u[0];if(da<=0)da+=6.28318531;if(dx<0)dx+=6.28318531;T[i]=u[1]+(v[1]-u[1])*Math.min(1,dx/da);}return T;})();
// 外壁までの長さ（外の面。MZO.O からの角 a）
const mzoRE=a=>{let u=(a+Math.PI)/6.28318531*1440-.5;u=((u%1440)+1440)%1440;const i=Math.floor(u),t=u-i;return mzoRT[i]*(1-t)+mzoRT[(i+1)%1440]*t;};
const mzoE=(p,q)=>{const x=p-MZO.O[0],y=q-MZO.O[1];return Math.hypot(x,y)-mzoRE(Math.atan2(y,x));};/* 外の面からの遠さ（中はマイナス） */
const mzoAt=(a,d)=>{const r=mzoRE(a)+(d||0);return[MZO.O[0]+Math.cos(a)*r,MZO.O[1]+Math.sin(a)*r];};
/* 道：[幅, 点, 大通りか, 輪か]。大通り＝外壁の門から今の門まで。輪の道＝外壁の内側を一周。ほかは畑の間の脇道（どの道も、相手の道まで届いて終わる） */
MZO.RD=(()=>{const ring=Array.from({length:180},(_,i)=>mzoAt(i/180*6.28318531,-40-12*Math.max(0,Math.cos(i/180*6.28318531+Math.PI/2)))),arc=[];for(let i=0;i<=24;i++){const a=-Math.PI*(1.06-i/24*1.12),r=455+10*Math.sin(i*1.3);arc.push([Math.cos(a)*r,Math.sin(a)*r]);}
  const x=(q,w,s)=>{const L=[];/* 横の脇道：輪の道から輪の道まで */for(let p=-640;p<=640;p+=8){const y=q+w*Math.sin(p/150+s)+w*.4*Math.sin(p/61+s*2);if(mzoE(p,y)<-30)L.push([p,y]);}return L;},
   v=(p,q0,q1,w,s)=>{const L=[];for(let q=q0;q<=q1;q+=8){const y=p+w*Math.sin(q/170+s)+w*.4*Math.sin(q/67+s);if(mzoE(y,q)<-30&&Math.hypot(y,q)>448)L.push([y,q]);}return L;};
  return[[10,[[0,-1328],[4,-1270],[30,-1170],[52,-1060],[42,-930],[4,-800],[-26,-690],[-24,-590],[-4,-500],[0,-452],[0,-404]],1],[6,ring,0,1],[5,arc,0],
    [5,x(-580,14,.4),0],[5,x(-742,16,1.7),0],[5,x(-905,15,3.1),0],[5,x(-1068,12,4.4),0],[5,v(-222,-1230,-380,12,.3),0],[5,v(232,-1240,-380,14,2),0],[5,v(434,-1060,-140,12,4),0]];})();
/* 門の前のつづら折り：外の地面（高さ約580）から門（624）まで44mを、まっすぐ上ると高い土手になるので、折り返し2回で上る（勾配は約4°） */
MZO.ZZ=(()=>{const K=[[0,-1328],[0,-1352],[12,-1376],[44,-1390],[80,-1393],[114,-1395],[134,-1403],[142,-1419],[134,-1435],[114,-1443],[60,-1444],[0,-1444],[-60,-1445],[-114,-1446],[-134,-1454],[-142,-1470],[-134,-1486],[-114,-1494],[-70,-1496],[-26,-1499],[14,-1510],[52,-1528]],L=[];for(let k=0;k+1<K.length;k++){const a=K[Math.max(0,k-1)],b=K[k],c=K[k+1],d=K[Math.min(K.length-1,k+2)],m=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/6));for(let s=0;s<m;s++){const t=s/m;L.push([0,1].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t)));}}L.push(K[K.length-1].slice());let D=0;L.forEach((p,i)=>{if(i)D+=Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]);p[2]=D;});return{L,len:D};})();
/* 街道からつづら折りの下まで（世界の座標） */
MZO.AP=[[44040,26050],[44085,26022],[44160,25972],[44245,25890],[44330,25832],[44430,25822],[44530,25792],[44640,25742],[44750,25692],[44830,25662],[44860,25650]];
// 表を、O を真ん中にした座標へそろえる
{const S=P=>P.map(p=>{const q=p.slice();q[1]+=430;return q;});MZO.L=S(MZO.L);MZO.ZZ.L=S(MZO.ZZ.L);for(const r of MZO.RD)r[1]=S(r[1]);MZO.O=[0,0];MZO.C=[0,430];MZO.GQ+=430;}
const mzoW=(p,q)=>{const c=Math.cos(MZA),s=Math.sin(MZA);return[MZOC[0]-c*p-s*q,MZOC[1]-s*p+c*q];},mzoL=(x,z)=>{const c=Math.cos(MZA),s=Math.sin(MZA),u=x-MZOC[0],v=z-MZOC[1];return[-c*u-s*v,-s*u+c*v];};
/* ---- 地面 ----
   外壁の中は、今の街（640）から外壁の門（624）へゆるく下る台地。外は、もとの地面までの崖。壁の面（mzoFace）は、この崖より必ず外に来る */
const mzoLv=(p,q)=>MZO.LOW+(MZO.TOP-MZO.LOW)*smooth01((q+850)/830),mzoCW=D=>Math.abs(D)*.62+8;/* 崖の横の幅 */
const mzoZs=s=>MZO.LOW+(577.5-MZO.LOW)*clamp((s-26)/(MZO.ZZ.len-30),0,1);/* つづら折りの高さ */
function mzoGround(x,z,h){const dx=x-MZOC[0],dz=z-MZOC[1];if(dx<-1300||dx>1150||dz<-1150||dz>1150)return h;const[p,q]=mzoL(x,z),r=Math.hypot(p,q);if(r>1290)return h;const e=mzoE(p,q),L=mzoLv(p,q);let y=h;
  if(e<=-2)y=L+(e<-30?1.3*fbm(p/90,q/90,8821,2)*smooth01((-30-e)/40)*smooth01((Math.hypot(p,q-430)-440)/60)*smooth01((Math.abs(p-30)-14)/40):0);
  else if(e<170){const D=h-L,w=mzoCW(D);y=D<0?L+D*clamp((e+2)/w,0,1):L+D*smooth01((e-3)/(w+24));}
  // つづら折り
  if(q<-840&&p>-330&&p<330){const Z=MZO.ZZ.L;let a=0,b=0,m=1e9;for(let i=0;i+1<Z.length;i++){const u=Z[i],v=Z[i+1],X=v[0]-u[0],Y=v[1]-u[1],t=clamp(((p-u[0])*X+(q-u[1])*Y)/(X*X+Y*Y),0,1),d=Math.hypot(p-u[0]-X*t,q-u[1]-Y*t),w=1/Math.pow(Math.max(.25,d-7.5),3);if(d<m)m=d;a+=w*mzoZs(u[2]+(v[2]-u[2])*t);b+=w;}
    const bx=Math.hypot(Math.max(0,Math.abs(p)-132),Math.max(0,-1066-q)),d=Math.min(m-9,bx),R=a/b;if(e>-14){const k=1-smooth01(d/Math.max(12,Math.abs(R-y)*1.7));y+=(R-y)*k*smooth01((e+14)/12);}}
  return y;}
// 道のならし（roadGrade）を効かせない所
const mzoNear=(x,z)=>{const dx=x-MZOC[0],dz=z-MZOC[1];if(dx<-1300||dx>1150||dz<-1150||dz>1150)return false;const[p,q]=mzoL(x,z);return mzoE(p,q)<60||q<-840&&q>-1085&&Math.abs(p)<170;};
/* ---- 道の網 ---- */
const MZON={pal:{a:'#a8977a',b:'#bca985',walk:'#b4a283',curb:'#cbb994',rise:'#8f7f63',skirt:'#877759',plain:1},W:p=>picW(MZO.H,p[0],p[1])};
MZON.src=add=>{const R=MZO.RD,Z=mzCr(MZO.AP.map(([x,z],i)=>mzoL(i?x:x+6,i?z:z-5)).slice(0,-1).concat([[MZO.ZZ.L[MZO.ZZ.L.length-1][0],MZO.ZZ.L[MZO.ZZ.L.length-1][1]]]),0,6).slice(0,-1).concat(MZO.ZZ.L.map(p=>[p[0],p[1]]).reverse());/* 街道から門まで、ひと続きの舗装 */add(10,Z.concat(mzCr(R[0][1]).slice(1)),{main:1,rad:1,ramp:2});add(R[1][0],mzCr(R[1][1],1,5),{main:1});for(const r of R.slice(2))add(r[0],mzCr(r[1]),{main:r[0]>5?1:0});};
const mzoNet=()=>lhUse(MZON,lhNet);
/* ---- くみ上げの設備と水路（2026-12-29。形は js/mazeo-well.js） ----
   M 塔の真ん中／A くみ上げ機 [p,q,向き,大きさ,かたむき]／K 水の塔 [p,q,半径,高さ]／P 今の城壁へ入る管 [p,q,高さ]／W 畑の井戸 [p,q,向き,番号]（mzoCanals が水路のそばに置く） */
MZO.PW={M:[78,-82],A:[[50,-116,2.5,1.15,.1],[118,-112,.5,1.15,-.1]],K:[[128,-66,7,25],[146,-90,8.4,30],[38,-52,5.8,20]],P:[[88,-57,-2],[92,-50,4],[95,-44,9],[98,-36,11],[100,-20,12],[103,-4,13],[105,12,14],[107,30,14],[108,44,14]],W:[]};
// 水路の線：塔から門のほうへ下る幹と、区画の真ん中を横に走る枝。道に当たる所は切って、下をくぐらせる
MZO.CL=[[[80,-108],[92,-122],[126,-170],[134,-232],[130,-393],[136,-556],[130,-718],[136,-776]],...[-232,-393,-556,-718].map(q=>[[-420,q-4],[-200,q+4],[-60,q-3],[60,q+3],[130,q],[330,q-5],[600,q+3]]),
  [[51,-84],[20,-92],[-60,-90],[-200,-80],[-300,-74],[-420,-60]],[[156,-78],[200,-78],[330,-66],[440,-60],[600,-52]],[[330,-66],[338,20],[352,110],[384,220]],[[-330,-71],[-338,-10],[-346,60]]];
MZO.CX=[[134,-232],[130,-393],[136,-556],[130,-718],[330,-66],[-330,-71]];/* 分かれ目の桝 */
function mzoCanals(R){const C=[],G=[],J=MZO.CJ=MZO.CX.filter(([p,q])=>mzoM(p,q)===0),W=MZO.PW.W=[];MZO.CL.forEach((L0,li)=>{const L=picStep(mzCr(L0,0,6),6);let c=[];const end=()=>{if(c.length>3){/* 桝や塔の池のそばの端は、そのふちまでのばしてつなぐ */c.e=[0,0];for(const k of[0,1]){const o=k?c[c.length-1]:c[0];for(const[x,y,r]of[[...MZO.PW.M,26.4],...J.map(j=>[...j,3.4])]){const d=Math.hypot(o[0]-x,o[1]-y);if(d<r+.3||d>r+9)continue;const n=[x+(o[0]-x)/d*r,y+(o[1]-y)/d*r];k?c.push(n):c.unshift(n);c.e[k]=1;}}C.push(c);}c=[];};for(const[x,y]of L){const p=x+(li>0&&li<5?0:0),q=y+(li>0&&li<5?2.2*Math.sin(x/47+li*2)*Math.min(1,Math.abs(x-130)/40):0);const bad=mzoM(p,q)>0||mzoE(p,q)>-62||Math.hypot(p,q-430)<462||J.some(j=>Math.hypot(j[0]-p,j[1]-q)<3.4)||Math.hypot(p-78,q+82)<26;if(bad)end();else c.push([p,q]);}end();});MZO.CN=C;
  // 井戸：枝の水路のわき
  let i=0;for(const[p,q]of[[320,-232],[-310,-232],[-120,-393],[350,-393],[330,-556],[-320,-556],[-110,-718],[330,-718],[-250,-76],[470,-58],[352,110]]){let b=null,m=1e9;for(const c of C)for(let k=2;k+2<c.length;k++){const d=Math.hypot(c[k][0]-p,c[k][1]-q);if(d<m){m=d;b=[c[k],c[k+1]];}}if(m>45)continue;const l=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])||1,s=i%2?1:-1,x=-(b[1][1]-b[0][1])/l*s,y=(b[1][0]-b[0][0])/l*s;W.push([b[0][0]+x*9.4,b[0][1]+y*9.4,Math.atan2(-y,-x),i++]);}
  for(const c of C)for(let k=1;k+1<c.length;k++){const x=c[k+1][0]-c[k][0],y=c[k+1][1]-c[k][1],l=Math.hypot(x,y)||1;for(const s of[-1,1]){const z=R();if(z>.42)continue;const d=2.7+R()*.9;G.push([c[k][0]-y/l*s*d+x*R(),c[k][1]+x/l*s*d+y*R(),z<.022?2:z<.3?4:6,z<.022?.8+R()*.3:.55+R()*.6,R()]);}}MZO.CG=G.filter(([p,q])=>!W.some(w=>Math.hypot(w[0]-p,w[1]-q)<10));}
/* ---- 家・畑・当たり ---- */
/* 4mのますの下敷き：1＝道（と縁）・2＝家・3＝今の街と壁のきわ。畑の番号は MZO.FM */
const MZOM={S:3,N:620,A:null};
const mzoM=(p,q)=>{const i=Math.floor(p/MZOM.S)+310,j=Math.floor(q/MZOM.S)+310;return i<0||j<0||i>=620||j>=620?3:MZOM.A[j*620+i];};
function mzoPlan(H,R){MZO.H=H;MZON.NET=MZON.NM=MZON.NE=null;const net=mzoNet(),M=lhUse(MZON,lhMesh),B=H.B,S=MZOM.S,A=MZOM.A=new Uint8Array(620*620),rr=(a,b)=>a+(b-a)*R();
  const dot=(p,q,r,v)=>{const n=Math.ceil(r/S);const a=Math.floor(p/S)+310,b=Math.floor(q/S)+310;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const x=(a+i-309.5)*S,y=(b+j-309.5)*S,k=(b+j)*620+a+i;if(a+i>=0&&b+j>=0&&a+i<620&&b+j<620&&!A[k]&&Math.hypot(x-p,y-q)<r+S*.5)A[k]=v;}};
  for(const s of net)for(let i=0;i+1<s.p.length;i++){const a=s.p[i],b=s.p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<n;k++)dot(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,s.w/2+2,1);}for(const j of M.J)for(const l of j.L)for(const p of l.O)dot(p[0],p[1],1.5,1);
  for(let j=0;j<620;j++)for(let i=0;i<620;i++){const p=(i-309.5)*S,q=(j-309.5)*S;if(!A[j*620+i]&&(mzoE(p,q)>-31||Math.hypot(p,q-430)<430))A[j*620+i]=3;}
  const rect=(b,m,fn)=>{const c=Math.cos(b[2]),s=Math.sin(b[2]),d=b[3]/2+m,w=b[4]/2+m,n=Math.ceil(d*2/2.4),k=Math.ceil(w*2/2.4);for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const x=-d+2*d*i/n,y=-w+2*w*j/k;if(fn(b[0]+c*x-s*y,b[1]+s*x+c*y))return true;}return false;},hit=(b,m)=>rect(b,m,(p,q)=>mzoM(p,q)>0),stamp=(b,m,v)=>rect(b,m,(p,q)=>{dot(p,q,.1,v);return false;});
  // くみ上げの設備と水路の場所を、家と畑より先に取る
  mzoCanals(R);{const W=MZO.PW;for(const c of MZO.CN)for(const p of c)dot(p[0],p[1],2.4,4);for(const j of MZO.CJ)dot(j[0],j[1],5.5,4);dot(...W.M,40,4);for(const a of W.A)dot(a[0],a[1],12,4);for(const k of W.K)dot(k[0],k[1],k[2]*1.5+3,4);for(const w of W.W)dot(w[0],w[1],10,4);for(const p of W.P)dot(p[0],p[1],4,4);
    picCol(H,...W.M,31);for(const a of W.A)picCol(H,a[0],a[1],8);for(const k of W.K)picCol(H,k[0],k[1],k[2]*1.3);for(const w of W.W)picCol(H,w[0],w[1],5);}
  // 家：道に正面を向けて、まばらに。1軒ごとに前と横に庭をとる
  H.YD=[];const LO=[];for(const s of [...M.S].sort((a,b)=>b.w-a.w)){const P=s.p;let D=0;const nx=()=>R()<.3?rr(26,40):rr(s.w>8?70:90,s.w>8?150:230);for(const sd of[-1,1]){let d=rr(16,60);D=0;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(D+l>d){const t=(d-D)/l,n=s.n[i],w=rr(14.5,21),dp=rr(11,14.5),g=s.w/2+s.sw+rr(3,7)+dp/2,x=a[0]+(b[0]-a[0])*t+n[0]*sd*g,y=a[1]+(b[1]-a[1])*t+n[1]*sd*g,h=[x,y,Math.atan2(-n[1]*sd,-n[0]*sd),dp,w];if(a[1]+(b[1]-a[1])*t<-895||hit(h,1.2)||mzoE(x,y)>-44||LO.some(o=>Math.hypot(o[0]-x,o[1]-y)<25)){d+=7;continue;}h.push(1,R(),'mzf');B.push(h);LO.push(h);d+=nx();}D+=l;}}}
  for(const h of B)stamp(h,2.6,2);
  // 庭：家の横と裏の、木・かめ・荷・物干し
  for(const h of B){const c=Math.cos(h[2]),s=Math.sin(h[2]);for(let k=0,n=4+Math.floor(R()*4);k<n;k++){const e=R(),x=e<.4?h[3]/2+rr(2,4):e<.7?rr(-.4,.4)*h[3]:-h[3]/2-rr(2,4.6),y=e<.4||e>=.7?rr(-.55,.55)*h[4]:(R()<.5?-1:1)*(h[4]/2+rr(2,4.6)),p=h[0]+c*x-s*y,q=h[1]+s*x+c*y;if([[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].some(o=>mzoM(p+o[0],q+o[1])===1)||B.some(b=>ftCir(b,p,q,1.3))||H.YD.some(o=>Math.hypot(o[0]-p,o[1]-q)<2.8))continue;H.YD.push([p,q,R(),R(),h[2]]);dot(p,q,1.6,2);}}
  // 畑：道で区切られた区画を、うねの向きをそろえた長い畑でうめる。[p,q,向き,奥行き,幅,種]
  const F=H.FD=[];MZO.FM=new Int16Array(620*620).fill(-1);const FM=MZO.FM,fr=(b,m)=>!rect(b,m,(p,q)=>{const k=(Math.floor(q/S)+310)*620+Math.floor(p/S)+310;return mzoM(p,q)>0||FM[k]>=0;}),putF=b=>{const n=F.length;b.push(R());F.push(b);rect(b,0,(p,q)=>{FM[(Math.floor(q/S)+310)*620+Math.floor(p/S)+310]=n;return false;});};
  const an=(p,q)=>.09*Math.sin(p/210+q/330)+.05*Math.sin(q/140);/* 区画ごとに、少しだけ向きが違う */
  for(const[l,w,sp]of[[46,22,4],[34,18,4],[22,14,4],[14,13,3]])for(let q=-880;q<900;q+=sp)for(let p=-640;p<640;p+=sp){const o=p,k=(Math.floor(q/S)+310)*620+Math.floor(o/S)+310;if(A[k]>0||FM[k]>=0)continue;const tn=fbm(Math.floor(o/170),Math.floor(q/170),8831,1)>0?0:1.5708,b=[o,q,an(Math.floor(o/170)*170+85,Math.floor(q/170)*170+85)+tn,l,w];if(fr(b,.9))putF(b);}
  H.CHK={house:B.length,field:F.length,area:Math.round(F.reduce((a,b)=>a+b[3]*b[4],0)),hit:0,road:0};B.forEach((b,i)=>{for(let j=i+1;j<B.length;j++)if(ftHit(b,B[j],0))H.CHK.hit++;if(rect(b,0,(p,q)=>mzoM(p,q)===1))H.CHK.road++;});for(const f of F)if(B.some(b=>Math.hypot(b[0]-f[0],b[1]-f[1])<50&&ftHit(b,f,0)))H.CHK.hit++;
  // 当たり：外壁と、崖のすそ
  const n=520,G=-Math.PI/2;for(let i=0;i<n;i++){const a=i/n*6.28318531,o=mzoAt(a,-10),ga=Math.abs(o[0])<MZO.GW+13&&o[1]<-800;if(!ga)picCol(H,o[0],o[1],9.5);const D=mzoDrop(a);if(D>12&&!(Math.abs(o[0])<150&&o[1]<-700))for(const k of[.45,.95]){const f=mzoAt(a,mzoCW(D)*k-4);picCol(H,f[0],f[1],8);}}for(const s of[-1,1])for(const y of[-8,0,8])picCol(H,s*(MZO.GW+7.6),MZO.GQ+10+y,7);}
/* 外壁の外の、崖の深さ（台地の高さ − 崖の下の地面） */
const MZOD={T:null};
function mzoDrop(a){if(!MZOD.T){const t=TERDRAW;TERDRAW=true;const T=Array.from({length:720},(_,i)=>{const a=i/720*6.28318531,o=mzoAt(a,0),L=mzoLv(o[0],o[1]);let m=0;for(const d of[14,24,36,48]){const f=mzoAt(a,d),w=mzoW(f[0],f[1]);m=Math.max(m,L-groundH(w[0],w[1]));}return m;});TERDRAW=t;MZOD.T=T.map((_,i)=>{let s=0;for(let k=-3;k<=3;k++)s=Math.max(s,T[(i+k+720)%720]-Math.abs(k)*.8);return Math.max(3,s);});}
  let u=a/6.28318531*720;u=((u%720)+720)%720;const i=Math.floor(u),t=u-i;return MZOD.T[i]*(1-t)+MZOD.T[(i+1)%720]*t;}
// 地面の色：畑は褐色のうねの土、ほかは踏み固めた土。壁の外は崖の土
function mzoFld(H,p,q){const e=mzoE(p,q);if(e>70&&!(q<-840&&Math.abs(p)<170))return null;const n=fbm(p/38,q/38,873,3),A=[168,136,98],Bc=[194,166,124];if(e>-14)return[lerp3([150,112,76],[178,140,98],clamp(.5+n,0,1)),.8*smooth01((70-Math.min(70,e))/30)];
  const i=Math.floor(p/3)+310,j=Math.floor(q/3)+310,f=MZO.FM&&i>=0&&j>=0&&i<620&&j<620?MZO.FM[j*620+i]:-1;if(f>=0){const b=H.FD[f],c=.92+.16*(b[5]*7%1);return[[132*c,84*c,48*c],.92];}return[lerp3(A,Bc,clamp(.5+n,0,1)),.86];}
const mzoNs=(p,q)=>mzoE(p,q)<3||q<-840&&Math.abs(p)<170;
