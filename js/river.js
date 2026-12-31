'use strict';
/* ================= ガルナから湖と塩湖へ流れる川（作者の指示 2026-12-26「ガルナの川を湖と塩湖に流れ込ませる」「案2で、二つに分流する形にする」） =================
   線は js/river-data.js（RIVD）。map.js より前に読む。使うのは MAP.rg（道の勾配）が決まったあと
   ・地面：rvGround（map.js の groundH から）。底・水ぎわ・河原・谷の斜面。低い所は土手で支える
   ・水面：rvDraw。近い所から約480mずつ形を作る。粗い地面は rvLow で水面より下に敷く
   ・渡り方：深い所は入れない（rvWater）。街道には橋（rvDeck）、ほかは白いくいの並ぶ浅瀬 */
const RVST={B:null,C:null,BR:[],M:new Map(),busy:0};
const RVR=150,RVCEL=64,RVHW=12.4; // 谷の効く広さ・ます目・橋の半分の幅
function rvInit(){if(RVST.B)return true;if(RVST.busy||!MAP.rg||typeof RIVD==='undefined')return false;RVST.busy=1;
  const B=['A','S'].map((k,b)=>{const D=RIVD[k],d=D.d,n=d.length/3,P=[];let x=0,z=0,w=0,s=0,l3=0;for(let i=0;i<n;i++){x+=d[i*3];z+=d[i*3+1];w+=d[i*3+2];const p={x:x/10,z:z/10,w:w/100,fd:0,st:0,rp:0};if(i)s+=Math.hypot(p.x-P[i-1].x,p.z-P[i-1].z);if(i){const o=P[i-1];l3+=Math.hypot(p.x-o.x,p.z-o.z,p.w-o.w);}p.s=s;p.L=l3;P.push(p);}
    const fk=RIVD.f;for(let i=0;i<n;i++){const p=P[i],a=P[Math.max(0,i-2)],c=P[Math.min(n-1,i+2)],l=Math.hypot(c.x-a.x,c.z-a.z)||1;p.tx=(c.x-a.x)/l;p.tz=(c.z-a.z)/l;
      let hw=b?i<14?12.5:12.5-2.8*smooth01((i-14)/40)+1.4*smooth01(i/n):i<=fk?4.4+8.1*smooth01(i/90):12.5-2.6*smooth01((i-fk)/40);hw*=1+.16*Math.sin(p.s/97+b*2)*Math.sin(p.s/41)*(b&&i<30||!b&&(i<40||Math.abs(i-fk)<30)?0:1);
      hw*=1+1.1*smooth01((i-n+34)/30);p.hw=hw;
      const e=P[Math.max(0,i-3)],g=P[Math.min(n-1,i+3)];p.sl=(e.w-g.w)/Math.max(1,g.s-e.s);p.rp=smooth01((p.sl-.035)/.12)*.8;}
    for(const[i,H]of D.K){for(let k=-6;k<=9;k++){const p=P[i+k];if(!p)continue;const q=1-smooth01((Math.abs(k)-2)/5);p.st=Math.max(p.st,q*Math.min(1,H/22+.3));p.rp=Math.max(p.rp,k<0?q*.35:.5*(1-smooth01((k-1)/4)));}}rvFalls(P,D.K,b);
    for(const i of D.F)for(let k=-6;k<=6;k++){const p=P[i+k];if(!p)continue;const q=1-smooth01((Math.abs(k)-2.6)/2.4);p.fd=Math.max(p.fd,q);p.hw*=1+.22*q;}
    for(const p of P)p.dp=lerp(2.7,.38,p.fd);return P;});rntRivers(B);/* 輪の壁の町の水路（js/ring-plan.js） */
  // ます目ごとに、効く範囲の番号（枝ごとに初め・終わりの区間を分けて持つ）
  const C=new Map();B.forEach((P,b)=>{P.forEach((p,i)=>{const r=Math.ceil(RVR/RVCEL),X=Math.floor(p.x/RVCEL),Z=Math.floor(p.z/RVCEL);for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const k=(X+a)*4096+Z+c;let l=C.get(k);if(!l)C.set(k,l=[]);const e=l[l.length-1];if(e&&e[0]===b&&i-e[2]<=9)e[2]=i;else l.push([b,i,i]);}});});
  RVST.C=C;RVST.B=B;rvBridges();RVST.busy=0;return true;}
/* ---------- 滝：水がまだ岩を削りきれていない姿（作者の指示 2026-12-26） ----------
   川の線の z-1 番と z 番の間で落ちる。落ち口の線は、真ん中ほど上手へ食いこみ、岩の割れ目ごとにでこぼこ。落ち方は3つの段で、段の高さと奥行きは横の位置で変わる。
   落ち口には削り残しの岩が立って流れを分け、下には滝つぼ。地面（rvGround）・岩の形（rvFallMesh）・落ちる水（rvFallWater）は、同じ rvLip・rvLed から作るので、ずれない */
function rvFalls(P,K,b){const L=[];P.F=L;K.forEach(([z],j)=>{const a=P[z-1],c=P[z],H=a.w-c.w;if(H<2.5)return;L.push({b,z,s:(a.s+c.s)/2,H,t:a.w,u:c.w,hw:a.hw,sd:(z*37+b*911)%977,k:clamp(H/9,.6,2.2),x:(a.x+c.x)/2,y:c.w,zz:(a.z+c.z)/2});});
  L.forEach((f,j)=>{const p=L[j-1],n=L[j+1],a=p?(p.s+f.s)/2+1.5:-1e9,e=n?(f.s+n.s)/2+1.5:1e9;f.s0=Math.max(a,f.s-22,.1);f.s1=Math.min(e,f.s+30);f.j0=f.s0===a;f.j1=f.s1===e;for(let i=f.z-4;i<=f.z+4;i++){const q=P[i];if(q&&q.s<f.s1&&q.s+8>f.s0)(q.f||(q.f=[])).push(f);}for(let i=f.z-2;i<=f.z;i++)P[i].fz=1;P[f.z-1].fw=f;});}
const rvNo=(o,s,k)=>vnoise(o,s*.731+k*17.3,7131);
function rvLip(f,o){const c=o/2.7+rvNo(o/9,f.sd,1)*.8,i=Math.floor(c),u=smooth01((c-i-.36)/.28),jt=lerp(rvNo(i*3.7,f.sd,2),rvNo(i*3.7+3.7,f.sd,2),u);return clamp(-Math.min(4.6,f.hw*.42)*Math.exp(-(o*o)/(f.hw*f.hw)*1.7)+1.2+jt*1.5+rvNo(o/8,f.sd,3)*2.4,-6.2,6);}
// 段：[1段目の割合, 2段目, 3段目, 2段目の始まり, 3段目の始まり]
const RVLD=[0,0,0,0,0];
function rvLed(f,o){const e=clamp((Math.abs(o)-f.hw)/10,0,1),a=.1+.34*clamp(.5+rvNo(o/6,f.sd,4)*1.1,0,1),c=.08+.3*clamp(.5+rvNo(o/5,f.sd,5)*1.1,0,1);RVLD[0]=a;RVLD[1]=1-a-c;RVLD[2]=c;RVLD[3]=(.7+1.5*clamp(.5+rvNo(o/4.5,f.sd,6),0,1)+e*2.2)*f.k;RVLD[4]=RVLD[3]+(.7+1.7*clamp(.5+rvNo(o/5.5,f.sd,7),0,1)+e*2.4)*f.k;return RVLD;}
// 滝のそばの [水面の高さ, 川底の深さ, 落ち口からの長さ]。滝のない所は null
const RVFA=[0,0,0];
function rvFallAt(r,x,z){const P=RVST.B[r[0]],p=P[r[2]];if(!p.f)return null;const q=P[r[2]+1],s=p.s+(q.s-p.s)*r[3];let f=null;for(const g of p.f)if(s>=g.s0&&s<g.s1)f=g;if(!f)return null;
  const o=-(x-p.x)*p.tz+(z-p.z)*p.tx,t=s-f.s-rvLip(f,o),L=rvLed(f,o),l4=L[4],w0=p.w+(q.w-p.w)*r[3];let w,d;const st=v=>smooth01(v/.5);
  if(t<0){w=Math.max(f.t,s<P[f.z-1].s?w0:f.t);d=lerp(.6,2.7,clamp(-t/15,0,1));}else{w=f.t-f.H*(L[0]*st(t)+L[1]*st(t-L[3])+L[2]*st(t-l4));if(t>l4+.5&&s>P[f.z].s)w=Math.min(w,w0);const a=(t-l4)/(6+f.k*5);d=t<l4+.4?.45:.7+Math.min(4.6,1+f.H*.3)*Math.sin(Math.PI*clamp(a,0,1))+2*clamp(a-.4,0,1);}
  if(t>-8&&t<l4+1.5){const n=rvNo(o/2.3,f.sd+Math.floor(t/60),8)+.35*rvNo(o/1.1+t/4,f.sd,9);d-=Math.max(0,n-.08)*4.2*smooth01((t+8)/5)*smooth01((l4+1.5-t)/1.5);}/* 削り残しの岩 */
  RVFA[0]=w;RVFA[1]=d;RVFA[2]=t;return RVFA;}
// いちばん近くの細かい地面は、滝の岩（rvFallMesh）の下へ沈める（4mおきの点では段をなぞれず、水をかくして滝が切れて見えた）
function rvSink(x,z,h){const L=rvQ(x,z);if(!L)return h;for(const r of L){const P=RVST.B[r[0]],p=P[r[2]];if(!p.f)continue;const s=p.s+(P[r[2]+1].s-p.s)*r[3];for(const f of p.f)if(s>=f.s0+(f.j0?0:5)&&s<f.s1-(f.j1?0:5)&&r[1]<f.hw+rvFW(f)-6)return Math.min(h-2.6,s<f.s-7||s>f.s+4+f.k*7?h-2.6:Math.max(h-f.H-1.5,f.u-7));}return h;}
const rvFW=f=>17+f.k*6; // 滝の岩を作る、岸からの幅
// いちばん近い所：枝ごとに [枝, 距離, 番号, 端数]（なければ null）
const RVQ=[[0,0,0,0],[1,0,0,0],[2,0,0,0],[3,0,0,0],[4,0,0,0],[5,0,0,0]],RVE=[];
function rvQ(x,z){if(!RVST.B&&!rvInit())return null;const L=RVST.C.get(Math.floor(x/RVCEL)*4096+Math.floor(z/RVCEL));if(!L)return null;RVE.length=0;
  for(let b=0;b<RVST.B.length;b++){const P=RVST.B[b];let m=1e18,j=-1;for(const e of L){if(e[0]!==b)continue;for(let i=e[1];;i+=3){if(i>e[2])i=e[2];const p=P[i],q=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(q<m){m=q;j=i;}if(i>=e[2])break;}}if(j<0)continue;
    let d=1e9,k=0,t=0;for(let i=Math.max(0,j-4);i<Math.min(P.length-1,j+4);i++){const a=P[i],c=P[i+1],u=c.x-a.x,v=c.z-a.z,f=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1),0,1),e=Math.hypot(x-a.x-u*f,z-a.z-v*f);if(e<d){d=e;k=i;t=f;}}
    if(d<RVR){const r=RVQ[b];r[1]=d;r[2]=k;r[3]=t;RVE.push(r);}}
  return RVE.length?RVE:null;}
const rvP=(r,k)=>{const P=RVST.B[r[0]],a=P[r[2]][k];return a+(P[r[2]+1][k]-a)*r[3];};
// 水ぎわまでの距離（−は水の中）
function rvSD(x,z){const L=rvQ(x,z);if(!L)return 1e9;let m=1e9;for(const r of L)m=Math.min(m,r[1]-rvP(r,'hw'));return m;}
// 岩を置かない所：川と、浅瀬の出入り口
const rvKeep=(x,z,rr)=>rvSD(x,z)<rr+9||rvFords().some(p=>Math.hypot(p.x-x,p.z-z)<rr+62)||rntKeep(x,z,rr);
const rvMin=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k/4;};
function rvGround(x,z,h){const L=rvQ(x,z);if(!L)return h;const n1=fbm(x/64,z/64,7101,2),n2=fbm(x/23,z/23,7103,2),lk=lakeSDw(x,z);let G=null;
  for(const r of L){const fa=rvFallAt(r,x,z),w=fa?fa[0]:rvP(r,'w'),dp=fa?fa[1]:rvP(r,'dp'),hw=rvP(r,'hw'),st=rvP(r,'st'),fd=rvP(r,'fd'),e=r[1]-hw-n2*1.6*(1-fd),k=(1-smooth01((e-45)/30))*(1-st)*smooth01((lk+20)/60)*(r[0]||r[2]||r[3]?1:0)/* 川の始まりより上手（ガルナの川の中）は持ち上げない */,lv=w+1.3-Math.max(0,e-14)*.1;if(k>0&&lv>h)h+=(lv-h)*k;
    const s0=lerp(.34,.14,fd),q=lerp(6,10,fd);let g;if(e<=q)g=w+Math.max(-dp,e*s0);else{const f=(5+16*clamp(.5+n1,0,1))*(1-fd)*(1-st),a=e-q;g=w+q*s0+Math.min(a,f)*.05+Math.max(0,a-f)*lerp(lerp(.40+.22*n1+.1*n2,1.45,st),.15,fd);}
    G=G===null?g:rvMin(G,g,1.5);}
  return G>h+3?h:Math.max(kpDike(x,z),rvMin(h,G,Math.min(3,Math.abs(G-h)+1.2)));}
// 粗い地面は、川の帯のまわりを水面より下に敷く（点が川幅より粗いと、水面が地面にかくれるため）
function rvLow(x,z,S,h){const L=rvQ(x,z);if(L)for(const r of L)if(r[1]<rvP(r,'hw')+S*1.45)h=Math.min(h,rvP(r,'w')-1.3-Math.min(40,S*1.1*Math.max(0,rvP(r,'sl'))));return h;}
// 塩湖とそのまわりの塩の原か（0〜1）。塩の上には草も緑藻も生やさず、地面も緑にしない（作者の指示 2026-12-28「塩湖には草や藻を生やさないで」）。野原の枯れ草（js/land.js）と水場の植物（js/map.js）も使う
function rvSal(x,z){const s=smooth01((bioW(x,z).salt-.04)/.16);return s>=1?1:Math.max(s,1-smooth01((kelSDw(x,z)-450)/250));}
// 川のほとりの色：ぬれた砂と、細い緑の帯。塩湖の近くと急な谷では緑をへらす
function rvTint(x,z,c){const L=rvQ(x,z);if(!L)return c;for(const r of L){const e=r[1]-rvP(r,'hw'),st=rvP(r,'st'),P=RVST.B[r[0]],sa=r[0]===1?1-smooth01((r[2]-P.length+500)/420):1,n=fbm(x/38,z/38,7107,3),k=(1-smooth01((e-16-n*46)/34))*(.62+n*.7)*(1-st)*lerp(.22,1,sa)*(e<100?1-rvSal(x,z):0);
    if(k>0&&e>1)c=lerp3(c,n>.1?[112,130,66]:[142,146,82],Math.min(.86,k)*smooth01((e-1)/4));if(e<5)c=lerp3(c,sa<.4?[196,184,160]:[112,88,64],(1-smooth01((e-1.5)/3.5))*.8);if(st>.1)c=lerp3(c,[112,86,66],Math.min(1,st*1.5)*(1-smooth01((e-6-n*20)/16))*.75);/* 滝のわきは、しぶきでぬれた暗い岩 */if(e<7&&e>-3){const p=P[r[2]],g=rvLush(r[0],p.s+(P[r[2]+1].s-p.s)*r[3],(x-p.x)*-p.tz+(z-p.z)*p.tx<0?-1:1)*(1-smooth01((e-2.5)/4))*(.35+.65*sa)*(1-st*.6)*(1-rvSal(x,z));if(g>0)c=lerp3(c,[92,112,50],g*.4);}}return c;}
// 砂丘の風紋・ひび割れをどれだけ消すか
function rvDamp(x,z){const L=rvQ(x,z);if(!L)return 0;let k=0;for(const r of L)k=Math.max(k,1-smooth01((r[1]-rvP(r,'hw')-12)/50));return k;}
// 車両が入れない深い水か（橋の上と浅瀬は入れる）
function rvWater(x,z){const L=rvQ(x,z);if(!L)return false;for(const r of L)if(r[1]<rvP(r,'hw')-2&&rvP(r,'fd')<.5)return rvDeck(x,z)<-1e8&&kpDike(x,z)<-1e8;return false;}
// 車両の前・真ん中・後ろのうち、深い水に入っている数
function rvIn(x,z,h,hx){if(rvDeck(x,z)>-1e8)return 0;/* 橋の真ん中に乗っていれば、横が細い橋からはみ出しても川に入っていない */const c=Math.cos(h)*hx*.8,s=Math.sin(h)*hx*.8;return(rvWater(x,z)?1:0)+(rvWater(x+c,z+s)?1:0)+(rvWater(x-c,z-s)?1:0);}
// 水の中にいたら（古いセーブ・地図で飛んだとき・とび越えそこねたとき）、近い岸へ出す
function rvOut(){if(typeof VEH==='undefined'||!rvWater(VEH.x,VEH.z))return false;const L=rvQ(VEH.x,VEH.z);if(!L)return false;const r=L.reduce((a,b)=>a[1]<b[1]?a:b),P=RVST.B[r[0]],p=P[r[2]],b=r[0],i=r[2];const g=(VEH.x-p.x)*-p.tz+(VEH.z-p.z)*p.tx<0?-1:1;
  for(const s of[g,-g])for(let o=p.hw+14;o<90;o+=8){const x=p.x-p.tz*o*s,z=p.z+p.tx*o*s;if(rvSD(x,z)<8)continue;VEH.x=x;VEH.z=z;VEH.v=0;VEH.tip=null;VEH.stuck=null;VEH.y=groundH(x,z);if(typeof recenterTerrain==='function')recenterTerrain();return true;}return false;}
// ---- 街道の橋 ----
/* 街道が川の水面より低い所を通るとき（作者の指示 2026-12-28「水が橋に重なったり…」）：床を水面から3.6m上げ、坂（約8度）で地面まで下ろす。
   run＝道の点（約4mごと）、a〜e＝橋の範囲。上げた所は run.up＝新しい範囲 */
function rvLift(run,a,e){const N=run.length,nr=q=>{const o=run[Math.max(0,q-1)],c=run[Math.min(N-1,q+1)],l=Math.hypot(c[0]-o[0],c[1]-o[1])||1;return[-(c[1]-o[1])/l,(c[0]-o[0])/l];},GH=[],W=[];
  for(let q=0;q<N;q++){const p=run[q],m=nr(q);let g=-1e9,lo=1e9,w=-1e9;for(const v of[-13,-9,-4.5,0,4.5,9,13]){const x=p[0]+m[0]*v,z=p[1]+m[1]*v,h=groundH(x,z),L=rvQ(x,z);if(Math.abs(v)<13){g=Math.max(g,h);lo=Math.min(lo,h);}if(L)for(const r of L)if(r[1]<rvP(r,'hw')+2)w=Math.max(w,rvP(r,'w'));}GH.push([g,lo]);W.push(w);}
  let bad=0;for(let q=a;q<=e;q++)if(W[q]>-1e8&&run[q][2]<W[q]+3)bad=1;if(!bad)return;
  const Y=run.map((p,q)=>Math.max(GH[q][0]+.05,W[q]>-1e8?W[q]+3.6:-1e9)),S=.56/* 4mで下がる量 */;for(let q=1;q<N;q++)Y[q]=Math.max(Y[q],Y[q-1]-S);for(let q=N-2;q>=0;q--)Y[q]=Math.max(Y[q],Y[q+1]-S);
  const T=Y.map((_,q)=>{let s=0,k=0;for(let d=-3;d<=3;d++){const w=4-Math.abs(d);s+=Y[clamp(q+d,0,N-1)]*w;k+=w;}return s/k;});let A=run.findIndex((_,q)=>W[q]>-1e8),E=N-1;while(E>0&&W[E]<-1e8)E--;
  const at=q=>T[q]-GH[q][0]<.14&&W[q]<-1e8;while(A>0&&!at(A))A--;while(E<N-1&&!at(E))E++;for(let q=A;q<=E;q++)run[q][2]=Math.max(T[q],GH[q][0]+.04);run.up=[A,E];}
function rvBridges(){RVST.BR=[];const o=TERDRAW;TERDRAW=true;['A','S'].forEach((k,b)=>{for(const[i,ri]of RIVD[k].X){const R=MAP.roads[ri],P=RVST.B[b],c=P[i],run=[],F=[];let si=0;{let m=1e9;R.forEach((s,q)=>{const d=Math.hypot(s[0]-c.x,s[1]-c.z);if(d<m){m=d;si=q;}});}/* 道の区間の番号は、道を直すとずれるので、川の点にいちばん近い所を探す */
    // 道にそって、川の両がわへ約110mずつたどる
    const walk=(j,d)=>{let l=0;const L=[];while(l<130&&R[j]){const s=R[j];L.push(d>0?[s[2],s[3],s[5]]:[s[0],s[1],s[4]]);l+=Math.hypot(s[2]-s[0],s[3]-s[1]);j+=d;}return L;};const Q=walk(si-1,-1).reverse();Q.push([R[si][0],R[si][1],R[si][4]]);Q.push(...walk(si,1));
    for(let q=0;q+1<Q.length;q++){const a=Q[q],e=Q[q+1],n=Math.max(1,Math.round(Math.hypot(e[0]-a[0],e[1]-a[1])/4));for(let u=0;u<n;u++)run.push([0,1,2].map(m=>a[m]+(e[m]-a[m])*u/n));}
    let m=0,md=1e9;run.forEach((p,q)=>{const d=Math.hypot(p[0]-c.x,p[1]-c.z);if(d<md){md=d;m=q;}});const open=q=>{const p=run[q],a=run[Math.max(0,q-1)],e=run[Math.min(run.length-1,q+1)],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/l,nz=(e[0]-a[0])/l;return[-9,0,9].some(v=>groundH(p[0]+nx*v,p[1]+nz*v)<p[2]-.7);};
    let a=m,e=m;while(a>1&&open(a-1))a--;while(e<run.length-2&&open(e+1))e++;a=Math.max(0,a-2);e=Math.min(run.length-1,e+2);
    if(RVST.BR.some(o=>o.b===b&&Math.abs(o.i-i)<4&&Math.hypot(o.x-(run[a][0]+run[e][0])/2,o.z-(run[a][1]+run[e][1])/2)<25))continue;/* 同じ道を2本の街道が共に使う所には、1つだけ架ける */
    rvLift(run,a,e);if(run.up){a=run.up[0];e=run.up[1];}
    const D=run.slice(a,e+1);if(D.length<4)continue;
    // 橋の高さは、両はしを結ぶ線より下げない（少しそる）
    const n=D.length-1,y0=D[0][2],y1=D[n][2];if(!run.up)D.forEach((p,q)=>{const t=q/n;p[2]=Math.max(p[2],y0+(y1-y0)*t)+Math.sin(t*Math.PI)*.5;});let L=0;D.forEach((p,q)=>{if(q)L+=Math.hypot(p[0]-D[q-1][0],p[1]-D[q-1][1]);const u=D[Math.max(0,q-1)],v=D[Math.min(n,q+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;p[3]=(v[0]-u[0])/l;p[4]=(v[1]-u[1])/l;p[5]=L;});
    RVST.BR.push({D,L,x:(D[0][0]+D[n][0])/2,z:(D[0][1]+D[n][1])/2,w:c.w,b,i});}});RVST.BR.push(rntBridgeRow(),...kelBridgeRows()/* js/kel-bridge.js */,...dgnBridgeRows()/* js/valley.js */);TERDRAW=o;}
// 橋の上の [高さ, 真ん中からの横のずれ, はしからの長さ]
const RVB=[0,0,0,null];
function rvOn(x,z,m){for(const b of RVST.BR){if(Math.abs(b.x-x)>b.L/2+20||Math.abs(b.z-z)>b.L/2+20)continue;const D=b.D;let d=1e9,out=0;for(let i=0;i+1<D.length;i++){const a=D[i],c=D[i+1],u=c[0]-a[0],v=c[1]-a[1],t0=((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),t=clamp(t0,0,1);if(!i&&t0<-.02){out=1;continue;}if(i===D.length-2&&t0>1.02){out=2;continue;}const q=Math.hypot(x-a[0]-u*t,z-a[1]-v*t);if(q<d){d=q;RVB[0]=a[2]+(c[2]-a[2])*t;RVB[1]=(z-a[1])*u-(x-a[0])*v<0?-q:q;RVB[2]=a[5]+(c[5]-a[5])*t;RVB[3]=b;}}if(d<=m&&!(out===1&&RVB[2]<=D[1][5]+.01||out===2&&RVB[2]>=D[D.length-2][5]-.01))return RVB;}return null;}/* はしの先は、橋の上に数えない */
function rvDeck(x,z){if(!RVST.B)return -1e9;const r=rvOn(x,z,RVHW);return r&&!(r[3].H&&Math.abs(r[1])>r[3].H)&&!(r[3].hi&&dgnLow(r[3]))?r[0]:-1e9;}
function rvUnder(x,z){if(!RVST.B||!RVST.BR.length)return false;const r=rvOn(x,z,30);return !!r&&r[2]>9&&r[2]<r[3].L-9;}
// 欄干：橋の上から横へはみ出す量（橋の外なら null）
function rvRail(x,z,h,hx,hz){const r=rvOn(x,z,RVHW);if(!r||r[3].hi&&dgnLow(r[3])||r[2]<3||r[2]>r[3].L-3||r[3].H&&Math.abs(r[1])>r[3].H+1)return null;const lat=r[1],b=r[3],HW=b.H||RVHW;const q=b.D[clamp(Math.round(r[2]/(b.sp||4)),0,b.D.length-1)],c=Math.cos(h),s=Math.sin(h),e=Math.abs(-c*q[4]+s*q[3])*hx+Math.abs(s*q[4]+c*q[3])*hz;return Math.abs(lat)+Math.min(e,HW-2)-(HW-.5);}
function rvHit(x,z,h,hx,hz){if(!RVST.B&&!rvInit())return null;if(!rvQ(x,z)&&!RVST.BR.some(b=>Math.hypot(b.x-x,b.z-z)<b.L))return null;const a=rvIn(x,z,h,hx);if(a&&a>rvIn(VEH.x,VEH.z,VEH.h||0,hx))return'川（深くて入れません。街道の橋か、白いくいの並ぶ浅瀬を渡れます）';
  {const p=dgnHit(x,z,h,hx,hz);if(p)return p;}const r=rvRail(x,z,h,hx,hz);if(r!==null&&r>0){const o=rvRail(VEH.x,VEH.z,VEH.h||0,hx,hz);if(o!==null&&r>Math.max(0,o)+.005)return'橋の欄干';if(o===null&&VEH.y<rvDeck(x,z)-3)return'橋の下（低くて通れません）';}return null;}
// 地図に描く線 [x0,z0,x1,z1]
function rvLines(){if(!RVST.B&&!rvInit())return[];return RVST.LN||(RVST.LN=RVST.B.map(P=>{const L=[];for(let i=0;i+5<P.length;i+=5){const a=P[i],b=P[Math.min(P.length-1,i+5)];L.push([a.x,a.z,b.x,b.z]);}return L;}).concat(ctLines()));}
function rvFords(){if(!RVST.B&&!rvInit())return[];return RVST.FL||(RVST.FL=['A','S'].flatMap((k,b)=>RIVD[k].F.map(i=>RVST.B[b][i])));}

/* ---------- 形 ---------- */
const RVN=60; // 1つの区画の点の数（約480m）
// 水面の帯。vTx.x＝流れにそった長さ＋100、vTx.y＝横の位置（game.js の riverCol が、流れる水として描く）、kind＝.49 静か〜.42 白い急流
function rvWaterMesh(b,k){const P=RVST.B[b],i0=k*RVN,i1=Math.min(P.length-1,i0+RVN),T=[],OF=[-1,-.55,0,.55,1],dn=b===3||b===4?-.12:b===2?-.3:-.06*b;/* 囲む水路（3・4）を、出入りの流れより上に敷く */
  const V=(i,o)=>{const p=P[i],w=p.hw+1.8,x=p.x-p.tz*o*w,z=p.z+p.tx*o*w,lk=smooth01((i-P.length+46)/42)/* 湖の色へなじませる */,c=[Math.max(p.fd*.85,smooth01((Math.abs(o)-.45)/.55)),w/40,b>1?0:b?-lk:lk]/* 色ではなく、浅さ・幅・湖へのなじみ（色は game.js の riverCol が作る） */,sl=Math.max(p.sl,.02)/* 平らでも、流れの向きを面の向きに残す */,l=Math.hypot(sl,1),q=0;let dy=0;if(b>1){const L=rvQ(x,z),io=b===2||b===5;if(L)for(const r of L)if(r[0]!==b&&r[0]>1){const e=rvP(r,'hw')-r[1];c[0]*=1-smooth01((e+(io?6:4))/7);if(io)dy=Math.max(dy,1.1*smooth01((e-1)/4));}}/* 2本の水が重なる所は、浅い岸の色を出さず、出入りの流れを囲む水路の下へもぐらせる（波で上に出て、つぎ目が見えた） */return[x+p.tx*q*1.1,p.w+dn-dy+q*.5+(b?0:.3*smooth01((i-P.length+16)/8))-(P.length-1-i<[1,1,2][Math.round((Math.abs(o)-.1)*2)]?.9:0)/* 湖へ舌の形で消える */,z+p.tz*q*1.1,p.tx*sl/l,1/l,p.tz*sl/l,c[0],c[1],c[2],.49-.07*p.rp,p.L+100,.24+o*.08];};
  for(let i=i0;i<i1;i++)if(P[i].fw)rvFallWater(P,P[i].fw,T);for(let i=i0;i<i1;i++)if(!P[i].fz)for(let j=0;j<4;j++){const a=V(i,OF[j]),c=V(i,OF[j+1]),d=V(i+1,OF[j+1]),e=V(i+1,OF[j]);T.push(a,d,c,a,e,d);}
  const f={n:[0,1,0],c:[90,130,130],s:1,fc:[P[i0].x,P[i0].w,P[i0].z],rv:T,v:[]};return{faces:[f],cx:f.fc[0],cy:f.fc[1],cz:f.fc[2]};}
// 川の線にそった長さ s・横の位置 o の [x, z, 流れの向きx, 流れの向きz, 川の半分の幅, 番号, 端数]
function rvPos(P,f,s,o){let i=clamp(f.z-1+Math.floor((s-P[f.z-1].s)/8),0,P.length-2);while(i>0&&P[i].s>s)i--;while(i<P.length-2&&P[i+1].s<=s)i++;const a=P[i],c=P[i+1],t=(s-a.s)/(c.s-a.s||1);let u=a.tx+(c.tx-a.tx)*t,v=a.tz+(c.tz-a.tz)*t;const l=Math.hypot(u,v)||1;u/=l;v/=l;return[a.x+(c.x-a.x)*t-v*o,a.z+(c.z-a.z)*t+u*o,u,v,a.hw+(c.hw-a.hw)*t,i,t];}
const rvGy=(x,z)=>{const t=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=t;return h;};
// 落ちる水：上の川の面から、岩の段をなぞって滝つぼまで、切れ目のない1枚の布にする
function rvFallWater(P,f,T){const A=P[f.z-2],B=P[f.z+1],N=18,n=[],L0=A.L+100,LL=B.L-A.L;for(let j=0;j<=N;j++){const u=j/N*2-1,ow=u*(f.hw+1.2),lp=f.s+rvLip(f,ow),L=rvLed(f,ow).slice(),c=[],ad=(s,y,rp)=>{const e=rvPos(P,f,s,0),en=smooth01((s-A.s)/5)*smooth01((B.s-s)/5),g=1-en*(f.H>14?.3:.12)*clamp(.5+rvNo(y/9,f.sd,21)*1.3,0,1),w=(e[4]+1.8-en*1.5)*g,q=rvPos(P,f,s,u*w+en*rvNo(y/13,f.sd,22)*f.hw*(f.H>14?.3:.1));c.push([q[0],y-en*1.1*smooth01((Math.abs(u)-.72)/.28)/* 両はしは、岩の下へもぐらせる */,q[1],q[2],q[3],rp,w,s]);};
    const dn=-.06*f.b,y1=f.t-f.H*L[0],y2=y1-f.H*L[1],y3=f.u,th=.32,b=P[f.z-1];ad(A.s,A.w+dn,A.rp);ad((A.s+lp)/2,Math.max(f.t,Math.min(A.w,(A.w+f.t)/2)),.25);ad(lp-1.4,f.t,.55);ad(lp-.2,f.t-.04,.7);ad(lp+.45,f.t-.22,.9);
    const leap=(s0,ya,yb,run,last)=>{const h=ya-yb;run+=.55;for(const k of[.3,.62,.86])ad(s0+run*(.25+.75*Math.sqrt(k)),ya-h*k+.1,1);if(!last)ad(s0+run+.15,yb+th,1);};
    leap(lp,f.t,y1,.45+.25*u*u,0);ad(lp+L[3]-.1,y1+th*.8,1);leap(lp+L[3],y1,y2,.75,0);ad(lp+L[4]-.1,y2+th*.8,1);leap(lp+L[4],y2,y3,.6,1);
    const sb=lp+L[4]+1.25;ad(sb,y3-.05,1);ad(sb+1.8,y3+.12,.95);ad(sb+(Math.max(B.s,sb+3)-sb)*.5,y3+.02,.6);ad(Math.max(B.s,sb+2.4),B.w+dn,B.rp);if(c[c.length-1][7]>B.s+.01){for(const q of c)if(q[7]>B.s-.05&&q!==c[c.length-1]){}}
    const e=c[c.length-1];{const q=rvPos(P,f,B.s,u*(B.hw+1.8));e[0]=q[0];e[2]=q[1];}n.push(c);}
  const M=n[0].length;for(const c of n){c.l=[0];for(let k=1;k<M;k++)c.l.push(c.l[k-1]+Math.hypot(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1],c[k][2]-c[k-1][2]));}
  const V=(j,k)=>{const c=n[j],q=c[k],a=c[Math.max(0,k-1)],e=c[Math.min(M-1,k+1)],ds=Math.max(.15,(e[0]-a[0])*q[3]+(e[2]-a[2])*q[4]),sl=clamp((a[1]-e[1])/ds,.02,5),l=Math.hypot(sl,1),u=j/N*2-1;return[q[0],q[1],q[2],q[3]*sl/l,1/l,q[4]*sl/l,smooth01((Math.abs(u)-.45)/.55),q[6]/40,0,.49-.07*q[5],L0+LL*c.l[k]/c.l[M-1],.24+u*.08];};
  for(let j=0;j<N;j++)for(let k=0;k+1<M;k++){const a=V(j,k),c=V(j+1,k),d=V(j+1,k+1),e=V(j,k+1);T.push(a,d,c,a,e,d);}}
// 滝の岩：段の崖・棚・削り残しの岩・滝つぼ・崩れた角石。まわりの地面には、ふちを少し沈めてつなぐ
function rvFallMesh(f){const P=RVST.B[f.b],R=rng(f.sd*131+f.z),W=f.hw+rvFW(f),O=[],T=[],k=f.k;for(let o=0;o<W;){O.push(o);o+=o<f.hw+4?1.05:o<f.hw+10?1.6:2.6;}O.push(W,W+.6);const os=O.slice(1).reverse().map(v=>-v).concat(O),nf=f.H>16?7:5,G=[];
  const px=ldCol(f.x,f.zz,surfAt(f.x,f.zz),f.t,.95,4).map(v=>v*255),pw=ldCol(f.x,f.zz,surfAt(f.x,f.zz),f.t,.45,4).map(v=>v*255),rc=['#8f6a4b','#b58a60','#7c5a42','#a87a54','#94704f'].map(RKa);
  for(const o of os){const ed=Math.abs(o)>W,oo=ed?Math.sign(o)*W:o,lp=f.s+rvLip(f,oo),L=rvLed(f,oo).slice(),c=[],wet=1-smooth01((Math.abs(o)-f.hw-1)/7),ad=(s,y,z,ph)=>{const q=rvPos(P,f,s,oo);c.push({x:q[0]-(ed?0:0),y:ed?y-9:y,z:q[1],tx:q[2],tz:q[3],s,ph,wet,o});return q;},gy=s=>{const q=rvPos(P,f,s,oo);return rvGy(q[0],q[1]);};
    const fade=s=>Math.min(1,f.j0?9:(s-f.s0)/7,f.j1?9:(f.s1-s)/7,(W-Math.abs(oo))/7),bm=(s,q)=>{const e=clamp(fade(s),0,1),n=rvNo(oo/2.1+s/3.3,f.sd,11)*.5+rvNo(oo/5-s/6,f.sd,12)*.6;const iw=1-smooth01((Math.abs(oo)-f.hw+1.5)/3)/* 川の中では、岩の凹凸を水より上へ出さない（出すと、落ち口で水が切れて見えた） */;return lerp(f.H>14?-1.7:-.4,.12*(1-iw)+Math.min(n,iw>.4?.1:9)*(.35+.55*q)-iw*.12,smooth01(e));};
    const u=lp-.2-f.s0;for(const a of[0,.22,.42,.6,.75,.87,.95,1]){const s=f.s0+u*a;ad(s,gy(s)+bm(s,a),0,0);}
    let e0=lp;[[0,L[3]],[L[3],L[4]],[L[4],null]].forEach(([a,nx],j)=>{const s0=lp+a,ya=gy(s0-.12)+bm(s0-.1,1),yb0=gy(s0+.62),yb=yb0+bm(s0+.7,.6)*.6,h=Math.max(0,ya-yb),rn=.55;for(let i=1;i<=nf;i++){const v=i/nf,s=s0+rn*v,q=rvPos(P,f,s,oo),y=ya-h*v,ly=Math.floor(y/1.35+rvNo(oo/14,f.sd,13)*1.3),hd=rvNo(ly*2.9,f.sd,14),iw=1-smooth01((Math.abs(oo)-f.hw+1.5)/3),bg=h>1?(hd*.75+rvNo(oo/1.6,f.sd+ly*3,15)*.55-.55*smooth01((v-.62)/.3)*smooth01((h-2)/3)+(v<.25?.25:0))*smooth01((h-1)/2.5)*(i===nf?.3:1)*(1-.55*iw)+iw*(v>.12?1:.2)*smooth01((h-1.5)/3)*2.3*smooth01((rvNo(oo/3.1,f.sd,23)+.25*rvNo(oo/1.2,f.sd+ly*5,24)-.13)/.2)/* 滝の中に張り出す岩の柱：水が幾すじにも分かれる */*clamp((W-Math.abs(oo))/6,0,1):0;c.push({x:q[0]+q[2]*bg,y,z:q[1]+q[3]*bg,tx:q[2],tz:q[3],s,ph:h>1.8?1:0,wet,o,ly});if(ed)c[c.length-1].y-=9;}
      e0=s0+rn;if(nx!=null){const s=lp+nx-.18;ad(Math.max(e0+.05,(e0+s)/2),gy((e0+s)/2)+bm((e0+s)/2,.8),0,0);ad(Math.max(e0+.1,s),gy(s)+bm(s,.9)+.1,0,0);}});
    const v=f.s1-e0;for(const a of[.05,.12,.2,.3,.42,.56,.72,.87,1]){const s=e0+v*a;ad(s,gy(s)+bm(s,1-a),0,0);}G.push(c);}
  const n=G.length,m=G[0].length;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=G[Math.max(0,j-1)][i],b=G[Math.min(n-1,j+1)][i],c=G[j][Math.max(0,i-1)],d=G[j][Math.min(m-1,i+1)],u=[d.x-c.x,d.y-c.y,d.z-c.z],v=[b.x-a.x,b.y-a.y,b.z-a.z];let N=[u[2]*v[1]-u[1]*v[2],u[0]*v[2]-u[2]*v[0],u[1]*v[0]-u[0]*v[1]];if(N[1]<0&&!G[j][i].ph)N=N.map(q=>-q);const l=Math.hypot(...N)||1;G[j][i].n=N.map(q=>q/l);}
  const col=(p,ny)=>{const e=1-smooth01((Math.abs(p.o)-f.hw-5)/(rvFW(f)-11)),y=p.y/1.35+rvNo(p.o/14,f.sd,13)*1.3,i=Math.floor(y),r=rc[((i*7+f.sd)%5+5)%5],q=lerp3(lerp3(r,rc[1],.3+.3*rvNo(p.x/7,p.z/7,16)),pw,.3),st=smooth01((.86-ny)/.25),rk=clamp(Math.max(st,p.ph?1:0,(e-.25)*1.1+rvNo(p.x/6,p.z/6,17)*.7),0,1),c=lerp3(lerp3(px,pw,st),q,rk*smooth01(e*1.6)),w=p.wet*(p.y<f.t+1.2?1:.4);return[c.map(v=>v/255*(1-.42*w)*(p.ph?.93:1)),rk,w];};
  const tri=(a,b,c)=>{const u=[b.x-a.x,b.y-a.y,b.z-a.z],v=[c.x-a.x,c.y-a.y,c.z-a.z];let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...N);if(l<1e-4)return;N=N.map(q=>q/l);if(N[1]<-.0&&!(a.ph||b.ph||c.ph))N=N.map(q=>-q);for(const p of[a,b,c]){const g=a.ph||b.ph||c.ph?.25:.55,M=[0,1,2].map(q=>N[q]*(1-g)+p.n[q]*g),m=Math.hypot(...M)||1,[C,rk,w]=col(p,N[1]),gr=rk<.45&&N[1]>.8;T.push([p.x,p.y,p.z,M[0]/m,M[1]/m,M[2]/m,C[0],C[1],C[2],gr?.36+.05*w:.25,0,gr?.2:0]);}};
  for(let j=0;j+1<n;j++)for(let i=0;i+1<m;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];if((i+j)&1){tri(a,d,b);tri(d,c,b);}else{tri(a,d,c);tri(a,c,b);}}
  // 崩れた角石：滝つぼの両わきと落ち口、岸の棚の下にたまる
  const F=[],nb=Math.round(16+k*12);for(let i=0;i<nb;i++){const sd=R()<.5?-1:1,o=sd*(R()<.72?f.hw*(.55+R()*.75):R()*f.hw*.8),lp=f.s+rvLip(f,o),L=rvLed(f,o),s=i%5===0?lp-1-R()*6:Math.min(f.s1-1.5,lp+L[4]+.8+Math.pow(R(),1.5)*(9+k*6)),q=rvPos(P,f,s,o),z=(.35+Math.pow(R(),2)*1.7)*Math.min(1.7,.7+k*.45);cgBlock(F,R,q[0],rvGy(q[0],q[1])+z*.1,q[1],z,RKmul(rc[i%5],.72+R()*.3));}
  return[{faces:[{n:[0,1,0],c:[120,100,80],s:1,fc:[f.x,f.y,f.zz],rv:T,v:[]}],cx:f.x,cy:f.y,cz:f.zz},partOf(F)];}
// 橋：鋼の桁とトラスの手すり、石を積んだ橋台、太い橋脚
function rvBridgeMesh(o,far){if(o.mk)return o.mk(o,far);if(o.st)return rntBridgeMesh(o);const K=rkKit(4100+o.i),R=(K.sync=true,K.R),D=o.D,n=D.length-1,H=RVHW,ru='#8a4a34',st='#5b524b',sl='#8d8478',wd='#7d6650';const P=(q,v,y)=>{const p=D[q];return[p[0]-p[4]*v,p[2]+y,p[1]+p[3]*v];},ax=q=>{const p=D[q];return[[p[3],0,p[4]],[0,1,0],[-p[4],0,p[3]]];},gy=(x,z)=>{const t=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=t;return h;};
  for(let q=0;q<n;q++){const u=[D[q][0],-9e3,D[q][1]],c=RKmul(q%2?'#94836c':'#8c7b66',.92+R()*.14);
    K.face([P(q,-H,.02),P(q+1,-H,.02),P(q+1,H,.02),P(q,H,.02)],c,u);// 踏み板のつぎ目と、わだちの色
    for(const v of[-4.2,4.2])K.face([P(q,v-1.1,.05),P(q+1,v-1.1,.05),P(q+1,v+1.1,.05),P(q,v+1.1,.05)],RKmul(c,.82),u);
    for(const v of[-H-.35,H+.35]){const a=P(q,v,-.5),b=P(q+1,v,-.5);K.bar(a,b,.7,1.5,q%3?ru:RKmul(ru,.86));}
    for(const v of[-H*.5,0,H*.5])K.bar(P(q,v,-1.05),P(q+1,v,-1.05),.5,1.5,st);K.bar(P(q,-H-.3,-1.1),P(q,H+.3,-1.1),.35,.6,RKmul(st,.85));
    // 手すり：上と下の弦材と、斜めの骨
    for(const v of[-H-.3,H+.3]){K.bar(P(q,v,2.7),P(q+1,v,2.7),.34,.4,ru);K.bar(P(q,v,.9),P(q+1,v,.9),.14,.2,RKmul(ru,.8));K.bar(P(q,v,.2),P(q,v,2.7),.26,.26,RKmul(ru,.92));K.bar(P(q+(q%2),v,.25),P(q+1-(q%2),v,2.6),.17,.17,RKmul(ru,1.08));if(q%5===2){const a=ax(q);K.box(RKadd(P(q,v,3.05),a[2],0),a[0],a[1],a[2],.18,.32,.18,'#d8cbb0');}}}
  // 橋脚：約24mごと。水の底まで
  const m=Math.max(1,Math.round(o.L/26));for(let e=1;e<m;e++){const q=Math.round(e*n/m),a=ax(q);for(const v of[-H*.62,H*.62]){const c=P(q,v,0),g=Math.min(gy(c[0],c[2]),o.w)-4,y0=D[q][2]-1.8;if(y0-g<1)continue;K.tube([[c[0],g,c[2]],[c[0],y0,c[2]]],1.35,12,Math.max(2,Math.round((y0-g)/4)),t=>RKmul(sl,.9+.14*rkn(c[0]+t*9,c[2],5)));K.tube([[c[0],o.w-.6,c[2]],[c[0],o.w+.35,c[2]]],1.75,12,1,RKmul(sl,.7));}
    K.box(P(q,0,-2.15),a[0],a[1],a[2],1.5,.6,H*.86,RKmul(sl,.95),sl);K.bar(P(q,-H*.62,-3),P(q,H*.62,Math.max(-9,o.w+1.5-D[q][2])),.35,.35,st);K.bar(P(q,H*.62,-3),P(q,-H*.62,Math.max(-9,o.w+1.5-D[q][2])),.35,.35,st);}
  // 橋台：段に積んだ石と、縞の柱
  for(const q of[0,n]){const s=q?1:-1,a=ax(q);for(let r=0;r<5;r++)for(let v=-H-1;v<H+1;v+=2.6){const c=RKadd(P(q,v+1.3,-1.2-r*1.6),a[0],s*(.2)-s*r*.35);K.box(c,a[0],a[1],a[2],1.7,.78,1.24,RKmul(sl,.82+R()*.24));}
    for(const v of[-H-.9,H+.9]){for(let r=0;r<4;r++)K.box(P(q,v,-.4+r*1.1),a[0],a[1],a[2],.75,.55,.75,r%2?'#d8a63c':'#2a2624');K.box(P(q,v,4.05),a[0],a[1],a[2],.9,.16,.9,RKmul(st,.9));}}
  const EM=[],A=K.L;K.L=EM;for(const q of[0,n])for(const v of[-H-.9,H+.9])K.box(P(q,v,4.5),...ax(q),.26,.28,.26,'#ffd9a0');K.L=A;for(const j of K.jobs)j();return[partOf(K.F),partOf(EM,{em:1,glow:.5})];}
// 丸みのある川の岩（面を少しずつゆがめた、ひらたい玉）
function rvRock(K,c,s,fl,col){const R=K.R,n=7,a0=R()*6.2832,ex=.7+R()*.5,P=[[.92,.0],[.98,.42],[.56,.86]].map(([r,y],k)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*6.2832+k*.25,q=r*(.82+R()*.34);return[c[0]+Math.cos(a)*q*s*ex,c[1]+(y+(k?(R()-.5)*.2:-.5))*s*fl,c[2]+Math.sin(a)*q*s];})),t=[c[0]+(R()-.5)*s*.3,c[1]+s*fl*1.02,c[2]+(R()-.5)*s*.3],u=[c[0],c[1]-s,c[2]];
  for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<2;k++)K.face([P[k][i],P[k+1][i],P[k+1][j],P[k][j]],RKmul(col,k?1:.78),u);K.face([P[2][i],t,P[2][j]],RKmul(col,1.12),u);}}
/* 水ぎわの緑藻と、岸の低い植物（作者の指示 2026-12-28「川の周辺の大地に少しの砂漠の低層植物と緑藻を追加」）。
   どちらも川にそって群れになる所と、砂のままの所がある。塩湖の近くと、岩の急な谷では減らす */
const rvLush=(b,s,side)=>smooth01((fbm(s/58+b*31.7,side*7.3+b,7203,2)+.1)/.34),RVAE=[0,.6,1.2,1.9,2.7,3.6,4.6],RVAI=.3/* 膜のふちにする濃さ */;
// 緑藻：水ぎわのぬれた砂にはりつく薄い膜。点ごとに、その場の地面の色から緑へなじませる（ふちの線を見せない）。濃い所には小さな盛り上がり
function* rvAlgaeG(F,P,b,i,sd,sa,dry,R,gy,on){const N=6,M=RVAE.length,G=[],A=P[i],B=P[i+1];for(let k=0;k<=N;k++){const t=k/N,cx=lerp(A.x,B.x,t),cz=lerp(A.z,B.z,t);let tx=lerp(A.tx,B.tx,t),tz=lerp(A.tz,B.tz,t);const q=Math.hypot(tx,tz)||1;tx/=q;tz/=q;const hw=lerp(A.hw,B.hw,t),l=rvLush(b,lerp(A.s,B.s,t),sd)*(.35+.65*sa)*(.4+.6*dry),L=[];let g0=null,g1=null;
    for(let m=0;m<M;m++){const e=RVAE[m],o=(hw+e)*sd,x=cx-tz*o,z=cz+tx*o,n=fbm(x/3.1,z/3.1,7205,2)*1.5+vnoise(x/1.3,z/1.3,7207)*.4;let a=l<.03?0:m===M-1?-.3:clamp((l*1.2-e/4.6*.75+n-.1)*1.3,-1,1);if(a>0){const q=rvSal(x,z);if(q>0)a-=q*1.6;if(on(x,z)||kpDike(x,z)>-1e8)a=0;}L.push({x,z,e,a,n,y:0});}
    if(L.some(v=>v.a>RVAI)){const y0=gy(L[0].x,L[0].z),y9=gy(L[M-1].x,L[M-1].z),gc=m=>ldCol(L[m].x,L[m].z,surfAt(L[m].x,L[m].z),L[m].y,.95,4);for(const v of L)v.y=gy(v.x,v.z)+.03;g0=gc(1);g1=gc(M-1);const nx=-(y9-y0)/(RVAE[M-1]-RVAE[0]),h=Math.hypot(nx,1);for(const v of L){const c=lerp3(g0,g1,clamp(v.e/4.4,0,1)),gr=lerp3([.22,.33,.12],[.44,.49,.2],clamp(.35+v.n*.8+v.e*.09,0,1));v.v=[-tz*sd*nx/h,1/h,tx*sd*nx/h,...lerp3(c,gr,clamp(v.a*1.5-.05,0,.94)),.36+.07*Math.max(0,v.a)*(1-clamp(v.e/4,0,1))];}}
    G.push(L);yield;}
  for(let k=0;k<N;k++)for(let m=0;m+1<M;m++){const Q=[G[k][m],G[k+1][m],G[k+1][m+1],G[k][m+1]];if(Q.some(v=>!v.v))continue;
    for(const T of(k+m)%2?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){const V=[];for(let e=0;e<3;e++){const p=Q[T[e]],q=Q[T[(e+1)%3]],ip=p.a>=RVAI,iq=q.a>=RVAI,add=(x,y,z,v)=>V.push({p:[x,y,z],v});if(ip)add(p.x,p.y,p.z,p.v);if(ip!==iq){const t=(RVAI-p.a)/(q.a-p.a);add(lerp(p.x,q.x,t),lerp(p.y,q.y,t),lerp(p.z,q.z,t),p.v.map((c,n)=>c+(q.v[n]-c)*t));}}
      if(V.length<3)continue;const f=polyFace(V.map(v=>v.p),[90,100,50],[Q[0].x,-9999,Q[0].z]);if(!isFinite(f.n[0]))continue;f.vn=f.v.map(p=>V.find(v=>v.p[0]===p[0]&&v.p[2]===p[2]).v);f.dc=1;F.push(f);}
    if(Q[0].a>.75&&Q[2].a>.6&&R()<.4){const X=(Q[0].x+Q[2].x)/2,Z=(Q[0].z+Q[2].z)/2,y=gy(X,Z),w=.08+R()*.14,t=[X,y+w*.75,Z],o=R()*6,c=RKmix('#55703a','#7b8a46',R());for(let i=0;i<6;i++){const f=o+i*1.0472,g=f+1.0472;F.push(polyFace([[X+Math.cos(f)*w,y,Z+Math.sin(f)*w],t,[X+Math.cos(g)*w,y,Z+Math.sin(g)*w]],RKmul(c,.9+R()*.3),[X,y-.2,Z]));}}}}
// 地をはう多肉の草（塩気のある砂に生えるアッケシソウの仲間が手本。高さ0.1〜0.3m）：短い節のある茎が立って、緑の敷物になる。先は所々赤い
function rvHerb(F,R,x,z,r,gy){const rd=R()<.35,y0=gy(x,z);for(let i=0;i<24;i++){const a=i*2.4+R(),t=Math.sqrt((i+.5)/24),A=[Math.cos(a),Math.sin(a)],X=x+A[0]*t*r*.55,Z=z+A[1]*t*r*.55,Y=(t>.5?gy(X,Z):y0)-.03,h=r*(.62-.34*t+R()*.16),lx=A[0]*r*.5*t,lz=A[1]*r*.5*t,b=R()*3.14,w=r*(.075+R()*.035),c=RKmul(R()<.7?'#748a4a':'#929f5c',.78+.3*t+R()*.15),e=rd&&R()<.55?'#a5604c':RKmul(c,1.12);{const q=b,u=Math.cos(q)*w,v=Math.sin(q)*w,m=[X+lx*.45,Y+h*.62,Z+lz*.45];stLeaf(F,[[X-u*.6,Y,Z-v*.6],[X+u*.6,Y,Z+v*.6],[m[0]+u,m[1],m[2]+v],[m[0]-u,m[1],m[2]-v]],RKmul(c,.74),.7);stLeaf(F,[[m[0]-u,m[1],m[2]-v],[m[0]+u,m[1],m[2]+v],[X+lx,Y+h,Z+lz]],e,.7);}}}
function* rvLushG(F,P,b,i0,i1,sa,gy,on){const R=rng(7300+b*400+i0);for(let i=Math.max(i0,b===1?14:5);i<i1;i++){const p=P[i];if(p.fz||P[i+1].fz||p.fd>.05)continue;const dry=1-smooth01(p.st/.35);
  for(const sd of[-1,1]){const l=rvLush(b,p.s,sd),at=o=>{const t=(R()-.5)*8;return[p.x-p.tz*o*sd+p.tx*t,p.z+p.tx*o*sd+p.tz*t];},ok=(x,z)=>!on(x,z)&&rvSD(x,z)>1.2&&rvSal(x,z)<.1&&kpDike(x,z)<-1e8;yield;
    yield*rvAlgaeG(F,P,b,i,sd,sa,dry,R,gy,on);
    for(let e=Math.floor(l*2.9*(.3+.7*sa)*dry+R()*.55);e>0;e--){const o=1.8+Math.pow(R(),1.5)*14,[x,z]=at(p.hw+o);if(!ok(x,z))continue;const y=R();if(o<7?y<.72:y<.5)rvHerb(F,R,x,z,.4+R()*.5,gy);else{const k=y<.75?1:o<6||y<.85?0:3;STPL[k](F,R,x,gy(x,z),z,k===1?1.4+R()*.9:1.1+R()*.8,gy);}yield;}}}}
// ほとりの岩・草・浅瀬のくい（近くだけ）
function* rvBankG(b,k){const P=RVST.B[b],i0=k*RVN,i1=Math.min(P.length-1,i0+RVN),K=rkKit(5200+b*400+k),R=(K.sync=true,K.R),F=K.F,sa=b===1?1-smooth01((i0-P.length+500)/420):1,gy=(x,z)=>{const t=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=t;return h;},on=(x,z)=>roadDist(x,z)<15||rvOn(x,z,18);
  for(let i=Math.max(i0,b===1?14:1);i<i1;i++){if(!(i&1))yield;const p=P[i],W=o=>[p.x-p.tz*o+p.tx*(R()-.5)*8,p.z+p.tx*o+p.tz*(R()-.5)*8];if(p.fd>.05){if(p.fd>.9&&R()<.8)for(let e=0;e<5;e++){const[x,z]=W((R()*2-1)*(p.hw+3));rvRock(K,[x,gy(x,z),z],.2+R()*.35,.5,RKmul('#a08c72',.8+R()*.35));}continue;}
    if(!b&&i<5||p.fz)continue;const nr=p.st>.2?5:p.rp>.4?3:1;for(let e=0;e<nr;e++){const s=R()<.5?-1:1,o=s*(p.rp>.35&&R()<.6?R()*p.hw*.95:p.hw-2+R()*9),[x,z]=W(o);if(on(x,z))continue;const q=.3+Math.pow(R(),3)*(p.st>.2?4.2:p.rp>.35?2.4:1.3)*Math.min(1,p.hw/12);rvRock(K,[x,gy(x,z),z],q,.55+R()*.35,RKmix(RKmul(R()<.3?'#8a6f58':'#a5886a',.8+R()*.3),'#63803a',Math.abs(o)<p.hw+2.5?.38*rvLush(b,p.s,s)*sa*(1-rvSal(x,z)):0));}
    if(p.st>.2)continue;const ng=Math.round(2.4*(sa*.8+.12));for(let e=0;e<ng;e++){const s=R()<.5?-1:1,o=s*(p.hw+1.2+Math.pow(R(),1.6)*20),[x,z]=W(o),g=gy(x,z);if(on(x,z)||rvSD(x,z)<.8||rvSal(x,z)>.1)continue;const t=Math.abs(o)-p.hw;const y=t<6?R()<.75?0:2:R()<.45?3:R()<.5?1:0;STPL[y](F,R,x,g,z,y===1?1.4+R()*.8:t<6?1.7+R()*1.2:1.5+R()*1.1,gy,1);}}
  yield*rvLushG(F,P,b,i0,i1,sa,gy,on);
  for(const i of P.FD||RIVD[b?'S':'A'].F)if(i>=i0&&i<i1){const p=P[i];for(const s of[-1,1])for(let o=-p.hw-14;o<=p.hw+14;o+=7){const x=p.x-p.tz*o+p.tx*17*s,z=p.z+p.tx*o+p.tz*17*s,g=gy(x,z),h=Math.max(g,p.w-.2)+2.1+R()*.35,l=(R()-.5)*.35;K.tube([[x,g-1,z],[x+l,h,z+l*.6]],.13,7,2,'#ece4d2');K.box([x+l,h-.32,z+l*.6],[1,0,0],[0,1,0],[0,0,1],.16,.13,.16,'#c2452f');}}
  for(const j of K.jobs)j();return[partOf(F)];}
// 水の模様（256×256、つなぎ目なし）：RG＝波の傾き、B＝波の高さ、A＝泡のレース。とがった波を、流れを横切る向きを中心に、いろいろな向きで重ねる（砂の風紋の模様を使うと、布のひだに見えた）
function rvTex(){const N=256,n2=N*N;let sd=9137;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;},SN=new Float32Array(1024).map((_,i)=>Math.sin(i/1024*6.2832)),W=[];
  for(let k=0;k<34;k++){const f=2+Math.pow(k/33,1.5)*30,a=(R()+R()-1)*1.35;const x=Math.round(Math.cos(a)*f)||1,y=Math.round(Math.sin(a)*f);W.push([x*4,y*4,R()*1024|0,Math.pow(Math.hypot(x,y),-1.05)]);}
  const wx=new Float32Array(n2),wy=new Float32Array(n2),H=new Float32Array(n2);for(let y=0,q=0;y<N;y++)for(let x=0;x<N;x++,q++){wx[q]=(SN[(x*4+y*8+90)&1023]+SN[(y*12-x*4+400)&1023])*2.6;wy[q]=(SN[(x*8-y*4+700)&1023]+SN[(x*4+y*12+210)&1023])*2.6;}
  for(const[a,b,c,m]of W)for(let y=0,q=0;y<N;y++)for(let x=0;x<N;x++,q++)H[q]+=m*(1-Math.abs(SN[Math.round(a*(x+wx[q])+b*(y+wy[q])+c)&1023])*1.57);
  let mx=0;for(const v of H)mx=Math.max(mx,Math.abs(v));const F=new Float32Array(n2);for(const[C,g]of[[9,.5],[20,.32],[43,.18]]){const S=N/C,P=Array.from({length:C*C*2},()=>.1+R()*.8);for(let y=0,q=0;y<N;y++)for(let x=0;x<N;x++,q++){const X=(x+wx[q]*1.6)/S,Y=(y+wy[q]*1.6)/S,I=Math.floor(X),J=Math.floor(Y);let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const w=(((J+j)%C+C)%C*C+((I+i)%C+C)%C)*2,d=Math.hypot(I+i+P[w]-X,J+j+P[w+1]-Y);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}F[q]+=g*(1-Math.min(1,(d2-d1)*1.7));}}
  const D=new Uint8Array(n2*4),at=(x,y)=>H[((y+N)%N)*N+(x+N)%N];for(let y=0,q=0;y<N;y++)for(let x=0;x<N;x++,q++){D[q*4]=clamp(.5+(at(x-1,y)-at(x+1,y))/mx*1.7,0,1)*255;D[q*4+1]=clamp(.5+(at(x,y-1)-at(x,y+1))/mx*1.7,0,1)*255;D[q*4+2]=clamp(.5+H[q]/mx*.6,0,1)*255;D[q*4+3]=clamp(F[q],0,1)*255;}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(gl.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}
// 水面をまとめて描く。その間だけ、10番（uN3）を水の模様に替える
function rvWaterDraw(L,WM){if(!L.length||!LAND.wt)return;gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,LAND.wt);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(0,-16);/* 遠くから見ると、すぐ下の川底と奥行きの差がつかず、川が途切れて見えた */for(const m of L)drawMesh(m,WM);gl.polygonOffset(1,1);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,LAND.n3);gl.activeTexture(gl.TEXTURE0);}
function rvDraw(WM){if(TC.on||!rvInit())return;/* 試験場では、荒野の川を描かない */const LQ=[1,.8,.6][2-(LAND.q!=null?LAND.q:2)]||1;let bud=2,job=1;const NW=[],WL=[];/* まだ形のない所は、近い順に作る（遠い所から作ると、そばの川が乾いて見えた） */for(let b=0;b<RVST.B.length;b++){const P=RVST.B[b],N=Math.ceil((P.length-1)/RVN);for(let k=0;k<N;k++){const a=P[k*RVN],c=P[Math.min(P.length-1,(k+.5)*RVN|0)],d=Math.max(0,Math.hypot(c.x-VEH.x,c.z-VEH.z)-250),id=b*1000+k;let m=RVST.M.get(id);
      if(d>7200){if(m&&d>8000){if(m.w)freeMesh(m.w);if(m.d)freeMesh(m.d);RVST.M.delete(id);}continue;}
      if(!m){NW.push([d,b,k,id]);continue;}if(m.w)WL.push(m.w);
      if(d<340*LQ){if(!m.d&&job){job=0;const j=m.j||(m.j=rvBankG(b,k)),t0=performance.now();let r;do r=j.next();while(!r.done&&performance.now()-t0<3);if(r.done){m.j=null;m.d=fillMesh(mkMesh(),r.value,{});}}}else if(m.d&&d>700){freeMesh(m.d);m.d=null;}
      if(m.d&&d<420*LQ)drawMesh(m.d,WM);}}
  NW.sort((a,b)=>a[0]-b[0]);for(const[d,b,k,id]of NW){if(bud<=0&&d>900)break;bud--;const q=rvWaterMesh(b,k),m={w:q?fillMesh(mkMesh(),[q],{}):null};RVST.M.set(id,m);if(m.w)WL.push(m.w);}
  for(const P of RVST.B)for(const f of P.F){const d=Math.hypot(f.x-VEH.x,f.zz-VEH.z);if(d>(f.H>16?3400:2300)*LQ){if(f.m&&d>4000){freeMesh(f.m);f.m=null;}continue;}if(!f.m){if(!job&&d>500)continue;job=0;f.m=fillMesh(mkMesh(),rvFallMesh(f),{});}drawMesh(f.m,WM);}
  kflDraw(WM,WL);ctDraw(WL);hrtDraw(WM);rvWaterDraw(WL,WM);
  for(const o of RVST.BR){const d=Math.hypot(o.x-VEH.x,o.z-VEH.z);const fr=o.hi&&d>o.L/2+(o.fr?260:340)?1:0;/* 谷の高い橋は、離れたら軽い形（js/valley.js） */if(d>4200||o.m&&o.hi&&o.fr!==fr&&bud>0){if(o.m){freeMesh(o.m);o.m=null;}if(d>4200)continue;}if(d<4000){if(!o.m){if(bud<=0)continue;bud=0;o.fr=fr;o.m=fillMesh(mkMesh(),rvBridgeMesh(o,fr),{});LAND.dirty=1;}drawMesh(o.m,WM);}}}
function rvCast(dr,R){if(RVST.B)for(const P of RVST.B)for(const f of P.F)if(f.m&&Math.hypot(f.x-VEH.x,f.zz-VEH.z)<R+40)dr(f.m);for(const o of RVST.BR)if(o.m&&Math.hypot(o.x-VEH.x,o.z-VEH.z)<R+o.L)dr(o.m);}
