'use strict';
/* ==== 荒野の基地の建物（作者が決めたこと 2026-12-24：建材は街で買い、自分の車両で運んで建てる） ====
   ・建てられる物：すぐ使える建物（BAH。街の家の形 js/house.js から作る）と、自分で組んだ建物（js/my-town.js の MT.B）
   ・自分で組んだ建物は、建てるときに形を写して別の入れ物（IndexedDB の crawlerBaseB）に残す。車庫から消しても、基地の建物は消えない
   ・建物の場所 s（js/base.js の house）に足す物：b 建物の名札・m 運び込んだ建材(t)・p できた割合(0〜1)
   ・建てている間は、下から順に形が現れる。基地から離れると止まる */
const BAH=[['tent','天幕','dren_o',[5.5,7],1,'#c9b48c','#a8542e'],['hut','外板の小屋','harsha_o',[5,6],0,'#b59468','#6f8ca0'],['pod','筒の家','harsha_o',[5,8],1,'#c4ab84','#7690a4'],['home','平屋','kel',[7,9],0,'#cdb691','#5e7f86'],['store','倉庫','dren',[8.5,10],3,'#a99a82','#7a5c40'],['two','2階建ての家','harsha',[8,10,2],4,'#cbb08a','#6f8ca0']];
const BAB={U:new Map(),S:new Map(),ok:false};
// 街の家の形（11個ずつの数）を、車両や建物と同じ並び（STRIDE）に直す
function bahGeo(h,q){const K=hsKit(q,4177+h[4]*911),sp=h[3].length>2?h[3]:h[3].concat(1);HSTY[h[2]](K,sp,h[4]);const T=K.T,n=T.length/HSV,O=new Float32Array(n*STRIDE),w=hsC(h[5]),a=hsC(h[6]);
  for(let i=0,p=0,o=0;i<n;i++,p+=HSV,o+=STRIDE){let m=T[p+10],c=[T[p+6],T[p+7],T[p+8]],k=T[p+9];if(m>9.5)m-=10;if(m>2.5){const r=(c[0]*64*.377)%1;c=[.13+r*.05,.14+r*.06,.16+r*.07];k=r<.6?2:0;}else if(m>.5){const t=m>1.5?a:w;c=c.map((v,j)=>v*t[j]);}for(let j=0;j<6;j++)O[o+j]=T[p+j];O[o+6]=c[0];O[o+7]=c[1];O[o+8]=c[2];O[o+9]=k;}return O;}
const bahBox=T=>{const b=[1e9,0,1e9,-1e9,-1e9,-1e9];for(let i=0;i<T.length;i+=STRIDE){for(let k=0;k<3;k++){const v=T[i+k];if(k!==1&&v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v;}}return b;};
// 名札から建物を出す。s_＝すぐ使える建物、u_＝車庫の建物、それ以外＝基地に写した建物
function bahOf(id){let B=BAB.S.get(id)||BAB.U.get(id);if(B)return B;if(id.startsWith('s_')){const h=BAH.find(h=>h[0]===id.slice(2));if(!h)return null;const g=[0,1,2].map(q=>bahGeo(h,q)),box=bahBox(g[0]);B={r:{id,name:h[1],g,box,L:h[3][0],W:h[3][1]},m:[]};BAB.S.set(id,B);return B;}
  if(id.startsWith('u_')){const o=MT.B.get(id.slice(2));if(!o)return null;return{r:o.r,m:o.m};}return null;}
const bahAll=()=>BAH.map(h=>'s_'+h[0]).concat([...MT.B.values()].map(B=>B.r).sort((a,b)=>(b.t||0)-(a.t||0)).map(r=>'u_'+r.id));
// 要る建材(t)：床の広さと高さで決める（6×5マスの平屋で約4t）
let bahNeed=id=>{const B=bahOf(id);if(!B)return 0;const b=B.r.box;return Math.max(PX.base.min,Math.round(B.r.L*B.r.W*Math.max(1,b[4]/3.4)*PX.base.mat*(id==='s_tent'?PX.base.tent:1)*10)/10);};
/* ---- 自分で組んだ建物の写しを残す入れ物 ---- */
let BADB=null;const baDB=()=>BADB||(BADB=new Promise((res,rej)=>{const q=indexedDB.open('crawlerBaseB',1);q.onupgradeneeded=()=>q.result.createObjectStore('b',{keyPath:'id'});q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);}));
const baTx=async f=>{const d=await baDB();return new Promise((res,rej)=>{const t=d.transaction('b','readwrite');f(t.objectStore('b'));t.oncomplete=()=>res(true);t.onerror=t.onabort=()=>rej(t.error);});};
// 自分で組んだ建物の寝床の数
function bahBeds(d){try{return JSON.parse(d).items.reduce((a,o)=>{const u=ITEMS[o.t]&&ITEMS[o.t].use;return a+(u&&u.kind==='sleep'?u.slots.length:0);},0);}catch(e){return undefined;}}
// 車庫の建物を基地の物にする。返すのは新しい名札
function bahCopy(id){if(!id.startsWith('u_'))return id;const o=bahOf(id);if(!o)return null;const n='b_'+o.r.id+'_'+(o.r.t||0);if(!BAB.U.has(n)){const r={id:n,name:o.r.name,g:o.r.g,box:o.r.box,L:o.r.L,W:o.r.W,img:o.r.img,beds:bahBeds(o.r.data)};BAB.U.set(n,{r,m:[]});baTx(s=>s.put(r)).catch(()=>saveWarn('基地の建物を保存できませんでした（端末の保存場所がいっぱいです）'));}return n;}
async function baLoadB(){try{const L=await asReq((await baDB()).transaction('b','readonly').objectStore('b').getAll());for(const r of L)if(!BAB.U.has(r.id))BAB.U.set(r.id,{r,m:[]});
  // どの旅（控えの旅も）でも使っていない写しは片づける
  const use=(localStorage.getItem('crawlerBase')||'')+(localStorage.getItem('crawlerOldTrip')||'')+await tsBases()/* セーブの中の基地（js/trip-save.js） */,D=BUILDMODE||TOURMODE?[]:L.filter(r=>!use.includes(r.id)&&!(r.k==='v'&&Date.now()-r.t<BAV.keep)/* 停めた車両の写しは、使わなくなっても3日は残す */);if(D.length){for(const r of D)BAB.U.delete(r.id);await baTx(s=>D.forEach(r=>s.delete(r.id)));}}catch(e){console.warn('base',e);}BAB.ok=true;LAND.dirty=1;}
afterLoad(()=>{if(!BUILDMODE)baLoadB();});
/* ---- 建材と、建てる進み ---- */
const baMax=s=>{const n=bahNeed(s.b);return n?Math.min(1,(s.m||0)/n):0;};
// 基地に置いてある建材 st と、車両の建材 INV.mat から s へ入れる
function baFeed(b,s){let w=bahNeed(s.b)-(s.m||0);for(const f of['st','inv']){if(w<=1e-6)break;const h=f==='st'?b.st||0:INV.mat||0,t=Math.min(h,w);if(t<=0)continue;s.m=(s.m||0)+t;w-=t;if(f==='st')b.st=h-t;else INV.mat=h-t;}saveInv();}
const baHaul=b=>(b.st||0)+(INV.mat||0);
function baBuild(h){if(!DRIVE.on||Math.abs(VEH.v||0)>.5)return;for(const b of BA.L){if(Math.hypot(b.x-VEH.x,b.z-VEH.z)>BA.reach)continue;let ch=0;for(const s of b.A){if(s.k!=='house'||!s.b)continue;const m=baMax(s),p=s.p||0;if(p>=m)continue;s.p=Math.min(m,p+h/(bahNeed(s.b)*PX.base.hour)*(1+.25*Math.max(0,crew.length-1)));ch=1;if(s.p>=m)ch=2;}if(ch){LAND.dirty=1;if(ch>1||(BA.sv=(BA.sv||0)+h)>1){BA.sv=0;baSave();}}}}
{const l0=lifeTick;lifeTick=function(h){if(!BUILDMODE&&!TESTMODE&&h>0&&BA.L.length)baBuild(h);l0(h);};}
// 街の交易の「建材」の下に、基地の予定と建てかけに、あと何t要るかを出す（作者の指示 2026-12-27「一度予定を立てて資材を購入して」）
const baPlanMat=()=>BA.L.reduce((a,b)=>a+Math.max(0,b.A.concat(b.D||[]).reduce((n,s)=>n+(s.k==='house'&&s.b&&bahOf(s.b)?Math.max(0,bahNeed(s.b)-(s.m||0)):0),0)-(b.st||0)),0);
{const r0=renderCity;renderCity=function(){const r=r0.apply(this,arguments);if(CITYUI.page!=='trade'||!BA.L.length)return r;const b=document.querySelector('#cyBody [data-s="mat"]'),t=b&&b.closest('tr'),n=t?baPlanMat():0;if(n>.05)t.cells[0].insertAdjacentHTML('beforeend',`<br><span class="note" style="font-size:12px;white-space:nowrap">基地の予定に ${Math.ceil(n*10)/10}t</span>`);return r;};}
/* ---- 描く ---- */
const baHs=function*(){for(const b of BA.L)for(const s of b.A)if(s.k==='house'&&s.b&&(s.p||0)>0&&!'dl'.includes(s.b[0])/* 建っている壁は js/base-wall.js がまとめて描く */)yield s;if(typeof BU!=='undefined'&&BU.on)for(const s of BU.b?BU.D.concat(BU.b.A.filter(s=>s.k==='house'&&s.b&&!(s.p>0))):[])if(s.k==='house'&&s.b)yield s;};
// 建てている途中の形：低い三角形から順に並べ、できた割合だけ描く。同じ高さ（40cmごと）の中は端から順に並べる＝屋根が縞にならず、片側から葺かれていく
function baSort(T){const n=T.length/STRIDE/3,h=new Float32Array(n),I=new Uint32Array(n),S3=STRIDE*3;for(let i=0;i<n;i++){I[i]=i;const y=Math.max(T[i*S3+1],T[i*S3+1+STRIDE],T[i*S3+1+STRIDE*2]);h[i]=y<.02?-1e5:Math.ceil(y/.4)*1000+(T[i*S3]+T[i*S3+STRIDE]+T[i*S3+STRIDE*2])/3;}I.sort((a,b)=>h[a]-h[b]);const O=new Float32Array(T.length);for(let i=0;i<n;i++)O.set(T.subarray(I[i]*S3,I[i]*S3+S3),i*S3);return O;}
function baMesh(B,q){if(!B.sorted){B.r.g=B.r.g.map(baSort);/* 地面より下の分は、始めから出しておく */B.low=B.r.g.map(T=>{let n=0;while(n<T.length&&T[n+1]<.02&&T[n+1+STRIDE]<.02&&T[n+1+STRIDE*2]<.02)n+=STRIDE*3;return n/STRIDE/3;});B.sorted=1;}return mtMesh(B,q);}
const baTri=(B,m,p)=>{const q=B.m.indexOf(m),n=m.tri.count/3,l=B.low?B.low[q]||0:0;return p>=1?n*3:Math.max(1,Math.floor(l+(n-l)*p))*3;};
function baSeat(s){const t=TERDRAW;let hi=-1e9,lo=1e9;const c=Math.cos(s.a),n=Math.sin(s.a),f=typeof BU!=='undefined'&&BU.on&&BU.b?BU.planH:groundH,k=[s.x,s.z,s.a,s.l,s.w,f===groundH?0:BU.D.length+BU.b.A.length+(BU.vol?BU.vol.cut:0),BA.ver||0].join();if(s.gk===k)return s.gd;TERDRAW=true;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const u=i*s.l/2,v=j*s.w/2,g=f(s.x+u*c-v*n,s.z+u*n+v*c);hi=Math.max(hi,g);lo=Math.min(lo,g);}TERDRAW=t;for(const[a,v]of[['gk',k],['gd',[hi,lo]]])Object.defineProperty(s,a,{value:v,configurable:true,writable:true});return s.gd;}
let baMat=s=>M4.mul(M4.tr(s.x,baSeat(s)[0],s.z),M4.ry(-s.a));
let BAPL=null;
function baDraw(WM){if(!BA.L.length&&!(typeof BU!=='undefined'&&BU.on)||landTC())return;const e=eyeWorld();let made=0,tri=0;/* 近い順。細かい形の合計が上限（街の建物と同じ MTB）を超えたら、残りは粗い形にする */const lm=[.6,.85,1][LAND.q!=null?LAND.q:2]||1;for(const[d,s]of[...baHs()].map(s=>[Math.hypot(s.x-e[0],s.z-e[1],eye[1]),s]).sort((a,b)=>a[0]-b[0])){if(d>2600)continue;const id=s.b,B=bahOf(id);if(!B)continue;const g=s.p>0;let q=d<130*lm?0:d<420*lm?1:2;const n3=q=>B.r.g[q].length/STRIDE/3;if(q===0&&tri+n3(0)>MTB[0]*lm)q=1;if(q===1&&tri+n3(1)>MTB[1]*lm)q=2;const B1=id.startsWith('u_')?(BAB.S.get('t'+id)||(()=>{const n={r:Object.assign({},B.r),m:[]};BAB.S.set('t'+id,n);return n;})()):B;
  if(!B1.m[q]){if(made++){const h=B1.m.findIndex(m=>m);if(h<0)continue;q=h;}else baMesh(B1,q);}const m=B1.m[q],n=m.tri.count;tri+=n/3;gl.useProgram(PM.p);
  if(g){m.tri.count=baTri(B1,m,s.p);drawMesh(m,M4.mul(WM,baMat(s)));m.tri.count=n;}else drawMesh(m,M4.mul(WM,baMat(s)),{tint:[.95,.8,.5,.35]});
  const G=baSeat(s),h=G[0]-G[1];if(g&&h>.04){if(!BAPL)BAPL=fillMesh(mkMesh(),[boxPart(-.5,-1,-.5,.5,0,.5,'#8a8376')],{});const S=M4.id();S[0]=s.l+.2;S[5]=h+.6;S[10]=s.w+.2;drawMesh(BAPL,M4.mul(M4.mul(M4.mul(WM,M4.tr(s.x,G[0]+.02,s.z)),M4.ry(-s.a)),S));}}}
{const _h=hsDraw;hsDraw=function(sky,WM){_h(sky,WM);baDraw(WM);};}
{const _s=hsShadow;hsShadow=function(v,cas,R){_s(v,cas,R);if(!BA.L.length||landTC())return;const P=LAND.PD;gl.useProgram(P.p);for(const b of BA.L)for(const s of b.A){if(s.k!=='house'||!s.b||!(s.p>0)||'dl'.includes(s.b[0])||Math.hypot(s.x-VEH.x,s.z-VEH.z)>R+60)continue;const B=bahOf(s.b);if(!B)continue;const g=cas===1?B.m[2]||B.m[1]||B.m[0]:B.m[1]||B.m[0]||B.m[2];if(!g)continue;gl.uniformMatrix4fv(P.u.uModel,false,baMat(s));gl.bindVertexArray(g.tri.vao);gl.drawArrays(gl.TRIANGLES,0,baTri(B,g,s.p));}};}
/* ---- 車両とカメラの当たり ---- */
let baPass=s=>s.b.startsWith('w_farm'); // ぶつからずに通れる物。開いた門と破れた壁は js/base-wall.js が足す
const baRect=(s,m)=>({x:s.x,z:s.z,a:s.l/2+(m||0),b:s.w/2+(m||0),c:Math.cos(s.a),s:Math.sin(s.a)});
{const at=(x,z,m)=>{for(const b of BA.L)if(baNear(b,x,z))for(const s of b.A)if(s.k==='house'&&s.p>0){if(baPass(s))continue;if(baPk(s)){const H=pvHit(s,x,z,m);if(H)return H;}else if(mtIn(baRect(s),x,z,m)){const B=bahOf(s.b);return B?B.r.box[4]:1;}}return 0;},_r=hitRock;
 hitRock=function(x,z,h){const r=_r.apply(this,arguments);if(r||!BA.L.length)return r;const[h0,m]=vehHalf(),hl=Math.max(0,h0-m),a=h==null?VEH.h:h,n=Math.max(1,Math.ceil(hl/Math.max(1,m))),on=(X,Z,A)=>{let k=0;for(let i=-n;i<=n;i++)if(at(X+Math.cos(A)*hl*i/n,Z+Math.sin(A)*hl*i/n,m))k++;return k;},k=on(x,z,a);return k&&k>on(VEH.x,VEH.z,VEH.h)?'基地の建物':r;};
 const _c=camHouse;camHouse=function(x,z){const h=_c(x,z),H=BA.L.length&&at(x,z,2);return H?Math.max(h,H+2):h;};}
/* ---- 選ぶときの絵：形をそのまま斜めから小さく描く ---- */
function bahPic(id,cv){const B=bahOf(id),g=cv.getContext('2d'),W=cv.width,H=cv.height;if(!B)return;const T=B.r.g[1]&&B.r.g[1].length<900000?B.r.g[1]:B.r.g[2],F=[],P=(x,y,z)=>[(x*.62-z*.78),(-y*.9+(x*.78+z*.62)*.42),x*.78+z*.62+y*.4];let a=[1e9,1e9],b=[-1e9,-1e9];
  for(let i=0;i<T.length;i+=STRIDE*3){const v=[0,1,2].map(k=>P(T[i+k*STRIDE],Math.max(0,T[i+k*STRIDE+1]),T[i+k*STRIDE+2]));const n=T[i+3]*.55+T[i+4]*.75+T[i+5]*.2;if(T[i+3]*.78+T[i+5]*.62+T[i+4]*.42<-.02)continue;for(const p of v){a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);b[0]=Math.max(b[0],p[0]);b[1]=Math.max(b[1],p[1]);}F.push([v[0][2]+v[1][2]+v[2][2],v,[6,7,8].map(k=>Math.round(clamp(T[i+k]*(.62+.45*n),0,1)*255))]);}
  const k=Math.min((W-10)/(b[0]-a[0]),(H-10)/(b[1]-a[1])),ox=W/2-(a[0]+b[0])/2*k,oy=H/2-(a[1]+b[1])/2*k;F.sort((p,q)=>p[0]-q[0]);g.clearRect(0,0,W,H);for(const[,v,c]of F){g.beginPath();g.moveTo(ox+v[0][0]*k,oy+v[0][1]*k);g.lineTo(ox+v[1][0]*k,oy+v[1][1]*k);g.lineTo(ox+v[2][0]*k,oy+v[2][1]*k);g.closePath();g.fillStyle=g.strokeStyle=`rgb(${c})`;g.lineWidth=.7;g.fill();g.stroke();}}
