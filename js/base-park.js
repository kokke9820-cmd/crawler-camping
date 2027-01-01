'use strict';
/* ==== 荒野の基地の駐車場と格納庫（作者の依頼 2026-12-24「車両の格納庫あるいは駐停車場を作り車両を並べられるようにしたい」） ====
   ・駐車場＝並べるだけ。格納庫＝並べるほかに、改造と修理もできる。大きさは引いた線のまま（建物の名札 s.b に p_park:長さ:奥行き の形で入れる）
   ・車両は、枠の前（+z）を向けて横に並べる。奥行きが足りないときは横向きに置く。1つの基地に6台まで
   ・停めた車両 s.v の1台は {id,u 横の位置,al 横向き,n 名前}。中身（車両の全部・払い終わった姿・積荷・形）は、基地の建物と同じ入れ物 crawlerBaseB に置く
   ・乗り換え：先に今の車両を入れ物へ書き終えてから、旅の保存をまとめて書き替える。途中で失敗したら全部元へ戻す（どちらの車両も消えない順番）
   ・積荷と燃料は車両に残り、食べ物・飲料水・塩は人と一緒に移る（入る分だけ） */
const BAV={max:6,busy:false,Q:new Map(),EAT:['food','veg','meat','jerky','dish','drink','shio'],keep:3*864e5};
const pvR=v=>{const B=BAB.U.get(v.id);return B&&B.r;};
const pvAll=b=>{const o=[];for(const s of b.A)if(s.v)for(const v of s.v)o.push([s,v]);return o;};
// 地面をいじれるか：掘る部品（採掘の欄の置く装置：ショベルなど4種類・爪付きクレーン・掘削ドリル塔・正面に付けるショベルと刃8種類）を載せた車両が要る（作者の指示 2026-12-25。費用は取らず、載せてあるだけでよい）。乗っている車両か、その基地に停めた車両にあればよい
const BADIG=['exbucket','exbreaker','excrusher','exdrill','drill','gcrane'],BADIGN=['shovel','bucket','plow','tankdozer','snow','vplow','russell','rake'],baDig=b=>items.some(o=>BADIG.includes(o.t))||BADIGN.includes(CFG.nose)||!!b&&pvAll(b).some(([,v])=>{const r=pvR(v);return!!r&&typeof r.d==='string'&&(BADIG.some(k=>r.d.includes(`"t":"${k}"`))||BADIGN.some(k=>r.d.includes(`"nose":"${k}"`)));});
const baPk=s=>s.b&&s.b.startsWith('p_')?s.b.slice(2,s.b.indexOf(':')):'';
/* ---- 今組み立ててある車両の形を、足回りも入れて1つにまとめる ----
   描く命令の列 ops（相手の車両と同じ CBREC の仕組み）から点を読み出す。色は塗りの設定ごとに区切って残し、模様や汚れもそのまま描けるようにする */
function pvOps(){const sm=mode,se=editMode,sd=driving,sL=Object.assign({},LEGST),ops=[],pV=VPm;mode='out';editMode='view';driving=false;Object.assign(LEGST,{ph:0,amp:0,tr:travel,off:null,h:null,dir:1});CBREC=ops;
  try{if(!VPm)VPm=M4.id();if(!MODEL_ID)MODEL_ID=M4.id();drawVehBody(CB.sky||skyAt(13),ANIMT,false);}finally{CBREC=null;mode=sm;editMode=se;driving=sd;Object.assign(LEGST,sL);VPm=pV;}return ops;}
// 近い点を1つに寄せて三角形を減らす。c＝寄せる幅(m)。寄せた先は、その場所の最初の点（形がずれにくい）
function pvThin(G,c){const O=[];for(const g of G){const T=g.T,n=T.length/STRIDE/3,H=new Map(),S=new Set(),U=new Float32Array(T.length);let o=0;const I=[0,0,0];
  for(let t=0;t<n;t++){for(let k=0;k<3;k++){const p=(t*3+k)*STRIDE,q=((Math.round(T[p]/c)+4096)*8192+Math.round(T[p+1]/c)+4096)*8192+Math.round(T[p+2]/c)+4096;let i=H.get(q);if(i===undefined)H.set(q,i=p);I[k]=i;}
   if(I[0]===I[1]||I[1]===I[2]||I[0]===I[2])continue;const a=Math.min(...I),z=Math.max(...I),y=I[0]+I[1]+I[2]-a-z,key=a+','+y+','+z;if(S.has(key))continue;S.add(key);
   for(let k=0;k<3;k++){const p=(t*3+k)*STRIDE;for(let j=0;j<STRIDE;j++)U[o+j]=T[p+j];for(let j=0;j<3;j++)U[o+j]=T[I[k]+j];o+=STRIDE;}}
  if(o)O.push({T:U.slice(0,o),p:g.p,pr:g.pr});}return O;}
const pvN=G=>G.reduce((a,g)=>a+g.T.length/STRIDE/3,0);
function pvBake(ops){const R=new Map(),read=(buf,n,st)=>{let A=R.get(buf);if(!A){A=new Float32Array(n*st);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.getBufferSubData(gl.ARRAY_BUFFER,0,A);R.set(buf,A);}return A;},Q=new Map();
  const add=(T,o)=>{const p=o&&o.paint,k=p?JSON.stringify([[...p].slice(0,4),p.pat||0,p.dirt||0,p.c2||0,p.c3||0,o.pr||0]):'';let q=Q.get(k);if(!q)Q.set(k,q={p:p?{c:[...p].slice(0,4),pat:p.pat||0,dirt:p.dirt||0,c2:p.c2?[...p.c2]:null,c3:p.c3?[...p.c3]:null}:null,pr:o&&o.pr||0,L:[]});for(const g of pvThin([{T}],.02))q.L.push(g.T);};
  const move=(A,M)=>{const T=A.slice();for(let i=0;i<T.length;i+=STRIDE){let x=T[i];const y=T[i+1],z=T[i+2],a=T[i+3],b=T[i+4],c=T[i+5];if(T[i+11]>.5){const w=T[i+10]-travel+70;x+=w-Math.floor(w/140)*140-70-T[i+10];T[i+10]=T[i+11]=0;}for(let k=0;k<3;k++){T[i+k]=M[k]*x+M[4+k]*y+M[8+k]*z+M[12+k];T[i+3+k]=M[k]*a+M[4+k]*b+M[8+k]*c;}}return T;};
  for(const op of ops){let m=op.m,M=op.M||M4.id(),o=op.o;if(op.rot){m=op.rot.mesh;M=M4.mul(op.VM,rotMat(op.rot));}
    if(op.link){const n=op.c,A=read(op.link.buf,op.link.count,10),I=op.inst;if(!I)continue;const T=new Float32Array(n*op.n*STRIDE),ru=C_RUST.map(v=>v/255);let w=0;for(let q=0;q<op.n;q++){const e=q*8,tx=I[e+2],ty=I[e+3];for(let i=0;i<n;i++,w+=STRIDE){const p=i*10,k=A[p+9],r=k>1.5?I[e+7]*.25:k>.5?I[e+6]*.45:0;T[w]=I[e]+tx*A[p]+ty*A[p+1];T[w+1]=I[e+1]+ty*A[p]-tx*A[p+1];T[w+2]=I[e+4]+A[p+2]*I[e+5];T[w+3]=tx*A[p+3]+ty*A[p+4];T[w+4]=ty*A[p+3]-tx*A[p+4];T[w+5]=A[p+5]*I[e+5];for(let j=0;j<3;j++)T[w+6+j]=A[p+6+j]+(ru[j]-A[p+6+j])*r;}}add(T);continue;}
    if(!m||!m.tri||!m.tri.count||o&&o.alpha!=null&&o.alpha<.2)continue;if(o&&o.paint&&m.pr===undefined)ptGpu(m);add(move(read(m.tri.buf,m.tri.count,STRIDE).subarray(0,m.tri.count*STRIDE),M),o&&o.paint?{paint:o.paint,pr:m.pr||0}:null);}
  const join=L=>{let n=0;for(const t of L)n+=t.length;const T=new Float32Array(n);n=0;for(const t of L){T.set(t,n);n+=t.length;}return T;};
  let G=[...Q.values()].map(q=>({T:join(q.L),p:q.p,pr:q.pr})),c=.02;const g=[],sg=[];for(const cap of[90000,20000,3500]){while(pvN(G)>cap&&c<1.5){c*=1.35;G=pvThin(G,c);}g.push(join(G.map(q=>q.T)));sg.push(G.map(q=>({n:q.T.length/STRIDE,p:q.p,pr:q.pr})));}
  const b=[1e9,0,1e9,-1e9,-1e9,-1e9],T=g[1];for(let i=0;i<T.length;i+=STRIDE)for(let k=0;k<3;k++){const v=T[i+k];if(k!==1&&v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v;}
  return{g,sg,box:b,L,W};}
// 積める量（仕事の荷を積んだまま乗り換えられるかを見る）
const pvCap=()=>{const S=STATS.cargo;return{big:S.big||0,cr:S.cranes||0,small:(S.small||0)*CAPX.small,liquid:(S.liquid||0)+waterExtra(),rad:S.radCap||0,pass:(STATS.beds||0)-crew.length};};
/* ---- 駐車場と格納庫の形 ---- */
const PKC=w=>clamp(3.6+.42*w,5.5,15.5); // 格納庫の、車両が入れる高さ
function pkParts(k,l,w){const P=[],B=(x0,y0,z0,x1,y1,z1,c)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c)),X=l/2,Z=w/2,R=(a,b,c,d)=>{const p=beamPart(a,b,c,d);if(p)P.push(p);};
  const lamp=(x,z,h,d)=>{B(x-.16,0,z-.16,x+.16,.5,z+.16,'#4b4f4c');B(x-.07,.5,z-.07,x+.07,h,z+.07,'#5f655f');B(x-.05,h-.1,z+(d<0?-1.1:0),x+.05,h,z+(d<0?0:1.1),'#5f655f');B(x-.22,h-.2,z+d*1.1-.3,x+.22,h-.06,z+d*1.1+.3,'#3f4442');B(x-.16,h-.24,z+d*1.1-.24,x+.16,h-.2,z+d*1.1+.24,'#fff0c4');};
  const drum=(x,z,c)=>{const n=10,r=.3;for(let i=0;i<n;i+=1){const a=i/n*TAU,q=(i+1)/n*TAU;R([x+Math.cos((a+q)/2)*r*.8,.12,z+Math.sin((a+q)/2)*r*.8],[x+Math.cos((a+q)/2)*r*.8,1.02,z+Math.sin((a+q)/2)*r*.8],.2,i%5?c:'#8a5a3c');}B(x-.24,.98,z-.24,x+.24,1.0,z+.24,'#6e726c');};
  const N=Math.max(1,Math.round(l/5)),sx=l/N;
  if(k==='park'){for(let i=0;i<N;i++)B(-X+i*sx+(i?.03:0),-.3,-Z,-X+(i+1)*sx-(i<N-1?.03:0),.1+(i%2)*.006,Z,i%2?'#8f8573':'#968c79');
    B(-X,.1,-Z,X,.34,-Z+.28,'#6f6a60');for(const s of[-1,1])B(s*X,.1,-Z,s*(X-.28),.34,Z*.35,'#6f6a60');for(let x=-X+1;x<X;x+=2)B(x-.06,.1,-Z+.4,x+.06,.125,-Z+1.6,'#d9cba0');B(-X+.3,.1,Z-.5,X-.3,.125,Z-.36,'#c8963c');
    for(let i=0;i<=N;i++){const x=-X+i*sx,q=clamp(x,-X+.14,X-.14);B(q-.07,.3,-Z+.05,q+.07,1.25,-Z+.2,'#5f655f');}B(-X+.1,1.12,-Z+.08,X-.1,1.2,-Z+.17,'#7b807a');B(-X+.1,.72,-Z+.08,X-.1,.8,-Z+.17,'#7b807a');
    for(const s of[-1,1])lamp(s*(X-.35),-Z+.4,4.6,1);drum(-X+1.1,-Z+.75,'#5d7a86');drum(-X+1.75,-Z+.75,'#a8823c');B(X-1.7,.1,-Z+.4,X-.9,1.3,-Z+.95,'#7c5a42');B(X-1.62,.75,-Z+.95,X-.98,1.2,-Z+.98,'#2f3432');return P;}
  const C=PKC(w),F=C+1.3,K=C+.55,c1='#a59c88',c2='#978e7b',st='#5b625d',y=z=>K+(F-K)*(z+Z)/w;
  for(let i=0;i<N;i++)B(-X+i*sx+(i?.03:0),-.3,-Z,-X+(i+1)*sx-(i<N-1?.03:0),.1+(i%2)*.006,Z,i%2?'#8b877d':'#918d83');B(-X+.7,.1,Z-.6,X-.7,.125,Z-.42,'#c8963c');
  // 波板の壁：1mごとに少し出し入れして、下の帯は濃い色。奥の壁の上には横長の窓
  const nb=Math.round(l),nw=Math.round(w);for(let i=0;i<nb;i++){const x=-X+i*l/nb,q=x+l/nb,o=i%2*.07;B(x,1,-Z-o,q,K-1.5,-Z+.16,i%2?c1:c2);B(x,0,-Z-.05,q,1,-Z+.2,'#66705f');B(x,K-.5,-Z-o,q,K,-Z+.16,i%2?c1:c2);if(i%4===0)B(x-.06,K-1.5,-Z-.05,x+.06,K-.5,-Z+.2,st);}B(-X,K-1.5,-Z+.02,X,K-.5,-Z+.09,'#33424a');B(-X,K-1.56,-Z-.12,X,K-1.48,-Z+.22,st);
  for(const s of[-1,1])for(let i=0;i<nw;i++){const a=-Z+i*w/nw,q=a+w/nw,o=i%2*.07;B(s*(X+o),1,a,s*(X-.16),y(a),q,i%2?c1:c2);B(s*(X+.05),0,a,s*(X-.2),1,q,'#66705f');}
  // 骨組みと屋根
  const nf=Math.max(2,Math.round(l/6)),ns=Math.max(3,Math.round(w/1.2));for(let i=0;i<=nf;i++){const x=clamp(-X+i*l/nf,-X+.2,X-.2);R([x,K-.2,-Z+.2],[x,F-.2,Z-.2],.26,st);B(x-.13,0,-Z+.16,x+.13,K,-Z+.46,st);R([x,K-1.3,-Z+.4],[x,K-.05,-Z+1.9],.14,st);R([x,0,-Z-.75],[x,K*.62,-Z-.05],.2,'#6d746e');B(x-.2,-.3,-Z-1,x+.2,.18,-Z-.5,'#7b776e');}
  for(let i=0;i<ns;i++){const a=-Z-.3+i*(w+.9)/ns,q=a+(w+.9)/ns+.06,h=y((a+q)/2);B(-X-.35,h+i%2*.03,a,X+.35,h+.12+i%2*.03,q,i%3===1?'#7d6f5c':'#87796a');}
  // 正面の大きな梁（柱は両端だけ。途中に柱を立てず、車両の出入りをふさがない）
  for(const s of[-1,1]){B(s*X,0,Z-.75,s*(X-.62),F,Z,'#6a6f66');B(s*(X+.12),0,Z-.85,s*(X-.72),.7,Z+.1,'#8a867c');for(let j=0;j<5;j++)B(s*(X+.01),.9+j*.36,Z+.005,s*(X-.62),1.08+j*.36,Z+.02,j%2?'#2f3230':'#c8963c');}
  B(-X,F-.28,Z-.4,X,F,Z,'#6a6f66');B(-X,C,Z-.4,X,C+.24,Z,'#6a6f66');const nt=Math.max(4,Math.round(l/1.5));for(let i=0;i<nt;i++){const a=-X+i*l/nt,q=a+l/nt;R(i%2?[a,F-.2,Z-.2]:[a,C+.15,Z-.2],i%2?[q,C+.15,Z-.2]:[q,F-.2,Z-.2],.13,'#767c74');}
  for(let i=0;i<nf;i++){const x=-X+(i+.5)*l/nf;for(const z of[-Z*.35,Z*.45]){B(x-.03,y(z)-.75,z-.03,x+.03,y(z),z+.03,'#3f4442');B(x-.8,y(z)-.85,z-.13,x+.8,y(z)-.73,z+.13,'#3f4442');B(x-.75,y(z)-.88,z-.09,x+.75,y(z)-.85,z+.09,'#fff0c4');}}
  // 天井クレーンと、奥の作業台・工具棚・ドラム缶
  const zc=-Z*.1;B(-X+.3,C-.35,zc-.22,X-.3,C+.05,zc+.22,'#b98a3a');B(-X*.35-.4,C-.75,zc-.35,-X*.35+.4,C-.3,zc+.35,'#4b4f4c');B(-X*.35-.02,C-1.7,zc-.02,-X*.35+.02,C-.7,zc+.02,'#2c2f2d');B(-X*.35-.1,C-1.95,zc-.1,-X*.35+.1,C-1.7,zc+.1,'#c8963c');
  const bx=-X+.6;B(bx,.92,-Z+.25,bx+Math.min(4,l*.3),1.0,-Z+1.05,'#8b6a46');for(const q of[.05,Math.min(4,l*.3)-.15])B(bx+q,.1,-Z+.35,bx+q+.1,.92,-Z+.95,st);B(bx+.2,1.0,-Z+.4,bx+.75,1.3,-Z+.8,'#5d7a86');B(bx+1.1,1.0,-Z+.5,bx+1.3,1.22,-Z+.75,'#7c5a42');B(bx+.1,1.5,-Z+.2,bx+Math.min(3.8,l*.28),2.35,-Z+.28,'#4c5450');for(let i=0;i<7;i++)B(bx+.3+i*.4,1.65,-Z+.28,bx+.38+i*.4,2.2-(i%3)*.14,-Z+.33,i%3?'#9ba09a':'#a8542e');
  B(X-1.7,.1,-Z+.25,X-.7,1.9,-Z+.9,'#a8542e');for(let j=0;j<5;j++)B(X-1.62,.3+j*.31,-Z+.9,X-.78,.55+j*.31,-Z+.93,'#7f4024');drum(X-2.2,-Z+.65,'#5d7a86');drum(X-2.85,-Z+.65,'#a8823c');
  // 屋根の上の換気口と、横の壁の管
  for(let i=0;i<Math.max(1,Math.round(l/9));i++){const x=-X+(i+.5)*l/Math.max(1,Math.round(l/9));B(x-.55,y(-Z*.4)+.1,-Z*.4-.55,x+.55,y(-Z*.4)+.75,-Z*.4+.55,'#6d746e');B(x-.7,y(-Z*.4)+.75,-Z*.4-.7,x+.7,y(-Z*.4)+.87,-Z*.4+.7,'#87796a');}
  R([X+.25,.3,-Z*.5],[X+.25,K-.4,-Z*.5],.2,'#8a5a3c');R([X+.25,.3,-Z*.5+.35],[X+.25,K-.4,-Z*.5+.35],.14,'#7b807a');return P;}
{const o0=bahOf;bahOf=function(id){if(!id.startsWith('p_'))return o0(id);let B=BAB.S.get(id);if(B)return B;const[k,l,w]=id.slice(2).split(':');if(!['park','gar'].includes(k)||!(l>=4&&l<=80&&w>=4&&w<=60))return null;const T=geomFromParts(pkParts(k,+l,+w),{}).T.slice();B={r:{id,name:k==='park'?'駐車場':'格納庫',g:[T,T,T],box:[-l/2,0,-w/2,l/2,k==='park'?.12:PKC(+w)+1.4,w/2],L:+l,W:+w},m:[]};
  for(const[q,b]of BAB.S)if(q.startsWith('p_')&&BAB.S.size>40&&!BA.L.some(o=>o.A.some(s=>s.b===q))){mtFree(b);BAB.S.delete(q);}BAB.S.set(id,B);return B;};
 const n0=bahNeed;bahNeed=function(id){if(!id.startsWith('p_'))return n0(id);const[k,l,w]=id.slice(2).split(':');return Math.max(PX.base.min,Math.round(l*w*(k==='park'?PX.base.park:PX.base.gar)*10)/10);};}
/* ---- 枠の中の場所 ---- */
// 車両 v が、枠 s の中でいる場所（世界）
function pkAt(s,v){if(s.tp)s=tpLot(s);const r=pvR(v);if(!r)return null;const c=Math.cos(s.a),n=Math.sin(s.a),b=r.box,dl=b[3]-b[0],dw=b[5]-b[2],f=r.fr<0?-1:1,m=baPk(s)==='gar'?1.5:.7,z=clamp(-s.w/2+m+(v.al?dw:dl)/2,-s.w/2,s.w/2),h=s.a+(v.al?0:Math.PI/2)+(f<0?Math.PI:0),ch=Math.cos(h),sh=Math.sin(h),ox=(b[0]+b[3])/2,oz=(b[2]+b[5])/2;
  return{x:s.x+v.u*c-z*n-(ox*ch-oz*sh),z:s.z+v.u*n+z*c-(ox*sh+oz*ch),h,y:baSeat(s)[0]+.1,R:{x:s.x+v.u*c-z*n,z:s.z+v.u*n+z*c,a:dl/2,b:dw/2,c:ch,s:sh},H:b[4]};}
// 大きさ box の車両が入る場所。入らないときは理由の短い文。no＝いないものとして数える車両
function pvFit(s,box,no){if(s.tp){if(!baPk(s)&&box[4]>tpHgt(s))return'高さが足りません';s=tpLot(s);}const dl=box[3]-box[0],dw=box[5]-box[2],g=baPk(s)==='gar',m=g?1.5:.7,ed=g?.8:.5;if(!(s.p>=1))return'まだ建てています';if(g&&box[4]+.2>PKC(s.w))return'高さが足りません';
  const T=(s.v||[]).filter(v=>v!==no&&pvR(v)).map(v=>{const b=pvR(v).box,q=(v.al?b[3]-b[0]:b[5]-b[2])/2;return[v.u-q,v.u+q];}).sort((a,b)=>a[0]-b[0]);
  for(const al of[0,1]){if((al?dw:dl)+m>s.w)continue;const w=al?dl:dw;let x=-s.l/2+ed;for(const[a,b]of T.concat([[s.l/2-ed+.9,0]])){if(a-x-.9>=w-1e-6)return{u:x+w/2,al};x=Math.max(x,b+.9);}}
  return(Math.min(dl,dw)+m>s.w||dw+ed*2>s.l)?'枠がせますぎます':'空きがありません';}
/* ---- 描く ---- */
// 停めた車両が見える所：基地と、駐車場にした街の物件
const pvSp=()=>BA.T.length?BA.L.concat(BA.T.filter(p=>baPk(p)&&p.v&&p.v.length).map(p=>({x:p.x,z:p.z,A:[p]}))):BA.L;
function pvDraw(WM){if(!BA.L.length&&!BA.T.length||landTC())return;const e=eyeWorld(),V=[];for(const b of pvSp())if(Math.hypot(b.x-e[0],b.z-e[1])<3200)for(const[s,v]of pvAll(b)){const p=pkAt(s,v);if(p)V.push([Math.hypot(p.x-e[0],p.z-e[1],eye[1]),p,BAB.U.get(v.id)]);}if(!V.length)return;V.sort((a,b)=>a[0]-b[0]);const lm=[.6,.85,1][LAND.q!=null?LAND.q:2]||1;let n0=0,made=0;
  for(const[d,p,B]of V){if(d>2600)continue;let q=d<48*lm&&n0<2?(n0++,0):d<240*lm?1:2;if(!B.m[q]){if(made++){const h=B.m.findIndex(m=>m);if(h<0)continue;q=h;}else mtMesh(B,q);}pvMesh(B,q,M4.mul(WM,M4.mul(M4.tr(p.x,p.y,p.z),M4.ry(-p.h))));}}
// 停めた車両の形を1つ描く。q＝細かさ（0〜2）。隊の遠い車両（js/convoy.js）も使う
function pvMesh(B,q,X){const m=B.m[q],N=m.tri.count;gl.useProgram(PM.p);let o=0;const u=PM.u;gl.uniformMatrix4fv(u.uModel,false,X);gl.uniform1f(u.uAlpha,1);gl.uniform4fv(u.uTint,[0,0,0,0]);gl.bindVertexArray(m.tri.vao);gl.disable(gl.BLEND);
   for(const g of B.r.sg[q]){const c=g.p;gl.uniform4fv(u.uPaint,c?c.c:[0,0,0,0]);gl.uniform1f(u.uPRef,g.pr||0);gl.uniform1f(u.uDirt,c?c.dirt:0);gl.uniform1f(u.uPat,c?c.pat:0);if(c&&c.pat&&c.c2){gl.uniform3fv(u.uPc2,c.c2);gl.uniform3fv(u.uPc3,c.c3||c.c2);}gl.drawArrays(gl.TRIANGLES,o,Math.min(g.n,N-o));o+=g.n;}
   gl.enable(gl.BLEND);gl.uniform4fv(u.uPaint,[0,0,0,0]);gl.uniform1f(u.uPat,0);gl.uniform1f(u.uDirt,0);}
{const _h=hsDraw;hsDraw=function(sky,WM){_h(sky,WM);pvDraw(WM);};
 const _s=hsShadow;hsShadow=function(v,cas,R){_s(v,cas,R);if(!BA.L.length&&!BA.T.length||landTC())return;const P=LAND.PD;gl.useProgram(P.p);for(const b of pvSp())for(const[s,v]of pvAll(b)){const p=pkAt(s,v);if(!p||Math.hypot(p.x-VEH.x,p.z-VEH.z)>R+60)continue;const m=BAB.U.get(v.id).m,g=cas===1?m[2]||m[1]||m[0]:m[1]||m[0]||m[2];if(!g)continue;gl.uniformMatrix4fv(P.u.uModel,false,M4.mul(M4.tr(p.x,p.y,p.z),M4.ry(-p.h)));gl.bindVertexArray(g.tri.vao);gl.drawArrays(gl.TRIANGLES,0,g.tri.count);}};}
// 当たり：駐車場は停めた車両だけ、格納庫は奥と両わきの壁も。返すのは当たる物の高さ（0＝当たらない）
function pvHit(s,x,z,m){for(const v of s.v||[]){const p=pkAt(s,v);if(p&&mtIn(p.R,x,z,m))return p.H;}if(baPk(s)!=='gar')return 0;const R=baRect(s),dx=x-R.x,dz=z-R.z,u=dx*R.c+dz*R.s,q=-dx*R.s+dz*R.c;return Math.abs(u)<R.a+m&&Math.abs(q)<R.b+m&&(q<-R.b+.6+m||Math.abs(u)>R.a-.6-m)?bahOf(s.b).r.box[4]:0;}
/* ---- 買う前に、車庫の車両を1度組み立てて、値段と形を調べる ---- */
function pvQuote(id){if(BAV.Q.has(id))return BAV.Q.get(id);const v=garageList().find(x=>x.id===id);if(!v)return null;let o;try{o=JSON.parse(v.data);}catch(e){return null;}if(o.CFG)delete o.CFG.dmg;const d=JSON.stringify(o),a0=cbAnalyze;let I=null,R=null;cbAnalyze=function(){const r=a0();if(CB.building)/* 元の車両に戻したあとの呼び出しは数えない */I={base:ecNow(),cap:pvCap(),fr:FRONT,fuel:fuelCap(),en:engList().map(e=>ENGINES[e.t].fuel)};return r;};
  try{R=cbBuildOpp({data:d,name:v.name});}finally{cbAnalyze=a0;}if(!R||!I)return null;let B=null;try{const F=FRONT;B=pvBake(R.ops);B.L=R.L;B.W=R.W;}finally{cbFreeOpp(R);}const q=Object.assign(B,{d,name:v.name,img:v.img,slot:id,base:I.base,price:ecTotal(I.base),cap:I.cap,fr:I.fr,fuel:Math.min(.3,I.fuel),t0:v.t}),hv=!(I.fuel>0)&&(I.en.includes('heavy')?'heavy':I.en.includes('coal')?'coal':'');q.inv=hv?{[hv]:Math.min(.3,hv==='coal'?I.cap.small:I.cap.liquid)}:{fuel:q.fuel/* 届いたときの燃料。重油や石炭だけで走る車両には、それを積む */};BAV.Q.clear();BAV.Q.set(id,q);return q;}
/* ---- 旅の保存をまとめて書く。1つでも書けなければ全部戻す ---- */
function pvCommit(f,back){const K=TRIPKEYS,S0={};for(const k of K)S0[k]=localStorage.getItem(k);try{f();for(const k in f.want||{})if(localStorage.getItem(k)!==f.want[k])throw new Error(k);return true;}catch(e){console.warn('base-park',e);for(const k of K)S0[k]==null?localStorage.removeItem(k):0;for(const k of K)if(S0[k]!=null)try{localStorage.setItem(k,S0[k]);}catch(x){}back();return false;}}
const pvId=()=>'v_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const pvPut=r=>{const g=r;return baTx(s=>s.put(g));};
// 買う：代金を払い、枠に届ける。返すのは ''（できた）か理由
async function pvBuy(b,s,id){if(BAV.busy)return'';const q=pvQuote(id);if(!q)return'この車両は組み立てられませんでした';const mx=s.tp?PX.prop.cars:BAV.max;if(pvAll(b).length>=mx)return s.tp?`${mx}台までです`:`1つの基地に${mx}台までです`;const f=pvFit(s,q.box);if(typeof f==='string')return f;if(CR<q.price)return`あと${ecCr(q.price-Math.floor(CR))}足りません`;
  BAV.busy=true;try{const r={id:pvId(),k:'v',t:Date.now(),d:q.d,eco:{base:q.base,guild:null},ev:q.d,inv:Object.assign({},q.inv),name:q.name,img:q.img,slot:id,g:q.g,sg:q.sg,box:q.box,L:q.L,W:q.W,cap:q.cap,fr:q.fr};try{await pvPut(r);}catch(e){return'保存できませんでした（端末の保存場所がいっぱいです）';}
   const v={id:r.id,u:f.u,al:f.al,n:r.name},c0=CR;BAB.U.set(r.id,{r,m:[]});const go=()=>{s.v=(s.v||[]).concat(v);CR-=q.price;saveCr();const j=baJson();localStorage.setItem('crawlerBase',j);go.want={crawlerBase:j};};
   if(!pvCommit(go,()=>{s.v=s.v.filter(x=>x!==v);CR=c0;}))return'保存できませんでした（端末の保存場所がいっぱいです）';LAND.dirty=1;return'';}finally{BAV.busy=false;}}
// 乗り換えられないときの理由
function pvWhy(b,s,v){const r=pvR(v);if(!r)return'この車両を読み込めません';const u=jobUse(),C=r.cap||{},n=crew.length;for(const[k,t]of[['big','コンテナ'],['small','小口の荷台'],['liquid','液体タンク'],['rad','遮蔽コンテナ']])if((u[k]||0)>0){const h=k==='small'?x=>x.parts:k==='liquid'?x=>x.liquid:k==='rad'?x=>x.rad:null,own=h?Object.keys(r.inv||{}).reduce((a,q)=>a+(RES[q]&&!RES[q].food&&!RES[q].fuelres&&q!=='drink'&&q!=='shio'&&h(RES[q])?r.inv[q]:0),0):0;if((C[k]||0)-own<u[k])return`仕事の荷が載りません（${t}）`;}if(u.pass>0&&u.pass>(C.pass||0))return'乗客の寝床が足りません';return'';}
// 乗る：今の車両を枠に停め、停めてあった車両に乗る。今の車両がその枠に入らなければ、基地のほかの枠へ
async function pvRide(b,s,v){if(BAV.busy)return'';const w=pvWhy(b,s,v);if(w)return w;const B=pvR(v),ops=pvOps(),k=pvBake(ops);let S=s,f=pvFit(s,k.box,v),why=f;if(typeof f==='string')for(const o of b.A)if(o!==s&&baPk(o)&&typeof(f=pvFit(o,k.box))!=='string'){S=o;break;}if(typeof f==='string')return'今の車両を停める'+(why==='空きがありません'?'空きがありません':'所がありません（'+why+'）');
  BAV.busy=true;const img=vehThumb();try{const g=garageList().find(x=>x.id===curSlot),I={},P={};for(const q in INV)(BAV.EAT.includes(q)?P:I)[q]=INV[q];const E=ECO||{v:1};
   const cy=JSON.parse(JSON.stringify(B.inv||{}));
   const r=Object.assign(k,{id:pvId(),k:'v',t:Date.now(),d:snapshot(),eco:{base:E.base||null,guild:E.guild||null},ev:localStorage.getItem('crawlerEcoVeh'),inv:I,name:g?g.name:ECO&&ECO.nm||'前の車両',img,slot:curSlot,cap:pvCap(),fr:FRONT});
   // 食べ物と飲料水は、入る分だけ人と一緒に移る。入らない分は今の車両に残す
   const old={INV,E:ECO&&JSON.parse(JSON.stringify(ECO)),V:Object.assign({},VEH),sv:s.v,Sv:S.v,cs:curSlot,d:r.d};
   try{await pvPut(r);}catch(e){return'保存できませんでした（端末の保存場所がいっぱいです）';}
   const load=(d,sl)=>{vehUiReset();restore(JSON.parse(d));items=items.filter(it=>ITEMS[it.t]);selSet.clear();pending=null;curLv=0;setCurSlot(sl&&garageList().some(x=>x.id===sl)?sl:null);changed(true);};
   const p=pkAt(s,v),fw=FRONT,left={};
   const go=()=>{INV=Object.assign({},cy);load(B.d,B.slot);for(const q of BAV.EAT){const a=P[q]||0;if(!a)continue;INV[q]=INV[q]||0;const t=Math.min(a,Math.max(0,capLeft(q)));INV[q]+=t;if(a-t>1e-6)left[q]=a-t;}
    s.v=s.v.filter(x=>x!==v);S.v=(S.v||[]).concat({id:r.id,u:f.u,al:f.al,n:r.name});ECO=Object.assign({},ECO||{v:1});ECO.base=B.eco.base||ecNow();ECO.nm=B.name;if(B.eco.guild)ECO.guild=B.eco.guild;else delete ECO.guild;
    const j=baJson(),d=snapshot(),iv=JSON.stringify(INV),ec=JSON.stringify(ECO);localStorage.setItem('crawlerBase',j);localStorage.setItem(SAVEKEY,d);localStorage.setItem('crawlerInv',iv);localStorage.setItem('crawlerEco',ec);try{B.ev?localStorage.setItem('crawlerEcoVeh',B.ev):localStorage.removeItem('crawlerEcoVeh');}catch(e){localStorage.removeItem('crawlerEcoVeh');}go.want={crawlerBase:j,[SAVEKEY]:d,crawlerInv:iv,crawlerEco:ec};};
   const ok=pvCommit(go,()=>{s.v=old.sv;S.v=old.Sv;INV=old.INV;ECO=old.E;load(old.d,old.cs);});if(!ok)return'保存できませんでした。今の車両のままです';
   BAB.U.set(r.id,{r,m:[]});const o=BAB.U.get(v.id);if(o){mtFree(o);BAB.U.delete(v.id);}
   if(Object.keys(left).length){for(const q in left)r.inv[q]=left[q];pvPut(r).catch(()=>{});}
   history.length=0;redoStack.length=0;Object.assign(VEH,{x:old.V.x,z:old.V.z,h:old.V.h+(fw!==FRONT?Math.PI:0),v:0,vs:0,pitch:0,roll:0,tip:null});VEH.y=groundH(VEH.x,VEH.z);if('lastH'in VEH)VEH.lastH=VEH.h;travel=0;recenterTerrain();saveWorld();ecBtn();LAND.dirty=1;GLdirty=true;GLtrackKey='';return'';}finally{BAV.busy=false;}}
{const l0=lifeTick;lifeTick=function(h){if(!BAV.busy)l0(h);};}
/* ---- 格納庫：近くにいれば、改造と修理ができる ---- */
const baGar=()=>BUILDMODE||!BA.L.length?null:BA.L.find(b=>Math.hypot(b.x-VEH.x,b.z-VEH.z)<BA.reach&&b.A.some(s=>baPk(s)==='gar'&&s.p>=1));
{const s0=setEditMode;setEditMode=function(m){if(m==='view'||CFG.freeEdit||cityAt(VEH.x,VEH.z)||!baGar())return s0.apply(this,arguments);const o='freeEdit'in CFG,f=CFG.freeEdit;CFG.freeEdit=true;try{return s0.apply(this,arguments);}finally{if(o)CFG.freeEdit=f;else delete CFG.freeEdit;}};}
const pvFix=()=>{const V=cbMe(),D=cbD(CFG.dmg||{});return V?Object.assign({V,D},cbLost(V,D)):{hp:0,cost:0};};
