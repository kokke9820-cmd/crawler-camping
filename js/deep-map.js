'use strict';
/* ==== クラーゾの大空洞：形と描き方（作者の決定 2026-12-28。章の決まりは 決まり/旅と仕事と乗組員と音.md の「クラーゾの大空洞」） ====
   荒野とは別の場所。4つの場所が、奥へ向かって（u の向き）1本につながる：古い坑道 → 柱の間 →（石の扉と、人だけが通れる割れ目）→ 結晶の大広間
   ・岩の形は「その点が岩からどれだけ離れているか」の表（DPSD）を1つだけ作り、見える面・車両の当たり・弾の当たり・カメラ・クラガリワタリの足場の全部で使う。見える形と当たりがずれない
   ・座標：u＝奥へ、v＝右へ、y＝その場所の床からの高さ。床の高さは dpBase(u)。世界の座標とは DPZ.x0・z0・h0 だけずれる */
const DPZ={on:false,ok:false,LEN:462,WID:140,x0:0,z0:0,h0:-400,S:1.25,Y0:-3,door:0,fight:false,won:false};
const DPN=[Math.round(DPZ.LEN/DPZ.S)+1,Math.round(37/DPZ.S)+1,Math.round(DPZ.WID/DPZ.S)+1];let DPSD=null;
/* ---- 間取り ---- 広間：[u,v,奥行きの半分,幅の半分,天井の高さ]。道：[点の列,幅の半分,高さ,岩肌の荒さ] */
const DPH=[[22,0,17,13,10],[165,0,69,53,27],[362,0,79,58,27],[246,31,6,5,6.5]];
const DPT=[[[[22,0],[46,8],[72,-6],[102,0]],7,8.8,.45],[[[58,6],[66,16],[74,25]],4.6,6.4,.6],[[[224,-14],[256,-20],[296,-8]],6.6,9,.5],[[[218,22],[234,34],[246,31],[260,37],[276,22],[280,-8]],1.7,6.2,.3]];
// 柱：[u,v,太さ,広間の番号]
const DPP=[[128,-20,5],[134,20,5.5],[160,-34,6],[164,3,7],[170,35,5.5],[197,-17,6.5],[199,20,6],[328,-24,5.5],[334,25,5.5],[366,-3,7],[372,-40,5],[377,39,5],[405,-21,6],[403,23,6]].map((p,i)=>({u:p[0],v:p[1],r:p[2],h:i<7?1:2,hp:1}));
const DPDOOR={u:256,v:-20,hu:1.1,hv:8,H:9.5,a:-.02}; // 石の扉
const dpBase=u=>-7*smooth01((u-30)/65)*1-7*smooth01((u-232)/52);
const dpBump=(u,v)=>.34*fbm(u/11,v/11,771,2)+.1*fbm(u/2.6,v/2.6,775,1);
/* ---- 岩からの離れぐあいの表 ---- */
const dpSm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
function dpSeg(P,u,v){let b=1e9;for(let i=0;i<P.length-1;i++){const[a,c]=P[i],dx=P[i+1][0]-a,dz=P[i+1][1]-c,t=clamp(((u-a)*dx+(v-c)*dz)/(dx*dx+dz*dz),0,1);b=Math.min(b,(u-a-dx*t)**2+(v-c-dz*t)**2);}return Math.sqrt(b);}
function* dpField(){const[NX,NY,NZ]=DPN,S=DPZ.S,F=new Float32Array(NX*NY*NZ),n3=(x,y,z)=>fbm(x+y*.71,z-y*.63,911,2)+fbm(x*.8+7,y*1.3+z*.2,913,2)*.7;
 for(let k=0;k<NZ;k++){if(!(k&3))yield k/NZ*.45;for(let i=0;i<NX;i++){const u=i*S,v=k*S-DPZ.WID/2,g=dpBump(u,v),R=[];let rf=0,rw=0;
  for(const[a,b,ru,rv,H]of DPH){const q=((u-a)/ru)**2+((v-b)/rv)**2;if(q<1.7)R.push([q**1.5,H,Math.min(H,rv)*.85,H>20?1.5:.6]);}
  for(const[P,w,h,f]of DPT){const l=dpSeg(P,u,v)/w;if(l<3)R.push([l**3,h,Math.min(w,h),f]);}
  const PL=R.length?DPP.filter(p=>Math.abs(p.u-u)<14&&Math.abs(p.v-v)<14).map(p=>[Math.hypot(p.u-u,p.v-v),p.r]):[];
  for(let j=0;j<NY;j++){const y=DPZ.Y0+j*S;let d=-9;for(const[l3,H,m,f]of R){const e=(1-Math.cbrt(l3+Math.max(0,y/H)**3))*m;if(e>d-3){d=d<-8?e:-dpSm(-d,-e,2.2);}if(e>-3){rf+=f*(e+3.01);rw+=e+3.01;}}
   for(const[D,r]of PL)d=dpSm(d,D-r*(1+.62*Math.abs(y/13.5-1)**3),3.2);
   if(d>-4&&d<4){const f=rw?rf/rw:.5;d+=n3(u/8,y/8,v/8)*1.25*f+n3(u/2.9+30,y/2.9,v/2.9)*.5*f+(f>.9?.32*Math.sin(y*2.1+fbm(u/14,v/14,917,1)*5):0);}
   F[(k*NX+i)*NY+j]=clamp(dpSm(d,y-g,.7),-6,9);}}}
 DPSD=F;}
// 表から読む。u・y（床からの高さ）・v。表の外は岩
function dpAt(u,y,v){const[NX,NY,NZ]=DPN,S=DPZ.S,a=u/S,b=(y-DPZ.Y0)/S,c=(v+DPZ.WID/2)/S,i=Math.floor(a),j=Math.floor(b),k=Math.floor(c);if(i<0||k<0||j<0||i>=NX-1||k>=NZ-1||j>=NY-1)return-3;const x=a-i,q=b-j,z=c-k,F=DPSD,o=(k*NX+i)*NY+j,o1=o+NY,o2=o+NX*NY,o3=o2+NY;
 const l=(p)=>F[p]+(F[p+1]-F[p])*q,A=l(o),B=l(o1),C=l(o2),D=l(o3);return(A+(B-A)*x)*(1-z)+(C+(D-C)*x)*z;}
const dpDoorY=()=>-DPDOOR.H*smooth01(DPZ.door); // 扉の下がりぐあい
function dpDoorD(u,y,v){const D=DPDOOR,t=dpDoorY();return Math.max(Math.abs(u-D.u)-D.hu,Math.abs(v-D.v)-D.hv,y-(D.H+t));}
// 世界の座標で：岩までの離れぐあい（岩の中はマイナス）と、岩から離れる向き
const dpD=(x,y,z)=>{const u=x-DPZ.x0,v=z-DPZ.z0,Y=y-DPZ.h0-dpBase(u);let d=dpAt(u,Y,v);if(DPZ.door<1&&Math.abs(u-DPDOOR.u)<4)d=Math.min(d,dpDoorD(u,Y,v));return d;};
const dpG=(x,y,z,e)=>[(dpD(x+e,y,z)-dpD(x-e,y,z))/(2*e),(dpD(x,y+e,z)-dpD(x,y-e,z))/(2*e),(dpD(x,y,z+e)-dpD(x,y,z-e))/(2*e)];
const dpY=(x,z)=>{const u=x-DPZ.x0;return DPZ.h0+dpBase(u)+dpBump(u,z-DPZ.z0);};
const dpW=(u,v)=>[DPZ.x0+u,DPZ.z0+v];
// p から向き d へ、岩に当たるまで進む。当たった所（なければ null）
function dpRay(p,d,max,st=.6){let q=p.slice(),a=0;while(a<max){const D=dpD(q[0],q[1],q[2]);if(D<.02){for(let i=0,s=st/2;i<5;i++,s/=2){const k=dpD(q[0],q[1],q[2])<0?-s:s;q=q.map((v,n)=>v+d[n]*k);}return q;}const s=clamp(D*.7,.25,st*3);q=q.map((v,n)=>v+d[n]*s);a+=s;}return null;}
/* ---- 面を作る ---- 1点＝位置3・向き3・色3・照らされている色3・種類1。種類：0 岩・1 物・2 結晶・3 光る物・4 金属 */
const DPST=13;
class DpMk{constructor(){this.V=[];this.I=[];}
 v(p,n,c,m){this.V.push([p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],0,0,0,m]);return this.V.length-1;}
 poly(P,c,m,ref){const a=wldV(P[1],P[0]),b=wldV(P[2],P[0]);let n=norm(wldX(a,b));if(ref){const d=wldV(P[0],ref);if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0)n=n.map(v=>-v);}const k=P.map(p=>this.v(p,n,c,m));for(let i=1;i<P.length-1;i++)this.I.push(k[0],k[i],k[i+1]);}
 // 箱：中心 p・半分の大きさ h・向き X,Y,Z（ないときは軸のまま）
 box(p,h,c,m=1,ax){const[X,Y,Z]=ax||[[1,0,0],[0,1,0],[0,0,1]],q=(a,b,e)=>[0,1,2].map(i=>p[i]+X[i]*a*h[0]+Y[i]*b*h[1]+Z[i]*e*h[2]);for(const[s,t]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const f=(a,b)=>s===0?q(t,a,b):s===1?q(a,t,b):q(a,b,t);this.poly([f(-1,-1),f(1,-1),f(1,1),f(-1,1)],c,m,p);}}
 // 棒：a から b へ。太さ r0→r1。r1＝0 でとがる
 rod(a,b,r0,r1,n,c,m=1,sq){const d=norm(wldV(b,a)),s=norm(wldX(d,Math.abs(d[1])>.8?[1,0,0]:[0,1,0])),t=wldX(d,s),P=(o,r,i)=>{const w=i/n*6.2832+(sq||0),x=Math.cos(w)*r,y=Math.sin(w)*r;return[0,1,2].map(k=>o[k]+s[k]*x+t[k]*y);},mid=a.map((v,i)=>(v+b[i])/2);
  for(let i=0;i<n;i++){const F=[P(a,r0,i),P(a,r0,i+1)];if(r1>.001)F.push(P(b,r1,i+1),P(b,r1,i));else F.push(b);this.poly(F,c,m,mid);}if(r1>.001)this.poly(Array.from({length:n},(_,i)=>P(b,r1,i)),c,m,mid);if(r0>.001)this.poly(Array.from({length:n},(_,i)=>P(a,r0,i)),c,m,mid);}
 // 岩：でこぼこの球
 rock(p,r,R,c,m=0){const N=6,K=5,A=[];for(let j=0;j<=K;j++){const w=j/K*Math.PI;A.push(Array.from({length:N},(_,i)=>{const e=i/N*6.283+j*.5,q=.72+R()*.45;return[p[0]+Math.sin(w)*Math.cos(e)*r[0]*q,p[1]+Math.cos(w)*r[1]*q,p[2]+Math.sin(w)*Math.sin(e)*r[2]*q];}));}for(const e of[0,K])A[e]=A[e].map(()=>A[e][0]);for(let j=0;j<K;j++)for(let i=0;i<N;i++){const e=(i+1)%N,Q=[A[j][i],A[j][e],A[j+1][e],A[j+1][i]].filter((v,x,L)=>!L.slice(0,x).some(o=>o===v));if(Q.length>2)this.poly(Q,c,m,p);}}
 // 結晶のかたまり：根元 p・生える向き n
 crys(p,n,s,R,L){const t=norm(wldX(n,Math.abs(n[1])>.8?[1,0,0]:[0,1,0])),b=wldX(n,t),k=5+(R()*4|0);for(let i=0;i<k;i++){const w=R()*6.283,e=i?(.25+R()*.75):0,d=norm(n.map((v,q)=>v+(t[q]*Math.cos(w)+b[q]*Math.sin(w))*e)),o=p.map((v,q)=>v+(t[q]*Math.cos(w)+b[q]*Math.sin(w))*e*s*.28-n[q]*s*.18),h=s*(i?.35+R()*.5:1),r=s*(.09+R()*.05),c=huMix([.5,.36,.86],[.78,.66,1],R()),m=o.map((v,q)=>v+d[q]*h*.8);this.rod(o,m,r,r*.86,6,c,2);this.rod(m,o.map((v,q)=>v+d[q]*h),r*.86,0,6,c.map(v=>v*1.12),2);}
  if(L)L.push({p:p.map((v,q)=>v+n[q]*s*.6),c:[.55,.38,1],r:10+s*8,k:.5+s*.2});}}
const dpVec=(u,y,v)=>[u,dpBase(u)+y,v];// 物を置く座標（表の中の場所。y は床の高さから）
const dpUV=p=>[p[0]+DPZ.x0,p[1]+DPZ.h0,p[2]+DPZ.z0];
function dpCast(u,y,v,d,max=60){const q=dpRay(dpUV(dpVec(u,y,v)),d,max);if(!q)return null;const g=norm(dpG(q[0],q[1],q[2],1.1));return{p:[q[0]-DPZ.x0,q[1]-DPZ.h0,q[2]-DPZ.z0],n:g};}
/* 岩の面：表の、岩と空気の境目をなめらかな面にする（表面の網） */
function* dpRockMesh(K){const[NX,NY,NZ]=DPN,S=DPZ.S,F=DPSD,ID=new Int32Array(NX*NY*NZ).fill(-1),at=(i,j,k)=>(k*NX+i)*NY+j,C=[0,1,2,3,4,5,6,7].map(c=>[c&1,c>>1&1,c>>2]),E=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))E.push([a,a|b]);
 for(let k=0;k<NZ-1;k++){if(!(k&3))yield .45+k/NZ*.45;for(let i=0;i<NX-1;i++)for(let j=0;j<NY-1;j++){const o=C.map(c=>F[at(i+c[0],j+c[1],k+c[2])]);let m=0;for(let q=0;q<8;q++)if(o[q]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of E)if((o[a]<0)!==(o[b]<0)){const t=o[a]/(o[a]-o[b]);x+=C[a][0]+(C[b][0]-C[a][0])*t;y+=C[a][1]+(C[b][1]-C[a][1])*t;z+=C[a][2]+(C[b][2]-C[a][2])*t;n++;}
  const u=(i+x/n)*S,Y=DPZ.Y0+(j+y/n)*S,v=(k+z/n)*S-DPZ.WID/2,e=.7,g=norm([dpAt(u+e,Y,v)-dpAt(u-e,Y,v),dpAt(u,Y+e,v)-dpAt(u,Y-e,v),dpAt(u,Y,v+e)-dpAt(u,Y,v-e)]);
  // すき間の暗さ：面から離れた所が、どれだけ開いているか
  const ao=clamp(.34+.4*dpAt(u+g[0]*1.6,Y+g[1]*1.6,v+g[2]*1.6)/1.6*.75+.42*clamp(dpAt(u+g[0]*4.5,Y+g[1]*4.5,v+g[2]*4.5)/4.5,0,1),.2,1),dq=smooth01((u-292)/30),h1=smooth01((u-95)/25),s=fbm(u/16+Y*.1,v/16,921,2),st=.5+.5*Math.sin(Y*1.7+s*4);
  let c=huMix(huMix([.34,.27,.21],[.30,.30,.32],h1),[.21,.215,.27],dq);c=huMix(c,c.map((v,q)=>v*[1.45,1.32,1.16][q]),st*.55);const fl=clamp(g[1],0,1);c=huMix(c,huMix([.36,.29,.22],[.29,.27,.29],h1),fl*.6);
  // レアメタルの鉱脈：大広間の壁に、青白い筋
  const vn=dq*(1-fl)*smooth01((.045-Math.abs(fbm(u/13+Y/19,v/13-Y/15,931,2)))/.03);c=huMix(c,[.62,.74,.86],vn*.75);
  ID[at(i,j,k)]=K.v([u,Y+dpBase(u),v],g,c.map(v=>v*ao),vn>.35?.4:0);}}
 const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?K.I.push(a,b,c,a,c,d):K.I.push(a,c,b,a,d,c);};
 for(let k=1;k<NZ-1;k++)for(let i=1;i<NX-1;i++)for(let j=1;j<NY-1;j++){const o=F[at(i,j,k)]<0;let w=F[at(i+1,j,k)]<0;if(o!==w)Q(ID[at(i,j-1,k-1)],ID[at(i,j,k-1)],ID[at(i,j,k)],ID[at(i,j-1,k)],o);w=F[at(i,j+1,k)]<0;if(o!==w)Q(ID[at(i-1,j,k-1)],ID[at(i-1,j,k)],ID[at(i,j,k)],ID[at(i,j,k-1)],o);w=F[at(i,j,k+1)]<0;if(o!==w)Q(ID[at(i-1,j-1,k)],ID[at(i,j-1,k)],ID[at(i,j,k)],ID[at(i-1,j,k)],o);}}
/* ---- 置いてある物 ---- */
const DPSP={box:[53,10.2],crack:[216,20],alc:[246,31],lever:[277,16],door:[256,-20]};// 道具箱・割れ目の口・壁の絵・扉を開ける所・扉
function dpProps(K,L){const R=rng(8821),wood=[.33,.23,.15],iron=[.30,.27,.25],rust=[.42,.24,.14],stone=[.42,.40,.37],lamp=(p,k=1)=>{K.rod([p[0],p[1]+.32,p[2]],p,.16,.2,8,[.2,.19,.17],4);K.rod(p,[p[0],p[1]-.3,p[2]],.17,.12,8,[1,.8,.5],3);L.push({p:[p[0],p[1]-.5,p[2]],c:[1,.66,.34],r:19,k:1.05*k});};
 // 1 古い坑道：鉄の枠・灯り・電線
 {const P=DPT[0][0],Q=[];for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],l=Math.hypot(c-a,d-b);for(let s=0;s<l;s+=1)Q.push([a+(c-a)*s/l,b+(d-b)*s/l,Math.atan2(d-b,c-a)]);}let last=null;
  for(let i=16;i<Q.length;i+=8){const[u,v,a]=Q[i],c=Math.cos(a),s=Math.sin(a),at=(w,y)=>{const x=u-s*w,z=v+c*w;return[x,dpBase(x)+y,z];},ax=[[c,0,s],[0,1,0],[-s,0,c]],bent=i>60&&i%3===0;
   for(const w of[-1,1]){const p=at(w*4.95,3.5);K.box(p,[.16,3.6,.05],iron,4,ax);K.box(at(w*5.12,3.5),[.05,3.6,.16],rust,4,ax);K.box(at(w*4.95,.12),[.4,.14,.4],iron,4,ax);K.rod(at(w*4.9,5.6),at(w*3.5,7),.09,.09,5,rust,4);}
   K.box(at(0,7.12),[.16,.05,5.1],iron,4,ax);K.box(at(0,7.3),[.05,.2,5.1],rust,4,ax);for(let q=-4;q<=4;q+=2)K.box([at(q,7.55)[0]+c*3.8,at(q,7.55)[1]+(dpBase(u+c*3.8)-dpBase(u)),at(q,7.55)[2]+s*3.8],[4,.06,.55],(q=>wood.map(v=>v*q))((.7+R()*.5)),1,ax);
   const e=at(4.4,6.5);if((i>>3)%2===0)lamp(e,bent?.5:1);if(last)for(const[o,y]of[[4.75,6.85],[4.78,6.6],[-4.8,6.2]]){const A=last(o,y),B=at(o,y),M=A.map((v,q)=>(v+B[q])/2-(q===1?.35:0));K.rod(A,M,.045,.045,4,[.1,.09,.08],1);K.rod(M,B,.045,.045,4,[.1,.09,.08],1);}last=at;}}
 // 事故の跡：わきの坑道。折れた枠・落ちた岩・置き去りの帽子とつるはし
 for(let i=0;i<46;i++){const t=R(),u=65+t*10+R()*3,v=13+t*13+(R()-.5)*7,s=.5+R()*1.5;K.rock(dpVec(u,s*.35+t*2.4*R(),v),[s,s*.8,s],R,[.26,.22,.19].map(q=>q*(.8+R()*.5)));}
 for(const[a,b]of[[[62,0,8],[66,4.6,17]],[[66,.2,10],[62.5,5,16]],[[69,3,14],[64,.2,19]]])K.rod(dpVec(...a),dpVec(...b),.2,.18,6,rust,4);K.box(dpVec(64,.35,13),[2.4,.08,.6],wood,1,[[.8,.1,.59],[-.08,.99,0],[-.59,0,.8]]);
 const helm=(u,v,c)=>{K.rod(dpVec(u,.06,v),dpVec(u,.12,v),.3,.27,10,c);K.rod(dpVec(u,.12,v),dpVec(u,.32,v),.23,.1,10,c);K.box(dpVec(u+.2,.22,v),[.05,.05,.05],[.8,.78,.7],4);};helm(59.6,10.5,[.72,.52,.14]);helm(61.2,12.6,[.62,.60,.54]);helm(58.4,12.2,[.70,.28,.14]);
 for(const[u,v,a]of[[60.4,9.7,.4],[63,11.4,2.1]]){const c=Math.cos(a),s=Math.sin(a);K.rod(dpVec(u-c*.5,.08,v-s*.5),dpVec(u+c*.5,.12,v+s*.5),.03,.03,5,wood);K.rod(dpVec(u+c*.5-s*.35,.1,v+s*.5+c*.35),dpVec(u+c*.5+s*.35,.14,v+s*.5-c*.35),.05,.02,5,iron,4);}
 // ナディの父の道具箱と書類。木箱の上に、小さな灯り
 {const[u,v]=DPSP.box,p=(y,a=0,b=0)=>dpVec(u+a,y,v+b);K.box(p(.42),[.8,.42,.55],wood);for(const y of[.14,.5,.74])K.box(p(y),[.83,.05,.58],wood.map(q=>q*.7));K.box(p(1.02,-.3),[.36,.17,.2],[.44,.12,.08],4);K.rod(p(1.2,-.55),p(1.32,-.3),.025,.025,5,iron,4);K.rod(p(1.32,-.3),p(1.2,-.05),.025,.025,5,iron,4);K.box(p(.86,.34,.05),[.17,.008,.23],[.80,.75,.62]);K.box(p(.875,.45,-.12),[.15,.008,.21],[.72,.68,.58]);lamp(p(1.5,.72,.42),.55);K.rod(p(.84,.72,.42),p(1.3,.72,.42),.03,.03,5,iron,4);}
 // 置き去りの古い掘る機械
 {const o=[36,-4.6],p=(a,y,b)=>dpVec(o[0]+a,y,o[1]+b);for(const s of[-1,1]){K.box(p(0,.42,s*.7),[1.5,.36,.24],[.15,.14,.13],4);for(let i=-2;i<=2;i++)K.rod(p(i*.62,.42,s*.7-.27),p(i*.62,.42,s*.7+.27),.29,.29,10,rust,4);}K.box(p(-.3,1.15,0),[1.1,.42,.7],[.55,.38,.12],4);K.box(p(-.9,1.75,0),[.45,.3,.6],[.5,.34,.12],4);K.rod(p(.7,1.2,0),p(2.3,1.9,0),.2,.16,8,iron,4);K.rod(p(2.3,1.9,0),p(3.5,1.5,0),.26,.04,8,[.38,.36,.34],4);}
 for(let i=0;i<9;i++){const u=26+R()*66,s=.35+R()*.4,q=dpCast(u,1.4,0,[0,0,i%2?1:-1],9);if(q)K.box([q.p[0],dpBase(q.p[0])+s,q.p[2]-(i%2?1:-1)*(s+.25)],[s,s,s],(q=>wood.map(v=>v*q))((.7+R()*.6)));}
 // 降りてきた所：昇降の円盤と鎖
 K.rod(dpVec(22,.02,0),dpVec(22,.3,0),8.2,8,28,[.27,.25,.23],4);K.rod(dpVec(22,.3,0),dpVec(22,.34,0),7.4,7.4,28,[.33,.30,.27],4);for(let i=0;i<4;i++){const a=i*1.5708+.785;K.rod(dpVec(22+Math.cos(a)*7.4,.3,Math.sin(a)*7.4),dpVec(22+Math.cos(a)*6,11,Math.sin(a)*6),.09,.09,5,rust,4);}
 for(const[u,v]of[[10.5,7],[10.5,-7]]){const q=dpCast(u,5,v*.6,[0,0,Math.sign(v)],14);if(q)lamp([q.p[0],q.p[1],q.p[2]-Math.sign(v)*.6]);}
 // 2 柱の間：記録にない古い時代の支え。切った石の輪と、鉄でも木でもない黒い帯
 for(const i of[1,3,5]){const p=DPP[i];for(const[y,k]of[[.7,1.5],[8.4,1.13],[17.6,1.13]]){const r=p.r*k+.35,n=18;for(let q=0;q<n;q++){if(R()<.14)continue;const a=q/n*6.283,c=Math.cos(a),s=Math.sin(a);K.box(dpVec(p.u+c*r,y,p.v+s*r),[.62,.72,r*.162],(q=>stone.map(v=>v*q))((.75+R()*.35)),1,[[c,0,s],[0,1,0],[-s,0,c]]);}K.rod(dpVec(p.u,y-.16,p.v),dpVec(p.u,y+.16,p.v),r+.7,r+.7,24,[.09,.09,.10],4);}
  for(let q=0;q<6;q++){const a=q/6*6.283+.3,c=Math.cos(a),s=Math.sin(a),r=p.r*1.13+.5;K.box(dpVec(p.u+c*r,13,p.v+s*r),[.16,5,.3],[.10,.10,.11],4,[[c,0,s],[0,1,0],[-s,0,c]]);}}
 // 石の扉のまわり：昔の人が積んで閉じた石
 for(const s of[-1,1])for(let j=0;j<6;j++)for(let i=0;i<3;i++){const h=.72;K.box(dpVec(DPDOOR.u+(i-1)*1.5+(j%2?.4:0),h+j*h*2,DPDOOR.v+s*(6.2+R()*.3)),[.72,h*.96,.9],(q=>stone.map(v=>v*q))((.7+R()*.4)));}
 for(let i=0;i<14;i++){const u=290+R()*9,s=R()<.5?-1:1;K.box(dpVec(u,.5,-9+s*(5+R()*3)),[.8,.5,.6],(q=>stone.map(v=>v*q))((.6+R()*.4)),1,[[Math.cos(i),0,Math.sin(i)],[0,1,0],[-Math.sin(i),0,Math.cos(i)]]);}
 // 3 割れ目：白い手の壁の絵と、刻んだ文字。手前の壁に沿って貼る
 const wall=(u,y,v,d)=>{const q=dpCast(u,y,v,d,9);return q&&[0,1,2].map(i=>q.p[i]+q.n[i]*.05);},A=DPSP.alc;
 const hand=(a,y,s,k,c)=>{const o=(x,h)=>{const e=a+x*s/5;return wall(A[0],y+h*s,A[1],[Math.cos(e),0,Math.sin(e)]);},line=(p,q,r)=>{const a=o(...p),b=o(...q);if(a&&b&&Math.hypot(...wldV(a,b))<s*3)K.rod(a,b,r*s,r*s*.8,5,c,1);};line([-.1,-.1],[.1,.1],.17);line([.1,-.1],[-.1,.1],.17);for(let f=0;f<5;f++){const x=(f-2)*.13,l=[.32,.46,.52,.46,.3][f]*(k||1);line([x,.08],[x*1.7,.1+l],.052);}};
 for(let i=0;i<17;i++)hand(-2.75+i*.115+R()*.05,1.3+R()*2.9,.5+R()*.35,1,[.80,.79,.74].map(v=>v*(.75+R()*.3)));
 hand(-1.62,2.1,1.9,1.9,[.88,.88,.86]); // 大きな白い手。指が槍のように長い
 for(let r=0;r<3;r++)for(let i=0;i<7;i++){const a=.95+i*.11,y=3.3-r*.5,p=wall(A[0],y,A[1],[Math.cos(a),0,Math.sin(a)]),q=wall(A[0],y-.3,A[1],[Math.cos(a+(R()-.5)*.05),0,Math.sin(a+(R()-.5)*.05)]),w=wall(A[0],y-R()*.3,A[1],[Math.cos(a+.05),0,Math.sin(a+.05)]);if(p&&q)K.rod(p,q,.035,.03,4,[.07,.06,.06],1);if(p&&w)K.rod(p,w,.03,.03,4,[.07,.06,.06],1);}
 // 扉を下げる、石のおもりと綱
 {const[u,v]=DPSP.lever,p=(a,y,b)=>dpVec(u+a,y,v+b);K.box(p(.9,1.5,.5),[.3,1.5,.3],stone);K.rod(p(.9,2.7,.5),p(-.3,1.7,0),.09,.07,6,[.11,.11,.12],4);K.box(p(1.1,.5,-.9),[.5,.5,.5],stone.map(q=>q*.8));K.rod(p(.9,3,.5),p(1.1,1,-.9),.04,.04,5,[.3,.25,.18]);}
 // 天井のつらら石・壁ぎわの岩・結晶
 for(let i=0;i<150;i++){const h=i<62?DPH[1]:DPH[2],a=R()*6.283,r=Math.sqrt(R())*.92,u=h[0]+Math.cos(a)*r*h[2],v=h[1]+Math.sin(a)*r*h[3],q=dpCast(u,9,v,[0,1,0],40);if(!q||q.n[1]>-.5)continue;const l=.8+R()*R()*5;K.rod([q.p[0],q.p[1]+.5,q.p[2]],[q.p[0]+(R()-.5)*.3,q.p[1]-l,q.p[2]+(R()-.5)*.3],.22+l*.16,0,6,(i<62?[.27,.26,.27]:[.20,.20,.26]).map(v=>v*(.7+R()*.5)),0);}
 for(let i=0;i<120;i++){const h=i<60?DPH[1]:DPH[2],a=R()*6.283,q=dpCast(h[0],1.2,h[1]+(i%2?8:-8),[Math.cos(a),0,Math.sin(a)],90);if(!q)continue;const s=.5+R()*1.4,b=.2+R()*1.6;const x=q.p[0]+q.n[0]*b,z=q.p[2]+q.n[2]*b;K.rock([x,dpBase(x)+s*.3,z],[s,s*.75,s],R,(i<60?[.26,.25,.26]:[.19,.19,.24]).map(v=>v*(.8+R()*.4)));}
 for(let i=0;i<74;i++){const a=R()*6.283,e=(R()-.45)*1.2,d=norm([Math.cos(a),e,Math.sin(a)]),o=[[344,-12],[350,14],[385,-18],[388,14],[362,24]][i%5],q=dpCast(o[0],8,o[1],d,90);if(!q||q.p[0]<300)continue;const fl=q.n[1]>.6;if(fl&&dpAt(q.p[0],3,q.p[2])>4)continue;/* 走る所の床には置かない */K.crys(q.p,q.n,1.1+R()*R()*4.2,R,L);}
 for(const[u,v]of[[430,-18],[434,12],[414,38],[352,-50],[346,50]]){const q=dpCast(362+(u-362)*.6,2,v*.6,norm([u-362,-.15,v]),90);if(q)K.crys(q.p,norm([q.n[0],q.n[1]+.8,q.n[2]]),6+R()*2.5,R,L);}
 for(const[u,v]of[[262,37],[272,27]]){const q=dpCast(u,2,v,[0,0,1],6);if(q)K.crys(q.p,q.n,.8,R,L);}
 for(let i=0;i<8;i++){const q=dpCast(212+R()*14,6+R()*12,-24+R()*20,[1,0,0],30);if(q)K.crys(q.p,q.n,.7+R(),R,L);}}
/* ---- 描き方 ---- 灯りは、車両の灯り（近い物6つ）と、焼き込んだ坑道の灯り・結晶の光。暗い空洞で要る物だけの短い描き方 */
const DPVS=`#version 300 es
in vec3 aPos,aNor,aCol,aLit;in float aM;uniform mat4 uVP,uModel;out vec3 q,w,vN,vC,vL,vO;out float vM;
void main(){q=aPos;vO=aNor;vec4 p=uModel*vec4(aPos,1.);w=p.xyz;vN=mat3(uModel)*aNor;vC=aCol;vL=aLit;vM=aM;gl_Position=uVP*p;}`;
const DPFS=`#version 300 es
precision highp float;precision highp sampler3D;in vec3 q,w,vN,vC,vL,vO;in float vM;uniform sampler3D uVN;uniform vec3 uEye,uFog,uAmb;uniform vec4 uLp[6],uPt[3],uCar,uPl[14];uniform vec3 uLn[6],uLc[6];uniform float uFar,uT,uAlpha,uGl;out vec4 o;
float vn(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uVN,(i+f+.5)/64.,0.).r;}
float hh(vec3 p){return vn(p*.8)*.62+vn(p*2.3+9.)*.3+vn(p*6.1+4.)*.13;}
void main(){vec3 N=normalize(vN),a=vC,E=uEye-w;float d=length(E),wet=.12;E/=d;
 if(vM<.6){float k=1.-smoothstep(28.,75.,d);if(k>.02){vec3 O=normalize(vO);float e=.11+.004*d,h=hh(q);vec3 g=vec3(hh(q+vec3(e,0,0)),hh(q+vec3(0,e,0)),hh(q+vec3(0,0,e)))-h;g/=e;g-=O*dot(g,O);/* 向きの表は車両の向きに合わせて回す */
   vec3 T=normalize(cross(abs(O.y)>.8?vec3(1,0,0):vec3(0,1,0),O)),B=cross(O,T);vec3 dx=dFdx(q),dy=dFdy(q),wx=dFdx(w),wy=dFdy(w);
   float D=dot(cross(dx,dy),O);if(abs(D)>1e-9){float gx=dot(g,dx),gy=dot(g,dy);vec3 r1=cross(wy,N),r2=cross(N,wx);float dt=dot(wx,r1);N=normalize(N-sign(dt)*(gx*r1+gy*r2)/max(abs(dt),1e-7)*.62*k);}
   a*=.62+.76*h;wet=.1+.34*smoothstep(.5,.75,vn(q*.21));}
  for(int i=0;i<14;i++){vec4 p=uPl[i];if(p.w>.01){float l=distance(q.xz,p.xy)-p.z;if(l<4.){vec3 z=q*vec3(.42,.3,.42);float c=abs(vn(z)+.35*vn(z*2.7)-.67),t=.012+.05*p.w;a=mix(a,vec3(.02,.015,.012),(1.-smoothstep(t*.5,t,c))*(1.-smoothstep(2.,4.,l))*min(1.,p.w*2.));}}}
  if(vM>.2){float s=vn(q*9.);a+=vec3(.5,.62,.8)*smoothstep(.78,.92,s)*.5;wet=.5;}}
 else if(vM<1.5)a*=.72+.5*vn(q*vec3(3.,14.,3.));
 else if(vM>3.5){a*=.7+.55*vn(q*3.2);a=mix(a,vec3(.30,.15,.08),smoothstep(.55,.8,vn(q*1.7+3.))*.5);wet=.3;}
 if(vM>2.5&&vM<3.5){o=vec4(a*1.25,uAlpha);return;}
 vec3 L=uAmb*(.72+.28*N.y)+vL*uGl,S=vec3(0.);
 for(int i=0;i<6;i++){vec4 p=uLp[i];if(p.w<=0.)continue;vec3 v=p.xyz-w;float l=length(v);v/=l;float c=dot(-v,uLn[i]),s=smoothstep(.62,.93,c)+.16*smoothstep(.0,.7,c),t=p.w*s/(1.+l*l*.0028)*(1.-smoothstep(70.,120.,l));L+=uLc[i]*t*max(0.,dot(N,v))*1.5;S+=uLc[i]*t*pow(max(0.,dot(N,normalize(v+E))),30.);}
 for(int i=0;i<3;i++){vec4 p=uPt[i];if(p.w<=0.)continue;vec3 v=p.xyz-w;float l=length(v);L+=vec3(1.,.82,.6)*p.w*max(0.,.25+.75*dot(N,v/l))/(1.+l*l*.03);}
 if(vM>1.5&&vM<2.5){float f=pow(1.-abs(dot(N,E)),2.);a=a*(.34+.12*sin(uT*.7+q.x*.2))*uGl+a*L*.6+vec3(.72,.6,1.)*f*.5+S*1.4;}else{
  vec2 c=max(abs(w.xz)-uCar.xy,0.);if(w.y<1.2)L*=1.-.62*(1.-smoothstep(0.,1.8,length(c)))*step(.4,N.y);
  a=a*L+S*wet;}
 a=(1.-exp(-a*1.35))*1.06;float f=1.-exp(-pow(d/uFar,1.5));o=vec4(mix(a,uFog,f),uAlpha);}`;
glPre(DPVS,DPFS,null,1);let DPG=null;
const DPM={cv:null,door:null,rock:null,stake:null};
function dpProg(){if(DPG)return DPG;if(!glBgK(DPVS,DPFS)){glPre(DPVS,DPFS);}DPG=mkProg(DPVS,DPFS);gl.useProgram(DPG.p);gl.uniform1i(DPG.u.uVN,5);gl.useProgram(PM.p);return DPG;}
function dpUp(K,ch){const n=K.V.length,A=new Float32Array(n*DPST);for(let i=0;i<n;i++)A.set(K.V[i],i*DPST);const m={vao:gl.createVertexArray(),n:K.I.length,ch};gl.bindVertexArray(m.vao);const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(K.I),gl.STATIC_DRAW);m.b=[b,e];
 for(const[k,s,o]of[['aPos',3,0],['aNor',3,3],['aCol',3,6],['aLit',3,9],['aM',1,12]]){const a=DPG.a[k];if(a==null||a<0)continue;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,s,gl.FLOAT,false,DPST*4,o*4);}gl.bindVertexArray(null);return m;}
function dpFree(){for(const k in DPM){const m=DPM[k];if(m){m.b.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(m.vao);DPM[k]=null;}}DPZ.ok=false;}
// 灯りと結晶の光を、点ごとに焼き込む
function dpLit(V,L){const B=new Map(),g=12;for(const l of L)for(let i=Math.floor((l.p[0]-l.r)/g);i<=(l.p[0]+l.r)/g;i++)for(let k=Math.floor((l.p[2]-l.r)/g);k<=(l.p[2]+l.r)/g;k++){const q=i*1000+k;(B.get(q)||B.set(q,[]).get(q)).push(l);}
 for(const v of V){const L=B.get(Math.floor(v[0]/g)*1000+Math.floor(v[2]/g));if(!L)continue;for(const l of L){const a=l.p[0]-v[0],b=l.p[1]-v[1],c=l.p[2]-v[2],d=Math.sqrt(a*a+b*b+c*c)||.1;if(d>l.r)continue;const e=1-d/l.r,k=l.k*e*e*Math.max(.12,.3+.7*(a*v[3]+b*v[4]+c*v[5])/d);v[9]+=l.c[0]*k;v[10]+=l.c[1]*k;v[11]+=l.c[2]*k;}}}
function* dpBuild(){if(DPZ.ok)return;const t0=performance.now();dpProg();if(!DPSD)yield* dpField();const dr=DPZ.door;DPZ.door=1;const K=new DpMk(),L=[];yield* dpRockMesh(K);const t1=performance.now();yield .92;dpProps(K,L);yield .95;dpLit(K.V,L);yield .98;DPZ.door=dr;
 // 奥行きで区切り、見える所だけを描く
 const G=[],c=33,I=[];for(let i=0;i<K.I.length;i+=3){const g=clamp(Math.floor(K.V[K.I[i]][0]/c),0,13);(G[g]=G[g]||[]).push(K.I[i],K.I[i+1],K.I[i+2]);}const ch=[];for(let g=0;g<14;g++)if(G[g]){ch.push([g*c,(g+1)*c,I.length,G[g].length]);for(const q of G[g])I.push(q);}K.I=I;DPM.cv=dpUp(K,ch);DPZ.tri=I.length/3;
 // 石の扉：古い線刻のある一枚石
 {const D=new DpMk(),q=DPDOOR;D.box([0,q.H/2,0],[q.hu,q.H/2,q.hv],[.34,.33,.32],1);for(const s of[-1,1]){for(let i=0;i<5;i++)D.box([s*(q.hu+.02),1.2+i*1.7,0],[.03,.07,q.hv*.86],[.10,.10,.11],4);for(let i=-4;i<=4;i++)D.box([s*(q.hu+.03),4.8,i*1.5],[.03,3.4-Math.abs(i)*.3,.06],[.12,.12,.13],4);}DPM.door=dpUp(D);}
 {const D=new DpMk();D.rock([0,0,0],[1,.85,1],rng(5),[.27,.25,.25]);DPM.rock=dpUp(D);}
 // 音の出る杭：三本足と、打つおもり
 {const D=new DpMk();D.rod([0,0,0],[0,1.9,0],.07,.07,8,[.5,.42,.2],4);D.rod([0,1.15,0],[0,1.6,0],.2,.2,10,[.7,.3,.12],4);D.rod([0,1.75,0],[0,1.98,0],.13,.05,8,[1,.7,.3],3);for(let i=0;i<3;i++){const a=i*2.094;D.rod([0,1,0],[Math.cos(a)*.7,0,Math.sin(a)*.7],.04,.04,5,[.2,.19,.18],4);}DPM.stake=dpUp(D);}
 DPZ.ok=true;DPZ.ms=[Math.round(t1-t0),Math.round(performance.now()-t0)];}
function dpDrM(m,M,al=1){gl.uniformMatrix4fv(DPG.u.uModel,false,M);gl.uniform1f(DPG.u.uAlpha,al);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);PERF.cnt&&PERF.cnt(m.n/3);}
const DPLU=[new Float32Array(24),new Float32Array(18),new Float32Array(18),new Float32Array(12),new Float32Array(56)];
function dpDraw(WM){if(!DPZ.ok)return;const u=dpProg().u;gl.useProgram(DPG.p);gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uFog,HAZE.map(v=>v/255));gl.uniform3f(u.uAmb,.20,.20,.25);gl.uniform1f(u.uFar,135);gl.uniform1f(u.uT,ANIMT);gl.uniform1f(u.uGl,1);
 const[P,N,C,Q,U]=DPLU;P.fill(0);N.fill(0);C.fill(0);Q.fill(0);let L=[];try{L=lampTop(6);}catch(e){}L.forEach((o,i)=>{P.set([o.p[0],o.p[1],o.p[2],o.w*1.25],i*4);const n=norm([o.n[0],o.n[1]-.05,o.n[2]]);N.set(n,i*3);C.set(o.c.map(v=>v/255),i*3);});
 Q.set([0,FY+2.4,0,.5],0);(DPZ.pt||[]).slice(0,2).forEach((o,i)=>{const p=dpLoc(o);Q.set([p[0],p[1],p[2],o[3]],4+i*4);});DPP.forEach((p,i)=>U.set([p.u,p.v,p.r,1-p.hp],i*4));
 gl.uniform4fv(u['uLp[0]'],P);gl.uniform3fv(u['uLn[0]'],N);gl.uniform3fv(u['uLc[0]'],C);gl.uniform4fv(u['uPt[0]'],Q);gl.uniform4fv(u['uPl[0]'],U);gl.uniform4f(u.uCar,L_2(),W/2,0,0);
 gl.disable(gl.BLEND);const O=M4.mul(WM,M4.tr(DPZ.x0,DPZ.h0,DPZ.z0));gl.uniformMatrix4fv(u.uModel,false,O);gl.uniform1f(u.uAlpha,1);gl.bindVertexArray(DPM.cv.vao);const eu=dpEyeU();for(const[a,b,s,n]of DPM.cv.ch){if(b<eu-150||a>eu+150)continue;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,s*4);PERF.cnt&&PERF.cnt(n/3);}
 if(DPZ.door<1)dpDrM(DPM.door,M4.mul(O,M4.tr(DPDOOR.u,dpBase(DPDOOR.u)+dpDoorY(),DPDOOR.v)));
 for(const r of DPZ.rk||[])if(r.t<=0)dpDrM(DPM.rock,M4.mul(WM,M4.mul(M4.tr(r.x,r.y,r.z),M4.mul(axisRot([.6,.3,.74],r.a),huSc(r.r,r.r,r.r)))));
 if(DPZ.stake)dpDrM(DPM.stake,M4.mul(WM,M4.tr(DPZ.stake.x,dpY(DPZ.stake.x,DPZ.stake.z),DPZ.stake.z)));
 gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);
 // 落ちてくる岩の影：だんだん濃く小さくなる
 if(HU.sh)for(const r of DPZ.rk||[]){const k=clamp(1-r.t/1.7,0,1);drawMesh(HU.sh,M4.mul(WM,M4.mul(M4.tr(r.x,dpY(r.x,r.z)+.1,r.z),huSc(r.r*(2.3-k),1,r.r*(2.3-k)))),{alpha:.15+.5*k,noLines:1});}}
const L_2=()=>L/2;
// 世界の点 → 車両を原点にした点
const dpLoc=p=>{const c=Math.cos(VEH.h),s=Math.sin(VEH.h),x=p[0]-VEH.x,z=p[2]-VEH.z;return[c*x+s*z,p[1]-VEH.y,-s*x+c*z];},dpWld=p=>{const c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[VEH.x+c*p[0]-s*p[2],VEH.y+p[1],VEH.z+s*p[0]+c*p[2]];};
const dpEyeU=()=>dpWld(eye)[0]-DPZ.x0;
