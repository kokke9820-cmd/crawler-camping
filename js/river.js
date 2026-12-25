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
    for(const[i,H]of D.K){for(let k=-6;k<=9;k++){const p=P[i+k];if(!p)continue;const q=1-smooth01((Math.abs(k)-2)/5);p.st=Math.max(p.st,q*Math.min(1,H/30+.35));p.rp=Math.max(p.rp,k<0?q*.7:1-smooth01((k-3)/6));}for(let k=-3;k<=3;k++)if(P[i+k])P[i+k].hw*=1-.05*(4-Math.abs(k));}
    for(const i of D.F)for(let k=-6;k<=6;k++){const p=P[i+k];if(!p)continue;const q=1-smooth01((Math.abs(k)-2.6)/2.4);p.fd=Math.max(p.fd,q);p.hw*=1+.22*q;}
    for(const p of P)p.dp=lerp(lerp(2.7,7,p.st),.38,p.fd);return P;});
  // ます目ごとに、効く範囲の番号（枝ごとに初め・終わりの区間を分けて持つ）
  const C=new Map();B.forEach((P,b)=>{P.forEach((p,i)=>{const r=Math.ceil(RVR/RVCEL),X=Math.floor(p.x/RVCEL),Z=Math.floor(p.z/RVCEL);for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const k=(X+a)*4096+Z+c;let l=C.get(k);if(!l)C.set(k,l=[]);const e=l[l.length-1];if(e&&e[0]===b&&i-e[2]<=9)e[2]=i;else l.push([b,i,i]);}});});
  RVST.C=C;RVST.B=B;rvBridges();RVST.busy=0;return true;}
// いちばん近い所：枝ごとに [枝, 距離, 番号, 端数]（なければ null）
const RVQ=[[0,0,0,0],[1,0,0,0]],RVE=[];
function rvQ(x,z){if(!RVST.B&&!rvInit())return null;const L=RVST.C.get(Math.floor(x/RVCEL)*4096+Math.floor(z/RVCEL));if(!L)return null;RVE.length=0;
  for(let b=0;b<2;b++){const P=RVST.B[b];let m=1e18,j=-1;for(const e of L){if(e[0]!==b)continue;for(let i=e[1];;i+=3){if(i>e[2])i=e[2];const p=P[i],q=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(q<m){m=q;j=i;}if(i>=e[2])break;}}if(j<0)continue;
    let d=1e9,k=0,t=0;for(let i=Math.max(0,j-4);i<Math.min(P.length-1,j+4);i++){const a=P[i],c=P[i+1],u=c.x-a.x,v=c.z-a.z,f=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1),0,1),e=Math.hypot(x-a.x-u*f,z-a.z-v*f);if(e<d){d=e;k=i;t=f;}}
    if(d<RVR){const r=RVQ[b];r[1]=d;r[2]=k;r[3]=t;RVE.push(r);}}
  return RVE.length?RVE:null;}
const rvP=(r,k)=>{const P=RVST.B[r[0]],a=P[r[2]][k];return a+(P[r[2]+1][k]-a)*r[3];};
// 水ぎわまでの距離（−は水の中）
function rvSD(x,z){const L=rvQ(x,z);if(!L)return 1e9;let m=1e9;for(const r of L)m=Math.min(m,r[1]-rvP(r,'hw'));return m;}
// 岩を置かない所：川と、浅瀬の出入り口
const rvKeep=(x,z,rr)=>rvSD(x,z)<rr+9||rvFords().some(p=>Math.hypot(p.x-x,p.z-z)<rr+62);
const rvMin=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k/4;};
function rvGround(x,z,h){const L=rvQ(x,z);if(!L)return h;const n1=fbm(x/64,z/64,7101,2),n2=fbm(x/23,z/23,7103,2),lk=lakeSDw(x,z);let G=null;
  for(const r of L){const w=rvP(r,'w'),hw=rvP(r,'hw'),st=rvP(r,'st'),fd=rvP(r,'fd'),e=r[1]-hw-n2*1.6*(1-fd),k=(1-smooth01((e-45)/30))*(1-st)*smooth01((lk+20)/60)*(r[0]||r[2]||r[3]?1:0)/* 川の始まりより上手（ガルナの川の中）は持ち上げない */,lv=w+1.3-Math.max(0,e-14)*.1;if(k>0&&lv>h)h+=(lv-h)*k;
    const s0=lerp(.34,.14,fd),q=lerp(6,10,fd);let g;if(e<=q)g=w+Math.max(-rvP(r,'dp'),e*s0);else{const f=(5+16*clamp(.5+n1,0,1))*(1-fd)*(1-st),a=e-q;g=w+q*s0+Math.min(a,f)*.05+Math.max(0,a-f)*lerp(lerp(.40+.22*n1+.1*n2,1.45,st),.15,fd);}
    G=G===null?g:rvMin(G,g,1.5);}
  return G>h+3?h:rvMin(h,G,Math.min(3,Math.abs(G-h)+1.2));}
// 粗い地面は、川の帯のまわりを水面より下に敷く（点が川幅より粗いと、水面が地面にかくれるため）
function rvLow(x,z,S,h){const L=rvQ(x,z);if(L)for(const r of L)if(r[1]<rvP(r,'hw')+S*1.45)h=Math.min(h,rvP(r,'w')-1.3-Math.min(40,S*1.1*Math.max(0,rvP(r,'sl'))));return h;}
// 川のほとりの色：ぬれた砂と、細い緑の帯。塩湖の近くと急な谷では緑をへらす
function rvTint(x,z,c){const L=rvQ(x,z);if(!L)return c;for(const r of L){const e=r[1]-rvP(r,'hw'),st=rvP(r,'st'),P=RVST.B[r[0]],sa=r[0]?1-smooth01((r[2]-P.length+500)/420):1,n=fbm(x/38,z/38,7107,3),k=(1-smooth01((e-16-n*46)/34))*(.62+n*.7)*(1-st)*lerp(.22,1,sa);
    if(k>0&&e>1)c=lerp3(c,n>.1?[112,130,66]:[142,146,82],Math.min(.86,k)*smooth01((e-1)/4));if(e<5)c=lerp3(c,sa<.4?[196,184,160]:[112,88,64],(1-smooth01((e-1.5)/3.5))*.8);if(st>.1)c=lerp3(c,[112,86,66],Math.min(1,st*1.5)*(1-smooth01((e-6-n*20)/16))*.75);/* 滝のわきは、しぶきでぬれた暗い岩 */}return c;}
// 砂丘の風紋・ひび割れをどれだけ消すか
function rvDamp(x,z){const L=rvQ(x,z);if(!L)return 0;let k=0;for(const r of L)k=Math.max(k,1-smooth01((r[1]-rvP(r,'hw')-12)/50));return k;}
// 車両が入れない深い水か（橋の上と浅瀬は入れる）
function rvWater(x,z){const L=rvQ(x,z);if(!L)return false;for(const r of L)if(r[1]<rvP(r,'hw')-2&&rvP(r,'fd')<.5)return rvDeck(x,z)<-1e8;return false;}
// 車両の前・真ん中・後ろのうち、深い水に入っている数
function rvIn(x,z,h,hx){const c=Math.cos(h)*hx*.8,s=Math.sin(h)*hx*.8;return(rvWater(x,z)?1:0)+(rvWater(x+c,z+s)?1:0)+(rvWater(x-c,z-s)?1:0);}
// 水の中にいたら（古いセーブ・地図で飛んだとき・とび越えそこねたとき）、近い岸へ出す
function rvOut(){if(typeof VEH==='undefined'||!rvWater(VEH.x,VEH.z))return false;const L=rvQ(VEH.x,VEH.z);if(!L)return false;const r=L.reduce((a,b)=>a[1]<b[1]?a:b),P=RVST.B[r[0]],p=P[r[2]],b=r[0],i=r[2];const g=(VEH.x-p.x)*-p.tz+(VEH.z-p.z)*p.tx<0?-1:1;
  for(const s of[g,-g])for(let o=p.hw+14;o<90;o+=8){const x=p.x-p.tz*o*s,z=p.z+p.tx*o*s;if(rvSD(x,z)<8)continue;VEH.x=x;VEH.z=z;VEH.v=0;VEH.tip=null;VEH.stuck=null;VEH.y=groundH(x,z);if(typeof recenterTerrain==='function')recenterTerrain();return true;}return false;}
// ---- 街道の橋 ----
function rvBridges(){RVST.BR=[];const o=TERDRAW;TERDRAW=true;['A','S'].forEach((k,b)=>{for(const[i,ri,si]of RIVD[k].X){const R=MAP.roads[ri],P=RVST.B[b],c=P[i],run=[],F=[];
    // 道にそって、川の両がわへ約110mずつたどる
    const walk=(j,d)=>{let l=0;const L=[];while(l<130&&R[j]){const s=R[j];L.push(d>0?[s[2],s[3],s[5]]:[s[0],s[1],s[4]]);l+=Math.hypot(s[2]-s[0],s[3]-s[1]);j+=d;}return L;};const Q=walk(si-1,-1).reverse();Q.push([R[si][0],R[si][1],R[si][4]]);Q.push(...walk(si,1));
    for(let q=0;q+1<Q.length;q++){const a=Q[q],e=Q[q+1],n=Math.max(1,Math.round(Math.hypot(e[0]-a[0],e[1]-a[1])/4));for(let u=0;u<n;u++)run.push([0,1,2].map(m=>a[m]+(e[m]-a[m])*u/n));}
    let m=0,md=1e9;run.forEach((p,q)=>{const d=Math.hypot(p[0]-c.x,p[1]-c.z);if(d<md){md=d;m=q;}});const open=q=>{const p=run[q],a=run[Math.max(0,q-1)],e=run[Math.min(run.length-1,q+1)],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/l,nz=(e[0]-a[0])/l;return[-9,0,9].some(v=>groundH(p[0]+nx*v,p[1]+nz*v)<p[2]-.7);};
    let a=m,e=m;while(a>1&&open(a-1))a--;while(e<run.length-2&&open(e+1))e++;a=Math.max(0,a-2);e=Math.min(run.length-1,e+2);const D=run.slice(a,e+1);if(D.length<4)continue;
    // 橋の高さは、両はしを結ぶ線より下げない（少しそる）
    const n=D.length-1,y0=D[0][2],y1=D[n][2];D.forEach((p,q)=>{const t=q/n;p[2]=Math.max(p[2],y0+(y1-y0)*t)+Math.sin(t*Math.PI)*.5;});let L=0;D.forEach((p,q)=>{if(q)L+=Math.hypot(p[0]-D[q-1][0],p[1]-D[q-1][1]);const u=D[Math.max(0,q-1)],v=D[Math.min(n,q+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;p[3]=(v[0]-u[0])/l;p[4]=(v[1]-u[1])/l;p[5]=L;});
    RVST.BR.push({D,L,x:(D[0][0]+D[n][0])/2,z:(D[0][1]+D[n][1])/2,w:c.w,b,i});}});TERDRAW=o;}
// 橋の上の [高さ, 真ん中からの横のずれ, はしからの長さ]
const RVB=[0,0,0,null];
function rvOn(x,z,m){for(const b of RVST.BR){if(Math.abs(b.x-x)>b.L/2+20||Math.abs(b.z-z)>b.L/2+20)continue;const D=b.D;let d=1e9,out=0;for(let i=0;i+1<D.length;i++){const a=D[i],c=D[i+1],u=c[0]-a[0],v=c[1]-a[1],t0=((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),t=clamp(t0,0,1);if(!i&&t0<-.02){out=1;continue;}if(i===D.length-2&&t0>1.02){out=2;continue;}const q=Math.hypot(x-a[0]-u*t,z-a[1]-v*t);if(q<d){d=q;RVB[0]=a[2]+(c[2]-a[2])*t;RVB[1]=(z-a[1])*u-(x-a[0])*v<0?-q:q;RVB[2]=a[5]+(c[5]-a[5])*t;RVB[3]=b;}}if(d<=m&&!(out===1&&RVB[2]<=D[1][5]+.01||out===2&&RVB[2]>=D[D.length-2][5]-.01))return RVB;}return null;}/* はしの先は、橋の上に数えない */
function rvDeck(x,z){if(!RVST.B)return -1e9;const r=rvOn(x,z,RVHW);return r?r[0]:-1e9;}
function rvUnder(x,z){if(!RVST.B||!RVST.BR.length)return false;const r=rvOn(x,z,30);return !!r&&r[2]>9&&r[2]<r[3].L-9;}
// 欄干：橋の上から横へはみ出す量（橋の外なら null）
function rvRail(x,z,h,hx,hz){const r=rvOn(x,z,RVHW);if(!r||r[2]<3||r[2]>r[3].L-3)return null;const lat=r[1],b=r[3];const q=b.D[clamp(Math.round(r[2]/4),0,b.D.length-1)],c=Math.cos(h),s=Math.sin(h),e=Math.abs(-c*q[4]+s*q[3])*hx+Math.abs(s*q[4]+c*q[3])*hz;return Math.abs(lat)+Math.min(e,RVHW-2)-(RVHW-.5);}
function rvHit(x,z,h,hx,hz){if(!RVST.B&&!rvInit())return null;if(!rvQ(x,z)&&!RVST.BR.some(b=>Math.hypot(b.x-x,b.z-z)<b.L))return null;const a=rvIn(x,z,h,hx);if(a&&a>rvIn(VEH.x,VEH.z,VEH.h||0,hx))return'川（深くて入れません。街道の橋か、白いくいの並ぶ浅瀬を渡れます）';
  const r=rvRail(x,z,h,hx,hz);if(r!==null&&r>0){const o=rvRail(VEH.x,VEH.z,VEH.h||0,hx,hz);if(o!==null&&r>Math.max(0,o)+.005)return'橋の欄干';if(o===null&&VEH.y<rvDeck(x,z)-3)return'橋の下（低くて通れません）';}return null;}
// 地図に描く線 [x0,z0,x1,z1]
function rvLines(){if(!RVST.B&&!rvInit())return[];return RVST.LN||(RVST.LN=RVST.B.map(P=>{const L=[];for(let i=0;i+5<P.length;i+=5){const a=P[i],b=P[Math.min(P.length-1,i+5)];L.push([a.x,a.z,b.x,b.z]);}return L;}));}
function rvFords(){if(!RVST.B&&!rvInit())return[];return RVST.FL||(RVST.FL=['A','S'].flatMap((k,b)=>RIVD[k].F.map(i=>RVST.B[b][i])));}

/* ---------- 形 ---------- */
const RVN=60; // 1つの区画の点の数（約480m）
// 水面の帯。vTx.x＝流れにそった長さ＋100、vTx.y＝横の位置（game.js の riverCol が、流れる水として描く）、kind＝.49 静か〜.42 白い急流
function rvWaterMesh(b,k){const P=RVST.B[b],i0=k*RVN,i1=Math.min(P.length-1,i0+RVN),T=[],OF=[-1,-.55,0,.55,1],dn=b?-.06:0;
  const V=(i,o)=>{const p=P[i],w=p.hw+1.8,x=p.x-p.tz*o*w,z=p.z+p.tx*o*w,lk=smooth01((i-P.length+46)/42)/* 湖の色へなじませる */,c=[Math.max(p.fd*.85,smooth01((Math.abs(o)-.45)/.55)),w/40,b?-lk:lk]/* 色ではなく、浅さ・幅・湖へのなじみ（色は game.js の riverCol が作る） */,sl=Math.max(p.sl,.02)/* 平らでも、流れの向きを面の向きに残す */,l=Math.hypot(sl,1),q=p.st>.2&&p.sl>.2?1:0;return[x+p.tx*q*1.1,p.w+dn+q*.5+(b?0:.3*smooth01((i-P.length+16)/8))-(P.length-1-i<[1,1,2][Math.round((Math.abs(o)-.1)*2)]?.9:0)/* 湖へ舌の形で消える */,z+p.tz*q*1.1,p.tx*sl/l,1/l,p.tz*sl/l,c[0],c[1],c[2],.49-.07*p.rp,p.L+100,.24+o*.08];};
  for(let i=i0;i<i1;i++)for(let j=0;j<4;j++){const a=V(i,OF[j]),c=V(i,OF[j+1]),d=V(i+1,OF[j+1]),e=V(i+1,OF[j]);T.push(a,d,c,a,e,d);}
  const f={n:[0,1,0],c:[90,130,130],s:1,fc:[P[i0].x,P[i0].w,P[i0].z],rv:T,v:[]};return{faces:[f],cx:f.fc[0],cy:f.fc[1],cz:f.fc[2]};}
// 橋：鋼の桁とトラスの手すり、石を積んだ橋台、太い橋脚
function rvBridgeMesh(o){const K=rkKit(4100+o.i),R=(K.sync=true,K.R),D=o.D,n=D.length-1,H=RVHW,ru='#8a4a34',st='#5b524b',sl='#8d8478',wd='#7d6650';const P=(q,v,y)=>{const p=D[q];return[p[0]-p[4]*v,p[2]+y,p[1]+p[3]*v];},ax=q=>{const p=D[q];return[[p[3],0,p[4]],[0,1,0],[-p[4],0,p[3]]];},gy=(x,z)=>{const t=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=t;return h;};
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
// ほとりの岩・草・浅瀬のくい（近くだけ）
function* rvBankG(b,k){const P=RVST.B[b],i0=k*RVN,i1=Math.min(P.length-1,i0+RVN),K=rkKit(5200+b*400+k),R=(K.sync=true,K.R),F=K.F,sa=b?1-smooth01((i0-P.length+500)/420):1,gy=(x,z)=>{const t=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=t;return h;},on=(x,z)=>roadDist(x,z)<15||rvOn(x,z,18);
  for(let i=Math.max(i0,b?14:1);i<i1;i++){if(!(i&1))yield;const p=P[i],W=o=>[p.x-p.tz*o+p.tx*(R()-.5)*8,p.z+p.tx*o+p.tz*(R()-.5)*8];if(p.fd>.05){if(p.fd>.9&&R()<.8)for(let e=0;e<5;e++){const[x,z]=W((R()*2-1)*(p.hw+3));rvRock(K,[x,gy(x,z),z],.2+R()*.35,.5,RKmul('#a08c72',.8+R()*.35));}continue;}
    if(!b&&i<5)continue;const nr=p.st>.2?5:p.rp>.4?3:1;for(let e=0;e<nr;e++){const s=R()<.5?-1:1,o=s*(p.rp>.35&&R()<.6?R()*p.hw*.95:p.hw-2+R()*9),[x,z]=W(o);if(on(x,z))continue;const q=.3+Math.pow(R(),3)*(p.st>.2?4.2:p.rp>.35?2.4:1.3)*Math.min(1,p.hw/12);rvRock(K,[x,gy(x,z),z],q,.55+R()*.35,RKmul(R()<.3?'#8a6f58':'#a5886a',.8+R()*.3));}
    if(p.st>.2)continue;const ng=Math.round(2.4*(sa*.8+.12));for(let e=0;e<ng;e++){const s=R()<.5?-1:1,o=s*(p.hw+1.2+Math.pow(R(),1.6)*20),[x,z]=W(o),g=gy(x,z);if(on(x,z)||rvSD(x,z)<.8)continue;const t=Math.abs(o)-p.hw;const y=t<6?R()<.75?0:2:R()<.45?3:R()<.5?1:0;STPL[y](F,R,x,g,z,y===1?1.4+R()*.8:t<6?1.7+R()*1.2:1.5+R()*1.1,gy);}}
  for(const i of RIVD[b?'S':'A'].F)if(i>=i0&&i<i1){const p=P[i];for(const s of[-1,1])for(let o=-p.hw-14;o<=p.hw+14;o+=7){const x=p.x-p.tz*o+p.tx*17*s,z=p.z+p.tx*o+p.tz*17*s,g=gy(x,z),h=Math.max(g,p.w-.2)+2.1+R()*.35,l=(R()-.5)*.35;K.tube([[x,g-1,z],[x+l,h,z+l*.6]],.13,7,2,'#ece4d2');K.box([x+l,h-.32,z+l*.6],[1,0,0],[0,1,0],[0,0,1],.16,.13,.16,'#c2452f');}}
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
function rvWaterDraw(L,WM){if(!L.length||!LAND.wt)return;gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,LAND.wt);gl.activeTexture(gl.TEXTURE0);for(const m of L)drawMesh(m,WM);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,LAND.n3);gl.activeTexture(gl.TEXTURE0);}
function rvDraw(WM){if(!rvInit())return;const LQ=[1,.8,.6][2-(LAND.q!=null?LAND.q:2)]||1;let bud=2,job=1;const NW=[],WL=[];/* まだ形のない所は、近い順に作る（遠い所から作ると、そばの川が乾いて見えた） */for(let b=0;b<2;b++){const P=RVST.B[b],N=Math.ceil((P.length-1)/RVN);for(let k=0;k<N;k++){const a=P[k*RVN],c=P[Math.min(P.length-1,(k+.5)*RVN|0)],d=Math.max(0,Math.hypot(c.x-VEH.x,c.z-VEH.z)-250),id=b*1000+k;let m=RVST.M.get(id);
      if(d>7200){if(m&&d>8000){if(m.w)freeMesh(m.w);if(m.d)freeMesh(m.d);RVST.M.delete(id);}continue;}
      if(!m){NW.push([d,b,k,id]);continue;}if(m.w)WL.push(m.w);
      if(d<340*LQ){if(!m.d&&job){job=0;const j=m.j||(m.j=rvBankG(b,k)),t0=performance.now();let r;do r=j.next();while(!r.done&&performance.now()-t0<3);if(r.done){m.j=null;m.d=fillMesh(mkMesh(),r.value,{});}}}else if(m.d&&d>700){freeMesh(m.d);m.d=null;}
      if(m.d&&d<420*LQ)drawMesh(m.d,WM);}}
  NW.sort((a,b)=>a[0]-b[0]);for(const[d,b,k,id]of NW){if(bud<=0&&d>900)break;bud--;const q=rvWaterMesh(b,k),m={w:q?fillMesh(mkMesh(),[q],{}):null};RVST.M.set(id,m);if(m.w)WL.push(m.w);}
  rvWaterDraw(WL,WM);
  for(const o of RVST.BR){const d=Math.hypot(o.x-VEH.x,o.z-VEH.z);if(d>4200){if(o.m){freeMesh(o.m);o.m=null;}continue;}if(d<4000){if(!o.m){if(bud<=0)continue;bud=0;o.m=fillMesh(mkMesh(),rvBridgeMesh(o),{});LAND.dirty=1;}drawMesh(o.m,WM);}}}
function rvCast(dr,R){for(const o of RVST.BR)if(o.m&&Math.hypot(o.x-VEH.x,o.z-VEH.z)<R+o.L)dr(o.m);}
