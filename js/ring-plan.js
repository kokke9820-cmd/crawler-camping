/* ================= 輪の壁の町：場所・城壁の線・引いてきた水（作者の指示 2026-12-26） =================
   「黄色い線で城壁を作り直し、青で囲んだところを水路に」「街ごと別の場所に移動」「川の分岐点の近くで川から水を引いて、城壁の周りの水路に流す。水路の形は自然に変えていい」
   ・場所は作者が地図に付けた印（E2。ガルナの川の分かれ目の南東）。街の座標 p＝右（ほぼ東）、q＝門の反対（ほぼ北）
   ・水：北の川の分かれ目の手前で引き入れ → 街の北で左右に分かれて城壁を囲み → 西から小さな滝の続く流れになって、南の川へ落ちる（いつも下り）
   ・川と同じ仕組み（js/river.js）に、枝を2本足す：T＝引き入れ口から東回りで西の落ち口・南の川まで、U＝北から西回り
   ・形（家・壁・畑）は js/ring-town.js */
const RNT={x:34400,z:10320,a:2.7925,L:574,w:570.4,
  RE:[347.1,349.3,346.3,342.1,341.8,344.3,348.5,354.7,364.3,377.1,389.1,398.1,405.6,415.2,427.4,437.4,445.0,451.9,455.0,448.0,431.1,410.5,391.4,376.1,365.9,359.3,351.5,343.0,336.4,331.6,328.6,325.7,322.8,320.9,319.1,317.4,316.4,316.4,317.5,319.5,322.0,324.7,327.7,332.8,337.7,340.4,339.3,332.9,321.6,307.9,295.1,283.1,275.5,275.1,278.9,283.3,288.8,294.5,298.8,302.6,306.2,309.8,312.7,314.5,315.4,314.4,313.6,315.3,320.3,327.4,335.0,341.7],/* 城壁の外がわまでの長さ（右から5度ごと、左回り）。作者の黄色い線から起こした */
  HW:[[-180,24],[-160,20],[-135,18],[-112,16],[-90,16],[-68,19],[-40,25],[-15,22],[10,28],[35,40],[60,50],[85,55],[105,52],[130,44],[155,32],[180,24]],/* 水路の半分の幅 */
  IN:[[34424,9461],[34392,9532],[34338,9606],[34272,9680],[34226,9742]],/* 川から街の北までの引き入れ */
  OUT:[[34061,10417],[34020,10436],[33980,10440],[33940,10440],[33900,10440],[33860,10440],[33820,10440],[33780,10440],[33740,10440],[33700,10440],[33660,10440],[33620,10440],[33580,10444],[33540,10464],[33500,10500],[33460,10540],[33420,10580],[33380,10619],[33340,10649],[33300,10663],[33260,10684],[33220,10720],[33180,10759],[33139,10794],[33092,10830]],/* 街の西から、南の川まで */
  RD:[[34523.6,10658,574],[34600,10752,569.5],[34772,10852,558.5],[34960,10975,545.5],[35110,11118,534],[35222,11250,525.5],[35288,11352,522.2]]};/* 街道からの坂道 [x,z,高さ] */
RNT.c=Math.cos(RNT.a);RNT.s=Math.sin(RNT.a);
const rntL=(x,z)=>{const u=x-RNT.x,v=z-RNT.z;return[-(RNT.c*u+RNT.s*v),-RNT.s*u+RNT.c*v];},rntWd=(p,q)=>[RNT.x-RNT.c*p-RNT.s*q,RNT.z-RNT.s*p+RNT.c*q];
const rntRE=a=>{let t=a/6.283185307*72;t=((t%72)+72)%72;const i=Math.floor(t),f=t-i;return RNT.RE[i%72]*(1-f)+RNT.RE[(i+1)%72]*f;};
const rntHW=a=>{let d=a*57.29578;d=((d+180)%360+360)%360-180;const T=RNT.HW;for(let i=1;i<T.length;i++)if(d<=T[i][0]){const k=smooth01((d-T[i-1][0])/(T[i][0]-T[i-1][0]));return T[i-1][1]+(T[i][1]-T[i-1][1])*k+1.6*Math.sin(a*11+1)+1.2*Math.sin(a*17);}return 24;};
const RNTG=11;/* 城壁と水ぎわの間 */
const rntMid=a=>{const r=rntRE(a)+RNTG+rntHW(a);return rntWd(Math.cos(a)*r,Math.sin(a)*r);};
// 点の列を、なめらかに8mごとの点にする
function rntLine(L){const C=[],n=L.length;for(let i=0;i+1<n;i++){const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(n-1,i+2)];for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t;C.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t2+(3*b[m]-a[m]-3*c[m]+d[m])*t3)));}}C.push(L[n-1].slice(0,2));
  const O=[C[0]];let r=8;for(let i=1;i<C.length;i++){let a=C[i-1];const b=C[i];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(l>=r){a=[a[0]+(b[0]-a[0])*r/l,a[1]+(b[1]-a[1])*r/l];O.push(a);l-=r;r=8;}r-=l;}return O;}
function rntCourse(){if(RNT.C)return RNT.C;const g=(a,b,s)=>{const o=[];for(let d=a;s>0?d<=b:d>=b;d+=s)o.push(rntMid(d*.0174533));return o;};
  const T=rntLine([...RNT.IN,...g(76,-172,-4),...RNT.OUT]),U=rntLine([RNT.IN[4],...g(106,174,4),RNT.OUT[1]]),e=RNT.OUT[0],nr=(L,p)=>L.reduce((m,q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);return d<m[0]?[d,i]:m;},[1e9,0])[1];
  return RNT.C={T,U,ti:nr(T,RNT.IN[4]),to:nr(T,e),ui:nr(U,RNT.IN[4])};}
// 川の枝を足す（rvInit から）
function rntRivers(B){const C=rntCourse(),A=B[0],S=B[1],q=C.T[0];let wa=1e9,md=1e9;for(const p of A){const d=Math.hypot(p.x-q[0],p.z-q[1]);if(d<md){md=d;wa=p.w;}}RNT.ai=wa;const D=typeof RNTW!=='undefined'?RNTW:null;
  const mk=(L,b)=>{const n=L.length,P=L.map(p=>({x:p[0],z:p[1],w:RNT.w,fd:0,st:0,rp:0,hw:6}));let s=0,l3=0;P.forEach((p,i)=>{const l=rntL(p.x,p.z),a=Math.atan2(l[1],l[0]);const m=rntHW(a);
      if(b===2){const k=smooth01((i-C.ti-1)/9),o=smooth01((i-C.to+5)/8);p.hw=lerp(lerp(6.2,m,k),4.6+.7*Math.sin(i*.9)*Math.sin(i*.37),o);p.w=i<C.ti?lerp(wa,RNT.w,smooth01(i/C.ti)):RNT.w;if(D&&i>=C.to)p.w=D.w[Math.min(D.w.length-1,i-C.to)];}
      else p.hw=lerp(lerp(6.2,m,smooth01((i-C.ui-1)/9)),9,smooth01((i-n+7)/6));
      if(i){const o=P[i-1];s+=Math.hypot(p.x-o.x,p.z-o.z);l3+=Math.hypot(p.x-o.x,p.z-o.z,p.w-o.w);}p.s=s;p.L=l3+b*37;});
    P.forEach((p,i)=>{const a=P[Math.max(0,i-2)],c=P[Math.min(n-1,i+2)],l=Math.hypot(c.x-a.x,c.z-a.z)||1;p.tx=(c.x-a.x)/l;p.tz=(c.z-a.z)/l;const e=P[Math.max(0,i-3)],g=P[Math.min(n-1,i+3)];p.sl=(e.w-g.w)/Math.max(1,g.s-e.s);p.rp=smooth01((p.sl-.035)/.12)*.8;});
    const K=b===2&&D?D.K.map(([i,h])=>[i+C.to,h]):[];for(const[i,H]of K)for(let k=-6;k<=9;k++){const p=P[i+k];if(!p)continue;const q=1-smooth01((Math.abs(k)-2)/5);p.st=Math.max(p.st,q*Math.min(1,H/22+.3));p.rp=Math.max(p.rp,k<0?q*.35:.5*(1-smooth01((k-1)/4)));}
    P.FD=[];rvFalls(P,K,b);for(const p of P)p.dp=p.hw>12?3:2.2;B.push(P);};
  mk(D?C.T:C.T.slice(0,C.to+2),2);mk(C.U,3);}
// 橋：門の前の水路をまたぐ石の橋。外の岸から門へ
function rntBridgeRow(){const a=-Math.PI/2,r1=rntRE(a)+3,r0=rntRE(a)+RNTG+rntHW(a)*2+13,n=Math.round((r0-r1)/4),D=[];let L=0;for(let i=0;i<=n;i++){const r=r0+(r1-r0)*i/n,w=rntWd(0,-r),d=rntWd(0,-r+1);D.push([w[0],w[1],RNT.L+.25+1.5*Math.sin(i/n*Math.PI)-1.6*(1-smooth01(i/n/.4)*(1-smooth01((i/n-.6)/.4)))/* 門の側の岸は少し低い */,d[0]-w[0],d[1]-w[1],i*(r0-r1)/n]);}L=r0-r1;return{D,L,x:(D[0][0]+D[n][0])/2,z:(D[0][1]+D[n][1])/2,w:RNT.w,b:2,i:0,st:1,H:7.4};}
// 坂道までの距離と高さ
const RNTQ=[0,0];
function rntRoad(x,z){if(x<34380||x>35420||z<10520||z>11480)return null;let m=1e9,y=0;const R=RNT.RD;for(let i=0;i+1<R.length;i++){const a=R[i],b=R[i+1],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1),d=Math.hypot(x-a[0]-u*t,z-a[1]-v*t);if(d<m){m=d;y=a[2]+(b[2]-a[2])*t;}}RNTQ[0]=m;RNTQ[1]=y;return RNTQ;}
const rntKeep=(x,z,r)=>{const q=rntRoad(x,z);return!!q&&q[0]<r+16;};
// 地面：城壁の中と水路の外の岸までを台地にならし、坂道をつける
function rntGround(x,z,h){const u=x-RNT.x,v=z-RNT.z;if(u<-900||u>1100||v<-900||v>1200)return h;const l=rntL(x,z),d=Math.hypot(l[0],l[1]);if(d<800){const a=Math.atan2(l[1],l[0]),R=rntRE(a),e=d-(R+RNTG*2+rntHW(a)*2);if(e<150){const k=1-smooth01((e+4)/150),n=fbm(x/47,z/47,7311,2);h+=(RNT.L+3.2*smooth01(1-d/(R*.9))+n*(e>-20?2.4*smooth01((e+20)/50):.7)-h)*k*.985;}if(e>4&&e<130){const o=rntRoad(x,z),w=o?smooth01((o[0]-26)/40):1;h+=w*3.6*smooth01((e-4)/16)*smooth01((130-e)/80)*(Math.abs(Math.sin(a*38+.9*Math.sin(a*7)+e*.012))-.4);}}
  const q=rntRoad(x,z);if(q&&q[0]<52)h+=(q[1]-h)*(1-smooth01((q[0]-8)/40));return h;}
