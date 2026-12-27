/* ================= 段の塔の街の配置の表（2026-12-28） =================
   作者の指示「街を囲う赤い線で周囲を削って、都市側の端に盛り土も加えます。塔をデザインを大きく変えずさらにディティールアップし、街道から都市を離して
   引き込みの道を長くし、盛り土は上に塔と同じ素材で覆う。街道からの引き込みの道がなだらかな坂で登り、都市の入口になるところは切り通しにします。
   都市も塔と同じ材質で、デザインは塔の意匠や構造を参考に」。
   街の座標は js/pic-towns.js の頭と同じ [p,q]（真ん中 0,0、入口は q のマイナスの側＝西北西の街道の方）。形は js/babel-town.js、家は js/babel-house.js。
   BLZ：場所と高さ。土地は街道から東へ下る斜面なので、街の台を持ち上げて、引き込みの道が最後に登る形にする。
     PL＝入口での台の高さ、TL＝台の傾き（奥へ下がる）、CW＝切り通しの半分の幅、BH＝盛り土の高さ、E＝赤い線からの距離 [外の石積みの足元, 頂の外, 頂の内, 内のすそ] */
const BLZ={x:13953,z:16501,a:-1.1338,PL:349,TL:.05,CW:9,BH:9,E:[-14,-26,-35,-49],R1:113};
// 赤い線（作者の地図の印を測った表）：真ん中からの長さを5度ごとに
const BLRL=[371,377,383,387,390,392,395,400,404,405,404,400,396,391,384,371,353,336,325,319,318,321,328,339,352,364,374,383,393,402,408,412,413,410,405,397,388,380,371,364,360,356,352,349,348,351,356,360,364,368,372,376,379,381,383,386,386,381,376,373,374,378,380,378,369,357,345,340,344,351,358,364];
const blRL=a=>{const t=(a/6.2831853%1+1)%1*72,i=Math.floor(t)%72,u=t-Math.floor(t);return BLRL[i]*(1-u)+BLRL[(i+1)%72]*u;},blP=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],BLG=-Math.PI/2;
// 引き込みの道：[p, q, 高さ]。街道から斜面をゆるく曲がって下り、いちばん低い所から約200mかけて台へ登る
const BLWY=[[0,-859,0],[60,-820,0],[120,-770,0],[130,-715,367],[80,-672,361.5],[0,-650,354.5],[-80,-625,347.5],[-118,-580,343],[-90,-535,340.5],[-30,-508,341.5],[0,-470,343.6],[0,-420,346.6],[0,-383,349],[0,-330,348]];
const blWay=()=>BLZ.WP||(BLZ.WP=(()=>{const o=[],P=BLWY;for(let k=0;k+1<P.length;k++){const a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(P.length-1,k+2)],n=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/8));for(let s=0;s<n;s++){const t=s/n,f=i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);o.push([k>9?0:f(0),f(1),b[2]&&c[2]?b[2]+(c[2]-b[2])*t:0]);}}o.push(P[P.length-1].slice());return o;})());
// 道までの距離と、そこの道の高さ
function blWD(p,q){const L=blWay();let m=1e9,y=0;for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1];if(!a[2]||Math.abs(a[1]-q)>140||Math.abs(a[0]-p)>140)continue;const x=b[0]-a[0],z=b[1]-a[1],t=clamp(((p-a[0])*x+(q-a[1])*z)/(x*x+z*z||1),0,1),d=Math.hypot(p-a[0]-x*t,q-a[1]-z*t);if(d<m){m=d;y=a[2]+(b[2]-a[2])*t;}}return[m,y];}
// 台の高さ：塔の足元は平ら、そのほかは奥へゆるく下がる
const blPL=(p,q)=>{const d=Math.hypot(p,q),s=smooth01((d-95)/160);return BLZ.PL-19.2-BLZ.TL*q*s+3*smooth01((190-d)/90);};
/* 地面。e＝赤い線からの距離（外が＋）。台 → 盛り土の下で落ちる → 削った底 → 段の付いた斜面で元の土地へ。
   決まり：台から底への落ち込みは、石で覆った盛り土（js/babel-town.js の blBank）の頂の真下に隠す（遠くの粗い地面が、石の面を突き抜けないように） */
function blG(H,p,q,h){const d=Math.hypot(p,q);if(d>700)return h;const a=Math.atan2(q,p),e=d-blRL(a),P=blPL(p,q);let g;
  if(e<-33)g=P;else{const w=e+7*Math.sin(a*11+1)+5*Math.sin(a*23)+9*fbm(p/38,q/38,935,2),M=Math.min(h-14,Math.max(h-19,P-30)),k=.7*smooth01((w-13)/9)+.3*smooth01((w-40)/11),o=M+(h-M)*k;g=e<-21?P+(M-P)*smooth01((e+33)/12):o;}
  if(q<-300){const[m,y]=blWD(p,q);if(m<130){const f=Math.max(0,m-8.5),c=clamp(g,y-f*.72,y+f*.62);g+=(c-g)*smooth01((690-d)/50);}}
  return g;}
// 丸い囲いの畑：入口の両わき [p, q, 半径]
const BLF=[[67,-248,46],[-68,-250,47],[-162,-179.5,43]];
// 街の道：輪が4本（塔のまわり・中・畑の奥まで・盛り土の内側）と、塔へ集まる道
const blRo=a=>blRL(a)-57,blR=(a,k)=>BLZ.R1+(blRo(a)-BLZ.R1)*k,BLK=[.335,.665];
const BLSP=[33,72,109,146,183,220,257,296].map(d=>BLG+d*Math.PI/180);
const BLN={pal:{a:'#a8957a',b:'#bca988',walk:'#c9b794',curb:'#dac8a4',rise:'#9c8b6e',skirt:'#96856a',plain:1},W:p=>picW(BLZ.H,p[0],p[1])};
BLN.src=add=>{const arc=(f,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return blP(a,f(a));}),T=6.28318531;
  add(9,blWay().map(q=>[q[0],q[1]]).concat([[0,-300],[0,-270],[0,-230],[0,-190],[0,-150],[0,-BLZ.R1+3]]),{main:1,rad:1,ramp:1});
  add(7,arc(()=>BLZ.R1,0,T,130),{main:1});add(6,arc(a=>blR(a,BLK[0]),0,T,190),{main:1});add(7,arc(blRo,0,T,280),{main:1});
  add(6,arc(a=>blR(a,BLK[1]),BLSP[0]-.014,BLSP[7]+.014,220),{main:1});
  BLSP.forEach((a,i)=>{const p=[],r1=blRo(a);for(let r=BLZ.R1-3;r<r1+3;r+=3)p.push(blP(a+.07*(i%2?-1:1)*Math.sin(Math.PI*clamp((r-BLZ.R1)/(r1-BLZ.R1),0,1)),r));p.push(blP(a,r1+3.4));add(5.4,p,{});});};
const blNet=()=>lhUse(BLN,lhNet);
/* 家：道に正面を向けた列に並べ、家どうし・道・畑との重なりを調べてから置く（重なりは作らない。四角の調べ方は js/fort-plan.js の ftHit・ftC・ftCir） */
function blPlan(H,R){BLZ.H=H;BLN.NET=BLN.NM=BLN.NE=null;const net=blNet(),M=lhUse(BLN,lhMesh),B=H.B,rr=(a,b)=>a+(b-a)*R(),JO=M.J.map(j=>({P:j.L.flatMap(l=>l.O),c:j.c})),
  inn=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
  const SG=new Map(),sk=(x,y)=>Math.floor(x/30)*4096+Math.floor(y/30);for(const q of net)for(let i=0;i+1<q.p.length;i++){const k=sk(q.p[i][0],q.p[i][1]);(SG.get(k)||SG.set(k,[]).get(k)).push([q.p[i],q.p[i+1],q.w/2]);}
  const road=(b,m)=>{const C=ftC(b,0),P=C.slice();for(let i=0;i<4;i++)for(const t of[.25,.5,.75]){const e=C[(i+1)%4];P.push([C[i][0]+(e[0]-C[i][0])*t,C[i][1]+(e[1]-C[i][1])*t]);}
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const[u,v,w]of SG.get(sk(b[0]+i*30,b[1]+j*30))||[])for(const p of P)if(picSeg([u,v],p[0],p[1])<w+1.45+m)return true;
    for(const j of JO){if(Math.hypot(j.c[0]-b[0],j.c[1]-b[1])>34)continue;for(const p of P)if(inn(p,j.P))return true;for(const p of j.P)if(inn(p,C))return true;}return false;};
  const BG=new Map(),near=(b,f)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of BG.get(sk(b[0]+i*30,b[1]+j*30))||[])if(f(q))return true;return false;},
    ok=b=>!near(b,q=>Math.hypot(q[0]-b[0],q[1]-b[1])<24&&ftHit(q,b,.6))&&!road(b,.35)&&!BLF.some(f=>ftCir(b,f[0],f[1],f[2]*1.1+3.5))&&ftC(b,0).every(p=>Math.hypot(p[0],p[1])<blRL(Math.atan2(p[1],p[0]))+BLZ.E[3]-1.5);
  const row=(fr,s,o)=>{const nrm=a=>{const e=.01,p=blP(a-e,fr(a-e)),q=blP(a+e,fr(a+e)),l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,-(q[0]-p[0])/l];};let n=0;for(let a=BLG;a<BLG+6.2832;){const tw=!o.y&&R()<.1/* 丸い塔の家 */,w=tw?rr(8.2,9.6):rr(6.8,11.4),d=tw?w:rr(7.4,9),r=fr(a),g=s>0?r:r-d,da=w/2/g,m=a+da,x=blP(m,fr(m)),v=nrm(m),b=[x[0]+v[0]*s*d/2,x[1]+v[1]*s*d/2,Math.atan2(-v[1]*s,-v[0]*s),d,w];
      if(!ok(b)){a+=.6/g;continue;}if(R()<(o.gap||.05)){a+=w/g;continue;}const h=R(),in1=Math.hypot(b[0],b[1])<165,q=[...b,tw?(h<.5?4:5):o.y?(h<.5?1:h<.9?2:3):in1?(h<.12?2:h<.55?3:h<.88?4:5):(h<.2?1:h<.62?2:h<.92?3:4),R(),tw?'bat':'bab'];B.push(q);const k=sk(q[0],q[1]);(BG.get(k)||BG.set(k,[]).get(k)).push(q);a+=(w+(++n%6===0?3:.7))/g;}};
  const K=[a=>BLZ.R1,a=>blR(a,BLK[0]),a=>blR(a,BLK[1]),blRo],W=[3.5,3,3,3.5];
  for(let i=0;i<3;i++){const f0=a=>K[i](a)+W[i]+2.4,f1=a=>K[i+1](a)-W[i+1]-2.4;row(f0,1,{gap:.03});row(f1,-1,{gap:.04});
    // 中の列：背中合わせに、中庭をはさんで
    row(a=>K[i](a)*.5+K[i+1](a)*.5+2.3,1,{y:1,gap:.12});row(a=>K[i](a)*.5+K[i+1](a)*.5-2.3,-1,{y:1,gap:.12});}
  for(const s of BLSP.concat(BLG))for(const e of[-1,1]){/* 塔へ集まる道に正面を向ける家 */for(let r=BLZ.R1+14;r<blRo(s)-10;){const w=rr(6.8,9.8),d=rr(7.4,8.6),o=(s===BLG?4.5:2.7)+2.6+d/2,ww=s+(s===BLG?0:.07*(BLSP.indexOf(s)%2?-1:1)*Math.sin(Math.PI*clamp((r+w/2-BLZ.R1)/(blRo(s)-BLZ.R1),0,1))),c=blP(ww,r+w/2),b=[c[0]-Math.sin(ww)*e*o,c[1]+Math.cos(ww)*e*o,ww-e*1.5708,d,w];if(!ok(b)){r+=1.5;continue;}const h=R(),q=[...b,h<.3?1:h<.8?2:3,R(),'bab'];B.push(q);const k=sk(q[0],q[1]);(BG.get(k)||BG.set(k,[]).get(k)).push(q);r+=w+.8;}}
  // 庭：木と暮らしの物を置く所
  H.YD=[];for(let t=0;t<5000&&H.YD.length<330;t++){const a=rr(0,6.2832),r=rr(120,blRo(a)+5),p=blP(a,r),b=[p[0],p[1],0,2.2,2.2];if(road(b,.4)||near(b,q=>ftCir(q,p[0],p[1],1.6))||BLF.some(f=>Math.hypot(p[0]-f[0],p[1]-f[1])<f[2]*1.1+3)||H.YD.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<5))continue;H.YD.push([p[0],p[1],R(),R()]);}
  H.CHK={house:B.length,hit:0,road:0};B.forEach((b,i)=>{if(near(b,q=>q!==b&&Math.hypot(q[0]-b[0],q[1]-b[1])<24&&ftHit(b,q,0)))H.CHK.hit++;if(road(b,0))H.CHK.road++;});
  // 当たり：塔・畑の土手・盛り土・切り通しの壁
  picCol(H,0,0,60);for(let i=0;i<22;i++)picCol(H,...blP(i/22*6.2832,84),15);for(const[x,y,r]of BLF){const n=Math.round(r*.6);for(let i=0;i<n;i++)picCol(H,x+Math.cos(i/n*6.2832)*r*1.05,y+Math.sin(i/n*6.2832)*r*1.05,r*.09);}
  for(let i=0;i<280;i++){const a=i/280*6.2832,m=blRL(a)-32;for(const o of[0,9]){const p=blP(a,m+o);if(p[1]<0&&Math.abs(p[0])<BLZ.CW+11)continue;picCol(H,...p,9);}}
  for(const s of[-1,1])for(let q=-blRL(BLG)+4;q<-blRL(BLG)+47;q+=4)picCol(H,s*(BLZ.CW+4.2),q,3.6);}
