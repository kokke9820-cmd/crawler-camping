'use strict';
/* 自分で組んだ建物を街に置く（作者の指示 2026-12-24「各都市の家や設備を、自由設計で組み立てて設定できるような仕組み。ブロックや部品で組んだ家を各都市に配置するような感じ」）
   ・建物モード：車庫の「見本・白紙」の「建物を作る」。CFG.bldg＝1 の車両として、今の組み立ての画面をそのまま使う。車台の代わりに土台を描く（js/vehicle-base.js の bldBase）
   ・車庫に保存すると、街で描くための形（細かい・中くらい・遠く の3つ）も作り、旅・自由制作とは別の入れ物（IndexedDB の crawlerTown）に残す。旅のセーブと車庫の入れ物には触らない
   ・街に置いた建物は、下になる街の家を隠すだけで、消さない。建物をどけると元の家が戻る
   中身：MT（全部の入れ物）・mtBake（形を作る）・mtDraw（描く）・mtHide（下の家を隠す）・mtWhy（置けない理由）。置く画面は js/town-edit.js */
const MT={B:new Map(),P:[],city:'ハルシャ',ver:1,ready:false,err:'',ghost:null};
const MTC=()=>MAP.cities.find(c=>c.name===MT.city);
/* ---- 保存 ---- */
let MTDB=null;
function mtDB(){if(MTDB)return MTDB;MTDB=new Promise((res,rej)=>{try{const q=indexedDB.open('crawlerTown',1);q.onupgradeneeded=()=>{q.result.createObjectStore('b',{keyPath:'id'});q.result.createObjectStore('t',{keyPath:'id'});};
  q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();MTDB=null;};res(d);};q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'));}catch(e){rej(e);}});MTDB.catch(()=>{MTDB=null;});return MTDB;}
const mtTx=async(s,f)=>{const d=await mtDB();return new Promise((res,rej)=>{const t=d.transaction(s,'readwrite');f(t.objectStore(s));t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});};
const mtAll=async s=>asReq((await mtDB()).transaction(s,'readonly').objectStore(s).getAll());
const mtPlaced=id=>MT.P.some(p=>p.b===id);
async function mtLoad(){try{const[b,t]=await Promise.all([mtAll('b'),mtAll('t')]);MT.B.clear();for(const r of b)MT.B.set(r.id,{r,m:[]});const q=t.find(q=>q.id===MT.city);MT.P=(q&&q.P||[]).filter(p=>MT.B.has(p.b)&&isFinite(p.x+p.z+p.h));MT.ready=true;mtTouch();}
  catch(e){MT.err='端末の保存場所が使えません';console.warn('my-town',e);}}
const mtSave=()=>mtTx('t',s=>s.put({id:MT.city,v:1,P:MT.P.map(p=>({id:p.id,b:p.b,x:p.x,z:p.z,h:p.h}))})).catch(()=>{saveWarn('街の建物を保存できませんでした（端末の保存場所が使えないか、いっぱいです）');return false;});
function mtTouch(){MT.ver++;for(const p of MT.P)p.g=null;if(typeof LAND!=='undefined')LAND.dirty=1;}
/* ---- 形を作る：今組み立ててある建物（VS）から、外から見える部品だけを集める。家の中の家具は入れない ---- */
function mtParts(){const skip=new Set(),out=[];for(const o of items){const G=ITG.get(o.id),c=tilesOf(o)[0];if(G&&c&&surf(o.lv||0,c[0],c[1])===1&&!ITEMS[o.t].place)for(const p of G.a)skip.add(p);}
  const add=(P,M)=>{for(const p of P||[])if(!skip.has(p)&&p.faces&&p.faces.length&&!p._hpx)out.push([p,M]);};
  add(VS.base);for(const l of VS.lv){add(l.nw);add(l.wf);}add((VS.bk||[]).map(bkStill));for(const P of VS.dpan||[]){const M=P.xf?M4.mul(P.xf,panelMat(P,0)):panelMat(P,0);add(P.parts,M);add(P.gparts,M);}for(const e of VS.rot||[]){const c=e.cur;e.cur=0;add(e.parts,rotMat(e));e.cur=c;}
  return out;}
// 部品の大きさと、面ごとの広さは1度だけ測って覚える（保存のたびに待たせないため）
const mtSz=new WeakMap();
function mtSize(p){let s=mtSz.get(p);if(s)return s;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9],n=0;const A=new Float32Array(p.faces.length);p.faces.forEach((f,q)=>{const v=f.v,o=v[0];n+=v.length-2;let S=0;for(let i=0;i<v.length;i++){const w=v[i];for(let k=0;k<3;k++){if(w[k]<a[k])a[k]=w[k];if(w[k]>b[k])b[k]=w[k];}if(i>1){const u=v[i-1],x=u[0]-o[0],y=u[1]-o[1],z=u[2]-o[2],X=w[0]-o[0],Y=w[1]-o[1],Z=w[2]-o[2];S+=.5*Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X);}}A[q]=S;});
  s={d:Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),A,n};mtSz.set(p,s);return s;}
function mtFit(p,min,area){if(!min)return p;const s=mtSize(p);if(s.d<min)return null;if(p.faces.length<40)return p;const F=p.faces.filter((f,i)=>s.A[i]>area);return F.length?Object.assign({},p,{faces:F}):null;}
function mtCount(L0,min,area){let n=0;for(const[p]of L0){const s=mtSize(p);if(min&&s.d<min)continue;if(!min||p.faces.length<40)n+=s.n;else p.faces.forEach((f,i)=>{if(s.A[i]>area)n+=f.v.length-2;});}return n;}
function mtGeo(L0,min,area){const L1=[];let n=0;const f=(P,M)=>{const T=geomFromParts(P,{}).T.slice();if(M)for(let i=0;i<T.length;i+=STRIDE){const x=T[i],y=T[i+1],z=T[i+2],a=T[i+3],b=T[i+4],c=T[i+5];for(let k=0;k<3;k++){T[i+k]=M[k]*x+M[4+k]*y+M[8+k]*z+M[12+k];T[i+3+k]=M[k]*a+M[4+k]*b+M[8+k]*c;}}L1.push(T);n+=T.length;};
  const fit=p=>mtFit(p,min,area);
  let run=[],m0=null;const flush=()=>{if(run.length)f(run,m0);run=[];};for(const[p,M]of L0){const q=fit(p);if(!q)continue;if(M!==m0||run.length>400){flush();m0=M;}run.push(q);}flush();
  const T=new Float32Array(n);let o=0;for(const t of L1){T.set(t,o);o+=t.length;}return T;}
function mtBake(){const P=mtParts(),cap=(L,n)=>{const q=L.find(q=>mtCount(P,...q)<=n)||L[L.length-1];return mtGeo(P,...q);},// 三角形が多すぎる建物は、小さな部品から順に省く（1軒で端末の記憶を使いすぎないように）
  g=[cap([[0,0],[.08,.0004],[.12,.0012],[.18,.003],[.28,.006]],110000),cap([[.45,.012],[.6,.02],[.8,.035]],26000),cap([[1.3,.06],[1.6,.12],[2.2,.25]],4000)];if(!g[2].length)g[2]=g[1];const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],T=g[0];for(let i=0;i<T.length;i+=STRIDE)for(let k=0;k<3;k++){const v=T[i+k];if(v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v;}
  return{g,box:b,L,W,fr:FRONT};}
/* ---- 描く ---- */
const mtBox=p=>MT.B.get(p.b).r.box;
// 建物の床の四角（世界の向き）：真ん中・半分の長さ・向き。土台と壁の形で決め、細いひさしや旗も入れる
function mtRect(p,m){const b=mtBox(p),c=Math.cos(p.h),s=Math.sin(p.h),u=(b[0]+b[3])/2,v=(b[2]+b[5])/2;return{x:p.x+u*c-v*s,z:p.z+u*s+v*c,a:(b[3]-b[0])/2+(m||0),b:(b[5]-b[2])/2+(m||0),c,s};}
function mtHitR(A,B){const dx=B.x-A.x,dz=B.z-A.z;for(const[P,Q]of[[A,B],[B,A]])for(const[ux,uz,r]of[[P.c,P.s,P.a],[-P.s,P.c,P.b]])if(Math.abs(dx*ux+dz*uz)>r+Q.a*Math.abs(Q.c*ux+Q.s*uz)+Q.b*Math.abs(-Q.s*ux+Q.c*uz))return false;return true;}
const mtIn=(R,x,z,m)=>{const dx=x-R.x,dz=z-R.z;return Math.abs(dx*R.c+dz*R.s)<R.a+m&&Math.abs(-dx*R.s+dz*R.c)<R.b+m;};
// 地面に座らせる：床は足元のいちばん高い所、下は土台を伸ばして隠す
function mtGround(p){if(p.g)return p.g;const r=MT.B.get(p.b).r,c=Math.cos(p.h),s=Math.sin(p.h),t=TERDRAW;let hi=-1e9,lo=1e9;TERDRAW=true;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const u=i*r.L/4,v=j*r.W/4,g=groundH(p.x+u*c-v*s,p.z+u*s+v*c);if(g>hi)hi=g;if(g<lo)lo=g;}TERDRAW=t;return p.g=[hi,lo];}
function mtMesh(B,q){if(B.m[q])return B.m[q];const T=B.r.g[q],m=mkMesh();m.pr=undefined;gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);m.tri.count=T.length/STRIDE;return B.m[q]=m;}
function mtFree(B){for(const m of B.m)if(m)freeMesh(m);B.m=[];}
const mtMat=p=>M4.mul(M4.tr(p.x,mtGround(p)[0],p.z),M4.ry(-p.h));
let MTPL=null;function mtPlinth(p){const r=MT.B.get(p.b).r,g=mtGround(p),d=g[0]-g[1];if(d<.04)return null;if(!MTPL)MTPL=fillMesh(mkMesh(),[boxPart(-.5,-1,-.5,.5,0,.5,'#8a8376')],{});const S=M4.id();S[0]=r.L+.2;S[5]=d+.6;S[10]=r.W+.2;return M4.mul(M4.mul(M4.tr(p.x,g[0]+.02,p.z),M4.ry(-p.h)),S);}
const mtList=()=>MT.ghost?MT.P.filter(p=>p!==MT.ghost.of).concat(MT.ghost):MT.P;
const MTD=[90,320];// 細かい形・中くらいの形で描く距離（建物の大きさと、描く細かさの設定で伸び縮みする）
const MTB=[330000,520000];// 1コマの三角形の上限（細かい形まで・中くらいの形まで）
function mtDraw(WM){const c=MTC();if(!MT.ready||!c||landTC())return;const L0=mtList();if(!L0.length)return;const cd=Math.hypot(c.x-VEH.x,c.z-VEH.z),lim=c.r+(c.far||1400)+420;if(cd>lim){if(cd>lim+1500)for(const B of MT.B.values())if(B.m.length)mtFree(B);return;}
  const e=eyeWorld(),V=M4.mul(VPm,WM),q0=[.6,.85,1][LAND.q!=null?LAND.q:2]||1;let made=0,tri=0;gl.useProgram(PM.p);if(c.far)gl.uniform2fv(PM.u.uFogD,[(c.f0||420)-(WX.fk||0)*((c.f0||420)+1250),(c.f1||c.far*2.4)*(1-.93*(WX.fk||0))]);
  const S0=[];for(const p of L0){const B=MT.B.get(p.b);if(!B)continue;const b=B.r.box,r=Math.hypot(b[3]-b[0],b[4],b[5]-b[2])/2+1,y=mtGround(p)[0]+b[4]/2,w=V[3]*p.x+V[7]*y+V[11]*p.z+V[15];if(w<-r)continue;const x=V[0]*p.x+V[4]*y+V[8]*p.z+V[12],v=V[1]*p.x+V[5]*y+V[9]*p.z+V[13];if(Math.abs(x)>Math.max(0,w)+r*4||Math.abs(v)>Math.max(0,w)+r*4)continue;
    S0.push([Math.max(0,Math.hypot(p.x-e[0],p.z-e[1],eye[1]+VEH.y-y)-r),p,B,r]);}
  // 近い建物から順に、細かい形で描く。三角形の合計が上限を超えたら、残りは粗い形にする（たくさん並べても重くならないように）
  S0.sort((a,b)=>a[0]-b[0]);const n3=(B,q)=>B.r.g[q].length/STRIDE/3;for(const[d,p,B,r]of S0){const k=q0*clamp(r/8,.7,2);let q=d<MTD[0]*k?0:d<MTD[1]*k?1:2;if(q===0&&tri+n3(B,0)>MTB[0]*q0)q=1;if(q===1&&tri+n3(B,1)>MTB[1]*q0)q=2;if(!B.m[q]){if(made++){const h=B.m.findIndex(m=>m);if(h<0)continue;q=h;}else mtMesh(B,q);}
    drawMesh(B.m[q],M4.mul(WM,mtMat(p)),p.bad?{tint:[.9,.12,.05,.55]}:undefined);tri+=B.m[q].tri.count/3;const S=mtPlinth(p);if(S)drawMesh(MTPL,M4.mul(WM,S));}
  MT.tri=tri;gl.useProgram(PM.p);if(c.far)gl.uniform2fv(PM.u.uFogD,fogD());}
{const _h=hsDraw;hsDraw=function(sky,WM){mtHide();_h(sky,WM);mtDraw(WM);};}
{const _s=hsShadow;hsShadow=function(v,cas,R){_s(v,cas,R);if(!MT.ready||!MT.P.length||landTC())return;const P=LAND.PD;gl.useProgram(P.p);for(const p of MT.P){if(MT.ghost&&MT.ghost.of===p||Math.hypot(p.x-VEH.x,p.z-VEH.z)>R+60)continue;const m=MT.B.get(p.b).m,g=cas===1?m[2]||m[1]||m[0]:m[1]||m[0]||m[2];if(!g)continue;gl.uniformMatrix4fv(P.u.uModel,false,mtMat(p));gl.bindVertexArray(g.tri.vao);gl.drawArrays(gl.TRIANGLES,0,g.tri.count);}};}
/* ---- 下になる街の家を隠す。元の並び（q.L0）は残し、建物が動いたら作り直す ---- */
function mtHide(){const c=MTC(),H=c&&c.HI;if(!MT.ready||!H||!H.ok)return;const L0=mtList(),k=MT.ver+'|'+(typeof tpVer==='function'?tpVer():'')+'|'+(MT.ghost?[MT.ghost.x,MT.ghost.z,MT.ghost.h].map(v=>v.toFixed(2)):'');if(H.mt===k)return;H.mt=k;const R=L0.filter(p=>MT.B.has(p.b)).map(p=>mtRect(p,.25)).concat(typeof tpHid==='function'?tpHid():[]);let ch=0;
  for(const q of H.C.values()){const N=R.filter(r=>Math.abs(r.x-q.x)<62+Math.hypot(r.a,r.b)&&Math.abs(r.z-q.z)<62+Math.hypot(r.a,r.b));if(!N.length){if(q.L0){q.L=q.L0;q.L0=null;ch=1;}continue;}
    const S=q.L0||(q.L0=q.L),O=new Map();q.L=O;ch=1;for(const[ai,l]of S){const a=H.A[ai],sm=a.sty==='tree'||a.sty==='yd',o=[];for(let i=0;i<l.length;i+=HSI){const y=-l[i+3],h=sm?null:{x:l[i],z:l[i+2],a:a.d*l[i+4]/2,b:a.w*l[i+6]/2,c:Math.cos(y),s:Math.sin(y)};if(N.some(r=>sm?mtIn(r,l[i],l[i+2],.6):mtHitR(r,h)))continue;for(let j=0;j<HSI;j++)o.push(l[i+j]);}if(o.length)O.set(ai,o.length===l.length?l:new Float32Array(o));}}
  if(ch)H.k='';}
/* ---- 置ける所か。置けないときは理由の短い文 ---- */
function mtWhy(p,self){const c=MTC(),R=mtRect(p),K=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].map(([i,j])=>[R.x+i*R.a*R.c-j*R.b*R.s,R.z+i*R.a*R.s+j*R.b*R.c]),H=mtBox(p)[4];
  let n=0;for(const[x,z]of K){const d=Math.hypot(x-c.x,z-c.z)-(HSH.c===c?HSH.rE(Math.atan2(z-c.z,x-c.x)):c.r);if(d>420)return'街から離れすぎ';if(d<-9)n++;else if(d<14)return'街の壁に当たる';if(HSH.c===c&&hsgNo(x-c.x,z-c.z,3))return'昇降台はふさげない';if(d>=14&&HSH.c===c&&hshGateAt(x,z))return'門の前はふさげない';if(d>=14&&roadDist(x,z)<9)return'道はふさげない';if(HSH.c===c&&hshOver(x,z,3,groundH(x,z)+H))return'宇宙船に当たる';}
  if(n&&n<5)return'街の壁に当たる';const g=mtGround(p);if(g[0]-g[1]>9)return'坂が急すぎる';if(MT.P.some(q=>q!==self&&mtHitR(mtRect(p,-.2),mtRect(q,-.2))))/* ひさしの先が少し重なるのは許す（ぴったり並べられるように） */return'ほかの建物に当たる';return'';}
/* ---- 車両とカメラの当たり（街の壁の外に置いた建物） ---- */
{const at=(x,z,m)=>MT.ready&&MT.P.find(p=>Math.abs(p.x-x)<90&&Math.abs(p.z-z)<90&&mtIn(mtRect(p),x,z,m)),_r=hitRock;hitRock=function(x,z,h){const r=_r.apply(this,arguments);if(r||!MT.P.length)return r;const[h0,m]=vehHalf(),hl=Math.max(0,h0-m),a=h==null?VEH.h:h,n=Math.max(1,Math.ceil(hl/Math.max(1,m))),on=(X,Z,A)=>{let k=0;for(let i=-n;i<=n;i++)if(at(X+Math.cos(A)*hl*i/n,Z+Math.sin(A)*hl*i/n,m))k++;return k;},k=on(x,z,a);return k&&k>on(VEH.x,VEH.z,VEH.h)?'自分で建てた建物':r;/* 車両の前から後ろまでを見る。中に入ってしまったときは、出る向きへは動ける */};
 const _c=camHouse;camHouse=function(x,z){const h=_c(x,z),p=MT.P.length&&at(x,z,2);return p?Math.max(h,mtBox(p)[4]+2):h;};}
afterLoad(()=>{mtLoad();});
/* ================= 組み立ての画面の側（自由に作る画面だけ） ================= */
const mtIsB=d=>typeof d==='string'&&d.includes('"bldg":1');
function mtNew(l,w){asBeforeSwitch();SIZES.C={name:'自由',L:l,W:w,base:Math.round(l*w*.17)};setSize('C',false);svReset();items=[];newLevels();Object.assign(CFG,{bldg:1,trackCustom:true,tracks:[],engines:[],cabf:null,nose:'flat',rear:'flat',railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false}});LV[0].fill(1);
  rebuildOcc();setCurSlot(null);curLv=0;changed(true);if(mode!=='out')setMode('out');if(editMode!=='ext')setEditMode('ext');palTab.ext='部屋';buildPalette();closeGarage();toast(`${l}×${w}マスの建物を作りました。部屋・外壁・ブロックを足して、街に置けます`);}
// 車庫に保存した建物を、街で使える形にして残す
async function mtKeep(id){const v=garageList().find(x=>x.id===id);if(!v||!mtIsB(v.data))return false;const r=Object.assign({id,name:v.name,t:v.t,img:v.img,data:v.data},mtBake());try{await mtTx('b',s=>s.put(r));const o=MT.B.get(id);if(o)mtFree(o);MT.B.set(id,{r,m:[]});mtTouch();return true;}catch(e){saveWarn('建物を街で使う形にできませんでした（端末の保存場所がいっぱいです）');return false;}}
if(BUILDMODE){
  {const _s=saveAsNew;saveAsNew=function(n){if(!bldOn())return _s(n);n=(n||'').trim()||'建物'+(garageList().filter(v=>mtIsB(v.data)).length+1);_s(n);return MT.wait=mtKeep(curSlot);};}
  {const _o=overwrite;overwrite=function(id){_o(id);if(bldOn())return MT.wait=mtKeep(id);};}
  // 名前と削除も合わせる。街に置いてある建物の形は、車庫から消しても残す（街から消えないように）
  {const _g=garageSave;garageSave=function(list){const r=_g.apply(this,arguments);for(const[id,B]of MT.B){const v=list.find(q=>q.id===id);if(!v){if(!mtPlaced(id)){MT.B.delete(id);mtFree(B);mtTx('b',s=>s.delete(id)).catch(()=>{});}}else if(v.name!==B.r.name){B.r.name=v.name;mtTx('b',s=>s.put(B.r)).catch(()=>{});}}return r;};}
  {const _b=buildPalette;buildPalette=function(){if(!bldOn())return _b.apply(this,arguments);const G=PGROUPS.ext;PGROUPS.ext=G.filter(g=>!/足回り|エンジン|前後|二輪/.test(g[0])).map(g=>g[1].includes('腕')?[g[0],g[1].filter(t=>t!=='腕')]:g);if(!PGROUPS.ext.some(g=>g[1].includes(palTab.ext)))palTab.ext='部屋';try{return _b.apply(this,arguments);}finally{PGROUPS.ext=G;}};}
  {const r=document.getElementById('gBlankRow'),d=document.createElement('div');d.id='gBldRow';d.innerHTML='<div class="kg">建物を1軒ずつ作る（荒野の基地や街に置く。土台と1階の部屋から始める）</div><div style="display:flex;gap:6px;flex-wrap:wrap">'+[[4,4],[6,5],[8,8],[12,8],[16,12]].map(q=>`<button data-gbld="${q}">${q[0]}×${q[1]}</button>`).join('')+'</div>';r.after(d);
    d.querySelectorAll('[data-gbld]').forEach(b=>b.onclick=()=>{if(confirmBtn(b,'もう一度押す（今の車両は控えに残ります）'))mtNew(...b.dataset.gbld.split(',').map(Number));});}
  {const _r=renderGarage;renderGarage=function(){_r.apply(this,arguments);for(const v of garageList())if(mtIsB(v.data)){const n=document.querySelector(`#gList [data-gnm="${v.id}"]`);if(n)n.insertAdjacentHTML('beforeend','<span class="gtag">建物</span>');}};}
  // 「運転」のボタンは、建物のときは「街に置く」になる
  const b=document.getElementById('bDrive'),t0=b.innerHTML,_c=b.onclick;b.onclick=function(e){if(!bldOn()||DRIVE.on)return _c.call(this,e);mtGo();};
  {const _v=vnUpdate;vnUpdate=function(){_v.apply(this,arguments);const on=bldOn()&&!DRIVE.on;if(on!==MT.lab){MT.lab=on;b.innerHTML=on?'街に置く':t0;for(const i of['bCourse','bBattle']){const q=document.getElementById(i);if(q)q.style.visibility=on?'hidden':'';}}};}
  {const _c0=changed;changed=function(){const r=_c0.apply(this,arguments);vnUpdate();return r;};}
  afterLoad(()=>vnUpdate());
}
{const _s=startDrive;startDrive=function(){if(bldOn()){toast('建物は走れません');return;}return _s.apply(this,arguments);};}
{const _l=loadSlot;loadSlot=function(id){const v=garageList().find(x=>x.id===id);if(!BUILDMODE&&v&&mtIsB(v.data)){toast('これは街に置く建物です。「自由に車両を作る」で開いてください');return;}return _l.apply(this,arguments);};}
// 街に置く画面へ：今の建物を車庫に残してから、画面を開き直す
async function mtGo(){try{if(curSlot&&garageList().some(v=>v.id===curSlot))overwrite(curSlot);else saveAsNew('');if(!await MT.wait)return;sessionStorage.setItem('crawlerMode','tour');sessionStorage.setItem('crawlerTownEdit',MT.city);sessionStorage.setItem('crawlerTownPick',curSlot||'');}catch(e){toast('街の画面を開けませんでした');return;}location.reload();}
