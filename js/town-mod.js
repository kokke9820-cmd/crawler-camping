'use strict';
/* 街の建物を種類ごとに作り込む（作者の指示 2026-12-25「各都市で使われている各建設物（複数設置しているものだけ）のディティールアップと形の変更を行う機能」）
   ・街の家（js/house.js）は、種類ごとの見本（HSARC の形）を何十軒にも使い回して描いている。その見本に、車両の部品で作った物を足すと、街じゅうの同じ種類が全部変わる
   ・作り込む画面：CFG.tb を持つ車両として、今の組み立ての画面と部品をそのまま使う。元の建物の形（tmBase）は車体の代わりの面になり、押した所に部品が付く
   ・保存は旅・車庫とは別の入れ物（IndexedDB の crawlerTownMod）。元の形はコードにあり、消さない＝「元に戻す」でいつでも戻る
   ・1軒ごとの大きさ・向き・壁の色は、今までどおり描くときに付く。塗っていないブロックや装甲（車体の色のまま）は、1軒ごとの壁の色になる
   名札（key）は「hsa:3」＝様式:番号。TMD.B：名札 → {key,name,city,col,p:形の数字,data:組み立て,g:足した形[4段],tn:三角形の数[4段],box,t} */
const TMD={B:new Map(),ready:false,ver:0,hot:null};
const TMSKIP=new Set(['tree','yd']);// 木・草・庭の小物は建物ではない
/* ---- 保存 ---- */
let TMDB=null;
function tmDB(){if(TMDB)return TMDB;TMDB=new Promise((res,rej)=>{try{const q=indexedDB.open('crawlerTownMod',1);q.onupgradeneeded=()=>q.result.createObjectStore('m',{keyPath:'key'});q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();TMDB=null;};res(d);};q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'));}catch(e){rej(e);}});TMDB.catch(()=>{TMDB=null;});return TMDB;}
const tmTx=async f=>{const d=await tmDB();return new Promise((res,rej)=>{const t=d.transaction('m','readwrite');f(t.objectStore('m'));t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});};
const tmPut=r=>tmTx(s=>s.put(r)).catch(()=>{saveWarn('建物を保存できませんでした（端末の保存場所が使えないか、いっぱいです）');return false;});
const tmRemove=k=>tmTx(s=>s.delete(k)).catch(()=>{saveWarn('建物を元に戻したことを保存できませんでした');return false;});
/* ---- 種類と形の数字 ---- */
function tmArc(key){const m=/^([a-z]+(?:_o)?):(\d+)$/.exec(key||'');if(!m||!HSTY[m[1]]||TMSKIP.has(m[1]))return null;return hsArc(m[1])[+m[2]]||null;}
// p＝{d:奥行き,w:幅,n:階,v:組み方,i:屋根などの型}。元のままの所は持たない
const tmFl=a=>a.sp[2]>=1&&a.sp[2]%1===0;// 階の数を変えられる種類か（屋台や水面の物は変えない）
function tmSp(a,p){p=p||{};return[p.d||a.sp[0],p.w||a.sp[1],p.n||a.sp[2]];}
const tmOwn=p=>!!(p&&(p.d||p.w||p.n||p.v||p.i!=null));
function tmGeoB(a,q,p){if(q===3)return hsFar(tmGeoB(a,2,p));p=p||{};const K=hsKit(q,a.seed+(p.v||0)*1013);HSTY[a.sty](K,tmSp(a,p),p.i!=null?p.i:a.i);return new Float32Array(K.T);}
// 変えた種類の形＝元の形（階・幅などを変えたらその形）＋足した部品。車体の色を塗り替えていたら、1軒ごとの壁の色ではなくその色にする
function tmGeoR(a,q,r){const b=tmGeoB(a,q,r&&r.p),x=r&&r.g&&r.g[q]||[],T=new Float32Array(b.length+x.length);T.set(b);T.set(x,b.length);if(r&&r.wall){const W=hx(r.wall).map(v=>v/255);for(let i=0;i<T.length;i+=HSV){const m=T[i+10],k=m>9.5?m-10:m;if(k>.5&&k<1.5){for(let j=0;j<3;j++)T[i+6+j]*=W[j];T[i+10]=m-k;}}}return T;}
{const _g=hsGeo;hsGeo=function(a,q){return a.mod?tmGeoR(a,q,a.mod):_g(a,q);};}
/* ---- 街に反映する：見本の形を捨てて、作り直させる ---- */
function tmApply(key,r){const a=tmArc(key);if(!a)return false;for(const m of a.m)if(m){for(const v of m.V.values())gl.deleteVertexArray(v);gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);}a.m=[];if(r)a.mod=r;else delete a.mod;a.mx=r&&r.tn||null;TMD.ver++;
  const up=r?Math.max(0,((r.box||[])[4]||0)-a.h,(tmSp(a,r.p)[2]-a.sp[2])*HSH3)*1.35:0;for(const c of new Set([...(MAP.draws||[]),...MAP.cities])){const H=c.HI,ai=H&&H.A.indexOf(a);if(!H||ai<0)continue;H.k='';if(up)for(const q of H.C.values())if(q.L.has(ai)){if(q.y1t==null)q.y1t=q.y1;q.y1=Math.max(q.y1,q.y1t+up);}}
  if(typeof LAND!=='undefined')LAND.dirty=1;return true;}
function tmSet(r){TMD.B.set(r.key,r);tmApply(r.key,r);}
function tmDrop(key){TMD.B.delete(key);tmApply(key,null);}
async function tmLoad(){try{const L=await asReq((await tmDB()).transaction('m','readonly').objectStore('m').getAll());for(const r of L)if(r&&tmArc(r.key)&&Array.isArray(r.g)&&r.g.length===4)tmSet(r);TMD.ready=true;}catch(e){TMD.err=1;TMD.ready=true;console.warn('town-mod',e);}}
/* ---- 街ごとの一覧：使われている種類と軒数（2軒以上だけ） ---- */
function tmKinds(c){const H=c&&c.HI;if(!H||!H.ok)return[];const N=new Map();for(const q of H.C.values())for(const[ai,l]of q.L0||q.L){const a=H.A[ai];if(TMSKIP.has(a.sty))continue;let o=N.get(a);if(!o)N.set(a,o={a,key:a.sty+':'+a.i,n:0,at:[],wall:l[8],acc:l[9]});const k=l.length/HSI;o.n+=k;for(let i=0;i<l.length;i+=HSI)o.at.push([l[i],l[i+1],l[i+2],l[i+3],l[i+5]]);}
  return[...N.values()].filter(o=>o.n>1).sort((x,y)=>x.a.sty<y.a.sty?-1:x.a.sty>y.a.sty?1:x.a.i-y.a.i);}
const tmHex=v=>'#'+[v%256,Math.floor(v/256)%256,Math.floor(v/65536)%256].map(q=>q.toString(16).padStart(2,'0')).join('');
/* ---- 作り込む画面で使う、元の建物の形（車体の代わり） ---- */
const tmOn=()=>!!CFG.tb;
let TMBC=null;
function tmFaces(a,p,wall,acc){const T=tmGeoB(a,0,p),W=hx(wall),A=hx(acc),F=[],E=[];for(let i=0;i<T.length;i+=HSV*3){let m=T[i+10],k=T[i+9];if(m>9.5)m-=10;const C=m>2.5?[52,58,66]:[0,1,2].map(q=>clamp(T[i+6+q]*(m>1.5?A[q]:m>.5?W[q]:255),0,255)),v=[0,1,2].map(j=>[T[i+j*HSV],T[i+j*HSV+1],T[i+j*HSV+2]]),n=norm([T[i+3],T[i+4],T[i+5]]),f=polyFace(v,C);if(v3.dot(f.n,n)<0){f.n=f.n.map(x=>-x);f.s=shadeOf(f.n);}if(T[i+10]>9.5)for(const q of f.v)for(let j=0;j<3;j++)q[j]+=f.n[j]*.012;/* 貼った板は少し浮かせる（ちらつかないように） */(k>.5?E:F).push(f);}return[F,E];}
function tmBase(base){const t=CFG.tb,a=t&&tmArc(t.k);if(!a)return;const k=JSON.stringify([t.k,t.p,CFG.col,t.acc]);if(!TMBC||TMBC.k!==k){const[F,E]=tmFaces(a,t.p,CFG.col,t.acc||'#d98a42'),P=[];for(const[L0,o]of[[F,{}],[E,{em:1,glow:.4}]])for(let i=0;i<L0.length;i+=240){const p=partOf(L0.slice(i,i+240),o);p.tmb=1;P.push(p);}TMBC={k,P};}
  base.push(...TMBC.P);}
/* ---- 足した部品を、街で描く形（4段の細かさ）にする ---- */
function tmConv(parts){const cab=hx(CFG.col).map(v=>v/255),out=[];let n=0;for(const[p,M]of parts){const T=geomFromParts([p]).T,m=T.length/STRIDE,O=new Float32Array(m*HSV);for(let i=0,j=0;i<T.length;i+=STRIDE,j+=HSV){let x=T[i],y=T[i+1],z=T[i+2],a=T[i+3],b=T[i+4],c=T[i+5];if(M){const X=[x,y,z],N=[a,b,c],R=[0,1,2].map(k=>M[k]*X[0]+M[4+k]*X[1]+M[8+k]*X[2]+M[12+k]),S=norm([0,1,2].map(k=>M[k]*N[0]+M[4+k]*N[1]+M[8+k]*N[2]));[x,y,z]=R;[a,b,c]=S;}
      const r=T[i+6]/cab[0],g=T[i+7]/cab[1],u=T[i+8]/cab[2],w=!p.em&&!p.win&&!p.glass&&r>.35&&r<1.7&&Math.abs(r-g)<.035&&Math.abs(r-u)<.035;O[j]=x;O[j+1]=y;O[j+2]=z;O[j+3]=a;O[j+4]=b;O[j+5]=c;
      if(p.win||p.glass){O[j+6]=.17;O[j+7]=.21;O[j+8]=.25;}else{O[j+6]=w?r:T[i+6];O[j+7]=w?g:T[i+7];O[j+8]=w?u:T[i+8];}O[j+9]=p.em?1:0;O[j+10]=w?1:0;}out.push(O);n+=O.length;}
  const G=new Float32Array(n);let o=0;for(const t of out){G.set(t,o);o+=t.length;}return G;}
const TMCAP=[14000,3200,520,140];// 1軒に足せる三角形の上限（細かい順）。超えたら小さな部品から順に省く
// 遠くの形：小さな部品は省き、面の多い部品は近い角どうしをまとめて粗くする（小さな面だけを抜くと、丸いタンクの胴が消えて枠だけ残るため）
function tmFit(p,min,cell){if(!min)return p;if(mtSize(p).d<min)return null;if(p.faces.length<40)return p;const G=new Map(),key=v=>Math.round(v[0]/cell)+','+Math.round(v[1]/cell)+','+Math.round(v[2]/cell);for(const f of p.faces)for(const v of f.v){const k=key(v);let g=G.get(k);if(!g)G.set(k,g=[0,0,0,0]);g[0]+=v[0];g[1]+=v[1];g[2]+=v[2];g[3]++;}
  for(const g of G.values()){g[0]/=g[3];g[1]/=g[3];g[2]/=g[3];}const F=[],S=new Set();for(const f of p.faces){const K=[];for(const v of f.v){const k=key(v);if(!K.includes(k))K.push(k);}if(K.length<3)continue;const id=K.slice().sort().join('|');if(S.has(id))continue;const V=K.map(k=>G.get(k).slice(0,3)),c=v3.cross(v3.sub(V[1],V[0]),v3.sub(V[2],V[0]));if(Math.hypot(...c)<1e-5)continue;S.add(id);let n=norm(c);if(v3.dot(n,f.n)<0)n=n.map(x=>-x);F.push(Object.assign({},f,{v:V,n,s:shadeOf(n)}));}
  return F.length?Object.assign({},p,{faces:F,_bb:null}):null;}
// もっと遠く：付けた物1つごとに、大きさと平均の色が同じ箱1つにする（面の少ないブロックはそのまま。アンテナのようにすき間だらけの物は出さない）
function tmFar(P,min,cap){const G=new Map();for(const[p,M]of P){const k=p.bsq!=null?'s'+p.bsq:p.bk!=null?'b'+p.bk:M||p;let g=G.get(k);if(!g)G.set(k,g={L:[],n:0,A:0,c:[0,0,0],a:[1e9,1e9,1e9],b:[-1e9,-1e9,-1e9]});g.L.push([p,M]);const T=tmConv([[p,M]]);g.n+=T.length/HSV/3;g.T=g.T||[];g.T.push(T);
    for(let i=0;i<T.length;i+=HSV*3){for(let j=0;j<3;j++)for(let q=0;q<3;q++){const v=T[i+j*HSV+q];if(v<g.a[q])g.a[q]=v;if(v>g.b[q])g.b[q]=v;}const e=k=>[0,1,2].map(q=>T[i+k*HSV+q]-T[i+q]),S=Math.hypot(...v3.cross(e(1),e(2)))/2;g.A+=S;for(let q=0;q<3;q++)g.c[q]+=T[i+6+q]*S;g.w=(g.w||0)+(T[i+10]>.5?S:0);}}
  const O=[];let t=0;for(const g of[...G.values()].map(g=>{const s=[0,1,2].map(q=>g.b[q]-g.a[q]);g.s=s;g.d=Math.hypot(...s);g.F=2*(s[0]*s[1]+s[1]*s[2]+s[2]*s[0]);return g;}).sort((x,y)=>y.F-x.F)){if(g.d<min||!(g.A>0))continue;if(g.n<=24){if(t+g.n>cap)continue;t+=g.n;O.push(...g.T);continue;}if(g.A/g.F<.6||t+10>cap)continue;t+=10;const c=g.c.map(v=>v/g.A),m=g.w/g.A>.5?1:0,[a,b]=[g.a,g.b],Q=[];
    for(let k=0;k<3;k++)for(const e of[0,1]){if(k===1&&!e)continue;const u=(k+1)%3,v=(k+2)%3,C=[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>{const r=[0,0,0];r[k]=e?b[k]:a[k];r[u]=x?b[u]:a[u];r[v]=y?b[v]:a[v];return r;}),n=[0,0,0];n[k]=e?1:-1;for(const q of e?[0,1,2,0,2,3]:[0,2,1,0,3,2])Q.push(...C[q],...n,...c,0,m);}O.push(new Float32Array(Q));}
  const R=new Float32Array(O.reduce((n,x)=>n+x.length,0));let o=0;for(const x of O){R.set(x,o);o+=x.length;}return R;}
function tmBake(){const P=mtParts().filter(([p])=>!p.tmb),cap=(L,n)=>{let O=[];for(const q of L){O=[];let t=0;for(const[p,M]of P){const s=tmFit(p,q[0],q[1]);if(!s)continue;for(const f of s.faces)t+=f.v.length-2;if(t>n)break;O.push([s,M]);}if(t<=n)break;}return tmConv(O);},
  g=[cap([[0,0],[.06,.02],[.1,.035],[.15,.05],[.22,.08],[.32,.12],[.45,.18],[.7,.28],[1,.4]],TMCAP[0]),cap([[.25,.12],[.35,.16],[.5,.22],[.7,.3],[1,.42],[1.4,.6],[2,.9]],TMCAP[1]),tmFar(P,.9,TMCAP[2]),tmFar(P,2,TMCAP[3])],b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],T=g[0];
  for(let i=0;i<T.length;i+=HSV)for(let k=0;k<3;k++){const v=T[i+k];if(v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v;}return{g,tn:g.map(t=>t.length/HSV/3),box:T.length?b:null,np:P.length};}
/* ---- 小さな絵：実物の形を、奥行きを見ながら1点ずつ塗る（3Dの画面は使わないので、一覧が重くならない） ---- */
function tmPic(key,w,h,o){o=o||{};const a=tmArc(key);if(!a)return null;const r=o.mod===undefined?a.mod:o.mod,B=tmGeoR(a,o.q||0,r),S=2,Q=w*S,R=h*S,Z=new Float32Array(Q*R).fill(-1e9),C=new Uint8ClampedArray(Q*R*4),wl=hx(o.wall||'#eadab6').map(v=>v/255),ac=hx(o.acc||'#d98a42').map(v=>v/255);
  const ya=o.yaw==null?-.62:o.yaw,pi=o.pitch==null?.42:o.pitch,ca=Math.cos(ya),sa=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),V=(x,y,z)=>{const u=x*ca-z*sa,v=x*sa+z*ca;/* 正面（+x）を手前の右へ */return[-v,y*cp-u*sp,u*cp+y*sp];};
  const G=[B];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const T of G)for(let i=0;i<T.length;i+=HSV){if(T[i+1]<-.05)continue;const p=V(T[i],T[i+1],T[i+2]);if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
  const k=o.k?o.k*S:Math.min(Q*.9/(x1-x0),R*.9/(y1-y0)),cx=Q/2-(x0+x1)/2*k,cy=o.k?R*.96+y0*k:R/2+(y0+y1)/2*k,Ld=norm([.35,.8,.45]);
  for(const T of G)for(let i=0;i<T.length;i+=HSV*3){let m=T[i+10];const e=T[i+9]>.5,d=m>9.5?.03:0;if(d)m-=10;const p=[0,1,2].map(j=>V(T[i+j*HSV],Math.max(0,T[i+j*HSV+1]),T[i+j*HSV+2])),n=V(T[i+3],T[i+4],T[i+5]),q=p.map(v=>[v[0]*k+cx,cy-v[1]*k,v[2]+d]),ar=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]);if(Math.abs(ar)<.01)continue;
    const l=e?1.15:.5+.55*Math.max(0,n[0]*Ld[0]+n[1]*Ld[1]+n[2]*Ld[2])+.12*Math.max(0,n[1]),t=m>2.5?[.2,.22,.26]:[0,1,2].map(j=>T[i+6+j]*(m>1.5?ac[j]:m>.5?wl[j]:1)),c=t.map(v=>v*l*255),X0=Math.max(0,Math.floor(Math.min(q[0][0],q[1][0],q[2][0]))),X1=Math.min(Q-1,Math.ceil(Math.max(q[0][0],q[1][0],q[2][0]))),Y0=Math.max(0,Math.floor(Math.min(q[0][1],q[1][1],q[2][1]))),Y1=Math.min(R-1,Math.ceil(Math.max(q[0][1],q[1][1],q[2][1])));
    for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const X=x+.5,Y=y+.5,u=((q[1][0]-X)*(q[2][1]-Y)-(q[1][1]-Y)*(q[2][0]-X))/ar,v=((q[2][0]-X)*(q[0][1]-Y)-(q[2][1]-Y)*(q[0][0]-X))/ar,s=1-u-v;if(u<0||v<0||s<0)continue;const z=u*q[0][2]+v*q[1][2]+s*q[2][2],at=y*Q+x;if(z<=Z[at])continue;Z[at]=z;C[at*4]=c[0];C[at*4+1]=c[1];C[at*4+2]=c[2];C[at*4+3]=255;}}
  // 形の境目に細い影を入れる（小さくても形が分かるように）
  for(let y=1;y<R;y++)for(let x=1;x<Q;x++){const i=y*Q+x;if(Z[i]>-1e8&&(Z[i-1]>Z[i]+.7&&Z[i-1]>-1e8||Z[i-Q]>Z[i]+.7&&Z[i-Q]>-1e8))for(let j=0;j<3;j++)C[i*4+j]*=.72;}
  const c=document.createElement('canvas');c.width=Q;c.height=R;c.getContext('2d').putImageData(new ImageData(C,Q,R),0,0);const f=document.createElement('canvas');f.width=w;f.height=h;const g=f.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);return f;}
afterLoad(()=>{TMD.wait=tmLoad();});
/* ================= 作り込む画面（自由に作る画面の中） ================= */
const TMG={G:null,L:null,on:false};
// 外に置く物（装備・積荷・クレーン・小物）も、武装と同じ「面に付ける」やり方で屋根や壁に付くようにする
for(const k of Object.keys(ITEMS)){const d=ITEMS[k];if(d.cat==='屋外'&&!EDGET[WPN_PRE+k]&&k!=='sponson')EDGET[WPN_PRE+k]={name:d.name,layer:'wpn',w:k,tabs:[]};}
// 屋根や壁に付けた積荷・クレーン・採掘の物も、その分類を開いているときに選べるようにする（武装のタブだけで選べる、では付けたあとに触れない）
{const _c=catBsT;catBsT=function(s){if(isWpnS(s)){const k=EDGET[s.e].w;if(ITEMS[k]&&!WSTAT[k])return catItemT({t:k});}return _c.apply(this,arguments);};}
// 床のマスや部屋が要る道具は、建物では使えないので出さない
const tmNoTool=k=>/^(eDoor_|rack|fg_|fgFit_|fgDel_|bldPut)/.test(k)||!!(PAINT[k]&&!/^blk/.test(k))||k==='sponson'||!!(ITEMS[k]&&!EDGET[WPN_PRE+k])||!!(EDGET[k]&&!bsKind(EDGET[k])&&!ERASERS.includes(k)&&!EDGET[k].recolor&&!EDGET[k].paint&&!EDGET[k].retune);
function tmHide(){for(const box of document.querySelectorAll('#items')){let sep=null,n=0;const end=()=>{if(sep)sep.style.display=n?'':'none';};for(const e of box.querySelectorAll('div[style*="vertical-rl"],[data-tool]')){if(!e.dataset.tool){end();sep=e;n=0;continue;}const h=tmNoTool(e.dataset.tool);if(h)e.style.display='none';else n++;}end();}}
const tmLab=t=>`${t.city||''}の${t.name||'建物'}`;
// 部品を付ける分類だけにする（床・部屋・足回り・前後は、街の建物には使わない）
function tmGroups(){const on=tmOn();if(on===TMG.on)return;TMG.on=on;if(on){TMG.G=PGROUPS.ext;const g=n=>(TMG.G.find(x=>x[0].endsWith(n))||[0,[]])[1],K=(n,L)=>[TMG.G.find(x=>x[0].endsWith(n))[0],L.filter(q=>g(n).includes(q))];
    TMG.L=[['🏠 建物の形',['建物の形']],['🧱 ブロック',['ブロック']],K('取り付け',['壁のパーツ','壁のハッチ','昇降部','ケースの棚','付属品']),K('装甲',['壁の装甲']),K('武装',['武装','装備']),K('積荷・作業',['積荷','クレーン','採掘']),K('塗装',['塗装'])].filter(q=>q[1].length);PGROUPS.ext=TMG.L;palTab.ext='建物の形';}
  else{PGROUPS.ext=TMG.G;if(palTab.ext==='建物の形')palTab.ext='部屋';}document.body.classList.toggle('tmod',on);const b=document.getElementById('buildBadge');if(b){if(!TMG.bt)TMG.bt=b.textContent;b.textContent=on?'街の建物を作り込む画面':TMG.bt;}}
/* ---- 形を変える（階・幅・奥行き・組み方・造り） ---- */
// 形を変えたら、付けてある部品を新しい壁・屋根に付け直す。k＝[奥行き・幅の倍率]、top＝前の屋根の高さ、dy＝階が増えた分
function tmReseat(k,top,dy){const B=VS.base.filter(p=>p.tmb),fit=(P,N)=>{const n=norm(N),O=v3.add(P,v3.mul(n,3)),h=rayHit(B,O,n.map(x=>-x));return h&&h.t<9?h.P.map(r3):null;};let off=0;
  for(const s of CFG.bs||[])if(s&&s.wl&&s.P){let P=[s.P[0]*k[0],s.P[1],s.P[2]*k[1]];if(dy&&(s.N[1]>.7||P[1]>top-1.2))P[1]+=dy;const q=fit(P,s.N);if(q)P=q;else off++;const d=[0,1,2].map(a=>P[a]-s.P[a]);s.P=P.map(r3);if(s.o0&&s.o0.P)s.o0.P=s.o0.P.map((v,a)=>r3(v+d[a]));}
  for(const b of CFG.bk||[])if(b&&b.o){const p=[b.o[0]-L/2,b.o[1]+FY,b.o[2]-W/2],P=[p[0]*k[0],p[1],p[2]*k[1]];if(dy&&(b.n[1]>.7||P[1]>top-1.2))P[1]+=dy;const on=fit(P,b.n)||P,d=[0,1,2].map(a=>on[a]-p[a]);b.o=b.o.map((v,a)=>r3(v+d[a]));if(b._0&&b._0.o)b._0.o=b._0.o.map((v,a)=>r3(v+d[a]));}
  return off;}
function tmShape(p){const t=CFG.tb,a=tmArc(t.k);if(!a)return;const s0=tmSp(a,t.p);pushHist();const q=Object.assign({},t.p,p);for(const[k,v]of[['d',a.sp[0]],['w',a.sp[1]],['n',a.sp[2]],['v',0],['i',a.i]])if(q[k]===v||q[k]==null)delete q[k];CFG.tb=Object.assign({},t,{p:q});const s1=tmSp(a,q);changed(true);
  if((CFG.bs||[]).length||(CFG.bk||[]).length){const off=tmReseat([s1[0]/s0[0],s1[1]/s0[1]],s0[2]*HSH3,(s1[2]-s0[2])*HSH3);changed(true);if(off)toast(`部品 ${off}個が建物から離れました。動かすか、「戻す」で直せます`);}buildPalette();}
const tmSig=T=>{let h=T.length;for(let i=0;i<T.length;i+=17)h=(h*31+Math.round(T[i]*50))|0;return h;};
function tmTab(){const t=CFG.tb,a=t&&tmArc(t.k);if(!a)return'';const s=tmSp(a,t.p),p=t.p||{},o={wall:CFG.col,acc:t.acc},st=(k,n,v,u,d,lo,hi)=>`<div class="tms"><span>${n}</span><button data-tms="${k},${-d}" ${v-d<lo-1e-6?'disabled':''} aria-label="${n}を減らす">−</button><b>${+v.toFixed(1)}${u}</b><button data-tms="${k},${d}" ${v+d>hi+1e-6?'disabled':''} aria-label="${n}を増やす">＋</button></div>`;
  let h=`<div class="tmb">${tmFl(a)?st('n','高さ',s[2],'階',1,1,Math.min(14,a.sp[2]+4)):''}${st('w','幅',s[1],'m',.5,a.sp[1]*.7,a.sp[1]*1.25)}${st('d','奥行き',s[0],'m',.5,a.sp[0]*.7,a.sp[0]*1.25)}</div>`;
  const im=(q,on,at,n)=>{const c=tmPic(t.k,104,84,Object.assign({mod:{p:q}},o));return`<button class="it tmi${on?' on':''}" ${at}><img src="${c.toDataURL()}">${n}</button>`;},S=new Set(),V=[],I=[];
  for(let v=0;v<24&&V.length<8;v++){const q=Object.assign({},p,{v}),g=tmSig(tmGeoB(a,1,q));if(S.has(g)&&v!==(p.v||0))continue;S.add(g);V.push([q,v]);}
  const J=new Set(),n=hsArc(a.sty).length,i0=p.i!=null?p.i:a.i;for(const i of[i0,...Array.from({length:n},(_,i)=>i).filter(i=>i!==i0)]){const q=Object.assign({},p,{i}),g=tmSig(tmGeoB(a,1,q));if(J.has(g))continue;J.add(g);I.push([q,i]);}I.sort((x,y)=>x[1]-y[1]);
  if(V.length>1)h+=SEP('組み方')+V.map(([q,v],k)=>im(q,v===(p.v||0),`data-tmv="${v}"`,k?'組み方'+(k+1):'元の組み方')).join('');if(I.length>1)h+=SEP('屋根・造り')+I.slice(0,8).map(([q,i])=>im(q,i===i0,`data-tmi="${i}"`,i===a.i?'元の造り':'造り'+(i+1))).join('');
  return h;}
/* ---- 開く・反映する・やめる ---- */
function tmOpen(o){const a=tmArc(o.key);if(!a)return false;const r=TMD.B.get(o.key);try{if(!tmOn())localStorage.setItem('crawlerModPrev',snapSlot());}catch(e){}asBeforeSwitch();setCurSlot(null);
  if(r&&r.data){vehUiReset();restore(JSON.parse(r.data));CFG.tb=Object.assign({},CFG.tb,{name:o.name,city:o.city,num:o.num});}
  else{SIZES.C={name:'自由',L:clamp(Math.ceil(a.sp[0]),4,24),W:clamp(Math.ceil(a.sp[1]),4,26),base:40};setSize('C',false);svReset();items=[];newLevels();Object.assign(CFG,{bldg:1,trackCustom:true,tracks:[],engines:[],cabf:null,nose:'flat',rear:'flat',railOn:false,marker:false,col:o.col||'#eadab6',acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},tb:{k:o.key,name:o.name,city:o.city,num:o.num,acc:o.acc,c0:o.col||'#eadab6',p:{}}});}
  rebuildOcc();curLv=0;history=[];redoStack=[];changed(true);tmView();return true;}
function tmView(){const a=tmArc(CFG.tb.k);if(mode!=='out')setMode('out');if(editMode!=='ext')setEditMode('ext');closeGarage();buildPalette();vnUpdate();const h=tmSp(a,CFG.tb.p)[2]*HSH3;cam.dist=Math.max(L,W,h)*1.9+8;cam.ty=h*.45;cam.pitch=.42;}
// 前の車両に戻してから、街の画面へ
function tmLeave(key){try{const t=CFG.tb,c=t&&t.city,q=localStorage.getItem('crawlerModPrev');if(q){const o=JSON.parse(q);restore(o);setCurSlot(o.__slot||null);}else{svReset();setSize('M',false);preset();setCurSlot(null);}changed(true);asFlush();localStorage.removeItem('crawlerModPrev');sessionStorage.setItem('crawlerMode','tour');sessionStorage.setItem('crawlerModCity',c||'ハルシャ');sessionStorage.setItem('crawlerModPick',key||'');sessionStorage.removeItem('crawlerModEdit');}catch(e){console.warn(e);toast('街の画面を開けませんでした');return;}location.reload();}
async function tmGo(){const t=CFG.tb,B=tmBake(),wall=t.c0&&CFG.col.toLowerCase()!==t.c0.toLowerCase()?CFG.col:null,any=B.np>0||tmOwn(t.p)||!!wall;if(any){const r={key:t.k,name:t.name,city:t.city,col:CFG.col,wall,p:t.p||{},data:snapshot(),g:B.g,tn:B.tn,box:B.box,np:B.np,t:Date.now()};if(!await tmPut(r))return false;tmSet(r);}else{if(!await tmRemove(t.k))return false;tmDrop(t.k);}
  tmLeave(t.k);return true;}
if(BUILDMODE){TABS.ext.push('建物の形');EXTTABS['建物の形']=tmTab;
  {const s=document.createElement('style');s.textContent=`body.tmod #modeSeg{display:none!important}body.tmod #lvbar{display:none!important}body.tmod #viewbar{left:8px!important;top:68px!important;z-index:4!important}@media (max-width:700px){body.tmod #viewbar{display:none!important}/* 幅の狭い画面では「建物の形」の小窓と重なる。視点は指で動かす */body.tmod #bDrive,body.tmod #bTmX{min-height:44px}}.tmb{display:flex;flex-direction:column;gap:8px;padding:6px 8px}.tms{display:grid;grid-template-columns:56px 48px 64px 48px;align-items:center;gap:8px;font-size:15px}.tms b{text-align:center;font-variant-numeric:tabular-nums}.tms button{width:48px;height:44px;font-size:20px}.it.tmi img{width:104px;height:84px;object-fit:contain}`;document.head.appendChild(s);}
  {const _b=buildPalette;buildPalette=function(){tmGroups();if(tmOn()&&!PGROUPS.ext.some(g=>g[1].includes(palTab.ext)))palTab.ext='建物の形';const r=_b.apply(this,arguments);if(!tmOn())return r;if(palTab.ext!=='塗装')tmHide();
    document.querySelectorAll('#items [data-tms]').forEach(b=>b.onclick=()=>{const[k,d]=b.dataset.tms.split(','),a=tmArc(CFG.tb.k),s=tmSp(a,CFG.tb.p),i={d:0,w:1,n:2}[k];tmShape({[k]:r3(s[i]+ +d)});});
    document.querySelectorAll('#items [data-tmv]').forEach(b=>b.onclick=()=>tmShape({v:+b.dataset.tmv}));document.querySelectorAll('#items [data-tmi]').forEach(b=>b.onclick=()=>tmShape({i:+b.dataset.tmi}));return r;};}
  {const b=document.getElementById('bDrive'),_c=b.onclick,x=document.createElement('button');x.id='bTmX';x.textContent='やめる';x.style.display='none';b.after(x);b.onclick=function(e){if(!tmOn()||DRIVE.on)return _c.call(this,e);tmGo();};x.onclick=()=>{if(confirmBtn(x,'もう一度押す（変えた所は残りません）'))tmLeave(CFG.tb.k);};
   const _v=vnUpdate;let was=false;vnUpdate=function(){_v.apply(this,arguments);const on=tmOn()&&!DRIVE.on;x.style.display=on?'':'none';if(on){b.innerHTML='街に反映';const e=document.getElementById('vehName');if(e){e.style.display='block';e.textContent=tmLab(CFG.tb)+(CFG.tb.num?`　街に${CFG.tb.num}軒`:'');}}else if(was){MT.lab=null;_v.apply(this,arguments);}was=on;};}
  // 車庫：街の建物を作り込む入口。前の「街に置く家を作る」は、その建物を車庫に持っている人と、旅で荒野の基地か街の物件を持っている人（そこに建てる家を作る）にだけ残す
  {const q=document.getElementById('gBldRow');if(q){const d=document.createElement('div');d.innerHTML='<div class="kg">街の建物を作り込む（同じ建物が全部変わる）</div><div style="display:flex;gap:6px"><button id="gMod">建物を選びに行く</button></div>';q.before(d);d.querySelector('#gMod').onclick=()=>{try{asFlush();sessionStorage.setItem('crawlerMode','tour');sessionStorage.setItem('crawlerNoTitle','1');sessionStorage.setItem('crawlerModFrom','build');sessionStorage.setItem('crawlerModCity','ハルシャ');}catch(e){return;}location.reload();};}
    const tmLand=()=>{try{const o=JSON.parse(localStorage.getItem('crawlerBase')||'null');return!!o&&((o.L||[]).length>0||(o.T||[]).length>0);}catch(e){return false;}};
    const _r=renderGarage;renderGarage=function(){const r=_r.apply(this,arguments);if(q)q.style.display=garageList().some(v=>mtIsB(v.data))||tmLand()?'':'none';return r;};}
  afterLoad(async()=>{let o=null;try{o=JSON.parse(sessionStorage.getItem('crawlerModEdit')||'null');}catch(e){}if(tmOn())changed(true);/* 起動の組み立てのあとに読んだ形で、組み直す */tmGroups();buildPalette();vnUpdate();if(!o)return;await TMD.wait;if(tmOn()&&CFG.tb.k===o.key)tmView();else tmOpen(o);});
}
