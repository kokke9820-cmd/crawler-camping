'use strict';
/* ==== 街の物件（作者が決めたこと 2026-12-24「おすすめで進めて」：廃屋とすぐ使える家の2種類・店番・自分で組んだ建物に替えられる・手放すと半額。Kenshi を手本に） ====
   ・BA.T＝買った物件（旅の保存 crawlerBase の T）。1つは {tp:1,k:'house',id,c 街,n 大きさ s・m・l,x,z,a 向き,l 奥行き,w 幅,y 家の形 [種類,階,番号,壁の色,差し色],r 廃屋だったか,b 建物の名札（''＝街の家のまま）,m 入れた建材,p できた割合,st 余った建材,S 倉庫,C 店番,sl 売る物,till 売り上げ,pd 払ったお金}
     基地の建物と同じ形（k・x・z・a・l・w・b・m・p）なので、建材を入れる・形を描く・荷を動かす・人を残す仕組みは、基地の物をそのまま使う
   ・売り家は、決まった家の表を持たない。いま建っている街の家から、大きさ・階・道からの近さで選ぶ（tpSale）。街を作り直しても、選び直すだけで動く。買った物件は、場所と大きさを自分で覚えている
   ・廃屋は、下の街の家を隠して（mtHide）、作りかけの形で描く。数字は js/price.js の PX.prop */
const TPK=new Map();let TPV=0;const TPW={sv:0,t:null};
const tpVer=()=>TPV+'.'+BA.T.map(p=>p.id+p.b).join();
const tpDef=p=>PX.prop.size[p.n],tpDone=p=>!p.b||p.p>=1,tpCity=p=>MAP.cities.find(c=>c.name===p.c);
const tpOwn=p=>p.b&&!p.b.startsWith('t_');// 自分で組んだ建物に替えてあるか
function tpBeds(p){if(!tpDone(p))return 0;return tpOwn(p)?Math.max(tpDef(p)[5],bwBeds(p.b))/* 寝床を置いていなくても、店番は残せる */:tpDef(p)[3];}
const tpCap=p=>tpDone(p)?tpDef(p)[4]:0,tpShop=p=>tpDone(p)?tpDef(p)[5]:0;
if(!BUILDMODE)BA.T=(BA.T0||[]).filter(p=>p&&typeof p.id==='string'&&typeof p.c==='string'&&PX.prop.size[p.n]&&[p.x,p.z,p.a,p.l,p.w].every(baNum)&&Array.isArray(p.y)).map(p=>Object.assign(p,{tp:1,k:'house',b:typeof p.b==='string'?p.b:'',m:baNum(p.m)?p.m:0,p:baNum(p.p)?p.p:0,st:baNum(p.st)?Math.max(0,p.st):0,till:baNum(p.till)?p.till:0,pd:baNum(p.pd)?p.pd:0,sl:p.sl&&typeof p.sl==='object'?p.sl:{},S:Object.fromEntries(Object.entries(p.S||{}).filter(([k,v])=>RES[k]&&baNum(v)&&v>0)),v:Array.isArray(p.v)?p.v.filter(v=>v&&typeof v.id==='string'&&baNum(v.u)):undefined,C:Array.isArray(p.C)?p.C.filter(c=>c&&typeof c.name==='string'&&baNum(c.id)&&baNum(c.pay)).map(c=>Object.assign(c,{pr:{},w:null})):[]}));
/* ---- 売り家を選ぶ ---- */
const tpHash=(x,z)=>{const v=Math.sin(Math.round(x)*127.1+Math.round(z)*311.7)*43758.5453;return v-Math.floor(v);};
const tpHex=v=>'#'+[v%256,Math.floor(v/256)%256,Math.floor(v/65536)].map(k=>Math.round(k).toString(16).padStart(2,'0')).join('');
// 家から、いちばん近い道のふちまで
const tpRoad=(c,x,z)=>HSH&&HSH.c===c&&typeof hszStD==='function'?hszStD(x-c.x,z-c.z):roadDist(x,z);
// 街の売り家（買った物も入る）。街の家ができる前は null
function tpAll(name){if(!PX.prop.towns.includes(name))return[];const c=MAP.cities.find(o=>o.name===name),H=c&&c.HI;if(!H||!H.ok)return null;const q0=TPK.get(name);if(q0&&q0.H===H)return q0.L;const D={s:[],m:[],l:[]},A=PX.prop.area,lots=HSH&&HSH.c===c?HSH.lots||[]:[];
  for(const q of H.C.values())for(const[ai,l]of q.L0||q.L){const a=H.A[ai];if(!['hsa','hsf','hsg','hsb'].includes(a.sty)&&HSH&&HSH.c===c||a.sty==='tree'||a.sty==='yd'||a.h>8.5)continue;for(let i=0;i<l.length;i+=HSI){const d=a.d*l[i+4],w=a.w*l[i+6],f=Math.max(1,Math.round((a.h*l[i+5]-.3)/HSH3)),s=d*w,x=l[i],z=l[i+2],n=['s','m','l'].find(k=>s>=A[k][0]&&s<=A[k][1]);if(!n||f>2||Math.min(d,w)<4.5)continue;
    if(lots.length&&(n==='l')!==lots.some(t=>Math.hypot(t[0]-x,t[1]-z)<2))continue;D[n].push({x,z,a:-l[i+3],l:d,w,y:[a.sty,f,a.i,tpHex(l[i+8]),l[i+9]>=0?tpHex(l[i+9]):'#8a6a4a'],h:tpHash(x,z)});}}
  const L=[];for(const n of['l','m','s']){let k=0;const T=D[n].sort((p,q)=>p.h-q.h||p.x-q.x);for(const o of T){if(k>=PX.prop.n[n])break;if(n!=='l'&&(L.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<130)||tpRoad(c,o.x,o.z)>Math.max(o.l,o.w)/2+7))continue;const r=k%2===0?1:0;L.push({id:'t'+Math.round(o.x)+'_'+Math.round(o.z),c:name,n,x:+o.x.toFixed(2),z:+o.z.toFixed(2),a:+o.a.toFixed(4),l:+o.l.toFixed(2),w:+o.w.toFixed(2),y:o.y,r,price:PX.prop.size[n][r?1:2]});k++;}}
  TPK.set(name,{H,L});TPV++;return L;}
const tpR=(p,m)=>({x:p.x,z:p.z,a:p.l/2+(m||0),b:p.w/2+(m||0),c:Math.cos(p.a),s:Math.sin(p.a)});
// いま買える家。買った家と、自由制作の「街に置く」で置いた建物の下は外す
function tpSale(name){const L=tpAll(name);return L&&L.filter(o=>!BA.T.some(p=>p.c===name&&mtHitR(tpR(p,-.3),tpR(o,-.3)))&&!(MT.ready&&MT.city===name&&MT.P.some(p=>MT.B.has(p.b)&&mtHitR(mtRect(p),tpR(o,-.3)))));}
/* ---- 廃屋の形：家の形を、でこぼこの高さで切り落とし、内側の面・土間・がれき・折れた梁を足す ---- */
function tpRuin(T,L,W,q,top,seed){const N=STRIDE,O=[],H=Math.min(top,7),nz=(x,z)=>{const v=Math.sin(x*12.9+z*78.2+seed*3.7)*43758.5;return v-Math.floor(v);},sm=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;return(nz(i,j)*(1-u)+nz(i+1,j)*u)*(1-v)+(nz(i,j+1)*(1-u)+nz(i+1,j+1)*u)*v;};
  // 切る高さ：角は残り、真ん中ほど低く崩れる
  const cut=(x,z)=>H*(.1+.3*sm(x*.45+9,z*.45+4)+.22*sm(x*1.3,z*1.3)+.42*Math.pow(Math.min(1,Math.abs(x)/(L/2))*Math.min(1,Math.abs(z)/(W/2)),3));
  const mid=(a,b,t)=>{const v=new Array(N);for(let k=0;k<N;k++)v[k]=a[k]+(b[k]-a[k])*t;return v;},put=(a,b,c)=>{for(const v of[a,b,c])for(let k=0;k<N;k++)O.push(v[k]);/* 内側：裏返して暗くする */for(const v of[a,c,b])for(let k=0;k<N;k++)O.push(k<3?v[k]-v[k+3]*.16:k<6?-v[k]:k<9?v[k]*.62:v[k]);};
  const clip=(a,b,c)=>{const P=[a,b,c],F=P.map(v=>v[1]-cut(v[0],v[2])),Q=[];for(let i=0;i<3;i++){const j=(i+1)%3;if(F[i]<=0)Q.push(P[i]);if((F[i]<=0)!==(F[j]<=0))Q.push(mid(P[i],P[j],F[i]/(F[i]-F[j])));}for(let i=2;i<Q.length;i++)put(Q[0],Q[i-1],Q[i]);};
  const mx=[.7,1.2,3][q],div=(a,b,c,n)=>{const d=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1],p[2]-r[2]),e=[d(a,b),d(b,c),d(c,a)],m=Math.max(...e);if(m<=mx||n>9)return clip(a,b,c);const i=e.indexOf(m),[x,y,z]=i===0?[a,b,c]:i===1?[b,c,a]:[c,a,b],h=mid(x,y,.5);div(x,h,z,n+1);div(h,y,z,n+1);};
  const V=i=>Array.from(T.subarray(i,i+N));for(let i=0;i<T.length;i+=N*3){const y=[T[i+1],T[i+N+1],T[i+N*2+1]];if(Math.min(...y)>H*.95)continue;div(V(i),V(i+N),V(i+N*2),0);}
  const P=[],B=(x,z,a,b,h0,h1,c)=>P.push(boxPart(x-a,h0,z-b,x+a,h1,z+b,c)),C=['#b9a47e','#a08c6c','#c8b48e','#8a7a62','#7d6a58'];B(0,0,L/2-.25,W/2-.25,-.2,.06,'#9a8566');
  const n=Math.round(L*W*[.5,.3,.08][q]);for(let i=0;i<n;i++){const u=nz(i,1),v=nz(i,2),e=nz(i,3),x=(u-.5)*(L-1)*(e<.2?1.16:1),z=(v-.5)*(W-1)*(e<.2?1.16:1),k=.12+.38*nz(i,4)*nz(i,5)+.12,hp=.55*sm(x*.5+30,z*.5+7);B(x,z,k,k*(.6+.6*nz(i,6)),-.1,hp+k*(.7+.6*nz(i,7)),C[(nz(i,8)*5)|0]);}
  // 折れた梁
  const m=q>1?0:3+Math.round(L*W/60);for(let i=0;i<m;i++){const x=(nz(i,11)-.5)*(L-2),z=(nz(i,12)-.5)*(W-2),a=nz(i,13)*TAU,l=1.6+nz(i,14)*2.6,b=beamPart([x,.15,z],[x+Math.cos(a)*l,.4+nz(i,15)*2.2,z+Math.sin(a)*l],.17,i%2?'#5e4a38':'#6e5946');if(b)P.push(b);}
  const G=geomFromParts(P,{}).T,R=new Float32Array(O.length+G.length);R.set(O);R.set(G,O.length);return R;}
/* ---- 家の形：街の家と同じ作り方で、同じ大きさの物を作る（廃屋と、直した家） ---- */
const tpName=(y,l,w)=>'t_'+[y[0],l.toFixed(1),w.toFixed(1),y[1],y[2],y[3],y[4]].join(':');
{const o0=bahOf;bahOf=function(id){if(typeof id!=='string'||!id.startsWith('t_'))return o0(id);let B=BAB.S.get(id);if(B)return B;const ru=id.endsWith(':r'),[s,l,w,f,i,wc,ac]=id.slice(2).split(':');if(!HSTY[s]||!(l>2&&l<40&&w>2&&w<40))return null;const g=[0,1,2].map(q=>bahGeo([0,0,s,[+l,+w,+f],+i,wc,ac],q)).map((T,q,A)=>ru?tpRuin(A[Math.max(1,q)],+l,+w,q,bahBox(A[2])[4],+i+l*3+w*7):T),box=bahBox(g[0]);B={r:{id,name:'家',g,box,L:+l,W:+w},m:[]};BAB.S.set(id,B);return B;};
 const n0=bahNeed;bahNeed=function(id){if(typeof id!=='string'||!id.startsWith('t_'))return n0(id);const[,l,w,f]=id.slice(2).split(':');return Math.max(PX.base.min,Math.round(l*w*f*PX.prop.mat*10)/10);};}
// 停める所として見た土地（駐車場にしていない家は、中に入れる）
const TPLT=new WeakMap();function tpLot(p){const k=[p.x,p.z,p.a,p.t||0,p.b].join();let q=TPLT.get(p);if(!q||q.k0!==k){const own=tpOwn(p),r=own?p.t||0:0;q={k0:k,x:p.x,z:p.z,a:p.a+r*Math.PI/2,l:r%2?p.w:p.l,w:r%2?p.l:p.w};TPLT.set(p,q);}q.b=baPk(p)?p.b:'p_park';q.v=p.v;q.p=p.p;return q;}
const tpHgt=p=>{const B=bahOf(p.b||tpName(p.y,p.l,p.w));return B?B.r.box[4]:3;};
const tpPark=p=>'p_park:'+Math.max(p.l,p.w).toFixed(1)+':'+Math.min(p.l,p.w).toFixed(1);
const tpNeed=o=>o.r?bahNeed(tpName(o.y,o.l,o.w)):0;
/* ---- 買う・直す・建て替える・手放す。返すのは ''（できた）か、できない短い理由 ---- */
const TPNG='保存できませんでした（端末の保存場所がいっぱいです）';
// お金・積荷・物件をまとめて書く
function tpCommit(f){const c0=CR,I0=INV,T0=BA.T,J0=JSON.stringify(BA.T);const go=()=>{INV=Object.assign({},I0);f();const i=JSON.stringify(INV),j=baJson();localStorage.setItem('crawlerInv',i);localStorage.setItem('crawlerBase',j);localStorage.setItem('crawlerCr',String(CR));go.want={crawlerInv:i,crawlerBase:j,crawlerCr:String(CR)};};
  const ok=pvCommit(go,()=>{CR=c0;INV=I0;/* 物件の中身を元へ。同じ物を指したまま直す（画面が古い物をつかまないように） */const O=JSON.parse(J0);T0.forEach((p,i)=>{for(const k in p)delete p[k];Object.assign(p,O[i]);});BA.T=T0;});LAND.dirty=1;return ok?'':TPNG;}
const tpShort=n=>`あと${ecCr(Math.ceil(n-Math.floor(CR)))}足りません`;
function tpBuy(o){if(!(tpSale(o.c)||[]).some(q=>q.id===o.id))return'もう売りに出ていません';if(CR<o.price)return tpShort(o.price);
  return tpCommit(()=>{CR-=o.price;BA.T=BA.T.concat({tp:1,k:'house',id:o.id,c:o.c,n:o.n,x:o.x,z:o.z,a:o.a,l:o.l,w:o.w,y:o.y,r:o.r,b:o.r?tpName(o.y,o.l,o.w):'',m:0,p:o.r?0:1,st:0,S:{},C:[],sl:{},till:0,pd:o.price});});}
// 車両の建材を入れる。入れた分だけ、街にいる間に建っていく
function tpFeed(p){if(tpDone(p))return'';const w=bahNeed(p.b)-p.m;if(w<=1e-6)return'';if(!((p.st||0)+(INV.mat||0)>1e-6))return'建材がありません';return tpCommit(()=>{let q=w;const a=Math.min(p.st||0,q);p.st-=a;q-=a;const b=Math.min(INV.mat||0,q);if(b>0){INV.mat-=b;if(INV.mat<1e-6)delete INV.mat;}p.m+=a+b;});}
// 自分で組んだ建物の置き方：土地に入る向き。入らないときは null
function tpFit(p,id){const B=bahOf(id);if(!B)return null;const b=B.r.box,L=b[3]-b[0],W=b[5]-b[2],e=.4;return L<=p.l+e&&W<=p.w+e?0:L<=p.w+e&&W<=p.l+e?1:null;}
// 建て替える。id＝'u_'車庫の建物、''＝元の家に戻す
function tpSwap(p,id){if(!tpDone(p)&&p.m>0)return'直している途中です';if(p.v&&p.v.length)return'車両が停まっています';if(p.C.length)return'店番がいます';if(bwUse(p)>.0005)return'倉庫に荷があります';let b=id,t=0;if(id){t=tpFit(p,id);if(t==null)return'この土地には大きすぎます';/* 駐車場の出入り口は、近い道へ向ける */if(id.startsWith('p_')){const c=tpCity(p),q=p.a+t*Math.PI/2,f=k=>tpRoad(c,p.x-Math.sin(q)*k,p.z+Math.cos(q)*k);if(c&&f(-9)<f(9))t+=2;}b=bahCopy(id);if(!b)return'この建物は使えません';}else b=p.r?tpName(p.y,p.l,p.w):'';
  if(b===p.b)return'';return tpCommit(()=>{p.st=(p.st||0)+p.m*PX.base.back;p.b=b;p.t=t;p.m=0;p.p=b?0:1;});}
const tpBack=p=>Math.floor((p.pd+(p.m+(p.st||0))*PX.goods.mat.base)*PX.prop.back);
function tpSellWhy(p){return p.C.length?'店番がいます':(p.v&&p.v.length)?'車両が停まっています':bwUse(p)>.0005?'倉庫に荷が残っています':'';}
function tpSell(p){const y=tpSellWhy(p);if(y)return y;const n=tpBack(p)+Math.floor(p.till);return tpCommit(()=>{CR+=n;BA.T=BA.T.filter(q=>q!==p);});}
/* ---- 店番 ---- */
const tpStayWhy=(p,c)=>!tpDone(p)?'先に家を直します':!tpShop(p)?'小さな家には店を出せません':p.C.length>=tpShop(p)?'店番がいます':bwStayWhy(p,c);
const tpStay=(p,c)=>tpStayWhy(p,c)||bwStay(p,c,{});
// 街が満額で買う残りと、1日に売れる額の中で、倉庫の荷を売る（h 時間）
function tpStep(p,h){const c=p.C[0];if(!c||!tpDone(p))return;const d=h/24;c.on=0;c.no='';c.owed=(c.owed||0)+c.pay*d;c.health=Math.min(100,(c.health==null?100:c.health)+12*d);p.till=Math.max(0,p.till-PX.prop.eat*d);let left=PX.prop.day*d*(1+.15*skillLv(c,'acct'));
  const K=Object.keys(p.sl).filter(k=>p.sl[k]&&bwHas(p,k)>1e-6);c.no=!Object.keys(p.sl).some(k=>p.sl[k])?'売る物を選んでいません':!K.length?'売る荷がありません':'';for(const k of K.sort((a,b)=>(sellPrice(p.c,b)||0)-(sellPrice(p.c,a)||0))){const q=sellPrice(p.c,k);if(!(q>0))continue;const n=Math.min(bwHas(p,k),ecFull(p.c,k),left/q);if(!(n>1e-7))continue;const g=ecSell(p.c,k,n,true);bwAdd(p,k,-n);p.till+=g;left-=g;c.on=k;if(left<=1e-6)break;}
  if(!c.on&&!c.no)c.no='街が買う分が空くのを待っています';if(c.on){c.wx=(c.wx||0)+d;if(c.wx>=1){c.wx-=1;c.xp=c.xp||{};c.xp.acct=(c.xp.acct||0)+1;}}}
const tpState=p=>{const c=p.C[0];return!c?[0,'']:c.on?[1,RES[c.on].name+'を売っている']:[0,c.no||''];};
// 街に来たときに、たまった売り上げを受け取る
function tpTake(name){const L=BA.T.filter(p=>p.c===name&&p.till>=1);if(!L.length)return 0;let n=0;const y=tpCommit(()=>{for(const p of L){const a=Math.floor(p.till);p.till-=a;n+=a;}CR+=n;});return y?0:n;}
/* ---- 時間 ---- */
const tpAt=p=>{const c=tpCity(p);return!!c&&Math.hypot(c.x-VEH.x,c.z-VEH.z)<c.r+(HSH&&HSH.c===c?620:300);};
function tpTick(){const m=gameMin;if(TPW.t==null||m<TPW.t){TPW.t=m;return;}let h=(m-TPW.t)/60;if(h<.25)return;TPW.t=m;h=Math.min(h,240);const L=BA.T.filter(p=>p.C.length);if(!L.length)return;TPW.sv+=h;while(h>1e-9){const q=Math.min(1,h);for(const p of L)tpStep(p,q);h-=q;}if(TPW.sv>=1){TPW.sv=0;baSave();}}
// 直す・建てるのは、街に止まっている間だけ（荒野の基地と同じ速さ）
function tpBuild(h){if(!DRIVE.on||Math.abs(VEH.v||0)>.5)return;for(const p of BA.T){if(!p.b||p.p>=1||!tpAt(p))continue;const m=baMax(p);if(p.p>=m)continue;p.p=Math.min(m,p.p+h/(bahNeed(p.b)*PX.base.hour)*(1+.25*Math.max(0,crew.length-1)));LAND.dirty=1;if(p.p>=m||(TPW.b=(TPW.b||0)+h)>1){TPW.b=0;baSave();}}}
{const l0=lifeTick;lifeTick=function(h){l0(h);if(!BUILDMODE&&!TESTMODE&&!TOURMODE&&!BAV.busy&&BA.T.length&&h>0){tpBuild(h);tpTick();}};}
{const o0=openCity;openCity=function(c){if(!BUILDMODE&&c)tpTake(c.name);return o0.apply(this,arguments);};}
/* ---- 描く：廃屋・直した家・自分で組んだ建物 ---- */
// 街の家を隠す所（js/my-town.js の mtHide が呼ぶ）。隣の家まで消さないよう、少し内側で当てる
function tpHid(){if(BUILDMODE||TOURMODE)return[];const o=[];for(const n of PX.prop.towns)for(const q of tpAll(n)||[])if(q.r&&!BA.T.some(p=>p.id===q.id))o.push(tpR(q,-.6));for(const p of BA.T)if(p.b)o.push(tpR(p,-.6));return o;}
// 建物の形の真ん中を、土地の真ん中に合わせて置く
function tpSh(p,b,f){const B=bahOf(b);if(!B)return null;const x=B.r.box,own=!b.startsWith('t_'),r=own?p.t||0:0,a=p.a+r*Math.PI/2,u=own?(x[0]+x[3])/2:0,v=own?(x[2]+x[5])/2:0,c=Math.cos(a),s=Math.sin(a);return{x:p.x-u*c+v*s,z:p.z-u*s-v*c,a,l:r%2?p.w:p.l,w:r%2?p.l:p.w,b,p:f,B};}

function tpList(){if(BUILDMODE||TOURMODE)return[];const k=TPV+'|'+BA.T.map(p=>p.id+p.b+p.p.toFixed(3)).join()+(BAB.ok?1:0);if(TPW.k===k)return TPW.L;const o=[];for(const n of PX.prop.towns)for(const q of tpAll(n)||[])if(q.r&&!BA.T.some(p=>p.id===q.id))o.push(tpSh(q,tpName(q.y,q.l,q.w)+':r',1));/* 直している間は、廃屋に重ねて、直った所から形が現れる */for(const p of BA.T)if(p.b){if(p.b.startsWith('t_')&&p.p<1)o.push(tpSh(p,p.b+':r',1));if(p.p>0)o.push(tpSh(p,p.b,p.p));}TPW.k=k;return TPW.L=o.filter(Boolean);}
function tpDraw(WM){if(BUILDMODE||TOURMODE||landTC())return;const N=PX.prop.towns.map(n=>MAP.cities.find(c=>c.name===n)).filter(c=>c&&GM.city[(MAP.draws||MAP.cities).indexOf(c)]/* 街の形ができる前は、廃屋だけを砂の上に出さない */&&Math.hypot(c.x-VEH.x,c.z-VEH.z)<c.r+(c.far||1400)+420);if(!N.length)return;const L=tpList();if(!L.length)return;const e=eyeWorld(),c=N[0],lm=[.6,.85,1][LAND.q!=null?LAND.q:2]||1;let made=0,tri=0;gl.useProgram(PM.p);if(c.far)gl.uniform2fv(PM.u.uFogD,[(c.f0||420)-(WX.fk||0)*((c.f0||420)+1250),(c.f1||c.far*2.4)*(1-.93*(WX.fk||0))]);
  for(const[d,s]of L.map(s=>[Math.hypot(s.x-e[0],s.z-e[1],eye[1]),s]).sort((a,b)=>a[0]-b[0])){if(d>1600)break;const B=s.B;let q=d<110*lm?0:d<360*lm?1:2;if(q===0&&tri>200000*lm)q=1;if(!B.m[q]){if(made++){const h=B.m.findIndex(m=>m);if(h<0)continue;q=h;}else baMesh(B,q);}const m=B.m[q],n=m.tri.count;m.tri.count=baTri(B,m,s.p);tri+=m.tri.count/3;gl.useProgram(PM.p);drawMesh(m,M4.mul(WM,baMat(s)));m.tri.count=n;}
  gl.useProgram(PM.p);if(c.far)gl.uniform2fv(PM.u.uFogD,fogD());}
{const _h=hsDraw;hsDraw=function(sky,WM){_h(sky,WM);tpDraw(WM);};}
{const _s=hsShadow;hsShadow=function(v,cas,R){_s(v,cas,R);if(BUILDMODE||TOURMODE||landTC()||!TPW.L)return;const P=LAND.PD;let u=0;for(const s of TPW.L){if(Math.hypot(s.x-VEH.x,s.z-VEH.z)>R+60)continue;const B=s.B,g=cas===1?B.m[2]||B.m[1]||B.m[0]:B.m[1]||B.m[0]||B.m[2];if(!g)continue;if(!u++)gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uModel,false,baMat(s));gl.bindVertexArray(g.tri.vao);gl.drawArrays(gl.TRIANGLES,0,baTri(B,g,s.p));}};}
